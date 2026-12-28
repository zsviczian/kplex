/** Exercise production host acquisition with explicit public-host fixtures, including native
 * folder attribution and the distinction between absent and contradictory membership evidence. */
import assert from "node:assert/strict";
import test from "node:test";
import { createHash, randomUUID } from "node:crypto";
import {readFileSync} from "node:fs";
import ts from "typescript";
import { browserBundle } from "./support/browserTypeScript.mjs";

const bundle = await browserBundle([
  "src/adapters/obsidian/sourceAcquisition.ts", "src/index/SourceRepository.ts", "src/index/SourceLocalDependencies.ts", "src/core/parser/metadata.ts", "src/index/GraphBuilder.ts", "src/index/GraphIndex.ts", "src/index/fieldParser.ts", "src/index/ForegroundWorkScheduler.ts",
  "src/adapters/obsidian/metadataSourceCollector.ts", "src/adapters/obsidian/indexPathPolicy.ts",
], { obsidian: `exports.Platform={isMobile:false}; exports.TFile=class TFile {
  constructor(path){this.path=path;this.name=path.split('/').pop();this.extension=path.split('.').pop();this.basename=path.split('/').pop().replace(/\\.[^.]+$/,'');this.stat={mtime:1,size:100,ctime:1};this.parent={path:''};}
}; exports.TFolder=class TFolder {constructor(){this.path='';this.name='';this.children=[];this.parent=null;}};
exports.getAllTags=()=>[];window.SourceTestFolder=exports.TFolder;window.SourceTestFile=exports.TFile;` });
globalThis.window = globalThis;
new Function("window", bundle)(window);
const { ObsidianSourceAcquisition, NeutralSourceRepository, parseBodyMetadata } = window.sourceModules;
const TFile = window.SourceTestFile;

test('unassigned native widget hints cannot change Date semantics in another note',()=>{
 let hint='date';const assigned=new Map();
 const app={metadataTypeManager:{getAssignedWidget:field=>assigned.get(field)??null,getPropertyInfo:()=>({widget:hint}),
  getTypeInfo:(_field,value)=>({inferred:{type:value==='2026-11-09'?'date':'text'}})}};
 const host=window.sourceModules.createObsidianMetadataSourceHost(app);
 assert.equal(host.isDateProperty('Due','2026-11-09'),true,'The source value retains native Date inference');
 assert.equal(host.isDateProperty('Due'),false,'An inferred hint is not a global Date assignment');
 assert.equal(host.datePropertyAssignment('Due'),null,'Unassigned differs from an explicit non-Date assignment');
 assert.equal(host.isDateProperty('Due','[[Monday]]'),false,'A link remains Text even if another source supplied the Date hint');
 hint='text';
 assert.equal(host.isDateProperty('Due','2026-11-09'),true,'Creating a text-valued note cannot remove another source\'s Date interpretation');
 assigned.set('Due','text');assert.equal(host.isDateProperty('Due','2026-11-09'),false,'Explicit Text wins over inference');assert.equal(host.datePropertyAssignment('Due'),false);
 assigned.set('Due','date');assert.equal(host.isDateProperty('Due'),true,'Explicit Date participates in global registry change detection');
 assert.equal(host.isDateProperty('Due','not a date'),true,'The established Date parser still rejects invalid values');
});

test('older Date hosts retain their existing property-info fallback',()=>{
 const host=window.sourceModules.createObsidianMetadataSourceHost({metadataTypeManager:{getPropertyInfo:()=>({widget:'date'})}});
 assert.equal(host.isDateProperty('Due'),true);assert.equal(host.isDateProperty('Due','2026-11-09'),true);
});

/** Canonical cache merge and cooperative facets share order, duplicates, fallback and ignored-work rules. */
test("streaming frontmatter aliases match the canonical merge without unrelated metadata traversal", () => {
  const M=window.sourceModules;
  const inherited=Object.assign(Object.create({aliases:["Hidden"]}),{alias:[" Kept "]});
  const nonEnumerable=Object.defineProperty({alias:"Kept"},"aliases",{value:["Hidden"],enumerable:false});
  for(const [frontmatter,expected]of [
    [{aliases:[" First ","",3,null,["Second",[" First "]]],alias:"ignored"},["First","Second","First"]],
    [{alias:" One, Two "},["One, Two"]], [{aliases:[],alias:"ignored"},[]],
    [{aliases:null,alias:["Fallback"]},["Fallback"]], [inherited,["Kept"]], [nonEnumerable,["Kept"]],
  ]){
    assert.deepEqual([...M.iterateFrontmatterAliasSteps(frontmatter)].flatMap(step=>step.value===null?[]:[step.value]),expected);
    assert.deepEqual(M.mergeFileMetadata({frontmatter},M.parseBodyMetadata("")).aliases,expected);
  }
  const selected={aliases:["Facet"]};Object.defineProperty(selected,"unrelated",{enumerable:true,get(){throw Error("Unrelated metadata visited")}});
  assert.deepEqual([...M.iterateFrontmatterAliasSteps(selected)].flatMap(step=>step.value===null?[]:[step.value]),["Facet"]);
  let aliases=" Leaf ";for(let i=0;i<10000;i++)aliases=[aliases];
  const steps=[...M.iterateFrontmatterAliasSteps({aliases})];assert.deepEqual(steps.filter(step=>step.value!==null).map(step=>step.value),["Leaf"]);
  assert.ok(steps.filter(step=>step.value===null).length>20000,"Both descent and ignored/unwind work remain cooperative");
  assert.ok(steps.some(step=>step.depth>10000),"Traversal memory can be charged independently of retained labels");
  const sibling=[" Same "];assert.deepEqual([...M.iterateFrontmatterAliasSteps({aliases:[sibling,sibling]})].filter(step=>step.value!==null).map(step=>step.value),["Same","Same"]);
  const cyclic=[];cyclic.push(cyclic);
  assert.throws(()=>[...M.iterateFrontmatterAliasSteps({aliases:cyclic})],/Cyclic frontmatter aliases/);
  assert.throws(()=>M.mergeFileMetadata({frontmatter:{aliases:cyclic}},M.parseBodyMetadata("")),/Cyclic frontmatter aliases/);
});

/** Only host events and file IO are fixtures; source codecs, repository and acquisition are production. */
function hostFixture(backgroundCheckpoint, runBackgroundWork, onPresentationInputsAvailable) {
  const files = new Map(), metadata = new Map(), text = new Map(), legacy = new Map(), resolutions = new Map();
  const reads = [], parses = [], timers = new Map(); let timerId = 0;
  const events = () => {
    const refs = new Set();
    return { on(name, callback) { const ref = { name, callback }; refs.add(ref); return ref; },
      offref(ref) { refs.delete(ref); }, count: () => refs.size,
      trigger(name, ...args) { for (const ref of refs) if (ref.name === name) ref.callback(...args); } };
  };
  const root = new window.SourceTestFolder();
  const vault = { ...events(), getFileByPath: path => files.get(path) ?? null,
    getAbstractFileByPath: path => files.get(path) ?? (path === "" || path === "/" ? root : null),
    getRoot: () => { root.children = [...files.values()]; return root; }, getFiles: () => [...files.values()],
    getMarkdownFiles: () => [...files.values()].filter(f => f.extension === "md"),
    cachedRead: async file => { reads.push(file.path); return text.get(file.path) ?? ""; },
  };
  vault.read = vault.cachedRead;
  const app = { vault, metadataCache: { ...events(), resolvedLinks: {}, unresolvedLinks: {},
    getFileCache: file => metadata.get(file.path) ?? null,
    getFirstLinkpathDest: (literal, source) => files.get(resolutions.get(`${source}:${literal}`) ?? resolutions.get(literal) ?? literal) ?? null,
  }, metadataTypeManager: { getPropertyInfo: name => ({ widget: app.dateFields.has(name) ? "date" : "text" }) },
    dateFields: new Set(), daily: { folder: "Daily", format: "YYYY-MM-DD" },
    internalPlugins: { getPluginById: () => ({ enabled: true, instance: { options: app.daily } }) } };
  window.moment = value => ({ isValid: () => true, format: () => value });
  const repository = new NeutralSourceRepository({ open: async () => null, failed() { assert.fail("No IDB in the host fixture"); } }, {
    now: () => 0, yield: async () => {}, digest: async value => createHash("sha256").update(value).digest("hex"), uniqueId: randomUUID,
    schedule: (callback, delay) => { const id = ++timerId; timers.set(id, { callback, delay }); return id; }, cancel: id => timers.delete(id),
  });
  const cache = { sources: repository,
    getQueuedBody: (path, mtime, inputToken) => { const item = legacy.get(path); return item?.mtime === mtime
      && (inputToken === undefined || item.inputToken === inputToken) && item.isCurrent?.() !== false ? item.body : null; },
    getBodies: async requests => new Map(requests.flatMap(({ path, mtime, inputToken }) => {
      const body = cache.getQueuedBody(path, mtime, inputToken); return body ? [[path, body]] : [];
    })),
    putBody: async (path, mtime, body, stamp) => {
      if (stamp?.isCurrent() === false) return false;
      legacy.set(path, { path, mtime, parserVersion: 2, body, ...stamp }); return true;
    },
  };
  cache.putBodies = async values => { for (const value of values) await cache.putBody(value.path, value.mtime, value.body,
    value.inputToken === undefined ? undefined : { inputToken: value.inputToken, isCurrent: value.isCurrent }); };
  cache.deleteBody = async path => { legacy.delete(path); };
  cache.queueBodyWrite = (path, mtime, body, stamp) => { legacy.set(path, { path, mtime, parserVersion: 2, body, ...stamp }); };
  const parser = async value => { parses.push(value); return parseBodyMetadata(value); };
  const acquisition = new ObsidianSourceAcquisition(app, cache, parser, undefined, undefined, undefined, backgroundCheckpoint, runBackgroundWork, onPresentationInputsAvailable);
  const add = (path, bodyText = "Links:: [[Alias]] [[Target]]", frontmatter = {}) => {
    const file = new TFile(path); file.parent = root; files.set(path, file); text.set(path, bodyText);
    metadata.set(path, { frontmatter, links: [] });
    return file;
  };
  const facts = async (path, family) => { const result = []; assert.equal(await repository.visit(path, family, records => { result.push(...records); return true; }), "ready"); return result; };
  return { files, metadata, text, legacy, resolutions, reads, parses, app, repository, acquisition, cache, parser, add, facts,
    close() { acquisition.close(); repository.close(); assert.equal(vault.count(), 0); assert.equal(app.metadataCache.count(), 0); assert.equal(timers.size, 0); } };
}

for (const reason of ['origin-missing', 'origin-empty', 'origin-moved', 'parent', 'destination', 'duplicate',
  'child-type', 'child-name', 'child-parent', 'child-path']) {
  test('startup folder rejection identifies ' + reason + ' without persisting the coordinate',
    /** A root-only rename lacking any one of these proofs still requires the ordinary resolver audit. */ () => {
      const f = hostFixture(), vault = f.app.vault, a = f.acquisition;
      try {
        const parent = vault.getRoot(), folder = new window.SourceTestFolder(), child = new window.SourceTestFolder();
        Object.assign(folder, {parent, path: 'PrivateNew', name: 'PrivateNew', children: [child]});
        Object.assign(child, {parent: folder, path: 'PrivateNew/Nested', name: 'Nested'});
        const folders = new Map([[parent, {path: '', children: 1}], [folder, {path: 'PrivateOld', children: 1}],
          [child, {path: 'PrivateOld/Nested', children: 0}]]);
        const folderPaths = new Set(['', 'PrivateOld', 'PrivateOld/Nested']);
        if (reason === 'origin-missing') folders.delete(folder);
        if (reason === 'origin-empty') folders.get(folder).children = 0;
        if (reason === 'origin-moved') folders.get(folder).movedTo = 'Elsewhere';
        if (reason === 'parent') folders.delete(parent);
        if (reason === 'destination') folderPaths.add(folder.path);
        if (reason === 'duplicate') {
          folders.get(folder).children = 2;
          folder.children.push(child);
        }
        if (reason === 'child-parent') child.parent = parent;
        if (reason === 'child-name') child.name = '';
        if (reason === 'child-type') folder.children = [{}];
        if (reason === 'child-path') child.path = 'PrivateOther/Nested';
        a.start();
        a.borrowHydratingFolders({filesByPath: f.files, folderPaths}, folders);
        vault.trigger('rename', folder, 'PrivateOld');
        f.app.metadataCache.trigger('resolved');
        const d = a.getRecoveryDiagnostics();
        assert.deepEqual([d.folderProofFailure, d.uncoveredResolverCause, d.resolutionUncertain, d.dependenciesReady],
          ['startup-' + reason, 'incomplete-folder-proof', true, false]);
        assert(!JSON.stringify(d).includes('Private'));
      } finally { f.close(); }
    });
}

test("independently scheduled source inventory owns P4 and yields to P3 without losing its unload fence", async () => {
  const {ForegroundWorkScheduler,INDEX_WORK_PRIORITY:P}=window.sourceModules;
  const scheduler=new ForegroundWorkScheduler();
  const f=hostFixture(()=>scheduler.checkpoint(P.background),work=>scheduler.run(P.background,work));
  const release=scheduler.begin(P.urlInventory);
  let settled=false;const task=f.acquisition.reconcile().finally(()=>{settled=true;});
  try {
    await Promise.resolve();await Promise.resolve();
    assert.equal(settled,false);
    assert.deepEqual(scheduler.diagnostics().active,[0,0,0,1,1]);
    assert.equal(scheduler.diagnostics().waiting,1);
    assert.equal(f.acquisition.getCounters().checked,0,"No inventory reads begin behind the higher URL lane");
    f.acquisition.close();scheduler.close();
    assert.equal(await task,false,"A woken lower lane does not acquire late source authority");
    release();assert.deepEqual(scheduler.diagnostics().active,[0,0,0,0,0]);
  } finally {release();scheduler.close();f.close();}
});

test("full and node-only compiler continuations retain the builder caller's priority checkpoint", async () => {
  const {ForegroundWorkScheduler,INDEX_WORK_PRIORITY:P,GraphBuilder}=window.sourceModules;
  const scheduler=new ForegroundWorkScheduler();
  for(const projection of ["graph","nodes"]){
    const builder=Object.create(GraphBuilder.prototype);
    builder.fullCompilerSettings=()=>({hierarchy:{hidden:[],parents:[],children:[],leftFriends:[],rightFriends:[],previous:[],next:[]}});
    builder.isCurrent=()=>true;builder.backgroundCheckpoint=()=>scheduler.checkpoint(P.background);
    const compiler=builder.createFullCompiler(projection),release=scheduler.begin(P.urlInventory);
    let entered;
    const boundary=new Promise(resolve=>{entered=resolve;});
    builder.backgroundCheckpoint=()=>{entered();return scheduler.checkpoint(P.background);};
    let settled=false;const continuation=compiler.runtime.yield().finally(()=>{settled=true;});
    try{
      await boundary;assert.equal(settled,false);
      assert.equal(scheduler.diagnostics().waiting,1,`${projection} must yield behind URL inventory`);
      release();await continuation;assert.equal(scheduler.diagnostics().waiting,0);
    }finally{release();}
  }
  scheduler.close();
});

test("current new body availability wakes targeted presentation once; callback failure does not reject acquisition", async () => {
  const events=[],f=hostFixture(undefined,undefined,path=>{events.push(path);throw Error("optional observer");});
  try{
    const file=f.add("style.md","type:: excalidraw");
    const body=await f.acquisition.loadBody(file,()=>true);
    assert(body);assert.deepEqual(events,[file.path]);
    assert.equal(await f.acquisition.loadBody(file,()=>true),body);
    assert.deepEqual(events,[file.path],"Existing cache reuse does not masquerade as new input availability");
  }finally{f.close();}
});

for(const change of ["unload","native revision","caller"]){
  test(`late body-cache availability cannot wake presentation after ${change}`,async()=>{
    const events=[],f=hostFixture(undefined,undefined,path=>events.push(path));let valid=true,release,entered;
    const reached=new Promise(resolve=>{entered=resolve;});const held=new Promise(resolve=>{release=resolve;});
    try{
      const file=f.add("style.md","type:: excalidraw"),original=f.cache.putBody;
      f.cache.putBody=async(...args)=>{entered();await held;return original(...args);};
      const task=f.acquisition.loadBody(file,()=>valid);await reached;
      if(change==="unload")f.acquisition.close();else if(change==="native revision")file.stat.mtime++;else valid=false;
      release();assert.equal(await task,null);assert.deepEqual(events,[]);
    }finally{release?.();f.close();}
  });
}

test("resolver-neutral local tokens cover relative, extensionless, encoded and subpath spellings", () => {
  const key = window.sourceModules.sourceLocalResolverDependencyKey;
  const pathKey = window.sourceModules.sourceLocalResolverPathDependencyKey;
  assert.equal(key("../Target#Heading", "Folder/Ref.md"), pathKey("Target.md"));
  assert.equal(key("./Target.md#^block", "Folder/Ref.md"), pathKey("Folder/Target"));
  assert.equal(key("Folder%2FTarget.md#Section", "Ref.md"), pathKey("Folder/Target"));
  assert.notEqual(key("Target", "Ref.md"), key("Other", "Ref.md"));
});

test("legacy body-v2 migration reads/parses only a missing body and never treats pending metadata as empty", async () => {
  const f = hostFixture();
  try {
    const ready = f.add("ready.md", "Keep:: plain\nLinks:: [[Alias]]", { Dormant: "[[Never selected]]", Private: "not a reference" });
    const missing = f.add("missing.md", "Other:: [[Target]]");
    const pending = f.add("pending.md"); f.metadata.delete(pending.path);
    const body = parseBodyMetadata(f.text.get(ready.path));
    f.legacy.set(ready.path, { path: ready.path, mtime: 1, parserVersion: 2, body });
    assert.equal(await f.acquisition.reconcile(), false, "Unavailable storage must not be claimed durable");
    assert.deepEqual(f.reads, [missing.path]); assert.equal(f.parses.length, 1);
    assert.equal((await f.repository.inspect(ready.path)).reason, "ready");
    assert.equal((await f.repository.inspect(pending.path)).head, null);
    assert.equal(f.acquisition.getCounters().legacyBodies, 1);
    assert(f.acquisition.getCounters().pendingMetadata > 0);
    assert(!Object.hasOwn(f.legacy.get(ready.path), "size"));
    const stored = await f.facts(ready.path, "values");
    assert(stored.some(value => value.kind === "reference-candidate" && value.rawTarget === "Never selected"));
    assert(!JSON.stringify(stored).includes("not a reference"));
    await f.acquisition.reconcile(); assert.deepEqual(f.reads, [missing.path]); assert.equal(f.parses.length, 1);
  } finally { f.close(); }
});

test("target creation/alias settlement replays both lexical spellings without reading or parsing the source", async () => {
  const f = hostFixture();
  try {
    const source = f.add("source.md"); const target = f.add("target.png", "");
    f.resolutions.set("Alias", target.path); f.resolutions.set("Target", target.path);
    const body = parseBodyMetadata(f.text.get(source.path));
    assert.equal((await f.acquisition.acquire(source, body)).reason, "storage-unavailable");
    const first = await f.facts(source.path, "resolution");
    assert.deepEqual(first.filter(r => r.kind === "reference-resolution").map(r => r.target.entity.id), [target.path, target.path]);
    const other = f.add("other.png", ""); f.resolutions.set("Alias", other.path);
    f.app.vault.trigger("create", other); f.app.metadataCache.trigger("resolved");
    assert(await f.acquisition.readBody(source));
    await f.acquisition.reconcile();
    const second = await f.facts(source.path, "resolution");
    assert.deepEqual(second.filter(r => r.kind === "reference-resolution").map(r => r.target.entity.id), [other.path, target.path]);
    const lexical = await f.facts(source.path, "values");
    assert.deepEqual(lexical.filter(r => r.kind === "reference-candidate").map(r => r.rawTarget), ["Alias", "Target"]);
    assert.deepEqual(f.reads, []); assert.deepEqual(f.parses, []);
    assert(f.acquisition.getCounters().resolutionRefreshes > 0);
  } finally { f.close(); }
});

for (const tracking of [false, true]) test(`source-relative move reuses immutable body and tombstones the old binding; deletion cannot keep contributing (node impacts ${tracking})`, async () => {
  const f = hostFixture();
  try {
    const source = f.add("One/source.md", "Links:: [[Alias]] [[Target]]\n[Retired URL](https://retire.example/path)"); const left = f.add("left.png", ""); const right = f.add("right.png", "");
    f.resolutions.set(`${source.path}:Alias`, left.path);
    const body = parseBodyMetadata(f.text.get(source.path)); await f.acquisition.acquire(source, body);
    if (tracking) f.acquisition.enableNodeImpactTracking();
    const oldPath = source.path;
    f.files.delete(oldPath); source.path = "Two/source.md"; f.files.set(source.path, source);
    f.metadata.set(source.path, f.metadata.get(oldPath)); f.metadata.delete(oldPath);
    f.resolutions.set(`${source.path}:Alias`, right.path);
    f.app.vault.trigger("rename", source, oldPath);
    // Event-side tombstone work is deliberately not awaited by the host lifecycle.
    await f.repository.flush();
    assert(await f.acquisition.readBody(source));
    await f.acquisition.reconcile();
    assert.equal((await f.repository.inspect(oldPath)).reason, "tombstone");
    assert.equal((await f.facts(source.path, "resolution")).find(r => r.kind === "reference-resolution").target.entity.id, right.path);
    assert.deepEqual(f.reads, []); assert.deepEqual(f.parses, []);
    f.files.delete(source.path); f.app.vault.trigger("delete", source); await f.repository.flush();
    assert.equal((await f.repository.inspect(source.path)).reason, "tombstone");
    const owners = []; await f.repository.querySources("literal", "Alias", ids => { owners.push(...ids); return true; });
    assert.deepEqual(owners, []);
  } finally { f.close(); }
});

test("unselected metadata changes persist while Date/Daily Notes observations independently refresh without body IO", async () => {
  const f = hostFixture();
  try {
    const source = f.add("source.md", "Status:: plain", { Dormant: "[[Alpha]]", When: "2026-09-29" });
    const body = parseBodyMetadata(f.text.get(source.path)); await f.acquisition.acquire(source, body);
    const original = (await f.repository.inspect(source.path)).head;
    f.metadata.set(source.path, { frontmatter: { Dormant: "[[Beta]]", When: "2026-09-29" }, links: [] });
    f.app.metadataCache.trigger("changed", source);
    await f.acquisition.reconcile();
    assert((await f.facts(source.path, "values")).some(r => r.kind === "reference-candidate" && r.rawTarget === "Beta"));
    const beforeDateEnvironment = f.acquisition.getMaintenanceRevision();
    f.app.dateFields.add("When");
    await f.acquisition.reconcile();
    const dated = (await f.repository.inspect(source.path)).head;
    assert.notEqual(dated.observation.environment, original.observation.environment);
    assert(f.acquisition.getMaintenanceRevision() > beforeDateEnvironment);
    assert((await f.facts(source.path, "resolution")).some(r => r.kind === "date-property"));
    const beforeDailyEnvironment = f.acquisition.getMaintenanceRevision();
    f.app.daily.folder = "OtherDaily"; await f.acquisition.reconcile();
    const next = (await f.repository.inspect(source.path)).head;
    assert.notEqual(next.observation.environment, dated.observation.environment);
    assert(f.acquisition.getMaintenanceRevision() > beforeDailyEnvironment);
    f.app.settings = { hierarchy: { parents: ["Dormant"] }, imageProperty: "secret", nameFields: "Private" };
    await f.acquisition.reconcile();
    assert.equal((await f.repository.inspect(source.path)).head.observation.environment, next.observation.environment);
    assert.deepEqual(f.reads, []); assert.deepEqual(f.parses, []);
    assert(!JSON.stringify(f.acquisition.getDiagnostics()).match(/Dormant|Private|OtherDaily|source\.md|secret/));
  } finally { f.close(); }
});

test("host revision and unload fence asynchronous acquisition before neutral or live publication", async () => {
  const f = hostFixture();
  try {
    const source = f.add("source.md"); const body = parseBodyMetadata(f.text.get(source.path));
    const changing = f.acquisition.acquire(source, body);
    f.app.metadataCache.trigger("resolved");
    assert.equal((await changing).current, false);
    assert.equal((await f.repository.inspect(source.path)).head, null);
    const closing = f.acquisition.acquire(source, body); f.acquisition.close();
    assert.equal((await closing).current, false);
    assert.equal((await f.repository.inspect(source.path)).head, null);
  } finally { f.close(); }
});

test("multiple unscoped resolver events coalesce into one maintenance fence and cached-fact pass", async () => {
  const f = hostFixture();
  try {
    const source = f.add("source.md", "Friends:: [[Target]]"); const target = f.add("Target.md", "");
    f.resolutions.set("Target", target.path);
    assert.equal((await f.acquisition.acquire(source, parseBodyMetadata(f.text.get(source.path)))).reason, "storage-unavailable");
    assert.equal((await f.acquisition.acquire(target, parseBodyMetadata(f.text.get(target.path)))).reason, "storage-unavailable");
    const before = f.acquisition.getMaintenanceRevision();
    f.app.metadataCache.trigger("resolved"); f.app.metadataCache.trigger("resolved"); f.app.metadataCache.trigger("resolved");
    assert.equal(f.acquisition.getMaintenanceRevision(), before + 1, "One native resolved burst owns one maintenance revision");
    await f.acquisition.reconcile();
    assert.deepEqual(f.reads, [], "Unscoped resolver reconciliation reuses cached neutral bodies");
    assert.deepEqual(f.parses, [], "Unscoped resolver reconciliation does not parse unchanged Markdown");
    f.app.metadataCache.trigger("resolved");
    assert.equal(f.acquisition.getMaintenanceRevision(), before + 2, "A later resolver wave advances exactly once again");
  } finally { f.close(); }
});

/** A dormant observer outside graph restoration has no startup-window ownership; classification grants no authority. */
for(const enabled of [true,false])test(`clean resolver markers require admitted startup ownership (enabled=${enabled})`,()=>{
 const f=hostFixture();
 try{
  const owner=f.add('Owner.md','Friends:: [[Target]]'),target=f.add('Target.md','');
  f.app.metadataCache.resolvedLinks[owner.path]={[target.path]:1};
  f.acquisition.start();if(enabled)f.acquisition.enableInventory();
  assert.equal(f.acquisition.isInventoryEnabled(),enabled);
  for(let n=0;n<3;n++){
   f.app.metadataCache.trigger('resolve',owner);
   assert.equal(f.acquisition.isInitialResolutionObservation(owner.path),enabled,'Inventory admission qualifies the baseline; arbitrary dormant observation does not');
  }
  assert.equal(f.acquisition.hasSemanticDependencies(),false,'An initial-event marker is never source/write authority');
  assert.equal(f.acquisition.getCounters().checked,0,'Classification itself authenticates no source families');
  assert.deepEqual(f.reads,[]);assert.deepEqual(f.parses,[]);
 }finally{f.close();}
});

/** An arbitrary dormant observer cannot claim admission retroactively, even before its first resolver event. */
test('an already observing dormant source cannot adopt initial resolver context later',()=>{
 const f=hostFixture();
 try{
  const owner=f.add('Owner.md');f.acquisition.start();f.acquisition.observeInitialResolverProgress();
  f.app.metadataCache.trigger('resolve',owner);
  assert.equal(f.acquisition.isInitialResolutionObservation(owner.path),false,'Only admission before subscriptions owns the initial observation interval');
  assert.equal(f.acquisition.isInventoryEnabled(),false);assert.equal(f.acquisition.hasSemanticDependencies(),false);
  assert.equal(f.acquisition.getCounters().checked,0);assert.deepEqual(f.reads,[]);assert.deepEqual(f.parses,[]);
 }finally{f.close();}
});

/** Actual admission must qualify the first subscribed resolver event only for Eager preparation. */
for(const mode of ['eager','on-demand'])test(`admitted ${mode} preparation preserves resolver observation ownership`,()=>{
 const f=hostFixture();
 try{
  const owner=f.add('Owner.md'),source=f.acquisition,start=source.start;
  source.start=function(...args){const result=start.apply(this,args);f.app.metadataCache.trigger('resolve',owner);return result;};
  // Invoke the complete production admission method; no graph constructor/storage work is involved.
  const index=Object.assign(Object.create(window.sourceModules.GraphIndex.prototype),{
   preparationDeferred:true,diagnosticsClosed:false,persistentCachePurged:false,indexingMode:mode,
   sourceAcquisition:source,semanticDemandCounts:new Map(),plugin:{settings:{
    hierarchy:{hidden:[],parents:[],children:[],leftFriends:[],rightFriends:[],previous:[],next:[]},
    tagStyleList:[],baseNodeStyle:{maxLabelLength:30},inferAllLinksAsFriends:false,inverseInfer:false,
   }},
  });
  index.admitPreparation();
  source.start=start;
  assert.equal(source.isInitialResolutionObservation(owner.path),mode==='eager','Context must precede source.start subscription progress');
  assert.equal(source.isInventoryEnabled(),false);assert.equal(source.hasSemanticDependencies(),false);
  assert.equal(source.getCounters().checked,0);assert.deepEqual(f.reads,[]);assert.deepEqual(f.parses,[]);
  const revision=source.getFileRevision(owner);index.admitPreparation();
  assert.equal(source.getFileRevision(owner),revision,'Repeated admission does not restart subscriptions');
 }finally{f.close();}
});

/** The explicit observation context ends at inventory or unload and cannot transfer to a replacement. */
for(const retirement of ['inventory','unload','replacement'])test(`initial resolver observation retires on ${retirement}`,()=>{
 const f=hostFixture();let replacement;
 try{
  const owner=f.add('Owner.md');f.acquisition.observeInitialResolverProgress();f.acquisition.start();
  f.app.metadataCache.trigger('resolve',owner);assert(f.acquisition.isInitialResolutionObservation(owner.path));
  if(retirement==='inventory')f.acquisition.enableInventory();else f.acquisition.close();
  assert.equal(f.acquisition.initialResolverObservation,false,'No preparation-only context survives its owner boundary');
  if(retirement==='replacement'){
   replacement=new ObsidianSourceAcquisition(f.app,f.cache,f.parser);replacement.start();
   f.app.metadataCache.trigger('resolve',owner);
   assert.equal(replacement.isInitialResolutionObservation(owner.path),false,'A bare replacement observer has no inherited Eager admission');
  }
  assert.equal(f.acquisition.hasSemanticDependencies(),false);assert.deepEqual(f.reads,[]);assert.deepEqual(f.parses,[]);
 }finally{replacement?.close();f.close();}
});

for(const bodyChanged of [false,true])test('an exact Markdown observation before admission remains finite (body='+bodyChanged+')',()=>{
 const f=hostFixture();try{
  const file=f.add('Early.md','Before');f.acquisition.observeBeforeStart(file,bodyChanged);
  assert.equal(f.app.vault.count(),0,'Dormant observation cannot register listeners');
  assert.deepEqual(f.reads,[]);assert.deepEqual(f.parses,[]);
  f.acquisition.start();const recovery=f.acquisition.getRecoveryDiagnostics();
  assert.equal(recovery.resolutionUncertain,false,'A known source is not an unscoped resolver event');
  assert.equal(recovery.pendingKnown,1);assert.equal(recovery.dependenciesReady,false,'A finite receipt grants no authority');
  assert.equal(f.acquisition.needsBodyRead(file),bodyChanged,'Actual dirty parser input is preserved');
  assert.deepEqual(f.reads,[]);assert.deepEqual(f.parses,[]);
 }finally{f.close();}
});

for(const mutation of ['unscoped','attachment','rename','delete','replacement','overflow'])test('dormant source admission retains global uncertainty for '+mutation,()=>{
 const f=hostFixture();try{
  const file=f.add(mutation==='attachment'?'Early.png':'Early.md','Before');
  f.acquisition.observeBeforeStart(file,true,mutation==='rename'?'Old.md':undefined);
  if(mutation==='unscoped')f.acquisition.observeBeforeStart();
  if(mutation==='delete')f.files.delete(file.path);
  if(mutation==='replacement')f.files.set(file.path,new TFile(file.path));
  if(mutation==='overflow')for(let i=0;i<256;i++)f.acquisition.observeBeforeStart(f.add('Extra'+i+'.md',''),true);
  assert.equal(f.app.vault.count(),0);assert.deepEqual(f.reads,[]);f.acquisition.start();
  const recovery=f.acquisition.getRecoveryDiagnostics();assert.equal(recovery.resolutionUncertain,true);assert.equal(recovery.dependenciesReady,false);
  assert.ok(recovery.pendingKnown<=256,'Dormant strong owner retention is bounded');
  assert.deepEqual(f.reads,[]);assert.deepEqual(f.parses,[]);
 }finally{f.close();}
});

/** Real body/metadata/native-incarnation changes cannot inherit the clean-resolver shortcut. */
for(const admitted of [false,true])for(const change of ['equal-stat-body','metadata','rename','replacement','created','deferred-body'])test(`pre-enable resolver classification rejects real source changes (${change}, admitted=${admitted})`,()=>{
 const f=hostFixture();
 try{
  const owner=f.add('Owner.md','Friends:: [[Target]]');
  if(change==='deferred-body'){
   f.acquisition.observeBeforeStart(owner,true);
   assert.equal(f.app.vault.count(),0,'Dormant observation registers no native listeners');
  }
  if(admitted)f.acquisition.observeInitialResolverProgress();f.acquisition.start();
  f.app.metadataCache.trigger('resolve',owner);
  if(change==='equal-stat-body')f.app.vault.trigger('modify',owner);
  if(change==='metadata'){f.metadata.set(owner.path,{frontmatter:{Friends:'[[Different]]'},links:[]});f.app.metadataCache.trigger('changed',owner);}
  if(change==='rename'){const old=owner.path;f.files.delete(old);owner.path='Moved.md';f.files.set(owner.path,owner);f.app.vault.trigger('rename',owner,old);}
  if(change==='replacement')f.files.set(owner.path,new TFile(owner.path));
  if(change==='created')f.app.vault.trigger('create',owner);
  f.app.metadataCache.trigger('resolve',owner);
  assert.equal(f.acquisition.isInitialResolutionObservation(owner.path),false,'Changed input must take normal guarded acquisition');
  assert.equal(f.acquisition.hasSemanticDependencies(),false);
  assert.deepEqual(f.reads,[]);assert.deepEqual(f.parses,[]);
 }finally{f.close();}
});

test("native TFile resolver closes are causally covered while a later unscoped resolver wave stays uncertain", async () => {
  const f = hostFixture();
  try {
    const source = f.add("source.md", "Friends:: [[Target]]");
    await f.acquisition.acquire(source, parseBodyMetadata(f.text.get(source.path)));

    f.app.vault.trigger("modify", source);
    f.app.metadataCache.trigger("changed", source);
    const afterKnownEvents = f.acquisition.getMaintenanceRevision();
    f.app.metadataCache.trigger("resolved");
    assert.equal(f.acquisition.getMaintenanceRevision(), afterKnownEvents,
      "The first resolved event consumes the known TFile wave without globalizing maintenance");

    f.app.metadataCache.trigger("resolved");
    assert.equal(f.acquisition.getMaintenanceRevision(), afterKnownEvents + 1,
      "A later resolved event has no causal coverage and advances the uncertain maintenance fence");
  } finally { f.close(); }
});

test("folder activity cannot causally cover a following resolver wave", async () => {
  const f = hostFixture();
  try {
    const source = f.add("source.md", "Friends:: [[Target]]");
    await f.acquisition.acquire(source, parseBodyMetadata(f.text.get(source.path)));

    const folder = new window.SourceTestFolder(); folder.path = "Empty"; folder.name = "Empty";
    f.app.vault.trigger("create", folder);
    const afterFolder = f.acquisition.getMaintenanceRevision();
    f.app.metadataCache.trigger("resolved");
    assert.equal(f.acquisition.getMaintenanceRevision(), afterFolder + 1,
      "Folder/non-file activity must not make the following resolver wave look source-local");
  } finally { f.close(); }
});

test("production GraphBuilder full/patch/no-op acquire neutral facts without changing the synchronous graph publication contract", async () => {
  const f = hostFixture();
  try {
    const source = f.add("source.md", "Status:: before", { Dormant: "[[target.png]]" }); f.add("target.png", "");
    const body = parseBodyMetadata(f.text.get(source.path));
    f.legacy.set(source.path, { path: source.path, mtime: 1, parserVersion: 2, body });
    const plugin = { getIndexSourceRevision: () => 0, settings: {
      hierarchy: { hidden: [], parents: [], children: [], leftFriends: [], rightFriends: [], previous: [], next: [], exclusions: [] },
      noteTypeField: "type", primaryTagField: "type", thumbnailProperty: "thumbnail", nodeImageProperty: "image",
      inferAllLinksAsFriends: false, inverseInfer: false, showFullTagName: false, tagStyleList: [], baseNodeStyle: { maxLabelLength: 30 },
    } };
    const hot = new Map(), fingerprints = new Map();
    const builder = () => new window.sourceModules.GraphBuilder(plugin, f.app, hot, { parse: f.parser }, f.cache, () => true, fingerprints, f.acquisition);
    const state = await builder().build(); assert(state);
    assert.equal((await f.repository.inspect(source.path)).reason, "ready");
    assert.equal(state.pages.get(source.path).neighbours.has("target.png"), false, "Dormant source facts do not create a relationship");
    assert.deepEqual(f.reads, []); assert.deepEqual(f.parses, []);
    f.legacy.delete(source.path); hot.clear();
    assert(await builder().build({ acquireSources: false }), "A neutral source fills a missing legacy body during full rebuild");
    assert.deepEqual(f.reads, []); assert.deepEqual(f.parses, []);
    const initialRevision = (await f.repository.inspect(source.path)).head.sourceRevision;
    source.stat.mtime += 1;
    const updated = parseBodyMetadata("Status:: after"); hot.set(source.path, { mtime: source.stat.mtime, body: updated });
    f.app.metadataCache.trigger("changed", source);
    let publications = 0;
    const patch = await builder().patchMarkdownFiles(state, [source], { publishFileCommit(commit, publish) {
      publications++; assert.equal(commit.semanticChanged, false);
      assert.equal(publish(), undefined, "Publication is synchronous, not a storage promise");
    } });
    assert.equal(patch.ok, true); assert.equal(patch.semanticNoops, 1); assert.equal(publications, 1);
    const next = await f.repository.inspect(source.path); assert.notEqual(next.head.sourceRevision, initialRevision);
    assert((await f.facts(source.path, "values")).some(record => record.kind === "inline-payload" && record.text === "after"));
    // SI4 is deliberately NOT installed: semantic settings still go through the full builder.
    plugin.settings.hierarchy.parents = ["Dormant"];
    const interpreted = await builder().build(); assert(interpreted);
    assert.equal(interpreted.pages.get(source.path).neighbours.has("target.png"), true);
    assert.deepEqual(f.reads, []); assert.deepEqual(f.parses, []);
    // The production full-build caller delegates durable acquisition to its independent
    // post-publication inventory so a settings rebuild does not await per-note IDB writes.
    const deferred = f.add("deferred.md", "Dormant:: [[target.png]]");
    const nextGraph = await builder().build({ acquireSources: false }); assert(nextGraph);
    assert.equal((await f.repository.inspect(deferred.path)).head, null);
    await f.acquisition.reconcile();
    assert.equal((await f.repository.inspect(deferred.path)).reason, "ready");
  } finally { f.close(); }
});

test("an observed equal-stat body edit invalidates immutable and legacy inputs, while metadata-only changes do not", async () => {
  const f = hostFixture();
  try {
    const source = f.add("same.md", "Status:: before");
    const body = parseBodyMetadata(f.text.get(source.path)); await f.acquisition.acquire(source, body);
    f.legacy.set(source.path, { path: source.path, mtime: source.stat.mtime, parserVersion: 2, body });
    const revision = f.acquisition.getFileRevision(source);
    f.text.set(source.path, "Status:: after!");
    f.app.vault.trigger("modify", source);
    assert(f.acquisition.getFileRevision(source) > revision);
    assert.equal(await f.acquisition.readBody(source), null);
    await f.acquisition.reconcile();
    assert.deepEqual(f.reads, [source.path]); assert.equal(f.parses.length, 1);
    assert((await f.facts(source.path, "values")).some(record => record.kind === "inline-payload" && record.text === "after!"));
    f.app.metadataCache.trigger("changed", source);
    await f.acquisition.reconcile();
    assert.deepEqual(f.reads, [source.path]); assert.equal(f.parses.length, 1);
  } finally { f.close(); }
});

test('pending-settings replay reaches the canonical dormant source owner and rejects equal-stat cached body input',async()=>{
  const f=hostFixture();let dormant;
  try{
    const source=f.add('pending.md','Status:: before'),body=parseBodyMetadata(f.text.get(source.path)),stats={...source.stat};
    await f.acquisition.acquire(source,body);f.legacy.set(source.path,{path:source.path,mtime:source.stat.mtime,parserVersion:2,body});
    f.acquisition.close();f.reads.length=0;f.parses.length=0;
    dormant=new ObsidianSourceAcquisition(f.app,f.cache,f.parser);
    const file=ts.createSourceFile('GraphIndex.ts',readFileSync(new URL('../src/index/GraphIndex.ts',import.meta.url),'utf8'),ts.ScriptTarget.Latest,true);
    const owner=file.statements.find(node=>ts.isClassDeclaration(node)&&node.name?.text==='GraphIndex');
    const method=owner.members.find(node=>node.name?.getText(file)==='observeDeferredHostChange').getText(file);
    const code=ts.transpileModule(`class DormantIndex {${method}}`,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText;
    const Type=Function('TFile','canIndexPath',code+';return DormantIndex;')(TFile,window.sourceModules.canIndexPath),index=Object.assign(new Type(),{app:f.app,preparationDeferred:true,diagnosticsClosed:false,sourceAcquisition:dormant});
    f.text.set(source.path,'Status:: after!');assert.deepEqual(source.stat,stats);
    index.observeDeferredHostChange(source,true);
    assert.deepEqual(f.reads,[],'Replaying an observed edit must not read source bodies before admission');assert.deepEqual(f.parses,[]);
    assert.equal(dormant.needsBodyRead(source),true,'The existing canonical body-dirty fence survives unchanged native file stats');
    assert.equal(await dormant.readBody(source),null,'A stale neutral/legacy body cannot satisfy the observed edit');
    const next=await dormant.readRequestedBody(source,()=>true);
    assert.equal(next.inlineFields.status[0],'after!');assert.deepEqual(f.reads,[source.path]);assert.equal(f.parses.length,1);
  }finally{dormant?.close();f.close();}
});

/** A full semantic build owns no durable source write; its complete parser input still has one exact lifetime. */
for (const change of ["unchanged", "same-stat edit", "recreated identity"]) {
  test(`a non-acquiring full build shares current parser input with source acquisition: ${change}`, async t => {
    const f = hostFixture();
    try {
      f.acquisition.start();
      let source = f.add("rebuild.md", "Status:: before");
      f.app.vault.trigger("create", source);
      const plugin = { getIndexSourceRevision: () => 0, settings: {
        hierarchy: { hidden: [], parents: [], children: [], leftFriends: [], rightFriends: [], previous: [], next: [], exclusions: [] },
        noteTypeField: "type", primaryTagField: "type", thumbnailProperty: "thumbnail", nodeImageProperty: "image",
        inferAllLinksAsFriends: false, inverseInfer: false, showFullTagName: false, tagStyleList: [], baseNodeStyle: { maxLabelLength: 30 },
      } };
      const hot = new Map();
      const builder = new window.sourceModules.GraphBuilder(plugin, f.app, hot, { parse: f.parser }, f.cache,
        () => true, new Map(), f.acquisition);
      assert(await builder.build({ acquireSources: false }));
      assert.equal(f.reads.length, 1);
      assert.equal(f.parses.length, 1);
      assert.equal((await f.repository.inspect(source.path)).head, null, "The full build did not acquire a neutral source");
      assert.equal(f.acquisition.state(source).bodyDirty, true, "A graph build cannot clear source acquisition state");
      assert.equal(f.acquisition.state(source).created, true, "A graph build cannot certify a newly created source");
      const revision = f.acquisition.getFileRevision(source);
      if (change === "same-stat edit") {
        f.text.set(source.path, "Status:: after!");
        f.app.vault.trigger("modify", source);
        assert(f.acquisition.getFileRevision(source) > revision);
      } else if (change === "recreated identity") {
        const retired = source;
        f.files.delete(retired.path);
        f.app.vault.trigger("delete", retired);
        source = f.add(retired.path, "Status:: after!");
        f.app.vault.trigger("create", source);
        assert.notEqual(source, retired);
        assert.deepEqual(source.stat, retired.stat, "Replacement has the same physical stats");
      }
      const body = await f.acquisition.readRequestedBody(source, () => true);
      assert(body);
      assert.equal(f.acquisition.state(source).bodyDirty, true, "Parser-input reuse grants no acquisition authority");
      assert.equal((await f.repository.inspect(source.path)).head?.state === "complete", false,
        "A requested body read cannot acquire neutral source facts");
      const acquired = await f.acquisition.acquire(source, body);
      assert.equal(acquired.current, true);
      assert.equal(acquired.saved, false, "This fixture has no durable storage");
      assert.equal(body.inlineFields.status[0], change === "unchanged" ? "before" : "after!");
      t.diagnostic(`completed production owners: reads=${f.reads.length}, parses=${f.parses.length}, change=${change}`);
      const expected = change === "unchanged" ? 1 : 2;
      assert.equal(f.reads.length, expected, "Only a genuinely new revision needs another native body read");
      assert.equal(f.parses.length, expected, "A complete exact-revision parser result is shared between full build and source acquisition");
    } finally { f.close(); }
  });
}

for (const held of ["read", "parser", "write"]) for (const retirement of ["same-stat edit", "recreated identity", "unload", "caller"]) {
  test(`a ${held} held parser input cannot gain a cache certificate after ${retirement}`, async () => {
    const f = hostFixture(); let release, entered, valid = true;
    const hold = new Promise(resolve => { release = resolve; });
    const reached = new Promise(resolve => { entered = resolve; });
    try {
      f.acquisition.start();
      let source = f.add("held.md", "Status:: before");
      f.app.vault.trigger("create", source);
      if (held === "read") {
        const read = f.app.vault.cachedRead;
        f.app.vault.cachedRead = async file => { const text = await read(file); entered(); await hold; return text; };
      } else if (held === "parser") {
        const parse = f.acquisition.parse;
        f.acquisition.parse = async (...args) => { const body = await parse(...args); entered(); await hold; return body; };
      } else {
        const put = f.cache.putBody;
        f.cache.putBody = async (...args) => { entered(); await hold; return put(...args); };
      }
      const task = f.acquisition.loadBody(source, () => valid);
      await reached;
      if (retirement === "same-stat edit") {
        f.text.set(source.path, "Status:: after!"); f.app.vault.trigger("modify", source);
      } else if (retirement === "recreated identity") {
        const retired = source; f.files.delete(retired.path); f.app.vault.trigger("delete", retired);
        source = f.add(retired.path, "Status:: after!"); f.app.vault.trigger("create", source);
      } else if (retirement === "unload") f.acquisition.close();
      else valid = false;
      release();
      assert.equal(await task, null);
      assert.equal(f.legacy.has(source.path), retirement === "caller" && held === "write",
        "Only an already completed current parse may survive its caller leaving during optional persistence");
      if (retirement !== "caller") assert.equal(f.acquisition.getBodyCacheRequest(source), null,
        "An edited, replaced or closed owner cannot select the retired certificate");
    } finally { release?.(); f.close(); }
  });
}

test("an independent URL edit retires the exact queued parser receipt without changing source authority", async () => {
  const f = hostFixture();
  try {
    f.acquisition.start();
    const source = f.add("url-edit.md", "Status:: before"); f.app.vault.trigger("create", source);
    assert(await f.acquisition.readRequestedBody(source, () => true));
    const queued = f.legacy.get(source.path), state = { ...f.acquisition.state(source) };
    const unsaved = f.repository.getDiagnostics().unsaved;
    assert.equal(queued.isCurrent(), true);
    f.text.set(source.path, "Status:: after!");
    f.acquisition.retireBodyInput(source);
    assert.equal(queued.isCurrent(), false, "Retirement reaches the exact guard held by optional persistence");
    assert.equal(f.acquisition.getBodyCacheRequest(source), null);
    assert.deepEqual(f.acquisition.state(source), state, "Parser retirement does not advance source revisions or change dirty/created state");
    assert.equal(f.repository.getDiagnostics().unsaved, unsaved, "Source masks remain untouched");
    const body = await f.acquisition.readRequestedBody(source, () => true);
    assert.equal(body.inlineFields.status[0], "after!");
    assert.equal(f.reads.length, 2); assert.equal(f.parses.length, 2);
  } finally { f.close(); }
});

test("an explicit URL edit fences a source parse that has not accepted its optional input yet", async () => {
  const f = hostFixture(); let entered, release;
  const reached = new Promise(resolve => { entered = resolve; }), hold = new Promise(resolve => { release = resolve; });
  try {
    f.acquisition.start();
    const source = f.add("url-pending.md", "Status:: before"); f.app.vault.trigger("create", source);
    const state = { ...f.acquisition.state(source) }, parse = f.acquisition.parse;
    f.acquisition.parse = async (...args) => { const body = await parse(...args); entered(); await hold; return body; };
    const pending = f.acquisition.readRequestedBody(source, () => true); await reached;
    f.text.set(source.path, "Status:: after!"); f.acquisition.retireBodyInput(source); release();
    assert.equal(await pending, null, "Late source completion cannot reintroduce a pre-edit parser token");
    assert.equal(f.acquisition.getBodyCacheRequest(source), null);
    assert.deepEqual(f.acquisition.state(source), state, "The optional-input epoch is independent of source observations");
    f.acquisition.parse = parse;
    const body = await f.acquisition.readRequestedBody(source, () => true);
    assert.equal(body.inlineFields.status[0], "after!");
    assert.equal(f.reads.length, 2); assert.equal(f.parses.length, 2);
  } finally { release?.(); f.close(); }
});

test("a dirty source receipt cannot bless an unrelated equal-stat optional cache record", async () => {
  const f = hostFixture();
  try {
    f.acquisition.start();
    const source = f.add("token.md", "Status:: current"); f.app.vault.trigger("create", source);
    assert(await f.acquisition.readRequestedBody(source, () => true));
    assert.equal(f.reads.length, 1);
    f.legacy.set(source.path, { path: source.path, mtime: source.stat.mtime, body: parseBodyMetadata("Status:: stale") });
    const current = await f.acquisition.readRequestedBody(source, () => true);
    assert.equal(current.inlineFields.status[0], "current");
    assert.equal(f.reads.length, 2); assert.equal(f.parses.length, 2);
    assert.equal(f.acquisition.state(source).bodyDirty, true);
    assert.equal((await f.repository.inspect(source.path)).head, null);
  } finally { f.close(); }
});

test("a dirty exact-input cache lookup rejects a same-stat edit while its read is pending", async () => {
  const f = hostFixture(); let entered, release;
  const reached = new Promise(resolve => { entered = resolve; }), hold = new Promise(resolve => { release = resolve; });
  try {
    f.acquisition.start();
    const source = f.add("cache-held.md", "Status:: before"); f.app.vault.trigger("create", source);
    assert(await f.acquisition.readRequestedBody(source, () => true));
    const get = f.cache.getBodies;
    f.cache.getBodies = async (...args) => { const bodies = await get(...args); entered(); await hold; return bodies; };
    const task = f.acquisition.readRequestedBody(source, () => true); await reached;
    f.text.set(source.path, "Status:: after!"); f.app.vault.trigger("modify", source); release();
    assert.equal(await task, null);
    assert.equal(f.acquisition.getBodyCacheRequest(source), null);
    assert.equal(f.reads.length, 1, "The retired cache read cannot admit another native read");
  } finally { release?.(); f.close(); }
});

for (const change of ["ctime", "metadata", "parser version"]) {
  test(`a dirty source's exact parser receipt rejects ${change} drift`, async () => {
    const f = hostFixture();
    try {
      f.acquisition.start();
      const source = f.add("receipt.md", "Status:: current"); f.app.vault.trigger("create", source);
      assert(await f.acquisition.readRequestedBody(source, () => true));
      assert(f.acquisition.getBodyCacheRequest(source)?.inputToken);
      if (change === "ctime") source.stat.ctime++;
      else if (change === "metadata") f.app.metadataCache.trigger("changed", source);
      else f.acquisition.bodyInputs.get(source).parserVersion--;
      assert.equal(f.acquisition.getBodyCacheRequest(source), null);
      const body = await f.acquisition.readRequestedBody(source, () => true);
      assert.equal(body.inlineFields.status[0], "current");
      assert.equal(f.reads.length, 2); assert.equal(f.parses.length, 2);
      assert.equal(f.acquisition.state(source).bodyDirty, true);
    } finally { f.close(); }
  });
}

test("unrelated host-resolution drift preserves exact lexical parser input without granting source authority", async () => {
  const f = hostFixture();
  try {
    f.acquisition.start();
    const source = f.add("lexical.md", "Status:: current"); f.app.vault.trigger("create", source);
    assert(await f.acquisition.readRequestedBody(source, () => true));
    const token = f.acquisition.getBodyCacheRequest(source)?.inputToken;
    f.app.metadataCache.trigger("resolved"); f.app.metadataCache.trigger("resolved");
    assert.equal(f.acquisition.getBodyCacheRequest(source)?.inputToken, token);
    assert(await f.acquisition.readRequestedBody(source, () => true));
    assert.equal(f.reads.length, 1); assert.equal(f.parses.length, 1);
    assert.equal(f.acquisition.hasSemanticDependencies(), false);
    assert.equal(f.acquisition.state(source).bodyDirty, true);
  } finally { f.close(); }
});

/** A durable-storage or missing-metadata outcome without a newer source event must remain pending after one pass. */
test("flush does not retry unchanged incomplete source inputs or reopen after close", async () => {
  const f = hostFixture();
  try {
    const pending = f.add("pending.md"); f.metadata.delete(pending.path);
    const reconcile = f.acquisition.reconcile.bind(f.acquisition);
    let passes = 0;
    f.acquisition.reconcile = async () => { passes++; return reconcile(); };
    assert.equal(await f.acquisition.flush(), false);
    assert.equal(passes, 1, "No retry without a genuinely newer queued source observation");
    assert.equal(f.acquisition.inventoryCaptureRevision, null, "The ended pass releases its capture");
    assert.equal(f.acquisition.hasSemanticDependencies(), false);
    const checked = f.acquisition.getCounters().checked;
    f.acquisition.close();
    assert.equal(await f.acquisition.flush(), false);
    assert.equal(f.acquisition.getCounters().checked, checked, "Closed acquisition cannot reopen or collect");
  } finally { f.close(); }
});

/** Two genuine source interruptions may consume one queued replacement; a third observation stays pending. */
test("flush joins at most one newer queued pass", async () => {
  const f = hostFixture();
  let release;
  try {
    const file = f.add("changed.md");
    const load = f.acquisition.loadBody.bind(f.acquisition);
    const reconcile = f.acquisition.reconcile.bind(f.acquisition);
    let passes = 0, loads = 0, reached;
    const paused = new Promise(resolve => { reached = resolve; });
    f.acquisition.reconcile = async () => { passes++; return reconcile(); };
    f.acquisition.loadBody = async (...args) => {
      const body = await load(...args);
      loads++;
      if (loads === 1) await new Promise(resolve => { release = resolve; reached(); });
      else if (loads === 2) f.app.metadataCache.trigger("changed", file);
      return body;
    };
    const oldPass = f.acquisition.reconcile();
    await paused;
    f.app.metadataCache.trigger("changed", file);
    const flushed = f.acquisition.flush();
    release(); release = null;
    assert.equal(await oldPass, false, "The retired pass remains canceled");
    assert.equal(await flushed, false, "Another interrupted replacement remains pending");
    assert.equal(passes, 2, "One queued replacement, no unbounded event retry loop");
    assert.equal(f.acquisition.hasSemanticDependencies(), false);
  } finally { release?.(); f.close(); }
});
