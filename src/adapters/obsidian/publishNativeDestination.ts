/** Bind a desktop export to a user-chosen native folder and open only its completed output. */
import {Platform, type App} from "obsidian";
import type {PublicationResource} from "../../core/plex/publication";
import {choosePublicationFolder, PublicationFolderError, type PublicationDestination, type PublicationOpenTarget,
  type PublicationOutputDirectory, type PublicationOutputLocation} from "./publishDestination";
import type {PublicationSitePreview} from "./publishSitePreview";

type DesktopWindow = Window & {electron?: {
  remote?: {
    getCurrentWindow?: () => object;
    dialog?: {showOpenDialog?: (owner: object, options: {properties: ["openDirectory", "createDirectory"]; defaultPath?: string}) => Promise<{
      canceled: boolean; filePaths: string[];
    }>};
  };
  shell?: {openPath?: (path: string) => Promise<string>; openExternal?: (url: string) => Promise<void>;
    showItemInFolder?: (path: string) => void};
}};
type NativeFiles = typeof import("node:fs/promises");
type NativeJoin = typeof import("node:path").join;
type NativeIdentity = import("node:fs").BigIntStats;
type FolderHistory = Pick<App, "loadLocalStorage" | "saveLocalStorage">;
const LAST_PUBLISH_FOLDER = "kplex-publish-last-folder";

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
    async hasEntry(name) {
      const child = childPath(join, path, name);
      await checkDirectory();
      try {await lstat(child);return true;}
      catch (error) {if (errorCode(error, "ENOENT")) return false;throw error;}
    },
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
      const handle = await open(file, "wx").catch(error => {
        if (errorCode(error, "EEXIST")) throw new PublicationFolderError("conflict");
        throw error;
      });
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

/** Restore the nearest existing directory. Obsidian keeps this per vault on the device. */
async function defaultPublicationFolder(history: FolderHistory, files: NativeFiles, paths: typeof import("node:path")): Promise<string | undefined> {
  let saved: unknown;
  try {saved = history.loadLocalStorage(LAST_PUBLISH_FOLDER);} catch {return undefined;}
  if (typeof saved !== "string" || !paths.isAbsolute(saved)) return undefined;
  let directory = paths.normalize(saved);
  while (true) {
    if ((await files.stat(directory).catch(() => undefined))?.isDirectory()) return directory;
    const parent = paths.dirname(directory);
    if (parent === directory) return undefined;
    directory = parent;
  }
}

/** Use the supported desktop shell to reveal output, with scoped browser handles as a fallback. */
export async function chooseDesktopPublicationFolder(owner: Window, preview: PublicationSitePreview, history: FolderHistory): Promise<PublicationDestination | null> {
  const desktop = (owner as DesktopWindow).electron;
  const remote = desktop?.remote, dialog = remote?.dialog, shell = desktop?.shell;
  if (Platform.isDesktop && remote?.getCurrentWindow && dialog?.showOpenDialog && shell?.openPath) {
    try {
      // The desktop plugin's CommonJS loader supplies these built-ins; mobile never enters this branch.
      const [files, paths] = await Promise.all([import("fs/promises"), import("path")]);
      const defaultPath = await defaultPublicationFolder(history, files, paths);
      const selected = await dialog.showOpenDialog(remote.getCurrentWindow(), {
        properties: ["openDirectory", "createDirectory"], ...(defaultPath ? {defaultPath} : {}),
      });
      if (selected.canceled) return null;
      const path = selected.filePaths[0];
      /** Call Node's path helper through its owning platform module. */
      const join: NativeJoin = (...segments) => paths.join(...segments);
      if (!path || !paths.isAbsolute(path)) throw new Error("Invalid export destination");
      const {lstat, realpath} = files;
      const root = await realpath(path), identity = await lstat(root, {bigint: true});
      if (!identity.isDirectory()) throw new Error("Invalid export destination");
      try {history.saveLocalStorage(LAST_PUBLISH_FOLDER, root);} catch { /* Export still works when local storage is unavailable. */ }
      return {name: paths.basename(root) || root, directory: desktopDirectory(files, join, root, identity), async openOutput(location, target, site) {
        const directory = location.subfolder === null ? root : childPath(join, root, location.subfolder);
        const output = childPath(join, directory, "index.html");
        if (!sameEntry(identity, await lstat(root, {bigint: true})) || await realpath(directory) !== directory) return false;
        const directoryIdentity = await lstat(directory, {bigint: true});
        if (!directoryIdentity.isDirectory() || directoryIdentity.isSymbolicLink()) return false;
        if (target === "folder") {
          // Reveal the exported entry in Explorer or Finder. Opening a directory can reuse an existing background window.
          if (shell.showItemInFolder) try {
            if (await realpath(output) === output && (await lstat(output)).isFile()) {
              shell.showItemInFolder(output);
              return true;
            }
          } catch { /* The folder can still be opened when the entry has been moved or reveal fails. */ }
          return await shell.openPath?.(directory) === "";
        }
        if (await realpath(output) !== output || !(await lstat(output)).isFile()) return false;
        if (site) {
          if (!shell.openExternal) return false;
          const {createHash} = await import("crypto");
          return await preview.open(site, async (relative, file) => {
            const path = relative.split("/").reduce((parent, segment) => childPath(join, parent, segment), directory);
            if (!sameEntry(directoryIdentity, await lstat(directory, {bigint: true})) || await realpath(path) !== path) return;
            const handle = await files.open(path, "r");
            try {
              const stat = await handle.stat();
              if (!stat.isFile() || stat.size !== file.bytes) return;
              const bytes = new Uint8Array(file.bytes);
              for (let offset = 0; offset < bytes.length;) {
                const {bytesRead} = await handle.read(bytes, offset, bytes.length - offset, offset);
                if (!bytesRead) return;
                offset += bytesRead;
              }
              if (createHash("sha256").update(bytes).digest("hex") === file.sha256) return bytes;
              return undefined;
            } finally {await handle.close();}
          }, async url => {await shell.openExternal!(url);});
        }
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
export async function openPublicationOutput(destination: PublicationDestination, location: PublicationOutputLocation, target: PublicationOpenTarget,
  site?: readonly PublicationResource[]): Promise<boolean> {
  try {return "openOutput" in destination && await destination.openOutput(location, target, site);}
  catch {return false;}
}
