/**
 * Exercise interrupted or queued source work in isolated Chromium profiles with real IndexedDB.
 * Storage recovery keeps the production clock and transactions. Header pacing uses the
 * real request boundaries and a controlled clock to separate native waits from validation.
 * Metadata scenarios invoke maintenance while the native owner remains unresolved.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {contributorBrowserBundle, contributorBrowserInitialize} from './support/contributorBrowserFixture.mjs';
import {chromiumHarness} from './support/browserTypeScript.mjs';

const bundle = await contributorBrowserBundle(['src/index/ForegroundWorkScheduler.ts']);

/** Reopen the same real database under normal scheduling, foreground preemption and reduced
 * effort. Advance the clock only at successful native request boundaries and explicit CPU work. */
async function exerciseRestartPacing() {
  const {ForegroundWorkScheduler, INDEX_WORK_PRIORITY: P} = window.sourceModules;
  const open = /** Three independent groups of sixteen ownership checks. */ async () => {
    const f = await fixture('restart-pacing');
    for (let i = 0; i < 48; i++) f.add('Note-' + i + '.md');
    return f;
  };
  const seed = await open();
  try {
    await seed.acquire();
    ok(await seed.acquisition.reconcile(), 'Warm the native headers');
    let turns = 0;
    const page = await seed.repository.headPage(null, 1, {hostObservations: true, sourceId: 'Note-4.md',
      /** An optional observer cannot change the exact read or abort its transaction. */
      onStorageTurn() { turns++; throw new Error('test pacing failure'); }});
    equal([page.available, page.hostObservations.length, turns], [true, 1, 2], 'One catalog turn and one exact receipt turn');
  } finally { seed.close(); }
  for (const mode of ['uncontested', 'foreground', 'reduced']) {
    const f = await open(), a = f.acquisition;
    let clock = 0, turns = 0, release, preempted = false;
    const idle = [];
    Object.defineProperty(performance, 'now', {configurable: true, value: () => clock});
    const scheduler = new ForegroundWorkScheduler({
      now: () => clock, throttle: () => 'responsive', isForeground: () => mode !== 'reduced', backgroundEffort: () => 10,
      /** Complete deterministic idle windows without changing the storage transaction. */
      setTimeout(wake, ms) { idle.push(ms); return window.setTimeout(() => { clock += ms; wake(); }, 0); },
      clearTimeout: id => window.clearTimeout(id),
    });
    try {
      const receive = scheduler.completedStorageWait.bind(scheduler);
      scheduler.completedStorageWait = /** Simulate a five millisecond wait per native group. */ (start, storage) => {
        turns++;
        if (mode === 'foreground' && turns === 1) release = scheduler.begin(P.currentNode);
        // The empty terminal key lookup has zero simulated latency.
        if (turns <= 4) clock += 5;
        return receive(start, storage);
      };
      a.inventoryPacing = scheduler;
      a.backgroundCheckpoint = /** Keep the production lane and let a current center preempt it. */ delay => {
        const work = scheduler.checkpoint(P.background, false, delay);
        if (release) {
          preempted = scheduler.diagnostics().waiting === 1 && !a.hasSemanticDependencies();
          release();
          release = null;
        }
        return work;
      };
      const read = f.repository.headPage.bind(f.repository);
      f.repository.headPage = /** Charge a CPU slice after the final request. */ async (...args) => {
        const page = await read(...args);
        if (page.heads.length) clock += 6;
        return page;
      };
      ok(await a.reconcile() && a.hasSemanticDependencies(), 'Warm proof remains current');
      const timing = a.getRecoveryDiagnostics().restartTiming;
      equal([turns, timing.headerReadMs, timing.headerCreditMs, timing.restCreditMs, idle],
        [5, 26, mode === 'uncontested' ? 20 : 0, mode === 'uncontested' ? 20 : 0,
          [mode === 'uncontested' ? 4 : scheduler.diagnostics().restMs]], 'CPU and native time stay separate in ' + mode);
      equal(preempted, mode === 'foreground', 'Foreground still preempts restart verification');
      equal([f.work.writes, f.work.visits, f.reads, f.parses], [[], [], [], []], 'No restart audit');
    } finally { release?.(); scheduler.close(); delete performance.now; f.close(); }
  }
  return true;
}

test('only uncontested native restart header waits reduce responsive pacing', async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    assert(await browser.evaluate('(' + exerciseRestartPacing.toString() + ')()'));
  } finally { await browser.cleanup(); }
});

/** Enter a previously warm inventory with the original durable heads and a real global resolver
 * invalidation. An unrelated abort retires the shared connection partway through the source pass. */
async function exerciseConnectionGap(mode) {
  const vault = 'inventory-recovery-' + mode;
  const paths = Array.from({length: 32}, /** Stable source paths across fresh connections. */ (_, i) => 'Note' + i + '.md');
  const open = /** Preserve only native inputs across restarts. */ async () => {
    const f = await fixture(vault);
    for (const path of paths) f.add(path, 'Ancestor:: [[Note0]]');
    return f;
  };
  const f = await open(), a = f.acquisition, r = f.repository;
  const nativeOpen = indexedDB.open;
  let fault = false, opens = 0, competing;
  try {
    await f.acquire();
    ok(await a.reconcile() && a.hasSemanticDependencies(), 'Warm the current source inventory');
    f.work.reset();
    f.reads.length = 0;
    f.parses.length = 0;
    const db = await f.cache.open();
    if (mode === 'competing') {
      competing = new window.sourceModules.KplexIndexedDbCache(vault);
      ok(await competing.open(), 'Independent writer is already connected');
    }
    let waiting;
    const gap = new Promise(/** Retain only the arrival signal for the real timed wait. */ resolve => { waiting = resolve; });
    const wait = f.cache.waitForOpenRetry;
    f.cache.waitForOpenRetry = /** Observe a live wait without changing its duration or owner. */ function (...args) {
      const task = wait.apply(this, args);
      waiting();
      return task;
    };
    // Keep the ordinary parser-input path under fault injection, and separately interrupt the
    // protected single-selection path. Both must recover under the original source sequence.
    if (mode === 'body') {
      const verified = r.verifiedInventoryBody.bind(r);
      r.verifiedInventoryBody = (inspection, ...args) => inspection.head?.sourceId === paths[3] ? Promise.resolve(null) : verified(inspection, ...args);
    }
    const method = {projection: 'beginLocalDependencyInventoryProjection', ensure: 'ensureLocalDependencies', unsaved: 'replace',
      'verified-body': 'verifiedInventoryBody',
      'last-ensure': 'ensureLocalDependencies', body: 'readBody', retirement: 'headPage',
      final: 'completeLocalDependencyInventory'}[mode] ?? 'inspectWithLocalDependencies';
    const original = r[method].bind(r);
    let projections = 0;
    r[method] = /** Abort a real native request at the chosen inventory step. */ async (...args) => {
      const inject = mode === 'projection' || mode === 'unsaved' && args[0].sourceId === paths[3] || mode === 'retirement' && args[2]?.retirementOnly
        || mode === 'verified-body' && args[0].head?.sourceId === paths[3]
        || mode === 'final' && ++projections === 2 || args[0] === paths[mode === 'last-ensure' ? paths.length - 1 : 3];
      if (!fault && inject) {
        fault = true;
        const tx = db.transaction('meta', 'readwrite');
        tx.objectStore('meta').get('active');
        await new Promise(/** The native failure enters the real connection owner's backoff. */ resolve => {
          tx.onabort = resolve;
          tx.abort();
        });
        equal(await f.cache.open(), null, 'No storage during backoff');
        indexedDB.open = /** Count only actual native reopens. */ function (...request) {
          opens++;
          if (mode === 'persistent') throw new DOMException('Denied', 'SecurityError');
          const native = nativeOpen.apply(this, request);
          if (mode === 'timeout' && opens === 1) {
            // Hold back this one success. The production timeout and second backoff run in full.
            native.addEventListener('success', /** Close the injected late handle. */ event => {
              event.stopImmediatePropagation();
              native.result.close();
            });
          }
          return native;
        };
      }
      return original(...args);
    };
    f.app.metadataCache.trigger('resolved');
    if (mode === 'metadata') f.metadata.delete(paths[6]);
    if (mode === 'unsaved') {
      f.texts.set(paths[3], 'Ancestor:: [[Note9]]');
      f.app.vault.trigger('modify', f.files.get(paths[3]));
    }
    ok(!a.hasSemanticDependencies(), 'Global resolver wave withdrew authority');
    const work = a.reconcile();
    if (['foreground', 'pause', 'close', 'competing', 'edited'].includes(mode)) {
      await Promise.race([gap, work]);
      ok(f.cache.snapshotOpenWaiters.size === 1 && !a.hasSemanticDependencies(), 'No authority while storage is waiting');
      if (mode === 'foreground') {
        const body = await a.readRequestedBody(f.files.get(paths[0]), /** The center remains requested. */ () => true);
        ok(body && f.cache.snapshotOpenWaiters.size === 1 && !opens, 'Foreground read finishes during backoff');
        equal(f.reads, [paths[0]], 'Only the actual foreground request admitted a vault read');
      } else if (mode === 'pause') a.pauseInventory();
      else if (mode === 'close') a.close();
      else if (mode === 'edited') {
        f.texts.set(paths[3], 'Ancestor:: [[Note9]]');
        f.app.vault.trigger('modify', f.files.get(paths[3]));
      } else {
        const before = await competing.sources.inspect(paths[1], []), h = before.head;
        const changed = await competing.sources.replace({sourceId: paths[1], expected: before.expected,
          physical: h.physical, observation: h.observation, bodyParserVersion: h.bodyParserVersion, families: h.families});
        equal(changed.outcome, 'activated', 'Competing writer replaced an already visited head');
      }
    }
    const result = await work;
    ok(fault, 'Reached the selected source');
    const last = a.getRecoveryDiagnostics().inventories.recent.at(-1);
    const measurements = {result, opens, visited: last.visited, reads: f.reads.length, parses: f.parses.length,
      writes: f.work.writes.length, outcome: last.outcome, miss: last.firstProofMiss,
      storage: last.storageUnavailable, waits: last.storageWaits, recovered: last.storageRecoveries, unsaved: last.unsavedRepairs};
    equal(f.cache.snapshotOpenWaiters.size, 0, 'No leaked timer ownership');
    equal(f.cache.getStorageDiagnostics().snapshotRetries, 0, 'Inventory waits do not count as snapshot retries');
    if (mode === 'metadata' || mode === 'unsaved') {
      ok(!result && !a.hasSemanticDependencies(), 'A later recovery cannot certify a missing source receipt');
      equal(last.firstProofMiss, mode, 'First missed proof survives subsequent ordinal errors ' + JSON.stringify(measurements));
      equal(last.unsavedRepairs ?? 0, Number(mode === 'unsaved'), 'Only failed durable acquisition counts as an unsaved repair');
      return measurements;
    }
    if (['persistent', 'competing', 'edited', 'pause', 'close'].includes(mode)) {
      ok(!result && !a.hasSemanticDependencies(), 'Interrupted pass never grants authority');
      equal([f.reads.length, f.parses.length, f.work.writes.length], [0, 0, 0], 'No speculative source work');
      if (mode === 'persistent') {
        equal([opens, last.visited, last.firstProofMiss, last.storageRecoveries], [2, 4, 'storage-unavailable', undefined],
          'Persistent outage stops before a cascade of misses');
      } else if (mode === 'competing') {
        equal([last.visited, last.firstProofMiss, last.storageRecoveries], [paths.length, 'dependency-completion', 1],
          'Original durable sequence rejects a foreign activity even after reopen');
      } else if (mode === 'edited') {
        equal(opens, 0, 'A stale owner never reopens');
        ok(a.pendingKnownFiles.has(f.files.get(paths[3])), 'Same-stat edit remains owed');
      } else {
        equal([opens, last.endCause], [0, mode === 'pause' ? 'build-paused' : 'closed'], 'Cancellation withdraws the opener');
      }
      return measurements;
    }
    ok(result && a.hasSemanticDependencies(), 'Recovery closed under current native inputs ' + JSON.stringify(measurements));
    equal(f.work.markdownEnumerations, 1, 'Reconnection does not start a second native enumeration');
    const requested = Number(mode === 'foreground');
    equal([last.visited, f.reads.length, f.parses.length, f.work.writes.length], [paths.length, requested, requested, 0],
      'A transient outage cannot turn cached sources into a batch of cold reads');
    equal([opens, last.storageUnavailable, last.storageWaits, last.storageRecoveries], [mode === 'timeout' ? 2 : 1, 1, 1, 1],
      'Bounded single connection recovery');
    ok(!last.firstProofMiss && !last.unsavedRepairs, 'No missed proof or unsaved repairs');
    if (mode === 'transient' || mode === 'ensure') {
      indexedDB.open = nativeOpen;
      f.close();
      for (let n = 0; n < 2; n++) {
        const next = await open();
        try {
          ok(await next.acquisition.reconcile() && next.acquisition.hasSemanticDependencies(), 'Next restart accepted');
          equal([next.reads, next.parses, next.work.writes, next.acquisition.getRecoveryDiagnostics().inventories.recent],
            [[], [], [], []], 'No broad work after recovery');
        } finally { next.close(); }
      }
    }
    return measurements;
  } finally {
    indexedDB.open = nativeOpen;
    competing?.close();
    f.close();
  }
}

for (const mode of ['transient', 'projection', 'ensure', 'last-ensure', 'body', 'verified-body', 'retirement', 'final',
  'foreground', 'competing', 'edited', 'pause', 'close', 'metadata', 'unsaved', 'timeout', 'persistent']) {
  test('broad source inventory survives a native connection interruption (' + mode + ')',
    /** Isolate each storage failure and report production work counters. */ async t => {
      const browser = await chromiumHarness(bundle);
      try {
        await browser.evaluate(contributorBrowserInitialize);
        const measurements = await browser.evaluate('(' + exerciseConnectionGap.toString() + ')(' + JSON.stringify(mode) + ')');
        t.diagnostic('measurements ' + JSON.stringify(measurements));
        assert(measurements);
      } finally { await browser.cleanup(); }
    });
}

/** Retain an obsolete file object in the path API only, unlike a pending live Markdown owner. */
async function reconcileRemovedOwners(mode) {
  const name = 'pending-proof-' + mode;
  const open = async () => {
    const f = await fixture(name);
    for (let n = 0; n < 32; n++) f.add('N' + n + '.md', '');
    return f;
  };
  const f = await open(), a = f.acquisition, v = f.app.vault, m = f.app.metadataCache;
  const gone = [f.add('Gone-A.md'), f.add('Gone-B.md')];
  try {
    await f.acquire();
    ok(await a.reconcile() && a.hasSemanticDependencies(), 'Warm the current inventory');
    const lookup = v.getFileByPath, abstract = v.getAbstractFileByPath;
    const stale = new Map(gone.map(file => [file.path, file]));
    for (const file of gone) m.trigger('changed', file);
    /** Simulate a path cache lagging the membership and delete events. */
    const retainLookup = () => {
      v.getFileByPath = path => lookup(path) ?? stale.get(path) ?? null;
      v.getAbstractFileByPath = path => abstract(path) ?? stale.get(path) ?? null;
    };
    if (mode === 'at-delete') retainLookup();
    for (const file of gone) {
      f.files.delete(file.path);
      if (mode !== 'cached') f.metadata.delete(file.path);
      v.trigger('delete', file);
    }
    if (mode !== 'clean' && mode !== 'at-delete') retainLookup();
    const before = a.getRecoveryDiagnostics().inventories.recent.length;
    m.trigger('resolved');
    if (mode !== 'local') m.trigger('resolved');
    // The local path has no broad retirement sweep. Join the repository's existing
    // backpressure retry for two simultaneous deletes before asking it for authority.
    if (mode === 'local') ok(await f.repository.flush(), 'Queued native deletes become durable');
    f.work.reset();
    f.reads.length = 0;
    f.parses.length = 0;
    const result = await a.reconcile();
    const d = a.getRecoveryDiagnostics(), last = d.inventories.recent.at(-1);
    const report = {result, phase: last?.phase, pending: d.pendingKnown, stalled: last?.firstProofMiss,
      retired: d.staleOwnersRetired, visited: last?.visited, reads: f.reads.length, parses: f.parses.length};
    ok(result && a.hasSemanticDependencies(), 'Deleted pending owners must close ' + JSON.stringify(report));
    equal([d.pendingKnown, report.reads, report.parses], [0, 0, 0], 'No stranded or reacquired deleted file');
    equal(d.inventories.recent.length - before, mode === 'local' ? 0 : 1, 'Only the requested global pass');
    if (mode !== 'clean') equal(d.staleOwnersRetired, 2, 'Only obsolete queue entries counted');
    const heads = (await f.repository.headPage()).heads;
    for (const file of gone) {
      equal(heads.find(head => head.sourceId === file.path)?.state, 'tombstone', 'Durable retirement remains required');
    }
    f.close();
    for (let n = 0; n < 2; n++) {
      const next = await open();
      try {
        ok(await next.acquisition.reconcile() && next.acquisition.hasSemanticDependencies(), 'Restart accepts retirement');
        equal([next.reads, next.parses, next.work.writes, next.acquisition.getRecoveryDiagnostics().inventories.recent],
          [[], [], [], []], 'No repeated repair on either unchanged restart');
      } finally { next.close(); }
    }
    return report;
  } finally { f.close(); }
}

/** Deliver the actual periodic callback deterministically, retaining normal work and debounce clocks. */
async function reconcileMetadataWait(mode) {
  const f = await fixture('metadata-wait-' + mode), a = f.acquisition, m = f.app.metadataCache;
  const owner = f.add('Live.md', 'Live'), sibling = f.add('Sibling.md', 'Sibling');
  const transitions = [];
  a.inventoryProgress = changed => { if (changed) transitions.push(a.isWaitingForMetadata()); };
  const nativeTimeout = window.setTimeout;
  let callback;
  const poll = () => {
    ok(a.pollTimer !== null && callback, 'Periodic poll is live');
    window.clearTimeout(a.pollTimer);
    callback();
  };
  try {
    await f.acquire();
    ok(await a.reconcile() && a.hasSemanticDependencies(), 'Warm source inventory');
    window.setTimeout = function (fn, delay, ...args) {
      if (delay === 30000) callback = fn;
      return nativeTimeout.call(window, fn, delay, ...args);
    };
    a.enableInventory();
    const meta = f.metadata.get(owner.path);
    f.metadata.delete(owner.path);
    m.trigger('changed', owner); m.trigger('resolved');
    if (mode !== 'local') m.trigger('resolved');
    let during, fired = false;
    const projection = f.repository.beginLocalDependencyInventoryProjection.bind(f.repository);
    f.repository.beginLocalDependencyInventoryProjection = (...args) => {
      if (!fired) {
        fired = true;
        const request = a.requestInventory;
        during = false;
        a.requestInventory = () => { during = true; request.call(a); };
        try { poll(); } finally { a.requestInventory = request; }
      }
      return projection(...args);
    };
    const before = a.getRecoveryDiagnostics().inventories.recent.length;
    ok(!await a.reconcile() && !a.hasSemanticDependencies(), 'Missing metadata withholds authority');
    if (mode !== 'local') equal(during, false, 'A poll must not queue another pass during the current scan');
    const blocked = a.getRecoveryDiagnostics();
    const broad = mode === 'local' ? 0 : 1;
    equal(blocked.inventories.recent.length - before, broad, 'One attempt at the affected scope');
    ok(a.isWaitingForMetadata() && a.hasPendingSourceAuthority(), 'Passive status exposes the live metadata wait');
    f.work.reset();
    for (let n = 0; n < 4; n++) {
      poll();
      a.requestInventory();
      ok(a.timer === null, 'No unchanged automatic work while the same owner is pending');
      ok(!await a.flush(), 'Explicit closure cannot grant incomplete authority');
    }
    equal([f.work.markdownEnumerations, f.work.headPages, f.work.writes], [0, 0, []], 'Wait probes only the pending identity');
    equal(a.getRecoveryDiagnostics().inventories.recent.length - before, broad, 'No speculative broad retry');
    equal(transitions, [true], 'The status indicator receives one notification on wait entry');
    if (mode === 'close') {
      a.close();
      ok(!a.isWaitingForMetadata() && a.pollTimer === null && a.timer === null, 'Close releases the pending wait');
      return true;
    }
    if (mode === 'pause') {
      const enabled = a.pauseInventory();
      ok(!a.isWaitingForMetadata() && a.pollTimer === null && a.timer === null, 'Pause releases the pending wait');
      f.metadata.set(owner.path, meta);
      a.resumeInventory(enabled);
    } else if (mode === 'replacement') {
      const replacement = f.add(owner.path, 'New incarnation');
      replacement.stat.mtime++;
      f.app.vault.trigger('create', replacement);
    } else {
      if (mode === 'local') {
        sibling.stat.mtime++;
        f.texts.set(sibling.path, 'Edited');
        f.app.vault.trigger('modify', sibling);
        ok(!await a.reconcile(), 'Sibling edit cannot satisfy the missing owner');
        ok(f.work.writes.includes('replace:' + sibling.path), 'Sibling edit remains local and current');
        ok(a.isWaitingForMetadata(), 'Retain the original metadata wait');
      }
      f.metadata.set(owner.path, meta);
      if (mode === 'silent') poll();
      else m.trigger('changed', owner);
    }
    const end = performance.now() + 10000;
    while (!a.hasSemanticDependencies() && performance.now() < end) await new Promise(resolve => window.setTimeout(resolve, 25));
    ok(a.hasSemanticDependencies() && !a.isWaitingForMetadata(), 'A real change or silent metadata arrival resumes authority');
    equal(transitions.at(-1), false, 'The indicator receives a wait release');
    const after = a.getRecoveryDiagnostics();
    equal(after.pendingKnown, 0, 'No lost changes or retained owners');
    equal(after.inventories.recent.length - before, broad * 2, 'Only one additional validation when work became possible');
    ok(after.metadataWaits > 0 && after.inventoryRetriesDeferred > 0, 'Aggregate wait and suppression evidence');
    if (mode === 'replacement') {
      const saved = (await f.repository.inspect(owner.path)).head;
      equal(saved.physical.mtime, f.files.get(owner.path).stat.mtime, 'The same-path successor was acquired');
    }
    return true;
  } finally {
    window.setTimeout = nativeTimeout;
    f.close();
  }
}

for (const mode of ['clean', 'stale', 'cached', 'local', 'at-delete']) {
  test('retired Markdown pending metadata does not restart a whole inventory (' + mode + ')', async t => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      const result = await browser.evaluate('(' + reconcileRemovedOwners.toString() + ')(' + JSON.stringify(mode) + ')');
      t.diagnostic('Retirement ' + JSON.stringify(result));
      assert(result.result);
    } finally { await browser.cleanup(); }
  });
}

for (const mode of ['event', 'silent', 'local', 'replacement', 'pause', 'close']) {
  test('missing live metadata waits without repeating unchanged work (' + mode + ')', async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate('(' + reconcileMetadataWait.toString() + ')(' + JSON.stringify(mode) + ')'));
    } finally { await browser.cleanup(); }
  });
}

/** An unchanged incomplete proof may retry with backoff. A new source observation or eventual
 * expiration remains sufficient to resume work even without a metadata wait. */
async function reconcileUnchangedFailure(mode) {
  const f = await fixture('retry-backoff-' + mode), a = f.acquisition, m = f.app.metadataCache;
  const owner = f.add('Note.md', 'Live');
  const nativeTimeout = window.setTimeout, now = performance.now.bind(performance);
  let callback, offset = 0;
  /** Deliver only the existing 30-second opportunity to inspect work, leaving debounce real. */
  const poll = () => {
    ok(a.pollTimer !== null && callback, 'Periodic poll is live');
    window.clearTimeout(a.pollTimer);
    callback();
  };
  try {
    await f.acquire();
    ok(await a.reconcile() && a.hasSemanticDependencies(), 'Warm the current inventory');
    window.setTimeout = function (fn, delay, ...args) {
      if (delay === 30000) callback = fn;
      return nativeTimeout.call(window, fn, delay, ...args);
    };
    performance.now = () => now() + offset;
    a.enableInventory();
    const complete = f.repository.completeLocalDependencyInventory.bind(f.repository);
    let failuresReported = 0;
    a.inventoryProgress = terminal => { if (terminal && !a.inventory) failuresReported++; };
    f.repository.completeLocalDependencyInventory = async (...args) => {
      const result = await complete(...args);
      ok(result === 'ready', 'Only fault a fully verified projection');
      a.requestInventory();
      return 'storage-unavailable';
    };
    m.trigger('resolved'); m.trigger('resolved');
    for (let n = 0; n < 6; n++) {
      ok(!await a.reconcile() && !a.hasSemanticDependencies(), 'No dependency authority after a failed proof');
      ok(!a.isWaitingForMetadata(), 'A storage failure must not report a metadata wait');
      equal(failuresReported, n + 1, 'Notify the visible status once after releasing the failed pass');
      ok(a.isSourceValidationIncomplete(), 'A failed proof stays distinguishable from active or settled work');
      const d = a.getRecoveryDiagnostics();
      equal(d.inventories.recent.at(-1).firstProofMiss, 'dependency-completion', 'Known failed closure');
      equal(d.sameRevisionRetries ?? 0, n, 'Count only actual unchanged retries');
      poll();
      ok(a.timer === null, 'A request from the failed pass and the next early poll both defer');
    }
    f.work.reset();
    f.repository.completeLocalDependencyInventory = complete;
    offset = 270000;
    poll();
    ok(a.timer === null && f.work.markdownEnumerations === 0, 'Delay reaches five minutes without a new scan');
    if (mode === 'change') {
      m.trigger('changed', owner);
    } else {
      offset = 310000;
      poll();
    }
    const end = now() + 10000;
    while (!a.hasSemanticDependencies() && now() < end) await new Promise(resolve => window.setTimeout(resolve, 25));
    ok(a.hasSemanticDependencies(), 'The changed owner or expired backoff resumed validation');
    ok(!a.isSourceValidationIncomplete(), 'The next verified projection clears the failure');
    equal(a.getRecoveryDiagnostics().sameRevisionRetries, mode === 'change' ? 5 : 6, 'A new event is not a same-input retry');
    return true;
  } finally {
    window.setTimeout = nativeTimeout;
    delete performance.now;
    f.close();
  }
}

for (const mode of ['change', 'expiry']) {
  test('unchanged broad validation failures avoid immediate retries (' + mode + ')', async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate('(' + reconcileUnchangedFailure.toString() + ')(' + JSON.stringify(mode) + ')'));
    } finally { await browser.cleanup(); }
  });
}

/** A live metadata event can arrive before the corresponding create event. An earlier catalog
 * must not silently settle the new pending file as an obsolete path. */
async function reconcileLateOwner() {
  const f = await fixture('late-live-owner'), a = f.acquisition, m = f.app.metadataCache;
  f.add('Note.md', 'Live');
  try {
    await f.acquire();
    ok(await a.reconcile() && a.hasSemanticDependencies(), 'Warm the current inventory');
    let fresh;
    const begin = f.repository.beginLocalDependencyInventoryProjection.bind(f.repository);
    f.repository.beginLocalDependencyInventoryProjection = (...args) => {
      if (!fresh) {
        fresh = f.add('New.md', 'New owner');
        m.trigger('changed', fresh);
      }
      return begin(...args);
    };
    m.trigger('resolved'); m.trigger('resolved');
    const first = await a.reconcile();
    const d = a.getRecoveryDiagnostics();
    ok(fresh && !d.staleOwnersRetired, 'Catalog disagreement cannot prove retirement');
    if (!first) ok(await a.reconcile(), 'Reacquire under the updated live catalog');
    ok(a.hasSemanticDependencies(), 'Dependencies ready only after the new owner is current');
    equal((await f.repository.inspect(fresh.path)).head?.state, 'complete', 'The live owner is durable');
    return true;
  } finally { f.close(); }
}

test('retired Markdown pending checks keep a late live owner', async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    assert(await browser.evaluate('(' + reconcileLateOwner.toString() + ')()'));
  } finally { await browser.cleanup(); }
});
