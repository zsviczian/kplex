/** Native creation-type, template and folder-suggester probe for the disposable Small vault.
 * Its staging caller owns the application lock and complete native workspace/configuration
 * capture, restoration and independent verification; this helper cleans its owned fixtures. */
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {nativeBatch270} from './nativeBatch270.mjs';
import {nativeDocumentSessions} from './nativeDocumentSessions.mjs';
import {nativeText,nativeModalClose} from './authoringCompass278.mjs';
import {runControlledProbe} from './controlledProbe.mjs';
import {validateTarget} from './runner.mjs';

/** Exercise actual native input while template availability is injected solely for UI coverage.
 * Markdown creation uses the real Vault/template path; drawing creation is not claimed here. */
async function creationTypes(app,c){
 const f=c.fixture(app,c),results=[],dialogs=[];
 try{
  await f.initialize();const p=f.p,t=p.translator,seed=await f.note('Type origin','Owned source\n');
  const markdown=await f.note('Markdown-only template','---\nTypeTabs: retained\n---\n# {{title}}\n'),drawing=await f.note('Drawing-only template','UI-only drawing template fixture\n');
  const leaf=await f.canvas(seed,'k-plex-react-view',c.destination);await f.ready();await f.focus(leaf.view.contentEl.ownerDocument);
  const originalDrawing=p.drawingTemplateOptions,originalAvailability=p.isExcalidrawAvailable;
  p.drawingTemplateOptions=()=>({files:[drawing],selected:drawing.path,root:f.folder});p.isExcalidrawAvailable=()=>true;
  f.restores.push(()=>{p.drawingTemplateOptions=originalDrawing;p.isExcalidrawAvailable=originalAvailability});
  p.settings.markdownTemplateFolder=f.folder;p.settings.folderCreationTab='note';p.settings.newNodeAfterSaving='return';p.settings.alsoWriteInverseOntology=false;
  p.settings.addRelationshipOntologyExpanded=true;p.settings.addRelationshipDetailsExpanded=true;await p.saveSettings(false,false);
  /** Native buttons and type tabs have distinct roles even when their translated names overlap. */
  const tab=(content,kind)=>content.querySelector('.kplex-creation-types [role=tab][id$="-tab-'+kind+'"]');
  const picker=content=>content.querySelector('.kplex-creation-types .kplex-template-picker input');
  /** A type switch retires its popup and restores only that kind's committed path. */
  const select=async(content,kind)=>{const target=tab(content,kind);f.check(target,'Offered native creation type '+kind);await f.click(target);await f.until(()=>tab(content,kind)?.getAttribute('aria-selected')==='true','Selected type '+kind);};
  /** Template typing is a real native search and Enter accepts only an active-kind option. */
  const choose=async(content,file,forbidden)=>{const input=picker(content);f.check(input,'Active type Template field');await c.type(f,input,file.basename);
   await f.until(()=>[...input.ownerDocument.querySelectorAll('[role=option]')].some(option=>option.textContent.includes(file.path)),'Type-scoped template results');
   f.check(![...input.ownerDocument.querySelectorAll('[role=option]')].some(option=>option.textContent.includes(forbidden.path)),'Other template kind leaked into active list');
   const option=[...input.ownerDocument.querySelectorAll('[role=option]')].find(option=>option.textContent.includes(file.path));await f.click(option);
   await f.until(()=>picker(content)?.value===file.path,'Committed native pointer-selected template');
   const disclosure=content.querySelector('.kplex-template-picker .kplex-fuzzy-disclosure');await f.click(disclosure);await f.until(()=>picker(content)?.getAttribute('aria-expanded')==='true','Native template popup reopened');
   await f.key(input.ownerDocument,'Escape',[],picker(content));await f.until(()=>picker(content)?.getAttribute('aria-expanded')==='false','Escape closes only the template popup');
   f.check(content.closest('.modal')?.isConnected&&picker(content).value===file.path,'Template popup Escape closed the modal or changed committed path');
  };
  /** Compare real native form geometry and chrome in both themes and desktop/popout widths. */
  const audit=async(modal,label)=>{
   const content=modal.contentEl,doc=content.ownerDocument,native=f.owner(doc),bounds=native.getBounds(),minimum=native.getMinimumSize(),maximized=native.isMaximized(),themes=['theme-light','theme-dark'],original=themes.map(theme=>doc.body.classList.contains(theme));
   try{if(maximized)native.unmaximize();native.setMinimumSize(200,200);for(const [theme,width]of [['theme-light',1160],['theme-dark',360]]){
    themes.forEach(value=>doc.body.classList.toggle(value,value===theme));native.setContentSize(width,900);await f.focus(doc);await f.wait(200);
    f.check(content.scrollWidth<=content.clientWidth+2,label+' horizontal overflow');
    const types=content.querySelector('.kplex-creation-types'),tabs=types?.querySelector('[role=tablist]'),completion=content.querySelector('.kplex-creation-completion');
    f.check(types&&tabs&&completion,label+' shared type and completion controls');
    f.check(completion.getBoundingClientRect().bottom<=tabs.getBoundingClientRect().top+1,label+' Action precedes creation type selection');
    if(label==='related')f.check(completion.previousElementSibling?.classList.contains('kplex-create-folder-row'),'Add relationship Action follows Folder');
    f.check(types.querySelectorAll('[role=tabpanel]:not([hidden])').length===1,label+' multiple active type panels');
    f.check(doc===leaf.view.containerEl.ownerDocument,label+' modal is outside its invoking native window');
    const close=c.close(modal.modalEl);f.check(close&&close.getBoundingClientRect().width>0,label+' native top-right X missing');
    f.check(![...content.querySelectorAll('.kplex-form-actions button')].some(button=>button.getAttribute('aria-label')===t('common.cancel')),label+' duplicate footer Cancel');
    const input=picker(content),chrome=input?.closest('.kplex-template-picker'),select=completion.querySelector('select');
    if(chrome){const a=doc.defaultView.getComputedStyle(chrome),b=doc.defaultView.getComputedStyle(select);f.check(Math.abs(chrome.getBoundingClientRect().height-select.getBoundingClientRect().height)<1&&a.fontFamily===b.fontFamily&&a.fontSize===b.fontSize,label+' native dropdown typography/height mismatch');}
    for(const field of content.querySelectorAll('.kplex-form-field')){const control=field.querySelector('.kplex-template-picker,input[type=text],textarea');if(!control?.getBoundingClientRect().height)continue;f.check(control.getBoundingClientRect().width>=field.getBoundingClientRect().width*.9,label+' authored field not full width');}
    for(const field of content.querySelectorAll('.kplex-form-inline')){const control=field.querySelector('.kplex-template-picker,input[type=text],select');if(!control?.getBoundingClientRect().height)continue;f.check(control.getBoundingClientRect().width>=field.getBoundingClientRect().width*(field.classList.contains('has-actions') ? 0.55 : 0.65),label+' compact input lost available width');}
    const actions=types.querySelector('[role=tabpanel]:not([hidden]) .kplex-field-actions,[role=tabpanel]:not([hidden]) .kplex-creation-type-actions'),button=actions?.querySelector('button'),glyph=button?.querySelector('svg');
    f.check(button&&glyph&&button.getAttribute('aria-label')&&!button.hasAttribute('title'),label+' create glyph/tooltip ownership');
    if(chrome){const a=chrome.getBoundingClientRect(),b=button.getBoundingClientRect();f.check(a.right<b.left&&Math.abs(a.top+a.height/2-b.top-b.height/2)<2,label+' Template and create action do not share a row');}
    results.push({form:label,theme,width,destination:c.destination,nativeWindow:native.id,actionAboveTypes:true,fullWidth:true,nativeChrome:true});
    if(c.captureRoot){const shot=await native.webContents.capturePage();require('node:fs').writeFileSync(c.captureRoot+'/'+label+'-'+theme+'-'+width+'-'+c.destination+'.png',shot.toPNG());}
   }}finally{themes.forEach((theme,index)=>doc.body.classList.toggle(theme,original[index]));native.setMinimumSize(...minimum);native.setBounds(bounds);if(maximized)native.maximize();}
  };
  p.openCreateInFolderModal(p.index.get('folder:'+f.folder),leaf);let modal=[...p.actionDialogs.keys()].find(value=>value.allowSubfolders);dialogs.push(modal);
  await f.until(()=>modal?.contentEl.querySelector('.kplex-creation-types'),'Native folder type section');
  await select(modal.contentEl,'markdown');await f.click(c.close(modal.modalEl));
  p.openCreateInFolderModal(p.index.get('folder:'+f.folder),leaf);modal=[...p.actionDialogs.keys()].find(value=>value.allowSubfolders);dialogs.push(modal);
  await f.until(()=>tab(modal?.contentEl,'markdown')?.getAttribute('aria-selected')==='true','Folder tab remembered after native X despite drawing template default');
  await c.type(f,modal.nameInput,'Saved from Markdown tab');await select(modal.contentEl,'markdown');await choose(modal.contentEl,markdown,drawing);
  await select(modal.contentEl,'excalidraw');await choose(modal.contentEl,drawing,markdown);await select(modal.contentEl,'markdown');
  f.check(picker(modal.contentEl).value===markdown.path&&modal.nameInput.value==='Saved from Markdown tab','Native folder type switch lost drafts');f.check(!tab(modal.contentEl,'placeholder'),'Physical folder offered Placeholder');await audit(modal,'folder');
  await f.key(modal.contentEl.ownerDocument,'Enter',[process.platform==='darwin'?'meta':'control'],modal.nameInput);
  await f.until(()=>!!app.vault.getFileByPath(f.folder+'/Saved from Markdown tab.md'),'Native selected-kind Markdown creation');const created=app.vault.getFileByPath(f.folder+'/Saved from Markdown tab.md');f.files.push(created);
  await f.until(()=>!modal.opened,'Creation form completed');f.check((await app.vault.read(created)).includes('TypeTabs: retained'),'Selected Markdown template was not applied');
  await f.focus(leaf.view.contentEl.ownerDocument);modal=p.openRelationModal({mode:'create',origin:p.index.get(seed.path),semanticRole:'child',hostLeaf:leaf,invocation:{continuation:'return'}});dialogs.push(modal);
  await f.until(()=>modal.contentEl.querySelector('.kplex-creation-types'),'Related creation types');
  const relatedName=modal.contentEl.querySelector('.kplex-add-related-note-search input'),relatedDoc=relatedName.ownerDocument;
  await c.type(f,relatedName,markdown.basename.slice(0,-2));
  await f.until(()=>relatedDoc.querySelector('.kplex-fuzzy-floating-results .is-selected')?.textContent.includes(markdown.path),'Highlighted native Name suggestion');
  await f.key(relatedDoc,'Tab',[],relatedName);
  await f.until(()=>relatedName.value===p.index.titleFor(p.index.get(markdown.path))&&modal.contentEl.querySelector('.kplex-add-related-link-button'),'Tab completes the highlighted note');
  f.check(relatedDoc.activeElement===relatedName&&!relatedDoc.querySelector('.kplex-fuzzy-floating-results'),'Name completion must keep native input focus and dismiss the popup');
  await c.type(f,relatedName,'Related draft');await select(modal.contentEl,'markdown');await choose(modal.contentEl,markdown,drawing);
  await select(modal.contentEl,'placeholder');f.check(!picker(modal.contentEl)&&relatedName.value==='Related draft','Placeholder exposes file templates or loses common draft');await select(modal.contentEl,'markdown');f.check(picker(modal.contentEl).value===markdown.path,'Related template draft not restored');await audit(modal,'related');
  const ontologyToggle=modal.contentEl.querySelector('.kplex-add-related-ontology-toggle');
  const advancedToggle=()=>modal.contentEl.querySelector('.kplex-add-related-details-toggle');
  const disclosureRegion=toggle=>toggle?.ownerDocument.getElementById(toggle.getAttribute('aria-controls'));
  /** Check durable workflow state before the next gesture can update it. */
  const expectDisclosure=async(ontology,details)=>{
   await p.settingsWriteQueue;const stored=await p.loadData();
   f.check(stored.addRelationshipOntologyExpanded===ontology&&stored.addRelationshipDetailsExpanded===details,'Both relationship disclosures were saved');
  };
  f.check(ontologyToggle?.querySelector('svg.lucide-chevron-up')&&advancedToggle()?.querySelector('svg.lucide-chevrons-up'),'Expanded composer offers distinct collapse chevrons');
  f.check(!modal.contentEl.querySelector('hr'),'Expanded Add relationship has no divider above its tabs');
  await f.click(advancedToggle());await f.until(()=>disclosureRegion(advancedToggle())?.hidden&&!disclosureRegion(ontologyToggle).hidden,'Collapse the advanced fields only');
  await expectDisclosure(true,false);
  await f.click(ontologyToggle);await f.until(()=>disclosureRegion(ontologyToggle).hidden,'Collapse both relationship sections');
  f.check(ontologyToggle.querySelector('svg.lucide-chevron-down')&&!advancedToggle(),'Compact composer shows only the first disclosure');
  await expectDisclosure(false,false);
  f.check(picker(modal.contentEl)?.value===markdown.path&&!modal.contentEl.querySelector('.kplex-creation-completion'),'Collapse lost Markdown template or left Action visible');
  await select(modal.contentEl,'excalidraw');await choose(modal.contentEl,drawing,markdown);
  await select(modal.contentEl,'placeholder');f.check(!picker(modal.contentEl),'Collapsed Placeholder offered a template');
  await select(modal.contentEl,'markdown');f.check(picker(modal.contentEl)?.value===markdown.path,'Collapsed tab switch lost Markdown template');
  await f.click(ontologyToggle);await f.until(()=>advancedToggle()&&disclosureRegion(advancedToggle()).hidden,'Open only the ontology picker');
  await f.click(advancedToggle());await f.until(()=>!disclosureRegion(advancedToggle()).hidden,'Open the advanced fields');
  await expectDisclosure(true,true);
  await f.click(ontologyToggle);await f.until(()=>disclosureRegion(ontologyToggle).hidden&&!advancedToggle(),'Folding the top hides both expanded levels');
  await expectDisclosure(false,true);
  await f.click(ontologyToggle);await f.until(()=>advancedToggle()&&!disclosureRegion(advancedToggle()).hidden,'Unfolding the top restores the remembered open details');
  await expectDisclosure(true,true);
  await select(modal.contentEl,'placeholder');await f.click(c.close(modal.modalEl));
  /** Reopening and unsupported-surface fallbacks exercise persisted selection without creating anything. */
  const openRelated=async()=>{await f.focus(leaf.view.contentEl.ownerDocument);const value=p.openRelationModal({mode:'create',origin:p.index.get(seed.path),semanticRole:'child',hostLeaf:leaf});dialogs.push(value);await f.until(()=>value.contentEl.querySelector('.kplex-creation-types'),'Reopened related types');return value;};
  /** Check responsive native placement and Obsidian's keyboard inset in the real popout. */
  const auditAdaptiveRelationship=async()=>{
   const doc=leaf.view.contentEl.ownerDocument,view=doc.defaultView,native=f.owner(doc),bounds=native.getBounds(),minimum=native.getMinimumSize();
   const mobileClasses=['is-mobile','is-tablet','is-phone'],originalClasses=mobileClasses.map(name=>doc.body.classList.contains(name));
   const keyboardStyle=doc.body.style.getPropertyValue('--keyboard-height'),keyboardPriority=doc.body.style.getPropertyPriority('--keyboard-height');
   const ontologyExpanded=p.settings.addRelationshipOntologyExpanded,detailsExpanded=p.settings.addRelationshipDetailsExpanded;
   const viewportDescriptor=Object.getOwnPropertyDescriptor(view,'visualViewport');
   let floating;
   try{
    native.setMinimumSize(200,200);native.setContentSize(900,820);doc.body.classList.add('is-mobile','is-tablet');doc.body.classList.remove('is-phone');await f.wait(200);
    const viewport=Object.assign(new view.EventTarget(),{offsetLeft:0,offsetTop:0,width:view.innerWidth,height:view.innerHeight});
    Object.defineProperty(view,'visualViewport',{configurable:true,value:viewport});
    p.settings.addRelationshipOntologyExpanded=false;p.settings.addRelationshipDetailsExpanded=false;
    floating=await openRelated();const tablet=floating.modalEl,title=floating.titleEl,tabletInput=tablet.querySelector('.kplex-add-related-note-search input');
    await c.type(f,tabletInput,'Draft while moving');
    const initial=tablet.getBoundingClientRect(),start=f.point(title),end={x:start.x,y:Math.min(start.y+150,view.innerHeight-12)};
    f.check(tablet.classList.contains('kplex-draggable-dialog')&&initial.height<viewport.height&&initial.top>=viewport.offsetTop,'Wide tablet composer should float inside the viewport');
    const web=native.webContents;
    try{
     web.sendInputEvent({type:'mouseMove',...start});web.sendInputEvent({type:'mouseDown',...start,button:'left',clickCount:1});
     web.sendInputEvent({type:'mouseMove',...end,modifiers:['leftbuttondown']});
     await f.until(()=>tablet.classList.contains('is-dragging')&&tablet.getBoundingClientRect().top>initial.top+30,'Native title drag did not move the composer');
    }finally{web.sendInputEvent({type:'mouseUp',...end,button:'left',clickCount:1});}
    f.check(tabletInput.value==='Draft while moving','Moving the native composer lost the name draft');floating.close();
    native.setContentSize(420,600);doc.body.classList.add('is-phone');doc.body.classList.remove('is-tablet');await f.wait(200);
    // The emulated phone still has native desktop window controls at the top of the popout.
    const topInset=40,keyboardHeight=260,keyboardBottom=topInset+keyboardHeight;
    Object.assign(viewport,{offsetTop:topInset,width:view.innerWidth,height:view.innerHeight-topInset});viewport.dispatchEvent(new view.Event('resize'));
    floating=await openRelated();const panel=floating.modalEl,content=floating.contentEl,input=panel.querySelector('.kplex-add-related-note-search input');
    const toggle=panel.querySelector('.kplex-add-related-ontology-toggle'),ontology=doc.getElementById(toggle.getAttribute('aria-controls'));
    const detailsToggle=()=>panel.querySelector('.kplex-add-related-details-toggle');
    const details=()=>doc.getElementById(detailsToggle()?.getAttribute('aria-controls'));
    const fullPhone=()=>{const rect=panel.getBoundingClientRect();return rect.left===0&&Math.abs(rect.top-topInset)<1&&Math.abs(rect.right-viewport.width)<1&&Math.abs(rect.bottom-view.innerHeight)<1};
    await f.until(()=>panel.classList.contains('kplex-phone-adaptive-modal')&&!panel.classList.contains('kplex-draggable-dialog')&&fullPhone(),'Phone composer must fill the safe window');
    const nativeTap=async(element,during)=>{
     const point=f.point(element),session=web.debugger;
     f.check(!session.isAttached(),'Phone tap requires its own debugger session');session.attach('1.3');
     try{
      await session.sendCommand('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
      await during?.();
      await session.sendCommand('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await f.wait(100);
     }finally{if(session.isAttached())session.detach();}
    };
    f.check(ontology.hidden,'Phone composer opens in the saved compact view');
    await nativeTap(toggle);await f.until(()=>!ontology.hidden&&details()?.hidden&&panel.isConnected,'First phone tap reveals ontology only');
    await nativeTap(detailsToggle());await f.until(()=>!details()?.hidden,'Second phone tap reveals additional fields');
    await nativeTap(detailsToggle());await f.until(()=>details()?.hidden&&!ontology.hidden,'Double chevrons collapse only additional fields');
    await nativeTap(toggle);await f.until(()=>ontology.hidden,'Single chevron collapses the whole disclosure');
    await c.type(f,input,'Draft while tapping');
    doc.body.style.setProperty('--keyboard-height',(view.innerHeight-keyboardBottom)+'px');
    await f.until(()=>panel.classList.contains('kplex-keyboard-viewport'),'Phone keyboard opened while editing Name');
    const duringTap=async()=>{
     doc.body.style.setProperty('--keyboard-height','0px');await f.wait(80);
     f.check(panel.classList.contains('kplex-keyboard-viewport'),'Keyboard relaid the dialog before the touch could click its control');
    };
    await nativeTap(toggle,duringTap);
    await f.until(()=>!ontology.hidden&&details()?.hidden&&!panel.classList.contains('kplex-keyboard-viewport')&&fullPhone(),'Phone ontology tap must survive keyboard dismissal');
    await nativeTap(detailsToggle());await f.until(()=>!details()?.hidden,'Second disclosure opens after keyboard dismissal');
    const backdrop=floating.containerEl.querySelector('.modal-bg');f.check(backdrop,'Native modal backdrop');backdrop.click();
    f.check(panel.isConnected&&input.value==='Draft while tapping'&&floating.isSessionOpen(),'Backdrop click must not dismiss or invalidate the phone draft');
    tab(content,'markdown').scrollIntoView({block:'nearest'});
    await select(content,'markdown');
    const template=picker(content);
    template.scrollIntoView({block:'nearest'});
    await f.click(template);await c.type(f,template,markdown.basename);
    const templateList=()=>doc.getElementById(template.getAttribute('aria-controls'));
    const option=()=>[...templateList()?.querySelectorAll('[role=option]')??[]].find(row=>row.textContent.includes(markdown.path));
    await f.until(()=>option(),'Expanded mobile Markdown search offered its template');
    const before=content.scrollTop;
    doc.body.style.setProperty('--keyboard-height',(view.innerHeight-keyboardBottom)+'px');
    const visible=()=>{const rect=panel.getBoundingClientRect();return rect.top>=topInset&&rect.bottom<=keyboardBottom+1};
    await f.until(()=>visible()&&content.scrollHeight>content.clientHeight,'Keyboard viewport cannot contain a scrollable native composer');
    const hit=element=>{const box=element?.getBoundingClientRect();return box&&element.contains(doc.elementFromPoint(box.left+box.width/2,box.top+box.height/2));};
    await f.until(()=>doc.activeElement===template&&hit(template)&&hit(option())&&templateList().getBoundingClientRect().bottom<=keyboardBottom+1,'Keyboard covers the expanded Markdown Template or its choices');
    if(c.captureRoot)require('node:fs').writeFileSync(c.captureRoot+'/related-native-keyboard.png',(await web.capturePage()).toPNG());
    await f.click(option());await f.until(()=>template.value===markdown.path&&!templateList(),'Native keyboard-visible template could not be selected');
    f.check(hit(c.close(panel)),'Keyboard viewport hides the native close button');
    doc.body.style.setProperty('--keyboard-height','0px');
    await f.until(()=>!panel.classList.contains('kplex-keyboard-viewport')&&Math.abs(content.scrollTop-before)<1,'Closing keyboard did not restore native placement and scroll');
    const extra=content.createDiv();extra.style.cssText='height:700px;flex:none';
    f.check(content.scrollHeight-content.clientHeight>before,'No remaining scroll range after keyboard dismissal');
    const point=f.point(content),debuggerSession=web.debugger;
    let touch;const observe=event=>{touch=event};content.addEventListener('touchstart',observe,{capture:true,once:true});
    f.check(!debuggerSession.isAttached(),'Native touch verification requires its own debugger session');
    try{
     debuggerSession.attach('1.3');
     const dispatch=(type,touchPoints)=>debuggerSession.sendCommand('Input.dispatchTouchEvent',{type,touchPoints});
     await dispatch('touchStart',[point]);
     for(let step=1;step<=5;step++){await dispatch('touchMove',[{x:point.x,y:point.y-step*22}]);await f.wait(35);}
     await dispatch('touchEnd',[]);
     await f.until(()=>touch?.isTrusted&&content.scrollTop>before,'Trusted swipe did not scroll after keyboard dismissal',5000);
    }catch(error){throw Error(String(error)+' '+JSON.stringify({trusted:touch?.isTrusted,before,current:content.scrollTop,max:content.scrollHeight-content.clientHeight,overflow:view.getComputedStyle(content).overflowY,touchAction:view.getComputedStyle(content).touchAction,hit:doc.elementFromPoint(point.x,point.y)?.className}));}
    finally{if(debuggerSession.isAttached())debuggerSession.detach();content.removeEventListener('touchstart',observe,true);extra.remove();}
    results.push({relationshipTabletDrag:true,fullscreenPhoneModal:true,twoStageDisclosure:true,tapSurvivesKeyboard:true,keyboardViewport:keyboardHeight,nativeCloseReachable:true,relationshipTemplateReachable:true,scrollAfterKeyboard:true});
    tab(content,'placeholder').scrollIntoView({block:'nearest'});await select(content,'placeholder');
    await f.click(c.close(panel));await f.until(()=>!panel.isConnected,'Explicit native X closes the phone dialog');
   }finally{
    floating?.close();p.settings.addRelationshipOntologyExpanded=ontologyExpanded;p.settings.addRelationshipDetailsExpanded=detailsExpanded;
    if(viewportDescriptor)Object.defineProperty(view,'visualViewport',viewportDescriptor);else delete view.visualViewport;
    doc.body.style.setProperty('--keyboard-height',keyboardStyle,keyboardPriority);
    mobileClasses.forEach((name,index)=>doc.body.classList.toggle(name,originalClasses[index]));native.setMinimumSize(...minimum);native.setBounds(bounds);
   }
  };
  await auditAdaptiveRelationship();
  modal=await openRelated();f.check(tab(modal.contentEl,'placeholder')?.getAttribute('aria-selected')==='true','Related Placeholder not remembered after X');modal.close();
  p.openCreateInFolderModal(p.index.get('folder:'+f.folder),leaf);modal=[...p.actionDialogs.keys()].find(value=>value.allowSubfolders);dialogs.push(modal);
  await f.until(()=>modal?.contentEl.querySelector('.kplex-creation-types'),'Physical fallback form');f.check(!tab(modal.contentEl,'placeholder'),'Physical fallback offered unsupported Placeholder');modal.close();
  modal=await openRelated();f.check(tab(modal.contentEl,'placeholder')?.getAttribute('aria-selected')==='true','Physical fallback erased remembered Placeholder');await select(modal.contentEl,'markdown');modal.close();
  const ghostSource=await f.note('Ghost source','[['+f.folder+'/Ghost destination]]');p.notifyNavigation(ghostSource.path,leaf);await f.ready();const ghost=p.index.get(f.folder+'/Ghost destination');f.check(ghost&&!ghost.file,'Native unresolved endpoint');await p.createGhostNote(ghost,true,true,leaf);
  const doc=leaf.view.contentEl.ownerDocument;await f.until(()=>doc.querySelector('.modal.kplex-modal .kplex-creation-types'),'Native materialization types');const element=doc.querySelector('.modal.kplex-modal');modal={modalEl:element,contentEl:element.querySelector('.modal-content'),close:()=>{if(element.isConnected)c.close(element)?.click();}};dialogs.push(modal);
  await select(modal.contentEl,'markdown');await choose(modal.contentEl,markdown,drawing);await select(modal.contentEl,'excalidraw');await select(modal.contentEl,'markdown');f.check(picker(modal.contentEl).value===markdown.path&&!tab(modal.contentEl,'placeholder'),'Materialization lost kind draft or offered Placeholder');await audit(modal,'materialize');await select(modal.contentEl,'excalidraw');await f.click(c.close(element));
  await p.createGhostNote(ghost,true,true,leaf);await f.until(()=>doc.querySelector('.modal.kplex-modal .kplex-creation-types'),'Reopened materialization');
  const reopened=doc.querySelector('.modal.kplex-modal'),reopenedContent=reopened.querySelector('.modal-content');
  dialogs.push({close:()=>{if(reopened.isConnected)c.close(reopened)?.click();}});f.check(tab(reopenedContent,'excalidraw')?.getAttribute('aria-selected')==='true','Materialization tab not remembered after X');await select(reopenedContent,'markdown');await f.click(c.close(reopened));
  await p.createGhostNote(ghost,true,true,leaf);await f.until(()=>doc.querySelector('.modal.kplex-modal .kplex-creation-types'),'Reopened Markdown materialization');
  const markdownReopen=doc.querySelector('.modal.kplex-modal'),markdownContent=markdownReopen.querySelector('.modal-content');
  dialogs.push({close:()=>{if(markdownReopen.isConnected)c.close(markdownReopen)?.click();}});f.check(tab(markdownContent,'markdown')?.getAttribute('aria-selected')==='true','Remembered Markdown lost to drawing template default');await select(markdownContent,'excalidraw');await f.click(c.close(markdownReopen));
  p.isExcalidrawAvailable=()=>false;modal=await openRelated();f.check(!tab(modal.contentEl,'excalidraw')&&tab(modal.contentEl,'markdown')?.getAttribute('aria-selected')==='true'&&tab(modal.contentEl,'placeholder'),'Unavailable companion fallback missing');modal.close();
  p.isExcalidrawAvailable=()=>true;modal=await openRelated();f.check(tab(modal.contentEl,'excalidraw')?.getAttribute('aria-selected')==='true','Unavailable companion fallback erased remembered Excalidraw');modal.close();await p.settingsWriteQueue;
  const savedPreferences=JSON.parse(await app.vault.adapter.read(app.vault.configDir+'/plugins/k-plex/data.json'));
  f.check(savedPreferences.newNodeCreationTab==='excalidraw','Explicit last-used tab was not durably saved');
  // Native onOpen restores its default page and search focus. Navigate only after that real
  // lifecycle receipt, otherwise late native initialization can replace a typed custom row.
  const openDescriptor=Object.getOwnPropertyDescriptor(app.setting,'onOpen'),onOpen=app.setting.onOpen;let opened=false,openError;
  const observedOpen=function(...args){try{const value=onOpen.apply(this,args);if(value&&typeof value.then==='function')value.then(()=>{opened=true;},error=>{openError=error;opened=true;});else opened=true;return value;}catch(error){openError=error;opened=true;throw error;}};
  const restoreOpen=()=>{if(app.setting.onOpen===observedOpen){if(openDescriptor)Object.defineProperty(app.setting,'onOpen',openDescriptor);else delete app.setting.onOpen;}};
  app.setting.onOpen=observedOpen;f.restores.push(restoreOpen);
  try{app.setting.open();await f.until(()=>opened,'Native Settings onOpen completion',10000);if(openError)throw openError;}finally{restoreOpen();}
  app.setting.openTabById('k-plex');await app.setting.openPagePath('k-plex',[t('settings.ui.ontology')]);
  const sourceField=()=>app.setting.getCurrentPageEl()?.querySelector('.kplex-folder-path-input input');
  await f.until(()=>sourceField(),'Native Markdown source folder suggester');await f.focus(sourceField().ownerDocument);
  await f.until(()=>sourceField()?.isConnected&&sourceField().ownerDocument.hasFocus()&&sourceField().getBoundingClientRect().width>0,'Current native Settings window/field');
  const settingsInput=sourceField(),row=settingsInput.closest('.setting-item');settingsInput.scrollIntoView({block:'center'});
  f.check(row.classList.contains('kplex-form-field')&&settingsInput.getAttribute('aria-label')===t('template.folder'),'Settings folder field bypasses shared layout/name');
  c.progress={phase:'Typing native Settings source folder',owner:f.owner(settingsInput.ownerDocument).id,connected:settingsInput.isConnected};
  try{await c.type(f,settingsInput,f.folder.slice(-10));}catch(error){throw Error(String(error)+'; native Settings focus: '+JSON.stringify({connected:settingsInput.isConnected,current:sourceField()===settingsInput,owner:f.owner(settingsInput.ownerDocument).id,rect:settingsInput.getBoundingClientRect().toJSON(),active:settingsInput.ownerDocument.activeElement?.outerHTML.slice(0,500)}));}
  await f.until(()=>[...settingsInput.ownerDocument.querySelectorAll('.kplex-folder-path-results button')].some(option=>option.textContent===f.folder),'Native folder suggestions');
  f.check(settingsInput.getBoundingClientRect().width>=row.getBoundingClientRect().width*.9,'Settings folder input is not full width');
  if(c.captureRoot){const shot=await f.owner(settingsInput.ownerDocument).webContents.capturePage();require('node:fs').writeFileSync(c.captureRoot+'/settings-folder-popup-'+c.destination+'.png',shot.toPNG());}
  await f.key(settingsInput.ownerDocument,'Enter',[],settingsInput);await f.until(()=>p.settings.markdownTemplateFolder===f.folder&&settingsInput.value===f.folder,'Folder autocomplete accepted exact path');
  await f.key(settingsInput.ownerDocument,'A',[process.platform==='darwin'?'meta':'control'],settingsInput);await f.key(settingsInput.ownerDocument,'Backspace',[],settingsInput);await f.until(()=>p.settings.markdownTemplateFolder===''&&settingsInput.value==='','Optional blank stays disabled');
  const rootInput=sourceField();c.progress={phase:'Typing explicit source root',owner:f.owner(rootInput.ownerDocument).id,connected:rootInput.isConnected};await c.type(f,rootInput,'/');await f.until(()=>p.settings.markdownTemplateFolder==='/','Explicit root remains distinct');await p.settingsWriteQueue;
  results.push({folderAutocomplete:true,blankDisabled:true,explicitRoot:true,typeDrafts:true,compactRelatedTemplates:true,relationshipNameTab:true,relationshipDetailsChevrons:true,lastTabAfterCancel:true,unsupportedFallbackPreservesTab:true,actualMarkdownTemplate:true,companion:'Injected availability for UI only'});return{results};
 }finally{for(const modal of dialogs.reverse())modal?.close();await f.cleanup();}
}

/** Run only inside an exact-build staging caller that owns full native-state restoration. */
export async function runCreationTypes(){
 const target=validateTarget({vaultName:process.env.KPLEX_TEST_VAULT_NAME,vaultPath:process.env.KPLEX_TEST_VAULT_PATH,configDir:process.env.KPLEX_TEST_CONFIG_DIR});
 const definitions='c.close='+nativeModalClose.toString()+';c.fixture='+nativeBatch270.toString()+';c.sessions='+nativeDocumentSessions.toString()+';c.type='+nativeText.toString()+';c.fixturePrefix="__kplex_creation_types_";c.destination='+JSON.stringify(process.env.KPLEX_CREATION_WINDOW==='window'?'window':'tab')+';c.captureRoot='+JSON.stringify(process.env.KPLEX_HOST_REPORT_DIR)+';c.originalData='+JSON.stringify(readFileSync(join(target.pluginDir,'data.json'),'utf8'))+';c.originalEnabled='+JSON.stringify(readFileSync(join(target.config,'community-plugins.json'),'utf8'))+';';
 return runControlledProbe('creation-types',creationTypes,definitions,['src/main.ts','src/settings.ts','src/ui/FolderPathInput.tsx','src/ui/NewRelatedNoteModal.ts','src/ui/CreateFolderNoteModal.ts','src/ui/MaterializeGhostModal.ts','src/ui/mobileModalViewport.ts','src/ui/components/DraggableDialog.ts','src/ui/components/FuzzySuggester.tsx','src/ui/features/CreationTypeTabs.tsx','src/ui/features/DrawingTemplateSelect.tsx','styles.css'],{maximumMs:420000});
}
