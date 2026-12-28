import type {App, CachedMetadata, FileSystemAdapter, TAbstractFile, TFile} from "obsidian";
import {neverIndexMatcher} from "../../core/graph/neverIndexPaths";
import {iterateLinkReferencesFromValue, type ParsedBodyMetadata} from "../../core/parser/metadata";

/** One policy per native vault lifetime. Source adapters keep and publish native file identities. */
const policies = new WeakMap<App, (path: string) => boolean>();

/** Install the captured rule set before admitting any source work. */
export function installIndexPathPolicy(app: App, paths: readonly string[]): void {
  if (paths.length) policies.set(app, neverIndexMatcher(paths));
  else policies.delete(app);
}

/** Physical coordinates use Obsidian's exact case and slash conventions. */
export function canIndexPath(app: App, path: string): boolean {
  return policies.get(app)?.(path) ?? true;
}

/** Never-index applies to folder coordinates and physical or unresolved node paths. */
export function canIndexNodePath(app: App, path: string): boolean {
  if (/^obsidian:\/\//i.test(path)) return canIndexReference(app, "", path);
  if (/^(?:https?:\/\/|tag:)/i.test(path)) return true;
  return canIndexPath(app, path.startsWith("folder:") ? path.slice(7) : path);
}

/** Filter the existing native inventory while preserving order and all surviving identities. */
export function indexedFiles<T extends TAbstractFile>(app: App, files: T[]): T[] {
  const eligible = policies.get(app);
  return eligible ? files.filter(file => eligible(file.path)) : files;
}

/** Registered paths are authoritative for all physical node and source lookups. */
export function indexedFile(app: App, path: string): TFile | null {
  return canIndexPath(app, path) ? app.vault.getFileByPath(path) : null;
}

/** Handle both exact target identities and literal references that may still be unresolved. */
export function canIndexReference(app: App, owner: string, raw: string): boolean {
  const eligible = policies.get(app);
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
  const dest = app.metadataCache.getFirstLinkpathDest?.(link, owner);
  if (dest) return eligible(dest.path);
  const direct = link.replace(/^\/+/, "");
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
