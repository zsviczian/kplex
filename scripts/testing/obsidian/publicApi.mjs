/** Native v1 acceptance against the exact staged build in the explicitly selected Small vault.
 * Reads run through the same public surface used by official CLI eval; setup/actions are kept
 * outside passive-work measurement. Existing notes are reused, and all settings/layout restore. */
import {runControlledProbe} from './controlledProbe.mjs';
import {validateTarget} from './runner.mjs';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';

/** Exercise independent committed canvases and bounded graph/configuration reads in Obsidian. */
async function scenario(app,c){
  const p=app.plugins.plugins['k-plex'],api=window.kplexApi?.v1;
  if(window.kplexApi!==p?.api)throw Error('Global and plugin API roots differ');
  if(!api||app.vault.getFiles().length>=1000||app.setting.isOpen)throw Error('Loaded disposable Small vault required');
  const settings=structuredClone(p.settings),policy=p.savedSettingsPolicy,layout=app.workspace.getLayout(),restores=[],hosts=[],cases=[];
  const work={reads:0,parses:0,acquisitions:0,rebuilds:0,semantic:0,allPages:0};
  c.progress={phase:'setup',cases,work};
  /** Retain precise assertions while fencing a timed-out controller. */
  const check=(value,message)=>{if(c.closed||!value)throw Error(message);};
  /** Wait for actual committed state rather than inferring it from an action receipt. */
  const until=async(read,message)=>{const end=Date.now()+30000;while(!read()){check(Date.now()<end,message);await new Promise(resolve=>window.setTimeout(resolve,40));}};
  /** Observe existing operations unchanged and restore their exact owners independently. */
  const observe=(owner,key,counter)=>{const original=owner[key];check(typeof original==='function','Missing measured owner '+key);owner[key]=function(...args){work[counter]++;return original.apply(this,args)};restores.push(()=>owner[key]=original);};
  /** Only structured successful public values enter subsequent acceptance steps. */
  const value=result=>{check(result?.ok,'Public failure: '+JSON.stringify(result));return result.value;};
  const previousCanvasIds=new Set(value(api.canvases()).map(row=>row.id));
  /** Find the exact API identity from the native session's root, never from global focus. */
  const canvasFor=path=>value(api.canvases()).find(row=>!previousCanvasIds.has(row.id)&&row.root===path);
  /** A snapshot must be available and carry its exact root/attention independently of readiness. */
  const snapshot=(id,path)=>{const result=api.canvas({canvasId:id});return result.ok&&result.value.canvas.root===path&&result.value.canvas.attention===path?result.value:null;};
  try{
    await until(()=>!p.isStartupInitializing()&&!p.index.hasActiveSemanticPreparation(),'Startup did not settle');
    value(api.ontology({requireComplete:true}));const initialStatus=value(api.status());value(api.capabilities());
    if(!initialStatus.coverage.complete)check(api.search({query:'',requireComplete:true}).error?.code==='INDEX_INCOMPLETE','Incomplete index falsely proved complete');
    Object.assign(p.settings,{documentSyncMode:'off',sidecarOpen:false,embedCentralNode:false,animationSpeed:0});
    const files=app.vault.getMarkdownFiles().filter(file=>p.index.getVaultSearchPage(file.path));check(files.length>=3,'Existing fixture notes unavailable');
    const paths=files.slice(0,3).map(file=>file.path);
    const a=app.workspace.getLeaf('tab');hosts.push(a);await a.setViewState({type:'k-plex-react-view',active:true});await a.view.waitUntilReady();
    const b=app.workspace.createLeafBySplit(a,'vertical',false);hosts.push(b);await b.setViewState({type:'k-plex-react-view',active:true});await b.view.waitUntilReady();
    p.notifyNavigation(paths[0],a);p.notifyNavigation(paths[1],b);
    await until(()=>canvasFor(paths[0])&&canvasFor(paths[1]),'Independent public canvas registrations absent');
    const first=canvasFor(paths[0]),second=canvasFor(paths[1]);check(first.id!==second.id,'Canvas identities collided');
    await until(()=>snapshot(first.id,paths[0])&&snapshot(second.id,paths[1]),'Committed scenes unavailable');
    check(api.canvas().error?.code==='AMBIGUOUS_CANVAS','Omitted canvas did not reject ambiguity');
    const selection=await api.selectView({canvasId:second.id,viewId:'mindmap'});
    value(selection);await until(()=>value(api.canvases()).find(row=>row.id===second.id)?.viewId==='mindmap','Selected view did not commit');
    check(value(api.canvases()).find(row=>row.id===first.id)?.viewId===first.viewId,'View selection crossed canvases');
    const nav=value(await api.navigate({canvasId:first.id,path:paths[2]}));check(['accepted','completed'].includes(nav.status),'Invalid action receipt');
    await until(()=>snapshot(first.id,paths[2]),'Targeted navigation did not commit');
    check(snapshot(second.id,paths[1]),'Navigation crossed canvases');
    const root=a.view.contentEl.querySelector('.kplex-app');root.querySelector('.kplex-filter-trigger').click();
    await until(()=>root.ownerDocument.querySelector('.kplex-filter-panel .kplex-quick-lens-row input'),'Native quick filter absent');
    const filter=root.ownerDocument.querySelector('.kplex-filter-panel .kplex-quick-lens-row input'),owner=filter.ownerDocument.defaultView;
    Object.getOwnPropertyDescriptor(owner.HTMLInputElement.prototype,'value').set.call(filter,'Kplex240 filter');filter.dispatchEvent(new owner.Event('input',{bubbles:true}));
    await until(()=>snapshot(first.id,paths[2])?.filters.quick?.value==='Kplex240 filter','Captured quick filter did not commit');root.querySelector('.kplex-filter-trigger').click();
    check(snapshot(second.id,paths[1])?.filters.quick?.value==='','Quick filter crossed canvases');
    cases.push('two simultaneous canvases retain independent roots, views, filters and targeted actions');
    await until(()=>!p.index.hasActiveSemanticPreparation(),'Action source work did not settle');
    for(const [owner,key,counter]of [[app.vault,'read','reads'],[app.vault,'cachedRead','reads'],[p.index.sourceAcquisition,'parse','parses'],[p.index.sourceAcquisition,'acquire','acquisitions'],[p.index,'rebuild','rebuilds'],[p.index,'invalidateSemanticPolicy','semantic'],[p.index,'allPages','allPages']])observe(owner,key,counter);
    c.progress.phase='passive public reads';
    for(let n=0;n<12;n++){
      const status=value(api.status()),ontology=value(api.ontology()),scene=value(api.canvas({canvasId:first.id}));
      check(typeof scene.sourceRevision==='number'&&typeof scene.configurationRevision==='number','Snapshot revision coordinates absent');
      check(scene.occurrences.some(row=>row.nodeId===paths[2]),'Committed center absent from semantic snapshot');
      check(scene.occurrences.every(row=>row.inViewport===false||row.included===true),'Viewport membership ignored filtering');
      check(scene.connections.every(edge=>edge.kind==='semantic'||edge.sourceNodeId===null&&edge.targetNodeId===null),'Structural edge invented canonical identity');
      value(api.node({id:paths[2]}));value(api.search({query:'',limit:10}));value(api.neighbors({id:paths[2],limit:10}));value(api.evidence({sourceId:paths[0],targetId:paths[1],limit:10}));
      value(api.context({canvasId:first.id}));value(api.ontologyGuide({format:'markdown'}));
      const exported=value(api.exportMarkdown({canvasId:second.id}));check(exported.nodes>0&&typeof exported.markdown==='string'&&exported.canvasId===second.id,'Shared Mind Map exporter unavailable');
      const graph=value(api.query({query:'query Native($id:ID!,$canvas:ID!){ ontology{fields{name description partner}} node(id:$id){id kind} canvas(canvasId:$canvas){sourceRevision configurationRevision scenePending occurrences{id nodeId included inViewport}} }',variables:{id:paths[2],canvas:first.id}}));
      check(!graph.errors,'GraphQL failed: '+JSON.stringify(graph.errors));
      check(Array.isArray(ontology.fields)&&typeof status.coverage.complete==='boolean','Readiness DTO missing');
    }
    check(value(api.query({query:'{__schema{queryType{name} mutationType{name}}}'})).data.__schema.mutationType===null,'GraphQL exposed mutations');
    const mutation=api.query({query:'mutation { navigate }'});check(!mutation.ok&&mutation.error.code==='UNSUPPORTED','Mutation was accepted');
    check(api.search({query:'',limit:201}).error?.code==='INVALID_ARGUMENT','Page limit was silently enlarged');
    check(api.node({id:paths[2],isCancelled:()=>true}).error?.code==='CANCELLED','Cancellation ignored');
    const revision=api.status().revision;check(api.node({id:paths[2],expectedRevision:{...revision,source:revision.source-1}}).error?.code==='STALE_REVISION','Stale publication accepted');
    for(const key of Object.keys(work))check(work[key]===0,'Passive API caused '+key);
    cases.push('repeated JSON, context Markdown, shared Mind Map export and actual GraphQL reads perform zero source/index work');
    cases.push('GraphQL introspection, mutation refusal, bounds, cancellation and revision fences');
    const surface=[...p.actionSurfaceHosts].find(([,host])=>host.leaf===b)?.[0];check(surface,'Native export action surface absent');
    const opened=await p.actionManager.dispatch({id:'view.export.markdown',source:'internal',surfaceId:surface});check(opened.status==='opened','Native shared exporter refused');
    await until(()=>b.view.contentEl.ownerDocument.querySelector('.kplex-mindmap-markdown-export'),'Native Markdown preview absent');
    const modal=b.view.contentEl.ownerDocument.querySelector('.kplex-mindmap-markdown-export');
    check(modal.querySelector('textarea').value===value(api.exportMarkdown({canvasId:second.id})).markdown,'Public and native Markdown exporters differ');
    const cancel=[...modal.querySelectorAll('button')].find(button=>button.textContent===p.translator('common.cancel'));check(cancel,'Native export close action absent');cancel.click();
    for(const key of Object.keys(work))check(work[key]===0,'Shared Markdown export caused '+key);cases.push('public Markdown bytes equal the native shared export preview');
    const config=value(api.configuration.list());check(config.totals&&Array.isArray(config.presets),'Configuration inventory absent');
    const preset=config.presets.find(item=>item.available);
    if(preset){const exported=value(api.configuration.export({kind:'facets',id:preset.id,allowPrivate:true}));const validated=value(api.configuration.validate(exported));check(validated.status==='valid','Native exported package failed canonical validation');cases.push('configuration inventory and canonical package export/validation');}
    const targetId='kplex240-native-lens';check(!p.settings.graphLenses.some(lens=>lens.id===targetId),'Native lens fixture collision');
    const pkg={format:'kplex-preset',version:1,kind:'lens',id:targetId,aiContext:'Native API acceptance',lens:{id:targetId,name:'Native API acceptance',scope:'node',mode:'include',expression:'note.state == "draft"'}};
    const reviewed=value(api.configuration.preview(pkg,{targetId,replace:false,lensIds:[],replacePalette:[]}));
    check((await api.configuration.apply({previewId:reviewed.previewId,confirm:false})).error?.code==='CONFIRMATION_REQUIRED','Configuration apply omitted confirmation');
    const saved=value(await api.configuration.apply({previewId:reviewed.previewId,confirm:true}));
    check(saved.state==='saved'&&saved.verified&&saved.readback.enabled===false,'Native queued import did not verify disabled lens');
    check((await api.configuration.apply({previewId:reviewed.previewId,confirm:true})).error?.code==='STALE_REVISION','Consumed preview replayed');
    for(const key of Object.keys(work))check(work[key]===0,'Disabled configuration import caused '+key);
    cases.push('confirmed one-shot queued configuration import, disabled lens and durable readback');
    for(const restore of restores.splice(0).reverse())restore();
    c.progress.phase='committed style inspection';
    const nodeLensId='kplex-native-style-node',linkLensId='kplex-native-style-link',nodeColor='#127cc1',linkColor='#914f37';
    check(!p.settings.graphLenses.some(lens=>lens.id===nodeLensId||lens.id===linkLensId),'Style lens fixture identity collision');
    const center=()=>snapshot(first.id,paths[2])?.occurrences.find(row=>row.role==='center'&&row.nodeId===paths[2]);
    /** Use exact committed IDs, while matching DOM through its independently rendered identity. */
    const centerCard=()=>[...root.querySelectorAll('.kplex-thought.kplex-role-center')].find(row=>row.dataset.kplexPath===paths[2]);
    const inspectNode=()=>center()&&api.inspectStyle({canvasId:first.id,kind:'node',id:center().id});
    await until(()=>inspectNode()?.ok&&centerCard(),'Current center style is unavailable');
    const initialStyle=inspectNode(),initialBorder=centerCard().style.borderColor;
    check(initialStyle.value.layers.every(layer=>layer.sources.every(item=>item.id!==nodeLensId)),'Initial style reported an absent lens');
    /** Find a painted semantic link from the existing fixture views without creating vault notes. */
    const existingLink=()=>{
      for(const [canvasId,path,host]of [[second.id,paths[1],b],[first.id,paths[2],a]]){
        const scene=snapshot(canvasId,path);if(!scene||scene.scenePending)continue;
        const hits=[...host.view.contentEl.querySelectorAll('.kplex-edge-hit')];
        for(const connection of scene.connections){
          if(connection.kind!=='semantic'||!connection.definition||connection.definition.includes(','))continue;
          const painted=hits.find(row=>row.dataset.kplexEdgeId===connection.id)?.parentElement?.querySelector('.kplex-edge-visible');
          const inspected=api.inspectStyle({canvasId,kind:'link',id:connection.id});
          if(painted&&inspected.ok)return{canvasId,connection,host,inspected,stroke:painted.getAttribute('stroke')};
        }
      }
      return null;
    };
    const link=existingLink();
    const nodeLens={id:nodeLensId,name:'Native node style',scope:'node',mode:'style',expression:'node.path == '+JSON.stringify(paths[2]),style:{node:{borderColor:nodeColor}}};
    const linkLens=link?{id:linkLensId,name:'Native link style',scope:'edge',mode:'style',expression:'edge.definition == '+JSON.stringify(link.connection.definition),
      style:{edge:{strokeColor:linkColor}}}:null;
    const lensDraft=linkLens?[nodeLens,linkLens]:[nodeLens];
    const ownedLensIds=new Set(lensDraft.map(lens=>lens.id));
    /** Use the same queued lens owner as the native lens toggle; await renderer admission separately. */
    const setEnabled=async enabled=>{
      const result=await p.setGraphLenses([...p.settings.graphLenses.filter(lens=>!ownedLensIds.has(lens.id)),...lensDraft.map(lens=>({...lens,enabled}))]);
      check(!result.refreshPending,'Native lens settings refresh remained pending');
    };
    const inspectLink=()=>link&&api.inspectStyle({canvasId:link.canvasId,kind:'link',id:link.connection.id});
    const linkStroke=()=>link&&[...link.host.view.contentEl.querySelectorAll('.kplex-edge-hit')].find(row=>row.dataset.kplexEdgeId===link.connection.id)
      ?.parentElement?.querySelector('.kplex-edge-visible')?.getAttribute('stroke');
    await setEnabled(true);
    await until(()=>inspectNode()?.value?.effective.borderColor===nodeColor&&centerCard()?.style.borderColor==='rgb(18, 124, 193)','Enabled node lens did not match render style');
    const styledNode=value(inspectNode()),nodeWinner=styledNode.layers[styledNode.winners.borderColor];
    check(JSON.stringify(styledNode.withoutStyleLenses.borderColor)===JSON.stringify(initialStyle.value.withoutStyleLenses.borderColor)&&nodeWinner?.sources[0]?.id===nodeLensId,'Node baseline or winning layer differs');
    check(api.inspectStyle({canvasId:first.id,kind:'node',id:center().id,expectedRevision:initialStyle.revision}).error?.code==='STALE_REVISION','Old style frame survived a saved lens change');
    if(link){
      await until(()=>inspectLink()?.value?.effective.strokeColor===linkColor&&linkStroke()===linkColor,'Enabled link lens did not match SVG style');
      const styledLink=value(inspectLink()),winner=styledLink.layers[styledLink.winners.strokeColor];
      check(winner?.sources[0]?.id===linkLensId&&JSON.stringify(styledLink.withoutStyleLenses.strokeColor)===JSON.stringify(link.inspected.value.withoutStyleLenses.strokeColor),'Connector baseline or winning layer differs');
    }
    await setEnabled(false);
    /** Wait for both the published trace and native paint to return to the opening values. */
    const lensAbsent=(result,id)=>result?.ok&&result.value.layers.every(layer=>layer.sources.every(item=>item.id!==id));
    await until(()=>lensAbsent(inspectNode(),nodeLensId)&&centerCard()?.style.borderColor===initialBorder,'Disabled node lens did not restore paint');
    if(link)await until(()=>lensAbsent(inspectLink(),linkLensId)&&linkStroke()===link.stroke,'Disabled link lens did not restore SVG paint');
    cases.push(link?'node and connector style traces match native paint with lenses on and off':'node style trace matches native paint with lenses on and off; no existing painted ontology link in these fixture canvases');
    const popout=app.workspace.getLeaf('window');hosts.push(popout);await popout.setViewState({type:'k-plex-react-view',active:true});await popout.view.waitUntilReady();
    check(popout.getContainer().win.kplexApi===window.kplexApi,'Popout global API root differs');p.notifyNavigation(paths[0],popout);
    await until(()=>value(api.canvases()).some(row=>!previousCanvasIds.has(row.id)&&row.surface==='popout'&&row.root===paths[0]),'Popout public canvas absent');
    const remote=value(api.canvases()).find(row=>!previousCanvasIds.has(row.id)&&row.surface==='popout'&&row.root===paths[0]);await until(()=>snapshot(remote.id,paths[0]),'Popout committed frame absent');
    value(await api.selectView({canvasId:remote.id,viewId:'mindmap'}));await until(()=>value(api.canvases()).find(row=>row.id===remote.id)?.viewId==='mindmap','Popout view did not commit');
    check(snapshot(second.id,paths[1]),'Popout action moved main canvas');cases.push('native popout snapshot and isolated view action');
    value(await api.selectView({canvasId:remote.id,viewId:'wuxing'}));await until(()=>snapshot(remote.id,paths[0])?.canvas.viewId==='wuxing','Facets view did not commit');
    const selectedPreset=snapshot(remote.id,paths[0]).preset?.id,nextPreset=config.presets.find(item=>item.available&&item.id!==selectedPreset);
    check(nextPreset,'Independent configured preset unavailable');value(await api.selectPreset({canvasId:remote.id,presetId:nextPreset.id}));
    await until(()=>snapshot(remote.id,paths[0])?.preset?.id===nextPreset.id,'Targeted preset did not commit');
    check(snapshot(second.id,paths[1])?.canvas.viewId==='mindmap','Preset selection crossed canvases');cases.push('captured Facets preset selection and verified per-canvas readback');
    const destination=a.parent;check(destination&&popout.parent,'Native migration parents absent');popout.parent.removeChild(popout);destination.insertChild(destination.children.length,popout);
    await until(()=>value(api.canvases()).find(row=>row.id===remote.id)?.surface==='main'&&snapshot(remote.id,paths[0]),'Migrated canvas identity or frame was lost');
    check(snapshot(remote.id,paths[0]).preset?.id===nextPreset.id,'Migration lost the native session preset');cases.push('popout-to-main migration preserves canvas identity and committed session state');
    return {cases,work,canvases:value(api.canvases()).length,coverage:value(api.coverage()),limitations:'Windows desktop native CLI. macOS and physical mobile remain separate environments; no paint/performance claim.'};
  }finally{
    const errors=[];
    /** Cleanup continues after an independent restoration failure. */
    const clean=async run=>{try{await run()}catch(error){errors.push(String(error))}};
    for(const restore of restores.reverse())await clean(restore);
    for(const host of hosts.reverse())await clean(()=>host.detach());
    await clean(()=>p.settingsWriteQueue);p.settings=settings;p.savedSettingsPolicy=policy;
    await clean(()=>p.saveSettings(false,false));await clean(()=>app.workspace.changeLayout(layout));
    await new Promise(resolve=>window.setTimeout(resolve,2500));await clean(()=>app.vault.adapter.write(p.manifest.dir+'/data.json',c.originalData));
    if(errors.length)throw Error('Public API cleanup: '+errors.join('; '));
  }
}

if(process.env.KPLEX_TEST_VAULT_NAME!=='kplex-test-small')throw Error('Explicit disposable Small vault required');
const target=validateTarget({vaultName:process.env.KPLEX_TEST_VAULT_NAME,vaultPath:process.env.KPLEX_TEST_VAULT_PATH,configDir:process.env.KPLEX_TEST_CONFIG_DIR});
await runControlledProbe('public-api-240',scenario,'c.originalData='+JSON.stringify(readFileSync(join(target.pluginDir,'data.json'),'utf8'))+';',[
  'src/main.ts','src/application/PublicApi.ts','src/application/PublicApiConfiguration.ts','src/application/PublicCanvasRegistry.ts',
  'src/adapters/obsidian/publicApiGraphql.ts','src/adapters/obsidian/publicApiWindow.ts','src/publicApi/createPublicApi.ts','src/ui/App.tsx','src/ui/PlexGraph.tsx','src/ui/publicCanvasScene.ts','src/ui/publicCanvasStyle.ts','src/core/plex/lens.ts',
]);
