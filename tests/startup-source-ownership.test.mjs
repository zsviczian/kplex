/**
 * Automatic rebuild ownership while source-backed startup is still adopting. Production interval,
 * rebuild and backlog methods are extracted intact; host effects/builders are counted capabilities.
 * A controlled clock verifies retry coalescing, progress resets, bounded source waits across
 * interrupted header handoffs and native event ownership.
 * Source adoption must consume a covered move without dropping later topology or Markdown work.
 * This event-order regression is not a storage, native-interaction or CPU measurement.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {startupSourceCoordinatorSource} from './support/startupSourceCoordinator.mjs';
import {loadPortableModules} from './support/portableTypeScript.mjs';

const {canIndexPath} = loadPortableModules(['src/adapters/obsidian/indexPathPolicy.ts']).exports;

const require = createRequire(import.meta.url), ts = require('typescript');
const source = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
const module = ts.createSourceFile('main.ts', source, ts.ScriptTarget.Latest, true);
const plugin = module.statements.find(/** Select the real plugin lifecycle owner. */ node => ts.isClassDeclaration(node) && node.name?.text === 'KplexPlugin');
const names = new Set(['performRebuild', 'rebuildIndex', 'pruneMissingDirtyMarkdownPaths',
  'registerReactiveIndexListeners', 'pruneManagedMetadataWrites', 'scheduleRebuild', 'rememberManagedCreatedFile',
  'settlePatchOnlyBacklogIfIdle', 'scheduleVisibleMetadataRefresh', 'retireReactiveMarkdownFile', 'countDeletedMarkdownFile', 'computeIndexStatusFacts']);
const methods = plugin.members.filter(/** Copy complete production implementations, not alternate fixture algorithms. */ member => names.has(member.name?.getText(module)));
assert.equal(methods.length, names.size);
const onload = plugin.members.find(/** Locate the original timer registration. */ member => member.name?.getText(module) === 'initializePlugin');
const interval = onload.body.statements.find(/** Preserve the exact interval policy and callback. */ statement => ts.isIfStatement(statement)
  && statement.expression.getText(module) === 'this.settings.indexUpdateInterval > 0');
assert(interval, 'Actual legacy interval registration exists');
const base = startupSourceCoordinatorSource().replace("import {Platform,TFile,TFolder} from 'obsidian';", '')
  .replace("import {perfNow} from './util/perf';", '')
  .replace("import {canIndexPath} from './adapters/obsidian/indexPathPolicy';", '')
  .replace("import {INDEX_WORK_PRIORITY} from './index/ForegroundWorkScheduler';", '')
  .replace('export class StartupSourceCoordinator', 'class StartupSourceCoordinator');
const position = base.lastIndexOf('}');
const body = base.slice(0, position) + methods.map(/** Retain production method bodies unchanged. */ member => member.getText(module)).join('\n')
  + '\n/** Test-owned wrapper installs the actual onload timer statement. */\ninstallInitialRebuildInterval(){' + interval.getText(module) + '}\n}';
const js = ts.transpileModule(body, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
const load = new Function('Platform', 'TFile', 'TFolder', 'Notice', 'window', 'perfNow', 'INDEX_WORK_PRIORITY', 'MANAGED_CREATED_PATH_TTL_MS', 'canIndexPath', js + '\nreturn StartupSourceCoordinator;');

/** Native notice presentation is outside this coordinator ownership fixture. */
class Notice { /** Accept the real command's notification without emulating UI. */ constructor() {} }

/** Native identity is explicit so the production event callbacks retain their instanceof checks. */
class HostFile {
  /** Supply the exact path and physical revision observed by metadata and delete callbacks. */
  constructor(path) { this.path = path; this.extension = 'md'; this.stat = {mtime: 1, ctime: 1, size: 1}; }
}
/** A real folder-shaped native event must remain structurally owed during source adoption. */
class HostFolder { /** Retain folder identity independently of its path. */ constructor(path) { this.path = path; } }

for(const mode of ['eager','on-demand'])for(const beforeView of [false,true])for(const admitted of [false,true])
test(`closed-canvas maintenance follows captured ${mode} policy: beforeView=${beforeView}, admitted=${admitted}`,async()=>{
 const f=fixture({complete:true,sourceBacked:false,reasons:['metadata:changed'],dirty:['A.md']});
 try{
  const p=f.p;let patches=0;
  p.hasVisibleKplexSurface=()=>false;p.startupIndexPolicy={device:'desktop',mode,beforeView};p.indexPreparationAdmitted=admitted;p.rebuildTimer=null;
  p.index.insertCreatedFile=()=>{};
  p.index.patchMarkdownPaths=async(paths,options)=>{assert.deepEqual(paths,['A.md']);patches++;options.onCommitted('A.md');return{outcome:'patched',count:1};};
  const expected=admitted&&beforeView&&mode==='eager';
  assert.equal(p.hasIndexMaintenanceDemand(),expected);
  await p.performRebuild(false,false,'metadata:changed',false);
  assert.equal(patches,Number(expected),'Only the existing admitted Eager owner can maintain a closed graph');
  assert.equal(p.indexDirty,!expected);assert.equal(f.counts.full,0,'Known edits remain per-file work');
 }finally{f.close();}
});

for (const outcome of ['patched', 'cancelled']) test(`committed backlog drains across unrelated metadata events (${outcome})`, async () => {
 const f=fixture({reasons:['metadata:changed'],dirty:['A.md'],complete:true});
 try {
  f.p.index.insertCreatedFile=()=>{};
  f.p.index.patchMarkdownPaths=async(paths,options)=>{
   assert.deepEqual(paths,['A.md']);
   assert.equal(options.priority,4,'Reactive catch-up must yield to current-view work');
   options?.onCommitted?.('A.md');
   f.p.hasVisibleKplexSurface=()=>false;
   f.p.dirtyMarkdownPaths.add('Later.md');f.p.scheduleRebuild('metadata:changed');
   return {outcome,count:1,pendingPaths:[]};
  };
  await f.p.performRebuild(false,false,'interval');
  assert.deepEqual([...f.p.dirtyMarkdownPaths],['Later.md'],'An unrelated event must not requeue committed sources');
  assert(f.p.indexDirty,'The genuinely newer source remains owed');
 } finally {f.close();}
});

test('a same-file event after publication remains in the patch backlog', async () => {
 const f=fixture({reasons:['metadata:changed'],dirty:['A.md'],complete:true});
 try {
  f.p.index.insertCreatedFile=()=>{};
  f.p.index.patchMarkdownPaths=async(paths,options)=>{
   options?.onCommitted?.('A.md');
   f.p.hasVisibleKplexSurface=()=>false;
   f.p.dirtyMarkdownPaths.add('A.md');f.p.scheduleRebuild('metadata:changed');
   return {outcome:'patched',count:1};
  };
  await f.p.performRebuild(false,false,'interval');
  assert.deepEqual([...f.p.dirtyMarkdownPaths],['A.md']);
 } finally {f.close();}
});

for(const newerReason of ['metadata:changed','vault:create'])test(`full publication retires only its captured creation backlog before ${newerReason}`,async()=>{
 const f=fixture({reasons:['vault:create'],complete:true,published:true});
 let release,entered;const held=new Promise(done=>release=done),reached=new Promise(done=>entered=done);
 try{
  f.p.index.rebuild=async()=>{f.counts.full++;entered();await held;return true;};
  f.p.index.insertCreatedFile=()=>{};
  const flight=f.p.performRebuild(false,false,'interval');await reached;
  if(newerReason==='metadata:changed')f.p.dirtyMarkdownPaths.add('A.md');
  f.p.scheduleRebuild(newerReason);
  f.p.hasVisibleKplexSurface=()=>false;release();await flight;
  assert.equal(f.p.indexBacklogReasons.has('vault:create'),newerReason==='vault:create','Only a newer creation can preserve the covered structural reason');
  assert(f.p.indexDirty,'New work remains dirty');
  if(newerReason==='metadata:changed'){
   let patches=0;f.p.index.patchMarkdownPaths=async paths=>{assert.deepEqual(paths,['A.md']);patches++;return{outcome:'patched'}};
   f.p.index.acknowledgeHostPresentation=()=>{};f.p.hasVisibleKplexSurface=()=>true;
   await f.p.performRebuild(false,false,'coalesced-backlog');
   assert.equal(f.counts.full,1,'The metadata follow-up must not rebuild the vault again');assert.equal(patches,1);
  }
 }finally{release?.();f.close();}
});

/** Source prerequisites can remain incomplete after an initial task retired. An explicitly active
 * initial task is tested separately; its real periodic handler must join it. */
function fixture({ reasons = ['startup:stale-snapshot'], dirty = [], sourceBacked = true, complete = false,
  onDemand = false, published = false, activeInitialTask = false, isIosApp = false } = {}) {
  let callback, period, pending, release, nextHandle = 2, now = 0;
  const scheduled = new Map();
  const timers = {
    /** Capture registration without changing its requested production interval. */ setInterval(work, delay) { callback = work; period = delay; return 1; },
    /** A visible timer and the quiet-window catch-up must be independently cancellable. */
    clearTimeout(handle) { scheduled.delete(handle); },
    setTimeout(work, delay) { const handle = nextHandle++; scheduled.set(handle, {work, due: now + delay}); return handle; },
  };
  const Coordinator = load({ isIosApp }, HostFile, HostFolder, Notice, timers, () => now, {background:4}, 4000, canIndexPath), p = new Coordinator();
  const counts = { full: 0, local: 0 }, initial = new Promise(/** Hold source adoption independently of automatic graph rebuild. */ done => { release = done; });
  p.app = { vault: { /** Retain the genuine named dirty source. */ getFileByPath: path => path === 'A.md' ? { path, extension: 'md' } : null } };
  p.settings = { indexUpdateInterval: 120000 }; p.startupIndexPolicy = {device:'desktop',beforeView:false,mode:onDemand?'on-demand':'eager'}; p.layoutReady = true; p.indexPreparationAdmitted = true;
  p.initialIndexComplete = complete; p.initialIndexTask = activeInitialTask ? initial : null; p.indexDirty = true; p.rebuildTimer = 1;
  p.indexBacklogReasons = new Set(reasons); p.dirtyMarkdownPaths = new Set(dirty);
  p.hasVisibleKplexSurface = /** The real interval only flushes a visible dirty surface. */ () => true;
  p.notifyIndexStatus = /** Observe ownership independently of status UI. */ () => {};
  p.registerInterval = /** This test retains no real timer. */ () => {};
  p.translator = /** Notification copy is unchanged and belongs to native checks. */ key => key;
  p.refreshBookmarkedEntryPoints = /** Preserve the local refresh branch's optional presentation completion. */ async () => {};
  p.startupGraphSeedPaths = /** No path discovery is required to observe builder admission. */ () => [];
  p.index = {
    size: 1,
    /** No structural operation owns this controlled interval. */ hasPendingStructuralMaintenance: () => false,
    /** The cache hydration owner has settled; source adoption is still held. */ hasPendingSnapshotHydration: () => false,
    /** Only source-backed initial work has the distinct ownership contract. */ hasSourceBackedStartup: () => sourceBacked,
    /** Keep mode-specific refresh separate from eager adoption. */ isOnDemandMode: () => onDemand,
    /** Independent URL discovery is outside this controlled ownership fixture. */ startBackgroundUrlIndex: async () => true,
    /** The coherent physical baseline remains navigable. */ hasPhysicalBaseline: () => true,
    /** This test observes ordinary full-builder admission, not progressive compilation. */ isFullSnapshotHydrated: () => true, hasReusableSourceInventory: () => false,
    hasActiveSourcePreparation: () => false, hasPendingSourceAuthority: () => false, getHostStructuralRevision: () => 0,
    /** A cold start has neither a retained rename preview nor a queued topology retry. */
    hasInterruptedRenamePreview: () => false, hasQueuedRestartRetry: () => false,
    /** Count admission only; a false result here is not evidence of a real incomplete build. */ rebuild: async () => { counts.full++; return published; },
    /** Preserve the on-demand branch's own local refresh. */ refreshOnDemandGraph: async () => { counts.local++; return false; },
    /** Decision formatting is outside this admission test. */ noteBuildDecision() {},
    /** Source-current presentation is outside these counted builder-admission capabilities. */ acknowledgeHostPresentation() {},
    finishStartupSnapshot() {},
  };
  const rebuild = p.rebuildIndex;
  p.rebuildIndex = /** Preserve the real coordinator promise for the callback's void invocation. */ function(...args) { pending = rebuild.apply(this, args); return pending; };
  p.installInitialRebuildInterval();
  assert.equal(period, 120000, 'The production interval is unchanged');
  return { p, counts, initial: activeInitialTask ? initial : null,
    /** A retired source observer must remove its own safety deadline. */
    pendingTimers: () => scheduled.size,
    /** Fire the exact registered callback without advancing a watchdog or awaiting the held adopter. */
    async interval() { callback(); await pending; },
    async advance(ms, settle = true) {
      now += ms;
      for (const [handle, {work, due}] of [...scheduled].sort((a,b) => a[1].due - b[1].due)) {
        if (due > now || !scheduled.delete(handle)) continue;
        work();
        if (settle) { await p.initialIndexTask; await p.rebuildTask; }
        await new Promise(resolve => setImmediate(resolve));
      }
    },
    /** Release the independent startup prerequisite after assertions. */
    close() { release(); },
  };
}

for (const state of ['ready', 'revoked', 'incomplete', 'failed', 'stalled', 'progress', 'then-stalled', 'replacement',
  'unload', 'manual', 'native', 'damaged', 'cold', 'idle', 'hidden']) {
  test('structural preview fallback with ' + state + ' source work',
    /** A held source task owns no compiler. Its completion only permits another live admission check. */ async () => {
      const f = fixture({ reasons: [state === 'cold' ? 'startup:no-snapshot' : 'startup:stale-snapshot'],
        sourceBacked: false, isIosApp: state === 'hidden' });
      const { p } = f, builds = [];
      let hydrated = false, active = state !== 'idle', reusable = false, joins = 0, finish, fail;
      let sweep = state === 'progress' ? null : { advancedAt: 0 };
      const source = new Promise(/** Drive the real observer without a host clock or storage. */
        (resolve, reject) => { finish = resolve; fail = reject; });
      p.metadataStabilized = true;
      p.rebuildTimer = null;
      Object.assign(p.index, {
        size: state === 'cold' ? 0 : 1,
        /** Neither preview nor source preparation certifies the complete graph. */
        hasPhysicalBaseline: () => hydrated, isFullSnapshotHydrated: () => hydrated,
        /** A real checkpoint owns different resumption semantics. */
        hasRestoredCheckpoint: () => false, hasIncrementalRestorePatch: () => false,
        /** A damaged cache cannot claim a usable preview after a structural rejection. */
        hasRejectedStructuralPreview: () => state !== 'damaged' && state !== 'cold',
        /** Native resolution can remain suspended independently of source work. */
        isWaitingForNativeResolution: () => state === 'native',
        /** Measure current availability independently of the observer's earlier result. */
        hasActiveSourcePreparation: () => active, hasReusableSourceInventory: () => reusable && !active,
        /** Only validated owners of the same sweep renew an otherwise idle deadline. */
        activeSourceSweep: () => sweep,
        /** Count joins on the single held owner. */
        flushSourceRepository: () => { joins++; return source; },
        /** Only actual builder completion makes the fixture authoritative. */
        rebuildProgressively: async () => { builds.push('progressive'); hydrated = true; return true; },
        /** Separate a manual build from source reuse. */
        rebuild: async options => {
          builds.push(options.retainSourceInventory ? 'reuse' : options.diagnostics.trigger);
          hydrated = true;
          return true;
        },
      });
      try {
        // Enter at the builder decision after iOS's separate paint opportunity.
        if (state === 'hidden') p.noteInterruptedHydration();
        const startup = state === 'hidden' ? p.performRebuild(false, false, 'startup:initial-index', true) : p.ensureInitialIndex();
        const bypass = ['native', 'damaged', 'cold', 'idle'].includes(state);
        assert.equal(joins, bypass ? 0 : 1);
        assert.deepEqual(builds, bypass ? ['progressive'] : []);
        if (state === 'stalled') {
          await f.advance(89_999);
          assert.deepEqual(builds, [], 'Wait without admitting a competing writer');
          await f.advance(1);
        } else if (['progress', 'then-stalled', 'replacement'].includes(state)) {
          await f.advance(63_000);
          if (state === 'replacement' || !sweep) sweep = { advancedAt: 63_000 };
          else sweep.advancedAt = 63_000;
          await f.advance(27_000, false);
          if (state === 'replacement') {
            assert.deepEqual(builds, ['progressive'], 'A different sweep cannot renew the wait');
          } else {
            assert.deepEqual(builds, [], 'An advancing sweep retains the preview beyond 90 seconds');
            await f.advance(62_999);
            assert.deepEqual(builds, [], 'Allow exactly 90 seconds from the last successful owner');
            if (state === 'then-stalled') await f.advance(1);
            else {
              active = false;
              reusable = true;
              finish(true);
            }
          }
        } else if (state === 'unload') {
          p.unloading = true;
          p.initialIndexSourceRelease();
        } else if (state === 'manual') {
          await p.performRebuild(true, true, 'explicit', false);
        } else if (!bypass) {
          if (state === 'hidden') p.hasVisibleKplexSurface = /** The last demand-driven iOS canvas closed. */ () => false;
          active = false;
          reusable = state === 'ready' || state === 'hidden';
          if (state === 'failed') fail(new Error('Source connection lost'));
          else finish(state !== 'incomplete');
        }
        await startup;
        assert.equal(f.pendingTimers(), 0, 'No observer deadline after settlement');
        finish(true);
        await f.advance(100_000);
        assert.equal(p.initialIndexSourceRelease, null, 'Release the observer on every exit');
        if (state === 'cold') assert.equal(p.initialIndexJoinDiagnostics(), undefined);
        else {
          const observation = p.initialIndexJoinDiagnostics();
          const outcomes = {native:'native', damaged:'preview', idle:'inactive', ready:'ready', progress:'ready', failed:'failed',
            revoked:'incomplete', incomplete:'incomplete', stalled:'deadline', 'then-stalled':'deadline', replacement:'deadline',
            unload:'cancelled', manual:'cancelled', hidden:'cancelled'};
          assert.equal(observation.outcome, outcomes[state]);
          assert.equal(observation.handoffs, 0, 'No successor on a quiet or unrelated source change');
          assert.equal(observation.waits, joins);
          observation.handoffs++;
          assert.equal(p.initialIndexJoinDiagnostics().handoffs, 0, 'Export receives a detached receipt');
        }
        const retired = state === 'unload' || state === 'hidden';
        assert.equal(p.initialIndexComplete, !retired);
        assert.deepEqual(builds, retired ? [] : [['ready', 'progress'].includes(state) ? 'reuse' : state === 'manual' ? 'manual' : 'progressive'],
          'Late source completion cannot launch another builder');
      } finally { finish(false); f.close(); }
    });
}

for (const state of ['remapped', 'fresh', 'queued', 'active', 'repeated', 'deadline', 'unchanged', 'native', 'revoked', 'sweep']) {
  test('rename during page hydration retains the source owner across ' + state + ' handoff',
    /** A second structural notification can change the preview before the previous source owner
     * settles. While the replacement proof is queued, a speculative writer would pause it. */
    async () => {
      const f = fixture({sourceBacked: false, reasons: state === 'fresh' ? ['metadata:changed'] : undefined}), {p} = f, builds = [];
      let topology = 1, hydrated = false, reusable = false, preview = true;
      let active = state !== 'queued', queued = !active, native = false;
      const pass = Promise.withResolvers(), follow = Promise.withResolvers(), last = Promise.withResolvers();
      const passes = state === 'repeated' ? [pass, follow, last] : [pass, follow];
      let joins = 0;
      p.metadataStabilized = true;
      p.rebuildTimer = null;
      Object.assign(p.index, {
        isFullSnapshotHydrated: () => hydrated, hasPhysicalBaseline: () => hydrated,
        hasRestoredCheckpoint: () => false, hasIncrementalRestorePatch: () => false,
        /** The old preview's exact publication revision survives only until another local edit. */
        hasRejectedStructuralPreview: () => !['remapped', 'fresh'].includes(state) && topology === 1,
        hasInterruptedRenamePreview: () => preview,
        getHostStructuralRevision: () => topology,
        hasQueuedRestartRetry: () => queued,
        isWaitingForNativeResolution: () => native,
        hasActiveSourcePreparation: () => active, hasReusableSourceInventory: () => reusable,
        /** A full sweep cannot transfer its extended deadline to a replacement. */
        activeSourceSweep: () => state === 'sweep' ? {advancedAt: 0} : null,
        /** Every additional flush must join real work. An unchanged failure cannot poll itself. */
        flushSourceRepository: () => {
          assert(joins < passes.length, 'Each topology change can hand off only once');
          return passes[joins++].promise;
        },
        /** Distinguish an early speculative writer from the single settled rebuild. */
        rebuildProgressively: async () => { builds.push('progressive'); hydrated = true; return true; },
        rebuild: async options => { builds.push(options.retainSourceInventory ? 'reuse' : 'ordinary'); hydrated = true; return true; },
      });
      try {
        const startup = p.ensureInitialIndex();
        assert.deepEqual(builds, [], 'No structure pass while the restart owner can close');
        assert.equal(joins, 1);
        await f.advance(12_000);
        topology++;
        active = state === 'active';
        queued = !active;
        native = state === 'native';
        preview = state !== 'revoked';
        pass.resolve(false);
        await new Promise(/** Drain both continuations before moving the controlled clock. */ done => setImmediate(done));
        const bypass = native || !preview || state === 'sweep';
        assert.equal(joins, bypass ? 1 : 2);
        if (!bypass) {
          assert.deepEqual(builds, [], 'The admitted restart retains its quiet window');
          assert.equal(f.pendingTimers(), 1);
          if (state === 'deadline') {
            await f.advance(77_999);
            assert.deepEqual(builds, []);
            await f.advance(1);
          } else {
            if (state === 'repeated') {
              topology++;
              follow.resolve(false);
              await new Promise(/** The next native move can hand off without another timer. */ done => setImmediate(done));
              assert.equal(joins, 3);
              assert.equal(f.pendingTimers(), 1);
            }
            reusable = state !== 'unchanged';
            active = false;
            queued = !reusable;
            passes.at(-1).resolve(reusable);
          }
        }
        await startup;
        assert.deepEqual(builds, [reusable ? 'reuse' : 'progressive']);
        assert.equal(joins, bypass ? 1 : passes.length, 'No polling on unchanged incomplete inputs');
        assert.equal(f.pendingTimers(), 0);
        assert.equal(p.initialIndexSourceRelease, null);
        assert.deepEqual(p.initialIndexJoinDiagnostics(), {
          outcome: native ? 'native' : !preview ? 'preview' : state === 'deadline' ? 'deadline' : reusable ? 'ready' : 'incomplete',
          waits: 1, handoffs: joins - 1, elapsedMs: state === 'deadline' ? 90_000 : 12_000,
        });
      } finally { for (const owner of passes) owner.resolve(false); f.close(); }
    });
}

for (const sourceRecovery of [true, false]) test(`interrupted preview retries once after current inputs settle (source audit: ${sourceRecovery})`, async () => {
  const f = fixture({reasons: ['metadata:changed'], sourceBacked: false});
  const {p} = f;
  try {
    let hydrated = false, hydrationPending = true, sourcePending = false, sourceReady = false, sourceBacked = false, attempts = 0;
    p.metadataStabilized = true; p.rebuildTimer = null;
    Object.assign(p.index, {
      isFullSnapshotHydrated: () => hydrated, hasPhysicalBaseline: () => hydrated,
      hasRestoredCheckpoint: () => false, hasIncrementalRestorePatch: () => false,
      hasPendingSnapshotHydration: () => hydrationPending,
      waitForSnapshotHydration: async () => {hydrationPending = false; return {restored: false, fresh: false};},
      hasActiveSourcePreparation: () => false,
      hasPendingSourceAuthority: () => sourcePending,
      hasReusableSourceInventory: () => sourceReady,
      hasSourceBackedStartup: () => sourceBacked,
      adoptStartupSources: async () => true,
      rebuildProgressively: async () => {
        attempts++;
        if (attempts === 1) {p.scheduleRebuild('vault:create-markdown');sourcePending = sourceRecovery;return false;}
        hydrated = true; return true;
      },
      rebuild: async () => {attempts++;hydrated = true;sourceBacked = false;return true;},
    });
    await p.ensureInitialIndex();
    assert.equal(attempts,1); assert.equal(p.initialIndexComplete,false);
    sourceBacked = sourceRecovery;
    const capturedRevision = p.indexDirtyRevision;
    await p.ensureInitialIndex(); await f.interval();
    assert.equal(attempts,1,'Visibility and interval cannot bypass the recovery gate');
    assert.equal(p.indexDirtyRevision,capturedRevision,'Revisiting the same preview is not a source mutation');
    await f.advance(700);p.scheduleRebuild('metadata:changed');
    await f.advance(700);p.scheduleRebuild('vault:create-markdown');
    await f.advance(700);
    assert.equal(attempts,1,'Each edit extends the quiet period without starting work');
    if (sourceRecovery) {
      await f.advance(1000);
      assert.equal(attempts,1,'A queued audit is sufficient to keep startup recovery waiting');
      sourcePending = false; sourceReady = true;
      p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
    }
    await f.advance(1100);
    assert.equal(attempts,2,'The new source inputs produce one retry');
    assert.equal(p.initialIndexComplete,true);
    await f.advance(4000);
    assert.equal(attempts,2,'Completion does not leave a retry behind');
  } finally {f.close();}
});

for (const start of ['source-backed','interrupted','cold']) test('continued startup interruptions coalesce with bounded backoff until topology changes ('+start+')', async () => {
  const sourceBacked = start==='source-backed';
  const f = fixture({reasons: [start==='cold'?'startup:no-snapshot':'startup:partial-restore-incomplete'], sourceBacked});
  const {p} = f;
  try {
    let hydrated = false, topology = 1;
    const receipts = [];
    p.metadataStabilized = true; p.rebuildTimer = null;
    Object.assign(p.index, {
      size: start==='cold'?0:1,
      isFullSnapshotHydrated: () => hydrated, hasPhysicalBaseline: () => hydrated,
      hasRestoredCheckpoint: () => false, hasIncrementalRestorePatch: () => false,
      hasReusableSourceInventory: () => true, hasSourceBackedStartup: () => sourceBacked && !hydrated,
      adoptStartupSources: async () => true, getHostStructuralRevision: () => topology,
      rebuild: async options => {
        receipts.push(options.diagnostics);
        if (receipts.length < 7) {p.scheduleRebuild('metadata:changed');return false;}
        hydrated = true; return true;
      },
    });
    await p.ensureInitialIndex();
    for (const [i,delay] of [1100,2200,4400,8800,8800].entries()) {
      await f.advance(delay-1); await p.ensureInitialIndex(); await f.interval();
      assert.equal(receipts.length,i+1,'Visibility and the interval cannot bypass the quiet period');
      p.scheduleRebuild('metadata:changed');
      await f.advance(delay-1);
      assert.equal(receipts.length,i+1,'A second event moves the one existing deadline');
      await f.advance(1);
      assert.equal(receipts.length,i+2,'One new attempt after the quiet period');
    }
    topology++; p.scheduleRebuild('vault:create-markdown');
    await f.advance(1100);
    assert.equal(receipts.length,7,'An actual topology change resets the long delay');
    assert.equal(receipts[2].retryQuietMs,2200);assert.equal(receipts[2].retryReason,'source-change');
    assert.equal(receipts[6].retryReason,'topology-change');
    assert.equal(receipts[6].retryQuietMs,1100,'The receipt records the reduced quiet period');
    assert(p.initialIndexComplete);await f.advance(30000);assert.equal(receipts.length,7);
  } finally {f.close();}
});

test('native observations are scoped to one startup writer and genuine note progress resets the quiet window', async () => {
  const f = eventFixture({reasons: ['startup:partial-restore-incomplete'], sourceBacked: false});
  const {p} = f;
  try {
    const attempts = [];
    let hydrated = false;
    p.metadataStabilized = true; p.rebuildTimer = null;
    Object.assign(p.index, {
      isFullSnapshotHydrated: () => hydrated, hasPhysicalBaseline: () => hydrated,
      hasRestoredCheckpoint: () => false, hasIncrementalRestorePatch: () => false,
      hasReusableSourceInventory: () => true,
      rebuild: async ({startupChanges, diagnostics, onCommitted}) => {
        attempts.push(diagnostics.retryQuietMs);
        assert.equal(startupChanges.count,0,'No prior observation is inherited');
        if (attempts.length===4) {hydrated=true;onCommitted('A.md');return true;}
        f.changed(); f.staleChanged(); f.changed();
        assert.equal(startupChanges.count,2,'Only the two live observations were accounted');
        assert.deepEqual([...startupChanges.owners],[['A.md',2]],'Repeated events retain a single latest source token');
        assert(p.dirtyMarkdownPaths.has('A.md'));
        if(attempts.length===3)startupChanges.processed=50;
        return false;
      },
    });
    await p.ensureInitialIndex();
    for (const delay of [1100,2200,1100]) {
      assert.equal(p.initialIndexMarkdownChanges,null,'The writer releases its temporary journal');
      await f.advance(delay);
    }
    assert.deepEqual(attempts,[undefined,1100,2200,1100]);
    assert(p.initialIndexComplete&&!p.indexDirty);
  } finally {f.close();}
});

test('a cold progressive cancellation survives a long burst of host changes without competing with source verification', async () => {
  const f = fixture({reasons:['startup:no-snapshot'], sourceBacked:false, dirty:['A.md']}), {p} = f;
  let active = false, verified = false, published = false, starts = 0;
  p.metadataStabilized = true;
  p.rebuildTimer = null;
  Object.assign(p.index, {
    size: 0, isFullSnapshotHydrated: () => published, hasPhysicalBaseline: () => published,
    hasRestoredCheckpoint: () => false, hasIncrementalRestorePatch: () => false,
    hasActiveSourcePreparation: () => active, hasPendingSourceAuthority: () => active,
    hasReusableSourceInventory: () => verified,
    async rebuildProgressively() {
      starts++;
      active = true;
      p.scheduleRebuild('metadata:changed');
      return false;
    },
    async rebuild(options) {
      assert(verified && options.retainSourceInventory);
      assert.equal(options.diagnostics.retryReason, 'source-ready');
      f.counts.full++; options.onCommitted('A.md');
      published = true;
      return true;
    },
  });
  try {
    await p.ensureInitialIndex();
    for (let i = 0; i < 81; i++) {
      p.scheduleRebuild('metadata:changed');
      p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
      await f.interval(); await f.advance(1200);
    }
    assert.equal(starts, 1, 'No competing progressive writer during the pending source pass');
    assert.equal(f.counts.full, 0);
    assert.equal(f.pendingTimers(), 0, 'No retry polling');
    active = false; verified = true;
    p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
    p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
    await f.advance(0);
    assert(p.initialIndexComplete && published && !p.indexDirty);
    await f.interval(); await f.advance(120000);
    assert.equal(f.counts.full, 1);
    assert.equal(f.pendingTimers(), 0);
  } finally {f.close();}
});

test('new reusable source authority shortens an extended startup wait and admits only one atomic recovery', async () => {
  const f = fixture({reasons: ['startup:no-snapshot'], sourceBacked: false});
  const {p} = f;
  try {
    let hydrated = false, ready = false, progressive = 0;
    p.metadataStabilized = true; p.rebuildTimer = null;
    Object.assign(p.index, {
      size: 0, isFullSnapshotHydrated: () => hydrated, hasPhysicalBaseline: () => hydrated,
      hasRestoredCheckpoint: () => false, hasIncrementalRestorePatch: () => false,
      hasReusableSourceInventory: () => ready,
      rebuildProgressively: async () => {progressive++;p.scheduleRebuild('metadata:changed');return false;},
      rebuild: async ({diagnostics}) => {
        assert.equal(diagnostics.retryReason,'source-ready');
        assert.equal(diagnostics.retryQuietMs,1100);
        f.counts.full++;hydrated=true;return true;
      },
    });
    await p.ensureInitialIndex();await f.advance(1100);await f.advance(2200);
    assert.equal(progressive,3);
    ready=true;
    p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
    p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
    await f.advance(1100);
    assert.equal(f.counts.full,1);assert(p.initialIndexComplete);
    await f.advance(8800);assert.equal(f.counts.full,1);
  } finally {f.close();}
});

test('an exact topology change can wake interrupted startup without a synthetic graph revision', async () => {
  const f = fixture({reasons: ['startup:partial-restore-incomplete'], sourceBacked: false});
  const {p} = f;
  try {
    let hydrated = false, topology = 1, attempts = 0;
    p.metadataStabilized = true; p.rebuildTimer = null;
    Object.assign(p.index, {
      isFullSnapshotHydrated: () => hydrated,
      hasPhysicalBaseline: () => hydrated,
      hasRestoredCheckpoint: () => false,
      hasIncrementalRestorePatch: () => false,
      hasReusableSourceInventory: () => true,
      getHostStructuralRevision: () => topology,
      rebuild: async () => {attempts++; hydrated = attempts > 1; return hydrated;},
    });
    await p.ensureInitialIndex();
    assert.equal(attempts,1);
    const revision = p.indexDirtyRevision;
    p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
    await f.advance(2000);
    assert.equal(attempts,1,'An unchanged source notification does not repeat the build');
    topology++;
    p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
    await f.advance(0);
    assert.equal(attempts,2,'A new exact move or delete can wake recovery');
    assert.equal(p.indexDirtyRevision,revision);
    assert.equal(p.initialIndexComplete,true);
  } finally {f.close();}
});

for (const newerInput of [false, true]) test(`an incomplete warm full build waits for source recovery (new edit: ${newerInput})`, async () => {
  const f = fixture({complete: true, sourceBacked: false, reasons: ['vault:delete'], published: false});
  try {
    const p = f.p;
    let sourceActive = false, sourceReady = false;
    p.rebuildTimer = null;
    p.index.hasActiveSourcePreparation = () => sourceActive;
    p.index.hasReusableSourceInventory = () => sourceReady && !sourceActive;
    await p.performRebuild(false, false, 'view-visible', false);
    assert.equal(f.counts.full, 1);
    assert.equal(p.rebuildTimer, null, 'An incomplete build cannot arm its own retry on unchanged inputs');
    assert(p.indexDirty, 'Keep the remaining structural work owed');
    await f.interval();
    assert.equal(f.counts.full, 1, 'Periodic checks cannot repeat identical full recovery');
    sourceActive = true;
    if (newerInput) p.indexDirtyRevision++;
    await p.performRebuild(false, false, 'coalesced-backlog', false);
    assert.equal(f.counts.full, 1, 'Let the source owner finish despite another observed edit');
    sourceActive = false;
    sourceReady = true;
    p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
    assert.equal(p.rebuildTimer, 2, 'Source recovery wakes the deferred build even without the periodic interval');
    p.rebuildTimer = null;
    await f.interval();
    await f.interval();
    assert.equal(f.counts.full, 2, 'Retry exactly once with the newly settled inputs');
    await p.performRebuild(true, true, 'direct', false);
    assert.equal(f.counts.full, 3, 'Explicit recovery remains available');
  } finally { f.close(); }
});

for (const changed of ['topology', 'policy']) test('warm recovery admits each new ' + changed + ' revision exactly once',
  /** A native move or ontology save can invalidate a writer without a Markdown notification. */
  async () => {
    const f = fixture({complete: true, sourceBacked: false, reasons: ['vault:delete']});
    const {p} = f, revision = p.indexDirtyRevision, inputs = {topology: 0, policy: 0};
    try {
      p.rebuildTimer = null;
      p.index.getHostStructuralRevision = () => inputs.topology;
      p.index.getSemanticPolicyRevision = () => inputs.policy;
      p.index.rebuild = /** Cancel the first writer with a new input and the second on stable inputs. */ async () => {
        f.counts.full++;
        if (f.counts.full === 1) inputs[changed]++;
        return f.counts.full === 3;
      };
      await p.performRebuild(false, false, 'view-visible', false);
      assert.equal(f.pendingTimers(), 1, 'The change during compilation permits a quiet retry');
      await f.advance(1099);
      assert.equal(f.counts.full, 1);
      await f.advance(1);
      assert.equal(f.counts.full, 2);
      assert.equal(f.pendingTimers(), 0, 'Identical inputs cannot schedule another attempt');
      await f.interval();
      assert.equal(f.counts.full, 2, 'The periodic check respects the same hold');
      inputs[changed]++;
      await f.interval();
      assert.equal(f.counts.full, 3, 'A change after the failure admits the next attempt');
      assert.equal(p.indexDirtyRevision, revision, 'No synthetic dirty revision was needed');
      assert(!p.indexDirty);
    } finally { f.close(); }
  });

test('a complete warm graph retains strict full-build guards even before initial readiness', async () => {
  const f = fixture({sourceBacked: false, reasons: ['vault:delete']});
  const {p} = f;
  try {
    p.index.hasReusableSourceInventory = () => true;
    p.index.rebuild = async options => {
      assert.equal(options.retainSourceInventory,true);
      assert.equal(options.startupChanges,undefined,'An existing full graph keeps its original source checks');
      f.counts.full++;return false;
    };
    await p.performRebuild(false,false,'startup:initial-index',true);
    await p.performRebuild(false,false,'startup:initial-index',true);
    assert.equal(f.counts.full,1,'Incomplete warm publication cannot repeat on unchanged inputs');
  } finally {f.close();}
});

test('a published warm graph stays updating while required source validation is queued', () => {
  const f = fixture({complete: true, sourceBacked: false, reasons: [], published: true});
  try {
    const p = f.p;
    let pendingSources = true;
    p.rebuildTimer = null;
    p.indexDirty = false;
    Object.assign(p.index, {
      hasPendingSemanticPreparation: () => false, hasPendingSearchVocabulary: () => false,
      hasPendingSourceAuthority: () => pendingSources, isCheckpointSaving: () => false, indexedMarkdownFileCount: () => 1,
    });
    assert.equal(p.computeIndexStatusFacts(1, false).phase, 'updating');
    pendingSources = false;
    assert.equal(p.computeIndexStatusFacts(1, false).phase, 'ready');
  } finally { f.close(); }
});

test('a drained coalesced file backlog acknowledges current graph coverage without another patch or build',async()=>{
 const f=fixture({complete:true,sourceBacked:false,reasons:['metadata:changed','coalesced-backlog'],dirty:[]});
 try{let acknowledged=0;f.p.index.acknowledgeHostPresentation=()=>acknowledged++;
  await f.p.performRebuild(false,false,'coalesced-backlog',false);
  assert.equal(acknowledged,1,'Completed per-file receipts must close the later coordinator epoch');
  assert.equal(f.p.indexDirty,false);assert.equal(f.p.indexBacklogReasons.size,0);
  assert.deepEqual(f.counts,{full:0,local:0},'No semantic replay or full writer is admitted');
 }finally{f.close()}
});

/** Deliver native-shaped events through the unmodified registered production callbacks. */
function eventFixture(options = {}) {
  const f = fixture({...options, published: true}), {p} = f;
  f.counts.dematerialized = 0;
  const vaultListeners = new Map(), metadataListeners = new Map(), files = new Map();
  const file = new HostFile('A.md'); files.set(file.path, file);
  p.app.vault = {
    /** Event registration captures production callbacks without emulating their implementation. */
    on(name, callback) { vaultListeners.set(name, callback); return callback; },
    /** Physical identity disappears before the native delete notification is delivered. */
    getFileByPath(path) { return files.get(path) ?? null; },
    /** The finite vault contains only the fixture's physical files. */
    getAbstractFileByPath(path) { return files.get(path) ?? null; },
  };
  p.app.metadataCache = {
    /** Metadata callback ordering is controlled; source policy remains in production methods. */
    on(name, callback) { metadataListeners.set(name, callback); return callback; },
  };
  p.registerEvent = /** No external event subscription survives this fixture. */ () => {};
  p.managedMetadataWrites = new Map(); p.managedCreatedPaths = new Map(); p.renameMetadataSuppressions = new Map();
  p.managedCreatedFiles = new WeakSet(); p.deletedMarkdownFiles = new WeakSet();
  p.adjustCachedMarkdownFileCount = /** Cached count presentation is outside rebuild admission. */ () => {};
  p.index.canApplyLocalPhysicalCreate = /** Unproven fixture topology retains the conservative admission path. */ () => false;
  p.index.invalidateHostStructure = /** Retain admission independently of graph storage or structural algorithms. */ () => {};
  p.index.dematerializeFile = /** Observe delegation to semantic deletion without duplicating that algorithm. */ () => { f.counts.dematerialized++; };
  p.index.insertCreatedFile = /** Successful full publication keeps a genuinely dirty native endpoint available. */ () => {};
  p.index.updateHostFileAvailability = /** A native create can publish availability without granting graph authority. */ () => {};
  p.index.refreshVisiblePresentation = /** Optional visible presentation grants no completion authority. */ async () => {};
  p.index.refreshVisibleHostMetadataPreviews = /** No preview is requested by this owner-only fixture. */ () => false;
  p.registerReactiveIndexListeners();
  return {...f,
    managedCreate(path, extension = 'md') {
      const created = new HostFile(path); created.extension = extension;
      p.managedCreatedPaths.set(path, Date.now() + 4000);
      files.set(path, created);
      vaultListeners.get('create')(created);
      return p.rememberManagedCreatedFile(created);
    },
    /** Keep a genuine dirty Markdown owner for the dirty-path negative control. */
    changed() { metadataListeners.get('changed')(file); },
    managedChanged() {
      p.managedMetadataWrites.set(file.path, Date.now() + 15000);
      file.stat.mtime++;
      metadataListeners.get('changed')(file);
    },
    /** A late notification for a different file which no longer exists in the vault. */
    staleChanged() { metadataListeners.get('changed')(new HostFile('Removed.md')); },
    /** A created source is owed until its native deletion retires that exact dirty path. */
    created() { vaultListeners.get('create')(file); },
    /** Delete through Vault's real callback after a preceding metadata notification. */
    deleted() { files.delete(file.path); vaultListeners.get('delete')(file); },
    /** Startup has no complete physical graph, so a new folder remains structural work. */
    folderCreated() { vaultListeners.get('create')(new HostFolder('New folder')); },
    /** A root-only rename while the initial compiler owns the graph cannot use the live rename path. */
    folderRenamed(from, to) { vaultListeners.get('rename')(new HostFolder(to), from); },
  };
}

for (const timing of ['during binding', 'after interruption']) {
  test('a managed relationship save ' + timing + ' wakes the interrupted startup writer once', async () => {
    const f = eventFixture(), {p} = f;
    let attempts = 0, hydrated = false;
    p.metadataStabilized = true;
    p.rebuildTimer = null;
    Object.assign(p.index, {
      hasPhysicalBaseline: () => true,
      isFullSnapshotHydrated: () => hydrated,
      hasSourceBackedStartup: () => !hydrated,
      hasReusableSourceInventory: () => true,
      isBuilding: () => false,
      adoptStartupSources: async () => true,
      rebuild: async options => {
        if (++attempts === 1) {
          if (timing === 'during binding') {
            f.managedChanged();
            assert.deepEqual([...options.startupChanges.owners.keys()], ['A.md']);
          }
          return false;
        }
        options.onCommitted('A.md');
        hydrated = true;
        return true;
      },
    });
    try {
      await p.ensureInitialIndex();
      assert.equal(attempts, 1);
      assert.equal(p.initialIndexComplete, false);
      if (timing === 'after interruption') f.managedChanged();
      await f.advance(1099);
      assert.equal(attempts, 1, 'The same startup owner waits through the quiet window');
      await f.advance(1);
      assert.equal(attempts, 2);
      assert.equal(p.initialIndexComplete, true);
      assert.equal(p.indexDirty, false);
      f.managedChanged();
      await f.advance(4000);
      assert.equal(attempts, 2, 'Settled managed writes still use exact pair publication');
      assert.equal(p.indexDirty, false);
    } finally {f.close();}
  });
}

test('a late native binding rejection earns one retry without another metadata notification', async () => {
  const f = eventFixture(), {p} = f;
  const attempts = [];
  p.metadataStabilized = true;
  p.rebuildTimer = null;
  Object.assign(p.index, {
    hasPhysicalBaseline: () => true,
    isFullSnapshotHydrated: () => false,
    hasSourceBackedStartup: () => true,
    hasReusableSourceInventory: () => true,
    isBuilding: () => false,
    adoptStartupSources: async () => true,
    rebuild: async options => {
      attempts.push(options.diagnostics.retryReason);
      options.onNativeBindingRejected();
      return false;
    },
  });
  try {
    await p.ensureInitialIndex();
    assert.deepEqual(attempts, [undefined]);
    await f.advance(1099);
    assert.deepEqual(attempts, [undefined]);
    await f.advance(1);
    assert.deepEqual(attempts, [undefined, 'native-binding-rejected']);
    await f.advance(8800);
    await f.interval();
    assert.equal(f.pendingTimers(), 0, 'Unchanged input cannot sustain a retry loop');
    assert.equal(attempts.length, 2);
  } finally {f.close();}
});

/** Existing Markdown files arrive as native creates before the stale snapshot is classified.
 * The repair receipt covers that startup inventory, never newer changes to the same path. */
function repairFixture() {
  const f = eventFixture({reasons: ['startup:stale-snapshot', 'vault:create', 'vault:create-markdown',
    'interval', 'metadata:changed'], dirty: ['A.md']});
  const {p} = f;
  p.metadataStabilized = true;
  p.rebuildTimer = null;
  p.preRestoreInventoryCreatePaths = new Set(['A.md']);
  p.preRestoreUncoveredChanges = true;
  p.index.hasIncrementalRestorePatch = () => true;
  p.index.getRestoreInventorySourceRevision = () => 0;
  p.index.isBuilding = () => false;
  p.index.patchMarkdownPaths = async (paths, options) => {
    f.counts.local++;
    assert.deepEqual(paths, ['A.md']);
    options.onCommitted('A.md');
    return {outcome: 'patched', count: 1};
  };
  return f;
}

for (const timing of ['after-release', 'during-release', 'revoked', 'second-move', 'resolver-change', 'unload']) {
  test('stale full hydration keeps startup ownership after a retired repair: ' + timing, async () => {
    const f = repairFixture(), {p} = f, index = p.index;
    let plan = true, ready = false, published = false, repairCalls = 0, topology = 1, signal = 0, maintenance = 0;
    const wake = () => {
      const current = ++signal;
      p.resumeInitialSourceIndex(index, 'verified-' + current, () => ready && signal === current);
      p.resumeAutomaticRebuildAfterSourceRecovery(index);
    };
    Object.assign(index, {
      hasIncrementalRestorePatch: () => plan, hasSourceBackedStartup: () => !published,
      getHostStructuralRevision: () => topology, canApplyLocalPhysicalCreate: () => published,
      getSourceMaintenanceRevision: () => maintenance,
      hasActiveSourcePreparation: () => !ready, hasPendingSourceAuthority: () => !ready,
      hasReusableSourceInventory: () => ready,
      async reconcileRestoredSnapshot() {
        repairCalls++;
        p.scheduleRebuild('vault:rename-folder');
        plan = false;
        return {reconciled: false, patched: 0, retired: true};
      },
      async adoptStartupSources() {
        if (timing === 'during-release' && !ready) {ready = true; wake(); return false;}
        return ready;
      },
      async rebuild(options) {
        f.counts.full++;
        assert(ready, 'An automatic writer must not pause outstanding source verification');
        assert(options.retainSourceInventory && options.startupChanges, 'Use the startup writer with current sources');
        if (timing === 'second-move' && f.counts.full === 1) {
          topology++; p.scheduleRebuild('vault:rename-folder'); return false;
        }
        if (timing === 'resolver-change' && f.counts.full === 1) {
          ready = false; maintenance++; return false;
        }
        options.onCommitted('A.md');
        published = true;
        return true;
      },
    });
    try {
      await p.ensureInitialIndex();
      if (timing !== 'during-release') {
        assert(!p.initialIndexComplete && p.indexDirty);
        for (let n = 0; n < 3; n++) {await f.interval(); await p.ensureInitialIndex();}
        await f.advance(120000);
        assert.equal(f.counts.full, 0, 'Periodic and visibility catch-up cannot borrow the compiler');
        if (timing === 'unload') p.unloading = true;
        ready = true; wake(); wake();
        if (timing === 'revoked') {
          ready = false; await p.initialSourceRecoveryTask; await f.advance(2200);
          assert.equal(f.counts.full, 0, 'A stale signal cannot certify changed inputs');
          ready = true; wake();
        }
      }
      await p.initialSourceRecoveryTask;
      if (timing === 'second-move') {
        await f.advance(1099);
        assert.equal(f.counts.full, 1, 'A new move needs its own quiet window');
        await f.advance(1);
      }
      if (timing === 'resolver-change') {
        assert(!p.initialIndexComplete && f.counts.full === 1);
        const revision = p.indexDirtyRevision;
        await f.advance(2000);
        assert.equal(f.counts.full, 1, 'No builder while resolver authority is pending');
        ready = true; wake();
        await p.initialSourceRecoveryTask;
        await f.advance(0);
        assert.equal(p.indexDirtyRevision, revision, 'A resolver-only change creates no synthetic edit');
      }
      assert.equal(repairCalls, 1);
      if (timing === 'unload') {
        assert(!p.initialIndexComplete && !published);
        assert.equal(f.counts.full, 0);
      } else {
        assert(p.initialIndexComplete && published && !p.indexDirty, 'Source completion alone finishes startup');
        const receipt = p.initialIndexRepairDiagnostics();
        assert.equal(receipt.builds, f.counts.full);
        assert.equal(receipt.firstBuildMs - receipt.firstSignalMs, timing === 'revoked' ? 2200 : 0,
          'Only a revoked signal waits for the next current proof. No periodic tick is needed');
        assert.equal(receipt.resumes, timing === 'resolver-change' ? 2 : 1, 'Coalesce multiple ready signals and ignore revoked ones');
        await f.interval(); await f.advance(120000);
        assert.equal(f.counts.full, ['second-move', 'resolver-change'].includes(timing) ? 2 : 1);
      }
      assert.equal(f.pendingTimers(), 0);
    } finally {f.close();}
  });
}

for (const event of ['none', 'edit-before-proof', 'edit-after-proof', 'folder-before-repair', 'folder', 'unknown']) {
  test('a successful repair retires a prior unsuccessful startup request and preserves ' + event, async () => {
    const f = repairFixture(), {p} = f;
    try {
      p.index.rebuild = async () => {f.counts.full++; return false;};
      await p.performRebuild(false, false, 'startup:initial-index', true);
      assert(p.indexBacklogReasons.has('startup:initial-index'));
      assert.equal(f.counts.full, 1);
      if (event === 'folder-before-repair') f.folderCreated();
      p.index.reconcileRestoredSnapshot = async () => {
        if (event === 'edit-before-proof') f.changed();
        const coveredSourceRevision = p.indexDirtyRevision;
        if (event === 'edit-after-proof') f.changed();
        if (event === 'folder') f.folderCreated();
        if (event === 'unknown') p.scheduleRebuild('startup:unknown-prerequisite');
        return {reconciled: true, patched: 2, coveredSourceRevision};
      };
      await p.ensureInitialIndex();
      assert.equal(p.initialIndexComplete, true);
      assert(!p.indexBacklogReasons.has('startup:initial-index'));
      assert(!p.indexBacklogReasons.has('startup:stale-snapshot'));
      assert.equal(p.indexBacklogReasons.has('vault:create'), event.startsWith('folder'));
      assert.equal(p.indexDirty, event !== 'none');
      assert.deepEqual([...p.dirtyMarkdownPaths], event.startsWith('edit-') ? ['A.md'] : []);
      await p.performRebuild(false, false, 'view-visible', false);
      const structural = event.startsWith('folder') || event === 'unknown';
      assert.equal(f.counts.full, structural ? 2 : 1, 'Only independent structural work gets another full build');
      assert.equal(f.counts.local, Number(event.startsWith('edit-')));
      if (!structural) assert.equal(p.indexDirty, false);
    } finally {f.close();}
  });
}

for (const prerequisite of ['busy', 'released-before-return', 'source-pending', 'unavailable', 'unloaded']) {
  test('an intact startup repair defers a competing writer for ' + prerequisite, async () => {
    const f = repairFixture(), {p} = f;
    let attempts = 0, busy = prerequisite === 'busy', joined;
    const priorRevision = p.indexDirtyRevision;
    p.index.isBuilding = () => busy;
    p.index.reconcileRestoredSnapshot = async () => {
      attempts++;
      if (attempts === 1) {
        // A synchronous progress callback can request automatic maintenance before the first
        // awaited repair step. It must join the initial owner rather than creating a second writer.
        joined = f.interval();
        const deferred = busy || prerequisite === 'released-before-return' ? 'busy' : 'source-pending';
        return {reconciled: false, patched: 0, deferred};
      }
      if (prerequisite === 'unavailable') return {reconciled: false, patched: 0, deferred: 'source-pending'};
      return {reconciled: true, patched: 2, coveredSourceRevision: p.indexDirtyRevision};
    };
    try {
      await p.ensureInitialIndex(); await joined;
      assert.equal(attempts, 1);
      assert.equal(f.counts.full, 0);
      assert.equal(p.initialIndexComplete, false);
      assert(p.indexDirty);
      await f.interval();
      assert.equal(attempts, 1, 'Interval cannot bypass a deferred owner');
      assert.equal(f.counts.full, 0);
      if (busy) {
        await f.advance(5000);
        assert.equal(attempts, 1, 'A busy graph writer is never polled');
        busy = false;
        p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
        p.resumeAutomaticRebuildAfterSourceRecovery(p.index);
      }
      if (prerequisite === 'unloaded') p.unloading = true;
      await f.advance(1100);
      await f.advance(6000);
      assert.equal(attempts, prerequisite === 'unloaded' ? 1 : 2);
      assert.equal(f.counts.full, Number(prerequisite === 'unavailable'), 'Only a repeated stable failure falls back');
      assert.equal(p.indexDirtyRevision, priorRevision, 'No synthetic source event');
      if (!['unloaded','unavailable'].includes(prerequisite)) {
        assert(p.initialIndexComplete);
        assert(!p.indexDirty);
      }
    } finally {f.close();}
  });
}

/** Register the actual edit, visible and catch-up timers with an independently controlled patch receipt. */
function visibleEventFixture() {
  const f = eventFixture({complete: true, sourceBacked: false, reasons: []}), {p} = f;
  p.visibleMetadataPaths = new Set(); p.visibleMetadataTimer = null; p.supportEvents = {record() {}};
  p.indexDirty = false; p.rebuildTimer = null;
  const counts = {visible: 0, acknowledgements: 0, bookmarks: 0};
  Object.assign(p.index, {
    hasPendingSemanticPreparation: () => false, hasPendingSearchVocabulary: () => false,
    isCheckpointSaving: () => false, indexedMarkdownFileCount: () => 1,
    refreshVisibleHostMetadataPreviews: () => true,
    refreshVisibleMarkdownPath: async (path, commit) => { counts.visible++; commit(path); return true; },
    acknowledgeHostPresentation: () => counts.acknowledgements++,
  });
  p.refreshBookmarkedEntryPoints = async () => counts.bookmarks++;
  return {...f, observed: counts, phase: () => p.computeIndexStatusFacts(1, false).phase};
}

for (const size of [1024, 1024 * 1024]) test(`visible saves at two-second intervals settle with their publication (${size} bytes)`, async () => {
  const f = visibleEventFixture(), {p} = f;
  try {
    p.app.vault.getFileByPath('A.md').stat.size = size;
    const samples = [], transitions = [];
    p.notifyIndexStatus = () => {
      const phase = f.phase();
      if (transitions.at(-1) !== phase) transitions.push(phase);
    };
    for (let save = 0; save < 4; save++) {
      f.changed(); assert.equal(f.phase(), 'updating');
      await f.advance(120); samples.push(f.phase());
      await f.advance(1880); samples.push(f.phase());
    }
    assert.deepEqual(samples, Array(8).fill('ready'), 'An already published edit must not wait for the background quiet window');
    await f.advance(3000);
    assert.deepEqual(transitions, Array(4).fill(['updating', 'ready']).flat(), 'One status settlement per publication');
    assert.deepEqual(f.observed, {visible: 4, acknowledgements: 4, bookmarks: 4});
    assert.equal(p.rebuildTimer, null); assert.equal(p.indexBacklogReasons.size, 0);
    assert.equal(f.counts.full + f.counts.local, 0);
  } finally { f.close(); }
});

for (const blocker of ['later save', 'structural change', 'other path', 'cancelled', 'unpublished', 'paused',
  'partial snapshot', 'on-demand', 'replaced index']) {
  test(`a visible patch cannot retire independent work after ${blocker}`, async () => {
    const f = visibleEventFixture(), {p} = f;
    try {
      if (blocker === 'other path') p.dirtyMarkdownPaths.add('Elsewhere.md');
      if (blocker === 'structural change') p.scheduleRebuild('vault:create');
      p.index.refreshVisibleMarkdownPath = async (path, commit) => {
        if (blocker !== 'unpublished') commit(path);
        if (blocker === 'later save') f.changed();
        if (blocker === 'paused') p.isBackgroundIndexingPaused = () => true;
        if (blocker === 'partial snapshot') p.index.isFullSnapshotHydrated = () => false;
        if (blocker === 'on-demand') p.index.isOnDemandMode = () => true;
        if (blocker === 'replaced index') p.index = {...p.index};
        return blocker !== 'cancelled';
      };
      f.changed(); await f.advance(120);
      assert.equal(f.phase(), 'updating'); assert.equal(f.observed.acknowledgements, 0);
      assert.equal(p.indexDirty, true); assert.notEqual(p.rebuildTimer, null);
      if (blocker === 'later save' || blocker === 'unpublished') assert(p.dirtyMarkdownPaths.has('A.md'));
      if (blocker === 'other path') assert(p.dirtyMarkdownPaths.has('Elsewhere.md'));
      if (blocker === 'structural change') assert(p.indexBacklogReasons.has('vault:create'));
    } finally { f.close(); }
  });
}

test('a settled visible edit never certifies queued source validation', async () => {
  const f = visibleEventFixture(), {p} = f;
  try {
    p.index.hasPendingSourceAuthority = () => true;
    f.changed(); await f.advance(120);
    assert.equal(f.phase(), 'updating'); assert.equal(f.observed.acknowledgements, 1);
    p.index.hasPendingSourceAuthority = () => false;
    assert.equal(f.phase(), 'ready');
  } finally { f.close(); }
});

test('a late deleted-file notification cannot drop the coordinator acknowledgement of a visible commit',async()=>{
  const f=eventFixture({complete:true,sourceBacked:false,reasons:['metadata:changed'],dirty:['A.md']});
  const {p}=f;let acknowledgements=0,bookmarks=0;
  try{
    p.visibleMetadataPaths=new Set();p.visibleMetadataTimer=null;p.supportEvents={record(){}};
    p.index.refreshVisibleMarkdownPath=async(path,commit)=>{commit(path);return false;};
    p.index.acknowledgeHostPresentation=()=>acknowledgements++;
    p.refreshBookmarkedEntryPoints=async()=>bookmarks++;
    p.scheduleVisibleMetadataRefresh('A.md');await f.advance(500);
    assert.equal(p.dirtyMarkdownPaths.size,0);
    f.staleChanged();assert.equal(p.indexDirty,true,'The final acknowledgement is still owed');
    await p.performRebuild(false,false,'coalesced-backlog',false);
    assert.equal(acknowledgements,1);assert.equal(bookmarks,1);assert.equal(p.indexDirty,false);
    assert.equal(f.counts.full,0);assert.equal(f.counts.local,0);
  }finally{f.close();}
});

for (const structuralChange of [false, true]) test(`two managed Markdown creates during a patch preserve the right catch-up scope (structural change: ${structuralChange})`, async () => {
  const f = eventFixture({complete: true, sourceBacked: false, reasons: ['metadata:changed'], dirty: ['A.md']});
  const {p} = f, batches = [];
  let enter, release;
  const entered = new Promise(done => {enter = done;}), held = new Promise(done => {release = done;});
  let flight;
  try {
    p.index.patchMarkdownPaths = async (paths, options) => {
      batches.push(paths);
      if (batches.length === 1) {enter(); await held;}
      for (const path of paths) options.onCommitted(path);
      return {outcome: 'patched', count: paths.length};
    };
    flight = p.performRebuild(false, false, 'metadata:changed', false);
    await entered;
    f.managedCreate('B.md'); f.managedCreate('C.excalidraw.md');
    if (structuralChange) {
      p.index.hasPhysicalBaseline = () => false;
      f.folderCreated();
      p.index.hasPhysicalBaseline = () => true;
    }
    release(); await flight;
    assert.deepEqual([...p.dirtyMarkdownPaths], ['B.md', 'C.excalidraw.md'], 'Managed create events retain exact paths even before native metadata arrives');
    await p.performRebuild(false, false, 'coalesced-backlog', false);
    assert.deepEqual(batches, structuralChange ? [['A.md']] : [['A.md'], ['B.md', 'C.excalidraw.md']]);
    assert.equal(f.counts.full, Number(structuralChange), 'A native structural reason still owns escalation');
    assert.equal(p.indexDirty, false);
  } finally {release(); await flight; f.close();}
});

test('a managed non-Markdown creation during a patch retains the structural fallback', async () => {
  const f = eventFixture({complete: true, sourceBacked: false, reasons: ['metadata:changed'], dirty: ['A.md']});
  try {
    f.p.index.patchMarkdownPaths = async (paths, options) => {
      await Promise.resolve();
      f.managedCreate('Drawing.excalidraw', 'excalidraw');
      for (const path of paths) options.onCommitted(path);
      return {outcome: 'patched', count: paths.length};
    };
    await f.p.performRebuild(false, false, 'metadata:changed', false);
    assert.deepEqual([...f.p.dirtyMarkdownPaths], []);
    await f.p.performRebuild(false, false, 'coalesced-backlog', false);
    assert.equal(f.counts.full, 1);
  } finally {f.close();}
});

test('mixed startup and covered metadata backlog cannot compete with source adoption', /** A removed dirty source leaves no Markdown patch for a competing builder to consume. */ async () => {
  const f = eventFixture();
  try {
    f.changed(); f.deleted();
    assert.equal(f.p.dirtyMarkdownPaths.size, 0);
    assert.equal(f.counts.dematerialized, 1, 'The actual delete callback has delegated endpoint removal');
    assert.deepEqual([...f.p.indexBacklogReasons], ['startup:stale-snapshot', 'metadata:changed']);
    await f.interval();
    assert.equal(f.counts.full, 0, 'Covered metadata bookkeeping must not bypass the existing source-adoption owner');
    assert.equal(f.p.initialIndexComplete, false, 'Suppression cannot fabricate initial completion');
    assert.equal(f.p.initialIndexTask, f.initial, 'No inactive initial task is fabricated');
  } finally { f.close(); }
});

test('covered patch-only metadata deletion remains a zero-path no-op', /** Without startup reasons the existing delete callback already retires the covered backlog. */ async () => {
  const f = eventFixture({reasons: []});
  try {
    f.changed(); f.deleted(); await f.interval();
    assert.equal(f.counts.full, 0); assert.equal(f.p.indexDirty, false);
    assert.equal(f.p.indexBacklogReasons.size, 0); assert.equal(f.p.dirtyMarkdownPaths.size, 0);
  } finally { f.close(); }
});

for (const reason of ['startup:no-snapshot', 'startup:partial-restore-incomplete', 'startup:post-initial-backlog']) {
  test(`covered native create/delete preserves ${reason} ownership`, /** Only the zero-path bookkeeping is suppressed; no pending source adoption is declared complete. */ async () => {
    const f = eventFixture({reasons: [reason]});
    try {
      f.created(); f.deleted(); await f.interval();
      assert.equal(f.counts.full, 0); assert.equal(f.p.dirtyMarkdownPaths.size, 0);
      assert.equal(f.p.indexDirty, true); assert.equal(f.p.initialIndexComplete, false);
      assert.deepEqual([...f.p.indexBacklogReasons], [reason, 'vault:create-markdown']);
    } finally { f.close(); }
  });
}

for (const reason of ['startup:unknown-prerequisite', 'vault:create', 'vault:rename-folder']) {
  test(`zero-path ${reason} remains outside covered startup suppression`, /** New startup labels and genuine structural reasons need positive admission evidence, not a prefix exemption. */ async () => {
    const f = eventFixture({reasons: ['startup:stale-snapshot', reason]});
    try {
      f.changed(); f.deleted(); await f.interval();
      assert.equal(f.counts.full, 1, 'An unqualified reason cannot be consumed as covered bookkeeping');
    } finally { f.close(); }
  });
}

for (const reason of ['coalesced-backlog', 'interval', 'view-visible', 'view-open']) {
  test(`covered mixed backlog retains source ownership with ${reason} bookkeeping`, /** Earlier automatic calls can leave their scheduling label without adding a dirty source. */ async () => {
    const f = eventFixture({reasons: ['startup:stale-snapshot', reason]});
    try {
      f.changed(); f.deleted(); await f.interval();
      assert.equal(f.counts.full, 0); assert.equal(f.p.indexDirty, true);
      assert.equal(f.p.initialIndexComplete, false); assert.equal(f.p.initialIndexTask, f.initial);
      assert.deepEqual([...f.p.indexBacklogReasons], ['startup:stale-snapshot', reason, 'metadata:changed']);
    } finally { f.close(); }
  });
}

for (const event of ['covered', 'pre-restore', 'edit-during', 'edit-after', 'rename', 'failed', 'partial',
  'no-inventory', 'pending-structure', 'other-reason', 'delete', 'newer-delete']) {
  test('source adoption retains only uncovered folder changes: ' + event,
    /** Deliver native observations before and after the writer captures the exact folder tree. */ async () => {
      const f = eventFixture(), { p } = f;
      let topology = 0, published = false, release, enter;
      const ready = new Promise(/** The compiler has acquired the first structural epoch. */ done => enter = done);
      const hold = new Promise(/** A newer event must remain pending when this publication returns. */ done => release = done);
      p.rebuildTimer = null;
      Object.assign(p.index, {
        /** Deliver the original move, without an already applied local delta. */
        hasAppliedNativeFolderMove: () => false,
        /** Only native topology notifications advance this revision. */
        invalidateHostStructure: () => topology++,
        getHostStructuralRevision: () => topology,
        getRestoreInventorySourceRevision: () => 0,
        hasPendingStructuralMaintenance: () => event === 'pending-structure',
        /** A successful complete compiler retires source startup and certifies the current tree. */
        hasSourceBackedStartup: () => !published,
        isFullSnapshotHydrated: () => published,
        canApplyLocalPhysicalCreate: () => published && event !== 'no-inventory',
        adoptStartupSources: async () => true,
        /** Return the older receipt even if another event arrived after its graph was prepared. */
        async rebuild() {
          f.counts.full++;
          enter();
          await hold;
          published = event !== 'failed' && event !== 'partial';
          return event !== 'failed';
        },
      });
      const deletion = event === 'delete' || event === 'newer-delete';
      const reason = deletion ? 'vault:delete' : event === 'pre-restore' ? 'vault:rename' : 'vault:rename-folder';
      if (event === 'pre-restore' || deletion) {
        p.preRestoreReasons.set(reason, 1);
        p.classifyPreRestoreChanges(false);
      } else f.folderRenamed('Before', 'After');
      if (event === 'other-reason') p.scheduleRebuild('vault:rename-folder-failed');
      const flight = p.adoptInitialSourceIndex();
      try {
        await ready;
        assert(p.indexBacklogReasons.has(reason), 'The first structural change remains owed during compilation');
        if (event === 'rename') f.folderRenamed('After', 'Later');
        if (event === 'newer-delete') { p.index.invalidateHostStructure(); p.scheduleRebuild('vault:delete'); }
        if (event === 'edit-during') f.changed();
        release();
        await flight;
        const covered = ['covered', 'pre-restore', 'delete', 'edit-during', 'edit-after', 'other-reason'].includes(event);
        assert.equal(p.indexBacklogReasons.has(reason), !covered, 'Only the certified topology can retire its events');
        assert.equal(p.indexDirty, !covered || event === 'edit-during' || event === 'other-reason');
        if (event === 'other-reason') assert(p.indexBacklogReasons.has('vault:rename-folder-failed'), 'Independent failures keep their own recovery');
        if (event === 'edit-after') f.changed();
        if (event === 'edit-during' || event === 'edit-after') {
          assert.deepEqual([...p.dirtyMarkdownPaths], ['A.md']);
          let patches = 0;
          p.index.patchMarkdownPaths = /** The old rename cannot force this edit into a new compiler. */ async (paths, options) => {
            assert.deepEqual(paths, ['A.md']);
            patches++;
            options.onCommitted('A.md');
            return {outcome: 'patched', count: 1};
          };
          await f.advance(5000);
          assert.equal(patches, 1);
          assert(!p.indexDirty);
        }
        assert.equal(f.counts.full, 1);
      } finally { release(); await flight; f.close(); }
    });
}

test('view catch-up during source-backed restart does not leave a second full build', async () => {
  const f = fixture({reasons:['startup:partial-restore-incomplete','vault:create','metadata:changed'], dirty:['A.md']});
  const {p} = f;
  try {
    let sourcePending = true, sourceBacked = true, hydrated = false, builds = 0;
    p.initialIndexTask = null; p.rebuildTimer = null; p.pendingCreateRevision = p.indexDirtyRevision;
    Object.assign(p.index, {
      hasSourceBackedStartup: () => sourceBacked,
      hasPendingSourceAuthority: () => sourcePending,
      hasReusableSourceInventory: () => !sourcePending,
      isFullSnapshotHydrated: () => hydrated,
      adoptStartupSources: async () => !sourcePending,
      rebuild: async options => {
        builds++;
        if (sourcePending) return false;
        options.onCommitted('A.md'); sourceBacked = false; hydrated = true; return true;
      },
    });
    await p.performRebuild(false,false,'view-visible',false);
    assert.equal(builds,0,'Visibility cannot pause source authority to start a full build');
    p.indexBacklogReasons.add('view-visible');
    sourcePending = false;
    await p.adoptInitialSourceIndex();
    await f.interval();
    assert.equal(builds,1,'Source adoption is the only full build');
    assert.equal(p.indexDirty,false);
  } finally {f.close();}
});

for (const kind of ['dirty-source', 'new-folder', 'manual']) {
  test(`actual ${kind} retains rebuild admission during source adoption`, /** Genuine changed facts and explicit user work must not disappear behind startup suppression. */ async () => {
    const f = eventFixture();
    try {
      f.changed();
      if (kind !== 'dirty-source') f.deleted();
      if (kind === 'new-folder') f.folderCreated();
      if (kind === 'manual') await f.p.rebuildIndex(true, false, 'explicit');
      else await f.interval();
      assert.equal(f.counts.full, 1, 'A real dirty path, structural event or explicit command remains owed');
    } finally { f.close(); }
  });
}

for (const reason of ['startup:stale-snapshot', 'startup:no-snapshot', 'startup:partial-restore-incomplete', 'startup:initial-index']) {
  test(`automatic ${reason} cannot compete with initial source adoption`, /** Keep startup reasons owned without clearing or falsely completing them. */ async () => {
    const f = fixture({ reasons: [reason] });
    try {
      await f.interval();
      assert.equal(f.counts.full, 0, 'An automatic startup-only backlog cannot pause/restart the source owner with a full rebuild');
      assert.equal(f.p.initialIndexComplete, false);
      assert.equal(f.p.indexDirty, true); assert.deepEqual([...f.p.indexBacklogReasons], [reason]);
      assert.equal(f.p.initialIndexTask, f.initial);
    } finally { f.close(); }
  });
}

for (const [name, options, expected] of [
  ['genuine structural change', { reasons: ['startup:stale-snapshot', 'vault:rename-folder'] }, 1],
  ['genuine dirty path', { reasons: ['startup:stale-snapshot', 'metadata:changed'], dirty: ['A.md'] }, 1],
  ['ordinary cold build', { sourceBacked: false }, 1],
  ['completed startup', { complete: true }, 1],
  ['on-demand refresh', { onDemand: true }, 0],
]) {
  test(`${name} retains its normal owner`, /** Retain validity-bearing work outside the narrow startup-only case. */ async () => {
    const f = fixture(options);
    try { await f.interval(); assert.equal(f.counts.full, expected); assert.equal(f.counts.local, options.onDemand ? 1 : 0); }
    finally { f.close(); }
  });
}

for (const [showNotice, force] of [[true, false], [false, true]]) {
  test(`explicit rebuild notice=${showNotice} force=${force} remains available`, /** User commands retain their existing rebuild semantics. */ async () => {
    const f = fixture();
    try { await f.p.rebuildIndex(showNotice, force, 'explicit'); assert.equal(f.counts.full, 1); }
    finally { f.close(); }
  });
}

test('successful automatic fallback finishes startup after the initial progressive build was cancelled', /** Preserve the incident order without storage delays or a manual second initial call. */ async () => {
  const f = fixture({sourceBacked: false, reasons: ['startup:partial-restore-incomplete']}), {p} = f;
  let hydrated = false, progressive = 0;
  p.initialIndexTask = null; p.rebuildTimer = null; p.metadataStabilized = true;
  p.index.hasPhysicalBaseline = () => hydrated;
  p.index.isFullSnapshotHydrated = () => hydrated;
  p.index.hasRestoredCheckpoint = () => false;
  p.index.hasIncrementalRestorePatch = () => false;
  p.index.hasPendingSemanticPreparation = () => false;
  p.index.hasPendingSearchVocabulary = () => false;
  p.index.indexedMarkdownFileCount = () => 1;
  p.index.rebuildProgressively = async () => { progressive++; return false; };
  p.index.rebuild = async () => { f.counts.full++; hydrated = true; return true; };
  p.scheduleRebuild = () => {};
  try {
    await p.ensureInitialIndex();
    assert.equal(progressive, 1); assert.equal(p.initialIndexComplete, false);
    assert.equal(p.initialIndexTask, null, 'Cancelled initial owner has released its task');
    p.index.hasReusableSourceInventory = () => true;
    await p.rebuildIndex(false, false, 'startup:post-initial-backlog');
    assert.equal(p.initialIndexComplete, true);
    assert.equal(p.initialSourceIndexIncomplete, false);
    assert.deepEqual(p.computeIndexStatusFacts(1, false), {upToDate: true, phase: 'ready', indexedFiles: 1, totalFiles: 1});
    await p.ensureInitialIndex();
    assert.equal(f.counts.full, 1, 'Completed fallback needs no additional full rebuild');
  } finally { f.close(); }
});

for (const boundary of ['cancelled', 'partial', 'source-backed', 'unloaded', 'replaced']) {
  test(`${boundary} fallback cannot finish initial startup`, /** Only a successful complete publication from this live index can establish completion. */ async () => {
    const f = fixture({sourceBacked: false, published: true}), {p} = f, index = p.index;
    index.rebuild = async () => {
      f.counts.full++;
      if (boundary === 'partial') index.isFullSnapshotHydrated = () => false;
      if (boundary === 'source-backed') index.hasSourceBackedStartup = () => true;
      if (boundary === 'unloaded') p.unloading = true;
      if (boundary === 'replaced') p.index = {...index};
      return boundary !== 'cancelled';
    };
    try { await p.rebuildIndex(false, false, 'fallback'); assert.equal(p.initialIndexComplete, false); }
    finally { f.close(); }
  });
}

test('a retired source adopter cannot undo a complete concurrent fallback', /** Settle the earlier adopter after the successful canonical publication. */ async () => {
  const f = fixture({published: true, reasons: ['vault:rename-folder']}), {p} = f;
  let settle;
  p.index.adoptStartupSources = () => new Promise(resolve => {settle = resolve;});
  const adoption = p.adoptInitialSourceIndex();
  p.index.rebuild = async () => {p.index.hasSourceBackedStartup = () => false; return true;};
  try {
    await p.rebuildIndex(false, false, 'fallback');
    assert.equal(p.initialIndexComplete, true);
    settle(false); await adoption;
    assert.equal(p.initialIndexComplete, true); assert.equal(p.initialSourceIndexIncomplete, false);
  } finally {settle(false); f.close();}
});

test('new edits during a successful fallback keep their dirty backlog', /** Startup completion does not acknowledge a newer source observation. */ async () => {
  const f = fixture({sourceBacked: false, published: true}), {p} = f;
  p.index.rebuild = async () => {p.indexDirtyRevision++; p.dirtyMarkdownPaths.add('A.md'); return true;};
  p.index.insertCreatedFile = () => {};
  try {
    await p.rebuildIndex(false, false, 'fallback');
    assert.equal(p.initialIndexComplete, true); assert.equal(p.indexDirty, true);
    assert.deepEqual([...p.dirtyMarkdownPaths], ['A.md']);
  } finally {f.close();}
});

for(const reason of ['metadata:changed','vault:create','vault:rename-folder'])test('active initial owner joins periodic '+reason,async()=>{
 const f=fixture({reasons:['startup:stale-snapshot',reason],dirty:['A.md'],activeInitialTask:true});
 const flight=f.interval();let ended=false;flight.finally(()=>ended=true);
 try{await new Promise(setImmediate);assert.equal(ended,false);assert.equal(f.counts.full,0);assert.deepEqual([...f.p.dirtyMarkdownPaths],['A.md']);}
 finally{f.close();await flight;}
 assert.equal(f.counts.full,0,'The retired incomplete owner cannot be replaced by the waiting interval');
});
