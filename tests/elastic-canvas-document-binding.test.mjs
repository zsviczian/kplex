/** Executable Canvas binding invariants with an exact-identity Vault mock and the production codec. */
import assert from "node:assert/strict";
import test from "node:test";
import {loadPortableModules} from "./support/portableTypeScript.mjs";

const {exports: elastic} = loadPortableModules([
  "src/core/plex/views/elastic/canvasCodec.ts",
  "src/core/plex/views/elastic/definition.ts",
  "src/core/plex/views/elastic/document.ts",
  "src/ui/plexViews/elastic/documentBinding.ts",
  "src/lang/index.ts",
]);
const translate = elastic.createTranslator("en");
const UUID = "4e4eb588-4b6a-4a2d-b0da-c83a011cd492";
const COPY_UUID = "89e73a95-4961-4589-b7ce-ba68fc524de0";
const A = "A.md", B = "B.md", TAG = "#old", MISSING = "Not in this vault.md";

/** Use exact standard file records and an inert source cache. */
function host() {
  const files = new Map([[A, {path: A}], [B, {path: B}]]), tag = {path: TAG, isTag: true};
  const page = path => path === TAG ? tag : undefined;
  const app = {vault: {getFileByPath: path => files.get(path)}};
  const relation = (id, target, role) => {
    const linked = id === A && target === B && role === "child" || id === B && target === A && role === "parent";
    return {coverage: "cached", truncated: false, items: linked ? [{node: {id: target}, role, definition: "Builds", relationType: 1, direction: 1}] : []};
  };
  return {app, page, files, read: {
    coverage: "cached", isCurrent: () => true,
    node: id => files.has(id) ? {id} : null,
    relations: (source, role) => relation(source, source === A ? B : A, role),
    relation,
  }};
}

/** Native standard fields should remain abundant enough to detect unintended normalization. */
function fileCard(id, file, x, extra = {}) {
  return {id, type: "file", file, x, y: 120, width: 400, height: 320, ...extra};
}

/** Assemble an actual saved document with both ownership and unrelated data at every level. */
function encodedFixture() {
  const projectedId = elastic.elasticSemanticEdgeId("a", "b", "child", "Builds");
  return JSON.stringify({
    nodes: [
      fileCard("a", A, 10, {color: "#aabbcc", native: {shape: "custom"}}),
      fileCard("b", B, 900, {subpath: "#Details", kplex: {parent: "a", extra: true}}),
      {id: "note", type: "text", text: "Remember the native annotation", x: 550, y: 700, width: 220, height: 180, native: {note: true}},
    ],
    edges: [
      {id: projectedId, fromNode: "a", toNode: "b", fromSide: "bottom", toSide: "top", label: "Native edge label", color: "5",
        fromEnd: "arrow", toEnd: "arrow", kplex: {kind: "projected", from: "a", to: "b", role: "child", ontology: "Builds", tip: "retain"}},
      {id: "local", fromNode: "note", toNode: "b", label: "Native local edge", fromSide: "right", toSide: "left", fromEnd: "none", toEnd: "arrow",
        native: {receipt: "retain"}},
    ],
    thirdParty: {theme: "extension"},
    kplex: {view: "elastic", version: 1, id: UUID, scale: 2, seeds: ["a", "note"],
      projectedEdges: [{id: projectedId, from: "a", to: "b"}],
      frontiers: [{id: "a", active: true, roles: [{role: "child", children: ["b"], cursor: 1, complete: true}]}],
      suppressed: [{kind: "file", path: MISSING}, {kind: "tag", path: TAG, label: "Old tag"}], extras: {keep: true}},
  });
}

test("folding then copying keeps native hidden cards, both edge kinds and unrelated metadata", () => {
  const env = host();
  const base = elastic.decodeElasticCanvas(encodedFixture());
  const binding = elastic.readElasticDocument(env.app, env.page, base);
  const folded = elastic.setElasticFrontierOpen(binding.document, "a", false);
  const save = elastic.writeElasticDocument(folded, UUID, binding.records, binding.byNode, base, env.read);
  const savedBytes = elastic.encodeElasticCanvasWithPlacement(save, base).bytes;
  const saved = JSON.parse(savedBytes);
  assert.deepEqual(saved.nodes.map(node => node.id), ["a", "note"]);
  assert.deepEqual(saved.edges, []);
  assert.equal(saved.kplex.hiddenCards[0].subpath, "#Details");
  assert.equal(saved.kplex.hiddenCards[0].kplex.extra, true);
  assert.deepEqual(saved.kplex.hiddenEdges, base.document.edges.map(edge => base.edgeRecords.get(edge.id)));
  assert.deepEqual(saved.thirdParty, {theme: "extension"});

  const reopened = elastic.decodeElasticCanvas(savedBytes);
  const current = elastic.readElasticDocument(env.app, env.page, reopened);
  const unfolded = elastic.setElasticFrontierOpen(current.document, "a", true);
  const copy = elastic.writeElasticDocument(unfolded, COPY_UUID, current.records, current.byNode, reopened, env.read);
  const copied = JSON.parse(elastic.encodeElasticCanvasWithPlacement(copy, reopened).bytes);
  assert.equal(copied.kplex.id, COPY_UUID);
  assert.deepEqual(copied.edges, saved.kplex.hiddenEdges);
  assert.deepEqual(copied.kplex.suppressed, saved.kplex.suppressed);
  assert.deepEqual(copied.kplex.extras, {keep: true});
  assert.equal(copied.nodes.find(node => node.id === "a").color, "#aabbcc");
  assert.equal(copied.nodes.find(node => node.id === "b").subpath, "#Details");
  assert.equal(copied.nodes.find(node => node.id === "note").text, "Remember the native annotation");
});

test("clearing a resolved suppression retains independently unresolved native references", () => {
  const env = host();
  const base = elastic.decodeElasticCanvas(encodedFixture());
  const binding = elastic.readElasticDocument(env.app, env.page, base);
  assert.deepEqual([...binding.document.suppressed], [TAG]);
  const unsuppressed = {...binding.document, suppressed: new Set()};
  const next = elastic.writeElasticDocument(unsuppressed, UUID, binding.records, binding.byNode, base, env.read);
  assert.deepEqual(next.suppressed, [base.document.suppressed[0]]);
});

test("saved canonical projection uses one current native duplicate and never grants cold-file write authority", () => {
  const env = host();
  const raw = JSON.stringify({nodes: [fileCard("a", A, 0), fileCard("primary", B, 720), fileCard("duplicate", B, 1440)], edges: []});
  const base = elastic.decodeElasticCanvas(raw);
  const binding = elastic.readElasticDocument(env.app, env.page, base);
  const saved = elastic.writeElasticDocument(binding.document, UUID, binding.records, binding.byNode, base, env.read);
  assert.equal(saved.cards.length, 3);
  assert.equal(saved.edges.length, 1);
  assert.deepEqual([saved.edges[0].from, saved.edges[0].to], ["a", "primary"]);
  assert.equal(saved.edges[0].kind, "projected");
  const retired = {...env.read, isCurrent: () => false};
  assert.equal(elastic.writeElasticDocument(binding.document, UUID, binding.records, binding.byNode, base, retired).edges.length, 0);
  assert.equal(elastic.elasticReference(env.app, {file: {path: A}, path: A, name: "Stale A"}, translate), null);
  const pendingIndexFile = env.files.get(A);
  assert.equal(binding.byNode.get(A).file, pendingIndexFile);
});

test("New special cards use recognizable native text and preserve edits across canvas saves", () => {
  const env = host();
  const folder = {path: "02 Navigate and explore"};
  const arrivals = [
    {path: "folder:" + folder.path, name: folder.path, isFolder: true},
    {path: "tag:topic/tag-name", name: "tag-name", isTag: true},
    {path: "Draft idea.md", name: "Draft idea"},
  ];
  const pages = new Map(arrivals.map(page => [page.path, page]));
  const app = {vault: {...env.app.vault, getFolderByPath: path => path === folder.path ? folder : null}};
  const read = {...env.read, node: id => pages.has(id) ? {id} : null};
  const bindings = new Map(arrivals.map(page => [page.path, elastic.elasticReference(app, page, translate)]));
  assert.equal(elastic.elasticReference(app, arrivals[0], elastic.createTranslator("de")).reference.label,
    'Ordner: "02 Navigate and explore"');
  const longTag = "#" + "x".repeat(elastic.ELASTIC_CANVAS_LIMITS.reference - 10) + "🚀" + "tailend";
  const {reference: longTagReference} = elastic.elasticReference(app, {path: longTag, isTag: true}, translate);
  assert.equal(longTagReference.path, longTag);
  assert(longTagReference.label.length <= elastic.ELASTIC_CANVAS_LIMITS.reference);
  assert(longTagReference.label.isWellFormed());
  assert(longTagReference.label.endsWith('…"'));
  let graph = elastic.createElasticDocument();
  arrivals.forEach((page, index) => {
    graph = elastic.addElasticSeed(graph, {id: "special-" + index, nodeId: page.path}, {x: 400 * index, y: 0}, undefined, true);
  });
  const encoded = elastic.writeElasticDocument(graph, UUID, new Map(), bindings, undefined, read);
  const bytes = elastic.encodeElasticCanvas(encoded);
  const nodes = JSON.parse(bytes).nodes;
  assert.deepEqual(nodes.map(({type, text, kplex}) => [type, text, kplex.reference.kind, kplex.reference.path]), [
    ["text", 'Folder: "02 Navigate and explore"', "folder", folder.path],
    ["text", 'Tag: "#topic/tag-name"', "tag", "tag:topic/tag-name"],
    ["text", 'Placeholder: "Draft idea"', "placeholder", "Draft idea.md"],
  ]);
  const edited = JSON.parse(bytes);
  Object.assign(edited.nodes[0], {text: "# Native folder label\n\nSee [[A]]", vendor: {exact: true}});
  const nativeBytes = JSON.stringify(edited);
  const baseline = elastic.decodeElasticCanvas(nativeBytes);
  assert.equal(elastic.encodeElasticCanvas(baseline.document, baseline), nativeBytes);
  const reopened = elastic.readElasticDocument(app, path => pages.get(path), baseline);
  assert.deepEqual([...reopened.document.members.values()].map(member => member.nodeId), arrivals.map(page => page.path));
  const coldReopen = elastic.readElasticDocument(app, () => undefined, baseline);
  assert.deepEqual([...coldReopen.document.members.values()].map(member => member.nodeId), arrivals.map(page => page.path));
  assert.equal(coldReopen.byNode.get(arrivals[1].path).localPage.isTag, true);
  assert.equal(coldReopen.byNode.get(arrivals[2].path).localPage.name, arrivals[2].name);
  const moved = elastic.moveElasticMembers(reopened.document, new Map([["special-0", {x: -400, y: 90}]]));
  const saved = elastic.writeElasticDocument(moved, UUID, reopened.records, reopened.byNode, baseline, read);
  const changes = JSON.parse(elastic.encodeElasticCanvas(saved, baseline));
  assert.notEqual(changes.nodes[0].x, edited.nodes[0].x);
  assert.equal(changes.nodes[0].text, edited.nodes[0].text);
  assert.deepEqual(changes.nodes[0].vendor, {exact: true});
  assert.equal(changes.nodes[0].kplex.reference.path, folder.path);
  assert.deepEqual(changes.nodes.slice(1), edited.nodes.slice(1));
});


test("saved HTTP links bind canonical document-local identities before discovery without rewriting native URLs", () => {
  const env = host();
  const rawUrl = "HTTPS://Example.COM:443/Case?Q=A#Title";
  const canonicalUrl = "https://example.com/Case?Q=A#Title";
  /** Native link card payload keeps its exact stored URL. */
  const link = (id, url) => ({id, type: "link", url, x: 10, y: 120, width: 400, height: 320});
  const base = elastic.decodeElasticCanvas(JSON.stringify({
    nodes: [link("link", rawUrl), link("unsupported", "ftp://example.com/"), link("malformed", "https://")],
    edges: [],
  }));
  const lookups = [];
  const binding = elastic.readElasticDocument(env.app, id => {lookups.push(id); return undefined;}, base);
  assert.deepEqual(lookups, [canonicalUrl]);
  assert.equal(binding.document.members.get("link").nodeId, canonicalUrl);
  assert.equal(binding.document.members.get("unsupported").nodeId, null);
  assert.equal(binding.document.members.get("malformed").nodeId, null);
  assert.equal(binding.byNode.get(canonicalUrl).reference.url, rawUrl);
  assert.equal(binding.byNode.get(canonicalUrl).file, undefined);
  assert.equal(binding.byNode.get(canonicalUrl).localPage?.path, canonicalUrl);
  const local = elastic.elasticWebPage(rawUrl);
  assert.equal(local.path, canonicalUrl);
  assert.equal(local.url, canonicalUrl);
  assert.equal(local.file, null);
  assert.equal(local.neighbours.size, 0);
  assert.equal(elastic.elasticWebPage("javascript:alert(1)"), undefined);
  assert.equal(elastic.elasticWebPage("https://example.com/ two"), undefined);
  const saved = elastic.writeElasticDocument(binding.document, UUID, binding.records, binding.byNode, base, env.read);
  assert(saved.cards.every(card => card.visible));
  assert.deepEqual(JSON.parse(elastic.encodeElasticCanvasWithPlacement(saved, base).bytes).nodes.map(node => node.url),
    [rawUrl, "ftp://example.com/", "https://"]);
});


test("native text cards enter the scene with full content while groups remain passive", () => {
  const env = host();
  const text = "# Read this\n<br>literal preview\n" + "Long stored content ".repeat(120);
  const placeholderCount = 70;
  const nativeText = Array.from({length: placeholderCount}, (_, index) => ({id: "label-" + index, type: "text", text,
    x: 500 + index * 6, y: 80, width: 140, height: 110}));
  const source = JSON.stringify({nodes: [fileCard("a", A, 0), {id: "group", type: "group", label: "Research",
    x: -180, y: -180, width: 600, height: 800, background: "Keep exact.png"}, ...nativeText], edges: []});
  const base = elastic.decodeElasticCanvas(source);
  const binding = elastic.readElasticDocument(env.app, env.page, base);
  const projection = elastic.projectElastic({attention: A, read: env.read, maximum: 2048, document: {document: binding.document}});
  assert.equal(projection.occurrences.length, placeholderCount + 1);
  assert.equal(projection.occurrences.filter(row => row.nodeId !== undefined).length, 1, "Text cards have no vault node identity");
  assert.equal(projection.edges.length, 0);
  assert.equal(projection.decorations.length, 1);
  assert.deepEqual(projection.decorations[0], {id: "elastic-annotation:group", kind: "region", labelKey: "elastic.view", label: "Research",
    bounds: {x: -180, y: -180, width: 600, height: 800}});
  assert.deepEqual(projection.occurrences.find(row => row.id === "label-0").synthetic,
    {kind: "document-text", markdown: text, width: 140, height: 110});
  const serialized = elastic.writeElasticDocument(binding.document, UUID, binding.records, binding.byNode, base, env.read);
  const saved = JSON.parse(elastic.encodeElasticCanvasWithPlacement(serialized, base).bytes);
  assert.equal(saved.nodes.length, placeholderCount + 2);
  assert.equal(saved.nodes[1].background, "Keep exact.png");
  assert.equal(saved.nodes[2].text, text);
});

test("native round-trip keeps edited Markdown, card geometry and remaining local edges during promotion", () => {
  const env = host();
  let graph = elastic.createElasticDocument({id: "a", nodeId: A, position: {x: 0, y: 0}});
  graph = elastic.addElasticTextCard(graph, "one", {x: 400, y: 60}, undefined, true);
  graph = elastic.addElasticTextCard(graph, "two", {x: 750, y: 60}, undefined, true);
  graph = elastic.editElasticTextCard(graph, "one", "## Canvas source\n\nFull **Markdown**.");
  graph = elastic.addElasticLocalEdge(graph, {id: "to-file", from: "one", to: "a"});
  graph = elastic.addElasticLocalEdge(graph, {id: "between-cards", from: "one", to: "two"});
  const bindings = new Map([[A, {reference: {kind: "file", path: A}}]]);
  const encoded = elastic.encodeElasticCanvasWithPlacement(elastic.writeElasticDocument(graph, UUID, new Map(), bindings, undefined, env.read));
  const saved = elastic.decodeElasticCanvas(encoded.bytes);
  const reopened = elastic.readElasticDocument(env.app, env.page, saved);
  assert.deepEqual(reopened.document.members.get("one").textCard, {markdown: "## Canvas source\n\nFull **Markdown**.", width: 280, height: 280});
  assert.deepEqual(elastic.planElasticMovement(reopened.document, "two", 2, 1).map(row => row.id).sort(), ["a", "one", "two"]);
  const first = elastic.promoteElasticTextCard(reopened.document, "one", B, new Set(["to-file"]));
  reopened.byNode.set(B, {reference: {kind: "file", path: B}});
  const converted = JSON.parse(elastic.encodeElasticCanvasWithPlacement(
    elastic.writeElasticDocument(first, UUID, reopened.records, reopened.byNode, saved, env.read), saved).bytes);
  const convertedCard = converted.nodes.find(card => card.id === "one");
  assert.equal(convertedCard.file, B);
  assert.equal(convertedCard.type, "file");
  assert.equal("text" in convertedCard, false);
  assert.deepEqual(first.members.get("one").position, reopened.document.members.get("one").position);
  assert.equal(first.localEdges.has("between-cards"), true);
  assert.equal(first.localEdges.has("to-file"), false);
  const second = elastic.promoteElasticTextCard(first, "two", "C.md", new Set(["between-cards"]));
  assert.equal(second.localEdges.has("between-cards"), false);
});

test("Canvas text dimensions stay independent of the scale used to place card centers", () => {
  const env = host();
  for (const scale of [2, 8, 64]) {
    const nativeText = {id: "native-note", type: "text", text: "# Native", x: 512, y: -252,
      width: 321, height: 236, vendor: {exact: true}};
    const oldText = {id: "older-note", type: "text", text: "Keep my dimensions", x: 700, y: 800, width: 1120, height: 1040};
    const base = elastic.decodeElasticCanvas(JSON.stringify({nodes: [fileCard("a", A, 0), nativeText, oldText], edges: [],
      kplex: {view: "elastic", version: 1, id: UUID, scale}}));
    const {document, records, byNode} = elastic.readElasticDocument(env.app, env.page, base);
    const imported = document.members.get(nativeText.id);
    assert.deepEqual(imported.textCard, {markdown: "# Native", width: 321, height: 236});
    assert.deepEqual(imported.position, {x: 672.5 / scale, y: -134 / scale});
    let updated = elastic.addElasticTextCard(document, "elastic-note", {x: 42, y: 74}, undefined, true);
    updated = elastic.updateElasticTextCardLayout(updated, "elastic-note", {position: {x: 70, y: 52}, width: 292.75, height: 210.25});
    const encoded = elastic.encodeElasticCanvasWithPlacement(elastic.writeElasticDocument(updated, UUID, records, byNode, base, env.read), base);
    const raw = JSON.parse(encoded.bytes);
    const created = raw.nodes.find(card => card.id === "elastic-note");
    assert.deepEqual([created.width, created.height, created.x, created.y], [293, 210, Math.round(70 * scale - 293 / 2), 52 * scale - 105]);
    assert.deepEqual(raw.nodes.slice(1, 3), [nativeText, oldText], "Preserve exact native dimensions and any existing large card");
    const saved = elastic.decodeElasticCanvas(encoded.bytes);
    const reopened = elastic.readElasticDocument(env.app, env.page, saved);
    const again = elastic.writeElasticDocument(reopened.document, UUID, reopened.records, reopened.byNode, saved, env.read);
    assert.equal(elastic.encodeElasticCanvasWithPlacement(again, saved).bytes, encoded.bytes, "Reopen and save must not drift");
  }
});

test("shorter native text links preserve Elastic placement, native moves and unrelated geometry", () => {
  const env = host();
  const a = fileCard("a", A, 0), b = fileCard("b", B, -600);
  const note = {id: "comment", type: "text", text: "# Comment", x: 2150, y: 1200, width: 280, height: 280, vendor: {exact: true}};
  const edge = {id: "connector", fromNode: "a", fromSide: "bottom", toNode: note.id, toSide: "top"};
  const source = JSON.stringify({nodes: [a, b, note], edges: [edge], kplex: {view: "elastic", version: 1, id: UUID, scale: 4}});
  const base = elastic.decodeElasticCanvas(source);
  const binding = elastic.readElasticDocument(env.app, env.page, base);
  const write = (value, opened) => elastic.writeElasticDocument(value.document, UUID, value.records, value.byNode, opened, env.read);
  const saved = write(binding, base);
  const unchanged = JSON.parse(elastic.encodeElasticCanvasWithPlacement(saved, base).bytes);
  assert.deepEqual(unchanged.nodes, [a, b, note], "Ordinary saves retain existing native placement");
  const result = elastic.encodeElasticCanvasWithPlacement(saved, base, true);
  const adjusted = JSON.parse(result.bytes);
  const shifted = adjusted.nodes[2];
  assert(shifted.x < 900 && shifted.y < 500, "Only the text card should move closer to its connected file in native Canvas");
  assert.deepEqual(adjusted.nodes.slice(0, 2), [a, b]);
  assert.deepEqual(adjusted.edges, unchanged.edges);
  assert.deepEqual([shifted.width, shifted.height, shifted.text, shifted.vendor], [280, 280, note.text, note.vendor]);
  const decoded = elastic.decodeElasticCanvas(result.bytes);
  assert.deepEqual(decoded.document.cards[2].x, base.document.cards[2].x);
  assert.deepEqual(decoded.document.cards[2].y, base.document.cards[2].y);
  const reopened = elastic.readElasticDocument(env.app, env.page, decoded);
  assert.equal(elastic.encodeElasticCanvasWithPlacement(write(reopened, decoded), decoded, true).bytes, result.bytes);

  shifted.x += 120;
  shifted.height += 40;
  const nativeEdited = elastic.decodeElasticCanvas(JSON.stringify(adjusted));
  const updated = elastic.readElasticDocument(env.app, env.page, nativeEdited);
  const original = binding.document.members.get(note.id);
  const changed = updated.document.members.get(note.id);
  assert.deepEqual(changed.position, {x: original.position.x + 30, y: original.position.y + 5});
  assert.equal(changed.textCard.height, 320);
  assert.equal(elastic.encodeElasticCanvasWithPlacement(write(updated, nativeEdited), nativeEdited).bytes, nativeEdited.bytes);
});

test("new Elastic text links tighten without overlapping a different native card", () => {
  const env = host();
  const a = fileCard("a", A, 0), blocker = fileCard("b", B, 750);
  const base = elastic.decodeElasticCanvas(JSON.stringify({nodes: [a, blocker], edges: [],
    kplex: {view: "elastic", version: 1, id: UUID, scale: 4}}));
  const {document, records, byNode} = elastic.readElasticDocument(env.app, env.page, base);
  let graph = elastic.addElasticTextCard(document, "comment", {x: 650, y: 40}, undefined, true);
  graph = elastic.addElasticLocalEdge(graph, {id: "connector", from: "comment", to: "a"});
  const result = elastic.encodeElasticCanvasWithPlacement(elastic.writeElasticDocument(graph, UUID, records, byNode, base, env.read), base);
  const data = JSON.parse(result.bytes), text = data.nodes[2];
  assert(text.x >= blocker.x + blocker.width + 12 && text.x < 650 * 4 - 140);
  assert.deepEqual(data.nodes.slice(0, 2), [a, blocker]);
  assert.deepEqual(elastic.decodeElasticCanvas(result.bytes).document.cards[2].x, 650);
});

test("resized folded text retains expanded native dimensions and explicit gate sides across reopening", () => {
  const env = host();
  const source = JSON.stringify({nodes: [fileCard("a", A, 0), {
    id: "text", type: "text", x: 300, y: 120, width: 400, height: 280, text: "# Plan\n\n![[image.png]]",
    vendor: {color: "yellow"},
  }], edges: [], kplex: {view: "elastic", version: 1, id: UUID, scale: 2}});
  const base = elastic.decodeElasticCanvas(source);
  const binding = elastic.readElasticDocument(env.app, env.page, base);
  let graph = elastic.updateElasticTextCardLayout(binding.document, "text", {position: {x: 280, y: 150}, width: 260, height: 180});
  graph = elastic.updateElasticTextCardLayout(graph, "text", {folded: true});
  graph = elastic.addElasticLocalEdge(graph, {id: "local", from: "text", to: "a", fromSide: "bottom", toSide: "right"});
  const saved = elastic.encodeElasticCanvasWithPlacement(elastic.writeElasticDocument(graph, UUID, binding.records, binding.byNode, base, env.read), base);
  const raw = JSON.parse(saved.bytes), card = raw.nodes.find(node => node.id === "text");
  assert.deepEqual([card.width, card.height, card.kplex.folded, card.vendor], [260, 180, true, {color: "yellow"}]);
  assert.equal(card.text, "# Plan\n\n![[image.png]]");
  assert.deepEqual(raw.edges.map(({fromSide, toSide}) => [fromSide, toSide]), [["bottom", "right"]]);
  const restored = elastic.readElasticDocument(env.app, env.page, elastic.decodeElasticCanvas(saved.bytes)).document;
  const member = restored.members.get("text");
  assert.deepEqual(elastic.elasticTextCardSize(member.textCard), {width: 260, height: 40});
  assert.deepEqual(member.position, {x: 280, y: 150});
  const scene = elastic.projectElastic({attention: A, read: env.read, maximum: 10, document: {document: restored}});
  assert.deepEqual(scene.edges.map(({sourcePort, targetPort}) => [sourcePort, targetPort]), [["bottom", "right"]]);
  const expanded = elastic.updateElasticTextCardLayout(restored, "text", {folded: false});
  assert.equal(expanded.members.get("text").textCard.height, 180);
});
