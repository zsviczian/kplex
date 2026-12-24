/**
 * Public support-report privacy projection. Only enumerated categories and bounded counters cross
 * this application boundary, together with explicitly requested plugin/theme metadata; native
 * diagnostics remain unknown input and are never serialized intact.
 * Both host diagnostics commands share this projection. Folder counts, persistence counters and rejection
 * codes use the history allowlists. Navigation timings include only fixed phases and scalar
 * counters. No host/API reads or effectful callbacks
 * are accepted, including own accessors and arbitrary toJSON implementations.
 */
import { projectSupportCustomizations } from "./supportCustomizationProjection";
import {FOLDER_PROOF_FAILURES, projectIndexRecoveryDiagnostics, projectRestoreFolderCounts, projectSnapshotSaveDiagnostics, snapshotRestoreRejection,
  SNAPSHOT_CANCEL_KINDS, SNAPSHOT_CANCEL_PHASES, SNAPSHOT_HYDRATION_FAILURES, SNAPSHOT_RESTORE_ROUTES, SNAPSHOT_TOPOLOGY_ADMISSIONS,
  SNAPSHOT_TOPOLOGY_BLOCKS,
  SOURCE_INVENTORY_END_CAUSES, SOURCE_INVENTORY_LIMIT, SOURCE_INVENTORY_PROOF_MISSES, SOURCE_PASS_OUTCOMES, SOURCE_PASS_PHASES,
  RESTORE_DELTA_CLASSES, SNAPSHOT_REPAIR_BLOCKS, SNAPSHOT_SAVE_REASONS, UNCOVERED_RESOLVER_CAUSES} from "./indexRecoveryDiagnostics";
import {ACTIVITY_REASONS} from "./IndexingActivity";
import { SNAPSHOT_NAVIGATION_PHASES } from "./SnapshotNavigationDiagnostics";
import {GRAPH_BUILD_CANCELLATIONS, GRAPH_BUILD_FAILURES, GRAPH_BUILD_LIMIT, GRAPH_BUILD_PHASES, GRAPH_BUILD_TRIGGERS, GRAPH_BUILD_RETRY_REASONS} from "./GraphBuildDiagnostics";
import { SETTING_DIAGNOSTIC_KEYS } from "../core/graph/settingsPolicy";
import {CENTER_RECOVERY_OUTCOMES, sanitizeCenterRecoveryDiagnostic} from "../core/contracts/centerRecovery";
import { supportCode, supportCount, supportDuration, supportField, SUPPORT_PHASES } from "./SessionEventRecorder";

const SOURCE_REASONS = ["ready", "missing", "stale", "pending-metadata", "tombstone", "format-version", "invalid-head", "missing-chunk", "invalid-chunk",
  "invalid-frame", "missing-posting", "invalid-posting", "decode-budget", "unsupported-body-value", "storage-unavailable", "newer-database", "quota-exceeded",
  "read-error", "write-error", "cancelled", "superseded", "backpressure", "unsaved", "memory-budget", "catalog-uncertain", "activated", "activated-not-live",
  "dependency-pending", "dependency-invalid", "host-catalog-stale", "unsupported-scope"] as const;
const DECISION_REASONS = ["source-backed-physical-baseline", "source-node-incidence-recovery", "source-node-impact-pending", "presentation-inputs-pending",
  "presentation-settings-adapted", "url-cache-stalled", "startup-host-wave-cached-presentation", "checkpoint-restored", "complete-markdown-delta", "complete-modified-markdown", "complete-restored",
  "source-backed-policy-baseline", "compatible", "signature-format-changed", "retired-policy-reconcile", "retired-policy-no-affected-sources", "checkpoint-selected",
  "complete-snapshot-fresh", "complete-snapshot-stale", "snapshot-structure-mismatch",
  "source-changed-during-reconcile", "per-file-reconcile-complete", "physical-folder-inventory-revalidated",
  "snapshot-write-cancelled", "checkpoint-saved", "complete-saved"] as const;
const BUILD_PARTS = ["cold-progressive", "full-rebuild", "per-file-patch", "startup", "vault", "metadata", "kplex", "stale-snapshot", "no-snapshot",
  "partial-restore-incomplete", "post-initial-backlog", "initial-index", "create-during-rebuild", "create-markdown", "create", "delete-folder-failed", "delete",
  "rename-folder-failed", "rename-folder", "rename", "changed", "coalesced-backlog", "interval", "view-open", "view-visible", "direct", "unknown", "settings", "manual", "user-request"] as const;
const MILESTONES = ["onload", "settings-loaded", "layout-ready", "strict-ready", "on-demand-baseline-ready", "on-demand-center-requested", "on-demand-center-patched",
  "host-search-ready", "host-preview-ready", "first-requested-scope-authoritative", "url-background-start", "url-background-complete", "evidence-hydration-start",
  "evidence-hydration-end", "snapshot-catalog-read", "host-inventory-start", "host-inventory-end", "preview-available", "source-authority-await-ended",
  "requested-semantics-refresh-ended"] as const;
const STARTUP_COUNTERS = ["physicalRevisionComparisons", "headPageOwners", "inventoryFiles", "inventoryFolders"] as const;

/** Return an explicit unknown Boolean rather than treating arbitrary truthy host values as facts. */
export function supportBoolean(input: unknown): boolean | null { return typeof input === "boolean" ? input : null; }
/** Retain nonnegative finite timings with bounded precision and range; NaN/Infinity remain unknown. */
export function supportMilliseconds(input: unknown): number | null {
  return supportDuration(input);
}
/** Project a finite built-in counter list; never copy dynamic record keys from host diagnostics. */
export function supportCounters(input: unknown, names: readonly string[]): Record<string, number | null> {
  const result: Record<string, number | null> = {};
  for (const name of names) result[name] = supportCount(supportField(input, name));
  return result;
}
/** Include measured full-candidate stages only. Unknown fields and host values never escape. */
function supportPhaseTiming(row: unknown) {
  const timing = supportCounters(row, ["reads"]);
  for (const key of ["elapsedMs", "priorityMs", "pacingMs", "yieldMs", "readMs"]) timing[key] = supportDuration(supportField(row, key));
  for (const key of ["firstReadAfterMs", "mutationMs", "currentNodeMs", "visibleNeighborhoodMs", "urlInventoryMs", "pacingLateMs", "readCreditMs", "restCreditMs",
    "visibleBaselineMs", "visiblePatchMs", "visibleOtherMs", "visibleHostMs", "visibleGateMs", "decodeMs"]) {
    const duration = supportField(row, key);
    if (duration != null) timing[key] = supportDuration(duration);
  }
  for (const key of ["sharedChecks", "bodyHotHits", "bodyQueuedHits", "bodyTransactions", "bodyRequests", "bodyStoreHits", "bodySkipped"]) {
    const count = supportField(row, key);
    if (count != null) timing[key] = supportCount(count);
  }
  return timing;
}

/** Navigation is complete before evidence restoration starts. */
function supportNavigationTiming(input: unknown) {
  if (input == null) return {};
  const stages: Record<string, Record<string, number | null>> = {};
  for (const phase of SNAPSHOT_NAVIGATION_PHASES) {
    const row = supportField(input, phase);
    if (row == null) continue;
    stages[phase] = supportPhaseTiming(row);
  }
  return {navigation: {...stages, physicalChecks: supportCount(supportField(input, "physicalChecks")),
    physicalCheckMs: supportDuration(supportField(input, "physicalCheckMs")), publishMs: supportDuration(supportField(input, "publishMs"))}};
}
/** Recognize arrays without allowing a revoked host proxy to abort report preparation. */
function supportIsArray(input: unknown): boolean { try { return Array.isArray(input); } catch { return false; } }
/** Read an array length safely without enumerating a source collection. */
export function supportRowCount(input: unknown): number { return supportIsArray(input) ? supportCount(supportField(input, "length")) ?? 0 : 0; }
/** Read at most a fixed number of own array slots, without invoking iterators or slot accessors. */
export function supportRows(input: unknown, limit: number): unknown[] {
  if (!supportIsArray(input)) return [];
  const length = supportCount(supportField(input, "length"));
  if (length === null) return [];
  const result: unknown[] = [];
  for (let index = Math.max(0, length - limit); index < length; index++) result.push(supportField(input, String(index)));
  return result;
}
/** Recognize built-in decisions, with the same finite rejected-stream codes used by cache history. */
function supportDecisionReason(input: unknown): string {
  if (typeof input !== "string" || input.length > 240) return "unrecognized";
  if (DECISION_REASONS.some(/** Compare an enum literal, never a regular expression accepting private text. */ code => code === input)) return input;
  if (CENTER_RECOVERY_OUTCOMES.some(outcome => `center-watchdog:${outcome}` === input)) return input;
  const write = /^(checkpoint|complete)-(storage-unavailable|cancelled|quota-exceeded|write-error|write-failed)$/.test(input);
  if (snapshotRestoreRejection(input) || write) return input;
  const parts = input.split(/[|:]/);
  return parts.length <= 16 && parts.every(/** Each composed component belongs to the fixed production boundary vocabulary. */
    part => BUILD_PARTS.some(/** Refuse arbitrary ASCII tokens even if the legacy sanitizer accepted their syntax. */ code => code === part)) ? input : "unrecognized";
}
/** Keep known changed setting key names, never their private values or arbitrary user-defined keys. */
function supportChangedKeys(input: unknown): string[] {
  const candidates = supportRows(input, SETTING_DIAGNOSTIC_KEYS.length);
  const result: string[] = [];
  for (const key of SETTING_DIAGNOSTIC_KEYS) if (candidates.includes(key)) result.push(key);
  return result;
}
/** Project active/checkpoint metadata without retaining vault/settings signatures, paths or generations. */
function supportSavedGeneration(input: unknown, checkpoint: boolean) {
  if (input === null || input === undefined) return null;
  return { createdAt: supportMilliseconds(supportField(input, "createdAt")), schema: supportCount(supportField(input, "schema")),
    ...(checkpoint ? { completedMarkdownFiles: supportCount(supportField(input, "completedMarkdownFiles")) } : {}) };
}
/** Reject excessive/malformed serialized index snapshots before parsing; no coercion/toJSON is used. */
function supportIndexInput(input: unknown): unknown {
  if (typeof input !== "string") return input;
  if (input.length > 64 * 1024) return null;
  try { return JSON.parse(input); } catch { return null; }
}
/** Rebuild passive connection receipts, admitting neither database names nor native exception payloads. */
function supportStorageDiagnostics(input: unknown) {
  if (!input || typeof input !== "object" || supportIsArray(input)) return null;
  const failure = supportField(input, "lastFailure");
  return {state: supportCode(supportField(input, "state"), ["closed", "newer-database", "available", "backoff", "unavailable"]),
    ...supportCounters(input, ["failures", "snapshotRetries", "snapshotRecoveries"]), retryInMs: supportDuration(supportField(input, "retryInMs")),
    lastFailure: failure == null ? null : {at: supportMilliseconds(supportField(failure, "at")),
      cause: supportCode(supportField(failure, "cause"), ["source-transaction", "transaction-open", "database-error", "database-abort",
        "connection-close", "version-change", "open-timeout", "open-error", "open-blocked", "open-exception"]),
      errorName: supportCode(supportField(failure, "errorName"), ["none", "other", "AbortError", "ConstraintError", "DataError", "DataCloneError",
        "InvalidAccessError", "InvalidStateError", "NotFoundError", "QuotaExceededError", "ReadOnlyError", "SecurityError", "TransactionInactiveError",
        "UnknownError", "VersionError", "TimeoutError", "Error"]),
      sourceReason: supportCode(supportField(failure, "sourceReason"), ["none", ...SOURCE_REASONS])}};
}
/** Rebuild one bounded failed-candidate explanation; no paths, source signatures or error payloads survive. */
function supportHydrationFailure(input: unknown) {
  if (!input || typeof input !== "object" || supportIsArray(input)) return null;
  return {
    reason: supportCode(supportField(input, "reason"), SNAPSHOT_HYDRATION_FAILURES),
    phase: supportCode(supportField(input, "phase"), SUPPORT_PHASES),
    operation: supportCode(supportField(input, "operation"), ["guard", "open", "checkpoint", "transaction", "record", "task", "chunk"]),
    publicationCause: supportCode(supportField(input, "publicationCause"), ["none", "snapshot", "file-patch", "progressive-build", "full-build", "rename"]),
    ...supportCounters(input, ["attempt", "pages", "relations", "evidence", "expectedPublication", "actualPublication", "sourceRevision", "policyRevision"]),
    ...(supportField(input, "storage") == null ? {} : {storage: supportStorageDiagnostics(supportField(input, "storage"))}),
  };
}

/** Recent/active pass timing uses the same native renderer clock and bounded own data fields. */
function supportPassWindow<T>(input: unknown, limit: number, project: (row: unknown) => T | null) {
  const rows = supportField(input, "recent");
  const recent = supportRows(rows, limit).map(project).filter(row => row !== null);
  const omitted = Math.min(Number.MAX_SAFE_INTEGER, (supportCount(supportField(input, "omitted")) ?? 0)
    + supportRowCount(rows) - recent.length);
  return {active: project(supportField(input, "active")), recent, omitted};
}

function supportGraphBuild(row: unknown) {
  const startMs = supportDuration(supportField(row, "startMs"));
  if (startMs === null) return null;
  const phaseTimes = supportField(row, "phaseMs");
  const backlog = new Set(supportRows(supportField(row, "backlog"), GRAPH_BUILD_TRIGGERS.length)
    .map(value => supportCode(value, GRAPH_BUILD_TRIGGERS, "unknown")));
  return {startMs, elapsedMs: supportDuration(supportField(row, "elapsedMs")),
    mode: supportCode(supportField(row, "mode"), ["atomic", "progressive"]),
    trigger: supportCode(supportField(row, "trigger"), GRAPH_BUILD_TRIGGERS, "unknown"), backlog: [...backlog],
    retryReason: supportField(row, "retryReason") == null ? null : supportCode(supportField(row, "retryReason"), GRAPH_BUILD_RETRY_REASONS),
    retryQuietMs: supportDuration(supportField(row, "retryQuietMs")),
    ...supportCounters(row, ["pendingMarkdown", "processedNotes", "totalNotes"]),
    ...Object.fromEntries(["hadCompleteGraph", "escalatedFromPatch", "sourcePreparationActiveAtStart", "sourceAuthorityReadyAtStart", "inventoryPauseRequested",
      "sourceChanged", "topologyChanged"].map(key => [key, supportBoolean(supportField(row, key))])),
    phase: supportCode(supportField(row, "phase"), GRAPH_BUILD_PHASES),
    phaseMs: Object.fromEntries(GRAPH_BUILD_PHASES.flatMap(phase => {
      const elapsed = supportDuration(supportField(phaseTimes, phase));
      return elapsed === null ? [] : [[phase, elapsed]];
    })),
    outcome: supportCode(supportField(row, "outcome"), ["running", "complete", "incomplete", "cancelled", "failed", "superseded"]),
    failure: supportField(row, "failure") == null ? null : supportCode(supportField(row, "failure"), GRAPH_BUILD_FAILURES),
    cancelledBy: supportField(row, "cancelledBy") == null ? null : supportCode(supportField(row, "cancelledBy"), GRAPH_BUILD_CANCELLATIONS)};
}

/** Project one bounded source pass, retaining its own folder rejection when later events differ. */
function supportSourceInventory(row: unknown) {
  const startMs = supportDuration(supportField(row, "startMs"));
  if (startMs === null) return null;
  const sweep = supportField(row, "sourceSweepMs");
  const firstProofMiss = supportField(row, "firstProofMiss");
  return {startMs, elapsedMs: supportDuration(supportField(row, "elapsedMs")),
    trigger: supportCode(supportField(row, "trigger"), ACTIVITY_REASONS),
    resolverCause: supportField(row, "resolverCause") == null ? null : supportCode(supportField(row, "resolverCause"), UNCOVERED_RESOLVER_CAUSES),
    ...(supportField(row, "folderProofFailure") == null ? {} : {
      folderProofFailure: supportCode(supportField(row, "folderProofFailure"), FOLDER_PROOF_FAILURES)}),
    endCause: supportField(row, "endCause") == null ? null : supportCode(supportField(row, "endCause"), SOURCE_INVENTORY_END_CAUSES),
    ...(firstProofMiss == null ? {} : {firstProofMiss: supportCode(firstProofMiss, SOURCE_INVENTORY_PROOF_MISSES)}),
    ...Object.fromEntries(["storageUnavailable", "unsavedRepairs", "storageWaits", "storageRecoveries", "resolverReuses", "metadataReused",
      "metadataRetained", "metadataOverBudget", "metadataOversize", "metadataInvalidated", "deferredCoordinates"].flatMap(key => {
      const count = supportCount(supportField(row, key));
      return count ? [[key, count]] : [];
    })),
    ...(supportField(row, "retryQuietMs") == null ? {} : {retryQuietMs: supportDuration(supportField(row, "retryQuietMs"))}),
    phase: supportCode(supportField(row, "phase"), SOURCE_PASS_PHASES), outcome: supportCode(supportField(row, "outcome"), SOURCE_PASS_OUTCOMES),
    ...Object.fromEntries(["attempt", "metadataCompared", "readTransactions", "writeTransactions", "familyVisits", "familyComparisons"].flatMap(key => {
      const count = supportCount(supportField(row, key));
      return count === null ? [] : [[key, count]];
    })),
    ...(sweep == null ? {} : {sourceSweepMs: Object.fromEntries(["pacing", "inspection", "dependencies", "hostObservations", "acquisition",
      "fingerprint", "fingerprintCheckpoint", "fingerprintIdle", "observationWrites", "storagePending", "storageCredited",
      "storageUncredited", "validationPending", "validationCredited", "validationUncredited", "inventoryIdle", "inventoryRestCredit"].flatMap(key => {
      const elapsed = supportDuration(supportField(sweep, key));
      return elapsed === null ? [] : [[key, elapsed]];
    }))}),
    ...supportCounters(row, ["visited", "total", "sourceChanges", "scopeChanges", "hostChanges"])};
}
/** Rebuild the native index schema from explicit safe fields. Folder comparisons and writer
 * summaries stay optional to avoid inventing counts for earlier builds. */
export function projectSupportIndex(input: unknown) {
  const source = supportIndexInput(input);
  if (source === null || typeof source !== "object" || supportIsArray(source)) return { availability: "unavailable" as const };
  const status = supportField(source, "status"), graph = supportField(source, "graph"), hydration = supportField(source, "hydration");
  const recovery = supportField(source, "recovery"), builds = supportField(source, "graphBuilds");
  const persistence = supportField(source, "persistence");
  const delta = supportField(persistence, "restoreDelta"), repair = supportField(persistence, "lastRepair");
  const writerPatch = supportField(persistence, "writerPatch");
  const patchCounts = ["targets", "changed", "unchanged", "semantic", "discovery", "physicalOnly", "resolution"];
  const inventories = supportField(supportField(recovery, "source"), "inventories");
  const saved = supportField(source, "saved"), sources = supportField(source, "sources"), plugin = supportField(source, "plugin"), device = supportField(source, "device");
  const decisions = supportRows(supportField(source, "decisions"), 20).map(/** Each retained decision is rebuilt without extra fields, raw errors or dynamic setting values. */ row => {
    const centerCheck = sanitizeCenterRecoveryDiagnostic(supportField(row, "centerCheck"));
    return {
    at: supportMilliseconds(supportField(row, "at")), stage: supportCode(supportField(row, "stage"), ["restore", "reconcile", "build", "persist"]),
    reason: supportDecisionReason(supportField(row, "reason")),
    ...supportCounters(row, ["added", "removed", "modified", "completedMarkdownFiles", "durationMs"]), changedKeys: supportChangedKeys(supportField(row, "changedKeys")),
    ...(centerCheck ? {centerCheck} : {}),
  };});
  return {
    availability: "available" as const, recovery: projectIndexRecoveryDiagnostics(recovery),
    ...(builds == null && inventories == null ? {} : {work: {clock: "renderer-monotonic", duration: "await-inclusive-elapsed",
      graphBuilds: supportPassWindow(builds, GRAPH_BUILD_LIMIT, supportGraphBuild),
      sourceInventories: supportPassWindow(inventories, SOURCE_INVENTORY_LIMIT, supportSourceInventory)}}),
    persistence: {pending: supportBoolean(supportField(persistence, "pending")),
      active: supportBoolean(supportField(persistence, "active")),
      waitingForFocus: supportBoolean(supportField(persistence, "waitingForFocus")),
      scheduledReason: supportCode(supportField(persistence, "scheduledReason"), SNAPSHOT_SAVE_REASONS),
      writerReason: supportCode(supportField(persistence, "writerReason"), SNAPSHOT_SAVE_REASONS),
      ...(delta == null ? {} : {restoreDelta: {
        classification: supportCode(supportField(delta, "classification"), RESTORE_DELTA_CLASSES),
        ...supportCounters(delta, ["added", "removed", "markdownAdded", "markdownRemoved"]), ...projectRestoreFolderCounts(delta)}}),
      ...(repair == null ? {} : {lastRepair: {...supportCounters(repair, ["journal", "extraReferrers", ...patchCounts]),
        ...Object.fromEntries(["semanticReferrers", "forced", "missingSignature", "signatureChanges", "provenanceOnly"].flatMap(key => {
          const count = supportCount(supportField(repair, key));
          return count === null ? [] : [[key, count]];
        }))}}),
      ...(writerPatch == null ? {} : {writerPatch: supportCounters(writerPatch, patchCounts)}),
      ...supportCounters(persistence, ["focusWaits", "focusSupersessions", "admittedCancellations", "deferredRetries", "pageRefreshes"]),
      ...projectSnapshotSaveDiagnostics(persistence),
      lastCancellationPhase: supportCode(supportField(persistence, "lastCancellationPhase"), SNAPSHOT_CANCEL_PHASES),
      lastCancellationKind: supportCode(supportField(persistence, "lastCancellationKind"), SNAPSHOT_CANCEL_KINDS),
      focusWaitMs: supportDuration(supportField(persistence, "focusWaitMs")),
      dueInMs: supportDuration(supportField(persistence, "dueInMs"))},
    decisionsOmitted: Math.max(0, supportRowCount(supportField(source, "decisions")) - 20), formatVersion: supportCount(supportField(source, "formatVersion")),
    generatedAt: supportIsoTime(supportField(source, "generatedAt")), plugin: { id: "k-plex", version: supportVersion(supportField(plugin, "version")) },
    platform: supportCode(supportField(source, "platform"), ["ios", "android", "desktop"]),
    device: { obsidianApiVersion: supportVersion(supportField(device, "obsidianApiVersion")), operatingSystem: supportOperatingSystem(supportField(device, "operatingSystem")),
      formFactor: supportCode(supportField(device, "formFactor"), ["phone", "tablet", "desktop"]) },
    status: { upToDate: supportBoolean(supportField(status, "upToDate")), phase: supportCode(supportField(status, "phase"), SUPPORT_PHASES),
      ...(supportField(status, "phase") === "incomplete" && supportField(status, "incompleteReason") != null
        ? {incompleteReason: supportCode(supportField(status, "incompleteReason"), ["build-interrupted", "source-validation",
          "semantic-scope", "search-vocabulary", "local-counts", "startup"])} : {}),
      ...supportCounters(status, ["indexedFiles", "totalFiles"]) },
    graph: { ...supportCounters(graph, ["nodes", "publishedMarkdownFiles"]), authoritative: supportBoolean(supportField(graph, "authoritative")) },
    hydration: { ...supportCounters(hydration, ["run", "pages", "relations", "evidence", "attempts", "observedSaves", "editedFiles",
        "preparationPasses", "preparationSourceRetries", "repairAttempts", "repairDeferrals"]),
      ...(supportField(hydration, "topologyRechecks") == null ? {} : {
        ...supportCounters(hydration, ["topologyRechecks", "topologyRetries"]),
        ...(supportField(hydration, "topologyRecovery") == null ? {} : {
          topologyRecovery: supportCode(supportField(hydration, "topologyRecovery"), ["ineligible", "saved-endpoint",
            "waiting", "source", "generation", "unsettled", "delta", "proof", "reopened", "rejected", "restored"]),
        }),
        topologyWaitMs: supportDuration(supportField(hydration, "topologyWaitMs")),
        ...(supportField(hydration, "topologyAdmission") == null ? {} : {
          topologyAdmission: supportCode(supportField(hydration, "topologyAdmission"), SNAPSHOT_TOPOLOGY_ADMISSIONS),
          ...supportCounters(hydration, ["topologyPublications", "topologyFilePatches", "topologyInitialBaselines", "topologyRenames"]),
        }),
        ...(supportField(hydration, "topologyBlock") == null ? {} : {
          topologyBlock: supportCode(supportField(hydration, "topologyBlock"), SNAPSHOT_TOPOLOGY_BLOCKS),
        }),
        ...(supportField(hydration, "topologyBaselines") == null ? {} : supportCounters(hydration, ["topologyBaselines"])),
        ...(supportField(hydration, "topologyJournal") == null ? {} : supportCounters(hydration,
          ["topologyJournal", "topologyResolverCandidates", "topologyResolverMatches"])),
      }),
      ...supportNavigationTiming(supportField(hydration, "navigation")),
      ...(supportField(hydration, "evidenceTiming") == null ? {} : {evidenceTiming: supportPhaseTiming(supportField(hydration, "evidenceTiming"))}),
      firstRepairBlock: supportField(hydration, "firstRepairBlock") == null ? null : supportCode(supportField(hydration, "firstRepairBlock"), SNAPSHOT_REPAIR_BLOCKS),
      lastRepairBlock: supportField(hydration, "lastRepairBlock") == null ? null : supportCode(supportField(hydration, "lastRepairBlock"), SNAPSHOT_REPAIR_BLOCKS),
      firstRepairAt: supportMilliseconds(supportField(hydration, "firstRepairAt")),
      repairElapsedMs: supportMilliseconds(supportField(hydration, "repairElapsedMs")),
      ...(supportField(hydration, "repairSourceWaitMs") == null ? {} : {
        repairSourceWaitMs: supportMilliseconds(supportField(hydration, "repairSourceWaitMs")),
        repairLookupMs: supportMilliseconds(supportField(hydration, "repairLookupMs")),
        repairPatchMs: supportMilliseconds(supportField(hydration, "repairPatchMs")),
      }),
      phase: supportCode(supportField(hydration, "phase"), SUPPORT_PHASES),
      lastActivePhase: supportCode(supportField(hydration, "lastActivePhase"), SUPPORT_PHASES), startedAt: supportMilliseconds(supportField(hydration, "startedAt")),
      phaseStartedAt: supportMilliseconds(supportField(hydration, "phaseStartedAt")), lastProgressAt: supportMilliseconds(supportField(hydration, "lastProgressAt")),
      outcome: supportCode(supportField(hydration, "outcome"), ["idle", "running", "complete", "failed", "timed-out", "cancelled"]),
      route: supportCode(supportField(hydration, "route"), ["none", ...SNAPSHOT_RESTORE_ROUTES]),
      firstFailure: supportHydrationFailure(supportField(hydration, "firstFailure")),
      retryFailure: supportHydrationFailure(supportField(hydration, "retryFailure")) },
    saved: { storage: supportCode(supportField(saved, "storage"), ["unchecked", "available", "unavailable"]), invalidActive: supportBoolean(supportField(saved, "invalidActive")),
      connection: supportStorageDiagnostics(supportField(saved, "connection")),
      active: supportSavedGeneration(supportField(saved, "active"), false), checkpoint: supportSavedGeneration(supportField(saved, "checkpoint"), true) },
    sources: { ...supportCounters(sources, ["formatVersion", "databaseVersion", "factFormatVersion", "factCompilerVersion", "bodyParserVersion", "resolutionVersion", "activated",
      "unsaved", "empty", "chunksWritten", "bytesWritten", "familiesReused", "readFailures", "readCancellations", "readSupersessions",
      "sequenceMin", "sequenceMax", "peakDecodeBytes"]),
      storage: supportCode(supportField(sources, "storage"), ["unchecked", "available", "unavailable"]), lastReason: supportCode(supportField(sources, "lastReason"), SOURCE_REASONS),
      lastReadFailure: supportField(sources,"lastReadFailure") == null ? null : supportCode(supportField(sources,"lastReadFailure"), SOURCE_REASONS),
      familyFailures: supportCounters(supportField(sources, "familyFailures"), ["values", "body-urls", "metadata", "resolution"]) }, decisions,
  };
}
/** Admit only bounded numeric product versions; account names/prerelease secrets are not copied. */
export function supportVersion(input: unknown): string {
  return typeof input === "string" && /^\d{1,5}\.\d{1,5}(?:\.\d{1,5}){0,2}$/.test(input) ? input : "unavailable";
}
/** Require an exact bounded ISO UTC capture shape; never stringify a supplied Date or host object. */
export function supportIsoTime(input: unknown): string {
  return typeof input === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(input) ? input : "unavailable";
}
/** Keep only supported host families; unknown platforms remain explicit instead of guessed. */
function supportOperatingSystem(input: unknown) { return supportCode(input, ["ios", "android", "windows", "linux", "macos", "unknown"]); }
/** Project copied host metadata plus explicitly requested customization facts, never host registries. */
export function projectSupportEnvironment(input: unknown) {
  return { pluginVersion: supportVersion(supportField(input, "pluginVersion")), obsidianApiVersion: supportVersion(supportField(input, "obsidianApiVersion")),
    operatingSystem: supportOperatingSystem(supportField(input, "operatingSystem")), formFactor: supportCode(supportField(input, "formFactor"), ["phone", "tablet", "desktop"]),
    locale: supportCode(supportField(input, "locale"), ["en", "en-GB", "de", "fr", "es", "nl", "ja", "zh", "zh-CN", "zh-TW", "ru", "ar", "da", "fi", "id", "it", "ko", "no", "pl", "pt", "pt-BR", "ro", "sv", "tr", "uk", "cs", "sk", "hu", "he", "th", "vi"]),
    theme: supportCode(supportField(input, "theme"), ["light", "dark"]), surfaceKind: supportCode(supportField(input, "surfaceKind"), ["tab", "sidepanel", "popout"]),
    hostVersion: supportVersion(supportField(input, "hostVersion")), installerVersion: supportVersion(supportField(input, "installerVersion")),
    enabledPluginCount: supportCount(supportField(input, "enabledPluginCount")), ...projectSupportCustomizations(input) };
}
/** Keep actual scheduling and embedded-drawing fit preferences; unknown values never use defaults. */
export function projectSupportPreferences(input: unknown) {
  return { indexingMode: supportCode(supportField(input, "indexingMode"), ["eager", "on-demand"]),
    urlIndexingMode: supportCode(supportField(input, "urlIndexingMode"), ["on-demand", "background"]),
    indexingThrottle: supportCode(supportField(input, "indexingThrottle"), ["responsive", "balanced", "faster"]),
    backgroundIndexingEffort: supportCount(supportField(input, "backgroundIndexingEffort")),
    excalidrawFitOnNodeOpen: supportBoolean(supportField(input, "excalidrawFitOnNodeOpen")) };
}
/** Project one current/passive phase with bounded counters and finite lane/phase vocabulary. */
function supportStartupPhase(input: unknown, detailed: boolean, lane?: "source" | "hydration") {
  return { lane: lane ?? supportCode(supportField(input, "lane"), ["source", "hydration"]), phase: supportCode(supportField(input, "phase"), SUPPORT_PHASES),
    ...supportCounters(input, ["pass", "processed", "total"]), ...(detailed ? { startedMs: supportMilliseconds(supportField(input, "startedMs")),
      endedMs: supportMilliseconds(supportField(input, "endedMs")), uniqueOwners: supportCount(supportField(input, "uniqueOwners")),
      counters: supportCounters(supportField(input, "counters"), STARTUP_COUNTERS) } : {}) };
}
/** Retain useful partial progress while explicitly distinguishing disabled timings from zero failures. */
export function projectSupportStartup(input: unknown) {
  const enabled = supportBoolean(supportField(input, "enabled")), progress = supportField(input, "progress");
  const phases = enabled === true ? supportRows(supportField(input, "phases"), 32).map(/** Rebuild a bounded phase record; private owner sets and unexpected counters are omitted. */
    row => supportStartupPhase(row, true)) : [];
  const overlaps = enabled === true ? supportRows(supportField(input, "overlaps"), 32).map(/** Export only categorical lane overlap and aggregate cardinality. */
    row => ({ first: supportCode(supportField(row, "first"), SUPPORT_PHASES), second: supportCode(supportField(row, "second"), SUPPORT_PHASES), owners: supportCount(supportField(row, "owners")) })) : [];
  const milestones: Record<string, number | null> = {};
  if (enabled === true) for (const code of MILESTONES) milestones[code] = supportMilliseconds(supportField(supportField(input, "milestones"), code));
  const source = supportField(input, "source"), semantic = supportField(input, "semantic"), admission = supportField(input, "admission");
  return { availability: input !== null && typeof input === "object" ? "available" : "unavailable",
    detailedTelemetry: enabled === true ? "enabled" : enabled === false ? "disabled" : "unavailable", frozen: supportBoolean(supportField(input, "frozen")),
    admission: {device: supportCode(supportField(admission, "device"), ["phone", "tablet", "desktop"]),
      beforeView: supportBoolean(supportField(admission, "beforeView")), admitted: supportBoolean(supportField(admission, "admitted")),
      mode: supportCode(supportField(admission, "mode"), ["eager", "on-demand"])},
    sessionWork: supportCounters(supportField(input, "sessionWork"),
      ["sourceInventoryPasses", "fullBuildStarts", "nodeCatalogStarts", "completeSnapshotSaves", "checkpointSaves"]),
    progress: { source: supportField(progress, "source") == null ? null : supportStartupPhase(supportField(progress, "source"), false, "source"),
      hydration: supportField(progress, "hydration") == null ? null : supportStartupPhase(supportField(progress, "hydration"), false, "hydration") },
    milestones, phases, overlaps, phasesOmitted: enabled === true ? Math.max(0, supportRowCount(supportField(input, "phases")) - 32) : 0,
    overlapsOmitted: enabled === true ? Math.max(0, supportRowCount(supportField(input, "overlaps")) - 32) : 0,
    source: supportCounters(source, ["checked", "reusedBodies", "legacyBodies", "vaultReads", "parses", "repaired", "resolutionRefreshes", "pendingMetadata", "failures"]),
    semantic: { ...supportCounters(semantic, ["policyRevision", "requested", "prepared", "published", "cancelled", "pending", "dependencyVisits", "fullBuilds"]),
      lastReason: supportCode(supportField(semantic, "lastReason"), SOURCE_REASONS) } };
}
