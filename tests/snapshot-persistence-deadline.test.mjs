/** Exercise production cache scheduling, write admission and view close with a monotonic
 * clock and controlled IndexedDB completions, including repeated supersessions during startup. */
import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';
import {readFileSync} from 'node:fs';
const modules = new Map();
/** Extract a production method from the same immutable TypeScript source for each test. */
function load(path,name,dependencies){
  if (!modules.has(path)) modules.set(path, ts.createSourceFile(path,readFileSync(new URL('../'+path,import.meta.url),'utf8'),ts.ScriptTarget.Latest,true));
  const source = modules.get(path);let found;
  function visit(node){if(ts.isMethodDeclaration(node)&&node.name.getText(source)===name)found=node;ts.forEachChild(node,visit);}visit(source);assert(found,name);
  const text=found.getText(source),async=found.modifiers?.some(modifier=>modifier.kind===ts.SyntaxKind.AsyncKeyword)?'async ':'';
  const js=ts.transpileModule('const action='+async+'function '+name+text.slice(text.indexOf('('))+';', {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
  return new Function(...Object.keys(dependencies),js+'return action;')(...Object.values(dependencies));}
/** Wall-clock changes are intentionally absent: retained scheduling deadlines are monotonic. */
function fixture(){let now=0,serial=0;const timers=new Map(),writes=[];
  const window={performance:{now:()=>now},setTimeout:(callback,delay)=>{timers.set(++serial,{callback,at:now+delay});return serial;},clearTimeout:id=>timers.delete(id)};
  const notifications=[];
  const index={snapshotPersistTimer:null,snapshotPersistDueAt:null,snapshotPersistGeneration:0,orphanCleanupTimer:null,
    deletedStartupCenters:new Set(),
    invalidatePhysicalRefresh(){},
    snapshotHydrationDiagnostics:{route:'none'},buildDiagnostics:{},
    snapshotSaveDiagnostics:{snapshot:()=>({}),recordCancellation(){}},
    admittedSnapshotRun:null,snapshotRetryCount:0,snapshotRetryUntil:null,deferredPatchPersist:false,
    admittedCancellations:0,deferredRetries:0,lastCancellationPhase:'none',lastCancellationKind:'none',
    fullSnapshotHydrated:true,fullSnapshotFresh:true,cacheFocusWaiters:new Set(),cacheFocusWaitingSince:null,cacheFocusWaitMs:0,cacheFocusWaits:0,cacheFocusSupersessions:0,
    indexedDb:{getSnapshotWriteDiagnostics:()=>({outcome:'idle'})},
    semanticPolicyRevision:1,fullSemanticPolicyRevision:1,fullSemanticSourceRevision:0,fullSemanticMaintenanceRevision:0,
    sourceAcquisition:{isInventoryEnabled:()=>false,hasSemanticDependencies:()=>true,pendingGraphSources:()=>new Map(),getMaintenanceRevision:()=>0},
    plugin:{getIndexSourceRevision:()=>0,notifyStartupProgress(){notifications.push(index.snapshotPersistTimer===null?'writer':'scheduled');}},
    async persistIndexedDbSnapshot(run){writes.push(run);return true;}};
  for(const name of ['scheduleSnapshotPersist','cancelPendingPersistence','startSnapshotPersist','wakeCacheFocusWaiters','getSnapshotPersistenceDiagnostics',
    'startupSnapshotCoherent','cacheSaveAllowed','refreshStartupCacheFocus','supersedeSnapshotWriter','resumeInterruptedPatchSave']){
    index[name]=load('src/index/GraphIndex.ts',name,{window,Platform:{isMobile:false,isIosApp:false},SNAPSHOT_EDIT_IDLE_MS:300000});
  }
  return{index,timers,writes,notifications,setNow:value=>{now=value},fire:()=>{const entry=[...timers.values()][0];assert(entry);now=entry.at;timers.clear();entry.callback();},window};}

test('supersession and unload release focus-deferred writers without another timer or lost deadline',async()=>{
 const f=fixture(),i=f.index;i.cacheFocusWaiters=new Set();i.isCacheSaveForeground=()=>false;
 i.waitForCacheFocus=load('src/index/GraphIndex.ts','waitForCacheFocus',{window:f.window});
 let current=i.snapshotPersistGeneration,done=false;
 i.snapshotPersistDueAt=5000;
 const pending=i.waitForCacheFocus(()=>current===i.snapshotPersistGeneration).then(()=>{done=true;});
 await Promise.resolve();assert.equal(done,false);assert.equal(i.cacheFocusWaiters.size,1);assert.equal(f.timers.size,0);
 f.setNow(175);assert.equal(i.getSnapshotPersistenceDiagnostics().focusWaitMs,175,'Live wait includes the active interval');
 i.wakeCacheFocusWaiters();await Promise.resolve();f.setNow(225);
 i.cancelPendingPersistence(true);await pending;assert.equal(done,true);assert.equal(i.cacheFocusWaiters.size,0);
 const first=i.getSnapshotPersistenceDiagnostics();
 assert.deepEqual([first.focusWaits,first.focusWaitMs,first.focusSupersessions],[1,225,1],'An inactive wake is not another writer');
 assert.equal(i.snapshotPersistDueAt,5000,'Existing debt survives an edit superseding a deferred save');
 current=i.snapshotPersistGeneration;const retiring=i.waitForCacheFocus(()=>current===i.snapshotPersistGeneration);
 f.setNow(260);i.diagnosticsClosed=true;i.wakeCacheFocusWaiters();await retiring;
 const final=i.getSnapshotPersistenceDiagnostics();
 assert.deepEqual([final.focusWaits,final.focusWaitMs,final.focusSupersessions],[2,260,1],'Unload is not a superseding edit');
 assert.equal(i.cacheFocusWaiters.size,0);assert.equal(f.timers.size,0);
});

test('an idle status subscriber observes cache scheduling, writer start and completion without a graph event',async()=>{
  const f=fixture();let release;f.index.persistIndexedDbSnapshot=()=>new Promise(done=>release=done);
  f.index.scheduleSnapshotPersist(5000);assert.deepEqual(f.notifications,['scheduled']);
  f.fire();assert.deepEqual(f.notifications,['scheduled','writer']);
  release(true);await new Promise(setImmediate);
  assert.deepEqual(f.notifications,['scheduled','writer','writer']);assert.equal(f.index.snapshotPersistDueAt,null);
});

test('startup completion consumes its pending save immediately; later edits keep their throttle',async()=>{
  const f=fixture();f.index.finishStartupSnapshot=load('src/index/GraphIndex.ts','finishStartupSnapshot',{window:f.window});
  f.index.deletedStartupCenters.add('Removed.md');
  f.index.scheduleSnapshotPersist(300000);f.setNow(1000);f.index.finishStartupSnapshot();
  assert.equal(f.index.deletedStartupCenters.size,0,'Startup handoff releases the deleted center record');
  assert.equal(f.timers.size,0,'No scheduled wait after completed startup');assert.equal(f.writes.length,1,'Writer starts in the completion call');
  await new Promise(setImmediate);f.setNow(2000);f.index.scheduleSnapshotPersist(300000);f.index.finishStartupSnapshot();
  assert.equal(f.writes.length,1,'The startup handoff happens once');assert.equal([...f.timers.values()][0].at,302000,'Ordinary later edits remain throttled');
});

test('a late source handoff wakes the startup writer already awaiting native focus without a duplicate save',async()=>{
  const f=fixture(),i=f.index;
  for(const name of ['finishStartupSnapshot','waitForCacheFocus'])i[name]=load('src/index/GraphIndex.ts',name,{window:f.window});
  let attempts=0;
  i.isCacheSaveForeground=startup=>startup===true;
  i.persistIndexedDbSnapshot=async run=>{
    attempts++;
    await i.waitForCacheFocus(()=>i.snapshotPersistGeneration===run);
    if(i.snapshotPersistGeneration===run)f.writes.push(run);
    return true;
  };
  i.pendingStructuralTasks=1;i.scheduleSnapshotPersist(5000);i.finishStartupSnapshot();f.fire();
  assert.equal(i.cacheFocusWaiters.size,1,'A Sidecar cannot bypass the pending owner');
  i.pendingStructuralTasks=0;i.finishStartupSnapshot();await new Promise(setImmediate);
  assert.deepEqual(f.writes,[i.snapshotPersistGeneration],'The existing waiter consumes the coherent handoff');
  assert.equal(attempts,1);assert.equal(i.cacheFocusWaiters.size,0);assert.equal(f.timers.size,0);
});

test('a terminal write failure retires startup Sidecar admission before an unrelated later edit',async()=>{
 const f=fixture(),i=f.index;
 i.finishStartupSnapshot=load('src/index/GraphIndex.ts','finishStartupSnapshot',{window:f.window});
 i.persistIndexedDbSnapshot=async()=>false;
 i.scheduleSnapshotPersist(300000);i.finishStartupSnapshot();await new Promise(setImmediate);
 assert.equal(i.snapshotPersistDueAt,null);
 assert.equal(i.startupSnapshotRequested,false);
 i.scheduleSnapshotPersist(300000);i.finishStartupSnapshot();
 assert.equal([...f.timers.values()][0].at,300000,'The edit still has its ordinary deadline');
});

test('unchanged cached startup needs no new write and an incomplete graph cannot flush',()=>{
  const f=fixture();f.index.finishStartupSnapshot=load('src/index/GraphIndex.ts','finishStartupSnapshot',{window:f.window});
  f.index.finishStartupSnapshot();assert.equal(f.writes.length,0);assert.equal(f.timers.size,0);
  const partial=fixture();partial.index.finishStartupSnapshot=load('src/index/GraphIndex.ts','finishStartupSnapshot',{window:partial.window});
  partial.index.fullSnapshotFresh=false;partial.index.scheduleSnapshotPersist(300000);partial.index.finishStartupSnapshot();
  assert.equal(partial.writes.length,0,'Source repair must finish before initial persistence');assert.equal(partial.timers.size,1);
});

test('startup source validation cannot consume the one-time handoff before its late graph repair schedules a save',async()=>{
  const f=fixture();let ready=false;
  f.index.sourceAcquisition={isInventoryEnabled:()=>true,hasSemanticDependencies:()=>ready,pendingGraphSources:()=>new Map(),getMaintenanceRevision:()=>0};
  f.index.finishStartupSnapshot=load('src/index/GraphIndex.ts','finishStartupSnapshot',{window:f.window});
  f.index.finishStartupSnapshot(); // Hydration is complete; source validation still owns startup.
  f.setNow(2000);f.index.scheduleSnapshotPersist(300000);ready=true;f.index.finishStartupSnapshot();
  assert.equal(f.writes.length,1,'The late startup repair must write at source/graph closure');
  assert.equal(f.timers.size,0,'No edit-idle wait for the startup repair');
  await new Promise(setImmediate);
});

for(const blocker of ['structural','policy','source','maintenance'])test('startup persistence retains its request while '+blocker+' ownership is not coherent',()=>{
  const f=fixture();f.index.finishStartupSnapshot=load('src/index/GraphIndex.ts','finishStartupSnapshot',{window:f.window});
  f.index.sourceAcquisition.isInventoryEnabled=()=>true;f.index.scheduleSnapshotPersist(300000);
  const key={structural:'pendingStructuralTasks',policy:'fullSemanticPolicyRevision',source:'fullSemanticSourceRevision',maintenance:'fullSemanticMaintenanceRevision'}[blocker],before=f.index[key];
  f.index[key]=blocker==='structural'?1:-1;f.index.finishStartupSnapshot();assert.equal(f.writes.length,0,'No mixed or partial snapshot');assert(f.index.startupSnapshotRequested);
  f.index[key]=before;f.index.finishStartupSnapshot();assert.equal(f.writes.length,1,'Coherent closure consumes the retained handoff');
});

test('ready text is absent while cached web links and a delayed save are still pending',()=>{
  const status=load('src/main.ts','getIndexStatus',{});
  const context={indexPreparationAdmitted:true,cachedMarkdownFileCount:12,
    computeIndexStatusFacts:()=>({upToDate:true,phase:'ready',indexedFiles:12,totalFiles:12}),translator:key=>key,
    index:{isOnDemandMode:()=>false,getUrlIndexProgress:()=>({active:true,total:0,restored:5}),
      getSnapshotPersistenceDiagnostics:()=>({pending:true,active:false,dueInMs:200000})}};
  const result=status.call(context);assert.equal(result.upToDate,true);assert.equal(result.activeWork,true);
  assert.equal(result.label,'indexing.urlsRestoring\nindex.statusCacheSavePending');
});

test('later edit/no-op scheduling cannot turn a completed-build five-second save into a five-minute delay',async()=>{
  const f=fixture();f.index.scheduleSnapshotPersist(5000);f.setNow(1000);
  f.index.cancelPendingPersistence(true);f.setNow(2000);f.index.scheduleSnapshotPersist(300000);
  assert.equal(f.timers.size,1);assert.equal([...f.timers.values()][0].at,5000);
  f.setNow(3000);f.index.scheduleSnapshotPersist(300000);assert.equal([...f.timers.values()][0].at,5000);
  f.fire();await new Promise(setImmediate);assert.deepEqual(f.writes,[f.index.snapshotPersistGeneration]);assert.equal(f.index.snapshotPersistDueAt,null);
});

test('a patch spanning the deadline requeues immediately; explicit retirement cancels every retained deadline',()=>{
  const f=fixture();f.index.scheduleSnapshotPersist(5000);f.index.cancelPendingPersistence(true);f.setNow(8000);f.index.scheduleSnapshotPersist(300000);
  assert.equal([...f.timers.values()][0].at,8000);f.index.cancelPendingPersistence();assert.equal(f.timers.size,0);assert.equal(f.index.snapshotPersistDueAt,null);
  f.index.scheduleSnapshotPersist(300000);assert.equal([...f.timers.values()][0].at,308000);f.index.cancelPendingPersistence();
});

test('an edit cancelling an active writer retains its already-due save instead of waiting five more minutes',async()=>{
  const f=fixture();let release;const held=new Promise(done=>release=done);
  f.index.persistIndexedDbSnapshot=async run=>{f.writes.push(run);if(f.writes.length===1)await held;return true;};
  f.index.scheduleSnapshotPersist(5000);f.fire();f.setNow(6000);
  try{
    f.index.cancelPendingPersistence(true);f.index.scheduleSnapshotPersist(300000);
    assert.equal([...f.timers.values()][0].at,6000,'The active writer already consumed the initial wait');
    release();await new Promise(setImmediate);
    assert.equal(f.index.snapshotPersistDueAt,5000,'Old writer completion cannot clear the newer retry deadline');
    f.fire();await new Promise(setImmediate);assert.equal(f.writes.length,2);
    assert.equal(f.index.snapshotPersistDueAt,null,'Only the current writer clears its completed deadline');
  }finally{release();}
});

/** Drive the actual writer through admission and cancellation. The storage boundary alone
 * holds batches until the test releases them, then honors the supplied generation guard. */
function admittedWriter() {
  const f = fixture(), index = f.index, attempts = [], decisions = [];
  const deps = {window: f.window, INDEX_WORK_PRIORITY: {background: 3},
    captureSnapshotStamp: () => ({signature: 'vault', physicalCount: 1}), computeIndexSettingsSignature: () => 'settings'};
  for (const name of ['finishStartupSnapshot', 'waitForCacheFocus', 'persistIndexedDbSnapshot']) {
    index[name] = load('src/index/GraphIndex.ts', name, deps);
  }
  Object.assign(index, {
    state: {pages: new Map([['A', {}]]), discoveredFields: new Map()},
    workScheduler: {begin: () => () => {}}, savedSnapshotSummary: {},
    recordIndexDiagnostic: (_, reason) => decisions.push(reason),
    readSnapshotManifest: async () => null, removeSnapshotGeneration: async () => {},
    snapshotManifestPath: () => null, snapshotPath: () => null,
  });
  index.indexedDb = {
    getSnapshotWriteDiagnostics: () => attempts.at(-1)?.receipt ?? {outcome: 'idle'},
    clearCheckpoint: async () => {}, readSnapshotMeta: async () => null,
    /** Simulate the open transaction's asynchronous guard without a real-time sleep. */
    writeSnapshot(meta, pages, evidence, current, key, failed) {
      const receipt = {phase: 'pages', outcome: 'running'};
      return new Promise(resolve => attempts.push({
        receipt, current,
        /** Settle this generation alone, irrespective of replacement order. */
        finish(activated = false) {
          const valid = activated || current();
          receipt.outcome = valid ? 'complete' : 'cancelled';
          if (!valid) failed('cancelled');
          resolve(valid);
        },
      }));
    },
  };
  return {...f, attempts, decisions,
    /** An applied owner retires the captured writer before requesting its replacement. */
    edit(at, commit = {semanticChanged: true}) {
      f.setNow(at);
      index.cancelPendingPersistence(true, commit);
      index.scheduleSnapshotPersist(300000, 'markdown-edit');
      assert.equal(f.timers.size, 1, 'Only one timer owns the new debt');
      return [...f.timers.values()][0].at;
    },
  };
}

/** Drain the real async writer and its status/finally callbacks without advancing the clock. */
const settled = () => new Promise(resolve => setImmediate(resolve));

test('busy startup saves retain one prompt retry then wait for a bounded quiet interval', async () => {
  const f = admittedWriter(), i = f.index;
  i.scheduleSnapshotPersist(300000, 'restore-repair');
  i.finishStartupSnapshot();
  await settled();
  assert.equal(f.attempts.length, 1, 'First coherent startup save starts immediately');
  assert.equal(f.edit(1000), 1000, 'First supersession preserves the prompt save');
  f.attempts[0].finish();
  f.fire();
  await settled();
  assert.equal(f.attempts.length, 2);
  f.attempts[1].receipt.phase = 'evidence';
  assert.equal(f.edit(3000, {semanticChanged: false, unchangedSource: true}), 8000, 'Second interruption waits five seconds');
  f.attempts[1].finish();
  await settled();
  for (let at = 6000; at <= 30000; at += 3000) {
    assert.equal(f.edit(at), Math.min(33000, at + 5000), 'Continued typing cannot exceed the fixed maximum retry deadline');
    i.finishStartupSnapshot();
    assert.equal(f.attempts.length, 2, 'Readiness notifications do not bypass the quiet interval');
  }
  const during = i.getSnapshotPersistenceDiagnostics();
  assert.deepEqual([during.pending, during.dueInMs, during.admittedCancellations, during.deferredRetries,
    during.lastCancellationPhase, during.lastCancellationKind], [true, 3000, 2, 1, 'evidence', 'physical']);
  f.fire();
  await settled();
  assert.equal(f.attempts.length, 3, 'One bounded retry after ten additional edits');
  f.attempts[2].finish();
  await settled();
  assert.deepEqual(f.decisions, ['snapshot-write-cancelled', 'snapshot-write-cancelled', 'complete-saved']);
  assert.equal(i.getSnapshotPersistenceDiagnostics().pending, false);
  assert.equal(i.startupSnapshotRequested, false);
  assert.equal(f.edit(40000), 340000, 'Successful activation restores ordinary idle scheduling');
});

test('a startup admission rechecks current effort and graph ownership after the focus gate resolves', async () => {
  const f = admittedWriter(), i = f.index;
  let fullEffort = true;
  i.isCacheSaveForeground = startup => startup && fullEffort;
  i.scheduleSnapshotPersist(5000, 'graph-build');
  i.finishStartupSnapshot();
  fullEffort = false;
  await settled();
  assert.equal(f.attempts.length, 0, 'A pause before serialization keeps the writer waiting');
  assert.equal(i.cacheFocusWaiters.size, 1);
  fullEffort = true;
  i.refreshStartupCacheFocus();
  await Promise.resolve();
  i.fullSemanticPolicyRevision = -1;
  await settled();
  assert.equal(f.attempts.length, 0, 'A mixed policy cannot enter the writer after a wake');
  assert.equal(i.cacheFocusWaiters.size, 1);
  assert.equal(i.getSnapshotPersistenceDiagnostics().focusWaits, 1, 'Both waits belong to the same writer');
  assert.equal(f.timers.size, 0);
  i.fullSemanticPolicyRevision = i.semanticPolicyRevision;
  i.refreshStartupCacheFocus();
  await settled();
  assert.equal(f.attempts.length, 1);
  f.attempts[0].finish();
  await settled();
  assert.deepEqual(f.decisions, ['complete-saved']);
});

test('startup admission does not authorize an unfocused partial checkpoint', async () => {
  const f = admittedWriter(), i = f.index;
  i.startupSnapshotRequested = i.startupSnapshotHandedOff = true;
  i.isCacheSaveForeground = startup => startup;
  const pending = i.persistIndexedDbSnapshot(++i.snapshotPersistGeneration, ['A.md']);
  await settled();
  assert.equal(i.cacheFocusWaiters.size, 1);
  assert.equal(f.attempts.length, 0);
  i.cancelPendingPersistence();
  assert.equal(await pending, false);
  assert.equal(i.cacheFocusWaiters.size, 0);
});

test('focus-only supersession never starts or extends retry throttling', async () => {
  const f = admittedWriter(), i = f.index;
  let foreground = false;
  i.isCacheSaveForeground = startup => startup && foreground;
  i.scheduleSnapshotPersist(300000);
  i.finishStartupSnapshot();
  for (const at of [100, 200, 300]) {
    assert.equal(f.edit(at), at);
    f.fire();
    await settled();
  }
  assert.equal(f.attempts.length, 0);
  const status = i.getSnapshotPersistenceDiagnostics();
  assert.deepEqual([status.focusSupersessions, status.admittedCancellations, status.deferredRetries], [3, 0, 0]);
  foreground = true;
  i.refreshStartupCacheFocus();
  await settled();
  assert.equal(f.attempts.length, 1, 'A focused startup Sidecar can immediately take the retained save');
  f.attempts[0].finish();
  await settled();
  assert.deepEqual(f.decisions, ['complete-saved']);
});

test('only confirmed writer cancellations are counted, even across a late metadata activation', async () => {
  const f = admittedWriter(), i = f.index;
  i.scheduleSnapshotPersist(5000, 'graph-build');
  i.finishStartupSnapshot();
  await settled();
  f.attempts[0].receipt.phase = 'activate';
  assert.equal(f.edit(1000), 1000);
  f.attempts[0].finish(true);
  await settled();
  assert.equal(i.getSnapshotPersistenceDiagnostics().admittedCancellations, 0,
    'A late generation retirement cannot undo an already committed metadata pointer');
  f.fire();
  await settled();
  assert.equal(f.edit(2000, {semanticChanged: false, unchangedSource: true, provenanceChanged: true}), 7000);
  f.attempts[1].finish();
  await settled();
  const status = i.getSnapshotPersistenceDiagnostics();
  assert.deepEqual([status.admittedCancellations, status.lastCancellationPhase, status.lastCancellationKind],
    [1, 'pages', 'other'], 'A line move is a provenance change, not a pure physical refresh');
  i.cancelPendingPersistence();
  assert.equal(f.timers.size, 0);
  assert.equal(f.edit(3000), 303000, 'Explicit retirement drops retry admission and restores the ordinary deadline');
});

test('a later no-op closes interrupted patch debt without saving an unfinished batch', async () => {
  const f = admittedWriter(), i = f.index;
  i.scheduleSnapshotPersist(5000, 'graph-build');
  i.finishStartupSnapshot();
  await settled();
  f.setNow(750);
  i.cancelPendingPersistence(true, {semanticChanged: true});
  f.attempts[0].finish();
  await settled();
  assert.equal(i.getSnapshotPersistenceDiagnostics().pending, true, 'An applied change keeps its cache debt');
  assert.equal(f.timers.size, 0, 'Do not flush until recovery settles');
  f.setNow(3000);
  i.resumeInterruptedPatchSave();
  i.resumeInterruptedPatchSave();
  assert.deepEqual([...f.timers.values()].map(item => item.at), [3000], 'Only one prompt retry after a no-op repair');
  f.fire();
  await settled();
  f.attempts[1].finish();
  await settled();
  assert.equal(i.getSnapshotPersistenceDiagnostics().pending, false);
  f.setNow(5000);
  i.cancelPendingPersistence(true, {semanticChanged: true});
  f.setNow(8000);
  i.resumeInterruptedPatchSave();
  assert.equal([...f.timers.values()][0].at, 305000, 'Ordinary edit retains its original five-minute deadline');
  i.cancelPendingPersistence();
  i.sourceBackedSemantics = true;
  i.cancelPendingPersistence(true, {semanticChanged: true});
  i.resumeInterruptedPatchSave();
  assert.equal(i.getSnapshotPersistenceDiagnostics().pending, false, 'A partial graph cannot inherit a completed save');
});

test('superseding an admitted writer directly keeps one retry timer and retires it at activation', async () => {
  const f = admittedWriter(), i = f.index;
  i.scheduleSnapshotPersist(5000, 'graph-build');
  i.finishStartupSnapshot();
  await settled();
  for (const [round, quiet] of [0, 5000, 10000, 15000, 15000].entries()) {
    const now = f.window.performance.now() + 1000;
    f.setNow(now);
    i.scheduleSnapshotPersist(5000, 'physical-edit');
    assert.equal(i.getSnapshotPersistenceDiagnostics().dueInMs, quiet, 'The same retry policy applies without a Markdown patch');
    const stale = [...f.timers.values()][0];
    i.scheduleSnapshotPersist(5000, 'physical-edit');
    stale.callback();
    assert.equal(f.attempts.length, round + 1, 'An already queued stale task cannot consume the replacement');
    assert.deepEqual([...f.timers.values()].map(item => item.at), [now + quiet]);
    f.fire();
    await settled();
    f.attempts[round].finish();
    await settled();
    assert.equal(f.attempts[round + 1].current(), true, 'An older cancellation cannot retire a newer capture');
  }
  const status = i.getSnapshotPersistenceDiagnostics();
  assert.deepEqual([status.admittedCancellations, status.deferredRetries, status.lastCancellationKind], [5, 4, 'other']);
  let release;
  i.indexedDb.clearCheckpoint = () => new Promise(resolve => { release = resolve; });
  f.attempts.at(-1).finish();
  await settled();
  try {
    const edit = f.window.performance.now() + 2000;
    assert.equal(f.edit(edit), edit + 300000, 'Cleanup after activation does not retain a stale retry deadline');
  } finally { release(); }
  await settled();
  assert.equal(i.getSnapshotPersistenceDiagnostics().dueInMs, 300000, 'The old writer cannot clear the new edit');
  i.cancelPendingPersistence();
});

test('a late source repair keeps its prompt startup save through an interrupted patch handoff', async () => {
  const f = admittedWriter(), i = f.index;
  let ready = false;
  i.sourceAcquisition.isInventoryEnabled = () => true;
  i.sourceAcquisition.hasSemanticDependencies = () => ready;
  i.finishStartupSnapshot();
  f.setNow(1000);
  i.cancelPendingPersistence(true, {semanticChanged: true});
  i.finishStartupSnapshot();
  assert.equal(f.attempts.length, 0, 'Pending source ownership blocks the write');
  ready = true;
  i.finishStartupSnapshot();
  i.resumeInterruptedPatchSave();
  await settled();
  assert.equal(f.attempts.length, 1, 'A coherent handoff must not consume unscheduled patch debt without starting its writer');
  assert.equal(f.timers.size, 0);
  f.attempts[0].finish();
  await settled();
  assert.equal(i.getSnapshotPersistenceDiagnostics().pending, false);
});

test('a late edit completion or queued timer cannot resurrect retired persistence', async () => {
  const f = admittedWriter(), i = f.index;
  i.scheduleSnapshotPersist(5000);
  const queued = [...f.timers.values()][0];
  i.cancelPendingPersistence(true, {semanticChanged: true});
  i.diagnosticsClosed = true;
  i.cancelPendingPersistence();
  queued.callback();
  i.resumeInterruptedPatchSave();
  i.scheduleSnapshotPersist(300000, 'markdown-edit');
  i.finishStartupSnapshot();
  await settled();
  assert.equal(f.attempts.length, 0);
  assert.equal(f.timers.size, 0);
  assert.equal(i.getSnapshotPersistenceDiagnostics().pending, false);
});

test('closing the last Plex retains completed graph persistence and still cancels partial cache work',()=>{
  const f=fixture(),close=load('src/main.ts','onKplexViewClosed',{window:f.window,Platform:{isIosApp:false}});
  let cancelled=0;f.index.cancelRebuild=()=>{};f.index.isFullSnapshotHydrated=()=>true;
  const cancel=f.index.cancelPendingPersistence;f.index.cancelPendingPersistence=function(...args){cancelled++;return cancel.apply(this,args);};
  const context={openKplexViews:1,initialIndexComplete:true,rebuildTimer:null,index:f.index,hasIndexMaintenanceDemand:()=>false};
  f.index.scheduleSnapshotPersist(5000);close.call(context);assert.equal(cancelled,0);assert.equal(f.timers.size,1);f.fire();assert.equal(f.writes.length,1);
  context.openKplexViews=1;f.index.isFullSnapshotHydrated=()=>false;f.index.scheduleSnapshotPersist(5000);close.call(context);assert.equal(cancelled,1);assert.equal(f.timers.size,0);
});

test('concurrent source, graph compilation, URL and cache-save work retain separate status lines',()=>{
  const status=load('src/main.ts','getIndexStatus',{});
  const context={indexPreparationAdmitted:true,cachedMarkdownFileCount:12000,initialIndexComplete:false,
    computeIndexStatusFacts:()=>({upToDate:false,phase:'indexing',indexedFiles:6000,totalFiles:12000}),
    translator:(key,values)=>key+(values?' '+JSON.stringify(values):''),
    startupDiagnostics:{progress:()=>({phase:'source-reconciliation',pass:1,processed:4000,total:12000})},
    index:{getUrlIndexProgress:()=>({active:true,total:12000,processed:2000,restored:0}),getBuildProgress:()=>({stage:'notes',processed:6000}),
      isBuilding:()=>true,isOnDemandMode:()=>false,hasActiveSourcePreparation:()=>true,getSnapshotHydrationDiagnostics:()=>null,
      getSnapshotPersistenceDiagnostics:()=>({active:true})}};
  const result=status.call(context),lines=result.label.split('\n');assert.equal(lines.length,4);
  assert(lines.some(line=>line.includes('index.startupSemantics')));assert(lines.some(line=>line.includes('index.startupChecking')));
  assert(lines.some(line=>line.startsWith('indexing.urlsProgress')));assert(lines.some(line=>line==='index.statusSavingCache'));
});
