/**
 * Obsidian-bound graph construction and per-file semantic patch staging. Full builds collect host
 * structure, cached link maps and Markdown semantics into a private snapshot. Complete parser output
 * is shared with source/URL consumers using exact observation tokens on existing
 * hot and batched body records. Parser reuse never grants neutral-source durability or clears dirty state.
 * Full builds retain selected parser inputs only for their lookup batch. Current parser tokens
 * supersede equal-mtime hot bodies and graph receipts fence the final source commit.
 * A cold coordinator can distinguish queued Markdown edits from unrelated compiler inputs.
 * Physical and host digests still fence publication. Edited atomic owners require a later patch.
 * Cold startup can publish a structure/link baseline and then reuse the same atomic per-file patch boundary to add
 * Markdown semantics progressively without exposing half-committed source state. Node-only recovery
 * streams current durable source facts through the same compiler without retaining relationships.
 * On-demand owners reuse this patch boundary and durable body records; independent background URL
 * discovery uses canonical source patches in an independent graph without unrelated document relationships.
 * Both patch paths consume ordered contributions and resolve pairs after merging other owners.
 * Restart repair binds new folder ancestors, native files and affected Markdown owners in
 * the same overlay so neither partial incidence nor the staged identities leak to readers.
 * Compiler and collector CPU slices dispatch host event tasks, then retain the existing caller-owned
 * cancellation and optional foreground-priority checkpoints before continuing private preparation.
 * URL-only commits may adopt bounded evidence deltas only after their caller confirms exclusive
 * private ownership at the synchronous commit; ordinary/published/large evidence keeps fork/swap.
 * Only independent URL-owner staging activates canonical target/kind facts; ordinary Markdown
 * reconciliation keeps its existing iteration and never creates a whole-graph derived index.
 * URL-only pruning uses canonical lazy existence; ordinary Markdown retains its ordered iterator.
 * Sources with matching fingerprints and bindings publish field/cache/mtime changes without cloning adjacency
 * or adding evidence layers. Map-depth maintenance stays independent of maintenance for new forks.
 * URL-only staging borrows replace-only facets; owned adjacency forks preserve ordering and bounded
 * private delta replay. Display isolation and exact live ownership are separately certified by GraphIndex.
 * Genuine ordinary Markdown edits may flatten bounded positive evidence overrides above one immutable
 * root. Private patch forks preserve the full compactor's eight-patch maintenance/order cadence;
 * tombstones, activated metadata and larger retained payload use the unchanged standalone fallback.
 */
import {canIndexPath, indexedFiles, canIndexReference, indexableMetadata, indexableBody} from "../adapters/obsidian/indexPathPolicy";
import { yieldToHostTask } from "../adapters/obsidian/yieldToHostTask";
import { Platform, TFile, type App } from "obsidian";
import type KplexPlugin from "../main";
import { LinkDirection, RelationType, type GraphPage, type Relation } from "../types";
import { normalizeFieldName } from "../core/contracts/fieldName";
import type { ParsedBodyMetadata, ParsedFileMetadata } from "../core/parser/metadata";
import { mergeFileMetadata } from "./fieldParser";
import { sourceFingerprint, sourceFingerprintCooperative, type SourceFingerprintInputs } from "./SourceFingerprint";
import { MetadataParseCancelledError, type MetadataParser } from "./MetadataParser";
import type { ObsidianSourceAcquisition, SourceGraphPublication } from "../adapters/obsidian/sourceAcquisition";
import type { BodyCacheRequest, BodyCacheWrite, KplexIndexedDbCache } from "./IndexedDbCache";
import type { EvidenceProvenance, EvidenceSourceKind, RelationEvidenceStore } from "./RelationEvidence";
import { resolveEvidencePair } from "./RelationResolver";
import { createGraphState, getGraphPage, type GraphState } from "./GraphState";
import { isUrlAdjacencyMap, UrlAdjacencyMap } from "./UrlAdjacencyMap";
import { perfNow } from "../util/perf";
import { NormalizedGraphCompiler, type CompiledNodeFacets, type CompiledRelationEvidence, type GraphCompilerSourceRead, type PortableGraphCompilation, type PortableNodeCompilation } from "../core/graph/compiler";
import { graphCompilerSettingsFromLegacy } from "../adapters/obsidian/graphContracts";
import { NormalizedSourcePatchPreparer, type PreparedSourceContribution, type SourcePatchReadPort } from "../core/graph/patch";
import type { ReferencePolicySelector } from "../core/graph/sourcePolicy";
import { nodeId, type NodeId } from "../core/graph/model";
import { entityFactForFile, ObsidianStructuralPatchSourceCollector, ObsidianStructuralSourceCollector } from "../adapters/obsidian/structuralSourceCollector";
import { ObsidianHostLinkSourceCollector, readHostLinkSignatureEntries } from "../adapters/obsidian/hostLinkSourceCollector";
import { ObsidianReferenceSourceCollector } from "../adapters/obsidian/ontologySourceCollector";
import {
  createObsidianMetadataSourceHost,
  normalizedBodyUrl,
  ObsidianMetadataSourceCollector,
  type ObsidianMetadataSourceHost,
  type ObsidianMetadataSourceSettings,
} from "../adapters/obsidian/metadataSourceCollector";
import {
  acceptSourceBatch,
  beginSourceRead,
  sourceReadCanPublish,
  sourceRevision,
  sourceGeneration,
  sourceSnapshotRevision,
  type NormalizedSourceBatch,
  type SourceEntityFact,
  type SourceEntityRef,
  type SourceFieldNameFact,
  type SourceReadBoundary,
} from "../core/graph/source";

export type FieldCacheEntry = {
  mtime: number;
  body: ParsedBodyMetadata;
  /** Exact completed parser input, independent of neutral-source durability. */
  inputToken?: string;
  /** Runtime-only semantic fingerprint used to suppress graph work for drawing-only/format-only edits. */
  semanticSignature?: string;
  /** Runtime-only policy of the actual canonical commit; absent cache entries cannot prove reuse. */
  semanticPolicyRevision?: number;
};

export type PatchMarkdownResult = {
  ok: boolean;
  cancelled: boolean;
  rebuildRequired: boolean;
  touchedPagePaths: Set<string>;
  semanticChanges: number;
  semanticNoops: number;
};

export type PatchFileCommit = Readonly<{
  sourcePath: string;
  touchedPagePaths: ReadonlySet<string>;
  semanticChanged: boolean;
  /** Topology matched. A provenance-only recompile still changes durable evidence. */
  unchangedSource?: boolean;
  provenanceChanged?: boolean;
  /** A semantic no-op can still introduce a field into the persisted discovery catalog. */
  discoveryChanged?: boolean;
  /** A later equal-stat edit or metadata observation cannot be acknowledged by this commit. */
  sourcePublication?: SourceGraphPublication;
}>;

export type PatchFilePublisher = (commit: PatchFileCommit, publishPreparedState: () => void) => void;

/** Only this module can lend the patcher a private, already-forked attachment transaction.
 * The graph is written there directly. Even hot caches and fingerprints wait for the full batch. */
const attachmentBatch = Symbol("private attachment repair");
type AttachmentCommit = { commit: PatchFileCommit; publishMetadata: () => void };

/** A live URL owner alone can certify exclusive adjacency at synchronous commit. */
export type UrlAdjacencyPrivacy = (path: string, neighbours: Map<string, Relation>) => boolean;

type FileRevision = {
  path: string;
  mtime: number;
  size: number;
  ctime: number;
  sourceRevision?: number;
};

/** Private to one lookup batch. The selected body can outlive eviction but never its native input. */
type BodyBatchRevision = FileRevision & {
  inputToken?: string;
  retained?: FieldCacheEntry;
  sourceBody?: ParsedBodyMetadata;
};
type BodyBatchFailure = "body-input-changed" | "body-unavailable";

/** These original declaration kinds alone sustain the existing URL-origin lifetime policy. */
const URL_ORIGIN_REFERENCE_KINDS: ReadonlySet<EvidenceSourceKind> = new Set([
  "body-url", "property-url", "frontmatter-ontology", "inline-ontology",
]);

const FILE_OWNED_EVIDENCE = new Set<EvidenceSourceKind>([
  "obsidian-link",
  "unresolved-link",
  "frontmatter-ontology",
  "inline-ontology",
  "body-url",
  "property-url",
  "date-property",
]);

/** Small copy-on-write map used only while staging one incremental file patch. Reads fall through
 * to the published map; writes/deletes stay private until commit. */
const MAX_PATCH_OVERLAY_DEPTH = 8;
/** Existing synchronous publication scale bounds evidence buckets and total URL neighbor replay. */
const MAX_SYNCHRONOUS_PATCH_CHANGES = 1024;

class PatchOverlayMap<K, V> extends Map<K, V> {
  private readonly local = new Map<K, V>();
  private readonly removed = new Set<K>();
  private readonly clonedBaseKeys = new Set<K>();
  readonly depth: number;

  /** Stage clones lazily; initialize first insertions and retire discarded private values before publication. */
  constructor(private readonly base: Map<K, V>, private cloneOnRead?: (value: V) => V,
    private initializeNew?: (value: V) => void, private retireValue?: (value: V) => void) {
    super();
    this.depth = base instanceof PatchOverlayMap ? base.depth + 1 : 1;
  }

  override get size(): number {
    let size = this.base.size;
    for (const key of this.removed) if (this.base.has(key)) size -= 1;
    for (const key of this.local.keys()) if (!this.base.has(key) || this.removed.has(key)) size += 1;
    return size;
  }

  override has(key: K): boolean { return !this.removed.has(key) && (this.local.has(key) || this.base.has(key)); }

  override get(key: K): V | undefined {
    if (this.removed.has(key)) return undefined;
    const local = this.local.get(key);
    if (local !== undefined || this.local.has(key)) return local;
    const value = this.base.get(key);
    if (value === undefined || !this.cloneOnRead) return value;
    const clone = this.cloneOnRead(value);
    this.local.set(key, clone);
    this.clonedBaseKeys.add(key);
    return clone;
  }

  /** Apply a private write; initialize only first insertion, leaving canonical replacement untouched. */
  override set(key: K, value: V): this {
    const previous = this.retireValue && this.local.get(key);
    if (!this.base.has(key) && !this.local.has(key)) this.initializeNew?.(value);
    if (previous !== undefined && previous !== value) this.retireValue?.(previous);
    if (this.base.has(key)) this.clonedBaseKeys.add(key);
    this.removed.delete(key);
    this.local.set(key, value);
    return this;
  }
  /** Retire a removed private value before dropping its last local staging reference. */
  override delete(key: K): boolean {
    const existed = this.has(key);
    if (this.local.has(key)) this.retireValue?.(this.local.get(key)!);
    this.local.delete(key);
    if (this.base.has(key)) this.removed.add(key);
    return existed;
  }
  /** Retire all local private values before shadowing the captured base. */
  override clear(): void {
    if (this.retireValue) for (const value of this.local.values()) this.retireValue(value);
    this.local.clear();
    for (const key of this.base.keys()) this.removed.add(key);
  }

  override *keys(): IterableIterator<K> { for (const [key] of this.entries()) yield key; }
  override *values(): IterableIterator<V> { for (const [, value] of this.entries()) yield value; }
  override *entries(): IterableIterator<[K, V]> {
    const emitted = new Set<K>();
    for (const [key, value] of this.local) {
      if (this.removed.has(key)) continue;
      emitted.add(key);
      yield [key, value];
    }
    for (const [key, value] of this.base) {
      if (emitted.has(key) || this.removed.has(key)) continue;
      yield [key, value];
    }
  }
  override [Symbol.iterator](): IterableIterator<[K, V]> { return this.entries(); }
  override forEach(callbackfn: (value: V, key: K, map: Map<K, V>) => void, thisArg?: unknown): void {
    for (const [key, value] of this.entries()) callbackfn.call(thisArg, value, key, this);
  }

  localEntries(): IterableIterator<[K, V]> { return this.local.entries(); }
  removedKeys(): IterableIterator<K> { return this.removed.values(); }
  *existingLocalEntries(): IterableIterator<[K, V, V]> {
    for (const key of this.clonedBaseKeys) {
      const staged = this.local.get(key);
      const published = this.base.get(key);
      if (staged !== undefined && published !== undefined) yield [key, staged, published];
    }
  }
  publicationValue(key: K): V | undefined {
    if (this.base.has(key)) return this.base.get(key);
    return this.removed.has(key) ? undefined : this.local.get(key);
  }
  /** Read the effective staged value without cloning an untouched adjacency. A retired
   * endpoint has no current value, even if its old identity may be reused at publication. */
  stagedValue(key: K): V | undefined {
    return this.removed.has(key) ? undefined : this.local.has(key) ? this.local.get(key) : this.base.get(key);
  }
  changeCount(): number { return this.local.size + this.removed.size; }
  async flattenCooperative(checkpoint: () => Promise<boolean>): Promise<Map<K, V> | null> {
    const flattened = new Map<K, V>();
    let processed = 0;
    for (const [key, value] of this.entries()) {
      flattened.set(key, value);
      processed += 1;
      if ((processed & 255) === 0 && !(await checkpoint())) return null;
    }
    return flattened;
  }
  /** Published overlays must become read-only views over their base. Clone-on-read is a staging
   * behavior only; leaving it enabled would make ordinary graph reads mutate the published map. */
  seal(): this { this.cloneOnRead = undefined; this.initializeNew = undefined; this.retireValue = undefined; return this; }
}

function isPatchOverlayMap<K, V>(map: Map<K, V>): map is PatchOverlayMap<K, V> {
  return map instanceof PatchOverlayMap;
}

/**
 * Stage scalars and a private adjacency map. Only the isolated URL lane borrows array facets:
 * every writer in that lane replaces arrays, including later aggregate alias publication. Ordinary
 * Markdown callers retain their existing copied facets and no array mutation capability is added.
 * Known owned URL maps fork without copying; unknown adjacency is copied before private writes.
 */
function cloneGraphPage(page: GraphPage, shareArrayFacets = false, privateAdjacency = false): GraphPage {
  return {
    ...page,
    neighbours: privateAdjacency && page.url ? isUrlAdjacencyMap(page.neighbours)
      ? page.neighbours.fork() : UrlAdjacencyMap.copyOf(page.neighbours) : new Map(page.neighbours),
    aliases: shareArrayFacets ? page.aliases : [...page.aliases],
    tags: shareArrayFacets ? page.tags : [...page.tags],
    styleTags: shareArrayFacets ? page.styleTags : [...page.styleTags],
    transient: page.transient ? { ...page.transient } : undefined,
  };
}

function publishGraphPage(target: GraphPage, staged: GraphPage): void {
  target.file = staged.file;
  target.name = staged.name;
  target.url = staged.url;
  target.isFolder = staged.isFolder;
  target.isTag = staged.isTag;
  target.mtime = staged.mtime;
  target.neighbours = staged.neighbours;
  target.aliases = staged.aliases;
  target.tags = staged.tags;
  target.noteType = staged.noteType;
  target.primaryStyleTag = staged.primaryStyleTag;
  target.styleTags = staged.styleTags;
  target.maxLabelLength = staged.maxLabelLength;
  target.transient = staged.transient;
}

/** Only the cold coordinator can account for native Markdown events with a retained patch owner. */
export type StartupMarkdownChanges = {
  count: number;
  owners: Map<string, number>;
  processed: number;
};

/**
 * Builds a complete graph snapshot from vault inputs. It does not publish state or service UI
 * queries; those responsibilities belong to GraphIndex. Collectors emit normalized source facts;
 * the shared compiler selects reference policy and resolves relationships before publication.
 */
export class GraphBuilder {
  private sliceStartedAt = perfNow();
  private batchFailure: BodyBatchFailure | null = null;
  private nativeBindingRejected = false;
  private patchTouchedPagePaths: Set<string> | null = null;
  private readonly sourcePublications = new Map<string, SourceGraphPublication>();
  private readonly semanticFrontmatterFields: Set<string>;
  private readonly semanticInlineFields: Set<string>;
  private readonly metadataSourceHost: ObsidianMetadataSourceHost;
  private readonly metadataSourceSettings: ObsidianMetadataSourceSettings;

  /** Expose one anonymous failure reason for the last full build without retaining any file inputs. */
  get bodyBatchFailure(): BodyBatchFailure | null { return this.batchFailure; }
  get wasNativeBindingRejected(): boolean { return this.nativeBindingRejected; }

  /** Fail closed on a changed or lost selection. Caller cancellation remains a separate outcome. */
  private abortBodyBatch(reason: BodyBatchFailure = "body-input-changed"): false {
    this.batchFailure = reason;
    return false;
  }

  /** Retain finite compatibility facets without selecting ontology/image inputs for collection.
   * An explicit fingerprint map is the sole proof of semantics already applied to its canonical
   * graph. Standalone callers omitting it retain the historical field-cache comparison. */
  constructor(
    private plugin: KplexPlugin,
    private app: App,
    private fieldCache: Map<string, FieldCacheEntry>,
    private metadataParser: MetadataParser,
    private bodyCache: KplexIndexedDbCache,
    private isCurrent: () => boolean,
    private semanticFingerprints?: Map<string, string>,
    private sourceAcquisition: ObsidianSourceAcquisition | null = null,
    private readonly backgroundCheckpoint?: () => Promise<void>,
    private readonly startupChanges?: StartupMarkdownChanges,
  ) {
    this.metadataSourceHost = createObsidianMetadataSourceHost(app);
    this.metadataSourceSettings = {
      noteTypeField: plugin.settings.noteTypeField,
      primaryTagField: plugin.settings.primaryTagField,
    };
    // Keep finite compatibility facets until SI4, but never select ontology/image source inputs.
    this.semanticFrontmatterFields = new Set([
      "aliases", "alias", "tags", "tag", plugin.settings.noteTypeField, plugin.settings.primaryTagField,
    ].map(normalizeFieldName).filter(Boolean));
    this.semanticInlineFields = new Set([
      plugin.settings.noteTypeField, plugin.settings.primaryTagField,
    ].map(normalizeFieldName).filter(Boolean));
  }

  /** Acknowledge only sources actually compiled into the graph the caller just published.
   * Initial source repairs observed during a full build are covered by its later exact input;
   * newer native/cache observations retain their journal entry through the receipt guard.
   * Call only after the owning private graph becomes live; failed/cancelled builders discard it.
   */
  acknowledgePublishedSources(onCommitted?: (path: string) => void, completeEagerGraph = false): void {
    for (const receipt of this.sourcePublications.values()) {
      // The eager compiler reads host links before the note body. A later host edit can
      // therefore predate a current body receipt. Require a real owner patch for the pair.
      // Progressive per-file commits already replace every source family together.
      if (completeEagerGraph && this.startupChanges?.owners.has(receipt.sourcePath)) {
        this.semanticFingerprints?.delete(receipt.sourcePath);
        continue;
      }
      // Retire the coordinator's matching observation at the same synchronous publication.
      // A later edit/cache replacement must survive even when an unrelated source was covered.
      if (receipt.isCurrent() || (completeEagerGraph && receipt.hasOnlyQueuedDependency())) onCommitted?.(receipt.sourcePath);
      this.sourceAcquisition?.acknowledgeGraphSource(receipt);
    }
    this.sourcePublications.clear();
  }

  /** Borrow cached metadata and finite host summaries; do not mirror the complete frontmatter. */
  private sourceFingerprintInputs(file: TFile, body: ParsedBodyMetadata): SourceFingerprintInputs {
    const cache = this.app.metadataCache.getFileCache(file);
    const { resolved, unresolved } = readHostLinkSignatureEntries(this.app.metadataCache, file.path,
      target => canIndexReference(this.app, file.path, target));
    return {
      metadata: { frontmatter: cache?.frontmatter ?? {}, ...body },
      tags: (cache?.tags ?? []).map((item: { tag: string }) => item.tag).sort(),
      resolved, unresolved,
      frontmatterFields: this.semanticFrontmatterFields,
      inlineFields: this.semanticInlineFields,
      isDateProperty: (field) => this.metadataSourceHost.isDateProperty(field, cache?.frontmatter?.[field]),
    };
  }

  /** Compact synchronous parity seam; ontology/image configuration never enters the token. */
  private semanticSourceSignature(file: TFile, body: ParsedBodyMetadata): string {
    return sourceFingerprint(this.sourceFingerprintInputs(file, body));
  }

  /** Full builds, patches and private startup comparisons hash the same neutral stream.
   * A digest alone does not grant graph authority or establish literal resolution equality. */
  async semanticSourceSignatureCooperative(file: TFile, body: ParsedBodyMetadata): Promise<string | null> {
    return sourceFingerprintCooperative(this.sourceFingerprintInputs(file, body), () => this.yieldToHost());
  }


  /** Prepare private map/evidence overlays; URL-only replace-only facets may borrow their arrays. */
  private createPatchState(state: GraphState, forkEvidence = true, shareArrayFacets = false, privateAdjacency = false): GraphState {
    return {
      pages: new PatchOverlayMap(state.pages, /** Clone only this lane's permitted mutable page fields. */ page => cloneGraphPage(page, shareArrayFacets, privateAdjacency),
        /** New URL maps become owned before any relationship is inserted; document maps stay native. */ page => {
          if (privateAdjacency && page.url && !isUrlAdjacencyMap(page.neighbours)) page.neighbours = UrlAdjacencyMap.copyOf(page.neighbours);
        }, privateAdjacency ? /** Pruned/replaced private maps must not escape retirement by leaving the local entries list. */ page => {
          if (isUrlAdjacencyMap(page.neighbours) && state.pages.get(page.path)?.neighbours !== page.neighbours) page.neighbours.discard();
        } : undefined),
      lowercasePathMap: new PatchOverlayMap(state.lowercasePathMap),
      evidence: forkEvidence ? state.evidence.forkForPatch() : state.evidence,
      discoveredFields: new PatchOverlayMap(state.discoveredFields, (value) => ({ ...value })),
    };
  }

  /** Bound retained copy-on-write history before starting another transaction. Compaction builds
   * complete private replacements and publishes them together only after all checkpoints pass.
   * @param includeEvidence A source with a matching fingerprint adds no evidence layer, leaving it intact;
   * independent map-depth maintenance still runs for large field-discovery publications.
   * @param sparseEvidence Only genuine ordinary Markdown edits opt into bounded positive override compaction. */
  private async compactPublishedPatchLayers(state: GraphState, includeEvidence = true, sparseEvidence = false): Promise<boolean> {
    const pageOverlay = isPatchOverlayMap(state.pages) && state.pages.depth >= MAX_PATCH_OVERLAY_DEPTH
      ? state.pages : null;
    const lowercaseOverlay = isPatchOverlayMap(state.lowercasePathMap) && state.lowercasePathMap.depth >= MAX_PATCH_OVERLAY_DEPTH
      ? state.lowercasePathMap : null;
    const fieldOverlay = isPatchOverlayMap(state.discoveredFields) && state.discoveredFields.depth >= MAX_PATCH_OVERLAY_DEPTH
      ? state.discoveredFields : null;
    const compactEvidence = includeEvidence && state.evidence.depth >= MAX_PATCH_OVERLAY_DEPTH;
    if (!pageOverlay && !lowercaseOverlay && !fieldOverlay && !compactEvidence) return this.isCurrent();

    const pages = pageOverlay ? await pageOverlay.flattenCooperative(() => this.yieldToHost()) : state.pages;
    if (!pages) return false;
    const lowercasePathMap = lowercaseOverlay
      ? await lowercaseOverlay.flattenCooperative(() => this.yieldToHost()) : state.lowercasePathMap;
    if (!lowercasePathMap) return false;
    const discoveredFields = fieldOverlay
      ? await fieldOverlay.flattenCooperative(() => this.yieldToHost()) : state.discoveredFields;
    if (!discoveredFields) return false;
    const evidence = compactEvidence ? sparseEvidence
      ? await state.evidence.compactOrdinaryPatchCooperative(/** Retain the ordinary caller's scheduling and lifetime fence. */ () => this.yieldToHost())
      : await state.evidence.compactCooperative(() => this.yieldToHost()) : state.evidence;
    if (!evidence || !this.isCurrent()) return false;

    state.pages = pages;
    state.lowercasePathMap = lowercasePathMap;
    state.discoveredFields = discoveredFields;
    state.evidence = evidence;
    return true;
  }

  private resolvePatchEvidencePair(state: GraphState, sourcePath: string, targetPath: string): void {
    const pages = state.pages;
    resolveEvidencePair(
      pages,
      state.evidence,
      sourcePath,
      targetPath,
      isPatchOverlayMap(pages)
        ? (path, staged) => pages.publicationValue(path) ?? staged
        : undefined,
    );
  }

  /** Publish a fully staged file patch. All expensive parsing/evidence/resolution work happens in
   * the private overlay first; this short final section only preserves existing GraphPage identity
   * and swaps the evidence transaction. URL-only callers independently confirm exclusive evidence
   * and adjacency ownership here, after all awaits; retained displayed maps never receive replay. */
  private commitPatchState(live: GraphState, staged: GraphState,
    canAdoptEvidence?: (evidence: RelationEvidenceStore) => boolean, canAdoptAdjacency?: UrlAdjacencyPrivacy): void {
    const pages = staged.pages as PatchOverlayMap<string, GraphPage>;
    const lowercase = staged.lowercasePathMap as PatchOverlayMap<string, string>;
    const fields = staged.discoveredFields as PatchOverlayMap<string, { name: string; count: number }>;
    // Validate every child before changing any canonical identity. Admission is one total budget,
    // independent of page count; neither ownership nor safety follows from evidence inequality.
    const adopted = canAdoptAdjacency ? new Map<GraphPage, UrlAdjacencyMap<string, Relation>>() : undefined;
    if (adopted && canAdoptAdjacency) {
      const parents = new Map<Map<string, Relation>, number>();
      for (const [, , parent] of pages.existingLocalEntries()) parents.set(parent.neighbours, (parents.get(parent.neighbours) ?? 0) + 1);
      let budget = MAX_SYNCHRONOUS_PATCH_CHANGES;
      for (const [path, child, parent] of pages.existingLocalEntries()) {
        const map = child.neighbours;
        if (!isUrlAdjacencyMap(map)) continue;
        if (!map.isCurrent()) throw new Error("Stale private URL adjacency at publication");
        const base = parent.neighbours;
        if (isUrlAdjacencyMap(base) && parents.get(base) === 1 && base.canAdopt(map, budget) && canAdoptAdjacency(path, base)) {
          adopted.set(child, base); budget -= map.replayCost;
        }
      }
    }

    // Very large edits (for example a note containing ten thousand distinct external URLs) can
    // touch enough page keys that replaying every staged Map mutation would itself become the
    // longest main-thread task. Publish sealed copy-on-write overlays in O(1) instead. Smaller
    // patches are flattened into the existing maps to avoid building deep overlay chains during
    // ordinary editing sessions. Evidence already uses the same copy-on-write publication model.
    // Existing pages have stable identity because Relation stores direct GraphPage targets. Copy
    // staged fields into those identities and make the overlay reference them before publication.
    // New pages can be published directly; deleted pages need no identity preservation.
    for (const [path, stagedPage, publishedPage] of pages.existingLocalEntries()) {
      const map = stagedPage.neighbours, parent = adopted?.get(stagedPage);
      if (parent && isUrlAdjacencyMap(map)) {
        parent.adopt(map, MAX_SYNCHRONOUS_PATCH_CHANGES);
        // Retained private child wrappers are retired, never reassigned to the mutable parent.
        publishGraphPage(publishedPage, { ...stagedPage, neighbours: parent });
      } else {
        if (isUrlAdjacencyMap(map)) {
          if (isUrlAdjacencyMap(publishedPage.neighbours)) publishedPage.neighbours.freeze();
          map.freezeBase();
        }
        publishGraphPage(publishedPage, stagedPage);
      }
      pages.set(path, publishedPage);
    }

    const bulkPublish = pages.changeCount() + lowercase.changeCount() + fields.changeCount() > MAX_SYNCHRONOUS_PATCH_CHANGES;
    if (bulkPublish) {
      live.pages = pages.seal();
      live.lowercasePathMap = lowercase.seal();
      live.discoveredFields = fields.seal();
    } else {
      for (const path of pages.removedKeys()) live.pages.delete(path);
      for (const [path, stagedPage] of pages.localEntries()) live.pages.set(path, stagedPage);
      for (const key of lowercase.removedKeys()) live.lowercasePathMap.delete(key);
      for (const [key, value] of lowercase.localEntries()) live.lowercasePathMap.set(key, value);
      for (const key of fields.removedKeys()) live.discoveredFields.delete(key);
      for (const [key, value] of fields.localEntries()) live.discoveredFields.set(key, value);
    }
    if (!canAdoptEvidence?.(live.evidence)
      || !live.evidence.adoptPrivateFork(staged.evidence, MAX_SYNCHRONOUS_PATCH_CHANGES)) live.evidence = staged.evidence;
  }

  /** Compact only touched URL maps privately; cancellation leaves canonical storage unchanged. */
  private async compactUrlAdjacency(staged: GraphState): Promise<boolean> {
    const pages = staged.pages as PatchOverlayMap<string, GraphPage>;
    for (const [, page] of pages.localEntries()) {
      const map = page.neighbours;
      if (!isUrlAdjacencyMap(map) || !map.needsCompaction(MAX_PATCH_OVERLAY_DEPTH)) continue;
      const flattened = await map.flattenCooperative(/** Compaction yields after each bounded copied chunk. */ () => this.yieldToHost(true));
      if (!flattened) return false;
      page.neighbours = flattened; map.discard();
    }
    return this.isCurrent();
  }

  /** Release cancelled/consumed private wrappers; a published replacement retains its own storage. */
  private disposeUrlAdjacency(live: GraphState, staged: GraphState): void {
    for (const [path, page] of (staged.pages as PatchOverlayMap<string, GraphPage>).localEntries()) {
      const map = page.neighbours;
      if (isUrlAdjacencyMap(map) && live.pages.get(path)?.neighbours !== map) map.discard();
    }
  }

  /** Bind new synthetic nodes from their facets only. Merged evidence supplies their neighbours. */
  private materializePreparedNode(state: GraphState, node: CompiledNodeFacets): boolean {
    const path = node.semanticPath;
    if (!path) return false;
    if (state.pages.has(path)) return true;
    // Existing materialized files are supplied through the stable read port. A previously unknown
    // materialized document/attachment therefore requires structural reconciliation, not optimistic
    // creation inside semantic preparation.
    if (node.file || node.kind === "document" || node.kind === "attachment" || node.kind === "container") return false;
    this.addPage(state, this.createPage({
      path,
      name: node.name,
      url: node.url,
      isTag: node.kind === "tag",
      mtime: node.semanticMtime,
      aliases: [...node.aliases],
      tags: [...node.tags],
      noteType: node.noteType,
      primaryStyleTag: node.primaryStyleTag,
      styleTags: [...node.styleTags],
      maxLabelLength: node.maxLabelLength,
    }));
    return true;
  }

  private preparedEvidenceProvenance(item: CompiledRelationEvidence): EvidenceProvenance {
    return {
      sourceKind: item.sourceKind,
      ...(item.definition === undefined ? {} : { definition: item.definition }),
      ...(item.fieldName === undefined ? {} : { fieldName: item.fieldName }),
      ...(item.rawValue === undefined ? {} : { rawValue: item.rawValue }),
      ...(item.line === undefined ? {} : { line: item.line }),
      ...(item.start === undefined ? {} : { start: item.start }),
      ...(item.end === undefined ? {} : { end: item.end }),
    };
  }

  private addPreparedDeclaration(state: GraphState, item: CompiledRelationEvidence): boolean {
    const sourcePath = item.declaredByPath;
    const targetPath = item.declaredTargetPath;
    if (!sourcePath || !targetPath) return false;
    // Tag hierarchy is shared derived structure. Keep one declaration even when many notes
    // contribute the same nested tag path; leaf memberships retain their own multiplicity.
    if (item.sourceKind === "tag-tree" && sourcePath.startsWith("tag:") && targetPath.startsWith("tag:")
      && state.evidence.between(sourcePath, targetPath).some((existing) => existing.sourceKind === "tag-tree")) return true;
    state.evidence.addDeclaration(sourcePath, targetPath, item.declaredRole, item.relationType, item.direction, this.preparedEvidenceProvenance(item));
    return true;
  }

  /** Apply portable semantic preparation only to the private staging state. Publication, file
   * binding, signatures and callbacks remain outside this method at the existing revision fence. */
  private async applyPreparedSourcePatch(
    state: GraphState,
    sourcePath: string,
    patch: PreparedSourceContribution,
    affected: Set<string>,
    desiredUrlOrigins: Map<string, string>,
    discoveryMode: "patch" | "rebuild",
  ): Promise<boolean> {
    const sourceNode = patch.sourceNode;
    const sourcePage = state.pages.get(sourcePath);
    if (!sourceNode || sourceNode.semanticPath !== sourcePath || !sourcePage) return false;

    let processed = 0;
    for (const node of patch.newNodes()) {
      if (!this.materializePreparedNode(state, node)) return false;
      if (node.semanticPath) affected.add(node.semanticPath);
      processed += 1;
      if ((processed & 63) === 0 && !(await this.yieldToHost())) return false;
    }

    // Preserve the legacy first-meaningful URL label rule without cloning every referenced page.
    // Inspect the current value and clone only a URL page that actually needs a label upgrade.
    for (const node of patch.compilation.nodes.values()) {
      if (node.kind !== "url" || !node.semanticPath || !node.name || node.name === node.url) continue;
      const published = isPatchOverlayMap(state.pages)
        ? state.pages.stagedValue(node.semanticPath)
        : state.pages.get(node.semanticPath);
      if (published?.url && published.name === published.url) {
        const staged = state.pages.get(node.semanticPath);
        if (!staged) return false;
        staged.name = node.name;
        affected.add(node.semanticPath);
      }
      processed += 1;
      if ((processed & 63) === 0 && !(await this.yieldToHost())) return false;
    }

    sourcePage.aliases = [...sourceNode.aliases];
    sourcePage.tags = [...sourceNode.tags];
    sourcePage.noteType = sourceNode.noteType;
    sourcePage.primaryStyleTag = sourceNode.primaryStyleTag;
    sourcePage.styleTags = [...sourceNode.styleTags];
    sourcePage.maxLabelLength = sourceNode.maxLabelLength;

    for (const [normalized, value] of patch.compilation.discoveredFields) {
      const current = state.discoveredFields.get(normalized);
      if (discoveryMode === "rebuild") {
        state.discoveredFields.set(normalized, {
          name: current?.name ?? value.name,
          count: (current?.count ?? 0) + value.count,
        });
      } else if (!current) {
        // Runtime patches cannot cheaply subtract the prior per-file contribution, so they retain
        // the historical discovery contract: learn newly seen fields and let the next full build
        // restore exact counts. Cold progressive ingestion starts from zero and may count exactly.
        state.discoveredFields.set(normalized, { ...value, count: 1 });
      }
    }

    for (const item of patch.declarations()) {
      const declaredBy = item.declaredByPath;
      const declaredTarget = item.declaredTargetPath;
      if (!declaredBy || !declaredTarget) return false;
      affected.add(declaredBy);
      affected.add(declaredTarget);
      if (item.sourceKind === "url-origin") {
        desiredUrlOrigins.set(declaredTarget, declaredBy);
      } else if (!this.addPreparedDeclaration(state, item)) {
        return false;
      } else if (item.sourceKind === "tag-tree" && declaredBy.startsWith("tag:") && declaredTarget.startsWith("tag:")) {
        this.resolvePatchEvidencePair(state, declaredBy, declaredTarget);
        this.resolvePatchEvidencePair(state, declaredTarget, declaredBy);
      }
      processed += 1;
      if ((processed & 127) === 0 && !(await this.yieldToHost())) return false;
    }
    return this.isCurrent();
  }

  /**
   * Reconcile origins with one shared URL policy. Only the isolated URL-owner lane opts into lazy
   * private derived facts; ordinary Markdown edits retain their existing scan without activating a
   * whole-graph index. Both paths preserve all origins and the exact four supporting source kinds.
   */
  private async reconcilePreparedUrlOriginsCooperative(
    state: GraphState,
    candidatePaths: Iterable<string>,
    desiredOrigins: ReadonlyMap<string, string>,
    affected: Set<string>,
    selectiveFacts = false,
  ): Promise<boolean> {
    if (selectiveFacts && !(await state.evidence.ensureDeclaredTargetIndexCooperative(["url-origin"], () => this.yieldToHost()))) return false;
    let processed = 0;
    for (const urlPath of new Set(candidatePaths)) {
      if (!/^https?:\/\//i.test(urlPath)) continue;
      let referenceCount = 0;
      const existingOrigins: string[] = [];
      if (selectiveFacts) {
        for (const kind of URL_ORIGIN_REFERENCE_KINDS) referenceCount += state.evidence.declaredTargetCount(urlPath, kind);
        if (!(await state.evidence.visitDeclaredTargetKindCooperative(urlPath, "url-origin",
          /** Retain every original origin in canonical order, including foreign and duplicate declarations. */
          (item) => { existingOrigins.push(item.declaredByPath); }, () => this.yieldToHost()))) return false;
      } else {
        for (const item of state.evidence.declarationsTouchingIterator(urlPath)) {
          if (item.declaredTargetPath === urlPath && URL_ORIGIN_REFERENCE_KINDS.has(item.sourceKind)) referenceCount++;
          if (item.sourceKind === "url-origin" && item.declaredTargetPath === urlPath) existingOrigins.push(item.declaredByPath);
          processed++;
          if ((processed & 127) === 0 && !(await this.yieldToHost())) return false;
        }
      }
      /** Remove exactly original origin declarations; indexed preparation opens only selected buckets. */
      const removeOrigins = (): Promise<number | null> => selectiveFacts
        ? state.evidence.removeDeclaredTargetKindCooperative(urlPath, "url-origin", () => this.yieldToHost())
        : state.evidence.removeDeclarationsTouchingCooperative(urlPath,
          /** Native Markdown fallback retains the same target/kind predicate. */
          item => item.sourceKind === "url-origin" && item.declaredTargetPath === urlPath, () => this.yieldToHost());
      let desiredOrigin: string | undefined;
      if (!referenceCount) {
        if (existingOrigins.length) {
          const removed = await removeOrigins();
          if (removed === null) return false;
        }
      } else {
        desiredOrigin = desiredOrigins.get(urlPath) ?? existingOrigins[0];
        if (!desiredOrigin) {
          // Root URLs point at their own origin and malformed external references have no origin.
          // The legacy patch path deliberately kept both as URL nodes without a derived self-edge.
          let derivedOrigin: string | null = null;
          try { derivedOrigin = new URL(urlPath).origin; } catch { /* malformed URL */ }
          if (derivedOrigin && derivedOrigin !== urlPath) return false;
        } else {
          if (existingOrigins.length !== 1 || existingOrigins[0] !== desiredOrigin) {
            const removed = await removeOrigins();
            if (removed === null) return false;
            const originPage = state.pages.get(desiredOrigin);
            const urlPage = state.pages.get(urlPath);
            if (!originPage || !urlPage) return false;
            state.evidence.addPair(desiredOrigin, urlPath, "child", RelationType.INFERRED, LinkDirection.TO, { sourceKind: "url-origin", definition: "url-origin" });
          }
          affected.add(desiredOrigin);
        }
      }
      for (const origin of new Set([...existingOrigins, ...(desiredOrigin ? [desiredOrigin] : [])])) {
        this.resolvePatchEvidencePair(state, origin, urlPath);
        this.resolvePatchEvidencePair(state, urlPath, origin);
      }
      affected.add(urlPath);
      processed += 1;
      if ((processed & 31) === 0 && !(await this.yieldToHost())) return false;
    }
    return this.isCurrent();
  }

  private topologySignature(signature: string | undefined): string | null {
    if (!signature?.startsWith("v2:") && !signature?.startsWith("v3:")) return signature ?? null;
    const splitAt = signature.indexOf("~");
    return splitAt < 0 ? signature : signature.slice(0, splitAt);
  }

  private rememberFieldCache(path: string, entry: FieldCacheEntry): void {
    // Refresh insertion order so this remains a true small hot working set during long sessions.
    this.fieldCache.delete(path);
    this.fieldCache.set(path, entry);
    const hotLimit = Platform.isIosApp ? 48 : Platform.isMobile ? 160 : 1200;
    while (this.fieldCache.size > hotLimit) {
      const oldest = this.fieldCache.keys().next();
      if (oldest.done) break;
      this.fieldCache.delete(oldest.value);
    }
  }

  /**
   * Build the authoritative complete graph privately.
   *
   * @param options A caller with an independent durable inventory may let that inventory acquire
   * neutral source heads after graph publication, avoiding a storage transaction per note here.
   * @returns A fully collected state only when every source family remains current through binding;
   * otherwise `null` so the coordinator can retain the previous published graph.
   */
  async build(options: Readonly<{ acquireSources?: boolean; onProgress?: (processed: number, total: number) => void;
    onPhase?: (phase: "host-links" | "notes" | "verify-structure" | "relationships" | "bind-graph") => void }> = {}): Promise<GraphState | null> {
    this.batchFailure = null;
    this.nativeBindingRejected = false;
    this.plugin.startupDiagnostics?.recordWork("fullBuildStarts");
    const compiler = this.createFullCompiler();
    const structuralRead = await this.collectStructuralSources(compiler);
    if (!structuralRead) return null;
    options.onPhase?.("host-links");
    if (!(await this.collectHostLinkSources(compiler))) return null;
    options.onPhase?.("notes");
    if (!(await this.collectMarkdownSources(compiler, options.acquireSources !== false, options.onProgress))) return null;
    options.onPhase?.("verify-structure");
    if (!(await this.finalizeStructuralSources(compiler, structuralRead))) return null;

    options.onPhase?.("relationships");
    const compiled = await compiler.finish();
    if (!compiled || !structuralRead.collector.isBoundaryCurrent(structuralRead.read.boundary) || !this.isCurrent()) return null;
    options.onPhase?.("bind-graph");
    const state = await this.bindCompiledGraph(compiled, structuralRead.collector);
    if (!state || !structuralRead.collector.isBoundaryCurrent(structuralRead.read.boundary) || !this.isCurrent()) return null;
    return state;
  }

  /**
   * Build the low-cost cold-start baseline from vault structure, tag structure and Obsidian's
   * already-resolved link maps without reading Markdown bodies.
   *
   * @returns A graph containing materialized vault nodes and optional host-link relationships, or `null` if
   * the source revision changes while the private read is in flight. The caller may patch Markdown
   * semantics into this state before publishing it as a non-authoritative startup preview.
   */
  async buildStructuralBaseline(): Promise<GraphState | null> {
    return this.buildStructuralProjection("graph");
  }

  /** Compile URL vocabulary with the shared label/origin owner and discard all incidence.
   * A background body scan must never materialize document relationships or ontology fields. */
  async buildBodyUrlVocabulary(file: TFile, body: ParsedBodyMetadata): Promise<readonly GraphPage[] | null> {
    if (!body.urls.length) return [];
    const revision = this.captureFileRevision(file);
    const current = (): boolean => this.isCurrent() && this.fileRevisionMatches(file, revision);
    const compiler = new NormalizedGraphCompiler(this.fullCompilerSettings(), {
      ...this.patchCompilerRuntime(), isCurrent: current,
    }, "nodes");
    const source = entityFactForFile(file);
    if (!(await compiler.seedEntityFact(source))) return null;
    const boundary = { generation: sourceGeneration(`url-vocabulary:${revision.path}:${revision.mtime}`),
      snapshotRevision: sourceSnapshotRevision(`url-vocabulary:${revision.path}:${revision.mtime}`) };
    const read = compiler.beginRead(boundary);
    for (let start = 0, sequence = 0; start < body.urls.length; start += 256, sequence++) {
      if (!current()) return null;
      const records = body.urls.slice(start, start + 256).map(reference => normalizedBodyUrl(source.entity, source.sourceRevision, reference));
      if (!(await compiler.acceptBatch(read, { boundary, sequence, final: start + 256 >= body.urls.length, records }))) return null;
    }
    if (!compiler.completeRead(read, boundary)) return null;
    const nodes = await compiler.finishNodes();
    if (!nodes || !current()) return null;
    const pages: GraphPage[] = [];
    for (const node of nodes.nodes.values()) if (node.kind === "url" && node.semanticPath && node.url) {
      pages.push(this.createPage({ path: node.semanticPath, name: node.name, url: node.url, aliases: [...node.aliases] }));
      if ((pages.length & 127) === 0 && !(await this.yieldToHost())) return null;
    }
    return current() ? pages : null;
  }

  /**
   * Prove a small owner has no external property candidates. Both supported external
   * forms in iterateLinkReferencesFromValue require a literal :// in the raw value.
   * Keep map-only inline input, nested values and large records on the cooperative
   * collector. A positive result is only a request to run that collector.
   */
  private mayHaveUrlProperties(frontmatter: Record<string, unknown> | undefined, body: ParsedBodyMetadata): boolean {
    if (body.inlineFieldOccurrences.length > 32) return true;
    for (const field in body.inlineFields) if (Object.prototype.hasOwnProperty.call(body.inlineFields, field)) return true;
    let remaining = 32, chars = 8192;
    const candidate = (value: unknown): boolean => {
      if (--remaining < 0) return true;
      if (typeof value !== "string") return value !== null && typeof value === "object";
      chars -= value.length;
      return chars < 0 || value.includes("://");
    };
    for (const field in frontmatter) {
      if (field === "position" || !Object.prototype.hasOwnProperty.call(frontmatter, field)) continue;
      const value = frontmatter[field];
      if (Array.isArray(value)) {
        if (--remaining < 0 || value.length > remaining || value.some(candidate)) return true;
      } else if (candidate(value)) return true;
    }
    return body.inlineFieldOccurrences.some(item => candidate(item.value));
  }

  /**
   * Replace one owner's URL-only contribution in an independent disposable graph. The canonical
   * patch preparer and origin-lifetime reconciliation are shared with ordinary Markdown patches;
   * existing inline/property grammar is restricted to external targets; unrelated note relations and source inventory are not acquired here.
   * Private copy-on-write staging is committed only after exact native file/lifetime checks.
   * Evidence and adjacency adoption require independent live privacy checks during that commit.
   * An optional immutable reference selector must belong to the same caller-fenced policy epoch;
   * only configured-field preparation is shared, never source payloads or publication authority.
   * This isolated lane opts into cooperatively activated target/kind facts before origin reconciliation.
   * @returns Paths affected by the synchronous publication, or null after supersession.
   */
  async patchUrlReferences(state: GraphState, file: TFile, body: ParsedBodyMetadata, publisher: PatchFilePublisher, cachedFrontmatter?: Record<string, unknown>,
    canAdoptEvidence?: (evidence: RelationEvidenceStore) => boolean, canAdoptAdjacency?: UrlAdjacencyPrivacy,
    referencePolicy?: ReferencePolicySelector): Promise<Set<string> | null> {
    const revision = this.captureFileRevision(file), sourcePath = revision.path;
    if (!this.isCurrent() || !(await this.compactPublishedPatchLayers(state))) return null;
    const staged = this.createPatchState(state, true, true, Boolean(canAdoptAdjacency));
    try {
      if (!staged.pages.has(sourcePath)) {
        this.addPage(staged, this.createPage({ path: sourcePath, name: file.basename, file }));
        // Inline text alone used to run a complete empty evidence patch. Keep the
        // materialized document and the normal atomic publication, including indexes.
        // Replacements must still retire any prior incidence, aliases and origins.
        if (!body.urls.length && !this.mayHaveUrlProperties(this.app.metadataCache.getFileCache(file)?.frontmatter ?? cachedFrontmatter, body)
          && staged.evidence.declarationsTouchingIterator(sourcePath).next().done) {
          if (!this.isCurrent() || !this.fileRevisionMatches(file, revision)) return null;
          const affected = new Set([sourcePath]);
          this.publishUrlPatch(state, staged, sourcePath, affected, publisher, canAdoptEvidence, canAdoptAdjacency);
          return affected;
        }
      }
      const source = entityFactForFile(file);
      const preparer = new NormalizedSourcePatchPreparer(nodeId(sourcePath), this.fullCompilerSettings(),
        this.patchCompilerRuntime(), this.patchReadPort(staged), referencePolicy);
      const boundary = { generation: sourceGeneration(`url-owner:${sourcePath}:${revision.mtime}`),
        snapshotRevision: sourceSnapshotRevision(`url-owner:${sourcePath}:${revision.mtime}`) };
      const read = preparer.beginRead(boundary);
      const entityBatch = { boundary, sequence: 0, final: body.urls.length === 0, records: [source] };
      if (!(await preparer.acceptBatch(read, entityBatch))) return null;
      for (let start = 0, sequence = 1; start < body.urls.length; start += 256, sequence++) {
        const records = body.urls.slice(start, start + 256).map(/** Preserve canonical identity and lexical provenance. */
          reference => normalizedBodyUrl(source.entity, source.sourceRevision, reference));
        if (!(await preparer.acceptBatch(read, { boundary, sequence, final: start + 256 >= body.urls.length, records }))) return null;
      }
      if (!preparer.completeRead(read, boundary)) return null;
      const cache = this.app.metadataCache.getFileCache(file) ?? (cachedFrontmatter ? { frontmatter: cachedFrontmatter } : null);
      if (this.mayHaveUrlProperties(cache?.frontmatter, body)) {
        const references = new ObsidianReferenceSourceCollector(
          { metadataCache: this.app.metadataCache, resolveLinkpath: this.metadataSourceHost.resolveLinkpath, includesTarget: (source, target) => canIndexReference(this.app, source, target), resolvedLinkCount: this.metadataSourceHost.resolvedLinkCount },
          { isCurrent: this.isCurrent, checkpoint: () => this.yieldToHost(), sourceRevision: () => 0 }, file,
          mergeFileMetadata(indexableMetadata(this.app, file.path, cache), body), { externalOnly: true });
        if (!(await this.collectPatchFinalSource(preparer, references))) return null;
      }
      const result = await preparer.finishForMerge();
      if (result.outcome !== "prepared" || !this.fileRevisionMatches(file, revision)) return null;
      const affected = new Set<string>([sourcePath]), urls = new Set<string>();
      for (const item of staged.evidence.declarationsTouchingIterator(sourcePath)) {
        affected.add(item.declaredTargetPath);
        if (item.sourceKind !== "url-origin" && staged.pages.get(item.declaredTargetPath)?.url) urls.add(item.declaredTargetPath);
      }
      if (await staged.evidence.removeDeclarationsTouchingCooperative(sourcePath,
        /** This isolated graph contains only the owner's canonical external URL evidence. */
        item => item.declaredByPath === sourcePath && FILE_OWNED_EVIDENCE.has(item.sourceKind), () => this.yieldToHost()) === null) return null;
      const origins = new Map<string, string>();
      if (!(await this.applyPreparedSourcePatch(staged, sourcePath, result.patch, affected, origins, "patch"))) return null;
      for (const path of affected) if (staged.pages.get(path)?.url) urls.add(path);
      if (!(await this.reconcilePreparedUrlOriginsCooperative(staged, urls, origins, affected, true))) return null;
      for (const path of affected) if (path !== sourcePath) {
        this.resolvePatchEvidencePair(staged, sourcePath, path);
        this.resolvePatchEvidencePair(staged, path, sourcePath);
      }
      if (!(await this.pruneUnusedUrlNodesCooperative(staged, urls, affected, false, true))) return null;
      if (!(await this.compactUrlAdjacency(staged))) return null;
      if (!this.isCurrent() || !this.fileRevisionMatches(file, revision)) return null;
      // No await below: URL source evidence, incidence and shared origin lifetimes publish together.
      this.publishUrlPatch(state, staged, sourcePath, affected, publisher, canAdoptEvidence, canAdoptAdjacency);
      return affected;
    } finally { this.disposeUrlAdjacency(state, staged); }
  }

  /**
   * Retire a URL owner privately while preserving shared origins and remaining contributors.
   * Independent evidence/adjacency privacy capabilities are checked only during synchronous commit.
   * Selective canonical facts activate only on its private URL-only staging generation.
   */
  async removeUrlOwner(state: GraphState, path: string, publisher: PatchFilePublisher,
    canAdoptEvidence?: (evidence: RelationEvidenceStore) => boolean, canAdoptAdjacency?: UrlAdjacencyPrivacy): Promise<Set<string> | null> {
    if (!(await this.compactPublishedPatchLayers(state))) return null;
    const staged = this.createPatchState(state, true, true, Boolean(canAdoptAdjacency)), affected = new Set<string>([path]), urls = new Set<string>();
    try {
      for (const item of staged.evidence.declarationsTouchingIterator(path)) {
        affected.add(item.declaredTargetPath);
        if (item.sourceKind !== "url-origin" && staged.pages.get(item.declaredTargetPath)?.url) urls.add(item.declaredTargetPath);
      }
      if (await staged.evidence.removeDeclarationsTouchingCooperative(path,
        /** URL-only owner removal never erases shared synthetic origin declarations. */
        item => item.declaredByPath === path && FILE_OWNED_EVIDENCE.has(item.sourceKind), () => this.yieldToHost()) === null) return null;
      staged.pages.delete(path); staged.lowercasePathMap.delete(path.toLowerCase());
      for (const target of affected) if (target !== path) staged.pages.get(target)?.neighbours.delete(path);
      if (!(await this.reconcilePreparedUrlOriginsCooperative(staged, urls, new Map(), affected, true))
        || !(await this.pruneUnusedUrlNodesCooperative(staged, urls, affected, false, true)) || !this.isCurrent()) return null;
      if (!(await this.compactUrlAdjacency(staged))) return null;
      this.publishUrlPatch(state, staged, path, affected, publisher, canAdoptEvidence, canAdoptAdjacency);
      return affected;
    } finally { this.disposeUrlAdjacency(state, staged); }
  }

  /** Enforce exactly-once URL publication; caller privacy is evaluated within the synchronous commit. */
  private publishUrlPatch(live: GraphState, staged: GraphState, sourcePath: string, affected: Set<string>, publisher: PatchFilePublisher,
    canAdoptEvidence?: (evidence: RelationEvidenceStore) => boolean, canAdoptAdjacency?: UrlAdjacencyPrivacy): void {
    let accepting = true, published = false;
    try {
      publisher({ sourcePath, touchedPagePaths: affected, semanticChanged: true }, /** Commit only during the publisher call. */
        () => {
          if (!accepting || published) throw new Error("URL publisher callback expired or already used");
          published = true; this.commitPatchState(live, staged, canAdoptEvidence, canAdoptAdjacency);
        });
    } finally { accepting = false; }
    if (!published) throw new Error("URL publisher did not publish synchronously");
  }

  /** Recover structural vocabulary with canonical materialization and no retained relationships. */
  async buildStructuralNodeBaseline(): Promise<GraphState | null> {
    return this.buildStructuralProjection("nodes");
  }

  /** Shared structural/tag/host collection and final binding for graph and node-only baselines. */
  private async buildStructuralProjection(projection: "graph" | "nodes"): Promise<GraphState | null> {
    const compiler = this.createFullCompiler(projection);
    const structuralRead = await this.collectStructuralSources(compiler);
    if (!structuralRead) return null;
    if (!(await this.collectHostLinkSources(compiler))) return null;
    if (!(await this.finalizeStructuralSources(compiler, structuralRead))) return null;

    const compiled = projection === "nodes" ? await compiler.finishNodes() : await compiler.finish();
    if (!compiled || !structuralRead.collector.isBoundaryCurrent(structuralRead.read.boundary) || !this.isCurrent()) return null;
    const state = await this.bindCompiledGraph(compiled, structuralRead.collector);
    if (!state || !structuralRead.collector.isBoundaryCurrent(structuralRead.read.boundary) || !this.isCurrent()) return null;
    return state;
  }

  /**
   * Recover complete search/suggestion metadata from source authority after graph acceleration loss.
   * This is a node projection, never a full graph build. One Markdown owner is pinned/decoded at a
   * time in the full builder's native Markdown order, preserving the first meaningful URL label.
   * Final physical/host/source fences discard all private nodes on interruption.
   */
  async buildSourceNodeCatalog(onProgress?: () => void): Promise<GraphState | null> {
    this.plugin.startupDiagnostics?.recordWork("nodeCatalogStarts");
    const acquisition = this.sourceAcquisition;
    if (!acquisition?.hasSemanticDependencies()) return null;
    const maintenance = acquisition.getMaintenanceRevision();
    const current = (): boolean => this.isCurrent() && acquisition.hasSemanticDependencies()
      && acquisition.getMaintenanceRevision() === maintenance;
    const baseRuntime = this.patchCompilerRuntime();
    const runtime = { ...baseRuntime, isCurrent: current,
      /** Only completed compiler/replay slices advance the caller's progress observer. */
      yield: async (): Promise<void> => {
        await baseRuntime.yield();
        if (current()) onProgress?.();
      } };
    const compiler = new NormalizedGraphCompiler(this.fullCompilerSettings(), runtime, "nodes");
    const structuralRead = await this.collectStructuralSources(compiler);
    if (!structuralRead || !current() || !(await this.collectHostLinkSources(compiler))) return null;
    for (const file of indexedFiles(this.app, this.app.vault.getMarkdownFiles())) {
      if (!current() || !(await acquisition.replayNodeMetadata(file.path,
        this.metadataSourceSettings, compiler, runtime)) || !current()) return null;
      onProgress?.();
    }
    if (!(await this.finalizeStructuralSources(compiler, structuralRead)) || !current()) return null;
    const compiled = await compiler.finishNodes();
    if (!compiled || !structuralRead.collector.isBoundaryCurrent(structuralRead.read.boundary) || !current()) return null;
    const state = await this.bindCompiledGraph(compiled, structuralRead.collector);
    return state && structuralRead.collector.isBoundaryCurrent(structuralRead.read.boundary) && current() ? state : null;
  }

  /**
   * Stage the finite synthetic endpoints of a retired source against current contributor authority.
   * Negative materialization closes obsolete partial evidence; positive results update finite facets
   * or insert a newly materialized synthetic node. Copy-on-write state remains private until publish.
   * Unclosed source incidence returns a pending patch without joining inventory; a foreground
   * caller must never wait for the background owner it currently pre-empts.
   */
  async prepareNodeImpactPatch(state: GraphState, endpoints: Iterable<SourceEntityRef>): Promise<
    Readonly<{ touched: ReadonlySet<string>; publish: () => void }> | null> {
    if (!this.sourceAcquisition || !this.isCurrent()) return null;
    const staged = this.createPatchState(state);
    const touched = new Set<string>();
    for (const endpoint of endpoints) {
      if (!endpoint.semanticPath) return null;
      const path = endpoint.semanticPath;
      const node = await this.sourceAcquisition.currentEndpointNode(endpoint,
        { revision: "source-node-impact", settings: this.fullCompilerSettings(), isCurrent: this.isCurrent },
        this.metadataSourceSettings, this.patchCompilerRuntime());
      if (node === null || !this.isCurrent()) return null;
      const page = staged.pages.get(path);
      if (page?.file || page?.isFolder) continue;
      if (node) {
        if (page) {
          page.name = node.name;
          // Remaining contributors own the URL aliases after an edit/deletion; retire removed labels.
          page.aliases = [...node.aliases];
        }
        else {
          const restored = this.createPage({ path, name: node.name, file: null, url: node.url,
            isFolder: false, isTag: node.kind === "tag", mtime: node.semanticMtime,
            aliases: [...node.aliases], tags: [...node.tags], noteType: node.noteType,
            primaryStyleTag: node.primaryStyleTag, styleTags: [...node.styleTags], maxLabelLength: node.maxLabelLength });
          this.addPage(staged, restored);
        }
      } else if (page) {
        const removed = await staged.evidence.removeDeclarationsTouchingCooperative(path, () => true, () => this.yieldToHost());
        if (removed === null || !this.isCurrent()) return null;
        for (const neighbour of page.neighbours.keys()) { staged.pages.get(neighbour)?.neighbours.delete(path); touched.add(neighbour); }
        staged.pages.delete(path); staged.lowercasePathMap.delete(path.toLowerCase());
      }
      touched.add(path);
      if (!(await this.yieldToHost())) return null;
    }
    if (!this.isCurrent()) return null;
    return { touched,
      /** The caller performs the final synchronous lifetime fence immediately before publication. */
      publish: (): void => { this.commitPatchState(state, staged); } };
  }

  /** Capture interpretation settings once for full/patch compilation, never for neutral collection. */
  private fullCompilerSettings() {
    return graphCompilerSettingsFromLegacy(this.plugin.settings);
  }

  /** Create either projection with the same captured policy and cooperative cancellation contract. */
  private createFullCompiler(projection: "graph" | "nodes" = "graph"): NormalizedGraphCompiler {
    return new NormalizedGraphCompiler(this.fullCompilerSettings(), {
      now: perfNow,
      /** Full and node-only compilation obey the caller's lane at every consumed CPU slice. */
      yield: async () => { await this.yieldToHost(true); },
      isCurrent: this.isCurrent,
      sliceBudgetMs: Platform.isIosApp ? 7 : Platform.isMobile ? 9 : 13,
      resolverBatchSize: Platform.isIosApp ? 96 : Platform.isMobile ? 160 : 400,
    }, projection);
  }

  /** Give per-file compiler work the same event-task continuation, slice budgets and lifetime as full builds. */
  private patchCompilerRuntime() {
    return {
      now: perfNow,
      /** Resume through the caller's existing priority/policy checkpoint after a compiler slice. */
      yield: async () => { await this.yieldToHost(true); },
      isCurrent: this.isCurrent,
      sliceBudgetMs: Platform.isIosApp ? 7 : Platform.isMobile ? 9 : 13,
      resolverBatchSize: Platform.isIosApp ? 96 : Platform.isMobile ? 160 : 400,
    };
  }

  private patchReadPort(state: GraphState): SourcePatchReadPort {
    return {
      entity: (ref: SourceEntityRef): SourceEntityFact | undefined => {
        if (!ref.semanticPath) return undefined;
        // Read additions, removals and any earlier owner already staged in this transaction.
        // The legacy GraphState is path-keyed; the portable side still retains/refers to the exact
        // producer NodeId supplied in `ref`, and host path binding remains outside core.
        const page = isPatchOverlayMap(state.pages)
          ? state.pages.stagedValue(ref.semanticPath)
          : state.pages.get(ref.semanticPath);
        if (!page) return undefined;
        const entity: SourceEntityRef = {
          id: ref.id,
          kind: ref.kind,
          state: ref.state,
          semanticPath: page.path,
          ...(page.file ? { physicalPath: page.file.path } : ref.physicalPath ? { physicalPath: ref.physicalPath } : {}),
        };
        return {
          kind: "entity",
          source: entity,
          sourceRevision: sourceRevision(`published:${page.path}\u0000${page.mtime ?? ""}`),
          entity,
          name: page.name,
          url: page.url,
          semanticMtime: page.mtime,
          ...(page.file ? {
            file: {
              name: page.file.name,
              extension: page.file.extension,
              path: page.file.path,
              mtime: page.file.stat.mtime,
              basename: page.file.basename,
              ctime: page.file.stat.ctime,
              size: page.file.stat.size,
            },
          } : {}),
        };
      },
    };
  }

  private async collectPatchFinalSource(
    preparer: NormalizedSourcePatchPreparer,
    collector: {
      readonly boundary: SourceReadBoundary;
      collectBatches(consume: (batch: NormalizedSourceBatch) => Promise<boolean> | boolean): Promise<boolean>;
      isBoundaryCurrent(boundary: SourceReadBoundary): boolean;
    },
  ): Promise<boolean> {
    const read = preparer.beginRead(collector.boundary);
    if (!(await collector.collectBatches((batch) => preparer.acceptBatch(read, batch)))) return false;
    return collector.isBoundaryCurrent(read.boundary)
      && preparer.completeRead(read, collector.boundary)
      && this.isCurrent();
  }

  /** Read one patch owner's current links independently of other tracked startup observations. */
  private async collectPatchHostLinks(
    preparer: NormalizedSourcePatchPreparer,
    sourcePath: string,
  ): Promise<boolean> {
    const collector = new ObsidianHostLinkSourceCollector(
      { vault: this.app.vault, metadataCache: this.app.metadataCache,
        includes: (path: string) => canIndexPath(this.app, path),
        includesTarget: (source: string, target: string) => canIndexReference(this.app, source, target) },
      { isCurrent: this.isCurrent, checkpoint: () => this.yieldToHost(), sourceRevision: () => this.compilerSourceRevision(sourcePath) },
      sourcePath,
    );
    const read = preparer.beginRead(collector.boundary);
    if (!(await collector.collectBatches((batch) => preparer.acceptBatch(read, batch)))) return false;
    const finalBatch = await collector.finalize();
    if (!finalBatch || !(await preparer.acceptBatch(read, finalBatch))) return false;
    return collector.isBoundaryCurrent(read.boundary)
      && preparer.completeRead(read, collector.boundary)
      && this.isCurrent();
  }

  /** Stream one source through the same neutral collectors and policy gate used by full builds. */
  private async prepareMarkdownSourcePatch(
    state: GraphState,
    file: TFile,
    meta: ParsedFileMetadata,
  ): Promise<Readonly<{ outcome: "prepared"; patch: PreparedSourceContribution }> | Readonly<{ outcome: "cancelled" | "rejected" | "rebuild-required" }>> {
    const preparer = new NormalizedSourcePatchPreparer(
      nodeId(file.path),
      this.fullCompilerSettings(),
      this.patchCompilerRuntime(),
      this.patchReadPort(state),
    );
    const runtime = {
      isCurrent: this.isCurrent,
      checkpoint: () => this.yieldToHost(),
      sourceRevision: () => this.compilerSourceRevision(file.path),
    };
    const structural = new ObsidianStructuralPatchSourceCollector(
      { vault: this.app.vault, metadataCache: this.app.metadataCache }, runtime, file,
    );
    if (!(await this.collectPatchFinalSource(preparer, structural))) return { outcome: "cancelled" };
    if (!(await this.collectPatchHostLinks(preparer, file.path))) return { outcome: "cancelled" };

    const metadata = new ObsidianMetadataSourceCollector(
      this.metadataSourceHost, runtime, file, meta, this.metadataSourceSettings, "metadata",
    );
    if (!(await this.collectPatchFinalSource(preparer, metadata))) return { outcome: "cancelled" };
    const references = new ObsidianReferenceSourceCollector(
      { metadataCache: this.app.metadataCache, resolveLinkpath: this.metadataSourceHost.resolveLinkpath, includesTarget: (source, target) => canIndexReference(this.app, source, target), resolvedLinkCount: this.metadataSourceHost.resolvedLinkCount }, runtime, file, meta,
    );
    if (!(await this.collectPatchFinalSource(preparer, references))) return { outcome: "cancelled" };
    const relations = new ObsidianMetadataSourceCollector(
      this.metadataSourceHost, runtime, file, meta, this.metadataSourceSettings, "relations",
    );
    if (!(await this.collectPatchFinalSource(preparer, relations))) return { outcome: "cancelled" };

    const prepared = await preparer.finishForMerge();
    if (prepared.outcome === "prepared") return prepared;
    return { outcome: prepared.outcome };
  }

  /** Release a consumed CPU slice and pause background builders at a transaction-free priority boundary. */
  private async yieldToHost(force = false): Promise<boolean> {
    if (!this.isCurrent()) return false;
    const budgetMs = Platform.isIosApp ? 7 : Platform.isMobile ? 9 : 13;
    if (!force && perfNow() - this.sliceStartedAt < budgetMs) return true;
    await yieldToHostTask();
    await this.backgroundCheckpoint?.();
    this.sliceStartedAt = perfNow();
    return this.isCurrent();
  }

  private async parseBody(file: TFile, content: string): Promise<ParsedBodyMetadata | null> {
    try {
      return indexableBody(this.app, file.path, await this.metadataParser.parse(content, this.backgroundCheckpoint));
    } catch (error) {
      if (error instanceof MetadataParseCancelledError || !this.isCurrent()) return null;
      throw error;
    }
  }

  /** Capture observed host events as well as stats before acquiring a body or preparing graph work. */
  private captureFileRevision(file: TFile): FileRevision {
    return { path: file.path, mtime: file.stat.mtime, size: file.stat.size, ctime: file.stat.ctime,
      sourceRevision: this.sourceAcquisition?.getFileRevision(file) };
  }

  /** Equal-stat host edits still invalidate an awaited private build; published state stays untouched. */
  private fileRevisionMatches(file: TFile, revision: FileRevision): boolean {
    return file.path === revision.path && file.stat.mtime === revision.mtime && file.stat.size === revision.size && file.stat.ctime === revision.ctime &&
      canIndexPath(this.app, revision.path) && this.app.vault.getFileByPath(revision.path) === file
      && this.sourceAcquisition?.getFileRevision(file) === revision.sourceRevision;
  }

  private createPage(params: Partial<GraphPage> & Pick<GraphPage, "path" | "name">): GraphPage {
    return {
      path: params.path,
      file: params.file ?? null,
      name: params.name,
      url: params.url ?? null,
      isFolder: params.isFolder ?? false,
      isTag: params.isTag ?? false,
      mtime: params.mtime ?? params.file?.stat.mtime ?? null,
      neighbours: params.neighbours ?? new Map<string, Relation>(),
      aliases: params.aliases ?? [],
      tags: params.tags ?? [],
      noteType: params.noteType ?? null,
      primaryStyleTag: params.primaryStyleTag ?? null,
      styleTags: params.styleTags ?? [],
      maxLabelLength: params.maxLabelLength ?? this.plugin.settings.baseNodeStyle.maxLabelLength ?? 30,
    };
  }

  private addPage(state: GraphState, page: GraphPage): void {
    state.pages.set(page.path, page);
    state.lowercasePathMap.set(page.path.toLowerCase(), page.path);
    this.patchTouchedPagePaths?.add(page.path);
  }

  /** Deduct only events retained by this startup writer. Structural digests, exact native
   * binding and host-link verification still apply. An edit to the source under collection
   * also invalidates that read even if Obsidian preserved the file's physical timestamps. */
  private compilerSourceRevision(owner?: string): number {
    const revision = this.plugin.getIndexSourceRevision();
    const changes = this.startupChanges;
    return changes ? revision - changes.count + (owner ? changes.owners.get(owner) ?? 0 : 0) : revision;
  }

  /** Open a private structure read and retain its physical and tag digest through final binding. */
  private async collectStructuralSources(compiler: NormalizedGraphCompiler): Promise<{
    collector: ObsidianStructuralSourceCollector;
    read: GraphCompilerSourceRead;
  } | null> {
    const collector = new ObsidianStructuralSourceCollector(
      { vault: this.app.vault, metadataCache: this.app.metadataCache, includes: path => canIndexPath(this.app, path) },
      { isCurrent: this.isCurrent, checkpoint: () => this.yieldToHost(), sourceRevision: () => this.compilerSourceRevision() },
    );
    const read = compiler.beginRead(collector.boundary);
    const consumed = await collector.collectBatches((batch) => compiler.acceptBatch(read, batch));
    return consumed && this.isCurrent() ? { collector, read } : null;
  }

  private async finalizeStructuralSources(
    compiler: NormalizedGraphCompiler,
    context: { collector: ObsidianStructuralSourceCollector; read: GraphCompilerSourceRead },
  ): Promise<boolean> {
    const finalBatch = await context.collector.finalize();
    if (!finalBatch || !(await compiler.acceptBatch(context.read, finalBatch))) return false;
    return context.collector.isBoundaryCurrent(context.read.boundary)
      && compiler.completeRead(context.read, context.collector.boundary)
      && this.isCurrent();
  }

  /** Verify the complete host-link digest before consuming the separate Markdown sources. */
  private async collectHostLinkSources(compiler: NormalizedGraphCompiler): Promise<boolean> {
    const collector = new ObsidianHostLinkSourceCollector(
      { vault: this.app.vault, metadataCache: this.app.metadataCache,
        includes: (path: string) => canIndexPath(this.app, path),
        includesTarget: (source: string, target: string) => canIndexReference(this.app, source, target) },
      { isCurrent: this.isCurrent, checkpoint: () => this.yieldToHost(), sourceRevision: () => this.compilerSourceRevision() },
    );
    const read = compiler.beginRead(collector.boundary);
    if (!(await collector.collectBatches((batch) => compiler.acceptBatch(read, batch)))) return false;
    const finalBatch = await collector.finalize();
    if (!finalBatch || !(await compiler.acceptBatch(read, finalBatch))) return false;
    return collector.isBoundaryCurrent(read.boundary)
      && compiler.completeRead(read, collector.boundary)
      && this.isCurrent();
  }

  private async collectFinalCompilerSource(
    compiler: NormalizedGraphCompiler,
    collector: {
      readonly boundary: SourceReadBoundary;
      collectBatches(consume: (batch: NormalizedSourceBatch) => Promise<boolean> | boolean): Promise<boolean>;
      isBoundaryCurrent(boundary: SourceReadBoundary): boolean;
    },
  ): Promise<boolean> {
    const read = compiler.beginRead(collector.boundary);
    if (!(await collector.collectBatches((batch) => compiler.acceptBatch(read, batch)))) return false;
    return collector.isBoundaryCurrent(read.boundary)
      && compiler.completeRead(read, collector.boundary)
      && this.isCurrent();
  }

  /** Collect finite metadata, neutral references and body relations under independent read fences. */
  private async collectMetadataSources(
    compiler: NormalizedGraphCompiler,
    file: TFile,
    meta: ParsedFileMetadata,
  ): Promise<boolean> {
    const runtime = {
      isCurrent: this.isCurrent,
      checkpoint: () => this.yieldToHost(),
      sourceRevision: () => this.compilerSourceRevision(file.path),
    };
    const metadata = new ObsidianMetadataSourceCollector(
      this.metadataSourceHost, runtime, file, meta, this.metadataSourceSettings, "metadata",
    );
    if (!(await this.collectFinalCompilerSource(compiler, metadata))) return false;

    const references = new ObsidianReferenceSourceCollector(
      { metadataCache: this.app.metadataCache, resolveLinkpath: this.metadataSourceHost.resolveLinkpath, includesTarget: (source, target) => canIndexReference(this.app, source, target), resolvedLinkCount: this.metadataSourceHost.resolvedLinkCount }, runtime, file, meta,
    );
    if (!(await this.collectFinalCompilerSource(compiler, references))) return false;

    const relations = new ObsidianMetadataSourceCollector(
      this.metadataSourceHost, runtime, file, meta, this.metadataSourceSettings, "relations",
    );
    return this.collectFinalCompilerSource(compiler, relations);
  }

  /** Bind canonical node facets to exact current host files; node projections retain empty evidence. */
  private async bindCompiledGraph(
    compiled: PortableGraphCompilation | PortableNodeCompilation,
    structuralCollector: ObsidianStructuralSourceCollector,
  ): Promise<GraphState | null> {
    if (!this.isCurrent()) return null;
    const evidence = "legacyEvidence" in compiled ? compiled.legacyEvidence() : createGraphState().evidence;
    if (!evidence) return null;
    const state = createGraphState();
    state.evidence = evidence;
    state.discoveredFields = new Map(compiled.discoveredFields);
    const pagesById = new Map<NodeId, GraphPage>();
    let processed = 0;

    for (const node of compiled.nodes.values()) {
      if (!node.semanticPath) return null;
      let file: TFile | null = null;
      if (node.file) {
        file = structuralCollector.materializedFile(node.file);
        if (!file || file.path !== node.physicalPath) {
          this.nativeBindingRejected = true;
          return null;
        }
      }
      const page = this.createPage({
        path: node.semanticPath,
        name: node.name,
        file,
        url: node.url,
        isFolder: node.kind === "container",
        isTag: node.kind === "tag",
        mtime: node.semanticMtime,
        aliases: [...node.aliases],
        tags: [...node.tags],
        noteType: node.noteType,
        primaryStyleTag: node.primaryStyleTag,
        styleTags: [...node.styleTags],
        maxLabelLength: node.maxLabelLength,
      });
      this.addPage(state, page);
      pagesById.set(node.id, page);
      if ((++processed & 127) === 0 && !(await this.yieldToHost())) return null;
    }

    for (const node of compiled.nodes.values()) {
      const page = pagesById.get(node.id);
      if (!page) return null;
      for (const relation of node.neighbours.values()) {
        const target = pagesById.get(relation.target.id);
        if (!target) return null;
        page.neighbours.set(target.path, { ...relation, target });
        if ((++processed & 127) === 0 && !(await this.yieldToHost())) return null;
      }
    }
    return state;
  }

  /** Acquire bounded body batches, stream neutral facts and hash cooperatively under source/file fences.
   * Retain references to hot hits skipped by IndexedDB until this batch is consumed. Inserting a
   * preceding miss can evict a later hit, particularly after an interrupted full build. */
  private async collectMarkdownSources(compiler: NormalizedGraphCompiler, acquireSources: boolean,
    onProgress?: (processed: number, total: number) => void): Promise<boolean> {
    const files = indexedFiles(this.app, this.app.vault.getMarkdownFiles());
    let processed = 0;
    onProgress?.(processed, files.length);
    const alive = new Set(files.map((file) => file.path));
    for (const cachedPath of this.fieldCache.keys()) {
      if (alive.has(cachedPath)) continue;
      this.fieldCache.delete(cachedPath);
      void this.bodyCache.deleteBody(cachedPath);
    }

    // A handful of medium IDB transactions is much cheaper than one transaction per note. Keep
    // native file reads bounded by both count and bytes so desktop cold start can overlap I/O
    // without retaining a whole vault of Markdown strings. iOS intentionally remains serial.
    const lookupBatchSize = Platform.isIosApp ? 64 : Platform.isMobile ? 96 : 256;
    const writeBatchSize = Platform.isIosApp ? 48 : Platform.isMobile ? 64 : 128;
    const readConcurrency = Platform.isIosApp ? 1 : Platform.isMobile ? 2 : 6;
    const readByteBudget = Platform.isIosApp ? 1.5 * 1024 * 1024 : Platform.isMobile ? 3 * 1024 * 1024 : 8 * 1024 * 1024;
    const pendingWrites: BodyCacheWrite[] = [];

    const flushWrites = async (): Promise<boolean> => {
      if (!pendingWrites.length) return true;
      const batch = pendingWrites.splice(0, pendingWrites.length);
      await this.bodyCache.putBodies(batch);
      return this.isCurrent();
    };

    const readGroups = (input: TFile[]): TFile[][] => {
      const groups: TFile[][] = [];
      let current: TFile[] = [];
      let bytes = 0;
      for (const file of input) {
        const size = Math.max(1, file.stat.size || 0);
        if (current.length && (current.length >= readConcurrency || bytes + size > readByteBudget)) {
          groups.push(current);
          current = [];
          bytes = 0;
        }
        current.push(file);
        bytes += size;
        // A single huge file is allowed to exceed the byte budget, but never shares its group.
        if (bytes >= readByteBudget || current.length >= readConcurrency) {
          groups.push(current);
          current = [];
          bytes = 0;
        }
      }
      if (current.length) groups.push(current);
      return groups;
    };

    for (let batchStart = 0; batchStart < files.length; batchStart += lookupBatchSize) {
      if (!this.isCurrent()) return false;
      const batchFiles = files.slice(batchStart, batchStart + lookupBatchSize);
      const revisions = new Map<TFile, BodyBatchRevision>();
      const misses: TFile[] = [];
      const requests: BodyCacheRequest[] = [];
      for (const file of batchFiles) {
        const revision: BodyBatchRevision = this.captureFileRevision(file);
        revisions.set(file, revision);
        const request: BodyCacheRequest | null = this.sourceAcquisition ? this.sourceAcquisition.getBodyCacheRequest(file)
          : { path: revision.path, mtime: revision.mtime };
        revision.inputToken = request?.inputToken;
        const hot = this.fieldCache.get(revision.path);
        if (request && hot?.mtime === revision.mtime && (request.inputToken === undefined || hot.inputToken === request.inputToken)) {
          revision.retained = hot;
        } else {
          misses.push(file);
          if (request) requests.push(request);
        }
      }
      // Current grammar body-cache records are already batched. On a complete settings rebuild, use those
      // first, then decode neutral chunks only for actual body-cache misses. Reading and pinning
      // every neutral source before the batch lookup made large-vault rebuilds IDB-bound.
      const durable = await this.bodyCache.getBodies(requests);
      if (this.sourceAcquisition) for (const file of misses) {
        if (durable.has(file.path) || this.sourceAcquisition.needsBodyRead(file)) continue;
        const body = await this.sourceAcquisition.readBody(file, this.isCurrent, true);
        if (!this.isCurrent()) return false;
        const revision = revisions.get(file)!;
        if (!this.fileRevisionMatches(file, revision)) return this.abortBodyBatch();
        if (body) revision.sourceBody = body;
      }
      if (!this.isCurrent()) return false;
      // TFile.stat is mutable. Never let an old body read be committed under a newer revision.
      // Abort this private full build if a source changed while the durable lookup was in flight;
      // Main.ts retains the dirty backlog and coalesces the replacement build.
      if (batchFiles.some(/** Reject superseded durable inputs before native reads. */ file =>
        !this.fileRevisionMatches(file, revisions.get(file)!))) return this.abortBodyBatch();

      const needsRead = misses.filter(/** Native reads are the last resort for an uncovered body. */ file =>
        !durable.has(file.path) && !revisions.get(file)!.sourceBody);
      for (const group of readGroups(needsRead)) {
        if (!this.isCurrent()) return false;
        const contents = await Promise.all(group.map(async (file) => ({
          file,
          revision: revisions.get(file)!,
          bodyInput: this.sourceAcquisition?.captureBodyInput(file, this.isCurrent),
          content: Platform.isMobile ? await this.app.vault.read(file) : await this.app.vault.cachedRead(file),
        })));
        if (!this.isCurrent()) return false;
        // One worker services parser requests serially. Awaiting each result avoids retaining cloned
        // payloads while still benefiting from overlapped native reads above.
        for (const { file, revision, content, bodyInput } of contents) {
          // The worker itself does not checkpoint. Admit this P4 submission before checking whether
          // higher-priority work completed the exact input during native I/O or priority suspension.
          if (this.backgroundCheckpoint) await this.backgroundCheckpoint();
          if (!this.isCurrent()) return false;
          if (!this.fileRevisionMatches(file, revision) || bodyInput?.isCurrent() === false) return this.abortBodyBatch();
          const request = this.sourceAcquisition?.getBodyCacheRequest(file);
          if (request?.inputToken !== undefined) {
            const hot = this.fieldCache.get(revision.path);
            const shared = hot?.mtime === revision.mtime && hot.inputToken === request.inputToken ? hot.body
              : this.bodyCache.getQueuedBody(revision.path, revision.mtime, request.inputToken);
            if (shared) {
              const entry = { mtime: revision.mtime, body: shared, inputToken: request.inputToken };
              revision.retained = entry;
              revision.inputToken = entry.inputToken;
              this.rememberFieldCache(revision.path, entry);
              continue;
            }
          }
          const body = await this.parseBody(file, content);
          if (!body || !this.isCurrent()) return false;
          if (!this.fileRevisionMatches(file, revision) || bodyInput?.accept() === false) return this.abortBodyBatch();
          const entry = { mtime: revision.mtime, body, inputToken: bodyInput?.inputToken };
          revision.retained = entry;
          revision.inputToken = entry.inputToken;
          // Complete lexical input may serve URL/foreground work before this private graph's
          // group yield. Durability stays batched; semantic signatures publish only below.
          this.rememberFieldCache(revision.path, entry);
          pendingWrites.push({ path: revision.path, mtime: revision.mtime, body,
            inputToken: bodyInput?.inputToken, isCurrent: bodyInput?.isCurrent });
          if (pendingWrites.length >= writeBatchSize && !(await flushWrites())) return false;
        }
        if (!(await this.yieldToHost())) return false;
      }

      for (const file of batchFiles) {
        if (!this.isCurrent()) return false;
        const revision = revisions.get(file)!;
        if (!this.fileRevisionMatches(file, revision)) return this.abortBodyBatch();
        const request = this.sourceAcquisition?.getBodyCacheRequest(file);
        if (request === null) return this.abortBodyBatch();
        // A later completed parser observation can supersede an equal-stat body. Take an
        // exact live replacement, or require the original selection to remain current.
        const inputToken = request?.inputToken;
        let entry = revision.retained;
        if (inputToken !== revision.inputToken) {
          const current = this.fieldCache.get(revision.path);
          if (inputToken === undefined || current?.inputToken !== inputToken || current.mtime !== revision.mtime) return this.abortBodyBatch();
          entry = current;
        }
        // Do not reinsert evicted hits. Doing so would cascade evictions into the next batch.
        if (!entry) {
          const body = revision.sourceBody ?? durable.get(revision.path);
          if (!body) return this.abortBodyBatch("body-unavailable");
          // A neutral source is independently authenticated. It cannot inherit a parser token
          // from a body-cache request that missed.
          entry = { mtime: revision.mtime, body, inputToken: revision.sourceBody ? undefined : inputToken };
          this.rememberFieldCache(revision.path, entry);
        }

        // A complete semantic build already validates its own source revision and publication.
        // Its durable source inventory runs independently after publication; awaiting one source
        // activation per file here would put storage latency on every settings rebuild.
        const acquisition = acquireSources ? await this.sourceAcquisition?.acquire(file, entry.body, this.isCurrent, true) : undefined;
        if (acquisition?.current === false || !this.isCurrent()) return false;
        if (!this.fileRevisionMatches(file, revision)) return this.abortBodyBatch();
        const sourcePublication = this.sourceAcquisition?.captureGraphSource(file);
        const meta = mergeFileMetadata(indexableMetadata(this.app, file.path, this.app.metadataCache.getFileCache(file)), entry.body);
        const signature = await this.semanticSourceSignatureCooperative(file, entry.body);
        if (!signature || !this.isCurrent()) return false;
        if (!this.fileRevisionMatches(file, revision)) return this.abortBodyBatch();
        entry.semanticSignature = signature;
        this.semanticFingerprints?.set(revision.path, signature);
        if (!(await this.collectMetadataSources(compiler, file, meta))) return false;
        if (!this.fileRevisionMatches(file, revision)) return this.abortBodyBatch();
        if (!(await this.yieldToHost())) return false;
        if (sourcePublication) this.sourcePublications.set(file.path, sourcePublication);
        onProgress?.(++processed, files.length);
      }
    }
    if (!(await flushWrites())) return false;
    return this.isCurrent();
  }

  /**
   * Bind an offline endpoint delta and all its Markdown owners in one sparse overlay. Added
   * folder pages must precede their children and must not replace a published page. Incoming
   * declarations are replaced by their proven owners, so dropping the old endpoint first lets
   * the compiler recreate any remaining literal as a normal unresolved node. The same overlay
   * preserves canonical relation targets for existing identities and keeps the previous read
   * intact if any owner fails. The caller must recheck the native lifetime before publication.
   */
  async prepareEndpointRepair(state: GraphState, files: readonly TFile[], additions: readonly GraphPage[],
    removals: ReadonlySet<string>, referrers: ReadonlySet<string>): Promise<{
      touched: ReadonlySet<string>; current: () => boolean; publish: (publisher: PatchFilePublisher) => void;
    } | null> {
    const revisions = files.map(file => this.captureFileRevision(file));
    if (!(await this.compactPublishedPatchLayers(state, true, true))) return null;
    const staged = this.createPatchState(state), touched = new Set<string>();
    for (const path of removals) {
      const page = staged.pages.get(path);
      if (!page || page.file || page.isFolder || page.isTag || page.url) return null;
      for (const item of staged.evidence.declarationsTouchingIterator(path)) {
        if (item.declaredTargetPath !== path || (item.sourceKind !== "file-tree" && !referrers.has(item.declaredByPath))) return null;
      }
      for (const neighbour of page.neighbours.keys()) {
        staged.pages.get(neighbour)?.neighbours.delete(path);
        touched.add(neighbour);
      }
      staged.evidence.removeDeclarationsTouching(path, () => true);
      staged.pages.delete(path);
      staged.lowercasePathMap.delete(path.toLowerCase());
      touched.add(path);
      if (!(await this.yieldToHost())) return null;
    }
    for (const page of additions) {
      const path = page.path;
      // The captured extension is ordered parent first. New folders, including empty
      // branches, have no TFile and must resolve into this same private overlay.
      const folder = page.isFolder ? path.slice("folder:".length).split("/").slice(0, -1).join("/") : page.file?.parent?.path;
      const parent = folder && folder !== "/" ? "folder:" + folder : "folder:/";
      if (!staged.pages.get(parent)?.isFolder) return null;
      const previous = staged.pages.get(path);
      if (page.isFolder && previous) return null;
      if (previous) page.neighbours = previous.neighbours;
      staged.pages.set(path, page);
      staged.lowercasePathMap.set(path.toLowerCase(), path);
      staged.evidence.addPair(parent, path, "child", RelationType.DEFINED, LinkDirection.FROM, {
        sourceKind: "file-tree", definition: "file-tree",
      });
      this.resolvePatchEvidencePair(staged, parent, path);
      this.resolvePatchEvidencePair(staged, path, parent);
      touched.add(path);
      touched.add(parent);
      if (!(await this.yieldToHost())) return null;
    }
    const commits: AttachmentCommit[] = [];
    const result = await this.patchMarkdownFiles(staged, files, {
      useDurableCache: true, attachmentReferrers: referrers, [attachmentBatch]: commits,
    });
    if (!result.ok || commits.length !== files.length) return null;
    return {
      touched,
      /** An earlier owner can change during compilation of the last one. */
      current: () => this.isCurrent() && commits.every(({commit}, i) =>
        this.fileRevisionMatches(files[i], revisions[i]) && commit.sourcePublication?.isCurrent() !== false),
      /** No asynchronous work can split graph and source receipt publication. */
      publish: publisher => {
        this.commitPatchState(state, staged);
        for (const {commit, publishMetadata} of commits) publisher(commit, publishMetadata);
      },
    };
  }

  /**
   * Parse Markdown sources and commit each source through the existing atomic patch boundary.
   *
   * Runtime/warm-start callers replace declarations owned by modified files on a hydrated graph.
   * Cold progressive startup sets `discoveryMode: "rebuild"` and feeds every source exactly once
   * into a structural baseline, forcing semantic application even when a prior cancelled attempt
   * left a hot body/fingerprint cache entry behind. Structural vault changes remain the caller's
   * responsibility. Cancellation still retains previously committed sources; progress is durable
   * through neutral source heads without pausing ingestion to serialize a full graph.
   * Matching source fingerprints with unchanged resolution retain adjacency and evidence; field discovery, mtime, hot body
   * and fingerprint still publish together after source acquisition and exact revision/lifetime checks.
   */
  async patchMarkdownFiles(
    state: GraphState,
    files: readonly TFile[],
    options: {
      useDurableCache?: boolean;
      awaitBodyWrite?: boolean;
      publishFileCommit?: PatchFilePublisher;
      /** A recovered vocabulary has no complete evidence; validate shared synthetic lifetimes locally. */
      sourceNodeBaseline?: boolean;
      /** Full cold-start ingestion counts every discovered field exactly once per source. */
      discoveryMode?: "patch" | "rebuild";
      /** Reinterpret all owners for policy changes, or just those whose foreground
       * resolution proof has already been consumed before restoring a saved graph. */
      forceRecompile?: boolean | ReadonlySet<string>;
      /** An offline attachment change can alter a property binding without changing its
       * owner's body. Preserve the normal semantic no-op for unrelated prose edits. */
      attachmentReferrers?: ReadonlySet<string>;
      [attachmentBatch]?: AttachmentCommit[];
      /** The owning progressive writer may service visible edits before private source staging.
       * Synchronous no-work/skip decisions add no task yield; a failed nested patch cancels this pass. */
      beforeFile?: (file: TFile) => Promise<"skip" | "cancel" | undefined> | "skip" | undefined;
    } = {},
  ): Promise<PatchMarkdownResult> {
    const touchedPagePaths = new Set<string>();
    let semanticChanges = 0;
    let semanticNoops = 0;
    const useDurableCache = options.useDurableCache === true;
    const awaitBodyWrite = options.awaitBodyWrite === true;
    const discoveryMode = options.discoveryMode ?? "patch";
    const batch = options[attachmentBatch];

    for (const file of files) {
      if (!this.isCurrent()) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      const admitted = options.beforeFile?.(file);
      const decision = admitted && typeof admitted !== "string" ? await admitted : admitted;
      if (decision === "skip") continue;
      if (decision === "cancel" || !this.isCurrent()) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      const revision = this.captureFileRevision(file);
      const sourcePath = revision.path;
      const fileTouchedPagePaths = new Set<string>();
      let sourcePublication: SourceGraphPublication | undefined;
      this.patchTouchedPagePaths = fileTouchedPagePaths;
      const publishFileCommit = (semanticChanged: boolean, publishPreparedState: () => void, discoveryChanged = false,
        provenanceChanged = false): void => {
        fileTouchedPagePaths.add(sourcePath);
        const commit: PatchFileCommit = {
          sourcePath,
          touchedPagePaths: new Set(fileTouchedPagePaths),
          semanticChanged,
          ...(!semanticChanged ? { unchangedSource: true } : {}),
          ...(provenanceChanged ? { provenanceChanged: true } : {}),
          ...(discoveryChanged ? {discoveryChanged: true} : {}),
          ...(sourcePublication ? { sourcePublication } : {}),
        };
        for (const path of fileTouchedPagePaths) touchedPagePaths.add(path);
        if (batch) {
          batch.push({commit, publishMetadata: publishPreparedState});
          return;
        }
        if (!options.publishFileCommit) {
          publishPreparedState();
          if (sourcePublication) this.sourcePublications.set(sourcePath, sourcePublication);
          return;
        }
        let published = false;
        let acceptingPublication = true;
        const publishOnce = (): void => {
          if (!acceptingPublication) throw new Error(`Patch publisher callback expired: ${sourcePath}`);
          if (published) throw new Error(`Patch commit published more than once: ${sourcePath}`);
          published = true;
          publishPreparedState();
        };
        try {
          options.publishFileCommit(commit, publishOnce);
        } finally {
          acceptingPublication = false;
        }
        if (!published) throw new Error(`Patch publisher did not publish synchronously: ${sourcePath}`);
      };
      const page = getGraphPage(state, sourcePath);
      if (!page) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };

      // Reuse neutral bodies on metadata/target-only changes. An observed content edit requires
      // either new parsing or its exact completed-input token, even at equal mtime/size. Legacy body
      // lookup remains opt-in; private source staging has an independent bounded storage lifetime.
      const previousEntry = this.fieldCache.get(sourcePath);
      let body: ParsedBodyMetadata | null = null;
      let bodyToken: string | undefined;
      const cacheRequest = this.sourceAcquisition?.getBodyCacheRequest(file);
      const freshBodyRequired = this.sourceAcquisition?.needsBodyRead(file) === true;
      if (previousEntry && previousEntry.mtime === revision.mtime && (cacheRequest?.inputToken !== undefined
        ? previousEntry.inputToken === cacheRequest.inputToken : !freshBodyRequired)) {
        body = previousEntry.body;
        bodyToken = previousEntry.inputToken;
      } else if (!freshBodyRequired && (useDurableCache || this.sourceAcquisition)) {
        body = await this.sourceAcquisition?.readBody(file, this.isCurrent, true) ?? null;
        if (body) bodyToken = cacheRequest?.inputToken;
        if (!body && useDurableCache) body = await this.bodyCache.getBody(sourcePath, revision.mtime);
        if (!this.isCurrent() || !this.fileRevisionMatches(file, revision)) {
          return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
        }
      }

      if (!body && cacheRequest?.inputToken !== undefined) {
        body = this.bodyCache.getQueuedBody(cacheRequest.path, cacheRequest.mtime, cacheRequest.inputToken);
        if (!body && useDurableCache) body = (await this.bodyCache.getBodies([cacheRequest])).get(sourcePath) ?? null;
        if (body) bodyToken = cacheRequest.inputToken;
      }

      if (!body) {
        const bodyInput = this.sourceAcquisition?.captureBodyInput(file, this.isCurrent);
        const content = Platform.isMobile ? await this.app.vault.read(file) : await this.app.vault.cachedRead(file);
        if (!this.isCurrent() || !this.fileRevisionMatches(file, revision)) {
          return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
        }

        body = await this.parseBody(file, content);
        if (!body || !this.isCurrent() || !this.fileRevisionMatches(file, revision) || bodyInput?.accept() === false) {
          return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
        }

        if (awaitBodyWrite) {
          await this.bodyCache.putBody(sourcePath, revision.mtime, body, bodyInput);
          if (!this.isCurrent() || !this.fileRevisionMatches(file, revision)) {
            return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
          }
        } else {
          this.bodyCache.queueBodyWrite(sourcePath, revision.mtime, body, bodyInput);
        }
        bodyToken = bodyInput?.inputToken;
      }

      if (!this.fileRevisionMatches(file, revision)) {
        return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      const acquisition = await this.sourceAcquisition?.acquire(file, body, this.isCurrent, true);
      if (acquisition?.current === false || !this.isCurrent() || !this.fileRevisionMatches(file, revision)) {
        return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      const retiredEndpoints = options.sourceNodeBaseline ? this.sourceAcquisition?.nodeImpactEndpoints(sourcePath) : undefined;
      sourcePublication = this.sourceAcquisition?.captureGraphSource(file);
      if (retiredEndpoints === null) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      const signature = await this.semanticSourceSignatureCooperative(file, body);
      if (!signature || !this.isCurrent() || !this.fileRevisionMatches(file, revision)) {
        return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      // A progressive rebuild starts from a structural-only baseline. A body cache entry left by a
      // cancelled earlier attempt is useful for parsing, but its semantic fingerprint must never
      // suppress applying that source to the fresh baseline. Runtime patches do have prior semantics.
      // An explicit receipt map belongs to this canonical graph. A body cache can outlive a
      // replaced/restored state, so its signature cannot certify an added structural-only page.
      // Standalone callers without a canonical map retain the historical cache-based behavior.
      // Aggregate link counts can be identical even when two literals swap destinations.
      // A changed authenticated resolution must publish before this fingerprint can be reused.
      const forced = typeof options.forceRecompile === "boolean" ? options.forceRecompile : options.forceRecompile?.has(sourcePath);
      const previousSignature = discoveryMode === "rebuild" || forced || options.attachmentReferrers?.has(sourcePath)
        || sourcePublication?.resolutionChanged
        ? undefined
        : this.semanticFingerprints ? this.semanticFingerprints.get(sourcePath) : previousEntry?.semanticSignature;
      if ((!batch && !(await this.compactPublishedPatchLayers(state, previousSignature !== signature, true))) || !this.fileRevisionMatches(file, revision)) {
        return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      const stagedState = batch ? state : this.createPatchState(state, previousSignature !== signature);

      if (previousSignature === signature) {
        const previousFieldCount = state.discoveredFields.size;
        // Only field discovery needs an overlay. The existing canonical page receives its scalar
        // mtime at commit; reading it through the staging map would clone all of its unchanged
        // adjacency/arrays. No shared page value is mutated during awaited source/field preparation.
        const meta = mergeFileMetadata(indexableMetadata(this.app, file.path, this.app.metadataCache.getFileCache(file)), body);
        if (!(await this.applyFieldNameSourceFacts(stagedState, file, meta))) {
          return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
        }
        if (!this.isCurrent() || !this.fileRevisionMatches(file, revision)) {
          return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
        }
        if (!(await this.yieldToHost(true)) || !this.fileRevisionMatches(file, revision) || sourcePublication?.isCurrent() === false) {
          return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
        }
        // A private batch copies page fields into existing identities at its final commit.
        // Set the staged mtime there before the copy. A normal patch still owns the live page.
        if (batch) page.mtime = revision.mtime;
        publishFileCommit(false, /** Publish metadata/cache together without an adjacency write. */ () => {
          if (!batch) {
            this.commitPatchState(state, stagedState);
            page.mtime = revision.mtime;
          }
          if (retiredEndpoints) this.sourceAcquisition?.acknowledgeNodeImpacts(sourcePath, retiredEndpoints);
          this.rememberFieldCache(sourcePath, { mtime: revision.mtime, body, inputToken: bodyToken, semanticSignature: signature });
          this.semanticFingerprints?.set(sourcePath, signature);
        }, stagedState.discoveredFields.size !== previousFieldCount);
        semanticNoops += 1;
        if (!(await this.yieldToHost())) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
        continue;
      }

      const stagedPage = getGraphPage(stagedState, sourcePath);
      if (!stagedPage) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      const topologyChanged = this.topologySignature(previousSignature) !== this.topologySignature(signature);
      const affected = new Set<string>();
      const oldTagPaths = new Set<string>();
      const oldUrlPaths = new Set<string>();
      const oldVirtualPaths = new Set<string>();
      for (const endpoint of retiredEndpoints?.values() ?? []) {
        if (!endpoint.semanticPath) continue;
        if (endpoint.kind === "tag") oldTagPaths.add(endpoint.semanticPath);
        else if (endpoint.kind === "url") oldUrlPaths.add(endpoint.semanticPath);
        else if (endpoint.kind === "unresolved") oldVirtualPaths.add(endpoint.semanticPath);
      }
      const desiredUrlOrigins = new Map<string, string>();
      touchedPagePaths.add(sourcePath);
      const meta = mergeFileMetadata(indexableMetadata(this.app, file.path, this.app.metadataCache.getFileCache(file)), body);
      const preparation = await this.prepareMarkdownSourcePatch(stagedState, file, meta);
      if (preparation.outcome === "rebuild-required") {
        return { ok: false, cancelled: false, rebuildRequired: true, touchedPagePaths, semanticChanges, semanticNoops };
      }
      if (preparation.outcome !== "prepared" || !this.isCurrent() || !this.fileRevisionMatches(file, revision)) {
        return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      const preparedPatch = preparation.patch;

      // Capture the removed endpoints in the cooperative filter itself. This avoids collecting
      // every incident pair key twice before replacement, including unchanged incoming owners.
      const removed = await stagedState.evidence.removeDeclarationsTouchingCooperative(sourcePath,
        /** Keep incoming evidence and track the synthetic endpoints whose support may disappear. */ (item) => {
          const ownedByFile = item.declaredByPath === sourcePath && FILE_OWNED_EVIDENCE.has(item.sourceKind);
          const tagMembership = item.sourceKind === "tag-tree" && item.declaredTargetPath === sourcePath && item.declaredByPath.startsWith("tag:");
          if (!ownedByFile && !tagMembership) return false;
          affected.add(item.declaredByPath);
          affected.add(item.declaredTargetPath);
          if (tagMembership) oldTagPaths.add(item.declaredByPath);
          const target = stagedState.pages.get(item.declaredTargetPath);
          if (options.attachmentReferrers && ownedByFile && target && !target.file && !target.url && !target.isTag && !target.isFolder) {
            oldVirtualPaths.add(target.path);
          }
          if (target?.url && URL_ORIGIN_REFERENCE_KINDS.has(item.sourceKind)) {
            oldUrlPaths.add(item.declaredTargetPath);
          }
          return true;
        }, /** Yield and recheck lifetime while the mutated evidence fork is still private. */ () => this.yieldToHost());
      if (removed === null) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };

      if (!(await this.applyPreparedSourcePatch(stagedState, sourcePath, preparedPatch, affected, desiredUrlOrigins, discoveryMode))) {
        return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      stagedPage.mtime = revision.mtime;
      let processed = 0;
      for (const item of stagedState.evidence.declarationsTouchingIterator(sourcePath)) {
        affected.add(item.declaredByPath);
        affected.add(item.declaredTargetPath);
        if (stagedState.pages.get(item.declaredTargetPath)?.url && URL_ORIGIN_REFERENCE_KINDS.has(item.sourceKind)) {
          oldUrlPaths.add(item.declaredTargetPath);
        }
        processed += 1;
        if ((processed & 127) === 0 && !(await this.yieldToHost())) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      if (!(await this.pruneEmptyTagNodesCooperative(stagedState, oldTagPaths, affected, options.sourceNodeBaseline))) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      if (!(await this.reconcilePreparedUrlOriginsCooperative(stagedState, oldUrlPaths, desiredUrlOrigins, affected))) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      for (const targetPath of affected) {
        fileTouchedPagePaths.add(targetPath);
        if (targetPath !== sourcePath) {
          this.resolvePatchEvidencePair(stagedState, sourcePath, targetPath);
          this.resolvePatchEvidencePair(stagedState, targetPath, sourcePath);
        }
        processed += 1;
        if ((processed & 31) === 0 && !(await this.yieldToHost())) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      if (!(await this.pruneUnusedUrlNodesCooperative(stagedState, oldUrlPaths, affected, options.sourceNodeBaseline))) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      for (const path of oldVirtualPaths) {
        const old = stagedState.pages.get(path);
        if (!old || old.file || old.url || old.isTag || old.isFolder) continue;
        if (options.attachmentReferrers && !options.sourceNodeBaseline) {
          // Durable source heads may already describe the new target. The snapshot still
          // contains the old spelling, and another owner may legitimately still refer to it.
          if (stagedState.evidence.declarationsTouchingIterator(path).next().done) {
            stagedState.pages.delete(path);
            if (stagedState.lowercasePathMap.get(path.toLowerCase()) === path) stagedState.lowercasePathMap.delete(path.toLowerCase());
            affected.add(path);
          }
          if (!(await this.yieldToHost())) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
          continue;
        }
        const ref: SourceEntityRef = { id: nodeId(path), kind: "unresolved", state: "unresolved", semanticPath: path };
        const node = await this.sourceAcquisition?.currentEndpointNode(ref,
          { revision: "source-node-prune", settings: this.fullCompilerSettings(), isCurrent: this.isCurrent },
          this.metadataSourceSettings, this.patchCompilerRuntime());
        if (node === null || !this.sourceAcquisition || !this.isCurrent()) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
        if (!node) { stagedState.pages.delete(path); stagedState.lowercasePathMap.delete(path.toLowerCase()); affected.add(path); }
      }
      for (const targetPath of affected) fileTouchedPagePaths.add(targetPath);

      if (!this.isCurrent() || !this.fileRevisionMatches(file, revision)) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      // Start the atomic publication section at a fresh event-loop slice. The graph/search commit
      // itself must remain synchronous for consistency, so do not let earlier staged work consume
      // part of the same responsiveness budget.
      if (!(await this.yieldToHost(true)) || !this.fileRevisionMatches(file, revision) || sourcePublication?.isCurrent() === false) {
        return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
      }
      publishFileCommit(topologyChanged, () => {
        if (!batch) this.commitPatchState(state, stagedState);
        if (retiredEndpoints) this.sourceAcquisition?.acknowledgeNodeImpacts(sourcePath, retiredEndpoints);
        this.rememberFieldCache(sourcePath, { mtime: revision.mtime, body, inputToken: bodyToken, semanticSignature: signature });
        this.semanticFingerprints?.set(sourcePath, signature);
      }, false, !topologyChanged);
      if (topologyChanged) semanticChanges += 1;
      else semanticNoops += 1;
      if (!(await this.yieldToHost())) return { ok: false, cancelled: true, rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
    }

    this.patchTouchedPagePaths = null;
    return { ok: this.isCurrent(), cancelled: !this.isCurrent(), rebuildRequired: false, touchedPagePaths, semanticChanges, semanticNoops };
  }

  private consumeFieldNameRecord(
    state: GraphState,
    record: SourceFieldNameFact,
    discoveryMode: "rebuild" | "patch",
  ): boolean {
    const normalized = record.normalizedFieldName;
    if (!normalized) return true;
    const current = state.discoveredFields.get(normalized);
    if (discoveryMode === "patch") {
      // Incremental edits must not inflate counts every time the same note is saved. Exact counts
      // are rebuilt on an authoritative full build; during patches we only discover new fields.
      if (!current) state.discoveredFields.set(normalized, { name: record.fieldName.trim(), count: 1 });
      return true;
    }
    state.discoveredFields.set(normalized, {
      name: current?.name ?? record.fieldName.trim(),
      count: (current?.count ?? 0) + 1,
    });
    return true;
  }

  /** Discover the patch owner's fields under the same source fence as its semantic collectors. */
  private async applyFieldNameSourceFacts(
    state: GraphState,
    file: TFile,
    meta: ParsedFileMetadata,
  ): Promise<boolean> {
    const collector = new ObsidianMetadataSourceCollector(
      this.metadataSourceHost,
      { isCurrent: this.isCurrent, checkpoint: () => this.yieldToHost(), sourceRevision: () => this.compilerSourceRevision(file.path) },
      file,
      meta,
      this.metadataSourceSettings,
      "field-names",
    );
    let cursor = beginSourceRead(collector.boundary);
    const consume = async (batch: NormalizedSourceBatch): Promise<boolean> => {
      const accepted = acceptSourceBatch(cursor, batch);
      if (!accepted.accepted) return false;
      for (const record of batch.records) {
        if (record.kind !== "field-name" || record.source.semanticPath !== file.path) return false;
        if (!this.consumeFieldNameRecord(state, record, "patch")) return false;
      }
      cursor = accepted.cursor;
      return this.isCurrent();
    };
    if (!(await collector.collectBatches(consume))) return false;
    return collector.isBoundaryCurrent(cursor.boundary)
      && sourceReadCanPublish(cursor, collector.boundary)
      && this.isCurrent();
  }

  /** Reuse closed source-local authority to distinguish shared nodes from orphans; null defers pruning without a global flush. */
  private async retainSourceNode(page: GraphPage): Promise<boolean | null> {
    if (!this.sourceAcquisition) return null;
    const endpoint: SourceEntityRef = { id: nodeId(page.path), semanticPath: page.path,
      kind: page.isTag ? "tag" : "url", state: "materialized" };
    const runtime = this.patchCompilerRuntime();
    const node = await this.sourceAcquisition.currentEndpointNode(endpoint,
      { revision: "source-node-prune", settings: this.fullCompilerSettings(), isCurrent: this.isCurrent },
      this.metadataSourceSettings, runtime);
    if (node === null || !this.isCurrent()) return null;
    if (!node) return false;
    page.name = node.name;
    return true;
  }

  /** Prune old tag candidates only when neither staged evidence nor current source owners retain them. */
  private async pruneEmptyTagNodesCooperative(
    state: GraphState,
    candidates: Iterable<string>,
    affected: Set<string>,
    sourceNodeBaseline = false,
  ): Promise<boolean> {
    const pending = new Set([...candidates].filter((path) => path.startsWith("tag:")));
    let processed = 0;
    for (;;) {
      const paths = [...pending].sort((a, b) => b.split("/").length - a.split("/").length || b.length - a.length);
      if (!paths.length) break;
      pending.clear();
      let removedAny = false;
      for (const path of paths) {
        const page = state.pages.get(path);
        if (!page?.isTag) continue;
        const local: ReturnType<typeof state.evidence.declarationsTouching> = [];
        for (const item of state.evidence.declarationsTouchingIterator(path)) {
          local.push(item);
          processed += 1;
          if ((processed & 127) === 0 && !(await this.yieldToHost())) return false;
        }
        const hasOutgoing = local.some((item) => item.sourceKind === "tag-tree" && item.declaredByPath === path);
        if (hasOutgoing) continue;
        if (sourceNodeBaseline) {
          const retained = await this.retainSourceNode(page);
          if (retained === null) return false;
          if (retained) { affected.add(path); continue; }
        }
        const parents = local
          .filter((item) => item.sourceKind === "tag-tree" && item.declaredTargetPath === path && item.declaredByPath.startsWith("tag:"))
          .map((item) => item.declaredByPath);
        const removed = await state.evidence.removeDeclarationsTouchingCooperative(
          path,
          (item) => item.sourceKind === "tag-tree" && item.declaredTargetPath === path && item.declaredByPath.startsWith("tag:"),
          () => this.yieldToHost(),
        );
        if (removed === null) return false;
        for (const parentPath of parents) {
          state.pages.get(parentPath)?.neighbours.delete(path);
          affected.add(parentPath);
          pending.add(parentPath);
        }
        for (const targetPath of page.neighbours.keys()) state.pages.get(targetPath)?.neighbours.delete(path);
        state.pages.delete(path);
        state.lowercasePathMap.delete(path.toLowerCase());
        affected.add(path);
        removedAny = true;
        processed += 1;
        if ((processed & 31) === 0 && !(await this.yieldToHost())) return false;
      }
      if (!removedAny) break;
    }
    return this.isCurrent();
  }

  /**
   * Remove old URL candidates after the same canonical shared-lifetime existence rule. Independent
   * URL-owner staging opts into lazy cooperative existence, avoiding whole-degree key unions.
   * Ordinary Markdown/source-baseline pruning retains its existing ordered-iterator fallback.
   */
  private async pruneUnusedUrlNodesCooperative(
    state: GraphState,
    candidatePaths: Iterable<string>,
    affected: Set<string>,
    sourceNodeBaseline = false,
    lazyExistence = false,
  ): Promise<boolean> {
    const children = new Set<string>();
    const origins = new Set<string>();
    let processed = 0;
    for (const urlPath of candidatePaths) {
      if (!/^https?:\/\//i.test(urlPath)) continue;
      let origin: string | null = null;
      try { origin = new URL(urlPath).origin; } catch { /* malformed external target */ }
      if (origin && origin !== urlPath) {
        children.add(urlPath);
        origins.add(origin);
      } else {
        origins.add(urlPath);
      }
      processed += 1;
      if ((processed & 127) === 0 && !(await this.yieldToHost())) return false;
    }

    /** A cancelled existence scan cannot be mistaken for an unused page or leave private preparation accepted. */
    const removeIfUnused = async (path: string): Promise<boolean> => {
      const page = state.pages.get(path);
      let hasEvidence = false;
      if (page?.url && !page.file) {
        if (lazyExistence) {
          const found = await state.evidence.hasDeclarationsTouchingCooperative(path, () => this.yieldToHost());
          if (found === null) return false;
          hasEvidence = found;
        } else hasEvidence = !state.evidence.declarationsTouchingIterator(path).next().done;
      }
      if (page?.url && !page.file && !hasEvidence && sourceNodeBaseline) {
        const retained = await this.retainSourceNode(page);
        if (retained === null) return false;
        if (retained) { hasEvidence = true; affected.add(path); }
      }
      if (page?.url && !page.file && !hasEvidence) {
        for (const neighborPath of page.neighbours.keys()) {
          state.pages.get(neighborPath)?.neighbours.delete(path);
          affected.add(neighborPath);
        }
        state.pages.delete(path);
        state.lowercasePathMap.delete(path.toLowerCase());
        affected.add(path);
      }
      processed += 1;
      if ((processed & 31) === 0) return this.yieldToHost();
      return true;
    };

    // Child URL pages must be removed before origins so an origin can become unreferenced within
    // the same patch. Two insertion-ordered passes avoid an O(n log n) synchronous sort.
    for (const path of children) if (!(await removeIfUnused(path))) return false;
    for (const path of origins) if (!(await removeIfUnused(path))) return false;
    return this.isCurrent();
  }

}
