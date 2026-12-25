/**
 * Cooperative priority boundary owned by the existing GraphIndex lifecycle. Work retains its private
 * progress while higher-priority requests run. Injected host capabilities pace background lanes with
 * shared idle windows and a live host-focus hint. Inactive hosts also pace automatic view preparation;
 * admitted cache saves retain normal pacing. This owner cancels only host waits on focus/preferences,
 * foreground admission and unload. Native storage and validation waits report their actual
 * credit to the observing inventory without resetting the CPU charge for prior work. A private
 * restore may progress during independently fenced gate and host presentation reads. Its waits
 * use value-only counters at existing boundaries. Publication
 * and freshness remain caller-owned. Checkpoints must run outside IDB transactions.
 */
/** Named cooperative lanes; lower numbers preempt higher numbers at safe task boundaries. */
export const INDEX_WORK_PRIORITY = {
  /** User-requested persistent changes and their immediate publication. */
  mutation: 0,
  /** Requested center semantics and navigation. */
  currentNode: 1,
  /** Visible neighbors, gates and presentation completion. */
  visibleNeighborhood: 2,
  /** Bounded web-link owner preparation and independent local-mode inventory. */
  urlInventory: 3,
  /** Whole-graph hydration/indexing, Eager URL inventory, source vocabulary and cache maintenance. */
  background: 4,
} as const;
export type IndexWorkPriority = typeof INDEX_WORK_PRIORITY[keyof typeof INDEX_WORK_PRIORITY];

/** P4 cannot block another lane. Charge overlapping blockers to the highest one only. */
const BLOCKING_LANES = ["mutationMs", "currentNodeMs", "visibleNeighborhoodMs", "urlInventoryMs"] as const;
/** Structural and editing owners keep exclusive priority. Only disposable read presentations
 * can overlap a private snapshot stream. Unknown owners always retain the strict boundary. */
const VISIBLE_WORK = ["baseline", "patch", "other", "host", "gate"] as const;
export type VisibleWork = typeof VISIBLE_WORK[number];
const VISIBLE_DELAYS = {baseline:"visibleBaselineMs", patch:"visiblePatchMs", other:"visibleOtherMs",
  host:"visibleHostMs", gate:"visibleGateMs"} as const;
/** Optional caller-owned totals. Shared waits count only the time this caller was suspended. */
export type IndexWorkDelay = {priorityMs: number; pacingMs: number; pacingLateMs?: number; restCreditMs?: number; sharedChecks?: number}
  & Partial<Record<typeof BLOCKING_LANES[number] | typeof VISIBLE_DELAYS[VisibleWork], number>>;

/** Persisted scheduling preference; this never changes relationship or cache compatibility. */
export type IndexingThrottle = "responsive" | "balanced" | "faster";

/** Normalize persisted or live preferences to the responsiveness-favoring default. */
export function sanitizeIndexingThrottle(value: unknown): IndexingThrottle {
  return value === "balanced" || value === "faster" ? value : "responsive";
}

/** Relative effort is scheduling-only; zero pauses optional work without discarding its progress. */
export function sanitizeBackgroundIndexingEffort(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? Math.min(100, Math.max(0, Math.round(value))) : 10;
}

/** Narrow host capabilities keep timing deterministic in tests and independent of window globals. */
export interface IndexWorkPacing {
  now: () => number;
  setTimeout: (callback: () => void, milliseconds: number) => number;
  clearTimeout: (timer: number) => void;
  /** Host-owned cancellable short waits avoid hidden-renderer timer clamping where supported. */
  scheduleIdle?: (callback: () => void, milliseconds: number) => () => void;
  throttle: () => unknown;
  /** Live focus hint; inactive effort also applies to automatic current/visible preparation. */
  isForeground?: () => boolean;
  /** Zero pauses settled-session background work; 100 uses the selected foreground pace. */
  backgroundEffort?: () => unknown;
}

const PACING_WINDOWS: Record<IndexingThrottle, { work: number; idle: number }> = {
  responsive: { work: 6, idle: 24 },
  balanced: { work: 12, idle: 12 },
  faster: { work: 24, idle: 4 },
};

// Keep the already-tested responsive work allowance. A longer finite rest lowers inactive load
// without suspending owners, losing private progress, or changing publication/persistence deadlines.
const INACTIVE_PACING_WINDOW = { work: 6, idle: 240 };

/** Priority accounting for mutations, navigation, visible changes, indexing and maintenance. */
export class ForegroundWorkScheduler {
  private readonly active = [0, 0, 0, 0, 0];
  private readonly visible: Record<VisibleWork, number> = {baseline:0, patch:0, other:0, host:0, gate:0};
  private readonly waiters = new Set<() => void>();
  private closed = false;
  private pauses = 0;
  private readonly pausesByLane = [0, 0, 0, 0, 0];
  private sliceStarted: number | undefined;
  private lastBoundary = 0;
  private idleStarted = 0;
  private idleDeadline = 0;
  private idleElapsed = 0;
  private nativeRestMs = 0;
  private snapshotRestMs = 0;
  private restCredit = 0;
  private cancelIdle: (() => void) | undefined;
  private idleWait: Promise<void> | undefined;
  private releaseIdle: (() => void) | undefined;
  private idleWindows = 0;
  private readonly activityWaiters = new Set<() => void>();

  /** Hosts inject pacing; capability-free callers retain the existing priority-only contract. */
  constructor(private readonly pacing?: IndexWorkPacing) {}

  /** Count shared idle windows once, including early cancellation and delayed host callbacks. */
  get completedIdleMs(): number { return this.idleElapsed; }
  /** Shared time removed from scheduled rests, charged once when the owner opens a window. */
  get creditedRestMs(): number { return this.restCredit; }

  /** A successful native request has already yielded to the renderer. Exclude only an
   * uninterrupted wait from the current work slice. Parallel requests, other lanes' checkpoints
   * and prior slices cannot refund time twice or erase CPU charged before the request.
   * Only explicitly reported native I/O gives the host time to service input toward the
   * upcoming rest. Validation and reduced-effort background work cannot shorten that rest.
   * @returns The monotonic wait credited to this work slice, or zero when disallowed. */
  completedStorageWait(startedAt: number, nativeIo: boolean | "snapshot" = false): number {
    if (!this.pacing || this.closed || this.idleWait || this.sliceStarted === undefined
      || this.active[0] || this.active[1] || this.active[2]) return 0;
    const now = this.pacing.now();
    const boundary = this.lastBoundary;
    this.lastBoundary = now;
    if (startedAt < boundary || startedAt >= now || !Number.isFinite(startedAt)) return 0;
    if (this.pacing.isForeground?.() === false && (!this.pacing.backgroundEffort
      || sanitizeBackgroundIndexingEffort(this.pacing.backgroundEffort()) < 100)) return 0;
    this.sliceStarted += now - startedAt;
    if (nativeIo) this.nativeRestMs += now - startedAt;
    if (nativeIo === "snapshot") this.snapshotRestMs += now - startedAt;
    return now - startedAt;
  }

  /** Retain one request until its idempotent release; higher-priority work never joins this owner. */
  begin(priority: IndexWorkPriority, owner: VisibleWork = "other"): () => void {
    if (this.closed) return () => undefined;
    this.active[priority]++;
    const visible = priority === INDEX_WORK_PRIORITY.visibleNeighborhood;
    if (visible) this.visible[owner]++;
    // A new, higher lane may take over an already blocked interval without releasing it.
    if (priority < INDEX_WORK_PRIORITY.background) for (const wake of this.waiters) wake();
    // Recounts run immediately when focused. They must not also cancel the shared
    // background rest every time a different neighbor starts preparing its gates.
    const auxiliary = visible && (owner === "gate" || owner === "host");
    if (priority === INDEX_WORK_PRIORITY.mutation ||
      !auxiliary && priority < INDEX_WORK_PRIORITY.urlInventory && !this.pacesInactiveView()) this.finishIdle();
    let released = false;
    return () => {
      if (released) return;
      released = true;
      this.active[priority]--;
      if (visible) this.visible[owner]--;
      // The inventory observer also sees foreground storage. A request begun in that
      // lane cannot pay for a later rest, even if it completes after the lane releases.
      if (priority < INDEX_WORK_PRIORITY.urlInventory && this.pacing) this.lastBoundary = this.pacing.now();
      for (const wake of this.waiters) wake();
    };
  }

  /** Run a named operation with exception-safe ownership; nested work is not serialized. */
  async run<T>(priority: IndexWorkPriority, work: () => Promise<T>, owner?: VisibleWork): Promise<T> {
    // Do not let a visible-but-unfocused task publish or acquire before its first checkpoint.
    // Wait before taking its lane so a paused admission cannot obstruct an admitted cache save.
    if (!this.closed && priority !== INDEX_WORK_PRIORITY.mutation && this.pacesInactiveView()) await this.pacedCheckpoint(priority);
    const release = this.begin(priority, owner);
    try { return await work(); } finally { release(); }
  }

  /** Pause behind higher lanes and share inactive effort without delaying focused view checkpoints.
   * An already-admitted save uses normal pacing even after focus loss or a zero-effort preference.
   * Record priority holds separately from rests even when one interrupts the other. */
  checkpoint(priority: IndexWorkPriority = INDEX_WORK_PRIORITY.background, admittedSave = false, delay?: IndexWorkDelay,
    snapshotRead = false): Promise<void> {
    if (this.closed) return Promise.resolve();
    const shared = snapshotRead && !admittedSave && priority === INDEX_WORK_PRIORITY.background;
    let blocker = this.blockingLane(priority, admittedSave, shared);
    if (blocker < 0) return this.pacedCheckpoint(priority, admittedSave, delay, shared);
    let owner = delay && blocker === INDEX_WORK_PRIORITY.visibleNeighborhood ? this.visibleBlocker() : undefined;
    let waitingSince = delay && this.pacing ? this.pacing.now() : 0;
    this.pauses++;
    this.pausesByLane[priority]++;
    const wait = new Promise<void>((resolve) => {
      /** Split the same suspension on ownership changes, with no timer or per-task log. */
      const wake = (): void => {
        const next = this.closed ? -1 : this.blockingLane(priority, admittedSave, shared);
        const nextOwner = delay && next === INDEX_WORK_PRIORITY.visibleNeighborhood ? this.visibleBlocker() : undefined;
        if (next === blocker && owner === nextOwner) return;
        if (delay && this.pacing) {
          const now = this.pacing.now(), elapsed = Math.max(0, now - waitingSince);
          const key = BLOCKING_LANES[blocker];
          delay.priorityMs += elapsed;
          if (delay[key] !== undefined) delay[key] += elapsed;
          if (owner) {
            const previous = delay[owner];
            if (previous !== undefined) delay[owner] = previous + elapsed;
          }
          waitingSince = now;
        }
        owner = nextOwner;
        blocker = next;
        if (blocker >= 0) return;
        this.waiters.delete(wake);
        resolve();
      };
      this.waiters.add(wake);
    });
    return this.pacing ? wait.then(/** Recheck priority and live pacing after the request releases. */ () => {
      if (delay && this.pacing) delay.priorityMs += Math.max(0, this.pacing.now() - waitingSince);
      return this.checkpoint(priority, admittedSave, delay, shared);
    }) : wait;
  }

  /** Aggregate-only diagnostics expose scheduling activity without retaining request identities. */
  diagnostics(): Readonly<{ active: readonly number[]; waiting: number; pauses: number; pausesByLane: readonly number[];
    idleWindows: number; pacing: boolean; throttle: IndexingThrottle | null; paused: boolean; workMs: number; restMs: number }> {
    const policy = this.pacingWindow();
    return { active: [...this.active], waiting: this.waiters.size, pauses: this.pauses, pausesByLane: [...this.pausesByLane],
      idleWindows: this.idleWindows, pacing: this.idleWait !== undefined,
      paused: policy === null, workMs: policy?.work ?? 0, restMs: policy?.idle ?? 0,
      throttle: this.pacing ? sanitizeIndexingThrottle(this.pacing.throttle()) : null };
  }

  /** Unload releases every paused continuation; the caller's lifetime fence rejects late work. */
  close(): void {
    this.closed = true;
    this.finishIdle();
    for (const wake of this.waiters) wake();
    for (const wake of this.activityWaiters) wake();
  }

  /** Focus/preferences wake retained work through events, including a completely timer-free pause. */
  refreshPacing(): void {
    this.finishIdle();
    for (const wake of this.waiters) wake();
    for (const wake of this.activityWaiters) wake();
  }

  /** Share the selected foreground ceiling; logarithmic rests make the full slider useful. */
  private pacingWindow(): {work: number; idle: number} | null {
    const foreground = PACING_WINDOWS[sanitizeIndexingThrottle(this.pacing?.throttle())];
    if (this.pacing?.isForeground?.() !== false) return foreground;
    // Capability-free embedders retain the earlier finite inactive contract.
    if (!this.pacing.backgroundEffort) return INACTIVE_PACING_WINDOW;
    const effort = sanitizeBackgroundIndexingEffort(this.pacing.backgroundEffort());
    if (effort === 0) return null;
    if (effort === 100) return foreground;
    return {work: 6, idle: Math.round(2000 * Math.pow(foreground.idle / 2000, (effort - 1) / 99))};
  }

  /** Share one background idle window across owners. Charge each observer only from its own arrival. */
  private pacedCheckpoint(priority: IndexWorkPriority, admittedSave = false, delay?: IndexWorkDelay, snapshotRead = false): Promise<void> {
    if (!this.pacing || priority === INDEX_WORK_PRIORITY.mutation
      || priority < INDEX_WORK_PRIORITY.urlInventory && !this.pacesInactiveView()) return Promise.resolve();
    const policy = admittedSave ? PACING_WINDOWS[sanitizeIndexingThrottle(this.pacing.throttle())] : this.pacingWindow();
    const pausedAt = !policy && delay ? this.pacing.now() : 0;
    if (!policy) return new Promise<void>(/** No polling: selection, window focus, preference changes or unload release this wait. */ resolve => {
      /** Remove this receipt before the retained operation resumes or retires. */
      const wake = (): void => {this.activityWaiters.delete(wake);resolve();};
      this.activityWaiters.add(wake);
    }).then(/** Preserve priority and captured caller freshness checks after resumption. */ () => {
      if (delay && this.pacing) delay.pacingMs += Math.max(0, this.pacing.now() - pausedAt);
      return this.checkpoint(priority, admittedSave, delay, snapshotRead);
    });
    const now = this.pacing.now();
    this.sliceStarted ??= now;
    this.lastBoundary = now;
    if (!this.idleWait && now - this.sliceStarted < policy.work) {
      if (snapshotRead && this.active[INDEX_WORK_PRIORITY.visibleNeighborhood] && delay?.sharedChecks !== undefined) delay.sharedChecks++;
      return Promise.resolve();
    }
    if (!this.idleWait) {
      this.idleWindows++;
      // The work allowance is unchanged. Deduct only confirmed native turns in this slice.
      // Even after a long transaction, keep a real host rest after the final CPU burst.
      // An admitted save can count only committed snapshot waits. Reduced effort retains
      // the full scheduling window. Both allowances expire with this shared work slice.
      const credit = this.pacesInactiveView() ? 0
        : Math.min(admittedSave ? this.snapshotRestMs : this.nativeRestMs, policy.idle - PACING_WINDOWS.faster.idle);
      const idleMs = policy.idle - credit;
      this.restCredit += credit;
      if (delay?.restCreditMs !== undefined) delay.restCreditMs += credit;
      this.idleStarted = now;
      this.idleDeadline = now + idleMs;
      this.idleWait = new Promise<void>(/** Retain only the shared idle completion until resume or close. */
        resolve => { this.releaseIdle = resolve; });
      const idle = this.idleWait;
      /** A retired wait can never settle a newer idle window through a queued host callback. */
      const complete = (): void => {if (this.idleWait === idle) this.finishIdle();};
      if (this.pacing.scheduleIdle) this.cancelIdle = this.pacing.scheduleIdle(complete, idleMs);
      else {
        const timer = this.pacing.setTimeout(complete, idleMs);
        this.cancelIdle = () => this.pacing?.clearTimeout(timer);
      }
    }
    const deadline = this.idleDeadline;
    return this.idleWait.then(/** Foreground admission can cancel the timer and still preempt resumed work. */ () => {
      if (delay && this.pacing) {
        const resumed = this.pacing.now();
        delay.pacingMs += Math.max(0, resumed - now);
        if (delay.pacingLateMs !== undefined) delay.pacingLateMs += Math.max(0, resumed - Math.max(now, deadline));
      }
      return this.checkpoint(priority, admittedSave, delay, snapshotRead);
    });
  }

  /** Cancel and resolve the single idle resource; caller fences remain authoritative after wakeup. */
  private finishIdle(): void {
    const cancel = this.cancelIdle;
    this.cancelIdle = undefined;
    cancel?.();
    this.sliceStarted = this.pacing?.now();
    this.nativeRestMs = 0;
    this.snapshotRestMs = 0;
    this.lastBoundary = this.sliceStarted ?? 0;
    if (this.idleWait) this.idleElapsed += Math.max(0, this.lastBoundary - this.idleStarted);
    const release = this.releaseIdle;
    this.releaseIdle = undefined;
    this.idleWait = undefined;
    release?.();
  }

  /** Only explicitly configured inactive effort restricts local view preparation. Initial startup
   * remains exempt through the host's existing foreground hint; full effort retains normal lanes. */
  private pacesInactiveView(): boolean {
    return this.pacing?.isForeground?.() === false && this.pacing.backgroundEffort !== undefined
      && sanitizeBackgroundIndexingEffort(this.pacing.backgroundEffort()) < 100;
  }

  /** Charge overlapping visible owners once, preferring a publisher over a provisional read. */
  private visibleBlocker(): typeof VISIBLE_DELAYS[VisibleWork] {
    for (const owner of VISIBLE_WORK) if (this.visible[owner]) return VISIBLE_DELAYS[owner];
    return VISIBLE_DELAYS.other;
  }

  /** Check strictly higher lanes. Policy-paused automatic owners cannot strand an admitted
   * save; mutations always preempt, and ordinary priority returns when preparation resumes. */
  private blockingLane(priority: IndexWorkPriority, admittedSave = false, snapshotRead = false): number {
    const ceiling = admittedSave && this.pacingWindow() === null
      ? Math.min(priority, this.pacesInactiveView() ? INDEX_WORK_PRIORITY.currentNode : INDEX_WORK_PRIORITY.urlInventory) : priority;
    for (let lane = 0; lane < ceiling; lane++) if (this.active[lane] > 0) {
      if (snapshotRead && lane === INDEX_WORK_PRIORITY.visibleNeighborhood
        && this.active[lane] === this.visible.host + this.visible.gate) continue;
      return lane;
    }
    return -1;
  }
}
