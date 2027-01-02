/**
 * Compiled canvas-menu routing. Alpha/source, pending Save and retirement contracts live in color-editors.test.mjs. Finite Obsidian component
 * doubles observe callbacks/lifetimes only; installed typings, production build and the native lane
 * remain authoritative for real Menu, Modal and ColorComponent behavior.
 */
import assert from 'node:assert/strict';
import {build} from 'esbuild';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import test from 'node:test';
const dir=mkdtempSync(join(tmpdir(),'kplex-canvas-menu-'));
process.on('exit',/** Retire only this suite's emitted fixture. */()=>rmSync(dir,{recursive:true,force:true}));
const stub=join(dir,'obsidian.cjs');
writeFileSync(stub,`exports.Menu=class{
 items=[];selected=-1;shown=true;
 setUseNativeMenu(value){this.useNativeMenu=value;}
 addItem(cb){const menu=this;const item={menu,setTitle(v){this.title=v;return this},setIcon(v){this.icon=v;return this},setChecked(v){this.checked=v;return this},setDisabled(v){this.disabled=v;return this},setIsLabel(v){this.isLabel=v;return this},onClick(v){this.click=v;return this},handleEvent(event){if(!this.disabled)menu.runItemAction(this,event,this.click)}};if(exports.Menu.nativeSubmenus)item.setSubmenu=function(){if(!this.submenu){this.submenu=new exports.Menu();this.submenu.ownerItem=this;}return this.submenu;};this.items.push(item);cb(item)}
 addSeparator(){this.items.push({separator:true})}
 hide(){this.shown=false;}
 runItemAction(row,event,action){action?.(event);this.hide();for(let menu=this.ownerItem?.menu;menu;menu=menu.ownerItem?.menu)menu.hide();}
 onEnter(event){this.items[this.selected]?.handleEvent?.(event);this.hide();return false;}
};
exports.getAllTags=cache=>cache.tags;
`);
await build({stdin:{resolveDir:process.cwd(),contents:`export * from './src/ui/plexContextMenu';export * from './src/lens/AutoLens';export {GraphPredicateEngine} from './src/core/plex/predicate';export {GraphPredicateEngine as HostPredicateEngine} from './src/lens/GraphPredicate';export {createAutoLensTagReader} from './src/adapters/obsidian/autoLensTags';export {ontologyConfiguration} from './src/core/contracts/ontologyConfiguration';export{Menu}from'obsidian';`},outfile:join(dir,'suite.cjs'),bundle:true,platform:'node',format:'cjs',alias:{obsidian:stub}});
const{createPlexContextMenu,Menu,autoLensCatalog,matchesAutoLensOntology,compileAutoLens,isAutoLensActive,EMPTY_AUTO_LENS,GraphPredicateEngine,HostPredicateEngine,createAutoLensTagReader,ontologyConfiguration}=(await import(pathToFileURL(join(dir,'suite.cjs')))).default;

test('Autolens keeps tagged chapters hidden through a sparse graph publication',()=>{
  const path='Chapters/Tagged.md';
  const file={path,extension:'md',stat:{mtime:1}};
  let currentFile=file;
  let cache={tags:['#chapter']};
  const app={vault:{getFileByPath:()=>currentFile},metadataCache:{getFileCache:()=>cache}};
  const readTags=createAutoLensTagReader(app);
  const engine=new HostPredicateEngine(app,readTags);
  const predicate=compileAutoLens(null,{...EMPTY_AUTO_LENS,tags:new Set()});
  const page={path,file,aliases:[],tags:['#chapter']};
  const sparse={...page,tags:[]};
  const matches=candidate=>engine.matches(predicate,{node:{page:candidate}});

  assert.equal(matches(page),false);
  assert.equal(matches(sparse),false);
  assert.deepEqual(autoLensCatalog([sparse],[],undefined,readTags).tags,[['chapter','#chapter']]);
  cache=null;
  assert.equal(matches(sparse),false,'a temporary metadata gap keeps the exact file’s last observed tags');
  cache={tags:[]};
  assert.equal(matches(sparse),true,'an observed removal of the last tag is applied');
  currentFile={...file};
  cache={tags:['#other']};
  assert.equal(matches(sparse),true,'a replacement file does not lend tags to an old occurrence');
  assert.equal(matches({...sparse,file:currentFile}),false);
});

test('desktop canvas menu routes settings/display/playback/background and ends with support',/** Checked states belong to the caller and support is invoked synchronously. */()=>{
 const calls=[];const menu=createPlexContextMenu({translate:key=>key,zen:true,fullscreen:false,fullscreenAvailable:true,runAction:id=>calls.push(id),reportBug:()=>calls.push('report'),breadcrumbsAvailable:true,publishAvailable:true});
 const items=menu.items.filter(item=>!item.separator);
 assert.deepEqual(items.map(item=>item.title),['actions.view.wander.start','export.menu','export.canvasMarkdown','export.canvasImage','export.breadcrumbsMarkdown','publish.command','actions.canvasSettings','actions.canvasZen','actions.canvasFullscreen','actions.canvasBackground','support.reportTitle']);
 assert.equal(items.find(item=>item.title==='actions.canvasZen').checked,true);assert.equal(items.find(item=>item.title==='actions.canvasFullscreen').checked,false);assert.equal(menu.items.at(-2).separator,true);
 items.filter(item=>item.click).forEach(item=>item.click());assert.deepEqual(calls,['view.wander.start','view.export.markdown','view.export.image','view.export.breadcrumbs','view.publish.open','view.settings.open','view.zen.toggle','view.fullscreen.toggle','view.appearance.background','report']);
});

test('unavailable fullscreen is omitted without hiding other canvas actions',/** Mobile retains every supported operation and independent Zen state. */()=>{
 const menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:true,fullscreenAvailable:false,runAction(){},reportBug(){}});
 assert.equal(menu.items.some(item=>item.title==='actions.canvasFullscreen'),false);assert.equal(menu.items.find(item=>item.title==='actions.canvasZen').checked,false);assert.equal(menu.items.at(-1).title,'support.reportTitle');
 assert.equal(menu.items.some(item=>item.title==='publish.command'),false);
});

test('Read-only is checked and toggled through its owning canvas menu', () => {
 const checked = {first: false, second: false};
 const build = id => createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,
   runAction(){},reportBug(){},readOnly:{active:checked[id],toggle:()=>{checked[id]=!checked[id];}}})
   .items.find(item=>item.title==='vaultPolicy.readOnly');
 assert.equal(build('first').checked,false);
 build('first').click();
 assert.equal(build('first').checked,true);
 assert.equal(build('second').checked,false);
 build('first').click();
 assert.equal(build('first').checked,false);
});

test('Sort, saved lenses and Autolens dispatch to the view that opened the menu', () => {
 Menu.nativeSubmenus=true;
 try {
  const calls=[];
  let live=true;
  const options={sort:'note-type-asc',setSort:order=>calls.push(order),
   lenses:[{id:'one',name:'One',enabled:true},{id:'two',name:'Two',enabled:false}],lensesReadOnly:false,
   setLensEnabled:async(id,enabled)=>calls.push([id,enabled]),autoLens:{tags:new Set(['books']),kinds:null,ontology:null},
   setAutoLens:(key,selection)=>calls.push([key,selection&&[...selection]])};
  const catalog={tags:[['books','#books'],['media','#media']],ontology:[['inferred',''],['ontology:cites','Cites']]};
  const menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,
   runAction(){},reportBug(){},graphViewMenu:options,autoLensCatalog:catalog,current:()=>live});
  const find=(menu,title)=>menu.items.find(item=>item.title?.replace(/^✓ /,'')===title);
  const sort=find(menu,'filter.sortMenu').submenu,lenses=find(menu,'filter.graphLenses').submenu;
  assert.equal(find(sort,'filter.sortNoteTypeAsc').checked,true);
  find(sort,'filter.sortNoteTypeDesc').click();
  find(lenses,'Two').click();
  find(lenses,'visibility.disableAll').click();
  const auto=find(lenses,'filter.autoLens').submenu,tags=find(auto,'filter.visibilityTags').submenu;
  assert.equal(find(tags,'#media').checked,false);
  find(tags,'filter.autoLensInvert').click();
  const ontology=find(auto,'node.gateAnalytics.ontologyHeading').submenu;
  find(ontology,'node.gateAnalytics.inferred').click();
  live=false;
  find(lenses,'visibility.enableAll').click();
  find(tags,'filter.autoLensSelectAll').click();
  assert.deepEqual(calls,['note-type-desc',['two',true],[null,false],['tags',['media']],['ontology',['ontology:cites']]]);
 } finally {Menu.nativeSubmenus=false;}
});

test('Autolens lists represented tags and ontology without inventing fields for structural edges', () => {
 const relationships=[{relationType:1,typeDefinition:'Cites, Supports'},{relationType:2},{relationType:1,typeDefinition:'tag-tree'}];
 const catalog=autoLensCatalog([
  {path:'tag:#',tags:[],isTag:true},
  {path:'read.md',tags:['#Books/Sci-fi','#Research'],isTag:false},
  {path:'tag:research',tags:[],isTag:true},
 ],relationships);
 assert.deepEqual(catalog.tags.map(([key])=>key),['books/sci-fi','research']);
 assert.deepEqual(catalog.ontology.map(([key])=>key),['inferred','ontology:cites','ontology:supports']);
 const selected=new Set(['ontology:supports']);
 assert.equal(matchesAutoLensOntology(selected,relationships[0]),true);
 assert.equal(matchesAutoLensOntology(selected,relationships[1]),false);
 assert.equal(matchesAutoLensOntology(selected,relationships[2]),true);
});

test('Autolens tag selection keeps untagged notes and composes with the node-type filter', () => {
 const engine=new GraphPredicateEngine(), selection={...EMPTY_AUTO_LENS,tags:new Set(['kept'])};
 const matches=(options,node)=>engine.matches(compileAutoLens(null,options),{node:{node},edge:{relationType:2}});
 assert.equal(matches(selection,{kind:'document',tags:[]}),true);
 assert.equal(matches(selection,{kind:'document',tags:['#removed']}),false);
 assert.equal(matches(selection,{kind:'document',tags:['#Kept','#removed']}),true);
 assert.equal(matches(selection,{kind:'tag',path:'tag:removed',tags:[]}),false);
 assert.equal(matches({...selection,tags:new Set()},{kind:'document',tags:[]}),true);
 assert.equal(matches({...selection,kinds:new Set()},{kind:'document',tags:[]}),false);
 assert.equal(isAutoLensActive(EMPTY_AUTO_LENS),false);
 assert.equal(isAutoLensActive(selection),true);
 assert.equal(isAutoLensActive({...EMPTY_AUTO_LENS,ontology:new Set(['inferred'])}),true);
});

test('Autolens makes configured reciprocal fields one choice even when only one side is visible', () => {
 const {pairs}=ontologyConfiguration({ontologyPairingVersion:1,hierarchy:{parents:[],children:['Children / Parent'],leftFriends:[],rightFriends:[],previous:[],next:[],hidden:[],exclusions:[]}});
 const child={relationType:1,typeDefinition:'children'}, parent={relationType:1,typeDefinition:'PARENT'};
 const unpaired={relationType:1,typeDefinition:'Cites'};
 const catalog=autoLensCatalog([],[child,parent,unpaired],pairs).ontology;
 assert.deepEqual(catalog.map(([,label])=>label),['Children / Parent','Cites']);
 const [pair,other]=catalog;
 assert.deepEqual(autoLensCatalog([],[parent],pairs).ontology,[pair]);
 assert.equal(matchesAutoLensOntology(new Set([pair[0]]),child,pairs),true);
 assert.equal(matchesAutoLensOntology(new Set([pair[0]]),parent,pairs),true);
 assert.equal(matchesAutoLensOntology(new Set([other[0]]),child,pairs),false);
 assert.equal(matchesAutoLensOntology(new Set([other[0]]),parent,pairs),false);
 const combined={relationType:1,typeDefinition:'Parent, Cites'};
 assert.equal(matchesAutoLensOntology(new Set([other[0]]),combined,pairs),true);
});

test('Visibility groups the twelve current flags and the shared bulk actions', () => {
 Menu.nativeSubmenus=true;
 try {
  const calls=[];
  const menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,
   runAction(){},reportBug(){},
   visibility:{values:{showPageNodes:true,showAttachments:true,showImageAttachments:false,renderSiblings:true,showCrossLinks:false},
    set:async(enabled,key)=>calls.push(key??enabled)}});
  const items=menu.items.find(row=>row.title==='filter.visibility').submenu.items.filter(row=>!row.separator);
  assert.equal(items.length,14);
  const checked=Object.fromEntries(items.slice(2).map(row=>[row.title,row.checked]));
  assert.equal(checked['filter.visibilityMarkdown'],true);
  assert.equal(checked['filter.visibilityDocuments'],true);
  assert.equal(checked['filter.visibilityImages'],false);
  assert.equal(checked['filter.siblings'],true);
  assert.equal(checked['filter.crossLinks'],false);
  for (const label of ['visibility.enableAll','visibility.disableAll','filter.visibilityImages','filter.siblings','filter.crossLinks'])
   items.find(row=>row.title===label).click();
  assert.deepEqual(calls,[true,false,'showImageAttachments','renderSiblings','showCrossLinks']);
 } finally {Menu.nativeSubmenus=false;}
});

test('Visibility offers a theme label toggle independently of bulk visibility', () => {
 for (const native of [true,false]) {
  Menu.nativeSubmenus=native;
  try {
   const calls=[];
   const make=(checked,disabled=false)=>createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,
    runAction(){},reportBug(){},
    visibility:{values:{showPageNodes:true},set:async(enabled,key)=>calls.push(key??enabled),
     relationshipLabels:{checked,disabled,set:async()=>calls.push("relationship labels")}}});
   const items=menu=>native?menu.items.find(row=>row.title==='filter.visibility').submenu.items:menu.items;
   const title='settings.ui.show.relationship.labels';
   const enabled=items(make(true));
   const labels=enabled.find(item=>item.title===title);
   assert.equal(labels.checked,true);
   assert.equal(labels.disabled,false);
   enabled.find(item=>item.title==='visibility.disableAll').click();
   assert.deepEqual(calls,[false]);
   labels.click();
   assert.deepEqual(calls,[false,"relationship labels"]);
   assert.equal(items(make(false)).find(item=>item.title===title).checked,false);
   const unavailable=items(make(true,true)).find(item=>item.title===title);
   assert.equal(unavailable.checked,true);
   assert.equal(unavailable.disabled,true);
   unavailable.click();
   assert.deepEqual(calls,[false,"relationship labels"]);
  } finally {Menu.nativeSubmenus=false;}
 }
});

test('document canvas visibility disables siblings and keeps bulk changes scoped', () => {
 Menu.nativeSubmenus=true;
 try {
  const calls=[];
  const values={showPageNodes:true,showTagNodes:true,showFolderNodes:true,showURLNodes:true,showVirtualNodes:true,
    showAttachments:true,showDocumentAttachments:true,showImageAttachments:true,showMediaAttachments:true,
    showOtherAttachments:true,showInferredNodes:true,showCrossLinks:true,renderSiblings:false};
  const menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,
   runAction(){},reportBug(){},
   visibility:{values,fixedDocumentLayout:true,set:async(enabled,key)=>calls.push(key??enabled)}});
  const items=menu.items.find(row=>row.title==='filter.visibility').submenu.items;
  const siblings=items.find(row=>row.title==='filter.siblings');
  assert(siblings.disabled);
  assert(items.find(row=>row.title==='visibility.enableAll').disabled,'Siblings do not make a scoped bulk Enable all necessary');
  siblings.click();
  items.find(row=>row.title==='filter.crossLinks').click();
  assert.deepEqual(calls,['showCrossLinks']);
 } finally {Menu.nativeSubmenus=false;}
});

test('multi-select menu rows stay open across clicks and Enter and show the latest selection', async () => {
 Menu.nativeSubmenus=true;
 try {
  const visibilityWrites=[], lensWrites=[], selections=[];
  let release;
  const held=new Promise(resolve=>{release=resolve;});
  const menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,
   runAction(){},reportBug(){},current:()=>true,
   visibility:{values:{showPageNodes:true},set:async(...intent)=>{visibilityWrites.push(intent);await held;}},
   graphViewMenu:{sort:'name-asc',setSort(){},lensesReadOnly:false,lenses:[{id:'one',name:'One',enabled:true}],
    setLensEnabled:async(...intent)=>{lensWrites.push(intent);await held;},autoLens:EMPTY_AUTO_LENS,
    setAutoLens:(key,value)=>selections.push([key,value&&[...value]])},
   autoLensCatalog:{tags:[['books','#books'],['media','#media']],ontology:[]}});
  const find=(group,title)=>group.items.find(row=>row.title?.replace(/^\u2713 /,'')===title);
  const visibility=find(menu,'filter.visibility').submenu;
  const event={preventDefault(){}};
  const press=(group,title)=>{group.selected=group.items.indexOf(find(group,title));group.onEnter(event);};
  find(visibility,'visibility.disableAll').handleEvent(event);
  press(visibility,'filter.visibilityImages');
  assert.equal(find(visibility,'filter.visibilityImages').checked,true);
  assert.equal(find(visibility,'filter.visibilityDocuments').checked,false);
  press(visibility,'filter.visibilityImages');
  assert.equal(find(visibility,'filter.visibilityImages').checked,false);
  assert.equal(visibility.shown,true);
  assert.deepEqual(visibilityWrites,[[false,undefined],[true,'showImageAttachments'],[false,'showImageAttachments']]);

  const lenses=find(menu,'filter.graphLenses').submenu;
  find(lenses,'One').handleEvent(event);
  assert.equal(find(lenses,'One').checked,false);
  press(lenses,'visibility.enableAll');
  assert.equal(find(lenses,'One').checked,true);
  assert.deepEqual(lensWrites,[['one',false],[null,true]]);

  const autolens=find(lenses,'filter.autoLens');
  const category=find(autolens.submenu,'filter.visibilityTags'), tags=category.submenu;
  find(tags,'#books').handleEvent(event);
  assert.equal(find(tags,'#books').checked,false);
  assert.match(category.title,/^\u2713 /);
  press(tags,'#media');
  assert.equal(find(tags,'#media').checked,false);
  press(tags,'filter.autoLensSelectAll');
  assert.equal(find(tags,'#books').checked,true);
  assert.equal(find(tags,'#media').checked,true);
  assert.deepEqual(selections,[['tags',['media']],['tags',[]],['tags',null]]);
  assert.equal(category.title,'filter.visibilityTags');
  assert.equal(autolens.title,'filter.autoLens');
  for (const group of [menu,visibility,lenses,autolens.submenu,tags]) {
   assert.equal(group.shown,true);
   assert.equal(group.useNativeMenu,false);
  }
  const sort=find(menu,'filter.sortMenu').submenu;
  find(sort,'filter.sortNoteTypeAsc').handleEvent(event);
  assert.equal(menu.shown,false,'Single-choice commands retain their normal dismissal');
  release();
  await held;
 } finally {Menu.nativeSubmenus=false;}
});

test('View submenu renders current view and subview checks through native menus and the flat fallback',async()=>{
 for(const native of [false,true]){
  Menu.nativeSubmenus=native;
  try{
   let choices=0;
   const menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,runAction(){},reportBug(){},
    views:[{id:'plain',kind:'action',label:{literal:'Plain view'},enabled:true,checked:false,command:{run:async()=>({status:'completed'})}},
     {id:'plugin',kind:'submenu',label:{literal:'Plugin view'},checked:true,enabled:true,items:[
      {id:'subview',kind:'action',label:{literal:'Subview'},enabled:true,checked:true,command:{run:async()=>{choices++;return{status:'completed'}}}},
     ]}]});
   const group=native?menu.items.find(row=>row.title==='view.menu').submenu.items:menu.items;
   const parent=group.find(row=>row.title===(native?'✓ Plugin view':'Plugin view'));assert.equal(parent.checked,native?null:true);
   const selected=(native?parent.submenu.items:group).find(row=>row.title==='Subview');assert.equal(selected.checked,true);
   selected.click();await Promise.resolve();assert.equal(choices,1);assert.equal(menu.items.at(-1).title,'support.reportTitle');
  }finally{Menu.nativeSubmenus=false;}
 }
});

/** Reproduce the installed Obsidian conversion before Electron builds the OS menu. Boolean
 * checked values force checkbox type, overriding a parent item's otherwise valid submenu. */
function nativeTemplate(menu){return menu.items.map(/** Retain only the fields relevant to host menu typing. */ item=>item.separator?{type:'separator'}:{
 label:item.title,type:typeof item.checked==='boolean'?'checkbox':undefined,checked:item.checked,
 ...(item.submenu?{submenu:nativeTemplate(item.submenu)}:{}),
})}

test('selected and unselected view parents survive native template conversion as submenus',()=>{
 Menu.nativeSubmenus=true;
 try{
  for(const checked of [false,true]){
   const menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,runAction(){},reportBug(){},
    views:[{id:'plugin',kind:'submenu',label:{literal:'Plugin view'},checked,enabled:true,items:[
     {id:'preset',kind:'action',label:{literal:'Preset'},checked,enabled:true,command:{run:async()=>({status:'completed'})}},
    ]}]});
   const view=nativeTemplate(menu).find(row=>row.label==='view.menu').submenu[0];
   assert.equal(view.label,checked?'✓ Plugin view':'Plugin view');assert.equal(view.type,undefined,'A submenu parent must never become a checkbox');
   assert.equal(view.checked,null);assert.equal(view.submenu.length,1);assert.equal(view.submenu[0].type,'checkbox');assert.equal(view.submenu[0].checked,checked);
  }
  const broken=new Menu();broken.addItem(item=>{item.setTitle('Broken').setChecked(false);item.setSubmenu().addItem(child=>child.setTitle('Child'))});
  assert.equal(nativeTemplate(broken)[0].type,'checkbox','Negative control reproduces the original native type collision');
 }finally{Menu.nativeSubmenus=false;}
});

test('registered native submenu fallback preserves common items and checked/disabled contribution meaning',async()=>{
 const calls=[];const menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,runAction(){},reportBug(){},
  contributions:[{kind:'submenu',id:'presets',label:{literal:'Presets'},enabled:true,items:[
   {kind:'action',id:'one',label:{literal:'One'},checked:true,enabled:true,command:{run:async()=>{calls.push('one');return{status:'completed'}}}},
   {kind:'action',id:'two',label:{literal:'Two'},enabled:false,unavailableReason:{literal:'Not available'},command:{run:async()=>{throw Error('Disabled must not run')}}},
  ]}]});
 assert.equal(menu.items.find(item=>item.title==='Presets').isLabel,true,'Minimum host uses native flat fallback');
 const one=menu.items.find(item=>item.title==='One'),two=menu.items.find(item=>item.title==='Two — Not available');
 assert.equal(one.checked,true);assert.equal(two.disabled,true);one.click();two.click();await Promise.resolve();assert.deepEqual(calls,['one']);
 assert.equal(menu.items.at(-1).title,'support.reportTitle');assert.equal(menu.items.some(item=>item.title==='actions.canvasSettings'),true);
});

/** The native submenu groups every available export and disables empty breadcrumbs. */
test('native Export submenu includes Publish and disables empty breadcrumbs',()=>{
 Menu.nativeSubmenus=true;
 try{
  const calls=[],menu=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,runAction:id=>calls.push(id),reportBug(){},breadcrumbsAvailable:true,publishAvailable:true});
  const exports=menu.items.find(item=>item.title==='export.menu').submenu.items;
  assert.deepEqual(exports.map(item=>item.title),['export.canvasMarkdown','export.canvasImage','export.breadcrumbsMarkdown','publish.command']);
  exports.forEach(item=>item.click());assert.deepEqual(calls,['view.export.markdown','view.export.image','view.export.breadcrumbs','view.publish.open']);
  assert.equal(menu.items.some(item=>item.title==='export.canvasImage'||item.title==='publish.command'),false);
  const empty=createPlexContextMenu({translate:key=>key,zen:false,fullscreen:false,fullscreenAvailable:false,runAction:id=>calls.push(id),reportBug(){},breadcrumbsAvailable:false});
  const breadcrumbs=empty.items.find(item=>item.title==='export.menu').submenu.items[2];assert.equal(breadcrumbs.disabled,true);breadcrumbs.click();assert.equal(calls.filter(id=>id==='view.export.breadcrumbs').length,1);
 }finally{Menu.nativeSubmenus=false}
});
