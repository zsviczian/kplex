/** Fixed-size, path-free recovery facts shared by both user-exported diagnostics. Raw
 * host objects, exception messages and dynamic source/ontology keys never cross this boundary. */
import {supportField, supportCode, supportCount, supportDuration} from "./SessionEventRecorder";
import {ACTIVITY_REASONS} from "./IndexingActivity";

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
export const SOURCE_PASS_PHASES = ["queued", "native-resolution", "known-impacts", "local-maintenance", "coordinates", "sources", "dependencies", "resolution", "final-proof"] as const;
export const SOURCE_PASS_OUTCOMES = ["running", "complete", "incomplete", "cancelled", "failed"] as const;
export const SOURCE_INVENTORY_END_CAUSES = ["build-paused", "scope-changed", "closed", "proof-incomplete", "exception"] as const;
export type SourceInventoryEndCause = typeof SOURCE_INVENTORY_END_CAUSES[number];

/** Shared closed vocabulary for live and historical cache-writer receipts, excluding raw errors. */
export function projectSnapshotWriteDiagnostics(snapshot: unknown) {
  return {phase: supportCode(supportField(snapshot, "phase"), ["idle", "open", "pages", "evidence", "activate"]),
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
  return {version: 1,
    ...counters(input, ["demandedCenters", "incompleteCenters", "activeCenterTasks", "dependencyPendingCenters", "foregroundLeases"]),
    waitingForSources: boolean(input, "waitingForSources"),
    source: {...counters(source, ["pendingKnown", "pendingResolution", "knownImpactTasks", "maintenanceRevision", "restartCoordinateRetirements",
      "restartOwnersExamined", "restartOwnersRepeated", "restartOwnersRetained", "restartHeaderInterruptions",
      "restartRootUnavailable", "restartRootSequenceChanges", "restartRootProjectionChanges", "restartRootProjectionReuses",
      "restartRootSequenceReuses", "restartRootSequenceRechecks", "restartRootSequenceUnproven"]),
      restartOutcome: supportCode(supportField(source, "restartOutcome"), SOURCE_RESTART_OUTCOMES),
      restartInterruption: supportCode(supportField(source, "restartInterruption"), SOURCE_RESTART_INTERRUPTIONS),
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
        phase: supportCode(supportField(pass, "phase"), ["queued", "native-resolution", "known-impacts", "local-maintenance", "coordinates", "sources", "dependencies", "resolution", "final-proof"]),
        outcome: supportCode(supportField(pass, "outcome"), ["running", "complete", "incomplete", "cancelled", "failed"]),
        elapsedMs: supportDuration(supportField(pass, "elapsedMs")),
        ...counters(pass, ["visited", "total", "sourceChanges", "scopeChanges", "hostChanges"])}},
    url: {...counters(url, ["policyPreparations", "flushes", "pendingPaths", "maxPendingPaths"]), timerPending: boolean(url, "timerPending")},
    snapshot: projectSnapshotWriteDiagnostics(snapshot)};
}
