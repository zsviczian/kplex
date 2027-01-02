import type {FileSystemAdapter, TAbstractFile, TFile, TFolder, Vault} from "obsidian";

type CaseAwareVault = Pick<Vault, "getFileByPath"> & Partial<Pick<Vault, "getRoot" | "adapter" | "getAbstractFileByPath">>;

/** Obsidian's desktop adapter reports the vault volume's case behavior independently of the OS. */
export function isCaseInsensitiveVault(vault: CaseAwareVault): boolean {
  return (vault.adapter as (FileSystemAdapter & {insensitive?: boolean}) | undefined)?.insensitive === true;
}

/** A former folder can retain its files and path lookups after it detaches from the vault root. */
export function isDetachedVaultFile(vault: CaseAwareVault, file: TFile): boolean {
  if (!isCaseInsensitiveVault(vault) || !vault.getRoot) return false;
  let parent = file.parent;
  while (parent?.parent) parent = parent.parent;
  return parent !== vault.getRoot();
}

function isVaultFolder(item: TAbstractFile): item is TFolder {
  return "children" in item && Array.isArray(item.children);
}

/** Only repair a detached file when the live tree supplies a unique matching coordinate. */
export function currentVaultFile(vault: CaseAwareVault | undefined, file: TFile | null): TFile | null {
  if (!vault || !file || !isDetachedVaultFile(vault, file)) return file;
  const root = vault.getRoot?.();
  if (!root) return null;
  let item: TAbstractFile = root;
  for (const segment of file.path.split("/")) {
    if (!isVaultFolder(item)) return null;
    const exact: TAbstractFile | null | undefined = vault.getAbstractFileByPath?.(item === root ? segment : item.path + "/" + segment);
    if (exact?.parent === item && exact.name === segment) {
      item = exact;
      continue;
    }
    const folded = segment.toLowerCase();
    const children: TAbstractFile[] = item.children.filter(child => child.name.toLowerCase() === folded);
    if (children.length !== 1) return null;
    const child: TAbstractFile = children[0];
    if (child.parent !== item) return null;
    item = child;
  }
  const found = vault.getFileByPath(item.path);
  return found && found === item && found !== file ? found : null;
}

/** Promote only a known detached case alias from Obsidian's unresolved map. */
export function recoverVaultLinkCase(vault: CaseAwareVault, path: string, unresolved: boolean): TFile | null {
  if (!isCaseInsensitiveVault(vault)) return null;
  if (unresolved && !path.includes("/")) return null;
  const original = vault.getFileByPath(path) ?? (unresolved && !path.toLowerCase().endsWith(".md") ? vault.getFileByPath(path + ".md") : null);
  if (!original) return null;
  const current = currentVaultFile(vault, original);
  return current && current !== original ? current : null;
}
