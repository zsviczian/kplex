/** A partial count can gain evidence. Never allow a known count to fall, become unknown,
 * move to the wrong gate or exceed this fixture's eventual total, even for one frame.
 * The complete graph omits a visible zero even on a gate with hidden connections.
 * The connection indicator itself must stay unchanged when that label disappears. */
export function advanceStartupGate(row,text,empty){
 const partial=text==='…'||/^≥[1-9]\d*$/.test(text);
 if(!partial&&text!==''&&!/^\d+$/.test(text))return false;
 const count=text==='…'?0:Number(text.replace('≥',''));
 if(row.expected!==undefined&&(partial?count>row.expected:count!==row.expected))return false;
 if(text===row.text)return empty===row.empty;
 if(row.text.startsWith('≥')){
  if(count<Number(row.text.slice(1)))return false;
 }else if(row.text!=='…'&&!(row.text==='0'&&text===''&&empty===row.empty))return false;
 row.text=text;row.empty=empty;
 return true;
}

/**
 * Serialized Small-vault startup probe. Hold only the selected real eager snapshot read on the
 * reloaded plugin. The canvas, pre-ready Sidecar, metadata events and repair stay production-owned.
 * The controller and the shared native fixture can both retire the hold after any failure.
 */
export function holdProseStartup(app,c,f,edited,generation){
 const p=f.p,index=p.index,cache=index.indexedDb,phase=c.startup;
 f.check(phase==='pages'||phase==='evidence','Unknown eager hydration boundary');
 f.check(!p.initialIndexComplete&&!index.isFullSnapshotHydrated()&&!index.isOnDemandMode()
  &&index.getSnapshotHydrationDiagnostics().pages===0,'Startup already passed the interception window');
 const key=phase==='pages'?'iterateSnapshotPages':'iterateSnapshotEvidence';
 const descriptor=Object.getOwnPropertyDescriptor(cache,key),original=cache[key];
 let unblock,entered=null,released=false,changes=0,writes=0,metadataText;
 const gate=new Promise(/** Release the blocked native reader exactly once. */ resolve=>unblock=resolve);
 const receipts=[];
 /** Only one matching active generation is delayed. Forward the original invocation and its result. */
 const wrapper=async function(...args){
  const hydration=index.getSnapshotHydrationDiagnostics();
  if(!released&&!entered&&args[0]?.key==='active'&&args[0].generation===generation&&hydration.phase===phase){
   entered={generation,at:performance.now(),hydration};
   await gate;
  }
  return original.apply(this,args);
 };
 /** Restore exact method ownership before resuming the read, including the production retry path. */
 const release=()=>{
  if(released)return;
  released=true;
  if(cache[key]===wrapper){
   if(descriptor)Object.defineProperty(cache,key,descriptor);
   else delete cache[key];
  }
  unblock();
 };
 c.release=release;
 f.restores.push(release);
 cache[key]=wrapper;
 const metadata=app.metadataCache.on('changed',/** Count only this actual owned Markdown source. */ (file,text)=>{
  if(file===edited){changes++;metadataText=text;}
 });
 f.restores.push(/** Retire the native observation even if no editor mounted. */ ()=>app.metadataCache.offref(metadata));
 const modified=app.vault.on('modify',/** Distinguish saves from resolver-only notifications. */ file=>{if(file===edited)writes++;});
 f.restores.push(/** The shared fixture removes this listener before deleting its notes. */ ()=>app.vault.offref(modified));
 /** Capture production counters even when baseline assertions later reject the scene. */
 const capture=label=>({label,phase,entered,released,changes,writes,receipts:[...receipts],
  elapsedMs:entered?performance.now()-entered.at:null,hydration:index.getSnapshotHydrationDiagnostics(),
  initial:p.initialIndexComplete,full:index.isFullSnapshotHydrated(),current:index.hasCurrentFullSemanticGraph(),
  activeGeneration:index.activeSnapshotGeneration,source:index.getSourceAcquisitionCounters(),
  semantic:index.getSemanticPreparationDiagnostics(),work:p.startupDiagnostics.snapshot().sessionWork});
 /** Fail closed on cancellation, supersession, early readiness or watchdog completion. */
 const held=()=>{
  const h=index.getSnapshotHydrationDiagnostics();
  return !!entered&&!released&&index.hasPendingSnapshotHydration()&&h.run===entered.hydration.run
   &&h.phase===phase&&h.outcome==='running'&&index.activeSnapshotGeneration===generation
   &&!p.initialIndexComplete&&!p.getIndexStatus().upToDate&&!index.isFullSnapshotHydrated();
 };
 /** Verify two independent native events, the edited file bytes and the original held reader. */
 const saved=async(before,marker)=>{
  await f.until(()=>writes>before.writes&&changes>before.changes&&metadataText?.includes(marker)&&p.getIndexSourceRevision()>before.revision,
   'Native Sidecar write and metadata delivery during '+phase,12000);
  f.check(app.vault.getFileByPath(edited.path)===edited&&(await app.vault.read(edited)).includes(marker),
   'The expected prose did not reach the edited fixture');
  f.check(held(),'The startup hold ended before the Sidecar autosave');
  receipts.push({writes,changes,revision:p.getIndexSourceRevision(),size:edited.stat.size,elapsedMs:performance.now()-entered.at});
 };
 /** Require real current global semantics and a drained source backlog after releasing the read. */
 const ready=()=>p.initialIndexComplete&&p.getIndexStatus().upToDate&&!index.hasPendingSnapshotHydration()
  &&index.isFullSnapshotHydrated()&&index.hasCurrentFullSemanticGraph()&&index.sourceAcquisition.hasSemanticDependencies()
  &&!index.isBuilding()&&!index.hasActiveSourcePreparation()&&!index.onDemandPreviewTasks.size
  &&index.state.pages.get(edited.path)?.mtime===edited.stat.mtime;
 return {held,release,ready,capture,saved,
  /** Take counters before each distinct editor input, never from an earlier save. */
  before:()=>({writes,changes,revision:p.getIndexSourceRevision()})};
}
