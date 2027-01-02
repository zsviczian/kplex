/** Production restart adoption, interrupted body batches, cached resolver authentication, source repair, bounded snapshot reclamation and exact
 * resource-observer forwarding through real browser IndexedDB. */
import assert from "node:assert/strict";
import test from "node:test";
import { contributorBrowserBundle, contributorBrowserInitialize } from "./support/contributorBrowserFixture.mjs";
import { chromiumHarness } from "./support/browserTypeScript.mjs";
import { hostOracle, collect } from "./support/cachedSourceFixture.mjs";
import { fullCenterIndex, currentNeighborhoodView, centerGateSettings } from "./support/requestedCenterGateFixture.mjs";
import { createStartupResourceProbe } from "../scripts/testing/obsidian/startupResources.mjs";

const bundle = await contributorBrowserBundle(["src/index/GraphIndex.ts", "src/index/GraphBuilder.ts", "src/index/IndexSnapshot.ts",
  "src/core/graph/compiler.ts", "src/adapters/obsidian/metadataSourceCollector.ts", "src/adapters/obsidian/ontologySourceCollector.ts"]);

/** Native empty-link spellings retain their lexical occurrence and actual self-link count. */
for(const rawTarget of ['', ' ', 'Self']) test(`empty wikilink acquisition persists native literal ${JSON.stringify(rawTarget)} without recovery retries`,async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert(await browser.evaluate(contributorBrowserInitialize));
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('empty-wikilink-'+${JSON.stringify(rawTarget)}.length+'-'+${JSON.stringify(rawTarget === 'Self')}),raw=${JSON.stringify(rawTarget)};
   try{
    const file=f.add('Self.md','see [['+raw+']] here and [['+raw+']] again');
    const position=index=>({start:{line:0,col:index,offset:index},end:{line:0,col:index+6,offset:index+6}});
    f.metadata.get(file.path).links=[{link:raw,original:'[['+raw+']]',position:position(4)},{link:raw,original:'[['+raw+']]',position:position(24)}];
    const resolve=f.app.metadataCache.getFirstLinkpathDest;
    f.app.metadataCache.getFirstLinkpathDest=(literal,source)=>literal.trim()===''?f.files.get(source):resolve(literal,source);
    f.app.metadataCache.resolvedLinks[file.path]={[file.path]:2};
    const result=await f.acquisition.acquire(file,M.parseBodyMetadata(f.texts.get(file.path)));
    ok(result.current&&result.saved,'Native literal must be durable: '+JSON.stringify(result));
    const facts=async family=>{const values=[];equal(await f.repository.visit(file.path,family,records=>{values.push(...records);return true;}),'ready','Stored family');return values;};
    equal((await facts('metadata')).filter(record=>record.kind==='host-literal').map(record=>record.rawTarget),[raw,raw],'Keep both native lexical occurrences');
    const resolution=await facts('resolution');
    const lexicalTarget=raw===' '?undefined:file.path;
    equal(resolution.filter(record=>record.kind==='literal-resolution').map(record=>record.target?.entity.id),[lexicalTarget,lexicalTarget],'Canonical empty and explicit self literals use the host; older whitespace spelling retains its nullable binding');
    equal(resolution.filter(record=>record.kind==='host-link').map(record=>record.count),[2],'Preserve actual self-link multiplicity');
    ok(await f.acquisition.reconcile(),'Recovery closes its real source inventory');
    const before=f.acquisition.getCounters(),writes=f.work.writes.length;
    for(let attempt=0;attempt<3;attempt++){
      f.app.metadataCache.trigger('changed',file);
      ok(await f.acquisition.reconcile(),'Unchanged metadata recovery cycle '+attempt+' settles');
    }
    equal(f.acquisition.getCounters().failures,before.failures,'Completed unchanged recovery cycles cannot grow failures');
    equal(f.work.writes.length,writes,'Unchanged cycles retain the actual source head');
    equal((await facts('resolution')).filter(record=>record.kind==='host-link').map(record=>record.count),[2],'Recovery never drops valid self links');
    return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Empty native lexical facts are distinct from malformed property candidates or code text. */
test('empty wikilink support keeps missing-host and inline-code exclusion guards',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert(await browser.evaluate(contributorBrowserInitialize));
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('empty-wikilink-exclusion');
   try{
    const file=f.add('Code.md','see \\u0060[[ ]]\\u0060 here');
    ok(M.validSourceFact({kind:'host-literal',ordinal:0,rawTarget:''},'metadata'),'Actual empty native literals are valid metadata');
    ok(!M.validSourceFact({kind:'reference-candidate',valueId:'v',ordinal:0,final:true,rawTarget:'',external:false},'values'),'Empty property candidates remain invalid');
    equal(M.resolveObsidianReferenceTarget({metadataCache:f.app.metadataCache,resolvedLinkCount:()=>0},file.path,{rawTarget:'',external:false}),null,'Missing native resolution never fabricates an empty unresolved entity');
    const result=await f.acquisition.acquire(file,M.parseBodyMetadata(f.texts.get(file.path)));
    ok(result.current&&result.saved,'Inline-code-only source is durable');
    const metadata=[],resolution=[];
    equal(await f.repository.visit(file.path,'metadata',records=>{metadata.push(...records);return true;}),'ready','Read actual metadata');
    equal(await f.repository.visit(file.path,'resolution',records=>{resolution.push(...records);return true;}),'ready','Read actual resolution');
    equal(metadata.filter(record=>record.kind==='host-literal'),[],'No lexical native occurrence is invented from inline code');
    equal(resolution.filter(record=>record.kind==='host-link'||record.kind==='literal-resolution'),[],'No self relationship is invented from inline code');
    ok(await f.acquisition.reconcile(),'Code control settles naturally');equal(f.acquisition.getCounters().failures,0,'Code control has no recovery failures');return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Previously persistable nonempty spellings keep their old binding through quiet reuse.
 * Current Obsidian emits raw '' for [[ ]]; the old codec could never activate that canonical fact.
 * These legacy-shaped fixtures guard the migration boundary without invalidating unrelated heads.
 */
for(const raw of [' ','%20','#Heading','%23Heading'])test(`legacy empty-candidate resolution keeps exact durable heads on quiet restart: ${JSON.stringify(raw)}`,async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert(await browser.evaluate(contributorBrowserInitialize));
  assert(await browser.evaluate(`(async()=>{
   const M=sourceModules,f=await fixture('legacy-empty-resolution-'+${JSON.stringify(raw)}.length),raw=${JSON.stringify(raw)},expected=raw==='%20'?' ':null;let restarted;
   try{
    const file=f.add('Self.md','Legacy lexical spelling');
    const position={start:{line:0,col:0,offset:0},end:{line:0,col:6,offset:6}};
    f.metadata.get(file.path).links=[{link:raw,original:'[['+raw+']]',position}];
    f.app.metadataCache.resolvedLinks[file.path]={[file.path]:2};
    f.app.metadataCache.getFirstLinkpathDest=(literal,source)=>literal===''?f.files.get(source):f.files.get(literal)??null;
    const target=M.resolveObsidianReferenceTarget({metadataCache:f.app.metadataCache,resolvedLinkCount:()=>2},file.path,{rawTarget:raw,external:false});
    equal(target?.entity.id??null,expected,'Noncanonical spellings retain accepted null/URI-decoded unresolved binding');
    await f.acquire();ok(await f.acquisition.reconcile(),'Seed a genuine durable, closed legacy-shaped source');
    const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
    const read=async()=>{const facts=[];equal(await f.repository.visit(file.path,'resolution',records=>{facts.push(...records);return true;}),'ready','Authenticated resolution family');return facts;};
    equal((await read()).filter(record=>record.kind==='literal-resolution').map(record=>record.target?.entity.id??null),[expected],'Stored legacy binding retains exact identity');
    f.acquisition.close();f.work.reset();f.reads.length=0;f.parses.length=0;
    restarted=new M.ObsidianSourceAcquisition(f.app,f.cache,async text=>{f.parses.push(text);return M.parseBodyMetadata(text)});
    const result=await restarted.acquire(file,M.parseBodyMetadata(f.texts.get(file.path)));
    ok(result.current&&result.saved,'Quiet restart reuses the authenticated exact head');
    ok(await restarted.reconcile(),'Unchanged legacy-shaped source closes normally');
    equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads,'No source version migration or restamping');
    equal(f.work.writes,[],'No unchanged source replacement');equal(f.reads,[],'No Markdown reread');equal(f.parses,[],'No parser replay');
    const facts=await read();equal(facts.filter(record=>record.kind==='literal-resolution').map(record=>record.target?.entity.id??null),[expected],'Current resolver and reusable cached resolution agree');
    equal(facts.filter(record=>record.kind==='host-link').map(record=>record.count),[2],'Native aggregate self-link multiplicity stays intact');
    equal(restarted.getCounters().failures,0,'Quiet reuse has no repeated recovery failures');return true;
   }finally{restarted?.close();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('recovery diagnostics preserve real snapshot failure, cancellation and retry outcomes',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert(await browser.evaluate(contributorBrowserInitialize));
  assert(await browser.evaluate(`(async()=>{
   const f=await fixture('recovery-writer-receipts'),cache=f.cache;
   const meta={createdAt:1,vaultSignature:'fixture',settingsSignature:'fixture',discoveredFields:[]},page={path:'A.md',filePath:'A.md',name:'A',url:null,isFolder:false,isTag:false,mtime:1,aliases:[],tags:[],noteType:null,primaryStyleTag:null,styleTags:[],maxLabelLength:30};
   try{
    ok(await cache.writeSnapshot(meta,[page],[]),'Actual initial snapshot');const before=await cache.readSnapshotMeta();
    ok(!(await cache.writeSnapshot({...meta,createdAt:2},[{...page,uncloneable:()=>{}}],[])),'Actual structured-clone error');
    const failed=cache.getSnapshotWriteDiagnostics();equal(failed.outcome,'failed','Writer failed');equal(failed.phase,'pages','Failed phase');equal(failed.errorName,'DataCloneError','Finite host exception class');
    equal((await cache.readSnapshotMeta()).generation,before.generation,'Failure preserves active pointer');
    ok(!(await cache.writeSnapshot({...meta,createdAt:3},[page],[],()=>false)),'Actual cancelled generation');equal(cache.getSnapshotWriteDiagnostics().outcome,'cancelled','Cancellation stays distinct');
    ok(await cache.writeSnapshot({...meta,createdAt:4},[page],[]),'Actual retry');const done=cache.getSnapshotWriteDiagnostics();equal(done.outcome,'complete','Retry completes');equal(done.errorName,'none','Old error retires');equal(done.pageChunks,1,'Chunk receipt');
    const activity=JSON.stringify(cache.getActivityState()),sources=JSON.stringify(f.repository.getDiagnostics());for(let n=0;n<10;n++)cache.getSnapshotWriteDiagnostics();equal(JSON.stringify(cache.getActivityState()),activity,'Capture schedules no work');equal(JSON.stringify(f.repository.getDiagnostics()),sources,'Capture writes no source data');
    return true;
   }finally{f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

test('recovery diagnostics expose inventory phase and global invalidation without acquisition on capture',async()=>{
 const browser=await chromiumHarness(bundle);try{
  assert(await browser.evaluate(contributorBrowserInitialize));
  assert(await browser.evaluate(`(async()=>{
   const f=await fixture('recovery-source-receipts');f.add('A.md','[[B]]');let release,entered;
   const hold=new Promise(done=>release=done),reached=new Promise(done=>entered=done),inspect=f.repository.inspect;let once=false;
   f.repository.inspect=async function(...args){if(!once){once=true;entered();await hold;}return inspect.apply(this,args)};
   try{
    const task=f.acquisition.reconcile();await reached;
    const before=JSON.stringify(f.work.snapshot()),reads=f.reads.length,diagnostics=f.acquisition.getRecoveryDiagnostics();
    ok(diagnostics.inventoryActive&&diagnostics.pass.outcome==='running','Real active inventory receipt');
    equal(JSON.stringify(f.work.snapshot()),before,'Capture performs no inventory/lookup/write');equal(f.reads.length,reads,'Capture reads no body');
    f.app.metadataCache.trigger('resolved');release();await task;
    const ended=f.acquisition.getRecoveryDiagnostics();equal(ended.pass.outcome,'cancelled','Actual unscoped host wave cancels captured pass');ok(ended.pass.scopeChanges>0,'Changed scope revision retained');return true;
   }finally{release();f.close();}
  })()`));
 }finally{await browser.cleanup();}
});

/** Observe actual delete requests without replacing the browser's key ordering or transaction isolation. */
test('orphan cleanup deletes bounded key ranges and preserves both snapshot roots', async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const f=await fixture('snapshot-orphan-batches'),cache=f.cache,nativeDelete=IDBObjectStore.prototype.delete;
      try {
        const db=await cache.open(),stores=['pages','evidence','snapshotChunks'];
        const meta={createdAt:1,vaultSignature:'fixture',settingsSignature:'fixture',discoveredFields:[]};
        const pages=Array.from({length:257},/** Leave gaps between keys and a singleton final batch. */
          (_,n)=>({path:String(2*n).padStart(3,'0')+'.md',aliases:[],tags:[],styleTags:[]}));
        ok(await cache.writeSnapshot(meta,pages,[]),'First generation activates');
        const {generation}=await cache.readSnapshotMeta();
        await edit(db,stores,/** Include sparse legacy declarations and both chunk kinds in the sweep. */ tx=>{
          for(const page of pages) tx.objectStore('evidence').put({generation,key:page.path,value:{}});
          tx.objectStore('snapshotChunks').put({generation,kind:'evidence',index:9,values:[]});
        });
        ok(await cache.writeSnapshot({...meta,completedMarkdownPaths:[]},[pages[0]],[],()=>true,'checkpoint'),'Independent checkpoint');
        ok(await cache.writeSnapshot(meta,[pages[1]],[]),'Replacement generation activates');
        const roots=await cache.readSnapshotCatalog();
        /** Read the browser's actual ordered primary keys before and after maintenance. */
        const keys=()=>Promise.all(stores.map(/** Scope each read to its own store. */ name=>value(db.transaction(name).objectStore(name).getAllKeys())));
        const before=await keys(),deletes=[],transactions=new Set();
        IDBObjectStore.prototype.delete=/** Forward the original request, recording only this cache's transaction and bounds. */ function(key){
          if(this.transaction.db===db){
            transactions.add(this.transaction);
            deletes.push([this.name,key.lower,key.upper,key.lowerOpen,key.upperOpen]);
          }
          return nativeDelete.call(this,key);
        };
        await cache.cleanupOrphanGenerations(roots.active.generation);
        equal(await cache.readSnapshotCatalog(),roots,'Active and checkpoint metadata remain unchanged');
        equal(await keys(),before.map(/** Only the retired generation may disappear. */ rows=>rows.filter(([id])=>id!==generation)),'Exact surviving primary keys');
        equal(deletes.length,6,'Two requests per 257 keys, plus one per chunk kind');
        equal(transactions.size,6,'Each bounded delete keeps its own root check and yield boundary');
        const expected=[];
        for(const store of ['pages','evidence']){
          expected.push([store,[generation,'000.md'],[generation,'510.md'],false,false],
            [store,[generation,'512.md'],[generation,'512.md'],false,false]);
        }
        for(const [kind,index] of [['evidence',9],['pages',0]]){
          const key=[generation,kind,index];expected.push(['snapshotChunks',key,key,false,false]);
        }
        equal(deletes,expected,'Inclusive ranges end at the last key in each isolated batch');
        return true;
      } finally {IDBObjectStore.prototype.delete=nativeDelete;f.close();}
    })()`), true);
  } finally {await browser.cleanup();}
});

for(const overlap of ['writing','published-after-selection','cancelled-writer','failed-writer']) test(`orphan cleanup preserves a snapshot ${overlap}`, async()=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const f=await fixture('snapshot-orphan-${overlap}'),cache=f.cache,overlap=${JSON.stringify(overlap)};
      let release,writing,restoreTransaction;
      try{
        const page={path:'A.md',filePath:'A.md',name:'Original',url:null,isFolder:false,isTag:false,mtime:1,aliases:[],tags:[],noteType:null,primaryStyleTag:null,styleTags:[],maxLabelLength:30};
        const meta={createdAt:1,vaultSignature:'native-fixture',settingsSignature:'semantic-fixture',discoveredFields:[]};
        ok(await cache.writeSnapshot(meta,[page],[]),'Seed a complete active generation');const old=await cache.readSnapshotMeta();
        let entered,paused=false;const reached=new Promise(done=>entered=done),hold=new Promise(done=>release=done);
        cache.backgroundCheckpoint=async()=>{if(!paused){paused=true;entered();await hold;}};
        let current=true;
        writing=cache.writeSnapshot({...meta,createdAt:2},[{...page,name:'Current'}],[],()=>current);await reached;
        if(overlap==='cancelled-writer'||overlap==='failed-writer'){
          if(overlap==='cancelled-writer')current=false;
          else{
            const transaction=cache.openTransaction;
            cache.openTransaction=function(...args){if(args[1]==='meta'&&args[2]==='readwrite')throw new DOMException('Owned write failure','QuotaExceededError');return transaction.apply(this,args);};
            restoreTransaction=()=>cache.openTransaction=transaction;
          }
          release();equal(await writing,false,'Unpublished writer retires without activating');restoreTransaction?.();
          await cache.cleanupOrphanGenerations(old.generation);
          const db=await cache.open(),request=db.transaction('snapshotChunks').objectStore('snapshotChunks').getAllKeys();
          const keys=await new Promise((resolve,reject)=>{request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
          ok(keys.length&&keys.every(key=>key[0]===old.generation),'Ended writers release their generation for normal reclamation');return true;
        }
        if(overlap==='published-after-selection'){
          const catalog=cache.readSnapshotCatalog;
          cache.readSnapshotCatalog=async function(...args){const selected=await catalog.apply(this,args);release();ok(await writing,'Writer publishes after cleanup selects its old catalog');return selected;};
        }
        await cache.cleanupOrphanGenerations(old.generation);
        release();ok(await writing,'A complete current snapshot activates');
        const restored=await cache.readSnapshotMeta(),pages=[];
        ok(restored.generation!==old.generation,'New generation was actually selected');
        ok(await cache.iterateSnapshotPages(restored,page=>pages.push(page)),'Maintenance cannot remove the accepted generation pages');
        equal(pages.map(page=>page.name),['Current'],'Restored current snapshot retains all written rows');return true;
      }finally{release?.();restoreTransaction?.();if(writing)await writing.catch(()=>{});f.close();}
    })()`),true);
  }finally{await browser.cleanup();}
});

for (const fault of ['none','legacy-url-free','stale-header','missing-header','invalid-header','open-counts','new-native-event','closed-demand']) test(`warm maintenance baseline retains its native and dependency guards: ${fault}`, async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('warm-maintenance-guard-${fault}'),fault=${JSON.stringify(fault)};
      try{
        const a=f.add('A.md','Friends:: [[B]]');f.add('B.md','');await f.acquire();ok(await f.acquisition.reconcile(),'Seed genuine closed source projection');
        const source=f.acquisition,repository=f.repository,headPage=repository.headPage,counts=repository.lookupLocalDependencyCounts;
        source.enableInventory();
        const before={reads:f.reads.length,parses:f.parses.length};let calls=0,current=true;
        if(fault==='legacy-url-free'){
          const db=await f.cache.open(),tx=db.transaction('sourceHeads','readwrite'),store=tx.objectStore('sourceHeads');
          const done=new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});
          const request=store.get('A.md');request.onsuccess=()=>{store.put({...request.result,bodyParserVersion:3});};await done;
        }
        if(fault==='stale-header')a.stat.mtime++;
        if(fault==='missing-header')repository.headPage=async function(...args){const page=await headPage.apply(this,args);return {...page,heads:page.heads.filter(head=>head.physical.path!=='A.md')};};
        if(fault==='invalid-header')repository.headPage=async function(...args){const page=await headPage.apply(this,args);return {...page,invalid:1};};
        if(fault==='open-counts')repository.lookupLocalDependencyCounts=async()=>({outcome:'pending',reason:'dependency-pending'});
        if(fault==='new-native-event'||fault==='closed-demand')repository.headPage=async function(...args){const page=await headPage.apply(this,args);if(calls++===0){if(fault==='new-native-event')f.app.vault.trigger('modify',a);else current=false;}return page;};
        const result=await source.admitWarmMaintenance(f.files,()=>current);
        const accepted=fault==='none'||fault==='legacy-url-free';
        equal(result,accepted,'Only physically current, supported, closed, same-lifetime sources admit warm maintenance');
        equal(source.canPrepareWarmMaintenance(),accepted,'Rejected baseline never installs a capability');
        equal({reads:f.reads.length,parses:f.parses.length},before,'Header admission never reads or parses Markdown');
        if(accepted){
          f.app.metadataCache.trigger('resolved');
          equal(source.canPrepareWarmMaintenance(),false,'An unattributed resolver close retires warm authority');
        }
        repository.headPage=headPage;repository.lookupLocalDependencyCounts=counts;return true;
      }finally{f.close();}
    })()`),true);
  }finally{await browser.cleanup();}
});

/** A fresh current-session full parse is distinct from a path/mtime cache predating a missing head. */
test("a full build without native create events shares its complete parse across missing-head source reconciliation", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('full-build-missing-head-input');
      try {
        const file=f.add('Missing.md','Status:: complete');
        const settings={hierarchy:{hidden:[],parents:[],children:[],leftFriends:[],rightFriends:[],previous:[],next:[],exclusions:[]},
          noteTypeField:'type',primaryTagField:'type',thumbnailProperty:'thumbnail',nodeImageProperty:'image',
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:false,tagStyleList:[],baseNodeStyle:{maxLabelLength:30}};
        const parser={parse:async text=>{f.parses.push(text);return M.parseBodyMetadata(text);}};
        const builder=new M.GraphBuilder({settings,getIndexSourceRevision:()=>0},f.app,new Map(),parser,f.cache,()=>true,new Map(),f.acquisition);
        ok(await builder.build({acquireSources:false}),'Complete semantic graph builds without acquiring sources');
        equal((await f.repository.inspect(file.path)).head,null,'Source head is genuinely absent in real IDB');
        equal(f.acquisition.state(file).revision,0,'No native create/change event was supplied');
        equal(f.reads.length,1,'Full build read once');equal(f.parses.length,1,'Full build parsed once');
        ok(await f.acquisition.reconcile(),'Actual missing-head restart inventory and source acquisition close');
        equal(f.reads.length,1,'A synthetic source-incarnation fence does not reread the already-current native input');
        equal(f.parses.length,1,'A synthetic source-incarnation fence does not reparse the already-current native input');
        equal((await f.repository.inspect(file.path)).head.state,'complete','Only real source acquisition grants durable authority');return true;
      } finally {f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

for (const nativeEdit of [false, true]) test(`a held queued parser receipt crosses only its explicit missing-head fence (native edit ${nativeEdit})`, async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const f=await fixture('missing-head-held-queue-${nativeEdit}');let release,entered,releaseAcquire,enterAcquire;
      const hold=new Promise(resolve=>release=resolve),reached=new Promise(resolve=>entered=resolve);
      const holdAcquire=new Promise(resolve=>releaseAcquire=resolve),acquireReached=new Promise(resolve=>enterAcquire=resolve);
      try {
        const file=f.add('Queued.md','Status:: before');
        ok(await f.acquisition.readRequestedBody(file,()=>true),'A current native full parse enters the ordinary queue');
        const receipt=f.acquisition.bodyInputs.get(file),sourceCapture=f.acquisition.capture(file),queued=f.cache.queuedBodyWrites.get(file.path);
        const put=f.cache.putBodies.bind(f.cache);f.cache.putBodies=async records=>{entered();await hold;return put(records);};
        window.clearTimeout(f.cache.bodyWriteTimer);f.cache.bodyWriteTimer=null;
        const writing=f.cache.flushQueuedBodyWrites();await reached;
        const acquire=f.acquisition.acquire.bind(f.acquisition);let beforeAcquire;
        f.acquisition.acquire=async(...args)=>{
          if(!beforeAcquire){
            const state=f.acquisition.state(file);
            beforeAcquire={dirty:state.dirty,bodyDirty:state.bodyDirty,created:state.created,head:(await f.repository.inspect(file.path)).head};
            enterAcquire();await holdAcquire;
          }
          return acquire(...args);
        };
        const reconciling=f.acquisition.reconcile();await acquireReached;
        equal(beforeAcquire,{dirty:true,bodyDirty:true,created:true,head:null},'Parser reuse cannot clear dirty/created state or grant source durability');
        ok(f.acquisition.bodyInputs.get(file)===receipt,'Only the exact accepted receipt object is carried');
        ok(!f.acquisition.current(sourceCapture,()=>true),'Original semantic/source capture remains cancelled by the synthetic revision');
        ok(queued.isCurrent(),'The queued record follows its exact explicitly carried missing-head receipt');
        equal(f.reads.length,1,'Synthetic fence reuses the actual native input');equal(f.parses.length,1,'No duplicate complete parse');
        if(${nativeEdit}){
          f.texts.set(file.path,'Status:: after!');f.app.vault.trigger('modify',file);
          ok(!queued.isCurrent(),'A real equal-stat native edit retires the carried receipt');
          equal(f.acquisition.getBodyCacheRequest(file),null,'Native edit cannot carry an old receipt');
          const current=await f.acquisition.readRequestedBody(file,()=>true);
          equal(current.inlineFields.status,['after!'],'Current native input replaces the retired queued record');
          equal(f.reads.length,2,'Genuine equal-stat edit reads again');equal(f.parses.length,2,'Genuine equal-stat edit parses again');
        }
        releaseAcquire();equal(await reconciling,!${nativeEdit},'Only the unchanged source pass may acquire durable authority');
        release();await writing;
        if(${nativeEdit}){
          equal((await f.cache.getBody(file.path,file.stat.mtime)).inlineFields.status,['after!'],'Old held completion cannot replace newer queued bytes');
          equal((await f.repository.inspect(file.path)).head,null,'A current optional parser write cannot acquire the cancelled source');
        } else {
          equal((await f.acquisition.readBody(file)).inlineFields.status,['before'],'Only actual completed source acquisition owns durable body authority');
        }
        return true;
      } finally {releaseAcquire?.();release?.();f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** Competing completed producers must not replace the body selected by the latest exact receipt. */
test("a held actual queued write cannot overwrite a newer completed receipt for the same input", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const f=await fixture('competing-completed-body-receipts');let release,entered;
      const hold=new Promise(resolve=>release=resolve),reached=new Promise(resolve=>entered=resolve);
      try {
        const file=f.add('Competing.md','Status:: complete');
        f.acquisition.start();f.app.vault.trigger('create',file);
        const state=f.acquisition.state(file),before={revision:state.revision,dirty:state.dirty,bodyDirty:state.bodyDirty,created:state.created};
        const older=f.acquisition.captureBodyInput(file,()=>true);
        const oldBody=await f.acquisition.parse(await f.app.vault.cachedRead(file));ok(older.accept(),'First actual full parse accepts');
        f.cache.queueBodyWrite(file.path,file.stat.mtime,oldBody,older);
        window.clearTimeout(f.cache.bodyWriteTimer);f.cache.bodyWriteTimer=null;
        const open=f.cache.open.bind(f.cache);let first=true;
        f.cache.open=async()=>{if(first){first=false;entered();await hold;}return open();};
        const writing=f.cache.flushQueuedBodyWrites();await reached;
        const newer=f.acquisition.captureBodyInput(file,()=>true);
        const newBody=await f.acquisition.parse(await f.app.vault.cachedRead(file));ok(newer.accept(),'A competing actual full parse accepts the exact unchanged input');
        ok(await f.cache.putBody(file.path,file.stat.mtime,newBody,newer),'The selected receipt reaches real IndexedDB before the old queue resumes');
        equal(f.acquisition.getBodyCacheRequest(file).inputToken,newer.inputToken,'The newest accepted receipt selects its own actual record');
        release();await writing;
        equal((await f.acquisition.readRequestedBody(file,()=>true)).inlineFields.status,['complete'],'Source projection uses the current complete parser record');
        equal(f.reads.length,2,'The superseded queued write cannot force a third native read');
        equal(f.parses.length,2,'The superseded queued write cannot force a third complete parse');
        ok(!older.isCurrent()&&newer.isCurrent(),'Write guards follow only the exact selected accepted receipt');
        equal({revision:state.revision,dirty:state.dirty,bodyDirty:state.bodyDirty,created:state.created},before,'Optional selection does not change source dirty/incarnation state');
        equal((await f.repository.inspect(file.path)).head,null,'Competing optional writes grant no durable source authority');
        return true;
      } finally {release?.();f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** A later genuine source pass must wake subscribed status UI after saved hydration has ended. */
test("source inventory notifies status after complete snapshot hydration without graph publication", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(/** Restore a real saved graph before a later host validation wave. */ async()=>{
      const assert=Object.assign(/** Adapt the independent collector oracle's assertion contract. */ (v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('post-hydration-source-progress');let initial,index,release,notifications=0;
      const hostOracle=${hostOracle.toString()},collect=${collect.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
      try {
        f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.app.vault.getName=/** Select this fixture's actual existing IndexedDB database. */ ()=> 'post-hydration-source-progress';
        await f.acquire();ok(await f.acquisition.reconcile(),'Seed real source authority');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:false}));
        const settings={...initial.plugin.settings,lastActivePath:'A.md',pinnedNodes:[]};
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(/** Use the production page serializer. */ page=>M.persistedPageFromGraphPage(page)),[...initial.state.evidence.declarations()].map(/** Preserve the canonical declaration multiset. */ item=>M.persistedDeclarationFromEvidence(item))),'Seed genuine complete snapshot');
        initial.destroy();initial=null;f.acquisition.close();
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:/** Keep the host graph epoch unchanged during this source-only wave. */ ()=>0,
          notifyStartupProgress:/** Observe the real constructor's status notification boundary. */ ()=>{notifications++;}},f.app);
        index.scheduleOrphanCleanup=/** Keep unrelated delayed orphan maintenance outside this short fixture. */ ()=>{};
        release=index.acquireSemanticDemand('A.md');ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Actual saved snapshot restores');
        if(index.hasPendingSnapshotHydration())ok((await index.waitForSnapshotHydration()).restored,'Full hydration completes');
        equal(index.getSnapshotHydrationDiagnostics().phase,'complete','Source wave follows genuine completed hydration');
        ok(await index.sourceAcquisition.flush(),'Initial source work drains');
        const revision=index.publicationRevision;notifications=0;
        f.app.metadataCache.trigger('resolved');ok(await index.sourceAcquisition.reconcile(),'Later unchanged host wave closes');
        ok(notifications>0,'Actual inventory progress wakes subscribed status listeners after hydration');
        equal(index.publicationRevision,revision,'Progress notification does not publish a graph');
        equal(index.getSourceAcquisitionCounters().vaultReads,0,'No note reread');equal(index.getSourceAcquisitionCounters().parses,0,'No parser work');return true;
      } finally {release?.();initial?.destroy();index?.destroy();f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** Measurement must not create repeated wrappers, substitute native requests/promises or export source payloads. */
test("startup resource observer is self-contained and preserves native forwarding and cleanup", async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`window.sourceResourceFactory=(${createStartupResourceProbe.toString()});true`),true);
    assert.equal(await browser.evaluate(`(/** Exercise the observer against genuine source/storage operations. */ async()=>{
      const f=await fixture('resource-observer-contract');let probe,request,promise,receiver,nativeTransaction,transactionReceiver,selectedPromise,selectedReceiver;
      const nativeGet=IDBObjectStore.prototype.get,nativeTransactionMethod=IDBDatabase.prototype.transaction,inspect=f.repository.inspect,readSelected=f.repository.readSelected;
      /** Witness the actual native request without replacing it. */
      const getWitness=function(...args){receiver=this;request=nativeGet.apply(this,args);return request;};
      /** Witness the exact returned repository promise. */
      const inspectWitness=function(...args){promise=inspect.apply(this,args);return promise;};
      /** Witness native transaction and selected-reader identities before the probe observes them. */
      const transactionWitness=function(...args){transactionReceiver=this;nativeTransaction=nativeTransactionMethod.apply(this,args);return nativeTransaction;};
      const selectedWitness=function(...args){selectedReceiver=this;selectedPromise=readSelected.apply(this,args);return selectedPromise;};
      try {
        const file=f.add('Observer-private-A.md','Friends:: [[Observer-private-B]]');
        f.add('Observer-private-B.md','');await f.acquire();ok(await f.acquisition.reconcile(),'Seed real source authority');
        const originalCache=f.app.metadataCache.getFileCache,originalDaily=f.acquisition.metadataHost.dailyNotesSettings;
        IDBObjectStore.prototype.get=getWitness;IDBDatabase.prototype.transaction=transactionWitness;f.repository.inspect=inspectWitness;f.repository.readSelected=selectedWitness;
        probe=window.sourceResourceFactory({phase:()=> 'probe',now:()=>performance.now(),cpuProcess:{pid:123,type:'renderer',privateOwner:'never-export-process-extra.md'},databaseName:dbName('resource-observer-contract'),detailed:true});
        equal(probe.snapshot().cpuProcess,{pid:123,type:'renderer'},'Only the CPU closure process identity is retained');
        ok(!JSON.stringify(probe.snapshot()).includes('never-export-process-extra.md'),'CPU identity excludes arbitrary properties');
        probe.attach({sourceAcquisition:f.acquisition,indexedDb:f.cache});
        f.acquisition.metadataHost.dailyNotesSettings();
        const db=await f.cache.open(),tx=db.transaction('sourceHeads','readonly'),store=tx.objectStore('sourceHeads');
        ok(tx===nativeTransaction&&transactionReceiver===db,'Exact native transaction and receiver preserved');
        const completed=new Promise(/** Retain the native transaction's terminal event. */ (resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);});
        const returned=store.get(file.path);ok(returned===request&&receiver===store,'Exact native request and receiver preserved');
        await value(returned);await completed;
        const observed=f.repository.inspect(file.path,[]);ok(observed===promise,'Exact original repository promise preserved');
        equal((await observed).reason,'ready','Genuine selected head remains valid');
        f.acquisition.metadataHost.dailyNotesSettings();
        equal(probe.snapshot().groups['probe:host.dailyNotesSettings'].calls,2,'Host wrapper installed once despite multiple IDB requests');
        ok(await f.acquisition.readBody(file),'Actual bounded family decoder remains usable');
        let resume,entered;const hold=new Promise(resolve=>{resume=resolve}),reached=new Promise(resolve=>{entered=resolve});
        const selected=f.repository.readSelected(file.path,stamp=>stamp.saved?'ready':'unsaved',async reader=>{
          entered();await hold;return reader.visit('metadata',()=>true);
        });
        ok(selected===selectedPromise&&selectedReceiver===f.repository,'Exact selected-reader promise and receiver preserved');
        await reached;
        const held=probe.snapshot();
        equal(held.readers.active,1,'Actual selected source reader remains active while its consumer is held');
        equal(held.readerWaitUnion.active,0,'Consumer-owned holding time is outside the pin/release/selection await union');
        ok(held.leases.live>0&&held.leases.trackedLive===held.leases.live,'Committed source-family lease rows protect the held consumer');
        equal(held.drain.readers,false,'Held reader cannot be called drained');equal(held.drain.sourceLeases,false,'Held durable leases cannot be called drained');
        resume();equal((await selected).outcome,'ready','Held real family reader completes normally');
        const snapshot=probe.snapshot();equal(snapshot.activeTransactions,0,'Native transactions drained');equal(snapshot.pending,0,'Observed promises drained');
        ok(snapshot.decodePeak>0&&snapshot.decodeCurrent===0,'Decode reservations released');
        equal(snapshot.readers.active,0,'Source reader lifetime drained');equal(snapshot.readers.started,snapshot.readers.released,'Each observed reader retired');
        ok(snapshot.readers.peak>=1&&snapshot.readers.elapsedMs>=0,'Reader high-water and elapsed lifetime recorded');
        ok(snapshot.leases.created>0&&snapshot.leases.created===snapshot.leases.retired,'Committed source leases have matching retirement requests');
        equal(snapshot.leases.live,0,'No observed source lease rows remain');equal(snapshot.leases.trackedLive,0,'No private opaque lease keys retained after drain');
        equal(snapshot.leases.unknownRetirements,0,'Every source lease retirement belongs to an observed creation');
        ok(Object.values(snapshot.drain).every(Boolean),'Methods, native transactions, reader lifetimes and decode all genuinely drain');
        equal(snapshot.groups['probe:repository.inspect.headOnly'].calls,1,'Head-only observations are separately attributed');
        ok(snapshot.groups['probe:repository.pin.families'].calls>0&&snapshot.groups['probe:repository.pin.headOnly'].calls>0,'Both actual pin paths attributed');
        for(const method of ['readBody','readSelected','visitFamily','releaseLeases','unpin','selectionReason']){
          const group=snapshot.groups['probe:repository.'+method];ok(group.calls>0&&group.active===0&&group.elapsedMs>=0,'Actual method lifecycle attributed: '+method);
        }
        const unionMethods=['pin','releaseLeases','selectionReason'].map(method=>snapshot.groups['probe:repository.'+method]);
        equal(snapshot.readerWaitUnion.calls,unionMethods.reduce((sum,group)=>sum+group.calls,0),'Union includes exactly the three named await owners');
        equal(snapshot.readerWaitUnion.active,0,'Reader wait union drained');
        ok(snapshot.readerWaitUnion.elapsedMs<=unionMethods.reduce((sum,group)=>sum+group.elapsedMs,0),'Overlapping await union never exceeds summed inclusive method time');
        ok(snapshot.groups['probe:storage.source-lease.pin.readwrite'].completed>0&&snapshot.groups['probe:storage.source-lease.release.readwrite'].completed>0,'Actual lease transactions separately classified by source protocol keys');
        const created=snapshot.leases.created,retired=snapshot.leases.retired;
        await edit(db,['meta'],transaction=>{const store=transaction.objectStore('meta'),key='source-impact-lease:Observer-private-contributor';store.put({key,impactSlot:0});store.delete(key);});
        const afterContributor=probe.snapshot();equal(afterContributor.leases.created,created,'Contributor lease rows are not source-family leases');
        equal(afterContributor.leases.retired,retired,'Contributor cleanup is not source-family retirement');
        equal(afterContributor.groups['probe:storage.contributor-lease.readwrite'].completed,1,'Contributor protocol operations have their own aggregate bucket');
        // A genuine unexpected abort can close this cache's normal handle. Exercise it last;
        // the probe must observe that policy, never replace it to keep a test handle usable.
        const aborted=db.transaction('meta','readwrite'),abortedDone=new Promise(resolve=>aborted.addEventListener('abort',resolve,{once:true}));
        aborted.objectStore('meta').add({key:'source-lease:Observer-private-aborted',sourceId:file.path,revision:'private-revision',owner:'private-owner'});aborted.abort();await abortedDone;
        const afterAbort=probe.snapshot();equal(afterAbort.leases.created,created,'Aborted lease creation is never counted durable');
        equal(afterAbort.leases.abortedCreates,1,'Aborted source-row request retained as a separate failure');
        snapshot.readers.active=999;snapshot.leases.live=999;equal(probe.snapshot().readers.active,0,'Reader observations are copied');equal(probe.snapshot().leases.live,0,'Lease observations are copied');
        ok(!JSON.stringify(snapshot).includes('Observer-private-'),'Only aggregate diagnostics exported');
        probe.stop();
        ok(IDBObjectStore.prototype.get===getWitness&&IDBDatabase.prototype.transaction===transactionWitness&&f.repository.inspect===inspectWitness&&f.repository.readSelected===selectedWitness,'Exact wrapped methods restored');
        ok(f.app.metadataCache.getFileCache===originalCache&&f.acquisition.metadataHost.dailyNotesSettings===originalDaily,'Exact host methods restored');
        const digest=f.repository.runtime.digest;let digestPromise,digestReceiver;
        const digestWitness=function(...args){digestReceiver=this;digestPromise=digest.apply(this,args);return digestPromise;};
        f.repository.runtime.digest=digestWitness;
        try{
          probe=window.sourceResourceFactory({phase:()=> 'counts',now:()=>performance.now(),databaseName:dbName('resource-observer-contract'),detailed:false});
          probe.attach({sourceAcquisition:f.acquisition,indexedDb:f.cache});
          const text='[1,"snapshot-pages","test",""]',result=f.repository.runtime.digest(text);
          ok(result===digestPromise&&digestReceiver===f.repository.runtime,'Counts preserve original digest promise and receiver');await result;
          await f.repository.runtime.digest('Observer-private-raw-input');
          const counted=probe.snapshot();equal(counted.hashing['snapshot-pages'],{calls:1,utf16Units:text.length},'Receipt payload hash work is counted without encoding a copy');
          ok(!('readers' in counted)&&!('leases' in counted)&&!('readerWaitUnion' in counted)&&!('drain' in counted),'Counts mode adds no detailed lifetime observations');
          ok(f.repository.inspect===inspectWitness&&f.repository.readSelected===selectedWitness,'Counts mode does not wrap extra reader methods');
          equal(counted.hashing.source.calls,1,'Source hashes remain separately counted');
          ok(!JSON.stringify(counted).includes('Observer-private-'),'Hash payload text is never retained or exported');
          counted.hashing.source.calls=999;equal(probe.snapshot().hashing.source.calls,1,'Caller cannot mutate private counters');
          probe.stop();ok(f.repository.runtime.digest===digestWitness,'Exact digest method restored');
        }finally{probe?.stop();f.repository.runtime.digest=digest;}
        return true;
      } finally {probe?.stop();IDBObjectStore.prototype.get=nativeGet;IDBDatabase.prototype.transaction=nativeTransactionMethod;f.repository.inspect=inspect;f.repository.readSelected=readSelected;f.close();}
    })()`),true);
  } finally {await browser.cleanup();}
});

/** An ended reader can retain conservative durable protection after its release transaction aborts. */
test("startup resource observer never mistakes an aborted source lease retirement for durable drain", async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`window.sourceResourceFactory=(${createStartupResourceProbe.toString()});true`),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const f=await fixture('resource-observer-retirement'),nativeDelete=IDBObjectStore.prototype.delete;let probe,reopened,abortedDone;
      try {
        f.add('Observer-private-retained.md','Friends:: [[Observer-private-target]]');await f.acquire();
        IDBObjectStore.prototype.delete=function(key){
          const request=nativeDelete.apply(this,arguments);
          if(this.name==='meta'&&typeof key==='string'&&key.startsWith('source-lease:')){
            abortedDone=new Promise(resolve=>this.transaction.addEventListener('abort',resolve,{once:true}));this.transaction.abort();
          }
          return request;
        };
        probe=window.sourceResourceFactory({phase:()=> 'failed-release',now:()=>performance.now(),databaseName:dbName('resource-observer-retirement'),detailed:true});
        probe.attach({sourceAcquisition:f.acquisition,indexedDb:f.cache});
        equal(await f.repository.visit('Observer-private-retained.md','metadata',()=>true),'ready','Original visit result is not rewritten by measurement');
        await abortedDone;
        const snapshot=probe.snapshot();
        equal(snapshot.readers.active,0,'The caller lifetime genuinely ended');
        ok(snapshot.leases.created>0&&snapshot.leases.retired===0&&snapshot.leases.abortedRetires>0,'An aborted retirement never counts as committed deletion: '+JSON.stringify(snapshot.leases));
        ok(snapshot.leases.live>0&&!snapshot.drain.sourceLeases,'Ended readers with durable orphan protection cannot count as fully drained');
        reopened=await rawOpen(dbName('resource-observer-retirement'));
        const rows=await value(reopened.transaction('meta','readonly').objectStore('meta').getAll());
        equal(rows.filter(row=>row.key?.startsWith('source-lease:')).length,snapshot.leases.live,'Independent connection confirms actual retained durable rows');
        ok(!JSON.stringify(snapshot).includes('Observer-private-'),'Failure observations still export no private keys or payloads');
        return true;
      } finally {probe?.stop();IDBObjectStore.prototype.delete=nativeDelete;reopened?.close();f.close();}
    })()`),true);
  } finally {await browser.cleanup();}
});

/** An exception after complete navigation must retain that owner until existing neutral recovery finishes. */
test("trusted warm evidence exception retains navigable graph for source recovery", async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('startup-evidence-exception');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
      let initial,index,release,resume;
      try {
        f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('Remote.md','[Remote exception URL](https://example.com/exception)');
        f.app.vault.getName=()=> 'startup-evidence-exception';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        await f.acquire();ok(await f.acquisition.reconcile(),'Seed genuine neutral source authority');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:false}));
        const settings={...initial.plugin.settings,lastActivePath:'A.md',pinnedNodes:[]};
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page)),[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item))),'Seed exact trusted warm acceleration');
        initial.destroy();initial=null;f.acquisition.close();
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
        index.rebuild=()=>{throw Error('Existing warm recovery must not start a full rebuild');};
        let inventoryScans=0,navigable;const scan=index.startPersistedSourceInventory.bind(index);
        index.startPersistedSourceInventory=async(...args)=>{inventoryScans++;return scan(...args);};
        const gate=new Promise(resolve=>{resume=resolve}),flush=index.sourceAcquisition.flush,reconcile=index.sourceAcquisition.reconcile;
        index.sourceAcquisition.flush=async function(...args){await gate;return flush.apply(this,args);};
        index.sourceAcquisition.reconcile=async function(...args){await gate;return reconcile.apply(this,args);};
        index.indexedDb.iterateSnapshotEvidence=async()=>{
          navigable=index.state;
          ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Complete relation maps publish before provenance exception');
          ok(index.search('Remote exception URL',10).some(page=>page.path==='https://example.com/exception'),'Complete global search available before exception');
          throw Error('Injected optional evidence read exception');
        };
        release=index.acquireSemanticDemand('A.md');ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Bounded preview available');
        equal((await index.waitForSnapshotHydration()).restored,false,'Optional evidence failure remains truthful');
        ok(navigable&&index.state===navigable,'Exception cannot replace complete navigable owner with a physical baseline');
        equal([...index.state.evidence.declarations()].length,0,'Failed provenance never becomes authoritative');
        equal(inventoryScans,0,'Post-navigation exception does not restart source inventory classification');
        ok(index.hasSourceBackedStartup(),'Existing source-backed recovery owner retained');
        equal(index.isSemanticWriteReady('A.md','B.md'),false,'Borrowed navigation cannot authorize a relationship write');
        resume();ok(await index.adoptStartupSources(),'Existing neutral owner converges without whole-graph rebuild');
        ok(!index.hasPendingSemanticPreparation(),'Requested canonical scope closes');
        ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Canonical current relationship matches coherent cache');
        ok(index.search('Remote exception URL',10).some(page=>page.path==='https://example.com/exception'),'Canonical global vocabulary retained');
        equal(index.getSourceAcquisitionCounters().vaultReads,0,'Existing sources need no body reads');equal(index.getSourceAcquisitionCounters().parses,0,'No parser work');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No fallback full build');return true;
      } finally {resume?.();release?.();initial?.destroy();index?.destroy();f.close();}
    })()`),true);
  } finally {await browser.cleanup();}
});

/** Real source/storage work consumes a queued debounce and drains a scoped event before readiness. */
for(const lateEvent of [false,true]){
  test(`explicit source reconciliation consumes its scheduled request${lateEvent?' and preserves an event during the pass':''}`,async()=>{
    const browser=await chromiumHarness(bundle);
    try{
      assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
      assert.equal(await browser.evaluate(`(async()=>{
        const M=sourceModules,f=await fixture('explicit-inventory-'+${lateEvent}),lateEvent=${lateEvent};
        const schedule=window.setTimeout,cancel=window.clearTimeout,queued=new Map();let timerId=-1,notifications=0,release;
        // Control only the existing 350 ms debounce so scheduling ownership is deterministic.
        // Real repository/browser tasks, yields, transactions, parser and clock remain unchanged.
        window.setTimeout=function(callback,delay,...args){if(delay===350){const id=timerId--;queued.set(id,()=>callback(...args));return id;}return schedule.call(this,callback,delay,...args);};
        window.clearTimeout=function(id){if(!queued.delete(id))return cancel.call(this,id);};
        try{
          const file=f.add('A.md','Field:: Original');await f.acquire();
          const before=(await f.repository.inspect(file.path)).head;f.acquisition.inventoryReady=()=>{notifications++;};
          f.acquisition.enableInventory();const scheduled=f.acquisition.timer;ok(queued.has(scheduled),'Actual existing request timer scheduled');
          let entered;const reached=new Promise(resolve=>{entered=resolve}),blocked=new Promise(resolve=>{release=resolve}),headPage=f.repository.headPage;
          if(lateEvent)f.repository.headPage=async function(...args){entered();await blocked;return headPage.apply(this,args);};
          const first=f.acquisition.reconcile();equal(queued.size,0,'Explicit pass consumes the already-scheduled request');equal(f.acquisition.timer,null,'No orphan debounce handle');
          if(lateEvent){
            await reached;ok(f.acquisition.inventory,'A real captured pass is active');
            const joined=f.acquisition.reconcile();file.stat.mtime++;f.texts.set(file.path,'Field:: Changed');
            f.app.vault.trigger('modify',file);ok(f.acquisition.requested,'New event retains follow-up ownership');
            release();ok(await first,'The same scoped sweep drains the newer source event before completion');ok(await joined,'Active joins retain the same current completed outcome');
            // The original event and its fan-out are both covered by this pass's final dependency
            // proof; a completed pass must not leave an empty second debounce/readiness signal.
            await f.acquisition.knownFanoutTasks.get(file);
            equal(notifications,1,'Only current completed work emits readiness');equal(queued.size,0,'Drained source work schedules no duplicate pass');
            equal(f.acquisition.requested,false,'The exact final event fence consumed this request');
            f.repository.headPage=headPage;
            const current=await f.repository.inspect(file.path);equal(current.head.physical.mtime,file.stat.mtime,'Actual changed physical revision acquired');
            ok(current.head.sourceRevision!==before.sourceRevision,'New event produces a genuine canonical head');
            const values=[];equal(await f.repository.visit(file.path,'values',rows=>{values.push(...rows);return true;}),'ready','Current canonical family authenticated');
            ok(JSON.stringify(values).includes('Changed'),'Latest event values are durable');equal(f.reads,[file.path],'Only the actual changed body is read');equal(f.parses.length,1,'Only the actual changed body is parsed');
          }else{
            ok(await first,'Explicit source authority closes');equal(f.acquisition.requested,false,'Captured request consumed');
            equal((await f.repository.inspect(file.path)).head,before,'Unchanged source head remains exact');equal(f.reads,[],'Warm explicit pass reuses canonical body');equal(f.parses,[],'Warm explicit pass does not reparse');
          }
          equal(notifications,1,'One current completion emits one readiness signal');ok(!queued.has(scheduled),'The original request cannot fire again');
          if(!lateEvent){equal(f.acquisition.timer,null,'No unchanged second inventory pass scheduled');equal(queued.size,0,'No empty second pass can fire');}
          else{
            // A genuine canonical replacement can itself request a later durable completion pass;
            // retain that existing finally ownership rather than suppressing newly acquired work.
            const owners=[f.acquisition.timer,f.acquisition.deferredResolutionRetryTimer].filter(id=>id!==null);
            equal([...queued.keys()].sort(),owners.sort(),'Only current source/deferred-resolution owners retain clocks');
          }
          equal(f.acquisition.pendingResolutionKeys.size,0,'Actual event fan-out has closed');ok(f.acquisition.hasSemanticDependencies(),'Primary dependency authority is current');return true;
        }finally{try{release?.();f.close();equal(queued.size,0,'Unload releases owned debounces');}finally{window.setTimeout=schedule;window.clearTimeout=cancel;}}
      })()`),true);
    }finally{await browser.cleanup();}
  });
}

/** A genuine full-cache restart overlays only finite current note aliases, including sparse endpoints. */
for (const replace of [false, true]) {
  test(`sparse requested candidates retain current aliases in all three roles${replace ? ' replacing and removing stale cached aliases' : ''}`, async () => {
    const browser=await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
      assert.equal(await browser.evaluate(`(async()=>{
        const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('sparse-aliases-'+${replace});
        const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
        let initial,index,release;
        try{
          f.text=f.texts;f.add('Hub.md',['Parents:: [[Parent]]','Friends:: [[Friend]]','Children:: [[Child]]'].join(String.fromCharCode(10)));
          const expected=${replace} ? {Parent:['Hidden overflow alias'],Friend:['Replacement alias'],Child:[]} : {Parent:['Hidden overflow alias'],Friend:['Hidden overflow alias'],Child:['Hidden overflow alias']};
          for(const name of ['Parent','Friend','Child'])f.add(name+'.md',name==='Friend'?'Children:: [[Orphan.png]]':'',{aliases:expected[name]});
          f.add('Orphan.png','');f.app.vault.getName=()=> 'sparse-aliases-'+${replace};
          f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
          await f.acquire();ok(await f.acquisition.reconcile(),'Current canonical sources seeded');
          const semantic={hierarchy:{hidden:[],parents:['Parents'],children:['Children'],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
          initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:false}));
          const settings={...initial.plugin.settings,lastActivePath:'Hub.md',pinnedNodes:[]},pages=[...initial.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),evidence=[...initial.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e));
          if(${replace})for(const page of pages)if(page.path==='Friend.md'||page.path==='Child.md')page.aliases=['Retired alias'];
          ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},pages,evidence),'Complete cache seeded');
          const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
          initial.destroy();initial=null;f.acquisition.close();
          index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
          const bind=index.preparedPageFromNode;let sparseFriend=false,sparseChild=false;
          index.preparedPageFromNode=function(node){if(node.semanticPath==='Friend.md'&&!node.aliases.length)sparseFriend=true;if(node.semanticPath==='Child.md'&&!node.aliases.length)sparseChild=true;return bind.call(this,node);};
          release=index.acquireSemanticDemand('Hub.md');await index.restorePersistedSnapshot(['Hub.md']);ok((await index.waitForSnapshotHydration()).restored,'Actual full cache hydrated');
          ok(await index.flushSourceRepository(),'Background neutral authority closes independently of warm graph hydration');
          await index.refreshSemanticSettings();
          ok(index.semanticScopes.has('Hub.md'),'Current requested scope over coherent cache');ok(sparseFriend&&sparseChild,'Canonical compiler endpoints are genuinely sparse');
          const scope=index.semanticScopes.get('Hub.md');
          for(const name of ['Parent','Friend','Child']){
            equal(scope.pagesByPath.get(name+'.md').aliases,expected[name],name+' current private facets');
            equal(index.get(name+'.md').aliases,expected[name],name+' current published view');
          }
          equal(index.titleFor(index.get('Friend.md')),expected.Friend[0],'Sparse current alias drives presentation');
          equal(index.neighbours(index.get('Friend.md'),'child').map(item=>item.page.path),['Orphan.png'],
            'Complete warm incidence survives sparse metadata publication without replacing current aliases');
          const neighborhood=index.getNeighborhood('Hub.md');
          equal(neighborhood.parents.map(n=>n.page.path),['Parent.md'],'Parent role preserved');equal(neighborhood.leftFriends.map(n=>n.page.path),['Friend.md'],'Friend role preserved');equal(neighborhood.children.map(n=>n.page.path),['Child.md'],'Child role preserved');
          if(${replace}){
            equal(index.state.pages.get('Friend.md').aliases,['Retired alias'],'The cached base is unchanged');
            ok(!index.search('Retired alias',10).some(p=>p.path==='Friend.md'||p.path==='Child.md'),'Old aliases do not leak through current overlay');
            equal(index.titleFor(index.get('Child.md')),'Child','Removed alias falls back to filename');
          }
          equal([...index.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e)),evidence,'Every cached declaration and its provenance remain unchanged');
          equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads,'No source head writes for finite facets');
          const counters=index.sourceAcquisition.getCounters();equal(counters.vaultReads,0,'No source body reads');equal(counters.parses,0,'No source body parsing');equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No whole-graph replay');
          return true;
        }finally{release?.();index?.destroy();initial?.destroy();f.close();}
      })()`),true);
    }finally{await browser.cleanup();}
  });
}

/** Dense borrowed alias values remain cooperative and cannot publish past cache/file or byte fences. */
test('finite alias preparation rejects supersession, cyclic values and the existing retained-byte ceiling',async()=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('finite-alias-fences');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};let index;
      try{
        f.text=f.texts;f.add('A.md','',{aliases:['Published']});f.add('Image.png','');await f.acquire();ok(await f.acquisition.reconcile(),'Sources seeded');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:[],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        index=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:false}));
        const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),published=index.state;
        const node={kind:'document',physicalPath:'A.md'},file=f.files.get('A.md');
        for(const mode of ['cache','file','cancel']){
          const cache={frontmatter:{aliases:[...Array.from({length:1024},()=>null),' Fresh ']},links:[]};f.metadata.set(file.path,cache);
          const tokens=index.captureSelectedMetadata([node]);let ticks=0,yields=0,current=true;
          const runtime={now:()=>ticks+=9,sliceBudgetMs:8,isCurrent:()=>current,yield:async()=>{yields++;if(yields===1){if(mode==='cache')f.metadata.set(file.path,{...cache});else if(mode==='file')file.stat.mtime++;else current=false;}}};
          equal((await index.prepareSelectedPhysicalAliases(tokens,runtime,0)).reason,'superseded',mode+' fence after actual alias traversal yield');ok(yields>0,'Ignored values expose cooperative work');
          ok(index.state===published,'Superseded private aliases do not mutate publication');equal(index.get('A.md').aliases,['Published'],'Current page facets survive supersession');
        }
        let nested=' Deep ';for(let i=0;i<4096;i++)nested=[nested];f.metadata.set(file.path,{frontmatter:{aliases:[nested,nested]},links:[]});
        let ticks=0,yields=0;const runtime={now:()=>ticks+=9,sliceBudgetMs:8,isCurrent:()=>true,yield:async()=>{yields++;}};
        const ready=await index.prepareSelectedPhysicalAliases(index.captureSelectedMetadata([node]),runtime,0);
        equal(ready.reason,'ready','Deep iterative normalization succeeds');equal(ready.byPath.get('A.md'),['Deep','Deep'],'Repeated siblings preserve duplicates');ok(yields>100,'Descent and unwind both cooperate');
        const limit=M.MAX_CACHED_SCOPE_RETAINED_BYTES;ok(limit>0,'Use the real production ceiling');
        f.metadata.set(file.path,{frontmatter:{aliases:[' Edge ']},links:[]});
        const tokens=index.captureSelectedMetadata([node]),beforeTrim=String.prototype.trim;let trims=0;
        String.prototype.trim=function(){trims++;return beforeTrim.call(this);};
        try{equal((await index.prepareSelectedPhysicalAliases(tokens,runtime,limit-64)).reason,'decode-budget','Near-ceiling overhead rejected');equal(trims,0,'Rejection precedes normalized allocation');
          f.metadata.set(file.path,{frontmatter:{aliases:[' '.repeat(limit/2+1)]},links:[]});
          equal((await index.prepareSelectedPhysicalAliases(index.captureSelectedMetadata([node]),runtime,0)).reason,'decode-budget','Oversized raw alias rejected at unchanged ceiling');equal(trims,0,'Oversized string never reaches trim');
        }finally{String.prototype.trim=beforeTrim;}
        const cyclic=[];cyclic.push(cyclic);f.metadata.set(file.path,{frontmatter:{aliases:cyclic},links:[]});let rejected=false;
        try{await index.prepareSelectedPhysicalAliases(index.captureSelectedMetadata([node]),runtime,0);}catch(error){rejected=/Cyclic frontmatter aliases/.test(error.message);}ok(rejected,'Cyclic array rejects instead of retaining unbounded traversal');
        equal(index.captureSelectedMetadata([{kind:'attachment',physicalPath:'Image.png'},{kind:'url',semanticPath:'https://help.obsidian.md'},{kind:'tag',semanticPath:'tag:x'},{kind:'folder',semanticPath:'folder:/'}]).size,0,'Synthetic and attachment facets are not selected');
        equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads,'Facet staging never writes source heads');equal(index.state,published,'Private facet work preserves state');return true;
      }finally{index?.destroy();f.close();}
    })()`),true);
  }finally{await browser.cleanup();}
});

/** Use the production body reader, source receipts and compiler. A fallback parse would
 * conceal a lost batch hit, so reject it even if the resulting graph looks correct. */
function fullBatchBuilder(f, hot, current) {
  const settings = { hierarchy: { hidden: [], parents: [], children: ['Child'], leftFriends: [],
    rightFriends: [], previous: [], next: [] }, noteTypeField: 'Type', primaryTagField: 'Style', tagStyleList: [],
    baseNodeStyle: {maxLabelLength: 30} };
  const plugin = { settings, app: f.app,
    /** Expose the acquisition's current generation to structural collection. */
    getIndexSourceRevision: () => f.acquisition.getMaintenanceRevision() };
  const parser = { /** These workloads always have valid cached bodies. */ parse: () => { throw Error('Unexpected parse'); }};
  return new sourceModules.GraphBuilder(plugin, f.app, hot, parser, f.cache, current, new Map(), f.acquisition);
}

test("full compiler rejects a native file changed between verification and binding", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert(await browser.evaluate(contributorBrowserInitialize));
    assert(await browser.evaluate(`(async () => {
      const f = await fixture('native-binding-after-edit');
      try {
        const file = f.add('A.md');
        const body = sourceModules.parseBodyMetadata('');
        ok(await f.cache.putBody(file.path, file.stat.mtime, body), 'Seed a reusable body');
        const builder = (${fullBatchBuilder.toString()})(f, new Map(), () => true);
        const first = await builder.build({acquireSources: false, onPhase: phase => {
          if (phase === 'bind-graph') file.stat.mtime++;
        }});
        equal(first, null, 'Do not publish an occurrence bound to changed native input');
        equal(builder.wasNativeBindingRejected, true, 'Distinguish a binding rejection from a compiler failure');
        ok(await f.cache.putBody(file.path, file.stat.mtime, body), 'Store the replacement body');
        const retry = await builder.build({acquireSources: false});
        ok(retry?.pages.get(file.path)?.file === file, 'Retry binds the current native file');
        equal(builder.wasNativeBindingRejected, false, 'The reason belongs to the rejected run');
      } finally {f.close();}
      return true;
    })()`));
  } finally {await browser.cleanup();}
});

/** The desktop hot set spans 1,200 files. Interrupt an otherwise fully durable build
 * after the 1,236th entry is remembered but before progress advances from 1,235.
 * Its retry must survive the first 36 insertions evicting later hits in that batch. */
test("full compiler retries an interrupted hot batch without rereading its evicted bodies", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert(await browser.evaluate(contributorBrowserInitialize));
    assert(await browser.evaluate(`(async () => {
      const M = sourceModules, f = await fixture('full-batch-eviction');
      try {
        const builder = ${fullBatchBuilder.toString()};
        const files = Array.from({length: 1280}, (_, i) => f.add(i + '.md', i === 36 ? 'Child:: [[0.md]]' : ''));
        for (let i = 0; i < files.length; i += 256) {
          ok(await f.cache.putBodies(files.slice(i, i + 256).map(file => ({ path: file.path, mtime: file.stat.mtime,
            body: M.parseBodyMetadata(f.texts.get(file.path)) }))), 'Seed real IndexedDB bodies');
        }
        const hot = new Map();
        let done = 0, interrupt = true;
        const current = () => !(interrupt && done === 1235 && hot.has('1235.md'));
        const build = () => builder(f, hot, current)
          .build({acquireSources: false, onProgress: count => {done = count;}});
        equal(await build(), null, 'Interrupted private graph stays unpublished');
        equal([done, hot.size, hot.keys().next().value], [1235, 1200, '36.md'], 'Exact warm retry boundary');
        const lookup = f.cache.getBodies.bind(f.cache), requests = [];
        f.cache.getBodies = async batch => {
          requests.push(...batch.map(request => request.path));
          return lookup(batch);
        };
        interrupt = false;
        const graph = await build();
        equal(done, files.length, 'Unchanged retry must complete in one pass');
        ok(graph?.pages.get('36.md')?.neighbours.has('0.md'), 'Evicted hot body contributes its authored link');
        equal([hot.size, requests.length, requests.includes('36.md')], [1200, 80, false], 'Only original misses need IndexedDB');
        equal(f.reads, [], 'No vault reads');
      } finally {f.close();}
      return true;
    })()`));
  } finally {await browser.cleanup();}
});

/** A batch hit is a parser input, never a lifetime guarantee. Change the pending
 * second file while compiling the first and independently check each source fence. */
test("full compiler rejects stale retained bodies and reports the failed selection", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert(await browser.evaluate(contributorBrowserInitialize));
    assert(await browser.evaluate(`(async () => {
      const M = sourceModules;
      for (const change of ['same-stat-edit', 'replacement', 'parser-token', 'retired-token', 'new-hot-token']) {
        const f = await fixture('full-batch-' + change);
        try {
          const first = f.add('A.md'), next = f.add('B.md');
          ok(await f.cache.putBody(first.path, first.stat.mtime, M.parseBodyMetadata('')), 'Seed first durable body');
          const initial = f.acquisition.captureBodyInput(next, () => true);
          ok(initial.accept(), 'Initial accepted input');
          const hot = new Map([[next.path, {mtime: next.stat.mtime, inputToken: initial.inputToken, body: M.parseBodyMetadata('')}]]);
          const builder = (${fullBatchBuilder.toString()})(f, hot, () => true);
          let changed = false;
          const graph = await builder.build({acquireSources: false, onProgress: count => {
            if (count !== 1) return;
            changed = true;
            hot.delete(next.path);
            if (change === 'same-stat-edit') f.app.vault.trigger('modify', next);
            else if (change === 'replacement') f.add(next.path);
            else if (change === 'retired-token') f.acquisition.retireBodyInput(next);
            else {
              const token = f.acquisition.captureBodyInput(next, () => true);
              ok(token.accept(), 'Superseding equal-stat parser input');
              if (change === 'new-hot-token') hot.set(next.path, {mtime: next.stat.mtime,
                inputToken: token.inputToken, body: M.parseBodyMetadata('Child:: [[A.md]]')});
            }
          }});
          ok(changed, 'Mid-batch transition occurred');
          if (change === 'new-hot-token') {
            ok(graph?.pages.get(next.path)?.neighbours.has(first.path), 'Prefer a newer exact body when available');
            equal(builder.bodyBatchFailure, null, 'A replacement hit is usable');
          } else {
            equal(graph, null, 'Reject stale input: ' + change);
            equal(builder.bodyBatchFailure, 'body-input-changed', 'Bounded abort reason: ' + change);
            ok(!hot.has(next.path), 'Do not reinstate an invalidated hot entry');
            if (change === 'parser-token') {
              const request = f.acquisition.getBodyCacheRequest(next);
              ok(await f.cache.putBodies([{...request, body: M.parseBodyMetadata('Child:: [[A.md]]')}]), 'Store new observation');
              const retry = await builder.build({acquireSources: false});
              ok(retry?.pages.get(next.path)?.neighbours.has(first.path), 'Later durable replacement reopens the input');
              equal(builder.bodyBatchFailure, null, 'Failure reason expires on the next build');
            }
          }
        } finally {f.close();}
      }
      return true;
    })()`));
  } finally {await browser.cleanup();}
});

/** Storage repair may accept fresh lexical input before its delayed native notification. */
test('eager published native input retires when a newer completed parser token is selected',async()=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const f=await fixture('eager-parser-input-receipt');try{
        const file=f.add('A.md','');f.acquisition.start();f.acquisition.beginGraphPublication();
        ok(f.acquisition.captureBodyInput(file,()=>true).accept(),'First complete current parser input');
        f.acquisition.acknowledgeGraphSource(f.acquisition.captureGraphSource(file));
        ok(f.acquisition.states.get(file).graphInputCurrent(),'Published native input is covered');
        ok(f.acquisition.captureBodyInput(file,()=>true).accept(),'A later complete parser input can be selected without native stat drift');
        ok(!f.acquisition.states.get(file).graphInputCurrent(),'Older graph cannot cover a newer parser selection');return true;
      }finally{f.close();}
    })()`),true);
  }finally{await browser.cleanup();}
});

/** A host callback observed during receipt validation must remain in the graph backlog. */
test('eager graph acknowledgement preserves a reentrant newer native observation',async()=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const f=await fixture('eager-reentrant-receipt');try{
        const file=f.add('A.md','');f.acquisition.start();f.acquisition.beginGraphPublication();f.app.vault.trigger('modify',file);
        const receipt=f.acquisition.captureGraphSource(file),current=receipt.isCurrent;
        f.acquisition.acknowledgeGraphSource({...receipt,isCurrent:()=>{const accepted=current();f.app.vault.trigger('modify',file);return accepted;}});
        ok(f.acquisition.pendingGraphSources().get(file.path)>receipt.sequence,'Validation cannot erase the newer same-source token');
        ok(!f.acquisition.states.get(file).graphInputCurrent(),'Reentrant native event also retires the compiled-input receipt');return true;
      }finally{f.close();}
    })()`),true);
  }finally{await browser.cleanup();}
});

test("eager event reconciliation retains complete graph navigation after modify create and delete", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('eager-incremental-navigation');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},currentNeighborhoodView=${currentNeighborhoodView.toString()},centerGateSettings=${centerGateSettings.toString()};
      let index,oracle,release;
      try {
        f.text=f.texts;const a=f.add('A.md','Child:: [[B.md]]'),b=f.add('B.md','',{aliases:['Shared']});f.add('D.md','',{aliases:['Shared']});
        f.add('Unvisited.md','Child:: [[D.md]]');await f.acquire();ok(await f.acquisition.reconcile(),'Initial source closure');
        const semantic={hierarchy:{hidden:[],parents:[],children:['Child'],leftFriends:[],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const view=centerGateSettings({renderSiblings:false});
        index=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
        index.sourceAcquisition.close();index.sourceAcquisition=f.acquisition;ok(await index.rebuild(),'Real complete eager build');
        f.acquisition.inventoryReady=()=>index.retryEagerGraphMaintenance?.();
        const settle=async()=>{ok(await f.acquisition.flush(),'Native source changes reconcile');index.acknowledgeHostPresentation();index.retryEagerGraphMaintenance?.();
          while(index.eagerGraphMaintenanceTask)await index.eagerGraphMaintenanceTask;
          index.acknowledgeHostPresentation();equal(index.fullSemanticMaintenanceRevision,f.acquisition.getMaintenanceRevision(),'Settled source changes retain complete eager authority '+JSON.stringify({pending:[...(f.acquisition.pendingGraphSources?.()??[])],diagnostics:index.getIndexDiagnostics(),sourceBacked:index.sourceBackedSemantics,building:index.building,source:index.fullSemanticSourceRevision,host:index.plugin.getIndexSourceRevision()}));};
        const compare=async()=>{oracle=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
          for(const path of f.files.keys())equal(currentNeighborhoodView(index,path),currentNeighborhoodView(oracle,path),'Incremental/full neighborhood parity: '+path);
          oracle.destroy();oracle=null;};
        f.texts.set(a.path,'Child:: [[D.md]]');a.stat.mtime++;a.stat.size++;f.app.vault.trigger('modify',a);f.app.metadataCache.trigger('changed',a);
        await settle();await compare();
        const created=f.add('Created.md','Child:: [[A.md]]');f.app.vault.trigger('create',created);f.app.metadataCache.trigger('changed',created);
        await settle();await compare();
        f.files.delete(b.path);f.metadata.delete(b.path);f.app.vault.trigger('delete',b);await settle();await compare();
        const renamed=f.files.get('D.md'),oldPath=renamed.path,cache=f.metadata.get(oldPath),text=f.texts.get(oldPath);
        f.files.delete(oldPath);f.metadata.delete(oldPath);f.texts.delete(oldPath);Object.assign(renamed,{path:'Renamed.md',name:'Renamed.md',basename:'Renamed'});
        f.files.set(renamed.path,renamed);f.metadata.set(renamed.path,cache);f.texts.set(renamed.path,text);f.app.vault.trigger('rename',renamed,oldPath);await settle();await compare();
        const before=index.getSemanticPreparationDiagnostics(),counters=f.acquisition.getCounters();f.work.reset();
        for(const path of ['Unvisited.md','Renamed.md','Created.md']){index.plugin.settings.lastActivePath=path;release=index.acquireSemanticDemand(path);await index.ensureSemanticScope(path);ok(index.viewScopeCoverage(path).complete,'Unvisited center has complete cached coverage');release();release=null;}
        equal(index.getSemanticPreparationDiagnostics().requested,before.requested,'No local reconstruction after settled eager updates');
        equal(f.acquisition.getCounters(),counters,'Navigation reads/parses no source');equal(f.work.visits,[],'Navigation replays no source families');return true;
      }finally{release?.();oracle?.destroy();index?.destroy();f.close()}
    })()`), true);
  } finally {await browser.cleanup();}
});

for (const scenario of ['newer-equal-stat-edit','newer-token-full-build','delayed-metadata','foreground-priority','retired-demand','new-policy','partial-baseline','event-during-full-build']) test(`eager graph backlog preserves ${scenario}`, async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('eager-backlog-${scenario}');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},currentNeighborhoodView=${currentNeighborhoodView.toString()},centerGateSettings=${centerGateSettings.toString()};
      let index,oracle,release,unlock,restore;
      try {
        f.text=f.texts;const a=f.add('A.md','Child:: [[B.md]]');f.add('B.md');f.add('C.md');f.add('Unvisited.md','Child:: [[A.md]]');
        await f.acquire();ok(await f.acquisition.reconcile(),'Initial sources');
        const semantic={hierarchy:{hidden:[],parents:[],children:['Child'],leftFriends:[],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const view=centerGateSettings({renderSiblings:false});index=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
        index.sourceAcquisition.close();index.sourceAcquisition=f.acquisition;ok(await index.rebuild(),'Complete eager graph');f.acquisition.inventoryReady=()=>index.retryEagerGraphMaintenance();
        const settle=async()=>{ok(await f.acquisition.flush(),'Source authority closes');index.acknowledgeHostPresentation();index.retryEagerGraphMaintenance();while(index.eagerGraphMaintenanceTask)await index.eagerGraphMaintenanceTask;index.acknowledgeHostPresentation();};
        let beforeBuilds=index.getSemanticPreparationDiagnostics().fullBuilds;
        if(${JSON.stringify(scenario)}==='event-during-full-build'){
          let entered;const reached=new Promise(resolve=>entered=resolve),held=new Promise(resolve=>unlock=resolve);
          const original=index.preparePresentationPublication;index.preparePresentationPublication=async function(...args){const result=await original.apply(this,args);entered();await held;return result};restore=()=>index.preparePresentationPublication=original;
          const rebuilding=index.rebuild();await reached;f.texts.set(a.path,'Child:: [[C.md]]');f.app.vault.trigger('modify',a);
          release=index.acquireSemanticDemand(a.path);await index.ensureVisibleSemanticRecovery(a.path);
          ok(index.neighbours(index.get(a.path),'child').some(n=>n.page.path==='C.md'),'Current-node edit prepares ahead of held private full publication');
          unlock();ok(await rebuilding,'Captured full candidate publishes');restore();restore=null;beforeBuilds++;
          ok(index.neighbours(index.get(a.path),'child').some(n=>n.page.path==='C.md'),'Saved current local view survives an older full candidate publication');
          release();release=null;
          ok(!index.hasCurrentFullSemanticGraph(),'Event during build cannot inherit a newer complete marker');ok(f.acquisition.pendingGraphSources().has(a.path),'Post-capture event retained');
        }
        if(${JSON.stringify(scenario)}!=='event-during-full-build'){f.texts.set(a.path,'Child:: [[C.md]]');f.app.vault.trigger('modify',a);}
        if(${JSON.stringify(scenario)}==='newer-equal-stat-edit'){
          let entered;const reached=new Promise(resolve=>entered=resolve),held=new Promise(resolve=>unlock=resolve);
          const original=M.GraphBuilder.prototype.semanticSourceSignatureCooperative;let waiting=true;
          M.GraphBuilder.prototype.semanticSourceSignatureCooperative=async function(...args){if(waiting&&args[0]===a){waiting=false;entered();await held;}return original.apply(this,args)};
          restore=()=>M.GraphBuilder.prototype.semanticSourceSignatureCooperative=original;
          const older=index.patchMarkdownPaths([a.path]);await reached;
          f.texts.set(a.path,'Child:: [[Unvisited.md]]');f.metadata.set(a.path,{frontmatter:{},links:[]});f.app.vault.trigger('modify',a);f.app.metadataCache.trigger('changed',a);
          const newer=f.acquisition.pendingGraphSources().get(a.path);unlock();const result=await older;
          equal(result.outcome,'cancelled','Old equal-stat preparation cannot publish');equal(f.acquisition.pendingGraphSources().get(a.path),newer,'Newer event remains queued');restore();restore=null;
          ok(index.neighbours(index.get(a.path),'child').some(n=>n.page.path==='B.md'),'Cancelled stage leaves old canonical graph intact');await settle();
        }else if(${JSON.stringify(scenario)}==='newer-token-full-build'){
          ok(await f.acquisition.flush(),'New equal-stat input accepted before full compilation');
          ok(!f.acquisition.needsBodyRead(a),'Acquisition already cleared the body dirty flag');
          ok(await index.rebuild(),'Batched full compiler reuses the current completed input');beforeBuilds++;await settle();
          ok(index.neighbours(index.get(a.path),'child').some(n=>n.page.path==='C.md'),'Full compiler cannot choose an older hot body after acquisition');
        }else if(${JSON.stringify(scenario)}==='delayed-metadata'){
          const result=await index.patchMarkdownPaths([a.path]);equal(result.outcome,'patched','Canvas publication completes before metadata:changed');
          ok(index.neighbours(index.get(a.path),'child').some(n=>n.page.path==='C.md'),'Immediate canvas result is canonical');await settle();
          f.app.metadataCache.trigger('changed',a);f.app.metadataCache.trigger('changed',a);await settle();
          ok(index.neighbours(index.get(a.path),'child').some(n=>n.page.path==='C.md'),'Delayed duplicate native events preserve canvas result');
        }else if(${JSON.stringify(scenario)}==='new-policy'){
          index.invalidateSemanticPolicy();await settle();ok(!index.hasCurrentFullSemanticGraph(),'Source closure cannot certify an old semantic policy');ok(f.acquisition.pendingGraphSources().has(a.path),'Old-policy graph work remains unacknowledged');return true;
        }else if(${JSON.stringify(scenario)}==='partial-baseline'){
          index.fullSnapshotHydrated=false;index.onDemandPartialState=true;await settle();
          ok(!index.hasCurrentFullSemanticGraph(),'Source closure cannot promote partial checkpoint incidence');ok(f.acquisition.pendingGraphSources().has(a.path),'Partial baseline keeps its existing recovery owner');ok(!index.eagerGraphMaintenanceTask,'Eager catch-up never replaces partial-graph recovery');return true;
        }else if(${JSON.stringify(scenario)}==='event-during-full-build'){
          await settle();
        }else{
          release=index.workScheduler.begin(1);ok(await f.acquisition.flush(),'Known source reconciliation finishes independently');index.retryEagerGraphMaintenance();
          const task=index.eagerGraphMaintenanceTask;ok(task,'Graph backlog owns a task');let finished=false;task.then(()=>finished=true);
          await new Promise(resolve=>window.setTimeout(resolve,20));ok(!finished,'Background graph work yields to current-node lane');
          if(${JSON.stringify(scenario)}==='retired-demand'){
            const wasEnabled=f.acquisition.pauseInventory();release();release=null;await task;
            ok(f.acquisition.pendingGraphSources().has(a.path),'Closing demand preserves the graph backlog');ok(!index.hasCurrentFullSemanticGraph(),'Retired work grants no authority');f.acquisition.resumeInventory(wasEnabled);await settle();
          }else{
          index.plugin.settings.lastActivePath='A.md';await index.ensureSemanticScope('A.md');
          ok(index.neighbours(index.get(a.path),'child').some(n=>n.page.path==='C.md'),'Requested area prepares ahead of queued global maintenance');release();release=null;await task;await settle();
          }
        }
        equal(index.fullSemanticMaintenanceRevision,f.acquisition.getMaintenanceRevision(),'Complete eager graph is reusable');
        oracle=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,view,true),semantic,view);
        for(const path of f.files.keys())equal(currentNeighborhoodView(index,path),currentNeighborhoodView(oracle,path),'Fresh full oracle parity: '+path);
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,beforeBuilds,'No replacement full rebuild');return true;
      }finally{unlock?.();release?.();restore?.();oracle?.destroy();index?.destroy();f.close()}
    })()`), true);
  } finally {await browser.cleanup();}
});

test("navigation and a superseded scope retry preserve complete graph aliases and expanded relationships", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('ux-complete-authority');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
      let index,release;
      try {
        f.text=f.texts;f.add('Hub.md','Friends:: [[Friend.md]]\\nChild:: [[Child.md]]');
        f.add('Friend.md','',{aliases:['Shared alias']});f.add('Child.md','Child:: [[Grandchild.md]]',{aliases:['Shared alias']});f.add('Grandchild.md','');
        await f.acquire();equal(await f.repository.completeLocalDependencyInventory(),'ready');
        f.acquisition.localDependenciesReady=f.acquisition.localDependencyAuthorityReady=true;
        const semantic={hierarchy:{hidden:[],parents:[],children:['Child'],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const presentation={noteTypeField:'Type',primaryTagField:'Style'},view=centerGateSettings({showFolderNodes:false});
        index=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,presentation,true),semantic,view);
        index.sourceAcquisition.close();index.sourceAcquisition=f.acquisition;
        ok(await index.rebuild(),'Production complete graph publication');
        index.plugin.settings.lastActivePath='Hub.md';const before=index.getSemanticPreparationDiagnostics(),counters=f.acquisition.getCounters();
        release=index.acquireSemanticDemand('Hub.md');
        await index.ensureSemanticScope('Hub.md'); // A stale task can request this retry after a full publication.
        equal(index.getSemanticPreparationDiagnostics().requested,before.requested,'Complete current graph requires no partial overlay');
        equal(index.semanticScopes.size,0,'No narrower source scope replaces complete nodes');
        equal(index.get('Friend.md').aliases,['Shared alias']);equal(index.get('Child.md').aliases,['Shared alias']);
        ok(index.neighbours(index.get('Child.md'),'child').some(n=>n.page.path==='Grandchild.md'),'Expanded outgoing relationship retained');
        equal(index.search('Shared alias',10).map(n=>n.path).sort(),['Child.md','Friend.md'],'Global alias search retained');
        equal(f.acquisition.getCounters(),counters,'Navigation/retry performs no source work');return true;
      } finally {release?.();index?.destroy();f.close();}
    })()`), true);
  } finally {await browser.cleanup();}
});

for (const { cancel, retry } of [{ cancel: false, retry: false }, { cancel: true, retry: false }, { cancel: false, retry: true }, { cancel: true, retry: true }]) {
  test(`untrusted active generation source authority and requested views precede full hydration${cancel ? retry ? " with a pending authority observer cancelled" : " with late cancellation fenced" : retry ? " across a transient resolver retry" : " while preserving global search"}`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(`(async()=>{
        const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,cancel=${cancel},retry=${retry},f=await fixture('si5-source-first-'+cancel+'-'+retry);
        const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()};
        const centerGateSettings=${centerGateSettings.toString()};let initial,index,release,unblock;
        const wait=async predicate=>{const at=Date.now();while(Date.now()-at<10000){if(predicate())return;await new Promise(r=>setTimeout(r,20))}throw Error('Source-first phase not reached')};
        try{
          f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('C.md','Friends:: [[RemoteGhost]]');f.add('Orphan.png','');
          f.app.vault.getName=()=> 'si5-source-first-'+cancel+'-'+retry;
          f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
          await f.acquire();ok(await f.acquisition.reconcile(),'Durable authority seeded');
          const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
            inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
          const view=centerGateSettings({showFolderNodes:false}),presentation={noteTypeField:'Type',primaryTagField:'Style'};
          initial=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md','C.md'],semantic,presentation,true),semantic,view);
          // A stale acceleration certificate must retain source-first certification. The separate
          // trusted-warm regressions prove that an exact current schema-3 generation navigates first.
          ok(await f.cache.writeSnapshot({createdAt:Date.now(),vaultSignature:'stale:'+M.computeVaultSignature(f.app),
            settingsSignature:M.computeIndexSettingsSignature(initial.plugin.settings),discoveredFields:[]},
            [...initial.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),
            [...initial.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e))),'Complete acceleration seeded');
          initial.destroy();initial=null;f.acquisition.close();
          const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
          index=new M.GraphIndex({app:f.app,settings:{indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',pinnedNodes:[]},getIndexSourceRevision:()=>0},f.app);
          index.scheduleOrphanCleanup=()=>{};release=index.acquireSemanticDemand('A.md');
          let entered=false,pagePasses=0,evidencePasses=0;
          const blocked=new Promise(resolve=>{unblock=resolve}),flush=index.sourceAcquisition.flush;
          index.sourceAcquisition.flush=async function(){
            entered=true;await blocked;
            if(retry&&cancel){f.app.metadataCache.trigger('resolved');this.pauseInventory();return false}
            const reconcile=this.reconcile,passes=[];
            this.reconcile=async function(...args){const result=await reconcile.apply(this,args);passes.push(result);return result;};
            try{
              const task=flush.call(this);
              if(retry)f.app.metadataCache.trigger('resolved');
              const adopted=await task;
              if(retry){
                equal(passes,[false,true],'Native resolver wave cancels its pass; flush joins only the queued current replacement');
                ok(adopted&&this.hasSemanticDependencies(),'Actual replacement closure grants source authority');
              }
              return adopted;
            }finally{this.reconcile=reconcile;}
          };
          const pages=index.indexedDb.iterateSnapshotPages,evidence=index.indexedDb.iterateSnapshotEvidence;
          index.indexedDb.iterateSnapshotPages=async function(...args){
            pagePasses++;ok(index.sourceAcquisition.hasSemanticDependencies(),'Authority before full pages');
            ok(index.semanticScopes.has('A.md'),'Requested publication before full pages');
            ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Current requested role before acceleration');
            return pages.apply(this,args);
          };
          index.indexedDb.iterateSnapshotEvidence=async function(...args){evidencePasses++;return evidence.apply(this,args)};
          const restored=await index.restorePersistedSnapshot(['A.md']);ok(restored.partial,'Bounded preview remains usable');
          await wait(()=>entered);equal(index.getSnapshotHydrationDiagnostics().phase,'source-authority','Observable priority phase');
          equal(pagePasses,0,'No full page reads during source adoption');equal(evidencePasses,0,'No evidence retention during source adoption');
          ok(!index.search('RemoteGhost',10).length,'Unloaded global vocabulary not claimed early');
          // Also cover the ordering where the finite foreground preflight wins the race
          // against source adoption. The orphan belongs only to vault search.
          if (!cancel && !retry) await wait(()=>index.onDemandTasks.size===0&&index.onDemandBaselineTask===null);
          index.search('Orph',10,'visible');
          equal(index.search('Orphan.png',10,'vault-files').map(p=>p.path),['Orphan.png'],'Orphan attachment searchable before full vocabulary hydration');
          equal(index.search('Orphan.png',10,'visible').map(p=>p.path),[],'Vault prefix matches cannot leak filename-only facets into graph search');
          equal(index.search('Orphan.png',10,'vault-files').map(p=>p.path),['Orphan.png'],'Alternating search scopes preserve independent prefix coverage');
          ok(index.getVaultSearchPage('Orphan.png')?.file===f.files.get('Orphan.png'),'Filename-only hit binds the exact current file');
          ok(!index.state.pages.has('Orphan.png'),'Physical search does not publish a canonical graph page');
          ok(!index.semanticScopes.get('Orphan.png')?.completePaths.has('Orphan.png'),'Physical filename does not certify a semantic scope');
          if(cancel){
            // The finite P1 preflight now precedes fallback admission. Drain its genuine live
            // foreground owners before isolating late source-authority cancellation; otherwise
            // policy invalidation legitimately readmits that still-pending visible demand.
            await wait(()=>index.onDemandTasks.size===0&&index.onDemandBaselineTask===null);
            if(retry){unblock();await wait(()=>index.startupSourceAuthorityWaiter!==null)}
            const pending=index.waitForSnapshotHydration();index.invalidateSemanticPolicy();equal((await pending).restored,false,'Cancelled startup');
            const state=index.state,diagnostics=index.getSnapshotHydrationDiagnostics();unblock();await new Promise(r=>setTimeout(r,100));
            equal(index.startupSourceAuthorityWaiter,null,'Cancelled authority observer released immediately');
            equal(pagePasses,0,'Late authority cannot launch cancelled hydration');equal(evidencePasses,0,'No late evidence reads');
            ok(index.state===state,'Late authority cannot replace publication');equal(index.getSnapshotHydrationDiagnostics(),diagnostics,'Terminal diagnostics immutable');
          }else{
            unblock();equal((await index.waitForSnapshotHydration()).restored,true,'Complete search acceleration still loads');
            ok(pagePasses>0&&evidencePasses>0,'Full reads follow authority/requested publication');
            ok(index.search('RemoteGhost',10).some(p=>p.path==='RemoteGhost'),'Body-only global vocabulary preserved');
            equal(index.startupSourceAuthorityWaiter,null,'Restore authority observer released');
            equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No new full build');
            await index.refreshSemanticSettings();
            ok(!index.hasPendingSemanticPreparation(),'Healthy compatible warm restart closes requested semantics');
            equal(index.fullSemanticPolicyRevision,0,'Borrowed graph cache is not promoted as source semantic authority');
            ok(index.semanticScopes.get('A.md')?.maintenanceRevision===index.sourceAcquisition.getMaintenanceRevision(),'Exact current source authority retained after cache hydration');
            equal(index.getSourceAcquisitionCounters().vaultReads,0,'No valid body reads');equal(index.getSourceAcquisitionCounters().parses,0,'No parsing');
            equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads,'Exact source heads preserved');
          }
          return true;
        }finally{unblock?.();release?.();initial?.destroy();index?.destroy();f.close()}
      })()`), true);
    } finally { await browser.cleanup(); }
  });
}

/** A global close during native startup may coincide with per-file observations on only some owners.
 * Count actual protected reads after the independent restart metadata comparison has ended. */
test("global restart reuses one protected selection across body, metadata and binding verification", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('startup-verified-components'),r=f.repository;
      const pin=r.pin,visit=r.visitFamily,read=r.readSingleFamilyChunk,visits={},pins={},chunks={};let owner,preliminaryVisits=0;
      const digest=r.familyContentDigest,select=r.localDependencySelection,inspect=r.inspect;
      let canonicalDigests=0,localSelections=0,headOnly=0;
      try{
        for(let i=0;i<8;i++) f.add('Note'+i+'.md','Friends:: [[Note0]] [Link](https://example.com/'+i+')',{Parents:'[[Note1]]'});
        await f.acquire();ok(await f.acquisition.reconcile(),'Baseline');f.acquisition.close();f.work.reset();
        owner=new M.ObsidianSourceAcquisition(f.app,f.cache,M.parseBodyMetadata);
        owner.enableInventory();
        const files=[...f.files.values()];
        f.app.metadataCache.trigger('resolved');
        for(const file of files.slice(0,5)) f.app.metadataCache.trigger('resolve',file);
        r.localDependencySelection=function(...args){
          if(owner.restartInventoryChecked)localSelections++;
          return select.apply(this,args);
        };
        r.inspect=function(id,families,...args){
          if(owner.restartInventoryChecked&&families?.length===0)headOnly++;
          return inspect.call(this,id,families,...args);
        };
        r.pin=async function(...args){
          const result=await pin.apply(this,args);
          if(owner.restartInventoryChecked&&result.view?.leases.length) pins[args[0]]=(pins[args[0]]??0)+1;
          return result;
        };
        r.visitFamily=function(view,family,...args){
          if(owner.restartInventoryChecked) (visits[view.head.sourceId]??=[]).push(family);
          else preliminaryVisits++;
          return visit.call(this,view,family,...args);
        };
        r.readSingleFamilyChunk=/** Track the actual IDB transactions used for protected component reads. */
          function(transaction,view,family,...args){
            if(owner.restartInventoryChecked)(chunks[view.head.sourceId]??=[]).push({transaction,family});
            return read.call(this,transaction,view,family,...args);
          };
        r.familyContentDigest=/** Count canonical hashing separately from mandatory storage authentication. */
          function(...args){if(owner.restartInventoryChecked)canonicalDigests++;return digest.apply(this,args);};
        ok(await owner.reconcile()&&owner.hasSemanticDependencies(),'One audit closes');
        const receipt=owner.getRecoveryDiagnostics().inventories.recent.at(-1);
        equal(receipt.resolverReuses,5,'All initial observations retired');
        equal([localSelections,headOnly],[files.length,files.length],
          'Resolver-only owners share the initial dependency selection and retain their independent final head check');
        equal([receipt.familyVisits-preliminaryVisits,receipt.familyComparisons],[32,18],'Authenticated once, compare only inputs that can vary');
        equal(canonicalDigests,18,'Each one-batch canonical stored digest leaves only its fresh producer to hash');
        ok(receipt.readTransactions>0&&receipt.writeTransactions>=16&&receipt.sourceSweepMs.storagePending>=0,
          'Includes completed reads and both ends of each protected selection');
        equal([owner.getCounters().reusedBodies,f.work.writes,f.reads],[files.length,[],[]],'Cached comparisons leave every source intact');
        for(const file of files){
          equal([pins[file.path],visits[file.path]?.sort()],[1,[...M.SOURCE_FAMILIES].sort()],'Each component is authenticated once for '+file.path);
          const reads=chunks[file.path];
          equal(reads.map(row=>row.family).sort(),[...M.SOURCE_FAMILIES].sort(),'All four compact components are nonempty');
          equal(new Set(reads.map(row=>row.transaction)).size,1,'Compact component reads share the activation and lease transaction');
        }
        equal([r.readers.size,r.decodeBytes],[0,0],'No live reader or decode reservation');
        const db=await f.cache.open(),keys=await value(db.transaction('meta').objectStore('meta').getAllKeys());
        ok(!keys.some(key=>String(key).startsWith('source-lease:')),'No durable reader leases remain');
        return true;
      }finally{r.pin=pin;r.visitFamily=visit;r.readSingleFamilyChunk=read;r.familyContentDigest=digest;
        r.localDependencySelection=select;r.inspect=inspect;owner?.close();f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** A partial multi-component preparation must release every reservation. Large owners should
 * retain the existing serial reader when several small components would exceed the total cap. */
test("compact verification drains on cancellation and keeps large and dense components serial", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('bounded-verification-components'),r=f.repository;
      const read=r.readSingleFamilyChunk,pin=r.pin;
      let owner,reads=0,current=true,produced=false;
      try{
        const small=f.add('Compact.md','Friends:: [[Dense]] [Link](https://example.com/a)',{Parents:'[[Large]]'});
        const large=f.add('Large.md','Description:: '+'x'.repeat(70000));
        const dense=f.add('Dense.md',Array.from({length:160},(_,i)=>'Friends:: [[Other'+i+']]').join('\\n'));
        f.app.metadataCache.resolvedLinks[small.path]={'Large.md':2,'Dense.md':1};
        await f.acquire();ok(await f.acquisition.reconcile(),'Baseline');f.acquisition.close();f.work.reset();
        const selected=await r.inspect(small.path,[]),db=await f.cache.open();
        r.readSingleFamilyChunk=/** Retire after two actual protected reads, before validation. */ async function(...args){
          const prepared=await read.apply(this,args);
          if(++reads===2)current=false;
          return prepared;
        };
        const cancelled=await r.verifiedInventoryBody(selected,true,()=>{produced=true;throw Error('retired');},()=>current);
        equal([cancelled,reads,produced,r.readers.size,r.decodeBytes],[null,2,false,0,0],'Cancellation drains both chunks without a producer');
        r.readSingleFamilyChunk=read;
        // The small stored resolution has an unsorted count map. Its wire digest cannot
        // stand in for the order-normalized comparison after this native map reordering.
        f.app.metadataCache.resolvedLinks[small.path]={'Dense.md':1,'Large.md':2};
        const prepared={};
        r.pin=/** Inspect only the bounded keys prepared at the end of the actual lease transaction. */
          async function(...args){
            const result=await pin.apply(this,args);
            if(args[5]==='inventory')prepared[args[0]]=Object.keys(result.view?.prepared??{}).sort();
            return result;
          };
        owner=new M.ObsidianSourceAcquisition(f.app,f.cache,M.parseBodyMetadata);
        owner.enableInventory();f.app.metadataCache.trigger('resolved');
        ok(await owner.reconcile()&&owner.hasSemanticDependencies(),'A fresh pass proves all three owners');
        equal(prepared[small.path],[...M.SOURCE_FAMILIES].sort(),'Compact selection has every component');
        equal([prepared[large.path],prepared[dense.path]],[['metadata'],['metadata']],'Byte and record limits keep exceptional owners serial');
        equal([r.readers.size,r.decodeBytes,f.work.writes,f.reads],[0,0,[],[]],'Cached verification drained without rewrites');
        owner.close();reads=0;
        r.readSingleFamilyChunk=/** Close while a later request has a private reservation awaiting transfer. */ async function(...args){
          const prepared=await read.apply(this,args);
          if(++reads===2)r.close();
          return prepared;
        };
        const closed=await r.verifiedInventoryBody(selected,true,()=>{produced=true;throw Error('closed');},()=>true);
        equal([closed,reads,produced,r.readers.size,r.decodeBytes],[null,2,false,0,0],'Unload drains transferred and private reservations');
        const keys=await value(db.transaction('meta').objectStore('meta').getAllKeys());
        ok(!keys.some(key=>String(key).startsWith('source-lease:')),'No leases left after rollback or successful retry');
        return true;
      }finally{r.pin=pin;r.readSingleFamilyChunk=read;owner?.close();f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** The selected body cannot carry a positive proof through a silent cache swap, native event,
 * concurrent writer or local disk mask in the gap between selection and acquisition. */
test("resolver verification retires the handoff on cache, activation or local authority changes", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules;
      for(const mode of ['cache','same-stat','activation','mask']){
        const name='resolver-handoff-'+mode,f=await fixture(name),r=f.repository;
        let owner,peer,injected=false,observed;
        try{
          const file=f.add('A.md','Friends:: [[B]]',{Parents:'[[B]]'});
          await f.acquire();ok(await f.acquisition.reconcile(),'Baseline');f.acquisition.close();f.work.reset();
          const before=await r.inspect(file.path,[]);
          owner=new M.ObsidianSourceAcquisition(f.app,f.cache,M.parseBodyMetadata);
          const acquire=owner.acquire;
          owner.acquire=/** Introduce a change only after a genuine protected comparison and release. */
          async function(input,body,...args){
            if(injected||!this.bodySelections.get(body)?.confirmResolver)return acquire.call(this,input,body,...args);
            injected=true;
            if(mode==='cache')f.metadata.set(file.path,{...f.metadata.get(file.path),frontmatter:{Parents:'[[C]]'}});
            if(mode==='same-stat'){f.texts.set(file.path,'Friends:: [[C]]');f.app.vault.trigger('modify',file);}
            if(mode==='activation'){
              peer=new M.KplexIndexedDbCache(name);ok(await peer.open(),'Independent connection');
              equal((await peer.sources.replace({sourceId:file.path,physical:before.head.physical,observation:before.head.observation,
                expected:before.expected,families:before.head.families})).outcome,'activated','Competing activation with identical physical input');
            }
            if(mode==='mask')r.unsaved.add(file.path);
            observed=await acquire.call(this,input,body,...args);
            return observed;
          };
          owner.enableInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolve',file);
          equal(await owner.reconcile(),false,mode+' interrupts verification');
          ok(injected&&observed&&!observed.current&&!observed.saved&&!owner.hasSemanticDependencies(),mode+' cannot authorize readiness');
          equal([r.readers.size,r.decodeBytes,f.work.writes],[0,0,[]],mode+' releases parser and selection without writing');
          if(mode==='same-stat')ok(owner.needsBodyRead(file),'The native edit still requires a real body read');
        }finally{owner?.close();peer?.close();f.close();}
      }
      return true;
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** Identical file stats and a resolver event cannot establish intrinsic equality. */
test("resolver-only startup preserves changed metadata and repairs a corrupt family", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('resolver-intrinsic-repair'),r=f.repository,verify=r.verifiedInventoryBody;
      let owner;
      try{
        const a=f.add('A.md','Friends:: [[B]]',{aliases:['Old']}),b=f.add('B.md','Friends:: [[A]]');
        const c=f.add('C.md','Friends:: [[B]]',{aliases:['Original']});
        await f.acquire();ok(await f.acquisition.reconcile(),'Baseline');f.acquisition.close();f.work.reset();
        const before=await r.inspect(b.path,[]),db=await f.cache.open();
        await edit(db,['sourcePostings'],tx=>tx.objectStore('sourcePostings').delete([b.path,before.head.families.resolution.revision,'resolution',0]));
        f.metadata.get(a.path).frontmatter.aliases=['New'];
        let damaged=false;
        r.verifiedInventoryBody=/** Alter a valid compact frame only after the preliminary metadata comparison.
          * Its original digest still matches the live producer. A reader must authenticate the stored bytes. */
          async function(selection,...args){
            if(!damaged&&selection.head?.sourceId===c.path){
              const key=[c.path,selection.head.families.metadata.revision,'metadata',0];
              const chunk=await value(db.transaction('sourceChunks').objectStore('sourceChunks').get(key));
              const data=chunk.data.replace('Original','Tampered');
              ok(data!==chunk.data&&data.length===chunk.data.length,'Inject equal-size stale bytes');
              await edit(db,['sourceChunks'],tx=>tx.objectStore('sourceChunks').put({...chunk,data}));
              damaged=true;
            }
            return verify.call(this,selection,...args);
          };
        owner=new M.ObsidianSourceAcquisition(f.app,f.cache,M.parseBodyMetadata);
        owner.enableInventory();f.app.metadataCache.trigger('resolved');
        for(const file of [a,b,c])f.app.metadataCache.trigger('resolve',file);
        ok(await owner.reconcile()&&owner.hasSemanticDependencies(),'Changed or damaged input takes normal repair');
        const facts=[];
        equal(await r.visit(a.path,'metadata',batch=>{facts.push(...batch);return true;}),'ready','Authenticated metadata');
        ok(facts.some(row=>row.kind==='alias'&&row.value==='New'),'Fresh alias survives identical physical input');
        equal((await r.inspect(b.path)).reason,'ready','Missing posting repaired');
        ok(damaged&&(await r.inspect(c.path)).reason==='ready','A matching digest never hides stale stored bytes');
        equal([f.work.writes.sort(),f.reads,r.readers.size,r.decodeBytes],[['replace:A.md','replace:B.md','replace:C.md'],[],0,0],
          'Only damaged or changed sources replaced using authenticated bodies');
        return true;
      }finally{r.verifiedInventoryBody=verify;owner?.close();f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** Storage pacing and counters are bounded observations. A callback has no storage authority. */
test("source storage turns cover native requests and retire with their observer", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const f=await fixture('storage-turn-observation'),r=f.repository;
      try{
        const file=f.add('A.md','Friends:: [[B]]');await f.acquire();
        const counts={readTransactions:0,writeTransactions:0,familyVisits:0,familyComparisons:0},prior={...counts};
        const first=r.observeInventoryWork(prior,()=>{throw Error('retired')});
        let turns=0,invalid=false;
        const release=r.observeInventoryWork(counts,startedAt=>{
          turns++;invalid||=!Number.isFinite(startedAt)||startedAt>performance.now();throw Error('simulated listener failure');
        });
        first();
        ok((await r.inspect(file.path,[])).saved,'Observer errors never affect a stored selection');
        equal([turns,invalid,counts.readTransactions,counts.writeTransactions,prior.readTransactions],[2,false,1,0,0],
          'One native head request and one transaction completion observed by the current scope only');
        release();ok((await r.inspect(file.path,[])).saved,'Can still read after observation');
        equal([turns,counts.readTransactions],[2,1],'Retired scope remains unchanged');
        const stop=r.observeInventoryWork(Object.freeze(prior));
        ok((await r.inspect(file.path,[])).saved,'Frozen diagnostics cannot stall transaction completion');
        stop();
        let validations=0;
        const watch=()=>r.observeInventoryWork(counts,undefined,()=>{validations++;throw Error('listener failure');});
        const retire=watch(),pending=r.observationDigest('opaque');
        retire();
        const resume=watch(),expected=await pending;
        equal(validations,0,'Late digest completion cannot credit a retired or replacement observer');
        equal(await r.observationDigest('opaque'),expected,'Observation failure cannot alter the native digest');
        equal(validations,1,'Current validation observer sees one actual completion');
        resume();
        return true;
      }finally{f.close();}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** An unchanged resolver wave authenticates each resolution family once; changed targets still use canonical repair. */
test("restart resolver waves retain identical heads and automatically update genuinely changed bindings", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('si5-restart-resolver-wave');let restarted,resolutionVisits=0;
      const visitFamily=f.repository.visitFamily;
      const wait=async predicate=>{const start=Date.now();while(Date.now()-start<15000){if(predicate())return;await new Promise(r=>setTimeout(r,20))}throw Error('Resolver adoption did not converge')};
      try{
        f.add('A.md','Friends:: [[Alias]]');f.add('B.md','');f.add('C.md','');
        let target=f.files.get('B.md');f.app.metadataCache.getFirstLinkpathDest=literal=>literal==='Alias'?target:f.files.get(literal)??f.files.get(literal+'.md')??null;
        await f.acquire();ok(await f.acquisition.reconcile(),'Initial source authority');
        const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
        f.acquisition.close();f.work.reset();f.reads.length=0;f.parses.length=0;
        f.repository.visitFamily=/** Count actual family authentication while forwarding the original promise. */ function(view,family,...args){if(family==='resolution')resolutionVisits++;return visitFamily.call(this,view,family,...args);};
        restarted=new M.ObsidianSourceAcquisition(f.app,f.cache,async text=>{f.parses.push(text);return M.parseBodyMetadata(text)});
        restarted.start();f.app.metadataCache.trigger('resolved');ok(!restarted.hasSemanticDependencies(),'Uncertain startup event closes readiness');
        restarted.enableInventory();await wait(()=>restarted.hasSemanticDependencies()&&!restarted.inventory);
        equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads,'Identical current resolutions retain exact prior heads');
        equal(f.work.writes,[],'No source restamping for resolver close');equal(f.reads,[],'No Markdown reads');equal(f.parses,[],'No parsing');
        equal(restarted.getCounters().resolutionRefreshes,0,'No resolution persistence for equal output');
        equal(resolutionVisits,f.files.size,'Each unchanged resolution family is authenticated once, without an earlier duplicate validation');
        const transaction=f.repository.transaction,modes=[];f.repository.transaction=function(db,stores,mode,...args){modes.push({stores,mode});return transaction.call(this,db,stores,mode,...args)};
        let inspected;try{inspected=await f.repository.inspect('A.md',[])}finally{f.repository.transaction=transaction}
        equal(modes,[{stores:['sourceHeads'],mode:'readonly'}],'Head-only inspection never writes cleanup leases');
        const leasesBefore=await value(db.transaction('meta').objectStore('meta').getAll());
        ok(inspected.saved,'Head-only inspection ready');ok(!leasesBefore.some(row=>row.key?.startsWith('source-lease:')),'Reader leases released');
        target=f.files.get('C.md');f.work.reset();f.app.metadataCache.trigger('resolved');
        ok(!restarted.hasSemanticDependencies(),'Later unknown binding change fences authority');await wait(()=>restarted.hasSemanticDependencies()&&!restarted.inventory);
        const after=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
        ok(after.find(h=>h.sourceId==='A.md').sourceRevision!==heads.find(h=>h.sourceId==='A.md').sourceRevision,'Changed resolver source persisted');
        for(const id of ['B.md','C.md'])equal(after.find(h=>h.sourceId===id),heads.find(h=>h.sourceId===id),'Unrelated head stays exact');
        const facts=[];equal(await f.repository.visit('A.md','resolution',rows=>{facts.push(...rows);return true}), 'ready','Changed resolution readable');
        equal(facts.filter(r=>r.kind==='reference-resolution').map(r=>r.target?.entity.id),['C.md'],'Canonical new target');
        equal(f.work.writes,['replace:A.md'],'Only changed resolution replaced');equal(f.reads,[],'Cached binding change reads no Markdown');equal(f.parses,[],'Cached binding change parses nothing');
        return true;
      }finally{f.repository.visitFamily=visitFamily;restarted?.close();f.close()}
    })()`), true);
  } finally { await browser.cleanup(); }
});

test("resolution equality is bounded, chunk independent, and fenced against cancellation, replacement and corruption", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('si5-resolution-equality');
      try{
        f.add('A.md','Friends:: '+Array.from({length:600},(_,i)=>'[[Ghost'+i+']]').join(' '));await f.acquire();
        const inspection=await f.repository.inspect('A.md'),rows=[];
        equal(await f.repository.visit('A.md','resolution',records=>{rows.push(...records);return true}),'ready','Dense family seeded');
        ok(inspection.head.families.resolution.chunks>1,'Multiple physical chunks');
        const produce=async emit=>{for(const row of rows){if(!await emit(null)||!await emit(row))return false}return true};
        const same=await f.repository.matchesFamily('A.md','resolution',inspection,produce,()=>true);equal(same.outcome,'ready','Current equality authenticated');equal(same.value,true,'Null steps/storage chunk boundaries ignored');
        let current=true;const cancelled=await f.repository.matchesFamily('A.md','resolution',inspection,async emit=>{current=false;return emit(rows[0])},()=>current);
        equal(cancelled.outcome,'cancelled','Cancelled comparison cannot publish');equal(cancelled.reason,'cancelled','Cancellation retained');
        const different=await f.repository.matchesFamily('A.md','resolution',inspection,async emit=>{for(const [i,row] of rows.entries())if(!await emit(i===rows.length-1?{...row,hostOccurrenceCount:1}:row))return false;return true},()=>true);
        equal(different.outcome,'ready','Different valid family measured');equal(different.value,false,'Late change cannot equal a prefix');
        const replaced=await f.repository.matchesFamily('A.md','resolution',inspection,async emit=>{const file=f.files.get('A.md');file.stat.mtime++;ok((await f.acquisition.acquire(file,M.parseBodyMetadata('Other:: [[NewGhost]]'))).saved,'Concurrent replacement');return produce(emit)},()=>true);
        ok(replaced.outcome!=='ready','Replacement cannot authenticate old family');equal(replaced.reason,'superseded','Exact selected-head fence');
        const selected=await f.repository.inspect('A.md'),db=await f.cache.open();
        await edit(db,['sourcePostings'],tx=>tx.objectStore('sourcePostings').delete(['A.md',selected.head.families.resolution.revision,'resolution',0]));
        const damaged=await f.repository.matchesFamily('A.md','resolution',selected,produce,()=>true);
        ok(damaged.outcome!=='ready','Missing posting cannot authenticate equality');equal(damaged.reason,'missing-posting','Corruption cause preserved');
        equal(await value(db.transaction('meta').objectStore('meta').getAll()).then(all=>all.filter(row=>row.key?.startsWith('source-lease:'))),[],'All equality leases released');
        equal(f.repository.decodeBytes,0,'All transient digest reservations released');return true;
      }finally{f.close()}
    })()`), true);
  } finally { await browser.cleanup(); }
});

test("decoded body validation is reused only while the exact selected head is unchanged", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('si5-body-selection');
      try{
        const file=f.add('A.md','Friends:: [[Ghost]]');await f.acquire();
        const body=await f.acquisition.readBody(file),before=await f.repository.inspect('A.md');ok(body,'Durable body decoded');
        const inspect=f.repository.inspect,families=[];f.repository.inspect=function(id,selected,...args){families.push(selected);return inspect.call(this,id,selected,...args)};
        try{
          ok((await f.acquisition.acquire(file,body)).saved,'Same head ready');equal(families,[['metadata','resolution']],'No duplicate body-family validation');
          const replaced=await f.repository.replace({sourceId:'A.md',physical:before.head.physical,observation:before.head.observation,
            expected:before.expected,families:before.head.families});equal(replaced.outcome,'activated','Another selected revision');
          families.length=0;ok((await f.acquisition.acquire(file,body)).saved,'New head independently validated');
          equal(families,[['metadata','resolution'],M.SOURCE_FAMILIES],'Sequence change requires full validation');
          return true;
        }finally{f.repository.inspect=inspect}
      }finally{f.close()}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** Deferred equality must still authenticate payloads and reject changed source/head lifetimes. */
for(const mode of ['corrupt','foreground-proof','replacement','cancelled','same-stat']){
  test(`resolver comparison retains source integrity and finality: ${mode}`,async()=>{
    const browser=await chromiumHarness(bundle);
    try{
      assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
      assert.equal(await browser.evaluate(`(/** Exercise actual acquisition and selected-family validation. */ async()=>{
        const M=sourceModules,f=await fixture('resolver-proof-${mode}'),mode=${JSON.stringify(mode)};let owner,peer,current=true,injected=false;
        const inspect=f.repository.inspect,selections=[];
        try{
          const file=f.add('A.md','Friends:: [[B]]');f.add('B.md','');await f.acquire();ok(await f.acquisition.reconcile(),'Seed genuine source authority');
          const before=await f.repository.inspect(file.path),db=await f.cache.open();f.acquisition.close();
          owner=new M.ObsidianSourceAcquisition(f.app,f.cache,async text=>{f.parses.push(text);return M.parseBodyMetadata(text)});
          owner.start();f.app.metadataCache.trigger('resolved');
          const body=await owner.readBody(file);ok(body,'Selected body families authenticated');
          /** Damage the selected resolution posting without changing body families. */
          const corrupt=async()=>edit(db,['sourcePostings'],tx=>tx.objectStore('sourcePostings').delete([file.path,before.head.families.resolution.revision,'resolution',0]));
          let externalHead;
          if(mode==='corrupt')await corrupt();
          if(mode==='replacement'){
            peer=new M.KplexIndexedDbCache('resolver-proof-'+mode);ok(await peer.open(),'Independent connection');
            equal((await peer.sources.replace({sourceId:file.path,physical:before.head.physical,observation:before.head.observation,expected:before.expected,families:before.head.families})).outcome,'activated','Concurrent selected-head replacement');
            externalHead=(await peer.sources.inspect(file.path,[])).head;
          }
          f.repository.inspect=/** Preserve the original inspection and inject only at its return boundary. */ async function(id,families,...args){
            selections.push([...families]);const selected=await inspect.call(this,id,families,...args);
            if(id===file.path&&families.includes('metadata')&&!injected){
              if(mode==='cancelled'){injected=true;current=false;}
              else if(mode==='same-stat'){injected=true;f.app.vault.trigger('modify',file);}
              else if(mode==='foreground-proof'&&families.length===1){
                injected=true;
                const foreground=await owner.readBody(file);ok(foreground,'Genuine concurrent foreground body selection');
                ok((await owner.acquire(file,foreground)).saved,'Actual foreground equality proves this host observation');
                await corrupt();
              }
            }
            return selected;
          };
          const acquired=await owner.acquire(file,body,()=>current);f.repository.inspect=inspect;
          if(mode==='cancelled'||mode==='same-stat'){
            equal(acquired.current,false,'Retired source cannot publish from the selected body');
            if(mode==='same-stat')ok(owner.needsBodyRead(file),'Equal-stat source event retains real reacquisition');
            else equal((await f.repository.inspect(file.path,[])).sequence,before.sequence,'Cancellation preserves old head');
          }else{
            ok(acquired.current&&acquired.saved,'Current source converges through real validation/repair');
            const after=await f.repository.inspect(file.path),facts=[];
            equal(after.reason,'ready','Every final family validates');
            equal(await f.repository.visit(file.path,'resolution',rows=>{facts.push(...rows);return true}),'ready','Resolution postings authenticated');
            equal(facts.filter(row=>row.kind==='reference-resolution').map(row=>row.target?.entity.id),['B.md'],'Canonical binding retained');
            if(mode==='corrupt'||mode==='foreground-proof'&&injected)ok(after.sequence>before.sequence,'Missing posting repaired rather than falsely accepted');
            if(mode==='replacement'){
              ok(selections.some(families=>JSON.stringify(families)===JSON.stringify(M.SOURCE_FAMILIES)),'Changed selection requires all-family validation');
              equal(after.head,externalHead,'Concurrent selected head cannot be overwritten by stale body proof');
            }
            equal(f.repository.decodeBytes,0,'Transient decode budget released');
          }
          equal(f.reads.length,0,'Cached proof never reads Markdown');equal(f.parses.length,0,'Cached proof never reparses');
          return true;
        }finally{f.repository.inspect=inspect;owner?.close();peer?.close();f.close();}
      })()`),true);
    }finally{await browser.cleanup();}
  });
}

test("restart after ontology changes reuses the old graph only as a source-backed baseline", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('si5-policy-restart');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()};
      const currentNeighborhoodView=${currentNeighborhoodView.toString()},centerGateSettings=${centerGateSettings.toString()};
      const wait=async(fn)=>{const at=Date.now();while(Date.now()-at<10000){if(await fn())return;await new Promise(r=>setTimeout(r,20))}throw Error('Restart did not converge')};
      let initial,index,oracle,release;
      try{
        f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.app.vault.getName=()=> 'si5-policy-restart';f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        await f.acquire();ok(await f.acquisition.reconcile(),'Initial neutral inventory');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const presentation={noteTypeField:'Type',primaryTagField:'Style'},view=centerGateSettings({showFolderNodes:false});
        initial=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md'],semantic,presentation,true),semantic,view);
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),vaultSignature:M.computeVaultSignature(f.app),
          settingsSignature:M.computeIndexSettingsSignature(initial.plugin.settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),
          [...initial.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e))),'Complete optional acceleration');
        const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
        initial.destroy();initial=null;f.acquisition.close();
        const changed={...semantic,hierarchy:{...semantic.hierarchy,leftFriends:[],rightFriends:['Friends']}};
        index=new M.GraphIndex({app:f.app,settings:{indexingMode:'eager',...changed,...view,lastActivePath:'A.md',pinnedNodes:[]},getIndexSourceRevision:()=>0},f.app);
        index.scheduleOrphanCleanup=()=>{};
        release=index.acquireSemanticDemand('A.md');
        const restore=await index.restorePersistedSnapshot(['A.md']);ok(restore.restored,'Changed policy does not discard physical acceleration '+JSON.stringify({restore,diagnostics:index.getIndexDiagnostics(),source:index.getSourceRepositoryDiagnostics(),catalog:await index.indexedDb.readSnapshotCatalog(),comparison:M.compareIndexSettingsSignature?.((await index.indexedDb.readSnapshotCatalog()).active?.settingsSignature,index.plugin.settings)}));
        equal((await index.waitForSnapshotHydration()).restored,true,'Complete optional baseline');
        await wait(()=>index.sourceAcquisition.hasSemanticDependencies());await index.refreshSemanticSettings();
        equal(index.hasPendingSemanticPreparation(),false,'Current requested publication ready');
        ok(index.get('A.md').neighbours.get('B.md')?.isRightFriend,'Challenger from saved new policy');
        ok(index.sourceBackedSemantics,'Old policy never promoted as current semantic authority');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No startup full graph build');
        equal(index.getSourceAcquisitionCounters().vaultReads,0,'No valid-fact Markdown reads');equal(index.getSourceAcquisitionCounters().parses,0,'No reparsing');
        equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads,'No source restamping');
        oracle=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md'],changed,presentation,true),changed,view);
        equal(currentNeighborhoodView(index,'A.md'),currentNeighborhoodView(oracle,'A.md'),'Canonical new-policy provenance/gates/siblings');
        index.scheduleSnapshotPersist();equal(index.snapshotPersistTimer,null,'Borrowed baseline never written as complete new-policy graph');
        return true;
      }finally{release?.();oracle?.destroy();initial?.destroy();index?.destroy();f.close()}
    })()`), true);
  } finally { await browser.cleanup(); }
});

test("late Eager bootstrap cannot certify an old-policy snapshot over a current requested scope", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('si5-policy-bootstrap-race');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()};
      const currentNeighborhoodView=${currentNeighborhoodView.toString()},centerGateSettings=${centerGateSettings.toString()};
      const wait=async(fn)=>{const at=Date.now();while(Date.now()-at<10000){if(await fn())return;await new Promise(r=>setTimeout(r,20))}throw Error('Restart did not converge')};
      let initial,index,oracle,release,unblock;
      try{
        f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.app.vault.getName=()=> 'si5-policy-bootstrap-race';f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        await f.acquire();ok(await f.acquisition.reconcile(),'Initial neutral inventory');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const presentation={noteTypeField:'Type',primaryTagField:'Style'},view=centerGateSettings({showFolderNodes:false});
        initial=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md'],semantic,presentation,true),semantic,view);
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),vaultSignature:M.computeVaultSignature(f.app),
          settingsSignature:M.computeIndexSettingsSignature(initial.plugin.settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),
          [...initial.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e))),'Complete optional acceleration');
        const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
        initial.destroy();initial=null;f.acquisition.close();
        const changed={...semantic,hierarchy:{...semantic.hierarchy,leftFriends:[],rightFriends:['Friends']}};
        index=new M.GraphIndex({app:f.app,settings:{indexingMode:'eager',...changed,...view,lastActivePath:'A.md',pinnedNodes:[]},getIndexSourceRevision:()=>0},f.app);
        index.scheduleOrphanCleanup=()=>{};
        // Admit the P2 fallback only after the old-policy candidate established source strategy.
        // The P1 targeted preview still owns its lease, so the fallback finishes on that release
        // before the lower P4 source inventory tail may continue.
        const preview=index.publishSnapshotPreview.bind(index);let baseline;
        index.publishSnapshotPreview=async(...args)=>{
          ok(index.sourceBackedSemantics,'Changed-policy candidate already selected source strategy');
          ok(!index.sourceAcquisition.hasSemanticDependencies(),'Source closure remains behind targeted preview');
          release=index.acquireSemanticDemand('A.md');
          // Admit the actual public P2 producer explicitly. Demand first prepares a finite P1
          // cover now, so synchronously reading its future baseline task is not an admission.
          baseline=index.initializeOnDemandBaseline();
          ok(baseline===index.onDemandBaselineTask,'Real partial-Eager fallback admitted after classification');return preview(...args);
        };
        let entered;const reached=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r);
        const evidence=index.indexedDb.iterateSnapshotEvidence.bind(index.indexedDb);
        index.indexedDb.iterateSnapshotEvidence=async(...args)=>{entered();await hold;return evidence(...args);};
        const restore=await index.restorePersistedSnapshot(['A.md']);ok(restore.restored,'Changed policy does not discard physical acceleration '+JSON.stringify({restore,diagnostics:index.getIndexDiagnostics(),source:index.getSourceRepositoryDiagnostics(),catalog:await index.indexedDb.readSnapshotCatalog(),comparison:M.compareIndexSettingsSignature?.((await index.indexedDb.readSnapshotCatalog()).active?.settingsSignature,index.plugin.settings)}));
        await baseline;await reached;
        ok(index.get('A.md').neighbours.get('B.md')?.isRightFriend,'Current requested challenger visible before old full evidence returns');
        ok(index.semanticScopes.has('A.md'),'Current requested scope is retained during full candidate hydration');
        unblock();equal((await index.waitForSnapshotHydration()).restored,true,'Complete optional baseline');
        await wait(()=>index.sourceAcquisition.hasSemanticDependencies());await index.refreshSemanticSettings();
        equal(index.hasPendingSemanticPreparation(),false,'Current requested publication ready');
        ok(index.get('A.md').neighbours.get('B.md')?.isRightFriend,'Challenger from saved new policy');
        ok(index.sourceBackedSemantics,'Old policy never promoted as current semantic authority');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No startup full graph build');
        equal(index.getSourceAcquisitionCounters().vaultReads,0,'No valid-fact Markdown reads');equal(index.getSourceAcquisitionCounters().parses,0,'No reparsing');
        equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads,'No source restamping');
        oracle=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md'],changed,presentation,true),changed,view);
        equal(currentNeighborhoodView(index,'A.md'),currentNeighborhoodView(oracle,'A.md'),'Canonical new-policy provenance/gates/siblings');
        index.scheduleSnapshotPersist();equal(index.snapshotPersistTimer,null,'Borrowed baseline never written as complete new-policy graph');
        return true;
      }finally{unblock?.();release?.();oracle?.destroy();initial?.destroy();index?.destroy();f.close()}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** A cancelled foreground owner leaves reusable parser input, never durable source authority. */
for (const [damage, cancelledForeground] of [
  ["missing", false], ["metadata", false], ["chunks", false], ["offline-edit", false], ["offline-edit", true], ["offline-edit", "during-parser"],
]) {
  test(`source-backed startup recovers ${damage} graph acceleration without reacquiring valid owners${cancelledForeground === "during-parser" ? " during foreground parsing" : cancelledForeground ? " after cancelled foreground parsing" : ""}`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(`(async()=>{
        const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,damage=${JSON.stringify(damage)},cancelledForeground=${JSON.stringify(cancelledForeground)},name='si5-graph-'+damage,f=await fixture(name);
        const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()};
        const currentNeighborhoodView=${currentNeighborhoodView.toString()},centerGateSettings=${centerGateSettings.toString()};
        let initial,index,oracle,release;
        try {
          f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');
          f.add('C.md','Friends:: [[RemoteGhost]]\\nType:: RemoteType\\nDormant:: [[DormantGhost]]\\n[Remote URL](https://example.com/remote)',{aliases:['RemoteAlias']});
          f.metadata.get('C.md').hostTags=['#remote/nested'];f.metadata.get('C.md').tags=[{tag:'#remote/nested'}];f.app.vault.getName=()=>name;
          f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
          await f.acquire();ok(await f.acquisition.reconcile(),'Initial facts complete');
          const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
            inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
          const presentation={noteTypeField:'Type',primaryTagField:'Style'},view=centerGateSettings({showFolderNodes:false});
          initial=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md','C.md'],semantic,presentation,true),semantic,view);
          if(damage==='chunks')ok(await f.cache.writeSnapshot({createdAt:Date.now(),vaultSignature:M.computeVaultSignature(f.app),
            settingsSignature:M.computeIndexSettingsSignature(initial.plugin.settings),discoveredFields:[]},
            [...initial.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),
            [...initial.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e))),'Acceleration saved');
          const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
          if(damage==='metadata')await edit(db,['meta'],tx=>tx.objectStore('meta').put({key:'active',schema:999,generation:'invalid'}));
          if(damage==='chunks')await edit(db,['snapshotChunks'],tx=>tx.objectStore('snapshotChunks').clear());
          initial.destroy();initial=null;f.acquisition.close();
          if(damage==='offline-edit'){f.files.get('A.md').stat.mtime++;f.texts.set('A.md','Friends:: [[B]]\\nFriends:: [[Ghost]]');}
          const readsBefore=f.reads.length;
          index=new M.GraphIndex({app:f.app,settings:{indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',pinnedNodes:[]},getIndexSourceRevision:()=>0},f.app);
          const originalParse=index.metadataParser.parse.bind(index.metadataParser);let actualParses=0;
          index.metadataParser.parse=(...args)=>{actualParses++;return originalParse(...args)};
          index.scheduleOrphanCleanup=()=>{};
          if(cancelledForeground==='during-parser'){
            ok(await index.initializeOnDemandBaseline(),'Real foreground structural baseline');
            const originalCompare=index.sourceAcquisition.durableHostInventory.bind(index.sourceAcquisition);
            const checkpoint=index.sourceAcquisition.backgroundCheckpoint;
            let resumeComparison,releaseParser,comparisonEntered,parserEntered,checkpointEntered,comparisonReturned=false;
            const comparisonReached=new Promise(resolve=>{comparisonEntered=resolve}),parserReached=new Promise(resolve=>{parserEntered=resolve});
            const comparisonHold=new Promise(resolve=>{resumeComparison=resolve}),parserHold=new Promise(resolve=>{releaseParser=resolve});
            const checkpointReached=new Promise(resolve=>{checkpointEntered=resolve});
            // P4 captures a real durable old metadata family, then P2 owns the actual current body
            // parse. Resume comparison before the optional parser write, preserving native fences.
            index.sourceAcquisition.durableHostInventory=async(...args)=>{const result=await originalCompare(...args);if(args[0]==='A.md'&&!comparisonReturned){comparisonEntered();await comparisonHold;comparisonReturned=true;}return result;};
            index.sourceAcquisition.backgroundCheckpoint=()=>{const pending=checkpoint();if(comparisonReturned)checkpointEntered();return pending;};
            index.metadataParser.parse=async(...args)=>{actualParses++;const body=await originalParse(...args);parserEntered();await parserHold;return body;};
            try{
              const inventory=index.sourceAcquisition.reconcile();await comparisonReached;
              const foreground=index.withForegroundPriority(()=>index.patchMarkdownPaths(['A.md'],{useDurableCache:true}),2);
              await parserReached;resumeComparison();await checkpointReached;releaseParser();
              await foreground;ok(await inventory,'Interleaved actual source inventory closes');
            }finally{
              resumeComparison?.();releaseParser?.();index.sourceAcquisition.durableHostInventory=originalCompare;
              index.sourceAcquisition.backgroundCheckpoint=checkpoint;
              index.metadataParser.parse=(...args)=>{actualParses++;return originalParse(...args)};
            }
          }else if(cancelledForeground){
            ok(await index.initializeOnDemandBaseline(),'Real foreground structural baseline');
            let foregroundCurrent=true;const putBody=index.indexedDb.putBody.bind(index.indexedDb);
            // Cancel the graph owner only after its actual current-version parser write completes.
            // Source inventory has not run, and this optional input grants no source authority.
            index.indexedDb.putBody=async(...args)=>{const saved=await putBody(...args);ok(saved,'Current parser input stored');foregroundCurrent=false;return saved;};
            const patch=await index.patchMarkdownPaths(['A.md'],{useDurableCache:true,isCurrent:()=>foregroundCurrent});
            index.indexedDb.putBody=putBody;
            equal(patch.outcome,'cancelled','Foreground work is superseded before source acquisition/publication');
            equal(patch.count,0,'No graph source committed');equal(actualParses,1,'Real foreground parser ran once');
            equal(f.reads.slice(readsBefore),['A.md'],'Real foreground body read once');
            equal((await index.indexedDb.sources.inspect('A.md')).head,heads.find(h=>h.sourceId==='A.md'),'Retired neutral head remains unchanged');
            ok(await index.indexedDb.getBody('A.md',f.files.get('A.md').stat.mtime),'Current-mtime optional body survives cancellation');
          }
          release=index.acquireSemanticDemand('A.md');
          ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Source progress restores requested startup');
          if(index.hasPendingSnapshotHydration())await index.waitForSnapshotHydration();
          ok(index.hasSourceBackedStartup(),'Distinct source-backed startup, not full graph authority');
          ok(index.hasPhysicalBaseline(),'Physical operations supported');equal(index.isFullSnapshotHydrated(),false,'No fabricated full graph');
          ok(await index.adoptStartupSources(),'Normal source owner closes startup readiness');
          ok(index.search('RemoteGhost',10).some(p=>p.path==='RemoteGhost'),'Body-only virtual target outside requested scope restored');
          ok(index.search('Remote URL',10).some(p=>p.path==='https://example.com/remote'),'Body-only URL label outside scope restored');
          ok(index.search('RemoteAlias',10).some(p=>p.path==='C.md'),'Global alias restored');
          ok(!index.search('DormantGhost',10).some(p=>p.path==='DormantGhost'),'Dormant references cannot materialize search nodes');
          const suggestions=index.suggestionCatalog();ok(suggestions.noteTypes.includes('RemoteType'),'Inline note type suggestion outside scope restored');
          ok(suggestions.tags.includes('#remote/nested'),'Host tag suggestion outside scope restored');
          equal(index.state.evidence.declarationCount,0,'Global vocabulary retains no full evidence');
          for(const page of index.state.pages.values())equal(page.neighbours.size,0,'Only requested scopes own relationships');
          const counters=index.getSourceAcquisitionCounters();
          equal(f.reads.slice(readsBefore),damage==='offline-edit'?['A.md']:[],'Exactly the offline owner is read across foreground/background acquisition');
          equal(actualParses,damage==='offline-edit'?1:0,'Exactly the offline body is parsed across all acquisition lanes');
          ok(counters.vaultReads<=actualParses&&counters.parses<=actualParses,'Source acquisition reuses an earlier versioned body without duplicate work');
          equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No full graph/source rebuild');
          const after=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
          if(damage!=='offline-edit')equal(after,heads,'Valid neutral heads preserved exactly');
          else equal(after.find(h=>h.sourceId==='B.md'),heads.find(h=>h.sourceId==='B.md'),'Unchanged owner preserved');
          oracle=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md','C.md'],semantic,presentation,true),semantic,view);
          equal(currentNeighborhoodView(index,'A.md'),currentNeighborhoodView(oracle,'A.md'),'Canonical requested view, provenance and gates');
          index.scheduleSnapshotPersist();equal(index.snapshotPersistTimer,null,'Partial scopes cannot overwrite full graph pointer');
          return true;
        } finally {release?.();oracle?.destroy();initial?.destroy();index?.destroy();f.close()}
      })()`), true);
    } finally { await browser.cleanup(); }
  });
}

/** Ambiguous parser-cache versions still require native input before authenticating a new head. */
for (const drift of ["same-mtime size", "same-mtime ctime", "different-mtime ctime", "observed different-mtime edit"]) {
  test(`restart body reuse refuses ${drift} parser-cache collisions`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(`(async()=>{
        const M=sourceModules,drift=${JSON.stringify(drift)},f=await fixture('restart-body-collision-'+drift);
        let acquisition;
        try{
          const file=f.add('A.md','Status:: Original');await f.acquire();
          const before=(await f.repository.inspect(file.path)).head;f.acquisition.close();
          acquisition=new M.ObsidianSourceAcquisition(f.app,f.cache,async text=>{f.parses.push(text);return M.parseBodyMetadata(text);});
          acquisition.start();
          if(drift.startsWith('different-mtime')||drift.startsWith('observed'))file.stat.mtime++;
          if(drift.includes('size'))file.stat.size++;
          if(drift.includes('ctime'))file.stat.ctime++;
          f.texts.set(file.path,'Status:: Changed');
          // A path/mtime collision cannot certify an incarnation or an observed edit, even when
          // the optional parser record has the current grammar and matching modification time.
          ok(await f.cache.putBody(file.path,file.stat.mtime,M.parseBodyMetadata('Status:: Original')),'Colliding old parser input stored');
          if(drift.startsWith('observed'))f.app.vault.trigger('modify',file);
          ok(await acquisition.reconcile(),'Actual canonical source reconciliation closes');
          equal(f.reads,[file.path],'Ambiguous cached body cannot suppress the actual changed read');
          equal(f.parses.length,1,'Actual changed native body parsed once');
          equal(acquisition.getCounters().legacyBodies,0,'Colliding optional body never borrowed');
          const after=await f.repository.inspect(file.path);ok(after.saved,'Replacement source is durable');
          ok(after.head.sourceRevision!==before.sourceRevision,'New canonical source revision authenticated');
          const values=[];equal(await f.repository.visit(file.path,'values',records=>{values.push(...records);return true;}),'ready','Replacement family decoded');
          ok(values.some(record=>record.kind==='inline-payload'&&record.text==='Changed'),'Actual changed payload retained');
          return true;
        }finally{acquisition?.close();f.close();}
      })()`), true);
    } finally { await browser.cleanup(); }
  });
}

test("unavailable storage does not fabricate source-backed readiness", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('si5-unavailable');f.app.vault.getName=()=> 'si5-unavailable';
      const view=${centerGateSettings.toString()}({showFolderNodes:false});
      const index=new M.GraphIndex({app:f.app,settings:{indexingMode:'eager',hierarchy:{hidden:[],parents:[],children:[],leftFriends:[],rightFriends:[],previous:[],next:[]},tagStyleList:[],inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,maxLabelLength:30,...view,lastActivePath:'A.md',pinnedNodes:[]},getIndexSourceRevision:()=>0},f.app);
      try {
        index.indexedDb.open=async()=>null;
        const restored=await index.restorePersistedSnapshot(['A.md']);equal(restored.restored,false,'No source/graph fabricated');
        equal(index.hasSourceBackedStartup(),false,'No startup authority');equal(index.isFullSnapshotHydrated(),false,'No complete graph');
        ok(index.getIndexDiagnostics().some(row=>row.reason==='storage-unavailable'),'Storage failure explicit');
        return true;
      } finally {index.destroy();f.close()}
    })()`), true);
  } finally { await browser.cleanup(); }
});

test("a damaged requested source schedules one local repair and automatic ready retry", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('si5-requested-repair');
      const policy={revision:'si5',settings:{indexingMode:'eager',hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
        inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30},isCurrent:()=>true};
      const gates={revision:'si5',settings:{excludeFilepaths:[],showVirtualNodes:true,showAttachments:true,showFolderNodes:false,showTagNodes:true,showPageNodes:true,showURLNodes:true,showInferredNodes:true},isCurrent:()=>true};
      const presentation={noteTypeField:'Type',primaryTagField:'Style'},request={kind:'neighborhood',center:ref('A.md')};
      try{
        f.add('A.md','Friends:: [[B]]');f.add('B.md','');await f.acquire();ok(await f.acquisition.reconcile(),'Inventory ready');f.acquisition.enableInventory();
        const db=await f.cache.open(),a=(await f.repository.inspect('A.md')).head,b=(await f.repository.inspect('B.md')).head;
        ok(a.families.values.chunks>0,'Values chunk exists');
        await edit(db,['sourceChunks'],tx=>tx.objectStore('sourceChunks').delete(['A.md',a.families.values.revision,'values',0]));
        f.reads.length=0;f.parses.length=0;f.work.reset();
        const failed=await f.acquisition.prepareRequestedNeighborhood(request,policy,presentation,gates,runtime());
        ok(failed.outcome!=='ready','No prefix from damaged source');equal(failed.sourceId,'A.md','Exact repair owner');
        equal(f.acquisition.hasSemanticDependencies(),false,'Damage closes semantic writes');
        f.acquisition.requestReplayRepair(failed);equal(f.acquisition.pendingKnownFiles.size,1,'Duplicate failure coalesces');
        const at=Date.now();while(Date.now()-at<10000&&!f.acquisition.hasSemanticDependencies())await new Promise(r=>setTimeout(r,20));
        ok(f.acquisition.hasSemanticDependencies(),'Normal scheduler repairs without manual reconcile');
        const ready=await f.acquisition.prepareRequestedNeighborhood(request,policy,presentation,gates,runtime());equal(ready.outcome,'ready','Current facts replay after repair');
        equal((await f.repository.inspect('B.md')).head,b,'Unrelated durable head unchanged');
        equal(f.work.markdownEnumerations,0,'No whole inventory');equal(f.work.headPages,0,'No head paging');
        equal(f.work.writes,['replace:A.md'],'Exactly one source replacement');equal(f.reads,['A.md'],'Only the damaged source needs its body');
        const repaired=(await f.repository.inspect('A.md')).head;
        await edit(db,['sourceChunks'],tx=>tx.objectStore('sourceChunks').delete(['A.md',repaired.families.values.revision,'values',0]));
        await f.acquisition.prepareRequestedNeighborhood(request,policy,presentation,gates,runtime());
        const again=Date.now();while(Date.now()-again<10000&&!f.acquisition.hasSemanticDependencies())await new Promise(r=>setTimeout(r,20));
        ok(f.acquisition.hasSemanticDependencies(),'Independent second damage repairs at the same physical revision');
        equal((await f.acquisition.prepareRequestedNeighborhood(request,policy,presentation,gates,runtime())).outcome,'ready','Second repaired source replays');
        equal(f.work.writes,['replace:A.md','replace:A.md'],'One replacement per separate damage');

        return true;
      }finally{f.close()}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** Cache-loss vocabulary must retain a shared URL when only one referring note drops it. */
test("source-backed node vocabulary preserves shared URL lifetime through ordinary edits", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('si5-node-shared-lifetime');
      const centerGateSettings=${centerGateSettings.toString()};let index,release;
      try {
        f.app.vault.getName=()=> 'si5-node-shared-lifetime';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        const url='https://example.com/shared';
        f.add('A.md','');f.add('C.md','[First label]('+url+')');f.add('D.md','[Second label]('+url+')');
        await f.acquire();ok(await f.acquisition.reconcile(),'Durable source inventory');f.acquisition.close();
        const settings={indexingMode:'eager',...centerGateSettings({showFolderNodes:false}),hierarchy:{hidden:[],parents:[],children:[],leftFriends:[],rightFriends:[],previous:[],next:[]},
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30,lastActivePath:'A.md'};
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);
        index.scheduleOrphanCleanup=()=>{};release=index.acquireSemanticDemand('A.md');
        ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Source-backed restore');
        if(index.hasPendingSnapshotHydration())ok((await index.waitForSnapshotHydration()).restored,'Vocabulary hydration completes');
        ok(await index.adoptStartupSources(),'Global vocabulary complete');
        const patch=async paths=>{
          const result=await index.withForegroundPriority(()=>index.patchMarkdownPaths(paths),2);
          if(result.outcome!=='cancelled')return result;
          equal(result.count,0,'Pending global negative proof cannot partially commit a file');
          equal(result.pendingPaths,paths,'Exact uncommitted source retains its normal coordinator retry');
          ok(index.get(url),'Pending synthetic lifetime proof retains the coherent shared URL');
          ok(index.search('shared',10).some(page=>page.path===url),'Pending synthetic removal retains coherent global search');
          // The coordinator keeps cancelled paths. Let the actual source owner close its indexes
          // outside foreground priority, then perform the same finite retry without a full rebuild.
          ok(await index.flushSourceRepository(),'Actual source maintenance closes pending synthetic negative proof');
          return index.withForegroundPriority(()=>index.patchMarkdownPaths(paths),2);
        };
        const C=f.files.get('C.md');
        f.texts.set('C.md','[First label]('+url+')\\nType:: Changed');C.stat.mtime++;
        f.app.vault.trigger('modify',C);
        equal((await patch(['C.md'])).outcome,'patched','First ordinary patch');
        f.texts.set('C.md','Type:: Changed');C.stat.mtime++;
        f.app.vault.trigger('modify',C);
        equal((await patch(['C.md'])).outcome,'patched','Second ordinary patch');
        ok(index.search('shared',10).some(p=>p.path===url),'Unchanged D still materializes shared URL');
        equal(index.get(url).name,'Second label','URL label moves to the remaining first meaningful owner');
        const D=f.files.get('D.md');f.texts.set('D.md','');D.stat.mtime++;f.app.vault.trigger('modify',D);
        equal((await patch(['D.md'])).outcome,'patched','First edit on an evidence-free owner');
        ok(!index.search('shared',10).some(p=>p.path===url),'Last owner removal prunes URL on its first edit');
        ok(!index.search('https://example.com',10).some(p=>p.path==='https://example.com'),'Unused URL origin pruned');
        equal(index.sourceAcquisition.nodeImpacts.size,0,'Committed edit backlog released');
        return true;
      }finally{release?.();index?.destroy();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** Deleted owners retire source incidence before tombstoning, then close global vocabulary locally. */
test("source-backed vocabulary repairs deleted owners without a graph or vocabulary rebuild", async () => {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('si5-node-deletion');
      const centerGateSettings=${centerGateSettings.toString()};let index,release;
      const wait=async predicate=>{const at=Date.now();while(Date.now()-at<10000){if(predicate())return;await new Promise(r=>setTimeout(r,20))}throw Error('Node impact repair did not close')};
      try {
        f.app.vault.getName=()=> 'si5-node-deletion';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        f.add('A.md','');f.add('C.md','Friends:: [[Ghost]]\\n[Deleted URL](https://example.com/deleted)');
        await f.acquire();ok(await f.acquisition.reconcile(),'Initial facts');f.acquisition.close();
        const settings={indexingMode:'eager',...centerGateSettings({showFolderNodes:false}),hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30,lastActivePath:'A.md'};
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};release=index.acquireSemanticDemand('A.md');
        ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Source-backed restore');ok(index.hasPendingSearchVocabulary(),'Physical baseline is not global vocabulary');
        if(index.hasPendingSnapshotHydration())ok((await index.waitForSnapshotHydration()).restored,'Vocabulary hydration completes');
        ok(await index.adoptStartupSources(),'Global vocabulary');ok(!index.hasPendingSearchVocabulary(),'Vocabulary ready');
        equal(index.removeVirtualPageIfUnreferenced('Ghost'),false,'Empty optional evidence is not global absence proof');
        equal(await index.removeVirtualPageIfUnreferencedFromSources('Ghost'),false,'Current source still materializes ghost');
        const C=f.files.get('C.md');f.files.delete('C.md');f.texts.delete('C.md');f.metadata.delete('C.md');
        f.app.vault.trigger('delete',C);index.dematerializeFile('C.md');ok(await index.flushSourceRepository(),'Tombstone and dependencies close');
        await wait(()=>!index.hasPendingSearchVocabulary());
        ok(!index.search('Ghost',10).some(p=>p.path==='Ghost'),'Retired virtual target pruned');
        ok(!index.search('Deleted URL',10).some(p=>p.path==='https://example.com/deleted'),'Retired body URL pruned');
        equal(index.getSourceAcquisitionCounters().vaultReads,0,'No body IO for retirement');equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No global graph rebuild');
        return true;
      }finally{release?.();index?.destroy();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** Display-only controls remain usable while damaged graph acceleration recovers from sources. */
for (const stage of ["replay", "presentation"]) test(`embedded-center toggle during ${stage} retains source-backed startup`, async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('startup-display-${stage}');
      const hostOracle=${hostOracle.toString()},collect=${collect.toString()},fullCenterIndex=${fullCenterIndex.toString()};
      const centerGateSettings=${centerGateSettings.toString()};let initial,index,release,unblock;
      try {
        f.text=f.texts;f.app.vault.getName=()=> 'startup-display-${stage}';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('C.md','[Remote URL](https://example.com/remote)');
        await f.acquire();ok(await f.acquisition.reconcile(),'Durable source inventory');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        const view=centerGateSettings({showFolderNodes:false}),settings={indexingMode:'eager',...semantic,...view,lastActivePath:'A.md',embedCentralNode:false};
        initial=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md','C.md'],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,view);
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),vaultSignature:M.computeVaultSignature(f.app),
          settingsSignature:M.computeIndexSettingsSignature(initial.plugin.settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),
          [...initial.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e))),'Graph acceleration saved');
        const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
        await edit(db,['snapshotChunks'],tx=>tx.objectStore('snapshotChunks').clear());
        initial.destroy();initial=null;f.acquisition.close();
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);
        index.scheduleOrphanCleanup=()=>{};release=index.acquireSemanticDemand('A.md');
        let entered;const started=new Promise(r=>entered=r),blocked=new Promise(r=>unblock=r);
        ${stage === "replay" ? `const replay=index.sourceAcquisition.replayNodeMetadata;
        index.sourceAcquisition.replayNodeMetadata=async function(id,...args){if(id==='C.md'){entered();await blocked}return replay.call(this,id,...args)};` : `const prepare=index.prepareSearchIndex;let blockedOnce=false;
        index.prepareSearchIndex=async function(state,...args){
          if(index.hasSourceBackedStartup()&&state.pages.has('https://example.com/remote')&&!blockedOnce){blockedOnce=true;entered();await blocked}
          return prepare.call(this,state,...args)};`}
        ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Coherent startup preview');
        const hydration=index.waitForSnapshotHydration();await started;
        ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Requested relationships ready before toggle');
        settings.embedCentralNode=true;await index.refreshPresentationSettings();await index.refreshSemanticSettings();
        unblock();ok((await hydration).restored,'Display-only toggle cannot fail source adoption');
        equal(index.getSnapshotHydrationDiagnostics().phase,'complete','Hydration completes');
        ok(index.hasSourceBackedStartup(),'Retained source-backed authority');ok(!index.hasPendingSearchVocabulary(),'Complete vocabulary');
        ok(index.get('A.md').neighbours.get('B.md')?.isLeftFriend,'Requested relationships retained');
        ok(index.search('Remote URL',10).some(p=>p.path==='https://example.com/remote'),'Global search retained');
        equal(index.withPreparedPresentationSettings(settings).embedCentralNode,true,'Latest display preference');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No full rebuild');
        equal(index.getSourceAcquisitionCounters().vaultReads,0,'No body reads');equal(index.getSourceAcquisitionCounters().parses,0,'No reparsing');
        equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads,'Durable sources untouched');
        return true;
      }finally{unblock?.();release?.();initial?.destroy();index?.destroy();f.close()}
    })()`), true);
  } finally { await browser.cleanup(); }
});

/** A policy supersession after replay has begun must retain the previously complete vocabulary. */
for (const cancellation of ["policy", "restore"]) test(`late ${cancellation} cancellation cannot publish a partially replayed global vocabulary`, async()=>{
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(`(async()=>{
      const M=sourceModules,f=await fixture('si5-node-cancellation');const centerGateSettings=${centerGateSettings.toString()};let index,release,unblock,originalCatalog;
      try {
        f.app.vault.getName=()=> 'si5-node-cancellation';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        f.add('A.md','');f.add('C.md','[URL](https://example.com/late)');await f.acquire();ok(await f.acquisition.reconcile(),'Initial facts');f.acquisition.close();
        const settings={indexingMode:'eager',...centerGateSettings({showFolderNodes:false}),hierarchy:{hidden:[],parents:[],children:[],leftFriends:[],rightFriends:[],previous:[],next:[]},
          inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30,lastActivePath:'A.md'};
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};release=index.acquireSemanticDemand('A.md');
        let finished;const catalogFinished=new Promise(r=>finished=r);originalCatalog=M.GraphBuilder.prototype.buildSourceNodeCatalog;
        M.GraphBuilder.prototype.buildSourceNodeCatalog=async function(...args){const result=await originalCatalog.apply(this,args);finished(result);return result};
        let entered;const started=new Promise(r=>entered=r),blocked=new Promise(r=>unblock=r),replay=index.sourceAcquisition.replayNodeMetadata;
        index.sourceAcquisition.replayNodeMetadata=async function(id,...args){if(id==='C.md'){entered();await blocked}return replay.call(this,id,...args)};
        ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Source baseline preview');
        const task=index.waitForSnapshotHydration();await started;const state=index.state;
        ${cancellation === 'policy' ? 'index.invalidateSemanticPolicy()' : 'index.cancelSnapshotHydration()'};unblock();equal((await task).restored,false,'Cancelled catalog stays pending');
        equal(await catalogFinished,null,'Cancelled private catalog rejects before binding/publication');
        ok(index.state===state,'No partially compiled global state published');ok(!index.search('late',10).length,'No late URL leak');
        equal(index.sourceAcquisition.repository.readers.size,0,'Selected reader pins released');return true;
      }finally{if(originalCatalog)M.GraphBuilder.prototype.buildSourceNodeCatalog=originalCatalog;unblock?.();release?.();index?.destroy();f.close()}
    })()`),true);
  }finally{await browser.cleanup()}
});

/** A bounded requested-center failure remains incomplete after optional graph hydration, then another center can recover. */
test("warm decode-budget failure settles truthfully and navigation prepares another current center", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(async()=>{
      const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,f=await fixture('ux-budget-outcome');
      const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
      let initial,index,releaseA,releaseB;
      try {
        f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.app.vault.getName=()=> 'ux-budget-outcome';
        f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
        await f.acquire();ok(await f.acquisition.reconcile(),'Durable authority seeded');
        const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
        initial=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md'],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:false}));
        const settings={...initial.plugin.settings,lastActivePath:'A.md',pinnedNodes:[]};
        ok(await f.cache.writeSnapshot({createdAt:Date.now(),vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},
          [...initial.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),[...initial.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e))),'Acceleration seeded');
        initial.destroy();initial=null;f.acquisition.close();
        index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
        const prepare=index.sourceAcquisition.prepareRequestedNeighborhood;
        index.sourceAcquisition.prepareRequestedNeighborhood=async function(request,...args){
          if(request.center.id==='A.md')return {outcome:'pending',reason:'decode-budget'};
          return prepare.call(this,request,...args);
        };
        releaseA=index.acquireSemanticDemand('A.md');await index.restorePersistedSnapshot(['A.md']);
        ok((await index.waitForSnapshotHydration()).restored,'Optional graph cache still usable');
        ok(await index.flushSourceRepository(),'Current source authority closes independently of optional graph cache');await index.refreshSemanticSettings();
        ok(index.hasPendingSemanticPreparation(),'Failed request never claims complete authority');
        equal(index.hasActiveSemanticPreparation(),false,'No nonexistent work continues spinning');
        equal(index.getSemanticPreparationFailure(),'decode-budget','Exact current failure retained');
        equal(index.fullSemanticPolicyRevision,0,'Cached graph is not authority after a source failure');
        const requests=index.getSemanticPreparationDiagnostics().requested;await new Promise(r=>setTimeout(r,100));
        equal(index.getSemanticPreparationDiagnostics().requested,requests,'Unchanged budget outcome does not auto-retry');
        releaseA();releaseA=null;index.plugin.settings.lastActivePath='B.md';releaseB=index.acquireSemanticDemand('B.md');await index.refreshSemanticSettings();
        equal(index.getSemanticPreparationFailure(),null,'Another center cannot inherit the failed center reason');
        ok(!index.hasPendingSemanticPreparation(),'Navigation to a bounded center recovers requested readiness');
        ok(index.semanticScopes.has('B.md'),'Recovered scope published with real source compiler');
        equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'No full fallback build or widened limits');
        equal(index.getSourceAcquisitionCounters().vaultReads,0,'No body rereads');return true;
      } finally {releaseA?.();releaseB?.();initial?.destroy();index?.destroy();f.close();}
    })()`), true);
  } finally {await browser.cleanup();}
});

for (const { failure, oldParser, interruption, storageFailure } of [{ failure: false, oldParser: false }, { failure: true, oldParser: false }, { failure: false, oldParser: true }, { failure: false, oldParser: true, interruption: "primary" }, ...["edit", "delete", "rename", "unload"].map(mutation => ({failure:false,oldParser:true,interruption:"primary-"+mutation})), ...["stage", "activation", "open", "reclaim"].map(storageFailure=>({failure:false,oldParser:true,interruption:"primary-storage",storageFailure})), ...["layout", "title", "title-facade"].map(interruption => ({ failure: false, oldParser: false, interruption }))]) {
  /** A disposable facet marker upgrades URL aliases while retaining the same graph and durable sources. */
  test(`legacy warm URL aliases replay outside the active center${interruption ? ` with deferred ${interruption} change${storageFailure?` (${storageFailure})`:""}` : ""}${oldParser ? " with old parser repair" : ""}${failure ? " retains cached graph on failure" : " and skip replay on the next warm restore"}`, async () => {
    const browser = await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
      assert.equal(await browser.evaluate(`(async()=>{
        const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,failure=${failure},oldParser=${oldParser},interruption=${JSON.stringify(interruption ?? null)},storageFailure=${JSON.stringify(storageFailure ?? null)},f=await fixture('ux-url-alias-upgrade-'+failure);
        const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
        let initial,index,restarted,release,releaseRestart,unblock,restoreStorageFault;const original=M.GraphBuilder.prototype.buildSourceNodeCatalog;
        try {
          f.text=f.texts;f.add('A.md','Friends:: [[B]]'+(interruption==='primary'?'\\n[Current owner alias](https://help.obsidian.md)':''),{Title:'Current A title'});f.add('B.md','');f.add('Remote.md','[Documentation](https://help.obsidian.md) [Same owner second](https://help.obsidian.md)\\n[Same owner third](https://help.obsidian.md)');f.add('SecondRemote.md','[Obsidian help alias](https://help.obsidian.md)');
          f.app.vault.getName=()=> 'ux-url-alias-upgrade-'+failure;
          f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
          await f.acquire();ok(await f.acquisition.reconcile(),'Durable neutral source authority seeded');
          const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
          initial=await fullCenterIndex(M,f,await hostOracle(f,['A.md','B.md','Remote.md','SecondRemote.md'],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:false}));
          const settings={...initial.plugin.settings,lastActivePath:'A.md',pinnedNodes:[]};
          const saved=[...initial.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p));
          const oldUrl=saved.find(p=>p.url==='https://help.obsidian.md');ok(oldUrl,'URL cached outside active center');oldUrl.aliases=[];
          const evidence=[...initial.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e));
          ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:1,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},saved,evidence),'Legacy facet version seeded');
          if(oldParser){
            for(const file of f.files.values()){
              const selected=await f.repository.inspect(file.path);
              const oldRecords=[];await f.repository.visit(file.path,'body-urls',records=>{for(const {aliases,...primary} of records)oldRecords.push(primary);return true;});
              ok((await f.repository.replace({sourceId:file.path,physical:selected.head.physical,observation:selected.head.observation,
                expected:selected.expected,bodyParserVersion:2,families:{...selected.head.families,'body-urls':async emit=>{for(const record of oldRecords)if(!await emit(record))return false;return true;}}})).outcome==='activated','Authentic parser2 primary facts seeded without optional labels');
            }
          }
          if(oldParser){
            const retired=f.add('Retired.md','');ok((await f.acquisition.acquire(retired,M.parseBodyMetadata(''))).saved,'Retirement fixture acquired');
            f.files.delete(retired.path);ok((await f.repository.tombstone(retired.path)).outcome==='activated','Canonical retired marker seeded');
          }
          const db=await f.cache.open(),heads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
          initial.destroy();initial=null;f.acquisition.close();
          if(oldParser){
            await edit(db,['sourceHeads','bodies'],tx=>{
              for(const head of heads) tx.objectStore('sourceHeads').put({...head,bodyParserVersion:2});
              for(const file of f.files.values()) tx.objectStore('bodies').put({path:file.path,mtime:file.stat.mtime,parserVersion:2,body:M.parseBodyMetadata('')});
            });
          }
          let signal;const paused=new Promise(resolve=>signal=resolve),held=new Promise(resolve=>unblock=resolve);
          let replayCount=0;M.GraphBuilder.prototype.buildSourceNodeCatalog=async function(...args){replayCount++;if(interruption&&replayCount===1){signal();await held;}return failure?null:original.apply(this,args)};
          index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
          const startupReads=f.reads.length,parse=index.metadataParser.parse.bind(index.metadataParser);let actualParses=0;
          /** Count both foreground and optional acquisition through the production shared parser. */
          index.metadataParser.parse=async(...args)=>{actualParses++;return parse(...args);};
          if(interruption?.startsWith('primary')){
            const repair=index.sourceAcquisition.prepareUrlAliasVocabulary;
            index.sourceAcquisition.prepareUrlAliasVocabulary=async function(...args){signal();await held;return repair.apply(this,args)};
          }
          // Primary-cache assertions isolate optional alias work after real cache hydration. A demand
          // admitted before that cache exists may legitimately parse/repair its URL-bearing center.
          if(!interruption?.startsWith('primary'))release=index.acquireSemanticDemand('A.md');
          const startup=index.restorePersistedSnapshot(['A.md']);
          if(interruption){
            await paused;const before=index.urlAliasUpgradeToken();
            if(interruption?.startsWith('primary')){
              await startup;ok((await index.waitForSnapshotHydration()).restored,'Primary cache promotes before alias repair');
              ok(index.isFullSnapshotHydrated()&&!index.hasPendingSnapshotHydration(),'Full coherent cache is already available');
              release=index.acquireSemanticDemand('A.md');
              await index.refreshSemanticSettings();ok(!index.hasPendingSemanticPreparation(),'Current requested semantics are ready before aliases');
              ok(index.neighbours(index.get('A.md'),'left').some(n=>n.page.path==='B.md'),'Requested cached relationship available');
              ok(index.state.pages.get('Remote.md').neighbours.has(oldUrl.path),'Global cached URL relationship available before repair');
              equal([...index.state.evidence.declarations()].length,evidence.length,'Primary cached provenance remains available');
              equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll()),heads.map(head=>({...head,bodyParserVersion:2})),'Primary authority does not restamp any old head');
              equal(index.getSourceAcquisitionCounters().vaultReads,0,'No parser repair is needed to expose cached relationships');
              equal(index.getSourceAcquisitionCounters().parses,0,'No optional parser work claimed complete');
              equal(f.reads.length-startupReads,0,'Cached primary exposure reads no foreground or background body');
              equal(actualParses,0,'Cached primary exposure invokes no foreground or background parser');
              ok(index.hasPendingSearchVocabulary(),'Alias vocabulary truthfully remains pending');
              equal(index.getUrlAliasUpgradeProgress(),{phase:'repair',processed:0,total:interruption==='primary'?3:2},'Owned optional progress is distinct from hydration');
              equal((await f.cache.readSnapshotMeta()).urlAliasVersion,1,'No false current alias certificate');
              if(storageFailure){
                const repo=index.indexedDb.sources,storageBefore=await Promise.all(['sourceHeads',M.SOURCE_LOCAL_OWNER_STORE,M.SOURCE_LOCAL_KEY_STORE,M.SOURCE_IMPACT_STORE].map(store=>value(db.transaction(store).objectStore(store).getAll())));
                const primaryBefore=await value(db.transaction('meta').objectStore('meta').getAll());
                const put=IDBObjectStore.prototype.put,add=IDBObjectStore.prototype.add,remove=IDBObjectStore.prototype.delete,write=repo.write;
                if(storageFailure==='stage')IDBObjectStore.prototype.add=function(...args){if(this.name==='sourceChunks')throw new DOMException('Owned quota fixture','QuotaExceededError');return add.apply(this,args)};
                if(storageFailure==='activation')IDBObjectStore.prototype.put=function(...args){if(this.name==='sourceHeads')throw new DOMException('Owned quota fixture','QuotaExceededError');return put.apply(this,args)};
                if(storageFailure==='reclaim')IDBObjectStore.prototype.delete=function(...args){if(this.name===M.SOURCE_LOCAL_DEPENDENCY_STORE)throw new DOMException('Owned reclaim quota fixture','QuotaExceededError');return remove.apply(this,args)};
                if(storageFailure==='open')repo.write=async function(...args){const open=this.storage.open;this.storage.open=async()=>null;try{return await write.apply(this,args)}finally{this.storage.open=open}};
                restoreStorageFault=()=>{IDBObjectStore.prototype.put=put;IDBObjectStore.prototype.add=add;IDBObjectStore.prototype.delete=remove;repo.write=write};
                const task=index.urlAliasUpgradeTask;unblock();await task;
                ok(index.sourceAcquisition.hasSemanticDependencies(),'Optional write failure preserves primary authority');
                ok(!index.hasPendingSemanticPreparation(),'Requested semantic publication remains ready');
                ok(index.neighbours(index.get('A.md'),'left').some(n=>n.page.path==='B.md'),'Current primary relationship survives failed optional storage');
                equal(repo.unsaved.size,0,'Optional storage failure creates no unsaved masks');equal(repo.memory.size,0,'Optional storage failure creates no fallback source');
                equal(index.sourceAcquisition.pendingKnownFiles.size,0,'Optional storage failure queues no generic inventory');
                if(storageFailure!=='reclaim'){
                  equal(await Promise.all(['sourceHeads',M.SOURCE_LOCAL_OWNER_STORE,M.SOURCE_LOCAL_KEY_STORE,M.SOURCE_IMPACT_STORE].map(store=>value(db.transaction(store).objectStore(store).getAll()))),storageBefore,'Every pre-CAS failure preserves exact selected head/owner/counts/journal');
                  const control=rows=>rows.filter(row=>row.key==='source-sequence'||row.key==='source-local-dependency-state'||row.key==='source-dependency-state'||row.key.startsWith('source-dependency-dirty:'));
                  equal(control(await value(db.transaction('meta').objectStore('meta').getAll())),control(primaryBefore),'Pre-CAS failure does not alter authority state or dirty tickets');
                  ok(index.hasPendingSearchVocabulary()&&index.getSearchVocabularyFailure(),'Optional storage failure is explicitly terminal incomplete');
                  equal(index.urlAliasFacetVersion,1,'Failed storage cannot certify complete aliases');
                }else{
                  const owner=await value(db.transaction(M.SOURCE_LOCAL_OWNER_STORE).objectStore(M.SOURCE_LOCAL_OWNER_STORE).get('Remote.md'));
                  equal((await f.repository.inspect('Remote.md')).head.bodyParserVersion,M.SOURCE_BODY_PARSER_VERSION,'Successful CAS records actual current URL grammar');
                  equal(await f.repository.ensureLocalDependencies('Remote.md',owner.order,owner.markdownOrder),'ready','Failed inactive reclaim cannot block selected owner');
                  equal(await f.repository.completeLocalDependencyInventory(),'ready','Primary closed-world counts survive inactive reclaim failure');
                  const lookup=await f.repository.lookupLocalDependencies([M.sourceLocalDependencyKey('node','https://help.obsidian.md')]);equal(lookup.outcome,'ready','Fresh dependency discovery works despite inactive reclaim');
                  equal(await value(db.transaction(M.SOURCE_LOCAL_KEY_STORE).objectStore(M.SOURCE_LOCAL_KEY_STORE).getAll()),storageBefore[2],'Alias CAS preserves proven equivalent count totals');
                  index.destroy();index=null;release=null;
                  restarted=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);restarted.scheduleOrphanCleanup=()=>{};
                  const prepare=restarted.sourceAcquisition.prepareUrlAliasVocabulary;let resume;const hold=new Promise(resolve=>resume=resolve);
                  restarted.sourceAcquisition.prepareUrlAliasVocabulary=async function(...args){await hold;return prepare.apply(this,args)};
                  releaseRestart=restarted.acquireSemanticDemand('Remote.md');await restarted.restorePersistedSnapshot(['Remote.md']);
                  ok((await restarted.waitForSnapshotHydration()).restored,'Reopened graph remains usable despite safe inactive reclaim');
                  ok(await restarted.flushSourceRepository(),'Reopened source authority authenticates independently of warm navigation');await restarted.refreshSemanticSettings();
                  ok(!restarted.hasPendingSemanticPreparation(),'Reopened requested semantics remain ready after reclaim failure');
                  ok(restarted.neighbours(restarted.get('Remote.md'),'child').some(n=>n.page.path===oldUrl.path),'Fresh current URL primary semantics retain their canonical child role');
                  restarted.destroy();resume();
                }
                restoreStorageFault();restoreStorageFault=null;return true;
              }
              if(interruption!=='primary'){
                const owner=f.files.get('Remote.md'),beforeHead=await index.indexedDb.sources.inspect(owner.path);
                if(interruption==='primary-edit'){owner.stat.mtime++;f.texts.set(owner.path,'[Edited](https://help.obsidian.md)');f.app.vault.trigger('modify',owner);}
                if(interruption==='primary-delete'){f.files.delete(owner.path);f.app.vault.trigger('delete',owner);}
                if(interruption==='primary-rename'){f.files.delete(owner.path);const oldPath=owner.path;owner.path='MovedRemote.md';f.files.set(owner.path,owner);f.app.vault.trigger('rename',owner,oldPath);}
                const task=index.urlAliasUpgradeTask,retainedUrl=index.state.pages.get(oldUrl.path);
                if(interruption==='primary-unload'){index.destroy();}else index.sourceAcquisition.pauseInventory();
                unblock();await task;
                equal(index.urlAliasFacetVersion,1,'Superseded alias work cannot claim complete vocabulary');
                equal((await f.cache.readSnapshotMeta()).urlAliasVersion,1,'Superseded work cannot advance persisted facet certificate');
                equal(retainedUrl.aliases,[],'Late source repair cannot replace coherent cache facets');
                if(interruption==='primary-edit'){
                  const after=await f.cache.sources.inspect('Remote.md');equal(after.head,beforeHead.head,'Edited owner rejects obsolete repair without a false head restamp');
                }
                if(interruption!=='primary-unload')ok(index.hasPendingSearchVocabulary(),'Externally newer source work remains incomplete');
                return true;
              }
            }else if(interruption==='layout'){
              settings.embedCentralNode=!settings.embedCentralNode;settings.compactingFactor+=0.1;
              await index.refreshPresentationSettings();equal(index.urlAliasUpgradeToken(),before,'Pure layout/editor changes retain alias lifetime');
            }else{
              settings.renderAlias=true;settings.nameFields='Title';
              if(interruption==='title-facade')index.refreshDisplayNames();else await index.refreshPresentationSettings();
              ok(index.urlAliasUpgradeToken()!==before,'True search policy advances narrow lifetime');
            }
            unblock();
          }
          await startup;ok((await index.waitForSnapshotHydration()).restored,'Graph cache survives optional alias replay outcome');await index.refreshSemanticSettings();
          const settledAt=Date.now();while(index.hasPendingSearchVocabulary()&&!index.getSearchVocabularyFailure()&&Date.now()-settledAt<10000)await new Promise(resolve=>setTimeout(resolve,10));
          if(interruption){
            const at=Date.now();while(index.hasPendingSearchVocabulary()&&Date.now()-at<10000)await new Promise(resolve=>setTimeout(resolve,10));
            ok(!index.hasPendingSearchVocabulary(),'Deferred alias vocabulary settles');
            equal(replayCount,interruption==='layout'||interruption==='primary'?1:2,'Only relevant presentation/search changes repeat the catalog');
            if(interruption!=='layout'&&interruption!=='primary')equal(index.search('Current A title',10,'vault-files').map(page=>page.path),['A.md'],'Current title policy search is published');
          }
          const url=index.get(oldUrl.path);ok(url,'Cached URL remains');equal(url.name,oldUrl.name,'First meaningful URL display label stays stable');
          ok(index.state.pages.get('Remote.md').neighbours.has(oldUrl.path),'Full cached relationship survives alias upgrade');
          equal([...index.state.evidence.declarations()].length,evidence.length,'Cached provenance count retained');
          equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'Facet upgrade is not a full build');
          equal(index.getSourceAcquisitionCounters().vaultReads,oldParser?(interruption==='primary'?3:2):0,'Only obsolete parser inputs require Markdown rereads');equal(index.getSourceAcquisitionCounters().parses,oldParser?(interruption==='primary'?3:2):0,'Grammar migration intentionally reparses old bodies');
          equal(f.reads.length-startupReads,oldParser?(interruption==='primary'?3:2):0,'Only old URL-bearing owners are read across both lanes');
          equal(actualParses,oldParser?(interruption==='primary'?3:2):0,'Only old URL-bearing owners are parsed across both lanes');
          const currentHeads=await value(db.transaction('sourceHeads').objectStore('sourceHeads').getAll());
          if(!oldParser) equal(currentHeads,heads,'Current neutral heads preserved exactly');
          else {
            for(const head of currentHeads){
              const before=heads.find(item=>item.sourceId===head.sourceId);
              if(before.state==='tombstone')equal(head,{...before,bodyParserVersion:2},'Known retired parser2 marker remains byte-identical');
              else if(before.families['body-urls'].records===0) equal(head,{...before,bodyParserVersion:2},'URL-free parser2 head remains byte-identical');
              else equal(head.bodyParserVersion,M.SOURCE_BODY_PARSER_VERSION,'URL-bearing old head repaired for optional alias completeness');
            }
          }
          if(failure){
            ok(index.hasPendingSearchVocabulary(),'Failed optional vocabulary remains incomplete');
            equal(index.getSearchVocabularyFailure(),'url-alias-vocabulary-unavailable','Explicit terminal failure instead of fake readiness');
            equal(url.aliases,[],'Last coherent cache facets retained');
            const attempts=replayCount,token=index.urlAliasUpgradeToken();
            settings.embedCentralNode=!settings.embedCentralNode;settings.compactingFactor+=0.1;await index.refreshPresentationSettings();index.retryUrlAliasUpgrade();
            equal(index.urlAliasUpgradeToken(),token,'Pure layout keeps terminal failure lifetime');
            equal(index.getSearchVocabularyFailure(),'url-alias-vocabulary-unavailable','Layout cannot hide an unchanged terminal failure');
            await new Promise(r=>setTimeout(r,100));equal(replayCount,attempts,'Unchanged failed vocabulary does not auto-loop or retry for layout');
          }else{
            equal(url.aliases,[...(interruption==='primary'?['Current owner alias']:[]),'Same owner second','Documentation','Same owner third','Obsidian help alias'],'All source aliases replayed outside requested neighborhood');
            equal(index.search('Obsidian help alias',10,'vault-files').map(p=>p.path),[oldUrl.path],'Second URL alias finds the global URL');
            ok(!index.hasPendingSearchVocabulary(),'Upgraded full vocabulary complete');
            index.cancelPendingPersistence();ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Versioned repaired snapshot persisted');
            equal((await f.cache.readSnapshotMeta()).urlAliasVersion,2,'Future warm cache carries the current alias facet marker');
            release();release=null;index.destroy();index=null;const beforeReplay=replayCount;
            restarted=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);restarted.scheduleOrphanCleanup=()=>{};
            releaseRestart=restarted.acquireSemanticDemand('A.md');await restarted.restorePersistedSnapshot(['A.md']);ok((await restarted.waitForSnapshotHydration()).restored,'Second warm restore');
            equal(replayCount,beforeReplay,'Current facet marker skips global node replay');
            equal(restarted.search('Obsidian help alias',10,'vault-files').map(p=>p.path),[oldUrl.path],'Warm alias remains searchable');
            equal(restarted.search('Same owner third',10,'vault-files').map(p=>p.path),[oldUrl.path],'Later alias within one owner survives warm restore');
            equal(restarted.getSourceAcquisitionCounters().vaultReads,0,'Current-version next warm requires no body reads');equal(restarted.getSourceAcquisitionCounters().parses,0,'Current-version next warm requires no parsing');
            if(!oldParser){
              const owner=f.files.get('Remote.md');owner.stat.mtime++;
              const edited='[Edited alias](https://help.obsidian.md)';f.texts.set(owner.path,edited);
              ok((await restarted.sourceAcquisition.acquire(owner,M.parseBodyMetadata(edited))).current,'Edited canonical source acquired');
              ok(await restarted.sourceAcquisition.reconcile(),'Edited source authority settles');
              const builder=new M.GraphBuilder(restarted.plugin,f.app,restarted.fieldCache,restarted.metadataParser,restarted.indexedDb,()=>true,new Map(),restarted.sourceAcquisition);
              const patch=await builder.prepareNodeImpactPatch(restarted.state,[{id:oldUrl.path,kind:'url',state:'materialized',semanticPath:oldUrl.path}]);
              ok(patch,'Current contributor facets staged after edit');patch.publish();
              equal(restarted.get(oldUrl.path).aliases,['Edited alias','Obsidian help alias'],'Removed within-owner labels retire; other owner survives');
              equal([...restarted.state.evidence.declarations()].length,evidence.length,'Facet edits preserve relationship multiplicity');
            }
          }
          return true;
        } finally {restoreStorageFault?.();unblock?.();M.GraphBuilder.prototype.buildSourceNodeCatalog=original;release?.();releaseRestart?.();initial?.destroy();index?.destroy();restarted?.destroy();f.close();}
      })()`), true);
    } finally {await browser.cleanup();}
  });
}


/** Actual optional CAS work yields to new primary demand, including policy and supersession owners. */
for (const mode of ['navigation','supersession','policy','missing-metadata','corrupt']) {
  test(`optional alias owner boundaries prioritize requested primary scopes (${mode})`, async () => {
    const browser=await chromiumHarness(bundle);
    try {
      assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
      assert.equal(await browser.evaluate(`(async()=>{
        const assert=Object.assign((v,m)=>ok(v,m),{equal}),M=sourceModules,mode=${JSON.stringify(mode)},f=await fixture('alias-priority-'+mode);
        const collect=${collect.toString()},hostOracle=${hostOracle.toString()},fullCenterIndex=${fullCenterIndex.toString()},centerGateSettings=${centerGateSettings.toString()};
        let initial,index,release,releaseTarget;const wait=async predicate=>{const at=Date.now();while(Date.now()-at<15000){if(predicate())return;await new Promise(resolve=>setTimeout(resolve,10));}throw Error('Alias priority fixture did not close');};
        try{
          f.text=f.texts;f.add('A.md','Friends:: [[B]]');f.add('B.md','');f.add('Limited.md','Field:: Original');
          const owners=Array.from({length:12},(_,i)=>'Remote-'+String(i).padStart(2,'0')+'.md');
          for(const [i,path]of owners.entries())f.add(path,'[First '+i+'](https://help.obsidian.md) [Second '+i+'](https://help.obsidian.md)');
          f.app.vault.getName=()=> 'alias-priority-'+mode;f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
          await f.acquire();ok(await f.acquisition.reconcile(),'Seed current primary sources');
          const semantic={hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],maxLabelLength:30};
          initial=await fullCenterIndex(M,f,await hostOracle(f,[...f.files.keys()],semantic,{noteTypeField:'Type',primaryTagField:'Style'},true),semantic,centerGateSettings({showFolderNodes:false}));
          const settings={...initial.plugin.settings,lastActivePath:'A.md',pinnedNodes:[]},saved=[...initial.state.pages.values()].map(page=>M.persistedPageFromGraphPage(page)),evidence=[...initial.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item));
          for(const page of saved)if(page.url)page.aliases=[];
          ok(await f.cache.writeSnapshot({createdAt:Date.now(),urlAliasVersion:1,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(settings),discoveredFields:[]},saved,evidence),'Seed legacy alias facets');
          for(const path of owners){const selected=await f.repository.inspect(path),records=[];await f.repository.visit(path,'body-urls',rows=>{for(const {aliases,...primary}of rows)records.push(primary);return true;});
            equal((await f.repository.replace({sourceId:path,physical:selected.head.physical,observation:selected.head.observation,expected:selected.expected,bodyParserVersion:2,families:{...selected.head.families,'body-urls':async emit=>{for(const record of records)if(!await emit(record))return false;return true;}}})).outcome,'activated','Seed authenticated old grammar');}
          const db=await f.cache.open();initial.destroy();initial=null;f.acquisition.close();
          index=new M.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0},f.app);index.scheduleOrphanCleanup=()=>{};
          const repo=index.indexedDb.sources,activate=repo.activate,prepare=index.prepareSemanticScope;
          let introduced=false,activated=0,targetAttempts=0,targetOptionalAttempts=0,layoutChanged=false,conflict=false;const target=mode==='missing-metadata'||mode==='corrupt'?'Limited.md':owners[2];
          index.prepareSemanticScope=async function(...args){const primary=args[0]===target&&args[3]===undefined;if(primary)targetAttempts++;else if(args[0]===target)targetOptionalAttempts++;const task=prepare.apply(this,args);
            if(mode==='supersession'&&primary&&targetAttempts===2&&!layoutChanged){layoutChanged=true;settings.embedCentralNode=!settings.embedCentralNode;await this.refreshPresentationSettings();}return task;};
          repo.activate=async function(...args){
            const head=args[1];if(head.bodyParserVersion===M.SOURCE_BODY_PARSER_VERSION&&owners.includes(head.sourceId)){
              if(!introduced){introduced=true;
                if(mode!=='missing-metadata'&&mode!=='corrupt'){release();release=null;}settings.lastActivePath=target;
                if(mode==='missing-metadata')f.metadata.delete(target);
                if(mode==='corrupt'){
                  index.sourceAcquisition.pauseInventory();const selected=await this.inspect(target),family=selected.head.families.values;
                  await edit(db,['sourceChunks'],async tx=>{const store=tx.objectStore('sourceChunks'),key=[target,family.revision,'values',0],chunk=await value(store.get(key));store.put({...chunk,data:'not canonical JSON'});});
                }
                releaseTarget=index.acquireSemanticDemand(target);await index.refreshSemanticSettings();
                conflict=index.hasPendingSemanticPreparation();ok(conflict,'New demand cannot publish while the optional writer owns the repository lane');
                if(mode==='policy'){settings.inferAllLinksAsFriends=true;index.invalidateSemanticPolicy();}
              }else if(mode!=='missing-metadata'&&mode!=='corrupt'){
                ok(!index.hasPendingSemanticPreparation(),'Requested publication precedes the next optional alias CAS');
                const role=mode==='policy'?'left':'child';ok(index.neighbours(index.get(target),role).some(item=>item.page.path==='https://help.obsidian.md'),'Current primary role is authoritative before alias maintenance continues');
              }
            }
            const result=await activate.apply(this,args);if(result.outcome==='activated'&&head.bodyParserVersion===M.SOURCE_BODY_PARSER_VERSION&&owners.includes(head.sourceId))activated++;return result;
          };
          release=index.acquireSemanticDemand('A.md');await index.restorePersistedSnapshot(['A.md']);ok((await index.waitForSnapshotHydration()).restored,'Full coherent cache restored');
          await wait(()=>introduced);
          if(mode==='corrupt'){
            await wait(()=>!index.urlAliasUpgradeTask);await index.refreshSemanticSettings();
            ok(!index.sourceAcquisition.hasSemanticDependencies(),'Corrupt primary input closes genuine source authority');
            ok(index.sourceAcquisition.pendingKnownFiles.has(f.files.get(target)),'Canonical damaged owner has its normal repair owner');
            ok(index.hasPendingSearchVocabulary(),'Corrupt input cannot certify alias vocabulary');
            const before=activated;index.sourceAcquisition.enableInventory();await index.sourceAcquisition.flush();
            await wait(()=>index.sourceAcquisition.hasSemanticDependencies()&&!index.hasPendingSemanticPreparation());
            await wait(()=>!index.urlAliasUpgradeTask&&!index.hasPendingSearchVocabulary());ok(activated>=before,'Ordinary primary repair resumes optional work without a restamp');
          }else await wait(()=>!index.urlAliasUpgradeTask);
          if(mode==='missing-metadata'){
            equal(index.getSemanticPreparationFailure(),'metadata-pending','Actual missing primary metadata remains explicit');equal(targetAttempts,1,'Unchanged terminal input is not retried once per alias owner');
            equal(activated,owners.length,'A terminal requested input does not stall unrelated optional owner repairs');ok(index.neighbours(index.get('A.md'),'left').some(item=>item.page.path==='B.md'),'Other current primary scopes survive a terminal requested outcome');
          }else{
            ok(!index.hasPendingSemanticPreparation(),'Current requested scopes close during the migration');equal(activated,owners.length,'All old URL owners eventually acquire current grammar');ok(!index.hasPendingSearchVocabulary(),'Final vocabulary is atomically complete');
            if(mode==='supersession'){ok(layoutChanged,'Real presentation refresh supersedes the first stable-window task');ok(targetAttempts>=3,'The gate drains the existing automatic supersession retry');}
            if(mode==='navigation'){equal(targetAttempts,2,'One transient lane conflict is retried in the stable primary window');equal(targetOptionalAttempts,1,'One bounded URL-neighbor closure follows primary authority');}
          }
          equal([...index.state.evidence.declarations()].map(item=>M.persistedDeclarationFromEvidence(item)),evidence,'Optional repairs preserve every cached primary declaration');equal(index.getSemanticPreparationDiagnostics().fullBuilds,0,'Priority does not force a whole graph build');
          return true;
        }finally{release?.();releaseTarget?.();index?.destroy();initial?.destroy();f.close();}
      })()`),true);
    } finally {await browser.cleanup();}
  });
}
