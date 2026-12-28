/** Translate explicit Obsidian URI coordinates into existing native files, folders or graph tags. */
import type {App, TFile, TFolder} from "obsidian";
import {DEFAULT_PUBLISH_UUID_PROPERTY, publishUuid, publishUuidFields} from "../../application/publish/selection";
import {canIndexPath, indexedFile, indexedFiles} from "./indexPathPolicy";

type DeepLinkParameters = Readonly<Record<string, string | undefined>>;
type DeepLinkTarget = Readonly<{native: TFile | TFolder}> | Readonly<{canvas: TFile}> | Readonly<{tagPath: string}>;

/** Match Obsidian's vault-scoped URI encoding, including spaces, literal plus signs and slashes. */
export function nodeObsidianUri(action: "kplex" | "open", vault: string, key: "id" | "file" | "tag" | "canvas", value: string): string {
  return `obsidian://${action}?vault=${encodeURIComponent(vault)}&${key}=${encodeURIComponent(value)}`;
}

/** A unique scalar kplex-id can follow a move. Copying never creates or repairs frontmatter IDs. */
export function nodeUuid(app: App, file: TFile): string | undefined {
  if (file.extension !== "md" || !canIndexPath(app, file.path)) return;
  const frontmatter = app.metadataCache.getFileCache(file)?.frontmatter;
  if (!frontmatter) return;
  const fields = publishUuidFields(frontmatter, DEFAULT_PUBLISH_UUID_PROPERTY);
  return fields.length === 1 ? publishUuid(fields[0].value) : undefined;
}

/** Read the host's cached frontmatter only for an explicitly requested ID, and reject duplicates. */
export function nodeForUuid(app: App, id: string): TFile | undefined {
  let match: TFile | undefined;
  for (const file of indexedFiles(app, app.vault.getMarkdownFiles())) {
    if (nodeUuid(app, file) !== id) continue;
    if (match) return;
    match = file;
  }
  return match;
}

/** Obsidian passes decoded parameters; keep exact native spelling and use only vault-local lookups. */
export function resolveNodeDeepLink(app: App, params: DeepLinkParameters): DeepLinkTarget | undefined {
  if (params.canvas !== undefined) {
    const canvas = indexedFile(app, params.canvas);
    return canvas?.extension.toLowerCase() === "canvas" ? {canvas} : undefined;
  }
  const id = publishUuid(params.id);
  const identified = id && nodeForUuid(app, id);
  if (identified) return {native: identified};
  if (params.file) {
    const path = params.file.replace(/^\/+|\/+$/g, "");
    if (!path) return {native: app.vault.getRoot()};
    if (!canIndexPath(app, path)) return;
    const native = app.vault.getFileByPath(path) ?? app.vault.getFolderByPath(path) ?? indexedFile(app, `${path}.md`);
    return native ? {native} : undefined;
  }
  const tag = params.tag?.replace(/^#/, "");
  return tag && /^[^\s#[\]|]+$/u.test(tag) ? {tagPath: `tag:${tag}`} : undefined;
}
