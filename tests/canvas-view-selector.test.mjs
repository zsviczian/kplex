/** Real Views and lenses UI over independent session owners. Native smoke covers actual workspace/popout rendering. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {colorEditorScenario} from './support/colorEditorBrowser.mjs';

const initialize=`
const M=sourceModules,R=M.React,{flushSync}=M,t=M.createTranslator('en');
const check=(value,message)=>{if(!value)throw Error(message)},equal=(a,b,message)=>check(JSON.stringify(a)===JSON.stringify(b),message+' '+JSON.stringify([a,b]));
const alpha={...M.probeViewDefinition,id:'test.alpha',labelKey:'Probe alpha'},beta={...M.probeViewDefinition,id:'test.beta',labelKey:'Probe beta'},blocked={...alpha,id:'test.blocked',labelKey:'Probe without editor',capabilities:{...alpha.capabilities,editor:false}};
const registry=new M.PlexViewRegistry([alpha,M.classicViewDefinition,beta,blocked]);
const writes={a:0,b:0,lenses:0,filter:0,settings:0,sources:0},session=(name,registry)=>new M.PlexViewSession(registry,()=>writes[name]++);
const index={suggestionCatalog:()=>({tags:[],noteTypes:[],folders:[],properties:[],paths:[]}),acquireSemanticDemand:()=>{writes.sources++;throw Error('Unexpected acquisition')},read:()=>{writes.sources++;throw Error('Unexpected read')}};
const lens={id:'lens',name:'Opening',enabled:true,scope:'node',mode:'style',expression:'node.kind == "note"',style:{node:{textColor:'#abcdef'}}};
const base={index,revision:0,value:{...M.EMPTY_PLEX_FILTER,value:'retained filter'},onChange:()=>writes.filter++,lenses:[lens],onLensesChange:()=>{writes.lenses++;return{refreshPending:false}},layoutMode:'keep',onLayoutModeChange:()=>{},savedLensesReflow:false,onSavedLensesReflowChange:()=>{},showSiblings:false,onShowSiblingsChange:()=>{},visibility:{},onVisibilityChange:()=>writes.settings++,sortOrder:'name-asc',onSortOrderChange:()=>{},translate:t};
const mount=(owner,doc=document,extra={})=>{
 const container=doc.createElement('div');container.className='kplex-app';container.style.cssText='width:390px;min-height:500px';doc.body.append(container);
 const style=doc.createElement('style');style.textContent=${JSON.stringify(readFileSync('styles.css','utf8'))};doc.head.append(style);
 const root=M.createRoot(container),props={...base,viewSession:owner,...extra};
 function Shell(){R.useSyncExternalStore(owner.subscribe,owner.getSnapshot);return R.createElement(M.PlexFilter,props)}
 const render=()=>flushSync(()=>root.render(R.createElement(Shell)));render();
 const open=()=>flushSync(()=>container.querySelector('.kplex-filter-trigger').click());
 const panel=()=>doc.querySelector('.kplex-filter-panel'),select=()=>panel()?.querySelector('.kplex-view-selector select');
 const change=async id=>{flushSync(()=>{select().value=id;select().dispatchEvent(new doc.defaultView.Event('change',{bubbles:true}))});await waitFor(()=>!select().disabled);};
 return{container,root,open,panel,select,change,render,props,close:()=>{flushSync(()=>root.unmount());container.remove();style.remove()}};
};
`;
const scenario=body=>colorEditorScenario(`(async()=>{${initialize}\n${body}\nreturn true})()`);

test('Views and lenses presents twelve ordered visibility controls with independent attachment groups',async()=>{
 assert.equal(await scenario(`
 const owner=session('a',M.builtInPlexViews),ui=mount(owner);ui.open();await waitFor(ui.panel);
 const rows=[...ui.panel().querySelectorAll('.kplex-filter-visibility-grid label')];
 equal(rows.map(row=>row.textContent.trim()),['Markdown','Tags','Folders','Web links','Placeholders','Documents','Images','Audio & video','Other attachments','Inferred','Siblings','Cross-links'],'Exact twelve-toggle order');
 equal(rows.map(row=>row.querySelector('input')?.type),Array(12).fill('checkbox'),'Every option has its own checkbox');
 ui.close();
 `),true);
});

test('a one-definition panel shows labelled disabled Compass and no test definitions',async()=>{
 assert.equal(await scenario(`
 const owner=session('a',new M.PlexViewRegistry([M.classicViewDefinition])),ui=mount(owner);ui.open();await waitFor(ui.select);
 equal([...ui.select().options].map(option=>[option.value,option.textContent]),[['classic','Compass']],'Production options');
 check(ui.select().disabled,'Single option remains visible and disabled');
 check(ui.panel().querySelector('label[for="'+ui.select().id+'"]')?.textContent==='Canvas viewCompass','Label names the native select');
 check(ui.panel().querySelector('.kplex-filter-section')?.classList.contains('kplex-view-selector'),'Selector comes before filters');
 equal(ui.container.querySelector('.kplex-filter-trigger').getAttribute('aria-label'),'Views and lenses','Trigger accessible name');
 equal(ui.panel().querySelector('.kplex-filter-panel-header span').textContent,'Views and lenses','Panel title');
 check(!ui.panel().textContent.includes('Probe alpha'),'Test definition is absent from production registry');
 equal(writes,{a:0,b:0,lenses:0,filter:0,settings:0,sources:0},'Opening has no write/acquisition');ui.close();
 `),true);
});

test('Exploration Canvas disables filter choices for automatically arranged areas',async()=>{
 assert.equal(await scenario(`
 const owner=session('a',M.builtInPlexViews),ui=mount(owner,document,{showSiblings:true,layoutMode:'reflow',savedLensesReflow:true,
  onVisibilitySet:async()=>{},onLayoutModeChange:()=>{writes.settings++},onSortOrderChange:()=>{writes.settings++}});
 ui.open();await waitFor(ui.select);await ui.change('elastic');
 const panel=ui.panel();
 const row=label=>[...panel.querySelectorAll('label')].find(item=>item.querySelector('span')?.textContent===t(label))?.querySelector('input');
 const sort=panel.querySelector('label > select')?.querySelector('option[value="name-asc"]')?.parentElement
   ?? [...panel.querySelectorAll('select')].find(element=>element.querySelector('option[value="name-asc"]'));
 check(sort?.disabled,'Sort within zone is unavailable');
 check(row('filter.siblings')?.disabled&&!row('filter.siblings').checked,'Siblings are unavailable');
 check(row('filter.reflow')?.disabled&&!row('filter.reflow').checked,'Reflow is unavailable');
 const savedReflow=()=>[...ui.panel().querySelectorAll('input[type="checkbox"]')].find(input=>input.getAttribute('aria-label')===t('filter.savedLensesReflow'));
 check(savedReflow()?.disabled&&!savedReflow().checked,'Saved lens reflow is unavailable in saved positions');
 check(row('filter.crossLinks')&&!row('filter.crossLinks').disabled,'Cross-link visibility still applies');
 check(row('filter.visibilityMarkdown')&&!row('filter.visibilityMarkdown').disabled,'Markdown visibility still applies');
 await ui.change('classic');
 check(!sort.disabled&&!row('filter.siblings').disabled&&row('filter.siblings').checked&&!row('filter.reflow').disabled&&row('filter.reflow').checked,'Returning restores both existing filter choices');
 check(!savedReflow().disabled&&savedReflow().checked,'Returning restores the saved Reflow preference');
 equal(writes.settings,0,'Changing views did not write filter settings');ui.close();
 `),true);
});

test('the Graph Lenses Reflow switch submits independently of the temporary Quick lens', async () => {
 assert.equal(await scenario(`
 const owner=session('a',M.builtInPlexViews);let saved=0,quick=0;
 const ui=mount(owner,document,{onSavedLensesReflowChange:()=>saved++,onLayoutModeChange:()=>quick++});
 ui.open();await waitFor(ui.panel);
 const checkbox=key=>[...ui.panel().querySelectorAll('input[type="checkbox"]')].find(input=>input.getAttribute('aria-label')===t(key));
 const savedOption=checkbox('filter.savedLensesReflow'),quickOption=checkbox('filter.reflowAria');
 check(savedOption.closest('fieldset')&&!quickOption.closest('fieldset'),'Controls belong to separate lens sections');
 for(const option of [savedOption,quickOption]){
  const label=option.closest('label'),caption=label.firstElementChild.getBoundingClientRect(),toggle=label.lastElementChild.getBoundingClientRect();
  check(caption.right<toggle.left&&caption.top<toggle.bottom&&toggle.top<caption.bottom,'Both switches keep their captions beside the control');
 }
 savedOption.click();equal([saved,quick],[1,0],'Saved choice uses its own writer');
 ui.props.savedLensesReflow=true;ui.render();
 check(savedOption.checked&&!quickOption.checked,'Restored saved choice leaves Quick lens unchanged');
 quickOption.click();equal([saved,quick],[1,1],'Quick choice stays local');
 ui.close();
 `),true);
});

test('production selection exposes localized Compass, Mind Map, Facets and Exploration Canvas definitions',async()=>{
 assert.equal(await scenario(`
 const owner=session('a',M.builtInPlexViews),ui=mount(owner);ui.open();await waitFor(ui.select);
 equal([...ui.select().options].map(option=>[option.value,option.textContent]),[['classic','Compass'],['mindmap','Mind Map'],['wuxing','Facets'],['elastic','Exploration Canvas']],'Production definitions only');
 check(!ui.select().disabled,'Implemented second production definition enables selection');await ui.change('mindmap');
 check(ui.select().value==='mindmap'&&owner.definition.navigation==='rooted'&&owner.definition.editorHosting==='occurrence','Actual selected Mind Map contract');
 equal([writes.sources,writes.lenses,writes.filter,writes.settings],[0,0,0,0],'Registration/selection alone never acquires or mutates shared owners');ui.close();
 `),true);
});

test('Compass and Mind Map selection and rooted intent restore independently in two owning documents',async()=>{
 assert.equal(await scenario(`
 const a=session('a',M.builtInPlexViews),b=session('b',M.builtInPlexViews),iframe=document.createElement('iframe');document.body.append(iframe);
 await new Promise(resolve=>setTimeout(resolve,20));const first=mount(a),second=mount(b,iframe.contentDocument);first.open();second.open();await waitFor(()=>first.select()&&second.select());
 await first.change('mindmap');a.setRoot('R');second.select().focus();equal([first.select().value,second.select().value],['mindmap','classic'],'Focused second document cannot steal first session');
 const state=[structuredClone(a.getState()),structuredClone(b.getState())],restoredA=session('a',M.builtInPlexViews),restoredB=session('b',M.builtInPlexViews);restoredA.restore(state[0]);restoredB.restore(state[1]);
 equal([restoredA.definition.id,restoredA.layoutRoot('C'),restoredB.definition.id],['mindmap','R','classic'],'Independent choice and root restoration');
 equal([writes.sources,writes.lenses,writes.filter,writes.settings],[0,0,0,0],'Selector and restoration perform no acquisition/global mutation');
 first.close();second.close();restoredA.dispose();restoredB.dispose();iframe.remove();
 `),true);
});

test('returning from Compass uses the opening canvas current attention rather than a stale Mind Map root',async()=>{
 assert.equal(await scenario(`
 let attention='First',otherAttention='Other';const a=new M.PlexViewSession(M.builtInPlexViews,()=>writes.a++,()=>attention),b=new M.PlexViewSession(M.builtInPlexViews,()=>writes.b++,()=>otherAttention);
 const first=mount(a);first.open();await waitFor(first.select);await first.change('mindmap');equal(a.layoutRoot('unused'),'First','First entry uses own current note');a.setRoot('Old-map');
 await first.change('classic');attention='Current-compass';b.select('mindmap');await first.change('mindmap');
 equal([first.select().value,a.layoutRoot('unused'),b.layoutRoot('unused')],['mindmap','Current-compass','Other'],'Explicit view selection cannot restore an unrelated old root or target globally active canvas');
 equal([writes.sources,writes.lenses,writes.filter,writes.settings],[0,0,0,0],'Entry root is session intent without source/global mutation');first.close();b.dispose();
 `),true);
});

test('selection is registry populated, session owned, restorable and safe for unavailable saved IDs',async()=>{
 assert.equal(await scenario(`
 const a=session('a',registry),b=session('b',registry),first=mount(a);first.open();await waitFor(first.select);
 equal([...first.select().options].map(option=>option.value),['classic','test.alpha','test.beta','test.blocked'],'Compass first and registry order');
 await first.change('test.alpha');check(first.select().value==='test.alpha'&&a.definition===alpha&&b.definition.id==='classic','Owner-only selection');
 b.select('test.beta');check(first.select().value==='test.alpha','Another canvas publication cannot retarget the opening owner');
 const savedA=JSON.parse(JSON.stringify(a.getState())),savedB=JSON.parse(JSON.stringify(b.getState())),restoredA=session('a',registry),restoredB=session('b',registry);
 restoredA.restore(savedA);restoredB.restore(savedB);equal([restoredA.definition.id,restoredB.definition.id],['test.alpha','test.beta'],'Independent native workspace payloads');
 const unknown=session('a',registry);unknown.restore({version:1,id:'future.view',states:{'future.view':{retained:true}}});const future=mount(unknown);first.close();future.open();await waitFor(future.select);
 check(future.select().value==='classic','Unknown view renders actual fallback');equal(unknown.getState().states['future.view'],{retained:true},'Future state preserved');
 equal([writes.lenses,writes.filter,writes.settings,writes.sources],[0,0,0,0],'Switch/restoration has no global effects');future.close();
 `),true);
});

test('incompatible and retired submissions reflect actual selection and explain rejection',async()=>{
 assert.equal(await scenario(`
 const a=session('a',registry),ui=mount(a);ui.open();await waitFor(ui.select);await ui.change('test.alpha');const release=a.retainEditor();
 await ui.change('test.blocked');check(a.definition===alpha&&ui.select().value==='test.alpha','Rejected transition must not look selected');
 check(ui.panel().querySelector('[role=status]')?.textContent===t('view.editorTransitionBlocked'),'Editor restriction explained');
 await ui.change('test.blocked');check(ui.select().value==='test.alpha','Repeated rejection restores DOM even without a new state render');
 release();await ui.change('test.blocked');check(a.definition===blocked&&ui.select().value==='test.blocked','Eligibility rechecked at submission');
 a.dispose();await ui.change('classic');check(a.definition===blocked&&ui.select().value==='test.blocked','Retired owner cannot change');
 check(ui.panel().querySelector('[role=status]')?.textContent===t('view.unavailable'),'Retirement explained');ui.close();
 `),true);
});

test('compatible switching retains the mounted panel, filters, unsaved lens draft and color/save safeguards',async()=>{
 assert.equal(await scenario(`
 const a=session('a',registry);let child,retired=0,reject,calls=0;
 const ui=mount(a,document,{onLensesChange:()=>{calls++;return new Promise((resolve,no)=>reject=no)},onEditColor:request=>{child=request;const element=createDiv();document.body.append(element);return{element,retire:()=>{retired++;element.remove()}}}});
 ui.open();await waitFor(ui.select);flushSync(()=>ui.panel().querySelector('.kplex-lens-main').click());
 const panel=ui.panel(),editor=panel.querySelector('.kplex-lens-editor'),name=editor.querySelector('input');
 Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(name,'Unsaved lens');flushSync(()=>name.dispatchEvent(new Event('input',{bubbles:true})));
 flushSync(()=>[...panel.querySelectorAll('.kplex-lens-style-grid button')].at(-1).click());check(child,'Existing color port opened');
 await ui.change('test.alpha');check(ui.panel()===panel&&panel.querySelector('.kplex-lens-editor')===editor&&name.value==='Unsaved lens','Compatible switch discarded panel/draft');
 check(retired===0&&child.apply('#112233'),'Compatible switch retired a valid color draft');
 const save=[...panel.querySelectorAll('.kplex-lens-editor-actions button')].find(button=>button.textContent==='Save lens');flushSync(()=>save.click());await ui.change('test.beta');flushSync(()=>save.click());
 check(calls===1&&panel.querySelector('.kplex-lens-fields').disabled&&!child.apply('#445566'),'Pending save safeguards survive switching');
 reject(Error('Expected owned storage fault'));await waitFor(()=>!panel.querySelector('.kplex-lens-fields').disabled);
 check(ui.panel()===panel&&name.value==='Unsaved lens','Failed save lost draft after switching');
 equal([writes.lenses,writes.filter,writes.settings,writes.sources],[0,0,0,0],'View changes did not mutate lenses/filter/settings or acquire data');
 ui.close();check(retired>0&&!panel.isConnected,'Teardown releases existing panel/color lifetime');
 `),true);
});

test('two canvas panels retain owning-document and session identity across focus changes in a narrow popout',async()=>{
 assert.equal(await scenario(`
 const a=session('a',registry),b=session('b',registry),iframe=document.createElement('iframe');iframe.style.cssText='width:390px;height:844px';document.body.append(iframe);
 await new Promise(resolve=>setTimeout(resolve,20));const doc=iframe.contentDocument;
 const first=mount(a),second=mount(b,doc);first.open();second.open();await waitFor(()=>first.select()&&second.select());
 check(first.panel().ownerDocument===document&&second.panel().ownerDocument===doc,'Portal follows opening document');
 second.select().focus();check(doc.activeElement===second.select(),'Native select receives owning-document keyboard focus');await first.change('test.alpha');
 equal([first.select().value,second.select().value],['test.alpha','classic'],'Focused popout does not steal main selection');
 first.select().focus();await second.change('test.beta');equal([a.definition.id,b.definition.id],['test.alpha','test.beta'],'Focused main does not steal popout selection');
 check(second.select().getBoundingClientRect().width>100&&second.select().getBoundingClientRect().right<=doc.defaultView.innerWidth,'Narrow native select fits');
 check(first.panel().querySelector('label[for="'+first.select().id+'"]')&&second.panel().querySelector('label[for="'+second.select().id+'"]'),'Each document has its own accessible label');
 equal([writes.lenses,writes.filter,writes.settings,writes.sources],[0,0,0,0],'Cross-document switching adds no unrelated work');
 first.close();check(second.panel()?.isConnected,'One canvas teardown cannot close the other panel');second.close();iframe.remove();
 `),true);
});


test('production registry exposes the four production definitions through the same captured selector',async()=>{
 assert.equal(await scenario(`
 const owner=session('a',M.builtInPlexViews),ui=mount(owner);ui.open();await waitFor(ui.select);
 equal([...ui.select().options].map(option=>[option.value,option.textContent]),[['classic','Compass'],['mindmap','Mind Map'],['wuxing','Facets'],['elastic','Exploration Canvas']],'Production registry options');
 check(!ui.select().disabled,'Implemented definitions selectable');await ui.change('wuxing');check(owner.definition.id==='wuxing','Captured owner selects Facets');await ui.change('elastic');check(owner.definition.id==='elastic'&&owner.definition.capabilities.document===true,'Captured owner selects Exploration Canvas');ui.close();
 `),true);
});
