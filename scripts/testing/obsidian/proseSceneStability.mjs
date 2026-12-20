/** Native sidecar autosaves must retain identities, geometry, gate totals and visibility until a real edit. */
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {runControlledProbe} from './controlledProbe.mjs';
import {nativeBatch270} from './nativeBatch270.mjs';
import {nativeDocumentSessions} from './nativeDocumentSessions.mjs';
import {validateTarget} from './runner.mjs';
import {acquireHostLock} from './hostLock.mjs';

/** Only fixture notes/settings in the explicitly selected disposable vault may be changed. */
async function scenario(app,c){
 const f=c.fixture(app,c),results=[];let observer,frame,frameWindow;
 try{
  c.foregroundStartup=true;
  await f.initialize();let p=f.p;
  const target=await f.note('Parent'),field=p.defaultOntologyField('parent');f.check(field,'Configured parent ontology');
  // Give the neighbor incidence beyond the center's immediate links. A sparse replacement
  // can keep the edge mounted but still blink its neighbor's count during revalidation.
  const outside=await f.note('Outside');
  const extra=field+':: [['+outside.basename+']]\n';
  const body=field+':: [['+target.basename+']]\n\nOrdinary prose.';
  const source=await f.note('Center',c.incoming?'':body),edited=c.incoming?target:source;
  if(!c.incoming)await app.vault.modify(target,extra);
  let editedBody=c.incoming?extra+field+':: [['+source.basename+']]\n\nOrdinary prose.':body;
  if(c.dense)for(let peer=0;peer<24;peer++){
   const note=await f.note('Neighbor '+peer,c.incoming?field+':: [['+source.basename+']]':'');
   if(!c.incoming)editedBody+='\n'+field+':: [['+note.basename+']]';
  }
  const role=c.incoming?'children':'parents';
  if(c.incoming||c.dense)await app.vault.modify(edited,editedBody);
  // Measure edits to a settled warm graph, independently of first-open recovery for a new
  // multi-contributor topology. The real startup coordinator prepares this fixture baseline.
  if(c.dense)p=await f.reload();
  const setupLeaf=await f.canvas(source);await f.ready();
  /** Eager drains the global inventory. On-demand retains a dormant inventory backlog and
   * must instead prove that the edited native owner was actually compiled at its current stat. */
  const settled=(removed=false)=>{
   const s=p.index.sourceAcquisition.getActivityState(),token=p.index.onDemandIndexed.get(edited.path);
   // A resolver notification can mark a previously compiled owner dirty after its last
   // incoming edge disappears. It is then outside the demanded neighborhood. Require the
   // committed stat and independent removal from both canonical and visible incidence.
   const detached=removed&&c.incoming&&!p.index.state.pages.get(source.path)?.neighbours.has(edited.path)
    &&!p.index.onDemandHostScopes.get(source.path)?.pages.has(edited.path)
    &&!p.index.pendingBodyReadOwners.get(p.index.state)?.files.has(edited.path);
   const current=p.index.isOnDemandMode()?token?.file===edited&&(!token.dirty||detached)&&token.mtime===edited.stat.mtime&&token.size===edited.stat.size:!s.pendingKnown;
   return current&&!p.indexDirty&&!p.rebuildTask&&p.rebuildTimer===null&&!p.index.hasActiveSemanticPreparation()&&!p.index.hasPendingSemanticPreparation()&&!s.sourceActive&&!s.knownImpactTasks&&!s.repoWrites&&!p.index.onDemandTasks.size;
  };
  for(const mode of ['eager','on-demand']){
   Object.assign(p.settings,{...(c.dense?{maxItemCount:60,parentMaxHeight:220,childMaxHeight:220,parentColumns:2,childColumns:2}:{}),indexingModeDesktop:mode,backgroundIndexingEffort:100,showNeighborCount:true,showFolderNodes:!!c.paused,showTagNodes:false,renderSiblings:false,sidecarMarkdownMode:'source',animationSpeed:200});await p.saveSettings(false,false);
   // Prepare a genuine persisted warm graph outside the measured edit, then retire its owner.
   if(mode==='eager'){
    await f.until(settled,'Warm fixture source convergence');await p.index.sourceAcquisition.flush();p.index.cancelPendingPersistence();
    f.check(await p.index.persistIndexedDbSnapshot(p.index.snapshotPersistGeneration),'Warm fixture snapshot activation');
   }
   if(mode==='eager')setupLeaf.detach();
   p=await f.reload(false);await c.sessions(p).off();
   f.check(p.index.isOnDemandMode()===(mode==='on-demand'),'Actual desktop indexing mode '+mode);
   const leaf=await f.canvas(source),root=leaf.view.contentEl,doc=root.ownerDocument;await f.ready();
   await f.until(()=>p.index.getNeighborhood(source.path)?.[role].some(row=>row.page.path===target.path)&&settled(),'Body ontology ready');
   await p.openSidecar(leaf,p.index.get(edited.path));const editor=p.sidecarLeaves.get(leaf)?.view.containerEl;
   await f.until(()=>editor?.querySelector('.cm-content')&&settled(),'Sidecar source editor ready');await f.wait(750);
   const session=p.documentSession(leaf);
   const parse=p.index.metadataParser.parse,parser=p.index.metadataParser;
   let editedParses=0;
   parser.parse=async function(text,...args){if(text.includes('Plain prose')){editedParses++;await f.wait(250);}return parse.call(this,text,...args);};
   f.restores.push(()=>{parser.parse=parse;});
   for(const view of ['classic','mindmap','wuxing']){
    f.check(await session.plexView.requestSelection(view),'Selected native view '+view);await f.ready();await f.wait(750);
    const nodes=()=>[...root.querySelectorAll('.kplex-thought[data-kplex-path]')];
    const foreground=new Map();
    if(c.paused){
     // Native tab activation changes the available canvas rectangle in a narrow split.
     // Measure both layouts without an edit, before comparing any autosave or catch-up.
     p.settings.backgroundIndexingEffort=0;p.refreshIndexActivity(true);
     for(const element of nodes())foreground.set(element,element.getBoundingClientRect().toJSON());
     const revision=p.getIndexSourceRevision();
     await f.focus(doc);editor.querySelector('.cm-content').focus();
     await f.until(()=>editor.contains(doc.activeElement)&&root.classList.contains('kplex-index-background'),'Inactive sidecar baseline');
     await f.wait(750);f.check(revision===p.getIndexSourceRevision(),'Focusing the editor changed its source');
     f.check(nodes().length===foreground.size&&nodes().every(element=>foreground.has(element)),
      'Editor activation replaced canvas nodes '+mode+' '+view+' '+foreground.size+' to '+nodes().length);
    }
    const inventoryBefore=p.startupDiagnostics.snapshot().sessionWork.sourceInventoryPasses;
    const sourceBefore=p.index.getSourceAcquisitionCounters();
    const parsesBefore=editedParses,urlReadsBefore=p.index.getUrlIndexProgress().reads;
    const buildsBefore=p.index.getSemanticPreparationDiagnostics().fullBuilds;
    const baseline=nodes().map(element=>({element,path:element.dataset.kplexPath,rect:element.getBoundingClientRect().toJSON()}));
    f.check(baseline.some(row=>row.path===target.path),'Parent node visible in '+view);
    const edges=[...root.querySelectorAll('[data-kplex-edge-id]')].map(element=>({element,id:element.dataset.kplexEdgeId,d:element.getAttribute('d')}));
    const gates=[...root.querySelectorAll('.kplex-gate-wrap')].map(element=>({element,text:element.textContent,empty:element.classList.contains('is-empty')}));
    f.check(gates.some(row=>row.text),'Visible gate counts in '+view);
    const violations=[];let samples=0,presentations=0,semanticEvents=0,concurrentStatus,returning=false,returned=false;
    /** Compare every node to one pre-edit frame, never a mix of old and new positions. */
    const matchesGeometry=active=>baseline.every(row=>{
     const expected=active?foreground.get(row.element):row.rect,actual=row.element.getBoundingClientRect();
     return expected&&['x','y','width','height'].every(key=>Math.abs(actual[key]-expected[key])<=.5);
    });
    const offPaint=p.index.subscribePresentation(()=>{presentations++;}),offSemantic=p.index.subscribe(()=>{semanticEvents++;});
    /** Inspect the mounted scene at every frame and DOM delivery, including a one-frame blink. */
    const inspect=()=>{
     samples++;const current=nodes();let reason;
     if(!concurrentStatus){
      const indicator=root.querySelector('.kplex-index-status'),id=indicator?.getAttribute('aria-labelledby');
      const label=id&&doc.getElementById(id)?.textContent;
      if(label?.includes('\n')&&label===p.getIndexStatus().label)concurrentStatus=label;
     }
     if(current.length!==baseline.length)reason??='node-count';
     // While typing only the sidecar frame is allowed. Refocusing may transition once,
     // as a whole scene, to the exact foreground geometry observed before typing.
     if(returning&&!returned&&matchesGeometry(true))returned=true;
     if(!matchesGeometry(returned))reason??='node-geometry';
     for(const row of baseline){const element=row.element,style=doc.defaultView.getComputedStyle(element);
      if(!element.isConnected||!current.includes(element))reason??='node-identity';
      else if(style.visibility==='hidden'||style.display==='none'||Number(style.opacity)<.99)reason??='node-visibility';
      for(let owner=element.parentElement;owner&&owner!==root;owner=owner.parentElement)if(Number(doc.defaultView.getComputedStyle(owner).opacity)<.99)reason??='ancestor-visibility';
     }
     for(const row of gates)if(!row.element.isConnected||row.text!==row.element.textContent||row.empty!==row.element.classList.contains('is-empty')){
      reason??='gate-changed '+row.text+' to '+row.element.textContent;break;
     }
     const currentEdges=[...root.querySelectorAll('[data-kplex-edge-id]')];
     if(currentEdges.length!==edges.length||edges.some(row=>!row.element.isConnected||!currentEdges.includes(row.element)||row.element.getAttribute('d')!==row.d))reason??='edge-identity-or-geometry';
     for(const row of edges){const paint=row.element.closest('.kplex-edge-paint');if(paint?.isConnected&&doc.defaultView.getComputedStyle(paint).opacity!==''&&Number(doc.defaultView.getComputedStyle(paint).opacity)<.99)reason??='edge-arrival-replayed';}
     if(reason&&violations.length<32){
      const paint=edges.map(row=>row.element.closest('.kplex-edge-paint')).find(element=>element&&Number(doc.defaultView.getComputedStyle(element).opacity)<.99);
      const style=paint&&doc.defaultView.getComputedStyle(paint);
      violations.push({reason,at:performance.now(),classes:root.querySelector('.kplex-plex')?.className,
       opacity:style?.opacity,animation:style?.animationName,duration:style?.animationDuration,nodeCounts:[baseline.length,current.length],edgeCounts:[edges.length,currentEdges.length],missingEdges:edges.filter(row=>!row.element.isConnected).slice(0,3).map(row=>row.id),newEdges:currentEdges.filter(element=>!edges.some(row=>row.element===element)).slice(0,3).map(element=>element.dataset.kplexEdgeId),
       layoutRoot:session.plexView.layoutRoot(source.path),lifetime:session.plexView.getLifetime(),activePath:p.settings.lastActivePath});
     }
    };
    frameWindow=doc.defaultView;const tick=()=>{inspect();frame=frameWindow.requestAnimationFrame(tick);};frame=frameWindow.requestAnimationFrame(tick);
    observer=new frameWindow.MutationObserver(inspect);observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['style','class','d']});
    try{
     for(let edit=0;edit<3;edit++){
      const revision=p.getIndexSourceRevision(),content=editor.querySelector('.cm-content'),native=await f.focus(doc);content.focus();
      for(const type of ['keyDown','keyUp'])native.webContents.sendInputEvent({type,keyCode:edit%2?'End':'Home',modifiers:[require('process').platform==='darwin'?'meta':'control']});
      await native.webContents.insertText((edit%2?'\n':'')+'Plain prose '+view+' '+edit+'.'+(edit%2?'':'\n'));
      await f.until(()=>p.getIndexSourceRevision()>revision&&(c.paused||settled()),'Native prose autosave '+mode+' '+view);await f.wait(c.paused?2200:300);inspect();
     }
     if(c.paused){
      await f.until(()=>root.classList.contains('kplex-index-background'),'Inactive paused native surface');
      const after=p.index.getSourceAcquisitionCounters();
      f.check(after.vaultReads===sourceBefore.vaultReads&&after.parses===sourceBefore.parses,'Paused edits acquired Markdown or parsed bodies');
      f.check(p.rebuildTimer===null&&p.visibleMetadataTimer===null,'Paused catch-up kept retrying');
      await f.wait(3500);inspect();
     }
     f.check(editor.contains(doc.activeElement),'Sidecar editor focus preserved');
     f.check(!violations.length,'Prose-only scene changed '+mode+' '+view+': '+JSON.stringify(violations));
     const globalInventories=p.startupDiagnostics.snapshot().sessionWork.sourceInventoryPasses-inventoryBefore;
     f.check(globalInventories===0,'Plain Markdown autosaves admitted a global source inventory');
     const observed=p.index.getSourceAcquisitionCounters();
     const fullBuilds=p.index.getSemanticPreparationDiagnostics().fullBuilds-buildsBefore;
     f.check(fullBuilds===0,'Plain Markdown autosaves admitted a full graph rebuild');
     f.check(observed.vaultReads-sourceBefore.vaultReads<=3&&observed.parses-sourceBefore.parses<=3,'Prose-only autosaves repeated body acquisition');
     results.push({mode,view,incomingContributor:!!c.incoming,paused:!!c.paused,backgroundEffort:p.settings.backgroundIndexingEffort,
      saves:3,samples,nodeCount:baseline.length,edgeCount:edges.length,gates:gates.length,presentations,semanticEvents,sceneStable:true,globalInventories,fullBuilds,
      concurrentStatus,editWork:{reads:observed.vaultReads-sourceBefore.vaultReads,parses:observed.parses-sourceBefore.parses,
       parserCalls:editedParses-parsesBefore,urlReads:p.index.getUrlIndexProgress().reads-urlReadsBefore}});
     if(c.paused){
      returning=true;
      const resumed=performance.now();app.workspace.setActiveLeaf(leaf,{focus:true});await f.focus(doc);p.refreshIndexActivity(true);await f.until(settled,'Focused catch-up after paused prose saves');
      const after=p.index.getSourceAcquisitionCounters(),fullBuildAdmissions=p.index.getSemanticPreparationDiagnostics().fullBuilds-buildsBefore;
      f.check(fullBuildAdmissions===0,'Paused edit catch-up admitted a full graph rebuild');inspect();
      f.check(returned&&matchesGeometry(true),'Focus catch-up did not restore the original canvas geometry');
      f.check(!violations.length,'Focus catch-up changed unchanged connectors '+mode+' '+view+': '+JSON.stringify(violations));
      results.at(-1).samples=samples;
      results.at(-1).catchup={elapsedMs:performance.now()-resumed,reads:after.vaultReads-sourceBefore.vaultReads,parses:after.parses-sourceBefore.parses,fullBuildAdmissions};
     }
    }finally{offPaint();offSemantic();observer.disconnect();observer=null;frameWindow.cancelAnimationFrame(frame);frame=null;}
   }
   // Genuine link edits must still converge naturally; no direct index patch or forced refresh.
   await app.vault.modify(edited,'The relationship was removed.');await f.until(()=>settled(true)&&p.index.getNeighborhood(source.path)?.[role].every(row=>row.page.path!==target.path),'Real parent removal');
   await app.vault.modify(edited,editedBody);await f.until(()=>settled()&&p.index.getNeighborhood(source.path)?.[role].some(row=>row.page.path===target.path),'Real parent restoration');
   await p.closeSidecar(leaf,false);leaf.detach();
  }
  return{results,realRelationshipEdits:true,limitations:'Native Windows Electron frames and DOM; macOS and physical mobile remain separate acceptance.'};
 }finally{observer?.disconnect();if(frame!==null&&frame!==undefined)frameWindow?.cancelAnimationFrame(frame);await f.cleanup();}
}

const target=validateTarget({vaultName:process.env.KPLEX_TEST_VAULT_NAME,vaultPath:process.env.KPLEX_TEST_VAULT_PATH,configDir:process.env.KPLEX_TEST_CONFIG_DIR});
if(process.env.KPLEX_TEST_VAULT_NAME!=='kplex-test-small')throw Error('Explicit disposable Small required');
const userData=process.env.KPLEX_OBSIDIAN_USER_DATA??(process.platform==='win32'?join(process.env.APPDATA,'obsidian'):process.platform==='darwin'?join(homedir(),'Library','Application Support','obsidian'):join(homedir(),'.config','obsidian'));
const lock=acquireHostLock({userDataPath:userData});
try{
 const definitions='c.incoming='+JSON.stringify(process.env.KPLEX_PROSE_INCOMING==='true')+';c.paused='+JSON.stringify(process.env.KPLEX_PROSE_PAUSED==='true')+';c.dense='+JSON.stringify(process.env.KPLEX_PROSE_DENSE==='true')+';c.fixturePrefix="__kplex_prose_scene_";c.sessions='+nativeDocumentSessions.toString()+';c.fixture='+nativeBatch270.toString()+';c.originalData='+JSON.stringify(readFileSync(join(target.pluginDir,'data.json'),'utf8'))+';c.originalEnabled='+JSON.stringify(readFileSync(join(target.config,'community-plugins.json'),'utf8'))+';';
 await runControlledProbe('prose-scene-stability',scenario,definitions,['src/main.ts','src/ui/PlexGraph.tsx','src/ui/ThoughtNode.tsx'],{maximumMs:420000});
}finally{lock.release();}
