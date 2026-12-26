/** Controlled shared-file ordering through production plugin persistence/reconciliation methods. Native callback delivery is a separate lane. */
import assert from 'node:assert/strict';
import test from 'node:test';
import {colorEditorScenario} from './support/colorEditorBrowser.mjs';

const initialize=`
const check=(value,message)=>{if(!value)throw Error(message)},copy=value=>structuredClone(value);
const seed=await createAppearanceHost({noteTypeStyles:{Project:{fontSize:23}},showCrossLinks:true});
let disk=copy(seed.writes.at(-1));
const create=async()=>{
 const p=await createAppearanceHost(disk);p.writes=[];
 Object.assign(p,{actionPreferenceQueue:Promise.resolve(),actionPreferenceListeners:new Set(),graphLensListeners:new Set(),appearanceThemeListeners:new Set(),appearanceThemeActivation:0,externalSettingsRefresh:0,externalSettingsQueued:false,externalSettingsFailureNotified:false});
 p.work={presentation:0,semantic:0,invalidate:0,notify:0};
 p.index.refreshPresentationSettings=async()=>{p.work.presentation++};p.index.refreshSemanticSettings=async()=>{p.work.semantic++};p.index.invalidateSemanticPolicy=()=>p.work.invalidate++;p.index.notifyPresentation=()=>p.work.notify++;p.index.invalidateNodeVisuals=()=>{};
 p.loadData=async()=>copy(disk);p.saveData=async value=>{p.writes.push(copy(value));disk=copy(value)};
 p.initializeSettingsReconciliation(copy(disk));return p;
};
const drain=async p=>{for(let i=0;i<8;i++){await p.settingsReconciliation.reading;await p.settingsWriteQueue;await new Promise(r=>setTimeout(r,0));if(!p.settingsReconciliation.reading&&!p.externalSettingsQueued)break}};
const receive=async(p,value)=>{disk=copy(value);p.onExternalSettingsChange();await drain(p)};
const selected=raw=>raw.appearanceThemes.themes.find(theme=>theme.id===raw.appearanceThemes.selectedId);
`;
/** Keep every trial in a fresh real browser with the established native-shaped editor boundary. */
const scenario=body=>colorEditorScenario(`(async()=>{${initialize}\n${body}\nreturn true})()`);

test('canvas hint visibility persists and reloads without semantic work or losing unknown preferences',async()=>{
 assert.equal(await scenario(`
 const p=await create();check(p.settings.showCanvasHints===true,'Existing vaults keep canvas hints visible');
 p.settings.showCanvasHints=false;p.settings.futureCanvasPreference={retained:true};await p.saveSettings();
 check(disk.showCanvasHints===false&&disk.futureCanvasPreference.retained,'Persist the explicit opt-out and unknown data');
 check(p.work.semantic===0&&p.work.invalidate===0&&p.work.notify>0,'Hint visibility must notify canvases without semantic work');
 const reloaded=await create();check(reloaded.settings.showCanvasHints===false&&reloaded.settings.futureCanvasPreference.retained,'Keep hidden hints and unknown data after reload');
 reloaded.settings.showCanvasHints=true;await reloaded.saveSettings();
 check(disk.showCanvasHints===true&&reloaded.work.semantic===0&&reloaded.work.invalidate===0,'Showing hints again stays presentation-only');
 `),true);
});

test('local video thumbnails default on and preserve a saved opt-out',async()=>{
 assert.equal(await scenario(`
 const {DEFAULT_SETTINGS,migrateAndMergeSettings}=sourceModules;
 check(DEFAULT_SETTINGS.generateLocalVideoThumbnails===true&&migrateAndMergeSettings(null).generateLocalVideoThumbnails===true,'Fresh settings enable local video previews');
 check(migrateAndMergeSettings({showCrossLinks:true}).generateLocalVideoThumbnails===true,'Older saved settings adopt the default');
 const p=await create();p.settings.generateLocalVideoThumbnails=false;await p.saveSettings();
 const reloaded=await create();check(disk.generateLocalVideoThumbnails===false&&reloaded.settings.generateLocalVideoThumbnails===false,'Saving and reloading retains the explicit opt-out');
 check(reloaded.settings.allowRemoteNodeImages===false,'The local preview default does not grant remote image consent');
 `),true);
});

test('saved lens reflow and independent thumbnail sizes survive plugin reload without semantic work', async () => {
 assert.equal(await scenario(`
 const {migrateAndMergeSettings}=sourceModules;
 const old=migrateAndMergeSettings({graphLensesReflow:'true',nodeThumbnailSize:-3,nodeThumbnailHoverSize:1000});
 check(old.graphLensesReflow===false&&old.nodeThumbnailSize===24&&old.nodeThumbnailHoverSize===400,'Use safe defaults and bounds for old settings');
 const p=await create();
 check(p.settings.graphLensesReflow===false&&p.settings.nodeThumbnailSize===48&&p.settings.nodeThumbnailHoverSize===200,'Absent values use the new media defaults');
 const preview=migrateAndMergeSettings({nodeThumbnailSize:18,nodeThumbnailHoverSize:144});
 check(preview.nodeThumbnailSize===48&&preview.nodeThumbnailHoverSize===200,'The former preview defaults update together');
 const priorCustom=migrateAndMergeSettings({nodeThumbnailSize:32,nodeThumbnailHoverSize:144});
 check(priorCustom.nodeThumbnailSize===32&&priorCustom.nodeThumbnailHoverSize===144,'A saved range value remains available');
 p.settings.graphLensesReflow=true;p.settings.nodeThumbnailSize=28;p.settings.nodeThumbnailHoverSize=192;
 await p.saveSettings();
 const reloaded=await create();
 check(reloaded.settings.graphLensesReflow===true&&reloaded.settings.nodeThumbnailSize===28&&reloaded.settings.nodeThumbnailHoverSize===192,'Revive each saved setting independently');
 check(p.work.presentation>0&&p.work.semantic===0&&p.work.invalidate===0,'Reflow and media sizes must stay presentation-only');
 reloaded.settings.nodeThumbnailHoverSize=104;await reloaded.saveSettings();
 check(disk.nodeThumbnailSize===28&&disk.nodeThumbnailHoverSize===104,'Editing the hover frame does not change the inline size');
 `),true);
});

test('Add relationship restores both folding preferences and migrates the former single toggle', async () => {
 assert.equal(await scenario(`
 const {migrateAndMergeSettings}=sourceModules;
 const fold=settings=>[settings.addRelationshipOntologyExpanded,settings.addRelationshipDetailsExpanded];
 for(const [old,expected] of [
  [{},[true,true]],
  [{addRelationshipDetailsExpanded:false},[false,false]],
  [{addRelationshipDetailsExpanded:true},[true,true]],
  [{addRelationshipOntologyExpanded:false,addRelationshipDetailsExpanded:true},[false,true]],
 ]){
  check(JSON.stringify(fold(migrateAndMergeSettings(old)))===JSON.stringify(expected),'Legacy or inconsistent folding state was not normalized');
 }
 const p=await create();
 for(const expected of [[true,false],[true,true],[false,true],[false,false]]){
  [p.settings.addRelationshipOntologyExpanded,p.settings.addRelationshipDetailsExpanded]=expected;
  await p.saveSettings(false,false);
  const reloaded=await create();
  check(JSON.stringify(fold(disk))===JSON.stringify(expected)&&JSON.stringify(fold(reloaded.settings))===JSON.stringify(expected),'Both choices must survive writing and reopening data.json');
 }
 check(!p.work.semantic&&!p.work.invalidate,'Folding the form must stay out of semantic indexing');
 `),true);
});

test('calendar visibility publishes only canvas rendering while journal field memories remain workflow preferences',async()=>{
 assert.equal(await scenario(`
 const p=await create();p.settings.showDailyCalendar=false;p.settings.dailyNoteLinkFields={previous:'Yesterday',next:'Tomorrow'};
 await p.saveSettings(false,true);check(disk.showDailyCalendar===false&&disk.dailyNoteLinkFields.previous==='Yesterday','Journal preferences were not persisted');
 check(p.work.semantic===0&&p.work.invalidate===0&&p.work.notify>0,'Calendar chrome requested semantic work or failed to notify views');
 const effects=sourceModules.classifySettingsChange(sourceModules.captureSettingsPolicy({...p.settings,showDailyCalendar:true}),sourceModules.captureSettingsPolicy(p.settings));check(!effects.semanticInvalidation&&!effects.presentationFacets,'Calendar chrome changed semantic/facet policy');
 const reloaded=await create();check(reloaded.settings.showDailyCalendar===false&&reloaded.settings.dailyNoteLinkFields.next==='Tomorrow','Journal preferences did not survive reload');
 `),true);
});

test('startup preferences migrate independently and external device edits remain outside graph and theme policy',async()=>{
 assert.equal(await scenario(`
 const equal=(a,b,message)=>check(JSON.stringify(a)===JSON.stringify(b),message+' '+JSON.stringify([a,b]));
 const fresh=await createAppearanceHost(null,false);
 equal([fresh.settings.indexBeforeViewDesktop,fresh.settings.indexBeforeViewTablet,fresh.settings.indexBeforeViewMobile],[true,false,false],'Explicit fresh defaults');
 equal([fresh.settings.indexingModeDesktop,fresh.settings.indexingModeTablet,fresh.settings.indexingModeMobile],['eager','on-demand','on-demand'],'Device strategy defaults');
 const old=await createAppearanceHost({indexBeforeViewDesktop:false,indexBeforeViewTablet:true,indexBeforeViewMobile:'false',indexingMode:'on-demand',indexingModeTablet:'eager',indexingModeMobile:'invalid'});
 equal([old.settings.indexingModeDesktop,old.settings.indexingModeTablet,old.settings.indexingModeMobile],['eager','eager','on-demand'],'Missing device fields default independently of retired global mode');
 equal([old.settings.indexBeforeViewDesktop,old.settings.indexBeforeViewTablet,old.settings.indexBeforeViewMobile],[false,true,false],'Upgrade preserves false and validates each device');
 const a=await create(),b=await create();const theme=JSON.stringify(a.settings.appearanceThemes);
 a.settings.indexBeforeViewDesktop=false;a.settings.indexingModeDesktop='on-demand';await a.saveSettings(false,false);
 b.settings.indexBeforeViewTablet=true;b.settings.indexingModeTablet='eager';await b.saveSettings(false,false);await drain(a);await receive(a,disk);
 equal([a.settings.indexBeforeViewDesktop,a.settings.indexBeforeViewTablet],[false,true],'Different device roots merge');
 equal([a.settings.indexingModeDesktop,a.settings.indexingModeTablet],['on-demand','eager'],'Independent strategy roots merge');
 equal(a.work,{presentation:1,semantic:0,invalidate:0,notify:1},'Local no-op refresh plus incoming display notification; no semantic work');
 equal(b.work.semantic,0,'Writer does not request semantic work');
 equal(JSON.stringify(a.settings.appearanceThemes),theme,'Preferences do not edit stored appearance');
 const again=await createAppearanceHost(disk);equal([again.settings.indexBeforeViewDesktop,again.settings.indexBeforeViewTablet],[false,true],'Restart retains both fields');
 equal([again.settings.indexingModeDesktop,again.settings.indexingModeTablet],['on-demand','eager'],'Restart retains device modes');
 const imported=sourceModules.importExcaliBrainGraphSettings({indexingModeDesktop:'eager',indexingModeTablet:'on-demand',indexingModeMobile:'eager',indexBeforeViewDesktop:true,indexBeforeViewTablet:false,indexBeforeViewMobile:true},a.settings);
 equal([imported.indexBeforeViewDesktop,imported.indexBeforeViewTablet,imported.indexBeforeViewMobile],[false,true,false],'Foreign import excludes workflow preferences');
 equal([imported.indexingModeDesktop,imported.indexingModeTablet,imported.indexingModeMobile],['on-demand','eager','on-demand'],'Foreign imports cannot replace device modes');
 const before=sourceModules.captureSettingsPolicy(a.settings),after=sourceModules.captureSettingsPolicy({...a.settings,indexingModeDesktop:'eager',indexingModeTablet:'on-demand',indexingModeMobile:'eager',indexBeforeViewDesktop:true,indexBeforeViewTablet:false,indexBeforeViewMobile:true});
 equal(sourceModules.classifySettingsChange(before,after).changedKeys,[],'No semantic, search, layout or paint policy changes');
 check(!JSON.stringify(a.settings.appearanceThemes).includes('indexBeforeView')&&!JSON.stringify(a.settings.appearanceThemes).includes('indexingMode'),'Themes exclude startup policy');
 a.settings.indexBeforeViewMobile=true;a.saveData=async()=>{throw Error('Storage unavailable')};let failed=false;
 try{await a.saveSettings(false,false)}catch{failed=true}check(failed,'Failed preference write is reported');
 const restart=await createAppearanceHost(disk);equal(restart.settings.indexBeforeViewMobile,false,'Failed write cannot persist the new preference');

 `),true);
});

test('two running instances preserve received theme contents through unrelated writes and quiesce in both directions',async()=>{
 assert.equal(await scenario(`
 const a=await create(),b=await create();
 await a.updateStyleSettings(d=>{d.tagNodeStyles["#Project"].gateRadius=12});const first=copy(disk);await receive(b,first);
 check(b.settings.tagNodeStyles["#Project"].gateRadius===12,'Same-ID active appearance was not received');check(b.writes.length===0,'Receipt echoed a save');
 b.settings.hoverHighlightRequiresAlt=false;await b.saveSettings();check(selected(disk).appearance.semantic.tagNodeStyles["#Project"].gateRadius===12,'Unrelated B save restored old theme');
 await receive(a,disk);check(a.settings.hoverHighlightRequiresAlt===false&&a.settings.tagNodeStyles["#Project"].gateRadius===12,'A did not converge');
 await b.updateStyleSettings(d=>{d.tagNodeStyles["#Project"].strokeWidth=4});await receive(a,disk);a.settings.confirmFileDelete=false;await a.saveSettings();await receive(b,disk);
 check(b.settings.tagNodeStyles["#Project"].strokeWidth===4&&b.settings.confirmFileDelete===false,'Reverse direction lost a received field');
 const counts=[a.writes.length,b.writes.length];await receive(a,disk);await receive(b,disk);await new Promise(r=>setTimeout(r,50));check(JSON.stringify(counts)===JSON.stringify([a.writes.length,b.writes.length]),'Autonomous ping-pong');
 check(a.work.semantic===0&&b.work.semantic===0&&a.work.invalidate===0&&b.work.invalidate===0,'Presentation/workflow reception requested semantics');
 `),true);
});

test('equivalent keys and own echoes are no-ops; genuine remote A to B to A retires matching drafts',async()=>{
 assert.equal(await scenario(`
 const p=await create(),a=copy(disk),opening=p.captureAppearanceOwner();let updates=0;p.subscribeAppearanceThemes(()=>updates++);
 const reverse=value=>Array.isArray(value)?value.map(reverse):value&&typeof value==='object'?Object.fromEntries(Object.keys(value).reverse().map(key=>[key,reverse(value[key])])):value;
 await receive(p,reverse(a));check(updates===0&&p.work.presentation===0&&p.writes.length===0,'Key order manufactured a change');
 const b=copy(a);selected(b).appearance.semantic.tagNodeStyles["#Project"].gateRadius=9;await receive(p,b);check(!p.isAppearanceOwnerCurrent(opening),'Same-ID remote edit did not retire editor');
 await receive(p,a);check(!p.isAppearanceOwnerCurrent(opening)&&p.settings.tagNodeStyles["#Project"].gateRadius===undefined&&updates===2,'A-B-A was blacklisted or revived editor');
 let rejected=false;try{await p.updateStyleSettings(d=>{d.tagNodeStyles["#Project"].fontSize=44},opening)}catch{rejected=true}check(rejected&&p.writes.length===0,'Old draft wrote after A-B-A');
 const owner=p.captureAppearanceOwner(),metadata=copy(a);metadata.appearanceThemes.themes.find(theme=>theme.id==='native-base').name='Renamed inactive';await receive(p,metadata);
 check(p.isAppearanceOwnerCurrent(owner),'Inactive metadata retired active draft');await p.updateStyleSettings(d=>{d.tagNodeStyles["#Project"].fontSize=28},owner);check(disk.appearanceThemes.themes.find(theme=>theme.id==='native-base').name==='Renamed inactive','Active save lost received inactive metadata');
 `),true);
});

test('unstarted writes reconcile disk without a callback and preserve submission order including undo',async()=>{
 assert.equal(await scenario(`
 const p=await create(),remote=copy(disk);selected(remote).appearance.semantic.tagNodeStyles["#Project"].textColor='#abcdef';disk=remote;
 p.settings.showCrossLinks=false;await p.saveSettings();check(selected(disk).appearance.semantic.tagNodeStyles["#Project"].textColor==='#abcdef','Preflight missed unnotified disk replacement');
 let release;const hold=new Promise(r=>release=r);p.settingsWriteQueue=hold;
 p.settings.confirmFileDelete=false;const first=p.saveSettings();p.settings.confirmFileDelete=true;const second=p.saveSettings();release();await Promise.all([first,second]);
 check(p.writes.at(-2).confirmFileDelete===false&&p.writes.at(-1).confirmFileDelete===true,'Queued undo was lost or future edit serialized early');
 `),true);
});

test('captured replacement during an in-flight write survives its completion and the next unrelated save',async()=>{
 assert.equal(await scenario(`
 const p=await create(),remote=copy(disk);selected(remote).appearance.semantic.tagNodeStyles["#Project"].gateRadius=15;
 let entered,release;const began=new Promise(r=>entered=r),hold=new Promise(r=>release=r),store=p.saveData;let first=true;
 p.saveData=async value=>{if(first){first=false;entered();await hold}await store(value)};
 p.settings.confirmFileDelete=false;const saving=p.saveSettings();await began;disk=remote;p.onExternalSettingsChange();await p.settingsReconciliation.reading;
 p.settings.showCrossLinks=false;const next=p.saveSettings();release();await saving;await next;await drain(p);
 check(selected(disk).appearance.semantic.tagNodeStyles["#Project"].gateRadius===15&&disk.confirmFileDelete===false&&disk.showCrossLinks===false,'Observed remote or accepted local roots lost during write');
 check(p.settings.tagNodeStyles["#Project"].gateRadius===15,'Latest live remote appearance missing');check(p.writes.length===2,'Receipt emitted an extra write');
 `),true);
});

test('unchanged failed-write read-back retains a genuine candidate captured during storage',async()=>{
 assert.equal(await scenario(`
 const p=await create(),original=copy(disk),remote=copy(disk);selected(remote).appearance.semantic.tagNodeStyles["#Project"].gateRadius=17;
 let entered,release;const began=new Promise(r=>entered=r),hold=new Promise(r=>release=r),store=p.saveData;
 p.saveData=async()=>{entered();await hold;throw Error('controlled failed write')};
 p.settings.confirmFileDelete=false;const saving=p.saveSettings().then(()=>false,()=>true);await began;disk=remote;p.onExternalSettingsChange();await p.settingsReconciliation.reading;disk=original;release();
 check(await saving,'Failed write falsely accepted');await drain(p);p.saveData=store;p.settings.showCrossLinks=false;await p.saveSettings();
 check(selected(disk).appearance.semantic.tagNodeStyles["#Project"].gateRadius===17&&disk.showCrossLinks===false,'Unchanged read-back discarded captured incoming proof');
 `),true);
});

test('a pending same-owner control conflicts explicitly instead of recreating a remotely removed style',async()=>{
 assert.equal(await scenario(`
 const p=await create();let release;const hold=new Promise(r=>release=r);p.settingsWriteQueue=hold;
 const owner=p.captureAppearanceOwner(),saving=p.updateStyleSettings(d=>{d.tagNodeStyles["#Project"].fontSize=40},owner).then(()=>false,()=>true);
 const remote=copy(disk);delete selected(remote).appearance.semantic.tagNodeStyles["#Project"];disk=remote;p.onExternalSettingsChange();await p.settingsReconciliation.reading;release();
 check(await saving,'Stale queued appearance was accepted');await drain(p);check(!p.settings.tagNodeStyles["#Project"]&&p.writes.length===0,'Removed style resurrected');
 `),true);
});

test('malformed and missing replacements keep valid state, block overwrite, recover later and fence unload',async()=>{
 assert.equal(await scenario(`
 const p=await create(),valid=copy(disk);await receive(p,null);check(p.settings.tagNodeStyles["#Project"].fontSize===23&&p.writes.length===0,'Missing file installed defaults');
 p.settings.showCrossLinks=false;await p.saveSettings();check(p.writes.length===0&&window.notices.length>0,'Unaccepted file overwritten or refusal not explained');
 await receive(p,{...valid,hierarchy:42});check(p.settings.tagNodeStyles["#Project"].fontSize===23,'Malformed container installed');
 await receive(p,valid);p.settings.showCrossLinks=false;await p.saveSettings();check(disk.showCrossLinks===false,'Valid receipt did not recover');
 let resolve;const held=new Promise(r=>resolve=r);p.loadData=()=>held;p.onExternalSettingsChange();p.unloading=true;p.settingsReconciliation.dispose();const before=p.settings;resolve(valid);await drain(p);check(p.settings===before,'Unloaded plugin revived');
 `),true);
});

test('newest notification fences a held read, and old native scalar events cannot write the received value back',async()=>{
 assert.equal(await scenario(`
 const p=await create(),tab=new sourceModules.KplexSettingTab({workspace:{on:()=>({}),offref:()=>{}}},p),old=copy(disk),latest=copy(disk);
 const key=tab.receivedControlKey('showCrossLinks');latest.showCrossLinks=false;let release,entered;
 const held=new Promise(r=>release=r),began=new Promise(r=>entered=r),read=p.loadData;let first=true;
 p.loadData=async()=>{if(first){first=false;entered();return held}return read()};p.onExternalSettingsChange();await began;disk=latest;p.onExternalSettingsChange();release(old);await drain(p);
 check(p.settings.showCrossLinks===false,'Older held read won');await tab.setControlValue(key,true);check(p.writes.length===0&&p.settings.showCrossLinks===false,'Retired scalar handler overwrote receipt');
 await tab.setControlValue(tab.receivedControlKey('showCrossLinks'),true);check(disk.showCrossLinks===true,'Fresh scalar handler could not save');tab.disposeActionSettings();
 `),true);
});

test('failed writes reconcile read-back without replay; unsupported containers survive unrelated saves',async()=>{
 assert.equal(await scenario(`
 const p=await create(),store=p.saveData;let first=true;
 p.saveData=async value=>{if(first){first=false;throw Error('Expected before-storage failure')}await store(value)};
 p.settings.confirmFileDelete=false;let failed=false;try{await p.saveSettings()}catch{failed=true}check(failed&&p.writes.length===0,'Failed storage claimed success');await p.saveSettings();check(disk.confirmFileDelete===false&&p.writes.length===1,'Retry lost actual local intent');
 const future=copy(disk);future.appearanceThemes={version:999,opaque:{preserve:['x',1]}};future.colorPreferences={version:999,opaque:{keep:true}};future.actionPreferences={version:999,opaque:{keys:['y']}};
 await receive(p,future);check(p.settings.appearanceThemesFuture?.version===999&&p.settings.actionPreferencesFuture?.version===999,'Future containers lost');
 p.settings.hoverHighlightRequiresAlt=false;await p.saveSettings();check(JSON.stringify(disk.appearanceThemes)===JSON.stringify(future.appearanceThemes)&&JSON.stringify(disk.colorPreferences)===JSON.stringify(future.colorPreferences)&&JSON.stringify(disk.actionPreferences)===JSON.stringify(future.actionPreferences),'Fallback rendering overwrote future data');
 `),true);
});

test('rapid mixed presentation receipts do not lose a pending real semantic refresh or hold the disk queue',async()=>{
 assert.equal(await scenario(`
 const p=await create(),ontology=copy(disk),paint=copy(disk);ontology.hierarchy.parents=['Ancestor'];paint.hierarchy.parents=['Ancestor'];paint.showCrossLinks=false;
 let release,entered;const held=new Promise(r=>release=r),began=new Promise(r=>entered=r);p.index.refreshPresentationSettings=async()=>{p.work.presentation++;entered();await held};
 await receive(p,ontology);await began;await receive(p,paint);check(p.work.semantic===0,'Held presentation did not remain held');
 p.settings.confirmFileDelete=false;const save=p.saveSettings();await p.settingsWriteQueue;check(disk.confirmFileDelete===false&&disk.hierarchy.parents[0]==='Ancestor','Slow refresh held or corrupted the disk queue');
 release();await save;await new Promise(r=>setTimeout(r,0));check(p.work.semantic>0,'Later paint receipt lost the genuine semantic refresh');
 `),true);
});

test('action drafts queued before a remote replacement reject instead of restoring old shortcuts',async()=>{
 assert.equal(await scenario(`
 const p=await create();let release;const hold=new Promise(r=>release=r);p.actionPreferenceQueue=hold;
 const draft=copy(p.settings.actionPreferences);draft.publishedCommands['search.focus']=true;
 const pending=p.updateActionPreferences(draft).then(()=>false,()=>true),remote=copy(disk);remote.actionPreferences.publishedCommands['search.focus']=false;remote.actionPreferences.publishedCommands['pin.toggle']=false;
 await receive(p,remote);release();check(await pending,'Stale action snapshot accepted');check(p.writes.length===0&&p.settings.actionPreferences.publishedCommands['pin.toggle']===false,'Remote shortcuts overwritten');
 `),true);
});

test('startup receipts survive absent consumers without initializing themes or echoing a migration save',async()=>{
 assert.equal(await scenario(`
 const p=await create(),old=copy(disk);delete old.appearanceThemes;old.tagNodeStyles['#Project']={fontSize:21};const incoming=copy(old);incoming.tagNodeStyles["#Project"].fontSize=31;
 p.settingsReconciliation.dispose();p.settingsReconciliation=undefined;p.settings=sourceModules.migrateAndMergeSettings(old);p.savedSettingsPolicy=sourceModules.captureSettingsPolicy(p.settings);p.index=undefined;disk=incoming;
 p.onExternalSettingsChange();p.initializeSettingsReconciliation(old);await drain(p);
 check(p.settings.tagNodeStyles["#Project"].fontSize===31&&p.writes.length===0,'Startup lost a pending receipt or echoed it');
 await p.updateStyleSettings(()=>{},p.captureAppearanceOwner(),{initializeThemes:{existing:true}});await p.persistSettingsSnapshot(true);
 check(p.settings.appearanceThemes===undefined&&p.writes.length===0,'Receipt caused theme creation or migration write-back');
 `),true);
});

test('an event-style stale scalar save reports refusal without an unhandled rejection',async()=>{
 assert.equal(await scenario(`
 const p=await create();let release;const hold=new Promise(r=>release=r);p.settingsWriteQueue=hold;const unhandled=[];
 const observe=event=>{unhandled.push(String(event.reason));event.preventDefault()};window.addEventListener('unhandledrejection',observe);
 p.settings.showCrossLinks=false;void p.saveSettings();const remote=copy(disk);remote.showCrossLinks=false;disk=remote;p.onExternalSettingsChange();await p.settingsReconciliation.reading;release();await drain(p);await new Promise(r=>setTimeout(r,10));
 window.removeEventListener('unhandledrejection',observe);check(unhandled.length===0&&p.writes.length===0&&window.notices.length>0,'Stale event save escaped or silently wrote');
 `),true);
});

test('an imperative live mutation cannot alter the accepted baseline or turn a duplicate receipt into a remote conflict',async()=>{
 assert.equal(await scenario(`
 const p=await create(),legacy=copy(disk);delete legacy.appearanceThemes;legacy.tagNodeStyles["#Project"].fontSize=31;await receive(p,legacy);
 const owner=p.captureAppearanceOwner();p.settings.tagNodeStyles["#Project"].fontSize=39;await receive(p,legacy);
 check(p.settings.tagNodeStyles["#Project"].fontSize===39&&p.isAppearanceOwnerCurrent(owner),'Mutable live style leaked into accepted baseline');check(p.writes.length===0,'Duplicate receipt wrote');
 `),true);
});

test('a same-ID receipt freezes the actual dirty style editor until discard, while a fresh editor sees the deletion',async()=>{
 assert.equal(await scenario(`
 const p=await create(),tab=new sourceModules.KplexSettingTab({workspace:{on:()=>({}),offref:()=>{}}},p);tab.openNodeStyleEditor("#Project");
 const modal=sourceModules.TestModal.instances.at(-1),input=modal.contentEl.querySelector('input[aria-label="'+p.translator('styles.fontSize')+'"]');input.value='33';input.dispatchEvent(new Event('input',{bubbles:true}));
 const remote=copy(disk);delete selected(remote).appearance.semantic.tagNodeStyles["#Project"];await receive(p,remote);
 check(modal.modalEl.isConnected&&!modal.canEdit()&&input.value==='33','Received deletion discarded or left dirty draft writable');
 const before=p.writes.length;[...modal.contentEl.querySelectorAll('button')].find(button=>button.textContent===p.translator('common.save'))?.click();check(p.writes.length===before&&!p.settings.tagNodeStyles["#Project"],'Stale native style editor recreated removed rule');modal.close();
 tab.openNodeStyleEditor(null);const fresh=sourceModules.TestModal.instances.at(-1);check(fresh.canEdit(),'Fresh editor inherited stale epoch');fresh.close();tab.disposeActionSettings();
 `),true);
});

test('same-device concurrent style edits merge fields and a received palette deletion stays deleted on later workflow saves',async()=>{
 assert.equal(await scenario(`
 const p=await create(),owner=p.captureAppearanceOwner();await Promise.all([p.updateStyleSettings(d=>{d.tagNodeStyles["#Project"].fontSize=30},owner),p.updateStyleSettings(d=>{d.tagNodeStyles["#Project"].strokeWidth=3},owner)]);
 check(p.settings.tagNodeStyles["#Project"].fontSize===30&&p.settings.tagNodeStyles["#Project"].strokeWidth===3,'Remote fencing broke local field merging');
 await p.updateStyleSettings(d=>{d.colorPreferences.palette.push({id:'temporary',name:'Temporary',light:'#123456',dark:'#abcdef'});d.tagNodeStyles["#Project"].textColor={kind:'palette',id:'temporary'}});
 const remote=copy(disk),active=selected(remote);active.appearance.semantic.colorPreferences.palette=[];delete active.appearance.semantic.tagNodeStyles["#Project"].textColor;remote.colorPreferences.palette=[];delete remote.tagNodeStyles["#Project"].textColor;
 await receive(p,remote);p.settings.confirmFileDelete=false;await p.saveSettings();check(disk.colorPreferences.palette.length===0&&selected(disk).appearance.semantic.colorPreferences.palette.length===0&&!disk.tagNodeStyles["#Project"].textColor,'Received palette/style deletion resurrected');
 `),true);
});

test('exact read-back confirms a write that committed before rejecting; refresh failure never replays or reverts reception',async()=>{
 assert.equal(await scenario(`
 const p=await create(),store=p.saveData;let first=true;p.saveData=async value=>{await store(value);if(first){first=false;throw Error('Expected post-commit storage rejection')}};
 await p.updateStyleSettings(d=>{d.tagNodeStyles["#Project"].fontSize=34});check(p.settings.tagNodeStyles["#Project"].fontSize===34&&p.writes.length===1,'Confirmed durable style was reported unsaved or replayed');
 p.settings.confirmFileDelete=false;await p.saveSettings();check(disk.tagNodeStyles["#Project"].fontSize===34&&p.writes.length===2,'Next write conflicted with confirmed local read-back');
 const incoming=copy(disk);selected(incoming).appearance.semantic.tagNodeStyles["#Project"].fontSize=35;const count=p.writes.length;
 p.index.refreshPresentationSettings=async()=>{throw Error('Expected receiving-view refresh failure')};await receive(p,incoming);await new Promise(r=>setTimeout(r,0));
 check(p.settings.tagNodeStyles["#Project"].fontSize===35&&p.writes.length===count,'Refresh failure rolled back or echoed reception');check(window.notices.includes(p.translator('settingsSync.refreshPending')),'Applied/pending refresh was not explained');
 `),true);
});
