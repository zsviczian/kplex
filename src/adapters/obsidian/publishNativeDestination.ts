/** Bind a desktop export to a user-chosen native path and open its completed output. */
import {Platform, type App} from "obsidian";
import type {PublicationResource} from "../../core/plex/publication";
import {suggestedArtifactFilename} from "../../core/plex/export/artifactFilename";
import {choosePublicationFile, choosePublicationFolder, PublicationFolderError, type PublicationDestination, type PublicationFileDestination, type PublicationOpenTarget,
  type PublicationOutputDirectory, type PublicationOutputLocation, type PublicationOccupiedFolder} from "./publishDestination";
import type {PublicationSitePreview} from "./publishSitePreview";

type DesktopShell = {openPath?: (path: string) => Promise<string>; openExternal?: (url: string) => Promise<void>;
  showItemInFolder?: (path: string) => void};
type DesktopWindow = Window & {electron?: {
  remote?: {
    getCurrentWindow?: () => object;
    dialog?: {
      showOpenDialog?: (owner: object, options: {properties: ["openDirectory", "createDirectory"]; defaultPath?: string}) => Promise<{
      canceled: boolean; filePaths: string[];
      }>;
      showSaveDialog?: (owner: object, options: {defaultPath: string; filters: {name: string; extensions: string[]}[];
        properties: ["createDirectory", "showOverwriteConfirmation"]}) => Promise<{canceled: boolean; filePath?: string}>;
    };
  };
  shell?: DesktopShell;
}};
type NativeFiles = typeof import("node:fs/promises");
type NativeJoin = typeof import("node:path").join;
type NativeIdentity = import("node:fs").BigIntStats;
type FolderHistory = Pick<App, "loadLocalStorage" | "saveLocalStorage">;
const LAST_PUBLISH_FOLDER = "kplex-publish-last-folder";
const updatingFolders = new Set<string>();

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

/** Bind later writes and rollback to the original native directory, without following a replacement link. */
async function checkDirectory(files: NativeFiles, path: string, identity: NativeIdentity): Promise<void> {
  if (!sameEntry(identity, await files.lstat(path, {bigint: true})) || await files.realpath(path) !== path) {
    throw new PublicationFolderError("changed");
  }
}

/** Exclusive creation prevents work in this export from replacing a previous output. */
function desktopDirectory(files: NativeFiles, join: NativeJoin, path: string, identity: NativeIdentity): PublicationOutputDirectory {
  const {lstat, mkdir, open, rmdir, unlink} = files;
  /** Refuse to create or remove entries if this directory was replaced. */
  const check = (): Promise<void> => checkDirectory(files, path, identity);
  return {
    async hasEntry(name) {
      const child = childPath(join, path, name);
      await check();
      try {await lstat(child);return true;}
      catch (error) {if (errorCode(error, "ENOENT")) return false;throw error;}
    },
    async createDirectory(name) {
      const child = childPath(join, path, name);
      await check();
      try {await mkdir(child);} catch (error) {if (errorCode(error, "EEXIST")) return null;throw error;}
      const created = await lstat(child, {bigint: true});
      if (!created.isDirectory() || created.isSymbolicLink()) throw new Error("Export folder changed");
      return {directory: desktopDirectory(files, join, child, created), async remove() {
        await check();
        if (sameEntry(created, await lstat(child, {bigint: true}))) await rmdir(child);
      }};
    },
    async createFile(name) {
      const file = childPath(join, path, name);
      await check();
      const handle = await open(file, "wx").catch(error => {
        if (errorCode(error, "EEXIST")) throw new PublicationFolderError("conflict");
        throw error;
      });
      let created: NativeIdentity;
      try {created = await handle.stat({bigint: true});} catch (error) {await handle.close();throw error;}
      return {async remove() {
        await check();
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

/** Read the entry itself. Missing entries differ from inaccessible entries or links. */
async function entryIdentity(files: NativeFiles, path: string): Promise<NativeIdentity | undefined> {
  try {return await files.lstat(path, {bigint: true});}
  catch (error) {if (errorCode(error, "ENOENT")) return undefined;throw error;}
}

/** Replacing all contents requires the same immediate entries the author was shown. */
function sameSnapshot(before: NativeIdentity, current: NativeIdentity): boolean {
  return before.dev === current.dev && before.ino === current.ino && before.mode === current.mode
    && before.size === current.size && before.mtimeNs === current.mtimeNs && before.ctimeNs === current.ctimeNs;
}

/** Build the replacement capability for this exact user-selected folder and inventory. */
async function inspectOccupiedFolder(files: NativeFiles, paths: typeof import("node:path"), root: string,
  identity: NativeIdentity): Promise<PublicationOccupiedFolder | null> {
  await checkDirectory(files, root, identity);
  const names = await files.readdir(root);
  if (!names.length) return null;
  const inventory = new Map<string, NativeIdentity>();
  for (const name of names) inventory.set(name, await files.lstat(paths.join(root, name), {bigint: true}));
  const canReplace = paths.parse(root).root !== root;
  /** Keep path argument binding consistent with the fresh-folder writer. */
  const join: NativeJoin = (...segments) => paths.join(...segments);
  return {path: root, canReplace,
    /** Stage the publication first. Preserve the originals until all of the new paths are installed. */
    async write(mode, outputPaths, stage, checked, committed) {
      if (updatingFolders.has(root) || mode !== "keep" && !canReplace) throw new PublicationFolderError("unavailable");
      updatingFolders.add(root);
      let cleanupFolder: string | undefined;
      try {
        checked();
        await checkDirectory(files, root, identity);
        const staging = await files.mkdtemp(paths.join(root, ".kplex-export-"));
        const stagingIdentity = await files.lstat(staging, {bigint: true});
        const next = paths.join(staging, "next"), previous = paths.join(staging, "previous");
        const undo: (() => Promise<void>)[] = [];
        /** Save one existing path in the private staging directory until commit or rollback. */
        const save = async (target: string, before: NativeIdentity): Promise<void> => {
          const backup = paths.join(previous, String(undo.length));
          await checkDirectory(files, root, identity);
          await checkDirectory(files, staging, stagingIdentity);
          if (await files.realpath(paths.dirname(target)) !== paths.dirname(target)) throw new PublicationFolderError("changed");
          const current = await entryIdentity(files, target);
          if (!current || !sameSnapshot(before, current)) throw new PublicationFolderError("changed");
          checked();
          await files.rename(target, backup);
          undo.push(async () => {
            await checkDirectory(files, root, identity);
            if (await entryIdentity(files, target) || await files.realpath(paths.dirname(target)) !== paths.dirname(target)) {
              throw new PublicationFolderError("changed");
            }
            await files.rename(backup, target);
          });
        };
        try {
          await files.mkdir(next);
          await files.mkdir(previous);
          await stage(desktopDirectory(files, join, next, await files.lstat(next, {bigint: true})));
          await checkDirectory(files, root, identity);
          if (mode !== "keep") {
            const currentNames = (await files.readdir(root)).filter(name => name !== paths.basename(staging));
            if (currentNames.length !== inventory.size || currentNames.some(name => !inventory.has(name))) {
              throw new PublicationFolderError("changed");
            }
            for (const [name, before] of inventory) {
              // Keep Git worktree pointers and hidden folders without following junctions.
              if (mode === "replace" && name.startsWith(".")
                && (before.isDirectory() || before.isSymbolicLink() || name.toLowerCase() === ".git")) continue;
              await save(paths.join(root, name), before);
            }
          }
          const directories = new Map([[root, identity]]);
          for (const relative of outputPaths) {
            checked();
            let directory = root;
            const segments = relative.split("/"), name = segments.pop()!;
            for (const segment of segments) {
              await checkDirectory(files, directory, directories.get(directory)!);
              const child = childPath(join, directory, segment);
              let current = directories.get(child) ?? await entryIdentity(files, child);
              if (!current) {
                await files.mkdir(child);
                const created = current = await files.lstat(child, {bigint: true});
                undo.push(async () => {
                  await checkDirectory(files, child, created);
                  await files.rmdir(child);
                });
              }
              if (!current.isDirectory() || current.isSymbolicLink()) throw new PublicationFolderError("conflict");
              directories.set(child, current);
              directory = child;
            }
            const directoryIdentity = directories.get(directory)!;
            await checkDirectory(files, directory, directoryIdentity);
            const target = childPath(join, directory, name), current = await entryIdentity(files, target);
            if (current) {
              // Keep never replaces a directory or link with a generated file.
              if (mode !== "keep" || !current.isFile() || current.isSymbolicLink()) throw new PublicationFolderError("conflict");
              await save(target, current);
            }
            checked();
            await files.copyFile(paths.join(next, ...relative.split("/")), target, files.constants.COPYFILE_EXCL);
            const created = await files.lstat(target, {bigint: true});
            undo.push(async () => {
              await checkDirectory(files, directory, directoryIdentity);
              if (!sameSnapshot(created, await files.lstat(target, {bigint: true}))) throw new PublicationFolderError("changed");
              await files.unlink(target);
            });
          }
          checked();
          // All resources are in place. Cleanup may take time and cannot undo the committed export.
          committed?.();
        } catch (error) {
          let restored = true;
          for (const action of undo.reverse()) {
            try {await action();} catch {restored = false;}
          }
          if (!restored) {
            cleanupFolder = staging;
            throw new PublicationFolderError("rollback_failed", staging);
          }
          throw error;
        } finally {
          if (!cleanupFolder) {
            try {
              await checkDirectory(files, root, identity);
              await checkDirectory(files, staging, stagingIdentity);
              await files.rm(staging, {recursive: true});
            } catch {
              cleanupFolder = staging;
            }
          }
        }
      } finally {
        updatingFolders.delete(root);
      }
      return cleanupFolder;
    }};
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

/** Reveal the saved file where the shell can do so, or open its containing folder. */
async function revealPublicationFile(shell: DesktopShell, files: NativeFiles, directory: string, output: string): Promise<boolean> {
  if (shell.showItemInFolder) try {
    if (await files.realpath(output) === output && (await files.lstat(output)).isFile()) {
      shell.showItemInFolder(output);
      return true;
    }
  } catch { /* The folder can still be opened when the entry has been moved or reveal fails. */ }
  return await shell.openPath?.(directory) === "";
}

/** Save exactly the filename accepted by the OS, which owns the file overwrite prompt. */
export async function chooseDesktopPublicationFile(owner: Window, title: string, history: FolderHistory): Promise<PublicationFileDestination | null> {
  const {remote, shell} = (owner as DesktopWindow).electron ?? {};
  const dialog = remote?.dialog, suggestedName = suggestedArtifactFilename(title, "html");
  if (Platform.isDesktop && remote?.getCurrentWindow && dialog?.showSaveDialog) {
    const [files, paths] = await Promise.all([import("fs/promises"), import("path")]);
    const defaultFolder = await defaultPublicationFolder(history, files, paths);
    const selected = await dialog.showSaveDialog(remote.getCurrentWindow(), {
      defaultPath: defaultFolder ? paths.join(defaultFolder, suggestedName) : suggestedName,
      filters: [{name: "HTML", extensions: ["html", "htm"]}],
      properties: ["createDirectory", "showOverwriteConfirmation"],
    }).catch(() => {throw new PublicationFolderError("unavailable");});
    if (selected.canceled) return null;
    const path = selected.filePath;
    if (!path || !paths.isAbsolute(path) || !/\.html?$/i.test(path)) throw new PublicationFolderError("write_failed");
    const name = paths.basename(path), root = await files.realpath(paths.dirname(path));
    const join: NativeJoin = (...segments) => paths.join(...segments);
    const output = childPath(join, root, name);
    const identity = await files.lstat(root, {bigint: true});
    const before = await entryIdentity(files, output);
    if (!identity.isDirectory() || before && (!before.isFile() || before.isSymbolicLink())) throw new PublicationFolderError("write_failed");
    try {history.saveLocalStorage(LAST_PUBLISH_FOLDER, root);} catch { /* Export still works when local storage is unavailable. */ }
    return {
      name,
      async write(parts, checked) {
        checked();
        await checkDirectory(files, root, identity);
        const staging = await files.mkdtemp(paths.join(root, ".kplex-export-"));
        const stagingIdentity = await files.lstat(staging, {bigint: true});
        const stagedPath = paths.join(staging, name);
        let staged: Awaited<ReturnType<PublicationOutputDirectory["createFile"]>> | undefined;
        try {
          staged = await desktopDirectory(files, join, staging, stagingIdentity).createFile(name);
          await staged.write(parts, checked);
          await checkDirectory(files, staging, stagingIdentity);
          await checkDirectory(files, root, identity);
          const current = await entryIdentity(files, output);
          if (before ? !current || !sameSnapshot(before, current) : current) throw new PublicationFolderError("changed");
          checked();
          if (before) await files.rename(stagedPath, output);
          else await files.copyFile(stagedPath, output, files.constants.COPYFILE_EXCL);
        } finally {
          await staged?.remove().catch(() => undefined);
          try {
            await checkDirectory(files, staging, stagingIdentity);
            await files.rmdir(staging);
          } catch { /* Only the private staging folder may remain after a cleanup failure. */ }
        }
      },
      openOutput: shell?.openPath ? async target => {
        await checkDirectory(files, root, identity);
        if (target === "folder") return revealPublicationFile(shell, files, root, output);
        return await files.realpath(output) === output && (await files.lstat(output)).isFile() && await shell.openPath?.(output) === "";
      } : undefined,
    };
  }
  return choosePublicationFile(owner, suggestedName);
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
      return {name: paths.basename(root) || root, directory: desktopDirectory(files, join, root, identity),
        inspectOccupied: () => inspectOccupiedFolder(files, paths, root, identity), async openOutput(location, target, site) {
        const directory = location.subfolder === null ? root : childPath(join, root, location.subfolder);
        const output = childPath(join, directory, "index.html");
        if (!sameEntry(identity, await lstat(root, {bigint: true})) || await realpath(directory) !== directory) return false;
        const directoryIdentity = await lstat(directory, {bigint: true});
        if (!directoryIdentity.isDirectory() || directoryIdentity.isSymbolicLink()) return false;
        if (target === "folder") return revealPublicationFile(shell, files, directory, output);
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
