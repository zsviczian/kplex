/** Bind a desktop export to a user-chosen native folder and open only its completed output. */
import {Platform} from "obsidian";
import {choosePublicationFolder, PublicationFolderError, type PublicationDestination, type PublicationOpenTarget,
  type PublicationOutputDirectory} from "./publishDestination";

type DesktopWindow = Window & {electron?: {
  remote?: {
    getCurrentWindow?: () => object;
    dialog?: {showOpenDialog?: (owner: object, options: {properties: ["openDirectory", "createDirectory"]}) => Promise<{
      canceled: boolean; filePaths: string[];
    }>};
  };
  shell?: {openPath?: (path: string) => Promise<string>};
}};
type NativeFiles = typeof import("node:fs/promises");
type NativeJoin = typeof import("node:path").join;
type NativeIdentity = import("node:fs").BigIntStats;

/** Test an ordinary Node filesystem failure without relying on its localized message. */
function errorCode(error: unknown, code: string): boolean {
  return !!error && typeof error === "object" && "code" in error && error.code === code;
}

/** Compare file identities without following symbolic links or junctions. */
function sameEntry(opened: NativeIdentity, current: NativeIdentity): boolean {
  return !current.isSymbolicLink() && opened.dev === current.dev && opened.ino === current.ino;
}

/** Keep Node paths confined to already admitted segments under the chosen folder. */
function childPath(join: NativeJoin, parent: string, name: string): string {
  if (!name || name === "." || name === ".." || /[/:\\]/.test(name) || name.includes("\0")) throw new Error("Invalid export segment");
  return join(parent, name);
}

/** Exclusive creation prevents work in this export from replacing a previous output. */
function desktopDirectory(files: NativeFiles, join: NativeJoin, path: string, identity: NativeIdentity): PublicationOutputDirectory {
  const {lstat, mkdir, open, realpath, rmdir, unlink} = files;
  /** Refuse to create or remove entries if this directory was replaced. */
  const checkDirectory = async (): Promise<void> => {
    if (!sameEntry(identity, await lstat(path, {bigint: true})) || await realpath(path) !== path) throw new Error("Export folder changed");
  };
  return {
    async createDirectory(name) {
      const child = childPath(join, path, name);
      await checkDirectory();
      try {await mkdir(child);} catch (error) {if (errorCode(error, "EEXIST")) return null;throw error;}
      const created = await lstat(child, {bigint: true});
      if (!created.isDirectory() || created.isSymbolicLink()) throw new Error("Export folder changed");
      return {directory: desktopDirectory(files, join, child, created), async remove() {
        await checkDirectory();
        if (sameEntry(created, await lstat(child, {bigint: true}))) await rmdir(child);
      }};
    },
    async createFile(name) {
      const file = childPath(join, path, name);
      await checkDirectory();
      const handle = await open(file, "wx");
      let created: NativeIdentity;
      try {created = await handle.stat({bigint: true});} catch (error) {await handle.close();throw error;}
      return {async remove() {
        await checkDirectory();
        if (sameEntry(created, await lstat(file, {bigint: true}))) await unlink(file);
      }, async write(parts, checked) {
        try {
          for (const part of parts) {checked();await handle.writeFile(part);}
          checked();
        } finally {await handle.close();}
      }};
    },
  };
}

/** Use the supported desktop shell to reveal output, with scoped browser handles as a fallback. */
export async function chooseDesktopPublicationFolder(owner: Window): Promise<PublicationDestination | null> {
  const desktop = (owner as DesktopWindow).electron;
  const remote = desktop?.remote, dialog = remote?.dialog, shell = desktop?.shell;
  if (Platform.isDesktop && remote?.getCurrentWindow && dialog?.showOpenDialog && shell?.openPath) {
    try {
      const selected = await dialog.showOpenDialog(remote.getCurrentWindow(), {properties: ["openDirectory", "createDirectory"]});
      if (selected.canceled) return null;
      const path = selected.filePaths[0];
      // The desktop plugin's CommonJS loader supplies these built-ins; mobile never enters this branch.
      const [files, paths] = await Promise.all([import("fs/promises"), import("path")]);
      /** Call Node's path helper through its owning platform module. */
      const join: NativeJoin = (...segments) => paths.join(...segments);
      if (!path || !paths.isAbsolute(path)) throw new Error("Invalid export destination");
      const {lstat, realpath} = files;
      const root = await realpath(path), identity = await lstat(root, {bigint: true});
      if (!identity.isDirectory()) throw new Error("Invalid export destination");
      return {directory: desktopDirectory(files, join, root, identity), async openOutput(folder, target) {
        const directory = childPath(join, root, folder), output = target === "folder" ? directory : childPath(join, directory, "index.html");
        if (!sameEntry(identity, await lstat(root, {bigint: true})) || await realpath(output) !== output) return false;
        const stat = await lstat(output);
        if (!(target === "folder" ? stat.isDirectory() : stat.isFile())) return false;
        return await shell.openPath?.(output) === "";
      }};
    } catch {throw new PublicationFolderError("unavailable");}
  }
  return choosePublicationFolder(owner);
}

/** A fallback browser handle deliberately does not reveal native paths. */
export function publicationOutputCanOpen(destination: PublicationDestination): boolean {
  return "openOutput" in destination;
}

/** Treat OS-open failures as a follow-up action failure without invalidating a completed export. */
export async function openPublicationOutput(destination: PublicationDestination, folder: string, target: PublicationOpenTarget): Promise<boolean> {
  try {return "openOutput" in destination && await destination.openOutput(folder, target);}
  catch {return false;}
}
