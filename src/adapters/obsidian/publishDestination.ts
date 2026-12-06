/** Write reviewed publication files only through a folder explicitly granted by the operating system. */
import {isOfflineResourcePath, isPublicationPath, type PublicationResource} from "../../core/plex/publication";
import {suggestedArtifactFilename} from "../../core/plex/export/artifactFilename";
import type {PublicationFolderPlacement} from "../../application/publish/exportPreferences";

export type PublicationOutputFile = Readonly<{path: string; parts: readonly Uint8Array<ArrayBuffer>[]}>;
export type PublicationExportFormat = "site" | "offline" | "offline-folder";
export type PublicationOpenTarget = "folder" | "index";
export type PublicationOutputLocation = Readonly<{name: string; subfolder: string | null; cleanupFolder?: string}>;
export type PublicationOverwriteMode = "keep" | "replace";
export type PublicationOccupiedFolder = Readonly<{
  path: string;
  canReplace: boolean;
  /** Stage complete output before moving any existing entries. Returns a recovery path if cleanup needs attention. */
  write?(mode: PublicationOverwriteMode, paths: readonly string[], stage: (directory: PublicationOutputDirectory) => Promise<void>,
    checked: () => void, committed?: () => void): Promise<string | undefined>;
}>;
type RemoveEntry = () => Promise<void>;
export interface PublicationOutputDirectory {
  /** Check whether any file or directory occupies this name before writing to a selected root. */
  hasEntry(name: string): Promise<boolean>;
  /** Atomically reserve a fresh child where the destination API supports exclusive creation. */
  createDirectory(name: string): Promise<{directory: PublicationOutputDirectory; remove: RemoveEntry} | null>;
  /** Reserve a fresh file and expose only the writer and cleanup for that entry. */
  createFile(name: string): Promise<{write: (parts: readonly Uint8Array<ArrayBuffer>[], checked: () => void) => Promise<void>; remove: RemoveEntry}>;
}
type DesktopDestination = Readonly<{name: string; directory: PublicationOutputDirectory;
  inspectOccupied(): Promise<PublicationOccupiedFolder | null>;
  openOutput: (location: PublicationOutputLocation, target: PublicationOpenTarget, site?: readonly PublicationResource[]) => Promise<boolean>}>;
export type PublicationDestination = FileSystemDirectoryHandle | DesktopDestination;
type FolderPicker = Window & {
  showDirectoryPicker?: (options: {id: string; mode: "readwrite"}) => Promise<FileSystemDirectoryHandle>;
};

export class PublicationFolderError extends Error {
  /** Keep destination paths out of errors that can appear in the publication review. */
  constructor(readonly reason: "unavailable" | "write_failed" | "conflict" | "changed" | "rollback_failed", readonly recoveryFolder?: string) {super(reason);}
}

/** Ask about any existing entry, including files the new publication would otherwise leave alone. */
export async function inspectPublicationFolder(destination: PublicationDestination): Promise<PublicationOccupiedFolder | null> {
  if ("directory" in destination) return destination.inspectOccupied();
  // The fallback picker offers directory handles without native moves required for rollback.
  const iterable = destination as FileSystemDirectoryHandle & {keys(): AsyncIterableIterator<string>};
  for await (const _ of iterable.keys()) return {path: destination.name, canReplace: false};
  return null;
}

/** Call synchronously from the export button to retain the browser's transient user activation. */
export async function choosePublicationFolder(owner: Window): Promise<FileSystemDirectoryHandle | null> {
  const host: FolderPicker = owner;
  if (typeof host.showDirectoryPicker !== "function") throw new PublicationFolderError("unavailable");
  try {
    return await host.showDirectoryPicker({id: "kplex-publication", mode: "readwrite"});
  } catch (error) {
    if (exceptionName(error) === "AbortError") return null;
    throw new PublicationFolderError("unavailable");
  }
}

/** File System Access exceptions belong to the owning window and may come from a different realm. */
function exceptionName(error: unknown): unknown {
  return error && typeof error === "object" && "name" in error ? error.name : undefined;
}

/** An existing file also occupies this directory name. Only a missing entry is free. */
async function entryExists(parent: FileSystemDirectoryHandle, name: string, kind: FileSystemHandleKind): Promise<boolean> {
  try {
    if (kind === "directory") await parent.getDirectoryHandle(name);
    else await parent.getFileHandle(name);
    return true;
  } catch (error) {
    if (exceptionName(error) === "NotFoundError") return false;
    if (exceptionName(error) === "TypeMismatchError") return true;
    throw error;
  }
}

/** Use the public title in a portable folder name, including Windows reserved basenames. */
function exportFolderName(title: string, format: PublicationExportFormat): string {
  const stem = suggestedArtifactFilename(title, "html").slice(0, -5).replace(/[. ]+$/, "") || "publication";
  const portable = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(stem) ? "K-Plex " + stem : stem;
  return format === "offline" ? portable + " (offline)" : format === "offline-folder" ? portable + " (offline folder)" : portable;
}

/** Keep exact File System Access handles as removal authority for fallback exports. */
function browserOutputDirectory(parent: FileSystemDirectoryHandle): PublicationOutputDirectory {
  /** Remove an owned entry only while the directory still points to the same handle. */
  const remove = (handle: FileSystemHandle): RemoveEntry => async () => {
    const current = handle.kind === "directory" ? await parent.getDirectoryHandle(handle.name) : await parent.getFileHandle(handle.name);
    if (await handle.isSameEntry(current)) await parent.removeEntry(handle.name);
  };
  return {
    hasEntry: name => entryExists(parent, name, "directory"),
    async createDirectory(name) {
      if (await entryExists(parent, name, "directory")) return null;
      const directory = await parent.getDirectoryHandle(name, {create: true});
      return {directory: browserOutputDirectory(directory), remove: remove(directory)};
    },
    async createFile(name) {
      if (await entryExists(parent, name, "file")) throw new PublicationFolderError("conflict");
      const file = await parent.getFileHandle(name, {create: true});
      return {remove: remove(file), async write(parts, checked) {
        const stream = await file.createWritable();
        try {
          for (const part of parts) {checked(); await stream.write(part);}
          checked();
          await stream.close();
        } catch (error) {
          await stream.abort().catch(/** Ignore a stream already closed by the browser. */ () => undefined);
          throw error;
        }
      }};
    },
  };
}

/** Undo only the entries created by this operation. A folder with foreign entries is kept. */
async function removeOwnedEntries(entries: readonly RemoveEntry[]): Promise<void> {
  for (const remove of [...entries].reverse()) {
    try {
      await remove();
    } catch {
      // Never recursively delete a folder when anything outside this export remains inside it.
      continue;
    }
  }
}

/** Write into the chosen directory or a fresh child. Only an explicit root choice can overwrite files. */
export async function writePublicationFolder(
  destination: PublicationDestination, title: string, format: PublicationExportFormat, files: readonly PublicationOutputFile[],
  signal: AbortSignal, current: () => boolean,
  {placement = "subfolder", overwrite, progress, committed}: Readonly<{placement?: PublicationFolderPlacement;
    overwrite?: {folder: PublicationOccupiedFolder; mode: PublicationOverwriteMode};
    progress?: (written: number, total: number) => void; committed?: () => void}> = {},
): Promise<PublicationOutputLocation> {
  const owned: RemoveEntry[] = [];
  const parent = "directory" in destination ? destination.directory : browserOutputDirectory(destination);
  /** Reject stale preview data before each write and before each file is committed. */
  const checked = (): void => {
    signal.throwIfAborted();
    if (!current()) throw new Error("Publication review changed");
  };
  try {
    const paths = new Set(files.map(file => file.path));
    const entry = files.find(file => file.path === "index.html");
    if (!entry || paths.size !== files.length || files.some(({path}) => path !== "publication.json" && !isPublicationPath(path)
      && !(format === "offline-folder" && isOfflineResourcePath(path)))
      || (format === "offline" ? files.length !== 1 : !paths.has("publication.json") || !paths.has(".nojekyll"))) {
      throw new Error("Incomplete publication output");
    }
    checked();
    progress?.(0, files.length);
    const ordered = [...files.filter(row => row !== entry), entry];
    /** Stage resources first, and write the entry page only after its resources. */
    const write = async (directory: PublicationOutputDirectory): Promise<void> => {
      const directories = new Map([["", directory]]);
      let written = 0;
      for (const file of ordered) {
        checked();
        const segments = file.path.split("/"), filename = segments.pop()!;
        let parent = directory, prefix = "";
        for (const segment of segments) {
          prefix += segment + "/";
          const cached = directories.get(prefix);
          if (cached) {parent = cached;continue;}
          const next = await parent.createDirectory(segment);
          if (!next) throw new PublicationFolderError("conflict");
          owned.push(next.remove);
          checked();
          directories.set(prefix, next.directory);
          parent = next.directory;
        }
        const output = await parent.createFile(filename);
        owned.push(output.remove);
        await output.write(file.parts, checked);
        progress?.(++written, files.length);
      }
      checked();
    };
    if (overwrite) {
      if (placement !== "root" || overwrite.mode === "replace" && (!overwrite.folder.write || !overwrite.folder.canReplace)) {
        throw new PublicationFolderError("unavailable");
      }
      if (overwrite.folder.write) {
        const cleanupFolder = await overwrite.folder.write(overwrite.mode, ordered.map(row => row.path), write, checked, committed);
        return {name: destination.name, subfolder: null, ...(cleanupFolder ? {cleanupFolder} : {})};
      }
    }
    let outputDirectory = parent;
    let subfolder: string | null = null;
    if (placement === "root") {
      for (const name of new Set(files.map(file => file.path.split("/", 1)[0]))) {
        checked();
        if (await parent.hasEntry(name)) throw new PublicationFolderError("conflict");
      }
    } else {
      const base = exportFolderName(title, format);
      subfolder = base;
      let root = await parent.createDirectory(subfolder);
      for (let suffix = 2; !root; suffix++) {
        checked();
        subfolder = `${base} (${suffix})`;
        root = await parent.createDirectory(subfolder);
      }
      owned.push(root.remove);
      outputDirectory = root.directory;
    }
    await write(outputDirectory);
    return {name: subfolder ?? destination.name, subfolder};
  } catch (error) {
    if (error instanceof PublicationFolderError && error.reason === "rollback_failed") throw error;
    await removeOwnedEntries(owned);
    signal.throwIfAborted();
    if (error instanceof PublicationFolderError) throw error;
    throw new PublicationFolderError("write_failed");
  }
}
