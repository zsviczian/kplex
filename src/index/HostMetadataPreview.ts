/**
 * Disposable first-order host projections from Obsidian's already-loaded metadata. Eager previews
 * retain strict source/fanout caps; on-demand count covers stream all selected direct host contributors
 * within decode/record/byte guards. Callers may supply finitely selected asynchronous body reads
 * with their own source/demand fences; this owner checks native metadata again after those reads.
 * Compiler guards inspect epochs in constant time; a final linear native-owner check closes the
 * private compilation before binding/publication. A missing/guarded
 * current input is explicit, while caller cancellation retires the private cover silently. This host
 * composition reuses normalized collectors and the canonical compiler; it acquires neither body
 * text nor durable sources and never certifies semantic/evidence authority. The index owns event
 * delivery and replacement with canonical scopes. Folder previews use only native direct membership,
 * certifying structural gate counts separately from incomplete semantic incidence. Dense membership
 * is compiled in disposable chunks; only a bounded candidate cover survives. Reverse link maps
 * avoid a whole-vault backlink scan on each navigation and keep unchanged incoming owners in their
 * priority window. Local covers read exact counts without scanning neighbors' unrelated links. Native folder
 * covers reuse caller-owned ordering in bounded candidate windows before retaining their cap.
 * Callers may request a bounded sibling candidate pool independently of the visible folder rows.
 * Count-only callers carry their owning scope cancellation through every compiler checkpoint.
 * Observed unresolved endpoints can own the same bounded provisional cover as native centers;
 * their presence never grants closed-world absence or complete count authority.
 * Optional partial recovery omits unavailable owners and every incident pair, retaining strict
 * behavior for ordinary count covers. Metadata identities close together before publication.
 * A known virtual endpoint needs no physical metadata; its incoming owners still prove local numeric gates.
 * Operation checkpoints carry the caller's P1/P2 priority through compiler and folder chunks,
 * separately from the shared host observation lifecycle. Loaded tag metadata supplies only lexical
 * lookup acceleration during the existing physical inventory pass; selected tag covers reuse actual
 * structural facts and the compiler, without waiting for unrelated semantic source acquisition.
 * Per-subtree observations survive unrelated host waves, while exact selected metadata closes again
 * at publication. Removed tags retire their revision entries; monotonic tokens prevent resurrection ABA.
 */
import {canIndexPath, indexedFile, indexedFiles, canIndexReference, indexableMetadata, indexedLinkCoordinate} from "../adapters/obsidian/indexPathPolicy";
import {ontologyConfiguration} from "../core/contracts/ontologyConfiguration";
import { getAllTags, TFile, TFolder, type App } from "obsidian";
import { NormalizedGraphCompiler, type GraphCompilerRuntime, type GraphCompilerSettings, type PortableGraphCompilation } from "../core/graph/compiler";
import { estimateReferenceRecordBytes, sourceGeneration, sourceRevision, sourceSnapshotRevision, type NormalizedSourceBatch, type NormalizedSourceRecord, type SourceEntityFact, type SourceEntityRef } from "../core/graph/source";
import { nodeId } from "../core/graph/model";
import { canonicalTagPaths, TAG_ROOT_PATH } from "../core/graph/tagPaths";
import { classicSiblingCandidateLimit } from "../core/plex/views/classic/projection";
import { graphCompilerSettingsFromLegacy } from "../adapters/obsidian/graphContracts";
import { ObsidianHostLinkSourceCollector } from "../adapters/obsidian/hostLinkSourceCollector";
import { createObsidianMetadataSourceHost, ObsidianMetadataSourceCollector } from "../adapters/obsidian/metadataSourceCollector";
import { ObsidianReferenceSourceCollector } from "../adapters/obsidian/ontologySourceCollector";
import { entityFactForFile, entityFactForFolder, structuralFileTreeOccurrence, structuralTagMembershipFacts } from "../adapters/obsidian/structuralSourceCollector";
import type { KplexSettings } from "../settings";
import type { GraphPage } from "../types";
import { createGraphState, type GraphState } from "./GraphState";
import { extractLinksFromValue, iterateFrontmatterAliasSteps, mergeFileMetadata, normalizeFieldName, type ParsedBodyMetadata } from "./fieldParser";
import { cachedCenterTargetVisibility, captureCachedCenterGateSettings, projectCachedCenterGates,
  type CachedCenterGates } from "./CachedCenterGateProjection";

const MAX_PREVIEW_SOURCES = 64;
const MAX_PREVIEW_TARGETS = 256;
const MAX_PREVIEW_RECORDS = 8192;
const MAX_PREVIEW_METADATA_BYTES = 8 * 1024;
const MAX_PREVIEW_TOTAL_METADATA_BYTES = 16 * 1024;
/** On-demand covers stream one bounded host owner at a time instead of sharing the tiny paint-preview budget. */
const MAX_LOCAL_HOST_METADATA_BYTES = 2 * 1024 * 1024;
const MAX_LOCAL_HOST_RECORD_BYTES = 32 * 1024 * 1024;
const MAX_FOLDER_PREVIEW_COVER = 300;
const FOLDER_COUNT_CHUNK_SIZE = 64;

/** A provisional scope is explicitly incomplete and must never become durable source authority. */
export type HostMetadataPreviewResult = Readonly<{
  state: GraphState;
  centerPath: string;
  visiblePaths: ReadonlySet<string>;
  incomplete: true;
  settings: GraphCompilerSettings;
  /** Close selected native inputs again at the caller's synchronous publication boundary. */
  isCurrent?: () => boolean;
  /** Direct native membership proves only these gates; it never grants body/editing authority. */
  structuralGates?: ReadonlyMap<string, Partial<CachedCenterGates>>;
}>;

type FolderMemberCapture = Readonly<{
  member: TFolder | TFile;
  path: string;
  name: string;
  parent: TFolder | null;
  file?: Readonly<{ mtime: number; ctime: number; size: number; basename: string; extension: string }>;
}>;

type PreviewCollector = Readonly<{
  boundary: NormalizedSourceBatch["boundary"];
  collectBatches(consume: (batch: NormalizedSourceBatch) => Promise<boolean> | boolean): Promise<boolean>;
  isBoundaryCurrent(boundary: NormalizedSourceBatch["boundary"]): boolean;
  finalize?: () => Promise<NormalizedSourceBatch | null>;
}>;

/** Measure only a bounded prefix; reject huge/deep/cyclic host values before copying or parsing. */
function metadataBytes(value: unknown, limit: number): number | null {
  let bytes = 0;
  let visited = 0;
  const seen = new Set<object>();
  const stack: unknown[] = [value];
  while (stack.length) {
    if (++visited > 2048) return null;
    const item = stack.pop();
    if (typeof item === "string") bytes += item.length * 2;
    else if (item && typeof item === "object") {
      if (seen.has(item)) return null;
      seen.add(item);
      // Iteration stops before a dense input can allocate a complete value mirror.
      for (const key in item) {
        if (!Object.prototype.hasOwnProperty.call(item, key)) continue;
        bytes += key.length * 2 + 16;
        if (bytes > limit || stack.length >= 2048) return null;
        stack.push((item as Record<string, unknown>)[key]);
      }
    } else bytes += 16;
    if (bytes > limit) return null;
  }
  return bytes;
}

/** Bound potential tag ancestor work before the canonical structural collector allocates prefixes. */
function tagPrefixesWithinBudget(tags: readonly string[]): boolean {
  let prefixes = 0;
  for (const tag of tags) {
    if (++prefixes > MAX_PREVIEW_TARGETS) return false;
    for (const character of tag) if (character === "/" && ++prefixes > MAX_PREVIEW_TARGETS) return false;
  }
  return true;
}

/** Own host-only lookup acceleration; callers own listeners, scheduling and publication lifetime. */
export class HostMetadataPreview {
  private readonly outgoing = new Map<string, Set<string>>();
  private readonly incoming = new Map<string, Set<string>>();
  private readonly unresolvedOutgoing = new Map<string, Set<string>>();
  private readonly unresolvedIncoming = new Map<string, Set<string>>();
  /** Only corrected coordinates need an extra lookup when selecting a reverse link. */
  private readonly correctedSpellings = new Map<string, Set<string>>();
  /** Metadata-only lookup acceleration; facts/roles remain owned by the structural collector/compiler. */
  private readonly tagsByFile = new Map<string, ReadonlySet<string>>();
  private readonly tagMembers = new Map<string, Set<string>>();
  private readonly tagChildren = new Map<string, Set<string>>();
  private readonly tagParents = new Map<string, string>();
  private readonly tagRevisions = new Map<string, number>();
  private tagRevision = 0;
  private initialized = false;
  private initialization: Promise<void> | null = null;
  private revision = 0;
  private disposed = false;

  /** Capture live settings by accessor; the caller's runtime fences unload and request supersession. */
  constructor(
    private readonly app: App,
    private readonly settings: () => KplexSettings,
    private readonly runtime: GraphCompilerRuntime,
  ) {}

  private linkCoordinate(path: string, unresolved: boolean): string {
    const current = indexedLinkCoordinate(this.app, path, unresolved);
    if (current !== path) {
      let spellings = this.correctedSpellings.get(current);
      if (!spellings) this.correctedSpellings.set(current, spellings = new Set());
      spellings.add(path);
    }
    return current;
  }

  /** Build the lightweight reverse map once, yielding between host edges without reading note text. */
  initializeBacklinks(): Promise<void> {
    if (this.initialized || this.disposed) return Promise.resolve();
    if (this.initialization) return this.initialization;
    this.initialization = this.scanBacklinks().finally(() => {
      // A cancelled/failed initialization may be retried; a resolved partial scan is not ready.
      this.initialization = null;
    });
    return this.initialization;
  }

  /** Select current direct Markdown owners, center first, stopping traversal once acquisition is full.
   * This cap never truncates the separate host cover used for native counts. */
  async candidateMarkdownPaths(centerPath: string, limit = 64): Promise<readonly string[]> {
    await this.initializeBacklinks();
    if (this.disposed || !this.runtime.isCurrent()) return [];
    const paths: string[] = [];
    const seen = new Set<string>();
    const cap = Math.min(64, Math.max(1, Math.floor(limit)));
    /** Admit exact live Markdown files in priority order, never synthetic or attachment owners. */
    const add = (path: string): void => {
      if (seen.has(path)) return;
      const file = indexedFile(this.app, path);
      if (!file || file.extension !== "md") return;
      seen.add(path);
      paths.push(path);
    };
    add(centerPath);
    if (paths.length >= cap) return paths;
    for (const candidates of [this.metadataImpactTargets(centerPath), this.outgoing.get(centerPath),
      this.incoming.get(centerPath), this.unresolvedIncoming.get(centerPath)]) {
      if (!candidates) continue;
      for (const path of candidates) {
        add(path);
        if (paths.length >= cap) return paths;
      }
    }
    return paths;
  }

  /** Prime reverse lookup only for positive links. Empty sets are reserved for events that
   * must fence an older in-flight scan, and are released when both families settle. */
  private async scanBacklinks(): Promise<void> {
    let processed = 0;
    let startedAt = this.runtime.now();
    for (const unresolved of [false, true]) {
      const links = unresolved ? this.app.metadataCache.unresolvedLinks : this.app.metadataCache.resolvedLinks;
      const outgoing = unresolved ? this.unresolvedOutgoing : this.outgoing;
      for (const source in links) {
        if (!canIndexPath(this.app, source)) continue;
        if (this.disposed || !this.runtime.isCurrent()) return;
        let targets: Set<string> | undefined;
        for (const target in links[source]) {
          if (links[source]?.[target] > 0 && canIndexReference(this.app, source, target)) (targets ??= new Set<string>()).add(this.linkCoordinate(target, unresolved));
          if ((++processed & 255) === 0 && this.runtime.now() - startedAt >= this.runtime.sliceBudgetMs) {
            await this.runtime.yield();
            startedAt = this.runtime.now();
          }
          if (this.disposed || !this.runtime.isCurrent()) return;
        }
        // A resolve event during an awaited slice owns the newer source contribution.
        if (targets && !outgoing.has(source)) this.replaceSource(source, targets, unresolved);
        if ((++processed & 255) === 0 && this.runtime.now() - startedAt >= this.runtime.sliceBudgetMs) {
          await this.runtime.yield();
          startedAt = this.runtime.now();
        }
      }
    }
    this.initialized = true;
    for (const outgoing of [this.outgoing, this.unresolvedOutgoing]) {
      for (const [source, targets] of outgoing) if (!targets.size) outgoing.delete(source);
    }
  }

  /** Fence private host covers against resolve notifications independently of plugin source revisions. */
  observationRevision(): number { return this.revision; }

  /** Existing physical inventory traversal feeds this once per file; no separate Vault scan is owned here. */
  observeTagSource(file: TFile): ReadonlySet<string> {
    const cache = file.extension === "md" ? this.app.metadataCache.getFileCache(file) : null;
    if (file.extension === "md" && !cache) return new Set();
    const raw = cache ? getAllTags(cache) ?? [] : [];
    // An oversized observation cannot replace a previously useful lookup with invented absence.
    if (metadataBytes(raw, MAX_LOCAL_HOST_METADATA_BYTES) === null || !tagPrefixesWithinBudget(raw)) return new Set();
    const next = new Set<string>();
    for (const tag of raw) { let leaf: string | undefined; for (const path of canonicalTagPaths(tag)) leaf = path; if (leaf) next.add(leaf); }
    return this.replaceTagSource(file.path, next);
  }

  /** Replace one metadata lookup contribution; shared leaves/ancestors live until their last witness. */
  private replaceTagSource(filePath: string, next: ReadonlySet<string>): ReadonlySet<string> {
    const previous = this.tagsByFile.get(filePath) ?? new Set<string>();
    if (previous.size === next.size && [...next].every(tag => previous.has(tag))) return new Set();
    const affected = new Set<string>();
    /** Existing canonical lexical ancestry supplies lookup coordinates, never relation flags. */
    const ancestors = (tag: string) => canonicalTagPaths(tag.slice(4));
    for (const tag of previous) if (!next.has(tag)) {
      for (const path of ancestors(tag)) affected.add(path);
      const members = this.tagMembers.get(tag); members?.delete(filePath);
      if (members?.size) continue;
      this.tagMembers.delete(tag);
      let path: string | undefined = tag;
      while (path && !this.tagMembers.has(path) && !this.tagChildren.get(path)?.size) {
        const parent = this.tagParents.get(path);
        this.tagChildren.delete(path); this.tagParents.delete(path);
        if (parent === TAG_ROOT_PATH) affected.add(TAG_ROOT_PATH);
        if (parent) this.tagChildren.get(parent)?.delete(path);
        path = parent;
      }
    }
    for (const tag of next) if (!previous.has(tag)) {
      let parent = TAG_ROOT_PATH;
      if (!this.tagChildren.has(parent)) this.tagChildren.set(parent, new Set());
      for (const path of ancestors(tag)) {
        affected.add(path);
        if (!this.tagChildren.has(path)) this.tagChildren.set(path, new Set());
        const children = this.tagChildren.get(parent)!;
        if (parent === TAG_ROOT_PATH && !children.has(path)) affected.add(TAG_ROOT_PATH);
        children.add(path); this.tagParents.set(path, parent);
        parent = path;
      }
      const members = this.tagMembers.get(tag) ?? new Set<string>(); members.add(filePath); this.tagMembers.set(tag, members);
    }
    if (next.size) this.tagsByFile.set(filePath, next); else this.tagsByFile.delete(filePath);
    for (const path of affected) {
      if (this.tagChildren.has(path)) this.tagRevisions.set(path, ++this.tagRevision);
      else this.tagRevisions.delete(path);
    }
    this.revision++;
    return affected;
  }

  /** Expose lexical vocabulary only; these entries certify neither relationships nor source completeness. */
  *tagPaths(): IterableIterator<string> {
    for (const path of this.tagChildren.keys()) if (path !== TAG_ROOT_PATH) yield path;
  }
  /** Expose the tracked top-level vocabulary without examining any file or descendant. */
  topLevelTags(): Iterable<string> { return this.tagChildren.get(TAG_ROOT_PATH) ?? []; }
  /** Test one metadata-observed lexical identity without scanning notes or tag descendants. */
  hasTag(path: string): boolean { return this.tagChildren.has(path); }

  /** Fence one tag subtree without invalidating its metadata-only cover for unrelated note updates. */
  tagObservationRevision(path: string): number { return this.tagRevisions.get(path) ?? 0; }

  /** Retire the exact old path contribution on native rename/delete before observing a replacement. */
  private removeTagSource(path: string): ReadonlySet<string> {
    return this.replaceTagSource(path, new Set());
  }

  /** Apply a post-resolve delta and return old/new targets so newly added backlinks refresh visible centers. */
  refreshSource(path: string): ReadonlySet<string> {
    if (this.disposed || !canIndexPath(this.app, path)) return new Set();
    this.revision += 1;
    const targets = new Set(Object.keys(this.app.metadataCache.resolvedLinks[path] ?? {}).filter(target => canIndexReference(this.app, path, target))
      .map(target => this.linkCoordinate(target, false)));
    const unresolved = new Set(Object.keys(this.app.metadataCache.unresolvedLinks?.[path] ?? {})
      .filter(target => this.app.metadataCache.unresolvedLinks?.[path][target] > 0 && canIndexReference(this.app, path, target))
      .map(target => this.linkCoordinate(target, true)));
    const file = indexedFile(this.app, path);
    const affected = new Set([...(this.outgoing.get(path) ?? []), ...targets,
      ...(file ? this.observeTagSource(file) : this.removeTagSource(path)),
      ...(this.unresolvedOutgoing.get(path) ?? []), ...unresolved]);
    this.replaceSource(path, targets);
    this.replaceSource(path, unresolved, true);
    return affected;
  }

  /** Retire deleted/renamed source contributions and return targets whose visible previews need refreshing. */
  removeSource(path: string): ReadonlySet<string> {
    if (this.disposed) return new Set();
    this.revision += 1;
    const affected = new Set([...(this.outgoing.get(path) ?? []), ...(this.unresolvedOutgoing.get(path) ?? []), ...this.removeTagSource(path)]);
    this.replaceSource(path, new Set());
    this.replaceSource(path, new Set(), true);
    return affected;
  }

  /**
   * Return bounded current host destinations affected by a metadata notification, including newly
   * introduced ontology, unresolved and tag endpoints absent from the aggregate resolved-link map.
   * Null means the observation is absent/dense/unsafe and callers must conservatively retire broader
   * warm proof. This synchronous helper does not mutate reverse maps or acquire bodies/DB sources;
   * link grammar, host resolution, property normalization and tag ancestry reuse their existing owners.
   * Supplied baseline aliases fence wider resolution effects; Date-property observations remain
   * conservative because their interpreted daily-note destinations are outside the host link map.
   */
  metadataImpactTargets(path: string, priorAliases?: readonly string[]): ReadonlySet<string> | null {
    if (this.disposed || !this.runtime.isCurrent() || !canIndexPath(this.app, path)) return null;
    const file = indexedFile(this.app, path);
    if (!(file instanceof TFile)) return null;
    const cache = this.app.metadataCache.getFileCache(file);
    if (!cache) return null;
    const frontmatter = cache.frontmatter ?? {};
    const collections = [cache.links ?? [], cache.embeds ?? [], cache.frontmatterLinks ?? [], cache.tags ?? []];
    const metadataSize = metadataBytes(frontmatter, MAX_PREVIEW_METADATA_BYTES);
    if (metadataSize === null) return null;
    let bytes = metadataSize, entries = 0;
    for (const collection of collections) {
      entries += collection.length;
      if (entries > MAX_PREVIEW_TARGETS) return null;
      const size = metadataBytes(collection, MAX_PREVIEW_TOTAL_METADATA_BYTES - bytes);
      if (size === null) return null;
      bytes += size;
    }
    const hierarchy = ontologyConfiguration(this.settings()).hierarchy;
    // Alias changes can re-resolve owners outside this source's outgoing incidence. Date widgets
    // interpret plain values through host Daily Notes policy. Neither fan-out is proved by links.
    if (priorAliases) {
      const aliases: string[] = [];
      for (const step of iterateFrontmatterAliasSteps(frontmatter)) if (step.value !== null) aliases.push(step.value);
      if (aliases.length !== priorAliases.length || aliases.some((alias, index) => alias !== priorAliases[index])) return null;
    }
    const metadataHost = createObsidianMetadataSourceHost(this.app);
    for (const name in frontmatter) if (Object.prototype.hasOwnProperty.call(frontmatter, name)
      && metadataHost.isDateProperty(name, frontmatter[name])) return null;
    const fields = new Set<string>();
    let fieldCount = 0, fieldBytes = 0;
    for (const group of [hierarchy.parents, hierarchy.children, hierarchy.leftFriends, hierarchy.rightFriends,
      hierarchy.previous, hierarchy.next, hierarchy.hidden, hierarchy.exclusions ?? []]) {
      for (const field of group) {
        fieldBytes += field.length * 2;
        if (++fieldCount > MAX_PREVIEW_TARGETS || fieldBytes > MAX_PREVIEW_METADATA_BYTES) return null;
        fields.add(normalizeFieldName(field));
      }
    }
    const tags = getAllTags(cache) ?? [];
    if (tags.length > MAX_PREVIEW_TARGETS || !tagPrefixesWithinBudget(tags)) return null;
    const targets = new Set<string>();
    let targetBytes = 0;
    /** Cap the union as well as each cache prefix; a complete bounded observation is never a truncation. */
    const add = (target: string): boolean => {
      if (!targets.has(target)) targetBytes += target.length * 2;
      targets.add(target);
      return targets.size <= MAX_PREVIEW_TARGETS && targetBytes <= MAX_PREVIEW_TOTAL_METADATA_BYTES;
    };
    let inspected = 0;
    for (const target in this.app.metadataCache.resolvedLinks[path] ?? {}) {
      if (++inspected > MAX_PREVIEW_TARGETS) return null;
      if (this.app.metadataCache.resolvedLinks[path][target] > 0 && canIndexReference(this.app, path, target)
        && !add(this.linkCoordinate(target, false))) return null;
    }
    for (const name in frontmatter) {
      if (!Object.prototype.hasOwnProperty.call(frontmatter, name) || !fields.has(normalizeFieldName(name))) continue;
      for (const target of extractLinksFromValue(this.app, frontmatter[name], file)) if (!add(target)) return null;
    }
    for (const links of [cache.links ?? [], cache.embeds ?? [], cache.frontmatterLinks ?? []]) {
      for (const link of links) {
        for (const target of extractLinksFromValue(this.app, `[[${link.link}]]`, file)) if (!add(target)) return null;
      }
    }
    for (const tag of tags) for (const target of canonicalTagPaths(tag)) if (!add(target)) return null;
    return targets;
  }

  /** Update one source's backlinks, retiring empty buckets while keeping surviving owners in place.
   * Re-inserting an unchanged owner at the end of a Set can evict it from a capped preview. */
  private replaceSource(source: string, targets: Set<string>, unresolved = false): void {
    const outgoing = unresolved ? this.unresolvedOutgoing : this.outgoing;
    const incoming = unresolved ? this.unresolvedIncoming : this.incoming;
    const previous = outgoing.get(source);
    for (const target of previous ?? []) {
      if (targets.has(target)) continue;
      const owners = incoming.get(target);
      owners?.delete(source);
      if (!owners?.size) incoming.delete(target);
    }
    if (targets.size || !this.initialized) outgoing.set(source, targets);
    else outgoing.delete(source);
    for (const target of targets) {
      if (previous?.has(target)) continue;
      const owners = incoming.get(target) ?? new Set<string>();
      owners.add(source);
      incoming.set(target, owners);
    }
  }

  /** Release lookup state and fence all pending collector/compiler work on plugin unload. */
  dispose(): void {
    this.disposed = true;
    this.revision += 1;
    this.outgoing.clear();
    this.incoming.clear();
    this.unresolvedOutgoing.clear();
    this.unresolvedIncoming.clear();
    this.correctedSpellings.clear();
    this.tagsByFile.clear(); this.tagMembers.clear(); this.tagChildren.clear(); this.tagParents.clear(); this.tagRevisions.clear();
  }

  /**
   * Compile one bounded private host scope. Direct center contributions precede incoming owners;
   * dense/oversized enrichment remains incomplete rather than authorizing partial persisted facts.
   * Complete local covers select only the exact center count from each neighbor's aggregate maps.
   * Folder centers take the separate direct-native-membership path before backlink initialization.
   * Source flush/DB/body acquisition belongs only to the optional caller-supplied body callback;
   * the native folder path neither invokes that callback nor acquires those inputs itself.
   */
  async build(centerPath: string, options: Readonly<{
    /** Remove only owner/fanout preview caps for a local host cover; byte/record limits stay enforced. */
    completeHostCover?: boolean;
    /** Partial recovery may omit unavailable nonrequired owners; all their incident pairs stay absent/uncertified. */
    requiredMetadataPaths?: ReadonlySet<string>;
    /** The caller may acquire finite selected bodies through its existing fenced source reader. */
    bodyForPath?: (path: string) => ParsedBodyMetadata | undefined | Promise<ParsedBodyMetadata | undefined>;
    additionalPaths?: Iterable<string>;
    /** Exact canonical identity for known URL/tag/unresolved endpoints, without guessing from paths. */
    entityForPath?: (path: string) => SourceEntityFact | undefined;
    isCurrent?: () => boolean;
    checkpoint?: () => Promise<void>;
    /** Reuse the caller's display order on a bounded candidate window before retaining its top members. */
    selectFolderChildren?: (paths: readonly string[], limit: number) => readonly string[];
    /** Bounded caller-owned overscan for other consumers; the folder's displayed row limit is unchanged. */
    folderCandidateLimit?: number;
    /** A current guard failure is distinct from cancellation and ordinary optional global work. */
    onUnavailable?: () => void;
  }> = {}): Promise<HostMetadataPreviewResult | null> {
    if (this.disposed || !this.runtime.isCurrent()) return null;
    if (this.hasTag(centerPath)) return this.buildTag(centerPath, options.checkpoint, options.isCurrent);
    // Folder identity is interpreted only at this host boundary. No backlink catalog or note
    // metadata is needed to expose the native direct tree during blocked durable startup.
    if (centerPath.startsWith("folder:")) {
      const folder = centerPath === "folder:/" ? this.app.vault.getRoot()
        : this.app.vault.getFolderByPath(centerPath.slice("folder:".length));
      return folder instanceof TFolder ? this.buildFolder(folder, centerPath, true, options.checkpoint,
        options.selectFolderChildren, options.isCurrent, options.folderCandidateLimit) : null;
    }
    await this.initializeBacklinks();
    const center = indexedFile(this.app, centerPath);
    // An unresolved endpoint already observed in host links can become the center before
    // global authority is ready. Its bounded preview uses the same current contributor owners.
    if (!(center instanceof TFile) && !options.completeHostCover && !this.unresolvedIncoming.has(centerPath)) return null;
    const revision = this.revision;
    const captured = new Map<TFile, Readonly<{ path: string; mtime: number; size: number }>>();
    const metadataCaptured = new Map<TFile, ReturnType<App["metadataCache"]["getFileCache"]>>();
    const omitted = new Set<string>();
    const sources = new Set([centerPath]);
    /** Capture physical identity once so any awaited work cannot publish stale host files. */
    const capture = (file: TFile): void => {
      if (!captured.has(file)) captured.set(file, { path: file.path, mtime: file.stat.mtime, size: file.stat.size });
    };
    if (center instanceof TFile) capture(center);
    /** Cheap epochs fence compiler work; native owners close together before publication, not per record. */
    const current = (): boolean => !this.disposed && this.revision === revision && this.runtime.isCurrent()
      && options.isCurrent?.() !== false;
    /** Retain exact identity/stat fences even for a native mutation delivered without an event. */
    const ownersCurrent = (): boolean => current()
      && (center instanceof TFile || indexedFile(this.app, centerPath) === null)
      && [...captured].every(([file, stat]) => file.path === stat.path && file.stat.mtime === stat.mtime
        && file.stat.size === stat.size && indexedFile(this.app, stat.path) === file)
      && [...metadataCaptured].every(/** Earlier source metadata must survive later awaited collectors too. */
        ([file, cache]) => this.app.metadataCache.getFileCache(file) === cache);
    const settings = this.settings();
    const compilerSettings = graphCompilerSettingsFromLegacy(settings);
    const metadataSettings = { noteTypeField: settings.noteTypeField, primaryTagField: settings.primaryTagField };
    const compiler = new NormalizedGraphCompiler(compilerSettings, { ...this.runtime, isCurrent: current,
      /** Each caller retains its lane while the shared host observation runtime owns lifecycle. */
      yield: async () => { await this.runtime.yield(); await options.checkpoint?.(); } });
    // A known unresolved endpoint has no physical metadata to fetch. Its current host/body
    // contributors still prove local numeric gates, including zero, without global absence authority.
    if (!(center instanceof TFile)) {
      const entity: SourceEntityRef = { id: nodeId(centerPath), kind: "unresolved", state: "unresolved", semanticPath: centerPath };
      const known = options.entityForPath?.(centerPath);
      if (known && known.entity.semanticPath !== centerPath) return null;
      if (!(await compiler.seedEntityFact(known ?? { kind: "entity", source: entity, entity,
        sourceRevision: sourceRevision(`host-preview-virtual:${revision}`), name: centerPath, url: null }))) return null;
    }
    const seeded = new Set<string>();
    let records = 0;
    let recordBytes = 0;
    let metadataTotal = 0;
    /** Seed only exact host materializations selected by the shared semantic policy. */
    const seed = async (ref: SourceEntityRef): Promise<boolean> => {
      if (!ref.physicalPath || seeded.has(ref.physicalPath)) return true;
      const file = indexedFile(this.app, ref.physicalPath);
      if (!(file instanceof TFile)) return false;
      capture(file);
      seeded.add(file.path);
      return compiler.seedEntityFact(entityFactForFile(file));
    };
    /** Feed complete source frames into the canonical compiler; no role interpretation occurs here. */
    const consume = async (collector: PreviewCollector): Promise<boolean> => {
      const read = compiler.beginRead(collector.boundary);
      /** Seed selected endpoints before the compiler validates required physical facts. */
      const accept = async (batch: NormalizedSourceBatch): Promise<boolean> => {
        records += batch.records.length;
        if (options.completeHostCover) for (const record of batch.records) recordBytes += estimateReferenceRecordBytes(record);
        if (records > MAX_PREVIEW_RECORDS || recordBytes > MAX_LOCAL_HOST_RECORD_BYTES) {
          options.onUnavailable?.();
          return false;
        }
        return compiler.acceptBatch(read, batch, async (record) => {
          // A selected body may reveal a native target before aggregate host links do. Include
          // its opposite metadata so property precedence closes that visible pair. Only actual
          // selected anchors expand: newly discovered peers cannot recursively scan the graph.
          if (options.completeHostCover && "target" in record
            && (record.source.semanticPath === centerPath || record.target.entity.semanticPath === centerPath
              || record.source.semanticPath && options.requiredMetadataPaths?.has(record.source.semanticPath)
              || record.target.entity.semanticPath && options.requiredMetadataPaths?.has(record.target.entity.semanticPath))) {
            for (const ref of [record.source, record.target.entity]) if (ref.physicalPath && !sources.has(ref.physicalPath)
              && indexedFile(this.app, ref.physicalPath)) sources.add(ref.physicalPath);
            if (sources.size > MAX_PREVIEW_RECORDS) { options.onUnavailable?.(); return false; }
          }
          if (!(await seed(record.source))) return false;
          return !("target" in record) || await seed(record.target.entity);
        });
      };
      if (!(await collector.collectBatches(accept))) return false;
      if (collector.finalize) {
        const final = await collector.finalize();
        if (!final || !(await accept(final))) return false;
      }
      return collector.isBoundaryCurrent(collector.boundary) && compiler.completeRead(read, collector.boundary);
    };
    const metadataHost = createObsidianMetadataSourceHost(this.app);
    const collectorRuntime = {
      isCurrent: current, sourceRevision: () => this.revision,
      /** Preserve caller-owned cooperative scheduling and both sides of the revision fence. */
      checkpoint: async (): Promise<boolean> => { await options.checkpoint?.(); await this.runtime.yield(); return current(); },
    };
    for (const path of this.incoming.get(centerPath) ?? []) {
      if (!options.completeHostCover && sources.size >= MAX_PREVIEW_SOURCES) break;
      sources.add(path);
      if (sources.size > MAX_PREVIEW_RECORDS) { options.onUnavailable?.(); return null; }
    }
    for (const path of this.unresolvedIncoming.get(centerPath) ?? []) {
      if (!options.completeHostCover && sources.size >= MAX_PREVIEW_SOURCES) break;
      sources.add(path);
      if (sources.size > MAX_PREVIEW_RECORDS) { options.onUnavailable?.(); return null; }
    }
    // Direct neighbours also contribute frontmatter overrides for the center pair.
    for (const path in this.app.metadataCache.resolvedLinks[centerPath] ?? {}) {
      if (!options.completeHostCover && sources.size >= MAX_PREVIEW_SOURCES) break;
      sources.add(this.linkCoordinate(path, false));
      if (sources.size > MAX_PREVIEW_RECORDS) { options.onUnavailable?.(); return null; }
    }
    if (options.completeHostCover) {
      for (const path of this.metadataImpactTargets(centerPath) ?? []) if (indexedFile(this.app, path)) sources.add(path);
      for (const path of options.additionalPaths ?? []) {
        if (indexedFile(this.app, path)) sources.add(path);
        else {
          const known = options.entityForPath?.(path);
          if (known && known.entity.semanticPath === path && !(await compiler.seedEntityFact(known))) return null;
        }
        if (sources.size > MAX_PREVIEW_RECORDS) { options.onUnavailable?.(); return null; }
      }
    }
    for (const path of sources) {
      const file = indexedFile(this.app, path);
      if (!(file instanceof TFile)) continue;
      capture(file);
      if (!(await compiler.seedEntityFact(entityFactForFile(file)))) return null;
      // Obsidian returns a new empty cache object for each non-Markdown lookup.
      // Only Markdown has metadata identity; every file retains the native/stat fences above.
      const cache = file.extension === "md" ? this.app.metadataCache.getFileCache(file) : null;
      if (file.extension === "md") metadataCaptured.set(file, cache);
      const optionalOwner = options.requiredMetadataPaths && path !== centerPath && !options.requiredMetadataPaths.has(path);
      if (options.completeHostCover && file.extension === "md" && !cache) {
        if (optionalOwner) { omitted.add(path); continue; }
        options.onUnavailable?.();
        return null;
      }
      const metadataBudget = options.completeHostCover ? MAX_LOCAL_HOST_METADATA_BYTES : MAX_PREVIEW_METADATA_BYTES;
      const estimated = metadataBytes(cache?.frontmatter ?? {}, metadataBudget);
      const inlineTags = cache?.tags ?? [];
      const tagBytes = estimated === null || inlineTags.length > MAX_PREVIEW_TARGETS ? null
        : metadataBytes(inlineTags.map(tag => tag.tag), metadataBudget - estimated);
      const tags = estimated !== null && tagBytes !== null && cache ? getAllTags(cache) ?? [] : [];
      const metadataAllowed = estimated !== null && tagBytes !== null
        && (options.completeHostCover || metadataTotal + estimated + tagBytes <= MAX_PREVIEW_TOTAL_METADATA_BYTES)
        && tagPrefixesWithinBudget(tags);
      if (options.completeHostCover && !metadataAllowed) {
        if (optionalOwner) { omitted.add(path); continue; }
        options.onUnavailable?.();
        return null;
      }
      if (metadataAllowed) {
        metadataTotal += estimated + tagBytes;
        const body = file.extension === "md" ? await options.bodyForPath?.(path) : undefined;
        // A selected Markdown body can await disk/IndexedDB. Its metadata identity must survive.
        if (!current() || file.extension === "md" && cache !== this.app.metadataCache.getFileCache(file)) return null;
        const metadata = mergeFileMetadata(indexableMetadata(this.app, path, cache), body ?? { inlineFields: {}, inlineFieldOccurrences: [], urls: [] });
        const host = metadataHost;
        if (!(await consume(new ObsidianMetadataSourceCollector(host, collectorRuntime, file, metadata, metadataSettings, "metadata")))) return null;
        if (!(await consume(new ObsidianReferenceSourceCollector({ metadataCache: this.app.metadataCache, resolveLinkpath: host.resolveLinkpath, includesTarget: (source, target) => canIndexReference(this.app, source, target),
          resolvedLinkCount: host.resolvedLinkCount }, collectorRuntime, file, metadata)))) return null;
        if (options.completeHostCover && !(await consume(new ObsidianMetadataSourceCollector(host, collectorRuntime,
          file, metadata, metadataSettings, "relations")))) return null;
      }
      // If metadata exceeded the bound, omit its aggregate links as well: unknown explicit
      // overrides must not be misrepresented as inferred relationships.
      const resolved = Object.create(null) as Record<string, number>;
      const unresolved = Object.create(null) as Record<string, number>;
      if (metadataAllowed) {
        const links = this.app.metadataCache.resolvedLinks[path];
        const missing = this.app.metadataCache.unresolvedLinks?.[path];
        if (options.completeHostCover && path !== centerPath) {
          // Reverse lookup selects contributors, never counts. Preserve each current host value,
          // including zero and malformed counts, for the ordinary collector's validation.
          if (links && Object.prototype.propertyIsEnumerable.call(links, centerPath)) resolved[centerPath] = links[centerPath];
          if (missing && Object.prototype.propertyIsEnumerable.call(missing, centerPath)) unresolved[centerPath] = missing[centerPath];
          for (const spelling of this.correctedSpellings.get(centerPath) ?? []) {
            if (links && Object.prototype.propertyIsEnumerable.call(links, spelling)
              && this.linkCoordinate(spelling, false) === centerPath) resolved[spelling] = links[spelling];
            if (missing && Object.prototype.propertyIsEnumerable.call(missing, spelling)
              && this.linkCoordinate(spelling, true) === centerPath) unresolved[spelling] = missing[spelling];
          }
        } else {
          // The tiny initial preview retains its shared ordered prefix across both map families.
          let inspectedTargets = 0;
          for (const target in links ?? {}) {
            if (!options.completeHostCover && ++inspectedTargets > MAX_PREVIEW_TARGETS) break;
            const current = this.linkCoordinate(target, false);
            if (path === centerPath && !sources.has(current) && indexedFile(this.app, current)?.extension === "md") continue;
            if (path !== centerPath && current !== centerPath) continue;
            resolved[target] = links[target];
          }
          for (const target in missing ?? {}) {
            if (!options.completeHostCover && ++inspectedTargets > MAX_PREVIEW_TARGETS) break;
            if (path !== centerPath && this.linkCoordinate(target, true) !== centerPath) continue;
            unresolved[target] = missing[target];
          }
        }
      }
      if (!(await consume(new ObsidianHostLinkSourceCollector({ vault: this.app.vault, includes: source => canIndexPath(this.app, source),
        includesTarget: (source, target) => canIndexReference(this.app, source, target),
        metadataCache: { resolvedLinks: { [path]: resolved }, unresolvedLinks: { [path]: unresolved } } }, collectorRuntime, path)))) return null;
      if (options.completeHostCover && options.entityForPath?.(centerPath)?.entity.kind === "tag" && metadataAllowed) {
        const facts = structuralTagMembershipFacts(file, this.app.metadataCache);
        records += facts.length;
        if (records > MAX_PREVIEW_RECORDS) { options.onUnavailable?.(); return null; }
        const boundary = { generation: sourceGeneration(`host-preview-tag:${revision}:${path}`), snapshotRevision: sourceSnapshotRevision(`host-preview-tag:${revision}:${path}`) };
        const read = compiler.beginRead(boundary);
        if (!(await compiler.acceptBatch(read, { boundary, sequence: 0, final: true, records: facts })) || !compiler.completeRead(read, boundary)) return null;
      }
      // Each already captured owner keeps its native folder parent in this first-order cover.
      // Omitting a neighbour's parent transiently shrinks its gate when a preview replaces a
      // canonical scope. This adds no owner reads or folder scans; record guards still bound it.
      {
        const structural = [entityFactForFile(file)];
        const folder = file.parent;
        const boundary = { generation: sourceGeneration(`host-preview:${revision}`), snapshotRevision: sourceSnapshotRevision(`host-preview:${revision}`) };
        const facts = [...structural];
        if (folder) {
          // The preview needs membership only; hashing every root sibling would add whole-vault work.
          const folderRevision = sourceRevision(`host-preview-folder:${revision}:${folder.path}`);
          facts.push(entityFactForFolder(folder, folderRevision));
        }
        const read = compiler.beginRead(boundary);
        const relationFacts = folder ? [structuralFileTreeOccurrence(folder, file, sourceRevision(`host-preview-folder:${revision}:${folder.path}`))] : [];
        const tagFacts = path === centerPath && metadataAllowed ? structuralTagMembershipFacts(file, this.app.metadataCache) : [];
        const allFacts = [...facts, ...relationFacts, ...tagFacts];
        records += allFacts.length;
        if (records > MAX_PREVIEW_RECORDS) { options.onUnavailable?.(); return null; }
        for (let start = 0, sequence = 0; start < allFacts.length; start += 256, sequence += 1) {
          if (!(await compiler.acceptBatch(read, { boundary, sequence, final: start + 256 >= allFacts.length, records: allFacts.slice(start, start + 256) }))) return null;
        }
        if (!compiler.completeRead(read, boundary)) return null;
      }
    }
    const compiled = await compiler.finish();
    if (!compiled || !ownersCurrent()) return null;
    const state = this.bind(compiled, omitted);
    if (!state || !current()) return null;
    const page = state.pages.get(centerPath);
    if (!page) return null;
    return { state, centerPath, visiblePaths: new Set([centerPath, ...page.neighbours.keys()]), incomplete: true, settings: compilerSettings };
  }

  /** Compile a finite tag cover from current host witnesses without waiting for semantic indexing.
   * The lookup selects witnesses only; canonical structural facts/compiler own hierarchy and membership.
   * Direct members and child-tag witnesses are bounded by the existing visible-cover limit, and all
   * metadata/file observations close again after cooperative work. No complete-source proof is granted. */
  private async buildTag(centerPath: string, checkpoint?: () => Promise<void>, callerCurrent?: () => boolean): Promise<HostMetadataPreviewResult | null> {
    const revision = this.tagObservationRevision(centerPath), settings = this.settings(), compilerSettings = graphCompilerSettingsFromLegacy(settings);
    /** Membership belongs to this subtree; selected metadata owners close individually below. */
    const membershipCurrent = (): boolean => !this.disposed && this.runtime.isCurrent() && callerCurrent?.() !== false
      && revision === this.tagObservationRevision(centerPath);
    const limit = Math.min(MAX_FOLDER_PREVIEW_COVER, Math.max(1, Math.floor(settings.maxItemCount || 100)));
    const selected = new Set<string>();
    for (const path of this.tagMembers.get(centerPath) ?? []) { selected.add(path); if (selected.size >= limit) break; }
    /** Pick one stable lookup witness without copying or sorting all members/descendants. */
    const first = (values: Iterable<string> | undefined): string | undefined => { for (const value of values ?? []) return value; return undefined; };
    // One descendant note is enough for the compiler to materialize each immediate child tag.
    let children = 0, inspected = 0;
    for (const child of this.tagChildren.get(centerPath) ?? []) {
      if (children++ >= limit) break;
      let tag: string | undefined = child;
      while (tag) {
        const member = first(this.tagMembers.get(tag));
        if (member) { selected.add(member); break; }
        tag = first(this.tagChildren.get(tag));
        if ((++inspected & 63) === 0) {
          await this.runtime.yield(); await checkpoint?.();
          if (!membershipCurrent()) return null;
        }
      }
    }
    const captured = new Map<TFile, Readonly<{ path: string; mtime: number; size: number; cache: ReturnType<App["metadataCache"]["getFileCache"]> }>>();
    const current = (): boolean => membershipCurrent()
      && [...captured].every(([file, value]) => file.path === value.path && file.stat.mtime === value.mtime
        && file.stat.size === value.size && indexedFile(this.app, value.path) === file
        && this.app.metadataCache.getFileCache(file) === value.cache);
    const compiler = new NormalizedGraphCompiler(compilerSettings, { ...this.runtime, isCurrent: current,
      yield: async () => { await this.runtime.yield(); await checkpoint?.(); } });
    let records = 0, bytes = 0;
    for (const path of selected) {
      if (!current()) return null;
      const file = indexedFile(this.app, path); if (!(file instanceof TFile)) return null;
      const cache = this.app.metadataCache.getFileCache(file); if (!cache) return null;
      captured.set(file, { path, mtime: file.stat.mtime, size: file.stat.size, cache });
      const tags = getAllTags(cache) ?? [];
      if (!tagPrefixesWithinBudget(tags) || metadataBytes(tags, MAX_LOCAL_HOST_METADATA_BYTES) === null) return null;
      const facts = structuralTagMembershipFacts(file, this.app.metadataCache, tags).filter(
        /** Keep only actual structural facts supporting this selected tag subtree. */ fact => fact.source.semanticPath === centerPath || fact.source.semanticPath?.startsWith(centerPath + "/"));
      if (!(await compiler.seedEntityFact(entityFactForFile(file)))) return null;
      const boundary = { generation: sourceGeneration(`host-tag:${revision}:${path}`), snapshotRevision: sourceSnapshotRevision(`host-tag:${revision}:${path}`) }, read = compiler.beginRead(boundary);
      for (let start = 0, sequence = 0; start < facts.length; start += 256, sequence++) {
        const batch = facts.slice(start, start + 256); records += batch.length;
        for (const fact of batch) bytes += estimateReferenceRecordBytes(fact);
        if (records > MAX_PREVIEW_RECORDS || bytes > MAX_LOCAL_HOST_RECORD_BYTES
          || !(await compiler.acceptBatch(read, { boundary, sequence, final: start + 256 >= facts.length, records: batch }))) return null;
      }
      if (!facts.length || !compiler.completeRead(read, boundary)) return null;
    }
    const compiled = await compiler.finish(); if (!compiled || !current()) return null;
    const state = this.bind(compiled), center = state?.pages.get(centerPath); if (!state || !center || !current()) return null;
    return { state, centerPath, visiblePaths: new Set([centerPath, ...center.neighbours.keys()]), incomplete: true, settings: compilerSettings, isCurrent: current };
  }

  /**
   * Prove one physical folder's parent/child totals without retaining its rendered child graph.
   * This endpoint-local observation may supplement a partial canonical folder page; it cannot
   * authorize note incidence or editing. The caller still owns policy/source publication fences.
   * Its operation checkpoint follows the caller's priority, separately from shared host lifecycle.
   * The optional caller guard cancels both compiler work and the final result on scope retirement.
   */
  async folderGates(centerPath: string, checkpoint?: () => Promise<void>, callerCurrent?: () => boolean): Promise<Partial<CachedCenterGates> | null> {
    /** A retired scope must stop private compilation, not merely discard its completed result. */
    const current = (): boolean => !this.disposed && this.runtime.isCurrent() && callerCurrent?.() !== false;
    if (!current() || !centerPath.startsWith("folder:")) return null;
    const folder = centerPath === "folder:/" ? this.app.vault.getRoot()
      : this.app.vault.getFolderByPath(centerPath.slice("folder:".length));
    if (!(folder instanceof TFolder)) return null;
    const result = await this.buildFolder(folder, centerPath, false, checkpoint, undefined, current);
    return current() ? result?.structuralGates?.get(centerPath) ?? null : null;
  }

  /**
   * Compile a direct native folder cover without recursive traversal or metadata/source acquisition.
   * Count-only chunks use the canonical structural compiler and gate projection, then are discarded.
   * The retained graph contains a bounded candidate pool plus center and parent. Callers may
   * overscan for sibling exclusions; only configured visible rows admit optional folder gate work.
   * Caller ordering selects that cap from windows no larger than the limit plus one compiler chunk.
   * A lightweight identity/facet capture, independent of the graph cover, fences the final membership
   * observation; structural gate proofs never imply complete Markdown/body incidence or write safety.
   * The optional caller checkpoint is carried through every compiler/chunk continuation.
   */
  private async buildFolder(folder: TFolder, centerPath: string, includeCover = true,
    checkpoint?: () => Promise<void>, selectChildren?: (paths: readonly string[], limit: number) => readonly string[],
    callerCurrent?: () => boolean, candidateLimit?: number): Promise<HostMetadataPreviewResult | null> {
    const revision = this.revision;
    const settings = this.settings();
    const compilerSettings = graphCompilerSettingsFromLegacy(settings);
    const visibility = captureCachedCenterGateSettings({ ...settings, excludeFilepaths: settings.excludeFilepaths ?? [] });
    if (!visibility) return null;
    const visibleLimit = Math.min(MAX_FOLDER_PREVIEW_COVER, Math.max(1, Math.floor(settings.maxItemCount || 100)));
    const requestedLimit = typeof candidateLimit === "number" && Number.isFinite(candidateLimit) ? Math.floor(candidateLimit) : undefined;
    const limit = includeCover ? Math.min(classicSiblingCandidateLimit(MAX_FOLDER_PREVIEW_COVER),
      Math.max(visibleLimit, requestedLimit ?? visibleLimit)) : 0;
    const policySignature = JSON.stringify({ compilerSettings, visibility, visibleLimit: includeCover ? visibleLimit : 0, limit });
    const folderPath = folder.path, folderName = folder.name, parent = folder.parent;
    const parentPath = parent?.path, parentName = parent?.name;
    if (!canIndexPath(this.app, folderPath)) return null;
    const children = folder.children, childCount = children.length;
    const captured: FolderMemberCapture[] = [];
    const identities = new Set<TFolder | TFile>();
    const paths = new Set<string>();
    // Snapshot primitive host identities before the first await. This is O(direct members), not a
    // normalized graph/evidence mirror; later chunks and final validation must use this observation.
    for (const member of indexedFiles(this.app, children)) {
      if (!(member instanceof TFile) && !(member instanceof TFolder)) return null;
      if (identities.has(member) || paths.has(member.path) || member.parent !== folder) return null;
      identities.add(member); paths.add(member.path);
      captured.push({ member, path: member.path, name: member.name, parent: member.parent,
        ...(member instanceof TFile ? { file: { mtime: member.stat.mtime, ctime: member.stat.ctime,
          size: member.stat.size, basename: member.basename, extension: member.extension } } : {}) });
    }
    /** Resolve physical folder identity through public typed APIs, including both host root spellings. */
    const currentFolder = (path: string): TFolder | null => path === "/" || path === ""
      ? this.app.vault.getRoot() : this.app.vault.getFolderByPath(path);
    /** Reacquire one live accessor value so an in-place visibility/semantic edit invalidates old counts. */
    const currentPolicySignature = (): string => {
      const live = this.settings();
      const liveVisibleLimit = Math.min(MAX_FOLDER_PREVIEW_COVER, Math.max(1, Math.floor(live.maxItemCount || 100)));
      return JSON.stringify({ compilerSettings: graphCompilerSettingsFromLegacy(live),
        visibility: captureCachedCenterGateSettings({ ...live, excludeFilepaths: live.excludeFilepaths ?? [] }),
        visibleLimit: includeCover ? liveVisibleLimit : 0,
        limit: includeCover ? Math.min(classicSiblingCandidateLimit(MAX_FOLDER_PREVIEW_COVER),
          Math.max(liveVisibleLimit, requestedLimit ?? liveVisibleLimit)) : 0 });
    };
    /** Fence native identity/policy; unrelated note metadata revisions cannot cancel a tree count. */
    const current = (): boolean => !this.disposed && this.runtime.isCurrent() && callerCurrent?.() !== false
      && folder.path === folderPath && folder.name === folderName && folder.parent === parent
      && currentFolder(folderPath) === folder && folder.children === children && children.length === childCount
      && (!parent || (parent.path === parentPath && parent.name === parentName && currentFolder(parent.path) === parent))
      && currentPolicySignature() === policySignature;
    const runtime = { ...this.runtime, isCurrent: current,
      /** A visible P2 folder count can pause behind P1 without making P1 borrow a P2 checkpoint. */
      yield: async () => { await this.runtime.yield(); await checkpoint?.(); } };
    const folderRevision = sourceRevision(`host-preview-folder:${revision}:${folderPath}`);
    const centerFact = entityFactForFolder(folder, folderRevision);
    const retained: NormalizedSourceRecord[] = [centerFact];
    if (parent) {
      const parentRevision = sourceRevision(`host-preview-parent:${revision}:${parent.path}`);
      retained.push(entityFactForFolder(parent, parentRevision), structuralFileTreeOccurrence(parent, folder, parentRevision));
    }
    /** Feed finite structural frames through the existing compiler; every normalized batch stays capped. */
    const compile = async (facts: readonly NormalizedSourceRecord[], label: string): Promise<PortableGraphCompilation | null> => {
      if (!current()) return null;
      const compiler = new NormalizedGraphCompiler(compilerSettings, runtime);
      const boundary = { generation: sourceGeneration(`host-folder-preview:${revision}:${label}`),
        snapshotRevision: sourceSnapshotRevision(`host-folder-preview:${revision}:${label}`) };
      const read = compiler.beginRead(boundary);
      for (let start = 0, sequence = 0; start < facts.length; start += 256, sequence++) {
        if (!(await compiler.acceptBatch(read, { boundary, sequence, final: start + 256 >= facts.length,
          records: facts.slice(start, start + 256) }))) return null;
      }
      return compiler.completeRead(read, boundary) ? compiler.finish() : null;
    };
    /** Bind only the exact private physical entity facts required by the shared visibility projector. */
    const entityPort = (facts: readonly NormalizedSourceRecord[]): Readonly<{ entity(ref: SourceEntityRef): SourceEntityFact | undefined }> => {
      const entities = new Map<SourceEntityRef["id"], SourceEntityFact>();
      for (const fact of facts) if (fact.kind === "entity") entities.set(fact.entity.id, fact);
      return {
        /** Answer one exact normalized identity without inventing physical facets or host acquisition. */
        entity: (ref) => entities.get(ref.id),
      };
    };
    const parentCompilation = await compile(retained, "parent");
    if (!parentCompilation || !current()) return null;
    const parentProjection = await projectCachedCenterGates(parentCompilation, centerFact.entity,
      compilerSettings.inferAllLinksAsFriends, visibility, entityPort(retained), runtime);
    if (parentProjection.outcome !== "ready") return null;
    // Keep at most the visible limit plus one compiler chunk while applying the host's existing
    // sort policy. Native enumeration order must not decide which children survive the cap.
    let selectedChildren: Array<Readonly<{ fact: SourceEntityFact; occurrence: NormalizedSourceRecord }>> = [];
    let sliceStarted = this.runtime.now();
    const bottom = { hasAny: false, visibleCount: 0 };
    for (let start = 0; start < captured.length; start += FOLDER_COUNT_CHUNK_SIZE) {
      if (!current()) return null;
      const facts: NormalizedSourceRecord[] = [centerFact];
      const childFacts: Array<Readonly<{ fact: SourceEntityFact; occurrence: NormalizedSourceRecord }>> = [];
      for (let index = start; index < Math.min(captured.length, start + FOLDER_COUNT_CHUNK_SIZE); index++) {
        const member = captured[index].member;
        const fact = member instanceof TFile ? entityFactForFile(member)
          : entityFactForFolder(member, sourceRevision(`host-preview-child:${revision}:${member.path}`));
        const occurrence = structuralFileTreeOccurrence(folder, member, folderRevision);
        childFacts.push({ fact, occurrence });
        facts.push(fact, occurrence);
      }
      const compilation = await compile(facts, `children:${start}`);
      if (!compilation || !current()) return null;
      const entities = entityPort(facts);
      const projection = await projectCachedCenterGates(compilation, centerFact.entity,
        compilerSettings.inferAllLinksAsFriends, visibility, entities, runtime);
      if (projection.outcome !== "ready") return null;
      bottom.hasAny ||= projection.gates.bottom.hasAny;
      bottom.visibleCount += projection.gates.bottom.visibleCount;
      for (const { fact, occurrence } of childFacts) {
        if (!includeCover) break;
        const node = compilation.node(fact.entity.id);
        if (!node) return null;
        const visible = cachedCenterTargetVisibility(node, visibility, entities);
        if (visible.outcome !== "ready") return null;
        if (!visible.visible) continue;
        selectedChildren.push({ fact, occurrence });
      }
      if (includeCover) {
        const candidates = new Map(selectedChildren.map(/** Carry only this bounded window's exact compiler coordinates. */
          item => [item.fact.entity.semanticPath!, item]));
        const paths = [...candidates.keys()];
        const selected = selectChildren?.(paths, limit) ?? paths.slice(0, limit);
        selectedChildren = [...new Set(selected)].slice(0, limit).flatMap(/** Foreign or duplicate coordinates cannot seed an unrelated physical endpoint. */
          path => candidates.has(path) ? [candidates.get(path)!] : []);
      }
      // Chunk size bounds private graph memory. Host task yielding separately follows the injected
      // time budget, so a cheap small folder does not incur a timer for every normalized frame.
      if (this.runtime.now() - sliceStarted >= this.runtime.sliceBudgetMs) {
        await runtime.yield();
        sliceStarted = this.runtime.now();
      }
    }
    for (const child of selectedChildren) retained.push(child.fact, child.occurrence);
    const compilation = await compile(retained, "cover");
    if (!compilation || !current()) return null;
    // This final synchronous primitive identity pass closes the observation after the last await.
    // It retains no full normalized topology/evidence and cannot recurse into child folders.
    const currentChildren = indexedFiles(this.app, children);
    if (currentChildren.length !== captured.length) return null;
    for (let index = 0; index < captured.length; index++) {
      const item = captured[index], member = currentChildren[index];
      if (member !== item.member || member.path !== item.path || member.name !== item.name || member.parent !== item.parent) return null;
      if (member instanceof TFile) {
        if (!item.file || indexedFile(this.app, item.path) !== member
          || member.stat.mtime !== item.file.mtime || member.stat.ctime !== item.file.ctime || member.stat.size !== item.file.size
          || member.basename !== item.file.basename || member.extension !== item.file.extension) return null;
      } else if (currentFolder(item.path) !== member) return null;
    }
    const state = this.bind(compilation);
    const page = state?.pages.get(centerPath);
    if (!state || !page || !current()) return null;
    const displayed = selectedChildren.slice(0, visibleLimit).map(/** Only actual visible rows admit optional folder gate work. */
      child => child.fact.entity.semanticPath!);
    return { state, centerPath, visiblePaths: new Set([centerPath, ...(parent ? [parent.path ? `folder:${parent.path}` : "folder:/"] : []), ...displayed]), incomplete: true,
      settings: compilerSettings, structuralGates: new Map([[centerPath, { top: parentProjection.gates.top, bottom }]]) };
  }

  /** Bind canonical output without reclassification. Partial recovery removes unavailable endpoints
   * and all incident evidence after resolution, so unknown overrides cannot become inferred pairs. */
  private bind(compiled: PortableGraphCompilation, omitted: ReadonlySet<string> = new Set()): GraphState | null {
    const state = createGraphState();
    const evidence = compiled.legacyEvidence();
    if (!evidence) return null;
    state.evidence = evidence;
    for (const path of omitted) evidence.removeDeclarationsTouching(path, /** Unknown endpoint incidence has no local read certificate. */ () => true);
    state.discoveredFields = new Map(compiled.discoveredFields);
    const pages = new Map<string, GraphPage>();
    for (const node of compiled.nodes.values()) {
      if (!node.semanticPath) return null;
      if (omitted.has(node.semanticPath)) continue;
      const page: GraphPage = { path: node.semanticPath, name: node.name,
        file: node.file ? indexedFile(this.app, node.file.path) : null, url: node.url,
        isFolder: node.kind === "container", isTag: node.kind === "tag", mtime: node.semanticMtime,
        aliases: [...node.aliases], tags: [...node.tags], noteType: node.noteType,
        primaryStyleTag: node.primaryStyleTag, styleTags: [...node.styleTags], maxLabelLength: node.maxLabelLength,
        neighbours: new Map() };
      pages.set(node.id, page);
      state.pages.set(page.path, page);
      state.lowercasePathMap.set(page.path.toLowerCase(), page.path);
    }
    for (const node of compiled.nodes.values()) {
      if (node.semanticPath && omitted.has(node.semanticPath)) continue;
      const page = pages.get(node.id);
      if (!page) return null;
      for (const relation of node.neighbours.values()) {
        if (relation.target.semanticPath && omitted.has(relation.target.semanticPath)) continue;
        const target = pages.get(relation.target.id);
        if (!target) return null;
        page.neighbours.set(target.path, { ...relation, target });
      }
    }
    return state;
  }
}
