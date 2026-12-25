/**
 * Real IndexedDB startup recovery through actual coordinator members and GraphIndex owners.
 * Native host facts and a deliberate optional snapshot-evidence fault are controlled; source
 * acquisition, persistence, semantic preparation and automatic notification are production code.
 * Hold publication on either side of referrer lookup to distinguish discovery from later edits.
 * Cold builds receive native edits at actual collector boundaries before publication and catch-up.
 * A saved preview stays navigable across a structural rejection or native rename while an
 * independently held restart comparison settles. A folder move covered by source adoption
 * leaves a reusable graph without scheduling a second full build. Mixed moves during relation
 * decoding and after a superseded page preview exercise native attachment removal, conflicting
 * basenames, overlapping parent and child notifications, attachment renames, file moves,
 * exact source takeover and same-size child replacement. Folder evidence must also survive
 * a rejected physical membership check, a cancelled private progressive build, and the gap
 * between complete cached presentation and source closure during a pending folder repair.
 * Delayed native resolution and missing cached metadata must wake the same startup owner.
 * A remembered center can disappear while a separate folder move survives with no canvas open.
 * A first-transaction rename can span multiple visible baselines and live URL edits.
 * Exercise the same recovery with a superseded root, a full sweep and a publication gap.
 * Resolve more owners than a repair batch can hold, keeping real edits, subsequent
 * dependencies and older saved signatures separate from verified unchanged observations.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import {contributorBrowserBundle, contributorBrowserInitialize} from './support/contributorBrowserFixture.mjs';
import {chromiumHarness} from './support/browserTypeScript.mjs';
import {hostOracle, collect} from './support/cachedSourceFixture.mjs';
import {fullCenterIndex, currentNeighborhoodView, centerGateSettings} from './support/requestedCenterGateFixture.mjs';
import {startupSourceCoordinatorSource} from './support/startupSourceCoordinator.mjs';

const bundle = await contributorBrowserBundle(['src/main.ts', 'src/index/GraphIndex.ts', 'src/index/GraphBuilder.ts',
  'src/index/IndexSnapshot.ts', 'src/core/graph/compiler.ts', 'src/adapters/obsidian/metadataSourceCollector.ts',
  'src/adapters/obsidian/ontologySourceCollector.ts', 'src/adapters/obsidian/startupDiagnostics.ts'], {'src/main.ts': startupSourceCoordinatorSource({nativeEvents:true})});

/** The real startup coordinator must keep a concurrent edit on the cached-patch path. */
for(const {early=false,storageFailure=false,burst} of [{early:false},{early:true},{storageFailure:true},{burst:'warm'},{burst:'stale'},{burst:'closure'}])test('an Excalidraw Markdown embed save '+(early?'before preparation admission':'during warm hydration')+(storageFailure?' with a transient shared connection failure':'')+(burst?' with repeated observed saves ('+burst+')':'')+' never admits a competing full compiler',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('drawing-embed-warm-hydration'),assert=Object.assign((v,m)=>ok(v,m),{equal});
   const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
   let initial,index,release;try{
    f.text=f.texts;f.app.vault.getName=()=> 'drawing-embed-warm-hydration';f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
    f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('Drawing.md','',{'excalidraw-plugin':'parsed'});
    await f.acquire();ok(await f.acquisition.reconcile(),'Genuine durable source baseline');
    const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:${burst?"['Right']":"[]"},previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
    const view=centerGateSettings({showFolderNodes:false}),settings={indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',pinnedNodes:[]};
    initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
    const fingerprints=new Map(),builder=new M.GraphBuilder(initial.plugin,f.app,new Map(),initial.metadataParser,f.cache,()=>true,fingerprints);
    const compiled=await builder.build({acquireSources:false});ok(compiled,'Full compiler provides genuine saved fingerprints');initial.state=compiled;
    ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},[...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page,fingerprints.get(page.path))),[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item))),'Genuine complete cached graph');
    initial.destroy();initial=null;f.acquisition.close();
    const p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,metadataStabilized:true,startupIndexPolicy:{device:'desktop',beforeView:true,mode:'eager'},supportEvents:{record(){}},notifyIndexStatus(){},hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md'],registerReactiveIndexListeners(){}});
    p.startupDiagnostics=new M.StartupDiagnostics();p.startupDiagnostics.begin(false);index=new M.GraphIndex(p,f.app,${early});p.index=index;index.scheduleOrphanCleanup=()=>{};
    let injected=false,builds=0;const prepare=index.preparePresentationPublication,rebuild=index.rebuild,failures=[],failure=index.recordSnapshotHydrationFailure;
    index.recordSnapshotHydrationFailure=function(...args){if(args[1]==='publication-superseded')failures.push({phase:this.snapshotHydrationDiagnostics.phase,window:this.snapshotForegroundWindow?{...this.snapshotForegroundWindow,paths:[...this.snapshotForegroundWindow.paths]}:null,demand:this.onDemandTasks.size,baseline:!!this.onDemandBaselineTask});return failure.apply(this,args);};
    index.rebuild=function(...args){builds++;return rebuild.apply(this,args);};
    let storageInterrupted=false;
    if(${!!storageFailure}){
     const open=index.indexedDb.open;
     index.indexedDb.open=async function(...args){
      const db=await open.apply(this,args);
      if(db&&!storageInterrupted&&index.snapshotHydrationDiagnostics.phase==='pages'){
       storageInterrupted=true;
       // A real unowned request AbortError exercises the shared owner's genuine failure/backoff.
       // No storage API, native error, deadline or cache payload is fabricated.
       const tx=db.transaction('meta','readwrite');tx.objectStore('meta').get('active');
       await new Promise(resolve=>{tx.onabort=resolve;tx.abort();});
       equal(await open.apply(this,args),null,'Actual native fault puts the shared connection in backoff');
       return null;
      }
      return db;
     };
    }
    if(${early}){
     injected=true;const file=f.files.get('Drawing.md');f.texts.set(file.path,'![Video](https://youtu.be/warm-drawing)');file.stat.mtime++;file.stat.size++;file.stat.ctime++;
     p.indexDirty=true;p.indexDirtyRevision++;p.dirtyMarkdownPaths.add(file.path);p.indexBacklogReasons.add('metadata:changed');index.observeDeferredHostChange(file,true);
    }
    index.preparePresentationPublication=async function(...args){if(!injected&&this.snapshotHydrationDiagnostics.phase==='preview-search'&&this.snapshotHydrationDiagnostics.pages>0){
     injected=true;const file=f.files.get('Drawing.md');f.texts.set(file.path,'![Video](https://youtu.be/warm-drawing)');file.stat.mtime++;file.stat.size++;file.stat.ctime++;
     p.indexDirty=true;p.indexDirtyRevision++;p.dirtyMarkdownPaths.add(file.path);p.indexBacklogReasons.add('metadata:changed');f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);
    }return prepare.apply(this,args);};
    let saves=0;
    if(${!!burst}){
     const file=f.files.get('Drawing.md');
     if(${burst==='stale'})file.stat.mtime++;
     // Use the real production Vault listener. A raw, unobserved change must still
     // invalidate a candidate even when its native identity has been seen before.
     p.registerEvent=()=>{};p.installInitialUrlListeners();
     if(${burst==='closure'}){
      const source=index.sourceAcquisition,flush=source.flush;
      source.flush=async function(...args){
       if(index.restoredPatchNeedsSourceClosure&&saves===3){
        const previous=p.indexDirtyRevision++;
        f.texts.set(file.path,'Right:: [[B]]\\n![Video](https://youtu.be/warm-drawing)\\n'+(++saves));
        file.stat.mtime++;file.stat.size++;
        f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);
        index.refreshVisibleHostMetadataPreviews(file.path,previous);
       }
       return flush.apply(this,args);
      };
     }
     const evidence=index.indexedDb.iterateSnapshotEvidence;
     index.indexedDb.iterateSnapshotEvidence=async function(...args){
      for(const field of ['Friends','Right','Friends']){
       const previous=p.indexDirtyRevision++;
       f.texts.set(file.path,field+':: [[B]]\\n![Video](https://youtu.be/warm-drawing)\\n'+(++saves));
       file.stat.mtime++;file.stat.size++;
       f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);
       index.refreshVisibleHostMetadataPreviews(file.path,previous);
       ok(!index.publicApiCoverage().complete,'A visible snapshot cannot certify a pending edit');
      }
      return evidence.apply(this,args);
     };
    }
    const readStart=f.reads.length;
    release=index.acquireSemanticDemand('A.md');await p.startIndexPreparation();
    if(${!!storageFailure})ok(storageInterrupted,'Real connection failure occurred before the first snapshot chunk');
    ok(injected&&p.initialIndexComplete&&index.isFullSnapshotHydrated(),'Actual startup coordinator reaches complete graph authority: '+JSON.stringify({injected,builds,hydration:index.getSnapshotHydrationDiagnostics(),decisions:index.getIndexDiagnostics()}));
    equal(builds,0,'Source adoption must not turn this saved-note edit into a full compiler pass: '+JSON.stringify({failures,hydration:index.getSnapshotHydrationDiagnostics(),decisions:index.getIndexDiagnostics(),source:index.getIndexRecoveryDiagnostics().source}));
    ok(index.get('Drawing.md').neighbours.has('https://youtu.be/warm-drawing'),'Embed is present after coordinator completion');ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Unchanged relationship remains');
    const work=p.startupDiagnostics.snapshot().sessionWork;equal(work.fullBuildStarts,0,'No full build admission');equal(work.sourceInventoryPasses,0,'No global source inventory');
    equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No hidden source-based full compiler');
    if(${!!burst}){
     const diagnostic=index.getSnapshotHydrationDiagnostics();
     equal(saves,${burst==='closure'?4:3},'Only one evidence pass');equal(diagnostic.attempts,1,'Retain already decoded pages and relations');
     equal(diagnostic.route,'full-snapshot','Repair compatible acceleration');
     equal(diagnostic.observedSaves,4,'Four genuine save observations');equal(diagnostic.editedFiles,1,'Coalesce one physical owner');
     const relation=index.get('Drawing.md').neighbours.get('B.md');
     ok(${burst==='closure'}?relation?.isRightFriend:relation?.isLeftFriend,'Latest body-defined role is published');
     equal(index.snapshotForegroundWindow,null,'Release all temporary edit receipts');
    }
    if(${!!storageFailure}){
     const connection=index.indexedDb.getStorageDiagnostics(),reads=f.reads.slice(readStart);
     equal(connection.snapshotRetries,1,'Only one existing connection recovery interval is joined');equal(connection.snapshotRecoveries,1,'Original cache stream resumes with a healthy handle');
     equal(connection.lastFailure.cause,'database-error','Native failing request remains attributable after recovery');equal(connection.lastFailure.errorName,'AbortError','Native error class survives');
     ok(reads.length<=2&&reads.every(path=>path==='A.md'||path==='Drawing.md'),'Unavailable point caches may fall back only for the demanded center and edited owner: '+JSON.stringify(reads));
    }else if(${burst==='closure'}){
     const reads=f.reads.slice(readStart);ok(reads.length>0&&reads.every(path=>path==='Drawing.md'),'Only the edited drawing is read during closure');
    }else equal(index.getSourceAcquisitionCounters().vaultReads,1,'Only the edited drawing is read');return true;
   }finally{release?.();initial?.destroy();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Offline sync changes must not put a complete cached graph behind an unrelated all-owner audit. */
for(const boundary of ['before-pages','after-pages'])for(const save of [false,true])test('a new note and foreground source publications during stale-cache page loading retain finite recovery ('+boundary+', save='+save+')',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('new-note-during-stale-pages'),assert=Object.assign((v,m)=>ok(v,m),{equal});
   const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
   let initial,index,release;try{
    f.text=f.texts;f.app.vault.getName=()=> 'new-note-during-stale-pages';f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
    f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('Drawing.md','',{'excalidraw-plugin':'parsed'});
    await f.acquire();ok(await f.acquisition.reconcile(),'Genuine durable source baseline');
    const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
    const view=centerGateSettings({showFolderNodes:false}),settings={indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',pinnedNodes:[]};
    initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
    ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},[...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page)),[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item))),'Genuine complete cached graph');
    initial.destroy();initial=null;f.acquisition.close();
    f.add('C.md',${save}? '':'**Source**:: ![Video](https://youtu.be/new-note)');
    const drawing=f.files.get('Drawing.md');f.texts.set(drawing.path,'![Same video](https://youtu.be/new-note)');drawing.stat.mtime++;
    const p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,metadataStabilized:true,startupIndexPolicy:{device:'desktop',beforeView:true,mode:'eager'},supportEvents:{record(){}},notifyIndexStatus(){},hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md'],registerReactiveIndexListeners(){}});
    p.startupDiagnostics=new M.StartupDiagnostics();p.startupDiagnostics.begin(false);index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
    let injected=0,builds=0,injectionError;const pages=index.indexedDb.iterateSnapshotPages,rebuild=index.rebuild;
    index.rebuild=function(...args){builds++;return rebuild.apply(this,args);};
    index.indexedDb.iterateSnapshotPages=async function(...args){
     const result=${JSON.stringify(boundary)}==='after-pages'?await pages.apply(this,args):undefined;
     if(index.snapshotHydrationDiagnostics.phase==='pages'&&injected<2){
      while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()]);
      if(${save}&&injected===0){const file=f.files.get('C.md');f.texts.set(file.path,'**Source**:: ![Video](https://youtu.be/new-note)');file.stat.mtime++;file.stat.size++;p.indexDirtyRevision++;f.app.vault.trigger('modify',file);}
      // These are real source commits while the optional saved graph is awaiting storage.
      // Native input is already in the captured inventory; source acquisition must still fence it.
      const path=++injected===1?'C.md':'Drawing.md';
      try{equal((await index.patchMarkdownPaths([path])).outcome,'patched','Foreground source commits during cache loading');}catch(error){injectionError=String(error);throw error;}
     }
     return ${JSON.stringify(boundary)}==='after-pages'?result:pages.apply(this,args);
    };
    release=index.acquireSemanticDemand('A.md');await p.startIndexPreparation();
    ok(injected>0,'Actual cache-page boundary was exercised');ok(!injectionError,'Foreground injection: '+injectionError);
    equal(builds,0,'Known foreground commits must not discard a compatible graph and replay every source: '+JSON.stringify({injected,hydration:index.getSnapshotHydrationDiagnostics(),decisions:index.getIndexDiagnostics()}));
    ok(p.initialIndexComplete&&index.isFullSnapshotHydrated(),'Actual coordinator closes finite cached repair');
    ok(index.get('C.md').neighbours.has('https://youtu.be/new-note'),'Created note includes its embed');
    ok(index.get('Drawing.md').neighbours.has('https://youtu.be/new-note'),'Edited note includes the same embed');
    ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Unchanged relationship survives');
    equal(p.startupDiagnostics.snapshot().sessionWork.sourceInventoryPasses,0,'No global source inventory');return true;
   }finally{release?.();initial?.destroy();index?.destroy();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

for (const {legacy,alias,discovery,ahead,rename,bookkeeping} of [{legacy:true,alias:false},{legacy:false,alias:false},{legacy:false,alias:true},{legacy:false,alias:false,discovery:true},{legacy:false,alias:true,ahead:true},{legacy:false,alias:false,ahead:true,rename:true},{legacy:false,alias:false,bookkeeping:true},{legacy:false,alias:false,bookkeeping:"before-edit"},{legacy:false,alias:false,bookkeeping:"during-edit"},{legacy:false,alias:false,bookkeeping:"during-mutation"},{legacy:false,alias:false,bookkeeping:"busy",discovery:true},{legacy:false,alias:false,bookkeeping:"structure"},{legacy:false,alias:false,bookkeeping:"interval"}]) test(`stale compatible graph repairs ${rename?'a rename and its referrer':alias ? 'an alias and its referrer' : 'one offline edit'} without rebuilding${legacy ? ' while a legacy audit is held' : ' using unchanged-owner certificates'}${discovery?' after native startup discovery':''}${ahead?' with newer durable sources':''}${bookkeeping?' after coordinator bookkeeping '+bookkeeping:''}`,async()=>{
 const browser=await chromiumHarness(bundle);
 try{
  await browser.evaluate(contributorBrowserInitialize);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('sync-stale-warm-graph'),assert=Object.assign((v,m)=>ok(v,m),{equal});
   const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},currentNeighborhoodView=${currentNeighborhoodView.toString()},centerGateSettings=${centerGateSettings.toString()};
   let initial,index,oracle,unlock,preparation,cleanupFence=()=>{};
   try{
    f.text=f.texts;f.app.vault.getName=()=> 'sync-stale-warm-graph';
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
    f.add('Audit.md','');f.add('A.md',${Boolean(alias||rename)}?'Friends:: [[oldAlias]]':'Friends:: [[B]]');f.add('B.md','',{aliases:['oldAlias']});
    const resolve=f.app.metadataCache.getFirstLinkpathDest;
    f.app.metadataCache.getFirstLinkpathDest=(literal,...args)=>resolve(literal,...args)??[...f.files.values()].find(file=>f.metadata.get(file.path)?.frontmatter.aliases?.includes(literal))??null;
    await f.acquire();ok(await f.acquisition.reconcile(),'Seed complete sources');
    const semantic={hierarchy:{hidden:[],parents:[],children:['Children'],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
    const view=centerGateSettings({showFolderNodes:false}),settings={indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',pinnedNodes:[]};
    initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
    ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},
      [...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page)),[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item))),'Seed complete graph');
    initial.destroy();initial=null;f.acquisition.close();
    if(${legacy})await edit(await f.cache.open(),['meta'],tx=>tx.objectStore('meta').delete('source-host-observation:Audit.md'));
    if(${Boolean(rename)}){f.files.delete('B.md');f.metadata.delete('B.md');f.add('Renamed.md','',{aliases:['oldAlias']});}
    else{const a=f.files.get(${alias}?'B.md':'A.md');if(${alias})f.metadata.get(a.path).frontmatter.aliases=['newAlias'];else f.texts.set(a.path,'Children:: [[B]]');a.stat.mtime++;}
    if(${Boolean(ahead)}){const newer=new M.ObsidianSourceAcquisition(f.app,f.cache,async text=>M.parseBodyMetadata(text));try{ok(await newer.reconcile(),'Prior lifetime already persisted the updated source facts');}finally{newer.close();}}
    const p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,metadataStabilized:true,startupIndexPolicy:{device:'desktop',beforeView:true,mode:'eager'},supportEvents:{record(){}},notifyIndexStatus(){},
      hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md'],registerReactiveIndexListeners(){}});
    p.startupDiagnostics=new M.StartupDiagnostics();p.startupDiagnostics.begin(false);
    index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
    if(${Boolean(discovery)}){
     p.layoutReady=false;p.register=release=>{cleanupFence=release;};p.installPreRestoreChangeFence();
     for(const file of f.files.values())f.app.vault.trigger('create',file);
     p.layoutReady=true;
    }
    index.rebuild=()=>{throw Error('Compatible offline delta must not compile the full source graph; patch='+index.hasIncrementalRestorePatch()+' decisions='+JSON.stringify(index.getIndexDiagnostics()));};
    const source=index.sourceAcquisition,inspect=source.repository.inspectWithLocalDependencies;
    // Sample the real evidence boundary. Repair can join an existing source owner, but a
    // single stale note cannot renew write authority while its dependencies are unsettled.
    let sawRepairPreview=false;
    const evidence=index.indexedDb.iterateSnapshotEvidence;
    index.indexedDb.iterateSnapshotEvidence=/** Observe only this index's actual reader. */ function(...args){
     if(!${Boolean(legacy||rename||discovery||bookkeeping||ahead||alias)}){
      sawRepairPreview=source.isInventoryEnabled()&&index.get('A.md')?.neighbours.has('B.md');
      ok(!index.publicApiCoverage().complete,'Preview before evidence is read-only');
     }
     return evidence.apply(this,args);
    };
    let entered;const reached=new Promise(done=>entered=done),held=new Promise(done=>unlock=done);
    source.repository.inspectWithLocalDependencies=async function(...args){if(${legacy}&&args[0]==='Audit.md'){entered();await held;}return inspect.apply(this,args)};
    preparation=p.startIndexPreparation(!${Boolean(bookkeeping)});if(${legacy})await reached;
    const end=Date.now()+2000;while(!index.isFullSnapshotHydrated()&&Date.now()<end)await new Promise(done=>setTimeout(done,10));
    ok(index.isFullSnapshotHydrated(),'Compatible cached graph must hydrate before unrelated source validation finishes');
    if(${legacy}){
     ok(!source.hasSemanticDependencies()&&!p.initialIndexComplete,'Cached hydration cannot certify the changed graph');
     ok(!index.publicApiCoverage().complete,'Changed cached graph remains explicitly incomplete');
    }
    ok(index.get('A.md')?.neighbours.has('B.md'),'Cached relationships remain readable');
    unlock();await preparation;
    if(${Boolean(bookkeeping)}){
      const change=()=>{const file=f.files.get('A.md');file.stat.mtime++;f.texts.set(file.path,'Friends:: [[B]]');f.app.vault.trigger('modify',file);p.indexDirtyRevision++;};
      p.indexDirtyRevision++;p.indexBacklogReasons.add('interval');
      if(${JSON.stringify(bookkeeping)}==='before-edit')change();
      if(${JSON.stringify(bookkeeping)}==='structure'){f.add('New.md','');index.invalidateHostStructure();}
      if(${JSON.stringify(bookkeeping)}==='during-edit'){
        const select=source.snapshotResolutionSources;source.snapshotResolutionSources=async function(...args){
          source.snapshotResolutionSources=select;
          const result=await select.apply(this,args);change();return result;
        };
      }
      if(${JSON.stringify(bookkeeping)}==='during-mutation'){
        const patch=M.GraphBuilder.prototype.patchMarkdownFiles;
        M.GraphBuilder.prototype.patchMarkdownFiles=async function(...args){
          M.GraphBuilder.prototype.patchMarkdownFiles=patch;
          const result=await patch.apply(this,args);change();return result;
        };
      }
      if(['during-mutation','structure'].includes(${JSON.stringify(bookkeeping)})){
        p.performRebuild=async()=>{throw Error('One offline edit must reconcile the compatible graph without a full rebuild');};
        let rejected=false;try{await p.finishStartupIndexPreparation();}catch(error){rejected=String(error).includes('without a full rebuild');}
        // The fixture's fail-fast full-builder is the expected conservative fallback here.
        // Its actual error text describes the protected non-race route.
        ok(rejected,'A newer edit after patch publication or native topology must take the conservative fallback');
        ok(!index.publicApiCoverage().complete,'Retired repair remains incomplete');return true;
      }
      if(${JSON.stringify(bookkeeping)}==='busy'){
        const patch=M.GraphBuilder.prototype.patchMarkdownFiles;
        let release,entered;
        const held=new Promise(done=>release=done),started=new Promise(done=>entered=done);
        M.GraphBuilder.prototype.patchMarkdownFiles=async function(...args){
          M.GraphBuilder.prototype.patchMarkdownFiles=patch;entered();await held;return patch.apply(this,args);
        };
        p.indexBacklogReasons.add('startup:initial-index');
        const writer=index.patchMarkdownPaths(['Audit.md']);
        try {
          await started;
          await p.finishStartupIndexPreparation();
          await p.performRebuild(false,false,'interval',false);
          ok(index.isBuilding()&&index.hasIncrementalRestorePatch(),'A visible source owns the only live writer');
          const diagnostics=index.getSnapshotHydrationDiagnostics();
          equal(diagnostics.firstRepairBlock,'busy','Writer contention is distinguishable from a failed repair');
          equal(diagnostics.repairDeferrals,1,'An interval cannot readmit the same busy writer');
          ok(!p.initialIndexComplete&&!index.publicApiCoverage().complete,'Deferral grants no readiness');
          equal(p.rebuildTimer,null,'No timer polls the active writer');
        } finally {release();M.GraphBuilder.prototype.patchMarkdownFiles=patch;}
        equal((await writer).outcome,'patched','Actual foreground publication releases the deferred owner');
      }else if(${JSON.stringify(bookkeeping)}==='interval'){
        let entered,release;const reached=new Promise(done=>entered=done),held=new Promise(done=>release=done),repair=index.reconcileRestoredSnapshot;
        index.reconcileRestoredSnapshot=async function(...args){entered();await held;return repair.apply(this,args);};
        p.pruneMissingDirtyMarkdownPaths=()=>{};p.hasVisibleKplexSurface=()=>true;p.scheduleRebuild=()=>{};
        const finishing=p.finishStartupIndexPreparation();await reached;
        let settled=false;const catchup=M.StartupSourceCoordinator.prototype.performRebuild.call(p,false,false,'interval',false).finally(()=>settled=true);
        // Attach a rejection observer immediately; an old competing full builder must fail the
        // test, without leaving an unhandled promise while its actual owner is held.
        catchup.catch(()=>{});
        try{await new Promise(done=>setTimeout(done,30));ok(!settled,'Periodic catch-up must join the held initial repair');}
        finally{release();await finishing;await catchup;}
      }else{
        await p.finishStartupIndexPreparation();
        if(${JSON.stringify(bookkeeping)}==='during-edit'){
          ok(index.hasIncrementalRestorePatch()&&!p.initialIndexComplete&&!index.publicApiCoverage().complete,
            'An edit before patch mutation invalidates only this attempt, preserving the finite repair');
          await p.performRebuild(false,false,'view-visible',false);
        }
      }
    }
    await source.flush();
    // The opted-in closed-canvas coordinator now owns its ordinary coalesced follow-up.
    // Wait for that real timer/patch owner; a full compiler still throws below.
    const backlogEnd=Date.now()+4000;
    while(p.rebuildTimer!==null||p.rebuildTask||p.initialIndexTask&&!p.initialIndexComplete){ok(Date.now()<backlogEnd,'Finite background backlog settles');await new Promise(done=>setTimeout(done,20));}
    ok(p.initialIndexComplete&&index.publicApiCoverage().complete,'Source audit eventually closes real current graph');
    if(['busy','during-edit'].includes(${JSON.stringify(bookkeeping)})){
      const diagnostics=index.getSnapshotHydrationDiagnostics();
      equal(diagnostics.firstRepairBlock,${JSON.stringify(bookkeeping)}==='busy'?'busy':'source-pending','The first block remains observable');
      equal(diagnostics.repairAttempts,2,'One release and one successful finite repair');
      equal(diagnostics.repairDeferrals,1,'No repeated busy polling or duplicate retries');
    }
    if(!p.indexDirty){
      const persistence=index.getSnapshotPersistenceDiagnostics();
      ok(!persistence.pending,'A coherent completed startup must not leave a delayed cache save');
      ok(['running','complete'].includes(persistence.writer.outcome),'Startup starts its required write immediately');
    }
    equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No full source-graph compilation is hidden behind startup adoption');
    if(!${Boolean(legacy||rename||discovery||bookkeeping||ahead||alias)}){
     ok(sawRepairPreview,'A single offline edit starts source verification with the navigable preview before evidence');
     const d=index.getSnapshotHydrationDiagnostics();
     ok(d.repairAttempts===1&&d.repairSourceWaitMs>=0&&d.repairLookupMs>=0&&d.repairPatchMs>=0,'Separate source closure, lookup and application');
    }
    if(${Boolean(discovery)}){equal(p.dirtyMarkdownPaths.size,0,'Covered native discovery does not queue every note again');ok(!p.indexBacklogReasons.has('vault:create')&&!p.indexBacklogReasons.has('vault:create-markdown'),'No discovery-only structural rebuild remains');ok(!p.indexDirty,'Startup is genuinely settled after finite repair');}
    if(!${legacy})equal(p.startupDiagnostics.snapshot().sessionWork.sourceInventoryPasses,0,'Only the changed owner and its dependents are repaired');
    oracle=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
    for(const path of f.files.keys())equal(currentNeighborhoodView(index,path),currentNeighborhoodView(oracle,path),'Current full-compiler parity: '+path);
    return true;
   }finally{unlock?.();if(preparation)await preparation.catch(()=>{});cleanupFence();index?.destroy();initial?.destroy();oracle?.destroy();f.close();}
  })()`),true);
 }finally{await browser.cleanup();}
});

test('warm placeholder edits publish before the initial source audit finishes', async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('warm-edit-during-source-audit');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},currentNeighborhoodView=${currentNeighborhoodView.toString()},centerGateSettings=${centerGateSettings.toString()};
      let initial,index,oracle,release,unlock,admission,releaseUrls;
      const until=async(predicate,message)=>{const end=Date.now()+2000;while(!predicate()){ok(Date.now()<end,message);await new Promise(done=>setTimeout(done,10));}};
      try {
        f.text=f.texts;f.app.vault.getName=()=> 'warm-edit-during-source-audit';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        f.add('Audit.md','');f.add('A.md','Friends:: [[B]]');f.add('B.md','');
        await f.acquire();ok(await f.acquisition.reconcile(),'Seed complete durable source dependencies');
        const semantic={hierarchy:{hidden:[],parents:[],children:['Children'],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const view=centerGateSettings({showFolderNodes:false}),settings={indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',pinnedNodes:[]};
        initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page)),[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item))),'Save genuine complete graph');
        initial.destroy();initial=null;f.acquisition.close();
        // Exercise legacy/recovery priority deliberately: unchanged current certificates otherwise
        // avoid the all-owner audit that this test must hold while the foreground edit commits.
        await edit(await f.cache.open(),['meta'],tx=>tx.objectStore('meta').delete('source-host-observation:Audit.md'));
        const p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,
          startupIndexPolicy:{device:'desktop',beforeView:true,mode:'eager'},supportEvents:{record(){}},notifyIndexStatus(){},
          hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md'],registerReactiveIndexListeners(){},
          performRebuild:async()=>{throw Error('Warm edits must not rebuild');}});
        p.startupDiagnostics=new M.StartupDiagnostics();p.startupDiagnostics.begin(false);
        index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
        let entered;const reached=new Promise(done=>entered=done),held=new Promise(done=>unlock=done);
        const source=index.sourceAcquisition,inspect=source.repository.inspectWithLocalDependencies;
        source.repository.inspectWithLocalDependencies=async function(...args){if(args[0]==='Audit.md'){entered();await held;}return inspect.apply(this,args);};
        const urlsHeld=new Promise(done=>releaseUrls=done),readUrls=index.indexedDb.readUrlOwners;
        index.indexedDb.readUrlOwners=async function(...args){await urlsHeld;return readUrls.apply(this,args);};
        release=index.acquireSemanticDemand('A.md');admission=p.startIndexPreparation();await admission;await reached;
        ok(p.initialIndexComplete&&index.isFullSnapshotHydrated(),'Warm graph is ready while the actual source audit is held');
        ok(source.inventory&&!source.hasSemanticDependencies(),'The initial source audit has not granted global source authority');
        ok(source.canPrepareWarmMaintenance(),'The real warm snapshot admits a physically authenticated dependency baseline');
        const work=p.startupDiagnostics.snapshot().sessionWork,reads=f.reads.length;
        const a=f.files.get('A.md');f.texts.set(a.path,'Friends:: [[B]]\\nChildren:: [[Ghost]]');a.stat.mtime++;f.app.vault.trigger('modify',a);
        try{await until(()=>index.get(a.path)?.neighbours.has('Ghost'),'Placeholder creation must publish before the unrelated source audit resumes');}
        catch(error){throw Error(error.message+' '+JSON.stringify({warm:source.canPrepareWarmMaintenance(),ready:source.hasSemanticDependencies(),revision:source.warmMaintenanceRevision,maintenance:source.maintenanceRevision,
          authority:source.localDependencyAuthorityReady,known:source.pendingKnownFiles.size,keys:source.pendingResolutionKeys.size,task:!!index.eagerGraphMaintenanceTask,
          diagnostics:index.getIndexDiagnostics(),source:source.getDiagnostics(),scheduler:index.getWorkPriorityDiagnostics()}));}
        equal(index.publicApiCoverage(),{scope:'global',complete:true,pending:false},'Known edit restores complete graph coverage while the audit remains held');
        ok(source.inventory,'Urgent work did not finish or replace the held audit');
        equal(source.localDependenciesReady,false,'Urgent repair does not mark the broad audit complete');
        equal(source.localDependencyAuthorityReady,false,'Warm repair does not replace broad audit authority');
        f.texts.set(a.path,'Friends:: [[B]]');a.stat.mtime++;f.app.vault.trigger('modify',a);
        await until(()=>!index.get(a.path)?.neighbours.has('Ghost')&&index.publicApiCoverage().complete,'Placeholder deletion must publish before the audit resumes');
        const counts=index.getSourceAcquisitionCounters(),requests=index.getSemanticPreparationDiagnostics().requested;
        const other=index.acquireSemanticDemand('B.md');try{await index.ensureSemanticScope('B.md');}finally{other();}
        equal(index.getSourceAcquisitionCounters(),counts,'Later navigation adds no acquisition work');
        equal(index.getSemanticPreparationDiagnostics().requested,requests,'Later navigation does not reconstruct a neighborhood');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'Urgent changes never rebuild the graph');
        equal(p.startupDiagnostics.snapshot().sessionWork.nodeCatalogStarts,work.nodeCatalogStarts,'No duplicate node catalog');
        equal(f.reads.slice(reads).filter(path=>path!=='A.md'),[],'Urgent work never reads an unrelated note body');
        unlock();releaseUrls();await source.flush();
        await until(()=>index.publicApiCoverage().complete&&!index.eagerGraphMaintenanceTask,'Normal source audit drains after urgent publication');
        oracle=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
        for(const path of f.files.keys())equal(currentNeighborhoodView(index,path),currentNeighborhoodView(oracle,path),'Final full-compiler parity: '+path);
        return true;
      }finally{unlock?.();releaseUrls?.();release?.();index?.destroy();initial?.destroy();oracle?.destroy();if(admission)await admission.catch(()=>{});f.close();}
    })()`), true);
  } finally {await browser.cleanup();}
});

test('eager warm graph admission completes before held optional URL replay',async()=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('eager-url-startup-priority');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
      let initial,index,release,unlock,admission;
      try{
        f.text=f.texts;f.app.vault.getName=()=> 'eager-url-startup-priority';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('C.md','');await f.acquire();ok(await f.acquisition.reconcile(),'Current durable source facts');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const view=centerGateSettings({showFolderNodes:false}),settings={indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',pinnedNodes:[]};
        initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page)),[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item))),'Genuine complete warm graph');
        initial.destroy();initial=null;f.acquisition.close();
        const phaseFacts=[],p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,
          startupIndexPolicy:{device:'desktop',beforeView:true,mode:'eager'},supportEvents:{record(){}},
          /** Keep ordinary record notifications throttled; every real phase must still reach UI listeners. */
          notifyIndexStatus(){const phase=p.startupDiagnostics.progress('hydration')?.phase;if(phase)phaseFacts.push([phase,index.getSnapshotHydrationDiagnostics().phase]);p.lastStartupProgressNotification=performance.now()+10000;},
          hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},
          startupGraphSeedPaths:()=>['A.md'],registerReactiveIndexListeners(){},performRebuild:async()=>{throw Error('Healthy warm graph cannot rebuild');}});
        p.startupDiagnostics=new M.StartupDiagnostics();p.startupDiagnostics.begin(false);
        index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
        let urlStarted=false;const held=new Promise(done=>unlock=done),read=index.indexedDb.readUrlOwners;
        index.indexedDb.readUrlOwners=async function(...args){urlStarted=true;await held;return read.apply(this,args);};
        release=index.acquireSemanticDemand('A.md');admission=p.startIndexPreparation();
        const completed=await Promise.race([admission.then(()=>true),new Promise(done=>setTimeout(()=>done(false),2000))]);
        ok(completed,'Actual startup must finish healthy graph hydration before optional URL replay can hold P3');
        ok(p.initialIndexComplete&&index.isFullSnapshotHydrated(),'Complete graph is naturally ready');
        for(const phase of ['preview','pages','relations','preview-search','evidence','promote'])ok(phaseFacts.some(row=>row[0]===phase),'Actual hydration phase must bypass per-record throttling: '+phase);
        ok(phaseFacts.every(row=>row[0]===row[1]),'Listeners observe complete current phase facts, never the previous diagnostic phase');
        equal(index.publicApiCoverage(),{scope:'global',complete:true,pending:false},'Global navigation does not wait for URL owner replay');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'Warm admission does not fall back to a build');
        ok(urlStarted,'Optional URL work still starts after initial graph completion');
        equal(index.getWorkPriorityDiagnostics().active[1],0,'No current-node lease is retained while joining optional work');
        const a=f.files.get('A.md');f.texts.set(a.path,'Friends:: [[C]]');a.stat.mtime++;f.app.vault.trigger('modify',a);
        const settled=await Promise.race([index.sourceAcquisition.flush().then(()=>true),new Promise(done=>setTimeout(()=>done(false),2000))]);
        ok(settled,'Known source maintenance must finish while optional URL replay remains held');
        index.retryEagerGraphMaintenance();while(index.eagerGraphMaintenanceTask)await index.eagerGraphMaintenanceTask;
        ok(index.get(a.path).neighbours.get('C.md')?.isLeftFriend,'Native edit publishes through normal graph catch-up ahead of optional URL work');
        equal(index.publicApiCoverage(),{scope:'global',complete:true,pending:false},'Native edit regains global coverage before held optional work completes');
        return true;
      }finally{unlock?.();release?.();if(index){index.plugin.unloading=true;index.destroy();}if(admission)await admission.catch(()=>{});initial?.destroy();f.close();}
    })()`),true);
  }finally{await browser.cleanup();}
});

/** Interleave actual native source observations at the read boundary of the private startup compiler. */
for (const event of ['progressive','progressive-late','before-owner','after-host','after-notes','stat-drift','tags',
  'host-drift','topology','policy','unowned','same-source']) {
 test('cold startup isolates unrelated Markdown events and fences unsafe drift: '+event, async () => {
  const browser=await chromiumHarness(bundle);try {
   await browser.evaluate(contributorBrowserInitialize);
   assert.equal(await browser.evaluate(`(async()=>{
    const M=sourceModules,kind='${event}',f=await fixture('cold-recovery-'+kind);let index,p;
    try {
     f.app.vault.getName=()=> 'cold-recovery-'+kind;
     const owner=f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('C.md','');
     const settings={indexingMode:'eager',hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30,...(${centerGateSettings.toString()})({showFolderNodes:false}),lastActivePath:'A.md',pinnedNodes:[]};
     p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,indexPreparationAdmitted:true,indexDirty:true,rebuildTimer:null,notifyIndexStatus(){},hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md']});
     index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
     if(!kind.startsWith('progressive')){
      index.sourceAcquisition.start();ok(await index.sourceAcquisition.reconcile(),'Source authority ready');
      ok(index.hasReusableSourceInventory(),'Exercise the actual atomic startup lane');
     }
     p.indexBacklogReasons.add('startup:partial-restore-incomplete');
     let events=0;
     const observe=()=>{
      events++;
      if(kind==='topology'){f.add('Added.md');p.scheduleRebuild('vault:create-markdown');return;}
      if(kind==='policy'){settings.inferAllLinksAsFriends=true;return;}
      if(kind==='unowned'){p.scheduleRebuild('metadata:changed');return;}
      if(['stat-drift','progressive','before-owner'].includes(kind)){owner.stat.mtime++;owner.stat.size++;}
      f.texts.set(owner.path,'Friends:: [[C]]');
      if(kind==='after-host'||kind==='host-drift')f.app.metadataCache.resolvedLinks[owner.path]={'C.md':1};
      f.metadata.set(owner.path,{...f.metadata.get(owner.path),hostTags:kind==='tags'?['#new']:[]});
      f.app.vault.trigger('modify',owner);f.app.metadataCache.trigger('changed',owner);
      p.dirtyMarkdownPaths.add(owner.path);p.scheduleRebuild('metadata:changed',owner);
     };
     const before=['progressive','before-owner'].includes(kind);
     const [prototype,method]=before?[M.ObsidianStructuralSourceCollector.prototype,'collectBatches']:
       kind==='progressive-late'?[M.ObsidianStructuralPatchSourceCollector.prototype,'collectBatches']:
       kind==='host-drift'?[M.ObsidianHostLinkSourceCollector.prototype,'collectBatches']:
       kind==='same-source'?[M.GraphBuilder.prototype,'collectMetadataSources']:
       kind==='after-notes'?[M.GraphBuilder.prototype,'collectMarkdownSources']:[M.GraphBuilder.prototype,'collectHostLinkSources'];
     const collect=prototype[method];
     prototype[method]=async function(...args){
      if(before&&!events)observe();
      const result=await collect.apply(this,args);
      if(!before&&!events&&(kind!=='progressive-late'||this.file.path==='B.md'))observe();
      return result;
     };
     await p.performRebuild(false,false,'startup:initial-index',true);
     equal(events,1,'The intended collector boundary was reached');
     const accepted=['progressive','progressive-late','before-owner','after-host','after-notes'].includes(kind);
     equal(index.isFullSnapshotHydrated(),accepted,'Only safely accounted native edits may finish the private graph');
     equal(!!p.initialIndexComplete,accepted,'Completion follows publication');
     equal(index.getSemanticPreparationDiagnostics().fullBuilds,1,'Only one compiler attempt');
     if(!accepted){ok(p.indexDirty&&!index.publicApiCoverage().complete,'A rejected source retains no authority');return true;}
     if(kind!=='progressive'){
      ok(p.indexDirty&&p.dirtyMarkdownPaths.has(owner.path),'Changed input retains its source-local catch-up');
      ok(!index.publicApiCoverage().complete,'Older observation cannot grant global source coverage');
      await p.performRebuild(false,false,'coalesced-backlog',false);
      ok(!p.indexDirty&&!p.dirtyMarkdownPaths.size,'The exact owner patch releases its backlog');
      equal(index.getSemanticPreparationDiagnostics().fullBuilds,1,'Catch-up stays incremental');
     }
     ok(index.get('A.md').neighbours.get('C.md')?.isLeftFriend,'The latest native edit is reflected');
     ok(!index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'The pre-edit relationship retired');
     return true;
    } finally {if(p){p.unloading=true;clearTimeout(p.rebuildTimer);}index?.destroy();f.close();}
   })()`),true);
  } finally {await browser.cleanup();}
 });
}

for(const late of [false,true])test('cold progressive completion retires only published dirty observations (late='+late+')',async()=>{
 const browser=await chromiumHarness(bundle);try{
  await browser.evaluate(contributorBrowserInitialize);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('cold-progressive-covered-${late}');let index;
   try{
    f.app.vault.getName=()=> 'cold-progressive-covered-${late}';f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('C.md','');
    const settings={indexingMode:'eager',hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30,...(${centerGateSettings.toString()})({showFolderNodes:false}),lastActivePath:'A.md',pinnedNodes:[]};
    const p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,indexPreparationAdmitted:true,indexDirty:true,preRestoreUncoveredChanges:true,rebuildTimer:null,notifyIndexStatus(){},hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md']});
    index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
    for(const path of f.files.keys())p.dirtyMarkdownPaths.add(path);p.indexBacklogReasons.add('vault:create');p.indexBacklogReasons.add('vault:create-markdown');
    const run=index.rebuildProgressively.bind(index),published=[];
    index.rebuildProgressively=(seeds,options)=>run(seeds,{...options,onCommitted(path){published.push(path);options.onCommitted(path);if(path==='B.md'){p.indexDirtyRevision++;p.indexBacklogReasons.add('metadata:changed');if(${late}){const file=f.files.get(path);f.metadata.set(path,{...f.metadata.get(path)});f.app.metadataCache.trigger('changed',file);p.dirtyMarkdownPaths.add(path);}}}});
    await p.performRebuild(false,false,'startup:initial-index',true);
    equal([...new Set(published)].sort(),['A.md','B.md','C.md'],'Only actual source publications emit completion receipts');
    ok(p.initialIndexComplete&&index.isFullSnapshotHydrated(),'Progressive graph genuinely completes');
    equal([...p.dirtyMarkdownPaths],${late ? "['B.md']" : '[]'},'Only a newer post-publication observation remains dirty');
    equal(p.indexDirty,${late},'Bookkeeping alone cannot reopen a finished cold build');return true;
   }finally{index?.destroy();f.close()}
  })()`),true);
 }finally{await browser.cleanup()}
});

for (const {damage,late,entry,bookkeeping,earlyFanout,direct} of [
  {damage:'missing'}, {damage:'chunks'}, {damage:'missing',late:true}, {damage:'missing',entry:'perform',late:true},
  {damage:'missing',entry:'perform',late:true,earlyFanout:true},
  {damage:'missing',entry:'perform',late:true,earlyFanout:true,direct:true},
  {damage:'missing',entry:'perform',bookkeeping:true}, {damage:'warm'}, {damage:'warm-equal-stat'}
]) test(`eager coordinator completes ${damage} graph recovery before declaring startup ready${late?' while preserving a newer edit':''} (entry=${entry??'adopt'}, bookkeeping=${!!bookkeeping})${earlyFanout?' after referrer lookup':''}${direct?' and a same-stat referrer edit':''}`, async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('eager-startup-${damage}');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()};
      const currentNeighborhoodView=${currentNeighborhoodView.toString()},centerGateSettings=${centerGateSettings.toString()};
      let initial,index,oracle,release,unlock,restore;
      try {
        f.text=f.texts;f.app.vault.getName=()=> 'eager-startup-${damage}';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('Unvisited.md','Friends:: [[Ghost]]');
        await f.acquire();ok(await f.acquisition.reconcile(),'Durable source authority');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const view=centerGateSettings({showFolderNodes:false}),settings={indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',pinnedNodes:[]};
        initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
        if(${JSON.stringify(damage)}!=='missing'){
          ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},
            [...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page)),[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item))),'Complete snapshot saved');
          if(${JSON.stringify(damage)}==='chunks'){const db=await f.cache.open();await edit(db,['snapshotChunks'],tx=>tx.objectStore('snapshotChunks').clear());}
        }
        initial.destroy();initial=null;f.acquisition.close();const readsBefore=f.reads.length;
        const p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,indexPreparationAdmitted:true,
          notifyIndexStatus(){},hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md']});
        const progressStages=new Set();p.notifyIndexStatus=()=>{const progress=p.index?.getBuildProgress();if(progress)progressStages.add(progress.stage);};
        p.startupDiagnostics=new M.StartupDiagnostics();p.startupDiagnostics.begin(false);
        index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
        if(${JSON.stringify(damage)}==='warm-equal-stat'){
          index.sourceAcquisition.start();f.texts.set('Unvisited.md','Friends:: [[B]]');f.app.vault.trigger('modify',f.files.get('Unvisited.md'));
        }
        release=index.acquireSemanticDemand('A.md');ok((await index.restorePersistedSnapshot(['A.md'],{deferEagerVocabulary:true})).restored,'Physical recovery navigable');
        await index.waitForSnapshotHydration();
        if(${JSON.stringify(damage)}.startsWith('warm')){
          p.indexDirty=false; // The production restore classifier has no intervening host edits here.
          await p.finishStartupIndexPreparation();ok(await index.flushSourceRepository(),'Warm source validation closes');
          index.acknowledgeHostPresentation();index.retryEagerGraphMaintenance();while(index.eagerGraphMaintenanceTask)await index.eagerGraphMaintenanceTask;
          equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'Warm hydration must not rebuild relationships');
          equal(index.publicApiCoverage(),{scope:'global',complete:true,pending:false},'Warm complete graph regains global read coverage');
          const before=index.getSemanticPreparationDiagnostics(),counts=index.getSourceAcquisitionCounters();
          const demand=index.acquireSemanticDemand('Unvisited.md');try{await index.ensureSemanticScope('Unvisited.md');}finally{demand();}
          equal(index.getSemanticPreparationDiagnostics().requested,before.requested,'Warm unvisited destination needs no reconstruction');
          equal(index.getSemanticPreparationDiagnostics().dependencyVisits,before.dependencyVisits,'Warm destination needs no source replay');
          equal(index.getSourceAcquisitionCounters(),counts,'Warm navigation adds no acquisition work');
          equal(p.startupDiagnostics.snapshot().sessionWork.nodeCatalogStarts,0,'Warm hydration never replays a node-only catalog');
          oracle=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
          oracle.fullSnapshotHydrated=true; // This distinct oracle was actually compiled from every native source above.
          for(const path of f.files.keys())equal(currentNeighborhoodView(index,path),currentNeighborhoodView(oracle,path),'Warm unchanged/newer-source oracle parity: '+path);
          if(${JSON.stringify(damage)}==='warm-equal-stat')ok(index.get('Unvisited.md').neighbours.get('B.md')?.isLeftFriend,'Observed same-stat edit predating journal admission cannot inherit saved graph authority');
          return true;
        }
        ok(index.hasSourceBackedStartup(),'Recovery initially source-backed');
        // A cold native discovery burst was already classified as uncovered by the failed
        // snapshot owner. The source fallback must consume it, rather than patching it again.
        for(const file of f.files.values())p.dirtyMarkdownPaths.add(file.path);
        p.indexBacklogReasons.add('vault:create-markdown');p.indexBacklogReasons.add('vault:create');
        p.preRestoreUncoveredChanges=true;p.indexDirty=true;
        let entered;const reached=new Promise(done=>entered=done),held=new Promise(done=>unlock=done);
        const build=M.GraphBuilder.prototype.build;
        M.GraphBuilder.prototype.build=async function(options){const result=await build.call(this,options);entered();await held;return result;};
        restore=()=>M.GraphBuilder.prototype.build=build;
        const adoption=${entry === 'perform' ? "p.performRebuild(false,false,'startup:initial-index',true)" : 'p.finishStartupIndexPreparation()'};
        // Bound the observation of the real private P4 compiler: the old coordinator returned
        // immediately after vocabulary adoption, so this is also the failing-before assertion.
        const enteredBuild=await Promise.race([reached.then(()=>true),adoption.then(()=>false)]);
        ok(enteredBuild,'Eager startup must schedule complete relationships, not stop at node vocabulary');
        const inventoryPasses=p.startupDiagnostics.snapshot().sessionWork.sourceInventoryPasses;
        equal(p.initialIndexComplete,false,'Incomplete graph cannot declare startup ready');
        const before=index.getSourceAcquisitionCounters(),foreground=index.acquireSemanticDemand('Unvisited.md');
        try{await index.ensureSemanticScope('Unvisited.md');ok(index.get('Unvisited.md').neighbours.get('Ghost')?.isLeftFriend,'Unvisited current-node request completes before held P4 ingestion');}finally{foreground();}
        equal(index.getSourceAcquisitionCounters().vaultReads,before.vaultReads,'Foreground uses durable source facts');
        if(${Boolean(late)}){
          // The private graph is already compiled. A native metadata replacement delivered now
          // must survive its older source receipt, while the two unchanged owners are retired.
          const file=f.files.get('B.md');f.metadata.set(file.path,{...f.metadata.get(file.path)});
          f.app.metadataCache.trigger('changed',file);
          p.indexDirtyRevision++;p.indexBacklogReasons.add('metadata:changed');
          if(${Boolean(earlyFanout)}){
            await Promise.all([...index.sourceAcquisition.knownFanoutTasks.values()]);
            ok(index.sourceAcquisition.pendingGraphSources()?.has('A.md'),'Lookup queued the referrer before publication');
            if(${Boolean(direct)}){
              f.app.metadataCache.trigger('changed',f.files.get('A.md'));
              p.indexDirtyRevision++;
            }
          }
        }
        if(${Boolean(bookkeeping)}){p.indexDirtyRevision++;p.indexBacklogReasons.add('metadata:changed');}
        unlock();await adoption;restore();restore=null;
        ok(p.initialIndexComplete,'Eager startup completes');ok(index.isFullSnapshotHydrated(),'Complete graph published');
        if(${Boolean(late)}){
          if(${Boolean(earlyFanout)})ok(index.sourceAcquisition.pendingGraphSources()?.has('A.md'),'Publication preserves newer referrer work');
          if(${Boolean(direct)})equal([...p.dirtyMarkdownPaths],['A.md','B.md'],'Both newer native observations remain queued');
          else equal([...p.dirtyMarkdownPaths],['B.md'],'Only the newer source observation remains queued');
          ok(p.indexDirty&&p.indexBacklogReasons.has('metadata:changed'),'Newer edit retains ordinary catch-up');
          return true;
        }
        equal(p.dirtyMarkdownPaths.size,0,'Published source fallback consumes covered native discovery paths');
        ok(!p.indexDirty&&!p.preRestoreUncoveredChanges,'Recovery does not leave another whole-vault patch backlog');
        if(${Boolean(bookkeeping)}){
          const persistence=index.getSnapshotPersistenceDiagnostics();
          ok(!persistence.pending&&['running','complete'].includes(persistence.writer.outcome),'A newly completed startup writes immediately after coordinator bookkeeping');
        }
        equal(p.startupDiagnostics.snapshot().sessionWork.sourceInventoryPasses,inventoryPasses,'Cached graph compilation must not force another source inventory');
        ok(!index.sourceAcquisition.requested,'Completed source authority is retained instead of queued for a redundant rescan');
        equal(p.startupDiagnostics.snapshot().sessionWork.nodeCatalogStarts,0,'Eager graph completion must not repeat a whole-vault node-only pass');
        for(const stage of ['notes','relationships','presentation'])ok(progressStages.has(stage),'Actual phase transition must wake status listeners immediately: '+stage);
        ok(!index.hasSourceBackedStartup(),'Recovered graph no longer depends on per-center reconstruction');
        equal(index.publicApiCoverage(),{scope:'global',complete:true,pending:false},'Actual global read coverage');
        oracle=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
        for(const path of f.files.keys())equal(currentNeighborhoodView(index,path),currentNeighborhoodView(oracle,path),'Recovered full graph/provenance/gate parity: '+path);
        const counts=index.getSourceAcquisitionCounters(),diagnostics=index.getSemanticPreparationDiagnostics();
        const second=index.acquireSemanticDemand('B.md');try{await index.ensureSemanticScope('B.md');}finally{second();}
        equal(index.getSourceAcquisitionCounters(),counts,'Navigation adds no source work');
        equal(index.getSemanticPreparationDiagnostics().requested,diagnostics.requested,'Unvisited navigation adds no local semantic request');
        equal(counts.vaultReads,0,'Recovery never rereads unchanged Markdown');equal(counts.parses,0,'Recovery never reparses unchanged Markdown');
        equal(f.reads.slice(readsBefore),[],'No native body reads hidden outside the source counters');
        return true;
      }finally{unlock?.();restore?.();release?.();oracle?.destroy();initial?.destroy();index?.destroy();f.close();}
    })()`), true);
  } finally {await browser.cleanup();}
});

test('source closure publishes terminal progress inside the per-note throttle window without demanded scopes', /** A real inventory release must notify even when semantic recovery has nothing to publish. */ async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('source-terminal-progress');
      const centerGateSettings=${centerGateSettings.toString()};
      let index;
      try {
        f.add('A.md','');await f.acquire();f.acquisition.close();
        f.app.vault.getName=()=> 'source-terminal-progress';
        const progress=new M.StartupDiagnostics();progress.begin(false);
        const notifications=[],p=new M.StartupSourceCoordinator();
        Object.assign(p,{app:f.app,settings:{...centerGateSettings(),lastActivePath:'',pinnedNodes:[],tagStyleList:[],
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:false,
          hierarchy:{hidden:[],parents:[],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]}},
          startupDiagnostics:progress,lastStartupProgressNotification:performance.now()+10000,
          notifyIndexStatus(){notifications.push({phase:progress.progress('source')?.phase,active:!!index.sourceAcquisition.inventory});}});
        index=new M.GraphIndex(p,f.app,true,'eager');p.index=index;index.preparationDeferred=false;
        p.notifyStartupProgress();equal(notifications.length,0,'Ordinary progress is still throttled');
        index.sourceAcquisition.enableInventory();
        ok(await index.sourceAcquisition.reconcile(),'Actual source authority closes');
        equal(notifications,[{phase:'complete',active:false}],'Final notification bypasses throttling after inventory ownership releases');
        equal(index.semanticPreparationTasks.size,0,'No semantic publication or demand supplied the missing update');
        return true;
      } finally {index?.destroy();f.close();}
    })()`), true);
  } finally {await browser.cleanup();}
});

for (const fault of ['metadata', 'evicted-unsaved']) test(`real ${fault} recovery automatically completes the stranded startup coordinator`, /** Recover through native metadata notification, never a manual second adoption call. */ async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('coordinator-source-recovery-${fault}'),fault=${JSON.stringify(fault)};
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
      let initial,index,release,resume,restoreTransaction;
      const until=async(predicate,message)=>{const end=Date.now()+10000;while(!predicate()){ok(Date.now()<end,message);await new Promise(done=>setTimeout(done,20));}};
      try {
        f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');
        f.app.vault.getName=()=> 'coordinator-source-recovery-${fault}';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        await f.acquire();ok(await f.acquisition.reconcile(),'Seed real neutral source authority');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:false}));
        const settings={...initial.plugin.settings,lastActivePath:'A.md',pinnedNodes:[]};
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page)),[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item))),'Seed genuine complete warm acceleration');
        initial.destroy();initial=null;f.acquisition.close();
        const p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,indexPreparationAdmitted:true,
          notifyIndexStatus(){},hasVisibleKplexSurface:()=>false,refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md'],
          performRebuild:async()=>{throw Error('Recovery cannot force a full build');}});
        index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
        const readyInventory=[],ready=index.sourceAcquisition.inventoryReady;
        index.sourceAcquisition.inventoryReady=/** Observe the relevant producer's actual release order. */function(...args){readyInventory.push(!!this.inventory);return ready.apply(this,args);};
        const gate=new Promise(done=>{resume=done}),flush=index.sourceAcquisition.flush,reconcile=index.sourceAcquisition.reconcile;
        index.sourceAcquisition.flush=async function(...args){await gate;return flush.apply(this,args);};
        index.sourceAcquisition.reconcile=async function(...args){await gate;return reconcile.apply(this,args);};
        index.indexedDb.iterateSnapshotEvidence=async()=>{throw Error('Owned optional evidence fault');};
        release=index.acquireSemanticDemand('A.md');ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Early preview survives');
        equal((await index.waitForSnapshotHydration()).restored,false,'Optional evidence failure remains incomplete');
        ok(index.hasSourceBackedStartup(),'Actual warm recovery route retained');
        const metadata=f.metadata.get('B.md'),repository=index.sourceAcquisition.repository,transaction=repository.transaction;
        let rejecting=fault==='evicted-unsaved';
        if(fault==='metadata')f.metadata.delete('B.md');
        else{
          repository.transaction=/** Inject a storage error at the existing per-source write boundary. */function(...args){
            if(rejecting&&args[2]==='readwrite'&&args[3]==='B.md')return Promise.reject(new DOMException('Owned quota fault','QuotaExceededError'));
            return transaction.apply(this,args);
          };
          restoreTransaction=()=>{rejecting=false;repository.transaction=transaction;};
          f.texts.set('B.md','Status:: recovering');f.app.vault.trigger('modify',f.files.get('B.md'));
        }
        index.sourceAcquisition.flush=flush;index.sourceAcquisition.reconcile=reconcile;resume();
        let attempts=0;const adopt=index.adoptStartupSources;
        index.adoptStartupSources=function(...args){attempts++;return adopt.apply(this,args);};
        await p.finishStartupIndexPreparation();
        equal(p.initialIndexComplete,false,'Failed source prerequisites cannot establish completion');
        if(fault==='metadata')ok(index.getSourceAcquisitionCounters().pendingMetadata>0,'Actual source reconciliation found missing metadata');
        else{
          ok(repository.unsaved.has('B.md'),'Actual write failure leaves an unsaved source mask');
          // Inject the exact post-eviction state, not a new eviction algorithm or budget. Recovery
          // must reacquire through the source owner, since repository memory replay has no payload.
          const retained=repository.memory.get('B.md');
          if(retained){repository.memoryBytes-=retained.bytes;repository.memory.delete('B.md');}
          ok(repository.unsaved.has('B.md')&&!repository.memory.has('B.md'),'Evicted source remains explicitly masked');
        }
        equal(attempts,1,'The actual coordinator attempted adoption once');
        ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Early coherent relation remains navigable');
        restoreTransaction?.();f.metadata.set('B.md',metadata);f.app.metadataCache.trigger('changed',f.files.get('B.md'));
        await until(()=>index.sourceAcquisition.hasSemanticDependencies()&&!index.hasPendingSemanticPreparation(),'Real source/semantic prerequisite recovery did not close');
        await until(()=>p.initialIndexComplete,'Recovered owners did not automatically resume initial adoption');
        equal(attempts,2,'Genuine recovery coalesces to one second attempt');
        ok(readyInventory.length>0&&readyInventory.every(active=>!active),'Recovery notification follows inventory owner release');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,1,'Recovered eager startup completes the global graph once');
        await until(()=>!index.publicApiCoverage().pending,'Recovered graph/event publication did not settle');
        equal(index.publicApiCoverage(),{scope:'global',complete:true,pending:false},'Recovery cannot finish with cached-only coverage');
        equal(index.getSourceAcquisitionCounters().vaultReads,fault==='evicted-unsaved'?1:0,'Only the genuinely edited owner needs native input');
        equal(repository.unsaved.size,0,'Only actual durable source recovery clears the mask');
        ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Recovered canonical relation survives');
        return true;
      } finally {restoreTransaction?.();resume?.();release?.();initial?.destroy();index?.destroy();f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** Reject a real saved graph after a removed folder or a live rename. A metadata revision
 * interrupts the source-backed baseline except in the folder move case, where it survives
 * and its compiler must settle the queued native move itself. */
async function interruptedStructuralRestore(view, change) {
  const rename = change === 'rename', folderMove = change === 'folder rename';
  const M = window.sourceModules, name = 'interrupted-structural-restore', f = await fixture(name);
  const { vault, metadataCache: host } = f.app;
  const settings = { ...view, indexingMode: 'eager', hierarchy: { hidden: [], parents: ['Parent'], children: [],
    leftFriends: [], rightFriends: [], previous: [], next: [], exclusions: [] }, inferAllLinksAsFriends: false,
    inverseInfer: false, showFullTagName: true, tagStyleList: [], lastActivePath: 'A.md', pinnedNodes: [] };
  let index, p, resume, release;
  /** Recreate both startup owners. Only the native vault and IndexedDB survive a restart. */
  const open = () => {
    index?.destroy();
    p = new M.StartupSourceCoordinator();
    Object.assign(p, { app: f.app, settings, layoutReady: true, metadataStabilized: true, indexDirty: true,
      indexPreparationAdmitted: true, startupDiagnostics: new M.StartupDiagnostics(),
      /** Keep native status rendering outside the coordinator. */ notifyIndexStatus() {},
      /** Retain startup demand while the user navigates. */ hasVisibleKplexSurface: () => true,
      /** No persisted bookmarks in this profile. */ refreshBookmarkedEntryPoints: async () => {},
      /** Select a saved note with a visible parent. */ startupGraphSeedPaths: () => ['A.md'] });
    p.startupDiagnostics.begin(false);
    index = p.index = new M.GraphIndex(p, f.app);
  };
  vault.getName = /** Share only the fixture's persistent stores. */ () => name;
  f.add('A.md', 'Parent:: [[B]]');
  f.add('B.md', '');
  f.add('C.md', '', { Parent: '[[B]]' });
  const moving = rename ? f.add('Before.md') : null;
  host.resolvedLinks = { 'A.md': { 'B.md': 1 }, 'C.md': { 'B.md': 1 } };
  const root = vault.getRoot(), old = Object.assign(new window.ContributorFolder(), { path: 'Old', name: 'Old', parent: root });
  if (!rename) root.children.push(old);
  vault.getRoot = /** Keep native identities stable through a plugin restart. */ () => root;
  vault.getFolderByPath = /** A retired folder is absent from both native views. */
    path => !path || path === '/' ? root : path === old.path && root.children.includes(old) ? old : null;
  const build = M.GraphBuilder.prototype.buildStructuralNodeBaseline;
  try {
    open();
    ok(await index.rebuild() && await index.flushSourceRepository(), 'Seed complete graph and durable sources');
    index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration), 'Seed generation active');
    const previous = await f.cache.readSnapshotMeta();
    if (rename || folderMove) f.files.get('C.md').stat.mtime++;
    else root.children.pop();
    open();
    if (rename || folderMove) {
      const prepare = index.preparePresentationPublication.bind(index);
      index.preparePresentationPublication = /** Move one native preview page while full search is private. */ async (...args) => {
        const preview = index.snapshotHydrationDiagnostics.phase === 'preview-search' && index.snapshotHydrationDiagnostics.pages > 0;
        if (preview && folderMove && old.path === 'Old') {
          old.name = old.path = 'After';
          vault.trigger('rename', old, 'Old');
          index.invalidateHostStructure();
          p.scheduleRebuild('vault:rename-folder');
        } else if (preview && moving?.path === 'Before.md') {
          const prior = moving.path;
          moving.name = moving.path = 'After.md';
          moving.basename = 'After';
          for (const map of [f.files, f.texts, f.metadata]) {
            map.set(moving.path, map.get(prior));
            map.delete(prior);
          }
          vault.trigger('rename', moving, prior);
          index.invalidateHostStructure();
          ok(index.renameFile(prior, moving), 'Preview page follows the native identity');
        }
        return prepare(...args);
      };
    }
    const repository = index.sourceAcquisition.repository, read = repository.headPage.bind(repository);
    let enter;
    const reached = new Promise(/** Signal the first restart header read. */ done => enter = done);
    const held = new Promise(/** Release storage after foreground and admission checks. */ done => resume = done);
    if (!folderMove) {
      repository.headPage = /** Hold only the restart comparison, leaving point reads available. */ async (...args) => {
        if (args[2]?.hostObservations && !args[2]?.sourceId) { enter(); await held; }
        return read(...args);
      };
      M.GraphBuilder.prototype.buildStructuralNodeBaseline = /** Interrupt just the optional baseline before publication. */
        async function (...args) {
          const result = await build.apply(this, args);
          const owner = f.files.get('A.md');
          host.trigger('changed', owner);
          p.dirtyMarkdownPaths.add(owner.path);
          p.scheduleRebuild('metadata:changed', owner);
          return result;
        };
    }
    const preview = await index.restorePersistedSnapshot(rename ? ['A.md', moving.path] : ['A.md'],
      { deferEagerVocabulary: true, deferEagerUrlRestore: true });
    ok(preview.partial && !preview.fresh, 'Stale preview available');
    p.indexBacklogReasons.add('startup:stale-snapshot');
    const restored = await index.waitForSnapshotHydration();
    if (folderMove) ok(index.hasSourceBackedStartup() && p.indexBacklogReasons.has('vault:rename-folder'),
      'The source baseline retains the queued native folder move');
    else ok(!restored.restored, 'Interrupted recovery has no complete baseline');
    if (rename) {
      const failure = index.getSnapshotHydrationDiagnostics().firstFailure;
      equal([failure?.phase, failure?.reason, failure?.publicationCause],
        ['preview-search', 'publication-superseded', 'rename'], 'The native publication superseded private hydration');
      ok(index.get('After.md')?.file === moving && !index.get('Before.md'), 'Retained preview has only the current path');
    } else if (!folderMove) equal(index.getSnapshotPersistenceDiagnostics().restoreRejection, 'folder-structure-changed', 'Retired folder rejected');
    if (!folderMove) {
      await reached;
      ok(index.hasActiveSourcePreparation(), 'Header comparison still owns preparation');
    }
    let writing;
    const persist = index.persistIndexedDbSnapshot.bind(index);
    index.persistIndexedDbSnapshot = /** Join the startup writer without forcing persistence. */
      (...args) => writing = persist(...args);
    const startup = p.finishStartupIndexPreparation();
    if (folderMove) await startup;
    else {
      const catchUp = p.performRebuild(false, false, 'interval', false);
      await Promise.resolve();
      equal(index.getSemanticPreparationDiagnostics().fullBuilds, 0, 'No competing progressive graph while sources are active');
      ok(!p.initialIndexComplete && index.hasRejectedStructuralPreview(), 'The saved preview grants no startup authority');
      release = index.acquireSemanticDemand('C.md');
      await index.publishHostMetadataPreview('C.md');
      const scene = index.getNeighborhood('C.md');
      ok(scene?.center.path === 'C.md' && scene.parents.some(/** Verify the new center's actual relationship. */
        row => row.page.path === 'B.md'), 'Navigate outside the seed while proof is held');
      release();
      release = null;
      resume();
      await Promise.all([startup, catchUp]);
    }
    const builds = index.getGraphBuildDiagnostics();
    equal(builds.recent.map(/** Compare actual admitted work. */ entry => [entry.mode, entry.outcome]),
      [['atomic', 'complete']], 'One source-backed build, no failed structural pass');
    if (folderMove) {
      equal(builds.recent[0].trigger, 'startup:source-adoption', 'One adoption owns the move');
      ok(index.get('folder:After'), 'The new folder is in the published graph');
      ok(!p.indexBacklogReasons.has('vault:rename-folder'), 'The published folder move retires its backlog');
    }
    ok(p.initialIndexComplete && !p.indexDirty && index.isFullSnapshotHydrated(), 'Startup settles automatically');
    ok(index.get('A.md').neighbours.get('B.md')?.isParent && !index.get('folder:Old'), 'Correct new graph');
    ok(writing && await writing, 'The fallback automatically saves the current graph');
    const current = await f.cache.readSnapshotMeta();
    ok(current.generation !== previous.generation && current.vaultSignature === M.computeVaultSignature(f.app),
      'A new generation covers the current folder tree');
    M.GraphBuilder.prototype.buildStructuralNodeBaseline = build;
    for (let n = 0; n < 2; n++) {
      open();
      const restored = await index.restorePersistedSnapshot(['A.md'], { deferEagerVocabulary: true, deferEagerUrlRestore: true });
      p.classifyPreRestoreChanges(restored.fresh);
      await p.finishStartupIndexPreparation();
      ok(await index.flushSourceRepository(), 'Warm source closure');
      ok(restored.fresh && p.initialIndexComplete && index.isFullSnapshotHydrated(), 'Warm startup remains fresh');
      ok(!index.get('folder:Old') && index.get('A.md').neighbours.get('B.md')?.isParent, 'Warm graph parity');
      if (rename) ok(!index.get('Before.md') && index.get('After.md')?.file === moving, 'Only the current path persisted');
      if (folderMove) ok(index.get('folder:After'), 'The renamed folder survived the restart');
      const source = index.getSourceAcquisitionCounters(), persistence = index.getSnapshotPersistenceDiagnostics();
      equal([index.getSemanticPreparationDiagnostics().fullBuilds, source.vaultReads, source.parses, source.repaired],
        [0, 0, 0, 0], 'No restart rebuild, reads, parses or repairs');
      ok(!persistence.pending && !persistence.active, 'Warm startup owes no replacement');
      equal((await f.cache.readSnapshotMeta()).generation, current.generation, 'Durable root reused');
    }
    return true;
  } finally {
    M.GraphBuilder.prototype.buildStructuralNodeBaseline = build;
    resume?.();
    release?.();
    index?.destroy();
    f.close();
  }
}

for (const change of ['folder deletion', 'rename', 'folder rename']) test(change === 'folder rename'
  ? 'source adoption covers a live folder rename during preview and survives two restarts'
  : 'rejected structural preview joins active restart comparison after ' + change,
  /** Exercise real asynchronous source, graph and coordinator owners in a fresh profile. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(${interruptedStructuralRestore})(${JSON.stringify(centerGateSettings())}, ${JSON.stringify(change)})`));
    } finally { await browser.cleanup(); }
  });

/** A stale persisted graph loses physical membership during decode, preview or source closure. Native folder
 * notifications can precede their descendant events or be the only event delivered. Exercise
 * the real source listener first, then the reactive coordinator, including the resolver close. */
async function mixedFolderRecovery(view, mode, afterPages = false, early = false) {
  const patchGap = early === 'mid-patch-gap', lateGap = early === 'mid-patch-late-gap';
  const twoBaselines = early === 'mid-patch-refresh', damaged = early === 'mid-patch-storage';
  const baselineOnly = early === 'mid-patch-baseline', freshDrop = early === 'mid-patch-deleted';
  const partialPatch = String(early).startsWith('mid-patch');
  const partial = early === 'mid-page' || early === 'mid-repeat' || early === 'mid-folder';
  const gap = early === 'transaction-gap';
  const overflow = early === 'transaction-overflow', drift = early === 'transaction-drift';
  const wave = early === 'transaction-wave' || overflow || drift;
  const sweep = early === 'transaction-sweep' || wave;
  const missingPeer = early === 'transaction-unproven', wrongPeer = early === 'transaction-mismatch';
  const peer = early === 'transaction-peer' || early === 'transaction-active' || missingPeer || wrongPeer;
  const reselect = early === 'transaction-reselect' || early === 'transaction-reselect-overlap';
  const liveUrls = early === 'transaction-url' || sweep || reselect || peer;
  const firstRead = early === 'transaction' || liveUrls || gap;
  const M = window.sourceModules, f = await fixture('mixed-startup-' + mode), {vault, metadataCache: host} = f.app;
  const uncertain = mode === 'replacement' || mode === 'unconfirmed';
  const interruptedBuild = mode === 'reported-structural';
  const delayedFolders = mode === 'split-late-folders', split = delayedFolders || mode === 'split-deletion';
  const overlap = mode === 'delete-overlap' || early === 'transaction-reselect-overlap';
  const reported = mode.startsWith('reported-'), deleting = reported || mode === 'delete' || overlap;
  const transferNote = mode === 'reported-child-transfer';
  const survivingTransfer = mode === 'surviving-transfer';
  const deferredMetadata = mode === 'reported-child-metadata';
  const deferredResolver = mode === 'reported-child-resolver';
  const deferredHost = deferredMetadata || deferredResolver;
  const missingCenter = mode === 'reported-child-deleted-center';
  const closure = mode === 'reported-child-closure' || deferredHost || missingCenter;
  const repairEntered = closure ? Promise.withResolvers() : null;
  const localPicture = mode === 'reported-child-attachment' || closure;
  const existingPicture = localPicture || mode === 'reported-child-import';
  const detachChildren = mode === 'reported-child-delete' || transferNote || existingPicture;
  const rootFirst = mode === 'reported-root-first' || mode === 'reported-child-delayed' || detachChildren;
  const settings = {...view, indexingMode: 'eager', hierarchy: {hidden: [], parents: ['Parent'], children: [],
    leftFriends: [], rightFriends: [], previous: [], next: [], exclusions: []}, inferAllLinksAsFriends: false,
    inverseInfer: false, showFullTagName: true, tagStyleList: [], lastActivePath: 'A.md', pinnedNodes: []};
  const root = vault.getRoot(), folders = new Map([['', root], ['/', root]]), listeners = [];
  /** Keep nested native identity and lookup distinct from the host's Markdown enumeration. */
  const folder = path => {
    const item = Object.assign(new window.ContributorFolder(), {path, name: path, parent: root});
    folders.set(path, item);
    root.children.push(item);
    return item;
  };
  /** Only the synthetic host supplies file bodies, physical identities and cache membership. */
  const add = (name, body = '', parent = root) => {
    const file = f.add(parent === root ? name : parent.path + '/' + name, body);
    file.parent = parent;
    parent.children.push(file);
    return file;
  };
  const witness = afterPages ? add('Witness.md') : null;
  const other = folder('Other');
  const survivingFolder = missingCenter ? folder('Before') : null;
  let branch, moved, picture;
  /** The reported sequence adds this subtree while K-Plex is disabled. Other cases persist it. */
  const addBranch = () => {
    branch = folder('Old');
    moved = transferNote ? add('Transfer.md', 'Parent:: [[B]]', other) : add('Target.md', 'Parent:: [[B]]', branch);
    if (existingPicture || survivingTransfer) picture = add('Picture.png', '', localPicture ? branch : other);
  };
  if (!reported) addBranch();
  add('Target.md', '', other);
  add('A.md', split ? 'Parent:: [[B]]' : 'Parent:: [[Target]]');
  add('B.md');
  const late = add('Late.md', 'Parent:: [[B]]');
  const lateMetadata = f.metadata.get(late.path);
  const trash = reported ? null : add('Trash.md'), attachment = reported ? null : add('Removed.png');
  const unaffected = [];
  // Fill a real desktop page chunk without introducing hundreds of Markdown contributors.
  if (partialPatch) for (let i = 0; i < 512; i++) add('Untouched-' + i + '.png');
  for (let i = 0; i < (wave ? 280 : 24); i++) unaffected.push(add('Untouched-' + i + '.md'));
  vault.getRoot = () => root;
  vault.getFolderByPath = path => folders.get(path) ?? null;
  vault.getAbstractFileByPath = path => f.files.get(path) ?? folders.get(path) ?? null;
  vault.getName = () => 'mixed-startup-' + mode;
  host.getFirstLinkpathDest = /** Only Obsidian selects among ambiguous basenames. */ literal =>
    literal === 'Target' ? f.files.get('Old/Target.md') ?? f.files.get('Other/Target.md')
      : f.files.get(literal) ?? f.files.get(literal + '.md') ?? null;
  let index, p, changed = false, retry = null, stopOverlap, firstOpening;
  /** Destroy only the current plugin lifetime. Reuse the host and the real IndexedDB generation. */
  const close = () => {
    if (p) p.unloading = true;
    for (const listener of listeners.splice(0)) { vault.offref(listener); host.offref(listener); }
    index?.destroy();
  };
  /** Use the desktop lifecycle where observation begins before the first snapshot read. */
  const open = () => {
    close();
    p = new M.StartupSourceCoordinator();
    Object.assign(p, {app: f.app, settings, layoutReady: true, metadataStabilized: true, indexDirty: true,
      indexPreparationAdmitted: true, startupDiagnostics: new M.StartupDiagnostics(),
      registerEvent: listener => listeners.push(listener), deletedMarkdownFiles: new WeakSet(),
      managedMetadataWrites: new Map(), managedCreatedPaths: new Map(), managedCreatedFiles: new WeakSet(),
      renameMetadataSuppressions: new Map(), visibleMetadataPaths: new Set(), cachedMarkdownFileCount: null,
      supportEvents: {record() {}}, notifyIndexStatus() {}, hasVisibleKplexSurface: () => !missingCenter, refreshBookmarkedEntryPoints: async () => {},
      startupGraphSeedPaths: () => ['A.md']});
    p.startupDiagnostics.begin(false);
    index = p.index = new M.GraphIndex(p, f.app, true);
    index.admitPreparation();
  };
  /** Keep native identities, content and path lookup in lockstep across folder and leaf renames. */
  const remap = (file, to) => {
    const path = file.path;
    file.path = to;
    file.name = to.split('/').pop();
    file.basename = file.name.split('.')[0];
    for (const map of [f.files, f.texts, f.metadata]) {
      map.set(to, map.get(path));
      map.delete(path);
    }
    return path;
  };
  /** Rename a single note or attachment, publishing the new native parent before notification. */
  const nameFile = (file, to, parent = file.parent) => {
    if (file.parent !== parent) {
      file.parent.children.splice(file.parent.children.indexOf(file), 1);
      file.parent = parent;
      parent.children.push(file);
    }
    const prior = remap(file, to);
    vault.trigger('rename', file, prior);
    host.trigger('resolved');
  };
  /** A populated move can announce a descendant's changed prefix before or after its parent.
   * Exercise this only on the second move, where the Markdown file has a new name. */
  const rename = to => {
    const from = branch.path;
    if (to.startsWith('Other/')) {
      root.children.splice(root.children.indexOf(branch), 1);
      branch.parent = other;
      other.children.push(branch);
    }
    folders.delete(from);
    branch.path = to;
    branch.name = to.split('/').pop();
    folders.set(to, branch);
    // Obsidian may deliver the actual parent event before the child paths and lookup
    // reflect its new prefix. No independent child callback is needed to finish the move.
    if (rootFirst) vault.trigger('rename', branch, from);
    const prior = remap(moved, to + '/' + moved.name);
    if (picture?.parent === branch) {
      const old = remap(picture, to + '/' + picture.name);
      vault.trigger('rename', picture, old);
    }
    const prefixed = from === 'Renamed' && mode.startsWith('reported-child-');
    if (prefixed && mode === 'reported-child-before') vault.trigger('rename', moved, prior);
    if (mode === 'replacement' && from === 'Old') {
      branch.children = [];
      moved = add('Target.md', 'Parent:: [[A]]', branch);
    }
    if (!rootFirst) vault.trigger('rename', branch, from);
    if (prefixed && (mode === 'reported-child-after' || rootFirst)) vault.trigger('rename', moved, prior);
    // An inconsistent child list at resolver close still has the expected size and path lookup.
    if (mode === 'unconfirmed' && from === 'Old') branch.children = [Object.assign(new window.ContributorFile(moved.path), {parent: branch})];
    host.trigger('resolved');
    if (prefixed && mode === 'reported-child-late') {
      vault.trigger('rename', moved, prior);
      host.trigger('resolved');
    }
    if (mode === 'unconfirmed' && from === 'Old') branch.children = [moved];
  };
  /** Delete only from the synthetic host, sending the notifications after native detachment. */
  const remove = item => {
    item.parent.children.splice(item.parent.children.indexOf(item), 1);
    for (const map of [f.files, f.texts, f.metadata]) map.delete(item.path);
    vault.trigger('delete', item);
  };
  /** Report a real body edit with its optional current attachment reference. The delayed
   * resolver fixture closes the final edited owner's wave only after its startup handoff. */
  const edit = (file, text, image) => {
    f.texts.set(file.path, text);
    file.stat.mtime++;
    file.stat.size = text.length;
    if (image) {
      f.metadata.set(file.path, {frontmatter: {}, links: [], embeds: [{link: image.name, original: '![[' + image.name + ']]',
        position: {start: {offset: 15, line: 1, col: 0}, end: {offset: text.length, line: 1, col: text.length - 15}}}]});
      host.resolvedLinks[file.path] = {[image.path]: 1};
    }
    vault.trigger('modify', file);
    host.trigger('changed', file);
    if (!deferredResolver || file !== late) host.trigger('resolved');
  };
  /** Both comparison routes encounter the same independent change after capturing their input. */
  const interrupt = () => {
    if (changed || branch.path !== (reported ? 'Other/Renamed' : 'Moved')) return;
    // The injected coordinate change has settled. The deletion below interrupts this
    // header pass and can leave a separate retirement running when the next pass opens.
    if (reselect) firstOpening = index.sourceAcquisition.getRecoveryDiagnostics().restartRootFailures;
    changed = true;
    if (existingPicture) {
      edit(moved, 'Parent:: [[A]]\n![[Image.png]]', picture);
    } else if (reported) {
      picture = add('Picture.png', '', mode === 'reported-inside' ? branch : root);
      vault.trigger('create', picture);
      host.trigger('resolved');
      edit(moved, 'Parent:: [[A]]\n![[Picture.png]]', picture);
      nameFile(picture, (picture.parent === branch ? branch.path + '/' : '') + 'Image.png');
      edit(moved, 'Parent:: [[A]]\n![[Image.png]]', picture);
    } else {
      rename('Intermediate');
      remove(attachment);
      remove(trash);
    }
    if (deleting) {
      if (missingCenter) {
        // The last canvas closed on this note. A complete compiler has to reconcile the other
        // native move even though no remaining canvas will request a surviving center.
        settings.lastActivePath = moved.path;
        folders.delete(survivingFolder.path);
        survivingFolder.name = survivingFolder.path = 'After';
        folders.set(survivingFolder.path, survivingFolder);
        vault.trigger('rename', survivingFolder, 'Before');
        host.trigger('resolved');
      }
      branch.parent.children.splice(branch.parent.children.indexOf(branch), 1);
      folders.delete(branch.path);
      for (const item of branch.children) {
        for (const map of [f.files, f.texts, f.metadata]) map.delete(item.path);
        delete host.resolvedLinks[item.path];
      }
      if (detachChildren) {
        // Obsidian removes children before reporting the deleted, now-empty parent.
        for (const item of branch.children.splice(0)) {
          item.parent = null;
          vault.trigger('delete', item);
        }
      }
      vault.trigger('delete', branch);
      host.trigger('resolved');
    } else rename('Final');
    if (deferredMetadata) f.metadata.delete(late.path);
    if (deferredResolver) host.isCacheClean = /** Keep the host's aggregate resolver open across the admission deadline. */ () => false;
    if (early !== 'temporary' && early !== 'foreground') edit(late, 'Parent:: [[A]]');
  };
  /** Validate displayed relationships and physical endpoints on publication and both reopens. */
  const checkGraph = () => {
    const scene = index.getNeighborhood('A.md');
    const proof = index.sourceAcquisition.getRecoveryDiagnostics();
    if (missingCenter) ok(settings.lastActivePath === moved.path && index.get('folder:After')?.isFolder
      && !index.get('folder:Before') && !index.semanticDemandCounts.size, 'The surviving move publishes with no replacement demand');
    if (witness) ok(index.get('RenamedWitness.md')?.file === witness && !index.get('Witness.md')?.file,
      'Only the current coordinate from the superseding rename survives');
    ok(index.isFullSnapshotHydrated() && !index.hasSourceBackedStartup() && proof.dependenciesReady && proof.localAuthorityReady,
      'Both the graph and its dependencies are authoritative');
    equal(scene?.parents.map(/** Read actual gate rows. */ row => row.page.path), ['folder:/', 'Other/Target.md'], 'Ambiguous target rebound');
    const [target, absent] = early === 'temporary' ? ['B.md', 'A.md'] : ['A.md', 'B.md'];
    ok(index.get(late.path)?.neighbours.get(target)?.isParent && !index.get(late.path)?.neighbours.get(absent)?.isParent,
      'The later relationship matches the last body');
    if (deleting) ok(!index.get(moved.path)?.file, 'No deleted child survives');
    else ok(index.get(moved.path)?.neighbours.get(mode === 'replacement' ? 'A.md' : 'B.md')?.isParent, 'Current child body');
    if (early === 'repeat' || early === 'mid-repeat') ok(f.files.has('More.png') && index.get('More.png')?.file === f.files.get('More.png'), 'Last attachment included');
    if (survivingTransfer) ok(index.get('Final/Image.png')?.file === picture && !index.get('Other/Picture.png')?.file
      && !index.get('Old/Image.png')?.file && !index.get('Moved/Image.png')?.file && !index.get('Intermediate/Image.png')?.file,
      'A transferred attachment survives only at the final coordinate');
    if (reported) {
      equal(scene.children.map(/** The deleted note cannot leave a stale gate count. */ row => row.page.path),
        early === 'temporary' ? [] : ['Late.md'], 'Current children');
      ok(!index.get('folder:Renamed') && !index.get('folder:Other/Renamed') && !index.get('Renamed/Changed.md')?.file,
        'Retired intermediate coordinates are gone');
      ok(!index.get('Other/Renamed/Picture.png')?.file && !index.get('Picture.png')?.file, 'No original attachment endpoint');
      ok(!index.get('Other/Transfer.md')?.file && !index.get('Other/Picture.png')?.file, 'No transferred child at the old coordinate');
      if (mode === 'reported-inside' || existingPicture) ok(!index.get(picture.path)?.file, 'Deleted attachment is absent');
      else ok(index.get(picture.path)?.file === picture, 'A renamed attachment outside the branch survives');
    }
    ok(Boolean(index.get('folder:Final')) === !deleting
      && !index.get('folder:Old') && !index.get('folder:Moved') && !index.get('folder:Intermediate'),
      'Only the current folder remains');
    ok(!index.get('Trash.md')?.file && !index.get('Removed.png')?.file && !index.get('Old/Target.md')?.file,
      'No retired file is materialized');
  };
  const restore = () => index.restorePersistedSnapshot(witness ? ['A.md', witness.path] : early === 'foreground' ? ['A.md', late.path] : ['A.md'],
    {deferEagerVocabulary: true, deferEagerUrlRestore: true});
  try {
    open();
    ok(await index.rebuild() && await index.flushSourceRepository(), 'Seed complete graph and durable sources');
    const original = split ? 'B.md' : reported ? 'Other/Target.md' : 'Old/Target.md';
    ok(index.get('A.md')?.neighbours.get(original)?.isParent, 'Original authored target');
    index.cancelPendingPersistence();
    ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration), 'Seed generation active');
    const before = await f.cache.readSnapshotMeta();
    close();
    if (split) {
      // One mounted canvas keeps its deleted center while the user navigates a second.
      // No periodic catch-up runs in this harness. Source closure itself must wake the compiler.
      open();
      p.registerReactiveIndexListeners();
      settings.lastActivePath = moved.path;
      const cache = index.indexedDb, read = cache.iterateSnapshotEvidence;
      let resume, entered, release, releasePeer;
      const audit = index.revalidatePhysicalFolderInventory.bind(index);
      if (delayedFolders) {
        const publish = index.publishRestoredState.bind(index);
        index.publishRestoredState = /** Keep the physical catalog read-only until independent folder proof. */ (...args) => {
          publish(...args);
          if (index.hasSourceBackedStartup()) index.retirePhysicalFolderInventory();
        };
        index.revalidatePhysicalFolderInventory = /** Hold the audit until all semantic notifications have run. */ async () => false;
      }
      const gate = new Promise(resolve => { resume = resolve; });
      const held = new Promise(resolve => { entered = resolve; });
      cache.iterateSnapshotEvidence = /** Pause only the real active reader after navigation becomes available. */ async function(...args) {
        entered();
        await gate;
        return read.apply(this, args);
      };
      try {
        const warm = await index.restorePersistedSnapshot([moved.path], {deferEagerVocabulary: true, deferEagerUrlRestore: true});
        ok(warm.partial, 'Preview available before evidence');
        await Promise.race([held, index.waitForSnapshotHydration().then(() => { throw Error('Expected evidence hold'); })]);
        release = index.acquireSemanticDemand(moved.path);
        const ready = p.ensureInitialIndex();
        await index.prepareRelationshipPair(moved.path, 'B.md');
        ok(index.get(moved.path)?.neighbours.has('B.md'), 'Displayed active ontology');
        remove(moved);
        folders.delete(branch.path);
        remove(branch);
        host.trigger('resolved');
        settings.lastActivePath = 'B.md';
        releasePeer = index.acquireSemanticDemand('B.md');
        ok(!index.get('B.md')?.neighbours.has(moved.path), 'No obsolete reverse connection');
        ok(!index.isSemanticWriteReady(moved.path, 'B.md'), 'No authority for the deleted owner');
        resume();
        await ready;
        if (delayedFolders) {
          const waiting = performance.now();
          while (!p.initialIndexComplete && (!index.sourceAcquisition.hasSemanticDependencies() || index.semanticPreparationTasks.size
            || index.currentSemanticPreparationFailure(moved.path) !== 'missing-center') && performance.now() - waiting < 3000) {
            await new Promise(done => setTimeout(done, 20));
          }
          ok(index.sourceAcquisition.hasSemanticDependencies() && !index.completePhysicalFolderInventory
            && index.hasBlockingSemanticPreparation(true) && !p.initialIndexComplete, 'Still waiting for the real folder proof');
          index.revalidatePhysicalFolderInventory = audit;
          ok(await audit(), 'Physical inventory is complete after the held walk');
        }
        const start = performance.now();
        while (!p.initialIndexComplete && performance.now() - start < 3000) await new Promise(done => setTimeout(done, 20));
        ok(p.initialIndexComplete && index.isFullSnapshotHydrated(), 'Both canvases settle without the periodic timer');
        ok(!p.indexBacklogReasons.has('vault:delete') && !p.indexDirty && !p.rebuildTimer,
          'The full tree already covers the deletion without scheduling another writer');
        equal(p.startupDiagnostics.snapshot().sessionWork.fullBuildStarts, 1, 'Only the planned compiler');
        ok(!index.get('B.md')?.neighbours.has(moved.path) && index.get('A.md')?.neighbours.has('B.md'), 'Only surviving declarations');
        return true;
      } finally { resume(); release?.(); releasePeer?.(); }
    }
    if (reported) addBranch();
    else if (!freshDrop) add('Added.md', 'Parent:: [[B]]');
    open();
    p.registerReactiveIndexListeners();
    /** Reproduce the same sequence of native moves before or after recovery takes over. */
    const changeFolder = () => {
      if (reported) {
        if (transferNote) nameFile(moved, 'Old/Target.md', branch);
        edit(moved, 'Parent:: [[A]]');
        rename('Renamed');
        nameFile(moved, 'Renamed/Changed.md');
        if (existingPicture) nameFile(picture, 'Renamed/Image.png', branch);
        edit(moved, 'Parent:: [[B]]');
        rename('Other/Renamed');
      } else {
        if (survivingTransfer) nameFile(picture, 'Old/Image.png', branch);
        rename('Moved');
      }
    };
    const progress = index.noteSnapshotHydrationProgress.bind(index);
    if (partialPatch) {
      const read = index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
      index.indexedDb.iterateSnapshotPages = /** Hold delivery at a desktop checkpoint without relying on renderer timing. */
        async (meta, visit, current, fail, ...args) => {
          if (index.snapshotHydrationDiagnostics.attempts !== 1) return read(meta, visit, current, fail, ...args);
          let delivered = 0;
          const complete = await read(meta, /** Only the first chunk reaches the real private decoder. */ page => {
            if (delivered < 512) { visit(page); delivered++; }
          }, current, fail, ...args);
          ok(complete && delivered === 512 && await index.initializeOnDemandBaseline(), 'Complete first chunk and visible baseline');
          if (patchGap) ok(index.materializeFile(moved.path, moved), 'Unrelated publication before a genuine file patch');
          if (twoBaselines) ok(await index.refreshOnDemandGraph([], true), 'Second visible baseline before file publication');
          if (!baselineOnly) {
            const patch = await index.patchMarkdownPaths(['B.md'], {useDurableCache: true});
            ok(patch.outcome === 'patched' && index.snapshotForegroundWindow?.paths.has('B.md'), 'Real visible file commit');
          }
          vault.trigger('create', add('Temporary.png'));
          host.trigger('resolved');
          ok(!current('checkpoint'), 'Membership invalidates the first chunk before a rename is available');
          fail(damaged ? 'invalid-chunk' : 'cancelled');
          return false;
        };
      if (lateGap) {
        const join = index.awaitStartupSourceAuthority.bind(index);
        index.awaitStartupSourceAuthority = /** A new unrelated publication while waiting invalidates a previously exact interval. */
          async (...args) => {
            if (branch.path === 'Old') ok(index.materializeFile(moved.path, moved), 'New publication during source closure');
            return join(...args);
          };
      }
    }
    if (firstRead) {
      let active;
      const read = index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
      index.indexedDb.iterateSnapshotPages = /** Interrupt the first completed transaction before it can expose a page. */ async (...args) => {
        if (index.snapshotHydrationDiagnostics.attempts === 1) {
          ok(await index.initializeOnDemandBaseline(), 'The visible center has a physical baseline');
          if (wave) {
            for (const file of [...unaffected, late]) host.trigger('resolve', file);
            host.trigger('resolved');
            ok(source.pendingGraphSources().size > 256 && source.isInitialResolutionObservation(unaffected[0].path),
              'Startup resolver observations exceed the repair budget before the real edit');
          }
          const current = args[2];
          args[2] = /** A real rename replaces that public baseline while the private page is in flight. */ operation => {
            if (operation === 'transaction' && branch.path === 'Old') nameFile(moved, 'Old/Renamed.md');
            return current(operation);
          };
        } else if (wave) {
          ok(source.pendingGraphSources().size > 256, 'The sweep alone cannot acknowledge any graph entries');
          const visit = args[1];
          args[1] = /** Simulate an older saved signature and a new dependent while the new reader is private. */ page => {
            if (drift && page.path === unaffected[1].path) source.noteGraphSourceChange(page.path);
            if (drift && page.path === unaffected[3].path) f.metadata.set(page.path, {...f.metadata.get(page.path)});
            return visit((overflow && page.path.startsWith('Untouched-') || drift && page.path === unaffected[0].path)
              ? {...page, semanticSignature: 'older-graph'} : page);
          };
        }
        const complete = await read(...args);
        if (!complete && early === 'transaction-active' && !active) {
          active = index.patchMarkdownPaths(['B.md'], {useDurableCache: true});
          ok(index.building && index.patchingMarkdown, 'The visible peer is busy when the retired reader returns');
        }
        return complete;
      };
      const join = index.awaitStartupSourceAuthority.bind(index);
      index.awaitStartupSourceAuthority = /** Rebuild local presentation for a changed tree during verification. */ async (...args) => {
        if (branch.path === 'Old') {
          if (gap) ok(index.materializeFile(moved.path, moved), 'An independent publication precedes the second baseline');
          if (peer) {
            const patched = await (active ?? index.patchMarkdownPaths(['B.md'], {useDurableCache: true}));
            ok(patched.outcome === 'patched' && index.semanticFingerprints.has('B.md')
              && index.snapshotForegroundWindow?.paths.has('B.md'), 'A visible unchanged peer committed during the first baseline');
            if (missingPeer) index.semanticFingerprints.delete('B.md');
            if (wrongPeer) {
              index.semanticFingerprints.set('B.md', 'different');
              index.fieldCache.get('B.md').semanticSignature = 'different';
            }
          }
          if (liveUrls) {
            for (const suffix of ['first', 'second', '']) {
              edit(moved, 'Parent:: [[B]]' + (suffix ? '\nhttps://example.org/' + suffix : ''));
              await index.refreshUrlOwner(moved.path);
              const links = index.urlState.pages.get(moved.path)?.neighbours;
              equal([...(links?.keys() ?? [])], suffix ? ['https://example.org/' + suffix] : [], 'Only the current URL remains');
            }
          }
          changeFolder();
          ok(await index.refreshOnDemandGraph([], true), 'Current structural presentation refreshed');
          if (peer) ok(!index.semanticFingerprints.has('B.md'), 'A structural publication cannot certify live semantics');
        }
        return join(...args);
      };
    }
    if (partial) {
      const read = index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
      index.indexedDb.iterateSnapshotPages = /** A user can navigate to the added note before the private stream completes. */ async (...args) => {
        if (index.snapshotHydrationDiagnostics.attempts === 1) {
          await index.publishHostMetadataPreview(moved.path);
          ok(index.get(moved.path)?.file === moved, 'The transient center has a live native binding');
        }
        return read(...args);
      };
    }
    index.noteSnapshotHydrationProgress = /** Supersede an already public preview, or interrupt relation decoding. */ (run, phase) => {
      progress(run, phase);
      if (partial && phase === 'pages' && index.snapshotHydrationDiagnostics.pages === 5) {
        nameFile(moved, 'Old/Renamed.md');
        if (early === 'mid-folder') {
          nameFile(moved, 'Old/Again.md');
          changeFolder();
        }
      } else if (interruptedBuild) {
        if (phase === 'pages' && !f.files.has('Added.png')) {
          vault.trigger('create', add('Added.png'));
          host.trigger('resolved');
        }
      } else if (witness) {
        if (phase === 'pages' && witness.path === 'Witness.md') nameFile(witness, 'RenamedWitness.md');
      } else if (!closure && phase === 'relations' && branch.path === 'Old') changeFolder();
    };
    const source = index.sourceAcquisition, repository = source.repository;
    if (closure) {
      const flush = source.flush.bind(source);
      source.flush = /** Release the verifier only when the real restored plan has joined its source work. */ () => {
        const joined = flush();
        if (index.getSnapshotHydrationDiagnostics().repairAttempts) repairEntered.resolve();
        return joined;
      };
    }
    if (overlap) {
      const tombstone = repository.tombstone.bind(repository), lookup = repository.lookupLocalDependencyCounts.bind(repository);
      const reached = Promise.withResolvers(), release = Promise.withResolvers();
      let held = false, sampled = false, timer;
      stopOverlap = () => { clearTimeout(timer); reached.resolve(); release.resolve(); };
      repository.tombstone = /** Hold only the retry of a queued deletion, never the first retirement. */ async (...args) => {
        if (changed && repository.retryTask && !held) {
          held = true;
          timer ??= setTimeout(stopOverlap, 3000);
          reached.resolve();
          await release.promise;
        }
        return tombstone(...args);
      };
      repository.lookupLocalDependencyCounts = /** Interrupt the first header pass normally, then overlap its successor. */ async (...args) => {
        if (!changed || sampled || !source.restartWriterWindow || source.restartTiming.attempts !== 1) return lookup(...args);
        sampled = true;
        timer ??= setTimeout(stopOverlap, 3000);
        await reached.promise;
        const result = await lookup(...args);
        ok(held && repository.retryTask && result.reason === 'unsaved', 'Opening sees the retry with its deletion masks intact');
        release.resolve();
        return result;
      };
    }
    if (drift) {
      const observe = source.observeSnapshotResolvers.bind(source);
      source.observeSnapshotResolvers = /** A failed optional comparison must not abort source verification. */ compare =>
        observe((file, body) => file === unaffected[4] ? Promise.reject(new Error('Unavailable comparison')) : compare(file, body));
    }
    let superseded = 0;
    if (sweep || reselect) {
      const validate = repository.validateLocalDependencies.bind(repository);
      repository.validateLocalDependencies = /** Change the selected root once, or again during the fresh lookup. */ async (...args) => {
        if (args[3] && superseded < (sweep ? 2 : 1)) {
          ++superseded;
          equal(await repository.ensureLocalDependencies('B.md', 77 + superseded, 88), 'ready', 'Real coordinate change');
        }
        return validate(...args);
      };
    }
    const retirement = mode === 'reported-queued' ? 'flush' : 'tombstone';
    for (const name of ['headPage', 'inspectWithLocalDependencies', ...(afterPages ? [retirement] : [])]) {
      const read = repository[name].bind(repository);
      repository[name] = /** Interrupt a header read, a broad inspection or post-header retirement. */ async (...args) => {
        const result = await read(...args);
        retry ??= p.startupDiagnostics.sourceRetry();
        if (closure && args[2]?.hostObservations && !args[2].sourceId && branch.path === 'Old') {
          await repairEntered.promise;
          if (p.unloading) return result;
          changeFolder();
          // Cross a second source capture before deleting the subtree. Each event wave
          // supersedes a distinct proof, so the repair's first flush alone cannot settle.
          return result;
        }
        if (partialPatch && args[2]?.hostObservations && branch.path === 'Old') {
          remove(f.files.get('Temporary.png'));
          if (freshDrop) remove(f.files.get('Untouched-509.png'));
          changeFolder();
        }
        if (partial && args[2]?.hostObservations && branch.path === 'Old' && moved.path === 'Old/Renamed.md') changeFolder();
        if (name === retirement ? source.getRecoveryDiagnostics().localAuthorityReady
          : args[2]?.hostObservations || source.activeInventoryReceipt) interrupt();
        return result;
      };
    }
    if (interruptedBuild) {
      const build = M.GraphBuilder.prototype.buildStructuralNodeBaseline;
      M.GraphBuilder.prototype.buildStructuralNodeBaseline = /** Interrupt the optional physical catalog before its private publication. */ function(...args) {
        M.GraphBuilder.prototype.buildStructuralNodeBaseline = build;
        vault.trigger('create', add('More.png'));
        host.trigger('resolved');
        return build.apply(this, args);
      };
    }
    let liveCommit;
    if (early === 'foreground') {
      const join = index.awaitStartupSourceAuthority.bind(index);
      index.awaitStartupSourceAuthority = /** Publish the live owner before the saved graph can reopen. */ async (...args) => {
        const closed = await join(...args);
        if (closed && !liveCommit) {
          const patched = await index.patchMarkdownPaths([late.path], {useDurableCache: true});
          liveCommit = [patched.outcome, index.get(late.path)?.neighbours.has('A.md')];
        }
        return closed;
      };
    }
    if (early) {
      const checkpoint = index.indexedDb.backgroundCheckpoint;
      index.indexedDb.backgroundCheckpoint = /** Move the folder before opening the first page transaction. */ async (...args) => {
        await checkpoint?.(...args);
        if (!firstRead && !partial && !partialPatch && index.snapshotHydrationDiagnostics.phase === 'pages' && branch.path === 'Old') {
          changeFolder();
          if (early === 'foreground') {
            host.resolvedLinks[late.path] = {'A.md': 1};
            f.metadata.set(late.path, {frontmatter: {Parent: '[[A]]'}, links: [], embeds: []});
            edit(late, 'Parent:: [[A]]');
          }
        }
        else if ((early === 'repeat' || early === 'mid-repeat') && index.snapshotHydrationDiagnostics.phase === 'pages'
          && index.snapshotHydrationDiagnostics.attempts === 2 && !f.files.has('More.png')) {
          vault.trigger('create', add('More.png'));
          host.trigger('resolved');
        }
      };
    }
    const preview = await restore();
    ok(preview.partial && preview.fresh === freshDrop, 'Expected freshness before the live changes');
    if (!freshDrop) p.indexBacklogReasons.add('startup:stale-snapshot');
    await index.waitForSnapshotHydration();
    const failure = index.getSnapshotHydrationDiagnostics().firstFailure;
    if (closure) {
      ok(!failure && index.isFullSnapshotHydrated() && index.hasIncrementalRestorePatch() && index.hasSourceBackedStartup(),
        'The stale snapshot fully hydrated before starting source-backed repair');
    } else if (interruptedBuild) {
      equal([failure?.phase, failure?.reason], ['pages', 'physical-membership-changed'], 'Private candidate rejected during page decoding');
      ok(!index.hasPhysicalBaseline() && index.size, 'Only the public preview remains');
      const build = M.GraphBuilder.prototype.buildStructuralBaseline;
      M.GraphBuilder.prototype.buildStructuralBaseline = /** A real root-only move cancels the first private graph builder. */ function(...args) {
        M.GraphBuilder.prototype.buildStructuralBaseline = build;
        changeFolder();
        interrupt();
        return build.apply(this, args);
      };
    } else if (afterPages) {
      equal([failure?.phase, failure?.reason, failure?.publicationCause], ['pages', 'publication-superseded', 'rename'],
        'An earlier live file rename supersedes the public view');
      ok(source.getRecoveryDiagnostics().localAuthorityReady && !p.initialIndexComplete, 'The restart header has closed before graph takeover');
      ok(source.hydratingFolders, 'Source recovery retained the native membership observation');
      if (mode === 'reported-policy') {
        index.invalidateSemanticPolicy();
        ok(!source.hydratingFolders, 'Policy replacement retires the previous observation');
        return true;
      }
      changeFolder();
      if (mode === 'reported-shutdown') {
        close();
        ok(!source.hydratingFolders && !source.hasSemanticDependencies(), 'Shutdown revokes both membership and source authority');
        equal(p.startupDiagnostics.snapshot().sessionWork.completeSnapshotSaves, 0, 'No private graph is activated on shutdown');
        return true;
      }
    } else if (early) {
      if (early === 'foreground') equal(liveCommit, ['patched', true], 'Replacement published before retry');
      if (firstRead) equal([failure?.phase, failure?.reason, failure?.publicationCause, failure?.operation, failure?.pages],
        ['pages', 'publication-superseded', 'rename', 'transaction', 0], 'Rename while a physical baseline is visible');
      else if (partialPatch) equal([failure?.phase, failure?.reason, failure?.publicationCause, failure?.operation, failure?.pages],
        ['pages', 'physical-membership-changed', baselineOnly ? 'snapshot' : 'file-patch', 'checkpoint', 512],
        'Physical change at the first page checkpoint');
      else if (partial) equal([failure?.phase, failure?.reason, failure?.publicationCause, failure?.pages],
        ['pages', early === 'mid-folder' ? 'physical-membership-changed' : 'publication-superseded', 'rename', 5],
        'A live rename supersedes the partially decoded graph');
      else equal([failure?.phase, failure?.reason, failure?.pages], ['pages', 'physical-membership-changed', 0], 'No pages decoded yet');
      const stats = index.getSnapshotHydrationDiagnostics();
      if (wave) {
        equal([stats.topologyJournal, stats.topologyResolverCandidates, stats.topologyResolverMatches],
          [unaffected.length + 7, unaffected.length - Number(drift), overflow ? 0 : unaffected.length - (drift ? 4 : 0)],
          'Resolver proofs need exact saved signatures and unchanged graph sequences');
        if (overflow) equal(stats.topologyBlock, 'journal-limit', 'Too many older signatures require a rebuild');
        else {
          const journal = source.pendingGraphSources();
          ok(journal.has(late.path) && !journal.has(unaffected[2].path), 'Only verified unchanged work is retired');
          if (drift) for (const n of [0, 1, 3, 4]) ok(journal.has(unaffected[n].path),
            'An older signature, new dependency, replaced metadata and failed comparison all retain graph work');
        }
      }
      if (firstRead) equal(stats.topologyBaselines, 2, 'Count actual structural publications, not preview requests');
      if (partialPatch) {
        equal([stats.attempts, stats.topologyRechecks, stats.topologyRetries, index.hasIncrementalRestorePatch()],
          patchGap || damaged || baselineOnly ? [1, 0, 0, false] : lateGap || freshDrop ? [1, 1, 0, false] : [2, 1, 1, true],
          'Only a fully accounted partial read may restart');
        equal([stats.topologyAdmission, stats.topologyPublications, stats.topologyInitialBaselines, stats.topologyFilePatches, stats.topologyRenames],
          baselineOnly ? ['no-live-commit', 1, 1, 0, 0] :
          [patchGap ? 'publication-gap' : damaged ? 'reader-failed' : 'membership', patchGap || twoBaselines ? 3 : 2,
            twoBaselines ? 2 : 1, 1, 0], 'Explain the actual partial read decision');
        if (lateGap) equal(stats.topologyBlock, 'publication-gap', 'Account for later publications too');
        else if (freshDrop) equal(stats.topologyRecovery, 'delta', 'Never reopen the known-deleted saved file');
        else if (!patchGap && !damaged && !baselineOnly) equal(stats.topologyRecovery, 'restored', 'Fresh decode after source closure');
      }
      if (gap) equal([stats.topologyRecovery, stats.topologyBlock, stats.attempts, stats.topologyRetries],
        ['unsettled', 'publication-gap', 1, 0], 'An unrelated publication still blocks reopening');
      else if (missingPeer) equal([stats.topologyRecovery, stats.attempts, stats.topologyRetries],
        ['proof', 1, 0], 'Only a proven peer may survive the structural refresh');
      else if (partial || firstRead) equal(stats.topologyRecovery, early === 'mid-repeat' || wrongPeer || overflow ? 'rejected' : 'restored', 'Final retry outcome');
      if (!gap && !missingPeer && !partialPatch) equal([stats.attempts, stats.topologyRechecks, stats.topologyRetries, index.hasIncrementalRestorePatch()],
        [2, 1, 1, early !== 'repeat' && early !== 'mid-repeat' && early !== 'saved' && !wrongPeer && !overflow], 'Recover the original generation at most once ' +
          JSON.stringify([stats.route, stats.topologyRecovery, stats.firstFailure, stats.retryFailure, f.files.has('More.png'), index.getHostStructuralRevision()]));
    } else equal([failure?.phase, failure?.reason], ['relations', 'physical-membership-changed'], 'Private candidate rejected');
    let writing;
    const persist = index.persistIndexedDbSnapshot.bind(index);
    index.persistIndexedDbSnapshot = /** Join the actual startup save without forcing it. */ (...args) => writing = persist(...args);
    await p.finishStartupIndexPreparation();
    if (deferredHost) {
      ok(!p.initialIndexComplete && !index.publicApiCoverage().complete && !index.hasIncrementalRestorePatch(),
        'Stale presentation has retired the invalid repair and cannot claim authority during metadata delay');
      const work = p.startupDiagnostics.snapshot().sessionWork;
      equal([work.fullBuildStarts, work.completeSnapshotSaves, (await f.cache.readSnapshotMeta()).generation],
        [0, 0, before.generation], 'No competing writer or replacement generation during source recovery');
      if (deferredMetadata) {
        f.metadata.set(late.path, lateMetadata);
        host.trigger('changed', late);
      } else {
        host.isCacheClean = /** A real closing event releases the waiting observer. */ () => true;
        host.trigger('resolve', late);
        host.trigger('resolved');
      }
    }
    if (interruptedBuild || closure) {
      if (interruptedBuild) ok(changed && !p.initialIndexComplete && !index.isFullSnapshotHydrated(), 'Cancelled startup cannot publish');
      // No periodic recovery or visibility trigger is installed. Source completion must resume startup.
      const deadline = performance.now() + 10000;
      while (!p.initialIndexComplete && performance.now() < deadline) {
        await new Promise(/** Observe without driving work. */ done => window.setTimeout(done, 20));
      }
      ok(p.initialIndexComplete, 'The coordinator must settle on its own after source recovery ' + JSON.stringify([
        index.currentSemanticPreparationFailure(settings.lastActivePath), index.completePhysicalFolderInventory,
        source.hasSemanticDependencies(), index.hasBlockingSemanticPreparation(true), index.getGraphBuildDiagnostics().recent,
        p.initialIndexRepairDiagnostics(), p.startupDiagnostics.snapshot().sessionWork]));
      await p.initialIndexTask;
    }
    if (closure) {
      const builds = index.getGraphBuildDiagnostics().recent;
      equal(builds.map(/** Only a closed source may replace the cached presentation. */ build =>
        [build.trigger, build.sourceAuthorityReadyAtStart, build.inventoryPauseRequested, build.outcome]),
        [['startup:source-adoption', true, false, 'complete']], 'The stale repair waits for a verified source before compilation');
      const repair = index.getSnapshotHydrationDiagnostics(), recovery = p.initialIndexRepairDiagnostics();
      equal([repair.repairAttempts, repair.firstRepairBlock, recovery.builds], [1, 'structure-changed', 1],
        'A folder change retires the invalid repair exactly once');
      if (deferredHost) equal([recovery.adoptions, recovery.resumes], [2, 1], 'A source signal wakes the stalled adopter once');
    }
    ok(changed && p.initialIndexComplete && !p.indexDirty, 'The changed inventory settled: ' + [...p.indexBacklogReasons]);
    ok(!source.hydratingFolders, 'The source listener released the restore inventory');
    checkGraph();
    if (early === 'temporary') ok(!writing && !index.getSnapshotPersistenceDiagnostics().pending, 'A vanished addition needs no writer');
    else ok(writing && await writing, 'One complete replacement activated');
    if (early === 'foreground') ok(index.getSnapshotPersistenceDiagnostics().lastRepair?.forced >= 1,
      'A foreground resolution receipt cannot be consumed twice');
    const current = await f.cache.readSnapshotMeta();
    ok((early === 'temporary' ? current.generation === before.generation : current.generation !== before.generation)
      && current.vaultSignature === M.computeVaultSignature(f.app), 'Current tree persisted');
    const work = p.startupDiagnostics.snapshot().sessionWork;
    equal([work.completeSnapshotSaves, work.fullBuildStarts], [early === 'temporary' ? 0 : 1,
      firstRead && !gap && !missingPeer && !wrongPeer && !overflow || early === true || early === 'temporary' || early === 'foreground'
        || early === 'mid-page' || early === 'mid-folder' || early === 'mid-patch' || twoBaselines ? 0 : 1],
    'Only one writer for the surviving changes');
    const recovery = source.getRecoveryDiagnostics();
    const passes = recovery.inventories.recent;
    const counts = recovery.restartRootFailures;
    if (sweep || reselect) {
      const opening = reselect ? firstOpening : counts;
      equal([superseded, opening?.openingSuperseded, opening?.retries, opening?.recovered],
        [sweep ? 2 : 1, sweep ? 2 : 1, 1, sweep ? 0 : 1], 'Only one retry of the superseded opening');
    }
    if (reselect) {
      // These totals span both passes. A second retry needs its own observed pending
      // writer, a successful join or repair and a fresh, successful opening lookup.
      const pending = counts.openingUnsaved + counts.openingPending;
      ok(pending <= 1, 'At most one pending writer can interrupt the second opening');
      equal([counts.openingSuperseded, counts.joined + counts.repaired,
        counts.retries - firstOpening.retries, counts.recovered - firstOpening.recovered],
        [1, pending, pending, pending], 'Account for each opening retry independently');
    }
    const expected = uncertain || sweep ? ['cancelled', 'complete'] : deferredMetadata ? ['incomplete', 'complete']
      : mode === 'reported-inside' ? ['complete'] : [];
    equal(passes.map(/** Only unproven changes require full cached verification. */ row => row.outcome),
      expected, 'Only an unproven input needs broad recovery ' + JSON.stringify([recovery.restartOutcome, recovery.restartFirstSequenceBlock,
        recovery.folderProofFailure, recovery.restartRootFailures, recovery.restartOwnersExamined,
        passes.map(/** Include the admission evidence in a failed assertion. */ row => row.trigger)]));
    if (overlap) {
      const expectedRetries = reselect ? 2 : 1;
      equal([counts?.openingUnsaved, counts?.retries, counts?.recovered, counts?.joined],
        [1, expectedRetries, expectedRetries, 1],
        'Join the active retirement once and select a fresh opening root');
    }
    if (deferredMetadata) {
      // A genuinely absent CachedMetadata cannot certify its restart header. Only this cause
      // may admit a broad pass, and the next pass must complete on actual metadata arrival.
      equal([passes[0].trigger, passes[0].firstProofMiss, passes[0].endCause, passes[1].trigger, recovery.metadataWaits,
        work.sourceInventoryPasses], ['startup-offline', 'metadata', 'proof-incomplete', 'local-authority-unavailable', 1, 2],
        'A missing input requires one verification and one completion after metadata arrives');
    } else if (sweep) equal(passes[0].trigger, 'startup-offline', 'Repeated root loss requires the normal startup check');
    else if (expected.length) equal(passes[0].folderProofFailure,
      mode === 'replacement' ? 'startup-markdown-replaced' : mode === 'unconfirmed' ? 'mutation-invalidated' : 'startup-membership',
      'Preserve the rejected membership proof on the pass it admitted');
    if (uncertain || sweep) equal(passes[1].folderProofFailure, 'startup-sweep', 'Broad validation retires the native observation');
    equal(retry && [retry.pass, retry.reason], uncertain || sweep ? [2, 'scope-changed'] : deferredMetadata ? [2, 'metadata'] : null,
      'Show only an actual retry');
    equal(p.startupDiagnostics.sourceRetry(), null, 'The retry label ends at source closure');
    if (!expected.length) equal([recovery.restartOutcome, recovery.restartHeaderInterruptions, work.sourceInventoryPasses],
      ['accepted', afterPages || interruptedBuild ? 0 : closure ? 2 : 1, 0], 'Only a change during the header comparison interrupts it');
    if (rootFirst) equal([recovery.folderRechecks, recovery.folderRecheckSuccesses], [2, 2],
      'One final membership check per delayed rename covers both the initial move and the later move of the renamed child');
    if (reported) {
      const counters = index.getSourceAcquisitionCounters();
      if (afterPages) equal([counters.vaultReads, counters.parses, counters.failures], [3, 3, 0],
        'Only the initial addition, renamed witness and late edit need bodies');
      else equal([counters.vaultReads, counters.parses, counters.failures],
        early === 'temporary' ? [0, 0, 0] : [1, 1, 0], 'Only the surviving edit needs a body');
    }
    const resolutions = [];
    equal(await repository.visit('A.md', 'resolution', /** Verify the durable binding, independently of the visible graph. */ rows => {
      for (const row of rows) if (row.kind === 'reference-resolution') resolutions.push(row.target?.entity?.id);
      return true;
    }), 'ready', 'Current source resolution available');
    ok(resolutions.includes('Other/Target.md') && !resolutions.includes('Old/Target.md'),
      'Durable resolution follows the current ambiguous target: ' + JSON.stringify(resolutions));
    /** A later restore must not recreate either deleted URL from an obsolete owner record. */
    const verifyUrls = async () => {
      if (!liveUrls) return;
      ok(await index.startBackgroundUrlIndex(), 'Independent URL discovery completed');
      for (const suffix of ['first', 'second']) {
        const path = 'https://example.org/' + suffix;
        ok(!index.get(path)?.neighbours.size && !index.urlState.pages.get(path)?.neighbours.size, 'No deleted URL incidence');
      }
    };
    await verifyUrls();
    for (let n = 0; n < 2; n++) {
      open();
      const saved = await restore();
      p.classifyPreRestoreChanges(saved.fresh);
      await p.finishStartupIndexPreparation();
      ok(await index.flushSourceRepository() && saved.fresh && p.initialIndexComplete && !p.indexDirty, 'Warm restart fresh');
      checkGraph();
      await verifyUrls();
      if (liveUrls) equal(index.getUrlIndexProgress().reads, 0, 'No missing URL owner on restart');
      const counters = index.getSourceAcquisitionCounters(), warm = p.startupDiagnostics.snapshot().sessionWork;
      equal([warm.sourceInventoryPasses, warm.fullBuildStarts, warm.completeSnapshotSaves, counters.vaultReads,
        counters.parses, counters.repaired], [0, 0, 0, 0, 0, 0], 'No restart audit, writer or source repair');
      equal((await f.cache.readSnapshotMeta()).generation, current.generation, 'Durable root reused');
    }
    return true;
  } finally { repairEntered?.resolve(); stopOverlap?.(); close(); f.close(); }
}

const prefixedChildren = ['reported-child-before', 'reported-child-after', 'reported-child-late', 'reported-child-delayed',
  'reported-child-delete', 'reported-child-transfer', 'reported-child-attachment', 'reported-child-import'];
for (const [mode, early] of [['reported-child-attachment', 'mid-page'], ['reported-child-attachment', 'mid-repeat'], ['reported-child-attachment', 'mid-folder'],
  ['reported-child-attachment', 'mid-patch'], ['reported-child-attachment', 'mid-patch-gap'],
  ['reported-child-attachment', 'mid-patch-refresh'], ['reported-child-attachment', 'mid-patch-late-gap'],
  ['reported-child-attachment', 'mid-patch-storage'],
  ['reported-child-attachment', 'mid-patch-baseline'], ['delete', 'mid-patch-deleted'],
  ['reported-child-attachment', 'transaction'], ['reported-child-attachment', 'transaction-url'],
  ['reported-child-attachment', 'transaction-gap'],
  ['reported-child-attachment', 'transaction-peer'], ['reported-child-attachment', 'transaction-unproven'],
  ['reported-child-attachment', 'transaction-active'], ['reported-child-attachment', 'transaction-mismatch'],
  ['reported-child-attachment', 'transaction-sweep'], ['reported-child-attachment', 'transaction-reselect'],
  ['reported-child-attachment', 'transaction-reselect-overlap'],
  ['reported-child-attachment', 'transaction-wave'], ['reported-child-attachment', 'transaction-drift'],
  ['reported-child-attachment', 'transaction-overflow'],
  ['reported-child-attachment', true], ['reported-child-delete', true],
  ['reported-outside', true], ['reported-child-attachment', 'repeat'], ['reported-child-attachment', 'temporary'],
  ['reported-child-attachment', 'foreground'], ['delete', 'saved']]) {
  test((String(early).startsWith('mid-') ? 'change during page decoding: ' : 'topology changed before the first page: ') + mode + ' ' + early, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(${mixedFolderRecovery})(${JSON.stringify(centerGateSettings())}, ${JSON.stringify(mode)}, false, ${JSON.stringify(early)})`));
    } finally { await browser.cleanup(); }
  });
}
for (const mode of ['reported-child-closure', 'reported-child-metadata', 'reported-child-resolver', 'reported-child-deleted-center']) {
  test('mixed folder changes after full hydration during source closure: ' + mode,
    /** Hold the actual restart comparison across cached publication. */ async () => {
      const browser = await chromiumHarness(bundle);
      try {
        await browser.evaluate(contributorBrowserInitialize);
        assert(await browser.evaluate(`(${mixedFolderRecovery})(${JSON.stringify(centerGateSettings())}, ${JSON.stringify(mode)})`));
      } finally { await browser.cleanup(); }
    });
}
for (const mode of ['exact', 'surviving-transfer', 'delete', 'delete-overlap', 'replacement', 'unconfirmed', 'reported-inside', 'reported-outside', 'reported-root-first', ...prefixedChildren, 'reported-structural',
  'split-deletion', 'split-late-folders']) test('mixed folder changes during relation hydration: ' + mode,
  /** Host events are synthetic. The source, storage, graph and scheduling owners are production code. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(${mixedFolderRecovery})(${JSON.stringify(centerGateSettings())}, ${JSON.stringify(mode)})`));
    } finally { await browser.cleanup(); }
  });

for (const mode of ['reported-outside', 'reported-inside', 'reported-root-first', ...prefixedChildren, 'reported-queued', 'reported-shutdown', 'reported-policy']) test('folder changes after superseded page hydration: ' + mode,
  /** Interrupt ordinary retirements or their durable drain, including explicit unload before graph takeover. */ async () => {
    const browser = await chromiumHarness(bundle);
    try {
      await browser.evaluate(contributorBrowserInitialize);
      assert(await browser.evaluate(`(${mixedFolderRecovery})(${JSON.stringify(centerGateSettings())}, ${JSON.stringify(mode)}, true)`));
    } finally { await browser.cleanup(); }
  });

test('closed source inventory chooses batched startup after graph recovery falls through',async()=>{
 const browser=await chromiumHarness(bundle);
 try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
  assert.equal(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('closed-source-startup-fallback'),view=(${centerGateSettings.toString()})();let index;
   try{
    f.app.vault.getName=()=> 'closed-source-startup-fallback';
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
    f.add('A.md','Friends:: [[B]]');f.add('B.md','');await f.acquire();ok(await f.acquisition.reconcile(),'Real source projection closes');f.acquisition.close();
    const settings={...view,indexingMode:'eager',hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[],exclusions:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:false,tagStyleList:[],baseNodeStyle:{maxLabelLength:30},lastActivePath:'A.md',pinnedNodes:[]};
    const p=new M.StartupSourceCoordinator();Object.assign(p,{app:f.app,settings,layoutReady:true,indexDirty:true,rebuildTimer:null,
      startupDiagnostics:{recordWork(){},mark(){},progress(){return null;}},notifyIndexStatus(){},hasVisibleKplexSurface:()=>true,
      refreshBookmarkedEntryPoints:async()=>{},startupGraphSeedPaths:()=>['A.md'],pruneMissingDirtyMarkdownPaths(){},scheduleRebuild(){}});
    p.startupDiagnostics=new M.StartupDiagnostics();p.startupDiagnostics.begin(false);index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};index.sourceAcquisition.enableInventory();ok(await index.sourceAcquisition.reconcile(),'Restart source inventory actually closes');
    equal(index.hasSourceBackedStartup(),false,'Graph recovery did not install its special source-backed startup state');
    ok(index.hasReusableSourceInventory(),'Closed sources retain their independent authority');
    let progressive=0,batched=0,options;const full=index.rebuild,partial=index.rebuildProgressively;
    index.rebuild=function(value){batched++;options=value;return full.call(this,value);};
    index.rebuildProgressively=function(...args){progressive++;return partial.apply(this,args);};
    await p.performRebuild(false,false,'startup:initial-index',true);
    equal(progressive,0,'Closed source fallback must not repeat per-file progressive graph publication');
    equal(batched,1,'One actual existing batched compiler');
    ok(options.retainSourceInventory,'Keep closed inventory');
    equal(options.diagnostics?.trigger,'startup:initial-index','Record the normal startup trigger');
    ok(p.initialIndexComplete&&index.isFullSnapshotHydrated(),'Actual complete graph finishes startup');
    ok(index.sourceAcquisition.hasSemanticDependencies(),'Source authority survives the batched rebuild');return true;
   }finally{index?.destroy();f.close();}
  })()`),true);
 }finally{await browser.cleanup();}
});

/** A deleted saved center cannot bootstrap its own semantics. The coordinator can recover only by
 * completing its already planned Eager compilation, while other active failures remain blocking. */
test('source-only startup with a missing saved note keeps live demand and compiler authority separate',async t=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    for(const mode of ['deleted','uppercase','hidden','other','present','virtual','budget','unrelated','existing','placeholder','policy']){
      await t.test(mode,async()=>{
        assert.equal(await browser.evaluate(`(async()=>{
          const M=sourceModules,mode=${JSON.stringify(mode)},f=await fixture('missing-saved-'+mode);
          const centerGateSettings=${centerGateSettings.toString()};
          const active=mode!=='hidden'&&mode!=='policy',missing=!['present','policy','unrelated','existing'].includes(mode);
          let index,release,p;
          try{
            f.app.vault.getName=()=> 'missing-saved-'+mode;
            f.add('A.md',mode==='placeholder'?'Friends:: [[Gone.md]]':'Friends:: [[B]]');f.add('B.md','');f.add('Gone.md','');
            if(mode==='placeholder')f.app.metadataCache.unresolvedLinks['A.md']={'Gone.md':1};
            await f.acquire();ok(await f.acquisition.reconcile(),'Durable neutral inventory');
            f.acquisition.close();
            // The plugin was closed. There is no active snapshot and no live deletion event.
            f.files.delete('Gone.md');f.metadata.delete('Gone.md');f.texts.delete('Gone.md');
            const saved=mode==='uppercase'?'Gone.MD':mode==='virtual'?'tag:Unresolved.md':missing?'Gone.md':'A.md';
            const settings={indexingMode:'eager',...centerGateSettings({showFolderNodes:false}),lastActivePath:saved,pinnedNodes:[],maxLabelLength:30,tagStyleList:[],showFullTagName:true,
              hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false};
            p=new M.StartupSourceCoordinator();
            Object.assign(p,{app:f.app,settings,layoutReady:true,metadataStabilized:true,startupIndexPolicy:{device:'desktop',beforeView:true,mode:'eager'},
              supportEvents:{record(){}},notifyIndexStatus(){},hasVisibleKplexSurface:()=>active,refreshBookmarkedEntryPoints:async()=>{},
              startupGraphSeedPaths:()=>[settings.lastActivePath,'A.md'],registerReactiveIndexListeners(){}});
            p.startupDiagnostics=new M.StartupDiagnostics();p.startupDiagnostics.begin(false);
            index=new M.GraphIndex(p,f.app);p.index=index;index.scheduleOrphanCleanup=()=>{};
            const prepare=index.sourceAcquisition.prepareRequestedNeighborhood;
            if(mode==='budget'||mode==='existing')index.sourceAcquisition.prepareRequestedNeighborhood=function(request,...args){
              if(request.center.id==='A.md')return Promise.resolve({outcome:'pending',reason:mode==='budget'?'decode-budget':'missing-center'});
              return prepare.call(this,request,...args);
            };
            let builds=0;
            const rebuild=index.rebuild;
            /** Observe authority before the actual compiler, never substituting a synthetic result. */
            index.rebuild=function(...args){
              builds++;
              if(mode==='deleted'||mode==='uppercase')ok(index.hasPendingSemanticPreparation(),'Live demand stays pending through handoff');
              return rebuild.apply(this,args);
            };
            if(active)release=index.acquireSemanticDemand(mode==='unrelated'?'Other.md':mode==='other'||mode==='budget'?'A.md':saved);
            await p.startIndexPreparation();
            ok(index.sourceAcquisition.hasSemanticDependencies(),'Real current source authority');
            if(['budget','unrelated','existing','virtual'].includes(mode)){
              ok(!p.initialIndexComplete&&index.hasPendingSemanticPreparation(),'Reject a live failure unrelated to an absent saved center');
              equal(index.getSemanticPreparationFailure(),mode==='budget'?'decode-budget':'missing-center','Keep the actual current failure');
              equal(builds,0,'No recovery compiler for unrelated failures');
            }else{
              ok(p.initialIndexComplete&&index.isFullSnapshotHydrated(),'Complete the ordinary Eager startup');
              equal(builds,1,'One planned source adoption build');
              ok(!index.hasPendingSemanticPreparation(),'Complete graph settles');
              ok(index.publicApiCoverage().complete,'Global coverage comes from the real compilation');
              if(mode==='placeholder')ok(index.get('Gone.md')?.neighbours.has('A.md'),'Retain incoming evidence on the placeholder');
              else ok(index.get('A.md')?.neighbours.get('B.md')?.isLeftFriend,'Keep surviving authored relationships');
              if(mode==='policy'){
                settings.lastActivePath='Gone.md';settings.hierarchy.rightFriends=['Changed'];
                index.invalidateSemanticPolicy();await index.refreshSemanticSettings();
                ok(!index.hasPendingSemanticPreparation()&&!index.getSemanticPreparationFailure(),'An absent inactive memory does not block the new policy');
                ok(!index.publicApiCoverage().complete,'A policy refresh never stamps the global graph current');
                release=index.acquireSemanticDemand('Gone.md');await index.refreshSemanticSettings();
                ok(index.hasPendingSemanticPreparation(),'A new explicit demand remains blocking');
                equal(index.getSemanticPreparationFailure(),'missing-center','Current failure is visible for live demand');
                release();release=null;await index.refreshSemanticSettings();
                ok(!index.hasPendingSemanticPreparation(),'No stale live lease');
                f.add('Gone.md','');
                ok(index.hasPendingSemanticPreparation(),'A replacement cannot inherit the absence proof');
              }
            }
            const started=builds,requests=index.getSemanticPreparationDiagnostics().requested;
            await new Promise(done=>setTimeout(done,150));
            equal([builds,index.getSemanticPreparationDiagnostics().requested],[started,requests],'No self-triggered compiler or local retry');
            ok(!p.rebuildTimer,'No deferred automatic rebuild');
            return true;
          }finally{release?.();if(p)p.unloading=true;index?.destroy();f.close();}
        })()`),true);
      });
    }
  }finally{await browser.cleanup();}
});
