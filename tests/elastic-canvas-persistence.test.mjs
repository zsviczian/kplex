/**
 * Portable Canvas persistence and public Vault-port tests for Elastic Canvas.
 * The file double makes single-writer, native-tab and byte ownership races
 * deterministic without representing it as native Obsidian acceptance.
 */
import assert from "node:assert/strict";
import {test} from "node:test";
import {build} from "esbuild";

const bundled = await build({
  stdin: {resolveDir: process.cwd(), contents: [
    'export * from "./src/core/plex/views/elastic/canvasCodec"',
    'export * from "./src/core/plex/views/elastic/configuration"',
    'export * from "./src/core/plex/views/configuration"',
    'export * from "./src/adapters/obsidian/elasticCanvasFiles"',
    'export * from "./src/adapters/obsidian/elasticCanvasDrafts"',
  ].join("\n")},
  bundle: true, write: false, format: "cjs", platform: "node", external: ["obsidian"],
});
const module = {exports: {}};
class FileSystemAdapter {
  getBasePath() { return "/disposable/test-vault"; }
}
Function("module", "exports", "require", bundled.outputFiles[0].text)(module, module.exports, name => {
  assert.equal(name, "obsidian");
  return {normalizePath: value => value.normalize("NFC"), FileSystemAdapter};
});
const {
  decodeElasticCanvas: decode, encodeElasticCanvas: encode, encodeElasticCanvasWithPlacement: place,
  ElasticCanvasFileSession, ElasticCanvasDraftStore, ElasticCanvasFormatError, elasticCanvasFolderPath,
  ELASTIC_DEFAULT_FOLDER, configuredElasticFolder, elasticConfigurationSchema, editViewConfigurationAt, readViewConfigurationAt,
} = module.exports;
const uuid = "e9ffcfad-7813-4f4d-b090-446280e5dfe6";
const nativeCard = (id, x, type = "file", fields = {file: id + ".md"}) => ({
  id, x, y: 30, width: 399, height: 281, type, ...fields,
});
const edge = (id, fromNode, toNode, fields = {}) => ({id, fromNode, toNode, ...fields});
const card = (id, x, fields = {}) => ({
  id, reference: {kind: "file", path: id + ".md"}, x, y: 0, visible: true, ...fields,
});
const document = (cards, fields = {}) => ({
  id: uuid, cards, edges: [], seeds: cards.filter(node => node.visible).map(node => node.id),
  frontiers: [], suppressed: [], suppressedEdges: [], ...fields,
});

test("Native cards, attachment, subpath, duplicate files, group and unknown metadata survive adoption", () => {
  const ordinary = {
    extension: {settings: [null, 34, {author: "native"}]},
    nodes: [
      nativeCard("first", -11, "file", {file: "Reference.md", subpath: "#Heading", color: "5", thirdParty: {anchor: true}}),
      nativeCard("repeat", 650, "file", {file: "Reference.md"}),
      nativeCard("attachment", 1100, "file", {file: "Media/photo.png"}),
      nativeCard("native-text", 1550, "text", {text: "**Native annotation**"}),
      nativeCard("site", 1950, "link", {url: "https://example.invalid"}),
      nativeCard("group", -200, "group", {label: "Group", background: "Media/photo.png", backgroundStyle: "repeat"}),
      nativeCard("future", -600, "vendor-rectangle", {vendorLayout: {orientation: "north"}}),
    ],
    edges: [
      edge("native", "first", "repeat", {label: "native edge", fromSide: "bottom", toSide: "top", toEnd: "arrow", thirdParty: ["red"]}),
      edge("native2", "first", "repeat", {label: "parallel", fromEnd: "arrow", toEnd: "none"}),
    ],
  };
  const imported = decode(JSON.stringify(ordinary));
  assert.equal(imported.source, "native");
  assert.deepEqual(imported.document.seeds, ordinary.nodes.map(node => node.id));
  assert.equal(imported.document.cards[0].reference.subpath, "#Heading");
  assert.equal(imported.document.cards[0].width, 399);
  assert.deepEqual(imported.document.cards[6].reference, {kind: "unknown", type: "vendor-rectangle"});
  const bytes = encode({...imported.document, id: uuid}, imported);
  const saved = JSON.parse(bytes);
  assert.deepEqual(saved.nodes, ordinary.nodes);
  assert.deepEqual(saved.edges, ordinary.edges);
  assert.deepEqual(saved.extension, ordinary.extension);
  const reopened = decode(bytes);
  assert.equal(reopened.source, "elastic");
  assert.equal(encode(reopened.document, reopened), bytes);
});

test("Reopened native geometry, resized dimensions and custom data win without coordinate drift", () => {
  const newGraph = document([
    card("note", -0.5), card("folder", 120, {reference: {kind: "folder", path: "Notes", label: "Folder: Notes"}, anchored: true}),
  ], {edges: [{id: "generated", from: "note", to: "folder", kind: "projected", role: "left", label: "Initial", fromEnd: "arrow", toEnd: "none"}]});
  const first = place(newGraph);
  const raw = JSON.parse(first.bytes);
  const scale = raw.kplex.scale;
  raw.nativeData = {annotation: "plain"};
  const note = raw.nodes.find(node => node.id === "note");
  Object.assign(note, {x: 313, y: -89, width: 477, height: 361, file: "New name.md", subpath: "#Renamed", other: [true]});
  const folder = raw.nodes.find(node => node.id === "folder");
  folder.text = "Native label edit";
  Object.assign(raw.edges[0], {label: "Native edge label", color: "4", vendor: {dashed: true}});
  const externallyFormatted = JSON.stringify(raw);
  const opened = decode(externallyFormatted);
  assert.equal(opened.document.cards[0].x, (313 + 477 / 2) / scale);
  assert.equal(opened.document.cards[0].y, (-89 + 361 / 2) / scale);
  assert.deepEqual(opened.document.cards[0].reference, {kind: "file", path: "New name.md", subpath: "#Renamed"});
  assert.deepEqual(opened.document.cards[1].reference, {kind: "folder", path: "Notes", label: "Native label edit"});
  assert.equal(encode(opened.document, opened), externallyFormatted);
  const revised = {...opened.document, cards: opened.document.cards.map(node => node.id === "folder" ? {...node, x: node.x + 123} : node)};
  const saved = JSON.parse(encode(revised, opened));
  assert.deepEqual(saved.nodes.find(node => node.id === "note"), note);
  assert.deepEqual(saved.edges, raw.edges);
  assert.deepEqual(saved.nativeData, raw.nativeData);
  assert.equal(saved.kplex.scale, scale);
});

test("Native edge removal and retargeting suppress only document projections; new edges stay local", () => {
  const graph = document([card("a", 0), card("b", 200), card("c", 400)], {
    edges: [
      {id: "native-removes", from: "a", to: "b", kind: "projected", role: "child"},
      {id: "native-retargets", from: "a", to: "b", kind: "projected", role: "left"},
      {id: "unchanged", from: "b", to: "c", kind: "projected", role: "right"},
    ],
  });
  const raw = JSON.parse(encode(graph));
  raw.edges = raw.edges.filter(row => row.id !== "native-removes");
  raw.edges.find(row => row.id === "native-retargets").toNode = "c";
  raw.edges.push(edge("native-local", "a", "c", {label: "parent", color: "2"}));
  const decoded = decode(JSON.stringify(raw));
  assert.deepEqual(decoded.document.suppressedEdges, ["native-removes", "native-retargets"]);
  assert.deepEqual(decoded.document.edges.map(row => [row.id, row.kind, row.role]), [
    ["native-retargets", "local", undefined],
    ["unchanged", "projected", "right"],
    ["native-local", "local", undefined],
  ]);
});

test("Native card removal detaches visible descendants and honors shared support for hidden members", () => {
  const graph = document([
    card("origin", 0), card("other", 400),
    card("detached", 200, {parent: "origin"}),
    card("shared", 550, {parent: "origin", visible: false}),
    card("exclusive", 800, {parent: "origin", visible: false}),
  ], {
    seeds: ["origin", "other"],
    frontiers: [
      {id: "origin", active: false, roles: [{role: "child", children: ["detached", "shared", "exclusive"]}]},
      {id: "other", active: false, roles: [{role: "left", children: ["shared"]}]},
    ],
    edges: [{id: "hidden-local", from: "other", to: "shared", kind: "local", label: "Remember"}],
  });
  const saved = JSON.parse(encode(graph));
  assert.equal(saved.nodes.length, 3);
  assert.equal(saved.edges.length, 0);
  assert.equal(saved.kplex.hiddenCards.length, 2);
  assert.equal(saved.kplex.hiddenEdges.length, 1);
  saved.nodes = saved.nodes.filter(node => node.id !== "origin");
  saved.nodes.push(nativeCard("new", 340));
  const opened = decode(JSON.stringify(saved));
  assert.deepEqual(opened.document.cards.map(node => [node.id, node.parent, node.visible]), [
    ["other", undefined, true], ["detached", undefined, true], ["new", undefined, true], ["shared", undefined, false],
  ]);
  assert.deepEqual(opened.document.seeds, ["other", "detached", "new"]);
  assert.equal(opened.document.edges[0].label, "Remember");
  assert.deepEqual(opened.document.frontiers.map(frontier => frontier.id), ["other"]);
});

test("Native initial collisions are local and malformed or future data refuses safe overwrite", () => {
  const placement = place(document([card("one", 0), card("two", 0), card("far", 900)]));
  const saved = JSON.parse(placement.bytes);
  assert.equal(placement.adjustedCards, 1);
  assert.notDeepEqual([saved.nodes[0].x, saved.nodes[0].y], [saved.nodes[1].x, saved.nodes[1].y]);
  assert.equal(saved.nodes[2].x, Math.round(900 * saved.kplex.scale - saved.nodes[2].width / 2));
  saved.kplex.version++;
  assert.throws(() => decode(JSON.stringify(saved)), error => error instanceof ElasticCanvasFormatError && error.code === "unsupported-version");
  assert.throws(() => decode('{"__proto__":{},"nodes":[]}'), ElasticCanvasFormatError);
  assert.throws(() => decode(JSON.stringify({nodes: [nativeCard("bad", 1.5)]})), ElasticCanvasFormatError);
  assert.throws(() => decode(JSON.stringify({nodes: [nativeCard("same", 1), nativeCard("same", 2)]})), ElasticCanvasFormatError);
  assert.throws(() => decode(JSON.stringify({edges: [edge("dangling", "bad", "gone")]})), ElasticCanvasFormatError);
  const collision = decode('{"kplex":{"view":"foreign"}}');
  assert.throws(() => encode({...collision.document, id: uuid}, collision), error => error.code === "namespace");
});

test("Five thousand logical cards and their edges survive native-format encode and reopen", t => {
  const count = 5000;
  const cards = Array.from({length: count}, (_, index) => card("n" + index, (index % 80) * 210, {y: Math.floor(index / 80) * 160}));
  const edges = Array.from({length: count - 1}, (_, index) => ({
    id: "e" + index, from: "n" + index, to: "n" + (index + 1), kind: "local",
  }));
  const start = performance.now();
  const bytes = encode(document(cards, {edges}));
  const saved = performance.now();
  const decoded = decode(bytes);
  t.diagnostic("Encode " + Math.round(saved - start) + " ms, decode " + Math.round(performance.now() - saved)
    + " ms, " + Buffer.byteLength(bytes) + " bytes; plain Node fixture");
  assert.equal(decoded.document.cards.length, count);
  assert.equal(decoded.document.edges.length, count - 1);
  assert.equal(encode(decoded.document, decoded), bytes);
});

/** A public-port double for capture races and collision-safe creations. */
function fixture(t) {
  const previousWindow = globalThis.window;
  globalThis.window = {crypto, setTimeout, clearTimeout};
  const owners = [];
  t.after(() => {
    for (const owner of owners) owner.dispose();
    globalThis.window = previousWindow;
  });
  const events = new Map(), layouts = new Set(), leaves = new Set(), writes = [];
  const root = {path: "/"}, files = new Map(), folders = new Map([["/", root]]);
  const host = {beforeCompare: undefined};
  const vault = {
    getRoot: () => root, getFileByPath: path => files.get(path), getFolderByPath: path => folders.get(path),
    on: (kind, callback) => {
      if (!events.has(kind)) events.set(kind, new Set());
      events.get(kind).add(callback);
      return {kind, callback};
    },
    offref: ({kind, callback}) => events.get(kind).delete(callback),
    read: async file => file.bytes,
    create: async (path, bytes) => {
      assert(!files.has(path) && !folders.has(path));
      const file = {path, extension: "canvas", bytes};
      files.set(path, file);
      writes.push(["create", path]);
      return file;
    },
    createFolder: async path => {
      assert(!files.has(path) && !folders.has(path));
      const folder = {path};
      folders.set(path, folder);
      return folder;
    },
    process: async (file, callback) => {
      host.beforeCompare?.();
      file.bytes = callback(file.bytes);
      writes.push(["process", file.path]);
      for (const listener of events.get("modify") ?? []) listener(file);
      return file.bytes;
    },
  };
  const app = {
    vault,
    workspace: {
      on: (kind, callback) => { assert.equal(kind, "layout-change"); layouts.add(callback); return callback; },
      offref: callback => layouts.delete(callback),
      iterateAllLeaves: callback => { for (const leaf of leaves) callback(leaf); },
    },
  };
  const file = {extension: "canvas", path: "Source.canvas", bytes: encode(document([card("note", 0)]))};
  files.set(file.path, file);
  const nativeLeaf = {getViewState: () => ({type: "canvas", state: {file: file.path}})};
  const noCommands = [];
  function session(changes = noCommands) {
    const owner = new ElasticCanvasFileSession(app, change => changes.push(change));
    owners.push(owner);
    return owner;
  }
  function toggleTab(shown) {
    if (shown) leaves.add(nativeLeaf);
    else leaves.delete(nativeLeaf);
    for (const listener of layouts) listener();
  }
  return {session, toggleTab, file, files, folders, host, writes};
}

test("Native lock applies at the compare callback and rebases only after a checked close", async t => {
  const f = fixture(t), events = [], owner = f.session(events);
  const loaded = await owner.open(f.file);
  const local = {...loaded.document, cards: loaded.document.cards.map(node => ({...node, y: 140}))};
  f.host.beforeCompare = () => f.toggleTab(true);
  assert.equal((await owner.save(local)).kind, "locked");
  assert.deepEqual(f.writes, []);
  assert(owner.nativeOpen);
  f.host.beforeCompare = undefined;
  const externallyEdited = JSON.parse(f.file.bytes);
  externallyEdited.nodes[0].y += 50;
  f.file.bytes = JSON.stringify(externallyEdited);
  f.toggleTab(false);
  assert(owner.needsNativeRefresh);
  assert.equal(await owner.recheckAfterNativeClose(), "changed");
  assert(owner.conflict);
  assert.equal((await owner.save(local)).kind, "conflict");
  assert.deepEqual(f.writes, []);
  assert(events.some(change => change.kind === "native-open"));
  assert(events.some(change => change.kind === "native-closed"));
});

test("Allowed parallel editing retains byte protection and same-file no-op avoids a native write", async t => {
  const f = fixture(t), owner = f.session();
  const loaded = await owner.open(f.file);
  assert.equal((await owner.save(loaded.document)).kind, "unchanged");
  assert.deepEqual(f.writes, []);
  const local = {...loaded.document, cards: loaded.document.cards.map(node => ({...node, x: 82}))};
  f.toggleTab(true);
  f.host.beforeCompare = () => { f.file.bytes = f.file.bytes + "\n"; };
  assert.equal((await owner.save(local, true)).kind, "conflict");
  assert.deepEqual(f.writes, []);
  const latest = await owner.reload();
  const edited = {...latest.document, cards: latest.document.cards.map(node => ({...node, x: 83}))};
  f.host.beforeCompare = undefined;
  assert.equal((await owner.save(edited, true)).kind, "saved");
  assert.deepEqual(f.writes, [["process", "Source.canvas"]]);
});

test("Two K-Plex sessions cannot write one file or UUID; Save As makes a new document without loss", async t => {
  const f = fixture(t), first = f.session(), second = f.session(), third = f.session();
  const raw = JSON.parse(f.file.bytes);
  raw.thirdParty = {shape: "base-draft"};
  f.file.bytes = JSON.stringify(raw);
  const loaded = await first.open(f.file);
  await second.open(f.file);
  assert(second.readOnly);
  assert.equal((await second.save(loaded.document)).kind, "read-only");

  const duplicate = {...f.file, path: "Duplicate.canvas"};
  f.files.set(duplicate.path, duplicate);
  await third.open(duplicate);
  assert(third.duplicateDocument);
  assert(third.readOnly);

  f.toggleTab(true);
  const newer = {...raw, thirdParty: {shape: "changed externally"}};
  f.file.bytes = JSON.stringify(newer);
  await second.reload();
  const copy = await second.saveAs(loaded.document, "/", "Source.canvas", loaded);
  assert.equal(copy.kind, "saved");
  assert.equal(copy.file.path, "Source 2.canvas");
  assert.notEqual(copy.loaded.document.id, loaded.document.id);
  assert.deepEqual(JSON.parse(copy.file.bytes).thirdParty, {shape: "base-draft"});
  assert.deepEqual(JSON.parse(f.file.bytes).thirdParty, newer.thirdParty);
  assert.deepEqual(f.writes, [["create", "Source 2.canvas"]]);
});

test("A suggested first-save folder differs from an explicitly saved default or vault root", () => {
  const definition = {id: "elastic", configuration: elasticConfigurationSchema};
  const opening = {elastic: {version: 1, values: {autosave: true, foreign: {enabled: true}}}};
  assert.equal(readViewConfigurationAt(definition, opening, {field: "folder"}).value, ELASTIC_DEFAULT_FOLDER);
  assert.equal(configuredElasticFolder(opening), undefined);
  for (const folder of [ELASTIC_DEFAULT_FOLDER, "Project/Canvases", "/"]) {
    const stored = editViewConfigurationAt(definition, opening, {field: "folder"}, {kind: "set", value: folder});
    assert.equal(configuredElasticFolder(stored), folder);
    assert.equal(configuredElasticFolder(JSON.parse(JSON.stringify(stored))), folder);
    assert.deepEqual(stored.elastic.values.foreign, opening.elastic.values.foreign);
    assert.equal(stored.elastic.values.autosave, true);
  }
  assert.equal(configuredElasticFolder({elastic: {version: 2, values: {folder: "/"}}}), undefined);
});

test("Named Canvas autosave defaults on while an explicit manual-save preference is retained", () => {
  const definition = {id: "elastic", configuration: elasticConfigurationSchema};
  const address = {field: "autosave"};
  assert.equal(readViewConfigurationAt(definition, {}, address).value, true);
  const stored = editViewConfigurationAt(definition, {}, address, {kind: "set", value: false});
  assert.equal(readViewConfigurationAt(definition, JSON.parse(JSON.stringify(stored)), address).value, false);
  const inherited = editViewConfigurationAt(definition, stored, address, {kind: "remove"});
  assert.equal(readViewConfigurationAt(definition, inherited, address).value, true);
});

test("Save As creates only selected vault paths and never recreates a vanished file implicitly", async t => {
  const f = fixture(t), owner = f.session();
  const loaded = await owner.open(f.file);
  f.files.delete(f.file.path);
  assert.equal((await owner.save(loaded.document)).kind, "missing");
  assert.equal((await owner.saveAs(loaded.document, "../bad", "Copy")).kind, "failed");
  assert.equal(elasticCanvasFolderPath(".obsidian/plugins"), null);
  assert.equal(elasticCanvasFolderPath("a".repeat(172) + "/" + "b".repeat(172) + "/" + "c".repeat(172)), null);
  f.files.set("Occupied", {path: "Occupied"});
  assert.equal((await owner.saveAs(loaded.document, "Occupied/Child", "Copy")).kind, "failed");
  assert(!f.folders.has("Occupied/Child"));
  assert.deepEqual(f.writes, []);
  const copy = await owner.saveAs(loaded.document, "Existing/Missing", "Copy");
  assert.equal(copy.kind, "saved");
  assert.equal(copy.file.path, "Existing/Missing/Copy.canvas");
  assert(f.folders.has("Existing/Missing"));
  assert.deepEqual(f.writes, [["create", "Existing/Missing/Copy.canvas"]]);
});

test("Draft operations await transaction durability and retain the captured named-file base", async t => {
  const previousWindow = globalThis.window;
  t.after(() => { globalThis.window = previousWindow; });
  const records = new Map();
  let finish;
  let entered;
  const writing = new Promise(resolve => { entered = resolve; });
  const connection = {
    transaction(_name, mode) {
      const transaction = {};
      transaction.objectStore = () => ({
        put(value, key) {
          finish = () => {
            records.set(key, value);
            transaction.oncomplete();
          };
          entered();
          return {result: key};
        },
        get(key) {
          assert.equal(mode, "readonly");
          queueMicrotask(() => transaction.oncomplete());
          return {result: records.get(key)};
        },
        delete(key) {
          records.delete(key);
          queueMicrotask(() => transaction.oncomplete());
          return {};
        },
      });
      return transaction;
    },
    close() {},
  };
  globalThis.window = {crypto, indexedDB: {open: name => {
    assert.match(name, /^k-plex-elastic-drafts-[a-f0-9]{64}$/u);
    const request = {result: connection};
    queueMicrotask(() => request.onsuccess());
    return request;
  }}};
  const store = new ElasticCanvasDraftStore({vault: {adapter: new FileSystemAdapter()}});
  const recovery = {bytes: "draft", filePath: "Original.canvas", baseBytes: "older base"};
  let saved = false;
  const write = store.write("draft-1", recovery).then(() => { saved = true; });
  await writing;
  assert.equal(saved, false);
  const queuedRead = store.read("draft-1");
  finish();
  await write;
  assert.deepEqual(await queuedRead, recovery);
  await store.remove("draft-1");
  assert.equal(await store.read("draft-1"), undefined);
  await assert.rejects(() => store.write("draft-2", {bytes: "draft", filePath: "Original.canvas"}), /Invalid/u);
});
