/** Hand browser-approved publication files to the desktop shell and loopback preview. */
import {Platform} from "obsidian";
import type {PublicationResource} from "../../core/plex/publication";
import type {PublicationOpenTarget} from "./publishDestination";
import type {PublicationSitePreview} from "./publishSitePreview";

type DesktopWindow = Window & {electron?: {
  webUtils?: {getPathForFile?: (file: File) => string};
  shell?: {openPath?: (path: string) => Promise<string>; openExternal?: (url: string) => Promise<void>;
    showItemInFolder?: (path: string) => void};
}};
export type PublicationOpenActions = Readonly<Partial<Record<PublicationOpenTarget, () => Promise<boolean>>> & {
  browserPreview?: boolean;
  locate?: (file: File) => boolean;
}>;

/** Ask the desktop shell to open or reveal a selected file when Chromium retains its native path. */
export async function publicationFileActions(owner: Window, handle: FileSystemFileHandle): Promise<PublicationOpenActions> {
  if (!Platform.isDesktop) return {};
  const host: DesktopWindow = owner;
  const {shell, webUtils} = host.electron ?? {};
  if (!shell || !webUtils?.getPathForFile) return {};
  let path: string;
  try {path = webUtils.getPathForFile(await handle.getFile());} catch {return {};}
  if (!path) return {};
  return {
    ...(shell.openPath ? {index: async () => await shell.openPath?.(path) === ""} : {}),
    ...(shell.showItemInFolder ? {folder: async () => {shell.showItemInFolder?.(path);return true;}} : {}),
  };
}

/** An opaque Save As handle can still preview the reviewed HTML and accept a separate user-selected Finder target. */
export async function publicationHtmlActions(owner: Window, handle: FileSystemFileHandle, preview: PublicationSitePreview,
  parts: readonly Uint8Array[]): Promise<PublicationOpenActions> {
  const native = await publicationFileActions(owner, handle);
  if (!Platform.isDesktop) return native;
  const host: DesktopWindow = owner;
  const {shell, webUtils} = host.electron ?? {};
  const browserPreview = !native.index && Boolean(shell?.openExternal);
  return {
    ...native, browserPreview,
    ...(browserPreview && {index: () => preview.openHtml(parts, async url => {await shell?.openExternal?.(url);})}),
    ...(!native.folder && shell?.showItemInFolder && webUtils?.getPathForFile && {locate: file => {
      // The chooser grants this specific HTML file. Never guess a path from the display name.
      if (file.name !== handle.name) return false;
      const path = webUtils.getPathForFile?.(file);
      if (!path) return false;
      shell.showItemInFolder?.(path);
      return true;
    }}),
  };
}

/** Resolve data only through the granted output handle and compare against the exported digest. */
export async function publicationFolderActions(owner: Window, directory: FileSystemDirectoryHandle, preview: PublicationSitePreview,
  site?: readonly PublicationResource[]): Promise<PublicationOpenActions> {
  const file = await directory.getFileHandle("index.html");
  const actions = await publicationFileActions(owner, file);
  const host: DesktopWindow = owner;
  const shell = host.electron?.shell;
  if (!Platform.isDesktop || !site || !shell?.openExternal) return site ? {folder: actions.folder} : actions;
  return {folder: actions.folder, index: () => preview.open(site, async (relative, expected) => {
    const segments = relative.split("/"), name = segments.pop()!;
    let parent = directory;
    for (const segment of segments) parent = await parent.getDirectoryHandle(segment);
    const resource = await (await parent.getFileHandle(name)).getFile();
    if (resource.size !== expected.bytes) return undefined;
    const bytes = await resource.arrayBuffer();
    const digest = new Uint8Array(await owner.crypto.subtle.digest("SHA-256", bytes));
    const hash = Array.from(digest, value => value.toString(16).padStart(2, "0")).join("");
    return hash === expected.sha256 ? new Uint8Array(bytes) : undefined;
  }, async url => {await shell.openExternal?.(url);})};
}
