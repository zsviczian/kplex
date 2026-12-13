import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import test from "node:test";
import {runInNewContext} from "node:vm";
import {browserBundle} from "./support/browserTypeScript.mjs";

const window = {};
runInNewContext(await browserBundle(["src/application/publish/sitePackage.ts", "src/core/plex/publication.ts",
  "src/application/publish/runtimePack.ts", "src/application/publish/exportPreferences.ts", "src/core/plex/githubPreview.ts"]),
  {window, TextEncoder, TextDecoder, Uint8Array, Uint32Array, DataView});
const {assemblePublicationSite, selectPublicationPins, readPublicationManifest, publicationNotePath, officialCdnRuntime, readPublicationExportPreferences, publicationCanvasForExport,
  githubPage, readGitHubPreview} = window.sourceModules;
const a = "cc8d4052-1363-4ac8-834a-50bc688da1d8", b = "32bfa9f4-7162-4bbf-94e2-bfc810aed96b";
const publication = {id: "39dd0b40-6990-41e1-b2e4-a4911cfe3d00", title: "Public notes", entry: a,
  nodes: [{id: a, title: "Overview", kind: "document"}, {id: b, title: "Example", kind: "drawing"}],
  relations: [{source: a, target: b, role: "previous", relationType: 1, direction: 2, definition: "Earlier"},
    {source: b, target: a, role: "next", relationType: 1, direction: 1, style: {stroke: "#f1acc4", width: 2}}]};
const enc = new TextEncoder(), dec = new TextDecoder();
const pack = {schema: 1, version: "0.4.6", files: [{path: "runtime/demo.js", text: "123456789"}]};
const notes = [{path: publicationNotePath(a), bytes: enc.encode("<p>Visible</p>")}, {path: publicationNotePath(b), bytes: enc.encode("<p>Sample</p>")}];
const digest = async bytes => createHash("sha256").update(bytes).digest("hex");
const signal = new AbortController().signal;
const options = {digest, current: () => true, signal};
const json = value => JSON.parse(JSON.stringify(value));

test("static export binds exact role-specific edges and every output by SHA-256", async () => {
  const withPins = {...publication, pins: [b, a]};
  const site = await assemblePublicationSite(withPins, notes, pack, {...options, search: [{id: a, text: "Visible"}]});
  assert.deepEqual(json(site.manifest.relations), publication.relations);
  assert.equal(site.manifest.fullText, true);
  assert.deepEqual(json(site.manifest.pins), [b, a]);
  const files = new Map(site.files.map(file => [file.path, file.bytes]));
  assert.deepEqual(json(site.manifest), JSON.parse(dec.decode(files.get("publication.json"))));
  for (const file of site.manifest.resources) {
    assert.equal(file.bytes, files.get(file.path).byteLength);
    assert.equal(file.sha256, await digest(files.get(file.path)));
  }
  assert.equal(files.size, site.manifest.resources.length + 1);
  const repeat = await assemblePublicationSite(withPins, notes, pack, {...options, search: [{id: a, text: "Visible"}]});
  assert.deepEqual(repeat.files.map(({path, bytes}) => [path, dec.decode(bytes)]), site.files.map(({path, bytes}) => [path, dec.decode(bytes)]));
});

test("CDN site export follows only the latest reader entry and leaves data on the publication origin", async () => {
  const runtime = officialCdnRuntime("0.4.6");
  assert.equal(runtime.pins, true);
  assert.equal(runtime.colorModes, true);
  const site = await assemblePublicationSite({...publication, pins: [b], colorMode: "both"}, notes, runtime, options);
  assert.equal(site.manifest.runtimeVersion, "0.4.6");
  const betaSite = await assemblePublicationSite(publication, notes, officialCdnRuntime("0.5.0-beta-1"), options);
  assert.equal(betaSite.manifest.runtimeVersion, "0.5.0");
  assert(site.files.every(({path}) => !path.startsWith("runtime/")));
  const html = dec.decode(site.files.find(file => file.path === "index.html").bytes);
  const reader = "https://cdn.jsdelivr.net/npm/@zsviczian/kplex-web@latest/cdn.js";
  assert(html.includes(`script-src 'self' ${reader};`) && html.includes("connect-src 'self';"));
  assert(html.includes(`src="${reader}" crossorigin="anonymous"`));
  assert.doesNotMatch(html, /integrity=|rel="stylesheet"/);
  assert(html.includes('<meta name="referrer" content="no-referrer">'));
  assert.equal(site.manifest.colorMode, "both");
  assert.deepEqual(json(site.manifest.pins), [b]);
});

test("selected Exploration Canvases preserve public geometry and require a compatible reader pack", async () => {
  const id = "4fff2e32-0587-4141-9018-04a6748ad632";
  const canvas = {id, title: "Research", entry: "card-a",
    cards: [{id: "card-a", node: a, x: -350.25, y: 120, width: 140}, {id: "card-b", node: b, x: 65, y: -125, height: 75}],
    edges: [{id: "edge-a", from: "card-a", to: "card-b", label: "Public annotation", toEnd: "arrow"}]};
  const data = {...publication, canvases: [canvas], canvasDefaults: {view: "elastic", canvas: id}};
  const {manifest} = await assemblePublicationSite(data, notes, {...pack, elasticCanvases: true}, options);
  assert.deepEqual(json(manifest.canvases), [canvas]);
  assert.deepEqual(json(manifest.canvasDefaults), data.canvasDefaults);
  assert.deepEqual(json(readPublicationManifest({...manifest, canvases: [{...canvas, path: "Private/Space.canvas",
    cards: [{...canvas.cards[0], kplex: {parent: "private"}}, canvas.cards[1]]}]}).canvases), [canvas]);
  await assert.rejects(assemblePublicationSite(data, notes, pack, options), /requires an Exploration Canvas reader pack/);
  await assert.rejects(assemblePublicationSite(data, notes, officialCdnRuntime("0.4.6"), options), /requires an Exploration Canvas reader pack/);
  assert.throws(() => readPublicationManifest({...manifest, canvasDefaults: {view: "elastic", canvas: a}}), /default canvas/);
  for (const invalid of [{...canvas, entry: "missing"}, {...canvas, cards: [{...canvas.cards[0], node: id}]},
    {...canvas, cards: [{...canvas.cards[0], x: Infinity}]}, {...canvas, edges: [{...canvas.edges[0], to: "missing"}]}]) {
    assert.throws(() => readPublicationManifest({...manifest, canvases: [invalid]}), /publication canvas/);
  }
});

test("canvas pins retain their positions among reviewed publication pins and require a compatible pack", async () => {
  const id = "4fff2e32-0587-4141-9018-04a6748ad632";
  const pins = selectPublicationPins(["First.md", "Private.canvas", "Public.canvas", "Second.md", "Public.canvas", "First.md"],
    new Map([["First.md", a], ["Second.md", b]]), new Map(), new Map([["Public.canvas", id]]));
  assert.deepEqual(json(pins), {pins: [a, b], canvasPins: [{id, position: 1}]});
  const canvas = {id, title: "Public layout", entry: "a", cards: [{id: "a", node: a, x: 0, y: 0}], edges: []};
  const content = {...publication, ...pins, canvases: [canvas]};
  await assert.rejects(assemblePublicationSite(content, notes, {...pack, elasticCanvases: true}, options), /supports canvas pins/);
  const {manifest} = await assemblePublicationSite(content, notes, {...pack, elasticCanvases: true, canvasPins: true}, options);
  assert.deepEqual(json(manifest.canvasPins), json(pins.canvasPins));
  for (const canvasPins of [[{id: a, position: 1}], [{id, position: 3}], [{id, position: 1.5}], [{id, position: 0}, {id, position: 1}]]) {
    assert.throws(() => readPublicationManifest({...manifest, canvasPins}), /publication canvas pin/);
  }
});

test("the manifest preserves inert icon geometry and bounds its node and note references", async () => {
  const icon = {viewBox: "0 0 24 24", attrs: {stroke: "currentColor", onClick: "alert(1)", fill: "url(https://example.invalid/icon)"},
    shapes: [{tag: "foreignObject", attrs: {}}, {tag: "path", attrs: {d: "M12 3 L4 14", href: "/private.svg"}}]};
  const nodes = [{...publication.nodes[0], style: {icon: 0}, roleStyles: {inferred: {icon: null}}}, {...publication.nodes[1], trailIcon: 0}];
  const {manifest} = await assemblePublicationSite({...publication, nodes, icons: [icon]}, notes, pack, options);
  assert.deepEqual(json(manifest.icons), [{viewBox: icon.viewBox, attrs: {stroke: "currentColor"},
    shapes: [{tag: "path", attrs: {d: "M12 3 L4 14"}, shapes: []}]}]);
  assert.equal(manifest.nodes[0].style.icon, 0);
  assert.equal(manifest.nodes[0].roleStyles.inferred.icon, null);
  assert.equal(manifest.nodes[1].trailIcon, 0);
  assert.equal(readPublicationManifest({...manifest, noteIcon: 0}).noteIcon, undefined);
  assert.throws(() => readPublicationManifest({...manifest, icons: []}), /icon/);
  assert.throws(() => readPublicationManifest({...manifest, nodes: [{...manifest.nodes[0], trailIcon: 1}, nodes[1]]}), /icon/);
});

test("web nodes carry reviewed destinations and enable frames only for publications with web links", async () => {
  const url = "https://example.test/guide?q=part#heading";
  const id = "66ee0903-4341-8c31-873a-1e4a37e39637";
  const node = {id, title: "External guide", kind: "url", url};
  const ordinary = await assemblePublicationSite(publication, notes, pack, options);
  assert.doesNotMatch(dec.decode(ordinary.files.find(file => file.path === "index.html").bytes), /frame-src/);
  const site = await assemblePublicationSite({...publication, nodes: [...publication.nodes, node]}, notes, pack, options);
  assert.deepEqual(json(site.manifest.nodes.at(-1)), node);
  assert.match(dec.decode(site.files.find(file => file.path === "index.html").bytes), /frame-src https: http:/);
  assert(!site.manifest.resources.some(resource => resource.path === publicationNotePath(id)));
  for (const bad of ["javascript:alert(1)", "file:///private", "//example.test/path", "https://login@example.test", "https://example.test\\path"]) {
    assert.throws(() => readPublicationManifest({...site.manifest, nodes: [...publication.nodes, {...node, url: bad}]}), /web link/);
  }
});

test("GitHub pages use only recognized public API routes and render external fields as data", async () => {
  const repo = "https://github.com/zsviczian/kplex";
  const path = "https://api.github.com/repos/zsviczian/kplex";
  for (const [location, endpoint] of [
    ["", path], ["/pull/120/files", path + "/pulls/120"], ["/issues/52", path + "/issues/52"],
    ["/compare/0.1.2...0.1.3", path + "/compare/0.1.2...0.1.3?per_page=20"],
    ["/releases/tag/test%2F1", path + "/releases/tags/test%2F1"],
  ]) assert.equal(githubPage(repo + location).preview.api, endpoint);
  assert.equal(githubPage(repo + "/settings").preview, undefined);
  assert.equal(githubPage(repo + "/compare/alpha....beta").preview, undefined);
  assert.equal(githubPage("https://github.com.evil.example/repo"), null);
  const url = repo + "/compare/0.1.2...0.1.3";
  const target = githubPage(url), hash = "2".repeat(40);
  const result = readGitHubPreview(target.repository, target.preview, {commits: [
    {sha: hash, html_url: "javascript:alert(1)", commit: {message: "Visible summary\nLong details"}},
    {sha: "../private", commit: {message: "Ignored"}},
  ], total_commits: 1});
  assert.deepEqual(json(result.commits), [{sha:"2222222", title:"Visible summary", href:repo + "/commit/" + hash}]);
  const id = "66ee0903-4341-8c31-873a-1e4a37e39637";
  const site = await assemblePublicationSite({...publication, nodes: [...publication.nodes, {id, title:"Changelog", kind:"url", url}]}, notes, pack, options);
  const html = dec.decode(site.files.find(file => file.path === "index.html").bytes);
  assert.match(html, /connect-src 'self' https:\/\/api\.github\.com;/);
  assert.doesNotMatch(html, /frame-src/);
});

test("export preferences recover legacy defaults while keeping independently saved choices", () => {
  assert.deepEqual(json(readPublicationExportPreferences(undefined)), {
    openBrowser: true, revealFolder: false, includePins: false, siteMode: "both", drawingMode: "current", siteRuntime: "cdn", folderPlacement: "subfolder",
  });
  assert.deepEqual(json(readPublicationExportPreferences({openBrowser: false, revealFolder: true, includePins: true,
    siteMode: "dark", drawingMode: "unknown", siteRuntime: "bundle", folderPlacement: "root"})), {
    openBrowser: false, revealFolder: true, includePins: true, siteMode: "dark", drawingMode: "current", siteRuntime: "bundle", folderPlacement: "root",
  });
});

test("reader defaults persist only finite settings and respect available palettes", async () => {
  const defaults = {view: "mindmap", dock: "bottom", theme: "dark", sidecar: false, siblings: false, crosslinks: true, ontology: false};
  const preferences = readPublicationExportPreferences({canvasDefaults: {...defaults, private: "Secret/Notes", ignored: true}});
  assert.deepEqual(json(preferences.canvasDefaults), defaults);
  assert.equal(readPublicationExportPreferences({canvasDefaults: {sidecar: "false", view: "unknown"}}).canvasDefaults, undefined);
  const {theme, ...layout} = defaults;
  assert.deepEqual(json(publicationCanvasForExport({...preferences, siteMode:"light"}, true)), layout);
  assert.deepEqual(json(publicationCanvasForExport(preferences, false)), layout);
  assert.deepEqual(json(publicationCanvasForExport(preferences, true)), defaults);
  const site = await assemblePublicationSite({...publication, colorMode: "both", canvasDefaults: preferences.canvasDefaults}, notes, pack, options);
  assert.deepEqual(json(site.manifest.canvasDefaults), defaults);
  const serialized = JSON.parse(dec.decode(site.files.find(file => file.path === "publication.json").bytes));
  assert.deepEqual(serialized.canvasDefaults, defaults);
  assert.deepEqual(json(readPublicationManifest({...serialized, canvasDefaults: {ontology: false, theme: "arbitrary", junk: "file"}}).canvasDefaults),
    {ontology: false});
});

test("the shared manifest rejects private and malformed identities, paths, bounds and relationships", async () => {
  const {manifest} = await assemblePublicationSite(publication, notes, pack, options);
  for (const bad of [
    {...manifest, version: 30},
    {...manifest, entry: "Private/Secret.md"},
    {...manifest, pins: [a, a]},
    {...manifest, pins: [publication.id]},
    {...manifest, relations: [...manifest.relations, manifest.relations[0]]},
    {...manifest, relations: [{...manifest.relations[0], role: "sibling"}]},
    {...manifest, relations: [{...manifest.relations[0], target: manifest.id}]},
    {...manifest, nodes: [{...manifest.nodes[0], style: {fill: "url(secret.svg)"}}, ...manifest.nodes.slice(1)]},
    {...manifest, resources: [...manifest.resources, {path: "../Private.md", bytes: 2, sha256: "a".repeat(64)}]},
    {...manifest, resources: manifest.resources.filter(file => file.path !== publicationNotePath(b))},
  ]) assert.throws(() => readPublicationManifest(bad));
  await assert.rejects(assemblePublicationSite(publication, [...notes, notes[0]], pack, options), /duplicate/);
  await assert.rejects(assemblePublicationSite(publication, notes, pack, {...options, search: [{id: publication.id, text: "Private sentinel"}]}), /search/);
  await assert.rejects(assemblePublicationSite(publication, notes, pack, {...options, current: () => false}), /changed/);
});
