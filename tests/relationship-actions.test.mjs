/**
 * Runs the production relationship commit, navigation camera and pointer-drop callbacks with bounded host doubles.
 * Source extraction isolates native shells without replacing the behavior under test. Actual evidence
 * tooltip callbacks distinguish quoted property references from descriptive source-kind labels.
 */
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import test from "node:test";
import ts from "typescript";

// The real convergence adapter is exercised with host events, not replaced by an immediate success.
const metadataTemp = mkdtempSync(join(tmpdir(), "kplex-created-metadata-"));
process.on("exit", () => rmSync(metadataTemp, { recursive: true, force: true }));
await build({ stdin: { contents: 'export * from "./src/adapters/obsidian/relationshipMetadataWrite"; export {canIndexPath} from "./src/adapters/obsidian/indexPathPolicy"; export {PartialRelatedFileError} from "./src/adapters/obsidian/relatedFileOutcome"; export {ReciprocalRelationshipWriteError} from "./src/adapters/obsidian/reciprocalRelationshipWrite"; export {gateCreationRole,gateGroupRole} from "./src/ui/features/gateRelationshipIntent"; export { normalizeFieldName } from "./src/core/contracts/fieldName"; export { relationLabel } from "./src/core/plex/directionalRelationCaption"; export { captureSurfaceContinuation } from "./src/ui/surfaceContinuation"; export { createTranslator } from "./src/lang/index"; export {TAG_ROOT_PATH} from "./src/core/graph/tagPaths";', resolveDir: fileURLToPath(new URL("..", import.meta.url)) },
  outfile: join(metadataTemp, "observer.mjs"), bundle: true, platform: "node", format: "esm" });
const { canIndexPath,gateCreationRole,gateGroupRole,writeRelationshipMetadata, PartialRelatedFileError, SavedRelationshipPendingError: ActualSavedPendingError, ReciprocalRelationshipWriteError, normalizeFieldName: actualNormalizeFieldName, relationLabel: label, captureSurfaceContinuation, createTranslator, TAG_ROOT_PATH }
  = await import(pathToFileURL(join(metadataTemp, "observer.mjs")));

/** Compile a production callback/method; class-field arrows capture the supplied owning instance. */
function productionFunction(path, name, dependencies) {
  dependencies={plugin:{settings:{}},settings:{},canIndexPath,gateCreationRole,gateGroupRole,PartialRelatedFileError,ReciprocalRelationshipWriteError,continuation:"return",
    canEditCanvas:()=>true,captureCanvasMutation:()=>()=>true,elastic:undefined,currentElastic:{current:undefined},spatialPointer:{current:null},updateSpatialPointer:()=>false,...dependencies};
  if(dependencies.plugin)dependencies.plugin.settings??={};
  const source = ts.createSourceFile(path, readFileSync(new URL(`../${path}`, import.meta.url), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let expression;
  function visit(node) {
    if (expression) return;
    if (ts.isVariableDeclaration(node) && node.name.getText(source) === name && node.initializer) expression = node.initializer.getText(source);
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) expression = node.getText(source);
    if (ts.isMethodDeclaration(node) && node.name.getText(source) === name) expression = `${node.modifiers?.some(modifier => modifier.kind === ts.SyntaxKind.AsyncKeyword) ? "async " : ""}function ${name}${node.getText(source).slice(node.getText(source).indexOf("("))}`;
    if (ts.isPropertyDeclaration(node) && node.name.getText(source) === name && node.initializer) expression = `function (...args) { return (${node.initializer.getText(source)})(...args); }`;
    ts.forEachChild(node, visit);
  }
  visit(source);
  assert(expression, `${path} must define ${name}`);
  const output = ts.transpileModule(`const selected = ${expression.replace(/^export\s+/, "")};`, { compilerOptions: { target: ts.ScriptTarget.ES2021, module: ts.ModuleKind.None } }).outputText;
  return Function(...Object.keys(dependencies), `${output}\nreturn selected;`)(...Object.values(dependencies));
}

const tagMembershipPair = productionFunction("src/ui/structuralConnectionActions.ts", "tagMembershipPair", {TAG_ROOT_PATH});
const eligibleRelationshipOwner = productionFunction("src/adapters/obsidian/relationshipOwner.ts", "eligibleRelationshipOwner", {});
const structuralDropKind = productionFunction("src/ui/StructuralNodeDropActions.ts", "structuralDropKind", {tagMembershipPair});

/** A physical field called Child is authored ontology, not the renderer's synthetic role caption. */
test('an authored singleton connector field survives adding and removing a second field',()=>{
 for(const field of ['Child','Parent','Challenger','Previous','Next']){
  assert.equal(label(field,true),field,'Explicit singleton '+field+' is visible when labels are enabled');
  assert.equal(label(field+', Custom field',true),field+', Custom field');
  assert.equal(label(field,true),field,'Removing the second field retains the first');
  assert.equal(label(field,false),null,'Inferred role wording remains suppressed');
 }
 for(const token of ['file-tree','folder-tree','tag-tree','inferred-link','sibling','attachment'])assert.equal(label(token,true),null,'Topology token '+token+' is not an ontology caption');
 assert.equal(label('Custom field',true),'Custom field');assert.equal(label('  ',true),null);
});

/** Minimal Markdown-backed graph page retaining exact endpoint paths and canonical identity. */
function page(path) { return { path, file: { path, extension: "md" }, neighbours: new Map() }; }

/** The actual connector hint quotes field coordinates but leaves role/type and source-kind prose plain. */
test("connector evidence tooltip shares semantic reference quoting without quoting source-kind descriptions", () => {
  const RelationType={DEFINED:1,INFERRED:2},translate=createTranslator("en");
  const roleLabels=productionFunction("src/ui/PlexGraph.tsx","EVIDENCE_ROLE_LABEL",{}),sourceLabels=productionFunction("src/ui/PlexGraph.tsx","EVIDENCE_SOURCE_LABEL",{});
  const relationTypeText=productionFunction("src/ui/PlexGraph.tsx","relationTypeText",{RelationType});
  const semanticSceneEdge=productionFunction("src/ui/plexViews/scene.ts","semanticSceneEdge",{});
  const tooltip=productionFunction("src/ui/PlexGraph.tsx","edgeEvidenceTooltipText",{semanticSceneEdge,EVIDENCE_ROLE_LABEL:roleLabels,EVIDENCE_SOURCE_LABEL:sourceLabels,relationTypeText});
  const decisions=[
    {active:true,evidence:{fieldName:'Child "reference"',sourceKind:"frontmatter-ontology",role:"child",relationType:1}},
    {active:true,evidence:{sourceKind:"obsidian-link",role:"child",relationType:2}},
    {active:false,evidence:{fieldName:"Parent",sourceKind:"inline-ontology",role:"parent",relationType:1}},
  ];
  const index={explainRelationship:()=>({resolvedRoles:[],hidden:false,decisions})};
  assert.equal(tooltip(index,{sourcePath:"A.md",targetPath:"B.md"},translate),
    '"Child "reference"" — Child · Defined\n'+translate("graph.sourceResolvedLink")+' — Child · Inferred\n"Parent" — Parent · Defined · overridden');
});

/** Native Escape cancellation retains the exact originating Plex, not mutable workspace focus. */
test("shared menu Escape restores its owning Plex and releases owning-document listeners", async () => {
  const listeners=new Map(),doc={addEventListener:(kind,fn)=>listeners.set(kind,fn),removeEventListener:(kind,fn)=>{if(listeners.get(kind)===fn)listeners.delete(kind);}};
  doc.defaultView=doc;
  doc.setTimeout=setTimeout;doc.clearTimeout=clearTimeout;
  const host={view:{containerEl:{isConnected:true},getViewType:()=>"plex"}},other={view:{getViewType:()=>"image"}};
  const workspace={focused:other,setActiveLeaf(leaf){this.focused=leaf;}};
  Object.defineProperty(workspace,"activeLeaf",{get(){throw new Error("Deprecated activeLeaf must not be read");}});
  const context={app:{workspace},activeKplexMenu:null,activeKplexMenuDocument:null,activeKplexMenuLeaf:null,kplexMenuOutsidePointerDown:()=>{}};
  for(const name of ["dismissKplexMenu","trackKplexMenu","showKplexMenuAtPosition","showKplexMenuAtMouseEvent","kplexMenuEscapeKeyDown"])context[name]=productionFunction("src/main.ts",name,{KPLEX_VIEW_TYPE:"plex",KPLEX_SIDEPANEL_VIEW_TYPE:"sidepanel"}).bind(context);
  const makeMenu=()=>({hidden:0,onHide(fn){this.callback=fn;},hide(){this.hidden++;workspace.focused=other;this.callback?.();}});
  const first=makeMenu();first.showAtPosition=function(){this.callback?.();};context.showKplexMenuAtPosition(first,{x:0,y:0},doc,host);
  assert.equal(context.activeKplexMenu,first,"Show's initial hide must not discard the displayed menu lifetime");
  assert.equal(context.activeKplexMenuLeaf,host,"Explicit menu owner wins even when workspace focus is a different leaf");
  let prevented=0,stopped=0;context.kplexMenuEscapeKeyDown({key:"Escape",preventDefault:()=>prevented++,stopImmediatePropagation:()=>stopped++});
  assert.equal(workspace.focused,host);assert.equal(first.hidden,1);assert.equal(listeners.size,0);assert.equal(prevented,1);assert.equal(stopped,1);
  const second=makeMenu();context.trackKplexMenu(second,doc,host);
  first.callback();assert.equal(context.activeKplexMenu,second,"Old hide callback cannot dispose a replacement menu");
  second.hide();assert.equal(workspace.focused,other,"Native action dismissal must not restore the host");await new Promise(done=>setTimeout(done,5));assert.equal(listeners.size,0);assert.equal(context.activeKplexMenu,null);
  const third=makeMenu();context.trackKplexMenu(third,doc,host);
  third.hide();context.kplexMenuEscapeKeyDown({key:"Escape",preventDefault:()=>{},stopImmediatePropagation:()=>{}});
  assert.equal(workspace.focused,host,"Earlier host hide cannot retire cancellation before our Escape listener");await Promise.resolve();assert.equal(listeners.size,0);
});

test("menu origin is precise across simultaneous Plex and sidepanel leaves and pop-out documents", () => {
  const listeners=new Map();
  const doc={addEventListener:(kind,fn)=>listeners.set(kind,fn),removeEventListener:(kind,fn)=>{if(listeners.get(kind)===fn)listeners.delete(kind);}};
  doc.defaultView=doc;doc.setTimeout=setTimeout;doc.clearTimeout=clearTimeout;
  const mainPlex={view:{containerEl:{isConnected:true},getViewType:()=>"plex"}};
  const sidepanel={view:{containerEl:{isConnected:true},getViewType:()=>"sidepanel"}};
  const detached={view:{containerEl:{isConnected:false},getViewType:()=>"plex"}};
  const focused=[];
  const context={app:{workspace:{getLeaf(){throw new Error("Must not create a leaf");},getMostRecentLeaf(){throw new Error("Must not guess recent focus");},getActiveViewOfType(){throw new Error("Must not guess active view");},setActiveLeaf(leaf,options){focused.push([leaf,options]);}}},activeKplexMenu:null,activeKplexMenuDocument:null,activeKplexMenuLeaf:null,kplexMenuOutsidePointerDown:()=>{}};
  for(const name of ["dismissKplexMenu","trackKplexMenu","showKplexMenuAtPosition","showKplexMenuAtMouseEvent","kplexMenuEscapeKeyDown"])context[name]=productionFunction("src/main.ts",name,{KPLEX_VIEW_TYPE:"plex",KPLEX_SIDEPANEL_VIEW_TYPE:"sidepanel"}).bind(context);
  const menu=()=>({onHide(fn){this.callback=fn;},hide(){this.callback?.();},showAtMouseEvent(){},showAtPosition(){}});
  context.showKplexMenuAtPosition(menu(),{x:10,y:20},doc,mainPlex);
  context.kplexMenuEscapeKeyDown({key:"Escape",preventDefault(){},stopImmediatePropagation(){}});
  context.showKplexMenuAtMouseEvent(menu(),{view:{document:doc}},sidepanel);
  context.kplexMenuEscapeKeyDown({key:"Escape",preventDefault(){},stopImmediatePropagation(){}});
  assert.deepEqual(focused,[[mainPlex,{focus:true}],[sidepanel,{focus:true}]]);
  context.showKplexMenuAtPosition(menu(),{x:10,y:20},doc,detached);
  context.kplexMenuEscapeKeyDown({key:"Escape",preventDefault(){},stopImmediatePropagation(){}});
  assert.equal(focused.length,2,"Detached graph leaf must not be restored");
  assert.equal(listeners.size,0,"Cancel and release must clean up listeners in the owning document");
});

for (const role of ["parent", "child", "left", "right"]) {
  test(`existing-target ${role} Link prepares the exact pair and awaits saved canonical publication`, async () => {
    const staleOrigin = page("Origin.md"), staleTarget = page("Target.md"), origin = page(staleOrigin.path), target = page(staleTarget.path);
    staleOrigin.file = origin.file; staleTarget.file = target.file;
    const frontmatter = {}, events = [];
    const context = { app: { vault: { getFileByPath: path => path === origin.path ? origin.file : path === target.path ? target.file : null } }, translator: key => key, index: {
      withForegroundPriority: async work => work(),
      prepareRelationshipPair: async (...paths) => { events.push(["prepare", ...paths]); return true; },
      isSemanticWriteReady: () => true, get: path => path === origin.path ? origin : target,
      gateNeighbourPaths: current => { assert.equal(current, origin); return new Set(); }, isConnected: () => false,
    }, managedMetadataWrites: new Map(), pruneManagedMetadataWrites: () => {}, allOntologyFields: () => ["custom ontology"],
      referenceForPage: (current, storage) => { assert.equal(current, target); assert.equal(storage, origin.file); return "[[Target]]"; },
      mutateRelationshipMetadata: async (file, fields, update) => { assert.equal(file, origin.file); events.push(["write"]); update(frontmatter); },
    };
    for (const name of ["prepareRelationshipMutation", "publishSavedRelationship", "writeRelationship"]) context[name] = productionFunction("src/main.ts", name,
      { normalizeFieldName: value => value.toLowerCase().trim(), SavedRelationshipPendingError: class extends Error {} });
    const commit = productionFunction("src/main.ts", "createRelationToPage", { Notice: class {} });
    await commit.call(context, staleOrigin, role, staleTarget, "custom ontology");
    assert.deepEqual(frontmatter, { "custom ontology": ["[[Target]]"] });
    assert.deepEqual(events, [["prepare", origin.path, target.path], ["write"], ["prepare", origin.path, target.path]]);
  });
}

test("existing-target Link refuses unavailable exact pair authority before any write", async () => {
  const origin = page("Origin.md"), target = page("Target.md");
  const context = { app: { vault: { getFileByPath: path => path === origin.path ? origin.file : path === target.path ? target.file : null } }, translator: key => key, index: { withForegroundPriority: async work => work(), prepareRelationshipPair: async () => false },
    writeRelationship: () => assert.fail("An unready pair must not mutate the vault"),
    prepareRelationshipMutation: productionFunction("src/main.ts", "prepareRelationshipMutation", {}) };
  const commit = productionFunction("src/main.ts", "createRelationToPage", { Notice: class {} });
  await assert.rejects(commit.call(context, origin, "child", target, "children"), /relation.preparingRelationship/);
});

/** Actual UI catches report saved commitment without closing or retrying a pending write. */
for (const shell of ["composer", "details"]) {
  test(`saved pending ${shell} notice preserves saved commitment without closing`, async () => {
    class SavedRelationshipPendingError extends Error {}
    class PartialRelatedFileError extends Error {}
    const notices = [], commits = [], error = new SavedRelationshipPendingError("Saved; graph pending");
    const target = page("Target.md");
    const Notice = class { constructor(message) { notices.push(message); } };
    if (shell === "composer") {
      const report = productionFunction("src/ui/NewRelatedNoteModal.ts", "reportFailure", {
        Notice, SavedRelationshipPendingError, PartialRelatedFileError,
        role: "child", ontology: "Children", session: { isSessionOpen: () => true, rememberGenericSelection: async () => {} },
        setSavedPending: () => {}, setPartialFile: () => {}, onCommitted: result => commits.push(result),
        plugin: { index: { get: () => undefined } },
      });
      report(error, target);
    } else {
      const confirm = productionFunction("src/ui/RelationModal.ts", "confirm", { Notice, SavedRelationshipPendingError, refreshCapturedPage: (_plugin, value) => value });
      await confirm.call({ opened: true, busy: false, canSave: () => true, updateSaveButton: () => {}, close: () => commits.push("closed"),
        semanticRole: "child", selectedField: "Children", options: { mode: "relink", fixedTarget: target, origin: page("Origin.md"), onCommitted: result => commits.push(result) },
        plugin: { translator: key => key, relinkCentralNeighbour: async () => { throw error; } },
      });
    }
    assert.deepEqual(notices, [error.message]); assert.deepEqual(commits, [{ state: "saved-pending", page: target }]);
  });
}

/** Extract shared chip eligibility/menu callbacks with canonical gate membership supplied by the index port. */
function historyFixture(targetKind="history") {
  const origin=page("Origin.md"),target=page("Target.md"),menus=[],actions=[],structural=[],blocked=new Map();
  class Menu {
    constructor(){this.items=[];}
    addItem(configure){const item={setTitle(value){this.title=value;return this;},setIcon(){return this;},onClick(callback){this.click=callback;return this;}};configure(item);this.items.push(item);return this;}
  }
  const chip={dataset:targetKind==="pinned"?{kplexPinnedPath:target.path}:{kplexHistoryPath:target.path}};
  const ownerDocument={elementFromPoint:()=>({closest:selector=>selector.includes("kplex-history-path")&&selector.includes("kplex-pinned-path")?chip:null})};
  const snapshot={mounted:true,interactionRevision:1,center:{identity:origin.path}};
  const dependencies={structuralDropKind,Menu,captureSurfaceContinuation,viewport:{current:{isConnected:true,ownerDocument}},actionSurfaceId:"history-fixture",index:{get:path=>path===origin.path?origin:path===target.path?target:undefined,gateNeighbourPaths:(current,gate)=>{assert.equal(current,origin);return blocked.get(gate)??new Set();}},translate:key=>key,hostLeaf:{},clearHoverIntent:()=>{},
    plugin:{openStructuralNodeDrop:(origin,target)=>{if(!structuralDropKind(origin,target))return false;structural.push({origin,target});return true;},actionManager:{readSnapshot:()=>snapshot},showKplexMenuAtPosition:(menu,coordinates,document,leaf)=>{assert.equal(document,ownerDocument);assert.equal(leaf,dependencies.hostLeaf);assert.deepEqual(coordinates,{x:30,y:40});menus.push(menu);},openRelationModal:options=>actions.push(options)}};
  dependencies.relationshipDropRoles=productionFunction("src/ui/PlexGraph.tsx","relationshipDropRoles",dependencies);
  dependencies.historyRelationshipTarget=productionFunction("src/ui/PlexGraph.tsx","historyRelationshipTarget",dependencies);
  dependencies.openHistoryRelationshipMenu=productionFunction("src/ui/PlexGraph.tsx","openHistoryRelationshipMenu",dependencies);
  return {origin,target,menus,actions,structural,ownerDocument,dependencies,blocked,chip};
}

for (const kind of ["History", "Pinned"]) test(`a Canvas destination in ${kind} accepts gate and body drops without an indexed page`, () => {
  const {origin,target,menus,actions,ownerDocument,dependencies,chip} = historyFixture();
  target.path = "Maps/Workshop planning map.canvas";
  target.file.path = target.path;
  target.file.extension = "canvas";
  chip.dataset = {[`kplex${kind}Path`]:target.path,[`kplex${kind}Canvas`]:target.path};
  dependencies.index.get = path => path === origin.path ? origin : undefined;
  dependencies.plugin.app = {vault:{getFileByPath:path => path === target.path ? target.file : null}};
  dependencies.index.getVaultSearchPage = (path, file) => path === target.path && file === target.file ? target : undefined;
  assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument,"child"),true);
  assert.equal(actions[0].fixedTarget,target);
  assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument),true);
  assert.deepEqual(menus[0].items.map(item => item.title),["role.parent","role.child","role.friend","role.challenger"]);
  dependencies.plugin.app.vault.getFileByPath = () => null;
  assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument,"child"),false);
});

for(const [gate,role] of [["top","parent"],["bottom","child"],["left","left"],["right","right"]]){
  test(`gate ${gate} drop on history opens the exact ${role} fixed-target composer directly`,()=>{
    const {origin,target,menus,actions,ownerDocument,dependencies}=historyFixture();
    const connectDrag={pointerId:7,originPath:origin.path,gate,moved:true};let remainingDrag=connectDrag,cleared=0;
    const up=productionFunction("src/ui/PlexGraph.tsx","up",{...dependencies,clearHistoryDragHover:()=>cleared++,semanticRoleForGate:productionFunction("src/ui/PlexGraph.tsx","semanticRoleForGate",{}),
      areaResizeDrag:{current:null},finishAreaSettingsDismiss:()=>{},pendingGateLongPress:{current:null},connectDrag,setConnectDrag:value=>{remainingDrag=value;},suppressActivateUntil:{current:0},touchPointers:{current:new Map()},viewport:{current:{classList:{remove(){}}}}});
    up({pointerId:7,pointerType:"mouse",clientX:30,clientY:40,currentTarget:{ownerDocument}});
    assert.equal(remainingDrag,null);assert.equal(cleared,1);assert.equal(menus.length,0,"A physical gate already specifies the role");
    assert.equal(actions.length,1);assert.equal(actions[0].origin,origin);assert.equal(actions[0].fixedTarget,target);assert.equal(actions[0].semanticRole,role);assert.equal(actions[0].mode,"create");
  });
}

for(const [gate,role]of [['left','previous'],['right','next']])test(`gate ${gate} uses newly committed family memory before its rendered settings snapshot refreshes`,()=>{
 const {origin,actions,ownerDocument,dependencies}=historyFixture(),plugin=dependencies.plugin;
 plugin.settings={lateralCreationRoles:{left:'left',right:'right'}};
 const up=productionFunction('src/ui/PlexGraph.tsx','up',{...dependencies,settings:{lateralCreationRoles:{left:'left',right:'right'}},clearHistoryDragHover(){},semanticRoleForGate:productionFunction('src/ui/PlexGraph.tsx','semanticRoleForGate',{}),
  areaResizeDrag:{current:null},finishAreaSettingsDismiss(){},pendingGateLongPress:{current:null},connectDrag:{pointerId:7,originPath:origin.path,gate,moved:true},setConnectDrag(){},suppressActivateUntil:{current:0},touchPointers:{current:new Map()},viewport:{current:{classList:{remove(){}}}}});
 plugin.settings.lateralCreationRoles={left:'previous',right:'next'};
 up({pointerId:7,pointerType:'mouse',clientX:30,clientY:40,altKey:false,ctrlKey:false,metaKey:false,shiftKey:false,currentTarget:{ownerDocument}});
 assert.equal(actions.length,1);assert.equal(actions[0].semanticRole,role);
});

test("node-body drop on history retains the four-role chooser against the exact endpoint",()=>{
  const {origin,target,menus,actions,ownerDocument,dependencies}=historyFixture();
  assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument),true);
  assert.equal(menus.length,1);assert.deepEqual(menus[0].items.map(item=>item.title),["role.parent","role.child","role.friend","role.challenger"]);
  assert.equal(actions.length,0,"A body drop still needs explicit role selection");
  for(const item of menus[0].items)item.click();
  assert.deepEqual(actions.map(action=>action.semanticRole),["parent","child","left","right"]);
  for(const action of actions){assert.equal(action.origin,origin);assert.equal(action.fixedTarget,target);assert.equal(action.mode,"create");}
  target.isFolder=true;assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument,"child"),true,"History folders route to native move confirmation, never an ontology composer");
  assert.equal(actions.length,4);
});

for(const [gate,role] of [["top","parent"],["bottom","child"],["left","left"],["right","right"]]){
  test(`gate ${gate} drop on pinned chip retains exact ${role} fixed-target routing`,()=>{
    const {origin,target,menus,actions,ownerDocument,dependencies}=historyFixture("pinned");
    const connectDrag={pointerId:7,originPath:origin.path,gate,moved:true};let remainingDrag=connectDrag;
    const up=productionFunction("src/ui/PlexGraph.tsx","up",{...dependencies,clearHistoryDragHover:()=>{},semanticRoleForGate:productionFunction("src/ui/PlexGraph.tsx","semanticRoleForGate",{}),
      areaResizeDrag:{current:null},finishAreaSettingsDismiss:()=>{},pendingGateLongPress:{current:null},connectDrag,setConnectDrag:value=>{remainingDrag=value;},suppressActivateUntil:{current:0}});
    up({pointerId:7,pointerType:"mouse",clientX:30,clientY:40,currentTarget:{ownerDocument}});
    assert.equal(remainingDrag,null);assert.equal(menus.length,0);assert.equal(actions.length,1);
    assert.equal(actions[0].origin,origin);assert.equal(actions[0].fixedTarget,target);assert.equal(actions[0].semanticRole,role);assert.equal(actions[0].mode,"create");
  });
}

test("pinned chooser omits canonical duplicate roles and rejects unwritable or self endpoints",()=>{
  const {origin,target,menus,actions,ownerDocument,dependencies,blocked}=historyFixture("pinned");
  blocked.set("top",new Set([target.path]));
  assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument,"parent"),false);
  assert.equal(actions.length,0);assert.equal(menus.length,0);
  assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument),true);
  assert.deepEqual(menus[0].items.map(item=>item.title),["role.child","role.friend","role.challenger"]);
  menus[0].items[0].click();assert.equal(actions[0].fixedTarget,target);assert.equal(actions[0].semanticRole,"child");
  assert.equal(dependencies.openHistoryRelationshipMenu(target,30,40,ownerDocument),false);
  for(const flag of ["isFolder","isTag"]){target[flag]=true;const before=actions.length;assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument),true);assert.equal(actions.length,before,"Structural targets must not select ontology fields");delete target[flag];}
  target.file.extension="png";assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument,"child"),true,"Markdown origin can link an attachment target");
  origin.file.extension="png";assert.equal(dependencies.openHistoryRelationshipMenu(origin,30,40,ownerDocument),false,"Two non-Markdown endpoints cannot persist a property");
});

/** Capture transfers retain the active viewport gesture when an older child emits loss for the same pointer. */
test("retired child capture cannot cancel a viewport-owned node drag",()=>{
  let cancelled=0,cleared=0,resized=0;
  const nodeDrag={pointerId:7,path:"Dragged.md"},viewport={hasPointerCapture:id=>id===7};
  const lost=productionFunction("src/ui/PlexGraph.tsx","lostPointerCapture",{
    connectDrag:null,nodeDrag,cancel:()=>cancelled++,clearHistoryDragHover:()=>cleared++,finishAreaResize:()=>{resized++;return false},setAreaHoverIfChanged:()=>{},
  });
  lost({pointerId:7,target:{},currentTarget:viewport});
  assert.equal(cancelled,0,"The current capture owner still receives motion; stale child loss cannot retire it");
  assert.equal(cleared,0);assert.equal(resized,0);
  viewport.hasPointerCapture=()=>false;lost({pointerId:7,target:viewport,currentTarget:viewport});
  assert.equal(cancelled,1,"Actual viewport capture loss must terminate the matching node drag");
});

test("actual originating gate capture loss cancels its connector while unrelated pointers preserve it",()=>{
  let cancelled=0;const viewport={hasPointerCapture:()=>false};
  const lost=productionFunction("src/ui/PlexGraph.tsx","lostPointerCapture",{
    connectDrag:{pointerId:7},nodeDrag:null,cancel:()=>cancelled++,clearHistoryDragHover:()=>{},finishAreaResize:()=>false,setAreaHoverIfChanged:()=>{},
  });
  lost({pointerId:8,target:{},currentTarget:viewport});assert.equal(cancelled,0);
  lost({pointerId:7,target:{},currentTarget:viewport});assert.equal(cancelled,1);
});

/** Existing drag ownership wins over area hover/resize across both relationship bands and controls. */
for(const kind of ["node","connector"]){
  test(`active ${kind} drag continues through parent and child areas without yielding to resize or hover`,()=>{
    const origin=page("Dragged.md");
    const ownerDocument={elementFromPoint:()=>({closest:()=>null})};
    const viewport={current:{getBoundingClientRect:()=>({left:20,top:30})}},camera={current:{x:10,y:15,scale:2}};
    const original=kind==="node"?{path:origin.path,pointerId:7,offsetX:5,offsetY:7,startClientX:40,startClientY:50,x:0,y:0,moved:false}
      :{originPath:origin.path,gate:"left",pointerId:7,startClientX:40,startClientY:50,current:{x:0,y:0},moved:false};
    let current=original;
    const pendingAreaHeight={current:null},areaResizeFrame={current:null},areaResizeDrag={current:null},historyDragHover={current:null};
    const dependencies={viewport,camera,areaResizeDrag,pendingAreaHeight,areaResizeFrame,historyDragHover,
      index:{get:()=>origin,gateNeighbourPaths:()=>assert.fail("Ordinary area motion must not scan chip roles")},
      connectDrag:kind==="connector"?original:null,nodeDrag:kind==="node"?original:null,
      updateAreaSettingsDismiss:()=>{},touchLongPress:{current:null},cancelTouchLongPress:()=>assert.fail("Mouse movement cannot cancel a touch hold"),
      setConnectDrag:update=>{current=typeof update==="function"?update(current):update},setNodeDrag:update=>{current=typeof update==="function"?update(current):update},
      areaSettingsMode:true,areaHoverAt:()=>assert.fail("Active drag must not transfer to area hover"),setAreaHoverIfChanged:()=>assert.fail("Active drag must not resize/hover an area"),
    };
    for(const name of ["toWorld","semanticRoleForGate","relationshipDropRoles","historyRelationshipTarget","clearHistoryDragHover","updateHistoryDragHover"])
      dependencies[name]=productionFunction("src/ui/PlexGraph.tsx",name,dependencies);
    const move=productionFunction("src/ui/PlexGraph.tsx","move",dependencies);
    const points=[[100,100],[150,10],[200,-120],[250,250],[300,500],[350,100]];
    for(const [clientX,clientY]of points){
      move({pointerId:7,pointerType:"mouse",clientX,clientY,currentTarget:{ownerDocument},target:{closest:()=>({className:"kplex-zone-scroll"})}});
      const world={x:(clientX-30)/2,y:(clientY-45)/2};
      if(kind==="node"){assert.equal(current.x,world.x-5);assert.equal(current.y,world.y-7)}else assert.deepEqual(current.current,world);
      assert.equal(current.moved,true);assert.equal(pendingAreaHeight.current,null);assert.equal(areaResizeFrame.current,null);
    }
    const last=current;move({pointerId:8,pointerType:"mouse",clientX:500,clientY:500,currentTarget:{ownerDocument}});
    assert.equal(current,last,"A different pointer cannot update or retire the owning drag");
  });
}

for(const rejection of ["self","duplicate","attachment-tag"]){
  test(`rejected pinned ${rejection} gate release does not fall through to an unfixed composer`,()=>{
    const {origin,target,actions,menus,ownerDocument,dependencies,blocked}=historyFixture("pinned");
    if(rejection==="self")target.path=origin.path;
    if(rejection==="duplicate")blocked.set("top",new Set([target.path]));
    if(rejection==="attachment-tag"){target.isTag=true;origin.file.extension="png";}
    const connectDrag={pointerId:7,originPath:origin.path,gate:"top",moved:true};let remainingDrag=connectDrag;
    const up=productionFunction("src/ui/PlexGraph.tsx","up",{...dependencies,clearHistoryDragHover:()=>{},semanticRoleForGate:productionFunction("src/ui/PlexGraph.tsx","semanticRoleForGate",{}),
      areaResizeDrag:{current:null},finishAreaSettingsDismiss:()=>{},pendingGateLongPress:{current:null},connectDrag,setConnectDrag:value=>{remainingDrag=value;},suppressActivateUntil:{current:0}});
    up({pointerId:7,pointerType:"mouse",clientX:30,clientY:40,currentTarget:{ownerDocument}});
    assert.equal(remainingDrag,null);assert.equal(actions.length,0);assert.equal(menus.length,0);
  });
}

/** Ordinary startup backlog waits for the initial owner's final cache/delta decision. */
test("reactive startup backlog cannot rebuild a partial cache preview before hydration settles", async () => {
  let hydrating = true, closeHydration; const events = [];
  const closed = new Promise((resolve) => { closeHydration = resolve; });
  let optionalUrlStarts=0;
  const context = {
    unloading: false, layoutReady: true, initialIndexTask: null, initialIndexComplete: false, settings: {},
    isBackgroundIndexingPaused: productionFunction("src/main.ts", "isBackgroundIndexingPaused", {}),
    indexDirty: true, indexDirtyRevision: 1, preRestoreUncoveredChanges: false,
    indexBacklogReasons: new Set(["startup:stale-snapshot"]), dirtyMarkdownPaths: new Set(), metadataStabilized: true,
    rebuildTask: null, rebuildTimer: null,
    index: {
      isOnDemandMode: () => false,
      /** Optional work is admitted only after this primary hydration/delta owner completes. */
      startBackgroundUrlIndex: async () => { assert.equal(context.initialIndexComplete,true);assert.equal(hydrating,false);optionalUrlStarts++;return true; },
      size: 3, hasPendingStructuralMaintenance: () => false, hasPendingSnapshotHydration: () => hydrating,
      waitForSnapshotHydration: async () => { events.push("wait"); await closed; hydrating = false; return { restored: true, fresh: false }; },
      hasSourceBackedStartup: () => false, isFullSnapshotHydrated: () => !hydrating, hasIncrementalRestorePatch: () => true,
      finishStartupSnapshot: () => {},
      reconcileRestoredSnapshot: async () => { assert.equal(hydrating, false); events.push("patch-real-delta"); return { reconciled: true, patched: 1 }; },
      rebuild: () => assert.fail("A valid warm delta must not start from zero"),
    },
    refreshBookmarkedEntryPoints: async () => {}, notifyIndexStatus: () => {}, hasVisibleKplexSurface: () => true,
    scheduleRebuild: () => assert.fail("Handled delta must not schedule a duplicate build"), pruneMissingDirtyMarkdownPaths: () => {},
  };
  context.hasIndexMaintenanceDemand = productionFunction("src/main.ts", "hasIndexMaintenanceDemand", {});
  context.ensureInitialIndex = productionFunction("src/main.ts", "ensureInitialIndex", { Platform: { isIosApp: false } });
  const perform = productionFunction("src/main.ts", "performRebuild", {});
  const task = perform.call(context, false, false, "interval", false);
  await Promise.resolve();
  assert.deepEqual(events, ["wait"]); assert.equal(context.initialIndexComplete, false); assert.equal(context.rebuildTask, null);
  closeHydration(); await task;
  assert.deepEqual(events, ["wait", "patch-real-delta"]); assert.equal(context.initialIndexComplete, true);
  assert.equal(context.indexDirty, false); assert.equal(context.indexBacklogReasons.size, 0);
  assert.equal(optionalUrlStarts,1,'Optional URL work starts once after primary startup completes');
});

/** A view may own cold startup before the cooperative physical catalog installs warm hydration. */
for (const outcome of ["fresh", "stale", "failed", "sources", "sources-pending"]) {
  test(`late ${outcome} startup hydration never joins its own initial task`, { timeout: 2000 }, async () => {
    let releaseMetadata, releaseHydration, hydrating = false, hydrated = false, sourceBacked = false;
    const metadata = new Promise(resolve => { releaseMetadata = resolve; });
    const hydration = new Promise(resolve => { releaseHydration = resolve; });
    const events = [];let optionalUrlStarts=0;
    const context = {
      unloading: false, layoutReady: true, initialIndexTask: null, initialIndexComplete: false,
      indexDirty: true, indexDirtyRevision: 0, preRestoreUncoveredChanges: false, preRestoreInventoryCreatePaths:new Set(),
      indexBacklogReasons: new Set(["startup:no-snapshot"]), dirtyMarkdownPaths: new Set(), metadataStabilized: false,
      metadataStabilityPromise: null, rebuildTask: null, rebuildTimer: null,
      index: {
        isOnDemandMode: () => false,
        /** Primary pending/failure cannot prematurely admit the optional inventory. */
        startBackgroundUrlIndex: async () => {assert.equal(context.initialIndexComplete,true);optionalUrlStarts++;return true;},
        size: 0, hasPendingStructuralMaintenance: () => false, hasPendingSnapshotHydration: () => hydrating,
        hasSourceBackedStartup: () => sourceBacked, isFullSnapshotHydrated: () => hydrated, hasReusableSourceInventory: () => false,
        hasPhysicalBaseline: () => hydrated || sourceBacked, hasRestoredCheckpoint: () => false,
        hasIncrementalRestorePatch: () => false,
        waitForSnapshotHydration: async () => {
          events.push("hydrate"); await hydration; hydrating = false;
          hydrated = outcome === "fresh" || outcome === "stale";
          sourceBacked = outcome.startsWith("sources"); context.index.size = 3;
          // The normal host restore classifier already closes a fresh snapshot's empty backlog.
          if (outcome === "fresh") { context.indexDirty = false; context.indexBacklogReasons.clear(); }
          return { restored: hydrated, fresh: outcome === "fresh" };
        },
        adoptStartupSources: async () => { events.push("adopt"); return outcome === "sources"; },
        noteBuildDecision: () => {},
        getHostStructuralRevision: () => 0,
        rebuild: async () => { events.push("full"); hydrated = true; return true; },
        rebuildProgressively: async () => { events.push("progressive"); hydrated = true; return true; },
        acknowledgeHostPresentation: () => {},
        finishStartupSnapshot: () => {},
      },
      waitForMetadataCacheStability: async () => { events.push("metadata"); await metadata; },
      refreshBookmarkedEntryPoints: async () => {}, notifyIndexStatus: () => {}, hasVisibleKplexSurface: () => true,
      scheduleRebuild: () => assert.fail("This settled startup needs no additional rebuild"),
      pruneMissingDirtyMarkdownPaths: () => {}, startupGraphSeedPaths: () => [],
    };
    context.settings = {};
    for (const name of ["hasIndexMaintenanceDemand", "ensureInitialIndex", "initialIndexBuild", "performRebuild", "isAutomaticBuildRetryBlocked", "isInterruptedGraphStartup", "isStartupGraphRetryDeferred", "noteInterruptedHydration", "scheduleStartupGraphRetry", "adoptInitialSourceIndex", "retireCoveredCreateReason", "retireCoveredMarkdownBacklog", "isBackgroundIndexingPaused"]) {
      context[name] = productionFunction("src/main.ts", name, { Platform: { isIosApp: false } });
    }
    const task = context.ensureInitialIndex();
    assert.deepEqual(events, ["metadata"]);
    hydrating = true; releaseMetadata();
    // No native sleeps: drain the finite coordinator continuation until it reaches the restore.
    for (let turn = 0; turn < 6; turn++) await Promise.resolve();
    assert.deepEqual(events, ["metadata", "hydrate"]);
    assert.equal(context.rebuildTask, null); assert.equal(context.initialIndexComplete, false);
    releaseHydration(); await task;
    const expected = outcome === "fresh" ? [] : outcome === "stale" ? ["full"]
      : outcome === "failed" ? ["progressive"] : outcome === "sources" ? ["adopt", "full"] : ["adopt"];
    assert.deepEqual(events, ["metadata", "hydrate", ...expected]);
    assert.equal(context.initialIndexComplete, outcome !== "sources-pending");
    assert.equal(optionalUrlStarts,Number(outcome!=='sources-pending'),'Only completed primary startup admits optional URL work');
    assert.equal(context.indexDirty, outcome === "sources-pending");
    if (outcome.startsWith("sources")) assert.equal(hydrated, outcome === "sources", "Only completed eager relationships can claim full graph hydration");
    if (outcome === "sources-pending") {
      assert.equal(context.initialIndexTask, null, "Failed adoption must release startup for a later real attempt");
      assert(context.indexBacklogReasons.has("startup:partial-restore-incomplete"));
    } else assert.equal(context.indexBacklogReasons.size, 0);
  });
}

/** Pending coverage does not imply a renderer task is still running after a bounded request fails. */
test("settled semantic failure exposes incomplete status while real active work retains updating status", async () => {
  let active = false;
  const context = {
    initialIndexComplete: true, indexDirty: false, rebuildTask: null, rebuildTimer: null,
    index: {
      isOnDemandMode: () => false,
      hasPendingSnapshotHydration: () => false, hasPendingSemanticPreparation: () => true,
      hasActiveSemanticPreparation: () => active, hasPendingSearchVocabulary: () => false,
      isCheckpointSaving: () => false, indexedMarkdownFileCount: () => 2,
    },
  };
  const facts = productionFunction("src/main.ts", "computeIndexStatusFacts", {});
  assert.deepEqual(await facts.call(context, 2), {
    upToDate: false, phase: "incomplete", incompleteReason: "semantic-scope", indexedFiles: 2, totalFiles: 2,
  });
  active = true;
  assert.deepEqual(await facts.call(context, 2), { upToDate: false, phase: "updating", indexedFiles: 2, totalFiles: 2 });
});

/** An active source audit retains measured counts instead of looking like a settled failure. */
test("a pending relationship update exposes an active source audit and its measured progress", async () => {
  let sourceActive=true, processed=27;
  const context={initialIndexComplete:true,indexDirty:false,rebuildTask:null,rebuildTimer:null,cachedMarkdownFileCount:11819,
    translator:(key,params)=>JSON.stringify({key,params}),
    startupDiagnostics:{progress:()=>({phase:"host-metadata-comparison",pass:1,processed,total:11819})},
    index:{isOnDemandMode:()=>false,hasPendingSnapshotHydration:()=>false,hasPendingSemanticPreparation:()=>true,
      hasActiveSemanticPreparation:()=>false,hasActiveSourcePreparation:()=>sourceActive,hasPendingSearchVocabulary:()=>false,
      isCheckpointSaving:()=>false,indexedMarkdownFileCount:()=>11819,getSemanticPreparationFailure:()=>null,
      getSearchVocabularyFailure:()=>null,getUrlAliasUpgradeProgress:()=>null,getSnapshotHydrationDiagnostics:()=>null,
      getUrlIndexProgress:()=>({active:false,failed:false,processed:11819,total:11819})}};
  const compute=productionFunction("src/main.ts","computeIndexStatusFacts",{}),status=productionFunction("src/main.ts","getIndexStatus",{});
  let facts=await compute.call(context,11819);context.computeIndexStatusFacts=()=>facts;
  assert.equal(facts.phase,"updating");assert.equal(facts.upToDate,false);
  let label=JSON.parse((await status.call(context)).label);
  assert.equal(label.key,"index.startupNotesProgress");assert.equal(label.params.processed,"27");assert.equal(label.params.total,"11,819");assert.equal(label.params.percent,0);
  processed=11818;label=JSON.parse((await status.call(context)).label);
  assert.equal(label.params.processed,"11,818");assert.equal(label.params.percent,99);
  sourceActive=false;facts=await compute.call(context,11819);
  assert.equal(facts.phase,"incomplete");assert.equal(facts.upToDate,false);
  assert.equal(JSON.parse((await status.call(context)).label).key,"index.statusRelationshipIncomplete");
  sourceActive=true;context.index.isWaitingForNativeResolution=()=>true;
  facts={...facts,phase:"ready",upToDate:true};
  const waiting=await status.call(context);
  assert.equal(waiting.activeWork,true,"A usable cached graph remains busy during the native readiness wait");
  assert(waiting.label.includes("index.waitingNativeResolution"),"The tooltip identifies native resolution separately from K-Plex validation");
});

/** Alias maintenance reports search work/failure without masquerading as relationship loading or readiness. */
test("optional alias progress and failure use distinct status copy while relationship failures retain priority", async () => {
  let phase="updating", progress={phase:"repair",processed:2,total:5}, searchFailure=null, relationshipFailure=null;
  const context={
    cachedMarkdownFileCount:5,
    computeIndexStatusFacts:()=>({upToDate:false,phase,indexedFiles:5,totalFiles:5}),
    index:{isOnDemandMode:()=>false,getSemanticPreparationFailure:()=>relationshipFailure,getSearchVocabularyFailure:()=>searchFailure,
      getUrlAliasUpgradeProgress:()=>progress,getSnapshotHydrationDiagnostics:()=>null,
      getUrlIndexProgress:()=>({active:false,failed:false,processed:5,total:5})},
    translator:(key,params)=>JSON.stringify({key,params}),
  };
  const status=productionFunction("src/main.ts","getIndexStatus",{});
  let result=await status.call(context);
  assert.deepEqual(JSON.parse(result.label),{key:"index.statusUpdatingSearchAliases",params:{processed:2,total:5}});
  assert.equal(result.upToDate,false);assert.equal(result.indexedFiles,5);
  progress={phase:"vocabulary",processed:0,total:null};
  assert.equal(JSON.parse((await status.call(context)).label).key,"index.statusUpdatingSearchVocabulary");
  phase="incomplete";progress=null;searchFailure="url-alias-vocabulary-unavailable";
  assert.equal(JSON.parse((await status.call(context)).label).key,"index.statusSearchIncomplete");
  relationshipFailure="decode-budget";
  assert.equal(JSON.parse((await status.call(context)).label).key,"index.statusRelationshipLimit");
});

/** Local readiness reports acquired owners and exposes unavailable inputs without global certification. */
test("on-demand status distinguishes local readiness from complete-vault indexing", async () => {
  let unavailable = false;
  const context = {
    initialIndexComplete: true, indexDirty: false, rebuildTask: null, rebuildTimer: null,
    cachedMarkdownFileCount: 100, translator: key => key,
    index: {
      isOnDemandMode: () => true, hasLocalBaseline: () => true, hasPendingSnapshotHydration: () => false,
      hasPendingSemanticPreparation: () => false, hasPendingSearchVocabulary: () => false,
      hasUnavailableLocalCounts: () => unavailable, indexedMarkdownFileCount: () => 2,
      isCheckpointSaving: () => false, getSnapshotHydrationDiagnostics: () => null,
      getUrlIndexProgress: () => ({ active: false, failed: false, processed: 100, total: 100 }),
    },
  };
  const compute = productionFunction("src/main.ts", "computeIndexStatusFacts", {});
  const status = productionFunction("src/main.ts", "getIndexStatus", {});
  let facts = await compute.call(context, 100);
  context.computeIndexStatusFacts = () => facts;
  assert.deepEqual(facts, { upToDate: true, phase: "ready", indexedFiles: 2, totalFiles: 100 });
  assert.equal((await status.call(context)).label, "indexing.localReady");
  unavailable = true;
  facts = await compute.call(context, 100);
  assert.equal(facts.upToDate, false);
  assert.equal(facts.phase, "incomplete");
  assert.equal((await status.call(context)).label, "indexing.localUnavailable");
});

/** URL preparation reports actual restored counts without an invented zero-total scan or withholding local readiness. */
test("URL discovery status is independent of ready local graphs and clears after actual work settles", async () => {
  let localActive = false, url = { active: true, failed: false, processed: 0, total: 0, restored: 0 };
  const context = {
    initialIndexComplete: false, indexDirty: false, rebuildTask: null, rebuildTimer: null,
    cachedMarkdownFileCount: 100, translator: (key, params) => JSON.stringify({ key, params }),
    index: {
      isOnDemandMode: () => true, hasLocalBaseline: () => true,
      hasPendingSnapshotHydration: () => false, hasPendingSemanticPreparation: () => localActive,
      hasActiveSemanticPreparation: () => localActive, hasPendingSearchVocabulary: () => false,
      hasUnavailableLocalCounts: () => false, isCheckpointSaving: () => false,
      indexedMarkdownFileCount: () => 2, getSnapshotHydrationDiagnostics: () => null,
      getUrlIndexProgress: () => url,
    },
  };
  const compute = productionFunction("src/main.ts", "computeIndexStatusFacts", {});
  const status = productionFunction("src/main.ts", "getIndexStatus", {});
  let facts = await compute.call(context, 100);
  context.computeIndexStatusFacts = () => facts;
  assert.equal(facts.phase, "ready", "Optional discovery cannot withhold local readiness");
  const activityLabel = async () => {
    const labels = (await status.call(context)).label.split("\n").map(line => JSON.parse(line));
    if(localActive)assert.equal(labels[0].key,"indexing.localPreparing");
    else if(url.active||url.failed)assert(labels[0].key.startsWith("indexing.urls"),"Only remaining work is shown instead of an unqualified ready line");
    else assert.equal(labels[0].key,"indexing.localReady");
    assert.equal(labels.length,localActive&&(url.active||url.failed)?2:1,"Concurrent active lanes remain visible");
    return labels.find(row => row.key.startsWith("indexing.urls")) ?? labels[0];
  };
  assert.deepEqual(await activityLabel(), {
    key: "indexing.urlsPreparing",
  });
  url = { active: true, failed: false, processed: 0, total: 0, restored: 42 };
  assert.deepEqual(await activityLabel(), {
    key: "indexing.urlsRestoring", params: { restored: 42 },
  });
  url = { active: true, failed: false, processed: 0, total: 0, restored: 75 };
  assert.deepEqual(await activityLabel(), {
    key: "indexing.urlsRestoring", params: { restored: 75 },
  }, "The label tracks the actual restored count");
  url = { active: true, failed: false, processed: 4, total: 100, restored: 75 };
  assert.deepEqual(await activityLabel(), {
    key: "indexing.urlsProgress", params: { processed: 4, total: 100 },
  });
  url = { active: false, failed: true, processed: 99, total: 100, restored: 75 };
  assert.equal((await activityLabel()).key, "indexing.urlsIncomplete");
  url = { active: false, failed: false, processed: 100, total: 100, restored: 75 };
  assert.equal((await activityLabel()).key, "indexing.localReady");
  localActive = true;
  facts = await compute.call(context, 100);
  assert.equal(facts.upToDate, false);
  assert.equal((await activityLabel()).key, "indexing.localPreparing");
});

test("pre-restore file events update temporary availability while preserving backlog revision fences", async () => {
  class TFile { constructor(path) { this.path = path; this.extension = "md"; this.stat = { mtime: 1, ctime: 1, size: 0 }; } }
  class TFolder { constructor(path) { this.path = path; } }
  const vaultEvents = new Map(), metadataEvents = new Map(), updates = [], cleanup = [], topology = [];
  const context = { indexPreparationAdmitted: true, preRestoreListenerCleanup: null, indexDirtyRevision: 0,initializationSourceChanges:new Map(),
    preRestoreReasons: new Map(), preRestoreMarkdownPaths: new Map(), preRestoreActualMarkdownChanges:new Set(),
    preRestoreDormantReasons: new Set(), preRestoreDormantMarkdownPaths: new Set(), preRestoreCreatedItems: new Map(),
    app: { vault: { on: (kind, callback) => { vaultEvents.set(kind, callback); return kind; }, offref: kind => vaultEvents.delete(kind) },
      metadataCache: { on: (kind, callback) => { metadataEvents.set(kind, callback); return kind; }, offref: kind => metadataEvents.delete(kind) } },
    index: { invalidateHostStructure: () => topology.push(context.indexDirtyRevision),
      updateHostFileAvailability: (...args) => updates.push([context.indexDirtyRevision, ...args]),
      updateHostFolderAvailability: async (...args) => updates.push([context.indexDirtyRevision, ...args]) }, register: callback => cleanup.push(callback) };
  const install = productionFunction("src/main.ts", "installPreRestoreChangeFence", { TFile, TFolder });
  await install.call(context);
  const file = new TFile("Created.md");
  vaultEvents.get("create")(file);
  file.path = "Renamed.md"; vaultEvents.get("rename")(file, "Created.md");
  vaultEvents.get("delete")(file);
  assert.deepEqual(updates, [[1, "Created.md", file], [2, "Created.md", file], [3, "Renamed.md"]]);
  assert.equal(context.preRestoreReasons.get("vault:delete"), 3, "The admitted delete remains in the startup backlog");
  assert.equal(context.preRestoreReasons.get("vault:rename"), 2);
  assert.equal(context.preRestoreMarkdownPaths.get("Renamed.md"), 3);
  const folder = new TFolder("NewFolder");
  vaultEvents.get("create")(folder); folder.path = "MovedFolder"; vaultEvents.get("rename")(folder, "NewFolder");
  vaultEvents.get("delete")(folder);
  assert.deepEqual(updates.slice(3), [[4, "NewFolder", folder], [5, "NewFolder", folder], [6, "MovedFolder"]]);
  assert.deepEqual(topology, [0, 1, 2, 3, 4, 5], "Each pre-restore topology observation closes native count proof before deferred refresh");
  cleanup[0](); assert.equal(vaultEvents.size, 0); assert.equal(metadataEvents.size, 0);
});

/** An ordinary host edit advances its source fence before starting asynchronous visible preparation. */
test("visible metadata preview captures the event's new source revision", async () => {
  const handlers = new Map(), file = { path: "Visible.md", extension: "md", stat: { mtime: 2, size: 20 } };
  const captures = [], visible = [], presentation = [];
  const context = { reactiveIndexListenersRegistered: false, indexDirtyRevision: 0,
    isInterruptedGraphStartup: () => false,
    app: { vault: { on: () => ({}), getFileByPath: path => path === file.path ? file : null },
      metadataCache: { on: (kind, callback) => { handlers.set(kind, callback); return {}; } } },
    registerEvent: () => {}, pruneManagedMetadataWrites: () => {}, managedMetadataWrites: new Map(),
    renameMetadataSuppressions: new Map(), dirtyMarkdownPaths: new Set(),
    scheduleRebuild: () => { context.indexDirtyRevision++; },
    scheduleVisibleMetadataRefresh: path => visible.push(path),
    index: { refreshVisibleHostMetadataPreviews: (path, prior) => { captures.push([path, context.indexDirtyRevision, prior]); return true; },
      refreshVisiblePresentation: path => { presentation.push([path, context.indexDirtyRevision]); return Promise.resolve(); } },
  };
  await productionFunction("src/main.ts", "registerReactiveIndexListeners", {}).call(context);
  handlers.get("changed")(file);
  assert.deepEqual(captures, [[file.path, 1, 0]], "the preview captures the new revision and exact previous known-event revision");
  assert.deepEqual(visible, [file.path]);
  context.managedMetadataWrites.set(file.path, Date.now() + 10000);
  handlers.get("changed")(file);
  assert.deepEqual(captures[1], [file.path, 1, 1], "managed writes refresh presentation without scheduling a duplicate dirty batch");
  assert.deepEqual(presentation, [[file.path, 1], [file.path, 1]], "Ordinary and managed events repair finite optional facets after their source fence");
});

/** React portal capture runs before the native header drag helper, so its host must retain focus. */
test("portaled filter heading preserves form focus while bare Plex space focuses the shell", () => {
  let focused = 0, dismissed = 0;
  const down = productionFunction("src/ui/App.tsx", "handlePlexPointerDown", {
    wander: { pause() {} }, graphActionPorts: { current: { clearSelection() {} } }, plugin: { dismissKplexMenu: () => dismissed++ }, rootRef: { current: { focus: () => focused++ } },
  });
  down({ target: { closest: selector => selector.includes(".kplex-filter-panel") ? {} : null } });
  assert.equal(focused, 0, "Portal capture must not steal the filter input's focus before dragging");
  down({ target: { closest: () => null } });
  assert.equal(focused, 1, "Bare Plex focus policy remains available");
  assert.equal(dismissed, 2);
});


/** Select the real scene-recenter layout effect, including its navigation/editor preservation guards. */
function cameraLayoutEffect(dependencies) {
  const source = ts.createSourceFile("PlexGraph.tsx", readFileSync(new URL("../src/ui/PlexGraph.tsx", import.meta.url), "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  let callback;
  const visit = node => {
    if (ts.isCallExpression(node) && node.expression.getText(source) === "useLayoutEffect"
      && node.arguments[0]?.getText(source).includes("const shouldRecenter")) callback = node.arguments[0].getText(source);
    ts.forEachChild(node, visit);
  };
  visit(source); assert(callback, "Real layout effect must own navigation recentering");
  const output = ts.transpileModule(`const selected = ${callback};`, { compilerOptions: { target: ts.ScriptTarget.ES2021, module: ts.ModuleKind.None } }).outputText;
  return Function(...Object.keys(dependencies), `${output}\nreturn selected;`)(...Object.values(dependencies));
}

test("navigation with autofit disabled recenters without resetting manual scale", () => {
  const camera = { x: 63, y: -44, scale: 1.73 }, calls = [];
  const dependencies = {
    elastic: undefined, previousSpatialDocument: {current: undefined},
    compassCenter: {current: null}, compassSync: {current: () => false}, requestCameraFrame: () => {},
    viewport: { current: { clientWidth: 800, clientHeight: 600, getBoundingClientRect: () => ({left: 0, top: 0}), querySelectorAll: () => [], ownerDocument: { defaultView: { matchMedia: () => ({ matches: false }) } } } },
    sceneMotion: { cancelAll: () => {} }, preserveCameraOnNextLayout: { current: false }, displayResizeLayout: { current: false },
    centralEditorAvailabilityRef: { current: false }, centralEditorAvailable: false, centralEditorSize: null,
    incomingCenter: { current: null }, centralEditorSizeKeyRef: { current: "" }, previousNodeRects: { current: new Map([["prior", {}]]) },
    pathChangedThisRender: true, settings: { allowAutozoom: false, animationSpeed: 0 },
    automaticFit: { current: null }, activePath: "Center.md", sceneScope: "Center.md", rooted: false, centralEditorMaximized: false,
    camera: { current: camera }, sameFitCamera: (a, b) => a.x === b.x && a.y === b.y && a.scale === b.scale,
    cameraIntentPlaced: { current: true }, framingOccurrence: () => null,
    previousCameraViewport: { current: null }, boundEditorBinding: undefined,
    fit: () => { calls.push("fit"); Object.assign(camera, { scale: 0.4, x: 90, y: 120 }); },
    applyCamera: update => Object.assign(camera, typeof update === "function" ? update(camera) : update),
    flushCameraTransform: () => calls.push("flush"), syncCentralEditorOverlay: () => {},
  };
  cameraLayoutEffect(dependencies)();
  assert.deepEqual(camera, { x: 400, y: 300, scale: 1.73 }); assert.deepEqual(calls, ["flush"]);
  // Enabled autofit still uses the complete graph bounds, while explicit editor restore keeps its camera.
  dependencies.settings.allowAutozoom = true; dependencies.previousNodeRects.current = new Map([["prior", {}]]);
  cameraLayoutEffect(dependencies)(); assert.equal(camera.scale, 0.4); assert.deepEqual(calls, ["flush", "fit", "flush"]);
  Object.assign(camera, { x: 99, y: 88, scale: 2.1 }); dependencies.preserveCameraOnNextLayout.current = true;
  cameraLayoutEffect(dependencies)(); assert.deepEqual(camera, { x: 99, y: 88, scale: 2.1 });
  dependencies.settings.allowAutozoom = false; dependencies.pathChangedThisRender = false;
  dependencies.previousNodeRects.current = new Map([["prior", {}]]); dependencies.preserveCameraOnNextLayout.current = false;
  cameraLayoutEffect(dependencies)(); assert.deepEqual(camera, { x: 99, y: 88, scale: 2.1 }, "Metadata layout updates retain the full camera");
  dependencies.pathChangedThisRender = true; dependencies.framingOccurrence = () => ({x: 145, y: -92});
  cameraLayoutEffect(dependencies)();
  assert.deepEqual(camera, {x: 400 - 145 * 2.1, y: 300 + 92 * 2.1, scale: 2.1}, "Off-origin navigation centers its actual occurrence and retains manual scale");
});


/** Supply real convergence logic with controlled native metadata events and a newly persisted file. */
function createdMetadataFixture({ extension = "md", displayField = "aliases", initialCache = null } = {}) {
  const target = page(`Created.${extension}`); target.file.extension = extension;
  target.file.basename = "Created"; target.file.parent = { path: "/" }; target.file.stat = { mtime: 1, size: 0 };
  const file = target.file, origin = page("Origin.md"), writes = [], events = [], notices = [];
  let cache = initialCache, body = "", frontmatter = {}, pairCaptured = false;
  const host = () => ({ refs: new Set(), on(name, callback) { const ref = { name, callback }; this.refs.add(ref); return ref; }, offref(ref) { this.refs.delete(ref); },
    emit(name, ...args) { for (const ref of [...this.refs]) if (ref.name === name) ref.callback(...args); } });
  const metadataCache = Object.assign(host(), { getFileCache: selected => selected === file ? cache : null });
  const vault = Object.assign(host(), { getFileByPath: path => path === file.path ? file : path === origin.path ? origin.file : null,
    cachedRead: async selected => { assert.equal(selected, file); return body; } });
  const context = { app: { vault, metadataCache, fileManager: {
    getNewFileParent: () => ({ path: "/" }),
    processFrontMatter: async (selected, mutate) => {
      if (selected === origin.file) { const next = { Keep: "Existing property" }; mutate(next); assert.equal(next.Keep, "Existing property"); events.push("native-relation-write"); return; }
      assert.equal(selected, file); const next = structuredClone(frontmatter); mutate(next); frontmatter = next;
      const nextBody = Object.keys(next).length ? JSON.stringify(next) : "";
      if (nextBody !== body) { file.stat.mtime++; file.stat.size = nextBody.length; body = nextBody; }
      writes.push(structuredClone(next)); events.push("native-write");
    },
  } }, fileCreationAutomation: {wait: async()=>{}}, relationshipWriteCancels: new Set(), managedMetadataWrites: new Map(),
    createdNotesAwaitingMetadata: new WeakSet(), unloading: false,
    waitForCreatedOpeningMetadata: async (selected, current) => {
      assert.equal(selected, file); assert(current()); assert.deepEqual(cache?.frontmatter, frontmatter);
    },
    pruneManagedMetadataWrites: () => {}, configuredDisplayNameField: () => displayField,
    translator: key => key, validateRelatedNoteName: () => ({ valid: true, existing: null, stem: "Created" }),
    createNewFileInFolder: async () => file,
    index: { withForegroundPriority: async work => work(), insertCreatedFile: () => target, get: path => path === target.path ? target : origin,
      refreshVisibleHostMetadataPreviews: () => events.push("refresh-host") },
    referenceForPage: target => `[[${target.path}]]`, valueContainsTarget: () => false,
    prepareRelationshipMutation: async () => {
      assert(cache && JSON.stringify(cache.frontmatter) === JSON.stringify(frontmatter), "Exact pair cannot capture a cache preceding creation writes");
      pairCaptured = true; events.push("capture-pair"); return [origin, target];
    },
    writeRelationship: async () => { assert(pairCaptured); events.push("write-relation"); },
    publishSavedRelationship: async () => events.push("publish-relation"),
  };
  // Materialization now defaults to Return. Opening-order cases below explicitly select Tab
  // and retain the real shared completion owner rather than assuming an implicit document open.
  context.finishNewRelatedNode = productionFunction("src/main.ts", "finishNewRelatedNode", {});
  context.openCreatedNote = async (created, hostLeaf, destination, current) => {
    assert.equal(destination, "tab"); assert(current());
    await context.openInDocumentLeaf(created.file, hostLeaf);
  };
  for (const method of ["newRelatedNoteFolder", "validateNoteFolderPath", "waitForCreatedFileAutomation", "mutateCreatedNodeMetadata", "writeCreatedNodeDisplayName", "writeCreatedNodeAlias", "finalizeCreatedNoteMetadata", "createNewRelatedFileForOrigin", "linkNewRelatedFile", "appendRelationshipReference"])
    context[method] = productionFunction("src/main.ts", method, { writeRelationshipMetadata, normalizeFieldName: actualNormalizeFieldName,
      eligibleRelationshipOwner, normalizePath: value => value,
      Notice: class { constructor(message) { notices.push(message); } } }).bind(context);
  return { context, file, origin, writes, events, notices, metadataCache, vault,
    observe() { cache = { frontmatter: structuredClone(frontmatter) }; events.push("cache-body-observed"); metadataCache.emit("changed", file, body, cache); },
    cancel() { for (const stop of [...context.relationshipWriteCancels]) stop(); },
    clean() { assert.equal(metadataCache.refs.size, 0); assert.equal(vault.refs.size, 0); assert.equal(context.relationshipWriteCancels.size, 0); },
  };
}

/** Advance only explicit promises; no elapsed-time or quiet-window authority enters these tests. */
const nextCreatedStep = () => new Promise(resolve => setImmediate(resolve));

for (const kind of ["markdown", "excalidraw"]) test(`${kind} gate creation waits for display and alias cache/body observations before independent linking`, async () => {
  const f = createdMetadataFixture({ displayField: kind === "markdown" ? "aliases" : "Title" });
  const previousWindow = globalThis.window; globalThis.window = { setTimeout, clearTimeout };
  let operation;
  try {
    let finished = false;
    operation = f.context.createNewRelatedFileForOrigin(f.origin, "Display title", kind, "User alias").then(file => { finished = true; return file; });
    await nextCreatedStep(); assert.equal(f.writes.length, 1); assert.equal(finished, false);
    assert(!f.events.includes("capture-pair")); f.observe(); await nextCreatedStep();
    assert.equal(f.writes.length, 2); assert.equal(finished, false, "A second alias write must receive its own final cache/body observation");
    f.observe(); const file = await operation;
    assert.equal(file, f.file); f.clean();
    const result = await f.context.linkNewRelatedFile(f.origin, "child", file, "Children", "User alias", "Display title");
    assert.equal(result.state, "saved-pending"); assert.equal(result.page.file, file);
    assert.deepEqual(f.events, ["native-write", "cache-body-observed", "native-write", "cache-body-observed", "native-relation-write", "refresh-host"]);
  } finally { f.cancel(); await operation?.catch(() => {}); globalThis.window = previousWindow; f.clean(); }
});

test("new blank Markdown waits for its first cache while legacy non-Markdown drawing keeps physical binding", async () => {
  const previousWindow = globalThis.window; globalThis.window = { setTimeout, clearTimeout };
  const blank = createdMetadataFixture({ displayField: null }); let operation;
  try {
    let finished = false;
    operation = blank.context.createNewRelatedFileForOrigin(blank.origin, "Blank", "markdown").then(file => { finished = true; return file; });
    await nextCreatedStep(); assert.equal(blank.writes.length, 1); assert.deepEqual(blank.writes[0], {}); assert.equal(finished, false);
    blank.observe(); assert.equal(await operation, blank.file); blank.clean();
    const drawing = createdMetadataFixture({ extension: "excalidraw", displayField: "aliases" });
    assert.equal(await drawing.context.createNewRelatedFileForOrigin(drawing.origin, "Drawing", "excalidraw", "Alias"), drawing.file);
    assert.equal(drawing.writes.length, 0); drawing.clean();
  } finally { blank.cancel(); await operation?.catch(() => {}); globalThis.window = previousWindow; blank.clean(); }
});

test("created-node presentation writers retain no-op inheritance and reject rename before relationship capture", async () => {
  const previousWindow = globalThis.window; globalThis.window = { setTimeout, clearTimeout };
  const f = createdMetadataFixture(); let operation;
  try {
    // These same observed writers are used by folder-child and ghost materialization callers.
    assert.equal(await f.context.writeCreatedNodeAlias(f.file, ""), ""); assert.equal(f.writes.length, 0);
    operation = f.context.writeCreatedNodeDisplayName(f.file, "Original").catch(error => error);
    await nextCreatedStep(); f.file.path = "Renamed.md"; f.vault.emit("rename", f.file, "Created.md");
    const error = await operation; assert(error instanceof ActualSavedPendingError); assert.equal(error.message, "note.savedMetadataPending");
    assert(!f.events.includes("capture-pair")); f.clean();
  } finally { f.cancel(); await operation?.catch(() => {}); globalThis.window = previousWindow; f.clean(); }
});


for (const consumer of ["folder", "ghost"]) test(`${consumer} creation also awaits shared display metadata before index materialization`, async () => {
  const previousWindow = globalThis.window; globalThis.window = { setTimeout, clearTimeout };
  const f = createdMetadataFixture(); let operation;
  try {
    f.context.index.insertCreatedFile = (file, aliases) => { f.events.push(["insert", file.path, aliases]); return page(file.path); };
    let finished = false;
    if (consumer === "folder") {
      const create = productionFunction("src/main.ts", "createNewNodeInFolder", { normalizePath: value => value, normalizeFieldName: actualNormalizeFieldName, Notice: class {} });
      operation = create.call(f.context, { isFolder: true, path: "folder:Owned" }, "Folder display", "markdown").then(value => { finished = true; return value; });
    } else {
      f.context.rememberNewNodeDefaultType = async kind => f.events.push(["default", kind]);
      f.context.settings = { lastActivePath: "Other.md" };
      f.context.remapNavigationPaths = (oldPath, newPath) => { f.events.push(["remap", oldPath, newPath]); return false; };
      f.context.index.materializeFile = (oldPath, file) => { f.events.push(["materialize", oldPath, file.path]); return true; };
      f.context.openInDocumentLeaf = async file => f.events.push(["open", file.path]);
      const materialize = productionFunction("src/main.ts", "materializeGhostPage", {});
      operation = materialize.call(f.context, { path: "Ghost", name: "Ghost display" }, "Created", "markdown", "", undefined, undefined, {}, () => true, false, undefined, undefined, "tab").then(value => { finished = true; return value; });
    }
    await nextCreatedStep(); assert.equal(finished, false); assert.deepEqual(f.events, ["native-write"]);
    f.observe(); const result = await operation; assert(result); f.clean();
    if (consumer === "folder") assert.deepEqual(f.events, ["native-write", "cache-body-observed", ["insert", f.file.path, ["Folder display"]]]);
    else assert.deepEqual(f.events, ["native-write", "cache-body-observed", ["default", "markdown"], ["materialize", "Ghost", f.file.path], ["remap", "Ghost", f.file.path], ["open", f.file.path]]);
  } finally { f.cancel(); await operation?.catch(() => {}); globalThis.window = previousWindow; f.clean(); }
});

for (const central of [true, false]) test(`ghost promotion remaps saved navigation and ${central ? "follows the promoted center" : "preserves another center"}`, async () => {
  const previousWindow = globalThis.window; globalThis.window = { setTimeout, clearTimeout };
  const f = createdMetadataFixture(), ghost = { path: "Ghost", name: "Ghost display" }; let operation;
  const host={},session={centerPath:central?"Ghost":"Other.md"};f.context.documentSession=owner=>owner===host?session:null;
  try {
    f.context.settings = { lastActivePath: central ? "Ghost" : "Other.md" };
    f.context.rememberNewNodeDefaultType = async () => {};
    f.context.index.materializeFile = (oldPath, file) => { assert.equal(oldPath, "Ghost"); ghost.path = file.path; f.events.push("materialized"); return true; };
    f.context.remapNavigationPaths = (oldPath, path) => {
      assert.equal(oldPath, "Ghost", "Captured identity survives synchronous page promotion");
      if (f.context.settings.lastActivePath === oldPath) f.context.settings.lastActivePath = path;
      if(session.centerPath===oldPath)session.centerPath=path;
      f.events.push("remapped"); return true;
    };
    f.context.notifyNavigation = (path,owner) => {assert.equal(owner,host); assert.equal(path, f.file.path); assert.equal(f.context.settings.lastActivePath, path); f.events.push("navigated"); };
    f.context.saveSettings = async (...args) => { assert.deepEqual(args, [false, false]); f.events.push("saved"); };
    f.context.openInDocumentLeaf = async file => { assert.equal(file, f.file); f.events.push("opened"); };
    operation = productionFunction("src/main.ts", "materializeGhostPage", {}).call(f.context, ghost, "Created", "markdown", "",undefined,undefined,{},()=>true,false,host,undefined,"tab");
    await nextCreatedStep(); f.observe(); assert.equal(await operation, true);
    assert.deepEqual(f.events, ["native-write", "cache-body-observed", "materialized", "remapped", ...(central ? ["navigated"] : []), "saved", "opened"]);
    assert.equal(f.context.settings.lastActivePath, central ? f.file.path : "Other.md");
  } finally { f.cancel(); await operation?.catch(() => {}); globalThis.window = previousWindow; f.clean(); }
});

/** Native creation writes need file identities and current frontmatter, never graph/index readiness or drawing-body reads. */
for (const mode of ["refreshing", "preview-failed", "source-replaced", "target-renamed", "unloaded", "rename-after-save"]) {
  test(`drawing-to-drawing creation ${mode} uses native identities independently of index state`, async () => {
    const origin = page("Parent.md"), target = page("Child.md"), files = new Map([[origin.path, origin.file], [target.path, target.file]]);
    origin.file.stat = { size: 20 * 1024 * 1024, mtime: 1 };
    let persisted = { "excalidraw-plugin": "parsed", Child: ["[[Existing.md]]"], Parents: ["[[Keep.md]]"], Title: "Keep title" }, writes = 0, previews = 0;
    const context = { unloading: false, app: { vault: { getFileByPath: path => files.get(path), cachedRead: assert.fail },
      metadataCache: { getFileCache: assert.fail }, fileManager: { processFrontMatter: async (file, mutate) => {
        assert.equal(file, origin.file);
        if (mode === "source-replaced") files.set(origin.path, { path: origin.path });
        if (mode === "target-renamed") { files.delete(target.path); target.file.path = "Renamed.md"; files.set(target.file.path, target.file); }
        if (mode === "unloaded") context.unloading = true;
        const next = structuredClone(persisted); mutate(next); persisted = next; writes++;
        if (mode === "rename-after-save") { files.delete(target.path); target.file.path = "Renamed.md"; files.set(target.file.path, target.file); }
      } } }, index: { withForegroundPriority: async work => work(), insertCreatedFile: () => target, get: () => target,
        isSemanticWriteReady: assert.fail, prepareRelationshipPair: assert.fail,
        refreshVisibleHostMetadataPreviews: () => { previews++; if (mode === "preview-failed") throw new Error("Preview failed after saving"); } }, configuredDisplayNameField: () => null,
      prepareRelationshipMutation: assert.fail, publishSavedRelationship: assert.fail, translator: key => key,
      referenceForPage: page => `[[${page.path}]]`, valueContainsTarget: (values, _file, page) => values.includes(`[[${page.path}]]`),
      pruneManagedMetadataWrites() {}, managedMetadataWrites: new Map(), fileCreationAutomation: {wait: async()=>{}} };
    context.appendRelationshipReference = productionFunction("src/main.ts", "appendRelationshipReference", { normalizeFieldName: actualNormalizeFieldName });
    const link = productionFunction("src/main.ts", "linkNewRelatedFile", {eligibleRelationshipOwner, normalizeFieldName: actualNormalizeFieldName, SavedRelationshipPendingError: ActualSavedPendingError, console: { error() {} } }).bind(context);
    if (mode === "refreshing" || mode === "preview-failed") {
      const result = await link(origin, "child", target.file, "child");
      assert.equal(result.state, "saved-pending"); assert.equal(result.page, target); assert.equal(writes, 1); assert.equal(previews, 1);
      assert.deepEqual(persisted, { "excalidraw-plugin": "parsed", Child: ["[[Existing.md]]", "[[Child.md]]"], Parents: ["[[Keep.md]]"], Title: "Keep title" });
      await link(origin, "child", target.file, "child"); assert.equal(persisted.Child.length, 2, "Retry is idempotent");
    } else {
      await assert.rejects(link(origin, "child", target.file, "child"), mode === "rename-after-save" ? ActualSavedPendingError : /endpointChanged/);
      assert.equal(writes, mode === "rename-after-save" ? 1 : 0); assert.equal(previews, 0);
    }
  });
}

/** A native import without removal authority must stay additive through the real canonical writer, not merely select a create-shaped dialog. */
test('additive-only existing-target commit preserves other ontology declarations and bodies',async()=>{
 const origin=page('R.md'),target=page('B.md'),other=page('C.md');origin.neighbours=new Map([[target.path,{direction:1}]]);
 const frontmatter={children:['[[B]]','[[Unrelated]]'],parent:['[[OtherParent]]'],untouched:'keep'},otherSource={children:['[[B]]']},beforeOther=JSON.stringify(otherSource),events=[];
 const context={app:{vault:{getFileByPath:path=>[origin,target,other].find(page=>page.path===path)?.file??null}},translator:key=>key,index:{withForegroundPriority:async work=>work(),prepareRelationshipPair:async()=>{events.push('prepare');return true},isSemanticWriteReady:()=>true,get:path=>[origin,target,other].find(page=>page.path===path),gateNeighbourPaths:()=>new Set(),isConnected:()=>true},
  managedMetadataWrites:new Map(),pruneManagedMetadataWrites(){},referenceForPage:()=> '[[B]]',valueContainsTarget:value=>JSON.stringify(value).includes('[[B]]'),
  mutateRelationshipMetadata:async(file,fields,update)=>{assert.equal(file,origin.file);assert.deepEqual([...fields],['parent']);events.push('append');update(frontmatter)},
  relinkCentralNeighbour:()=>assert.fail('Additive import cannot acquire implicit relink authority'),writeRelationship:()=>assert.fail('Additive import cannot clear other ontology fields'),removeTargetFromValue:()=>assert.fail('Other declarations must not be removed')};
 for(const name of ['prepareRelationshipMutation','publishSavedRelationship','addRelationshipOntology','appendRelationshipReference'])context[name]=productionFunction('src/main.ts',name,{normalizeFieldName:actualNormalizeFieldName,SavedRelationshipPendingError:class extends Error{}});
 const commit=productionFunction('src/main.ts','createRelationToPage',{Notice:class{}});
 const result=await commit.call(context,origin,'parent',target,'parent',undefined,true);
 assert.equal(result.state,'saved-published');assert.deepEqual(frontmatter,{children:['[[B]]','[[Unrelated]]'],parent:['[[OtherParent]]','[[B]]'],untouched:'keep'});assert.equal(JSON.stringify(otherSource),beforeOther);assert.deepEqual(events,['prepare','append','prepare']);
});

/** Unavailable provenance must not reclassify a connected pair as inferred-only. */
test('legacy existing-target creation retains automatic relink when pair evidence is unavailable',async()=>{
 const origin=page('R.md'),target=page('B.md'),calls=[];origin.neighbours=new Map([[target.path,{direction:1}]]);
 const context={translator:key=>key,index:{withForegroundPriority:async work=>work(),gateNeighbourPaths:()=>new Set(),isConnected:()=>true,evidenceBetween:()=>[]},prepareRelationshipMutation:async()=>[origin,target],relinkCentralNeighbour:async(...args)=>{calls.push(args);return{state:'saved-published',page:target}},addRelationshipOntology:()=>assert.fail('Legacy caller unexpectedly became additive'),writeRelationship:()=>assert.fail('Connected legacy pair must use its canonical relink owner')};
 const result=await productionFunction('src/main.ts','createRelationToPage',{Notice:class{}}).call(context,origin,'parent',target,'parents');assert.equal(result.state,'saved-published');assert.deepEqual(calls.map(args=>args.slice(0,6)),[[origin,target,'parent','parents',1,null]]);assert.equal(calls[0][6](),true);
});

/** Non-Markdown origins use the existing inverse-storage owner without clearing the Markdown target's other declarations. */
test('additive-only inverse endpoint storage preserves the target ontology',async()=>{
 const origin=page('https://example.com/source'),target=page('B.md');origin.file=null;origin.url=origin.path;origin.neighbours=new Map([[target.path,{direction:1}]]);
 const frontmatter={children:['[[OtherChild]]'],parents:['[[OtherParent]]']},events=[];
 const context={translator:key=>key,app:{vault:{getFileByPath:path=>path===target.path?target.file:null}},index:{withForegroundPriority:async work=>work(),prepareRelationshipPair:async(...paths)=>{events.push(['prepare',...paths]);return true},isSemanticWriteReady:()=>true,get:path=>path===origin.path?origin:path===target.path?target:undefined,gateNeighbourPaths:()=>new Set(),isConnected:()=>true},managedMetadataWrites:new Map(),pruneManagedMetadataWrites(){},inverseOntologyField:()=> 'children',referenceForPage:(page,file)=>{assert.equal(page,origin);assert.equal(file,target.file);return origin.url},valueContainsTarget:()=>false,mutateRelationshipMetadata:async(file,fields,update)=>{assert.equal(file,target.file);assert.deepEqual([...fields],['children']);update(frontmatter)},relinkCentralNeighbour:()=>assert.fail('Inverse import must not relink'),writeRelationship:()=>assert.fail('Inverse import must not clear other properties')};
 for(const name of ['prepareRelationshipMutation','publishSavedRelationship','addRelationshipOntology','appendRelationshipReference'])context[name]=productionFunction('src/main.ts',name,{normalizeFieldName:actualNormalizeFieldName,SavedRelationshipPendingError:class extends Error{}});
 const result=await productionFunction('src/main.ts','createRelationToPage',{Notice:class{}}).call(context,origin,'parent',target,'parents',undefined,true);
 assert.equal(result.state,'saved-published');assert.deepEqual(frontmatter,{children:['[[OtherChild]]',origin.url],parents:['[[OtherParent]]']});assert.deepEqual(events,[['prepare',origin.path,target.path],['prepare',target.path,origin.path]]);
});
