/** Actual native/React slider owners, Settings definitions and detached inheritance in Chromium. */
import test from 'node:test';import assert from 'node:assert/strict';
import {colorEditorScenario} from './support/colorEditorBrowser.mjs';
const setup=`const M=sourceModules,check=(value,message)=>{if(!value)throw Error(message)};`;

for(const theme of ['light','dark'])for(const width of [360,1000])test(`pinch sensitivity actual Settings definition remains bounded and accessible in ${theme} at ${width}px`,async()=>{
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 document.body.className='theme-${theme}';
 const p=await createAppearanceHost({trackpadNavigation:true});p.writes=[];p.viewSettingsRegistry=M.builtInCanvasViewSettings;p.manifest={id:'k-plex'};p.receivedSettingsRevision=()=>0;
 const tab=new M.KplexSettingTab({workspace:{on:()=>({}),offref:()=>{}}},p),all=[];
 const walk=items=>{for(const row of items){all.push(row);walk(row.items??[])}};walk(tab.getSettingDefinitions());
 const definition=all.find(row=>row.name===p.translator('settings.trackpadPinchSensitivity'));check(definition?.render,'Actual pinch definition exists');
 const host=document.body.createDiv();host.style.width='100%';const row=new M.Setting(host),release=definition.render(row),input=host.querySelector('input[type=range]'),output=host.querySelector('output');
 check(input&&output&&input.min==='0.25'&&input.max==='10'&&input.step==='0.25','Bounded shared slider');
 check(input.value==='5'&&output.textContent==='5'&&input.getAttribute('aria-valuetext')==='5'&&input.getAttribute('aria-label')===definition.name&&!input.disabled,'Persistent accessible default');
 check(p.writes.length===0,'Mount never saves');
 const box=input.getBoundingClientRect(),readout=output.getBoundingClientRect();check(box.width>0&&box.left>=0&&box.right<=innerWidth&&readout.width>0&&readout.right<=innerWidth,'Narrow theme control/readout stay visible');
 input.focus();input.value='7.25';input.dispatchEvent(new Event('input',{bubbles:true}));await waitFor(()=>p.writes.at(-1)?.trackpadPinchSensitivity===7.25);
 check(input.value==='7.25'&&output.textContent==='7.25'&&input.getAttribute('aria-valuetext')==='7.25'&&document.activeElement===input,'Actual shared writer preserves focused latest value');
 release();const count=p.writes.length;input.value='3';input.dispatchEvent(new Event('input',{bubbles:true}));await Promise.resolve();check(p.writes.length===count,'Retired pinch control is inert');
 host.remove();tab.hide();return true})()`,{width}),true);
});

test('long declarative text settings share stacked fields, preserve their writer and retire stale handlers',async()=>{
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 const p=await createAppearanceHost({});p.viewSettingsRegistry=M.builtInCanvasViewSettings;p.manifest={id:'k-plex'};
 const tab=new M.KplexSettingTab({workspace:{on:()=>({}),offref:()=>{}}},p),all=[];const walk=items=>{for(const row of items){all.push(row);walk(row.items??[])}};walk(tab.getSettingDefinitions());
 const fields=all.filter(row=>row.render?.name==='renderAuthoredTextSetting');check(JSON.stringify(fields.map(row=>row.name))===JSON.stringify(['Name fields','Note type property','Thumbnail property','Node image property']),'Current long native fields');
 const writes=[];tab.setControlValue=async(key,value)=>writes.push({key,value});
 for(const definition of fields){const host=document.body.createDiv(),row=new M.Setting(host),release=definition.render(row),input=host.querySelector('input,textarea');
 check(row.settingEl.classList.contains('kplex-form-field')&&input.getAttribute('aria-label')===definition.name,'Shared full-width labelled field');check(!input.hasAttribute('title'),'No duplicate native tooltip');
 input.value='Meaningful local value';input.dispatchEvent(new Event('input',{bubbles:true}));check(writes.at(-1)?.value==='Meaningful local value','Canonical setter receives actual input');
 const before=writes.length;release();input.value='Retired';input.dispatchEvent(new Event('input',{bubbles:true}));check(writes.length===before,'Retired native row wrote settings');host.remove();}
 return true})()`),true);
});

test('Node images exposes both bounded thumbnail sliders against the shared saved sizes', async () => {
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 const p=await createAppearanceHost({nodeThumbnailSize:24,nodeThumbnailHoverSize:160});
 p.writes=[];p.viewSettingsRegistry=M.builtInCanvasViewSettings;p.manifest={id:'k-plex'};
 const tab=new M.KplexSettingTab({workspace:{on:()=>({}),offref:()=>{}}},p);
 const visual=tab.getSettingDefinitions().find(row=>row.name==='Visual styling'),node=visual.items.find(row=>row.name==='Node styling');
 const images=node.items.find(group=>group.heading==='Node images');
 const host=document.body.createDiv(),releases=[];
 try {
  const rows=[['Node thumbnail size','nodeThumbnailSize',24,96,24,48],['Hover thumbnail size','nodeThumbnailHoverSize',100,400,160,208]];
  const inputs=rows.map(([name,key,min,max,opening])=>{
   const definition=images.items.find(row=>row.name===name),row=new M.Setting(host);
   check(definition?.render,'Find '+name+' through the native Settings hierarchy');
   releases.push(definition.render(row));
   const input=row.controlEl.querySelector('input[type=range]');
   check(row.settingEl.dataset.kplexSettingKey===key&&+input.min===min&&+input.max===max&&+input.value===opening,'Read the bounded saved size');
   return input;
  });
  check(p.writes.length===0,'Opening the Settings rows does not write');
  for(let index=0;index<rows.length;index++){
   const [,key,,,,next]=rows[index], input=inputs[index];
   input.value=String(next);input.dispatchEvent(new Event('input',{bubbles:true}));
   await waitFor(()=>p.writes.at(-1)?.[key]===next);
  }
  check(p.settings.nodeThumbnailSize===48&&p.settings.nodeThumbnailHoverSize===208,'The Settings controls persist the two canvas fields independently');
  p.settings.nodeThumbnailSize=36;p.index.notifyPresentation();
  check(inputs[0].value==='36'&&inputs[1].value==='208','Presentation refresh reads the same live values');
  return true;
 } finally {releases.forEach(release=>release());host.remove();tab.hide();}
 })()`,{width:360}),true);
});

test('every generic Settings slider has a persistent accessible value and never writes on mount',async()=>{
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 const p=await createAppearanceHost({});p.writes=[];p.viewSettingsRegistry=M.builtInCanvasViewSettings;p.manifest={id:'k-plex'};
 const tab=new M.KplexSettingTab({workspace:{on:()=>({}),offref:()=>{}}},p),all=[];
 const walk=items=>{for(const row of items){all.push(row);walk(row.items??[])}};walk(tab.getSettingDefinitions());
 const numeric=all.filter(row=>row.render?.name==='renderNumberSetting');check(numeric.length>=15,'All native numeric view/global definitions must use the common control: '+numeric.length);
 for(const definition of numeric){const host=document.body.createDiv(),row=new M.Setting(host),release=definition.render(row),input=host.querySelector('input[type=range]'),output=host.querySelector('output');
  check(input&&output&&input.getAttribute('aria-label')===definition.name&&output.textContent.trim()&&input.getAttribute('aria-valuetext')===output.textContent,'Permanent named readout: '+definition.name);
  check(Number.isFinite(Number(input.min))&&Number(input.max)>Number(input.min)&&Number(input.step)>0,'Declared numeric bounds: '+definition.name);
  check(!host.querySelector('input[type=number]'),'No numeric text box');release();host.remove();}
 check(p.writes.length===0,'Opening all numeric preferences must not materialize defaults');tab.hide();return true})()`),true);
});
test('background effort shows only its numeric value with received native settings keys without writing on mount',async()=>{
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 const p=await createAppearanceHost({});p.writes=[];p.viewSettingsRegistry=M.builtInCanvasViewSettings;p.manifest={id:'k-plex'};
 p.receivedSettingsRevision=()=>0;
 const tab=new M.KplexSettingTab({workspace:{on:()=>({}),offref:()=>{}}},p);
 for(const [value,expected]of [[0,'0'],[10,'10'],[18,'18'],[100,'100']]){
  p.settings.backgroundIndexingEffort=value;const all=[];
  const walk=items=>{for(const row of items){all.push(row);walk(row.items??[])}};walk(tab.getSettingDefinitions());
  const definition=all.find(row=>row.name===p.translator('indexing.backgroundEffort')),host=document.body.createDiv(),row=new M.Setting(host),release=definition.render(row);
  check(row.settingEl.dataset.kplexSettingKey.startsWith('received:'),'Exercise the real instance-qualified native binding');
  const input=host.querySelector('input[type=range]'),output=host.querySelector('output');
  check(output.textContent===expected&&input.getAttribute('aria-valuetext')===expected,'Named effort readout: '+value+' / '+output.textContent);
  check(Number(input.value)===value&&input.min==='0'&&input.max==='100'&&input.step==='1','Slider represents every persisted effort integer');
  release();host.remove();
 }
 check(p.writes.length===0,'Opening effort controls never saves a default');tab.hide();return true})()`),true);
});

test('native shared slider coalesces slow updates and does not rewind the displayed latest value',async()=>{
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 const host=document.body.createDiv(),row=new M.Setting(host),calls=[],releases=[];
 const slider=M.numberSlider(row,{label:'Density',value:1,min:.5,max:3,step:.1,onChange:value=>new Promise(resolve=>{calls.push(value);releases.push(resolve)})}),input=row.controlEl.querySelector('input'),output=row.controlEl.querySelector('output');
 input.focus();for(const value of [1.1,1.3,1.5,1.9,2.3]){input.value=String(value);input.dispatchEvent(new Event('input',{bubbles:true}))}
 check(JSON.stringify(calls)==='[1.1]'&&output.textContent==='2.3','First write and latest immediate readout');slider.setValue(1.1);check(input.value==='2.3','External old completion cannot rewind draft');
 releases.shift()();await Promise.resolve();await Promise.resolve();check(JSON.stringify(calls)==='[1.1,2.3]'&&input.value==='2.3','Only latest unstarted input follows');
 releases.shift()();await Promise.resolve();await Promise.resolve();check(output.textContent==='2.3'&&document.activeElement===input,'Settled value/focus');slider.dispose();const count=calls.length;input.value='3';input.dispatchEvent(new Event('input',{bubbles:true}));check(calls.length===count,'Retired slider inert');host.remove();return true})()`),true);
});

test('cross-link opacity remains editable after native Settings adopts its row into another window',async()=>{
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 const p=await createAppearanceHost({crossLinkOpacity:85});p.viewSettingsRegistry=M.builtInCanvasViewSettings;p.manifest={id:'k-plex'};
 const tab=new M.KplexSettingTab({workspace:{on:()=>({}),offref:()=>{}}},p),all=[];
 const walk=items=>{for(const row of items){all.push(row);walk(row.items??[])}};walk(tab.getSettingDefinitions());
 const definition=all.find(row=>row.name===p.translator('settings.ui.cross.link.opacity'));
 const host=document.body.createDiv(),row=new M.Setting(host),release=definition.render(row),input=host.querySelector('input'),output=host.querySelector('output');
 const frame=document.createElement('iframe');document.body.append(frame);frame.contentDocument.body.append(host);window.emitMigration(row.settingEl);
 const writes=[];tab.setControlValue=async(key,value)=>{writes.push(value);p.settings.crossLinkOpacity=value;await p.persistSettingsSnapshot()};
 input.value='40';input.dispatchEvent(new Event('input',{bubbles:true}));
 check(output.textContent==='40','Adopted slider must display the new percentage immediately');
 await waitFor(()=>p.writes.at(-1)?.crossLinkOpacity===40);check(p.settings.crossLinkOpacity===40,'Opacity persisted through the canonical writer');
 release();const count=writes.length;input.value='65';input.dispatchEvent(new Event('input',{bubbles:true}));check(writes.length===count,'Retired adopted slider cannot write');
 const reopened=document.body.createDiv(),next=new M.Setting(reopened),close=definition.render(next);check(reopened.querySelector('output').textContent==='40','Reopening retains the committed opacity');close();
 frame.remove();reopened.remove();tab.hide();check(!window.migrationListeners,'Row migration observers were released');return true})()`),true);
});
test('optional size sliders preserve inheritance, expose effective defaults and reset only their own axis',async()=>{
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 const host=document.body.createDiv(),draft={width:undefined,height:460},changes=[];
 const width=M.styleNumberSlider(host,M.createTranslator('en'),{label:'Width',initial:undefined,fallback:320,min:200,max:2400,step:1,onChange:value=>{draft.width=value;changes.push(value)}}),input=host.querySelector('input'),output=host.querySelector('output'),reset=host.querySelector('button');
 check(width.read()===undefined&&output.textContent.includes('320')&&output.textContent.includes('Default')&&reset.disabled&&changes.length===0,'Unchanged inherited opening');
 input.value='920';input.dispatchEvent(new Event('input',{bubbles:true}));check(draft.width===920&&draft.height===460&&output.textContent==='920'&&!reset.disabled,'One explicit bounded axis');
 reset.click();check(width.read()===undefined&&draft.width===undefined&&draft.height===460&&output.textContent.includes('320')&&reset.disabled,'Reset returns to inherited default without touching sibling');host.remove();return true})()`),true);
});

for(const scope of ['node','edge'])test(`lens ${scope} width uses the shared rail and retains draft Cancel/Save`,async()=>{
 assert.equal(await colorEditorScenario(`(async()=>{${setup}
 const t=M.createTranslator('en'),lens={id:'width',name:'Width',enabled:false,scope:'${scope}',mode:'style',expression:'${scope==='node'?'node.kind == "note"':'edge.role == "child"'}',style:{${scope}:{strokeWidth:2}}},initial=JSON.stringify(lens),writes=[];
 const host=document.body.createDiv(),root=M.createRoot(host),props={index:{suggestionCatalog:()=>({tags:[],noteTypes:[],folders:[],properties:[],paths:[]})},revision:0,value:M.EMPTY_PLEX_FILTER,onChange:()=>{},lenses:[lens],onLensesChange:async next=>{writes.push(next);return {refreshPending:false}},layoutMode:'keep',onLayoutModeChange:()=>{},showSiblings:false,onShowSiblingsChange:()=>{},visibility:{},onVisibilityChange:()=>{},sortOrder:'name',onSortOrderChange:()=>{},translate:t};
 M.flushSync(()=>root.render(M.React.createElement(M.PlexFilter,props)));M.flushSync(()=>host.querySelector('button').click());await waitFor(()=>document.querySelector('.kplex-lens-main'));
 const open=()=>M.flushSync(()=>document.querySelector('.kplex-lens-main').click());open();
 const change=()=>{const input=document.querySelector('.kplex-lens-style-grid input[type=range]');check(input&&input.closest('.kplex-density-control')&&input.min==='0.5'&&input.max==='8'&&input.step==='0.5','Shared bounded lens rail');M.flushSync(()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'3.5');input.dispatchEvent(new Event('input',{bubbles:true}))});check(input.closest('label').querySelector('output').textContent==='3.5','Permanent lens width value');};
 change();check(writes.length===0&&JSON.stringify(lens)===initial,'Width edit stays detached');M.flushSync(()=>document.querySelector('.kplex-lens-editor-actions button').click());check(writes.length===0&&JSON.stringify(lens)===initial,'Cancel unchanged');
 open();change();M.flushSync(()=>[...document.querySelectorAll('.kplex-lens-editor-actions button')].find(button=>button.textContent===t('filter.saveLens')).click());await waitFor(()=>writes.length===1&&!document.querySelector('.kplex-lens-editor'));check(writes[0][0].style.${scope}.strokeWidth===3.5&&JSON.stringify(lens)===initial,'Explicit Save publishes only the numeric draft through its existing callback');root.unmount();host.remove();return true})()`),true);
});
