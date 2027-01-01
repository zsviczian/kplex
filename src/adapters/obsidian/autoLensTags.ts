/** Canvas tag facets are independent of relationship preparation and graph coverage. */
import {getAllTags, type App, type CachedMetadata, type TFile} from "obsidian";
import type {GraphPage} from "../../types";

export function createAutoLensTagReader(app: Pick<App, "vault" | "metadataCache">): (page: GraphPage) => readonly string[] {
  const reads = new WeakMap<TFile, {path: string; cache: CachedMetadata; tags: readonly string[]}>();

  return page => {
    const file = page.file;
    if (!file || file.extension !== "md" || page.path !== file.path || app.vault.getFileByPath(page.path) !== file) return page.tags;
    const cache = app.metadataCache.getFileCache(file);
    const previous = reads.get(file);
    if (previous?.path === page.path && (!cache || previous.cache === cache)) return previous.tags;
    if (!cache) return page.tags;

    const tags = getAllTags(cache) ?? [];
    reads.set(file, {path: page.path, cache, tags});
    return tags;
  };
}
