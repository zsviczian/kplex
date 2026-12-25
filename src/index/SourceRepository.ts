/**
 * Durable neutral-source repository. Immutable bounded family chunks/postings are staged privately,
 * validated, then selected by one compare-and-swap source head. Disk activation and live publication
 * are explicitly different outcomes. This module owns source transactions, cross-connection reader
 * leases, conservative cleanup, bounded unsaved facts/backoff and aggregate-only diagnostics. Owned
 * cancellation/domain rollback rejects without poisoning healthy storage; genuine faults retain
 * the shared cache owner’s existing failure/backoff policy. This repository
 * never reads a Vault, selects a relationship policy, or serializes a graph. An optional aggregate
 * inventory observer counts completed storage transactions and component work, and identifies
 * successful asynchronous storage, native digest and renderer turns for background pacing.
 * A restart header reader can instead observe the first native result of each request group.
 * Synchronous encoding and result conversion remain charged to the work slice. Separate completed-work
 * observation reports bounded validated/staged progress without changing source
 * authority, scheduling or transaction boundaries; cancellation/close and observer errors are isolated.
 * The additive SI4b1 catalog uses this same transaction owner. v7 retains its original summary/root proof in a durable
 * repair journal before mutation, with a separate non-queryable impact certificate and root leases.
 * A deletion-only pin capability can retire a masked head without making it readable as live data.
 * A bounded retirement observer may retain old endpoint candidates under that same writer pin;
 * normal selected-source readers remain masked and the observer expires before tombstone activation.
 * Retired impact leases retain bounded retry ownership until an exact deletion commits; a cleanup-
 * only storage port can release them after a failed/closed normal connection, without new authority.
 * Clean dependency checks select the owner/journal and durable head in one readonly transaction;
 * a read-only probe can defer overlays and exceptional heads to ordinary serial inspection.
 * Coordinate repair rereads the exact head, owner and state together inside its write transaction.
 * During one restart header pass a bounded window identifies committed local coordinate changes
 * and native replacements with unchanged, authenticated dependency memberships. Only contiguous
 * intervals qualify for point reads. Single-use revision slots account for the comparison's
 * own coordinate repairs without consuming that window. A single observed replacement can
 * prompt a new lookup. Only a complete interval can renew proof, and gaps require a fresh pass.
 * A blocked restart can settle one local writer or one interrupted count journal from this
 * session. Neither path supplies a root; a new lookup and full host checks remain mandatory.
 * Restart comparison may atomically copy one bounded current metadata chunk and its complete
 * posting page with that exact head, authenticate privately, then close the revision/sequence fence.
 * A preliminary metadata comparison may inspect a valid dependency owner at its saved ordinal.
 * Changed positions stay pending until the full projection applies its ordinary coordinate CAS.
 * Selected family comparisons treat native link count maps as maps within a bounded digest
 * batch. Authenticated disk records and their replay order are never rearranged.
 * A cached inventory owner can decode body inputs and check canonical output under one
 * protected selection. Compact owners may fetch all components with the lease transaction
 * and reuse their authenticated digest when storage and canonical comparison bytes coincide.
 * No family, lease or application producer survives that comparison.
 * Dense/legacy metadata retains normal persistent leases and original-connection retirement.
 * Optional restart observations check small groups of heads inside one atomic write transaction.
 * Ordinary replacements may preserve selected dependency counts only after bounded old-row/ledger
 * authentication, recomputed projection equality and a final activation fence. Their inactive
 * rows use the existing durable private reclaim owner; source facts and primary journals still advance.
 * Optional legacy URL-alias upgrades authenticate unchanged primary families and exact dependency
 * memberships, then select durable metadata only in the existing CAS transaction. Failed optional
 * writes cannot mask primary facts through unsaved fallback. Inactive private row reclamation is
 * cleanup rather than selected-count repair, under exact closed owner/head/journal fences. Optional
 * parent admission may read fenced local owner counts without loading memberships; those counts
 * schedule bounded work and never certify a semantic degree, relation or absence.
 * The default host runtime releases CPU slices through event tasks; timed retries remain separate
 * runtime capabilities and injected runtimes retain their existing dispatch contract.
 * Single-chunk disk families coalesce their first bounded posting page with the chunk fetch;
 * speculative decode supplies no authority and retains all digest, frame, selection and lease fences.
 * Ordinary small current-grammar metadata visits share that protected fetch with atomic head/lease
 * selection. The view owns any prepared decode until family validation transfers or releases it.
 * A bounded single-page selection closes heads and sequence in one atomic readonly transaction;
 * multi-page selections retain their global sequence fence and all reads recheck local overlays.
 * Selected local-count repair retains a byte/record-bounded contiguous membership prefix and one
 * outstanding ledger read. Each distinct count is written once only after every ordered old/new
 * occurrence passes its intermediate count checks inside the original journal transaction.
 */
import { yieldToHostTask } from "../adapters/obsidian/yieldToHostTask";
import { estimateReferenceRecordBytes } from "../core/graph/source";
import type { ParsedBodyMetadata } from "../core/parser/metadata";
import {
  SOURCE_DEPENDENCY_STORE, SOURCE_DEPENDENCY_STATE_KEY, SOURCE_DEPENDENCY_ROOT_KEY,
  SOURCE_DEPENDENCY_BUILD_KEY, SOURCE_DEPENDENCY_BUCKETS, SOURCE_DEPENDENCY_MAX_PAGES,
  sourceDependencyState, validSourceDependencyState, validSourceDependencyBuild,
  validSourceDependencyPage, validSourceDependencyRoot,
  type SourceDependencyBuild, type SourceDependencyPage, type SourceDependencyRootRecord,
  type SourceDependencyState,
  SOURCE_BODY_PARSER_VERSION, SOURCE_CHUNK_TARGET_BYTES, SOURCE_DECODE_BUDGET_BYTES, SOURCE_FACT_COMPILER_VERSION,
  SOURCE_FACT_FORMAT_VERSION, SOURCE_FAMILIES, SOURCE_FLUSH_INTERVAL_MS, SOURCE_MAX_BATCH_RECORDS,
  SOURCE_MAX_RECORD_BYTES, SOURCE_REASONS, SOURCE_RESOLUTION_VERSION, SourceBodyDecoder, SourceFactError,
  SourceFrameValidator, decodeSourceHead, decodeSourceRetirementHead, legacyPrimaryGrammarCandidate, sourceCount, sourceHeadReason, sourceObject,
  sourcePostingKeys, validSourceChunk, validSourcePhysical, validSourcePosting,
  type SourceChunk, type SourceFamily, type SourceFamilyManifest, type SourceHead, type SourceManifest,
  type SourceObservation, type SourcePhysical, type SourcePosting, type SourcePostingKind, type SourceReason,
  type StoredSourceFact,
} from "./SourceFacts";

import {
  SOURCE_IMPACT_ENABLED_KEY, SOURCE_IMPACT_STORE, SOURCE_IMPACT_SLOT_INDEX, SOURCE_IMPACT_LEASE_INDEX, SOURCE_IMPACT_ROOT_PREFIX,
  SOURCE_IMPACT_RECORD_BYTES, SOURCE_IMPACT_DATA_BYTES, contributorJournalKey, contributorJournalSelection,
  sameContributorSelection, validContributorJournalRecord, validContributorHostChange, contributorJournalAuthority,
  type ContributorJournalOwner, type ContributorJournalRecord, type ContributorJournalSelection, type ContributorHostChange,
} from "./SourceContributorJournal";

import { releaseContributorRootLease, type ContributorRootLease } from "./SourceContributorLease";
import {
  SOURCE_LOCAL_STATE_VERSION, SOURCE_LOCAL_DEPENDENCY_STATE_KEY, SOURCE_LOCAL_DEPENDENCY_STORE, SOURCE_LOCAL_DEPENDENCY_VERSION, SOURCE_LOCAL_KEY_STORE, SOURCE_LOCAL_LOOKUP_INDEX, SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE,
  sourceLocalDependencyState, sourceLocalStateCoversProjection, sourceLocalOwnerCoversProjection, type SourceLocalProjectionRequirement, sourceLocalStoredDependencyKeys, sourceLocalStoredUpgradeKeys, sourceLocalStructuralBaseKeys, validSourceLocalDependencyOwner,
  validSourceLocalDependencyKeyState, validSourceLocalDependencyRepair, validSourceLocalDependencyRow, validSourceLocalDependencyState, type SourceLocalDependencyKeyState, type SourceLocalDependencyOwner, type SourceLocalDependencyRepair, type SourceLocalDependencyRow,
  type SourceLocalDependencyState,
} from "./SourceLocalDependencies";

export const SOURCE_HEAD_STORE = "sourceHeads";
export const SOURCE_CHUNK_STORE = "sourceChunks";
export const SOURCE_POSTING_STORE = "sourcePostings";
export const SOURCE_REVISION_INDEX = "sourceRevision";
export const SOURCE_FAMILY_INDEX = "sourceFamilyRevision";
export const SOURCE_LOOKUP_INDEX = "lookup";
export const SOURCE_LEASE_INDEX = "sourceLease";
const META_STORE = "meta";
const HOST_OBSERVATION_PREFIX = "source-host-observation:";
/** Local cached-host equality, tied to an exact source activation; never source-family authority. */
export type SourceHostObservation = Readonly<{sourceId: string; sourceRevision: string; sequence: number; digest: string}>;
type SourceHostObservationReceipt = SourceHostObservation & Readonly<{order: number; markdownOrder: number}>;
/** A committed local owner replacement, transient and scoped to one restart comparison. */
export type SourceRestartActivation = SourceHostObservationReceipt & Readonly<{projectionRevision: number; nativeRevision: number}>;
/** The native writer names the active comparison and the revision it actually acquired. */
type RestartWriter = Readonly<{window: symbol; nativeRevision: number; newSource?: boolean}>;
/** These commits identify ranges to reread. They cannot renew a selected source or a live root. */
type RestartRangeWrite = Readonly<{sourceId: string; sequence: number; nativeRevision?: number;
  kind: "insert" | "retire" | "edit" | "repair" | "identity"}>;
type RestartRangeInterval = {keys: Set<string>; live: Map<string, number>; rangeOnly: boolean;
  insertions: number; retirements: number; coordinates: number};
/** Single-use slot for one restart repair. Only its committed coordinate CAS on the observed
 * connection can fill it, even when cancellation is observed immediately after commit. */
export type SourceCoordinateCommit = {readonly window: symbol; revision?: number};
/** Only complete intervals of one kind can be retried. The reader must independently establish
 * the current owner headers, host inputs and closed root before accepting a new selection. */
export type SourceCoordinateWindow = Readonly<{
  active(): boolean;
  affected(after: number, through: number): ReadonlySet<string> | null;
  replacement(sequence?: number): SourceRestartActivation | undefined;
  replacements(sequence: number, revision: number, through: Readonly<{sequence: number; revision: number}>): readonly SourceRestartActivation[] | null;
  rangeChanges(sequence: number, revision: number, through: Readonly<{sequence: number; revision: number}>):
    RestartRangeInterval | "sequenceGap" | "projectionGap" | "ownerChanged" | "windowRetired";
  close(): void;
}>;
const SOURCE_SEQUENCE_KEY = "source-sequence";
const MAX_UNSAVED_BYTES = 16 * 1024 * 1024;
const MAX_WRITERS = 2;
const TRANSACTION_TIMEOUT_MS = 5000;

/** Connection ownership stays in KplexIndexedDbCache, including VersionError and reopen backoff. */
export type SourceStorage = Readonly<{
  open(): Promise<IDBDatabase | null>;
  failed(db: IDBDatabase, error: unknown): void;
  unavailableReason?(): SourceReason;
  /** Cleanup-only existing-database reopen; the repository supplies only its retired exact lease. */
  releaseContributorLease?(lease: ContributorRootLease): Promise<boolean>;
}>;
/** Narrow source-local repair checkpoints let real-IDB tests interrupt durable phase boundaries. */
export type SourceLocalDependencyCheckpoint =
  | "before-local-staging"
  | "after-local-staging-page"
  | "after-local-activation"
  | "after-local-reclaim-page"
  | "after-local-old-count-batch"
  | "after-local-new-count-batch"
  | "before-local-repair-retire";

/** Real runtime capabilities, also usable with deterministic clocks and focused repair fault injection. */
export type SourceRepositoryRuntime = Readonly<{
  now(): number;
  yield(onWait?: (startedAt: number) => void): Promise<void>;
  schedule(callback: () => void, delay: number): number;
  cancel(timer: number): void;
  digest(text: string, onWait?: (startedAt: number) => void): Promise<string>;
  uniqueId(): string;
  localDependencyCheckpoint?(phase: SourceLocalDependencyCheckpoint): void;
}>;
/** Start timing only after synchronous dispatch. The ordinary runtime incurs no clock read
 * or extra continuation outside an observed inventory. A failed operation earns no credit. */
function observeNativeWait<T>(pending: Promise<T>, onWait?: (startedAt: number) => void): Promise<T> {
  if (!onWait) return pending;
  const startedAt = performance.now();
  return pending.then(/** End before result conversion or application work. */ result => {
    onWait(startedAt);
    return result;
  });
}
/** Select host event-task CPU dispatch separately from timed retry/cleanup services at the composition boundary. */
export function sourceRepositoryRuntime(): SourceRepositoryRuntime {
  return {
    now: () => Date.now(),
    yield: onWait => observeNativeWait(yieldToHostTask(), onWait),
    schedule: (callback, delay) => window.setTimeout(callback, delay),
    cancel: (timer) => window.clearTimeout(timer),
    digest: async (text, onWait) => {
      const hash = await observeNativeWait(window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)), onWait);
      return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
    },
    uniqueId: () => window.crypto.randomUUID(),
  };
}

/** An unavailable catalog is not equivalent to an empty database. */
export type SourceHeadExpectation =
  | Readonly<{ kind: "missing" }>
  | Readonly<{ kind: "invalid" }>
  | Readonly<{ kind: "unavailable" }>
  | Readonly<{ kind: "head"; revision: string; sequence: number }>;
/** A producer must await emit, including null cooperative work steps, to apply storage backpressure. */
export type SourceFamilyProducer = (emit: (fact: StoredSourceFact | null) => Promise<boolean>) => Promise<boolean>;
export type SourceReplacement = Readonly<{
  sourceId: string;
  physical: SourcePhysical;
  observation: SourceObservation;
  hostObservationDigest?: string;
  /** Private, in-process attribution only. Never serialized or accepted as source authority. */
  restartWriter?: RestartWriter;
  /** Grammar of the supplied/retained parser body; compatibility never restamps old URL inputs. */
  bodyParserVersion?: number;
  /** Optional alias maintenance alone may retain a proven identical authenticated primary selection. */
  aliasUpgradeFrom?: SelectedSourceStamp;
  expected: SourceHeadExpectation;
  families: Readonly<Record<SourceFamily, SourceFamilyProducer | SourceFamilyManifest>>;
}>;
export type SourceWriteResult = Readonly<{
  outcome: "activated" | "absent" | "unsaved" | "cancelled" | "superseded" | "rejected";
  reason: SourceReason;
  sequence: number | null;
  live: boolean;
}>;
export type SourceInspection = Readonly<{
  head: SourceManifest | null;
  sequence: number | null;
  saved: boolean;
  expected: SourceHeadExpectation;
  reason: SourceReason;
  families: Readonly<Partial<Record<SourceFamily, SourceReason>>>;
}>;

/** One head observation plus dependency result; an unsaved memory head grants no ready durable proof. */
export type SourceLocalDependencyInspection = Readonly<{
  inspection: SourceInspection;
  dependencyReason: SourceReason;
  deferredCoordinates?: true;
}>;

/** A clean-only probe never takes a legacy lease. Null defers normal work, failure retires the pass. */
type RestartDependencyProbe = SourceLocalDependencyInspection | null | Readonly<{failure: SourceReason}>;

/** Private readonly owner/journal/head selection; it grants no immutable-family protection. */
type LocalDependencySelection = Readonly<{
  state: SourceLocalDependencyState;
  owner: SourceLocalDependencyOwner | null;
  repair: SourceLocalDependencyRepair | null;
  head: SourceHead | null;
  primaryFenceClear: boolean;
}>;

/** Identity of one selected source; a policy revision deliberately is not a storage revision. */
export type SelectedSourceStamp = Readonly<{
  head: SourceManifest;
  sequence: number | null;
  saved: boolean;
}>;
/** A private multi-family read. Consumers must not publish records before the terminal result. */
export type SelectedSourceReader = SelectedSourceStamp & Readonly<{
  visit(family: SourceFamily, consume: (records: readonly StoredSourceFact[]) => Promise<boolean> | boolean): Promise<SourceReason>;
}>;
/** Private historical candidates only; unavailable retirement input is distinct from an absent head. */
export type SourceRetirementObserver = (reader: SelectedSourceReader | null, reason: SourceReason) => Promise<void>;
/** Closed outcomes prevent an unavailable or incomplete source from masquerading as an empty one. */
export type SelectedSourceResult<T> =
  | Readonly<{ outcome: "ready"; stamp: SelectedSourceStamp; value: T }>
  | Readonly<{ outcome: "pending-acquisition" | "stale" | "cancelled" | "invalid-family" | "storage-unavailable";
      reason: SourceReason; family?: SourceFamily }>;
export type SourceLocalDependencyLookupResult<T> =
  | Readonly<{ outcome: "ready"; value: T }>
  | Exclude<SelectedSourceResult<never>, { outcome: "ready" }>;

/** Classify only stable storage reasons; never expose raw exceptions or partial prepared values. */
export function selectedSourceFailure(reason: SourceReason, family?: SourceFamily): Exclude<SelectedSourceResult<never>, { outcome: "ready" }> {
  const outcome = reason === "cancelled" ? "cancelled"
    : reason === "stale" || reason === "superseded" ? "stale"
    : ["missing", "pending-metadata", "tombstone", "unsaved", "memory-budget", "backpressure", "dependency-pending"].includes(reason) ? "pending-acquisition"
    : ["storage-unavailable", "newer-database", "read-error", "write-error", "quota-exceeded", "catalog-uncertain"].includes(reason) ? "storage-unavailable"
    : "invalid-family";
  return { outcome, reason, ...(family ? { family } : {}) };
}

type SourceLease = { key: string; sourceId: string; revision: string; owner: string };
type SourceView = {
  head: SourceManifest;
  sequence: number | null;
  saved: boolean;
  expected: SourceHeadExpectation;
  leases: string[];
  memory?: MemorySource;
  connection?: IDBDatabase;
  release?: Promise<void>;
  releaseSelection?: { expected: SourceHeadExpectation; reason: SourceReason };
  prepared?: Partial<Record<SourceFamily, PrefetchedSourceChunk>>;
  copiedMetadata?: boolean;
};
type MemorySource = {
  head: SourceManifest;
  expected: SourceHeadExpectation;
  chunks: Map<string, SourceChunk>;
  postings: Map<string, SourcePosting>;
  bytes: number;
  current: () => boolean;
};
/** An identity-fenced deletion capability, distinct from a normal include-tombstone body reader. */
type PendingSourceDeletion = Readonly<{ current: () => boolean; retain: boolean; ready?: Promise<void>; observe?: SourceRetirementObserver }>;
type SourceWriteLane = {
  ticket: number;
  active: Promise<SourceWriteResult>;
  pending?: { start: () => Promise<SourceWriteResult>; resolve: (value: SourceWriteResult) => void };
};
type StagedSourceChunk = Readonly<{ chunk: SourceChunk; batches: readonly SourcePosting[][]; bytes: number }>;
/** One speculative disk chunk and at most its first existing bounded posting page. */
type PrefetchedSourceChunk = Readonly<{
  raw: unknown;
  decoded?: readonly StoredSourceFact[];
  firstPostings?: unknown[];
  complete?: boolean;
  release?: () => void;
}>;
/** A write-local streamed equality receipt, never persisted or shared as source authority. */
type LocalDependencyCountReuse = {
  readonly head: SourceHead;
  readonly owner: SourceLocalDependencyOwner;
  readonly revision: number;
  verified: number;
  valid: boolean;
};
type PreparedLocalDependencies = Readonly<{ records: number; digest: string; reuse?: LocalDependencyCountReuse }>;

/** A pinned historical repair read; its pages are never an alternate public discovery route. */
export type ContributorJournalReader = Readonly<{
  record: ContributorJournalRecord;
  root: SourceDependencyRootRecord | null;
  fence: Readonly<{ revision: number; sequence: number }>;
  page(bucket: number, index: number): Promise<SourceDependencyPage>;
}>;

/** Export only finite aggregate numbers and this module's closed reason/family vocabularies. */
export type SourceRepositoryDiagnostics = {
  formatVersion: 1;
  databaseVersion: 9;
  factFormatVersion: number;
  factCompilerVersion: number;
  bodyParserVersion: number;
  resolutionVersion: number;
  storage: "unchecked" | "available" | "unavailable";
  activated: number;
  unsaved: number;
  empty: number;
  chunksWritten: number;
  bytesWritten: number;
  familiesReused: number;
  readFailures: number;
  /** Subsets of the existing readFailures total. Do not combine with early exits before a read. */
  readCancellations: number;
  readSupersessions: number;
  sequenceMin: number;
  sequenceMax: number;
  peakDecodeBytes: number;
  lastReason: SourceReason;
  /** Successful later reads/activations must not erase the last fixed reader-failure category. */
  lastReadFailure: SourceReason | null;
  familyFailures: Record<SourceFamily, number>;
};
/** Sanitize reports independently of private state; extra fields and arbitrary reasons disappear. */
export function sanitizeSourceRepositoryDiagnostics(value: unknown): SourceRepositoryDiagnostics {
  const input = sourceObject(value) ? value : {};
  const result: SourceRepositoryDiagnostics = {
    formatVersion: 1, databaseVersion: 9, factFormatVersion: SOURCE_FACT_FORMAT_VERSION,
    factCompilerVersion: SOURCE_FACT_COMPILER_VERSION, bodyParserVersion: SOURCE_BODY_PARSER_VERSION,
    resolutionVersion: SOURCE_RESOLUTION_VERSION, storage: "unchecked", activated: 0, unsaved: 0,
    empty: 0, chunksWritten: 0, bytesWritten: 0, familiesReused: 0, readFailures: 0,
    readCancellations: 0, readSupersessions: 0,
    sequenceMin: 0, sequenceMax: 0, peakDecodeBytes: 0, lastReason: "missing", lastReadFailure: null,
    familyFailures: { values: 0, "body-urls": 0, metadata: 0, resolution: 0 },
  };
  if (input.storage === "available" || input.storage === "unavailable") result.storage = input.storage;
  for (const key of ["activated", "unsaved", "empty", "chunksWritten", "bytesWritten", "familiesReused", "readFailures",
    "readCancellations", "readSupersessions", "sequenceMin", "sequenceMax", "peakDecodeBytes"] as const) {
    if (sourceCount(input[key])) result[key] = input[key];
  }
  const reason = SOURCE_REASONS.find((reason) => reason === input.lastReason);
  if (reason) result.lastReason = reason;
  result.lastReadFailure = SOURCE_REASONS.find(reason => reason === input.lastReadFailure) ?? null;
  if (sourceObject(input.familyFailures)) {
    for (const family of SOURCE_FAMILIES) if (sourceCount(input.familyFailures[family])) result.familyFailures[family] = input.familyFailures[family];
  }
  return result;
}

/** Compare only explicit dependency-generation coordinates, never serialized object key order. */
function sameDependencyBuild(left: SourceDependencyBuild, right: SourceDependencyBuild): boolean {
  return left.generation === right.generation && left.slot === right.slot
    && left.revision === right.revision && left.sequence === right.sequence;
}
/** Exact UTF-8 sizes bound JSON storage, including escape expansion rather than UTF-16 estimates. */
function encodedBytes(text: string): number { return new TextEncoder().encode(text).byteLength; }
/** Stable local map keys never contain producer-controlled delimiters. */
function memoryKey(family: SourceFamily, index: number): string { return JSON.stringify([family, index]); }
/** One scope covers aggregate repository work during the caller's active inventory, including
 * overlapping readers. Timing hints carry only a monotonic timestamp from this renderer. */
type InventoryWork = {readTransactions: number; writeTransactions: number; familyVisits: number; familyComparisons: number};
type InventoryObserver = {counts: InventoryWork; storageTurn?: (startedAt: number) => void; validationTurn?: (startedAt: number) => void};
/** Keep request timing restricted to transactions admitted while a real observer is attached. */
const storageTurns = new WeakMap<IDBTransaction, (startedAt: number) => void>();
/** Read one request without changing the transaction's error/cancellation ownership. */
function requestValue<T>(request: IDBRequest<T>): Promise<T> {
  const turn = request.transaction ? storageTurns.get(request.transaction) : undefined;
  const startedAt = turn ? performance.now() : 0;
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => {
      turn?.(startedAt);
      resolve(request.result);
    };
    request.onerror = () => reject(request.error ?? new SourceFactError("read-error"));
  });
}
/** Safely read untrusted stored data without propagating an IndexedDB any type into a codec. */
function unknownValue(request: IDBRequest): Promise<unknown> { return requestValue<unknown>(request); }
/** Match an expected head without reading timestamps as a total order across writers. */
function expectedHeadMatches(expected: SourceHeadExpectation, raw: unknown): boolean {
  if (expected.kind === "missing") return raw === undefined;
  if (expected.kind === "unavailable") return false;
  const head = decodeSourceHead(raw);
  if (expected.kind === "invalid") return raw !== undefined && head === null;
  return head !== null && head.sourceRevision === expected.revision && head.sequence === expected.sequence;
}
/** Construct the only supported expectation from a trusted head or a known catalog failure. */
function expectation(raw: unknown): SourceHeadExpectation {
  if (raw === undefined) return { kind: "missing" };
  const head = decodeSourceHead(raw);
  return head ? { kind: "head", revision: head.sourceRevision, sequence: head.sequence } : { kind: "invalid" };
}
/** Compare regenerated postings field by field, independent of persisted object key order. */
function samePosting(left: SourcePosting, right: SourcePosting): boolean {
  return left.sourceId === right.sourceId && left.revision === right.revision && left.family === right.family
    && left.index === right.index && left.kind === right.kind && left.key === right.key;
}
/** Classify storage failures without retaining the exception message, which can contain source data. */
function errorReason(error: unknown, fallback: SourceReason): SourceReason {
  if (error instanceof SourceFactError) return error.reason;
  return error instanceof DOMException && error.name === "QuotaExceededError" ? "quota-exceeded" : fallback;
}
/** Produce bounded posting batches deterministically from a chunk, including its family membership. */
function* postingBatches(sourceId: string, revision: string, family: SourceFamily, records: readonly StoredSourceFact[], start: number): IterableIterator<SourcePosting[]> {
  let batch: SourcePosting[] = []; let bytes = 2; let index = start;
  /** Generate the exact dependency sequence, never configured or currently visible contributions. */
  function* dependencies(): IterableIterator<{ kind: SourcePostingKind; key: string }> {
    if (start === 0) yield { kind: "family", key: family };
    for (const record of records) yield* sourcePostingKeys(record);
  }
  for (const dependency of dependencies()) {
    const posting: SourcePosting = { sourceId, revision, family, index: index++, ...dependency };
    const size = encodedBytes(JSON.stringify(posting)) + 1;
    if (size > SOURCE_MAX_RECORD_BYTES) throw new SourceFactError("decode-budget", family);
    if (batch.length && (bytes + size > SOURCE_CHUNK_TARGET_BYTES || batch.length >= SOURCE_MAX_BATCH_RECORDS)) { yield batch; batch = []; bytes = 2; }
    batch.push(posting); bytes += size;
    if (bytes >= SOURCE_CHUNK_TARGET_BYTES) { yield batch; batch = []; bytes = 2; }
  }
  if (batch.length) yield batch;
}

/** Repository-owned receipt for one existing all-owner inventory pass; no source facts are retained. */
export type SourceLocalInventoryProjection = Readonly<{ ownerVersion: typeof SOURCE_LOCAL_DEPENDENCY_VERSION }>;

/** One copied head/owner observation may bridge the inventory's adjacent inspect/ensure calls.
 * It is single-use and never replaces the projection's final durable sequence fence. */
type LocalInventorySelection = Readonly<{sourceId: string; selected: LocalDependencySelection; activationRevision: number}>;

/**
 * Settings-neutral source store with at most two active source lanes and one replaceable pending
 * writer per lane. Callers producing multiple files await each result; excess independent writers
 * get explicit backpressure instead of growing an unbounded queue.
 */
export class NeutralSourceRepository {
  private closed = false;
  private inventoryObserver?: InventoryObserver;
  private coordinateWindow?: {writes: Map<number, string>; replacements: Map<number, SourceRestartActivation>;
    ranges: Map<number, RestartRangeWrite>; latest: number;
    window?: symbol; bytes: number; connection?: IDBDatabase};
  private readonly localInventoryProjections = new WeakMap<SourceLocalInventoryProjection, { total: number; next: number; sequence: number; activations: number; current: () => boolean; selection?: LocalInventorySelection }>();
  private owner = "";
  private ticket = 0;
  private readonly lanes = new Map<string, SourceWriteLane>();
  private readonly transactions = new Map<IDBTransaction, string>();
  /** In-process guard: a durable staging marker owned by this process must not be reclaimed by a concurrent inventory pass. */
  private readonly localStaging = new Map<string, string>();
  private readonly cancelledTransactions = new WeakSet<IDBTransaction>();
  /** Domain precondition rollback aborts pending requests without making the storage handle unhealthy. */
  private readonly rolledBackTransactions = new WeakSet<IDBTransaction>();
  private readonly readers = new Set<SourceView>();
  private readonly memory = new Map<string, MemorySource>();
  private readonly unsaved = new Set<string>();
  private readonly pendingDeletes = new Map<string, PendingSourceDeletion>();
  private deleteTask: Promise<SourceWriteResult> | null = null;
  private readonly knownHeads = new Map<string, number>();
  private sourceActivationRevision = 0;
  /** Retire explicit posting cursors when unsaved/masked source ownership changes. */
  private sourcePostingEpoch = 0;
  private memoryBytes = 0;
  private retryTimer: number | null = null;
  private retryFailures = 0;
  private retryTask: Promise<void> | null = null;
  private decodeBytes = 0;
  private impactReadReservations = 0;
  private readonly impactReaders = new Map<string, { db: IDBDatabase; lease: ContributorRootLease | null;
    active: boolean; release?: Promise<void> }>();
  private hostChange: ContributorHostChange | null = null;
  private hostJournalTask: Promise<SourceReason> | null = null;
  private diagnostics = sanitizeSourceRepositoryDiagnostics(null);

  /** Keep connection/runtime effects injected; construction does not open storage or start work. */
  constructor(private readonly storage: SourceStorage, private readonly runtime: SourceRepositoryRuntime = sourceRepositoryRuntime(),
    private readonly completedWork?: () => void) {
    // Allocate the session token lazily, so graph/body-only users do not require crypto at construction.
  }
  /** Report completed bounded work outside transactions; observation cannot alter repository results. */
  private reportCompletedWork(current: () => boolean): void {
    if (!this.completedWork || this.closed || !current()) return;
    try { this.completedWork(); } catch { /* An observational consumer never owns source success. */ }
  }
  /** Observe an inventory lifetime without persisting identifiers or retaining individual timings.
   * Releasing or replacing this scope retires even outstanding request callbacks. */
  observeInventoryWork(counts: InventoryWork, onStorageTurn?: (startedAt: number) => void,
    onValidationTurn?: (startedAt: number) => void): () => void {
    const observer: InventoryObserver = {counts};
    /** Only the observer that admitted an operation may credit its completed native wait. */
    const watch = (onWait: (startedAt: number) => void) => (startedAt: number): void => {
      if (this.inventoryObserver !== observer || this.closed) return;
      try { onWait(startedAt); } catch { /* Pacing cannot alter storage results. */ }
    };
    if (onStorageTurn) observer.storageTurn = watch(onStorageTurn);
    if (onValidationTurn) observer.validationTurn = watch(onValidationTurn);
    if (!this.closed) this.inventoryObserver = observer;
    return /** An earlier observer cannot detach a newer one. */ () => {
      if (this.inventoryObserver === observer) this.inventoryObserver = undefined;
    };
  }
  /** Count successful transactions once, including cleanup-only lease release. */
  private observeCommit(observer: InventoryObserver | undefined, mode: IDBTransactionMode, startedAt: number | undefined): void {
    if (!observer || observer !== this.inventoryObserver || this.closed) return;
    this.countInventoryWork(mode === "readonly" ? "readTransactions" : "writeTransactions");
    if (startedAt !== undefined) observer.storageTurn?.(startedAt);
  }
  /** Diagnostic consumers cannot delay transaction completion, even if a receipt is frozen. */
  private countInventoryWork(key: keyof InventoryWork): void {
    const observer = this.inventoryObserver;
    if (!observer) return;
    try { observer.counts[key]++; } catch { /* An observation never owns the storage outcome. */ }
  }
  /** Copy allowlisted aggregate state, never heads, exceptions, paths or reference values. */
  getDiagnostics(): SourceRepositoryDiagnostics {
    return sanitizeSourceRepositoryDiagnostics({ ...this.diagnostics, activated: this.knownHeads.size, unsaved: this.unsaved.size });
  }
  /** Passive admitted writer-lane/delete-task counts; no storage open, transaction or queue drainage. */
  getActivityState(): Readonly<{writes: number; deleteTask: boolean}> {
    return {writes: this.lanes.size, deleteTask: this.deleteTask !== null};
  }
  /** Reject local writes/evictions before consulting a disk-only closed-world certificate. */
  private dependencyAvailable(current: () => boolean): void {
    if (this.closed || !current()) throw new SourceFactError("cancelled");
    if (this.unsaved.size || this.pendingDeletes.size) throw new SourceFactError("unsaved");
    if (this.lanes.size || this.deleteTask || this.hostChange || this.hostJournalTask) throw new SourceFactError("dependency-pending");
  }
  /** Source-local dependency closure follows source activation, not the legacy global catalog journal. */
  private localDependencyAvailable(current: () => boolean): void {
    if (this.closed || !current()) throw new SourceFactError("cancelled");
    if (this.unsaved.size || this.pendingDeletes.size) throw new SourceFactError("unsaved");
    if (this.lanes.size || this.deleteTask) throw new SourceFactError("dependency-pending");
  }
  /** Read the independent mutation fence and head sequence within the caller's IDB transaction. */
  private async dependencyControl(transaction: IDBTransaction): Promise<SourceDependencyState & { sequence: number }> {
    const meta = transaction.objectStore(META_STORE);
    const [state, sequence] = await Promise.all([
      unknownValue(meta.get(SOURCE_DEPENDENCY_STATE_KEY)), unknownValue(meta.get(SOURCE_SEQUENCE_KEY)),
    ]);
    if (!validSourceDependencyState(state)) throw new SourceFactError("dependency-invalid");
    if (sequence !== undefined && (!sourceObject(sequence) || sequence.key !== SOURCE_SEQUENCE_KEY
      || !sourceCount(sequence.value) || Object.keys(sequence).length !== 2)) throw new SourceFactError("dependency-invalid");
    return { ...state, sequence: sourceObject(sequence) && sourceCount(sequence.value) ? sequence.value : 0 };
  }
  /**
   * Retain the original root/summary pages and selected head in the SAME transaction that raises
   * the dirty fence. A repeated writer changes only its ticket and immediate predecessor, never
   * its original anchor. No-root initial acquisition still follows C1; there is no catalog to lose.
   */
  private async journalMutation(transaction: IDBTransaction, subject: ContributorJournalOwner, ticket: string,
    change: ContributorHostChange | null = null): Promise<ContributorJournalRecord | null> {
    const store = transaction.objectStore(SOURCE_IMPACT_STORE), owner = contributorJournalKey(subject);
    const [previous, rawRoot, rawHead, enabled] = await Promise.all([
      unknownValue(store.get(owner)), unknownValue(transaction.objectStore(META_STORE).get(SOURCE_DEPENDENCY_ROOT_KEY)),
      subject.kind === "source" ? unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(subject.sourceId)) : Promise.resolve(undefined),
      unknownValue(transaction.objectStore(META_STORE).get(SOURCE_IMPACT_ENABLED_KEY)),
    ]);
    if (previous === undefined && rawRoot === undefined && enabled === undefined) return null;
    transaction.objectStore(META_STORE).put({ key: SOURCE_IMPACT_ENABLED_KEY, version: 1 });
    const prior = validContributorJournalRecord(previous) ? previous : null;
    // Corrupt prior evidence cannot be replaced by a conveniently narrower, apparently clean anchor.
    let root = prior?.root ?? null;
    if (previous === undefined && validSourceDependencyRoot(rawRoot)) {
      root = { build: { ...rawRoot.build }, digest: rawRoot.digest };
      const meta = transaction.objectStore(META_STORE), key = SOURCE_IMPACT_ROOT_PREFIX + rawRoot.build.slot;
      // Never overwrite an existing shared anchor with a different commitment. Slot reuse
      // deletes it only after checking all journal and reader pins. Reads authenticate its digest.
      if (await unknownValue(meta.get(key)) === undefined) meta.put({ key, root: rawRoot });
    }
    const before = contributorJournalSelection(rawHead);
    const record: ContributorJournalRecord = { version: 1, owner, subject, ticket, root, slot: root?.build.slot ?? -1,
      original: prior ? prior.original : previous === undefined ? before : { kind: "invalid" }, before,
      selected: subject.kind === "host" ? { kind: "missing" } : null, change, status: "unknown", impact: null };
    this.checkJournalSize(record);
    store.put(record);
    return record;
  }
  /** Bound retained proof bytes before enqueueing an IDB structured clone; never truncate an owner. */
  private checkJournalSize(record: ContributorJournalRecord): void {
    if (!validContributorJournalRecord(record)) throw new SourceFactError("dependency-invalid");
    if (encodedBytes(JSON.stringify(record)) > SOURCE_IMPACT_RECORD_BYTES) throw new SourceFactError("backpressure");
  }
  /** Register an unsettled source before staging; journal failure prohibits a new durable head. */
  private async beginDependencyMutation(db: IDBDatabase, sourceId: string, current: () => boolean): Promise<string> {
    return this.transaction(db, [META_STORE, SOURCE_HEAD_STORE, SOURCE_IMPACT_STORE], "readwrite", sourceId,
      /** Generic source changes fence authority before staging. */
      (transaction) => this.beginDependencyMutationInTransaction(transaction, sourceId, current));
  }
  /** Create the exact normal journal inside an already owned activation transaction for alias-only work. */
  private async beginDependencyMutationInTransaction(transaction: IDBTransaction, sourceId: string, current: () => boolean): Promise<string> {
    const meta = transaction.objectStore(META_STORE), raw = await unknownValue(meta.get(SOURCE_DEPENDENCY_STATE_KEY));
    if (!validSourceDependencyState(raw) || raw.revision >= Number.MAX_SAFE_INTEGER || raw.dirty >= Number.MAX_SAFE_INTEGER) throw new SourceFactError("dependency-invalid");
    const key = `source-dependency-dirty:${JSON.stringify(sourceId)}`, previous = await unknownValue(meta.get(key));
    if (previous !== undefined && (!sourceObject(previous) || previous.key !== key || typeof previous.ticket !== "string" || Object.keys(previous).length !== 2)) throw new SourceFactError("dependency-invalid");
    const ticket = this.runtime.uniqueId();
    await this.journalMutation(transaction, { kind: "source", sourceId }, ticket);
    if (!current() || this.closed) throw new SourceFactError("cancelled");
    meta.put({ key, ticket });
    meta.put(sourceDependencyState(raw.revision + 1, raw.dirty + (previous === undefined ? 1 : 0)));
    return ticket;
  }
  /**
   * Select the new head and an explicit UNKNOWN repair state atomically. Only the exact writer may
   * settle C1's staging fence; the impact ticket survives, including an unchanged membership set.
   */
  private async finishDependencyMutation(transaction: IDBTransaction, sourceId: string, selected: ContributorJournalSelection,
    ticket?: string): Promise<void> {
    const meta = transaction.objectStore(META_STORE), store = transaction.objectStore(SOURCE_IMPACT_STORE);
    const key = `source-dependency-dirty:${JSON.stringify(sourceId)}`;
    const [raw, dirty, journal] = await Promise.all([unknownValue(meta.get(SOURCE_DEPENDENCY_STATE_KEY)),
      unknownValue(meta.get(key)), unknownValue(store.get(contributorJournalKey({ kind: "source", sourceId })))]);
    if (!validSourceDependencyState(raw) || raw.revision >= Number.MAX_SAFE_INTEGER) throw new SourceFactError("dependency-invalid");
    const owned = ticket !== undefined && sourceObject(dirty) && dirty.key === key && dirty.ticket === ticket && Object.keys(dirty).length === 2;
    if (dirty !== undefined && !owned) throw new SourceFactError("superseded");
    let repair: ContributorJournalRecord | null;
    if (journal !== undefined) {
      if (!validContributorJournalRecord(journal)) throw new SourceFactError("dependency-invalid");
      if (journal.ticket !== ticket || journal.selected !== null) throw new SourceFactError("superseded");
      const before = contributorJournalSelection(await unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId)));
      if (!sameContributorSelection(journal.before, before)) throw new SourceFactError("superseded");
      repair = journal;
    } else {
      // Storage recovery can arrive without the earlier begin transaction. The activation itself
      // must retain a root/head anchor rather than exposing a head/root gap as a clean selection.
      repair = await this.journalMutation(transaction, { kind: "source", sourceId }, ticket ?? this.runtime.uniqueId());
    }
    if (repair) { const next = { ...repair, selected }; this.checkJournalSize(next); store.put(next); }
    else meta.delete(SOURCE_DEPENDENCY_ROOT_KEY);
    if (owned && raw.dirty === 0) throw new SourceFactError("dependency-invalid");
    if (owned) meta.delete(key);
    meta.put(sourceDependencyState(raw.revision + 1, raw.dirty - (owned ? 1 : 0)));
  }
  /** Verify staging ownership and both global fences before every bounded catalog write/cleanup. */
  private async dependencyBuildCurrent(transaction: IDBTransaction, build: SourceDependencyBuild): Promise<void> {
    const control = await this.dependencyControl(transaction);
    const raw = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_DEPENDENCY_BUILD_KEY));
    if (control.dirty || control.revision !== build.revision || control.sequence !== build.sequence
      || !sourceObject(raw) || raw.key !== SOURCE_DEPENDENCY_BUILD_KEY || Object.keys(raw).length !== 2
      || !validSourceDependencyBuild(raw.build) || !sameDependencyBuild(raw.build, build)) throw new SourceFactError("superseded");
  }
  /**
   * Begin an explicit catalog rebuild in the other of two reusable slots. A later builder can
   * supersede an interrupted one; each cleanup/write checks its generation in the same transaction.
   * This is never called implicitly by a query and never touches source chunks or reader leases.
   */
  async beginDependencyBuild(current: () => boolean): Promise<SourceDependencyBuild> {
    this.dependencyAvailable(current);
    const db = await this.open();
    if (!db) throw new SourceFactError("storage-unavailable");
    const build = await this.transaction(db, [META_STORE, SOURCE_IMPACT_STORE], "readwrite", "", async (transaction) => {
      this.dependencyAvailable(current);
      const control = await this.dependencyControl(transaction);
      if (control.dirty) throw new SourceFactError("dependency-pending");
      const meta = transaction.objectStore(META_STORE);
      const previous = await unknownValue(meta.get(SOURCE_DEPENDENCY_ROOT_KEY));
      const slot = validSourceDependencyRoot(previous) && previous.build.slot === 0 ? 1 : 0;
      if (await requestValue(transaction.objectStore(SOURCE_IMPACT_STORE).index(SOURCE_IMPACT_SLOT_INDEX).count(slot))
        || await requestValue(meta.index(SOURCE_IMPACT_LEASE_INDEX).count(slot))) throw new SourceFactError("backpressure");
      const build: SourceDependencyBuild = { revision: control.revision, sequence: control.sequence, slot, generation: this.runtime.uniqueId() };
      meta.delete(SOURCE_IMPACT_ROOT_PREFIX + slot);
      meta.put({ key: SOURCE_DEPENDENCY_BUILD_KEY, build });
      return build;
    });
    // A slot has a fixed maximum page count; corruption cannot turn cleanup into an unbounded loop.
    for (let removed = 0; removed <= SOURCE_DEPENDENCY_BUCKETS * SOURCE_DEPENDENCY_MAX_PAGES; removed += SOURCE_MAX_BATCH_RECORDS) {
      this.dependencyAvailable(current);
      const count = await this.transaction(db, [META_STORE, SOURCE_DEPENDENCY_STORE, SOURCE_IMPACT_STORE], "readwrite", "", async (transaction) => {
        await this.dependencyBuildCurrent(transaction, build);
        if (await requestValue(transaction.objectStore(SOURCE_IMPACT_STORE).index(SOURCE_IMPACT_SLOT_INDEX).count(build.slot))
          || await requestValue(transaction.objectStore(META_STORE).index(SOURCE_IMPACT_LEASE_INDEX).count(build.slot))) throw new SourceFactError("backpressure");
        const store = transaction.objectStore(SOURCE_DEPENDENCY_STORE);
        const range = IDBKeyRange.bound([build.slot], [build.slot + 1], false, true);
        const keys = await requestValue(store.getAllKeys(range, SOURCE_MAX_BATCH_RECORDS));
        for (const key of keys) store.delete(key);
        return keys.length;
      });
      if (!count) return build;
      await this.runtime.yield();
    }
    throw new SourceFactError("dependency-invalid");
  }
  /** Add one immutable original page; producer backpressure bounds queue depth to one transaction. */
  async putDependencyPage(build: SourceDependencyBuild, page: SourceDependencyPage, current: () => boolean): Promise<void> {
    this.dependencyAvailable(current);
    if (!validSourceDependencyPage(page) || page.slot !== build.slot || page.generation !== build.generation
      || encodedBytes(page.data) !== page.bytes) throw new SourceFactError("dependency-invalid");
    const db = await this.open();
    if (!db) throw new SourceFactError("storage-unavailable");
    await this.transaction(db, [META_STORE, SOURCE_DEPENDENCY_STORE], "readwrite", "", async (transaction) => {
      await this.dependencyBuildCurrent(transaction, build);
      this.dependencyAvailable(current);
      await requestValue(transaction.objectStore(SOURCE_DEPENDENCY_STORE).add(page));
    });
  }
  /** Seal only the fully emitted page set at the same head/mutation fence; never activate a prefix. */
  async activateDependencyBuild(root: SourceDependencyRootRecord, pages: number, current: () => boolean): Promise<void> {
    this.dependencyAvailable(current);
    if (!validSourceDependencyRoot(root) || !sourceCount(pages)
      || pages > SOURCE_DEPENDENCY_BUCKETS * SOURCE_DEPENDENCY_MAX_PAGES) throw new SourceFactError("dependency-invalid");
    const db = await this.open();
    if (!db) throw new SourceFactError("storage-unavailable");
    await this.transaction(db, [META_STORE, SOURCE_DEPENDENCY_STORE, SOURCE_IMPACT_STORE], "readwrite", "", async (transaction) => {
      await this.dependencyBuildCurrent(transaction, root.build);
      const range = IDBKeyRange.bound([root.build.slot], [root.build.slot + 1], false, true);
      if (await requestValue(transaction.objectStore(SOURCE_DEPENDENCY_STORE).count(range)) !== pages) throw new SourceFactError("dependency-invalid");
      this.dependencyAvailable(current);
      const meta = transaction.objectStore(META_STORE);
      meta.put(root); meta.delete(SOURCE_DEPENDENCY_BUILD_KEY);
      meta.put({ key: SOURCE_IMPACT_ENABLED_KEY, version: 1 });
      // A complete explicit bootstrap re-proves ALL source/host coverage at the same global CAS.
      // This is not local publication or retirement because an impact set became known.
      transaction.objectStore(SOURCE_IMPACT_STORE).clear();
    });
    this.dependencyAvailable(current);
  }
  /** Select a root and its independent source/mutation fence atomically, including certified emptiness. */
  async readDependencyRoot(current: () => boolean): Promise<SourceDependencyRootRecord> {
    this.dependencyAvailable(current);
    const db = await this.open();
    if (!db) throw new SourceFactError("storage-unavailable");
    const root = await this.transaction(db, [META_STORE, SOURCE_IMPACT_STORE], "readonly", "", async (transaction) => {
      const control = await this.dependencyControl(transaction);
      if (await requestValue(transaction.objectStore(SOURCE_IMPACT_STORE).count())) throw new SourceFactError("dependency-pending");
      if (control.dirty) throw new SourceFactError("dependency-pending");
      const raw = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_DEPENDENCY_ROOT_KEY));
      if (raw === undefined) throw new SourceFactError("dependency-pending");
      if (!validSourceDependencyRoot(raw)) throw new SourceFactError("dependency-invalid");
      if (raw.build.revision !== control.revision || raw.build.sequence !== control.sequence) throw new SourceFactError("superseded");
      return raw;
    });
    this.dependencyAvailable(current);
    return root;
  }
  /** Read one bounded generation-tagged page; missing/reused slot data is never an empty bucket. */
  async readDependencyPage(build: SourceDependencyBuild, bucket: number, index: number,
    current: () => boolean): Promise<SourceDependencyPage> {
    this.dependencyAvailable(current);
    if (!sourceCount(bucket) || bucket >= SOURCE_DEPENDENCY_BUCKETS || !sourceCount(index) || index >= SOURCE_DEPENDENCY_MAX_PAGES) throw new SourceFactError("dependency-invalid");
    const db = await this.open();
    if (!db) throw new SourceFactError("storage-unavailable");
    const raw = await this.transaction(db, [SOURCE_DEPENDENCY_STORE], "readonly", "", (transaction) =>
      unknownValue(transaction.objectStore(SOURCE_DEPENDENCY_STORE).get([build.slot, bucket, index])));
    this.dependencyAvailable(current);
    if (!validSourceDependencyPage(raw) || raw.slot !== build.slot || raw.generation !== build.generation
      || raw.bucket !== bucket || raw.index !== index) throw new SourceFactError("dependency-invalid");
    return raw;
  }

  /**
   * Persist the latest host event with one active transaction and one replaceable pending value.
   * The synchronous local mask precedes every await. Events are evidence of UNKNOWN fan-out, not
   * permission to classify changed resolver or Date dependencies as an empty impact.
   */
  markContributorHostDirty(change: ContributorHostChange): Promise<SourceReason> {
    if (this.closed) return Promise.resolve("cancelled");
    if (!validContributorHostChange(change)) return Promise.resolve("dependency-invalid");
    this.hostChange = { ...change };
    return this.flushContributorHostChange();
  }
  /** Drain one bounded host observation; failures retain the latest value for the existing backoff. */
  private flushContributorHostChange(): Promise<SourceReason> {
    if (this.hostJournalTask) return this.hostJournalTask;
    const change = this.hostChange;
    if (!change || this.closed) return Promise.resolve(this.closed ? "cancelled" : "ready");
    /** A newer event may supersede this value, but can never be erased by its completion. */
    const run = async (): Promise<SourceReason> => {
      try {
        const db = await this.open();
        if (!db) return "storage-unavailable";
        await this.transaction(db, [META_STORE, SOURCE_HEAD_STORE, SOURCE_IMPACT_STORE], "readwrite", "", async (transaction) => {
          const control = await this.dependencyControl(transaction);
          if (control.revision >= Number.MAX_SAFE_INTEGER) throw new SourceFactError("dependency-invalid");
          const record = await this.journalMutation(transaction, { kind: "host", id: "catalog" }, this.runtime.uniqueId(), change);
          if (record) transaction.objectStore(META_STORE).put(sourceDependencyState(control.revision + 1, control.dirty));
        });
        if (this.hostChange === change) this.hostChange = null;
        return "ready";
      } catch (error) { return errorReason(error, "write-error"); }
    };
    const task = run(); this.hostJournalTask = task;
    void task.finally(() => {
      if (this.hostJournalTask === task) this.hostJournalTask = null;
      if (this.hostChange) this.scheduleRetry();
    });
    return task;
  }
  /** Enumerate only dirty owner IDs after reopen; never scan unchanged source heads or families. */
  async contributorJournalOwners(after: string | null = null, limit = 64): Promise<readonly string[]> {
    if (!sourceCount(limit) || limit < 1 || limit > 64) throw new SourceFactError("backpressure");
    const db = await this.open(); if (!db) throw new SourceFactError("storage-unavailable");
    const keys = await this.transaction(db, [SOURCE_IMPACT_STORE], "readonly", "", (transaction) =>
      requestValue(transaction.objectStore(SOURCE_IMPACT_STORE).getAllKeys(after === null ? undefined : IDBKeyRange.lowerBound(after, true), limit)));
    const result: string[] = []; let reserved = 0;
    for (const key of keys) {
      if (typeof key !== "string") throw new SourceFactError("dependency-invalid");
      reserved += key.length * 2 + 64;
      if (reserved > SOURCE_DECODE_BUDGET_BYTES) throw new SourceFactError("backpressure");
      result.push(key);
    }
    return result;
  }
  /** Read a detached repair envelope, including pending writes. This grants no source/query authority. */
  async readContributorJournal(owner: ContributorJournalOwner): Promise<ContributorJournalRecord | null> {
    const db = await this.open(); if (!db) throw new SourceFactError("storage-unavailable");
    return this.transaction(db, [SOURCE_IMPACT_STORE], "readonly", "", async (transaction) => {
      const raw = await unknownValue(transaction.objectStore(SOURCE_IMPACT_STORE).get(contributorJournalKey(owner)));
      if (raw === undefined) return null;
      if (!validContributorJournalRecord(raw)) throw new SourceFactError("dependency-invalid");
      this.checkJournalSize(raw);
      return raw;
    });
  }
  /** Fail an awaited repair when any selection coordinate, newer writer or local lifetime changed. */
  private async checkContributorJournal(transaction: IDBTransaction, record: ContributorJournalRecord,
    current: () => boolean): Promise<void> {
    if (this.closed || !current()) throw new SourceFactError("cancelled");
    const raw = await unknownValue(transaction.objectStore(SOURCE_IMPACT_STORE).get(record.owner));
    if (!validContributorJournalRecord(raw) || raw.ticket !== record.ticket
      || contributorJournalAuthority(raw) !== contributorJournalAuthority(record)) throw new SourceFactError("superseded");
    if (!current() || this.closed) throw new SourceFactError("cancelled");
  }
  /**
   * Hold a persistent root-slot lease across authenticated historical page reads and impact work.
   * Each page and terminal result rechecks the exact ticket; full bootstrap or a newer writer may
   * supersede it but cannot reclaim a leased slot. Page capabilities expire before retirement.
   * A failed cleanup retains its ticket for bounded retry; it never expires an active reader.
   */
  async withContributorJournal<T>(owner: ContributorJournalOwner, current: () => boolean,
    consume: (reader: ContributorJournalReader) => Promise<T>): Promise<T> {
    if (this.impactReadReservations >= 2) throw new SourceFactError("backpressure");
    this.impactReadReservations++;
    try {
      await this.retryRetiredContributorLeases();
      const db = await this.open(); if (!db) throw new SourceFactError("storage-unavailable");
      // Active and unreleased retired pins share one bound. Failure must not accumulate a queue.
      if (this.impactReaders.size >= 2) throw new SourceFactError("backpressure");
      const key = `source-impact-lease:${this.runtime.uniqueId()}`;
      const pin: { db: IDBDatabase; lease: ContributorRootLease | null; active: boolean; release?: Promise<void> }
        = { db, lease: null, active: true };
      this.impactReaders.set(key, pin);
      /** Escaped page callbacks cannot outlive their lease, even if the host stays unchanged. */
      const readable = (): boolean => pin.active && !this.closed && current();
      try {
        const selected = await this.transaction(db, [META_STORE, SOURCE_IMPACT_STORE], "readwrite", "", async (transaction) => {
          const record = await unknownValue(transaction.objectStore(SOURCE_IMPACT_STORE).get(contributorJournalKey(owner)));
          if (!validContributorJournalRecord(record)) throw new SourceFactError(record === undefined ? "missing" : "dependency-invalid");
          this.checkJournalSize(record);
          if (!current() || this.closed) throw new SourceFactError("cancelled");
          const fence = await this.dependencyControl(transaction);
          let root: SourceDependencyRootRecord | null = null;
          if (record.root) {
            const anchor = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_IMPACT_ROOT_PREFIX + record.slot));
            if (!sourceObject(anchor) || Object.keys(anchor).length !== 2 || anchor.key !== SOURCE_IMPACT_ROOT_PREFIX + record.slot
              || !validSourceDependencyRoot(anchor.root) || anchor.root.digest !== record.root.digest
              || !sameDependencyBuild(anchor.root.build, record.root.build)) throw new SourceFactError("dependency-invalid");
            root = anchor.root;
          }
          pin.lease = { key, impactSlot: record.slot };
          transaction.objectStore(META_STORE).put(pin.lease);
          return { record, root, fence: { revision: fence.revision, sequence: fence.sequence } };
        });
        // Keep private coordinates separate from values passed to a caller that could mutate them.
        const copy: unknown = JSON.parse(JSON.stringify(selected.record));
        if (!validContributorJournalRecord(copy)) throw new SourceFactError("dependency-invalid");
        const value = await consume({ record: copy, root: selected.root ? { ...selected.root, build: { ...selected.root.build } } : null,
          fence: { ...selected.fence },
          /** Historical pages are available only under this retained ticket, not a public root bypass. */
          page: async (bucket, index) => {
            if (!readable()) throw new SourceFactError("cancelled");
            const root = selected.root;
            if (!root || !sourceCount(bucket) || bucket >= SOURCE_DEPENDENCY_BUCKETS
              || !sourceCount(index) || index >= SOURCE_DEPENDENCY_MAX_PAGES) throw new SourceFactError("dependency-invalid");
            const page = await this.transaction(db, [SOURCE_IMPACT_STORE, SOURCE_DEPENDENCY_STORE], "readonly", "", async (transaction) => {
              await this.checkContributorJournal(transaction, selected.record, readable);
              const raw = await unknownValue(transaction.objectStore(SOURCE_DEPENDENCY_STORE).get([root.build.slot, bucket, index]));
              if (!validSourceDependencyPage(raw) || raw.generation !== root.build.generation || raw.slot !== root.build.slot
                || raw.bucket !== bucket || raw.index !== index) throw new SourceFactError("dependency-invalid");
              if (!readable()) throw new SourceFactError("cancelled");
              return raw;
            });
            if (!readable()) throw new SourceFactError("cancelled");
            return page;
          },
        });
        pin.active = false;
        await this.releaseImpactLease(key);
        await this.transaction(db, [SOURCE_IMPACT_STORE], "readonly", "", (transaction) => this.checkContributorJournal(transaction, selected.record, current));
        return value;
      } finally {
        if (pin.active) { pin.active = false; await this.releaseImpactLease(key); }
        else if (pin.release) await pin.release;
      }
    } finally { this.impactReadReservations--; }
  }
  /**
   * Retire only an ended reader. Try its original handle first, then one cleanup-only reopen.
   * Failure retains the exact ticket; no error/abort callback may masquerade as successful cleanup.
   */
  private releaseImpactLease(key: string): Promise<void> {
    const reader = this.impactReaders.get(key);
    if (!reader || reader.active) return Promise.resolve();
    if (reader.release) return reader.release;
    reader.release = (/** Keep the retired pin registered until storage acknowledges its removal. */ async () => {
      const lease = reader.lease;
      let released = lease === null;
      if (lease) {
        released = await releaseContributorRootLease(reader.db, lease, this.runtime);
        if (!released && this.storage.releaseContributorLease) {
          try { released = await this.storage.releaseContributorLease(lease); } catch { /* Keep retry ownership. */ }
        }
      }
      if (released) this.impactReaders.delete(key);
    })().finally(/** A failed attempt remains retryable at the next explicit storage boundary. */ () => { reader.release = undefined; });
    return reader.release;
  }
  /**
   * Retry at most two ended readers, never active or foreign leases. Explicit flush and the next
   * journal read drive recovery after storage returns; no timer guesses whether a reader is alive.
   */
  async retryRetiredContributorLeases(): Promise<boolean> {
    // Snapshot the bounded queue: concurrent retirements cannot extend this attempt indefinitely.
    const retired = [...this.impactReaders].filter(/** Never borrow another reader's active lifetime. */ ([, reader]) => !reader.active);
    for (const [key] of retired) await this.releaseImpactLease(key);
    for (const reader of this.impactReaders.values()) if (!reader.active) return false;
    return true;
  }
  /** An observed host transition has no complete fan-out certificate in S2; it must stay UNKNOWN. */
  private async requireUnchangedContributorHost(transaction: IDBTransaction): Promise<void> {
    const host = await unknownValue(transaction.objectStore(SOURCE_IMPACT_STORE).get(contributorJournalKey({ kind: "host", id: "catalog" })));
    if (host !== undefined) throw new SourceFactError("host-catalog-stale");
  }
  /** Validate a stored impact against the selected head and all current mutation fences, without writes. */
  async validateContributorImpact(reader: ContributorJournalReader, current: () => boolean): Promise<void> {
    this.dependencyAvailable(current);
    const db = await this.open(); if (!db) throw new SourceFactError("storage-unavailable");
    await this.transaction(db, [SOURCE_IMPACT_STORE, SOURCE_HEAD_STORE, META_STORE], "readonly", "", async (transaction) => {
      await this.checkContributorJournal(transaction, reader.record, current);
      await this.requireUnchangedContributorHost(transaction);
      const control = await this.dependencyControl(transaction), record = reader.record;
      if (control.dirty || control.revision !== reader.fence.revision || control.sequence !== reader.fence.sequence
        || record.subject.kind !== "source" || !record.selected) throw new SourceFactError("superseded");
      const head = contributorJournalSelection(await unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(record.subject.sourceId)));
      if (!sameContributorSelection(head, record.selected)) throw new SourceFactError("superseded");
      this.dependencyAvailable(current);
    });
    this.dependencyAvailable(current);
  }
  /**
   * Persist a copied impact ONLY at the captured ticket/head/root/global transition fence. Hashing
   * and host work have already completed. Known does not select a root or remove any dirty ticket.
   */
  async storeContributorImpact(reader: ContributorJournalReader, data: string, current: () => boolean): Promise<void> {
    this.dependencyAvailable(current);
    if (encodedBytes(data) > SOURCE_IMPACT_DATA_BYTES) throw new SourceFactError("backpressure");
    const digest = await this.runtime.digest(data), db = await this.open();
    if (!db) throw new SourceFactError("storage-unavailable");
    const record = reader.record, next: ContributorJournalRecord = { ...record, status: "known", impact: { data, digest } };
    this.checkJournalSize(next);
    await this.transaction(db, [SOURCE_IMPACT_STORE, SOURCE_HEAD_STORE, META_STORE], "readwrite", "", async (transaction) => {
      this.dependencyAvailable(current);
      await this.checkContributorJournal(transaction, record, current);
      await this.requireUnchangedContributorHost(transaction);
      const stored = await unknownValue(transaction.objectStore(SOURCE_IMPACT_STORE).get(record.owner));
      if (validContributorJournalRecord(stored) && stored.status === "known" && stored.impact?.digest !== digest) throw new SourceFactError("superseded");
      const control = await this.dependencyControl(transaction);
      if (control.dirty || control.revision !== reader.fence.revision || control.sequence !== reader.fence.sequence
        || record.subject.kind !== "source" || record.selected === null) throw new SourceFactError("superseded");
      const head = contributorJournalSelection(await unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(record.subject.sourceId)));
      if (!sameContributorSelection(head, record.selected)) throw new SourceFactError("superseded");
      this.dependencyAvailable(current);
      transaction.objectStore(SOURCE_IMPACT_STORE).put(next);
    });
    this.dependencyAvailable(current);
  }
  /** Hash a narrow host observation descriptor without exposing its settings/property text in a head. */
  async observationDigest(value: string): Promise<string> { return this.runtime.digest(value, this.inventoryObserver?.validationTurn); }
  /** Allocate an opaque source incarnation; the Obsidian adapter alone binds it to a physical file. */
  createIdentity(): string { return this.runtime.uniqueId(); }
  /** Invalidate active/pending work synchronously, including an activation transaction awaiting commit. */
  cancelSource(sourceId: string): void {
    const lane = this.lanes.get(sourceId);
    if (lane) {
      lane.ticket = ++this.ticket;
      lane.pending?.resolve(this.result("cancelled", "cancelled"));
      lane.pending = undefined;
    }
    for (const [transaction, owner] of this.transactions) if (owner === sourceId) {
      this.cancelledTransactions.add(transaction);
      try { transaction.abort(); } catch { /* A completed disk activation cannot be retracted. */ }
    }
  }
  /**
   * Identify only transaction aborts deliberately owned by this repository. The storage owner uses
   * this attribution for native AbortError events; constraint/quota/timeouts and foreign failures
   * remain actual storage faults. A rollback retains its original domain rejection reason.
   */
  isExpectedTransactionAbort(transaction: IDBTransaction): boolean {
    return this.cancelledTransactions.has(transaction) || this.rolledBackTransactions.has(transaction);
  }
  /** Unload never claims to await a last flush. Abort all outstanding work and stop bounded retries. */
  close(): void {
    this.closed = true;
    this.inventoryObserver = undefined;
    this.coordinateWindow = undefined;
    if (this.retryTimer !== null) this.runtime.cancel(this.retryTimer);
    this.retryTimer = null;
    for (const id of this.lanes.keys()) this.cancelSource(id);
    for (const transaction of this.transactions.keys()) {
      this.cancelledTransactions.add(transaction);
      try { transaction.abort(); } catch { /* already completed */ }
    }
    // Start lease deletion synchronously, before the cache owner closes its connection. Failed
    // transactions remain conservatively protective; a clean unload must not leak healthy pins.
    for (const view of this.readers) void this.releaseLeases(view);
    for (const [key, reader] of this.impactReaders) {
      reader.active = false;
      void this.releaseImpactLease(key);
    }
    this.hostChange = null;
    this.memory.clear(); this.pendingDeletes.clear(); this.memoryBytes = 0;
  }
  /** Translate one outcome without accidentally reporting a durable sequence for memory-only facts. */
  private result(outcome: SourceWriteResult["outcome"], reason: SourceReason, sequence: number | null = null, live = false): SourceWriteResult {
    this.diagnostics.lastReason = reason;
    return { outcome, reason, sequence, live };
  }
  /** Record only finite family/reason counters; corruption never clears another source's head. */
  private fail(reason: SourceReason, family?: SourceFamily): SourceReason {
    this.diagnostics.lastReason = reason;
    this.diagnostics.lastReadFailure = reason;
    if (this.diagnostics.readFailures < Number.MAX_SAFE_INTEGER) {
      this.diagnostics.readFailures++;
      if (reason === "cancelled") this.diagnostics.readCancellations++;
      else if (reason === "superseded") this.diagnostics.readSupersessions++;
    }
    if (family) this.diagnostics.familyFailures[family] += 1;
    return reason;
  }
  /** Open through the shared owner and accurately distinguish unavailable storage from an empty DB. */
  private async open(): Promise<IDBDatabase | null> {
    if (this.closed) return null;
    this.owner ||= this.runtime.uniqueId();
    const db = await this.storage.open();
    if (this.closed) return null;
    // A reconnect during the reader's lifetime invalidates all local restart receipts.
    const capture = this.coordinateWindow;
    if (capture) {
      if (!db || capture.connection && capture.connection !== db) this.coordinateWindow = undefined;
      else capture.connection = db;
    }
    this.diagnostics.storage = db ? "available" : "unavailable";
    if (!db) this.diagnostics.lastReason = this.storage.unavailableReason?.() ?? "storage-unavailable";
    return db;
  }
  /**
   * Own a bounded transaction, aborting timeouts and surfacing only stable errors. Attributed native
   * aborts reject as cancellation whichever request/transaction promise wins; domain rollback keeps
   * its original rejection. Genuine storage faults still notify the shared connection owner. The callback may
   * await IDB requests, but never timers, hashing or host work (which would auto-close the transaction).
   */
  private async transaction<T>(db: IDBDatabase, stores: string[], mode: IDBTransactionMode, sourceId: string,
    work: (transaction: IDBTransaction) => Promise<T> | T): Promise<T> {
    if (this.closed) throw new SourceFactError("cancelled");
    let transaction: IDBTransaction | undefined;
    let timer: number | null = null;
    try {
      transaction = db.transaction(stores, mode);
      const active = transaction;
      this.transactions.set(active, sourceId);
      const observer = this.inventoryObserver;
      if (observer?.storageTurn) storageTurns.set(active, observer.storageTurn);
      let awaitingCommit: number | undefined;
      const done = new Promise<void>((resolve, reject) => {
        active.oncomplete = () => {this.observeCommit(observer, mode, awaitingCommit);resolve();};
        active.onabort = () => reject(this.closed || this.cancelledTransactions.has(active)
          ? new SourceFactError("cancelled") : active.error ?? new SourceFactError(mode === "readonly" ? "read-error" : "write-error"));
        /** Request errors bubble before onabort; preserve attributed cancellation whichever promise wins. */
        active.onerror = (event) => {
          const error = active.error ?? (event.target instanceof IDBRequest ? event.target.error : null);
          reject(this.cancelledTransactions.has(active) && error?.name === "AbortError"
            ? new SourceFactError("cancelled") : error ?? new SourceFactError("write-error"));
        };
        timer = this.runtime.schedule(() => {
          try { active.abort(); } catch { /* It may already have completed before this task ran. */ }
          reject(new SourceFactError(mode === "readonly" ? "read-error" : "write-error"));
        }, TRANSACTION_TIMEOUT_MS);
      });
      // Attach both handlers immediately; request failure and transaction abort can otherwise race
      // into an unhandled rejection before the caller reaches the second await.
      const working = Promise.resolve().then(() => work(active));
      // Exclude synchronous decoding and validation from the final native commit wait.
      const [result] = await Promise.all([observer?.storageTurn ? working.then(/** Start after application work. */ value => {
        awaitingCommit = performance.now();
        return value;
      }) : working, done]);
      return result;
    } catch (error) {
      // Request rejection can beat onabort's cancellation result. Normalize only an attributed
      // AbortError; a genuine native storage error cannot become cancellation merely by racing it.
      const failure: unknown = transaction && this.cancelledTransactions.has(transaction)
        && error instanceof DOMException && error.name === "AbortError"
        ? new SourceFactError("cancelled") : error;
      if (transaction && failure instanceof SourceFactError
        && failure.reason !== "read-error" && failure.reason !== "write-error") {
        this.rolledBackTransactions.add(transaction);
      }
      try { transaction?.abort(); } catch { /* idempotent failure/cancellation */ }
      if (!(failure instanceof SourceFactError) || failure.reason === "read-error" || failure.reason === "write-error") {
        this.storage.failed(db, failure); this.diagnostics.storage = "unavailable";
      }
      throw failure;
    } finally {
      if (timer !== null) this.runtime.cancel(timer);
      if (transaction) {
        this.transactions.delete(transaction);
        storageTurns.delete(transaction);
      }
    }
  }
  /** Limit a combined inventory read to one small owner's total facts and first posting pages.
   * Larger owners retain serial component admission. The live decode budget still applies to
   * every chunk, even when the manifest understates its actual size. */
  private compactInventoryOwner(head: SourceManifest): boolean {
    let bytes = 0, rows = 0;
    for (const family of SOURCE_FAMILIES) {
      const manifest = head.families[family];
      if (!manifest || manifest.chunks > 1) return false;
      bytes += manifest.bytes;
      rows += manifest.records + manifest.postings;
    }
    return bytes <= SOURCE_CHUNK_TARGET_BYTES / 4 && rows <= SOURCE_MAX_BATCH_RECORDS
      && this.decodeBytes + bytes * 5 <= SOURCE_DECODE_BUDGET_BYTES;
  }
  /**
   * Record and select a head plus persistent reader leases atomically against concurrent cleanup.
   * Only the current deletion capability may inspect a masked disk head for a tombstone CAS. It
   * does not unmask that head for readers; includeTombstone alone never grants this authority.
   * Parser2 primary candidates additionally authenticate their leased URL family, even
   * for otherwise head-only inspections; compatibility never rewrites the selected head.
   * An ordinary metadata visitor may prepare one target-sized current-grammar chunk in this same
   * transaction. A compact inventory read can also prepare the other nonempty families there.
   * Each decode reservation belongs to the registered view before commit completion.
   */
  private async pin(sourceId: string, includeTombstone = false, deletion?: PendingSourceDeletion, leaseFamilies = true, current: () => boolean = () => true,
    prepareMetadata: boolean | "inventory" = false,acceptHead?:(head:SourceManifest)=>boolean): Promise<{ view: SourceView | null; expected: SourceHeadExpectation; reason: SourceReason }> {
    /** Match this request by identity after every asynchronous boundary; retention is not authority. */
    const deleting = (): boolean => deletion !== undefined && this.pendingDeletes.get(sourceId) === deletion
      && deletion.current() && !this.closed;
    if (this.closed || !current() || deletion && !deleting()) return { view: null, expected: { kind: "unavailable" }, reason: "cancelled" };
    if (this.pendingDeletes.has(sourceId) && !includeTombstone) return { view: null, expected: { kind: "unavailable" }, reason: "tombstone" };
    const memory = this.memory.get(sourceId);
    if (memory?.head.state === "tombstone" && !includeTombstone) return { view: null, expected: memory.expected, reason: "tombstone" };
    if (memory && (includeTombstone || memory.head.state !== "tombstone")) {
      const reason = sourceHeadReason({ ...memory.head, sequence: 1 });
      if (reason !== "ready" && !(includeTombstone && reason === "tombstone")) return { view: null, expected: memory.expected, reason };
      if(acceptHead&&!acceptHead(memory.head))return {view:null,expected:memory.expected,reason:'decode-budget'};
      const view: SourceView = { head: memory.head, sequence: null, saved: false, expected: memory.expected, leases: [], memory };
      if (legacyPrimaryGrammarCandidate(view.head)) {
        const validated = await this.visitFamily(view, "body-urls", /** Authenticate the primary grammar family without publishing facts. */
          () => true, current);
        if (validated !== "ready") return { view: null, expected: memory.expected, reason: validated };
      }
      return { view, expected: memory.expected, reason: "ready" };
    }
    // An unsaved source whose bounded memory payload was evicted must mask its older disk head.
    // The acquisition owner can rebuild that one source from its body cache on a later inventory
    // pass, but no reader may mistake the previous durable revision for the current source.
    if (this.unsaved.has(sourceId) && !deleting()) return { view: null, expected: { kind: "unavailable" }, reason: "unsaved" };
    const db = await this.open();
    if (!db) return { view: null, expected: { kind: "unavailable" }, reason: this.storage.unavailableReason?.() ?? "storage-unavailable" };
    let leased: SourceView | undefined;
    let preparing: SourceFamily | undefined;
    try {
      // A head-only observation owns a copied manifest, not any immutable chunks. It needs no
      // cleanup lease or write transaction. Parser2 compatibility repins below to authenticate
      // its URL family. Every actual family reader still pins atomically.
      const stores = leaseFamilies ? [SOURCE_HEAD_STORE, META_STORE] : [SOURCE_HEAD_STORE];
      if (prepareMetadata && leaseFamilies) stores.push(SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE);
      const selected = await this.transaction(db, stores,
        leaseFamilies ? "readwrite" : "readonly", sourceId, async (transaction) => {
        if (deletion && !deleting()) throw new SourceFactError("cancelled");
        const raw = await unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId));
        if (deletion && !deleting()) throw new SourceFactError("cancelled");
        const expected = expectation(raw); const reason = sourceHeadReason(raw);
        const head = decodeSourceHead(raw) ?? (deletion ? decodeSourceRetirementHead(raw) : null);
        if (!head || head.sourceId !== sourceId || head.state === "tombstone" && !includeTombstone) return { view: null, expected, reason: head?.sourceId !== sourceId && head ? "invalid-head" as const : reason };
        if(acceptHead&&!acceptHead(head))return {view:null,expected,reason:'decode-budget' as const};
        const leases: string[] = [];
        for (const revision of leaseFamilies ? new Set(Object.values(head.families).map((family) => family.revision)) : []) {
          const lease: SourceLease = { key: `source-lease:${this.runtime.uniqueId()}`, sourceId, revision, owner: this.owner };
          transaction.objectStore(META_STORE).add(lease); leases.push(lease.key);
        }
        leased = { head, sequence: head.sequence, saved: true, expected, leases, connection: db };
        // Register before commit completion: unload may run before the pin promise resumes.
        if (leaseFamilies) this.readers.add(leased);
        if (prepareMetadata && leaseFamilies && !legacyPrimaryGrammarCandidate(head)) {
          const families = prepareMetadata === "inventory" && this.compactInventoryOwner(head) ? SOURCE_FAMILIES : ["metadata"] as const;
          for (const family of families) {
            const manifest = head.families[family];
            if (manifest?.chunks !== 1 || manifest.bytes > SOURCE_CHUNK_TARGET_BYTES || manifest.records > SOURCE_MAX_BATCH_RECORDS) continue;
            preparing = family;
            const chunk = await this.readSingleFamilyChunk(transaction, leased, family, manifest,
              /** Closing the repository retires this preparation even if its caller remains current. */
              () => !this.closed && current(), true);
            if (leased.release || this.closed) { chunk.release?.(); throw new SourceFactError("cancelled", family); }
            (leased.prepared ??= {})[family] = chunk;
            if (!current()) throw new SourceFactError("cancelled", family);
            // Stop speculative reads on any malformed preview. Ordinary validation owns its error.
            if (!chunk.decoded) break;
          }
        }
        return { view: leased, expected, reason };
      });
      if (selected.view && (this.closed || !current())) {
        await this.releaseLeases(selected.view);
        return { view: null, expected: selected.expected, reason: "cancelled" };
      }
      if (selected.view && legacyPrimaryGrammarCandidate(selected.view.head)) {
        // A head-only candidate must acquire the same immutable family lease before authentication.
        if (!leaseFamilies) return this.pin(sourceId, includeTombstone, deletion, true, current,false,acceptHead);
        const validated = await this.visitFamily(selected.view, "body-urls", /** Validate actual primary URL facts/digests/postings without changing stored bytes. */
          () => true, current);
        if (validated !== "ready") {
          await this.releaseLeases(selected.view);
          return { view: null, expected: selected.expected, reason: validated };
        }
      }
      return selected;
    } catch (error) {
      if (leased) await this.releaseLeases(leased);
      return { view: null, expected: { kind: "unavailable" }, reason: this.fail(errorReason(error, preparing ? "invalid-chunk" : "read-error"), preparing) };
    }
  }
  /**
   * Release prepared decode and retire only this reader's original-connection leases. A restart
   * metadata observation additionally checks its exact final head in that same native transaction;
   * failed retirement cannot return a ready receipt or authorize cleanup of a protected revision.
   */
  private releaseLeases(view: SourceView): Promise<void> {
    if (view.prepared) for (const chunk of Object.values(view.prepared)) chunk.release?.();
    view.prepared = undefined;
    if (view.release) return view.release;
    this.readers.delete(view);
    if (!view.leases.length || !view.connection) return Promise.resolve();
    const leases = view.leases.splice(0);
    const selection = view.releaseSelection;
    try {
      const transaction = view.connection.transaction(selection ? [META_STORE, SOURCE_HEAD_STORE] : [META_STORE], "readwrite");
      const observer = this.inventoryObserver;
      let awaitingCommit: number | undefined;
      if (observer?.storageTurn && selection) storageTurns.set(transaction, observer.storageTurn);
      if (selection) {
        void unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(view.head.sourceId)).then(
          /** Match the committed head without hashing, yielding or invoking a consumer in the transaction. */
          (raw) => {
            selection.reason = expectedHeadMatches(selection.expected, raw) ? "ready" : "superseded";
            if (observer?.storageTurn) awaitingCommit = performance.now();
          },
          /** An unavailable final read never certifies the captured source. */
          () => { selection.reason = "read-error"; },
        );
      }
      for (const key of leases) transaction.objectStore(META_STORE).delete(key);
      if (observer?.storageTurn && !selection) awaitingCommit = performance.now();
      view.release = new Promise<void>((resolve) => {
        const timer = this.runtime.schedule(() => {
          if (selection) selection.reason = "read-error";
          try { transaction.abort(); } catch { /* already terminal */ }
          resolve();
        }, TRANSACTION_TIMEOUT_MS);
        /** Release failures leave conservative leases, never permission to delete a live revision. */
        const finish = (event: Event): void => {
          storageTurns.delete(transaction);
          if (event.type === "complete") this.observeCommit(observer, "readwrite", awaitingCommit);
          if (selection && event.type !== "complete") selection.reason = "read-error";
          this.runtime.cancel(timer); resolve();
        };
        transaction.oncomplete = finish;
        transaction.onabort = transaction.onerror = finish;
      });
      return view.release;
    } catch { return Promise.resolve(); }
  }
  /** Always release the selected lifetime, independent of caller cancellation or repository close. */
  private async unpin(view: SourceView): Promise<void> { await this.releaseLeases(view); }

  /** Recheck an immutable selection against its current memory overlay or exact durable head. */
  async selectionReason(stamp: SelectedSourceStamp, current: () => boolean = () => true): Promise<SourceReason> {
    if (this.closed || !current()) return "cancelled";
    const id = stamp.head.sourceId;
    if (this.pendingDeletes.has(id)) return "tombstone";
    const memory = this.memory.get(id);
    if (memory) return memory.head === stamp.head && memory.current() ? "ready" : "superseded";
    if (this.unsaved.has(id)) return "unsaved";
    if (!stamp.saved || stamp.sequence === null) return "superseded";
    const db = await this.open();
    if (this.closed || !current()) return "cancelled";
    if (!db) return this.storage.unavailableReason?.() ?? "storage-unavailable";
    try {
      const raw = await this.transaction(db, [SOURCE_HEAD_STORE], "readonly", id,
        (transaction) => unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(id)));
      if (this.closed || !current()) return "cancelled";
      if (this.memory.has(id) || this.unsaved.has(id) || this.pendingDeletes.has(id)) return "superseded";
      const reason = sourceHeadReason(raw);
      if (reason !== "ready") return reason;
      return expectedHeadMatches({ kind: "head", revision: stamp.head.sourceRevision, sequence: stamp.sequence }, raw) ? "ready" : "superseded";
    } catch (error) { return errorReason(error, "read-error"); }
  }

  /**
   * Validate a finite multi-source scope atomically in one bounded head page, or under a global
   * source-sequence fence across several pages. Both paths retain local overlay/caller checks after
   * storage awaits; a single atomic page needs no separate sequence-capture or closing transaction.
   */
  async validateSelections(stamps: readonly SelectedSourceStamp[], current: () => boolean): Promise<{ reason: SourceReason; sourceId?: string }> {
    const disk: SelectedSourceStamp[] = [];
    /** Pending deletion, unsaved overlays and caller retirement mask disk heads before and after IO. */
    const localReason = (stamp: SelectedSourceStamp): SourceReason => {
      const id = stamp.head.sourceId;
      if (this.closed || !current()) return "cancelled";
      if (this.pendingDeletes.has(id)) return "tombstone";
      const memory = this.memory.get(id);
      if (memory) return memory.head === stamp.head && memory.current() ? "ready" : "superseded";
      if (this.unsaved.has(id)) return "unsaved";
      return stamp.saved && stamp.sequence !== null ? "ready" : "superseded";
    };
    for (let index = 0; index < stamps.length; index += 1) {
      const stamp = stamps[index], reason = localReason(stamp);
      if (reason !== "ready") return { reason, sourceId: stamp.head.sourceId };
      if (stamp.saved) disk.push(stamp);
      if ((index + 1) % SOURCE_MAX_BATCH_RECORDS === 0) { await this.runtime.yield(); if (!current() || this.closed) return { reason: "cancelled" }; }
    }
    if (disk.length) {
      const db = await this.open();
      if (this.closed || !current()) return { reason: "cancelled" };
      if (!db) return { reason: this.storage.unavailableReason?.() ?? "storage-unavailable" };
      try {
        const singlePage = disk.length <= SOURCE_MAX_BATCH_RECORDS;
        const capturedSequence = singlePage ? null : await this.transaction(db, [META_STORE], "readonly", "",
          /** Separate pages must all observe the same durable source-sequence coordinate. */
          async (transaction) => {
            const raw = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
            if (raw === undefined) return 0;
            if (!sourceObject(raw) || raw.key !== SOURCE_SEQUENCE_KEY || !sourceCount(raw.value)) throw new SourceFactError("catalog-uncertain");
            return raw.value;
          });
        for (let offset = 0; offset < disk.length; offset += SOURCE_MAX_BATCH_RECORDS) {
          const page = disk.slice(offset, offset + SOURCE_MAX_BATCH_RECORDS);
          const result = await this.transaction(db, [SOURCE_HEAD_STORE, META_STORE], "readonly", "",
            /** One transaction authenticates this whole bounded head page and its sequence shape. */
            async (transaction) => {
              const rawSequence = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
              const sequence = rawSequence === undefined ? 0 : sourceObject(rawSequence) && rawSequence.key === SOURCE_SEQUENCE_KEY
                && sourceCount(rawSequence.value) ? rawSequence.value : -1;
              if (singlePage && sequence < 0) throw new SourceFactError("catalog-uncertain");
              if (!singlePage && sequence !== capturedSequence) return { reason: "superseded" as const };
              const heads = await Promise.all(page.map(
                /** Schedule every exact head read inside the same native transaction snapshot. */
                (stamp) => unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(stamp.head.sourceId))));
              for (let index = 0; index < page.length; index += 1) {
                const stamp = page[index], raw = heads[index];
                const reason = sourceHeadReason(raw);
                if (reason !== "ready") return { reason, sourceId: stamp.head.sourceId };
                if (!expectedHeadMatches({ kind: "head", revision: stamp.head.sourceRevision, sequence: stamp.sequence! }, raw)) {
                  return { reason: "superseded" as const, sourceId: stamp.head.sourceId };
                }
              }
              return { reason: "ready" as const };
            });
          if (result.reason !== "ready") return result;
          if (offset + SOURCE_MAX_BATCH_RECORDS < disk.length) { await this.runtime.yield(); if (!current() || this.closed) return { reason: "cancelled" }; }
        }
        if (!singlePage) {
          const finalSequence = await this.transaction(db, [META_STORE], "readonly", "",
            /** Close source activation during any earlier page or cooperative continuation. */
            async (transaction) => {
              const raw = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
              return raw === undefined ? 0 : sourceObject(raw) && raw.key === SOURCE_SEQUENCE_KEY && sourceCount(raw.value) ? raw.value : -1;
            });
          if (finalSequence !== capturedSequence) return { reason: "superseded" };
        }
      } catch (error) { return { reason: errorReason(error, "read-error") }; }
    }
    for (let index = 0; index < stamps.length; index += 1) {
      const stamp = stamps[index], reason = localReason(stamp);
      if (reason !== "ready") return { reason, sourceId: stamp.head.sourceId };
      if ((index + 1) % SOURCE_MAX_BATCH_RECORDS === 0) { await this.runtime.yield(); if (!current() || this.closed) return { reason: "cancelled" }; }
    }
    return { reason: this.closed || !current() ? "cancelled" : "ready" };
  }

  /**
   * Read any required families under ONE selected head/pin. Every callback is private and fenced;
   * family failure poisons the result even if a consumer ignores its visit return. Head/host checks
   * occur before work, between families and after work. Pins are released on every terminal path.
   * An optional family budget rejects exceptional manifests and legacy compatibility work before
   * leases or decoding; existing readers retain their unchanged compatibility path by default.
   */
  async readSelected<T>(sourceId: string, matches: (stamp: SelectedSourceStamp) => SourceReason,
    work: (reader: SelectedSourceReader) => Promise<T>, current: () => boolean = () => true,
    budget?:Readonly<{family:SourceFamily;records:number;bytes:number;chunks:number;allowLegacyGrammar?:boolean}>): Promise<SelectedSourceResult<T>> {
    if (this.closed || !current()) return selectedSourceFailure("cancelled");
    const pinned = await this.pin(sourceId, false, undefined, true, current,false,budget?
      /** Reject exceptional/legacy facts from the manifest before pinning or decoding any family. */ head=>{
        const family=head.families[budget.family];
        return (budget.allowLegacyGrammar===true||!legacyPrimaryGrammarCandidate(head))
          &&!!family&&family.records<=budget.records&&family.bytes<=budget.bytes&&family.chunks<=budget.chunks;
      }:undefined);
    if (!pinned.view) return selectedSourceFailure(this.closed || !current() ? "cancelled" : pinned.reason);
    const view = pinned.view;
    const stamp: SelectedSourceStamp = { head: view.head, sequence: view.sequence, saved: view.saved };
    let failure: ReturnType<typeof selectedSourceFailure> | undefined;
    let active = true;
    let released = false;
    let visiting = false;
    /** Preserve the cause of a failed fence; source replacement is not demand cancellation. */
    const localReason = (): SourceReason => {
      if (this.closed || !current()) return "cancelled";
      const matched = matches(stamp);
      if (matched !== "ready") return matched;
      if (this.pendingDeletes.has(sourceId)) return "tombstone";
      const memory = this.memory.get(sourceId);
      if (this.unsaved.has(sourceId) && !memory) return "unsaved";
      if (view.memory && memory !== view.memory || !view.memory && memory) return "superseded";
      return view.memory && !view.memory.current() ? "stale" : "ready";
    };
    /** Fence callback lifetime as well as observed source/host/policy changes. */
    const valid = (): boolean => active && localReason() === "ready";
    try {
      const matched = matches(stamp);
      if (matched !== "ready") return selectedSourceFailure(matched);
      const observedBefore = localReason();
      if (observedBefore !== "ready") return selectedSourceFailure(observedBefore);
      const initial = await this.selectionReason(stamp, valid);
      const observedInitial = localReason();
      if (observedInitial !== "ready" || initial !== "ready") return selectedSourceFailure(observedInitial === "ready" ? initial : observedInitial);
      const value = await work({ ...stamp,
        /** Serialize families so a caller cannot multiply the decoded-chunk reservation. */
        visit: async (family, consume) => {
          if (!active || failure) return "cancelled";
          if (visiting) { failure = selectedSourceFailure("invalid-frame", family); return "invalid-frame"; }
          visiting = true;
          try {
            const reason = await this.visitFamily(view, family, consume, valid);
            if (reason !== "ready") {
              const observed = localReason();
              failure = selectedSourceFailure(observed === "ready" ? reason : observed, family);
              return failure.reason;
            }
            const selected = await this.selectionReason(stamp, valid);
            const observed = localReason();
            const result = observed === "ready" ? selected : observed;
            if (result !== "ready") failure = selectedSourceFailure(result, family);
            return result;
          } finally { visiting = false; }
        },
      });
      if (failure) return failure;
      if (visiting) return selectedSourceFailure("invalid-frame");
      // Lease release itself awaits storage; validate the selection again after that await.
      await this.unpin(view);
      released = true;
      const matchedAfter = matches(stamp);
      if (matchedAfter !== "ready") return selectedSourceFailure(matchedAfter);
      const selected = await this.selectionReason(stamp, valid);
      const observedAfter = localReason();
      if (observedAfter !== "ready" || selected !== "ready") return selectedSourceFailure(observedAfter === "ready" ? selected : observedAfter);
      return { outcome: "ready", stamp, value };
    } catch (error) {
      const observed = localReason();
      return selectedSourceFailure(observed === "ready" ? errorReason(error, "invalid-frame") : observed,
        error instanceof SourceFactError ? error.family : undefined);
    } finally { active = false; if (!released) await this.unpin(view); }
  }
  /** Account for disk heads independently of graph snapshot completion and live publication. */
  private rememberDurable(head: SourceHead): void {
    if (head.state === "tombstone") { this.knownHeads.delete(head.sourceId); return; }
    this.knownHeads.set(head.sourceId, head.sequence);
    this.diagnostics.sequenceMin = this.diagnostics.sequenceMin ? Math.min(this.diagnostics.sequenceMin, head.sequence) : head.sequence;
    this.diagnostics.sequenceMax = Math.max(this.diagnostics.sequenceMax, head.sequence);
  }
  /** Reserve encoded plus decoded space; oversized chunks travel alone and never create a read queue. */
  private reserveDecode(bytes: number): () => void {
    if (bytes > SOURCE_DECODE_BUDGET_BYTES || this.decodeBytes + bytes > SOURCE_DECODE_BUDGET_BYTES) throw new SourceFactError("decode-budget");
    this.decodeBytes += bytes; this.diagnostics.peakDecodeBytes = Math.max(this.diagnostics.peakDecodeBytes, this.decodeBytes);
    return () => { this.decodeBytes -= bytes; };
  }

  /**
   * Fetch one single-chunk disk family and its first existing bounded posting page in one transaction.
   * The synchronous preview only determines the exact posting range; its decoded records are reused
   * under the ordinary decode reservation and gain authority only in visitFamily's unchanged checks.
   * Invalid preview input falls back to normal digest-before-frame failure classification. Remaining
   * posting pages are never prefetched, and the selected immutable revision remains leased throughout.
   * @returns A decode lease owned by the caller on success, or an unprepared raw chunk on fallback.
   * @throws Storage/cancellation failures after releasing any private decode reservation.
   */
  private async prefetchSingleFamilyChunk(db: IDBDatabase, view: SourceView, family: SourceFamily,
    manifest: SourceFamilyManifest, current: () => boolean): Promise<PrefetchedSourceChunk> {
    let prepared: PrefetchedSourceChunk | undefined;
    try {
      return await this.transaction(db, [SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE], "readonly", view.head.sourceId,
        /** Keep the prepared reservation owned if transaction commit fails after request success. */
        async (transaction): Promise<PrefetchedSourceChunk> => {
          prepared = await this.readSingleFamilyChunk(transaction, view, family, manifest, current);
          return prepared;
        });
    } catch (error) { prepared?.release?.(); throw error; }
  }

  /**
   * Prepare one exact immutable chunk and first bounded posting page inside an already owned native
   * transaction. There is no hashing, host callback or task yield here. A metadata pin additionally
   * bounds speculative work by the target-sized manifest; suspicious large rows retain ordinary
   * digest-before-frame validation outside the write transaction instead of speculative parsing.
   * @returns A reservation transferred to the transaction owner, or an unprepared raw fallback.
   * @throws Request/cancellation/decode failures after releasing any private reservation.
   */
  private async readSingleFamilyChunk(transaction: IDBTransaction, view: SourceView, family: SourceFamily,
    manifest: SourceFamilyManifest, current: () => boolean, boundedPreview = false, completePreview = false): Promise<PrefetchedSourceChunk> {
    let release: (() => void) | undefined;
    try {
      const raw = await unknownValue(transaction.objectStore(SOURCE_CHUNK_STORE).get([view.head.sourceId, manifest.revision, family, 0]));
      if (!current()) throw new SourceFactError("cancelled", family);
      if (!validSourceChunk(raw) || raw.sourceId !== view.head.sourceId || raw.revision !== manifest.revision
        || raw.family !== family || raw.index !== 0 || !raw.final) return { raw };
      if (boundedPreview && (raw.bytes > manifest.bytes || raw.records > manifest.records
        || raw.data.length > SOURCE_CHUNK_TARGET_BYTES)) return { raw };
      release = this.reserveDecode(raw.data.length * 4 + raw.bytes);
      let facts: StoredSourceFact[], first: SourcePosting[] | undefined, complete = true;
      try {
        if (encodedBytes(raw.data) !== raw.bytes) throw new SourceFactError("invalid-chunk", family);
        const decoded: unknown = JSON.parse(raw.data);
        if (!Array.isArray(decoded) || decoded.length !== raw.records) throw new SourceFactError("invalid-chunk", family);
        const preview: SourceFrameValidator = new SourceFrameValidator(family);
        facts = [];
        for (const record of decoded) { preview.accept(record); facts.push(record); }
        preview.finish();
        // A second bounded page disqualifies atomic-copy readers; ordinary leased readers retain it.
        for (const batch of postingBatches(view.head.sourceId, manifest.revision, family, facts, 0)) {
          if (first) { complete = false; break; }
          first = batch;
          if (!completePreview) { complete = false; break; }
        }
      } catch {
        release(); release = undefined;
        return { raw };
      }
      // Only the first byte/record-bounded page travels with this chunk. The preview page is
      // discarded on return; canonical validation regenerates it after the SHA/frame checks.
      if (!first) return { raw, decoded: facts, release, complete };
      const lower = first[0], upper = first[first.length - 1];
      const range = IDBKeyRange.bound([lower.sourceId, lower.revision, lower.family, lower.index],
        [upper.sourceId, upper.revision, upper.family, upper.index]);
      const firstPostings = await requestValue<unknown[]>(transaction.objectStore(SOURCE_POSTING_STORE).getAll(range, first.length));
      if (!current()) throw new SourceFactError("cancelled", family);
      return { raw, decoded: facts, firstPostings, release, complete };
    } catch (error) { release?.(); throw error; }
  }

  /** Validate one immutable family, taking ownership of at most one protected prepared chunk. */
  private async visitFamily(view: SourceView, family: SourceFamily, consume: (records: readonly StoredSourceFact[]) => Promise<boolean> | boolean,
    current: () => boolean, captureChunk?: (chunk: SourceChunk, batches: SourcePosting[][]) => void): Promise<SourceReason> {
    this.countInventoryWork("familyVisits");
    const manifest = view.head.families[family];
    if (!manifest) return this.fail("missing-chunk", family);
    const validator: SourceFrameValidator = new SourceFrameValidator(family);
    let records = 0; let bytes = 0; let postings = 0; let digest = ""; let postingDigest = "";
    try {
      for (let index = 0; index < manifest.chunks; index += 1) {
        if (this.closed || !current()) return "cancelled";
        let release: (() => void) | undefined;
        try {
          let raw: unknown;
          let prefetchedDecoded: readonly StoredSourceFact[] | undefined;
          let firstPostings: unknown[] | undefined;
          if (index === 0 && view.prepared?.[family]) {
            const prepared = view.prepared[family];
            delete view.prepared[family];
            raw = prepared.raw; release = prepared.release;
            prefetchedDecoded = prepared.decoded; firstPostings = prepared.firstPostings;
          } else if (view.copiedMetadata) return "cancelled";
          else if (view.memory) raw = view.memory.chunks.get(memoryKey(family, index));
          else {
            const db = await this.open(); if (!db || !current()) return "storage-unavailable";
            if (manifest.chunks === 1) {
              const prefetched = await this.prefetchSingleFamilyChunk(db, view, family, manifest, current);
              raw = prefetched.raw; release = prefetched.release;
              prefetchedDecoded = prefetched.decoded; firstPostings = prefetched.firstPostings;
            } else raw = await this.transaction(db, [SOURCE_CHUNK_STORE], "readonly", view.head.sourceId,
              (transaction) => unknownValue(transaction.objectStore(SOURCE_CHUNK_STORE).get([view.head.sourceId, manifest.revision, family, index])));
          }
          if (!current()) return "cancelled";
          if (raw === undefined) return this.fail("missing-chunk", family);
          if (!validSourceChunk(raw) || raw.sourceId !== view.head.sourceId || raw.revision !== manifest.revision || raw.family !== family
            || raw.index !== index || raw.final !== (index === manifest.chunks - 1)) return this.fail("invalid-chunk", family);
          // Two string representations can coexist during JSON.parse; the encoded byte count alone
          // is not a safe bound for ASCII-heavy or oversized values.
          release ??= this.reserveDecode(raw.data.length * 4 + raw.bytes);
          if ((!prefetchedDecoded && encodedBytes(raw.data) !== raw.bytes)
            || await this.runtime.digest(raw.data, this.inventoryObserver?.validationTurn) !== raw.digest || !current()) {
            return !current() ? "cancelled" : this.fail("invalid-chunk", family);
          }
          const decoded: unknown = prefetchedDecoded ?? JSON.parse(raw.data);
          if (!Array.isArray(decoded) || decoded.length !== raw.records) return this.fail("invalid-chunk", family);
          const facts: StoredSourceFact[] = [];
          for (const record of decoded) { validator.accept(record); facts.push(record); }
          prefetchedDecoded = undefined;
          digest = await this.runtime.digest(digest + raw.digest, this.inventoryObserver?.validationTurn);
          if (!current()) return "cancelled";
          const capturedPostings: SourcePosting[][] = [];
          for (const batch of postingBatches(view.head.sourceId, manifest.revision, family, facts, postings)) {
            let stored: unknown[];
            if (view.memory) stored = batch.map((posting) => view.memory?.postings.get(memoryKey(family, posting.index)));
            else if (firstPostings) {
              stored = firstPostings;
              firstPostings = undefined;
            } else {
              if (view.copiedMetadata) return this.fail("invalid-posting", family);
              const db = await this.open(); if (!db || !current()) return "storage-unavailable";
              const first = batch[0], last = batch[batch.length - 1];
              // The primary key orders one immutable family by posting index. Keep the existing
              // byte/record-bounded batch and cap the result even when stored keys are malformed.
              const range = IDBKeyRange.bound([first.sourceId, first.revision, first.family, first.index],
                [last.sourceId, last.revision, last.family, last.index]);
              stored = await this.transaction(db, [SOURCE_POSTING_STORE], "readonly", view.head.sourceId, (transaction) =>
                requestValue<unknown[]>(transaction.objectStore(SOURCE_POSTING_STORE).getAll(range, batch.length)));
            }
            if (!current()) return "cancelled";
            if (stored.length !== batch.length) return this.fail("missing-posting", family);
            for (let i = 0; i < batch.length; i += 1) {
              if (stored[i] === undefined) return this.fail("missing-posting", family);
              const posting = stored[i];
              if (!validSourcePosting(posting) || !samePosting(posting, batch[i])) return this.fail("invalid-posting", family);
            }
            if (captureChunk) capturedPostings.push(batch);
            postings += batch.length;
            postingDigest = await this.runtime.digest(postingDigest + JSON.stringify(batch), this.inventoryObserver?.validationTurn);
            if (!current()) return "cancelled";
            this.reportCompletedWork(current);
          }
          records += raw.records; bytes += raw.bytes;
          if (!(await consume(facts)) || !current()) return "cancelled";
          captureChunk?.(raw, capturedPostings);
          this.reportCompletedWork(current);
        } finally { release?.(); }
        await this.runtime.yield(this.inventoryObserver?.validationTurn);
        if (!current()) return "cancelled";
      }
      validator.finish();
      return records === manifest.records && bytes === manifest.bytes && postings === manifest.postings
        && digest === manifest.digest && postingDigest === manifest.postingDigest ? "ready" : this.fail("invalid-chunk", family);
    } catch (error) { return this.fail(errorReason(error, "invalid-chunk"), family); }
  }
  /** Inspect only requested families. An invalid host family does not discard an intact parsed body. */
  async inspect(sourceId: string, families: readonly SourceFamily[] = SOURCE_FAMILIES, current: () => boolean = () => true): Promise<SourceInspection> {
    const pinned = await this.pin(sourceId, false, undefined, families.length > 0, current);
    if (!pinned.view) return { head: null, sequence: null, saved: false, expected: pinned.expected, reason: pinned.reason, families: {} };
    const view = pinned.view; const results: Partial<Record<SourceFamily, SourceReason>> = {};
    try {
      for (const family of families) {
        results[family] = await this.visitFamily(view, family, () => true, current);
        if (!current() || this.closed) break;
      }
      const reason = !current() || this.closed ? "cancelled" : Object.values(results).find((reason) => reason !== "ready") ?? "ready";
      if (reason !== "ready") this.knownHeads.delete(sourceId);
      else if (view.saved && view.sequence !== null && SOURCE_FAMILIES.every((family) => results[family] === "ready")) {
        this.rememberDurable({ ...view.head, sequence: view.sequence });
      }
      return { head: view.head, sequence: view.sequence, saved: view.saved, expected: view.expected, reason, families: results };
    } finally { await this.unpin(view); }
  }
  /** Stream a selected component through the same bounded canonical comparison as its fresh
   * producer. A caller can also decode the private parser input during this single visit. */
  private async storedFamilyDigest(reader: Pick<SelectedSourceReader, "visit">, family: SourceFamily, current: () => boolean,
    project?: (fact: StoredSourceFact) => StoredSourceFact | null, decoder?: SourceBodyDecoder): Promise<string> {
    this.countInventoryWork("familyComparisons");
    return this.familyContentDigest(family, /** Keep facts private until the complete family validates. */ async emit => {
      const reason = await reader.visit(family, /** Consume the reader's existing bounded batch. */ async records => {
        for (const record of records) {
          decoder?.accept(record);
          if (!await emit(project ? project(record) : record)) return false;
        }
        return current();
      });
      if (reason !== "ready") throw new SourceFactError(reason, family);
      return true;
    }, current);
  }

  /** One compact, complete JSON chunk can be the exact canonical comparison batch. Multiple
   * host entries may need order normalization, and a full batch has additional framing.
   * This is only a candidate until visitFamily authenticates the bytes and every posting. */
  private compactComparisonDigest(chunk?: PrefetchedSourceChunk): string | undefined {
    if (!chunk?.decoded || !validSourceChunk(chunk.raw) || !chunk.raw.final || chunk.raw.index !== 0
      || chunk.raw.bytes > SOURCE_CHUNK_TARGET_BYTES / 4 || chunk.raw.records >= SOURCE_MAX_BATCH_RECORDS) return;
    let hostEntry = false;
    for (const row of chunk.decoded) {
      if (row.kind !== "host-link") continue;
      if (hostEntry) return;
      hostEntry = true;
    }
    return JSON.stringify(chunk.decoded) === chunk.raw.data ? chunk.raw.digest : undefined;
  }

  /** Try the common unchanged case during a global resolver audit. No application consumer
   * observes a component between visits. Immutable revision leases therefore permit one pin,
   * a serial private read and an exact selection check at release. The consumer must confirm
   * the selection again after crossing the asynchronous handoff to host acquisition. */
  async verifiedInventoryBody(expected: SourceInspection, compareIntrinsic: boolean,
    producers: (body: ParsedBodyMetadata) => Readonly<Record<SourceFamily, SourceFamilyProducer>>,
    current: () => boolean): Promise<{body: ParsedBodyMetadata; confirm: () => Promise<boolean>} | null> {
    const head = expected.head;
    if (!expected.saved || expected.sequence === null || !head || head.state !== "complete"
      || head.bodyParserVersion !== SOURCE_BODY_PARSER_VERSION || head.compilerVersion !== SOURCE_FACT_COMPILER_VERSION) return null;
    const {sourceId, sourceRevision} = head;
    /** A local overlay always masks durable data, including one created during a storage await. */
    const valid = (): boolean => !this.closed && current() && !this.memory.has(sourceId)
      && !this.unsaved.has(sourceId) && !this.pendingDeletes.has(sourceId);
    const {view} = await this.pin(sourceId, false, undefined, true, valid, "inventory");
    if (!view) return null;
    let body: ParsedBodyMetadata;
    try {
      if (!valid() || !view.saved || view.sequence !== expected.sequence || view.head.sourceRevision !== sourceRevision) return null;
      view.releaseSelection = {expected: {kind: "head", revision: sourceRevision, sequence: expected.sequence}, reason: "read-error"};
      const reader: Pick<SelectedSourceReader, "visit"> = {
        /** No nested reads or retained callbacks. The original lease protects all four components. */
        visit: (family, consume) => this.visitFamily(view, family, consume, valid),
      };
      const decoder = new SourceBodyDecoder();
      const stored: Partial<Record<SourceFamily, string>> = {};
      // On larger owners only metadata can be prepared. Consume that reservation first.
      // The URL producer would only echo the authenticated decoder output. It has no host inputs.
      for (const family of ["metadata", "values", "body-urls", "resolution"] as const) {
        if (!valid()) return null;
        const compare = family === "resolution" || compareIntrinsic && family !== "body-urls";
        const digest = compare ? this.compactComparisonDigest(view.prepared?.[family]) : undefined;
        if (compare && digest === undefined) {
          stored[family] = await this.storedFamilyDigest(reader, family, valid, undefined, family === "values" ? decoder : undefined);
        } else {
          const reason = await reader.visit(family, /** Decode only the parser's lexical rows. */ rows => {
            if (family === "values" || family === "body-urls") for (const row of rows) decoder.accept(row);
            return valid();
          });
          if (reason !== "ready") return null;
          if (digest !== undefined) {
            this.countInventoryWork("familyComparisons");
            stored[family] = digest;
          }
        }
      }
      if (!valid()) return null;
      body = decoder.finish();
      const fresh = producers(body);
      for (const family of SOURCE_FAMILIES) {
        if (stored[family] !== undefined && stored[family] !== await this.familyContentDigest(family, fresh[family], valid)) return null;
      }
    } catch { return null; }
    finally { await this.unpin(view); }
    if (!valid() || view.releaseSelection?.reason !== "ready") return null;
    /** A competing activation must select and decode its own body, even at the same physical stat. */
    const confirm = async (): Promise<boolean> => {
      if (!valid()) return false;
      const latest = await this.inspect(sourceId, [], valid);
      return valid() && latest.saved && latest.reason === "ready" && latest.sequence === expected.sequence
        && latest.head?.sourceRevision === sourceRevision;
    };
    return {body, confirm};
  }

  /**
   * Compare current host output with an exact selected family without writing a new source revision.
   * Stored chunks/postings and fresh frames are validated; deterministic byte/record-bounded digest
   * batches ignore storage chunk boundaries and cooperative null steps. Only the order of targets
   * in the same native count map inside a batch is immaterial. An optional projection applies
   * only to authenticated stored records and can omit rows by returning null. The caller supplies
   * explicitly projected fresh records.
   * The selected head is fenced before and after production, so equality never authenticates a
   * superseded or cancelled source.
   */
  async matchesFamily(sourceId: string, family: SourceFamily, expected: SourceInspection,
    producer: SourceFamilyProducer, current: () => boolean, project?: (fact: StoredSourceFact) => StoredSourceFact | null): Promise<SelectedSourceResult<boolean>> {
    return this.readSelected(sourceId, stamp => expected.saved && stamp.saved
      && stamp.sequence === expected.sequence && stamp.head.sourceRevision === expected.head?.sourceRevision
      ? "ready" : "superseded", async reader => {
      const stored = await this.storedFamilyDigest(reader, family, current, project);
      const fresh = await this.familyContentDigest(family, producer, current);
      return stored === fresh;
    }, current);
  }

  /** Hash canonical records in bounded batches, releasing every transient reservation on failure. */
  private async familyContentDigest(family: SourceFamily, producer: SourceFamilyProducer, current: () => boolean): Promise<string> {
    const validator: SourceFrameValidator = new SourceFrameValidator(family);
    let encoded: string[] = [], bytes = 2, digest = "", lastYield = this.runtime.now();
    let releases: (() => void)[] = [];
    let hostState: "resolved" | "unresolved" | undefined, hostStart = 0;
    /** Match the map semantics of the host observation and graph fingerprint on both old and
     * new inputs. Sort only private encoded rows, keeping exact counts, multiplicity, state,
     * and all reference, literal and Date positions. Reordering across a budget boundary can
     * still cause a conservative refresh. Never buffer a whole owner to avoid that refresh. */
    const finishHostMap = (): void => {
      if (hostState && encoded.length > hostStart + 1) encoded.push(...encoded.splice(hostStart).sort());
      hostState = undefined;
    };
    /** Hash one private batch; asynchronous hashing never expands the retained byte allowance. */
    const flush = async (): Promise<boolean> => {
      if (!current() || this.closed) return false;
      finishHostMap();
      const completedRecords = encoded.length;
      digest = await this.runtime.digest(digest + `[${encoded.join(",")}]`, this.inventoryObserver?.validationTurn);
      if (completedRecords) this.reportCompletedWork(current);
      for (const release of releases) release();
      releases = []; encoded = []; bytes = 2;
      return current() && !this.closed;
    };
    try {
      const accepted = await producer(async fact => {
        if (!current() || this.closed) return false;
        if (fact !== null) {
          validator.accept(fact);
          const text = JSON.stringify(fact), size = encodedBytes(text) + 1;
          if (size + 2 > SOURCE_MAX_RECORD_BYTES) throw new SourceFactError("decode-budget", family);
          if (encoded.length && (bytes + size > SOURCE_CHUNK_TARGET_BYTES || encoded.length >= SOURCE_MAX_BATCH_RECORDS)
            && !(await flush())) return false;
          const state = fact.kind === "host-link" ? fact.state : undefined;
          if (state !== hostState) {
            finishHostMap();
            hostState = state;
            hostStart = encoded.length;
          }
          releases.push(this.reserveDecode(text.length * 4 + size));
          encoded.push(text); bytes += size;
          if ((bytes >= SOURCE_CHUNK_TARGET_BYTES || encoded.length >= SOURCE_MAX_BATCH_RECORDS) && !(await flush())) return false;
        }
        if (this.runtime.now() - lastYield >= 8) {
          if (fact !== null) this.reportCompletedWork(current);
          await this.runtime.yield(this.inventoryObserver?.validationTurn); lastYield = this.runtime.now();
        }
        return current() && !this.closed;
      });
      if (!accepted || !current() || this.closed) throw new SourceFactError("cancelled", family);
      validator.finish();
      if (!(await flush())) throw new SourceFactError("cancelled", family);
      return digest;
    } finally { for (const release of releases) release(); }
  }
  /** Capture a fresh disk CAS expectation; only a new host-fenced acquisition may adopt this. */
  async catalogExpectation(sourceId: string): Promise<SourceHeadExpectation> {
    const db = await this.open();
    if (!db) return { kind: "unavailable" };
    try {
      const raw = await this.transaction(db, [SOURCE_HEAD_STORE], "readonly", sourceId,
        (transaction) => unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId)));
      return expectation(raw);
    } catch { return { kind: "unavailable" }; }
  }
  /**
   * Replay one family under a reader pin; callers consume privately until the final result is ready.
   * Small current-grammar metadata shares its first protected fetch with selection; all other
   * families, multi-chunk owners, legacy grammar and memory facts retain their ordinary read path.
   * An optional expected head correlates an earlier observation without reusing its authority;
   * an initial mismatch delivers no facts. Consumer records stay private until the final matching
   * retirement and post-await local/caller fences succeed; no new selection transaction is needed.
   */
  async visit(sourceId: string, family: SourceFamily, consume: (records: readonly StoredSourceFact[]) => Promise<boolean> | boolean,
    current: () => boolean = () => true, expected?: SourceHeadExpectation): Promise<SourceReason> {
    const pinned = await this.pin(sourceId, false, undefined, true, current, family === "metadata");
    if (!pinned.view) return pinned.reason;
    let reason: SourceReason;
    try {
      if (expected && (!pinned.view.saved || !expectedHeadMatches(expected,
        { ...pinned.view.head, sequence: pinned.view.sequence }))) return "superseded";
      if (expected) pinned.view.releaseSelection = { expected, reason: "read-error" };
      reason = await this.visitFamily(pinned.view, family, consume, current);
    }
    finally { await this.unpin(pinned.view); }
    if (!expected || reason !== "ready") return reason;
    if (this.closed || !current()) return "cancelled";
    if (this.memory.has(sourceId) || this.unsaved.has(sourceId) || this.pendingDeletes.has(sourceId)) return "superseded";
    return pinned.view.releaseSelection?.reason ?? "read-error";
  }
  /**
   * Copy a small current-grammar metadata family and its complete bounded posting page atomically
   * with the exact expected head. Copied bytes need no persistent cleanup lease: validation never
   * reads storage again except for its closing head/sequence fence. Consumers retain facts privately
   * until ready. Null requests the ordinary leased path for legacy, dense or local-overlay owners.
   */
  async visitCopiedMetadata(sourceId: string, expected: SourceHeadExpectation,
    consume: (records: readonly StoredSourceFact[]) => Promise<boolean> | boolean,
    current: () => boolean): Promise<SourceReason | null> {
    if (this.closed || !current()) return "cancelled";
    if (expected.kind !== "head" || this.memory.has(sourceId) || this.unsaved.has(sourceId) || this.pendingDeletes.has(sourceId)) return null;
    const db = await this.open();
    if (!db) return this.storage.unavailableReason?.() ?? "storage-unavailable";
    let view: SourceView | undefined;
    try {
      const selected = await this.transaction(db, [SOURCE_HEAD_STORE, SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE], "readonly", sourceId,
        async transaction => {
          const raw = await unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId));
          if (!expectedHeadMatches(expected, raw)) return "superseded" as const;
          const head = decodeSourceHead(raw);
          if (!head || head.sourceId !== sourceId || sourceHeadReason(raw) !== "ready") return "invalid-head" as const;
          const metadata = head.families.metadata;
          if (!metadata || legacyPrimaryGrammarCandidate(head) || metadata.chunks !== 1 || metadata.bytes > SOURCE_CHUNK_TARGET_BYTES
            || metadata.records > SOURCE_MAX_BATCH_RECORDS) return null;
          view = { head, sequence: head.sequence, saved: true, expected, leases: [], copiedMetadata: true };
          this.readers.add(view);
          const chunk = await this.readSingleFamilyChunk(transaction, view, "metadata", metadata,
            /** Native close and caller cancellation retire a copied selection before delivery. */ () => !this.closed && current(), true, true);
          view.prepared = { metadata: chunk };
          return chunk.complete ? "ready" as const : null;
        });
      if (this.closed || !current()) return "cancelled";
      if (selected !== "ready" || !view) return selected;
      if (this.memory.has(sourceId) || this.unsaved.has(sourceId) || this.pendingDeletes.has(sourceId)) return "superseded";
      const reason = await this.visitFamily(view, "metadata", consume, current);
      if (reason !== "ready") return reason;
      return await this.selectionReason({ head: view.head, sequence: view.sequence, saved: true }, current);
    } catch (error) { return this.fail(errorReason(error, "read-error"), "metadata"); }
    finally { if (view) void this.releaseLeases(view); }
  }
  /**
   * Restore immutable parser inputs without reading note text or reparsing Markdown. An optional
   * consumer receives the exact validated body-family selection; reuse requires a later identical
   * durable head/sequence, not just matching physical statistics. It never grants resolution validity.
   * Current-alias callers reject old URL-bearing grammar; URL-free parser2 bodies retain exact input parity.
   */
  async readBody(sourceId: string, matches: (physical: SourcePhysical) => boolean, current: () => boolean = () => true,
    includeTombstone = false, settleRetirement = false,
    validated?: (body: ParsedBodyMetadata, selection: SourceInspection) => void, requireCurrentParser = false): Promise<ParsedBodyMetadata | null> {
    // A rename burst can queue this owner's retained tombstone behind another deletion. Its
    // temporary unsaved mask is not a body miss. Finish that authorized retirement before reading
    // the retained immutable families; ordinary readers still cannot inspect a masked disk head.
    if (includeTombstone && settleRetirement && this.pendingDeletes.get(sourceId)?.retain) {
      if (this.deleteTask) await this.deleteTask;
      if (this.closed || !current()) return null;
      const pending = this.pendingDeletes.get(sourceId);
      if (pending?.retain) await this.tombstone(sourceId, pending.current, true, pending.ready);
      if (this.closed || !current()) return null;
    }
    const pinned = await this.pin(sourceId, includeTombstone, undefined, true, current);
    if (!pinned.view) return null;
    const view = pinned.view; const decoder = new SourceBodyDecoder();
    try {
      if (!matches(view.head.physical) || !current()) return null;
      if (view.head.compilerVersion !== SOURCE_FACT_COMPILER_VERSION) return null;
      // Retirement enumeration accepts older headers, not their parser inputs. Only the explicitly
      // supported primary grammar, including URL-free parser5 input, may feed a retained body.
      if (view.head.bodyParserVersion !== SOURCE_BODY_PARSER_VERSION && view.head.bodyParserVersion !== 2
        && view.head.bodyParserVersion !== 3 && !legacyPrimaryGrammarCandidate(view.head)) return null;
      if (requireCurrentParser && view.head.bodyParserVersion !== SOURCE_BODY_PARSER_VERSION
        && (view.head.families["body-urls"]?.records ?? 0) > 0) return null;
      for (const family of ["values", "body-urls"] as const) {
        const reason = await this.visitFamily(view, family, (records) => { for (const record of records) decoder.accept(record); return true; }, current);
        if (reason !== "ready") return null;
      }
      if (!matches(view.head.physical) || !current() || this.closed) return null;
      const body = decoder.finish();
      validated?.(body, { head: view.head, sequence: view.sequence, saved: view.saved, expected: view.expected,
        reason: "ready", families: { values: "ready", "body-urls": "ready" } });
      return body;
    } catch (error) { this.fail(errorReason(error, "invalid-frame"), "values"); return null; }
    finally { await this.unpin(view); }
  }
  /** Schedule a replacement with a latest-writer fence and a bounded, replaceable pending slot. */
  replace(input: SourceReplacement, current: () => boolean = () => true): Promise<SourceWriteResult> {
    if (this.closed || !current()) return Promise.resolve(this.result("cancelled", "cancelled"));
    if (!input.sourceId || !validSourcePhysical(input.physical)) return Promise.resolve(this.result("rejected", "invalid-head"));
    if (input.aliasUpgradeFrom && (!this.validAliasUpgrade(input) || this.pendingDeletes.has(input.sourceId)
      || this.unsaved.has(input.sourceId) || this.memory.has(input.sourceId))) return Promise.resolve(this.result("rejected", "dependency-invalid"));
    this.pendingDeletes.delete(input.sourceId);
    const ticket = ++this.ticket;
    const existing = this.lanes.get(input.sourceId);
    if (!existing && this.lanes.size >= MAX_WRITERS) return Promise.resolve(this.result("rejected", "backpressure"));
    if (existing) {
      existing.ticket = ticket;
      existing.pending?.resolve(this.result("superseded", "superseded"));
      // Abort storage work as well as fencing continuations, including an in-flight head put.
      for (const [transaction, owner] of this.transactions) if (owner === input.sourceId) {
        this.cancelledTransactions.add(transaction);
        try { transaction.abort(); } catch { /* committed */ }
      }
      return new Promise((resolve) => { existing.pending = { start: () => this.write(input, () => current() && existing.ticket === ticket), resolve }; });
    }
    const lane: SourceWriteLane = { ticket, active: Promise.resolve(this.result("cancelled", "cancelled")) };
    this.lanes.set(input.sourceId, lane);
    lane.active = this.write(input, () => current() && lane.ticket === ticket);
    void this.drainLane(input.sourceId, lane);
    return lane.active;
  }
  /** Release a lane or run only its latest waiting replacement; older pending producers never run. */
  private async drainLane(sourceId: string, lane: SourceWriteLane): Promise<void> {
    await lane.active;
    while (lane.pending && !this.closed) {
      const pending = lane.pending; lane.pending = undefined;
      lane.active = pending.start();
      pending.resolve(await lane.active);
    }
    if (this.lanes.get(sourceId) === lane) this.lanes.delete(sourceId);
  }
  /** Add one bounded batch of immutable chunks and postings in one transaction. */
  private async stageChunks(db: IDBDatabase, entries: readonly StagedSourceChunk[], current: () => boolean): Promise<void> {
    if (!current() || this.closed) throw new SourceFactError("cancelled");
    const sourceId = entries[0]?.chunk.sourceId;
    if (!sourceId || entries.some((entry) => entry.chunk.sourceId !== sourceId)) throw new SourceFactError("invalid-chunk");
    await this.transaction(db, [SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE], "readwrite", sourceId, (transaction) => {
      if (!current()) throw new SourceFactError("cancelled");
      const chunkStore = transaction.objectStore(SOURCE_CHUNK_STORE);
      const postingStore = transaction.objectStore(SOURCE_POSTING_STORE);
      for (const entry of entries) {
        chunkStore.add(entry.chunk);
        for (const batch of entry.batches) for (const posting of batch) postingStore.add(posting);
      }
    });
    if (!current()) throw new SourceFactError("cancelled");
    this.reportCompletedWork(current);
  }
  /** A same-revision zero-progress journal is a durable marker for privately staged, not-yet-selected rows. */
  private isLocalDependencyStaging(repair: SourceLocalDependencyRepair): boolean {
    return repair.fromRevision !== null && repair.fromRevision === repair.toRevision
      && repair.fromRecords === repair.toRecords && repair.fromIndex === 0 && repair.toIndex === 0;
  }
  /**
   * Cleanup claims a staging marker before deleting any row. fromIndex === fromRecords is the
   * private reclaim sentinel; toIndex is the durable next-row cursor. Selected count repairs never
   * have the same non-null revision on both sides, so the encoding cannot alias public authority.
   */
  private isLocalDependencyReclaim(repair: SourceLocalDependencyRepair): boolean {
    return repair.fromRevision !== null && repair.fromRevision === repair.toRevision
      && repair.fromRecords > 0 && repair.fromRecords === repair.toRecords
      && repair.fromIndex === repair.fromRecords && repair.toIndex <= repair.toRecords;
  }
  /** Private staging/reclaim markers do not consume the selected-repair pending counter. */
  private isLocalDependencyPrivateRepair(repair: SourceLocalDependencyRepair): boolean {
    return this.isLocalDependencyStaging(repair) || this.isLocalDependencyReclaim(repair);
  }

  /**
   * Reclaim crash/cancellation staging in bounded pages. The first cleanup transaction converts the
   * staging marker to a durable reclaim marker before deleting rows, which fences concurrent stagers
   * on other connections. A process crash during cleanup resumes from the marker's toIndex exactly.
   */
  private async cleanupStagedLocalDependencies(db: IDBDatabase, sourceId: string, current: () => boolean): Promise<SourceReason> {
    try {
      if (this.localStaging.has(sourceId)) return "dependency-pending";
      while (current() && !this.closed) {
        const page = await this.transaction(db, [SOURCE_LOCAL_DEPENDENCY_STORE, SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE],
          "readwrite", sourceId, async (transaction) => {
            const repairs = transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE);
            const rawRepair = await unknownValue(repairs.get(sourceId));
            if (rawRepair === undefined) return { done: true };
            if (!validSourceLocalDependencyRepair(rawRepair) || rawRepair.sourceId !== sourceId) throw new SourceFactError("dependency-invalid");
            if (!this.isLocalDependencyPrivateRepair(rawRepair) || rawRepair.fromRevision === null) {
              throw new SourceFactError("dependency-pending");
            }
            const rawOwner = await unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(sourceId));
            if (rawOwner !== undefined && !validSourceLocalDependencyOwner(rawOwner)) throw new SourceFactError("dependency-invalid");
            const revision = rawRepair.fromRevision;
            if (validSourceLocalDependencyOwner(rawOwner) && rawOwner.sourceRevision === revision) {
              throw new SourceFactError("dependency-pending");
            }
            let repair = rawRepair;
            if (this.isLocalDependencyStaging(repair)) {
              repair = { ...repair, fromIndex: repair.fromRecords };
              repairs.put(repair);
            }
            if (!this.isLocalDependencyReclaim(repair)) throw new SourceFactError("dependency-invalid");
            const rows = transaction.objectStore(SOURCE_LOCAL_DEPENDENCY_STORE);
            const end = Math.min(repair.toRecords, repair.toIndex + SOURCE_MAX_BATCH_RECORDS);
            for (let index = repair.toIndex; index < end; index += 1) {
              const rawRow = await unknownValue(rows.get([sourceId, revision, index]));
              if (!validSourceLocalDependencyRow(rawRow) || rawRow.sourceId !== sourceId
                || rawRow.sourceRevision !== revision || rawRow.index !== index) throw new SourceFactError("dependency-invalid");
              rows.delete([sourceId, revision, index]);
            }
            if (end === repair.toRecords) { repairs.delete(sourceId); return { done: true }; }
            repairs.put({ ...repair, toIndex: end } satisfies SourceLocalDependencyRepair);
            return { done: false };
          });
        this.runtime.localDependencyCheckpoint?.("after-local-reclaim-page");
        if (page.done) return "ready";
        await this.runtime.yield();
      }
      return "cancelled";
    } catch (error) { return errorReason(error, "dependency-invalid"); }
  }

  /** Resume either a selected count repair or reclaim an abandoned private staging marker. */
  private async settleLocalDependencyWork(db: IDBDatabase, sourceId: string, current: () => boolean): Promise<SourceReason> {
    const selected = await this.localDependencySelection(db, sourceId, current);
    if (!selected.repair) return "ready";
    return this.isLocalDependencyPrivateRepair(selected.repair)
      ? this.cleanupStagedLocalDependencies(db, sourceId, current)
      : this.repairLocalDependencies(db, sourceId, current);
  }

  /**
   * Read the selected local owner/journal without scanning rows. Dependency verification may also
   * select a valid complete disk head in this same transaction; it grants no family-read lease and
   * the caller must still reject memory/unsaved/deletion overlays after the await.
   */
  private async localDependencySelection(db: IDBDatabase, sourceId: string, current: () => boolean, includeHead = false): Promise<LocalDependencySelection> {
    if (!current() || this.closed) throw new SourceFactError("cancelled");
    return this.transaction(db, [SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE, META_STORE,
      ...(includeHead ? [SOURCE_HEAD_STORE] : [])], "readonly", sourceId, async (transaction) => {
      const [rawState, rawOwner, rawRepair, rawHead] = await Promise.all([
        unknownValue(transaction.objectStore(META_STORE).get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY)),
        unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(sourceId)),
        unknownValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).get(sourceId)),
        includeHead ? unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId)) : undefined,
      ]);
      const state = rawState === undefined ? sourceLocalDependencyState() : validSourceLocalDependencyState(rawState) ? rawState : null;
      if (!state) throw new SourceFactError("dependency-invalid");
      const owner = rawOwner === undefined ? null : validSourceLocalDependencyOwner(rawOwner) && rawOwner.sourceId === sourceId ? rawOwner : null;
      if (rawOwner !== undefined && !owner) throw new SourceFactError("dependency-invalid");
      const repair = rawRepair === undefined ? null : validSourceLocalDependencyRepair(rawRepair) && rawRepair.sourceId === sourceId ? rawRepair : null;
      if (rawRepair !== undefined && !repair) throw new SourceFactError("dependency-invalid");
      // Pending is global across sources. A local journal requires at least one pending slot; the
      // inverse is not true because another source may own the remaining journal.
      if (repair !== null && !this.isLocalDependencyPrivateRepair(repair) && state.pending === 0) throw new SourceFactError("dependency-invalid");
      const head = includeHead && sourceHeadReason(rawHead) === "ready" ? decodeSourceHead(rawHead) : null;
      let primaryFenceClear = false;
      if (repair && this.isLocalDependencyPrivateRepair(repair)) {
        const [primaryState, primaryDirty] = await Promise.all([
          unknownValue(transaction.objectStore(META_STORE).get(SOURCE_DEPENDENCY_STATE_KEY)),
          unknownValue(transaction.objectStore(META_STORE).get(`source-dependency-dirty:${JSON.stringify(sourceId)}`)),
        ]);
        primaryFenceClear = validSourceDependencyState(primaryState) && primaryState.dirty === 0 && primaryDirty === undefined;
      }
      return { state, owner, repair, head: head?.sourceId === sourceId && head.state === "complete" ? head : null, primaryFenceClear };
    });
  }

  /**
   * Authenticate a matching candidate only after new staging has finished. Recompute the old
   * commitment with the old rows' own revision/ordinal byte boundaries; equal stored/new digests
   * alone cannot hide missing rows or invalid ledgers. Hashing and cooperative yields occur outside
   * IndexedDB transactions. A failed equality proof falls back to normal selected-count repair.
   */
  private async authenticateLocalCountReuse(db: IDBDatabase, reuse: LocalDependencyCountReuse,
    current: () => boolean): Promise<void> {
    let digest = "0".repeat(64);
    while (reuse.valid && reuse.verified < reuse.owner.records) {
      if (!current() || this.closed) throw new SourceFactError("cancelled");
      const page = await this.authenticateLocalCountReusePage(db, reuse, current);
      if (page === null) return;
      digest = await this.runtime.digest(digest + JSON.stringify(page));
      if (!current() || this.closed) throw new SourceFactError("cancelled");
      if (reuse.verified < reuse.owner.records) await this.runtime.yield();
    }
    if (digest !== reuse.owner.digest) reuse.valid = false;
  }

  /**
   * Read/authenticate one original old-revision page, retaining at most 256 rows and the established
   * byte-bounded page. A single over-byte-boundary lookahead is reread on the next transaction rather
   * than retained. Each source-distinct key's complete occurrence range is counted only in its first
   * authenticated page, preserving duplicate-underflow checks without a whole-source key set.
   */
  private async authenticateLocalCountReusePage(db: IDBDatabase, reuse: LocalDependencyCountReuse,
    current: () => boolean): Promise<readonly string[] | null> {
    const { head, owner } = reuse;
    return this.transaction(db, [SOURCE_HEAD_STORE, SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_KEY_STORE,
      SOURCE_LOCAL_DEPENDENCY_STORE, META_STORE], "readonly", head.sourceId,
      /** Validate the exact predecessor and ledger fence before advancing this bounded proof prefix. */
      async (transaction) => {
        const [rawHead, rawOwner, rawState] = await Promise.all([
          unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(head.sourceId)),
          unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(head.sourceId)),
          unknownValue(transaction.objectStore(META_STORE).get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY)),
        ]);
        if (!current() || this.closed) throw new SourceFactError("cancelled");
        if (JSON.stringify(rawHead) !== JSON.stringify(head) || JSON.stringify(rawOwner) !== JSON.stringify(owner)
          || !validSourceLocalDependencyState(rawState) || rawState.version !== SOURCE_LOCAL_STATE_VERSION
          || !rawState.complete || rawState.pending !== 0 || rawState.revision !== reuse.revision) {
          reuse.valid = false; return null;
        }
        const store = transaction.objectStore(SOURCE_LOCAL_DEPENDENCY_STORE), keys = transaction.objectStore(SOURCE_LOCAL_KEY_STORE);
        const rows: SourceLocalDependencyRow[] = []; let bytes = 0;
        for (let index = reuse.verified; index < owner.records && rows.length < SOURCE_MAX_BATCH_RECORDS; index++) {
          const row = await unknownValue(store.get([head.sourceId, head.sourceRevision, index]));
          if (!validSourceLocalDependencyRow(row) || row.sourceId !== head.sourceId || row.sourceRevision !== head.sourceRevision
            || row.index !== index) { reuse.valid = false; return null; }
          const rowBytes = encodedBytes(JSON.stringify(row)) + 1;
          if (rowBytes > SOURCE_MAX_RECORD_BYTES) { reuse.valid = false; return null; }
          // These are write()'s original row-size/page rules, including the OLD revision string.
          if (rows.length && bytes + rowBytes > SOURCE_CHUNK_TARGET_BYTES) break;
          rows.push(row); bytes += rowBytes;
          if (bytes >= SOURCE_CHUNK_TARGET_BYTES) break;
        }
        if (!rows.length) { reuse.valid = false; return null; }
        const pageKeys = new Map<string, number>();
        for (const row of rows) if (!pageKeys.has(row.key)) pageKeys.set(row.key, row.index);
        for (const [key, firstIndex] of pageKeys) {
          const range = IDBKeyRange.bound([key, head.sourceId, head.sourceRevision], [key, head.sourceId, head.sourceRevision, []], false, true);
          const first = await requestValue(store.index(SOURCE_LOCAL_LOOKUP_INDEX).getKey(range));
          if (!Array.isArray(first) || first.length !== 3 || first[0] !== head.sourceId || first[1] !== head.sourceRevision
            || !sourceCount(first[2]) || first[2] > firstIndex) { reuse.valid = false; return null; }
          // The exact earlier prefix checked this key already. Full count ranges across keys are
          // disjoint, preventing repeated-key backend range enumeration from becoming quadratic.
          if (first[2] < reuse.verified) continue;
          const [ledger, occurrences] = await Promise.all([
            unknownValue(keys.get(key)), requestValue(store.index(SOURCE_LOCAL_LOOKUP_INDEX).count(range)),
          ]);
          if (!validSourceLocalDependencyKeyState(ledger) || ledger.key !== key || occurrences === 0 || ledger.count < occurrences) {
            reuse.valid = false; return null;
          }
        }
        if (!current() || this.closed) throw new SourceFactError("cancelled");
        reuse.verified += rows.length;
        return rows.map(/** Hash only the ordered keys, matching the existing persisted commitment. */row => row.key);
      });
  }

  /** Stage one bounded contiguous page of immutable source-local dependency rows. */
  private async stageLocalDependencies(db: IDBDatabase, rows: readonly SourceLocalDependencyRow[], current: () => boolean): Promise<void> {
    if (!current() || this.closed) throw new SourceFactError("cancelled");
    if (!rows.length) return;
    const sourceId = rows[0].sourceId, revision = rows[0].sourceRevision, first = rows[0].index;
    if (rows.length > SOURCE_MAX_BATCH_RECORDS || rows.some((row, offset) => row.sourceId !== sourceId || row.sourceRevision !== revision
      || row.index !== first + offset || !validSourceLocalDependencyRow(row))) throw new SourceFactError("dependency-invalid");
    await this.transaction(db, [SOURCE_LOCAL_DEPENDENCY_STORE, SOURCE_LOCAL_REPAIR_STORE], "readwrite", sourceId,
      /** Check marker ownership before committing this bounded immutable page. */
      async (transaction) => {
        if (!current()) throw new SourceFactError("cancelled");
        const store = transaction.objectStore(SOURCE_LOCAL_DEPENDENCY_STORE), repairs = transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE);
        const rawMarker = await unknownValue(repairs.get(sourceId));
        if (rawMarker !== undefined) {
          if (!validSourceLocalDependencyRepair(rawMarker) || !this.isLocalDependencyStaging(rawMarker)
            || rawMarker.sourceId !== sourceId || rawMarker.fromRevision !== revision || rawMarker.fromRecords !== first) {
            throw new SourceFactError("dependency-pending");
          }
        } else if (first !== 0) throw new SourceFactError("dependency-invalid");
        for (const row of rows) store.put(row);
        const records = first + rows.length;
        repairs.put({ version: 1, sourceId, fromRevision: revision, fromRecords: records, fromIndex: 0,
          toRevision: revision, toRecords: records, toIndex: 0 } satisfies SourceLocalDependencyRepair);
      });
    this.runtime.localDependencyCheckpoint?.("after-local-staging-page");
    if (!current() || this.closed) throw new SourceFactError("cancelled");
    this.reportCompletedWork(current);
  }

  /**
   * Read a contiguous selected-repair prefix without bulk-fetching unchecked record payloads.
   * At most one cursor value is unchecked at a time. The caller shares the record/byte allowance
   * across old and new phases; only the first row of an otherwise empty page may exceed its target,
   * up to the existing single-record ceiling. A byte-boundary lookahead is discarded and reread on
   * the next transaction. Every requested ordinal must exist, including the final bounded ordinal.
   */
  private readLocalDependencyRepairRows(store: IDBObjectStore, sourceId: string, revision: string,
    first: number, records: number, limit: number, byteLimit: number, allowOversized: boolean,
    current: () => boolean): Promise<{ rows: SourceLocalDependencyRow[]; bytes: number }> {
    if (first >= records || limit <= 0) return Promise.resolve({ rows: [], bytes: 0 });
    const end = Math.min(records, first + limit);
    return new Promise(
      /** Keep cursor continuation inside the active transaction and retain only validated rows. */
      (resolve, reject) => {
        const selected: SourceLocalDependencyRow[] = []; let bytes = 0;
        const request = store.openCursor(IDBKeyRange.bound([sourceId, revision, first], [sourceId, revision, end - 1]));
        request.onerror = /** Preserve native read failure for the transaction owner's recovery policy. */
          () => reject(request.error ?? new SourceFactError("read-error"));
        request.onsuccess = /** Authenticate exact primary coordinates before retaining or advancing a row. */
          () => {
            try {
              if (!current() || this.closed) throw new SourceFactError("cancelled");
              const cursor = request.result, index = first + selected.length;
              if (!cursor) throw new SourceFactError("dependency-invalid");
              const row: unknown = cursor.value, key = cursor.primaryKey;
              if (!Array.isArray(key) || key.length !== 3 || key[0] !== sourceId || key[1] !== revision || key[2] !== index
                || !validSourceLocalDependencyRow(row) || row.sourceId !== sourceId || row.sourceRevision !== revision || row.index !== index) {
                throw new SourceFactError("dependency-invalid");
              }
              const rowBytes = encodedBytes(JSON.stringify(row)) + 1;
              if (rowBytes > SOURCE_MAX_RECORD_BYTES) throw new SourceFactError("dependency-invalid");
              if (bytes + rowBytes > byteLimit && (selected.length > 0 || !allowOversized)) {
                resolve({ rows: selected, bytes }); return;
              }
              selected.push(row); bytes += rowBytes;
              if (index + 1 === end || bytes >= byteLimit) resolve({ rows: selected, bytes });
              else cursor.continue();
            } catch (error) { reject(error instanceof Error ? error : new Error("Source dependency repair failed")); }
          };
      });
  }

  /**
   * Apply one selected-owner count journal in record/byte-bounded transactions. Head/owner selection
   * already committed atomically; while this journal exists closed-world lookup is pending, never
   * partial. Read each page-distinct ledger once, but replay every old decrement before every new
   * increment so an underflow or overflow cannot be hidden by a compensating final count. Ledger
   * reads, one final mutation per key, an exact old-prefix range deletion and cursor advancement share the original
   * readwrite transaction; a crash or independent writer therefore cannot lose/replay contributions.
   */
  private async repairLocalDependencies(db: IDBDatabase, sourceId: string, current: () => boolean,
    restart?: SourceLocalDependencyRepair): Promise<SourceReason> {
    try {
      while (current() && !this.closed) {
        const progress = await this.transaction(db, [SOURCE_LOCAL_DEPENDENCY_STORE, SOURCE_LOCAL_KEY_STORE, SOURCE_LOCAL_REPAIR_STORE, META_STORE],
          "readwrite", sourceId,
          /** Retain mutable counts only within this journal transaction's bounded authenticated prefix. */
          async (transaction) => {
            const meta = transaction.objectStore(META_STORE), repairs = transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE);
            const rawState = await unknownValue(meta.get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
            if (!validSourceLocalDependencyState(rawState)) throw new SourceFactError("dependency-invalid");
            const rawRepair = await unknownValue(repairs.get(sourceId));
            if (rawRepair === undefined) {
              if (rawState.pending === 0) return { complete: true, decremented: false, incremented: false };
              return { complete: true, decremented: false, incremented: false }; // Another source may own the remaining global pending journals.
            }
            if (!validSourceLocalDependencyRepair(rawRepair) || rawRepair.sourceId !== sourceId) throw new SourceFactError("dependency-invalid");
            if (this.isLocalDependencyPrivateRepair(rawRepair)) throw new SourceFactError("dependency-pending");
            // A narrowly selected restart may finish the same journal across batches but
            // must never adopt the next writer's ledger, even on a different connection.
            if (restart && (rawState.pending !== 1 || rawRepair.toRevision !== restart.toRevision
              || rawRepair.fromRevision !== restart.fromRevision || rawRepair.fromRecords !== restart.fromRecords
              || rawRepair.toRecords !== restart.toRecords)) throw new SourceFactError("superseded");
            // Private staging/reclaim encodings were handled above. A selected repair always moves
            // between different revisions; preloading equal revisions could otherwise hide the
            // missing-row failure previously exposed by deleting each old row before reading new.
            if (rawRepair.fromRevision !== null && rawRepair.fromRevision === rawRepair.toRevision) throw new SourceFactError("dependency-invalid");
            if (rawState.pending === 0) throw new SourceFactError("dependency-invalid");
            let repair = rawRepair;
            const rows = transaction.objectStore(SOURCE_LOCAL_DEPENDENCY_STORE), keys = transaction.objectStore(SOURCE_LOCAL_KEY_STORE);
            const old = repair.fromRevision === null ? { rows: [], bytes: 0 }
              : await this.readLocalDependencyRepairRows(rows, sourceId, repair.fromRevision, repair.fromIndex,
                repair.fromRecords, SOURCE_MAX_BATCH_RECORDS, SOURCE_CHUNK_TARGET_BYTES, true, current);
            repair = { ...repair, fromIndex: repair.fromIndex + old.rows.length };
            const next = repair.toRevision !== null && repair.fromIndex === repair.fromRecords
              && old.rows.length < SOURCE_MAX_BATCH_RECORDS && old.bytes < SOURCE_CHUNK_TARGET_BYTES
              ? await this.readLocalDependencyRepairRows(rows, sourceId, repair.toRevision, repair.toIndex,
                repair.toRecords, SOURCE_MAX_BATCH_RECORDS - old.rows.length, SOURCE_CHUNK_TARGET_BYTES - old.bytes,
                old.rows.length === 0, current) : { rows: [], bytes: 0 };
            repair = { ...repair, toIndex: repair.toIndex + next.rows.length };
            const counts = new Map<string, number>();
            for (const row of old.rows) counts.set(row.key, 0);
            for (const row of next.rows) counts.set(row.key, 0);
            await new Promise<void>(
              /** Stream ledger reads with one unchecked native result, rather than retaining a bulk corrupt payload. */
              (resolve, reject) => {
                const distinct = counts.keys();
                /** Validate and normalize one ledger before issuing the next request in this active transaction. */
                const read = (): void => {
                  try {
                    if (!current() || this.closed) throw new SourceFactError("cancelled");
                    const selected = distinct.next();
                    if (selected.done) { resolve(); return; }
                    const key = selected.value, request = keys.get(key);
                    request.onerror = /** Preserve genuine native read errors for the repository transaction owner. */
                      () => reject(request.error ?? new SourceFactError("read-error"));
                    request.onsuccess = /** Retain only the authenticated scalar; a malformed ledger stops further reads. */
                      () => {
                        const value: unknown = request.result;
                        if (value !== undefined && (!validSourceLocalDependencyKeyState(value) || value.key !== key)) {
                          reject(new SourceFactError("dependency-invalid")); return;
                        }
                        counts.set(key, value === undefined ? 0 : value.count);
                        read();
                      };
                  } catch (error) { reject(error instanceof Error ? error : new Error("Source dependency repair failed")); }
                };
                read();
              });
            if (!current() || this.closed) throw new SourceFactError("cancelled");
            for (const [entries, delta] of [[old.rows, -1], [next.rows, 1]] as const) {
              for (const row of entries) {
                const previous = counts.get(row.key)!;
                const count = previous + delta;
                if (!sourceCount(count) || delta < 0 && previous === 0) throw new SourceFactError("dependency-invalid");
                counts.set(row.key, count);
              }
            }
            for (const [key, count] of counts) {
              if (count === 0) keys.delete(key); else keys.put({ version: 1, key, count } satisfies SourceLocalDependencyKeyState);
            }
            if (old.rows.length) {
              // Every primary key in this exact numeric range was authenticated as the contiguous
              // old prefix. The same readwrite transaction excludes an intervening writer, so one
              // range request retires precisely those occurrences with their counts and cursor.
              const first = old.rows[0], last = old.rows[old.rows.length - 1];
              rows.delete(IDBKeyRange.bound([sourceId, first.sourceRevision, first.index], [sourceId, last.sourceRevision, last.index]));
            }
            const decremented = old.rows.length > 0, incremented = next.rows.length > 0;
            const complete = repair.fromIndex === repair.fromRecords && repair.toIndex === repair.toRecords;
            if (complete) {
              this.runtime.localDependencyCheckpoint?.("before-local-repair-retire");
              if (!current() || this.closed) throw new SourceFactError("cancelled");
              repairs.delete(sourceId);
              meta.put({ ...rawState, revision: rawState.revision + 1, pending: rawState.pending - 1 } satisfies SourceLocalDependencyState);
            } else repairs.put(repair);
            return { complete, decremented, incremented, retired: complete ? rawState.revision + 1 : undefined };
          });
        if (progress.retired && this.coordinateWindow?.window) {
          this.observeRangeWrite(db, progress.retired, {sourceId, sequence: 0, kind: "repair"});
        }
        if (progress.decremented) {
          this.runtime.localDependencyCheckpoint?.("after-local-old-count-batch");
          if (!current() || this.closed) return "cancelled";
        }
        if (progress.incremented) {
          this.runtime.localDependencyCheckpoint?.("after-local-new-count-batch");
          if (!current() || this.closed) return "cancelled";
        }
        if (progress.decremented || progress.incremented) this.reportCompletedWork(current);
        if (progress.complete) return "ready";
        await this.runtime.yield();
      }
      return "cancelled";
    } catch (error) { return errorReason(error, "dependency-invalid"); }
  }

  /** A verified folder wave may queue several tombstones behind the first writer.
   * Join only the already running deletion retry. Never start a flush or wait on a
   * future timer. The caller must still select a fresh closed dependency root. */
  async joinRestartRetirements(current: () => boolean): Promise<"joined" | false> {
    const retry = this.retryTask;
    if (!retry || this.closed || !current() || this.lanes.size || this.memory.size
      || !this.pendingDeletes.size && !this.deleteTask || this.pendingDeletes.size > SOURCE_MAX_BATCH_RECORDS
      || this.unsaved.size !== this.pendingDeletes.size) return false;
    for (const id of this.unsaved) if (!this.pendingDeletes.has(id)) return false;
    try {
      await retry;
      this.localDependencyAvailable(current);
      return "joined";
    } catch { return false; }
  }

  /**
   * Retry admission for a dependency-pending opening lookup. Join one already running
   * native replacement once, never a queue of future writes. Otherwise finish only a
   * single selected same-session journal on an already complete projection. All unknown,
   * private, multiple or masked owners stay with ordinary inventory recovery. Success
   * permits another lookup, never direct use of the observed counts.
   */
  async settleRestartDependency(epoch: string, known: (sourceId: string) => boolean,
    current: () => boolean): Promise<"joined" | "repaired" | false> {
    try {
      if (!current() || this.closed || !epoch || this.deleteTask || this.unsaved.size || this.pendingDeletes.size) return false;
      if (this.lanes.size) {
        const [entry] = this.lanes;
        if (this.lanes.size !== 1 || !entry || entry[1].pending || !known(entry[0])) return false;
        const result = await entry[1].active;
        this.localDependencyAvailable(current);
        return result.outcome === "activated" && result.live && known(entry[0]) && "joined";
      }
      const db = await this.open();
      if (!db || this.closed || !current()) return false;
      const keys = await this.transaction(db, [SOURCE_LOCAL_REPAIR_STORE], "readonly", "",
        /** Two keys disqualify the shortcut without scanning all outstanding repairs. */
        transaction => requestValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).getAllKeys(undefined, 2)));
      const sourceId = keys[0];
      if (keys.length !== 1 || typeof sourceId !== "string" || !known(sourceId)) return false;
      const {state, owner, head, repair} = await this.localDependencySelection(db, sourceId, current, true);
      this.localDependencyAvailable(current);
      if (!state.complete || state.pending !== 1 || !sourceLocalStateCoversProjection(state, true)
        || !repair || this.isLocalDependencyPrivateRepair(repair) || this.localStaging.has(sourceId)
        || !head || head.observation.epoch !== epoch || head.physical.path !== sourceId || legacyPrimaryGrammarCandidate(head)
        || !owner || owner.state !== "complete" || owner.version !== SOURCE_LOCAL_DEPENDENCY_VERSION
        || owner.sourceRevision !== head.sourceRevision || owner.sequence !== head.sequence
        || repair.toRevision !== owner.sourceRevision || repair.toRecords !== owner.records) return false;
      /** The writer, file or storage overlay may have changed between two bounded batches. */
      const valid = (): boolean => current() && known(sourceId) && !this.memory.has(sourceId)
        && !this.lanes.size && !this.deleteTask && !this.unsaved.size && !this.pendingDeletes.size;
      return await this.repairLocalDependencies(db, sourceId, valid, repair) === "ready" && valid() && "repaired";
    } catch { return false; }
  }

  /** A private inactive revision is reclaim work only under an exact already-closed selected count owner. */
  private canDeferPrivateRepair(sourceId: string, selected: Readonly<{ state: SourceLocalDependencyState;
    owner: SourceLocalDependencyOwner | null; repair: SourceLocalDependencyRepair | null; head: SourceHead | null; primaryFenceClear: boolean }>): boolean {
    const { state, owner, repair, head } = selected;
    return selected.primaryFenceClear && !!repair && this.isLocalDependencyPrivateRepair(repair) && state.complete && state.pending === 0
      && !!owner && owner.version === SOURCE_LOCAL_DEPENDENCY_VERSION && owner.state === "complete"
      && !!head && head.state === "complete" && head.sourceId === sourceId
      && owner.sourceId === sourceId && owner.sourceRevision === head.sourceRevision && owner.sequence === head.sequence
      && repair.sourceId === sourceId && repair.fromRevision !== owner.sourceRevision
      && !this.memory.has(sourceId) && !this.unsaved.has(sourceId) && !this.pendingDeletes.has(sourceId);
  }
  /** Repair selected count journals; exact inactive private reclaims do not gate already-closed primary counts. */
  private async repairAllLocalDependencies(db: IDBDatabase, current: () => boolean): Promise<Readonly<{
    reason: SourceReason; deferred?: Readonly<{ revision: number; sequence: number; count: number }> }>> {
    let after: string | null = null, deferred: { revision: number; sequence: number; count: number } | undefined;
    while (current() && !this.closed) {
      const selected = await this.transaction(db, [META_STORE, SOURCE_LOCAL_REPAIR_STORE], "readonly", "", async (transaction) => {
        const rawState = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
        const rawSequence = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
        if (!validSourceLocalDependencyState(rawState) || rawSequence !== undefined
          && (!sourceObject(rawSequence) || rawSequence.key !== SOURCE_SEQUENCE_KEY || !sourceCount(rawSequence.value) || Object.keys(rawSequence).length !== 2)) throw new SourceFactError("dependency-invalid");
        const keys = await requestValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).getAllKeys(after === null ? undefined : IDBKeyRange.lowerBound(after, true), 1));
        return { state: rawState, sequence: sourceObject(rawSequence) ? rawSequence.value as number : 0, sourceId: typeof keys[0] === "string" ? keys[0] : null };
      });
      if (deferred && (selected.state.revision !== deferred.revision || selected.sequence !== deferred.sequence)) return { reason: "superseded" };
      if (!selected.sourceId) return { reason: selected.state.pending === 0 ? "ready" : "dependency-invalid", ...(deferred ? { deferred } : {}) };
      const local = await this.localDependencySelection(db, selected.sourceId, current, true);
      if (!local.repair) return { reason: "superseded" };
      if (this.canDeferPrivateRepair(selected.sourceId, local)) {
        if (local.state.revision !== selected.state.revision) return { reason: "superseded" };
        deferred ??= { revision: selected.state.revision, sequence: selected.sequence, count: 0 };
        deferred.count += 1;
      } else {
        const repaired = this.isLocalDependencyPrivateRepair(local.repair)
          ? await this.cleanupStagedLocalDependencies(db, selected.sourceId, current)
          : await this.repairLocalDependencies(db, selected.sourceId, current);
        if (repaired !== "ready") return { reason: repaired };
      }
      after = selected.sourceId;
      await this.runtime.yield();
    }
    return { reason: "cancelled" };
  }

  /** Retain bounded identical encoded facts for storage-degraded operation, never a second graph. */
  private rememberMemory(source: MemorySource): void {
    this.sourcePostingEpoch++;
    const previous = this.memory.get(source.head.sourceId);
    if (previous) { this.memoryBytes -= previous.bytes; this.memory.delete(source.head.sourceId); }
    this.unsaved.add(source.head.sourceId);
    if (source.bytes > MAX_UNSAVED_BYTES) { this.diagnostics.lastReason = "memory-budget"; return; }
    while (this.memoryBytes + source.bytes > MAX_UNSAVED_BYTES && this.memory.size) {
      const entry = this.memory.entries().next();
      if (entry.done) break;
      const [sourceId, evicted] = entry.value;
      this.memoryBytes -= evicted.bytes; this.memory.delete(sourceId);
    }
    this.memory.set(source.head.sourceId, source); this.memoryBytes += source.bytes;
    this.scheduleRetry();
  }
  /** Release only the saved source's unsaved facts; failure in another source remains independent. */
  private forgetMemory(sourceId: string): void {
    this.sourcePostingEpoch++;
    const previous = this.memory.get(sourceId);
    if (previous) this.memoryBytes -= previous.bytes;
    this.memory.delete(sourceId); this.unsaved.delete(sourceId);
  }
  /** Compare authenticated primary URL records while projecting optional labels from both streams. */
  matchesPrimaryUrls(sourceId: string, expected: SourceInspection, producer: SourceFamilyProducer,
    current: () => boolean): Promise<SelectedSourceResult<boolean>> {
    return this.matchesFamily(sourceId, "body-urls", expected,
      /** Explicitly project the supplied fresh stream; matchesFamily projects only stored records. */
      async emit => producer(async fact => emit(fact === null ? null : this.primaryUrlFact(fact))),
      current, /** Preserve primary identity/line/label while ignoring optional stored aliases. */
      fact => this.primaryUrlFact(fact));
  }

  /** Search aliases never alter a URL's primary identity, original label or provenance line. */
  private primaryUrlFact(fact: StoredSourceFact): StoredSourceFact {
    if (fact.kind !== "body-url") throw new SourceFactError("invalid-frame", "body-urls");
    return { kind: "body-url", url: fact.url, ...(fact.label !== undefined ? { label: fact.label } : {}),
      ...(fact.line !== undefined ? { line: fact.line } : {}) };
  }
  /** Alias-only input cannot select a different physical/host/primary family or an unverified grammar. */
  private validAliasUpgrade(input: SourceReplacement): boolean {
    const selected = input.aliasUpgradeFrom, old = selected?.head;
    return !!selected?.saved && selected.sequence !== null && !!old && old.state === "complete"
      && old.bodyParserVersion === 2 && input.bodyParserVersion === SOURCE_BODY_PARSER_VERSION
      && sourceHeadReason({ ...old, sequence: selected.sequence }) === "ready" && old.sourceId === input.sourceId
      && input.expected.kind === "head" && input.expected.revision === old.sourceRevision && input.expected.sequence === selected.sequence
      && ["path", "identity", "mtime", "ctime", "size"].every(/** Require the same physical owner and freshness tuple. */
        key => input.physical[key as keyof SourcePhysical] === old.physical[key as keyof SourcePhysical])
      && input.observation.epoch === old.observation.epoch && input.observation.revision === old.observation.revision
      && input.observation.environment === old.observation.environment
      && (["values", "metadata", "resolution"] as const).every(/** Only exact authenticated non-URL manifests may be retained. */
        family => typeof input.families[family] !== "function"
        && JSON.stringify(input.families[family]) === JSON.stringify(old.families[family]))
      && typeof input.families["body-urls"] === "function";
  }
  /** Prepare bounded immutable families, validate them, and select the manifest with one short CAS. */
  private async write(input: SourceReplacement, current: () => boolean): Promise<SourceWriteResult> {
    const revision = this.runtime.uniqueId();
    let dependencyTicket: string | undefined;
    const families: Partial<Record<SourceFamily, SourceFamilyManifest>> = {};
    const chunks = new Map<string, SourceChunk>(); const postings = new Map<string, SourcePosting>();
    let staged: StagedSourceChunk[] = []; let stagedBytes = 0; let stagedRecords = 0;
    let memoryBytes = 0; let memoryComplete = true; let db: IDBDatabase | null = null; let retainedView: SourceView | null = null;
    let storageReason: SourceReason = "storage-unavailable";
    let localRows: SourceLocalDependencyRow[] = []; let localBytes = 0; let localRecords = 0; let localDigest = "0".repeat(64);
    let localSelected = false; let localReuse: LocalDependencyCountReuse | undefined;
    /** Preserve the fallback only within its explicit bound; live callers still own their parsed inputs. */
    const retain = (chunk: SourceChunk, batches: SourcePosting[][]): void => {
      if (!memoryComplete) return;
      memoryBytes += chunk.data.length * 2 + 256;
      for (const batch of batches) for (const posting of batch) memoryBytes += encodedBytes(JSON.stringify(posting)) * 2;
      if (memoryBytes > MAX_UNSAVED_BYTES) { memoryComplete = false; chunks.clear(); postings.clear(); return; }
      chunks.set(memoryKey(chunk.family, chunk.index), chunk);
      for (const batch of batches) for (const posting of batch) postings.set(memoryKey(posting.family, posting.index), posting);
    };
    /** Apply source-local storage backpressure at the same record/byte boundary as acquisition. */
    const stagePending = async (): Promise<boolean> => {
      if (!staged.length || !db) return current() && !this.closed;
      const entries = staged; staged = []; stagedBytes = 0; stagedRecords = 0;
      try {
        await this.stageChunks(db, entries, current);
        this.diagnostics.chunksWritten += entries.length;
        this.diagnostics.bytesWritten += entries.reduce((total, entry) => total + entry.chunk.bytes, 0);
      } catch (error) {
        if (!current() || this.closed) return false;
        storageReason = errorReason(error, "write-error"); db = null;
      }
      return current() && !this.closed;
    };
    /** Queue one already validated chunk, flushing before either bounded staging limit is crossed. */
    const queueStage = async (chunk: SourceChunk, batches: SourcePosting[][], force: boolean): Promise<boolean> => {
      if (!db) return current() && !this.closed;
      const bytes = chunk.bytes + batches.reduce((total, batch) => total + encodedBytes(JSON.stringify(batch)), 0);
      if (staged.length && (stagedBytes + bytes > SOURCE_CHUNK_TARGET_BYTES
        || stagedRecords + chunk.records > SOURCE_MAX_BATCH_RECORDS) && !(await stagePending())) return false;
      staged.push({ chunk, batches, bytes }); stagedBytes += bytes; stagedRecords += chunk.records;
      return !force && stagedBytes < SOURCE_CHUNK_TARGET_BYTES && stagedRecords < SOURCE_MAX_BATCH_RECORDS
        ? current() && !this.closed : stagePending();
    };
    /** Stage source-local memberships as a streaming derivative; no whole-source key set is retained. */
    const flushLocal = async (): Promise<boolean> => {
      if (!localRows.length || !db) return current() && !this.closed;
      const rows = localRows; localRows = []; localBytes = 0;
      try {
        await this.stageLocalDependencies(db, rows, current);
        localDigest = await this.runtime.digest(localDigest + JSON.stringify(rows.map((row) => row.key)));
      } catch (error) {
        if (!current() || this.closed) return false;
        storageReason = errorReason(error, "write-error"); db = null;
      }
      if (!current() || this.closed) return false;
      await this.runtime.yield();
      return current() && !this.closed;
    };
    const queueLocalKey = async (key: string): Promise<boolean> => {
      if (!db) return current() && !this.closed;
      const row: SourceLocalDependencyRow = { version: 1, sourceId: input.sourceId, sourceRevision: revision, index: localRecords, key };
      const bytes = encodedBytes(JSON.stringify(row)) + 1;
      if (bytes > SOURCE_MAX_RECORD_BYTES) throw new SourceFactError("decode-budget");
      if (localRows.length && (localRows.length >= SOURCE_MAX_BATCH_RECORDS || localBytes + bytes > SOURCE_CHUNK_TARGET_BYTES)
        && !(await flushLocal())) return false;
      localRows.push(row); localBytes += bytes; localRecords += 1;
      if ((localRows.length >= SOURCE_MAX_BATCH_RECORDS || localBytes >= SOURCE_CHUNK_TARGET_BYTES) && !(await flushLocal())) return false;
      return current() && !this.closed;
    };
    const queueLocalFact = async (fact: StoredSourceFact): Promise<boolean> => {
      for (const key of sourceLocalStoredDependencyKeys(input.physical.path, fact)) if (!(await queueLocalKey(key))) return false;
      return true;
    };
    try {
      db = await this.open();
      if (db) {
        try {
          if (input.aliasUpgradeFrom) {
            // Optional metadata cannot repair or mutate a pending selected count owner. Require
            // exact closed primary selection first; only inactive private rows may be reclaimed.
            const selected = await this.localDependencySelection(db, input.sourceId, current, true);
            if (!selected.state.complete || selected.state.pending !== 0 || !selected.owner
              || selected.owner.version !== SOURCE_LOCAL_DEPENDENCY_VERSION || selected.owner.state !== "complete"
              || !selected.head || selected.owner.sourceRevision !== selected.head.sourceRevision
              || selected.owner.sequence !== selected.head.sequence
              || JSON.stringify(selected.head) !== JSON.stringify({ ...input.aliasUpgradeFrom.head, sequence: input.aliasUpgradeFrom.sequence })
              || selected.repair && !this.canDeferPrivateRepair(input.sourceId, selected)) throw new SourceFactError("dependency-invalid");
            if (selected.repair) {
              const reclaimed = await this.cleanupStagedLocalDependencies(db, input.sourceId, current);
              if (reclaimed !== "ready") throw new SourceFactError(reclaimed);
            }
          } else {
            const settled = await this.settleLocalDependencyWork(db, input.sourceId, current);
            if (settled !== "ready") throw new SourceFactError(settled);
            const selected = await this.localDependencySelection(db, input.sourceId, current, true);
            const { state, owner, head } = selected;
            if (state.version === SOURCE_LOCAL_STATE_VERSION && state.complete && state.pending === 0 && !selected.repair
              && owner?.version === SOURCE_LOCAL_DEPENDENCY_VERSION && owner.state === "complete" && head
              && owner.sourceRevision === head.sourceRevision && owner.sequence === head.sequence
              && expectedHeadMatches(input.expected, head) && !this.memory.has(input.sourceId)
              && !this.unsaved.has(input.sourceId) && !this.pendingDeletes.has(input.sourceId)) {
              localReuse = { head, owner, revision: state.revision, verified: 0, valid: true };
            }
          }
          if (input.aliasUpgradeFrom && this.hostChange) throw new SourceFactError("dependency-pending");
          if (this.hostChange && (await this.flushContributorHostChange() !== "ready" || this.hostChange)) throw new SourceFactError("dependency-pending");
          if (!input.aliasUpgradeFrom) dependencyTicket = await this.beginDependencyMutation(db, input.sourceId, current);
          this.runtime.localDependencyCheckpoint?.("before-local-staging");
        } catch (error) { storageReason = errorReason(error, "write-error"); db = null; }
      }
      if (!current() || this.closed) return this.result("cancelled", "cancelled");
      if (input.aliasUpgradeFrom && !db) return this.result("rejected", storageReason);
      if (db) this.localStaging.set(input.sourceId, revision);
      if (db) for (const key of sourceLocalStructuralBaseKeys(input.sourceId, input.physical.path)) {
        if (!(await queueLocalKey(key))) return this.result("cancelled", "cancelled");
      }
      if (SOURCE_FAMILIES.some((family) => typeof input.families[family] !== "function")) {
        const pinned = await this.pin(input.sourceId, true);
        retainedView = pinned.view;
        if (!retainedView) return this.result("rejected", pinned.reason);
        if (input.aliasUpgradeFrom && (!retainedView.saved || retainedView.head.bodyParserVersion !== 2
          || retainedView.sequence !== input.aliasUpgradeFrom.sequence
          || JSON.stringify(retainedView.head) !== JSON.stringify({ ...input.aliasUpgradeFrom.head, sequence: retainedView.sequence }))) {
          return this.result("superseded", "superseded");
        }
      }
      for (const family of SOURCE_FAMILIES) {
        if (!current() || this.closed) return this.result("cancelled", "cancelled");
        const producer = input.families[family];
        if (typeof producer !== "function") {
          families[family] = producer;
          if (!retainedView || retainedView.head.families[family]?.revision !== producer.revision) {
            return this.result("superseded", "superseded");
          }
          // Pin and validate retained revisions too. The same bounded encoded facts remain available
          // if storage fails while the new resolution family is being written.
          const reason = await this.visitFamily(retainedView, family, async (records) => {
            for (const record of records) if (!(await queueLocalFact(record))) return false;
            return current();
          }, current, retain);
          if (reason !== "ready") return this.result(current() ? "rejected" : "cancelled", reason);
          this.diagnostics.familiesReused += 1;
          continue;
        }
        const validator: SourceFrameValidator = new SourceFrameValidator(family);
        let pending: StoredSourceFact[] = []; let encoded: string[] = []; let pendingBytes = 2;
        let chunkIndex = 0; let recordCount = 0; let byteCount = 0; let postingCount = 0; let digest = ""; let postingDigest = "";
        let lastFlush = this.runtime.now(); let lastYield = this.runtime.now();
        /** Transfer one bounded chunk and all of its bounded posting batches before producing more. */
        const flush = async (final: boolean): Promise<boolean> => {
          if (!current() || this.closed) return false;
          const facts = pending; const data = `[${encoded.join(",")}]`;
          pending = []; encoded = []; pendingBytes = 2;
          const chunk: SourceChunk = { sourceId: input.sourceId, revision, family, index: chunkIndex++, final,
            records: facts.length, bytes: encodedBytes(data), digest: await this.runtime.digest(data), data };
          if (!current() || this.closed) return false;
          const batches = [...postingBatches(input.sourceId, revision, family, facts, postingCount)];
          for (const batch of batches) {
            postingCount += batch.length; postingDigest = await this.runtime.digest(postingDigest + JSON.stringify(batch));
            if (!current()) return false;
          }
          retain(chunk, batches);
          if (!(await queueStage(chunk, batches, !final))) return false;
          if (!current() || this.closed) return false;
          recordCount += facts.length; byteCount += chunk.bytes;
          digest = await this.runtime.digest(digest + chunk.digest);
          lastFlush = this.runtime.now();
          if (facts.length) this.reportCompletedWork(current);
          await this.runtime.yield(); lastYield = this.runtime.now();
          return current() && !this.closed;
        };
        /** Stage exactly the records whose primary equivalence is authenticated before activation. */
        const emitFact = async (fact: StoredSourceFact | null): Promise<boolean> => {
          if (!current() || this.closed) return false;
          if (pending.length && this.runtime.now() - lastFlush >= SOURCE_FLUSH_INTERVAL_MS && !(await flush(false))) return false;
          if (fact !== null) {
            validator.accept(fact);
            if (!(await queueLocalFact(fact))) return false;
            const value = JSON.stringify(fact); const bytes = encodedBytes(value) + 1;
            // Oversized single identity records may travel alone up to the explicit decode cap.
            if (bytes + 2 > SOURCE_MAX_RECORD_BYTES || value.length * 4 + bytes > SOURCE_DECODE_BUDGET_BYTES) throw new SourceFactError("decode-budget", family);
            if (pending.length && (pendingBytes + bytes > SOURCE_CHUNK_TARGET_BYTES || pending.length >= SOURCE_MAX_BATCH_RECORDS) && !(await flush(false))) return false;
            pending.push(fact); encoded.push(value); pendingBytes += bytes;
            if ((pending.length >= SOURCE_MAX_BATCH_RECORDS || pendingBytes >= SOURCE_CHUNK_TARGET_BYTES) && !(await flush(false))) return false;
          }
          if (this.runtime.now() - lastYield >= 8) {
            if (fact !== null) this.reportCompletedWork(current);
            await this.runtime.yield(); lastYield = this.runtime.now();
          }
          return current() && !this.closed;
        };
        let accepted: boolean;
        if (input.aliasUpgradeFrom && family === "body-urls") {
          const selected = input.aliasUpgradeFrom;
          const comparison = await this.matchesFamily(input.sourceId, family,
            { ...selected, reason: "ready", expected: input.expected, families: {} },
            /** Compare and stage the same invocation, so a changing producer cannot bypass equivalence. */
            async emit => producer(async fact => {
              if (fact !== null && !(await emit(this.primaryUrlFact(fact)))) return false;
              return emitFact(fact);
            }), current, /** Ignore optional labels on the authenticated old primary records too. */
            fact => this.primaryUrlFact(fact));
          if (comparison.outcome !== "ready") return this.result("rejected", comparison.reason);
          if (!comparison.value) return this.result("rejected", "dependency-invalid");
          accepted = true;
        } else accepted = await producer(emitFact);
        if (!accepted || !current() || this.closed) return this.result("cancelled", "cancelled");
        validator.finish();
        if (!(await flush(true))) return this.result("cancelled", "cancelled");
        families[family] = { revision, chunks: chunkIndex, records: recordCount, bytes: byteCount, postings: postingCount, digest, postingDigest };
      }
      if (!(await stagePending()) || !(await flushLocal())) return this.result("cancelled", "cancelled");
      const local: PreparedLocalDependencies = { records: localRecords, digest: localDigest, ...(localReuse ? { reuse: localReuse } : {}) };
      if (!current() || this.closed) return this.result("cancelled", "cancelled");
      const head: SourceManifest = { sourceId: input.sourceId, sourceRevision: revision, formatVersion: SOURCE_FACT_FORMAT_VERSION,
        compilerVersion: SOURCE_FACT_COMPILER_VERSION, bodyParserVersion: input.bodyParserVersion ?? SOURCE_BODY_PARSER_VERSION, resolutionVersion: SOURCE_RESOLUTION_VERSION,
        physical: input.physical, observation: input.observation, state: "complete", families };
      if (sourceHeadReason({ ...head, sequence: 1 }) !== "ready") return this.result("rejected", "invalid-head");
      if (db) {
        try {
          // Producers and frame codecs validated the exact encoded records before staging.
          // Activation atomically proves that every bounded chunk/posting write committed; a later
          // process still performs full digest/frame/posting validation before reuse.
          // Changed projections, including late differences, pay no old-row authentication cost.
          // Matching candidates still authenticate physical old rows/counts before final activation.
          if (localReuse && localReuse.owner.records === local.records && localReuse.owner.digest === local.digest) {
            await this.authenticateLocalCountReuse(db, localReuse, current);
          }
          const result = await this.activate(db, head, input.expected, current, dependencyTicket, local, input.aliasUpgradeFrom,
            input.hostObservationDigest, input.restartWriter);
          if (result.outcome === "activated") {
            localSelected = true;
            // An activation that is no longer live must not erase a newer deletion/unsaved mask.
            if (current() && !this.closed) this.forgetMemory(input.sourceId);
            return result;
          }
          if (result.outcome !== "unsaved") return result;
          storageReason = result.reason;
        } catch (error) { storageReason = errorReason(error, "write-error"); }
      }
      if (!current() || this.closed) return this.result("cancelled", "cancelled");
      if (input.aliasUpgradeFrom) return this.result("rejected", storageReason);
      memoryBytes += JSON.stringify(head).length * 2 + 256;
      if (memoryBytes > MAX_UNSAVED_BYTES) memoryComplete = false;
      if (memoryComplete) this.rememberMemory({ head, expected: input.expected, chunks, postings, bytes: memoryBytes, current });
      else { this.sourcePostingEpoch++;this.unsaved.add(input.sourceId); this.scheduleRetry(); }
      return this.result("unsaved", memoryComplete ? storageReason : "memory-budget", null, true);
    } catch (error) {
      return !current() || this.closed ? this.result("cancelled", "cancelled") : this.result("rejected", errorReason(error, "write-error"));
    } finally {
      if (retainedView) await this.unpin(retainedView);
      if (this.localStaging.get(input.sourceId) === revision) this.localStaging.delete(input.sourceId);
      if ((!localSelected || input.aliasUpgradeFrom) && localRecords > 0 && !this.closed) {
        const cleanupDb = db ?? await this.open();
        if (cleanupDb) {
          const cleaned = await this.cleanupStagedLocalDependencies(cleanupDb, input.sourceId, () => !this.closed);
          if (cleaned !== "ready" && cleaned !== "dependency-pending" && cleaned !== "cancelled") this.diagnostics.lastReason = cleaned;
        }
      }
    }
  }
  /**
   * Commit a complete manifest and durable sequence atomically. Producers validate frames before
   * staging; this transaction checks committed chunk/posting counts. Readers later verify full
   * digests and regenerated postings before treating the selected head as reusable. Ordinary count
   * reuse additionally rechecks the exact bounded authentication receipt and keeps the normal primary
   * mutation ticket, journal and source publication; only old/new count churn changes to private reclaim.
   */
  private async activate(db: IDBDatabase, head: SourceManifest, expected: SourceHeadExpectation,
    current: () => boolean, dependencyTicket?: string, local?: PreparedLocalDependencies, aliasUpgrade?: SelectedSourceStamp,
    hostObservationDigest?: string, restartWriter?: RestartWriter): Promise<SourceWriteResult> {
    if (!current() || this.closed) return this.result("cancelled", "cancelled");
    try {
      let countsReused = false, projectionRevision = 0, inserted = false;
      const stores = [SOURCE_HEAD_STORE, SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE, META_STORE, SOURCE_IMPACT_STORE,
        SOURCE_LOCAL_DEPENDENCY_STORE, SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE];
      const activated = await this.transaction(db, stores, "readwrite", head.sourceId, async (transaction) => {
        const heads = transaction.objectStore(SOURCE_HEAD_STORE); const meta = transaction.objectStore(META_STORE);
        const raw = await unknownValue(heads.get(head.sourceId));
        inserted = raw === undefined;
        if (!current() || this.closed) throw new SourceFactError("cancelled");
        if (!expectedHeadMatches(expected, raw)) throw new SourceFactError("superseded");
        if (aliasUpgrade && JSON.stringify(raw) !== JSON.stringify({ ...aliasUpgrade.head, sequence: aliasUpgrade.sequence })) throw new SourceFactError("superseded");
        for (const family of SOURCE_FAMILIES) {
          if (head.state === "tombstone") continue;
          const manifest = head.families[family];
          if (!manifest) throw new SourceFactError("invalid-head");
          const range = IDBKeyRange.only([head.sourceId, manifest.revision, family]);
          const [chunks, postings] = await Promise.all([
            requestValue(transaction.objectStore(SOURCE_CHUNK_STORE).index(SOURCE_FAMILY_INDEX).count(range)),
            requestValue(transaction.objectStore(SOURCE_POSTING_STORE).index(SOURCE_FAMILY_INDEX).count(range)),
          ]);
          if (!current() || this.closed) throw new SourceFactError("cancelled");
          if (chunks !== manifest.chunks) throw new SourceFactError("missing-chunk", family);
          if (postings !== manifest.postings) throw new SourceFactError("missing-posting", family);
        }
        const sequenceRecord = await unknownValue(meta.get(SOURCE_SEQUENCE_KEY));
        if (sequenceRecord !== undefined && (!sourceObject(sequenceRecord) || sequenceRecord.key !== SOURCE_SEQUENCE_KEY
          || !sourceCount(sequenceRecord.value) || Object.keys(sequenceRecord).length !== 2)) throw new SourceFactError("catalog-uncertain");
        const previousSequence = sourceObject(sequenceRecord) && sourceCount(sequenceRecord.value) ? sequenceRecord.value : 0;
        if (previousSequence >= Number.MAX_SAFE_INTEGER || !current() || this.closed) throw new SourceFactError("cancelled");
        const activated: SourceHead = { ...head, sequence: previousSequence + 1 };

        const rawState = await unknownValue(meta.get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
        const localState = rawState === undefined ? sourceLocalDependencyState()
          : validSourceLocalDependencyState(rawState) ? rawState : null;
        if (!localState || localState.revision >= Number.MAX_SAFE_INTEGER || localState.pending >= Number.MAX_SAFE_INTEGER) {
          throw new SourceFactError("dependency-invalid");
        }
        const ownerStore = transaction.objectStore(SOURCE_LOCAL_OWNER_STORE), repairs = transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE);
        const [rawOwner, rawRepair] = await Promise.all([unknownValue(ownerStore.get(head.sourceId)), unknownValue(repairs.get(head.sourceId))]);
        const selectedOwner = rawOwner === undefined ? null : validSourceLocalDependencyOwner(rawOwner) ? rawOwner : null;
        if (rawOwner !== undefined && !selectedOwner) throw new SourceFactError("dependency-invalid");
        const staging = rawRepair === undefined ? null
          : validSourceLocalDependencyRepair(rawRepair) && this.isLocalDependencyStaging(rawRepair) ? rawRepair : null;
        if (rawRepair !== undefined && !staging) throw new SourceFactError(validSourceLocalDependencyRepair(rawRepair) ? "dependency-pending" : "dependency-invalid");
        if (localState.complete && raw !== undefined && decodeSourceHead(raw)?.state === "complete" && !selectedOwner) {
          throw new SourceFactError("dependency-invalid");
        }

        if (aliasUpgrade && (!selectedOwner || selectedOwner.version !== SOURCE_LOCAL_DEPENDENCY_VERSION
          || !localState.complete || localState.pending !== 0 || !local
          || selectedOwner.sourceRevision !== aliasUpgrade.head.sourceRevision || selectedOwner.sequence !== aliasUpgrade.sequence
          || selectedOwner.records !== local.records || selectedOwner.digest !== local.digest)) throw new SourceFactError("dependency-invalid");
        if (aliasUpgrade) dependencyTicket = await this.beginDependencyMutationInTransaction(transaction, head.sourceId, current);

        let nextRecords = 0, nextDigest = "0".repeat(64);
        if (head.state === "complete") {
          if (!local || local.records <= 0 || !staging || staging.sourceId !== head.sourceId
            || staging.fromRevision !== head.sourceRevision || staging.fromRecords !== local.records) throw new SourceFactError("dependency-invalid");
          nextRecords = local.records; nextDigest = local.digest;
        } else if (staging) throw new SourceFactError("dependency-invalid");
        const order = selectedOwner?.order ?? activated.sequence;
        const markdownOrder = selectedOwner?.markdownOrder ?? activated.sequence;
        const owner: SourceLocalDependencyOwner = { version: SOURCE_LOCAL_DEPENDENCY_VERSION, sourceId: head.sourceId, sourceRevision: head.sourceRevision,
          state: head.state, sequence: activated.sequence, order, markdownOrder, records: nextRecords, digest: nextDigest };
        ownerStore.put(owner);
        const fromRevision = selectedOwner?.state === "complete" ? selectedOwner.sourceRevision : null;
        const fromRecords = selectedOwner?.state === "complete" ? selectedOwner.records : 0;
        const toRevision = head.state === "complete" ? head.sourceRevision : null;
        const toRecords = head.state === "complete" ? nextRecords : 0;
        const reuse = local?.reuse;
        // Digests retain canonical page boundaries, including revision-string byte effects. A false
        // negative deliberately falls back; source authority never depends on projection equality.
        countsReused = !!aliasUpgrade || !!reuse && reuse.valid && reuse.verified === nextRecords
          && localState.version === SOURCE_LOCAL_STATE_VERSION && localState.complete && localState.pending === 0
          && localState.revision === reuse.revision && head.state === "complete" && !!selectedOwner
          && selectedOwner.version === SOURCE_LOCAL_DEPENDENCY_VERSION && selectedOwner.state === "complete"
          && selectedOwner.sourceId === head.sourceId && JSON.stringify(raw) === JSON.stringify(reuse.head)
          && JSON.stringify(selectedOwner) === JSON.stringify(reuse.owner)
          && selectedOwner.records === nextRecords && selectedOwner.digest === nextDigest
          && !this.memory.has(head.sourceId) && !this.unsaved.has(head.sourceId) && !this.pendingDeletes.has(head.sourceId);
        const needsRepair = !countsReused && (fromRecords > 0 || toRecords > 0);
        if (countsReused && fromRevision && fromRecords > 0) {
          // Identical authenticated memberships preserve selected counts. Old inactive rows use the
          // existing private reclaim owner; failures retiring them never make those counts pending.
          repairs.put({ version: 1, sourceId: head.sourceId, fromRevision, fromRecords, fromIndex: fromRecords,
            toRevision: fromRevision, toRecords: fromRecords, toIndex: 0 } satisfies SourceLocalDependencyRepair);
        } else if (countsReused) repairs.delete(head.sourceId);
        if (needsRepair) {
          repairs.put({ version: 1, sourceId: head.sourceId, fromRevision, fromRecords, fromIndex: 0,
            toRevision, toRecords, toIndex: 0 } satisfies SourceLocalDependencyRepair);
        }
        projectionRevision = localState.revision + 1;
        meta.put({ ...localState, revision: projectionRevision,
          pending: localState.pending + (needsRepair ? 1 : 0) } satisfies SourceLocalDependencyState);

        await this.finishDependencyMutation(transaction, head.sourceId, { kind: "head", head: activated }, dependencyTicket);
        meta.put({ key: SOURCE_SEQUENCE_KEY, value: activated.sequence });
        await requestValue(heads.put(activated));
        const observationKey = HOST_OBSERVATION_PREFIX + head.sourceId;
        if (head.state === "complete" && hostObservationDigest && /^[a-f0-9]{64}$/.test(hostObservationDigest))
          meta.put({key: observationKey, version: 1, sourceRevision: head.sourceRevision, sequence: activated.sequence, digest: hostObservationDigest});
        else meta.delete(observationKey);
        if (!current() || this.closed) throw new SourceFactError("cancelled");
        return activated;
      });
      // Selection consumers must reread after an intervening durable commit, including tombstones.
      this.sourceActivationRevision++;
      // Only a completed transaction with fully authenticated, unchanged memberships can
      // account for both increments. A different writer, incarnation or grammar leaves a gap.
      const capture = this.coordinateWindow, reuse = local?.reuse;
      const sameOwner = capture && restartWriter && !restartWriter.newSource && capture.window === restartWriter.window && reuse && !aliasUpgrade
        && hostObservationDigest && /^[a-f0-9]{64}$/.test(hostObservationDigest) && current()
        && reuse.head.physical.identity === activated.physical.identity && reuse.head.physical.path === activated.physical.path
        && reuse.head.bodyParserVersion === activated.bodyParserVersion && reuse.head.observation.environment === activated.observation.environment;
      if (sameOwner && countsReused) {
        capture.bytes += 384 + 2 * (activated.sourceId.length + activated.sourceRevision.length);
        if (capture.connection !== db || capture.writes.size + capture.replacements.size + capture.ranges.size >= SOURCE_MAX_BATCH_RECORDS
          || capture.bytes > SOURCE_DECODE_BUDGET_BYTES || capture.replacements.has(activated.sequence)) this.coordinateWindow = undefined;
        else {
          capture.replacements.set(activated.sequence, {sourceId: activated.sourceId, sourceRevision: activated.sourceRevision,
            sequence: activated.sequence, projectionRevision, nativeRevision: restartWriter.nativeRevision, digest: hostObservationDigest,
            order: reuse.owner.order, markdownOrder: reuse.owner.markdownOrder});
          capture.latest = Math.max(capture.latest, activated.sequence);
        }
      } else if (capture?.window && (activated.state === "tombstone" || restartWriter?.window === capture.window)) {
        // A tombstone stays in the catalog. An insertion can split a range, so the reader
        // will bound the reread by the next unaffected anchor. Unknown replacements leave
        // the ordinary full selection intact even when both numeric counters line up.
        const kind = activated.state === "tombstone" ? "retire" : inserted && restartWriter?.newSource ? "insert"
          : sameOwner ? "edit" : "identity";
        this.observeRangeWrite(db, projectionRevision, {sourceId: activated.sourceId, sequence: activated.sequence,
          nativeRevision: restartWriter?.nativeRevision, kind});
      }
      this.runtime.localDependencyCheckpoint?.("after-local-activation");
      // Ordinary reuse owns reclaim before returning, just as ordinary replacement owns selected
      // repair. Staging has finished and the old marker is now durably inactive. Interruption keeps
      // its bounded cursor for the next write/reopen; optional alias cleanup remains in write.finally.
      if (countsReused && !aliasUpgrade && this.localStaging.get(head.sourceId) === head.sourceRevision) this.localStaging.delete(head.sourceId);
      const repaired = aliasUpgrade ? "ready" : countsReused
        ? await this.cleanupStagedLocalDependencies(db, head.sourceId, current)
        : await this.repairLocalDependencies(db, head.sourceId, current);
      if (repaired !== "ready" && repaired !== "cancelled") this.diagnostics.lastReason = repaired;
      this.rememberDurable(activated);
      if (activated.state === "complete" && SOURCE_FAMILIES.every((family) => activated.families[family]?.records === 0)) this.diagnostics.empty += 1;
      const live = !this.closed && current();
      return this.result("activated", live ? "activated" : "activated-not-live", activated.sequence, live);
    } catch (error) {
      const reason = errorReason(error, "write-error");
      if (reason === "superseded") return this.result("superseded", reason);
      if (!current() || this.closed || reason === "cancelled") return this.result("cancelled", "cancelled");
      if (["missing-chunk", "missing-posting", "invalid-head", "catalog-uncertain", "dependency-invalid"].includes(reason)) return this.result("rejected", reason);
      return this.result("unsaved", reason, null, true);
    }
  }
  /**
   * Hide a deleted binding immediately, even when storage is unavailable. One coalesced tombstone
   * transaction runs beside the bounded source lanes; the remaining queue contains only dirty IDs
   * and validity predicates. A captured rename may retain independently validated old body families.
   * The optional observer runs before activation under the writer's bounded pin. It supplies retired
   * candidates only, must await each visit, and cannot unmask a source or survive this request.
   */
  tombstone(sourceId: string, caller: () => boolean = () => true, retainFamilies = false,
    ready?: Promise<void>, observe?: SourceRetirementObserver): Promise<SourceWriteResult> {
    if (this.closed || !caller()) return Promise.resolve(this.result("cancelled", "cancelled"));
    this.cancelSource(sourceId);
    const previous = this.pendingDeletes.get(sourceId);
    // A lost unsaved payload may not turn an older disk body into a reusable rename input. Read
    // that disk head only to retire it. Repeated requests can drop retention, never restore it.
    const canRetain = previous ? previous.retain : !this.unsaved.has(sourceId) || this.memory.has(sourceId);
    const prerequisite = previous?.ready && ready ? Promise.all([previous.ready, ready]).then(() => undefined) : ready ?? previous?.ready;
    const pending: PendingSourceDeletion = { current: caller, retain: retainFamilies && canRetain,
      ready: prerequisite, observe: observe ?? previous?.observe };
    this.sourcePostingEpoch++;this.pendingDeletes.set(sourceId, pending); this.unsaved.add(sourceId); this.knownHeads.delete(sourceId);
    if (this.deleteTask) { this.scheduleRetry(); return Promise.resolve(this.result("unsaved", "backpressure", null, true)); }
    /** Fence every continuation against the exact coalesced absence request. */
    const current = (): boolean => !this.closed && caller() && this.pendingDeletes.get(sourceId) === pending;
    let retired: string[] = [];
    /** Retire only the selected owner; a masked disk head is CAS input, never a live read result. */
    const work = async (): Promise<SourceWriteResult> => {
      // Host maintenance may need the selected source's durable alias/path facts before deletion.
      // Register the tombstone immediately so flush() observes it, but do not mutate selection until
      // that bounded source-local fan-out capture has finished.
      if (pending.ready) { await pending.ready; if (!current()) return this.result("cancelled", "cancelled"); }
      if (this.hostChange && (await this.flushContributorHostChange() !== "ready" || this.hostChange)) {
        this.scheduleRetry(); return this.result("unsaved", "dependency-pending", null, true);
      }
      const mutationDb = await this.open();
      if (mutationDb) {
        const settled = await this.settleLocalDependencyWork(mutationDb, sourceId, current);
        if (settled !== "ready") return this.result("unsaved", settled, null, true);
      }
      const dependencyTicket = mutationDb ? await this.beginDependencyMutation(mutationDb, sourceId, current) : undefined;
      const pinned = await this.pin(sourceId, true, pending);
      if (!current()) {
        if (pinned.view) await this.unpin(pinned.view);
        return this.result("cancelled", "cancelled");
      }
      if (!pinned.view) {
        if (pending.observe) await pending.observe(null, pinned.reason);
        if (!current()) return this.result("cancelled", "cancelled");
        if (pinned.expected.kind === "missing") {
          if (mutationDb) await this.transaction(mutationDb, [SOURCE_HEAD_STORE, META_STORE, SOURCE_IMPACT_STORE], "readwrite", sourceId, async (transaction) => {
            if (!current() || await unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId)) !== undefined) throw new SourceFactError("superseded");
            await this.finishDependencyMutation(transaction, sourceId, { kind: "missing" }, dependencyTicket);
          });
          if (!current()) return this.result("cancelled", "cancelled");
          this.pendingDeletes.delete(sourceId); this.forgetMemory(sourceId);
          return this.result("absent", "missing", null, true);
        }
        this.scheduleRetry(); return this.result("unsaved", pinned.reason, null, true);
      }
      const view = pinned.view;
      try {
        const retainFamilies = pending.retain && view.head.compilerVersion === SOURCE_FACT_COMPILER_VERSION;
        if (pending.observe && view.head.state !== "tombstone") {
          let active = true, visiting = false;
          /** A retiring reader belongs to this exact absence request, never to live source selection. */
          const valid = (): boolean => active && current();
          try {
            await pending.observe({ head: view.head, sequence: view.sequence, saved: view.saved,
              /** Reuse bounded authenticated family decoding; forbid escaped/concurrent callbacks. */
              visit: async (family, consume) => {
                if (!valid()) return "cancelled";
                if (visiting) return "invalid-frame";
                visiting = true;
                try {
                  const reason = await this.visitFamily(view, family, consume, valid);
                  return valid() ? reason : "cancelled";
                }
                finally { visiting = false; }
              } }, "ready");
            if (visiting) throw new SourceFactError("invalid-frame");
          } finally { active = false; }
          if (!current()) return this.result("cancelled", "cancelled");
        }
        const head: SourceManifest = { ...view.head, sourceRevision: this.runtime.uniqueId(), state: "tombstone",
          families: retainFamilies ? view.head.families : {} };
        const db = await this.open();
        if (!current()) return this.result("cancelled", "cancelled");
        if (db) {
          // A fresh, still-authoritative absence observation may capture the recovered disk head.
          const expected = view.saved ? view.expected : await this.catalogExpectation(sourceId);
          if (!current()) return this.result("cancelled", "cancelled");
          const result = await this.activate(db, head, expected, current, dependencyTicket,
            { records: 0, digest: "0".repeat(64) });
          if (result.outcome === "activated") {
            // Commit completion can race a new request/recreation. A retiring capability may not
            // erase another request's mask or install old retained memory over a newer source.
            if (!current()) return result;
            if (!retainFamilies) retired = [...new Set(Object.values(view.head.families).map(family => family.revision))];
            this.pendingDeletes.delete(sourceId);
            if (retainFamilies && view.memory) {
              this.rememberMemory({ ...view.memory, head, current: () => false });
              this.unsaved.delete(sourceId);
            } else this.forgetMemory(sourceId);
            return result;
          }
          if (result.outcome === "cancelled" || result.outcome === "superseded") return result;
        }
        if (view.memory && current()) this.rememberMemory({ ...view.memory, head, current });
        this.scheduleRetry();
        return this.result(current() ? "unsaved" : "cancelled", current() ? "storage-unavailable" : "cancelled", null, current());
      } finally { await this.unpin(view); }
    };
    const task = work().catch(() => this.result(current() ? "unsaved" : "cancelled", current() ? "write-error" : "cancelled"))
      .then(async (result) => {
        // work() has released the reader pin before cleanup. Head selection and persistent leases
        // are rechecked atomically; a recreation or another reader can only prevent reclamation.
        for (const revision of retired) await this.cleanupRevision(sourceId, revision, () => !this.closed && caller());
        return result;
      });
    this.deleteTask = task;
    void task.finally(() => { if (this.deleteTask === task) this.deleteTask = null; this.scheduleRetry(); });
    return task;
  }
  /** Read a bounded catalog page; only an explicit absence scan admits known old headers for
   * retirement. Current graph/warm-authority readers retain strict compiler/parser validation.
   * Independent certificate reads share the same readonly snapshot in sixteen-owner waves:
   * storage round trips are bounded without retaining a page of unvalidated receipt payloads.
   * An exact sourceId query reuses that validation for one owner, without a range successor.
   * An optional pacing observer receives the end of dispatch on the first successful result
   * of each group. Decoding, receipt validation and sibling requests cannot earn extra credit. */
  async headPage(after: string | null = null, limit = SOURCE_MAX_BATCH_RECORDS, options?: Readonly<{
    retirementOnly?: boolean; hostObservations?: boolean; sourceId?: string; through?: string; onStorageTurn?: (startedAt: number) => void;
  }>): Promise<Readonly<{ available: boolean; heads: SourceHead[]; invalid: number; next: string | null; hostObservations?: readonly SourceHostObservationReceipt[] }>> {
    if (options?.sourceId !== undefined && (typeof options.sourceId !== "string" || !options.sourceId || after !== null || limit !== 1))
      return {available: false, heads: [], invalid: 0, next: null};
    const db = await this.open();
    if (!db) return { available: false, heads: [], invalid: 0, next: null };
    try {
      return await this.transaction(db, options?.hostObservations ? [SOURCE_HEAD_STORE, SOURCE_LOCAL_OWNER_STORE, META_STORE] : [SOURCE_HEAD_STORE], "readonly", "", async (transaction) => {
        const range = options?.sourceId !== undefined ? IDBKeyRange.only(options.sourceId)
          : options?.through !== undefined ? after === null ? IDBKeyRange.upperBound(options.through) : IDBKeyRange.bound(after, options.through, true)
          : after === null ? undefined : IDBKeyRange.lowerBound(after, true);
        const store = transaction.objectStore(SOURCE_HEAD_STORE), count = Math.max(1, Math.min(limit, SOURCE_MAX_BATCH_RECORDS));
        const notify = this.inventoryObserver ? undefined : options?.onStorageTurn;
        let dispatched = 0;
        /** Each group completes before the next dispatch. Register before requestValue accesses
         * the result so structured cloning remains charged to the current work slice. */
        const firstResult = notify ? () => {
          if (!this.closed) {
            try { notify(dispatched); } catch { /* Pacing cannot abort a source transaction. */ }
          }
        } : undefined;
        const first = store.getAll(range, count);
        if (firstResult) first.addEventListener("success", firstResult, {once: true});
        const pending = Promise.all([requestValue<unknown[]>(first), requestValue(store.getAllKeys(range, count))]);
        if (firstResult) dispatched = performance.now();
        const [entries, keys] = await pending;
        const heads: SourceHead[] = []; let invalid = 0;
        for (let index = 0; index < entries.length; index += 1) {
          const head = options?.retirementOnly ? decodeSourceRetirementHead(entries[index]) : decodeSourceHead(entries[index]);
          if (head && head.sourceId === keys[index]) heads.push(head); else invalid += 1;
        }
        const last = keys[keys.length - 1];
        const hostObservations: SourceHostObservationReceipt[] = [];
        if (options?.hostObservations) for (let offset = 0; offset < heads.length; offset += 16) {
          const receipts = Promise.all(heads.slice(offset, offset + 16).map(/** Decode promptly; only compact validated receipts survive the request wave. */ async (head, index) => {
            const key = HOST_OBSERVATION_PREFIX + head.sourceId;
            const metadata = transaction.objectStore(META_STORE).get(key);
            if (firstResult && index === 0) metadata.addEventListener("success", firstResult, {once: true});
            const [raw, owner] = await Promise.all([unknownValue(metadata),
              unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(head.sourceId))]);
            if (validSourceLocalDependencyOwner(owner) && owner.version === SOURCE_LOCAL_DEPENDENCY_VERSION
              && owner.sourceId === head.sourceId && owner.sourceRevision === head.sourceRevision && owner.sequence === head.sequence
              && sourceObject(raw) && Object.keys(raw).length === 5 && raw.key === key && raw.version === 1
              && raw.sourceRevision === head.sourceRevision && raw.sequence === head.sequence
              && typeof raw.digest === "string" && /^[a-f0-9]{64}$/.test(raw.digest))
              return {sourceId: head.sourceId, sourceRevision: head.sourceRevision, sequence: head.sequence, digest: raw.digest,
                order: owner.order, markdownOrder: owner.markdownOrder};
            return null;
          }));
          if (firstResult) dispatched = performance.now();
          for (const receipt of await receipts) if (receipt) hostObservations.push(receipt);
        }
        return { available: true, heads, invalid, next: options?.sourceId !== undefined ? null : typeof last === "string" ? last : null,
          ...(options?.hostObservations ? {hostObservations} : {}) };
      });
    } catch { return { available: false, heads: [], invalid: 0, next: null }; }
  }
  /** Seed old unchanged activations after their ordinary authenticated inventory. Issue the same
   * bounded groups of independent requests as headPage. A changed head is skipped, and cancellation
   * after any read aborts earlier optional writes in this transaction as well. */
  async saveHostObservations(rows: readonly SourceHostObservation[], current: () => boolean): Promise<boolean> {
    if (rows.length > SOURCE_MAX_BATCH_RECORDS || rows.some(row => !/^[a-f0-9]{64}$/.test(row.digest))
      || rows.reduce((bytes, row) => bytes + 2 * (row.sourceId.length + row.sourceRevision.length) + 192, 0) > SOURCE_DECODE_BUDGET_BYTES) return false;
    const db = await this.open(); if (!db || !current() || this.closed) return false;
    try { return await this.transaction(db, [SOURCE_HEAD_STORE, META_STORE], "readwrite", "", async transaction => {
      const heads = transaction.objectStore(SOURCE_HEAD_STORE), metadata = transaction.objectStore(META_STORE);
      for (let offset = 0; offset < rows.length; offset += 16) {
        if (!current() || this.closed) throw new SourceFactError("cancelled");
        const page = rows.slice(offset, offset + 16);
        const selected = await Promise.all(page.map(/** Keep only the bounded read group alive. */
          row => unknownValue(heads.get(row.sourceId))));
        if (!current() || this.closed) throw new SourceFactError("cancelled");
        const writes: Promise<IDBValidKey>[] = [];
        for (const [index, row] of page.entries()) {
          const head = decodeSourceHead(selected[index]);
          if (head?.state !== "complete" || head.sourceId !== row.sourceId || head.sourceRevision !== row.sourceRevision || head.sequence !== row.sequence) continue;
          writes.push(requestValue(metadata.put({key: HOST_OBSERVATION_PREFIX + row.sourceId, version: 1,
            sourceRevision: row.sourceRevision, sequence: row.sequence, digest: row.digest})));
        }
        await Promise.all(writes);
        if (!current() || this.closed) throw new SourceFactError("cancelled");
      }
      return current() && !this.closed;
    }); } catch { return false; }
  }
  /**
   * Upgrade an accepted historical owner by appending resolver, tag-ancestor and canonical URL memberships. The source
   * revision/head never changes: immutable rows are staged idempotently, then the existing selected
   * count journal publishes their counts exactly once before closed-world lookup can resume.
   */
  private async upgradeLocalDependencyOwner(db: IDBDatabase, owner: SourceLocalDependencyOwner, head: SourceManifest,
    current: () => boolean): Promise<SourceReason> {
    if (owner.version >= SOURCE_LOCAL_DEPENDENCY_VERSION) return "ready";
    if ((owner.version !== 1 && owner.version !== 2 && owner.version !== 3) || owner.state !== "complete" || head.state !== "complete"
      || owner.sourceRevision !== head.sourceRevision) return "dependency-invalid";
    try {
      let rows: SourceLocalDependencyRow[] = []; let bytes = 0; let records = owner.records; let digest = owner.digest;
      const flush = async (): Promise<void> => {
        if (!rows.length) return;
        const page = rows; rows = []; bytes = 0;
        await this.transaction(db, [SOURCE_LOCAL_DEPENDENCY_STORE], "readwrite", owner.sourceId, async (transaction) => {
          const store = transaction.objectStore(SOURCE_LOCAL_DEPENDENCY_STORE);
          for (const row of page) {
            const raw = await unknownValue(store.get([row.sourceId, row.sourceRevision, row.index]));
            if (raw !== undefined && (!validSourceLocalDependencyRow(raw) || raw.sourceId !== row.sourceId
              || raw.sourceRevision !== row.sourceRevision || raw.index !== row.index || raw.key !== row.key)) {
              throw new SourceFactError("dependency-invalid");
            }
            store.put(row);
          }
        });
        digest = await this.runtime.digest(digest + JSON.stringify(page.map((row) => row.key)));
        this.reportCompletedWork(current);
        await this.runtime.yield();
        if (!current() || this.closed) throw new SourceFactError("cancelled");
      };
      const add = async (key: string): Promise<void> => {
        const row: SourceLocalDependencyRow = { version: 1, sourceId: owner.sourceId, sourceRevision: owner.sourceRevision, index: records, key };
        const rowBytes = encodedBytes(JSON.stringify(row)) + 1;
        if (rowBytes > SOURCE_MAX_RECORD_BYTES) throw new SourceFactError("decode-budget");
        if (rows.length && (rows.length >= SOURCE_MAX_BATCH_RECORDS || bytes + rowBytes > SOURCE_CHUNK_TARGET_BYTES)) await flush();
        rows.push(row); bytes += rowBytes; records += 1;
        if (rows.length >= SOURCE_MAX_BATCH_RECORDS || bytes >= SOURCE_CHUNK_TARGET_BYTES) await flush();
      };
      const read = await this.readSelected(owner.sourceId, (stamp) => stamp.saved && stamp.sequence === owner.sequence
        && stamp.head.sourceRevision === owner.sourceRevision ? "ready" : "superseded", async (reader) => {
        // URL spellings occur in body and property-resolution families as well as lexical values.
        // Authenticate all four existing streams under the same selected head; this never reparses
        // Markdown or grants current-projection negatives before the captured inventory closes.
        for (const family of SOURCE_FAMILIES) {
          const reason = await reader.visit(family, async (familyRows) => {
            for (const record of familyRows) for (const key of sourceLocalStoredUpgradeKeys(head.physical.path, record, owner.version)) await add(key);
            return current();
          });
          if (reason !== "ready") throw new SourceFactError(reason, family);
        }
        return true;
      }, current);
      if (read.outcome !== "ready") return read.reason;
      await flush();
      const appended = records - owner.records;
      await this.transaction(db, [SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE, META_STORE, SOURCE_HEAD_STORE],
        "readwrite", owner.sourceId, async (transaction) => {
          const rawHead = decodeSourceHead(await unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(owner.sourceId)));
          const rawOwner = await unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(owner.sourceId));
          const rawRepair = await unknownValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).get(owner.sourceId));
          const rawState = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
          if (!rawHead || rawHead.sourceRevision !== owner.sourceRevision || rawHead.sequence !== owner.sequence
            || !validSourceLocalDependencyOwner(rawOwner) || rawOwner.version !== owner.version
            || rawOwner.sourceRevision !== owner.sourceRevision || rawOwner.sequence !== owner.sequence
            || rawOwner.records !== owner.records || rawOwner.digest !== owner.digest || rawRepair !== undefined
            || !validSourceLocalDependencyState(rawState) || rawState.pending >= Number.MAX_SAFE_INTEGER) {
            throw new SourceFactError("superseded");
          }
          transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).put({ ...rawOwner, version: SOURCE_LOCAL_DEPENDENCY_VERSION, records, digest } satisfies SourceLocalDependencyOwner);
          if (appended > 0) {
            transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).put({ version: 1, sourceId: owner.sourceId, fromRevision: null, fromRecords: 0, fromIndex: 0,
              toRevision: owner.sourceRevision, toRecords: records, toIndex: owner.records } satisfies SourceLocalDependencyRepair);
          }
          transaction.objectStore(META_STORE).put({ ...rawState, revision: rawState.revision + 1,
            pending: rawState.pending + (appended > 0 ? 1 : 0) } satisfies SourceLocalDependencyState);
        });
      if (appended > 0) return this.repairLocalDependencies(db, owner.sourceId, current);
      return current() ? "ready" : "cancelled";
    } catch (error) { return !current() || this.closed ? "cancelled" : errorReason(error, "dependency-invalid"); }
  }

  /**
   * Recognize the exact no-write dependency result shared by ordinary checks and restart inspection.
   * Unknown/legacy/repair cases retain their full original path. Checking overlays after the native
   * await prevents a durable head from hiding a newer same-repository memory or deletion selection.
   */
  private cleanLocalDependencyInspection(sourceId: string, selected: LocalDependencySelection,
    activationRevision: number, order: number, markdownOrder: number, current: () => boolean): SourceInspection | null {
    const { head, owner, repair } = selected;
    if (!head || !owner || repair || legacyPrimaryGrammarCandidate(head)
      || activationRevision !== this.sourceActivationRevision || this.memory.has(sourceId)
      || this.unsaved.has(sourceId) || this.pendingDeletes.has(sourceId)
      || owner.state !== "complete" || owner.version !== SOURCE_LOCAL_DEPENDENCY_VERSION
      || owner.sourceRevision !== head.sourceRevision || owner.sequence !== head.sequence
      || owner.order !== order || owner.markdownOrder !== markdownOrder || this.closed || !current()) return null;
    return { head, sequence: head.sequence, saved: true, expected: expectation(head), reason: "ready", families: {} };
  }

  /**
   * Inspect an unchanged restart owner while checking its dependency coordinates in the same read.
   * The returned head is a copied observation, not a family-read or publication certificate. The
   * caller must retain native/host fences and correlate its later protected metadata pin exactly.
   * Legacy authentication precedes normal dependency repair/backfill on the conservative fallback.
   * A captured broad pass may consume this same clean selection in its adjacent ensure call;
   * ordinary restart callers retain no selection and gain no additional authority. An overlapping
   * restart probe or a resolver-only inventory owner can request just the clean path. Null requires a fresh ordinary selection before
   * any family replay, dependency upgrade or repair. A failed probe keeps its original failure.
   * The broad metadata preflight can also authenticate a shifted owner's intrinsic facts.
   * It cannot grant current coordinates or count a completed projection slot. Unknown
   * membership, stale versions, overlays and pending repairs retain their ordinary path.
   */
  async inspectWithLocalDependencies(sourceId: string, order: number, markdownOrder: number,
    current?: () => boolean, projection?: SourceLocalInventoryProjection): Promise<SourceLocalDependencyInspection>;
  async inspectWithLocalDependencies(sourceId: string, order: number, markdownOrder: number,
    current: () => boolean, projection: SourceLocalInventoryProjection | undefined, cleanOnly: boolean,
    preflight?: "metadata"): Promise<RestartDependencyProbe>;
  async inspectWithLocalDependencies(sourceId: string, order: number, markdownOrder: number,
    current: () => boolean = () => true, projection?: SourceLocalInventoryProjection, cleanOnly = false,
    preflight?: "metadata"): Promise<RestartDependencyProbe> {
    const pass = projection ? this.localInventoryProjections.get(projection) : undefined;
    if (pass) pass.selection = undefined;
    let probeFailure: SourceReason | undefined;
    if (sourceCount(order) && sourceCount(markdownOrder) && !this.closed && current()) {
      try {
        const db = await this.open();
        if (db) {
          const activationRevision = this.sourceActivationRevision;
          const selected = await this.localDependencySelection(db, sourceId, current, true);
          // A broad pass may observe a sound owner whose ordinals need changing. Reuse its copied
          // head, then let ensure perform the original durable coordinate CAS. Only the captured
          // projection's final proof may publish readiness after a shifted native enumeration.
          const shifted = selected.owner && (selected.owner.order !== order || selected.owner.markdownOrder !== markdownOrder);
          const defer = shifted && !projection && preflight === "metadata";
          const observed = pass || defer ? selected.owner : null;
          const inspection = this.cleanLocalDependencyInspection(sourceId, selected, activationRevision,
            observed?.order ?? order, observed?.markdownOrder ?? markdownOrder, current);
          if (inspection) {
            if (defer) return {inspection, dependencyReason: "dependency-pending", deferredCoordinates: true};
            if (pass?.current() && pass.next === markdownOrder) pass.selection = {sourceId, selected, activationRevision};
            return { inspection, dependencyReason: "ready" };
          }
        }
      } catch (error) {
        // A failed optional selection cannot become a ready dependency proof after fallback IO.
        probeFailure = !current() || this.closed ? "cancelled" : errorReason(error, "dependency-invalid");
      }
    }
    if (cleanOnly) return probeFailure ? {failure: probeFailure} : null;
    const inspection = await this.inspect(sourceId, [], current);
    const dependencyReason = inspection.saved && inspection.head?.state === "complete"
      ? probeFailure ?? await this.ensureLocalDependencies(sourceId, order, markdownOrder, current)
      : inspection.reason === "ready" ? "unsaved" : inspection.reason;
    return { inspection, dependencyReason };
  }

  /** Account only committed revisions on this connection, under the same byte and count
   * allowance as the stronger owner receipts. No header or digest survives in this map. */
  private observeRangeWrite(db: IDBDatabase, revision: number, write: RestartRangeWrite): void {
    const capture = this.coordinateWindow;
    // An opening lookup can join a pending writer before it opens storage. Its
    // first selected root will already include that write. No ranges exist yet.
    if (!capture?.window || !capture.connection) return;
    capture.bytes += 192 + 2 * write.sourceId.length;
    if (capture.connection !== db || capture.writes.size + capture.replacements.size + capture.ranges.size >= SOURCE_MAX_BATCH_RECORDS
      || capture.bytes > SOURCE_DECODE_BUDGET_BYTES || capture.ranges.has(revision)) this.coordinateWindow = undefined;
    else capture.ranges.set(revision, write);
  }

  /** Track completed coordinate writes and attributed source replacements only during the
   * active comparison. Unknown, mixed, foreign or over-budget intervals never qualify for
   * point repair. No durable read, new store or long-lived writer log is required. */
  observeCoordinateChanges(window?: symbol): SourceCoordinateWindow {
    const capture = {writes: new Map<number, string>(), replacements: new Map<number, SourceRestartActivation>(),
      ranges: new Map<number, RestartRangeWrite>(), latest: 0, bytes: 0, window};
    this.coordinateWindow = capture;
    return {
      /** Reopening storage or overflowing this window retires even an otherwise quiet interval. */
      active: () => !this.closed && this.coordinateWindow === capture,
      /** An exact or latest local save can supersede an in-flight read. This hint alone
       * never certifies the root. The caller still verifies every intervening revision. */
      replacement: (sequence = capture.latest) => !this.closed && window && this.coordinateWindow === capture
        ? capture.replacements.get(sequence) : undefined,
      affected: (after, through) => {
        if (this.closed || this.coordinateWindow !== capture || !sourceCount(after) || !sourceCount(through)
          || through <= after || through - after > capture.writes.size) return null;
        const affected = new Set<string>();
        for (let revision = after + 1; revision <= through; revision++) {
          const owner = capture.writes.get(revision);
          if (!owner) return null;
          affected.add(owner);
        }
        return affected;
      },
      /** Every source activation advances both the primary sequence and projection revision
       * by exactly one. A coincident count alone cannot cover a gap in either sequence. */
      replacements: (sequence, revision, through) => {
        const distance = through.sequence - sequence;
        if (this.closed || !window || this.coordinateWindow !== capture || distance <= 0
          || distance > capture.replacements.size || through.revision - revision !== distance) return null;
        const rows: SourceRestartActivation[] = [];
        for (let offset = 1; offset <= distance; offset++) {
          const row = capture.replacements.get(sequence + offset);
          if (!row || row.projectionRevision !== revision + offset) return null;
          rows.push(row);
        }
        return rows;
      },
      /** Between parked attempts only, prove both contiguous streams independently.
       * This describes which keys changed, never which owners the new reader can trust. */
      rangeChanges: (sequence, revision, through) => {
        if (this.closed || !window || this.coordinateWindow !== capture) return "windowRetired";
        if (through.sequence <= sequence || through.sequence - sequence > SOURCE_MAX_BATCH_RECORDS) return "sequenceGap";
        if (through.revision <= revision || through.revision - revision > SOURCE_MAX_BATCH_RECORDS) return "projectionGap";
        const result: RestartRangeInterval = {keys: new Set(), live: new Map(), rangeOnly: false,
          insertions: 0, retirements: 0, coordinates: 0};
        for (let cursor = revision + 1; cursor <= through.revision; cursor++) {
          const owner = capture.writes.get(cursor);
          if (owner) { result.keys.add(owner); result.rangeOnly = true; result.coordinates++; continue; }
          const write = capture.ranges.get(cursor);
          if (write) {
            result.rangeOnly = true;
            if (write.kind === "identity") return "ownerChanged";
            if (write.kind !== "repair") {
              sequence++;
              if (write.sequence !== sequence) return "sequenceGap";
            }
            if (write.kind === "insert") result.insertions++;
            if (write.kind === "retire") { result.retirements++; result.live.delete(write.sourceId); }
            else if (write.nativeRevision !== undefined) result.live.set(write.sourceId, write.nativeRevision);
            result.keys.add(write.sourceId);
            continue;
          }
          const replacement = capture.replacements.get(sequence + 1);
          if (!replacement || replacement.projectionRevision !== cursor) {
            return sequence < through.sequence && !replacement ? "sequenceGap" : "projectionGap";
          }
          sequence++;
          result.keys.add(replacement.sourceId);
          result.live.set(replacement.sourceId, replacement.nativeRevision);
        }
        return sequence === through.sequence ? result : "sequenceGap";
      },
      close: () => {
        if (this.coordinateWindow === capture) this.coordinateWindow = undefined;
        capture.writes.clear(); capture.replacements.clear(); capture.ranges.clear();
      },
    };
  }

  /**
   * Backfill or verify a durable dependency owner without changing its source head. Clean checks
   * share a readonly owner/head selection; exceptional heads/overlays use ordinary inspection.
   * Coordinate CAS overlaps independent rereads within its transaction. Repair and legacy upgrade
   * retain all revision, sequence and cancellation fences. Restart repairs can collect their
   * own committed revisions one wave at a time without filling the foreground change window.
   */
  async ensureLocalDependencies(sourceId: string, order: number, markdownOrder: number, current: () => boolean = () => true,
    projection?: SourceLocalInventoryProjection, restartCommit?: SourceCoordinateCommit): Promise<SourceReason> {
    if (!sourceCount(order) || !sourceCount(markdownOrder) || this.closed || !current()) return "cancelled";
    const pass = projection ? this.localInventoryProjections.get(projection) : undefined;
    const observed = pass?.selection;
    if (pass) pass.selection = undefined;
    // Recheck native lifetime, repository activations and memory/deletion masks after the caller's
    // await. Another connection is still fenced by completeLocalDependencyInventory's sequence CAS.
    if (observed?.sourceId === sourceId && pass?.current()
      && this.cleanLocalDependencyInspection(sourceId, observed.selected, observed.activationRevision, order, markdownOrder, current)) {
      this.recordLocalDependencyProjection(projection, markdownOrder);
      return "ready";
    }
    const db = await this.open(); if (!db) return this.storage.unavailableReason?.() ?? "storage-unavailable";
    let stagingRevision: string | null = null;
    try {
      const activationRevision = this.sourceActivationRevision;
      let selected = observed?.sourceId === sourceId && pass?.current()
        && this.cleanLocalDependencyInspection(sourceId, observed.selected, observed.activationRevision,
          observed.selected.owner?.order ?? order, observed.selected.owner?.markdownOrder ?? markdownOrder, current)
        ? observed.selected : await this.localDependencySelection(db, sourceId, current, true);
      if (this.cleanLocalDependencyInspection(sourceId, selected, activationRevision, order, markdownOrder, current)) {
        this.recordLocalDependencyProjection(projection, markdownOrder);
        return "ready";
      }
      // Clean owners already have the selection needed below. Settlement is only necessary when
      // that selection contains repair work; reread after it because repair can replace the owner.
      if (selected.repair && !this.canDeferPrivateRepair(sourceId, selected)) {
        const settled = await this.settleLocalDependencyWork(db, sourceId, current);
        if (settled !== "ready") return settled;
        selected = await this.localDependencySelection(db, sourceId, current, true);
      }
      // Only a complete valid disk head can bypass inspection. Overlays may have appeared while
      // IDB was awaited; they must continue masking that head exactly as ordinary pin() does.
      const inspection: SourceInspection = selected.head && activationRevision === this.sourceActivationRevision && !this.memory.has(sourceId)
        && !this.unsaved.has(sourceId) && !this.pendingDeletes.has(sourceId)
        ? { head: selected.head, sequence: selected.head.sequence, saved: true,
          expected: expectation(selected.head), reason: "ready", families: {} }
        : await this.inspect(sourceId, [], current);
      if (!current() || this.closed) return "cancelled";
      const head = inspection.head;
      if (!inspection.saved || !head || inspection.sequence === null || head.state !== "complete") return inspection.reason;

      if (selected.owner) {
        if (selected.owner.state !== "complete" || selected.owner.sourceRevision !== head.sourceRevision
          || selected.owner.sequence !== inspection.sequence) return "dependency-invalid";
        if (selected.owner.version < SOURCE_LOCAL_DEPENDENCY_VERSION) {
          const upgraded = await this.upgradeLocalDependencyOwner(db, selected.owner, head, current);
          if (upgraded !== "ready") return upgraded;
          selected = await this.localDependencySelection(db, sourceId, current);
          if (!selected.owner || selected.owner.version !== SOURCE_LOCAL_DEPENDENCY_VERSION
            || selected.owner.sourceRevision !== head.sourceRevision || selected.owner.sequence !== inspection.sequence) return "dependency-invalid";
        }
        if (selected.owner.order === order && selected.owner.markdownOrder === markdownOrder) {
          this.recordLocalDependencyProjection(projection, markdownOrder);
          return "ready";
        }
        const coordinateRevision = await this.transaction(db, [SOURCE_LOCAL_OWNER_STORE, META_STORE, SOURCE_HEAD_STORE], "readwrite", sourceId, async (transaction) => {
          // Queue all three exact reads before awaiting a result. Each owner retains its own
          // atomic transaction, so cancellation and competing activations still fence this write.
          const [raw, rawOwner, rawState] = await Promise.all([
            unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId)),
            unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(sourceId)),
            unknownValue(transaction.objectStore(META_STORE).get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY)),
          ]);
          if (!current() || this.closed) throw new SourceFactError("cancelled");
          const rawHead = decodeSourceHead(raw);
          if (!rawHead || rawHead.sourceRevision !== head.sourceRevision || rawHead.sequence !== inspection.sequence
            || !validSourceLocalDependencyOwner(rawOwner) || rawOwner.sourceRevision !== head.sourceRevision
            || rawOwner.sequence !== inspection.sequence || !validSourceLocalDependencyState(rawState)) throw new SourceFactError("superseded");
          transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).put({ ...rawOwner, order, markdownOrder });
          transaction.objectStore(META_STORE).put({ ...rawState, revision: rawState.revision + 1 });
          return rawState.revision + 1;
        });
        // Only a successful transaction completion establishes the revision. An awaited
        // cancellation may still leave a committed write visible to the restart reader.
        const capture = this.coordinateWindow;
        if (capture && restartCommit && capture.window === restartCommit.window && capture.connection === db) {
          restartCommit.revision = coordinateRevision;
        } else if (capture) {
          capture.bytes += 128 + 2 * sourceId.length;
          if (capture.connection !== db || capture.writes.size + capture.replacements.size + capture.ranges.size >= SOURCE_MAX_BATCH_RECORDS || capture.bytes > SOURCE_DECODE_BUDGET_BYTES
            || capture.writes.has(coordinateRevision)) this.coordinateWindow = undefined;
          else capture.writes.set(coordinateRevision, sourceId);
        }
        if (!current()) return "cancelled";
        this.recordLocalDependencyProjection(projection, markdownOrder);
        return "ready";
      }
      if (selected.state.complete) return "dependency-invalid";

      stagingRevision = head.sourceRevision; this.localStaging.set(sourceId, stagingRevision);
      let rows: SourceLocalDependencyRow[] = []; let bytes = 0; let records = 0; let digest = "0".repeat(64);
      const flush = async (): Promise<void> => {
        if (!rows.length) return;
        const page = rows; rows = []; bytes = 0;
        await this.stageLocalDependencies(db, page, current);
        digest = await this.runtime.digest(digest + JSON.stringify(page.map((row) => row.key)));
        await this.runtime.yield();
        if (!current() || this.closed) throw new SourceFactError("cancelled");
      };
      const add = async (key: string): Promise<void> => {
        const row: SourceLocalDependencyRow = { version: 1, sourceId, sourceRevision: head.sourceRevision, index: records, key };
        const rowBytes = encodedBytes(JSON.stringify(row)) + 1;
        if (rowBytes > SOURCE_MAX_RECORD_BYTES) throw new SourceFactError("decode-budget");
        if (rows.length && (rows.length >= SOURCE_MAX_BATCH_RECORDS || bytes + rowBytes > SOURCE_CHUNK_TARGET_BYTES)) await flush();
        rows.push(row); bytes += rowBytes; records += 1;
        if (rows.length >= SOURCE_MAX_BATCH_RECORDS || bytes >= SOURCE_CHUNK_TARGET_BYTES) await flush();
      };
      for (const key of sourceLocalStructuralBaseKeys(sourceId, head.physical.path)) await add(key);
      const read = await this.readSelected(sourceId, (stamp) => stamp.saved && stamp.sequence === inspection.sequence
        && stamp.head.sourceRevision === head.sourceRevision ? "ready" : "superseded", async (reader) => {
        for (const family of SOURCE_FAMILIES) {
          const reason = await reader.visit(family, async (familyRows) => {
            for (const record of familyRows) for (const key of sourceLocalStoredDependencyKeys(head.physical.path, record)) await add(key);
            return current();
          });
          if (reason !== "ready") throw new SourceFactError(reason, family);
        }
        return true;
      }, current);
      if (read.outcome !== "ready") return read.reason;
      await flush();
      if (!records) throw new SourceFactError("dependency-invalid");

      const selectedByThisCall = await this.transaction(db,
        [SOURCE_LOCAL_DEPENDENCY_STORE, SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE, META_STORE, SOURCE_HEAD_STORE],
        "readwrite", sourceId, async (transaction) => {
          const rawHead = decodeSourceHead(await unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId)));
          const rawState = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
          const rawOwner = await unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(sourceId));
          const rawRepair = await unknownValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).get(sourceId));
          const staging = rawRepair === undefined ? null
            : validSourceLocalDependencyRepair(rawRepair) && this.isLocalDependencyStaging(rawRepair) ? rawRepair : null;
          if (!rawHead || rawHead.sourceRevision !== head.sourceRevision || rawHead.sequence !== inspection.sequence
            || !validSourceLocalDependencyState(rawState) || rawState.complete || !staging
            || staging.fromRevision !== head.sourceRevision || staging.fromRecords !== records) throw new SourceFactError("superseded");
          if (rawOwner !== undefined) {
            if (!validSourceLocalDependencyOwner(rawOwner) || rawOwner.version !== SOURCE_LOCAL_DEPENDENCY_VERSION
              || rawOwner.sourceRevision !== head.sourceRevision || rawOwner.sequence !== inspection.sequence || rawOwner.state !== "complete") throw new SourceFactError("superseded");
            if (rawOwner.order !== order || rawOwner.markdownOrder !== markdownOrder) {
              transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).put({ ...rawOwner, order, markdownOrder });
              transaction.objectStore(META_STORE).put({ ...rawState, revision: rawState.revision + 1 });
            }
            transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).delete(sourceId);
            return false;
          }
          transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).put({ version: SOURCE_LOCAL_DEPENDENCY_VERSION, sourceId, sourceRevision: head.sourceRevision, state: "complete",
            sequence: inspection.sequence, order, markdownOrder, records, digest } satisfies SourceLocalDependencyOwner);
          transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).put({ version: 1, sourceId, fromRevision: null, fromRecords: 0, fromIndex: 0,
            toRevision: head.sourceRevision, toRecords: records, toIndex: 0 } satisfies SourceLocalDependencyRepair);
          transaction.objectStore(META_STORE).put({ ...rawState, revision: rawState.revision + 1,
            pending: rawState.pending + 1 } satisfies SourceLocalDependencyState);
          return true;
        });
      if (selectedByThisCall) {
        const repaired = await this.repairLocalDependencies(db, sourceId, current);
        if (repaired !== "ready") return repaired;
      }
      if (!current()) return "cancelled";
      this.recordLocalDependencyProjection(projection, markdownOrder);
      return "ready";
    } catch (error) { return !current() || this.closed ? "cancelled" : errorReason(error, "dependency-invalid"); }
    finally { if (stagingRevision !== null && this.localStaging.get(sourceId) === stagingRevision) this.localStaging.delete(sourceId); }
  }

  /**
   * Begin the acquisition owner's captured all-Markdown pass without changing selected authority.
   * The final global source sequence admits this repository's current-version canonical activations
   * and rejects a different connection's writes; each checked owner advances one exact ordinal.
   */
  async beginLocalDependencyInventoryProjection(total: number, current: () => boolean): Promise<SourceLocalInventoryProjection> {
    if (!sourceCount(total) || !current() || this.closed) throw new SourceFactError("cancelled");
    const db = await this.open();
    if (!db) throw new SourceFactError(this.storage.unavailableReason?.() ?? "storage-unavailable");
    const sequence = await this.transaction(db, [META_STORE], "readonly", "", async (transaction) => {
      const raw = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
      if (raw !== undefined && (!sourceObject(raw) || raw.key !== SOURCE_SEQUENCE_KEY || !sourceCount(raw.value)
        || Object.keys(raw).length !== 2)) throw new SourceFactError("dependency-invalid");
      return sourceObject(raw) && sourceCount(raw.value) ? raw.value : 0;
    });
    if (!current() || this.closed) throw new SourceFactError("cancelled");
    const token: SourceLocalInventoryProjection = { ownerVersion: SOURCE_LOCAL_DEPENDENCY_VERSION };
    this.localInventoryProjections.set(token, { total, next: 0, sequence, activations: this.sourceActivationRevision, current });
    return token;
  }

  /** Advance an owned pass only after the exact selected current-version owner was authenticated. */
  private recordLocalDependencyProjection(token: SourceLocalInventoryProjection | undefined, markdownOrder: number): void {
    if (!token) return;
    const pass = this.localInventoryProjections.get(token);
    if (!pass || !pass.current() || pass.next !== markdownOrder || pass.next >= pass.total || this.closed) {
      throw new SourceFactError("superseded");
    }
    pass.next += 1;
  }

  /** Publish closed-world local lookup readiness only after all resumable count journals have completed. */
  async completeLocalDependencyInventory(current: () => boolean = () => true,
    projection?: SourceLocalInventoryProjection): Promise<SourceReason> {
    try {
      this.localDependencyAvailable(current);
      const pass = projection ? this.localInventoryProjections.get(projection) : null;
      if (projection && (!pass || pass.next !== pass.total || !pass.current())) return "dependency-pending";
      const db = await this.open(); if (!db) return this.storage.unavailableReason?.() ?? "storage-unavailable";
      const repaired = await this.repairAllLocalDependencies(db, current);
      if (repaired.reason !== "ready") return repaired.reason;
      await this.transaction(db, [META_STORE, SOURCE_LOCAL_REPAIR_STORE], "readwrite", "", async (transaction) => {
        const raw = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
        const state = raw === undefined ? sourceLocalDependencyState() : validSourceLocalDependencyState(raw) ? raw : null;
        if (!state || state.pending !== 0 || pass && !pass.current()) throw new SourceFactError("dependency-invalid");
        if (pass) {
          const sequence = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
          const actual = sequence === undefined ? 0 : sourceObject(sequence) && sequence.key === SOURCE_SEQUENCE_KEY
            && sourceCount(sequence.value) && Object.keys(sequence).length === 2 ? sequence.value : -1;
          if (actual !== pass.sequence + this.sourceActivationRevision - pass.activations) throw new SourceFactError("superseded");
        }
        const pending = await requestValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).count());
        if (pending !== 0) {
          const sequence = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
          const primaryState = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_DEPENDENCY_STATE_KEY));
          if (!validSourceDependencyState(primaryState) || primaryState.dirty !== 0 || !repaired.deferred || !state.complete || state.pending !== 0 || state.revision !== repaired.deferred.revision
            || pending !== repaired.deferred.count || !sourceObject(sequence) || sequence.key !== SOURCE_SEQUENCE_KEY
            || !sourceCount(sequence.value) || Object.keys(sequence).length !== 2 || sequence.value !== repaired.deferred.sequence) throw new SourceFactError("dependency-invalid");
          if (!pass || state.version === SOURCE_LOCAL_STATE_VERSION) return;
        }
        const version = pass ? SOURCE_LOCAL_STATE_VERSION : state.version;
        transaction.objectStore(META_STORE).put({ ...state, version,
          revision: state.revision + (state.complete && state.version === version ? 0 : 1), complete: true });
      });
      return current() ? "ready" : "cancelled";
    } catch (error) { return errorReason(error, "dependency-invalid"); }
  }

  /**
   * Read closed-world dependency-owner counts for optional work admission, without enumerating
   * memberships, heads or source families. Counts are conservative contributor bounds, not semantic
   * degree or incidence certificates. The later canonical lookup still authenticates every selected
   * owner and count; malformed/pending/currentness failures never return a partial count prefix.
   */
  async lookupLocalDependencyCounts(keys: readonly string[], current: () => boolean = () => true,
    requireCurrentProjection: SourceLocalProjectionRequirement = false): Promise<SourceLocalDependencyLookupResult<Readonly<{
      fence: Readonly<{ revision: number; sequence: number }>;
      counts: readonly Readonly<{ key: string; owners: number }>[];
      work: Readonly<{ keys: number; keyPages: number }>;
    }>>> {
    try {
      this.localDependencyAvailable(current);
      if (!keys.length || keys.length * 128 > SOURCE_DECODE_BUDGET_BYTES) throw new SourceFactError("unsupported-scope");
      let retainedBytes = 0;
      for (const key of keys) {
        if (typeof key !== "string" || !key) throw new SourceFactError("unsupported-scope");
        retainedBytes += 2 * key.length + 128;
        if (retainedBytes > SOURCE_DECODE_BUDGET_BYTES) throw new SourceFactError("decode-budget");
      }
      const requestedKeys = [...keys];
      if (new Set(requestedKeys).size !== requestedKeys.length) throw new SourceFactError("unsupported-scope");
      const db = await this.open(); if (!db) return selectedSourceFailure(this.storage.unavailableReason?.() ?? "storage-unavailable");
      const fence = await this.transaction(db, [META_STORE], "readonly", "", async (transaction) => {
        const meta = transaction.objectStore(META_STORE);
        const rawState = await unknownValue(meta.get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
        const sequenceRecord = await unknownValue(meta.get(SOURCE_SEQUENCE_KEY));
        if (!validSourceLocalDependencyState(rawState) || !rawState.complete || rawState.pending !== 0
          || !sourceLocalStateCoversProjection(rawState, requireCurrentProjection)) throw new SourceFactError("dependency-pending");
        if (sequenceRecord !== undefined && (!sourceObject(sequenceRecord) || sequenceRecord.key !== SOURCE_SEQUENCE_KEY
          || !sourceCount(sequenceRecord.value))) throw new SourceFactError("dependency-invalid");
        return { revision: rawState.revision, sequence: sourceObject(sequenceRecord) && sourceCount(sequenceRecord.value) ? sequenceRecord.value : 0 };
      });
      const counts: Array<Readonly<{ key: string; owners: number }>> = [];
      let keyPages = 0;
      for (let offset = 0; offset < requestedKeys.length; offset += SOURCE_MAX_BATCH_RECORDS) {
        this.localDependencyAvailable(current);
        const page = requestedKeys.slice(offset, offset + SOURCE_MAX_BATCH_RECORDS);
        const entries = await this.transaction(db, [META_STORE, SOURCE_LOCAL_KEY_STORE], "readonly", "", async (transaction) => {
          const meta = transaction.objectStore(META_STORE);
          const state = await unknownValue(meta.get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
          const sequenceRecord = await unknownValue(meta.get(SOURCE_SEQUENCE_KEY));
          const sequence = sequenceRecord === undefined ? 0
            : sourceObject(sequenceRecord) && sequenceRecord.key === SOURCE_SEQUENCE_KEY && sourceCount(sequenceRecord.value) ? sequenceRecord.value : -1;
          if (!validSourceLocalDependencyState(state) || !state.complete || state.pending !== 0
            || !sourceLocalStateCoversProjection(state, requireCurrentProjection)
            || state.revision !== fence.revision || sequence !== fence.sequence) throw new SourceFactError("superseded");
          return Promise.all(page.map(/** Read only the selected count ledger; do not materialize owner memberships. */
            async (key) => {
            const value = await unknownValue(transaction.objectStore(SOURCE_LOCAL_KEY_STORE).get(key));
            if (value === undefined) return { key, owners: 0 };
            if (!validSourceLocalDependencyKeyState(value) || value.key !== key) throw new SourceFactError("dependency-invalid");
            return { key, owners: value.count };
          }));
        });
        counts.push(...entries); keyPages++;
        if (offset + SOURCE_MAX_BATCH_RECORDS < requestedKeys.length) {
          await this.runtime.yield(); this.localDependencyAvailable(current);
        }
      }
      const checked = await this.validateLocalDependencies(fence, [], current, requireCurrentProjection);
      if (checked !== "ready") throw new SourceFactError(checked);
      this.localDependencyAvailable(current);
      return { outcome: "ready", value: { fence, counts, work: { keys: requestedKeys.length, keyPages } } };
    } catch (error) { return selectedSourceFailure(errorReason(error, "dependency-invalid")); }
  }

  /** Authenticated source-local lookup. Hot keys continue in bounded pages and publish only after a final fence check. */
  async lookupLocalDependencies(keys: readonly string[], current: () => boolean = () => true,
    requireCurrentProjection: SourceLocalProjectionRequirement = false): Promise<SourceLocalDependencyLookupResult<Readonly<{
    fence: Readonly<{ revision: number; sequence: number }>; sources: readonly SelectedSourceStamp[]; orders: readonly number[];
    markdownOrders: readonly number[];
    work: Readonly<{ keys: number; keyPages: number; pages: number; rows: number; owners: number; yields: number; peakItems: number; peakBytes: number }>;
  }>>> {
    try {
      this.localDependencyAvailable(current);
      // Snapshot caller-owned key membership before R3 continuation yields can interleave mutation.
      const requestedKeys = [...keys];
      if (!requestedKeys.length || new Set(requestedKeys).size !== requestedKeys.length) throw new SourceFactError("unsupported-scope");
      const db = await this.open(); if (!db) return selectedSourceFailure(this.storage.unavailableReason?.() ?? "storage-unavailable");
      const fence = await this.transaction(db, [META_STORE], "readonly", "", async (transaction) => {
        const meta = transaction.objectStore(META_STORE);
        const rawState = await unknownValue(meta.get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
        const sequenceRecord = await unknownValue(meta.get(SOURCE_SEQUENCE_KEY));
        if (!validSourceLocalDependencyState(rawState) || !rawState.complete || rawState.pending !== 0
            || !sourceLocalStateCoversProjection(rawState, requireCurrentProjection)) throw new SourceFactError("dependency-pending");
        if (sequenceRecord !== undefined && (!sourceObject(sequenceRecord) || sequenceRecord.key !== SOURCE_SEQUENCE_KEY
          || !sourceCount(sequenceRecord.value))) throw new SourceFactError("dependency-invalid");
        const sequence = sourceObject(sequenceRecord) && sourceCount(sequenceRecord.value) ? sequenceRecord.value : 0;
        return { revision: rawState.revision, sequence };
      });
      const counts = new Map<string, number>();
      let keyPages = 0, yields = 0;
      for (let offset = 0; offset < requestedKeys.length; offset += SOURCE_MAX_BATCH_RECORDS) {
        const page = requestedKeys.slice(offset, offset + SOURCE_MAX_BATCH_RECORDS);
        const pageCounts = await this.transaction(db, [META_STORE, SOURCE_LOCAL_KEY_STORE], "readonly", "", async (transaction) => {
          const meta = transaction.objectStore(META_STORE);
          const rawState = await unknownValue(meta.get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
          const sequenceRecord = await unknownValue(meta.get(SOURCE_SEQUENCE_KEY));
          const sequence = sequenceRecord === undefined ? 0
            : sourceObject(sequenceRecord) && sequenceRecord.key === SOURCE_SEQUENCE_KEY && sourceCount(sequenceRecord.value) ? sequenceRecord.value : -1;
          if (!validSourceLocalDependencyState(rawState) || !rawState.complete || rawState.pending !== 0
            || !sourceLocalStateCoversProjection(rawState, requireCurrentProjection)
            || rawState.revision !== fence.revision || sequence !== fence.sequence) throw new SourceFactError("superseded");
          return Promise.all(page.map(async (key) => {
            const rawKey = await unknownValue(transaction.objectStore(SOURCE_LOCAL_KEY_STORE).get(key));
            const keyState = rawKey === undefined ? { version: 1 as const, key, count: 0 }
              : validSourceLocalDependencyKeyState(rawKey) && rawKey.key === key ? rawKey : null;
            if (!keyState) throw new SourceFactError("dependency-invalid");
            return [key, keyState.count] as const;
          }));
        });
        keyPages += 1;
        for (const [key, count] of pageCounts) counts.set(key, count);
        if (!current() || this.closed) throw new SourceFactError("cancelled");
        if (offset + SOURCE_MAX_BATCH_RECORDS < requestedKeys.length) {
          yields += 1; await this.runtime.yield();
          if (!current() || this.closed) throw new SourceFactError("cancelled");
        }
      }

      const keyBytes = requestedKeys.reduce(
        /** Count keys and count-map entries once, independently of membership page count. */
        (total, value) => total + 2 * value.length + 128, 0);
      if (keyBytes > SOURCE_DECODE_BUDGET_BYTES) throw new SourceFactError("decode-budget");
      const selected = new Map<string, { stamp: SelectedSourceStamp; order: number; markdownOrder: number }>();
      let pagesVisited = 0, rowsVisited = 0, peakItems = 0, peakBytes = 0, retainedBytes = 0;
      for (const key of requestedKeys) {
        let after: IDBValidKey | null = null, active = 0;
        while (current() && !this.closed) {
          const page = await this.transaction(db,
            [META_STORE, SOURCE_LOCAL_DEPENDENCY_STORE, SOURCE_LOCAL_OWNER_STORE, SOURCE_HEAD_STORE], "readonly", "", async (transaction) => {
              const meta = transaction.objectStore(META_STORE);
              const rawState = await unknownValue(meta.get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
              const sequenceRecord = await unknownValue(meta.get(SOURCE_SEQUENCE_KEY));
              const sequence = sequenceRecord === undefined ? 0
                : sourceObject(sequenceRecord) && sequenceRecord.key === SOURCE_SEQUENCE_KEY && sourceCount(sequenceRecord.value) ? sequenceRecord.value : -1;
              if (!validSourceLocalDependencyState(rawState) || !rawState.complete || rawState.pending !== 0
            || !sourceLocalStateCoversProjection(rawState, requireCurrentProjection)
                || rawState.revision !== fence.revision || sequence !== fence.sequence) throw new SourceFactError("superseded");
              return new Promise<{ next: IDBValidKey | null; done: boolean; entries: Array<{ row: SourceLocalDependencyRow;
                owner: SourceLocalDependencyOwner | null; head: SourceHead | null }> }>((resolve, reject) => {
                const entries: Array<{ row: SourceLocalDependencyRow; owner: SourceLocalDependencyOwner | null; head: SourceHead | null }> = [];
                let visited = 0, pageBytes = 0; let next: IDBValidKey | null = null;
                const range = IDBKeyRange.bound(after ?? [key], [key, []], after !== null, true);
                const request = transaction.objectStore(SOURCE_LOCAL_DEPENDENCY_STORE).index(SOURCE_LOCAL_LOOKUP_INDEX).openCursor(range);
                request.onerror = () => reject(request.error ?? new SourceFactError("read-error"));
                request.onsuccess = () => {
                  const cursor = request.result;
                  if (!cursor) { resolve({ next, done: true, entries }); return; }
                  const row: unknown = cursor.value;
                  if (!validSourceLocalDependencyRow(row) || row.key !== key) { reject(new SourceFactError("dependency-invalid")); return; }
                  next = cursor.key; visited += 1;
                  const ownerRequest = transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(row.sourceId);
                  ownerRequest.onerror = () => reject(ownerRequest.error ?? new SourceFactError("read-error"));
                  ownerRequest.onsuccess = () => {
                    const rawOwner: unknown = ownerRequest.result;
                    const owner = rawOwner === undefined ? null : validSourceLocalDependencyOwner(rawOwner) ? rawOwner : null;
                    if (rawOwner !== undefined && !owner) { reject(new SourceFactError("dependency-invalid")); return; }
                    const headRequest = transaction.objectStore(SOURCE_HEAD_STORE).get(row.sourceId);
                    headRequest.onerror = () => reject(headRequest.error ?? new SourceFactError("read-error"));
                    headRequest.onsuccess = () => {
                      const rawHead: unknown = headRequest.result;
                      const head = decodeSourceHead(rawHead);
                      if (rawHead !== undefined && !head) { reject(new SourceFactError("dependency-invalid")); return; }
                      const entry = { row, owner, head };
                      const size = 2 * estimateReferenceRecordBytes(entry) + 128;
                      if (size > SOURCE_DECODE_BUDGET_BYTES) { reject(new SourceFactError("decode-budget")); return; }
                      pageBytes += size; entries.push(entry);
                      if (visited >= SOURCE_MAX_BATCH_RECORDS || pageBytes >= SOURCE_CHUNK_TARGET_BYTES) resolve({ next, done: false, entries }); else cursor.continue();
                    };
                  };
                };
              });
            });
          pagesVisited += 1;
          rowsVisited += page.entries.length;
          for (const entry of page.entries) {
            const { row, owner, head } = entry;
            if (!owner || !head || owner.state !== "complete" || head.state !== "complete"
              || owner.sourceRevision !== row.sourceRevision || head.sourceRevision !== row.sourceRevision || head.sequence !== owner.sequence) continue;
            if (!sourceLocalOwnerCoversProjection(owner, requireCurrentProjection)) throw new SourceFactError("dependency-invalid");
            active += 1;
            const stamp: SelectedSourceStamp = { head, sequence: head.sequence, saved: true };
            const prior = selected.get(row.sourceId);
            if (prior && prior.stamp.head.sourceRevision !== head.sourceRevision) throw new SourceFactError("dependency-invalid");
            if (!prior) {
              // Full family manifests, physical/host coordinates and map/array entries remain live.
              retainedBytes += 2 * estimateReferenceRecordBytes(stamp) + 256;
              if (retainedBytes > 256 * 1024 * 1024) throw new SourceFactError("decode-budget");
              selected.set(row.sourceId, { stamp, order: owner.order, markdownOrder: owner.markdownOrder });
            }
          }
          peakItems = Math.max(peakItems, selected.size);
          const pageBytes = page.entries.reduce(
            /** Include the currently decoded membership page and all its full heads/families. */
            (total, entry) => total + 2 * estimateReferenceRecordBytes(entry) + 128, 0);
          peakBytes = Math.max(peakBytes, retainedBytes + pageBytes + keyBytes + 32 * selected.size);
          if (!current() || this.closed) throw new SourceFactError("cancelled");
          if (page.done || page.next === null) break;
          if (after !== null && indexedDB.cmp(page.next, after) === 0) throw new SourceFactError("dependency-invalid");
          after = page.next;
          yields += 1;
          await this.runtime.yield();
        }
        if (!current() || this.closed) throw new SourceFactError("cancelled");
        if (active !== counts.get(key)) throw new SourceFactError("dependency-invalid");
      }
      const ordered = [...selected.values()].sort((a, b) => a.order - b.order || a.stamp.head.sourceId.localeCompare(b.stamp.head.sourceId));
      selected.clear(); counts.clear();
      const sources = ordered.map((entry) => entry.stamp);
      const fenceReason = await this.validateLocalDependencies(fence, sources, current, requireCurrentProjection);
      if (fenceReason !== "ready") throw new SourceFactError(fenceReason);
      return { outcome: "ready", value: { fence, sources,
        orders: ordered.map((entry) => entry.order), markdownOrders: ordered.map((entry) => entry.markdownOrder),
        work: { keys: requestedKeys.length, keyPages, pages: pagesVisited, rows: rowsVisited, owners: ordered.length,
          yields, peakItems, peakBytes } } };
    } catch (error) { return selectedSourceFailure(errorReason(error, "dependency-invalid")); }
  }

  /** Revalidate a local lookup certificate after compiler/policy awaits without rebuilding anything. */
  async validateLocalDependencies(fence: Readonly<{ revision: number; sequence: number }>, stamps: readonly SelectedSourceStamp[],
    current: () => boolean = () => true, requireCurrentProjection: SourceLocalProjectionRequirement = false): Promise<SourceReason> {
    try {
      this.localDependencyAvailable(current);
      const db = await this.open(); if (!db) return this.storage.unavailableReason?.() ?? "storage-unavailable";
      const same = await this.transaction(db, [META_STORE], "readonly", "", async (transaction) => {
        const state = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY));
        const seq = await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
        return validSourceLocalDependencyState(state) && state.complete && state.pending === 0
          && sourceLocalStateCoversProjection(state, requireCurrentProjection) && state.revision === fence.revision
          && (seq === undefined ? 0 : sourceObject(seq) && sourceCount(seq.value) ? seq.value : -1) === fence.sequence;
      });
      if (!same) return "superseded";
      const selected = await this.validateSelections(stamps, current);
      if (selected.reason !== "ready") return selected.reason;
      this.localDependencyAvailable(current);
      return "ready";
    } catch (error) { return errorReason(error, "dependency-invalid"); }
  }

  /**
   * Stream unique dependency owners. Each page is filtered against heads in the same transaction;
   * staging and old revisions cannot both contribute. Consumers must still inspect source/family
   * validity before interpretation. This method returns dependencies, never semantic contributions.
   */
  async querySources(kind: SourcePostingKind, key: string, consume: (sourceIds: readonly string[]) => Promise<boolean> | boolean,
    current: () => boolean = () => true): Promise<boolean> {
    const seen = new Set<string>();
    let incomplete = [...this.unsaved].some((id) => !this.memory.has(id) && !this.pendingDeletes.has(id));
    // Unsaved current facts mask an older disk head using the same activated-view boundary.
    for (const source of this.memory.values()) {
      if (!current() || this.closed) return false;
      if (!source.current()) { incomplete = true; continue; }
      if (source.head.state !== "complete" || this.pendingDeletes.has(source.head.sourceId)) continue;
      let matched = false;
      let scanned = 0;
      for (const posting of source.postings.values()) {
        if (posting.kind === kind && posting.key === key) { matched = true; break; }
        if (++scanned % SOURCE_MAX_BATCH_RECORDS === 0) {
          await this.runtime.yield();
          if (!current() || this.closed) return false;
        }
      }
      if (this.memory.get(source.head.sourceId) !== source || !source.current()) { incomplete = true; continue; }
      if (matched) {
        seen.add(source.head.sourceId);
        if (!(await consume([source.head.sourceId]))) return false;
      }
    }
    const db = await this.open(); if (!db) return false;
    let after: IDBValidKey | null = null;
    try {
      while (current() && !this.closed) {
        const page = await this.transaction(db, [SOURCE_POSTING_STORE, SOURCE_HEAD_STORE], "readonly", "", (transaction) =>
          new Promise<{ ids: string[]; next: IDBValidKey | null }>((resolve, reject) => {
            const ids: string[] = []; let visited = 0; let next: IDBValidKey | null = null;
            const request = transaction.objectStore(SOURCE_POSTING_STORE).index(SOURCE_LOOKUP_INDEX).openCursor(IDBKeyRange.bound(after ?? [kind, key], [kind, key, []], after !== null, true));
            request.onerror = () => reject(request.error ?? new SourceFactError("read-error"));
            request.onsuccess = () => {
              const cursor = request.result;
              if (!cursor) { resolve({ ids, next }); return; }
              const raw: unknown = cursor.value;
              next = cursor.key; visited += 1;
              /** Advance only after this posting has been checked against the currently selected head. */
              const advance = (): void => { if (visited >= SOURCE_MAX_BATCH_RECORDS) resolve({ ids, next }); else cursor.continue(); };
              if (!validSourcePosting(raw) || raw.kind !== kind || raw.key !== key) { incomplete = true; advance(); return; }
              if (seen.has(raw.sourceId) || this.memory.has(raw.sourceId) || this.unsaved.has(raw.sourceId) || this.pendingDeletes.has(raw.sourceId)) { advance(); return; }
              const headRequest = transaction.objectStore(SOURCE_HEAD_STORE).get(raw.sourceId);
              headRequest.onerror = () => reject(headRequest.error ?? new SourceFactError("read-error"));
              headRequest.onsuccess = () => {
                const head = decodeSourceHead(headRequest.result);
                if (!head && headRequest.result !== undefined) incomplete = true;
                const manifest = head?.families[raw.family];
                if (head?.state === "complete" && manifest?.revision === raw.revision && raw.index < manifest.postings) { seen.add(raw.sourceId); ids.push(raw.sourceId); }
                advance();
              };
            };
          }));
        if (!current() || this.closed || !(await consume(page.ids))) return false;
        if (page.next === null || after !== null && indexedDB.cmp(page.next, after) === 0) {
          incomplete ||= [...this.unsaved].some((id) => !this.memory.has(id) && !this.pendingDeletes.has(id));
          return !incomplete && current() && !this.closed;
        }
        after = page.next;
        await this.runtime.yield();
      }
      return false;
    } catch { return false; }
  }
  /** Resume a cache-only posting traversal without recollecting previous pages or retaining an
   * unbounded seen set. Disk lookup keys group source IDs, allowing constant-space deduplication.
   * Every yield bounds examined postings/overlay steps, including pages containing no matches.
   * The caller must fence source/configuration revisions between requests and close the iterator.
   * Exhaustion proves only this posting's observed completeness, never whole-vault coverage. */
  async *sourcePostingPages(kind: SourcePostingKind, key: string, current: () => boolean):
    AsyncGenerator<Readonly<{ids:readonly string[];exhausted:boolean;complete:boolean;scanned:number;changed?:boolean;validate:()=>Promise<boolean>}>,void> {
    const openingEpoch=this.sourcePostingEpoch,openingActivation=this.sourceActivationRevision;
    /** A resumed cursor cannot continue across an in-process source-mask or durable activation. */
    const unchanged=():boolean=>openingEpoch===this.sourcePostingEpoch&&openingActivation===this.sourceActivationRevision;
    if(!current()||this.closed)return;
    const db=await this.open();
    /** Observe one durable source coordinate without acquiring sources or retaining a transaction. */
    const readSequence=async():Promise<number|null>=>!db?null:this.transaction(db,[META_STORE],'readonly','',async transaction=>{
      const raw=await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
      return raw===undefined?0:sourceObject(raw)&&sourceCount(raw.value)?raw.value:null;
    });
    let sequence:number|null=null;
    try{sequence=await readSequence();}catch{sequence=null;}
    /** Validate after selected metadata awaits and pending-only continuations. Public publication
     * coordinates alone do not observe background source activation or another storage owner.
     * No closure escapes the internal repository/pager boundary or requests missing source work. */
    const validate=async():Promise<boolean>=>{
      if(!current()||this.closed||!unchanged())return false;
      if(!db)return true;
      try{const observed=await readSequence();return sequence!==null&&observed===sequence&&current()&&!this.closed&&unchanged();}catch{return false;}
    };
    let incomplete=false,steps=0;
    for(const id of this.unsaved){
      if(!current()||this.closed)return;
      if(!unchanged()){yield {ids:[],exhausted:true,complete:false,scanned:0,changed:true,validate};return;}
      if(!this.memory.has(id)&&!this.pendingDeletes.has(id))incomplete=true;
      if(++steps>=128){yield {ids:[],exhausted:false,complete:false,scanned:steps,validate};steps=0;}
    }
    for(const source of this.memory.values()){
      if(!current()||this.closed)return;
      if(!unchanged()){yield {ids:[],exhausted:true,complete:false,scanned:0,changed:true,validate};return;}
      if(++steps>=128){yield {ids:[],exhausted:false,complete:false,scanned:steps,validate};steps=0;}
      if(!source.current()){incomplete=true;continue;}
      if(source.head.state!=='complete'||this.pendingDeletes.has(source.head.sourceId))continue;
      let matched=false;
      for(const posting of source.postings.values()){
        if(!current()||this.closed)return;
        if(!unchanged()){yield {ids:[],exhausted:true,complete:false,scanned:0,changed:true,validate};return;}
        matched=posting.kind===kind&&posting.key===key;
        steps++;
        if(matched||steps>=128){
          const valid=this.memory.get(source.head.sourceId)===source&&source.current();
          if(!valid)incomplete=true;
          yield {ids:matched&&valid?[source.head.sourceId]:[],exhausted:false,complete:false,scanned:steps,validate};steps=0;
        }
        if(matched)break;
      }
    }
    if(steps){yield {ids:[],exhausted:false,complete:false,scanned:steps,validate};steps=0;}
    if(!unchanged()){yield {ids:[],exhausted:true,complete:false,scanned:0,changed:true,validate};return;}
    if(!db){yield {ids:[],exhausted:true,complete:false,scanned:0,validate};return;}
    let after:IDBValidKey|null=null,lastSource:string|null=null;
    try {
      while(current()&&!this.closed){
        const page=await this.transaction(db,[SOURCE_POSTING_STORE,SOURCE_HEAD_STORE,META_STORE],'readonly','',async transaction=>{
          const raw=await unknownValue(transaction.objectStore(META_STORE).get(SOURCE_SEQUENCE_KEY));
          const observed=raw===undefined?0:sourceObject(raw)&&sourceCount(raw.value)?raw.value:null;
          if(observed===null||sequence!==observed)return {ids:[],next:null,scanned:0,ended:true,changed:true};
          return new Promise<{ids:string[];next:IDBValidKey|null;scanned:number;ended:boolean;changed?:boolean}>((resolve,reject)=>{
            const ids:string[]=[];let scanned=0,next:IDBValidKey|null=null;
            const request=transaction.objectStore(SOURCE_POSTING_STORE).index(SOURCE_LOOKUP_INDEX)
              .openCursor(IDBKeyRange.bound(after??[kind,key],[kind,key,[]],after!==null,true));
            request.onerror=()=>reject(request.error??new SourceFactError('read-error'));
            request.onsuccess=()=>{
              const cursor=request.result;
              if(!cursor){resolve({ids,next,scanned,ended:true});return;}
              next=cursor.key;scanned++;
              /** Stop before the next record; the opaque IDB key resumes in the same lookup order. */
              const advance=():void=>{if(scanned>=128)resolve({ids,next,scanned,ended:false});else cursor.continue();};
              const raw:unknown=cursor.value;
              if(!validSourcePosting(raw)||raw.kind!==kind||raw.key!==key){incomplete=true;advance();return;}
              if(raw.sourceId===lastSource||this.memory.has(raw.sourceId)||this.unsaved.has(raw.sourceId)||this.pendingDeletes.has(raw.sourceId)){advance();return;}
              const headRequest=transaction.objectStore(SOURCE_HEAD_STORE).get(raw.sourceId);
              headRequest.onerror=()=>reject(headRequest.error??new SourceFactError('read-error'));
              headRequest.onsuccess=()=>{
                const head=decodeSourceHead(headRequest.result),manifest=head?.families[raw.family];
                if(!head&&headRequest.result!==undefined)incomplete=true;
                if(head?.state==='complete'&&manifest?.revision===raw.revision&&raw.index<manifest.postings){lastSource=raw.sourceId;ids.push(raw.sourceId);}
                advance();
              };
            };
          });});
        if(!current()||this.closed)return;
        if(page.changed||!unchanged()){yield {ids:[],exhausted:true,complete:false,scanned:0,changed:true,validate};return;}
        yield {ids:page.ids,exhausted:false,complete:false,scanned:page.scanned,validate};
        if(page.ended){
          const changed=!(await validate());
          yield {ids:[],exhausted:true,complete:!changed&&!incomplete,scanned:0,...changed?{changed:true}:{},validate};return;
        }
        after=page.next;
        await this.runtime.yield();
      }
    }catch{if(current()&&!this.closed)yield {ids:[],exhausted:true,complete:false,scanned:0,validate};}
  }
  /**
   * Reclaim one explicitly known retired or abandoned revision. Source-local rows are removed in
   * bounded pages and each page rechecks head/owner/repair authority, so a concurrent activation can
   * only stop cleanup; it cannot delete a newly selected revision.
   */
  async cleanupRevision(sourceId: string, revision: string, current: () => boolean = () => true): Promise<boolean> {
    if (this.closed || !current() || this.lanes.has(sourceId)) return false;
    const db = await this.open(); if (!db || !current()) return false;
    try {
      const preflight = await this.transaction(db, [SOURCE_HEAD_STORE, SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE],
        "readonly", sourceId, async (transaction) => {
          const [rawHead, owner, repair] = await Promise.all([
            unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId)),
            unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(sourceId)),
            unknownValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).get(sourceId)),
          ]);
          return { rawHead, head: decodeSourceHead(rawHead), owner, repair };
        });
      if (preflight.rawHead !== undefined && !preflight.head) return false;
      if (preflight.head?.sourceRevision === revision
        || (preflight.head && Object.values(preflight.head.families).some((family) => family.revision === revision))) return false;
      if (preflight.owner !== undefined && !validSourceLocalDependencyOwner(preflight.owner)) return false;
      if (validSourceLocalDependencyOwner(preflight.owner) && preflight.owner.sourceRevision === revision) return false;
      if (preflight.repair !== undefined && !validSourceLocalDependencyRepair(preflight.repair)) return false;
      if (validSourceLocalDependencyRepair(preflight.repair) && this.isLocalDependencyPrivateRepair(preflight.repair)
        && preflight.repair.fromRevision === revision) {
        if (await this.cleanupStagedLocalDependencies(db, sourceId, current) !== "ready") return false;
      }
    } catch { return false; }
    const stores = [SOURCE_HEAD_STORE, SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE, SOURCE_LOCAL_DEPENDENCY_STORE,
      SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE, META_STORE];
    const authorized = async (transaction: IDBTransaction): Promise<boolean> => {
      const [rawHead, rawOwner, rawRepair] = await Promise.all([
        unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(sourceId)),
        unknownValue(transaction.objectStore(SOURCE_LOCAL_OWNER_STORE).get(sourceId)),
        unknownValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).get(sourceId)),
      ]);
      const head = decodeSourceHead(rawHead);
      if (rawHead !== undefined && !head) return false;
      if (head?.sourceRevision === revision || (head && Object.values(head.families).some((family) => family.revision === revision))) return false;
      if (rawOwner !== undefined && !validSourceLocalDependencyOwner(rawOwner)) return false;
      if (validSourceLocalDependencyOwner(rawOwner) && rawOwner.sourceRevision === revision) return false;
      if (rawRepair !== undefined && !validSourceLocalDependencyRepair(rawRepair)) return false;
      if (validSourceLocalDependencyRepair(rawRepair) && !this.isLocalDependencyPrivateRepair(rawRepair)
        && (rawRepair.fromRevision === revision || rawRepair.toRevision === revision)) return false;
      if (this.localStaging.get(sourceId) === revision) return false;
      const leases = await requestValue(transaction.objectStore(META_STORE).index(SOURCE_LEASE_INDEX).count(IDBKeyRange.only([sourceId, revision])));
      return leases === 0 && current() && !this.closed;
    };
    try {
      let after: IDBValidKey | null = null;
      while (current() && !this.closed) {
        const page = await this.transaction(db, stores, "readwrite", sourceId, async (transaction) => {
          if (!(await authorized(transaction))) return { allowed: false, next: null as IDBValidKey | null, done: true };
          return new Promise<{ allowed: boolean; next: IDBValidKey | null; done: boolean }>((resolve, reject) => {
            const store = transaction.objectStore(SOURCE_LOCAL_DEPENDENCY_STORE);
            const range = IDBKeyRange.bound(after ?? [sourceId, revision, 0], [sourceId, revision, Number.MAX_SAFE_INTEGER], after !== null, false);
            const request = store.openCursor(range); let count = 0; let next: IDBValidKey | null = null;
            request.onerror = () => reject(request.error ?? new SourceFactError("read-error"));
            request.onsuccess = () => {
              const cursor = request.result;
              if (!cursor) { resolve({ allowed: true, next, done: true }); return; }
              const row: unknown = cursor.value;
              if (!validSourceLocalDependencyRow(row) || row.sourceId !== sourceId || row.sourceRevision !== revision) {
                reject(new SourceFactError("dependency-invalid")); return;
              }
              next = cursor.primaryKey; cursor.delete(); count += 1;
              if (count >= SOURCE_MAX_BATCH_RECORDS) resolve({ allowed: true, next, done: false }); else cursor.continue();
            };
          });
        });
        if (!page.allowed) return false;
        if (page.done || page.next === null) break;
        if (after !== null && indexedDB.cmp(after, page.next) === 0) return false;
        after = page.next;
        await this.runtime.yield();
      }
      if (!current() || this.closed) return false;
      return await this.transaction(db, stores, "readwrite", sourceId, async (transaction) => {
        if (!(await authorized(transaction))) return false;
        const rawRepair = await unknownValue(transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).get(sourceId));
        if (validSourceLocalDependencyRepair(rawRepair) && this.isLocalDependencyPrivateRepair(rawRepair)
          && rawRepair.fromRevision === revision) transaction.objectStore(SOURCE_LOCAL_REPAIR_STORE).delete(sourceId);
        for (const storeName of [SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE]) {
          const range = IDBKeyRange.bound([sourceId, revision, "", 0], [sourceId, revision, "\uffff", Number.MAX_SAFE_INTEGER]);
          transaction.objectStore(storeName).delete(range);
        }
        return true;
      });
    } catch { this.diagnostics.lastReason = "catalog-uncertain"; return false; }
  }

  /** Keep one retry timer and no write queue; backoff saturates at thirty seconds. */
  private scheduleRetry(): void {
    if (this.closed || this.retryTimer !== null || this.retryTask || !this.memory.size && !this.pendingDeletes.size && !this.hostChange) return;
    const delay = this.retryFailures === 0 ? 1000 : this.retryFailures === 1 ? 5000 : 30000;
    this.retryTimer = this.runtime.schedule(() => { this.retryTimer = null; void this.flush(); }, delay);
  }
  /**
   * Explicit durable stop/retry boundary. A successful return means no known unsaved source remains;
   * unload does not await this. Retry regenerates bounded writes from the identical encoded facts.
   * Retired impact pins are also retried; their outcome does not redefine the source-durability result.
   */
  async flush(): Promise<boolean> {
    if (this.closed) return false;
    await this.retryRetiredContributorLeases();
    if (this.closed) return false;
    // Include active and replaceable pending lanes; draining a completed promise may install the
    // next lane, so repeat until producers have crossed their explicit final-family boundary.
    while (this.lanes.size && !this.closed) {
      await Promise.all([...this.lanes.values()].map((lane) => lane.active));
      await Promise.resolve();
    }
    if (this.deleteTask) await this.deleteTask;
    if (this.closed) return false;
    if (this.retryTimer !== null) this.runtime.cancel(this.retryTimer);
    this.retryTimer = null;
    if (!this.retryTask) this.retryTask = this.retryMemory();
    await this.retryTask;
    this.retryTask = null;
    if (this.hostJournalTask) await this.hostJournalTask;
    if (this.hostChange) await this.flushContributorHostChange();
    const complete = this.unsaved.size === 0 && !this.hostChange;
    if (complete) this.retryFailures = 0; else this.retryFailures += 1;
    this.scheduleRetry();
    return complete;
  }
  /** Revalidate source lifetime and the previous disk head before any storage-degraded retry. */
  private async retryMemory(): Promise<void> {
    if (this.hostChange) await this.flushContributorHostChange();
    for (const [sourceId, pending] of [...this.pendingDeletes]) {
      if (this.closed) return;
      if (this.pendingDeletes.get(sourceId) !== pending) continue;
      if (!pending.current()) {
        // Cancellation is not an authoritative observation of either presence or absence. Stop
        // retrying this request, but keep its unsaved/durable dirty masks until a real replacement
        // or a newly authorized deletion settles them. Never delete a newer request from a snapshot.
        this.pendingDeletes.delete(sourceId);
        continue;
      }
      await this.tombstone(sourceId, pending.current, pending.retain, pending.ready);
    }
    for (const source of [...this.memory.values()]) {
      if (this.closed) return;
      if (source.head.state === "tombstone" || !source.current() || this.lanes.has(source.head.sourceId)) continue;
      const db = await this.open(); if (!db) return;
      let expected = source.expected;
      try {
        const raw = await this.transaction(db, [SOURCE_HEAD_STORE], "readonly", source.head.sourceId,
          (transaction) => unknownValue(transaction.objectStore(SOURCE_HEAD_STORE).get(source.head.sourceId)));
        if (!source.current()) continue;
        if (expected.kind === "unavailable") {
          // Never let an unavailable-catalog retry overwrite an independently activated disk head.
          if (raw !== undefined) continue;
          expected = { kind: "missing" };
        }
        if (!expectedHeadMatches(expected, raw)) continue;
        const families = Object.fromEntries(SOURCE_FAMILIES.map((family) => [family, async (emit: (fact: StoredSourceFact | null) => Promise<boolean>): Promise<boolean> => {
          const view: SourceView = { head: source.head, sequence: null, saved: false, expected, leases: [], memory: source };
          return await this.visitFamily(view, family, async (records) => {
            for (const record of records) if (!(await emit(record))) return false;
            return true;
          }, source.current) === "ready";
        }])) as Record<SourceFamily, SourceFamilyProducer>;
        await this.replace({ sourceId: source.head.sourceId, physical: source.head.physical, observation: source.head.observation, expected, families }, source.current);
      } catch { return; }
    }
  }
}
