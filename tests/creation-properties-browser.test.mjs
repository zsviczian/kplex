/** Actual related-node composer creation-property routing and retained-file recovery in Chromium.
 * Native metadata serialization and source identity are independently exercised by creation-properties.test.mjs. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {authoringScenario} from './support/authoring278Browser.mjs';
import {readFileSync} from 'node:fs';
import ts from 'typescript';

const nativeSource=ts.createSourceFile('creationPropertiesCases.mjs',readFileSync(new URL('../scripts/testing/obsidian/creationPropertiesCases.mjs',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true,ts.ScriptKind.JS),nativeSectionLocators=[];
/** Exercise the actual serialized driver's locator rather than duplicating native selectors in a test. */
const findNativeLocator=node=>{if(ts.isFunctionDeclaration(node)&&node.name?.text==='creationPropertyFormSections')nativeSectionLocators.push(node.getText(nativeSource));ts.forEachChild(node,findNativeLocator)};
findNativeLocator(nativeSource);assert.equal(nativeSectionLocators.length,1);

const controls=`
 const property=(modal,field)=>modal.contentEl.querySelector('[data-kplex-creation-property="'+field+'"]');
 const noteTypeInput=modal=>{const label=[...modal.contentEl.querySelectorAll('label')].find(el=>el.textContent===t('creation.noteType'));return label?modal.contentEl.querySelector('[id="'+label.htmlFor+'"]'):null};
 const enterName=async(modal,value)=>{reactInput(name(modal),value);await waitFor(()=>name(modal).value===value)};
 const setType=async(modal,value)=>{reactInput(noteTypeInput(modal),value);await waitFor(()=>noteTypeInput(modal).value===value)};
`;

test('folder Tab completes a path segment while keeping focus and suggesting descendants',async()=>{
 assert.equal(await authoringScenario(`
 await p.app.vault.createFolder('Folder/Plans');await p.app.vault.createFolder('Folder/Plans/Annual');
 const modal=openComposer();await waitFor(()=>modal.contentEl.querySelector('.kplex-folder-path-input input'));
 const folderField=modal.contentEl.querySelector('.kplex-folder-path-input input');folderField.focus();reactInput(folderField,'Fol');
 const popup=()=>document.querySelector('.kplex-folder-path-results');
 const tab=()=>{const event=new KeyboardEvent('keydown',{key:'Tab',bubbles:true,cancelable:true});folderField.dispatchEvent(event);return event.defaultPrevented;};
 await waitFor(()=>popup()?.querySelector('.is-selected')?.textContent==='Folder');
 check(tab(),'Tab did not accept the folder segment');
 await waitFor(()=>folderField.value==='Folder/'&&popup()?.querySelector('.is-selected')?.textContent==='Folder/Plans');
 check(document.activeElement===folderField&&tab(),'Tab did not retain the focused field for the next segment');
 await waitFor(()=>folderField.value==='Folder/Plans/'&&popup()?.querySelector('.is-selected')?.textContent==='Folder/Plans/Annual');
 check(document.activeElement===folderField,'Completing the next segment moved input focus');modal.close();
 `,{styles:true,width:420}),true);
});

test('Name Tab completes the highlighted note and leaves the relationship ready to link',async()=>{
 assert.equal(await authoringScenario(`
 const other=addFile('Target notes.md');
 const modal=openComposer();await waitFor(()=>name(modal));
 const input=name(modal),popup=()=>document.querySelector('.kplex-fuzzy-floating-results');
 const key=value=>{const event=new KeyboardEvent('keydown',{key:value,bubbles:true,cancelable:true});input.dispatchEvent(event);return event.defaultPrevented;};
 input.focus();reactInput(input,'Targ');
 await waitFor(()=>popup()?.querySelectorAll('button').length===2);
 key('ArrowDown');await waitFor(()=>popup()?.querySelector('.is-selected')?.textContent.includes(other.path));
 check(key('Tab'),'Tab did not accept the highlighted note');
 await waitFor(()=>input.value===other.basename&&!popup());
 const link=modal.contentEl.querySelector('.kplex-add-related-link-button');
 check(document.activeElement===input&&link&&links.length===0&&writes.length===0,'Completing the note must keep focus without writing or submitting');
 check(!key('Tab'),'Tab must resume normal focus navigation after completing the note');
 link.click();await waitFor(()=>links.length===1);
 check(links[0][2]?.file===other,'Link did not retain the exact highlighted note');
 `,{styles:true,width:420}),true);
});

test('keyboard Enter accepts the highlighted ontology value before advancing to the next field',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.hierarchy={...p.settings.hierarchy,children:['similar','related']};
 const modal=openComposer();await waitFor(()=>field(modal)&&noteTypeInput(modal));
 const ontology=field(modal),next=noteTypeInput(modal);
 check(Boolean(name(modal).compareDocumentPosition(ontology)&Node.DOCUMENT_POSITION_FOLLOWING),'Name must precede the ontology picker');
 check(ontology.enterKeyHint==='enter','The keyboard was allowed to perform a native Next without confirming the picker');
 ontology.focus();reactInput(ontology,'Simil');
 await waitFor(()=>document.querySelector('.kplex-ontology-results .is-selected')?.textContent.includes('similar'));
 const key=(input,key,options={})=>input.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,...options}));
 key(ontology,'Enter',{isComposing:true});check(ontology.value==='Simil'&&document.activeElement===ontology,'IME composition was consumed');
 key(ontology,'Enter');await waitFor(()=>ontology.value==='similar'&&document.activeElement===next);
 check(!document.querySelector('.kplex-ontology-results')&&links.length===0,'Confirmation left stale suggestions or submitted the dialog');
 key(next,'Backspace');check(document.activeElement===ontology&&ontology.selectionStart===0&&ontology.selectionEnd==='similar'.length,'Empty Backspace did not select the previous field');modal.close();
 `,{styles:true,width:420}),true);
});

test('Add relationship has three saved disclosure levels and preserves drafts and creation tabs',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.isExcalidrawAvailable=()=>true;
 p.creationTemplateOptions=()=>({files:[{path:'Folder/Plan.md',kind:'markdown'},{path:'Folder/Drawing.md',kind:'excalidraw'}],selected:'',root:''});
 const outer=modal=>modal.contentEl.querySelector('.kplex-add-related-ontology-toggle');
 const inner=modal=>modal.contentEl.querySelector('.kplex-add-related-details-toggle');
 const region=toggle=>document.getElementById(toggle.getAttribute('aria-controls'));
 const icon=toggle=>toggle.querySelector('svg')?.getAttribute('data-icon');
 const draftFolder=modal=>modal.contentEl.querySelector('.kplex-folder-path-input input');
 const preferences=(ontology,details)=>p.writes.at(-1)?.addRelationshipOntologyExpanded===ontology&&p.writes.at(-1)?.addRelationshipDetailsExpanded===details;
 let modal=openComposer();await waitFor(()=>outer(modal)&&inner(modal)&&noteTypeInput(modal));
 check(icon(outer(modal))==='chevron-up'&&icon(inner(modal))==='chevrons-up','Fully expanded mode offers two distinct collapse actions');
 check(inner(modal).previousElementSibling.classList.contains('kplex-edit-selected-ontology'),'Advanced disclosure sits next to Edit ontology');
 check(!modal.contentEl.querySelector('hr'),'Extra divider still separates the creation tabs');
 await enterName(modal,'Draft');await setType(modal,'person');
 reactInput(draftFolder(modal),'Folder');
 const template=()=>modal.contentEl.querySelector('.kplex-template-picker input');template().focus();reactInput(template(),'Plan');
 await waitFor(()=>document.querySelector('.kplex-search-result.is-selected')?.textContent.includes('Plan'));
 template().dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
 await waitFor(()=>template().value==='Folder/Plan.md');
 inner(modal).click();await waitFor(()=>region(inner(modal)).hidden);
 check(icon(outer(modal))==='chevron-up'&&icon(inner(modal))==='chevrons-down'&&field(modal)&&!noteTypeInput(modal),'Double up chevron folds the additional fields only');
 check(template()?.value==='Folder/Plan.md'&&modal.contentEl.querySelector('.kplex-creation-types'),'Ontology-only mode lost the tabs or selected template');
 outer(modal).click();await waitFor(()=>region(outer(modal)).hidden);
 outer(modal).click();await waitFor(()=>inner(modal)&&field(modal));
 check(region(inner(modal)).hidden&&!noteTypeInput(modal),'Unfolding the top level keeps previously folded details closed');
 inner(modal).click();await waitFor(()=>noteTypeInput(modal));
 outer(modal).click();await waitFor(()=>region(outer(modal)).hidden);
 check(icon(outer(modal))==='chevron-down'&&!inner(modal)&&!field(modal),'Single up chevron folds both sections even from fully expanded');
 check(template()?.value==='Folder/Plan.md'&&!modal.contentEl.querySelector('.kplex-creation-completion')&&Boolean(button(modal,'addRelated.createMarkdownLink')),'Compact mode must keep the entire Markdown tab and hide Action');
 check(name(modal).value==='Draft'&&modal.contentEl.querySelector('.kplex-creation-types'),'Compact mode lost the name or creation tabs');
 const tab=kind=>modal.contentEl.querySelector('.kplex-creation-types [role=tab][id$="tab-'+kind+'"]');
 tab('excalidraw').click();await waitFor(()=>template()?.value===t('drawing.blank'));
 template().focus();reactInput(template(),'Drawing.md');
 await waitFor(()=>document.querySelector('.kplex-search-result.is-selected')?.textContent.includes('Drawing.md'));
 template().dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
 await waitFor(()=>template()?.value==='Folder/Drawing.md');
 tab('placeholder').click();await waitFor(()=>!template()&&Boolean(button(modal,'addRelated.createPlaceholder')));
 tab('markdown').click();await waitFor(()=>template()?.value==='Folder/Plan.md');
 outer(modal).click();await waitFor(()=>noteTypeInput(modal));
 check(outer(modal).getAttribute('aria-expanded')==='true'&&!region(inner(modal)).hidden,'Unfolding the top level restores previously open details');
 check(noteTypeInput(modal).value==='person'&&draftFolder(modal).value==='Folder'&&field(modal).value==='Child'&&template()?.value==='Folder/Plan.md','Expanding lost draft values');
 outer(modal).click();await waitFor(()=>region(outer(modal)).hidden);modal.close();await p.settingsWriteQueue;
 check(preferences(false,true),'The saved compact state erased the remembered open details');
 modal=openComposer();await waitFor(()=>outer(modal));
 check(region(outer(modal)).hidden&&outer(modal).getAttribute('aria-expanded')==='false'&&!inner(modal),'Next modal ignored the saved compact state');
 outer(modal).click();await waitFor(()=>noteTypeInput(modal));
 check(!region(inner(modal)).hidden,'Unfolding in a new dialog restores remembered open details');
 inner(modal).click();await waitFor(()=>region(inner(modal)).hidden);modal.close();await p.settingsWriteQueue;
 check(preferences(true,false),'Ontology-only disclosure was not durably saved');
 modal=openComposer();await waitFor(()=>inner(modal));
 check(!region(outer(modal)).hidden&&region(inner(modal)).hidden,'Next modal ignored the saved ontology-only state');
 inner(modal).click();await waitFor(()=>noteTypeInput(modal));modal.close();await p.settingsWriteQueue;
 check(preferences(true,true),'Fully expanded disclosure was not durably saved');
 modal=openComposer();await waitFor(()=>noteTypeInput(modal));
 check(!region(inner(modal)).hidden&&name(modal).value===''&&noteTypeInput(modal).value===''&&draftFolder(modal).value==='/'&&links.length===0,
   'The next expanded dialog must use its own defaults and disclosure must not create notes');modal.close();
 `,{styles:true,width:420}),true);
});

test('Add relationship supports touch dragging on a wide tablet and releases it in a compact viewport',async()=>{
 assert.equal(await authoringScenario(`${controls}
 document.body.classList.add('is-mobile','is-tablet');
 const viewport=Object.assign(new EventTarget(),{offsetLeft:0,offsetTop:10,width:900,height:770});
 Object.defineProperty(window,'visualViewport',{configurable:true,value:viewport});
 p.settings.addRelationshipDetailsExpanded=false;
 p.settings.addRelationshipOntologyExpanded=false;
 const modal=openComposer();await waitFor(()=>name(modal));
 const panel=modal.modalEl,title=modal.titleEl,toggle=panel.querySelector('.kplex-add-related-ontology-toggle');
 const pointer=(target,type,x,y)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:5,button:0,clientX:x,clientY:y}));
 const bounds=()=>panel.getBoundingClientRect();
 const fits=()=>bounds().top>=viewport.offsetTop&&bounds().bottom<=viewport.offsetTop+viewport.height+1;
 const start=bounds(),titleRect=title.getBoundingClientRect();
 check(panel.classList.contains('kplex-mobile-adaptive-modal')&&title.classList.contains('kplex-draggable-dialog-handle')&&start.height<viewport.height&&fits(),'Tablet card did not open within the viewport');
 await enterName(modal,'Draft while moving');
 pointer(title,'pointerdown',titleRect.left+12,titleRect.top+6);
 pointer(document.body,'pointermove',titleRect.left+12,titleRect.top+506);
 pointer(document.body,'pointerup',titleRect.left+12,titleRect.top+506);
 check(panel.classList.contains('is-positioned')&&bounds().top>start.top+40&&fits(),'Touch drag did not move the card or keep it in bounds');
 check(name(modal).value==='Draft while moving'&&links.length===0,'Moving the card lost or submitted the draft');
 toggle.click();await waitFor(()=>!document.getElementById(toggle.getAttribute('aria-controls')).hidden&&fits());
 panel.querySelector('.kplex-add-related-details-toggle').click();await waitFor(()=>noteTypeInput(modal)&&fits());
 viewport.width=390;viewport.dispatchEvent(new Event('resize'));
 check(!panel.classList.contains('is-positioned')&&!title.classList.contains('kplex-draggable-dialog-handle')&&getComputedStyle(panel).position!=='fixed','Compact tablet must return to native placement');
 check(name(modal).value==='Draft while moving','Changing layout lost the name draft');
 viewport.width=900;viewport.dispatchEvent(new Event('resize'));
 check(title.classList.contains('kplex-draggable-dialog-handle'),'Restoring the wide viewport did not restore dragging');
 modal.close();check(!panel.classList.contains('is-positioned')&&!title.classList.contains('kplex-draggable-dialog-handle'),'Closing left drag state attached');
 `,{styles:true,width:900,height:800}),true);
});

test('phone Add relationship opens details and keeps the draft when a tap dismisses the keyboard',async()=>{
 assert.equal(await authoringScenario(`
 document.body.classList.add('is-mobile','is-phone');
 p.settings.addRelationshipDetailsExpanded=false;
 p.settings.addRelationshipOntologyExpanded=false;
 const modal=openComposer();await waitFor(()=>name(modal));
 const panel=modal.modalEl,input=name(modal),toggle=panel.querySelector('.kplex-add-related-ontology-toggle');
 const details=document.getElementById(toggle.getAttribute('aria-controls'));
 const pointer=(target,type)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:5,isPrimary:true}));
 const tap=async(target,during)=>{pointer(target,'pointerdown');await during?.();pointer(target,'pointerup');target.click();};
 const releaseDuringTap=async()=>{
  document.body.style.removeProperty('--keyboard-height');
  await new Promise(resolve=>requestAnimationFrame(resolve));
  check(panel.classList.contains('kplex-keyboard-viewport'),'The viewport reflowed before the pending touch could click its control');
 };
 check(panel.classList.contains('kplex-phone-adaptive-modal')&&details.hidden&&document.activeElement!==input&&!modal.canDismiss(),'Phone must open compact with the keyboard closed and an explicit close action');
 await tap(toggle);await waitFor(()=>!details.hidden);
 const full=panel.querySelector('.kplex-add-related-details-toggle');
 await tap(full);await waitFor(()=>!panel.querySelector('.kplex-add-related-details').hidden);
 await tap(full);await waitFor(()=>panel.querySelector('.kplex-add-related-details').hidden&&!details.hidden);
 await tap(toggle);await waitFor(()=>details.hidden);
 input.focus();reactInput(input,'Targ');await waitFor(()=>document.querySelector('.kplex-fuzzy-floating-results'));
 document.body.style.setProperty('--keyboard-height','300px');await waitFor(()=>panel.classList.contains('kplex-keyboard-viewport'));
 await tap(panel.querySelector('.kplex-create-name-pair'),releaseDuringTap);
 await waitFor(()=>!panel.classList.contains('kplex-keyboard-viewport'));
 check(panel.isConnected&&details.hidden&&input.value==='Targ'&&!document.querySelector('.kplex-fuzzy-floating-results'),'An ordinary tap closed the dialog or lost its draft');
 input.focus();document.body.style.setProperty('--keyboard-height','300px');await waitFor(()=>panel.classList.contains('kplex-keyboard-viewport'));
 await tap(toggle,releaseDuringTap);await waitFor(()=>!details.hidden&&!panel.classList.contains('kplex-keyboard-viewport'));
 check(panel.isConnected&&input.value==='Targ'&&links.length===0,'Expanding details closed the form or submitted the draft');
 modal.close();check(!panel.isConnected,'The explicit close still dismisses the phone modal');
 `,{styles:true,width:390,height:800}),true);
});

test('expanded Add relationship reveals the focused Template and results above a mobile keyboard',async()=>{
 assert.equal(await authoringScenario(`
 document.body.classList.add('is-mobile','is-phone');
 const viewport=Object.assign(new EventTarget(),{offsetLeft:0,offsetTop:0,width:390,height:window.innerHeight});
 Object.defineProperty(window,'visualViewport',{configurable:true,value:viewport});
 document.body.style.setProperty('--safe-area-inset-top','24px');
 const nativeShape=new CSSStyleSheet();nativeShape.replaceSync('body>.modal{display:flex;flex-direction:column;position:relative;max-height:460px}');
 document.adoptedStyleSheets=[...document.adoptedStyleSheets,nativeShape];
 p.settings.addRelationshipDetailsExpanded=true;
 p.creationTemplateOptions=()=>({files:[{path:'Folder/Plan.md',kind:'markdown'}],selected:'',root:''});
 const modal=openComposer();await waitFor(()=>modal.contentEl.querySelector('.kplex-template-picker input'));
 const panel=modal.modalEl,content=modal.contentEl,template=content.querySelector('.kplex-template-picker input');
 const list=()=>document.getElementById(template.getAttribute('aria-controls'));
 const insideForm=()=>{
  const field=template.getBoundingClientRect(),scrollport=content.getBoundingClientRect();
  const hit=document.elementFromPoint(field.left+field.width/2,field.top+field.height/2);
  return field.top>=scrollport.top&&field.bottom<=scrollport.bottom+1&&hit===template;
 };
 template.focus();reactInput(template,'Plan');await waitFor(()=>list()?.textContent.includes('Plan.md'));
 const fillsPhone=()=>{const rect=panel.getBoundingClientRect();return rect.left===0&&Math.abs(rect.top-24)<1&&Math.abs(rect.width-390)<1&&Math.abs(rect.bottom-viewport.height)<1};
 check(insideForm()&&fillsPhone()&&!panel.classList.contains('kplex-draggable-dialog'),'Phone must fill the safe viewport without a floating card');
 const before=content.scrollTop;
 document.body.style.setProperty('--keyboard-height',(window.innerHeight-284)+'px');
 await waitFor(()=>insideForm()&&content.scrollTop>0);
 const option=()=>list()?.querySelector('[role=option]');
 await waitFor(()=>{
  const result=option(),popup=list()?.getBoundingClientRect(),rect=result?.getBoundingClientRect();
  return rect&&popup.top>=24&&popup.bottom<=285&&
    result.contains(document.elementFromPoint(rect.left+rect.width/2,rect.top+rect.height/2));
 });
 check(document.activeElement===template,'Keyboard resize moved focus away from Template');
 option().click();await waitFor(()=>template.value==='Folder/Plan.md'&&!list());
 document.body.style.removeProperty('--keyboard-height');
 await waitFor(()=>!panel.classList.contains('kplex-keyboard-viewport')&&fillsPhone()&&content.scrollTop===before);
 const tall=content.appendChild(document.createElement('div'));tall.style.cssText='height:700px;flex:none';
 content.scrollTop=content.scrollHeight;
 check(content.scrollTop>before&&getComputedStyle(content).overflowY==='auto','The native scrollport cannot scroll after the keyboard closes');
 check(links.length===0,'Choosing a template submitted the relationship');modal.close();
 `,{styles:true,width:390,height:800}),true);
});

test('native creation audit locates all real inline shared fields and rejects a missing section',async()=>{
 assert.equal(await authoringScenario(`${controls}
 const sections=(${nativeSectionLocators[0]}),modal=openComposer();await waitFor(()=>noteTypeInput(modal));
 const selected=sections(modal.contentEl,noteTypeInput(modal));
 check(selected.length===6&&selected.every(Boolean),'Native audit could not locate every actual shared form section');
 check(selected[1].classList.contains('kplex-form-inline')&&selected[1].contains(noteTypeInput(modal)),'Native audit selected a different field owner');
 check(!noteTypeInput(modal).closest('.kplex-fuzzy-search'),'Note type uses the native tag picker input');
 check(selected.slice(1).every((element,index)=>Boolean(selected[index].compareDocumentPosition(element)&Node.DOCUMENT_POSITION_FOLLOWING)),'Actual creation sections are out of order');
 const clone=modal.contentEl.cloneNode(true),type=clone.querySelector('[id="'+noteTypeInput(modal).id+'"]'),owner=type.closest('.kplex-form-inline');owner.classList.remove('kplex-form-inline');owner.classList.add('kplex-form-field');
 check(!sections(clone,type).every(Boolean),'Native audit silently accepted an absent inline Note type owner');modal.close();
 `,{styles:true,width:420}),true);
});

test('Add relationship uses the native tag suggester and applies its selection to the creation draft',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.noteTypeProperties={person:[{field:'email',visible:true}]};
 const proto=M.TagNameSuggest.prototype,open=proto.open,dispose=proto.dispose;
 let picker,retired=false;
 proto.open=function(){picker=this;return open.call(this)};
 proto.dispose=function(){if(this===picker)retired=true;return dispose.call(this)};
 const modal=openComposer();await waitFor(()=>noteTypeInput(modal));
 try{
  const input=noteTypeInput(modal);input.focus();
  input.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
  check(picker instanceof M.TagNameSuggest,'Arrow Down did not open the shared native tag suggester');
  equal((await picker.getSuggestions('#pers')).map(option=>option.choice.name),['person'],'Configured type must be browsable before any note uses it');
  picker.selectSuggestion((await picker.getSuggestions('#pers'))[0]);await waitFor(()=>property(modal,'email'));
  check(input.value==='person','Native selection did not update the Note type field');
 }finally{modal.close();proto.open=open;proto.dispose=dispose;}
 check(retired,'Modal close did not dispose the native tag picker');
 `),true);
});

test('creation rows merge common then type fields once, retain shared drafts and omit obsolete type-only values',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.commonNodeProperties=[{field:'Name',visible:false,creationVisible:true},{field:'company',visible:true},{field:'untouched',visible:false}];
 p.settings.noteTypeProperties={person:[{field:'Company',visible:true,label:'Employer'},{field:'email',visible:true},{field:'hidden',visible:true,creationVisible:false}],book:[{field:'author',visible:true}]};
 const fm={Name:'Template name',company:'Template company',untouched:'Template value',tags:['existing']},metadata=[];
 p.applyNewNoteCreationMetadata=async(file,draft,current)=>{check(current(),'Current composer guard missing');metadata.push({file,draft});M.applyCreationProperties(fm,draft,p.settings.noteTypeField,'invalid')};
 const modal=openComposer();await waitFor(()=>noteTypeInput(modal));await enterName(modal,'Created');
 reactInput(property(modal,'company'),'ACME');reactInput(property(modal,'Name'),'Authored metadata');await setType(modal,'person');await waitFor(()=>property(modal,'email'));
 equal([...modal.contentEl.querySelectorAll('[data-kplex-creation-property]')].map(el=>el.dataset.kplexCreationProperty),['Name','Company','untouched','email'],'Common/type order or duplicate field');
 check(property(modal,'Company').value==='ACME'&&!property(modal,'hidden'),'Type refinement erased shared edit or offered hidden row');reactInput(property(modal,'email'),'person@example.com');
 await setType(modal,'book');await waitFor(()=>property(modal,'author'));
 check(!property(modal,'email')&&property(modal,'company').value==='ACME','Type switch persisted obsolete field or erased common value');reactInput(property(modal,'author'),'Author');
 button(modal,'addRelated.createMarkdownLink').click();await waitFor(()=>!modal.modalEl.isConnected);
 check(metadata.length===1&&metadata[0].draft.noteType==='book','Selected note type not submitted');
 equal(metadata[0].draft.properties,[{field:'Name',value:'Authored metadata'},{field:'company',value:'ACME'},{field:'author',value:'Author'}],'Obsolete or missing creation values');check(links.length===1,'Creation was not linked once');
 equal(fm,{Name:'Authored metadata',company:'ACME',untouched:'Template value',tags:['existing','book'],author:'Author',[p.settings.noteTypeField]:'book'},'Explicit creation values overwrote untouched template values');
 `),true);
});

test('existing and URL targets disable creation metadata, preserve drafts and never retype or populate the target',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.commonNodeProperties=[{field:'Name',visible:false,creationVisible:true}];p.settings.noteTypeProperties={person:[{field:'email',visible:true}]};let metadata=0;
 p.applyNewNoteCreationMetadata=async()=>{metadata++};
 const modal=openComposer();await waitFor(()=>noteTypeInput(modal));await enterName(modal,'New note');reactInput(property(modal,'Name'),'Retained');await setType(modal,'person');await waitFor(()=>property(modal,'email'));reactInput(property(modal,'email'),'retained@example.com');
 await enterName(modal,'[[Target]]');await waitFor(()=>noteTypeInput(modal).disabled);
 check(property(modal,'Name').disabled&&property(modal,'email').disabled&&!modal.contentEl.querySelector('.kplex-create-folder-row'),'Existing target can receive creation defaults or move');
 await enterName(modal,'https://example.com/video?t=42');await waitFor(()=>button(modal,'addRelated.addWebLink'));
 check(noteTypeInput(modal).disabled&&property(modal,'Name').value==='Retained','URL mode erased drafts or enables metadata');
 await enterName(modal,'New note');await waitFor(()=>!noteTypeInput(modal).disabled);
 check(property(modal,'Name').value==='Retained'&&property(modal,'email').value==='retained@example.com','Returning to creation lost recoverable draft');
 await enterName(modal,'[[Target]]');await waitFor(()=>modal.contentEl.querySelector('.kplex-add-related-link-button'));
 const link=[...modal.contentEl.querySelectorAll('button')].find(el=>el.classList.contains('kplex-add-related-link-button'));link.click();await waitFor(()=>!modal.modalEl.isConnected);
 check(!metadata&&links.length===1&&links[0][2].file===target.file,'Existing selection wrote metadata or linked another target');
 `),true);
});

test('placeholder mode disables note properties without deleting drafts and Cancel creates nothing',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.commonNodeProperties=[{field:'Name',visible:false,creationVisible:true}];let metadata=0;p.applyNewNoteCreationMetadata=async()=>{metadata++};
 const modal=openComposer();await waitFor(()=>property(modal,'Name'));await enterName(modal,'Draft');reactInput(property(modal,'Name'),'Keep me');
 const tab=kind=>modal.contentEl.querySelector('.kplex-creation-types [role=tab][id$="tab-'+kind+'"]');tab('placeholder').click();await waitFor(()=>property(modal,'Name').disabled);
 check(noteTypeInput(modal).disabled&&property(modal,'Name').value==='Keep me','Placeholder mode enabled Note type or lost the property draft');
 tab('markdown').click();await waitFor(()=>!property(modal,'Name').disabled);check(property(modal,'Name').value==='Keep me','Tab switch lost draft');modal.close();check(!metadata&&!links.length&&files.size===2,'Cancel wrote creation metadata or created a file');
 `,{styles:true,width:420}),true);
});

test('disabled or removed Alias creation rows never write their retained hidden draft',async()=>{
 assert.equal(await authoringScenario(`${controls}
 const fm={aliases:['Template alias'],Name:'Template name'},calls=[];
 p.createNewRelatedFileForOrigin=async(_origin,title,_kind,alias)=>{check(alias==='','Hidden Alias draft reached legacy alias writer');return addFile(title+'.md')};
 p.applyNewNoteCreationMetadata=async(_file,draft)=>{calls.push(draft);M.applyCreationProperties(fm,draft,p.settings.noteTypeField,'invalid')};
 for(const next of [[],[{field:'aliases',visible:false,creationVisible:false}]]){
  p.settings.commonNodeProperties=[{field:'aliases',visible:false,creationVisible:true}];
  const modal=openComposer();await waitFor(()=>property(modal,'aliases'));await enterName(modal,'Created'+calls.length);reactInput(property(modal,'aliases'),'Hidden draft');
  p.settings.commonNodeProperties=next;p.index.notifyPresentation();await waitFor(()=>!property(modal,'aliases'));
  button(modal,'addRelated.createMarkdownLink').click();await waitFor(()=>!modal.modalEl.isConnected);
 }
 check(calls.length===2&&calls.every(draft=>!draft.properties.length&&draft.noteType===null),'Hidden Alias/defaults were submitted');equal(fm,{aliases:['Template alias'],Name:'Template name'},'Untouched template changed');
 `),true);
});

test('URL and placeholder submission leave creation-only metadata untouched',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.commonNodeProperties=[{field:'Name',visible:false}];let metadata=0,virtual=0;p.applyNewNoteCreationMetadata=async()=>{metadata++};
 p.createPlaceholderRelatedPage=async(_origin,_role,stem)=>{virtual++;return {path:stem,name:stem,file:null,neighbours:new Map()}};
 for(const mode of ['url','placeholder']){
  const modal=openComposer();await waitFor(()=>property(modal,'Name'));await enterName(modal,'Draft');reactInput(property(modal,'Name'),'Creation-only draft');
  if(mode==='url'){await enterName(modal,'https://example.com/path?t=42');await waitFor(()=>button(modal,'addRelated.addWebLink'));button(modal,'addRelated.addWebLink').click()}
  else{modal.contentEl.querySelector('.kplex-creation-types [role=tab][id$="tab-placeholder"]').click();await waitFor(()=>property(modal,'Name').disabled);button(modal,'addRelated.createPlaceholder').click()}
  await waitFor(()=>!modal.modalEl.isConnected);
 }
 check(!metadata&&virtual===1&&files.size===2,'Non-file target was given creation properties');
 `),true);
});

test('non-Markdown drawing mode disables metadata and ignores an invalid retained property draft',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.commonNodeProperties=[{field:'deadline',visible:false}];p.isExcalidrawAvailable=()=>true;
 window.ExcalidrawAutomate={verifyMinimumPluginVersion:()=>true,getDrawingFilePath:title=>title+'.excalidraw',getListOfTemplateFiles:()=>[],getAPI:()=>({})};
 p.app.metadataTypeManager={getAssignedWidget:()=> 'text'};let metadata=0,created=0;
 p.applyNewNoteCreationMetadata=async()=>{metadata++};p.createNewRelatedFileForOrigin=async(_origin,title,kind,alias)=>{check(kind==='excalidraw'&&!alias,'Wrong physical type or hidden Alias');created++;return addFile(title+'.excalidraw','excalidraw')};
 const modal=openComposer();await waitFor(()=>property(modal,'deadline'));await enterName(modal,'Drawing');reactInput(property(modal,'deadline'),'2026-02-31');
 p.app.metadataTypeManager.getAssignedWidget=()=> 'date';modal.contentEl.querySelector('.kplex-creation-types [role=tab][id$="tab-excalidraw"]').click();await waitFor(()=>property(modal,'deadline').disabled);
 check(noteTypeInput(modal).disabled,'Drawing metadata remains writable');const create=button(modal,'addRelated.createExcalidrawLink');check(create&&!create.disabled,'Disabled metadata blocked physical drawing creation');create.click();await waitFor(()=>!modal.modalEl.isConnected);
 check(created===1&&!metadata&&links.length===1,'Invalid retained metadata was parsed or written to non-Markdown drawing');delete window.ExcalidrawAutomate;
 `),true);
});

for(const failure of ['relationship','legacy','metadata-pending'])test(`explicit Name survives ${failure} recovery without creating another file or replaying committed metadata`,async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.commonNodeProperties=[{field:'Name',visible:false,creationVisible:true}];
 const fm={},order=[];let created=0,metadata=0,finalized=0,linked=0,committed=0;
 p.index.withForegroundPriority=run=>run();
 p.createNewRelatedFileForOrigin=async(_origin,title,_kind,_alias,_folder,_template,synthesizeDisplayName)=>{check(synthesizeDisplayName===false,'Composer initial creation synthesized display metadata from filename');created++;const file=addFile(title+'.md');order.push('create');if('${failure}'==='legacy')throw new M.PartialRelatedFileError(file,Error('Legacy metadata failed'));return file};
 p.finalizeCreatedNoteMetadata=async(_file,_title,_alias,synthesizeDisplayName)=>{check(synthesizeDisplayName===false,'Retained composer file synthesized display metadata from filename');finalized++;order.push('legacy')};
 p.applyNewNoteCreationMetadata=async(_file,draft,current)=>{check(current(),'Creation draft lost its lifetime');metadata++;M.applyCreationProperties(fm,draft,p.settings.noteTypeField,'invalid');order.push('metadata');if('${failure}'==='metadata-pending')throw new M.SavedRelationshipPendingError('Metadata saved; cache pending')};
 p.linkNewRelatedFile=async(...args)=>{linked++;order.push('link');if(args[6])fm.Name=args[5];if('${failure}'==='relationship'&&linked===1)throw Error('Controlled relationship failure');return {state:'saved-published',page:page(args[2])}};
 const modal=new M.NewRelatedNoteModal(p,origin,'child',()=>{committed++},leaf);modal.open();await waitFor(()=>property(modal,'Name'));await enterName(modal,'Created');reactInput(property(modal,'Name'),'Authored');button(modal,'addRelated.createMarkdownLink').click();
 await waitFor(()=>modal.contentEl.querySelector('.kplex-add-related-recovery'));check(fm.Name==='Authored'||'${failure}'==='legacy','Explicit value was lost before recovery');
 check(!committed&&linked===('${failure}'==='relationship'?1:0),'Metadata-only save was reported as a committed relationship');
 check(modal.modalEl.isConnected&&name(modal).disabled,'Partial file not retained');button(modal,'addRelated.linkCreatedFile').click();await waitFor(()=>!modal.modalEl.isConnected);
 check(created===1&&metadata===1&&fm.Name==='Authored'&&files.size===3&&committed===1,'Recovery created a duplicate, repeated completion or overwrote an explicit property');
 check(finalized===('${failure}'==='legacy'?1:0),'Successful legacy metadata was replayed');
 equal(order,'${failure}'==='legacy'?['create','legacy','metadata','link']:'${failure}'==='relationship'?['create','metadata','link','link']:['create','metadata','link'],'Recovery order changed committed work');
 `),true);
});

test('untouched composer Name keeps template metadata and leaves an unset Name absent',async()=>{
 assert.equal(await authoringScenario(`${controls}
 p.settings.nameFields='Name';p.settings.commonNodeProperties=[{field:'Name',visible:false,creationVisible:true},{field:'aliases',visible:false,creationVisible:true}];
 for(const templateName of [undefined,'Template name']){
  const fm=templateName?{Name:templateName,TemplateKeep:'Template value'}:{};let created=0;
  p.createNewRelatedFileForOrigin=async(_origin,title,_kind,alias,_folder,_template,synthesizeDisplayName)=>{check(synthesizeDisplayName===false&&!alias,'Untouched composer inputs reached implicit metadata synthesis');created++;return addFile(title+'.md')};
  p.applyNewNoteCreationMetadata=async(_file,draft)=>{check(draft.properties.length===0,'Untouched inputs invented property values');M.applyCreationProperties(fm,draft,p.settings.noteTypeField,'invalid')};
  const modal=openComposer();await waitFor(()=>property(modal,'Name'));await enterName(modal,templateName?'Template copy':'Blank metadata');
  button(modal,'addRelated.createMarkdownLink').click();await waitFor(()=>!modal.modalEl.isConnected);
  equal(fm,templateName?{Name:templateName,TemplateKeep:'Template value'}:{},'Physical filename changed untouched template or unset metadata');check(created===1,'Composer repeated physical creation');
 }
 `),true);
});
