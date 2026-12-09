/** Executable Canvas binding invariants with an exact-identity Vault mock and the production codec. */
import assert from "node:assert/strict";
import test from "node:test";
import {loadPortableModules} from "./support/portableTypeScript.mjs";

const {exports: elastic} = loadPortableModules([
  "src/core/plex/views/elastic/canvasCodec.ts",
  "src/core/plex/views/elastic/definition.ts",
  "src/core/plex/views/elastic/document.ts",
  "src/ui/plexViews/elastic/documentBinding.ts",
]);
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
  assert.equal(elastic.elasticReference(env.app, {file: {path: A}, path: A, name: "Stale A"}), null);
  const pendingIndexFile = env.files.get(A);
  assert.equal(binding.byNode.get(A).file, pendingIndexFile);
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


test("mixed Canvas annotations use bounded passive regions and retain untouched native source text", () => {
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
  assert.equal(projection.occurrences.length, 1, "Passive regions never enter the canonical node scene");
  assert.equal(projection.edges.length, 0);
  assert.equal(projection.decorations.length, 64);
  assert.equal(projection.truncated, true);
  assert.deepEqual(projection.decorations[0], {id: "elastic-annotation:group", kind: "region", labelKey: "elastic.view", label: "Research",
    bounds: {x: -180, y: -180, width: 600, height: 800}});
  const model = elastic.elasticViewDefinition.layout(projection, [{id: "a", width: 140, height: 110}]);
  assert.deepEqual(model.decorations[1].description, {literal: "<br>literal preview"});
  assert.equal(model.decorations[1].label, "# Read this");
  assert.deepEqual(model.decorations[1].bounds, {x: 500, y: 80, width: 140, height: 110});
  const serialized = elastic.writeElasticDocument(binding.document, UUID, binding.records, binding.byNode, base, env.read);
  const saved = JSON.parse(elastic.encodeElasticCanvasWithPlacement(serialized, base).bytes);
  assert.equal(saved.nodes.length, placeholderCount + 2);
  assert.equal(saved.nodes[1].background, "Keep exact.png");
  assert.equal(saved.nodes[2].text, text);
});
