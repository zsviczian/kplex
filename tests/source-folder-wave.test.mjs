/** Folder-wave admission through the actual create callback, complete GraphIndex and real IDB.
 * These host fixtures model event order/tree identity; native timing and resource savings are
 * separate acceptance lanes. Center deletion checks retained pairs through navigation, late
 * events and held evidence loading. Rename coverage includes independent note names followed by
 * delayed child events for a parent move, verified returns to an original path, live file transfers
 * and replacements. An emptied folder must account for each retired child in one native wave.
 * A rejected snapshot exercises a native folder burst while the structural builder is private.
 * A fully restored cached presentation keeps exact folder evidence through pending source work.
 * No test manufactures complete/fresh graph flags or receipt trust. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import ts from 'typescript';
import {contributorBrowserBundle, contributorBrowserInitialize} from './support/contributorBrowserFixture.mjs';
import {chromiumHarness} from './support/browserTypeScript.mjs';
import {centerGateSettings} from './support/requestedCenterGateFixture.mjs';

/** Preserve the actual native Vault event owner without plugin startup or a native app. */
function externalVaultEventSource(event,factoryName) {
  const source=ts.createSourceFile('main.ts',readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true);
  let callback;
  /** The registered reactive owner is distinct from the pre-restore availability listener. */
  const visit=node=>{
    if(ts.isMethodDeclaration(node)&&node.name.getText(source)==='registerReactiveIndexListeners'){
      const find=child=>{
        if(ts.isCallExpression(child)&&child.expression.getText(source)==='this.app.vault.on'
          &&child.arguments[0]?.getText(source)===JSON.stringify(event))callback=child.arguments[1].getText(source);
        ts.forEachChild(child,find);
      };find(node);
    }
    ts.forEachChild(node,visit);
  };visit(source);assert(callback,'Production reactive Vault:'+event+' owner is required');
  return ts.transpileModule(`const ${factoryName}=function(){return ${callback};};`,{
    compilerOptions:{target:ts.ScriptTarget.ES2021,module:ts.ModuleKind.None},
  }).outputText;
}

/** Preserve actual settings-save/refresh bodies; the fixture supplies persistence and periodic-clock ports. */
function pluginSettingsMethodSource(name) {
  const source=ts.createSourceFile('main.ts',readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true);let method;
  const visit=node=>{if(ts.isMethodDeclaration(node)&&node.name.getText(source)===name)method=node;ts.forEachChild(node,visit)};visit(source);assert(method);
  return ts.transpileModule(`const plugin_${name}=${method.modifiers?.some(node=>node.kind===ts.SyntaxKind.AsyncKeyword)?'async ':''}function(${method.parameters.map(node=>node.getText(source)).join(',')})${method.body.getText(source)};`,{compilerOptions:{target:ts.ScriptTarget.ES2021,module:ts.ModuleKind.None}}).outputText;
}

const bundle=await contributorBrowserBundle(['src/index/GraphIndex.ts','src/index/GraphBuilder.ts','src/adapters/obsidian/indexPathPolicy.ts','src/core/graph/settingsPolicy.ts','src/core/contracts/ontologyConfiguration.ts','src/core/plex/attachmentVisibility.ts','src/core/contracts/appearance.ts','src/adapters/obsidian/savedSettingsRefresh.ts']);
const initialize=`(()=>{
  const M=sourceModules,TFile=window.ContributorFile,TFolder=window.ContributorFolder,canIndexPath=M.canIndexPath;
  const Platform={isIosApp:false};
  const {ATTACHMENT_VISIBILITY_KEYS,reconcileAttachmentVisibility,captureSettingsPolicy,classifySettingsChange,isStyleOnlySettingsChange,ontologyConfiguration,STYLE_SETTINGS_KEYS,SavedSettingsRefresh}=M;
  const Notice=class{constructor(message){throw Error('Unexpected fixture notice: '+message)}};
  ${pluginSettingsMethodSource('saveSettings')}
  ${pluginSettingsMethodSource('refreshSavedSettings')}
  ${pluginSettingsMethodSource('hasIndexMaintenanceDemand')}
  ${pluginSettingsMethodSource('onKplexViewClosed')}
  ${pluginSettingsMethodSource('countDeletedMarkdownFile')}
  ${pluginSettingsMethodSource('retireReactiveMarkdownFile')}
  ${pluginSettingsMethodSource('requestSnapshotStructureRecovery')}
  ${pluginSettingsMethodSource('remapReactiveFilePath')}
  window.closeLastPlex=plugin_onKplexViewClosed;
  ${externalVaultEventSource('create','makeExternalCreate')}
  ${externalVaultEventSource('rename','makeExternalRename')}
  ${externalVaultEventSource('delete','makeExternalDelete')}
  let sequence=0;
  /** Extend only the native tree ports: the shared fixture otherwise flattens getRoot on each read. */
  window.folderWaveFixture=async(options={})=>{
    const name='folder174-'+(++sequence),f=await fixture(name),root=f.app.vault.getRoot(),folders=new Map([['',root],['/',root]]),aliases=new Map();
    const treeRoot=()=>{f.work.rootEnumerations++;return root;};
    f.app.vault.getRoot=treeRoot;f.app.vault.getFolderByPath=path=>folders.get(path)??null;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??folders.get(path)??null;
    const fallback=f.app.metadataCache.getFirstLinkpathDest;
    f.app.metadataCache.getFirstLinkpathDest=(literal,owner)=>aliases.has(literal)?f.files.get(aliases.get(literal))??null:fallback(literal,owner);
    /** Native fixture mutation only: publishing the create event remains the actual host owner. */
    const folder=(path,parent=root)=>{const item=new TFolder();item.path=path;item.name=path.split('/').pop();item.parent=parent;parent.children.push(item);folders.set(path,item);return item;};
    const established=folder('Journal');
    const expired=options.interrupted?folder('Expired'):null;
    const add=(path,text='',frontmatter={})=>{const file=f.add(path,text,frontmatter),slash=path.lastIndexOf('/'),parent=slash<0?root:folders.get(path.slice(0,slash));ok(parent,'Fixture parent exists');file.parent=parent;parent.children.push(file);return file;};
    const ref=add('Ref.md','Friends:: [[Journal/Date/Note]] [[Alias174]] [[Note]]'),old=add('Note.md',''),other=add('Other.md','Friends:: [[Unchanged]]');
    for(let n=0;n<(options.unrelated??3);n++)add('Unrelated-'+n+'.md','');
    f.app.metadataCache.resolvedLinks[ref.path]={'Note.md':1};f.app.metadataCache.unresolvedLinks[ref.path]={'Journal/Date/Note':1,Alias174:1};
    if(options.existing)folder('Journal/Date',established);
    let tree=null;
    if(options.deleteTree){
      const imported=folder('Journal/Date',established),nested=folder('Journal/Date/Nested',imported);
      const note=add(nested.path+'/Note.md',options.plain?'[[Other]]':'Friends:: [[Other]]',{aliases:['Alias174']}),attachment=add(nested.path+'/Picture.svg');
      if(options.plain)f.app.metadataCache.resolvedLinks[note.path]={[other.path]:1};
      if(options.inbound){
        f.metadata.get(other.path).frontmatter.Friends='[['+note.path+']]';
        f.app.metadataCache.resolvedLinks[other.path]={[note.path]:1};
      }
      folder(nested.path+'/Empty',nested);aliases.set('Alias174',note.path);
      f.app.metadataCache.resolvedLinks[ref.path]={'Note.md':1,[note.path]:1};
      f.app.metadataCache.unresolvedLinks[ref.path]={'Journal/Date/Note':1};
      tree={imported,nested,note,attachment};
    }
    const settings={...(${centerGateSettings.toString()})({renderSiblings:false}),hierarchy:{hidden:[],parents:[],children:[],leftFriends:['Friends'],rightFriends:[],previous:[],next:[]},
      inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],indexingMode:options.mode??'eager',urlIndexingMode:'on-demand',lastActivePath:'Ref.md',pinnedNodes:[]};
    let revision=0,wholePasses=0;const rebuildRequests=[],confirmedDeletes=[];const plugin={app:f.app,settings,getIndexSourceRevision:()=>revision,
      retireDeletedPaths(path,folder){confirmedDeletes.push([path,folder]);},
      startupDiagnostics:{mark(){},count(){},phase(){},processed(){},recordWork(key){if(key==='sourceInventoryPasses')wholePasses++;}},
      dirtyMarkdownPaths:new Set(),deletedMarkdownFiles:new WeakSet(),managedCreatedPaths:new Map(),initialIndexComplete:true,rebuildTask:null,
      renameMetadataSuppressions:new Map(),remapNavigationPaths(){return false;},managedMetadataWrites:new Map(),managedCreatedFiles:new WeakSet(),
      countDeletedMarkdownFile:plugin_countDeletedMarkdownFile,retireReactiveMarkdownFile:plugin_retireReactiveMarkdownFile,settlePatchOnlyBacklogIfIdle(){},
      requestSnapshotStructureRecovery:plugin_requestSnapshotStructureRecovery,
      remapReactiveFilePath:plugin_remapReactiveFilePath,
      pruneManagedMetadataWrites(){},adjustCachedMarkdownFileCount(){},notifyIndexStatus(){},hasVisibleKplexSurface:()=>true,
      hasIndexMaintenanceDemand:plugin_hasIndexMaintenanceDemand,scheduleRebuild(reason){rebuildRequests.push(reason);}};
    f.app.vault.getName=()=>name;
    let parseCalls=0;
    /** Each actual plugin-index lifetime gets its own ordinary parser observer. */
    const makeIndex=()=>{const owner=new M.GraphIndex(plugin,f.app);plugin.index=owner;owner.scheduleOrphanCleanup=()=>{};
      const parse=owner.metadataParser.parse.bind(owner.metadataParser);owner.metadataParser.parse=async(...args)=>{parseCalls++;return parse(...args);};return owner;};
    let index=makeIndex();
    const register=()=>f.app.vault.on('create',makeExternalCreate.call(plugin));
    // Cold ordering is an explicit conservative control, not a synthetic proof handoff.
    const mainFirst=options.order==='main-first';let mainRef=mainFirst?register():null;
    if(options.physicalBootstrap||options.mode==='on-demand'){
      ok(await index.initializeOnDemandBaseline(),'Real complete physical baseline with partial semantics');
      if(options.physicalBootstrap)index.enableGlobalSourceInventoryIfConfigured();
    }
    else ok(await index.rebuild(),'Real complete Eager graph');
    const initialPublication=index.generation;
    ok(await index.sourceAcquisition.flush(),'Actual initial source authority');
    if(!options.physicalBootstrap&&options.mode!=='on-demand'){
      equal(index.generation,initialPublication,'Storage-only startup dependency closure does not recompile published native inputs');
      equal(index.sourceAcquisition.pendingGraphSources()?.size,0,'No redundant graph backlog after actual initial source closure');
      ok(!index.eagerGraphMaintenanceTask,'Startup closure starts no redundant per-note graph maintenance');
    }
    if(options.sourceBacked){
      // Retain genuine durable source heads, then take the actual cache-absent restart route.
      index.cancelPendingPersistence();index.destroy();index=makeIndex();
      ok(await index.initializeOnDemandBaseline(),'Actual local physical bootstrap in an Eager session');
      await index.restorePersistedSnapshot(['Ref.md']);await index.waitForSnapshotHydration();
      ok(await index.sourceAcquisition.flush(),'Restart source authority closes');
      ok(index.sourceBackedStartup&&index.sourceNodeVocabularyPublished,'Actual source-backed complete node catalog publishes');
      ok(!index.fullSnapshotHydrated&&!index.fullSnapshotFresh,'No manufactured complete semantic graph');
    }
    if(expired){
      index.cancelPendingPersistence();
      ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Persist the current graph before the offline removal');
      index.destroy();folders.delete(expired.path);root.children=root.children.filter(item=>item!==expired);index=makeIndex();
      plugin.initialIndexComplete=false;
      const build=M.GraphBuilder.prototype.buildStructuralNodeBaseline;
      /** A real foreground notification retires the optional baseline after the saved tree was rejected. */
      M.GraphBuilder.prototype.buildStructuralNodeBaseline=async function(...args){
        const result=await build.apply(this,args);revision++;f.app.metadataCache.trigger('changed',ref);return result;
      };
      try{
        const restored=await index.restorePersistedSnapshot(['Ref.md'],{deferEagerVocabulary:true,deferEagerUrlRestore:true});
        ok(restored.partial&&!restored.fresh,'Stale preview available');
        ok(!(await index.waitForSnapshotHydration()).restored,'Structural preview stays read only');
        ok(index.hasRejectedStructuralPreview(),'No physical graph to qualify folder events');
        ok(await index.flushSourceRepository(),'The independent restart proof closes');
      }finally{M.GraphBuilder.prototype.buildStructuralNodeBaseline=build;}
    }
    let heldHydration=null;
    if(options.heldHydration){
      ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Actual complete snapshot writer commits restart input');
      index.cancelPendingPersistence();index.destroy();index=makeIndex();
      const iterate=index.indexedDb.iterateSnapshotEvidence;let release,entered,finished;
      const gate=new Promise(resolve=>{release=resolve}),held=new Promise(resolve=>{entered=resolve}),done=new Promise(resolve=>{finished=resolve});
      /** Hold actual evidence hydration after the complete saved-page publication milestone. */
      index.indexedDb.iterateSnapshotEvidence=async function(...args){entered();await gate;try{return await iterate.apply(this,args);}finally{finished();}};
      const restoring=index.restorePersistedSnapshot(['Ref.md']),task=index.waitForSnapshotHydration();
      await Promise.race([held,task.then(()=>{throw new Error('Real restart ended before held evidence hydration');})]);
      heldHydration={release,restoring,task,done};
    }
    if(!mainRef)mainRef=register();
    const renameRef=options.nativeRename?f.app.vault.on('rename',makeExternalRename.call(plugin)):null;
    const deleteRef=options.deleteTree||options.nativeDelete?f.app.vault.on('delete',makeExternalDelete.call(plugin)):null;
    const repo=index.sourceAcquisition.repository,work={inspections:[],visits:[],writes:[],headPages:0};
    for(const key of ['inspect','visit','replace','tombstone','headPage']){const original=repo[key];repo[key]=function(...args){
      if(key==='inspect')work.inspections.push(args[0]);else if(key==='visit')work.visits.push(args[0]+':'+args[1]);
      else if(key==='headPage')work.headPages++;else work.writes.push(key+':'+(key==='replace'?args[0].sourceId:args[0]));return original.apply(this,args);
    };}
    const reset=()=>{wholePasses=0;parseCalls=0;work.inspections.length=work.visits.length=work.writes.length=0;work.headPages=0;f.reads.length=0;f.work.reset();};
    reset();
    /** Finish the real acquisition/journal owner; no readiness field or dependency row is assigned. */
    const settle=async()=>{for(let n=0;n<6;n++)if(await index.sourceAcquisition.flush()){await index.physicalFolderValidationTask;return true;}return false;};
    const createFolder=(item)=>{revision++;f.app.vault.trigger('create',item);};
    const createFile=(item,metadata=true)=>{revision++;f.app.vault.trigger('create',item);if(metadata)f.app.metadataCache.trigger('changed',item);};
    /** Move the exact native fixture identity, then deliver the real source and main rename owners. */
    const rename=(file,path)=>{const old=file.path,metadata=f.metadata.get(old),text=f.texts.get(old);f.files.delete(old);f.metadata.delete(old);f.texts.delete(old);
      file.path=path;file.name=path.split('/').pop();file.basename=file.name.replace(/\\.[^.]+$/,'');
      f.files.set(path,file);f.metadata.set(path,metadata);f.texts.set(path,text);revision++;f.app.vault.trigger('rename',file,old);};
    /** Deliver naming of an empty native folder through both actual registered event owners. */
    const renameNativeFolder=async(item,path)=>{equal(item.children.length,0,'This fixture names an empty folder');
      const old=item.path;folders.delete(old);item.path=path;item.name=path.split('/').pop();folders.set(path,item);
      revision++;f.app.vault.trigger('rename',item,old);await index.folderRenameTasks.get(item);};
    const target=(parent=folders.get('Journal/Date'))=>{const file=add(parent.path+'/Note.md','',{aliases:['Alias174']});aliases.set('Alias174',file.path);
      f.app.metadataCache.resolvedLinks[ref.path]={'Note.md':1,[file.path]:2};f.app.metadataCache.unresolvedLinks[ref.path]={};return file;};
    const closeWave=()=>{const before=index.sourceAcquisition.getMaintenanceRevision();f.app.metadataCache.trigger('resolved');return index.sourceAcquisition.getMaintenanceRevision()-before;};
    /** Native lookup drops the exact subtree before delivering root-only or per-child notifications. */
    const deleteTree=(order,beforeDelivery)=>{
      const entries=[],pending=[tree.imported];
      while(pending.length){const item=pending.pop();entries.push(item);if(item instanceof TFolder)pending.push(...item.children);}
      for(const item of entries){if(item instanceof TFolder)folders.delete(item.path);else{f.files.delete(item.path);f.metadata.delete(item.path);f.texts.delete(item.path);}}
      tree.imported.parent.children=tree.imported.parent.children.filter(item=>item!==tree.imported);
      f.app.metadataCache.resolvedLinks[ref.path]={'Note.md':1};
      f.app.metadataCache.unresolvedLinks[ref.path]={'Journal/Date/Note':1,Alias174:1};
      beforeDelivery?.();
      const delivered=order==='no-delivery'?[]:order==='folder-only'?[tree.imported]:order==='child-first'?entries.reverse():entries;
      for(const item of delivered){revision++;f.app.vault.trigger('delete',item);}
      return entries;
    };
    /** Deliver one observed native deletion with the original identity after removing it from lookup. */
    const detach=item=>{
      if(item instanceof TFolder)folders.delete(item.path);else{f.files.delete(item.path);f.metadata.delete(item.path);f.texts.delete(item.path);}
      item.parent.children=item.parent.children.filter(child=>child!==item);
      revision++;f.app.vault.trigger('delete',item);
    };
    /** Publish each native folder while empty, then add the accepted portion of the import. */
    const createImportTree=()=>{
      const imported=folder('Journal/Date',established);createFolder(imported);
      const nested=folder(imported.path+'/Nested',imported);createFolder(nested);
      createFolder(folder(nested.path+'/Empty',nested));
      const note=add(nested.path+'/Note.md','Friends:: [[Other]]',{aliases:['Alias174']});createFile(note);
      aliases.set('Alias174',note.path);f.app.metadataCache.resolvedLinks[ref.path]={'Note.md':1,[note.path]:1};
      f.app.metadataCache.unresolvedLinks[ref.path]={'Journal/Date/Note':1};
      tree={imported,nested,note};return tree;
    };
    /** Move the same native tree with the root event either before or after descendant lookup changes. */
    const renameTree=(destination,lateChild,afterRoot)=>{
      const previous=tree.imported.path,pending=[tree.imported],changes=[];
      while(pending.length){const item=pending.pop(),old=item.path,path=destination+old.slice(previous.length);changes.push({item,old});
        if(item instanceof TFolder){folders.delete(old);folders.set(path,item);pending.push(...item.children);}
        else{const text=f.texts.get(old),metadata=f.metadata.get(old);f.files.delete(old);f.metadata.delete(old);f.texts.delete(old);
          f.files.set(path,item);f.metadata.set(path,metadata);f.texts.set(path,text);}
        item.path=path;item.name=path.split('/').pop();
        if(afterRoot&&item===tree.imported){revision++;f.app.vault.trigger('rename',item,previous);afterRoot();}
      }
      aliases.set('Alias174',tree.note.path);f.app.metadataCache.resolvedLinks[ref.path]={'Note.md':1,[tree.note.path]:1};
      if(!afterRoot){revision++;f.app.vault.trigger('rename',tree.imported,previous);}
      if(lateChild)for(const {item,old} of changes.slice(1)){revision++;f.app.vault.trigger('rename',item,old);}
      return index.folderRenameTasks.get(tree.imported);
    };
    return {f,index,plugin,root,folders,established,folder,add,ref,old,other,repo,work,target,createFolder,createFile,rename,renameNativeFolder,closeWave,settle,reset,heldHydration,tree,deleteTree,createImportTree,renameTree,rebuildRequests,confirmedDeletes,detach,
      get wholePasses(){return wholePasses;},get summary(){return {wholePasses,markdownEnumerations:f.work.markdownEnumerations,headPages:work.headPages,reads:[...f.reads],parses:parseCalls};},
      close(){f.app.vault.offref(mainRef);if(renameRef)f.app.vault.offref(renameRef);if(deleteRef)f.app.vault.offref(deleteRef);index.destroy();f.close();}};
  };
  /** Inspect only one authenticated source's exact lexical bindings after ordinary event maintenance. */
  window.folderResolution=async(f,path)=>{const rows=[];equal(await f.repo.visit(path,'resolution',records=>{rows.push(...records);return true;}),'ready','Current stored resolution');return rows.filter(record=>record.kind==='reference-resolution').map(record=>({raw:record.rawTarget,target:record.target?.entity?.id,kind:record.target?.entity?.kind}));};
  window.installPinSaveFixture=p=>{const saved=[];p.persistSettingsSnapshot=async()=>{saved.push(structuredClone(p.settings));};p.refreshPeriodicPins=()=>{};p.savedSettingsPolicy=captureSettingsPolicy(p.settings);p.saveSettings=plugin_saveSettings;p.refreshSavedSettings=plugin_refreshSavedSettings;return saved;};
  return true;
})()`;

/** Exercise the real native event callbacks and publication owners, including the interval
 * between publishing navigable snapshot pages and loading their evidence. */
async function deleteLinkedCenter({interrupted, heldHydration, order, prepared, inbound, plain, mode, edited, early, startup, replace}) {
  const f = await folderWaveFixture({deleteTree: true, interrupted, heldHydration, mode, inbound: edited ? !inbound : inbound, plain});
  const {index, tree: {note, imported}, other} = f;
  let release;
  try {
    const source = note.path, target = other.path;
    release = index.acquireSemanticDemand(source);
    await Promise.all([...index.onDemandTasks.values()]);
    if (edited) {
      other.stat.mtime++;
      f.f.metadata.set(target, {frontmatter: inbound ? {Friends: '[[' + source + ']]'} : {}, links: []});
      f.f.app.metadataCache.resolvedLinks[target] = inbound ? {[source]: 1} : {};
      f.f.app.metadataCache.trigger('changed', other);
    }
    if (prepared) ok(await index.prepareRelationshipPair(source, target), 'Prepare the selected physical relationship');
    ok(index.get(source)?.neighbours.has(target), 'The temporary center links to the surviving note');
    const before = index.explainRelationship(target, source);
    const leftBefore = index.gateStats(index.get(target)).left.visibleCount;
    if (prepared && !plain) ok(before.decisions.some(
      /** Check that the selected pair really includes the property being retired. */
      d => d.evidence.declaredByPath === source && d.evidence.sourceKind === 'inline-ontology'), 'Actual declared ontology');
    if (edited) equal(before.decisions.some(/** The exact lookup sees the new declaration or removal. */
      d => d.evidence.declaredByPath === target), inbound, 'The edit is newer than the graph');
    if (early) {
      f.f.app.vault.trigger('delete', imported);
      ok(index.get(source)?.file === note, 'A native file is still present');
      equal(f.confirmedDeletes, [], 'No navigation callback while the folder still exists');
    }
    f.deleteTree(order, /** Simulate a detached subtree whose native children are no longer available. */ () => {
      if (order === 'folder-only') imported.children.length = 0;
      delete f.f.app.metadataCache.resolvedLinks[source];
      if (inbound) {
        f.f.app.metadataCache.resolvedLinks[target] = {};
        f.f.app.metadataCache.unresolvedLinks[target] = {[source]: 1};
      }
    });
    if (startup === 'folder') await index.updateHostFolderAvailability(imported.path);
    if (startup === 'file') index.updateHostFileAvailability(source);
    await index.waitForStructuralMaintenance();
    const stats = index.getIndexRecoveryDiagnostics().deletion;
    equal(stats.earlyEvents, early ? 1 : 0, 'Early events are counted only at intake');
    equal(f.confirmedDeletes, early ? [[imported.path, true]] : [], 'Only a confirmed early folder delete needs a deferred navigation callback');
    equal(stats.folderEvents > 0, !startup, 'Only reactive folder notifications contribute to the folder count');
    ok(stats.maxPublicationMs >= 0, 'Cleanup has an aggregate timing receipt');
    equal(stats.retiredPairs, prepared ? 1 : 0, 'One exact physical relationship retired across all event orders');
    if (!prepared && heldHydration && inbound) {
      ok(index.relationshipPairTasks.size === 1, 'Only the actual incoming note needs evidence during private hydration');
      await Promise.all(index.relationshipPairTasks.values());
    }
    /** A center may remain a ghost. Only an independent reference can keep it connected. */
    const check = phase => {
      ok(!index.get(source)?.file, phase + ' releases the deleted native file');
      for (const [from, to] of [[source, target], [target, source]]) {
        equal(!!index.get(from)?.neighbours.has(to), !!inbound, phase + ' directed adjacency ' + from);
        const facts = index.explainRelationship(from, to)?.decisions ?? [];
        ok(facts.every(/** No old editable source in either direction. */ d => d.evidence.declaredByPath !== source),
          phase + ' no deleted relationship provenance');
        if (inbound) ok(facts.some(/** Verified reverse property belongs to the survivor. */ d => d.evidence.declaredByPath === target),
          phase + ' retains the surviving declaration');
      }
      const view = index.getNeighborhood(target);
      if (view) {
        const rows = [...view.leftFriends, ...view.rightFriends, ...view.children, ...view.parents];
        equal(rows.filter(/** The center must occur at most once. */ n => n.page.path === source).length,
          inbound ? 1 : 0, phase + ' visible incidence');
      }
    };
    check('Deletion');
    if (!plain && !inbound && !edited) equal(index.gateStats(index.get(target)).left.visibleCount, leftBefore - 1,
      'Left gate loses only the removed inline friend');
    release();
    release = index.acquireSemanticDemand(target);
    check('Navigation');
    await Promise.all([...index.onDemandTasks.values()]);
    f.f.app.metadataCache.trigger('changed', note);
    f.f.app.metadataCache.trigger('resolve', note);
    check('Late metadata');
    if (inbound && !heldHydration) {
      ok(await index.prepareRelationshipPair(target, source), 'Reinspect the selected ghost in the opposite direction');
      check('After inspection');
    }
    if (heldHydration) {
      f.heldHydration.release();
      await f.heldHydration.task;
      check('After interrupted hydration');
    }
    if (replace) {
      const read = index.sourceAcquisition.prepareRequestedPair.bind(index.sourceAcquisition);
      let replacement;
      /** Replace the ghost between selected compilation and the exact publication fence. */
      index.sourceAcquisition.prepareRequestedPair = async (...args) => {
        const result = await read(...args);
        replacement = f.f.add(source, 'New physical owner');
        return result;
      };
      ok(!await index.prepareRelationshipPair(target, source), 'A physical replacement closes the old ghost read');
      ok(replacement && replacement !== note, 'A different native file now occupies this path');
      f.f.app.vault.trigger('delete', note);
      equal(index.getIndexRecoveryDiagnostics().deletion.replacedEvents, 1, 'The stale child event leaves the replacement alone');
      ok(!index.isSemanticWriteReady(target, source), 'A late relationship cannot authorize edits on the replacement');
    }
    return true;
  } finally {
    f.heldHydration?.release();
    release?.();
    f.close();
  }
}

test('deleting a linked center retires the declaring file across native event orders', async t => {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(initialize), true);
    for (const options of [
      {order: 'folder-only', prepared: true},
      {order: 'child-first', prepared: true},
      {order: 'folder-only', prepared: false},
      {order: 'folder-only', prepared: true, inbound: true},
      {order: 'child-first', prepared: true, plain: true},
      {order: 'folder-only', prepared: true, heldHydration: true},
      {order: 'folder-only', prepared: true, interrupted: true},
      {order: 'child-first', prepared: true, mode: 'on-demand'},
      {order: 'folder-only', prepared: true, inbound: true, heldHydration: true},
      {order: 'folder-only', prepared: false, inbound: true, heldHydration: true},
      {order: 'folder-only', prepared: false, heldHydration: true},
      {order: 'folder-only', prepared: true, inbound: true, edited: true},
      {order: 'folder-only', prepared: true, inbound: false, edited: true},
      {order: 'no-delivery', prepared: true, early: true},
      {order: 'no-delivery', prepared: true, heldHydration: true, startup: 'folder'},
      {order: 'no-delivery', prepared: true, heldHydration: true, startup: 'file'},
      {order: 'folder-only', prepared: true, replace: true},
    ]) await t.test(JSON.stringify(options), /** Isolate each native publication sequence. */ async () => {
      assert.equal(await browser.evaluate('(' + deleteLinkedCenter + ')(' + JSON.stringify(options) + ')'), true);
    });
  } finally { await browser.cleanup(); }
});

/** Exercise native topology drift against a real active generation and the ordinary IDB writer. */
test('complete snapshots require exact native structure',async t=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
    await t.test('a root-only delete with an emptied native children array retires the published subtree',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true});
        try{
          const {imported,nested,note,attachment}=f.tree;
          f.deleteTree('folder-only',()=>{imported.children.length=0;});
          await f.index.waitForStructuralMaintenance();
          for(const path of [imported.path,nested.path,nested.path+'/Empty']){
            ok(!f.index.state.pages.get('folder:'+path)?.isFolder,'Retire stale folder '+path);
          }
          for(const file of [note,attachment])ok(!f.index.state.pages.get(file.path)?.file,'Retire stale file '+file.path);
          ok(!f.index.semanticFingerprints.has(note.path),'Remove retired Markdown fingerprint');
          ok(f.plugin.deletedMarkdownFiles.has(note),'Deliver missing Markdown retirement to the reactive owner');
          ok(f.index.state.pages.get(f.ref.path)?.file===f.ref,'Preserve external referrer');
          f.closeWave();ok(await f.settle(),'Conservative source recovery finishes');
          await f.index.eagerGraphMaintenanceTask;
          equal((await f.repo.inspect(note.path,[])).reason,'tombstone','Retire the deleted source');
          f.index.cancelPendingPersistence();
          ok(await f.index.persistIndexedDbSnapshot(f.index.snapshotPersistGeneration),'The repaired topology can save immediately');
          equal(f.rebuildRequests,[],'Local physical cleanup needs no full graph rebuild');
          const topology=index=>({
            pages:[...index.state.pages.values()].filter(page=>page.isFolder||page.file)
              .map(page=>[page.path,page.isFolder?'folder':page.file.path]).sort(),
            membership:[...index.state.evidence.declarations()].filter(d=>d.sourceKind==='file-tree')
              .map(d=>[d.declaredByPath,d.declaredTargetPath]).sort(),
            fingerprints:[...index.semanticFingerprints.keys()].sort(),
          });
          const expected=topology(f.index),generation=(await f.index.indexedDb.readSnapshotCatalog()).active.generation;
          f.index.destroy();
          for(const boundary of ['restart','restart','cold']){
            const fresh=new sourceModules.GraphIndex(f.plugin,f.f.app);f.plugin.index=fresh;fresh.scheduleOrphanCleanup=()=>{};
            try{
              if(boundary==='cold')ok(await fresh.rebuild(),'Independent compilation from the remaining native files');
              else{
                ok((await fresh.restorePersistedSnapshot(['Ref.md'],{deferEagerVocabulary:true})).restored,'The saved preview loads');
                ok((await fresh.waitForSnapshotHydration()).restored,'Deleted subtree stays absent after hydration');
                equal(fresh.getSemanticPreparationDiagnostics().fullBuilds,0,'No compilation on unchanged restart');
                equal((await fresh.indexedDb.readSnapshotCatalog()).active.generation,generation,'No replacement save');
              }
              equal(topology(fresh),expected,'Live deletion, durable restore and cold compilation agree on physical membership');
            }finally{fresh.destroy();}
          }
          return true;
        }finally{f.close();}
      })()`),true);
    });
    for(const mode of ['extra','replacement','missing','during-write'])await t.test('do not activate a stale writer after '+mode,async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true}),i=f.index,mode=${JSON.stringify(mode)};
        let reopened;
        try{
          const save=()=>i.persistIndexedDbSnapshot(i.snapshotPersistGeneration);
          const generation=async owner=>(await owner.indexedDb.readSnapshotCatalog()).active?.generation;
          i.cancelPendingPersistence();
          ok(await save(),'Real initial generation');
          const active=await generation(i);ok(active,'Original generation active');
          if(mode==='during-write'){
            const write=i.indexedDb.writeSnapshot;
            /** Deliver a topology invalidation after admission, without a second writer superseding it. */
            i.indexedDb.writeSnapshot=function(...args){
              const result=write.apply(this,args);i.invalidateHostStructure();return result;
            };
            ok(!await save(),'A later structural revision retires the writer');
            equal(await generation(i),active,'Retired writer preserves prior active generation');
            equal(f.rebuildRequests,[],'The new event owns its own maintenance');
            return true;
          }
          if(mode==='extra')f.deleteTree('no-delivery');
          else if(mode==='missing')f.folder('New');
          else{
            const old=f.tree.attachment;
            old.parent.children=old.parent.children.filter(item=>item!==old);
            f.f.files.delete(old.path);
            f.add(old.path,'');
          }
          f.f.work.reset();
          for(let n=0;n<2;n++){
            ok(!await save(),'A stale graph cannot borrow the current native stamp');
            equal(await generation(i),active,'Preserve the previous complete generation');
            equal(i.getIndexDiagnostics().at(-1)?.reason,'snapshot-structure-mismatch','Record the failed structural proof');
          }
          equal(f.f.work.rootEnumerations,2,'Each attempt reuses its single signature traversal');
          equal(f.rebuildRequests,['vault:snapshot-structure'],'Recovery is bounded even when a save is requested again');
          i.invalidateHostStructure();
          ok(!await save(),'An independent structural revision is checked again');
          equal(f.rebuildRequests,['vault:snapshot-structure','vault:snapshot-structure'],'A later structural event can request fresh recovery');
          ok(await i.rebuild(),'Real graph recovery');
          ok(await f.settle(),'Close recovery source work');
          i.cancelPendingPersistence();f.f.work.reset();
          ok(await save(),'Reconciled graph can save');
          equal(f.f.work.rootEnumerations,1,'No added walk for a matching graph');
          const recovered=await generation(i);ok(recovered&&recovered!==active,'Repaired generation active');
          i.destroy();
          for(let n=0;n<2;n++){
            reopened=new sourceModules.GraphIndex(f.plugin,f.f.app);f.plugin.index=reopened;reopened.scheduleOrphanCleanup=()=>{};
            ok((await reopened.restorePersistedSnapshot(['Ref.md'],{deferEagerVocabulary:true})).restored,'Restore genuine saved preview');
            ok((await reopened.waitForSnapshotHydration()).restored,'Hydrate a matching inventory');
            equal(reopened.getSemanticPreparationDiagnostics().fullBuilds,0,'No full rebuild on unchanged restart');
            equal(await generation(reopened),recovered,'Keep the same generation across unchanged restarts');
            reopened.destroy();reopened=null;
          }
          return true;
        }finally{reopened?.destroy();f.close();}
      })()`),true);
    });
  }finally{await browser.cleanup();}
});

/** Keep the native inventory only through verification of a stale graph. Reopen a persisted
 * snapshot, then move a populated folder after restoring all saved evidence while the source
 * verifier is still waiting for its first IndexedDB header comparison. */
async function cachedFolderRepair(mode) {
  const f = await folderWaveFixture();
  const {plugin, index: original, folders} = f;
  const {app, files, texts, metadata} = f.f;
  let index, release, checking, finishDelete, deleting;
  try {
    original.cancelPendingPersistence();
    ok(await original.persistIndexedDbSnapshot(original.snapshotPersistGeneration), 'Commit the original graph');
    original.destroy();
    plugin.initialIndexComplete = false;
    const branch = mode === 'clean' ? null : f.folder('Offline');
    const child = branch && f.add('Offline/Late.md', 'Friends:: [[Ref]]');
    const removed = mode === 'cleanup' ? f.folder('Removed') : null;
    const empty = mode === 'empty-move' ? f.folder('Empty') : null;
    if (removed || mode === 'active') plugin.settings.lastActivePath = '';
    index = plugin.index = new sourceModules.GraphIndex(plugin, app, true);
    index.admitPreparation();
    const source = index.sourceAcquisition, repository = source.repository;
    const read = repository.headPage.bind(repository);
    let enter;
    const entered = new Promise(/** Signal the first comparison. */ done => enter = done);
    const held = new Promise(/** Release storage after the native event. */ done => release = done);
    repository.headPage = /** Pause only the real header reader; keep the original result and all current checks. */ async (...args) => {
      const row = await read(...args);
      if (args[2]?.hostObservations) { enter(); await held; }
      return row;
    };
    f.reset();
    ok((await index.restorePersistedSnapshot(['Ref.md'], {deferEagerVocabulary: true, deferEagerUrlRestore: true})).restored,
      'Recover the saved preview');
    ok((await index.waitForSnapshotHydration()).restored && index.isFullSnapshotHydrated(), 'Cached hydration completed');
    checking = source.flush();
    await Promise.race([entered, checking.then(/** Reject if this test never reached a real restart header. */ () => {
      throw Error('Expected a pending header comparison');
    })]);
    if (mode === 'clean') {
      ok(!source.hydratingFolders, 'A clean restart releases the native inventory with hydration');
    } else {
      ok(index.hasSourceBackedStartup() && index.hasIncrementalRestorePatch() && !source.hasSemanticDependencies(),
        'The stale presentation is read-only while sources settle');
      if (mode === 'policy' || mode === 'disposed') {
        ok(source.hydratingFolders, 'The in-flight repair retains its captured native membership');
        if (mode === 'policy') index.invalidateSemanticPolicy();
        else index.destroy();
        ok(!source.hydratingFolders, 'Supersession retires the captured tree immediately');
        return true;
      }
    }
    if (empty) {
      // Changing parents cannot rely on the same-parent empty rename exception.
      folders.delete(empty.path);
      empty.parent.children.splice(empty.parent.children.indexOf(empty), 1);
      empty.parent = branch;
      branch.children.push(empty);
      empty.path = branch.path + '/' + empty.name;
      folders.set(empty.path, empty);
      app.vault.trigger('rename', empty, 'Empty');
      app.metadataCache.trigger('resolved');
      const state = source.getRecoveryDiagnostics();
      ok(state.resolutionUncertain && !source.hydratingFolders, 'Moving an empty tree requires fresh membership');
      equal(state.folderProofFailure, 'startup-origin-empty', 'An empty tree has no supporting child identity');
      return true;
    }
    if (removed || mode === 'active') {
      // Eager recovery with no remaining canvas must wake on the last prerequisite alone.
      const signals = [], activity = source.getActivityState.bind(source);
      plugin.resumeInitialSourceIndex = (owner, key, current) => {
        ok(owner === index && current(), 'Only a live readiness signal may wake the startup owner');
        signals.push(key);
      };
      if (removed) {
        const hold = new Promise(/** Delay actual tree cleanup beyond source validation. */ done => finishDelete = done);
        const update = index.updateHostFolderAvailability.bind(index);
        index.updateHostFolderAvailability = async path => { await hold; return update(path); };
        folders.delete(removed.path);
        removed.parent.children.splice(removed.parent.children.indexOf(removed), 1);
        deleting = index.removeDeletedFolder(removed);
        ok(index.hasPendingStructuralMaintenance(), 'Real deletion still owns the cached tree');
      } else {
        // A semantic completion can precede release of the inventory that verified it.
        source.getActivityState = () => ({...activity(), sourceActive: 1});
      }
      release();
      ok(await checking && source.hasSemanticDependencies(), 'Current sources without a compiler');
      equal(signals, [], 'An earlier notification cannot consume the eventual wake');
      if (removed) {
        finishDelete(); await deleting;
      } else {
        source.getActivityState = activity;
        source.inventoryReady();
      }
      equal(signals.length, 1, 'No subsequent interval, visibility request or canvas is needed');
      source.inventoryReady();
      equal(signals.length, 1, 'Repeated notifications coalesce');
      return true;
    }
    if (child && mode !== 'unchanged') {
      const prior = branch.path, path = child.path;
      folders.delete(prior);
      branch.name = branch.path = 'Moved';
      folders.set(branch.path, branch);
      child.path = branch.path + '/' + child.name;
      for (const map of [files, texts, metadata]) { map.set(child.path, map.get(path)); map.delete(path); }
      app.vault.trigger('rename', branch, prior);
      if (mode === 'replacement') {
        const replacement = Object.assign(new window.ContributorFile(child.path), {parent: branch});
        branch.children = [replacement];
        files.set(child.path, replacement);
      }
      app.metadataCache.trigger('resolved');
      const recovery = source.getRecoveryDiagnostics();
      if (mode === 'replacement') {
        ok(recovery.resolutionUncertain && !source.hydratingFolders, 'Replacement retires the inventory and requires broad verification');
        equal(recovery.folderProofFailure, 'mutation-invalidated', 'Check the same file incarnation again at resolver close');
        return true;
      }
      ok(!recovery.resolutionUncertain, 'An exact populated move stays local after hydration: ' + recovery.folderProofFailure);
    }
    release();
    ok(await checking || await source.flush(), 'Current sources close independently of graph repair');
    ok(source.hasSemanticDependencies() && !source.hydratingFolders, 'Release the native inventory at source closure');
    equal(f.wholePasses, 0, 'No global source inventory for verified identities');
    if (child) equal((await repository.inspect(child.path, [])).reason, 'ready', 'Current owner has a durable head');
    return true;
  } finally {
    finishDelete?.(); release?.();
    index?.destroy();
    try { await Promise.all([checking, deleting]); } finally { f.close(); }
  }
}

test('cached folder membership survives only through the pending source verification', async t => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    for (const mode of ['exact', 'replacement', 'policy', 'disposed', 'unchanged', 'clean', 'cleanup', 'active', 'empty-move']) {
      await t.test(mode, /** Each scenario uses a separate IndexedDB generation. */ async () => {
        assert(await browser.evaluate(`(${cachedFolderRepair.toString()})(${JSON.stringify(mode)})`));
      });
    }
  } finally { await browser.cleanup(); }
});

/** A root-first observation may wait for descendant coordinates once, never for a replacement
 * or a later resolver wave. The tree includes multiple folders, a note and an attachment. */
async function rootFirstFolderMove(mode) {
  const f = await folderWaveFixture({deleteTree: true});
  const {acquisition: source, app: {metadataCache: host}, files, work} = f.f;
  const {imported, nested, note, attachment} = f.tree;
  try {
    f.index.destroy();
    source.start();
    if (mode === 'exact') {
      source.enableInventory();
      ok(await source.admitWarmMaintenance(new Map(files), () => true) && source.canPrepareWarmMaintenance(),
        'The original durable owners support a concurrent warm repair');
    }
    const folders = new Map([...f.folders.values()].map(/** Capture independent pre-event coordinates. */ item =>
      [item, {path: item.path, children: item.children.length}]));
    const release = source.borrowHydratingFolders({filesByPath: new Map(files), folderPaths: new Set(f.folders.keys())}, folders);
    const prior = note.path, target = 'Journal/NewBranchName';
    const lateEvents = mode === 'children';
    work.reset();
    f.renameTree(target, lateEvents, /** Trigger only after the actual root event, before any child moves. */ () => {
      ok(source.pendingHydratingMove && !source.hasSemanticDependencies(), 'Fence earlier authority immediately');
      ok(!source.canPrepareWarmMaintenance(), 'A concurrent source repair cannot consume stale folder membership');
      ok(!folders.get(imported).movedTo && !source.pendingKnownFiles.size, 'Defer the entire subtree');
      if (mode === 'unresolved') host.trigger('resolved');
    });
    if (mode === 'replaced') {
      const replacement = Object.assign(new window.ContributorFile(note.path), {parent: nested});
      nested.children[nested.children.indexOf(note)] = replacement;
      files.set(note.path, replacement);
    }
    if (mode === 'reused') files.set(prior, new window.ContributorFile(prior));
    if (mode === 'removed') nested.children.splice(nested.children.indexOf(attachment), 1);
    if (mode === 'superseded') release();
    if (mode === 'disposed') {
      source.close();
      host.trigger('resolved');
      ok(!source.pendingHydratingMove && !folders.get(imported).movedTo, 'Disposal cannot acknowledge the private move');
      return true;
    }
    if (mode !== 'unresolved') host.trigger('resolved');
    const d = source.getRecoveryDiagnostics(), accepted = mode === 'exact' || lateEvents;
    equal([d.folderRechecks,d.folderRecheckSuccesses,d.resolutionUncertain],[1,accepted ? 1 : 0,!accepted],
      'Exactly one recheck. An unknown subtree still requires a broad audit');
    equal(work.writes, [], 'No pending child or replaced old path was tombstoned');
    ok(!source.pendingHydratingMove, 'A resolver close releases all staged member identities');
    if (accepted) {
      equal([folders.get(imported).movedTo,folders.get(nested).movedTo],[target,nested.path], 'All nested coordinates applied');
      ok(source.pendingKnownFiles.has(note) && source.pendingKnownFiles.has(attachment), 'Apply both source kinds');
      equal(source.getFileRevision(note), 1, 'A late per-child callback cannot duplicate the move');
    } else {
      equal(d.folderProofFailure, mode === 'unresolved' ? 'startup-child-path' : 'mutation-invalidated',
        'Resolver records the failed check without leaking a private name');
      ok(!folders.get(imported).movedTo && !source.pendingKnownFiles.size, 'Do not partially apply a rejected tree');
    }
    host.trigger('resolved');
    const second = source.getRecoveryDiagnostics();
    ok(second.resolutionUncertain && second.folderRechecks === 1, 'A later unscoped close cannot reuse this receipt');
    return true;
  } finally { f.close(); }
}

test('root-first folder moves recheck exact membership once at resolver close', async t => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    for (const mode of ['exact','children','unresolved','replaced','reused','removed','superseded','disposed']) {
      await t.test(mode, /** Exercise one startup lifetime in isolation. */ async () => {
        assert(await browser.evaluate(`(${rootFirstFolderMove.toString()})(${JSON.stringify(mode)})`));
      });
    }
  } finally { await browser.cleanup(); }
});

/** Move a captured populated folder away and back. The two resolver closes must each have
 * complete independent evidence, including when a child changed name before the first move. */
async function returnedFolder(mode) {
  const f = await folderWaveFixture({deleteTree: true});
  const {acquisition: source, app: {metadataCache: host}, files} = f.f;
  const {imported, nested, note, attachment} = f.tree;
  try {
    f.index.destroy();
    const destination = imported.path, originalNote = note.path, away = mode === 'cross-parent' ? 'Away' : 'Journal/Away';
    const other = mode === 'vacated' ? f.folder('Journal/Other', f.established) : null;
    const folders = new Map([...f.folders.values()].map(/** Preserve each folder's original path independently. */ item =>
      [item, {path: item.path, children: item.children.length}]));
    source.start();
    source.borrowHydratingFolders({filesByPath: new Map(files), folderPaths: new Set(f.folders.keys())}, folders);
    if (mode.startsWith('renamed-')) {
      f.rename(note, nested.path + '/Renamed.md');
      host.trigger('resolved');
    }
    /** A cross-parent move updates the native parent and both child lists before the rename callback. */
    const reparent = parent => {
      imported.parent.children.splice(imported.parent.children.indexOf(imported), 1);
      imported.parent = parent;
      parent.children.push(imported);
    };
    if (mode === 'cross-parent') reparent(f.root);
    let clean = mode !== 'failed-close';
    host.isCacheClean = /** Simulate a real initial resolver wait with a rejected outbound witness. */ () => clean;
    const waiting = !clean && source.waitForNativeResolution();
    f.renameTree(away);
    if (waiting) {
      files.set(note.path, new window.ContributorFile(note.path));
      clean = true;
    }
    if (mode !== 'unclosed') host.trigger('resolved');
    if (waiting) {
      ok(await waiting && source.getRecoveryDiagnostics().folderProofFailure === 'mutation-invalidated',
        'The initial resolver can close while rejecting the earlier move');
      files.set(note.path, note);
    }
    equal(folders.get(imported).movedTo, away, 'Outbound subtree is still the exact captured native tree');
    const old = note.path, revision = source.getFileRevision(note), attachmentRevision = source.getFileRevision(attachment);
    if (other) {
      f.folders.delete(other.path);
      f.established.children.splice(f.established.children.indexOf(other), 1);
    }
    if (mode === 'replacement') {
      const replacement = Object.assign(new window.ContributorFolder(), imported);
      f.established.children[f.established.children.indexOf(imported)] = replacement;
      f.folders.set(away, replacement);
      nested.parent = replacement;
      f.tree.imported = replacement;
    }
    if (mode === 'cross-parent') reparent(f.established);
    if (mode === 'renamed-reuse') files.set(originalNote, new window.ContributorFile(originalNote));
    const delayed = mode === 'children' || mode === 'unresolved' || mode === 'renamed-late';
    f.renameTree(other?.path ?? destination, delayed, delayed ? /** A premature close cannot consume an incomplete return. */ () => {
      if (mode === 'unresolved') host.trigger('resolved');
    } : undefined);
    if (mode === 'reused') files.set(old, new window.ContributorFile(old));
    if (mode === 'changed' || mode === 'renamed-late') files.set(note.path, new window.ContributorFile(note.path));
    if (mode === 'missing') nested.children.splice(nested.children.indexOf(attachment), 1);
    if (mode !== 'unresolved') host.trigger('resolved');
    const d = source.getRecoveryDiagnostics();
    if (['exact', 'cross-parent', 'children', 'renamed-child'].includes(mode)) {
      equal([d.resolutionUncertain, d.folderProofFailure], [false, null], 'Only exact returns keep local attribution');
      equal([folders.get(imported).movedTo, folders.get(nested).movedTo], [destination, nested.path], 'Both paths returned');
      equal([source.getFileRevision(note), source.getFileRevision(attachment)], [revision + 2, attachmentRevision + 2],
        'Each prior file receives one path change and one event fence');
      ok(source.pendingKnownFiles.has(note) && source.pendingKnownFiles.has(attachment), 'Both owners still require validation');
    } else {
      ok(d.resolutionUncertain, 'Unproved membership still requires global recovery');
      if (other) equal(d.folderProofFailure, 'startup-destination', 'A different vacated path stays unavailable');
    }
    ok(!source.pendingHydratingMove, 'No retained resolver receipt');
    return true;
  } finally { f.close(); }
}

/** Reuse the native file, attachment and folder fixture to challenge object identity at both boundaries. */
test('only a verified startup folder can return to its original path', async t => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    for (const mode of ['exact', 'cross-parent', 'children', 'renamed-child', 'vacated', 'replacement', 'reused',
      'changed', 'renamed-reuse', 'renamed-late', 'missing', 'unclosed', 'unresolved', 'failed-close']) {
      await t.test(mode, /** Keep each rename sequence within one startup observation. */ async () => {
        assert(await browser.evaluate(`(${returnedFolder.toString()})(${JSON.stringify(mode)})`));
      });
    }
  } finally { await browser.cleanup(); }
});

/** A late prefix notification may corroborate a filename change only for the exact prior move.
 * A third move consumes this mapping through the ordinary source listener and resolver close. */
async function nestedRenameReceipt(mode) {
  const f = await folderWaveFixture({deleteTree: true});
  const {acquisition: source, app: {vault, metadataCache: host}, files} = f.f;
  const {nested, note} = f.tree;
  try {
    f.index.destroy();
    source.start();
    const folders = new Map([...f.folders.values()].map(/** Capture independent pre-event coordinates. */ item =>
      [item, {path: item.path, children: item.children.length}]));
    source.borrowHydratingFolders({filesByPath: new Map(files), folderPaths: new Set(f.folders.keys())}, folders);
    f.rename(note, nested.path + '/Changed.md');
    host.trigger('resolved');
    const original = note.path;
    f.renameTree('Journal/First');
    host.trigger('resolved');
    const prior = note.path;
    f.renameTree('Journal/Second');
    host.trigger('resolved');
    ok(!source.getRecoveryDiagnostics().resolutionUncertain, 'Two verified parent moves');
    if (mode === 'reused') files.set(prior, new window.ContributorFile(prior));
    if (mode === 'parent') f.folders.set(nested.path, new window.ContributorFolder());
    if (mode === 'replacement') files.set(note.path, new window.ContributorFile(note.path));
    vault.trigger('rename', note, mode === 'stale' ? original : prior);
    files.delete(prior);
    files.set(note.path, note);
    f.folders.set(nested.path, nested);
    host.trigger('resolved');
    f.renameTree('Journal/Third');
    host.trigger('resolved');
    const d = source.getRecoveryDiagnostics();
    equal(d.resolutionUncertain, mode !== 'exact', 'Only a proven prefix change can preserve the original file');
    if (mode !== 'exact') equal(d.folderProofFailure, 'startup-markdown-mapping', 'A lost filename proof requires recovery');
    return true;
  } finally { f.close(); }
}

/** Drive the actual native rename and resolution listeners against nested live objects. */
test('a late child callback preserves only the latest verified parent move', async t => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    for (const mode of ['exact', 'stale', 'reused', 'parent', 'replacement']) {
      await t.test(mode, /** Isolate the native coordinate defect under test. */ async () => {
        assert(await browser.evaluate(`(${nestedRenameReceipt.toString()})(${JSON.stringify(mode)})`));
      });
    }
  } finally { await browser.cleanup(); }
});

/** Native child-first deletes leave no direct children in the parent's final notification.
 * The complete set of retired identities and all absences must survive the resolver close. */
async function emptiedFolderDeletion(mode) {
  const f = await folderWaveFixture();
  const {acquisition: source, app: {vault, metadataCache: host}, files} = f.f;
  try {
    f.index.destroy();
    const root = f.folder('Journal/Removed', f.established);
    const first = f.add(root.path + '/First.md'), second = f.add(root.path + '/Second.md');
    const folders = new Map([...f.folders.values()].map(/** Capture independent pre-event coordinates. */ item =>
      [item, {path: item.path, children: item.children.length}]));
    source.start();
    source.borrowHydratingFolders({filesByPath: new Map(files), folderPaths: new Set(f.folders.keys())}, folders);
    const original = first.path;
    f.rename(first, root.path + '/Renamed.md');
    host.trigger('resolved');
    f.detach(first);
    if (mode === 'interrupted') host.trigger('resolved');
    if (mode === 'missing') {
      files.delete(second.path);
      root.children = [];
    } else if (mode === 'replacement') {
      root.children = [];
      f.detach(f.add(second.path));
    } else f.detach(second);
    if (mode === 'additional') f.detach(f.add(root.path + '/Third.md'));
    if (mode === 'other-parent') first.parent = f.established;
    if (mode === 'prior-reused') files.set(original, new window.ContributorFile(original));
    f.detach(root);
    if (mode === 'late-replacement') files.set(second.path, new window.ContributorFile(second.path));
    if (mode === 'late-create') vault.trigger('create', f.add('Later.md'));
    host.trigger('resolved');
    const d = source.getRecoveryDiagnostics();
    equal(d.resolutionUncertain, mode !== 'exact', 'Only a complete uninterrupted direct retirement can stay local');
    if (mode !== 'exact') equal(d.folderProofFailure, mode.startsWith('late-') ? 'mutation-invalidated' : 'startup-membership',
      'Record the missing proof at intake or the final resolver check');
    ok(!source.hydratingFolders?.deleted, 'A resolver close releases all detached objects');
    return true;
  } finally { f.close(); }
}

/** Drive the actual file and folder retirement owners and a native resolver close. */
test('child-first deletion covers only an exactly emptied startup folder', async t => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    for (const mode of ['exact', 'interrupted', 'missing', 'replacement', 'additional', 'other-parent', 'prior-reused',
      'late-replacement', 'late-create']) {
      await t.test(mode, /** Isolate the missing proof without manufacturing authority. */ async () => {
        assert(await browser.evaluate(`(${emptiedFolderDeletion.toString()})(${JSON.stringify(mode)})`));
      });
    }
  } finally { await browser.cleanup(); }
});

/** Move a native file independently before moving its original folder. A missing child can
 * only be credited to that transfer while both its destination and old coordinates are exact. */
async function movedFileProof(kind, change) {
  const f = await folderWaveFixture({deleteTree: true});
  const {acquisition: source, app: {vault, metadataCache: host}, files} = f.f;
  const {nested, note, attachment} = f.tree;
  const file = kind === 'markdown' ? note : attachment, original = file.path;
  const target = f.folder('Journal/Target', f.established);
  try {
    f.index.destroy();
    source.start();
    const folders = new Map([...f.folders.values()].map(/** Capture independent pre-event coordinates. */ item =>
      [item, {path: item.path, children: item.children.length}]));
    source.borrowHydratingFolders({filesByPath: new Map(files), folderPaths: new Set(f.folders.keys())}, folders);
    if (change === 'missing' || change === 'replaced') {
      // Preserve the child count while replacing the physical object without a rename event.
      nested.children.splice(nested.children.indexOf(file), 1);
      files.delete(original);
      f.add(change === 'missing' ? nested.path + '/New.' + file.extension : original);
    } else if (change === 'mapping') {
      f.rename(file, nested.path + '/First.' + file.extension);
      host.trigger('resolved');
      vault.trigger('rename', file, 'Unobserved/' + file.name);
      host.trigger('resolved');
    } else {
      nested.children.splice(nested.children.indexOf(file), 1);
      file.parent = target;
      target.children.push(file);
      f.rename(file, target.path + '/First.' + file.extension);
      host.trigger('resolved');
      f.rename(file, target.path + '/Second.' + file.extension);
      host.trigger('resolved');
    }
    f.renameTree('Journal/New');
    if (change === 'late-replacement') files.set(file.path, new window.ContributorFile(file.path));
    if (change === 'late-parent') f.folders.set(target.path, new window.ContributorFolder());
    if (change === 'late-reuse') files.set(original, new window.ContributorFile(original));
    if (change === 'late-name' || change === 'late-folder') {
      // The old paths remain absent and object identities stay the same, but no callback
      // established this new location between the folder event and resolver close.
      files.delete(file.path);
      if (change === 'late-name') file.name = 'Unobserved.' + file.extension;
      else {
        f.folders.delete(target.path);
        target.name = 'Unobserved';
        target.path = 'Journal/' + target.name;
        f.folders.set(target.path, target);
      }
      file.path = target.path + '/' + file.name;
      files.set(file.path, file);
    }
    host.trigger('resolved');
    const d = source.getRecoveryDiagnostics();
    equal(d.resolutionUncertain, change !== 'exact', 'Only a proven transfer counts toward the new membership');
    if (change !== 'exact') equal(d.folderProofFailure, change.startsWith('late-') ? 'mutation-invalidated' : 'startup-' + kind + '-' + change,
      'Preserve the specific failure without recording a file or folder name');
    return true;
  } finally { f.close(); }
}

/** Drive the actual observed source and folder changes, including late destination loss. */
test('a transferred child still needs the same live identity when its original folder moves', async t => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.evaluate(contributorBrowserInitialize);
    await browser.evaluate(initialize);
    for (const kind of ['markdown', 'attachment']) {
      for (const change of ['exact', 'missing', 'replaced', 'mapping', 'late-replacement', 'late-parent', 'late-reuse', 'late-name', 'late-folder']) {
        await t.test(kind + ' ' + change, /** Isolate same-count corruption and late supersession. */ async () => {
          assert(await browser.evaluate(`(${movedFileProof.toString()})(${JSON.stringify(kind)}, ${JSON.stringify(change)})`));
        });
      }
    }
  } finally { await browser.cleanup(); }
});

/** Keep the same stale graph and foreground edit across exact and ambiguous folder bursts. */
test('startup folder activity preserves only proven source-local changes',async(t)=>{
  const browser=await chromiumHarness(bundle);
  try{
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
    await t.test('startup folder create and delete invalidate the active compiler without a global source inventory',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({interrupted:true,nativeDelete:true}),M=sourceModules;
        const original=M.GraphBuilder.prototype.collectMarkdownSources;
        let observed=false;
        try{
          M.GraphBuilder.prototype.collectMarkdownSources=/** Inject an exact native burst after private structure capture. */ async function(...args){
            observed=true;
            const root=f.folder('Journal/Transient',f.established);f.createFolder(root);
            const file=f.add(root.path+'/Temp.md','Friends:: [[Other]]');f.createFile(file);
            f.detach(file);f.detach(root);
            equal(f.closeWave(),0,'The transient folder needs no wide resolver proof');
            return original.apply(this,args);
          };
          const run=()=>f.index.rebuild({retainSourceInventory:true,startupChanges:{count:0,owners:new Map(),processed:0}});
          ok(!await run()&&observed,'The structural revision still cancels the private candidate');
          M.GraphBuilder.prototype.collectMarkdownSources=original;
          ok(await f.settle(),'The transient subtree leaves no outstanding source work');
          equal(f.wholePasses,0,'The interrupted writer does not globalize the observed burst');
          ok(await run(),'A new full candidate may publish after the normal topology retry');
          ok(!f.index.get('folder:Journal/Transient')&&!f.index.get('Journal/Transient/Temp.md'),'No obsolete membership');
          equal(f.index.sourceAcquisition.startupFolderNames,null,'Publication releases the native names');
          equal(f.wholePasses,0,'Fresh graph did not require a global source inventory');
          return true;
        }finally{M.GraphBuilder.prototype.collectMarkdownSources=original;f.close();}
      })()`),true);
    });
    for(const mode of ['created','rapid','root-only','existing','replacement','unknown child','unrelated deletion','missing folder','expiry']){
      await t.test('startup folder '+mode,async()=>{
        assert.equal(await browser.evaluate(`(async()=>{
          const mode=${JSON.stringify(mode)},f=await folderWaveFixture({interrupted:true,nativeDelete:true,unrelated:mode==='rapid'?30:3});
          try{
            const existing=mode==='existing',rootOnly=mode==='root-only'||mode==='expiry';
            const a=f.index.sourceAcquisition;
            ok(a.startupFolderNames?.has('Journal'),'Independent prior folder presence is available');
            const root=existing?f.established:rootOnly?f.createImportTree().imported:f.folder('Journal/Date',f.established);
            if(!existing&&!rootOnly){
              f.createFolder(root);
              const file=f.add(root.path+'/Temp.md','Friends:: [[Other]]');f.createFile(file);
              if(mode!=='created')f.detach(file);
            }
            if(mode==='unknown child'){
              const unseen=f.add(root.path+'/Unseen.svg','');
              f.f.files.delete(unseen.path);
            }
            if(mode==='missing folder'){
              const child=f.folder(root.path+'/Lost',root);f.createFolder(child);
              root.children=root.children.filter(item=>item!==child);
            }
            if(rootOnly)f.deleteTree('folder-only');
            else if(mode!=='created'&&mode!=='missing folder')f.detach(root);
            if(mode==='replacement')f.folder(root.path,f.established);
            if(mode==='unrelated deletion')f.detach(f.established);
            if(mode==='expiry')await new Promise(/** Let the ordinary wave timer observe the detached tree. */ done=>window.setTimeout(done,80));
            equal(a.startupFolderNames,null,'Structural change releases the borrowed set immediately');
            f.f.texts.set(f.other.path,'Friends:: [[Ref]]');f.other.stat.mtime++;
            f.f.app.vault.trigger('modify',f.other);f.f.app.metadataCache.trigger('changed',f.other);
            const closed=f.closeWave(),local=['created','rapid','root-only','expiry'].includes(mode);
            const ready=await f.settle();
            const d=f.index.sourceAcquisition.getRecoveryDiagnostics();
            // A root-only delete retires its unreported Markdown descendant exactly once at close.
            equal([closed,f.wholePasses,d.invalidation.global],[local&&!rootOnly?0:1,local?0:1,!local],
              'Conservative inventory only for unknown membership '+JSON.stringify({d,summary:f.summary}));
            ok(ready,'Source work settles');
            ok(!f.index.hasPhysicalBaseline()&&!f.index.completePhysicalFolderInventory,'Source proof cannot promote a clipped graph');
            ok((await folderResolution(f,f.other.path)).some(row=>row.target==='Ref.md'),'Independent foreground edit remains current');
            if(local){
              equal(f.work.headPages,0,'No global source pages after the initial comparison');
              equal(f.f.work.markdownEnumerations,0,'No Markdown enumeration');
              ok(!f.work.inspections.some(path=>path.startsWith('Unrelated-')),'No unrelated source checks');
              equal(f.closeWave(),1,'One proven wave cannot cover a later unscoped close');
            }else equal(d.folderProofFailure,existing?'mutation-unqualified':'membership','Rejected folder close records the first missing proof');
            return true;
          }finally{f.close();}
        })()`),true);
      });
    }
  }finally{await browser.cleanup();}
});

/** A single real browser owns serial cases; resource counts are operation checks, not native CPU claims. */
test('populated folder structural events retain bounded source authority',async(t)=>{
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
    await t.test('native folder deletion retires the center and rendered rows before semantic repair',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true});
        try{
          const parent='folder:'+f.established.path,removed='folder:'+f.tree.imported.path,child='folder:'+f.tree.nested.path;
          const children=path=>f.index.getNeighborhood(path)?.children.map(row=>row.page.path)??[];
          ok(children(parent).includes(removed),'Populate the parent projection cache with the folder');
          ok(children(removed).includes(child),'Populate the folder center with its subfolder');
          const generation=f.index.generation;
          f.deleteTree('no-delivery');
          f.index.notifyNativeFolderDeletion();
          ok(f.index.state.pages.has(removed)&&f.index.state.pages.has(child),'Canonical pages remain until semantic repair');
          ok(!f.index.get(removed)&&!f.index.getNeighborhood(child),'Deleted centers are unavailable immediately');
          ok(!children(parent).includes(removed)&&f.index.get(parent),'Live parent drops the stale folder row');
          equal(f.index.generation,generation,'Retiring the display does not publish a semantic build');
          equal(f.wholePasses,0,'Retiring the display does not schedule a source scan');
          return true;
        }finally{f.close();}
      })()`),true);
    });
    for(const order of ['folder-only','parent-first','child-first'])await t.test('populated deletion converges through known owners for '+order,async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true,unrelated:12});
        try{
          const {note,attachment,imported}=f.tree;
          equal((await f.repo.inspect(note.path,[])).reason,'ready','Actual source head exists before deletion');
          ok((await folderResolution(f,'Ref.md')).some(row=>row.target===note.path),'Dependent originally resolves to the imported source');
          f.plugin.dirtyMarkdownPaths.add(note.path);f.plugin.managedMetadataWrites.set(note.path,1);
          const builds=f.index.getSemanticPreparationDiagnostics().fullBuilds;
          f.reset();f.deleteTree(${JSON.stringify(order)});
          while(f.index.hasPendingStructuralMaintenance())await new Promise(resolve=>setTimeout(resolve,0));
          equal(f.closeWave(),0,'Exact subtree deletion cannot admit global resolution');
          ok(await f.settle(),'Known deletion and dependent source facts settle');
          equal((await f.repo.inspect(note.path,[])).reason,'tombstone','Folder-only deletion retires the original durable source');
          ok(!(await folderResolution(f,'Ref.md')).some(row=>row.target===note.path),'Surviving referrer loses physical resolution');
          ok(!f.index.get(note.path)?.file&&!f.index.get(attachment.path)?.file&&!f.index.get('folder:'+imported.path),'Canonical physical subtree retired');
          ok(f.index.get('folder:Journal')?.isFolder,'Parent physical endpoint survives');
          ok(!f.plugin.dirtyMarkdownPaths.has(note.path)&&!f.plugin.managedMetadataWrites.has(note.path),'Folder-only retirement clears the ordinary source patch backlog');
          equal(f.wholePasses,0,'Source-local deletion starts no global inventory');
          equal(f.index.getSemanticPreparationDiagnostics().fullBuilds,builds,'Source-local deletion starts no full build');
          equal(f.summary.reads,[],'Deletion and resolution repair read no note bodies');
          equal(f.summary.parses,0,'Deletion and resolution repair parse no note bodies');
          return true;
        }finally{f.close();}
      })()`),true);
    });
    await t.test('native detached inner folder arrives before its registered children and then its outer folder',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true,sourceBacked:true});try{
          const {imported,nested,note,attachment}=f.tree,empty=nested.children.find(item=>item.path.endsWith('/Empty'));
          f.plugin.initialIndexComplete=false;f.reset();
          const removeFolder=folder=>{
            f.folders.delete(folder.path);folder.parent.children=folder.parent.children.filter(item=>item!==folder);folder.parent=null;
            f.f.app.vault.trigger('delete',folder);
          };
          removeFolder(nested);
          ok(f.f.app.vault.getFileByPath(note.path)===note,'Obsidian still registers the affected child in its inner-folder callback');
          ok(f.index.get(note.path)?.file===note,'The first callback leaves a still-live file alone');
          removeFolder(empty);
          for(const file of [note,attachment]){
            f.f.files.delete(file.path);f.f.metadata.delete(file.path);f.f.texts.delete(file.path);
            nested.children=nested.children.filter(item=>item!==file);
            f.f.app.vault.trigger('delete',file);
          }
          f.f.app.metadataCache.resolvedLinks['Ref.md']={'Note.md':1};
          f.f.app.metadataCache.unresolvedLinks['Ref.md']={'Journal/Date/Note':1,Alias174:1};
          removeFolder(imported);
          await f.index.waitForStructuralMaintenance();
          ok(!f.index.get(note.path)?.file&&!f.index.get('folder:'+nested.path)&&!f.index.get('folder:'+imported.path),'Each former member is retired');
          equal(f.rebuildRequests,[],'Later outer callback does not schedule a full graph rebuild');
          const a=f.index.sourceAcquisition,proof={physical:f.index.completePhysicalFolderInventory,uncovered:a.uncoveredResolverSinceClose,
            folders:[...a.nativeFolderMutationWave].map(([folder,witness])=>[folder.name,witness.current?.()??null])};
          equal(f.closeWave(),0,'The observed native wave retains source qualification '+JSON.stringify(proof));
          ok(await f.settle(),'Local source changes settle');
          equal(f.wholePasses,0,'Native ordering requires no additional global inventory');
          equal((await f.repo.inspect(note.path,[])).reason,'tombstone','Durable retirement also closes');
          return true;
        }finally{f.close();}
      })()`),true);
    });
    for(const lateChild of [false,true])await t.test('populated rename preserves exact old/new owners with late child events '+lateChild,async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true,nativeRename:true,unrelated:12});
        try{
          const {note,imported}=f.tree,oldPath=note.path,oldFolder=imported.path;
          equal((await f.repo.inspect(oldPath,[])).reason,'ready','Original durable input selected');
          f.reset();f.plugin.dirtyMarkdownPaths.add(oldPath);const pending=f.renameTree('Journal/Renamed',${lateChild});
          ok(!f.plugin.dirtyMarkdownPaths.has(oldPath)&&f.plugin.dirtyMarkdownPaths.has(note.path),'Queued edits follow the new native path before the resolver closes');
          equal(f.closeWave(),0,'A fully observed populated rename stays local at resolver close');
          await pending;ok(await f.settle(),'Moved source and referrers converge');
          equal((await f.repo.inspect(oldPath,[])).reason,'tombstone','Old durable source coordinates are retired');
          equal((await f.repo.inspect(note.path,[])).reason,'ready','New source coordinates are durable');
          ok((await folderResolution(f,'Ref.md')).some(row=>row.target===note.path),'Surviving referrer binds the current native path');
          ok(f.index.get(note.path)?.file===note&&!f.index.get(oldPath)?.file,'Canonical graph follows the same TFile');
          ok(f.index.get('folder:'+imported.path)?.isFolder&&!f.index.get('folder:'+oldFolder),'Folder membership follows the new path');
          equal(f.wholePasses,0,'Qualified populated rename starts no global source inventory');
          ok(f.summary.reads.every(path=>path===note.path||path==='Ref.md'),'Only actual moved/referrer owners may read');
          await f.index.eagerGraphMaintenanceTask;
          f.index.cancelPendingPersistence();
          ok(await f.index.persistIndexedDbSnapshot(f.index.snapshotPersistGeneration),'The renamed subtree forms a complete snapshot');
          return true;
        }finally{f.close();}
      })()`),true);
    });
    await t.test('deleting a partial import before its first resolver close retains finite coverage',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({nativeDelete:true});
        try{
          const tree=f.createImportTree();f.deleteTree('folder-only');
          equal(f.closeWave(),0,'Create/delete burst does not poison a proved subtree');
          ok(await f.settle(),'The partial import retires and settles');
          ok(!f.index.get(tree.note.path)?.file&&!f.index.get('folder:'+tree.imported.path),'No partial physical graph owners remain');
          equal(f.wholePasses,0,'Partial import deletion stays source-local');
          return true;
        }finally{f.close();}
      })()`),true);
    });
    await t.test('late delete and resolve callbacks leave a same-path replacement authoritative',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true});
        try{
          const prior=f.tree,old=(await f.repo.inspect(prior.note.path,[])).head;
          f.deleteTree('folder-only');equal(f.closeWave(),0,'First deletion is covered');
          const replacement=f.createImportTree();
          f.f.app.vault.trigger('delete',prior.note);f.f.app.vault.trigger('delete',prior.imported);
          f.f.app.metadataCache.trigger('changed',prior.note);f.f.app.metadataCache.trigger('resolve',prior.note);
          equal(f.closeWave(),0,'Replacement and late obsolete events retain exact proof');
          ok(await f.settle(),'Replacement head settles');
          const current=await f.repo.inspect(replacement.note.path,[]);
          ok(current.reason==='ready'&&current.head.physical.identity!==old.physical.identity,'A successor uses a fresh durable identity');
          ok(f.index.get(replacement.note.path)?.file===replacement.note,'Neither stale callback dematerializes the replacement');
          equal(f.wholePasses,0,'No broad recovery for known stale callbacks');
          return true;
        }finally{f.close();}
      })()`),true);
    });
    await t.test('a replaced native parent rejects subtree qualification',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true});
        try{
          f.deleteTree('folder-only',()=>{
            f.root.children=f.root.children.filter(item=>item!==f.established);
            f.folder(f.established.path,f.root);
          });
          equal(f.closeWave(),1,'Different native parent cannot certify a deleted subtree');
          ok(await f.settle(),'Conservative fallback closes');equal(f.wholePasses,1,'Fallback admits one actual inventory');
          return true;
        }finally{f.close();}
      })()`),true);
    });
    await t.test('a delete event still naming a live native entry schedules conservative graph work without premature erasure',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true});
        try{
          const {imported,note}=f.tree;
          f.f.app.vault.trigger('delete',imported);
          ok(f.index.get('folder:'+imported.path)?.isFolder&&f.index.get(note.path)?.file===note,'No endpoint removed ahead of native absence');
          equal(f.rebuildRequests,['vault:delete'],'Existing main rebuild owner handles the ambiguous physical event');
          ok(!f.index.completePhysicalFolderInventory,'Unproved event cannot retain physical absence authority');
          f.deleteTree('no-delivery');
          equal(f.closeWave(),1,'Source resolution remains conservative until independently reconciled');
          ok(await f.settle(),'Actual source fallback closes after native absence');
          equal(f.wholePasses,1,'One resolver recovery is admitted');
          return true;
        }finally{f.close();}
      })()`),true);
    });
    await t.test('a fixed deleted subtree touches the same source work with a larger unrelated inventory',async()=>{
      const results=[];
      for(const unrelated of [3,384])results.push(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({deleteTree:true,unrelated:${unrelated}});
        try{
          f.deleteTree('folder-only');equal(f.closeWave(),0,'Proved deletion stays local');ok(await f.settle(),'Actual local repair settles');
          return {inspections:f.work.inspections.length,visits:f.work.visits.length,writes:f.work.writes.length,...f.summary};
        }finally{f.close();}
      })()`));
      assert.deepEqual(results[1],results[0]);
    });
  } finally {await browser.cleanup();}
});

test('qualified deletion retains custom ontology and a retired source across two persisted graph owners',async()=>{
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
    const restoreWork=await browser.evaluate(`(async()=>{
      const M=sourceModules;
      const restore=async deleted=>{
        const f=await folderWaveFixture({deleteTree:deleted});let restored;
        try{
          const friendSurvives=index=>index.evidenceBetween('Ref.md','Note.md').some(row=>(row.fieldName??'').toLowerCase()==='friends');
          ok(friendSurvives(f.index),'The surviving referrer starts with authored custom ontology');
          if(deleted){
            f.deleteTree('folder-only');equal(f.closeWave(),0,'Exact physical deletion stays local');
            ok(await f.settle(),'Source tombstone and local referrer repair settle');
            await f.index.eagerGraphMaintenanceTask;
            equal(f.index.sourceAcquisition.pendingGraphSources()?.size,0,'Actual graph reconciliation drained all affected owners');
          }
          ok(friendSurvives(f.index),'The unrelated target keeps the authored ontology');
          ok(await f.index.persistIndexedDbSnapshot(f.index.snapshotPersistGeneration),'The ordinary writer saves the reconciled graph');
          const saved=(await f.index.indexedDb.readSnapshotCatalog()).active?.generation;
          ok(saved,'The complete snapshot has an active generation');
          f.index.destroy();f.reset();
          const owners=[];
          for(let attempt=0;attempt<2;attempt++){
            restored=new M.GraphIndex(f.plugin,f.f.app);f.plugin.index=restored;restored.scheduleOrphanCleanup=()=>{};
            const work={replace:0,tombstone:0,headPage:0},repo=restored.sourceAcquisition.repository;
            for(const key of Object.keys(work)){
              const original=repo[key];repo[key]=function(...args){work[key]++;return original.apply(this,args);};
            }
            ok((await restored.restorePersistedSnapshot(['Ref.md'],{deferEagerVocabulary:true})).restored,'Compatible saved preview reopens');
            ok((await restored.waitForSnapshotHydration()).restored,'Complete repaired graph reopens');
            ok(friendSurvives(restored),'Referrer and authored custom ontology survive reopening');
            if(deleted){
              const {note,imported}=f.tree;
              ok(!restored.get(note.path)?.file&&!restored.get('folder:'+imported.path),'Deleted physical paths stay absent');
              equal((await repo.inspect(note.path,[])).reason,'tombstone','Deleted source stays retired');
            }
            const counters=restored.getSourceAcquisitionCounters();
            equal([counters.checked,counters.vaultReads,counters.parses],[0,0,0],'No source revalidation, body reads or parsing');
            equal([work.replace,work.tombstone],[0,0],'No source rewrite');
            equal(restored.getSemanticPreparationDiagnostics().fullBuilds,0,'No full rebuild on compatible cache reuse');
            equal((await restored.indexedDb.readSnapshotCatalog()).active?.generation,saved,'Warm reuse retains the same complete generation');
            owners.push({headPages:work.headPage,wholePasses:f.wholePasses});
            restored.destroy();restored=null;
          }
          equal(f.summary.reads,[],'Neither warm owner reads Markdown bodies');
          return owners;
        }finally{restored?.destroy();f.close();}
      };
      return [await restore(false),await restore(true)];
    })()`);
    assert.deepEqual(restoreWork[1],restoreWork[0],'Past deletion adds no metadata inventory beyond the unchanged restart path');
  } finally {await browser.cleanup();}
});

test('folder creation wave uses complete physical ownership and real source-local finality',async(t)=>{
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
    await t.test('a no-op catch-up and last-view close preserve the earlier real cache save across repeated warm owners',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const M=sourceModules,f=await folderWaveFixture();let restored;
        try{
          const index=f.index,before=(await index.indexedDb.readSnapshotCatalog()).active?.generation;
          index.scheduleSnapshotPersist(50);f.reset();
          const result=await index.patchMarkdownPaths(['Other.md'],{useDurableCache:true});equal(result.outcome,'patched','Real no-op file owner completes');
          ok(index.snapshotPersistTimer!==null,'Earlier save remains queued after catch-up');
          f.plugin.openKplexViews=1;f.plugin.initialIndexComplete=true;f.plugin.rebuildTimer=null;
          closeLastPlex.call(f.plugin);ok(index.snapshotPersistTimer!==null,'Closing the last full graph preserves the actual pending write');
          const deadline=Date.now()+4000;let catalog;
          while(Date.now()<deadline){catalog=await index.indexedDb.readSnapshotCatalog();if(catalog.active&&catalog.active.generation!==before)break;await new Promise(resolve=>setTimeout(resolve,10));}
          ok(catalog?.active&&catalog.active.generation!==before,'The normal scheduled writer activates a new complete generation without a manual flush');
          equal(index.getIndexRecoveryDiagnostics().snapshot.outcome,'complete','Actual writer committed');
          equal(f.wholePasses,0,'No-op catch-up starts no global source pass');equal(f.summary.reads,[],'No body reads');equal(f.summary.parses,0,'No body parsing');
          index.destroy();
          for(let attempt=0;attempt<2;attempt++){
            restored=new M.GraphIndex(f.plugin,f.f.app);f.plugin.index=restored;restored.scheduleOrphanCleanup=()=>{};
            ok((await restored.restorePersistedSnapshot(['Ref.md'],{deferEagerVocabulary:true})).restored,'Compatible saved preview reopens');
            ok((await restored.waitForSnapshotHydration()).restored,'Complete cached graph reopens');
            equal(restored.getSourceAcquisitionCounters().checked,0,'An unchanged owner does not repeat all-source validation');
            equal(restored.getSourceAcquisitionCounters().vaultReads,0,'No restart body reads');equal(restored.getSourceAcquisitionCounters().parses,0,'No restart parsing');
            equal(restored.getSemanticPreparationDiagnostics().fullBuilds,0,'No full rebuild on repeated unchanged cache reuse');restored.destroy();restored=null;
          }
          return true;
        }finally{restored?.destroy();f.close();}
      })()`),true);
    });
    await t.test('complete Eager existing-parent folder plus immediate note remains local and repairs true referrers',async()=>{
      const result=await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();try{
          ok(f.index.get('folder:Journal')?.isFolder,'Established parent exists in actual complete graph');ok(!f.index.get('folder:Journal/Date'),'Pre-insert canonical absence');
          const beforeOther=(await f.repo.inspect('Other.md')).head;f.reset();const created=f.folder('Journal/Date',f.established);f.createFolder(created);
          const file=f.target();f.createFile(file);equal(f.closeWave(),0,'Qualified folder+file close does not add global host maintenance');
          ok(await f.settle(),'All ordinary changed/referrer sources close');equal(f.wholePasses,0,'No whole-source pass');equal(f.f.work.markdownEnumerations,0,'No Markdown inventory traversal');equal(f.work.headPages,0,'No head inventory paging');
          ok(!f.work.inspections.some(id=>id==='Other.md'||id.startsWith('Unrelated-')),'No unrelated inspection');ok(!f.work.visits.some(id=>id.startsWith('Other.md:')||id.startsWith('Unrelated-')),'No unrelated source-family replay');
          equal((await f.repo.inspect('Other.md')).head,beforeOther,'Unrelated durable source remains exact');ok(f.index.get(file.path)?.file===file,'Real create owner publishes exact file identity');
          const resolution=await folderResolution(f,'Ref.md');ok(resolution.some(row=>row.target===file.path&&row.kind==='document'),'Prior unresolved/alias incidence resolves to new file');ok(resolution.some(row=>row.target==='Note.md'),'Existing basename target is preserved');
          equal(f.f.reads,[file.path],'Only new body is read');equal(f.summary.parses,1,'Only new body is parsed by the actual index parser');
          const folderPage=f.index.get('folder:Journal/Date');ok(folderPage?.isFolder,'New folder materialized');ok(folderPage.neighbours.has('folder:Journal'),'Bidirectional native ancestry retained');ok(folderPage.neighbours.has(file.path),'Native file membership retained');
          const summary=f.summary;equal(f.closeWave(),1,'One consumed folder token cannot cover an extra resolved close');ok(await f.settle(),'Extra close takes conservative maintenance');equal(f.wholePasses,1,'Extra close really performs cached inventory');return summary;
        }finally{f.close();}
      })()`);assert.equal(result.wholePasses,0);
    });

    await t.test('existing-folder note and note after a folder wave expires retain their existing local path',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();try{
          const existing=f.add('Journal/Existing.md','');f.createFile(existing);equal(f.closeWave(),0,'Ordinary existing-folder close');ok(await f.settle(),'Existing-folder note converges');equal(f.wholePasses,0,'Existing-folder note has no global pass');
          f.reset();const folder=f.folder('Journal/Date',f.established);f.createFolder(folder);await new Promise(resolve=>window.setTimeout(resolve,80));ok(f.index.completePhysicalFolderInventory,'Ordinary expiry with exact valid membership preserves physical proof');ok(await f.settle(),'Folder-only pending work closes');equal(f.wholePasses,0,'Folder alone adds no full pass without a resolver close');f.reset();
          const file=f.target();f.createFile(file);equal(f.closeWave(),0,'Later note has its own known native wave');ok(await f.settle(),'Later note converges');equal(f.wholePasses,0,'Settled-folder note remains local');return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('eligible fixed local impact does not grow with unrelated Markdown inventory',async()=>{
      const result=await browser.evaluate(`(async()=>{
        const counts=[];for(const unrelated of [3,120]){const f=await folderWaveFixture({unrelated});try{
          f.createFolder(f.folder('Journal/Date',f.established));const file=f.target();f.createFile(file);equal(f.closeWave(),0,'Qualified close');ok(await f.settle(),'Local work converges');equal(f.wholePasses,0,'No global pass at either scale');
          counts.push({inspections:f.work.inspections.length,visits:f.work.visits.length,writes:f.work.writes.length,headPages:f.work.headPages,reads:f.summary.reads.length,parses:f.summary.parses});
        }finally{f.close();}}return counts;
      })()`);assert.deepEqual(result[1],result[0]);
    });

    await t.test('actual pin settings saves during held snapshot hydration do not restart source or graph work',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({heldHydration:true});try{
          const p=f.plugin,index=f.index,saved=installPinSaveFixture(p),run=index.snapshotHydrationRun,task=index.snapshotHydrationTask;
          const source=index.getSourceAcquisitionCounters(),builds=index.getSemanticPreparationDiagnostics().fullBuilds;
          p.settings.pinnedNodes=['Ref.md',{kind:'periodic',period:'day'},'Other.md'];p.settings.periodicPinSettings={day:{useDailyNotes:true}};
          await p.saveSettings(false,false);p.settings.pinnedNodes=[p.settings.pinnedNodes[1],'Ref.md','Other.md'];await p.saveSettings(false,false);
          equal(saved.length,2,'Both actual save boundaries persist their complete pin choices');equal(index.snapshotHydrationRun,run,'No restarted hydration owner');ok(index.snapshotHydrationTask===task,'Original held hydration remains owned');
          equal(index.getSemanticPreparationDiagnostics().fullBuilds,builds,'Pin preference writes start no full graph build');equal(index.getSourceAcquisitionCounters(),source,'Pin saves read/parse/reconcile no source');equal(f.wholePasses,0,'No cached-source inventory starts');
          f.heldHydration.release();await f.heldHydration.done;await f.heldHydration.task;await f.heldHydration.restoring;return true;
        }finally{f.plugin.savedSettingsRefresh?.close();f.heldHydration.release();await f.heldHydration.done;await f.heldHydration.task;await f.heldHydration.restoring;f.close();}
      })()`),true);
    });

    for(const delayed of [false,true])await t.test('ordinary Files create and '+(delayed?'delayed ':'')+'folder naming preserve local authority',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({nativeRename:true});try{
          const folder=f.folder('Journal/Untitled',f.established);f.createFolder(folder);
          if(${delayed}){await new Promise(resolve=>window.setTimeout(resolve,80));ok(await f.settle(),'Earlier native creation settles');}
          await f.renameNativeFolder(folder,'Journal/Named');equal(f.closeWave(),0,'Exact native naming retains local resolver attribution');
          ok(await f.settle(),'Naming converges');ok(f.index.completePhysicalFolderInventory,'Successful native delta preserves complete physical coverage');
          ok(f.index.get('folder:Journal/Named')?.isFolder&&!f.index.get('folder:Journal/Untitled'),'Only current native name remains');
          const next=f.folder('Journal/AfterNaming',f.established);f.createFolder(next);const file=f.target(next);f.createFile(file);
          equal(f.closeWave(),0,'Subsequent folder and file remain eligible');ok(await f.settle(),'Later local sources converge');
          equal(f.wholePasses,0,'No whole-source pass');equal(f.work.headPages,0,'No unrelated head inventory');
          const rows=await folderResolution(f,'Ref.md');ok(rows.some(row=>row.target===file.path),'Existing dependency machinery repairs alias owners '+JSON.stringify(rows));return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('fully observed nested folder creates and their note remain bounded local work',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();try{
          const parent=f.folder('Journal/NewParent',f.established);f.createFolder(parent);
          const child=f.folder(parent.path+'/Child',parent);f.createFolder(child);const file=f.target(child);f.createFile(file);
          equal(f.closeWave(),0,'Every nested native create has independent canonical absence proof');ok(await f.settle(),'Nested local sources converge');
          ok(f.index.completePhysicalFolderInventory,'Observed hierarchy retains physical completeness');
          ok(f.index.get('folder:'+child.path)?.neighbours.has('folder:'+parent.path),'Native ancestry is present');
          equal(f.wholePasses,0,'No whole-source pass');equal(f.work.headPages,0,'No unrelated head inventory');return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('a known baseline folder rename recovers physical coverage through actual native membership validation',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({nativeRename:true});try{
          await f.renameNativeFolder(f.established,'RenamedJournal');equal(f.closeWave(),1,'An old folder without a bounded create receipt remains conservative');
          ok(await f.settle(),'Actual source recovery and native certificate audit complete');ok(f.index.completePhysicalFolderInventory,'Verified canonical/native membership restores physical coverage');
          f.reset();const next=f.folder('RenamedJournal/AfterRecovery',f.established);f.createFolder(next);const file=f.target(next);f.createFile(file);
          equal(f.closeWave(),0,'Later ordinary folders regain local eligibility');ok(await f.settle(),'Later local sources close');equal(f.wholePasses,0,'Recovery does not permanently force global reconciliation');return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('rapid native create fill rename closes an authoritative absent old source locally',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({nativeRename:true}),tombstone=f.repo.tombstone,outcomes=[];try{
          const folder=f.folder('Journal/Date',f.established),oldPath=folder.path+'/Untitled.md',path=folder.path+'/Filled.md';
          const builds=f.index.getSemanticPreparationDiagnostics().fullBuilds;
          f.repo.tombstone=async function(...args){const result=await tombstone.apply(this,args);if(args[0]===oldPath)outcomes.push(result.outcome);return result;};
          f.createFolder(folder);const file=f.add(oldPath,'');f.createFile(file,false);equal(f.closeWave(),0,'Qualified folder and empty native create close without acquisition');
          // All edits/rename remain in this synchronous burst; the old path is never acquired.
          const text='Friends:: [[Note]]';f.f.texts.set(oldPath,text);file.stat={...file.stat,mtime:file.stat.mtime+1,size:text.length};
          f.f.app.vault.trigger('modify',file);f.f.app.metadataCache.trigger('changed',file);f.rename(file,path);equal(f.closeWave(),0,'Known modify/rename close stays local');
          const db=await f.index.indexedDb.open();ok(db,'Real source database remains available');
          equal(await value(db.transaction('sourceHeads').objectStore('sourceHeads').get(oldPath)),undefined,'Old native path has no durable head');
          ok(await f.settle(),'Absent old source allows current source/count/fan-out closure');ok(outcomes.includes('absent'),'Actual repository transaction returns authoritative absence');
          equal(f.index.sourceAcquisition.states.get(file).oldPath,undefined,'Completed old-path intent is retired');
          ok(f.index.sourceAcquisition.hasSemanticDependencies(),'Current local source authority is ready');equal(f.index.sourceAcquisition.pendingKnownFiles.size,0,'No stranded source');
          equal(f.index.sourceAcquisition.pendingResolutionKeys.size,0,'Deferred referrers close');equal(f.index.sourceAcquisition.localInventoryCompletionPending,false,'Count completion closes');
          const patched=await f.index.patchMarkdownPaths([path],{useDurableCache:true});equal(patched.outcome,'patched','Normal saved-source patch publishes authored relation');
          ok(f.index.get(path)?.file===file&&!f.index.get(oldPath)?.file,'Canonical navigation owns only the renamed native endpoint');
          ok(f.index.get(path).neighbours.has('Note.md'),'Authored link is present in the canonical graph');
          ok(f.index.evidenceBetween(path,'Note.md').some(row=>row.declaredByPath===path&&row.fieldName?.toLowerCase()==='friends'),'Authored field evidence belongs to the current path');
          equal(f.wholePasses,0,'No global recovery masks absent-source completion');equal(f.work.headPages,0,'No whole-head inventory');
          equal(f.index.getSemanticPreparationDiagnostics().fullBuilds,builds,'No extra full graph build');ok(!f.work.writes.includes('replace:'+oldPath),'Old source was never acquired');return true;
        }finally{f.repo.tombstone=tombstone;f.close();}
      })()`),true);
    });

    await t.test('older absent-source completion cannot clear a concurrently newer native rename',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({nativeRename:true}),a=f.index.sourceAcquisition,tombstone=f.repo.tombstone;let release,pass;
        try{
          const folder=f.folder('Journal/Date',f.established),oldPath=folder.path+'/Untitled.md',middle=folder.path+'/Filled.md',path=folder.path+'/Final.md';
          let entered;const held=new Promise(resolve=>{entered=resolve}),gate=new Promise(resolve=>{release=resolve});let first=true;
          /** Hold the real local retirement result after its transaction, before adapter acceptance. */
          f.repo.tombstone=async function(...args){const result=await tombstone.apply(this,args);if(first&&args[0]===oldPath&&args.length===3){first=false;equal(result.outcome,'absent','Held local result is genuine missing-head proof');entered();await gate;}return result;};
          f.createFolder(folder);const file=f.add(oldPath,'');f.createFile(file,false);equal(f.closeWave(),0,'Initial known folder/file close');
          const text='Friends:: [[Note]]';f.f.texts.set(oldPath,text);file.stat={...file.stat,mtime:file.stat.mtime+1,size:text.length};
          f.f.app.vault.trigger('modify',file);f.f.app.metadataCache.trigger('changed',file);f.rename(file,middle);equal(f.closeWave(),0,'Initial rename remains known');
          pass=a.reconcile();await Promise.race([held,pass.then(()=>{throw new Error('Actual local owner ended before the held absent-source boundary');})]);
          f.rename(file,path);equal(f.closeWave(),0,'Concurrent second rename remains a known native wave');
          equal(a.states.get(file).oldPath,middle,'Actual newer source event owns its prior path');release();equal(await pass,false,'Older inventory cannot certify a newer source revision');
          equal(a.states.get(file).oldPath,middle,'Old absence completion preserves the newer rename intent');f.repo.tombstone=tombstone;
          ok(await f.settle(),'Newer native path and its count journal converge');equal(a.states.get(file).oldPath,undefined,'Only successful current retirement clears intent');
          ok(a.hasSemanticDependencies(),'Latest source state is ready');ok(f.index.get(path)?.file===file&&!f.index.get(middle)?.file&&!f.index.get(oldPath)?.file,'Canonical native identity follows both actual main rename callbacks');
          equal(f.wholePasses,0,'Concurrent rename needs no global recovery');return true;
        }finally{release?.();if(pass)await pass;f.repo.tombstone=tombstone;f.close();}
      })()`),true);
    });

    await t.test('actual source-backed Eager physical ownership is independent of partial semantics',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({sourceBacked:true});try{
          f.plugin.initialIndexComplete=false;const reasons=[],cancel=f.index.cancelRebuild.bind(f.index);let cancelled=0;
          f.plugin.scheduleRebuild=reason=>reasons.push(reason);f.index.cancelRebuild=(...args)=>{cancelled++;return cancel(...args)};
          ok(f.index.canApplyLocalPhysicalCreate(),'Source-backed physical certificate is valid before semantic startup completion');
          /** Fixed scalar proof states only; native file/folder identities and contents stay out. */
          const proof=()=>{const i=f.index,a=i.sourceAcquisition,w=a.emptyFolderCreateWave;return {
            physical:i.completePhysicalFolderInventory,canonicalCreateOwner:i.hasPhysicalBaseline(),sourceBacked:i.sourceBackedStartup,
            enabled:a.enabled,ready:a.localDependenciesReady,authority:a.localDependencyAuthorityReady,restart:a.restartInventoryChecked,
            inventory:Boolean(a.inventory),known:a.knownResolverWave,uncovered:a.uncoveredResolverWave,coverageEpoch:i.physicalFolderCoverageEpoch,
            building:i.building,hydration:Boolean(i.snapshotHydrationTask),structural:i.pendingStructuralTasks,
            wave:Boolean(w),qualified:Boolean(w?.current),current:w?.current?w.current():null,members:w?.members.size??0};};
          ok(f.index.onDemandPartialState,'Actual local bootstrap remains semantically partial');ok(f.index.completePhysicalFolderInventory,'Complete physical producer grants the independent certificate');
          const before=proof();f.createFolder(f.folder('Journal/Date',f.established));const qualified=proof();
          ok(f.index.state.pages.has('folder:Journal/Date'),'Actual main materializes the qualified folder during source adoption');
          equal(cancelled,0,'A local folder delta cannot cancel the initial semantic owner');
          ok(!reasons.includes('vault:create'),'No whole-graph structural reason is admitted for this proven create');
          ok(!f.plugin.initialIndexComplete,'Physical admission never restamps semantic readiness');
          const file=f.target();f.createFile(file);const closing=proof();
          equal(f.closeWave(),0,'Complete physical owner qualifies ordinary new folder '+JSON.stringify({before,qualified,closing}));
          ok(await f.settle(),'Ordinary source-local maintenance closes');equal(f.wholePasses,0,'No forced full source inventory');return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('a source-backed physical baseline can retire a populated tree before semantic startup completes',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({sourceBacked:true,deleteTree:true});try{
          f.plugin.initialIndexComplete=false;const reasons=[];let cancelled=0;
          f.plugin.scheduleRebuild=reason=>reasons.push(reason);f.index.cancelRebuild=()=>cancelled++;
          ok(f.index.canApplyLocalPhysicalCreate(),'Exact physical baseline independently of semantic startup');
          f.reset();f.deleteTree('folder-only');
          equal(reasons,[],'The deletion adds no reason for a full build');
          equal(cancelled,0,'A bounded delete cannot cancel the initial semantic owner');
          ok(!f.index.get(f.tree.note.path)?.file&&!f.index.get('folder:'+f.tree.imported.path),'Physical endpoints disappear immediately');
          equal(f.closeWave(),0,'The delete wave is fully attributed');
          ok(await f.settle(),'Local source retirement settles');
          equal((await f.repo.inspect(f.tree.note.path,[])).reason,'tombstone','Recursive Markdown inputs retired');
          equal(f.wholePasses,0,'No global inventory for a proven deletion');return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('body-free bootstrap lacking main physical admission remains conservative',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({physicalBootstrap:true});try{
          ok(f.index.completePhysicalFolderInventory,'Actual body-free producer supplies complete physical membership');
          ok(f.index.onDemandPartialState,'Semantic bootstrap remains partial');ok(!f.index.hasPhysicalBaseline(),'Main canonical-create admission has not opened');
          f.createFolder(f.folder('Journal/Date',f.established));const wave=f.index.sourceAcquisition.emptyFolderCreateWave;
          ok(wave&&!wave.current,'Native candidate cannot manufacture the missing main-owner qualification');
          const file=f.target();f.createFile(file);equal(f.closeWave(),1,'Unqualified bootstrap close retains global fallback');
          ok(await f.settle(),'Conservative source maintenance converges');equal(f.wholePasses,1,'Actual full source pass remains');return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('actual clipped saved preview cannot inherit a previous physical-folder certificate',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({unrelated:120});try{
          ok(f.index.completePhysicalFolderInventory,'Actual full producer grants physical proof');
          ok(await f.index.persistIndexedDbSnapshot(f.index.snapshotPersistGeneration),'Actual complete snapshot writer commits');
          const catalog=await f.index.indexedDb.readSnapshotCatalog();ok(catalog.active,'Real saved active generation');const before=f.index.state.pages.size;
          ok(await f.index.publishSnapshotPreview(catalog.active,['Ref.md'],()=>true),'Actual bounded saved preview publishes');
          ok(f.index.state.pages.size<before,'Producer really clips unrelated physical membership');equal(f.index.completePhysicalFolderInventory,false,'Atomic partial publisher clears old physical proof');
          f.createFolder(f.folder('Journal/Date',f.established));const file=f.target();f.createFile(file);equal(f.closeWave(),1,'Clipped state never lends negative folder authority');return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('folder burst waits for saved hydration and drains the latest native state',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({heldHydration:true,deleteTree:true});try{
          const deleted=f.tree.note;
          f.deleteTree('folder-only');
          f.index.notifyNativeFolderDeletion();
          ok(!f.index.get('folder:Journal/Date'),'Deleted folder is retired from display during hydration');
          const replacement=f.createImportTree().note;
          ok(replacement!==deleted&&replacement.path===deleted.path,'Reimport uses a new native identity at the old path');
          const newFile=f.add('New friend.md','Friends:: [[Ref]]');f.createFile(newFile);
          f.closeWave();
          await new Promise(resolve=>window.setTimeout(resolve,1500));
          ok(f.index.hasPendingSnapshotHydration(),'Evidence hydration is still held past the native event quiet window');
          equal(f.index.sourceAcquisition.getRecoveryDiagnostics().inventoryActive,false,'Background source inventory has not started');
          equal(f.wholePasses,0,'No whole-source pass runs beside saved hydration');
          f.heldHydration.release();await f.heldHydration.done;await f.heldHydration.task;await f.heldHydration.restoring;
          // Observe the automatic wake. An explicit flush here would hide a stranded backlog.
          const until=Date.now()+5000;
          while(!f.index.sourceAcquisition.hasSemanticDependencies()&&Date.now()<until)await new Promise(resolve=>window.setTimeout(resolve,25));
          ok(f.index.sourceAcquisition.hasSemanticDependencies(),'Queued source work settles automatically after hydration');
          equal(f.wholePasses,1,'One conservative pass settles the unproven burst');
          ok((await folderResolution(f,replacement.path)).some(row=>row.target==='Other.md'),'Reimported source survives deferred deletion repair');
          ok((await folderResolution(f,newFile.path)).some(row=>row.target==='Ref.md'),'The independent edit settles with the same backlog');
          return true;
        }finally{f.heldHydration.release();await f.heldHydration.done;await f.heldHydration.task;await f.heldHydration.restoring;f.close();}
      })()`),true);
    });

    await t.test('skipped native folder during real held evidence hydration cannot regain proof through warm retention',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture({heldHydration:true});try{
          ok(f.index.completePhysicalFolderInventory,'Actual complete saved-page producer grants physical proof');
          ok(f.index.hasPendingSnapshotHydration()&&f.index.warmSourceRecoveryAvailable,'Real evidence owner is held after navigable warm milestone');
          ok(!f.index.hasPhysicalBaseline(),'Main physical-create admission is not yet open');
          f.createFolder(f.folder('Journal/Date',f.established));ok(!f.index.state.pages.has('folder:Journal/Date'),'Actual main owner skips canonical folder insertion during this hydration phase');
          equal(f.index.completePhysicalFolderInventory,false,'Topology invalidation retires the already-published certificate');
          ok(typeof f.index.cancelSnapshotHydration==='function','Actual hydration owner exposes its normal cancellation lifetime');f.index.cancelSnapshotHydration();
          await f.heldHydration.task;ok(f.index.sourceBackedStartup,'Actual cancellation takes retained warm recovery');
          equal(f.index.completePhysicalFolderInventory,false,'Retaining warm presentation cannot revive physical negative proof');
          f.heldHydration.release();await f.heldHydration.done;await f.heldHydration.restoring;
          f.closeWave();ok(await f.settle(),'Earlier uncertain native folder maintenance closes');f.reset();
          ok(f.index.hasPhysicalBaseline(),'Retained warm route now admits normal canonical create events');
          const folder=f.folder('Journal/Next',f.established);f.createFolder(folder);const file=f.add(folder.path+'/Next.md','');f.createFile(file);
          equal(f.closeWave(),1,'A later new-folder wave cannot borrow the retired pre-hydration proof');ok(await f.settle(),'Later conservative fallback converges');equal(f.wholePasses,1,'Actual cached source inventory remains');return true;
        }finally{f.heldHydration.release();await f.heldHydration.done;await f.heldHydration.task;await f.heldHydration.restoring;f.close();}
      })()`),true);
    });

    for(const options of [{order:'main-first'},{mode:'on-demand'},{existing:true}])await t.test('ineligible physical ownership keeps fallback '+JSON.stringify(options),async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture(${JSON.stringify(options)});try{
          const folder=f.folders.get('Journal/Date')??f.folder('Journal/Date',f.established);f.createFolder(folder);
          const file=f.target();f.createFile(file);equal(f.closeWave(),1,'Unsupported/replayed folder never certifies resolver close');ok(await f.settle(),'Conservative fallback converges');equal(f.wholePasses,1,'Actual whole-source fallback remains');return true;
        }finally{f.close();}
      })()`),true);
    });

    for(const finish of ['close','expiry'])await t.test('unobserved nested folder retires proof on '+finish+' before a later new-folder wave',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();try{
          const folder=f.folder('Journal/Date',f.established);f.createFolder(folder);ok(f.index.sourceAcquisition.emptyFolderCreateWave?.current,'Actual main owner qualifies the original empty folder');
          f.folder(folder.path+'/UnobservedNested',folder);ok(!f.index.state.pages.has('folder:'+folder.path+'/UnobservedNested'),'Missing native CREATE leaves descendant absent from canonical membership');
          if(${JSON.stringify(finish)}==='expiry'){await new Promise(resolve=>window.setTimeout(resolve,80));equal(f.index.completePhysicalFolderInventory,false,'Timer checks bounded membership independently of elapsed eligibility');}
          equal(f.closeWave(),1,'Unobserved nested membership keeps resolver fallback');equal(f.index.completePhysicalFolderInventory,false,'Uncertain membership retires graph coverage');
          ok(await f.settle(),'Ordinary global source maintenance closes');f.reset();
          const next=f.folder('Journal/AfterMissing',f.established);f.createFolder(next);const file=f.add(next.path+'/Next.md','');f.createFile(file);
          equal(f.closeWave(),1,'Later empty folder cannot borrow the incomplete physical inventory');ok(await f.settle(),'Later conservative maintenance closes');equal(f.wholePasses,1,'Source validation does not rebuild missing folder membership');return true;
        }finally{f.close();}
      })()`),true);
    });

    for(const mode of ['nonempty','missing-member','nonempty-nested','prior-unknown','foreign','rename','delete-recreate','folder-replacement','file-replacement','parent-replacement','overflow','pause'])await t.test('folder proof fails closed for '+mode,async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();try{
          const mode=${JSON.stringify(mode)},folder=f.folder('Journal/Date',f.established);
          if(mode==='prior-unknown')f.f.app.vault.trigger('create',{});
          if(mode==='nonempty')f.add(folder.path+'/Imported.md','');
          f.createFolder(folder);
          if(mode==='nonempty')equal(f.index.completePhysicalFolderInventory,false,'Nonempty imported subtree retires incomplete descendant coverage');
          if(mode==='missing-member')f.add(folder.path+'/Missing.md','');
          if(mode==='nonempty-nested'){const nested=f.folder(folder.path+'/Nested',folder);f.add(nested.path+'/Imported.md','');f.createFolder(nested);}
          if(mode==='foreign')f.f.app.vault.trigger('modify',{});
          if(mode==='rename'){const old=folder.path;f.folders.delete(old);folder.path='Journal/Moved';f.folders.set(folder.path,folder);f.f.app.vault.trigger('rename',folder,old);}
          if(mode==='delete-recreate'){f.folders.delete(folder.path);f.established.children=f.established.children.filter(item=>item!==folder);f.f.app.vault.trigger('delete',folder);f.createFolder(f.folder('Journal/Date',f.established));}
          if(mode==='folder-replacement'){f.folders.delete(folder.path);f.established.children=f.established.children.filter(item=>item!==folder);f.folder('Journal/Date',f.established);}
          if(mode==='parent-replacement'){f.folders.delete('Journal');f.root.children=f.root.children.filter(item=>item!==f.established);
            const replacement=f.folder('Journal');replacement.children=f.established.children;for(const child of replacement.children)child.parent=replacement;f.established.children=[];}
          if(mode==='overflow')for(let n=0;n<33;n++){const file=f.add(folder.path+'/Overflow-'+n+'.md','');f.createFile(file);}
          if(mode==='pause'){const enabled=f.index.sourceAcquisition.pauseInventory();f.index.sourceAcquisition.resumeInventory(enabled);}
          if(mode!=='rename'){const file=f.target();f.createFile(file);}
          if(mode==='file-replacement'){const prior=f.f.files.get(folder.path+'/Note.md');folder.children=folder.children.filter(item=>item!==prior);f.add(prior.path,'Replacement');}
          equal(f.closeWave(),1,'Uncertain folder close advances global maintenance for '+mode);ok(await f.settle(),'Conservative '+mode+' converges');ok(f.wholePasses>0,'Actual inventory fallback for '+mode);
          if(mode==='nonempty'){
            f.reset();const next=f.folder('Journal/AfterImport',f.established);f.createFolder(next);const file=f.add(next.path+'/Next.md','');f.createFile(file);
            equal(f.closeWave(),1,'A later wave cannot borrow omitted imported-folder descendants');ok(await f.settle(),'Later conservative maintenance converges');equal(f.wholePasses,1,'Source fallback does not manufacture physical folder proof');
          }return true;
        }finally{f.close();}
      })()`),true);
    });

    for(const replace of [false,true])await t.test('suspended ordinary fan-out retains finality'+(replace?' across a real second-connection source replacement':''),async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();let release,connection;const lookup=f.repo.lookupLocalDependencies;
        try{
          let entered;const held=new Promise(resolve=>{entered=resolve}),gate=new Promise(resolve=>{release=resolve});let first=true;
          f.repo.lookupLocalDependencies=async function(...args){if(first){first=false;entered();await gate;}return lookup.apply(this,args);};
          f.createFolder(f.folder('Journal/Date',f.established));const file=f.target();f.createFile(file);equal(f.closeWave(),0,'Native coverage does not await lower-level fan-out');await held;
          ok(!f.index.sourceAcquisition.hasSemanticDependencies(),'Suspended source maintenance cannot grant semantic readiness');
          if(${JSON.stringify(replace)}){
            connection=new sourceModules.KplexIndexedDbCache(f.f.app.vault.getName());ok(await connection.open(),'Independent real IDB connection opens');
            const r=connection.sources,selected=await r.inspect('Ref.md');ok(selected.head&&selected.saved,'Select genuine durable referrer');
            equal((await r.replace({sourceId:'Ref.md',physical:selected.head.physical,expected:selected.expected,bodyParserVersion:selected.head.bodyParserVersion,
              observation:{...selected.head.observation,revision:selected.head.observation.revision+1},families:selected.head.families})).outcome,'activated','Concurrent source activates through production CAS');
          }
          release();ok(await f.settle(),'Ordinary source-local lookup and journal repair close');ok(f.index.sourceAcquisition.hasSemanticDependencies(),'Only final current maintenance grants readiness');
          const rows=await folderResolution(f,'Ref.md');ok(rows.some(row=>row.target===file.path),'New endpoint binding survives the held/replaced owner');
          if(!${JSON.stringify(replace)}){equal(f.wholePasses,0,'Suspended known fan-out stays source-local');ok(!f.work.visits.some(id=>id.startsWith('Other.md:')),'Known repair does not replay unrelated source families');}return true;
        }finally{release?.();f.repo.lookupLocalDependencies=lookup;connection?.close();f.close();}
      })()`),true);
    });

    for(const mode of ['unload','purge'])await t.test('pending folder proof releases all lifecycle ownership on '+mode,async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();try{
          f.createFolder(f.folder('Journal/Date',f.established));const before=f.index.sourceAcquisition.getMaintenanceRevision();
          if(${JSON.stringify(mode)}==='purge')await f.index.purgePersistentIndexCache();else f.index.destroy();
          equal(f.index.sourceAcquisition.emptyFolderCreateWave,null,'No folder/native identity retained after teardown');
          f.f.app.metadataCache.trigger('resolved');equal(f.index.sourceAcquisition.getMaintenanceRevision(),before,'Retired listener cannot consume or schedule a close');return true;
        }finally{f.close();}
      })()`),true);
    });

    await t.test('actual held complete rebuild retires folder qualification before resolver close',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();let release,build;const prepare=f.index.preparePresentationPublication;
        try{
          f.createFolder(f.folder('Journal/Date',f.established));let entered;const held=new Promise(resolve=>{entered=resolve}),gate=new Promise(resolve=>{release=resolve});
          f.index.preparePresentationPublication=async function(...args){entered();await gate;return prepare.apply(this,args)};
          build=f.index.rebuild({diagnostics:{trigger:'vault:create',backlog:['vault:create'],pendingMarkdown:0}});await held;
          const active=f.index.getGraphBuildDiagnostics().active;
          equal(active.phase,'presentation','The real builder reports where publication is waiting');
          equal(active.processedNotes,active.totalNotes,'Markdown processing has finished');
          ok(active.totalNotes>0&&active.hadCompleteGraph&&active.inventoryPauseRequested,'Admission preserves the warm graph and inventory facts');
          equal(f.closeWave(),1,'Active real build cannot retain the old folder witness');
          release();const published=await build;f.index.preparePresentationPublication=prepare;
          const trace=f.index.getGraphBuildDiagnostics(),receipt=trace.recent.at(-1);
          equal(trace.active,null,'The settled builder leaves no active receipt');
          equal(receipt.trigger,'vault:create','The actual build retains its own admission trigger');
          equal(receipt.outcome==='complete',published,'The receipt follows the actual publication outcome');
          ok(receipt.phaseMs['bind-graph']>=0&&receipt.phaseMs.presentation>=0,'Compiler and presentation durations are separate');
          ok(await f.settle(),'Build and source fallback close');ok(f.wholePasses>0,'Interrupted folder proof requires real source inventory');return true;
        }finally{release?.();if(build)await build;f.index.preparePresentationPublication=prepare;f.close();}
      })()`),true);
    });

    await t.test('an already active real structural rename cannot lend complete folder absence',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();let release,renaming;const update=f.index.updateHostFolderAvailability;
        try{
          const moved=f.folder('Renaming');f.createFolder(moved);f.closeWave();ok(await f.settle(),'Earlier native folder event settles');
          let entered;const held=new Promise(resolve=>{entered=resolve}),gate=new Promise(resolve=>{release=resolve});let first=true;
          f.index.updateHostFolderAvailability=async function(...args){if(first){first=false;entered();await gate;}return update.apply(this,args);};
          f.folders.delete(moved.path);const old=moved.path;moved.path='Moved';moved.name='Moved';f.folders.set(moved.path,moved);
          f.f.app.vault.trigger('rename',moved,old);renaming=f.index.renameFolder(old,moved);await held;
          f.closeWave();ok(await f.settle(),'Unrelated source resolver maintenance closes while actual structural owner is held');f.reset();
          ok(f.index.pendingStructuralTasks>0,'Actual rename retains its structural lifetime');ok(f.index.fullSnapshotHydrated&&f.index.fullSnapshotFresh,'Legacy complete flags alone remain set during rename');
          f.createFolder(f.folder('Journal/Date',f.established));const file=f.target();f.createFile(file);
          equal(f.closeWave(),1,'Partial physical tree mutation cannot certify folder absence');ok(await f.settle(),'Conservative resolver work closes');equal(f.wholePasses,1,'Actual full inventory fallback remains');
          release();await renaming;return true;
        }finally{release?.();if(renaming)await renaming;f.index.updateHostFolderAvailability=update;f.close();}
      })()`),true);
    });

    for(const mode of ['rename','remove'])await t.test('failed real structural '+mode+' cannot revive physical proof when its counter drains',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture();let release,terminal;const update=f.index.updateHostFolderAvailability;
        try{
          const moved=f.folder('Retiring');f.createFolder(moved);f.closeWave();ok(await f.settle(),'Earlier native folder creation settles');
          let entered;const held=new Promise(resolve=>{entered=resolve}),gate=new Promise(resolve=>{release=resolve});
          f.index.updateHostFolderAvailability=async()=>{entered();await gate;throw new Error('held structural interruption');};
          const mode=${JSON.stringify(mode)},old=moved.path;f.folders.delete(old);
          if(mode==='rename'){moved.path='Moved';moved.name='Moved';f.folders.set(moved.path,moved);f.f.app.vault.trigger('rename',moved,old);terminal=f.index.renameFolder(old,moved);}
          else{
            const unobserved=f.folder(moved.path+'/Hidden',moved);f.folders.delete(unobserved.path);
            f.root.children=f.root.children.filter(item=>item!==moved);f.f.app.vault.trigger('delete',moved);terminal=f.index.removeDeletedFolder(moved);
          }
          terminal=terminal.then(()=>null,error=>error.message);await held;equal(f.index.completePhysicalFolderInventory,false,'Structural admission immediately retires proof');
          f.closeWave();ok(await f.settle(),'Existing conservative resolver maintenance closes');release();equal(await terminal,'held structural interruption','Actual owner rejects at its held await');
          equal(f.index.pendingStructuralTasks,0,'Actual finally drains ownership');equal(f.index.completePhysicalFolderInventory,false,'Finally does not recreate failed physical proof');f.reset();
          f.createFolder(f.folder('Journal/Date',f.established));const file=f.target();f.createFile(file);equal(f.closeWave(),1,'Next folder stays conservative after failed tree mutation');return true;
        }finally{release?.();if(terminal)await terminal;f.index.updateHostFolderAvailability=update;f.close();}
      })()`),true);
    });
    // These deterministic clock cases prove causal logic, not real elapsed/native performance.
    await t.test('deterministic continuously live 50 ms native wave covers virtual 0/30/60/65 ms causes',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture(),clock=window.performance,descriptor=Object.getOwnPropertyDescriptor(clock,'now'),origin=clock.now();
        let offset=0,installed=false;
        /** Restore the exact original own descriptor (or inherited native method) before async work. */
        const restore=()=>{if(!installed)return;installed=false;if(descriptor)Object.defineProperty(clock,'now',descriptor);else delete clock.now;};
        try{
          Object.defineProperty(clock,'now',{configurable:true,value:/** Coarse monotonic offsets in this single synchronous test turn. */()=>origin+offset});installed=true;
          const folder=f.folder('Journal/Date',f.established);f.createFolder(folder);const a=f.index.sourceAcquisition,wave=a.emptyFolderCreateWave;
          ok(wave?.current&&wave.current()&&wave.openedAt===origin,'Actual complete native owner qualifies at virtual zero');
          offset=30;const file=f.target();f.createFile(file,false);
          offset=60;f.f.app.metadataCache.trigger('changed',file);
          offset=65;ok(clock.now()-wave.openedAt===65,'The original opening deadline is exceeded in the controlled clock');
          ok(a.emptyFolderCreateWave===wave&&a.knownResolverWave&&!a.uncoveredResolverWave,'Actual per-cause timer rearming retains the wave');
          ok(wave.current()&&wave.members.size===1&&folder.children.length===1,'Exact physical owner and native member remain valid');
          equal(f.closeWave(),0,'Continuously live virtual causes remain source-local');
          restore();ok(await f.settle(),'Ordinary real-IDB changed/referrer work closes after clock restoration');equal(f.wholePasses,0,'No full source inventory on the live-wave path');return true;
        }finally{restore();f.close();}
      })()`),true);
    });

    await t.test('qualified exact native topology survives an overdue raw timer and is consumed once',async()=>{
      assert.equal(await browser.evaluate(`(async()=>{
        const f=await folderWaveFixture(),clock=window.performance,descriptor=Object.getOwnPropertyDescriptor(clock,'now'),origin=clock.now();
        let offset=0,installed=false;
        /** Restore the exact original own descriptor (or inherited native method) before async work. */
        const restore=()=>{if(!installed)return;installed=false;if(descriptor)Object.defineProperty(clock,'now',descriptor);else delete clock.now;};
        try{
          Object.defineProperty(clock,'now',{configurable:true,value:/** Advance observed time without yielding the native timer callback. */()=>origin+offset});installed=true;
          f.createFolder(f.folder('Journal/Date',f.established));const file=f.target();f.createFile(file,false);
          const a=f.index.sourceAcquisition,wave=a.emptyFolderCreateWave,timer=a.resolverWaveTimer;
          ok(wave?.current&&wave.current()&&wave.openedAt===origin,'Actual native folder/file setup is valid at virtual zero');
          offset=65;ok(clock.now()-wave.openedAt===65&&a.resolverWaveTimer===timer&&a.emptyFolderCreateWave===wave,
            'Virtual deadline passed without any await or execution of the real timer callback');
          f.f.app.metadataCache.trigger('changed',file);ok(a.resolverWaveTimer!==timer,'Actual known metadata cause rearms the unchanged native timer owner');
          equal(f.closeWave(),0,'Independent exact native membership, not raw timer rearming, proves this close');
          restore();ok(await f.settle(),'Current real-IDB maintenance closes after clock restoration');equal(f.wholePasses,0,'Qualified topology stays local');
          equal(f.closeWave(),1,'Consumed topology never masks a second unknown close');ok(await f.settle(),'Unknown close still reconciles globally');equal(f.wholePasses,1,'Actual global fallback remains');return true;
        }finally{restore();f.close();}
      })()`),true);
    });
  } finally {await browser.cleanup();}
});
