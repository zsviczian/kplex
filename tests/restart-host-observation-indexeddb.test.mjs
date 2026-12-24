/** Restart host equality reuses exact source activations. Known-file changes during a header
 * comparison recheck the edited owners. Contiguous local coordinate-only changes repeat only
 * the affected comparisons and reclose the projection. Verified own CAS receipts can bridge a
 * known interruption. Retired waves retain only durable progress and require a fresh proof.
 * A broad fallback consumes proven resolver notifications while preserving later edits and retries.
 * Family integrity remains checked on use. Native
 * count-map insertion order alone cannot invalidate otherwise identical source facts. Known
 * foreground replacements race real IndexedDB restart validation and must retain unrelated work.
 * Superseding a selected owner or its closing count lookup cannot skip exact current validation.
 * Broad retries may avoid decoding already-compared metadata, with a fresh owner selection
 * and ordinary final source validation on every successful retry. A constrained retry with
 * Unicode aliases and many literal locations measures actual metadata reads avoided.
 * Attributed moves, including a return to the same folder's original path, can resume
 * complete catalog pages with fresh in-place input checks.
 * Count discarded slots at the actual selection boundary, including between attempts when
 * foreground activations change the root without interrupting an in-flight lookup.
 * Smaller folder moves retain only checksum work that can be matched against the complete
 * current host fingerprint, including through resolver progress and fallback to a full inventory.
 * Closely spaced folder waves after repeated interruptions must share one restart admission.
 * A completely observed insertion and retirement may preserve unrelated ranges across attempts.
 * Clipping a shorter key range must neither lose its successor nor skip a new owner.
 * Interrupted opening-root reads must recover at most once without assuming source readiness. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {contributorBrowserBundle,contributorBrowserInitialize} from './support/contributorBrowserFixture.mjs';
import {chromiumHarness} from './support/browserTypeScript.mjs';
const bundle=await contributorBrowserBundle(['src/index/ForegroundWorkScheduler.ts','src/adapters/obsidian/startupDiagnostics.ts']);

/** Force an unrelated resolver invalidation after a successful metadata comparison, before
 * the first body selection. A subsequent unrelated pass must have a fresh attempt count. */
async function exerciseInterruptedComparison() {
  const M = window.sourceModules, name = 'inventory-comparison-interruption', count = 24;
  const open = async () => {
    const f = await fixture(name);
    for (let i = 0; i < count; ++i) f.add('Note' + i + '.md', 'Parents:: [[Note0]]');
    return f;
  };
  const seed = await open();
  try { await seed.acquire(); ok(await seed.acquisition.reconcile(), 'Warm the database'); }
  finally { seed.close(); }
  const f = await open(), a = f.acquisition, host = f.app.metadataCache;
  const scheduler = new M.ForegroundWorkScheduler({now: () => performance.now(), throttle: () => 'responsive',
    setTimeout: (callback, ms) => window.setTimeout(callback, ms), clearTimeout: id => window.clearTimeout(id)});
  const startup = new M.StartupDiagnostics();
  startup.begin(false);
  let interrupted = false, retry, navigation = false;
  try {
    a.inventoryPacing = scheduler;
    a.backgroundCheckpoint = () => scheduler.checkpoint();
    a.startupDiagnostics = startup;
    a.enableInventory();
    a.beginGraphPublication();
    a.inventoryProgress = () => {
      const active = a.getRecoveryDiagnostics().inventories.active;
      if (!active || active.phase !== 'host-metadata-comparison' || active.metadataCompared < 1) return;
      if (!interrupted) {
        interrupted = true;
        host.trigger('resolved');
      } else if (!retry && active.attempt === 2) {
        retry = startup.sourceRetry();
        const release = scheduler.begin(M.INDEX_WORK_PRIORITY.currentNode);
        window.setTimeout(() => { navigation = true; release(); }, 0);
      }
    };
    host.trigger('resolved');
    ok(!await a.reconcile() && interrupted && !a.hasSemanticDependencies(), 'No early authority');
    const first = a.getRecoveryDiagnostics().inventories.recent.at(-1);
    equal([first.attempt, first.phase, first.metadataCompared, first.visited, first.endCause],
      [1, 'host-metadata-comparison', 1, 0, 'scope-changed'], 'Record real progress before the source sweep');
    ok(await a.reconcile() && a.hasSemanticDependencies() && navigation, 'One current replacement passes navigation');
    equal([retry?.pass, retry?.reason, startup.sourceRetry()], [2, 'scope-changed', null], 'Only the live replacement explains its restart');
    const inventory = a.getRecoveryDiagnostics().inventories;
    equal(inventory.recent[0], first, 'A retired observer can never update its old counters');
    const second = inventory.recent[1], ms = second.sourceSweepMs;
    equal([inventory.active, inventory.recent.length, second.attempt, second.metadataCompared, second.visited],
      [null, 2, 2, count, count], 'Comparison and verification counts stay distinct');
    ok(second.readTransactions > 0 && second.writeTransactions > 0 && second.familyVisits > 0 && second.familyComparisons > 0,
      'Collect completed repository operations during the admitted interval');
    ok(ms.storagePending > 0 && ms.observationWrites > 0 && ms.fingerprint >= ms.fingerprintCheckpoint
      && ms.fingerprintCheckpoint >= ms.fingerprintIdle && ms.inventoryIdle >= ms.fingerprintIdle, 'Nested timing subsets');
    for (const kind of ['storage', 'validation']) {
      const pending = ms[kind+'Pending'], credited = ms[kind+'Credited'], uncredited = ms[kind+'Uncredited'];
      ok(pending > 0 && credited > 0 && uncredited >= 0 && Math.abs(credited + uncredited - pending) < 0.001,
        kind + ' wait totals distinguish time actually credited to the work slice');
    }
    host.trigger('resolved');
    ok(await a.reconcile(), 'New independent check');
    equal(a.getRecoveryDiagnostics().inventories.recent.at(-1).attempt, 1, 'Success ends the interruption sequence');
    equal([f.reads, f.parses, f.work.writes], [[], [], []], 'No reads, parses or replacement heads');
    return true;
  } finally { scheduler.close(); f.close(); }
}

test('interrupted comparisons retain bounded progress and release their storage and status observers', async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    assert(await browser.evaluate(`(${exerciseInterruptedComparison.toString()})()`));
  } finally { await browser.cleanup(); }
});

/** Interrupt the broad comparison twice. Host and storage changes occur between attempts.
 * Count production family reads independently from the diagnostic receipt. */
async function retryBroadComparison() {
  const paths = Array.from({length: 24}, /** Keep native ordering stable between restarts. */ (_, i) => 'Retry-' + i + '.md');
  /** Reopen the same real browser database with fresh synthetic native identities. */
  const open = async () => {
    const f = await fixture('broad-comparison-retry');
    for (const path of paths) f.add(path, '', {aliases: [path === paths[4] ? 'x'.repeat(2500) : 'Original']});
    return f;
  };
  const seed = await open();
  try { await seed.acquire(); ok(await seed.acquisition.reconcile(), 'Persist all sources'); }
  finally { seed.close(); }
  const f = await open(), a = f.acquisition, host = f.app.metadataCache, r = f.repository;
  try {
    const replay = r.visitCopiedMetadata.bind(r), visits = [[], [], []];
    r.visitCopiedMetadata = /** Count actual metadata transactions on the comparison path. */ (path, ...args) => {
      visits[a.activeInventoryReceipt.attempt - 1].push(path);
      return replay(path, ...args);
    };
    a.inventoryProgress = /** Retire at the end of one and then two overlapped batches. */ () => {
      const active = a.getRecoveryDiagnostics().inventories.active;
      if (active?.phase === 'host-metadata-comparison' && active.metadataCompared === [9, 17][active.attempt - 1]) {
        host.trigger('resolved');
      }
    };
    a.start();
    host.trigger('resolved');
    ok(!await a.reconcile() && !a.hasSemanticDependencies(), 'Initial scope retired');
    ok(a.restartMetadata?.owners.has(f.files.get(paths[0])) && !a.restartMetadata.owners.has(f.files.get(paths[4])),
      'Dense host inputs stay outside the retained comparison budget');
    f.metadata.get(paths[0]).frontmatter.aliases = ['Edited'];
    f.add(paths[1], '', {aliases: ['Original']});
    host.trigger('resolve', f.files.get(paths[5]));
    host.trigger('resolved');
    const previous = await r.inspect(paths[2], []);
    equal((await r.replace({sourceId: paths[2], physical: previous.head.physical, observation: previous.head.observation,
      expected: previous.expected, families: previous.head.families})).outcome, 'activated', 'Competing head activated');
    ok(!await a.reconcile() && !a.hasSemanticDependencies(), 'A partial retry never grants authority');
    // Damage an immutable family after its successful comparison. The global resolver pass
    // must still authenticate the stored bytes even for a retained equal comparison.
    const selected = await r.inspect(paths[3], []), db = await f.cache.open();
    const key = [paths[3], selected.head.families.metadata.revision, 'metadata', 0];
    const chunk = await value(db.transaction('sourceChunks').objectStore('sourceChunks').get(key));
    const data = chunk.data.replace('Original', 'Tampered');
    ok(data !== chunk.data && data.length === chunk.data.length, 'Equal-size damage injected');
    await edit(db, ['sourceChunks'], /** Change bytes without replacing their immutable selector. */
      tx => tx.objectStore('sourceChunks').put({...chunk, data}));
    ok(await a.reconcile() && a.hasSemanticDependencies(), 'Final scope closes all dependencies');
    const passes = a.getRecoveryDiagnostics().inventories.recent;
    equal(passes.map(/** Separate preliminary checks from subsequent acquisition. */ row => [row.metadataCompared, row.visited]),
      [[9, 0], [17, 0], [24, 24]], 'A full current sweep remains mandatory');
    equal(visits.map(/** Compare actual work per attempt. */ row => row.length), [9, 13, 9], 'Reuse unchanged comparisons across both interruptions');
    for (const i of [0, 1, 2, 4, 5]) ok(visits[1].includes(paths[i]), 'Changed, replaced and over-budget owners selected again');
    ok(visits[2].includes(paths[0]), 'Unreconciled alias changes still require old and new facts');
    equal(passes.map(/** Zeros have no optional receipt. */ row => row.metadataReused ?? 0), [0, 4, 15], 'Count only avoided repeated metadata decoding');
    equal(passes.map(/** Count oversized aliases independently from shared capacity. */ row => row.metadataOversize),
      [1, 1, 1], 'A large individual owner cannot consume the retry budget');
    const facts = [];
    for (const path of [paths[0], paths[3]]) equal(await r.visit(path, 'metadata',
      /** Collect repaired aliases from the new durable selections. */ rows => { facts.push(...rows); return true; }), 'ready', 'Authenticated metadata');
    equal(facts.filter(/** Exclude unrelated metadata. */ row => row.kind === 'alias').map(/** Compare actual durable aliases. */ row => row.value),
      ['Edited', 'Original'], 'Silent edit retained and damage repaired');
    equal([f.reads, f.parses, r.readers.size, r.decodeBytes], [[], [], 0, 0], 'No body work or retained readers');
    ok(!a.restartMetadata, 'The completed inventory released its comparison state');
    return true;
  } finally { f.close(); }
}

test('broad startup retries share only verified metadata comparisons across scope changes',
  /** Run against an isolated real IndexedDB database with the production source adapter. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(${retryBroadComparison})()`));
    } finally { await browser.cleanup(); }
  });

/** Cancel a global pass after an unchanged prefix larger than the retry budget. Reopen
 * real selections, silently change a literal position and an alias and count the avoided
 * metadata reads independently of the adapter. Verify that only those changes persist. */
async function constrainedMetadataRetry() {
  const paths = Array.from({length: 72}, /** Stable native order across all sessions. */ (_, i) => 'Próba-' + i + '.md');
  /** Recreate the same cache facts in fresh native objects over the last saved database. */
  const open = async (changed = false) => {
    const f = await fixture('restart-retry-limit');
    for (const path of paths) {
      f.add(path, '', {aliases: ['Original', 'Kérdés 🎨 ' + path]});
      const cache = f.metadata.get(path);
      cache.hostTags = ['#multi/level'];
      cache.links = Array.from({length: 6}, /** Include distinct positions even for repeated targets. */ (_, i) =>
        ({link: 'Próba-0', position: {start: {offset: i * 24, line: i}, end: {offset: i * 24 + 20, line: i}}}));
    }
    if (changed) change(f);
    return f;
  };
  /** Both in-place mutations preserve native object identity and source revision. */
  const change = f => {
    f.metadata.get(paths[0]).links[0].position.start.offset++;
    f.metadata.get(paths[1]).frontmatter.aliases[0] = 'Üdv';
  };
  const seed = await open();
  try { await seed.acquire(); ok(await seed.acquisition.reconcile(), 'Seed complete selections'); }
  finally { seed.close(); }
  const f = await open(), a = f.acquisition, host = f.app.metadataCache, r = f.repository;
  try {
    a.restartRetryLimit = 24 * 1024;
    const visits = [[], []], replay = r.visitCopiedMetadata.bind(r);
    r.visitCopiedMetadata = /** Measure actual family reads for each attempt. */ (path, ...args) => {
      visits[a.activeInventoryReceipt.attempt - 1].push(path);
      return replay(path, ...args);
    };
    a.inventoryProgress = /** Stop the first pass only, after seven overlapped batches. */ () => {
      const row = a.activeInventoryReceipt;
      if (row?.attempt === 1 && row.metadataCompared === 57) host.trigger('resolved');
    };
    a.start();
    host.trigger('resolved');
    ok(!await a.reconcile() && !a.hasSemanticDependencies(), 'Interrupted comparison grants no authority');
    const retained = paths.filter(/** Count occupied weak entries rather than trusting their reported size. */
      path => a.restartMetadata.owners.has(f.files.get(path)));
    ok(a.restartMetadata.used <= a.restartRetryLimit && retained.length >= 40 && retained.length < 57,
      'Bounded overlap must retain at least 40 of 57 link-heavy selections, retained ' + retained.length);
    change(f);
    ok(await a.reconcile() && a.hasSemanticDependencies(), 'Final authority after current validation');
    const [first, second] = a.getRecoveryDiagnostics().inventories.recent;
    equal([first.metadataRetained, first.metadataOverBudget, first.visited],
      [retained.length, 57 - retained.length, 0], 'Only exact, admitted comparisons survive');
    equal([second.metadataReused, second.metadataInvalidated, second.visited],
      [retained.length - 2, 2, 72], 'Recheck every physical selection and all final source owners');
    equal(visits.map(/** Count actual comparisons. */ v => v.length),
      [57, 72 - retained.length + 2], 'Hits bypass only copied metadata reads');
    ok(visits[1].includes(paths[0]) && visits[1].includes(paths[1]), 'A location and an alias each retire a comparison');
    equal(f.work.writes.sort(), ['replace:' + paths[0], 'replace:' + paths[1]], 'Only silent changes persist');
    equal([f.reads, f.parses, r.readers.size, r.decodeBytes], [[], [], 0, 0], 'No leaked readers or body work');
    ok(!a.restartMetadata, 'The last pass releases its retry state');
  } finally { f.close(); }
  for (let i = 0; i < 2; i++) {
    const warm = await open(true);
    try {
      ok(await warm.acquisition.reconcile() && warm.acquisition.hasSemanticDependencies(), 'Unchanged restart ' + i);
      equal([warm.work.writes, warm.work.visits, warm.reads, warm.parses], [[], [], [], []], 'No repeated repairs');
    } finally { warm.close(); }
  }
  return true;
}

test('bounded metadata retries reuse exact link-heavy selections without masking a silent host change',
  /** Exercise real Chromium storage through a cancelled comparison and two restarts. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(${constrainedMetadataRetry})()`));
    } finally { await browser.cleanup(); }
  });

/** Interrupt two real catalog passes with root-only native moves. Every owner has a distinct
 * alias, so a last-input digest memo alone cannot share any asynchronous checksums. */
async function retryFolderHeaders(mode) {
  const paged = mode.startsWith('paged'), sequence = mode === 'paged-sequence' || mode === 'paged-unowned';
  const returning = mode === 'paged-return', split = mode === 'paged-prefix-insert';
  const transient = mode.startsWith('paged-transient') || split, link = mode === 'paged-transient-link';
  const anchor = mode === 'paged-transient-anchor';
  const temporary = anchor ? 'Header255.md' : split ? 'A-temporary.md' : 'Temporary.md';
  const prose = mode.startsWith('paged-prose'), saves = new Map();
  const paths = Array.from({length: paged ? 520 : 32}, /** Keep the catalog order deterministic. */
    (_, i) => 'Header' + String(i).padStart(paged ? 3 : 2, '0') + '.md');
  if (returning) paths[519] = 'Original/Nested/Leaf.md';
  /** Recreate fresh host objects over the same Chromium database. */
  const open = async (folder, edited = false) => {
    const f = await fixture('restart-folder-headers'), vault = f.app.vault;
    // Field names participate in the exact checksum input, including a literal line break
    // and a lone surrogate. A lossy UTF-8 conversion would force unnecessary new digests.
    const fields = mode === 'unicode' ? {['Város\n标签🧭' + String.fromCharCode(0xd800)]: 'value'} : {};
    for (const path of paths) if (!anchor || path !== temporary) {
      f.add(path, '', {...fields, aliases: [edited && path === paths[sequence ? 519 : 3] ? 'Edited' : path]});
    }
    // The last native file is the first page's last key in IndexedDB order.
    // Removing it preserves every other ordinal while retiring the exact cursor.
    if (anchor && folder === 'Original') f.add(temporary, '', {aliases: ['Live']});
    for (const [path, saved] of saves) {
      Object.assign(f.files.get(path).stat, saved.stat);
      f.texts.set(path, saved.text);
    }
    const root = vault.getRoot(), parent = new window.ContributorFolder(), child = new window.ContributorFolder();
    Object.assign(parent, {path: folder, name: folder, parent: root, children: [child]});
    Object.assign(child, {path: folder + '/Nested', name: 'Nested', parent});
    if (returning) {
      const leaf = f.files.get(paths[519]);
      ok(root.children.pop() === leaf, 'The returning owner sorts last in both locations');
      leaf.parent = child;
      child.children.push(leaf);
    }
    root.children.push(parent);
    vault.getRoot = /** Keep the physical subtree in addition to the file fixtures. */ () => root;
    vault.getFolderByPath = /** A renamed path loses the original binding immediately. */ path =>
      path === '' || path === '/' ? root : path === parent.path ? parent : path === child.path ? child : null;
    vault.getAbstractFileByPath = /** Share current physical ownership across both lookup ports. */ path =>
      f.files.get(path) ?? vault.getFolderByPath(path);
    return {...f, root, parent, child};
  };
  const seed = await open('Original');
  try { await seed.acquire(); ok(await seed.acquisition.reconcile(), 'Seed closed observations'); }
  finally { seed.close(); }
  const f = await open('Original'), a = f.acquisition, host = f.app.metadataCache, r = f.repository;
  const {root, parent, child} = f;
  const fallback = mode === 'fallback' || mode === 'bounded';
  let moves = 0, checksums = 0, sweepChecksums = 0;
  const burst = mode === 'burst', compact = mode === 'compact', rearm = mode === 'rearm', global = mode === 'global';
  const steady = mode === 'paged-steady', destination = returning ? 'Original' : 'Final';
  const interruptions = steady ? [268, 517, 518] : paged ? [268, 517] : rearm ? [12, 22, 8] : [12, 22];
  const ranges = [], deletions = [];
  if (transient) {
    const tombstone = r.tombstone.bind(r);
    r.tombstone = /** Backpressure may queue the absence. Count actual durable commits separately. */ async (...args) => {
      const result = await tombstone(...args);
      deletions.push(result.outcome);
      return result;
    };
  }
  if (mode === 'paged-unowned') {
    const replace = r.replace.bind(r);
    r.replace = /** Lose source-writer attribution without changing the transaction or counters. */
      (input, ...args) => replace({...input, restartWriter: undefined}, ...args);
  }
  if (paged) {
    const read = r.headPage.bind(r);
    r.headPage = /** Count actual durable range selections, including retries. */ (after, limit, options) => {
      if (options?.hostObservations && !options.sourceId) ranges.push(after);
      return read(after, limit, options);
    };
  }
  const M = window.sourceModules;
  const scheduler = burst && new M.ForegroundWorkScheduler({now: () => performance.now(), throttle: () => 'responsive',
    setTimeout: (callback, ms) => window.setTimeout(callback, ms), clearTimeout: id => window.clearTimeout(id)});
  let retainedBytes = 0, digestBytes = 0;
  /** Count actual discarded owners once per reason, with no mutable diagnostics alias. */
  const verifyDiscards = expected => {
    const report = a.getRecoveryDiagnostics(), detail = report.restartHeaderDiscards;
    if (!report.restartHeadersDiscarded) {
      equal([detail, Object.keys(expected).length], [undefined, 0], 'Omit breakdown without discarded work');
      return;
    }
    ok(!!detail, 'Record the reason for discarded headers');
    equal(Object.fromEntries(Object.entries(detail).filter(([, value]) => value)), expected, 'Exclusive reason counts');
    equal(Object.values(detail).reduce((sum, value) => sum + value, 0), report.restartHeadersDiscarded,
      'Every discarded slot explained once');
    detail.sequence = -1;
    ok(a.getRecoveryDiagnostics().restartHeaderDiscards.sequence >= 0, 'Detached discard statistics');
  };
  try {
    a.start();
    if (rearm) a.enableInventory();
    if (scheduler) {
      let held = false;
      a.backgroundCheckpoint = /** Force a real foreground hold during the first header page. */ delay => {
        if (delay && !held) {
          held = true;
          window.setTimeout(scheduler.begin(M.INDEX_WORK_PRIORITY.currentNode), 15);
        }
        return scheduler.checkpoint(M.INDEX_WORK_PRIORITY.background, false, delay);
      };
    }
    if (mode === 'bounded' || compact) {
      equal(a.restartRetryLimit, 2 * 1024 * 1024, 'Desktop retry budget in bytes');
      a.restartRetryLimit = 8192;
      a.inventoryProgress = /** Force both maps to fill in this small real inventory. */ () => {
        digestBytes = Math.max(digestBytes, a.restartDigests?.used ?? 0);
        retainedBytes = Math.max(retainedBytes, (a.restartDigests?.used ?? 0) + (a.restartMetadata?.used ?? 0));
      };
    }
    const borrow = () => a.borrowHydratingFolders({filesByPath: new Map(f.files), folderPaths: new Set(['', parent.path, child.path])},
      new Map([root, parent, child].map(/** Capture native membership before the first move. */ folder =>
        [folder, {path: folder.path, children: folder.children.length}])));
    let release = borrow();
    const digest = r.observationDigest.bind(r), observe = a.hostObservationDigest.bind(a);
    r.observationDigest = /** Count actual host checksum requests separately from the adapter counters. */ input => {
      if (input.startsWith('[1,[')) {
        if (a.restartInventoryChecked) sweepChecksums++;
        else checksums++;
      }
      return digest(input);
    };
    a.hostObservationDigest = /** Fire after an initial prefix, then after a longer overlapping prefix. */ (file, ...args) => {
      if (file.path === paths[interruptions[moves]]) {
        if (mode === 'resolve' || steady) {
          // A fresh resolver wave bumps every native revision even though the input may agree.
          for (const path of paths.slice(0, paths.indexOf(file.path))) host.trigger('resolve', f.files.get(path));
        }
        // Force actual uncovered membership. A digest hit cannot restore header authority.
        if (fallback && moves === 1) release();
        const oldPath = parent.path;
        parent.path = parent.name = ++moves === 1 ? 'Middle' : moves === 2 && (burst || rearm || steady) ? 'Later' : destination;
        child.path = parent.path + '/Nested';
        if (returning) {
          const leaf = child.children[0], from = leaf.path;
          leaf.path = child.path + '/' + leaf.name;
          for (const map of [f.files, f.texts, f.metadata]) {
            map.set(leaf.path, map.get(from));
            map.delete(from);
          }
        }
        f.app.vault.trigger('rename', parent, oldPath);
        host.trigger('resolved');
      }
      return observe(file, ...args);
    };
    if (prose || sequence || transient) a.beginGraphPublication();
    for (let i = 0; i < (steady ? 3 : 2); i++) {
      ok(!await a.reconcile() && !a.hasSemanticDependencies(), 'Moving tree retires the captured proof');
      equal(moves, i + 1, 'Real folder move interrupted the comparison');
      if (returning) equal(a.getRecoveryDiagnostics().folderProofFailure, null,
        'The original tree returning to its path is still accounted for');
      if (paged) {
        ok(a.restartPages?.held.size && r.coordinateWindow, 'Only the connection observer spans the interrupted attempt');
        ok(a.restartPages.used <= a.restartRetryLimit / 4 && a.remainingRestartBytes() >= 0, 'Shared retry memory ceiling');
        if (mode === 'paged-pause') {
          a.pauseInventory();
          ok(!a.restartPages && !a.restartDigests && !r.coordinateWindow && !a.hasQueuedRestartRetry(), 'Pause releases parked progress');
          equal(a.getRecoveryDiagnostics().restartHeadersDiscarded, 256, 'One paused page discarded');
          verifyDiscards({lifecycle: 256});
          return true;
        }
      }
      if (transient) {
        // A prefix insertion shifts every subsequent cursor boundary. Add it only
        // after both ranges are retained, then retire it before the next selection.
        if (!anchor && i === (split ? 1 : 0)) {
          const file = f.add(temporary, '', {aliases: ['Live']});
          root.children.push(file);
          f.app.vault.trigger('create', file);
          host.trigger('changed', file);
          host.trigger('resolved');
          ok((await a.acquire(file, M.parseBodyMetadata(''), () => true, true)).saved, 'Activate an inserted owner');
          if (mode === 'paged-transient-coordinate' || mode === 'paged-transient-gap') {
            const peer = mode === 'paged-transient-gap' ? new M.KplexIndexedDbCache('restart-folder-headers') : null;
            try {
              const moved = peer?.sources ?? r;
              equal(await moved.ensureLocalDependencies(paths[516], 27, 27), 'ready', 'Intervening coordinate change');
            } finally { peer?.close(); }
          }
        }
        if (i) {
          const file = f.files.get(temporary);
          if (link) {
            const text = 'Parent:: [[Header001]]';
            file.stat.mtime++;
            file.stat.size = text.length;
            f.texts.set(file.path, text);
            f.app.vault.trigger('modify', file);
            host.trigger('changed', file);
            host.trigger('resolved');
            ok((await a.acquire(file, M.parseBodyMetadata(text), () => true, true)).saved, 'Change the dependency membership');
          }
          root.children.splice(root.children.indexOf(file), 1);
          f.files.delete(temporary);
          f.metadata.delete(temporary);
          f.app.vault.trigger('delete', file);
          host.trigger('resolved');
          await a.states.get(file).impact;
        }
        continue;
      }
      if (prose) {
        const path = paths[i && mode === 'paged-prose-prefix' ? 3 : 519], file = f.files.get(path);
        const text = 'Fresh prose ' + i;
        file.stat.mtime++;
        file.stat.size = text.length;
        f.texts.set(path, text);
        f.app.vault.trigger('modify', file);
        host.trigger('changed', file);
        host.trigger('resolved');
        ok((await a.acquire(file, M.parseBodyMetadata(text), () => true, true)).saved, 'Real parked save');
        saves.set(path, {text, stat: {...file.stat}});
        continue;
      }
      if (sequence) {
        const path = paths[519], file = f.files.get(path);
        f.metadata.get(path).frontmatter.aliases[0] = i ? 'Edited' : 'Intermediate';
        host.trigger('changed', file);
        ok((await a.acquire(file, M.parseBodyMetadata(''), () => true, true)).saved,
          'Foreground source activation advances the root while the comparison is parked');
        continue;
      }
      if (!i) {
        equal(a.inventoryAdmission.quietMs, 1000, 'An isolated interruption retains the ordinary delay');
        if (!paged) f.metadata.get(paths[3]).frontmatter.aliases[0] = 'Edited';
        if (mode === 'paged-root') {
          equal(await r.ensureLocalDependencies(paths[4], 50, 50), 'ready', 'Real intervening projection CAS');
        }
      } else if (paged) {
        if (!steady) f.metadata.get(paths[3]).frontmatter.aliases[0] = 'Edited';
      } else host.trigger('changed', f.files.get(paths[5]));
    }
    if (global) {
      const deadline = a.inventoryAdmission.deadline;
      equal(a.inventoryAdmission.quietMs, 2000, 'Awaiting the second retry');
      const closing = a.reconcile();
      host.trigger('resolve', undefined);
      host.trigger('resolved');
      equal([a.inventoryAdmission.quietMs, a.inventoryAdmission.deadline, a.hasSemanticDependencies()],
        [1000, deadline, false], 'An unexplained resolver wave restores the ordinary global delay and fences sources');
      ok(await closing && a.hasSemanticDependencies(), 'Current global verification closes');
      equal(a.getRecoveryDiagnostics().inventories.recent.map(row => row.visited), [32], 'One full current verification');
      release();
      return true;
    }
    if (rearm) {
      equal(a.inventoryAdmission.quietMs, 2000, 'Second header interruption allows another related move');
      const closing = a.flush(), joined = a.reconcile();
      const enabled = a.pauseInventory();
      equal(await Promise.all([closing, joined]), [false, false], 'Pause releases both waiting callers');
      ok(enabled && !a.inventoryAdmission && !a.restartDigests && !a.hasSemanticDependencies(), 'No stale authority');
      release();
      a.resumeInventory(enabled);
      release = borrow();
      ok(!await a.reconcile() && !a.hasSemanticDependencies(), 'Resumed source remains fenced across a new move');
      equal([moves, a.inventoryAdmission.quietMs], [3, 1000], 'Prior interruptions do not delay the new series');
    }
    if (burst) {
      // Extend the third comparison if it opens too early, so the baseline deterministically
      // retires a real prefix even in a small vault. Never block the current replacement.
      const owner = a.hostObservationDigest.bind(a);
      let resume;
      const barrier = new Promise(done => {resume = done;});
      a.hostObservationDigest = async (file, ...args) => {
        if (file.path === paths[18] && parent.path === 'Later') await barrier;
        return owner(file, ...args);
      };
      const deadline = a.inventoryAdmission.deadline;
      ok(deadline <= performance.now() + 4000, 'Unchanged upper bound');
      const closing = a.flush(), joined = a.reconcile();
      ok(await a.readBody(f.files.get(paths[6])), 'Local access during a retry');
      await new Promise(done => window.setTimeout(done, 1200));
      const before = a.getRecoveryDiagnostics().restartOwnersExamined;
      const old = parent.path;
      parent.path = parent.name = 'Final';
      child.path = 'Final/Nested';
      f.app.vault.trigger('rename', parent, old);
      host.trigger('resolved');
      const extended = a.inventoryAdmission?.deadline;
      resume();
      equal(await Promise.all([closing, joined]), [true, true], 'Both callers obtain the final proof');
      equal(before, 36, 'The late move does not restart another prefix');
      equal(extended, deadline, 'Coalescing does not extend the hard deadline');
    } else ok(await a.reconcile(), 'Fresh native scope closes');
    ok(a.hasSemanticDependencies(), 'Final authority');
    release();
    const d = a.getRecoveryDiagnostics();
    if (burst) {
      const ms = d.restartTiming;
      equal([ms.attempts, ms.interruptedAttempts, ms.coalescedEvents], [3, 2, 1], 'One wait shared by both callers');
      ok(ms.quietMs > 0 && ms.totalMs >= ms.interruptedMs && ms.interruptedMs > 0, 'Bounded retry timing');
      ok(ms.headerReadMs > 0 && ms.validationMs > 0 && ms.dependencyMs > 0 && ms.validationMs >= ms.checkpointMs
        && ms.checkpointMs > ms.idleMs && ms.idleMs > 0, 'Independent storage, dependency and host measurements');
      ok(Math.abs(ms.totalMs - ms.headerReadMs - ms.validationMs - ms.dependencyMs) < 0.001, 'No time counted twice');
      ms.attempts = -1;
      equal(a.getRecoveryDiagnostics().restartTiming.attempts, 3, 'Returned timing is detached');
    }
    if (transient) {
      ok(!d.inventories.recent.length && !a.restartPages && !r.coordinateWindow, 'No broad sweep or retained state');
      const writes = anchor ? [] : ['replace:' + temporary];
      if (link) writes.push('replace:' + temporary);
      equal([f.reads, f.parses, f.work.writes], [[], [], [...writes, ...deletions.map(() => 'tombstone:' + temporary)]], 'Only the temporary owner changed');
      ok(deletions.length <= 2 && deletions.at(-1) === 'activated' && (deletions.length === 1 || deletions[0] === 'unsaved'),
        'One tombstone with at most one queued retry');
      const gap = mode === 'paged-transient-gap';
      equal([d.restartHeadersReused, d.restartHeadersDiscarded], [split || anchor ? 256 : 512, split || gap || anchor ? 256 : 0],
        'Keep unaffected catalog pages ' + JSON.stringify([ranges, d.restartSequenceContinuations, d.restartOwnersRepeated]));
      const changes = d.restartRangeChanges;
      equal([changes.continued, changes.insertions, changes.retirements, changes.coordinates, changes.projectionGap],
        [split || gap || anchor ? 1 : 2, gap || anchor ? 0 : 1, 1, Number(mode === 'paged-transient-coordinate'), Number(gap)],
        'Only fully observed intervals can preserve ranges');
      equal([ranges.length, d.restartOwnersRepeated], [split ? 8 : gap || anchor ? 7 : 6, gap ? 787 : anchor ? 530 : 531],
        'Fresh bound closes at the retained successor with no duplicate header checks');
      changes.continued = -1;
      ok(a.getRecoveryDiagnostics().restartRangeChanges.continued > 0, 'Detached interval statistics');
    } else if (prose || mode === 'paged-sequence') {
      const prefix = mode === 'paged-prose-prefix';
      // The first prose save predates any comparison of this file and has no proof
      // of its former identity. Metadata-only alias changes retain that physical proof.
      equal(ranges, [null, paths[255], ...(prose ? [null] : []), paths[255], paths[511], ...(prefix ? [null] : []), paths[511], paths[519]],
        'Reread unproved intervals and only the changed range of a proved interval');
      equal([d.restartSequenceContinuations, d.restartHeaderResumes, d.restartHeadersReused,
        d.restartHeadersDiscarded, d.restartOwnersRepeated],
        [prose ? 1 : 2, prose ? 1 : 2, prefix ? 256 : 512, prefix ? 512 : prose ? 256 : 0, prose ? 787 : 531],
        'Every retained owner is compared in the last pass');
      verifyDiscards(prose ? {sequence: prefix ? 512 : 256} : {});
      if (prose) equal(d.restartRangeChanges.ownerChanged, 1, 'An unproven incarnation cannot carry a page forward');
      for (const path of saves.keys()) ok(a.pendingGraphSources()?.has(path), 'Graph still owes the live owner');
      ok(a.pendingGraphSources()?.has(paths[519]), 'Retain the actual changed owner');
      equal([f.reads, f.parses, f.work.writes], [[], [], ['replace:' + paths[519], 'replace:' + paths[prefix ? 3 : 519]]],
        'Only the actual foreground saves committed');
      ok(!a.restartPages && !r.coordinateWindow && !d.inventories.recent.length, 'Release all proof state');
    } else if (sequence) {
      equal(ranges, [null, paths[255], null, paths[255], paths[511], null, paths[255], paths[511], paths[519]],
        'Each new source selection reads the header ranges under its own root');
      equal([d.restartHeaderResumes, d.restartHeadersReused, d.restartHeadersDiscarded,
        d.restartRootSequenceChanges, d.restartRootProjectionChanges, d.restartOwnersRepeated], [0, 0, 768, 0, 0, 787],
        'Between-attempt writes are distinct from supersessions within an attempt');
      verifyDiscards({sequence: 768});
      equal(d.restartRangeChanges.sequenceGap, 2, 'No source-writer attribution');
      ok(!a.restartPages && !r.coordinateWindow && !d.inventories.recent.length, 'Release all page and connection observers');
    } else if (steady) {
      verifyDiscards({});
      equal(ranges, [null, paths[255], paths[255], paths[511], paths[511], paths[511], paths[519]],
        'Three moves continue the unseen catalog suffix');
      equal([d.restartHeaderResumes, d.restartHeadersReused, d.restartHeadersDiscarded,
        d.restartOwnersExamined, d.restartOwnersRepeated], [3, 512, 0, 1058, 538],
        'Prior passes examined 1,826 owners with 1,306 repeats in this sequence');
      ok(!a.restartPages && !r.coordinateWindow && !d.inventories.recent.length, 'Release all page and connection observers');
    } else if (paged) {
      const root = mode === 'paged-root';
      equal(ranges, [null, paths[255], ...(root ? [null] : []), paths[255], paths[511], paths[511], paths[519], null],
        'Finish unseen pages first, reselect the silently edited page and keep unrelated headers');
      equal([d.restartHeaderResumes, d.restartHeadersReused, d.restartHeadersDiscarded],
        [root ? 1 : 2, 256, root ? 512 : 256], 'Only proven headers resume under the same dependency root');
      verifyDiscards(root ? {projection: 256, nativeMismatch: 256} : {nativeMismatch: 256});
      ok(!a.restartPages && !r.coordinateWindow && !d.inventories.recent.length, 'Release all page and connection observers');
    } else if (rearm) {
      equal([d.restartOwnersExamined, d.restartOwnersRepeated, d.inventories.recent.length], [77, 45, 0],
        'The new admission independently verifies every owner');
    } else if (fallback) {
      equal(d.inventories.recent.map(row => [row.trigger, row.metadataCompared, row.visited]),
        [['uncovered-non-file', 32, 32]], 'Only the current broad sweep can restore authority after membership was lost');
      equal([d.restartOwnersExamined, d.restartOwnersRepeated], [36, 13], 'Both interrupted prefixes were rechecked');
      if (mode === 'bounded') {
        ok(digestBytes > 0 && digestBytes <= 6144, 'Reserve room for broad metadata comparisons');
        ok(retainedBytes > digestBytes && retainedBytes <= 8192, 'Both weak maps share one admission limit');
        equal(checksums + sweepChecksums + d.restartDigestReuses, 67, 'Capacity only changes digest dispatch');
        ok(d.restartDigestReuses > 0 && d.restartDigestReuses < 31, 'Unretained owners fall back to ordinary hashing');
      } else {
        equal([checksums, sweepChecksums, d.restartDigestReuses], [23, 13, 31],
          'Each exact prefix checksum is reusable in the ordinary sweep, except changed and superseded owners');
      }
    } else {
      equal([d.restartOwnersExamined, d.restartOwnersRepeated, d.inventories.recent.length], [68, 36, 0],
        'Every selected owner and interrupted owner is still checked');
      if (compact) {
        equal(checksums + d.restartDigestReuses, 66, 'Budget cannot skip owner verification');
        ok(digestBytes <= 6144 && d.restartDigestReuses >= 24, 'At least 24 exact reuses within the digest share');
      } else equal([checksums, d.restartDigestReuses], [35, 31], 'Unchanged prefixes share checksums while changed inputs and revisions are recomputed');
    }
    const writes = sequence ? ['replace:' + paths[519], 'replace:' + paths[519]] : steady ? [] : ['replace:' + paths[3]];
    if (returning) writes.unshift('replace:' + paths[519], 'tombstone:Middle/Nested/Leaf.md');
    if (!prose && !transient) equal([f.reads, f.parses, f.work.writes], [[], [], writes], 'Only changed aliases and the moved note need writes');
    ok(!a.restartDigests && !a.restartMetadata, 'No retained memo after header or inventory handoff');
  } finally { if (scheduler) scheduler.close(); f.close(); }
  for (let i = 0; i < 2; i++) {
    const warm = await open(destination, !steady && !prose && !transient);
    try {
      ok(await warm.acquisition.reconcile() && warm.acquisition.hasSemanticDependencies(), 'Unchanged restart ' + i);
      const ms = warm.acquisition.getRecoveryDiagnostics().restartTiming;
      equal([ms.attempts, ms.interruptedAttempts, ms.coalescedEvents, ms.quietMs], [1, 0, 0, 0], 'Clean restart does not wait');
      equal([warm.work.writes, warm.work.visits, warm.reads, warm.parses], [[], [], [], []], 'The selected owners stay current');
    } finally { warm.close(); }
  }
  return true;
}

for (const mode of ['ordinary', 'resolve', 'fallback', 'bounded', 'burst', 'compact', 'unicode', 'rearm', 'global',
  'paged', 'paged-return', 'paged-root', 'paged-steady', 'paged-pause', 'paged-sequence', 'paged-unowned', 'paged-prose', 'paged-prose-prefix',
  'paged-transient', 'paged-prefix-insert', 'paged-transient-coordinate', 'paged-transient-gap', 'paged-transient-link',
  'paged-transient-anchor']) test('folder moves reuse verified header digests only for current inputs (' + mode + ')',
  /** Exercise real storage and the native folder event owner through two supersessions. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(${retryFolderHeaders})('${mode}')`));
    } finally { await browser.cleanup(); }
  });

/** Exercise real counts and native events before the first header. An activation that has
 * not finished applying its dependency rows cannot authorize a single owner on its own. */
async function exerciseOpeningRoot(mode) {
  const M = window.sourceModules, name = 'restart-opening-' + mode, path = 'A.md';
  const active = mode === 'active', journal = active || mode === 'journal' || mode === 'retired';
  const fallback = mode === 'stalled' || mode === 'retired';
  const prior = 'https://before.example/item', next = 'https://after.example/item';
  let text = journal ? prior : 'Original', stat;
  /** Faithfully reopen the physical files over the same store. */
  const open = async () => {
    const f = await fixture(name);
    const file = f.add(path, text);
    f.add('B.md');
    f.add('C.md');
    if (stat) Object.assign(file.stat, stat);
    return f;
  };
  const seed = await open();
  try { await seed.acquire(); ok(await seed.acquisition.reconcile(), 'Seed complete counts'); }
  finally { seed.close(); }
  const f = await open(), a = f.acquisition, r = f.repository, file = f.files.get(path);
  const lookup = r.lookupLocalDependencyCounts.bind(r), validate = r.validateLocalDependencies.bind(r);
  let release, writing;
  let failures = 0, changes = 0;
  /** A membership change selects a real repair journal. Prose leaves the primary counts intact. */
  const save = async () => {
    text = journal ? next : text + '\nMore prose ' + changes;
    file.stat.mtime++;
    file.stat.size = text.length;
    stat = {...file.stat};
    f.texts.set(path, text);
    f.app.vault.trigger('modify', file);
    f.app.metadataCache.trigger('changed', file);
    f.app.metadataCache.trigger('resolved');
    ok((await a.acquire(file, M.parseBodyMetadata(text), () => true, true)).saved, 'Actual activation');
    ok(!a.hasSemanticDependencies(), 'No premature restart authority');
  };
  try {
    a.start();
    a.beginGraphPublication();
    if (active) {
      const repair = r.repairLocalDependencies.bind(r);
      let held;
      const admitted = new Promise(resolve => { held = resolve; });
      const barrier = new Promise(resolve => { release = resolve; });
      r.repairLocalDependencies = /** Pause the genuine writer until the first opening lookup sees it. */ async (...args) => {
        held();
        await barrier;
        return repair(...args);
      };
      writing = save();
      await Promise.race([admitted, writing]);
    } else if (journal) {
      const repair = r.repairLocalDependencies;
      r.repairLocalDependencies = /** Stop immediately after selecting the new owner. */ async () => 'cancelled';
      try { await save(); } finally { r.repairLocalDependencies = repair; }
      const db = await f.cache.open(), key = M.SOURCE_LOCAL_DEPENDENCY_STATE_KEY;
      equal((await value(db.transaction('meta').objectStore('meta').get(key))).pending, 1, 'Selected journal remains');
      if (mode === 'retired') a.pendingKnownFiles.delete(file);
    } else {
      r.validateLocalDependencies = /** Supersede one or two consecutive selected count roots. */ async (...args) => {
        if (args[3] && changes < (mode === 'stalled' ? 2 : 1)) {
          changes++;
          if (mode === 'stalled') equal(await r.ensureLocalDependencies('B.md', 77 + changes, 88), 'ready', 'Competing coordinate change');
          else await save();
        }
        return validate(...args);
      };
    }
    r.lookupLocalDependencyCounts = /** Count actual blocked selections before any source header read. */ async (...args) => {
      const result = await lookup(...args);
      if (result.outcome !== 'ready') {
        failures++;
        release?.();
      }
      return result;
    };
    let ready = await a.reconcile();
    await writing;
    const d = a.getRecoveryDiagnostics();
    equal(d.inventories.recent.length, Number(fallback), 'No inventory for a recoverable opening root ' + JSON.stringify(d.restartRootFailures));
    if (!ready && fallback) ready = await a.reconcile();
    ok(ready && a.hasSemanticDependencies(), 'Current proof closes ' + JSON.stringify([d.restartOutcome, failures, d.restartRootFailures]));
    const stats = d.restartRootFailures;
    equal([failures, d.restartRootUnavailable, stats?.retries, stats?.recovered],
      [mode === 'stalled' ? 2 : 1, failures, mode === 'retired' ? 0 : 1, Number(!fallback)],
      'A second race or missing native receipt retains broad recovery');
    equal([stats.openingPending, stats.openingSuperseded], journal ? [1, 0] : [0, failures], 'Exact cause');
    equal([stats.joined, stats.repaired], [Number(active), Number(mode === 'journal')], 'Only qualified live work finishes');
    stats.openingPending = 99;
    ok(a.getRecoveryDiagnostics().restartRootFailures.openingPending !== 99, 'Detached root breakdown');
    if (!fallback) {
      equal([f.reads, f.parses, f.work.writes, d.restartOwnersExamined], [[], [], ['replace:' + path], 3],
        'Read each current owner once without replaying the source');
      ok(a.pendingGraphSources()?.has(path), 'Keep unpublished graph obligation');
    }
    if (journal) {
      const urls = await lookup([M.sourceLocalDependencyKey('node', prior), M.sourceLocalDependencyKey('node', next)], () => true, true);
      equal(urls.value?.counts.map(row => row.owners), [0, 1], 'Only the current URL owns a dependency');
    }
  } finally { release?.(); f.close(); }
  for (let n = 0; n < 2; n++) {
    const warm = await open();
    try {
      ok(await warm.acquisition.reconcile() && warm.acquisition.hasSemanticDependencies(), 'Warm closure ' + n);
      const d = warm.acquisition.getRecoveryDiagnostics();
      equal([d.restartOwnersExamined, d.inventories.recent.length, d.restartRootUnavailable], [3, 0, 0], 'No recurring recovery');
      equal([warm.work.writes, warm.work.visits, warm.reads, warm.parses], [[], [], [], []], 'No repeated repair');
      if (journal) {
        const urls = await warm.repository.lookupLocalDependencyCounts([M.sourceLocalDependencyKey('node', prior),
          M.sourceLocalDependencyKey('node', next)], () => true, true);
        equal(urls.value?.counts.map(row => row.owners), [0, 1], 'No stale URL after warm restart');
      }
    } finally { warm.close(); }
  }
  return true;
}

for (const mode of ['superseded', 'stalled', 'active', 'journal', 'retired']) test('opening restart root: ' + mode,
  /** Verify actual IndexedDB proof selection and clean up each independent browser. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(${exerciseOpeningRoot})('${mode}')`));
    } finally { await browser.cleanup(); }
  });

test('header ranges report lost retry and connection context separately from native mismatches',
  /** Interrupt the first unseen range using actual native events or an independently opened
   * database handle. Cancellation must discard each fully compared page exactly once. */
  async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(async () => {
        const name = 'restart-header-context', M = sourceModules;
        const open = async () => {
          const f = await fixture(name);
          for (let i = 0; i < 260; i++) f.add('Note-' + i + '.md');
          return {...f, image: f.add('Image.png')};
        };
        const seed = await open();
        try { await seed.acquire(); ok(await seed.acquisition.reconcile(), 'Seed current durable heads'); }
        finally { seed.close(); }
        for (const reason of ['noRetry', 'resolver', 'connection', 'environment', 'rootUnavailable', 'proofRejected']) {
          const f = await open(), a = f.acquisition, r = f.repository;
          const peer = reason === 'connection' ? new M.KplexIndexedDbCache(name) : null;
          const fallback = reason === 'rootUnavailable' || reason === 'proofRejected';
          try {
            const read = r.headPage.bind(r);
            let interrupted = false;
            r.headPage = async (after, limit, options) => {
              if (!after || !options?.hostObservations || interrupted) return read(after, limit, options);
              interrupted = true;
              equal(a.restartPages.held.size, 1, 'Real complete page before interruption');
              const open = r.storage.open;
              if (peer) r.storage.open = () => peer.open();
              let result;
              try { result = await read(after, limit, options); }
              finally { r.storage.open = open; }
              if (reason === 'rootUnavailable') {
                // Lose only the closing count selection. The ordinary broad fallback still
                // uses the real database and must establish its own complete proof.
                const lookup = r.lookupLocalDependencyCounts;
                r.lookupLocalDependencyCounts = async () => {
                  r.lookupLocalDependencyCounts = lookup;
                  return {outcome: 'unavailable', reason: 'superseded'};
                };
              } else if (reason === 'proofRejected') return {...result, hostObservations: []};
              else if (reason === 'resolver') f.app.metadataCache.trigger('resolve', undefined);
              else if (reason === 'environment') a.markContributorHostChange('environment');
              else f.app.vault.trigger('modify', f.image);
              return result;
            };
            const ready = await a.reconcile();
            const report = a.getRecoveryDiagnostics();
            equal([interrupted, ready, a.hasSemanticDependencies(), report.inventories.recent.length],
              [true, fallback, fallback, Number(fallback)], 'Only a new proof can close the interrupted scope');
            equal([report.restartHeadersDiscarded, report.restartHeaderDiscards?.[reason], report.restartHeaderResumes],
              [256, 256, 0], 'Explain the actual discard for ' + reason + ' ' + JSON.stringify(report.restartHeaderDiscards));
            ok(!a.restartPages && !r.coordinateWindow, 'All discarded state released');
            equal([f.reads, f.parses, f.work.writes], [[], [], []], 'No body acquisition or extra disk mutation');
          } finally { peer?.close(); f.close(); }
        }
        return true;
      })()`));
    } finally { await browser.cleanup(); }
  });

test('known file bursts during restart headers revisit only edited owners and close under current coordinates',
 /** Inject several native events before, during and after their owners' checks and during the final root read. */async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const name='restart-header-burst',first=await fixture(name),paths=Array.from({length:48},(_,i)=>'Owner'+String(i).padStart(2,'0')+'.md');
   for(const path of paths)first.add(path,'',{aliases:['Original '+path]});
   try{await first.acquire();ok(await first.acquisition.reconcile(),'Seed closed observations');}finally{first.close();}
   const f=await fixture(name),a=f.acquisition,r=f.repository;
   for(const path of [...paths].reverse())f.add(path,'',{aliases:['Original '+path]});
   const observed=[],digest=a.hostObservationDigest.bind(a),lookup=r.lookupLocalDependencyCounts.bind(r);
   const notify=i=>f.app.metadataCache.trigger('changed',f.files.get(paths[i]));
   let roots=0;
   a.hostObservationDigest=async(file,...args)=>{
    const result=await digest(file,...args);
    if(a.restartInventoryChecked||observed.includes(file.path)){if(!a.restartInventoryChecked)observed.push(file.path);return result;}
    observed.push(file.path);
    if(file.path===paths[12]){notify(2);notify(2);notify(45);}
    if(file.path===paths[20]){f.metadata.get(paths[4]).frontmatter.aliases=['New alias'];notify(4);}
    if(file.path===paths[30]){f.texts.set(paths[6],'Parents:: [[Fresh]]');f.app.vault.trigger('modify',f.files.get(paths[6]));}
    if(file.path===paths[40])notify(40);
    return result;
   };
   r.lookupLocalDependencyCounts=async(...args)=>{
    const result=await lookup(...args);
    if(args[2]&&++roots===2)notify(8);
    return result;
   };
   try{
    ok(await a.reconcile()&&a.hasSemanticDependencies(),'One inventory owner closes through all header events');
    const diagnostics=a.getRecoveryDiagnostics();
    equal(diagnostics.inventories.recent,[],'No broad fallback');
    equal(diagnostics.restartInterruption,'known-file','Only file-local signals');
    equal([diagnostics.restartHeaderInterruptions,diagnostics.restartOwnersRetained],[7,43],'Every event and retained comparison reported once');
    for(const [i,path] of paths.entries())equal(observed.filter(other=>other===path).length,[2,4,6,8,40].includes(i)?2:1,'Exact check count for '+path);
    equal([diagnostics.restartOwnersExamined,diagnostics.restartOwnersRepeated],[53,5],'Only repeated owner comparisons counted');
    equal(f.reads,[paths[6]],'Only a real body edit reads Markdown');
    equal(f.parses.length,1,'Only a real body edit parses Markdown');
    equal(f.work.writes.sort(),['replace:'+paths[4],'replace:'+paths[6]],'Only changed facts activate');
    const receipts=(await r.headPage(null,undefined,{hostObservations:true})).hostObservations;
    for(const receipt of receipts)equal(receipt.markdownOrder,paths.length-1-paths.indexOf(receipt.sourceId),'Reordered native coordinates');
    equal(receipts.length,paths.length,'All current owners have receipts');
    const facts=[];
    for(const [i,family] of [[4,'metadata'],[6,'values']])equal(await r.visit(paths[i],family,rows=>{facts.push(...rows);return true;}),'ready','Current fact family authenticates');
    equal(facts.filter(row=>row.kind==='alias').map(row=>row.value),['New alias'],'Newest alias persisted');
    ok(facts.some(row=>row.kind==='reference-value'&&row.fieldName==='Parents'),'Same-stat body edit is acquired');
    return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('thirteen foreground prose saves during restart recheck the selected owner without rescanning the other headers',
 /** Let the actual foreground body producer and writer commit after each read, before its closing root lookup. */async t=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  const measured=await browser.evaluate(String.raw`(async()=>{
   const name='restart-foreground-replacements',count=96,paths=Array.from({length:count},(_,i)=>'Owner'+String(i).padStart(2,'0')+'.md');
   let body='Parent:: [[Owner01]]\n\nOriginal prose.',stat;
   const open=async()=>{
    const f=await fixture(name);
    for(const path of paths)f.add(path,path===paths[0]?body:'');
    f.app.metadataCache.resolvedLinks[paths[0]]={[paths[1]]:1};
    if(stat)Object.assign(f.files.get(paths[0]).stat,stat);
    return f;
   };
   const seed=await open();
   try{await seed.acquire();ok(await seed.acquisition.reconcile(),'Seed durable source and dependency observations');}finally{seed.close();}
   const f=await open(),a=f.acquisition,r=f.repository,file=f.files.get(paths[0]),point=[],lookup=r.lookupLocalDependencyCounts.bind(r),headPage=r.headPage.bind(r);
   let saves=0,pages=0,inject=false,passes=0,lastRevision,evidence;
   r.headPage=async(...args)=>{
    const result=await headPage(...args);
    if(args[2]?.hostObservations){inject=true;if(args[2].sourceId)point.push(args[2].sourceId);else pages++;}
    return result;
   };
   r.lookupLocalDependencyCounts=async(...args)=>{
    if(inject&&args[2]===true&&saves<13){
     inject=false;saves++;
     ok(!a.hasSemanticDependencies(),'A held header cannot authorize semantic reads');
     body+='\nMore prose '+saves;f.texts.set(file.path,body);file.stat.size=body.length;file.stat.mtime++;
     f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);
     f.app.metadataCache.trigger('resolve',file);f.app.metadataCache.trigger('resolved');
     const parsed=await a.loadBody(file,()=>true,true);
     ok(parsed&&(await a.acquire(file,parsed,()=>true,true)).saved,'A genuine foreground body replacement committed');
     lastRevision=(await r.inspect(file.path,[])).head.sourceRevision;
     ok(!a.hasSemanticDependencies(),'A foreground commit cannot close a held background pass');
    }
    return lookup(...args);
   };
   try{
    a.beginGraphPublication();
    const start=performance.now();
    while(!a.hasSemanticDependencies()&&passes<15){passes++;await a.reconcile();}
    const d=a.getRecoveryDiagnostics();evidence=JSON.stringify({passes,pages,point:point.length,examined:d.restartOwnersExamined,
     repeated:d.restartOwnersRepeated,saves,checked:a.getCounters().checked,global:d.inventories.recent.length,elapsedMs:Math.round(performance.now()-start)});
    ok(a.hasSemanticDependencies()&&saves===13,'Every injected save and complete source authority were observed '+evidence);
    equal(d.restartOwnersExamined,count+13,'One complete comparison plus one point read per interruption '+evidence);
    equal([passes,pages,point.length,d.restartOwnersRepeated],[1,2,13,13],'One catalog page and its empty terminal page '+evidence);
    ok(point.every(path=>path===file.path),'Only the edited owner was reread');
    equal([d.restartRootSequenceChanges,d.restartRootSequenceReuses,d.restartRootSequenceRechecks],[13,13,13],'Each verified transaction renewed its root');
    equal(d.restartRootSequenceUnproven,0,'No unexplained source sequence changes');
    equal(d.inventories.recent,[],'No broad source family scan');
    equal(f.work.writes,Array(13).fill('replace:'+file.path),'Exactly the real foreground source activations');
    equal(f.reads,Array(13).fill(file.path),'Read only the new foreground bodies');equal(f.parses.length,13,'No duplicate parsing');
    ok(f.work.visits.every(key=>key.startsWith(file.path+':'))&&f.work.inspections.every(path=>path===file.path),'No unrelated source replay');
    equal((await r.inspect(file.path,[])).head.sourceRevision,lastRevision,'Last committed source remains selected');
    ok(a.pendingGraphSources()?.has(file.path),'A validated source cannot acknowledge the unpublished graph change');
    stat={...file.stat};
   }finally{f.close();}
   for(let cycle=0;cycle<2;cycle++){
    const warm=await open();
    try{
     ok(await warm.acquisition.reconcile()&&warm.acquisition.hasSemanticDependencies(),'Unchanged restart '+cycle+' restores authority');
     equal(warm.acquisition.getRecoveryDiagnostics().restartOwnersExamined,count,'No recurring restart repairs');
     equal([warm.work.writes,warm.work.visits,warm.work.inspections,warm.reads,warm.parses],[[],[],[],[],[]],'Closed headers avoid source work');
    }finally{warm.close();}
   }
   return evidence;
  })()`);
  assert(measured);t.diagnostic('Restart header workload '+measured);
 }finally{await browser.cleanup();}
});

/** Interrupt two closing intervals after a complete durable header scan. Each new save
 * overtakes either the count lookup's final fence or the requested owner's point read. */
async function exerciseSequenceInterruption(mode) {
  const name = 'restart-sequence-' + mode, count = 272;
  const paths = Array.from({length: count}, (_, i) => 'Owner' + String(i).padStart(3, '0') + '.md');
  const edited = paths[7];
  let body = 'Parent:: [[Owner010]]', stat;
  const open = async () => {
    const f = await fixture(name);
    for (const path of paths) f.add(path, path === edited ? body : '');
    f.app.metadataCache.resolvedLinks[edited] = {[paths[10]]: 1};
    if (stat) Object.assign(f.files.get(edited).stat, stat);
    return f;
  };
  const seed = await open();
  try {
    await seed.acquire();
    ok(await seed.acquisition.reconcile(), 'Closed durable headers');
  } finally { seed.close(); }
  const f = await open(), a = f.acquisition, r = f.repository, file = f.files.get(edited);
  const headPage = r.headPage.bind(r), lookup = r.lookupLocalDependencyCounts.bind(r);
  const validate = r.validateLocalDependencies.bind(r);
  const points = [];
  let trigger = false, validating = false, saves = 0, attempts = 0, scans = 0, last;
  const save = async () => {
    body += '\nProse ' + (++saves);
    f.texts.set(edited, body);
    file.stat.size = body.length;
    file.stat.mtime++;
    f.app.vault.trigger('modify', file);
    f.app.metadataCache.trigger('changed', file);
    f.app.metadataCache.trigger('resolved');
    const parsed = await a.loadBody(file, () => true, true);
    ok(parsed && (await a.acquire(file, parsed, () => true, true)).saved, 'Real foreground save');
    last = (await r.inspect(edited, [])).head.sourceRevision;
    ok(!a.hasSemanticDependencies(), 'A writer cannot authorize the held reader');
  };
  r.headPage = async (...args) => {
    const options = args[2], point = options?.hostObservations && options.sourceId;
    const interrupt = point && mode === 'point' && saves % 2;
    if (interrupt) await save();
    const page = await headPage(...args);
    if (point) {
      points.push(point);
      if (!interrupt) trigger = true;
    } else if (options?.hostObservations) {
      if (args[0] === null) scans++;
      if (page.next === null) trigger = true;
    }
    return page;
  };
  r.lookupLocalDependencyCounts = async (...args) => {
    if (trigger && args[2] === true && saves < 4) {
      trigger = false;
      await save();
      validating = mode === 'root';
    }
    return lookup(...args);
  };
  r.validateLocalDependencies = async (...args) => {
    if (validating && args[3] === true) {
      validating = false;
      await save();
    }
    return validate(...args);
  };
  let summary;
  try {
    a.beginGraphPublication();
    const start = performance.now();
    while (!a.hasSemanticDependencies() && attempts < 5) {
      attempts++;
      await a.reconcile();
    }
    const d = a.getRecoveryDiagnostics();
    summary = JSON.stringify({mode, attempts, scans, saves, points: points.length,
      examined: d.restartOwnersExamined, repeated: d.restartOwnersRepeated,
      reused: d.restartRootSequenceReuses, unproven: d.restartRootSequenceUnproven,
      unavailable: d.restartRootUnavailable, reads: f.reads.length, parses: f.parses.length,
      inventories: d.inventories.recent.length, elapsedMs: Math.round(performance.now() - start)});
    ok(a.hasSemanticDependencies() && saves === 4, 'Both races completed ' + summary);
    equal([scans, attempts, d.restartOwnersExamined, d.restartOwnersRepeated], [1, 1, count + 2, 2],
      'Preserve every unrelated comparison ' + summary);
    equal(points, Array(mode === 'point' ? 4 : 2).fill(edited), 'Only exact edited-owner point reads');
    equal([d.restartRootSequenceRechecks, d.restartRootSequenceReuses, d.restartRootSequenceUnproven],
      [points.length, saves, 0], 'Only complete verified intervals can close');
    equal(d.restartRootUnavailable, mode === 'root' ? 2 : 0, 'Superseded count lookups remain observable');
    ok(!d.restartFirstSequenceBlock && !r.coordinateWindow, 'No failed interval or leaked observation window');
    equal(d.inventories.recent, [], 'No all-source inventory');
    equal(f.reads, Array(saves).fill(edited), 'No unrelated body reads');
    equal(f.parses.length, saves, 'No duplicate parsing');
    equal(f.work.writes, Array(saves).fill('replace:' + edited), 'Only real edits activate');
    equal((await r.inspect(edited, [])).head.sourceRevision, last, 'Newest revision retained');
    ok(a.pendingGraphSources()?.has(edited), 'Source success preserves graph debt');
    stat = {...file.stat};
  } finally { f.close(); }
  for (let cycle = 0; cycle < 2; cycle++) {
    const warm = await open();
    try {
      ok(await warm.acquisition.reconcile() && warm.acquisition.hasSemanticDependencies(), 'Warm authority ' + cycle);
      equal(warm.acquisition.getRecoveryDiagnostics().restartOwnersExamined, count, 'One unchanged verification');
      equal([warm.work.writes, warm.work.visits, warm.work.inspections, warm.reads, warm.parses],
        [[], [], [], [], []], 'No repeated repair');
    } finally { warm.close(); }
  }
  return summary;
}

for (const mode of ['point', 'root']) test('foreground prose supersedes a restart ' + mode + ' lookup',
  /** Use separate databases and Chromium lifetimes for both real storage races. */ async t => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      t.diagnostic(await browser.evaluate(`(${exerciseSequenceInterruption.toString()})('${mode}')`));
    } finally { await browser.cleanup(); }
  });

for(const mode of ['burst','alias','alias-retry','late','membership','foreign','unowned','mixed','missing','damaged','scope',
 'retired','capacity','point-membership','point-gap','point-corrupt','point-input','point-reopened','root-stalled'])
test('foreground source renewal requires complete local coverage: '+mode,
 /** Only native saves with intact owner receipts and equal memberships can renew the captured restart root. */async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(String.raw`(async()=>{
   const mode='${mode}',name='restart-local-proof-'+mode;
   const open=async()=>{
    const f=await fixture(name);
    f.add('A.md',mode==='late'?'Parent:: [[B]]':'Owner',{aliases:['Before']});f.add('B.md','Unrelated');f.add('C.md',mode.startsWith('alias')?'Parent:: [[Before]]':'');
    const lookup=f.app.metadataCache.getFirstLinkpathDest;
    f.app.metadataCache.getFirstLinkpathDest=(literal,...args)=>literal==='Before'&&f.metadata.get('A.md').frontmatter.aliases.includes(literal)
      ?f.files.get('A.md'):lookup(literal,...args);
    return f;
   };
   const seed=await open();
   try{await seed.acquire();ok(await seed.acquisition.reconcile(),'Seed durable observations');}finally{seed.close();}
   const f=await open(),a=f.acquisition,r=f.repository,owner=f.files.get('A.md'),other=f.files.get('B.md'),host=f.app.metadataCache;
   let peer,entered=false,held=false,saveCount=0,injected=false,afterPoint=false,stalls=0;
   const lookup=r.lookupLocalDependencyCounts.bind(r),read=r.headPage.bind(r);
   const save=async file=>{
    const membership=mode==='membership'||mode==='point-membership'&&saveCount;
    const body=f.texts.get(file.path)+(membership?'\nParent:: [[B]]':'\nProse '+(++saveCount));
    f.texts.set(file.path,body);file.stat.size=body.length;file.stat.mtime++;
    f.app.vault.trigger('modify',file);host.trigger('changed',file);host.trigger('resolved');
    ok((await a.acquire(file,sourceModules.parseBodyMetadata(body),()=>true,true)).saved,'Real foreground acquisition');
    ok(!a.hasSemanticDependencies(),'No authority during the held comparison');
   };
   const independent=async()=>{
    const selected=await r.inspect(other.path,[]),header=(await read(null,1,{hostObservations:true,sourceId:other.path})).hostObservations[0];
    if(mode!=='unowned'){peer=new sourceModules.KplexIndexedDbCache(name);ok(await peer.open(),'Independent connection');}
    const writer=peer?.sources??r;
    const actual=await writer.replace({sourceId:other.path,physical:selected.head.physical,observation:selected.head.observation,
     expected:selected.expected,families:selected.head.families,hostObservationDigest:header.digest});
    equal(actual.outcome,'activated','A complete independently selected source increments both counters');
   };
   if(mode==='root-stalled'){
    const validate=r.validateLocalDependencies.bind(r);
    r.validateLocalDependencies=async(...args)=>{
     if(injected&&args[3]===true&&stalls<4){
      stalls++;
      equal(await r.ensureLocalDependencies(other.path,77+stalls,88),'ready','A competing change supersedes the lookup');
     }
     return validate(...args);
    };
   }
   r.headPage=async(...args)=>{
    if(args[2]?.sourceId&&!injected&&mode.startsWith('point-')){
     if(mode==='point-gap')await independent();
     await save(owner);
     if(mode==='point-corrupt')await edit(await f.cache.open(),['meta'],async tx=>{
      const store=tx.objectStore('meta'),key='source-host-observation:'+owner.path;
      store.put({...await value(store.get(key)),digest:'0'.repeat(64)});
     });
     if(mode==='point-input'){
      const root=f.app.vault.getRoot;
      f.app.vault.getRoot=()=>{const current=root();current.children.reverse();return current;};
     }
     injected=true;
    }
    const page=await read(...args);
    if(args[2]?.sourceId)afterPoint=true;
    if(args[2]?.sourceId&&mode==='point-reopened'&&!peer){
     peer=new sourceModules.KplexIndexedDbCache(name);
     const open=r.storage.open;
     r.storage.open=()=>{r.storage.open=open;return peer.open();};
    }
    if(args[2]?.hostObservations&&!args[2]?.sourceId)held=true;
    if(args[2]?.sourceId&&mode==='retired')a.close();
    if(args[2]?.sourceId&&mode==='late'){
     const resolve=host.getFirstLinkpathDest;
     host.getFirstLinkpathDest=(literal,...args)=>literal==='B'?f.files.get('C.md'):resolve(literal,...args);
     host.trigger('changed',owner);host.trigger('resolved');
    }
    return page;
   };
   r.lookupLocalDependencyCounts=async(...args)=>{
    if(held&&!entered&&args[2]===true){
     entered=true;
     if(mode.startsWith('alias'))f.metadata.get(owner.path).frontmatter.aliases=['After'];
     if(mode==='damaged'){
      const selected=await r.inspect(owner.path,[]);
      await edit(await f.cache.open(),['sourceChunks'],tx=>tx.objectStore('sourceChunks').delete([owner.path,selected.head.families.metadata.revision,'metadata',0]));
      equal((await r.inspect(owner.path,['metadata'])).reason,'missing-chunk','The selected source really was damaged');
     }
     await save(owner);
     if(mode==='burst'){await save(other);await save(owner);await save(owner);await save(other);}
     if(mode==='capacity')for(let i=1;i<257;i++)await save(owner);
     if(mode==='mixed'||mode==='alias-retry')equal(await r.ensureLocalDependencies(other.path,77,88),'ready','A real coordinate change cannot be folded into an activation-only interval');
     if(mode==='missing')await edit(await f.cache.open(),['meta'],tx=>tx.objectStore('meta').delete('source-host-observation:A.md'));
     if(mode==='scope')f.app.vault.trigger('create',f.add('New.md',''));
     if(mode==='foreign'||mode==='unowned')await independent();
    }
    if(mode==='root-stalled'&&afterPoint&&!injected&&args[2]===true){
     afterPoint=false;await save(owner);await save(owner);injected=true;
    }
    return lookup(...args);
   };
   try{
    a.beginGraphPublication();
    const ready=await a.reconcile(),d=a.getRecoveryDiagnostics();
    ok(entered,'Injected at the closing root lookup');
    if(mode==='late'){
     ok(ready&&a.hasSemanticDependencies(),'A newer native notification closes only after fresh acquisition');
     const targets=[];
     equal(await r.visit(owner.path,'resolution',rows=>{for(const row of rows)if(row.kind==='reference-resolution')targets.push(row.target?.entity.id);return true;}),'ready','Current target family');
     equal(targets,['C.md'],'The earlier foreground commit cannot consume the later native rebind');
    }else if(mode==='burst'||mode.startsWith('alias')){
     if(mode==='alias-retry'){
      ok(!ready&&!a.hasSemanticDependencies(),'Independent movement retires the first attempt');
      ok(await a.reconcile()&&a.hasSemanticDependencies(),'Fresh proof closes with the pending alias change');
     }else{
     ok(ready&&a.hasSemanticDependencies(),'Verified source replacements close in a single header pass '+JSON.stringify(d));
     equal([d.restartRootSequenceChanges,d.restartRootSequenceReuses,d.restartRootSequenceRechecks,d.restartRootSequenceUnproven],
      mode==='burst'?[1,5,2,0]:[1,1,1,0],'One closing interval counts actual activations separately from distinct owners');
     }
     equal(d.inventories.recent,[],'No all-source inventory');
     ok(a.pendingGraphSources()?.has(owner.path),'Source closure cannot erase a real graph edit');
     if(mode.startsWith('alias')){
      const targets=[];
      equal(await r.visit('C.md','resolution',rows=>{for(const row of rows)if(row.kind==='reference-resolution')targets.push(row.target?.entity.state);return true;}),'ready','Authenticated referrer');
      equal(targets,['unresolved'],'Retired alias still repairs the real incoming reference');
      ok(a.pendingGraphSources()?.has('C.md'),'Rebound incoming contributor still awaits publication');
     }
    }else{
     ok(!ready&&!a.hasSemanticDependencies()&&!d.restartChecked&&!d.localAuthorityReady,'No false authority '+mode+' '+JSON.stringify(d));
     equal(d.restartRootSequenceReuses,0,'No source accepted without complete proof');
     if(mode!=='scope')equal(d.restartRootSequenceUnproven,mode==='point-gap'||mode==='point-input'?2:1,'Count each uncovered interval');
     if(mode.startsWith('point-')||mode==='root-stalled')ok(injected,'A newer foreground save overtook the point read');
     if(mode==='root-stalled')equal(stalls,2,'A stationary batch of older saves cannot drive repeated failed lookups');
     const expected={mixed:'mixed-revisions',foreign:'interval-gap',unowned:'interval-gap',missing:'point-unavailable',
      retired:'scope-changed',capacity:'window-retired','point-gap':'interval-gap','point-membership':'point-mismatch',
      'point-input':'input-changed','point-corrupt':'point-mismatch','point-reopened':'window-retired','root-stalled':'root-unavailable'};
     if(expected[mode])equal(d.restartFirstSequenceBlock,expected[mode],'First path-free cause for '+mode);
     if(mode!=='retired')ok(a.pendingGraphSources()?.has(owner.path),'A retired comparison cannot consume graph debt');
     if(mode==='capacity')equal(d.restartRootSequenceRechecks,0,'Retire the over-budget window before point reads');
     if(mode==='membership'||mode==='capacity'){
      ok(await a.reconcile()&&a.hasSemanticDependencies(),'A fresh quiet comparison can close without stale evidence');
      equal(a.getRecoveryDiagnostics().restartFirstSequenceBlock,d.restartFirstSequenceBlock,'Retain the first failed interval after recovery');
      ok(a.pendingGraphSources()?.has(owner.path),'A second header pass cannot publish an earlier source by itself');
     }
    }
    ok(!r.coordinateWindow,'Restart receipts released');return true;
   }finally{peer?.close();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('a continuing header proof retires on a wider change even after accepting file-local events',
 /** Alter a different prerequisite while the one revisited owner's real point read is in flight. */async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const cases={structure:'scope-changed',policy:'scope-changed',closed:'closed',date:'environment',daily:'environment',
     root:'root-changed',coordinates:'root-changed',cache:'input-changed',stat:'input-changed',replacement:'input-changed'};
   for(const [mode,reason] of Object.entries(cases)){
    const name='restart-header-guard-'+mode,first=await fixture(name);
    first.add('A.md','');first.add('B.md','',{Due:'2026-11-08'});first.add('C.md','');
    try{await first.acquire();ok(await first.acquisition.reconcile(),'Seed durable guards');}finally{first.close();}
    const f=await fixture(name),a=f.acquisition,r=f.repository;
    f.add('C.md','');const b=f.add('B.md','',{Due:'2026-11-08'}),edited=f.add('A.md','');
    let injected=false,interrupted=false;
    const digest=a.hostObservationDigest.bind(a),read=r.headPage.bind(r);
    a.hostObservationDigest=async(file,...args)=>{
      const result=await digest(file,...args);
      if(!injected&&file===b){injected=true;f.app.metadataCache.trigger('changed',edited);}
      return result;
    };
    r.headPage=async(...args)=>{
      const result=await read(...args);
      if(args[2]?.sourceId!=='A.md'||interrupted)return result;
      interrupted=true;
      if(mode==='structure')f.app.vault.trigger('create',f.add('Another.md',''));
      if(mode==='policy')a.pauseInventory();
      if(mode==='closed')a.close();
      if(mode==='date')f.app.dateFields.add('Due');
      if(mode==='daily')f.app.daily.format='YYYY/MM/DD';
      if(mode==='root')equal((await r.tombstone('C.md')).outcome,'activated','Independent source activation');
      if(mode==='coordinates')equal(await r.ensureLocalDependencies('C.md',100,200),'ready','Independent coordinate activation');
      if(mode==='cache')f.metadata.set('B.md',{frontmatter:{Due:'2026-12-01'}});
      if(mode==='stat')b.stat.mtime++;
      if(mode==='replacement')f.add('B.md','',{Due:'2026-11-08'});
      return result;
    };
    try{
      equal(await a.reconcile(),false,mode+' revokes the captured restart task');
      ok(interrupted,mode+' entered the exact retry');
      const d=a.getRecoveryDiagnostics();
      equal([d.restartChecked,d.localAuthorityReady,d.dependenciesReady,d.restartInterruption],[false,false,false,reason],mode+' did not authorize stale inputs');
      equal(f.work.localEnsures,mode==='coordinates'?1:0,mode+' prevented any unguarded coordinate writes');
      if(mode!=='closed')ok(a.pendingKnownFiles.has(edited),mode+' did not consume the native change');
    }finally{f.close();}
   }
   return true;
  })()`));
 }finally{await browser.cleanup();}
});

test('continuous interruption of the same retry stops at a bounded work limit and stays pending',
 /** New events invalidate even a repeated exact check. A later quiet owner must close afresh. */async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const name='restart-header-capacity',first=await fixture(name);
   first.add('A.md','');first.add('B.md','');
   try{await first.acquire();ok(await first.acquisition.reconcile(),'Seed durable guards');}finally{first.close();}
   const f=await fixture(name),a=f.acquisition,edited=f.add('A.md','');f.add('B.md','');
   const digest=a.hostObservationDigest.bind(a);
   let events=0;
   a.hostObservationDigest=async(file,...args)=>{
    const result=await digest(file,...args);
    if(file===edited&&events<260){events++;f.app.metadataCache.trigger('changed',edited);}
    return result;
   };
   try{
    equal(await a.reconcile(),false,'Continuous events cannot grant authority');
    const d=a.getRecoveryDiagnostics();
    equal([events,d.restartOwnersExamined,d.restartOwnersRepeated,d.restartInterruption],[257,258,256,'capacity'],'Only one bounded batch of retries');
    ok(a.pendingKnownFiles.has(edited)&&!d.restartChecked&&!d.localAuthorityReady&&!d.dependenciesReady,'Retain live owner for a later pass');
    a.hostObservationDigest=digest;
    ok(await a.reconcile()&&a.hasSemanticDependencies(),'Fresh quiet pass closes');
    equal(a.getRecoveryDiagnostics().restartOwnersRepeated,258,'Both re-observed native owners count across attempts');
    ok(!a.restartExamined,'No per-owner diagnostics ledger retained after startup');
    equal(f.work.writes,[],'No new source activations');equal(f.reads,[],'No body reads');equal(f.parses,[],'No body parsing');
    return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('exact header receipts preserve case-sensitive identity and never return a range successor',async()=>{
 const browser=await chromiumHarness(bundle);try{await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{const f=await fixture('exact-restart-receipt');f.add('A.md','');f.add('a.md','');
   try{await f.acquire();ok(await f.acquisition.reconcile(),'Closed receipt baseline');
    for(const id of ['A.md','a.md','Missing.md']){const p=await f.repository.headPage(null,1,{hostObservations:true,sourceId:id});ok(p.available&&!p.invalid,'Exact native read');equal(p.heads.map(h=>h.sourceId),id==='Missing.md'?[]:[id],'Opaque exact key');equal(p.next,null,'No successor continuation');equal(p.hostObservations.length,id==='Missing.md'?0:1,'Same validated receipt');}
    for(const args of [['A.md',1,{sourceId:'a.md'}],[null,2,{sourceId:'A.md'}],[null,1,{sourceId:{toString(){throw Error('No coercion')}}}]])equal((await f.repository.headPage(...args)).available,false,'Invalid exact scope fails closed');
    return true;
   }finally{f.close();}})()`));
 }finally{await browser.cleanup();}
});

for(const situation of ['one','multiple','retired','fact-change'])test('a concurrent '+situation+' coordinate update retains the correct restart recovery scope',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const name='restart-coordinate-proof-race-${situation}',first=await fixture(name);
   for(let n=0;n<48;n++)first.add('Owner'+n+'.md','');await first.acquire();ok(await first.acquisition.reconcile(),'Seed closed restart observations');first.close();
   const f=await fixture(name);for(let n=0;n<48;n++)f.add('Owner'+n+'.md','');let globals=0,races=0;
   f.acquisition.startupDiagnostics=new Proxy({}, {get:(_,key)=>key==='beginActivity'?(kind)=>{if(kind==='host-inventory')globals++;return 0}:()=>{}});
   const page=f.repository.headPage.bind(f.repository);
   f.repository.headPage=async(...args)=>{const result=await page(...args);
    if(races<('${situation}'==='multiple'?3:1)&&args[2]?.hostObservations&&result.heads.length){races++;
     if('${situation}'==='fact-change')ok((await f.repository.tombstone('Owner47.md')).outcome==='activated','An actual source activation is independent from coordinates');
     else equal(await f.repository.ensureLocalDependencies('Owner0.md',777+races,888+races),'ready','Independent foreground coordinate CAS');
     if('${situation}'==='retired')f.acquisition.close();
    }
    return result;
   };
   try{
    f.acquisition.enableInventory();await f.acquisition.flush();
    // The existing coalesced owner may retire once before its replacement closes.
    if(!f.acquisition.hasSemanticDependencies())await f.acquisition.flush();
    equal(races,'${situation}'==='multiple'?3:1,'Each race follows a genuine header read');
    if('${situation}'==='fact-change'){ok(globals>0,'Changed source activations retain ordinary recovery');ok(f.acquisition.hasSemanticDependencies(),'Genuine recovery must close');return true;}
    equal(f.acquisition.hasSemanticDependencies(),'${situation}'!=='retired','Only a complete current replacement proof grants readiness');
    equal(globals,0,'A superseded valid root is not evidence that all source families need auditing');
    equal(f.acquisition.getCounters().checked,0,'No unchanged source acquisition');equal(f.work.visits,[],'No source-family authentication');
    equal(f.work.inspections,[],'No per-owner source inspection');
    if('${situation}'!=='retired'){
     const d=f.acquisition.getRecoveryDiagnostics();
     equal(d.restartOwnersExamined,48+races,'Only affected owners need a fresh header after each coordinate update');
     equal([d.restartRootProjectionChanges,d.restartRootProjectionReuses],[races,races],'Every contiguous order-only update accounted');
     const receipts=(await page(null,undefined,{hostObservations:true})).hostObservations;
     equal(receipts.find(r=>r.sourceId==='Owner0.md').markdownOrder,0,'Native order repaired before authority');
    }
    equal(f.work.writes,[],'No source activations');equal(f.reads,[],'No vault reads');equal(f.parses,[],'No parsing');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const mode of ['local','external-gap','reopened','overflow'])test('restart coordinate window authenticates every revision ('+mode+')',
 /** Only a contiguous bounded interval of confirmed local commits permits a targeted recheck.
  * A separate connection in the middle or overflow must initiate a new complete comparison. */
 async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const mode='${mode}',name='restart-window-'+mode,paths=['A.md','B.md','C.md','D.md','E.md','F.md'];
   const seed=await fixture(name);
   try{for(const path of paths)seed.add(path,'');await seed.acquire();ok(await seed.acquisition.reconcile(),'Seed closed authority');}finally{seed.close();}
   const f=await fixture(name),a=f.acquisition,r=f.repository,other=new sourceModules.KplexIndexedDbCache(name);
   for(const path of paths)f.add(path,'');
   const read=r.headPage.bind(r),points=[];
   const original=(await read(null,undefined,{hostObservations:true})).hostObservations;
   const first=original.find(row=>row.sourceId===paths[0]);
   let fired=false;
   r.headPage=async(...args)=>{
    const result=await read(...args);
    if(args[2]?.sourceId)points.push(args[2].sourceId);
    if(!fired&&args[2]?.hostObservations&&!result.heads.length){
     fired=true;
     const current=()=>true;
     equal(await r.ensureLocalDependencies(paths[0],543,543,current),'ready','First committed revision');
     const middle=mode==='external-gap'?other.sources:r;
     const originalOpen=r.storage.open;
     if(mode==='reopened')r.storage.open=()=>other.open();
     try{equal(await middle.ensureLocalDependencies(paths[1],777,777,current),'ready','Middle committed revision');}
     finally{r.storage.open=originalOpen;}
     equal(await r.ensureLocalDependencies(paths[0],first.order,first.markdownOrder,current),'ready','Revert first owner to native order');
     if(mode==='overflow'){
      for(let i=3;i<257;i++)equal(await r.ensureLocalDependencies(paths[1],900+i,900+i,current),'ready','Exceed bounded history');
     }else if(mode==='local'){
      // The order-only change must not hide a distinct same-stat edit to a checked owner.
      f.metadata.get(paths[2]).frontmatter={aliases:['New alias']};
      f.app.metadataCache.trigger('changed',f.files.get(paths[2]));
     }
     ok(!a.hasSemanticDependencies(),'No authority during the interrupted read');
    }
    return result;
   };
   try{
    ok(await a.reconcile()&&a.hasSemanticDependencies(),'Current proof closes');
    const d=a.getRecoveryDiagnostics();
    equal(d.inventories.recent,[],'No broad fallback for moved coordinates');
    equal([d.restartRootProjectionChanges,d.restartRootProjectionReuses],[1,mode==='local'?1:0],'Only complete local intervals qualify');
    equal(d.restartOwnersExamined,mode==='local'?9:12,'Bounded recheck or full replacement proof');
    equal(points.sort(),mode==='local'?paths.slice(0,3):[],'Coalesce duplicate owners and keep the native change');
    ok(!r.coordinateWindow,'Final publication retires the observed interval');
    equal(f.reads,[],'No vault reads');equal(f.parses,[],'No body parsing');
    equal(f.work.writes,mode==='local'?['replace:C.md']:[],'Only the changed alias needs a source activation');
    const shape=rows=>rows.map(row=>[row.sourceId,row.order,row.markdownOrder]);
    equal(shape((await read(null,undefined,{hostObservations:true})).hostObservations),shape(original),'Every durable coordinate restored');
   }finally{other.close();f.close();}
   const warm=await fixture(name);
   try{
    for(const path of paths)warm.add(path,'',mode==='local'&&path===paths[2]?{aliases:['New alias']}:{});
    ok(await warm.acquisition.reconcile()&&warm.acquisition.hasSemanticDependencies(),'Unchanged restart closes');
    equal(warm.acquisition.getRecoveryDiagnostics().restartOwnersRepeated,0,'No repeated checks on the next restart');
    equal([warm.work.writes.length,warm.work.localEnsures,warm.reads.length,warm.parses.length],[0,0,0,0],'No subsequent repair');
    return true;
   }finally{warm.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const type of ['date','text'])test('explicit '+type+' assignment survives incomplete or stale native property info on restart',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const name='restart-assigned-type-${type}',first=await fixture(name);
   first.add('A.md','',{Due:'2026-11-08'});if('${type}'==='date')first.app.dateFields.add('Due');
   first.app.metadataTypeManager.getAssignedWidget=field=>field==='Due'?'${type}':null;
   await first.acquire();ok(await first.acquisition.reconcile(),'Accepted source under the explicit native type');first.close();
   const f=await fixture(name);f.add('A.md','',{Due:'2026-11-08'});if('${type}'==='text')f.app.dateFields.add('Due');
   f.app.metadataTypeManager.getAssignedWidget=field=>field==='Due'?'${type}':null;
   try{ok(await f.acquisition.reconcile(),'Native assignment preserves the unchanged source');
    equal(f.acquisition.getCounters().checked,0,'No invented source change from a default/stale info widget');
    equal(f.work.writes,[],'No source activation');equal(f.work.visits,[],'No fact replay');equal(f.reads,[],'No note reads');equal(f.parses,[],'No body parsing');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const cancel of [false,true])test('native enumeration coordinate updates use bounded settled IO waves'+(cancel?' with cancellation':''),async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const name='restart-coordinate-waves-${cancel}',first=await fixture(name),paths=Array.from({length:48},(_,n)=>'Owner'+n+'.md');
   for(const path of paths)first.add(path,'');await first.acquire();ok(await first.acquisition.reconcile(),'Closed accepted observations');first.close();
   const f=await fixture(name);for(const path of [...paths].reverse())f.add(path,'');
   let active=0,peak=0,completed=0,extraRests=0;const ensure=f.repository.ensureLocalDependencies.bind(f.repository);
   const checkpoint=f.acquisition.backgroundCheckpoint;
   f.acquisition.backgroundCheckpoint=async()=>{
    if(completed>0&&completed<paths.length)extraRests++;
    await checkpoint?.();
   };
   f.repository.ensureLocalDependencies=async(...args)=>{active++;peak=Math.max(peak,active);try{
    if(${cancel}&&active===2)f.acquisition.close();await new Promise(resolve=>setTimeout(resolve,0));return await ensure(...args);
   }finally{active--;completed++}};
   try{
    const ready=await f.acquisition.reconcile();equal(active,0,'All accepted coordinate requests settle before returning');
    ok(peak>1&&peak<=16,'Coordinate-only IO overlaps within a sixteen-owner bound');
    equal(extraRests,0,'Each wave already yields through IndexedDB. Do not charge a separate CPU pacing rest for every 16 owners');
    equal(ready,!${cancel},'Retired native scope cannot publish readiness');equal(f.acquisition.hasSemanticDependencies(),!${cancel},'Authority follows current complete scope');
    equal(f.reads,[],'No vault reads');equal(f.parses,[],'No parsing');equal(f.work.visits,[],'No source-family authentication');equal(f.work.writes,[],'No source activations');
    if(!${cancel}){const db=await f.cache.open();let ordinal=0,last=-1;
     for(const path of f.files.keys()){const row=await value(db.transaction('sourceLocalDependencyOwners').objectStore('sourceLocalDependencyOwners').get(path));equal(row.markdownOrder,ordinal++,'Current native Markdown order');ok(row.order>last,'Current structural order preserved');last=row.order;}
    }return true;
   }finally{f.acquisition.backgroundCheckpoint=checkpoint;f.repository.ensureLocalDependencies=ensure;f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Reverse every saved dependency ordinal, interrupt actual coordinate transactions, and
 * compare durable order and warm-start work. A point read can never stand in for source authority. */
async function exerciseCoordinateInterruption(mode) {
  const name = 'restart-wave-' + mode, count = mode === 'saves' ? 272 : 48;
  const paths = Array.from({length: count}, (_, i) => 'Owner' + String(i).padStart(3, '0') + '.md');
  const additions = mode === 'saves' ? Array.from({length: 9}, (_, i) => 'Imported' + i + '.md') : [];
  const order = [...paths].reverse().concat(additions), edited = paths[3];
  const seed = await fixture(name);
  try {
    for (const path of paths) seed.add(path);
    await seed.acquire();
    ok(await seed.acquisition.reconcile(), 'Closed native and durable seed');
  } finally { seed.close(); }
  const f = await fixture(name), a = f.acquisition, r = f.repository;
  for (const path of order) f.add(path);
  const file = f.files.get(edited), host = f.app.metadataCache;
  const ensure = r.ensureLocalDependencies.bind(r), lookup = r.lookupLocalDependencyCounts.bind(r);
  const headPage = r.headPage.bind(r), points = [], assigned = [];
  let events = 0, peer, active = 0, peak = 0, attempts = 0, full = 0, ready = false, committedCancellation = false;
  const reverseStructuralOrder = vault => {
    const root = vault.getRoot;
    vault.getRoot = () => {
      const current = root();
      current.children.reverse();
      return current;
    };
  };
  const interrupt = async () => {
    events++;
    ok(!a.hasSemanticDependencies(), 'No early readiness during coordinate work');
    if (mode === 'saves' || mode === 'membership') {
      const body = mode === 'membership' ? 'Parent:: [[Owner010]]' : 'Latest prose ' + events;
      f.texts.set(edited, body);
      file.stat.size = body.length;
      file.stat.mtime++;
      f.app.vault.trigger('modify', file);
      host.trigger('changed', file);
      host.trigger('resolved');
      const parsed = await a.loadBody(file, () => true, true);
      ok(parsed && (await a.acquire(file, parsed, () => true, true)).saved, 'Actual foreground acquisition');
    } else {
      if (mode === 'same-stat') {
        f.texts.set(edited, 'Parents:: [[Fresh]]');
        f.app.vault.trigger('modify', file);
      }
      host.trigger('changed', file);
      if (mode === 'reopened') {
        peer = new sourceModules.KplexIndexedDbCache(name);
        const open = r.storage.open;
        r.storage.open = () => { r.storage.open = open; return peer.open(); };
      }
      if (mode === 'structural') reverseStructuralOrder(f.app.vault);
      if (mode === 'foreign') {
        peer = new sourceModules.KplexIndexedDbCache(name);
        equal(await peer.sources.ensureLocalDependencies(paths[0], 991, 992), 'ready', 'Competing coordinate committed');
      }
      if (mode === 'scope') f.app.vault.trigger('create', f.add('Later.md'));
    }
    ok(!a.hasSemanticDependencies(), 'A partial wave cannot publish authority');
  };
  r.headPage = async (...args) => {
    const result = await headPage(...args);
    if (args[2]?.hostObservations && args[2].sourceId) points.push(args[2].sourceId);
    else if (args[2]?.hostObservations && args[0] === null) full++;
    return result;
  };
  if (mode === 'committed') {
    const transaction = r.transaction.bind(r);
    r.transaction = async (...args) => {
      const result = await transaction(...args);
      // Interrupt only after native completion and before the caller can observe its result.
      if (!events && args[2] === 'readwrite' && args[1].includes('sourceLocalDependencyOwners')) await interrupt();
      return result;
    };
  }
  r.ensureLocalDependencies = async (...args) => {
    if (a.restartInventoryChecked) return ensure(...args);
    peak = Math.max(peak, ++active);
    try {
      const result = await ensure(...args);
      const cancelledAfterCommit = result === 'cancelled' && args[5]?.revision !== undefined;
      committedCancellation ||= cancelledAfterCommit;
      if (result === 'ready' || cancelledAfterCommit) {
        assigned.push(args[0]);
        if (mode === 'partial' && assigned.length === 1
          || !['partial', 'late', 'reopened', 'committed'].includes(mode) && assigned.length === 16
          || mode === 'reopened' && assigned.length === count
          || mode === 'saves' && assigned.length === 256) await interrupt();
      }
      return result;
    } finally { active--; }
  };
  r.lookupLocalDependencyCounts = async (...args) => {
    const result = await lookup(...args);
    if (args[2] && mode === 'late' && assigned.length === count && !events) await interrupt();
    return result;
  };
  try {
    a.beginGraphPublication();
    while (!ready && attempts < 3) {
      attempts++;
      ready = await a.reconcile();
      equal(active, 0, 'All coordinate requests settled');
      if (!ready) ok(!a.hasSemanticDependencies(), 'Retired proof grants no authority');
    }
    const d = a.getRecoveryDiagnostics();
    const summary = JSON.stringify({mode, attempts, full, points: points.length, examined: d.restartOwnersExamined,
      repeated: d.restartOwnersRepeated, retirements: d.restartCoordinateRetirements, assigned: assigned.length});
    ok(ready && a.hasSemanticDependencies() && peak > 1 && peak <= 16, 'Bounded current handoff ' + summary);
    equal(events, mode === 'saves' ? 2 : 1, 'Required interruptions fired');
    if (mode === 'committed') ok(committedCancellation, 'A cancelled call delivered its actual native commit');
    if (['membership', 'foreign', 'scope', 'reopened', 'structural'].includes(mode)) {
      ok(attempts > 1 && full > 1, 'Unproven drift requires a fresh proof ' + summary);
      equal(d.restartRootSequenceReuses, 0, 'No false sequence renewal');
    } else {
      equal([attempts, full, d.restartCoordinateRetirements], [1, 1, 0], 'Only one full header comparison ' + summary);
      equal(points, Array(events).fill(edited), 'Point reads only for the affected native owner');
      equal([d.restartOwnersExamined, d.restartOwnersRepeated], [count + events, events], 'Unrelated headers retained');
      equal(assigned.sort(), paths, 'Each original owner completes exactly once');
      equal(d.inventories.recent, [], 'No all-source inventory');
      const saves = mode === 'saves' ? 2 : 0;
      equal([d.restartRootSequenceReuses, d.restartRootSequenceRechecks, d.restartRootSequenceUnproven],
        [saves, saves, 0], 'Only authenticated foreground activations reclose');
      const edits = mode === 'same-stat' ? 1 : saves;
      equal(f.work.writes.sort(), [...Array(edits).fill(edited), ...additions].map(path => 'replace:' + path).sort(),
        'No other source writes');
      if (edits) ok(a.pendingGraphSources()?.has(edited), 'Header renewal preserves graph debt');
      if (mode === 'same-stat') {
        equal(f.reads, [edited], 'Read only the physically edited note');
        const values = [];
        equal(await r.visit(edited, 'values', batch => { values.push(...batch); return true; }), 'ready', 'Current facts');
        ok(values.some(row => row.kind === 'reference-value' && row.fieldName === 'Parents'), 'Same-stat body change retained');
      }
    }
    const db = await f.cache.open(), store = 'sourceLocalDependencyOwners';
    const rows = await value(db.transaction(store).objectStore(store).getAll());
    const native = [...f.files.keys()];
    equal(rows.sort((a, b) => a.markdownOrder - b.markdownOrder).map(row => row.sourceId), native, 'Native Markdown order');
    ok(rows.every((row, i) => row.markdownOrder === i && row.order === (mode === 'structural' ? rows.length - 1 - i : i)),
      'Exact native ordinals');
    ok(!r.coordinateWindow, 'Observation receipts released');
    f.close();
    const warm = await fixture(name);
    try {
      for (const path of native) Object.assign(warm.add(path, f.texts.get(path)).stat, f.files.get(path).stat);
      if (mode === 'structural') reverseStructuralOrder(warm.app.vault);
      ok(await warm.acquisition.reconcile() && warm.acquisition.hasSemanticDependencies(), 'Unchanged restart');
      equal([warm.work.writes.length, warm.work.localEnsures, warm.reads.length, warm.parses.length], [0, 0, 0, 0],
        'No recurring repairs on restart');
    } finally { warm.close(); }
    return summary;
  } finally { peer?.close(); f.close(); }
}

test('restart coordinate waves retain only verified headers across native interruptions', {timeout: 60000}, async t => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    for (const mode of ['partial', 'committed', 'saves', 'late', 'same-stat', 'membership', 'foreign', 'scope', 'reopened', 'structural']) {
      await t.test(mode, async sub => sub.diagnostic(await browser.evaluate(`(${exerciseCoordinateInterruption.toString()})('${mode}')`)));
    }
  } finally { await browser.cleanup(); }
});

for(const interruption of ['metadata','twice','same-stat-body','missing-header','after-comparison']){
 test('an offline alias edit survives restart interruption at '+interruption,
  /** Retire an actual coordinate wave or changed-only comparison and inspect the next admission. */async()=>{
   const browser=await chromiumHarness(bundle);try{
    await browser.evaluate(contributorBrowserInitialize);
    assert(await browser.evaluate(`(async()=>{
     const mode='${interruption}',name='restart-interruption-'+mode,first=await fixture(name);
     const paths=Array.from({length:48},/** Preserve numeric and storage order in the seed. */(_,i)=>'Owner'+String(i).padStart(2,'0')+'.md');
     for(const path of paths)first.add(path,'',{aliases:['Original '+path]});
     try{await first.acquire();ok(await first.acquisition.reconcile(),'Seed closed observations');}finally{first.close();}
     const f=await fixture(name),source=f.acquisition,r=f.repository,target=paths[0],edited=paths[3];
     for(const path of [...paths].reverse())f.add(path,'',{aliases:[path===target?'New alias':'Original '+path]});
     let events=0,settled=0,headers=0,active=0,peak=0;const inspected=[],coordinateOwners=[];
     const ensure=r.ensureLocalDependencies.bind(r),compare=source.reconcileRestartHostInventory.bind(source),
       page=r.headPage.bind(r),inspect=r.inspectWithLocalDependencies.bind(r);
     const interrupt=/** A native event invalidates the exact captured pass, never its unrelated files. */()=>{
       const file=f.files.get(edited);events++;
       if(mode==='same-stat-body'){f.texts.set(edited,'Parents:: [[Fresh]]');f.app.vault.trigger('modify',file);}
       else f.app.metadataCache.trigger('changed',file);
     };
     r.headPage=/** Count new proofs independently of later retired-owner pages. */async(...args)=>{
       if(args[2]?.hostObservations)headers++;
       return page(...args);
     };
     r.inspectWithLocalDependencies=/** Identify any fallback to a global audit, including no-op inspections. */async(...args)=>{
       inspected.push(args[0]);return inspect(...args);
     };
     r.ensureLocalDependencies=/** Retire only after a real sixteen-owner group has committed. */async(...args)=>{
       if(source.getRecoveryDiagnostics().restartChecked)return ensure(...args);
       coordinateOwners.push(args[0]);peak=Math.max(peak,++active);
       try{
         const result=await ensure(...args);
         if(result==='ready'&&++settled%16===0&&events<(mode==='twice'?2:1)&&mode!=='after-comparison')interrupt();
         return result;
       }finally{active--;}
     };
     source.reconcileRestartHostInventory=/** Interrupt after changed-only comparison without ever claiming full restart coverage. */async(...args)=>{
       const result=await compare(...args);
       if(args[3]&&mode==='after-comparison'&&!events)interrupt();
       return result;
     };
     try{
       const attempts=mode==='twice'?2:1;
       for(let i=1;i<=attempts;i++){
         equal(await source.reconcile(),false,'Interrupted proof rejected');
         const early=source.getRecoveryDiagnostics();
         equal([events,active,early.restartChecked,early.localAuthorityReady,early.dependenciesReady],[i,0,false,false,false],'No partial restart handoff or leaked requests');
         equal(early.restartOutcome,mode==='after-comparison'?'changes-failed':'coordinates-retired','Specific retirement observed');
         equal(early.restartCoordinateRetirements,mode==='after-comparison'?0:i,'Count retired attempts once');
         equal(f.work.writes,[],'No activation from the retired attempt');
       }
       if(mode==='missing-header')await edit(await f.cache.open(),['meta'],/** Remove one otherwise unchanged owner receipt. */tx=>tx.objectStore('meta').delete('source-host-observation:'+paths[11]));
       ok(await source.reconcile()&&source.hasSemanticDependencies(),'Fresh source authority closes');
       const final=source.getRecoveryDiagnostics();
       ok(peak>1&&peak<=16&&headers>=attempts+1,'Bounded coordinate writes and fresh header proof');
       if(mode==='missing-header'){
         equal(final.restartOutcome,'missing-header','Missing proof cannot resume by assumption');
         equal(final.inventories.recent.map(/** Only one conservative fallback is warranted. */row=>row.trigger),['startup-offline'],'Real missing certificate takes the audit');
       }else{
         equal(final.restartOutcome,mode==='after-comparison'?'accepted':'resumed','Fresh local handoff');
         equal(final.inventories.recent,[],'No global inventory after local retirement');
         equal(final.pass.phase,'local-maintenance','Existing local owner closes');
         equal(new Set(coordinateOwners).size,coordinateOwners.length,'Already committed coordinates are not written again');
         ok(inspected.every(/** A genuinely edited second file is also eligible. */path=>path===target||mode==='same-stat-body'&&path===edited),'No unrelated owner inspection');
       }
       const receipts=(await page(null,undefined,{hostObservations:true})).hostObservations;
       const byPath=new Map(receipts.map(/** Validate actual persisted coordinates, independent of in-memory state. */row=>[row.sourceId,row.markdownOrder]));
       let order=0;for(const path of f.files.keys())equal(byPath.get(path),order++,'Current native encounter order');
       const facts=[];equal(await r.visit(target,'metadata',/** Inspect actual canonical alias facts. */rows=>{facts.push(...rows);return true;}),'ready','Alias family authenticates');
       equal(facts.filter(/** Exclude other metadata. */row=>row.kind==='alias').map(/** Compare exact values. */row=>row.value),['New alias'],'Offline change reaches durable storage');
       if(mode==='same-stat-body'){
         const values=[];equal(await r.visit(edited,'values',/** Check the real same-stat replacement. */rows=>{values.push(...rows);return true;}),'ready','Body facts authenticate');
         ok(values.some(/** Fresh native text must survive header reuse. */row=>row.kind==='reference-value'&&row.fieldName==='Parents'),'Same-stat body edit is acquired');
       }
       equal(f.reads,mode==='same-stat-body'?[edited]:[],'Only the observed body edit reads Markdown');
       equal(f.parses.length,f.reads.length,'Only current native reads are parsed');
       return true;
     }finally{f.close();}
    })()`));
   }finally{await browser.cleanup();}
  });
}

for(const sourceChange of [false,true])test('coordinate closure distinguishes an independent '+(sourceChange?'source activation':'coordinate write'),
 /** Force a genuine second connection mutation after the wave's first successful coordinate. */async()=>{
  const browser=await chromiumHarness(bundle);try{
   await browser.evaluate(contributorBrowserInitialize);
   assert(await browser.evaluate(`(async()=>{
    const name='restart-coordinate-close-${sourceChange}',first=await fixture(name),paths=Array.from({length:20},/** Force movement of every native ordinal. */(_,i)=>'Item'+i+'.md');
    for(const path of paths)first.add(path,'');
    try{await first.acquire();ok(await first.acquisition.reconcile(),'Closed seed');}finally{first.close();}
    const f=await fixture(name),a=f.acquisition,other=new sourceModules.KplexIndexedDbCache(name);
    for(const path of [...paths].reverse())f.add(path,'');
    const ensure=f.repository.ensureLocalDependencies.bind(f.repository);let fired=false,early=false;
    f.repository.ensureLocalDependencies=/** Observe readiness during the real compare-and-swap, then race a competing writer. */async(...args)=>{
      if(!fired)early ||= a.hasSemanticDependencies();
      const result=await ensure(...args);
      if(!fired&&result==='ready'){
        fired=true;
        if(${sourceChange})equal((await other.sources.tombstone(args[0])).outcome,'activated','Independent source sequence changed');
        else equal(await other.sources.ensureLocalDependencies(args[0],777,888),'ready','Competing coordinate committed');
      }
      return result;
    };
    try{
      let ready=await a.reconcile();if(!ready)ready=await a.reconcile();
      ok(fired&&!early&&ready&&a.hasSemanticDependencies(),'No premature readiness and recovery closes');
      const receipt=a.getRecoveryDiagnostics();
      equal([receipt.restartRootSequenceChanges,receipt.restartRootProjectionChanges,receipt.restartRootProjectionReuses],
       ${sourceChange}?[1,0,0]:[0,1,0],'A second connection never contributes local order-only receipts');
      if(${sourceChange}){
        equal(receipt.restartOutcome,'root-changed','Changed source sequence rejected');
        equal(receipt.restartRootSequenceUnproven,1,'A competing source change after the header seal remains unexplained');
        equal(receipt.inventories.recent.length,1,'Real source change retains conservative fallback');
      }else{
        equal(receipt.inventories.recent,[],'Fresh coordinate-only proof avoids broad work');
        equal(f.work.writes,[],'No source activation for changed ordinals');
      }
      const rows=(await f.repository.headPage(null,undefined,{hostObservations:true})).hostObservations;
      const orders=new Map(rows.map(/** Inspect durable count-owner receipts. */row=>[row.sourceId,row.markdownOrder]));
      let ordinal=0;for(const path of f.files.keys())equal(orders.get(path),ordinal++,'Competing ordinal repaired');
      return true;
    }finally{other.close();f.close();}
   })()`));
  }finally{await browser.cleanup();}
 });

test('interruption after an offline tombstone preserves its body-defined referrer repair',
 /** An unchanged native digest cannot rediscover a target retired from the source catalog. */async()=>{
  const browser=await chromiumHarness(bundle);try{
   await browser.evaluate(contributorBrowserInitialize);
   assert(await browser.evaluate(`(async()=>{
    const name='restart-after-tombstone',seed=await fixture(name);
    const add=/** Obsidian aggregate links do not include this body-defined relationship. */f=>{
      f.add('A.md','Friends:: [[Gone]]');f.add('B.md','');
    };
    try{add(seed);seed.add('Gone.md','');await seed.acquire();ok(await seed.acquisition.reconcile(),'Seed selected target');}finally{seed.close();}
    const f=await fixture(name),r=f.repository,a=f.acquisition;add(f);
    const target=/** Read the genuine authenticated relationship target. */async()=>{
      const out=[];
      equal(await r.visit('A.md','resolution',/** Collect actual stored rows. */rows=>{out.push(...rows);return true;}),'ready','Resolution family authenticates');
      return out.find(/** Match the body relationship. */row=>row.kind==='reference-resolution').target.entity.state;
    };
    const tombstone=r.tombstone.bind(r);let fired=false;
    r.tombstone=/** A native event arrives after deletion activation but before the comparison resumes. */async(...args)=>{
      const result=await tombstone(...args);
      if(!fired&&result.outcome==='activated'){fired=true;f.app.metadataCache.trigger('changed',f.files.get('B.md'));}
      return result;
    };
    try{
      equal(await target(),'materialized','Old target is selected');
      equal(await a.reconcile(),false,'Interrupted deletion cannot publish readiness');
      ok(fired&&!a.hasSemanticDependencies(),'Tombstone committed without early authority');
      ok(await a.reconcile()&&a.hasSemanticDependencies(),'Recovery closes with its pending referrer');
      equal(await target(),'unresolved','Deleted materialized target cannot survive');
      equal(f.work.writes,['tombstone:Gone.md','replace:A.md'],'Only the deleted owner and its actual referrer change');
      equal(a.getRecoveryDiagnostics().restartOutcome,'changes-failed','Incomplete retirement records its fallback cause');
      return true;
    }finally{f.close();}
   })()`));
  }finally{await browser.cleanup();}
 });

test('header checks share only consecutive identical checksum inputs inside one pass',
 /** All owners are observed, including changed tag lists, and a fresh pass rebuilds the digest. */async()=>{
  const browser=await chromiumHarness(bundle);try{
   await browser.evaluate(contributorBrowserInitialize);
   assert(await browser.evaluate(`(async()=>{
    const name='restart-consecutive-digests',first=await fixture(name);
    const add=/** Three groups of identical native inputs, including a return to the original input. */f=>{
      for(let i=0;i<12;i++){
        const path='Owner'+String(i).padStart(2,'0')+'.md';f.add(path,'');
        if(i>=4&&i<8)f.metadata.get(path).tags=[{tag:'#changed'}];
      }
    };
    add(first);try{await first.acquire();ok(await first.acquisition.reconcile(),'Seed durable observations');}finally{first.close();}
    for(let pass=0;pass<2;pass++){
      const f=await fixture(name);add(f);
      const source=f.acquisition,r=f.repository,digest=r.observationDigest.bind(r),observe=source.hostObservationDigest.bind(source);
      let hashes=0,observations=0;
      r.observationDigest=/** Count actual host checksum dispatch, excluding environment-only lookups. */async text=>{
        if(text.startsWith('[1,'))hashes++;
        return digest(text);
      };
      source.hostObservationDigest=/** Every owner must still recapture its individual host inputs. */async(...args)=>{
        observations++;return observe(...args);
      };
      try{
        ok(await source.reconcile()&&source.hasSemanticDependencies(),'Independent authority for each pass');
        equal([observations,hashes],[12,3],'All owners compared with one hash per contiguous run');
        equal([f.reads.length,f.parses.length,f.work.writes.length],[0,0,0],'No reactivation');
        const file=f.files.get('Owner00.md'),cache=f.metadata.get(file.path),memo={text:'',digest:''};
        const saved=await observe(file,cache,()=>true,undefined,memo);
        ok(saved&&memo.digest===saved,'Compact canonical input retained');
        equal(await observe(file,cache,()=>true,/** A changed Daily Notes interpretation retires even an exact checksum hit. */async()=>{
          f.app.daily.format='YYYY/MM/DD';return true;
        },memo),null,'No environment bypass on memo hit');
        cache.frontmatter={['Long'.repeat(700)]:'field'};
        ok(await observe(file,cache,()=>true,undefined,memo),'Long input still hashed');
        equal(memo.digest,saved,'Large field name stays transient');
      }finally{f.close();}
    }
    return true;
   })()`));
  }finally{await browser.cleanup();}
 });

test('restart header certificates use bounded concurrent reads in one coherent transaction',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const f=await fixture('restart-certificate-read-waves');for(let n=0;n<48;n++)f.add('Owner'+n+'.md','');
   const original=IDBObjectStore.prototype.get;let pending=0,peak=0,reads=0,transactions=new Set();
   try{
    await f.acquire();ok(await f.acquisition.reconcile(),'Seed coherent observations');
    const expected=await f.repository.headPage(null,48,{hostObservations:true});equal(expected.hostObservations.length,48,'Every owner has a current certificate');
    IDBObjectStore.prototype.get=function(...args){const request=original.apply(this,args);
     if(this.transaction.mode==='readonly'&&this.transaction.objectStoreNames.contains('sourceHeads')
      &&['meta','sourceLocalDependencyOwners'].includes(this.name)){
      reads++;pending++;peak=Math.max(peak,pending);transactions.add(this.transaction);
      request.addEventListener('success',()=>pending--,{once:true});request.addEventListener('error',()=>pending--,{once:true});
     }return request;
    };
    const actual=await f.repository.headPage(null,48,{hostObservations:true});
    equal(actual,expected,'Batching preserves exact ordered heads and validated certificate contents');equal(reads,96,'Exactly two existing receipt reads per owner');
    equal(transactions.size,1,'All reads retain the same readonly snapshot');equal(pending,0,'No unobserved requests remain');
    ok(peak>2&&peak<=32,'Independent receipt reads use bounded sixteen-owner waves instead of per-record round trips');
    return true;
   }finally{IDBObjectStore.prototype.get=original;f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const kind of ['changed','resolve','changed-input','resolve-input'])test('settled native '+kind+' compares actual source facts before renewing a source activation',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const f=await fixture('settled-native-${kind}'),a=f.add('A.md','Parent:: [[B]]');f.add('B.md','');f.add('C.md','');
   f.metadata.get(a.path).links=[{link:'B',position:{start:{line:0,col:9,offset:9},end:{line:0,col:14,offset:14}}}];
   f.app.metadataCache.resolvedLinks[a.path]={'B.md':1};
   try{
    await f.acquire();ok(await f.acquisition.reconcile(),'Initial source closure');
    f.work.writes.length=0;f.reads.length=0;f.parses.length=0;
    const repaired=f.acquisition.getCounters().repaired;
    if('${kind}'==='changed-input')f.metadata.get(a.path).frontmatter.Parent='[[C]]';
    if('${kind}'==='resolve-input')f.app.metadataCache.resolvedLinks[a.path]={'B.md':1,'C.md':1};
    f.app.metadataCache.trigger('${kind}'.startsWith('changed')?'changed':'resolve',a);f.app.metadataCache.trigger('resolved');
    ok(await f.acquisition.flush(),'Current known metadata wave closes');ok(f.acquisition.hasSemanticDependencies(),'No false pending dependency state');
    if('${kind}'.endsWith('input'))ok(f.work.writes.length>0,'Actual changed source inputs still persist');
    else{equal(f.work.writes,[],'Equal canonical source families do not need another activation');equal(f.acquisition.getCounters().repaired,repaired,'No invented source repair');}
    equal(f.reads,[],'Metadata comparison does not read Markdown');equal(f.parses,[],'Metadata comparison does not parse Markdown');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});
test('host map reorder reuses authenticated source facts and genuine count, target and state changes still activate',
 /** Reverse both maps against an unsorted durable revision, then alter one fact at a time. */async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const f=await fixture('resolution-map-order'),a=f.add('A.md','Parent:: [[B]]'),host=f.app.metadataCache;
   for(const name of ['B.md','C.md','D.md'])f.add(name);
   f.metadata.get(a.path).links=[{link:'B',position:{start:{line:0,col:9,offset:9},end:{line:0,col:14,offset:14}}}];
   host.resolvedLinks[a.path]={'C.md':2,'B.md':1};host.unresolvedLinks[a.path]={Zed:2,Alpha:1};
   const stored=async()=>{
    const records=[];equal(await f.repository.visit(a.path,'resolution',async batch=>{records.push(...batch);return true;},()=>true),'ready','Authenticated resolution family');
    return records.filter(record=>record.kind==='host-link').map(({state,target,count})=>[state,target,count]);
   };
   const notify=async(event='changed')=>{
    f.work.reset();host.trigger(event,a);host.trigger('resolved');
    ok(await f.acquisition.flush(),'Current metadata wave closes');
    ok(f.acquisition.hasSemanticDependencies(),'Local source maintenance remains ready');
   };
   try{
    await f.acquire();ok(await f.acquisition.reconcile(),'Initial closed source inventory');
    const revision=(await f.repository.inspect(a.path)).head.sourceRevision,original=await stored();
    equal(original,[['resolved','C.md',2],['resolved','B.md',1],['unresolved','Zed',2],['unresolved','Alpha',1]],'Preserve enumeration order on disk');
    f.reads.length=0;f.parses.length=0;
    host.resolvedLinks[a.path]={'B.md':1,'C.md':2};host.unresolvedLinks[a.path]={Alpha:1,Zed:2};
    for(const event of ['changed','resolve']){
     await notify(event);
     equal(f.work.writes,[],event+' with equal map entries does not rewrite the source');
     equal((await f.repository.inspect(a.path)).head.sourceRevision,revision,'Same activation');
     equal(await stored(),original,'Existing record order remains intact');
    }
    equal(f.acquisition.getRecoveryDiagnostics().metadataComparison,{outcome:'equal',family:null},'A real comparison established equality');
    const previous=f.acquisition.captureGraphSource(a),resolve=host.getFirstLinkpathDest;
    host.getFirstLinkpathDest=(literal,...args)=>literal==='B'?f.files.get('C.md'):resolve(literal,...args);
    await notify();
    equal(f.work.writes,['replace:A.md'],'A new reference destination activates the source despite identical host maps');
    const current=f.acquisition.captureGraphSource(a);
    ok(current.resolutionChanged,'Graph still owes the new reference binding after the source write');
    f.acquisition.acknowledgeGraphSource(previous);
    ok(f.acquisition.captureGraphSource(a).resolutionChanged,'Stale publication cannot consume a newer binding');
    f.acquisition.acknowledgeGraphSource(current);
    ok(!f.acquisition.captureGraphSource(a).resolutionChanged,'Only the matching graph publication closes the change');
    ok(!previous.isCurrent(),'Superseded receipt remains retired');
    host.unresolvedLinks[a.path].Zed=3;await notify();
    equal(f.work.writes,['replace:A.md'],'Count change activates exactly the owner');
    equal((await stored()).at(-1),['unresolved','Zed',3],'Current occurrence count');
    host.resolvedLinks[a.path]={'B.md':1,'D.md':2};await notify('resolve');
    equal(f.work.writes,['replace:A.md'],'Target change activates exactly the owner');
    equal((await stored())[1],['resolved','D.md',2],'Current resolved target');
    host.resolvedLinks[a.path]={'B.md':1};host.unresolvedLinks[a.path]={'D.md':2,Alpha:1,Zed:3};await notify();
    equal(f.work.writes,['replace:A.md'],'Changing state alone still activates the owner');
    equal((await stored())[1],['unresolved','D.md',2],'Current state');
    equal(f.reads,[],'No body reads');equal(f.parses,[],'No body parsing');
    return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});
test('unchanged native caches restore source readiness without source-family reads, parsing, replay or activation',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const first=await fixture('restart-host-observations');first.add('A.md','Parent:: [[B]]',{aliases:['A alias'],Parent:'[[B]]'});first.add('B.md','');
   first.app.metadataCache.resolvedLinks['A.md']={'B.md':1};await first.acquire();ok(await first.acquisition.reconcile(),'Initial closed source inventory');first.close();
   const second=await fixture('restart-host-observations');second.add('A.md','Parent:: [[B]]',{aliases:['A alias'],Parent:'[[B]]'});second.add('B.md','');second.app.metadataCache.resolvedLinks['A.md']={'B.md':1};
   try{
    ok(await second.acquisition.reconcile(),'Fresh owner reuses a closed unchanged observation');
    ok(second.acquisition.hasSemanticDependencies(),'Source maintenance becomes ready');
    equal(second.work.inspections,[],'No per-source fact inspection');equal(second.work.visits,[],'No source family authentication sweep');equal(second.work.writes,[],'No source activation');
    equal(second.reads,[],'No vault reads');equal(second.parses,[],'No body parsing');equal(second.acquisition.getCounters().checked,0,'No source reacquisition');
    const diagnostics=second.acquisition.getRecoveryDiagnostics();ok(diagnostics.restartChecked&&diagnostics.localAuthorityReady,'Closed native observation, not merely graph readiness');
    return true;
   }finally{second.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Interrupt the last page of a real restart, then count canonical acquisitions per native owner
 * during broad recovery and its final drain. Events can still land inside an owner's checkpoint. */
async function exerciseResolverFallback(mode) {
  const name = 'restart-resolver-fallback-' + mode, count = 32;
  const queued = mode === 'none' ? 0 : mode === 'half' ? count / 2 : count;
  const open = async () => {
    const f = await fixture(name);
    for (let i = 0; i < count; i++) f.add('N' + i + '.md');
    return f;
  };
  const seed = await open();
  try { await seed.acquire(); ok(await seed.acquisition.reconcile(), 'Closed seed'); }
  finally { seed.close(); }
  const f = await open(), a = f.acquisition, host = f.app.metadataCache, r = f.repository;
  const owners = [...f.files.values()], target = owners[0], calls = new Map();
  const acquire = a.acquire.bind(a), digest = a.hostObservationDigest.bind(a);
  let interrupted = false, injected = false, sweep, comparedAt = 0;
  try {
    a.enableInventory();
    a.beginGraphPublication();
    for (const file of owners.slice(0, queued)) host.trigger('resolve', file);
    a.acquire = (file, ...args) => {
      if (a.restartInventoryChecked && !sweep) {
        sweep = a.activeSourceSweep();
        comparedAt = sweep?.advancedAt;
      }
      calls.set(file, (calls.get(file) ?? 0) + 1);
      return acquire(file, ...args);
    };
    a.hostObservationDigest = async (file, ...args) => {
      if (!interrupted && a.getRecoveryDiagnostics().restartOwnersExamined === count - 1) {
        interrupted = true;
        const folder = new window.ContributorFolder();
        folder.name = folder.path = 'Moved';
        folder.parent = f.app.vault.getRoot();
        f.app.vault.trigger('delete', folder);
        host.trigger('resolved');
      }
      const result = await digest(file, ...args);
      if (a.restartInventoryChecked && !injected && file === (mode === 'late-resolve' ? owners[1] : target)) {
        injected = true;
        if (mode === 'edit') {
          f.texts.set(target.path, 'Parents:: [[Fresh]]');
          f.app.vault.trigger('modify', target);
          host.trigger('changed', target);
        } else if (mode === 'late-resolve') {
          host.trigger('resolve', target);
        } else if (mode === 'retry') {
          // A parallel graph acquisition can fail without advancing the native revision.
          const inspect = r.inspect;
          r.inspect = async () => { throw new Error('injected read failure'); };
          try {
            const failed = await acquire(file, window.sourceModules.parseBodyMetadata(''));
            ok(failed.current && !failed.saved, 'Failed graph acquisition scheduled repair');
          } finally { r.inspect = inspect; }
        }
      }
      return result;
    };
    equal(await a.reconcile(), false, 'Retire incomplete header proof');
    ok(interrupted && !a.hasSemanticDependencies(), 'No early readiness');
    ok(await a.reconcile() && a.hasSemanticDependencies() && injected, 'One broad recovery closes');
    const d = a.getRecoveryDiagnostics(), receipt = d.inventories.recent.at(-1);
    ok(comparedAt > 0 && sweep?.advancedAt > comparedAt && !a.activeSourceSweep(),
      'Comparison and acquisition share a progress signal that expires with the sweep');
    const extra = ['edit', 'late-resolve', 'retry'].includes(mode);
    const repeated = [...calls.entries()].filter(([, n]) => n > 1).map(([file, n]) => [file.path, n]);
    equal([d.inventories.recent.length, receipt.visited, d.pendingKnown], [1, count, 0], 'Full sweep and final closure');
    equal([calls.size, repeated], [count, extra ? [[target.path, 2]] : []], 'Only a new observation or retry repeats');
    equal(receipt.resolverReuses ?? 0, queued - Number(mode === 'edit' || mode === 'retry'), 'Exact resolver work retired');
    equal(f.reads, mode === 'edit' ? [target.path] : [], 'Only the same-stat edit reads Markdown');
    equal(f.parses.length, Number(mode === 'edit'), 'Only that edit parses');
    equal(f.work.writes, mode === 'edit' ? ['replace:' + target.path] : [], 'Only changed facts activate');
    if (queued) ok(a.pendingGraphSources()?.has(target.path), 'Source reuse preserves graph catch-up');
    if (mode === 'edit') {
      const values = [];
      equal(await r.visit(target.path, 'values', rows => { values.push(...rows); return true; }), 'ready', 'Current facts');
      ok(values.some(row => row.kind === 'reference-value' && row.fieldName === 'Parents'), 'Edited parent persists');
    }
    return JSON.stringify({queued, checks: a.getCounters().checked, repeats: repeated.length, reused: receipt.resolverReuses ?? 0});
  } finally { f.close(); }
}

test('restart resolver fallback checks each source once and drains only later work', async t => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    for (const mode of ['none', 'half', 'all', 'edit', 'late-resolve', 'retry']) {
      await t.test(mode, async sub => sub.diagnostic(await browser.evaluate(`(${exerciseResolverFallback.toString()})('${mode}')`)));
    }
  } finally { await browser.cleanup(); }
});

test('initial resolver notifications for unchanged inputs do not force a whole-vault source audit',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const name='restart-resolver-wave',first=await fixture(name);
   for(let n=0;n<300;n++)first.add('Owner'+n+'.md','',{Parent:'[[Target]]'});
   first.add('Target.md','');await first.acquire();ok(await first.acquisition.reconcile(),'Closed saved source inventory');first.close();
   const f=await fixture(name);for(let n=0;n<300;n++)f.add('Owner'+n+'.md','',{Parent:'[[Target]]'});f.add('Target.md','');
   try{
    f.acquisition.enableInventory();for(const file of f.files.values())f.app.metadataCache.trigger('resolve',file);
    ok(await f.acquisition.flush(),'Unchanged resolver notifications converge');
    equal(f.acquisition.getCounters().checked,0,'No reacquisition for unchanged native resolver observations');
    equal(f.work.visits,[],'No per-owner source-family authentication');equal(f.work.inspections,[],'No per-owner source inspection');
    equal(f.work.writes,[],'No source activation');equal(f.reads,[],'No body reads');equal(f.parses,[],'No parsing');
    ok(f.acquisition.hasSemanticDependencies(),'Readiness follows a complete current cached-input proof');return true;
   }finally{f.close()}
  })()`));
 }finally{await browser.cleanup()}
});

test('native resolver completion precedes restart equality checks and unload cancels the wait',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   for(const cancel of [false,true]){
    const name='restart-native-pending-'+cancel,first=await fixture(name);first.add('A.md','',{Parent:'[[B]]'});first.add('B.md','');first.app.metadataCache.resolvedLinks['A.md']={'B.md':1};await first.acquire();ok(await first.acquisition.reconcile(),'Seed complete native maps');first.close();
    const f=await fixture(name);f.add('A.md','',{Parent:'[[B]]'});f.add('B.md','');let clean=false;f.app.metadataCache.isCacheClean=()=>clean;
    try{
     let settled=false,headers=0;const headPage=f.repository.headPage.bind(f.repository);f.repository.headPage=(...args)=>{headers++;return headPage(...args)};
     const task=f.acquisition.reconcile().then(value=>{settled=true;return value});
     await new Promise(resolve=>setTimeout(resolve,100));ok(!settled,'Pending native resolution is awaited without auditing incomplete maps');
     equal(headers,0,'No source header comparison against temporarily absent native aggregate maps');
     if(!cancel){f.app.metadataCache.trigger('resolved');await Promise.resolve();ok(!settled,'An intermediate native close cannot release the readiness wait');}
     equal(f.work.inspections,[],'No source inspection before native completion');equal(f.work.visits,[],'No family authentication before native completion');
     if(cancel)f.acquisition.close();else{f.app.metadataCache.resolvedLinks['A.md']={'B.md':1};clean=true;f.app.metadataCache.trigger('resolved');}
     const result=await task;if(cancel)equal(result,false,'Unload settles the pending owner');
     else{if(!result)ok(await f.acquisition.flush(),'Retired observation retries after native completion');ok(f.acquisition.hasSemanticDependencies(),'Current complete maps close authority');equal(f.acquisition.getRecoveryDiagnostics().pass.phase,'local-maintenance','Native startup closes through equality reuse, not a full metadata audit');equal(f.work.visits,[],'No validation sweep for the temporarily absent maps');equal(f.work.writes,[],'No incomplete-map source activation');}
    }finally{f.close()}
   }return true;
  })()`));
 }finally{await browser.cleanup()}
});

for(const change of ['mtime','ctime','alias','property','resolved','unresolved','date','daily','addition','deletion','missing-certificate','malformed-certificate','old-certificate']) {
 test(`restart observations reject stale or missing equality proof: ${change}`,async()=>{
  const browser=await chromiumHarness(bundle);try{
   await browser.evaluate(contributorBrowserInitialize);
   assert(await browser.evaluate(`(async()=>{
    const change=${JSON.stringify(change)},first=await fixture('restart-fence-'+change);
    first.add('A.md','',{aliases:['old'],Parent:'[[B]]'});first.add('B.md','');
    await first.acquire();ok(await first.acquisition.reconcile(),'Seed closed source journal');first.close();
    const f=await fixture('restart-fence-'+change),a=f.add('A.md','',{aliases:['old'],Parent:'[[B]]'});f.add('B.md','');
    try{
     if(change==='mtime')a.stat.mtime++;
     if(change==='ctime')a.stat.ctime++;
     if(change==='alias')f.metadata.get('A.md').frontmatter.aliases=['new'];
     if(change==='property')f.metadata.get('A.md').frontmatter.Parent='[[Other]]';
     if(change==='resolved')f.app.metadataCache.resolvedLinks['A.md']={'B.md':2};
     if(change==='unresolved')f.app.metadataCache.unresolvedLinks['A.md']={Missing:1};
     if(change==='date')f.app.dateFields.add('Parent');
     if(change==='daily')f.app.daily.format='DD-MM-YYYY';
     if(change==='addition')f.add('New.md','');
     if(change==='deletion'){f.files.delete('B.md');f.metadata.delete('B.md');}
     if(change.includes('certificate'))await edit(await f.cache.open(),['meta'],async tx=>{
      const store=tx.objectStore('meta'),key='source-host-observation:A.md',row=await value(store.get(key));ok(row,'Atomic source activation stored its observation');
      if(change==='missing-certificate')store.delete(key);
      else if(change==='old-certificate')store.put({...row,sequence:row.sequence+1});
      else store.put({...row,digest:'private malformed value',extra:'rejected'});
     });
     const adopted=await f.acquisition.restoreRestartHostObservations(()=>true);
     equal(adopted,!change.includes('certificate'),'Only complete certificates admit bounded changed-owner recovery');
     ok(!f.acquisition.hasSemanticDependencies(),'Readiness remains closed');
     if(adopted){
      ok(await f.acquisition.reconcile(),'Changed owners close through ordinary local maintenance');
      ok(f.acquisition.hasSemanticDependencies(),'Readiness follows actual repair');
      if(!['daily','deletion','addition'].includes(change))ok(f.work.inspections.every(path=>path==='A.md'),'Unchanged B is not inspected');
     }
     return true;
    }finally{f.close();}
   })()`));
  }finally{await browser.cleanup();}
 });
}

test('restart equality cannot publish after a native edit or disposal while awaiting an observation',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   for(const disposal of [false,true]){
    const first=await fixture('restart-cancel-'+disposal);first.add('A.md','');await first.acquire();ok(await first.acquisition.reconcile(),'Seed');first.close();
    const f=await fixture('restart-cancel-'+disposal),a=f.add('A.md','');let entered,release;
    const reached=new Promise(done=>entered=done),held=new Promise(done=>release=done),digest=f.repository.observationDigest.bind(f.repository);
    f.repository.observationDigest=async value=>{entered();await held;return digest(value);};
    try{
     const task=f.acquisition.restoreRestartHostObservations(()=>true);await reached;
     if(disposal)f.acquisition.close();else{a.stat.mtime++;f.app.vault.trigger('modify',a);}
     release();equal(await task,false,'Retired capture cannot grant authority');ok(!f.acquisition.hasSemanticDependencies(),'No stale readiness');
    }finally{release?.();f.close();}
   }
   return true;
  })()`));
 }finally{await browser.cleanup();}
});

test('restart native ordering uses the existing coordinate CAS without reacquiring unchanged sources',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const first=await fixture('restart-order');first.add('A.md','');first.add('B.md','');await first.acquire();ok(await first.acquisition.reconcile(),'Seed');first.close();
   const f=await fixture('restart-order');f.add('B.md','');f.add('A.md','');
   try{
    ok(await f.acquisition.reconcile(),'Changed native enumeration order closes');
    ok(f.work.localEnsures>=2,'Existing coordinate CAS updates both shifted ordinals');
    equal(f.work.writes,[],'No source activation for order alone');equal(f.reads,[],'No body reads');equal(f.parses,[],'No parsing');
    ok(f.acquisition.hasSemanticDependencies(),'Readiness follows coordinate closure');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('host equality never bypasses actual source-family integrity checks',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const first=await fixture('restart-family-integrity');first.add('A.md','',{Parent:'[[B]]'});await first.acquire();ok(await first.acquisition.reconcile(),'Seed');
   const head=(await first.repository.inspect('A.md')).head,db=await first.cache.open();
   await edit(db,['sourceChunks'],tx=>tx.objectStore('sourceChunks').delete(['A.md',head.families.values.revision,'values',0]));first.close();
   const f=await fixture('restart-family-integrity');f.add('A.md','',{Parent:'[[B]]'});
   try{
    ok(await f.acquisition.reconcile(),'Cached host equality needs no integrity scrub');
    equal(f.work.visits,[],'No family sweep');
    const inspection=await f.repository.inspect('A.md',['values']);
    equal(inspection.families.values,'missing-chunk','Actual reader rejects damaged facts');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('a stale path lookup outside the native Markdown catalog retires its header without auditing current notes',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const first=await fixture('restart-stale-native-lookup');first.add('A.md','');first.add('B.md','');const stale=first.add('Gone.md','');await first.acquire();ok(await first.acquisition.reconcile(),'Seed');
   await edit(await first.cache.open(),['meta'],tx=>tx.objectStore('meta').delete('source-host-observation:Gone.md'));first.close();
   const f=await fixture('restart-stale-native-lookup');f.add('A.md','');f.add('B.md','');const lookup=f.app.vault.getFileByPath;
   f.app.vault.getFileByPath=path=>lookup(path)??(path==='Gone.md'?stale:null);
   try{
    ok(await f.acquisition.reconcile(),'Canonical inventory retires the stale source');
    ok(f.acquisition.hasSemanticDependencies(),'Current sources close');
    equal(f.work.writes,['tombstone:Gone.md'],'Only obsolete derived facts are retired');
    ok(f.work.inspections.every(path=>path==='Gone.md'),'No current source inspection');
    equal(f.reads,[],'No note reads');equal(f.parses,[],'No parsing');
    equal((await f.repository.headPage()).heads.find(head=>head.sourceId==='Gone.md').state,'tombstone','Old path lookup cannot keep a source current');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('more than one header page of changed native ordinals never becomes a source-family audit',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const first=await fixture('restart-many-ordinals');for(let n=0;n<300;n++)first.add('Owner'+n+'.md','');await first.acquire();ok(await first.acquisition.reconcile(),'Seed');first.close();
   const f=await fixture('restart-many-ordinals');for(let n=299;n>=0;n--)f.add('Owner'+n+'.md','');
   try{
    ok(await f.acquisition.reconcile(),'Changed native ordinal headers close');
    ok(f.work.localEnsures>=300,'Existing coordinate CAS handles every shifted native ordinal');
    equal(f.work.inspections,[],'No per-note source inspection');equal(f.work.visits,[],'No family authentication');equal(f.work.writes,[],'No source activation');
    equal(f.reads,[],'No note reads');equal(f.parses,[],'No parsing');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const environment of ['date','daily'])test(`fast restart rejects ${environment} changes after observation hashing`,async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const first=await fixture('restart-environment-race-${environment}');first.add('A.md','',{Meeting:'2026-11-08'});await first.acquire();ok(await first.acquisition.reconcile(),'Seed');first.close();
   const f=await fixture('restart-environment-race-${environment}');f.add('A.md','',{Meeting:'2026-11-08'});
   const digest=f.repository.observationDigest.bind(f.repository);let changed=false;
   f.repository.observationDigest=async value=>{const result=await digest(value);if(!changed){changed=true;if('${environment}'==='date')f.app.dateFields.add('Meeting');else f.app.daily.format='DD-MM-YYYY';}return result;};
   try{equal(await f.acquisition.restoreRestartHostObservations(()=>true),false,'Old hash cannot certify a newer interpretation');ok(!f.acquisition.hasSemanticDependencies(),'No false readiness');return true;}finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('a known same-stat body edit during restart repairs that owner without inspecting unrelated notes',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const first=await fixture('restart-known-body-edit');first.add('A.md','Friends:: [[B]]');first.add('B.md','');await first.acquire();ok(await first.acquisition.reconcile(),'Seed');first.close();
   const f=await fixture('restart-known-body-edit'),a=f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.acquisition.start();
   try{
    f.texts.set(a.path,'Parents:: [[B]]');f.app.vault.trigger('modify',a);
    ok(await f.acquisition.reconcile(),'Known body edit closes through existing source owner');
    ok(f.acquisition.hasSemanticDependencies(),'No false partial authority');
    ok(f.work.inspections.every(path=>path==='A.md'),'Unchanged B is not inspected');ok(f.work.visits.every(row=>row.startsWith('A.md:')),'Unchanged B families are not read');
    equal(f.reads,['A.md'],'Only the actual edited body is read');equal(f.parses.length,1,'Only that body is parsed');
    const rows=[];equal(await f.repository.visit('A.md','values',batch=>{rows.push(...batch);return true}),'ready','Current source facts authenticate');
    ok(rows.some(row=>row.kind==='reference-value'&&row.fieldName==='Parents')&&!rows.some(row=>row.kind==='reference-value'&&row.fieldName==='Friends'),'Actual new ontology input persists');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});
