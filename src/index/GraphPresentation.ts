/**
 * Obsidian presentation preparation for the synchronous GraphPage compatibility facade. Only
 * selected MetadataCache fields and mtime-valid parsed-body records are read. Preparation is
 * private, batched and cancellable; optional background checkpoints run before cache batches; the repository publishes all facets and policy without awaits.
 * Unknown facets are omitted so pending input cannot erase known-good shared page values.
 * Missing inputs remain explicitly pending and never cause Markdown acquisition or graph work.
 * Facet batches release CPU slices through host event tasks while keeping captured metadata,
 * settings and cancellation fences independent of dispatch. Private desktop restores pack small
 * notes and count cache inputs per batch. Missing host metadata stays pending without a body read.
 * Revocable image permission remains live at rendering boundaries even while a policy save is pending.
 */
import {matchesStyleTag} from "../core/contracts/tagStyle";
import { yieldToHostTask } from "../adapters/obsidian/yieldToHostTask";
import type { NavigationPhaseTiming } from "../application/SnapshotNavigationDiagnostics";
import { getAllTags, type App, type CachedMetadata, type TFile } from "obsidian";
import type { KplexSettings } from "../settings";
import type { GraphPage } from "../types";
import { normalizeFieldName } from "../core/contracts/fieldName";
import type { ParsedBodyMetadata } from "../core/parser/metadata";
import { primaryStyleTagFromValues, selectStyleTags, tagDisplayName, unwrapNoteType } from "../core/graph/presentation";
import { PRESENTATION_KEYS } from "../core/graph/settingsPolicy";
import type { FieldCacheEntry } from "./GraphBuilder";
import type { KplexIndexedDbCache } from "./IndexedDbCache";

export type PresentationStatus = Readonly<{ noteType: "ready" | "pending"; styleTags: "ready" | "pending" }>;
const READY_STATUS: PresentationStatus = Object.freeze({ noteType: "ready", styleTags: "ready" });
const FACET_BATCH_SIZE = 64;
// Source bytes are a proxy for decoded size. Only extend a normal batch while notes are small.
const PACKED_SOURCE_BYTES = 1024 * 1024;
export type FacetSelection = Readonly<{ names: boolean; limits: boolean; noteType: boolean; styleTags: boolean;
  /** Settings-only prefix edit with unchanged primary selector. Hydration never uses this shortcut. */
  previousTagStylePrefixes?: readonly string[] }>;
export const ALL_PRESENTATION_FACETS: FacetSelection = { names: true, limits: true, noteType: true, styleTags: true };
export type PreparedPageFacets = Partial<Pick<GraphPage, "name" | "noteType" | "primaryStyleTag" | "styleTags" | "maxLabelLength">> & {
  status?: Partial<PresentationStatus>;
};
export type PreparedGraphPresentation = Readonly<{
  facets: ReadonlyMap<GraphPage, PreparedPageFacets>;
  /** Private restored pages with no display fields to replace still need published readiness. */
  unchanged?: readonly GraphPage[];
  pending: number;
  /** Final synchronous source fence; called immediately before repository publication. */
  isCurrent: () => boolean;
}>;

/** Clone only presentation-owned settings so manager mutations cannot change a prepared policy. */
export function capturePresentationSettings(settings: KplexSettings): KplexSettings {
  return Object.assign({}, settings, Object.fromEntries(PRESENTATION_KEYS.map((key) => [key, structuredClone(settings[key])])));
}

/** One weakly owned facade per live settings root; prepared records remain immutable generations.
 * Shallow source values include unknown future keys without inspecting saved theme contents.
 * Nested view profiles retain their own existing field-level cache/invalidations downstream. */
const preparedViews = new WeakMap<KplexSettings, {
  prepared: KplexSettings; entries: [string, unknown][]; value: KplexSettings;
}>();

/** Render prepared presentation with live consent, retaining identity across source/status events. */
export function withPreparedPresentation(settings: KplexSettings, prepared: KplexSettings): KplexSettings {
  const entries = Object.entries(settings), previous = preparedViews.get(settings);
  if (previous?.prepared === prepared && entries.length === previous.entries.length
    && entries.every(([key, value], index) => key === previous.entries[index][0] && Object.is(value, previous.entries[index][1]))) return previous.value;
  const value = Object.assign({}, settings, Object.fromEntries(PRESENTATION_KEYS.map((key) => [key, prepared[key]])),
    { allowRemoteNodeImages: settings.allowRemoteNodeImages === true });
  preparedViews.set(settings, {prepared, entries, value});
  return value;
}

/** Read only the requested field, preserving the collector's first-match note-type precedence. */
function fieldValues(frontmatter: Record<string, unknown>, normalized: string): unknown[] {
  if (!normalized) return [];
  return Object.entries(frontmatter).filter(([key]) => key !== "position" && normalizeFieldName(key) === normalized).map(([, value]) => value);
}

/** Read actual host tag membership for physical notes; sparse compiled tags are not presentation proof. */
function presentationTags(page: GraphPage, cache: CachedMetadata | null): readonly string[] {
  return page.file?.extension === "md" && cache ? getAllTags(cache) ?? [] : page.tags;
}

/** Prefix order already lives in presentation settings. Per-page facets depend only on whether
 * each host tag matched any prefix, so unrelated pages can retain their primary selector proof. */
function changedTagStyleMembership(previous: readonly string[], next: readonly string[]): (tags: readonly string[]) => boolean {
  const before = new Set(previous.map(prefix => prefix.toLowerCase()));
  const after = new Set(next.map(prefix => prefix.toLowerCase()));
  const shared = [...before].filter(prefix => after.has(prefix));
  const removed = [...before].filter(prefix => !after.has(prefix));
  const added = [...after].filter(prefix => !before.has(prefix));
  /** Compare only the difference and use shared prefixes to rule out redundant matches. */
  return tags => (removed.length > 0 || added.length > 0) && tags.some(tag => {
    const name = tag.toLowerCase();
    return removed.some(prefix => name.startsWith(prefix)) !== added.some(prefix => name.startsWith(prefix))
      && !shared.some(prefix => name.startsWith(prefix));
  });
}

/** A matching frontmatter primary selector outranks all inline selectors and needs no body input. */
function needsStyleBody(page: GraphPage, settings: KplexSettings, cache: CachedMetadata | null): boolean {
  const primaryField = normalizeFieldName(settings.primaryTagField);
  const styleTags = presentationTags(page, cache).filter(tag => settings.tagStyleList.some(prefix => matchesStyleTag(tag, prefix)));
  return Boolean(primaryField && styleTags.length
    && !primaryStyleTagFromValues(styleTags, fieldValues(cache?.frontmatter ?? {}, primaryField)));
}

/** Determine whether selected facets need inline input, never treating unavailable body input as empty. */
function needsBody(page: GraphPage, settings: KplexSettings, selection: FacetSelection, cache: CachedMetadata | null): boolean {
  // Neither selected field can become ready from inline values alone without host metadata.
  if (!cache) return false;
  return (selection.noteType && Boolean(normalizeFieldName(settings.noteTypeField))
    && fieldValues(cache.frontmatter ?? {}, normalizeFieldName(settings.noteTypeField))[0] == null)
    || (selection.styleTags && needsStyleBody(page, settings, cache));
}

/** Skip pages whose current and next selected facets are both empty; broad restore preparation still visits all pages through limits. */
function needsFacetPreparation(page: GraphPage, settings: KplexSettings, selection: FacetSelection): boolean {
  if (selection.limits || (selection.names && page.isTag)) return true;
  if (selection.noteType && (page.file?.extension === "md" || page.noteType !== null)) return true;
  return selection.styleTags && ((page.file?.extension === "md" && settings.tagStyleList.length > 0)
    || page.primaryStyleTag !== null || page.styleTags.length > 0 ||
    page.tags.some((tag) => settings.tagStyleList.some((prefix) => matchesStyleTag(tag, prefix))));
}

/** Compute selected facets: ready empties clear prior values, while pending omits unknown fields. */
export function presentationFacetsForPage(
  page: GraphPage, settings: KplexSettings, app: App, body: ParsedBodyMetadata | undefined,
  selection: FacetSelection = ALL_PRESENTATION_FACETS,
): PreparedPageFacets {
  const result: PreparedPageFacets = {};
  if (selection.names && page.isTag) result.name = tagDisplayName(page.path, settings.showFullTagName);
  if (selection.limits) result.maxLabelLength = settings.baseNodeStyle.maxLabelLength ?? 30;
  if (!selection.noteType && !selection.styleTags) return result;
  const file = page.file;
  const cache = file?.extension === "md" && app.vault.getFileByPath(file.path) === file
    ? app.metadataCache.getFileCache(file) : undefined;
  const frontmatter = cache?.frontmatter ?? {};
  const typeField = normalizeFieldName(settings.noteTypeField);
  const primaryField = normalizeFieldName(settings.primaryTagField);
  const materializedNote = file?.extension === "md";
  const fmTypes = fieldValues(frontmatter, typeField);
  const inline = body?.inlineFields;
  const typePending = Boolean(materializedNote && typeField && (!cache || (fmTypes[0] == null && !body)));
  const tags = presentationTags(page, cache ?? null);
  const tagsPending = Boolean(materializedNote && settings.tagStyleList.length
    && (!cache || (needsStyleBody(page, settings, cache ?? null) && !body)));
  if (selection.noteType && !typePending) result.noteType = unwrapNoteType(fmTypes[0] ?? inline?.[typeField]?.[0]);
  if (selection.styleTags && !tagsPending) {
    Object.assign(result, selectStyleTags(tags, settings.tagStyleList,
      [...fieldValues(frontmatter, primaryField), ...(inline?.[primaryField] ?? [])]));
  }
  result.status = {
    ...(selection.noteType ? { noteType: typePending ? "pending" as const : "ready" as const } : {}),
    ...(selection.styleTags ? { styleTags: tagsPending ? "pending" as const : "ready" as const } : {}),
  };
  return result;
}

/** Capture only presentation semantics, avoiding arbitrary or cyclic unrelated property values. */
function selectedInputSignature(page: GraphPage, cache: CachedMetadata | null, body: ParsedBodyMetadata | undefined,
  settings: KplexSettings, selection: FacetSelection): string {
  const typeField = normalizeFieldName(settings.noteTypeField), primaryField = normalizeFieldName(settings.primaryTagField);
  return JSON.stringify([
    selection.noteType ? unwrapNoteType(fieldValues(cache?.frontmatter ?? {}, typeField)[0]) : null,
    selection.noteType ? unwrapNoteType(body?.inlineFields[typeField]?.[0]) : null,
    selection.styleTags ? [page.tags, presentationTags(page, cache)] : null,
    selection.styleTags ? fieldValues(cache?.frontmatter ?? {}, primaryField).filter(value => typeof value === "string") : null,
    selection.styleTags ? (body?.inlineFields[primaryField] ?? []).filter(value => typeof value === "string") : null,
  ]);
}

/** Bind an in-place policy edit to selected facets without capturing unrelated settings or graph policy. */
function selectedPolicySignature(settings: KplexSettings, selection: FacetSelection): string {
  return JSON.stringify([
    selection.names ? settings.showFullTagName : null,
    selection.limits ? settings.baseNodeStyle.maxLabelLength : null,
    selection.noteType ? settings.noteTypeField : null,
    selection.styleTags ? [settings.primaryTagField, settings.tagStyleList] : null,
  ]);
}

/**
 * Stage lightweight facets without acquisition. File/metadata identity, selected lexical values,
 * tags, cached body inputs and caller policy/source lifetime survive every await and final apply.
 * Pending statuses preserve published fields. Ready empty replacements still clear them.
 * Desktop storage can opt into larger private batches within the source size allowance. Optional
 * timings distinguish memory, queued and durable hits and never determine scheduling or readiness.
 */
export async function prepareGraphPresentation(
  pages: Iterable<GraphPage>, settings: KplexSettings, selection: FacetSelection,
  app: App, hot: ReadonlyMap<string, FieldCacheEntry>,
  storage: Pick<KplexIndexedDbCache, "getBodies"> & Partial<Pick<KplexIndexedDbCache, "privateFacetBatchLimit">>,
  isCurrent: () => boolean, onProgress?: () => void,
  backgroundCheckpoint?: () => Promise<void>,
  privateRestore = false,
  timing?: NavigationPhaseTiming,
): Promise<PreparedGraphPresentation | null> {
  const facets = new Map<GraphPage, PreparedPageFacets>();
  const unchanged = privateRestore && selection === ALL_PRESENTATION_FACETS ? [] as GraphPage[] : undefined;
  const batchLimit = unchanged ? storage.privateFacetBatchLimit ?? FACET_BATCH_SIZE : FACET_BATCH_SIZE;
  const policySignature = selectedPolicySignature(settings, selection);
  const revisions: Array<{ page: GraphPage; file: TFile; path: string; mtime: number; size: number;
    cache: CachedMetadata | null; hotEntry?: FieldCacheEntry; signature: string }> = [];
  let pending = 0;
  let started = Date.now();
  let batch: GraphPage[] = [];
  let batchBytes = 0;
  const prefixChanged = selection.previousTagStylePrefixes && !selection.names && !selection.limits && !selection.noteType
    ? changedTagStyleMembership(selection.previousTagStylePrefixes, settings.tagStyleList) : undefined;
  /** A completed native transaction has already yielded to the host. Count validation from here. */
  const resumeSlice = (): void => { started = Date.now(); };
  /** Reject renamed/deleted/modified files as well as a superseded policy or repository lifetime. */
  const inputsCurrent = (inputs: typeof revisions): boolean => isCurrent() && selectedPolicySignature(settings, selection) === policySignature
    && inputs.every(({ page, file, path, mtime, size, cache, hotEntry, signature }) =>
      page.file === file && file.path === path && file.stat.mtime === mtime && file.stat.size === size
      && app.vault.getFileByPath(path) === file && app.metadataCache.getFileCache(file) === cache
      && (!hotEntry || hot.get(path) === hotEntry)
      && selectedInputSignature(page, cache, hotEntry?.body, settings, selection) === signature);
  /** Validate the complete accumulated observation only at final publication, retaining linear work. */
  const current = (): boolean => inputsCurrent(revisions);
  /** Consume one bounded cache batch; no parser or Vault read exists in this provider. */
  const flush = async (): Promise<boolean> => {
    await backgroundCheckpoint?.();
    if (!isCurrent()) return false;
    const inputs: typeof revisions = [];
    const bodies = new Map<string, ParsedBodyMetadata>();
    const requests: Array<{ path: string; mtime: number }> = [];
    const unchangedStyles = new Set<GraphPage>();
    let hotHits = 0;
    for (const page of batch) {
      const file = page.file;
      if (!selection.noteType && !selection.styleTags) continue;
      // A source already removed from the vault has no current inputs. Publish pending facets
      // rather than repeatedly retrying a detached file while normal semantic work is deferred.
      if (file?.extension !== "md" || app.vault.getFileByPath(file.path) !== file) continue;
      const cache = app.metadataCache.getFileCache(file);
      const revision: (typeof revisions)[number] = { page, file, path: file.path, mtime: file.stat.mtime, size: file.stat.size, cache,
        signature: selectedInputSignature(page, cache, undefined, settings, selection) };
      revisions.push(revision); inputs.push(revision);
      // Retain the same metadata proof for skipped pages, including in-place tag edits during
      // another page's cache read. Unchanged membership needs neither a body nor new facets.
      if (prefixChanged && cache && !prefixChanged(presentationTags(page, cache))) {unchangedStyles.add(page);continue;}
      if (!needsBody(page, settings, selection, cache)) continue;
      const entry = hot.get(file.path);
      if (entry && entry.mtime === file.stat.mtime) {
        revision.hotEntry = entry;
        revision.signature = selectedInputSignature(page, cache, entry.body, settings, selection);
        bodies.set(file.path, entry.body);
        hotHits++;
      } else requests.push({ path: file.path, mtime: file.stat.mtime });
    }
    if (timing) {
      timing.bodyHotHits = (timing.bodyHotHits ?? 0) + hotHits;
      timing.bodySkipped = (timing.bodySkipped ?? 0) + inputs.length - requests.length - hotHits;
    }
    if (requests.length) {
      const readStart = timing ? performance.now() : 0;
      const loaded = await storage.getBodies(requests, timing, privateRestore ? resumeSlice : undefined);
      if (timing) {
        timing.reads++;
        timing.readMs += Math.max(0, performance.now() - readStart);
      }
      // Durable bodies are mtime-validated by getBodies and released after this batch. Retain
      // only selected facets and file/metadata/source proofs, never whole-vault parsed bodies.
      for (const [path, body] of loaded) bodies.set(path, body);
    }
    // Validate once after the optional read and before consuming any selected fields.
    if (!inputsCurrent(inputs)) return false;
    for (const page of batch) {
      if (unchangedStyles.has(page) || (prefixChanged && page.file?.extension !== "md" && !prefixChanged(page.tags))) continue;
      const values = presentationFacetsForPage(page, settings, app, page.file ? bodies.get(page.file.path) : undefined, selection);
      if (values.status?.noteType === "pending" || values.status?.styleTags === "pending") pending += 1;
      facets.set(page, values);
    }
    batch = [];
    batchBytes = 0;
    onProgress?.();
    if (Date.now() - started >= 8) {
      const yielded = timing ? performance.now() : 0;
      await yieldToHostTask();
      if (timing) timing.yieldMs += Math.max(0, performance.now() - yielded);
      started = Date.now();
    }
    return inputsCurrent(inputs);
  };
  for (const page of pages) {
    if (!needsFacetPreparation(page, settings, selection)) continue;
    // Neither unstyled attachments nor unresolved targets can supply Markdown fields or inline
    // bodies. Keep the private restore's physical publication fence and pack the body reads.
    if (unchanged && page.file?.extension !== "md" && !page.isTag && !page.tags.length && page.noteType === null
      && page.primaryStyleTag === null && !page.styleTags.length
      && page.maxLabelLength === (settings.baseNodeStyle.maxLabelLength ?? 30)) {
      unchanged.push(page);
      if ((unchanged.length & 255) === 0) {
        onProgress?.();
        if (!isCurrent()) return null;
        if (Date.now() - started >= 8) {
          const yielded = timing ? performance.now() : 0;
          await yieldToHostTask();
          if (timing) timing.yieldMs += Math.max(0, performance.now() - yielded);
          await backgroundCheckpoint?.();
          if (!isCurrent()) return null;
          started = Date.now();
        }
      }
      continue;
    }
    if (batchLimit > FACET_BATCH_SIZE) {
      const size = page.file?.extension === "md" ? page.file.stat.size : 0;
      const bytes = Number.isSafeInteger(size) && size >= 0 ? size : PACKED_SOURCE_BYTES;
      if (batch.length >= FACET_BATCH_SIZE && batchBytes + bytes > PACKED_SOURCE_BYTES && !(await flush())) return null;
      batchBytes += bytes;
    }
    batch.push(page);
    if ((batch.length >= batchLimit || (batch.length >= FACET_BATCH_SIZE && batchBytes >= PACKED_SOURCE_BYTES))
      && !(await flush())) return null;
  }
  if (batch.length && !(await flush())) return null;
  return current() ? { facets, unchanged, pending, isCurrent: current } : null;
}

/** Synchronous publication helper. Status stays runtime-only and never enters persisted pages. */
export function applyPreparedPresentation(
  prepared: PreparedGraphPresentation, statuses: WeakMap<GraphPage, PresentationStatus>,
): void {
  if (prepared.unchanged) for (const page of prepared.unchanged) statuses.set(page, READY_STATUS);
  for (const [page, values] of prepared.facets) {
    const { status, ...fields } = values;
    Object.assign(page, fields);
    if (status) statuses.set(page, { noteType: "pending", styleTags: "pending", ...statuses.get(page), ...status });
  }
}
