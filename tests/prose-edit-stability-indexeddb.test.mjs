/** Coherent neighborhood reads across real source events and delayed body preparation. Check warm
 * resolution changes against a cold build and active IndexedDB generation. Native paint is separate. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {contributorBrowserBundle,contributorBrowserInitialize} from './support/contributorBrowserFixture.mjs';
import {chromiumHarness} from './support/browserTypeScript.mjs';
import {centerGateSettings,currentNeighborhoodView} from './support/requestedCenterGateFixture.mjs';
const bundle=await contributorBrowserBundle(['src/index/GraphIndex.ts','src/index/GraphBuilder.ts','src/index/IndexSnapshot.ts']);

/** Repeated native observations with unchanged file stamps can still redirect a literal.
 * The graph journal is mutable and must be counted before the patch consumes it. */
for (const mode of ['unchanged','redirect','property']) test('warm resolver wave accounts for the admitted repair and durable work, '+mode,async()=>{
 const changed=mode!=='unchanged';
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,name='wave-repair-${mode}',f=await fixture(name);let index;
   try{
    const owner=f.add('A.md','Parent:: [[B]]');f.add('B.md','');const target=f.add('C.md','');
    f.add('Incoming.md','Parent:: [[A]]');
    const host=f.app.metadataCache;
    for(const [path,link] of [['A.md','B'],['Incoming.md','A']]){
     f.metadata.get(path).links=[{link,position:{start:{line:0,col:9,offset:9},end:{line:0,col:14,offset:14}}}];
     host.resolvedLinks[path]={[link+'.md']:1};
    }
    f.app.vault.getName=()=>name;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path===''||path==='/'?f.app.vault.getRoot():null);
    const settings={...(${centerGateSettings.toString()})({showFolderNodes:false}),indexingMode:'eager',
     hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},tagStyleList:[],showFullTagName:true,
     inferAllLinksAsFriends:false,inverseInfer:false,lastActivePath:'',pinnedNodes:[]};
    let revision=0;
    const plugin={app:f.app,settings,getIndexSourceRevision:()=>revision};
    index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
    ok(await index.rebuild(),'Seed');await index.sourceAcquisition.flush();index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Real generation with fingerprints');index.destroy();
    let generation=(await f.cache.readSnapshotMeta()).generation;
    const resolve=host.getFirstLinkpathDest;
    for(let n=0;n<3;n++){
     index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
     const read=index.indexedDb.iterateSnapshotPages.bind(index.indexedDb),write=index.persistIndexedDbSnapshot.bind(index);
     let writes=0,observed=false,writing;
     index.persistIndexedDbSnapshot=(...args)=>{writes++;return writing=write(...args);};
     index.indexedDb.iterateSnapshotPages=async(...args)=>{
      if(!observed&&!n){
       observed=true;
       if(${mode==='redirect'}){
        host.getFirstLinkpathDest=(literal,...args)=>literal==='B'?target:resolve(literal,...args);
        host.resolvedLinks[owner.path]={[target.path]:1};
       }else if(${mode==='property'}){
        f.metadata.get(owner.path).frontmatter={aliases:['Wave alias']};
        host.trigger('changed',owner);
       }
       revision++;host.trigger('resolve',owner);host.trigger('resolved');
       index.refreshVisibleHostMetadataPreviews(owner.path,0);
      }
      return read(...args);
     };
     ok((await index.restorePersistedSnapshot([],{deferEagerVocabulary:true})).restored,'Complete graph');
     await index.waitForSnapshotHydration();
     if(!n){
      ok(observed&&index.hasIncrementalRestorePatch(),'Same-stat source journal has a finite owner');
      ok((await index.reconcileRestoredSnapshot()).reconciled,'Finite native repair');
      const receipt=index.getSnapshotPersistenceDiagnostics().lastRepair;
      if(${changed}){
       // Changing an alias also dirties the referring owner. A redirected literal leaves
       // the incoming check to the repair lookup, outside the original journal.
       equal([receipt.journal,receipt.extraReferrers],${mode==='property'?'[2,0]':'[1,1]'},'Journal and incoming check recorded before acknowledgement');
       equal(receipt.semantic,1,'One real semantic publication');
       equal(receipt.semanticReferrers,0,'The incoming check was unchanged');
       equal(receipt.signatureChanges+receipt.forced+receipt.missingSignature,receipt.semantic,'Semantic decision accounted for');
       equal(receipt.signatureChanges,${mode==='property'?1:0},'Changed property vs forced resolution '+JSON.stringify(receipt));
      }else equal(receipt.changed,0,'Unchanged wave carries no write debt');
     }
     ok(await index.sourceAcquisition.flush(),'Source authority');
     index.acknowledgeHostPresentation();index.finishStartupSnapshot();
     if(!n&&${changed})ok(await writing,'Repair activated '+JSON.stringify(index.getSnapshotPersistenceDiagnostics()));
     ok(!index.getSnapshotPersistenceDiagnostics().pending,'No deferred cache debt');
     const after=(await f.cache.readSnapshotMeta()).generation,changed=!n&&${changed};
     equal(writes,changed?1:0,'One save only on an actual change');
     equal(after!==generation,changed,'Active generation follows actual work');
     ok(index.get('A.md').neighbours.get(${mode==='redirect'}?'C.md':'B.md')?.isParent,'Current relationship');
     if(${mode==='property'})ok(index.get('A.md').aliases.includes('Wave alias'),'Changed alias');
     equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No global rebuild');
     generation=after;index.destroy();
    }
    return true;
   }finally{index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('late startup resolution repair activates its replacement snapshot without an edit-idle delay',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('late-startup-source-save');let index,release;
   try{
    const owner=f.add('A.md','Parent:: [[B]]');f.add('B.md','');const target=f.add('C.md','');
    f.metadata.get(owner.path).links=[{link:'B',position:{start:{line:0,col:9,offset:9},end:{line:0,col:14,offset:14}}}];
    f.app.metadataCache.resolvedLinks[owner.path]={'B.md':1};
    f.app.vault.getName=()=> 'late-startup-source-save';
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path===''||path==='/'?f.app.vault.getRoot():null);
    const settings={...(${centerGateSettings.toString()})({showFolderNodes:false}),indexingMode:'eager',
     hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},tagStyleList:[],showFullTagName:true,
     inferAllLinksAsFriends:false,inverseInfer:false,lastActivePath:'',pinnedNodes:[]};
    const plugin={app:f.app,settings,getIndexSourceRevision:()=>0};
    index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
    ok(await index.rebuild(),'Seed full graph');await index.sourceAcquisition.flush();index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Seed saved generation');const saved=index.getSavedSnapshotSummary().active.createdAt;index.destroy();
    const resolve=f.app.metadataCache.getFirstLinkpathDest;
    f.app.metadataCache.getFirstLinkpathDest=(literal,...args)=>literal==='B'?target:resolve(literal,...args);
    f.app.metadataCache.resolvedLinks[owner.path]={[target.path]:1};
    index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
    const acquisition=index.sourceAcquisition,observe=acquisition.restoreRestartHostObservations;
    let enter;const gate=new Promise(done=>release=done),entered=new Promise(done=>enter=done);
    acquisition.restoreRestartHostObservations=async function(...args){enter();await gate;return observe.apply(this,args)};
    ok((await index.restorePersistedSnapshot([],{deferEagerVocabulary:true})).restored,'Warm complete graph');await index.waitForSnapshotHydration();
    await Promise.race([entered,new Promise((_,reject)=>setTimeout(()=>reject(Error('Source startup owner did not enter')),3000))]);
    let writes=0;const persist=index.persistIndexedDbSnapshot;index.persistIndexedDbSnapshot=function(...args){writes++;return persist.apply(this,args)};
    index.finishStartupSnapshot();equal(writes,0,'Independent source validation is not yet closed');
    release();ok(await acquisition.flush(),'Late native resolution repair closes');
    for(let n=0;n<300&&(writes===0||index.getSnapshotPersistenceDiagnostics().active||index.getSnapshotPersistenceDiagnostics().pending);n++)await new Promise(done=>setTimeout(done,10));
    equal(writes,1,'The source/graph completion callback starts the actual cache writer');
    equal(index.getSnapshotPersistenceDiagnostics().writerReason,'markdown-edit','Published resolution repair identifies the actual save cause');
    const counts=index.getSnapshotPersistenceDiagnostics().writerPatch;
    ok(counts.semantic>0&&counts.changed+counts.unchanged===counts.targets,'Every owner in the saved patch is accounted for');
    ok(!index.getSnapshotPersistenceDiagnostics().pending&&!index.getSnapshotPersistenceDiagnostics().active,'No delayed startup cache debt');
    ok(index.getSavedSnapshotSummary().active.createdAt!==saved,'Replacement generation actually activated');
    ok(index.get('A.md').neighbours.get(target.path)?.isParent,'The saved repair contains the current ontology target');
    equal(index.sourceAcquisition.getCounters().vaultReads,0,'Cached repair does not read Markdown');equal(index.sourceAcquisition.getCounters().parses,0,'No body parse');return true;
   }finally{release?.();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('warm resolution map order preserves the active source and graph while a new target still matches a cold build',
 /** Recreate the index from genuine saved fingerprints and compare each notification with an independent cold compilation. */async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(String.raw`(async()=>{
   const M=sourceModules,f=await fixture('warm-resolution-map'),view=${currentNeighborhoodView.toString()};let index;
   try{
    const owner=f.add('A.md','Parent:: [[B]]\n[[C]] [[D]]'),b=f.add('B.md'),c=f.add('C.md'),d=f.add('D.md'),host=f.app.metadataCache;
    f.metadata.get(owner.path).links=[
     {link:'B',position:{start:{line:0,col:9,offset:9},end:{line:0,col:14,offset:14}}},
     {link:'C',position:{start:{line:1,col:0,offset:15},end:{line:1,col:5,offset:20}}},
     {link:'D',position:{start:{line:1,col:6,offset:21},end:{line:1,col:11,offset:26}}}];
    host.resolvedLinks[owner.path]={'C.md':1,'D.md':1,'B.md':1};
    f.app.vault.getName=()=> 'warm-resolution-map';
    const settings={...(${centerGateSettings.toString()})({showFolderNodes:false}),indexingMode:'eager',
     hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},
     tagStyleList:[],showFullTagName:true,inferAllLinksAsFriends:false,inverseInfer:false,lastActivePath:owner.path,pinnedNodes:[]};
    const create=app=>{const graph=new M.GraphIndex({app,settings,getIndexSourceRevision:()=>0},app);graph.scheduleOrphanCleanup=()=>{};return graph;};
    const compareCold=async label=>{
     const cold=create({...f.app,vault:{...f.app.vault,getName:()=> 'cold-resolution-'+label}});
     try{
      ok(await cold.rebuild(),'Independent cold graph');await cold.sourceAcquisition.flush();
      for(const path of f.files.keys())equal(view(index,path),view(cold,path),label+' graph and gates '+path);
     }finally{cold.destroy();}
    };
    index=create(f.app);ok(await index.rebuild(),'Seed complete graph');await index.sourceAcquisition.flush();
    index.cancelPendingPersistence();ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Seed active graph');index.destroy();
    index=create(f.app);
    ok((await index.restorePersistedSnapshot([owner.path],{deferEagerVocabulary:true})).restored,'Complete graph restored');
    await index.waitForSnapshotHydration();const source=index.sourceAcquisition;ok(await source.flush(),'Initial source inventory ready');
    const saved=index.getSavedSnapshotSummary().active.createdAt,generation=index.snapshotPersistGeneration;
    const revision=async()=> (await source.repository.inspect(owner.path)).head.sourceRevision,original=await revision();
    const notify=async(explicitResolver=false)=>{
     host.trigger('changed',owner);if(explicitResolver)host.trigger('resolve',owner);host.trigger('resolved');
     ok(await source.flush(),'Native changes closed');await index.eagerGraphMaintenanceTask;
     ok(!source.pendingGraphSources()?.size,'Graph owner acknowledged');
    };
    host.resolvedLinks[owner.path]={'B.md':1,'C.md':1,'D.md':1};await notify();
    equal(await revision(),original,'An order-only notification retains the selected source');
    equal(index.snapshotPersistGeneration,generation,'No graph save admission or cancellation');
    equal(index.getSavedSnapshotSummary().active.createdAt,saved,'Original generation remains active');
    ok(!index.getSnapshotPersistenceDiagnostics().pending,'No graph write scheduled');
    equal(index.getSnapshotPersistenceDiagnostics().scheduledReason,'none','No invented save reason');
    await compareCold('reorder');
    const resolve=host.getFirstLinkpathDest;
    host.getFirstLinkpathDest=(literal,...args)=>literal==='C'?d:literal==='D'?c:resolve(literal,...args);
    await notify();
    const dependency=await revision();
    ok(dependency!==original,'Two swapped prose literals still refresh their dependency records');
    equal(index.snapshotPersistGeneration,generation,'Changing only literal dependencies keeps the graph');
    ok(!index.getSnapshotPersistenceDiagnostics().pending,'No graph save for a dependency-only change');
    await compareCold('literal');
    host.getFirstLinkpathDest=(literal,...args)=>literal==='B'?c:literal==='C'?b:resolve(literal,...args);
    f.metadata.get(owner.path).frontmatter.Unused='unrelated metadata';
    await notify(true);
    ok(await revision()!==dependency,'A changed reference binding still activates the source');
    ok(index.get(owner.path).neighbours.get(c.path)?.isParent,'Current reference resolves to C');
    ok(!index.get(owner.path).neighbours.get(b.path)?.isParent,'Old reference to B retired');
    ok(index.getSnapshotPersistenceDiagnostics().pending,'Graph replacement requested for new target');
    const changedGeneration=index.snapshotPersistGeneration,due=index.snapshotPersistDueAt,updated=await revision();
    await notify();
    equal(await revision(),updated,'Repeated notification keeps the new source');
    equal(index.snapshotPersistGeneration,changedGeneration,'A committed binding does not force the next patch');
    equal(index.snapshotPersistDueAt,due,'A repeated notification does not postpone the genuine save');
    await compareCold('rebind');
    equal(source.getCounters().vaultReads,0,'No warm body reads');equal(source.getCounters().parses,0,'No warm body parsing');
    host.getFirstLinkpathDest=resolve;
    f.texts.set(owner.path,f.texts.get(owner.path)+'\nMore prose');owner.stat.mtime++;owner.stat.size++;
    f.app.vault.trigger('modify',owner);await notify(true);
    ok(index.get(owner.path).neighbours.get(b.path)?.isParent,'An accompanying prose save cannot mask a new binding');
    await compareCold('body');return true;
   }finally{index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Interrupt both real storage phases after a warm eight-owner repair. Staging must remain
 * private, including when a later commit revokes permission to fold the first edit. */
for(const scenario of ['prose','delayed acknowledgment','retired while waiting','other owner','topology','provenance',
 'discovery','unobserved drift','late revision','native replacement'])test(
 'full save after eight additions with '+scenario,async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(String.raw`(async()=>{
   const scenario=${JSON.stringify(scenario)}, M=sourceModules, f=await fixture('prose-full-save');let index;
   try{
    const owner=f.add('A.md','Parent:: [[B]]'),parent=f.add('B.md',''),other=f.add('C.md','');
    f.app.vault.getName=()=> 'prose-full-save';
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path===''||path==='/'?f.app.vault.getRoot():null);
    const settings={...(${centerGateSettings.toString()})({showFolderNodes:false}),indexingMode:'eager',
     hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},
     tagStyleList:[],showFullTagName:true,inferAllLinksAsFriends:false,inverseInfer:false,lastActivePath:'',pinnedNodes:[]};
    let revision=0,held=false;
    const plugin={app:f.app,settings,getIndexSourceRevision:()=>revision};
    index=new M.GraphIndex(plugin,f.app);
    ok(await index.rebuild(),'Full graph');await index.sourceAcquisition.flush();index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Complete generation');
    const base=await index.indexedDb.readSnapshotMeta();
    index.destroy();
    const additions=Array.from({length:8},(_,n)=>f.add('New '+n+'.md','Parent:: [[B]]'));
    const open=async()=>{
     index=new M.GraphIndex(plugin,f.app);
     ok((await index.restorePersistedSnapshot([owner.path],{deferEagerVocabulary:true})).restored,'Warm preview');
     return index.waitForSnapshotHydration();
    };
    ok(!(await open()).fresh&&index.hasIncrementalRestorePatch(),'Pasted notes need repair');
    const repair=await index.reconcileRestoredSnapshot();
    ok(repair.reconciled&&repair.patched===8,'Eight additions repaired '+JSON.stringify(repair));
    await index.sourceAcquisition.flush();index.acknowledgeHostPresentation();
    const edit=async(file,text)=>{
     revision++;
     f.texts.set(file.path,text);file.stat.size=text.length;file.stat.mtime++;
     f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);
     equal((await index.patchMarkdownPaths([file.path],{useDurableCache:true})).outcome,'patched','Publish saved note');
     await index.sourceAcquisition.flush();if(!held)index.acknowledgeHostPresentation();
    };
    const storage=index.indexedDb,write=storage.writeSnapshot.bind(storage),persist=index.persistIndexedDbSnapshot.bind(index);
    let writing,checkpointError,writes=0,retry;
    const phases=[];
    storage.writeSnapshot=(...args)=>{
     writes++;
     const checkpoint=args[6],generation=index.snapshotPersistGeneration,seal=args[7];
     args[6]=async()=>{
      await checkpoint();
      const phase=storage.getSnapshotWriteDiagnostics().phase;
      if(phases.includes(phase))return;
      phases.push(phase);
      try{
       equal((await storage.readSnapshotMeta()).generation,base.generation,'No partial activation');
       if(phase==='pages'){
        await edit(owner,'Parent:: [[B]]\nFirst');
        await edit(owner,'Parent:: [[B]]\nSecond');
        equal(index.snapshotPersistGeneration,generation,'Two prose edits retain the admitted writer');
        ok(index.get(additions[7].path).neighbours.get(parent.path)?.isParent,'Navigate to an added note');
       }else{
        held=scenario==='delayed acknowledgment'||scenario==='retired while waiting';
        await edit(owner,'Parent:: [[B]]\nThird');
        equal(index.snapshotPersistGeneration,generation,'Prose during evidence retains the admitted writer');
        if(scenario==='other owner')await edit(other,'New prose');
        if(scenario==='topology')await edit(owner,'Parent:: [[C]]');
        if(scenario==='provenance')await edit(owner,'New line\nParent:: [[B]]');
        if(scenario==='discovery'){
         f.metadata.get(owner.path).frontmatter['Novel property']='plain value';
         await edit(owner,'Parent:: [[B]]\nMore prose');
        }
        if(scenario==='unobserved drift')other.stat.mtime++;
        if(scenario==='native replacement'){
         const next=f.add(owner.path,f.texts.get(owner.path));Object.assign(next.stat,owner.stat);
        }
       }
      }catch(error){checkpointError=error;throw error;}
     };
     if(scenario==='late revision')args[7]=()=>{const result=seal();owner.stat.mtime++;return result;};
     return write(...args);
    };
    index.persistIndexedDbSnapshot=(...args)=>writing=persist(...args);
    // Hold only a replacement to inspect the failed generation before its immediate retry.
    const start=index.startSnapshotPersist.bind(index);
    index.startSnapshotPersist=run=>{if(writes===0)start(run);else retry=run;};
    index.finishStartupSnapshot();
    ok(writing,'Save admitted immediately at startup closure');
    if(scenario==='delayed acknowledgment'||scenario==='retired while waiting'){
     for(let n=0;n<400&&!index.admittedSnapshotRun?.fold?.wake&&!checkpointError;n++){
      await new Promise(done=>setTimeout(done,10));
     }
     if(checkpointError)throw checkpointError;
     ok(held&&index.admittedSnapshotRun?.fold?.wake,'Writer awaits the actual host acknowledgment before activation');
     equal((await storage.readSnapshotMeta()).generation,base.generation,'No active change before host confirmation');
     if(scenario==='retired while waiting'){
      index.cancelPendingPersistence();
      ok(!await writing,'Retirement releases the waiting writer');
      equal((await storage.readSnapshotMeta()).generation,base.generation,'Retirement preserves the active generation');
      return true;
     }
     index.acknowledgeHostPresentation();index.finishStartupSnapshot();
    }
    const saved=await writing;
    if(checkpointError)throw checkpointError;
    equal(phases,['pages','evidence'],'Both phases interrupted');equal(writes,1,'One full writer');
    const meta=await storage.readSnapshotMeta(),diag=index.getSnapshotPersistenceDiagnostics();
    if(scenario!=='prose'&&scenario!=='delayed acknowledgment'){
     ok(!saved&&meta.generation===base.generation,'Revoked fold preserves the previous root');
     equal(diag.admittedCancellations,1,'Only one writer cancelled');
     ok(diag.pending||retry!==undefined,'Unpaid edits retain persistence debt');
     if(['other owner','topology','provenance','discovery'].includes(scenario)){
      for(let n=0;retry===undefined&&n<100;n++)await new Promise(done=>setTimeout(done,10));
      equal(retry,index.snapshotPersistGeneration,'Prompt replacement for a real second change');
      storage.writeSnapshot=write;start(retry);
      ok(await writing,'Replacement committed');
      index.destroy();ok((await open()).fresh,'Replacement restores');
      ok(index.get(owner.path).neighbours.get(scenario==='topology'?other.path:parent.path)?.isParent,'Latest relationship');
      equal(index.get(owner.path).mtime,owner.stat.mtime,'Replacement stamped both edits');
      if(scenario==='discovery')ok(index.suggestionCatalog().properties.includes('Novel property'),'Restored new field');
     }
     return true;
    }
    ok(saved&&meta.generation!==base.generation,'Repaired graph activated');
    equal(meta.vaultSignature,M.computeVaultSignature(f.app),'Latest physical signature');
    equal([diag.foldedSaves,diag.admittedCancellations,diag.pending],[1,0,false],'One durable fold without a replacement');
    const graph=source=>({
     pages:[...source.state.pages.values()].map(page=>{
      const stored=M.persistedPageFromGraphPage(page);
      stored.relations.sort((a,b)=>a.targetPath.localeCompare(b.targetPath));
      return JSON.stringify(stored);
     }).sort(),
     declarations:[...source.state.evidence.declarations()].map(item=>JSON.stringify(M.persistedDeclarationFromEvidence(item))).sort(),
    });
    const cold=await fixture('cold-prose-full-save');
    cold.app.vault.getName=()=> 'cold-prose-full-save';
    cold.app.vault.getAbstractFileByPath=path=>cold.files.get(path)??(path===''||path==='/'?cold.app.vault.getRoot():null);
    for(const file of f.files.values())Object.assign(cold.add(file.path,f.texts.get(file.path)).stat,file.stat);
    const oracle=new M.GraphIndex({...plugin,app:cold.app},cold.app);
    let expected;
    try{
     ok(await oracle.rebuild(),'Independent cold graph');
     await oracle.sourceAcquisition.flush();expected=graph(oracle);
    }finally{oracle.destroy();cold.close()}
    for(let n=0;n<2;n++){
     index.destroy();ok((await open()).fresh,'Fresh unchanged restart '+n);
     await index.sourceAcquisition.flush();index.acknowledgeHostPresentation();index.finishStartupSnapshot();
     equal(index.get(owner.path).mtime,owner.stat.mtime,'Latest owner revision');
     equal(graph(index),expected,'Cold pages, relationship roles and evidence');
     for(const file of [owner,...additions])ok(index.get(file.path).neighbours.get(parent.path)?.isParent,'Saved ontology');
     equal([index.sourceAcquisition.getCounters().vaultReads,index.sourceAcquisition.getCounters().parses,
      index.getSemanticPreparationDiagnostics().fullBuilds],[0,0,0],'No repeat reads, parses or builds');
     const state=index.getSnapshotPersistenceDiagnostics();
     ok(!state.pending&&!state.active,'No repeat save');
    }
    return true;
   }finally{index?.destroy();f.close()}
  })()`));
 }finally{await browser.cleanup()}
});

test('settled prose saves refresh one durable page, retain provenance and survive two unchanged restarts',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(String.raw`(async()=>{
   const M=sourceModules,f=await fixture('prose-page-refresh');let index,fullWrites=0;
   try{
    const owner=f.add('A.md','Parent:: [[B]]'),parent=f.add('B.md',''),other=f.add('C.md','');
    f.app.vault.getName=()=> 'prose-page-refresh';
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path===''||path==='/'?f.app.vault.getRoot():null);
    const settings={...(${centerGateSettings.toString()})({showFolderNodes:false}),indexingMode:'eager',
     hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},
     tagStyleList:[],showFullTagName:true,inferAllLinksAsFriends:false,inverseInfer:false,lastActivePath:'',pinnedNodes:[]};
    const plugin={app:f.app,settings,getIndexSourceRevision:()=>0};
    index=new M.GraphIndex(plugin,f.app);
    ok(await index.rebuild(),'Full graph');await index.sourceAcquisition.flush();index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Complete generation');
    const base=await index.indexedDb.readSnapshotMeta();
    const reopen=async()=>{
     index.destroy();index=new M.GraphIndex(plugin,f.app);
     const write=index.indexedDb.writeSnapshot.bind(index.indexedDb);
     index.indexedDb.writeSnapshot=(...args)=>{fullWrites++;return write(...args)};
     ok((await index.restorePersistedSnapshot([owner.path],{deferEagerVocabulary:true})).restored,'Warm preview');
     ok((await index.waitForSnapshotHydration()).fresh,'Fresh saved graph');
     await index.sourceAcquisition.flush();index.acknowledgeHostPresentation();index.finishStartupSnapshot();
     ok(index.startupSnapshotHandedOff,'Fully settled startup');
     equal(index.get(owner.path).mtime,owner.stat.mtime,'Current page on restart');
     ok(index.get(owner.path).neighbours.get(parent.path)?.isParent,'Current parent on restart');
     equal(index.sourceAcquisition.getCounters().vaultReads,0,'No Markdown rereads');
     equal(index.sourceAcquisition.getCounters().parses,0,'No body reparse');
     ok(!index.getSnapshotPersistenceDiagnostics().pending,'No repeat save');
    };
    const edit=async(file,text,advance=true)=>{
     f.texts.set(file.path,text);file.stat.size=text.length;if(advance)file.stat.mtime++;
     f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);
     equal((await index.patchMarkdownPaths([file.path],{useDurableCache:true})).outcome,'patched','Publish saved note');
     await index.sourceAcquisition.flush();index.acknowledgeHostPresentation();
    };
    // Consume the normal edit deadline immediately, keeping the real writer, guards and transaction.
    const activate=async(expected=true)=>{
     ok(index.snapshotPersistTimer!==null,'An edit has durable work');
     clearTimeout(index.snapshotPersistTimer);index.snapshotPersistTimer=null;
     const persist=index.persistIndexedDbSnapshot.bind(index);let writing;
     index.persistIndexedDbSnapshot=(...args)=>writing=persist(...args);
     index.startSnapshotPersist(index.snapshotPersistGeneration);
     equal(await writing,expected,'Snapshot activation result');index.persistIndexedDbSnapshot=persist;
     const meta=await index.indexedDb.readSnapshotMeta();
     if(expected)equal(meta.vaultSignature,M.computeVaultSignature(f.app),'Current physical signature');
     return meta;
    };
    await reopen();
    await edit(owner,'Parent:: [[B]]\nFirst');await edit(owner,'Parent:: [[B]]\nSecond');
    equal((await activate()).generation,base.generation,'Coalesced saves reuse the active generation');
    ok(index.getSnapshotPersistenceDiagnostics().writer.pageRefresh,'Page refresh is distinguishable');
    await edit(owner,'Parent:: [[B]]\nSecond line',false);
    equal((await activate()).generation,base.generation,'Equal mtime and changed size');
    await reopen();await reopen();
    equal(fullWrites,0,'Neither a full save nor a retry on unchanged restarts');
    const beforeDrift=await index.indexedDb.readSnapshotMeta();
    await edit(owner,'Parent:: [[B]]\nPending');
    other.stat.mtime++;
    equal((await activate(false)).createdAt,beforeDrift.createdAt,'Unobserved physical change cannot be stamped current');
    f.app.vault.trigger('modify',other);f.app.metadataCache.trigger('changed',other);
    equal((await index.patchMarkdownPaths([other.path],{useDurableCache:true})).outcome,'patched','Publish the other owner');
    await index.sourceAcquisition.flush();index.acknowledgeHostPresentation();
    const restored=await activate();
    ok(restored.generation!==base.generation,'Recovery persists both changed owners');
    await reopen();
    const refresh=index.indexedDb.refreshSnapshotPage.bind(index.indexedDb);
    index.indexedDb.refreshSnapshotPage=async()=>'superseded';
    await edit(owner,'Parent:: [[B]]\nAnother edit');
    equal((await activate(false)).generation,restored.generation,'Lost authority cannot fall through to a full save');
    equal(fullWrites,1,'No fallback after losing authority');
    index.indexedDb.refreshSnapshotPage=refresh;
    await edit(owner,'Parent:: [[B]]\nNewer edit');
    const renewed=await activate();
    await reopen();
    index.indexedDb.refreshSnapshotPage=async()=>'unavailable';
    await edit(owner,'Parent:: [[B]]\nLegacy locator');
    const migrated=await activate();
    ok(migrated.generation!==renewed.generation,'A legacy page without a locator uses the ordinary full writer');
    await reopen();
    const old=f.texts.get(owner.path);
    await edit(owner,'\n'+old.slice(0,-1),false);
    await edit(owner,'\n'+old+' more');
    const moved=await activate();
    ok(moved.generation!==migrated.generation,'A moved source line is durable even with equal stats and subsequent prose');
    await edit(owner,'Parent:: [[C]]');await edit(owner,'Parent:: [[C]]\nPlain text');
    const changed=await activate();
    ok(changed.generation!==moved.generation,'Later prose cannot hide unpaid topology changes');
    ok(index.get(owner.path).neighbours.get(other.path)?.isParent,'New relationship published');
    await edit(owner,'Parent:: [[C]]\nAgain');await edit(parent,'Second owner');
    ok((await activate()).generation!==changed.generation,'Two owners use the complete writer');
    equal(fullWrites,6,'Only broader changes and missing proofs use full generations');
    return true;
   }finally{index?.destroy();f.close()}
  })()`));
 }finally{await browser.cleanup()}
});

test('an unchanged metadata patch preserves the saved warm cache without scheduling another whole snapshot',async()=>{
  const browser=await chromiumHarness(bundle);
  try{
    await browser.evaluate(contributorBrowserInitialize);
    assert(await browser.evaluate(String.raw`(async()=>{
      const M=sourceModules,f=await fixture('noop-warm-snapshot');let index;
      try{
        const file=f.add('A.md','Parent:: [[B]]'),target=f.add('B.md','');
        f.metadata.get(file.path).frontmatter.Type='Journal';
        f.app.vault.getName=()=> 'noop-warm-snapshot';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path===''||path==='/'?f.app.vault.getRoot():null);
        const settings={...(${centerGateSettings.toString()})({showFolderNodes:false}),indexingMode:'eager',
          hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},
          tagStyleList:[],showFullTagName:true,inferAllLinksAsFriends:false,inverseInfer:false,lastActivePath:file.path,pinnedNodes:[]};
        const plugin={app:f.app,settings,getIndexSourceRevision:()=>0};
        index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
        ok(await index.rebuild(),'Canonical graph');await index.sourceAcquisition.flush();index.cancelPendingPersistence();
        ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Naturally serializable full graph');index.destroy();
        index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
        ok((await index.restorePersistedSnapshot([file.path],{deferEagerVocabulary:true})).restored,'Warm graph');
        await index.waitForSnapshotHydration();await index.sourceAcquisition.flush();index.cancelPendingPersistence();
        const saved=index.getSavedSnapshotSummary().active.createdAt;
        const generation=index.snapshotPersistGeneration;
        const suggestions=index.suggestionCatalog();
        ok(suggestions.noteTypes.includes('Journal'),'Warm note type');
        equal((await index.patchMarkdownPaths([file.path],{useDurableCache:true})).outcome,'patched','Real metadata assessment');
        let visibleCommits=0,catalogRebuilds=0,previous=suggestions;
        for(let event=0;event<4;event++){
          ok(await index.refreshVisibleMarkdownPath(file.path,path=>{equal(path,file.path,'Committed owner');visibleCommits++;}),'Completed canonical writer');
          const current=index.suggestionCatalog();
          if(current!==previous)catalogRebuilds++;
          previous=current;
        }
        equal(visibleCommits,4,'Every foreground event has a real source publication');
        equal(catalogRebuilds,0,'No whole-vault filter/lens catalog rebuild for identical metadata');
        ok(!index.getSnapshotPersistenceDiagnostics().pending,'No-op notification must not schedule another complete graph write');
        equal(index.snapshotPersistGeneration,generation,'A pure no-op does not cancel an existing snapshot writer');
        equal(index.getSavedSnapshotSummary().active.createdAt,saved,'Existing saved generation retained');
        equal(index.get(file.path).neighbours.has(target.path),true,'Connections unchanged');
        f.metadata.get(file.path).frontmatter['New field']='value';f.app.metadataCache.trigger('changed',file);
        await index.sourceAcquisition.flush();
        equal((await index.patchMarkdownPaths([file.path],{useDurableCache:true})).outcome,'patched','New field discovery');
        const discovered=index.suggestionCatalog();
        ok(discovered.properties.includes('New field'),'Newly discovered field reaches filters');
        ok(index.getSnapshotPersistenceDiagnostics().pending,'Discovery changes remain durable even without new relationships');
        index.cancelPendingPersistence();ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Persist discovery');
        equal(index.getSnapshotPersistenceDiagnostics().writerPatch.discovery,1,'Discovery-only save is identifiable');
        f.texts.set(file.path,f.texts.get(file.path)+'\nPlain prose');file.stat.size=f.texts.get(file.path).length;
        f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);
        equal((await index.patchMarkdownPaths([file.path],{useDurableCache:true})).outcome,'patched','Equal-mtime physical size edit');
        ok(index.suggestionCatalog()===discovered,'Prose-only save preserves the filter/lens catalog');
        ok(index.getSnapshotPersistenceDiagnostics().pending,'Physical size changes still require a replacement restart cache');
        const pendingGeneration=index.snapshotPersistGeneration,pendingDue=index.snapshotPersistDueAt;
        equal((await index.patchMarkdownPaths([file.path],{useDurableCache:true})).outcome,'patched','No-op while a real edit awaits persistence');
        ok(index.getSnapshotPersistenceDiagnostics().pending,'No-op must retain the earlier real edit save');
        equal(index.snapshotPersistGeneration,pendingGeneration,'No-op cannot cancel a queued or active writer');
        equal(index.snapshotPersistDueAt,pendingDue,'No-op cannot postpone the earlier deadline');
        index.cancelPendingPersistence();ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Persist physical-only edit');
        equal(index.getSnapshotPersistenceDiagnostics().writerPatch.physicalOnly,1,'Later no-op preserved the physical save cause');
        equal((await index.patchMarkdownPaths([file.path],{useDurableCache:true})).outcome,'patched','Later metadata no-op');
        ok(!index.getSnapshotPersistenceDiagnostics().pending,'A prior real edit does not make every later no-op request another snapshot');
        file.stat.mtime++;
        equal((await index.patchMarkdownPaths([file.path],{useDurableCache:true})).outcome,'patched','Physical-only edit');
        ok(index.getSnapshotPersistenceDiagnostics().pending,'A changed physical stamp still needs a new cache');
        f.metadata.get(file.path).frontmatter.Type='Essay';f.app.metadataCache.trigger('changed',file);
        await index.sourceAcquisition.flush();
        ok(await index.refreshVisibleMarkdownPath(file.path),'Type-only foreground edit');
        equal(index.suggestionCatalog().noteTypes,['Essay'],'Type change invalidates prior suggestions without adding a field');
        return true;
      }finally{index?.destroy();f.acquisition.close();f.cache.close();}
    })()`));
  }finally{await browser.cleanup();}
});

test('a partial incoming-body recovery cannot thin a complete warm neighborhood before source settlement',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(String.raw`(async()=>{
   const M=sourceModules,f=await fixture('warm-partial-incoming-continuity');let index,releaseDemand,releasePresentation,releaseBackground;
   try{
    const center=f.add('Center.md',''),owners=[];
    for(let n=0;n<25;n++){const file=f.add('Owner '+n+'.md','Parent:: [[Center]]\n\nOriginal prose.');owners.push(file);f.app.metadataCache.resolvedLinks[file.path]={[center.path]:1};}
    f.app.vault.getName=()=> 'warm-partial-incoming-continuity';
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path===''||path==='/'?f.app.vault.getRoot():null);
    const settings={...(${centerGateSettings.toString()})({showFolderNodes:true,showTagNodes:false,renderSiblings:false}),indexingMode:'eager',
     hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},tagStyleList:[],showFullTagName:true,
     inferAllLinksAsFriends:false,inverseInfer:false,lastActivePath:center.path,pinnedNodes:[]};
    let revision=0;const plugin={app:f.app,settings,getIndexSourceRevision:()=>revision};
    index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
    ok(await index.rebuild(),'Complete canonical graph');await index.sourceAcquisition.flush();index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Actual saved warm input');index.destroy();
    index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
    ok((await index.restorePersistedSnapshot([center.path],{deferEagerVocabulary:true})).restored,'Warm restore');await index.waitForSnapshotHydration();await index.sourceAcquisition.flush();
    equal(index.fieldCache.size,0,'Unchanged incoming bodies have no hot entries');equal(index.urlOwnerBodies.size,0,'Optional URL inventory has not supplied bodies');
    releaseDemand=index.acquireSemanticDemand(center.path);
    const read=()=>{const n=index.getNeighborhood(center.path);return n&&{children:n.children.map(row=>row.page.path).sort(),parents:n.parents.map(row=>row.page.path).sort()};};
    const before=read();equal(before.children.length,25,'All body-defined incoming links are already displayed');
    // Hold the existing background source owner, while allowing finite P1/P2 reads and file commits.
    releaseBackground=index.workScheduler.begin(2);
    const edited=owners[0];releasePresentation=index.acquirePresentationDemand([index.get(center.path),index.get(edited.path)],[center.path]);
    f.texts.set(edited.path,'Edited prose before the field.\n'+f.texts.get(edited.path));edited.stat.mtime++;edited.stat.size=f.texts.get(edited.path).length;
    f.app.vault.trigger('modify',edited);const previous=revision;revision++;f.app.metadataCache.trigger('changed',edited);
    index.refreshVisibleHostMetadataPreviews(edited.path,previous);
    await index.ensureVisibleSemanticRecovery(center.path);
    ok(index.onDemandHostScopes.has(center.path),'A real finite recovery cover was prepared');
    equal(read(),before,'Selected-body recovery must not remove unchanged incoming or folder links');
    const result=await index.patchMarkdownPaths([edited.path]);equal(result.outcome,'patched','Actual atomic canonical file publication');
    await index.ensureVisibleSemanticRecovery(center.path);
    equal(read(),before,'Canonical publication remains readable while independent source closure is pending');
    ok(!index.isSemanticWriteReady(center.path,edited.path),'Readonly continuity cannot renew source write proof');
    const edit=async(text,linked)=>{
     f.texts.set(edited.path,text);edited.stat.mtime++;edited.stat.size=text.length;
     f.app.metadataCache.resolvedLinks[edited.path]=linked?{[center.path]:1}:{};
     f.app.vault.trigger('modify',edited);const previous=revision;revision++;f.app.metadataCache.trigger('changed',edited);
     index.refreshVisibleHostMetadataPreviews(edited.path,previous);
     equal((await index.patchMarkdownPaths([edited.path])).outcome,'patched','Current canonical relationship publication');
    };
    await edit('The actual link was removed.',false);
    equal(read(),{...before,children:before.children.filter(path=>path!==edited.path)},'A real removal updates the retained canonical read before source closure');
    await edit('Parent:: [[Center]]\nRestored actual link.',true);
    equal(read(),before,'A real restoration updates that same read before source closure');
    releaseBackground();releaseBackground=null;await index.sourceAcquisition.flush();index.acknowledgeHostPresentation();
    equal(read(),before,'Settled current graph retains the exact neighborhood');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'Warm prose recovery admits no full rebuild');return true;
   }finally{releaseBackground?.();releasePresentation?.();releaseDemand?.();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const mode of ['eager','on-demand'])test(mode+': repeated journal autosaves keep an already published new wiki link through paused indexing',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(String.raw`(async()=>{
   const M=sourceModules,name='journal-autosaves-${mode}',f=await fixture(name);
   let index,releaseDemand,releasePatch,off,offPresentation;
   try{
    const journal=f.add('Journal.md','## Notes\n\nEntry.'),target=f.add('Linked.md','');
    f.app.vault.getName=()=>name;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path===''||path==='/'?f.app.vault.getRoot():null);
    const settings={...(${centerGateSettings.toString()})({showFolderNodes:false,showTagNodes:false,renderSiblings:false}),
     indexingMode:'${mode}',backgroundIndexingEffort:0,hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},
     tagStyleList:[],showFullTagName:true,inferAllLinksAsFriends:true,inverseInfer:false,lastActivePath:journal.path,pinnedNodes:[]};
    let revision=0,foreground=true;const plugin={app:f.app,settings,getIndexSourceRevision:()=>revision};
    index=new M.GraphIndex(plugin,f.app,false,'${mode}',()=>foreground);index.scheduleOrphanCleanup=()=>{};
    if('${mode}'==='eager'){
     ok(await index.rebuild(),'Initial canonical graph');await index.sourceAcquisition.flush();
    }else ok(await index.initializeOnDemandBaseline(),'Initial local baseline');
    releaseDemand=index.acquireSemanticDemand(journal.path);
    const prepare=async()=>{
     await index.refreshVisibleMarkdownPath(journal.path);
     if('${mode}'==='eager')await index.ensureVisibleSemanticRecovery(journal.path);
     else await index.ensureOnDemandCenter(journal.path);
    };
    const linked=()=>{const n=index.getNeighborhood(journal.path);return Boolean(n&&[...n.parents,...n.children,...n.leftFriends,...n.rightFriends].some(row=>row.page.path===target.path));};
    const resolve=()=>{
     f.app.metadataCache.resolvedLinks[journal.path]={[target.path]:1};
     f.app.metadataCache.trigger('resolve',journal);index.refreshVisibleHostMetadataPreviews(journal.path);
    };
    // Obsidian publishes parsed links on changed, then updates its aggregate counts before resolve.
    const edit=(text,hasLink)=>{
     f.texts.set(journal.path,text);journal.stat.mtime++;journal.stat.size=text.length;
     f.app.vault.trigger('modify',journal);
     const cache=f.metadata.get(journal.path);
     f.metadata.set(journal.path,{...cache,links:hasLink?[{link:'Linked',position:{start:{line:2,col:0,offset:10},end:{line:2,col:10,offset:20}}}]:[]});
     const previous=revision++;f.app.metadataCache.trigger('changed',journal);
     index.refreshVisibleHostMetadataPreviews(journal.path,previous);void index.refreshVisiblePresentation(journal.path);
    };
    await prepare();ok(!linked(),'Fresh journal has no link');
    await index.sourceAcquisition.flush();index.acknowledgeHostPresentation();
    if('${mode}'==='eager'){
     // Delay the whole-graph patch while the existing requested scope prepares from current sources.
     const gate=new Promise(done=>releasePatch=done),patch=index.patchMarkdownPaths;
     index.patchMarkdownPaths=async function(paths,options,...args){
      if(options?.priority!==undefined&&paths.includes(journal.path))await gate;
      return patch.call(this,paths,options,...args);
     };
    }
    edit('## Notes\n\n[[Linked]]',true);resolve();
    const requestedLink=()=>index.semanticScopes.get(journal.path)?.pagesByPath.get(journal.path)?.neighbours.has(target.path);
    for(let n=0;n<200&&(!linked()||'${mode}'==='eager'&&!requestedLink());n++)await new Promise(done=>setTimeout(done,10));
    ok(linked(),'The newly added link became visible');
    if('${mode}'==='eager'){
     ok(requestedLink(),'Requested scope published the new link');
     ok(!index.state.pages.get(journal.path).neighbours.has(target.path),'Full graph is still awaiting its patch');
    }
    let phase='first save';const misses=[];
    const snapshot=()=>({
     phase,source:revision,graph:index.fullSemanticSourceRevision,maintenance:index.sourceAcquisition.getMaintenanceRevision(),
     canonical:index.state.pages.get(journal.path)?.neighbours.has(target.path),
     preview:index.hostPreviewScopes.get(journal.path)?.pages.get(journal.path)?.neighbours.has(target.path),
     local:index.onDemandHostScopes.get(journal.path)?.pages.get(journal.path)?.neighbours.has(target.path),
     scoped:index.semanticScopes.get(journal.path)?.pagesByPath.get(journal.path)?.neighbours.has(target.path),
     selected:index.get(journal.path)?.neighbours.has(target.path),pendingBody:index.pendingBodyReadOwnerIsPresent(index.state),
     proof:index.cachedSnapshotPages.has(index.state.pages.get(journal.path))
    });
    const first=snapshot();
    const observe=()=>{if(!linked()&&misses.length<30)misses.push(snapshot())};
    off=index.subscribe(observe);offPresentation=index.subscribePresentation(observe);
    foreground=false;index.refreshHostActivity();ok(index.workScheduler.diagnostics().paused,'Inactive effort really paused');
    phase='first paused save';edit('## Notes\n\n[[Linked]] plus prose.',true);observe();resolve();observe();
    await new Promise(done=>setTimeout(done,60));
    phase='second paused save';edit('## Notes\n\n[[Linked]] plus another sentence.',true);observe();
    if('${mode}'==='eager')ok(!index.isSemanticWriteReady(journal.path,target.path),'Read continuity does not renew write authority');
    phase='resumed before resolve';foreground=true;index.refreshHostActivity();observe();
    if('${mode}'==='eager')await index.ensureVisibleSemanticRecovery(journal.path);else await prepare();
    observe();
    phase='resolved';resolve();observe();
    equal(misses,[],'Every read and publication kept the published wiki link; initial '+JSON.stringify(first));
    off();offPresentation();
    edit('## Notes\n\nLink removed.',false);f.app.metadataCache.resolvedLinks[journal.path]={};
    f.app.metadataCache.trigger('resolve',journal);index.refreshVisibleHostMetadataPreviews(journal.path);
    if('${mode}'==='eager'){
     ok(!index.state.pages.get(journal.path).neighbours.has(target.path),'Removal is a no-op for the still older full graph');
    }else await prepare();
    equal((await index.patchMarkdownPaths([journal.path])).outcome,'patched','Publish actual link removal');
    ok(!linked(),'Current removal remains observable');
    releasePatch?.();await index.sourceAcquisition.flush();index.acknowledgeHostPresentation();
    ok(!linked(),'Settled graph preserves the actual removal');
    return true;
   }finally{releasePatch?.();off?.();offPresentation?.();releaseDemand?.();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for(const folders of [false,true])for(const contributor of [false,true])for(const [label,mode,prime] of [['eager','eager',false],['eager-after-edit','eager',true],['on-demand','on-demand',false]])test((folders?'with folders ':'')+label+(contributor?' incoming contributor':' center')+': prose saves retain body ontology throughout changed/resolve and current replacement',async()=>{
  const browser=await chromiumHarness(bundle);
  try{
    await browser.evaluate(contributorBrowserInitialize);
    assert(await browser.evaluate(String.raw`(async()=>{
      const M=sourceModules,name='prose-scene-${label}',f=await fixture(name);let index,releaseDemand,release;
      try{
        const center=f.add('Center.md',${contributor}?'':'Parent:: [[Parent]]\n\nOriginal prose.'),parent=f.add('Parent.md',${contributor}?'Parent:: [[Center]]\n\nOriginal prose.':'');
        const edited=${contributor}?parent:center,target=${contributor}?center:parent,link=target.basename,original='Parent:: [['+link+']]\n\nOriginal prose.';
        // A second-hop owner is absent from the center's sparse host preview. Its count on
        // the neighbor must survive both source retirement and private body acquisition.
        const outside=f.add('Outside.md','Parent:: [[Parent]]');
        f.app.metadataCache.resolvedLinks[outside.path]={[parent.path]:1};
        const cachedLink={link,position:{start:{line:0,col:9,offset:9},end:{line:0,col:19,offset:19}}};
        f.metadata.get(edited.path).links=[cachedLink];f.app.metadataCache.resolvedLinks[edited.path]={[target.path]:1};
        f.app.vault.getName=()=>name;f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path===''||path==='/'?f.app.vault.getRoot():null);
        await f.acquire();ok(await f.acquisition.reconcile(),'Initial neutral authority');f.acquisition.close();
        const settings={...(${centerGateSettings.toString()})({showFolderNodes:${folders},showTagNodes:false,renderSiblings:false}),indexingMode:'${mode}',
          hierarchy:{hidden:[],parents:['Parent'],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},tagStyleList:[],showFullTagName:true,
          inferAllLinksAsFriends:false,inverseInfer:false,lastActivePath:center.path,pinnedNodes:[]};
        let revision=0;const plugin={app:f.app,settings,getIndexSourceRevision:()=>revision};
        index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
        if('${mode}'==='eager'){
          ok(await index.rebuild(),'Initial canonical graph');ok(await index.sourceAcquisition.flush(),'Initial source closure');
          index.cancelPendingPersistence();ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Warm input prepared outside observation');index.destroy();
          index=new M.GraphIndex(plugin,f.app);index.scheduleOrphanCleanup=()=>{};
          ok((await index.restorePersistedSnapshot([center.path],{deferEagerVocabulary:true})).restored,'Actual warm restoration');await index.waitForSnapshotHydration();
          equal(index.fieldCache.size,0,'Warm graph has no hot body-policy marker');
        }else ok(await index.initializeOnDemandBaseline(),'Local physical baseline');
        releaseDemand=index.acquireSemanticDemand(center.path);
        if('${mode}'==='on-demand')await index.ensureOnDemandCenter(center.path);else await index.ensureSemanticScope(center.path);
        if(${prime}){
          f.texts.set(edited.path,original+'First ordinary edit.');edited.stat.mtime++;edited.stat.size=f.texts.get(edited.path).length;
          f.app.vault.trigger('modify',edited);const previous=revision;revision++;f.app.metadataCache.trigger('changed',edited);
          index.refreshVisibleHostMetadataPreviews(edited.path,previous);await index.refreshVisibleMarkdownPath(edited.path);
          for(let n=0;n<100&&index.hasActiveSemanticPreparation();n++)await new Promise(resolve=>setTimeout(resolve,10));
        }
        const counts=()=>[center,parent].map(file=>Object.values(index.gateStats(index.get(file.path))).map(gate=>[gate.hasAny,gate.visibleCount]));
        counts();await index.onDemandGateLane;
        const read=()=>{const value=index.getNeighborhood(center.path);return value?{parents:value.parents.map(row=>row.page.path),children:value.children.map(row=>row.page.path),left:value.leftFriends.map(row=>row.page.path),right:value.rightFriends.map(row=>row.page.path),counts:counts()}:null;};
        const role=${contributor}?'children':'parents',before=read();equal(before[role].filter(path=>!${folders}||!path.startsWith('folder:')),['Parent.md'],'Body ontology initially present');
        let semanticEvents=0;const commits=[],publish=index.commitPreparedFile;
        index.commitPreparedFile=function(commit,...args){commits.push(commit.semanticChanged);return publish.call(this,commit,...args);};
        const samples=[],observe=()=>samples.push(read()),off=index.subscribe(()=>{semanticEvents++;observe();}),offPaint=index.subscribePresentation(observe);
        let entered;const gate=new Promise(resolve=>release=resolve),started=new Promise(resolve=>entered=resolve),parse=index.metadataParser.parse;
        index.metadataParser.parse=async function(text,...args){if(text.includes('Edited prose')){entered();await gate;}return parse.call(this,text,...args);};
        try{
          f.texts.set(edited.path,original+'Edited prose without changed links.');edited.stat.mtime++;edited.stat.size=f.texts.get(edited.path).length;
          f.app.vault.trigger('modify',edited);observe();
          const previous=revision;revision++;f.app.metadataCache.trigger('changed',edited);void index.refreshVisiblePresentation(edited.path);index.refreshVisibleHostMetadataPreviews(edited.path,previous);observe();
          const work=index.refreshVisibleMarkdownPath(edited.path);await Promise.race([started,new Promise(resolve=>setTimeout(resolve,80))]);
          await new Promise(resolve=>setTimeout(resolve,80));observe();
          f.app.metadataCache.trigger('resolve',edited);index.refreshVisibleHostMetadataPreviews(edited.path);void index.refreshVisiblePresentation(edited.path);observe();await new Promise(resolve=>setTimeout(resolve,80));observe();
          if('${mode}'==='on-demand'&&${contributor}){
            // Independent URL discovery can finish first, even for an owner with no URLs.
            // Exercise the real publication invalidation while body-only roles are private.
            const old=index.onDemandGateRevisions.get(edited.path)??0;
            index.publishUrlSearch(new Set([edited.path]));observe();
            equal(index.onDemandGateRevisions.get(edited.path),old+1,'URL discovery closes the old proof immediately');
            ok(!index.onDemandGateTasks.has(edited.path),'No host-only recount while the incoming body is private');
            const gate=index.gateStats(index.get(edited.path)).top;
            ok(!gate.complete&&gate.coverage==='cached','The retained numerical label has no current authority');
          }
          release();await work;for(let n=0;n<100&&(index.hasActiveSemanticPreparation()||index.onDemandTasks.size);n++)await new Promise(resolve=>setTimeout(resolve,10));observe();
          await index.onDemandGateLane;observe();
          const mismatches=samples.filter(value=>JSON.stringify(value)!==JSON.stringify(before));
          equal(mismatches,[],'No intermediate body-ontology removal or reclassification on prose-only save '+JSON.stringify({before,last:samples.at(-1),samples:samples.length,semanticEvents,commits}));
          // Scope readiness may notify readers independently; the file assessment itself must
          // retain its existing evidence/adjacency and must never publish a topology change.
          ok(commits.length>0&&commits.every(changed=>!changed),'Prose-only file commits are semantic no-ops');
          // Actual edits still pass through the same native observation and foreground owner.
          const edit=async(text,linked)=>{
            f.texts.set(edited.path,text);edited.stat.mtime++;edited.stat.size=text.length;
            f.metadata.get(edited.path).links=linked?[cachedLink]:[];
            f.app.metadataCache.resolvedLinks[edited.path]=linked?{[target.path]:1}:{};
            f.app.vault.trigger('modify',edited);const previous=revision;revision++;f.app.metadataCache.trigger('changed',edited);
            index.refreshVisibleHostMetadataPreviews(edited.path,previous);await index.refreshVisibleMarkdownPath(edited.path);
            for(let n=0;n<100&&(index.hasActiveSemanticPreparation()||index.onDemandTasks.size);n++)await new Promise(resolve=>setTimeout(resolve,10));
          };
          await edit('The link was removed.',false);equal(read()[role].filter(path=>!${folders}||!path.startsWith('folder:')),[],'Genuine relationship removal is published');
          await edit(original+'Restored relationship.',true);equal(read()[role].filter(path=>!${folders}||!path.startsWith('folder:')),['Parent.md'],'Genuine relationship restoration is published');
          ok(semanticEvents>=2,'Real relationship changes notify semantic consumers');
          return true;
        }finally{release();index.metadataParser.parse=parse;index.commitPreparedFile=publish;off();offPaint();}
      }finally{release?.();releaseDemand?.();index?.destroy();f.close();}
    })()`));
  }finally{await browser.cleanup();}
});
