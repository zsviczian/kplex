/** On-demand lifecycle and semantics through production owners and real Chromium IndexedDB.
 * Stationary neighbor counts and Classic cross-links cover every notification during prose
 * and relationship edits, including hydrated Eager graphs with center-only demand. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import ts from 'typescript';
import { contributorBrowserBundle, contributorBrowserInitialize } from './support/contributorBrowserFixture.mjs';
import { chromiumHarness } from './support/browserTypeScript.mjs';
import { centerGateSettings } from './support/requestedCenterGateFixture.mjs';

const bundle = await contributorBrowserBundle(['src/index/GraphIndex.ts', 'src/index/GraphBuilder.ts', 'src/index/GraphState.ts', 'src/index/IndexSnapshot.ts', 'src/index/ForegroundWorkScheduler.ts',
  'src/core/graph/settingsPolicy.ts', 'src/core/contracts/ontologyConfiguration.ts', 'src/core/graph/relations.ts', 'src/core/plex/savedPins.ts', 'src/core/plex/attachmentVisibility.ts', 'src/core/plex/typographyPreferences.ts', 'src/core/contracts/appearance.ts', 'src/core/plex/colorPreferences.ts', 'src/core/plex/appearanceThemes.ts', 'src/ui/layout.ts', 'src/adapters/obsidian/savedSettingsRefresh.ts']);

/** Keep the actual settings classifier, save queue and typography writers without plugin startup. */
function typographyHostSource() {
  const file=ts.createSourceFile('main.ts',readFileSync('src/main.ts','utf8'),ts.ScriptTarget.Latest,true);
  const names=new Set(['saveSettings','refreshSavedSettings','refreshPeriodicPins','stopPeriodicPinTimer','updateStyleSettings','enqueueSettingsWrite','settingsSnapshotForPersistence','persistSettingsSnapshot','settingsForWrite','writeSettingsSnapshot',
    'captureAppearanceOwner','isAppearanceOwnerCurrent','stageTypographyOverride','persistTypographySettings','updateTypographyOverride','resetTypographyOverride']);
  const methods=[];
  const visit=node=>{if(ts.isMethodDeclaration(node)&&names.has(node.name.getText(file)))methods.push(node.getText(file));ts.forEachChild(node,visit);};
  visit(file);assert.equal(methods.length,names.size);
  return ts.transpileModule('class TypographyHost {periodicPinTimer=null;periodicPinSignature=null;'+methods.join('\n')+'}',{compilerOptions:{target:ts.ScriptTarget.ES2021}}).outputText;
}
const initialize = `(() => {
  window.onDemandFixture = async(name, overrides={}) => {
    const f=await fixture(name);f.app.vault.getName=()=>name;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??(path==='/'||path===''?f.app.vault.getRoot():null);
    const settings={...(${centerGateSettings.toString()})({showFolderNodes:false,renderSiblings:false}),
      hierarchy:{hidden:['Hidden'],parents:['Parent'],children:['Child'],leftFriends:['Friend'],rightFriends:['Right'],previous:['Previous'],next:['Next']},
      inferAllLinksAsFriends:false,inverseInfer:false,showFullTagName:true,tagStyleList:[],indexingMode:'on-demand',urlIndexingMode:'on-demand',lastActivePath:'A.md',pinnedNodes:[],...overrides};
    let revision=0;const marks=[];
    const index=new sourceModules.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>revision,startupDiagnostics:{mark:key=>marks.push(key),count:()=>{},phase:()=>{},recordWork:/** Local-mode fixture discards aggregate work receipts. */()=>{}}},f.app);
    index.scheduleOrphanCleanup=()=>{};
    const parse=index.metadataParser.parse.bind(index.metadataParser);
    const parses=[];index.metadataParser.parse=async(...args)=>{parses.push(args[0]);return parse(...args);};
    let inventoryStarts=0;index.sourceAcquisition.enableInventory=()=>{inventoryStarts++;throw new Error('On-demand must never start global inventory');};
    return {f,index,settings,marks,parses,get inventoryStarts(){return inventoryStarts;},bump(){revision++;},close(){index.destroy();f.close();}};
  };
  window.settleDemand=async(index)=>{while(index.onDemandTasks.size)await Promise.all([...index.onDemandTasks.values()]);};
  window.typographyHost=o=>{
    const appearanceThemes=sourceModules;
    const {ATTACHMENT_VISIBILITY_KEYS,reconcileAttachmentVisibility,isPeriodicPin,ontologyConfiguration,SavedSettingsRefresh,STYLE_SETTINGS_KEYS,cyclicSemanticColorSlots,migrateColorPreferences,captureSettingsPolicy,classifySettingsChange,isStyleOnlySettingsChange,mergeTypographyOverride,resetTypographyOverride:resetDeviceTypography}=sourceModules;
    class Notice {constructor(message){throw new Error('Unexpected settings failure: '+message);}}
    ${typographyHostSource()}
    const host=new TypographyHost();host.settings=o.settings;host.index=o.index;host.settingsWriteQueue=Promise.resolve();
    host.savedSettingsPolicy=captureSettingsPolicy(o.settings);host.unloading=false;host.translator=key=>key;
    host.saveData=async data=>localStorage.setItem('typography-settings',JSON.stringify(data));
    return host;
  };
  return true;
})()`;

for(const mode of ['on-demand','eager']) test('focused crosslinks use actual published adjacency without source or semantic work ('+mode+')',async()=>scenario(`(async()=>{
  const mode=${JSON.stringify(mode)},o=await onDemandFixture('v2-crosslink-peek-'+mode,{indexingMode:mode,baseLinkStyle:{},hierarchyLinkStyles:{Child:{strokeWidth:3,showLabel:true}}});const {f,index}=o,releases=[];
  try{
    f.add('Center.md','',{Child:['[[A]]','[[B]]','[[C]]']});f.add('A.md','',{Child:'[[B]]',Friend:'[[C]]'});f.add('B.md','',{Right:'[[C]]'});f.add('C.md','');
    f.app.metadataCache.resolvedLinks={'Center.md':{'A.md':1,'B.md':1,'C.md':1},'A.md':{'B.md':1,'C.md':1},'B.md':{'C.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Actual physical baseline');
    if(mode==='eager'){delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};index.sourceAcquisition.enableInventory();await index.sourceAcquisition.reconcile();await index.sourceAcquisition.flush();ok(index.sourceAcquisition.hasSemanticDependencies(),'Actual source authority');}
    for(const path of ['Center.md','A.md','B.md','C.md'])releases.push(index.acquireSemanticDemand(path));
    await settleDemand(index);if(mode==='eager')for(const path of ['Center.md','A.md','B.md','C.md'])await index.ensureSemanticScope(path);
    const nodes=['Center.md','A.md','B.md','C.md'].map(path=>({page:index.get(path)}));
    const normal=[];sourceModules.appendVisibleCrossLinks(nodes,normal,index,o.settings,'Center.md');
    equal(normal.map(edge=>edge.id).sort(),['cross:A.md:B.md:child','cross:A.md:C.md:left','cross:B.md:C.md:right'],'Independently specified real ontology pairs and canonical orientation');
    const before=[f.reads.length,o.parses.length,index.publicationRevision,index.semanticPolicyRevision];let notifications=0;const stop=index.subscribe(()=>notifications++);
    for(const path of ['A.md','B.md','C.md']){
      const focused=[];sourceModules.appendVisibleCrossLinks(nodes,focused,index,o.settings,'Center.md',{path,accepts:()=>true});
      equal(focused,normal.filter(edge=>edge.sourcePath===path||edge.targetPath===path),'Incoming and outgoing exact styles/orientation for '+path);
    }
    const clipped=[];sourceModules.appendVisibleCrossLinks(nodes.filter(node=>node.page.path!=='B.md'),clipped,index,o.settings,'Center.md',{path:'A.md',accepts:()=>true});
    equal(clipped.map(edge=>edge.id),['cross:A.md:C.md:left'],'Absent endpoints remain absent');stop();
    equal([f.reads.length,o.parses.length,index.publicationRevision,index.semanticPolicyRevision],before,'No read/parse/revision work');equal(notifications,0,'No semantic notifications');return true;
  }finally{for(const release of releases)release();o.close();}
})()`));

/** Use the actual Classic projection and the exact pages returned by a single displayed center.
 * The two peers have no independent semantic demand, so a sparse local cover cannot hide lost
 * adjacency by borrowing a fully prepared peer scope. */
async function eagerCrossLinkAutosave(delayedMetadata) {
  const o = await onDemandFixture('eager-cross-link-autosave', {indexingMode: 'eager', showCrossLinks: true,
    lastActivePath: 'Center.md', baseLinkStyle: {}, hierarchyLinkStyles: {Child: {strokeWidth: 3, showLabel: true}}});
  const {f, index, settings} = o, host = f.app.metadataCache;
  const release = [];
  let unblock;
  try {
    const center = f.add('Center.md', '', {Child: ['[[B]]', '[[C]]']});
    const peer = f.add('B.md', 'Child:: [[C]]');
    f.add('C.md', '');
    host.resolvedLinks = {'Center.md': {'B.md': 1, 'C.md': 1}, 'B.md': {'C.md': 1}};
    delete index.sourceAcquisition.enableInventory;
    index.plugin.startupDiagnostics.processed = () => {};
    ok(await index.rebuild() && await index.flushSourceRepository(), 'A real complete Eager graph is current');
    ok(index.isFullSnapshotHydrated(), 'Full canonical adjacency is available');
    release.push(index.acquireSemanticDemand(center.path));
    await settleDemand(index);
    /** Rebind every displayed endpoint on each observation, as a rerender of the stationary scene does. */
    const nodes = () => {
      const {center, children} = index.getNeighborhood('Center.md');
      return [{page: center}, ...children.map(/** Actual peer identities, not independent path lookups. */ row => ({page: row.page}))];
    };
    release.push(index.acquirePresentationDemand(nodes().map(/** Demand facets only. */ node => node.page), [center.path]));
    /** Capture orientation, role and styling, including a transiently missing connection. */
    const projection = () => {
      const edges = [];
      sourceModules.appendVisibleCrossLinks(nodes(), edges, index, settings, center.path);
      return edges.map(/** Stable keys matter even when the undirected pair still exists. */ edge =>
        [edge.id, edge.relationType, edge.typeDefinition, edge.direction, edge.style.strokeWidth]);
    };
    const before = projection();
    equal(before.map(/** Independent expectation for the body-defined relation. */ edge => edge[0]),
      ['cross:B.md:C.md:child'], 'Both displayed peers are linked');
    let phase = 'ready';
    const losses = [];
    /** Sample both kinds of invalidation even if an intermediate graph is immediately replaced. */
    const observe = () => {
      if (phase === 'remove') return;
      const value = projection();
      if (JSON.stringify(value) !== JSON.stringify(before) && losses.length < 10) losses.push({phase, value});
    };
    release.push(index.subscribe(observe), index.subscribePresentation(observe));
    const parse = index.metadataParser.parse.bind(index.metadataParser);
    /** A delayed metadata event can arrive after acquisition has cleared the dirty-body flag.
     * Exercise both orders without sleeping or manufacturing source revisions or graph scopes. */
    const edit = async (owner, remove = false) => {
      let arrive;
      const entered = new Promise(/** Signal actual parser admission. */ done => arrive = done);
      const hold = new Promise(/** Keep the candidate private across native notifications. */ done => unblock = done);
      index.metadataParser.parse = /** Hold only replacement parsing, never fake its output. */ async (...args) => {
        arrive();
        await hold;
        return parse(...args);
      };
      const previous = index.plugin.getIndexSourceRevision();
      f.texts.set(owner.path, remove ? 'Declaration removed.' : f.texts.get(owner.path) + '\nOnly prose.');
      owner.stat.mtime++;
      owner.stat.size = f.texts.get(owner.path).length;
      phase = remove ? 'remove' : owner.path + ' modify';
      f.app.vault.trigger('modify', owner);
      index.observeSnapshotMarkdownEdit(owner);
      observe();
      if (remove) {
        host.resolvedLinks[owner.path] = {};
        unblock();
      } else if (delayedMetadata) {
        const acquired = index.flushSourceRepository();
        await entered;
        observe();
        unblock();
        ok(await acquired, 'The saved body reached storage before the metadata event');
        observe();
      }
      if (!remove) phase = owner.path + ' changed';
      host.trigger('changed', owner);
      o.bump();
      void index.refreshVisiblePresentation(owner.path);
      index.refreshVisibleHostMetadataPreviews(owner.path, previous);
      if (delayedMetadata) await Promise.all([...index.hostPreviewTasks.values()]
        .map(/** Observe a real preview publication before the following resolver event. */ task => task.task));
      observe();
      if (!remove) phase = owner.path + ' resolve';
      host.trigger('resolve', owner);
      index.refreshVisibleHostMetadataPreviews(owner.path);
      host.trigger('resolved');
      observe();
      if (!remove) ok(!index.isSemanticWriteReady(center.path, peer.path), 'Continuity cannot renew relationship write proof');
      const refresh = index.refreshVisibleMarkdownPath(owner.path);
      if (!remove && !delayedMetadata) {
        await entered;
        observe();
        unblock();
      }
      if (!remove) phase = owner.path + ' publishing';
      await refresh;
      observe();
      ok(await index.flushSourceRepository(), 'Real source work settles');
      index.acknowledgeHostPresentation();
      await settleDemand(index);
      observe();
    };
    await edit(center);
    await edit(peer);
    await edit(peer, true);
    equal(nodes().length, 3, 'A cut leaves both displayed endpoints in place');
    equal(projection(), [], 'A genuine removal retires the displayed connection');
    equal(losses, [], 'Prose saves preserve the exact visible cross-link throughout');
    return true;
  } finally {
    unblock?.();
    for (const stop of release.reverse()) stop();
    o.close();
  }
}

for (const delayed of [false, true]) test('hydrated Eager Classic cross-links stay visible during center and peer autosaves (delayed metadata=' + delayed + ')',
  /** Run with production IndexedDB and a synthetic native metadata stream. */ () => scenario(`(${eagerCrossLinkAutosave})(${delayed})`));

for (const mode of ['on-demand','eager']) test('native rename synchronously remaps separately published center incidence before source repair ('+mode+')', async()=>scenario(`(async()=>{
  const mode=${JSON.stringify(mode)};const o=await onDemandFixture('v2-rename-read-scope-'+mode,{renderAlias:false,indexingMode:mode});const {f,index}=o;let release;
  try{
    f.add('A.md','[[B]]',{Child:'[[B]]'});const file=f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':2}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');
    if(mode==='eager'){delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};index.sourceAcquisition.enableInventory();await index.sourceAcquisition.reconcile();await index.sourceAcquisition.flush();ok(index.sourceAcquisition.hasSemanticDependencies(),'Actual source authority');}
    release=index.acquireSemanticDemand('A.md');await settleDemand(index);if(mode==='eager')await index.ensureSemanticScope('A.md');
    const before=index.getNeighborhood('A.md').children.find(n=>n.page.file===file)?.page;ok(before,'Native source has a separately published materialized neighbor');
    const retainedBefore=[...index.semanticScopes.values()].map(scope=>scope.pagesByPath.get('B.md')).find(Boolean);
    const observations=[];const unsubscribe=index.subscribePresentation(()=>observations.push(index.getNeighborhood('A.md').children.filter(n=>n.page.file===file).map(n=>n.page.path)));
    f.files.delete('B.md');file.path='Renamed.md';file.name='Renamed.md';file.basename='Renamed';f.files.set(file.path,file);
    index.invalidateHostStructure();f.app.vault.trigger('rename',file,'B.md');
    ok(index.renameFile('B.md',file),'Known rename handled');
    unsubscribe();ok(observations.every(paths=>paths.every(path=>path===file.path)),'No presentation subscriber observes a partially remapped native identity');
    const after=index.getNeighborhood('A.md').children.filter(n=>n.page.file===file);
    equal(after.length,1,'Exactly one materialized occurrence survives at the rename boundary');
    equal(after[0].page.path,file.path,'Published neighbor coordinates follow the same native file immediately');
    equal(index.titleFor(after[0].page),'Renamed','Filename title changes before metadata/acquisition repair');
    ok(!index.get('B.md')?.file,'Old path cannot still materialize the renamed native file');
    ok(index.get(file.path)?.file===file,'New lookup owns the canonical file');
    ok(!index.isSemanticWriteReady('A.md',file.path),'Remapping a retained view cannot certify fresh source authority');
    if(mode==='on-demand')ok(after[0].page===before,'Retained page identity survives the synchronous move');
    else ok([...index.semanticScopes.values()].some(scope=>scope.pagesByPath.get(file.path)===retainedBefore),'Canonical retained semantic page identity survives presentation composition');
    const movedText=f.texts.get('B.md'),movedMetadata=f.metadata.get('B.md');f.texts.delete('B.md');f.metadata.delete('B.md');f.texts.set(file.path,movedText);f.metadata.set(file.path,movedMetadata);
    f.app.metadataCache.resolvedLinks={'A.md':{},[file.path]:{}};f.app.metadataCache.unresolvedLinks={'A.md':{'B':2}};
    f.app.metadataCache.trigger('changed',f.files.get('A.md'));f.app.metadataCache.trigger('changed',file);
    if(mode==='eager'){await index.sourceAcquisition.flush();await index.ensureSemanticScope('A.md');}else{await index.refreshVisibleMarkdownPath('A.md');await settleDemand(index);}
    const ghost=index.getNeighborhood('A.md').children.find(n=>n.page.path==='B');ok(ghost&&!ghost.page.file,'Unupdated raw links retain an actual old-name ghost');
    ok(index.get(file.path)?.file===file,'Renamed physical file remains distinct from supported ghost');
    return true;
  }finally{release?.();o.close();}
})()`));

test('retained native rename preserves aliases, merges a destination ghost and follows repeated moves without stealing duplicate basenames', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-rename-alias-collision',{renderAlias:true,nameFields:'aliases,title'});const {f,index}=o;let release;
  try{
    f.add('A.md','[[B]] [[Renamed]]',{Child:['[[B]]','[[Renamed]]']});const file=f.add('B.md','',{aliases:['Stable alias'],title:'Stable title'});const other=f.add('Other/B.md','');
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};f.app.metadataCache.unresolvedLinks={'A.md':{Renamed:1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    ok(index.getNeighborhood('A.md').children.some(n=>!n.page.file),'Destination starts as a supported ghost');
    for(const path of ['Renamed.md','Moved/Renamed.md','Moved/renamed.md','Final.md']){
      const old=file.path;f.files.delete(old);file.path=path;file.name=path.split('/').pop();file.basename=file.name.slice(0,-3);f.files.set(path,file);
      index.invalidateHostStructure();index.renameFile(old,file);
      const actual=index.getNeighborhood('A.md').children.filter(n=>n.page.file===file);
      equal(actual.length,1,'One retained materialized endpoint after '+path);equal(actual[0].page.path,path,'Native coordinates after '+path);
      equal(index.titleFor(actual[0].page),'Stable alias','Configured alias survives physical rename');
      if(old.toLowerCase()!==path.toLowerCase())ok(!index.get(old)?.file,'Retired path has no moved native identity: '+old+' -> '+path);
      else equal(index.get(old)?.path,path,'Case-insensitive lookup returns the current physical spelling');
      ok(index.get(other.path)?.file===other,'Same basename in another folder keeps its independent native identity');
      ok(!index.isSemanticWriteReady('A.md',path),'Read-only rename cannot grant selected-pair write authority');
    }
    const replacement=f.add('B.md','');index.insertCreatedFile(replacement);
    index.renameFile('B.md',file);
    ok(index.get('B.md')?.file===replacement,'A late duplicate rename cannot steal a replacement at the original path');
    ok(index.get(file.path)?.file===file,'Late work keeps the renamed native identity separate');
    return true;
  }finally{release?.();o.close();}
})()`));

test('parent-only rename remaps requested file incidence absent from the main graph before yielding', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-rename-requested-folder',{renderAlias:false});const {f,index}=o;let release;
  try{
    const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Old';folder.name='Old';folder.parent=root;
    const file=f.add('Old/B.md','');file.parent=folder;folder.children=[file];root.children=[folder];f.add('A.md','[[Old/B]]',{Child:'[[Old/B]]'});
    const folders=new Map([['Old',folder]]);f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:folders.get(path)??null;
    f.app.metadataCache.resolvedLinks={'A.md':{'Old/B.md':2}};ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    ok(index.getNeighborhood('A.md').children.some(n=>n.page.file===file),'Requested file visible');
    f.files.delete(file.path);folders.delete('Old');folder.path='New';folder.name='New';folders.set('New',folder);file.path='New/B.md';f.files.set(file.path,file);
    index.invalidateHostStructure();const task=index.renameFolder('Old',folder);
    equal(index.getNeighborhood('A.md').children.filter(n=>n.page.file===file).map(n=>n.page.path),['New/B.md'],'Requested incidence follows parent-only event synchronously');
    await task;ok(!index.get('Old/B.md')?.file,'No retired physical occurrence survives');return true;
  }finally{release?.();o.close();}
})()`));

test('a retained moved-file scope follows current native folder membership synchronously', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-rename-retained-ancestry',{renderAlias:false,showFolderNodes:true});const {f,index}=o;let release;
  try{
    const root=f.app.vault.getRoot(),old=new ContributorFolder(),next=new ContributorFolder();
    old.path='Old';old.name='Old';old.parent=root;next.path='Next';next.name='Next';next.parent=root;root.children=[old,next];
    const folders=new Map([['Old',old],['Next',next]]);f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:folders.get(path)??null;
    const file=f.add('Old/B.md','');file.parent=old;old.children=[file];
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand(file.path);await settleDemand(index);
    ok(index.getNeighborhood(file.path).parents.some(n=>n.page.path==='folder:Old'),'Actual native old ancestry published');
    f.files.delete(file.path);file.path='Next/B.md';file.parent=next;old.children=[];next.children=[file];f.files.set(file.path,file);index.invalidateHostStructure();index.renameFile('Old/B.md',file);
    const parents=index.getNeighborhood(file.path).parents.map(n=>n.page.path);
    ok(parents.includes('folder:Next')&&!parents.includes('folder:Old'),'Read-only retained scope follows actual moved-file ancestry before source repair');return true;
  }finally{release?.();o.close();}
})()`));

test('rename retains an exact negative relationship cover while retiring its write certificate', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-rename-negative-pair',{renderAlias:false});const {f,index}=o;const releases=[];
  try{
    const a=f.add('A.md','',{Child:'[[B]]'}),b=f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');releases.push(index.acquireSemanticDemand('A.md'),index.acquireSemanticDemand('B.md'));await settleDemand(index);
    ok(await index.prepareRelationshipPair('A.md','B.md'),'Initial exact positive pair');
    f.metadata.set('A.md',{});f.texts.set('A.md','');a.stat.mtime++;f.app.metadataCache.resolvedLinks={'A.md':{}};
    f.app.vault.trigger('modify',a);f.app.metadataCache.trigger('changed',a);
    ok(await index.prepareRelationshipPair('A.md','B.md'),'Actual cleared source publishes exact negative replacement');
    equal(index.getNeighborhood('A.md').children.filter(n=>n.page.file===b).length,0,'Negative cover hides retained old incidence');
    f.files.delete('B.md');b.path='New.md';b.name='New.md';b.basename='New';f.files.set(b.path,b);index.invalidateHostStructure();f.app.vault.trigger('rename',b,'B.md');index.renameFile('B.md',b);
    equal(index.getNeighborhood('A.md').children.filter(n=>n.page.file===b).length,0,'Rename cannot reveal an already removed retained edge');
    ok(!index.isSemanticWriteReady('A.md',b.path),'Old exact negative proof cannot authorize new-coordinate writes');
    ok(index.relationshipPairs.has(JSON.stringify(['A.md','New.md'])),'Coherent negative pair follows native coordinates');return true;
  }finally{for(const release of releases)release();o.close();}
})()`));

test('eager rename keeps newer requested alias facets over an older complete full graph without granting authority', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-rename-eager-newer-alias',{renderAlias:true,nameFields:'aliases,title',indexingMode:'eager'});const {f,index}=o;let release;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    f.add('A.md','',{Child:'[[B]]'});const b=f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    ok(await index.rebuild(),'Actual complete canonical graph');await index.sourceAcquisition.reconcile();await index.sourceAcquisition.flush();
    ok(index.sourceAcquisition.hasSemanticDependencies(),'Real source authority');
    const M=sourceModules;
    ok(await index.indexedDb.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(o.settings),discoveredFields:[]},
      [...index.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),[...index.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e)),()=>true),'Actual complete acceleration persisted');
    ok((await index.restorePersistedSnapshot(['A.md'])).restored,'Real warm acceleration restored');
    f.metadata.set('B.md',{frontmatter:{aliases:['Stable alias'],title:'Stable title'}});
    release=index.acquireSemanticDemand('A.md');
    while(index.semanticPreparationTasks.size)await Promise.all([...index.semanticPreparationTasks.values()].map(entry=>entry.task));
    await index.prepareSemanticScope('A.md',index.semanticPolicyRevision,index.semanticDemandRevision.get('A.md')??0);
    await index.sourceAcquisition.flush();
    while(index.semanticPreparationTasks.size)await Promise.all([...index.semanticPreparationTasks.values()].map(entry=>entry.task));
    await index.prepareSemanticScope('A.md',index.semanticPolicyRevision,index.semanticDemandRevision.get('A.md')??0);
    while(index.semanticPreparationTasks.size)await Promise.all([...index.semanticPreparationTasks.values()].map(entry=>entry.task));
    ok(index.semanticScopes.get('A.md')?.pagesByPath.get('B.md')?.aliases.includes('Stable alias'),'Actual newer scope published: '+JSON.stringify(index.getSemanticPreparationDiagnostics()));
    const before=index.getNeighborhood('A.md').children.find(n=>n.page.file===b)?.page;
    equal(index.titleFor(before),'Stable alias','Actual requested physical facets are newer than the full graph');
    equal(index.state.pages.get('B.md').aliases,[],'Older full state has not acquired those optional aliases');
    // Use the real startup retention boundary after acquisition closes its queued publications.
    index.retainCachedStartupPresentation(index.state);
    ok(index.cachedSnapshotPages.has(index.state.pages.get('B.md')),'Old full-page fallback remains actually cached');
    f.files.delete('B.md');b.path='New.md';b.name='New.md';b.basename='New';f.files.set(b.path,b);index.invalidateHostStructure();index.renameFile('B.md',b);
    const after=index.getNeighborhood('A.md').children.find(n=>n.page.file===b)?.page;
    equal(after.path,b.path,'Retained coordinates remapped');equal(index.titleFor(after),'Stable alias','Closing source proof cannot choose older full-graph facets');
    ok(!index.isSemanticWriteReady('A.md',b.path),'Retained presentation cannot certify renamed source identity');return true;
  }finally{release?.();o.close();}
})()`));

for (const variant of ['ordinary','missing-canonical','destination-collision','missing-canonical-with-destination','held-scope','local-foreground','host-preview']) test('explicit placeholder materialization remaps actual retained incidence ('+variant+')', async()=>scenario(`(async()=>{
  const variant=${JSON.stringify(variant)},local=variant==='local-foreground',o=await onDemandFixture('materialize-retained-'+variant,{indexingMode:local?'on-demand':'eager',renderAlias:false});const {f,index}=o;let release,unblock,late;
  try{
    f.add('A.md','',{Child:'[[Ghost]]'});f.app.metadataCache.unresolvedLinks={'A.md':{Ghost:1}};
    ok(await index.initializeOnDemandBaseline(),'Native baseline');
    if(!local){delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
      index.sourceAcquisition.enableInventory();await index.sourceAcquisition.reconcile();await index.sourceAcquisition.flush();}
    release=index.acquireSemanticDemand('A.md');
    await settleDemand(index);
    if(!local){
    while(index.semanticPreparationTasks.size)await Promise.all([...index.semanticPreparationTasks.values()].map(entry=>entry.task));
    await index.prepareSemanticScope('A.md',index.semanticPolicyRevision,index.semanticDemandRevision.get('A.md')??0);
    await index.sourceAcquisition.flush();
    while(index.semanticPreparationTasks.size)await Promise.all([...index.semanticPreparationTasks.values()].map(entry=>entry.task));
    await index.prepareSemanticScope('A.md',index.semanticPolicyRevision,index.semanticDemandRevision.get('A.md')??0);
    }
    const ghost=index.getNeighborhood('A.md').children.find(n=>n.page.path==='Ghost')?.page;ok(ghost&&!ghost.file,'Actual unresolved source incidence');
    ok(local?index.onDemandHostScopes.get('A.md')?.pages.has('Ghost'):index.semanticScopes.get('A.md')?.pagesByPath.has('Ghost'),'Separately published ghost exists');
    if(variant!=='host-preview')ok(await index.prepareRelationshipPair('A.md','Ghost'),'Real exact pair facade before materialization');
    if(variant==='missing-canonical'||variant==='missing-canonical-with-destination'){index.state=sourceModules.createGraphState();index.rebuildSearchIndex();}
    if(variant==='host-preview'){
      index.state=sourceModules.createGraphState();index.rebuildSearchIndex();index.semanticScopes.clear();
      await index.publishHostMetadataPreview('A.md');ok(index.hostPreviewScopes.get('A.md')?.pages.has('Ghost'),'Actual native-only incidence before source repair');
    }
    if(variant==='held-scope'){
      const aliases=index.prepareSelectedPhysicalAliases.bind(index);let arrive;
      const reached=new Promise(resolve=>arrive=resolve),gate=new Promise(resolve=>unblock=resolve);
      index.prepareSelectedPhysicalAliases=async(...args)=>{const result=await aliases(...args);arrive();await gate;return result;};
      late=index.prepareSemanticScope('A.md',index.semanticPolicyRevision,index.semanticDemandRevision.get('A.md')??0);await reached;
    }
    const file=f.add('Ghost.md','');
    if(variant==='destination-collision'||variant==='missing-canonical-with-destination')index.insertCreatedFile(file);
    index.invalidateHostStructure();
    const observations=[],observe=()=>observations.push(index.getNeighborhood('A.md').children.map(n=>({path:n.page.path,physical:n.page.file===file})));
    const unsubscribers=[index.subscribe(observe),index.subscribePresentation(observe)];
    const beforeReads=f.reads.length,beforeParses=o.parses.length,publication=index.publicationRevision;
    ok(index.materializeFile('Ghost',file),'Explicit materialization handled');for(const unsubscribe of unsubscribers)unsubscribe();
    const children=index.getNeighborhood('A.md').children;
    equal(children.filter(n=>n.page.file===file).map(n=>n.page.path),['Ghost.md'],'Exactly one materialized child immediately');
    ok(!children.some(n=>n.page.path==='Ghost'),'Old ghost removed before source repair');
    ok(observations.length>0&&observations.every(items=>!items.some(n=>n.path==='Ghost')),'No subscriber observes old incidence after promotion');
    ok(index.pages.get(file.path)?.file===file,'Canonical file exists even if old incidence was only retained');
    ok(index.getNeighborhood(file.path).parents.some(n=>n.page.path==='A.md'),'Inverse incidence preserved');
    ok(!index.get('Ghost'),'Old exact-pair facade cannot resurrect the ghost');
    ok(!index.isSemanticWriteReady('A.md',file.path),'Promotion cannot certify durable source authority');
    equal(f.reads.length,beforeReads,'Promotion reads no Markdown');equal(o.parses.length,beforeParses,'Promotion parses no Markdown');
    ok(index.publicationRevision>publication,'Captured asynchronous graph publications superseded');
    if(late){
      const retained=index.semanticScopes.get('A.md');unblock();await late;
      ok(index.semanticScopes.get('A.md')===retained,'Late pre-promotion scope cannot replace remapped incidence');
      equal(index.getNeighborhood('A.md').children.filter(n=>n.page.file===file).map(n=>n.page.path),['Ghost.md'],'Late preparation cannot resurrect placeholder');
    }
    return true;
  }finally{unblock?.();await late;release?.();o.close();}
})()`));

test('same-coordinate placeholder promotion publishes once and preserves canonical identity',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('materialize-same-coordinate');const {f,index}=o;
  try{
    const ghost=index.insertVirtualPage('Exact.md');
    index.onDemandHostScopes.set('Exact.md',index.state);
    const file=f.add('Exact.md',''),observations=[];
    const unsubscribe=index.subscribe(()=>observations.push(index.get('Exact.md')?.file===file));
    ok(index.materializeFile('Exact.md',file),'Same-coordinate promotion');unsubscribe();
    ok(index.pages.get(file.path)===ghost,'Canonical page identity preserved');ok(index.get(file.path)?.file===file,'All retained readers promoted');
    ok(observations.length>0&&observations.every(Boolean),'Promotion notifies only coherent physical readers');
    equal(index.allPages().filter(p=>p.path===file.path).length,1,'One endpoint');
    const replacement=f.add(file.path,'');ok(!index.materializeFile(file.path,file),'Stale native identity rejected');
    ok(index.pages.get(file.path)?.file===file,'Rejected stale completion changes no canonical binding');
    ok(index.app.vault.getFileByPath(file.path)===replacement,'Replacement native identity preserved');
    const section=index.insertVirtualPage('Section');section.transient={kind:'section',sourcePath:'A.md',sectionId:'heading'};
    const unrelated=f.add('Section.md','');ok(!index.materializeFile(section.path,unrelated),'Transient section cannot be materialized as an unresolved note');
    ok(index.pages.get('Section')===section&&!section.file,'Rejected transient identity remains intact');return true;
  }finally{o.close();}
})()`));

test('stale placeholder materialization declines a different current native endpoint owned only by a host preview',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('materialize-newer-native-preview');const {f,index}=o;
  try{
    f.add('A.md','',{Child:'[[Old.md]]'});f.app.metadataCache.unresolvedLinks={'A.md':{'Old.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Actual native baseline');
    const selected=index.getNeighborhood('A.md').children.find(n=>!n.page.file)?.page;ok(selected,'Original selected placeholder');
    const oldPath=selected.path;index.state=sourceModules.createGraphState();index.rebuildSearchIndex();
    const existing=f.add(oldPath,'');f.app.metadataCache.resolvedLinks={'A.md':{[oldPath]:1}};f.app.metadataCache.unresolvedLinks={};
    index.updateHostFileAvailability(oldPath,existing);await index.publishHostMetadataPreview('A.md');
    const newer=index.get(oldPath);ok(newer?.file===existing,'Actual separately published native endpoint supersedes original placeholder');
    ok(!index.pages.has(oldPath),'Native read owner is absent from sparse canonical graph');
    const created=f.add('Created.md',''),scope=index.hostPreviewScopes.get('A.md'),revision=index.publicationRevision;
    o.settings.lastActivePath=oldPath;o.settings.navigationHistory=[oldPath];
    equal(index.materializeFile(oldPath,created),false,'Stale placeholder intent must decline another current native identity');
    ok(index.hostPreviewScopes.get('A.md')===scope&&index.get(oldPath)?.file===existing,'Rejected intent preserves newer readable incidence');
    ok(!index.pages.has(created.path),'Rejected intent does not publish the unrelated newly created endpoint');
    equal(index.publicationRevision,revision,'Rejected intent causes no graph publication');
    equal(o.settings.lastActivePath,oldPath,'Existing navigation identity preserved');equal(o.settings.navigationHistory,[oldPath],'History preserved');
    ok(f.app.vault.getFileByPath(created.path)===created,'Native created file remains available for normal reconciliation');return true;
  }finally{o.close();}
})()`));

for(const mode of ['full','progressive']) test('materialization cancels an older '+mode+' build before private graph publication',async()=>scenario(`(async()=>{
  const mode=${JSON.stringify(mode)},o=await onDemandFixture('materialize-'+mode+'-build',{indexingMode:'eager'});const {f,index}=o;let unblock;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    f.add('A.md','',{Child:'[[Ghost]]'});f.app.metadataCache.unresolvedLinks={'A.md':{Ghost:1}};
    const prepare=index.preparePresentationPublication.bind(index);let held=false,arrive;
    const reached=new Promise(resolve=>arrive=resolve),gate=new Promise(resolve=>unblock=resolve);
    index.preparePresentationPublication=async(...args)=>{const prepared=await prepare(...args);if(!held){held=true;arrive();await gate;}return prepared;};
    const build=mode==='full'?index.rebuild():index.rebuildProgressively(['A.md']);await reached;
    const ghost=index.insertVirtualPage('Ghost'),file=f.add('Ghost.md','');
    ok(index.materializeFile(ghost.path,file),'Promotion while a private full graph awaits publication');
    unblock();equal(await build,false,'Captured full build rejected by existing generation');
    ok(index.pages.get(file.path)?.file===file,'Rejected private graph cannot erase created endpoint');ok(!index.pages.has('Ghost'),'Rejected private graph cannot resurrect ghost');
    index.preparePresentationPublication=prepare;
    f.app.metadataCache.resolvedLinks={'A.md':{'Ghost.md':1}};f.app.metadataCache.unresolvedLinks={};
    ok(await index.rebuild(),'Normal catch-up build succeeds');
    equal(index.getNeighborhood('A.md').children.filter(n=>n.page.file===file).map(n=>n.page.path),['Ghost.md'],'Current source resolves exactly one physical endpoint');return true;
  }finally{unblock?.();o.close();}
})()`));

test('native case rename retains an actual host preview while the older canonical graph awaits source repair', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-rename-native-preview',{indexingMode:'eager',renderAlias:true,nameFields:'aliases,title'});const {f,index}=o;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    f.add('A.md','',{Child:'[[Gone]]'});const b=f.add('B.md','',{aliases:['Stable alias']});
    f.app.metadataCache.unresolvedLinks={'A.md':{Gone:1}};ok(await index.rebuild(),'Actual older canonical graph');
    f.metadata.set('A.md',{frontmatter:{Child:'[[B]]'},links:[]});
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};f.app.metadataCache.unresolvedLinks={};o.bump();
    await index.publishHostMetadataPreview('A.md');
    ok(index.hostPreviewScopes.has('A.md'),'Actual host preview is the newer readable owner');
    const before=index.getNeighborhood('A.md').children.find(n=>n.page.file===b)?.page;ok(before,'Current host preview exposes linked native identity');
    equal(index.titleFor(before),'Stable alias','Known host-preview alias');
    f.files.delete('B.md');b.path='b.md';b.name='b.md';b.basename='b';f.files.set(b.path,b);
    index.invalidateHostStructure();f.app.vault.trigger('rename',b,'B.md');index.renameFile('B.md',b);
    const nodes=index.getNeighborhood('A.md').children.filter(n=>n.page.file===b);
    equal(nodes.length,1,'Closing preview build requests cannot discard its coherent native incidence');
    equal(nodes[0].page.path,b.path,'Preview coordinates follow case-only rename');
    equal(index.titleFor(nodes[0].page),'Stable alias','Preview retains known facets');
    ok(!index.isSemanticWriteReady('A.md',b.path),'Provisional host read never grants source write authority');return true;
  }finally{o.close();}
})()`));

test('reactive catch-up of an existing file preserves its newer host preview without retiring links', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('existing-file-preview-continuity',{indexingMode:'eager',showFolderNodes:true});const {f,index}=o;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    const a=f.add('A.md','',{Child:'[[Gone]]'}),b=f.add('B.md','');
    f.app.metadataCache.unresolvedLinks={'A.md':{Gone:1}};ok(await index.rebuild(),'Older canonical graph');
    f.metadata.set(a.path,{frontmatter:{Child:'[[B]]'},links:[]});
    f.app.metadataCache.resolvedLinks={[a.path]:{[b.path]:1}};f.app.metadataCache.unresolvedLinks={};o.bump();
    await index.publishHostMetadataPreview(a.path);
    const preview=index.hostPreviewScopes.get(a.path);ok(preview,'Real newer host cover while source repair is pending');
    const read=()=>{const n=index.getNeighborhood(a.path);return [n.parents,n.children,n.leftFriends,n.rightFriends].map(rows=>rows.map(row=>row.page.path));};
    const before=read();ok(before[1].includes(b.path),'Current relationship is displayed');
    let paints=0;const off=index.subscribePresentation(()=>paints++);
    try{
      // rebuildIndex admits all dirty existing files here before trying a per-file patch.
      // An unavailable/paused writer can revisit this same unchanged endpoint repeatedly.
      for(let attempt=0;attempt<3;attempt++){
        index.insertCreatedFile(a);index.insertCreatedFile(b);
        equal(read(),before,'Existing endpoint admission cannot remove a displayed relationship');
        ok(index.hostPreviewScopes.get(a.path)===preview,'Retain the exact published cover');
      }
      equal(paints,0,'No presentation work for an already materialized native identity');
      ok(!index.isSemanticWriteReady(a.path,b.path),'Presentation continuity grants no write proof');
    }finally{off();}
    return true;
  }finally{o.close();}
})()`));

test('paused native metadata bursts retain one refresh per file instead of accumulating preview jobs', async()=>scenario(`(async()=>{
 const o=await onDemandFixture('paused-metadata-coalescing',{indexingMode:'eager',lastActivePath:'A.md'}),{f,index}=o;
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  const a=f.add('A.md','',{Child:'[[B]]'});f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
  ok(await index.rebuild(),'Canonical input');
  index.plugin.settings.backgroundIndexingEffort=0;let foreground=false;index.workScheduler.pacing.isForeground=()=>foreground;
  o.bump();const waiting=index.workScheduler.activityWaiters.size;
  for(let event=0;event<100;event++)index.refreshVisibleHostMetadataPreviews(a.path,0);
  await Promise.resolve();await Promise.resolve();
  equal(index.workScheduler.activityWaiters.size,waiting,'Repeated observations cannot accumulate paused preview jobs');
  foreground=true;const paths=index.refreshHostActivity();equal(paths,[a.path],'Focus resumes this file exactly once');
  equal(index.refreshHostActivity(),[],'Repeated focus notifications do not replay the same metadata');
  return true;
 }finally{o.close();}
})()`));

test('durable and compatibility style saves retain real on-demand authority with zero source acquisition', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-style-commit',{noteTypeStyles:{},tagNodeStyles:{},tagStyleList:[],hierarchyLinkStyles:{}});
  const {f,index}=o;let release;const restores=[];
  try{
    f.add('A.md','',{Parent:'[[B]]',Style:'#work'});f.metadata.get('A.md').hostTags=['#work'];f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    ok(await index.prepareRelationshipPair('A.md','B.md'),'Real selected pair prepared');await index.sourceAcquisition.repository.flush();
    ok(index.isSemanticWriteReady('A.md','B.md'),'Initial selected pair is authoritative before styles');
    const host=typographyHost(o),work={reads:0,parses:0,acquisitions:0,semanticRefreshes:0,publications:0};
    const observe=(owner,name,counter)=>{const original=owner[name];owner[name]=function(...args){work[counter]++;return original.apply(this,args);};restores.push(()=>owner[name]=original);};
    observe(f.app.vault,'read','reads');observe(f.app.vault,'cachedRead','reads');observe(index.sourceAcquisition,'parse','parses');observe(index.sourceAcquisition,'acquire','acquisitions');observe(index,'refreshSemanticSettings','semanticRefreshes');
    restores.push(index.subscribe(()=>work.publications++));
    const publication=index.publicationRevision,policy=index.semanticPolicyRevision,token=index.onDemandIndexed.get('A.md');let presentations=0;restores.push(index.subscribePresentation(()=>presentations++));
    await index.withForegroundPriority(async()=>{
      let timer;try{await Promise.race([(async()=>{
        equal(await host.updateStyleSettings(draft=>{draft.tagNodeStyles["#Project"]={icon:'box'};}),{refreshPending:false},'Actual durable style commit');
        await host.updateStyleSettings(draft=>{draft.tagNodeStyles['#work']={icon:'info'};draft.tagStyleList.push('#work');});
        host.settings.hierarchyLinkStyles.parent={strokeWidth:3};await host.saveSettings(false);
      })(),new Promise((_,reject)=>timer=setTimeout(()=>reject(new Error('Style save awaited unrelated semantic work')),3000))]);}finally{clearTimeout(timer);}
    });
    // Measure genuine optional drain outside the foreground lease, not only durable UI completion.
    await host.savedSettingsRefresh?.flight;
    equal(work,{reads:0,parses:0,acquisitions:0,semanticRefreshes:0,publications:0},'Styles never acquire sources or rebuild semantics');
    equal(index.publicationRevision,publication,'Canonical publication retained');equal(index.semanticPolicyRevision,policy,'Semantic policy retained');
    ok(index.onDemandIndexed.get('A.md')===token,'Demanded scope token retained');ok(index.isSemanticWriteReady('A.md','B.md'),'Exact selected pair remains authoritative');
    ok(presentations>=3,'Actual committed style changes notify presentation consumers');
    equal(JSON.parse(localStorage.getItem('typography-settings')).tagStyleList,['#work'],'Real persistence includes matching order');
    equal(index.get('A.md').primaryStyleTag,'#work','Tag-order commit applies actual cached facets');
    return true;
  }finally{restores.reverse().forEach(restore=>restore());release?.();o.close();}
})()`));

test('actual color saves emit paint only and retain source, search and presentation authority', async()=>scenario(`(async()=>{
 const o=await onDemandFixture('v2-demand-color-commit',{noteTypeStyles:{},tagNodeStyles:{},tagStyleList:[],hierarchyLinkStyles:{},colorPreferences:sourceModules.defaultColorPreferences()});const{f,index}=o;let release;const restores=[];
 try{f.add('A.md','',{Parent:'[[B]]'});f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);await index.sourceAcquisition.repository.flush();
 const host=typographyHost(o),work={reads:0,parses:0,acquisitions:0,semantics:0,search:0,visuals:0,publications:0},events=[];
 const observe=(owner,name,counter)=>{const original=owner[name];owner[name]=function(...args){work[counter]++;return original.apply(this,args)};restores.push(()=>owner[name]=original)};
 observe(f.app.vault,'read','reads');observe(f.app.vault,'cachedRead','reads');observe(index.sourceAcquisition,'parse','parses');observe(index.sourceAcquisition,'acquire','acquisitions');observe(index,'refreshSemanticSettings','semantics');observe(index,'prepareSearchIndex','search');observe(index,'invalidateNodeVisuals','visuals');restores.push(index.subscribe(()=>work.publications++));restores.push(index.subscribePresentation(event=>events.push(event)));
 const revision=index.presentationRevision,token=index.onDemandIndexed.get('A.md');
 await host.updateStyleSettings(draft=>{draft.baseNodeStyle={...draft.baseNodeStyle,textColor:{kind:'theme',variable:'--text-normal'}};});
 await host.updateStyleSettings(draft=>{draft.colorPreferences.palette.push({id:'a',name:'A',light:'#11223300',dark:'#aabbcc80'});draft.backgroundColor={kind:'palette',id:'a'};});
 host.settings.baseLinkStyle={...host.settings.baseLinkStyle,strokeColor:'#abcdef80'};await host.saveSettings(false);
 await host.savedSettingsRefresh?.flight; // Include all owned post-save work in the unchanged zero-work oracle.
 equal(work,{reads:0,parses:0,acquisitions:0,semantics:0,search:0,visuals:0,publications:0},'Color changes do not request work');equal(events.map(event=>event.kind),['paint','paint','paint'],'No ordinary scene notification');equal(index.presentationRevision,revision,'Presentation capability remains valid');ok(index.onDemandIndexed.get('A.md')===token,'Exact source token retained');return true;
 }finally{restores.reverse().forEach(restore=>restore());release?.();o.close()}
})()`));

test('actual typography saves and resets retain on-demand authority with zero source work; mixed overlapping saves still recanonicalize', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-typography',{typographyProfiles:{},baseFontSize:12.4,wrapNodeLabels:true});
  const {f,index}=o;let release,releaseStorage;const restores=[];
  try{
    f.add('A.md','',{Parent:'[[B]]'});f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    ok(await index.prepareRelationshipPair('A.md','B.md'),'Real selected pair prepared');await index.sourceAcquisition.repository.flush();
    ok(index.isSemanticWriteReady('A.md','B.md'),'Exact authority established without global inventory');
    const host=typographyHost(o),work={reads:0,parses:0,acquisitions:0,publications:0};
    const observe=(owner,name,counter)=>{const original=owner[name];owner[name]=function(...args){work[counter]++;return original.apply(this,args);};restores.push(()=>owner[name]=original);};
    observe(f.app.vault,'read','reads');observe(f.app.vault,'cachedRead','reads');observe(index.sourceAcquisition,'parse','parses');observe(index.sourceAcquisition,'acquire','acquisitions');
    restores.push(index.subscribe(()=>work.publications++));
    const publication=index.publicationRevision,policy=index.semanticPolicyRevision,token=index.onDemandIndexed.get('A.md'),parseCount=o.parses.length;
    let presentations=0;restores.push(index.subscribePresentation(()=>presentations++));
    await index.withForegroundPriority(async()=>{
      let timer;
      try{await Promise.race([(async()=>{
        await host.updateTypographyOverride('desktop',{baseFontSize:18,maxLabelLength:120,wrapNodeLabels:false});
        equal(JSON.parse(localStorage.getItem('typography-settings')).typographyProfiles.desktop.wrapNodeLabels,false,'Actual queued persistence retains false');
        await host.resetTypographyOverride('desktop','maxLabelLength');await host.resetTypographyOverride('desktop');
        equal(JSON.parse(localStorage.getItem('typography-settings')).typographyProfiles,{},'Actual queued reset persists inheritance');
        // Direct map replacement/import callers need the presentation notification too.
        host.settings.typographyProfiles={tablet:{maxWidth:500}};await host.saveSettings(false);
      })(),new Promise((_,reject)=>timer=setTimeout(()=>reject(new Error('Typography save awaited lower-priority semantic work')),3000))]);}
      finally{clearTimeout(timer);}
    });
    await host.savedSettingsRefresh?.flight; // Drain after the foreground lease so lower-priority work cannot deadlock the test.
    equal(work,{reads:0,parses:0,acquisitions:0,publications:0},'Device save/reset performs no Markdown/source or semantic publication work');
    equal(o.parses.length,parseCount,'The actual metadata parser is not invoked');
    equal(index.publicationRevision,publication,'Canonical publication retained');equal(index.semanticPolicyRevision,policy,'Semantic policy retained');
    ok(index.onDemandIndexed.get('A.md')===token,'Existing demanded scope token retained');ok(index.isSemanticWriteReady('A.md','B.md'),'Exact selected-pair authority retained');
    ok(presentations>=4,'Actual save/reset/direct writers notify mounted presentation consumers');
    restores.splice(0).reverse().forEach(restore=>restore());

    // An earlier typography save cannot swallow a simultaneous semantic edit while storage waits.
    let entered;const storing=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>releaseStorage=resolve),saveData=host.saveData;let first=true;
    host.saveData=async data=>{if(first){first=false;entered();await hold;}await saveData(data);};
    host.stageTypographyOverride('mobile',{maxLabelLength:60});const early=host.saveSettings(false);await storing;
    host.settings.hierarchy.parents=[];host.settings.hierarchy.leftFriends=['Parent'];host.stageTypographyOverride('mobile',{maxWidth:450});
    const mixed=host.saveSettings(false);equal(index.semanticPolicyRevision,policy+1,'Mixed semantic edit invalidates before queued persistence');
    releaseStorage();await Promise.all([early,mixed]);await host.savedSettingsRefresh?.flight;await settleDemand(index);
    ok(index.state.pages.get('A.md').neighbours.get('B.md').isLeftFriend,'Actual mixed save recanonicalizes the published relationship');
    ok(!index.isSemanticWriteReady('A.md','B.md'),'Old exact-pair authority is revoked by the semantic edit');
    // Existing pair projections remain visible until exact re-preparation. Require current real
    // pair authority before comparing the public composed neighborhood under the new policy.
    ok(await index.prepareRelationshipPair('A.md','B.md'),'Mixed save exact pair prepares under current policy');
    ok(index.isSemanticWriteReady('A.md','B.md'),'New pair has genuine current authority');
    equal(index.getNeighborhood('A.md').parents.length,0,'Previous role retired by actual mixed save');
    equal(index.getNeighborhood('A.md').leftFriends.map(x=>x.page.path),['B.md'],'Real requested graph recanonicalized for mixed save');
    equal(JSON.parse(localStorage.getItem('typography-settings')).typographyProfiles.mobile,{maxLabelLength:60,maxWidth:450},'Overlapping queue persists latest scalar state');
    equal(o.inventoryStarts,0,'No global inventory introduced');return true;
  }finally{releaseStorage?.();restores.reverse().forEach(restore=>restore());release?.();o.close();}
})()`));

/** The browser deadline reports a missing closure instead of accepting eventual global readiness. */
async function scenario(code) {
  const browser=await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize),true);
    assert.equal(await browser.evaluate(initialize),true);
    assert.equal(await browser.evaluate(code),true);
  } finally { await browser.cleanup(); }
}

for(const variant of ['stationary','released','reacquired','baseline-reset','policy-change','late-retirement','purged','destroyed']) test('build-blocked local demand wakes only its current lifetime ('+variant+')',async()=>scenario(`(async()=>{
 const variant=${JSON.stringify(variant)},o=await onDemandFixture('pr172-build-blocked-'+variant);const{f,index}=o;let release,otherRelease,unblock,releaseRetirement;
 const deadline=async(promise,label)=>{let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Deadline: '+label)),5000);})]);}finally{clearTimeout(timer);}};
 try{
  f.add('A.md','Child:: [[B]]');f.add('B.md','');f.add('Other.md','Parent:: [[U]]');f.add('U.md','unrelated held body');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
  ok(await index.initializeOnDemandBaseline(),'Real structural baseline');
  const parse=index.metadataParser.parse.bind(index.metadataParser);let arrived;
  const reached=new Promise(resolve=>arrived=resolve),gate=new Promise(resolve=>unblock=resolve);
  index.metadataParser.parse=async(text,...args)=>{if(text==='unrelated held body'){arrived();await gate;}return parse(text,...args);};
  const unrelated=index.patchMarkdownPaths(['U.md']);await deadline(reached,'actual unrelated patch parser');
  let retirementReached;
  if(variant==='late-retirement'){
   const ensure=index.ensureSemanticScope.bind(index);let arrived;retirementReached=new Promise(resolve=>arrived=resolve);const retired=new Promise(resolve=>releaseRetirement=resolve);
   index.ensureSemanticScope=async(...args)=>{await ensure(...args);arrived();await retired;};
  }
  release=index.acquireSemanticDemand('A.md');await deadline(retirementReached??settleDemand(index),'blocked demand settles without holding build');
  ok(!index.fieldCache.has('A.md'),'Blocked owner has not acquired center body');equal(f.reads,['U.md'],'No extra source work while unrelated owner is held');
  ok(index.hasPendingSemanticPreparation(),'A genuinely blocked live demand remains pending');
  if(variant==='released'){release();release=null;}
  if(variant==='reacquired'){release();otherRelease=index.acquireSemanticDemand('Other.md');otherRelease();otherRelease=null;release=index.acquireSemanticDemand('A.md');await deadline(settleDemand(index),'new demand lifetime defers');}
  if(variant==='baseline-reset')ok(await deadline(index.refreshOnDemandGraph([],true),'actual structural baseline reset'),'Fresh baseline owner settles');
  if(variant==='policy-change')index.invalidateSemanticPolicy();
  if(variant==='purged')ok(await deadline(index.purgePersistentIndexCache(),'actual purge'),'Cache owner closes');
  if(variant==='destroyed')index.destroy();
  unblock();const result=await deadline(unrelated,'unrelated patch finishes');
  if(variant==='late-retirement'){equal(index.onDemandBuildWaiters.size,1,'Completion preserves notification while older exact center task retires');releaseRetirement();}
  await deadline(settleDemand(index),'deferred center after dependency completion');
  equal(index.onDemandTasks.size,0,'No stranded center task');equal(index.onDemandBuildWaiters.size,0,'No stranded dependency notification');
  if(variant==='released'||variant==='purged'||variant==='destroyed')equal(f.reads,['U.md'],'Retired demand never acquires a body after dependency completion');
  else{
   const relation=index.semanticRelationSource(index.get('A.md')).page.neighbours.get('B.md');
   ok(relation?.isChild&&relation.childType===1,'Stationary live center gains actual explicit Child declaration without navigation');
   equal(f.reads.filter(path=>path==='A.md').length,1,'Center acquired once');equal(f.reads.filter(path=>path==='B.md').length,1,'Direct owner acquired once');
   equal(f.reads.filter(path=>path==='Other.md').length,0,'Superseded unrelated center is not acquired');
   equal(index.semanticPreparationDiagnostics.fullBuilds,0,'No full compilation manufactures recovery');
  }
  if(variant==='stationary')equal(result.outcome,'patched','Unrelated source committed normally');
  return true;
 }finally{unblock?.();releaseRetirement?.();otherRelease?.();release?.();o.close();}
})()`));

for(const variant of ['lookup','handover']) test('issue-161 published local native neighbor remains addressable before source acquisition ('+variant+')',async()=>scenario(`(async()=>{
 const variant=${JSON.stringify(variant)},o=await onDemandFixture('pr172-borrowed-native-'+variant);const{f,index}=o;let release,releaseChild,unblock,unsubscribePublication;
 const deadline=async(promise,label)=>{let timer;try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Deadline: '+label)),5000);})]);}finally{clearTimeout(timer);}};
 try{
  f.add('A.md','Child:: [[B]]');f.app.metadataCache.unresolvedLinks={'A.md':{B:1}};
  ok(await index.initializeOnDemandBaseline(),'Real native baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
  ok(index.getNeighborhood('A.md').children.some(n=>n.page.path==='B'&&!n.page.file),'Actual explicit ghost before native creation');
  const file=f.add('B.md','');o.bump();f.app.vault.trigger('create',file);f.app.metadataCache.unresolvedLinks={'A.md':{}};f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
  f.app.metadataCache.trigger('changed',file);f.app.metadataCache.trigger('resolve',file);f.app.metadataCache.trigger('resolved');
  const parse=index.metadataParser.parse.bind(index.metadataParser);let arrived;
  const reached=new Promise(resolve=>arrived=resolve),gate=new Promise(resolve=>unblock=resolve);
  index.metadataParser.parse=async(text,...args)=>{if(text===''){arrived();await gate;}return parse(text,...args);};
  let observed=false;
  unsubscribePublication=index.subscribePresentation(()=>{
   if(observed||index.onDemandHostScopes.get('A.md')?.pages.get('B.md')?.file!==file)return;
   observed=true;
   ok(!index.state.pages.has('B.md'),'Initial borrowed read does not manufacture canonical membership');
   ok(index.get('B.md')?.file===file&&index.getVaultSearchPage('B.md')?.file===file,'Exact lookup agrees synchronously with published native neighbor');
   const reads=f.reads.length;
   if(variant==='lookup'){
    const mtime=file.stat.mtime,size=file.stat.size;file.stat.mtime++;ok(!index.get('B.md'),'Unnotified revision change rejects borrowed endpoint');file.stat.mtime=mtime;
    file.stat.size++;ok(!index.get('B.md'),'Same-mtime size change rejects borrowed endpoint');file.stat.size=size;
    f.add('B.md','');ok(!index.get('B.md'),'Same-stat native replacement rejects borrowed identity');f.files.set(file.path,file);
    f.files.delete(file.path);ok(!index.get('B.md'),'Deleted native endpoint is never borrowed');f.files.set(file.path,file);
   }
   equal(f.reads.length,reads,'Synchronous endpoint safety checks acquire no source/body');
  });
  const refresh=index.refreshOnDemandGraph(['A.md']);
  // The baseline defect ends its task before acquisition. The fix reaches the real parser hold.
  await deadline(Promise.race([reached,refresh]),'new native endpoint publication');
  const displayed=index.getNeighborhood('A.md').children.find(n=>n.page.file===file)?.page;
  ok(displayed&&displayed.path==='B.md','Published parent scope renders exact current native child');
  ok(observed,'Actual publication was observed before ordinary canonical admission');
  ok(index.get('B.md')?.file===file,'Rendered native child resolves through exact lookup');
  ok(index.getVaultSearchPage('B.md')?.file===file,'Existing physical navigation lookup agrees');
  ok(!index.isSemanticWriteReady('A.md','B.md'),'Provisional endpoint cannot grant source write authority');
  if(variant==='handover'){
   let ready;const childScope=new Promise(resolve=>ready=resolve);
   const unsubscribe=index.subscribePresentation(()=>{if(index.onDemandHostScopes.has('B.md'))ready();});
   try{releaseChild=index.acquireSemanticDemand('B.md');await deadline(childScope,'child own-center preview');}finally{unsubscribe();}
   release();release=null;ok(index.get('B.md')?.file===file,'Own-center demand preserves native identity when parent scope retires');
  }
  unblock();await deadline(refresh,'normal patch refresh');await deadline(settleDemand(index),'final center handover');
  ok(index.get('B.md')?.file===file,'Settled native identity remains addressable');ok(index.fieldCache.has('B.md'),'Normal selected owner actually acquires the new body');return true;
 }finally{unblock?.();unsubscribePublication?.();releaseChild?.();release?.();o.close();}
})()`));

for(const variant of ['ghost','replaced-native']) test('current physical availability outranks a superseded exact-path canonical identity ('+variant+')',async()=>scenario(`(async()=>{
 const variant=${JSON.stringify(variant)},o=await onDemandFixture('pr172-physical-canonical-mask-'+variant);const{f,index}=o;
 try{
  f.add('A.md','Child:: [[Late.md]]');
  if(variant==='ghost')f.app.metadataCache.unresolvedLinks={'A.md':{'Late.md':1}};
  else{f.add('Late.md','');f.app.metadataCache.resolvedLinks={'A.md':{'Late.md':1}};}
  ok(await index.rebuild(),'Actual old canonical source graph');
  const old=index.state.pages.get('Late.md');ok(old,'Exact-path old canonical endpoint exists');
  if(variant==='ghost')ok(!old.file,'Real unresolved source keeps exact suffix coordinate');
  const file=f.add('Late.md','');o.bump();f.app.vault.trigger('create',file);index.updateHostFileAvailability(file.path,file);
  ok(index.getVaultSearchPage(file.path)?.file===file,'New exact native availability wins over prior canonical identity');
  ok(index.search('Late',10,'vault-files').some(page=>page.file===file),'Find cannot be masked by the old same-path record');
  ok(index.get(file.path)?.file===file,'Navigation lookup agrees on exact current native identity');
  ok(index.state.pages.get(file.path)===old,'Read availability never rewrites canonical provenance');
  ok(!index.isSemanticWriteReady('A.md',file.path),'Physical replacement cannot grant new source authority');
  return true;
 }finally{o.close();}
})()`));

for(const variant of ['ordinary','deleted','renamed','replaced']) test('new provisional filenames survive an older full publication ('+variant+')',async()=>scenario(`(async()=>{
 const variant=${JSON.stringify(variant)},o=await onDemandFixture('pr172-provisional-publication-'+variant);const{f,index}=o;let unblock;
 try{
  f.add('A.md','');ok(await index.initializeOnDemandBaseline(),'Initial native baseline');
  const prepare=index.preparePresentationPublication.bind(index);let arrived,held=false;
  const reached=new Promise(resolve=>arrived=resolve),gate=new Promise(resolve=>unblock=resolve);
  // The compiler's physical inventory is captured; presentation must still capture the newer host
  // observation normally. Holding after original preparation instead correctly rejects publication.
  index.preparePresentationPublication=async(...args)=>{if(!held){held=true;arrived();await gate;}return prepare(...args);};
  const build=index.rebuild();await reached;
  let file=f.add('Late.md','');o.bump();f.app.vault.trigger('create',file);index.updateHostFileAvailability(file.path,file);
  ok(index.search('Late',10,'vault-files').some(page=>page.file===file),'Native filename appears while old publication is held');
  if(variant==='deleted'){f.files.delete(file.path);o.bump();f.app.vault.trigger('delete',file);index.updateHostFileAvailability(file.path);}
  if(variant==='renamed'){const old=file.path;f.files.delete(old);file.path='Moved.md';file.name=file.path;file.basename='Moved';f.files.set(file.path,file);o.bump();f.app.vault.trigger('rename',file,old);index.updateHostFileAvailability(old,file);}
  if(variant==='replaced'){file=f.add(file.path,'');o.bump();f.app.vault.trigger('create',file);index.updateHostFileAvailability(file.path,file);}
  unblock();ok(await build,'Older graph still publishes its captured source revision');
  if(variant==='deleted')ok(!index.search('Late',10,'vault-files').length&&!index.getVaultSearchPage('Late.md'),'Deleted provisional identity is not resurrected');
  else{
   ok(!index.state.pages.has(file.path),'Earlier private graph does not acquire later canonical authority');
   ok(index.getVaultSearchPage(file.path)?.file===file,'Current native availability survives older graph publication');
   ok(index.search(file.basename,10,'vault-files').some(page=>page.file===file),'Filename stays discoverable until catch-up');
   ok(index.fullSemanticSourceRevision!==index.plugin.getIndexSourceRevision(),'Provisional visibility does not certify the newer source epoch');
   index.insertCreatedFile(file);
   equal((await index.patchMarkdownPaths([file.path])).outcome,'patched','Existing native admission and normal source-local catch-up own the endpoint');
   ok(index.state.pages.get(file.path)?.file===file,'Catch-up publishes actual canonical identity');
   ok(!index.physicalSearchUpdatedPaths.has(file.path)&&!index.physicalSearchEntries.has(file.path),'Covered native-event acceleration retires at ordinary source publication');
  }
  return true;
 }finally{unblock?.();o.close();}
})()`));

test('current native availability remains searchable over an older requested semantic scope',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('pr172-physical-requested-scope-mask',{indexingMode:'eager'});const{f,index}=o;let release;
 try{
  f.add('A.md','Child:: [[Late.md]]');f.app.metadataCache.unresolvedLinks={'A.md':{'Late.md':1}};
  ok(await index.initializeOnDemandBaseline(),'Real native structural baseline');
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  index.sourceAcquisition.enableInventory();ok(await index.sourceAcquisition.flush(),'Real durable source authority');
  release=index.acquireSemanticDemand('A.md');await index.ensureSemanticScope('A.md');
  const scope=index.semanticScopes.get('A.md'),ghost=scope?.pagesByPath.get('Late.md');
  ok(ghost&&!ghost.file,'Actual requested semantic publication owns an exact-path unresolved endpoint');
  const maintenance=index.sourceAcquisition.getMaintenanceRevision();
  const file=f.add('Late.md','');o.bump();f.app.vault.trigger('create',file);index.updateHostFileAvailability(file.path,file);
  ok(index.sourceAcquisition.getMaintenanceRevision()>maintenance,'Native create invalidates the prior requested source lifetime');
  ok(index.semanticScopes.get('A.md')===scope,'Coherent prior requested scope remains published while local repair is pending');
  ok(index.getVaultSearchPage(file.path)?.file===file,'Explicit physical lookup owns the new native identity');
  const hits=index.search('Late',10,'vault-files').filter(page=>page.path===file.path);
  equal(hits.length,1,'Actual Find catalog keeps one current file despite the retained semantic ghost');
  ok(hits[0].file===file,'Actual Find and explicit lookup select the same current native identity');
  ok(!index.isSemanticWriteReady('A.md',file.path),'Physical discovery does not certify fresh source authority');
  return true;
 }finally{release?.();o.close();}
})()`));

test('cold startup is body-free, local demand uses bounded canonical owners and revisit reuses durable data', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-cold');const {f,index}=o;let release;
  try{
    f.add('A.md','[Site](https://example.com/local)',{Parent:'[[B]]'});f.add('B.md','',{Child:'[[A]]'});f.add('Incoming.md','',{Friend:'[[A]]'});
    for(let n=0;n<100;n++)f.add('Unrelated'+n+'.md','Hidden:: [[B]]');
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'B.md':{'A.md':1},'Incoming.md':{'A.md':1}};
    await index.primePhysicalSearchCatalog();equal(o.parses.length,0,'Physical search performs no parses');
    const restore=await index.restorePersistedSnapshot(['A.md']);ok(!restore.restored,'No snapshot');
    ok(await index.initializeOnDemandBaseline(['A.md']),'Host baseline publishes');
    equal(f.reads.length,0,'Closed startup does not read body');equal(o.parses.length,0,'Closed startup does not parse body');
    ok(index.getNeighborhood('A.md'),'Body-free graph usable');ok(!index.sourceAcquisition.hasSemanticDependencies(),'No global authority');
    release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    equal([...new Set(f.reads)].sort(),['A.md','B.md','Incoming.md'],'Only direct owners are acquired');
    equal(index.getNeighborhood('A.md').parents.map(x=>x.page.path),['B.md'],'Canonical explicit parent');
    ok(index.getNeighborhood('A.md').leftFriends.some(x=>x.page.path==='Incoming.md'),'Incoming ontology preserved');
    ok(index.getNeighborhood('A.md').children.some(x=>x.page.url==='https://example.com/local'),'Demand URL relation canonical');
    const gates=index.gateStats(index.get('A.md'));equal(gates.top.visibleCount,1,'Local parent count');equal(gates.top.coverage,'local','Coverage separate');equal(gates.top.complete,false,'No false global certainty');
    equal(o.inventoryStarts,0,'No global inventory');ok(!index.hasPendingSemanticPreparation(),'Local task settles without global authority');
    const count=f.reads.length;release();release=index.acquireSemanticDemand('B.md');await settleDemand(index);release();release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    equal(f.reads.length,count,'A-B-A does not reread current owners');
    index.scheduleSnapshotPersist(0);await new Promise(resolve=>window.setTimeout(resolve,10));equal((await index.indexedDb.readSnapshotCatalog()).active,null,'Partial graph cannot become complete snapshot');
    const body=await index.indexedDb.getBody('A.md',1);ok(body?.urls.length,'Visited source body persisted');
    return true;
  }finally{release?.();o.close();}
})()`));

test('dense host totals are not truncated by the64owner or rendered item caps', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-dense',{maxItemCount:3});const{f,index}=o;let release;
  try{
    f.add('A.md','');const targets={};for(let n=0;n<100;n++){const path='Target'+String(n).padStart(3,'0')+'.md';f.add(path,'');targets[path]=1;}
    f.app.metadataCache.resolvedLinks={'A.md':targets};ok(await index.initializeOnDemandBaseline(),'Baseline');
    release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    equal(new Set(f.reads).size,64,'Body owner bound preserved');equal(index.getNeighborhood('A.md').children.length,3,'Rendered item bound');
    equal(index.gateStats(index.get('A.md')).bottom.visibleCount,100,'All native targets counted before caps');equal(o.inventoryStarts,0,'No inventory');return true;
  }finally{release?.();o.close();}
})()`));

test('URL scan publishes canonical incidence independently of global source authority', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-urls',{urlIndexingMode:'background'});const{f,index}=o;
  try{
    f.add('A.md','');f.add('Other.md','[First](https://example.com/background)\\nParent:: [[A]]');
    ok(await index.initializeOnDemandBaseline(),'Baseline');ok(await index.startBackgroundUrlIndex(),'Independent URL scan completes');
    const url=index.get('https://example.com/background');ok(url?.url,'URL vocabulary');ok(index.search('First',10).some(x=>x.path===url.path),'URL alias searchable');
    ok(index.getNeighborhood(url.path).parents.some(x=>x.page.path==='Other.md'),'URL scan supplies incoming notes');ok(!index.get('Other.md').neighbours.has('A.md'),'No unrelated ontology compiled');
    ok(!index.sourceAcquisition.hasSemanticDependencies(),'No global authority');equal(o.inventoryStarts,0,'No inventory');return true;
  }finally{o.close();}
})()`));

test('incoming frontmatter beyond64bodyowners keeps canonical local count totals', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-incoming',{maxItemCount:4});const{f,index}=o;let release;
  try{
    f.add('A.md','');const resolved={};for(let n=0;n<100;n++){const path='Incoming'+String(n).padStart(3,'0')+'.md';f.add(path,'',{Parent:'[[A]]'});resolved[path]={'A.md':1};}
    f.app.metadataCache.resolvedLinks=resolved;ok(await index.initializeOnDemandBaseline(),'Baseline');
    release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    const gates=index.gateStats(index.get('A.md'));equal(gates.top.visibleCount,0,'Incoming frontmatter overrides ordinary backlink direction');equal(gates.bottom.visibleCount,100,'All known frontmatter children count, including uncached body owners');
    equal(index.getNeighborhood('A.md').children.length,4,'Rendered item limit does not truncate count');equal(new Set(f.reads).size,64,'Still at most64bodyowners');return true;
  }finally{release?.();o.close();}
})()`));

for(const mode of ['on-demand','eager']) test('displayed neighbor counts use its direct host metadata without expanding body demand ('+mode+')', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-neighbor-'+${JSON.stringify(mode)},{indexingMode:${JSON.stringify(mode)}});const{f,index}=o;let release;
  try{
    f.add('A.md','');f.add('B.md','');const resolved={'A.md':{'B.md':1}};
    for(let n=0;n<100;n++){const path='Outer'+n+'.md';f.add(path,'',{Parent:'[[B]]'});resolved[path]={'B.md':1};}
    f.app.metadataCache.resolvedLinks=resolved;ok(await index.initializeOnDemandBaseline(),'Baseline');
    release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    index.gateStats(index.get('B.md'));while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    const gates=index.gateStats(index.get('B.md'));equal(gates.bottom.visibleCount,100,'Neighbor receives canonical incoming frontmatter count');equal(gates.top.visibleCount,1,'Only A is host-inferred parent');
    equal([...new Set(f.reads)].sort(),['A.md','B.md'],'Host-only neighbor count work never expands Markdown body demand');return true;
  }finally{release?.();o.close();}
})()`));

/** Exercise first save while a real finite saved preview or navigable relation graph is still on screen. */
const startupSaves=['center','incoming','url-center','complete-peer','reverse-center','reverse-incoming','rename','policy','release'];
for (const stage of ['pages','evidence']) for (const variant of ['cross-center','cross-incoming',
  ...(stage==='pages'?startupSaves:['center','incoming','late-center','late-incoming','late-equal-center'])])
test('Eager saved preview autosave keeps the visible edges ('+stage+', '+variant+')',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('saved-autosave-${stage}-${variant}',{indexingMode:'eager',showInferredNodes:true,showURLNodes:true});
  const {f,index:seed}=o,variant=${JSON.stringify(variant)},incoming=variant.endsWith('incoming')||variant==='rename',M=sourceModules;
  const sameStat=variant==='late-equal-center',reverse=variant.startsWith('reverse-')||sameStat,late=variant.startsWith('late-');
  const heldMethod=${JSON.stringify(stage==='pages'?'iterateSnapshotPages':'iterateSnapshotEvidence')};
  let release,unlock,off,offPresentation,restore,index,allowRead,releaseVisible;
  const deadline=async(promise,label)=>{
    let timer;
    try{return await Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error(label)),4000);})]);}
    finally{clearTimeout(timer);}
  };
  try{
    const center=f.add('A.md','Parent:: [[B]]'),outer=f.add('C.md','Parent:: [[A]]');
    const url=variant==='url-center'?'https://peer.example/link':'';
    f.add('B.md','Parent:: [[Outside]]'+(url?'\\n'+url:''));f.add('Outside.md','');
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'C.md':{'A.md':1},'B.md':{'Outside.md':1}};
    const cross=variant.startsWith('cross-');
    if(cross){
      Object.assign(o.settings,{baseLinkStyle:{},hierarchyLinkStyles:{Parent:{strokeWidth:3,showLabel:true}}});
      const peer=f.files.get('B.md');
      f.texts.set(peer.path,f.texts.get(peer.path)+'\\n'+(incoming?'[[C]]':'Parent:: [[C]]'));
      peer.stat.size=f.texts.get(peer.path).length;
      f.app.metadataCache.resolvedLinks[peer.path]['C.md']=1;
    }
    if(variant==='complete-peer'){
      f.add('X.md','Parent:: [[B]]');f.app.metadataCache.resolvedLinks['X.md']={'B.md':1};
    }
    delete seed.sourceAcquisition.enableInventory;seed.plugin.startupDiagnostics.processed=()=>{};
    ok(await seed.rebuild(),'Initial full graph');await seed.sourceAcquisition.flush();seed.cancelPendingPersistence();
    ok(await seed.persistIndexedDbSnapshot(seed.snapshotPersistGeneration),'Real active generation persisted');seed.destroy();
    index=new M.GraphIndex(seed.plugin,f.app);index.scheduleOrphanCleanup=()=>{};
    let enter;
    const start=new Promise(resolve=>enter=resolve),gate=new Promise(resolve=>unlock=resolve);
    const reader=index.indexedDb[heldMethod].bind(index.indexedDb);
    index.indexedDb[heldMethod]=async(...args)=>{enter();await gate;return reader(...args);};
    if(!late)release=index.acquireSemanticDemand(center.path);
    restore=index.restorePersistedSnapshot(late?[]:[center.path],{deferEagerVocabulary:true,deferEagerUrlRestore:true});
    await deadline(start,'Missing hydration stage');
    if(url){
      await index.refreshUrlOwner('B.md',false);
      ok(index.publishedUrlState.pages.get('B.md')?.neighbours.has(url),'The URL owner is published before reading clipped peer gates');
    }
    if(late)release=index.acquireSemanticDemand(center.path);
    if(late||cross){
      releaseVisible=index.acquirePresentationDemand(['A.md','B.md','C.md'].map(path=>index.get(path)),[center.path]);
      if(late)await index.ensureSemanticScope(center.path);
    }
    await settleDemand(index);
    const owner=incoming?outer:center;
    const scene=()=>{
      const current=index.getNeighborhood(center.path);
      return [current.parents.map(row=>row.page.path),current.children.map(row=>row.page.path)];
    };
    const before=[['B.md'],['C.md']];
    equal(scene(),before,'Both original body declarations are visible before the first save');
    const reads=f.reads.length;
    if(heldMethod==='iterateSnapshotPages'){
      const peer=index.get('B.md'),{top,bottom}=index.gateStats(peer);
      ok(top.complete===false&&bottom.complete===false&&top.coverage!=='cached'&&bottom.coverage!=='cached',
        'The clipped first-hop page has no total or cached-count certificate');
      equal(index.captureSemanticGateRead().read(peer,new Set([center.path]))?.get(center.path),['bottom'],
        'Visible gate membership follows the same explicit inverse role as the first-hop count');
    }
    if(variant==='complete-peer'){
      // Let the second center finish its optional parent closure before the first can replace its clipped preview.
      const ensure=index.ensureSemanticScope.bind(index);
      index.ensureSemanticScope=(path,...args)=>path===center.path?Promise.resolve():ensure(path,...args);
      index.sourceAcquisition.enableInventory();await index.sourceAcquisition.reconcile();await index.sourceAcquisition.flush();
      await index.publishHostMetadataPreview('X.md');
      releaseVisible=index.acquireSemanticDemand('X.md');await index.ensureSemanticScope('X.md');
      const scope=index.semanticScopes.get('X.md');
      ok(scope,'The second center has a current direct scope');
      index.plugin.settings.renderSiblings=true;
      await index.prepareSemanticScope('X.md',scope.policyRevision,scope.demandRevision,
        [index.semanticSourceRef(scope.pagesByPath.get('B.md')).id],scope);
      const peer=index.get('B.md');
      ok(index.preparedPageInfo.get(peer)?.completeRelations&&peer.neighbours.has('Outside.md'),
        'X publishes the complete parent B before A acquires the outside relation');
      equal(index.gateStats(peer).top.visibleCount,1,'A clipped first hop cannot shadow the selected complete parent');
      equal(index.captureSemanticGateRead().read(peer,new Set(['Outside.md']))?.get('Outside.md'),['top'],
        'Selected complete incidence also owns visible membership');
      return true;
    }
    let phase='first save';
    const losses=[],gates=[];
    const observe=()=>{
      const graph=scene();if(JSON.stringify(graph)!==JSON.stringify(before)&&losses.length<10)
        losses.push({phase,graph,baseline:index.hasLocalBaseline(),local:index.onDemandHostScopes.has(center.path),cached:index.onDemandCachedScopes.has(center.path)});
      if(cross){
        const {parents,children}=index.getNeighborhood(center.path),edges=[];
        M.appendVisibleCrossLinks([...parents,...children],edges,index,o.settings,center.path);
        const expected=incoming?'cross:B.md:C.md:child':'cross:B.md:C.md:parent';
        if((edges.length!==1||edges[0].id!==expected)&&losses.length<10)losses.push({phase,edges:edges.map(edge=>edge.id)});
      }
      const {top,bottom}=index.gateStats(index.get('B.md'));
      const pair=[top.visibleCount,bottom.visibleCount];
      if(JSON.stringify(gates.at(-1))!==JSON.stringify(pair))gates.push(pair);
    };
    observe();
    off=index.subscribe(observe);offPresentation=index.subscribePresentation(observe);
    const parse=index.metadataParser.parse.bind(index.metadataParser);
    for(let n=0;n<3;n++){
      const remove=n===2;
      const prior=index.plugin.getIndexSourceRevision();
      const waiting=new Promise(resolve=>allowRead=resolve);
      let arrive;
      const entered=new Promise(resolve=>arrive=resolve);
      index.metadataParser.parse=async(...args)=>{arrive();await waiting;return parse(...args);};
      phase='save '+n;
      f.texts.set(owner.path,reverse?f.texts.get(owner.path).replace('Parent::',sameStat?'Child:: ':'Child::')
        :remove?'Declaration removed':f.texts.get(owner.path)+'\\nParagraph '+n);
      if(remove)f.app.metadataCache.resolvedLinks[owner.path]={};
      if(!sameStat){owner.stat.mtime++;owner.stat.size=f.texts.get(owner.path).length;}
      f.app.vault.trigger('modify',owner);index.observeSnapshotMarkdownEdit(owner);observe();
      f.app.metadataCache.trigger('changed',owner);
      o.bump();void index.refreshVisiblePresentation(owner.path);index.refreshVisibleHostMetadataPreviews(owner.path,prior);observe();
      f.app.metadataCache.trigger('resolve',owner);index.refreshVisibleHostMetadataPreviews(owner.path);observe();
      const refresh=index.refreshVisibleMarkdownPath(owner.path);
      await deadline(entered,'Missing parser admission for '+phase);observe();
      ok(!index.isSemanticWriteReady(center.path,incoming?outer.path:'B.md'),'Display alone never renews authority');
      if(['rename','policy','release'].includes(variant)){
        ok(index.pendingSavedCenters.has(center.path),'A finite saved predecessor is actively bridging this edit');
        off();offPresentation();
        if(variant==='release')release();
        if(variant==='policy'){o.settings.hierarchy.parents=[];index.invalidateSemanticPolicy();}
        if(variant==='rename'){
          const old=owner.path;f.files.delete(old);owner.path='Renamed.md';owner.name=owner.path;owner.basename='Renamed';f.files.set(owner.path,owner);
          f.metadata.set(owner.path,f.metadata.get(old));f.metadata.delete(old);f.texts.set(owner.path,f.texts.get(old));f.texts.delete(old);
          index.invalidateHostStructure();f.app.vault.trigger('rename',owner,old);index.renameFile(old,owner);
          ok(!index.getNeighborhood(center.path)?.children.some(row=>row.page.file===owner&&row.page.path===old),'Old file identity cannot be displayed at its former path');
        }
        equal(index.pendingSavedCenters.size,0,'Retire finite read immediately on '+variant);
        allowRead();await refresh;await settleDemand(index);
        equal(index.pendingSavedCenters.size,0,'Late completion does not reinstall the obsolete read');
        return true;
      }
      if(remove||reverse){off();offPresentation();}
      phase='assessment '+n;
      allowRead();await refresh;await settleDemand(index);
      equal(index.pendingSavedCenters.size,0,'The private handover ended');
      if(reverse){
        equal(scene().map(rows=>rows.sort()),incoming?[['B.md','C.md'],[]]:[[],['B.md','C.md']],'A first save changing ontology replaces the saved role');
        break;
      }
      if(!remove)observe();
      else equal(scene(),incoming?[['B.md'],[]]:[[],['C.md']],'A genuine body removal publishes while the snapshot is still held');
    }
    ok(index.hasPendingSnapshotHydration()&&!index.isFullSnapshotHydrated(),'Saved generation still held');
    equal(losses,[],'Every observed frame kept the two explicit body edges');
    ok(!f.reads.slice(reads).includes('Outside.md'),'Neighbor counts never expand demand to a second-hop body');
    const children=url||cross&&incoming?2:1,parents=cross&&!incoming?1:0;
    if(!reverse)equal(gates,heldMethod==='iterateSnapshotPages'?[[parents,children],[parents+1,children]]:[[parents+1,children]],'The first-hop lower bound can fill in without misclassifying the outer body declaration');
    return true;
  }finally{off?.();offPresentation?.();allowRead?.();releaseVisible?.();release?.();index?.destroy();unlock?.();await restore;o.close();}
})()`));

/** A stale Eager restore can publish the saved full adjacency while local host counts are active.
 * B's other child is an incoming inline declaration outside A's acquisition radius. */
for(const variant of ['without typing','through repeated autosaves','with an inferred link','across a real cut'])
test('stale Eager parent gates keep hydrated incoming roles '+variant,async()=>scenario(`(async()=>{
  const typing=${variant==='through repeated autosaves'},inferred=${variant==='with an inferred link'},cut=${variant==='across a real cut'};
  const o=await onDemandFixture('stale-parent-gates-${variant}',{indexingMode:'eager',showInferredNodes:true});
  const {f,index:seed}=o;
  let index,release,unlock,restore,off,offPresentation,resumeAudit;
  try{
    const center=f.add('A.md','Parent:: [[B]]'),outer=f.add('Other.md',inferred?'[[B]]':'Parent:: [[B]]');
    f.add('B.md','Parent:: [[Outside]]');f.add('Outside.md','');f.add('C.md','Parent:: [[A]]');
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'B.md':{'Outside.md':1},'C.md':{'A.md':1},'Other.md':{'B.md':1}};
    delete seed.sourceAcquisition.enableInventory;seed.plugin.startupDiagnostics.processed=()=>{};
    ok(await seed.rebuild(),'Full graph');await seed.sourceAcquisition.flush();seed.cancelPendingPersistence();
    ok(await seed.persistIndexedDbSnapshot(seed.snapshotPersistGeneration),'Real active generation persisted');seed.destroy();
    f.add('Unrelated.md','');
    index=new sourceModules.GraphIndex(seed.plugin,f.app);index.scheduleOrphanCleanup=()=>{};
    const hold=new Promise(resolve=>resumeAudit=resolve),audit=index.sourceAcquisition.reconcile.bind(index.sourceAcquisition);
    index.sourceAcquisition.reconcile=async(...args)=>{await hold;return audit(...args);};
    let enter;
    const start=new Promise(resolve=>enter=resolve),gate=new Promise(resolve=>unlock=resolve);
    const pages=index.indexedDb.iterateSnapshotPages.bind(index.indexedDb);
    index.indexedDb.iterateSnapshotPages=async(...args)=>{enter();await gate;return pages(...args);};
    release=index.acquireSemanticDemand(center.path);
    restore=index.restorePersistedSnapshot([center.path],{deferEagerVocabulary:true,deferEagerUrlRestore:true});
    await start;await settleDemand(index);
    ok(index.getIndexDiagnostics().some(row=>row.reason==='complete-snapshot-stale'),'Added note selects the stale path');
    const targets=new Set([center.path,outer.path,'Outside.md']),reads=f.reads.length;
    const read=()=>{
      const peer=index.get('B.md'),{top,bottom}=index.gateStats(peer);
      const sides=index.captureSemanticGateRead().read(peer,targets);
      return [top.countUnavailable?null:top.visibleCount,bottom.countUnavailable?null:bottom.visibleCount,
        ...[...targets].map(path=>sides?.get(path)?.join(',')??'')];
    };
    const exact=inferred?[2,1,'bottom','top','top']:[1,2,'bottom','bottom','top'];
    const frames=[];
    const observe=()=>{
      const frame=read();
      if(JSON.stringify(frame)!==JSON.stringify(frames.at(-1)))frames.push(frame);
    };
    const settle=async()=>{
      await settleDemand(index);observe();
      while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
      observe();
    };
    const edit=async(file,text,linked=true)=>{
      const previous=index.plugin.getIndexSourceRevision();
      f.texts.set(file.path,text);file.stat.mtime++;file.stat.size=text.length;
      f.app.metadataCache.resolvedLinks[file.path]=linked?{'B.md':1}:{};
      f.app.vault.trigger('modify',file);index.observeSnapshotMarkdownEdit(file);
      f.app.metadataCache.trigger('changed',file);o.bump();index.refreshVisibleHostMetadataPreviews(file.path,previous);
      f.app.metadataCache.trigger('resolve',file);index.refreshVisibleHostMetadataPreviews(file.path);
      if(file===center)await index.refreshVisibleMarkdownPath(file.path);
      else equal((await index.patchMarkdownPaths([file.path])).outcome,'patched','Publish a genuine change to the incoming owner');
      await settle();
    };
    off=index.subscribe(observe);offPresentation=index.subscribePresentation(observe);
    await settle();
    equal(read(),[1,1,'bottom','','top'],'Host-only direction for the outside owner stays unknown until its body role arrives');
    const early=index.gateStats(index.get('B.md'));
    ok(early.top.complete===false&&!early.top.coverage&&early.bottom.complete===false&&!early.bottom.coverage,
      'The first role counts are lower bounds');
    ok(!index.isSemanticWriteReady(center.path,'B.md'),'Provisional counts cannot certify edits');
    if(typing)await edit(center,'Parent:: [[B]]\\nFirst prose save');
    unlock();await restore;await index.waitForSnapshotHydration();await settle();
    ok(index.isFullSnapshotHydrated(),'The full saved relation list is visible');
    if(typing)for(let i=0;i<2;i++)await edit(center,'Parent:: [[B]]\\nParagraph '+i);
    ok(!f.reads.slice(reads).includes(outer.path),'Gate coverage never acquires the incoming owner body');
    equal(read(),exact,'Saved relations drive counts before source validation finishes');
    if(inferred){
      off();offPresentation();
      o.settings.showInferredNodes=false;
      equal(read(),[1,1,'bottom','','top'],'Visibility excludes the inferred contributor from counts and membership');
      o.settings.showInferredNodes=true;
      equal(read(),exact,'Showing inferred roles again restores the same incidence');
    }
    if(cut){
      off();offPresentation();
      await edit(center,'Cut link',false);
      equal(read(),[1,1,'','bottom','top'],'A real center removal retires its incoming contribution during the audit');
      await edit(center,'Parent:: [[B]]');
      equal(read(),exact,'Restored center declaration replaces the committed removal');
    }
    resumeAudit();await index.sourceAcquisition.flush();await settle();
    ok((await index.reconcileRestoredSnapshot()).reconciled,'Stale generation repaired');
    await settle();
    off();offPresentation();
    equal(read(),exact,'Full repair preserves the right membership and counts');
    if(!cut)equal(frames,[[1,1,'bottom','','top'],exact],'One lower-bound upgrade without any direction reversal');
    if(typing){
      await edit(outer,'Gone',false);
      equal(read(),[1,1,'bottom','','top'],'Removing the real incoming declaration updates both reads');
      await edit(outer,'Parent:: [[B]]');
      equal(read(),exact,'Restoring the incoming declaration restores the matching gate');
    }
    return true;
  }finally{off?.();offPresentation?.();unlock?.();resumeAudit?.();release?.();index?.destroy();await restore;o.close();}
})()`));

/** A stationary Eager center can be body-enriched before any ordinary source patch is admitted. */
for (const incoming of [false, true]) test('Eager partial graph keeps the stationary neighborhood through autosave (' + (incoming ? 'incoming' : 'center') + ')', async () => scenario(`(async()=>{
  const o=await onDemandFixture('partial-autosave-${incoming}',{indexingMode:'eager',showInferredNodes:false}),{f,index}=o;
  const incoming=${incoming},M=sourceModules;
  let release,releaseBackground,background,releaseBody,off,offPresentation;
  try{
    const center=f.add('A.md','Parent:: [[B]]'),outer=f.add('C.md','Initial prose',{Parent:'[[A]]'});
    f.add('B.md','');f.add('Tail.md','Background work');
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'C.md':{'A.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Host-only structural baseline');
    const parse=index.metadataParser.parse.bind(index.metadataParser);
    let enter;
    const started=new Promise(resolve=>enter=resolve),gate=new Promise(resolve=>releaseBackground=resolve);
    index.metadataParser.parse=async(text,...args)=>{
      if(text==='Background work'){enter();await gate;}
      return parse(text,...args);
    };
    background=index.patchMarkdownPaths(['Tail.md'],{priority:M.INDEX_WORK_PRIORITY.background});
    await started;
    release=index.acquireSemanticDemand(center.path);await settleDemand(index);
    const owner=incoming?outer:center;
    /** Hidden inferred links make any fallback to the body-free baseline observable. */
    const scene=()=>{
      const current=index.getNeighborhood(center.path);
      return [current.parents.map(row=>row.page.path),current.children.map(row=>row.page.path)];
    };
    const before=[['B.md'],['C.md']];
    equal(scene(),before,'Requested graph is visible ahead of the unrelated patch');
    ok(!index.semanticFingerprints.has(owner.path),'No full source fingerprint yet');
    const frames=[];
    const observe=()=>frames.push(scene());
    off=index.subscribe(observe);offPresentation=index.subscribePresentation(observe);
    const read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);
    for(let n=0;n<3;n++){
      const remove=n===2, prior=index.plugin.getIndexSourceRevision();
      const predecessor=index.get(center.path);
      const waiting=new Promise(resolve=>releaseBody=resolve);
      let arrive;
      const entered=new Promise(resolve=>arrive=resolve);
      index.sourceAcquisition.readRequestedBody=async(...args)=>{arrive();await waiting;return read(...args);};
      f.texts.set(owner.path,(!incoming&&!remove?'Parent:: [[B]]\\n':'')+'Paragraph '+n);
      if(n!==1)owner.stat.mtime++;
      if(remove)f.app.metadataCache.resolvedLinks[owner.path]={};
      f.metadata.set(owner.path,{...f.metadata.get(owner.path),frontmatter:incoming&&!remove?{Parent:'[[A]]'}:{}});
      f.app.vault.trigger('modify',owner);f.app.metadataCache.trigger('changed',owner);
      o.bump();index.refreshVisibleHostMetadataPreviews(owner.path,prior);
      observe();
      await Promise.race([entered,new Promise((_,reject)=>setTimeout(()=>reject(Error('Missing foreground replacement')),3000))]);
      f.app.metadataCache.trigger('resolve',owner);index.refreshVisibleHostMetadataPreviews(owner.path);
      const refresh=index.refreshVisibleMarkdownPath(owner.path);
      observe();
      equal(scene(),before,'Prior explicit relationships stay visible during the delayed read, save '+n);
      ok(index.get(center.path)===predecessor,'Same displayed center while its replacement is pending');
      ok(!index.isSemanticWriteReady(center.path,incoming?outer.path:'B.md'),'No new relationship write proof');
      if(remove){off();offPresentation();}
      releaseBody();await refresh;await settleDemand(index);
      while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
      equal(scene(),!remove?before:incoming?[['B.md'],[]]:[[],['C.md']],'The latest real edit publishes while background work is held');
    }
    for(const frame of frames)equal(frame,before,'No intermediate notification drops a neighbor');
    ok(index.building&&!index.isFullSnapshotHydrated(),'No global completion used for recovery');
    equal(o.inventoryStarts,0,'No global inventory');
    return true;
  }finally{off?.();offPresentation?.();releaseBody?.();release?.();releaseBackground?.();await background;o.close();}
})()`));

for (const mode of ['on-demand', 'eager']) test('stationary neighbor gates keep their numbers across prose autosave (' + mode + ')', async () => scenario(`(async()=>{
  const mode=${JSON.stringify(mode)};
  const o=await onDemandFixture('neighbor-prose-'+mode,{indexingMode:mode}), {f,index}=o;
  let release, stopPresentation, stopSemantic;
  try {
    const file=f.add('A.md','[[B]]');
    f.add('B.md','');
    const resolved={'A.md':{'B.md':1}};
    // The local host count sees the inverse Parent declarations. The body-free baseline
    // sees only aggregate links in the opposite direction and must never replace that count.
    for(let n=0;n<100;n++){
      const path='Outer'+n+'.md';
      f.add(path,'',{Parent:'[[B]]'});
      resolved[path]={'B.md':1};
    }
    f.app.metadataCache.resolvedLinks=resolved;
    ok(await index.initializeOnDemandBaseline(),'Physical baseline');
    release=index.acquireSemanticDemand('A.md');
    await settleDemand(index);
    /** Read actual top/bottom badges, treating an ellipsis as a visible interruption. */
    const numbers=()=>{
      const {top,bottom}=index.gateStats(index.get('B.md'));
      return [top.countUnavailable?null:top.visibleCount,bottom.countUnavailable?null:bottom.visibleCount];
    };
    /** Settle count-only work independently of the global index. */
    const drain=async()=>{
      while(index.onDemandGateTasks.size) await Promise.all([...index.onDemandGateTasks.values()]);
    };
    numbers();await drain();
    equal(numbers(),[1,100],'All incoming ontology contributes before the first edit');
    const observations=[];
    /** Sample the public read on each notification, including intermediate revalidation. */
    const observe=()=>observations.push(numbers());
    stopPresentation=index.subscribePresentation(observe);
    stopSemantic=index.subscribe(observe);
    /** Exercise both metadata notifications and the real foreground owner of a compiled Eager note. */
    const edit=async(text,frontmatter)=>{
      const prior=index.plugin.getIndexSourceRevision();
      f.texts.set(file.path,text);file.stat.mtime++;f.app.vault.trigger('modify',file);
      f.metadata.set(file.path,{...f.metadata.get(file.path),frontmatter});
      f.app.metadataCache.trigger('changed',file);o.bump();index.refreshVisibleHostMetadataPreviews(file.path,prior);
      observe();
      const patch=mode==='eager'?index.refreshVisibleMarkdownPath(file.path):undefined;
      f.app.metadataCache.trigger('resolve',file);index.refreshVisibleHostMetadataPreviews(file.path);
      observe();
      await patch;await settleDemand(index);observe();await drain();observe();
    };
    await edit('[[B]] with prose',{});
    for (const observed of observations) equal(observed,[1,100],'Prose must not reverse the visible gate counts');
    ok(!index.isSemanticWriteReady('A.md','B.md'),'Count continuity grants no write authority');
    await edit('Parent declaration',{Parent:'[[B]]'});
    equal(numbers(),[0,101],'A genuine ontology change must replace the old counts');
    ok(index.getNeighborhood('A.md').parents.some(row=>row.page.path==='B.md'),'Real relationship changes also update the center');
    equal([...new Set(f.reads)].sort(),['A.md','B.md'],'No outer note bodies acquired to restore counts');
    equal(o.inventoryStarts,0,'No global inventory');
    return true;
  } finally { stopSemantic?.();stopPresentation?.();release?.();o.close(); }
})()`));

test('center plain/body declarations discover direct owners absent from resolvedLinks and persist reuse across restart', async()=>scenario(`(async()=>{
  const name='v2-demand-restart';let o=await onDemandFixture(name);let release;
  try{
    o.f.add('A.md','Child:: [[Body]]',{Parent:'[Plain](Plain.md)'});o.f.add('Plain.md','');o.f.add('Body.md','');
    ok(await o.index.initializeOnDemandBaseline(),'Baseline');release=o.index.acquireSemanticDemand('A.md');await settleDemand(o.index);
    equal([...new Set(o.f.reads)].sort(),['A.md','Body.md','Plain.md'],'Center-derived direct physical targets are canonicalized');
    equal(o.index.getNeighborhood('A.md').parents.map(x=>x.page.path),['Plain.md'],'Plain property target canonical');
    equal(o.index.getNeighborhood('A.md').children.map(x=>x.page.path),['Body.md'],'Body property target canonical');
    release();release=null;o.close();o=await onDemandFixture(name);
    o.f.add('A.md','Child:: [[Body]]',{Parent:'[Plain](Plain.md)'});o.f.add('Plain.md','');o.f.add('Body.md','');
    ok(await o.index.initializeOnDemandBaseline(),'Restart baseline');release=o.index.acquireSemanticDemand('A.md');await settleDemand(o.index);
    equal(o.f.reads.length,0,'Restart reuses durable unchanged bodies');equal(o.parses.length,0,'Restart performs no repeated body parsing');
    equal(o.index.getNeighborhood('A.md').parents.map(x=>x.page.path),['Plain.md'],'Same durable canonical result');equal(o.inventoryStarts,0,'No global inventory on restart');return true;
  }finally{release?.();o.close();}
})()`));

test('fresh cached neighborhood returns before any broad source or evidence hydration', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-fresh');const{f,index}=o;let release,second;
  try{
    f.add('A.md','[Cached](https://example.com/cache)',{Parent:'[[B]]'});f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    const M=sourceModules,pages=[...index.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p));
    const evidence=[...index.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e));
    ok(await index.indexedDb.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(o.settings),discoveredFields:[]},pages,evidence,()=>true),'Controlled complete fixture snapshot');
    release();release=null;index.destroy();
    second=new M.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);
    second.startPersistedSourceInventory=()=>{throw new Error('No source inventory');};second.indexedDb.iterateSnapshotPages=()=>{throw new Error('No broad page hydration');};second.indexedDb.iterateSnapshotEvidence=()=>{throw new Error('No evidence hydration');};
    const result=await second.restorePersistedSnapshot(['A.md']);ok(result.restored&&result.fresh&&result.partial,'Finite fresh navigation restored');
    ok(second.get('A.md').neighbours.has('https://example.com/cache'),'Cached URL incidence available early');ok(!second.isFullSnapshotHydrated(),'Finite acceleration never becomes complete authority');
    ok(await second.initializeOnDemandBaseline(),'Native baseline');ok(second.get('A.md').neighbours.has('https://example.com/cache'),'Valid cached incidence retained over native baseline');return true;
  }finally{release?.();second?.destroy();o.close();}
})()`));

test('local graph/counts do not authorize editing; exact pair preparation works with global source work unavailable', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-pair');const{f,index}=o;let release;
  try{
    f.add('A.md','',{Parent:'[[B]]'});f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    ok(!index.isSemanticWriteReady('A.md','B.md'),'Local numeric count has no write authority');
    index.sourceAcquisition.flush=()=>{throw new Error('Exact edits must not join broad flush');};
    ok(await index.prepareRelationshipPair('A.md','B.md'),'Exact selected pair independently prepares');ok(index.isSemanticWriteReady('A.md','B.md'),'Exact pair alone grants editing authority');
    ok(!index.sourceAcquisition.hasSemanticDependencies(),'Pair does not certify global dependencies');equal(o.inventoryStarts,0,'No inventory');return true;
  }finally{release?.();o.close();}
})()`));

test('ontology settings recanonicalize demanded unchanged owners without a body reread or global inventory', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-policy');const{f,index}=o;let release;
  try{
    f.add('A.md','',{Parent:'[[B]]'});f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);const reads=f.reads.length;
    equal(index.getNeighborhood('A.md').parents.map(x=>x.page.path),['B.md'],'Initial parent interpretation');
    o.settings.hierarchy.parents=[];o.settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();await index.refreshSemanticSettings();await settleDemand(index);
    equal(index.getNeighborhood('A.md').parents.length,0,'Old ontology interpretation retired');equal(index.getNeighborhood('A.md').leftFriends.map(x=>x.page.path),['B.md'],'Demanded fact reinterpreted');
    equal(index.state.pages.get('A.md').neighbours.get('B.md').isLeftFriend,true,'Incremental canonical state, not only preview, follows new ontology');equal(f.reads.length,reads,'Policy change reuses current body');equal(o.inventoryStarts,0,'No global inventory');return true;
  }finally{release?.();o.close();}
})()`));

test('a file change during current demand cancels the old owner and retries the new revision', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-revision');const{f,index}=o;let release,unblock;
  try{
    const file=f.add('A.md','[Old](https://example.com/old)');ok(await index.initializeOnDemandBaseline(),'Baseline');
    const parse=index.metadataParser.parse.bind(index.metadataParser);let entered;const parsing=new Promise(resolve=>entered=resolve);const hold=new Promise(resolve=>unblock=resolve);let first=true;
    index.metadataParser.parse=async(...args)=>{if(first){first=false;entered();await hold;}return parse(...args);};
    release=index.acquireSemanticDemand('A.md');await parsing;
    f.texts.set('A.md','[New](https://example.com/new)');file.stat.mtime=2;f.app.vault.trigger('modify',file);o.bump();index.refreshVisibleHostMetadataPreviews('A.md',0);unblock();await settleDemand(index);
    ok(index.get('A.md').neighbours.has('https://example.com/new'),'Latest revision publishes');ok(!index.get('A.md').neighbours.has('https://example.com/old'),'Late stale owner does not publish');
    equal(index.onDemandIndexed.get('A.md').mtime,2,'Current physical token');equal(o.inventoryStarts,0,'No inventory');return true;
  }finally{unblock?.();release?.();o.close();}
})()`));

for(const mode of ['on-demand','eager'])for(const remove of [false,true])for(const sameStat of [false,true])test('pending body replacement retains its prior parent presentation then publishes the real result ('+mode+', remove='+remove+', same-stat='+sameStat+')',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('save-parent-'+${JSON.stringify(mode)}+'-'+${remove}+'-'+${sameStat},{indexingMode:${JSON.stringify(mode)}});const{f,index}=o;let release,unblock;
 try{
  const file=f.add('A.md','Parent:: [[B]]');f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
  ok(await index.initializeOnDemandBaseline(),'Physical baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
  equal(index.getNeighborhood('A.md').parents.map(row=>row.page.path),['B.md'],'Actual body-defined parent initially compiled');
  const commits=[],publish=index.publishIncrementalFile;index.publishIncrementalFile=(commit,apply)=>{commits.push(commit.semanticChanged);return publish(commit,apply)};
  const parse=index.metadataParser.parse.bind(index.metadataParser);let entered,first=true;const parsing=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
  index.metadataParser.parse=async(...args)=>{if(first){first=false;entered();await hold}return parse(...args)};
  f.texts.set('A.md',${remove}?'Prose without the parent declaration.':'Parent:: [[B]]\\n\\nAnother paragraph.');if(!${sameStat})file.stat.mtime++;
  f.app.metadataCache.resolvedLinks={'A.md':${remove}?{}:{'B.md':1}};
  f.app.vault.trigger('modify',file);o.bump();index.refreshVisibleHostMetadataPreviews('A.md',0);
  // Main's existing metadata callback services a previously compiled Eager source through this
  // foreground patch owner; the local-only fixture has no native main coordinator attached.
  const refresh=${JSON.stringify(mode)}==='eager'?index.refreshVisibleMarkdownPath('A.md'):undefined;await parsing;
  equal(index.getNeighborhood('A.md').parents.map(row=>row.page.path),['B.md'],'Pending host projection cannot demote a compiled body parent');
  ok(!index.isSemanticWriteReady('A.md','B.md'),'Presentation retention never renews source or relationship-write authority');
  unblock();await refresh;await settleDemand(index);
  equal(index.getNeighborhood('A.md').parents.map(row=>row.page.path),${remove}?[]:['B.md'],'Real replacement publishes after parsing, including parent removal');
  equal(index.onDemandIndexed.get('A.md').mtime,file.stat.mtime,'Newest source revision is indexed');
  if(!${remove}){ok(commits.length>0,'The ordinary source patch still commits');ok(commits.every(changed=>!changed),'Prose-only source uses existing fingerprint no-op instead of forced compilation')}
  equal(o.inventoryStarts,0,'No global inventory/rebuild workaround');return true;
 }finally{unblock?.();release?.();o.close()}
})()`));

for (const remove of [false, true]) test('Eager requested counts retain their coherent read during autosave without renewing write authority (remove='+remove+')', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-eager-badges-'+${remove},{indexingMode:'eager'}),{f,index}=o;let release,unblock;
  try{
    const file=f.add('A.md','Parent:: [[B]]');f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    ok(await index.initializeOnDemandBaseline(),'Physical baseline');index.sourceAcquisition.enableInventory();
    ok(await index.sourceAcquisition.reconcile(),'Real initial inventory');await index.sourceAcquisition.flush();
    equal((await index.patchMarkdownPaths(['A.md','B.md'])).outcome,'patched','Actual initial canonical source commits');
    release=index.acquireSemanticDemand('A.md');await index.ensureSemanticScope('A.md');await settleDemand(index);
    ok(index.semanticScopes.has('A.md'),'Actual requested source scope prepared');
    // Coverage may conservatively weaken during validation. Badge continuity is tested in real
    // React; this owner test checks actual values and preserves the independent write fence.
    const counts=()=>JSON.stringify(Object.fromEntries(Object.entries(index.gateStats(index.get('A.md'))).map(([side,stat])=>[side,{visibleCount:stat.visibleCount,hasAny:stat.hasAny}])));
    const gates=counts();
    const commits=[],publish=index.publishIncrementalFile;index.publishIncrementalFile=(commit,apply)=>{commits.push({semanticChanged:commit.semanticChanged,unchangedSource:commit.unchangedSource});return publish(commit,apply)};
    equal(index.getNeighborhood('A.md').parents.map(row=>row.page.path),['B.md'],'Initial independently expected parent');
    const parse=index.metadataParser.parse.bind(index.metadataParser);let entered,first=true;
    const parsing=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
    index.metadataParser.parse=async(...args)=>{if(first){first=false;entered();await hold}return parse(...args)};
    f.texts.set('A.md',${remove}?'Ordinary prose with the relationship removed.':'Parent:: [[B]]\\n\\nNew ordinary paragraph.');file.stat.mtime++;
    f.app.metadataCache.resolvedLinks={'A.md':${remove}?{}:{'B.md':1}};
    f.app.vault.trigger('modify',file);o.bump();index.refreshVisibleHostMetadataPreviews('A.md',0);
    const refresh=index.refreshVisibleMarkdownPath('A.md');await parsing;
    equal(counts(),gates,'Pending source validation retains the actual count values');
    ok(!index.isSemanticWriteReady('A.md','B.md'),'Retained read does not renew write authority');
    unblock();await refresh;await settleDemand(index);
    if(!${remove}){
      ok(commits.length>0&&commits.every(c=>!c.semanticChanged&&c.unchangedSource),'Actual source fingerprint reuse, never a forced recompilation');
      equal(counts(),gates,'No-op source publication retains actual count values');
    }else equal(index.getNeighborhood('A.md').parents.map(row=>row.page.path),[],'Real removal retires the predecessor at commit');
    await index.sourceAcquisition.reconcile();await index.sourceAcquisition.flush();await index.ensureSemanticScope('A.md');
    equal(index.getNeighborhood('A.md').parents.map(row=>row.page.path),${remove}?[]:['B.md'],'Final exact source revalidation reflects latest semantics');
    return true;
  }finally{unblock?.();release?.();o.close();}
})()`));

test('cached structural gates exclude a deleted virtual member without hiding ordinary unresolved links', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-structural-native-members',{indexingMode:'eager',showFolderNodes:true,showTagNodes:true,showVirtualNodes:true}),{f,index}=o;
  try{
    f.add('A.md','Friend:: [[Deleted]]');f.add('Live.md','');f.add('Deleted.md','');
    f.metadata.get('Live.md').hostTags=['#topic'];f.metadata.get('Deleted.md').hostTags=['#topic'];
    ok(await index.initializeOnDemandBaseline(),'Actual native structural baseline');
    equal((await index.patchMarkdownPaths(['A.md','Live.md','Deleted.md'])).outcome,'patched','Actual compiled sources and IndexedDB activation');
    f.app.metadataCache.resolvedLinks={'A.md':{'Live.md':1}};
    const preview=await index.hostPreview.build('A.md');ok(preview,'Actual first-order native preview');
    const neighbor=preview.state.pages.get('Live.md');
    equal(index.relationView(neighbor,{page:neighbor,settings:preview.settings}).gateStats.top.visibleCount,2,
      'A captured neighbor retains both its incoming note and native folder parents');
    const tag=index.state.pages.get('tag:topic'),folder=index.state.pages.get('folder:/'),note=index.state.pages.get('A.md');
    const gates=page=>index.relationView(page,{page,settings:index.fullSemanticSettings}).gateStats;
    equal(gates(tag).bottom.visibleCount,2,'Initial two live tag members');equal(gates(folder).bottom.visibleCount,3,'Initial three live folder members');
    // Model a retained legacy/read-only cache: deletion dematerializes the note, while its old
    // incidence remains readable until replacement. Ordinary body links may still target it.
    f.files.delete('Deleted.md');index.state.pages.get('Deleted.md').file=null;index.relationViewCache=new WeakMap();
    equal(gates(tag).bottom.visibleCount,1,'Deleted virtual note is not a tag member');
    equal(gates(folder).bottom.visibleCount,2,'Deleted virtual note is not a folder member');
    equal(gates(note).left.visibleCount,1,'Ordinary unresolved Markdown link remains visible');
    ok(tag.neighbours.has('Deleted.md')&&folder.neighbours.has('Deleted.md'),'Read filter does not mutate cached incidence');
    return true;
  }finally{o.close();}
})()`));

test('foreground navigation preempts and resumes an optional URL scan without acquiring unrelated ontology', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-preemption',{urlIndexingMode:'background'});const{f,index}=o;let release,unblock;
  try{
    f.add('A.md','[Center](https://example.com/center)');f.add('Other.md','[Background](https://example.com/background)');
    ok(await index.initializeOnDemandBaseline(),'Baseline');let entered;const reading=new Promise(resolve=>entered=resolve);const hold=new Promise(resolve=>unblock=resolve);const read=f.app.vault.cachedRead;
    f.app.vault.cachedRead=async file=>{if(file.path==='Other.md'){entered();await hold;}return read(file);};
    const background=index.startBackgroundUrlIndex();await reading;release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    ok(index.get('A.md').neighbours.has('https://example.com/center'),'Foreground canonicalization finishes while background read held');
    unblock();ok(await background,'Existing URL scan resumes');ok(index.get('https://example.com/background'),'Background URL vocabulary added');
    ok(index.getNeighborhood('https://example.com/background').parents.some(x=>x.page.path==='Other.md'),'Background publishes discovered incidence');equal(o.inventoryStarts,0,'No inventory');return true;
  }finally{unblock?.();release?.();o.close();}
})()`));


test('local host cover preserves metadata larger than the eager preview budgets and fails explicitly at guards', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-metadata-guard');const{f,index}=o;let release;
  try{
    f.add('A.md','');const resolved={};for(let n=0;n<5;n++){const path='Incoming'+n+'.md';f.add(path,'',{Parent:'[[A]]',description:'x'.repeat(10000)});resolved[path]={'A.md':1};}
    f.app.metadataCache.resolvedLinks=resolved;ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    equal(index.gateStats(index.get('A.md')).bottom.visibleCount,5,'Known metadata beyond8KiB/file and16KiB total is not dropped');
    f.add('Missing.md','');f.app.metadataCache.resolvedLinks['Missing.md']={'A.md':1};const cache=f.app.metadataCache.getFileCache;
    f.app.metadataCache.getFileCache=file=>file.path==='Missing.md'?null:cache(file);o.bump();index.refreshVisibleHostMetadataPreviews('Missing.md',0);await settleDemand(index);
    ok(index.gateStats(index.get('A.md')).bottom.countUnavailable,'Absent Markdown metadata explicitly marks counts unavailable');ok(index.hasUnavailableLocalCounts(),'Guard failure exposed to status');
    f.app.metadataCache.getFileCache=cache;const fm=cache(f.files.get('Missing.md')).frontmatter;fm.description='x'.repeat(2100000);o.bump();index.refreshVisibleHostMetadataPreviews('Missing.md',1);await settleDemand(index);
    ok(index.gateStats(index.get('A.md')).bottom.countUnavailable,'Per-owner decode guard is explicit, not silently truncated');return true;
  }finally{release?.();o.close();}
})()`));

test('topology reset fences an in-flight demanded owner and retries against the new baseline', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-topology');const{f,index}=o;let release,unblock;
  try{
    f.add('A.md','[Owner](https://example.com/owner)');ok(await index.initializeOnDemandBaseline(),'Baseline');
    const parse=index.metadataParser.parse.bind(index.metadataParser);let entered;const parsing=new Promise(resolve=>entered=resolve);const hold=new Promise(resolve=>unblock=resolve);let first=true;
    index.metadataParser.parse=async(...args)=>{if(first){first=false;entered();await hold;}return parse(...args);};
    release=index.acquireSemanticDemand('A.md');await parsing;f.add('New.md','');const refreshing=index.refreshOnDemandGraph(['A.md'],true);unblock();ok(await refreshing,'New baseline and retry settle');await settleDemand(index);
    ok(index.get('New.md'),'Fresh physical topology survives');ok(index.get('A.md').neighbours.has('https://example.com/owner'),'Current demanded owner republished after reset');ok(index.onDemandIndexed.has('A.md'),'Retry token is current');equal(o.inventoryStarts,0,'No global inventory');return true;
  }finally{unblock?.();release?.();o.close();}
})()`));

test('body canonicalization retires a neighbor count proof without a host source revision change', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-count-revision');const{f,index}=o;
  try{
    f.add('A.md','');f.add('B.md','');f.add('C.md','Parent:: [[B]]');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');index.gateStats(index.get('B.md'));while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    equal(index.gateStats(index.get('B.md')).bottom.visibleCount,0,'Initial host-only count');
    const result=await index.patchMarkdownPaths(['C.md'],{useDurableCache:true});equal(result.outcome,'patched','New owner publishes');
    index.gateStats(index.get('B.md'));while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    equal(index.gateStats(index.get('B.md')).bottom.visibleCount,1,'Acquired body fact replaces stable page proof');return true;
  }finally{o.close();}
})()`));

test('fresh cached incoming body facts beyond64owners survive unchanged local canonicalization', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-cached-many');const{f,index}=o;let release,second;
  try{
    f.add('A.md','');const resolved={};for(let n=0;n<100;n++){const path='Incoming'+String(n).padStart(3,'0')+'.md';f.add(path,'Parent:: [[A]]');resolved[path]={'A.md':1};}f.app.metadataCache.resolvedLinks=resolved;
    ok(await index.initializeOnDemandBaseline(),'Baseline');for(const path of Object.keys(resolved))await index.patchMarkdownPaths([path],{useDurableCache:true});
    const M=sourceModules,pages=[...index.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p));const evidence=[...index.state.evidence.declarations()].map(e=>M.persistedDeclarationFromEvidence(e));
    ok(await index.indexedDb.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(o.settings),discoveredFields:[]},pages,evidence,()=>true),'Controlled fresh snapshot');index.destroy();
    second=new M.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);second.scheduleOrphanCleanup=()=>{};
    ok((await second.restorePersistedSnapshot(['A.md'])).fresh,'Fresh finite restore');ok(await second.initializeOnDemandBaseline(),'Native baseline');release=second.acquireSemanticDemand('A.md');await settleDemand(second);
    const gates=second.gateStats(second.get('A.md'));equal(gates.bottom.visibleCount,100,'Current cached body-only incoming survives64owner demand');equal(gates.top.visibleCount,0,'No37-owner inferred regression');ok(!second.isSemanticWriteReady('A.md','Incoming099.md'),'Cached count grants no write authority');
    second.refreshVisibleHostMetadataPreviews('Incoming099.md',0);await settleDemand(second);ok(second.onDemandCachedScopes.size===0,'Resolve observation retires cached semantics even unchanged sourceRevision');return true;
  }finally{release?.();second?.destroy();o.close();}
})()`));

test('stale snapshot rejection stays independent of all global source and hydration work', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-stale');const{f,index}=o;let second;
  try{
    const file=f.add('A.md','');ok(await index.initializeOnDemandBaseline(),'Baseline');const M=sourceModules;
    ok(await index.indexedDb.writeSnapshot({createdAt:Date.now(),urlAliasVersion:2,vaultSignature:M.computeVaultSignature(f.app),settingsSignature:M.computeIndexSettingsSignature(o.settings),discoveredFields:[]},[...index.state.pages.values()].map(p=>M.persistedPageFromGraphPage(p)),[],()=>true),'Cached fixture');index.destroy();file.stat.mtime=2;
    second=new M.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);second.sourceAcquisition.enableInventory=()=>{throw new Error('No inventory');};second.indexedDb.iterateSnapshotPages=()=>{throw new Error('No broad hydration');};
    const restored=await second.restorePersistedSnapshot(['A.md']);ok(!restored.restored&&!restored.fresh,'Stale snapshot not used');ok(await second.initializeOnDemandBaseline(),'Live host baseline available');equal(f.reads.length,0,'Closed startup body-free');return true;
  }finally{second?.destroy();o.close();}
})()`));

test('purge fences a held owner and preserves the actual memoized deletion result', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-purge');const{f,index}=o;let release,unblock;
  try{
    f.add('A.md','[Late](https://example.com/late)');ok(await index.initializeOnDemandBaseline(),'Baseline');const parse=index.metadataParser.parse.bind(index.metadataParser);let entered;const parsing=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
    index.metadataParser.parse=async(...args)=>{entered();await hold;return parse(...args);};release=index.acquireSemanticDemand('A.md');await parsing;
    ok(await index.purgePersistentIndexCache(),'Disposable database deleted');unblock();await settleDemand(index);equal(index.onDemandIndexed.size,0,'Retired owner cannot acquire a successful token');ok(!index.state.pages.get('A.md').neighbours.has('https://example.com/late'),'Late parse cannot publish');equal(index.snapshotPersistTimer,null,'No persistence is scheduled after purge');ok(await index.purgePersistentIndexCache(),'Memoized actual deletion success');
    const failed=await onDemandFixture('v2-demand-purge-failure');try{failed.index.indexedDb.purgeAndClose=async()=>false;equal(await failed.index.purgePersistentIndexCache(),false,'Initial deletion failure');equal(await failed.index.purgePersistentIndexCache(),false,'Repeat retains actual failure');}finally{failed.close();}return true;
  }finally{unblock?.();release?.();o.close();}
})()`));


test('rapid navigation cancels released-demand running and queued count covers without delaying the new center', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-navigation-counts');const{f,index}=o;let releaseA,releaseZ,unblock;
  try{
    for(const path of ['A.md','Old.md','Queued.md','Z.md','New.md'])f.add(path,'');
    f.app.metadataCache.resolvedLinks={'A.md':{'Old.md':1,'Queued.md':1},'Z.md':{'New.md':1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');releaseA=index.acquireSemanticDemand('A.md');await settleDemand(index);
    const build=index.hostPreview.build.bind(index.hostPreview);let entered,oldCurrent;const building=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);const calls=[];
    index.hostPreview.build=async(path,options={})=>{if(options.completeHostCover)calls.push(path);if(path==='Old.md'&&options.completeHostCover){oldCurrent=options.isCurrent;entered();await hold;}return build(path,options);};
    const old=index.state.pages.get('Old.md'),queued=index.state.pages.get('Queued.md');index.gateStats(index.get('Old.md'));await building;index.gateStats(index.get('Queued.md'));
    releaseA();releaseA=null;releaseZ=index.acquireSemanticDemand('Z.md');await settleDemand(index);
    ok(index.onDemandHostScopes.has('Z.md'),'New center completes independently of held old count lane');ok(!oldCurrent(),'Released count demand is cancelled at existing checkpoints');
    index.gateStats(index.get('New.md'));unblock();while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    ok(!calls.includes('Queued.md'),'Old queued cover never begins compilation');ok(!index.onDemandGateCounts.has(old)&&!index.onDemandGateCounts.has(queued),'Released count proofs cannot publish');
    ok(!index.onDemandUnavailableCounts.has('Old.md')&&!index.onDemandUnavailableCounts.has('Queued.md'),'Demand cancellation is silent, not an input failure');
    equal(index.gateStats(index.get('New.md')).top.visibleCount,1,'Current neighbor receives its valid local count');ok(!index.hasPendingSemanticPreparation(),'Cancelled queue closes ready status');equal(o.inventoryStarts,0,'No global work');return true;
  }finally{unblock?.();releaseA?.();releaseZ?.();o.close();}
})()`));

for(const operation of ['materialize','rename']) test('a settled gate task retires its captured key after '+operation,async()=>scenario(`(async()=>{
  const operation=${JSON.stringify(operation)},o=await onDemandFixture('gate-admission-coordinate-'+operation);const {f,index}=o;let unblock;
  try{
    f.add('A.md','');const file=operation==='rename'?f.add('Old.md',''):undefined;
    if(file)f.app.metadataCache.resolvedLinks={'A.md':{'Old.md':1}};
    else f.app.metadataCache.unresolvedLinks={'A.md':{Ghost:1}};
    ok(await index.initializeOnDemandBaseline(),'Actual native baseline');
    const original=operation==='rename'?'Old.md':'Ghost',page=index.state.pages.get(original);ok(page,'Canonical mutable endpoint');
    let entered,oldCurrent;const reached=new Promise(resolve=>entered=resolve),gate=new Promise(resolve=>unblock=resolve);
    const build=index.hostPreview.build.bind(index.hostPreview),calls=[];
    index.hostPreview.build=async(path,options={})=>{
      if(options.completeHostCover){calls.push(path);if(path===original){oldCurrent=options.isCurrent;entered();await gate;}}
      return build(path,options);
    };
    const reads=f.reads.length,parses=o.parses.length;
    index.gateStats(page);const oldTask=index.onDemandGateTasks.get(original);ok(oldTask,'Actual count task registered at admission');await reached;
    let current;
    if(operation==='materialize'){
      current=f.add('New.md','');ok(index.materializeFile(original,current),'Actual placeholder promotion');
    }else{
      current=file;f.files.delete(original);file.path='New.md';file.name='New.md';file.basename='New';f.files.set(file.path,file);
      index.invalidateHostStructure();f.app.vault.trigger('rename',file,original);ok(index.renameFile(original,file),'Actual native rename');
    }
    equal(page.path,current.path,'Canonical endpoint retains identity at new coordinate');ok(!oldCurrent(),'Old count proof rejects moved admission coordinate');
    unblock();await oldTask;
    equal(index.onDemandGateTasks.size,0,'Settled old task removed by original registration key');
    ok(!index.hasActiveSemanticPreparation()&&!index.hasPendingSemanticPreparation(),'Settled renamed counts cannot leave indexing active');
    ok(!index.onDemandGateCounts.has(page),'Rejected old request publishes no new-coordinate count proof');
    index.gateStats(index.get(current.path));const fresh=index.onDemandGateTasks.get(current.path);ok(fresh,'Current coordinate can admit a fresh count request');await fresh;
    equal(index.onDemandGateTasks.size,0,'Fresh count task settles normally');ok(calls.includes(current.path),'Current cover uses current coordinate');
    equal(f.reads.length,reads,'Count lifecycle adds no body reads');equal(o.parses.length,parses,'Count lifecycle adds no parsing');return true;
  }finally{unblock?.();o.close();}
})()`));

test('virtual endpoints have numeric current host counts and incoming frontmatter overrides without physical metadata', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-virtual');const{f,index}=o;let release;
  try{
    const virtual='Question with boldness even the existence of God,';
    f.add('A.md','');f.add('Incoming.md','',{Parent:'[['+virtual+']]'});
    f.app.metadataCache.unresolvedLinks={'A.md':{[virtual]:1},'Incoming.md':{[virtual]:1}};
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    const page=index.get(virtual);ok(page&&!page.file,'Known virtual endpoint has no physical input');index.gateStats(page);
    while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    const gates=index.gateStats(index.get(virtual));equal(gates.top.visibleCount,1,'Current host incoming counted');equal(gates.bottom.visibleCount,1,'Incoming explicit Parent overrides inferred direction');
    for(const side of ['top','bottom','left','right']){ok(!gates[side].countUnavailable,'Normal virtual absence is available');equal(gates[side].coverage,'local','Honest local coverage');ok(!gates[side].complete,'No global negative authority');}
    equal(f.reads,['A.md'],'Rendered virtual counts acquire no other body');ok(!index.isSemanticWriteReady(virtual,'A.md'),'Counts do not authorize editing');
    release();release=index.acquireSemanticDemand(virtual);await settleDemand(index);
    equal([...new Set(f.reads)].sort(),['A.md','Incoming.md'],'Virtual navigation selects only actual direct incoming owners');ok(index.onDemandHostScopes.has(virtual),'Virtual center cover publishes');ok(!index.hasUnavailableLocalCounts(),'Virtual center ready');
    f.app.metadataCache.unresolvedLinks['A.md']={};o.bump();index.refreshVisibleHostMetadataPreviews('A.md',0);await settleDemand(index);
    equal(index.gateStats(index.get(virtual)).top.visibleCount,0,'Resolve refresh retires old unresolved incoming');equal(index.gateStats(index.get(virtual)).bottom.visibleCount,1,'Explicit incoming remains');equal(o.inventoryStarts,0,'No global source work');return true;
  }finally{release?.();o.close();}
})()`));

test('virtual gate covers preserve already acquired body-only incoming ontology without host aggregate links', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-virtual-body');const{f,index}=o;
  try{
    f.add('Body.md','Parent:: [[Ghost]]');ok(await index.initializeOnDemandBaseline(),'Baseline');
    equal((await index.patchMarkdownPaths(['Body.md'],{useDurableCache:true})).outcome,'patched','Known body owner compiled');
    const reads=f.reads.length;index.gateStats(index.get('Ghost'));while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    const gates=index.gateStats(index.get('Ghost'));equal(gates.bottom.visibleCount,1,'Known canonical body incidence retained');equal(gates.top.visibleCount,0,'No invented host inference');ok(!gates.bottom.countUnavailable,'No physical virtual input required');equal(f.reads.length,reads,'Count-only cover reads no body');return true;
  }finally{o.close();}
})()`));

test('nonphysical URL and tag centers retain canonical identity and local incoming facts', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-demand-synthetic-identity',{showTagNodes:true});const{f,index}=o;let release;
  try{
    const url='https://example.com/center';f.add('A.md','[A site]('+url+')');f.metadata.get('A.md').hostTags=['#topic/child'];
    ok(await index.initializeOnDemandBaseline(),'Baseline');release=index.acquireSemanticDemand('A.md');await settleDemand(index);release();
    release=index.acquireSemanticDemand(url);await settleDemand(index);const urlPage=index.get(url);equal(urlPage.url,url,'URL identity retained');ok(!urlPage.isTag,'URL remains URL');ok(urlPage.neighbours.has('A.md'),'Known body URL incoming remains');ok(!index.hasUnavailableLocalCounts(),'URL requires no physical metadata');release();
    release=index.acquireSemanticDemand('tag:topic/child');await settleDemand(index);const tag=index.get('tag:topic/child');ok(tag.isTag&&!tag.url,'Tag identity retained');ok(tag.neighbours.has('A.md'),'Native tag membership retained');ok(tag.neighbours.has('tag:topic'),'Canonical tag parent retained');ok(!index.hasUnavailableLocalCounts(),'Tag requires no physical metadata');equal(o.inventoryStarts,0,'No global source inventory');return true;
  }finally{release?.();o.close();}
})()`));


test('independent URL cache restores first, reuses unchanged owners and retires edits/deletions', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-cache-mutations');let second;const{f,index}=o;
  try{
    f.add('A.md','[Old](https://Obsidian.md/slug)');f.add('B.md','[Second](https://obsidian.md/slug)');
    await index.initializeOnDemandBaseline();await index.startBackgroundUrlIndex();
    equal(index.getUrlIndexProgress().reads,2,'Cold URL bodies read once');
    equal(index.gateStats(index.get('https://obsidian.md/slug')).top.visibleCount,3,'Two referrers and root parent');
    ok(index.getNeighborhood('https://Obsidian.md').children.some(x=>x.page.path==='https://obsidian.md/slug'),'Canonical origin child');
    ok(index.search('Old',10).some(x=>x.path==='https://obsidian.md/slug'),'First alias');
    f.files.get('A.md').stat.mtime++;f.texts.set('A.md','');await index.refreshUrlOwner('A.md');
    ok(!index.search('Old',10).some(x=>x.path==='https://obsidian.md/slug'),'Removed owner alias retires');
    ok(index.search('Second',10).some(x=>x.path==='https://obsidian.md/slug'),'Shared owner alias survives');
    equal(index.gateStats(index.get('https://obsidian.md/slug')).top.visibleCount,2,'Remaining referrer+root');
    index.destroy();
    second=new sourceModules.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);
    await second.restoreUrlIndex();
    ok(second.get('https://Obsidian.md/slug'),'URL cache restores without broader graph');
    await second.startBackgroundUrlIndex();equal(second.getUrlIndexProgress().reads,0,'Warm owners need no body reads');
    equal(second.getUrlIndexProgress().restored,2,'Zero-link and URL owners restored');
    f.files.delete('B.md');await second.refreshUrlOwner('B.md');
    ok(!second.get('https://obsidian.md/slug'),'Final owner deletion retires URL');
    ok(!second.getUrlIndexProgress().active,'No forever-active completed background job');return true;
  }finally{second?.destroy();o.close();}
})()`));

test('URL-only scan honors native and inline ontology overrides without unrelated relations', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-ontology');const{f,index}=o;
  try{
    f.add('A.md','[Body](https://Obsidian.md)\\nFriend:: https://obsidian.md\\nParent:: [[B]]',{Parent:'https://Obsidian.md'});
    f.add('B.md','');f.add('Only.md','',{Child:'https://Obsidian.md/only'});
    await index.initializeOnDemandBaseline();await index.startBackgroundUrlIndex();
    ok(index.get('https://obsidian.md/only'),'Frontmatter-only URL discovered');
    const h=index.getNeighborhood('https://obsidian.md');
    ok(h.children.some(x=>x.page.path==='A.md'),'Explicit Parent beats inferred URL child direction');
    ok(!index.getNeighborhood('A.md').parents.some(x=>x.page.path==='B.md'),'Unrelated internal ontology omitted');
    ok(!index.sourceAcquisition.hasSemanticDependencies(),'Independent URL graph never authorizes global source writes');return true;
  }finally{o.close();}
})()`));


test('Eager foreground notes use local demand and apply edits before unrelated inventory closes', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-eager-foreground',{indexingMode:'eager'});const{f,index}=o;let release;
  try{
    f.add('A.md','');f.add('B.md','');for(let n=0;n<100;n++)f.add('Unrelated'+n+'.md','');
    await index.initializeOnDemandBaseline();release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    equal(o.inventoryStarts,0,'Foreground demand does not flush unrelated inventory');
    f.texts.set('A.md','Child:: [[B]]');f.files.get('A.md').stat.mtime++;o.bump();
    index.refreshVisibleHostMetadataPreviews('A.md');await index.refreshVisibleMarkdownPath('A.md');await settleDemand(index);
    ok(index.getNeighborhood('A.md').children.some(x=>x.page.path==='B.md'),'Saved body edit appears while global authority is unavailable');
    equal(index.isOnDemandMode(),false,'Explicit saved Eager strategy preserved');return true;
  }finally{release?.();o.close();}
})()`));

test('URL cache survives metadata absence and updates on current frontmatter without rereading bodies', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-cached-properties');const{f,index}=o;let next;
  try{
    f.add('Only.md','',{Parent:'https://Obsidian.md'});await index.startBackgroundUrlIndex();index.destroy();
    const cache=f.metadata.get('Only.md');f.metadata.delete('Only.md');
    next=new sourceModules.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);
    await next.restoreUrlIndex();ok(next.get('https://obsidian.md'),'FM-only URL survives missing host metadata');
    equal(next.gateStats(next.get('https://obsidian.md')).bottom.visibleCount,1,'Cached explicit parent incidence retained');
    equal(next.gateStats(next.get('https://obsidian.md')).bottom.coverage,'cached','Cached host property proof is explicit');
    f.metadata.set('Only.md',cache);next.refreshVisibleHostMetadataPreviews('Only.md');await next.urlOwnerTasks.get('Only.md');
    equal(next.getUrlIndexProgress().reads,0,'Native metadata reconciliation performs no body read');
    ok(next.getNeighborhood('https://obsidian.md').children.some(x=>x.page.path==='Only.md'),'Current ontology incidence retained');return true;
  }finally{next?.destroy();o.close();}
})()`));


test('cold URL demand stays central and progresses as body owners are discovered', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-progressive');const{f,index}=o;let release,unblock;
  try{
    for(let n=0;n<8;n++)f.add('Owner'+n+'.md','https://Obsidian.md');
    await index.initializeOnDemandBaseline();let entered;const held=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r);
    const read=f.app.vault.cachedRead;f.app.vault.cachedRead=async file=>{if(file.path==='Owner6.md'){entered();await hold;}return read(file);};
    release=index.acquireSemanticDemand('https://Obsidian.md');await held;
    await index.urlPublicationLane;
    ok(index.get('https://Obsidian.md'),'Cold URL remains requested center');
    ok(index.getNeighborhood('https://Obsidian.md').parents.length>0,'Known referrers display before final discovery');
    ok(!index.getUrlIndexProgress().complete,'Partial discovery truthful');ok(!index.hasUnavailableLocalCounts(),'URL absence is not unavailable host metadata');
    unblock();await index.urlBackgroundTask;equal(index.gateStats(index.get('https://obsidian.md')).top.visibleCount,8,'Final refs complete');return true;
  }finally{unblock?.();release?.();o.close();}
})()`));

test('current URL removal replaces stale cached edges and previously queried count proofs', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-negative',{indexingMode:'eager'});const{f,index}=o;
  try{
    const a=f.add('A.md','https://obsidian.md');await index.initializeOnDemandBaseline();
    index.gateStats(index.get('A.md'));while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    equal(index.gateStats(index.get('A.md')).bottom.visibleCount,0,'Old zero count cover');
    await index.startBackgroundUrlIndex();
    while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    equal(index.gateStats(index.get('A.md')).bottom.visibleCount,1,'Independent URL discovery invalidates old proof');
    await index.patchMarkdownPaths(['A.md'],{useDurableCache:true});
    ok(index.state.pages.get('A.md').neighbours.has('https://obsidian.md'),'Broader old graph contains URL edge');
    f.texts.set('A.md','');a.stat.mtime++;await index.refreshUrlOwner('A.md');
    ok(!index.getNeighborhood('A.md').children.some(x=>x.page.url),'Current URL negative replaces stale cached body edge');
    equal(index.getNeighborhood('https://Obsidian.md').parents.length,0,'URL center drops stale referrer');
    ok(!index.search('obsidian.md',10).some(x=>x.url),'Retired URL absent from search');return true;
  }finally{o.close();}
})()`));


test('labeled repeated property URLs retain genuine provenance through metadata-free cache reopen', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-property-roundtrip');const{f,index}=o;let next;
  try{
    const raw='[Obsidian home](https://Obsidian.md/slug)';
    f.add('Only.md','',{Child:[raw,raw]});await index.startBackgroundUrlIndex();
    const before=index.evidenceBetween('Only.md','https://obsidian.md/slug');
    const lexical=JSON.stringify([raw,raw]);
    ok(before.some(x=>x.rawValue===lexical),'Original labeled repeated property payload preserved');
    const count=before.filter(x=>x.sourceKind==='frontmatter-ontology').length;
    equal(count,1,'Shared grammar deduplicates targets within one physical property value');index.destroy();f.metadata.delete('Only.md');
    next=new sourceModules.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);
    await next.restoreUrlIndex();const restored=next.evidenceBetween('Only.md','https://Obsidian.md/slug');
    equal(restored.filter(x=>x.sourceKind==='frontmatter-ontology').length,count,'Cached multiplicity preserved');
    ok(restored.some(x=>x.rawValue===lexical),'Cached lexical provenance preserves repeated values, labels and target spelling');
    equal(next.getUrlIndexProgress().reads,0,'No body reread for physically unchanged property owner');return true;
  }finally{next?.destroy();o.close();}
})()`));

test('ordinary same-stat commit fences a held old URL cache restore without a duplicate URL read', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v3-url-held-restore',{indexingMode:'eager'});const{f,index}=o;let next,unblock;
  try{
    f.add('A.md','https://old.example');await index.startBackgroundUrlIndex();index.destroy();
    next=new sourceModules.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);
    let entered;const held=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r),read=next.indexedDb.readUrlOwners.bind(next.indexedDb);
    next.indexedDb.readUrlOwners=(consume,current)=>read(async rows=>{entered();await hold;await consume(rows);},current);
    const restore=next.restoreUrlIndex();await held;await next.initializeOnDemandBaseline();f.texts.set('A.md','https://new.example');
    equal((await next.patchMarkdownPaths(['A.md'])).outcome,'patched','Current canonical owner committed');
    unblock();await restore;ok(!next.semanticRelationSource(next.get('A.md')).page.neighbours.has('https://old.example'),'Late old URL cache cannot replace current same-stat owner');
    ok(next.getNeighborhood('A.md').children.some(x=>x.page.path==='https://new.example'),'Committed URL remains visible');
    equal(next.getUrlIndexProgress().reads,0,'Empty private lifetime does not duplicate canonical acquired read');return true;
  }finally{unblock?.();next?.destroy();o.close();}
})()`));

test('known same-object property edit refreshes URL incidence without body rereads', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v3-url-inplace-property');const{f,index}=o;let unblock;
  try{
    f.add('Only.md','',{Child:'https://obsidian.md/old'});await index.startBackgroundUrlIndex();
    const reads=index.getUrlIndexProgress().reads,cache=f.metadata.get('Only.md');
    const hold=new Promise(r=>unblock=r);index.urlPublicationLane=index.urlPublicationLane.then(()=>hold);
    cache.frontmatter.Child='[New site](https://obsidian.md/new)';o.bump();index.refreshVisibleHostMetadataPreviews('Only.md',0);
    ok(!index.getUrlIndexProgress().complete,'Known changed property retires complete URL negative proof immediately');
    unblock();await index.urlOwnerTasks.get('Only.md');
    ok(index.getUrlIndexProgress().complete,'Current replacement closes discovery after publication');
    ok(!index.getNeighborhood('Only.md').children.some(x=>x.page.path==='https://obsidian.md/old'),'Old property incidence retired');
    ok(index.getNeighborhood('https://obsidian.md/new').parents.some(x=>x.page.path==='Only.md'),'Current in-place property discovered');
    equal(index.getUrlIndexProgress().reads,reads,'Compact current body reused');return true;
  }finally{unblock?.();o.close();}
})()`));

test('mixed nested URL property payloads and shared YAML values preserve full lexical provenance on warm reopen', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v3-url-mixed-property');const{f,index}=o;let next;
  try{
    const raw='[Obsidian home](https://Obsidian.md/slug)',shared={label:raw,internal:'[[Unrelated]]',flag:true,number:2};
    const mixed=['plain',shared,null,shared,['nested',raw]],properties={Description:'nonURL first',Child:mixed,Unrelated:'private unrelated property'};
    f.add('Only.md','',properties);await index.startBackgroundUrlIndex();
    const lexical=JSON.stringify(mixed),before=index.evidenceBetween('Only.md','https://obsidian.md/slug');
    ok(before.some(x=>x.sourceKind==='frontmatter-ontology'&&x.rawValue===lexical&&x.fieldName==='Child'),'Whole mixed field lexical payload and genuine field retained');
    const rows=[];await index.indexedDb.readUrlOwners(async records=>{rows.push(...records);},()=>true);
    const row=rows.find(r=>r.path==='Only.md');equal(JSON.stringify(row.frontmatter.Child),lexical,'Cache retains nested shape, internal members and repeated values');
    ok(!('Description'in row.frontmatter)&&!('Unrelated'in row.frontmatter),'Unrelated fields omitted');
    index.destroy();f.metadata.delete('Only.md');next=new sourceModules.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);
    await next.restoreUrlIndex();const restored=next.evidenceBetween('Only.md','https://obsidian.md/slug');
    equal(restored.map(x=>[x.sourceKind,x.fieldName,x.rawValue]),before.map(x=>[x.sourceKind,x.fieldName,x.rawValue]),'Cold and cached provenance exact');
    equal(next.getUrlIndexProgress().reads,0,'Unchanged nested property owner never rereads body');return true;
  }finally{next?.destroy();o.close();}
})()`));

test('equal-stat edit during awaited URL cache write cannot persist stale facts on warm restart', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-cache-write-race');const{f,index}=o;let next,unblock;
  try{
    f.add('A.md','https://obsidian.md');let entered;const held=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r);
    const put=index.indexedDb.putUrlOwners.bind(index.indexedDb);let first=true;
    index.indexedDb.putUrlOwners=async records=>{if(first){first=false;entered();await hold;}return put(records);};
    const scan=index.startBackgroundUrlIndex();await held;
    const file=f.app.vault.getFileByPath('A.md'),state=index.sourceAcquisition.state(file),revision=state.revision;
    const flags=[state.dirty,state.bodyDirty,state.created];
    ok(index.sourceAcquisition.getBodyCacheRequest(file)?.inputToken,'Completed full parse is initially shareable');
    f.texts.set('A.md','');void index.refreshUrlOwner('A.md');
    ok(!index.sourceAcquisition.getBodyCacheRequest(file)?.inputToken,'Explicit URL change retires prior sharing without a Vault event');
    equal(state.revision,revision,'URL parser retirement does not fabricate a source event');
    equal([state.dirty,state.bodyDirty,state.created],flags,'Source dirty and created masks stay independent');
    unblock();await scan;
    while(index.urlOwnerTasks.size)await Promise.all([...index.urlOwnerTasks.values()]);
    ok(!index.getNeighborhood('https://obsidian.md')?.parents.length,'Live superseded URL incidence retires');index.destroy();
    next=new sourceModules.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);
    await next.startBackgroundUrlIndex();ok(!next.get('https://obsidian.md'),'Stale equal-stat URL cache cannot resurrect on warm reopen');
    equal(next.getUrlIndexProgress().reads,0,'Replacement zero-URL owner remains reusable');return true;
  }finally{unblock?.();next?.destroy();o.close();}
})()`));


test('independent URL policy replay uses cached facts and current ontology without native rereads', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-policy');const{f,index}=o;
  try{
    f.add('Only.md','',{Child:'https://obsidian.md/slug'});await index.startBackgroundUrlIndex();
    ok(index.getNeighborhood('https://obsidian.md/slug').parents.some(x=>x.page.path==='Only.md'),'Original child property');
    const reads=index.getUrlIndexProgress().reads;
    o.settings.hierarchy.children=[];o.settings.hierarchy.parents.push('Child');index.invalidateSemanticPolicy();
    await index.refreshSemanticSettings();await index.urlPublicationLane;
    ok(index.getNeighborhood('https://obsidian.md/slug').children.some(x=>x.page.path==='Only.md'),'Current parent property replaces old role');
    ok(!index.getNeighborhood('https://obsidian.md/slug').parents.some(x=>x.page.path==='Only.md'),'Old ontology incidence retired');
    equal(index.getUrlIndexProgress().reads,reads,'Policy replay does not read Markdown');ok(!index.getUrlIndexProgress().active,'Recompiled lane settles truthfully');return true;
  }finally{o.close();}
})()`));


test('dense URL cache restoration pages obey byte and count admission and consume outside transactions', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-dense-pages');const{index}=o;
  try{
    const projection='https://obsidian.md/'+ 'x'.repeat(300000);
    const owners=[];for(let n=0;n<5;n++)owners.push({path:'Dense'+n+'.md',mtime:1,size:1,urls:[],inlineFieldOccurrences:[],frontmatter:{Child:projection}});
    owners.push({path:'Huge.md',mtime:1,size:1,urls:[],inlineFieldOccurrences:[],frontmatter:{Child:projection.repeat(5)}});
    ok(await index.indexedDb.putUrlOwners(owners),'Dense cache seeded');
    let pageCount=0,total=0,hugeAlone=false;
    ok(await index.indexedDb.readUrlOwners(async records=>{
      pageCount++;total+=records.length;
      const chars=records.reduce((n,r)=>n+JSON.stringify(r).length,0);
      ok(records.length<=64,'Count admission retained');
      ok(chars*2<=2097152 || records.length===1,'Byte admission retained; one oversized owner alone');
      if(records.some(r=>r.path==='Huge.md'))hugeAlone=records.length===1;
      const db=await index.indexedDb.open();
      await new Promise((resolve,reject)=>{const tx=db.transaction('urlOwners','readwrite');tx.objectStore('urlOwners').get('Dense0.md');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
    },()=>true),'Cursor restoration completes');
    equal(total,6,'No page-boundary loss or duplicates');ok(pageCount>=3,'Dense owners span bounded pages');ok(hugeAlone,'Oversized owner delivered alone');return true;
  }finally{o.close();}
})()`));


test('unload releases queued URL readers without starting reads behind a hung native operation', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-queued-unload');const{f,index}=o;let unblock;
  try{
    for(let n=0;n<7;n++)f.add('Owner'+n+'.md','https://obsidian.md');
    let admitted=0,entered;const full=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r);
    const read=f.app.vault.cachedRead;f.app.vault.cachedRead=async file=>{admitted++;if(admitted===6)entered();await hold;return read(file);};
    const tasks=[...f.files.keys()].map(path=>index.refreshUrlOwner(path));await full;
    equal(index.urlReadWaiters.length,1,'Seventh owner queued');index.destroy();await tasks[6];
    equal(admitted,6,'Unload does not admit another native read');equal(index.urlReadWaiters.length,0,'Queue released while active reads remain held');
    unblock();await Promise.all(tasks);equal(index.urlReadActive,0,'Admission accounting settles');equal(index.urlReadBytes,0,'Byte reservations released');return true;
  }finally{unblock?.();o.close();}
})()`));

test('URL cache writer rechecks owner fence after delayed open and cannot resurrect stale facts after unload', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-open-fence');const{f,index}=o;let next,unblock;
  try{
    f.add('A.md','');const cache=index.indexedDb;let current=true,entered;
    const record={path:'A.md',mtime:1,size:0,urls:[{url:'https://obsidian.md'}],inlineFieldOccurrences:[],frontmatter:{}};
    const db=await cache.open(),open=cache.open.bind(cache),held=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r);let first=true;
    cache.open=async()=>{if(first){first=false;entered();await hold;return db;}return open();};
    const write=cache.putUrlOwners([record],()=>current);await held;current=false;await cache.deleteUrlOwner('A.md');index.destroy();unblock();
    equal(await write,false,'Delayed writer refuses a retired owner before transaction admission');
    next=new sourceModules.GraphIndex({app:f.app,settings:o.settings,getIndexSourceRevision:()=>0},f.app);
    await next.restoreUrlIndex();ok(!next.get('https://obsidian.md'),'Reopen cannot resurrect a stale equal-stat owner');return true;
  }finally{unblock?.();next?.destroy();o.close();}
})()`));


test('canonical URL identity survives independent progressive discovery in Eager and On demand', async()=>scenario(`(async()=>{
  for(const mode of ['eager','on-demand']){
    const o=await onDemandFixture('v2-url-public-identity-'+mode,{indexingMode:mode});const{f,index}=o;let unblock,release;
    try{
      const a=f.add('A.md','[Original](https://Obsidian.md/slug)');f.add('B.md','https://obsidian.md/slug');f.add('C.md','https://obsidian.md/slug');
      await index.initializeOnDemandBaseline();await index.patchMarkdownPaths(['A.md'],{useDurableCache:true});
      const path='https://obsidian.md/slug',canonical=index.state.pages.get(path);
      ok(index.get('https://Obsidian.md/slug')===canonical,'Public get preserves main graph canonical identity');
      let entered;const held=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r),read=f.app.vault.cachedRead;
      f.app.vault.cachedRead=async file=>{if(file.path==='B.md'){entered();await hold;}return read(file);};
      const scan=index.startBackgroundUrlIndex();await held;await index.urlOwnerTasks.get('C.md');await index.urlPublicationLane;
      // Background discovery is now displayed in stable batches. Explicit navigation exposes
      // the freshest available batch while retaining the original canonical identity assertions.
      release=index.acquireSemanticDemand(path);
      ok(index.get(path)===canonical,'Discovery never replaces public identity');
      ok(index.semanticRelationSource(index.get(path)).page.neighbours.has('C.md'),'Public semantic URL incidence updates progressively');
      ok(index.getNeighborhood(path).parents.some(x=>x.page.path==='C.md'),'Semantic projection also progresses');
      unblock();await scan;
      ok(index.allPages().find(p=>p.path===path)===canonical,'Enumeration preserves same identity');
      ok(index.search('Original',10).find(p=>p.path===path)===canonical,'URL alias search returns public identity');
      for(const page of index.state.pages.values())for(const relation of page.neighbours.values())
        ok(relation.target===index.get(relation.target.path),'Core published relation target remains canonical');
      f.texts.set('A.md','');a.stat.mtime++;await index.refreshUrlOwner('A.md');
      ok(!index.semanticRelationSource(index.get(path)).page.neighbours.has('A.md'),'URL semantic incidence drops a stale owner');
      ok(!index.getNeighborhood('A.md').children.some(x=>x.page.path===path),'Note projection drops stale cached incidence');
    }finally{unblock?.();release?.();o.close();}
  }
  return true;
})()`));

test('settled URL owner deletion closes progress and reports pending retirement truthfully', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-delete-progress');const{f,index}=o;let unblock;
  try{
    f.add('A.md','https://obsidian.md');f.add('B.md','https://obsidian.md');await index.startBackgroundUrlIndex();
    const hold=new Promise(r=>unblock=r);index.urlPublicationLane=index.urlPublicationLane.then(()=>hold);
    f.files.delete('B.md');const retirement=index.refreshUrlOwner('B.md');
    ok(index.getUrlIndexProgress().active,'Pending deletion is active work');ok(!index.getUrlIndexProgress().complete,'Deletion awaits current publication');
    unblock();await retirement;
    ok(index.getUrlIndexProgress().complete,'Surviving current URL owners close discovery');ok(!index.getUrlIndexProgress().active,'No forever-active settled deletion');
    equal(index.gateStats(index.get('https://obsidian.md')).top.visibleCount,1,'Only surviving referrer counted');return true;
  }finally{unblock?.();o.close();}
})()`));


test('ordinary source publication retires stale URL closure and reuses its acquired body', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-ordinary-publication',{indexingMode:'eager'});const{f,index}=o;let unblock;
  try{
    const a=f.add('A.md','https://old.example/slug');f.add('B.md','https://old.example/slug');
    await index.initializeOnDemandBaseline();await index.patchMarkdownPaths(['A.md'],{useDurableCache:true});await index.startBackgroundUrlIndex();
    ok(index.getUrlIndexProgress().complete,'Initial private discovery is closed');const reads=index.getUrlIndexProgress().reads;
    let committed;const atCommit=new Promise(r=>committed=r),hold=new Promise(r=>unblock=r);
    index.urlPublicationLane=index.urlPublicationLane.then(()=>hold);
    const publish=index.publishIncrementalFile;index.publishIncrementalFile=(commit,swap)=>{publish(commit,swap);committed();};
    f.texts.set('A.md','https://repeat.example/path');a.stat.mtime++;
    const patch=index.withForegroundPriority(()=>index.patchMarkdownPaths(['A.md']),2);await atCommit;
    ok(!index.getUrlIndexProgress().complete,'Ordinary publication invalidates the stale global URL closure synchronously');
    equal(index.evidenceBetween('https://repeat.example','https://repeat.example/path').filter(e=>e.sourceKind==='url-origin').length,1,'New full-source origin evidence remains visible before private repair');
    ok(!index.getNeighborhood('A.md').children.some(x=>x.page.path==='https://old.example/slug'),'Retired private source incidence cannot reappear');
    ok(index.getNeighborhood('https://old.example/slug').parents.some(x=>x.page.path==='B.md'),'Still-current shared owner remains visible');
    equal((await Promise.race([patch,new Promise((_,reject)=>setTimeout(()=>reject(new Error('Foreground patch waited for lower-priority URL repair')),1500))])).outcome,'patched','Foreground patch completes while lower-priority URL publication remains held');
    ok(!index.getUrlIndexProgress().complete,'Independent repair is still truthfully pending');
    unblock();await index.urlOwnerTasks.get('A.md');
    equal(index.getUrlIndexProgress().reads,reads,'Repair reuses the body already acquired by the source publisher');
    ok(index.getUrlIndexProgress().complete,'URL closure settles after the committed owner repair');
    equal(index.evidenceBetween('https://repeat.example','https://repeat.example/path').filter(e=>e.sourceKind==='url-origin').length,1,'Canonical derived evidence remains idempotent');
    const retireHold=new Promise(r=>unblock=r);index.urlPublicationLane=index.urlPublicationLane.then(()=>retireHold);
    f.texts.set('A.md','');a.stat.mtime++;
    equal((await index.withForegroundPriority(()=>index.patchMarkdownPaths(['A.md']),2)).outcome,'patched','Final owner retirement also stays foreground-safe');
    ok(!index.get('https://repeat.example/path')&&!index.get('https://repeat.example'),'Unsupported private URL and origin disappear before asynchronous retirement');
    ok(!index.search('repeat.example').some(p=>p.url),'Unsupported private URL search entries disappear immediately');
    unblock();await index.urlOwnerTasks.get('A.md');ok(index.getUrlIndexProgress().complete,'Retirement repair settles');return true;
  }finally{unblock?.();o.close();}
})()`));


test('fully current Eager URL discovery avoids local count tokens while partial Eager retains them', async()=>scenario(`(async()=>{
  for(const full of [true,false]){
    const o=await onDemandFixture('v2-url-eager-tokens-'+full,{indexingMode:'eager'});const{f,index}=o;
    try{
      f.add('A.md','https://obsidian.md');const b=f.add('B.md','');
      if(full){delete index.sourceAcquisition.enableInventory;ok(await index.rebuild(),'Real complete graph publishes');ok(!index.usesLocalForeground(),'Complete Eager uses full graph');}
      else{await index.initializeOnDemandBaseline();ok(index.usesLocalForeground(),'Partial Eager uses local proofs');}
      await index.startBackgroundUrlIndex();equal(index.gateStats(index.get('https://obsidian.md')).top.visibleCount,1,'Initial URL count');
      if(full)equal(index.onDemandGateRevisions.size,0,'Full Eager discovery allocates no local tokens');else ok(index.onDemandGateRevisions.size>0,'Partial Eager discovery invalidates local proofs');
      f.texts.set('B.md','https://obsidian.md');b.stat.mtime++;await index.refreshUrlOwner('B.md');
      equal(index.gateStats(index.get('https://obsidian.md')).top.visibleCount,2,'Independent URL updates invalidate current counts in either strategy');
      if(full)equal(index.onDemandGateRevisions.size,0,'Full Eager update still allocates no local tokens');else ok(index.onDemandGateRevisions.has('B.md'),'Partial Eager owner has a revision token');
    }finally{o.close();}
  }
  return true;
})()`));

test('dense active URL alias preparation remains cooperative and cancels privately', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-dense-aliases',{indexingMode:'eager'});const{f,index}=o;
  try{
    delete index.sourceAcquisition.enableInventory;const a=f.add('A.md','');ok(await index.rebuild(),'Complete Eager graph');await index.startBackgroundUrlIndex();
    const dense=Array.from({length:10000},(_,n)=>'https://perf-'+n+'.example/path/'+n).join('\\n');
    f.texts.set('A.md',dense);a.stat.mtime++;a.stat.size=dense.length;
    index.fieldCache.set('A.md',{mtime:a.stat.mtime,body:sourceModules.parseBodyMetadata(dense)});
    let previous=performance.now(),gap=0;const timer=setInterval(()=>{const now=performance.now();gap=Math.max(gap,now-previous);previous=now;},1);
    try{equal((await index.patchMarkdownPaths(['A.md'])).outcome,'patched','Dense ordinary patch publishes');}finally{clearInterval(timer);}
    ok(gap<50,'Dense source patch with active private URL lane preserves 50ms timer bound: '+gap.toFixed(1));
    equal(index.onDemandGateRevisions.size,0,'Complete Eager retains no per-URL local count tokens');
    await index.urlOwnerTasks.get('A.md');equal(index.gateStats(index.get('A.md')).bottom.visibleCount,10000,'All URL relations remain available');
    const before=index.urlAliasOwners.size;let current=true;const cancellation=setTimeout(()=>{current=false;},0);
    const prepared=await index.prepareUrlAliasOwners('Cancelled.md',Array.from({length:10000},(_,n)=>({url:'https://cancel-'+n+'.example',label:'Label '+n})),()=>current);clearTimeout(cancellation);
    equal(prepared,null,'Cancellation retires private alias staging at a released slice');equal(index.urlAliasOwners.size,before,'Cancelled alias preparation publishes nothing');return true;
  }finally{o.close();}
})()`));

test('parent-only folder rename transfers current URL owners and cached property facts without rereads', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-url-folder-rename',{indexingMode:'eager'});const{f,index}=o;let next;
  try{
    delete index.sourceAcquisition.enableInventory;const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Old';folder.name='Old';folder.parent=root;
    const file=f.add('Old/A.md','https://obsidian.md',{Website:'[Property site](https://property.example/path)'});file.parent=folder;folder.children=[file];root.children=[folder];
    const folders=new Map([['Old',folder]]);f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:folders.get(path)??null;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??folders.get(path)??(path==='/'?root:null);
    ok(await index.rebuild(),'Known folder tree publishes');await index.startBackgroundUrlIndex();const reads=index.getUrlIndexProgress().reads;
    const text=f.texts.get(file.path);f.files.delete(file.path);f.texts.delete(file.path);f.metadata.delete(file.path);folders.delete('Old');
    folder.path='New';folder.name='New';folders.set('New',folder);file.path='New/A.md';f.files.set(file.path,file);f.texts.set(file.path,text);
    await index.withForegroundPriority(()=>index.renameFolder('Old',folder),2);
    while(index.urlOwnerTasks.size)await Promise.all([...index.urlOwnerTasks.values()]);await index.urlPublicationLane;
    equal(index.getUrlIndexProgress().reads,reads,'Known subtree move reuses acquired URL bodies');
    ok(!index.urlOwners.has('Old/A.md')&&index.urlOwners.has('New/A.md'),'URL owner keys move after parent-only event');
    equal(index.getNeighborhood('https://obsidian.md').parents.map(x=>x.page.path),['New/A.md'],'Body URL referrer follows moved path');
    equal(index.getNeighborhood('https://property.example/path').parents.filter(x=>!x.page.url).map(x=>x.page.path),['New/A.md'],'Cached property URL survives missing post-move metadata');
    ok(index.getUrlIndexProgress().complete&&!index.getUrlIndexProgress().active,'Moved ownership settles discovery');
    const records=[];await index.indexedDb.readUrlOwners(page=>{records.push(...page);return Promise.resolve();},()=>true);
    ok(!records.some(r=>r.path==='Old/A.md')&&records.some(r=>r.path==='New/A.md'&&r.frontmatter.Website.includes('Property site')),'Separate durable cache retires old path and preserves original property declaration');
    index.destroy();next=new sourceModules.GraphIndex({app:f.app,settings:{...o.settings,indexingMode:'on-demand'},getIndexSourceRevision:()=>0},f.app);
    await next.restoreUrlIndex();equal(next.getNeighborhood('https://property.example/path').parents.filter(x=>!x.page.url).map(x=>x.page.path),['New/A.md'],'Warm URL restore retains moved cached property incidence');return true;
  }finally{next?.destroy();o.close();}
})()`));


test('partial Eager hands over to genuine ready source scopes and retires late local owners', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('v2-eager-source-handover',{indexingMode:'eager'});const{f,index}=o;let release,unblock;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};f.add('A.md','Child:: [[B]]');f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    await index.initializeOnDemandBaseline();ok(index.usesLocalForeground(),'Missing source authority uses local foreground');
    let entered;const reached=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r),host=index.publishOnDemandHostScope.bind(index);let first=true;
    index.publishOnDemandHostScope=async(...args)=>{if(first){first=false;entered();await hold;}return host(...args);};
    release=index.acquireSemanticDemand('A.md');await reached;const reads=f.reads.length;
    await f.acquire();ok(await index.sourceAcquisition.reconcile(),'Real native inventory and authenticated source closure complete');
    ok(index.sourceAcquisition.hasSemanticDependencies(),'Actual durable authority ready');ok(!index.fullSnapshotFresh,'No fabricated whole-graph freshness');
    ok(!index.usesLocalForeground(),'Ready Eager uses the existing finite source owner');await index.ensureSemanticScope('A.md');
    const canonical=index.get('A.md');ok(index.semanticScopes.get('A.md')?.completePaths.has('A.md'),'Ready finite center proof published');
    ok(index.getNeighborhood('A.md').children.some(x=>x.page.path==='B.md'),'Ready body ontology preserved');
    unblock();await settleDemand(index);ok(index.get('A.md')===canonical,'Late local owner cannot replace ready source publication');
    equal(index.onDemandHostScopes.size,0,'No stale local evidence overlay');equal(f.reads.length,reads,'Handover performs no native body reads');
    equal(index.onDemandGateTasks.size,0,'No local supplement remains after ready handover');index.gateStats(index.get('B.md'));
    equal(index.onDemandGateTasks.size,0,'Source-ready Eager neighbor gates use finite source proof without local supplements');
    equal(f.reads.length,reads,'Ready neighbor gate query performs no native body reads');
    ok(!index.hasPendingSemanticPreparation(),'No stale local pending owner remains');return true;
  }finally{unblock?.();release?.();o.close();}
})()`));


test('displayed URL projection batches 300 owners and survives unrelated renders until controlled flush', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-url-300',{maxItemCount:300});const{f,index}=o;let release,unblockFirst,unblockLast;
  const timeout=window.setTimeout,clear=window.clearTimeout;let flush=null,flushId=987654;
  window.setTimeout=(callback,delay,...args)=>delay===5000?(flush=()=>callback(...args),flushId):timeout(callback,delay,...args);
  window.clearTimeout=id=>id===flushId?(flush=null):clear(id);
  try{
    for(let n=0;n<300;n++)f.add('Owner'+n+'.md','https://stable.example');
    await index.initializeOnDemandBaseline();let first,last;
    const firstReached=new Promise(r=>first=r),firstHeld=new Promise(r=>unblockFirst=r);
    const lastReached=new Promise(r=>last=r),lastHeld=new Promise(r=>unblockLast=r);
    const publish=index.publishUrlOwner.bind(index);let processed=0;
    index.publishUrlOwner=async(...args)=>{await publish(...args);processed++;if(processed===1){first();await firstHeld;}if(processed===299){last();await lastHeld;}};
    release=index.acquireSemanticDemand('https://stable.example');await firstReached;
    equal(index.getNeighborhood('https://stable.example').parents.length,1,'First useful requested URL result publishes promptly');
    unblockFirst();await lastReached;
    equal(index.urlState.pages.get('https://stable.example').neighbours.size,299,'Working acquisition progresses internally');
    index.notifyPresentation();index.relationViewCache=new WeakMap();
    equal(index.getNeighborhood('https://stable.example').parents.length,1,'Unrelated render and cache miss cannot leak intermediate URL owners');
    ok(flush,'A five-second maximum window is scheduled');flush();
    equal(index.getNeighborhood('https://stable.example').parents.length,299,'Controlled window exposes one coherent batch');
    unblockLast();ok(await index.urlBackgroundTask,'Discovery completes');
    equal(index.gateStats(index.get('https://stable.example')).top.visibleCount,300,'Completion flushes the final owner immediately');
    equal(index.evidenceBetween('Owner299.md','https://stable.example').length,1,'Final provenance retained');
    ok(index.getUrlPublicationDiagnostics().flushes<=4,'Hundreds of owners produce only bounded visible flushes');
    equal(index.getUrlPublicationDiagnostics().pendingPaths,0,'Final batch drained');return true;
  }finally{window.setTimeout=timeout;window.clearTimeout=clear;unblockFirst?.();unblockLast?.();release?.();o.close();}
})()`));

test('Eager retains coherent local incidence while durable handover publication is held', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-eager-handover',{indexingMode:'eager'});const{f,index}=o;let release,unblock;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    f.add('A.md','Child:: [[B]]');f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    await index.initializeOnDemandBaseline();release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    equal(index.getNeighborhood('A.md').children.map(x=>x.page.path),['B.md'],'Coherent local graph already visible');
    let entered;const reached=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r),prepare=index.prepareSemanticScope.bind(index);
    index.prepareSemanticScope=async(...args)=>{entered();await hold;return prepare(...args);};
    await f.acquire();const reconcile=index.sourceAcquisition.reconcile();await reached;
    ok(index.sourceAcquisition.hasSemanticDependencies(),'Real durable source authority closes before its paused P4 tail');
    const catalog=await new sourceModules.GraphBuilder(index.plugin,f.app,index.fieldCache,index.metadataParser,index.indexedDb,()=>true,new Map(),index.sourceAcquisition).buildSourceNodeCatalog();
    ok(catalog,'Real source-backed node vocabulary prepared');index.publishRestoredState(catalog,null,false,false);
    ok(!index.usesLocalForeground(),'Acquisition strategy transfers to durable owner');
    for(let n=0;n<3;n++){index.notifyPresentation();equal(index.getNeighborhood('A.md').children.map(x=>x.page.path),['B.md'],'Held replacement cannot erase the coherent local predecessor');}
    ok(index.getLocalHandoverDiagnostics().retainedScopes>0,'Read-only predecessor retained while preparing');
    f.metadata.set('A.md',{...f.metadata.get('A.md')});index.refreshVisibleHostMetadataPreviews('A.md');
    equal(index.getNeighborhood('A.md').children.map(x=>x.page.path),['B.md'],'Identity-only resolve wave retains physically-current predecessor');
    unblock();await index.ensureSemanticScope('A.md');await reconcile;
    equal(index.getNeighborhood('A.md').children.map(x=>x.page.path),['B.md'],'Certified replacement switches atomically without navigation');
    equal(index.getLocalHandoverDiagnostics().retainedScopes,0,'Successful center switch retires its fallback');return true;
  }finally{unblock?.();release?.();o.close();}
})()`));


test('URL foreground replacement flushes pending growth and unload cancels its timer', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-url-foreground');const{f,index}=o;let callback=null;
  const timeout=window.setTimeout,clear=window.clearTimeout;let cleared=0,events=0;
  window.setTimeout=(work,delay,...args)=>delay===5000?(callback=()=>work(...args),987655):timeout(work,delay,...args);
  window.clearTimeout=id=>id===987655?(cleared++):clear(id);
  try{
    const a=f.add('A.md','https://old.example'),b=f.add('B.md','https://batch.example');
    const body=sourceModules.parseBodyMetadata;
    await index.publishUrlOwner(a,body(f.texts.get(a.path)),0,undefined,true);
    ok(index.getUrlPublicationDiagnostics().timerPending,'Background batch timer admitted');
    await index.refreshUrlOwner('B.md',false);
    equal(index.getNeighborhood('https://batch.example').parents.map(x=>x.page.path),['B.md'],'Explicit current-source update flushes immediately');
    equal(index.getUrlPublicationDiagnostics().pendingPaths,0,'Foreground drains accumulated background growth');
    f.texts.set('A.md','https://new.example');a.stat.mtime++;await index.refreshUrlOwner('A.md');
    ok(!index.get('https://old.example'),'Foreground removal retires unsupported old URL immediately');
    equal(index.getNeighborhood('https://new.example').parents.map(x=>x.page.path),['A.md'],'Foreground new URL visible without window wait');
    const c=f.add('C.md','https://late.example');await index.publishUrlOwner(c,body(f.texts.get(c.path)),0,undefined,true);
    ok(index.getUrlPublicationDiagnostics().timerPending,'Another background window pending');
    index.subscribePresentation(()=>events++);index.destroy();const before=events;callback?.();
    equal(events,before,'Retired timer cannot publish after unload');ok(cleared>=2,'Flush and unload explicitly cancel timers');
    equal(index.getUrlPublicationDiagnostics().pendingPaths,0,'Unload releases touched owner/page sets');return true;
  }finally{window.setTimeout=timeout;window.clearTimeout=clear;o.close();}
})()`));

test('failed durable handover retains local read proof but a newer edit retires it immediately', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-eager-failure',{indexingMode:'eager'});const{f,index}=o;let release;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    const a=f.add('A.md','Child:: [[B]]');f.add('B.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
    await index.initializeOnDemandBaseline();release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    const prepare=index.sourceAcquisition.prepareRequestedNeighborhood.bind(index.sourceAcquisition);
    index.sourceAcquisition.prepareRequestedNeighborhood=async()=>({outcome:'pending',reason:'dependency-pending'});
    await f.acquire();ok(await index.sourceAcquisition.reconcile(),'Genuine source authority ready');
    index.retryDemandedSemanticScopes();await index.ensureSemanticScope('A.md');
    equal(index.getNeighborhood('A.md').children.map(x=>x.page.path),['B.md'],'Missing replacement proof retains coherent read-only incidence');
    ok(index.getLocalHandoverDiagnostics().failures>0,'Unsuccessful handover recorded without forgetting fallback');
    index.sourceAcquisition.prepareRequestedNeighborhood=prepare;
    f.texts.set('A.md','');a.stat.mtime++;a.stat.size=0;f.app.metadataCache.resolvedLinks={'A.md':{}};o.bump();
    equal((await index.patchMarkdownPaths(['A.md'])).outcome,'patched','Current physical edit commits through normal source publisher');
    ok(!index.getNeighborhood('A.md').children.some(x=>x.page.path==='B.md'),'Newer source removal is not masked by retained predecessor');
    equal(index.getLocalHandoverDiagnostics().retainedScopes,0,'Edited predecessor certificate retired');return true;
  }finally{release?.();o.close();}
})()`));


test('foreground URL repair owns P2 after P1 release while held P3 keeps P4 paused', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-url-priorities');const{f,index}=o;let unblock,releaseP1,releaseP4;
  try{
    const a=f.add('A.md','https://old.example');f.add('B.md','https://inventory.example');await index.initializeOnDemandBaseline();
    let entered;const reached=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r),read=f.app.vault.cachedRead;
    f.app.vault.cachedRead=async file=>{if(file.path==='B.md'){entered();await hold;}return read(file);};
    const inventory=index.startBackgroundUrlIndex();await reached;await index.urlOwnerTasks.get('A.md');
    releaseP4=index.workScheduler.begin(4);let broad=false;const broadCheckpoint=index.workScheduler.checkpoint(4).then(()=>broad=true);
    releaseP1=index.workScheduler.begin(1);f.texts.set('A.md','https://current.example');a.stat.mtime++;let completed=false;
    let stagedPriority=null;const stage=index.prepareUrlAliasOwners.bind(index);
    index.prepareUrlAliasOwners=async(...args)=>{if(args[0]==='A.md'){stagedPriority=args[3];equal(index.getWorkPriorityDiagnostics().active[2],1,'Foreground stage owns P2 only after joining predecessor');}return stage(...args);};
    const edit=index.refreshUrlOwner('A.md').then(()=>completed=true);await new Promise(r=>setTimeout(r,0));
    ok(!completed,'Current-node P1 legitimately pauses visible-source P2');ok(!broad,'P3 inventory keeps full P4 paused');
    releaseP1();releaseP1=null;await edit;equal(stagedPriority,2,'Current owner compilation uses P2');
    equal(index.getNeighborhood('https://current.example').parents.map(x=>x.page.path),['A.md'],'Foreground current incidence flushed without batch delay');
    ok(!broad,'P4 remains paused while independent P3 native read is held');unblock();await inventory;await broadCheckpoint;
    ok(broad,'P4 resumes after P3 completion');return true;
  }finally{unblock?.();releaseP1?.();releaseP4?.();o.close();}
})()`));


test('an admitted stale URL read cancels before parsing and retries the current owner at P2', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-url-cancelled-inventory');const{f,index}=o;let unblock;
  try{
    const a=f.add('A.md','https://old.example');await index.initializeOnDemandBaseline();
    let entered;const reached=new Promise(r=>entered=r),hold=new Promise(r=>unblock=r),read=f.app.vault.cachedRead;
    let first=true;f.app.vault.cachedRead=async file=>{const text=await read(file);if(first){first=false;entered();await hold;}return text;};
    const inventory=index.startBackgroundUrlIndex();await reached;
    f.texts.set('A.md','https://current.example');a.stat.mtime++;a.stat.size=f.texts.get('A.md').length;
    const edit=index.refreshUrlOwner('A.md');unblock();await edit;await inventory;
    while(index.urlOwnerTasks.size)await Promise.all([...index.urlOwnerTasks.values()]);
    ok(!o.parses.includes('https://old.example'),'Retired native read never enters parser or compiler');
    equal(index.getNeighborhood('https://current.example').parents.map(x=>x.page.path),['A.md'],'Current replacement publishes urgently');
    ok(!index.get('https://old.example'),'Cancelled owner cannot leak an obsolete URL');
    equal(index.getUrlIndexProgress().complete,true,'Retry closes actual current owner coverage');
    equal(index.foregroundUrlOwners.size,0,'Settled owner releases foreground admission');return true;
  }finally{unblock?.();o.close();}
})()`));


test('partial source-backed Eager certifies only native folder top and bottom count proofs', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-eager-structural-counts',{indexingMode:'eager',showFolderNodes:true});const{f}=o;
  let index=o.index,release,unblock;
  try{
    const root=f.app.vault.getRoot(),parent=new ContributorFolder(),nested=new ContributorFolder();
    parent.path='Parent';parent.name='Parent';parent.parent=root;nested.path='Parent/Nested';nested.name='Nested';nested.parent=parent;
    const a=f.add('Parent/A.md',''),b=f.add('Parent/Nested/B.md',''),c=f.add('Parent/Nested/C.md','');a.parent=parent;b.parent=nested;c.parent=nested;
    nested.children=[b,c];parent.children=[a,nested];root.children=[parent];
    const folders=new Map([['Parent',parent],['Parent/Nested',nested]]);
    f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:folders.get(path)??null;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??folders.get(path)??(path==='/'||path===''?root:null);
    await f.acquire();ok(await f.acquisition.reconcile(),'Real durable neutral inventory prepared');
    delete index.sourceAcquisition.enableInventory;o.index.plugin.startupDiagnostics.processed=()=>{};
    ok(await index.rebuild(),'Real complete old-policy graph prepared');
    index.cancelPendingPersistence();ok(await index.persistIndexedDbSnapshot(index.snapshotPersistGeneration),'Real optional graph persisted');
    const settings={...o.settings,hierarchy:{...o.settings.hierarchy,rightFriends:['NewPolicy']},lastActivePath:'folder:Parent'};
    index.destroy();index=new sourceModules.GraphIndex({app:f.app,settings,getIndexSourceRevision:()=>0,startupDiagnostics:{mark:()=>{},count:()=>{},phase:()=>{},processed:()=>{},recordWork:/** Restart fixture retains the passive diagnostics interface. */()=>{}}},f.app);
    index.scheduleOrphanCleanup=()=>{};
    const hold=new Promise(r=>unblock=r);let entered;const reached=new Promise(r=>entered=r),checkpoint=index.sourceAcquisition.backgroundCheckpoint;
    index.sourceAcquisition.backgroundCheckpoint=async()=>{entered();await hold;await checkpoint?.();};
    release=index.acquireSemanticDemand('folder:Parent');
    const restore=await index.restorePersistedSnapshot(['folder:Parent']);ok(restore.restored,'Changed-policy native baseline restored');
    await reached;await settleDemand(index);
    ok(index.sourceBackedSemantics,'Actual restored old-policy cache retains source-backed strategy');
    ok(index.usesLocalForeground()&&!index.sourceAcquisition.hasSemanticDependencies(),'Local Eager remains usable during actual held inventory');
    const page=index.get('folder:Parent/Nested'),reads=f.reads.length;
    index.gateStats(page);while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    const gates=index.gateStats(page);equal(gates.top.visibleCount,1,'Exact native parent total');equal(gates.bottom.visibleCount,2,'Exact native child total');
    equal(gates.top.complete,true,'Current native parent proof is numerical');equal(gates.bottom.complete,true,'Current native child proof is numerical');
    equal(gates.left.complete,false,'Count-only membership never certifies semantic friend totals');equal(gates.right.complete,false,'Count-only membership never certifies semantic challenger totals');
    equal(f.reads.length,reads,'Count-only preparation never acquires Markdown bodies');
    ok(!index.isSemanticWriteReady(page.path,b.path),'Native structural count cover cannot authorize linking');
    settings.showPageNodes=false;index.gateStats(page);
    while(index.onDemandGateTasks.size)await Promise.all([...index.onDemandGateTasks.values()]);
    const hidden=index.gateStats(page);equal(hidden.bottom.visibleCount,0,'Visibility change retires the former child-count certificate');
    equal(hidden.bottom.complete,true,'Replacement native cover certifies the new visibility policy');
    equal(hidden.left.complete,false,'Visibility refresh still cannot certify semantic totals');
    equal(f.reads.length,reads,'Visibility-specific structural repair remains body-free');
    return true;
  }finally{unblock?.();release?.();index.destroy();f.close();}
})()`));


for (const progressive of [false, true]) for(const lateEvent of [false,true]) test('complete Eager publication outranks an earlier sparse host preview ('+ (progressive ? 'progressive' : 'atomic') + (lateEvent ? ', late host event' : '') +')', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-full-preview-'+${JSON.stringify(progressive)}+'-'+${JSON.stringify(lateEvent)},{indexingMode:'eager'});const{f,index}=o;let restoreBuild;
  try{
    delete index.sourceAcquisition.enableInventory;
    f.add('A.md','Child:: [[C]]',{Child:'[[B]]'});f.add('B.md','');f.add('C.md','');
    o.bump();await index.publishHostMetadataPreview('A.md');
    ok(index.hostPreviewScopes.has('A.md'),'A real sparse host preview is published before full work');
    ok(index.hostPreviewSettings.has(index.get('A.md')),'Reader initially selects the preview');
    if(${JSON.stringify(lateEvent)}){
      const method=${JSON.stringify(progressive)}?'patchMarkdownFiles':'build',proto=sourceModules.GraphBuilder.prototype;
      const build=proto[method];let changed=false;
      /** Deliver one host observation after source preparation but before presentation capture. */
      proto[method]=async function(...args){const result=await build.apply(this,args);if(!changed){changed=true;o.bump();}return result;};
      /** Restore the production builder even when a lifetime assertion fails. */
      restoreBuild=()=>{proto[method]=build;};
    }
    const built=${JSON.stringify(progressive)} ? await index.rebuildProgressively(['A.md']) : await index.rebuild();
    ok(built,'Real complete graph publishes');
    equal(index.hasCurrentCanonicalCenter('A.md'),!${JSON.stringify(lateEvent)},'Build certifies only its captured source epoch');
    if(${JSON.stringify(lateEvent)})ok(index.hostPreviewSettings.has(index.get('A.md')),'Newer host observation is not prematurely replaced');
    let acknowledged=false;const stop=index.subscribePresentation(()=>{acknowledged=index.get('A.md')===index.state.pages.get('A.md');});
    index.acknowledgeHostPresentation();stop();
    if(${JSON.stringify(lateEvent)})ok(acknowledged,'Drained current host observation publishes the reader switch');
    ok(index.hasCurrentCanonicalCenter('A.md'),'Complete source/settings observation is current');
    ok(index.get('A.md')===index.state.pages.get('A.md'),'Current complete page outranks the old sparse preview');
    equal(index.getNeighborhood('A.md').children.map(x=>x.page.path).sort(),['B.md','C.md'],'Body-only relation survives without navigation workaround');
    for(const gate of Object.values(index.gateStats(index.get('A.md'))))ok(gate.complete!==false,'Full-ready gates are numerical');
    const reads=f.reads.length;await index.publishHostMetadataPreview('A.md');
    ok(index.get('A.md')===index.state.pages.get('A.md'),'Later preview request cannot downgrade complete page');
    equal(f.reads.length,reads,'Navigation selection acquires no note body');return true;
  }finally{restoreBuild?.();o.close();}
})()`));


for(const variant of ['ordinary','same-stat','released','cancelled']) test('visible inverse ontology edits behind the startup cursor publish before the unrelated tail without navigation ('+variant+')', async()=>scenario(`(async()=>{
  const variant=${JSON.stringify(variant)};
  const M=sourceModules,o=await onDemandFixture('ordinary-ontology-edit-held-tail',{indexingMode:'eager'}),{f,index}=o;
  let release,unblockPause,unblockTail,building;
  const read=f.app.vault.read,cachedRead=f.app.vault.cachedRead;
  try{
    delete index.sourceAcquisition.enableInventory;
    const a=f.add('A.md','',{Child:'[[B]]'}),b=f.add('B.md','');
    for(let n=0;n<9;n++)f.add('Idle'+n+'.md','');f.add('Pause.md','');f.add('Tail.md','');
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'B.md':{}};
    let pauseEntered,tailEntered;const pauseReady=new Promise(resolve=>pauseEntered=resolve),pauseGate=new Promise(resolve=>unblockPause=resolve);
    const tailReady=new Promise(resolve=>tailEntered=resolve),tailGate=new Promise(resolve=>unblockTail=resolve);
    const heldRead=original=>async file=>{if(file.path==='Pause.md'){pauseEntered();await pauseGate;}if(file.path==='Tail.md'){tailEntered();await tailGate;}return original.call(f.app.vault,file);};
    f.app.vault.read=heldRead(read);f.app.vault.cachedRead=heldRead(cachedRead);
    ok(await index.initializeOnDemandBaseline(['A.md']),'Real startup baseline');
    building=index.rebuildProgressively(['A.md']);await pauseReady;
    release=index.acquireSemanticDemand('A.md');await settleDemand(index);
    const relation=()=>{const n=index.getNeighborhood('A.md');return [...n.parents,...n.children,...n.leftFriends,...n.rightFriends].find(row=>row.page.path==='B.md');};
    equal(relation()?.role,'child','Initial YAML Child is displayed');
    // Both sources have passed the actual progressive cursor. Deliver normal host observations,
    // then use the existing visible refresh owner while unrelated source ingestion stays held.
    f.texts.set('B.md','Parent:: [[A]]');if(variant!=='same-stat')b.stat.mtime++;f.app.metadataCache.resolvedLinks['B.md']={'A.md':1};
    f.app.vault.trigger('modify',b);f.app.metadataCache.trigger('changed',b);o.bump();index.refreshVisibleHostMetadataPreviews('B.md',0);
    f.metadata.set('A.md',{frontmatter:{},links:[]});if(variant!=='same-stat')a.stat.mtime++;f.app.metadataCache.resolvedLinks['A.md']={};
    f.app.vault.trigger('modify',a);f.app.metadataCache.trigger('changed',a);o.bump();index.refreshVisibleHostMetadataPreviews('A.md',1);
    await index.refreshVisibleMarkdownPath('B.md');await index.refreshVisibleMarkdownPath('A.md');await settleDemand(index);
    await index.refreshVisibleMarkdownPath('B.md');await index.refreshVisibleMarkdownPath('B.md');await settleDemand(index);
    ok(index.building,'Unrelated background tail remains pending');
    if(variant==='released'){release();release=null;}
    if(variant==='cancelled'){index.cancelRebuild();unblockPause();ok(!(await building),'Cancelled producer cannot continue');equal(f.reads.filter(path=>['A.md','B.md'].includes(path)).length,2,'Cancellation reads no queued edit');ok(!index.progressiveVisibleRefresh,'Cancelled producer releases admission');return true;}
    // Finish only the already-admitted unrelated source. The same progressive writer must patch
    // the queued visible owners at its next transaction boundary, before starting the held tail.
    unblockPause();await tailReady;
    await settleDemand(index);
    if(variant==='released'){equal(f.reads.filter(path=>['A.md','B.md'].includes(path)).length,2,'Released views do not acquire queued bodies');return true;}
    equal(relation()?.relationType,M.RelationType.DEFINED,'Committed ordinary inverse field must not remain inferred');
    equal(relation()?.role,'child','B Parent A is A Child B without a pair declaration');
    equal(relation()?.typeDefinition,'parent','Current authored field replaces the removed YAML declaration');
    ok(index.building,'Unrelated tail is still held');
    equal(f.reads.filter(path=>path==='A.md').length,2,'Only the initial and changed center bodies are read');
    equal(f.reads.filter(path=>path==='B.md').length,2,'Only the initial and changed inverse-owner bodies are read');
    for(let n=0;n<9;n++)equal(f.reads.filter(path=>path==='Idle'+n+'.md').length,1,'Completed unrelated sources are not restarted');
    equal(index.semanticDemandCounts.get('A.md'),1,'No navigation was needed to adopt committed ontology');return true;
  }finally{f.app.vault.read=read;f.app.vault.cachedRead=cachedRead;unblockPause?.();unblockTail?.();release?.();index.destroy();await building?.catch(()=>{});f.close();}
})()`));

for(const reciprocal of [false,true]) test('stationary local center adopts late ontology before the progressive indexing tail completes ('+(reciprocal?'changed role':'same role')+')', async()=>scenario(`(async()=>{
  const M=sourceModules,o=await onDemandFixture('late-progressive-ontology-'+${JSON.stringify(reciprocal)},{indexingMode:'eager'}),{f,index}=o;
  let release,unblockBackground,unblockTail,building,stop;
  const prototype=M.GraphBuilder.prototype,patch=prototype.patchMarkdownFiles,read=f.app.vault.read,cachedRead=f.app.vault.cachedRead;
  const wait=async(label,predicate)=>{const until=Date.now()+8000;while(!predicate()){if(Date.now()>until)throw Error(label+' '+JSON.stringify({reads:f.reads,local:index.onDemandHostScopes.size,tasks:index.onDemandTasks.size,previews:index.onDemandPreviewTasks.size,work:index.getWorkPriorityDiagnostics(),canonicalParent:index.state.pages.get('A.md')?.neighbours.get('B.md')?.parentType}));await new Promise(resolve=>setTimeout(resolve,0));}};
  try{
    delete index.sourceAcquisition.enableInventory;
    f.add('A.md',${JSON.stringify(reciprocal?'[[B]]':'')});f.add('B.md','Child:: [[A]]');
    for(let n=0;n<9;n++)f.add('Idle'+n+'.md','');f.add('Tail.md','');
    f.app.metadataCache.resolvedLinks=${JSON.stringify(reciprocal?{'A.md':{'B.md':1},'B.md':{'A.md':1}}:{'B.md':{'A.md':1}})};
    let backgroundEntered,tailEntered,tailReached=false;
    const backgroundReady=new Promise(resolve=>backgroundEntered=resolve),backgroundGate=new Promise(resolve=>unblockBackground=resolve);
    const tailReady=new Promise(resolve=>tailEntered=resolve),tailGate=new Promise(resolve=>unblockTail=resolve);
    // Keep the real first publication, per-file commits and ten-file notification batching.
    let firstBackground=true;
    prototype.patchMarkdownFiles=async function(state,files,options){
      if(options?.publishFileCommit&&firstBackground){firstBackground=false;backgroundEntered();await backgroundGate;}
      return patch.call(this,state,files,options);
    };
    const heldRead=original=>async file=>{if(file.path==='Tail.md'){tailReached=true;tailEntered();await tailGate;}return original.call(f.app.vault,file);};
    f.app.vault.read=heldRead(read);f.app.vault.cachedRead=heldRead(cachedRead);
    ok(await index.initializeOnDemandBaseline(['A.md']),'Real local baseline precedes progressive ingestion');
    building=index.rebuildProgressively(['A.md']);
    await Promise.race([backgroundReady,building.then(()=>{throw Error('Expected real progressive background admission');})]);
    release=index.acquireSemanticDemand('A.md');
    await wait('Finite local center cover did not publish',()=>index.onDemandHostScopes.has('A.md'));
    const relation=()=>{const n=index.getNeighborhood('A.md');return [...n.parents,...n.children,...n.leftFriends,...n.rightFriends].find(row=>row.page.path==='B.md');};
    equal(relation()?.relationType,M.RelationType.INFERRED,'Real native links initially show an inferred relationship');
    equal(relation()?.role,${JSON.stringify(reciprocal?'left':'parent')},'Initial ordinary-link role is genuine');
    let observedDefined=false;stop=index.subscribe(()=>{if(relation()?.relationType===M.RelationType.DEFINED)observedDefined=true;});
    unblockBackground();await wait('Actual progressive tail did not arrive',()=>tailReached);await tailReady;
    equal(index.state.pages.get('A.md').neighbours.get('B.md').parentType,M.RelationType.DEFINED,'Real body ontology committed before the unrelated tail');
    equal(relation()?.relationType,M.RelationType.DEFINED,'Stationary center must adopt the committed ontology without navigation or full-build completion');
    equal(relation()?.role,'parent','The compiled role reaches the stationary view');
    ok(observedDefined,'The actual progressive notification exposes the defined relationship');
    equal(relation()?.typeDefinition,'child','The normalized ontology definition reaches the displayed relationship');
    equal(index.semanticDemandCounts.get('A.md'),1,'The same demand stays active without navigating away');
    ok(index.building,'Unrelated background indexing is still held, not complete');
    equal(f.reads.filter(path=>path==='A.md').length,1,'Refreshing the cover does not reread the center');
    equal(f.reads.filter(path=>path==='B.md').length,1,'The late owner is read once by its original producer');
    return true;
  }finally{
    prototype.patchMarkdownFiles=patch;f.app.vault.read=read;f.app.vault.cachedRead=cachedRead;
    stop?.();unblockBackground?.();unblockTail?.();release?.();index.destroy();await building?.catch(()=>{});f.close();
  }
})()`));

test('progressive full coverage retires partial relation views on retained page identities', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-progressive-count-coverage',{indexingMode:'eager'});const{f,index}=o;let stop;
  try{
    delete index.sourceAcquisition.enableInventory;f.add('A.md','Child:: [[B]]');f.add('B.md','');
    await index.initializeOnDemandBaseline(['A.md']);let partial=0;
    stop=index.subscribe(()=>{const page=index.get('A.md');if(page&&index.gateStats(page).bottom.complete===false)partial++;});
    ok(await index.rebuildProgressively(['A.md']),'Real progressive compiler completes');stop();stop=null;
    ok(partial>0,'Partial coverage was actually cached before completion');
    ok(index.gateStats(index.get('A.md')).bottom.complete!==false,'Final coverage invalidates cached partial proof');
    equal(index.gateStats(index.get('A.md')).bottom.visibleCount,1,'Exact final child count');return true;
  }finally{stop?.();o.close();}
})()`));


for (const missNumber of [1,2]) test('background body miss '+missNumber+' reuses queued foreground input at native admission', async()=>scenario(`(async()=>{
  const o=await onDemandFixture('stable-body-miss-preemption-'+${missNumber},{indexingMode:'eager'});const{f,index}=o;let unblockMiss,unblockForeground,unblockWrites,background,foreground;
  try{
    const a=f.add('A.md','');f.add('B.md','');await f.acquire();f.acquisition.close();
    a.stat.mtime++;f.texts.set('A.md','Child:: [[B]]');await index.initializeOnDemandBaseline(['A.md']);
    const source=index.sourceAcquisition,cache=index.indexedDb,read=cache.getBodies.bind(cache);let first=true,missReached,misses=0;
    const put=cache.putBodies.bind(cache),writesHold=new Promise(r=>unblockWrites=r);
    /** Keep the actual foreground write-behind optional while native source acquisition can finish. */
    cache.putBodies=async records=>{await writesHold;return put(records);};
    const missed=new Promise(r=>missReached=r),missHold=new Promise(r=>unblockMiss=r);
    /** Hold the final already-resolved P4 cache miss without changing its selected value. */
    cache.getBodies=async(...args)=>{const value=await read(...args);if(first&&args[0].some(r=>r.path===a.path&&r.mtime===a.stat.mtime)&&++misses===${missNumber}){first=false;ok(!value.has(a.path),'Actual old parsed body misses');missReached();await missHold;}return value;};
    background=index.workScheduler.run(4,()=>source.loadBody(a,()=>true,false,true));await missed;
    let foregroundReady;const prepared=new Promise(r=>foregroundReady=r),foregroundHold=new Promise(r=>unblockForeground=r);
    foreground=index.withForegroundPriority(async()=>{equal((await index.patchMarkdownPaths(['A.md'])).outcome,'patched','Actual foreground body/source publication completes');foregroundReady();await foregroundHold;},2);
    await prepared;equal(f.reads,['A.md'],'Foreground reads once');
    unblockMiss();const until=Date.now()+3000;while(index.workScheduler.diagnostics().waiting===0&&Date.now()<until)await new Promise(r=>window.setTimeout(r,5));
    ok(index.workScheduler.diagnostics().waiting>0,'Background continuation actually yields to retained foreground owner');
    equal(f.reads,['A.md'],'No second native read while P2 owns the source');
    unblockForeground();await foreground;const body=await background;ok(body,'Current foreground-acquired body reused');
    equal(body.inlineFields,index.fieldCache.get('A.md').body.inlineFields,'Exact current parsed values preserved');
    equal(f.reads,['A.md'],'No second native read after foreground release');
    equal(index.getSourceAcquisitionCounters().vaultReads,0,'Background native miss avoided');
    equal(index.getSourceAcquisitionCounters().parses,0,'Background reparsing avoided');
    equal(index.workScheduler.diagnostics().active,[0,0,0,0,0],'Both priority owners drain');return true;
  }finally{unblockMiss?.();unblockForeground?.();unblockWrites?.();await Promise.allSettled([foreground,background].filter(Boolean));o.close();}
})()`));

test('high-degree URL read composition is reused across roles and gates while inventory remains active',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('url-projection-reuse',{indexingMode:'eager',maxItemCount:300});const{f,index}=o;
  try{
    for(let n=0;n<240;n++)f.add('Owner'+n+'.md','[Site](https://example.com/shared)');
    ok(await index.initializeOnDemandBaseline(),'Local host baseline');
    ok(await index.startBackgroundUrlIndex(),'Independent URL scan');
    index.urlDiscoveryRunning=true; // Full/source indexing is intentionally not a prerequisite.
    const q=index.get('https://example.com/shared'),original=index.semanticEvidence.bind(index);let resolutions=0;
    index.semanticEvidence=(...args)=>{resolutions++;return original(...args);};
    const first=index.getNeighborhood(q.path),cold=resolutions;
    equal(first.parents.filter(n=>n.page.file).length,240,'All URL referrers');ok(cold>0,'Initial composition resolves canonical evidence');
    const composed=index.semanticRelationSource(q).page;
    for(let n=0;n<20;n++){
      equal(index.getNeighborhood(q.path).parents.filter(n=>n.page.file).length,240,'Repeated neighborhood stays complete');
      equal(index.gateStats(q).top.visibleCount,241,'Repeated gates remain numeric');
      equal(index.semanticRelationSource(q).page,composed,'Read projection identity stable');
    }
    equal(resolutions,cold,'Roles and gate reads never repeat evidence composition');
    q.name='Current label';equal(index.semanticRelationSource(q).page.name,'Current label','Presentation facets stay live');
    return true;
  }finally{o.close();}
})()`));

test('URL projection reuse retires on unnotified physical/cache changes and coherent publication',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('url-projection-fences');const{f,index}=o;
  try{
    const file=f.add('Owner.md','[Site](https://example.com)');
    ok(await index.initializeOnDemandBaseline(),'Baseline');ok(await index.startBackgroundUrlIndex(),'URL index');
    const q=index.get('https://example.com');
    equal(index.gateStats(q).top.visibleCount,1,'Current referrer');
    const prior=index.semanticRelationSource(q).page;
    file.stat.mtime++;equal(index.gateStats(q).top.visibleCount,0,'Unnotified physical edit retires old URL evidence');
    file.stat.mtime--;equal(index.gateStats(q).top.visibleCount,1,'Exact original physical observation restores read projection');
    const cache=f.app.metadataCache.getFileCache(file),getCache=f.app.metadataCache.getFileCache;
    f.app.metadataCache.getFileCache=target=>target===file?{...cache}:getCache(target);
    equal(index.gateStats(q).top.visibleCount,0,'Unnotified metadata identity change retires evidence');
    f.app.metadataCache.getFileCache=getCache;
    equal(index.gateStats(q).top.visibleCount,1,'Original metadata is current again');
    index.relationViewCache=new WeakMap();
    ok(index.semanticRelationSource(q).page!==prior,'Canonical publication lifetime replaces composition');
    return true;
  }finally{o.close();}
})()`));

test('the real per-file publisher retires affected URL overlays without a broad publication',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('url-projection-file-commit',{indexingMode:'eager'});const{f,index}=o;
  try{
    f.add('A.md','https://example.com/shared');const b=f.add('B.md','Friend:: [[A]]');
    ok(await index.initializeOnDemandBaseline(),'Baseline');ok(await index.startBackgroundUrlIndex(),'URL inventory only');
    const a=index.get('A.md'),prior=index.semanticRelationSource(a).page;
    ok(!prior.neighbours.has('B.md'),'URL inventory does not compile unrelated inline ontology');
    const builder=new sourceModules.GraphBuilder(index.plugin,f.app,index.fieldCache,index.metadataParser,
      index.indexedDb,()=>true,index.semanticFingerprints);
    const flushes=index.urlPresentationFlushes;
    const result=await builder.patchMarkdownFiles(index.state,[b],{publishFileCommit:index.publishIncrementalFile});
    ok(result.ok,'Real prepared file commit');equal(index.urlPresentationFlushes,flushes,'No URL publication masks per-path invalidation');
    ok(index.state.pages.get('A.md').neighbours.has('B.md'),'Canonical incoming edge committed');
    const selected=index.semanticRelationSource(index.get('A.md')).page;
    ok(selected!==prior&&selected.neighbours.has('B.md'),'Affected composed reader immediately exposes new incoming edge');
    return true;
  }finally{o.close();}
})()`));

test('URL parent sorting follows live display-name fields without repeating evidence composition',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('url-projection-title-sort',{renderAlias:true,nameFields:'aliases'});const{f,index}=o;
  try{
    f.add('A.md','https://example.com',{Rank:'Zulu'});f.add('B.md','https://example.com',{Rank:'Alpha'});
    ok(await index.initializeOnDemandBaseline(),'Baseline');ok(await index.startBackgroundUrlIndex(),'URL inventory');
    const q=index.get('https://example.com'),original=index.semanticEvidence.bind(index);let resolutions=0;
    index.semanticEvidence=(...args)=>{resolutions++;return original(...args);};
    equal(index.neighbours(q,'parent').map(n=>n.page.path),['A.md','B.md'],'Original filename sorting');
    const count=resolutions;
    index.plugin.settings.nameFields='Rank';await index.refreshPresentationSettings();
    equal(index.neighbours(q,'parent').map(n=>n.page.path),['B.md','A.md'],'Live display-field sorting');
    equal(resolutions,count,'Sort-only change reuses URL evidence projection');
    return true;
  }finally{o.close();}
})()`));

for (const mode of ['on-demand','eager']) test('a superseded local host cover retries before a new-target patch fallback can strand a stationary center ('+mode+')',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('local-cover-url-epoch-race-${mode}',{indexingMode:${JSON.stringify(mode)},lastActivePath:'Anchor.md'});const{f,index}=o;let release,unblock;
  try{
    f.add('Anchor.md','');ok(await index.initializeOnDemandBaseline(),'Existing local structural baseline');
    f.add('A.md','',{Parent:'[[B]]'});f.add('B.md','');f.app.metadataCache.resolvedLinks['A.md']={'B.md':1};
    index.hostPreview.refreshSource('A.md');await index.primePhysicalSearchCatalog();
    ok(!index.state.pages.has('A.md')&&!index.state.pages.has('B.md'),'Native late-created endpoints are not an invented canonical baseline');
    const build=index.hostPreview.build.bind(index.hostPreview),patch=index.patchMarkdownPaths.bind(index),outcomes=[],attemptWork=[];
    let entered,first=true,attempts=0;const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
    index.hostPreview.build=async(...args)=>{if(args[0]==='A.md'&&args[1]?.completeHostCover){attempts++;attemptWork.push([f.reads.length,o.parses.length]);if(first){first=false;entered();await hold;}}return build(...args)};
    index.patchMarkdownPaths=(...args)=>{const result=patch(...args);void result.then(value=>outcomes.push(value.outcome));return result};
    index.rebuild=()=>{throw Error('Local cover recovery must not request a full build')};
    release=index.acquireSemanticDemand('A.md');await reached;
    ok(index.search('B',10,'vault-files').some(page=>page.path==='B.md'),'Foreground physical Find remains available while host preparation is held');
    const epoch=index.onDemandGateRevisions.get('A.md')??0;
    index.publishUrlSearch(new Set(['A.md']));equal(index.onDemandGateRevisions.get('A.md'),epoch+1,'Actual URL publication supersedes the captured host cover');
    unblock();await settleDemand(index);
    ok(outcomes.includes('needs-rebuild'),'Actual ordinary patch conservatively refuses the absent target baseline');
    equal(index.getNeighborhood('A.md').parents.map(node=>node.page.path),['B.md'],'Stationary demand gets the current host Parent despite patch fallback');
    equal(attempts,2,'Only the superseded host preparation retries; no polling owner');
    equal(attemptWork,[[0,0],[0,0]],'The host-only retry adds no Markdown reads or parsing');
    equal(index.onDemandTasks.size,0,'Actual demand drains after the current cover publishes');
    ok(!index.isSemanticWriteReady('A.md','B.md'),'Local host read does not manufacture canonical write authority');
    equal(o.inventoryStarts,0,'No global inventory is started');return true;
  }finally{unblock?.();release?.();o.close();}
})()`));

for (const mode of ['on-demand','eager']) test('retiring demand stops a superseded local host cover without retrying or publishing its stale result ('+mode+')',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('local-cover-retired-demand-${mode}',{indexingMode:${JSON.stringify(mode)}});const{f,index}=o;let release,unblock;
  try{
    f.add('A.md','',{Parent:'[[B]]'});f.add('B.md','');f.app.metadataCache.resolvedLinks['A.md']={'B.md':1};
    ok(await index.initializeOnDemandBaseline(),'Baseline');
    const build=index.hostPreview.build.bind(index.hostPreview);let entered,attempts=0;
    const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
    index.hostPreview.build=async(...args)=>{if(args[0]==='A.md'&&args[1]?.completeHostCover){attempts++;entered();await hold;}return build(...args)};
    release=index.acquireSemanticDemand('A.md');await reached;index.publishUrlSearch(new Set(['A.md']));
    release();release=null;unblock();await settleDemand(index);
    equal(attempts,1,'A retired view cannot retry host preparation');ok(!index.onDemandHostScopes.has('A.md'),'No stale local cover is published');
    equal(f.reads.length,0,'Canceled host-only preparation reads no note body');equal(o.inventoryStarts,0,'No global inventory');return true;
  }finally{unblock?.();release?.();o.close();}
})()`));

for(const inline of [false,true]) test('warm eager visible ontology refresh bypasses global dependency closure (inline='+inline+')',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('eager-visible-recovery-'+${inline},{indexingMode:'eager'}),{f,index,settings}=o;
  let release,visible,later;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    f.add('A.md','[[B]]');f.add('B.md',${inline}?'Parent:: [[A]]':'',${inline}?{}:{Parent:'[[A]]'});
    f.add('C.md','Parent:: [[A]]');for(let i=0;i<32;i++)f.add('Unrelated'+i+'.md','');
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'B.md':{'A.md':1}};
    ok(await index.rebuild(),'Real warm full baseline');index.acknowledgeHostPresentation();
    const baseline=index.state;release=index.acquireSemanticDemand('A.md');
    visible=index.acquirePresentationDemand([index.get('A.md'),index.get('B.md')]);
    // An unscoped resolver close deliberately withholds closed-world source authority.
    f.app.metadataCache.trigger('resolved');ok(!index.sourceAcquisition.hasSemanticDependencies(),'Global source dependency really pending');
    settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Friend','Parent'];index.invalidateSemanticPolicy();
    const before=f.reads.length;f.work.reset();await index.refreshSemanticSettings();
    while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
    equal(index.state===baseline,true,'Foreground publication preserves full graph identity');
    ok(!index.usesLocalForeground(),'Warm eager view did not switch to a new baseline');
    equal(index.getNeighborhood('A.md').leftFriends.map(x=>x.page.path),['B.md'],'Inverse visible ontology uses current policy without global discovery');
    equal(index.getNeighborhood('A.md').children.map(x=>x.page.path),[],'Stale ontology role is removed');
    const explanation=index.explainRelationship('A.md','B.md');ok(explanation,'Local compiled provenance remains available');
    equal(index.viewScopeCoverage('A.md').complete,false,'Local cover grants no complete-neighborhood authority');
    equal(index.viewScopeCoverage('A.md').prepared,true,'Current selected cover is readable');
    equal(f.work.markdownEnumerations,0,'No whole-vault enumeration for visible recovery');
    ok(f.reads.slice(before).every(path=>['A.md','B.md'].includes(path)),'No unrelated body reads');
    // A newly visible owner is admitted independently of the original center demand.
    later=index.acquirePresentationDemand([index.state.pages.get('C.md')]);
    while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
    equal(index.getNeighborhood('A.md').leftFriends.map(x=>x.page.path).sort(),['B.md','C.md'],'Newly materialized body-only owner joins local cover');
    ok(!index.sourceAcquisition.hasSemanticDependencies(),'Foreground work does not promote global readiness');
    index.sourceAcquisition.enableInventory();ok(await index.sourceAcquisition.reconcile(),'Actual global authority eventually closes');
    await index.ensureSemanticScope('A.md');
    ok(index.hasCurrentCanonicalCenter('A.md'),'Complete canonical publication takes over');
    ok(!index.visibleRecoveryScope('A.md'),'No recovery overlay survives canonical handover');return true;
  }finally{later?.();visible?.();release?.();o.close();}
})()`));

test('warm Eager recovery keeps a new journal link through autosave before its first full-graph patch',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('eager-recovery-journal-autosave',{indexingMode:'eager',backgroundIndexingEffort:0});
 const {f,index}=o;let release,releasePreview,foreground=true;
 try{
  delete index.sourceAcquisition.enableInventory;
  index.plugin.startupDiagnostics.processed=()=>{};
  index.workScheduler.pacing.isForeground=()=>foreground;
  const target=f.add('B.md','');
  ok(await index.rebuild(),'Initial full graph');index.acknowledgeHostPresentation();
  index.sourceAcquisition.pauseInventory();
  f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  ok(!index.sourceAcquisition.hasSemanticDependencies(),'Full source repair remains pending');
  const file=f.add('A.md','## Notes\\n\\nOriginal prose.');
  f.app.vault.trigger('create',file);index.insertCreatedFile(file);
  o.bump();f.app.metadataCache.trigger('changed',file);index.refreshVisibleHostMetadataPreviews(file.path,0);
  release=index.acquireSemanticDemand(file.path);
  await index.ensureVisibleSemanticRecovery(file.path);
  await index.publishHostMetadataPreview(file.path);
  ok(index.hostPreviewScopes.get(file.path)?.pages.get(file.path),'A host preview with the original journal is available');
  const hostGate=new Promise(done=>releasePreview=done),build=index.hostPreview.build;
  index.hostPreview.build=async function(path,options){
   if(path===file.path&&!options?.completeHostCover)await hostGate;
   return build.call(this,path,options);
  };
  f.texts.set(file.path,'## Notes\\n\\n[[B]]');file.stat.mtime++;file.stat.size=f.texts.get(file.path).length;
  f.app.metadataCache.resolvedLinks[file.path]={[target.path]:1};
  f.app.vault.trigger('modify',file);o.bump();f.app.metadataCache.trigger('changed',file);
  index.refreshVisibleHostMetadataPreviews(file.path,1);
  f.app.metadataCache.trigger('resolve',file);index.refreshVisibleHostMetadataPreviews(file.path);
  await index.ensureVisibleSemanticRecovery(file.path);
  const recovered=index.visibleRecoveryScope(file.path);
  ok(recovered&&index.visibleRecoveryCertificates.get(recovered)?.bodies.has(file.path),'Actual local recovery compiled the new journal body');
  ok(index.get(file.path)?.neighbours.has(target.path),'Local recovery published the link');
  ok(!index.semanticFingerprints.has(file.path)&&!index.state.pages.get(file.path).neighbours.has(target.path),'No full graph publication for the new journal');
  foreground=false;index.refreshHostActivity();
  ok(index.workScheduler.diagnostics().paused,'Background work is paused');
  f.texts.set(file.path,'## Notes\\n\\n[[B]] More prose.');file.stat.mtime++;file.stat.size=f.texts.get(file.path).length;
  f.app.vault.trigger('modify',file);o.bump();f.app.metadataCache.trigger('changed',file);
  index.refreshVisibleHostMetadataPreviews(file.path,2);
  f.app.metadataCache.trigger('resolve',file);index.refreshVisibleHostMetadataPreviews(file.path);
  ok(!index.visibleRecoveryScope(file.path),'The original proof is superseded by the new autosave');
  const pausedRead=index.get(file.path)?.neighbours.has(target.path);
  foreground=true;index.refreshHostActivity();
  equal([pausedRead,index.get(file.path)?.neighbours.has(target.path)],[true,true],'Pending replacement preserves the already displayed link');
  ok(!index.isSemanticWriteReady(file.path,target.path),'Read continuity confers no write authority');
  await index.ensureVisibleSemanticRecovery(file.path);
  ok(index.get(file.path)?.neighbours.has(target.path),'The current local replacement keeps the link');
  f.texts.set(file.path,'## Notes\\n\\nLink removed.');file.stat.mtime++;file.stat.size=f.texts.get(file.path).length;
  f.app.metadataCache.resolvedLinks[file.path]={};
  f.app.vault.trigger('modify',file);o.bump();f.app.metadataCache.trigger('changed',file);
  index.refreshVisibleHostMetadataPreviews(file.path,3);
  f.app.metadataCache.trigger('resolve',file);index.refreshVisibleHostMetadataPreviews(file.path);
  await index.ensureVisibleSemanticRecovery(file.path);
  ok(!index.get(file.path)?.neighbours.has(target.path),'A real removal replaces the retained recovery read');
  return true;
 }finally{releasePreview?.();release?.();o.close();}
})()`));

for(const variant of ['released','policy','same-stat','replaced','renamed','unavailable','guard']) test('warm eager finite recovery fences selected input ('+variant+')',async()=>scenario(`(async()=>{
  const variant=${JSON.stringify(variant)},o=await onDemandFixture('eager-recovery-fence-'+variant,{indexingMode:'eager'}),{f,index,settings}=o;
  let release,visible,unblock;const read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    f.add('A.md','[[B]]');const b=f.add('B.md','Parent:: [[A]]');
    f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'B.md':{'A.md':1}};
    ok(await index.rebuild(),'Warm full graph');index.acknowledgeHostPresentation();const baseline=index.state;
    release=index.acquireSemanticDemand('A.md');visible=index.acquirePresentationDemand([index.get('B.md')]);
    f.app.metadataCache.trigger('resolved');settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();
    let entered;const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);let held=false;
    index.sourceAcquisition.readRequestedBody=async(file,current)=>{
      if(!held){held=true;entered();await hold;}
      if(variant==='unavailable'&&file===b)return null;
      return read(file,current);
    };
    if(variant==='guard')b.stat.size=65*1024*1024;
    const refreshing=index.refreshSemanticSettings();await reached;
    if(variant==='released'){release();release=null;}
    if(variant==='policy'){settings.hierarchy.leftFriends=[];settings.hierarchy.previous=['Parent'];index.invalidateSemanticPolicy();}
    if(variant==='same-stat'){f.texts.set('B.md','Right:: [[A]]');f.app.vault.trigger('modify',b);f.app.metadataCache.trigger('changed',b);index.refreshVisibleHostMetadataPreviews('B.md');}
    if(variant==='replaced')f.add('B.md','Right:: [[A]]');
    if(variant==='renamed'){f.files.delete(b.path);b.path='Moved.md';f.files.set(b.path,b);}
    unblock();await refreshing;while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
    ok(index.state===baseline,'Finite recovery never replaces the full graph');
    if(variant==='policy'){
      equal(index.neighbours(index.get('A.md'),'next').map(x=>x.page.path),['B.md'],'Superseded policy retries with current semantic owner');
      equal(index.neighbours(index.get('A.md'),'left').length,0,'No stale policy overlay');
    }else if(variant==='same-stat'){
      equal(index.getNeighborhood('A.md').rightFriends.map(x=>x.page.path),['B.md'],'Same-stat source is reparsed');
      const evidence=index.semanticEvidence('A.md','B.md').evidence;
      ok(evidence.some(item=>item.fieldName==='Right'),'Only new inline field contributes current evidence');
      ok(!evidence.some(item=>item.fieldName==='Parent'),'Old inline evidence is absent');
    }else ok(!index.visibleRecoveryScope('A.md'),'Retired, unavailable or guarded input grants no local certificate');
    return true;
  }finally{unblock?.();visible?.();release?.();o.close();}
})()`));

for(const mode of ['eager','on-demand']) test('two visible folders retain unaffected children across native moves and metadata repair ('+mode+')',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('two-folder-move-'+${JSON.stringify(mode)},{indexingMode:${JSON.stringify(mode)},showFolderNodes:true}),{f,index}=o;
  const releases=[],observations=[];let stop,stopPresentation;
  try{
    const root=f.app.vault.getRoot(),source=new ContributorFolder(),dest=new ContributorFolder();
    source.path='Source';source.name='Source';source.parent=root;dest.path='Destination';dest.name='Destination';dest.parent=root;
    const a=f.add('Source/A.md',''),b=f.add('Source/B.md',''),c=f.add('Destination/C.md',''),d=f.add('Destination/D.md','');
    a.parent=b.parent=source;c.parent=d.parent=dest;source.children=[a,b];dest.children=[c,d];root.children=[source,dest];
    const folders=new Map([['Source',source],['Destination',dest]]);
    f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:folders.get(path)??null;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??folders.get(path)??(path==='/'||path===''?root:null);
    if(${JSON.stringify(mode)}==='eager'){delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};ok(await index.rebuild(),'Full graph');index.acknowledgeHostPresentation();}
    else ok(await index.initializeOnDemandBaseline(),'Local baseline');
    releases.push(index.acquireSemanticDemand('folder:Source'),index.acquireSemanticDemand('folder:Destination'));await settleDemand(index);
    await index.publishHostMetadataPreview('folder:Source');await index.publishHostMetadataPreview('folder:Destination');
    const children=()=>index.getNeighborhood('folder:Destination')?.children.map(row=>row.page.path)??[];
    equal(children().sort(),['Destination/C.md','Destination/D.md'],'Initial destination siblings');
    const observe=()=>observations.push(children());stop=index.subscribe(observe);stopPresentation=index.subscribePresentation(observe);
    const reads=f.reads.length;f.work.reset();
    for(const file of [a,b]){
      const old=file.path,text=f.texts.get(old),cache=f.metadata.get(old);f.files.delete(old);f.texts.delete(old);f.metadata.delete(old);
      source.children=source.children.filter(item=>item!==file);dest.children.push(file);file.parent=dest;file.path='Destination/'+file.name;f.files.set(file.path,file);f.texts.set(file.path,text);f.metadata.set(file.path,cache);
      o.bump();index.invalidateHostStructure();f.app.vault.trigger('rename',file,old);index.renameFile(old,file);
      f.app.metadataCache.trigger('changed',file);index.refreshVisibleHostMetadataPreviews(file.path);
      f.app.metadataCache.trigger('resolve',file);index.refreshVisibleHostMetadataPreviews(file.path);f.app.metadataCache.trigger('resolved');
      await index.publishHostMetadataPreview('folder:Destination');await index.publishHostMetadataPreview('folder:Source');
      await settleDemand(index);while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
      observe();
    }
    ok(observations.length>2,'Observe real graph and presentation publications');
    ok(observations.every(paths=>paths.includes(c.path)&&paths.includes(d.path)),'Unchanged destination members never disappear: '+JSON.stringify(observations));
    equal(children().sort(),[a.path,b.path,c.path,d.path].sort(),'Destination uses native direct membership');
    equal(index.getNeighborhood('folder:Source').children.length,0,'Source reflects native removals');
    equal(f.reads.length,reads,'Folder membership refresh reads no Markdown');equal(f.work.markdownEnumerations,0,'Folder view acquires no whole-vault inventory');return true;
  }finally{stop?.();stopPresentation?.();for(const release of releases)release();o.close();}
})()`));

test('finite warm recovery stays selected-owner bounded with 11847 unrelated native notes',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('large-native-visible-recovery',{indexingMode:'eager'}),{f,index,settings}=o;let release,visible;
  try{
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    f.add('A.md','[[B]]');f.add('B.md','Parent:: [[A]]');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'B.md':{'A.md':1}};
    ok(await index.rebuild(),'Warm baseline for selected owners');index.acknowledgeHostPresentation();
    for(let i=0;i<11847;i++)f.add('Unrelated'+i+'.md','');
    release=index.acquireSemanticDemand('A.md');visible=index.acquirePresentationDemand([index.get('A.md'),index.get('B.md')]);
    f.app.metadataCache.trigger('resolved');settings.hierarchy.parents=[];settings.hierarchy.rightFriends=['Parent'];index.invalidateSemanticPolicy();
    const before=index.sourceAcquisition.getCounters(),reads=f.reads.length;f.work.reset();await index.refreshSemanticSettings();
    while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
    equal(index.getNeighborhood('A.md').rightFriends.map(row=>row.page.path),['B.md'],'Selected inline owner is current despite large native inventory');
    equal(f.work.markdownEnumerations,0,'No native Markdown inventory');equal(f.work.fileEnumerations,0,'No native file inventory');
    equal(index.sourceAcquisition.getCounters().checked,before.checked,'No global source checks');
    ok(f.reads.slice(reads).every(path=>path==='A.md'||path==='B.md'),'No unrelated source body read');
    ok(!index.sourceAcquisition.hasSemanticDependencies(),'Large pending source inventory remains independent');return true;
  }finally{visible?.();release?.();o.close();}
})()`));

/** Regressions found in the recovery review: independent centers and finite native folder covers. */
for(const change of ['sort','limit','visibility'])test('native folder cover respects '+change,async()=>scenario(`(async()=>{
 const change=${JSON.stringify(change)},o=await onDemandFixture('review-folder-'+change,{indexingMode:'eager',showFolderNodes:true,nodeSortOrder:'name-asc',maxItemCount:10}),{f,index,settings}=o;let release;
 try{
  const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
  const names=change==='visibility'?Array.from({length:10},(_,i)=>'Z'+i+'.png').concat(['A.md','B.md']):Array.from({length:10},(_,i)=>'Z'+i+'.md').concat(['A.md','B.md']);
  folder.children=names.map(name=>{const file=f.add('Notes/'+name,'');file.parent=folder;return file});root.children=[folder];
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  settings.showAttachments=true;delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  ok(await index.rebuild(),'Complete folder baseline');index.acknowledgeHostPresentation();
  const expected=index.getNeighborhood('folder:Notes').children.map(row=>row.page.path);
  release=index.acquireSemanticDemand('folder:Notes');await index.publishHostMetadataPreview('folder:Notes');
  if(change==='sort')equal(index.getNeighborhood('folder:Notes').children.map(row=>row.page.path),expected,'Native cover must preserve complete sorted selection');
  if(change==='limit'){settings.maxItemCount=20;await index.refreshPresentationSettings();equal(index.getNeighborhood('folder:Notes').children.length,12,'Increasing limit must reveal existing native members without another topology event');}
  if(change==='visibility'){settings.showAttachments=false;await index.refreshPresentationSettings();equal(index.getNeighborhood('folder:Notes').children.map(row=>row.page.path),['Notes/A.md','Notes/B.md'],'Hidden attachment prefix must not suppress remaining Markdown members');}
  return true;
 }finally{release?.();o.close();}
})()`));

test('each demanded Markdown center owns its own recovery contributor cover',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('review-two-centers',{indexingMode:'eager'}),{f,index,settings}=o;let a,x,visible;
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]]');f.add('B.md','');f.add('X.md','');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1}};
  ok(await index.rebuild(),'Warm graph');index.acknowledgeHostPresentation();a=index.acquireSemanticDemand('A.md');x=index.acquireSemanticDemand('X.md');visible=index.acquirePresentationDemand([index.get('A.md'),index.get('B.md'),index.get('X.md')]);
  // A newly discovered incoming owner has not yet appeared on X's old scene.
  f.add('Y.md','', {Parent:'[[X]]'});f.app.metadataCache.resolvedLinks['Y.md']={'X.md':1};index.hostPreview.refreshSource('Y.md');
  f.app.metadataCache.trigger('resolved');settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();
  await index.refreshSemanticSettings();while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  equal(index.getNeighborhood('X.md').leftFriends.map(row=>row.page.path),['Y.md'],'Second center must discover its own current incoming native owner');
  return true;
 }finally{visible?.();x?.();a?.();o.close();}
})()`));

test('partial folder cover preserves canonical file-parent provenance',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('review-folder-provenance',{indexingMode:'eager',showFolderNodes:true,maxItemCount:10}),{f,index}=o;let release;
 try{
  const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
  folder.children=Array.from({length:12},(_,i)=>{const file=f.add('Notes/N'+i+'.md','');file.parent=folder;return file});root.children=[folder];
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};ok(await index.rebuild(),'Canonical membership');index.acknowledgeHostPresentation();
  const before=index.explainRelationship('Notes/N11.md','folder:Notes');ok(before.decisions.some(d=>d.evidence.sourceKind==='file-tree'),'Canonical provenance exists');
  release=index.acquireSemanticDemand('folder:Notes');await index.publishHostMetadataPreview('folder:Notes');
  ok(index.neighbours(index.get('Notes/N11.md'),'parent').some(row=>row.page.path==='folder:Notes'),'Source note still displays its actual parent');
  const after=index.explainRelationship('Notes/N11.md','folder:Notes');equal(after.decisions.length,before.decisions.length,'Partial destination cover must not erase source-owned provenance');return true;
 }finally{release?.();o.close();}
})()`));

/** A folder larger than a compiler chunk must retain the same sorted prefix as its complete oracle. */
for (const mode of ['eager','on-demand']) test('native folder bounded selection follows every configured sort order ('+mode+')',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('native-folder-order-'+${JSON.stringify(mode)},{indexingMode:${JSON.stringify(mode)},showFolderNodes:true,maxItemCount:10}),{f,index,settings}=o;let release;
  try{
    const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
    folder.children=Array.from({length:130},(_,i)=>{
      const file=f.add('Notes/N'+String(i).padStart(3,'0')+'.md','',{aliases:['Label '+String(130-i).padStart(3,'0')]});
      file.stat.mtime=(i*37)%131+1;file.stat.ctime=(i*17)%131+1;file.parent=folder;return file;
    });
    for(let i=119;i<130;i++)f.metadata.get(folder.children[i].path).frontmatter.Child=folder.children.slice(0,i-118).map(file=>'[['+file.path+']]');
    root.children=[folder];f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
    ok(await index.rebuild(),'Complete native folder oracle');index.acknowledgeHostPresentation();const canonical=index.state.pages.get('folder:Notes');
    release=index.acquireSemanticDemand('folder:Notes');
    // Native preview and initial semantic demand are separate owners. Sort-only assertions need
    // a settled baseline; otherwise a late initial scope can replace the just-sorted native cover.
    await settleDemand(index);await index.publishHostMetadataPreview('folder:Notes');
    equal(index.onDemandTasks.size,0,'Initial semantic demand settled before sort-only controls');
    const reads=f.reads.length;f.work.reset();
    for(const order of ['name-asc','name-desc','modified-asc','modified-desc','created-asc','created-desc','connections-asc','connections-desc']){
      settings.nodeSortOrder=order;await index.refreshPresentationSettings();
      const expected=index.relationView(canonical,{page:canonical,settings:index.fullSemanticSettings}).roles.child.slice(0,10).map(row=>row.page.path);
      equal(index.getNeighborhood('folder:Notes').children.map(row=>row.page.path),expected,'Complete-order prefix '+order);
      ok(index.hostPreviewScopes.get('folder:Notes').pages.size<=53,'Only the bounded sibling candidate pool plus center/parent is retained');
    }
    equal(f.reads.length,reads,'Sorting acquires no body');equal(f.work.markdownEnumerations,0,'Sorting acquires no inventory');return true;
  }finally{release?.();o.close();}
})()`));

/** Another open folder's capped scene must not become its total degree when sorting the parent. */
test('native folder connection order uses direct membership while a child folder is also open',async()=>scenario(`(async()=>{
  const o=await onDemandFixture('native-folder-degree',{indexingMode:'eager',showFolderNodes:true,maxItemCount:10,nodeSortOrder:'connections-desc'}),{f,index}=o;const releases=[];
  try{
    const root=f.app.vault.getRoot(),parent=new ContributorFolder();parent.path='Notes';parent.name='Notes';parent.parent=root;
    const folders=new Map([['Notes',parent]]);parent.children=[];
    for(let i=0;i<12;i++){
      const folder=new ContributorFolder();folder.path='Notes/F'+i;folder.name='F'+i;folder.parent=parent;folders.set(folder.path,folder);parent.children.push(folder);
      folder.children=Array.from({length:i+1},(_,n)=>{const file=f.add(folder.path+'/N'+n+'.md','');file.parent=folder;return file});
    }
    root.children=[parent];f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:folders.get(path)??null;
    f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
    delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};ok(await index.rebuild(),'Complete physical baseline');index.acknowledgeHostPresentation();
    const expected=index.getNeighborhood('folder:Notes').children.map(row=>row.page.path);
    releases.push(index.acquireSemanticDemand('folder:Notes/F11'));await index.publishHostMetadataPreview('folder:Notes/F11');
    releases.push(index.acquireSemanticDemand('folder:Notes'));await index.publishHostMetadataPreview('folder:Notes');
    equal(index.getNeighborhood('folder:Notes').children.map(row=>row.page.path),expected,'A child cover does not change parent ordering');return true;
  }finally{releases.forEach(release=>release());o.close();}
})()`));

test('warm PDF center recovers selected Markdown ontology with native fresh attachment metadata',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('warm-attachment-metadata',{indexingMode:'eager'}),{f,index,settings}=o;const releases=[];
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('Manual.pdf','');f.add('B.md','Parent:: [[Manual.pdf]]');
  const nativeCache=f.app.metadataCache.getFileCache.bind(f.app.metadataCache);
  f.app.metadataCache.getFileCache=file=>file.extension==='md'?nativeCache(file):{};
  f.app.metadataCache.resolvedLinks={'B.md':{'Manual.pdf':1}};
  ok(await index.rebuild(),'Warm complete graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('Manual.pdf'),index.acquirePresentationDemand(['Manual.pdf','B.md'].map(path=>index.get(path)),['Manual.pdf']));
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();
  await index.refreshSemanticSettings();while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  equal(index.getNeighborhood('Manual.pdf').leftFriends.map(row=>row.page.path),['B.md'],'PDF native ownership does not reject current selected Markdown semantics');
  ok(!index.sourceAcquisition.hasSemanticDependencies(),'Local recovery grants no global authority');
  ok(!index.isSemanticWriteReady('Manual.pdf','B.md'),'Local recovery grants no pair write authority');
  ok(!f.reads.includes('Manual.pdf'),'Binary body is never read');return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));

for(const variant of ['unrelated-edit','unrelated-body-failure','unrelated-metadata-pending'])test('warm recovery isolates stationary canvases: '+variant,async()=>scenario(`(async()=>{
 const variant=${JSON.stringify(variant)},o=await onDemandFixture('review-second-'+variant,{indexingMode:'eager'}),{f,index,settings}=o;const releases=[];
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]]');const b=f.add('B.md','Parent:: [[A]]');f.add('X.md','[[Y]]');f.add('Y.md','Parent:: [[X]]');
  f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'B.md':{'A.md':1},'X.md':{'Y.md':1},'Y.md':{'X.md':1}};
  ok(await index.rebuild(),'Warm complete graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('A.md'),index.acquireSemanticDemand('X.md'),
    index.acquirePresentationDemand(['A.md','B.md'].map(path=>index.get(path)),['A.md']),
    index.acquirePresentationDemand(['X.md','Y.md'].map(path=>index.get(path)),['X.md']));
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();
  if(variant==='unrelated-metadata-pending')f.metadata.delete('X.md');
  if(variant==='unrelated-body-failure'){
    const read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);index.sourceAcquisition.readRequestedBody=async(file,current)=>file.path==='X.md'?null:read(file,current);
  }
  await index.refreshSemanticSettings();while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  equal(index.getNeighborhood('A.md').leftFriends.map(row=>row.page.path),['B.md'],'Independent A recovers from its own readable inputs');
  if(variant==='unrelated-edit'){
    equal(index.getNeighborhood('X.md').leftFriends.map(row=>row.page.path),['Y.md'],'X initially owns current-policy recovery');
    const before=index.plugin.getIndexSourceRevision();b.stat.mtime++;f.texts.set(b.path,'Right:: [[A]]');o.bump();f.app.vault.trigger('modify',b);f.app.metadataCache.trigger('changed',b);
    index.refreshVisibleHostMetadataPreviews(b.path,before);while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
    equal(index.getNeighborhood('A.md').rightFriends.map(row=>row.page.path),['B.md'],'Changed center is refreshed');
    equal(index.getNeighborhood('X.md').leftFriends.map(row=>row.page.path),['Y.md'],'Unrelated edit must not revert stationary X to its old ontology');
  }
  return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));

test('native folder name selection follows an ordinary alias patch after its early host preview',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('review-second-alias',{indexingMode:'eager',showFolderNodes:true,maxItemCount:10,nodeSortOrder:'name-asc'}),{f,index}=o;let release;
 try{
  const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
  folder.children=Array.from({length:12},(_,i)=>{const file=f.add('Notes/N'+i+'.md','',{aliases:['Z'+i]});file.parent=folder;return file});root.children=[folder];
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};ok(await index.rebuild(),'Full folder graph');index.acknowledgeHostPresentation();
  release=index.acquireSemanticDemand('folder:Notes');await index.publishHostMetadataPreview('folder:Notes');const file=folder.children[11];
  const before=index.plugin.getIndexSourceRevision();file.stat.mtime++;f.metadata.set(file.path,{frontmatter:{aliases:['AAA']},links:[]});o.bump();f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);index.refreshVisibleHostMetadataPreviews(file.path,before);
  await index.publishHostMetadataPreview('folder:Notes');
  equal((await index.patchMarkdownPaths([file.path],{forceRecompile:true})).outcome,'patched','Normal incremental source patch completes');index.acknowledgeHostPresentation();await index.folderPresentationRefreshTask;
  equal(index.get(file.path).aliases,['AAA'],'Canonical alias is current');
  equal(index.getNeighborhood('folder:Notes').children[0]?.page.path,file.path,'New alphabetical first member must enter the native cover after source publication');
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  equal(index.get(file.path).aliases,['AAA'],'Sparse native membership must retain the actual note alias during global recovery');
  equal(index.getNeighborhood('folder:Notes').children[0]?.page.path,file.path,'Recovery preserves the sorted alias prefix');
  const replacement=f.add(file.path,'');replacement.parent=folder;folder.children[11]=replacement;
  index.invalidateHostStructure();await index.publishHostMetadataPreview('folder:Notes');
  equal(index.get(file.path).file===replacement,true,'Alias preservation must not revive a retired canonical native identity');return true;
 }finally{release?.();o.close();}
})()`));

test('warm recovered neighborhood reads scale with the displayed set',async()=>{
 const browser=await chromiumHarness(bundle);
 try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  const result=await browser.evaluate(`(async()=>{
    const rows=[];
    for(const mode of ['eager','on-demand'])for(const n of [40,160]){
      const o=await onDemandFixture('review-read-cost-'+mode+'-'+n,{indexingMode:mode,maxItemCount:300}),{f,index,settings}=o;let release,visible;
      try{
        delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
        const targets=Array.from({length:n},(_,i)=>'B'+i+'.md');f.add('A.md','',{Parent:targets.map(path=>'[['+path+']]')});targets.forEach(path=>f.add(path,''));f.app.metadataCache.resolvedLinks={'A.md':Object.fromEntries(targets.map(path=>[path,1]))};
        ok(await index.rebuild(),'Real graph');index.acknowledgeHostPresentation();release=index.acquireSemanticDemand('A.md');visible=index.acquirePresentationDemand(['A.md',...targets].map(path=>index.get(path)));
        index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();await index.refreshSemanticSettings();
        while(index.onDemandTasks.size||index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandTasks.values(),...index.onDemandPreviewTasks.values()]);
        let lookups=0;const lookup=f.app.vault.getFileByPath;f.app.vault.getFileByPath=path=>{lookups++;return lookup(path)};index.relationViewCache=new WeakMap();
        const actual=index.getNeighborhood('A.md').leftFriends.length;f.app.vault.getFileByPath=lookup;equal(actual,n,'Current relation set retained');rows.push({mode,n,lookups});
      }finally{visible?.();release?.();o.close();}
    }
    return rows;
  })()`);
  console.log(JSON.stringify(result));
  const eager=result.filter(row=>row.mode==='eager');assert(eager[1].lookups<eager[0].lookups*8,'Four times the visible set must not require quadratic certificate validation');
 }finally{await browser.cleanup();}
});

/** Shared-center isolation, preparation complexity and On-demand folder ordering regressions. */
for(const failure of ['none','unavailable','guard','separate-budgets','metadata'])for(const reverse of [false,true])test('shared-center recovery isolates canvas inputs ('+failure+', reverse='+reverse+')',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('review-same-center-'+${JSON.stringify(failure)},{indexingMode:'eager'}),{f,index,settings}=o;const releases=[];
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]] [[C]]');f.add('B.md','Parent:: [[A]]');f.add('C.md','Parent:: [[A]]');
  f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1,'C.md':1},'B.md':{'A.md':1},'C.md':{'A.md':1}};
  ok(await index.rebuild(),'Warm graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('A.md'),index.acquireSemanticDemand('A.md'));
  for(const endpoint of ${JSON.stringify(reverse)}?['C.md','B.md']:['B.md','C.md'])
   releases.push(index.acquirePresentationDemand(['A.md',endpoint].map(path=>index.get(path)),['A.md']));
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();
  const originalPeerMetadata=f.metadata.get('B.md');if(${JSON.stringify(failure)}==='metadata')f.metadata.delete('B.md');
  if(${JSON.stringify(failure)}==='guard')f.files.get('B.md').stat.size=65*1024*1024;
  if(${JSON.stringify(failure)}==='separate-budgets')for(const path of ['B.md','C.md'])f.files.get(path).stat.size=40*1024*1024;
  if(${JSON.stringify(failure)}==='unavailable'){const read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);index.sourceAcquisition.readRequestedBody=async(file,current)=>file.path==='B.md'?null:read(file,current);}
  await index.refreshSemanticSettings();while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  const actual=index.getNeighborhood('A.md').leftFriends.filter(row=>row.page.path==='C.md').map(row=>row.page.path);
  equal(actual,['C.md'],'The healthy canvas keeps its current-policy visible C relation');
  if(['none','separate-budgets'].includes(${JSON.stringify(failure)}))equal(index.getNeighborhood('A.md').leftFriends.map(row=>row.page.path).sort(),['B.md','C.md'],'Successful surface extensions retain both sets of body semantics');
  ok(!index.sourceAcquisition.hasSemanticDependencies(),'Local availability cannot grant global authority');
  // React can replace page incarnations and leases after a partial publication. Equal path groups
  // must reuse the certified successful scope, without rereading the unchanged unavailable peer.
  const published=index.onDemandHostScopes.get('A.md'),reader=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);let rereads=0;
  index.sourceAcquisition.readRequestedBody=async(...args)=>{rereads++;return reader(...args)};
  for(let n=0;n<3;n++){
    releases[3]();releases[2]();
    const endpoints=${JSON.stringify(reverse)}?['C.md','B.md']:['B.md','C.md'];
    endpoints.forEach((endpoint,i)=>{releases[2+i]=index.acquirePresentationDemand(['A.md',endpoint].map(path=>index.get(path)),['A.md']);});
    while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
    ok(index.onDemandHostScopes.get('A.md')===published,'Unchanged presentation groups retain the successful page incarnation');
  }
  equal(rereads,0,'Unchanged failed surface input is not polled by re-renders');
  if(${JSON.stringify(failure)}==='metadata'){
    f.metadata.set('B.md',originalPeerMetadata);await index.ensureVisibleSemanticRecovery('A.md');
    while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
    equal(index.getNeighborhood('A.md').leftFriends.map(row=>row.page.path).sort(),['B.md','C.md'],'Newly available metadata retires only the unchanged-attempt suppression and re-admits the peer');
  }


  return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));

test('native folder On-demand alias patch refreshes its sorted cover',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('review-ondemand-folder-alias',{indexingMode:'on-demand',showFolderNodes:true,maxItemCount:10,nodeSortOrder:'name-asc'}),{f,index}=o;let release;
 try{
  const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
  folder.children=Array.from({length:12},(_,i)=>{const file=f.add('Notes/N'+i+'.md','',{aliases:['Z'+String(i).padStart(2,'0')]});file.parent=folder;return file});root.children=[folder];
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};ok(await index.rebuild(),'Warm folder graph');index.acknowledgeHostPresentation();
  release=index.acquireSemanticDemand('folder:Notes');await index.publishHostMetadataPreview('folder:Notes');await settleDemand(index);
  const file=folder.children[11],before=index.plugin.getIndexSourceRevision();
  ok(!index.getNeighborhood('folder:Notes').children.some(row=>row.page.file===file),'Alias target starts outside the finite cover');file.stat.mtime++;f.metadata.set(file.path,{frontmatter:{aliases:['AAA']},links:[]});o.bump();f.app.vault.trigger('modify',file);f.app.metadataCache.trigger('changed',file);index.refreshVisibleHostMetadataPreviews(file.path,before);
  // A displayed source can independently finish its ordinary atomic publication. The On-demand
  // coordinator refreshes current scopes; it never calls the Eager batch-acknowledgement hook.
  equal((await index.patchMarkdownPaths([file.path],{forceRecompile:true})).outcome,'patched','Actual ordinary source commit');
  ok(await index.refreshOnDemandGraph(['folder:Notes']),'Production On-demand refresh finishes');await settleDemand(index);await index.folderPresentationRefreshTask;
  equal(index.state.pages.get(file.path).aliases,['AAA'],'Actual canonical alias publication');
  equal(index.getNeighborhood('folder:Notes').children[0]?.page.path,file.path,'Refreshed alias must enter the native sorted cover');return true;
 }finally{release?.();o.close();}
})()`));

test('selected recovery preparation validates owners without quadratic lookups',async()=>{
 const browser=await chromiumHarness(bundle);
 try{
  assert.equal(await browser.evaluate(contributorBrowserInitialize),true);assert.equal(await browser.evaluate(initialize),true);
  const rows=await browser.evaluate(`(async()=>{
   const rows=[];
   for(const n of [40,160]){
    const o=await onDemandFixture('review-prepare-cost-'+n,{indexingMode:'eager',maxItemCount:300}),{f,index,settings}=o;let a,visible;
    try{
      delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
      const targets=Array.from({length:n},(_,i)=>'B'+i+'.md');f.add('A.md','',{Parent:targets.map(path=>'[['+path+']]')});targets.forEach(path=>f.add(path,''));
      f.app.metadataCache.resolvedLinks={'A.md':Object.fromEntries(targets.map(path=>[path,1]))};
      ok(await index.rebuild(),'Warm real graph');index.acknowledgeHostPresentation();a=index.acquireSemanticDemand('A.md');visible=index.acquirePresentationDemand(['A.md',...targets].map(path=>index.get(path)),['A.md']);
      index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
      let lookups=0;const lookup=f.app.vault.getFileByPath;f.app.vault.getFileByPath=path=>{lookups++;return lookup(path)};
      const began=performance.now();settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();await index.refreshSemanticSettings();while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
      const elapsedMs=performance.now()-began;f.app.vault.getFileByPath=lookup;
      equal(index.getNeighborhood('A.md').leftFriends.length,n,'Every current role is actually recovered');rows.push({n,lookups,elapsedMs});
    }finally{visible?.();a?.();o.close();}
   }
   return rows;
  })()`);
  console.log('PREPARATION_COST='+JSON.stringify(rows));assert(rows[1].lookups<rows[0].lookups*8,'Fourfold selected input should not quadruple whole-cover validation per compiler step');
 }finally{await browser.cleanup()}
});

/** Equal unions do not imply equal availability: a new surface may select a healthy subset of a failed group. */
test('a newly independent shared-center input group retries its previously blocked selected owner',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('recovery-new-independent-group',{indexingMode:'eager'}),{f,index,settings}=o;const releases=[];
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]] [[C]] [[D]]');for(const path of ['B.md','C.md','D.md'])f.add(path,'Parent:: [[A]]');
  f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1,'C.md':1,'D.md':1},'B.md':{'A.md':1},'C.md':{'A.md':1},'D.md':{'A.md':1}};
  ok(await index.rebuild(),'Warm full graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('A.md'),
    index.acquirePresentationDemand(['A.md','B.md','C.md'].map(path=>index.get(path)),['A.md']),
    index.acquirePresentationDemand(['A.md','D.md'].map(path=>index.get(path)),['A.md']));
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  const read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);
  index.sourceAcquisition.readRequestedBody=async(file,current)=>file.path==='B.md'?null:read(file,current);
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();await index.refreshSemanticSettings();
  while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  const previous=index.visibleRecoveryScope('A.md');ok(previous,'D owns a successful current cover');
  ok(!index.visibleRecoveryCertificates.get(previous).paths.has('C.md'),'C was blocked in its original selected input group');
  releases.push(index.acquirePresentationDemand(['A.md','C.md'].map(path=>index.get(path)),['A.md']));
  while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  const recovered=index.visibleRecoveryScope('A.md');
  ok(index.visibleRecoveryCertificates.get(recovered).paths.has('C.md'),'A new healthy subset is acquired despite an unchanged union of all visible paths');
  equal(index.getNeighborhood('A.md').leftFriends.filter(row=>['C.md','D.md'].includes(row.page.path)).map(row=>row.page.path).sort(),['C.md','D.md'],'Successful peer body semantics survive the extension');
  return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));

/** Fourth-review regressions: parent candidate caps and independently available metadata. */
for(const missing of [false,true])test('same-center recovery remains independent when peer metadata is missing '+missing,async()=>scenario(`(async()=>{
 const o=await onDemandFixture('fourth-review-shared-metadata-'+${JSON.stringify(missing)},{indexingMode:'eager'}),{f,index,settings}=o;const releases=[];
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]] [[C]]');f.add('B.md','Parent:: [[A]]');f.add('C.md','Parent:: [[A]]');
  f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1,'C.md':1},'B.md':{'A.md':1},'C.md':{'A.md':1}};
  ok(await index.rebuild(),'Warm graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('A.md'),index.acquireSemanticDemand('A.md'),index.acquirePresentationDemand(['A.md','B.md'].map(path=>index.get(path)),['A.md']),index.acquirePresentationDemand(['A.md','C.md'].map(path=>index.get(path)),['A.md']));
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  if(${JSON.stringify(missing)})f.metadata.delete('B.md');
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();await index.refreshSemanticSettings();
  while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  equal(index.getNeighborhood('A.md').leftFriends.filter(row=>row.page.path==='C.md').map(row=>row.page.path),['C.md'],'Unavailable metadata in one surface must not block the healthy peer');return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));


test('folder candidate pools preserve another note sibling projection',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('fourth-review-folder-siblings',{indexingMode:'eager',showFolderNodes:true,renderSiblings:true,maxItemCount:10,nodeSortOrder:'name-asc'}),{f,index}=o;const releases=[];
 try{
  const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
  folder.children=Array.from({length:12},(_,i)=>{const file=f.add('Notes/N'+String(i).padStart(2,'0')+'.md','');file.parent=folder;return file});root.children=[folder];
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  ok(await index.rebuild(),'Warm complete graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('Notes/N00.md'));
  const before=index.getNeighborhood('Notes/N00.md').siblings.map(row=>row.page.path);equal(before.length,10,'Full graph admits ten eligible siblings');
  releases.push(index.acquireSemanticDemand('folder:Notes'));await index.publishHostMetadataPreview('folder:Notes');
  const after=index.getNeighborhood('Notes/N00.md').siblings.map(row=>row.page.path);
  equal(after,before,'Opening a capped folder center must not change an unrelated note sibling projection');return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));
test('folder candidate pools preserve eligible siblings beyond occupied direct zones',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('fourth-review-folder-siblings',{indexingMode:'eager',showFolderNodes:true,renderSiblings:true,maxItemCount:10,nodeSortOrder:'name-asc'}),{f,index}=o;const releases=[];
 try{
  const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
  folder.children=Array.from({length:12},(_,i)=>{const file=f.add('Notes/N'+String(i).padStart(2,'0')+'.md','');file.parent=folder;return file});root.children=[folder];
  f.metadata.get('Notes/N00.md').frontmatter.Child=folder.children.slice(1,10).map(file=>'[['+file.path+']]');
  f.app.metadataCache.resolvedLinks={'Notes/N00.md':Object.fromEntries(folder.children.slice(1,10).map(file=>[file.path,1]))};
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  ok(await index.rebuild(),'Warm complete graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('Notes/N00.md'));
  const before=index.getNeighborhood('Notes/N00.md').siblings.map(row=>row.page.path);equal(before,['folder:/','Notes/N10.md','Notes/N11.md'],'Second-order siblings include the parent folder while excluding the center and occupied direct children');
  releases.push(index.acquireSemanticDemand('folder:Notes'));await index.publishHostMetadataPreview('folder:Notes');
  const after=index.getNeighborhood('Notes/N00.md').siblings.map(row=>row.page.path);
  equal(after,before,'Opening a capped folder center must not change an unrelated note sibling projection');return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));

/** The shared parent pool must cover all four occupied zones while remaining independent of a prior folder view's settings. */
test('native sibling candidate overscan preserves the full eligible display after navigation and sibling toggles',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('sibling-pool-occupied-bound',{indexingMode:'eager',showFolderNodes:true,renderSiblings:false,maxItemCount:10,nodeSortOrder:'name-asc'}),{f,index,settings}=o;const releases=[];
 try{
  const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
  folder.children=Array.from({length:90},(_,i)=>{const file=f.add('Notes/N'+String(i).padStart(3,'0')+'.md','');file.parent=folder;return file});root.children=[folder];
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  const names={Parent:[1,10],Child:[10,20],Friend:[20,30],Right:[30,40]};
  const frontmatter=f.metadata.get('Notes/N000.md').frontmatter;
  for(const [field,[start,end]] of Object.entries(names))frontmatter[field]=folder.children.slice(start,end).map(file=>'[['+file.path+']]');
  f.app.metadataCache.resolvedLinks={'Notes/N000.md':Object.fromEntries(folder.children.slice(1,40).map(file=>[file.path,1]))};
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  ok(await index.rebuild(),'Warm full graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('folder:Notes'),index.acquireSemanticDemand('folder:Notes'));await index.publishHostMetadataPreview('folder:Notes');
  const pool=index.hostPreviewScopes.get('folder:Notes');ok(pool.pages.size<=53,'Only 5 * limit + 1 candidates plus center/parent are retained');
  equal(index.getNeighborhood('folder:Notes').children.length,10,'Candidate overscan never expands displayed folder rows');
  equal(index.neighbourCount(index.get('folder:Notes')),91,'A capped candidate pool cannot replace the exact native visible connection count');
  releases.pop()();settings.renderSiblings=true;await index.refreshPresentationSettings();
  ok(index.hostPreviewScopes.get('folder:Notes')===pool,'Another live folder surface retains the same prepared candidate pool');
  releases.push(index.acquireSemanticDemand('Notes/N000.md'));
  equal(index.getNeighborhood('Notes/N000.md').siblings.map(row=>row.page.path),['folder:/',...folder.children.slice(40,49).map(file=>file.path)],'The parent folder and eligible note siblings fill the bounded display beyond the four occupied zones');
  return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));

/** A requested body can reveal an endpoint absent from host links; its opposite property still owns pair precedence. */
test('warm recovery acquires body-discovered endpoint metadata before exposing its relation',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('recovery-body-discovered-metadata',{indexingMode:'eager'}),{f,index,settings}=o;const releases=[];
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','Special:: [[B]]');f.add('B.md','',{Parent:'[[A]]'});
  // A valid body/metadata observation may precede Obsidian's aggregate resolver publication.
  f.app.metadataCache.resolvedLinks={};ok(await index.rebuild(),'Warm baseline');index.acknowledgeHostPresentation();
  equal(index.getNeighborhood('A.md').children.filter(row=>row.page.path==='B.md').map(row=>row.page.path),['B.md'],'Frontmatter-only baseline establishes the inverse role');
  releases.push(index.acquireSemanticDemand('A.md'),index.acquirePresentationDemand([index.get('A.md')],['A.md']));
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  settings.hierarchy.parents.push('Special');index.invalidateSemanticPolicy();await index.refreshSemanticSettings();
  while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  ok(index.visibleRecoveryScope('A.md'),'Finite recovery publishes its actual selected owner');
  equal(index.getNeighborhood('A.md').parents.filter(row=>row.page.path==='B.md').map(row=>row.page.path),[],'A body-discovered target cannot lose its opposite frontmatter role');
  equal(index.getNeighborhood('A.md').children.filter(row=>row.page.path==='B.md').map(row=>row.page.path),['B.md'],'The opposite Parent property supplies the canonical inverse role');
  const evidence=index.semanticEvidence('A.md','B.md').evidence;
  ok(evidence.some(item=>item.fieldName==='Parent'),'The same canonical compiler receives the newly discovered endpoint metadata');
  ok(f.reads.every(path=>path==='A.md'||path==='B.md'),'No unrelated source work');
  return true;
 }finally{releases.reverse().forEach(release=>release());o.close();}
})()`));

/** Pending native reads and superseded chunked work must not delay independent visible results. */
for(const reverse of [false,true])test('shared-center recovery progresses while a peer body remains pending, reverse='+reverse,async()=>scenario(`(async()=>{
 const o=await onDemandFixture('fifth-review-held-body-'+${JSON.stringify(reverse)},{indexingMode:'eager'}),{f,index,settings}=o;const releases=[];let unblock,stop,refreshing;
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]] [[C]]');f.add('B.md','Parent:: [[A]]');f.add('C.md','Parent:: [[A]]');
  f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1,'C.md':1},'B.md':{'A.md':1},'C.md':{'A.md':1}};
  ok(await index.rebuild(),'Warm graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('A.md'),index.acquireSemanticDemand('A.md'));
  for(const endpoint of ${JSON.stringify(reverse)}?['C.md','B.md']:['B.md','C.md'])releases.push(index.acquirePresentationDemand(['A.md',endpoint].map(path=>index.get(path)),['A.md']));
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  index.fieldCache.delete('B.md'); // Model ordinary warm-vault LRU eviction of this peer's parsed body.
  const read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);let entered;
  const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);let held=false;
  index.sourceAcquisition.readRequestedBody=async(file,current)=>{if(file.path==='B.md'&&!held){held=true;entered();await hold;}return read(file,current)};
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();
  let ready;const healthy=new Promise(resolve=>ready=resolve);
  const check=()=>{if(index.getNeighborhood('A.md').leftFriends.some(row=>row.page.path==='C.md'))ready(true)};
  stop=index.subscribePresentation(check);refreshing=index.refreshSemanticSettings();await reached;check();
  // The peer is kept pending, not failed. A healthy surface must publish before that unrelated read settles.
  const progress=await Promise.race([healthy,new Promise(resolve=>setTimeout(()=>resolve(false),1500))]);
  unblock();await refreshing;while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  equal(index.getNeighborhood('A.md').leftFriends.map(row=>row.page.path).sort(),['B.md','C.md'],'Both surfaces finish correctly after the held read is released');
  equal(progress,true,'Healthy C must recover without waiting for the other surface selected B body');return true;
 }finally{unblock?.();await refreshing;stop?.();releases.reverse().forEach(release=>release());o.close();}
})()`));

for(const invalidation of ['request','structure','waiter','priority'])test('superseded native folder build cancels at its next cooperative boundary: '+invalidation,async()=>scenario(`(async()=>{
 const o=await onDemandFixture('fifth-review-native-cancellation',{indexingMode:'eager',showFolderNodes:true,maxItemCount:10,nodeSortOrder:'name-asc'}),{f,index}=o;let unblock,unblockNew;
 try{
  const root=f.app.vault.getRoot(),folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;
  folder.children=Array.from({length:130},(_,i)=>{const file=f.add('Notes/N'+String(i).padStart(3,'0')+'.md','');file.parent=folder;return file});root.children=[folder];
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  ok(await index.rebuild(),'Warm graph');index.acknowledgeHostPresentation();
  const build=index.hostPreview.build.bind(index.hostPreview);let captured=false,entered,windows=0;
  const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);let enteredNew;const reachedNew=new Promise(resolve=>enteredNew=resolve),holdNew=new Promise(resolve=>unblockNew=resolve);let clock=0;index.hostPreview.runtime.now=()=>clock+=20;
  index.hostPreview.build=async(path,options)=>{
    if(path==='folder:Notes'&&!captured){captured=true;let held=false;const checkpoint=options.checkpoint,select=options.selectFolderChildren;
      return build(path,{...options,checkpoint:async()=>{if(!held){held=true;entered();await hold;}await checkpoint?.();},selectFolderChildren:(...args)=>{windows++;return select(...args)}});
    }if(path==='folder:Notes'&&${JSON.stringify(invalidation)}==='waiter'){let held=false;const checkpoint=options.checkpoint;return build(path,{...options,checkpoint:async()=>{if(!held){held=true;enteredNew();await holdNew;}await checkpoint?.();}});}return build(path,options);
  };
  const older=index.withForegroundPriority(()=>index.publishHostMetadataPreview('folder:Notes',1),1);
  await Promise.race([reached,older]);
  if(captured){
    if(${JSON.stringify(invalidation)}==='structure')index.hostStructuralRevision++;
    const newer=${JSON.stringify(invalidation)}==='priority'?index.withForegroundPriority(()=>index.publishHostMetadataPreview('folder:Notes',2),2):index.publishHostMetadataPreview('folder:Notes');
    if(${JSON.stringify(invalidation)}==='waiter'){
      await reachedNew;let finished=false;older.then(()=>finished=true);unblock();await new Promise(resolve=>setTimeout(resolve,40));
      equal(finished,false,'A cancelled waiter must still await its actual replacement readiness');unblockNew();
    }
    if(${JSON.stringify(invalidation)}==='priority'){
      unblock();const progress=await Promise.race([newer.then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1500))]);
      equal(progress,true,'A retired P1 lease must not deadlock its P2 replacement');
    }
    await newer;unblock();await older;
  }
  equal(index.getNeighborhood('folder:Notes').children.length,10,'Latest native cover is correct');
  equal(windows,0,'An obsolete folder request must not scan candidate windows after its replacement has published');return true;
 }finally{unblock?.();unblockNew?.();o.close();}
})()`));

/** New or released surface groups retire pending observations without waiting for native I/O. */
for(const variant of ['added','released','policy'])test('pending shared-center recovery follows a changed surface observation: '+variant,async()=>scenario(`(async()=>{
 const variant=${JSON.stringify(variant)},o=await onDemandFixture('pending-recovery-observation-'+variant,{indexingMode:'eager'}),{f,index,settings}=o;
 const releases=[];let unblock,stop,refreshing,second;
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]] [[C]]');f.add('B.md','Parent:: [[A]]');f.add('C.md','Parent:: [[A]]');
  f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1,'C.md':1},'B.md':{'A.md':1},'C.md':{'A.md':1}};
  ok(await index.rebuild(),'Warm graph');index.acknowledgeHostPresentation();const baseline=index.state;
  releases.push(index.acquireSemanticDemand('A.md'),index.acquireSemanticDemand('A.md'));
  const visibleB=index.acquirePresentationDemand(['A.md','B.md'].map(path=>index.get(path)),['A.md']);releases.push(visibleB);
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');index.fieldCache.delete('B.md');
  const read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);let entered;
  const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
  index.sourceAcquisition.readRequestedBody=async(file,current)=>{if(file.path==='B.md'){entered();await hold;}return read(file,current)};
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();
  refreshing=index.refreshSemanticSettings();await reached;
  if(variant==='released')visibleB();
  if(variant==='policy'){settings.hierarchy.leftFriends=[];settings.hierarchy.previous=['Parent'];index.invalidateSemanticPolicy();second=index.refreshSemanticSettings();}
  let ready;const healthy=new Promise(resolve=>ready=resolve);
  const check=()=>{const view=index.getNeighborhood('A.md'),rows=variant==='policy'?index.neighbours(index.get('A.md'),'next'):view.leftFriends;if(rows.some(row=>row.page.path==='C.md'))ready(true)};
  stop=index.subscribePresentation(check);
  releases.push(index.acquirePresentationDemand(['A.md','C.md'].map(path=>index.get(path)),['A.md']));check();
  const progress=await Promise.race([healthy,new Promise(resolve=>setTimeout(()=>resolve(false),1500))]);
  unblock();await refreshing;await second;while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  equal(progress,true,'New healthy inputs publish before the retired pending owner settles');
  const view=index.getNeighborhood('A.md'),rows=variant==='policy'?index.neighbours(index.get('A.md'),'next'):view.leftFriends;
  if(variant==='released'){
    ok(rows.some(row=>row.page.path==='C.md'),'Releasing a surface retains the healthy peer');
    ok(!index.visibleRecoveryCertificates.get(index.visibleRecoveryScope('A.md')).paths.has('B.md'),'Retired body completion cannot certify a released selected input');
  }else equal(rows.map(row=>row.page.path).sort(),['B.md','C.md'],'Late retired continuations cannot erase a successful peer');
  if(variant==='policy')equal(view.leftFriends.length,0,'Retired policy cannot publish after its read completes');
  ok(index.state===baseline&&!index.sourceAcquisition.hasSemanticDependencies(),'Read-only recovery grants no canonical/global authority');return true;
 }finally{unblock?.();await refreshing;await second;stop?.();releases.reverse().forEach(release=>release());o.close();}
})()`));

/** Extending a current successful cover must reuse its exact parsed owners rather than await them again. */
test('shared-center recovery extension reuses certified bodies while acquiring a new peer',async()=>scenario(`(async()=>{
 const o=await onDemandFixture('pending-recovery-retained-body',{indexingMode:'eager'}),{f,index,settings}=o;const releases=[];let unblock,stop;
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]] [[C]]');f.add('B.md','Parent:: [[A]]');f.add('C.md','Parent:: [[A]]');
  f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1,'C.md':1},'B.md':{'A.md':1},'C.md':{'A.md':1}};
  ok(await index.rebuild(),'Warm graph');index.acknowledgeHostPresentation();
  releases.push(index.acquireSemanticDemand('A.md'),index.acquirePresentationDemand(['A.md','B.md'].map(path=>index.get(path)),['A.md']));
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();
  await index.refreshSemanticSettings();while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  ok(index.visibleRecoveryCertificates.get(index.visibleRecoveryScope('A.md')).paths.has('B.md'),'B initially owns a successful selected-body certificate');
  const hold=new Promise(resolve=>unblock=resolve),read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);let redundant=0;
  index.sourceAcquisition.readRequestedBody=async(file,current)=>{if(file.path==='B.md'){redundant++;await hold;}return read(file,current)};
  let ready;const healthy=new Promise(resolve=>ready=resolve);
  const check=()=>{const proof=index.visibleRecoveryCertificates.get(index.visibleRecoveryScope('A.md'));if(proof?.paths.has('C.md'))ready(true)};
  stop=index.subscribePresentation(check);releases.push(index.acquirePresentationDemand(['A.md','C.md'].map(path=>index.get(path)),['A.md']));check();
  const progress=await Promise.race([healthy,new Promise(resolve=>setTimeout(()=>resolve(false),1500))]);
  unblock();while(index.onDemandPreviewTasks.size)await Promise.all([...index.onDemandPreviewTasks.values()]);
  equal(progress,true,'A new selected peer extends the proof before any redundant B cache read could settle');equal(redundant,0,'Certified selected bodies are not reacquired');
  equal(index.getNeighborhood('A.md').leftFriends.map(row=>row.page.path).sort(),['B.md','C.md'],'Extension preserves both successful body roles');return true;
 }finally{unblock?.();stop?.();releases.reverse().forEach(release=>release());o.close();}
})()`));

/** Terminating demand/cache/plugin lifetimes releases foreground ownership before a pending native read settles. */
for(const retirement of ['released','purged','destroyed'])test('pending warm recovery releases its task on '+retirement,async()=>scenario(`(async()=>{
 const retirement=${JSON.stringify(retirement)},o=await onDemandFixture('pending-recovery-retire-'+retirement,{indexingMode:'eager'}),{f,index,settings}=o;
 let semantic,visible,unblock,refreshing;
 try{
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  f.add('A.md','[[B]]');f.add('B.md','Parent:: [[A]]');f.app.metadataCache.resolvedLinks={'A.md':{'B.md':1},'B.md':{'A.md':1}};
  ok(await index.rebuild(),'Warm graph');index.acknowledgeHostPresentation();semantic=index.acquireSemanticDemand('A.md');visible=index.acquirePresentationDemand(['A.md','B.md'].map(path=>index.get(path)),['A.md']);
  index.sourceAcquisition.pauseInventory();f.app.metadataCache.trigger('resolved');f.app.metadataCache.trigger('resolved');
  const read=index.sourceAcquisition.readRequestedBody.bind(index.sourceAcquisition);let entered;
  const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
  index.sourceAcquisition.readRequestedBody=async(file,current)=>{if(file.path==='B.md'){entered();await hold;}return read(file,current)};
  settings.hierarchy.parents=[];settings.hierarchy.leftFriends=['Parent'];index.invalidateSemanticPolicy();refreshing=index.refreshSemanticSettings();await reached;
  if(retirement==='released')semantic();else if(retirement==='purged')ok(await index.purgePersistentIndexCache(),'Disposable cache purge');else index.destroy();
  const retired=await Promise.race([refreshing.then(()=>true),new Promise(resolve=>setTimeout(()=>resolve(false),1500))]);
  equal(retired,true,'Retired demand cannot retain a P1 task behind pending native I/O');
  equal(index.recoveryObservationWakeups.size,0,'No retained observation callback after retirement');
  equal(index.workScheduler.diagnostics().active[1],0,'Foreground lease is released before the held native read');
  unblock();await refreshing;return true;
 }finally{unblock?.();await refreshing;visible?.();semantic?.();o.close();}
})()`));

/** Native gate counts survive disposable page replacement and stop with their actual scope. */
for(const change of ['unchanged','body','presentation','visibility','topology','replacement','children-array'])test('native folder count proof survives page replacement: '+change,async()=>scenario(`(async()=>{
 const o=await onDemandFixture('sixth-native-gate-reuse',{indexingMode:'eager',showFolderNodes:true,maxItemCount:10}),{f,index}=o;const jobs=[];
 try{
  const change=${JSON.stringify(change)},root=f.app.vault.getRoot(),folder=new ContributorFolder();let sub=new ContributorFolder();
  folder.path='Notes';folder.name='Notes';folder.parent=root;sub.path='Notes/Sub';sub.name='Sub';sub.parent=folder;folder.children=[sub];root.children=[folder];
  sub.children=Array.from({length:130},(_,i)=>{const file=f.add('Notes/Sub/N'+i+'.md','');file.parent=sub;return file});
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:path==='Notes/Sub'?sub:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  ok(await index.rebuild(),'Warm complete native graph');index.acknowledgeHostPresentation();
  const gates=index.hostPreview.folderGates.bind(index.hostPreview);let scans=0;
  index.hostPreview.folderGates=(path,checkpoint,current)=>{if(path==='folder:Notes/Sub')scans++;const job=gates(path,checkpoint,current);jobs.push(job);return job};
  const drain=async()=>{const deadline=Date.now()+5000;while(index.workScheduler.diagnostics().active[2]){if(Date.now()>deadline)throw Error('Gate work did not settle');await new Promise(resolve=>setTimeout(resolve,5));}await Promise.all(jobs)};
  const reads=f.reads.length;f.work.reset();
  await index.publishHostMetadataPreview('folder:Notes');await drain();const first=scans;
  equal(first,1,'The initial child proof is computed by the real count compiler');
  if(change==='body'){sub.children[0].stat.mtime++;sub.children[0].stat.size++;}
  if(change==='presentation'){o.settings.nodeSortOrder='name-desc';o.settings.maxItemCount=20;}
  if(change==='visibility')o.settings.showPageNodes=false;
  if(change==='topology'){const file=f.add('Notes/Sub/New.md','');file.parent=sub;sub.children.push(file);index.invalidateHostStructure();}
  if(change==='replacement'){
    const replacement=new ContributorFolder();replacement.path=sub.path;replacement.name=sub.name;replacement.parent=folder;replacement.children=sub.children;
    for(const file of replacement.children)file.parent=replacement;folder.children=[replacement];sub=replacement;
  }
  if(change==='children-array')sub.children=[...sub.children];
  await index.publishHostMetadataPreview('folder:Notes');await drain();
  equal(index.getNeighborhood('folder:Notes').children.map(row=>row.page.path),['folder:Notes/Sub'],'Membership remains correct');
  const invalidated=['visibility','topology','replacement','children-array'].includes(change);
  equal(scans,first+Number(invalidated),'Only actual proof dependencies may require another native count');
  equal(index.nativeFolderGateProofs.get(sub).proof.gates.bottom.visibleCount,change==='visibility'?0:change==='topology'?131:130,'Reused and refreshed proof totals are exact');
  equal(f.reads.length,reads,'Native count proofs acquire no Markdown bodies');equal(f.work.markdownEnumerations,0,'Native count refresh acquires no Markdown inventory');return true;
 }finally{o.close();}
})()`));


for(const retirement of ['scope','visibility','topology','purged','destroyed','native-replaced'])test('abandoned native gate count stops at its next checkpoint: '+retirement,async()=>scenario(`(async()=>{
 const o=await onDemandFixture('sixth-native-gate-cancellation',{indexingMode:'eager',showFolderNodes:true,maxItemCount:10}),{f,index}=o;let unblock;
 try{
  const retirement=${JSON.stringify(retirement)},root=f.app.vault.getRoot();let folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;root.children=[folder];
  folder.children=Array.from({length:130},(_,i)=>{const file=f.add('Notes/N'+i+'.md','');file.parent=folder;return file});
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};
  ok(await index.rebuild(),'Warm complete native graph');index.acknowledgeHostPresentation();
  const page=index.state.pages.get('folder:Notes'),gates=index.hostPreview.folderGates.bind(index.hostPreview);let live=true,retired=false,held=false,entered,clock=0,obsoleteLookups=0;
  const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
  index.hostPreview.runtime.now=()=>clock+=20;
  index.hostPreview.folderGates=(path,checkpoint,current)=>gates(path,async()=>{if(!held){held=true;entered();await hold;}await checkpoint?.();},current);
  const lookup=f.app.vault.getFileByPath;f.app.vault.getFileByPath=path=>{if(retired&&path.startsWith('Notes/'))obsoleteLookups++;return lookup(path)};
  const counting=index.prepareVisibleFolderGates([page],()=>live);await reached;retired=true;
  if(retirement==='scope')live=false;
  if(retirement==='visibility')o.settings.showPageNodes=false;
  if(retirement==='topology')index.invalidateHostStructure();
  if(retirement==='purged')ok(await index.purgePersistentIndexCache(),'Disposable cache purge');
  if(retirement==='destroyed')index.destroy();
  if(retirement==='native-replaced'){
    const replacement=new ContributorFolder();replacement.path=folder.path;replacement.name=folder.name;replacement.parent=root;replacement.children=folder.children;
    for(const file of replacement.children)file.parent=replacement;root.children=[replacement];folder=replacement;
  }
  unblock();await counting;
  equal(index.folderGateInfo.has(page),false,'Retired count is not published');
  equal(obsoleteLookups,0,'An abandoned gate count must not finish all native child validation after its owner retires');return true;
 }finally{unblock?.();o.close();}
})()`));

/** A compiled native preview must close its final lifetime before retaining reusable count proof. */
for(const retirement of ['purged','native-replaced'])test('completed native preview cannot repopulate count proofs after '+retirement,async()=>scenario(`(async()=>{
 const retirement=${JSON.stringify(retirement)},o=await onDemandFixture('native-proof-finality-'+retirement,{indexingMode:'eager',showFolderNodes:true}),{f,index}=o;let unblock,publishing;
 try{
  const root=f.app.vault.getRoot();let folder=new ContributorFolder();folder.path='Notes';folder.name='Notes';folder.parent=root;root.children=[folder];
  const file=f.add('Notes/N.md','');file.parent=folder;folder.children=[file];
  f.app.vault.getRoot=()=>root;f.app.vault.getFolderByPath=path=>path==='/'||path===''?root:path==='Notes'?folder:null;
  f.app.vault.getAbstractFileByPath=path=>f.files.get(path)??f.app.vault.getFolderByPath(path);
  delete index.sourceAcquisition.enableInventory;index.plugin.startupDiagnostics.processed=()=>{};ok(await index.rebuild(),'Warm complete graph');index.acknowledgeHostPresentation();
  const original=folder,build=index.hostPreview.build.bind(index.hostPreview);let entered;
  const reached=new Promise(resolve=>entered=resolve),hold=new Promise(resolve=>unblock=resolve);
  index.hostPreview.build=async(...args)=>{const ready=await build(...args);ok(ready,'Native compilation succeeds before retirement');entered();await hold;return ready};
  publishing=index.publishHostMetadataPreview('folder:Notes');await reached;
  if(retirement==='purged')ok(await index.purgePersistentIndexCache(),'Disposable cache purge');else{
    const replacement=new ContributorFolder();replacement.path=folder.path;replacement.name=folder.name;replacement.parent=root;replacement.children=[file];file.parent=replacement;root.children=[replacement];folder=replacement;
  }
  unblock();await publishing;
  equal(index.nativeFolderGateProofs.has(original),false,'The old native lifetime owns no retained proof');
  equal(index.nativeFolderGateProofs.has(folder),false,'Retirement cannot attach old results to a new native identity');
  equal(index.hostPreviewScopes.has('folder:Notes'),false,'No retired preview is published');return true;
 }finally{unblock?.();await publishing;o.close();}
})()`));
