/** Exercise the production native drag adapter's exact payload, identity and cleanup contracts. */
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";
import { buildSync } from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temp = mkdtempSync(join(tmpdir(), "kplex-node-link-drag-"));
const output = join(temp, "adapter.cjs");
buildSync({ stdin: { contents: `export * from './src/adapters/obsidian/nodeLinkDrag'; export * from './src/adapters/obsidian/canvasGroupDrag'; export {validActionArguments} from './src/core/plex/actions';`, resolveDir: root }, outfile: output, bundle: true, platform: "node", format: "cjs", logLevel: "silent" });
const api = createRequire(import.meta.url)(output);
after(() => rmSync(temp, { recursive: true, force: true }));

/** Supply finite host capabilities with hard failures for source work and one native drag owner. */
function fixture() {
  const calls = [], files = new Map(), folders = new Map();
  const manager = {
    draggable: null,
    dragLink(event, linktext, sourcePath, title, source) {
      assert.equal(this, manager);
      calls.push({ kind: "link", linktext, sourcePath, title });
      return { type: "link", title, source, icon: "lucide-link", linktext, sourcePath, file: files.get(linktext) ?? null };
    },
    onDragStart(event, draggable) { assert.equal(this, manager); calls.push({ kind: "start" }); this.draggable = draggable; },
    onDragEnd() { calls.push({ kind: "end" }); this.draggable = null; },
  };
  const forbidden = () => { throw Error("Unexpected source acquisition or enumeration"); };
  const app = { dragManager: manager, vault: { getFileByPath: path => files.get(path) ?? null, getFolderByPath: path => folders.get(path) ?? null,
    getRoot: () => folders.get("/") ?? null, read: forbidden, getFiles: forbidden, getMarkdownFiles: forbidden } };
  const transfer = new Map(), event = { type: "dragstart", dataTransfer: {
    get types() { return [...transfer.keys()]; },
    getData: kind => transfer.get(kind) ?? "",
    setData: (kind, value) => transfer.set(kind, value),
  } };
  return { app, manager, calls, files, folders, event, transfer };
}

test('native tag links and plain tag text resolve existing tag facets without treating file headings as tags',()=>{
 const f=fixture(),tag=page({path:'tag:Parent/Child',isTag:true}),read={get:path=>path===tag.path?tag:undefined};
 f.manager.draggable={type:'link',linktext:'#Parent/Child',sourcePath:'',file:null};assert.equal(api.draggedGraphPage(f.app,read),tag);
 const file={path:'Note.md',extension:'md'};f.files.set(file.path,file);f.manager.draggable={type:'link',linktext:'#Parent/Child',sourcePath:file.path,file};assert.equal(api.draggedGraphPage(f.app,read),null);
 f.manager.draggable=null;const text=value=>({dataTransfer:{getData:()=>value}});assert.equal(api.draggedGraphPage(f.app,read,text('#Parent/Child')),tag);
 for(const value of ['#Unknown','some #Parent/Child','#Parent/Child more','[[#Parent/Child]]','https://example.com/#Parent/Child'])assert.equal(api.draggedGraphPage(f.app,read,text(value)),null);
 f.manager.draggable={type:'files',files:[]};assert.equal(api.draggedGraphPage(f.app,read,text('#Parent/Child')),null);
});

/** Construct only the graph facets consumed by the real adapter. */
function page(overrides = {}) {
  return { path: "Project/Missing", file: null, name: "Missing", isFolder: false, isTag: false, url: null, ...overrides };
}

test("native group drags expose every live distinct file and release only their own drag", () => {
  const f = fixture();
  f.manager.dragFiles = (event, files) => {
    assert.equal(event, f.event);
    return {type: "files", files};
  };
  const pages = ["A.excalidraw.md", "B.excalidraw.md"].map(path => {
    const file = {path, extension: "md"};
    f.files.set(path, file);
    return page({path, file});
  });
  const release = api.startCanvasGroupDrag(f.app, f.event, () => [...pages, pages[0]]);
  assert(release);
  assert.equal(f.event.dataTransfer.effectAllowed, "all");
  assert.deepEqual(f.manager.draggable.files, pages.map(page => page.file));
  assert.equal(f.manager.draggable.files[0], pages[0].file);
  const laterDrag = {type: "file", file: pages[0].file};
  f.manager.draggable = laterDrag;
  release();
  assert.equal(f.manager.draggable, laterDrag);
  assert.equal(api.readCanvasGroupDrag(f.app, f.event.dataTransfer, true).pages, null);
});

test("groups with a stale file or mixed node types stay private", () => {
  const f = fixture();
  f.manager.dragFiles = () => assert.fail("A partial selection must not be sent to a native drop target");
  const file = {path: "Live.excalidraw.md", extension: "md"};
  f.files.set(file.path, file);
  for (const invalid of [page(), page({path: file.path, file: {...file}})]) {
    const pages = [page({path: file.path, file}), invalid];
    const release = api.startCanvasGroupDrag(f.app, f.event, () => pages);
    assert(release);
    assert.equal(f.manager.draggable, null);
    assert.equal(f.event.dataTransfer.effectAllowed, "move");
    assert.equal(api.readCanvasGroupDrag(f.app, f.event.dataTransfer, true).pages, pages);
    release();
  }
});

for (const extension of ["md", "png", "pdf", "canvas"]) {
  test(`native ${extension} node drag uses the Bases link contract and current native file`, () => {
    const f = fixture(), file = { path: `Folder/Note.${extension}`, extension };
    f.files.set(file.path, file);
    const p = page({ path: file.path, file }), owner = {};
    const source = api.startNodeLinkDrag(f.app, p, f.event, owner, "child", "Visible alias", "Folder/Center.md");
    assert(source);
    assert.equal(source.owner, owner);
    assert.equal(f.manager.draggable.type, "link");
    assert.deepEqual(f.calls[0], { kind: "link", linktext: file.path, sourcePath: "Folder/Center.md", title: "Visible alias" });
    assert.equal(api.draggedGraphPage(f.app, { get: key => key === p.path ? p : undefined }), p);
    f.files.set(file.path, { ...file });
    assert.equal(api.draggedGraphPage(f.app, { get: () => p }), null, "native replacement rejects a stale source before delayed indexing catches up");
    api.finishNodeLinkDrag(f.app, source);
    assert.equal(f.manager.draggable, null);
  });
}

test("URL and path-qualified placeholder drags retain exact existing graph identity without acquisition", () => {
  for (const p of [page(), page({ path: "https://example.com/a?b=c", url: "https://example.com/a?b=c" })]) {
    const f = fixture();
    const source = api.startNodeLinkDrag(f.app, p, f.event, {}, "sibling", p.name, "Origin.md");
    assert(source);
    assert.equal(f.calls[0].linktext, p.url ?? p.path);
    assert.equal(api.draggedGraphPage(f.app, { get: identity => identity === p.path ? p : undefined }), p);
    assert.equal(api.draggedGraphPage(f.app, { get: () => page({ path: p.path, file: { path: "New.md" } }) }), null, "materializing during drag cannot silently retarget the captured placeholder");
  }
});

test("hierarchical tags export #tag text while captured metadata enables cross-Plex navigation", () => {
  const f = fixture(), p = page({ path: "tag:Research/Person/Müller", isTag: true, name: "Müller" });
  const source = api.startNodeLinkDrag(f.app, p, f.event, {}, "parent", p.name, "Origin.md");
  assert(source);
  assert.equal(f.manager.draggable, null, "Plain tag text must not invent a native host draggable type");
  assert.equal(api.nodeLinkDragSource(f.app), source);
  assert.equal(f.transfer.get("text/plain"), "#Research/Person/Müller");
  assert.equal(f.event.dataTransfer.effectAllowed,"copyLink","Editor copies and Plex link drops must both be permitted");
  assert.deepEqual(f.calls, [], "tag export must not turn a tag into a native heading link");
  assert.equal(api.draggedGraphPage(f.app, { get: () => p }), p);
  api.finishNodeLinkDrag(f.app, source);
  assert.equal(api.nodeLinkDragSource(f.app), null);
  const newer=api.startNodeLinkDrag(f.app,p,f.event,{},"child",p.name,"");
  api.finishNodeLinkDrag(f.app,source);
  assert.equal(api.nodeLinkDragSource(f.app),newer,"Late tag cleanup cannot retire a newer gesture");
  const foreign={source:{}};f.manager.draggable=foreign;
  assert.equal(api.nodeLinkDragSource(f.app),null,"A competing native drag cannot inherit tag identity");
  api.finishNodeLinkDrag(f.app,newer);assert.equal(f.manager.draggable,foreign);
});

test("unsupported nodes, competing drags and missing host methods remain inert", () => {
  for (const overrides of [{ isFolder: true }, { transient: { kind: "section" } }]) {
    const f = fixture();
    assert.equal(api.startNodeLinkDrag(f.app, page(overrides), f.event, {}, "center", "x", ""), null);
    assert.equal(f.calls.length, 0);
  }
  const f = fixture(), existing = { source: {} };
  f.manager.draggable = existing;
  assert.equal(api.startNodeLinkDrag(f.app, page(), f.event, {}, "center", "x", ""), null);
  assert.equal(f.manager.draggable, existing);
  f.manager.draggable = null;
  f.manager.dragLink = undefined;
  assert.equal(api.startNodeLinkDrag(f.app, page(), f.event, {}, "center", "x", ""), null);
  assert.equal(f.calls.length, 0);
});

test("canvas folders carry one exact native source for navigation or a physical move", () => {
  const f = fixture(), folder = {path: "Research/Archive"}, p = page({path: `folder:${folder.path}`, isFolder: true});
  f.folders.set(folder.path, folder);
  assert.equal(api.canDragNodeLink(p), false);
  assert.equal(api.canDragCanvasNode(p), true);
  assert.equal(api.canDragCanvasNode(page({path: "folder:/", isFolder: true})), false);
  assert.equal(api.canDragCanvasNode({...p, transient: {kind: "section"}}), false);
  assert.equal(api.startNodeLinkDrag(f.app, p, f.event, {}, "center", "Archive", ""), null, "A folder move requires a displayed occurrence");
  let live = true;
  const occurrence = {id: "archive", current: () => live};
  const source = api.startNodeLinkDrag(f.app, p, f.event, {}, "center", "Archive", "", occurrence);
  assert.equal(source.node.kind, "folder");
  assert.equal(f.event.dataTransfer.effectAllowed, "copyMove");
  assert.deepEqual(f.calls, []);
  const [type] = f.event.dataTransfer.types;
  assert.match(type, /^application\/x-kplex-/);
  assert.equal(f.transfer.size, 1, "The folder path cannot escape into a normal link or text payload");
  const over = {type: "dragover", dataTransfer: {types: [type], getData: () => ""}};
  const drop = {type: "drop", dataTransfer: f.event.dataTransfer};
  assert.deepEqual(api.readFolderDropSource(f.app, over), {folder, fromCanvas: true});
  assert.deepEqual(api.readFolderDropSource(f.app, drop), {folder, fromCanvas: true});
  const invalid = {folder: null, fromCanvas: true};
  assert.deepEqual(api.readFolderDropSource(f.app, {...over, type: "drop"}), invalid);
  assert.equal(api.nodeLinkDragSource(f.app), null);
  assert.equal(api.draggedGraphPage(f.app, {get: () => { throw Error("Folder drag escaped its move route"); }}, drop), null);
  live = false;
  assert.deepEqual(api.readFolderDropSource(f.app, drop), invalid);
  live = true;
  f.folders.set(folder.path, {...folder});
  assert.deepEqual(api.readFolderDropSource(f.app, drop), invalid, "Same-path replacement must lose move authority");
  f.folders.set(folder.path, folder);
  const previous = folder.path;
  folder.path = "Research/Renamed";
  assert.deepEqual(api.readFolderDropSource(f.app, drop), invalid, "Renaming a source retires its captured path");
  folder.path = previous;
  api.finishNodeLinkDrag(f.app, source);
  assert.deepEqual(api.readFolderDropSource(f.app, drop), invalid, "A retired payload cannot fall through as a normal drag");
  const newer = api.startNodeLinkDrag(f.app, p, f.event, {}, "center", "Archive", "", occurrence);
  api.finishNodeLinkDrag(f.app, source);
  assert.deepEqual(api.readFolderDropSource(f.app, drop), {folder, fromCanvas: true}, "Late cleanup cannot retire a different gesture");
  api.finishNodeLinkDrag(f.app, newer);
});

test("native Files folders stay distinct from notes and operating-system drops", () => {
  const f = fixture(), folder = {path: "Projects"};
  f.folders.set(folder.path, folder);
  f.manager.draggable = {type: "folder", file: folder};
  assert.deepEqual(api.readFolderDropSource(f.app, f.event), {folder, fromCanvas: false});
  f.folders.set(folder.path, {...folder});
  assert.deepEqual(api.readFolderDropSource(f.app, f.event), {folder: null, fromCanvas: false}, "Native drag cannot move a same-path replacement");
  f.manager.draggable = {type: "files", files: [folder, {path: "Second"}]};
  assert.equal(api.readFolderDropSource(f.app, f.event), null);
  f.manager.draggable = null;
  assert.equal(api.readFolderDropSource(f.app, {type: "drop", dataTransfer: {types: ["Files"]}}), null);
});

test("cleanup is idempotent and cannot retire a newer drag; native file fallback remains available", () => {
  const f = fixture(), source = api.startNodeLinkDrag(f.app, page(), f.event, {}, "child", "x", "");
  const replacement = { source: {} };
  f.manager.draggable = replacement;
  api.finishNodeLinkDrag(f.app, source);
  assert.equal(f.manager.draggable, replacement);
  const file = { path: "External.md", extension: "md" }, p = page({ path: file.path, file });
  f.files.set(file.path, file);
  f.manager.draggable = { type: "file", file };
  assert.equal(api.draggedGraphPage(f.app, { get: key => key === file.path ? p : undefined }), p);
  assert.equal(api.nodeLinkDragSource(f.app), null);
});

test("folder prompting is a finite optional node-open argument, never an executable override", () => {
  for (const args of [undefined, {}, { chooseFolder: true }, { chooseFolder: false }, {chooseFolder: true, preserveCenter: true}]) assert.equal(api.validActionArguments("node.open", args), true);
  for (const args of [{ chooseFolder: "yes" }, { chooseFolder: () => true }, { chooseFolder: true, run: "other" }, {preserveCenter: "yes"}]) assert.equal(api.validActionArguments("node.open", args), false);
  assert.equal(api.validActionArguments("node.activate", { chooseFolder: true }), false);
});

/** Native/plain single URLs use the existing canonical URL owner and never create a missing endpoint or reinterpret arbitrary Markdown. */
test('native external URLs and cold physical files resolve through existing bounded readers',()=>{
 const f=fixture(),url=page({path:'https://example.com/a',url:'https://example.com/a'}),file={path:'Cold.md',extension:'md'},cold=page({path:file.path,file});
 const reads=[],read={get:id=>{reads.push(id);return id===url.path?url:undefined},getVaultSearchPage:id=>id===file.path?cold:null};
 f.manager.draggable={type:'link',linktext:'https://EXAMPLE.COM/a',sourcePath:'Origin.md',file:null};assert.equal(api.draggedGraphPage(f.app,read),url);
 f.manager.draggable=null;assert.equal(api.draggedGraphPage(f.app,read,{dataTransfer:{getData:()=>url.path}}),url);
 for(const text of ['https://unknown.example/a','https://example.com/a extra','[label](https://example.com/a)','javascript:alert(1)'])assert.equal(api.draggedGraphPage(f.app,read,{dataTransfer:{getData:()=>text}}),null);
 f.files.set(file.path,file);f.manager.draggable={type:'file',file};assert.equal(api.draggedGraphPage(f.app,read),cold);assert.equal(reads.at(-1),'Cold.md');
 assert.equal(f.calls.length,0,'Reading a destination cannot start native actions or source work');
});

test("browser URI lists expose only one exact HTTP(S) URL to an explicit admission owner", () => {
  const transfer = value => ({dataTransfer: {getData: kind => kind === "text/uri-list" ? value : ""}});
  const browserDrag = transfer("# Browser source\r\nhttps://Example.com/Case?a=2#Part\r\n");
  assert.equal(api.draggedHttpUrl(browserDrag), "https://Example.com/Case?a=2#Part");
  for (const value of ["", "# comment", "file:///tmp/image.png", "obsidian://open?vault=Example", "https://", "https://example.com/a\nhttps://example.com/b"]) {
    assert.equal(api.draggedHttpUrl(transfer(value)), null);
  }
  const f = fixture();
  const known = page({path: "https://example.com/Case?a=2#Part", url: "https://Example.com/Case?a=2#Part"});
  assert.equal(api.draggedGraphPage(f.app, {get: key => key === known.path ? known : undefined}, browserDrag), known);
  assert.equal(api.draggedGraphPage(f.app, {get: () => undefined}, browserDrag), null);
});

/** Optional occurrence proof extends the existing native payload; old callers remain usable exports without removal authority. */
test('native occurrence payload retains exact context and fences retired or failing owners',()=>{
 const f=fixture(),file={path:'B.md',extension:'md'},p=page({path:file.path,file}),owner={};f.files.set(file.path,file);
 let current=true;
 const occurrence={id:'second-B',current:()=>current,relationship:{origin:{identity:'C.md',path:'C.md',kind:'file',fileIdentity:'captured-C'},role:'child',direction:1,relationType:1,typeDefinition:'Child'}};
 const source=api.startNodeLinkDrag(f.app,p,f.event,owner,'child','B','R.md',occurrence);
 assert.equal(api.nodeLinkDragSource(f.app),source);assert.equal(source.occurrence,occurrence);assert.equal(api.isNodeLinkDragCurrent(source),true);
 current=false;assert.equal(api.isNodeLinkDragCurrent(source),false);assert.equal(api.draggedGraphPage(f.app,{get:id=>id===p.path?p:undefined}),p,'A retired owner can still supply an exact canonical copy, never removal authority');
 api.finishNodeLinkDrag(f.app,source);assert.equal(f.manager.draggable,null);
 const legacy=api.startNodeLinkDrag(f.app,p,f.event,owner,'child','B','R.md');assert(legacy);assert.equal(api.isNodeLinkDragCurrent(legacy),false);api.finishNodeLinkDrag(f.app,legacy);
 const throwing=api.startNodeLinkDrag(f.app,p,f.event,owner,'child','B','R.md',{id:'second-B',current:()=>{throw Error('Retired native window')}});assert.equal(api.isNodeLinkDragCurrent(throwing),false);api.finishNodeLinkDrag(f.app,throwing);
});
