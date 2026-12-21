/**
 * Interrupt a broad source sweep at a real Chromium IndexedDB boundary. Production cache
 * backoff, native source comparison, body reads, projection closure and subsequent restarts
 * run without a substitute clock or transaction. The fixture owns the isolated browser profile.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {contributorBrowserBundle, contributorBrowserInitialize} from './support/contributorBrowserFixture.mjs';
import {chromiumHarness} from './support/browserTypeScript.mjs';

const bundle = await contributorBrowserBundle();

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
    const method = {projection: 'beginLocalDependencyInventoryProjection', ensure: 'ensureLocalDependencies', unsaved: 'replace',
      'last-ensure': 'ensureLocalDependencies', body: 'readBody', retirement: 'headPage',
      final: 'completeLocalDependencyInventory'}[mode] ?? 'inspectWithLocalDependencies';
    const original = r[method].bind(r);
    let projections = 0;
    r[method] = /** Abort a real native request at the chosen inventory step. */ async (...args) => {
      const inject = mode === 'projection' || mode === 'unsaved' && args[0].sourceId === paths[3] || mode === 'retirement' && args[2]?.retirementOnly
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

for (const mode of ['transient', 'projection', 'ensure', 'last-ensure', 'body', 'retirement', 'final',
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
