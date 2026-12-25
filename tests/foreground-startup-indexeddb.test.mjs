/** Eager foreground availability and authority fences through production GraphIndex with real browser IndexedDB.
 * Compare fallback decisions, mixed attachment recovery, additive folder repairs and post-activation
 * prose saves across fresh restarts, including superseded unpublished changes.
 * A late local bootstrap must preserve complete Eager hydration during a resolver wave.
 * A speculative contributor refresh may observe a different host interval from its older center. */
import assert from "node:assert/strict";
import test from "node:test";
import { contributorBrowserBundle, contributorBrowserInitialize } from "./support/contributorBrowserFixture.mjs";
import { chromiumHarness } from "./support/browserTypeScript.mjs";
import { hostOracle, collect } from "./support/cachedSourceFixture.mjs";
import { fullCenterIndex, centerGateSettings, currentNeighborhoodView } from "./support/requestedCenterGateFixture.mjs";

const bundle = await contributorBrowserBundle(["src/index/GraphIndex.ts", "src/index/GraphBuilder.ts", "src/index/IndexSnapshot.ts", "src/index/ForegroundWorkScheduler.ts",
  "src/core/graph/compiler.ts", "src/adapters/obsidian/metadataSourceCollector.ts", "src/adapters/obsidian/ontologySourceCollector.ts", "src/adapters/obsidian/startupDiagnostics.ts", "src/ui/components/centerWatchdog.ts"]);

const initialize = `(() => {
  const M=sourceModules,assert=Object.assign((v,m)=>ok(v,m),{equal});
  const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
  window.startupSeed=async(name,key='active',input={})=>{
    const M=sourceModules,f=await fixture(name);let initial;
    try{
      const a=input.centerPath??'A.md',b=input.otherPath??'B.md',c=input.incomingPath??'C.md';
      f.text=f.texts;f.add(a,input.body??'[Evidence URL](https://example.com/startup-evidence)',input.frontmatter??{Parent:'[[B]]'});f.add(b,input.otherBody??'');f.add(c,input.incomingBody??'',input.incomingFrontmatter??{});
      if(input.attachment)f.add('Picture.png','');
      for(let i=0;i<(input.backgroundNotes??0);i++)f.add('Background-'+i+'.md','',{Status:'Context '+i});
      f.app.metadataCache.resolvedLinks=input.hostLinks??{[a]:{[b]:1}};f.app.vault.getName=()=>name;
      if(input.incomingBody&&!input.hostLinks)f.app.metadataCache.resolvedLinks[c]={[a]:1};
      const folders=new Map();
      if(input.folders){const root=f.app.vault.getRoot();root.children=[];
        for(const file of f.files.values()){let parent=root,path='';for(const part of file.path.split('/').slice(0,-1)){path=path?path+'/'+part:part;let folder=folders.get(path);if(!folder){folder=new window.ContributorFolder();folder.path=path;folder.name=part;folder.parent=parent;parent.children.push(folder);folders.set(path,folder)}parent=folder;}file.parent=parent;parent.children.push(file);}
        f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path===''||path==='/'?root:folders.get(path)??null;
      }
      f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??folders.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
      await f.acquire();ok(await f.acquisition.reconcile(),'Seeded neutral sources have genuine authority');
      const semantic={hierarchy:{hidden:['Hidden'],parents:['Parent'],children:['Child'],leftFriends:['Friend'],rightFriends:['Right'],previous:['Previous'],next:['Next'],...input.hierarchy},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
      initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:!!input.folders,renderSiblings:false}));
      // These fixtures exercise optional Eager hydration/inventory authority; On-demand startup has its own suite.
      const settings={...initial.plugin.settings,lastActivePath:a,pinnedNodes:[]};
      const pages=[...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page));
      const evidence=[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item));
      ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[],...(key==='checkpoint'?{completedMarkdownPaths:[]}: {})},pages,evidence,()=>true,key),'Actual schema-3 snapshot activation');
      f.acquisition.close();return {f,settings,pages,evidence,semantic};
    }finally{initial?.destroy();}
  };
  window.deadline=(promise,label)=>{
    let timer;return Promise.race([promise,new Promise((resolve,reject)=>{timer=window.setTimeout(()=>reject(new Error(label+' did not finish independently')),8000);})]).finally(()=>window.clearTimeout(timer));
  };
  return true;
})()`;

/** Exercise the real complete-snapshot writer, restore inventory, and repair against a separate cold graph.
 * The exchange-saves case holds closing header reads across foreground saves while attachment repair is pending. */
async function attachmentRestore(mode, settings, view) {
  const M = window.sourceModules, center = 'Assets/A.md', image = 'Assets/chart.png', pdf = 'Assets/report.pdf';
  const mixed = mode === 'mixed', referenced = mode === 'unresolved' || mixed;
  const saves = mode === 'exchange-saves', exchange = mode === 'exchange' || saves;
  const removed = exchange || ['move', 'delete', 'orphan', 'removed-owner', 'case-only', 'case-shadow',
    'returned', 'interrupted', 'edited-owner'].includes(mode);
  const archive = 'Archive/chart.png', old = mode === 'removed-owner' ? 'Assets/map.canvas' : image;
  const added = saves ? 6 : exchange ? 2 : mode === 'delete' || mode === 'orphan' ? 0 : 1;
  const removedCount = saves ? 5 : removed ? 1 : 0;
  /** Reproduce the final saved note in the independently compiled cold vault. */
  const appendProse = (vault, number) => {
    const file = vault.files.get('Typing.md'), text = vault.texts.get(file.path) + '\nProse ' + number;
    vault.texts.set(file.path, text);
    file.stat.mtime++;
    file.stat.size = text.length;
    return file;
  };
  const paperLink = mixed ? 'report.pdf' : pdf;
  const setup = async name => {
    const f = await fixture(name), { vault, metadataCache: host } = f.app;
    vault.getName = () => name;
    const root = vault.getRoot(), folders = new Map([['', root], ['/', root]]);
    vault.getRoot = () => root;
    vault.getFolderByPath = path => folders.get(path) ?? null;
    vault.getAbstractFileByPath = path => f.files.get(path) ?? vault.getFolderByPath(path);
    const add = (path, body = '') => {
      const file = f.add(path, body);
      file.stat.size = body.length || 100;
      const folder = path.includes('/') ? path.split('/')[0] : '';
      if (!folders.has(folder)) {
        const parent = Object.assign(new window.ContributorFolder(), { path: folder, name: folder, parent: root });
        folders.set(folder, parent);
        root.children.push(parent);
      }
      file.parent = folders.get(folder);
      file.parent.children.push(file);
      return file;
    };
    host.getFirstLinkpathDest = literal => f.files.get(literal) ?? f.files.get(literal + '.md')
      ?? f.files.get('Assets/' + literal) ?? f.files.get('Archive/' + literal) ?? null;
    const resolve = (owner, link) => {
      const target = host.getFirstLinkpathDest(link, owner);
      host.resolvedLinks[owner] = target ? { [target.path]: 1 } : {};
      host.unresolvedLinks[owner] = target ? {} : { [link]: 1 };
    };
    const embed = (owner, link, displayText) => {
      const original = '![[' + link + (displayText ? '|' + displayText : '') + ']]';
      add(owner, original);
      f.metadata.get(owner).embeds = [{ link, original, displayText, position: {
        start: { line: 0, col: 0, offset: 0 }, end: { line: 0, col: original.length, offset: original.length },
      } }];
      resolve(owner, link);
    };
    if (mixed) {
      add('Archive/chart.png');
      embed('Fixed.md', 'Archive/chart.png');
    }
    if (mode === 'incoming') {
      add('Assets/map.canvas');
      resolve('Assets/map.canvas', 'report.pdf');
    }
    if (removed) {
      if (mode === 'case-shadow') add('Assets/Chart.png');
      add(old);
      add('Archive/Keep.md');
      if (mode === 'removed-owner') host.resolvedLinks[old] = { [center]: 1 };
      if (mode === 'orphan' || mode === 'removed-owner') add(center);
      else {
        // A basename changes destination while an explicit path becomes a ghost. The old
        // graph and the current source catalog must both contribute the right owners.
        if (exchange) add(archive);
        embed(center, 'chart.png', 'Chart');
        embed('Explicit.md', image, 'Old chart');
        embed('Paper.md', 'report.pdf', 'Preview');
        add('Relationship.md', 'Ancestor:: [[chart.png|Old chart]]');
        resolve('Relationship.md', 'chart.png');
      }
    } else if (referenced) {
      embed(center, 'chart.png');
      embed('Paper.md', paperLink, 'Preview');
    } else add(center);
    if (mixed) {
      embed('Unrelated.md', 'missing.pdf');
      embed('Changed.md', 'missing.pdf');
      add('Typing.md', 'Original text');
      add('Journal.md', 'Original text');
    } else add('Unrelated.md');
    if (saves) {
      add('Typing.md', 'Ancestor:: [[Anchor]]');
      add('Inbound.md', 'Ancestor:: [[Typing]]');
      add('Anchor.md');
      resolve('Typing.md', 'Anchor');
      resolve('Inbound.md', 'Typing');
      // Cross a real 256-head catalog page without adding unrelated candidates to the repair.
      for (let n = 0; n < 260; n++) add('Note-' + n + '.md');
      for (let n = 1; n < removedCount; n++) add('Assets/old-' + n + '.jpg');
    }
    if (mode === 'folder-rename' || mode === 'folder-removed') {
      const oldFolder = Object.assign(new window.ContributorFolder(), { path: 'Prior', name: 'Prior', parent: root });
      root.children.push(oldFolder);
      folders.set(oldFolder.path, oldFolder);
    }
    f.offline = /** Change the host tree after the previous graph and sources are durable. */ () => {
      if (mode === 'folder-rename' || mode === 'folder-removed') {
        root.children.splice(root.children.indexOf(folders.get('Prior')), 1);
        folders.delete('Prior');
        if (mode === 'folder-removed') return;
        const folder = Object.assign(new window.ContributorFolder(), { path: 'New', name: 'New', parent: root });
        root.children.push(folder);
        folders.set(folder.path, folder);
        return;
      }
      if (removed) {
        for (let n = 0; n < removedCount; n++) {
          const path = n ? 'Assets/old-' + n + '.jpg' : old, file = f.files.get(path);
          file.parent.children.splice(file.parent.children.indexOf(file), 1);
          f.files.delete(path);
          f.metadata.delete(path);
          f.texts.delete(path);
          delete host.resolvedLinks[path];
          delete host.unresolvedLinks[path];
          if (n) add('Assets/new-' + n + '.jpg');
        }
        if (exchange) { add(pdf); add('Assets/unused.jpg'); }
        else if (mode === 'case-only') add('Assets/Chart.png');
        else if (added) add(archive);
        if (f.files.has('Explicit.md')) {
          resolve(center, 'chart.png');
          resolve('Explicit.md', image);
          resolve('Paper.md', 'report.pdf');
          resolve('Relationship.md', 'chart.png');
        }
        return;
      }
      if (mode === 'outgoing') {
        const owner = add('Assets/map.canvas');
        host.resolvedLinks[owner.path] = { 'Unrelated.md': 1 };
        return;
      }
      add(image);
      add(pdf);
      if (mode === 'incoming') resolve('Assets/map.canvas', 'report.pdf');
      if (referenced) {
        host.resolvedLinks[center] = { [image]: 1 };
        host.resolvedLinks['Paper.md'] = { [pdf]: 1 };
        host.unresolvedLinks[center] = host.unresolvedLinks['Paper.md'] = {};
      }
      if (mixed) {
        embed('New.md', pdf);
        // Match the reported 16 additions and three modified owners. Two notes changed only
        // in prose and must keep their semantic no-op path even while attachments are arriving.
        for (let i = 0; i < 13; i++) add('Assets/extra-' + i + '.png');
        for (const path of ['Typing.md', 'Journal.md']) {
          const note = f.files.get(path), text = 'Revised text';
          note.stat.mtime++;
          note.stat.size = text.length;
          f.texts.set(path, text);
        }
        const file = f.files.get('Changed.md'), text = 'Child:: [[New]]';
        file.stat.mtime++;
        file.stat.size = text.length;
        f.texts.set(file.path, text);
        f.metadata.get(file.path).embeds = [];
        host.resolvedLinks[file.path] = { 'New.md': 1 };
        host.unresolvedLinks[file.path] = {};
      }
    };
    f.open = () => {
      const index = new M.GraphIndex({ app: f.app, settings, getIndexSourceRevision: () => 0 }, f.app);
      index.scheduleOrphanCleanup = () => {};
      return index;
    };
    return f;
  };
  const f = await setup('attachments-' + mode);
  let index, oracle, cold;
  try {
    index = f.open();
    ok(await index.rebuild(), 'Seed full graph');
    ok(await index.flushSourceRepository(), 'Seed source closure');
    if (referenced) {
      ok(index.get(center).neighbours.has(mixed ? 'Archive/chart.png' : 'chart.png'), 'Original basename target');
      ok(index.get('Paper.md').neighbours.has(paperLink) && !index.get(paperLink).file, 'Originally virtual PDF');
    }
    index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration), 'Seed generation active');
    const before = (await f.cache.readSnapshotMeta()).generation;
    index.destroy();
    f.offline();
    if (mixed || exchange || mode === 'move') {
      // Another plugin lifetime may have closed its neutral source journal before it could
      // replace the graph. The next lifetime must rediscover the unchanged inbound owners.
      f.acquisition.enableInventory();
      ok(await f.acquisition.flush(), 'Offline source changes are already durable');
      f.acquisition.close();
      equal((await f.cache.readSnapshotMeta()).generation, before, 'Graph still predates source closure');
    }
    const reads = f.reads.length;
    index = f.open();
    let edits = 0;
    if (saves) {
      const source = index.sourceAcquisition, repository = source.repository, host = f.app.metadataCache;
      const page = repository.headPage.bind(repository), lookup = repository.lookupLocalDependencyCounts.bind(repository);
      let held = false;
      repository.headPage = /** Interrupt after the initial catalog and each real point recheck. */ async (...args) => {
        const selected = await page(...args);
        if (args[2]?.hostObservations && selected.next === null) held = true;
        return selected;
      };
      repository.lookupLocalDependencyCounts = /** Commit an actual foreground input before the closing root is read. */ async (...args) => {
        if (held && args[2] === true && edits < 13) {
          held = false;
          const file = appendProse(f, ++edits);
          f.app.vault.trigger('modify', file);
          host.trigger('changed', file);
          host.trigger('resolve', file);
          host.trigger('resolved');
          const parsed = await source.loadBody(file, () => true, true);
          ok(parsed && (await source.acquire(file, parsed, () => true, true)).saved, 'Foreground owner activated');
          ok(!source.hasSemanticDependencies() && !index.isSemanticWriteReady(center, image), 'Held source and graph stay read-only');
        }
        return lookup(...args);
      };
    }
    const restore = async () => {
      await index.restorePersistedSnapshot([center], { deferEagerVocabulary: true, deferEagerUrlRestore: true });
      return deadline(index.waitForSnapshotHydration(), 'Attachment hydration');
    };
    const stale = await restore();
    const rejection = {
      'folder-rename': 'folder-structure-changed', 'folder-removed': 'folder-structure-changed',
      outgoing: 'non-markdown-file-added', incoming: 'non-markdown-file-added',
      'removed-owner': 'unsupported-physical-change', 'case-only': 'possible-file-rename', 'case-shadow': 'possible-file-rename',
    }[mode];
    if (rejection) {
      ok(!index.hasIncrementalRestorePatch(), 'An unsupported owner or ambiguous identity requires complete recovery');
      ok(index.getIndexDiagnostics().some(row => row.reason === 'source-backed-physical-baseline'),
        'Use source recovery for an unsafe attachment delta');
      const d = index.getSnapshotPersistenceDiagnostics();
      equal([d.restoreRejection, d.restoreRoute], [rejection, 'source-recovery'],
        'Successful source recovery preserves the initiating rejection for history');
      if (mode === 'folder-rename' || mode === 'folder-removed') {
        const hydration = index.getSnapshotHydrationDiagnostics();
        ok(hydration.pages > 0, 'Decode the saved pages before comparing folders');
        equal([d.restoreDelta, hydration.firstFailure, hydration.relations, hydration.evidence], [{
          classification: 'folders', added: 0, removed: 0, foldersAdded: Number(mode === 'folder-rename'),
          foldersRemoved: 1, markdownAdded: 0, markdownRemoved: 0,
        }, null, 0, 0],
          'Folder drift needs neither a file delta nor a storage failure to reject the candidate');
      } else equal(d.restoreDelta?.classification, 'unsupported', 'Unsupported attachment classification');
      equal((await f.cache.readSnapshotMeta()).generation, before, 'Unsafe candidate cannot replace the old generation');
      return true;
    }
    ok(stale.restored && !stale.fresh && index.hasIncrementalRestorePatch(),
      'Stale graph offers a local patch ' + JSON.stringify(index.getIndexDiagnostics()));
    const receipt = index.getIndexDiagnostics().find(row => row.reason === 'startup-host-wave-cached-presentation');
    equal([receipt?.added, receipt?.removed, receipt?.modified], removed ? [added, removedCount, 0] : mixed ? [16, 0, 3] : [2, 0, 0],
      'Physical delta appears in restore diagnostics');
    equal(index.getSnapshotPersistenceDiagnostics().restoreDelta, {
      classification: 'attachments', added: removed ? added : mixed ? 16 : 2, removed: removedCount,
      markdownAdded: mixed ? 1 : 0, markdownRemoved: 0,
    }, 'Attachment diagnostics distinguish unchanged Markdown from new notes');
    ok(!index.isSemanticWriteReady(center, image), 'Stale snapshot cannot authorize writes');
    if (mode === 'returned' || mode === 'interrupted' || mode === 'edited-owner') {
      const source = index.sourceAcquisition, lookup = source.snapshotResolutionSources.bind(source);
      const beforePages = [...index.state.pages.values()].map(page => M.persistedPageFromGraphPage(page));
      const beforeEvidence = [...index.state.evidence.declarations()].map(item => M.persistedDeclarationFromEvidence(item));
      const beforeFingerprints = [...index.semanticFingerprints];
      if (mode === 'returned') source.snapshotResolutionSources = async (...args) => {
        const owners = await lookup(...args);
        f.add(old);
        return owners;
      };
      else {
        const patch = M.GraphBuilder.prototype.patchMarkdownFiles;
        M.GraphBuilder.prototype.patchMarkdownFiles = async function (state, files, options) {
          if (mode === 'edited-owner') {
            const prepared = await patch.call(this, state, files, options);
            ok(prepared.ok, 'All owners prepared');
            files[0].stat.mtime++;
            return prepared;
          }
          const first = await patch.call(this, state, files.slice(0, 1), options);
          ok(first.ok && files.length > 1, 'First inbound owner prepared');
          return { ...first, ok: false, cancelled: true };
        };
      }
      const interrupted = await deadline(index.reconcileRestoredSnapshot(), 'Interrupted removal repair');
      // An independent demanded-center proof can finish during the flush. The discarded
      // attachment transaction must not publish authority for the full graph.
      ok(!interrupted.reconciled && !index.hasCurrentFullSemanticGraph(), 'No interrupted global authority');
      equal([...index.state.pages.values()].map(page => M.persistedPageFromGraphPage(page)), beforePages,
        'Interrupted repair leaves the prior read intact');
      equal([...index.state.evidence.declarations()].map(item => M.persistedDeclarationFromEvidence(item)), beforeEvidence,
        'Interrupted repair preserves prior declarations');
      equal([...index.semanticFingerprints], beforeFingerprints, 'Interrupted repair preserves applied fingerprints');
      equal((await f.cache.readSnapshotMeta()).generation, before, 'Interrupted repair keeps the old generation');
      return true;
    }
    if (mode === 'replaced') {
      const source = index.sourceAcquisition, lookup = source.snapshotResolutionSources.bind(source);
      const original = f.files.get(image);
      source.snapshotResolutionSources = async (...args) => {
        const impacted = await lookup(...args);
        const replacement = Object.assign(new window.ContributorFile(image), { parent: original.parent, stat: { ...original.stat } });
        original.parent.children[original.parent.children.indexOf(original)] = replacement;
        f.files.set(image, replacement);
        return impacted;
      };
      const result = await deadline(index.reconcileRestoredSnapshot(), 'Interrupted attachment repair');
      ok(f.files.get(image) !== original && !result.reconciled, 'Same-stat replacement cancels after lookup');
      ok(!index.isSemanticWriteReady(center, image), 'Interrupted repair cannot grant authority');
      equal((await f.cache.readSnapshotMeta()).generation, before, 'Interrupted repair cannot activate a generation');
      return true;
    }
    const commits = new Map(), publish = index.commitPreparedFile.bind(index);
    index.commitPreparedFile = (commit, apply) => {
      commits.set(commit.sourcePath, commit.semanticChanged);
      return publish(commit, apply);
    };
    const result = await deadline(index.reconcileRestoredSnapshot(), 'Attachment repair');
    if (mixed) equal([commits.get('Typing.md'), commits.get('Journal.md')], [false, false], 'Prose-only owners skip graph rewrites');
    ok(result.reconciled && result.coveredSourceRevision === 0, 'Source-fenced patch ' + JSON.stringify(result));
    equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'No full rebuild for attachment changes');
    ok(index.isSemanticWriteReady(center, image), 'Repaired graph regains authority');
    ok(f.reads.slice(reads).every(path => path.endsWith('.md')), 'Attachments never require body reads');
    if (removed) {
      equal(f.reads.slice(reads), saves ? Array(13).fill('Typing.md') : [], 'Only actual foreground saves read Markdown');
      const repair = index.getSnapshotPersistenceDiagnostics().lastRepair;
      const owners = saves ? 6 : mode === 'orphan' ? 0 : exchange ? 4 : 3;
      equal([result.patched, repair.targets], [owners, owners], 'Repair scope matches actual edits and inbound owners');
      if (saves) {
        const d = index.sourceAcquisition.getRecoveryDiagnostics();
        equal([edits, d.restartRootSequenceChanges, d.restartRootSequenceReuses, d.restartRootSequenceUnproven],
          [13, 13, 13, 0], 'Every real interruption closes under the selected root');
        equal([d.restartOwnersExamined, d.restartOwnersRepeated, d.restartRootSequenceRechecks],
          [f.app.vault.getMarkdownFiles().length + 13, 13, 13], 'No full scan repeated');
        equal(d.inventories.recent, [], 'No broad source inventory');
        equal([...commits.keys()].sort(), [center, 'Explicit.md', 'Paper.md', 'Relationship.md', 'Typing.md', 'Inbound.md'].sort(),
          'No unrelated owner enters the mixed repair');
        equal(commits.get('Typing.md'), false, 'Prose-only changes preserve the compiled relationships');
        ok(index.get('Typing.md').neighbours.get('Anchor.md')?.isParent, 'Outgoing ontology survives');
        ok(index.get('Typing.md').neighbours.get('Inbound.md')?.isChild, 'Incoming ontology survives');
      }
      if (mode === 'move' || mode === 'exchange') {
        equal(repair.extraReferrers, owners, 'An already closed journal still recovers old and new referrers');
      }
      if (mode === 'orphan') ok(!index.state.pages.has(image), 'A deleted orphan leaves no phantom page');
      else {
        const destination = added ? archive : 'chart.png';
        ok(index.get(center).neighbours.has(destination), 'Basename re-resolved');
        ok(!index.get(image)?.file && index.get('Explicit.md').neighbours.has(image), 'Explicit path is a ghost');
        ok(index.get('Relationship.md').neighbours.get(destination)?.isParent, 'Non-default ontology owner re-resolved');
      }
    } else if (!mixed) equal(result.patched, referenced ? 2 : 0, 'Only referrers require Markdown patches');
    if (referenced) {
      ok(index.get(center).neighbours.has(image) && index.get(image).neighbours.has(center), 'Basename now resolves both ways');
      ok(index.get('Paper.md').neighbours.has(pdf) && index.get(pdf).neighbours.has('Paper.md'), 'Resolved PDF embed');
    }
    if (mixed) {
      ok(!index.get(center).neighbours.has('Archive/chart.png'), 'Nearby file supersedes the basename collision');
      ok(index.get('Fixed.md').neighbours.has('Archive/chart.png'), 'Explicit archive path is unaffected');
      ok(index.get('missing.pdf')?.neighbours.has('Unrelated.md'), 'A shared virtual survives losing one owner');
    }
    let writing;
    const persist = index.persistIndexedDbSnapshot.bind(index);
    index.persistIndexedDbSnapshot = (...args) => writing = persist(...args);
    index.finishStartupSnapshot();
    ok(writing && await deadline(writing, 'Replacement write'), 'Startup consumes pending replacement');
    const replacement = (await f.cache.readSnapshotMeta()).generation;
    ok(replacement && replacement !== before, 'Repaired graph activated');
    cold = await setup('cold-attachments-' + mode);
    cold.offline();
    if (saves) for (let n = 1; n <= 13; n++) appendProse(cold, n);
    oracle = cold.open();
    ok(await oracle.rebuild(), 'Independent cold graph');
    ok(await oracle.flushSourceRepository(), 'Cold source closure');
    const declarations = graph => [...graph.state.evidence.declarations()]
      .map(item => JSON.stringify(M.persistedDeclarationFromEvidence(item))).sort();
    const search = (graph, query) => graph.search(query, 20, 'vault').map(page => page.path).sort();
    const relations = page => M.persistedPageFromGraphPage(page).relations.sort((a, b) => a.targetPath.localeCompare(b.targetPath));
    const parity = () => {
      const { pages } = index.state;
      equal([...pages.keys()].sort(), [...oracle.state.pages.keys()].sort(), 'Cold page inventory');
      for (const query of ['chart', 'report']) equal(search(index, query), search(oracle, query), 'Cold search for ' + query);
      for (const [path, expected] of oracle.state.pages) {
        equal(relations(pages.get(path)), relations(expected), 'Cold relation roles and directions for ' + path);
        for (const [target, relation] of pages.get(path).neighbours) {
          ok(relation.target === pages.get(target), 'Canonical relation target ' + target + ' on ' + path);
        }
      }
      equal(declarations(index), declarations(oracle), 'Cold provenance including removed virtual declarations');
      for (const path of removed ? [...pages.keys()].filter(path => !pages.get(path).isFolder) : [center, image, pdf]) {
        ok(index.get(path).file === (f.files.get(path) ?? null), 'Live file identity for ' + path);
        const page = M.persistedPageFromGraphPage(index.get(path)), expected = M.persistedPageFromGraphPage(oracle.get(path));
        equal({ ...page, relations: undefined }, { ...expected, relations: undefined }, 'Cold presentation for ' + path);
        equal(view(index, path), view(oracle, path), 'Cold visible neighborhood and gates for ' + path);
      }
    };
    parity();
    index.destroy();
    index = f.open();
    const warm = await restore();
    ok(warm.restored && warm.fresh && index.isFullSnapshotHydrated(),
      'Replacement restarts fresh ' + JSON.stringify(index.getIndexDiagnostics()));
    ok(await index.flushSourceRepository(), 'Warm source closure');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'Warm restart does not rebuild');
    const counters = index.getSourceAcquisitionCounters();
    for (const key of ['vaultReads', 'parses', 'repaired']) equal(counters[key], 0, 'Warm reuse avoids ' + key);
    /** A fresh generation should need one native header pass and no more source or graph work. */
    const checkReuse = () => {
      const source = index.getSourceAcquisitionCounters(), recovery = index.sourceAcquisition.getRecoveryDiagnostics();
      equal([source.checked, source.vaultReads, source.parses, source.repaired, source.resolutionRefreshes], [0, 0, 0, 0, 0],
        'No reacquisition after mixed recovery');
      equal([recovery.restartOwnersExamined, recovery.restartOwnersRepeated, recovery.inventories.recent.length],
        [f.app.vault.getMarkdownFiles().length, 0, 0], 'Only one unchanged restart comparison');
      equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'No follow-up rebuild');
    };
    if (saves) checkReuse();
    parity();
    index.finishStartupSnapshot();
    equal((await f.cache.readSnapshotMeta()).generation, replacement, 'Warm graph keeps its generation');
    const persistence = index.getSnapshotPersistenceDiagnostics();
    ok(!persistence.pending && !persistence.active, 'No outstanding warm rewrite');
    if (removed) {
      index.destroy();
      index = f.open();
      ok((await restore()).fresh && await index.flushSourceRepository(), 'Second warm restart stays fresh');
      if (saves) checkReuse();
      parity();
      index.finishStartupSnapshot();
      equal((await f.cache.readSnapshotMeta()).generation, replacement, 'Second warm restart reuses the activation');
      const second = index.getSnapshotPersistenceDiagnostics();
      ok(!second.pending && !second.active, 'Second restart schedules no additional write');
    }
    return true;
  } finally {
    index?.destroy();
    oracle?.destroy();
    cold?.close();
    f.close();
  }
}

/** Exercise the same warm Eager settings for startup repairs and post-activation edits. */
function eagerRestartSettings(lastActivePath) {
  return centerGateSettings({
    indexingMode: 'eager', urlIndexingMode: 'background', lastActivePath, pinnedNodes: [],
    hierarchy: { hidden: ['Hidden'], parents: ['Parent', 'Ancestor'], children: ['Child'], leftFriends: ['Friend'],
      rightFriends: ['Right'], previous: ['Previous'], next: ['Next'], exclusions: [] },
    inferAllLinksAsFriends: false, inverseInfer: false, showFullTagName: true, tagStyleList: [], renderSiblings: false,
  });
}

for (const mode of ['unresolved', 'mixed', 'unreferenced', 'folder-rename', 'folder-removed', 'outgoing', 'incoming', 'replaced',
  'move', 'exchange', 'exchange-saves', 'delete', 'orphan', 'removed-owner', 'case-only', 'case-shadow', 'returned', 'interrupted', 'edited-owner'
]) test('Eager attachment changes on restart (' + mode + ')', /** Run each host delta in its own IndexedDB profile. */ async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    const settings = eagerRestartSettings('Assets/A.md');
    assert(await browser.evaluate(`(${attachmentRestore})(${JSON.stringify(mode)}, ${JSON.stringify(settings)}, ${currentNeighborhoodView})`));
  } finally { await browser.cleanup(); }
});

/** Seed a real saved graph, change the native tree while the plugin is absent and compare
 * the repaired index with a separate cold compilation, including search and both edge directions. */
async function addedFolderRestore(mode, settings) {
  const M = window.sourceModules;
  const attachment = mode.startsWith('attachment');
  const combined = mode === 'attachment and Markdown';
  const image = (mode === 'attachment separate' ? 'Library/' : 'Library/New/') + 'diagram.png';
  const setup = /** Each side of the comparison has an independent native tree and database. */ async name => {
    const f = await fixture(name), { vault, metadataCache: host } = f.app;
    const root = vault.getRoot(), folders = new Map([['', root], ['/', root]]);
    vault.getName = () => name;
    vault.getRoot = () => root;
    vault.getFolderByPath = path => folders.get(path) ?? null;
    vault.getAbstractFileByPath = path => f.files.get(path) ?? vault.getFolderByPath(path);
    const folder = /** Construct actual nested parent and child identities. */ path => {
      if (folders.has(path)) return folders.get(path);
      const parts = path.split('/'), leaf = parts.pop(), parent = folder(parts.join('/'));
      const value = Object.assign(new window.ContributorFolder(), { path, name: leaf, parent });
      parent.children.push(value);
      folders.set(path, value);
      return value;
    };
    const add = /** Keep the flat file inventory in agreement with traversal. */ (path, text = '') => {
      const file = f.add(path, text);
      file.parent = folder(path.split('/').slice(0, -1).join('/'));
      file.parent.children.push(file);
      file.stat.size = text.length;
      return file;
    };
    folder('Library');
    add('Anchor.md');
    add('Waiting.md', 'Ancestor:: [[Child0]]');
    if (attachment && mode !== 'attachment alone') {
      add('Embed.md', '![[diagram.png]]');
      f.metadata.get('Embed.md').embeds = [{link:'diagram.png',original:'![[diagram.png]]',position:{
        start:{line:0,col:0,offset:0},end:{line:0,col:16,offset:16},
      }}];
      host.unresolvedLinks['Embed.md'] = {'diagram.png':1};
    }
    const target = mode === 'existing' || mode === 'unrelated' ? 'Library' : 'Library/New/Branch';
    const child = target + '/Child0.md';
    host.getFirstLinkpathDest = literal => f.files.get(literal) ?? f.files.get(literal + '.md')
      ?? (literal === 'Child0' ? f.files.get(child) : literal === 'diagram.png' ? f.files.get(image) : null);
    host.unresolvedLinks['Waiting.md'] = { Child0: 1 };
    f.offline = /** Change the tree and resolver bindings while K-Plex is closed. */ () => {
      if (mode === 'case collision') { folder('library'); return; }
      if (mode === 'unbounded') { for (let n = 0; n < 257; n++) folder('Set' + n); return; }
      if (mode === 'missing parent') { folder('Library/New').parent = null; return; }
      if (attachment) {
        folder('Library/New');
        const file = add(image);
        file.stat.size = 128;
        if (mode === 'attachment outgoing') host.resolvedLinks[image] = {'Anchor.md':1};
        if (mode === 'attachment collision') add('Library/New/Diagram.png');
        if (mode !== 'attachment alone') {
          host.unresolvedLinks['Embed.md'] = {};
          host.resolvedLinks['Embed.md'] = {[image]:1};
        }
        if (!combined) return;
      }
      if (mode === 'unrelated') folder('Elsewhere');
      else if (mode !== 'existing') folder('Library/New/Empty');
      if (mode === 'empty') return;
      if (mode === 'unsupported file') { add('Library/New/map.canvas'); return; }
      for (let n = 0; n < 9; n++) {
        const file = add(target + '/Child' + n + '.md', 'Ancestor:: [[Anchor]]');
        host.resolvedLinks[file.path] = { 'Anchor.md': 1 };
      }
      host.unresolvedLinks['Waiting.md'] = {};
      host.resolvedLinks['Waiting.md'] = { [child]: 1 };
    };
    f.open = /** Reuse durable state only. */ () => new M.GraphIndex({ app: f.app, settings, getIndexSourceRevision: () => 0 }, f.app);
    f.replaceFolder = /** Swap native object identity without a structural notification. */ () => {
      const path = 'Library/New/Empty', old = folders.get(path);
      const replacement = Object.assign(new window.ContributorFolder(), {path, name: old.name, parent: old.parent});
      old.parent.children[old.parent.children.indexOf(old)] = replacement;
      folders.set(path, replacement);
    };
    return f;
  };
  const f = await setup('addition-' + mode);
  let index, cold, oracle;
  try {
    index = f.open();
    ok(await index.rebuild() && await index.flushSourceRepository(), 'Seed complete input');
    index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration), 'Seed generation durable');
    const previous = await f.cache.readSnapshotMeta();
    index.destroy();
    f.offline();
    const open = /** Preserve Eager admission and wait for private hydration. */ async () => {
      index = f.open();
      await index.restorePersistedSnapshot(['Anchor.md'], {deferEagerVocabulary:true, deferEagerUrlRestore:true});
      return index.waitForSnapshotHydration();
    };
    const result = await open();
    const receipt = index.getSnapshotPersistenceDiagnostics();
    if (['case collision','unbounded','unsupported file','missing parent','attachment outgoing','attachment collision'].includes(mode)) {
      ok(!index.hasIncrementalRestorePatch(), 'Ambiguous or unsupported additions require a rebuild');
      equal(receipt.restoreRejection, 'folder-structure-changed', 'Retain the initiating rejection');
      equal((await f.cache.readSnapshotMeta()).generation, previous.generation, 'Old generation preserved');
      return true;
    }
    ok(result.restored && !result.fresh && index.hasIncrementalRestorePatch(), 'A fully accounted new tree must support local repair');
    const added = mode === 'existing' ? 0 : mode === 'unrelated' || attachment && !combined ? 1 : mode === 'empty' ? 2 : 3;
    equal([receipt.restoreDelta.classification, receipt.restoreDelta.foldersAdded, receipt.restoreDelta.foldersRemoved,
      receipt.restoreDelta.markdownAdded], [added ? 'folders' : 'markdown', added || undefined, added ? 0 : undefined,
      mode === 'empty' || attachment && !combined ? 0 : 9], 'Folder and note counts');
    if (attachment) equal(receipt.restoreDelta.added, combined ? 10 : 1, 'Count the attachment once');
    ok(!index.hasCurrentFullSemanticGraph() && (!added || !index.completePhysicalFolderInventory), 'Stale tree cannot grant authority');
    if (mode === 'replaced') f.replaceFolder();
    const interrupt = ['interrupted','unlinked','late edit','attachment edited','attachment replaced','attachment new link'].includes(mode);
    let prepared = false;
    if (interrupt) {
      const original = M.GraphBuilder.prototype.prepareEndpointRepair;
      M.GraphBuilder.prototype.prepareEndpointRepair = /** Invalidate the tree immediately before activation. */ async function (...args) {
        const batch = await original.apply(this, args);
        prepared = !!batch?.current();
        ok(!index.state.pages.has('folder:Library/New'), 'Staged tree is still private');
        if (mode === 'unlinked') f.app.vault.getFolderByPath('Library/New/Branch').children.pop();
        else if (mode === 'late edit') f.files.get('Library/New/Branch/Child0.md').stat.mtime++;
        else if (mode === 'attachment edited') f.files.get(image).stat.size++;
        else if (mode === 'attachment new link') f.app.metadataCache.unresolvedLinks[image] = {'unknown':1};
        else if (mode === 'attachment replaced') f.files.set(image, Object.assign(new window.ContributorFile(image), f.files.get(image)));
        else f.replaceFolder();
        return batch;
      };
    }
    const repair = await index.reconcileRestoredSnapshot();
    if (mode === 'replaced' || interrupt) {
      if (interrupt) ok(prepared, 'Revision changed after preparation');
      ok(!repair.reconciled && !index.hasCurrentFullSemanticGraph(), 'Invalidated plan cannot publish');
      ok(!index.state.pages.has('folder:Library/New'), 'No leaked folder pages on rollback');
      equal((await f.cache.readSnapshotMeta()).generation, previous.generation, 'No stale activation');
      return true;
    }
    ok(repair.reconciled && repair.coveredSourceRevision === 0, 'Close source journal and patch '+JSON.stringify(repair));
    ok(index.completePhysicalFolderInventory, 'Physical tree confirmed at publication');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'No full compiler');
    ok(await index.flushSourceRepository(), 'Current sources');
    index.acknowledgeHostPresentation();
    const persist = index.persistIndexedDbSnapshot.bind(index);
    let writing;
    index.persistIndexedDbSnapshot = (...args) => writing = persist(...args);
    index.finishStartupSnapshot();
    ok(await writing, 'Activate immediately even for empty folders');
    const active = await f.cache.readSnapshotMeta();
    ok(active.generation !== previous.generation && active.vaultSignature === M.computeVaultSignature(f.app), 'Durable current inventory');
    cold = await setup('oracle-' + mode);
    cold.offline();
    oracle = cold.open();
    ok(await oracle.rebuild() && await oracle.flushSourceRepository(), 'Independent cold graph');
    const graph = /** Compare stored values independently of page and declaration iteration order. */ source => ({
      pages: [...source.state.pages.values()].map(page => {
        const row = M.persistedPageFromGraphPage(page);
        row.relations.sort((a,b) => a.targetPath.localeCompare(b.targetPath));
        return JSON.stringify(row);
      }).sort(),
      evidence: [...source.state.evidence.declarations()].map(row => JSON.stringify(M.persistedDeclarationFromEvidence(row))).sort(),
      search: ['New','Empty','Child0','Branch','diagram'].map(query => source.search(query,20,'vault').map(page => page.path).sort()),
    });
    const expected = graph(oracle);
    const parity = /** Check both persisted facets and live canonical endpoint identities. */ () => {
      if (attachment) {
        ok(index.get(image)?.file === f.files.get(image), 'Bound attachment');
        if (mode !== 'attachment alone') ok(index.get('Embed.md').neighbours.get(image)?.target === index.get(image), 'Embed resolved');
      }
      const actual = graph(index);
      for (const key of Object.keys(expected)) equal(actual[key], expected[key], 'Cold '+key+' equivalence');
      for (const page of index.state.pages.values()) for (const [path, edge] of page.neighbours) {
        ok(edge.target === index.state.pages.get(path), 'Canonical endpoint for '+path);
      }
    };
    parity();
    for (let repeat = 0; repeat < 2; repeat++) {
      index.destroy();
      ok((await open()).fresh, 'Warm restart '+repeat);
      ok(await index.flushSourceRepository(), 'Warm source authority');
      index.acknowledgeHostPresentation();
      index.finishStartupSnapshot();
      const p = index.getSnapshotPersistenceDiagnostics(), counters = index.getSourceAcquisitionCounters();
      ok(!p.pending && !p.active && !p.restoreRejection && !p.restoreDelta, 'No recurrent rejection or save');
      equal([counters.vaultReads, counters.parses, index.getSemanticPreparationDiagnostics().fullBuilds], [0,0,0], 'No repeated work');
      equal((await f.cache.readSnapshotMeta()).generation, active.generation, 'Same active generation');
      parity();
    }
    return true;
  } finally { index?.destroy(); oracle?.destroy(); cold?.close(); f.close(); }
}

for (const mode of ['existing','unrelated','nested','empty','case collision','unsupported file','missing parent',
  'attachment alone','attachment nested','attachment separate','attachment and Markdown','attachment outgoing',
  'attachment collision','attachment edited','attachment replaced','attachment new link',
  'unbounded','replaced','interrupted','unlinked','late edit']) {
  test('Eager folder changes on restart (' + mode + ')', /** Isolate the native tree and any fault injection. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      await browser.evaluate(initialize);
      const settings = eagerRestartSettings('Anchor.md');
      assert(await browser.evaluate(`(${addedFolderRestore})(${JSON.stringify(mode)}, ${JSON.stringify(settings)})`));
    } finally { await browser.cleanup(); }
  });
}

/** Drive whole-graph startup activation, then exercise the separate single-page refresh path. */
async function durableProse(settings, view) {
  const M = window.sourceModules, name = 'durable-prose', f = await fixture(name);
  const { vault, metadataCache: host } = f.app;
  vault.getName = /** Share only this fixture's IndexedDB across restarts. */ () => name;
  const owner = f.add('Typing.md', 'Parent:: [[Anchor]]'), parent = f.add('Anchor.md');
  host.resolvedLinks[owner.path] = { [parent.path]: 1 };
  let index, revision, writing;
  /** Recreate the runtime and observe its actual asynchronous writes, including cleanup. */
  const open = () => {
    revision = 0;
    writing = undefined;
    index = new M.GraphIndex({ app: f.app, settings,
      getIndexSourceRevision: /** Advance once per native save. */ () => revision }, f.app);
    index.scheduleOrphanCleanup = /** Keep fixture teardown independent of idle maintenance. */ () => {};
    const persist = index.persistIndexedDbSnapshot.bind(index);
    index.persistIndexedDbSnapshot = /** Join the startup or edit writer without changing admission. */
      (...args) => writing = persist(...args);
  };
  /** Await promotion after the preview, retaining only the native vault and durable stores. */
  const restart = async () => {
    index.destroy();
    open();
    await index.restorePersistedSnapshot([owner.path], { deferEagerVocabulary: true, deferEagerUrlRestore: true });
    return deadline(index.waitForSnapshotHydration(), 'Durable prose restart');
  };
  try {
    open();
    ok(await index.rebuild() && await index.flushSourceRepository(), 'Initial authoritative graph');
    index.finishStartupSnapshot();
    ok(writing && await deadline(writing, 'Seed write'), 'Initial snapshot activation');
    const before = await f.cache.readSnapshotMeta();
    for (let n = 0; n < 8; n++) {
      const file = f.add('Added-' + n + '.md', 'Parent:: [[Anchor]]');
      host.resolvedLinks[file.path] = { [parent.path]: 1 };
    }
    const stale = await restart();
    ok(stale.restored && !stale.fresh && index.hasIncrementalRestorePatch(), 'Pending local additions');
    const repair = await deadline(index.reconcileRestoredSnapshot(), 'Eight additions');
    ok(repair.reconciled && repair.patched === 8, 'Eight changed owners reconciled');
    index.finishStartupSnapshot();
    ok(writing && await deadline(writing, 'Repaired graph'), 'Repaired snapshot activation');
    let active = await f.cache.readSnapshotMeta();
    ok(active.generation !== before.generation, 'All eight additions are durable before the first edit');
    const expected = view(index, parent.path);
    equal(expected.children.length, 9, 'Original owner and all eight new children');
    // Coalesce three saves against the same durable stamp, then advance from the refreshed root.
    for (const [saves, refreshes] of [[3, 1], [1, 2]]) {
      writing = undefined;
      for (let n = 0; n < saves; n++) {
        const text = f.texts.get(owner.path) + '\nPlain prose ' + ++revision;
        f.texts.set(owner.path, text);
        owner.stat.mtime++;
        owner.stat.size = text.length;
        vault.trigger('modify', owner);
        host.trigger('changed', owner);
        host.trigger('resolve', owner);
        host.trigger('resolved');
        ok(await index.refreshVisibleMarkdownPath(owner.path), 'Published a visible prose save');
        ok(await index.flushSourceRepository(), 'Prose source closure');
        index.acknowledgeHostPresentation();
        equal(view(index, parent.path), expected, 'Parent gates and ordered children stay stable');
      }
      // Advance the five-minute idle interval only. The production writer owns focus and closure.
      ok(!writing && index.snapshotPersistTimer !== null, 'Edits share one pending save');
      window.clearTimeout(index.snapshotPersistTimer);
      index.snapshotPersistTimer = null;
      index.startSnapshotPersist(index.snapshotPersistGeneration);
      ok(writing && await deadline(writing, 'Page refresh'), 'Saved the latest physical stamp');
      const next = await f.cache.readSnapshotMeta(), d = index.getSnapshotPersistenceDiagnostics();
      equal([d.pageRefreshes, d.writerPatch.physicalOnly, d.admittedCancellations], [refreshes, 1, 0],
        'One physical refresh per burst without interrupted replacements');
      equal(next.generation, active.generation, 'No full snapshot replacement after prose edits');
      ok(next.createdAt > active.createdAt && next.vaultSignature === M.computeVaultSignature(f.app),
        'The refreshed root records the current inventory');
      const points = await f.cache.getPages(next.generation, [owner.path]);
      equal(points.get(owner.path).mtime, owner.stat.mtime, 'Preview reads the last saved stamp');
      active = next;
    }
    equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'No full graph build for additions or edits');
    for (let attempt = 0; attempt < 2; attempt++) {
      const warm = await restart();
      ok(warm.restored && warm.fresh && index.isFullSnapshotHydrated(), 'Fresh chunked restart');
      ok(await index.flushSourceRepository(), 'Fresh source closure');
      index.finishStartupSnapshot();
      equal(index.get(owner.path).mtime, owner.stat.mtime, 'Chunk hydration reads the last saved stamp');
      equal(view(index, parent.path), expected, 'All nine children and parent gates survive restart');
      const source = index.getSourceAcquisitionCounters(), d = index.getSnapshotPersistenceDiagnostics();
      equal([source.checked, source.vaultReads, source.parses, source.repaired, index.getSemanticPreparationDiagnostics().fullBuilds],
        [0, 0, 0, 0, 0], 'No source reacquisition or graph rebuild');
      ok(!writing && !d.pending && !d.active, 'Neither restart schedules another save');
    }
    return true;
  } finally { index?.destroy(); f.close(); }
}

test('prose after eight durable additions updates only the saved page and survives two warm restarts',
  /** Use a fresh browser profile with actual IndexedDB point and chunk readers. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      await browser.evaluate(initialize);
      const settings = eagerRestartSettings('Typing.md');
      assert(await browser.evaluate(`(${durableProse})(${JSON.stringify(settings)}, ${currentNeighborhoodView})`));
    } finally { await browser.cleanup(); }
  });

test('body-free startup keeps pending pin styles on the same note only, without reading extra bodies',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('pin-style-handoff');
   Object.assign(settings,{indexingMode:'on-demand',pinnedNodes:['A.md','B.md','C.md'],noteTypeField:'Type',primaryTagField:'Style',tagStyleList:['#concept']});
   const i=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);
   try{
    for(const path of settings.pinnedNodes){
     const file=f.files.get(path);
     f.metadata.get(path).hostTags=['#concept'];
     i.state.pages.set(path,{...i.hostFileSearchPage(file),file,mtime:file.stat.mtime,noteType:'Previous',primaryStyleTag:'#concept',styleTags:['#concept/sub']});
    }
    f.metadata.get('B.md').frontmatter.Type='Changed';
    const replacement=f.add('C.md','');f.metadata.get('C.md').hostTags=['#concept'];
    const reads=f.reads.length;
    ok(await i.initializeOnDemandBaseline(),'Published structural graph');
    const a=i.state.pages.get('A.md'),b=i.state.pages.get('B.md'),c=i.state.pages.get('C.md');
    equal(i.getPresentationStatus(a).styleTags,'pending','Retaining presentation cannot certify the field');
    equal(a.primaryStyleTag,'#concept','Unrelated pins keep their styled border');equal(a.noteType,'Previous','Pending type retained');
    equal(a.styleTags[0],'#concept/sub','Additional presentation tags retained');
    equal(b.noteType,'Changed','Ready fields still replace their previous values');
    ok(c.file===replacement&&!c.primaryStyleTag&&!c.noteType,'Same-path replacements cannot inherit styles');
    equal(f.reads.length,reads,'Presentation continuity needs no body reads');return true;
   }finally{i.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('parser5 label upgrade preserves URL-free sources and a settled canvas across a new embed',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('parser5-embed-edit');let index,release;
   try{
    const db=await f.cache.open();
    await edit(db,['sourceHeads','bodies','urlOwners'],async tx=>{
     for(const store of ['sourceHeads','bodies','urlOwners']){
      const rows=await value(tx.objectStore(store).getAll());
      for(const row of rows){if(store==='sourceHeads')row.bodyParserVersion=5;else row.parserVersion=5;tx.objectStore(store).put(row)}
     }
    });
    let diagnostics=new M.StartupDiagnostics();diagnostics.begin(false);
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0,startupDiagnostics:diagnostics},f.app);index.scheduleOrphanCleanup=()=>{};
    release=index.acquireSemanticDemand('A.md');
    await index.restorePersistedSnapshot(['A.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true});
    await deadline(index.waitForSnapshotHydration(),'upgrade hydration');
    ok(await deadline(index.flushSourceRepository(),'upgrade source closure'),'Source upgrade settles');
    const upgraded=index.getSourceAcquisitionCounters();
    equal(upgraded.vaultReads,1,'Label-only upgrade reads the URL owner, not URL-free notes');
    equal(upgraded.parses,1,'Label-only upgrade parses only the URL owner');
    await index.refreshSemanticSettings();
    const generation=(await index.indexedDb.readSnapshotMeta()).generation;
    for(let cycle=0;cycle<2;cycle++){
     release();release=null;index.destroy();
     diagnostics=new M.StartupDiagnostics();diagnostics.begin(false);
     index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0,startupDiagnostics:diagnostics},f.app);index.scheduleOrphanCleanup=()=>{};
     release=index.acquireSemanticDemand('A.md');
     await index.restorePersistedSnapshot(['A.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true});
     ok((await deadline(index.waitForSnapshotHydration(),'unchanged upgrade restart')).restored,'Unchanged restart reuses saved graph');
     ok(await deadline(index.flushSourceRepository(),'unchanged source closure'),'Unchanged source closure');
     const warm=index.getSourceAcquisitionCounters();
     for(const counter of ['checked','vaultReads','parses','repaired'])equal(warm[counter],0,'Unchanged restart does not repeat '+counter);
     for(const [counter,count]of Object.entries(diagnostics.snapshot().sessionWork))equal(count,0,'Unchanged restart admits no '+counter);
     equal((await index.indexedDb.readSnapshotMeta()).generation,generation,'Unchanged restart keeps the activated generation');
    }
    const before=index.getNeighborhood('A.md');ok(before.parents.some(n=>n.page.path==='B.md'),'Settled parent before edit');
    const reads=index.getSourceAcquisitionCounters().vaultReads;
    const url='https://www.youtube.com/watch?v=vBgrvVY1jGo',file=f.files.get('A.md');
    f.texts.set(file.path,'[Evidence URL](https://example.com/startup-evidence)\\n![Video caption]('+url+' "Video title")');
    file.stat.mtime++;f.app.vault.trigger('modify',file);
    ok(await deadline(index.flushSourceRepository(),'edited source closure'),'Edited source settles');
    await index.patchMarkdownPaths([file.path]);
    ok(index.getNeighborhood('A.md').parents.some(n=>n.page.path==='B.md'),'Stationary parent survives edit');
    ok(index.getNeighborhood('A.md').children.some(n=>n.page.path===url),'Stationary canvas includes new embed');
    equal(index.getSourceAcquisitionCounters().vaultReads-reads,1,'Settled embed edit reads only the changed owner');
    equal(diagnostics.snapshot().sessionWork.sourceInventoryPasses,0,'Settled embed edit does not start a global source inventory');
    equal(diagnostics.snapshot().sessionWork.fullBuildStarts,0,'Settled embed edit does not rebuild the graph');
    return true;
   }finally{release?.();index?.destroy();f.close()}
  })()`));
 }finally{await browser.cleanup()}
});

for(const {creationStamp,sameMtime=false} of [{creationStamp:false},{creationStamp:true},{creationStamp:true,sameMtime:true}])test('an existing-note embed during preview search retains bounded cached repair (creation stamp '+creationStamp+', same mtime '+sameMtime+')',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('embed-preview-search-${creationStamp}-${sameMtime}','active',{incomingFrontmatter:{'excalidraw-plugin':'parsed'}});let index,release;let revision=0,injected=false;
   try{
    const diagnostics=new M.StartupDiagnostics();diagnostics.begin(false);
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>revision,startupDiagnostics:diagnostics},f.app);index.scheduleOrphanCleanup=()=>{};
    const prepare=index.preparePresentationPublication;
    index.preparePresentationPublication=async function(...args){
     if(!injected&&this.snapshotHydrationDiagnostics.phase==='preview-search'&&this.snapshotHydrationDiagnostics.pages>0){
      injected=true;const file=f.files.get('C.md');f.texts.set(file.path,'![Same video](https://example.com/startup-evidence)');if(!${sameMtime})file.stat.mtime++;file.stat.size++;if(${creationStamp})file.stat.ctime++;
      revision++;f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);
     }return prepare.apply(this,args);
    };
    release=index.acquireSemanticDemand('A.md');await index.restorePersistedSnapshot(['A.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true});
    await deadline(index.waitForSnapshotHydration(),'Changed-note cache restoration');ok(injected,'Actual preview-search boundary exercised');
    ok(index.hasIncrementalRestorePatch(),'An edit of one existing Markdown owner retains the finite cached patch plan: '+JSON.stringify(index.getSnapshotHydrationDiagnostics()));
    const repaired=await deadline(index.reconcileRestoredSnapshot(),'Bounded changed-owner repair');ok(repaired.reconciled,'Finite repair closes: '+JSON.stringify({repaired,decisions:index.getIndexDiagnostics(),source:index.getSourceAcquisitionCounters()}));
    ok(index.get('C.md').neighbours.has('https://example.com/startup-evidence'),'Edited note contributes the existing video URL');
    ok(index.get('A.md').neighbours.get('B.md')?.isParent,'Unchanged relationships remain');
    equal(index.getIndexDiagnostics().some(row=>row.reason==='snapshot-markdown-creation-stamp-changed'),${creationStamp},'Creation-stamp change is distinguished without recording a note path');
    equal(index.getSourceAcquisitionCounters().vaultReads,1,'Only the edited note needs current bytes');equal(index.getSourceAcquisitionCounters().parses,1,'Only the edited note is reparsed');
    equal(diagnostics.snapshot().sessionWork.sourceInventoryPasses,0,'No global Markdown-source audit');equal(diagnostics.snapshot().sessionWork.fullBuildStarts,0,'No full rebuild');
    return true;
   }finally{release?.();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const extra of ['unchanged-incarnation','replacement','attachment','folder'])test('changed-note hydration retry rejects unrelated '+extra+' drift',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('embed-preview-extra-${extra}','active',{attachment:'${extra}'==='attachment'});let index,release,revision=0,injected=false;
   try{
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>revision},f.app);index.scheduleOrphanCleanup=()=>{};
    const prepare=index.preparePresentationPublication;
    index.preparePresentationPublication=async function(...args){
     if(!injected&&this.snapshotHydrationDiagnostics.phase==='preview-search'&&this.snapshotHydrationDiagnostics.pages>0){
      injected=true;const file=f.files.get('C.md');f.texts.set(file.path,'![Video](https://example.com/startup-evidence)');file.stat.mtime++;file.stat.size++;file.stat.ctime++;revision++;
      f.app.vault.trigger('modify',file);
      if('${extra}'==='unchanged-incarnation')f.files.get('B.md').stat.ctime++;
      if('${extra}'==='replacement'){const next=new window.ContributorFile(file.path);next.stat={...file.stat};next.parent=file.parent;f.files.set(file.path,next);}
      if('${extra}'==='attachment')f.files.get('Picture.png').stat.mtime++;
      if('${extra}'==='folder'){const root=f.app.vault.getRoot(),folder=new window.ContributorFolder();folder.path='New';folder.name='New';folder.parent=root;const getRoot=f.app.vault.getRoot;f.app.vault.getRoot=()=>{const current=getRoot();if(!current.children.includes(folder))current.children.push(folder);return current;};}
     }return prepare.apply(this,args);
    };
    release=index.acquireSemanticDemand('A.md');await index.restorePersistedSnapshot(['A.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true});await deadline(index.waitForSnapshotHydration(),'Conservative extra drift recovery');
    ok(injected,'Real preview-search boundary exercised');ok(!index.hasIncrementalRestorePatch(),'Unproved unrelated drift cannot borrow the finite retry');
    equal(index.getSnapshotHydrationDiagnostics().route,'source-recovery','Conservative source recovery remains available');return true;
   }finally{release?.();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('parser5 upgrade keeps a stationary edited canvas through interrupted graph restoration',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('parser5-interrupted-embed','active',{incomingBody:'Parent:: [[A]]'});let index,release,releaseSources,releasePages,restore;
   try{
    const db=await f.cache.open();await edit(db,['sourceHeads'],async tx=>{for(const head of await value(tx.objectStore('sourceHeads').getAll())){head.bodyParserVersion=5;tx.objectStore('sourceHeads').put(head)}});
    let revision=0,entered;const reached=new Promise(done=>entered=done),pageGate=new Promise(done=>releasePages=done),sourceGate=new Promise(done=>releaseSources=done);
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>revision},f.app);index.scheduleOrphanCleanup=()=>{};
    const source=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{await sourceGate;return source(...args)};
    const pages=index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);let reads=0;
    index.indexedDb.iterateSnapshotPages=async(...args)=>{
     const attempt=++reads;if(attempt===1){entered();await pageGate;}
     const result=await pages(...args);
     if(attempt===2){const file=f.files.get('A.md');f.texts.set(file.path,f.texts.get(file.path)+'\\n[Second embed](https://example.com/second-embed)');file.stat.mtime++;revision++;f.app.vault.trigger('modify',file);
      equal((await index.patchMarkdownPaths([file.path])).outcome,'patched','A second actual edit supersedes the single hydration retry');}
     return result;
    };
    release=index.acquireSemanticDemand('A.md');restore=index.restorePersistedSnapshot(['A.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true});
    await deadline(reached,'Actual graph page admission');
    await deadline((async()=>{while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()])})(),'Initial foreground center publication');
    const file=f.files.get('A.md'),url='https://www.youtube.com/watch?v=interrupted309';
    f.texts.set(file.path,'[Evidence URL](https://example.com/startup-evidence)\\n![New embed caption]('+url+' "Video title")');file.stat.mtime++;revision++;f.app.vault.trigger('modify',file);
    const patched=await deadline(index.patchMarkdownPaths([file.path]),'Foreground embed patch');
    equal(patched.outcome,'patched','Actual file patch commits during hydration');
    ok(index.getNeighborhood(file.path).parents.some(row=>row.page.path==='B.md'),'Parent exists before graph replacement');
    ok(index.getNeighborhood(file.path).children.some(row=>row.page.path===url),'New embed exists before graph replacement');
    releasePages();
    await deadline((async()=>{while(!index.getIndexDiagnostics().some(row=>row.reason==='source-backed-physical-baseline')&&index.snapshotHydrationTask)await new Promise(done=>setTimeout(done,0))})(),'Interrupted graph handoff');
    ok(index.getIndexDiagnostics().some(row=>row.reason==='source-backed-physical-baseline'),'Reported source-recovery fallback was exercised');
    ok(index.getNeighborhood(file.path).parents.some(row=>row.page.path==='B.md'),'Stationary parent survives interrupted graph restoration');
    ok(index.getNeighborhood(file.path).children.some(row=>row.page.path===url),'Stationary embed survives interrupted graph restoration');
    ok(index.getNeighborhood(file.path).children.some(row=>row.page.path==='C.md'),'Stationary incoming body-defined relationship survives graph restoration');
    releaseSources();await deadline(index.waitForSnapshotHydration(),'Upgrade hydration closure');await restore;
    ok(await deadline(index.adoptStartupSources(),'Upgrade semantic closure'),'Canonical source recovery settles');return true;
   }finally{releaseSources?.();releasePages?.();release?.();index?.destroy();await restore?.catch(()=>{});f.close()}
  })()`));
 }finally{await browser.cleanup()}
});

test('parser5 recovery retains a folder and incoming bold Excalidraw ontology during an embed edit',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,a='Input/YouTube/Presentation.md',c='Cards/Take a stand.md',url='https://youtu.be/nancy-recovery';
   const {f,settings,pages:seedPages}=await startupSeed('nancy-folder-incoming','active',{centerPath:a,body:'',frontmatter:{},otherBody:'https://example.com/unrelated',incomingPath:c,
    incomingBody:'**supercharged by**:: [[Input/YouTube/Presentation]]',incomingFrontmatter:{'excalidraw-plugin':'parsed',tags:['excalidraw']},
    // The portable compiler receives resolved names; the native lane uses the paired setting.
    folders:true,hostLinks:{[c]:{[a]:1}},hierarchy:{parents:['Source'],rightFriends:['supercharged by','supercharges']}});
   let index,release,releaseSources,releasePages,restoring;
   try{
    ok(seedPages.find(row=>row.path===a)?.relations.some(row=>row.targetPath===c&&row.isRightFriend),'Full oracle has incoming challenger: '+JSON.stringify(seedPages.find(row=>row.path===a)?.relations));
    const db=await f.cache.open();await edit(db,['sourceHeads'],async tx=>{for(const head of await value(tx.objectStore('sourceHeads').getAll())){head.bodyParserVersion=5;tx.objectStore('sourceHeads').put(head)}});
    let revision=0,entered,attempt=0;const reached=new Promise(done=>entered=done),pagesGate=new Promise(done=>releasePages=done),sourcesGate=new Promise(done=>releaseSources=done);
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>revision},f.app);index.scheduleOrphanCleanup=()=>{};
    const source=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{await sourcesGate;return source(...args)};
    const pages=index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
    index.indexedDb.iterateSnapshotPages=async(...args)=>{const current=++attempt;if(current===1){entered();await pagesGate;}const result=await pages(...args);
     if(current===2){const file=f.files.get(a);f.texts.set(a,f.texts.get(a)+'\\n[Another link](https://example.com/another)');file.stat.mtime++;revision++;f.app.vault.trigger('modify',file);equal((await index.patchMarkdownPaths([a])).outcome,'patched','Second real edit interrupts cache retry');}return result;};
    release=index.acquireSemanticDemand(a);restoring=index.restorePersistedSnapshot([a],{deferEagerVocabulary:true,deferEagerUrlRestore:true});await deadline(reached,'Nancy graph page admission');
    await deadline((async()=>{while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()])})(),'Nancy initial center publication');
    ok(index.get(a).neighbours.get(c)?.isRightFriend,'Initial cached incoming supercharges relation is present before the edit');
    const file=f.files.get(a);f.texts.set(a,'**Source**:: ![Presentation]('+url+')');file.stat.mtime++;revision++;f.app.vault.trigger('modify',file);
    equal((await index.patchMarkdownPaths([a])).outcome,'patched','Embed edit publishes normally');releasePages();
    await deadline((async()=>{while(!index.getIndexDiagnostics().some(row=>row.reason==='source-backed-physical-baseline')&&index.snapshotHydrationTask)await new Promise(done=>setTimeout(done,0))})(),'Nancy physical baseline handoff');
    ok(index.getIndexDiagnostics().some(row=>row.reason==='source-backed-physical-baseline'),'Source-recovery route exercised');
    const center=index.get(a);ok(center.neighbours.get('folder:Input/YouTube')?.isParent,'Enabled containing folder survives while global verification is held');
    ok(center.neighbours.get(c)?.isRightFriend,'Incoming bold supercharges relation survives while global verification is held: '+JSON.stringify({neighbours:[...center.neighbours].map(([id,r])=>({id,right:r.isRightFriend,parent:r.isParent})),scopes:[...index.semanticScopes.keys()],host:[...index.onDemandHostScopes.keys()],cached:[...index.onDemandCachedScopes.keys()],retained:[...index.retainedLocalScopes.keys()],decisions:index.getIndexDiagnostics()}));
    ok(center.neighbours.has(url),'New Source embed remains present');
    releaseSources();await deadline(index.waitForSnapshotHydration(),'Nancy hydration closure');await restoring;ok(await deadline(index.adoptStartupSources(),'Nancy source recovery'),'Recovery settles');return true;
   }finally{releaseSources?.();releasePages?.();release?.();index?.destroy();await restoring?.catch(()=>{});f.close()}
  })()`));
 }finally{await browser.cleanup()}
});

for(const disposal of [false,true])test(`retired startup repair proof releases captured inventory (dispose ${disposal})`,async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('retired-repair-proof-${disposal}');let index,release,task;
   try{
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    ok((await index.restorePersistedSnapshot(['A.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true})).restored,'Real saved graph selected');
    await index.waitForSnapshotHydration();await index.sourceAcquisition.flush();
    equal(typeof index.restoredPatchPolicyCurrent,'function','A genuine inventory-bound repair proof exists');
    if(${disposal})index.destroy();
    else{
     let enter;const entered=new Promise(done=>enter=done),gate=new Promise(done=>release=done),catalog=index.indexedDb.readSnapshotCatalog;
     index.indexedDb.readSnapshotCatalog=async function(...args){enter();await gate;return catalog.apply(this,args);};
     task=index.restoreIndexedDbSnapshot(['A.md'],true);await deadline(entered,'Replacement restore');
    }
    equal(index.hasIncrementalRestorePatch(),false,'The retired plan cannot be selected');
    equal(index.restoredPatchPolicyCurrent,null,'No old inventory proof remains attached');
    equal(index.restoredPatchNeedsSourceClosure,false,'Retired source-closure bookkeeping is released together');
    return true;
   }finally{index?.destroy();release?.();await task;f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const scenario of ['unchanged','resolution-change','missing-receipt','metadata-race','disposed','failed-maintenance']){
 const changed=scenario==='resolution-change';
 test('initial resolver observation '+scenario+' ahead of a held restart audit',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('initial-resolver-warm-${scenario}');settings.lastActivePath='B.md';
   let index,release,releaseDemand;try{
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const source=index.sourceAcquisition,observe=source.restoreRestartHostObservations;let entered;
    const started=new Promise(done=>entered=done),gate=new Promise(done=>release=done);
    source.restoreRestartHostObservations=async function(...args){entered();await gate;return observe.apply(this,args)};
    releaseDemand=index.acquireSemanticDemand('B.md');
    ok((await index.restorePersistedSnapshot(['B.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true})).restored,'Saved graph restores');
    await index.waitForSnapshotHydration();await deadline(started,'Initial header owner');
    ok(source.canPrepareWarmMaintenance(),'The existing warm authority can serve foreground work');
    let maintenanceCalls=0;if('${scenario}'==='failed-maintenance')source.prepareWarmMaintenance=async()=>{maintenanceCalls++;return false;};
    if('${scenario}'==='missing-receipt'){const db=await source.repository.open();await edit(db,['meta'],tx=>{tx.objectStore('meta').delete('source-host-observation:A.md')});}
    let raced=false;
    if(['metadata-race','disposed'].includes('${scenario}')){const page=source.repository.headPage;
     source.repository.headPage=async function(...args){const result=await page.apply(this,args);
      if(!raced&&args[2]?.sourceId==='A.md'){raced=true;
       if('${scenario}'==='disposed')index.destroy();
       else{f.metadata.get('A.md').frontmatter.Parent='[[C]]';f.app.metadataCache.resolvedLinks['A.md']={'C.md':1};f.app.metadataCache.trigger('changed',f.files.get('A.md'));}
      }return result;};
    }
    if(${changed}){const resolve=f.app.metadataCache.getFirstLinkpathDest;f.app.metadataCache.getFirstLinkpathDest=(literal,...args)=>literal==='B'?f.files.get('C.md'):resolve(literal,...args);f.app.metadataCache.resolvedLinks['A.md']={'C.md':1};}
    f.app.metadataCache.trigger('resolve',f.files.get('A.md'));
    await deadline(index.ensureSemanticScope('B.md'),'Foreground resolver convergence');
    if(index.eagerGraphMaintenanceTask)await deadline(index.eagerGraphMaintenanceTask,'Warm maintenance closure');
    if('${scenario}'==='disposed'){ok(raced&&index.diagnosticsClosed,'Retired point proof cannot continue');equal(source.hasSemanticDependencies(),false,'No readiness after disposal');return true;}
    ok(!source.restartInventoryChecked,'Current-view work did not wait for the held audit');
    const counters=source.getCounters(),semantic=index.getSemanticPreparationDiagnostics();
    if('${scenario}'==='failed-maintenance'){equal(maintenanceCalls,1,'An unchanged failed warm owner is not retried in a loop');ok(semantic.requested>0,'Ordinary selected preparation remains available');}
    else if(${changed}||'${scenario}'==='metadata-race'){ok(index.get('A.md').neighbours.get('C.md')?.isParent,'Actual changed native input publishes promptly');ok(!index.get('A.md').neighbours.has('B.md'),'Old target retires');}
    else if('${scenario}'==='missing-receipt')ok(counters.checked>0,'Missing receipt retains ordinary family authentication');
    else{equal(counters.checked,0,'Unchanged resolver observations do not authenticate source families');equal(counters.repaired,0,'No source activation');equal(semantic.requested,0,'Current view joins maintenance rather than compiling a duplicate scope');}
    equal(counters.vaultReads,0,'Cached native observations never reread Markdown');equal(counters.parses,0,'No body parsing');equal(semantic.fullBuilds,0,'No global graph build');
    release();await source.flush();return true;
   }finally{release?.();releaseDemand?.();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});}

/** Admitted Eager preparation observes native resolution before catalog priming and warm restore. */
for(const scenario of ['quiet','early-resolve','resolve','late-resolve','attachment','disposed'])test('admitted eager preparation retains clean resolver receipts before inventory promotion ('+scenario+')',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('warm-decode-resolver-window-${scenario}','active',{body:'Parent:: [[B]]',frontmatter:{},attachment:'${scenario}'==='attachment'});settings.lastActivePath='B.md';
   let index,releaseDecode,releaseAudit,releaseAuditEnd,releaseDemand,restoring,resolveObserver;
   try{
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app,true);index.scheduleOrphanCleanup=()=>{};
    // Main's native resolve observer is registered before source admission; retain that ordering.
    resolveObserver=f.app.metadataCache.on('resolve',file=>{if(f.app.vault.getFileByPath(file.path)===file){index.refreshVisibleHostMetadataPreviews(file.path);void index.refreshVisiblePresentation(file.path);}});
    index.admitPreparation();const source=index.sourceAcquisition;
    const decode=index.preparePhysicalSearchCatalog,observe=source.restoreRestartHostObservations;
    let enteredDecode,enteredAudit,enteredAuditEnd;
    const decoding=new Promise(done=>enteredDecode=done),decoded=new Promise(done=>releaseDecode=done);
    const auditing=new Promise(done=>enteredAudit=done),audit=new Promise(done=>releaseAudit=done);
    const auditingEnd=new Promise(done=>enteredAuditEnd=done),auditEnd=new Promise(done=>releaseAuditEnd=done);
    // Main starts this native search owner after admission, before restorePersistedSnapshot.
    index.preparePhysicalSearchCatalog=async function(...args){enteredDecode();await decoded;return decode.apply(this,args);};
    source.restoreRestartHostObservations=async function(...args){
     enteredAudit();await audit;
     const lookup=this.repository.lookupLocalDependencyCounts;let calls=0;
     // The real page-progress notification admits maintenance before final root closure.
     // Hold that closure rather than replacing progress or explicitly requesting maintenance.
     this.repository.lookupLocalDependencyCounts=async function(...lookupArgs){
      if(lookupArgs[1]===args[0]&&++calls===2){enteredAuditEnd();await auditEnd;}return lookup.apply(this,lookupArgs);
     };
     return observe.apply(this,args);
    };
    const work={readBody:[],inspect:[],visit:[],matchesFamily:[]};
    for(const name of Object.keys(work)){const original=source.repository[name];source.repository[name]=function(...args){
     work[name].push(name==='visit'?{path:args[0],family:args[1],expected:args[4]??null,caller:new Error().stack.split('\\n').slice(1,6)}
      :name==='matchesFamily'?{path:args[0],family:args[1]}:args[0]);
     return original.apply(this,args);
    };}
    restoring=(async()=>{
     await index.primePhysicalSearchCatalog();if(index.diagnosticsClosed)return {restored:false};
     return index.restorePersistedSnapshot(['B.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true});
    })();
    await deadline(decoding,'Actual pre-restore physical search catalog');
    ok(source.started&&!source.isInventoryEnabled(),'The real restore observes native events before inventory is enabled');
    equal(index.isSemanticWriteReady('A.md','B.md'),false,'A held decoder grants no relationship write authority');
    if(!['quiet','late-resolve'].includes('${scenario}'))for(let round=0;round<3;round++)for(const file of f.files.values())f.app.metadataCache.trigger('resolve',file);
    equal(source.getCounters().vaultReads,0,'Native observations do not read body bytes');
    if('${scenario}'==='disposed'){
     index.destroy();releaseDecode();await restoring;await index.waitForSnapshotHydration();
     ok(!index.fullSnapshotHydrated,'A retired decoder cannot promote its old graph');
     ok(!source.isInventoryEnabled()&&!source.hasSemanticDependencies(),'Retired observation grants no inventory or source authority');
     equal(index.isSemanticWriteReady('A.md','B.md'),false,'No write proof after decoder disposal');
     equal(await source.readRequestedBody(f.files.get('A.md'),()=>true),null,'A retired observer cannot load the cached body later');
     return true;
    }
    releaseDecode();ok((await restoring).restored,'The genuine saved graph is selected');await index.waitForSnapshotHydration();
    await deadline(auditing,'Existing background header audit');
    ok(source.canPrepareWarmMaintenance(),'The real saved dependency projection supports bounded warm maintenance');
    // A later clean resolver wave must not inherit dirtiness from the earlier observation.
    if(['resolve','late-resolve','attachment'].includes('${scenario}'))for(let round=0;round<3;round++)for(const file of f.files.values())f.app.metadataCache.trigger('resolve',file);
    releaseAudit();await deadline(auditingEnd,'Actual header progress before root closure');
    releaseDemand=index.acquireSemanticDemand('B.md');
    await deadline(index.ensureSemanticScope('B.md'),'Current view over the held audit');
    if(index.eagerGraphMaintenanceTask)await deadline(index.eagerGraphMaintenanceTask,'Warm resolver maintenance');
    ok(!source.restartInventoryChecked,'The view does not fabricate or wait for global audit completion');
    const counters=source.getCounters(),semantic=index.getSemanticPreparationDiagnostics();
    equal(counters.checked,0,'Clean resolve observations during restore must retain header reuse instead of source-family reacquisition; receipts='+JSON.stringify({work,counters,semantic}));
    equal(work.readBody.filter(path=>path!=='B.md'),[],'Unchanged resolver receipts load no background body families');
    equal(work.inspect.filter(path=>path!=='B.md'),[],'Unchanged resolver receipts authenticate no background source families');
    equal(counters.repaired,0,'No neutral source activation');equal(counters.vaultReads,0,'No native body reads');equal(counters.parses,0,'No Markdown parse');
    equal(semantic.requested,0,'The cached view does not manufacture a semantic no-op scope');equal(semantic.fullBuilds,0,'No global graph rebuild');
    const relation=index.get('A.md').neighbours.get('B.md');ok(relation?.isParent&&relation.parentType===1,'The persisted body-defined Parent edge survives');
    equal(work.matchesFamily,[],'No per-note canonical no-op comparison');
    equal(work.visit.filter(row=>row.path!=='B.md'),[],'No background family authentication; counters='+JSON.stringify(counters));
    releaseAuditEnd();await source.flush();return true;
   }finally{if(resolveObserver)f.app.metadataCache.offref(resolveObserver);releaseDecode?.();releaseAudit?.();releaseAuditEnd?.();releaseDemand?.();index?.destroy();await restoring;f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Keep the full page decoder and the genuine host comparison independently suspended outside IDB.
 * A resolver wave makes the saved view read-only, even for an otherwise identical warm restart.
 * Separate a host change before peer selection from a missed notification during the actual read. */
async function warmPreviewAuthority(scenario) {
  const M = sourceModules, reciprocal = scenario === 'wave-earlier-gap';
  const multiPage = scenario === 'stationary' || reciprocal;
  const early = scenario.startsWith('early-');
  const wave = scenario.includes('wave-');
  const matchingPreview = scenario === 'unchanged' || scenario === 'changed-role';
  const {f, settings} = await startupSeed('early-center-' + scenario, 'active', {
    ...(matchingPreview ? {incomingFrontmatter: {Parent: '[[A]]'}, hostLinks: {'A.md': {'B.md': 1}, 'C.md': {'A.md': 1}}}
      : {incomingBody: 'Parent:: [[A]]'}),
    // Both endpoints define the same pair. The initial cover sees the outgoing definition
    // but needs C's cached body to recover the reciprocal direction and both ontology terms.
    ...(reciprocal ? {frontmatter: {Parent:'[[B]]', Child:'[[C]]'}} : {}),
    backgroundNotes: multiPage ? M.SOURCE_MAX_BATCH_RECORDS : matchingPreview || wave ? 3 : 0,
  });
  const navigate = scenario === 'navigate';
  let index, observer, releasePages, releaseAudit, releaseDemand, restore;
  try {
    let pagesEntered, auditEntered, published, resolverEntered;
    const waiting = new Promise(done => resolverEntered = done);
    const decoding = new Promise(done => pagesEntered = done), pagesGate = new Promise(done => releasePages = done);
    const comparing = new Promise(done => auditEntered = done), auditGate = new Promise(done => releaseAudit = done);
    const authoritative = new Promise(done => published = done);
    const diagnostics = new M.StartupDiagnostics();
    diagnostics.begin(false);
    const mark = diagnostics.mark.bind(diagnostics);
    diagnostics.mark = name => {mark(name); if (name === 'first-requested-scope-authoritative') published();};
    index = new M.GraphIndex({app: f.app, settings, getIndexSourceRevision: () => 0, startupDiagnostics: diagnostics}, f.app, true);
    index.scheduleOrphanCleanup = () => {};
    observer = f.app.metadataCache.on('resolve', file => {
      index.refreshVisibleHostMetadataPreviews(file.path);
      void index.refreshVisiblePresentation(file.path);
    });
    index.admitPreparation();
    const source = index.sourceAcquisition;
    const pages = index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
    index.indexedDb.iterateSnapshotPages = async (...args) => {pagesEntered(); await pagesGate; return pages(...args);};
    const readHeads = source.repository.headPage.bind(source.repository);
    let audits = 0;
    source.repository.headPage = async (after, limit, options) => {
      if (options?.hostObservations && !options.sourceId) {
        if (after === null) audits++;
        if (!multiPage || after !== null) { auditEntered(); await auditGate; }
      }
      return readHeads(after, limit, options);
    };
    const wait = source.waitForNativeResolution.bind(source);
    source.waitForNativeResolution = () => {resolverEntered(); return wait();};
    await index.primePhysicalSearchCatalog();
    const host = f.app.metadataCache;
    if (early) {
      // Resolve while the first targeted read is in flight, after the physical inventory
      // but before publication can certify saved semantics. The incoming role needs a body.
      const read = index.indexedDb.getPages.bind(index.indexedDb);
      let first = true;
      index.indexedDb.getPages = async (...args) => {
        const pages = read(...args);
        if (first) {
          first = false;
          if (scenario === 'early-role') f.metadata.get('C.md').frontmatter.Child = '[[A]]';
          host.trigger('resolve', f.files.get('C.md'));
        }
        const result = await pages;
        // A saved placeholder may bind by path, without being the original physical endpoint.
        if (scenario === 'early-unverified' && result.has('C.md')) result.get('C.md').filePath = null;
        return result;
      };
    }
    restore = index.restorePersistedSnapshot(['A.md'], {deferEagerVocabulary: true, deferEagerUrlRestore: true});
    await deadline(decoding, 'Warm pages');
    ok((await restore).restored, 'Bounded preview precedes background work');
    if (early) {
      ok(!index.onDemandCachedScopes.size && !index.snapshotFileRevisions.has(index.state.pages.get('C.md')),
        'Resolver progress prevents the trusted saved scope and its revision certificate');
      if (scenario === 'early-replaced') f.add('C.md', 'Parent:: [[A]]');
      if (scenario === 'early-changed') f.files.get('C.md').stat.ctime++;
      if (scenario === 'early-size') f.files.get('C.md').stat.size++;
      if (scenario === 'early-center') f.files.get('A.md').stat.ctime++;
    } else ok(!source.isInventoryEnabled(), 'Quiet startup has no competing inventory before navigation');
    const start = performance.now();
    let clean = !navigate;
    host.isCacheClean = () => clean;
    if (navigate) settings.lastActivePath = '';
    if (multiPage) for (const file of f.files.values()) host.trigger('resolve', file);
    else if (!early) host.trigger('resolve', f.files.get('C.md'));
    equal(source.isInventoryEnabled(), !navigate, 'Only a live or restored center admits the earlier audit');
    let beforeRetry, atFallback, captured, peerReads = 0, peerBuilds = 0;
    const retiredRetry = scenario.includes('peer-');
    const earlierGap = scenario.includes('wave-earlier-');
    if (earlierGap) {
      const preview = index.ensureOnDemandCenterPreview.bind(index);
      index.ensureOnDemandCenterPreview = /** Advance the host after the first local scope, before contributor selection. */ async (...args) => {
        await preview(...args);
        if (args[1] || !index.onDemandHostScopes.has('A.md')) return;
        if (scenario === 'wave-earlier-role') f.metadata.get('C.md').frontmatter.Child = '[[A]]';
        index.hostPreview.refreshSource(scenario === 'wave-earlier-role' ? 'C.md' : 'Background-1.md');
      };
    }
    if (retiredRetry || wave) {
      const read = source.readBody.bind(source), build = index.hostPreview.build.bind(index.hostPreview);
      source.readBody = async (file, ...args) => {
        const pending = read(file, ...args);
        if (file.path === 'C.md' && args[1] === true && !peerReads && scenario === 'wave-inflight') {
          host.trigger('resolve', f.files.get('Background-0.md'));
        }
        const body = await pending;
        if (file.path === 'C.md' && args[1] === true) {
          beforeRetry ??= index.onDemandHostScopes.get('A.md');
          peerReads++;
          if (scenario === 'peer-miss') return null;
          if (scenario === 'peer-wave-gap' || scenario === 'peer-wave-earlier-gap') index.hostPreview.refreshSource('Background-1.md');
          if (scenario === 'peer-wave-maintenance') source.maintenanceRevision++;
          if (scenario === 'peer-wave-metadata') f.metadata.set('C.md', {...f.metadata.get('C.md')});
          if (peerReads === 1 && (earlierGap || ['wave-read', 'peer-wave-gap', 'peer-wave-maintenance', 'peer-wave-metadata'].includes(scenario))) {
            host.trigger('resolve', f.files.get('Background-0.md'));
            if (multiPage) for (let i = 1; i < M.SOURCE_MAX_BATCH_RECORDS; i++) host.trigger('resolve', f.files.get('Background-' + i + '.md'));
            if (earlierGap) ok((index.unrelatedWarmResolves.get(beforeRetry) ?? index.localScopeCertificates.get(beforeRetry).hostRevision)
              < index.hostPreview.observationRevision(), 'No observation can renew the older scope after a gap');
          }
          if (scenario === 'peer-superseded') index.publicationRevision++;
          if (scenario === 'early-peer-ctime') file.stat.ctime++;
          if (scenario === 'early-peer-replaced') f.add('C.md', 'Parent:: [[A]]');
        }
        return body;
      };
      index.hostPreview.build = async (...args) => {
        if (beforeRetry && scenario === 'peer-unavailable') return null;
        const scope = await build(...args);
        if (beforeRetry && wave && args[0] === 'A.md') {
          peerBuilds++;
          if (scenario === 'wave-compile' && peerBuilds === 1 || scenario === 'peer-wave-exhausted') {
            host.trigger('resolve', f.files.get('Background-0.md'));
          }
        }
        return scope;
      };
    }
    if (retiredRetry) {
      index.initializeOnDemandBaseline = async () => {
        atFallback = index.onDemandHostScopes.get('A.md');
        captured = true;
        return false;
      };
    }
    releaseDemand = index.acquireSemanticDemand('A.md');
    if (retiredRetry) {
      await deadline(Promise.all([...index.onDemandTasks.values()]), 'Speculative peer retry retirement');
      ok(beforeRetry && captured, 'An actual private incoming-body read reaches guarded fallback');
      ok(beforeRetry === atFallback, 'A failed or superseded peer read leaves the current center intact');
      ok(!index.isSemanticWriteReady('A.md', 'C.md'), 'A retired peer read grants no write authority');
      equal(source.getCounters().vaultReads, 0, 'No native reads for speculative peers');
      const stats = index.getIndexRecoveryDiagnostics().warmPreview;
      if (scenario === 'peer-miss') equal(stats.contributorMisses, 1, 'Current cache misses differ from role changes');
      const refusal = {'peer-wave-gap':'contributorHostGaps', 'peer-wave-earlier-gap':'contributorHostGaps',
        'peer-wave-exhausted':'contributorRetryLimit', 'peer-wave-maintenance':'contributorMaintenanceChanges',
        'peer-wave-metadata':'contributorOwnerChanges', 'early-peer-ctime':'contributorOwnerChanges',
        'early-peer-replaced':'contributorOwnerChanges', 'peer-superseded':'contributorWindowChanges'}[scenario];
      if (refusal) {
        equal(stats[refusal], 1, 'Explain the interrupted peer read using a single path-free category');
        equal(stats.contributorInterruptions, stats.contributorRetries + stats.contributorHostGaps
          + stats.contributorMaintenanceChanges + stats.contributorOwnerChanges + stats.contributorRetryLimit
          + stats.contributorWindowChanges, 'Count each interrupted peer check once');
      }
      ok(!index.contributorResolves.has(beforeRetry), 'A retired preview has no active resolver interval');
      if (wave) {
        equal(stats.contributorRetries, scenario === 'peer-wave-exhausted' ? 1 : 0, 'Only continuously unrelated resolves permit a retry');
        equal(stats.contributorRecoveries, 0, 'Never count a retired attempt as a recovered scope');
        equal([peerReads, peerBuilds], [1, scenario === 'peer-wave-exhausted' ? 2 : 0],
          'Resolver churn cannot cause repeated reads or unbounded compilation');
      }
      return {retired: true};
    }
    if (matchingPreview || multiPage || early || wave) {
      await deadline(Promise.all([...index.onDemandTasks.values()]), 'Local center preparation during native resolution');
      if (wave) {
        const stats = index.getIndexRecoveryDiagnostics().warmPreview;
        ok(!index.contributorResolves.has(beforeRetry), 'The independent resolver interval ends when the read finishes');
        equal(stats.contributorFreshRetries, earlierGap ? 1 : 0, 'Track fresh checks independently of prior cover');
        if (scenario === 'wave-earlier-role') {
          ok(index.hasLocalBaseline() && stats.lastBlock === 'role', 'The refreshed role must match the saved graph exactly');
          equal(stats.contributorRecoveries, 0, 'A fresh probe cannot hide a real relationship edit');
          equal(index.getNeighborhood('A.md').parents.map(row => row.page.path).sort(), ['B.md', 'C.md'],
            'A new property supersedes the saved body role even after an unrelated resolve');
          return {changedRole: true};
        }
        ok(!index.hasLocalBaseline() && stats.matches === 1, 'A verified unrelated resolver wave cannot force a structural pass');
        if (earlierGap) {
          const renewed = index.onDemandHostScopes.get('A.md');
          ok(renewed !== beforeRetry && index.localScopeCertificates.get(renewed).hostRevision === index.hostPreview.observationRevision(),
            'Only an independently recompiled preview can close the gap');
          const saved = index.state.pages.get('A.md').neighbours.get('C.md');
          const first = beforeRetry.pages.get('A.md').neighbours.get('C.md');
          ok(first.direction !== saved.direction && first.childTypeDefinition !== saved.childTypeDefinition,
            'Both direction and ontology depend on the missing declaration');
          equal(renewed.pages.get('A.md').neighbours.get('C.md').direction, saved.direction, 'Restore both directions');
          equal(stats.baselines, 0, 'The saved role was confirmed without requesting a second structural pass');
        }
        equal([stats.contributorInterruptions, stats.contributorRetries, stats.contributorRecoveries], [1, 1, 1],
          'An interrupted optional check may recover exactly once');
        equal([peerReads, peerBuilds], [scenario === 'wave-inflight' ? 2 : 1, scenario === 'wave-compile' ? 2 : 1],
          'A single bounded recheck reuses completed original reads');
        ok(!index.isSemanticWriteReady('A.md', 'C.md'), 'A recovered preview stays read only');
      }
      if (early) {
        const stats = index.getIndexRecoveryDiagnostics().warmPreview;
        ok(!index.isSemanticWriteReady('A.md', 'C.md') && !index.onDemandCachedScopes.size,
          'A physical comparison cannot authorize a saved scope or a write');
        const block = {'early-replaced': 'endpoint-replaced', 'early-changed': 'endpoint-changed',
          'early-size': 'endpoint-changed', 'early-unverified': 'endpoint-unverified', 'early-center': 'stale-center',
          'early-role': 'role'}[scenario];
        if (block) {
          equal(stats.lastBlock, block, 'A changed physical binding or role invalidates scheduling hints');
          ok(index.hasLocalBaseline() && !stats.matches, 'Unverified inputs require the structural pass');
          if (scenario === 'early-role') {
            equal(index.getNeighborhood('A.md').parents.map(row => row.page.path).sort(), ['B.md', 'C.md'],
              'Current frontmatter supersedes the saved incoming body role');
          } else equal(stats.contributorChecks, 0, 'Reject physical drift before a speculative peer read');
          return {fallback: true};
        }
        equal([stats.contributorChecks, stats.contributorMatches, stats.baselines, stats.lastBlock], [1, 1, 0, 'none'],
          'An early resolver observation cannot force a structural pass over unchanged physical inputs');
        ok(!index.hasLocalBaseline(), 'Only bounded current-view work before navigation');
        const gates = index.captureSemanticGateRead();
        equal(['B.md', 'C.md'].map(path => gates.read(index.get(path), new Set(['A.md']))?.get('A.md')),
          [['bottom'], ['top']], 'Both peer gates retain the correct direction while the decoder is held');
      }
      ok(index.onDemandHostScopes.has('A.md'), 'A finite local center was prepared');
      const local = index.getNeighborhood('A.md');
      equal(local.parents.map(row => row.page.path), ['B.md'], 'Current host parent before global authority');
      equal(local.children.find(row => row.page.path === 'C.md')?.typeDefinition, reciprocal ? 'child, parent' : 'parent',
        'An incoming body-only ontology cannot be replaced by an inferred link');
      ok(local.children.some(row => row.page.path === 'https://example.com/startup-evidence'), 'Body-defined center URL remains visible');
      if (multiPage) {
        ok(!index.hasLocalBaseline(), 'A matching cached incoming declaration should not trigger a vault-wide structural pass');
        ok(!index.isSemanticWriteReady('A.md', 'C.md'), 'A positive local relationship is still read-only');
        const stats = index.getIndexRecoveryDiagnostics().warmPreview;
        equal([stats.contributorChecks, stats.contributorMatches, stats.baselines], [1, 1, 0],
          'An incoming body role is resolved once from the existing cache');
      }
      if (matchingPreview) {
        ok(!index.hasLocalBaseline(), 'An unchanged center avoids rebuilding every host edge at P2');
        ok(!await deadline(index.recheckVisibleCenter('A.md', [1, 2, 0, 0, 0], 'initial', () => true), 'Startup watchdog'),
          'The finite center remains provisional');
        ok(!index.hasLocalBaseline(), 'An unchanged stationary check cannot restart the broad baseline');
        const scope = index.onDemandHostScopes.get('A.md'), proof = index.localScopeCertificates.get(scope);
        for (let i = 0; i < 3; i++) host.trigger('resolve', f.files.get('Background-' + i + '.md'));
        ok(proof.hostRevision < index.hostPreview.observationRevision(), 'Host observations advanced without renewing the read certificate');
        ok(!await deadline(index.recheckVisibleCenter('A.md', [1, 2, 0, 0, 0], 'initial', () => true), 'Watchdog after unrelated resolutions'),
          'Global source verification is still held');
        ok(!index.hasLocalBaseline(), 'Unrelated resolver progress must not bootstrap the entire vault ahead of the warm graph');
        ok(!index.isSemanticWriteReady('A.md', 'C.md'), 'Skipping duplicate startup work never grants write authority');
        equal(index.warmPreviewCoverage('A.md'), 'current', 'Every unrelated host epoch is accounted for');
        index.hostPreview.refreshSource('Background-0.md');
        host.trigger('resolve', f.files.get('Background-1.md'));
        equal(index.warmPreviewCoverage('A.md'), 'refresh', 'A single unattributed host change breaks the scheduling shortcut');
        const before = index.onDemandHostScopes.get('A.md');
        if (scenario === 'changed-role') {
          // A missed native observation may leave the exact same endpoints with a different role.
          const fields = f.metadata.get('A.md').frontmatter;
          delete fields.Parent;
          fields.Child = '[[B]]';
        }
        await deadline(index.ensureOnDemandCenter('A.md'), 'Local check after an unobserved resolver wave');
        if (scenario === 'changed-role') {
          ok(index.hasLocalBaseline(), 'A changed role still requires the structural baseline');
          const stats = index.getIndexRecoveryDiagnostics().warmPreview;
          equal(stats.lastBlock, 'role', 'Expose a bounded refusal reason');
          ok(stats.roleMismatches && stats.ontologyMismatches, 'Identify changed flags and ontology without retaining the terms');
          ok(index.getNeighborhood('A.md').children.some(row => row.page.path === 'B.md'), 'The changed role is visible');
          return {changedRole: true};
        }
        ok(!index.hasLocalBaseline(), 'A fresh matching preview avoids rebuilding the vault after a host epoch gap');
        ok(index.onDemandHostScopes.get('A.md') !== before, 'Rebuild the local view instead of extending a stale certificate');
        ok(!index.isSemanticWriteReady('A.md', 'C.md'), 'The refreshed preview remains read-only');
      }
    }
    if (navigate) {
      await deadline(waiting, 'Pending native resolver');
      host.trigger('resolved');
      equal(audits, 0, 'Intermediate native completion does not expose partial link maps');
      ok(!index.isSemanticWriteReady('A.md', 'C.md'), 'No authority while native resolution is unfinished');
      releaseDemand();
      settings.lastActivePath = 'B.md';
      releaseDemand = index.acquireSemanticDemand('B.md');
      const resolve = host.getFirstLinkpathDest;
      host.getFirstLinkpathDest = (literal, ...args) => literal === 'A' ? f.files.get('B.md') : resolve(literal, ...args);
      host.resolvedLinks['C.md'] = {'B.md': 1};
      host.trigger('resolve', f.files.get('C.md'));
      clean = true;
      host.trigger('resolved');
    }
    await deadline(comparing, 'Restart comparison while the page decoder is suspended');
    if (multiPage) ok(source.restartOwnersExamined > 0 && source.restartOwnersExamined < f.files.size, 'Real host comparison is partially complete');
    const center = navigate ? 'B.md' : 'A.md';
    ok(index.getNeighborhood(center), 'Local navigation remains available during the audit');
    ok(!index.isSemanticWriteReady(center, 'C.md'), 'The saved center has no write authority before proof');
    if (scenario === 'disposed') {
      index.destroy();
      releaseAudit(); releasePages();
      await index.waitForSnapshotHydration();
      ok(!source.hasSemanticDependencies() && !index.fullSnapshotHydrated, 'Retired proof cannot publish');
      equal(index.getSemanticPreparationDiagnostics().published, 0, 'No retired scope');
      return {retired: true};
    }
    if (scenario === 'released') {
      settings.lastActivePath = '';
      releaseDemand();
      releaseAudit();
      ok(await deadline(source.flush(), 'Background proof after demand release'), 'The shared audit may finish');
      releasePages();
      await deadline(index.waitForSnapshotHydration(), 'Undemanded cache promotion');
      equal(index.getSemanticPreparationDiagnostics().published, 0, 'Released demand does not compile a center');
      ok(!index.isSemanticWriteReady(center, 'C.md'), 'Source proof alone cannot grant relationship writes');
      return {retired: true};
    }
    releaseAudit();
    await deadline(authoritative, 'Demanded center independently of global decode');
    const elapsedMs = Math.round(performance.now() - start);
    ok(!index.fullSnapshotHydrated && source.hasSemanticDependencies(), 'Only source proof has closed');
    ok(index.isSemanticWriteReady(center, 'C.md'), 'Exact current center authorizes the incoming pair');
    ok(!index.isSemanticWriteReady(navigate ? 'A.md' : 'B.md', 'C.md'), 'Unrelated pairs are still unproven');
    ok(index.getNeighborhood(center).children.some(row => row.page.path === 'C.md'), 'Current body-defined incoming relationship');
    if (!navigate) ok(index.getNeighborhood(center).children.some(row => row.page.path === 'https://example.com/startup-evidence'), 'Body-only URL');
    releasePages();
    ok((await deadline(index.waitForSnapshotHydration(), 'Warm promotion')).restored, 'Full saved cache remains usable');
    ok(index.isSemanticWriteReady(center, 'C.md'), 'Read-only promotion does not erase the proven center');
    ok(index.getNeighborhood(center).children.some(row => row.page.path === 'C.md'), 'Current relationship survives promotion');
    equal(audits, 1, 'One restart comparison');
    equal(source.getCounters().vaultReads, 0, 'No native Markdown reads');
    equal(source.getCounters().parses, 0, 'No parsing');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'No full compiler pass');
    equal(index.getSemanticPreparationDiagnostics().published, 1, 'Only the current center compiles once');
    return {elapsedMs, files: f.files.size};
  } finally {
    if (observer) f.app.metadataCache.offref(observer);
    releaseAudit?.(); releasePages?.(); releaseDemand?.(); index?.destroy(); await restore; f.close();
  }
}

for (const scenario of ['unchanged', 'changed-role', 'stationary', 'early-resolve', 'early-replaced', 'early-changed',
  'early-size', 'early-unverified', 'early-center', 'early-role', 'early-peer-ctime', 'early-peer-replaced',
  'wave-read', 'wave-inflight', 'wave-compile', 'wave-earlier-gap', 'wave-earlier-role', 'peer-wave-earlier-gap',
  'peer-wave-gap', 'peer-wave-exhausted', 'peer-wave-maintenance',
  'peer-wave-metadata', 'peer-miss',
  'peer-unavailable', 'peer-superseded', 'navigate', 'released', 'disposed']) {
  test('a demanded Eager center regains source authority during the warm page decode after a resolver wave (' + scenario + ')', async t => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      await browser.evaluate(initialize);
      const result = await browser.evaluate(`(${warmPreviewAuthority.toString()})('${scenario}')`);
      if (scenario === 'disposed' || scenario === 'released' || scenario.includes('peer-')) assert.equal(result.retired, true);
      else if (scenario.startsWith('early-') && scenario !== 'early-resolve') assert.equal(result.fallback, true);
      else if (scenario === 'changed-role' || scenario === 'wave-earlier-role') assert.equal(result.changedRole, true);
      else t.diagnostic(result.files + ' files, ' + result.elapsedMs + ' ms from native observation to proven current center with full pages held');
    } finally { await browser.cleanup(); }
  });
}

/** Hold the real broad page reader while a source-unverified saved graph competes with the
 * foreground center. Only an independently reproduced first hop can displace the structural pass. */
async function deferredPreviewCoverage(scenario) {
  const M = sourceModules, incoming = scenario === 'incoming' || scenario === 'retired';
  const {f, settings} = await startupSeed('deferred-preview-' + scenario, 'active', {
    ...(scenario === 'cross' ? {otherBody: 'Parent:: [[C]]'} : {}),
    ...(incoming ? {incomingBody: 'Parent:: [[A]]'}
      : {incomingFrontmatter: {Parent: '[[A]]'}, hostLinks: {'A.md': {'B.md': 1}, 'C.md': {'A.md': 1}}}),
    backgroundNotes: 3,
  });
  let index, releasePages, releaseDemand, restore;
  try {
    const changed = f.files.get(scenario === 'center' ? 'A.md' : scenario === 'peer' ? 'C.md' : 'Background-0.md');
    changed.stat.mtime++;
    if (scenario === 'host' || scenario === 'incoming') {
      f.texts.set(changed.path, 'Parent:: [[B]]');
      f.app.metadataCache.resolvedLinks[changed.path] = {'B.md': 1};
    }
    let entered;
    const decoding = new Promise(done => entered = done), gate = new Promise(done => releasePages = done);
    const diagnostics = new M.StartupDiagnostics();
    diagnostics.begin(false);
    index = new M.GraphIndex({app: f.app, settings, getIndexSourceRevision: () => 0, startupDiagnostics: diagnostics}, f.app, true);
    index.scheduleOrphanCleanup = () => {};
    index.admitPreparation();
    const read = index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
    index.indexedDb.iterateSnapshotPages = async (...args) => {entered(); await gate; return read(...args);};
    if (scenario === 'clipped' || scenario === 'rebound') {
      const get = index.indexedDb.getPages.bind(index.indexedDb);
      index.indexedDb.getPages = async (...args) => {
        const pages = await get(...args);
        if (scenario === 'clipped') pages.delete('C.md');
        else if (pages.has('C.md')) f.add('C.md', '', {Parent: '[[A]]'});
        return pages;
      };
    }
    await index.primePhysicalSearchCatalog();
    restore = index.restorePersistedSnapshot(['A.md'], {deferEagerVocabulary: true, deferEagerUrlRestore: true});
    await deadline(decoding, 'Stale cache page reader');
    const candidate = await restore;
    ok(candidate.restored && !candidate.fresh && index.snapshotForegroundWindow?.deferred, 'Real compatible stale candidate');
    const center = index.state.pages.get('A.md');
    ok(!index.cachedSnapshotPages.has(center) && !index.onDemandCachedScopes.size, 'No trusted cache shortcut');
    if (scenario === 'role') {
      const frontmatter = f.metadata.get('A.md').frontmatter;
      delete frontmatter.Parent;
      frontmatter.Child = '[[B]]';
    }
    if (scenario === 'reciprocal') {
      // The center still agrees. A contradictory saved peer cannot certify its reverse gate.
      const reverse = center.neighbours.get('B.md').target.neighbours.get('A.md');
      reverse.direction = null;
      reverse.childType = 2;
      reverse.childTypeDefinition = 'unexpected';
    }
    if (scenario === 'retired') {
      const source = index.sourceAcquisition, body = source.readBody.bind(source);
      source.readBody = async (file, ...args) => {
        const result = await body(file, ...args);
        if (file.path === 'C.md' && args[1] === true) releaseDemand();
        return result;
      };
    }
    index.refreshVisibleHostMetadataPreviews('C.md');
    const host = f.app.metadataCache, getMetadata = host.getFileCache.bind(host), touched = new Set();
    host.getFileCache = file => { touched.add(file.path); return getMetadata(file); };
    const directions = () => {
      const peers = index.captureSemanticGateRead();
      return ['B.md', 'C.md'].map(path => peers.read(index.get(path), new Set(['A.md']))?.get('A.md'));
    };
    const expected = [['bottom'], ['top']];
    const frames = [];
    const stop = index.subscribePresentation(() => {
      if (index.getIndexRecoveryDiagnostics().warmPreview?.deferredMatches) frames.push(directions());
    });
    releaseDemand = index.acquireSemanticDemand('A.md');
    await deadline(Promise.all([...index.onDemandTasks.values()]), 'Finite stale preview');
    stop();
    host.getFileCache = getMetadata;
    const stats = index.getIndexRecoveryDiagnostics().warmPreview;
    ok(!index.isSemanticWriteReady('A.md', 'C.md'), 'No writes before source closure');
    if (scenario === 'retired') {
      ok(!index.semanticDemandCounts.has('A.md'), 'Native demand retired during the private peer read');
      ok(!stats.matches && !index.hasLocalBaseline() && !index.onDemandHostScopes.has('A.md'), 'Retired cover cannot publish');
      return true;
    }
    const reason = {center: 'stale-center', clipped: 'stale-center', peer: 'stale-endpoint',
      rebound: 'stale-endpoint', role: 'role', reciprocal: 'role', cross: 'incidence'}[scenario];
    if (reason) {
      ok(index.hasLocalBaseline(), 'A changed constituent still requires structural preparation');
      equal(stats.lastBlock, reason, 'Expose the reason for the structural pass');
      if (scenario === 'reciprocal') {
        equal([stats.reciprocalMismatches, stats.directionMismatches, stats.inferenceMismatches, stats.ontologyMismatches],
          [1, 1, 1, 1], 'A reverse edge can differ in multiple ways without naming either endpoint');
      }
      if (scenario === 'role') ok(index.getNeighborhood('A.md').children.some(row => row.page.path === 'B.md'), 'New role is visible');
      return true;
    }
    ok(!index.hasLocalBaseline(), 'A matching local preview skips the structural pass for a compatible stale snapshot');
    equal([...touched].sort(), ['A.md', 'B.md', 'C.md'], 'Only the center and its two physical neighbors are inspected');
    equal([stats.deferredChecks, stats.deferredMatches, stats.contributorMatches, stats.baselines],
      [1, 1, incoming ? 1 : 0, 0], 'Only bounded local checks are admitted');
    const local = index.getNeighborhood('A.md');
    equal(local.parents.map(row => row.page.path), ['B.md'], 'Center parent preserved');
    ok(frames.length, 'A verified preview reaches subscribers');
    for (const frame of frames) equal(frame, expected, 'Both gates point back toward the center on publication');
    equal(directions(), expected, 'Reciprocal roles before page decoding');
    equal(local.children.find(row => row.page.path === 'C.md')?.typeDefinition, 'parent', 'Incoming role preserved');
    ok(local.children.some(row => row.page.path === 'https://example.com/startup-evidence'), 'Body-defined URL preserved');
    for (let n = 0; n < 3; n++) index.refreshVisibleHostMetadataPreviews('Background-' + n + '.md');
    await deadline(index.ensureOnDemandCenter('A.md'), 'Recheck after unrelated resolver observations');
    equal(directions(), expected, 'Reciprocal roles after unrelated observations');
    ok(!index.hasLocalBaseline() && !index.cachedSnapshotPages.has(center) && !index.onDemandCachedScopes.size,
      'Scheduling preserves the independent local cover without upgrading the saved one');
    equal(index.getSourceAcquisitionCounters().vaultReads, 0, 'No early Markdown reads');
    ok(!index.isSemanticWriteReady('A.md', 'B.md'), 'Only a provisional local cover');
    let writing;
    const persist = index.persistIndexedDbSnapshot.bind(index);
    index.persistIndexedDbSnapshot = (...args) => writing = persist(...args);
    releasePages();
    const ready = await deadline(index.waitForSnapshotHydration(), 'Stale candidate promotion');
    ok(ready.restored && !ready.fresh && index.hasIncrementalRestorePatch(), 'Unrelated offline edit remains a repair obligation');
    equal(directions(), expected, 'Reciprocal roles after page decoding');
    ok((await deadline(index.reconcileRestoredSnapshot(), 'Local recovery')).reconciled, 'Offline edit repaired');
    equal(directions(), expected, 'Reciprocal roles after repair');
    equal(index.getNeighborhood('A.md').children.find(row => row.page.path === 'C.md')?.typeDefinition, 'parent', 'Repaired role preserved');
    equal(diagnostics.snapshot().sessionWork.sourceInventoryPasses, 0, 'No inventory for an unrelated offline edit');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'No full compiler');
    ok(index.get(changed.path).neighbours.get('B.md')?.isParent, 'Body-defined offline edit was applied');
    index.finishStartupSnapshot();
    ok(writing && await deadline(writing, 'Repaired graph activation'), 'Repaired graph is durable');
    const active = await f.cache.readSnapshotMeta();
    for (let n = 0; n < 2; n++) {
      releaseDemand?.(); releaseDemand = undefined;
      index.destroy();
      index = new M.GraphIndex({app: f.app, settings, getIndexSourceRevision: () => 0}, f.app);
      index.scheduleOrphanCleanup = () => {};
      await index.restorePersistedSnapshot(['A.md'], {deferEagerVocabulary: true, deferEagerUrlRestore: true});
      const warm = await deadline(index.waitForSnapshotHydration(), 'Unchanged restart');
      ok(warm.restored && warm.fresh && await index.flushSourceRepository(), 'Current graph and sources on restart');
      index.finishStartupSnapshot();
      equal((await f.cache.readSnapshotMeta()).generation, active.generation, 'Reused repaired generation');
      ok(index.get(changed.path).neighbours.get('B.md')?.isParent, 'Repaired relationship survives restart');
      const source = index.getSourceAcquisitionCounters(), persistence = index.getSnapshotPersistenceDiagnostics();
      equal([source.checked, source.vaultReads, source.parses, source.repaired, index.getSemanticPreparationDiagnostics().fullBuilds],
        [0, 0, 0, 0, 0], 'No repeated preparation');
      ok(!persistence.pending && !persistence.active, 'No further save required');
    }
    return true;
  } finally { releasePages?.(); releaseDemand?.(); index?.destroy(); await restore; f.close(); }
}

for (const scenario of ['host', 'incoming', 'retired', 'center', 'clipped', 'peer', 'rebound', 'role', 'reciprocal', 'cross']) {
  test('stale saved preview competes with a current Eager center (' + scenario + ')', async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      await browser.evaluate(initialize);
      assert(await browser.evaluate(`(${deferredPreviewCoverage.toString()})('${scenario}')`));
    } finally { await browser.cleanup(); }
  });
}

/** A Sidecar save also emits resolve. Its existing bounded owner must retain the edit until
 * the saved pages are available, even when a live center has outgoing body-defined links. */
async function heldWarmPageAutosaves() {
  const M = sourceModules, {f, settings} = await startupSeed('warm-physical-autosaves', 'active', {
    body: 'Parent:: [[B]]', frontmatter: {},
  });
  const host = f.app.metadataCache, file = f.files.get('A.md');
  let index, releaseDemand, releasePages, modify, changed, resolved, revision = 0;
  try {
    const diagnostics = new M.StartupDiagnostics();
    diagnostics.begin(false);
    index = new M.GraphIndex({app: f.app, settings, getIndexSourceRevision: () => revision, startupDiagnostics: diagnostics}, f.app, true);
    index.scheduleOrphanCleanup = () => {};
    modify = f.app.vault.on('modify', saved => index.observeSnapshotMarkdownEdit(saved));
    changed = host.on('changed', saved => index.refreshVisibleHostMetadataPreviews(saved.path, revision++));
    resolved = host.on('resolve', saved => index.refreshVisibleHostMetadataPreviews(saved.path));
    index.admitPreparation();
    let pagesEntered;
    const decoding = new Promise(done => pagesEntered = done), pagesGate = new Promise(done => releasePages = done);
    const read = index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
    index.indexedDb.iterateSnapshotPages = async (...args) => {pagesEntered(); await pagesGate; return read(...args);};
    await index.primePhysicalSearchCatalog();
    const restore = index.restorePersistedSnapshot([file.path], {deferEagerVocabulary: true, deferEagerUrlRestore: true});
    await deadline(decoding, 'Warm pages');
    ok((await restore).restored, 'Saved preview is readable');
    releaseDemand = index.acquireSemanticDemand(file.path);
    for (let i = 1; i <= 3; i++) {
      const body = f.texts.get(file.path) + '\nSidecar prose ' + i;
      f.texts.set(file.path, body);
      file.stat.size = body.length;
      file.stat.mtime++;
      f.app.vault.trigger('modify', file);
      host.trigger('changed', file);
      host.trigger('resolve', file);
      host.trigger('resolved');
      equal(index.getSnapshotHydrationDiagnostics().observedSaves, i, 'Physical save is attributed');
      ok(!index.sourceAcquisition.isInventoryEnabled(), 'A save and its resolver notifications cannot admit an early inventory');
    }
    releasePages();
    ok((await deadline(index.waitForSnapshotHydration(), 'Edited warm promotion')).restored, 'Saved graph is retained');
    /** A foreground writer may still own the graph at promotion. Follow the coordinator's
     * busy handoff inside the original deadline. Never retry a failed or partial repair. */
    const repairAfterWriter = async () => {
      const first = await index.reconcileRestoredSnapshot();
      if (first.deferred !== 'busy') return first;
      ok(index.hasIncrementalRestorePatch(), 'Busy handoff keeps the exact repair plan');
      while (index.building && !index.diagnosticsClosed) await new Promise(done => setTimeout(done, 0));
      return index.reconcileRestoredSnapshot();
    };
    const repair = await deadline(repairAfterWriter(), 'Saved owner repair');
    ok(repair.reconciled, 'Finite repair closes: ' + JSON.stringify(repair));
    ok(index.get(file.path).neighbours.get('B.md')?.isParent, 'Outgoing relationship survives the saves');
    equal(diagnostics.snapshot().sessionWork.sourceInventoryPasses, 0, 'No global inventory');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'No full compiler');
    return true;
  } finally {
    if (modify) f.app.vault.offref(modify);
    if (changed) host.offref(changed);
    if (resolved) host.offref(resolved);
    releasePages?.(); releaseDemand?.(); index?.destroy(); f.close();
  }
}

/** Hold the first full presentation. The saved preview remains readable, with its normal write fence. */
async function warmPresentationOverlap(changed) {
  const M = sourceModules, {f, settings} = await startupSeed('warm-facet-overlap');
  let index, resume;
  try {
    if (changed) {
      f.metadata.get('A.md').frontmatter.Parent = '[[C.md]]';
      f.app.metadataCache.resolvedLinks['A.md'] = {'C.md': 1};
    }
    index = new M.GraphIndex({app: f.app, settings, getIndexSourceRevision: () => 0}, f.app, true);
    index.scheduleOrphanCleanup = () => {};
    index.admitPreparation();
    const source = index.sourceAcquisition;
    let entered, warmAudits = 0;
    const gate = new Promise(done => resume = done), held = new Promise(done => entered = done);
    const prepare = index.preparePresentationPublication.bind(index);
    index.preparePresentationPublication = /** Yield only outside transactions. */ async (...args) => {
      if (index.snapshotHydrationDiagnostics.phase === 'preview-search' && args[5]) { entered(); await gate; }
      return prepare(...args);
    };
    const warm = source.admitWarmMaintenance.bind(source);
    source.admitWarmMaintenance = (...args) => { warmAudits++; return warm(...args); };
    const preview = await index.restorePersistedSnapshot(['A.md'], {deferEagerVocabulary: true, deferEagerUrlRestore: true});
    await deadline(held, 'Presentation preparation');
    ok(preview.partial && source.isInventoryEnabled(), 'Restart validation overlaps the full presentation');
    ok(await deadline(source.flush(), 'Restart closure') && source.hasSemanticDependencies(), 'Existing verifier can finish independently');
    if (changed) ok(source.pendingGraphSources()?.has('A.md'), 'Real native metadata change awaits graph publication');
    ok(!index.isFullSnapshotHydrated() && !index.isSemanticWriteReady('A.md', 'B.md'), 'Source proof alone cannot grant graph authority');
    resume();
    ok((await deadline(index.waitForSnapshotHydration(), 'Promotion')).fresh, 'Warm snapshot promotes');
    equal(warmAudits, 0, 'No second header walk after full source closure');
    if (changed) {
      await deadline((async () => {
        while (!index.hasCurrentFullSemanticGraph()) await new Promise(resolve => setTimeout(resolve, 20));
      })(), 'Closed source journal drains after promotion without another event');
      ok(!source.pendingGraphSources()?.size && index.get('A.md')?.neighbours.get('C.md')?.isParent
        && !index.get('A.md')?.neighbours.get('B.md')?.isParent, 'Only the current parent remains');
    }
    return true;
  } finally { resume?.(); index?.destroy(); f.close(); }
}

for (const changed of [false, true]) test('warm source verification overlaps display preparation without repeating closed proofs ' + changed, async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    assert(await browser.evaluate(`(${warmPresentationOverlap.toString()})(${changed})`));
  } finally { await browser.cleanup(); }
});

test('warm page autosaves preserve the outgoing center without starting inventory under the decoder', async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    assert(await browser.evaluate(`(${heldWarmPageAutosaves.toString()})()`));
  } finally { await browser.cleanup(); }
});

test('an unrelated urgent owner cannot hold current-view preparation behind its unfinished work',async()=>{
 const browser=await chromiumHarness(bundle);try{await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('unrelated-urgent-source-owner');settings.lastActivePath='B.md';let index,releaseHeader,releaseMaintenance,releaseDemand;
   try{index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const source=index.sourceAcquisition,observe=source.restoreRestartHostObservations;const header=new Promise(done=>releaseHeader=done);
    source.restoreRestartHostObservations=async function(...args){await header;return observe.apply(this,args)};
    releaseDemand=index.acquireSemanticDemand('B.md');await index.restorePersistedSnapshot(['B.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true});await index.waitForSnapshotHydration();
    let entered;const arrived=new Promise(done=>entered=done),held=new Promise(done=>releaseMaintenance=done),warm=source.prepareWarmMaintenance;
    source.prepareWarmMaintenance=async function(...args){entered();await held;return warm.apply(this,args)};
    f.metadata.get('C.md').frontmatter.Status='Changed unrelated scalar';f.app.metadataCache.trigger('changed',f.files.get('C.md'));
    index.retryEagerGraphMaintenance();await deadline(arrived,'Unrelated actual canonical owner');
    await deadline(index.ensureSemanticScope('B.md'),'Current view cannot join unrelated urgent work');
    ok(index.eagerGraphMaintenanceTask,'The unrelated owner is still intentionally held');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No competing global build');
    releaseMaintenance();if(index.eagerGraphMaintenanceTask)await index.eagerGraphMaintenanceTask;releaseHeader();await source.flush();return true;
   }finally{releaseMaintenance?.();releaseHeader?.();releaseDemand?.();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Source/evidence holds are outside transactions; real page reads and exact source preparation are never replaced. */
for (const mutation of [false, true]) {
  test(`trusted warm navigation precedes source authority and evidence${mutation ? " and late evidence cannot replace a foreground canonical commit" : " while an exact pair survives promotion"}`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(initialize), true);
      assert.equal(await browser.evaluate(`(async()=>{
        const M=sourceModules,{f,settings}=await startupSeed('foreground-trusted-'+${mutation});let index,releaseEvidence,releaseSources,releaseDemand;
        try{
          let sourceRevision=0,inventoryScans=0,inventoryStarts=0,evidenceEntered;
          const evidenceHeld=new Promise(resolve=>{evidenceEntered=resolve}),evidenceGate=new Promise(resolve=>{releaseEvidence=resolve}),sourceGate=new Promise(resolve=>{releaseSources=resolve});
          index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>sourceRevision},f.app);index.scheduleOrphanCleanup=()=>{};
          const scan=index.startPersistedSourceInventory.bind(index);index.startPersistedSourceInventory=async(...args)=>{inventoryScans++;return scan(...args);};
          const enable=index.sourceAcquisition.enableInventory.bind(index.sourceAcquisition);index.sourceAcquisition.enableInventory=()=>{
            equal(inventoryScans,0,'Trusted startup does not scan source heads before navigation');
            ok(index.state.pages.get('A.md')?.neighbours.has('https://example.com/startup-evidence'),'Source inventory is enabled only after full page+relation navigation publication');
            inventoryStarts++;enable();
          };
          const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{await sourceGate;return reconcile(...args);};
          const flush=index.sourceAcquisition.flush.bind(index.sourceAcquisition);index.sourceAcquisition.flush=async(...args)=>{await sourceGate;return flush(...args);};
          const evidence=index.indexedDb.iterateSnapshotEvidence.bind(index.indexedDb);index.indexedDb.iterateSnapshotEvidence=async(...args)=>{evidenceEntered();await evidenceGate;return evidence(...args);};
          await index.primePhysicalSearchCatalog();ok(index.search('C',10,'vault-files').some(page=>page.path==='C.md'),'Find before DB/source restore');
          await index.publishHostMetadataPreview('A.md');ok(index.get('A.md').neighbours.has('B.md'),'Immediate frontmatter host preview');
          ok(!index.get('A.md').neighbours.has('https://example.com/startup-evidence'),'Host preview does not parse body URLs');
          const restore=index.restorePersistedSnapshot(['A.md']);
          await deadline(evidenceHeld,'page/relation hydration').catch(error=>{throw new Error(error.message+' '+JSON.stringify({phase:index.snapshotHydrationDiagnostics,decisions:index.indexDiagnostics,inventoryScans,inventoryStarts,pages:index.state.pages.size}));});
          equal(inventoryScans,0,'No durable source inventory on trusted warm critical path');equal(inventoryStarts,1,'Existing background source owner starts after navigation');
          equal([...index.state.evidence.declarations()].length,0,'Partial provenance never becomes authoritative');
          ok(index.get('A.md').neighbours.has('https://example.com/startup-evidence'),'Richer persisted first-order navigation replaces host preview before evidence');
          ok(index.search('C',10,'vault-files').some(page=>page.path==='C.md'),'Find remains usable during evidence hydration');
          equal(index.isSemanticWriteReady('A.md','B.md'),false,'Navigation alone grants no relationship authority');
          releaseDemand=index.acquireSemanticDemand('C.md');await deadline(index.publishHostMetadataPreview('C.md'),'foreground center navigation');ok(index.getNeighborhood('C.md'),'Navigation during blocked evidence/source work');
          ok(await deadline(index.prepareRelationshipPair('A.md','B.md'),'targeted pair preparation'),'Exact editable pair prepares without blocked broad authority');
          ok(index.isSemanticWriteReady('A.md','B.md'),'Only prepared pair grants write authority');equal(index.isSemanticWriteReady('A.md','C.md'),false,'Unrelated pair stays uncertified');
          const fullTask=index.waitForSnapshotHydration();
          if(${mutation}){
            const canonical={...index.state.pages.get('A.md'),name:'Foreground canonical center',neighbours:new Map(index.state.pages.get('A.md').neighbours)};
            index.publishIncrementalFile({sourcePath:'A.md',touchedPagePaths:new Set(['A.md']),semanticChanged:true},()=>{index.state.pages.set('A.md',canonical);});
            releaseEvidence();await deadline(fullTask,'cancelled hydration completion');await deadline(restore,'cancelled preview completion');
            ok(index.state.pages.get('A.md')===canonical,'Late old evidence cannot overwrite canonical per-file owner');
            equal(index.state.pages.get('A.md').name,'Foreground canonical center','Canonical publication survives late continuation');
            ok(index.hasSourceBackedStartup(),'Canceled warm evidence retains existing source-backed recovery owner');
            index.rebuild=()=>{throw new Error('Warm source recovery must not start a full rebuild');};
            releaseSources();ok(await deadline(index.adoptStartupSources(),'canceled warm source adoption'),'Warm source authority converges through existing adoption');
            ok(index.sourceAcquisition.hasSemanticDependencies(),'Canceled warm source closure completes');
            equal(index.getNeighborhood('A.md').parents.map(item=>item.page.path),['B.md'],'Recovered canonical parent matches clean compiler');
            equal(index.getNeighborhood('A.md').children.map(item=>item.page.path),['https://example.com/startup-evidence'],'Recovered body URL matches clean compiler');
          }else{
            releaseEvidence();const result=await deadline(fullTask,'evidence promotion');ok(result.restored,'Real complete graph/evidence restore');await restore;
            ok(index.get('A.md').neighbours.has('https://example.com/startup-evidence'),'Richer graph survives evidence promotion');
            ok(index.isSemanticWriteReady('A.md','B.md'),'Exact canonical pair survives matching final promotion');
            equal([...index.state.evidence.declarations()].length>0,true,'Only complete evidence becomes visible');
            releaseSources();ok(await deadline(index.sourceAcquisition.flush(),'eventual source authority'),'Background source owner resumes and converges');
            ok(index.sourceAcquisition.hasSemanticDependencies(),'Canonical source closure eventually completes');
            await deadline(index.refreshSemanticSettings(),'eventual requested semantics');
            equal(index.getNeighborhood('A.md').parents.map(item=>item.page.path),['B.md'],'Canonical eventual parent matches clean compiler');
            equal(index.getNeighborhood('A.md').children.map(item=>item.page.path),['https://example.com/startup-evidence'],'Canonical eventual body URL matches clean compiler');
          }
          equal(f.reads.length,0,'Warm foreground availability requires no body reads');equal(f.parses.length,0,'Warm availability requires no parsing');return true;
        }finally{releaseDemand?.();index?.destroy();releaseEvidence?.();releaseSources?.();f.close();}
      })()`), true);
    } finally { await browser.cleanup(); }
  });
}

/** Unrelated known observations preserve complete warm counts without granting evidence authority. */
test("warm numeric gates survive unrelated metadata revisions while affected targets retire", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(initialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,{f,settings}=await startupSeed('foreground-unrelated-counts');let index,releaseEvidence,releaseSources,releaseDemand;
      try{
        let sourceRevision=0,entered;const reached=new Promise(resolve=>entered=resolve);
        const sourceGate=new Promise(resolve=>releaseSources=resolve),evidenceGate=new Promise(resolve=>releaseEvidence=resolve);
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>sourceRevision},f.app);index.scheduleOrphanCleanup=()=>{};
        const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);
        index.sourceAcquisition.reconcile=async(...args)=>{await sourceGate;return reconcile(...args)};
        const evidence=index.indexedDb.iterateSnapshotEvidence.bind(index.indexedDb);
        index.indexedDb.iterateSnapshotEvidence=async(...args)=>{entered();await evidenceGate;return evidence(...args)};
        const restore=index.restorePersistedSnapshot(['A.md']);await deadline(reached,'warm numeric graph');
        const original=index.get('A.md'),expected=index.gateStats(original);
        equal(expected.bottom.visibleCount,1,'Warm graph includes body-only child outside host preview');
        f.metadata.get('C.md').frontmatter.Type='Changed type';sourceRevision++;
        f.app.metadataCache.trigger('changed',f.files.get('C.md'));
        index.refreshVisibleHostMetadataPreviews('C.md',0);
        releaseDemand=index.acquireSemanticDemand('A.md');await deadline(index.publishHostMetadataPreview('A.md'),'unaffected navigation');
        ok(index.get('A.md')===original,'Unrelated known event preserves richer complete incidence');
        equal(index.gateStats(index.get('A.md')),expected,'All four warm gates retain their numeric proof');
        equal(index.hostPreviewScopes.has('A.md'),false,'Partial host preview cannot shadow unaffected warm counts');
        equal(index.isSemanticWriteReady('A.md','B.md'),false,'Counts do not certify provenance or editing');
        f.metadata.get('C.md').frontmatter.Parent='[[A]]';f.app.metadataCache.resolvedLinks['C.md']={'A.md':1};sourceRevision++;
        f.app.metadataCache.trigger('changed',f.files.get('C.md'));
        ok(index.refreshVisibleHostMetadataPreviews('C.md',1),'New incoming target selects affected visible center');
        await deadline(index.publishHostMetadataPreview('A.md'),'affected-target replacement');
        ok(index.hostPreviewScopes.has('A.md'),'Affected target cannot reuse its old warm count proof');
        ok(index.getNeighborhood('A.md').children.some(item=>item.page.path==='C.md'),'New host relationship is visible before source inventory');
        equal(index.gateStats(index.get('A.md')).bottom.complete,false,'Unproved body-inclusive total stays partial');
        equal(f.reads.length,0,'No foreground body reads');equal(f.parses.length,0,'No foreground parsing');
        releaseEvidence();await deadline(restore,'fenced warm completion');return true;
      }finally{releaseDemand?.();index?.destroy();releaseEvidence?.();releaseSources?.();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** Unbounded host/source changes cannot renew an unrelated cached count certificate. */
for (const mode of ["unknown-revision", "physical-edit", "same-mtime-size-edit", "oversized-metadata", "alias-resolution", "date-property"]) {
  test(`warm count retention rejects ${mode}`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(initialize), true);
      assert.equal(await browser.evaluate(`(async()=>{
        const mode=${JSON.stringify(mode)},M=sourceModules,{f,settings}=await startupSeed('foreground-count-fence-'+mode);
        let index,releaseEvidence,releaseSources;
        try{
          let sourceRevision=0,entered;const reached=new Promise(resolve=>entered=resolve);
          const sourceGate=new Promise(resolve=>releaseSources=resolve),evidenceGate=new Promise(resolve=>releaseEvidence=resolve);
          index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>sourceRevision},f.app);index.scheduleOrphanCleanup=()=>{};
          const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);
          index.sourceAcquisition.reconcile=async(...args)=>{await sourceGate;return reconcile(...args)};
          const evidence=index.indexedDb.iterateSnapshotEvidence.bind(index.indexedDb);
          index.indexedDb.iterateSnapshotEvidence=async(...args)=>{entered();await evidenceGate;return evidence(...args)};
          const restore=index.restorePersistedSnapshot(['A.md']);await deadline(reached,'warm fenced counts');
          if(mode==='unknown-revision')sourceRevision=2;
          if(mode==='physical-edit')f.files.get('C.md').stat.mtime++;
          if(mode==='same-mtime-size-edit')f.files.get('C.md').stat.size++;
          if(mode==='oversized-metadata')f.metadata.get('C.md').frontmatter.Large='x'.repeat(20000);
          if(mode==='alias-resolution')f.metadata.get('C.md').frontmatter.aliases=['New alias'];
          if(mode==='date-property'){f.metadata.get('C.md').frontmatter.Date='2026-01-01';f.app.metadataTypeManager={getAssignedWidget:name=>name==='Date'?'date':'text'}};
          index.refreshVisibleHostMetadataPreviews('C.md',0);
          await deadline(index.publishHostMetadataPreview('A.md'),'safe unrelated fallback');
          ok(index.hostPreviewScopes.has('A.md'),'Unknown impact cannot preserve old warm incidence');
          equal(index.gateStats(index.get('A.md')).bottom.complete,false,'No invented numeric certainty');
          equal(index.isSemanticWriteReady('A.md','B.md'),false,'No stronger editing authority');
          releaseEvidence();await deadline(restore,'fenced completion');return true;
        }finally{index?.destroy();releaseEvidence?.();releaseSources?.();f.close()}
      })()`),true);
    }finally{await browser.cleanup()}
  });
}

/** A selected host observation expires snapshot presentation even when managed writes retain the main dirty revision. */
test("warm visible metadata refresh replaces cached incidence without a main source revision change", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(initialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,{f,settings}=await startupSeed('foreground-managed-visible');let index,releaseEvidence,releaseSources;
      try{
        const sourceGate=new Promise(resolve=>releaseSources=resolve),evidenceGate=new Promise(resolve=>releaseEvidence=resolve);
        let entered;const reached=new Promise(resolve=>entered=resolve);
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
        const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);
        index.sourceAcquisition.reconcile=async(...args)=>{await sourceGate;return reconcile(...args)};
        const evidence=index.indexedDb.iterateSnapshotEvidence.bind(index.indexedDb);
        index.indexedDb.iterateSnapshotEvidence=async(...args)=>{entered();await evidenceGate;return evidence(...args)};
        const restore=index.restorePersistedSnapshot(['A.md']);await deadline(reached,'warm graph publication');
        equal(index.getNeighborhood('A.md').parents.map(item=>item.page.path),['B.md'],'Original cached center incidence');
        f.metadata.get('A.md').frontmatter.Parent='[[C]]';
        f.app.metadataCache.trigger('changed',f.files.get('A.md'));
        ok(index.refreshVisibleHostMetadataPreviews('A.md'),'Visible center selected by actual host observation');
        await deadline(index.publishHostMetadataPreview('A.md'),'managed-event host preview');
        equal(index.plugin.getIndexSourceRevision(),0,'Main managed dirty revision remains unchanged');
        equal(index.getNeighborhood('A.md').parents.map(item=>item.page.path),['C.md'],'Fresh host parent precedes blocked source inventory');
        equal(index.isSemanticWriteReady('A.md','C.md'),false,'Host edit grants no provenance authority');
        releaseEvidence();equal((await deadline(index.waitForSnapshotHydration(),'old evidence completion')).restored,true,'Physically coherent cache survives as read-only presentation');await restore;
        equal(index.gateStats(index.get('A.md')).top.coverage,'cached','Old count presentation explicitly cached, not current proof');equal(index.isSemanticWriteReady('A.md','B.md'),false,'Retained cached evidence grants no old-pair authority');
        equal(index.getNeighborhood('A.md').parents.map(item=>item.page.path),['B.md'],'Retained complete cache stays coherent until current source replacement');
        ok(index.hasSourceBackedStartup(),'Interrupted warm graph keeps neutral-source recovery');
        releaseSources();ok(await deadline(index.adoptStartupSources(),'managed-event canonical recovery'),'Existing source owner converges');
        equal(index.getNeighborhood('A.md').parents.map(item=>item.page.path),['C.md'],'Canonical result agrees with the fresh host preview');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'Observation does not restart a full graph build');
        return true;
      }finally{index?.destroy();releaseEvidence?.();releaseSources?.();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** Active completeness, exact physical membership/stats and semantic policy are required for the trusted lane. */
for (const mode of ["mtime", "membership", "settings", "checkpoint"]) {
  test(`${mode} mismatch does not bypass source inventory as a trusted active generation`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(initialize), true);
      assert.equal(await browser.evaluate(`(async()=>{
        const mode=${JSON.stringify(mode)},M=sourceModules,{f,settings}=await startupSeed('foreground-untrusted-'+mode,mode==='checkpoint'?'checkpoint':'active');let index,unblock;
        try{
          if(mode==='mtime')f.files.get('A.md').stat.mtime++;
          if(mode==='membership')f.add('D.md','');
          if(mode==='settings')settings.inverseInfer=true;
          index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
          let entered;const scanned=new Promise(resolve=>{entered=resolve}),held=new Promise(resolve=>{unblock=resolve});
          const scan=index.startPersistedSourceInventory.bind(index);let calls=0;
          index.startPersistedSourceInventory=async(...args)=>{calls++;entered();await held;return scan(...args);};
          await index.primePhysicalSearchCatalog();await index.publishHostMetadataPreview('A.md');
          const restore=index.restorePersistedSnapshot(['A.md']);await deadline(scanned,'safe source inventory classification');
          equal(calls,1,'Untrusted generation enters source inventory first');
          equal(index.state.pages.size,0,'Unverified generation has not published a complete semantic base');
          ok(index.get('A.md'),'Host-only center remains available while stronger path waits');
          ok(index.search('C',10,'vault-files').some(page=>page.path==='C.md'),'Find is independent of the stronger fallback');
          index.destroy();unblock();await deadline(restore,'unload cancellation');return true;
        }finally{index?.destroy();unblock?.();f.close();}
      })()`), true);
    } finally { await browser.cleanup(); }
  });
}

/** Node-only recovery must retain released certified incidence for immediate A→B→A navigation. */
test('eager source-backed navigation retains bounded canonical scopes and reuses unchanged revisits', async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(initialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,{f,settings}=await startupSeed('foreground-released-scopes');let index,releaseA,releaseB,unblock;
      try {
        const db=await f.cache.open();await new Promise((resolve,reject)=>{const tx=db.transaction(['snapshotChunks'],'readwrite');tx.objectStore('snapshotChunks').clear();tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
        const replay=index.sourceAcquisition.replayNodeMetadata.bind(index.sourceAcquisition);let entered;const started=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
        index.sourceAcquisition.replayNodeMetadata=async(path,...args)=>{if(path==='C.md'){entered();await hold;}return replay(path,...args)};
        settings.lastActivePath='A.md';releaseA=index.acquireSemanticDemand('A.md');ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Physical preview');await deadline(started,'held vocabulary');
        equal(index.state.pages.get('A.md').neighbours.size,0,'Recovery catalog baseline has no incidence');ok(index.get('A.md').neighbours.has('https://example.com/startup-evidence'),'Canonical center scope includes body-only URL');
        const center=index.get('A.md'),count=index.gateStats(center).bottom.visibleCount;let requests=0;const prepare=index.sourceAcquisition.prepareRequestedNeighborhood.bind(index.sourceAcquisition);index.sourceAcquisition.prepareRequestedNeighborhood=async(...args)=>{requests++;return prepare(...args)};
        releaseA();releaseA=null;settings.lastActivePath='B.md';releaseB=index.acquireSemanticDemand('B.md');await index.ensureSemanticScope('B.md');
        ok(index.get('A.md').neighbours.has('https://example.com/startup-evidence'),'Released complete A outranks borrowed sparse A in B scope');equal(index.gateStats(index.get('A.md')).bottom.visibleCount,count,'Neighbor retains canonical gate count');
        const before=requests;releaseB();releaseB=null;settings.lastActivePath='A.md';releaseA=index.acquireSemanticDemand('A.md');await index.ensureSemanticScope('A.md');equal(requests,before,'Unchanged revisit has no requested-source recomputation');ok(index.get('A.md')===center,'Canonical page reused');
        ok(index.releasedSemanticScopePaths.size<=8,'Finite released scope cover');unblock();ok((await index.waitForSnapshotHydration()).restored,'Global vocabulary finishes independently');
        ok(index.get('A.md').neighbours.has('https://example.com/startup-evidence'),'Node vocabulary publication retains requested incidence');return true;
      }finally{unblock?.();releaseA?.();releaseB?.();index?.destroy();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** The policy projection budget follows cooperative slices, not normalized host-link cardinality. */
test('eager source node catalog avoids full mutable settings projection for every host-link record', async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(initialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,{f,settings}=await startupSeed('foreground-policy-record-budget');let index;
      try {
        const db=await f.cache.open();await new Promise((resolve,reject)=>{const tx=db.transaction(['snapshotChunks'],'readwrite');tx.objectStore('snapshotChunks').clear();tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
        const targets={};for(let n=0;n<1500;n++)targets['Ghost'+n]=1;f.app.metadataCache.unresolvedLinks={'C.md':targets};await f.acquisition.reconcile();f.acquisition.close();
        settings.lastActivePath='';let projections=0;const lenses=Array.from({length:100},(_,n)=>({name:'Lens'+n,predicate:'x'.repeat(256)}));Object.defineProperty(settings,'graphLenses',{enumerable:true,configurable:true,get(){projections++;return lenses;}});
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
        ok((await index.restorePersistedSnapshot([])).restored,'Source recovery preview');ok((await deadline(index.waitForSnapshotHydration(),'node projection budget')).restored,'Node vocabulary completes');
        ok(index.search('Ghost1499',10).some(page=>page.path==='Ghost1499'),'Canonical host-only vocabulary retained');
        ok(projections<250,'Full policy projection is bounded by slices/phases, not1500links: '+projections);equal(index.getSourceAcquisitionCounters().vaultReads,0,'No body reads hide replay cost');return true;
      }finally{index?.destroy();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** Retained navigation cover is bounded independently of active requests and expires on source/policy change. */
test('released eager scopes evict oldest inactive centers and retain current active authority only', async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(initialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,{f,settings}=await startupSeed('foreground-released-budget');let index,releaseA,releaseNext,unblock;
      try {
        for(let n=0;n<10;n++)f.add('Visit'+n+'.md','');await f.acquisition.reconcile();
        const db=await f.cache.open();await new Promise((resolve,reject)=>{const tx=db.transaction(['snapshotChunks'],'readwrite');tx.objectStore('snapshotChunks').clear();tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
        const replay=index.sourceAcquisition.replayNodeMetadata.bind(index.sourceAcquisition);let entered;const started=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
        index.sourceAcquisition.replayNodeMetadata=async(path,...args)=>{if(path==='C.md'){entered();await hold;}return replay(path,...args)};
        releaseA=index.acquireSemanticDemand('A.md');ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Source preview');await deadline(started,'held catalog');
        for(let n=0;n<10;n++){const path='Visit'+n+'.md';releaseNext=index.acquireSemanticDemand(path);await index.ensureSemanticScope(path);releaseNext();releaseNext=null;}
        equal(index.releasedSemanticScopePaths.size,8,'Only8inactive centers retained');ok(!index.semanticScopes.has('Visit0.md')&&!index.semanticScopes.has('Visit1.md'),'Oldest inactive scopes evicted');ok(index.semanticScopes.has('A.md'),'Active certified scope never evicted');
        const prepare=index.sourceAcquisition.prepareRequestedNeighborhood.bind(index.sourceAcquisition);let requests=0;index.sourceAcquisition.prepareRequestedNeighborhood=async(...args)=>{requests++;return prepare(...args)};
        releaseNext=index.acquireSemanticDemand('Visit0.md');await index.ensureSemanticScope('Visit0.md');ok(requests>0,'Evicted center uses canonical preparation again');releaseNext();releaseNext=null;
        const prior=index.semanticScopes.get('Visit9.md');f.metadata.get('Visit9.md').frontmatter.Parent='[[B]]';f.app.metadataCache.trigger('changed',f.files.get('Visit9.md'));index.refreshVisibleHostMetadataPreviews('Visit9.md',0);await index.flushSourceRepository();
        releaseNext=index.acquireSemanticDemand('Visit9.md');await index.ensureSemanticScope('Visit9.md');ok(index.semanticScopes.get('Visit9.md')!==prior,'Host metadata refresh cannot reuse released old scope');equal(index.getNeighborhood('Visit9.md').parents.map(x=>x.page.path),['B.md'],'New host interpretation wins');
        index.invalidateSemanticPolicy();ok(!index.isSemanticWriteReady('Visit9.md','B.md'),'Policy invalidation closes retained write authority');ok([...index.semanticScopes.values()].every(scope=>scope.policyRevision!==index.semanticPolicyRevision),'Coherent retained scopes cannot masquerade as current policy');index.destroy();equal(index.releasedSemanticScopePaths.size,0,'Lifetime disposal clears retention metadata');return true;
      }finally{unblock?.();releaseA?.();releaseNext?.();index?.destroy();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** Actual vault startup loads metadata while a physically unchanged trusted graph is being decoded. */
test('eager trusted cache survives startup metadata waves as honest read-only presentation without node-catalog rebuild', async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(initialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,{f,settings}=await startupSeed('foreground-startup-host-wave');let index,unblock,release;
      try {
        let revision=0,entered;const scanning=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>revision},f.app);index.scheduleOrphanCleanup=()=>{};
        const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{entered();await hold;return reconcile(...args)};
        const pages=index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);let wave=false;
        index.indexedDb.iterateSnapshotPages=async(meta,visit,...args)=>pages(meta,saved=>{
          if(!wave){wave=true;index.refreshVisibleHostMetadataPreviews('C.md',0);revision++;index.refreshVisibleHostMetadataPreviews('B.md',0);}
          return visit(saved);
        },...args);
        const result=await index.restorePersistedSnapshot(['A.md']);ok(result.restored,'Warm coherent preview retained');
        ok((await deadline(index.waitForSnapshotHydration(),'read-only wave cache')).restored,'Trusted cache hydration completes through metadata wave');await deadline(scanning,'background source inventory');
        ok(index.hasSourceBackedStartup(),'Current source owner certifies independently');ok(index.sourceNodeVocabularyPublished,'Already decoded global vocabulary remains available');
        ok(index.state.pages.get('A.md').neighbours.has('https://example.com/startup-evidence'),'Complete cached body-only incidence preserved');
        const gates=index.gateStats(index.state.pages.get('A.md'));equal(gates.bottom.visibleCount,1,'Cached numeric body-only gate retained');equal(gates.bottom.coverage,'cached','Count explicitly cached');equal(gates.bottom.complete,false,'No current exact-count authority');
        ok(!index.isSemanticWriteReady('A.md','B.md'),'Cached evidence never grants write authority');equal(index.getSourceAcquisitionCounters().vaultReads,0,'No cold Markdown rebuild');
        ok(index.getIndexDiagnostics().some(x=>x.reason==='startup-host-wave-cached-presentation'),'Explicit cause recorded');
        index.sourceAcquisition.replayNodeMetadata=()=>{throw new Error('Decoded complete vocabulary must not rebuild node catalog');};
        unblock();ok(await deadline(index.adoptStartupSources(),'retained vocabulary source adoption'),'Current source adoption completes without broad node replay');
        release=index.acquireSemanticDemand('A.md');await index.ensureSemanticScope('A.md');ok(index.preparedPageInfo.get(index.get('A.md')).completeRelations,'Current requested scope supersedes cached center');ok(index.gateStats(index.get('A.md')).bottom.coverage!=='cached','Known current scope never downgraded');return true;
      }finally{unblock?.();release?.();index?.destroy();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** Hold the real source comparison after private graph promotion. The new local center is
 * deliberately disjoint from the body-only URL so its preview cannot recreate that edge. */
async function lateEagerBaseline(mode, settings) {
  const M = sourceModules, name = 'late-eager-baseline-' + mode, f = await fixture(name);
  const {vault, metadataCache:host} = f.app, url = 'https://example.com/startup-evidence';
  vault.getName = /** Share only the fixture's active generation across both openings. */ () => name;
  f.add('A.md', 'Parent:: [[B]]\n[Evidence URL](' + url + ')');
  f.add('B.md');
  const edited = f.add('C.md');
  host.resolvedLinks['A.md'] = {'B.md':1};
  let index, release, unsubscribe, inflight;
  const held = Promise.withResolvers(), reached = Promise.withResolvers();
  try {
    let revision = 0;
    /** The normal graph writer supplies real signatures and evidence for the restart. */
    const open = () => {
      index = new M.GraphIndex({app:f.app, settings, getIndexSourceRevision: /** Mirror each native change. */ () => revision}, f.app);
      index.scheduleOrphanCleanup = /** Avoid idle cleanup in this isolated browser profile. */ () => {};
    };
    open();
    let writing;
    const persist = index.persistIndexedDbSnapshot.bind(index);
    index.persistIndexedDbSnapshot = /** Observe normal activation. */ (...args) => writing = persist(...args);
    ok(await index.rebuild() && await index.flushSourceRepository(), 'Authoritative seed graph');
    index.finishStartupSnapshot();
    ok(writing && await deadline(writing, 'Seed activation'), 'The complete graph is durable');
    index.destroy();
    open();
    const source = index.sourceAcquisition, compare = source.restoreRestartHostObservations.bind(source);
    source.restoreRestartHostObservations = /** Delay only the source check, outside IndexedDB. */ async (...args) => {
      reached.resolve();
      await held.promise;
      return compare(...args);
    };
    const pages = index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
    index.indexedDb.iterateSnapshotPages = /** Retire the startup semantic proof on a native metadata wave. */
      (meta, visit, ...args) => pages(meta, /** Resolve once during the very first page. */ saved => {
        if (!revision) {
          index.refreshVisibleHostMetadataPreviews('C.md', 0);
          revision++;
          index.refreshVisibleHostMetadataPreviews('B.md', 0);
        }
        return visit(saved);
      }, ...args);
    if (mode === 'in-flight') unsubscribe = index.subscribe(/** Reenter at the real promotion notification. */ () => {
      if (!inflight && index.hasSourceBackedStartup() && !index.isFullSnapshotHydrated()
        && index.snapshotHydrationDiagnostics.phase === 'promote') {
        inflight = index.initializeOnDemandBaseline();
      }
    });
    await index.restorePersistedSnapshot(['A.md'], {deferEagerVocabulary:true, deferEagerUrlRestore:true});
    ok((await deadline(index.waitForSnapshotHydration(), 'Complete read-only promotion')).restored, 'Full snapshot restored');
    await deadline(reached.promise, 'Held restart verification');
    ok(index.getIndexDiagnostics().some(row => row.reason === 'startup-host-wave-cached-presentation'), 'Resolver fallback observed');
    const original = index.state, evidence = structuredClone([...original.evidence.declarations()]), signatures = [...index.semanticFingerprints];
    equal(signatures.length, 3, 'Every Markdown owner has its original signature');
    ok(index.isFullSnapshotHydrated() && !source.hasSemanticDependencies() && original.pages.get('A.md')?.neighbours.has(url),
      'The complete graph is readable before independent source verification');
    if (mode === 'foreground') {
      release = index.acquireSemanticDemand('C.md');
      await deadline(Promise.all([...index.onDemandTasks.values()]), 'Late center preview');
      ok(index.getNeighborhood('C.md'), 'Navigation remains available during source verification');
    } else if (mode === 'in-flight') {
      ok(inflight, 'The promotion callback requested the local baseline');
      ok(!await deadline(inflight, 'Preempted local baseline'), 'The older baseline retires');
    } else await deadline(index.initializeOnDemandBaseline(), 'Late explicit baseline request');
    ok(index.isFullSnapshotHydrated() && index.state === original, 'Late local demand cannot replace the complete hydrated graph');
    ok(index.state.pages.get('A.md')?.neighbours.has(url), 'The unrelated saved URL remains connected');
    equal([...index.state.evidence.declarations()], evidence, 'All hydrated evidence survives the local request');
    equal([...index.semanticFingerprints], signatures, 'The pending repair retains all applied fingerprints');
    ok(!index.isSemanticWriteReady('A.md', 'B.md'), 'Preserved read-only coverage grants no write authority');
    held.resolve();
    const repair = await deadline(index.reconcileRestoredSnapshot(), 'Restart owner finishes');
    ok(repair.reconciled && index.hasCurrentFullSemanticGraph(), 'The hydrated graph becomes current');
    const text = 'Parent:: [[B]]';
    revision++;
    f.texts.set(edited.path, text);
    edited.stat.mtime++;
    edited.stat.size = text.length;
    host.resolvedLinks[edited.path] = {'B.md':1};
    vault.trigger('modify', edited);
    host.trigger('changed', edited);
    host.trigger('resolve', edited);
    host.trigger('resolved');
    ok(await deadline(index.refreshVisibleMarkdownPath(edited.path), 'Visible edit'), 'The later ontology edit commits');
    ok(await deadline(source.flush(), 'Source closure after edit'), 'The updated note is current');
    index.acknowledgeHostPresentation();
    equal(index.indexedMarkdownFileCount(), 3, 'All Markdown owners remain counted after the later edit');
    const parent = index.state.pages.get('C.md')?.neighbours.get('B.md');
    ok(index.hasCurrentFullSemanticGraph() && index.state.pages.get('A.md')?.neighbours.has(url)
      && parent?.isParent && parent.parentType === 1, 'The edit gains a defined parent and preserves the full graph');
    return true;
  } finally { held.resolve(); unsubscribe?.(); release?.(); index?.destroy(); f.close(); }
}

for (const mode of ['direct', 'foreground', 'in-flight']) test('late local baseline preserves Eager hydration through a host wave (' + mode + ')',
  /** Use separate browser profiles so each request starts from its own durable graph. */ async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    assert(await browser.evaluate(`(${lateEagerBaseline})(${JSON.stringify(mode)}, ${JSON.stringify(eagerRestartSettings('A.md'))})`));
  } finally { await browser.cleanup(); }
});

/** Numeric cached counts require all saved adjacent targets; a first-hop neighbor remains partial. */
test('finite trusted warm preview labels complete saved gates cached and leaves truncated neighbor gates partial', async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(initialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,{f,settings}=await startupSeed('foreground-finite-cached');let index,unblock;
      try {
        let entered;const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
        const iterate=index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);index.indexedDb.iterateSnapshotPages=async(...args)=>{entered();await hold;return iterate(...args)};
        const restored=await index.restorePersistedSnapshot(['A.md']);ok(restored.restored&&restored.partial,'Finite preview precedes broad page decode');await deadline(reached,'held full pages');
        const center=index.get('A.md'),gates=index.gateStats(center);equal(gates.top.visibleCount,1,'Complete cached center parent count');equal(gates.bottom.visibleCount,1,'Complete cached center body URL count');equal(gates.bottom.coverage,'cached','Complete finite center explicitly cached');equal(gates.bottom.complete,false,'No current/global count authority');
        const url=index.get('https://example.com/startup-evidence');ok(url,'Direct URL rendered');ok(index.preparedPageInfo.get(url)?.completeRelations===false,'URL origin outside first hop leaves neighbor incomplete');equal(index.gateStats(url).top.complete,false,'No total from partial neighbor');ok(index.gateStats(url).top.coverage!=='cached','Truncated neighbor is not mislabeled a cached total');ok(!index.isSemanticWriteReady('A.md','B.md'),'Finite cache never permits edits');return true;
      }finally{unblock?.();index?.destroy();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

for(const change of ['mtime','same-mtime-size','membership','policy']) {
  test('trusted warm host-wave retention rejects an intervening '+change+' mutation', async()=>{
    const browser=await chromiumHarness(bundle);
    try{
      assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
      assert.equal(await browser.evaluate(`(async()=>{
        const M=sourceModules,{f,settings}=await startupSeed('foreground-wave-fence-${change}');let index;
        try{
          index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};index.startPersistedSourceInventory=async()=>false;
          const pages=index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);let changed=false;
          index.indexedDb.iterateSnapshotPages=async(meta,visit,...args)=>pages(meta,saved=>{if(!changed){changed=true;
            if('${change}'==='mtime')f.files.get('C.md').stat.mtime++;
            if('${change}'==='same-mtime-size')f.files.get('C.md').stat.size++;
            if('${change}'==='membership')f.add('New.md','');
            if('${change}'==='policy')settings.inverseInfer=true;
            index.refreshVisibleHostMetadataPreviews('C.md',0);
          }return visit(saved)},...args);
          await index.restorePersistedSnapshot(['A.md']);ok(!(await index.waitForSnapshotHydration()).restored,'Changed captured generation is rejected');ok(!index.isFullSnapshotHydrated(),'No complete cache promotion');ok(!index.isSemanticWriteReady('A.md','B.md'),'No stale authority');ok(!index.getIndexDiagnostics().some(x=>x.reason==='startup-host-wave-cached-presentation'),'Physical/policy change is not a harmless resolver wave');return true;
        }finally{index?.destroy();f.close()}
      })()`),true);
    }finally{await browser.cleanup()}
  });
}

/** Keep one unchanged visible demand across saved-preview restore and delayed source authority. */
for(const policy of [false,true])for(const order of ['before','after'])test('stationary offline-changed center receives current host relations before source authority ('+order+', policy '+policy+')',async()=>{
 const browser=await chromiumHarness(bundle);
 try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('stationary-offline-'+${JSON.stringify(order)});let index,release,unblock;
   try{
    if(${JSON.stringify(policy)})settings.hierarchy={...settings.hierarchy,rightFriends:['New challenger']};
    f.metadata.get('A.md').frontmatter.Parent='[[C]]';f.files.get('A.md').stat.mtime++;
    const gate=new Promise(resolve=>unblock=resolve);
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);
    index.sourceAcquisition.reconcile=async(...args)=>{await gate;return reconcile(...args)};
    if(${JSON.stringify(order)}==='before')release=index.acquireSemanticDemand('A.md');
    const restoring=index.restorePersistedSnapshot(['A.md']);
    if(${JSON.stringify(order)}==='after')release=index.acquireSemanticDemand('A.md');
    const restored=await deadline(restoring,'saved preview');ok(restored.restored,'Saved preview actually publishes');
    await deadline((async()=>{while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()]);})(),'stationary local task drain');
    const parents=index.getNeighborhood('A.md')?.parents.map(n=>n.page.path);
    equal(parents,['C.md'],'Stationary center has current host parent without navigation or background source closure');
    ok(!index.isSemanticWriteReady('A.md','C.md'),'Host preview grants no pair write authority');
    unblock();await deadline(index.adoptStartupSources(),'eventual current source closure');
    await deadline(index.ensureSemanticScope('A.md'),'eventual stationary scope');
    equal(index.getNeighborhood('A.md').parents.map(n=>n.page.path),['C.md'],'Eventual canonical stationary center remains current');return true;
   }finally{unblock?.();release?.();index?.destroy();f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});


test('center watchdog repaints a canonical stationary view without semantic/source/snapshot work and keeps its receipt',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('center-watchdog-current');let index,release;
   try{
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    release=index.acquireSemanticDemand('A.md');ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Actual warm restore');await index.waitForSnapshotHydration();await index.adoptStartupSources();await index.ensureSemanticScope('A.md');
    ok(index.hasCurrentCanonicalCenter('A.md'),'Current complete center proof');const before=index.getSemanticRevision();let acquisitions=0,reads=0,snapshots=0,presentations=0;
    const acquire=index.sourceAcquisition.acquire.bind(index.sourceAcquisition);index.sourceAcquisition.acquire=(...args)=>{acquisitions++;return acquire(...args)};
    const read=f.app.vault.read.bind(f.app.vault);f.app.vault.read=(...args)=>{reads++;return read(...args)};
    const write=index.indexedDb.writeSnapshot.bind(index.indexedDb);index.indexedDb.writeSnapshot=(...args)=>{snapshots++;return write(...args)};
    const stop=index.subscribePresentation(()=>presentations++);
    ok(await index.recheckVisibleCenter('A.md',[0,0,0,0,0],'initial',()=>true),'Watchdog reads current canonical coverage');stop();
    equal([acquisitions,reads,snapshots,index.getSemanticRevision()-before],[0,0,0,0],'Repaint is presentation-only');equal(presentations,1,'Exactly one corrective notification');
    const receipt=index.getIndexDiagnostics().find(item=>item.reason==='center-watchdog:repainted');ok(receipt,'Repair is shareable');equal(receipt.centerCheck.before[0],1,'Available Parent count');equal(receipt.centerCheck.presented[0],0,'Stale rendered Parent count');equal(receipt.centerCheck.coverageAfter,'canonical','Coverage is explicit');
    for(let i=0;i<40;i++)index.noteBuildDecision('per-file-patch','fixture',i);
    equal(index.getIndexDiagnostics().length,20,'Diagnostic ring stays bounded');ok(index.getIndexDiagnostics().some(item=>item.reason==='center-watchdog:repainted'),'Background traffic cannot erase the latest useful receipt');await index.diagnosticWriteTask;
    ok((await f.cache.readIndexDiagnostics()).some(item=>item.reason==='center-watchdog:repainted'),'Receipt uses existing durable diagnostics');return true;
   }finally{release?.();index?.destroy();f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});

for (const baselineFirst of [false, true]) test('center watchdog refreshes late host relationships while global source authority is held'
  + (baselineFirst ? ' (structural graph published first)' : ''), async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('center-watchdog-pending-${baselineFirst}');let index,release,unblock;
   try{
    settings.hierarchy={...settings.hierarchy,rightFriends:['Changed challenger policy']};
    const gate=new Promise(resolve=>unblock=resolve);index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{await gate;return reconcile(...args)};
    if (${baselineFirst}) {
      // The local graph can finish before a changed ontology's source inventory opens.
      // The saved one-hop preview only contains B. It must not evict physical target C.
      const start=index.startPersistedSourceInventory.bind(index);
      index.startPersistedSourceInventory=async()=>{
        await deadline((async()=>{while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()])})(),'foreground publication');
        ok(index.hasLocalBaseline() && index.state.pages.get('C.md')?.file === f.files.get('C.md'),'Current physical target before restore');
        return start();
      };
    }
    release=index.acquireSemanticDemand('A.md');ok((await deadline(index.restorePersistedSnapshot(['A.md']),'preview')).restored,'Startup preview');
    if (${baselineFirst}) ok(index.state.pages.get('C.md')?.file === f.files.get('C.md'),'Keep physical target through competing snapshot preview');
    // Restored native parents can precede the independent finite cached-body preview. Establish
    // that real owner before capturing counts, so this test changes only the Parent endpoint.
    await deadline(index.publishHostMetadataPreview('A.md'),'initial finite host/body cover');
    await deadline((async()=>{while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()])})(),'initial center');
    const visible=index.getNeighborhood('A.md'),presented=[visible.parents.length,visible.children.length,visible.leftFriends.length,visible.rightFriends.length,visible.siblings.length];
    equal(visible.parents.map(node=>node.page.path),['B.md'],'Initial stationary view');
    equal(visible.children.map(node=>node.page.path),['https://example.com/startup-evidence'],'Initial cached-body URL is already visible');
    // Model a late host cache observation whose normal foreground notification was missed.
    f.metadata.get('A.md').frontmatter.Parent='[[C]]';f.app.metadataCache.resolvedLinks['A.md']={'C.md':1};f.files.get('A.md').stat.mtime++;
    let builds=0;index.rebuild=async()=>{builds++;throw Error('Watchdog requested a full build')};
    const complete=await deadline(index.recheckVisibleCenter('A.md',presented,'initial',()=>true),'bounded local watchdog');
    equal(complete,false,'Local paint is not global authority');equal(builds,0,'No full build');equal(index.getNeighborhood('A.md').parents.map(node=>node.page.path),['C.md'],'Same center updates from current host metadata without navigation');
    ok(!index.isSemanticWriteReady('A.md','C.md'),'Watchdog does not weaken write proof');const receipt=index.getIndexDiagnostics().filter(item=>item.centerCheck).at(-1);equal(receipt.centerCheck.sourceReadyBefore,false,'Held source closure recorded');ok(receipt.centerCheck.coverageAfter!=='canonical','Local repair is not represented as complete');
    // Replacing one Parent with another keeps role counts unchanged. The finite body cover now
    // also retains the existing body URL rather than dropping it to manufacture a count repair.
    equal(receipt.centerCheck.before,receipt.centerCheck.after,'Same-role replacement preserves every role count');equal(receipt.centerCheck.outcome,'pending','Unchanged counts retain honest pending global authority');
    unblock();await deadline(index.waitForSnapshotHydration(),'hydration');await deadline(index.adoptStartupSources(),'source closure');await deadline(index.ensureSemanticScope('A.md'),'canonical center');ok(await index.recheckVisibleCenter('A.md',presented,'source-ready',()=>true),'Single readiness follow-up');equal(index.getNeighborhood('A.md').parents.map(node=>node.page.path),['C.md'],'Canonical result preserved');return true;
   }finally{unblock?.();release?.();index?.destroy();f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});

for(const cancellation of ['navigation','same-stat-source-revision','file-replacement'])test('center watchdog rejects stale repair completion after '+cancellation,async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('center-watchdog-fence-${cancellation}');let index,release,unblock,finish;
   try{
    let source=0,owns=true,entered;settings.hierarchy={...settings.hierarchy,rightFriends:['Changed challenger policy']};
    const sourceGate=new Promise(resolve=>unblock=resolve);index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>source},f.app);index.scheduleOrphanCleanup=()=>{};
    const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{await sourceGate;return reconcile(...args)};
    release=index.acquireSemanticDemand('A.md');await index.restorePersistedSnapshot(['A.md']);while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()]);
    const reached=new Promise(resolve=>entered=resolve),gate=new Promise(resolve=>finish=resolve),preview=index.publishHostMetadataPreview.bind(index);
    index.publishHostMetadataPreview=async(...args)=>{await preview(...args);entered();await gate};
    const task=index.recheckVisibleCenter('A.md',[0,0,0,0,0],'initial',()=>owns);await deadline(reached,'held preview');
    if('${cancellation}'==='navigation')owns=false;
    if('${cancellation}'==='same-stat-source-revision')source++;
    if('${cancellation}'==='file-replacement')f.files.set('A.md',Object.assign(Object.create(Object.getPrototypeOf(f.files.get('A.md'))),f.files.get('A.md')));
    let notifications=0;const stop=index.subscribePresentation(()=>notifications++);finish();await deadline(task,'retired repair');stop();
    equal(notifications,0,'Retired continuation does not repaint or acquire its next scope');equal(index.getIndexDiagnostics().filter(row=>row.centerCheck).at(-1).centerCheck.outcome,'cancelled','Exact stale lifetime is diagnosed');return true;
   }finally{finish?.();unblock?.();release?.();index?.destroy();f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});

test('a known body-free bootstrap publication does not consume the warm-cache retry',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const {f,settings}=await startupSeed('warm-bootstrap-publication');let index,releaseSources;
   try{
    const gate=new Promise(resolve=>releaseSources=resolve);
    index=new sourceModules.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{await gate;return reconcile(...args)};
    const pages=index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);let baseline=false;
    index.indexedDb.iterateSnapshotPages=async(...args)=>{if(!baseline){baseline=true;ok(await index.initializeOnDemandBaseline(['A.md']),'Actual body-free bootstrap publishes during first page admission');}return pages(...args)};
    ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Warm preview publishes');
    ok((await deadline(index.waitForSnapshotHydration(),'warm hydration after bootstrap')).restored,'Complete cached graph survives bootstrap');
    equal(index.getSnapshotHydrationDiagnostics().attempts,1,'A body-free bootstrap must not spend the retry reserved for actual changed input');
    equal(index.getNeighborhood('A.md').parents.map(n=>n.page.path),['B.md'],'Cached parent remains current');
    equal(index.getNeighborhood('A.md').children.map(n=>n.page.path),['https://example.com/startup-evidence'],'Body-only cached incidence survives');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No whole graph compilation');return true;
   }finally{releaseSources?.();index?.destroy();f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});

test('warm graph hydration and stationary incidence do not wait for unfinished native link resolution',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const {f,settings}=await startupSeed('warm-native-resolver-pending');let index,release,clean=false;
   try{
    f.app.metadataCache.resolvedLinks={};f.app.metadataCache.unresolvedLinks={};f.app.metadataCache.isCacheClean=()=>clean;
    index=new sourceModules.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    release=index.acquireSemanticDemand('A.md');
    ok((await deadline(index.restorePersistedSnapshot(['A.md']),'warm preview with pending native resolver')).restored,'Cached first paint remains available');
    const result=await deadline(index.waitForSnapshotHydration(),'full cached hydration without native resolver completion');
    ok(result.restored,'The actual complete cached graph hydrates independently');
    ok(!index.sourceAcquisition.hasSemanticDependencies(),'Native resolution still does not grant global source authority');
    equal(index.getNeighborhood('A.md').parents.map(n=>n.page.path),['B.md'],'Stationary cached parent remains visible');
    equal(index.getNeighborhood('A.md').children.map(n=>n.page.path),['https://example.com/startup-evidence'],'Stationary cached body-only connection remains visible');
    equal(f.reads,[],'No vault body reads');equal(f.parses,[],'No parsing');equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No full compilation');
    clean=true;f.app.metadataCache.resolvedLinks['A.md']={'B.md':1};f.app.metadataCache.trigger('resolved');
    ok(await deadline(index.sourceAcquisition.flush(),'eventual native source closure'),'Native completion closes the existing owner');return true;
   }finally{clean=true;f.app.metadataCache.trigger('resolved');release?.();index?.destroy();f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});

for(const bodyParent of [false,true])test('stationary cached incidence survives a later source recovery node-only publication (body parent '+bodyParent+')',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('stationary-node-only-handoff-${bodyParent}','active',${bodyParent ? "{body:'Parent:: [[B]]',frontmatter:{}}" : '{}'});let index,release,stop,unblockBaseline,unblockSources,restoring;
   const build=M.GraphBuilder.prototype.buildStructuralNodeBaseline;
   try{
    const db=await f.cache.open();await edit(db,['snapshotChunks'],tx=>tx.objectStore('snapshotChunks').clear());
    let baselineEntered=false;const baselineGate=new Promise(r=>unblockBaseline=r),sourceGate=new Promise(r=>unblockSources=r);
    M.GraphBuilder.prototype.buildStructuralNodeBaseline=async function(...args){baselineEntered=true;await baselineGate;return build.apply(this,args)};
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{await sourceGate;return reconcile(...args)};
    restoring=index.restorePersistedSnapshot(['A.md']);
    await deadline((async()=>{while(!baselineEntered)await new Promise(r=>setTimeout(r,0))})(),'real source fallback admission');
    release=index.acquireSemanticDemand('A.md');
    await deadline((async()=>{while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()])})(),'foreground cached center');
    equal(index.getNeighborhood('A.md').parents.map(n=>n.page.path),['B.md'],'Foreground parent is visible before replacement');
    const expectedChildren=${bodyParent ? '[]' : "['https://example.com/startup-evidence']"};
    equal(index.getNeighborhood('A.md').children.map(n=>n.page.path),expectedChildren,'Body-only incidence is visible before replacement');
    const counts=index.getSourceAcquisitionCounters(), observed=[];
    stop=index.subscribePresentation(()=>observed.push(index.getNeighborhood('A.md')?.[${bodyParent ? "'parents'" : "'children'"}].some(n=>n.page.path===${bodyParent ? "'B.md'" : "'https://example.com/startup-evidence'"})??false));
    unblockBaseline();
    await deadline((async()=>{while(!index.getIndexDiagnostics().some(r=>r.reason==='source-backed-physical-baseline'))await new Promise(r=>setTimeout(r,0))})(),'physical baseline publication');
    ok(!index.sourceAcquisition.hasSemanticDependencies(),'Whole-vault source authority remains held');
    equal(index.getNeighborhood('A.md').parents.map(n=>n.page.path),['B.md'],'Stationary parent survives node-only handoff');
    equal(index.getNeighborhood('A.md').children.map(n=>n.page.path),expectedChildren,'Stationary body-only incidence survives node-only handoff');
    ok(observed.every(Boolean),'No published transient removes the cached body relationship');
    await deadline(index.recheckVisibleCenter('A.md',[1,1,0,0,0],'initial',()=>true),'stationary watchdog');
    equal(index.getNeighborhood('A.md').children.map(n=>n.page.path),expectedChildren,'Watchdog preserves the existing cached body relationship');
    equal(index.getNeighborhood('A.md').parents.map(n=>n.page.path),['B.md'],'Watchdog preserves the cached parent ontology');
    equal(index.getSourceAcquisitionCounters().vaultReads,counts.vaultReads,'Handoff does not reread unchanged bodies');
    ok(!index.isSemanticWriteReady('A.md','B.md'),'Local continuity does not claim global pair authority');return true;
   }finally{stop?.();unblockBaseline?.();unblockSources?.();release?.();index?.destroy();await restoring?.catch(()=>{});M.GraphBuilder.prototype.buildStructuralNodeBaseline=build;f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});

test('stationary startup watchdog retains finite center reads across a late real local baseline',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('late-local-watchdog');let index,release,stop,first,second,source;
   const build=M.GraphBuilder.prototype.buildStructuralBaseline;
   try{
    settings.hierarchy={...settings.hierarchy,rightFriends:['Changed challenger policy']};
    f.metadata.get('A.md').frontmatter.Large='x'.repeat(20000);f.files.get('A.md').stat.mtime++;
    const firstGate=new Promise(r=>first=r),secondGate=new Promise(r=>second=r),sourceGate=new Promise(r=>source=r);let baselines=0;
    M.GraphBuilder.prototype.buildStructuralBaseline=async function(...args){const ordinal=++baselines;await(ordinal===1?firstGate:secondGate);return build.apply(this,args)};
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);index.sourceAcquisition.reconcile=async(...args)=>{await sourceGate;return reconcile(...args)};
    let requests=0;const request=index.ensureOnDemandCenter.bind(index);index.ensureOnDemandCenter=(...args)=>{requests++;return request(...args)};
    await index.primePhysicalSearchCatalog();release=index.acquireSemanticDemand('A.md');await deadline((async()=>{while(!baselines)await new Promise(r=>setTimeout(r,0))})(),'first baseline');
    const timers=new Map();let serial=0,initialFinished=false;
    stop=M.startCenterWatchdog({schedule:run=>{const id=++serial;timers.set(id,run);return()=>timers.delete(id)},localReady:()=>index.hasLocalBaseline(),sourceReady:()=>index.isCenterRecoverySourceReady(),subscribe:fn=>index.subscribePresentation(fn),check:async(trigger,current)=>{const complete=await index.recheckVisibleCenter('A.md',[0,0,0,0,0],trigger,current);if(trigger==='initial')initialFinished=true;return complete}});
    const fire=()=>{const [id,run]=timers.entries().next().value;timers.delete(id);run()};fire();
    await index.publishHostMetadataPreview('A.md');equal(index.getNeighborhood('A.md')?.parents.length??0,1,'Finite center cover already exposes the Parent independently of the held baseline');
    await deadline((async()=>{while(requests<2)await new Promise(r=>setTimeout(r,0))})(),'watchdog joined original center owner');
    const restoring=index.restorePersistedSnapshot(['A.md']);first();
    await deadline((async()=>{while(!initialFinished||baselines<2)await new Promise(r=>setTimeout(r,0))})(),'pending first check and replacement baseline').catch(error=>{throw Error(error.message+' '+JSON.stringify({baselines,initialFinished,timers:timers.size,baselineReady:index.hasLocalBaseline(),arbitration:Boolean(index.eagerPreviewArbitration),tasks:index.onDemandTasks.size,source:index.isCenterRecoverySourceReady(),decisions:index.getIndexDiagnostics(),phase:index.getSnapshotHydrationDiagnostics()}))});
    equal(index.getIndexDiagnostics().filter(row=>row.centerCheck).at(-1).centerCheck.outcome,'repainted','Stale presented counts repaint from the independent finite cover');
    equal(timers.size,0,'No polling while local baseline is held');ok(!index.hasLocalBaseline(),'Replacement local baseline remains held');
    second();await deadline((async()=>{while(!index.hasLocalBaseline()||!timers.size)await new Promise(r=>setTimeout(r,0))})(),'local readiness notification');
    ok(!index.isCenterRecoverySourceReady(),'Global source inventory remains held');fire();
    await deadline((async()=>{while(!index.getIndexDiagnostics().some(row=>row.centerCheck?.trigger==='local-ready'&&row.centerCheck.outcome!=='checking'))await new Promise(r=>setTimeout(r,0))})(),'local milestone repair');
    equal(index.getNeighborhood('A.md').parents.map(node=>node.page.path),['B.md'],'Stationary center has complete direct host Parent without navigation');
    const receipt=index.getIndexDiagnostics().filter(row=>row.centerCheck?.trigger==='local-ready').at(-1);equal(receipt.centerCheck.sourceReadyAfter,false,'Local repair does not claim global source readiness');equal(timers.size,0,'No timer loop after local work');
    stop();source();await deadline(restoring,'release held source inventory');return true;
   }finally{first?.();second?.();source?.();stop?.();release?.();index?.destroy();M.GraphBuilder.prototype.buildStructuralBaseline=build;f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});

/** A materialized incoming declaration can change an inferred role while global source proof
 * is pending. A real foreground surface must recover that role before a blocked global owner. */
for (const phase of ['source-recovery', 'background-build']) test('visible incoming ontology precedes ' + phase, async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    assert.equal(await browser.evaluate(`(async () => {
      const M = sourceModules, recovery = ${phase === 'source-recovery'};
      const {f, settings} = await startupSeed('visible-role-${phase}', 'active', {
        incomingBody: 'Parent:: [[A]]', backgroundNotes: 10,
      });
      const proto = M.GraphBuilder.prototype, structural = proto.buildStructuralBaseline, build = proto.build;
      let index, releaseCenter, releaseView, resume, resumeSource, restore, building, unsubscribe, observeEdit;
      const held = new Promise(done => resume = done), sourceGate = new Promise(done => resumeSource = done);
      try {
        index = new M.GraphIndex({app: f.app, settings, getIndexSourceRevision: () => 0}, f.app);
        index.scheduleOrphanCleanup = () => {};
        const source = index.sourceAcquisition, reconcile = source.reconcile.bind(source);
        source.reconcile = async (...args) => { await sourceGate; return reconcile(...args); };
        const waitFor = async predicate => { while (!predicate() && !index.diagnosticsClosed) await new Promise(done => setTimeout(done, 5)); };
        if (recovery) {
          const db = await f.cache.open();
          await edit(db, ['snapshotChunks'], tx => tx.objectStore('snapshotChunks').clear());
          restore = index.restorePersistedSnapshot(['B.md']);
          await deadline(waitFor(() => index.hasSourceBackedStartup()), 'Physical fallback publication');
          proto.buildStructuralBaseline = async function (...args) { await held; return structural.apply(this, args); };
        } else {
          await index.initializeOnDemandBaseline();
          proto.build = async function (...args) { await held; return build.apply(this, args); };
          building = index.rebuild();
          await deadline(waitFor(() => index.building), 'Actual background graph owner');
        }
        f.reads.length = 0;
        const requested = [], read = source.readRequestedBody.bind(source);
        source.readRequestedBody = (file, current) => { requested.push(file.path); return read(file, current); };
        releaseCenter = index.acquireSemanticDemand('A.md');
        await deadline(waitFor(() => index.get('A.md') && index.get('C.md')), 'Visible native endpoints');
        const show = () => index.acquirePresentationDemand([index.get('A.md'), index.get('C.md')], ['A.md']);
        const partial = [];
        unsubscribe = index.subscribePresentation(() => {
          const scope = index.onDemandHostScopes.get('A.md');
          if (scope?.pages.get('A.md')?.neighbours.get('C.md')?.isChild && !index.visibleRecoveryCertificates.has(scope)) {
            partial.push('uncertified body');
          }
        });
        releaseView = show();
        const hasRole = () => index.getNeighborhood('A.md')?.children.some(row => row.page.path === 'C.md');
        await deadline(waitFor(() => hasRole() && index.visibleRecoveryScope('A.md')), 'Incoming Parent field before global readiness');
        await deadline(Promise.all([...index.onDemandPreviewTasks.values()]), 'Finite visible read');
        ok(index.get('A.md').neighbours.get('C.md')?.isChild, 'Declared incoming role outranks inferred host link');
        ok(index.viewScopeCoverage('A.md').prepared && !index.viewScopeCoverage('A.md').complete, 'Usable local presentation only');
        ok(!index.isSemanticWriteReady('A.md', 'C.md') && !source.hasSemanticDependencies(), 'No write or global authority');
        equal(f.reads, [], 'Cached bodies only');
        equal([...new Set(requested)].sort(), ['A.md', 'C.md'], 'Only the requested surface owns body reads');
        const count = requested.length;
        releaseView();
        releaseView = show();
        await deadline(Promise.all([...index.onDemandPreviewTasks.values()]), 'Repeated presentation settles');
        equal(requested.length, count, 'Unchanged surface does not trigger re-acquisition');
        ok(hasRole(), 'Role survives unchanged presentation');
        equal(partial, [], 'Selected incoming body never escapes as an ordinary host preview');
        const gates = () => index.gateStats(index.get('C.md'));
        gates();
        await deadline(Promise.all([...index.onDemandGateTasks.values()]), 'Visible peer recount');
        equal(gates().top.visibleCount, 1, 'Peer retains the declared parent after an asynchronous recount');
        equal(f.reads, [], 'Gate projection needs no additional vault input');
        const lost = [];
        observeEdit = index.subscribePresentation(() => {
          const evidence = index.semanticEvidenceWithoutUrls('C.md', 'A.md').evidence.length;
          if (!hasRole() || !evidence) lost.push({role: hasRole(), evidence});
        });
        const owner = f.files.get(recovery ? 'C.md' : 'A.md');
        f.texts.set(owner.path, f.texts.get(owner.path) + '\\nOnly prose.');
        owner.stat.mtime++;
        f.app.vault.trigger('modify', owner);
        index.refreshVisibleHostMetadataPreviews(owner.path);
        await deadline((async () => {
          while (index.onDemandPreviewTasks.size) await Promise.all([...index.onDemandPreviewTasks.values()]);
        })(), 'Selected replacement finishes while global work is held');
        observeEdit();
        equal(lost, [], 'Prose-only save retains the visible role and evidence on every presentation');
        ok(index.visibleRecoveryScope('A.md') && hasRole(), 'Current bodies replace the pending predecessor');
        const previous = index.get('A.md');
        const contributor = f.files.get('C.md');
        contributor.stat.mtime++;
        ok(index.get('A.md') !== previous, 'A stale contributor certificate cannot reappear through local host read fallback');
        return true;
      } finally {
        observeEdit?.(); unsubscribe?.(); releaseView?.(); releaseCenter?.(); index?.destroy(); resume(); resumeSource();
        await Promise.allSettled([restore, building]);
        proto.buildStructuralBaseline = structural; proto.build = build; f.close();
      }
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** A current center's finite host/body cover must not join unrelated whole-vault compilation. */
for (const work of ['baseline','full-build','background-backlog']) for (const center of ['Ghost','Witness.md']) test(`${center} body ontology resolves during held global work (${work})`, async () => {
 const browser=await chromiumHarness(bundle);
 try {
  await browser.evaluate(contributorBrowserInitialize);await browser.evaluate(initialize);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('placeholder-before-baseline');
   const build=M.GraphBuilder.prototype.buildStructuralBaseline,fullBuild=M.GraphBuilder.prototype.build,patch=M.GraphBuilder.prototype.patchMarkdownFiles;
   let index,release,unlock,unlockSources,building;
   const held=new Promise(done=>unlock=done),sources=new Promise(done=>unlockSources=done);
   try {
    f.add('Witness.md','Child:: [[Ghost]]');f.app.metadataCache.unresolvedLinks={'Witness.md':{Ghost:1}};
    const center=${JSON.stringify(center)};
    const baselineReady=${work!=='baseline'};
    settings.showInferredNodes=false;settings.lastActivePath=center;
    if(!baselineReady)M.GraphBuilder.prototype.buildStructuralBaseline=async function(...args){await held;return build.apply(this,args)};
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);
    index.sourceAcquisition.reconcile=async(...args)=>{await sources;return reconcile(...args)};
    await index.primePhysicalSearchCatalog();
    if(baselineReady){
     await index.initializeOnDemandBaseline();
     if(${JSON.stringify(work)}==='background-backlog'){
      M.GraphBuilder.prototype.patchMarkdownFiles=async function(...args){await held;return patch.apply(this,args)};
      building=index.patchMarkdownPaths(['A.md'],{priority:M.INDEX_WORK_PRIORITY.background});
     } else {
      M.GraphBuilder.prototype.build=async function(...args){await held;return fullBuild.apply(this,args)};
      building=index.rebuild();
     }
     await deadline((async()=>{while(!index.building)await new Promise(done=>setTimeout(done,0))})(),'actual background owner admission');
    }
    f.reads.length=0;
    release=index.acquireSemanticDemand(center);
    await deadline((async()=>{while(!index.getNeighborhood(center)?.[center==='Ghost'?'parents':'children'].some(row=>row.page.path===(center==='Ghost'?'Witness.md':'Ghost'))){if(index.diagnosticsClosed)return;await new Promise(done=>setTimeout(done,10))}})(),'current-view ontology before unrelated global work');
    equal(index.hasLocalBaseline(),baselineReady,'Foreground completion must not release held global work');
    ok(!index.isSemanticWriteReady('Ghost','Witness.md'),'Readonly cover grants no write authority');
    equal(f.reads,['Witness.md'],'Only the actual placeholder contributor is acquired');
    ok(!f.files.has('Ghost')&&!f.files.has('Ghost.md'),'Placeholder navigation creates no file');
    return true;
   } finally {release?.();index?.destroy();unlock?.();unlockSources?.();await building?.catch(()=>{});M.GraphBuilder.prototype.buildStructuralBaseline=build;M.GraphBuilder.prototype.build=fullBuild;M.GraphBuilder.prototype.patchMarkdownFiles=patch;f.close();}
  })()`),true);
 } finally {await browser.cleanup();}
});

for (const surface of ["frontmatter", "body", "cached-body", "body-resolve"]) {
  test(`stationary dense ${surface} center becomes readable before a held whole-vault baseline`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(initialize), true);
      assert.equal(await browser.evaluate(`(async () => {
        const M = sourceModules, { f, settings } = await startupSeed('finite-center-before-baseline-${surface}');
        const build = M.GraphBuilder.prototype.buildStructuralBaseline;
        let index, releaseDemand, releaseBaseline, releaseSources, unsubscribe, releaseReplacement;
        let sourceRevision = 0;
        let baselineEntered = false, baselineReleased = false;
        const baselineGate = new Promise(resolve => { releaseBaseline = resolve; });
        const sourceGate = new Promise(resolve => { releaseSources = resolve; });
        try {
          const targets = Array.from({ length: 37 }, (_, ordinal) => 'Use case ' + String(ordinal + 1).padStart(2, '0'));
          const links = targets.map(path => '[[' + path + ']]');
          // The finite cover accepts this ordinary note. The frontmatter control exceeds only
          // the tiny first-paint budget; the body control has small ordinary frontmatter and
          // hides aggregate inferred edges so only actual body ontology can satisfy the check.
          const frontmatter = f.metadata.get('A.md').frontmatter;
          if (${JSON.stringify(surface)} === 'frontmatter') {
            frontmatter.Large = 'x'.repeat(20000);
            frontmatter.Child = links;
          }
          else f.texts.set('A.md', 'Child:: ' + links.join(' '));
          f.files.get('A.md').stat.mtime++;
          if (${JSON.stringify(surface)} === 'cached-body') {
            ok(await f.cache.putBody('A.md', f.files.get('A.md').stat.mtime, M.parseBodyMetadata(f.texts.get('A.md'))), 'Current parsed body is genuinely persisted');
          }
          f.app.metadataCache.unresolvedLinks = { 'A.md': Object.fromEntries(targets.map(path => [path, 1])) };
          settings.indexingThrottle = 'responsive';
          settings.renderSiblings = false;
          settings.showFolderNodes = false;
          settings.showInferredNodes = false;
          f.reads.length = 0;
          f.parses.length = 0;

          // Hold the actual producer before it can prepare or publish any all-vault state.
          // Neither the body/cache/source owners nor the canonical compiler are substituted.
          M.GraphBuilder.prototype.buildStructuralBaseline = async function (...args) {
            baselineEntered = true;
            await baselineGate;
            return build.apply(this, args);
          };
          index = new M.GraphIndex({ app: f.app, settings, getIndexSourceRevision: () => sourceRevision }, f.app);
          index.scheduleOrphanCleanup = () => {};
          const reconcile = index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);
          index.sourceAcquisition.reconcile = async (...args) => { await sourceGate; return reconcile(...args); };
          await index.primePhysicalSearchCatalog();
          let available;
          const readable = new Promise(resolve => { available = resolve; });
          const observe = () => {
            const children = index.getNeighborhood('A.md')?.children.map(node => node.page.path) ?? [];
            if (targets.every(path => children.includes(path))) available();
          };
          unsubscribe = index.subscribePresentation(observe);
          releaseDemand = index.acquireSemanticDemand('A.md');
          await deadline((async () => {
            while (!baselineEntered) await new Promise(resolve => setTimeout(resolve, 0));
          })(), 'real all-vault baseline admission');
          observe();
          await deadline(readable, 'finite current-center ${surface} cover before all-vault baseline').catch(error => {
            throw new Error(error.message + ' ' + JSON.stringify({
              baselineReleased, localBaseline: index.hasLocalBaseline(), sourceReady: index.isCenterRecoverySourceReady(),
              reads: f.reads.length, children: index.getNeighborhood('A.md')?.children.length ?? 0,
            }));
          });
          equal(baselineReleased, false, 'No global baseline work was released');
          equal(index.hasLocalBaseline(), false, 'Finite readability does not pretend the global baseline completed');
          equal(index.isCenterRecoverySourceReady(), false, 'Global semantic source inventory remains held');
          equal(index.getNeighborhood('A.md').children.map(node => node.page.path).sort(), [...targets].sort(), 'All 37 unresolved children are readable while stationary');
          equal(index.isSemanticWriteReady('A.md', 'B.md'), false, 'Readonly finite cover grants no relationship write authority');
          ok(f.reads.every(path => path === 'A.md'), 'Foreground body acquisition is confined to the actual center');
          if (${JSON.stringify(surface)} === 'body') equal(f.reads, ['A.md'], 'Body-only children use the real bounded center acquisition once');
          if (${JSON.stringify(surface)} === 'cached-body') {
            equal(f.reads, [], 'Current warm parser input avoids native body reads');
            equal(index.getSourceAcquisitionCounters().parses, 0, 'Current warm parser input avoids parsing');
          }
          if (${JSON.stringify(surface)} === 'body-resolve') {
            const publish = index.publishOnDemandHostScope;
            let gate, entered;
            // Hold only the replacement producer. The real body/compiler/read selection stays active.
            index.publishOnDemandHostScope = async function (...args) {
              entered(); await gate; return publish.apply(this, args);
            };
            for (const change of ['resolve', 'same-stat-change', 'unknown-revision', 'native-stat-change', 'native-identity-change']) {
              const predecessor = index.onDemandHostScopes.get('A.md');
              const admission = new Promise(resolve => { entered = resolve; });
              gate = new Promise(resolve => { releaseReplacement = resolve; });
              const previous = sourceRevision;
              if (change === 'same-stat-change') sourceRevision++;
              if (change === 'unknown-revision') sourceRevision += 2;
              index.refreshVisibleHostMetadataPreviews('A.md', previous);
              await deadline(admission, change + ' replacement admission');
              const children = index.getNeighborhood('A.md')?.children.map(node => node.page.path) ?? [];
              if (change !== 'same-stat-change' && change !== 'unknown-revision') equal(children.sort(), [...targets].sort(), 'Identity-only startup resolve must not erase the visible body cover before replacement');
              else ok(children.length !== targets.length, 'A known same-stat source change retires the old read proof immediately');
              equal(index.isSemanticWriteReady('A.md', 'B.md'), false, 'Read continuity never grants writes');
              if (change === 'native-stat-change') {
                f.files.get('A.md').stat.mtime++;
                ok((index.getNeighborhood('A.md')?.children.length ?? 0) !== targets.length, 'An unnotified native revision cannot borrow the rejected predecessor as its own neighbor');
              }
              if (change === 'native-identity-change') {
                const original = f.files.get('A.md');
                const replacement = Object.assign(Object.create(Object.getPrototypeOf(original)), original, {stat: {...original.stat}});
                f.files.set('A.md', replacement);
                ok((index.getNeighborhood('A.md')?.children.length ?? 0) !== targets.length, 'A same-stat native replacement cannot retain the previous file incarnation');
              }
              releaseReplacement();
              await deadline((async () => {
                while (index.onDemandPreviewTasks.size || index.onDemandHostScopes.get('A.md') === predecessor)
                  await new Promise(resolve => setTimeout(resolve, 0));
              })(), change + ' certified replacement');
              equal(index.getNeighborhood('A.md').children.map(node => node.page.path).sort(), [...targets].sort(), 'The real successor replaces the predecessor');
            }
            index.publishOnDemandHostScope = publish;
            f.metadata.delete('A.md');
            index.refreshVisibleHostMetadataPreviews('A.md', sourceRevision);
            await deadline((async () => {while (index.onDemandPreviewTasks.size) await new Promise(resolve => setTimeout(resolve, 0));})(), 'unavailable metadata retires replacement');
            ok(!index.onDemandHostScopes.has('A.md'), 'A guarded replacement failure retires the obsolete read cover');
            ok((index.getNeighborhood('A.md')?.children.length ?? 0) !== targets.length, 'Unavailable input cannot preserve old relations indefinitely');
          }
          return true;
        } finally {
          unsubscribe?.();
          releaseReplacement?.();
          releaseDemand?.();
          index?.destroy();
          baselineReleased = true;
          releaseBaseline?.();
          releaseSources?.();
          M.GraphBuilder.prototype.buildStructuralBaseline = build;
          f.close();
        }
      })()`), true);
    } finally {
      await browser.cleanup();
    }
  });
}

/** Held native I/O closes the real parser/publication fences on release and changed observations. */
for (const interruption of ["navigation", "unload", "source-wave"]) {
  test(`finite center preview rejects a held body after ${interruption}`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(initialize), true);
      assert.equal(await browser.evaluate(`(async () => {
        const M = sourceModules, { f, settings } = await startupSeed('finite-held-body-${interruption}');
        const build = M.GraphBuilder.prototype.buildStructuralBaseline;
        const nativeRead = f.app.vault.cachedRead;
        let index, releaseDemand, releaseBody, releaseBaseline, entered, owner;
        const bodyGate = new Promise(resolve => { releaseBody = resolve; });
        const baselineGate = new Promise(resolve => { releaseBaseline = resolve; });
        const bodyEntered = new Promise(resolve => { entered = resolve; });
        let sourceRevision = 0, reads = 0;
        try {
          f.texts.set('A.md', 'Child:: [[Current body child]]');
          f.files.get('A.md').stat.mtime++;
          settings.showInferredNodes = false;
          settings.showFolderNodes = false;
          settings.renderSiblings = false;
          f.reads.length = 0;
          f.app.vault.cachedRead = async file => {
            const text = await nativeRead(file);
            if (file.path === 'A.md' && ++reads === 1) { entered(); await bodyGate; }
            return text;
          };
          M.GraphBuilder.prototype.buildStructuralBaseline = async function (...args) {
            await baselineGate;
            return build.apply(this, args);
          };
          index = new M.GraphIndex({ app: f.app, settings, getIndexSourceRevision: () => sourceRevision }, f.app);
          index.scheduleOrphanCleanup = () => {};
          await index.primePhysicalSearchCatalog();
          releaseDemand = index.acquireSemanticDemand('A.md');
          await deadline(bodyEntered, 'real requested native body read');
          owner = index.onDemandTasks.get('A.md');
          ok(owner, 'The existing finite demand owner retains the pending native read');
          if (${JSON.stringify(interruption)} !== 'source-wave') {
            if (${JSON.stringify(interruption)} === 'navigation') releaseDemand();
            else index.destroy();
            releaseBody();
            await deadline(owner, 'retired body owner');
            ok(!index.onDemandHostScopes.has('A.md'), 'Late native result cannot republish a retired center scope');
            equal(index.getSourceAcquisitionCounters().parses, 0, 'Cancelled native result is rejected before parsing');
          } else {
            // A changed source stamp retires the first read while the exact same demand stays
            // live. There is no navigation, source-ready signal or second demand to rescue it.
            sourceRevision++;
            releaseBody();
            await deadline((async () => {
              while (!index.getNeighborhood('A.md')?.children.some(node => node.page.path === 'Current body child')) {
                await new Promise(resolve => setTimeout(resolve, 0));
              }
            })(), 'same-demand readmission after changed source observation');
            equal(reads, 2, 'One genuinely changed observation admits one replacement native read');
            equal(index.getSourceAcquisitionCounters().parses, 1, 'Only the current native result reaches the canonical parser');
            equal(index.hasLocalBaseline(), false, 'Source-wave recovery is independent of held global baseline');
            equal(index.isCenterRecoverySourceReady(), false, 'Source-wave recovery grants no global source authority');
          }
          equal(index.isSemanticWriteReady('A.md', 'B.md'), false, 'Neither cancellation path grants semantic write authority');
          return true;
        } finally {
          releaseDemand?.();
          index?.destroy();
          releaseBody?.();
          releaseBaseline?.();
          M.GraphBuilder.prototype.buildStructuralBaseline = build;
          f.app.vault.cachedRead = nativeRead;
          f.close();
        }
      })()`), true);
    } finally {
      await browser.cleanup();
    }
  });
}

/** The actual host collector rejects its mixed map; its existing baseline owner must retain demand. */
test("local baseline retries a real host-link finality rejection without another demand or source-ready signal", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(initialize), true);
    assert.equal(await browser.evaluate(`(async () => {
      const M = sourceModules, { f, settings } = await startupSeed('baseline-host-finality-retry');
      const build = M.GraphBuilder.prototype.buildStructuralBaseline;
      const finalize = M.ObsidianHostLinkSourceCollector.prototype.finalize;
      let index, builds = 0, changed = false, rejected = false;
      try {
        index = new M.GraphIndex({ app: f.app, settings, getIndexSourceRevision: () => 0 }, f.app);
        index.scheduleOrphanCleanup = () => {};
        M.GraphBuilder.prototype.buildStructuralBaseline = async function (...args) {
          builds++;
          return build.apply(this, args);
        };
        M.ObsidianHostLinkSourceCollector.prototype.finalize = async function (...args) {
          const alter = this.startingSourcePath === null && !changed;
          if (alter) {
            changed = true;
            f.app.metadataCache.resolvedLinks['A.md']['B.md']++;
            index.refreshVisibleHostMetadataPreviews('C.md');
          }
          const result = await finalize.apply(this, args);
          if (alter) rejected = result === null;
          return result;
        };
        ok(await deadline(index.initializeOnDemandBaseline(['A.md']), 'same-owner baseline host-wave recovery'), 'Actual replacement baseline publishes');
        equal(rejected, true, 'The production collector rejected the first mixed host-link family');
        equal(builds, 2, 'One changed observation admits exactly one replacement private pass');
        equal(index.hasLocalBaseline(), true, 'Existing baseline readiness is eventually published');
        ok(index.getNeighborhood('A.md')?.children.some(node => node.page.path === 'B.md'), 'Current host relationships remain readable');
        equal(index.isCenterRecoverySourceReady(), false, 'Local baseline grants no global source authority');
        equal(f.reads, [], 'Baseline recovery reads no Markdown bodies');
        return true;
      } finally {
        index?.destroy();
        M.GraphBuilder.prototype.buildStructuralBaseline = build;
        M.ObsidianHostLinkSourceCollector.prototype.finalize = finalize;
        f.close();
      }
    })()`), true);
  } finally {
    await browser.cleanup();
  }
});

/** A policy token can retire a private baseline even when no ordinary builder advanced generation. */
test("semantic policy invalidation rejects a held real local baseline without a generation change", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(initialize), true);
    assert.equal(await browser.evaluate(`(async () => {
      const M = sourceModules, { f, settings } = await startupSeed('baseline-semantic-policy-fence');
      const build = M.GraphBuilder.prototype.buildStructuralBaseline;
      let index, releaseBuild, entered;
      const gate = new Promise(resolve => { releaseBuild = resolve; });
      const reached = new Promise(resolve => { entered = resolve; });
      try {
        index = new M.GraphIndex({ app: f.app, settings, getIndexSourceRevision: () => 0 }, f.app);
        index.scheduleOrphanCleanup = () => {};
        M.GraphBuilder.prototype.buildStructuralBaseline = async function (...args) {
          entered();
          await gate;
          return build.apply(this, args);
        };
        const baseline = index.initializeOnDemandBaseline(), state = index.state;
        await deadline(reached, 'real local baseline producer admission');
        const generation = index.generation;
        index.invalidateSemanticPolicy();
        equal(index.generation, generation, 'No ordinary active builder advances the generation');
        releaseBuild();
        equal(await deadline(baseline, 'policy-retired local baseline'), false, 'Old-policy baseline cannot publish');
        ok(index.state === state, 'Policy-retired producer leaves published graph identity unchanged');
        equal(index.hasLocalBaseline(), false, 'Retired baseline grants no current readiness');
        equal(index.isCenterRecoverySourceReady(), false, 'Retired baseline grants no source authority');
        return true;
      } finally {
        index?.destroy();
        releaseBuild?.();
        M.GraphBuilder.prototype.buildStructuralBaseline = build;
        f.close();
      }
    })()`), true);
  } finally {
    await browser.cleanup();
  }
});

/** Native host maps can close after a successful sparse cover while its canonical owner awaits P2. */
test("stationary plain-link host waves refresh finite cover before the same held baseline and retain unrelated observations", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(initialize), true);
    assert.equal(await browser.evaluate(`(async () => {
      const M = sourceModules, { f, settings } = await startupSeed('finite-host-map-wave');
      const build = M.GraphBuilder.prototype.buildStructuralBaseline;
      let index, releaseDemand, releaseBuild, entered;
      const gate = new Promise(resolve => { releaseBuild = resolve; });
      const reached = new Promise(resolve => { entered = resolve; });
      try {
        const children = Array.from({ length: 37 }, (_, ordinal) => 'Plain use case ' + ordinal);
        f.texts.set('A.md', children.map(path => '[[' + path + ']]').join(' '));
        f.metadata.get('A.md').frontmatter = { Parent: ['[[B]]', '[[C]]'] };
        f.files.get('A.md').stat.mtime++;
        f.add('D.md', '[[A]]');
        f.add('Unrelated.md', '');
        f.app.metadataCache.resolvedLinks = { 'A.md': { 'B.md': 1, 'C.md': 1 } };
        f.app.metadataCache.unresolvedLinks = {};
        settings.showFolderNodes = false;
        settings.renderSiblings = false;
        settings.showInferredNodes = true;
        f.reads.length = 0;
        M.GraphBuilder.prototype.buildStructuralBaseline = async function (...args) {
          entered();
          await gate;
          return build.apply(this, args);
        };
        index = new M.GraphIndex({ app: f.app, settings, getIndexSourceRevision: () => 0 }, f.app);
        index.scheduleOrphanCleanup = () => {};
        let previewActive = 0, previewMaximum = 0, previews = 0;
        const prepare = index.prepareOnDemandCenterPreview.bind(index);
        index.prepareOnDemandCenterPreview = async (...args) => {
          previews++;
          previewMaximum = Math.max(previewMaximum, ++previewActive);
          try { return await prepare(...args); } finally { previewActive--; }
        };
        const waitFor = async (predicate, label) => deadline((async () => {
          while (!predicate()) {
            if (index.diagnosticsClosed) return;
            await new Promise(resolve => setTimeout(resolve, 0));
          }
        })(), label);
        await index.primePhysicalSearchCatalog();
        releaseDemand = index.acquireSemanticDemand('A.md');
        await deadline(reached, 'real held all-vault baseline admission');
        equal(index.getNeighborhood('A.md').parents.length, 2, 'Initial native host projection succeeds sparsely');
        equal(index.getNeighborhood('A.md').children.length, 0, 'Plain wiki links require the actual host link facts');
        const canonicalOwner = index.onDemandTasks.get('A.md');

        // Feed the same actual host/source event owners as startup metadata acquisition. The
        // existing canonical task remains pending on its unchanged global baseline promise.
        f.app.metadataCache.unresolvedLinks['A.md'] = Object.fromEntries(children.map(path => [path, 1]));
        f.app.metadataCache.resolvedLinks['D.md'] = { 'A.md': 1 };
        for (const path of ['A.md', 'D.md']) {
          f.app.metadataCache.trigger('changed', f.files.get(path));
          index.refreshVisibleHostMetadataPreviews(path);
        }
        await waitFor(() => {
          const visible = index.getNeighborhood('A.md');
          return visible?.parents.length === 3 && visible.children.length === 37;
        }, 'stationary 3-parent 37-child finite host-wave recovery before global baseline');
        ok(index.onDemandTasks.get('A.md') === canonicalOwner, 'No replacement canonical request or navigation rescues the center');
        equal(index.hasLocalBaseline(), false, 'Global baseline remains held');
        equal(index.isCenterRecoverySourceReady(), false, 'No global source-ready signal rescues the center');

        const cover = index.get('A.md'), completedPreviews = previews;
        f.metadata.get('Unrelated.md').hostTags = ['#late/host-tag'];
        f.app.metadataCache.trigger('changed', f.files.get('Unrelated.md'));
        equal(index.refreshVisibleHostMetadataPreviews('Unrelated.md'), false, 'Unrelated loaded metadata has no center impact');
        ok(index.get('A.md') === cover, 'Unrelated host revision retains the current readonly cover');
        equal(index.getNeighborhood('A.md').children.length, 37, 'Unrelated startup waves cannot erase the usable center');
        equal(previews, completedPreviews, 'Unrelated observations schedule no extra P1 center compiler');

        delete f.app.metadataCache.unresolvedLinks['A.md'][children[0]];
        f.app.metadataCache.trigger('changed', f.files.get('A.md'));
        index.refreshVisibleHostMetadataPreviews('A.md');
        await waitFor(() => index.getNeighborhood('A.md')?.children.length === 36, 'current negative host observation');
        ok(!index.getNeighborhood('A.md').children.some(node => node.page.path === children[0]), 'Actual center removal replaces cached positive incidence');
        equal(previewMaximum, 1, 'Finite center work is coalesced across source/host observations');
        ok(f.reads.every(path => path === 'A.md'), 'Host waves acquire no unrelated note bodies');
        equal(index.isSemanticWriteReady('A.md', 'B.md'), false, 'Finite host recovery grants no semantic write authority');
        return true;
      } finally {
        releaseDemand?.();
        index?.destroy();
        releaseBuild?.();
        M.GraphBuilder.prototype.buildStructuralBaseline = build;
        f.close();
      }
    })()`), true);
  } finally {
    await browser.cleanup();
  }
});


test('optional settings retry exhaustion cannot reject a valid hydrated snapshot or admit source recovery',async()=>{
 const browser=await chromiumHarness(bundle);
 try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,{f,settings}=await startupSeed('foreground-optional-settings-pending');let index,release;
   try{
    index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
    const gate=new Promise(resolve=>release=resolve),reconcile=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);
    index.sourceAcquisition.reconcile=async(...args)=>{await gate;return reconcile(...args)};
    let recovery=0,retries=0,fail=false;const recover=index.restoreSourceBackedBaseline.bind(index),search=index.prepareSearchIndex.bind(index),evidence=index.indexedDb.iterateSnapshotEvidence.bind(index.indexedDb);
    index.restoreSourceBackedBaseline=(...args)=>{recovery++;return recover(...args)};
    index.prepareSearchIndex=(...args)=>{if(fail){retries++;return Promise.resolve(null)}return search(...args)};
    const original=settings.showFullTagName;
    index.indexedDb.iterateSnapshotEvidence=async(...args)=>{const result=await evidence(...args);settings.showFullTagName=!original;fail=true;return result};
    const restored=await deadline(index.restorePersistedSnapshot(['A.md']),'trusted preview');ok(restored.restored,'Navigation preview remains valid');
    const full=await deadline(index.waitForSnapshotHydration(),'optional-pending full hydration');ok(full.restored,'Optional failure does not reject source snapshot');
    equal(recovery,0,'No source recovery admission');ok(retries>0&&retries<=8,'Actual optional retry budget reached');
    ok(index.state.pages.get('A.md').neighbours.has('https://example.com/startup-evidence'),'Cached body-only relationships retained');
    equal(index.presentationSettings.showFullTagName,original,'Coherent prior display policy remains prepared');equal(index.getSourceAcquisitionCounters().vaultReads,0,'No repair reads');
    fail=false;await index.refreshPresentationSettings();equal(index.presentationSettings.showFullTagName,settings.showFullTagName,'Explicit later valid display retry converges');return true;
   }finally{release?.();index?.destroy();f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});


for(const mode of ['eager','on-demand'])test('deferred '+mode+' preserves a real warm graph/source cache until admission',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const {f,settings}=await startupSeed('deferred-startup-${mode}');settings.indexingMode='${mode}';let index,release;
   const reads={catalog:0,urls:0,bodies:0};
   try{
    index=new sourceModules.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app,true);
    const catalog=index.indexedDb.readSnapshotCatalog.bind(index.indexedDb);index.indexedDb.readSnapshotCatalog=async(...args)=>{reads.catalog++;return catalog(...args)};
    const urls=index.indexedDb.readUrlOwnerPage.bind(index.indexedDb);index.indexedDb.readUrlOwnerPage=async(...args)=>{reads.urls++;return urls(...args)};
    const baseline=JSON.stringify(f.work.snapshot()),bodyCount=f.reads.length;
    index.primeSavedNavigation(['A.md','B.md']);
    release=index.acquireSemanticDemand('A.md');
    await index.primePhysicalSearchCatalog();await index.startBackgroundUrlIndex();await index.restorePersistedSnapshot(['A.md']);await index.initializeOnDemandBaseline();
    await index.refreshPresentationSettings();await index.refreshSemanticSettings();
    await new Promise(r=>setTimeout(r,200));
    equal([reads.catalog,reads.urls,f.reads.length-bodyCount],[0,0,0],'No real graph/URL cache hydration or note-body read');
    equal(JSON.stringify(f.work.snapshot()),baseline,'No source repository or native inventory activity');
    equal(index.getSnapshotHydrationDiagnostics().phase,'idle','Dormant wait starts no hydration deadline');
    release();release=null;index.admitPreparation();
    const restored=await deadline(index.restorePersistedSnapshot(['A.md']),'admitted cache restoration');
    if(index.hasPendingSnapshotHydration())await deadline(index.waitForSnapshotHydration(),'admitted hydration');
    ok(restored.restored,'Real saved graph remains eligible for reuse');equal(reads.catalog,1,'Exactly one saved graph catalog');
    ok(index.get('A.md'),'Saved center remains available');
    equal(f.reads.length,bodyCount,'Unchanged warm startup does not reread Markdown bodies');
    return true;
   }finally{release?.();index?.destroy();f.close();}
  })()`),true);
 }finally{await browser.cleanup();}
});


test('dormant equal-stat body edits invalidate real saved URL and source facts before first use',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const {f,settings}=await startupSeed('deferred-equal-stat');let index;
   try{
    index=new sourceModules.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>1},f.app,true);
    const file=f.files.get('A.md'),stat={...file.stat},reads=f.reads.length;
    f.texts.set('A.md','[Fresh URL](https://example.com/current-evidence)');
    index.observeDeferredHostChange(file,true);await index.refreshUrlOwner(file.path);
    equal(file.stat,stat,'Controlled equal-stat native edit');equal(f.reads.length,reads,'Dormant invalidation performs no read');
    index.admitPreparation();ok(await deadline(index.startBackgroundUrlIndex(),'deferred URL discovery'),'URLs complete');
    ok(index.get('https://example.com/current-evidence'),'New body is discovered');
    ok(!index.get('https://example.com/startup-evidence'),'Old cached URL cannot survive equal-stat event');
    ok(f.reads.length>reads,'Changed owner requires genuine native body input');
    const body=await index.sourceAcquisition.loadBody(file,()=>true,false,true);
    ok(body.urls.some(url=>url.url==='https://example.com/current-evidence'),'Neutral source acquisition also sees the current body');
    return true;
   }finally{index?.destroy();f.close();}
  })()`),true);
 }finally{await browser.cleanup();}
});


for(const mode of ['eager','on-demand'])test('deferred '+mode+' publishes current ontology after equal-stat edit and incoming policy',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const {f,settings}=await startupSeed('deferred-semantics-${mode}');settings.indexingMode='${mode}';let index,release;
   try{
    index=new sourceModules.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>1},f.app,true);
    const file=f.files.get('A.md'),reads=f.reads.length;
    f.texts.set(file.path,'Friend:: [[C]]');index.observeDeferredHostChange(file,true);
    settings.hierarchy={...settings.hierarchy,parents:[],children:['Parent']};
    index.invalidateSemanticPolicy();await index.refreshSemanticSettings();
    equal(f.reads.length,reads,'Dormant incoming policy and content edits do not acquire sources');
    index.admitPreparation();
    await deadline(index.restorePersistedSnapshot(['A.md']),'changed-policy source startup');
    if(index.hasPendingSnapshotHydration())await deadline(index.waitForSnapshotHydration(),'changed-policy hydration');
    release=index.acquireSemanticDemand('A.md');
    if(index.usesLocalForeground())await deadline(index.ensureOnDemandCenter('A.md'),'current requested center');
    else await deadline(index.ensureSemanticScope('A.md'),'current requested semantics');
    const neighborhood=index.getNeighborhood('A.md');
    ok(neighborhood.children.some(n=>n.page.path==='B.md'),'Latest policy reinterprets cached Parent property as Child');
    ok(neighborhood.leftFriends.some(n=>n.page.path==='C.md'),'Equal-stat body edit contributes the new explicit ontology');
    equal(neighborhood.parents.length,0,'No stale pre-defer classification remains');
    return true;
   }finally{release?.();index?.destroy();f.close();}
  })()`),true);
 }finally{await browser.cleanup();}
});


for(const mode of ['eager','on-demand'])test('deferred '+mode+' starts an actual cold cache on first demand',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const {f,settings}=await startupSeed('deferred-cold-host-${mode}');let index,release;
   try{
    // Reuse host facts but give this index a genuinely empty, independent durable namespace.
    f.app.vault.getName=()=> 'deferred-cold-index-${mode}';settings.indexingMode='${mode}';
    f.texts.set('A.md','Parent:: [[B]]');f.metadata.get('A.md').frontmatter={};
    const reads=f.reads.length;index=new sourceModules.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app,true);
    equal((await index.restorePersistedSnapshot(['A.md'])).restored,false,'Dormant restore does not load an empty namespace');
    equal(f.reads.length,reads,'Cold session remains body-free before admission');index.admitPreparation();
    equal((await deadline(index.restorePersistedSnapshot(['A.md']),'cold cache inspection')).restored,false,'Actual graph cache miss');
    if(index.hasPendingSnapshotHydration())await deadline(index.waitForSnapshotHydration(),'cold source preparation');
    ok(await index.initializeOnDemandBaseline(['A.md']),'Body-free first structural baseline');
    release=index.acquireSemanticDemand('A.md');await deadline(index.ensureOnDemandCenter('A.md'),'cold requested ontology');
    ok(index.getNeighborhood('A.md').parents.some(n=>n.page.path==='B.md'),'Body-only ontology appears without navigation away');
    ok(f.reads.length>reads,'Cold first use acquires real native bodies');return true;
   }finally{release?.();index?.destroy();f.close();}
  })()`),true);
 }finally{await browser.cleanup();}
});
