/** Native Sidecar autosaves must retain identities, geometry, gate totals and visibility until a real
 * edit. Optional Eager startup holds the first active page or evidence read through repeated writes,
 * then observes the same scene through ordinary source recovery and global settlement.
 * The opt-in Classic triangle keeps both peers visible during a genuine cross-link edit. */
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {homedir} from 'node:os';
import {runControlledProbe} from './controlledProbe.mjs';
import {nativeBatch270} from './nativeBatch270.mjs';
import {advanceStartupGate,holdProseStartup} from './proseStartup.mjs';
import {nativeDocumentSessions} from './nativeDocumentSessions.mjs';
import {validateTarget} from './runner.mjs';
import {acquireHostLock} from './hostLock.mjs';

/** Only fixture notes/settings in the explicitly selected disposable vault may be changed. */
async function scenario(app,c){
 const f=c.fixture(app,c),results=[];let observer,frame,frameWindow,startup;
 try{
  c.foregroundStartup=true;
  await f.initialize();let p=f.p;
  const target=await f.note('Parent'),field=p.defaultOntologyField('parent');f.check(field,'Configured parent ontology');
  // Give the neighbor incidence beyond the center's immediate links. A sparse replacement
  // can keep the edge mounted but still blink its neighbor's count during revalidation.
  const outside=await f.note('Outside');
  const extra=field+':: [['+outside.basename+']]\n';
  // In the triangle the existing Parent → Outside declaration is a visible peer edge.
  // Only the center owns demand. Demanding the peers separately would mask clipped reads.
  const peer=c.crossLinks?extra:'';
  const body=field+':: [['+target.basename+']]\n'+peer+'\nOrdinary prose.';
  // A second-hop owner reverses the default inferred direction. Its body need not be hot.
  const assetPath=f.folder+'/Offline asset.svg';
  const other=c.stale?await f.note('Other child',body+'\n![['+assetPath+']]'):null;
  // Keep the triangle on one side of Center. Inbound links come from the two peers,
  // with Parent as the actual edited owner of the cross-link.
  const inboundPeers=c.crossLinks&&c.incoming;
  const source=await f.note('Center',c.incoming?'':body),edited=c.incoming?target:source;
  if(!c.incoming)await app.vault.modify(target,extra);
  const toCenter=field+':: [['+source.basename+']]\n';
  let editedBody=c.incoming?extra+toCenter+'\nOrdinary prose.':body;
  if(c.dense)for(let peer=0;peer<24;peer++){
   const note=await f.note('Neighbor '+peer,c.incoming?field+':: [['+source.basename+']]':'');
   if(!c.incoming)editedBody+='\n'+field+':: [['+note.basename+']]';
  }
  const role=c.incoming?'children':'parents';
  if(inboundPeers)await app.vault.modify(outside,toCenter);
  if(c.incoming||c.dense)await app.vault.modify(edited,editedBody);
  // The real coordinator first prepares a persisted topology. A separate reload owns the
  // measured edits, either during its first active snapshot read or after convergence.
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
  for(const mode of c.startup||c.crossLinks?['eager']:['eager','on-demand']){
   if(c.crossLinks)Object.assign(p.settings,{showCrossLinks:true,crossLinkOpacity:85,groupRelations:false,applyPowerFilter:false,
    maxItemCount:12,parentMaxHeight:420,childMaxHeight:420,parentColumns:1,childColumns:1});
   Object.assign(p.settings,{...(c.dense?{maxItemCount:60,parentMaxHeight:220,childMaxHeight:220,parentColumns:2,childColumns:2}:{}),indexingModeDesktop:mode,backgroundIndexingEffort:100,showNeighborCount:true,showFolderNodes:!!c.paused,showTagNodes:false,renderSiblings:false,sidecarMarkdownMode:'source',animationSpeed:200});await p.saveSettings(false,false);
   // Prepare a genuine persisted warm graph outside the measured edit, then retire its owner.
   let generation;
   if(mode==='eager'){
    await f.until(settled,'Warm fixture source convergence');await p.index.sourceAcquisition.flush();p.index.cancelPendingPersistence();
    f.check(await p.index.persistIndexedDbSnapshot(p.index.snapshotPersistGeneration),'Warm fixture snapshot activation');
    if(c.startup){
     const active=await p.index.indexedDb.readSnapshotMeta();
     f.check(active?.key==='active'&&active.schema===3&&!!active.generation,'Active warm fixture generation');
     generation=active.generation;
    }
   }
   if(mode==='eager')setupLeaf.detach();
   p=await f.reload(false,c.stale);
   if(c.startup)startup=c.holdStartup(app,c,f,edited,generation);
   await c.sessions(p).off();
   f.check(p.index.isOnDemandMode()===(mode==='on-demand'),'Actual desktop indexing mode '+mode);
   const leaf=await f.canvas(source),root=leaf.view.contentEl,doc=root.ownerDocument;
   if(startup)await f.until(startup.held,'Intercept actual warm '+c.startup+' reader before global readiness',15000);
   else await f.ready();
   /** Keep a requested node's actual directed role in addition to observing its native DOM. */
   const linked=()=>p.index.getNeighborhood(source.path)?.[role].some(row=>row.page.path===target.path);
   await f.until(()=>linked()&&(startup?startup.held():settled()),'Body ontology ready',startup?15000:60000);
   // Keep the controls separate from the observed typing interval. Navigation is expected to
   // replace the scene. The native window may stop producing animation frames while minimized.
   if(c.control==='navigate'){
    const mounted=file=>[...root.querySelectorAll('.kplex-thought[data-kplex-path]')].some(node=>node.dataset.kplexPath===file.path);
    p.notifyNavigation(target.path,leaf);
    await f.until(()=>mounted(outside)&&mounted(source)&&mounted(other),'Parent and both children during startup',15000);
    p.notifyNavigation(source.path,leaf);
    await f.until(()=>mounted(source)&&mounted(target)&&!mounted(outside)&&!mounted(other)&&linked(),'Return to original center during startup',15000);
   }else if(c.control==='background'){
    const win=await f.focus(doc);
    try{
     win.minimize();
     await f.until(()=>win.isMinimized()&&!win.isFocused(),'Disposable vault left foreground',5000);
     await f.wait(2100);
    }finally{win.restore();await f.focus(doc);}
   }
   if(c.control)f.check(startup.held()&&linked(),'Control lost the original hydration run or local relationship');
   if(inboundPeers){
    // Ordinary Open pins document follow. The native inspect action opens an off-center
    // Markdown peer without navigating the graph when the editor first takes focus.
    await p.openMarkdownInSidecar(leaf,edited,0,true);
    f.workspace.setActiveLeaf(p.sidecarLeaves.get(leaf),{focus:true});
   }else await p.openSidecar(leaf,p.index.get(edited.path));
   const editor=p.sidecarLeaves.get(leaf)?.view.containerEl;
   await f.until(()=>editor?.querySelector('.cm-content')&&(startup?startup.held():settled()),'Sidecar source editor ready',startup?10000:60000);await f.wait(750);
   const session=p.documentSession(leaf);
   const parse=p.index.metadataParser.parse,parser=p.index.metadataParser;
   let editedParses=0;
   parser.parse=async function(text,...args){if(text.includes('Plain prose')){editedParses++;await f.wait(250);}return parse.call(this,text,...args);};
   f.restores.push(()=>{parser.parse=parse;});
   /** Classic chooses the first visible endpoint. Keep its exact directed identity after mounting. */
   const peerHits=()=>[...root.querySelectorAll('.is-cross-link .kplex-edge-hit[data-kplex-edge-id]')];
   const peerIds=['cross:'+target.path+':'+outside.path+':parent','cross:'+outside.path+':'+target.path+':child'];
   /** Compare actual painted opacity, including a replayed arrival on any ancestor. */
   const paintOpacity=path=>{
    if(!path?.isConnected)return 0;
    let opacity=1;
    for(let element=path;element&&element!==root;element=element.parentElement){
     const style=doc.defaultView.getComputedStyle(element);
     if(style.display==='none'||style.visibility!=='visible')return 0;
     if(element===path){
      if(style.stroke==='none'||!(parseFloat(style.strokeWidth)>0))return 0;
      opacity*=Number(style.strokeOpacity);
     }
     opacity*=Number(style.opacity);
    }
    return opacity;
   };
   for(const view of startup||c.crossLinks?['classic']:['classic','mindmap','wuxing']){
    f.check(await session.plexView.requestSelection(view),'Selected native view '+view);
    if(startup){
     if(c.stale)f.workspace.setActiveLeaf(p.sidecarLeaves.get(leaf),{focus:true});
     await f.focus(doc);editor.querySelector('.cm-content').focus();
     await f.until(()=>editor.contains(doc.activeElement)&&p.sidecarLeaves.get(leaf)?.view.file===edited&&linked()&&startup.held(),
      'Pre-ready native Sidecar identity and selected relationship',10000);
    }else await f.ready();
    if(c.crossLinks){
     await f.focus(doc);editor.querySelector('.cm-content').focus();
     await f.until(()=>editor.contains(doc.activeElement)&&p.sidecarLeaves.get(leaf)?.view.file===edited
      &&settled()&&linked()&&peerHits().length===1,'Visible Classic peer link with the Sidecar focused',15000);
    }
    await f.wait(750);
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
    let cross;
    if(c.crossLinks){
     const [hit]=peerHits(),paint=hit?.closest('.kplex-edge-paint'),path=paint?.querySelector('.kplex-edge-visible');
     const id=hit?.dataset.kplexEdgeId,d=path?.getAttribute('d'),opacity=paintOpacity(path);
     const peerRole=c.incoming?'child':'parent';
     for(const file of [source,target,outside]){
      const expected=file===source?'center':peerRole;
      f.check(baseline.some(row=>row.path===file.path&&row.element.classList.contains('kplex-role-'+expected)),
       'Expected '+file.basename+' to be a displayed '+expected);
     }
     f.check(peerHits().length===1&&peerIds.includes(id),'One directed Parent/Outside cross-link');
     f.check(d&&d===hit.getAttribute('d')&&opacity>0&&path.getTotalLength()>0,'Positive painted cross-link between the two displayed peers');
     cross={hit,paint,path,id,d,opacity};
    }
    if(startup)f.check(edges.length&&startup.held()&&baseline.some(row=>row.path===source.path),'Mounted pre-ready center and connector');
    const gates=[...root.querySelectorAll('.kplex-gate-wrap')].map(element=>({element,text:element.textContent,empty:element.classList.contains('is-empty')}));
    if(startup&&!c.dense){
     // Center and peer each have four gates. The peer also links to Outside.
     const children=Number(!!c.stale);
     const totals=c.incoming?[0,1,0,0,2,children,0,0]:[1,0,0,0,1,1+children,0,0];
     f.check(gates.length===totals.length,'Expected both native gate sets');
     gates.forEach((row,i)=>{row.expected=totals[i];});
    }
    f.check(gates.some(row=>row.text),'Visible gate counts in '+view);
    const violations=[],metadataToSettledMs=[];let samples=0,frames=0,mutations=0,presentations=0,semanticEvents=0,concurrentStatus,returning=false,returned=false;
    // Keep independent bounded samples. A persistent failure during the first autosave must
    // not consume the entire report budget before recovery starts.
    const failures={settled:0,held:0,recovery:0};let stage=startup?'held':'settled',input=0;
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
     for(const row of gates){
      const text=row.element.textContent,empty=row.element.classList.contains('is-empty');
      if(!row.element.isConnected||!(startup?c.advanceStartupGate(row,text,empty):row.text===text&&row.empty===empty)){
       reason??='gate-changed '+row.text+' to '+text+' empty '+row.empty+' to '+empty;break;
      }
     }
     const currentEdges=[...root.querySelectorAll('[data-kplex-edge-id]')];
     if(cross){
      const hits=peerHits();
      if(hits.length!==1||hits[0]!==cross.hit||cross.hit.dataset.kplexEdgeId!==cross.id
        ||cross.hit.closest('.kplex-edge-paint')!==cross.paint||cross.paint.querySelector('.kplex-edge-visible')!==cross.path)reason??='cross-link-identity';
      else if(cross.path.getAttribute('d')!==cross.d||cross.hit.getAttribute('d')!==cross.d)reason??='cross-link-geometry';
      else if(!(paintOpacity(cross.path)>=cross.opacity-.01))reason??='cross-link-paint';
     }
     if(currentEdges.length!==edges.length||edges.some(row=>!row.element.isConnected||!currentEdges.includes(row.element)||row.element.getAttribute('d')!==row.d))reason??='edge-identity-or-geometry';
     for(const row of edges){const paint=row.element.closest('.kplex-edge-paint');if(paint?.isConnected&&doc.defaultView.getComputedStyle(paint).opacity!==''&&Number(doc.defaultView.getComputedStyle(paint).opacity)<.99)reason??='edge-arrival-replayed';}
     if(reason&&++failures[stage]<=32){
      const paint=edges.map(row=>row.element.closest('.kplex-edge-paint')).find(element=>element&&Number(doc.defaultView.getComputedStyle(element).opacity)<.99);
      const style=paint&&doc.defaultView.getComputedStyle(paint);
      violations.push({reason,stage,input,at:performance.now(),classes:root.querySelector('.kplex-plex')?.className,
       ...(startup&&failures[stage]===1?{geometry:baseline.slice(0,3).map(row=>({path:row.path,before:row.rect,after:row.element.getBoundingClientRect().toJSON()}))}:{}),
       opacity:style?.opacity,animation:style?.animationName,duration:style?.animationDuration,nodeCounts:[baseline.length,current.length],edgeCounts:[edges.length,currentEdges.length],missingEdges:edges.filter(row=>!row.element.isConnected).slice(0,3).map(row=>row.id),newEdges:currentEdges.filter(element=>!edges.some(row=>row.element===element)).slice(0,3).map(element=>element.dataset.kplexEdgeId),
       layoutRoot:session.plexView.layoutRoot(source.path),lifetime:session.plexView.getLifetime(),activePath:p.settings.lastActivePath});
     }
    };
    frameWindow=doc.defaultView;const tick=()=>{frames++;inspect();frame=frameWindow.requestAnimationFrame(tick);};frame=frameWindow.requestAnimationFrame(tick);
    const attributes=['style','class','d'];
    if(cross)attributes.push('data-kplex-edge-id','opacity','stroke','stroke-width','stroke-opacity','visibility','display');
    observer=new frameWindow.MutationObserver(/** Observe real canvas mutations between frames. */ ()=>{mutations++;inspect();});observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attributes});
    try{
     const beforeStartup=startup?.capture('before-sidecar');
     for(let edit=0;edit<3;edit++){
      const priorFrames=frames;
      input=edit+1;
      const observed=startup?.before(),marker='Plain prose '+view+' '+edit+'.';
      const revision=p.getIndexSourceRevision(),content=editor.querySelector('.cm-content'),native=await f.focus(doc);content.focus();
      for(const type of ['keyDown','keyUp'])native.webContents.sendInputEvent({type,keyCode:edit%2?'End':'Home',modifiers:[require('process').platform==='darwin'?'meta':'control']});
      // Exclude the editor's own debounce. Measure from the matching native save to the
      // existing 40 ms settlement poll, retaining only three elapsed samples per active view.
      let changedAt;
      const event=startup||c.paused?null:app.metadataCache.on('changed',(file,text)=>{
       if(file===edited&&text?.includes(marker))changedAt??=performance.now();
      });
      try{
       await native.webContents.insertText((edit%2?'\n':'')+marker+(edit%2?'':'\n'));
       if(startup)await startup.saved(observed,marker);
       else await f.until(()=>p.getIndexSourceRevision()>revision&&(c.paused||changedAt!==undefined&&settled()),'Native prose autosave '+mode+' '+view);
       if(event)metadataToSettledMs.push(performance.now()-changedAt);
      }finally{if(event)app.metadataCache.offref(event);}
      await f.wait(c.paused?2200:startup?650:300);inspect();
      if(cross)f.check(frames>priorFrames,'Each autosave must have live native frame samples');
     }
     let recovery;
     if(startup){
      f.check(startup.held()&&frames>0,'Three native autosaves and frames must precede readiness');
      recovery={before:beforeStartup,held:startup.capture('three-pre-ready-saves'),heldFrames:frames,heldMutations:mutations,
       heldViolations:failures.held,heldPresentations:presentations,heldSemanticEvents:semanticEvents};
      const released=performance.now();
      stage='recovery';
      startup.release();
      // Do not stop either observer at handover. Retain the same native nodes through global
      // publication, including any delayed source inventory or coalesced post-startup patches.
      await f.until(()=>startup.ready()&&settled()&&linked(),'Eager recovery to a current complete graph',120000);
      await f.wait(750);inspect();
      recovery.after=startup.capture('global-convergence');
      recovery.elapsedMs=performance.now()-released;
      recovery.frames=frames-recovery.heldFrames;recovery.mutations=mutations-recovery.heldMutations;
      recovery.violations=failures.recovery;recovery.presentations=presentations-recovery.heldPresentations;
      recovery.semanticEvents=semanticEvents-recovery.heldSemanticEvents;
      c.progress={phase:'startup-assertions',recovery,violations};
      f.check(startup.ready()&&settled()&&linked()&&recovery.frames>0,'The recovered graph did not stay ready');
      f.check(recovery.after.semantic.fullBuilds===0&&recovery.after.work.fullBuildStarts===0,'Startup prose admitted a full build');
      const h=recovery.after.hydration;
      if(c.stale){
       f.check(h.repairAttempts>0&&p.index.state.pages.has(target.parent.path+'/Offline.md'),'Offline note did not join the finite repair');
       const asset=p.index.state.pages.get(assetPath),file=app.vault.getFileByPath(assetPath);
       f.check(file&&asset?.file===file&&asset.name===file.name&&asset.neighbours.has('folder:'+f.folder),
        'Offline attachment lost its native binding or folder membership');
       f.check(asset.neighbours.has(other.path)&&p.index.state.pages.get(other.path)?.neighbours.has(assetPath),
        'Previously unresolved embed did not converge with the offline attachment');
       f.check(p.index.getIndexDiagnostics().some(row=>row.reason==='complete-snapshot-stale'),'Expected a stale cached graph');
       // The first complete generation must reach disk without returning focus to the canvas.
       // Keep both observers running, and verify actual activation independently of graph readiness.
       const sidecar=p.sidecarLeaves.get(leaf),began=performance.now();
       const editing=()=>doc.hasFocus()&&editor.contains(doc.activeElement)&&f.workspace.activeLeaf===sidecar
        &&sidecar.view.file===edited&&!p.isKplexIndexingForeground();
       f.check(editing(),'The native Markdown sidecar must own focus during the startup save');
       recovery.saveBefore=p.index.getSnapshotPersistenceDiagnostics();
       await f.until(()=>{
        f.check(editing(),'Startup persistence took focus from the sidecar');
        return p.index.activeSnapshotGeneration!==generation&&p.startupDiagnostics.snapshot().sessionWork.completeSnapshotSaves>0;
       },'Startup save activation with the sidecar active',15000);
       const durable=await p.index.indexedDb.readSnapshotMeta();
       recovery.saveAfter=p.index.getSnapshotPersistenceDiagnostics();
       recovery.saveWaitMs=performance.now()-began;
       recovery.sidecarActive=editing();
       f.check(recovery.sidecarActive&&durable?.key==='active'&&!!durable.generation&&durable.generation!==generation
        &&durable.generation===p.index.activeSnapshotGeneration&&recovery.saveAfter.writer.outcome==='complete'
        &&p.startupDiagnostics.snapshot().sessionWork.completeSnapshotSaves===1,'One current startup generation must activate in the editor');
      }
      f.check(h.attempts===1&&h.observedSaves>=3&&h.editedFiles===1&&h.outcome==='complete','Repeated or missed startup recovery');
      f.check(recovery.after.work.sourceInventoryPasses===0,'Startup prose triggered a global source inventory');
      f.check(gates.every(row=>!/[≥…]/.test(row.text)),'Unresolved gate after global convergence');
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
     if(!startup)f.check(globalInventories===0,'Plain Markdown autosaves admitted a global source inventory');
     const observed=p.index.getSourceAcquisitionCounters();
     const fullBuilds=p.index.getSemanticPreparationDiagnostics().fullBuilds-buildsBefore;
     f.check(fullBuilds===0,'Plain Markdown autosaves admitted a full graph rebuild');
     f.check(observed.vaultReads-sourceBefore.vaultReads<=3&&observed.parses-sourceBefore.parses<=3,'Prose-only autosaves repeated body acquisition');
     results.push({mode,view,control:c.control||null,incomingContributor:!!c.incoming,stale:!!c.stale,paused:!!c.paused,backgroundEffort:p.settings.backgroundIndexingEffort,
      ...(cross?{crossLink:{id:cross.id,opacity:cross.opacity,frames,mutations}}:{}),
      saves:3,samples,metadataToSettledMs,nodeCount:baseline.length,edgeCount:edges.length,gates:gates.length,presentations,semanticEvents,sceneStable:true,globalInventories,fullBuilds,
      concurrentStatus,recovery,editWork:{reads:observed.vaultReads-sourceBefore.vaultReads,parses:observed.parses-sourceBefore.parses,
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
   /** A genuine relationship change after recovery must reach both the index and native renderer. */
   const change=async(text,add)=>{
    if(startup){
     const sidecar=p.sidecarLeaves.get(leaf)?.view,prior=startup.before();
     f.check(sidecar?.file===edited&&sidecar.editor,'Sidecar still owns the exact fixture');
     sidecar.editor.setValue(text);
     await f.until(()=>startup.before().writes>prior.writes&&startup.before().changes>prior.changes,'Genuine native relationship write');
     f.check(await app.vault.read(edited)===text,'Genuine Sidecar write reached disk');
    }else await app.vault.modify(edited,text);
    await f.until(()=>settled(!add)&&(add?linked():p.index.getNeighborhood(source.path)?.[role].every(row=>row.page.path!==target.path))
     &&(!startup||startup.ready()&&[...root.querySelectorAll('.kplex-thought[data-kplex-path]')].some(element=>element.dataset.kplexPath===target.path)===add),
     add?'Real parent restoration':'Real parent removal');
   };
   if(c.crossLinks){
    // Change only the peer declaration. Losing a primary neighbor must not satisfy this control.
    const original=await app.vault.read(target),removed=original.replace(extra.trimEnd(),'Peer relationship removed.');
    f.check(removed!==original,'The edited peer still contains the original declaration');
    const report=results.at(-1).crossLink;
    for(const present of [false,true]){
     const text=present?original:removed;
     if(c.incoming){
      const sidecar=p.sidecarLeaves.get(leaf)?.view;
      f.check(sidecar?.file===target&&sidecar.editor,'Sidecar owns the cross-link source');
      sidecar.editor.setValue(text);
     }else await app.vault.modify(target,text);
     await f.until(()=>{
      if(!settled()||!linked()||!p.index.getNeighborhood(source.path)?.[role].some(row=>row.page.path===outside.path))return false;
      if(p.index.state.pages.get(target.path)?.neighbours.has(outside.path)!==present)return false;
      const hits=peerHits();
      return present?hits.length===1&&hits[0].dataset.kplexEdgeId===report.id&&paintOpacity(hits[0].closest('.kplex-edge-paint')?.querySelector('.kplex-edge-visible'))>0:hits.length===0;
     },present?'Restore the visible peer relationship':'Remove only the peer relationship');
     f.check(await app.vault.read(target)===text,'Genuine cross-link edit reached disk');
    }
    report.removedAndRestored=true;
   }else{await change('The relationship was removed.',false);await change(editedBody,true);}
   if(startup)f.check(p.index.getSemanticPreparationDiagnostics().fullBuilds===0,'Post-recovery link edit admitted a full build');
   await p.closeSidecar(leaf,false);leaf.detach();
  }
  return{results,realRelationshipEdits:true,limitations:'Native Windows Electron frames and DOM; macOS and physical mobile remain separate acceptance.'};
 }catch(error){
  if(startup)c.progress={...c.progress,startup:startup.capture('failure')};
  throw error;
 }finally{startup?.release();observer?.disconnect();if(frame!==null&&frame!==undefined)frameWindow?.cancelAnimationFrame(frame);await f.cleanup();}
}

const target=validateTarget({vaultName:process.env.KPLEX_TEST_VAULT_NAME,vaultPath:process.env.KPLEX_TEST_VAULT_PATH,configDir:process.env.KPLEX_TEST_CONFIG_DIR});
if(process.env.KPLEX_TEST_VAULT_NAME!=='kplex-test-small')throw Error('Explicit disposable Small required');
const requested=process.env.KPLEX_PROSE_STARTUP;
const startup=requested==='true'?'evidence':requested==='false'?'':requested??'';
const stale=process.env.KPLEX_PROSE_STALE==='true';
const control=process.env.KPLEX_PROSE_CONTROL??'';
const crossLinks=process.env.KPLEX_PROSE_CROSS_LINKS==='true';
if(crossLinks&&(startup||stale||control||process.env.KPLEX_PROSE_DENSE==='true'||process.env.KPLEX_PROSE_PAUSED==='true'))
 throw Error('Cross-link continuity uses the settled Classic triangle. Select only the optional incoming direction.');
if(control&&(!stale||!['navigate','background'].includes(control)))throw Error('Use navigate or background with stale startup');
if(stale&&(!startup||process.env.KPLEX_PROSE_DENSE==='true'))throw Error('Stale parent counts require the two-node startup scene');
if(startup&&(!['pages','evidence'].includes(startup)||process.env.KPLEX_PROSE_PAUSED==='true'))throw Error('Use pages or evidence with active background indexing for startup');
const userData=process.env.KPLEX_OBSIDIAN_USER_DATA??(process.platform==='win32'?join(process.env.APPDATA,'obsidian'):process.platform==='darwin'?join(homedir(),'Library','Application Support','obsidian'):join(homedir(),'.config','obsidian'));
const lock=acquireHostLock({userDataPath:userData});
try{
 const definitions='c.incoming='+JSON.stringify(process.env.KPLEX_PROSE_INCOMING==='true')+';c.paused='+JSON.stringify(process.env.KPLEX_PROSE_PAUSED==='true')+';c.dense='+JSON.stringify(process.env.KPLEX_PROSE_DENSE==='true')+';c.fixturePrefix="__kplex_prose_scene_";c.sessions='+nativeDocumentSessions.toString()+';c.fixture='+nativeBatch270.toString()+';c.originalData='+JSON.stringify(readFileSync(join(target.pluginDir,'data.json'),'utf8'))+';c.originalEnabled='+JSON.stringify(readFileSync(join(target.config,'community-plugins.json'),'utf8'))+';';
 const startupDefinition=startup?'c.startup='+JSON.stringify(startup)+';c.stale='+JSON.stringify(stale)+';c.control='+JSON.stringify(control)+';c.holdStartup='+holdProseStartup.toString()+';c.advanceStartupGate='+advanceStartupGate.toString()+';':'';
 await runControlledProbe('prose-scene-stability',scenario,definitions+startupDefinition+'c.crossLinks='+JSON.stringify(crossLinks)+';',['src/main.ts','src/ui/PlexGraph.tsx','src/ui/ThoughtNode.tsx'],{maximumMs:420000});
}finally{lock.release();}
