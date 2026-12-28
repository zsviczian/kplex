/**
 * Vault-local IndexedDB storage for neutral source facts, parsed bodies and graph snapshots.
 * Callers own focus admission; optional writer checkpoints let admitted saves finish independently
 * of a pause in other background work, without holding transactions across those checkpoints.
 * Complete and partial checkpoint metadata point to independent chunk generations only after
 * their writes finish; callers own semantic validity, disposable URL-facet versions and plugin-lifetime cancellation.
 * Snapshot writers retain their staged generation through activation. Each bounded orphan key range
 * is selected and deleted in the same transaction that checks active/checkpoint roots, protecting
 * both still-writing candidates and newly published generations.
 * Retired contributor pins may use one cleanup-only existing-database connection after normal-handle
 * failure; cleanup never resets write backoff or acquires source/publication authority. Attributed
 * source cancellation/domain rollback AbortErrors preserve the healthy shared connection; genuine
 * storage faults still close the handle and enter the existing bounded recovery backoff. A caller
 * may observe completed neutral-source work without receiving identities/content or acquiring
 * source readiness; the repository owns observer isolation and closed-lifetime fencing.
 * Identical neighbour rows within one page chunk share a structured clone. Signed Markdown point
 * records may locate that chunk for a physical-only stamp refresh. The active root and both page
 * copies advance in one transaction. A full generation can apply one final physical change to its
 * unpublished copies in that same activation transaction, conditional on the original active root.
 * Older records fall back to a normal generation write.
 * Snapshot decoding and mobile write batches release CPU slices through host event tasks; connection
 * opening, delayed body writes and failure recovery retain their actual timed waits.
 * Chunk readers accept a cheap private-record lifetime guard independently of full caller value
 * validation at storage/yield boundaries. Legacy cursors retain a full guard on every host task.
 * Finite boundary codes let the caller explain its first failed guard without exposing stored
 * records or changing admission, transaction ordering or cancellation behavior. During full page
 * restoration the caller can collect aggregate read and yield durations at batch boundaries.
 * Valid queued parsed bodies are optional cache hits before and during persistence; they grant no
 * durability or neutral-source authority. A successful flush retires only its exact queued records.
 * Private facet reads distinguish queued hits, dispatched point requests and validated storage hits.
 * Optional observation tokens bind complete parser records to a caller's current native receipt;
 * they do not authenticate arbitrary stored content. Runtime write guards are never serialized.
 * The coalescing body queue is bounded by count and estimated parser DTO bytes, with weak numeric
 * estimates and oldest-entry eviction. Storage failure or eviction changes no source facts or masks.
 * Settings-only maintenance estimates logical payloads through sequential cursors. Purging ends
 * this owner's lifetime before deleting this vault's database; no same-session reopen is allowed.
 * Broad maintenance uses its injected P4 checkpoint; URL-owner restoration supplies a P3 override,
 * while foreground point reads never borrow the lower-priority maintenance checkpoint. URL-page
 * progress is reported only after acquisition; the GraphIndex caller owns its bounded wait and
 * may retire unabortable storage work without allowing a late consumer publication.
 * Snapshot streams may join one existing connection-backoff interval before decoding. This does
 * not replay chunks, bypass caller guards or grant storage/source authority; close settles the
 * owned wait. Finite passive connection receipts retain failure attribution after recovery.
 * A broad source inventory may separately wait for a lost live connection, outside transactions.
 * Cold and foreground reads never join that wait. Only the original opener can lift backoff.
 */
import { yieldToHostTask } from "../adapters/obsidian/yieldToHostTask";
import type { NavigationPhaseTiming } from "../application/SnapshotNavigationDiagnostics";
import type { IndexWorkDelay } from "./ForegroundWorkScheduler";
import {sanitizeCenterRecoveryDiagnostic, type CenterRecoveryDiagnostic} from "../core/contracts/centerRecovery";
import { sanitizeChangedSettingKeys, type SettingDiagnosticKey } from "../core/graph/settingsPolicy";
import { Platform } from "obsidian";
import { NeutralSourceRepository, SOURCE_HEAD_STORE, SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE,
  SOURCE_REVISION_INDEX, SOURCE_FAMILY_INDEX, SOURCE_LOOKUP_INDEX, SOURCE_LEASE_INDEX } from "./SourceRepository";
import { SOURCE_LOCAL_DEPENDENCY_STATE_KEY, SOURCE_LOCAL_DEPENDENCY_STORE, SOURCE_LOCAL_KEY_STORE, SOURCE_LOCAL_LOOKUP_INDEX, SOURCE_LOCAL_OWNER_STORE, SOURCE_LOCAL_REPAIR_STORE,
  SOURCE_LOCAL_REVISION_INDEX, sourceLocalDependencyState } from "./SourceLocalDependencies";
import { SOURCE_BODY_PARSER_VERSION, SOURCE_DEPENDENCY_STORE, SourceFactError, sourceDependencyState, validSourceFact, type SourceReason } from "./SourceFacts";
import type { ParsedBodyMetadata } from "../core/parser/metadata";
import { estimateReferenceRecordBytes } from "../core/graph/source";
import type { PersistedEvidenceDeclaration, PersistedPage, PersistedRelation } from "./IndexSnapshot";

import { SOURCE_IMPACT_STORE, SOURCE_IMPACT_SLOT_INDEX, SOURCE_IMPACT_LEASE_INDEX } from "./SourceContributorJournal";

import { releaseContributorRootLeaseFresh, type ContributorRootLease } from "./SourceContributorLease";

const DB_VERSION = 10;
const BODY_CACHE_VERSION = SOURCE_BODY_PARSER_VERSION;
const META_STORE = "meta";
const PAGE_STORE = "pages";
const EVIDENCE_STORE = "evidence";
const BODY_STORE = "bodies";
const URL_STORE = "urlOwners";
const URL_CACHE_VERSION = 3;
const SNAPSHOT_CHUNK_STORE = "snapshotChunks";
const GENERATION_INDEX = "generation";
const MAX_SHARED_RELATION_TARGETS = 4096;

/** Disposable URL alias facets produced by the current compiler; neutral sources and DB schema stay unchanged. */
export const URL_ALIAS_FACET_VERSION = 2;

export type IndexedDbSnapshotMeta = {
  key: "active" | "checkpoint";
  schema: 1 | 2 | 3;
  generation: string;
  createdAt: number;
  vaultSignature: string;
  settingsSignature: string;
  /** Missing/zero marks legacy URL aliases requiring node-only replay, not a source migration. */
  urlAliasVersion?: number;
  discoveredFields: Array<[string, { name: string; count: number }]>;
  /** Present for schema 3 snapshots. Older generations fall back to per-record cursors. */
  pageChunkCount?: number;
  evidenceChunkCount?: number;
  /** A checkpoint contains the full structural baseline but only these completed Markdown sources. */
  completedMarkdownPaths?: string[];
};

/** Local, bounded decision history. Contains counts and reason codes, never vault paths/content. */
export type IndexDiagnosticEntry = {
  at: number;
  stage: "restore" | "reconcile" | "build" | "persist";
  reason: string;
  added?: number;
  removed?: number;
  modified?: number;
  completedMarkdownFiles?: number;
  durationMs?: number;
  changedKeys?: SettingDiagnosticKey[];
  centerCheck?: CenterRecoveryDiagnostic;
};

/** Revalidate stored history and public exports without copying arbitrary diagnostic fields. */
export function sanitizeIndexDiagnostics(entries: readonly unknown[]): IndexDiagnosticEntry[] {
  const all = entries.flatMap((item): IndexDiagnosticEntry[] => {
    if (!isUnknownRecord(item) || typeof item.at !== "number" || !Number.isFinite(item.at) || typeof item.reason !== "string" ||
      !/^[a-z0-9:|_-]{1,240}$/.test(item.reason) ||
      (item.stage !== "restore" && item.stage !== "reconcile" && item.stage !== "build" && item.stage !== "persist")) return [];
    const sanitized: IndexDiagnosticEntry = { at: item.at, stage: item.stage, reason: item.reason };
    for (const key of ["added", "removed", "modified", "completedMarkdownFiles", "durationMs"] as const) {
      const value = item[key];
      if (typeof value === "number" && Number.isSafeInteger(value) && value >= 0) sanitized[key] = value;
    }
    const changedKeys = sanitizeChangedSettingKeys(item.changedKeys);
    if (changedKeys.length) sanitized.changedKeys = changedKeys;
    const centerCheck = sanitizeCenterRecoveryDiagnostic(item.centerCheck);
    if (centerCheck) sanitized.centerCheck = centerCheck;
    return [sanitized];
  });
  const recent = all.slice(-20);
  // Keep the latest two nontrivial center receipts shareable after later background patch traffic.
  for (const entry of all.filter(item => item.centerCheck && item.centerCheck.outcome !== "healthy").slice(-2).reverse()) {
    if (recent.includes(entry)) continue;
    const replace = recent.findIndex(item => !item.centerCheck);
    if (replace < 0) break;
    recent.splice(replace, 1); recent.unshift(entry);
  }
  return recent;
}

/** Path-free reason codes for an unsuccessful snapshot stream. */
export type SnapshotReadFailureReason = "storage-unavailable" | "missing-chunk" | "invalid-chunk" |
  "invalid-record" | "read-error" | "cancelled";

/** Existing snapshot suspension/decoding boundaries, exposed only as finite diagnostic codes. */
export type SnapshotReadOperation = "guard" | "open" | "checkpoint" | "transaction" | "record" | "task" | "chunk";

/** Fixed failure categories exclude exception messages, stack traces, database names and note data. */
type StorageFailureCause = "source-transaction" | "transaction-open" | "database-error" | "database-abort" |
  "connection-close" | "version-change" | "open-timeout" | "open-error" | "open-blocked" | "open-exception";
const STORAGE_ERROR_NAMES = ["AbortError", "ConstraintError", "DataError", "DataCloneError", "InvalidAccessError",
  "InvalidStateError", "NotFoundError", "QuotaExceededError", "ReadOnlyError", "SecurityError", "TransactionInactiveError",
  "UnknownError", "VersionError", "TimeoutError", "Error"] as const;
type StorageFailureReceipt = Readonly<{at: number; cause: StorageFailureCause;
  errorName: typeof STORAGE_ERROR_NAMES[number] | "none" | "other"; sourceReason: SourceReason | "none"}>;

/** Path-free reason codes for a failed generation write. */
export type SnapshotWriteFailureReason = "storage-unavailable" | "cancelled" | "quota-exceeded" | "write-error";

/** Timings are local to the latest writer and never stored with a graph generation. */
const emptySnapshotTimings = {pagesMs: 0, evidenceMs: 0, storageWaitMs: 0, storageCreditMs: 0, checkpointMs: 0};
type PageRecord = { generation: string; path: string; value: PersistedPage; chunkIndex?: number };
type SnapshotRoot = Pick<IndexedDbSnapshotMeta,
  "generation" | "createdAt" | "vaultSignature" | "settingsSignature" | "urlAliasVersion">;
type SnapshotBaseline = SnapshotRoot | "missing" | "invalid";
type SnapshotPageRefresh = Readonly<SnapshotRoot & {
  nextCreatedAt: number;
  nextVaultSignature: string;
  previousMtime: number;
  page: PersistedPage;
}>;
type SnapshotFoldDecision = false | null | Readonly<{page: PersistedPage; vaultSignature: string}>;
type SnapshotActivation = Readonly<{staged: IndexedDbSnapshotMeta; previous: SnapshotBaseline; page?: PersistedPage}>;
type EvidenceRecord = { generation: string; key: string; value: PersistedEvidenceDeclaration };
/** An optional exact-input token binds this record to an observation instead of only path/mtime. */
export type BodyCacheRequest = { path: string; mtime: number; inputToken?: string };
/** Runtime validity is rechecked before storage and never serialized into IndexedDB. */
export type BodyCacheStamp = { inputToken: string; isCurrent: () => boolean };
export type BodyCacheWrite = BodyCacheRequest & { body: ParsedBodyMetadata; isCurrent?: () => boolean };
type BodyRecord = BodyCacheRequest & { parserVersion: number; body: ParsedBodyMetadata };
type QueuedBodyRecord = BodyRecord & { isCurrent?: () => boolean; estimatedBytes: number };

/** Reject malformed URL alias payloads before a disposable parser-cache hit reaches live collection. */
function validCachedBody(body: ParsedBodyMetadata | undefined): body is ParsedBodyMetadata {
  return Boolean(body && Array.isArray(body.inlineFieldOccurrences) && Array.isArray(body.urls)
    && body.urls.every(/** Reuse the strict neutral URL vocabulary; never coerce stored alias values. */
      (reference) => validSourceFact({ kind: "body-url", ...reference }, "body-urls")));
}

/** Completed URL cursor pages and consumer intervals. Never retain a cursor or individual record here. */
export type UrlPageTiming = {
  pageReads: number; records: number; invalid: number; readMs: number; readCreditMs: number; replayMs: number;
};

/** URL-only derived facts retain native revision and parser provenance independently of graph settings. */
export type UrlOwnerRecord = Readonly<{
  path: string; mtime: number; size: number; version: number; parserVersion: number; urls: ParsedBodyMetadata["urls"];
  inlineFieldOccurrences: ParsedBodyMetadata["inlineFieldOccurrences"];
  frontmatter: Record<string, unknown>;
}>;

/** Validate the JSON-like native property payload without recursive stack growth. */
function validUrlPropertyValue(value: unknown): boolean {
  const pending: Array<{ value: unknown; exit?: boolean }> = [{ value }];
  const active = new WeakSet<object>();
  while (pending.length) {
    const frame = pending.pop()!;
    const item = frame.value;
    if (frame.exit) { active.delete(item as object); continue; }
    if (item === null || typeof item === "string" || typeof item === "boolean"
      || typeof item === "number" && Number.isFinite(item)) continue;
    if (!item || typeof item !== "object" || active.has(item)) return false;
    if (item instanceof Date) { if (!Number.isFinite(item.getTime())) return false; continue; }
    active.add(item);
    pending.push({ value: item, exit: true });
    if (Array.isArray(item)) for (const nested of item) pending.push({ value: nested });
    else if (isUnknownRecord(item)) for (const nested of Object.values(item)) pending.push({ value: nested });
    else return false;
  }
  return true;
}

/** Validate optional cache data before publishing any URL owner; malformed records become cold misses. */
function validUrlOwner(value: unknown): value is UrlOwnerRecord {
  return isUnknownRecord(value) && typeof value.path === "string" && typeof value.mtime === "number"
    && Number.isFinite(value.mtime) && typeof value.size === "number" && Number.isSafeInteger(value.size)
    && value.size >= 0 && value.version === URL_CACHE_VERSION && value.parserVersion === BODY_CACHE_VERSION && isUnknownRecord(value.frontmatter)
    && Object.values(value.frontmatter).every(validUrlPropertyValue) && Array.isArray(value.inlineFieldOccurrences)
    && value.inlineFieldOccurrences.every(item => isUnknownRecord(item) && typeof item.name === "string"
      && typeof item.normalizedName === "string" && typeof item.value === "string" && Number.isSafeInteger(item.line) && Number(item.line) >= 0
      && Number.isSafeInteger(item.start) && Number(item.start) >= 0 && Number.isSafeInteger(item.end)
      && Number(item.end) >= Number(item.start)
      && (item.syntax === "line" || item.syntax === "bracketed" || item.syntax === "parenthesized")) && Array.isArray(value.urls)
    && value.urls.every(/** Use the accepted URL-fact validator rather than coercing labels/provenance. */
      reference => isUnknownRecord(reference) && validSourceFact({ kind: "body-url", ...reference }, "body-urls"));
}

type SnapshotChunkRecord = {
  generation: string;
  kind: "pages" | "evidence";
  index: number;
  values: PersistedPage[] | PersistedEvidenceDeclaration[];
};

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function transactionDone(transaction: IDBTransaction): Promise<void> {
  const done = new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted"));
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed"));
  });
  void done.catch(() => undefined);
  return done;
}

function requestUnknownResult(request: IDBRequest): Promise<unknown> {
  return new Promise<unknown>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed"));
  });
}

function isUnknownRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function legacySourceLocalDependencyState(value: unknown): value is Readonly<{
  key: typeof SOURCE_LOCAL_DEPENDENCY_STATE_KEY; version: 1; revision: number; complete: boolean;
}> {
  return isUnknownRecord(value) && Object.keys(value).length === 4 && value.key === SOURCE_LOCAL_DEPENDENCY_STATE_KEY
    && value.version === 1 && typeof value.revision === "number" && Number.isSafeInteger(value.revision) && value.revision >= 0
    && typeof value.complete === "boolean";
}


function stringStorageBytes(value: string | null | undefined): number {
  return value ? value.length * 2 : 0;
}

/** Require identical ordered own fields, including legacy undefined values and independent role metadata. */
function sameStoredRelation(left: Readonly<Record<string, unknown>>, right: Readonly<Record<string, unknown>>): boolean {
  const keys = Object.keys(left);
  const other = Object.keys(right);
  if (keys.length !== other.length) return false;
  for (let i = 0; i < keys.length; i++) {
    const key = keys[i];
    if (key !== other[i] || !Object.is(left[key], right[key])) return false;
  }
  return true;
}

/** Only physical Markdown pages with a semantic fingerprint can prove a stamp-only edit. */
function canLocateSnapshotPage(page: PersistedPage): boolean {
  return !!page.semanticSignature && page.filePath === page.path && /\.md$/i.test(page.path)
    && !page.isFolder && !page.isTag && !page.url;
}

/** Require all ordered facets and neighbours to match the live page. Relation property order
 * can differ after decoding, but role definitions and every other primitive must still agree. */
function sameSnapshotPage(value: unknown, page: PersistedPage, previousMtime: number): value is PersistedPage {
  if (!isUnknownRecord(value) || value.mtime !== previousMtime || value.path !== page.path || value.filePath !== page.filePath
    || value.name !== page.name || value.url !== page.url || value.isFolder !== page.isFolder || value.isTag !== page.isTag
    || value.noteType !== page.noteType || value.primaryStyleTag !== page.primaryStyleTag || value.maxLabelLength !== page.maxLabelLength
    || value.semanticSignature !== page.semanticSignature || value.resolvedDirectionPolicyVersion !== page.resolvedDirectionPolicyVersion
    || !page.relations || !Array.isArray(value.relations) || value.relations.length !== page.relations.length) return false;
  for (const key of ["aliases", "tags", "styleTags"] as const) {
    const stored = value[key];
    if (!Array.isArray(stored) || stored.length !== page[key].length) return false;
    for (let i = 0; i < stored.length; i++) if (stored[i] !== page[key][i]) return false;
  }
  for (let i = 0; i < page.relations.length; i++) {
    const stored: unknown = value.relations[i];
    const next: Readonly<Record<string, unknown>> = page.relations[i];
    if (!isUnknownRecord(stored)) return false;
    for (const key of Object.keys(stored)) if (!Object.is(stored[key], next[key])) return false;
    for (const key of Object.keys(next)) if (!Object.is(stored[key], next[key])) return false;
  }
  return true;
}

/** Recheck the locator and both detached copies before changing either. An already published
 * page requires its known prior stamp. A staged page can have been serialized between autosaves,
 * but its two stamps must still agree and both copies must match every live semantic facet. */
async function updatedSnapshotCopies(tx: IDBTransaction, target: IndexedDbSnapshotMeta, point: unknown,
  page: PersistedPage, previousMtime?: number): Promise<{point: Record<string, unknown>; chunk: Record<string, unknown>; changed: boolean} | null> {
  const {generation} = target;
  if (!isUnknownRecord(point) || point.generation !== generation || point.path !== page.path
    || typeof point.chunkIndex !== "number" || !Number.isSafeInteger(point.chunkIndex)
    || point.chunkIndex < 0 || point.chunkIndex >= (target.pageChunkCount ?? 0)
    || !isUnknownRecord(point.value)) return null;
  const stamp = previousMtime ?? point.value.mtime;
  if (typeof stamp !== "number" || !Number.isFinite(stamp) || !sameSnapshotPage(point.value, page, stamp)) return null;
  const chunk = await requestUnknownResult(tx.objectStore(SNAPSHOT_CHUNK_STORE).get([generation, "pages", point.chunkIndex]));
  if (!isUnknownRecord(chunk) || chunk.generation !== generation || chunk.kind !== "pages"
    || chunk.index !== point.chunkIndex || !Array.isArray(chunk.values)) return null;
  let copy: PersistedPage | undefined;
  for (const candidate of chunk.values) {
    if (!isUnknownRecord(candidate) || typeof candidate.path !== "string") return null;
    if (candidate.path !== page.path) continue;
    if (copy || !sameSnapshotPage(candidate, page, stamp)) return null;
    copy = candidate;
  }
  if (!copy) return null;
  point.value.mtime = copy.mtime = page.mtime;
  return {point, chunk, changed: stamp !== page.mtime};
}

/**
 * Structured cloning preserves object identity within a single put. Share equal rows for recurring
 * targets such as tags and folders without mutating caller-owned pages. Point reads still use
 * separate puts, so they cannot return references shared with another page.
 * Bound both the lookup table and any copy of a high-degree page's relation array.
 */
function pageForSnapshotChunk(page: PersistedPage, shared: Map<string, PersistedRelation>): PersistedPage {
  const rows = page.relations;
  if (!rows?.length || rows.length > MAX_SHARED_RELATION_TARGETS) return page;
  let relations: PersistedRelation[] | undefined;
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const previous = shared.get(row.targetPath);
    if (previous && sameStoredRelation(previous, row)) {
      relations ??= rows.slice();
      relations[i] = previous;
    } else if (previous || shared.size < MAX_SHARED_RELATION_TARGETS) {
      shared.set(row.targetPath, row);
    }
  }
  return relations ? {...page, relations} : page;
}

function estimatedPageBytes(page: PersistedPage): number {
  let bytes = 256
    + stringStorageBytes(page.path)
    + stringStorageBytes(page.filePath)
    + stringStorageBytes(page.name)
    + stringStorageBytes(page.url)
    + stringStorageBytes(page.noteType)
    + stringStorageBytes(page.primaryStyleTag)
    + stringStorageBytes(page.semanticSignature);
  for (const value of page.aliases) bytes += 24 + stringStorageBytes(value);
  for (const value of page.tags) bytes += 24 + stringStorageBytes(value);
  for (const value of page.styleTags) bytes += 24 + stringStorageBytes(value);
  for (const relation of page.relations ?? []) {
    bytes += 192
      + stringStorageBytes(relation.targetPath)
      + stringStorageBytes(relation.parentTypeDefinition)
      + stringStorageBytes(relation.childTypeDefinition)
      + stringStorageBytes(relation.leftFriendTypeDefinition)
      + stringStorageBytes(relation.rightFriendTypeDefinition)
      + stringStorageBytes(relation.nextFriendTypeDefinition)
      + stringStorageBytes(relation.previousFriendTypeDefinition);
  }
  return bytes;
}

function estimatedEvidenceBytes(item: PersistedEvidenceDeclaration): number {
  return 224
    + stringStorageBytes(item.sourcePath)
    + stringStorageBytes(item.targetPath)
    + stringStorageBytes(item.definition)
    + stringStorageBytes(item.fieldName)
    + stringStorageBytes(item.rawValue);
}

function isIndexedDbSnapshotMeta(value: unknown): value is IndexedDbSnapshotMeta {
  if (!isUnknownRecord(value)) return false;
  const schema = value.schema;
  if (schema !== 1 && schema !== 2 && schema !== 3) return false;
  if ((value.key !== "active" && value.key !== "checkpoint") || typeof value.generation !== "string" || typeof value.createdAt !== "number") return false;
  if (value.key === "checkpoint" && (!Array.isArray(value.completedMarkdownPaths) ||
    !value.completedMarkdownPaths.every((path) => typeof path === "string"))) return false;
  if (typeof value.vaultSignature !== "string" || typeof value.settingsSignature !== "string" || !Array.isArray(value.discoveredFields)) return false;
  if (schema === 3) {
    if (!Number.isInteger(value.pageChunkCount) || !Number.isInteger(value.evidenceChunkCount)) return false;
    if (Number(value.pageChunkCount) < 0 || Number(value.evidenceChunkCount) < 0) return false;
  }
  return true;
}

/** Retain only the identity fields during staging. A normal save can repair a malformed root
 * only while no other writer has already replaced it with a valid one. */
function snapshotRoot(value: unknown): SnapshotBaseline {
  if (value === undefined) return "missing";
  if (!isIndexedDbSnapshotMeta(value) || value.key !== "active") return "invalid";
  const {generation, createdAt, vaultSignature, settingsSignature, urlAliasVersion} = value;
  return {generation, createdAt, vaultSignature, settingsSignature, urlAliasVersion};
}

/** In-place refreshes have the same generation, so compare the entire authority receipt. */
function sameSnapshotRoot(value: unknown, expected: SnapshotRoot): value is IndexedDbSnapshotMeta {
  return isIndexedDbSnapshotMeta(value) && value.key === "active" && value.generation === expected.generation
    && value.createdAt === expected.createdAt && value.vaultSignature === expected.vaultSignature
    && value.settingsSignature === expected.settingsSignature && value.urlAliasVersion === expected.urlAliasVersion;
}


function safeDbName(vaultName: string): string {
  const encoded = Array.from(new TextEncoder().encode(vaultName))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 96);
  return `k-plex-index-v1-${encoded || "vault"}`;
}

/** Iterate container members without allocating another array proportional to a dense record. */
function* storedValueParts(value: object): Generator<unknown> {
  if (value instanceof Map) {
    for (const [key, item] of value) { yield key; yield item; }
  } else if (value instanceof Set) {
    yield* value.values();
  } else {
    for (const key in value) {
      if (!Object.prototype.hasOwnProperty.call(value, key)) continue;
      yield key;
      yield (value as Record<string, unknown>)[key];
    }
  }
}

/**
 * Approximate one cloned record with bounded, cycle-safe iterative traversal. Binary payloads
 * use their byte length; strings use UTF-16 length. A pathological record returns null rather
 * than blocking the settings page indefinitely or reporting an incomplete total as accurate.
 */
function estimatedStoredValueBytes(value: unknown): number | null {
  const stack: Array<Iterator<unknown>> = [[value][Symbol.iterator]()];
  const seen = new WeakSet<object>();
  let bytes = 0;
  let remaining = 1_000_000;
  while (stack.length) {
    if (--remaining < 0 || stack.length > 256) return null;
    const next = stack[stack.length - 1].next();
    if (next.done) { stack.pop(); continue; }
    const item: unknown = next.value;
    if (typeof item === "string") bytes += item.length * 2;
    else if (typeof item === "number") bytes += 8;
    else if (typeof item === "boolean" || item === null || item === undefined) bytes += 4;
    else if (typeof item === "bigint") bytes += item.toString().length * 2 + 8;
    else if (typeof item === "object") {
      if (seen.has(item)) { bytes += 8; continue; }
      seen.add(item);
      if (item instanceof ArrayBuffer || ArrayBuffer.isView(item)) bytes += item.byteLength + 24;
      else if (item instanceof Blob) bytes += item.size + item.type.length * 2 + 24;
      else if (item instanceof Date) bytes += 8;
      else if (item instanceof RegExp) bytes += (item.source.length + item.flags.length) * 2 + 24;
      else { bytes += 32; stack.push(storedValueParts(item)); }
    } else return null;
    if (!Number.isSafeInteger(bytes)) return null;
  }
  return bytes;
}

/**
 * Open only an existing metadata store for best-effort diagnostics. This independent connection
 * never creates/upgrades the database, participates in index backoff or invokes index checkpoints.
 * Each atomic merge has a bounded abort deadline and closes its handle, including late opens.
 */
export function createIndexingHistoryStorage(vaultName: string): import("../application/IndexingHistory").IndexingHistoryStorage {
  return {
    /** Serialize competing lifetimes through one native metadata transaction, preserving unrelated records. */
    update: <T>(transform: (previous: unknown) => Readonly<{json: string; value: T}>): Promise<import("../application/IndexingHistory").HistoryStorageResult<T>> =>
      new Promise(resolve => {
        let db: IDBDatabase | undefined, transaction: IDBTransaction | undefined;
        let result: T | undefined, prepared = false, settled = false;
        /** Only committed transactions return a receipt; cleanup never marks the index cache failed. */
        const finish = (available: boolean): void => {
          if (settled) return; settled = true; window.clearTimeout(timer);
          try { db?.close(); } catch { /* The diagnostic handle may already be closed. */ }
          resolve(available && prepared ? {available: true, value: result as T} : {available: false});
        };
        const timer = window.setTimeout(() => {
          if (!transaction) {finish(false);return;}
          try { transaction.abort(); }
          catch { /* A finished transaction's already-queued terminal event owns its exact receipt. */ }
        }, 1000);
        try {
          const request = window.indexedDB.open(safeDbName(vaultName));
          request.onupgradeneeded = () => {try {request.transaction?.abort();} catch { /* Never create or upgrade diagnostic storage. */ }};
          request.onerror = () => finish(false);
          request.onsuccess = () => {
            db = request.result;
            if (settled) {db.close();return;}
            db.onversionchange = () => db?.close();
            if (db.version !== DB_VERSION || !db.objectStoreNames.contains(META_STORE)) {finish(false);return;}
            try {
              transaction = db.transaction(META_STORE, "readwrite");
              transaction.oncomplete = () => finish(true);
              transaction.onabort = () => finish(false);
              transaction.onerror = () => {try {transaction?.abort();} catch { /* Terminal handlers still own the receipt. */ }};
              const store = transaction.objectStore(META_STORE), read = store.get("indexing-history");
              read.onsuccess = () => {
                try {
                  const raw: unknown = read.result;
                  const json: unknown = isUnknownRecord(raw) ? Object.getOwnPropertyDescriptor(raw, "json")?.value : undefined;
                  const updated = transform(raw === undefined ? undefined : typeof json === "string" ? json : false);
                  if (typeof updated.json !== "string" || updated.json.length > 96 * 1024) {transaction?.abort();return;}
                  store.put({key: "indexing-history", json: updated.json});result = updated.value;prepared = true;
                } catch {try {transaction?.abort();} catch {finish(false);}}
              };
            } catch {finish(false);}
          };
        } catch {finish(false);}
      }),
  };
}

/** Durable K-Plex cache backed by IndexedDB. */
export class KplexIndexedDbCache {
  private dbPromise: Promise<IDBDatabase | null> | null = null;
  private openFailureCount = 0;
  private openRetryAfter = 0;
  private queuedBodyWrites = new Map<string, QueuedBodyRecord>();
  /** Parser DTO estimates are weak and numeric: no second retained body collection or serialization. */
  private readonly bodyPayloadBytes = new WeakMap<ParsedBodyMetadata, number>();
  private queuedBodyBytes = 0;
  private bodyWriteTimer: number | null = null;
  private bodyWriteInFlight = false;

  readonly sources: NeutralSourceRepository;
  private closed = false;
  private connection: IDBDatabase | null = null;
  private interrupted = false;
  private openEpoch = 0;
  private newerDatabase = false;
  /** Shared timed waits only. Snapshot diagnostics remain specific to snapshot readers. */
  private readonly snapshotOpenWaiters = new Set<() => void>();
  private storageFailureCount = 0;
  private storageFailureReceipt: StorageFailureReceipt | null = null;
  private snapshotConnectionRetries = 0;
  private snapshotConnectionRecoveries = 0;
  private maintenanceReads = new Set<IDBTransaction>();
  private purgePromise: Promise<boolean> | null = null;
  /** Disposable snapshot generations remain reachable to maintenance until their writer settles. */
  private readonly snapshotWriters = new Set<string>();
  /** Latest writer only; fixed categories and counts exclude exception messages and source data. */
  private snapshotWriteReceipt = {phase: "idle", outcome: "idle", errorName: "none", pageChunks: 0, evidenceChunks: 0,
    startedAt: 0, elapsedMs: 0, pageRefresh: false, ...emptySnapshotTimings};
  private snapshotWriteStartedAtMonotonic = 0;

  /** Read the active/last snapshot writer without opening IndexedDB or requesting a save. */
  getSnapshotWriteDiagnostics() {
    const receipt = this.snapshotWriteReceipt;
    return {...receipt, elapsedMs: receipt.outcome === "running" ? Math.max(0, window.performance.now() - this.snapshotWriteStartedAtMonotonic) : receipt.elapsedMs};
  }

  /** Read retained body-write state only; queued includes the current batch until its ordinary commit. */
  getActivityState(): Readonly<{queuedBodies: number; writerActive: boolean}> {
    return {queuedBodies: this.queuedBodyWrites.size, writerActive: this.bodyWriteInFlight};
  }

  /** Copy passive connection state without opening storage, scheduling work or resetting backoff. */
  getStorageDiagnostics() {
    return {state: this.closed ? "closed" : this.newerDatabase ? "newer-database" : this.connection ? "available" :
      Date.now() < this.openRetryAfter ? "backoff" : "unavailable", failures: this.storageFailureCount,
      snapshotRetries: this.snapshotConnectionRetries, snapshotRecoveries: this.snapshotConnectionRecoveries,
      retryInMs: Math.max(0, this.openRetryAfter - Date.now()),
      lastFailure: this.storageFailureReceipt ? {...this.storageFailureReceipt} : null};
  }

  /** Share one connection owner. The injected checkpoint belongs to broad cache maintenance (P4)
   * and accepts optional caller-local wait counters. URL restore overrides it with P3. A full
   * restore credits successful native waits after dispatch, before validating or decoding rows. */
  constructor(private vaultName: string, private readonly backgroundCheckpoint?: (delay?: IndexWorkDelay, snapshotRead?: boolean) => Promise<void>,
    completedWork?: () => void, private readonly completedGraphStorage?: (started: number, kind?: "snapshot") => number) {
    this.sources = new NeutralSourceRepository({ open: () => this.open(), failed: (db, error) => this.storageFailed(db, "source-transaction", error),
      unavailableReason: () => this.newerDatabase ? "newer-database" : "storage-unavailable",
      /** Cleanup borrows no normal writer authority and accepts only an ended reader's lease. */
      releaseContributorLease: lease => this.releaseContributorLease(lease) }, undefined, completedWork);
  }

  /**
   * Retired-reader cleanup is allowed after unload or normal connection failure. The temporary
   * handle cannot create/upgrade a database, clear backoff, or make this cache available for writes.
   */
  private releaseContributorLease(lease: ContributorRootLease): Promise<boolean> {
    if (this.purgePromise || typeof indexedDB === "undefined") return Promise.resolve(false);
    return releaseContributorRootLeaseFresh(indexedDB, safeDbName(this.vaultName), DB_VERSION, lease, {
      /** Use the storage owner's window, matching the normal connection lifetime. */
      schedule: (callback, delay) => window.setTimeout(callback, delay),
      /** Every settled attempt disposes its owned timeout. */
      cancel: timer => window.clearTimeout(timer),
    });
  }

  /** True only after losing a live handle. Never turn cold storage absence into a retry loop. */
  get sourceConnectionInterrupted(): boolean { return this.interrupted; }

  /** Clear only the failed handle; never erase stores or neutral heads on a cache failure.
   * Broad inventories can distinguish a lost warmed connection from a missing owner. */
  private storageFailed(db: IDBDatabase, cause: StorageFailureCause = "connection-close", error?: unknown): void {
    try { db.close(); } catch { /* already closed */ }
    if (this.connection !== db) return;
    this.recordStorageFailure(cause, error);
    this.interrupted = true;
    this.connection = null;
    this.dbPromise = null;
    this.openEpoch += 1;
    this.openFailureCount += 1;
    this.openRetryAfter = Date.now() + (this.openFailureCount === 1 ? 1000 : this.openFailureCount === 2 ? 5000 : 30000);
  }

  /** Retain only a finite cause/class and safe domain code; never keep a native exception object. */
  private recordStorageFailure(cause: StorageFailureCause, error?: unknown): void {
    const name = error instanceof Error || error instanceof DOMException ? error.name : undefined;
    this.storageFailureCount++;
    this.storageFailureReceipt = {at: Date.now(), cause,
      errorName: name === undefined ? "none" : STORAGE_ERROR_NAMES.find(candidate => candidate === name) ?? "other",
      sourceReason: error instanceof SourceFactError ? error.reason : "none"};
  }

  /** Ignore only native AbortErrors from a source transaction deliberately canceled or rolled back. */
  private isExpectedSourceAbort(event: Event): boolean {
    const target = event.target;
    const transaction = target instanceof IDBRequest ? target.transaction : target instanceof IDBTransaction ? target : null;
    const error = target instanceof IDBRequest || target instanceof IDBTransaction ? target.error : null;
    return error?.name === "AbortError" && transaction !== null && this.sources.isExpectedTransactionAbort(transaction);
  }

  /** A synchronously closed/invalid legacy transaction must not leave the shared owner ready. */
  private openTransaction(db: IDBDatabase, stores: string | string[], mode: IDBTransactionMode): IDBTransaction {
    try { return db.transaction(stores, mode); }
    catch (error) { this.storageFailed(db, "transaction-open", error); throw error; }
  }

  /** Lazily open v10 with bounded backoff and reject late, blocked or newer-version connections.
   * Only a successful current open ends a live connection interruption. */
  private open(): Promise<IDBDatabase | null> {
    if (this.closed || this.newerDatabase) return Promise.resolve(null);
    if (this.dbPromise) return this.dbPromise;
    if (Date.now() < this.openRetryAfter) return Promise.resolve(null);
    const epoch = ++this.openEpoch;
    // Defer the executor so synchronous failure cannot re-memoize a resolved-null promise.
    const pending = Promise.resolve().then(() => new Promise<IDBDatabase | null>((resolve) => {
      let settled = false;
      let openTimeout: number | null = null;
      const clearOpenTimeout = (): void => {
        if (openTimeout !== null) window.clearTimeout(openTimeout);
        openTimeout = null;
      };
      const fail = (cause: StorageFailureCause, error?: unknown): void => {
        if (settled) return;
        settled = true;
        clearOpenTimeout();
        if (!this.closed && epoch === this.openEpoch) this.recordStorageFailure(cause, error);
        this.openFailureCount += 1;
        const delay = this.openFailureCount === 1 ? 1000 : this.openFailureCount === 2 ? 5000 : 30000;
        this.openRetryAfter = Date.now() + delay;
        if (this.openEpoch === epoch) this.dbPromise = null;
        resolve(null);
      };
      try {
        if (this.closed || epoch !== this.openEpoch || typeof indexedDB === "undefined") { fail("open-exception"); return; }
        const request = indexedDB.open(safeDbName(this.vaultName), DB_VERSION);
        // IndexedDB open can remain pending for a surprisingly long time in a busy WebView. The
        // cache is only an optimization, so cold startup degrades to vault reads instead of waiting
        // minutes for storage. A late success is closed by the settled guard below.
        openTimeout = window.setTimeout(() => fail("open-timeout"), Platform.isMobile ? 2500 : 1800);
        request.onupgradeneeded = (event) => {
          if (settled || this.closed || epoch !== this.openEpoch) { request.transaction?.abort(); return; }
          const db = request.result;
          if (!db.objectStoreNames.contains(META_STORE)) db.createObjectStore(META_STORE, { keyPath: "key" });
          if (!db.objectStoreNames.contains(PAGE_STORE)) {
            const store = db.createObjectStore(PAGE_STORE, { keyPath: ["generation", "path"] });
            store.createIndex(GENERATION_INDEX, "generation", { unique: false });
          }
          if (!db.objectStoreNames.contains(EVIDENCE_STORE)) {
            const store = db.createObjectStore(EVIDENCE_STORE, { keyPath: ["generation", "key"] });
            store.createIndex(GENERATION_INDEX, "generation", { unique: false });
          }
          if (!db.objectStoreNames.contains(BODY_STORE)) db.createObjectStore(BODY_STORE, { keyPath: "path" });
          // v10 adds only a disposable URL-owner cache; neutral sources and graph generations remain intact.
          if (!db.objectStoreNames.contains(URL_STORE)) db.createObjectStore(URL_STORE, { keyPath: "path" });
          if (!db.objectStoreNames.contains(SNAPSHOT_CHUNK_STORE)) {
            const store = db.createObjectStore(SNAPSHOT_CHUNK_STORE, { keyPath: ["generation", "kind", "index"] });
            store.createIndex(GENERATION_INDEX, "generation", { unique: false });
          }
          // Version 5 adds only neutral-source storage. Legacy graph schemas and body-v2
          // records remain readable and are migrated lazily by the source adapter.
          if (!db.objectStoreNames.contains(SOURCE_HEAD_STORE)) {
            db.createObjectStore(SOURCE_HEAD_STORE, { keyPath: "sourceId" });
          }
          for (const name of [SOURCE_CHUNK_STORE, SOURCE_POSTING_STORE]) {
            if (db.objectStoreNames.contains(name)) continue;
            const store = db.createObjectStore(name, { keyPath: ["sourceId", "revision", "family", "index"] });
            store.createIndex(SOURCE_REVISION_INDEX, ["sourceId", "revision"]);
            store.createIndex(SOURCE_FAMILY_INDEX, ["sourceId", "revision", "family"]);
            if (name === SOURCE_POSTING_STORE) store.createIndex(SOURCE_LOOKUP_INDEX, ["kind", "key", "sourceId", "revision", "family", "index"]);
          }
          // v6 adds an independently rebuildable, two-slot dependency catalog. No source head,
          // body, graph pointer or reader lease is rewritten by this upgrade.
          if (!db.objectStoreNames.contains(SOURCE_DEPENDENCY_STORE)) {
            db.createObjectStore(SOURCE_DEPENDENCY_STORE, { keyPath: ["slot", "bucket", "index"] });
            request.transaction?.objectStore(META_STORE).put(sourceDependencyState(0, 0));
          }
          // v7 retains all v5/v6 bytes and adds only durable repair owners and root-slot leases.
          if (!db.objectStoreNames.contains(SOURCE_IMPACT_STORE)) {
            db.createObjectStore(SOURCE_IMPACT_STORE, { keyPath: "owner" }).createIndex(SOURCE_IMPACT_SLOT_INDEX, "slot");
          }
          // v8 adds an incrementally maintained source-local dependency derivative. Immutable rows
          // are selected by a per-source owner activated with the source head; no vault-wide catalog
          // is built or migrated during this schema upgrade.
          if (!db.objectStoreNames.contains(SOURCE_LOCAL_DEPENDENCY_STORE)) {
            const store = db.createObjectStore(SOURCE_LOCAL_DEPENDENCY_STORE, { keyPath: ["sourceId", "sourceRevision", "index"] });
            store.createIndex(SOURCE_LOCAL_LOOKUP_INDEX, ["key", "sourceId", "sourceRevision", "index"]);
            store.createIndex(SOURCE_LOCAL_REVISION_INDEX, ["sourceId", "sourceRevision"]);
          }
          if (!db.objectStoreNames.contains(SOURCE_LOCAL_OWNER_STORE)) db.createObjectStore(SOURCE_LOCAL_OWNER_STORE, { keyPath: "sourceId" });
          if (!db.objectStoreNames.contains(SOURCE_LOCAL_KEY_STORE)) db.createObjectStore(SOURCE_LOCAL_KEY_STORE, { keyPath: "key" });
          // v9 adds only the durable source-local repair journal plus the pending counter on the
          // existing state record. Accepted v8 rows and every unrelated store stay untouched.
          const hadLocalRepairStore = db.objectStoreNames.contains(SOURCE_LOCAL_REPAIR_STORE);
          if (!hadLocalRepairStore) db.createObjectStore(SOURCE_LOCAL_REPAIR_STORE, { keyPath: "sourceId" });
          const meta = request.transaction?.objectStore(META_STORE);
          if (meta && request.transaction && event.oldVersion < 8) {
            meta.put(sourceLocalDependencyState());
          } else if (meta && request.transaction && event.oldVersion === 8) {
            // The accepted d61dc7f v8 schema has source-local rows/owners/key counts and a four-field
            // state record, but no repair store. Preserve every accepted byte and only add pending: 0.
            const state = meta.get(SOURCE_LOCAL_DEPENDENCY_STATE_KEY);
            state.onsuccess = () => {
              const raw: unknown = state.result;
              if (legacySourceLocalDependencyState(raw)) meta.put({ ...raw, pending: 0 });
            };
          }
          if (meta && !meta.indexNames.contains(SOURCE_IMPACT_LEASE_INDEX)) meta.createIndex(SOURCE_IMPACT_LEASE_INDEX, "impactSlot");
          if (meta && !meta.indexNames.contains(SOURCE_LEASE_INDEX)) meta.createIndex(SOURCE_LEASE_INDEX, ["sourceId", "revision"]);
        };
        request.onsuccess = () => {
          const db = request.result;
          if (settled || this.closed || epoch !== this.openEpoch) {
            // A blocked request can later succeed after we already degraded for this attempt.
            // Never leak that late connection or let it replace a newer successful retry.
            try { db.close(); } catch { /* stale open only */ }
            return;
          }
          settled = true;
          clearOpenTimeout();
          this.openFailureCount = 0;
          this.openRetryAfter = 0;
          this.interrupted = false;
          this.connection = db;
          db.onversionchange = () => { this.storageFailed(db, "version-change"); };
          db.onclose = () => { this.storageFailed(db, "connection-close"); };
          db.onerror = (event) => {
            if (!this.isExpectedSourceAbort(event)) this.storageFailed(db, "database-error",
              event.target instanceof IDBRequest || event.target instanceof IDBTransaction ? event.target.error : undefined);
          };
          db.onabort = (event) => {
            if (!this.isExpectedSourceAbort(event) && event.target instanceof IDBTransaction && event.target.error) this.storageFailed(db, "database-abort", event.target.error);
          };
          resolve(db);
        };
        request.onerror = () => {
          if (request.error?.name === "VersionError") this.newerDatabase = true;
          fail("open-error", request.error);
        };
        request.onblocked = () => fail("open-blocked");
      } catch (error) {
        fail("open-exception", error);
      }
    }));
    this.dbPromise = pending;
    return pending;
  }

  /** Join a single existing deadline. Retiring a source pass releases only its own timer. */
  private waitForOpenRetry(delay: number, signal?: AbortSignal): Promise<void> {
    return new Promise<void>(/** Release ownership on cache close, cancellation or expiry. */ resolve => {
      let timer: number | null = null;
      /** Settle once through the same owner, including when close races the timer callback. */
      const finish = (): void => {
        if (!this.snapshotOpenWaiters.delete(finish)) return;
        signal?.removeEventListener("abort", finish);
        if (timer !== null) window.clearTimeout(timer);
        resolve();
      };
      this.snapshotOpenWaiters.add(finish);
      signal?.addEventListener("abort", finish, {once: true});
      timer = window.setTimeout(finish, delay);
    });
  }

  /** Let a broad pass join the short backoffs of a formerly healthy connection. Bound each
   * interrupted pass to two normal open attempts, never the long persistent-failure interval.
   * A reopened handle proves only availability. The caller must reselect the interrupted
   * source and complete the original durable sequence and native input checks. */
  async recoverInventoryConnection(current: () => boolean, signal: AbortSignal): Promise<boolean> {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (this.closed || signal.aborted || this.newerDatabase || !current()) return false;
      if (this.connection) return true;
      const delay = Math.max(0, this.openRetryAfter - Date.now());
      if (delay > 5000) return false;
      if (delay > 0) await this.waitForOpenRetry(delay, signal);
      if (this.closed || signal.aborted || !current()) return false;
      if (await this.open()) return !this.closed && !signal.aborted && current();
    }
    return false;
  }

  /**
   * A transient connection backoff is not a missing/corrupt snapshot. Join that existing timed
   * recovery once before decoding, then let the normal opener enforce blocked/newer/failure policy.
   * No chunk is replayed and ordinary point reads remain nonblocking. Caller values are fenced
   * on both sides of the wait; the cache's closed lifetime settles it immediately.
   */
  private async openSnapshot(isCurrent: (operation?: SnapshotReadOperation) => boolean,
    recovery: {used: boolean} = {used: false}): Promise<IDBDatabase | null> {
    const db = await this.open();
    if (db || !isCurrent("open") || this.closed || this.newerDatabase || this.openFailureCount === 0 || recovery.used) return db;
    recovery.used = true;
    this.snapshotConnectionRetries++;
    const delay = Math.max(0, this.openRetryAfter - Date.now());
    if (delay > 0) await this.waitForOpenRetry(delay);
    if (this.closed || !isCurrent("open")) return null;
    const recovered = await this.open();
    if (!isCurrent("open")) return null;
    if (recovered) this.snapshotConnectionRecoveries++;
    return recovered;
  }



  /** Fence pending opens/source writes immediately; unload never waits for asynchronous persistence. */
  close(): void {
    this.closed = true;
    for (const settle of this.snapshotOpenWaiters) settle();
    this.openEpoch += 1;
    this.sources.close();
    for (const transaction of this.maintenanceReads) {
      try { transaction.abort(); } catch { /* A completed estimate already released its cursor. */ }
    }
    this.maintenanceReads.clear();
    this.connection = null;
    if (this.bodyWriteTimer !== null) window.clearTimeout(this.bodyWriteTimer);
    this.bodyWriteTimer = null;
    this.queuedBodyWrites.clear();
    this.queuedBodyBytes = 0;
    const pending = this.dbPromise;
    this.dbPromise = null;
    void pending?.then((db) => {
      try { db?.close(); } catch { /* shutdown only */ }
    });
  }

  /**
   * Settings-only, best-effort logical payload size for this database. One readonly cursor per
   * store avoids retaining all source records or counting unrelated origin storage. Closing the
   * owner cancels an in-flight estimate; unavailable, failed or oversized records return null.
   */
  async estimateStoredBytes(): Promise<number | null> {
    const db = await this.open();
    if (!db || this.closed) return null;
    let bytes = 0;
    try {
      for (const name of Array.from(db.objectStoreNames)) {
        if (this.closed) return null;
        const measured = await this.estimateStoreBytes(db, name);
        if (measured === null || this.closed) return null;
        bytes += measured;
        if (!Number.isSafeInteger(bytes)) return null;
      }
      return bytes;
    } catch { return null; }
  }

  /** Own a single streaming transaction and acknowledge a subtotal only after it commits. */
  private estimateStoreBytes(db: IDBDatabase, name: string): Promise<number | null> {
    return new Promise<number | null>(/** Cursor values stay private to the storage owner. */ resolve => {
      let transaction: IDBTransaction | undefined;
      let bytes = 0;
      let complete = false;
      let settled = false;
      /** Clear maintenance ownership exactly once on every terminal transaction/request event. */
      const finish = (result: number | null): void => {
        if (settled) return;
        settled = true;
        if (transaction) this.maintenanceReads.delete(transaction);
        resolve(result);
      };
      /** Stop the current cursor on cancellation or a malformed/unbounded record. */
      const fail = (): void => {
        try { transaction?.abort(); } catch { /* Already terminal or never opened. */ }
        finish(null);
      };
      try {
        transaction = this.openTransaction(db, name, "readonly");
        this.maintenanceReads.add(transaction);
        transaction.oncomplete = /** In-flight requests alone never certify a complete scan. */ () => finish(complete && !this.closed ? bytes : null);
        transaction.onabort = /** Closing the cache cancels settings maintenance. */ () => finish(null);
        transaction.onerror = fail;
        const request = transaction.objectStore(name).openCursor();
        request.onerror = fail;
        request.onsuccess = /** Process only this cursor record before requesting the next host task. */ () => {
          if (settled || this.closed) { fail(); return; }
          const cursor = request.result;
          if (!cursor) { complete = true; return; }
          try {
            const measured = estimatedStoredValueBytes([cursor.key, cursor.value]);
            if (measured === null || !Number.isSafeInteger(bytes + measured)) { fail(); return; }
            bytes += measured;
            cursor.continue();
          } catch { fail(); }
        };
      } catch { fail(); }
    });
  }

  /**
   * End this cache/repository lifetime, discard queued body writes and delete only this vault's
   * K-Plex database. A live policy replacement can wait for closing connections to drain.
   * Failure leaves this owner closed. Concurrent calls share the same deletion request.
   */
  purgeAndClose(allowConnectionDrain = false): Promise<boolean> {
    if (this.purgePromise) return this.purgePromise;
    const pending = this.dbPromise;
    // Assign the promise before close retires source readers: their cleanup cannot reopen a
    // database which is being deleted. The microtask also lets close install its late-open fence.
    this.purgePromise = Promise.resolve().then(/** Wait for any pending normal handle to close before deletion. */ async () => {
      try { await pending; } catch { /* A failed open must not prevent deleting a disposable cache. */ }
      if (typeof indexedDB === "undefined") return false;
      return new Promise<boolean>(/** A replacement can proceed only after native deletion succeeds. */ resolve => {
        let deadline: number | null = null;
        const finish = (removed: boolean): void => {
          if (deadline !== null) window.clearTimeout(deadline);
          resolve(removed);
        };
        try {
          const request = indexedDB.deleteDatabase(safeDbName(this.vaultName));
          if (allowConnectionDrain) deadline = window.setTimeout(() => finish(false), 15_000);
          request.onsuccess = () => finish(true);
          request.onerror = () => finish(false);
          request.onblocked = () => {if (!allowConnectionDrain) finish(false);};
        } catch { finish(false); }
      });
    });
    this.close();
    return this.purgePromise;
  }

  /** Read the admission marker before any graph, source, body, or URL cache producer starts. */
  async readIndexPathPolicy(): Promise<string | null> {
    const db = await this.open();
    if (!db) return null;
    const tx = this.openTransaction(db, META_STORE, "readonly");
    const done = transactionDone(tx);
    const value: unknown = await requestResult(tx.objectStore(META_STORE).get("never-index-policy"));
    await done;
    const policy: unknown = value && typeof value === "object" ? Reflect.get(value, "policy") : undefined;
    return typeof policy === "string" ? policy : "";
  }

  /** Declare a known-empty cache to be owned by this captured path policy. */
  async writeIndexPathPolicy(policy: string): Promise<void> {
    const db = await this.open();
    if (!db) throw new Error("Index path policy storage is unavailable");
    const tx = this.openTransaction(db, META_STORE, "readwrite");
    const done = transactionDone(tx);
    tx.objectStore(META_STORE).put({key: "never-index-policy", policy});
    await done;
  }

  /** Read an activated complete generation or a separately activated partial checkpoint. */
  async readSnapshotMeta(key: "active" | "checkpoint" = "active"): Promise<IndexedDbSnapshotMeta | null> {
    const db = await this.open();
    if (!db) return null;
    try {
      const tx = this.openTransaction(db, META_STORE, "readonly");
      const done = transactionDone(tx);
      const value = await requestUnknownResult(tx.objectStore(META_STORE).get(key));
      await done;
      return isIndexedDbSnapshotMeta(value) && value.key === key ? value : null;
    } catch {
      return null;
    }
  }

  /** Read both generation pointers in one transaction and distinguish missing cache from unavailable storage. */
  async readSnapshotCatalog(): Promise<{
    available: boolean;
    active: IndexedDbSnapshotMeta | null;
    checkpoint: IndexedDbSnapshotMeta | null;
    invalidActive: boolean;
    invalidCheckpoint: boolean;
  }> {
    const unavailable = { available: false, active: null, checkpoint: null, invalidActive: false, invalidCheckpoint: false };
    const db = await this.open();
    if (!db) return unavailable;
    try {
      const tx = this.openTransaction(db, META_STORE, "readonly");
      const done = transactionDone(tx);
      const store = tx.objectStore(META_STORE);
      const [rawActive, rawCheckpoint] = await Promise.all([
        requestUnknownResult(store.get("active")), requestUnknownResult(store.get("checkpoint")),
      ]);
      await done;
      return {
        available: true,
        active: isIndexedDbSnapshotMeta(rawActive) && rawActive.key === "active" ? rawActive : null,
        checkpoint: isIndexedDbSnapshotMeta(rawCheckpoint) && rawCheckpoint.key === "checkpoint" ? rawCheckpoint : null,
        invalidActive: rawActive !== undefined && (!isIndexedDbSnapshotMeta(rawActive) || rawActive.key !== "active"),
        invalidCheckpoint: rawCheckpoint !== undefined && (!isIndexedDbSnapshotMeta(rawCheckpoint) || rawCheckpoint.key !== "checkpoint"),
      };
    } catch { return unavailable; }
  }

  /** Read only bounded, path-free diagnostic fields from untrusted persisted metadata. */
  async readIndexDiagnostics(): Promise<IndexDiagnosticEntry[]> {
    const db = await this.open();
    if (!db) return [];
    try {
      const tx = this.openTransaction(db, META_STORE, "readonly");
      const done = transactionDone(tx);
      const value = await requestUnknownResult(tx.objectStore(META_STORE).get("diagnostics"));
      await done;
      if (!isUnknownRecord(value) || !Array.isArray(value.entries)) return [];
      return sanitizeIndexDiagnostics(value.entries);
    } catch { return []; }
  }

  /** Save sanitized local history without changing cache schema or blocking indexing on failure. */
  async writeIndexDiagnostics(entries: readonly IndexDiagnosticEntry[]): Promise<void> {
    const db = await this.open();
    if (!db) return;
    try {
      const tx = this.openTransaction(db, META_STORE, "readwrite");
      tx.objectStore(META_STORE).put({ key: "diagnostics", entries: sanitizeIndexDiagnostics(entries) });
      await transactionDone(tx);
    } catch { /* Diagnostics must never block indexing. */ }
  }

  async getPages(generation: string, paths: readonly string[]): Promise<Map<string, PersistedPage>> {
    const unique = [...new Set(paths.filter(Boolean))];
    const result = new Map<string, PersistedPage>();
    if (!unique.length) return result;
    const db = await this.open();
    if (!db) return result;
    try {
      const tx = this.openTransaction(db, PAGE_STORE, "readonly");
      const done = transactionDone(tx);
      const store = tx.objectStore(PAGE_STORE);
      const values = await Promise.all(unique.map((path) => requestResult(store.get([generation, path])) as Promise<PageRecord | undefined>));
      await done;
      for (const record of values) if (record?.value) result.set(record.path, record.value);
    } catch {
      return result;
    }
    return result;
  }

  snapshotUsesChunks(meta: IndexedDbSnapshotMeta): boolean {
    return meta.schema >= 3 && Number.isInteger(meta.pageChunkCount) && Number.isInteger(meta.evidenceChunkCount);
  }

  /** Stream pages with full boundary checks and optional timing of existing chunk transactions.
   * The record guard is only for private synchronous decoding. Treat stored rows as read-only
   * because two pages in a chunk may refer to the same neighbour record. */
  async iterateSnapshotPages(
    meta: IndexedDbSnapshotMeta,
    onPage: (page: PersistedPage) => void,
    isCurrent: (operation?: SnapshotReadOperation) => boolean = () => true,
    onFailure?: (reason: SnapshotReadFailureReason) => void,
    isRecordCurrent: (operation?: SnapshotReadOperation) => boolean = isCurrent,
    timing?: NavigationPhaseTiming,
  ): Promise<boolean> {
    if (meta.schema >= 3 && Number.isInteger(meta.pageChunkCount)) {
      return this.iterateChunks(meta.generation, "pages", meta.pageChunkCount ?? 0, (value) => onPage(value as PersistedPage), isCurrent, onFailure, isRecordCurrent, timing);
    }
    return this.iteratePages(meta.generation, onPage, isCurrent, onFailure);
  }

  /** Stream evidence privately, preserving full storage/task guards and legacy cursor reentry validation. */
  async iterateSnapshotEvidence(
    meta: IndexedDbSnapshotMeta,
    onEvidence: (evidence: PersistedEvidenceDeclaration) => void,
    isCurrent: (operation?: SnapshotReadOperation) => boolean = () => true,
    onFailure?: (reason: SnapshotReadFailureReason) => void,
    isRecordCurrent: (operation?: SnapshotReadOperation) => boolean = isCurrent,
    timing?: NavigationPhaseTiming,
  ): Promise<boolean> {
    if (meta.schema >= 3 && Number.isInteger(meta.evidenceChunkCount)) {
      return this.iterateChunks(meta.generation, "evidence", meta.evidenceChunkCount ?? 0, (value) => onEvidence(value as PersistedEvidenceDeclaration), isCurrent, onFailure, isRecordCurrent, timing);
    }
    return this.iterateEvidence(meta.generation, onEvidence, isCurrent, onFailure);
  }

  /**
   * Decode bounded transaction batches, validating caller values after every suspension. Records
   * remain private until the caller's final full guard; callbacks that reenter public code must
   * validate there. The record guard defaults to the full guard for all other consumers.
   * Time completed transactions separately from host yields and higher-priority holds.
   */
  private async iterateChunks(
    generation: string,
    kind: "pages" | "evidence",
    chunkCount: number,
    onValue: (value: PersistedPage | PersistedEvidenceDeclaration) => void,
    isCurrent: (operation?: SnapshotReadOperation) => boolean,
    onFailure?: (reason: SnapshotReadFailureReason) => void,
    isRecordCurrent: (operation?: SnapshotReadOperation) => boolean = isCurrent,
    timing?: NavigationPhaseTiming,
  ): Promise<boolean> {
    const streamStart = timing ? performance.now() : 0;
    const recovery = {used: false};
    let db = await this.openSnapshot(isCurrent, recovery);
    if (this.closed || !isCurrent("open")) { onFailure?.("cancelled"); return false; }
    if (!db || !db.objectStoreNames.contains(SNAPSHOT_CHUNK_STORE)) {
      onFailure?.("storage-unavailable");
      return false;
    }
    try {
      // Read a handful of chunk records per transaction. This avoids hundreds of thousands of
      // cursor continuations while also avoiding one enormous getAll() allocation on iOS.
      const readBatch = Platform.isIosApp ? 4 : Platform.isMobile ? 8 : 12;
      let sliceStartedAt = performance.now();
      for (let start = 0; start < chunkCount; start += readBatch) {
        await this.backgroundCheckpoint?.(timing, true);
        if (!isCurrent("checkpoint")) { onFailure?.("cancelled"); return false; }
        if (start === 0 && db !== this.connection) {
          // A source operation may retire the original handle while the first priority
          // checkpoint yields. Reacquire before decoding, sharing this stream's single wait.
          db = await this.openSnapshot(isCurrent, recovery);
          if (this.closed || !isCurrent("open")) { onFailure?.("cancelled"); return false; }
          if (!db || !db.objectStoreNames.contains(SNAPSHOT_CHUNK_STORE)) { onFailure?.("storage-unavailable"); return false; }
        }
        const end = Math.min(chunkCount, start + readBatch);
        const readStart = timing ? performance.now() : 0;
        if (timing) timing.firstReadAfterMs ??= Math.max(0, readStart - streamStart);
        const tx = this.openTransaction(db, SNAPSHOT_CHUNK_STORE, "readonly");
        const done = transactionDone(tx);
        const store = tx.objectStore(SNAPSHOT_CHUNK_STORE);
        const pending = Promise.all(Array.from({ length: end - start }, (_, offset) =>
          requestResult(store.get([generation, kind, start + offset])) as Promise<SnapshotChunkRecord | undefined>
        ));
        const dispatched = timing ? performance.now() : 0;
        const chunks = await pending;
        await done;
        if (timing) {
          timing.readCreditMs += this.completedGraphStorage?.(dispatched) ?? 0;
          timing.reads++;
          timing.readMs += Math.max(0, performance.now() - readStart);
        }
        if (!isCurrent("transaction")) { onFailure?.("cancelled"); return false; }
        for (const chunk of chunks) {
          if (!chunk) { onFailure?.("missing-chunk"); return false; }
          if (chunk.generation !== generation || chunk.kind !== kind || !Array.isArray(chunk.values)) {
            onFailure?.("invalid-chunk");
            return false;
          }
          const decoding = timing ? performance.now() : 0;
          let processed = 0;
          for (const value of chunk.values) {
            try { onValue(value); } catch { onFailure?.("invalid-record"); return false; }
            processed += 1;
            if (processed % 128 === 0 && !isRecordCurrent("record")) { onFailure?.("cancelled"); return false; }
          }
          if (timing) timing.decodeMs += Math.max(0, performance.now() - decoding);
          if (performance.now() - sliceStartedAt >= (Platform.isMobile ? 6 : 8)) {
            const yielded = timing ? performance.now() : 0;
            await yieldToHostTask();
            if (timing) timing.yieldMs += Math.max(0, performance.now() - yielded);
            if (!isCurrent("task")) { onFailure?.("cancelled"); return false; }
            await this.backgroundCheckpoint?.(timing, true);
            sliceStartedAt = performance.now();
            if (!isCurrent("checkpoint")) { onFailure?.("cancelled"); return false; }
          }
        }
      }
      return true;
    } catch {
      onFailure?.("read-error");
      return false;
    }
  }

  async iteratePages(generation: string, onPage: (page: PersistedPage) => void, isCurrent: () => boolean = () => true,
    onFailure?: (reason: SnapshotReadFailureReason) => void): Promise<boolean> {
    return this.iterateGeneration<PageRecord>(PAGE_STORE, generation, (record) => onPage(record.value), isCurrent, onFailure);
  }

  async iterateEvidence(generation: string, onEvidence: (evidence: PersistedEvidenceDeclaration) => void, isCurrent: () => boolean = () => true,
    onFailure?: (reason: SnapshotReadFailureReason) => void): Promise<boolean> {
    return this.iterateGeneration<EvidenceRecord>(EVIDENCE_STORE, generation, (record) => onEvidence(record.value), isCurrent, onFailure);
  }

  private async iterateGeneration<T>(storeName: string, generation: string, onValue: (value: T) => void, isCurrent: () => boolean,
    onFailure?: (reason: SnapshotReadFailureReason) => void): Promise<boolean> {
    const db = await this.openSnapshot(isCurrent);
    if (this.closed || !isCurrent()) { onFailure?.("cancelled"); return false; }
    if (!db) { onFailure?.("storage-unavailable"); return false; }
    let failureReason: SnapshotReadFailureReason | null = null;
    try {
      const tx = this.openTransaction(db, storeName, "readonly");
      const done = transactionDone(tx);
      const index = tx.objectStore(storeName).index(GENERATION_INDEX);
      await new Promise<void>((resolve, reject) => {
        const request = index.openCursor(IDBKeyRange.only(generation));
        request.onerror = () => reject(request.error ?? new Error("IndexedDB cursor failed"));
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) { resolve(); return; }
          if (!isCurrent()) {
            failureReason = "cancelled";
            try { tx.abort(); } catch { /* cancellation */ }
            resolve();
            return;
          }
          try { onValue(cursor.value as T); cursor.continue(); } catch {
            failureReason = "invalid-record";
            try { tx.abort(); } catch { /* invalid record */ }
            resolve();
          }
        };
      });
      await done;
      if (failureReason) onFailure?.(failureReason);
      return failureReason === null;
    } catch {
      onFailure?.(failureReason ?? "read-error");
      return false;
    }
  }

  /** Advance the active physical signature and both copies of one unchanged Markdown page.
   * Never recover a lost root or cancelled save by overwriting a competing writer. A missing
   * locator or incompatible payload can use the normal generation writer. All checks and writes
   * share one transaction, with no scheduler yields or unrelated work while it holds the stores. */
  async refreshSnapshotPage(input: SnapshotPageRefresh,
    isCurrent: () => boolean): Promise<"saved" | "unavailable" | "superseded"> {
    const {page, previousMtime} = input;
    /** A closed cache or a superseded graph cannot advance either stored copy. */
    const current = (): boolean => !this.closed && isCurrent();
    if (!current()) return "superseded";
    if (!canLocateSnapshotPage(page) || !Number.isFinite(previousMtime) || !Number.isFinite(page.mtime)
      || !Number.isFinite(input.nextCreatedAt) || !input.nextVaultSignature) return "unavailable";
    const previousWriter = this.snapshotWriteReceipt;
    const startedAt = Date.now(), startedAtMonotonic = window.performance.now();
    const db = await this.open();
    if (!current()) return "superseded";
    if (!db) return "unavailable";
    try {
      const result = await this.publishSnapshot(db, input, current);
      if (result === "saved" && this.snapshotWriteReceipt === previousWriter && previousWriter.outcome !== "running") {
        this.snapshotWriteReceipt = {phase: "activate", outcome: "complete", errorName: "none", pageChunks: 1,
          evidenceChunks: 0, pageRefresh: true, startedAt, elapsedMs: Math.max(0, window.performance.now() - startedAtMonotonic), ...emptySnapshotTimings};
      }
      return result;
    } catch {
      return current() ? "unavailable" : "superseded";
    }
  }

  /** Commit the pointer and any late stamp together. A competing full save or a refresh of the
   * prior root invalidates this comparison. Never hold the transaction across caller work. */
  private async publishSnapshot(db: IDBDatabase, input: SnapshotPageRefresh | SnapshotActivation,
    current: () => boolean): Promise<"saved" | "unavailable" | "superseded"> {
    const {page} = input;
    const generation = "staged" in input ? input.staged.generation : input.generation;
    const tx = this.openTransaction(db, page ? [META_STORE, PAGE_STORE, SNAPSHOT_CHUNK_STORE] : META_STORE, "readwrite");
    try {
      const done = transactionDone(tx);
      const meta = tx.objectStore(META_STORE);
      const [active, checkpoint, point] = await Promise.all([
        requestUnknownResult(meta.get("active")), page && requestUnknownResult(meta.get("checkpoint")),
        page && requestUnknownResult(tx.objectStore(PAGE_STORE).get([generation, page.path])),
      ]);
      if (!current()) return "superseded";
      let target: IndexedDbSnapshotMeta;
      if ("staged" in input) {
        const matched = typeof input.previous === "string" ? snapshotRoot(active) === input.previous : sameSnapshotRoot(active, input.previous);
        if (!matched || (isUnknownRecord(active) && active.generation === generation)) return "superseded";
        target = input.staged;
      } else {
        if (!sameSnapshotRoot(active, input)) return "superseded";
        if (input.nextCreatedAt <= active.createdAt) return "unavailable";
        target = active;
        target.vaultSignature = input.nextVaultSignature;
        target.createdAt = input.nextCreatedAt;
      }
      if (page) {
        if (target.schema !== 3 || target.urlAliasVersion !== URL_ALIAS_FACET_VERSION
          || (isUnknownRecord(checkpoint) && checkpoint.generation === generation)) return "unavailable";
        const copies = await updatedSnapshotCopies(tx, target, point, page, "staged" in input ? undefined : input.previousMtime);
        if (!current()) return "superseded";
        if (!copies) return "unavailable";
        // The last autosave may precede serialization or change only size. A matching staged
        // pair still needs validation, but can activate without rewriting a high-degree chunk.
        if (copies.changed || !("staged" in input)) {
          tx.objectStore(PAGE_STORE).put(copies.point);
          tx.objectStore(SNAPSHOT_CHUNK_STORE).put(copies.chunk);
        }
      }
      await requestUnknownResult(meta.put(target));
      if (!current()) {
        tx.abort();
        return "superseded";
      }
      await done;
      return "saved";
    } catch (error) {
      // A synchronous put exception can leave earlier requests queued to commit on their own.
      try { tx.abort(); } catch { /* The failed transaction already finished. */ }
      throw error;
    }
  }

  /** Serialize one graph generation in bounded transactions, then atomically activate its key.
   * Budget the full unshared payload even when repeated neighbours take less space in a chunk.
   * Cancellation leaves unreachable chunks for later orphan cleanup and preserves prior metadata.
   * The optional failure callback reports a fixed, path-free code for support diagnostics.
   * A caller may supply normal-paced write checkpoints so admitted saves finish across focus loss.
   * For active saves, fold seals admission once before activation. Its caller owns any pending
   * host acknowledgment and cancellation. False cancels, null keeps the original stamps, and
   * a verified page replaces only its physical stamp and vault signature. */
  async writeSnapshot(
    meta: Omit<IndexedDbSnapshotMeta, "key" | "schema" | "generation" | "pageChunkCount" | "evidenceChunkCount">,
    pages: Iterable<PersistedPage>,
    evidence: Iterable<PersistedEvidenceDeclaration>,
    isCurrent: () => boolean = () => true,
    key: "active" | "checkpoint" = "active",
    onFailure?: (reason: SnapshotWriteFailureReason) => void,
    writeCheckpoint?: () => Promise<void>,
    fold?: () => SnapshotFoldDecision | Promise<SnapshotFoldDecision>,
  ): Promise<boolean> {
    const startedAtMonotonic = window.performance.now();
    this.snapshotWriteStartedAtMonotonic = startedAtMonotonic;
    const receipt = this.snapshotWriteReceipt = {phase: "open", outcome: "running", errorName: "none",
      pageChunks: 0, evidenceChunks: 0, startedAt: Date.now(), elapsedMs: 0, pageRefresh: false, ...emptySnapshotTimings};
    const db = await this.open();
    if (!db) { receipt.outcome = "unavailable"; receipt.elapsedMs = Math.max(0, window.performance.now() - startedAtMonotonic); onFailure?.("storage-unavailable"); return false; }
    const generation = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    this.snapshotWriters.add(generation);
    const batchSize = Platform.isIosApp ? 120 : Platform.isMobile ? 240 : 700;
    const pageChunkSize = Platform.isIosApp ? 256 : Platform.isMobile ? 384 : 512;
    const evidenceChunkSize = Platform.isIosApp ? 512 : Platform.isMobile ? 768 : 1024;
    const evidenceChunkBatchSize = Platform.isIosApp ? 2 : Platform.isMobile ? 4 : 12;
    // Record counts alone do not bound structured-clone cost: one high-degree page can dwarf
    // hundreds of ordinary pages. Keep both transactions and chunk payloads under approximate
    // byte budgets so snapshot maintenance remains background work rather than a visible pause.
    const pageBatchByteBudget = Platform.isIosApp ? 1_250_000 : Platform.isMobile ? 2_500_000 : 5_000_000;
    const pageChunkByteBudget = Platform.isIosApp ? 700_000 : Platform.isMobile ? 1_400_000 : 2_800_000;
    const evidenceChunkByteBudget = Platform.isIosApp ? 600_000 : Platform.isMobile ? 1_200_000 : 2_400_000;
    const evidenceFlushByteBudget = Platform.isIosApp ? 1_200_000 : Platform.isMobile ? 2_400_000 : 4_800_000;
    let pageChunkCount = 0;
    let evidenceChunkCount = 0;
    let previous: SnapshotBaseline | undefined;
    // Measure only the native wait after every put and any metadata work. Synchronous
    // cloning stays charged. A failed transaction neither refunds work nor advances a batch.
    const finishBatch = async (done: Promise<void>): Promise<void> => {
      const dispatched = performance.now();
      await done;
      receipt.storageCreditMs += this.completedGraphStorage?.(dispatched, "snapshot") ?? 0;
      const committed = performance.now();
      receipt.storageWaitMs += committed - dispatched;
      await (writeCheckpoint ?? this.backgroundCheckpoint)?.();
      receipt.checkpointMs += performance.now() - committed;
      // IndexedDB completion is asynchronous, but serialization/structured cloning happens on the
      // caller thread. Give input/paint a real task boundary after every bounded write wave on all
      // platforms; desktop gets larger waves above, so this does not become a per-record yield.
      await yieldToHostTask();
    };
    const cancelAndCleanup = async (): Promise<boolean> => {
      receipt.outcome = "cancelled";
      // Do not launch a large delete transaction in the same moment the user resumes editing.
      // The incomplete generation is unreachable (META_STORE still points at the previous one)
      // and the low-priority orphan sweep will remove it after a long quiet period.
      onFailure?.("cancelled");
      return false;
    };

    try {
      receipt.phase = "pages";
      const pagesStarted = performance.now();
      const pageBatch: PageRecord[] = [];
      let pageBatchBytes = 0;
      let pageChunkValues: PersistedPage[] = [];
      let pageChunkBytes = 0;
      const pageChunks: SnapshotChunkRecord[] = [];
      const sharedRelations = new Map<string, PersistedRelation>();
      /** Release the table with its chunk; another structured clone cannot reuse these references. */
      const finishPageChunk = (): void => {
        if (!pageChunkValues.length) return;
        pageChunks.push({ generation, kind: "pages", index: pageChunkCount++, values: pageChunkValues });
        receipt.pageChunks = pageChunkCount;
        sharedRelations.clear();
        pageChunkValues = [];
        pageChunkBytes = 0;
      };
      const flushPages = async (): Promise<boolean> => {
        if (!pageBatch.length && !pageChunks.length) return true;
        if (!isCurrent()) return false;
        const sampleRoot = key === "active" && !!fold && previous === undefined;
        const stores = [PAGE_STORE, SNAPSHOT_CHUNK_STORE];
        if (sampleRoot) stores.push(META_STORE);
        const tx = this.openTransaction(db, stores, "readwrite");
        const store = tx.objectStore(PAGE_STORE);
        const chunkStore = tx.objectStore(SNAPSHOT_CHUNK_STORE);
        for (const record of pageBatch) store.put(record);
        for (const chunk of pageChunks) chunkStore.put(chunk);
        pageBatch.length = 0;
        pageBatchBytes = 0;
        pageChunks.length = 0;
        const done = transactionDone(tx);
        if (sampleRoot) {
          // Reuse the first page transaction. No per-page history or extra round trip.
          previous = snapshotRoot(await requestUnknownResult(tx.objectStore(META_STORE).get("active")));
        }
        await finishBatch(done);
        return isCurrent();
      };
      for (const input of pages) {
        const estimatedBytes = estimatedPageBytes(input);
        // Stage a single page for both stores, releasing any redundant input arrays immediately.
        const page = pageForSnapshotChunk(input, sharedRelations);
        const record: PageRecord = { generation, path: page.path, value: page };
        // The current chunk may close on either a byte or a row limit, independently of page batches.
        if (canLocateSnapshotPage(page)) record.chunkIndex = pageChunkCount;
        pageBatch.push(record);
        pageBatchBytes += estimatedBytes;
        pageChunkValues.push(page);
        pageChunkBytes += estimatedBytes;
        if (pageChunkValues.length >= pageChunkSize || pageChunkBytes >= pageChunkByteBudget) finishPageChunk();
        if ((pageBatch.length >= batchSize || pageBatchBytes >= pageBatchByteBudget) && !(await flushPages())) return await cancelAndCleanup();
      }
      finishPageChunk();
      if (!(await flushPages())) return await cancelAndCleanup();

      // Schema-3 restore reads evidence exclusively from snapshotChunks. Writing the same 249k
      // declarations again as individual EVIDENCE_STORE records doubled the I/O and made every
      // cache refresh needlessly expensive. Keep the legacy store for schema-1/2 migration only.
      let evidenceChunkValues: PersistedEvidenceDeclaration[] = [];
      receipt.phase = "evidence";
      const evidenceStarted = performance.now();
      receipt.pagesMs = evidenceStarted - pagesStarted;
      let evidenceChunkBytes = 0;
      let pendingEvidenceBytes = 0;
      const evidenceChunks: SnapshotChunkRecord[] = [];
      const finishEvidenceChunk = (): void => {
        if (!evidenceChunkValues.length) return;
        evidenceChunks.push({ generation, kind: "evidence", index: evidenceChunkCount++, values: evidenceChunkValues });
        receipt.evidenceChunks = evidenceChunkCount;
        evidenceChunkValues = [];
        evidenceChunkBytes = 0;
      };
      const flushEvidenceChunks = async (): Promise<boolean> => {
        if (!evidenceChunks.length) return true;
        if (!isCurrent()) return false;
        const tx = this.openTransaction(db, SNAPSHOT_CHUNK_STORE, "readwrite");
        const chunkStore = tx.objectStore(SNAPSHOT_CHUNK_STORE);
        for (const chunk of evidenceChunks) chunkStore.put(chunk);
        evidenceChunks.length = 0;
        pendingEvidenceBytes = 0;
        await finishBatch(transactionDone(tx));
        return isCurrent();
      };
      for (const declaration of evidence) {
        const estimatedBytes = estimatedEvidenceBytes(declaration);
        evidenceChunkValues.push(declaration);
        evidenceChunkBytes += estimatedBytes;
        pendingEvidenceBytes += estimatedBytes;
        if (evidenceChunkValues.length >= evidenceChunkSize || evidenceChunkBytes >= evidenceChunkByteBudget) {
          finishEvidenceChunk();
          if ((evidenceChunks.length >= evidenceChunkBatchSize || pendingEvidenceBytes >= evidenceFlushByteBudget) && !(await flushEvidenceChunks())) return await cancelAndCleanup();
        }
      }
      finishEvidenceChunk();
      if (!(await flushEvidenceChunks()) || !isCurrent()) return await cancelAndCleanup();

      receipt.phase = "activate";
      receipt.evidenceMs = performance.now() - evidenceStarted;
      // A late host acknowledgment must never hold a transaction. Keep a ready decision
      // synchronous so no later edit can slip between its guard and activation admission.
      const decision = key === "active" ? fold?.() : null;
      const update = decision && "then" in decision ? await decision : decision;
      if (this.closed || !isCurrent() || update === false) return await cancelAndCleanup();
      if (update && (previous === undefined || previous === "invalid" || !update.vaultSignature
        || !canLocateSnapshotPage(update.page) || !Number.isFinite(update.page.mtime))) return await cancelAndCleanup();
      const active: IndexedDbSnapshotMeta = {
        urlAliasVersion: URL_ALIAS_FACET_VERSION,
        ...meta,
        key,
        schema: 3,
        generation,
        pageChunkCount,
        evidenceChunkCount,
      };
      if (previous !== undefined) {
        if (update) active.vaultSignature = update.vaultSignature;
        const result = await this.publishSnapshot(db, {staged: active, previous, page: update?.page},
          /** Admission is sealed. A later edit or closed cache cancels before commit. */
          () => !this.closed && isCurrent());
        if (result !== "saved") return await cancelAndCleanup();
      } else {
        const tx = this.openTransaction(db, META_STORE, "readwrite");
        tx.objectStore(META_STORE).put(active);
        await transactionDone(tx);
      }
      // Once the metadata transaction commits, the generation is activated. A later cancellation
      // cannot retract it; the next restore will validate its physical/file signatures.
      receipt.outcome = "complete";
      return true;
    } catch (error) {
      receipt.outcome = "failed";
      let name = "unknown";
      try { if (error instanceof Error || error instanceof DOMException) name = error.name; }
      catch { /* Diagnostic inspection cannot replace the existing storage failure result. */ }
      receipt.errorName = ["AbortError", "QuotaExceededError", "InvalidStateError", "DataCloneError", "TransactionInactiveError", "UnknownError", "Error"].includes(name) ? name : "unknown";
      onFailure?.(error instanceof DOMException && error.name === "QuotaExceededError" ? "quota-exceeded" : "write-error");
      return false;
    } finally {
      receipt.elapsedMs = Math.max(0, window.performance.now() - startedAtMonotonic);
      this.snapshotWriters.delete(generation);
    }
  }

  /** Retire a partial checkpoint only after a complete snapshot has activated successfully. */
  async clearCheckpoint(): Promise<void> {
    const db = await this.open();
    if (!db) return;
    try {
      const tx = this.openTransaction(db, META_STORE, "readwrite");
      tx.objectStore(META_STORE).delete("checkpoint");
      await transactionDone(tx);
    } catch { /* cache cleanup only */ }
  }

  private generationRange(storeName: string, generation: string): IDBKeyRange | IDBKeyRange[] {
    if (storeName === SNAPSHOT_CHUNK_STORE) {
      return [
        IDBKeyRange.bound([generation, "evidence", 0], [generation, "evidence", Number.MAX_SAFE_INTEGER]),
        IDBKeyRange.bound([generation, "pages", 0], [generation, "pages", Number.MAX_SAFE_INTEGER]),
      ];
    }
    return IDBKeyRange.bound([generation, ""], [generation, "\uffff"]);
  }

  /** Reclaim at most 256 records per transaction, checking publication roots again after every
   * maintenance checkpoint. An older catalog cannot authorize deleting a now-active generation. */
  private async deleteGeneration(generation: string, isCurrent: () => boolean): Promise<void> {
    if (!isCurrent() || this.snapshotWriters.has(generation)) return;
    const db = await this.open();
    if (!db || !isCurrent()) return;
    // Root protection shares META_STORE with source writers. Bound each delete transaction and
    // yield outside it so cache reclamation cannot retain that store behind a new foreground edit.
    for (const storeName of [PAGE_STORE, EVIDENCE_STORE, SNAPSHOT_CHUNK_STORE]) {
      const ranges = this.generationRange(storeName, generation);
      for (const range of Array.isArray(ranges) ? ranges : [ranges]) {
        while (isCurrent() && !this.snapshotWriters.has(generation)) {
          await this.backgroundCheckpoint?.();
          if (!isCurrent() || this.snapshotWriters.has(generation)) return;
          try {
            const tx = this.openTransaction(db, [META_STORE, storeName], "readwrite");
            const done = transactionDone(tx), meta = tx.objectStore(META_STORE);
            const roots = await Promise.all([requestUnknownResult(meta.get("active")), requestUnknownResult(meta.get("checkpoint"))]);
            const protectedRoot = roots.some((value, index) => value !== undefined
              && (!isIndexedDbSnapshotMeta(value) || value.key !== (index === 0 ? "active" : "checkpoint") || value.generation === generation));
            if (protectedRoot || !isCurrent() || this.snapshotWriters.has(generation)) { await done; return; }
            const store = tx.objectStore(storeName), keys = await requestResult(store.getAllKeys(range, 256));
            // These are consecutive object-store primary keys. No writer can insert a key between
            // the endpoints in this transaction, so one inclusive range removes exactly this batch.
            if (keys.length) store.delete(IDBKeyRange.bound(keys[0], keys[keys.length - 1]));
            await done;
            if (keys.length < 256) break;
          } catch { return; /* Disposable cleanup retries on a later quiet period. */ }
        }
      }
    }
  }

  /** Sweep unreachable chunks at background boundaries, retaining active/checkpoint roots and writers. */
  async cleanupOrphanGenerations(activeGeneration: string, isCurrent: () => boolean = () => true): Promise<void> {
    await this.backgroundCheckpoint?.();
    if (!isCurrent()) return;
    const db = await this.open();
    if (!db || !isCurrent() || !db.objectStoreNames.contains(SNAPSHOT_CHUNK_STORE)) return;
    try {
      const tx = this.openTransaction(db, SNAPSHOT_CHUNK_STORE, "readonly");
      const done = transactionDone(tx);
      const index = tx.objectStore(SNAPSHOT_CHUNK_STORE).index(GENERATION_INDEX);
      const generations: string[] = [];
      await new Promise<void>((resolve, reject) => {
        const request = index.openKeyCursor(null, "nextunique");
        request.onerror = () => reject(request.error ?? new Error("IndexedDB generation scan failed"));
        request.onsuccess = () => {
          const cursor = request.result;
          if (!cursor) { resolve(); return; }
          if (!isCurrent()) { try { tx.abort(); } catch { /* cancellation */ } resolve(); return; }
          if (typeof cursor.key === "string") generations.push(cursor.key);
          cursor.continue();
        };
      });
      await done;
      if (!isCurrent()) return;
      const catalog = await this.readSnapshotCatalog();
      if (!catalog.available || catalog.invalidActive || catalog.invalidCheckpoint) return;
      const { active, checkpoint } = catalog;
      const stale = generations.filter((generation) => generation !== activeGeneration &&
        generation !== active?.generation && generation !== checkpoint?.generation && !this.snapshotWriters.has(generation));
      for (const generation of stale) {
        await this.backgroundCheckpoint?.();
        if (!isCurrent()) return;
        await this.deleteGeneration(generation, isCurrent);
      }
    } catch {
      return;
    }
  }

  /** Desktop can pack small notes during private restore. Keep mobile working sets unchanged. */
  get privateFacetBatchLimit(): 64 | 256 {
    return Platform.isMobile || Platform.isIosApp ? 64 : 256;
  }

  /** Read optional complete parser records in one transaction. Exact-token requests reject other
   * equal-stat records; native lifetime checks remain with the source owner after this await.
   * Only full navigation facet batches can credit waits. Notify the CPU slice owner only after
   * a real transaction completes. Queued and hot hits receive no credit or host turn. */
  async getBodies(requests: ReadonlyArray<BodyCacheRequest>, timing?: NavigationPhaseTiming,
    onStorageTurn?: () => void): Promise<Map<string, ParsedBodyMetadata>> {
    const result = new Map<string, ParsedBodyMetadata>();
    if (this.closed || !requests.length) return result;
    const missing = requests.filter(/** Avoid dispatch for current write-behind records. */ ({ path, mtime, inputToken }) => {
      const body = this.getQueuedBody(path, mtime, inputToken);
      if (!body) return true;
      result.set(path, body);
      return false;
    });
    if (timing) timing.bodyQueuedHits = (timing.bodyQueuedHits ?? 0) + requests.length - missing.length;
    if (!missing.length) return result;
    const db = await this.open();
    if (db && !this.closed) {
      try {
        const tx = this.openTransaction(db, BODY_STORE, "readonly");
        const done = transactionDone(tx);
        const store = tx.objectStore(BODY_STORE);
        const pending = Promise.all(missing.map(/** Dispatch all keys before the first transaction await. */
          ({ path }) => requestResult(store.get(path)) as Promise<BodyRecord | undefined>));
        if (timing) {
          timing.bodyTransactions = (timing.bodyTransactions ?? 0) + 1;
          timing.bodyRequests = (timing.bodyRequests ?? 0) + missing.length;
        }
        const dispatched = timing ? performance.now() : 0;
        const values = await pending;
        await done;
        if (timing) timing.readCreditMs += this.completedGraphStorage?.(dispatched) ?? 0;
        onStorageTurn?.();
        let hits = 0;
        for (let i = 0; i < missing.length; i += 1) {
          const request = missing[i];
          const value = values[i];
          if (value && value.path === request.path && value.mtime === request.mtime && value.parserVersion === BODY_CACHE_VERSION
            && (request.inputToken === undefined || value.inputToken === request.inputToken) && validCachedBody(value.body)) {
            result.set(request.path, value.body);
            hits++;
          }
        }
        if (timing) timing.bodyStoreHits = (timing.bodyStoreHits ?? 0) + hits;
      } catch { /* Queued parser data remains reusable when optional persistence is unavailable. */ }
    }
    if (this.closed) return new Map();
    // A producer can replace or enqueue a record while the readonly transaction is pending.
    for (const { path, mtime, inputToken } of requests) {
      const body = this.getQueuedBody(path, mtime, inputToken);
      if (body) result.set(path, body);
    }
    return result;
  }

  /** Peek completed write-behind data synchronously at a caller's native-I/O admission boundary.
   * Parser/path/mtime, optional exact-token and runtime guards apply; a hit grants no source authority. */
  getQueuedBody(path: string, mtime: number, inputToken?: string): ParsedBodyMetadata | null {
    const record = this.closed ? undefined : this.queuedBodyWrites.get(path);
    return record && record.path === path && record.mtime === mtime && record.parserVersion === BODY_CACHE_VERSION
      && (inputToken === undefined || record.inputToken === inputToken) && record.isCurrent?.() !== false
      && validCachedBody(record.body) ? record.body : null;
  }

  async bodyStoreReady(): Promise<boolean> {
    const db = await this.open();
    const ready = Boolean(db?.objectStoreNames.contains(BODY_STORE));
    return ready;
  }

  /** Preserve batching while rejecting retired inputs after connection acquisition. Only plain
   * complete parser records and opaque tokens reach structured-clone storage, never runtime guards. */
  async putBodies(records: ReadonlyArray<BodyCacheWrite>): Promise<boolean> {
    if (!records.length) return true;
    const db = await this.open();
    if (!db || this.closed || !db.objectStoreNames.contains(BODY_STORE)) return false;
    try {
      const currentRecords = records.filter(record => record.isCurrent?.() !== false);
      if (!currentRecords.length) return true;
      const tx = this.openTransaction(db, BODY_STORE, "readwrite");
      const done = transactionDone(tx);
      const store = tx.objectStore(BODY_STORE);
      for (const record of currentRecords) {
        // A function would make structured cloning fail. Persist only the complete parser record.
        store.put({ path: record.path, mtime: record.mtime, body: record.body, inputToken: record.inputToken,
          parserVersion: BODY_CACHE_VERSION } satisfies BodyRecord);
      }
      await done;
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Coalescing write-behind for live edits. Runtime graph publication must never wait for an
   * IndexedDB write: on Chromium/WebKit, unrelated snapshot maintenance can hold storage work for
   * seconds. The latest queued record for a path remains an optional read hit until its transaction
   * completes, including during failed flush/retry, unless the count/byte budget evicts it. Budgets
   * estimate parser DTO strings/containers rather than raw Markdown or actual process memory.
   * Queuing, retirement and eviction do not attest or alter durable neutral source facts.
   */
  queueBodyWrite(path: string, mtime: number, body: ParsedBodyMetadata, stamp?: BodyCacheStamp): void {
    if (this.closed || stamp?.isCurrent() === false) return;
    this.removeQueuedBody(path);
    // This estimates parser DTO strings/containers, not raw Markdown or actual process memory.
    // Existing bounded in-flight batches can additionally retain one retired queue's payloads.
    let bodyBytes = this.bodyPayloadBytes.get(body);
    if (bodyBytes === undefined) {
      bodyBytes = estimateReferenceRecordBytes(body);
      this.bodyPayloadBytes.set(body, bodyBytes);
    }
    const estimatedBytes = bodyBytes + 128 + 2 * path.length;
    const maxBytes = (Platform.isIosApp ? 4 : Platform.isMobile ? 8 : 32) * 1024 * 1024;
    const maxRecords = Platform.isIosApp ? 48 : Platform.isMobile ? 160 : 1200;
    // Dropping an optional accelerator never changes neutral facts, dirty state or live graph authority.
    if (estimatedBytes > maxBytes) return;
    while (this.queuedBodyWrites.size >= maxRecords || this.queuedBodyBytes + estimatedBytes > maxBytes) {
      const oldest = this.queuedBodyWrites.keys().next();
      if (oldest.done) break;
      this.removeQueuedBody(oldest.value);
    }
    this.queuedBodyWrites.set(path, { path, mtime, parserVersion: BODY_CACHE_VERSION, body, estimatedBytes,
      inputToken: stamp?.inputToken, isCurrent: stamp?.isCurrent });
    this.queuedBodyBytes += estimatedBytes;
    if (this.bodyWriteTimer !== null || this.bodyWriteInFlight) return;
    this.bodyWriteTimer = window.setTimeout(() => {
      this.bodyWriteTimer = null;
      void this.flushQueuedBodyWrites();
    }, Platform.isMobile ? 1200 : 700);
  }

  /** Identity guards keep completion of an old in-flight batch from removing a newer replacement. */
  private removeQueuedBody(path: string, expected?: QueuedBodyRecord): void {
    const record = this.queuedBodyWrites.get(path);
    if (!record || expected !== undefined && record !== expected) return;
    this.queuedBodyWrites.delete(path);
    this.queuedBodyBytes -= record.estimatedBytes;
  }

  /** Flush bounded batches without hiding in-flight hits or deleting a newer replacement for a path. */
  private async flushQueuedBodyWrites(): Promise<void> {
    if (this.closed || this.bodyWriteInFlight || !this.queuedBodyWrites.size) return;
    this.bodyWriteInFlight = true;
    try {
      const limit = Platform.isIosApp ? 16 : Platform.isMobile ? 32 : 64;
      while (!this.closed && this.queuedBodyWrites.size) {
        const records: QueuedBodyRecord[] = [];
        for (const record of this.queuedBodyWrites.values()) {
          if (record.isCurrent?.() === false) { this.removeQueuedBody(record.path, record); continue; }
          records.push(record);
          if (records.length >= limit) break;
        }
        if (!records.length) break;
        const ok = await this.putBodies(records);
        if (!ok) break;
        for (const record of records) {
          this.removeQueuedBody(record.path, record);
        }
        if (Platform.isMobile) await yieldToHostTask();
      }
    } finally {
      this.bodyWriteInFlight = false;
      if (!this.closed && this.queuedBodyWrites.size && this.bodyWriteTimer === null) {
        this.bodyWriteTimer = window.setTimeout(() => {
          this.bodyWriteTimer = null;
          void this.flushQueuedBodyWrites();
        }, Platform.isMobile ? 1500 : 900);
      }
    }
  }

  /** Read count/byte-bounded URL-owner pages; consumer work begins after its transaction completes.
   * The operation checkpoint must match its owning lane: a P3 URL restore cannot borrow the
   * shared P4 maintenance checkpoint, which would wait for its own active P3 owner forever.
   * Completed page acquisition reports progress outside transactions, never while awaiting I/O. */
  async readUrlOwners(consume: (records: readonly UrlOwnerRecord[]) => Promise<void>, isCurrent: () => boolean,
    operationCheckpoint: (() => Promise<void>) | undefined = this.backgroundCheckpoint, onProgress?: () => void,
    timing?: UrlPageTiming): Promise<boolean> {
    const db = await this.open();
    if (!db || !isCurrent()) return false;
    let after: IDBValidKey | undefined;
    const countLimit = Platform.isMobile ? 32 : 64, byteLimit = (Platform.isMobile ? 512 : 2048) * 1024;
    try {
      while (isCurrent()) {
        await operationCheckpoint?.();
        if (!isCurrent()) return false;
        const started = timing ? performance.now() : 0;
        const page = await this.readUrlOwnerPage(db, after, countLimit, byteLimit, isCurrent, !!timing);
        if (!isCurrent()) return false;
        const decoded = timing ? performance.now() : 0;
        if (timing) {
          timing.pageReads++;
          timing.records += page.values.length;
          timing.readMs += decoded - started;
          timing.readCreditMs += page.creditMs ?? 0;
        }
        onProgress?.();
        if (page.values.length) {
          const valid = page.values.filter(validUrlOwner);
          if (timing) timing.invalid += page.values.length - valid.length;
          await consume(valid);
          if (timing && isCurrent()) timing.replayMs += performance.now() - decoded;
        }
        if (page.exhausted) return true;
        if (page.lastKey === undefined) return false;
        after = page.lastKey;
        await operationCheckpoint?.();
      }
    } catch { return false; }
    return false;
  }

  /**
   * Retain at most one bounded URL page. A single oversized record is delivered alone; a record
   * exceeding the remaining page budget is revisited in the next transaction, not retained here.
   * Cursor callbacks never await, and transaction completion precedes the returned page.
   */
  private async readUrlOwnerPage(db: IDBDatabase, after: IDBValidKey | undefined, countLimit: number, byteLimit: number,
    isCurrent: () => boolean, measure = false): Promise<{ values: unknown[]; lastKey?: IDBValidKey; exhausted: boolean; creditMs: number }> {
    const tx = this.openTransaction(db, URL_STORE, "readonly"), done = transactionDone(tx);
    const values: unknown[] = []; let bytes = 0, lastKey: IDBValidKey | undefined, exhausted = false;
    const request = tx.objectStore(URL_STORE).openCursor(after === undefined ? undefined : IDBKeyRange.lowerBound(after, true));
    let dispatched = measure ? performance.now() : 0, creditMs = 0;
    request.onsuccess = /** Decode only one owner at a time and stop admitting records when either page bound is met. */ () => {
      if (!isCurrent()) { tx.abort(); return; }
      // Only a completed native turn earns credit. Measuring the entire transaction
      // would refund structured cloning, byte accounting and every cursor callback.
      if (measure) creditMs += this.completedGraphStorage?.(dispatched) ?? 0;
      const cursor = request.result;
      if (!cursor) { exhausted = true; return; }
      const value: unknown = cursor.value, measured = estimatedStoredValueBytes(value);
      if (measured === null || typeof cursor.key !== "string") { tx.abort(); return; }
      if (values.length && bytes + measured > byteLimit) return;
      values.push(value); bytes += measured; lastKey = cursor.key;
      if (values.length < countLimit && bytes < byteLimit) {
        cursor.continue();
        if (measure) dispatched = performance.now();
      }
    };
    await done;
    return { values, ...(lastKey === undefined ? {} : { lastKey }), exhausted, creditMs };
  }

  /** Persist a small URL-only batch; recheck the caller fence after opening storage and before starting its transaction. */
  async putUrlOwners(records: readonly Omit<UrlOwnerRecord, "version" | "parserVersion">[], isCurrent?: () => boolean): Promise<boolean> {
    const db = await this.open();
    if (!db || this.closed || isCurrent?.() === false) return false;
    try {
      const tx = this.openTransaction(db, URL_STORE, "readwrite"), done = transactionDone(tx);
      for (const record of records) tx.objectStore(URL_STORE).put({ ...record, version: URL_CACHE_VERSION, parserVersion: BODY_CACHE_VERSION });
      await done;
      return !this.closed && isCurrent?.() !== false;
    } catch { return false; }
  }

  /** Retire one modified/deleted/renamed owner without touching unrelated graph or neutral-source caches. */
  async deleteUrlOwner(path: string): Promise<void> {
    const db = await this.open();
    if (!db || this.closed) return;
    try {
      const tx = this.openTransaction(db, URL_STORE, "readwrite"), done = transactionDone(tx);
      tx.objectStore(URL_STORE).delete(path);
      await done;
    } catch { /* disposable cache cleanup only */ }
  }

  /** Reuse a complete parser record before optional persistence, matching an exact token when
   * supplied. This optional input neither acquires source authority nor authenticates stored bytes. */
  async getBody(path: string, mtime: number, inputToken?: string): Promise<ParsedBodyMetadata | null> {
    const queued = this.getQueuedBody(path, mtime, inputToken);
    if (queued) return queued;
    const db = await this.open();
    if (!db || this.closed) return this.getQueuedBody(path, mtime, inputToken);
    try {
      const tx = this.openTransaction(db, BODY_STORE, "readonly");
      const done = transactionDone(tx);
      const value = await requestResult(tx.objectStore(BODY_STORE).get(path)) as BodyRecord | undefined;
      await done;
      if (this.closed) return null;
      const hit = Boolean(value && value.path === path && value.mtime === mtime && value.parserVersion === BODY_CACHE_VERSION
        && (inputToken === undefined || value.inputToken === inputToken) && validCachedBody(value.body));
      return this.getQueuedBody(path, mtime, inputToken) ?? (hit ? value!.body : null);
    } catch {
      return this.getQueuedBody(path, mtime, inputToken);
    }
  }

  /** Scalar compatibility uses the same guarded serializer as the full-build and queued batch paths. */
  async putBody(path: string, mtime: number, body: ParsedBodyMetadata, stamp?: BodyCacheStamp): Promise<boolean> {
    return this.putBodies([{ path, mtime, body, ...stamp }]);
  }

  async deleteBody(path: string): Promise<void> {
    const db = await this.open();
    if (!db) return;
    try {
      const tx = this.openTransaction(db, BODY_STORE, "readwrite");
      const done = transactionDone(tx);
      tx.objectStore(BODY_STORE).delete(path);
      await done;
    } catch { /* cache cleanup only */ }
  }

  async clearLegacyLocalStorage(app: { saveLocalStorage(key: string, value: unknown): void }): Promise<void> {
    for (const key of [
      "k-plex:index-body-cache:v1",
      "k-plex:index-body-cache:v2",
      "k-plex:index-cache:v1",
      "k-plex:index-snapshot:v1",
      "excalibrain:index-body-cache:v2",
      "k-plex:mobile-diagnostics:v1",
    ]) {
      try { app.saveLocalStorage(key, null); } catch { /* migration only */ }
    }
  }
}
