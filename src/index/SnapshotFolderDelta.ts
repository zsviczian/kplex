/**
 * Classify folder changes against the already captured startup inventory. Only an exact,
 * bounded extension of the old tree can join an endpoint repair. Hold native identities
 * through the asynchronous source proof, never a second inventory or another graph.
 */
import { TFile, TFolder, type Vault } from "obsidian";
import type { GraphState } from "./GraphState";
import type { VaultInventory } from "./IndexSnapshot";
import { SOURCE_MAX_BATCH_RECORDS } from "./SourceFacts";

export type FolderCounts = Readonly<{ foldersAdded: number; foldersRemoved: number }>;
export type SnapshotFolderAdditions = Readonly<{
  folders: readonly TFolder[];
  members: ReadonlyMap<string, TFolder | TFile>;
  parents: ReadonlyMap<string, TFolder>;
}>;

/** Match the inventory's empty root key for top-level files and folders. */
function parentPath(path: string): string {
  const slash = path.lastIndexOf("/");
  return slash < 0 ? "" : path.slice(0, slash);
}

/** Count both directions even for an equal-size rename. Allocate path slots only upon drift. */
export function compareSnapshotFolders(saved: ReadonlySet<string>, live: ReadonlySet<string>):
  { counts: FolderCounts; added: string[] } | null {
  let foldersAdded = 0;
  const added: string[] = [];
  for (const path of live) if (!saved.has(path)) {
    foldersAdded++;
    if (foldersAdded <= SOURCE_MAX_BATCH_RECORDS) added.push(path);
  }
  const foldersRemoved = saved.size - live.size + foldersAdded;
  return foldersAdded || foldersRemoved ? { counts: { foldersAdded, foldersRemoved }, added } : null;
}

/** Check the selected subtree only. A silent same-path replacement of a parent or child
 * invalidates the plan even if Obsidian has not yet delivered its structural notification. */
export function currentFolderAdditions(vault: Vault, plan: SnapshotFolderAdditions): boolean {
  for (const [path, parent] of plan.parents) {
    if ((path ? vault.getFolderByPath(path) : vault.getRoot()) !== parent) return false;
  }
  let expected = 0;
  for (const [path, item] of plan.members) {
    const parent = parentPath(path);
    if (item.path !== path || vault.getAbstractFileByPath(path) !== item
      || plan.parents.get(parent) !== item.parent) return false;
    if (plan.members.has(parent)) expected++;
  }
  // Both the path lookup and the native tree must still describe the entire new subtree.
  const seen = new Set<string>();
  for (const folder of plan.folders) {
    if (folder.children.length > expected - seen.size) return false;
    for (const child of folder.children) {
      if (child.parent !== folder || plan.members.get(child.path) !== child || seen.has(child.path)) return false;
      seen.add(child.path);
    }
  }
  return seen.size === expected;
}

/** Capture parents before descendants. The new path must have an unambiguous spelling in
 * both the file and folder namespaces and its complete ancestry must exist in the inventory.
 * A non-Markdown file also needs its own attachment proof for this exact native identity.
 * Keep link-bearing Canvas documents outside this joint repair even before their links arrive. */
export function captureFolderAdditions(vault: Vault, state: GraphState, inventory: VaultInventory,
  addedFolders: readonly string[], addedFiles: readonly string[],
  attachments?: ReadonlyMap<string, {readonly file: TFile}>): SnapshotFolderAdditions | null {
  if (!state.pages.get("folder:/")?.isFolder || addedFolders.length + addedFiles.length > SOURCE_MAX_BATCH_RECORDS) return null;
  const folders: TFolder[] = [], members = new Map<string, TFolder | TFile>();
  const parents = new Map<string, TFolder>(), folded = new Set<string>();
  for (const path of [...addedFolders, ...addedFiles]) {
    const key = path.toLowerCase(), folder = inventory.folderPaths.has(path);
    const item = folder ? vault.getFolderByPath(path) : inventory.filesByPath.get(path);
    const old = state.lowercasePathMap.get(key);
    if (!path || !item || !item.parent || item.name !== path.slice(path.lastIndexOf("/") + 1)
      || folded.has(key) || state.lowercasePathMap.has("folder:" + key)
      || old && (folder || old !== path)) return null;
    if (!folder && (!(item instanceof TFile) || item.extension !== "md"
      && (item.extension.toLowerCase() === "canvas" || attachments?.get(path)?.file !== item))) return null;
    const parent = parentPath(path);
    if (!inventory.folderPaths.has(parent)) return null;
    if (item instanceof TFolder) folders.push(item);
    else {
      const existing = state.pages.get(path);
      if (existing && (existing.file && existing.file !== item || existing.isFolder || existing.isTag || existing.url || existing.transient)) return null;
    }
    parents.set(parent, item.parent);
    members.set(path, item);
    folded.add(key);
  }
  folders.sort(/** A parent path is always shorter than any descendant. */ (a, b) => a.path.length - b.path.length);
  const plan = { folders, members, parents };
  return currentFolderAdditions(vault, plan) ? plan : null;
}
