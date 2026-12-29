/** Read the host's cached tags and YAML selectors for a picker with only partial graph coverage.
 * One cancellable form-owned pass uses no body reads, parsers, or K-Plex source acquisition. */
import {getAllTags, type App} from "obsidian";
import {normalizeFieldName} from "../../core/contracts/fieldName";
import {unwrapNoteType} from "../../core/graph/presentation";
import {canIndexPath} from "./indexPathPolicy";
import {yieldToHostTask} from "./yieldToHostTask";

export type CachedNoteTypeChoices = {tags: Iterable<string>; types: Iterable<string>};

/** Use native cache facts outside the active On-demand neighborhood without admitting sources. */
export async function cachedNoteTypeChoices(app: App, field: string, owner: Window, current: () => boolean): Promise<CachedNoteTypeChoices> {
  const tags = new Set<string>(), types = new Set<string>(), key = normalizeFieldName(field);
  let slice = owner.performance.now();
  for (const file of app.vault.getMarkdownFiles()) {
    if (!current()) break;
    if (canIndexPath(app, file.path)) {
      const cache = app.metadataCache.getFileCache(file);
      if (cache) {
        for (const tag of getAllTags(cache) ?? []) tags.add(tag);
        const frontmatter: Record<string, unknown> = cache.frontmatter ?? {};
        const name = key && Object.keys(frontmatter).find(name => normalizeFieldName(name) === key);
        const type = name ? unwrapNoteType(frontmatter[name]) : null;
        if (type) types.add(type);
      }
    }
    if (owner.performance.now() - slice < 8) continue;
    await yieldToHostTask(owner);
    slice = owner.performance.now();
  }
  return {tags, types};
}
