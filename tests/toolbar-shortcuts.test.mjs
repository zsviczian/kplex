/** Actual toolbar controls, click handlers and localized hints with real React/DOM events. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
import {build} from 'esbuild';
import {chromiumHarness} from './support/browserTypeScript.mjs';
const tree=ts.createSourceFile('App.tsx',readFileSync('src/ui/App.tsx','utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.TSX);
let button,settings,copyCli,canvasControl,settingsControl;
/** Extract production handlers and JSX so this fixture cannot silently substitute a new dispatch path. */
function visit(node){
 if(ts.isFunctionDeclaration(node)&&node.name?.text==='ToolButton')button=node.getText(tree);
 if(ts.isVariableDeclaration(node)&&node.name.getText(tree)==='showSettingsMenu')settings=node.initializer.getText(tree);
 if(ts.isVariableDeclaration(node)&&node.name.getText(tree)==='copyCliSkill')copyCli=node.initializer.getText(tree);
 if(ts.isJsxSelfClosingElement(node)&&node.tagName.getText(tree)==='ToolButton'){
  const icon=node.attributes.properties.find(a=>a.name?.getText(tree)==='icon')?.initializer?.text;
  if(icon==='plus')canvasControl=node.getText(tree);if(icon==='settings')settingsControl=node.getText(tree);
 }
 ts.forEachChild(node,visit);
}
visit(tree);assert(button&&settings&&copyCli&&canvasControl&&settingsControl);
const bundle=await build({stdin:{resolveDir:process.cwd(),loader:'tsx',contents:`
import React from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';
import {canvasToolbarRequest,settingsToolbarChoice,toolbarShortcutHints} from './src/ui/toolbarShortcuts';
import {ClipboardSession} from './src/application/ClipboardSession';
import {createTranslator} from './src/lang';
export {canvasToolbarRequest,settingsToolbarChoice,toolbarShortcutHints};
const ObsidianIcon=()=>null;${button}
export function mount(convention='windows',device='desktop',keyboard=true,locale='en',owner=document){
 const translate=createTranslator(locale),environment={device,keyConvention:convention,inputModes:{keyboard,pointer:true,touch:false},hostActions:{graphTab:true,sidepanel:true,popout:device==='desktop'}};
 const calls=[],items=[],notices=[],rootRef={current:null},hostLeaf={},graphActionPorts={current:{canEditAreas:()=>true}},areaSettingsMode=false;
 const plugin={openSettings:()=>calls.push('plugin'),showKplexMenuAtMouseEvent:()=>calls.push('menu')};
 class Notice{constructor(message){notices.push(message)}}
 class Menu{
  constructor(){items.length=0}
  addItem(run){const item={setTitle(value){item.title=value;return item},setIcon(){return item},setChecked(){return item},onClick(action){item.action=action;return item}};run(item);items.push(item)}
  addSeparator(){}
 }
 const copyCliSkill=${copyCli},actions={dispatch:request=>{
  calls.push(request);
  if(request.id==='support.copy-cli-skill')copyCliSkill();
 }},runAction=id=>actions.dispatch({id,source:'toolbar'}),showSettingsMenu=${settings};
 const el=owner.body.appendChild(owner.createElement('main')),root=createRoot(el);rootRef.current=el;
 flushSync(()=>root.render(<>{${canvasControl}}{${settingsControl}}</>));
 return {calls,items,notices,labels:[...el.querySelectorAll('button')].map(b=>b.getAttribute('aria-label')),click:(index,flags={})=>el.querySelectorAll('button')[index].dispatchEvent(new owner.defaultView.MouseEvent('click',{bubbles:true,...flags})),close:()=>{flushSync(()=>root.unmount());el.remove()}};
}
`},write:false,bundle:true,platform:'browser',format:'iife',globalName:'sourceModules'});

test('toolbar canvas gestures follow native navigation precedence on Windows and macOS',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);
 try{for(const convention of ['windows','macos']){
  const result=await host.evaluate(`(()=>{const f=sourceModules.mount(${JSON.stringify(convention)}),mod=${JSON.stringify(convention==='macos'?'metaKey':'ctrlKey')};
   for(const flags of [{},{[mod]:true},{[mod]:true,altKey:true},{[mod]:true,altKey:true,shiftKey:true},{altKey:true},{shiftKey:true}])f.click(0,flags);
   const result={calls:f.calls,labels:f.labels};f.close();return result;})()`);
  assert.deepEqual(result.calls,[{id:'surface.new-tab',source:'toolbar'},{id:'surface.new-tab',source:'toolbar',args:{placement:'tab'}},
   {id:'surface.new-tab',source:'toolbar',args:{placement:'split'}},{id:'surface.open-popout',source:'toolbar'},
   {id:'surface.open-sidepanel',source:'toolbar'},{id:'surface.new-tab',source:'toolbar'}]);
  assert.match(result.labels[0],convention==='macos'?/Command\+Option\+Shift\+Click/:/Control\+Alt\+Shift\+Click/);
 }}finally{await host.cleanup()}
});

test('settings modified clicks bypass the menu, preserving ordinary menu and action ownership',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);
 try{for(const convention of ['windows','macos']){
  const result=await host.evaluate(`(()=>{const f=sourceModules.mount(${JSON.stringify(convention)}),mod=${JSON.stringify(convention==='macos'?'metaKey':'ctrlKey')};
   f.click(1);f.click(1,{[mod]:true});f.click(1,{altKey:true});f.click(1,{[mod]:true,altKey:true});
   const r={calls:f.calls,labels:f.labels};f.close();return r;})()`);
  assert.deepEqual(result.calls,['menu',{id:'view.settings.open',source:'toolbar'},{id:'view.areas.toggle',source:'toolbar'},{id:'view.settings.open',source:'toolbar'}]);
  assert.match(result.labels[1],/Plugin settings/);assert.match(result.labels[1],/Area settings/);
 }}finally{await host.cleanup()}
});

test('cog menu copies only a generic CLI handoff through its owning document and reports actual clipboard results',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);
 try{
  const result=await host.evaluate(`(async()=>{
   const frame=document.body.appendChild(document.createElement('iframe')),owner=frame.contentDocument;
   const payloads=[];let wrongWindow=0,resolveCopy,rejectCopy;
   Object.defineProperty(navigator,'clipboard',{value:{writeText(){wrongWindow++;return Promise.resolve()}}});
   Object.defineProperty(frame.contentWindow.navigator,'clipboard',{value:{writeText(text){
    payloads.push(text);return new Promise((resolve,reject)=>{resolveCopy=resolve;rejectCopy=reject});
   }}});
   const view=sourceModules.mount('windows','desktop',true,'en',owner);
   view.click(1);const labels=view.items.map(item=>item.title);
   const copy=view.items.find(item=>item.title==='Copy K-Plex skill').action;
   copy();const writesInGesture=payloads.length,noticesBeforeWrite=view.notices.length;
   resolveCopy();await Promise.resolve();
   copy();rejectCopy(Error('Denied'));await Promise.resolve();
   view.close();copy();frame.remove();
   return {labels,payloads,wrongWindow,writesInGesture,noticesBeforeWrite,notices:view.notices};
  })()`);
  assert.deepEqual(result.labels,['Plugin settings','Area settings','Copy K-Plex skill']);
  assert.equal(result.writesInGesture,1);
  assert.equal(result.noticesBeforeWrite,0);
  assert.equal(result.wrongWindow,0);
  assert.equal(result.payloads.length,2);
  assert.equal(result.payloads[0],result.payloads[1]);
  assert.match(result.payloads[0],/https:\/\/github\.com\/zsviczian\/kplex\/blob\/main\/skills\/kplex-obsidian-cli\/SKILL\.md/u);
  assert.match(result.payloads[0],/obsidian vault=<name> vault info=path/u);
  assert.match(result.payloads[0],/window\.kplexApi\.v1.*capabilities\(\).*K-Plex 0\.5\.0/u);
  assert.deepEqual(result.notices,['K-Plex CLI instructions copied.','Could not copy the K-Plex CLI instructions.']);
 }finally{await host.cleanup()}
});

test('mobile popout is neither executed nor advertised; keyboard and locale facts govern hints',async()=>{
 const host=await chromiumHarness(bundle.outputFiles[0].text);
 try{
  const result=await host.evaluate(`(()=>{
   const mobile=sourceModules.mount('ios','tablet',true);mobile.click(0,{metaKey:true,altKey:true,shiftKey:true});mobile.click(0,{metaKey:true});
   const touch=sourceModules.mount('android','tablet',false),unknown=sourceModules.mount('unknown'),french=sourceModules.mount('macos','desktop',true,'fr');
   const r={mobile:mobile.labels,calls:mobile.calls,touch:touch.labels,unknown:unknown.labels,french:french.labels};
   for(const f of [mobile,touch,unknown,french])f.close();return r;
  })()`);
  assert.deepEqual(result.calls,[{id:'surface.new-tab',source:'toolbar',args:{placement:'tab'}}]);
  assert.doesNotMatch(result.mobile[0],/Shift|window/i);
  assert.deepEqual(result.touch,['New canvas tab','Settings menu']);assert.deepEqual(result.unknown,['New canvas tab','Settings menu']);
  assert.match(result.french[0],/Clic/);assert.doesNotMatch(result.french[0],/New tab/);
 }finally{await host.cleanup()}
});
