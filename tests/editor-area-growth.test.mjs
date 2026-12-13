/** Actual shared binding/measurement and pure built-in layouts: editor rectangles remain whole
 * while their containing area grows temporarily. Native document content has a separate lane. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {plexViewModules,classicFixture,viewPage} from './support/plexViewFixture.mjs';
const M=await plexViewModules(['src/ui/plexViews/prepareScene.ts','src/ui/plexViews/classic/occurrenceEditor.ts',
 'src/core/plex/views/wuxing/definition.ts','src/core/plex/views/facets/layout.ts','src/core/plex/views/facets/templates.ts','src/adapters/obsidian/actionNode.ts',
 'src/ui/plexViews/areaVisibility.ts','src/ui/editorOverlayFrame.ts','src/ui/plexViews/occurrenceEditors.ts','src/application/PlexViewSession.ts','src/core/plex/views/registry.ts']);

for(const role of ['parent','child','left','right','sibling'])test(`Compass ${role} area grows in both axes around an exact large editor and restores on close`,()=>{
 const f=classicFixture(M),settings={...f.settings,parentMaxHeight:140,childMaxHeight:160,friendMaxHeight:140,siblingMaxHeight:120},before=JSON.stringify(settings);
 const normal=M.buildScene(f.neighborhood,f.index,settings,false,undefined,true),target=normal.nodes.find(node=>node.role===role),binding={id:'large-editor',viewId:'classic',occurrenceId:M.classicEditorKey(target,f.neighborhood.center.path),target:{nodeId:target.page.path,path:target.page.file.path,fileIdentity:'native'},dimensions:{width:920,height:700},mode:'source',closing:false};
 const opened=M.buildScene(f.neighborhood,f.index,settings,false,undefined,true,{binding,page:target.page}),area=opened.zoneAreas[role],viewport=opened.zoneViewports[role];
 assert(area.width>=968);assert(area.height>=772);if(viewport){assert(viewport.width>=968);assert(viewport.height>=732)}
 const editor=opened.nodes.find(node=>node.occurrenceId===binding.occurrenceId);assert.equal(editor.width,920);assert.equal(editor.height,700);
 assert(editor.x-editor.width/2>=area.left);assert(editor.x+editor.width/2<=area.left+area.width);
 if(viewport){const local=editor.y-viewport.contentTop,scroll=M.revealRowScrollTop(local,editor.height+32,0,viewport.height,viewport.contentHeight),displayY=viewport.top+local-scroll;
  assert(displayY-editor.height/2>=viewport.top);assert(displayY+editor.height/2<=viewport.top+viewport.height);
 }else{assert(editor.y-editor.height/2>=area.top);assert(editor.y+editor.height/2<=area.top+area.height)}
 assert.deepEqual(opened.nodes.find(node=>node.role==='center'),normal.nodes.find(node=>node.role==='center'));
 assert.equal(JSON.stringify(settings),before);assert.deepEqual(M.buildScene(f.neighborhood,f.index,settings,false,undefined,true),normal);
});

/** Finite cached canonical relationships; the renderer receives no body/acquisition capability. */
function facets(layout='circular'){
 const pages=new Map(['Focus','Neighbor','Other'].map(id=>{const page=viewPage(id);page.file.stat={mtime:1,size:1,ctime:1};return[id,page]}));
 const source={get:id=>pages.get(id),titleFor:page=>page.name,isVisiblePage:()=>true,captureSemanticGateRead:()=>({isCurrent:()=>true}),
  neighbours:(page,role)=>page.path==='Focus'&&role==='child'?['Neighbor','Other'].map(id=>({page:pages.get(id),role,relationType:1,linkDirection:1})):[],
  sortNeighbours:rows=>rows,viewScopeCoverage:()=>({coverage:'local',prepared:true,complete:true,pending:false}),explainRelationship:()=>null};
 const template=M.FACET_TEMPLATES['map-roles'],preset={...template,layout,regionWidth:200,regionHeight:160},settings={...M.migrateAndMergeSettings({groupRelations:false}),maxItemCount:16,
  canvasViewSettings:{wuxing:{version:2,values:{presets:{'map-roles':preset}}}}};
 const read=M.plexViewRead(source,()=>true,16,'Focus',256);read.properties={availability:()=> 'available',read:()=>({status:'available',value:'hub'})};
 const prepare=(bindings=[],editorSize)=>M.prepareViewScene(M.wuXingViewDefinition,read,source,'Focus',{version:1,preset:'map-roles'},settings,()=>true,editorSize,()=>true,
  {translate:key=>key,unfolded:new Set()},{bindings,supports:()=>true});
 return {pages,settings,prepare};
}

for(const layout of ['circular','horizontal','vertical','quadrants','concentric'])test(`Facets ${layout} keeps a neighbor editor in its phase/role area and fits its full measured body`,()=>{
 const f=facets(layout),normal=f.prepare();assert.equal(normal.failure,false);
 const target=normal.scene.nodes.find(node=>node.page.path==='Neighbor'),reference=M.actionNodeRef(target.page),binding={id:'facets-editor',viewId:'wuxing',occurrenceId:target.occurrenceId,
  target:{nodeId:'Neighbor',path:target.page.file.path,fileIdentity:reference.fileIdentity},dimensions:{width:920,height:700},mode:'source',closing:false};
 const before=JSON.stringify(f.settings),opened=f.prepare([binding]);assert.equal(opened.failure,false);
 const editor=opened.scene.nodes.find(node=>node.occurrenceId===target.occurrenceId),area=opened.scene.areas.find(area=>area.id===target.areaId),viewport=area.viewport;
 assert.equal(editor.areaId,target.areaId);assert.equal(editor.width,920);assert.equal(editor.height,700);assert(viewport.width>=968);assert(viewport.height>=732);
 assert.deepEqual(opened.scene.nodes.find(node=>node.page.path==='Focus'),normal.scene.nodes.find(node=>node.page.path==='Focus'));
 assert.equal(opened.projection.attention,'Focus');assert.equal(opened.scene.boundEditors[0].binding,binding);assert.equal(JSON.stringify(f.settings),before);
 assert.deepEqual(opened.projection.edges,normal.projection.edges);assert.deepEqual(f.prepare().scene,normal.scene);
});

test('Facets central automatic editor still uses the existing attention dimensions and hybrid mode is registered',()=>{
 const f=facets(),opened=f.prepare([],{width:660,height:410});assert.equal(opened.failure,false);
 assert.equal(M.wuXingViewDefinition.editorHosting,'attention-and-occurrence');const focus=opened.scene.nodes.find(node=>node.page.path==='Focus');assert.equal(focus.width,660);assert.equal(focus.height,410);
});

test('Facets saves occurrence intent without native authority and restores it through the same hybrid host policy',()=>{
 const registry=new M.PlexViewRegistry([{...M.wuXingViewDefinition,id:'classic',editorHosting:undefined},M.wuXingViewDefinition]),session=new M.PlexViewSession(registry,()=>{});
 session.select('wuxing');const opened=session.editors.open({viewId:'wuxing',occurrenceId:'exact-phase-note',target:{nodeId:'Neighbor',path:'Neighbor',fileIdentity:'native-instance'},dimensions:{width:920,height:700},mode:'source'});
 assert.equal(opened.status,'opened');const saved=JSON.parse(JSON.stringify(session.getState()));assert(!JSON.stringify(saved).includes('native-instance'));
 const restored=new M.PlexViewSession(registry,()=>{});restored.restore(saved);assert.equal(restored.definition.id,'wuxing');assert.equal(restored.editors.bindings.length,0);
 const intent=restored.readEditorIntent();assert.equal(intent.occurrenceId,'exact-phase-note');assert.deepEqual(intent.dimensions,{width:920,height:700});session.dispose();restored.dispose();
});

test('URL workspace intents require the exact web target and retain no native file token',()=>{
 const registry=new M.PlexViewRegistry([{...M.wuXingViewDefinition,id:'classic'},M.wuXingViewDefinition]);
 const session=new M.PlexViewSession(registry,()=>{});session.select('wuxing');
 const url='https://example.com/source?mode=reader',page={...viewPage(url),file:null,url};
 const target=M.occurrenceEditorTarget(page);
 const binding=session.editors.open({viewId:'wuxing',occurrenceId:'link-card',target,dimensions:{width:520,height:340},mode:'preview'}).binding;
 assert.deepEqual(binding.target,{kind:'url',nodeId:url,path:url});
 const restored=new M.PlexViewSession(registry,()=>{});restored.restore(JSON.parse(JSON.stringify(session.getState())));
 assert.deepEqual(restored.editors.bindings,[]);
 assert.deepEqual(restored.readEditorIntent()?.target,target);
 assert.deepEqual(M.restoreOccurrenceEditorTarget(restored.readEditorIntent().target,page,()=>true),target);
 assert.equal(M.resolveOccurrenceEditorPage(binding,{get:()=>page},()=>false),null);
 assert.equal(M.resolveOccurrenceEditorPage(binding,{get:()=>({...page,url:'https://example.com/other'})},()=>true),null);
 assert.equal(M.resolveOccurrenceEditorPage(binding,{get:()=>({...page,url:null,file:{path:url}})},()=>true),null);
 assert.equal(M.resolveOccurrenceEditorPage(binding,{get:()=>page},()=>true),page);
 session.dispose();restored.dispose();
});

test('trusted URL corner actions bind the displayed web card in each built-in canvas', async () => {
 const {canvasSceneFixture}=await import('./support/canvasSceneFixture.mjs');
 const {chromiumHarness}=await import('./support/browserTypeScript.mjs');
 const {plexViewBrowserModules}=await import('./support/plexViewBrowser.mjs');
 const output=await plexViewBrowserModules({captureNotices:true,platform:{isMobile:false,isIosApp:false,isWin:true}});
 const browser=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try {
  await browser.command('Emulation.setDeviceMetricsOverride',{width:1450,height:1100,deviceScaleFactor:1,mobile:false});
  await browser.evaluate(`(async()=>{${canvasSceneFixture}
   const video='https://youtu.be/dQw4w9WgXcQ',site='https://example.com/kplex';
   for(const [fixtureId,url] of [['B.md',video],['C.md',site]]){
    const page={...pages.get(fixtureId),path:url,name:fixtureId,file:null,url};
    pages.set(fixtureId,page);pages.set(url,page);
   }
   let coreEnabled=false,ui,release,unsubscribe,trust=[],delivered=[];
   plugin.app.viewRegistry={getViewCreatorByType:type=>coreEnabled&&type==='webviewer'?()=>{}:undefined};
   index.cachedViewRelation=(from,to,role)=>rows(pages.get(from),role).find(row=>row.page.path===to);
   const card=url=>ui.container.querySelector('[data-kplex-path="'+url+'"]');
   const button=url=>card(url)?.querySelector('.kplex-thought-corner-action');
   const close=()=>{release?.();unsubscribe?.();ui?.close();ui=undefined};
   window.urlButtonProbe={
    async mount(id){
     close();coreEnabled=false;trust=[];delivered=[];
     ui=await mount(M.builtInPlexViews.resolve(id));
     if(id==='elastic'){
      const members=new Map([['root',{id:'root',nodeId:'A.md',position:{x:-220,y:-40}}],
       ['video',{id:'video',nodeId:video,position:{x:50,y:140}}],
       ['site',{id:'site',nodeId:site,position:{x:315,y:-42}}]]);
      const document={members,seeds:new Set(members.keys()),frontiers:new Map(),suppressed:new Set(),localEdges:new Map(),suppressedEdges:new Set()};
      ui.props.elastic={documentKey:'web-cards',readOnly:false,labels:{exportHandle:'Drag or copy link'},
       projection:()=>({document}),admit:()=>{},toggle:()=>{},startMove:()=>null,page:path=>pages.get(path)};
     }
     ui.props.onActivate=()=>{throw Error('Opening an occurrence must not navigate')};
     ui.render();await wait();
     await ui.ports.current.implementations['view.fit'].execute({});await wait();
     check(card(video)&&card(site),'Both URL cards visible in '+id);
     check(!card(video).classList.contains('is-selected')&&!card(site).classList.contains('is-selected'),'Both cards initially off-attention');
     check(button(video)&&!button(video).disabled&&!button(site),'Recognized video is active without Web Viewer in '+id);
     release=plugin.actionManager.registerSurface({id:ui.props.actionSurfaceId,generation:1,
      get implementations(){return ui.ports.current.implementations},readSnapshot:()=>({mounted:true,visible:true,windowId:'main',
       center:M.actionNodeRef(pages.get('A.md')),selected:null,focusRegion:'graph',interactionRevision:0,viewRevision:ui.session.getSnapshot()})});
     unsubscribe=ui.session.subscribe(()=>queueMicrotask(()=>ui?.render()));
     ui.container.addEventListener('click',event=>{if(event.isTrusted&&event.target.closest('.kplex-thought-corner-action'))
      trust.push(event.target.closest('[data-kplex-path]').dataset.kplexPath)},true);
     for(const type of ['pointerdown','pointerup','click'])ui.container.addEventListener(type,event=>
      delivered.push([type,event.target.className,event.target.closest('[data-kplex-path]')?.dataset.kplexPath]),true);
     coreEnabled=true;ui.render();await wait();
     check(button(site)&&!button(site).disabled,'Ordinary web card is active with Web Viewer in '+id);
     return this.point(id);
    },
    point(id){
     const target=button(site).getBoundingClientRect(),x=Math.round(target.left+target.width/2),y=Math.round(target.top+target.height/2);
     const hit=document.elementFromPoint(x,y);
     check(button(site).contains(hit),'Visible URL control can receive native pointer input in '+id+' at '+x+','+y+' over '+hit?.outerHTML.slice(0,200));
     return {x,y};
    },
    async result(){
     await wait();await wait();
     const binding=ui.session.editors.bindings[0],overlay=ui.container.querySelector('.kplex-central-editor-overlay');
     const frame=overlay?.querySelector('webview');
     return {trust,delivered,attention:ui.props.activePath,target:binding?.target,occurrence:overlay?.dataset.kplexEditorOccurrence,
      bindingOccurrence:binding?.occurrenceId,web:frame?.getAttribute('src'),body:work.body,scans:work.scans};
    },
    async closeEditor(){
     const binding=ui.session.editors.bindings[0];
     const result=await plugin.actionManager.dispatch({id:'editor.collapse',source:'toolbar',surfaceId:ui.props.actionSurfaceId,args:{bindingId:binding.id}});
     await wait();return result.status==='completed'&&!ui.container.querySelector('webview')&&ui.session.editors.bindings.length===0;
    },close,
   };
  })()`);
  const site='https://example.com/kplex';
  for(const id of ['classic','wuxing','mindmap','elastic']){
   const initial=await browser.evaluate('window.urlButtonProbe.mount('+JSON.stringify(id)+')');
   await browser.command('Input.dispatchMouseEvent',{type:'mouseMoved',...initial});
   const point=await browser.evaluate('window.urlButtonProbe.point('+JSON.stringify(id)+')');
   await browser.command('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});
   await browser.command('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point});
   const result=await browser.evaluate('window.urlButtonProbe.result()');
   assert.deepEqual(result.trust,[site],id+' '+JSON.stringify(result.delivered));
   assert.equal(result.attention,'A.md',id);
   assert.deepEqual(result.target,{kind:'url',nodeId:site,path:site},id);
   assert(result.occurrence&&result.occurrence===result.bindingOccurrence,id);
   assert.equal(result.web,site,id);
   assert.equal(result.body,0,id);assert.equal(result.scans,0,id);
   assert.equal(await browser.evaluate('window.urlButtonProbe.closeEditor()'),true,id);
  }
  await browser.evaluate('window.urlButtonProbe.close()');
 } finally {await browser.cleanup();}
});


test('expanded native editor frames stay inside the canvas independently of camera and large node geometry',()=>{
 const node={x:10000,y:-10000,width:1400,height:900};
 for(const viewport of [{width:1200,height:900},{width:390,height:380}])for(const camera of [{x:-100000,y:12000,scale:3},{x:0,y:-1200,scale:.3}]){
  const frame=M.editorOverlayFrame(node,camera,viewport,true);
  assert(frame.left>=0&&frame.top>=34);assert(frame.left+frame.width<=viewport.width);assert(frame.top+frame.height<=viewport.height);
  assert.deepEqual(frame,M.editorOverlayFrame({...node,x:-node.x,y:-node.y},{x:500,y:500,scale:2},viewport,true));
 }
 assert.deepEqual(M.editorOverlayFrame({x:0,y:0,width:600,height:400},{x:400,y:300,scale:.5},{width:800,height:600},false),{left:250,top:200,width:300,height:200});
});

for(const extension of ['pdf','png','mp4','webm'])test(extension+' occurrence admission delegates native eligibility and preserves exact file identity',()=>{
 const f=classicFixture(M),page=f.neighborhood.center;page.file.extension=extension;
 const reference=M.actionNodeRef(page),binding={target:{nodeId:reference.identity,path:page.file.path,fileIdentity:reference.fileIdentity}};
 const source={get:()=>page};assert.equal(M.resolveOccurrenceEditorPage(binding,source,()=>true),page);
 assert.equal(M.resolveOccurrenceEditorPage(binding,source,()=>false),null);
 page.file={...page.file};assert.equal(M.resolveOccurrenceEditorPage(binding,source,()=>true),null);
});


/** Preserve the same rectangular aperture without the partially supported CSS clip-path feature. */
test('native editor clipping preserves full, cropped and empty rectangular apertures', () => {
  const box = {left: 10, top: 20, width: 100, height: 80};
  assert.equal(M.editorOverlayClip(box, box), 'rect(0px, 100px, 80px, 0px)');
  assert.equal(M.editorOverlayClip(box, {left: 40, top: 30, width: 50, height: 40}), 'rect(10px, 80px, 50px, 30px)');
  assert.equal(M.editorOverlayClip(box, {left: -20, top: -20, width: 20, height: 20}), 'rect(0px, -10px, -20px, 0px)');
  assert.equal(M.editorOverlayClip(box, {left: 200, top: 200, width: 20, height: 20}), 'rect(180px, 100px, 80px, 190px)');
});

/** Real CSS hit testing protects native document clipping and the independent recovery toolbar. */
test('legacy editor aperture clips document input while recovery controls remain reachable', async () => {
  const {readFileSync} = await import('node:fs');
  const {browserBundle, chromiumHarness} = await import('./support/browserTypeScript.mjs');
  const browser = await chromiumHarness(await browserBundle(['src/ui/editorOverlayFrame.ts']));
  try {
    const css = readFileSync(new URL('../styles.css', import.meta.url), 'utf8');
    assert(!/clip-path\s*:/.test(css));
    const result = await browser.evaluate(`(() => {
      const style = document.createElement('style'); style.textContent = ${JSON.stringify(css)}; document.head.append(style);
      document.body.innerHTML = '<div id="frame" class="kplex-central-editor-overlay is-area-clipped" style="left:20px;top:30px;width:240px;height:180px;padding:0;border:0"><div class="kplex-central-editor-content"><div id="document" class="kplex-central-editor-document"><button id="outside" style="position:absolute;left:0;top:0;width:30px;height:30px">Outside</button><button id="inside" style="position:absolute;left:80px;top:60px;width:40px;height:30px">Inside</button></div><div class="kplex-central-editor-toolbar" style="left:0;top:-25px;right:auto;width:60px;height:20px"><button id="recover">Close</button></div></div></div>';
      const frame = document.getElementById('frame'), native = document.getElementById('document');
      const clip = sourceModules.editorOverlayClip({left:20,top:30,width:240,height:180},{left:70,top:70,width:100,height:80});
      frame.style.setProperty('--kplex-editor-body-clip',clip); frame.style.setProperty('--kplex-editor-frame-clip',clip);
      const hit = id => {const el=document.getElementById(id),r=el.getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)===el};
      const clipped = getComputedStyle(native).clip!=='auto', inside=hit('inside'), outside=hit('outside'), recovery=hit('recover');
      frame.classList.add('is-native-view-fullscreen'); const released=getComputedStyle(native).clip==='auto';
      return {clipped,inside,outside,recovery,released};
    })()`);
    assert.deepEqual(result, {clipped:true,inside:true,outside:false,recovery:true,released:true});
  } finally {await browser.cleanup();}
});
