/**
 * PR212 real-IDB contracts for call-local dependency/head observations and exact protected metadata.
 * Existing production fixtures seed canonical facts; cross-connection writes, masks, native events
 * and storage faults remain real operations or explicit fault injection. Restart comparisons cover
 * concurrent selection, serial fallback and owner retirement. Every profile is disposable.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { warmSelectionScenario as scenario } from './support/warmSourceSelectionBrowser.mjs';

/** Seed current small owners plus separate record-heavy and byte-heavy metadata in the first group. */
const restartOwners = String.raw`
  c.owners=19;
  for(let i=1;i<c.owners;i++){
    const aliases=i===3?Array.from({length:45},/** Distinct aliases create real metadata records. */(_,j)=>'Label '+j)
      :i===5?['x'.repeat(36000)]:['Alias '+i];
    f.add(B.path(i),'Friends:: [[Shared target]]',{aliases});
  }
`;

test('parallel restart comparisons keep small authenticated reads bounded and defer dense or shifted owners',
  /** Count actual overlaps independently of wall time and inspect the real coordinate repair. */async () => {
    assert.equal(await scenario('restart-bounded-comparisons', String.raw`
      const shifted=B.path(6);
      equal(await r.ensureLocalDependencies(shifted,100,6),'ready','Seed one stale structural coordinate');
      B.reset(c);
      const select=r.inspectWithLocalDependencies,read=f.acquisition.durableHostInventory,ensure=r.ensureLocalDependencies;
      let active=0,peak=0,reading=0,readPeak=0;const deferred=[],serial=[],repairs=[];
      r.inspectWithLocalDependencies=/** Count concurrent real owner probes including a genuine non-clean result. */async function(...args){
        peak=Math.max(peak,++active);
        try{const result=await select.apply(this,args);if(!result)deferred.push(args[0]);return result;}finally{active--;}
      };
      f.acquisition.durableHostInventory=/** A serial metadata fallback must start after every overlapping reader has retired. */async function(...args){
        if(args[3]===true){equal([active,reading],[0,0],'No other owner read during fallback');serial.push(args[0]);}
        readPeak=Math.max(readPeak,++reading);
        try{return await read.apply(this,args);}finally{reading--;}
      };
      r.ensureLocalDependencies=/** Check repair entry while its own ordinary selector is active. */async function(...args){
        equal([active,reading],[1,0],'Only the repaired selection remains active');repairs.push(args[0]);return ensure.apply(this,args);
      };
      const observer=B.observe(r);
      try {await B.inventory(c);}
      finally {observer.retire();r.inspectWithLocalDependencies=select;f.acquisition.durableHostInventory=read;r.ensureLocalDependencies=ensure;}
      equal(peak,8,'Finite simultaneous dependency reads');
      ok(readPeak>1&&readPeak<=8,'Real metadata reads overlap within the same bound');
      equal(deferred,[shifted],'Only the moved coordinate requires ordinary selection');
      equal(repairs,[shifted],'One genuine coordinate repair');
      equal(serial,[id,B.path(3),B.path(5),shifted],'Dense owners and repair leave the concurrent path');
      equal(observer.totals.ownerVisits,c.owners,'Each family authenticated once');
      equal(observer.totals.leaseAdds,0,'All selected metadata fits its ordinary atomic copy');
      equal(observer.totals.hashes,3*c.owners,'Chunk, manifest and posting digests retained');
      equal(observer.totals.decodes,c.owners,'One complete decode per owner');
      ok((await r.inspectWithLocalDependencies(shifted,6,6,/** Keep this post-pass selection live. */()=>true,undefined,true))?.dependencyReason==='ready','Coordinate repair actually closed');
      await B.oracle(c);
    `, {beforeSeed:restartOwners}),true);
  });

test('a failed overlapping dependency probe never leases legacy URL facts',
  /** Pair a malformed derivative with a legacy head which would otherwise invoke a leased read. */async () => {
    assert.equal(await scenario('restart-overlap-probe-failure', String.raw`
      const target=B.path(2),head=(await r.inspect(target,[])).head;
      const owner=await value(db.transaction(M.SOURCE_LOCAL_OWNER_STORE).objectStore(M.SOURCE_LOCAL_OWNER_STORE).get(target));
      await edit(db,[M.SOURCE_HEAD_STORE,M.SOURCE_LOCAL_OWNER_STORE],/** Damage only this seeded owner. */tx=>{
        tx.objectStore(M.SOURCE_HEAD_STORE).put({...head,bodyParserVersion:2});
        tx.objectStore(M.SOURCE_LOCAL_OWNER_STORE).put({...owner,version:999});
      });
      const files=[...f.files.values()],orders=new Map(files.map(/** Match the seeded native order. */(file,index)=>[file.path,index]));
      const observer=B.observe(r);
      try{
        equal(await f.acquisition.reconcileRestartHostInventory(files,orders,/** Stay current through the genuine storage fault. */()=>true),false,'Invalid dependency probe stops the pass');
      }finally{observer.retire();}
      equal(observer.totals.leaseAdds,0,'No concurrent legacy pin');
      ok(!f.acquisition.restartInventoryChecked,'No failed comparison authority');
    `, {beforeSeed:restartOwners}),true);
  });

test('broad source reconciliation shares only adjacent identical environment hashes',
  /** Seed date interpretation changes without changing any source between acquisition and restart. */async () => {
    assert.equal(await scenario('restart-identical-environments', String.raw`
      f.acquisition.close();
      await edit(db,['meta'],/** One missing receipt forces the broad source sweep. */tx=>tx.objectStore('meta').delete('source-host-observation:'+id));
      const source=new M.ObsidianSourceAcquisition(f.app,f.cache,/** Use the actual parser if ever requested. */async text=>M.parseBodyMetadata(text));
      const digest=r.observationDigest,seen=[],common=source.environment(f.metadata.get(id)),date=source.environment(f.metadata.get(B.path(8)));
      ok(common!==date,'Genuine Date interpretation differs');B.reset(c);
      r.observationDigest=/** Count environment hashes only, leaving per-owner metadata digests intact. */async function(text){
        if(text===common||text===date)seen.push(text);
        return digest.call(this,text);
      };
      try{
        ok(await source.reconcile()&&source.hasSemanticDependencies(),'Real broad source closure');
        equal(seen,[common,date,common],'One hash per contiguous environment');
        equal([f.reads.length,f.work.writes.length],[0,0],'No body read or source activation');
        equal((await r.headPage(null,undefined,{hostObservations:true})).hostObservations.length,c.owners,'All per-owner observations saved');
      }finally{r.observationDigest=digest;source.close();}
    `, {beforeSeed:restartOwners+String.raw`
      f.app.dateFields.add('Due');
      for(let i=8;i<=11;i++)f.metadata.get(B.path(i)).frontmatter.Due='2026-10-24';
    `}),true);
  });

test('observation checkpoint overlaps bounded head reads and rolls back earlier writes on cancellation',
  /** Exercise the native transaction, including stale owner rejection and cancellation on the second group. */async () => {
    assert.equal(await scenario('restart-observation-checkpoint', String.raw`
      const headers=/** Read exactly the production observation receipts. */async()=> (await r.headPage(null,undefined,{hostObservations:true})).hostObservations;
      const observed=await headers();equal(observed.length,c.owners,'Seed observations for every durable head');
      await edit(db,['meta'],/** Simulate legacy activation without optional receipts. */tx=>{
        for(const row of observed)tx.objectStore('meta').delete('source-host-observation:'+row.sourceId);
      });
      const get=IDBObjectStore.prototype.get;
      let live=true,active=0,peak=0,issued=0;
      IDBObjectStore.prototype.get=/** Observe only this exact native sequence validation. */function(...args){
        const request=get.apply(this,args);
        if(this.name===M.SOURCE_HEAD_STORE&&this.transaction.mode==='readwrite'){
          const ordinal=++issued;peak=Math.max(peak,++active);
          request.addEventListener('success',/** Cancel after the first group scheduled its writes. */()=>{active--;if(ordinal===17)live=false;});
        }
        return request;
      };
      try{equal(await r.saveHostObservations(observed,/** Live until the second bounded read group. */()=>live),false,'Cancelled transaction rejected');}
      finally{IDBObjectStore.prototype.get=get;}
      equal(peak,16,'Bounded overlapping requests');equal(await headers(),[],'Even earlier optional writes rolled back');
      const put=IDBObjectStore.prototype.put;live=true;
      IDBObjectStore.prototype.put=/** Cancel after the first actual native write in the final group. */function(...args){
        const request=put.apply(this,args);
        if(args[0]?.key==='source-host-observation:'+observed[16].sourceId)request.addEventListener('success',/** Revoke this exact write lifetime. */()=>{live=false;});
        return request;
      };
      try{equal(await r.saveHostObservations(observed,/** Reject before transaction completion. */()=>live),false,'Final write cancellation rejected');}
      finally{IDBObjectStore.prototype.put=put;}
      equal(await headers(),[],'Final-group cancellation rolled back the entire transaction');
      const stale=observed.slice();
      stale[2]={...stale[2],sequence:stale[2].sequence+1};stale[17]={...stale[17],sourceRevision:'different'};
      ok(await r.saveHostObservations(stale,/** No cancellation on the fresh write. */()=>true),'Current pass succeeds');
      equal(await headers(),observed.filter(/** Neither stale sequence nor wrong revision can receive a stamp. */(_,i)=>i!==2&&i!==17),'Only exact selections stamped');
    `, {beforeSeed:restartOwners}),true);
  });

for(const change of ['cache','head','cancel'])test('an overlapping restart comparison rejects '+change+' drift and drains all readers',
  /** Replace one selected input during actual read ownership and require a fresh pass before closure. */async () => {
    assert.equal(await scenario('restart-overlap-'+change, String.raw`
      const target=B.path(2),selected=(await r.inspect(target,[])).head,cache=f.metadata.get(target);
      const files=[...f.files.values()],orders=new Map(files.map(/** Match the seeded native order. */(file,index)=>[file.path,index]));
      const read=f.acquisition.durableHostInventory;
      let live=true,changed=false;
      f.acquisition.durableHostInventory=/** Change the exact selected owner after dependency proof and before its copied read. */async function(...args){
        if(args[0]===target&&!changed){
          changed=true;equal(args[3],'only','Overlapping copy path reached');
          if('${change}'==='cache')f.metadata.set(target,{...cache});
          if('${change}'==='cancel')live=false;
          if('${change}'==='head')await edit(db,[M.SOURCE_HEAD_STORE],/** Same revision, different activation sequence. */tx=>tx.objectStore(M.SOURCE_HEAD_STORE).put({...selected,sequence:selected.sequence+1}));
        }
        return read.apply(this,args);
      };
      try {
        equal(await f.acquisition.reconcileRestartHostInventory(files,orders,/** Emulate closure of this one inventory lifetime. */()=>live),false,'Stale selection cannot finish');
        ok(changed&&!f.acquisition.restartInventoryChecked,'No restart authority');
        equal([r.readers.size,r.decodeBytes,r.transactions.size],[0,0,0],'All sibling reads complete before return');
      }finally{
        f.acquisition.durableHostInventory=read;f.metadata.set(target,cache);
        if('${change}'==='head')await edit(db,[M.SOURCE_HEAD_STORE],/** Restore this disposable control only. */tx=>tx.objectStore(M.SOURCE_HEAD_STORE).put(selected));
      }
      B.reset(c);await B.inventory(c);await B.oracle(c);
    `, {beforeSeed:restartOwners}),true);
  });

test('restart metadata copies the complete bounded family without persistent lease writes', async () => {
  assert.equal(await scenario('restart-copy-clean', String.raw`
    const selected=await r.inspectWithLocalDependencies(id,0,0),observer=B.observe(r);
    let metadata;
    try {metadata=await f.acquisition.durableHostInventory(id,()=>true,selected.inspection.expected,true);}
    finally {observer.retire();}
    equal(metadata.reason,'ready','Copied family authenticates');
    equal(metadata.facts,f.acquisition.currentHostInventory(file,f.metadata.get(id)),'Exact host inventory');
    equal(observer.totals.leaseAdds,0,'No persistent reader write');equal(observer.totals.leaseDeletes,0,'No persistent release write');
    equal(observer.totals.transactions['readonly|sourceChunks,sourceHeads,sourcePostings'],1,'Atomic copy');
    equal(observer.totals.transactions['readonly|sourceHeads'],1,'Closing exact head fence');
    equal(observer.totals.hashes,3,'All digests retained');equal(observer.totals.decodes,1,'Bounded single decode');
  `),true);
});

for (const mutation of ['revision','sequence','overlay','cancel','close','reclaim']) {
  test(`copied restart metadata retains final authority after ${mutation} during hashing`, async () => {
    assert.equal(await scenario('restart-copy-'+mutation, String.raw`
      const selected=await r.inspectWithLocalDependencies(id,0,0),digest=r.runtime.digest;
      let changed=false,live=true;
      r.runtime.digest=async function(...args){const result=await digest.apply(this,args);if(!changed){changed=true;
        if(${JSON.stringify(mutation)}==='cancel')live=false;
        if(${JSON.stringify(mutation)}==='close')r.close();
        if(${JSON.stringify(mutation)}==='overlay')r.unsaved.add(id);
        if(['revision','sequence'].includes(${JSON.stringify(mutation)}))await edit(db,[M.SOURCE_HEAD_STORE],tx=>tx.objectStore(M.SOURCE_HEAD_STORE).put({
          ...originalHead,sourceRevision:${mutation === 'revision' ? "originalHead.sourceRevision+'-changed'" : 'originalHead.sourceRevision'},sequence:originalHead.sequence+1}));
        if(${JSON.stringify(mutation)}==='reclaim')await edit(db,[M.SOURCE_CHUNK_STORE,M.SOURCE_POSTING_STORE],tx=>{
          tx.objectStore(M.SOURCE_CHUNK_STORE).clear();tx.objectStore(M.SOURCE_POSTING_STORE).clear();});
      }return result;};
      try {const result=await f.acquisition.durableHostInventory(id,()=>live,selected.inspection.expected,true);
        ok(changed,'Crypto await reached');equal(result.reason,${['cancel','close'].includes(mutation) ? "'cancelled'" : mutation==='reclaim' ? "'ready'" : mutation==='overlay'?"'unsaved'":"'superseded'"},'Copied bytes do not replace selection authority');
      }finally{r.runtime.digest=digest;r.unsaved.delete(id);}
    `),true);
  });
}

for (const damage of ['sha','posting']) {
  test(`copied restart metadata rejects ${damage} corruption`, async () => {
    assert.equal(await scenario('restart-copy-corrupt-'+damage,String.raw`
      const selected=await r.inspectWithLocalDependencies(id,0,0);await B.corruptMetadata(c,${JSON.stringify(damage)});
      const result=await f.acquisition.durableHostInventory(id,()=>true,selected.inspection.expected,true);
      equal(result.reason,${damage==='sha'?"'invalid-chunk'":"'invalid-posting'"},'Canonical authentication retained');
    `),true);
  });
}

for (const mode of ['dense','legacy']) {
  test(`restart ${mode} metadata retains the leased fallback`, async () => {
    assert.equal(await scenario('restart-copy-fallback-'+mode,String.raw`
      if(${mode==='legacy'})await B.prepareControl(c,'legacy');
      const selected=await r.inspectWithLocalDependencies(id,0,0),observer=B.observe(r);let result;
      try{result=await f.acquisition.durableHostInventory(id,()=>true,selected.inspection.expected,true);}finally{observer.retire();}
      equal(result.reason,'ready','Fallback authenticates');ok(observer.totals.leaseAdds>0,'Dense/legacy immutable data remains leased');
    `,{dense:mode==='dense',urlFree:mode==='legacy'}),true);
  });
}

test('clean warm observation shares one native selection and preserves protected metadata authentication', /** Count native work rather than inferring it from public wrapper calls. */async () => {
  assert.equal(await scenario('warm-selection-clean', String.raw`
    const observer=B.observe(r);let selected,metadata;
    try{
      selected=await r.inspectWithLocalDependencies(id,0,0);
      equal(selected.dependencyReason,'ready','Clean dependency proof');equal(selected.inspection.head,originalHead,'Exact copied head');
      metadata=await f.acquisition.durableHostInventory(id,/** Keep this isolated request live through the controlled phase. */()=>true,selected.inspection.expected);
    }finally{observer.retire();}
    equal(metadata.reason,'ready','Independent protected family authenticates');
    equal(metadata.facts,f.acquisition.currentHostInventory(file,f.metadata.get(id)),'Exact host facts');
    equal(observer.totals.transactions['readonly|sourceHeads']??0,0,'No duplicate head-only transaction');
    equal(observer.totals.transactions['readonly|meta,sourceHeads,sourceLocalDependencyOwners,sourceLocalDependencyRepairs'],1,'One atomic dependency/head selection');
    equal(observer.totals.leaseAdds,1,'Normal immutable-family protection');equal(observer.totals.leaseDeletes,1,'Normal retirement');
    equal(observer.totals.hashes,3,'No metadata authentication skipped');equal(observer.totals.decodes,1,'One authenticated metadata decode');
    equal((await r.inspect(id,[])).head,originalHead,'No source rewrite');
  `), true);
});

for (const mode of ['revision', 'sequence']) {
  test(`${mode} change on an independent connection rejects the old observation before delivering metadata`, /** Retained identical family bytes do not make a newer selected head interchangeable. */async () => {
    assert.equal(await scenario(`warm-selection-${mode}`, String.raw`
      const selected=await r.inspectWithLocalDependencies(id,0,0),other=new M.KplexIndexedDbCache(c.name);
      try{
        ok(await other.open(),'Independent native connection');
        equal((await other.sources.replace({sourceId:id,expected:selected.inspection.expected,
          physical:originalHead.physical,observation:originalHead.observation,bodyParserVersion:originalHead.bodyParserVersion,
          families:originalHead.families})).outcome,'activated','Independent source CAS');
        const next=await other.sources.inspect(id,[]);
        const expected=${mode === 'sequence' ? "{...selected.inspection.expected,revision:next.head.sourceRevision}" : 'selected.inspection.expected'};
        let consumed=0;
        equal(await r.visit(id,'metadata',/** Count any incorrectly delivered records from a changed selection. */()=>{consumed++;return true;},/** Keep this isolated request live through the controlled phase. */()=>true,expected),'superseded','Exact revision and sequence required');
        equal(consumed,0,'No different selected family is delivered under an old observation');
        const fresh=await r.inspectWithLocalDependencies(id,0,0);
        equal(fresh.dependencyReason,'ready','Fresh observation recovers');
        equal((await f.acquisition.durableHostInventory(id,/** Keep this isolated request live through the controlled phase. */()=>true,fresh.inspection.expected)).reason,'ready','Fresh protected metadata remains readable');
      }finally{other.close();}
    `), true);
  });
}

test('head replacement while metadata SHA is awaited rejects the final comparison', /** Immutable old bytes remain protected but cannot certify a still-current source selection. */async () => {
  assert.equal(await scenario('warm-selection-mid-auth', String.raw`
    const selected=await r.inspectWithLocalDependencies(id,0,0),other=new M.KplexIndexedDbCache(c.name),digest=r.runtime.digest;
    let changed=false;
    try{
      ok(await other.open(),'Independent writer opens before the held reader');
      r.runtime.digest=/** Forward the original operation and inject one controlled transition. */async function(...args){
        const result=await digest.apply(this,args);
        if(!changed){changed=true;equal((await other.sources.replace({sourceId:id,expected:selected.inspection.expected,
          physical:originalHead.physical,observation:originalHead.observation,bodyParserVersion:originalHead.bodyParserVersion,
          families:originalHead.families})).outcome,'activated','Independent writer changes the selected head during authentication');}
        return result;
      };
      const metadata=await f.acquisition.durableHostInventory(id,/** Keep this isolated request live through the controlled phase. */()=>true,selected.inspection.expected);
      ok(changed,'Actual crypto await reached');equal(metadata.reason,'superseded','End-of-proof source head still must match');
    }finally{r.runtime.digest=digest;other.close();}
  `), true);
});

for (const mode of ['dense', 'legacy']) {
  test(`${mode} metadata retains normal frame, posting and lease behavior`, /** Large or accepted legacy facts retain their original authentication path. */async () => {
    assert.equal(await scenario(`warm-selection-${mode}`, String.raw`
      if(${mode === 'legacy'})await B.prepareControl(c,'legacy');
      const before=await r.inspect(id,[]),selected=await r.inspectWithLocalDependencies(id,0,0);
      equal(selected.dependencyReason,'ready','Supported dependency validation');
      equal(selected.inspection.head,before.head,'Original current/legacy marker is not rewritten');
      if(${mode === 'dense'})ok(before.head.families.metadata.chunks>1,'Actual multichunk metadata');
      equal((await f.acquisition.durableHostInventory(id,/** Keep this isolated request live through the controlled phase. */()=>true,selected.inspection.expected)).reason,'ready','All chunks/postings authenticate');
    `, { dense: mode === 'dense', urlFree: mode === 'legacy' }), true);
  });
}

for (const damage of ['sha', 'posting']) {
  test(`${damage} corruption is not authorized by a healthy dependency/head observation`, /** Readonly dependency consistency never replaces immutable-family authenticity. */async () => {
    assert.equal(await scenario(`warm-selection-corrupt-${damage}`, String.raw`
      const selected=await r.inspectWithLocalDependencies(id,0,0);
      await B.corruptMetadata(c,${JSON.stringify(damage)});
      const result=await f.acquisition.durableHostInventory(id,/** Keep this isolated request live through the controlled phase. */()=>true,selected.inspection.expected);
      equal(result.reason,${damage === 'sha' ? "'invalid-chunk'" : "'invalid-posting'"},'Original failure classification');
      ok(!f.acquisition.restartInventoryChecked,'No comparison authority granted by a head receipt');
      await B.subsequentEdit(c);equal((await f.acquisition.durableHostInventory(id,/** Keep this isolated request live through the controlled phase. */()=>true)).reason,'ready','Ordinary edit repairs the selected source');
    `), true);
  });
}

test('supported parser2 inspection still authenticates its URL family before dependency reuse', /** A parser marker alone cannot bless corrupted primary URL bytes. */async () => {
  assert.equal(await scenario('warm-selection-legacy-auth', String.raw`
    const saved=await r.inspect(id,[]);
    ok(saved.head.families['body-urls'].records>0,'Genuine primary URL family');
    const family=saved.head.families['body-urls'],key=[id,family.revision,'body-urls',0];
    const chunk=await value(db.transaction(M.SOURCE_CHUNK_STORE).objectStore(M.SOURCE_CHUNK_STORE).get(key));
    await edit(db,[M.SOURCE_HEAD_STORE],/** Mutate only this fixture's explicitly named durable records. */tx=>tx.objectStore(M.SOURCE_HEAD_STORE).put({...saved.head,bodyParserVersion:2}));
    await edit(db,[M.SOURCE_CHUNK_STORE],/** Mutate only this fixture's explicitly named durable records. */tx=>tx.objectStore(M.SOURCE_CHUNK_STORE).put({...chunk,digest:'0'.repeat(64)}));
    const result=await r.inspectWithLocalDependencies(id,0,0);
    equal(result.dependencyReason,'invalid-chunk','Legacy primary URL authentication cannot be skipped');
    equal(result.inspection.reason,'invalid-chunk','Original compatibility failure classification');
    await edit(db,[M.SOURCE_CHUNK_STORE],/** Mutate only this fixture's explicitly named durable records. */tx=>tx.objectStore(M.SOURCE_CHUNK_STORE).put(chunk));
    await edit(db,[M.SOURCE_HEAD_STORE],/** Mutate only this fixture's explicitly named durable records. */tx=>tx.objectStore(M.SOURCE_HEAD_STORE).put(saved.head));
  `), true);
});

