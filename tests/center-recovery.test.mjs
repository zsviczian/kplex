/** Render-to-effect graph publication and bounded center recovery; actual React/DOM, no note payloads. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
import {build} from 'esbuild';
import {chromiumHarness} from './support/browserTypeScript.mjs';
const source=ts.createSourceFile('src/ui/App.tsx',readFileSync('src/ui/App.tsx','utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let publicationEffect, historyBar, startupWaiting, startupPage, loadingSurface, beginSavedDrag, endSavedDrag, waitingHandover, waitingDocument, demandCleanupEffect;
const demandOwners=new Map(),demandNames=new Set(['releasePendingDocumentDemand','acquirePendingDocumentDemand','acknowledgeDocumentDemandHandover','activateDeletedFilePlaceholder']);
function visit(node){if(ts.isCallExpression(node)&&node.expression.getText(source)==='useEffect'&&node.arguments[0]?.getFullText(source).includes('Publications settle a pending native identity'))publicationEffect=node.arguments[0].getText(source);ts.forEachChild(node,visit)}
visit(source);assert(publicationEffect,'Actual App publication owner exists');
/** Exercise the real saved-row rendering and startup page selection rather than a parallel UI. */
function findStartup(node){
 if(ts.isCallExpression(node)&&node.expression.getText(source)==='useEffect'&&node.arguments[0]?.getFullText(source).includes('The App retains exact-center acquisition'))demandCleanupEffect=node.arguments[0].getText(source);
 if(ts.isIfStatement(node)&&node.expression.getText(source)==='!page'&&ts.isReturnStatement(node.thenStatement)&&node.thenStatement.expression)loadingSurface=node.thenStatement.expression.getText(source);
 if(ts.isVariableDeclaration(node)&&node.initializer){
  const name=node.name.getText(source);
  if(name==='historyBar')historyBar=node.initializer.getText(source);
  if(name==='beginSavedNodeDrag')beginSavedDrag=node.initializer.getText(source);
  if(name==='endSavedNodeDrag')endSavedDrag=node.initializer.getText(source);
  if(name==='waitingForStartupCenter')startupWaiting=node.initializer.getText(source);
  if(name==='waitingForDocumentHandover')waitingHandover=node.initializer.getText(source);
  if(name==='waitingForDocument')waitingDocument=node.initializer.getText(source);
  if(demandNames.has(name))demandOwners.set(name,node.initializer.arguments[0].getText(source));
  if(name==='page'&&node.initializer.getText(source).includes('fallbackPath'))startupPage=node.initializer.getText(source);
 }
 ts.forEachChild(node,findStartup);
}
findStartup(source);assert(historyBar&&startupWaiting&&startupPage&&loadingSurface&&beginSavedDrag&&endSavedDrag&&waitingHandover&&waitingDocument&&demandCleanupEffect);assert.equal(demandOwners.size,demandNames.size);
const plexSource=ts.createSourceFile('src/ui/PlexGraph.tsx',readFileSync('src/ui/PlexGraph.tsx','utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let recoveryEffect;
/** Extract the production view lifetime rather than recreating its attempted/completed flags. */
function findRecovery(node){if(ts.isCallExpression(node)&&node.expression.getText(plexSource)==='useEffect'&&node.arguments[0]?.getFullText(plexSource).includes('Check the initial stationary center'))recoveryEffect=node.arguments[0].getText(plexSource);ts.forEachChild(node,findRecovery)}
findRecovery(plexSource);assert(recoveryEffect,'Actual PlexGraph recovery owner exists');
const bundle=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
export {startCenterWatchdog} from './src/ui/components/centerWatchdog';export {sanitizeCenterRecoveryDiagnostic} from './src/core/contracts/centerRecovery';
import {startCenterWatchdog} from './src/ui/components/centerWatchdog';
import {deletedFileNavigationTarget} from './src/adapters/obsidian/deletedFileNavigation';
export {deletedFileNavigationTarget};
import {classicViewDefinition as classic} from './src/core/plex/views/classic/definition';
import React,{useState,useEffect,useLayoutEffect,useRef} from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
import {HorizontalDragScroll} from './src/ui/components/HorizontalDragScroll';
import {TooltipButton} from './src/ui/components/TooltipButton';
import {nodeTooltipPath} from './src/ui/nodeTooltipPath';
import {canDragNodeLink,startNodeLinkDrag,finishNodeLinkDrag} from './src/adapters/obsidian/nodeLinkDrag';
import {canIndexNodePath} from './src/adapters/obsidian/indexPathPolicy';
import {isSavedCanvasDestination} from './src/core/plex/savedCanvasDestination';
/** Close the actual App callbacks over each surface's real refs; no suggestion/navigation behavior is replaced. */
function appDemandOwners({plugin,hostLeaf,activePathRef,activePageRef,activeFileRef,pendingDocumentFollowRef,pendingDocumentDemandRef,setActivePath}){
 const deletedAliasRef=useRef(null);
 ${[...demandOwners].map(([name,callback])=>'const '+name+' = '+callback+';').join('\n')}
 return {releasePendingDocumentDemand,activateDeletedFilePlaceholder,acknowledgeDocumentDemandHandover};
}
/** Explicit finite index capabilities retain every acquired lease until actual App cleanup releases it. */
function publicationIndex(pages,listeners){
 const demands=new Map();let sourceCalls=0;
 const index={get:path=>pages.get(path),subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},insertCreatedFile:()=>{throw Error('Unexpected admission')},
  viewScopeCoverage:path=>({prepared:pages.has(path)}),acquireSemanticDemand:path=>{sourceCalls++;demands.set(path,(demands.get(path)??0)+1);let live=true;return()=>{if(live){live=false;demands.set(path,demands.get(path)-1)}}}};
 return {index,demands,sourceCalls:()=>sourceCalls};
}
/** All three retained App projection expressions run against the supplied native/index read ports. */
function startupProjection({plugin,activePath,exactPage,activePageRef,pendingDocumentFollowRef,pendingDocumentDemandRef={current:null},activeFileRef={current:null},navigationOrigin='user',fallbackPath=null,movedFolderPath=null}){
 const waitingForDocumentHandover=${waitingHandover},waitingForDocument=${waitingDocument},waitingForStartupCenter=${startupWaiting};return ${startupPage};
}
/** Saved rows precede native tree availability; later publication upgrades the same exact slots. */
export async function startupHistory(){
 const paths=Array.from({length:14},(_,i)=>'Notes/Note-'+i+'.md'),pages=new Map(),clicks=[];
 const plugin={app:{},settings:{navigationHistory:paths},index:{get:path=>pages.get(path),titleFor:page=>page.name},isNavigationFallbackReady:()=>false};
 const activePath=paths.at(-1),paintSettings={},translate=key=>key;
 const elasticActive=false,elastic=undefined,activeCanvasPath=undefined;
 const navigateSavedNode=entry=>clicks.push(entry);
 const actionNodeRef=page=>({identity:page.path}),nodeListPresentation=(page,title)=>({label:title,icon:'file-text'}),ObsidianIcon=()=>null;
 const rootRef={current:null},environment={device:'desktop'},canvasNameId='test-canvas',indexStatus={},indexStatusRef={current:null},indexStatusInfoOpen=false,indexStatusMessage=null,graphAvailable=undefined;
 const savedNodePreview={current:{clear(){}}},enterSavedNodePreview=()=>{};
 const savedNodeDrag={current:null},endSavedNodeDrag=${endSavedDrag},beginSavedNodeDrag=${beginSavedDrag};
 const IndexStatusIndicator=()=>null,InfoBubble=()=>null,displayState={zen:false},supportButton=null;
 const handlePlexDragOver=()=>{},handlePlexDrop=()=>{},showIndexStatusOnHover=()=>{},hideIndexStatusAfterHover=()=>{},openVaultStats=()=>{},dismissIndexStatusInfo=()=>{};
 const element=document.body.appendChild(document.createElement('div')),root=createRoot(element);
 function Surface(){const historyBar=${historyBar};return ${loadingSurface}}
 try{
  flushSync(()=>root.render(<Surface/>));const before=element.querySelectorAll('[data-kplex-history-path]').length,disabled=element.querySelectorAll('button:disabled').length;
  element.querySelector('button').click();
  for(const path of paths)pages.set(path,{path,name:path});flushSync(()=>root.render(<Surface/>));element.querySelector('button').click();
  const exactPage=undefined,activePageRef={current:null},pendingDocumentFollowRef={current:null};
  pages.set('folder:/',{path:'folder:/'});const page=startupProjection({plugin,activePath,exactPage,activePageRef,pendingDocumentFollowRef});
  return {before,disabled,after:element.querySelectorAll('[data-kplex-history-path]').length,clicks,expected:activePath,temporaryCenter:page?.path??null};
 }finally{flushSync(()=>root.unmount());element.remove()}
}
/** Preserve the accepted unresolved center while its borrowed preview changes ownership. */
export function earlyPlaceholderGap(){
 const activePath='Notes/Unwritten',accepted={path:activePath,isVirtual:true},activePageRef={current:accepted},pendingDocumentFollowRef={current:null};
 let ready=false;
 const plugin={index:{get:()=>undefined},app:{vault:{getFileByPath:()=>null}},isNavigationFallbackReady:()=>ready};
 const exactPage=undefined;
 /** Evaluate the exact production selection after the prior center releases its scope. */
 const read=()=>startupProjection({plugin,activePath,exactPage,activePageRef,pendingDocumentFollowRef});
 const during=read();ready=true;const after=read();
 activePageRef.current={path:'Notes/Other',isVirtual:true};ready=false;const unrelated=read();
 activePageRef.current={path:activePath,file:{path:activePath}};const retiredFile=read();
 activePageRef.current=accepted;pendingDocumentFollowRef.current={path:'Pending.md'};const pendingFollow=read();
 return {during:during?.path??null,after:after?.path??null,unrelated:unrelated?.path??null,retiredFile:retiredFile?.path??null,pendingFollow:pendingFollow?.path??null};
}
/** Exercise the actual mounted view effect across a pending check and native hide/reveal. */
export async function recoveryAfterReveal(mode='pending'){
 const element=document.body.appendChild(document.createElement('div')),root=createRoot(element);
 const timers=new Map(),listeners=new Set(),visibility=new Set();let serial=0,visible=true,local=false,calls=[];
 const set=window.setTimeout,clear=window.clearTimeout;
 window.setTimeout=(run,delay)=>{if(delay!==3000)return set(run,delay);const id=++serial;timers.set(id,run);return id};
 window.clearTimeout=id=>{if(!timers.delete(id))clear(id)};
 const plugin={isKplexLeafVisible:()=>visible,subscribeKplexVisibility:fn=>{visibility.add(fn);return()=>visibility.delete(fn)}};
 let finish;
 const index={hasLocalBaseline:()=>local,isCenterRecoverySourceReady:()=>false,subscribePresentation:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},recheckVisibleCenter:async(path,counts,trigger,current)=>{calls.push(trigger);if(mode==='retired-complete'&&calls.length===1)return new Promise(resolve=>finish=resolve);return mode==='healthy'}};
 const hostLeaf={},activePath='Center.md',centerRelationCounts=()=>[0,0,0,0,0];
 /** Mount the extracted production effect with actual React refs and cleanup. */
 function Surface(){const viewport=useRef(element),initialCenterChecked=useRef(false),recoveryCenter=useRef(activePath),recoveryNeighborhood=useRef(null);useEffect(${recoveryEffect},[]);return null}
 /** Settle actual effect/promise callbacks without borrowing the intercepted recovery timers. */
 const settle=()=>new Promise(resolve=>set(resolve,25));
 /** Deliver only a timer scheduled by the production watchdog. */
 const fire=async()=>{const entry=timers.entries().next().value;if(!entry)return false;const[id,run]=entry;timers.delete(id);run();await settle();return true};
 try{
  flushSync(()=>root.render(<Surface/>));await settle();await fire();
  visible=false;for(const fn of visibility)fn();finish?.(true);await settle();local=true;for(const fn of listeners)fn();
  visible=true;for(const fn of visibility)fn();await fire();
  return {calls:[...calls],timers:timers.size,listeners:listeners.size};
 }finally{flushSync(()=>root.unmount());element.remove();window.setTimeout=set;window.clearTimeout=clear;if(timers.size||listeners.size||visibility.size)throw Error('View recovery leaked resources')}
}
export async function reproduce(channel){
 const events={semantic:new Set(),presentation:new Set()},file={path:'Center.md'},page={path:'Center.md',file};let children=2,renders=0;
 const ports=publicationIndex(new Map([[file.path,page]]),events.semantic),plugin={index:ports.index,app:{vault:{getFileByPath:()=>file}},isKplexLeafVisible:()=>true,isManagedCreatedFile:()=>false};
 function Publisher(){useLayoutEffect(()=>{children=7;for(const fn of events[channel])fn()},[]);return null}
 function Surface(){const [revision,forceRender]=useState(0);renders++;const activePathRef=useRef('Center.md'),activeFileRef=useRef(file),activePageRef=useRef(page),pendingDocumentDemandRef=useRef(null),pendingDocumentFollowRef=useRef(null);const hostLeaf={},activatePendingDocumentFollow=()=>{},activatePendingDocumentUrl=()=>{},setActivePath=()=>{throw Error('Unexpected navigation')};const{releasePendingDocumentDemand,activateDeletedFilePlaceholder,acknowledgeDocumentDemandHandover}=appDemandOwners({plugin,hostLeaf,activePathRef,activeFileRef,activePageRef,pendingDocumentDemandRef,pendingDocumentFollowRef,setActivePath});useEffect(${demandCleanupEffect},[]);useEffect(${publicationEffect},[]);return <><Publisher/><div data-revision={revision}>{children}</div></>}
 const element=document.body.appendChild(document.createElement('div')),root=createRoot(element);let count;
 try{flushSync(()=>root.render(<Surface/>));await new Promise(resolve=>setTimeout(resolve,40));count=Number(element.querySelector('div').textContent);}finally{flushSync(()=>root.unmount());element.remove();if(events.semantic.size||events.presentation.size||[...ports.demands.values()].some(Boolean))throw Error('Publication owner leaked resources')}
 return {count,renders,sourceCalls:ports.sourceCalls(),listeners:events.semantic.size+events.presentation.size};
}
export async function deletedCenterHandover(mode){
 const file={path:'Daily/Thursday.md',basename:'Thursday',extension:'md'},old={path:file.path,file:null,neighbours:new Map([['Wednesday',{}]])};
 const ghost={path:'Thursday',file:null,neighbours:new Map([['Wednesday',{}]])},pages=new Map([[file.path,old]]),events=new Set();
 const native=mode==='replacement'?{}:null;
 const ports=publicationIndex(pages,events),plugin={index:ports.index,app:{vault:{getFileByPath:()=>native}},isKplexLeafVisible:()=>true,isManagedCreatedFile:()=>false};
 const hostLeaf={},activatePendingDocumentFollow=()=>{},activatePendingDocumentUrl=()=>{};
 function Surface(){
  const [active,setActivePath]=useState(file.path),[revision,forceRender]=useState(0),activePathRef=useRef(file.path),activeFileRef=useRef(file),activePageRef=useRef(old);
  const pendingDocumentDemandRef=useRef(null),pendingDocumentFollowRef=useRef(null);
  const{releasePendingDocumentDemand,activateDeletedFilePlaceholder,acknowledgeDocumentDemandHandover}=appDemandOwners({plugin,hostLeaf,activePathRef,activeFileRef,activePageRef,pendingDocumentDemandRef,pendingDocumentFollowRef,setActivePath});
  useEffect(${demandCleanupEffect},[]);
  useEffect(${publicationEffect},[]);
  useEffect(()=>{activeFileRef.current=pages.get(active).file},[active,revision]);return <div>{active}</div>;
 }
 const element=document.body.appendChild(document.createElement('div')),root=createRoot(element),settle=()=>new Promise(resolve=>setTimeout(resolve,25));
 try{
  flushSync(()=>root.render(<Surface/>));await settle();const pending=element.textContent;
  if(mode!=='surviving-full-path')old.neighbours.clear();pages.set(ghost.path,ghost);
  if(mode==='ambiguous')pages.set('Daily/Thursday',{...ghost,path:'Daily/Thursday'});
  if(mode==='materialized-candidate')ghost.file={};
  if(mode==='url-center')old.url='https://example.test/Thursday.md';
  if(mode==='folder-center')old.isFolder=true;
  if(mode==='tag-center')old.isTag=true;
  for(const emit of events)emit();await settle();
  return {pending,settled:element.textContent};
 }finally{flushSync(()=>root.unmount());element.remove();if(events.size||[...ports.demands.values()].some(Boolean))throw Error('Deletion publication listener or center demand leaked')}
}
`},bundle:true,write:false,format:'iife',globalName:'sourceModules',platform:'browser'});
for(const channel of ['semantic','presentation'])test('App catches '+channel+' publication between initial render and subscription',async()=>{const browser=await chromiumHarness(bundle.outputFiles[0].text);try{const result=await browser.evaluate(`sourceModules.reproduce(${JSON.stringify(channel)})`);assert.equal(result.count,7,'Stationary center must catch child publication without navigation or watchdog');assert.equal(result.sourceCalls,0);assert.equal(result.listeners,0)}finally{await browser.cleanup()}});

for(const mode of ['unresolved','ambiguous','replacement','surviving-full-path','materialized-candidate','url-center','folder-center','tag-center'])test('Deleted center handover: '+mode,async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{
  const result=await browser.evaluate(`sourceModules.deletedCenterHandover(${JSON.stringify(mode)})`);
  assert.equal(result.pending,'Daily/Thursday.md','Keep incoming connections while source repair is pending');
  assert.equal(result.settled,mode==='unresolved'?'Thursday':'Daily/Thursday.md','Only one published unresolved successor can replace the deleted center');
 }finally{await browser.cleanup()}
});

for(const path of ['https://example.test/Thursday.md','obsidian://Thursday.md','folder:Daily/Thursday.md','tag:Daily/Thursday.md'])test('Unpublished non-file identity is not redirected: '+path,async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{
  assert.equal(await browser.evaluate(`(()=>{const ghost={path:'Thursday',neighbours:new Map([['Wednesday',{}]])};return sourceModules.deletedFileNavigationTarget({vault:{getFileByPath:()=>null}},${JSON.stringify(path)},key=>key==='Thursday'?ghost:undefined)})()`),null);
 }finally{await browser.cleanup()}
});

test('actual startup history retains all slots before native tree availability and never shows a provisional root',async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{
  const result=await browser.evaluate('sourceModules.startupHistory()');
  assert.equal(result.before,14);assert.equal(result.disabled,14);assert.equal(result.after,14);
  assert.deepEqual(result.clicks,[result.expected]);assert.equal(result.temporaryCenter,null);
 }finally{await browser.cleanup()}
});

for(const mode of ['pending','retired-complete','healthy'])test('actual PlexGraph recovery owns '+mode+' checks across hide and reveal',async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{
  const result=await browser.evaluate(`sourceModules.recoveryAfterReveal(${JSON.stringify(mode)})`);
  assert.deepEqual(result.calls,mode==='healthy'?['initial']:['initial','initial'],'Only a completed live attempt may retire recovery across native visibility changes');
  assert.equal(result.timers,0);assert.equal(result.listeners,mode==='healthy'?0:1,'Only an incomplete visible center retains its readiness subscription');
 }finally{await browser.cleanup()}
});


test('startup watchdog checks once, waits for real readiness and stops after one follow-up',async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{assert.equal(await browser.evaluate(`(async()=>{
  const timers=new Map(),listeners=new Set();let id=0,ready=false,calls=[],complete=false;
  const stop=sourceModules.startCenterWatchdog({schedule:(run,delay)=>{if(delay!==3000)throw Error('Delay changed');const key=++id;timers.set(key,run);return()=>timers.delete(key)},sourceReady:()=>ready,subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},check:async(trigger,current)=>{if(!current())throw Error('Retired check');calls.push(trigger);return complete}});
  const fire=async()=>{const [key,run]=timers.entries().next().value;timers.delete(key);run();await Promise.resolve();await Promise.resolve()};
  for(let i=0;i<20;i++)for(const fn of listeners)fn();if(timers.size!==1)throw Error('Progress resets/duplicates timer');
  await fire();if(timers.size||calls.join()!=='initial')throw Error('Polling after pending check');
  ready=true;for(let i=0;i<20;i++)for(const fn of listeners)fn();if(timers.size!==1)throw Error('Readiness must schedule exactly one follow-up');
  await fire();for(const fn of listeners)fn();if(timers.size||listeners.size||calls.join()!=='initial,source-ready')throw Error('Unbounded retry or leaked observer');stop();return true;
 })()`),true)}finally{await browser.cleanup()}
});

test('watchdog cancellation fences held completion; healthy and terminal-ready checks stop immediately',async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{assert.equal(await browser.evaluate(`(async()=>{
  for(const mode of ['cancel-before','cancel-during','healthy','terminal']){
   let timer=null,listener=null,calls=0,finish,current;
   const stop=sourceModules.startCenterWatchdog({schedule:run=>{timer=run;return()=>timer=null},sourceReady:()=>mode==='terminal',subscribe:fn=>{listener=fn;return()=>listener=null},check:async(trigger,guard)=>{calls++;current=guard;return mode==='cancel-during'?new Promise(resolve=>finish=resolve):mode==='healthy'}});
   if(mode==='cancel-before'){stop();if(timer||listener||calls)throw Error('Cancelled startup did work');continue}
   const run=timer;timer=null;run();await Promise.resolve();if(mode==='cancel-during'){stop();if(current())throw Error('Stale completion retained ownership');finish(false)}
   await Promise.resolve();await Promise.resolve();if(timer||listener||calls!==1)throw Error('Watchdog retained work after '+mode);stop();
  }return true;
 })()`),true)}finally{await browser.cleanup()}
});

test('late local baseline admits one repair before global source readiness, without polling',async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{assert.equal(await browser.evaluate(`(async()=>{
  const timers=new Map(),listeners=new Set();let serial=0,local=false,source=false,calls=[];
  const stop=sourceModules.startCenterWatchdog({schedule:run=>{const id=++serial;timers.set(id,run);return()=>timers.delete(id)},localReady:()=>local,sourceReady:()=>source,subscribe:fn=>{listeners.add(fn);return()=>listeners.delete(fn)},check:async trigger=>{calls.push(trigger);return source}});
  const fire=async()=>{const [id,run]=timers.entries().next().value;timers.delete(id);run();await Promise.resolve();await Promise.resolve()};
  await fire();if(timers.size||calls.join()!=='initial')throw Error('Initial pending check must not poll');
  local=true;for(let i=0;i<20;i++)for(const fn of listeners)fn();if(timers.size!==1)throw Error('Local baseline did not wake the stationary center independently of global sources');
  await fire();if(calls.join()!=='initial,local-ready'||timers.size)throw Error('Local milestone repeated work');
  source=true;for(const fn of listeners)fn();await fire();if(calls.join()!=='initial,local-ready,source-ready'||timers.size||listeners.size)throw Error('Finite source follow-up did not retire');stop();return true;
 })()`),true)}finally{await browser.cleanup()}
});

test('center diagnostic accepts only bounded aggregate vectors and refuses getters/private fields',async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{assert.equal(await browser.evaluate(`(()=>{
  const value={trigger:'initial',outcome:'pending',sourceReadyBefore:false,sourceReadyAfter:false,activeBefore:true,coverageBefore:'preview',coverageAfter:'local',presented:[0,2,0,0,0],before:[0,2,0,0,0],after:[0,7,0,0,0],path:'private.md',content:'private'};
  const safe=sourceModules.sanitizeCenterRecoveryDiagnostic(value);if(!safe||safe.after[1]!==7||'path'in safe||'content'in safe)throw Error('Bad projection');
  for(const bad of [{...value,after:[0,-1,0,0,0]},{...value,before:[0,NaN,0,0,0]},{...value,presented:Array(6).fill(0)},{...value,coverageAfter:'private'}])if(sourceModules.sanitizeCenterRecoveryDiagnostic(bad))throw Error('Malformed receipt admitted');
  Object.defineProperty(value,'after',{get(){throw Error('Accessor invoked')}});if(sourceModules.sanitizeCenterRecoveryDiagnostic(value))throw Error('Getter admitted');return true;
 })()`),true)}finally{await browser.cleanup()}
});

test('accepted placeholder keeps its mounted graph through the startup preview handover',async()=>{
 const browser=await chromiumHarness(bundle.outputFiles[0].text);try{
  assert.deepEqual(await browser.evaluate('sourceModules.earlyPlaceholderGap()'),{during:'Notes/Unwritten',after:null,unrelated:null,retiredFile:null,pendingFollow:null});
 }finally{await browser.cleanup()}
});
