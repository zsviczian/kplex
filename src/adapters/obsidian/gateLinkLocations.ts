/**
 * Attribute aggregate native links to the already cached Markdown and YAML reference lists.
 * The reader is scoped to one gate hover. It never acquires note bytes or guesses a placement.
 */
import {parseLinktext, type App, type Reference} from "obsidian";
import type {RelationEvidence} from "../../core/graph/evidence";
import type {GateLinkLocations} from "../../core/plex/gateAnalytics";

type PlacementCounts = {yaml: number; body: number};
type CachedLinkPlacements = {
  resolved: Map<string, PlacementCounts>;
  unresolved: Map<string, PlacementCounts>;
};

const UNKNOWN: GateLinkLocations = {yaml: false, body: false, complete: false};
const MAX_HOVER_REFERENCES = 2048;

/** Reuse each declaration owner's finite native reference table for the duration of one hover. */
export function createCachedGateLinkLocations(app: App): (evidence: RelationEvidence) => GateLinkLocations {
  const {metadataCache, vault} = app;
  const owners = new Map<string, CachedLinkPlacements | null>();
  let remaining = MAX_HOVER_REFERENCES;

  /** Resolve cached reference spellings using the same native resolver as the aggregate maps. */
  const load = (sourcePath: string): CachedLinkPlacements | null => {
    const file = vault.getFileByPath(sourcePath);
    const cache = file?.extension === "md" ? metadataCache.getFileCache(file) : null;
    if (!cache) return null;
    const links = cache.links ?? [], embeds = cache.embeds ?? [], yaml = cache.frontmatterLinks ?? [];
    const total = links.length + embeds.length + yaml.length;
    if (total > remaining) return null;
    remaining -= total;
    const resolved = new Map<string, PlacementCounts>(), unresolved = new Map<string, PlacementCounts>();
    const destinations = new Map<string, string | null>();
    /** Keep resolved paths and literal unresolved host keys in distinct identity domains. */
    const add = (reference: Reference, surface: keyof PlacementCounts): void => {
      const {path} = parseLinktext(reference.link);
      if (!path) return;
      if (!destinations.has(path)) destinations.set(path, metadataCache.getFirstLinkpathDest(path, sourcePath)?.path ?? null);
      const target = destinations.get(path);
      const key = target ?? path, byTarget = target ? resolved : unresolved;
      const counts = byTarget.get(key) ?? {yaml: 0, body: 0};
      counts[surface]++;
      byTarget.set(key, counts);
    };
    for (const reference of links) add(reference, "body");
    for (const reference of embeds) add(reference, "body");
    for (const reference of yaml) add(reference, "yaml");
    return {resolved, unresolved};
  };

  return /** Confirm placement against the native count for this exact original declaration. */ evidence => {
    const {declaredByPath, declaredTargetPath, sourceKind} = evidence;
    if (!owners.has(declaredByPath)) owners.set(declaredByPath, load(declaredByPath));
    const owner = owners.get(declaredByPath);
    const resolved = sourceKind === "obsidian-link";
    const placements = (resolved ? owner?.resolved : owner?.unresolved)?.get(declaredTargetPath);
    const expected = (resolved ? metadataCache.resolvedLinks : metadataCache.unresolvedLinks)[declaredByPath]?.[declaredTargetPath];
    if (!placements || !expected) return UNKNOWN;
    return {yaml: placements.yaml > 0, body: placements.body > 0,
      complete: placements.yaml + placements.body === expected};
  };
}
