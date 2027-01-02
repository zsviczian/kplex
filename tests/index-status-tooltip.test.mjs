/** Exercise passive status projection, localized recovery attempts, CSS pacing and shared gestures
 * without starting graph work. The tooltip and accessible name read the same live facts. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {build} from 'esbuild';
import ts from 'typescript';
import {browserBundle,chromiumHarness} from './support/browserTypeScript.mjs';

const runtime={performance};
new Function('window',await browserBundle(['src/lang/index.ts','src/adapters/obsidian/startupDiagnostics.ts','src/adapters/obsidian/indexPathPolicy.ts']))(runtime);
const {createTranslator,StartupDiagnostics}=runtime.sourceModules;

const source=ts.createSourceFile('App.tsx',readFileSync('src/ui/App.tsx','utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
const component=source.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='IndexStatusIndicator');
const details=source.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='IndexStatusDetails');
assert(component,'Actual status component required');
const statusHook=source.statements.find(node=>ts.isFunctionDeclaration(node)&&node.name?.text==='useIndexStatus');
assert(statusHook,'Actual status subscription hook required');
const main=ts.createSourceFile('main.ts',readFileSync('src/main.ts','utf8'),ts.ScriptTarget.Latest,true);
const plugin=main.statements.find(node=>ts.isClassDeclaration(node)&&node.name?.text==='KplexPlugin');
const statusMethods=['computeIndexStatusFacts','getIndexStatus','notifyIndexStatus','notifyStartupProgress','isAutomaticBuildRetryBlocked'].map(name=>{
 const method=plugin.members.find(node=>ts.isMethodDeclaration(node)&&node.name?.getText(main)===name);assert(method,name);return method.getText(main);
});
const StatusProbe=new Function('window','filterIndexFiles',ts.transpileModule('class StatusProbe {'+statusMethods.join('\n')+'}',{compilerOptions:{target:ts.ScriptTarget.ES2021}}).outputText+';return StatusProbe;')({performance},runtime.sourceModules.indexedFiles);
const stylesheet=readFileSync('styles.css','utf8');
const bundle=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import React,{useRef,useState,useEffect,useId} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {DoubleTapGesture} from './src/ui/components/DoubleTapGesture';
import {installKplexLongPressTooltips,KPLEX_CONTROL_LONG_PRESS_EVENT} from './src/ui/LongPressTooltip';
${component.getText(source)}
${details.getText(source)}
window.renderDetails=(status,available)=>flushSync(()=>statusRoot.render(<>
  <IndexStatusIndicator status={status} available={available} open={false} onHoverStart={()=>{}} onHoverEnd={()=>{}} onToggle={()=>{}}/>
  <IndexStatusDetails status={status} available={available}/></>));
${statusHook.getText(source)}
export {IndexStatusIndicator};
function Fixture(){const ref=useRef(null),[open,setOpen]=useState(false),[summary,setSummary]=useState(0);useEffect(()=>installKplexLongPressTooltips(document),[]);return <main data-kplex-tooltip-scope><IndexStatusIndicator status={{upToDate:false,effortPercent:100,phase:'incomplete',label:'Relationship data is incomplete'}} indicatorRef={ref} open={open} onHoverStart={()=>setOpen(true)} onHoverEnd={()=>setOpen(false)} onToggle={()=>{setOpen(false);setSummary(value=>value+1)}}/>{open&&<aside data-status-callout>Relationship data is incomplete</aside>}<output data-summary>{summary}</output></main>}
window.mountStatus=()=>{document.body.innerHTML='<div id="fixture"></div>';window.statusRoot=createRoot(document.getElementById('fixture'));flushSync(()=>window.statusRoot.render(<Fixture/>))};
window.renderActivityStatus=(activeWork,cacheSavePending=false,effortPercent=100)=>{if(!window.statusRoot){document.body.innerHTML='<div id="fixture"></div>';window.statusRoot=createRoot(document.getElementById('fixture'))}flushSync(()=>window.statusRoot.render(<IndexStatusIndicator status={{upToDate:true,activeWork,cacheSavePending,effortPercent,phase:'ready',label:activeWork?'Validating note metadata':cacheSavePending?'Index ready; cache save pending':'Index ready'}} open={false} onHoverStart={()=>{}} onHoverEnd={()=>{}} onToggle={()=>{}}/>))};
function SubscribedFixture({plugin}){const status=useIndexStatus(plugin,plugin.leaf);return <IndexStatusIndicator status={status} open={false} onHoverStart={()=>{}} onHoverEnd={()=>{}} onToggle={()=>{}}/>}
window.mountSubscribedStatus=()=>{
 let current={upToDate:true,activeWork:true,cacheSavePending:false,effortPercent:100,phase:'ready',label:'Loading cached web links',indexedFiles:1,totalFiles:1},visible=true;
 const listeners=new Set(),subscribe=listener=>{const registration=()=>listener();listeners.add(registration);return()=>listeners.delete(registration)};
 const plugin={leaf:{},getIndexStatus:()=>current,isKplexLeafVisible:()=>visible,subscribeIndexStatus:subscribe,subscribeKplexVisibility:subscribe,index:{subscribe,subscribePresentation:subscribe}};
 document.body.innerHTML='<div id="fixture"></div>';window.statusRoot=createRoot(document.getElementById('fixture'));flushSync(()=>statusRoot.render(<SubscribedFixture plugin={plugin}/>));
 window.interruptHiddenStatus=()=>{visible=false;current={...current,upToDate:false,activeWork:false,phase:'incomplete',label:'Interrupted'};flushSync(()=>{for(const listener of listeners)listener()})};
 window.updateSubscribedStatus=(active,pending,hidden,effortPercent=100)=>{visible=!hidden;current={...current,activeWork:active,cacheSavePending:pending,effortPercent,label:active?'Loading cached web links':pending?'Index ready; cache save pending':'Index ready'};flushSync(()=>{for(const listener of listeners)listener()})};window.statusListenerCount=()=>listeners.size;
};
`},write:false,bundle:true,format:'iife',globalName:'sourceModules',platform:'browser'});

/** The coordinator may try to join an active pass many times before any compiler starts. */
function statusOwner() {
 const owner=new StatusProbe(), transitions=[];
 Object.assign(owner,{initialIndexComplete:false,indexPreparationAdmitted:true,indexDirty:true,cachedMarkdownFileCount:12529,
  rebuildTask:null,rebuildTimer:null,translator:(key,params)=>params?.activity?params.activity+' '+params.percent+'%':key,
  supportEvents:{record:(_event,{phase})=>transitions.push(phase)},indexStatusListeners:new Set(),
  app:{vault:{getMarkdownFiles:assert.fail}},index:{
   isOnDemandMode:()=>false,hasPendingSnapshotHydration:()=>false,hasPendingSemanticPreparation:()=>false,
   isCheckpointSaving:()=>false,indexedMarkdownFileCount:()=>12529,hasIncrementalRestorePatch:()=>false,
   hasPendingSearchVocabulary:()=>false,getActiveGraphBuildPhase:()=>null,
   getUrlIndexProgress:()=>({active:false}),getSnapshotPersistenceDiagnostics:()=>({})}});
 return {owner,transitions};
}

test('diagnostics distinguish missing semantic coverage from unavailable counts and clear the reason on recovery',()=>{
 const {owner}=statusOwner();
 Object.assign(owner,{initialIndexComplete:true,indexDirty:false});
 const facts=()=>owner.computeIndexStatusFacts(12538,false);
 owner.index.hasPendingSemanticPreparation=()=>true;
 assert.equal(facts().incompleteReason,'semantic-scope');
 assert.equal(owner.getIndexStatus().label,'index.statusRelationshipIncomplete');
 owner.index.hasPendingSemanticPreparation=()=>false;
 owner.index.hasUnavailableLocalCounts=()=>true;
 assert.equal(facts().incompleteReason,'local-counts');
 owner.index.hasUnavailableLocalCounts=()=>false;
 assert.equal(facts().phase,'ready');
 assert.equal(facts().incompleteReason,undefined);
});

test('a retired change cannot strand a current index behind a leftover debounce',()=>{
 const {owner,transitions}=statusOwner();
 Object.assign(owner,{initialIndexComplete:true,rebuildTimer:42});
 owner.notifyIndexStatus();
 assert.equal(owner.getIndexStatus().label,'index.changesQueued');
 owner.indexDirty=false;
 owner.notifyIndexStatus();
 assert.equal(owner.getIndexStatus().upToDate,true);
 owner.rebuildTimer=null;
 owner.notifyIndexStatus();
 assert.deepEqual(transitions,['updating','ready']);
 owner.index.hasPendingSourceAuthority=()=>true;
 assert.equal(owner.getIndexStatus().upToDate,false);
 assert.equal(owner.getIndexStatus().label,'index.waitingValidation');
});

test('settlement clears a direct presentation update even if throttling hid the intermediate coordinator event',()=>{
 const {owner,transitions}=statusOwner();
 Object.assign(owner,{initialIndexComplete:true,indexDirty:false});
 let pending=false,shown;
 owner.index.hasPendingSourceAuthority=()=>pending;
 const refresh=()=>{shown=owner.getIndexStatus().label};
 owner.indexStatusListeners.add(refresh);
 owner.notifyStartupProgress(true);
 const ready=shown;
 pending=true;
 refresh(); // useIndexStatus also listens directly to graph and presentation events.
 assert.equal(shown,'index.waitingValidation');
 owner.notifyStartupProgress();
 pending=false;
 owner.notifyStartupProgress(true);
 assert.equal(shown,ready);
 assert.deepEqual(transitions,['ready'],'No artificial phase churn');
});

test('a stopped full build names the interruption and can resume only for a changed input',()=>{
 const {owner}=statusOwner();
 Object.assign(owner,{initialIndexComplete:true,indexDirtyRevision:5});
 let topology=2,policy=1,active=false;
 Object.assign(owner.index,{getHostStructuralRevision:()=>topology,getSemanticPolicyRevision:()=>policy,
  hasReusableSourceInventory:()=>true,hasActiveSourcePreparation:()=>active});
 owner.incompleteAutomaticBuild={index:owner.index,revision:5,sourceReady:true,startupTopology:null,warmTopology:2,policyRevision:1};
 const blocked=()=>owner.isAutomaticBuildRetryBlocked(owner.index);
 assert(blocked());
 const status=owner.getIndexStatus();
 assert.equal(status.phase,'incomplete');
 assert.equal(status.label,'index.buildInterrupted');
 assert(!status.upToDate&&!status.activeWork);
 owner.index.isWaitingForMetadata=()=>true;
 assert.equal(owner.getIndexStatus().label,'index.waitingMetadata');
 owner.index.isWaitingForMetadata=()=>false;
 policy++;
 assert(!blocked(),'a new ontology invalidated the previous attempt');
 assert.equal(owner.getIndexStatus().phase,'updating');
 owner.incompleteAutomaticBuild={...owner.incompleteAutomaticBuild,policyRevision:policy};
 assert(blocked(),'the same policy permits only one attempt');
 topology++;
 active=true;
 assert(blocked(),'a source pass still owns recovery');
 active=false;
 assert(!blocked(),'a later native topology can resume a warm build without a synthetic edit');
 owner.incompleteAutomaticBuild={...owner.incompleteAutomaticBuild,warmTopology:topology};
 assert(blocked());
 owner.indexDirtyRevision++;
 assert(!blocked());
});

test('deferred checks never advertise a graph rebuild or reset source progress',()=>{
 const {owner,transitions}=statusOwner();
 owner.index.hasActiveSourcePreparation=()=>true;
 owner.startupDiagnostics={progress:()=>({phase:'source-reconciliation',pass:1,processed:6400,total:12529})};
 let updates=0;owner.indexStatusListeners.add(()=>updates++);
 owner.notifyIndexStatus();
 for(let n=0;n<42;n++){
  owner.rebuildTask=Promise.resolve();owner.notifyIndexStatus();
  owner.rebuildTask=null;owner.notifyIndexStatus();
 }
 assert.deepEqual(transitions,['preparing']);assert.equal(updates,1);
 assert.equal(owner.getIndexStatus().label,'index.startupChecking 51%');
 assert.equal(owner.getIndexStatus().progressPercent,51);
 owner.index.getActiveGraphBuildPhase=()=> 'structure';owner.notifyIndexStatus();
 assert.deepEqual(transitions,['preparing','indexing']);
 assert.equal(owner.getIndexStatus().label,'index.preparingStructure\nindex.startupChecking 51%');
 assert.equal(owner.getIndexStatus().progressPercent,undefined);
 owner.index.getActiveGraphBuildPhase=()=> 'notes';
 owner.index.isBuilding=()=>true;
 owner.index.getBuildProgress=()=>({stage:'notes',processed:30,total:60});
 assert.equal(owner.getIndexStatus().label,'index.startupSemantics 50%\nindex.startupChecking 51%');
 assert.equal(owner.getIndexStatus().progressPercent,50);
 owner.index.getActiveGraphBuildPhase=()=>null;
 owner.index.hasActiveSourcePreparation=()=>false;
 assert.equal(owner.getIndexStatus().label,'index.statusPreparing','idle source counters are historical');
});

test('one interrupted check keeps its attempt number across metadata comparison and cache verification',
 /** Two comparisons retire before the first verification, which has its own fresh denominator. */ ()=>{
 const {owner,transitions}=statusOwner();
 const progress=new StartupDiagnostics();
 progress.begin(false);
 owner.translator=createTranslator('en');
 owner.startupDiagnostics=progress;
 owner.index.hasActiveSourcePreparation=()=>true;
 let updates=0;
 owner.indexStatusListeners.add(/** Record actual deliveries even when the displayed count repeats. */ ()=>updates++);
 for(let pass=1;pass<=3;pass++){
  if(pass>1)progress.setSourceRetry({pass,reason:'scope-changed'});
  progress.phase('source','host-metadata-comparison',4);
  progress.processed('source');
  owner.notifyIndexStatus();
  for(let n=0;n<27;n++)owner.notifyIndexStatus();
  assert.equal(updates,pass,'Only actual admissions, never joins, change the pass');
  const status=owner.getIndexStatus();
  assert.equal(status.label,'Validating note metadata — 1 / 4 notes (25%)'+
   (pass===1?'':'\nPass '+pass+' · The vault changed during the previous check'));
  assert.equal(status.progressPercent,25);
  assert(status.activeWork&&!status.hasIssue&&!status.upToDate);
  if(pass<3){
   progress.setSourceRetry(null);
   progress.stopActivityPhase('source');
   assert.equal(owner.getIndexStatus().progressPercent,undefined,'An admission wait cannot show the retired comparison');
  }
 }
 progress.phase('source','source-reconciliation',5);
 const restarted='\nPass 3 · The vault changed during the previous check';
 assert.equal(owner.getIndexStatus().label,'Verifying cached notes — 0 / 5 notes (0%)'+restarted);
 assert.equal(owner.getIndexStatus().progressPercent,0);
 progress.processed('source');
 owner.index.hasPendingSnapshotHydration=()=>true;
 owner.index.getSnapshotHydrationDiagnostics=()=>({phase:'relations'});
 progress.phase('hydration','relations');
 const overlap=owner.getIndexStatus();
 assert.equal(overlap.label,'Loading cached relationships\nVerifying cached notes — 1 / 5 notes (20%)'+restarted);
 assert.equal(overlap.progressPercent,undefined,'The leading activity has no denominator');
 owner.index.hasPendingSnapshotHydration=()=>false;
 progress.stopActivityPhase('source');
 progress.setSourceRetry(null);
 owner.index.hasActiveSourcePreparation=()=>false;
 owner.initialIndexComplete=true;owner.indexDirty=false;
 owner.index.getSnapshotPersistenceDiagnostics=()=>({pending:true});
 owner.notifyIndexStatus();
 const done=owner.getIndexStatus();
 assert.deepEqual(transitions,['preparing','ready']);
 assert(done.upToDate&&!done.activeWork&&!done.hasIssue&&done.cacheSavePending);
 assert.doesNotMatch(done.label,/Pass|previous check|Verifying/);
 progress.dispose();
});

test('active source recovery supersedes a prior incomplete adoption without granting readiness',
 /** Only a settled unsuccessful adoption may report a terminal failure. */ ()=>{
 const {owner}=statusOwner();
 owner.initialSourceIndexIncomplete=true;
 assert.equal(owner.getIndexStatus().phase,'incomplete');
 owner.index.hasActiveSourcePreparation=()=>true;
 owner.startupDiagnostics={progress:()=>({phase:'source-reconciliation',pass:2,processed:1,total:4}),
  sourceRetry:()=>({pass:2,reason:'retry'})};
 owner.translator=createTranslator('en');
 const current=owner.getIndexStatus();
 assert.equal(current.phase,'preparing');
 assert.equal(current.label,'Verifying cached notes — 1 / 4 notes (25%)\nPass 2 · The previous check did not finish');
 assert(current.activeWork&&!current.upToDate&&!current.hasIssue);
 owner.index.hasActiveSourcePreparation=()=>false;
 assert.equal(owner.getIndexStatus().phase,'incomplete','An unsuccessful retry remains visible');
});

test('a live retry explains why the pass restarted without replacing the activity meter',
 /** Show a native-metadata retry in the existing callout and accessible name across all catalogs. */ async()=>{
 const {owner}=statusOwner();
 owner.index.hasActiveSourcePreparation=()=>true;
 owner.startupDiagnostics={
  progress:/** Comparison phase numbering is independent from a retry of the full check. */ ()=>({phase:'host-metadata-comparison',pass:1,processed:1,total:4}),
  sourceRetry:/** Missing native metadata ended the preceding attempt. */ ()=>({pass:2,reason:'metadata'}),
 };
 const states=['en','de','es','fr','nl','ja','zh-TW','zh-CN','ru'].map(/** Project the host's actual translated text. */ language=>{
  owner.translator=createTranslator(language);
  return owner.getIndexStatus();
 });
 assert.equal(states[0].label,'Validating note metadata — 1 / 4 notes (25%)\nPass 2 · Note metadata was unavailable');
 assert.equal(new Set(states.map(/** Distinguish each translated retry explanation. */ state=>state.label.split('\n')[1])).size,9);
 const host=await chromiumHarness(bundle.outputFiles[0].text);
 try{
  assert(await host.evaluate(`(()=>{
   const style=document.createElement('style');style.textContent=${JSON.stringify(stylesheet)};document.head.append(style);
   mountStatus();
   document.querySelector('#fixture').style.width='210px';
   try{return ${JSON.stringify(states)}.every(status=>{
    renderDetails(status);
    const button=document.querySelector('button'),panel=document.querySelector('.kplex-index-status-details');
    const meter=panel.querySelector('progress'),[activity,retry]=status.label.split('\\n');
    return button.classList.contains('is-updating')&&document.getElementById(button.getAttribute('aria-labelledby')).textContent===status.label
     &&meter.position===.25&&meter.previousElementSibling.textContent===activity&&meter.nextElementSibling.textContent===retry
     &&retry.includes('2')&&!retry.includes('{')&&panel.scrollWidth<=panel.clientWidth;
   })}finally{statusRoot.unmount()}
  })()`));
 }finally{await host.cleanup()}
});

test('cache and source activities stay together and waiting for metadata never reports stale progress',()=>{
 const {owner}=statusOwner();
 owner.index.hasActiveSourcePreparation=()=>true;
 owner.index.hasPendingSnapshotHydration=()=>true;
 owner.index.getSnapshotHydrationDiagnostics=()=>({phase:'pages'});
 owner.startupDiagnostics={progress:lane=>lane==='source'?{phase:'host-metadata-comparison',processed:1,total:4}:{phase:'pages',processed:0,total:null}};
 assert.equal(owner.getIndexStatus().label,'index.startupPages\nindex.startupHostComparison 25%');
 owner.index.hasPendingSnapshotHydration=()=>false;
 owner.index.hasActiveSourcePreparation=()=>false;
 owner.index.isWaitingForMetadata=()=>true;
 owner.index.hasPendingSemanticPreparation=()=>true;
 owner.initialIndexComplete=true;owner.indexDirty=false;
 const pending=owner.getIndexStatus();
 assert.equal(pending.phase,'updating','a live metadata wait is not a terminal failure');
 assert.equal(pending.label,'index.waitingMetadata');
 assert.equal(pending.activeWork,false);assert.equal(pending.upToDate,false);
 owner.index.getUrlIndexProgress=()=>({active:true,total:4,processed:1});
 assert.equal(owner.getIndexStatus().label,'index.waitingMetadata\nindexing.urlsProgress');
 assert.equal(owner.getIndexStatus().activeWork,true);
});

test('waiting stays still and only a measured, labelled activity gets a meter',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);try{
  const result=await host.evaluate(`(()=>{
   const style=document.createElement('style');style.textContent=${JSON.stringify(stylesheet)};document.head.append(style);
   mountStatus();
   const status={phase:'preparing',activeWork:false,upToDate:false,label:'Waiting for Obsidian note metadata',effortPercent:100};
   renderDetails(status);
   const button=document.querySelector('button'),panel=document.querySelector('.kplex-index-status-details');
   const waiting=button.classList.contains('is-waiting')&&!button.getAnimations().length&&!panel.querySelector('progress');
   renderDetails({...status,activeWork:true,upToDate:true,progressPercent:0,label:'Checking 0%\\nSaving'},'Graph available');
   const meter=panel.querySelector('progress');
   const zero=meter.position===0&&meter.previousElementSibling.textContent==='Checking 0%'&&meter.nextElementSibling.textContent==='Saving'
    &&getComputedStyle(button,'::after').content!=='none'&&button.classList.contains('is-available');
   const name=document.getElementById(button.getAttribute('aria-labelledby')).textContent;
   renderDetails({...status,activeWork:true,label:'Checking 50%',progressPercent:50});
   const progress=meter.position;
   const coreStable=button.getAnimations().every(animation=>animation.effect.getKeyframes().every(frame=>frame.opacity===undefined));
   renderDetails(status);const removed=!panel.querySelector('progress')&&!button.getAnimations().length;
   statusRoot.unmount();return{waiting,zero,name,progress,coreStable,removed};
  })()`);
  assert.deepEqual(result,{waiting:true,zero:true,name:'Graph available\nChecking 0%\nSaving',progress:.5,coreStable:true,removed:true});
 }finally{await host.cleanup()}
});

test('passive status publishes live effort changes without source work and exempts startup and admitted saves',()=>{
 const owner=new StatusProbe();let notifications=0,saving=false;
 Object.assign(owner,{initialIndexComplete:true,indexPreparationAdmitted:true,cachedMarkdownFileCount:1,lastIndexForeground:false,
  settings:{backgroundIndexingEffort:50},translator:key=>key,indexStatusListeners:new Set([()=>notifications++]),
  supportEvents:{record:()=>{}},computeIndexStatusFacts:()=>({upToDate:true,phase:'ready',indexedFiles:1,totalFiles:1}),
  app:{vault:{getMarkdownFiles:assert.fail}},index:{isOnDemandMode:()=>false,getUrlIndexProgress:()=>({active:true,total:0,restored:1}),
   getSnapshotPersistenceDiagnostics:()=>({active:saving})}});
 assert.equal(owner.getIndexStatus().effortPercent,50);owner.notifyIndexStatus();assert.equal(notifications,1);
 owner.settings.backgroundIndexingEffort=25;owner.notifyIndexStatus();assert.equal(owner.getIndexStatus().effortPercent,25);
 assert.equal(notifications,2,'An effort-only change must publish even when activity labels are unchanged');
 owner.notifyIndexStatus();assert.equal(notifications,2,'Unchanged reads must not create render churn');
 owner.settings.backgroundIndexingEffort=0;assert.equal(owner.getIndexStatus().effortPercent,0);
 owner.lastIndexForeground=true;assert.equal(owner.getIndexStatus().effortPercent,100,'Focused work uses normal effort');
 owner.lastIndexForeground=false;owner.initialIndexComplete=false;assert.equal(owner.getIndexStatus().effortPercent,100,'Initial preparation is exempt');
 owner.initialIndexComplete=true;saving=true;assert.equal(owner.getIndexStatus().effortPercent,100,'An admitted cache save keeps running');
 saving=false;assert.equal(owner.getIndexStatus().effortPercent,0,'Optional work returns to its live pause after saving');
});

test('a failed source proof awaiting retry does not look active or ready',()=>{
 const {owner}=statusOwner();
 Object.assign(owner,{initialIndexComplete:true,indexDirty:false});
 owner.index.isSourceValidationIncomplete=()=>true;
 for(const pending of [true,false]){
  owner.index.hasPendingSourceAuthority=()=>pending;
  const status=owner.getIndexStatus();
  assert.equal(status.phase,'incomplete');
  assert.equal(status.label,'index.statusStartupIncomplete');
  assert(!status.activeWork&&!status.upToDate);
 }
 owner.index.isSourceValidationIncomplete=()=>false;
 assert(owner.getIndexStatus().upToDate);
});

test('a failed optional save or URL pass stays distinct from a healthy graph with a scheduled save',()=>{
 const {owner}=statusOwner();
 Object.assign(owner,{initialIndexComplete:true,indexDirty:false});
 let outcome='failed',pending=false;
 owner.index.getSnapshotPersistenceDiagnostics=()=>({writer:{outcome},pending});
 assert.equal(owner.getIndexStatus().label,'index.cacheSaveFailed');
 assert.equal(owner.getIndexStatus().hasIssue,true);
 outcome='unavailable';
 assert.equal(owner.getIndexStatus().hasIssue,true);
 outcome='cancelled';pending=true;
 assert.equal(owner.getIndexStatus().hasIssue,undefined);
 assert(owner.getIndexStatus().upToDate);
 owner.index.getUrlIndexProgress=()=>({active:false,failed:true});
 assert.equal(owner.getIndexStatus().hasIssue,true);
 assert.match(owner.getIndexStatus().label,/indexing.urlsIncomplete/);
});

test('indicator pulses amber with live effort, reserves red for problems and respects reduced motion in both locations',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);try{
  await host.evaluate(`(()=>{const style=document.createElement('style');style.textContent=${JSON.stringify(stylesheet)}+' :root {--color-red:rgb(190,20,30);--color-yellow:rgb(255,195,0);--color-green:rgb(20,180,30)}';document.head.append(style);mountSubscribedStatus();return true})()`);
  for(const toolbar of [false,true]){
   await host.evaluate(`document.getElementById('fixture').className=${JSON.stringify(toolbar?'kplex-topbar':'kplex-index-status-empty')}`);
   for(const [effort,period]of [[100,1],[50,2],[25,4],[10,10],[1,100],[0,null],[50,2],[100,1]]){
    const actual=await host.evaluate(`(()=>{updateSubscribedStatus(true,false,false,${effort});const button=document.querySelector('button'),style=getComputedStyle(button);return{duration:style.animationName==='none'?null:parseFloat(style.animationDuration),amber:style.backgroundColor==='rgb(255, 195, 0)',paused:button.classList.contains('is-paused'),animations:button.getAnimations().length}})()`);
    assert.deepEqual(actual,{duration:period,amber:true,paused:effort===0,animations:effort===0?0:1},'Live effort '+effort+' in '+(toolbar?'toolbar':'empty canvas'));
   }
  }
  await host.command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
  assert.equal(await host.evaluate(`getComputedStyle(document.querySelector('button')).animationName`),'none','Reduced motion overrides toolbar specificity');
  await host.evaluate(`updateSubscribedStatus(false,false,false,0)`);
  assert.equal(await host.evaluate(`getComputedStyle(document.querySelector('button')).backgroundColor`),'rgb(20, 180, 30)','Settled work remains green even at zero effort');
  for(const failure of [{phase:'incomplete',upToDate:false},{phase:'ready',upToDate:true,hasIssue:true}]){
   assert.equal(await host.evaluate(`(()=>{renderDetails({... ${JSON.stringify(failure)},label:'Interrupted',effortPercent:100,activeWork:false});return getComputedStyle(document.querySelector('button')).backgroundColor})()`),'rgb(190, 20, 30)');
  }
  await host.evaluate('statusRoot.unmount()');assert.equal(await host.evaluate('statusListenerCount()'),0);
 }finally{await host.cleanup();}
});

test('a terminal interruption replaces the last active status even while native geometry is hidden',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);try{
  assert(await host.evaluate(`(()=>{mountSubscribedStatus();interruptHiddenStatus();const changed=document.querySelector('button').classList.contains('is-incomplete');statusRoot.unmount();return changed})()`));
 }finally{await host.cleanup();}
});

test('a terminal status notification clears amber without navigation even when native geometry is hidden',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);try{
  assert.deepEqual(await host.evaluate(`(async()=>{mountSubscribedStatus();await new Promise(done=>setTimeout(done,30));const button=document.querySelector('button'),read=()=>({green:button.classList.contains('is-ready'),blinking:button.classList.contains('is-updating'),label:document.getElementById(button.getAttribute('aria-labelledby')).textContent});const active=read(),listeners=statusListenerCount();updateSubscribedStatus(false,true,true);const pending=read();updateSubscribedStatus(false,false,true);const saved=read();statusRoot.unmount();return{active,pending,saved,listeners,remaining:statusListenerCount()}})()`),
   {active:{green:false,blinking:true,label:'Loading cached web links'},pending:{green:true,blinking:false,label:'Index ready; cache save pending'},saved:{green:true,blinking:false,label:'Index ready'},listeners:4,remaining:0});
 }finally{await host.cleanup();}
});

test('status retains one callout, accessible naming, keyboard activation and touch summary gestures',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);
 try{
  const result=await host.evaluate(`(async()=>{mountStatus();const wait=ms=>new Promise(r=>setTimeout(r,ms));await wait(60);const button=document.querySelector('button'),read=()=>({callouts:document.querySelectorAll('[data-status-callout]').length,tooltips:document.querySelectorAll('.tooltip').length,summary:Number(document.querySelector('[data-summary]').textContent)}),fire=(type,extra={})=>button.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:1,isPrimary:true,pointerType:'touch',button:0,clientX:10,clientY:10,...extra}));const name=document.getElementById(button.getAttribute('aria-labelledby')).textContent,noLabel=!button.hasAttribute('aria-label')&&!button.hasAttribute('title');button.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));button.dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse',buttons:0}));await wait(720);const hover=read();button.dispatchEvent(new MouseEvent('mouseout',{bubbles:true,relatedTarget:document.body}));await wait(40);const dismissed=read();fire('pointerdown');await wait(510);const long=read();fire('pointerup');button.click();await wait(40);const released=read();button.focus();await wait(40);button.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Enter'}));await wait(40);const keyboard=read();button.blur();fire('pointerdown');fire('pointerup');await wait(80);fire('pointerdown');fire('pointerup');await wait(40);const doubleTap=read();statusRoot.unmount();await wait(40);return{name,noLabel,hover,dismissed,long,released,keyboard,doubleTap,removed:!document.querySelector('button,.tooltip')}})()`);
  assert.equal(result.name,'Relationship data is incomplete');assert.equal(result.noLabel,true);
  assert.deepEqual(result.hover,{callouts:1,tooltips:0,summary:0});assert.equal(result.dismissed.callouts,0);
  assert.deepEqual(result.long,{callouts:1,tooltips:0,summary:0});assert.deepEqual(result.released,result.long);
  assert.deepEqual(result.keyboard,{callouts:0,tooltips:0,summary:1});assert.equal(result.doubleTap.summary,2);
  assert.equal(result.removed,true);
 }finally{await host.cleanup()}
});

test('a ready usable graph retains the updating indicator while background validation is active',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);
 try{
  assert.deepEqual(await host.evaluate(`(()=>{renderActivityStatus(true);const button=document.querySelector('button');const active={updating:button.classList.contains('is-updating'),green:button.classList.contains('is-ready')};renderActivityStatus(false);const settled={updating:button.classList.contains('is-updating'),green:button.classList.contains('is-ready')};statusRoot.unmount();return{active,settled}})()`),
   {active:{updating:true,green:false},settled:{updating:false,green:true}});
 }finally{await host.cleanup();}
});

test('a ready graph stays green with an unsaved cache disclosed in the tooltip',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);
 try{
  assert.deepEqual(await host.evaluate(`(()=>{renderActivityStatus(false,true);const button=document.querySelector('button');const pending={amber:button.classList.contains('is-cache-pending'),green:button.classList.contains('is-ready'),blinking:button.classList.contains('is-updating'),label:document.getElementById(button.getAttribute('aria-labelledby')).textContent};renderActivityStatus(false,false);const saved=button.classList.contains('is-ready')&&!button.classList.contains('is-cache-pending');statusRoot.unmount();return{pending,saved}})()`),
   {pending:{amber:false,green:true,blinking:false,label:'Index ready; cache save pending'},saved:true});
 }finally{await host.cleanup();}
});
