/** Portable action acceptance, preference migration, chord compilation, visible shortcuts and public command diffs. */
import assert from "node:assert/strict";
import test from "node:test";
import {build} from "esbuild";
import {mkdtempSync, readFileSync, readdirSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {pathToFileURL} from "node:url";
import ts from "typescript";
const temp = mkdtempSync(join(tmpdir(), "kplex-actions-"));
await build({stdin: {contents: 'export * from "./src/core/plex/actions"; export * from "./src/core/plex/actionPreferences"; export * from "./src/application/ActionManager"; export * from "./src/adapters/obsidian/actionCommands"; export * from "./src/ui/actionPresentation"; export { createTranslator } from "./src/lang";', resolveDir: process.cwd()}, outfile: join(temp, "contracts.mjs"), bundle: true, platform: "node", format: "esm"});
const api = await import(pathToFileURL(join(temp, "contracts.mjs")));
test.after(() => rmSync(temp, {recursive: true, force: true}));
/** Stable references model distinct file objects through an opaque identity. */
const node = (identity, path = `${identity}.md`) => ({identity, path, kind: "file"});
/** Pure snapshots provide only bounded presentation facts. */
const snapshot = (center = node("A"), extra = {}) => ({mounted: true, visible: true, windowId: "main", center, selected: null, focusRegion: "graph", interactionRevision: 1, ...extra});
/** Exact event flags separate logical character matching from physical position matching. */
const event = (key, extra = {}) => ({key, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...extra});
/** Narrow implementations record dispatch without touching any host state. */
const implementation = (execute = () => ({status: "completed"})) => ({availability: () => ({state: "enabled"}), execute});
/** Provide a shared center independently of whichever editor has focus. */
const manager = (extra = {}) => new api.ActionManager({readCommandContext: () => ({sharedCenter: node("shared"), windowId: "main", focusRegion: "graph"}), ...extra});

test("native command registration stays behind the catalog publisher", () => {
  const registrations = [];
  for (const entry of readdirSync("src", {recursive: true})) {
    if (!/\.tsx?$/u.test(entry)) continue;
    const path = entry.replaceAll("\\", "/");
    const tree = ts.createSourceFile(path, readFileSync(join("src", entry), "utf8"), ts.ScriptTarget.Latest, true,
      path.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    /** Find direct and bracketed registrations wherever a source adds a native command. */
    const visit = expression => {
      if (ts.isCallExpression(expression)) {
        const callee = expression.expression;
        if (ts.isPropertyAccessExpression(callee) && callee.name.text === "addCommand"
          || ts.isElementAccessExpression(callee) && ts.isStringLiteral(callee.argumentExpression) && callee.argumentExpression.text === "addCommand") registrations.push(path);
      }
      ts.forEachChild(expression, visit);
    };
    visit(tree);
  }
  assert.deepEqual(registrations, ["adapters/obsidian/actionCommands.ts"],
    "Publish a fixed operation through ACTION_CATALOG so Settings, help, local shortcuts and native commands share it");
});

test("Elastic Canvas file and card menu actions share catalog and dispatcher ownership", () => {
  const tree = ts.createSourceFile("App.tsx", readFileSync("src/ui/App.tsx", "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const actions = new Set();
  const owners = new Map();
  /** Locate the two finite menu builders and the App implementation inventory. */
  const locate = node => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && ["appendElasticFileMenu", "appImplementations"].includes(node.name.text))
      owners.set(node.name.text, node);
    if (ts.isPropertyAssignment(node) && node.name.getText(tree) === "nodeMenu") owners.set("nodeMenu", node);
    ts.forEachChild(node, locate);
  };
  locate(tree);
  /** Check every menu click and recover the same fixed IDs used to build the rows. */
  const checkMenu = node => {
    if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === "onClick") {
      const callback = node.arguments[0]?.getText(tree);
      assert.match(callback ?? "", /\b(?:runAction|plugin\.actionManager\.dispatch)\(/u, `Elastic native menu bypasses ActionManager: ${callback}`);
    }
    if (ts.isStringLiteral(node) && /^(?:node|view)\.elastic\./u.test(node.text)) actions.add(node.text);
    ts.forEachChild(node, checkMenu);
  };
  for (const owner of ["appendElasticFileMenu", "nodeMenu"]) {
    assert.ok(owners.has(owner), owner);
    checkMenu(owners.get(owner));
  }
  for (const id of ["node.elastic.remove", "node.elastic.anchor.toggle", "node.elastic.connect-local", "view.elastic.undo", "view.elastic.pin.toggle"]) assert.ok(actions.has(id), id);
  for (const id of actions) {
    assert.ok(api.ACTION_BY_ID.has(id), `Missing Actions and Shortcuts catalog entry for ${id}`);
    assert.ok(owners.get("appImplementations")?.getText(tree).includes(`"${id}"`), `Missing app action implementation for ${id}`);
  }
});

test("canvas removal accepts a configured graph chord and captures the selected occurrence", async () => {
  const id = "node.elastic.remove", chord = {match: "code", value: "Delete", modifiers: ["shift"]};
  const preferences = api.migrateActionPreferences(undefined, "windows").preferences;
  assert.equal(api.isActionPublished(preferences, id), false, "Remove is configurable without adding a default native command");
  preferences.localBindings[id] = [chord];
  const bindings = api.compileActionBindings(preferences, "windows");
  assert.equal(bindings.match(event("Delete", {code: "Delete", shiftKey: true}), "graph"), id);
  assert.equal(bindings.match(event("Delete", {code: "Delete", shiftKey: true}), "embedded-editor"), null);
  let selected = {node: node("B"), occurrenceId: "elastic-B"}, accepted;
  const app = manager();
  app.registerSurface({id: "canvas", generation: 1, readSnapshot: () => snapshot(node("A"), {selected}),
    implementations: {[id]: implementation(context => {accepted = context.target;return {status: "completed"};})}});
  const action = app.prepare({id, source: "local-hotkey", surfaceId: "canvas"});
  assert.equal(action.state, "accepted");
  selected = {node: node("C"), occurrenceId: "elastic-C"};
  assert.equal((await action.run()).status, "completed");
  assert.deepEqual(accepted, {kind: "node", node: node("B"), occurrenceId: "elastic-B"});
  app.dispose();
});

test('additional canvas placement is a finite invocation choice; existing commands keep their default',()=>{
 for(const value of [undefined,{}, {placement:'tab'},{placement:'split'}])assert.equal(api.validActionArguments('surface.new-tab',value),true);
 for(const value of [{placement:'window'},{placement:'sidepanel'},{placement:()=>{}},{placement:'tab',host:{}},[]])assert.equal(api.validActionArguments('surface.new-tab',value),false);
});

test('the Elastic quick menu preserves the shared action and Explore more is configurable for the selected card',()=>{
 for(const args of [undefined,{}, {elasticOnly:true}])assert.equal(api.validActionArguments('node.context-menu',args),true);
 for(const args of [{elasticOnly:false},{elasticOnly:'true'},{elasticOnly:true,open:()=>{}},[]])
  assert.equal(api.validActionArguments('node.context-menu',args),false);
 const explore=api.ACTION_BY_ID.get('node.elastic.explore-more');
 assert.equal(explore.target,'selected');
 assert.deepEqual(explore.localContexts,['graph']);
 assert.equal(explore.command.defaultPublished,false);
});

test('All, Previous and Next publish distinct default commands with center targeting',()=>{
  for(const [role,id]of [['all','kplex-add-relationship'],['previous','kplex-add-previous'],['next','kplex-add-next']]){
    const action=api.ACTION_BY_ID.get(`relationship.create-center.${role}`);
    assert.equal(action.command.id,id);assert.equal(action.command.defaultPublished,true);assert.equal(action.target,'center');
    assert.equal(api.validActionArguments(action.id,{continuation:'return'}),true);
  }
});

test('explicit center activation is a finite invocation intent, preserving placeholder-open choices',()=>{
 assert.equal(api.validActionArguments('node.activate',undefined),true);
 assert.equal(api.validActionArguments('node.activate',{intent:'destination'}),true);
 for(const args of [{intent:'root-anywhere'},{intent:true},{intent:'destination',chooseFolder:true},{root:'B'}])
  assert.equal(api.validActionArguments('node.activate',args),false);
 assert.equal(api.validActionArguments('node.open',{chooseFolder:true,preserveCenter:true}),true);
 assert.equal(api.validActionArguments('node.open',{intent:'destination'}),false);
 for(const maximize of [true,false,undefined])assert.equal(api.validActionArguments('editor.expand',{maximize}),true);
 for(const args of [{maximize:'yes'},{maximize:true,other:1},{file:'B.md'}])assert.equal(api.validActionArguments('editor.expand',args),false);
});

test("document-sync commands capture their originating surface and its center independently of shared history",async()=>{
 let preferred="B";const calls=[],app=manager({readCommandContext:()=>({sharedCenter:node("global-saved"),windowId:"main",preferredSurfaceId:preferred}),implementations:Object.fromEntries(["document.sync-from-center","center.sync-from-document","center.focus-active-note"].map(id=>[id,implementation(context=>{calls.push({id,surface:context.surfaceId,node:context.target.kind==="node"?context.target.node.identity:null});return{status:"completed"};})]))});
 app.registerSurface({id:"A",generation:1,readSnapshot:()=>snapshot(node("A"))});app.registerSurface({id:"B",generation:2,readSnapshot:()=>snapshot(node("B"))});
 const prepared=app.prepare({id:"document.sync-from-center",source:"obsidian-command"});assert.equal(prepared.state,"accepted");preferred="A";await prepared.run();
 assert.deepEqual(calls[0],{id:"document.sync-from-center",surface:"B",node:"B"});
 await app.dispatch({id:"center.sync-from-document",source:"obsidian-command"});assert.equal(calls[1].surface,"A");
 await app.dispatch({id:"center.focus-active-note",source:"obsidian-command",surfaceId:"B"});assert.equal(calls[2].surface,"B");app.dispose();
});

test("native sync publication offers an explicit picker for ambiguity, never for a stale explicit surface",()=>{
 const commands=[],checks=[],app=manager({readCommandContext:()=>({sharedCenter:node("global"),windowId:"other"}),implementations:{"document.sync-from-center":implementation()}});
 for(const id of["A","B"])app.registerSurface({id,generation:1,readSnapshot:()=>snapshot(node(id),{windowId:id})});
 const publisher=api.createActionCommandPublisher({host:{addCommand:command=>commands.push(command),removeCommand(){}},manager:app,translate:key=>key,
 makeRequest:id=>({id,source:"obsidian-command"}),ambiguousSurface:(request,checking)=>{checks.push({id:request.id,checking});return request.id==="document.sync-from-center";}});
 publisher.sync(api.migrateActionPreferences(undefined).preferences);const command=commands.find(item=>item.id==="kplex-sync-tab-from-plex");
 assert.equal(command.checkCallback(true),true);assert.deepEqual(checks,[{id:"document.sync-from-center",checking:true}]);
 assert.equal(command.checkCallback(false),true);assert.equal(checks[1].checking,false);
 assert.equal(app.check({id:"document.sync-from-center",source:"obsidian-command",surfaceId:"closed"}).reasonKey,"actions.surface-unavailable");
 publisher.dispose();app.dispose();
});

test("fold recovery captures the host pair without a graph, surface fallback or App override", async () => {
  const id="view.sidecar.collapse-plex",target={id:"pair-incarnation",windowId:"main"},calls=[];
  const app=manager({readCommandContext:assert.fail,validateNode:assert.fail,resolveSidecarFold:()=>({state:"resolved",target}),
    validateSidecarFold:value=>value.id==="pair-incarnation",implementations:{[id]:implementation(context=>{calls.push(context);return{status:"completed"};})}});
  app.registerSurface({id:"explicit",generation:1,readSnapshot:()=>snapshot(null),implementations:{[id]:implementation(assert.fail)}});
  const prepared=app.prepare({id,source:"toolbar",surfaceId:"explicit"});assert.equal(prepared.state,"accepted");
  target.id="caller-mutated";assert.equal((await prepared.run()).status,"completed");
  assert.deepEqual(calls[0].sidecarFold,{state:"resolved",target:{id:"pair-incarnation",windowId:"main"}});
  assert(Object.isFrozen(calls[0].sidecarFold)&&Object.isFrozen(calls[0].sidecarFold.target));
  target.id="pair-incarnation";assert.equal((await app.dispatch({id,source:"obsidian-command"})).status,"completed");
  assert.equal(calls[1].surfaceId,undefined,"Unregistered host-owned recovery needs no mounted React implementation");app.dispose();
});

test("fold unavailability is explicit and cannot fall through to another eligible Plex", async () => {
  const id="view.sidecar.collapse-plex";let executed=0,resolved=0;
  const app=manager({readCommandContext:assert.fail,resolveSidecarFold:request=>{resolved++;assert.equal(request.surfaceId,"ineligible");return{state:"unavailable",reasonKey:"sidecar.foldUnavailable"};},
    validateSidecarFold:assert.fail,implementations:{[id]:implementation(()=>{executed++;return{status:"completed"};})}});
  app.registerSurface({id:"ineligible",generation:1,readSnapshot:()=>snapshot(null)});
  app.registerSurface({id:"other",generation:1,readSnapshot:()=>snapshot(),implementations:{[id]:implementation(assert.fail)}});app.recordInteraction("other");
  assert.deepEqual(app.check({id,source:"obsidian-command",surfaceId:"ineligible"}),{state:"disabled",reasonKey:"sidecar.foldUnavailable"});
  assert.equal((await app.dispatch({id,source:"obsidian-command",surfaceId:"ineligible"})).status,"unavailable");
  assert.equal(resolved,2);assert.equal(executed,0);app.dispose();
});

test("ambiguous fold checking stays pure and execution retains the exact finite chooser candidates", async () => {
  const id="view.sidecar.collapse-plex",targets=[{id:"pair-A",windowId:"main"},{id:"pair-B",windowId:"main"}];let opens=0,captured;
  const app=manager({readCommandContext:assert.fail,resolveSidecarFold:()=>({state:"ambiguous",targets}),validateSidecarFold:()=>true,implementations:{[id]:{
    availability:context=>({state:context.sidecarFold.state==="ambiguous"?"preparable":"enabled",reasonKey:"sidecar.chooseFoldPair"}),
    execute:context=>{opens++;captured=context.sidecarFold;return{status:"opened",sessionId:"fold-picker"};}}}});
  assert.equal(app.check({id,source:"obsidian-command"}).state,"preparable");assert.equal(opens,0);
  const prepared=app.prepare({id,source:"obsidian-command"});assert.equal(prepared.state,"accepted");targets[0].id="replacement";targets.pop();
  assert.equal((await prepared.run()).status,"opened");assert.equal(opens,1);
  assert.deepEqual(captured.targets,[{id:"pair-A",windowId:"main"},{id:"pair-B",windowId:"main"}]);assert(Object.isFrozen(captured.targets));
  app.closeSession("fold-picker");app.dispose();
});

test("stale accepted fold incarnation cancels instead of resolving a newer pair", async () => {
  const id="view.sidecar.collapse-plex";let current="old",resolutions=0;const calls=[];
  const app=manager({readCommandContext:assert.fail,resolveSidecarFold:()=>{resolutions++;return{state:"resolved",target:{id:current,windowId:"main"}};},
    validateSidecarFold:target=>target.id===current,implementations:{[id]:implementation(context=>{calls.push(context.sidecarFold.target.id);return{status:"completed"};})}});
  const old=app.prepare({id,source:"obsidian-command"});assert.equal(old.state,"accepted");current="new";
  assert.equal((await old.run()).status,"cancelled");assert.equal(resolutions,1,"Running accepted intent never asks the host to retarget");assert.deepEqual(calls,[]);
  assert.equal((await app.dispatch({id,source:"obsidian-command"})).status,"completed");assert.deepEqual(calls,["new"]);app.dispose();
});

test("fold routing rejects missing proof, malformed targets and cross-window candidates without fallback", () => {
  const id="view.sidecar.collapse-plex",host={[id]:implementation(assert.fail)};
  const absent=manager({implementations:host});assert.equal(absent.check({id,source:"obsidian-command"}).state,"disabled");absent.dispose();
  for(const route of [{state:"resolved",target:{id:"A",windowId:"other"}}, {state:"ambiguous",targets:[{id:"A",windowId:"main"},{id:"B",windowId:"other"}]},
    {state:"ambiguous",targets:[]},{state:"ambiguous",targets:[{id:"A",windowId:"main"},{id:"A",windowId:"main"}]},{state:"resolved",target:{id:"",windowId:"main"}}]){
    const app=manager({readCommandContext:assert.fail,resolveSidecarFold:()=>route,validateSidecarFold:()=>true,implementations:host});
    app.registerSurface({id:"fallback",generation:1,readSnapshot:()=>snapshot()});
    assert.equal(app.check({id,source:"obsidian-command",windowId:"main"}).state,"disabled");app.dispose();
  }
  const missingValidator=manager({resolveSidecarFold:()=>({state:"resolved",target:{id:"A",windowId:"main"}}),implementations:host});
  assert.equal(missingValidator.check({id,source:"obsidian-command"}).state,"disabled");missingValidator.dispose();
});

test("fold routing preserves exact local keyboard region, window and surface-generation fences", async () => {
  const id="view.sidecar.collapse-plex";let state=snapshot(null),calls=0;
  const app=manager({readCommandContext:assert.fail,resolveSidecarFold:()=>({state:"resolved",target:{id:"A",windowId:"main"}}),validateSidecarFold:()=>true,
    implementations:{[id]:implementation(()=>{calls++;return{status:"completed"};})}});
  const register=()=>app.registerSurface({id:"own",generation:1,readSnapshot:()=>state});let release=register();
  for(const focusRegion of ["search","embedded-editor","sidecar-editor","external"]){state={...state,focusRegion};assert.equal(app.check({id,source:"local-hotkey",surfaceId:"own"}).state,"disabled");}
  state={...state,focusRegion:"graph"};assert.equal(app.check({id,source:"local-hotkey"}).state,"disabled");
  assert.equal(app.check({id,source:"local-hotkey",surfaceId:"own",windowId:"other"}).state,"disabled");
  const accepted=app.prepare({id,source:"local-hotkey",surfaceId:"own"});assert.equal(accepted.state,"accepted");release();release=register();
  assert.equal((await accepted.run()).status,"cancelled","A replacement registration cannot inherit an old accepted local action");
  assert.equal((await app.dispatch({id,source:"local-hotkey",surfaceId:"own"})).status,"completed");assert.equal(calls,1);release();app.dispose();
});

test("fold single-flight follows the captured pair while disjoint pairs remain independent", async () => {
  const id="view.sidecar.collapse-plex";let chosen="A",finish;const gate=new Promise(resolve=>{finish=resolve;});const calls=[];
  const app=manager({readCommandContext:assert.fail,resolveSidecarFold:()=>({state:"resolved",target:{id:chosen,windowId:"main"}}),validateSidecarFold:()=>true,
    implementations:{[id]:implementation(async context=>{calls.push(context.sidecarFold.target.id);await gate;return{status:"completed"};})}});
  const first=app.prepare({id,source:"obsidian-command"});assert.equal(first.state,"accepted");const running=first.run();assert.equal(first.run(),running);
  assert.equal(app.prepare({id,source:"obsidian-command"}).state,"rejected");chosen="B";
  const second=app.prepare({id,source:"obsidian-command"});assert.equal(second.state,"accepted");const other=second.run();assert.deepEqual(calls,["A","B"]);
  finish();await Promise.all([running,other]);app.dispose();
});

test("fold recency consumers read the existing interaction order without recording checks", () => {
  const app=manager();app.registerSurface({id:"A",generation:1,readSnapshot:()=>snapshot()});app.registerSurface({id:"B",generation:1,readSnapshot:()=>snapshot()});
  assert.equal(app.readInteractionOrder("missing"),0);assert.equal(app.readInteractionOrder("A"),0);app.recordInteraction("A");
  const first=app.readInteractionOrder("A");app.recordInteraction("B");assert(app.readInteractionOrder("B")>first);assert.equal(app.readInteractionOrder("A"),first);
  app.check({id:"graph.focus",source:"obsidian-command"});assert.equal(app.readInteractionOrder("A"),first);app.dispose();
});

test("Markdown export accepts the exact native menu occurrence as well as the command's current selection", async () => {
  let captured;
  const app = manager();
  app.registerSurface({id: "canvas", generation: 1, readSnapshot: () => snapshot(),
    implementations: {"view.export.markdown": implementation(context => {captured = context.target;return {status: "completed"};})}});
  const outcome = await app.dispatch({id: "view.export.markdown", source: "context-menu", surfaceId: "canvas",
    target: {kind: "explicit", node: node("A"), occurrenceId: "root"}});
  assert.equal(outcome.status, "completed");
  assert.deepEqual(captured, {kind: "node", node: node("A"), occurrenceId: "root"});
  app.dispose();
});

test("catalog contains bounded variants, preserved IDs, the Markdown and PNG export publication defaults and session-only actions", () => {
  assert.equal(new Set(api.ACTION_CATALOG.map(item => item.id)).size, api.ACTION_CATALOG.length);
  assert.equal(new Set(api.ACTION_CATALOG.flatMap(item => item.command ? [item.command.id] : [])).size, api.ACTION_CATALOG.filter(item => item.command).length);
  assert.equal(api.ACTION_CATALOG.filter(item => item.command?.defaultPublished).length, 44);
  assert.equal(api.ACTION_BY_ID.get("view.publish.open").command.id, "kplex-publish-static-site");
  assert.equal(api.ACTION_BY_ID.get("note-type.review").command.id, "kplex-review-note-types");
  assert.equal(api.ACTION_BY_ID.get("note-type.review").target, "none");
  assert.deepEqual(api.effectiveActionBindings(api.migrateActionPreferences(undefined).preferences, "note-type.review"), []);
  assert.equal(api.ACTION_BY_ID.get("view.export.markdown").command.id, "kplex-export-mindmap-markdown");
  assert.equal(api.ACTION_BY_ID.get("view.export.markdown").target, "selected-or-center");
  assert.equal(api.ACTION_BY_ID.get("view.export.image").command.id, "kplex-export-canvas-png");
  assert.equal(api.ACTION_BY_ID.get("view.export.image").target, "none");
  const support = api.ACTION_BY_ID.get("support.report-bug");
  assert.equal(support.command.id, "kplex-support-report-bug");
  assert.equal(support.target, "none");
  assert.deepEqual(api.effectiveActionBindings(api.migrateActionPreferences(undefined).preferences, "support.report-bug"), []);
  const preserved = ["kplex-start", "kplex-rebuild-index", "kplex-copy-index-diagnostics", "kplex-open-popout", "kplex-open-sidepanel", "kplex-search", "kplex-add-child", "kplex-add-parent", "kplex-add-friend", "kplex-add-challenger", "kplex-sync-tab-from-plex", "kplex-sync-plex-from-tab", "kplex-focus-active-note", ...["select", "parent", "child", "left", "right", "previous", "next", "hidden", "excluded"].map(role => `kplex-ontology-${role}`)];
  for (const id of preserved) assert(api.ACTION_CATALOG.some(item => item.command?.id === id));
  for (const role of ["parent", "child", "left", "right", "previous", "next"]) for (const origin of ["center", "selected"]) assert(api.ACTION_BY_ID.has(`relationship.create-${origin}.${role}`));
  for (const item of api.ACTION_CATALOG) { assert.equal(item.labelKey, `actions.${item.id}`); if (item.id.startsWith("composer.")) assert.equal(item.command, undefined); }
  assert.equal(api.ACTION_CATALOG.filter(item => item.command?.kind === "editor").length, 9);
});

test("checking is pure, local owner never falls back and legacy global create retains shared center", async () => {
  let calls = 0, captured;
  const impl = implementation(context => { calls++; captured = context.target; return {status: "completed"}; });
  const app = manager({implementations: {"relationship.create-center.child": impl}});
  app.registerSurface({id: "one", generation: 1, readSnapshot: () => snapshot(node("local"))});
  const command = {id: "relationship.create-center.child", source: "obsidian-command"};
  assert.equal(app.check(command).state, "enabled"); assert.equal(calls, 0);
  assert.equal((await app.dispatch(command)).status, "completed"); assert.equal(captured.node.identity, "shared");
  const local = {...command, source: "local-hotkey", surfaceId: "one"};
  await app.dispatch(local); assert.equal(captured.node.identity, "local");
  assert.equal(app.check({...local, surfaceId: "missing"}).state, "disabled");
  assert.equal(app.check({id: "relationship.create-selected.child", source: "local-hotkey", surfaceId: "one"}).state, "disabled");
  assert.equal(app.check({id: "node.delete", source: "local-menu", surfaceId: "one", target: {kind: "center"}}).state, "disabled");
  app.dispose();
});

test("prepare freezes origin, starts once, cancel releases unused guards and opened sessions retain exclusivity", async () => {
  let current = snapshot(), calls = 0, captured;
  const app = manager();
  app.registerSurface({id: "one", generation: 1, readSnapshot: () => current, implementations: {"relationship.create-center.child": implementation(context => {calls++; captured = context.target.node.identity; return {status: "opened", sessionId: "composer-1"};})}});
  const request = {id: "relationship.create-center.child", source: "local-hotkey", surfaceId: "one"};
  const cancelled = app.prepare(request); assert.equal(cancelled.state, "accepted");
  assert.deepEqual(app.check(request), {state: "disabled", reasonKey: "actions.busy"}); assert.equal(calls, 0, "Busy checking remains pure");
  cancelled.cancel(); assert.equal(app.check(request).state, "enabled"); assert.equal((await cancelled.run()).status, "cancelled");
  const prepared = app.prepare(request); assert.equal(prepared.state, "accepted"); current = snapshot(node("B"));
  assert.equal(prepared.run(), prepared.run()); await prepared.run(); assert.equal(calls, 1); assert.equal(captured, "A");
  assert.equal(app.prepare(request).state, "rejected"); assert.deepEqual(app.check(request), {state: "disabled", reasonKey: "actions.busy"});
  app.closeSession("composer-1"); assert.equal(app.check(request).state, "enabled"); assert.equal(app.prepare(request).state, "accepted"); app.dispose();
});

test("generation cleanup and exact reference validation reject replacement without removing a successor", async () => {
  let valid = true, calls = 0;
  const app = manager({validateNode: () => valid});
  const impl = implementation(() => {calls++; return {status: "completed"};});
  const staleCleanup = app.registerSurface({id: "one", generation: 1, readSnapshot: snapshot, implementations: {"node.open": impl}});
  const prepared = app.prepare({id: "node.open", source: "local-menu", surfaceId: "one"}); valid = false;
  assert.equal((await prepared.run()).status, "cancelled"); assert.equal(calls, 0);
  valid = true;
  app.registerSurface({id: "one", generation: 2, readSnapshot: snapshot, implementations: {"node.open": impl}}); staleCleanup();
  assert.equal((await app.dispatch({id: "node.open", source: "local-menu", surfaceId: "one"})).status, "completed");
  assert.equal(calls, 1); app.dispose();
});

test("cross-window ambiguity never guesses a foreground owner but ownerless host commands still run", async () => {
  const app = manager({readCommandContext: () => ({sharedCenter: node("A"), windowId: "other"}), implementations: {"index.rebuild": implementation(), "actions.open": implementation()}});
  for (const id of ["first", "second"]) app.registerSurface({id, generation: 1, readSnapshot: () => snapshot(node("A"), {windowId: id})});
  assert.equal(app.check({id: "actions.open", source: "obsidian-command"}).state, "disabled");
  assert.equal((await app.dispatch({id: "index.rebuild", source: "obsidian-command"})).status, "completed"); app.dispose();
});

test("reusing an ID and generation cannot revive the retired implementation or malformed occurrence payload", async () => {
  let retiredCalls = 0, currentCalls = 0;
  const app = manager();
  const staleCleanup = app.registerSurface({id: "same", generation: 1, readSnapshot: snapshot, implementations: {"node.open": implementation(() => {retiredCalls++; return {status: "completed"};})}});
  const prepared = app.prepare({id: "node.open", source: "local-menu", surfaceId: "same"});
  assert.equal(prepared.state, "accepted");
  app.registerSurface({id: "same", generation: 1, readSnapshot: snapshot, implementations: {"node.open": implementation(() => {currentCalls++; return {status: "completed"};})}});
  staleCleanup();
  assert.equal((await prepared.run()).status, "cancelled");
  assert.equal((await app.dispatch({id: "node.open", source: "local-menu", surfaceId: "same"})).status, "completed");
  assert.equal(retiredCalls, 0); assert.equal(currentCalls, 1);
  assert.equal(app.check({id: "node.open", source: "local-menu", surfaceId: "same", target: {kind: "explicit", node: node("A"), occurrenceId: {execute: "foreign"}}}).reasonKey, "actions.invalid-request");
  assert.equal(app.check({id: "relationship.details", source: "local-menu", surfaceId: "same", target: {kind: "edge", origin: node("A"), target: node("B"), evidenceId: 7}}).reasonKey, "actions.invalid-request");
  app.dispose();
});

test("retired preparation cannot release a successor's single-flight guard when generation is reused", async () => {
  const app = manager();
  const request = {id: "node.open", source: "local-menu", surfaceId: "same"};
  app.registerSurface({id: "same", generation: 1, readSnapshot: snapshot, implementations: {"node.open": implementation()}});
  const retired = app.prepare(request);
  let release;
  app.registerSurface({id: "same", generation: 1, readSnapshot: snapshot, implementations: {"node.open": implementation(() => new Promise(resolve => {release = resolve;}))}});
  const successor = app.prepare(request); assert.equal(successor.state, "accepted");
  const running = successor.run();
  retired.cancel(); assert.equal((await retired.run()).status, "cancelled");
  assert.equal(app.prepare(request).state, "rejected", "A retired token must not release the successor's pending operation");
  release({status: "completed"}); assert.equal((await running).status, "completed");
  assert.equal(app.prepare(request).state, "accepted"); app.dispose();
});

test("accepted request captures finite arguments, source and target values before caller mutation", async () => {
  let captured;
  const app = manager();
  app.registerSurface({id: "one", generation: 1, readSnapshot: snapshot, implementations: {
    "relationship.create-center.child": implementation(context => {captured = context; return {status: "completed"};}),
  }});
  const request = {id: "relationship.create-center.child", source: "local-menu", surfaceId: "one", args: {continuation: "follow"}, target: {kind: "explicit", node: node("A"), occurrenceId: "A-occurrence"}};
  const prepared = app.prepare(request); assert.equal(prepared.state, "accepted");
  request.id = "relationship.create-center.parent"; request.source = "internal"; request.args.continuation = "edit";
  request.target.node.identity = "B"; request.target.node.path = "B.md"; request.target.occurrenceId = "B-occurrence";
  assert.equal((await prepared.run()).status, "completed");
  assert.equal(captured.request.id, "relationship.create-center.child"); assert.equal(captured.request.source, "local-menu");
  assert.deepEqual(captured.request.args, {continuation: "follow"});
  assert.equal(captured.request.target.node.identity, "A"); assert.equal(captured.request.target.occurrenceId, "A-occurrence");
  assert.equal(captured.target.node.identity, "A");
  assert(Object.isFrozen(captured.request)); assert(Object.isFrozen(captured.request.args)); assert(Object.isFrozen(captured.request.target.node));
  app.dispose();
});

test("separator-shaped surface aliases cannot release another owner's live session guard", async () => {
  const app = manager();
  const releaseUnrelated = app.registerSurface({id: "alias", generation: 1, readSnapshot: snapshot});
  app.registerSurface({id: "alias:1", generation: 2, readSnapshot: snapshot, implementations: {
    "node.open": implementation(() => ({status: "opened", sessionId: "alias-session"})),
  }});
  const request = {id: "node.open", source: "local-menu", surfaceId: "alias:1"};
  assert.equal((await app.dispatch(request)).status, "opened");
  releaseUnrelated();
  assert.equal(app.prepare(request).state, "rejected", "Cleanup must compare structured owner fields rather than a textual prefix");
  app.closeSession("alias-session"); assert.equal(app.prepare(request).state, "accepted"); app.dispose();
});

test("typed runtime validation rejects unknown or executable payloads; errors report once and pending stays pending", async () => {
  let notices = 0;
  const app = manager({onError: () => notices++, implementations: {"index.rebuild": implementation(() => {throw new Error("failed");}), "relationship.create-center.child": implementation(() => ({status: "saved-pending", affected: [node("A")], reasonKey: "pending"}))}});
  assert.equal(app.check({id: "unknown", source: "internal"}).state, "disabled");
  assert.equal(app.check({id: "index.rebuild", source: "internal", args: {execute: () => {}}}).state, "disabled");
  assert.equal((await app.dispatch({id: "index.rebuild", source: "internal"})).status, "failed"); assert.equal(notices, 1);
  app.registerSurface({id: "one", generation: 1, readSnapshot: snapshot});
  assert.equal((await app.dispatch({id: "relationship.create-center.child", source: "local-menu", surfaceId: "one"})).status, "saved-pending"); app.dispose();
});

test("raw migration distinguishes upgrades, preserves disables/unknowns, physical legacy letters and idempotence", () => {
  const fresh = api.migrateActionPreferences(undefined); assert.equal(fresh.preferences.crossSectionAtBoundary, true);
  const upgraded = api.migrateActionPreferences({internalHotkeys: {moveUp: null, moveDown: {key: "P"}, futureAction: {key: "F8"}}});
  assert.equal(upgraded.preferences.crossSectionAtBoundary, false);
  assert.deepEqual(upgraded.preferences.localBindings["selection.move.up"], []);
  assert.deepEqual(upgraded.preferences.localBindings["selection.move.down"], [{match: "code", value: "KeyP", modifiers: []}]);
  assert.deepEqual(upgraded.preferences.legacyUnknown.futureAction, {key: "F8"});
  assert(!upgraded.skippedDefaults.includes("pin.toggle"), "The modified pin default can coexist with an explicit bare legacy letter");
  const again = api.migrateActionPreferences({actionPreferences: {...upgraded.preferences, publishedCommands: {"search.focus": false}}});
  assert.equal(again.migrated, false); assert.equal(api.isActionPublished(again.preferences, "search.focus"), false);
  assert.deepEqual(again.preferences.localBindings, upgraded.preferences.localBindings);
  assert.equal(api.migrateActionPreferences({}).preferences.crossSectionAtBoundary, false);
});

test("exact logical/physical chords support Caps Lock, reject composing/dead/AltGraph and imported ambiguity", () => {
  const prefs = api.migrateActionPreferences(undefined).preferences;
  prefs.localBindings["pin.toggle"] = [{match: "key", value: "p", modifiers: []}];
  let compiled = api.compileActionBindings(prefs, "windows");
  assert.equal(compiled.match(event("P", {code: "KeyP"}), "graph"), "pin.toggle");
  assert.equal(compiled.match(event("p", {code: "KeyQ"}), "graph"), "pin.toggle");
  assert.equal(compiled.match(event("p", {shiftKey: true}), "graph"), null);
  for (const extra of [{isComposing: true}, {altGraph: true}]) assert.equal(compiled.match(event("p", extra), "graph"), null);
  assert.equal(compiled.match(event("Dead", {code: "KeyP"}), "graph"), null);
  prefs.localBindings["node.open"] = [{match: "code", value: "KeyP", modifiers: []}];
  compiled = api.compileActionBindings(prefs, "windows"); assert.equal(compiled.match(event("p", {code: "KeyP"}), "graph"), null);
  assert(compiled.conflicts.some(item => item.kind === "possible-layout-overlap"));
  assert.equal(compiled.match(event("p", {code: "KeyP"}), "embedded-editor"), null);
  prefs.localBindings["actions.open"] = [{match: "key", value: "x", modifiers: ["mod", "ctrl"]}];
  assert(api.compileActionBindings(prefs, "windows").issues.some(item => item.actionId === "actions.open"));
  assert.equal(api.matchesActionBinding(event("x", {metaKey: true, ctrlKey: true}), prefs.localBindings["actions.open"][0], "macos"), true);
});

test("sanitization bounds arrays and retains newer version markers without executing unknown bindings", () => {
  const result = api.sanitizeActionPreferences({version: 2, localBindings: {"node.open": Array(5).fill({match: "key", value: "x", modifiers: []}), future: [{match: "key", value: "y", modifiers: []}]}, publishedCommands: {future: true}});
  assert.equal(result.unsupportedVersion, 2); assert.deepEqual(result.preferences.localBindings["node.open"], []);
  assert(result.issues.some(item => item.reason === "too-many-bindings"));
  assert.equal(api.compileActionBindings(result.preferences, "windows").match(event("y"), "graph"), null);
});

test("public command diff preserves editor callbacks, omits global hotkeys and removes unprefixed stable IDs", async () => {
  const added = [], removed = [], released = [];
  const app = manager({implementations: {"index.rebuild": implementation(), "ontology.assign.parent": implementation()}});
  const publisher = api.createActionCommandPublisher({host: {addCommand: command => {added.push(command); return command;}, removeCommand: id => removed.push(id)}, manager: app, translate: key => key, makeRequest: id => ({id, source: "obsidian-command", ...(id.startsWith("ontology.") ? {target: {kind: "editor-field", editorInvocationId: "cursor"}} : {})}), releaseRequest: request => released.push(request.id)});
  const preferences = api.migrateActionPreferences(undefined).preferences;
  publisher.sync(preferences); assert.equal(added.length, 44);
  publisher.sync(preferences); assert.equal(added.length, 44);
  assert(added.every(command => command.hotkeys === undefined));
  const editor = added.find(command => command.id === "kplex-ontology-parent"); assert.equal(typeof editor.editorCheckCallback, "function"); assert.equal(editor.checkCallback, undefined);
  assert.equal(editor.editorCheckCallback(true, {}, {}), true); assert.deepEqual(released, ["ontology.assign.parent"]);
  assert.equal(editor.editorCheckCallback(false, {}, {}), true); await new Promise(resolve => setImmediate(resolve)); assert.equal(released.length, 2);
  preferences.publishedCommands["index.rebuild"] = false; publisher.sync(preferences); assert.deepEqual(removed, ["kplex-rebuild-index"]);
  assert.equal((await app.dispatch({id: "index.rebuild", source: "internal"})).status, "completed");
  preferences.publishedCommands["index.rebuild"] = true; publisher.sync(preferences); assert.equal(added.at(-1).id, "kplex-rebuild-index");
  publisher.dispose(); app.dispose();
});

test("ambiguous chords are distinct from no match; immutable metadata and invalid physical/Tab input retain native ownership", () => {
  const prefs = api.migrateActionPreferences(undefined).preferences;
  prefs.localBindings["node.open"] = [{match: "key", value: "x", modifiers: []}];
  prefs.localBindings["pin.toggle"] = [{match: "code", value: "KeyX", modifiers: []}];
  const compiled = api.compileActionBindings(prefs, "macos");
  assert.deepEqual(compiled.resolve(event("y", {code: "KeyY"}), "graph"), {state: "none"});
  const ambiguity = compiled.resolve(event("x", {code: "KeyX"}), "graph"); assert.equal(ambiguity.state, "ambiguous"); assert.deepEqual(new Set(ambiguity.ids), new Set(["node.open", "pin.toggle"]));
  assert.equal(api.isLocalBinding({match: "code", value: "letter-X", modifiers: []}), false);
  assert.equal(api.isLocalBinding({match: "code", value: "ControlLeft", modifiers: []}), false);
  assert.equal(api.isLocalBinding({match: "key", value: "Tab", modifiers: []}), false);
  assert.equal(api.isLocalBinding({match: "code", value: "IntlBackslash", modifiers: []}), true);
  assert(Object.isFrozen(api.ACTION_CATALOG)); assert(Object.isFrozen(api.ACTION_BY_ID.get("node.open").localContexts));
  assert.equal(api.ACTION_BY_ID.get("node.open").effect, "vault-write"); assert.equal(api.ACTION_BY_ID.get("ontology.assign.parent").effect, "semantic-setting");
});

test("v1 load skips conflicting inherited defaults but keeps explicit imported ambiguity for recovery", () => {
  const imported = {version: 1, localBindings: {"node.open": [{match: "key", value: "p", modifiers: ["alt"]}]}, publishedCommands: {"search.focus": false}};
  const result = api.sanitizeActionPreferences(imported);
  assert(result.skippedDefaults.includes("pin.toggle")); assert.deepEqual(result.preferences.localBindings["pin.toggle"], []);
  assert.equal(api.compileActionBindings(result.preferences, "windows").match(event("p", {altKey: true}), "graph"), "node.open");
  const again = api.sanitizeActionPreferences(result.preferences); assert.deepEqual(again.preferences, result.preferences);
  imported.localBindings["pin.toggle"] = [{match: "key", value: "p", modifiers: ["alt"]}];
  const ambiguous = api.sanitizeActionPreferences(imported); assert.equal(api.compileActionBindings(ambiguous.preferences, "windows").resolve(event("p", {altKey: true}), "graph").state, "ambiguous");
  assert.deepEqual(imported.localBindings["node.open"], [{match: "key", value: "p", modifiers: ["alt"]}]);
});

test("explicit saves opt into retained default overlaps while old loads migrate once and future generations remain guarded", () => {
  const raw={version:1,localBindings:{'pin.toggle':[{match:'code',value:'KeyR',modifiers:['alt']}]},publishedCommands:{}};
  const before=structuredClone(raw),legacy=api.sanitizeActionPreferences(raw,false,'windows');
  assert(legacy.skippedDefaults.includes('node.rename'));assert.deepEqual(legacy.preferences.localBindings['node.rename'],[]);
  const saved=api.sanitizeActionPreferences(raw,false,'windows',true);
  assert.equal(saved.preferences.defaultBindingsVersion,3);assert.deepEqual(saved.skippedDefaults,[]);assert.equal(saved.preferences.localBindings['node.rename'],undefined);
  const reload=api.sanitizeActionPreferences(saved.preferences,false,'windows');
  assert.deepEqual(reload.preferences,saved.preferences);assert.deepEqual(reload.skippedDefaults,[]);
  assert.equal(api.compileActionBindings(reload.preferences,'windows').resolve(event('r',{code:'KeyR',altKey:true}),'graph').state,'ambiguous');
  const future={...before,defaultBindingsVersion:4},futureBefore=structuredClone(future),unsupported=api.sanitizeActionPreferences(future,false,'windows');
  assert.equal(unsupported.unsupportedVersion,4);assert.deepEqual(future,futureBefore);assert.deepEqual(raw,before);
});

test('centering, new-tab opening and Alt Enter folding have graph-only defaults and v3 migration preserves explicit shortcuts',()=>{
 for(const convention of ['windows','macos']){
  const prefs=api.migrateActionPreferences(undefined,convention).preferences,c=api.compileActionBindings(prefs,convention);
  assert.equal(c.match(event('Enter'),'graph'),'node.activate');
  for(const [modifier,action] of [['altKey','branch.toggle'],[convention==='macos'?'metaKey':'ctrlKey','node.open.new-tab'],['shiftKey',null]]){
   assert.equal(c.match(event('Enter',{[modifier]:true}),'graph'),action);
   for(const context of ['embedded-editor','sidecar-editor','native-control','search'])assert.equal(c.match(event('Enter',{[modifier]:true}),context),null);
  }
  assert.deepEqual(c.conflicts,[]);
 }
 const raw={version:1,defaultBindingsVersion:1,localBindings:{'node.open':[{match:'key',value:'Enter',modifiers:['mod']}],
  'pin.toggle':[{match:'code',value:'KeyR',modifiers:['alt']}]},publishedCommands:{}};
 for(const defaultBindingsVersion of [1,2]){const saved={...raw,defaultBindingsVersion},before=structuredClone(saved),migrated=api.sanitizeActionPreferences(saved,false,'windows');assert.equal(migrated.preferences.defaultBindingsVersion,3);assert.deepEqual(migrated.skippedDefaults,['node.open.new-tab']);assert.deepEqual(saved,before);}
 const before=structuredClone(raw),result=api.sanitizeActionPreferences(raw,false,'windows');
 assert.equal(result.preferences.defaultBindingsVersion,3);assert.deepEqual(result.skippedDefaults,['node.open.new-tab']);
 assert.deepEqual(result.preferences.localBindings['node.open'],raw.localBindings['node.open']);
 assert.equal(result.preferences.localBindings['node.rename'],undefined,'Previously accepted default overlap is not silently migrated away');
 assert.equal(api.compileActionBindings(result.preferences,'windows').match(event('Enter',{ctrlKey:true}),'graph'),'node.open');
 assert.deepEqual(api.sanitizeActionPreferences(result.preferences).preferences,result.preferences);assert.deepEqual(raw,before);
});

test("partial public registration failure reports actual state and stable-ID retry without duplicate success", () => {
  const counts = new Map(); let fail = true;
  const app = manager();
  const publisher = api.createActionCommandPublisher({host: {addCommand: command => {counts.set(command.id, (counts.get(command.id) ?? 0) + 1); if (command.id === "kplex-actions" && fail) throw new Error("native failure"); return command;}, removeCommand: () => {}}, manager: app, translate: key => key, makeRequest: id => ({id, source: "obsidian-command"})});
  const preferences = api.migrateActionPreferences(undefined).preferences;
  const first = publisher.sync(preferences); assert.equal(first.failures.length, 1); assert.equal(publisher.registeredIds().length, 43);
  const actual = publisher.registeredIds(); actual.pop(); assert.equal(publisher.registeredIds().length, 43);
  fail = false; assert.equal(publisher.sync(preferences).failures.length, 0); assert.equal(publisher.registeredIds().length, 44);
  assert.equal(counts.get("kplex-actions"), 2); assert.equal(counts.get("kplex-start"), 1);
  publisher.dispose(); app.dispose();
});

test("surface ownership uses a shared deliberate-interaction ledger rather than incomparable local counters", async () => {
  let chosen, preferred;
  const app = manager({readCommandContext: () => ({sharedCenter: node("A"), windowId: "main", preferredSurfaceId: preferred}), implementations: {"actions.open": implementation(context => {chosen = context.surfaceId; return {status: "completed"};})}});
  app.registerSurface({id: "first", generation: 1, readSnapshot: () => snapshot(node("A"), {interactionRevision: 100})});
  app.registerSurface({id: "second", generation: 1, readSnapshot: () => snapshot(node("A"), {interactionRevision: 1, visible: false})});
  app.recordInteraction("second"); await app.dispatch({id: "actions.open", source: "obsidian-command"}); assert.equal(chosen, "second");
  preferred = "first"; await app.dispatch({id: "actions.open", source: "obsidian-command"}); assert.equal(chosen, "first");
  assert.equal(app.check({id: "actions.open", source: "invalid"}).state, "disabled");
  assert.equal(app.check({id: "node.open", source: "internal", target: null}).state, "disabled"); app.dispose();
});

test("execution refreshes capability snapshot while preserving accepted origin and invocation focus", async () => {
  let current = snapshot(node("A"), {historyBack: true}), captured;
  const app = manager();
  app.registerSurface({id: "one", generation: 1, readSnapshot: () => current, implementations: {"node.open": {availability: context => context.snapshot.historyBack ? {state: "enabled"} : {state: "disabled", reasonKey: "changed"}, execute: context => {captured = context; return {status: "completed"};}}}});
  const prepared = app.prepare({id: "node.open", source: "local-menu", surfaceId: "one"}); current = snapshot(node("B"), {historyBack: false});
  assert.deepEqual(await prepared.run(), {status: "unavailable", reasonKey: "changed"}); assert.equal(captured, undefined);
  current = snapshot(node("A"), {historyBack: true}); const fresh = app.prepare({id: "node.open", source: "local-menu", surfaceId: "one"});
  current = snapshot(node("B"), {historyBack: true, focusRegion: "external"}); await fresh.run();
  assert.equal(captured.target.node.identity, "A"); assert.equal(captured.snapshot.center.identity, "B"); assert.equal(captured.invocationSnapshot.focusRegion, "graph"); app.dispose();
});

test("published selection recognizes captured graph palette context and rejects external-editor focus", async () => {
  let current = snapshot(node("A"), {focusRegion: "external", commandFocusRegion: "graph"}), calls = 0;
  const app = manager({readCommandContext: () => ({sharedCenter: node("A"), windowId: "main", focusRegion: "external"})});
  app.registerSurface({id: "one", generation: 1, readSnapshot: () => current, implementations: {"selection.move.down": implementation(() => {calls++; return {status: "completed"};})}});
  assert.equal((await app.dispatch({id: "selection.move.down", source: "obsidian-command"})).status, "completed");
  current = {...current, commandFocusRegion: "external"}; assert.equal(app.check({id: "selection.move.down", source: "obsidian-command"}).state, "disabled"); assert.equal(calls, 1); app.dispose();
});

test("disable character shortcuts also disables migrated physical printable chords while retaining modified and named keys", () => {
  const prefs = api.migrateActionPreferences({internalHotkeys: {moveDown: {key: "p"}, focusFind: {key: "f", modifiers: ["mod"]}}}).preferences;
  prefs.characterShortcutsEnabled = false;
  const compiled = api.compileActionBindings(prefs, "windows");
  assert.equal(compiled.match(event("p", {code: "KeyP"}), "graph"), null);
  assert.equal(compiled.match(event("F4", {code: "F4"}), "graph"), "search.focus");
  assert.equal(compiled.match(event("f", {code: "KeyF", ctrlKey: true}), "graph"), "find.focus");
});

test("modified laptop defaults match Mac Option glyphs by physical position and retain exact contexts", () => {
  const fresh = api.migrateActionPreferences(null, "macos").preferences;
  const compiled = api.compileActionBindings(fresh, "macos");
  const windows = api.compileActionBindings(fresh, "windows");
  assert.equal(compiled.conflicts.length, 0);
  for (const bindings of Object.values(api.ACTION_BINDING_DEFAULTS)) for (const binding of bindings) assert(!/^(F\d+|Home|End|ContextMenu)$/.test(binding.value));
  const macOption = [
    ["≥", "Period", "actions.open"], ["÷", "Slash", "search.focus"],
    ["®", "KeyR", "node.rename"], ["º", "Digit0", "selection.center"],
    ["π", "KeyP", "pin.toggle"], ["∫", "KeyB", "pins.open"],
    ["˙", "KeyH", "history.open"], ["ç", "KeyC", "relationship.connect"],
    ["µ", "KeyM", "node.context-menu"], ["¿", "Slash", "keyboard.help", true],
  ];
  for (const [glyph, code, id, shiftKey = false] of macOption) {
    const input = event(glyph, {code, altKey: true, shiftKey});
    assert.equal(compiled.match(input, "graph"), id, `${id} must use code rather than the Option-produced glyph`);
    assert.equal(api.matchesActionBinding(input, api.effectiveActionBindings(fresh, id)[0], "macos"), true);
    const logicalKey = code === "Period" ? "." : code === "Slash" ? shiftKey ? "?" : "/" : code.startsWith("Key") ? code.slice(3).toLowerCase() : code.slice(5);
    assert.equal(windows.match({...input, key: logicalKey}, "graph"), id, "Alt uses the same physical position on Windows");
    assert.deepEqual(api.captureActionBinding(input, "macos", "code"), api.effectiveActionBindings(fresh, id)[0]);
    assert.equal(compiled.match({...input, altKey: false}, "graph"), null, "The Option modifier is required");
    assert.equal(compiled.match({...input, code: "KeyQ"}, "graph"), null, "A different physical position cannot trigger the glyph's action");
    for (const state of [{isComposing: true}, {altGraph: true}]) assert.equal(compiled.match({...input, ...state}, "graph"), null);
  }
  for (const key of [".", "/", "?", "r", "0", "p", "b", "h", "c", "m"]) assert.equal(compiled.match(event(key), "graph"), null, "Ordinary typing remains unbound");
  for (const region of ["embedded-editor", "sidecar-editor", "search", "find", "native-control"]) {
    assert.equal(compiled.match(event("®", {code: "KeyR", altKey: true}), region), null);
    assert.equal(compiled.match(event("÷", {code: "Slash", altKey: true}), region), "search.focus", "Explicit search focus remains available in owned regions");
  }
  for (const region of ["embedded-editor", "sidecar-editor"]) assert.equal(compiled.match(event("¿", {code: "Slash", altKey: true, shiftKey: true}), region), null, "Editors keep their own help chords");
  assert.equal(compiled.match(event("g", {metaKey: true, shiftKey: true}), "embedded-editor"), "graph.focus");
  assert.equal(compiled.match(event("e", {metaKey: true, shiftKey: true}), "graph"), "editor.focus");
  assert.equal(compiled.match(event("Enter", {metaKey: true}), "graph"), "node.open.new-tab");
  assert.equal(compiled.match(event("ArrowUp", {altKey: true}), "graph"), "selection.section.up");
  assert.equal(compiled.match(event("ArrowUp", {metaKey: true}), "graph"), "relationship.create-center.parent");
});

test("character opt-out retains modified defaults while explicit custom chords, disables and resets stay authoritative", () => {
  const saved = {version: 1, localBindings: {"node.rename": [{match: "key", value: "F2", modifiers: []}], "selection.center": [], "pin.toggle": [{match: "key", value: "p", modifiers: []}]}, publishedCommands: {"pin.toggle": false}, characterShortcutsEnabled: false};
  const result = api.sanitizeActionPreferences(saved, false, "macos");
  assert.deepEqual(result.preferences.localBindings, saved.localBindings);
  let compiled = api.compileActionBindings(result.preferences, "macos");
  assert.equal(compiled.match(event("F2"), "graph"), "node.rename");
  assert.equal(compiled.match(event("®", {code: "KeyR", altKey: true}), "graph"), null);
  assert.equal(compiled.match(event("º", {code: "Digit0", altKey: true}), "graph"), null);
  assert.equal(compiled.match(event("p", {code: "KeyP"}), "graph"), null, "Only the explicit bare letter is disabled by character opt-out");
  assert.equal(compiled.match(event("¿", {code: "Slash", altKey: true, shiftKey: true}), "graph"), "keyboard.help");
  assert.equal(compiled.match(event("≥", {code: "Period", altKey: true}), "graph"), "actions.open");
  delete result.preferences.localBindings["node.rename"];
  delete result.preferences.localBindings["selection.center"];
  delete result.preferences.localBindings["pin.toggle"];
  compiled = api.compileActionBindings(result.preferences, "macos");
  assert.equal(compiled.match(event("®", {code: "KeyR", altKey: true}), "graph"), "node.rename");
  assert.equal(compiled.match(event("º", {code: "Digit0", altKey: true}), "graph"), "selection.center");
  assert.equal(compiled.match(event("π", {code: "KeyP", altKey: true}), "graph"), "pin.toggle");
  assert.equal(api.isActionPublished(result.preferences, "pin.toggle"), false, "Resetting local chords does not change publication");
  assert.deepEqual(saved.localBindings["selection.center"], [], "Sanitization/reset never mutates caller-owned saved values");
});

test("modified punctuation conflicts preserve explicit imports and expose only possible layout overlaps", () => {
  for (const [value, modifiers, defaultAction] of [[".", ["alt"], "actions.open"], ["/", ["alt"], "search.focus"], ["?", ["alt", "shift"], "keyboard.help"]]) {
    const imported = {version: 1, localBindings: {"node.rename": [{match: "key", value, modifiers}]}};
    const result = api.sanitizeActionPreferences(imported, false, "macos");
    assert(result.skippedDefaults.includes(defaultAction));
    assert.deepEqual(result.preferences.localBindings[defaultAction], []);
    assert.equal(api.compileActionBindings(result.preferences, "macos").match(event(value, {altKey: true, shiftKey: modifiers.includes("shift")}), "graph"), "node.rename");
    const inherited = api.migrateActionPreferences(null, "macos").preferences;
    inherited.localBindings["node.rename"] = imported.localBindings["node.rename"];
    const conflict = api.compileActionBindings(inherited, "macos").conflicts.find(item => new Set([item.first, item.second]).has(defaultAction));
    assert.equal(conflict.kind, "possible-layout-overlap");
    assert.deepEqual(conflict.contexts, ["graph"]);
  }
});

/** Present exactly the modified physical key that dispatches the action on the current system. */
test("custom shortcut hints match the effective graph action on each desktop platform", () => {
  const translate = api.createTranslator("en");
  for (const [keyConvention, primary, label] of [
    ["macos", "metaKey", "Command+Option+K"],
    ["windows", "ctrlKey", "Control+Alt+K"],
    ["linux", "ctrlKey", "Control+Alt+K"],
  ]) {
    const preferences = api.migrateActionPreferences(null, keyConvention).preferences;
    preferences.localBindings["find.focus"] = [{match: "code", value: "KeyK", modifiers: ["mod", "alt"]}];
    const compiler = api.compileActionBindings(preferences, keyConvention);
    const [binding] = compiler.bindingsFor("find.focus", "graph");
    const environment = {keyConvention, inputModes: {keyboard: true}};
    assert.equal(api.formatActionBinding(binding, environment, translate), label);
    assert.deepEqual(compiler.bindingsFor("find.focus", "embedded-editor"), []);
    assert.equal(compiler.match(event("k", {code: "KeyK", [primary]: true, altKey: true}), "graph"), "find.focus");
    assert.equal(compiler.match(event("f", {code: "KeyF", [primary]: true}), "graph"), null);
  }
});

/** Skip disabled, invalid and ambiguous bindings and retain the other chords in preference order. */
test("canvas hints only advertise chords that can dispatch in the current focus region", () => {
  const preferences = api.migrateActionPreferences(null, "windows").preferences;
  const printable = {match: "key", value: "j", modifiers: []};
  const valid = {match: "code", value: "KeyI", modifiers: ["alt"]};
  const conflict = {match: "key", value: "f", modifiers: ["ctrl"]};
  preferences.localBindings["graph.focus"] = [conflict, printable, {match: "key", value: "j", modifiers: ["mod", "ctrl"]}, valid];
  preferences.localBindings["view.elastic.save"] = [];
  const compiled = api.compileActionBindings(preferences, "windows");
  assert.deepEqual(compiled.bindingsFor("graph.focus", "graph"), [printable, valid]);
  assert.deepEqual(compiled.bindingsFor("graph.focus", "embedded-editor"), [conflict, valid]);
  assert.deepEqual(compiled.bindingsFor("view.elastic.save", "graph"), []);
  assert.deepEqual(compiled.bindingsFor("find.focus", "graph"), []);
  assert.equal(compiled.resolve(event("f", {ctrlKey: true}), "graph").state, "ambiguous");
  assert.equal(compiled.match(event("f", {ctrlKey: true}), "embedded-editor"), "graph.focus");
});

test("physical default presentation uses readable keycaps and native platform modifiers without changing match identity", () => {
  const translate = api.createTranslator("en");
  const environment = keyConvention => ({device: "desktop", keyConvention, inputModes: {keyboard: true, pointer: true, touch: false}, hostActions: {graphTab: true, sidepanel: true, popout: true}});
  const preferences = api.migrateActionPreferences(null, "macos").preferences;
  const labels = [["node.rename", "R"], ["selection.center", "0"], ["actions.open", "."], ["search.focus", "/"], ["keyboard.help", "⇧ ?"]];
  for (const [id, keycap] of labels) {
    const binding = api.effectiveActionBindings(preferences, id)[0];
    assert.equal(binding.match, "code");
    assert.equal(api.formatActionBinding(binding, environment("macos"), translate, true), `⌥ ${keycap}`);
    assert.equal(api.formatActionBinding(binding, environment("ios"), translate, true), `⌥ ${keycap}`);
    assert(!api.formatActionBinding(binding, environment("windows"), translate, true).includes("Key"));
  }
  const rename = api.effectiveActionBindings(preferences, "node.rename")[0];
  assert.equal(api.formatActionBinding(rename, environment("windows"), translate, true), "Alt R");
  assert.equal(api.formatActionBinding(rename, environment("macos"), translate), "Option+R");
  assert.equal(api.formatActionBinding(rename, environment("windows"), translate), "Alt+R");
  assert.equal(api.formatActionBinding(rename, environment("unknown"), translate), null);
  const touch = {...environment("ios"), inputModes: {keyboard: false, pointer: false, touch: true}};
  assert.equal(api.formatActionBinding(rename, touch, translate), null);
  assert.equal(api.formatActionBinding(rename, touch, translate, true), "⌥ R", "Configuration can show a chord without asserting a connected keyboard");
  assert.equal(api.formatActionBinding({match: "code", value: "IntlYen", modifiers: ["alt"]}, environment("macos"), translate, true), "⌥ IntlYen (physical position)");
});


test("modified physical dead chords capture and resolve while accent typing, logical Dead and IME stay native", () => {
  const chord = event("Dead", {code: "KeyE", altKey: true, shiftKey: true});
  const binding = {match: "code", value: "KeyE", modifiers: ["alt", "shift"]};
  assert.equal(api.isModifiedPhysicalDeadKey(chord), true);
  assert.deepEqual(api.captureActionBinding(chord, "macos", "code"), binding);
  assert.equal(api.captureActionBinding(chord, "macos", "key"), null);
  assert.equal(api.matchesActionBinding(chord, binding, "macos"), true);
  assert.equal(api.matchesActionBinding(chord, {match: "key", value: "é", modifiers: ["alt", "shift"]}, "macos"), false);
  const preferences = api.migrateActionPreferences(null, "macos").preferences;
  preferences.localBindings["pin.toggle"] = [binding];
  const compiled = api.compileActionBindings(preferences, "macos");
  assert.deepEqual(compiled.resolve(chord, "graph"), {state: "matched", id: "pin.toggle"});
  assert.equal(compiled.match({...chord, code: "KeyQ"}, "graph"), null);
  for (const native of [event("Dead", {code: "KeyE"}), event("Dead", {code: "KeyE", shiftKey: true}),
    {...chord, isComposing: true}, {...chord, altGraph: true}, {...chord, code: "AltLeft"},
    {...chord, code: ""}, {...chord, key: "Process"}, {...chord, key: "Unidentified"}]) {
    assert.equal(api.isModifiedPhysicalDeadKey(native), false);
    assert.equal(api.captureActionBinding(native, "macos", "code"), null);
    assert.equal(api.matchesActionBinding(native, binding, "macos"), false);
    assert.equal(compiled.match(native, "graph"), null);
  }
  for (const modifier of ["Shift", "Alt", "Control", "Meta"]) {
    assert.equal(api.captureActionBinding(event(modifier, {code: `${modifier}Left`, altKey: true}), "macos", "code"), null);
  }
});


test("Markdown export targets its canvas even when shared attention has no note",async()=>{
 let captured;const app=manager({readCommandContext:()=>({sharedCenter:null,preferredSurfaceId:'canvas'})});
 app.registerSurface({id:'canvas',generation:1,readSnapshot:()=>snapshot(),implementations:{'view.export.markdown':implementation(context=>{captured=context.target;return{status:'completed'}})}});
 assert.equal(app.check({id:'view.export.markdown',source:'obsidian-command'}).state,'enabled');
 assert.equal((await app.dispatch({id:'view.export.markdown',source:'obsidian-command'})).status,'completed');
 assert.deepEqual(captured,{kind:'node',node:node('A')});app.dispose();
});
