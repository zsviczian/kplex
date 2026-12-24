/** Fixed-size, path-free application receipts for restore inventories and cache writes shared
 * by both diagnostics exports and cache history. URL membership reports contain counts only.
 * The session counters own no timers or I/O. Native objects, dynamic keys and errors stay private. */
import {supportField, supportCode, supportCount, supportDuration} from "./SessionEventRecorder";
import {ACTIVITY_REASONS} from "./IndexingActivity";
import {GRAPH_BUILD_TRIGGERS} from "./GraphBuildDiagnostics";

/** Native event categories only; no file identity, path, property or raw exception is retained. */
export const UNCOVERED_RESOLVER_CAUSES = ["unqualified-native-event", "resolve-no-owner", "resolve-non-file",
  "resolve-non-markdown", "resolve-missing-native-file", "resolve-replaced-native-file", "retired-folder-proof",
  "incomplete-folder-proof", "folder-membership-incomplete"] as const;
export type UncoveredResolverCause = typeof UNCOVERED_RESOLVER_CAUSES[number];
export const SOURCE_RESTART_OUTCOMES = ["none", "unavailable", "missing-header", "input-changed", "root-changed",
  "too-many-changes", "coordinates-retired", "coordinates-failed", "changes-failed", "accepted", "resumed"] as const;
export type SourceRestartOutcome = typeof SOURCE_RESTART_OUTCOMES[number];
export const SOURCE_RESTART_INTERRUPTIONS = ["none", "known-file", "scope-changed", "environment",
  "root-changed", "input-changed", "capacity", "closed"] as const;
export type SourceRestartInterruption = typeof SOURCE_RESTART_INTERRUPTIONS[number];
/** The first reason a changed source sequence could not renew a header comparison. */
const RESTART_SEQUENCE_BLOCKS = ["root-unavailable", "window-retired", "interval-gap", "mixed-revisions",
  "owner-mismatch", "point-unavailable", "point-mismatch", "capacity", "scope-changed", "input-changed"] as const;
export type SourceRestartSequenceBlock = typeof RESTART_SEQUENCE_BLOCKS[number];
/** The last failed native folder check, including the first failed startup membership check
 * when normal graph qualification cannot cover the same event. Keep only the category. */
export const FOLDER_PROOF_FAILURES = ["membership", "source-authority", "create-unqualified", "create-invalidated",
  "mutation-unqualified", "mutation-invalidated", "startup-missing", "startup-retired", "startup-sweep",
  "startup-busy", "startup-capacity", "startup-path", "startup-membership", "startup-identity",
  "startup-file-origin", "startup-folder-origin", "startup-root-lookup", "startup-member-lookup", "startup-final-check",
  "startup-markdown-missing", "startup-markdown-replaced", "startup-markdown-mapping",
  "startup-attachment-missing", "startup-attachment-replaced", "startup-attachment-mapping",
  "startup-origin-missing", "startup-origin-empty", "startup-origin-moved", "startup-parent",
  "startup-destination", "startup-duplicate", "startup-child", "startup-child-type",
  "startup-child-parent", "startup-child-name", "startup-child-path"] as const;
export type FolderProofFailure = typeof FOLDER_PROOF_FAILURES[number];
/** The last decision to start a structural baseline while a saved graph was being decoded. */
const WARM_PREVIEW_BLOCKS = ["none", "window", "stale-center", "stale-endpoint", "edits", "publication", "structure", "source", "demand",
  "saved-center", "local-center", "pending-body", "certificate", "endpoint", "endpoint-unverified", "endpoint-replaced",
  "endpoint-changed", "incidence", "role", "budget", "refresh"] as const;
export type WarmPreviewBlock = typeof WARM_PREVIEW_BLOCKS[number];
export const SNAPSHOT_REPAIR_BLOCKS = ["busy", "source-pending", "no-plan", "structure-changed", "policy-changed",
  "plan-replaced", "dependency-lookup", "file-changed", "patch-interrupted"] as const;
export type SnapshotRepairBlock = typeof SNAPSHOT_REPAIR_BLOCKS[number];
/** Session-only classification of the latest save request and writer, without vault identity. */
export const SNAPSHOT_SAVE_REASONS = ["none", "graph-build", "restore-repair", "cache-upgrade", "url-upgrade",
  "markdown-edit", "physical-edit", "checkpoint"] as const;
export type SnapshotSaveReason = typeof SNAPSHOT_SAVE_REASONS[number];
export const RESTORE_DELTA_CLASSES = ["folders", "markdown", "attachments", "policy", "binding", "unsupported"] as const;
export type RestoreDeltaClass = typeof RESTORE_DELTA_CLASSES[number];
export const SOURCE_INVENTORY_LIMIT = 6;
export const SOURCE_PASS_PHASES = ["queued", "native-resolution", "known-impacts", "local-maintenance", "coordinates",
  "host-metadata-comparison", "host-retired-owner-check", "sources", "dependencies", "resolution", "final-proof"] as const;
export const SOURCE_PASS_OUTCOMES = ["running", "complete", "incomplete", "cancelled", "failed"] as const;
export const SOURCE_INVENTORY_END_CAUSES = ["build-paused", "scope-changed", "closed", "proof-incomplete", "exception"] as const;
export type SourceInventoryEndCause = typeof SOURCE_INVENTORY_END_CAUSES[number];
/** The earliest unverified stage in a broad pass, without owner names or storage errors. */
export const SOURCE_INVENTORY_PROOF_MISSES = ["projection", "metadata", "dependency-selection", "dependency-ensure",
  "acquisition", "unsaved", "storage-unavailable", "retirement-page", "retirement-invalid", "tombstone",
  "dependency-completion", "resolution", "local-maintenance", "final-dependencies", "final-pending",
  "environment", "backpressure"] as const;
export type SourceInventoryProofMiss = typeof SOURCE_INVENTORY_PROOF_MISSES[number];

export const SNAPSHOT_CANCEL_PHASES = ["none", "open", "pages", "evidence", "activate"] as const;
export const SNAPSHOT_CANCEL_KINDS = ["none", "physical", "semantic", "discovery", "other"] as const;
export const SNAPSHOT_RESTORE_ROUTES = ["saved-preview", "full-snapshot", "checkpoint", "source-recovery", "source-vocabulary", "on-demand-preview"] as const;
export const SNAPSHOT_TOPOLOGY_BLOCKS = ["build", "structure", "dependencies", "journal-missing", "journal-limit",
  "window-missing", "window-replaced", "publication-limit", "saved-endpoint", "publication-gap", "edit-limit"] as const;
export type SnapshotTopologyBlock = typeof SNAPSHOT_TOPOLOGY_BLOCKS[number];
/** The first partial reader's eligibility, before waiting for source reconciliation. */
export const SNAPSHOT_TOPOLOGY_ADMISSIONS = ["membership", "rename", "reader-failed", "window-missing",
  "window-replaced", "no-change", "no-live-commit", "policy", "publication-limit", "publication-gap",
  "saved-endpoint", "preview", "folders", "candidate", "superseded", "build", "retry-limit"] as const;
export type SnapshotTopologyAdmission = typeof SNAPSHOT_TOPOLOGY_ADMISSIONS[number];
export const SNAPSHOT_HYDRATION_FAILURES = ["publication-superseded", "physical-membership-changed", "physical-identity-changed",
  "physical-stat-changed", "physical-inventory-changed", "policy-changed", "restore-superseded", "storage-unavailable", "missing-chunk",
  "invalid-chunk", "invalid-record", "read-error", "cancelled"] as const;
const RESTORE_REJECTIONS = ["folder-structure-changed", "possible-file-rename", "non-markdown-file-added", "missing-file-binding",
  "unsupported-physical-change", "snapshot-attachment-revision-changed", "snapshot-markdown-creation-stamp-changed",
  "invalid-snapshot-metadata", "no-complete-snapshot", "semantic-settings-changed", "signature-format-unknown",
  "startup-source-authority-pending", "snapshot-foreground-proof-mismatch", "hydration-incomplete", "restore-exception", "hydration-stalled",
  ...SNAPSHOT_HYDRATION_FAILURES] as const;

/** Project one complete folder comparison. A missing or malformed removal count must never
 * turn an unknown change into evidence that the vault only gained folders. */
export function projectRestoreFolderCounts(delta: unknown) {
  const foldersAdded = supportCount(supportField(delta, "foldersAdded"));
  const foldersRemoved = supportCount(supportField(delta, "foldersRemoved"));
  if (foldersAdded === null || foldersRemoved === null) return;
  return Object.freeze({foldersAdded, foldersRemoved});
}

/** Only rejected candidates qualify. A stale selection or an adapted signature may still restore. */
export function snapshotRestoreRejection(value: unknown): string | undefined {
  if (typeof value !== "string" || value.length > 64) return;
  if (/^(active|checkpoint)-(pages|relations|evidence)-(storage-unavailable|missing-chunk|invalid-chunk|invalid-record|read-error|cancelled)$/.test(value)) return value;
  const reason = supportCode(value, RESTORE_REJECTIONS);
  return reason === "unavailable" ? undefined : reason;
}

/** Record each storage-confirmed cancellation once on each axis. These lifetime counters retain
 * neither the abandoned writer nor its edit and do not grow with the number of retries. */
export class SnapshotSaveDiagnostics {
  private readonly phases: Partial<Record<typeof SNAPSHOT_CANCEL_PHASES[number], number>> = {};
  private readonly kinds: Partial<Record<typeof SNAPSHOT_CANCEL_KINDS[number], number>> = {};
  private rejection?: string;
  private folded = 0;

  /** Keep the initial rejection even after a fallback published successfully or later decisions rotated. */
  recordRestore(reason: string): void { this.rejection ??= snapshotRestoreRejection(reason); }

  /** Count the interrupted phase and triggering change independently of subsequent admissions. */
  recordCancellation(phase: typeof SNAPSHOT_CANCEL_PHASES[number], kind: typeof SNAPSHOT_CANCEL_KINDS[number]): void {
    if (!SNAPSHOT_CANCEL_PHASES.includes(phase) || !SNAPSHOT_CANCEL_KINDS.includes(kind)) return;
    this.phases[phase] = Math.min(Number.MAX_SAFE_INTEGER, (this.phases[phase] ?? 0) + 1);
    this.kinds[kind] = Math.min(Number.MAX_SAFE_INTEGER, (this.kinds[kind] ?? 0) + 1);
  }

  /** An activated save counts once even when it absorbed multiple edits. */
  recordFoldedSave(): void { this.folded = Math.min(Number.MAX_SAFE_INTEGER, this.folded + 1); }

  /** Prefer the initiating guard failure over a generic incomplete or cancelled stream receipt.
   * Return detached counters so later cancellations cannot rewrite an earlier observation. */
  snapshot(failure?: unknown) {
    let restoreRejection = this.rejection;
    if (!restoreRejection || restoreRejection === "hydration-incomplete" || restoreRejection.endsWith("-cancelled")) {
      const guard = supportCode(failure, SNAPSHOT_HYDRATION_FAILURES);
      if (guard !== "unavailable" && guard !== "cancelled") restoreRejection = guard;
    }
    return {...(restoreRejection ? {restoreRejection} : {}),
      ...(this.folded ? {foldedSaves: this.folded} : {}),
      ...(Object.keys(this.phases).length ? {cancellationsByPhase: {...this.phases}, cancellationsByKind: {...this.kinds}} : {})};
  }
}

/** Read positive own counters for the fixed axes only. Never enumerate an untrusted dictionary. */
function cancellationCounts<T extends string>(input: unknown, keys: readonly T[]) {
  if (!input || typeof input !== "object") return;
  const counts: Partial<Record<T, number>> = {};
  for (const key of keys) {
    const count = supportCount(supportField(input, key));
    if (count) counts[key] = count;
  }
  return Object.keys(counts).length ? Object.freeze(counts) : undefined;
}

/** Project both live and decoded session facts. Missing fields on earlier checkpoints stay absent. */
export function projectSnapshotSaveDiagnostics(input: unknown) {
  const restoreRejection = snapshotRestoreRejection(supportField(input, "restoreRejection"));
  const buildTrigger = supportCode(supportField(input, "buildTrigger"), GRAPH_BUILD_TRIGGERS);
  const foldedSaves = supportCount(supportField(input, "foldedSaves"));
  const cancellationsByPhase = cancellationCounts(supportField(input, "cancellationsByPhase"), SNAPSHOT_CANCEL_PHASES);
  const cancellationsByKind = cancellationCounts(supportField(input, "cancellationsByKind"), SNAPSHOT_CANCEL_KINDS);
  return {...(restoreRejection ? {restoreRejection} : {}), ...(buildTrigger !== "unavailable" ? {buildTrigger} : {}),
    ...(foldedSaves ? {foldedSaves} : {}), ...(cancellationsByPhase ? {cancellationsByPhase} : {}), ...(cancellationsByKind ? {cancellationsByKind} : {})};
}

/** Shared closed vocabulary for live and historical cache-writer receipts, excluding raw errors. */
export function projectSnapshotWriteDiagnostics(snapshot: unknown, includeTimings = false) {
  return {phase: supportCode(supportField(snapshot, "phase"), ["idle", "open", "pages", "evidence", "activate"]),
    ...(includeTimings && supportField(snapshot, "storageWaitMs") != null ? {
      pagesMs: supportDuration(supportField(snapshot, "pagesMs")),
      evidenceMs: supportDuration(supportField(snapshot, "evidenceMs")),
      storageWaitMs: supportDuration(supportField(snapshot, "storageWaitMs")),
      storageCreditMs: supportDuration(supportField(snapshot, "storageCreditMs")),
      checkpointMs: supportDuration(supportField(snapshot, "checkpointMs")),
    } : {}),
    ...(supportField(snapshot, "pageRefresh") === true ? { pageRefresh: true } : {}),
    outcome: supportCode(supportField(snapshot, "outcome"), ["idle", "running", "complete", "cancelled", "failed", "unavailable"]),
    errorName: supportCode(supportField(snapshot, "errorName"), ["none", "AbortError", "QuotaExceededError", "InvalidStateError", "DataCloneError", "TransactionInactiveError", "UnknownError", "Error", "unknown"]),
    elapsedMs: supportDuration(supportField(snapshot, "elapsedMs")),
    pageChunks: supportCount(supportField(snapshot, "pageChunks")), evidenceChunks: supportCount(supportField(snapshot, "evidenceChunks"))};
}

/** Project one bounded receipt without invoking getters, serializers or host operations. */
export function projectIndexRecoveryDiagnostics(input: unknown) {
  if (input === null || input === undefined) return null;
  const source = supportField(input, "source"), pass = supportField(source, "pass"), snapshot = supportField(input, "snapshot"), url = supportField(input, "url");
  const invalidation = supportField(source, "invalidation"), comparison = supportField(source, "metadataComparison");
  const environment = supportField(source, "environmentChange");
  const boolean = (object: unknown, key: string): boolean | null => {
    const value = supportField(object, key); return typeof value === "boolean" ? value : null;
  };
  const counters = (object: unknown, keys: readonly string[]) => Object.fromEntries(keys.map(key => [key, supportCount(supportField(object, key))]));
  const deletion = supportField(input, "deletion");
  const warm = supportField(input, "warmPreview");
  const join = supportField(input, "startupJoin");
  const repair = supportField(input, "startupRepair");
  const restartTiming = supportField(source, "restartTiming");
  const discards = supportField(source, "restartHeaderDiscards");
  const rangeChanges = supportField(source, "restartRangeChanges");
  const rootFailures = supportField(source, "restartRootFailures");
  const replay = supportField(url, "restoreTiming");
  const ownerCoverage = supportField(url, "ownerCoverage");
  return {version: 1,
    ...(repair == null ? {} : {startupRepair: {
      ...counters(repair, ["adoptions", "signals", "resumes", "builds"]),
      ...(supportField(repair, "firstSignalMs") == null ? {} : {firstSignalMs: supportDuration(supportField(repair, "firstSignalMs"))}),
      ...(supportField(repair, "firstBuildMs") == null ? {} : {firstBuildMs: supportDuration(supportField(repair, "firstBuildMs"))}),
    }}),
    ...(join == null ? {} : {startupJoin: {
      outcome: supportCode(supportField(join, "outcome"), ["inactive", "preview", "native", "waiting", "ready",
        "incomplete", "failed", "deadline", "cancelled"]),
      ...counters(join, ["waits", "handoffs"]), elapsedMs: supportDuration(supportField(join, "elapsedMs")),
    }}),
    ...(warm == null ? {} : {warmPreview: {
      ...counters(warm, ["checks", "matches", "refreshes", "contributorChecks", "contributorMatches", "baselines"]),
      ...(supportField(warm, "deferredChecks") == null ? {} : counters(warm, ["deferredChecks", "deferredMatches"])),
      ...(supportField(warm, "contributorMisses") == null ? {} : counters(warm, ["contributorMisses", "contributorInterruptions",
        "contributorRetries", "contributorRecoveries", "directionMismatches", "ontologyMismatches", "inferenceMismatches",
        "roleMismatches", "reciprocalMismatches"])),
      ...(supportField(warm, "contributorFreshRetries") == null ? {} : counters(warm, ["contributorFreshRetries",
        "contributorRetryLimit", "contributorWindowChanges", "contributorOwnerChanges",
        "contributorMaintenanceChanges", "contributorHostGaps"])),
      lastBlock: supportCode(supportField(warm, "lastBlock"), WARM_PREVIEW_BLOCKS),
    }}),
    ...(deletion == null ? {} : { deletion: {
      ...counters(deletion, ["fileEvents", "folderEvents", "earlyEvents", "replacedEvents", "previewFolders", "retiredPairs", "evidenceMismatches", "maxPublicationMs"]),
      ...(supportField(deletion, "maxRedirectMs") == null ? {} : counters(deletion,
        ["history", "root", "pendingPreview", "superseded", "maxRedirectMs"])),
    }}),
    ...counters(input, ["demandedCenters", "incompleteCenters", "activeCenterTasks", "dependencyPendingCenters", "foregroundLeases"]),
    waitingForSources: boolean(input, "waitingForSources"),
    source: {...counters(source, ["pendingKnown", "pendingResolution", "knownImpactTasks", "maintenanceRevision", "restartCoordinateRetirements",
      "restartOwnersExamined", "restartOwnersRepeated", "restartOwnersRetained", "restartDigestReuses", "restartHeaderInterruptions",
      "restartRootUnavailable", "restartRootSequenceChanges", "restartRootProjectionChanges", "restartRootProjectionReuses",
      "restartRootSequenceReuses", "restartRootSequenceRechecks", "restartRootSequenceUnproven"]),
      restartOutcome: supportCode(supportField(source, "restartOutcome"), SOURCE_RESTART_OUTCOMES),
      restartInterruption: supportCode(supportField(source, "restartInterruption"), SOURCE_RESTART_INTERRUPTIONS),
      ...(supportField(source, "restartHeaderResumes") == null ? {} :
        counters(source, ["restartHeaderResumes", "restartHeadersReused", "restartHeadersDiscarded"])),
      ...(discards == null ? {} : {restartHeaderDiscards: counters(discards,
        ["sequence", "projection", "connection", "rootUnavailable", "ineligible", "noRetry", "resolver",
          "environment", "lifecycle", "nativeMismatch", "proofRejected"])}),
      ...(supportField(source, "restartSequenceContinuations") == null ? {} : counters(source, ["restartSequenceContinuations"])),
      ...(rangeChanges == null ? {} : {restartRangeChanges: counters(rangeChanges,
        ["continued", "insertions", "retirements", "coordinates", "sequenceGap", "projectionGap",
          "ownerMissing", "ownerChanged", "allTouched", "windowRetired"])}),
      ...(rootFailures == null ? {} : {restartRootFailures: counters(rootFailures,
        ["openingPending", "openingUnsaved", "openingSuperseded", "openingInvalid", "openingOther",
          "closingPending", "closingUnsaved", "closingSuperseded", "closingInvalid", "closingOther",
          "joined", "repaired", "retries", "recovered"])}),
      ...(restartTiming == null ? {} : {restartTiming: {
        ...counters(restartTiming, ["attempts", "interruptedAttempts", "coalescedEvents"]),
        ...(supportField(restartTiming, "headerCreditMs") == null ? {} : {
          headerCreditMs: supportDuration(supportField(restartTiming, "headerCreditMs")),
          restCreditMs: supportDuration(supportField(restartTiming, "restCreditMs")),
        }),
        ...Object.fromEntries(["quietMs", "totalMs", "interruptedMs", "headerReadMs", "validationMs", "checkpointMs",
          "idleMs", "dependencyMs", "maintenanceMs"].map(key => [key, supportDuration(supportField(restartTiming, key))])),
      }}),
      ...(boolean(source, "waitingForMetadata") ? {waitingForMetadata: true} : {}),
      ...Object.fromEntries(["staleOwnersRetired", "metadataWaits", "inventoryRetriesDeferred", "sameRevisionRetries",
        "folderRechecks", "folderRecheckSuccesses"].flatMap(key => {
        const count = supportCount(supportField(source, key));
        return count ? [[key, count]] : [];
      })),
      ...(supportField(source, "restartFirstSequenceBlock") == null ? {} : {
        restartFirstSequenceBlock: supportCode(supportField(source, "restartFirstSequenceBlock"), RESTART_SEQUENCE_BLOCKS)}),
      ...(supportField(source, "folderProofFailure") == null ? {} : {
        folderProofFailure: supportCode(supportField(source, "folderProofFailure"), FOLDER_PROOF_FAILURES)}),
      invalidation: {kind: supportCode(supportField(invalidation, "kind"), ["none", "source", "topology", "resolution", "environment"]),
        reason: supportCode(supportField(invalidation, "reason"), ["none", ...ACTIVITY_REASONS]),
        global: boolean(invalidation, "global"), knownFile: boolean(invalidation, "knownFile"),
        observations: supportCount(supportField(invalidation, "observations"))},
      metadataComparison: comparison === null || comparison === undefined ? null : {
        outcome: supportCode(supportField(comparison, "outcome"), ["equal", "different", "unavailable"]),
        family: supportCode(supportField(comparison, "family"), ["values", "metadata", "resolution", "body-urls"])},
      uncoveredResolverCause: supportField(source,"uncoveredResolverCause") == null ? null
        : supportCode(supportField(source,"uncoveredResolverCause"), UNCOVERED_RESOLVER_CAUSES),
      environmentChange: environment === null || environment === undefined ? null : {
        kind: supportCode(supportField(environment, "kind"), ["date-registry", "daily-notes", "unknown"]),
        fields: supportCount(supportField(environment, "fields")), scoped: boolean(environment, "scoped")},
      ...Object.fromEntries(["dependenciesReady", "localAuthorityReady", "restartChecked", "warmAuthority", "environmentPending", "resolutionUncertain", "resolutionBackpressure", "inventoryActive"].map(key => [key, boolean(source, key)])),
      pass: pass === null || pass === undefined ? null : {
        phase: supportCode(supportField(pass, "phase"), SOURCE_PASS_PHASES),
        outcome: supportCode(supportField(pass, "outcome"), SOURCE_PASS_OUTCOMES),
        elapsedMs: supportDuration(supportField(pass, "elapsedMs")),
        ...counters(pass, ["visited", "total", "sourceChanges", "scopeChanges", "hostChanges"])}},
    url: {...counters(url, ["policyPreparations", "flushes", "pendingPaths", "maxPendingPaths"]), timerPending: boolean(url, "timerPending"),
      ...(supportField(url, "restoreMs") == null ? {} : {
        ...counters(url, ["restored", "checked", "reads", "cacheWritesFailed"]), cacheAvailable: boolean(url, "cacheAvailable"),
        restoreMs: supportDuration(supportField(url, "restoreMs")), discoveryMs: supportDuration(supportField(url, "discoveryMs")),
        ...(ownerCoverage == null ? {} : {ownerCoverage: counters(ownerCoverage, ["changed", "omitted",
          "listedBound", "listedUnbound", "listedMissing", "listedOther", "listedWithLinks",
          "unlistedBound", "unlistedUnbound", "unlistedMissing", "unlistedOther", "unlistedWithLinks"])}),
        ...(replay == null ? {} : {liveOwners: supportCount(supportField(url, "liveOwners")), restoreTiming: {
          ...counters(replay, ["pageReads", "records", "invalid", "skipped", "pathMismatches", "alreadyPresent",
            "ownersBefore", "ownersAfter", "emptyOwners", "compiledOwners", "flushes"]),
          ...(supportField(replay, "liveSkips") == null ? {} : counters(replay, ["liveSkips", "graphChecks",
            "missingSignatures", "missingSignaturesWithLinks", "writerPages"])),
          ...Object.fromEntries(["elapsedMs", "readMs", "readCreditMs", "replayMs", "priorityMs", "pacingMs",
            "pacingLateMs", "restCreditMs", "flushMs", "maxFlushMs"].map(key => [key, supportDuration(supportField(replay, key))])),
        }}),
      })},
    snapshot: projectSnapshotWriteDiagnostics(snapshot, true)};
}
