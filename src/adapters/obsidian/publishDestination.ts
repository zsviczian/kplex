/** Write reviewed publication output through user-approved Chromium file and directory handles. */
import {isOfflineResourcePath, isPublicationPath} from "../../core/plex/publication";
import {suggestedArtifactFilename} from "../../core/plex/export/artifactFilename";
import type {PublicationFolderPlacement} from "../../application/publish/exportPreferences";

export type PublicationOutputFile = Readonly<{path: string; parts: readonly Uint8Array<ArrayBuffer>[]}>;
export type PublicationFolderFormat = "site" | "offline-folder";
export type PublicationExportFormat = PublicationFolderFormat | "offline";
export type PublicationOpenTarget = "folder" | "index";
export type PublicationOutputLocation = Readonly<{name: string; subfolder: string | null; directory: FileSystemDirectoryHandle}>;
export type PublicationFileDestination = Readonly<{
  name: string;
  handle: FileSystemFileHandle;
  write(parts: PublicationOutputFile["parts"], checked: () => void): Promise<void>;
}>;
export type PublicationOverwriteMode = "keep" | "replace" | "replace-all";
export type PublicationOccupiedFolder = Readonly<{
  path: string;
  canReplace: boolean;
  directory: FileSystemDirectoryHandle;
  entries: ReadonlyMap<string, FileSystemHandle>;
}>;
export type PublicationDestination = FileSystemDirectoryHandle;
type FolderPicker = Window & {
  showDirectoryPicker?: (options: {id: string; mode: "readwrite"}) => Promise<FileSystemDirectoryHandle>;
  showSaveFilePicker?: (options: {id: string; suggestedName: string; excludeAcceptAllOption: boolean;
    types: {accept: Record<string, string[]>}[]}) => Promise<FileSystemFileHandle>;
};
type RemoveEntry = () => Promise<void>;
type OpenFile = Readonly<{handle: FileSystemFileHandle; original: File}>;

export class PublicationFolderError extends Error {
  /** Keep destination paths out of errors that can appear in the publication review. */
  constructor(readonly reason: "unavailable" | "write_failed" | "conflict" | "changed" | "partial") {super(reason);}
}

/** Capture the names and capabilities granted for the chosen directory. */
async function folderEntries(directory: FileSystemDirectoryHandle): Promise<Map<string, FileSystemHandle>> {
  const handles = new Map<string, FileSystemHandle>();
  const iterable = directory as FileSystemDirectoryHandle & {values(): AsyncIterableIterator<FileSystemHandle>};
  for await (const handle of iterable.values()) handles.set(handle.name, handle);
  return handles;
}

/** Confirm reuse of a non-empty root, while keeping root-of-drive protection. */
export async function inspectPublicationFolder(directory: PublicationDestination): Promise<PublicationOccupiedFolder | null> {
  const entries = await folderEntries(directory);
  return entries.size ? {path: directory.name, canReplace: Boolean(directory.name && !/[\\/:]/.test(directory.name)), directory, entries} : null;
}

/** Call synchronously from the export button to retain the browser's transient user activation. */
export async function choosePublicationFolder(owner: Window): Promise<PublicationDestination | null> {
  const host: FolderPicker = owner;
  if (typeof host.showDirectoryPicker !== "function") throw new PublicationFolderError("unavailable");
  try {
    return await host.showDirectoryPicker({id: "kplex-publication", mode: "readwrite"});
  } catch (error) {
    if (exceptionName(error) === "AbortError") return null;
    throw new PublicationFolderError("unavailable");
  }
}

/** Capture an exact file through Save As. The writable stream commits on close. */
export async function choosePublicationFile(owner: Window, suggestedName: string): Promise<PublicationFileDestination | null> {
  const host: FolderPicker = owner;
  if (typeof host.showSaveFilePicker !== "function") throw new PublicationFolderError("unavailable");
  let handle: FileSystemFileHandle;
  try {
    handle = await host.showSaveFilePicker({id: "kplex-publication", suggestedName, excludeAcceptAllOption: true,
      types: [{accept: {"text/html": [".html", ".htm"]}}]});
  } catch (error) {
    if (exceptionName(error) === "AbortError") return null;
    throw new PublicationFolderError("unavailable");
  }
  const original = await handle.getFile();
  return {name: handle.name, handle, async write(parts, checked) {
    await checkFile({handle, original});
    await writeBrowserFile(handle, parts, checked, () => checkFile({handle, original}));
  }};
}

/** Detect an ordinary external edit before replacing the selected file. */
async function checkFile({handle, original}: OpenFile): Promise<void> {
  const current = await handle.getFile();
  if (current.lastModified !== original.lastModified || current.size !== original.size) throw new PublicationFolderError("changed");
}

/** Leave an existing file intact until a complete browser stream is ready to commit. */
async function writeBrowserFile(file: FileSystemFileHandle, parts: PublicationOutputFile["parts"], checked: () => void,
  beforeCommit?: () => Promise<void>): Promise<void> {
  const options = {keepExistingData: false, mode: "exclusive"} as const;
  const stream = await file.createWritable(options);
  try {
    for (const part of parts) {checked();await stream.write(part);}
    if (beforeCommit) await beforeCommit();
    checked();
    await stream.close();
  } catch (error) {
    await stream.abort().catch(() => undefined);
    throw error;
  }
}

/** File System Access exceptions belong to the owning window and may come from a different realm. */
function exceptionName(error: unknown): unknown {
  return error && typeof error === "object" && "name" in error ? error.name : undefined;
}

/** Resolve one admitted child without creating it, distinguishing files from directories. */
async function findEntry(parent: FileSystemDirectoryHandle, name: string): Promise<FileSystemFileHandle | FileSystemDirectoryHandle | undefined> {
  try {
    return await parent.getDirectoryHandle(name);
  } catch (error) {
    if (exceptionName(error) === "NotFoundError") return undefined;
    if (exceptionName(error) !== "TypeMismatchError") throw error;
    return parent.getFileHandle(name);
  }
}

/** Use the public title in a portable folder name, including Windows reserved basenames. */
function exportFolderName(title: string, format: PublicationFolderFormat): string {
  const stem = suggestedArtifactFilename(title, "html").slice(0, -5).replace(/[. ]+$/, "") || "publication";
  const portable = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(stem) ? "K-Plex " + stem : stem;
  return format === "offline-folder" ? portable + " (offline folder)" : portable;
}

/** Undo only entries created by this operation. A folder with foreign entries is kept. */
async function removeOwnedEntries(entries: readonly RemoveEntry[]): Promise<void> {
  for (const remove of [...entries].reverse()) {
    try {await remove();}
    catch { /* Leave a folder alone if anything outside this export remains inside it. */ }
  }
}

/** Clean up only the admitted child, without recursively removing an output directory. */
function removeOwned(parent: FileSystemDirectoryHandle, handle: FileSystemHandle): RemoveEntry {
  return async () => {
    const current = await findEntry(parent, handle.name);
    if (current && await handle.isSameEntry(current)) await parent.removeEntry(handle.name);
  };
}

/** Keep Git worktree pointers and hidden folders unless the author explicitly includes them. */
function protectedEntry(name: string, entry: FileSystemHandle): boolean {
  return name.startsWith(".") && (entry.kind === "directory" || name.toLowerCase() === ".git");
}

/** Inspect every output path before overwriting or deleting any existing entries. */
async function planFolderWrite(root: FileSystemDirectoryHandle, files: readonly PublicationOutputFile[],
  overwrite: {folder: PublicationOccupiedFolder; mode: PublicationOverwriteMode} | undefined, checked: () => void) {
  const replacing = overwrite && overwrite.mode !== "keep" ? overwrite : undefined;
  const removals = new Map(replacing && [...replacing.folder.entries].filter(([name, entry]) =>
    replacing.mode === "replace-all" || !protectedEntry(name, entry)));
  const directories = new Map<string, FileSystemDirectoryHandle | undefined>([["", root]]);
  const originals = new Map<string, OpenFile>();
  /** A removed top-level entry will be vacant. A protected entry still blocks a conflicting output. */
  const resolve = (parent: FileSystemDirectoryHandle | undefined, prefix: string, name: string) =>
    parent && (prefix || !removals.has(name)) ? findEntry(parent, name) : undefined;

  for (const {path} of files) {
    let prefix = "";
    const segments = path.split("/"), name = segments.pop()!;
    for (const segment of segments) {
      checked();
      const next = prefix + segment + "/";
      if (!directories.has(next)) {
        const existing = await resolve(directories.get(prefix), prefix, segment);
        if (existing && (overwrite?.mode !== "keep" || existing.kind !== "directory")) throw new PublicationFolderError("conflict");
        directories.set(next, existing?.kind === "directory" ? existing : undefined);
      }
      prefix = next;
    }
    const existing = await resolve(directories.get(prefix), prefix, name);
    if (existing) {
      if (overwrite?.mode !== "keep" || existing.kind !== "file") throw new PublicationFolderError("conflict");
      originals.set(path, {handle: existing, original: await existing.getFile()});
    }
  }
  if (replacing) {
    const live = await folderEntries(root);
    if (live.size !== replacing.folder.entries.size) throw new PublicationFolderError("changed");
    for (const [name, before] of replacing.folder.entries) {
      checked();
      const after = live.get(name);
      if (!after || after.kind !== before.kind || !await before.isSameEntry(after)) throw new PublicationFolderError("changed");
    }
  }
  return {directories, originals, removals};
}

/** Write into the chosen directory or a fresh child using only its browser-granted capabilities. */
export async function writePublicationFolder(
  destination: PublicationDestination, title: string, format: PublicationFolderFormat, files: readonly PublicationOutputFile[],
  signal: AbortSignal, current: () => boolean,
  {placement = "subfolder", overwrite, progress, startReplacing}: Readonly<{placement?: PublicationFolderPlacement;
    overwrite?: {folder: PublicationOccupiedFolder; mode: PublicationOverwriteMode};
    progress?: (written: number, total: number) => void; startReplacing?: () => void}> = {},
): Promise<PublicationOutputLocation> {
  const owned: RemoveEntry[] = [];
  let replacing = false;
  /** Once a confirmed destructive operation starts, finish writing the already reviewed bytes. */
  const checked = (): void => {
    if (replacing) return;
    signal.throwIfAborted();
    if (!current()) throw new PublicationFolderError("changed");
  };
  const beginReplacement = (): void => {
    if (replacing) return;
    checked();
    replacing = true;
    startReplacing?.();
  };

  try {
    const paths = new Set(files.map(file => file.path));
    const entry = files.find(file => file.path === "index.html");
    if (!entry || paths.size !== files.length || files.some(({path}) => path !== "publication.json" && !isPublicationPath(path)
      && !(format === "offline-folder" && isOfflineResourcePath(path)))
      || !paths.has("publication.json") || !paths.has(".nojekyll")) {
      throw new PublicationFolderError("write_failed");
    }
    if (overwrite && (placement !== "root" || overwrite.folder.directory !== destination
      || overwrite.mode !== "keep" && !overwrite.folder.canReplace)) throw new PublicationFolderError("unavailable");
    checked();
    progress?.(0, files.length);
    let outputDirectory = destination, subfolder: string | null = null;
    if (placement === "subfolder") {
      const base = exportFolderName(title, format);
      subfolder = base;
      for (let suffix = 2; await findEntry(destination, subfolder); suffix++) {
        checked();
        subfolder = base + " (" + suffix + ")";
      }
      checked();
      outputDirectory = await destination.getDirectoryHandle(subfolder, {create: true});
      owned.push(removeOwned(destination, outputDirectory));
    }
    const ordered = [...files.filter(row => row !== entry), entry];
    const plan = await planFolderWrite(outputDirectory, ordered, overwrite, checked);
    for (const [name, before] of plan.removals) {
      const live = await findEntry(outputDirectory, name);
      if (!live || live.kind !== before.kind || !await before.isSameEntry(live)) throw new PublicationFolderError("changed");
      beginReplacement();
      await outputDirectory.removeEntry(name, {recursive: before.kind === "directory"});
    }
    const opened = new Map([["", outputDirectory]]);
    let written = 0;
    for (const file of ordered) {
      checked();
      const segments = file.path.split("/"), name = segments.pop()!;
      let parent = outputDirectory, prefix = "";
      for (const segment of segments) {
        prefix += segment + "/";
        const cached = opened.get(prefix);
        if (cached) {parent = cached;continue;}
        const expected = plan.directories.get(prefix);
        const live = await findEntry(parent, segment);
        if (expected ? !live || live.kind !== "directory" || !await live.isSameEntry(expected) : Boolean(live)) {
          throw new PublicationFolderError("changed");
        }
        checked();
        const child = await parent.getDirectoryHandle(segment, {create: !expected});
        if (!expected) owned.push(removeOwned(parent, child));
        opened.set(prefix, child);
        parent = child;
      }
      const original = plan.originals.get(file.path), live = await findEntry(parent, name);
      if (original ? !live || live.kind !== "file" || !await live.isSameEntry(original.handle) : Boolean(live)) {
        throw new PublicationFolderError("changed");
      }
      if (original) await checkFile(original);
      checked();
      const output = await parent.getFileHandle(name, {create: !original});
      if (!original) owned.push(removeOwned(parent, output));
      await writeBrowserFile(output, file.parts, checked, original ? async () => {
        await checkFile(original);
        beginReplacement();
      } : undefined);
      progress?.(++written, files.length);
    }
    checked();
    return {name: subfolder ?? destination.name, subfolder, directory: outputDirectory};
  } catch (error) {
    await removeOwnedEntries(owned);
    if (replacing) throw new PublicationFolderError("partial");
    signal.throwIfAborted();
    if (error instanceof PublicationFolderError) throw error;
    throw new PublicationFolderError("write_failed");
  }
}
