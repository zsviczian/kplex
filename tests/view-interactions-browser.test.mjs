/** Targeted actual shared canvas interaction checks. Native host facts are finite fixtures;
 * view projection/layout, hint presentation, action acceptance and semantic button/touch dispatch are production.
 * Touch-capable disclosure assertions preserve a16px symbol and a44px hit target, including
 * Windows hybrid devices whose fine pointer does not remove their independent touch capability. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {chromiumHarness} from './support/browserTypeScript.mjs';
import {plexViewBrowserModules} from './support/plexViewBrowser.mjs';
import {canvasSceneFixture} from './support/canvasSceneFixture.mjs';
const output=await plexViewBrowserModules({captureNotices:true,platform:{isMobile:false,isIosApp:false,isWin:true}});
const register=`
 const releases=[];
 const attach=ui=>{const release=plugin.actionManager.registerSurface({id:ui.props.actionSurfaceId,generation:1,
  get implementations(){return ui.ports.current.implementations},readSnapshot:()=>({mounted:true,visible:true,windowId:'interaction',
   center:M.actionNodeRef(pages.get(ui.props.activePath)),selected:ui.ports.current.readSelected(),focusRegion:'graph',interactionRevision:0,viewRevision:ui.session.getSnapshot()})});releases.push(release);
  ui.props.onActivate=(page,intent)=>{if(ui.session.definition.navigation==='rooted'){check(intent==='destination','Rooted activation must use accepted destination');check(ui.session.setRoot(page.path),'Root admission');}
   ui.props.activePath=page.path;ui.render();return true};ui.render();return ui};
 const dispatch=async(ui,id)=>{const result=await plugin.actionManager.dispatch({id,source:'local-hotkey',surfaceId:ui.props.actionSurfaceId});ui.render();await wait();return result};
`;

test('Compass paints each child route from its center gate to its own child gate', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  try {
    await host.command('Emulation.setDeviceMetricsOverride', {width:1200, height:900, deviceScaleFactor:1, mobile:false});
    const result = await host.evaluate(`(async()=>{${canvasSceneFixture}
      const ui = await mount(M.builtInPlexViews.resolve('classic'));
      /** Bind physical gate centers to the current CSS geometry. */
      const gate = (path, side) => ui.container.querySelector('[data-kplex-path="'+path+'"] [data-kplex-gate="'+side+'"]');
      /** Read SVG endpoints in the same viewport coordinate space as the gates. */
      const endpoint = (route, distance) => route.getPointAtLength(distance).matrixTransform(route.getScreenCTM());
      /** Allow subpixel differences and the card's one-pixel border. */
      const touches = (point, gateElement) => {
        const rect = gateElement.getBoundingClientRect();
        return Math.hypot(point.x-(rect.left+rect.width/2), point.y-(rect.top+rect.height/2)) <= 2;
      };
      /** Identify routes by their actual endpoints and require that paint and hit geometry agree. */
      const read = () => {
        const origin = gate('A.md','bottom');
        return [...ui.container.querySelectorAll('.kplex-edge-hit')].map(route => {
          const paint = route.parentElement.querySelector('.kplex-edge-visible');
          const from = endpoint(route,0), to = endpoint(route,route.getTotalLength());
          const targets = ['B.md','C.md'].filter(path => touches(to,gate(path,'top')));
          return {fromCenter:touches(from,origin), targets, samePaint:paint.getAttribute('d')===route.getAttribute('d')};
        });
      };
      try {
        const before = read();
        const route = ui.container.querySelector('.kplex-edge-hit');
        const parent = route.parentElement;
        parent.removeChild(route);
        const missingRoute = read();
        parent.append(route);
        gate('C.md','top').style.transform = 'translateY(-30px)';
        const misplacedGate = read();
        return {before, missingRoute, misplacedGate};
      } finally { ui.close(); }
    })()`);
    assert.equal(result.before.length, 2);
    assert(result.before.every(route => route.fromCenter && route.samePaint));
    assert.deepEqual(result.before.flatMap(route => route.targets).sort(), ['B.md', 'C.md']);
    assert.equal(result.missingRoute.length, 1, 'The comparison detects a missing route');
    assert.deepEqual(result.misplacedGate.flatMap(route => route.targets), ['B.md'], 'The comparison detects a displaced gate');
  } finally { await host.cleanup(); }
});

test('trusted Compass card input commits the clicked canonical destination', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  /** Send Chromium's real pointer input to the visible card, including its listener hit test. */
  async function click(path) {
    const point = await host.evaluate(`window.navigationProbe.point(${JSON.stringify(path)})`);
    await host.command('Input.dispatchMouseEvent', {type:'mouseMoved',...point});
    await host.command('Input.dispatchMouseEvent', {type:'mousePressed',button:'left',clickCount:1,...point});
    await host.command('Input.dispatchMouseEvent', {type:'mouseReleased',button:'left',clickCount:1,...point});
    return host.evaluate('window.navigationProbe.read()');
  }
  try {
    await host.command('Emulation.setDeviceMetricsOverride', {width:1200,height:900,deviceScaleFactor:1,mobile:false});
    await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
      const ui = attach(await mount(M.builtInPlexViews.resolve('classic')));
      const realActivate = ui.props.onActivate;
      let trustedPath = null;
      /** Maintain a witness for the real delivered click, independent of the activation result. */
      const onClick = event => {if(event.isTrusted) trustedPath=event.target.closest('[data-kplex-path]')?.dataset.kplexPath;};
      ui.container.addEventListener('click',onClick,true);
      window.navigationProbe = {
        point(path) {
          const target = [...ui.container.querySelectorAll('.kplex-thought')].find(node=>node.dataset.kplexPath===path);
          const box = target.getBoundingClientRect(), x=box.left+box.width/2, y=box.top+box.height/2;
          check(target.contains(document.elementFromPoint(x,y)),'Native input target is obstructed');
          return {x,y};
        },
        async read() {await wait();return {trustedPath,center:ui.container.querySelector('.kplex-role-center').dataset.kplexPath};},
        async misroute() {trustedPath=null;realActivate(pages.get('A.md'));ui.props.onActivate=()=>realActivate(pages.get('C.md'));ui.render();await wait();},
        close() {ui.container.removeEventListener('click',onClick,true);for(const release of releases)release();ui.close();},
      };
      return true;
    })()`);
    const actual = await click('B.md');
    assert.deepEqual(actual,{trustedPath:'B.md',center:'B.md'});
    await host.evaluate('window.navigationProbe.misroute()');
    const wrong = await click('B.md');
    assert.deepEqual(wrong,{trustedPath:'B.md',center:'C.md'});
    assert.notDeepEqual(wrong,actual,'The destination assertion must detect a misrouted click');
    await host.evaluate('window.navigationProbe.close()');
  } finally { await host.cleanup(); }
});

test('Elastic Shift-click and Select menu build a visible group that moves in one drag', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  const mouse = (type, point, extra = {}) => host.command('Input.dispatchMouseEvent',{type,...point,...extra});
  const click = async id => {
    const point = await host.evaluate(`window.groupProbe.point(${JSON.stringify(id)})`);
    await mouse('mousePressed',point,{button:'left',clickCount:1,modifiers:8});
    await mouse('mouseReleased',point,{button:'left',clickCount:1,modifiers:8});
    return host.evaluate('window.groupProbe.state()');
  };
  try {
    await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
    await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
      const ui=attach(await mount(M.builtInPlexViews.resolve('elastic'))), moves=[], commits=[];
      let shown;
      plugin.captureAppearanceOwner=()=>({});plugin.isAppearanceOwnerCurrent=()=>true;
      plugin.showKplexMenuAtPosition=menu=>{shown=menu;};
      plugin.isPinned=()=>false;plugin.dailyNoteGapDirections=()=>[];plugin.ontologyFieldsForRole=()=>[];
      plugin.getFileOpenMenuState=()=>({focusOpenTab:false,adjacentPane:false,popoutWindow:false});
      plugin.canShowNodeProperties=()=>false;plugin.canInitializeNodeProperties=()=>false;
      ui.props.onActivate=page=>{moves.push(page.path);return true;};
      let documentModel={members:new Map([['a',{id:'a',nodeId:'A.md',position:{x:-220,y:-40}}],
        ['b',{id:'b',nodeId:'B.md',position:{x:10,y:145}}],['c',{id:'c',nodeId:'C.md',position:{x:260,y:-42}}]]),
        seeds:new Set(['a','b','c']),frontiers:new Map(),suppressed:new Set(),localEdges:new Map(),suppressedEdges:new Set()};
      ui.props.elastic={documentKey:'selection-fixture',readOnly:false,alwaysShowGates:true,
        labels:{exportHandle:'Drag or copy link',expand:'Expand',collapse:'Fold',expandRole:'By relationship'},
        projection:(_bounds,_selected,accepts)=>({document:documentModel,accepts}),admit:()=>{},toggle:()=>{},
        startMove:(origin,depth,_connections,selected)=>{
          const weights=new Map([...(selected??[origin])].map(id=>[id,1]));
          return {weights,commit:delta=>{
            commits.push({origin,depth,selected:[...weights.keys()],delta});
            const members=new Map(documentModel.members);
            for(const id of weights.keys()){
              const card=members.get(id);
              members.set(id,{...card,position:{x:card.position.x+delta.x,y:card.position.y+delta.y}});
            }
            documentModel={...documentModel,members};ui.props.elastic={...ui.props.elastic};ui.render();
          }};
        }};
      ui.props.lenses=M.compileGraphLensDefinitions([{id:'hide-c',name:'Hide C',enabled:true,scope:'node',mode:'exclude',expression:'node.path == "C.md"'}]);
      ui.render();await wait();
      const card=id=>ui.container.querySelector('[data-kplex-spatial-id="'+id+'"]');
      window.groupProbe={
        point(id){const target=card(id),box=target.getBoundingClientRect();const point={x:Math.round(box.left+box.width/2),y:Math.round(box.top+box.height/2)};
          check(target.contains(document.elementFromPoint(point.x,point.y)),'Card can be reached');return point;},
        async state(){await wait();return {shownC:Boolean(card('c')),selected:[...ui.container.querySelectorAll('[data-kplex-group-selected]')].map(node=>node.dataset.kplexSpatialId).sort(),
          moves,commits,positions:[...documentModel.members.values()].map(item=>item.position)};},
        async select(id,label){shown=null;card(id).dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:300,clientY:200}));await wait();
          const menu=shown?.items.find(row=>row.title==='Select')?.submenu;
          check(menu,'Select submenu is available');
          const item=menu.items.find(row=>row.title===label);check(item&&!item.disabled,'Visible relations can be selected');item.click();
          return this.state();},
        close(){for(const release of releases)release();ui.close();},
      };return true;
    })()`);
    assert.deepEqual((await click('a')).selected,['a']);
    assert.deepEqual((await click('b')).selected,['a','b']);
    assert.deepEqual((await click('b')).selected,['a']);
    assert.deepEqual((await click('a')).selected,[]);
    const children = await host.evaluate('window.groupProbe.select("a","Children")');
    assert.equal(children.shownC,false);
    assert.deepEqual(children.selected,['b']);
    assert.deepEqual((await click('b')).selected,[]);
    const all = await host.evaluate('window.groupProbe.select("a","All relations")');
    assert.deepEqual(all.selected,['b']);
    const before = await host.evaluate('window.groupProbe.select("b","Parents")');
    assert.deepEqual(before.selected,['a','b']);
    assert.deepEqual(before.moves,[]);
    const start = await host.evaluate('window.groupProbe.point("b")');
    const end = {x:start.x+64,y:start.y-30};
    await mouse('mousePressed',start,{button:'left',clickCount:1});
    await mouse('mouseMoved',end,{button:'left',buttons:1});
    await mouse('mouseReleased',end,{button:'left',clickCount:1});
    const after = await host.evaluate('window.groupProbe.state()');
    assert.equal(after.commits.length,1);
    assert.deepEqual(after.commits[0].selected.sort(),['a','b']);
    assert.deepEqual(after.selected,['a','b']);
    assert.deepEqual(after.moves,[]);
    const {x,y}=after.commits[0].delta;
    assert.deepEqual(after.positions,[...before.positions.slice(0,2).map(p=>({x:p.x+x,y:p.y+y})),before.positions[2]]);
    await host.evaluate('window.groupProbe.close()');
  } finally {await host.cleanup();}
});

test('Compass Select includes scrolled children and keeps area and lens exclusions out of the drag', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  try {
    await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
    assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
      const expected=Array.from({length:30},(_,index)=>'Keep '+String(index).padStart(2,'0')+'.md');
      const paths=[...expected,'Excluded by area.md','Keep excluded by lens.md'];
      const base=pages.get('B.md');
      for (const path of paths) pages.set(path,{...base,path,name:path,file:{...base.file,path,name:path}});
      index.neighbours=(page,role)=>(page.path==='A.md'&&role==='child'?paths:[]).map(path=>({
        page:pages.get(path),role,relationType:1,typeDefinition:'Related',linkDirection:1,
      }));
      index.getNeighborhood=path=>({center:pages.get(path),parents:[],children:index.neighbours(pages.get(path),'child'),leftFriends:[],rightFriends:[],siblings:[]});
      Object.assign(settings,{childMaxHeight:140,childColumns:1,maxItemCount:40});
      let shown;
      plugin.showKplexMenuAtPosition=menu=>{shown=menu;};
      plugin.captureAppearanceOwner=()=>({});plugin.isAppearanceOwnerCurrent=()=>true;
      plugin.isPinned=()=>false;plugin.dailyNoteGapDirections=()=>[];plugin.ontologyFieldsForRole=()=>[];
      plugin.getFileOpenMenuState=()=>({focusOpenTab:false,adjacentPane:false,popoutWindow:false});
      plugin.canShowNodeProperties=()=>false;plugin.canInitializeNodeProperties=()=>false;
      const manager=plugin.app.dragManager={
        draggable:null,
        dragFiles(event,files){return {type:'files',files};},
        onDragStart(event,drag){this.draggable=drag;},
        onDragEnd(){this.draggable=null;},
      };
      const ui=attach(await mount(M.builtInPlexViews.resolve('classic')));
      try {
        ui.props.lenses=M.compileGraphLensDefinitions([{id:'hide-child',name:'Hide child',enabled:true,scope:'node',mode:'exclude',expression:'node.path == "Keep excluded by lens.md"'}]);
        ui.render();await wait();
        const zone=ui.container.querySelector('.kplex-zone-panel.kplex-zone-child');
        zone.querySelector('.kplex-zone-filter-button').click();await wait();
        const input=zone.querySelector('.kplex-zone-filter-input');
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'Keep');
        input.dispatchEvent(new Event('input',{bubbles:true}));await wait();
        const scroller=zone.querySelector('.kplex-zone-scroll');
        const areaCards=[...scroller.querySelectorAll('.kplex-thought')];
        check(JSON.stringify(areaCards.map(card=>card.dataset.kplexPath).sort())===JSON.stringify(expected),'Only area- and lens-admitted child rows belong to the area');
        const scroll=top=>{scroller.scrollTop=top;scroller.dispatchEvent(new Event('scroll',{bubbles:true}));};
        scroll(scroller.scrollHeight);await wait();
        const aperture=scroller.getBoundingClientRect();
        check(scroller.scrollTop>0&&areaCards.some(card=>card.getBoundingClientRect().bottom<aperture.top),'The area has admitted rows above its viewport');
        const source=ui.container.querySelector('.kplex-role-center');
        source.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:300,clientY:200}));await wait();
        const children=shown?.items.find(row=>row.title==='Select')?.submenu?.items.find(row=>row.title==='Children');
        check(children&&!children.disabled,'Select Children is available');
        children.click();await wait();
        const selected=[...ui.container.querySelectorAll('[data-kplex-group-selected]')].map(card=>card.dataset.kplexPath).sort();
        check(JSON.stringify(selected)===JSON.stringify(expected),'Select Children includes all admitted rows, even above or below the viewport');
        scroll(0);await wait();
        const card=areaCards.find(card=>card.dataset.kplexPath===expected[0]);
        const transfer=new DataTransfer();
        card.dispatchEvent(new DragEvent('dragstart',{bubbles:true,cancelable:true,dataTransfer:transfer}));
        check(JSON.stringify(manager.draggable?.files.map(file=>file.path).sort())===JSON.stringify(expected),'A drag from any selected row keeps the entire admitted selection after scrolling');
        card.dispatchEvent(new DragEvent('dragend',{bubbles:true,dataTransfer:transfer}));
        check(work.body===0&&work.scans===0,'Selection does not read note bodies or acquire the vault inventory');
        return true;
      } finally {for(const release of releases)release();ui.close();}
    })()`));
  } finally {await host.cleanup();}
});

test('dragging a selected group exposes native files and preserves the K-Plex folder drop', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  try {
    await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
    const result = await host.evaluate(`(async()=>{${canvasSceneFixture}
      const root={name:'',path:'/',parent:null}, folder={name:'Destination',path:'Destination',parent:root};
      const target=pages.get('C.md');
      Object.assign(target,{file:null,isFolder:true,path:'folder:Destination',name:'Destination'});
      pages.set(target.path,target);
      for (const page of pages.values()) if (page.file) page.file.parent=root;
      Object.assign(plugin.app.vault,{getRoot:()=>root,getFolderByPath:path=>path===folder.path?folder:null,getAbstractFileByPath:()=>null});
      settings.showFolderNodes=true;
      const requests=[];
      const manager=plugin.app.dragManager={
        draggable:null,
        dragFiles(event,files,source){return {type:'files',files,source};},
        onDragStart(event,drag){this.draggable=drag;},
        onDragEnd(){this.draggable=null;},
      };
      plugin.openCanvasGroupMove=(pages,target,current)=>{requests.push({paths:pages.map(page=>page.path),target:target.path,current:current()});return true;};
      const ui=await mount(M.builtInPlexViews.resolve('classic'));
      const card=path=>ui.container.querySelector('[data-kplex-path="'+path+'"]');
      for (const path of ['A.md','B.md']) {
        card(path).dispatchEvent(new MouseEvent('click',{bubbles:true,shiftKey:true,detail:1}));await wait();
      }
      const source=card('B.md'), destination=card(target.path), box=destination.getBoundingClientRect();
      const point={clientX:Math.round(box.left+box.width/2),clientY:Math.round(box.top+box.height/2)};
      check(destination.contains(document.elementFromPoint(point.clientX,point.clientY)),'Folder is a reachable drop target');
      const drag=(node,type,dataTransfer)=>node.dispatchEvent(new DragEvent(type,{bubbles:true,cancelable:true,dataTransfer,...point}));
      const transfer=new DataTransfer();
      drag(source,'dragstart',transfer);
      check(transfer.types.includes('application/x-kplex-selected-nodes'),'Group has its own native payload');
      check(manager.draggable?.type==='files','Group exports the same multi-file payload as File Explorer');
      check(manager.draggable.files.length===2&&manager.draggable.files[0]===pages.get('A.md').file&&manager.draggable.files[1]===pages.get('B.md').file,
        'The native drop target receives both exact vault files');
      const editor=document.createElement('div');
      editor.className='kplex-central-editor-overlay';
      source.closest('.kplex-plex').append(editor);
      check(drag(editor,'dragover',transfer)&&drag(editor,'drop',transfer),'An embedded editor keeps ownership of its native drop');
      editor.remove();
      manager.draggable.files.shift();
      drag(destination,'dragover',transfer);
      await wait();
      const highlighted=destination.classList.contains('is-folder-drop-target');
      drag(destination,'drop',transfer);
      drag(source,'dragend',transfer);
      check(!manager.draggable,'Drag end releases the native multi-file payload');
      drag(destination,'drop',transfer);
      ui.close();
      return {requests,highlighted};
    })()`);
    assert.deepEqual(result,{requests:[{paths:['A.md','B.md'],target:'folder:Destination',current:true}],highlighted:true});
  } finally {await host.cleanup();}
});

test('canvas gate analytics use the same visible endpoints as the filtered badge', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  try {
    const result = await host.evaluate(`(async()=>{${canvasSceneFixture}
      const reads=[];
      index.captureSemanticGateRead=()=>({isCurrent:()=>true,read:(page,targets)=>new Map([...targets]
        .map(path=>[path,page.path==='A.md'?['bottom']:['top']]))});
      index.gateStats=page=>Object.fromEntries(['top','bottom','left','right'].map(side=>[side,{
        visibleCount:page.path==='A.md'&&side==='bottom'?2:0,hasAny:page.path==='A.md'&&side==='bottom',complete:true,
      }]));
      index.gateAnalytics=(page,role,options)=>{
        reads.push({path:page.path,role,targets:[...options.targets],expected:options.expectedCount});
        return {inferred:1,outgoing:1,incoming:0,yaml:0,body:1,folder:0,tag:0,roles:{child:1},ontologies:[],partial:false};
      };
      const ui=await mount(M.builtInPlexViews.resolve('classic'));
      try{
        ui.props.lenses=M.compileGraphLensDefinitions([{id:'visible',name:'Visible',enabled:true,scope:'node',mode:'include',expression:'node.label.contains("B.md")'}]);
        ui.render();await wait();
        const gate=ui.container.querySelector('[data-kplex-path="A.md"] [data-kplex-gate="bottom"]');
        const badge=gate.nextElementSibling.textContent,before=reads.length;
        const tooltip=M.readGateTooltipContent(gate).sections;
        return {badge,before,tooltip,reads};
      }finally{ui.close();}
    })()`);
    assert.deepEqual(result,{badge:'1/2',before:0,tooltip:[
      {heading:'Direction',rows:[{label:'Incoming',count:0},{label:'Outgoing',count:1}]},
      {heading:'Source',rows:[{label:'YAML property',count:0},{label:'Markdown body',count:1}]},
      {heading:'Ontology',rows:[{label:'Inferred',count:1}]},
    ],
      reads:[{path:'A.md',role:'child',targets:['B.md'],expected:1}]});
  } finally { await host.cleanup(); }
});

test('a saved gate connects its off-canvas source without navigating the canvas', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  const mouse = (type, point, extra = {}) => host.command('Input.dispatchMouseEvent',{type,...point,...extra});
  try {
    await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
    const points = await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
      const saved={...pages.get('C.md'),path:'Saved.md',file:{...pages.get('C.md').file,path:'Saved.md'}};
      pages.set(saved.path,saved);
      index.gateNeighbourPaths=()=>new Set();
      const calls=[];
      plugin.openRelationModal=options=>calls.push({origin:options.origin.path,target:options.fixedTarget.path,role:options.semanticRole});
      plugin.openStructuralNodeDrop=()=>false;
      const ui=attach(await mount(M.builtInPlexViews.resolve('classic')));
      const gate=document.createElement('span');
      gate.style.cssText='position:absolute;left:36px;top:820px;width:24px;height:24px;z-index:90';
      ui.container.append(gate);
      let accepted=false,ended=0,live=true;
      gate.addEventListener('pointerdown',event=>{accepted=ui.ports.current.beginSavedGateDrag({
        page:saved,gate:'bottom',event,element:gate,current:()=>live,onEnd:()=>ended++,
      });});
      const center=el=>{const box=el.getBoundingClientRect();return {x:box.x+box.width/2,y:box.y+box.height/2}};
      check(!ui.container.querySelector('[data-kplex-path="Saved.md"]'),'The endpoint only exists in the saved list');
      window.savedGateProbe={
        async state(){
          await wait();
          const route=ui.container.querySelector('.kplex-saved-connector-preview .kplex-drag-connector');
          const start=route?.getPointAtLength(0).matrixTransform(route.getScreenCTM());
          return {accepted,ended,calls,center:ui.props.activePath,start:start&&{x:start.x,y:start.y}};
        },
        expire(){live=false;},
        close(){for(const release of releases)release();ui.close();},
      };
      return {from:center(gate),to:center(ui.container.querySelector('[data-kplex-path="B.md"]'))};
    })()`);
    const read = () => host.evaluate('window.savedGateProbe.state()');
    const down = () => mouse('mousePressed',points.from,{button:'left',clickCount:1});
    const move = () => mouse('mouseMoved',points.to,{button:'left',buttons:1});
    const up = () => mouse('mouseReleased',points.to,{button:'left',clickCount:1});
    await down();
    await move();
    const preview = await read();
    assert.equal(preview.accepted,true);
    assert(Math.hypot(preview.start.x-points.from.x,preview.start.y-points.from.y)<=1);
    await up();
    assert.deepEqual(await read(),{accepted:true,ended:1,calls:[{origin:'Saved.md',target:'B.md',role:'child'}],center:'A.md'});
    await down();
    await up();
    const calls = [{origin:'Saved.md',target:'B.md',role:'child'},{origin:'Saved.md',target:'B.md',role:'child'}];
    assert.deepEqual(await read(),{accepted:true,ended:2,calls,center:'A.md'});
    await down();
    await move();
    await host.evaluate('window.savedGateProbe.expire()');
    await up();
    assert.deepEqual(await read(),{accepted:true,ended:3,calls,center:'A.md'});
    await host.evaluate('window.savedGateProbe.close()');
  } finally { await host.cleanup(); }
});

/** Follow live movement hints alongside the real previews and commits, including the read-only guard. */
test('Elastic drags capture the connection depth, preview incident routes, and commit once without navigating', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  const mouse = (type, point, extra = {}) => host.command('Input.dispatchMouseEvent',{type,...point,...extra});
  try {
    await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
    await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
      const ui=attach(await mount(M.builtInPlexViews.resolve('elastic'))), moves=[], commits=[], folds=[], gateActions=[], previews=[];
      index.gateNeighbourPaths=()=>new Set();
      plugin.triggerHoverPreview=page=>previews.push(page.path);
      plugin.openRelationModal=options=>gateActions.push({mode:options.mode,role:options.semanticRole,origin:options.origin.path,
        valid:options.invocation.current(),fixed:options.fixedTarget?.path??null});
      let exploration={members:new Map([['a',{id:'a',nodeId:'A.md',position:{x:-220,y:-40}}],
        ['b',{id:'b',nodeId:'B.md',position:{x:10,y:145},parent:'a'}],['c',{id:'c',nodeId:'C.md',position:{x:260,y:-42}}]]),
        seeds:new Set(['a','c']),frontiers:new Map([['a',{active:true,roles:new Map([['child',{children:['b'],cursor:1,complete:true}]])}]]),
        suppressed:new Set(),localEdges:new Map(),suppressedEdges:new Set()};
      const activate=ui.props.onActivate;
      ui.props.onActivate=page=>{moves.push(page.path);return activate(page);};
      ui.props.elastic={documentKey:'geometry-fixture',readOnly:false,alwaysShowGates:true,labels:{exportHandle:'Drag or copy link',expand:'Expand',collapse:'Fold',expandRole:'By relationship'},
        projection:()=>({document:exploration}),admit:()=>{},toggle:id=>{folds.push(id);},startMove:(id,depth)=>{
          const weights=new Map([[id,1]]);
          if(id==='a'&&depth>=1)weights.set('b',.5);
          if(id==='a'&&depth===2)weights.set('c',.25);
          return {weights,commit:delta=>{commits.push({id,depth,delta});const members=new Map(exploration.members);
            for(const [key,weight]of weights){const card=members.get(key);members.set(key,{...card,position:{x:card.position.x+delta.x*weight,y:card.position.y+delta.y*weight}});}
            exploration={...exploration,members};ui.props.elastic={...ui.props.elastic};ui.render();}};
        }};ui.render();await wait();
      const card=id=>ui.container.querySelector('[data-kplex-spatial-id="'+id+'"]');
      const center=element=>{const box=element.getBoundingClientRect();return {x:Math.round(box.left+box.width/2),y:Math.round(box.top+box.height/2)};};
      const active=()=>ui.container.querySelector('.kplex-thought.is-selected')?.dataset.kplexSpatialId;
      const defaults=settings.actionPreferences;
      window.elasticProbe={
        point:id=>{const target=card(id),point=center(target);check(target.contains(window.document.elementFromPoint(point.x,point.y)),'Spatial card cannot be hit');return point;},
        foldPoint:()=>center(card('a').querySelector('.is-spatial-disclosure')),
        gatePoints(){const gate=card('a').querySelector('[data-kplex-gate="bottom"]'),start=center(gate);
          check(gate.contains(window.document.elementFromPoint(start.x,start.y)),'Bottom gate cannot be hit');
          const end={x:start.x+24,y:start.y+105},hit=window.document.elementFromPoint(end.x,end.y);
          check(hit?.closest('.kplex-plex')&&!hit.closest('.kplex-thought,.kplex-edge-hit,button'),'Expected empty gate release');
          return {start,end};},
        /** The scene and its hints must agree throughout the captured gesture. */
        async state(){await wait();return {a:center(card('a')),b:center(card('b')),c:center(card('c')),active:active(),moves:[...moves],commits:[...commits],folds:[...folds],previews:[...previews],
          hint:ui.container.querySelector('.kplex-canvas-usage-tips')?.textContent??'',
          opacity:getComputedStyle(ui.container.querySelector('.kplex-canvas-usage-tips')).opacity,
          route:ui.container.querySelector('.kplex-edge-hit').getAttribute('d'),displayed:card('a').classList.contains('is-spatial-moving'),
          gatePreview:Boolean(ui.container.querySelector('.kplex-drag-connector')),gateActions:[...gateActions],
          nativeHandle:card('a').querySelector('[data-kplex-link-export]').draggable,bodyDraggable:card('a').draggable,
          acquisition:work.acquisitions,body:work.body,scans:work.scans};},
        /** Change the real preference input while keeping the mounted canvas and its document. */
        saveBinding(bindings){
          settings.actionPreferences=bindings?{...defaults,localBindings:{...defaults.localBindings,'view.elastic.save':bindings}}:defaults;
          ui.props.settings={...settings};ui.render();
        },
        /** Supply the host's card-editing state without mounting a native Obsidian editor. */
        edit(){ui.props.elastic={...ui.props.elastic,editingTextCard:'text',textEditorWritable:true};ui.render();},
        /** Return the editor to preview before a second writer takes ownership. */
        lock(){ui.props.elastic={...ui.props.elastic,editingTextCard:undefined,textEditorWritable:false,readOnly:true};ui.render();},
        close(){for(const release of releases)release();ui.close();},
      };return true;
    })()`);
    const idle = await host.evaluate('window.elasticProbe.state()');
    assert.match(idle.hint,/Drag cards to arrange them\. Use \+ to explore neighbors\./);
    assert.match(idle.hint,/Save canvas/);
    assert.match(idle.hint,/Control\+S/);
    await host.evaluate('window.elasticProbe.saveBinding([{match:"code",value:"KeyJ",modifiers:["mod","shift"]}])');
    const customized = await host.evaluate('window.elasticProbe.state()');
    assert.match(customized.hint,/Control\+Shift\+J/);
    assert.doesNotMatch(customized.hint,/Control\+S\b/);
    await host.evaluate('window.elasticProbe.saveBinding([])');
    assert.doesNotMatch((await host.evaluate('window.elasticProbe.state()')).hint,/Control\+S\b|Control\+Shift\+J/);
    await host.evaluate('window.elasticProbe.saveBinding()');
    assert.equal((await host.evaluate('window.elasticProbe.state()')).hint,idle.hint);
    const neighbor = await host.evaluate('window.elasticProbe.point("b")');
    await mouse('mouseMoved',neighbor,{modifiers:10});
    assert.deepEqual((await host.evaluate('window.elasticProbe.state()')).previews,[]);
    const distant = await host.evaluate('window.elasticProbe.point("c")');
    await mouse('mouseMoved',distant,{modifiers:2});
    assert.deepEqual((await host.evaluate('window.elasticProbe.state()')).previews,['C.md']);
    const before = await host.evaluate('window.elasticProbe.state()');
    const start = await host.evaluate('window.elasticProbe.point("a")');
    const end = {x:start.x+119,y:start.y+33};
    await mouse('mouseMoved',start);
    const hover = await host.evaluate('window.elasticProbe.state()');
    assert.equal(hover.opacity,'1','A card hint must be readable while the pointer stays on the card.');
    assert.match(hover.hint,/Shift\+drag moves neighbors too\. Control\+Shift\+drag reaches two connections away\./);
    await mouse('mousePressed',start,{button:'left',clickCount:1,modifiers:8});
    await mouse('mouseMoved',end,{button:'left',buttons:1});
    const live = await host.evaluate('window.elasticProbe.state()');
    assert.equal(live.displayed,true);
    const moveCards = 'Release to place the cards. Anchored cards stay put.';
    assert.equal(live.hint,moveCards);
    assert.equal(live.opacity,'1');
    assert.deepEqual(live.a,{x:before.a.x+119,y:before.a.y+33});
    assert(Math.abs(live.b.x-before.b.x-59.5)<=1);
    assert.deepEqual(live.c,before.c);
    assert.notEqual(live.route,before.route);
    assert.deepEqual(live.commits,[]);
    assert.deepEqual([live.acquisition,live.body,live.scans],[before.acquisition,before.body,before.scans]);
    await mouse('mouseReleased',end,{button:'left',clickCount:1});
    let settled = await host.evaluate('window.elasticProbe.state()');
    assert.doesNotMatch(settled.hint,/Release to place/);
    assert.equal(settled.hint,hover.hint,'The moved card is still under the pointer after release.');
    assert.equal(settled.opacity,'1');
    await mouse('mouseMoved',{x:480,y:770});
    const away = await host.evaluate('window.elasticProbe.state()');
    assert.equal(away.hint,idle.hint);
    assert.equal(away.opacity,'0.2');
    assert.deepEqual(settled.commits,[{id:'a',depth:1,delta:{x:119,y:33}}]);
    assert.deepEqual(settled.a,live.a);
    assert.deepEqual(settled.b,live.b);
    assert.deepEqual(settled.moves,[]);
    assert.equal(settled.displayed,false);
    assert.equal(settled.active,'a');
    assert.equal(settled.nativeHandle,true);
    assert.equal(settled.bodyDraggable,false);
    for (const [modifiers,depth] of [[0,0],[10,2]]) {
      const current = await host.evaluate('window.elasticProbe.point("a")');
      const destination = {x:current.x-40,y:current.y-20};
      const previous = settled;
      await mouse('mousePressed',current,{button:'left',clickCount:1,modifiers});
      await mouse('mouseMoved',destination,{button:'left',buttons:1,modifiers});
      const moving = await host.evaluate('window.elasticProbe.state()');
      assert.equal(moving.hint,depth===0?'Release to place the card.':moveCards);
      assert.equal(moving.opacity,'1');
      await mouse('mouseReleased',destination,{button:'left',clickCount:1,modifiers});
      settled = await host.evaluate('window.elasticProbe.state()');
      assert.doesNotMatch(settled.hint,/Release to place/);
      assert.deepEqual(settled.commits.at(-1),{id:'a',depth,delta:{x:-40,y:-20}});
      assert.equal(settled.commits.length,previous.commits.length+1);
      assert.deepEqual(settled.b,{x:previous.b.x-depth*10,y:previous.b.y-depth*5});
      assert.deepEqual(settled.c,{x:previous.c.x-depth*5,y:previous.c.y-depth*2.5});
      assert.deepEqual(settled.moves,[]);
    }
    const gate = await host.evaluate('window.elasticProbe.gatePoints()');
    await mouse('mouseMoved',gate.start);
    await mouse('mousePressed',gate.start,{button:'left',clickCount:1});
    await mouse('mouseMoved',gate.end,{button:'left',buttons:1});
    const linking = await host.evaluate('window.elasticProbe.state()');
    assert.equal(linking.gatePreview,true);
    assert.equal(linking.hint,'Drop on a node to link it, or on empty space to choose a note.');
    await mouse('mouseReleased',gate.end,{button:'left',clickCount:1});
    const authored = await host.evaluate('window.elasticProbe.state()');
    assert.notEqual(authored.hint,linking.hint);
    assert.deepEqual(authored.gateActions,[{mode:'create',role:'child',origin:'A.md',valid:true,fixed:null}]);
    assert.deepEqual(authored.commits,settled.commits);
    const fold = await host.evaluate('window.elasticProbe.foldPoint()');
    await mouse('mouseMoved',fold);
    await mouse('mousePressed',fold,{button:'left',clickCount:1});
    await mouse('mouseReleased',fold,{button:'left',clickCount:1});
    const disclosed=await host.evaluate('window.elasticProbe.state()');
    assert.deepEqual(disclosed.folds,['a']);
    assert.deepEqual(disclosed.moves,[]);
    await mouse('mouseMoved',{x:480,y:770});
    await host.evaluate('window.elasticProbe.edit()');
    const editing = await host.evaluate('window.elasticProbe.state()');
    assert.equal(editing.hint,'Paste or drop an image. Choose Done to preview.');
    assert.equal(editing.opacity,'1');
    const delay = await host.evaluate(`(() => {
      const animation = document.querySelector('.kplex-canvas-usage-tips').getAnimations()[0];
      animation.finish();
      return animation.effect.getTiming().delay;
    })()`);
    assert.equal(delay,4000);
    const writing = await host.evaluate('window.elasticProbe.state()');
    assert.equal(writing.opacity,'0.2');
    assert.equal(writing.hint,editing.hint);
    const hintPoint = await host.evaluate(`(() => {
      const bounds = document.querySelector('.kplex-canvas-usage-tips span').getBoundingClientRect();
      return {x:bounds.left+bounds.width/2,y:bounds.top+bounds.height/2};
    })()`);
    await mouse('mouseMoved',hintPoint);
    assert.equal((await host.evaluate('window.elasticProbe.state()')).opacity,'1');
    await mouse('mouseMoved',{x:480,y:770});
    assert.equal((await host.evaluate('window.elasticProbe.state()')).opacity,'0.2');
    await host.evaluate('window.elasticProbe.lock()');
    const readOnly = await host.evaluate('window.elasticProbe.state()');
    assert.doesNotMatch(readOnly.hint,/Drag cards|Shift\+drag|Save canvas|Control\+S|Paste or drop/);
    const lockedOrigin = await host.evaluate('window.elasticProbe.point("a")');
    await mouse('mouseMoved',lockedOrigin);
    assert.doesNotMatch((await host.evaluate('window.elasticProbe.state()')).hint,/Shift\+drag|Save canvas|Control\+S/);
    await mouse('mousePressed',lockedOrigin,{button:'left',clickCount:1});
    await mouse('mouseMoved',{x:lockedOrigin.x+64,y:lockedOrigin.y-28},{button:'left',buttons:1});
    await mouse('mouseReleased',{x:lockedOrigin.x+64,y:lockedOrigin.y-28},{button:'left',clickCount:1});
    const locked=await host.evaluate('window.elasticProbe.state()');
    assert.deepEqual(locked.commits,settled.commits);
    assert.deepEqual(locked.a,settled.a);
    assert.deepEqual(locked.moves,[]);
    await host.evaluate('window.elasticProbe.close()');
  } finally {await host.cleanup();}
});

test('Elastic layout controls switch independent connector geometry and preserve primary and local links', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  try {
    await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
    assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
      const ui=await mount(M.builtInPlexViews.resolve('elastic'));
      const exploration={members:new Map([['a',{id:'a',nodeId:'A.md',position:{x:-220,y:-40}}],
        ['b',{id:'b',nodeId:'B.md',position:{x:10,y:145},parent:'a'}],['c',{id:'c',nodeId:'C.md',position:{x:260,y:-42}}]]),
        seeds:new Set(['a','c']),frontiers:new Map([['a',{active:true,roles:new Map([['child',{children:['b'],cursor:1,complete:true}]])}]]),
        suppressed:new Set(),localEdges:new Map([['local',{id:'local',from:'b',to:'c'}]]),suppressedEdges:new Set()};
      index.cachedViewRelation=(source,target,role)=>rows(pages.get(source),role).find(row=>row.page.path===target);
      ui.props.elastic={documentKey:'geometry-fixture',readOnly:false,labels:{exportHandle:'Drag or copy link',expand:'Expand',collapse:'Fold',expandRole:'By relationship'},
        projection:()=>({document:exploration}),admit:()=>{},toggle:()=>{},startMove:()=>null};
      const writes=[];
      plugin.updateCanvasViewConfiguration=async(id,address,edit,_expected,current)=>{
        check(current(),'Registered layout control owns the current view');
        settings.canvasViewSettings=M.editViewConfigurationAt(ui.session.definition,settings.canvasViewSettings??{},address,edit);
        writes.push([id,address.field,edit.value]);ui.props.settings={...settings};ui.render();
      };
      ui.render();await wait();
      await ui.ports.current.implementations['view.layout-controls'].execute({});await wait();
      const control=field=>ui.container.querySelector('[data-kplex-control="'+field+':[]"]');
      const edges=()=>[...ui.container.querySelectorAll('.kplex-edge-hit')];
      const edge=()=>edges().find(path=>path.dataset.kplexEdgeId!=='local'&&!path.closest('.is-cross-link'));
      const gate=()=>ui.container.querySelector('[data-kplex-spatial-id="a"] [data-kplex-gate="bottom"]');
      const fromGate=()=>{const rect=gate().getBoundingClientRect(),path=edge(),point=path.getPointAtLength(0).matrixTransform(path.getScreenCTM());
        return Math.hypot(point.x-(rect.left+rect.width/2),point.y-(rect.top+rect.height/2))<=2;};
      const bezier=()=>edge().getAttribute('d').includes(' C ');
      const sameIds=()=>edges().map(path=>path.dataset.kplexEdgeId).sort();
      try {
        const all=sameIds(), workBefore={...work};
        check(all.length===3&&ui.container.querySelectorAll('.is-cross-link').length===1,'Only the extra relationship is a cross-link');
        check(!fromGate()&&!bezier(),'Initial layout uses center lines');
        control('connectFromGates').click();await wait();
        check(fromGate()&&!bezier()&&control('connectFromGates').checked,'Gate attachment keeps straight paths');
        control('curvedConnectors').click();await wait();
        check(fromGate()&&bezier()&&control('curvedConnectors').checked,'Curved routes keep gate attachments');
        control('connectFromGates').click();await wait();
        check(!fromGate()&&bezier(),'Center attachment keeps curves');
        check(JSON.stringify(sameIds())===JSON.stringify(all),'Connector changes keep edge identities');
        ui.props.showCrossLinks=false;ui.render();await wait();
        check(edges().length===2&&edges().some(path=>path.dataset.kplexEdgeId==='local')&&bezier(),'Disable hides only the extra evidence route');
        ui.props.showCrossLinks=true;ui.render();await wait();
        check(JSON.stringify(sameIds())===JSON.stringify(all),'Enable restores the same route identity');
        check(writes.length===3&&writes.every(([id])=>id==='elastic'),'The shared settings writer owns only explicit changes');
        check(work.acquisitions===workBefore.acquisitions&&work.body===workBefore.body&&work.scans===workBefore.scans,'Connector options acquired no source work');
        return true;
      } finally {ui.close();}
    })()`));
  } finally {await host.cleanup();}
});

test('Elastic card actions follow a stationary hover independently of attention and stay available on touch', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  const pause = ms => new Promise(resolve => setTimeout(resolve,ms));
  const state = () => host.evaluate('window.elasticCardMenu.state()');
  const point = id => host.evaluate(`window.elasticCardMenu.point(${JSON.stringify(id)})`);
  const hover = async id => host.command('Input.dispatchMouseEvent',{type:'mouseMoved',...await point(id)});
  try {
    await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
    await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
      const ui=attach(await mount(M.builtInPlexViews.resolve('elastic')));
      const exploration={members:new Map([['a',{id:'a',nodeId:'A.md',position:{x:-220,y:-40}}],
        ['b',{id:'b',nodeId:'B.md',position:{x:10,y:145}}],['c',{id:'c',nodeId:'C.md',position:{x:260,y:-42}}]]),
        seeds:new Set(['a','b','c']),frontiers:new Map(),suppressed:new Set(),localEdges:new Map(),suppressedEdges:new Set()};
      ui.props.elastic={documentKey:'hover-first',readOnly:false,labels:{exportHandle:'Drag or copy link'},
        projection:()=>({document:exploration}),admit:()=>{},toggle:()=>{},startMove:()=>null};
      ui.render();await wait();
      const card=id=>ui.container.querySelector('[data-kplex-spatial-id="'+id+'"]');
      window.elasticCardMenu={
        point(id){
          if(!id)return {x:2,y:2};
          const element=card(id),box=element.getBoundingClientRect();
          const x=box.left+box.width/2,y=box.top+box.height/2;
          check(element.contains(element.ownerDocument.elementFromPoint(x,y)),'Menu fixture card cannot be hit');
          return {x,y};
        },
        state(){return {attention:ui.props.activePath,buttons:[...ui.container.querySelectorAll('[data-kplex-spatial-actions]')]
          .map(button=>button.closest('[data-kplex-spatial-id]').dataset.kplexSpatialId)};},
        changeDocument(){ui.props.elastic={...ui.props.elastic,documentKey:'hover-second'};ui.render();},
        close(){for(const release of releases)release();ui.close();}
      };
    })()`);
    assert.deepEqual(await state(),{attention:'A.md',buttons:[]});
    await hover('b');
    await pause(500);
    assert.deepEqual(await state(),{attention:'A.md',buttons:[]});
    await pause(620);
    assert.deepEqual(await state(),{attention:'A.md',buttons:['b']});

    await hover('c');
    const c = await point('c');
    await host.command('Input.dispatchMouseEvent',{type:'mousePressed',...c,button:'left',clickCount:1});
    await host.command('Input.dispatchMouseEvent',{type:'mouseReleased',...c,button:'left',clickCount:1});
    await hover(null);
    await pause(1100);
    assert.deepEqual(await state(),{attention:'C.md',buttons:['b']});

    await hover('a');
    await pause(1100);
    assert.deepEqual(await state(),{attention:'C.md',buttons:['a']});
    await hover('b');
    await host.evaluate('window.elasticCardMenu.changeDocument()');
    await hover(null);
    await pause(1100);
    assert.deepEqual(await state(),{attention:'C.md',buttons:[]});

    await host.command('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:2});
    await host.command('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[await point('b')]});
    await host.command('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    assert.deepEqual(await state(),{attention:'B.md',buttons:['b']});
    await host.evaluate('window.elasticCardMenu.close()');
  } finally {await host.cleanup();}
});

test('Elastic visibility restores saved cards in place and exposes a separate native-input expansion action', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  try {
    await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
    await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
      const folder='folder:/Research',tag='tag:#topic';
      pages.set(folder,{...pages.get('B.md'),path:folder,name:'Research',file:null,isFolder:true});
      pages.set(tag,{...pages.get('B.md'),path:tag,name:'#topic',file:null,isTag:true});
      index.isVisiblePage=(page,view=settings)=>(!page.isFolder||view.showFolderNodes)&&(!page.isTag||view.showTagNodes);
      index.cachedViewRelation=(source,target,role)=>rows(pages.get(source),role).find(row=>row.page.path===target);
      let exploration={members:new Map([['a',{id:'a',nodeId:'A.md',position:{x:-220,y:-40}}],
        ['b',{id:'b',nodeId:'B.md',position:{x:10,y:145},parent:'a'}],
        ['folder',{id:'folder',nodeId:folder,position:{x:210,y:-60},parent:'a'}]]),
        seeds:new Set(['a']),frontiers:new Map([['a',{active:true,roles:new Map([['child',{children:['b','folder'],cursor:2,complete:true}]])}]]),
        suppressed:new Set(),localEdges:new Map(),suppressedEdges:new Set()};
      const ui=attach(await mount(M.builtInPlexViews.resolve('elastic'))), clicks=[];
      ui.props.elastic={documentKey:'visibility-fixture',readOnly:false,labels:{exportHandle:'Drag or copy link',expand:'Expand',collapse:'Fold',expandRole:'By relationship'},
        page:path=>pages.get(path),
        projection:(_bounds,_selected,accepts)=>({document:exploration,hasMoreNeighbours:id=>id==='a'&&!exploration.members.has('tag')&&accepts(pages.get(tag))}),
        admit:()=>{},startMove:()=>null,toggle:(id, role, options)=>{
          clicks.push([id,role??null,options.loadMore]);
          check(options.accepts(pages.get(tag)), 'The accepted request reads live content visibility');
          const members=new Map(exploration.members);
          members.set('tag',{id:'tag',nodeId:tag,position:{x:220,y:155},parent:'a'});
          const frontiers=new Map([['a',{active:true,roles:new Map([['child',{children:['b','folder','tag'],cursor:3,complete:true}]])}]]);
          exploration={...exploration,members,frontiers};
          ui.props.renderRevision++;
          ui.render();
        }};
      const card=id=>ui.container.querySelector('[data-kplex-spatial-id="'+id+'"]');
      const plus=()=>card('a')?.querySelector('.is-more-disclosure');
      const pulse=()=>plus()?.querySelector('.kplex-branch-disclosure-symbol').getAnimations()??[];
      let savedPosition;
      window.elasticVisibility={
        async display(folders,tags){
          ui.props.settings={...settings,showFolderNodes:folders,showTagNodes:tags};
          ui.props.renderRevision++;
          ui.render();await wait();
        },
        state(){return {members:exploration.members.size,folder:Boolean(card('folder')),tag:Boolean(card('tag')),
          plus:document.getElementById(plus()?.getAttribute('aria-labelledby'))?.textContent??null,
          fold:Boolean(card('a')?.querySelector('.is-spatial-disclosure.is-expanded')),
          folderPosition:card('folder')? [card('folder').style.left,card('folder').style.top] : null,clicks:[...clicks],
          effects:{acquisitions:work.acquisitions,body:work.body,scans:work.scans}};},
        savePosition(){savedPosition=this.state().folderPosition;return savedPosition;},
        positionRetained(){return JSON.stringify(this.state().folderPosition)===JSON.stringify(savedPosition);},
        pulse(){return pulse().map(animation=>animation.effect.getTiming().duration);},
        finishPulse(){for(const animation of pulse())animation.finish();},
        point(){const bounds=plus().getBoundingClientRect();return {x:bounds.x+bounds.width/2,y:bounds.y+bounds.height/2};},
        close(){for(const release of releases.splice(0))release();ui.close();}
      };
      await window.elasticVisibility.display(false,false);
    })()`);
    const state = () => host.evaluate('window.elasticVisibility.state()');
    const hidden = await state();
    assert.deepEqual(hidden,{members:3,folder:false,tag:false,plus:null,fold:true,folderPosition:null,clicks:[],effects:{acquisitions:1,body:0,scans:0}});
    await host.evaluate('window.elasticVisibility.display(true,true)');
    const pending = await state();
    assert.equal(pending.members,3);
    assert.equal(pending.folder,true);
    assert.equal(pending.tag,false);
    assert.equal(pending.plus,'Add more neighbors that match the filters and keep the cards already shown.');
    assert.equal(pending.fold,true);
    assert.deepEqual(pending.effects,hidden.effects);
    assert.deepEqual(await host.evaluate('window.elasticVisibility.pulse()'),[1500]);
    await host.evaluate('window.elasticVisibility.savePosition()');
    await host.evaluate('window.elasticVisibility.finishPulse()');
    await host.evaluate('window.elasticVisibility.display(false,true)');
    assert.deepEqual(await host.evaluate('window.elasticVisibility.pulse()'),[], 'An already available button should not pulse');
    await host.evaluate('window.elasticVisibility.display(false,false)');
    assert.equal((await state()).plus,null);
    await host.command('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});
    await host.evaluate('window.elasticVisibility.display(true,true)');
    assert.equal((await state()).plus,pending.plus);
    assert.deepEqual(await host.evaluate('window.elasticVisibility.pulse()'),[], 'The control appears without motion when requested');
    assert.equal(await host.evaluate('window.elasticVisibility.positionRetained()'),true);
    const point = await host.evaluate('window.elasticVisibility.point()');
    await host.command('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1});
    await host.command('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',clickCount:1});
    const shown = await state();
    assert.deepEqual(shown.clicks,[['a',null,true]]);
    assert.equal(shown.members,4);
    assert.equal(shown.tag,true);
    assert.equal(shown.plus,null);
    assert.deepEqual(shown.effects,hidden.effects);
    await host.evaluate('window.elasticVisibility.close()');
  } finally {await host.cleanup();}
});

test('a second touch on a node, connector or empty canvas takes over for pinch zoom', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  /** Use actual browser pointer capture, hit-testing and touch dispatch for both contacts. */
  const touch = (type, touchPoints) => host.command('Input.dispatchTouchEvent', {type, touchPoints});
  try {
    await host.command('Emulation.setDeviceMetricsOverride', {width:1240,height:940,deviceScaleFactor:1,mobile:false});
    await host.command('Emulation.setTouchEmulationEnabled', {enabled:true,maxTouchPoints:2});
    await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
      settings.trackpadPinchSensitivity=1;
      window.pinchProbe={
        async mount(){
          for(const release of releases.splice(0))release();
          this.ui?.close();
          this.ui=attach(await mount(M.builtInPlexViews.resolve('classic')));
          this.activations=[];
          const activate=this.ui.props.onActivate;
          this.ui.props.onActivate=(page,intent)=>{this.activations.push(page.path);return activate(page,intent);};
          this.ui.render();
          this.viewport=this.ui.container.querySelector('.kplex-plex');
          await wait();
        },
        point(origin){
          const v=this.viewport;
          const node=v.querySelector('[data-kplex-path="'+origin+'"]');
          if(node) {
            const box=node.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
            check(document.elementFromPoint(x,y)?.closest('[data-kplex-path]')===node,'Card is not hit-testable: '+origin);
            return {x,y};
          }
          if(origin==='connector') {
            for(const path of v.querySelectorAll('.kplex-edge-hit')) for(const fraction of [.35,.55,.72]) {
              const {x,y}=path.getPointAtLength(path.getTotalLength()*fraction).matrixTransform(path.getScreenCTM());
              if(document.elementFromPoint(x,y)?.closest('.kplex-edge-hit')===path)return{x,y};
            }
            throw Error('Connector is not hit-testable');
          }
          const rect=v.getBoundingClientRect(),x=rect.left+130,y=rect.top+185;
          const hit=document.elementFromPoint(x,y);
          check(hit?.closest('.kplex-plex')===v&&!hit.closest('[data-kplex-path], .kplex-edge-hit, button'),'Expected empty canvas');
          return{x,y};
        },
        async read(){
          await wait();
          const matrix=new DOMMatrix(getComputedStyle(this.viewport.querySelector('.kplex-camera')).transform);
          return {scale:matrix.a,x:matrix.e,pinch:this.viewport.classList.contains('is-pinch-gesturing'),
            touch:this.viewport.classList.contains('is-touch-gesturing'),activations:this.activations};
        },
        close(){for(const release of releases.splice(0))release();this.ui?.close();plugin.actionManager.dispose();style.remove();}
      };
      return true;
    })()`);
    for (const [first, second] of [['B.md','C.md'], ['canvas','B.md'], ['connector','C.md'], ['B.md','connector']]) {
      await host.evaluate('window.pinchProbe.mount()');
      const {scale} = await host.evaluate('window.pinchProbe.read()');
      const a = {...await host.evaluate(`window.pinchProbe.point(${JSON.stringify(first)})`),id:1};
      const b = {...await host.evaluate(`window.pinchProbe.point(${JSON.stringify(second)})`),id:2};
      await touch('touchStart',[a]);
      await touch('touchStart',[a,b]);
      const label = `${first} → ${second}`;
      assert.equal((await host.evaluate('window.pinchProbe.read()')).pinch,true,label);
      const dx = (b.x-a.x)*.18, dy = (b.y-a.y)*.18;
      await touch('touchMove',[{...a,x:a.x-dx,y:a.y-dy},{...b,x:b.x+dx,y:b.y+dy}]);
      const moved = await host.evaluate('window.pinchProbe.read()');
      assert(moved.scale > scale*1.12,label+' must zoom the camera');
      await touch('touchEnd',[]);
      const done = await host.evaluate('window.pinchProbe.read()');
      assert.equal(done.pinch,false,label);
      assert.equal(done.touch,false,label);
      assert.deepEqual(done.activations,[],label+' must not activate a node');
    }
    // Keep the same mounted canvas and let the existing pinch click-suppression window expire.
    await host.evaluate('new Promise(resolve=>setTimeout(resolve,240))');
    const panOrigin=await host.evaluate('window.pinchProbe.point("canvas")');
    const beforePan=await host.evaluate('window.pinchProbe.read()');
    await touch('touchStart',[{...panOrigin,id:1}]);
    await touch('touchMove',[{...panOrigin,x:panOrigin.x+48,id:1}]);
    await touch('touchEnd',[]);
    const afterPan=await host.evaluate('window.pinchProbe.read()');
    assert.equal(afterPan.scale,beforePan.scale);
    assert(afterPan.x>beforePan.x+30,'One finger must still pan without zooming');
    await host.evaluate('new Promise(resolve=>setTimeout(resolve,240))');
    // A fresh one-finger tap still activates a card on that canvas.
    const point = await host.evaluate('window.pinchProbe.point("B.md")');
    await touch('touchStart',[{...point,id:1}]);
    await touch('touchEnd',[]);
    assert.deepEqual((await host.evaluate('window.pinchProbe.read()')).activations,['B.md']);
    await host.evaluate('window.pinchProbe.close()');
  } finally {await host.cleanup();}
});

test('a mounted canvas survives its center disappearing and accepts the replacement center',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
  const getNeighborhood=index.getNeighborhood;
  index.getNeighborhood=path=>pages.has(path)?getNeighborhood(path):null;
  const ui=await mount(M.builtInPlexViews.resolve('classic'));
  const center=pages.get('A.md');
  check(ui.container.querySelector('.kplex-thought[data-kplex-path="A.md"]'),'Initial center rendered');
  pages.delete(center.path);ui.props.renderRevision++;ui.render();await wait();
  check(ui.container.querySelector('.kplex-empty'),'The same mounted canvas can render without a center');
  pages.set(center.path,center);ui.props.renderRevision++;ui.render();await wait();
  check(ui.container.querySelector('.kplex-thought[data-kplex-path="A.md"]'),'The same canvas can render a center again');
  ui.close();return true;
 })()`));}finally{await host.cleanup();}
});

test('node and connector source menus use painted type, ontology and lens owners without source work',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
  let appearance=1,shown=null;const opened=[],lensEdits=[],errors=[],eligibility=[];window.addEventListener('error',event=>errors.push(event.message));window.addEventListener('unhandledrejection',event=>errors.push(String(event.reason)));
  plugin.captureAppearanceOwner=()=>({themeId:'fixture',activation:appearance});plugin.isAppearanceOwnerCurrent=owner=>owner.activation===appearance;
  plugin.openElementStyleSource=(source,scope,path)=>opened.push({source,path,connected:scope.isConnected});plugin.showKplexMenuAtPosition=menu=>{shown=menu};
  plugin.isPinned=()=>false;plugin.dailyNoteGapDirections=()=>[];plugin.ontologyFieldsForRole=()=>[];
  plugin.getFileOpenMenuState=()=>({focusOpenTab:false,adjacentPane:false,popoutWindow:false});
  plugin.canShowNodeProperties=()=>false;plugin.canInitializeNodeProperties=()=>false;
  plugin.captureConnectionOntologyChange=(source,target)=>{eligibility.push([source,target]);return null};
  settings.tagStyleList=['#style310'];settings.tagNodeStyles={'#style310':{backgroundColor:'#123456'}};settings.hierarchyLinkStyles={related:{strokeColor:'#654321'}};
  pages.get('B.md').noteType='style310';pages.get('B.md').primaryStyleTag='#style310';pages.get('B.md').styleTags=['#style310'];
  settings.graphLenses=[{id:'node310',name:'Node accent',enabled:true,scope:'node',mode:'style',expression:'file.extension == "md"',style:{node:{borderColor:'#abcdef'}}},{id:'edge310',name:'Child accent',enabled:true,scope:'edge',mode:'style',expression:'edge.role == "child"',style:{edge:{strokeWidth:3}}}];
  const ui=attach(await mount(M.builtInPlexViews.resolve('classic')));ui.props.lenses=ui.props.paintLenses=M.compileGraphLensDefinitions(settings.graphLenses);ui.props.onEditStyleLens=id=>lensEdits.push(id);ui.render();await wait();
  const before={body:work.body,scans:work.scans,acquisitions:work.acquisitions};
  const node=ui.container.querySelector('.kplex-thought[data-kplex-path="B.md"]');node.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:300,clientY:200}));await wait();
  let submenu=shown?.items.find(row=>row.title==='Appearance sources')?.submenu;check(submenu,'Node Appearance sources absent: '+JSON.stringify({errors,items:shown?.items.map(row=>row.title)}));
  const type=submenu.items.find(row=>row.title.includes('Note type')&&row.title.includes('#style310')),lens=submenu.items.find(row=>row.title.includes('Lens')&&row.title.includes('Node accent'));check(type&&lens,'Painted type/lens source absent: '+JSON.stringify(submenu.items.map(row=>row.title)));
  type.click();lens.click();check(opened.at(-1).source.key==='#style310'&&opened.at(-1).path==='B.md'&&opened.at(-1).connected&&lensEdits.at(-1)==='node310','Source identity or invoking scope lost');
  const count=opened.length;appearance++;type.click();check(opened.length===count,'Retired theme source opened a different owner');
  const nodeMenu=shown,edge=ui.container.querySelector('.kplex-edge-hit');edge.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,clientX:350,clientY:250}));await wait();
  check(shown&&shown!==nodeMenu,'Connector menu must replace the earlier node menu: '+JSON.stringify({errors,items:shown?.items.map(row=>row.title)}));
  check(JSON.stringify(eligibility)===JSON.stringify([['A.md','B.md']]),'Connector eligibility must inspect only its canonical pair: '+JSON.stringify(eligibility));
  check(!shown.items.some(row=>row.title===plugin.translator('actions.relationship.relink')),'A connector without property-edit approval offered Change ontology');
  submenu=shown?.items.find(row=>row.title==='Appearance sources')?.submenu;check(submenu?.items.some(row=>row.title.includes('Relationship')&&row.title.includes('related'))&&submenu.items.some(row=>row.title.includes('Lens')&&row.title.includes('Child accent')),'Painted connector sources missing');
  check(!errors.length,'Source menus raised an error: '+JSON.stringify(errors));
  check(work.body===before.body&&work.scans===before.scans&&work.acquisitions===before.acquisitions,'Appearance menus acquired graph sources');for(const release of releases)release();ui.close();return true;
 })()`));}finally{await host.cleanup()}
});

/** Aim trusted input at the rendered glyphs, then leave the text while staying in the same canvas. */
test('canvas usage tips brighten only over the text and preserve the underlying hit target',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{
  await host.command('Emulation.setDeviceMetricsOverride',{width:1200,height:900,deviceScaleFactor:1,mobile:false});
  const point=await host.evaluate(`(async()=>{${canvasSceneFixture}
   style.textContent+=' :root {--font-ui-smaller:12px}';
   const ui=await mount(M.builtInPlexViews.resolve('classic')),tip=ui.container.querySelector('.kplex-canvas-usage-tips');
   check(tip?.textContent,'Expected a visible canvas hint');
   const text=document.createTreeWalker(tip,NodeFilter.SHOW_TEXT).nextNode(),range=document.createRange();
   range.selectNodeContents(text);
   const rect=range.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2;
   const hit=document.elementFromPoint(x,y);
   check(rect.width>0&&rect.height>0&&hit?.closest('.kplex-plex')&&!tip.contains(hit),'Hint text must leave the canvas reachable');
   window.tipProbe={
    /** Sample the live pointer target and opacity after the browser has delivered input. */
    async read(){
     await wait();
     check(document.elementFromPoint(x,y)===hit,'Brightening the hint intercepted canvas input');
     return getComputedStyle(tip).opacity;
    },
    close:ui.close,
   };
   return {x,y};
  })()`);
  assert.equal(await host.evaluate('window.tipProbe.read()'),'0.2');
  await host.command('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
  assert.equal(await host.evaluate('window.tipProbe.read()'),'1');
  await host.command('Input.dispatchMouseEvent',{type:'mouseMoved',x:32,y:point.y});
  assert.equal(await host.evaluate('window.tipProbe.read()'),'0.2');
  await host.evaluate('window.tipProbe.close()');
 }finally{await host.cleanup();}
});

test('canvas usage tips stay viewport-sized and stationary across camera transforms and narrow views',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
  settings.backgroundColor='#f3f0cf';
  style.textContent+=' :root {--font-ui-smaller:12px}';
  for(const view of ['classic','mindmap','wuxing']){
   const ui=await mount(M.builtInPlexViews.resolve(view)),viewport=ui.container.querySelector('.kplex-plex'),camera=viewport.querySelector('.kplex-camera');
   const tip=viewport.querySelector('.kplex-canvas-usage-tips');check(tip?.textContent.includes('Hold'),'A real keyboard convention must render the production tip');
   check(getComputedStyle(tip).fontSize==='11px','Canvas hints are slightly smaller than the small interface text');
   check(getComputedStyle(tip).backgroundColor==='rgba(0, 0, 0, 0)','Usage hints keep a transparent background');
   for(const width of [320,640,1200]){
    ui.container.style.width=width+'px';await wait();const v=viewport.getBoundingClientRect(),baseline=tip.getBoundingClientRect();
    check(baseline.width>=width-40&&baseline.height<100,'Tip must wrap by words in the viewport: '+JSON.stringify({view,width,tip:baseline.toJSON()}));
    check(baseline.top>=v.top+30,'Usage hints leave the heading and area-caption row clear');
    for(const transform of ['translate(750px,260px) scale(1)','translate(-500px,400px) scale(.3)','translate(50px,-900px) scale(2)']){
     camera.style.transform=transform;const r=tip.getBoundingClientRect();
     check(r.left===baseline.left&&r.top===baseline.top&&r.width===baseline.width&&r.height===baseline.height,'Camera motion must not move or scale instructional UI');
     check(r.left>=v.left&&r.right<=v.right&&r.top>=v.top,'Tip must fit the owning canvas');
    }
   }
   // Return from synthetic transform stress to an actual camera gesture before testing preference changes.
   await ui.ports.current.implementations['view.zoom-in'].execute({});await wait();
   const center=viewport.querySelector('.kplex-role-center'),cameraBefore=camera.style.transform,before={...work};
   for(const showCanvasHints of [false,true,false,true]){
    settings.showCanvasHints=showCanvasHints;ui.props.settings={...settings};ui.props.paintSettings=ui.props.settings;ui.render();await wait();
    check(Boolean(viewport.querySelector('.kplex-canvas-usage-tips'))===showCanvasHints,'Live canvas hint visibility in '+view);
    check(viewport.querySelector('.kplex-role-center')===center&&camera.style.transform===cameraBefore,'Hint visibility preserves the center and camera: '+JSON.stringify({view,showCanvasHints,center:viewport.querySelector('.kplex-role-center')===center,before:cameraBefore,after:camera.style.transform}));
   }
   check(work.body===before.body&&work.scans===before.scans&&work.acquisitions===before.acquisitions,'Hint visibility acquires no graph sources');
   ui.close();
  }
  return true;
 })()`));}finally{await host.cleanup()}
});

for(const kind of ['markdown','excalidraw'])test(kind+': focusing a bottom-edge native editor cannot scroll the canvas or detach its controls and gate coordinates',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 await host.command('Emulation.setDeviceMetricsOverride',{width:1280,height:1000,deviceScaleFactor:1,mobile:false});
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
  const ui=await mount(M.builtInPlexViews.resolve('classic')),viewport=ui.container.querySelector('.kplex-plex'),camera=viewport.querySelector('.kplex-camera');
  const controls=viewport.querySelector('.kplex-zoom-controls'),tint=viewport.querySelector('.kplex-compass-background'),gate=viewport.querySelector('.kplex-role-center .gate-wrap-bottom');
  check(controls&&tint&&gate,'Production fixed controls, directional tint and center gate must be mounted');
  const before={controls:controls.getBoundingClientRect().toJSON(),tint:tint.getBoundingClientRect().toJSON(),gate:gate.getBoundingClientRect().toJSON(),camera:camera.style.transform};
  // Native view startup can focus a textarea/contenteditable after its near-bottom editor has
  // expanded beyond the aperture. The viewport must clip it without becoming a scroll container.
  const frame=document.createElement('div');frame.className='kplex-central-editor-overlay';frame.style.cssText='left:30px;top:'+(viewport.clientHeight-35)+'px;width:400px;height:600px';
  frame.innerHTML='<div class="kplex-central-editor-content"><div class="kplex-central-editor-document"><div class="kplex-central-editor-leaf-host"><div class="view-content"><div class="${kind==='markdown'?'markdown-source-view':'excalidraw'}" style="height:100%;position:relative"><textarea style="position:absolute;bottom:0;width:200px;height:60px"></textarea></div></div></div></div></div>';
  viewport.append(frame);frame.querySelector('textarea').focus();await wait();
  check(document.activeElement===frame.querySelector('textarea'),'Delayed native focus must actually occur');
  check(viewport.scrollTop===0&&viewport.scrollLeft===0,'Editor focus must not scroll the graph viewport: '+JSON.stringify({top:viewport.scrollTop,left:viewport.scrollLeft}));
  for(const [name,element]of [['controls',controls],['tint',tint],['gate',gate]])check(JSON.stringify(element.getBoundingClientRect().toJSON())===JSON.stringify(before[name]),name+' moved independently of the camera');
  check(camera.style.transform===before.camera,'Editor focus must not change graph camera intent');
  frame.remove();ui.close();return true;
 })()`));}finally{await host.cleanup()}
});

test('short landscape canvases keep fullscreen and Zen hit-testable beside search',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 await host.command('Emulation.setDeviceMetricsOverride',{width:1000,height:600,deviceScaleFactor:1,mobile:false});
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
  const ui=await mount(M.builtInPlexViews.resolve('classic'));ui.container.style.width='820px';ui.container.style.height='27px';ui.props.fullscreenAvailable=true;ui.render();await wait();await wait();
  const viewport=ui.container.querySelector('.kplex-plex'),bounds=viewport.getBoundingClientRect();
  for(const mode of ['fullscreen','zen']){const button=viewport.querySelector('[data-kplex-display-control="'+mode+'"]'),r=button.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
   check(r.top>=bounds.top-1&&r.bottom<=bounds.bottom+1&&button.contains(document.elementFromPoint(x,y)),'Short canvas must expose '+mode+' instead of toolbar/search overlap: '+JSON.stringify({bounds:bounds.toJSON(),button:r.toJSON(),hit:document.elementFromPoint(x,y)?.outerHTML.slice(0,180),viewport:viewport.className,bottom:getComputedStyle(button.parentElement).bottom}));}
  ui.close();return true;
 })()`));}finally{await host.cleanup()}
});

// Obsidian's shipped app.css applies this tablet rule. Insert it after plugin CSS to
// exercise specificity as well as coarse-pointer sizing; Chromium is not iOS validation.
for(const coarse of [false,true])test(`shared node controls resist tablet button padding (${coarse?'coarse':'fine'} pointer)`,async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{
  await host.command('Emulation.setTouchEmulationEnabled',{enabled:coarse,maxTouchPoints:1});
  assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
   document.body.classList.add('is-mobile','is-tablet');
   const tablet=document.createElement('style');tablet.textContent='.is-tablet button:not(.clickable-icon){padding:4px 20px}';document.head.append(tablet);
   check(matchMedia('(pointer:coarse)').matches===${coarse},'Requested pointer lane is active');
   // Windows can expose touch events with a fine pointer. Branch layout uses the independent
   // host touch capability, while central section controls retain their CSS pointer policy.
   const touchCapable=navigator.maxTouchPoints>0||'ontouchstart' in window;
   check(!${coarse}||touchCapable,'Coarse-pointer fixture exposes touch capability');
   for(const view of ['classic','mindmap','wuxing']){
    const ui=await mount(M.builtInPlexViews.resolve(view));
    const buttons=[...ui.container.querySelectorAll('.kplex-thought-corner-action')];check(buttons.length>0,'Actual editor controls rendered');
    for(const button of buttons){const box=button.getBoundingClientRect(),css=getComputedStyle(button);
     check(box.width===16&&box.height===16,view+' editor control stays 16px square: '+box.width+'x'+box.height);
     check(css.paddingLeft==='0px'&&css.paddingRight==='0px'&&css.appearance==='none','Shared control removes host padding and native appearance');}
    if(view!=='wuxing'){
     const section=ui.container.querySelector('.kplex-section-fold-handle:not(.is-branch-disclosure)');check(section,'Supported central section control rendered');
     const box=section.getBoundingClientRect(),size=${coarse}?14:10;
     check(box.width===size&&box.height===size,'Section control stays square: '+box.width+'x'+box.height);
    }
    if(view==='mindmap'){
     const branch=ui.container.querySelector('.is-branch-disclosure'),box=branch.getBoundingClientRect(),symbol=branch.querySelector('.kplex-branch-disclosure-symbol').getBoundingClientRect();
     const targetSize=touchCapable?44:16;
     check(box.width===targetSize&&box.height===targetSize&&symbol.width===16&&symbol.height===16,'Branch preserves pointer-specific target and 16px visible symbol: '+JSON.stringify({targetSize,box:{width:box.width,height:box.height},symbol:{width:symbol.width,height:symbol.height}}));
    }
    ui.close();
   }
   check(work.body===0&&work.scans===0,'Control presentation performs no Markdown reads or inventory');
   plugin.actionManager.dispose();style.remove();tablet.remove();document.body.classList.remove('is-mobile','is-tablet');return true})()`));
 }finally{await host.cleanup()}
});

for(const view of ['classic','mindmap','wuxing'])test(`${view}: saved History/pin/picker targets are explicit destinations independent of branch-click policy`,async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
 const first=await mount(M.builtInPlexViews.resolve('${view}'));first.props.actionSurfaceId+='-saved';const ui=attach(first);
 const second=await mount(M.builtInPlexViews.resolve('${view}'));second.props.actionSurfaceId+='-other';const other=attach(second);
 const otherRoot=other.session.layoutRoot('A.md'),otherCamera=other.container.querySelector('.kplex-camera').style.transform;
 for(const [source,target]of [['toolbar','B.md'],['toolbar','C.md'],['local-menu','B.md']]){
  const result=await plugin.actionManager.dispatch({id:'node.activate',source,surfaceId:ui.props.actionSurfaceId,target:{kind:'explicit',node:M.actionNodeRef(pages.get(target))}});ui.render();await wait();
  check(result.status==='completed','Saved destination request accepted');check(ui.props.activePath===target,'Saved target becomes attention');
  if('${view}'==='mindmap')check(ui.session.layoutRoot(target)===target,'History/pin/full-picker target becomes Mind Map root');
 }
 // Passive attention may differ from a rooted map. Explicitly choosing that same note must still reroot.
 if('${view}'==='mindmap'){ui.props.activePath='C.md';ui.render();await wait();check(ui.session.layoutRoot('C.md')==='B.md','Passive attention retains root');
  const result=await plugin.actionManager.dispatch({id:'node.activate',source:'toolbar',surfaceId:ui.props.actionSurfaceId,target:{kind:'explicit',node:M.actionNodeRef(pages.get('C.md'))}});ui.render();await wait();check(result.status==='completed'&&ui.session.layoutRoot('C.md')==='C.md','Same-attention saved target explicitly reroots');}
 check(other.props.activePath==='A.md'&&other.session.layoutRoot('A.md')===otherRoot&&other.container.querySelector('.kplex-camera').style.transform===otherCamera,'Saved navigation stays on its captured canvas');
 check(work.body===0&&work.scans===0,'Saved navigation performs no body reads or inventory scan');
 releases.forEach(release=>release());ui.close();other.close();plugin.actionManager.dispose();style.remove();return true})()`));}finally{await host.cleanup()}
});

for(const view of ['classic','mindmap','wuxing'])test(`${view}: plain arrows leave the central area and Enter centers without renaming`,async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
 settings.actionPreferences.crossSectionAtBoundary=false;
 const ui=attach(await mount(M.builtInPlexViews.resolve('${view}')));await dispatch(ui,'selection.center');
 const initial=ui.ports.current.readSelected();let selected=initial;
 for(const direction of ['right','down','left','up']){await dispatch(ui,'selection.move.'+direction);selected=ui.ports.current.readSelected();if(selected&&selected.node.identity!=='A.md')break;}
 check(selected&&selected.node.identity!=='A.md','Plain arrows must reach another area without Alt or the retired stop-at-boundary preference');
 const target=selected.node.identity;check((await dispatch(ui,'node.activate')).status==='completed','Enter accepted');check(ui.props.activePath===target,'Enter must center the selected canonical note');
 if('${view}'==='mindmap')check(ui.session.layoutRoot(target)===target,'Mind Map Enter reroots through destination admission');
 await dispatch(ui,'selection.center');check((await dispatch(ui,'node.activate')).status==='completed'&&!document.querySelector('.modal'),'Enter on current center never starts renaming');
 check(work.body===0&&work.scans===0,'Selection/centering performs no Markdown reads or vault scans');
 releases.forEach(release=>release());ui.close();plugin.actionManager.dispose();style.remove();return true})()`));}finally{await host.cleanup()}
});

test('Mind Map note click centers while its separate disclosure only folds',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
 const graph={'A.md':['B.md'],'B.md':['C.md']};index.neighbours=(page,role)=>role==='child'?(graph[page.path]??[]).map(path=>({page:pages.get(path),role,relationType:1,linkDirection:1})):[];
 const ui=attach(await mount(M.builtInPlexViews.resolve('mindmap'))),card=path=>ui.container.querySelector('[data-kplex-path="'+path+'"]');
 card('B.md').querySelector('.is-branch-disclosure').click();await wait();ui.render();await wait();
 check(card('C.md')&&ui.props.activePath==='A.md'&&ui.session.layoutRoot('A.md')==='A.md','Disclosure expands without navigation');
 card('B.md').dispatchEvent(new MouseEvent('click',{bubbles:true}));await wait();ui.render();await wait();
 check(ui.props.activePath==='B.md'&&ui.session.layoutRoot('B.md')==='B.md','Ordinary note click centers and reroots');
 releases.forEach(release=>release());ui.close();plugin.actionManager.dispose();style.remove();return true})()`));}finally{await host.cleanup()}
});

test('touch disclosure keeps a 16px symbol inside an isolated 44px hit target and consumes one fold per tap',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{
  await host.command('Emulation.setDeviceMetricsOverride',{width:1280,height:960,deviceScaleFactor:1,mobile:false});
  await host.command('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
  assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
  const ui=attach(await mount(M.builtInPlexViews.resolve('mindmap')));window.interactionFixture={ui,releases,plugin,style};
  const control=ui.container.querySelector('[data-kplex-keyboard-id="root"] .is-branch-disclosure'),box=control.getBoundingClientRect(),symbol=control.querySelector('.kplex-branch-disclosure-symbol').getBoundingClientRect();
  check(box.width===44&&box.height===44&&symbol.width===16&&symbol.height===16,'Small visual symbol / larger measured touch target');
  const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
  const rootCard=ui.container.querySelector('[data-kplex-keyboard-id="root"]'),rootBox=rootCard.getBoundingClientRect();
  check(symbol.left<rootBox.right&&symbol.right>rootBox.right&&symbol.top<rootBox.bottom&&symbol.bottom>rootBox.bottom,'Visible glyph must straddle the note corner');
  for(const card of ui.container.querySelectorAll('.kplex-thought')){const r=card.getBoundingClientRect();if(!overlaps(box,r))continue;
   check(card===rootCard&&Math.max(box.left,r.left)>=symbol.left&&Math.min(box.right,r.right)<=symbol.right&&Math.max(box.top,r.top)>=symbol.top&&Math.min(box.bottom,r.bottom)<=symbol.bottom,'Only the visible corner glyph may overlap its own note; the transparent target must not steal body/adjacent-node taps');}
  for(const gate of ui.container.querySelectorAll('.kplex-gate'))check(!overlaps(box,gate.getBoundingClientRect()),'Touch target cannot steal a gate gesture');
  window.interactionFixture.point={x:box.left+36,y:box.top+36};window.interactionFixture.events=[];
  check(document.elementFromPoint(window.interactionFixture.point.x,window.interactionFixture.point.y)===control,'Trusted tap must target the actual visible transparent hit area');
  for(const type of ['pointerdown','pointerup','click','touchstart','touchend'])control.addEventListener(type,e=>window.interactionFixture.events.push({type:e.type,trusted:e.isTrusted}));
  return true})()`));
  const point=await host.evaluate('window.interactionFixture.point');
  for(const type of ['touchStart','touchEnd'])await host.command('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{...point,id:1,radiusX:8,radiusY:8,force:1}]});
  assert(await host.evaluate(`(async()=>{await new Promise(resolve=>setTimeout(resolve,160));const f=window.interactionFixture;f.ui.render();
   const control=f.ui.container.querySelector('[data-kplex-keyboard-id="root"] .is-branch-disclosure');
   if(control.getAttribute('aria-expanded')!=='false'||f.ui.props.activePath!=='A.md'||f.ui.session.layoutRoot('A.md')!=='A.md')throw Error('One transparent-area tap must fold once without centering '+JSON.stringify({expanded:control.getAttribute('aria-expanded'),events:f.events,point:f.point,hit:document.elementFromPoint(f.point.x,f.point.y)?.className,viewport:[innerWidth,innerHeight]}));return true})()`));
 }finally{
  await host.evaluate(`(()=>{const f=window.interactionFixture;if(f){f.releases.forEach(release=>release());f.ui.close();f.plugin.actionManager.dispose();f.style.remove();delete window.interactionFixture;}return true})()`);
  await host.cleanup();
 }
});

for(const view of ['classic','mindmap','wuxing'])test(`${view}: every eligible note receives the shared editor control`,async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
 const ui=attach(await mount(M.builtInPlexViews.resolve('${view}')));
 try{const cards=[...ui.container.querySelectorAll('.kplex-thought')];check(cards.length>=3,'Real note fixture');
 for(const card of cards)check(card.querySelector('.kplex-thought-corner-action:not(:disabled)'),'Eligible note lacks shared editor control');
 if('${view}'==='mindmap'){const card=cards.find(card=>card.querySelector('.is-branch-disclosure')),r=card.getBoundingClientRect(),f=card.querySelector('.kplex-branch-disclosure-symbol').getBoundingClientRect();
 check(f.width===16&&f.height===16&&f.left<r.right&&f.right>r.right&&f.top<r.bottom&&f.bottom>r.bottom,'Small desktop disclosure belongs on the node corner');}
 return true;}finally{releases.forEach(release=>release());ui.close();plugin.actionManager.dispose();style.remove()}})()`));}finally{await host.cleanup();}
});


test('optional bounded hierarchy viewport retains connectors, clips paint and reveals the expanded row',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
 settings.animationSpeed=0;
 const children=Array.from({length:28},(_,i)=>'Overflow '+i+'.md');
 for(const path of children)pages.set(path,{...pages.get('C.md'),path,name:path,file:{...pages.get('C.md').file,path}});
 index.neighbours=(page,role)=>(page.path==='A.md'&&role==='parent'?['B.md']:page.path==='B.md'&&role==='child'?['A.md',...children]:[]).map(path=>({page:pages.get(path),role,relationType:1,linkDirection:1}));
 const base=M.builtInPlexViews.resolve('mindmap'),definition={...base,id:'test.bounded-hierarchy',layout(...args){const layout=base.layout(...args);return {...layout,areas:layout.areas.map(area=>area.id!=='parent'?area:{...area,bounds:{...area.bounds,y:area.bounds.y+area.bounds.height-140,height:140},viewport:{...area.viewport,y:area.viewport.y+area.viewport.height-140,height:140,scrollable:undefined}})}}};
 const ui=attach(await mount(definition));
 const card=path=>[...ui.container.querySelectorAll('.kplex-thought')].find(el=>el.dataset.kplexPath===path);
 const panel=()=>ui.container.querySelector('.kplex-zone-parent .kplex-zone-scroll');
 card('B.md').querySelector('.is-branch-disclosure').click();await wait();ui.render();await wait();ui.render();await wait();
 check(card(children[27]),'Wide parent branch must be admitted');
 const scroll=panel(),b=card('B.md').getBoundingClientRect(),v=scroll.getBoundingClientRect();
 check(scroll.scrollHeight>scroll.clientHeight&&b.top>=v.top-1&&b.bottom<=v.bottom+1,'Expansion must reveal its exact parent after measured reflow');
 const count=()=>ui.container.querySelectorAll('.kplex-edge-hit').length,before=count(),attention=ui.props.activePath,root=ui.session.layoutRoot(attention);
 check(before>0&&before<children.length,'Clipped leaf rows do not paint routes even while their parent is visible');
 scroll.scrollTop=0;scroll.dispatchEvent(new Event('scroll',{bubbles:true}));await wait();ui.render();await wait();
 check(card('B.md').getBoundingClientRect().top>scroll.getBoundingClientRect().bottom,'Expanded parent is genuinely outside the area aperture');
 /** Each actually visible child must retain its exact canonical route to the hidden source. */
 const visibleRoutes=()=>{const v=scroll.getBoundingClientRect(),visible=[...scroll.querySelectorAll('.kplex-thought')].filter(el=>{const r=el.getBoundingClientRect();return r.right>v.left&&r.left<v.right&&r.bottom>v.top&&r.top<v.bottom});
 check(visible.length>0,'At least one counterpart is physically visible');for(const el of visible){const id=el.dataset.kplexKeyboardId,path=[...ui.container.querySelectorAll('.kplex-edge-hit')].find(path=>path.dataset.kplexEdgeId===id);check(path,'Visible counterpart must keep its exact connector '+id);}return visible;};
 const visibleRows=visibleRoutes();check(count()>0&&count()<children.length,'Visible children retain ancestry routes without hidden-leaf clutter');
 const clipped=[...ui.container.querySelectorAll('.kplex-edge-hit')].filter(path=>path.closest('svg')!==ui.container.querySelector('.kplex-links'));
 check(clipped.length>=visibleRows.length,'Every visible child route uses the shared area aperture');
 check(clipped.some(path=>path.closest('.kplex-edge').querySelector('[data-kplex-edge-continuation="source"]')),'Hidden source has a read-only boundary continuation instead of disappearing');
 for(const path of clipped){const svg=path.closest('svg');check(svg.getAttribute('overflow')==='hidden'&&Number(svg.getAttribute('height'))>0,'Measured SVG aperture');}
 scroll.scrollTop=scroll.scrollHeight;scroll.dispatchEvent(new Event('scroll',{bubbles:true}));await wait();ui.render();await wait();visibleRoutes();check(count()>0,'Opposite scroll retains routes for visible counterparts');
 check(ui.props.activePath===attention&&ui.session.layoutRoot(attention)===root&&work.body===0&&work.scans===0,'Overflow remains presentation-only without navigation, body parsing or inventory');
 releases.forEach(release=>release());ui.close();plugin.actionManager.dispose();style.remove();return true})()`));}finally{await host.cleanup()}
});


test('Mind Map parents align to the bottom, grow without native scrolling and retain shared filtering and wheel navigation',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}${register}
 settings.animationSpeed=0;const children=Array.from({length:28},(_,i)=>'Growing '+i+'.md');for(const path of children)pages.set(path,{...pages.get('C.md'),path,name:path,file:{...pages.get('C.md').file,path}});
 index.neighbours=(page,role)=>(page.path==='A.md'&&role==='parent'?['B.md']:page.path==='B.md'&&role==='child'?['A.md',...children]:[]).map(path=>({page:pages.get(path),role,relationType:1,linkDirection:1}));
 const ui=attach(await mount(M.builtInPlexViews.resolve('mindmap'))),panel=()=>ui.container.querySelector('.kplex-zone-parent'),card=path=>[...ui.container.querySelectorAll('.kplex-thought')].find(el=>el.dataset.kplexPath===path);
 ui.session.setAreaHeight('parentHeight',140);ui.render();await wait();const smallHeight=parseFloat(panel().style.height),bodyTop=parseFloat(card('B.md').style.top),rootTop=parseFloat(card('A.md').style.top);
 ui.session.setAreaHeight('parentHeight',800);ui.render();await wait();const p=panel(),fixed=p.querySelector('.kplex-zone-fixed');
 check(parseFloat(p.style.height)===800&&parseFloat(card('B.md').style.top)-bodyTop===800-smallHeight,'Added empty space is above bottom-aligned content');
 check(parseFloat(card('A.md').style.top)===rootTop&&!p.querySelector('.kplex-zone-scroll')&&fixed.scrollHeight<=fixed.clientHeight+1,'Mind Map declares no internal scroller');
 const camera=ui.container.querySelector('.kplex-camera'),before=camera.style.transform;card('B.md').dispatchEvent(new WheelEvent('wheel',{bubbles:true,cancelable:true,clientX:500,clientY:300,deltaY:-30}));await wait();check(camera.style.transform!==before,'Plain wheel on fixed parent area reaches shared canvas zoom');
 ui.session.setAreaHeight('parentHeight',140);ui.render();card('B.md').querySelector('.is-branch-disclosure').click();await wait();ui.render();await wait();ui.render();
 check(card(children[27])&&parseFloat(panel().style.height)>800,'Expanded forest grows beyond the minimum height control ceiling');
 const expandedParent=card('B.md').getBoundingClientRect(),canvasBounds=ui.container.querySelector('.kplex-plex').getBoundingClientRect();check(expandedParent.top>=canvasBounds.top&&expandedParent.bottom<=canvasBounds.bottom,'Expanded fixed-region source must be revealed through the existing canvas owner');
 const box=panel().querySelector('.kplex-zone-fixed');check(box.scrollHeight<=box.clientHeight+1&&!ui.container.querySelector('.kplex-zone-scroll'),'Expanded Mind Map has no scrollable areas');box.scrollTop=1000;check(box.scrollTop===0,'Fixed region cannot acquire hidden scroll offset');
 const toggle=panel().querySelector('.kplex-zone-filter-button');toggle.click();await wait();const field=panel().querySelector('input');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(field,'Growing 27');field.dispatchEvent(new Event('input',{bubbles:true}));await wait();ui.render();await wait();
 check(card('B.md')&&card(children[27])&&!card(children[0]),'Shared filter preserves exact matching ancestor path');
 check(box.scrollHeight<=box.clientHeight+1&&work.body===0&&work.scans===0,'Filtering and growth do not create scrolling, body reads or inventory');
 releases.forEach(release=>release());ui.close();plugin.actionManager.dispose();style.remove();return true})()`));}finally{await host.cleanup()}
});


test('plugin reload CSS settlement centers the original note across views without navigation or source work',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert.equal(await host.evaluate(`(async()=>{${canvasSceneFixture.replace('height:900px','height:3245px')}
 for(const id of ['classic','wuxing','mindmap'])for(const autozoom of [false,true]){
  settings.allowAutozoom=autozoom;const ui=await mount(M.builtInPlexViews.resolve(id)),scope=()=>ui.container.querySelector('.kplex-plex');
  const center=ui.container.querySelector('[data-kplex-path="A.md"]'),before={...work};
  ui.container.style.height='500px';await wait();await wait();await wait();
  const v=scope().getBoundingClientRect(),r=center.getBoundingClientRect();
  check(Math.abs((r.top+r.bottom)/2-(v.top+v.bottom)/2)<2,id+' keeps original center inside final reload viewport without another navigation');
  check(ui.props.activePath==='A.md'&&ui.moves.length===0&&ui.container.contains(center),'CSS settlement preserves note and DOM identity');
  check(work.body===before.body&&work.scans===before.scans&&work.acquisitions===before.acquisitions,'CSS settlement does no source work');
  await ui.ports.current.implementations['view.zoom-in'].execute({});await wait();const manual=ui.container.querySelector('.kplex-camera').style.transform;
  ui.container.style.height='650px';await wait();await wait();check(ui.container.querySelector('.kplex-camera').style.transform===manual,id+' preserves a manually owned camera');ui.close();
 }style.remove();return true;})()`),true)}finally{await host.cleanup()}
});


test('cycle references and expandable siblings share row spacing and card-edge status alignment',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{await host.command('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
 assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
 for(const path of ['D.md','E.md']){const base=pages.get('C.md');pages.set(path,{...base,path,name:path,file:{...base.file,path,name:path}});fieldCaches.set(path,{frontmatter:{phase:'water'}})}
 index.neighbours=(page,role)=>(role!=='child'?[]:page.path==='A.md'?['B.md']:page.path==='B.md'?['A.md','C.md','D.md']:page.path==='C.md'||page.path==='D.md'?['E.md']:[]).map(path=>({page:pages.get(path),role,relationType:1,typeDefinition:'Related',linkDirection:1}));
 index.getNeighborhood=path=>({center:pages.get(path),parents:[],children:index.neighbours(pages.get(path),'child'),leftFriends:[],rightFriends:[],siblings:[]});
 settings.canvasViewSettings={mindmap:{version:1,values:{initialGenerations:2,arrangement:'right'}}};
 const ui=await mount(M.builtInPlexViews.resolve('mindmap')),all=[...ui.container.querySelectorAll('.kplex-thought')],reference=all.find(n=>n.dataset.kplexPath==='A.md'&&!n.classList.contains('kplex-role-center'));
 const c=all.find(n=>n.dataset.kplexPath==='C.md'),d=all.find(n=>n.dataset.kplexPath==='D.md');check(reference&&c&&d,'Cycle and regular sibling fixture');
 const r=reference.getBoundingClientRect(),cr=c.getBoundingClientRect(),dr=d.getBoundingClientRect();check(Math.abs((cr.top-r.top)-(dr.top-cr.top))<1,'Reference status/button absence cannot compress the sibling gap');
 const status=reference.querySelector('.kplex-node-status');check(status&&getComputedStyle(status).left==='0px'&&Math.abs(status.getBoundingClientRect().left-r.left)<=3,'Shared status begins at the card edge');
 check(!reference.querySelector('.is-branch-disclosure')&&c.querySelector('.is-branch-disclosure'),'Uniform spacing does not invent a fold button on a reference');
 check(work.body===0&&work.scans===0,'Status/spacing needs no source work');ui.close();style.remove();return true;})()`));}finally{await host.cleanup()}
});


test('Compass hides center links to clipped friends and restores them as rows scroll into view',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
 const friends=Array.from({length:30},(_,i)=>'Friend '+i+'.md');for(const path of friends){const base=pages.get('B.md');pages.set(path,{...base,path,name:path,file:{...base.file,path}})}
 index.neighbours=(page,role)=>(page.path==='A.md'&&role==='left'?friends:[]).map(path=>({page:pages.get(path),role,relationType:1,typeDefinition:'Related',linkDirection:1}));
 index.getNeighborhood=path=>({center:pages.get(path),parents:[],children:[],leftFriends:index.neighbours(pages.get(path),'left'),rightFriends:[],siblings:[]});
 settings.friendMaxHeight=160;const ui=await mount(M.builtInPlexViews.resolve('classic')),scroll=[...ui.container.querySelectorAll('.kplex-zone-scroll')].find(el=>el.scrollHeight>el.clientHeight+5);check(scroll,'Bounded Compass friends fixture');
 const ids=()=>[...ui.container.querySelectorAll('.kplex-edge-hit')].map(el=>el.dataset.kplexEdgeId).sort(),before=ids();check(before.length>0&&before.length<friends.length,'Clipped friends have no painted center route');
 for(const position of [0,scroll.scrollHeight,0]){scroll.scrollTop=position;scroll.dispatchEvent(new Event('scroll'));await wait();
  const aperture=scroll.getBoundingClientRect(),visible=[...scroll.querySelectorAll('.kplex-thought')].filter(el=>{const r=el.getBoundingClientRect();return r.right>aperture.left&&r.left<aperture.right&&r.bottom>aperture.top&&r.top<aperture.bottom});
  const expected=visible.map(el=>'left:'+el.dataset.kplexPath+':'+friends.indexOf(el.dataset.kplexPath)).sort();check(JSON.stringify(ids())===JSON.stringify(expected),'Only intersecting friend rows retain exact canonical route identities');
  if(position===0)check(JSON.stringify(ids())===JSON.stringify(before),'Returning restores the same route identities');
  for(const mark of ui.container.querySelectorAll('[data-kplex-edge-continuation]')){const r=mark.getBoundingClientRect(),x=(r.left+r.right)/2,y=(r.top+r.bottom)/2;check(x>=aperture.left-2&&x<=aperture.right+2&&y>=aperture.top-2&&y<=aperture.bottom+2,'Partially visible card gates remain bounded by the area');}}
 check(ui.props.activePath==='A.md'&&work.body===0&&work.scans===0,'Compass routing is presentation-only');ui.close();style.remove();return true;})()`));}finally{await host.cleanup()}
});


for(const [view,field]of [['mindmap','verticalDensity'],['mindmap','horizontalDensity'],['wuxing','regionWidth']])test(view+': async layout slider keeps first/latest only while its thumb follows input',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{await host.evaluate(`(async()=>{${canvasSceneFixture}
 const writes=[],releases=[],rejects=[];let ui;plugin.updateCanvasViewConfiguration=(id,address,edit,expected,current)=>{writes.push({id,address,edit});return new Promise((resolve,reject)=>{rejects.push(reject);releases.push(()=>{if(!current()){reject(Error('retired'));return;}settings.canvasViewSettings=M.editViewConfigurationAt(M.builtInPlexViews.resolve(id),settings.canvasViewSettings??{},address,edit);ui.props.settings={...settings};ui.props.paintSettings=ui.props.settings;ui.render();resolve()})})};
 ui=await mount(M.builtInPlexViews.resolve('${view}'));if('${view}'==='wuxing'){ui.session.updateState({version:1,preset:'wuxing'});ui.render()}await ui.ports.current.implementations['view.layout-controls'].execute({});await wait();ui.render();await wait();
 const control=M.builtInCanvasViewSettings.layoutControls(ui.session.definition,ui.contributions.context()).find(c=>c.field==='${field}'||c.path?.at(-1)==='${field}'),label=control.label?('literal'in control.label?control.label.literal:plugin.translator(control.label.key)):plugin.translator(control.labelKey),input=[...ui.container.querySelectorAll('input[type=range]')].find(el=>el.getAttribute('aria-label')===label);check(input,'Declared shared slider absent');input.focus();
 window.sliderPending={ui,writes,releases,rejects,work,input,before:{...work},center:ui.container.querySelector('[data-kplex-path="A.md"]'),camera:ui.container.querySelector('.kplex-camera').style.transform,close:()=>{ui.close();style.remove()}};return true;})()`);
 for(let n=0;n<8;n++)for(const type of ['keyDown','keyUp'])await host.command('Input.dispatchKeyEvent',{type,key:'ArrowRight',code:'ArrowRight',windowsVirtualKeyCode:39});
 assert(await host.evaluate(`(()=>{const f=sliderPending;f.latest=Number(f.input.value);if(f.writes.length!==1||f.latest<=f.writes[0].edit.value)throw Error('Intermediate inputs queued or thumb lagged '+JSON.stringify({writes:f.writes,latest:f.latest,focus:document.activeElement?.getAttribute('aria-label'),input:f.input.value}));if(f.input.closest('label').querySelector('output').textContent!==f.latest.toFixed(2))throw Error('Latest draft output');return true})()`));
 assert(await host.evaluate(`(async()=>{const f=sliderPending;f.releases.shift()();await new Promise(r=>setTimeout(r,100));if(f.writes.length!==2||f.writes[1].edit.value!==f.latest||Number(f.input.value)!==f.latest)throw Error('Older completion replayed intermediate positions');f.releases.shift()();await new Promise(r=>setTimeout(r,180));if(f.writes.length!==2||Number(f.input.value)!==f.latest||document.activeElement!==f.input)throw Error('Final value/focus/backlog');if(f.ui.props.activePath!=='A.md'||f.ui.container.querySelector('[data-kplex-path="A.md"]')!==f.center||f.ui.container.querySelector('.kplex-camera').style.transform!==f.camera)throw Error('Layout retargeted note/camera');if(f.work.body!==f.before.body||f.work.scans!==f.before.scans||f.work.acquisitions!==f.before.acquisitions)throw Error('Slider acquired source work');return true})()`));
 }finally{await host.evaluate('window.sliderPending?.close();delete window.sliderPending;');await host.cleanup()}
});

/** A dense hub must paint only routes to intersecting scroll rows, while its full constructed
 * scene remains available to Find, scrolling and Markdown export. Visible motion stays bounded. */
test('dense Compass clips hidden leaf routes and bounds navigation animation to painted rows',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
 const children=Array.from({length:300},(_,i)=>'Synthetic '+String(i).padStart(3,'0')+'.md');
 for(const path of children)pages.set(path,{...pages.get('C.md'),path,name:path,file:{...pages.get('C.md').file,path}});
 Object.assign(settings,{childMaxHeight:140,maxItemCount:300,showCrossLinks:false,animationSpeed:.25});
 index.neighbours=(page,role)=>(page.path==='A.md'&&role==='child'?children:[]).map(path=>({page:pages.get(path),role,relationType:1,linkDirection:1}));
 index.getNeighborhood=path=>({center:pages.get(path),parents:[],children:index.neighbours(pages.get(path),'child'),leftFriends:[],rightFriends:[],siblings:[]});
 const ui=await mount(M.builtInPlexViews.resolve('classic')),root=ui.container.querySelector('.kplex-plex'),camera=root.querySelector('.kplex-camera'),scroll=root.querySelector('.kplex-zone-scroll');
 const cards=[...scroll.querySelectorAll('.kplex-thought')];check(cards.length===300,'Full constructed content is retained');
 const verify=()=>{const r=scroll.getBoundingClientRect(),visible=cards.filter(card=>{const b=card.getBoundingClientRect();return b.right>r.left&&b.left<r.right&&b.bottom>r.top&&b.top<r.bottom}),expected=visible.map(card=>'child:'+card.dataset.kplexPath+':'+children.indexOf(card.dataset.kplexPath)).sort(),actual=[...root.querySelectorAll('.kplex-edge-hit')].map(edge=>edge.dataset.kplexEdgeId).sort();
 check(JSON.stringify(actual)===JSON.stringify(expected),'Only physically intersecting leaf rows receive routes: '+actual.length+' versus '+expected.length);check(actual.length>0&&actual.length<300,'Dense scene does not paint every admitted route');return visible};
 // Finish individual arrival effects before comparing their final measured positions with canonical gate paint.
 check(!camera.getAnimations().some(animation=>animation.effect?.target===camera),'Unbounded camera has no opacity animation');
 const moving=cards.filter(card=>card.getAnimations().length);check(moving.length<cards.length/4,'Clipped cards do not acquire animation layers');
 check(getComputedStyle(root).animationName==='kplex-scene-arrive','Scene fade belongs to the bounded canvas');
 for(const animation of root.getAnimations({subtree:true}))animation.finish();await wait();verify();
 for(const value of[(scroll.scrollHeight-scroll.clientHeight)/2,scroll.scrollHeight,0]){scroll.scrollTop=value;scroll.dispatchEvent(new Event('scroll',{bubbles:true}));await wait();verify();}
 check(root.querySelectorAll('.kplex-zone-content .kplex-thought').length===300&&work.body===0&&work.scans===0,'Clipping changes paint, not source work or constructed rows');
 ui.close();plugin.actionManager.dispose();style.remove();return true})()`));}finally{await host.cleanup()}
});

test('Alt focus dims unrelated ordinary and descendant connector captions with their paths',async()=>{
 const host=await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
 try{assert(await host.evaluate(`(async()=>{${canvasSceneFixture}
 settings.graphDepth=2;settings.hoverHighlightRequiresAlt=true;settings.baseLinkStyle.showLabel=true;
 for(const value of Object.values(settings.hierarchyLinkStyles))value.showLabel=true;
 const d={...pages.get('C.md'),path:'D.md',name:'D.md',file:{...pages.get('C.md').file,path:'D.md'}};pages.set(d.path,d);
 const original=index.neighbours;index.neighbours=(page,role)=>(page.path==='B.md'&&role==='child'?[{page:d,role:'child',relationType:1,linkDirection:1}]:original(page,role)).map(row=>({...row,typeDefinition:'Named relation'}));
 index.getNeighborhood=path=>({center:pages.get(path),parents:index.neighbours(pages.get(path),'parent'),children:index.neighbours(pages.get(path),'child'),leftFriends:[],rightFriends:[],siblings:[]});
 const a=await mount(M.builtInPlexViews.resolve('classic'));
 check(a.container.querySelector('.kplex-expanded-connector .kplex-edge-label-wrap'),'Named descendant caption required');
 a.container.querySelector('.kplex-thought[data-kplex-path="C.md"]').dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse',altKey:true}));await wait();await wait();
 const groups=[...a.container.querySelectorAll('.kplex-edge.is-dimmed,.kplex-expanded-connector.is-dimmed')];
 check(groups.some(group=>group.classList.contains('kplex-edge')),'Ordinary unrelated connector dims');check(groups.some(group=>group.classList.contains('kplex-expanded-connector')),'Descendant unrelated connector dims');
 for(let i=0;i<15&&groups.some(group=>Number(getComputedStyle(group).opacity)>=.2);i++)await wait();
 for(const group of groups){check(Number(getComputedStyle(group).opacity)<.2,'Connector group opacity not applied '+group.getAttribute('class')+' '+getComputedStyle(group).opacity);check(group.querySelector('.kplex-edge-label-wrap'),'Its named caption belongs to the same dimmed SVG group')}
 a.container.querySelector('.kplex-thought[data-kplex-path="C.md"]').dispatchEvent(new PointerEvent('pointerout',{bubbles:true,pointerType:'mouse',altKey:true}));
 a.container.querySelector('.kplex-thought[data-kplex-path="B.md"]').dispatchEvent(new PointerEvent('pointerover',{bubbles:true,pointerType:'mouse',altKey:true}));await wait();
 check(!a.container.querySelector('.kplex-expanded-connector.is-dimmed'),'A direct descendant relationship remains visible while its parent is focused');
 a.close();plugin.actionManager.dispose();style.remove();return true})()`))}finally{await host.cleanup()}
});

/** Drive real Compass pointer transitions without enabling the separate Alt-only highlight. */
test('Compass hints follow node kind, area editing and the captured lateral gate', async () => {
  const host = await chromiumHarness(output.outputFiles[0].text+';window.sourceModules=sourceModules;');
  /** Deliver trusted input to the measured production hit targets. */
  const mouse = (type, point, extra = {}) => host.command('Input.dispatchMouseEvent', {type, ...point, ...extra});
  /** Read the committed hint and the host's actual relationship request. */
  const state = () => host.evaluate('window.compassHints.state()');
  try {
    await host.command('Emulation.setDeviceMetricsOverride', {width:1200,height:900,deviceScaleFactor:1,mobile:false});
    const points = await host.evaluate(`(async()=>{${canvasSceneFixture}
      Object.assign(settings,{showFolderNodes:true,showTagNodes:true,hoverHighlightRequiresAlt:true});
      const children = [
        {name:'Web',path:'https://example.org/',url:'https://example.org/'},
        {name:'Missing',path:'Missing.md'},
        {name:'Topic',path:'tag:#topic',isTag:true},
        {name:'Research',path:'folder:/Research',isFolder:true},
      ].map(facts=>({...pages.get('B.md'),file:null,...facts}));
      for (const page of children) pages.set(page.path,page);
      const childRelation=rows(pages.get('A.md'),'child')[0];
      index.neighbours=(page,role)=>page.path==='A.md' && role==='child'
        ? children.map(child=>({...childRelation,page:child})) : rows(page,role);
      index.getNeighborhood=path=>({center:pages.get(path),parents:[],children:index.neighbours(pages.get(path),'child'),leftFriends:[],rightFriends:[],siblings:[]});
      index.gateNeighbourPaths=()=>new Set();
      const roles=[];
      plugin.openRelationModal=request=>roles.push(request.semanticRole);
      const ui=await mount(M.builtInPlexViews.resolve('classic'));
      /** Find each card and gate by physical geometry, without calling component callbacks. */
      const point=(path,side)=>{
        const node=ui.container.querySelector('.kplex-thought[data-kplex-path="'+path+'"]');
        const target=side?node?.querySelector('[data-kplex-gate="'+side+'"]'):node;
        check(target,'Missing target '+path+' '+side);
        const box=target.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2;
        check(target.contains(document.elementFromPoint(x,y)),'Obstructed target '+path+' '+side);
        return {x,y};
      };
      window.compassHints={
        /** Switch the same tool input the application supplies to PlexGraph. */
        areas(enabled){ui.props.areaSettingsMode=enabled;ui.render();},
        /** Ordinary Open needs an available destination in the side panel. */
        surface(name){ui.props.surface=name;ui.render();},
        /** Capture one settled frame after a real browser gesture or tool change. */
        async state(){
          await wait();
          const hint=ui.container.querySelector('.kplex-canvas-usage-tips');
          return {text:hint.textContent,live:hint.getAttribute('role'),opacity:getComputedStyle(hint).opacity,roles:[...roles],
            dimmed:Boolean(ui.container.querySelector('.kplex-thought.is-dimmed')),
            dragging:Boolean(ui.container.querySelector('.kplex-drag-connector')),
            work:[work.acquisitions,work.body,work.scans]};
        },
        /** Retire the mounted surface and its finite host. */
        close(){ui.close();plugin.actionManager.dispose();style.remove();}
      };
      return {file:point('A.md'),left:point('A.md','left'),right:point('A.md','right'),
        ...Object.fromEntries(children.map(page=>[page.name,point(page.path)]))};
    })()`);
    const baseline = await state();
    assert.equal(baseline.opacity,'0.2');
    const fileHint = 'Hold Control to preview. Double-click to open.';
    const gateHint = 'Drag this gate to another node or empty space.';
    for (const [kind, expected] of [
      ['Web','Double-click to open this link.'],
      ['Missing','Double-click to create the note. Control+click to choose a folder.'],
      ['Topic','Drag a gate to a Markdown note to assign this tag.'],
      ['Research','Drag the Child gate to empty space to create a note or folder.'],
      ['file',fileHint],['left',gateHint],['file',fileHint],
    ]) {
      await mouse('mouseMoved',points[kind]);
      const hovered = await state();
      assert.equal(hovered.text,expected,kind);
      assert.equal(hovered.opacity,'1',kind);
      assert.equal(hovered.live,null);
      assert.equal(hovered.dimmed,false);
    }
    await mouse('mouseMoved',{x:480,y:770});
    const idle = await state();
    assert.equal(idle.text,baseline.text);
    assert.equal(idle.opacity,'0.2');
    await host.evaluate('window.compassHints.surface("sidepanel")');
    await state();
    for (const kind of ['Web','Missing']) {
      await mouse('mouseMoved',points[kind]);
      const fallback = await state();
      assert.doesNotMatch(fallback.text,/Double-click/);
      assert.equal(fallback.opacity,'0.2','A node without an available action leaves static guidance dim.');
    }
    await host.evaluate('window.compassHints.surface("leaf")');
    await host.evaluate('window.compassHints.areas(true)');
    assert.equal((await state()).text,'Drag an edge to resize. Select empty space to finish.');
    await host.evaluate('window.compassHints.areas(false)');
    for (const [side,sequence,peer,modifiers,expectedRole] of [
      ['left','Previous','Friend',1,'previous'],['right','Next','Challenger',2,'right'],
    ]) {
      const start = points[side], end = {x:start.x+(side==='left'?-85:85),y:start.y};
      await mouse('mouseMoved',start);
      assert.equal((await state()).text,gateHint);
      await mouse('mousePressed',start,{button:'left',clickCount:1});
      await mouse('mouseMoved',end,{button:'left',buttons:1,modifiers});
      const drag = await state();
      assert.equal(drag.dragging,true);
      assert.equal(drag.live,'status');
      assert.equal(drag.opacity,'1');
      assert.equal(drag.text,`Hold Alt for ${sequence} or Control for ${peer}.`);
      assert.equal(await host.evaluate(`Boolean(document.elementFromPoint(${end.x},${end.y})?.closest("[data-kplex-path]"))`),false);
      await mouse('mouseReleased',end,{button:'left',clickCount:1,modifiers});
      const released = await state();
      assert.equal(released.roles.at(-1),expectedRole);
      assert.equal(released.dragging,false);
      assert.equal(released.live,null);
      assert.equal(released.opacity,'0.2');
      assert.equal(released.text,baseline.text,'Releasing over empty space restores the idle hint.');
      assert.deepEqual(released.work,baseline.work);
    }
    await host.evaluate('window.compassHints.close()');
  } finally { await host.cleanup(); }
});
