/**
 * Real Chromium lifecycle, timing and rectangle checks for the shared hover/long-press owner.
 * Fixture DOM helpers only bridge Obsidian's createDiv/setCssStyles spellings to real DOM APIs;
 * native theme/host behavior is checked separately in the explicitly named disposable vault.
 */
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {chromiumHarness} from './support/browserTypeScript.mjs';
const result=await build({stdin:{resolveDir:process.cwd(),contents:`export {installKplexLongPressTooltips} from './src/ui/LongPressTooltip';
export {HoverPreview,bindHoverPreview} from './src/ui/components/hoverPreview';
import React from 'react';import {createRoot} from 'react-dom/client';import {flushSync} from 'react-dom';import {TooltipButton} from './src/ui/components/TooltipButton';
import {PlexGate} from './src/ui/features/PlexPaint';import {formatGateAnalytics} from './src/ui/gateTooltipPresentation';
import {gateTooltipRef} from './src/ui/features/gateTooltipContent';
import {createTranslator} from './src/lang';
let root;export function renderOwnedButton(label){root??=createRoot(document.querySelector('main').appendChild(document.createElement('div')));flushSync(()=>root.render(React.createElement(TooltipButton,{id:'owned',label,style:{position:'fixed',top:100,left:300}},React.createElement('span',{'aria-hidden':true},'Icon'))));}
export function renderAnalyticsGate(){
 root??=createRoot(document.querySelector('main').appendChild(document.createElement('div')));
 window.analyticsReads=0;
 flushSync(()=>root.render(React.createElement(PlexGate,{id:'analytics',side:'right',connected:true,count:'3',
  'data-kplex-control-tooltip':true,'data-kplex-gate-tooltip':'1 Next\\n2 Challengers','data-kplex-tooltip-alt-detail':'More details',
  style:{position:'fixed',top:140,left:240,width:10,height:10},
  ref:gateTooltipRef(()=>{analyticsReads++;return formatGateAnalytics({inferred:1,outgoing:3,incoming:0,yaml:2,body:0,folder:0,tag:1,
   roles:{right:2},ontologies:[{field:'Related',count:2},{field:'Challenges',count:1}],partial:false},'right',createTranslator('en'))}),
 })));
}
`},write:false,bundle:true,format:'iife',globalName:'sourceModules',platform:'browser'});
const css=readFileSync('styles.css','utf8');
/** Mount real nodes with only the host DOM-helper names bridged and an intentionally translated theme. */
async function fixture(host){
 await host.evaluate(`(()=>{
  const hints=window.sourceModules;
  const helpers=win=>{win.HTMLElement.prototype.createDiv=function(options){const el=this.ownerDocument.createElement('div');el.className=options.cls??'';el.textContent=options.text??'';for(const [key,value]of Object.entries(options.attr??{}))el.setAttribute(key,value);this.append(el);return el};win.HTMLElement.prototype.addClass=function(value){this.classList.add(value)};win.HTMLElement.prototype.removeClass=function(value){this.classList.remove(value)};win.HTMLElement.prototype.toggleClass=function(value,on){this.classList.toggle(value,on)};win.HTMLElement.prototype.setCssStyles=function(values){Object.assign(this.style,values)}};
  helpers(window);document.body.innerHTML='<main data-kplex-tooltip-scope><button id="top" aria-label="Top control" style="position:fixed;top:10px;left:40px">Top</button><button id="bottom" aria-label="Bottom control" style="position:fixed;bottom:10px;right:10px"><span>Bottom</span></button><label id="rail" data-kplex-control-tooltip aria-label="A long explanatory help message which wraps over several lines and must fit before choosing a side." style="position:fixed;bottom:12px;left:110px;width:140px"><input type="range" aria-label="Concise range name"></label></main><button id="foreign" aria-label="Foreign">Foreign</button>';
  const style=document.createElement('style');style.textContent=${JSON.stringify('.tooltip{padding:8px;font:16px sans-serif;max-width:300px;transform:translateX(-50%);background:#222;color:white}.tooltip-arrow{position:absolute}'+css)};document.head.append(style);
  window.start=()=>{window.release=hints.installKplexLongPressTooltips(document)};
  window.fire=(id,type,related=null,extra={})=>document.querySelector(id).dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:'mouse',pointerId:1,isPrimary:true,relatedTarget:related?document.querySelector(related):null,...extra}));
  window.pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  window.read=()=>{const el=document.querySelector('.kplex-control-tooltip');if(!el)return null;const r=el.getBoundingClientRect();return{text:el.firstChild.textContent,top:r.top,bottom:r.bottom,left:r.left,right:r.right,above:el.classList.contains('mod-top'),pointer:getComputedStyle(el).pointerEvents}};start();
 })()`);
}

for(const modifier of ['Control','Meta'])test(modifier+' note previews dismiss a visible tooltip and keep it hidden until hover ends',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{
   const element=document.querySelector('#bottom'),preview=new sourceModules.HoverPreview(),release=sourceModules.bindHoverPreview(document.querySelector('main'),preview);let opened=0;
   preview.enter(element,new PointerEvent('pointerenter',{pointerType:'mouse',clientX:100,clientY:100}),()=>opened++);
   fire('#bottom','pointerover');await pause(720);const before=!!read(),label=element.getAttribute('aria-label');
   document.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'${modifier}',${modifier==='Control'?'ctrlKey':'metaKey'}:true}));await pause(20);const hidden=read()===null;
   document.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,key:'${modifier}'}));await pause(720);const noOverlap=read()===null;
   fire('#bottom','pointerout');preview.clear();fire('#bottom','pointerover');await pause(720);const restored=!!read();release();
   return{before,hidden,noOverlap,restored,opened,labelPreserved:label===element.getAttribute('aria-label')};
  })()`);assert.deepEqual(data,{before:true,hidden:true,noOverlap:true,restored:true,opened:1,labelPreserved:true});
 }finally{await host.cleanup()}
});

test('entering with the preview modifier already held suppresses the pending tooltip and unmount restores eligibility',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{const element=document.querySelector('#bottom'),preview=new sourceModules.HoverPreview();let opened=0;fire('#bottom','pointerover',null,{ctrlKey:true});preview.enter(element,new PointerEvent('pointerenter',{pointerType:'mouse',ctrlKey:true}),()=>opened++);await pause(720);const hidden=read()===null;preview.clear();await pause(720);return{hidden,opened,restored:!!read(),label:element.getAttribute('aria-label')};})()`);
  assert.deepEqual(data,{hidden:true,opened:1,restored:true,label:'Bottom control'});
 }finally{await host.cleanup()}
});

test('explicit multiline toolbar hints retain line breaks and one measured tooltip',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{const button=document.querySelector('#top');button.setAttribute('data-kplex-tooltip-lines','');button.setAttribute('aria-label','New canvas tab\\nControl+Click: New tab\\nAlt+Click: Sidebar');fire('#top','pointerover');await pause(720);const tooltip=document.querySelector('.kplex-control-tooltip'),r=tooltip.getBoundingClientRect();return{count:document.querySelectorAll('.kplex-control-tooltip').length,text:tooltip.firstChild.textContent,space:getComputedStyle(tooltip).whiteSpace,align:getComputedStyle(tooltip).textAlign,height:r.height,width:r.width,left:r.left,right:r.right,viewport:innerWidth}})()`);
  assert.equal(data.count,1);assert.equal(data.space,'pre-line');assert.equal(data.align,'left');assert.equal(data.text.split('\n').length,3);
  assert(data.height>50&&data.left>=8&&data.right<=data.viewport-8);
 }finally{await host.cleanup()}
});

test('only an opted-in disabled control explains why it is unavailable',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{
   const label=document.querySelector('#rail'),input=label.querySelector('input');input.disabled=true;
   fire('#rail input','pointerover');await pause(720);const ordinary=read();
   fire('#rail input','pointerout');label.setAttribute('data-kplex-tooltip-disabled-reason','');
   label.setAttribute('aria-label','Reflow is unavailable because positions are saved.');
   fire('#rail input','pointerover');await pause(720);return{ordinary,reason:read()?.text,disabled:input.disabled};
  })()`);
  assert.deepEqual(data,{ordinary:null,reason:'Reflow is unavailable because positions are saved.',disabled:true});
 }finally{await host.cleanup()}
});

test('every hover waits even after a warm hint; top fits below and bottom flips above without overlap',/** Check elapsed boundaries and actual theme-transformed rectangles. */async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const observations=await host.evaluate(`(async()=>{fire('#top','pointerover');await pause(250);const early=read();await pause(470);const below=read(),top=document.querySelector('#top').getBoundingClientRect();fire('#top','pointerout','#bottom');fire('#bottom','pointerover');const immediate=read();await pause(300);const warmEarly=read();await pause(420);const above=read(),bottom=document.querySelector('#bottom').getBoundingClientRect();return{early,below,topBottom:top.bottom,immediate,warmEarly,above,bottomTop:bottom.top,width:innerWidth}})()`);
  assert.equal(observations.early,null);assert.equal(observations.immediate,null);assert.equal(observations.warmEarly,null);
  assert(observations.below.top>=observations.topBottom+8);assert.equal(observations.below.above,false);
  assert(observations.above.bottom<=observations.bottomTop-8);assert.equal(observations.above.above,true);
  assert(observations.above.right<=observations.width-8);assert.equal(observations.above.pointer,'none');
 }finally{await host.cleanup()}
});

test('referenced-label editor controls expose one accessible name and one shared tooltip without native aria/title candidates',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{sourceModules.renderOwnedButton('Expand editor');const button=document.querySelector('#owned');const id=button.getAttribute('aria-labelledby');fire('#owned','pointerover');await pause(720);const first=read(),count=document.querySelectorAll('.tooltip').length;const nativeCandidate=button.closest('[aria-label]'),title=button.hasAttribute('title');fire('#owned','pointerout');sourceModules.renderOwnedButton('Restore editor');fire('#owned','pointerover');await pause(720);return{first,count,nativeCandidate:!!nativeCandidate,title,updated:read(),sameLabel:document.querySelector('#owned').getAttribute('aria-labelledby')===id}})()`);
  assert.equal(data.first.text,'Expand editor');assert.equal(data.count,1);assert.equal(data.nativeCandidate,false);assert.equal(data.title,false);assert.equal(data.updated.text,'Restore editor');assert.equal(data.sameLabel,true);
  const {root}=await host.command('DOM.getDocument',{});const{nodeId}=await host.command('DOM.querySelector',{nodeId:root.nodeId,selector:'#owned'});const{nodes}=await host.command('Accessibility.getPartialAXTree',{nodeId,fetchRelatives:false});assert(nodes.some(node=>node.role?.value==='button'&&node.name?.value==='Restore editor'));
 }finally{await host.cleanup()}
});

test('a saved node uses the compact path hint and updates when its slot changes',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const point=await host.evaluate(`(()=>{
   sourceModules.renderOwnedButton('Pinned note alias');
   const button=document.querySelector('#owned');
   button.dataset.kplexNodeTooltip='Notes/Project/Original.md';
   const rect=button.getBoundingClientRect();
   return {x:rect.left+rect.width/2,y:rect.top+rect.height/2};
  })()`);
  await host.command('Input.dispatchMouseEvent',{type:'mouseMoved',...point});
  const data=await host.evaluate(`(async()=>{
   const button=document.querySelector('#owned');
   await pause(720);
   const hint=()=>document.querySelector('.tooltip.is-compact-node');
   const first={text:hint()?.firstChild.textContent,font:getComputedStyle(hint()).fontSize,count:document.querySelectorAll('.tooltip').length};
   button.dataset.kplexNodeTooltip='#media/books/sci-fi';await pause(720);
   return {first,next:hint()?.firstChild.textContent,accessible:document.getElementById(button.getAttribute('aria-labelledby')).textContent};
  })()`);
  assert.deepEqual(data,{first:{text:'Notes/Project/Original.md',font:'11px',count:1},next:'#media/books/sci-fi',accessible:'Pinned note alias'});
 }finally{await host.cleanup()}
});

test('compact counts are visible on hover with optional details on a stationary modifier press',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(String.raw`(async()=>{
   const gate=document.querySelector('#top');gate.dataset.kplexControlTooltip='';gate.dataset.kplexGateTooltip='1 Previous\n5 Friends';
   gate.dataset.kplexTooltipAltDetail='Additional relationships may be available';
   fire('#top','pointerover');await pause(720);const ordinary=read();
   const font=getComputedStyle(document.querySelector('.tooltip.is-compact-gate')).fontSize;
   document.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Alt',altKey:true}));const held=read();
   document.dispatchEvent(new KeyboardEvent('keyup',{bubbles:true,key:'Alt',altKey:false}));const released=read();
   gate.dataset.kplexGateTooltip='2 Previous\n1 Friend';await pause(720);const updated=read();
   window.dispatchEvent(new Event('blur'));const blurred=read();
   const accessible=gate.getAttribute('aria-label'),nativeSuppressed=getComputedStyle(gate).getPropertyValue('--no-tooltip').trim();window.release();
   document.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Alt',altKey:true}));await pause(720);return{ordinary,held,released,updated,blurred,font,accessible,nativeSuppressed,retired:read()};
  })()`);
  assert.equal(data.ordinary.text,'1 Previous\n5 Friends');
  assert.equal(data.held.text,data.ordinary.text+'\nAdditional relationships may be available');
  assert.equal(data.released.text,data.ordinary.text);
  assert.equal(data.updated.text,'2 Previous\n1 Friend');
  assert.equal(data.font,'11px');assert.equal(data.blurred,null);assert.equal(data.accessible,'Top control');
  assert.equal(data.nativeSuppressed,'true');assert.equal(data.retired,null);
 }finally{await host.cleanup()}
});

test('gate analytics group overlapping facets with dividers and keep zero-count direction and source rows',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{
   sourceModules.renderAnalyticsGate();const initial=analyticsReads;
   fire('#analytics','pointerover');await pause(250);const before=analyticsReads;
   fire('#analytics','pointerout');await pause(530);const crossed=analyticsReads;
   fire('#analytics','pointerover');await pause(720);
   const tooltip=document.querySelector('.tooltip.is-compact-gate');
   const groups=[...tooltip.querySelectorAll('.kplex-gate-tooltip-section')].map(section=>({
    heading:section.firstElementChild.textContent,
    uppercase:getComputedStyle(section.firstElementChild).textTransform,
    divider:getComputedStyle(section).borderTopWidth,
    rows:[...section.querySelectorAll('.kplex-gate-tooltip-row')].map(row=>[...row.children].map(cell=>cell.textContent)),
   }));
   const badge=document.querySelector('#analytics').nextElementSibling.textContent;
   document.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Alt',altKey:true}));
   const footer=document.querySelector('.kplex-gate-tooltip-footer').textContent;
   return {initial,before,crossed,reads:analyticsReads,groups,badge,footer};
  })()`);
  assert.deepEqual(data,{initial:0,before:0,crossed:0,reads:1,badge:'3',footer:'More details',groups:[
   {heading:'Direction',uppercase:'uppercase',divider:'0px',rows:[['Incoming','0'],['Outgoing','3']]},
   {heading:'Source',uppercase:'uppercase',divider:'1px',rows:[['YAML property','2'],['Markdown body','0']]},
   {heading:'Ontology',uppercase:'uppercase',divider:'1px',rows:[
    ['Inferred','1'],['Related','2'],['Challenges','1'],['Tag hierarchy','1'],
   ]},
   {heading:'Type',uppercase:'uppercase',divider:'1px',rows:[['Challenger','2'],['Next','0']]},
  ]});
 }finally{await host.cleanup()}
});

test('a child gate prefers above even with room below, retaining viewport fallback',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{const gate=document.querySelector('#top');gate.dataset.kplexGate='bottom';gate.dataset.tooltipPosition='top';gate.style.top='180px';fire('#top','pointerover');await pause(720);const preferred=read(),r=gate.getBoundingClientRect();fire('#top','pointerout');gate.style.top='10px';fire('#top','pointerover');await pause(720);const fallback=read(),edge=gate.getBoundingClientRect();return{preferred,gateTop:r.top,fallback,gateBottom:edge.bottom}})()`);
  assert.equal(data.preferred.above,true);assert(data.preferred.bottom<=data.gateTop-8);
  assert.equal(data.fallback.above,false);assert(data.fallback.top>=data.gateBottom+8);
 }finally{await host.cleanup()}
});

test('a parent gate prefers below with room above, retaining the bottom-edge fallback',async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{const gate=document.querySelector('#top');gate.dataset.kplexGate='top';gate.dataset.tooltipPosition='bottom';gate.style.top='180px';fire('#top','pointerover');await pause(720);const preferred=read(),r=gate.getBoundingClientRect();fire('#top','pointerout');gate.style.top=(innerHeight-25)+'px';fire('#top','pointerover');await pause(720);const fallback=read(),edge=gate.getBoundingClientRect();return{preferred,gateBottom:r.bottom,fallback,gateTop:edge.top}})()`);
  assert.equal(data.preferred.above,false);assert(data.preferred.top>=data.gateBottom+8);
  assert.equal(data.fallback.above,true);assert(data.fallback.bottom<=data.gateTop-8);
 }finally{await host.cleanup()}
});

test('range wrapper supplies measured help; quick crossing, clicking, scrolling and removal cancel work',/** Input labels remain accessible while the longer wrapper hint owns hover. */async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{fire('#rail input','pointerover');await pause(720);const help=read(),r=document.querySelector('#rail').getBoundingClientRect();fire('#rail input','pointerout','#top');fire('#top','pointerover');await pause(100);fire('#top','pointerdown');await pause(650);const clicked=read();fire('#top','pointerover');await pause(100);document.dispatchEvent(new Event('scroll'));await pause(650);const scrolled=read();fire('#top','pointerover');document.querySelector('#top').remove();await pause(720);return{help,railTop:r.top,clicked,scrolled,removed:read()}})()`);
  assert.match(data.help.text,/long explanatory/);assert(data.help.bottom<=data.railTop-8);assert.equal(data.clicked,null);assert.equal(data.scrolled,null);assert.equal(data.removed,null);
 }finally{await host.cleanup()}
});

test('hover is scoped; leases are independent and final release retires visible and pending hints',/** The owner must neither suppress foreign tooltips nor leak late timers after unload. */async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{fire('#foreign','pointerover');await pause(720);const foreign=read(),nativeSuppression=getComputedStyle(document.querySelector('#foreign')).getPropertyValue('--no-tooltip');const second=sourceModules.installKplexLongPressTooltips(document);release();release();fire('#top','pointerover');await pause(720);const leased=read();second();const removed=read();fire('#bottom','pointerover');await pause(720);const retired=read();start();fire('#top','pointerover');release();await pause(720);return{foreign,nativeSuppression,leased,removed,retired,late:read()}})()`);
  assert.equal(data.foreign,null);assert.notEqual(data.nativeSuppression.trim(),'true');assert.equal(data.leased.text,'Top control');assert.equal(data.removed,null);assert.equal(data.retired,null);assert.equal(data.late,null);
 }finally{await host.cleanup()}
});

test('touch long press consumes only its synthesized click; drag and mouse holds preserve normal actions',/** Preserve touch ownership while avoiding press hints during ordinary mouse use. */async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{let clicks=0;document.querySelector('#bottom').addEventListener('click',()=>clicks++);const touch={pointerType:'touch',clientX:10,clientY:10};fire('#bottom','pointerdown',null,touch);await pause(510);const long=read();fire('#bottom','pointerup',null,touch);document.querySelector('#bottom').click();const suppressed=clicks;document.querySelector('#bottom').click();const normal=clicks;fire('#bottom','pointerdown',null,{...touch,pointerId:2});fire('#bottom','pointermove',null,{...touch,pointerId:2,clientX:40});await pause(510);fire('#bottom','pointerup',null,{...touch,pointerId:2});document.querySelector('#bottom').click();const drag=clicks;release();start();fire('#bottom','pointerdown');await pause(720);const mouse=read();fire('#bottom','pointerup');document.querySelector('#bottom').click();return{long,suppressed,normal,drag,mouse,mouseClick:clicks}})()`);
  assert.equal(data.long.text,'Bottom control');assert.equal(data.suppressed,0);assert.equal(data.normal,1);assert.equal(data.drag,2);assert.equal(data.mouse,null);assert.equal(data.mouseClick,3);
 }finally{await host.cleanup()}
});

test('a marked canvas boundary flips bottom controls above even when the window has room below',/** The history/adjacent pane space is outside the canvas control hint budget. */async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{const pane=document.createElement('section');pane.setAttribute('data-kplex-tooltip-boundary','');pane.style.cssText='position:fixed;top:150px;left:20px;width:220px;height:100px';document.querySelector('main').append(pane);const control=document.querySelector('#bottom');control.style.position='absolute';pane.append(control);fire('#bottom','pointerover');await pause(720);const r=control.getBoundingClientRect(),b=pane.getBoundingClientRect();return{hint:read(),controlTop:r.top,boundaryTop:b.top,boundaryBottom:b.bottom,viewport:innerHeight}})()`);
  assert(data.viewport-data.boundaryBottom>50);assert.equal(data.hint.above,true);assert(data.hint.bottom<=data.controlTop-8);assert(data.hint.top>=data.boundaryTop+8);
 }finally{await host.cleanup()}
});

test('dedicated callouts replace generic hover/touch hints and retain the long-press click guard', async()=>{
 const host=await chromiumHarness(result.outputFiles[0].text);
 try{await fixture(host);
  const data=await host.evaluate(`(async()=>{const button=document.querySelector('#top');button.dataset.kplexTooltip='callout';let opened=0,clicks=0;button.addEventListener('kplex-control-long-press',()=>opened++);button.addEventListener('click',()=>clicks++);fire('#top','pointerover');await pause(720);const hover=read();button.removeAttribute('aria-label');const label=document.createElement('span');label.id='status-name';label.textContent='Current index status';document.querySelector('main').append(label);button.setAttribute('aria-labelledby',label.id);const touch={pointerType:'touch',clientX:50,clientY:20};fire('#top','pointerdown',null,touch);await pause(510);const long=read(),longOpened=opened;fire('#top','pointerup',null,touch);button.click();const consumed=clicks;button.click();const nextTap=clicks;fire('#top','pointerdown',null,{...touch,pointerId:2});fire('#top','pointermove',null,{...touch,pointerId:2,clientX:80});await pause(510);fire('#top','pointerup',null,{...touch,pointerId:2});return{hover,long,longOpened,opened,consumed,nextTap,accessibleName:document.getElementById(button.getAttribute('aria-labelledby')).textContent}})()`);
  assert.equal(data.hover,null);assert.equal(data.long,null);assert.equal(data.longOpened,1);assert.equal(data.opened,1);
  assert.equal(data.consumed,0);assert.equal(data.nextTap,1);assert.equal(data.accessibleName,'Current index status');
 }finally{await host.cleanup()}
});
