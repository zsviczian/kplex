/**
 * Independent saved-preview/URL replay through real Chromium IndexedDB and production graph/source
 * owners. Holds begin outside completed transactions, never advance a virtual timeout, and have
 * independent failure cleanup. Preview readability remains separate from current write authority.
 * Exercise concurrent snapshot activation, live URL edits and the durability of replacement owners.
 * Separate direct host lookup, listed Markdown membership and graph binding without another scan.
 * Exercise the Eager URL-center path while a complete saved graph is still restoring.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { chromiumHarness } from './support/browserTypeScript.mjs';
import { hydrationWorkBundle,contributorBrowserInitialize } from './support/hydrationWorkFixture.mjs';
import { initializeSavedPreviewUrl } from './support/savedPreviewUrlFixture.mjs';

const bundle=await hydrationWorkBundle();

test('saved preview does not join shared URL cache replay',async t=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert(await browser.evaluate(contributorBrowserInitialize));assert(await browser.evaluate(initializeSavedPreviewUrl));
    await t.test('URL restoration separates cursor waits, stale entries and publication without rereading notes',async()=>{
      assert(await browser.evaluate(`(async()=>{
        const q=await savedPreviewUrlFixture('url-owner-costs','eager'),i=q.index,db=i.indexedDb;
        const nativeWait=db.completedGraphStorage;
        let turns=0;
        try{
          q.f.add('Empty.md','');
          const other=q.f.files.get('Empty.md');
          const empty={path:other.path,mtime:other.stat.mtime,size:other.stat.size,urls:[],frontmatter:{},inlineFieldOccurrences:[]};
          ok(await db.putUrlOwners([empty,{...empty,path:'Retired.md'},{...empty,path:'Invalid.md',urls:[null]}]),'Mixed cache page');
          db.completedGraphStorage=function(...args){turns++;return nativeWait.apply(this,args);};
          const reading=i.restoreUrlIndex();await savedPreviewDeadline(q.entered,'Completed cursor page');
          ok(turns>=1,'Successful native cursor waits reach the scheduler');
          q.release();ok(await savedPreviewDeadline(reading,'Finish real URL publication'),'Warm replay');
          const url=i.getIndexRecoveryDiagnostics().url,stats=url.restoreTiming;
          equal([stats.pageReads,stats.records,stats.invalid,stats.skipped],[1,4,1,1],'Only current valid owners are admitted');
          equal([stats.ownersBefore,stats.ownersAfter,stats.emptyOwners,stats.compiledOwners,url.restored],[0,2,1,1,2],'All URL owners accounted for');
          ok(stats.elapsedMs>=stats.readMs+stats.replayMs-0.01&&stats.flushes>=1,'Serial page intervals and real flush');
          ok(stats.readCreditMs>=0&&stats.readCreditMs<=stats.readMs+0.01,'No owner replay is credited as storage');
          equal(i.get(q.target).aliases,['Saved body URL'],'Canonical title');
          equal(q.f.reads.length+q.f.parses.length,0,'No body acquisition');
          stats.records=0;await i.restoreUrlIndex();
          equal(i.getIndexRecoveryDiagnostics().url.restoreTiming.records,4,'Reports are detached and a second observer shares the first restore');
          return true;
        }finally{db.completedGraphStorage=nativeWait;q.close();}
      })()`));
    });
    await t.test('Eager URL center replay yields to navigation and shares startup with the complete graph',async()=>{
      assert(await browser.evaluate(`(async()=>{
        const q=await savedPreviewUrlFixture('preview-url-center','eager','compiler',true),i=q.index;
        const db=i.indexedDb,read=db.iterateSnapshotPages;
        let release,unlock,entered;
        const first=new Promise(resolve=>entered=resolve),gate=new Promise(resolve=>unlock=resolve);
        db.iterateSnapshotPages=/** Hold only the full graph before the first transaction. */ async function(...args){
          entered();await gate;return read.apply(this,args);
        };
        try{
          const preview=await savedPreviewDeadline(i.restorePersistedSnapshot([q.file.path],
            {deferEagerVocabulary:true,deferEagerUrlRestore:true}),'Saved initial center');
          ok(preview.restored&&preview.partial,'Genuine saved preview');
          await savedPreviewDeadline(first,'Full reader started');
          release=i.acquireSemanticDemand(q.target);
          await savedPreviewDeadline(q.entered,'URL demand started real cached URL compilation');
          const discovery=i.startBackgroundUrlIndex();
          q.releaseSources();unlock();
          ok((await savedPreviewDeadline(i.waitForSnapshotHydration(),'Graph with URL compiler held')).restored,'Complete graph restored');
          equal(i.getSnapshotHydrationDiagnostics().attempts,1,'No repeated graph preparation');
          ok(!i.getUrlIndexProgress().complete,'Primary graph cannot complete the URL inventory');
          ok(i.getNeighborhood(q.target).parents.some(item=>item.page.path===q.file.path),'Saved URL incidence remains available');
          await i.withForegroundPriority(/** Resume the actual compiler behind a new navigation request. */ async()=>{
            const before=i.getWorkPriorityDiagnostics().pausesByLane[4];
            q.release();
            await new Promise(/** Let the resumed compiler reach its scheduler checkpoint. */ done=>setTimeout(done,0));
            ok(i.getWorkPriorityDiagnostics().pausesByLane[4]>before,'The cached compiler retained its shared lane after hydration');
            equal(i.urlOwners.size,0,'A foreground request preempts replay');
          },1);
          ok(await savedPreviewDeadline(discovery,'URL convergence'),'Independent URL inventory closes');
          equal(i.get(q.target).aliases,['Saved body URL'],'Restored URL label preserved');
          equal([i.getUrlIndexProgress().reads,q.f.reads.length,q.f.parses.length],[0,0,0],'No Markdown body work');
          equal(i.getIndexRecoveryDiagnostics().url.restoreTiming.compiledOwners,1,'One cached URL compilation');
          return true;
        }finally{release?.();unlock();db.iterateSnapshotPages=read;q.close();}
      })()`));
    });
    await t.test('a primary save may overlap independent URL replay without granting early activation',async()=>{
      assert(await browser.evaluate(`(async()=>{
        const q=await savedPreviewUrlFixture('url-writer-overlap','eager','page',true),i=q.index,db=i.indexedDb,write=db.writeSnapshot;
        let enter,release,writing;
        const entered=new Promise(resolve=>enter=resolve),gate=new Promise(resolve=>release=resolve);
        try{
          const task=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'Hold acquired URL batch');
          q.releaseSources();
          ok((await savedPreviewDeadline(i.restorePersistedSnapshot([q.file.path]),'Graph preview')).restored,'Preview');
          ok((await savedPreviewDeadline(i.waitForSnapshotHydration(),'Graph hydration',8000)).restored,'Full graph');
          const active=(await db.readSnapshotMeta()).generation;
          db.writeSnapshot=/** Pause after a committed chunk and the ordinary cooperative checkpoint. */ function(...args){
            const checkpoint=args[6];
            args[6]=async()=>{await checkpoint();enter();await gate;};
            return write.apply(this,args);
          };
          writing=i.persistIndexedDbSnapshot(i.snapshotPersistGeneration);
          await savedPreviewDeadline(entered,'Admitted graph writer');
          q.release();ok(await savedPreviewDeadline(task,'URL convergence'),'Independent URL discovery completed');
          equal(i.getIndexRecoveryDiagnostics().url.restoreTiming.writerPages,1,'One page replayed with an admitted writer');
          equal(i.getIndexRecoveryDiagnostics().url.ownerCoverage,undefined,'Ordinary signature coverage needs no sample');
          equal((await db.readSnapshotMeta()).generation,active,'Earlier graph remains active');
          release();ok(await savedPreviewDeadline(writing,'Graph activation'),'Complete replacement');
          ok((await db.readSnapshotMeta()).generation!==active,'Committed graph activated');
          return true;
        }finally{release();db.writeSnapshot=write;q.close();}
      })()`));
    });
    await t.test('individually resolved URL owners outside the published Markdown graph are counted without extra discovery',async()=>{
      assert(await browser.evaluate(`(async()=>{
        const q=await savedPreviewUrlFixture('url-extra-owners','eager','page',true),i=q.index,f=q.f,vault=f.app.vault;
        const lookup=vault.getFileByPath,extras=new Map(),rows=[];
        try{
          for(let index=0;index<7;index++){
            const file=new ContributorFile('Extra-'+index+'.md');
            extras.set(file.path,file);
            rows.push({path:file.path,mtime:file.stat.mtime,size:file.stat.size,urls:index===0?q.body.urls:[],frontmatter:{},inlineFieldOccurrences:[]});
          }
          vault.getFileByPath=/** Simulate extra native files outside the Markdown enumeration. */ path=>extras.get(path)??lookup(path);
          ok(await i.indexedDb.putUrlOwners(rows),'Additional URL owners');
          const task=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'Hold the read page');
          q.releaseSources();
          ok((await savedPreviewDeadline(i.restorePersistedSnapshot([q.file.path]),'Graph preview')).restored,'Preview');
          await savedPreviewDeadline(i.waitForSnapshotHydration(),'Graph hydration',8000);
          equal([i.fullSnapshotHydrated,i.indexedMarkdownFileCount()],[true,1],'Full published Markdown baseline');
          f.work.reset();
          q.release();ok(await savedPreviewDeadline(task,'URL convergence'),'Covered listed files');
          const url=i.getIndexRecoveryDiagnostics().url,stats=url.restoreTiming;
          equal([url.restored,url.checked,url.liveOwners],[8,1,8],'No unproved retirement');
          equal([stats.graphChecks,stats.missingSignatures,stats.missingSignaturesWithLinks],[8,7,1],'Count unsupported signatures and their positive incidence');
          equal(url.ownerCoverage,{changed:0,omitted:0,listedBound:0,listedUnbound:0,listedMissing:0,listedOther:0,listedWithLinks:0,
            unlistedBound:0,unlistedUnbound:0,unlistedMissing:7,unlistedOther:0,unlistedWithLinks:1},'Direct lookup succeeds outside the host enumeration and graph');
          url.ownerCoverage.unlistedMissing=0;
          equal(i.getIndexRecoveryDiagnostics().url.ownerCoverage.unlistedMissing,7,'Counter snapshots are detached');
          equal([f.work.markdownEnumerations,f.work.fileEnumerations,url.reads],[2,0,0],'Only ordinary discovery and closure');
          return true;
        }finally{vault.getFileByPath=lookup;q.close();}
      })()`));
    });
    await t.test('missing URL signature checks distinguish an enumerated current binding and exclude changed owners within a fixed budget',/** Exercise a full URL cursor page and a short tail. */ async()=>{
      assert(await browser.evaluate(`(/** Use a genuine saved page lacking a signature and additional lookup-only files. */ async()=>{
        const q=await savedPreviewUrlFixture('url-owner-membership','eager'),i=q.index,f=q.f,vault=f.app.vault;
        const lookup=vault.getFileByPath,markdown=vault.getMarkdownFiles,extras=new Map(),rows=[];
        try{
          for(let index=0;index<67;index++){
            const file=new ContributorFile('Z-'+String(index).padStart(2,'0')+'.md');
            extras.set(file.path,file);
            rows.push({path:file.path,mtime:file.stat.mtime,size:file.stat.size,urls:[],frontmatter:{},inlineFieldOccurrences:[]});
          }
          vault.getFileByPath=/** The extra files are individually visible to the URL cursor. */ path=>extras.get(path)??lookup(path);
          ok(await i.indexedDb.putUrlOwners(rows),'Seed more missing owners than the diagnostic limit');
          const task=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'Hold the read page');
          q.releaseSources();
          ok((await savedPreviewDeadline(i.restorePersistedSnapshot([q.file.path]),'Graph preview')).restored,'Preview');
          await savedPreviewDeadline(i.waitForSnapshotHydration(),'Graph hydration',8000);
          ok(i.fullSnapshotHydrated&&i.state.pages.get(q.file.path)?.file===q.file&&!i.semanticFingerprints.has(q.file.path),
            'A saved page can still be bound when its signature is absent');
          f.work.reset();
          vault.getMarkdownFiles=/** Substitute one native identity after replay and list another previously omitted owner. */ function(){
            const files=markdown.call(this);
            if(f.work.markdownEnumerations===1)extras.set('Z-00.md',new ContributorFile('Z-00.md'));
            return [...files,extras.get('Z-01.md')];
          };
          q.release();ok(await savedPreviewDeadline(task,'URL convergence'),'No change to URL readiness');
          const url=i.getIndexRecoveryDiagnostics().url;
          equal([url.restoreTiming.missingSignatures,url.checked,url.liveOwners],[68,2,68],'No owner is retired by the diagnostic');
          equal(url.ownerCoverage,{changed:1,omitted:4,listedBound:1,listedUnbound:0,listedMissing:1,listedOther:0,listedWithLinks:1,
            unlistedBound:0,unlistedUnbound:0,unlistedMissing:61,unlistedOther:0,unlistedWithLinks:0},'Stale owner excluded, linked bound owner distinguished');
          equal([f.work.markdownEnumerations,f.work.fileEnumerations,url.reads],[2,0,0],'No new discovery or body work');
          ok(!i.urlSignatureSample,'No native references survive discovery');
          return true;
        }finally{vault.getFileByPath=lookup;vault.getMarkdownFiles=markdown;q.close();}
      })()`));
    });
    await t.test('an incomplete final Markdown check cannot classify unlisted URL owners',/** Preserve the original URL coverage gate. */ async()=>{
      assert(await browser.evaluate(`(/** Interrupt the last enumeration after a complete cached URL publication. */ async()=>{
        const q=await savedPreviewUrlFixture('url-owner-incomplete','eager'),i=q.index,f=q.f,vault=f.app.vault;
        const markdown=vault.getMarkdownFiles;
        try{
          const task=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'Hold the read page');
          q.releaseSources();
          ok((await savedPreviewDeadline(i.restorePersistedSnapshot([q.file.path]),'Graph preview')).restored,'Preview');
          await savedPreviewDeadline(i.waitForSnapshotHydration(),'Graph hydration',8000);
          f.work.reset();
          vault.getMarkdownFiles=/** A newly listed note prevents the closure check from visiting the observed owner. */ function(){
            const files=markdown.call(this);
            return f.work.markdownEnumerations===2?[f.add('New.md'),...files]:files;
          };
          q.release();equal(await savedPreviewDeadline(task,'URL convergence'),false,'Required native discovery stays incomplete');
          const url=i.getIndexRecoveryDiagnostics().url;
          equal([url.restoreTiming.missingSignatures,url.checked,f.work.markdownEnumerations],[1,1,2],'One cached owner was observed');
          ok(!url.ownerCoverage&&!i.urlSignatureSample,'No partial receipt or retained sample');
          return true;
        }finally{vault.getMarkdownFiles=markdown;q.close();}
      })()`));
    });
    await t.test('a same-stat source publication preceding native notification wins over an older completed URL cursor',async()=>{
      assert(await browser.evaluate(`(async()=>{
        const q=await savedPreviewUrlFixture('url-source-current','eager','page',true),i=q.index,f=q.f,file=q.file;
        const target='https://bound.example/saved-preview',text=f.texts.get(file.path).replace(q.target,target);
        try{
          const task=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'Hold old URL owner');
          equal(text.length,file.stat.size,'Same length edit');
          f.texts.set(file.path,text);
          await savedPreviewDeadline(i.refreshUrlOwner(file.path,false,undefined,{file,revision:{path:file.path,mtime:file.stat.mtime,size:file.stat.size},
            body:sourceModules.parseBodyMetadata(text)},false,true),'Exact new source body');
          ok(i.getNeighborhood(target)?.parents.some(item=>item.page.path===file.path),'New URL visible');
          q.release();ok(await savedPreviewDeadline(task,'Delayed URL cursor'),'Discovery');
          ok(i.getNeighborhood(target)?.parents.some(item=>item.page.path===file.path),'Newer URL still visible');
          ok(!i.getNeighborhood(q.target)?.parents.some(item=>item.page.path===file.path),'No stale edge');
          const url=i.getIndexRecoveryDiagnostics().url;
          equal([url.restoreTiming.alreadyPresent,url.restoreTiming.liveSkips,url.restored,url.reads],[1,1,0,0],'One live publication covers discovery');
          return true;
        }finally{q.close();}
      })()`));
    });
    for (const finalLink of [true,false]) {
      await t.test(`completed URL edits survive late cache replay and two restarts (${finalLink?'replace':'remove'})`,async()=>{
        assert(await browser.evaluate(`(async()=>{
          const q=await savedPreviewUrlFixture('url-durable-edit-${finalLink}','eager','page',true),i=q.index,f=q.f,path=q.file.path;
          const first='https://edit.example/first',next='https://edit.example/other';
          /** Check both incoming presentation and the independent URL graph after each change. */
          const check=(reader,expected)=>{
            for(const target of [q.target,first,next]){
              equal(Boolean(reader.getNeighborhood(target)?.parents.some(item=>item.page.path===path)),target===expected,'Composed edge '+target);
              equal(Boolean(reader.publishedUrlState.pages.get(path)?.neighbours.has(target)),target===expected,'Stored edge '+target);
            }
          };
          /** A real parse and write occurs before the stale URL cursor is released. */
          const edit=async(target)=>{
            const text=target?'[Label]('+target+')':'No links remain';
            f.texts.set(path,text);q.file.stat.size=text.length;q.file.stat.mtime++;
            await savedPreviewDeadline(i.refreshUrlOwner(path),'Changed URL owner');
            check(i,target);
          };
          try{
            const task=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'Hold acquired URL page');
            ok((await savedPreviewDeadline(i.restorePersistedSnapshot([path]),'Saved graph preview')).restored,'Graph preview');
            await edit(null);await edit(first);await edit(next);
            if(!${finalLink})await edit(null);
            const expected=${finalLink}?next:null;
            q.release();ok(await savedPreviewDeadline(task,'Stale replay'),'Discovery complete');
            check(i,expected);equal(i.getUrlIndexProgress().restored,0,'Stale entry skipped');
            equal(i.getIndexRecoveryDiagnostics().url.restoreTiming.liveSkips,1,'Live edit owned the change');
            i.destroy();
            for(let attempt=1;attempt<=2;attempt++){
              const reader=new sourceModules.GraphIndex(q.plugin,f.app);
              try{
                ok(await savedPreviewDeadline(reader.startBackgroundUrlIndex(),'Restart '+attempt),'URL coverage');
                const p=reader.getUrlIndexProgress();
                equal([p.restored,p.reads,p.cacheWritesFailed],[1,0,0],'Must reuse the newer durable owner on restart '+attempt);
                check(reader,expected);
              }finally{reader.destroy();}
            }
            return true;
          }finally{q.close();}
        })()`));
      });
    }
    await t.test('early foreground publications retry ahead of held URL replay while preview and visible work remain usable',/** Exercise a genuine shared URL task and both fresh-attempt publication fences. */ async()=>{
      assert(await browser.evaluate(`(/** Hold real completed storage work without changing scheduler admission. */ async()=>{
        const q=await savedPreviewUrlFixture('preview-fresh-attempt-url','eager','page',true),i=q.index,open=i.indexedDb.open;
        let enter,release,held=false;
        const entered=new Promise(/** Report first full-page read. */ resolve=>enter=resolve),gate=new Promise(/** Retain independent graph-reader cleanup. */ resolve=>release=resolve);
        i.indexedDb.open=/** Preserve the actual connection while pausing only this first graph candidate. */ async function(...args){const db=await open.apply(this,args);if(!held&&i.getSnapshotHydrationDiagnostics().phase==='pages'){held=true;enter();await gate;}return db;};
        try{
          const discovery=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'Real URL reader');const shared=i.restoreUrlIndex();
          const restore=i.restorePersistedSnapshot(['Hub.md']);await savedPreviewDeadline(entered,'First graph candidate');q.releaseSources();
          equal((await savedPreviewDeadline(i.patchMarkdownPaths(['Hub.md'],{useDurableCache:true}),'First current file')).outcome,'patched','Ordinary file publication');
          equal((await savedPreviewDeadline(i.withForegroundPriority(/** Run actual source work at its existing visible-change priority. */ ()=>i.patchMarkdownPaths(['Hub.md'],{useDurableCache:true,forceRecompile:true}),2),'Foreground during held P4 candidate')).outcome,'patched','Visible source work never joins URL/retry work');
          release();ok((await savedPreviewDeadline(restore,'Independent saved preview')).restored,'Saved preview remains available');
          equal(i.getUrlIndexProgress().complete,false,'Graph retry cannot certify the still-held URL inventory');
          equal(i.restoreUrlIndex(),shared,'Shared URL task is not replaced by graph retry');
          ok((await savedPreviewDeadline(i.waitForSnapshotHydration(),'Fresh graph attempt',8000)).restored,'Fresh graph candidate completes');
          equal(i.getSnapshotHydrationDiagnostics().attempts,2,'One fresh Eager graph attempt starts ahead of optional URL I/O');
          equal(i.fullSnapshotHydrated,true,'Saved complete graph retained');equal(i.getSnapshotHydrationDiagnostics().attempts,2,'Only one fresh candidate');
          equal(i.getUrlIndexProgress().complete,false,'Fresh primary graph completes while optional URL replay is still held');
          q.release();ok(await savedPreviewDeadline(discovery,'URL convergence'),'Healthy URL owner completes');
          equal(i.get(q.target).aliases,['Saved body URL'],'URL vocabulary survives');
          equal(q.f.reads.length,0,'No duplicate body acquisition');equal(q.f.parses.length,0,'No duplicate parse');return true;
        }finally{release();i.indexedDb.open=open;q.close();}
      })()`));
    });
    for(const mode of ['eager','on-demand'])for(const phase of ['page','publication','compiler']){
      await t.test(`${mode}: valid preview precedes held URL ${phase}, then converges`,async()=>{
        assert(await browser.evaluate(`(async()=>{
          const q=await savedPreviewUrlFixture('preview-independent-${mode}-${phase}','${mode}','${phase}'),i=q.index;
          try{
            const discovery=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'URL hold');const shared=i.restoreUrlIndex();
            await i.primePhysicalSearchCatalog();ok(i.search('Hub',10,'vault-files').some(page=>page.path==='Hub.md'),'Physical search remains usable');
            const result=await savedPreviewDeadline(i.restorePersistedSnapshot(['Hub.md']),'Saved graph preview');
            ok(result.restored&&result.partial,'Bounded saved preview');ok(i.state.pages.get('Hub.md').neighbours.has(q.target),'Saved body-only edge');
            equal(i.getUrlIndexProgress().complete,false,'Preview cannot certify URL inventory');equal(i.sourceAcquisition.hasSemanticDependencies(),false,'Unrelated source gate remains held');
            equal(i.isSemanticWriteReady('Hub.md',q.target),false,'Saved readability cannot grant write authority');equal(i.restoreUrlIndex(),shared,'One shared URL task');
            q.release();ok(await savedPreviewDeadline(discovery,'URL completion'),'URL discovery converges');
            if('${mode}'==='eager')ok((await savedPreviewDeadline(i.waitForSnapshotHydration(),'Full hydration',8000)).restored,'Optional full hydration');
            equal(i.get(q.target).aliases,['Saved body URL'],'Final exact vocabulary');ok(i.getNeighborhood(q.target).parents.some(item=>item.page.path==='Hub.md'),'Final positive incidence');
            equal(q.f.reads.length,0,'Warm cross-lane body reads');equal(q.f.parses.length,0,'Warm cross-lane parses');return true;
          }finally{q.close();}
        })()`));
      });
    }
    for(const mode of ['eager','on-demand']){
      for(const damage of ['missing','corrupt']){
        await t.test(`${mode}: ${damage} snapshot never borrows URL progress as saved/source authority`,async()=>{
          assert(await browser.evaluate(`(async()=>{
            const q=await savedPreviewUrlFixture('preview-damage-${mode}-${damage}','${mode}'),i=q.index;
            try{
              const db=await q.f.cache.open();await edit(db,['meta'],tx=>{const store=tx.objectStore('meta');store.delete('checkpoint');if('${damage}'==='missing')store.delete('active');else store.put({key:'active',schema:-1,generation:'invalid'});});
              const discovery=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'URL hold');
              let settled=false;const task=i.restorePersistedSnapshot(['Hub.md']).then(result=>{settled=true;return result;});
              await new Promise(resolve=>setTimeout(resolve,30));
              if('${mode}'==='on-demand'){equal(settled,true,'Finite failed preview settles independently');equal((await task).restored,false,'No invented saved graph');}
              equal(i.fullSnapshotHydrated,false,'No complete graph certification');equal(i.isSemanticWriteReady('Hub.md',q.target),false,'No borrowed write authority');
              equal(i.getUrlIndexProgress().complete,false,'URL gate remains unresolved');i.destroy();equal((await savedPreviewDeadline(task,'Failed/retired graph request')).restored,false,'No invalid snapshot accepted');
              equal(await discovery,false,'Retired inventory');q.release();return true;
            }finally{q.close();}
          })()`));
        });
      }
      await t.test(`${mode}: replacement strategy starts independently while old URL/catalog callbacks remain held`,async()=>{
        assert(await browser.evaluate(`(async()=>{
          const q=await savedPreviewUrlFixture('preview-transfer-${mode}','${mode}'),old=q.index,catalog=old.indexedDb.readSnapshotCatalog,open=old.indexedDb.open;let next,release,entered,lateOpens=0,retired=false;
          const gate=new Promise(resolve=>release=resolve),entry=new Promise(resolve=>entered=resolve);
          old.indexedDb.open=function(...args){if(retired)lateOpens++;return open.apply(this,args);};
          try{
            const discovery=old.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'Old URL page');
            old.indexedDb.readSnapshotCatalog=async function(...args){const value=await catalog.apply(this,args);entered();await gate;return value;};
            const previous=old.restorePersistedSnapshot(['Hub.md']);await savedPreviewDeadline(entry,'Old catalog');old.destroy();retired=true;
            equal((await previous).restored,false,'Old strategy public wait retired');equal(await discovery,false,'Old strategy URL owner retired');
            q.settings.indexingMode='${mode}'==='eager'?'on-demand':'eager';next=new sourceModules.GraphIndex(q.plugin,q.f.app);next.scheduleOrphanCleanup=()=>{};
            equal(next.isOnDemandMode(),q.settings.indexingMode==='on-demand','Actual replacement strategy');
            ok((await savedPreviewDeadline(next.restorePersistedSnapshot(['Hub.md']),'Replacement saved preview')).restored,'Replacement preview');await savedPreviewDeadline(next.restoreUrlIndex(),'Replacement URL replay');
            release();q.release();await new Promise(resolve=>setTimeout(resolve,30));
            equal(old.state.pages.size,0,'Old state remains released');equal(lateOpens,0,'Old strategy cannot reopen storage');
            equal(next.get(q.target).aliases,['Saved body URL'],'Replacement retains current URL vocabulary');return true;
          }finally{release();old.indexedDb.readSnapshotCatalog=catalog;old.indexedDb.open=open;next?.destroy();q.close();}
        })()`));
      });
      await t.test(`${mode}: aborted real URL cache transaction does not fail saved preview`,async()=>{
        assert(await browser.evaluate(`(async()=>{
          const q=await savedPreviewUrlFixture('preview-url-failure-${mode}','${mode}'),i=q.index,transaction=i.indexedDb.openTransaction;let aborted=0;
          try{
            i.indexedDb.openTransaction=function(db,stores,mode){const tx=transaction.call(this,db,stores,mode);if(mode==='readonly'&&[stores].flat().includes('urlOwners')){aborted++;tx.abort();}return tx;};
            const preview=await savedPreviewDeadline(i.restorePersistedSnapshot(['Hub.md']),'Saved preview after actual URL transaction abort');
            ok(preview.restored,'Independent graph preview');equal(await i.restoreUrlIndex(),false,'URL cache failure retained');equal(i.urlCacheAvailable,false,'URL availability remains separate');equal(aborted,1,'Actual URL transaction aborted');
            equal(i.isSemanticWriteReady('Hub.md',q.target),false,'Cache failure cannot bypass source authority');return true;
          }finally{i.indexedDb.openTransaction=transaction;q.close();}
        })()`));
      });
      for(const mutation of ['same-stat','rename','delete']){
        await t.test(`${mode}: ${mutation} during held cache replay cannot resurrect old URL incidence`,async()=>{
          assert(await browser.evaluate(`(async()=>{
            const q=await savedPreviewUrlFixture('preview-event-${mode}-${mutation}','${mode}'),i=q.index,f=q.f,path=q.file.path,next='https://changed.example/current';let revision=0;
            q.plugin.getIndexSourceRevision=()=>revision;
            try{
              const discovery=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'URL page');
              ok((await savedPreviewDeadline(i.restorePersistedSnapshot([path]),'Saved preview')).restored,'Saved preview');
              revision++;
              if('${mutation}'==='delete'){
                f.files.delete(path);i.updateHostFileAvailability(path);await savedPreviewDeadline(i.refreshUrlOwner(path),'Deleted owner');
              }else{
                const text='[Current label]('+next+')',body=sourceModules.parseBodyMetadata(text);let currentPath=path;
                if('${mutation}'==='rename'){
                  currentPath='Renamed.md';f.files.delete(path);q.file.path=currentPath;q.file.name=currentPath;q.file.basename='Renamed';f.files.set(currentPath,q.file);
                  const metadata=f.metadata.get(path);f.metadata.delete(path);f.metadata.set(currentPath,metadata);
                  i.updateHostFileAvailability(path,q.file);await savedPreviewDeadline(i.refreshUrlOwner(path),'Retired old coordinates');
                }
                f.texts.set(currentPath,text);
                await savedPreviewDeadline(i.refreshUrlOwner(currentPath,true,undefined,{file:q.file,revision:{path:currentPath,mtime:q.file.stat.mtime,size:q.file.stat.size},body,frontmatter:{}}),'Current URL publication');
                ok(i.get(next)?.neighbours.has(currentPath),'Current positive incidence before stale cache release');
              }
              q.release();ok(await savedPreviewDeadline(discovery,'URL convergence'),'URL inventory');
              if('${mode}'==='eager')await savedPreviewDeadline(i.waitForSnapshotHydration(),'Late graph hydration',8000);
              const old=i.getNeighborhood(q.target);ok(!old||!['parents','children','leftFriends','rightFriends','siblings'].some(role=>old[role].some(item=>item.page.path===path)),'Stale cached incidence cannot return through the composed reader');
              equal(i.urlRestoredOwners,0,'Retired cache record is never certified');
              if('${mutation}'==='delete')equal(i.urlOwners.size,0,'Deleted owner absent');else {
                const currentPath='${mutation}'==='rename'?'Renamed.md':path;
                ok(i.get(next)?.neighbours.has(currentPath),'Current incidence survives late cache');ok(i.getNeighborhood(next).parents.some(item=>item.page.path===currentPath),'Composed current incidence after optional promotion');
                ok(i.search('Current label',10).some(page=>page.path===next),'Late full search cannot erase new URL vocabulary');
              }
              return true;
            }finally{q.close();}
          })()`));
        });
      }
      await t.test(`${mode}: rapid preview supersession keeps shared URL replay and rejects late graph work`,async()=>{
        assert(await browser.evaluate(`(async()=>{
          const q=await savedPreviewUrlFixture('preview-superseded-${mode}','${mode}'),i=q.index;let release,releaseForeground,foreground;
          const pages=i.indexedDb.getPages,gate=new Promise(resolve=>release=resolve);let entered,held=false;const entry=new Promise(resolve=>entered=resolve);
          try{
            const discovery=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'URL hold');const shared=i.restoreUrlIndex();
            i.indexedDb.getPages=async function(...args){const value=await pages.apply(this,args);if(!held){held=true;entered();await gate;}return value;};
            const old=i.restorePersistedSnapshot(['Hub.md']);await savedPreviewDeadline(entry,'Old preview pages');
            // Hold genuine higher-priority local work. Eager URL inventory no longer freezes a
            // healthy latest full candidate; this isolates rejection of the obsolete preview.
            const local=new Promise(/** Own this foreground request independently of both readers. */ resolve=>releaseForeground=resolve);
            foreground=i.withForegroundPriority(/** Keep P4 private while the obsolete preview is released. */ ()=>local,1);
            const latest=i.restorePersistedSnapshot([q.target]);equal((await savedPreviewDeadline(old,'Superseded public wait')).restored,false,'Old public wait retired');
            ok((await savedPreviewDeadline(latest,'Newest URL-center preview')).restored,'Newest cached URL center');equal(i.restoreUrlIndex(),shared,'URL owner remains shared');
            const state=i.state,revision=i.publicationRevision;release();await new Promise(resolve=>setTimeout(resolve,20));
            equal(i.state===state,true,'Late preview cannot replace current state');equal(i.publicationRevision,revision,'Late preview cannot publish');
            releaseForeground();await foreground;q.release();ok(await savedPreviewDeadline(discovery,'URL continuation'),'Healthy shared URL work continues');return true;
          }finally{releaseForeground?.();if(foreground)await foreground;release();i.indexedDb.getPages=pages;q.close();}
        })()`));
      });
      for(const retirement of ['destroy','purge'])for(const phase of ['catalog','preview']){
        await t.test(`${mode}: ${retirement} retires held URL and ${phase} without late reopen`,async()=>{
          assert(await browser.evaluate(`(async()=>{
            const q=await savedPreviewUrlFixture('preview-retire-${mode}-${retirement}-${phase}','${mode}'),i=q.index;let release,entered,held=false,retired=false,lateOpens=0;const stacks=[];
            const gate=new Promise(resolve=>release=resolve),entry=new Promise(resolve=>entered=resolve),key='${phase}'==='catalog'?'readSnapshotCatalog':'getPages',original=i.indexedDb[key],open=i.indexedDb.open;
            i.indexedDb.open=function(...args){if(retired){lateOpens++;stacks.push(Error().stack);}return open.apply(this,args);};
            try{
              const discovery=i.startBackgroundUrlIndex();await savedPreviewDeadline(q.entered,'URL hold');const shared=i.restoreUrlIndex();
              i.indexedDb[key]=async function(...args){const value=await original.apply(this,args);if(!held){held=true;entered();await gate;}return value;};
              const restore=i.restorePersistedSnapshot(['Hub.md']);await savedPreviewDeadline(entry,'Graph hold');
              if('${retirement}'==='destroy')i.destroy();else ok(await i.purgePersistentIndexCache(),'Purge completes');retired=true;
              equal((await savedPreviewDeadline(restore,'Retired public wait')).restored,false,'Retired graph wait');equal(await shared,false,'Retired shared URL');equal(await discovery,false,'Retired discovery');
              const state=i.state,revision=i.publicationRevision,diagnostics=JSON.stringify(i.getSnapshotHydrationDiagnostics());
              release();q.release();await new Promise(resolve=>setTimeout(resolve,30));
              equal(i.state===state,true,'No late state');equal(i.publicationRevision,revision,'No late publication');equal(JSON.stringify(i.getSnapshotHydrationDiagnostics()),diagnostics,'No late terminal rewrite');
              equal(lateOpens,0,'No late storage reopen '+stacks.join(' | '));equal(i.getWorkPriorityDiagnostics().active,[0,0,0,0,0],'No retained leases');return true;
            }finally{release();i.indexedDb[key]=original;i.indexedDb.open=open;q.close();}
          })()`));
        });
      }
    }
  }finally{await browser.cleanup();}
});
