import type {App, CachedMetadata, EventRef, FileSystemAdapter, TAbstractFile, TFile, TFolder} from "obsidian";
import {neverIndexMatcher, normalizeNeverIndexPaths} from "../../core/graph/neverIndexPaths";
import {iterateLinkReferencesFromValue, type ParsedBodyMetadata} from "../../core/parser/metadata";
import {currentVaultFile, isDetachedVaultFile, recoverVaultLinkCase} from "./vaultFileIdentity";

/** One policy per native vault lifetime. Source adapters keep and publish native file identities. */
const policies = new WeakMap<App, {eligible: (path: string) => boolean; hasObsidianRules: boolean}>();
const EXCALIDRAW_ID = "obsidian-excalidraw-plugin";

function excalidrawRegistry(app: App) {
  return (app as App & {plugins?: {plugins?: Record<string, {settings?: {scriptFolderPath?: unknown}}>;
    manifests?: Record<string, {dir?: string}>}}).plugins;
}

function scriptFolder(value: unknown): string | undefined {
  const [path] = normalizeNeverIndexPaths([value]);
  return path === "/" ? undefined : path;
}

/** A loaded companion exposes the current folder without any file reads. */
export function excalidrawScriptFolder(app: App): string | undefined {
  return scriptFolder(excalidrawRegistry(app)?.plugins?.[EXCALIDRAW_ID]?.settings?.scriptFolderPath);
}

/** When the companion is installed but disabled, read only its config in the vault's plugin directory. */
export async function savedExcalidrawScriptFolder(app: App): Promise<string | undefined> {
  const registry = excalidrawRegistry(app);
  if (registry?.plugins?.[EXCALIDRAW_ID]) return;
  const [directory] = normalizeNeverIndexPaths([registry?.manifests?.[EXCALIDRAW_ID]?.dir]);
  if (!directory?.startsWith(app.vault.configDir + "/plugins/")) return;
  let value: unknown;
  try {
    const saved: unknown = JSON.parse(await app.vault.adapter.read(directory + "/data.json"));
    if (saved && typeof saved === "object") value = Reflect.get(saved, "scriptFolderPath");
  } catch { /* An unsaved installation can still use the standard script folder. */ }
  if (value != null) return scriptFolder(value);
  return app.vault.getFolderByPath("Excalidraw/Scripts")?.path;
}

/** Snapshot Obsidian's compiled Excluded files rules. Sort and deduplicate by meaning for cache ownership. */
export function obsidianExcludedFilePatterns(app: App): RegExp[] {
  const cache = app.metadataCache as App["metadataCache"] & {userIgnoreFilters?: unknown};
  if (!Array.isArray(cache.userIgnoreFilters)) return [];
  const patterns = new Map<string, RegExp>();
  for (const value of cache.userIgnoreFilters) if (value instanceof RegExp) {
    patterns.set(value.toString(), new RegExp(value.source, value.flags));
  }
  return [...patterns.keys()].sort().map(key => patterns.get(key)!);
}

/** Obsidian's metadata cache updates its compiled rules synchronously on this core Vault event. */
export function watchObsidianExcludedFiles(app: App, changed: () => void): EventRef {
  const vault = app.vault as App["vault"] & {on(name: "config-changed", listener: (key: string) => void): EventRef};
  return vault.on("config-changed", key => {if (key === "userIgnoreFilters") changed();});
}

/** Install the captured rule set before admitting any source work. */
export function installIndexPathPolicy(app: App, paths: readonly string[], obsidian: readonly RegExp[] = []): void {
  if (!paths.length && !obsidian.length) {
    policies.delete(app);
    return;
  }
  const explicit = neverIndexMatcher(paths);
  const eligible = obsidian.length ? (path: string): boolean => explicit(path) && !obsidian.some(pattern => {
    pattern.lastIndex = 0;
    return pattern.test(path);
  }) : explicit;
  policies.set(app, {eligible, hasObsidianRules: obsidian.length > 0});
}

/** Physical coordinates use Obsidian's exact case and slash conventions. */
export function canIndexPath(app: App, path: string): boolean {
  return policies.get(app)?.eligible(path) ?? true;
}

function hasVaultChildren(item: TAbstractFile): item is TFolder {
  return "children" in item && Array.isArray(item.children);
}

/** Preserve explicit folder-boundary handling and examine only a moved subtree for pattern matches. */
export function moveChangesIndexPathPolicy(app: App, item: TAbstractFile, oldPath: string, paths: readonly string[]): boolean {
  const policy = policies.get(app);
  if (!policy) return false;
  const {eligible, hasObsidianRules} = policy;
  const before = eligible(oldPath);
  if (before !== eligible(item.path)) return true;
  if (!hasVaultChildren(item)) return false;
  if (before && paths.some(rule => rule.startsWith(oldPath + "/") || rule.startsWith(item.path + "/"))) return true;
  if (!hasObsidianRules) return false;
  const stack: TAbstractFile[] = [...item.children];
  while (stack.length) {
    const child = stack.pop()!;
    if (eligible(oldPath + child.path.slice(item.path.length)) !== eligible(child.path)) return true;
    if (hasVaultChildren(child)) for (const descendant of child.children) stack.push(descendant);
  }
  return false;
}

/** Never-index applies to folder coordinates and physical or unresolved node paths. */
export function canIndexNodePath(app: App, path: string): boolean {
  if (/^obsidian:\/\//i.test(path)) return canIndexReference(app, "", path);
  if (/^(?:https?:\/\/|tag:)/i.test(path)) return true;
  return canIndexPath(app, path.startsWith("folder:") ? path.slice(7) : path);
}

/** Filter the existing native inventory while preserving order and all surviving identities. */
export function indexedFiles<T extends TAbstractFile>(app: App, files: T[]): T[] {
  const eligible = policies.get(app)?.eligible;
  return eligible ? files.filter(file => eligible(file.path)) : files;
}

/** Registered paths are authoritative for all physical node and source lookups. */
export function indexedFile(app: App, path: string): TFile | null {
  const file = canIndexPath(app, path) ? app.vault.getFileByPath(path) : null;
  return file && isDetachedVaultFile(app.vault, file) ? null : file;
}

/** Preserve every ordinary host binding and repair a detached case alias before using it. */
export function indexLinkDestination(app: App, link: string, owner: string): TFile | null {
  return currentVaultFile(app.vault, app.metadataCache.getFirstLinkpathDest?.(link, owner) ?? null);
}

/** Reverse indexing and source selection use the same coordinate as aggregate link compilation. */
export function indexedLinkCoordinate(app: App, path: string, unresolved = false): string {
  return recoverVaultLinkCase(app.vault, path, unresolved)?.path ?? path;
}

/** Handle both exact target identities and literal references that may still be unresolved. */
export function canIndexReference(app: App, owner: string, raw: string): boolean {
  const eligible = policies.get(app)?.eligible;
  if (!eligible) return true;
  let link = raw.trim();
  if (/^obsidian:\/\//i.test(link)) {
    try {
      const uri = new URL(link);
      const vault = uri.searchParams.get("vault");
      if (vault && vault !== app.vault.getName?.()) return true;
      const file = uri.searchParams.get("file") ?? uri.searchParams.get("canvas");
      const absolute = uri.searchParams.get("path");
      if (!file && !absolute) return true;
      link = file ?? absolute ?? "";
      if (!file && absolute) {
        const adapter = app.vault.adapter as Partial<Pick<FileSystemAdapter, "getFullPath">> | undefined;
        const root = adapter?.getFullPath?.("")?.replaceAll("\\", "/").replace(/\/+$/, "");
        const path = absolute.replaceAll("\\", "/");
        if (root && path.startsWith(root + "/")) link = path.slice(root.length + 1);
      }
      if (!eligible(link.replaceAll("\\", "/").replace(/^\/+/, ""))) return false;
    } catch {return true;}
  } else {
    if (/^https?:\/\//i.test(link)) return true;
    try {link = decodeURIComponent(link);} catch { /* The host also accepts undecodable names. */ }
  }
  link = link.split("#", 1)[0].replaceAll("\\", "/");
  const dest = indexLinkDestination(app, link, owner);
  if (dest) return eligible(dest.path);
  const direct = link.replace(/^\/+/, "");
  const recovered = recoverVaultLinkCase(app.vault, direct, true);
  if (recovered && !eligible(recovered.path)) return false;
  if (!eligible(direct) || !eligible(direct + ".md")) return false;
  if (link.startsWith("/")) return true;
  const segments = owner.split("/").slice(0, -1);
  for (const part of link.split("/")) {
    if (part === "..") segments.pop();
    else if (part && part !== ".") segments.push(part);
  }
  const relative = segments.join("/");
  return eligible(relative) && eligible(relative + ".md");
}

/** Preserve native map order while excluding unresolved and resolved references through one decision. */
export function indexedLinkEntries(app: App, source: string, links: Readonly<Record<string, number>> | undefined): [string, number][] {
  if (!canIndexPath(app, source)) return [];
  const entries = Object.entries(links ?? {});
  return policies.has(app) ? entries.filter(([target]) => canIndexReference(app, source, target)) : entries;
}

/** Filter authored property values before storing bodies or neutral source facts. */
function hasExcludedLink(app: App, source: string, value: unknown): boolean {
  for (const link of iterateLinkReferencesFromValue(value)) {
    if (!canIndexReference(app, source, link.rawTarget)) return true;
  }
  return false;
}

/** Drop a value occurrence containing an excluded link, retaining exact offsets for other values. */
export function indexableBody(app: App, source: string, body: ParsedBodyMetadata): ParsedBodyMetadata {
  if (!policies.has(app)) return body;
  const inlineFields = Object.fromEntries(Object.entries(body.inlineFields)
    .map(([name, values]) => [name, values.filter(value => !hasExcludedLink(app, source, value))] as const)
    .filter(([, values]) => values.length > 0));
  const inlineFieldOccurrences = body.inlineFieldOccurrences.filter(occurrence => !hasExcludedLink(app, source, occurrence.value));
  const urls = body.urls.filter(url => canIndexReference(app, source, url.url));
  if (urls.length === body.urls.length && inlineFieldOccurrences.length === body.inlineFieldOccurrences.length
    && Object.keys(body.inlineFields).every(name => body.inlineFields[name].length === inlineFields[name]?.length)) return body;
  return {...body, inlineFields, inlineFieldOccurrences, urls};
}

/** Retain only frontmatter values whose internal references are eligible to publish. */
export function indexableFrontmatter(app: App, source: string, frontmatter: Record<string, unknown>): Record<string, unknown> {
  if (!policies.has(app)) return frontmatter;
  return Object.fromEntries(Object.entries(frontmatter).filter(([, value]) => !hasExcludedLink(app, source, value)));
}

/** Strip link-bearing values and corresponding host literals before index-facing metadata collection. */
export function indexableMetadata(app: App, source: string, cache: CachedMetadata | null): CachedMetadata | null {
  if (!cache || !policies.has(app)) return cache;
  return {
    ...cache,
    frontmatter: cache.frontmatter && indexableFrontmatter(app, source, cache.frontmatter),
    links: cache.links?.filter(link => canIndexReference(app, source, link.link)),
    embeds: cache.embeds?.filter(link => canIndexReference(app, source, link.link)),
    frontmatterLinks: cache.frontmatterLinks?.filter(link => canIndexReference(app, source, link.link)),
  };
}
