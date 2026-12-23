/**
 * Fixed-size timing for one lifetime of full snapshot navigation preparation and the later
 * evidence stream. Only private readers and presentation work receive counters. The caller supplies the
 * monotonic clock and owns retries, cancellation and publication. There is no event log.
 */
export const SNAPSHOT_NAVIGATION_PHASES = ["pages", "relations", "facets", "search"] as const;
type Phase = typeof SNAPSHOT_NAVIGATION_PHASES[number] | "evidence";

/** Storage and scheduler waits include time until the existing continuation resumes. */
export type NavigationPhaseTiming = {
  elapsedMs: number;
  priorityMs: number;
  /** Exclusive portions of priorityMs held by the highest active lane. */
  mutationMs: number;
  currentNodeMs: number;
  visibleNeighborhoodMs: number;
  visibleBaselineMs: number;
  visiblePatchMs: number;
  visibleHostMs: number;
  visibleGateMs: number;
  visibleOtherMs: number;
  sharedChecks: number;
  decodeMs: number;
  urlInventoryMs: number;
  pacingMs: number;
  /** Portion of pacingMs observed after the shared rest was due to finish. */
  pacingLateMs: number;
  restCreditMs: number;
  readMs: number;
  /** Native storage time already excluded from the scheduler's work allowance. */
  readCreditMs: number;
  reads: number;
  firstReadAfterMs?: number;
  yieldMs: number;
};

/** A physical fence can fall inside any stage. Its cost overlaps the corresponding elapsed time. */
type NavigationTiming = Partial<Record<typeof SNAPSHOT_NAVIGATION_PHASES[number], NavigationPhaseTiming>> & {
  physicalChecks: number;
  physicalCheckMs: number;
  publishMs: number;
};

/** One synchronous observer for the serial stages of a restore run. */
export class SnapshotNavigationDiagnostics {
  private readonly totals: NavigationTiming & {evidence?: NavigationPhaseTiming} = {physicalChecks: 0, physicalCheckMs: 0, publishMs: 0};
  private active?: Phase;
  private started = 0;

  /** Use the graph's renderer clock without scheduling work or sampling individual records. */
  constructor(private readonly now: () => number) {}

  /** Repeated private attempts accumulate under the same phase without retaining old owners. */
  begin(phase: Phase): NavigationPhaseTiming {
    this.end();
    this.active = phase;
    this.started = this.now();
    return this.totals[phase] ??= {elapsedMs: 0, priorityMs: 0, mutationMs: 0, currentNodeMs: 0, visibleNeighborhoodMs: 0,
      visibleBaselineMs: 0, visiblePatchMs: 0, visibleHostMs: 0, visibleGateMs: 0, visibleOtherMs: 0, sharedChecks: 0, decodeMs: 0,
      urlInventoryMs: 0, pacingMs: 0, pacingLateMs: 0, restCreditMs: 0, readMs: 0, readCreditMs: 0, reads: 0, yieldMs: 0};
  }

  /** Detach the finished row so a timed-out read or wait cannot rewrite the terminal receipt. */
  end(): void {
    if (!this.active) return;
    const row = this.totals[this.active]!;
    this.totals[this.active] = {...row, elapsedMs: row.elapsedMs + Math.max(0, this.now() - this.started)};
    this.active = undefined;
  }

  /** Time an existing full physical proof once, never the individual paths it checks. */
  checked(started: number): void {
    this.totals.physicalChecks++;
    this.totals.physicalCheckMs += Math.max(0, this.now() - started);
  }

  /** Include synchronous presentation installation, search publication and subscriber work. */
  published(started: number): void {
    this.totals.publishMs += Math.max(0, this.now() - started);
  }

  /** Return independent primitives including elapsed time for an in-progress phase.
   * Wait counters cover completed intervals and never advance the watchdog. */
  snapshot(): NavigationTiming {
    const {physicalChecks, physicalCheckMs, publishMs} = this.totals;
    const copy: NavigationTiming = {physicalChecks, physicalCheckMs, publishMs};
    for (const phase of SNAPSHOT_NAVIGATION_PHASES) {
      const row = this.row(phase);
      if (row) copy[phase] = row;
    }
    return copy;
  }

  /** Evidence is hydrated after navigation has already been published. */
  evidenceTiming(): NavigationPhaseTiming | undefined {
    return this.row("evidence");
  }

  private row(phase: Phase): NavigationPhaseTiming | undefined {
    const row = this.totals[phase];
    return row && {...row, elapsedMs: row.elapsedMs + (this.active === phase ? Math.max(0, this.now() - this.started) : 0)};
  }
}
