/** Real-browser display leases and extracted production resize/lifecycle policies; native Obsidian acceptance remains separate. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {build} from 'esbuild';
import ts from 'typescript';
import {chromiumHarness} from './support/browserTypeScript.mjs';

/** Locate a production callback or native-view method without restating its behavior in the test. */
function sourceParts() {
  const graph=ts.createSourceFile('graph.tsx',readFileSync('src/ui/PlexGraph.tsx','utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  let controls,resize,prepare,editorResize;
  const visit=node=>{
    if(ts.isJsxElement(node)&&node.openingElement.attributes.properties.some(item=>ts.isJsxAttribute(item)&&item.name.text==='className'&&item.initializer?.getText(graph)==='"kplex-zoom-controls"'))controls=node.getText(graph);
    if(ts.isVariableDeclaration(node)&&node.name.getText(graph)==='updateViewport')resize=node.initializer.getText(graph);
    if(ts.isPropertyAssignment(node)&&node.name.getText(graph)==='prepareDisplayResize')prepare=node.initializer.getText(graph);
    if(ts.isCallExpression(node)&&node.expression.getText(graph)==='useLayoutEffect'&&node.arguments[0]?.getText(graph).includes('restoreCentralEditorCamera.current'))editorResize=node.arguments[0].getText(graph);
    ts.forEachChild(node,visit);
  };
  visit(graph);assert(controls&&resize&&prepare&&editorResize);
  const view=ts.createSourceFile('view.tsx',readFileSync('src/ui/KplexView.tsx','utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
  const declaration=view.statements.find(node=>ts.isClassDeclaration(node)&&node.name.text==='BaseKplexView');
  const methods=['onOpen','onClose','getState','setState','refreshTitle','getDisplayText','initializePresentation','restorePresentation','mountInitializedView','showInitializationFailure','syncIndexActivity','bindIndexFocus'].map(name=>declaration.members.find(node=>ts.isMethodDeclaration(node)&&node.name.getText(view)===name).getText(view)).join('\n');
  return {controls,resize,prepare,editorResize,methods};
}

/** Bundle the actual controller/native controls and lifecycle callbacks with only a narrow host icon/environment boundary. */
async function bundle() {
  const {controls,resize,prepare,editorResize,methods}=sourceParts();
  const result=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
    import React from 'react';export {createElement,useState,useEffect,useSyncExternalStore} from 'react';export {createRoot} from 'react-dom/client';export {flushSync} from 'react-dom';
    import {KplexDisplayModes,registerDisplayModeUnload} from './src/ui/KplexDisplayModes';export {KplexDisplayModes}; export {fullscreenControlInset} from './src/adapters/obsidian/fullscreenChrome'; export {Platform} from 'obsidian';
    import {ObsidianIcon} from './src/ui/ObsidianIcon';
    import {classicViewDefinition} from './src/core/plex/views/classic/definition';
    import {KplexCenterPresentation} from './src/ui/KplexCenterPresentation';export {KplexCenterPresentation,centerViewSettings} from './src/ui/KplexCenterPresentation';
    import {KplexDocumentSession} from './src/ui/KplexDocumentSession';
    export {ActionManager} from './src/application/ActionManager';export {surfaceAction} from './src/ui/surfaceActionImplementation';export {createTranslator} from './src/lang';
    export function DisplayControls({plugin,translate,displayState,fullscreenAvailable,actionSurfaceId}){const viewDefinition=classicViewDefinition,viewFailed=false,scene={nodes:[{id:"center"}]};return ${controls}}
    export function resizePolicy(ports){const compassSync={current:()=>false},requestCameraFrame=()=>{},currentElastic={current:undefined},updateSpatialWindow=()=>{};const{el,displayResizePending,measuredViewport,preserveCameraOnNextLayout,displayResizeLayout,setViewportSize,centralEditorMaximized,suppressAutoFitUntil,settings,fit,colorScope}=ports;const viewport={current:el},centralEditorAvailable=true,restoreCentralEditorCamera={current:false},centralEditorRestoreCamera={current:null},applyCamera=()=>ports.applyCount++,flushCameraTransform=()=>{},activePath='Center.md',sceneScope=activePath,camera={current:{}},automaticFit={current:{path:activePath,camera:camera.current}},sameFitCamera=(a,b)=>a===b,fitCurrentScene={current:fit};return{update:${resize},prepare:${prepare},editor:${editorResize}}}
    const readObsidianPresentationEnvironment=()=>({device:'desktop'});
    class NativeBase {async onOpen(){}async onClose(){}getSurface(){return'leaf'}getState(){return{native:'preserved'}}async setState(){}}
    const ItemView=NativeBase;
    class NativeView extends NativeBase {${methods}}
    export function lifecycleView(properties){const view=Object.assign(new NativeView(),{plugin:{onKplexViewStateRestored(){}},documentSession:new KplexDocumentSession({documentSyncMode:'off',sidecarPosition:'right',sidecarMarkdownMode:'source'},null,()=>{}),initializationGeneration:0,root:null,windowMigrationCleanup:null,ready:false,renderGeneration:0,readyResolvers:[],displayModes:null,releaseDisplayLifecycle:null},properties);if(view.leaf)view.leaf.view=view;return view}
  `},bundle:true,write:false,platform:'browser',format:'iife',globalName:'sourceModules',plugins:[{name:'native-icons',setup(builder){builder.onResolve({filter:/^obsidian$/},()=>({path:'obsidian',namespace:'native'}));builder.onLoad({filter:/.*/,namespace:'native'},()=>({contents:`export const Platform={isWin:false,isDesktop:true};export function getIcon(name){const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('data-icon',name);return icon}`,loader:'js'}));}}]});
  return result.outputFiles[0].text;
}

/** Install only the Obsidian DOM creation primitives used by the real view/controller. */
async function browser() {
  const host=await chromiumHarness(await bundle());
  await host.evaluate(`(()=>{HTMLElement.prototype.createDiv=function(options={}){const element=document.createElement('div');element.className=options.cls??'';for(const[key,value]of Object.entries(options.attr??{}))element.setAttribute(key,value);this.append(element);return element};HTMLElement.prototype.empty=function(){this.replaceChildren()};HTMLElement.prototype.setCssProps=function(values){for(const[key,value]of Object.entries(values))this.style.setProperty(key,value)};HTMLElement.prototype.removeClass=function(value){this.classList.remove(value)};HTMLElement.prototype.addClass=function(value){this.classList.add(value)};HTMLElement.prototype.toggleClass=function(value,enabled){this.classList.toggle(value,enabled)};window.testStyles=document.createElement('style');testStyles.textContent=${JSON.stringify(readFileSync('styles.css','utf8'))};document.head.append(testStyles);})()`);
  return host;
}

test('mobile sidebar fullscreen stays above its native drawer but below native previews and menus',async()=>{
  const host=await browser();
  try {
    assert(await host.evaluate(`(async()=>{
      const {KplexDisplayModes,Platform}=sourceModules;Platform.isMobile=true;Platform.isDesktop=false;document.body.classList.add('is-mobile');
      const style=document.createElement('style');style.textContent='body{margin:0;--layer-sidedock:10;--layer-popover:30;--layer-modal:50;--layer-menu:65}.workspace-drawer{position:fixed;inset:0 0 0 20px;z-index:var(--layer-popover);background:rgb(20,20,20);contain:layout style paint}.workspace-split.mod-root.is-sliding-sidebar{position:fixed;inset:0 auto 0 0;width:20px;z-index:calc(var(--layer-popover) + 1)}.workspace-split.mod-root>.workspace-drawer-backdrop{position:fixed;inset:0 auto 0 0;width:20px;z-index:calc(var(--layer-popover) + 2)}.native-preview{position:fixed;inset:80px 0 0 0;height:40px;z-index:var(--layer-popover)}';document.head.append(style);
      const workspace=document.body.createDiv({cls:'workspace-split mod-root is-sliding-sidebar'}),backdrop=workspace.createDiv({cls:'workspace-drawer-backdrop foreign-backdrop'});
      const drawer=document.body.createDiv({cls:'workspace-drawer mod-secondary foreign-drawer'}),parent=drawer.createDiv(),content=parent.createDiv({cls:'kplex-view-host'});content.innerHTML='<div class="kplex-app"><button id="fullscreen-exit">Return to canvas</button></div>';
      const modes=new KplexDisplayModes(content,true);modes.setHostActive(true,false);const before=getComputedStyle(drawer).zIndex;modes.toggleFullscreen();
      const control=content.querySelector('button'),r=control.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);if(hit!==control)throw Error('The empty native mobile drawer covers the fullscreen canvas: '+hit?.className);
      if(!content.closest('.kplex-fullscreen-overlay').contains(document.elementFromPoint(5,70)))throw Error('The native drawer backdrop covers the fullscreen left edge');
      const preview=document.body.createDiv({cls:'native-preview'});if(document.elementFromPoint(10,90)!==preview)throw Error('Fullscreen hides a native preview');preview.remove();
      modes.exitFullscreen();if(content.parentElement!==parent||getComputedStyle(drawer).zIndex!==before||drawer.className!=='workspace-drawer mod-secondary foreign-drawer'||backdrop.className!=='workspace-drawer-backdrop foreign-backdrop'||getComputedStyle(backdrop).zIndex!=='32'||getComputedStyle(workspace).zIndex!=='31')throw Error('Drawer restoration');
      modes.toggleFullscreen();modes.dispose();const clean=content.parentElement===parent&&drawer.className==='workspace-drawer mod-secondary foreign-drawer'&&backdrop.className==='workspace-drawer-backdrop foreign-backdrop'&&!document.querySelector('.kplex-fullscreen-overlay');drawer.remove();workspace.remove();style.remove();return clean;
    })()`));
  } finally {await host.cleanup();}
});

test('active mobile tabs reserve native navigation space and immersive modes hide it with exact restoration',async()=>{
  const host=await browser();
  try {
    assert(await host.evaluate(`(async()=>{
      const {KplexDisplayModes,Platform}=sourceModules;Platform.isMobile=true;Platform.isDesktop=false;
      document.body.classList.add('is-mobile');document.body.style.margin='0';
      const native=document.createElement('style');native.textContent='.app-container{height:640px;display:flex;flex-direction:column}.horizontal-main-container{flex:1;min-height:0;position:relative}.mobile-navbar{position:fixed;bottom:0;height:64px;flex-shrink:0;width:100%;display:flex}.kplex-view-host{height:100%}';document.head.append(native);
      const app=document.body.createDiv({cls:'app-container'}),main=app.createDiv({cls:'horizontal-main-container'}),content=main.createDiv({cls:'kplex-view-host'});
      let navbar=app.createDiv({cls:'mobile-navbar native-existing'});navbar.style.setProperty('--foreign-value','keep');
      const modes=new KplexDisplayModes(content,true),check=(ok,message)=>{if(!ok)throw Error(message)},wait=()=>new Promise(resolve=>setTimeout(resolve,0));
      check(main.getBoundingClientRect().bottom>navbar.getBoundingClientRect().top,'The native floating baseline must overlap');
      modes.setHostActive(true);
      check(getComputedStyle(navbar).position==='relative'&&main.getBoundingClientRect().bottom<=navbar.getBoundingClientRect().top,'Normal canvas must end above the native bar');
      const height=main.getBoundingClientRect().height;
      for(const [zen,full]of [[true,false],[true,true],[false,true],[false,false]]){
        modes.setZen(zen);if(modes.getSnapshot().fullscreen!==full)modes.toggleFullscreen();
        check((getComputedStyle(navbar).display==='none')===(zen||full),'Each immersive combination must hide navigation');
        check(!document.querySelector('[data-covers-native-chrome]'),'Legacy mobile does not need a native cover');
        if(full)check(content.getBoundingClientRect().top===0,'A viewport without a system inset must keep the fullscreen content flush');
        if(!zen&&!full)check(main.getBoundingClientRect().height===height,'Normal mode must restore exact reserved space');
      }
      modes.setZen(true);modes.setHostActive(false);
      check(getComputedStyle(navbar).display==='flex'&&getComputedStyle(navbar).position==='fixed','Switching to another tab restores native behavior even if the old tab keeps Zen');
      modes.setHostActive(true);check(getComputedStyle(navbar).display==='none','Returning to the Zen tab hides navigation');modes.setZen(false);
      const old=navbar;navbar=document.createElement('div');navbar.className='mobile-navbar native-replacement';old.replaceWith(navbar);await wait();
      check(!old.classList.contains('kplex-mobile-navbar-docked')&&navbar.classList.contains('kplex-mobile-navbar-docked'),'Native navbar replacement transfers exact ownership');
      const secondContent=main.createDiv({cls:'kplex-view-host'}),second=new KplexDisplayModes(secondContent,true);second.setHostActive(true);modes.setHostActive(false);
      check(navbar.classList.contains('kplex-mobile-navbar-docked'),'Late deactivation cannot release the other navbar lease');
      navbar.classList.add('excalidraw-mobile-navbar-docked');second.dispose();second.dispose();modes.dispose();
      check(navbar.className==='mobile-navbar native-replacement excalidraw-mobile-navbar-docked','Disposal preserves foreign classes and removes only owned state');
      check(old.style.getPropertyValue('--foreign-value')==='keep','Foreign inline values remain untouched');
      const side=new KplexDisplayModes(secondContent,true);side.setHostActive(true,false);
      check(!navbar.classList.contains('kplex-mobile-navbar-docked'),'Normal sidebar must not acquire main-tab docking');
      side.setZen(true);check(getComputedStyle(navbar).display==='none','Active sidebar Zen hides mobile navigation');
      side.setHostActive(false,false);check(getComputedStyle(navbar).display==='flex','Inactive sidebar Zen restores native chrome');
      side.toggleFullscreen();check(getComputedStyle(navbar).display==='none','Viewport overlay owns navigation even before its native activation event');side.dispose();
      app.remove();native.remove();document.body.classList.remove('is-mobile');return true;
    })()`));
  } finally {await host.cleanup();}
});

test('native mobile fullscreen marks its viewport on insertion and releases only its own cover',async()=>{
  const host=await browser();
  try {
    await host.evaluate(`(()=>{
      const {KplexDisplayModes,Platform}=sourceModules;
      Platform.isMobile=true;
      Platform.isDesktop=false;
      const {body}=document;
      body.classList.add('is-mobile','has-native-chrome');
      body.style.setProperty('--safe-area-inset-top','28px');
      const foreign=body.createDiv({attr:{'data-covers-native-chrome':'true'}});
      const main=body.createDiv({cls:'workspace-leaf-content'});
      const sidebar=body.createDiv({cls:'workspace-drawer'}).createDiv();
      const mainContent=main.createDiv({cls:'kplex-view-host'});
      const sidebarContent=sidebar.createDiv();
      const mainModes=new KplexDisplayModes(mainContent,true);
      const sidebarModes=new KplexDisplayModes(sidebarContent,true);
      const selector=':scope > [data-covers-native-chrome]';
      const createDiv=body.createDiv;
      let insertions=0;

      /** Check the host sees the marker as soon as the real controller creates its body child. */
      body.createDiv=function(options){
        const element=createDiv.call(this,options);
        if(options.cls==='kplex-fullscreen-overlay'){
          if(element.getAttribute('data-covers-native-chrome')!=='true')throw Error('Missing native cover at insertion');
          insertions++;
        }
        return element;
      };

      mainModes.toggleFullscreen();
      const mainCover=mainContent.parentElement;
      const bounds=mainCover.getBoundingClientRect();
      if(mainCover.parentElement!==body||bounds.left!==0||bounds.top!==0||bounds.width!==innerWidth||bounds.height!==innerHeight){
        throw Error('Native cover must span the owning viewport');
      }
      const contentBounds=mainContent.getBoundingClientRect();
      if(contentBounds.top!==28||contentBounds.bottom!==bounds.bottom){
        throw Error('Fullscreen content must fit between the system status bar and the bottom of the viewport');
      }

      sidebarModes.setHostActive(true,false);
      sidebarModes.toggleFullscreen();
      const sidebarCover=sidebarContent.parentElement;
      if(mainCover.isConnected||mainContent.parentElement!==main||sidebarCover.parentElement!==body||body.querySelectorAll(selector).length!==2){
        throw Error('Sidebar fullscreen did not replace the previous K-Plex cover');
      }
      sidebarModes.setZen(true);
      sidebarModes.exitFullscreen();
      if(sidebarCover.isConnected||sidebarContent.parentElement!==sidebar||!sidebarModes.getSnapshot().zen||body.querySelector(selector)!==foreign){
        throw Error('Returning to Zen must release the fullscreen cover and preserve the foreign cover');
      }

      sidebarModes.toggleFullscreen();
      window.dispatchEvent(new Event('pagehide'));
      sidebarModes.toggleFullscreen();
      sidebarModes.dispose();
      mainModes.dispose();
      if(insertions!==4||body.querySelectorAll(selector).length!==1||body.querySelector(selector)!==foreign){
        throw Error('Fullscreen cleanup leaked a native cover');
      }
    })()`);
  } finally {await host.cleanup();}
});

test('fullscreen in a native sidebar WebView suppresses only that drawer’s controls',async()=>{
  const host=await browser();
  try {
    await host.evaluate(`(()=>{
      const {KplexDisplayModes,Platform}=sourceModules;
      Platform.isMobile=true;
      Platform.isDesktop=false;
      document.body.classList.add('is-mobile','has-native-chrome');
      document.documentElement.style.setProperty('--safe-area-inset-top','24px');

      class NativeChrome {
        posts=0;
        sync='up to date';
        getAndroidSidebarBar(side){
          return {side,width:390,title:side==='left'?'Vault':null,views:'Scratchpad',more:'More',end:this.sync};
        }
        getOwnBarSidebarRect(){return new DOMRect(0,0,390,800);}
        requestPost(){this.posts++;}
      }

      const nativeChrome=new NativeChrome();
      const createDrawer=(classes,inset)=>{
        const frame=document.createElement('iframe');
        document.body.append(frame);
        const doc=frame.contentDocument;
        Object.setPrototypeOf(doc.body,HTMLElement.prototype);
        doc.head.append(testStyles.cloneNode(true));
        doc.body.classList.add('is-mobile','is-sidebar-web-view','has-native-chrome');
        doc.documentElement.style.setProperty('--safe-area-inset-top',inset);
        const containerEl=doc.body.createDiv({cls:'workspace-drawer '+classes});
        return {frame,doc,containerEl,content:containerEl.createDiv({cls:'kplex-view-host'})};
      };
      const left=createDrawer('mod-primary mod-right','0px');
      const right=createDrawer('mod-secondary mod-left','36px');
      const app={nativeChrome};
      const leftModes=new KplexDisplayModes(left.content,true,app);
      const rightModes=new KplexDisplayModes(right.content,true,app);
      const check=(ok,message)=>{if(!ok)throw Error(message);};

      rightModes.setZen(true);
      check(nativeChrome.posts===0,'Zen-only must leave sidebar buttons available');
      rightModes.toggleFullscreen();
      const cover=right.content.parentElement;
      check(cover.parentElement===right.doc.body&&!cover.hasAttribute('data-covers-native-chrome'),
        'The graph must stay in the sidebar document without a main-window cover');
      check(cover.getBoundingClientRect().top===0&&right.content.getBoundingClientRect().top===36&&
        right.content.getBoundingClientRect().bottom===right.frame.contentWindow.innerHeight,
        'The sidebar content must use its own top inset and fit in its WebView');
      right.doc.documentElement.style.setProperty('--safe-area-inset-top','18px');
      check(right.content.getBoundingClientRect().top===18,'Fullscreen must respond to a changed system inset');
      const hidden=nativeChrome.getAndroidSidebarBar('right');
      check(hidden.side==='right'&&hidden.width===390&&[hidden.title,hidden.views,hidden.more,hidden.end].every(value=>value===null),
        'Android must keep the sidebar geometry and remove every native button');
      check(nativeChrome.getOwnBarSidebarRect('right')===null&&nativeChrome.getOwnBarSidebarRect('left').width===390,
        'iOS must suppress only the fullscreen sidebar bar');
      check(nativeChrome.getAndroidSidebarBar('left').title==='Vault','The opposite drawer must keep its controls');

      leftModes.toggleFullscreen();
      check(left.content.getBoundingClientRect().top===0,'A zero system inset must leave no extra gap');
      nativeChrome.sync='syncing';
      right.frame.contentWindow.dispatchEvent(new Event('pagehide'));
      check(right.content.parentElement===right.containerEl&&rightModes.getSnapshot().zen&&nativeChrome.getAndroidSidebarBar('right').end==='syncing',
        'Pagehide must restore the live button state while keeping Zen independent');
      check(nativeChrome.getAndroidSidebarBar('left').title===null&&nativeChrome.getOwnBarSidebarRect('left')===null,
        'Releasing one drawer must retain the other drawer’s fullscreen lease');
      leftModes.dispose();
      rightModes.dispose();
      check(nativeChrome.posts===4&&!Object.hasOwn(nativeChrome,'getAndroidSidebarBar')&&!Object.hasOwn(nativeChrome,'getOwnBarSidebarRect'),
        'Both acquisitions and releases must refresh chrome and restore the original host methods');
      check(nativeChrome.getAndroidSidebarBar('left').title==='Vault','The left drawer must recover its vault switcher');
    })()`);
  } finally {await host.cleanup();}
});

test('focus keeps a history button under the pointer through the first click',async()=>{
  const host=await browser();
  try {
    const point=await host.evaluate(`(()=>{
      const {KplexDisplayModes}=sourceModules;
      const style=document.head.appendChild(document.createElement('style'));
      style.textContent='.workspace-leaf-content > .view-content{box-sizing:border-box;padding-bottom:32px}.status-bar{display:flex}';
      const app=document.body.createDiv({cls:'app-container'}), status=app.createDiv({cls:'status-bar'});
      const pane=app.createDiv({cls:'workspace-leaf-content'});pane.style.cssText='width:640px;height:420px';
      const graph=pane.createDiv({cls:'view-content kplex-view-host'});
      graph.innerHTML='<div class="kplex-app"><div class="kplex-main-column"><div class="kplex-top-stack"></div><section></section><footer class="kplex-history-bar"><div class="kplex-history-list"><button>Previous note</button></div></footer></div></div>';
      const modes=new KplexDisplayModes(graph,true), button=graph.querySelector('button');
      let clicks=0;
      graph.addEventListener('pointerdown',()=>modes.setHostActive(true),{capture:true});
      button.addEventListener('click',event=>{if(event.isTrusted)clicks++});
      window.historyFocusSample=()=>({top:button.getBoundingClientRect().top,status:getComputedStyle(status).display,clicks});
      const rect=button.getBoundingClientRect();return {x:Math.round(rect.left+rect.width/2),y:Math.round(rect.top+rect.height/2)};
    })()`);
    const before=await host.evaluate('historyFocusSample()');
    await host.command('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',buttons:1,clickCount:1});
    const pressing=await host.evaluate('historyFocusSample()');
    await host.command('Input.dispatchMouseEvent',{type:'mouseReleased',...point,button:'left',buttons:0,clickCount:1});
    const after=await host.evaluate('historyFocusSample()');
    assert.equal(before.status,'flex');
    assert.equal(pressing.status,'none');
    assert.equal(pressing.top,before.top,'The native gutter must stay fixed during pointer-down');
    assert.equal(after.clicks,1,'The first click must reach the history button');
  } finally {await host.cleanup();}
});

test('all four display combinations retain one React root, native insertion, live controls and independent view state',async()=>{
  const host=await browser();
  try {
    const result=await host.evaluate(`(async()=>{
      const{createElement:h,useState,useEffect,useSyncExternalStore,createRoot,flushSync,KplexDisplayModes,DisplayControls,ActionManager,surfaceAction,createTranslator}=sourceModules;
      document.body.style.margin='0';
      document.body.style.setProperty('--safe-area-inset-top','50px');
      const nativeStyles=document.head.appendChild(document.createElement('style'));
      nativeStyles.textContent='.workspace-leaf-content .view-content{padding:12px 12px 32px;padding-bottom:max(0px,32px);overflow:auto}.status-bar{display:flex}';
      const leaf=document.body.createDiv({cls:'workspace-leaf mod-active'});
      const parent=leaf.createDiv({cls:'workspace-leaf-content'});parent.style.cssText='width:640px;height:420px;contain:strict;overflow:hidden';
      const before=parent.createDiv(),content=parent.createDiv({cls:'view-content kplex-view-host'}),after=parent.createDiv();
      const appContainer=document.body.createDiv({cls:'app-container'}),status=appContainer.createDiv({cls:'status-bar'});
      const otherView=parent.createDiv({cls:'view-content'}),localStatus=otherView.createDiv({cls:'status-bar'});
      const modes=new KplexDisplayModes(content,true),otherContent=document.body.createDiv(),other=new KplexDisplayModes(otherContent,true),translate=createTranslator('en');let mounts=0,unmounts=0,fit=0,prepared=0;
      modes.setHostActive(true);
      modes.onBeforeResize(()=>prepared++);
      const manager=new ActionManager({readCommandContext:()=>({sharedCenter:null})});manager.registerSurface({id:'display',generation:1,readSnapshot:()=>({mounted:true,visible:true,windowId:'main',center:null,selected:null,focusRegion:'graph',interactionRevision:0,historyBack:false,historyForward:false,editorAvailable:false}),implementations:{'view.fullscreen.toggle':surfaceAction(()=>modes.toggleFullscreen()),'view.zen.toggle':surfaceAction(()=>modes.toggleZen()),'view.fit':surfaceAction(()=>fit++),'view.zoom-in':surfaceAction(()=>{}),'view.zoom-out':surfaceAction(()=>{})}});
      function App(){const state=useSyncExternalStore(modes.subscribe,modes.getSnapshot),[selection,setSelection]=useState('selected');useEffect(()=>{mounts++;return()=>unmounts++},[]);return h('div',{className:'kplex-app'+(state.zen?' is-zen':''),tabIndex:0},h('div',{className:'kplex-main-column'},h('div',{className:'kplex-top-stack'},'Toolbar and pins'),h('main',{},h('button',{id:'selection',onClick:()=>setSelection('retained')},selection),h(DisplayControls,{plugin:{actionManager:manager},translate,displayState:state,fullscreenAvailable:true,actionSurfaceId:'display'})),h('footer',{className:'kplex-history-bar'},'History')))}
      const root=createRoot(content);flushSync(()=>root.render(h(App)));const graph=content.firstChild;graph.querySelector('#selection').click();await new Promise(r=>setTimeout(r,0));graph.querySelector('#selection').focus();const selected=graph.querySelector('#selection');
      const click=async mode=>{content.querySelector('[data-kplex-display-control="'+mode+'"]').click();await new Promise(r=>setTimeout(r,0))};
      const nativeChrome=getComputedStyle(content).padding==='12px 12px 32px'&&getComputedStyle(status).display==='none'
        &&getComputedStyle(localStatus).display==='flex'&&getComputedStyle(otherView).padding==='12px 12px 32px';
      await click('fullscreen');const overlay=document.querySelector('.kplex-fullscreen-overlay'),bounds=overlay.getBoundingClientRect();const covers=bounds.width===innerWidth&&bounds.height===innerHeight&&content.parentElement===overlay&&Number(getComputedStyle(overlay).zIndex)<30&&getComputedStyle(status).display==='none';
      await click('zen');const both=modes.getSnapshot().fullscreen&&modes.getSnapshot().zen&&getComputedStyle(graph.querySelector('.kplex-top-stack')).display==='none'&&getComputedStyle(graph.querySelector('.kplex-history-bar')).display==='none'&&graph.querySelector('[data-kplex-display-control=zen]').getAttribute('aria-pressed')==='true';
      const fullscreenChrome=getComputedStyle(content).padding==='0px'&&content.getBoundingClientRect().top===0&&getComputedStyle(status).display==='none';
      const icons=graph.querySelector('[data-kplex-display-control=fullscreen] [data-icon]').getAttribute('data-icon')==='minimize'&&graph.querySelector('[data-kplex-display-control=zen] [data-icon]').getAttribute('data-icon')==='shrink';
      await click('fullscreen');const zenOnly=!modes.getSnapshot().fullscreen&&modes.getSnapshot().zen&&content.parentElement===parent&&parent.children[0]===before&&parent.children[1]===content&&parent.children[2]===after;
      const zenChrome=getComputedStyle(content).padding==='0px'&&getComputedStyle(status).display==='none'&&getComputedStyle(otherView).padding==='12px 12px 32px';
      modes.setHostActive(false);const inactiveChrome=getComputedStyle(status).display==='flex'&&getComputedStyle(content).padding==='0px';
      modes.setHostActive(true);
      await click('zen');const normal=getComputedStyle(graph.querySelector('.kplex-top-stack')).display!=='none'&&getComputedStyle(graph.querySelector('.kplex-history-bar')).display!=='none'
        &&getComputedStyle(content).padding==='12px 12px 32px'&&getComputedStyle(status).display==='none';
      modes.setHostActive(false);const afterSwitch=getComputedStyle(content).padding==='12px 12px 32px'&&getComputedStyle(status).display==='flex';
      modes.setHostActive(true);
      const retained=content.firstChild===graph&&graph.querySelector('#selection')===selected&&selected.textContent==='retained'&&mounts===1&&unmounts===0&&other.getSnapshot().zen===false&&prepared===4;
      await manager.dispatch({id:'view.fit',source:'toolbar',surfaceId:'display'});const deliberateFit=fit===1;
      modes.dispose();const restored=getComputedStyle(status).display==='flex';other.dispose();flushSync(()=>root.unmount());manager.dispose();leaf.remove();appContainer.remove();nativeStyles.remove();otherContent.remove();
      return{nativeChrome,covers,both,fullscreenChrome,icons,zenOnly,zenChrome,inactiveChrome,normal,afterSwitch,retained,deliberateFit,restored,cleanup:!document.querySelector('.kplex-fullscreen-overlay,.kplex-fullscreen-anchor,.kplex-status-bar-hidden,.kplex-zen-host')&&unmounts===1};
    })()`);
    assert.deepEqual(result,Object.fromEntries(Object.keys(result).map(key=>[key,true])));
  } finally {await host.cleanup();}
});

test('fullscreen leases transfer per document, remain isolated across documents, and retire on pagehide or disposal',async()=>{
  const host=await browser();
  try {
    const result=await host.evaluate(`(()=>{
      const{KplexDisplayModes}=sourceModules;const parent=document.body.createDiv(),a=parent.createDiv(),b=parent.createDiv(),first=new KplexDisplayModes(a,true),second=new KplexDisplayModes(b,true);first.toggleZen();first.toggleFullscreen();second.toggleFullscreen();
      const transfer=!first.getSnapshot().fullscreen&&first.getSnapshot().zen&&second.getSnapshot().fullscreen&&a.parentElement===parent&&document.querySelectorAll('.kplex-fullscreen-overlay').length===1;
      const frame=document.createElement('iframe');document.body.append(frame);const doc=frame.contentDocument;Object.setPrototypeOf(doc.body,HTMLElement.prototype);const pop=doc.body.createDiv(),third=new KplexDisplayModes(pop,true);third.toggleFullscreen();third.toggleZen();const isolated=second.getSnapshot().fullscreen&&third.getSnapshot().fullscreen&&doc.body.classList.contains('kplex-status-bar-hidden')&&document.body.classList.contains('kplex-status-bar-hidden');
      window.dispatchEvent(new Event('pagehide'));const hidden=!second.getSnapshot().fullscreen&&third.getSnapshot().fullscreen&&b.parentElement===parent&&!document.body.classList.contains('kplex-status-bar-hidden')&&doc.body.classList.contains('kplex-status-bar-hidden');
      third.dispose();third.dispose();const restoredPopout=!doc.body.classList.contains('kplex-status-bar-hidden')&&!pop.classList.contains('kplex-zen-host');first.dispose();second.dispose();const mobile=new KplexDisplayModes(a,false);mobile.toggleFullscreen();mobile.toggleZen();const constrained=!mobile.getSnapshot().fullscreen&&mobile.getSnapshot().zen;mobile.dispose();parent.remove();frame.remove();return{transfer,isolated,hidden,restoredPopout,constrained,cleanup:!document.querySelector('.kplex-fullscreen-overlay,.kplex-fullscreen-anchor')};
    })()`);
    assert.deepEqual(result,{transfer:true,isolated:true,hidden:true,restoredPopout:true,constrained:true,cleanup:true});
  } finally {await host.cleanup();}
});

test('production resize policy preserves exact camera for display transitions while ordinary pane resize and explicit fit remain available',async()=>{
  const host=await browser();
  try {
    const result=await host.evaluate(`(()=>{
      let fits=0,measures=0,colorInvalidations=0;const camera={x:217,y:-43,scale:1.7},ports={colorScope:{current:{invalidate:()=>colorInvalidations++}},el:{clientWidth:900,clientHeight:700},displayResizePending:{current:false},measuredViewport:{current:{width:600,height:400}},preserveCameraOnNextLayout:{current:false},displayResizeLayout:{current:false},setViewportSize:()=>measures++,centralEditorMaximized:false,suppressAutoFitUntil:{current:0},settings:{allowAutozoom:true},fit:()=>{fits++;camera.x=0;camera.scale=1}};
      const policy=sourceModules.resizePolicy(ports);policy.prepare();policy.update();policy.update();const transition=JSON.stringify(camera)==='{"x":217,"y":-43,"scale":1.7}'&&fits===0&&measures===1&&ports.preserveCameraOnNextLayout.current&&ports.displayResizeLayout.current;
      ports.el.clientHeight=740;policy.update();const ordinary=fits===1&&measures===2&&colorInvalidations===2;ports.fit();const explicit=fits===2;const editorPorts={...ports,centralEditorMaximized:true,applyCount:0};const editor=sourceModules.resizePolicy(editorPorts);editor.prepare();editor.editor();const editorPreserved=editorPorts.applyCount===0;return{transition,ordinary,explicit,editorPreserved};
    })()`);
    assert.deepEqual(result,{transition:true,ordinary:true,explicit:true,editorPreserved:true});
  } finally {await host.cleanup();}
});

test('production native lifecycle restores before cross-document adoption and releases listeners on close or plugin unload',async()=>{
  const host=await browser();
  try {
    const result=await host.evaluate(`(async()=>{
      const{lifecycleView}=sourceModules,events=new Set(),cleanup=[];const workspace={getActiveViewOfType:()=>null,on(name,callback){const ref={name,callback};events.add(ref);return ref},offref(ref){events.delete(ref)}};
      const container=document.body.createDiv(),content=container.createDiv(),plugin={whenInitialized:async()=>true,translator:key=>key,register:fn=>cleanup.push(fn),refreshIndexActivity:()=>{},onKplexViewOpened:async()=>{},onKplexViewClosed:()=>{},restorePlexFoldBeforeReveal:()=>{}},leaf={view:{containerEl:container}};let migrate,unmountDoc,renders=0;
      container.onWindowMigrated=fn=>{migrate=fn;return()=>{migrate=null}};
      const view=lifecycleView({contentEl:content,containerEl:container,app:{workspace,vault:{on:workspace.on.bind(workspace),offref:workspace.offref.bind(workspace)}},leaf,plugin,renderReact(){renders++;this.root={unmount:()=>{unmountDoc=content.ownerDocument}}}});await view.onOpen();view.displayModes.toggleZen();view.displayModes.toggleFullscreen();const outside=document.createElement('input');document.body.append(outside);outside.focus();[...events].find(ref=>ref.name==='active-leaf-change').callback({view:{containerEl:outside}});const changed=!view.displayModes.getSnapshot().fullscreen&&view.displayModes.getSnapshot().zen&&document.activeElement===outside;view.displayModes.toggleFullscreen();outside.remove();
      const frame=document.createElement('iframe');document.body.append(frame);Object.setPrototypeOf(frame.contentDocument.body,HTMLElement.prototype);frame.contentDocument.body.append(container);migrate();const migrated=unmountDoc===document&&content.ownerDocument===frame.contentDocument&&!view.displayModes.getSnapshot().fullscreen&&view.displayModes.getSnapshot().zen&&renders===2&&!document.querySelector('.kplex-fullscreen-overlay');
      view.displayModes.toggleFullscreen();cleanup[0]();const unload=events.size===0&&view.releaseIndexFocus===null&&!frame.contentDocument.querySelector('.kplex-fullscreen-overlay');await view.onClose();const closed=migrate===null&&view.displayModes===null;container.remove();frame.remove();return{migrated,unload,closed,changed};
    })()`);
    assert.deepEqual(result,{migrated:true,unload:true,closed:true,changed:true});
  } finally {await host.cleanup();}
});


test('Windows fullscreen uses measured physical-right toolbar exclusion and releases every entry resource',async()=>{
  const host=await browser();
  try {
    const result=await host.evaluate(`(async()=>{
      const{KplexDisplayModes,Platform,fullscreenControlInset}=sourceModules;document.body.style.margin='0';Platform.isWin=true;
      let liveResize=0,liveMutation=0,liveResizeListeners=0,queued=0;const originalResize=window.ResizeObserver,originalMutation=window.MutationObserver,add=window.addEventListener,remove=window.removeEventListener,raf=window.requestAnimationFrame,caf=window.cancelAnimationFrame;
      const handles=new Set(),stale=[];
      window.ResizeObserver=class extends originalResize{constructor(fn){super(fn);liveResize++;this.live=true}disconnect(){if(this.live){this.live=false;liveResize--}super.disconnect()}};
      window.MutationObserver=class extends originalMutation{constructor(fn){super(fn);liveMutation++;this.live=true}disconnect(){if(this.live){this.live=false;liveMutation--}super.disconnect()}};
      window.addEventListener=function(name,...args){if(name==='resize')liveResizeListeners++;return add.call(this,name,...args)};window.removeEventListener=function(name,...args){if(name==='resize')liveResizeListeners--;return remove.call(this,name,...args)};
      window.requestAnimationFrame=function(fn){let handle;const callback=time=>{if(handles.delete(handle))queued--;fn(time)};stale.push(callback);handle=raf.call(this,callback);handles.add(handle);queued++;return handle};window.cancelAnimationFrame=function(handle){if(handles.delete(handle))queued--;return caf.call(this,handle)};
      const controlParent=document.body.createDiv();const controls=controlParent.createDiv({cls:'titlebar-button-container mod-right'});controls.style.cssText='position:fixed;right:0;top:0;width:150px;height:30px;z-index:100;background:gray';
      const parent=document.body.createDiv(),content=parent.createDiv({cls:'kplex-view-host'});content.innerHTML='<div class="kplex-app"><div class="kplex-main-column"><div class="kplex-top-stack"><div class="kplex-topbar"><div class="kplex-search-shell">Search</div><div class="kplex-top-actions"><button>Action</button><button>Action</button></div></div></div><main class="kplex-plex"></main><footer class="kplex-history-bar"></footer></div></div>';
      const modes=new KplexDisplayModes(content,true);let prepares=0;modes.onBeforeResize(()=>prepares++);modes.toggleFullscreen();
      const overlay=content.parentElement,toolbar=content.querySelector('.kplex-topbar'),search=content.querySelector('.kplex-search-shell'),actions=content.querySelector('.kplex-top-actions');
      const frame=()=>new Promise(resolve=>raf.call(window,resolve));await frame();
      const inset=Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'));
      const geometry=inset===150&&actions.getBoundingClientRect().right<=controls.getBoundingClientRect().left-9&&search.getBoundingClientRect().left===10&&overlay.getBoundingClientRect().width===innerWidth&&content.querySelector('.kplex-plex').getBoundingClientRect().width===innerWidth;
      controls.style.width='210px';window.dispatchEvent(new Event('resize'));await frame();await frame();const changed=Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===210&&prepares>=2;
      controls.style.visibility='hidden';window.dispatchEvent(new Event('resize'));await frame();await frame();const cssHidden=controls.getBoundingClientRect().width===210&&Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===0;controls.style.visibility='';controlParent.style.visibility='hidden';window.dispatchEvent(new Event('resize'));await frame();await frame();const hiddenVisibilityAncestor=controls.getBoundingClientRect().width===210&&Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===0;controls.style.visibility='visible';window.dispatchEvent(new Event('resize'));await frame();await frame();const visibleChildOverride=Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===210;controls.style.visibility='';controlParent.style.visibility='';controlParent.style.opacity='0';window.dispatchEvent(new Event('resize'));await frame();await frame();const hiddenAncestor=controls.getBoundingClientRect().width===210&&Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===0;controlParent.style.opacity='';controls.style.display='none';window.dispatchEvent(new Event('resize'));await frame();await frame();const hidden=Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===0;
      controls.style.display='';controls.style.top='-40px';window.dispatchEvent(new Event('resize'));await frame();await frame();const outside=Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===0;controls.style.top='0';
      modes.exitFullscreen();const released=liveResize===0&&liveMutation===0&&liveResizeListeners===0&&queued===0&&!overlay.classList.contains('kplex-windows-fullscreen')&&!overlay.style.getPropertyValue('--kplex-window-controls-inset');
      for(let i=0;i<25;i++){modes.toggleFullscreen();window.dispatchEvent(new Event('resize'));modes.exitFullscreen()}for(const callback of stale)callback(performance.now());const repeated=liveResize===0&&liveMutation===0&&liveResizeListeners===0&&queued===0&&!document.querySelector('.kplex-fullscreen-overlay');
      modes.toggleFullscreen();const replacement=parent.createDiv(),other=new KplexDisplayModes(replacement,true);other.toggleFullscreen();const transferred=!modes.getSnapshot().fullscreen&&liveResize===1&&liveMutation===1&&liveResizeListeners===1;window.dispatchEvent(new Event('pagehide'));const pagehide=!other.getSnapshot().fullscreen&&liveResize===0&&liveMutation===0&&liveResizeListeners===0&&queued===0;other.dispose();replacement.remove();
      Platform.isWin=false;modes.toggleFullscreen();const mac=!content.parentElement.classList.contains('kplex-windows-fullscreen')&&!content.parentElement.style.getPropertyValue('--kplex-window-controls-inset')&&liveResize===0&&liveResizeListeners===0;modes.exitFullscreen();Platform.isWin=true;Platform.isDesktop=false;modes.toggleFullscreen();const mobile=!content.parentElement.classList.contains('kplex-windows-fullscreen')&&liveResize===0;modes.dispose();
      const rect=(left,top,width,height)=>({left,top,right:left+width,bottom:top+height,width,height}),o=rect(0,0,500,400),t=rect(0,0,500,46);
      const invalid=fullscreenControlInset(o,t,rect(350,0,150,0))===0&&fullscreenControlInset(o,t,rect(350,80,150,30))===0&&fullscreenControlInset(o,t,{...rect(350,0,150,30),left:NaN})===0&&fullscreenControlInset(o,t,rect(-10,0,520,30))===500;
      window.ResizeObserver=originalResize;window.MutationObserver=originalMutation;window.addEventListener=add;window.removeEventListener=remove;window.requestAnimationFrame=raf;window.cancelAnimationFrame=caf;
      Platform.isDesktop=true;const frameElement=document.createElement('iframe');frameElement.style.cssText='width:390px;height:500px;border:0';document.body.append(frameElement);const popDocument=frameElement.contentDocument;Object.setPrototypeOf(popDocument.body,HTMLElement.prototype);popDocument.body.style.margin='0';popDocument.head.append(testStyles.cloneNode(true));const popControls=popDocument.body.createDiv({cls:'titlebar-button-container mod-right'});popControls.style.cssText='position:fixed;right:0;top:0;width:150px;height:30px';const popParent=popDocument.body.createDiv(),popContent=popParent.createDiv({cls:'kplex-view-host'});popContent.innerHTML=content.innerHTML;const expectedSearchLeft=popContent.querySelector('.kplex-search-shell').getBoundingClientRect().left;const popModes=new KplexDisplayModes(popContent,true);popModes.toggleFullscreen();const popOverlay=popContent.parentElement;await new Promise(resolve=>frameElement.contentWindow.requestAnimationFrame(resolve));const narrowOwner=popOverlay.ownerDocument===popDocument&&popOverlay.getBoundingClientRect().width===390&&popContent.querySelector('.kplex-plex').getBoundingClientRect().width===390&&Number.parseFloat(popDocument.defaultView.getComputedStyle(popOverlay).getPropertyValue('--kplex-window-controls-inset'))===150&&popContent.querySelector('.kplex-top-actions').getBoundingClientRect().right<=popControls.getBoundingClientRect().left-9&&popContent.querySelector('.kplex-search-shell').getBoundingClientRect().left===expectedSearchLeft&&!document.querySelector('.kplex-fullscreen-overlay');if(!narrowOwner)throw new Error(JSON.stringify({owner:popOverlay.ownerDocument===popDocument,overlay:popOverlay.getBoundingClientRect().width,graph:popContent.querySelector('.kplex-plex').getBoundingClientRect().width,inset:popDocument.defaultView.getComputedStyle(popOverlay).getPropertyValue('--kplex-window-controls-inset'),actions:popContent.querySelector('.kplex-top-actions').getBoundingClientRect().right,controls:popControls.getBoundingClientRect().left,search:popContent.querySelector('.kplex-search-shell').getBoundingClientRect().left,main:!!document.querySelector('.kplex-fullscreen-overlay')}));popModes.dispose();const popClean=!popDocument.querySelector('.kplex-fullscreen-overlay,.kplex-fullscreen-anchor')&&!popOverlay.style.getPropertyValue('--kplex-window-controls-inset');frameElement.remove();parent.remove();controlParent.remove();return{geometry,changed,cssHidden,hiddenVisibilityAncestor,visibleChildOverride,hiddenAncestor,hidden,outside,released,repeated,transferred,pagehide,mac,mobile,invalid,narrowOwner,popClean,clean:!document.querySelector('.kplex-fullscreen-overlay,.kplex-fullscreen-anchor')};
    })()`);
    assert.deepEqual(result,Object.fromEntries(Object.keys(result).map(key=>[key,true])));
  } finally {await host.cleanup();}
});


/** Exercise actual fullscreen leasing and shipped CSS with the reported Zen/maximized editor hierarchy. */
test('Windows fullscreen Zen keeps maximized editor controls outside native buttons without moving the editor', async () => {
  const host = await browser();
  try {
    const result = await host.evaluate(`(async()=>{
      const {KplexDisplayModes,Platform}=sourceModules; Platform.isWin=true; document.body.style.margin='0';
      const controls=document.body.createDiv({cls:'titlebar-button-container mod-right'});
      controls.style.cssText='position:fixed;right:0;top:0;width:150px;height:30px';
      const parent=document.body.createDiv(),content=parent.createDiv({cls:'kplex-view-host'});
      content.innerHTML='<div class="kplex-app"><div class="kplex-main-column"><div class="kplex-top-stack"><div class="kplex-topbar"></div></div><main class="kplex-plex"><div class="kplex-central-editor-overlay is-maximized"><div class="kplex-central-editor-toolbar"><button>Restore</button><button>Close</button></div></div></main></div></div>';
      const app=content.querySelector('.kplex-app'),editor=content.querySelector('.kplex-central-editor-overlay'),toolbar=editor.firstChild;
      // These are the production maximized geometry margins (36px width / 60px height).
      editor.style.cssText='left:18px;top:30px;width:calc(100% - 36px);height:calc(100% - 60px)';
      const modes=new KplexDisplayModes(content,true),frame=()=>new Promise(resolve=>window.requestAnimationFrame(resolve));
      modes.toggleZen();app.classList.add('is-zen');modes.toggleFullscreen();await frame();
      const overlay=content.parentElement,initial=editor.getBoundingClientRect();
      const safe=()=>toolbar.getBoundingClientRect().right<=controls.getBoundingClientRect().left;
      const startsInZen=getComputedStyle(content.querySelector('.kplex-topbar')).display==='flex'&&content.querySelector('.kplex-topbar').getBoundingClientRect().width===0&&safe()&&Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===150;
      controls.style.width='210px';window.dispatchEvent(new Event('resize'));await frame();await frame();
      const resized=safe()&&Number.parseFloat(getComputedStyle(overlay).getPropertyValue('--kplex-window-controls-inset'))===210;
      const retained=editor.getBoundingClientRect().left===initial.left&&editor.getBoundingClientRect().width===initial.width;
      app.classList.remove('is-zen');modes.toggleZen();
      const nonZen=getComputedStyle(toolbar).right==='1px';
      app.classList.add('is-zen');modes.toggleZen();editor.classList.remove('is-maximized');
      const compact=getComputedStyle(toolbar).right==='1px';editor.classList.add('is-maximized');
      controls.style.display='none';window.dispatchEvent(new Event('resize'));await frame();await frame();
      const hidden=getComputedStyle(toolbar).right==='1px';
      controls.style.display='';window.dispatchEvent(new Event('resize'));await frame();await frame();
      const restored=safe();modes.exitFullscreen();
      const exited=getComputedStyle(toolbar).right==='1px'&&!overlay.style.getPropertyValue('--kplex-window-controls-inset');
      Platform.isWin=false;modes.toggleFullscreen();await frame();const mac=getComputedStyle(toolbar).right==='1px';modes.dispose();parent.remove();controls.remove();
      return{startsInZen,resized,retained,nonZen,compact,hidden,restored,exited,mac,clean:!document.querySelector('.kplex-fullscreen-overlay,.kplex-fullscreen-anchor')};
    })()`);
    assert.deepEqual(result, Object.fromEntries(Object.keys(result).map(key => [key, true])));
  } finally { await host.cleanup(); }
});

test('center representation belongs to each native leaf and survives workspace restore without copying plugin settings',async()=>{
 const host=await browser();try{assert.equal(await host.evaluate(`(async()=>{
  const M=sourceModules;let aWrites=0,bWrites=0;
  const initial={embedCentralNode:false,centralNodeMarkdownMode:'source',privateSetting:'must not serialize'},a=new M.KplexCenterPresentation(initial,()=>aWrites++),b=new M.KplexCenterPresentation(initial,()=>bWrites++);
  const inherited={tagStyleList:['Topic'],tagNodeStyles:{Topic:{}}},profile=Object.assign(Object.create(inherited),initial),view=M.centerViewSettings(profile,a.getSnapshot());
  if(view.tagStyleList!==inherited.tagStyleList||view.tagNodeStyles!==inherited.tagNodeStyles||Object.keys(view).length!==2)throw Error('Local representation lost inherited profile settings or copied unrelated fields');
  let aEvents=0,bEvents=0;const stopA=a.subscribe(()=>aEvents++),stopB=b.subscribe(()=>bEvents++);
  a.update({embedCentralNode:true,centralNodeMarkdownMode:'preview'});if(b.getSnapshot().embedCentralNode||b.getSnapshot().centralNodeMarkdownMode!=='source'||aWrites!==1||bWrites||bEvents)throw Error('Representation leaked into another leaf');
  const first=M.lifecycleView({centerPresentation:a}),saved=JSON.parse(JSON.stringify(first.getState()));if(saved.native!=='preserved'||Object.keys(saved.centerPresentation).length!==2)throw Error('Workspace copied unrelated settings');
  const restored=new M.KplexCenterPresentation(initial,()=>{throw Error('Restore wrote layout')}),second=M.lifecycleView({centerPresentation:restored});await second.setState(saved,{});
  if(!restored.getSnapshot().embedCentralNode||restored.getSnapshot().centralNodeMarkdownMode!=='preview')throw Error('Workspace mode lost');
  const snapshot=a.getSnapshot();a.update({embedCentralNode:true});if(a.getSnapshot()!==snapshot||aWrites!==1)throw Error('Unchanged mode wrote layout');
  b.restore({embedCentralNode:'future',centralNodeMarkdownMode:'future'});if(bEvents||bWrites||b.getSnapshot().embedCentralNode)throw Error('Unsupported mode changed another leaf');
  stopA();stopB();a.update({embedCentralNode:false});if(aEvents!==1||bEvents)throw Error('Retired React subscriber retained');return true;
 })()`),true)}finally{await host.cleanup()}
});
