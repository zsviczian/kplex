/** Exercise the actual pinned runtime from a complete publication at two hosted paths. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {mkdir, readFile, writeFile} from "node:fs/promises";
import {createServer} from "node:http";
import {dirname, join} from "node:path";
import {pathToFileURL} from "node:url";
import test from "node:test";
import {runInNewContext} from "node:vm";
import {createValidationRun} from "../scripts/validationArtifacts.mjs";
import {readBuildRelease} from "../scripts/releaseMetadata.mjs";
import {browserBundle, chromiumHarness} from "./support/browserTypeScript.mjs";

const home = "11111111-1111-4111-8111-111111111111";
const map = "22222222-2222-4222-8222-222222222222";
const other = "33333333-3333-4333-8333-333333333333";
const collision = "22222222-1111-4111-8111-111111111111";
const reference = "55555555-5555-8555-8555-555555555555";
const publicationId = "44444444-4444-4444-8444-444444444444";
const prefix = "/notes/testing/";
const notePath = id => `notes/${id}.html`;
const selectors = {canvas: "[data-kplex-demo]", sidecar: ".kplex-publication-note", content: ".kplex-publication-note-content"};
const brandTrigger = ".kplex-publication-brand";
const brandMenu = '[role="menu"][aria-label="K-Plex resources"]';
const media = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAScY42YAAAAASUVORK5CYII=", "base64");
const sha256 = bytes => createHash("sha256").update(bytes).digest("hex");
const asset = `assets/${sha256(media)}.png`;
const moduleWindow = {};
runInNewContext(await browserBundle(["src/core/plex/publication.ts", "src/core/plex/publicationSearch.ts", "src/application/publish/sitePackage.ts", "src/application/publish/offlinePackage.ts"]), {window: moduleWindow, TextEncoder});
const {isOfflineResourcePath, isPublicationPath, buildPublicationSearch, readPublicationSearch, assemblePublicationSite,
  offlinePublicationHtml, offlinePublicationFolder} = moduleWindow.sourceModules;

async function builtPack() {
  const {version} = await readBuildRelease(new URL("../", import.meta.url), process.env.KPLEX_RELEASE_TAG);
  return JSON.parse(await readFile(new URL(`../dist-web/kplex-web-runtime-${version}.json`, import.meta.url), "utf8"));
}

async function publicationSite(format = "hosted", colorMode, pins, webUrl, canvasDefaults, canvases, canvasPins) {
  const pack = await builtPack();
  const notes = new Map();
  // Introduce adversarial content after the authoring boundary to prove the reader sanitizes again.
  const multiBlock = format === "offline-folder" ? `<!--${"a".repeat(110_000)}-->` : "";
  notes.set(notePath(home), Buffer.from(`${multiBlock}<h2 id="h-introduction">Introduction</h2><p>Read the <a href="?node=${map}#h-projection">map</a>.</p>
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 60"><a href="?node=${map}#h-projection"><rect x="0" y="0" width="160" height="60" fill="#7543ab"/><text x="15" y="28" fill="white">Linked diagram</text></a></svg>
    <img src="./${asset}" alt="Verified media"/><a href="./${asset}">Download diagram pixels</a><img src="https://example.invalid/remote.png" alt="Outside"/>
    ${colorMode === "both" ? ["light", "dark"].map(mode => `<figure data-publication-drawing="true" data-publication-drawing-mode="${mode}"><svg xmlns="http://www.w3.org/2000/svg"><text>${mode} drawing</text></svg></figure>`).join("") : ""}
    <script>window.publicNoteScriptRan = true</script><a href="javascript:alert(1)" onclick="alert(1)">Unsafe target</a>`));
  notes.set(notePath(map), Buffer.from(`<h2 id="h-projection">Projection</h2><p>The diagram describes a shared topology.</p><a href="?node=${home}#h-introduction">Start over</a>`));
  notes.set(notePath(other), Buffer.from(`<h2 id="h-elsewhere">Elsewhere</h2><p>A separate public thought.</p>`));
  notes.set(asset, media);
  const theme = "@media (prefers-color-scheme: light) { .kplex-publication { --background-primary: #faf1f3; --text-normal: #282828; --interactive-normal: #333333; --interactive-hover: #3f3f3f; } }\n@media (prefers-color-scheme: dark) { .kplex-publication { --background-primary: #21131e; --text-normal: #fbf1c7; --interactive-normal: #333333; --interactive-hover: #3f3f3f; } }\n";
  const graph = {id: publicationId, title: "Published reference guide", entry: home, colorMode, pins, canvasDefaults, canvases, canvasPins,
    appearance: {maximum: 1, flip: true, typography: {wrapNodeLabels: true}},
    nodes: [{id: home, title: "Start", kind: "document", style: {fill: "#abd9eb", color: "#37243e", fontSize: 22, gateRadius: 8},
      roleStyles: {center: {fill: "#dec9ed", gateRadius: 12}}},
      {id: map, title: "Atlas", kind: "drawing", aliases: ["Cartography"], style: {fill: "#cee3d5", gateRadius: 9}},
      {id: other, title: "Atlas", kind: "document", style: {fill: "#eee9d2", color: "#241732"},
        roleStyles: {inferred: {fill: "#f3d7ad", color: "#724d28", gateRadius: 8}, sibling: {fill: "#d2d9f2", gateRadius: 10}}}],
    relations: [
      {source: home, target: map, role: "left", relationType: 1, direction: 1, definition: "Shown",
        style: {stroke: "#aa4488", width: 2.4, startHead: "triangle", endHead: "none"}},
      {source: home, target: other, role: "left", relationType: 2, direction: 3},
      {source: home, target: other, role: "right", relationType: 2, direction: 3, style: {stroke: "#5522ee", arrowEnd: false}},
      {source: map, target: home, role: "right", relationType: 1, direction: 2, definition: "Shown", style: {endHead: "bar"}},
    ],
  };
  if (format === "siblings") {
    graph.appearance.maximum = 100;
    graph.relations.push({source: home, target: map, role: "parent", relationType: 1, direction: 1},
      {source: map, target: home, role: "child", relationType: 1, direction: 2});
    for (let index = 0; index < 32; index++) {
      const id = `eeeeeeee-eeee-4eee-8eee-${String(index).padStart(12, "0")}`;
      graph.nodes.push({id, title: `Sibling ${String(index + 1).padStart(2, "0")}`, kind: "document"});
      graph.relations.push({source: map, target: id, role: "child", relationType: 1, direction: 1});
      notes.set(notePath(id), Buffer.from(`<p>Sibling document ${index + 1}.</p>`));
    }
  }
  if (format === "friends") {
    graph.appearance.maximum = 100;
    graph.appearance.flip = false;
    graph.appearance.geometry = {lateralArrangement: "left"};
    for (let index = 0; index < 25; index++) {
      const id = `dddddddd-dddd-4ddd-8ddd-${String(index).padStart(12, "0")}`;
      graph.nodes.push({id, title: index === 0 ? "Child" : `Lateral ${index}`, kind: "document"});
      graph.relations.push({source: home, target: id,
        role: index === 0 ? "child" : ["left", "previous", "right", "next"][index % 4], relationType: 1, direction: 1});
      notes.set(notePath(id), Buffer.from("<p>Related document.</p>"));
    }
  }
  if (format === "responsive") {
    graph.appearance.maximum = 100;
    for (let index = 0; index < 7; index++) {
      const id = `cccccccc-cccc-4ccc-8ccc-${String(index).padStart(12, "0")}`;
      graph.nodes.push({id, title: `Child ${index + 1}`, kind: "document"});
      graph.relations.push({source: home, target: id, role: "child", relationType: 1, direction: 1});
      notes.set(notePath(id), Buffer.from("<p>Child document.</p>"));
    }
  }
  if (format === "canvas-menu") {
    graph.icons = [{viewBox: "0 0 24 24", attrs: {stroke: "currentColor", fill: "none"}, shapes: [{tag: "path", attrs: {d: "M4 4 H20 V20 H4 Z"}}]}];
    graph.nodes[0].roleStyles.center.icon = 0;
    delete graph.relations[0].definition;
    delete graph.relations[3].definition;
    graph.relations[2].definition = "Public caption";
    graph.relations[2].style = {...graph.relations[2].style, labelSize: 13};
    graph.relations.push({source: map, target: other, role: "child", relationType: 1, direction: 1});
  }
  if (webUrl) {
    graph.icons = [{viewBox: "0 0 24 24", attrs: {stroke: "currentColor", fill: "none"}, shapes: [{tag: "circle", attrs: {cx: "12", cy: "12", r: "10"}}]}];
    graph.nodes.push({id: reference, title: "Design reference", kind: "url", url: webUrl,
      style: {fill: "#183f3b", color: "#f4ede3", stroke: "#49b5b1", icon: 0}});
    graph.nodes[0].trailIcon = 0;
    graph.appearance.maximum = 8;
    graph.relations.push({source: home, target: reference, role: "child", relationType: 1, direction: 1},
      {source: reference, target: home, role: "parent", relationType: 1, direction: 2});
  }
  if (format === "collision") {
    graph.nodes.push({id: collision, title: "Another Atlas", kind: "document"});
    notes.set(notePath(collision), Buffer.from("<p>A different thought with the same short ID.</p>"));
  }
  const exported = await assemblePublicationSite(graph, [...notes].map(([path, bytes]) => ({path, bytes})), pack, {
    digest: async bytes => sha256(bytes), current: () => true, signal: new AbortController().signal, theme,
    search: [{id: map, text: "The diagram describes a rareword in rendered note text."}],
  });
  if (format === "offline" || format === "offline-folder") {
    assert(!exported.files.some(({path}) => path === "runtime/offline.js"));
    const options = {
      digest: async bytes => sha256(bytes), base64: bytes => Buffer.from(bytes).toString("base64"),
      current: () => true, signal: new AbortController().signal, yieldWork: async () => {}, licensesLabel: "Runtime licenses",
    };
    if (format === "offline-folder") return offlinePublicationFolder(exported, pack, options);
    return Buffer.concat(await offlinePublicationHtml(exported, pack, options));
  }
  return serveSite(exported.files);
}

async function serveSite(artifacts) {
  const files = new Map(artifacts.map(({path, bytes}) => [path, Buffer.from(bytes)]));
  const requests = [], pause = new Map();
  const types = {html: "text/html", js: "text/javascript", css: "text/css", json: "application/json", png: "image/png"};
  const server = createServer((request, response) => {
    const url = new URL(request.url, "http://localhost");
    const path = url.pathname.replace(/^\/(?:notes\/testing\/)?/, "") || "index.html";
    requests.push(path);
    const reply = () => {
      if (response.destroyed) return;
      const bytes = files.get(path);
      if (!bytes) return void response.writeHead(404).end();
      response.writeHead(200, {"Content-Type": types[path.split(".").at(-1)] ?? "text/plain", "Cache-Control": "no-store"}).end(bytes);
    };
    if (pause.has(path)) setTimeout(reply, pause.get(path)); else reply();
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  return {url: `http://127.0.0.1:${server.address().port}`, requests, files, pause, close: () => new Promise(resolve => server.close(resolve))};
}

async function waitFor(host, expression, milliseconds = 7000) {
  const end = Date.now() + milliseconds;
  while (Date.now() < end) {
    try {if (await host.evaluate(expression)) return;}
    catch (error) {if (!/Execution context|Cannot find context/.test(String(error))) throw error;}
    await new Promise(resolve => setTimeout(resolve, 25));
  }
  throw new Error(`Reader did not settle: ${expression}`);
}

const find = css => `document.querySelector(${JSON.stringify(css)})`;
const center = (id, root = selectors.canvas) => `${find(`${root} [data-publication-center]`)}?.dataset.publicationNode === ${JSON.stringify(id)}`;
const bodyContains = text => `${find(selectors.content)}?.textContent.includes(${JSON.stringify(text)})`;

async function cardAppearance(host, id) {
  return host.evaluate(`(() => {
    const card = ${find(`[data-publication-node="${id}"]`)}, style = getComputedStyle(card);
    return {fill: style.backgroundColor, color: style.color, gate: Number(parseFloat(style.getPropertyValue('--kplex-gate-size')).toFixed(3))};
  })()`);
}

async function press(host, key, code, windowsVirtualKeyCode, modifiers = 0) {
  for (const type of ["keyDown", "keyUp"]) await host.command("Input.dispatchKeyEvent", {type, key, code, windowsVirtualKeyCode, modifiers,
    ...(type === "keyDown" && key === "Enter" ? {text: "\r"} : {})});
}

async function type(host, css, value) {
  await host.evaluate(`${find(css)}.focus(); ${find(css)}.select()`);
  await host.command("Input.insertText", {text: value});
  assert.equal(await host.evaluate(`${find(css)}.value`), value);
}

async function click(host, css) {
  await host.evaluate(`${find(css)}.click()`);
}

const themeTrigger = 'button[aria-label^="Color theme"]';
const themeMenu = '[role="menu"][aria-label="Color theme"]';
/** Find a submenu trigger by its visible label, ignoring the disclosure glyph. */
const canvasSubmenuTrigger = label => `[...document.querySelectorAll('.kplex-publication-canvas-menu [aria-haspopup="menu"]')]
  .find(button => button.textContent.startsWith(${JSON.stringify(label)}))`;
const canvasSubmenu = label => `.kplex-publication-canvas-menu [role="menu"][aria-label="${label}"]`;
async function chooseToolbarTheme(host, label) {
  await click(host, themeTrigger);
  await waitFor(host, `!!${find(themeMenu)}`);
  await host.evaluate(`[...${find(themeMenu)}.querySelectorAll('[role="menuitemradio"]')]
    .find(button => button.textContent.endsWith(${JSON.stringify(label)})).click()`);
}

async function chooseView(host, label) {
  await click(host, 'button[aria-label="Graph options"]');
  await host.evaluate(`[...document.querySelectorAll(".kplex-publication-canvas-menu button")]
    .find(button => button.textContent.endsWith(${JSON.stringify(label)})).click()`);
}

test("selected Exploration Canvases show inline video only in site exports", async () => {
  const first = "f00ff00f-aaaa-4aaa-8aaa-aaaaaaaaaaaa", second = "e00ee00e-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
  const canvases = [
    {id: first, title: "Research map", entry: "map-home", connectFromGates: true, cards: [
      {id: "map-home", node: home, x: -210, y: 65, width: 140, height: 48},
      {id: "map-atlas", node: map, x: 235, y: -85, width: 160, height: 48},
      {id: "map-comment", html: `<h2>Field notes</h2><p><strong>Published commentary</strong></p><p><a href="https://www.youtube.com/embed/5-UCY71UzSM?playsinline=1">Tiny Desk Concert</a></p><img src="./${asset}" alt="Approved Canvas image" /><script>window.unsafeCanvasText = true</script><img src="https://example.invalid/private.png" />`,
        x: 20, y: 250, width: 280, height: 160, fold: {height: 40, folded: true}},
    ], edges: [{id: "trail", from: "map-home", to: "map-atlas", label: "Public research route", toEnd: "arrow"},
      {id: "annotation", from: "map-comment", to: "map-home", toEnd: "arrow", fromSide: "bottom", toSide: "right"}]},
    {id: second, title: "Reading list", entry: "list-atlas", cards: [{id: "list-atlas", node: map, x: 350, y: -180}], edges: []},
  ];
  const run = createValidationRun("publish-elastic-canvases-browser");
  const canvasPins = [{id: first, position: 1}];
  const defaults = {view:"elastic", canvas:first};
  const site = await publicationSite("hosted", undefined, [home, map], undefined, defaults, canvases, canvasPins);
  const offlinePath = join(run.directory, "elastic.html");
  let host, servedOfflineFolder;
  try {
    await writeFile(offlinePath, await publicationSite("offline", undefined, [home, map], undefined, defaults, canvases, canvasPins));
    const folderFiles = await publicationSite("offline-folder", undefined, [home, map], undefined, defaults, canvases, canvasPins);
    const offlineFolder = join(run.directory, "offline-folder");
    for (const {path, bytes} of folderFiles) {
      const file = join(offlineFolder, path);
      await mkdir(dirname(file), {recursive: true});
      await writeFile(file, bytes);
    }
    servedOfflineFolder = await serveSite(folderFiles);
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Network.enable");
    await host.command("Network.setBlockedURLs", {urls:["*://www.youtube.com/*"]});
    const viewport = id => `[data-publication-elastic="${id}"]`;
    const card = id => `[data-publication-occurrence="${id}"]`;
    const selectCanvas = async title => {
      await click(host, 'button[aria-label="Graph options"]');
      await host.evaluate(`${canvasSubmenuTrigger("Exploration Canvas")}.click()`);
      await waitFor(host, `!!${find(canvasSubmenu("Exploration Canvas"))}`);
      await host.evaluate(`[...${find(canvasSubmenu("Exploration Canvas"))}.querySelectorAll('[role="menuitemradio"]')]
        .find(button => button.textContent.trim() === ${JSON.stringify(title)}).click()`);
    };
    for (const [address, inlineVideo] of [
      [`${site.url}${prefix}index.html`, true],
      [pathToFileURL(offlinePath).href, false],
      [pathToFileURL(join(offlineFolder, "index.html")).href, false],
      [`${servedOfflineFolder.url}${prefix}index.html`, false],
    ]) {
      await host.command("Page.navigate", {url: address});
      await waitFor(host, `!!${find(viewport(first))} && ${center(home)}`);
      assert.equal(await host.evaluate(`getComputedStyle(${find(card("map-home"))}).cursor`), "pointer");
      assert.deepEqual(await host.evaluate(`[...document.querySelectorAll('.kplex-publication-pins a')].map(a=>a.textContent.trim())`),
        ["Start", "Research map", "Atlas"]);
      const pin = `[data-publication-canvas-pin="${first}"]`;
      assert.match(await host.evaluate(`${find(pin)}.href`), new RegExp(`(?:[?&#])canvas=${first}`));
      await click(host, pin);
      await waitFor(host, `!!${find(viewport(first))} && ${center(home)}`);
      const positions = await host.evaluate(`(() => {
        const measure = el => [parseFloat(el.style.left) + parseFloat(el.style.width) / 2,
          parseFloat(el.style.top) + parseFloat(el.style.height) / 2];
        const a = measure(${find(card("map-home"))}), b = measure(${find(card("map-atlas"))});
        return [b[0] - a[0], b[1] - a[1]];
      })()`);
      assert.deepEqual(positions, [445, -150]);
      assert.equal(await host.evaluate(`${find(`${viewport(first)} .kplex-edge-label`)}?.textContent`), "Public research route");
      assert.equal(await host.evaluate(`${find(viewport(first))}.querySelectorAll('[data-publication-node]').length`), 2);
      const commentary = card("map-comment");
      assert.equal(await host.evaluate(`${find(commentary)}?.style.width`), "280px");
      assert.equal(await host.evaluate(`${find(commentary)}?.style.height`), "40px");
      assert.equal(await host.evaluate(`${find(`${commentary} .kplex-elastic-text-heading`)}?.textContent`), "Field notes…");
      assert.deepEqual(await host.evaluate(`(() => {
        const path = ${find(`[data-publication-elastic-edge="annotation"] path`)};
        const point = path.getPointAtLength(0);
        return [point.x, point.y];
      })()`), [20, 273], "The text connector leaves the saved bottom gate with its three-unit clearance");
      await click(host, `${commentary} button[aria-label="Unfold canvas-only note"]`);
      await waitFor(host, `${find(`${commentary} strong`)}?.textContent === "Published commentary"`);
      assert.equal(await host.evaluate(`${find(commentary)}?.style.height`), "160px");
      assert.equal(await host.evaluate(`!!window.unsafeCanvasText || !!${find(`${commentary} img[src*="example.invalid"]`)}`), false);
      const approved = `${commentary} img[alt="Approved Canvas image"]`;
      await waitFor(host, `${find(approved)}?.src.startsWith("blob:") && ${find(approved)}.naturalWidth === 1`);
      const video = `${commentary} a[href*="youtube.com/watch"]`;
      assert.match(await host.evaluate(`${find(video)}?.href`), /watch\?v=5-UCY71UzSM$/);
      if (inlineVideo) {
        assert.match(await host.evaluate(`document.querySelector('meta[http-equiv="Content-Security-Policy"]').content`), /frame-src https:\/\/www\.youtube\.com/);
        await waitFor(host, `${find(`${commentary} iframe`)}?.title === "Tiny Desk Concert"`);
        assert.match(await host.evaluate(`${find(`${commentary} iframe`)}.src`), /youtube\.com\/embed\/5-UCY71UzSM/);
      } else {
        assert.equal(await host.evaluate(`!!${find(`${commentary} iframe`)}`), false);
        assert.equal(await host.evaluate(`${find(video)}?.dataset.publicationCanvasVideo`), "link");
      }
      await click(host, `${commentary} button[aria-label="Fold canvas-only note"]`);
      await waitFor(host, `${find(commentary)}?.style.height === "40px"`);
      await click(host, `${commentary} button[aria-label="Card actions"]`);
      await waitFor(host, `!!${find(".kplex-publication-canvas-menu")}`);
      await host.evaluate(`[...document.querySelectorAll(".kplex-publication-canvas-menu button")].find(button => button.textContent.trim() === "Hide card").click()`);
      await waitFor(host, `!${find(commentary)}`);
      await click(host, card("map-atlas"));
      await waitFor(host, `!!${find(viewport(first))} && ${center(map)} && ${bodyContains("shared topology")}`);
      const directAddress = await host.evaluate("location.href");
      assert.match(directAddress, new RegExp(`(?:[?&#])canvas=${first}`));
      await host.command("Page.reload");
      await waitFor(host, `!!${find(viewport(first))} && ${center(map)}`);
      await selectCanvas("Reading list");
      await waitFor(host, `!!${find(viewport(second))} && ${center(map)}`);
      assert.equal(await host.evaluate(`!!${find(card("map-home"))}`), false);
    }
  } finally {
    await host?.cleanup();
    await servedOfflineFolder?.close();
    await site.close();
    run.complete();
  }
});

test("any published thought can start and expand a temporary exploration without an exported canvas", async () => {
  const site = await publicationSite("hosted");
  let host;
  const card = id => `[data-publication-node="${id}"]`;
  const explore = 'button[role="menuitem"]';
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Page.navigate", {url:`${site.url}${prefix}index.html`});
    await waitFor(host, center(home));
    const start = async id => {
      await host.evaluate(`${find(card(id))}.dispatchEvent(new MouseEvent("contextmenu", {bubbles:true, cancelable:true,button:2}))`);
      const action = `[...document.querySelectorAll(${JSON.stringify(explore)})].find(button => button.textContent.trim() === "Start exploration here")`;
      await waitFor(host, `!!${action}`);
      await host.evaluate(`${action}.click()`);
      await waitFor(host, `!!${find('[data-publication-elastic="reader-exploration"]')} && ${center(id)}`);
    };
    await start(map);
    assert.equal(await host.evaluate("document.querySelectorAll('[data-publication-elastic] [data-publication-node]').length"), 1);
    await click(host, '[data-publication-expand-card]');
    await waitFor(host, `!!${find(card(home))}`);
    await click(host, card(home));
    await waitFor(host, center(home));
    assert.equal(await host.evaluate("new URL(location.href).searchParams.has('canvas')"), false);
    await host.command("Page.reload");
    await waitFor(host, `${center(map)} && !${find('[data-publication-elastic]')}`);
    await click(host, 'button[aria-label="Graph options"]');
    await host.evaluate(`[...document.querySelectorAll('[role="menuitemradio"]')].find(button => button.textContent.trim() === "Mind Map").click()`);
    await waitFor(host, `!!${find('[aria-label="Mind Map"]')} && ${center(map)}`);
    await start(map);
  } finally {
    await host?.cleanup();
    await site.close();
  }
});

test("each publication format loads the K-Plex favicon and applies canvas defaults before URL overrides", async () => {
  const defaults = {sidecar:false, dock:"bottom", theme:"dark", view:"mindmap", siblings:false, crosslinks:true, ontology:false};
  const site = await publicationSite("hosted", "both", undefined, undefined, defaults);
  const run = createValidationRun("publication-reader-defaults");
  let host;
  try {
    const single = join(run.directory, "offline.html"), folder = join(run.directory, "split");
    await writeFile(single, await publicationSite("offline", "both", undefined, undefined, defaults));
    for (const {path, bytes} of await publicationSite("offline-folder", "both", undefined, undefined, defaults)) {
      const target = join(folder, path);
      await mkdir(dirname(target), {recursive:true});
      await writeFile(target, bytes);
    }
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setDeviceMetricsOverride", {width:1600,height:850,deviceScaleFactor:1,mobile:false});
    await host.command("Emulation.setEmulatedMedia", {features:[{name:"prefers-color-scheme",value:"light"}]});
    for (const [url, local] of [[site.url + prefix + "index.html", false], [pathToFileURL(single).href, true], [pathToFileURL(join(folder,"index.html")).href,true]]) {
      await host.command("Page.navigate", {url});
      const centerElement = find("[data-publication-center]"), root = find(".kplex-publication-production");
      await waitFor(host, `${center(home)} && ${centerElement}.dataset.publicationOccurrence === "root" && ${root}.style.colorScheme === "dark"`);
      assert.equal(await host.evaluate(`(async () => {
        const href = document.querySelector('head link[rel="icon"]')?.href;
        if (!href?.startsWith("data:image/svg+xml,")) return false;
        const image = new Image();
        image.src = href;
        await image.decode();
        const svg = new DOMParser().parseFromString(decodeURIComponent(href.slice(href.indexOf(",") + 1)), "image/svg+xml");
        const paths = root => [...root.querySelectorAll("path")].map(node => node.getAttribute("d"));
        return image.naturalWidth > 0
          && JSON.stringify(paths(svg)) === JSON.stringify(paths(document.querySelector(".kplex-publication-brand svg")));
      })()`), true, "The favicon must load under the publication's CSP with the toolbar mark");
      assert.equal(await host.evaluate("location.search + location.hash"), "");
      assert.equal(await host.evaluate(`!!${find(selectors.sidecar)}`), false);
      await click(host, 'button[aria-label="Graph options"]');
      const checked = label => host.evaluate(`[...document.querySelectorAll(".kplex-publication-canvas-menu button")].find(button =>
        button.textContent.endsWith(${JSON.stringify(label)}))?.getAttribute("aria-checked")`);
      assert.equal(await checked("Show crosslinks"), "true");
      assert.equal(await checked("Show link ontology"), "false");
      await press(host, "Escape", "Escape", 27);
      await click(host, 'button[aria-expanded="false"][aria-keyshortcuts="Alt+Shift+S"]');
      await waitFor(host, `!!${find('[data-sidecar-dock="bottom"]')} && ${bodyContains("dark drawing")}`);
      const query = `node=${home}&view=compass&theme=system&sidecar=1&dock=invalid&ontology=1`;
      await host.command("Page.navigate", {url: url + (local ? "#" : "?") + query});
      await waitFor(host, `${center(home)} && ${root}.style.colorScheme === "light" && ${bodyContains("light drawing")}`);
      assert.equal(await host.evaluate(`!!${find('[data-sidecar-dock="bottom"]')}`), true);
      assert.equal(await host.evaluate(`${find("[data-publication-siblings-toggle]")}?.getAttribute("aria-pressed")`), "false");
      await click(host, 'button[aria-label="Graph options"]');
      assert.equal(await checked("Show crosslinks"), "true");
      assert.equal(await checked("Show link ontology"), "true");
      await press(host, "Escape", "Escape", 27);
    }
  } finally {await host?.cleanup();await site.close();run.complete();}
});

test("reader shortcuts, copied addresses, history and optional pins use the same public navigation", async () => {
  const site = await publicationSite("hosted", undefined, [other, home]);
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setDeviceMetricsOverride", {width:1600,height:850,deviceScaleFactor:1,mobile:false});
    await host.command("Page.navigate", {url: `${site.url}${prefix}index.html?node-id=${map.slice(0, 8)}&tracking=private`});
    await waitFor(host, center(map));
    const search = find('input[aria-label="Find note"]');
    await press(host, "F4", "F4", 115);
    await waitFor(host, `document.activeElement===${search}`);
    assert.match(await host.evaluate(`${search}.title`), /F4/);
    await host.evaluate("document.activeElement.blur()");
    await press(host, "Í", "KeyS", 83, 9);
    await waitFor(host, `!${find(selectors.sidecar)}`);
    await press(host, "S", "KeyS", 83, 9);
    await waitFor(host, `!!${find(selectors.sidecar)}`);

    await host.evaluate(`Object.defineProperty(navigator, "clipboard", {value:{writeText:async text=>{
      if(window.rejectClipboard)throw Error("Clipboard denied");window.copiedAddress=text;
    }}});
      ${find(`[data-publication-center][data-publication-node="${map}"]`)}.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true}))`);
    const menuItem = '.kplex-publication-address-menu [role="menuitem"]';
    await waitFor(host, `!!${find(menuItem)}`);
    await click(host, menuItem);
    const defaults = "view=compass&siblings=1&ontology=1&crosslinks=0&sidecar=1&dock=right&theme=system";
    const expected = `${site.url}${prefix}index.html?node=${map}&${defaults}`;
    const short = `${site.url}${prefix}index.html?node=${map.slice(0, 8)}&${defaults}`;
    await waitFor(host, `window.copiedAddress===${JSON.stringify(short)}`);
    const copied = `${find(".kplex-publication-status")}?.textContent.includes("Note address copied")`;
    await waitFor(host, copied);
    await waitFor(host, `!(${copied})`);
    await waitFor(host, `!${find(menuItem)}`);
    await press(host, "F10", "F10", 121, 8);
    await waitFor(host, `document.activeElement===${find(menuItem)}`);
    await press(host, "ArrowDown", "ArrowDown", 40);
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, `window.copiedAddress===${JSON.stringify(expected)} && !${find(menuItem)}`);
    await host.evaluate("window.rejectClipboard=true");
    await press(host, "F10", "F10", 121, 8);
    await waitFor(host, `!!${find(menuItem)}`);
    await click(host, menuItem);
    const manual = find('.kplex-publication-address-menu input[readonly]');
    await waitFor(host, `${manual}?.value===${JSON.stringify(short)} && ${manual}.selectionEnd===${short.length}`);
    await press(host, "Escape", "Escape", 27);
    await waitFor(host, `!${manual}`);

    assert.deepEqual(await host.evaluate(`[...document.querySelectorAll(".kplex-publication-pins a")].map(link=>new URL(link.href).searchParams.get("node"))`), [other, home]);
    await click(host, ".kplex-publication-pins li:last-child a");
    await waitFor(host, center(home));
    await press(host, "ArrowLeft", "ArrowLeft", 37, 1);
    await waitFor(host, center(map));
    await press(host, "ArrowRight", "ArrowRight", 39, 1);
    await waitFor(host, center(home));
    const address = ".kplex-publication-address input";
    assert.ok(await host.evaluate(`${find(address)}.getBoundingClientRect().width>=185`));
    await type(host, address, short + "#h-projection");
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, `${center(map)} && location.hash==="#h-projection"`);
    assert.deepEqual(await host.evaluate(`[...document.querySelectorAll(".kplex-publication-history a")].map(link=>new URL(link.href).searchParams.get("node"))`), [home, map]);
    await host.command("Page.reload");
    await waitFor(host, `${center(map)} && !document.querySelector(".kplex-publication-history")`);
  } finally {await host?.cleanup();await site.close();}
});

test("short and full copied links restore the complete canvas in hosted and offline publications", async () => {
  const site = await publicationSite("hosted", "both");
  const run = createValidationRun("publication-canvas-addresses");
  const offlinePath = join(run.directory, "offline.html");
  try {
    await writeFile(offlinePath, await publicationSite("offline", "both"));
    for (const [url, dock, theme] of [[site.url + prefix, "left", "dark"], [pathToFileURL(offlinePath).href, "bottom", "system"]]) {
      const host = await chromiumHarness("window.sourceModules = {};");
      try {
        await host.command("Emulation.setDeviceMetricsOverride", {width:1600,height:850,deviceScaleFactor:1,mobile:false});
        await host.command("Emulation.setEmulatedMedia", {features:[{name:"prefers-color-scheme",value:"dark"}]});
        await host.command("Page.navigate", {url});
        await waitFor(host, `${center(home)} && ${bodyContains("dark drawing")}`);
        const choose = async (label, submenu) => {
          await click(host, 'button[aria-label="Graph options"]');
          if (submenu) {
            await host.evaluate(`${canvasSubmenuTrigger(submenu)}.click()`);
            await waitFor(host, `!!${find(canvasSubmenu(submenu))}`);
          }
          await host.evaluate(`[...document.querySelectorAll(".kplex-publication-canvas-menu button")].find(button => button.textContent.endsWith(${JSON.stringify(label)})).click()`);
        };
        await click(host, "[data-publication-siblings-toggle]");
        await choose("Show crosslinks");
        await choose("Show link ontology");
        await choose("Hide", "Sidecar");
        await waitFor(host, `!${find(selectors.sidecar)}`);
        await choose(dock === "left" ? "Left" : "Bottom", "Sidecar");
        await waitFor(host, `!!${find(`[data-sidecar-dock="${dock}"]`)}`);
        await choose(theme === "dark" ? "Dark" : "System", "Theme");
        await choose("Hide", "Sidecar");
        await choose("Mind Map");
        await waitFor(host, `!${find(selectors.sidecar)} && ${find("[data-publication-center]")}.dataset.publicationOccurrence === "root"`);
        await host.evaluate(`Object.defineProperty(navigator, "clipboard", {value:{writeText:async text=>{window.canvasAddress=text;}}})`);
        const copy = async label => {
          await host.evaluate(`window.canvasAddress = "";
            ${find("[data-publication-center]")}.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true}))`);
          await waitFor(host, `!!${find('.kplex-publication-address-menu [role="menuitem"]')}`);
          await host.evaluate(`[...document.querySelectorAll('.kplex-publication-address-menu [role="menuitem"]')]
            .find(button => button.textContent.includes(${JSON.stringify(label)})).click()`);
          await waitFor(host, "Boolean(window.canvasAddress)");
          return await host.evaluate("window.canvasAddress");
        };
        const short = await copy("short ID");
        const full = await copy("full ID");
        const params = link => {
          const parsed = new URL(link);
          return Object.fromEntries(parsed.protocol === "file:" ? new URLSearchParams(parsed.hash.slice(1)) : parsed.searchParams);
        };
        const expected = {view:"mindmap",siblings:"0",ontology:"0",crosslinks:"1",sidecar:"0",dock,theme};
        assert.deepEqual(params(short), {node:home.slice(0,8),...expected});
        assert.deepEqual(params(full), {node:home,...expected});
        await host.command("Emulation.setEmulatedMedia", {features:[{name:"prefers-color-scheme",value:"light"}]});
        await host.command("Page.navigate", {url:short});
        await waitFor(host, `location.href === ${JSON.stringify(short)} && document.readyState === "complete"`);
        await host.command("Page.reload");
        const restoredMode = theme === "system" ? "light" : "dark";
        await waitFor(host, `${center(home)} && ${find("[data-publication-center]")}.dataset.publicationOccurrence === "root" &&
          !${find(selectors.sidecar)} && getComputedStyle(${find(".kplex-publication")}).colorScheme === ${JSON.stringify(restoredMode)}`);
        await click(host, 'button[aria-label="Graph options"]');
        const checked = await host.evaluate(`[...document.querySelectorAll('.kplex-publication-canvas-menu [aria-checked="true"]')].map(button=>button.textContent.slice(1))`);
        assert(checked.includes("Show crosslinks") && !checked.includes("Show link ontology"));
        await press(host, "Escape", "Escape", 27);
        await click(host, '.kplex-publication-controls button[aria-expanded="false"][aria-controls]');
        await waitFor(host, `!!${find(`[data-sidecar-dock="${dock}"]`)} && ${bodyContains(restoredMode + " drawing")}`);
        await choose("Compass");
        await waitFor(host, `${find("[data-publication-siblings-toggle]")}?.getAttribute("aria-pressed") === "false"`);
      } finally {await host.cleanup();}
    }
  } finally {run.complete(); await site.close();}
});

test("reader switches to a foldable Mind Map and Alt distinguishes nodes from their physical gates", async () => {
  const site = await publicationSite("siblings");
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setDeviceMetricsOverride", {width: 1440, height: 900, deviceScaleFactor: 1, mobile: false});
    await host.command("Page.navigate", {url: `${site.url}${prefix}`});
    await waitFor(host, center(home));
    const card = find("[data-publication-center]");
    const gate = `${card}.querySelector('[data-kplex-gate="right"]')`;
    const highlightCount = `document.querySelectorAll(".kplex-edge.is-highlighted").length`;
    const hover = async (target, modifiers = 0) => {
      const position = await host.evaluate(`(() => {
        const bounds = ${target}.getBoundingClientRect();
        return {x: bounds.x + bounds.width/2, y: bounds.y + bounds.height/2};
      })()`);
      await host.command("Input.dispatchMouseEvent", {type: "mouseMoved", ...position, modifiers});
    };
    const alt = (type, modifiers) => host.command("Input.dispatchKeyEvent", {type, key: "Alt", code: "AltLeft", windowsVirtualKeyCode: 18, modifiers});
    await hover(card);
    assert.equal(await host.evaluate(highlightCount), 0);
    await alt("keyDown", 1);
    await waitFor(host, `${highlightCount} >= 2`);
    const nodeEdges = await host.evaluate(highlightCount);
    await hover(gate, 1);
    await waitFor(host, `${gate}.classList.contains('is-highlighted') && ${highlightCount} > 0 && ${highlightCount} < ${nodeEdges}`);
    await alt("keyUp", 0);
    await waitFor(host, `${highlightCount} === 0`);

    await chooseView(host, "Mind Map");
    const branch = ".kplex-publication-branch";
    await waitFor(host, `${card}.dataset.publicationOccurrence === 'root' && !!${find(`${branch}[aria-expanded="true"]`)}`);
    await click(host, `${branch}[aria-expanded="true"]`);
    await waitFor(host, `document.querySelectorAll("[data-publication-node]").length === 1`);
    await click(host, `${branch}[aria-expanded="false"]`);
    await waitFor(host, `!!${find(`[data-publication-node="${map}"]`)}`);
    await click(host, `[data-publication-node="${map}"]`);
    await waitFor(host, `${center(map)} && ${card}.dataset.publicationOccurrence === 'root'`);
  } finally {await host?.cleanup(); await site.close();}
});

test("canvas menu changes view, crosslinks, published captions and palette independently", async () => {
  const site = await publicationSite("canvas-menu", "both");
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setEmulatedMedia", {features:[{name:"prefers-color-scheme",value:"dark"}]});
    const canvas = ".kplex-publication-viewport", menu = find(".kplex-publication-canvas-menu");
    const labels = `[...document.querySelectorAll(".kplex-edge-label")].map(label => label.textContent)`;
    const crosslinks = `document.querySelectorAll("[data-publication-crosslink]").length`;
    const themedButton = find(".kplex-publication-controls button");
    const page = `${site.url}${prefix}index.html?node-id=${home.slice(0,8)}&view=compass`;
    await host.command("Page.navigate", {url: page});
    await waitFor(host, `${center(home)} && getComputedStyle(${themedButton}).backgroundColor === "rgb(51, 51, 51)"`);
    const open = async () => {
      await host.evaluate(`${find(canvas)}.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true,clientX:140,clientY:120}))`);
      await waitFor(host, `!!${menu}`);
    };
    const choose = async (label, submenu) => {
      await open();
      if (submenu) await host.evaluate(`${canvasSubmenuTrigger(submenu)}.click()`);
      const scope = submenu ? find(canvasSubmenu(submenu)) : menu;
      await host.evaluate(`[...${scope}.querySelectorAll("button")].find(button => button.textContent.endsWith(${JSON.stringify(label)})).click()`);
      await waitFor(host, `!${menu}`);
    };
    const labelIcon = find("[data-publication-center] .kplex-publication-node-icon");
    assert.equal(await host.evaluate(`${labelIcon}.querySelector("path").getAttribute("d")`), "M4 4 H20 V20 H4 Z");
    assert.equal(await host.evaluate(`!!${find(".kplex-thought-corner-action, .kplex-publication-view-select, .kplex-publication-heading span")}`), false);
    assert.equal(await host.evaluate(`${find(".kplex-publication-camera-actions button:first-child")}.hasAttribute("data-publication-siblings-toggle")`), true);
    const submenu = canvasSubmenuTrigger("Sidecar");
    await open();
    await host.evaluate(`${submenu}.focus()`);
    await press(host, "ArrowRight", "ArrowRight", 39);
    await waitFor(host, `document.activeElement.parentElement.getAttribute("aria-label") === "Sidecar"`);
    await press(host, "Escape", "Escape", 27);
    assert.equal(await host.evaluate(`document.activeElement === ${submenu} && ${submenu}.getAttribute("aria-expanded")`), "false");
    const themeSubmenu = canvasSubmenuTrigger("Theme");
    await host.evaluate(`${themeSubmenu}.focus()`);
    await press(host, "ArrowRight", "ArrowRight", 39);
    await waitFor(host, `document.activeElement === ${find(`${canvasSubmenu("Theme")} [aria-checked="true"]`)}`);
    assert.deepEqual(await host.evaluate(`[...${find(canvasSubmenu("Theme"))}.querySelectorAll("[role=menuitemradio]")]
      .map(button => button.textContent.replace(/^✓/, ''))`), ["Light", "Dark", "System"]);
    await press(host, "ArrowLeft", "ArrowLeft", 37);
    assert.equal(await host.evaluate(`document.activeElement === ${themeSubmenu} && ${themeSubmenu}.getAttribute("aria-expanded")`), "false");
    await press(host, "Escape", "Escape", 27);
    await waitFor(host, `!${menu}`);
    assert.deepEqual(await host.evaluate(labels), ["Public caption"]);
    assert.equal(await host.evaluate(`document.querySelector(".kplex-edge-label").getAttribute("font-size")`), "13");
    assert.equal(await host.evaluate(crosslinks), 0);
    const camera = await host.evaluate(`document.querySelector(".kplex-camera").style.transform`);
    const historyLength = await host.evaluate("history.length");
    await choose("Show crosslinks");
    assert.equal(await host.evaluate(crosslinks), 1);
    await waitFor(host, `getComputedStyle(${find("[data-publication-crosslink]")}).opacity === "0.5"`);
    assert.equal(await host.evaluate(`document.querySelector(".kplex-camera").style.transform`), camera);
    await choose("Show link ontology");
    assert.deepEqual(await host.evaluate(labels), []);
    assert.equal(await host.evaluate(crosslinks), 1);
    await choose("Show link ontology");
    assert.deepEqual(await host.evaluate(labels), ["Public caption"]);
    await choose("Light", "Theme");
    await waitFor(host, `getComputedStyle(${themedButton}).backgroundColor === "rgb(255, 255, 255)"`);
    assert.equal(await host.evaluate(`getComputedStyle(${themedButton}).color`), "rgb(40, 40, 40)");

    await choose("Mind Map");
    await waitFor(host, `${find("[data-publication-center]")}.dataset.publicationOccurrence === "root"`);
    assert.equal(await host.evaluate('new URL(location.href).searchParams.get("view")'), "mindmap");
    assert.equal(await host.evaluate("history.length"), historyLength);
    await host.command("Page.reload");
    await waitFor(host, `${find("[data-publication-center]")}?.dataset.publicationOccurrence === "root" && ${center(home)}`);
    await host.evaluate(`${find(canvas)}.focus()`);
    await press(host, "F10", "F10", 121, 8);
    await waitFor(host, `!!${menu}`);
    assert.equal(await host.evaluate(`${menu}.textContent.includes("Show siblings")`), false);
    await press(host, "Escape", "Escape", 27);
    await waitFor(host, `!${menu} && document.activeElement === ${find(canvas)}`);
    await open();
    const point = await host.evaluate(`(() => {
      const {x, y} = ${find(canvas)}.getBoundingClientRect();
      return {x:x+20, y:y+20};
    })()`);
    await host.command("Input.dispatchMouseEvent", {type:"mousePressed", ...point, button:"left", clickCount:1});
    await host.command("Input.dispatchMouseEvent", {type:"mouseReleased", ...point, button:"left", clickCount:1});
    await waitFor(host, `!${menu}`);
    assert.equal(await host.evaluate("history.length"), historyLength);
  } finally {await host?.cleanup(); await site.close();}
});

test("YouTube video nodes use the hosted player and offer a link in file exports", async () => {
  const video = "https://www.youtube.com/watch?v=ii15UwpsvtU&t=30s&feature=share";
  const player = "https://www.youtube.com/embed/ii15UwpsvtU?playsinline=1&start=30";
  const site = await publicationSite("hosted", undefined, undefined, video);
  const run = createValidationRun("publication-youtube");
  let host;
  try {
    const file = join(run.directory, "index.html");
    await writeFile(file, await publicationSite("offline", undefined, undefined, video));
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Network.enable");
    await host.command("Network.setBlockedURLs", {urls: ["https://www.youtube.com/*"]});
    const iframe = find(".kplex-publication-web-frame");
    const original = find(".kplex-publication-web-source a");
    for (const address of [site.url + prefix, pathToFileURL(file).href]) {
      await host.command("Page.navigate", {url: address});
      await waitFor(host, center(home));
      await click(host, `[data-publication-node="${reference}"]`);
      await waitFor(host, `${center(reference)} && ${original}?.href === ${JSON.stringify(video)}`);
      const frame = await host.evaluate(`${iframe} && ({
        src: ${iframe}.src, referrer: ${iframe}.referrerPolicy,
        sandbox: ${iframe}.getAttribute("sandbox"), fullscreen: ${iframe}.allowFullscreen,
      })`);
      assert.deepEqual(frame, address.startsWith("file:") ? null : {
        src: player, referrer: "strict-origin-when-cross-origin", sandbox: "allow-scripts allow-same-origin allow-presentation", fullscreen: true,
      });
    }
  } finally {await host?.cleanup(); await site.close(); run.complete();}
});

test("published web nodes use an isolated Sidecar and pins and history retain node paint", async () => {
  const externalRequests = [];
  const external = createServer((request, response) => {
    externalRequests.push({path: request.url, referer: request.headers.referer});
    response.writeHead(200, {"Content-Type":"text/html"}).end("<h1>External reference</h1>");
  });
  await new Promise(resolve => external.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${external.address().port}/reference`;
  const run = createValidationRun("publication-web-links");
  let site;
  try {
    site = await publicationSite("hosted", undefined, [reference, home], url);
    const offline = join(run.directory, "index.html");
    await writeFile(offline, await publicationSite("offline", undefined, [reference, home], url));
    for (const address of [site.url + prefix, pathToFileURL(offline).href]) {
      const host = await chromiumHarness("window.sourceModules = {};");
      try {
        await host.command("Page.navigate", {url: address});
        await waitFor(host, center(home));
        const pin = find(`.kplex-publication-pins a[href*="${reference}"]`);
        assert.equal(await host.evaluate(`${pin}.querySelector("circle").getAttribute("r")`), "10");
        assert.equal(await host.evaluate(`getComputedStyle(${pin}).backgroundColor`), "rgb(24, 63, 59)");
        await click(host, '.kplex-publication-controls button[aria-expanded="true"][aria-controls]');
        await waitFor(host, `!${find(selectors.sidecar)}`);
        const seen = externalRequests.length;
        const webFrame = find(".kplex-publication-web-frame");
        assert.equal(await host.evaluate(`!!${webFrame}`), false);
        await click(host, `[data-publication-node="${reference}"]`);
        await waitFor(host, `${center(reference)} && ${webFrame}?.src === ${JSON.stringify(url)}`);
        assert.deepEqual(await host.evaluate(`({sandbox:${webFrame}.getAttribute("sandbox"), referrer:${webFrame}.referrerPolicy,
          fallback:${find(".kplex-publication-web-source a")}.href})`), {sandbox:"allow-scripts", referrer:"no-referrer", fallback:url});
        const deadline = Date.now() + 5000;
        while (externalRequests.length === seen && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 25));
        assert.deepEqual(externalRequests[seen], {path:"/reference", referer:undefined});
        const history = find(`.kplex-publication-history a[href*="${reference}"]`);
        assert.equal(await host.evaluate(`${history}.querySelector("circle").getAttribute("r")`), "10");
        assert.equal(await host.evaluate(`getComputedStyle(${history}).color`), "rgb(244, 237, 227)");
        await click(host, `.kplex-publication-pins a[href*="${home}"]`);
        await waitFor(host, `${center(home)} && !${webFrame} && ${bodyContains("Introduction")}`);
      } finally {await host.cleanup();}
    }
  } finally {
    await site?.close();
    await new Promise(resolve => external.close(resolve));
    run.complete();
  }
});

test("a GitHub comparison previews public commits in hosted and offline Sidecars without an iframe", async () => {
  const url = "https://github.com/zsviczian/kplex/compare/0.1.2...0.1.3";
  const api = "https://api.github.com/repos/zsviczian/kplex/compare/0.1.2...0.1.3?per_page=20";
  const site = await publicationSite("hosted", undefined, [home], url);
  const run = createValidationRun("publication-github-preview");
  try {
    const offline = join(run.directory, "index.html");
    const offlineBytes = await publicationSite("offline", undefined, [home], url);
    assert.match(offlineBytes.toString("utf8"), /connect-src https:\/\/api\.github\.com;/);
    await writeFile(offline, offlineBytes);
    for (const address of [site.url + prefix, pathToFileURL(offline).href]) {
      const browser = await chromiumHarness("window.sourceModules = {};");
      try {
        await browser.command("Page.navigate", {url: address});
        await waitFor(browser, center(home));
        assert.equal(await browser.evaluate(`performance.getEntriesByType("resource").some(entry => entry.name.startsWith("https://api.github.com/"))`), false);
        await browser.evaluate(`(() => {
          window.previewRequests = [];
          const fetch = window.fetch.bind(window);
          window.fetch = (input, options) => {
            if (String(input) !== ${JSON.stringify(api)}) return fetch(input, options);
            previewRequests.push([String(input), options.credentials, options.referrerPolicy]);
            const body = {total_commits: 23, commits:[{sha:"5".repeat(40),
              commit:{message:"Preserve site origins\\nDetails"}, html_url:"javascript:alert(1)"}]};
            return Promise.resolve(new Response(JSON.stringify(body), {status:window.previewLimit ? 403 : 200}));
          };
        })()`);
        await click(browser, `[data-publication-node="${reference}"]`);
        const preview = find(".kplex-publication-github-preview");
        await waitFor(browser, `${preview}?.textContent.includes("Preserve site origins")`);
        assert.deepEqual(await browser.evaluate("window.previewRequests"), [[api, "omit", "no-referrer"]]);
        assert.equal(await browser.evaluate(`!!${find(".kplex-publication-web-frame")}`), false);
        assert.equal(await browser.evaluate(`${preview}.querySelector("ol a").href`), "https://github.com/zsviczian/kplex/commit/" + "5".repeat(40));
        await click(browser, `.kplex-publication-pins a[href*="${home}"]`);
        await waitFor(browser, center(home));
        await browser.evaluate("window.previewLimit = true");
        await click(browser, `[data-publication-node="${reference}"]`);
        await waitFor(browser, `${preview}?.textContent.includes("GitHub preview unavailable")`);
        assert.equal(await browser.evaluate(`${find(".kplex-publication-web-source a")}.href`), url);
      } finally {await browser.cleanup();}
    }
  } finally {await site.close();run.complete();}
});

test("a short-ID collision is actionable in the address field and never opens or copies the wrong note", async () => {
  const site = await publicationSite("collision");
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    const index = `${site.url}${prefix}index.html`;
    await host.command("Page.navigate", {url: `${index}?node=${map.slice(0, 8)}`});
    const status = find(".kplex-publication-status");
    await waitFor(host, `${center(home)} && ${status}?.textContent.includes("Use the full ID")`);
    const address = ".kplex-publication-address input";
    await type(host, address, map.slice(0, 8));
    await press(host, "Enter", "Enter", 13);
    const matches = ".kplex-publication-address-matches";
    await waitFor(host, `document.querySelectorAll("${matches} li").length===2`);
    await type(host, address, `${index}?node-id=${collision}`);
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, `${center(collision)} && ${bodyContains("same short ID")}`);
    await host.evaluate(`${find("[data-publication-center]")}.dispatchEvent(new MouseEvent("contextmenu",{bubbles:true,cancelable:true}))`);
    const menu = ".kplex-publication-address-menu";
    await waitFor(host, `${find(menu)}?.textContent.includes("Use the full ID")`);
    assert.equal(await host.evaluate(`${find(`${menu} button:first-child`)}.disabled`), true);
    assert.equal(await host.evaluate(`document.activeElement.textContent`), "Copy link (full ID)");
  } finally {await host?.cleanup();await site.close();}
});

test("canvas navigation moves shared cards, fades changed cards and honors reduced motion", async () => {
  const site = await publicationSite();
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setEmulatedMedia", {features:[{name:"prefers-reduced-motion",value:"no-preference"}]});
    await host.command("Page.navigate", {url: site.url + prefix + "?node=" + map});
    await waitFor(host, center(map));
    await click(host, "[data-publication-siblings-toggle]");
    const card = id => `.kplex-publication-viewport [data-publication-node="${id}"]`;
    const centerCard = find("[data-publication-center]");
    await waitFor(host, `!${find(card(other))}`);
    const start = await host.evaluate(`${find(card(home))}.getBoundingClientRect().left`);
    await click(host, card(home));
    await waitFor(host, `${center(home)} && ${centerCard}.getAnimations().some(animation=>animation.effect.getKeyframes().length>2)`);
    const motionStart = await host.evaluate(`(() => {
      const card = ${centerCard};
      const animation = card.getAnimations().find(animation => animation.effect.getKeyframes().length>2);
      animation.currentTime = 0;
      return card.getBoundingClientRect().left;
    })()`);
    assert.ok(Math.abs(motionStart - start) < 1, `Center starts at ${motionStart}, clicked card was at ${start}`);
    await waitFor(host, `${find(card(other))}?.getAnimations().some(animation=>Number(animation.effect.getKeyframes()[0].opacity)===0)`);
    await click(host, card(map));
    const exits = ".kplex-publication-exits";
    await waitFor(host, `${center(map)} && ${find(exits)}.childElementCount>0`);
    await waitFor(host, `${find(exits)}.childElementCount===0 && ${centerCard}.getAnimations().length===0`);
    await host.command("Emulation.setEmulatedMedia", {features:[{name:"prefers-reduced-motion",value:"reduce"}]});
    await waitFor(host, 'matchMedia("(prefers-reduced-motion: reduce)").matches');
    await click(host, card(home));
    await waitFor(host, center(home));
    assert.equal(await host.evaluate(`${find(".kplex-publication-viewport")}.getAnimations({subtree:true}).length`), 0);
  } finally {await host?.cleanup();await site.close();}
});

test("reader search fills its available width and its color switch shows the matching drawing", async () => {
  const hosted = await publicationSite("hosted", "both");
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setDeviceMetricsOverride", {width:1600,height:850,deviceScaleFactor:1,mobile:false});
    await host.command("Emulation.setEmulatedMedia", {features:[{name:"prefers-color-scheme",value:"light"}]});
    await host.command("Page.navigate", {url:hosted.url + prefix});
    await waitFor(host, bodyContains("light drawing"));
    await waitFor(host, 'getComputedStyle(document.querySelector(".kplex-publication-production")).backgroundColor === "rgb(250, 241, 243)"');
    assert.equal(await host.evaluate(bodyContains("dark drawing")), false);
    const before = await host.evaluate(`(() => {
      const root=document.querySelector(".kplex-publication-production");
      const shell=root.querySelector(".kplex-search-shell"), search=shell.querySelector("input");
      return {color:getComputedStyle(root).backgroundColor,width:search.getBoundingClientRect().width,shell:shell.getBoundingClientRect().width};
    })()`);
    assert.equal(before.color, "rgb(250, 241, 243)");
    assert(before.shell > 440 && before.width >= before.shell * .96, JSON.stringify(before));
    await chooseToolbarTheme(host, "Dark");
    await waitFor(host, bodyContains("dark drawing"));
    assert.equal(await host.evaluate(bodyContains("light drawing")), false);
    assert.equal(await host.evaluate(`getComputedStyle(document.querySelector(".kplex-publication-production")).backgroundColor`), "rgb(33, 19, 30)");
  } finally {await host?.cleanup();await hosted.close();}
});

test("exported full-text postings are deterministic, deduplicated and restricted to published document IDs", () => {
  const left = {id: home, text: "  Atlas ATLAS\nréférence "}, right = {id: map, text: "atlas figure"};
  const search = buildPublicationSearch([right, left]);
  assert.equal(JSON.stringify(search), JSON.stringify(buildPublicationSearch([left, right])));
  assert.deepEqual(JSON.parse(JSON.stringify(search.terms)), [["atlas", [0, 1]], ["figure", [1]], ["référence", [0]]]);
  assert.equal(JSON.stringify(readPublicationSearch(search, new Set([home, map]))), JSON.stringify(search));
  assert.throws(() => readPublicationSearch(search, new Set([home])), /Invalid publication search row/);
  assert.throws(() => readPublicationSearch({...search, terms: [["atlas", [1, 1]]]}, new Set([home, map])), /Invalid publication search reference/);
  assert.throws(() => readPublicationSearch({...search, terms: [["atlas", [2]]]}, new Set([home, map])), /Invalid publication search reference/);
});

test("the self-contained reader opens as a file with media, SVG navigation, reload and search", async () => {
  const run = createValidationRun("publish-offline-browser");
  const path = join(run.directory, "publication.html");
  let host;
  try {
    const file = await publicationSite("offline", "both");
    assert(file.includes("GNU AFFERO GENERAL PUBLIC LICENSE") && file.includes("Lucide") && file.includes("Corresponding source:"));
    await writeFile(path, file);
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Network.enable");
    await host.command("Network.setBlockedURLs", {urls: ["http://*", "https://*"]});
    await host.command("Page.navigate", {url: pathToFileURL(path).href});
    await waitFor(host, `${center(home)} && ${bodyContains("Introduction")}`);
    assert.equal(await host.evaluate(find(".kplex-publication-licenses")), null);
    await host.evaluate(`${find(brandTrigger)}.focus()`);
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, `!!${find(brandMenu)} && document.activeElement === ${find(`${brandMenu} a`)}`);
    const resourceLinks = menu => host.evaluate(`[...${find(menu)}.querySelectorAll('a')].map(link => link.getAttribute('href'))`);
    const opensNewTabs = menu => host.evaluate(`[...${find(menu)}.querySelectorAll('a')].every(link =>
      link.target === "_blank" && link.relList.contains("noopener") && link.relList.contains("noreferrer"))`);
    const links = await resourceLinks(brandMenu);
    assert.deepEqual(links, [
      "https://github.com/zsviczian/kplex",
      "https://www.npmjs.com/package/@zsviczian/kplex-web",
      "https://community.obsidian.md/plugins/k-plex",
      "https://www.youtube.com/playlist?list=PLH_fBE-KxyiM",
      "https://community.sketch-your-mind.com/sym",
    ]);
    assert(await opensNewTabs(brandMenu));
    await press(host, "ArrowDown", "ArrowDown", 40);
    assert.equal(await host.evaluate("document.activeElement.textContent"), "K-Plex Web Player on npm");
    await press(host, "Escape", "Escape", 27);
    await waitFor(host, `!${find(brandMenu)} && document.activeElement === ${find(brandTrigger)}`);

    const graphOptions = 'button[aria-label="Graph options"]';
    await click(host, graphOptions);
    assert.equal(await host.evaluate(`${find('[role="menu"][aria-label="Graph options"]')}.textContent.includes("Runtime licenses")`), false);
    const aboutTrigger = canvasSubmenuTrigger("About");
    const aboutMenu = canvasSubmenu("About");
    await host.evaluate(`${aboutTrigger}.focus()`);
    await press(host, "ArrowRight", "ArrowRight", 39);
    await waitFor(host, `document.activeElement === ${find(`${aboutMenu} a`)}`);
    assert.deepEqual(await resourceLinks(aboutMenu), links);
    assert(await opensNewTabs(aboutMenu));
    await press(host, "ArrowDown", "ArrowDown", 40);
    assert.equal(await host.evaluate("document.activeElement.textContent"), "K-Plex Web Player on npm");
    await press(host, "Escape", "Escape", 27);
    await waitFor(host, `!${find(aboutMenu)} && document.activeElement === ${aboutTrigger}`);
    await press(host, "Escape", "Escape", 27);
    await waitFor(host, `!${find('[role="menu"][aria-label="Graph options"]')} && document.activeElement === ${find(graphOptions)}`);
    await waitFor(host, `!!${find(themeTrigger)}`);
    const nextMode = await host.evaluate(`getComputedStyle(${find(".kplex-publication")}).colorScheme === "dark" ? "light" : "dark"`);
    await chooseToolbarTheme(host, nextMode === "dark" ? "Dark" : "Light");
    await waitFor(host, bodyContains(`${nextMode} drawing`));
    const picture = find(`${selectors.content} img[alt="Verified media"]`);
    await waitFor(host, `${picture}?.naturalWidth === 1 && ${picture}.src.startsWith('blob:')`);
    assert.equal(await host.evaluate(`document.location.protocol === 'file:' && window.publicNoteScriptRan === undefined && !${find(`${selectors.content} a[href^="javascript:"]`)}`), true);
    const diagram = `${selectors.content} svg a`;
    await host.evaluate(`${find(diagram)}.focus()`);
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, `${center(map)} && ${bodyContains("shared topology")} &&
      location.hash === '#node=${map}&fragment=h-projection&theme=' + ${JSON.stringify(nextMode)}`);
    await host.command("Page.reload");
    await waitFor(host, `${center(map)} && ${bodyContains("shared topology")}`);
    await host.evaluate("history.back()");
    await waitFor(host, `${center(home)} && ${bodyContains("Introduction")}`);
    const search = '[aria-label="Find note"]';
    await click(host, '.kplex-publication-search-options button');
    await type(host, search, "rareword");
    await waitFor(host, `${find(".kplex-search-result")}?.textContent.includes('rareword')`);
    assert.equal(await host.evaluate(`performance.getEntriesByType('resource').some(entry => /^https?:/.test(entry.name))`), false);
    await host.command("Page.navigate", {url: `${pathToFileURL(path).href}?node-id=${map.slice(0, 8)}`});
    await waitFor(host, center(map));
    await click(host, ".kplex-publication-viewport [data-publication-node=\"" + home + "\"]");
    await waitFor(host, `${center(home)} && location.hash==="#node=${home}"`);
    await host.command("Page.navigate", {url: `${pathToFileURL(path).href}?view=mindmap#node=${map.slice(0, 8)}&fragment=h-projection`});
    const root = find("[data-publication-center]");
    await waitFor(host, `${center(map)} && ${root}.dataset.publicationOccurrence === "root" && ${bodyContains("shared topology")}`);
    await chooseView(host, "Compass");
    await waitFor(host, `${root}.dataset.publicationOccurrence === "attention" && location.hash.includes("view=compass")`);
    await host.command("Page.reload");
    await waitFor(host, `${center(map)} && ${root}.dataset.publicationOccurrence === "attention" && ${bodyContains("shared topology")}`);
  } finally {
    await host?.cleanup();
    run.complete();
  }
});

for (const rejectedWrite of [null, "pushState", "replaceState"]) {
  test(`single-file touch navigation ${rejectedWrite ? `survives rejected ${rejectedWrite}` : "works without synthesized card clicks"}`, async () => {
    const run = createValidationRun("offline-touch-reader");
    const path = join(run.directory, "publication.html");
    let host;
    try {
      await writeFile(path, await publicationSite("offline"));
      host = await chromiumHarness("window.sourceModules = {};");
      await host.command("Emulation.setDeviceMetricsOverride", {width: 430, height: 830, deviceScaleFactor: 1, mobile: true});
      await host.command("Emulation.setTouchEmulationEnabled", {enabled: true, maxTouchPoints: 2});
      await host.command("Network.enable");
      await host.command("Network.setBlockedURLs", {urls: ["http://*", "https://*"]});
      await host.command("Page.navigate", {url: pathToFileURL(path).href});
      await waitFor(host, `${center(home)} && ${bodyContains("Introduction")}`);
      await host.evaluate(`document.addEventListener("click", event => {
        if (event.detail && event.target.closest("[data-publication-node]")) event.stopPropagation();
      }, true)`);
      /** Send a trusted stationary touch to a visible part of the target. */
      async function tap(target) {
        const point = await host.evaluate(`(() => {
          const element = ${target};
          if (!element) return null;
          const {left, top, width, height} = element.getBoundingClientRect();
          const x = left + width / 2, y = top + height / 2;
          return element.contains(document.elementFromPoint(x, y)) ? {x, y} : null;
        })()`);
        assert(point, `Touch target must be visible: ${target}`);
        await host.command("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [point]});
        await host.command("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
      }

      const card = id => find(`.kplex-publication-viewport [data-publication-node="${id}"]`);
      const root = find("[data-publication-center]");
      if (rejectedWrite) {
        // Model file previews that permit the initial history marker but reject URL rewrites.
        await host.evaluate(`(() => {
          const method = ${JSON.stringify(rejectedWrite)};
          const write = history[method].bind(history);
          history[method] = (state, title, url) => {
            if (url !== undefined) throw new DOMException("Address is read-only", "SecurityError");
            write(state, title);
          };
        })()`);
      }
      if (rejectedWrite !== "replaceState") {
        await tap(card(map));
        await waitFor(host, center(map));
        assert.equal(await host.evaluate("location.hash"), rejectedWrite ? "" : `#node=${map}`);
        await tap(find('button[aria-label="History back"]'));
        await waitFor(host, center(home));
      }
      await tap(find('button[aria-label="Graph options"]'));
      const mindMap = `[...document.querySelectorAll(".kplex-publication-canvas-menu button")]
        .find(button => button.textContent.endsWith("Mind Map"))`;
      await waitFor(host, `!!${mindMap}`);
      await tap(mindMap);
      await waitFor(host, `${root}.dataset.publicationOccurrence === "root"`);
      if (rejectedWrite) {
        await tap(find('button[aria-label="Graph options"]'));
        const compass = mindMap.replace("Mind Map", "Compass");
        await waitFor(host, `!!${compass}`);
        await tap(compass);
        await waitFor(host, `${root}.dataset.publicationOccurrence === "attention"`);
        await tap(card(map));
        await waitFor(host, `${center(map)} && ${bodyContains("shared topology")}`);
        await tap(find('button[aria-label="History back"]'));
        await waitFor(host, center(home));
        await tap(find('button[aria-label="History forward"]'));
        await waitFor(host, center(map));
        assert.equal(await host.evaluate("location.hash"), "");
      } else {
        assert.match(await host.evaluate("location.hash"), /view=mindmap/);
      }
    } finally {
      await host?.cleanup();
      run.complete();
    }
  });
}

test("the split publication double-clicks with isolated verified data, full text and separate raw assets", async () => {
  const run = createValidationRun("publish-offline-split-browser");
  const index = join(run.directory, "index.html");
  let host;
  try {
    const files = await publicationSite("offline-folder");
    for (const {path, bytes} of files) {
      assert(path === "publication.json" || isPublicationPath(path) || isOfflineResourcePath(path));
      const target = join(run.directory, path);
      await mkdir(dirname(target), {recursive: true});
      await writeFile(target, bytes);
    }
    assert.equal(isOfflineResourcePath("local/../index.html.css"), false);
    const raw = JSON.parse(await readFile(join(run.directory, "publication.json"), "utf8"));
    assert.ok(raw.resources.some(({path}) => path === notePath(home)));
    for (const {path, sha256: digest} of raw.resources) assert.equal(sha256(await readFile(join(run.directory, path))), digest);
    assert.deepEqual(await readFile(join(run.directory, asset)), media);
    const dataPath = join(run.directory, `local/${notePath(home)}.css`);
    const transport = await readFile(dataPath, "utf8");
    assert.equal([...transport.matchAll(/--kplex-file-/g)].length, 3);
    // An external style in the tested folder must not style the reader outside its temporary shadow root.
    await writeFile(dataPath, `${transport}\n.kplex-publication {display:none !important}`);
    await writeFile(join(run.directory, "local", "unexpected.js"), "window.offlineFolderExternalScriptRan = true;");
    await writeFile(index, (await readFile(index, "utf8")).replace("</body>", '<script src="local/unexpected.js"></script></body>'));
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Network.enable");
    await host.command("Network.setBlockedURLs", {urls: ["http://*", "https://*"]});
    await host.command("Page.navigate", {url: pathToFileURL(index).href});
    await waitFor(host, `${center(home)} && ${bodyContains("Introduction")}`);
    assert.equal(await host.evaluate("getComputedStyle(document.querySelector('.kplex-publication')).display"), "grid");
    assert.deepEqual(await host.evaluate("[...document.querySelectorAll('[data-kplex-resource]')].map(item => item.dataset.kplexResource)"), ["publication.json"]);
    const picture = find(`${selectors.content} img[alt="Verified media"]`);
    await waitFor(host, `${picture}?.naturalWidth === 1 && ${picture}.src.startsWith('blob:')`);
    assert.equal(await host.evaluate(`location.protocol === 'file:' && window.publicNoteScriptRan === undefined && window.offlineFolderExternalScriptRan === undefined && !${find(`${selectors.content} a[href^="javascript:"]`)}`), true);
    assert.equal(await host.evaluate(`${find(`${selectors.content} a[download]`)}.download`), asset.slice(7));
    await click(host, `${selectors.content} a[href*="#node=${map}"]`);
    await waitFor(host, `${center(map)} && ${bodyContains("shared topology")} && location.hash === '#node=${map}&fragment=h-projection'`);
    await host.command("Page.reload");
    await waitFor(host, `${center(map)} && ${bodyContains("shared topology")}`);
    await click(host, '.kplex-publication-search-options button');
    await type(host, '[aria-label="Find note"]', "rareword");
    await waitFor(host, `${find(".kplex-search-result")}?.textContent.includes('rareword')`);
    assert.equal(await host.evaluate(`performance.getEntriesByType('resource').some(entry => /^https?:/.test(entry.name))`), false);
    // An earlier exporter can embed the latest downloaded runtime pack in its old shell.
    const indexMarkup = await readFile(index, "utf8");
    assert.match(indexMarkup, /<template data-kplex-file-transport>/);
    await writeFile(index, indexMarkup.replace(/<template data-kplex-file-transport>.*?<\/template>/, ""));
    await host.command("Network.setCacheDisabled", {cacheDisabled: true});
    await host.command("Page.navigate", {url: "about:blank"});
    await waitFor(host, "location.href === 'about:blank'");
    await host.command("Page.navigate", {url: pathToFileURL(index).href});
    await waitFor(host, `${center(home)} && ${bodyContains("Introduction")}`);
    // Keep the base64 payload structurally valid while changing what the note digest verifies.
    await writeFile(dataPath, transport.replace(/(--kplex-file-0:")([A-Za-z])/, "$1Z"));
    // Leave the previous document so the check observes a single fresh load from disk.
    await host.command("Page.navigate", {url: "about:blank"});
    await waitFor(host, "location.href === 'about:blank'");
    await host.command("Page.navigate", {url: `${pathToFileURL(index).href}#node=${home}`});
    await waitFor(host, `${center(home)} && ${find(`${selectors.sidecar} [role="alert"]`)}?.textContent.includes('Could not open this note')`);
    assert.equal(await host.evaluate(`${find(selectors.content)}.textContent.length`), 0);
  } finally {
    await host?.cleanup();
    run.complete();
  }
});

test("the reader can hide siblings and scroll a dense sibling column without zooming the graph", async () => {
  const site = await publicationSite("siblings");
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Page.navigate", {url: `${site.url}/`});
    const region = find('[data-publication-strip-scroll="sibling"]');
    const toggle = '[data-publication-siblings-toggle]';
    await waitFor(host, `${center(home)} && ${region}?.scrollHeight > ${region}?.clientHeight`);
    assert.equal(await host.evaluate(`${find(toggle)}.getAttribute('aria-pressed')`), "true");
    const geometry = await host.evaluate(`(() => {
      const strip = ${region}.getBoundingClientRect();
      const parent = document.querySelector(".kplex-role-parent").getBoundingClientRect();
      const button = ${find(toggle)}, rect = button.getBoundingClientRect();
      return {difference: Math.abs(strip.bottom - parent.bottom), height: ${region}.clientHeight,
        font: getComputedStyle(${region}.querySelector(".kplex-role-sibling")).fontSize,
        hit: document.elementFromPoint(rect.x + rect.width/2, rect.y + rect.height/2) === button};
    })()`);
    assert.deepEqual(geometry, {difference: 0, height: 322, font: "7px", hit: true});
    const routes = `(() => {
      const siblings = new Set([...${region}.querySelectorAll('.kplex-role-sibling')].map(node => node.dataset.publicationOccurrence));
      return [...document.querySelectorAll('[data-publication-target]')].filter(edge => siblings.has(edge.dataset.publicationTarget)).map(edge =>
        [edge.dataset.publicationTarget, edge.querySelector('path').getAttribute('d')]);
    })()`;
    const visibleBefore = await host.evaluate(routes);
    assert(visibleBefore.length > 0 && visibleBefore.length < 32, "draw only visible sibling routes");
    const initial = await host.evaluate(`(() => {
      const rect = ${region}.getBoundingClientRect();
      return {x: Math.round(rect.left + rect.width/2), y: Math.round(rect.top + rect.height/2), scroll: ${region}.scrollTop,
        transform: document.querySelector('.kplex-camera').style.transform};
    })()`);
    await host.command("Input.dispatchMouseEvent", {type: "mouseWheel", x: initial.x, y: initial.y, deltaX: 0, deltaY: 180});
    await waitFor(host, `${region}.scrollTop > ${initial.scroll}`);
    assert.equal(await host.evaluate("document.querySelector('.kplex-camera').style.transform"), initial.transform);
    await waitFor(host, `JSON.stringify(${routes}) !== ${JSON.stringify(JSON.stringify(visibleBefore))}`);
    const scrolled = await host.evaluate(`${region}.scrollTop`);
    await host.evaluate(`${region}.focus({preventScroll:true})`);
    await press(host, "Home", "Home", 36);
    await waitFor(host, `${region}.scrollTop < ${scrolled}`);
    assert.equal(await host.evaluate("document.querySelector('.kplex-camera').style.transform"), initial.transform);
    await click(host, 'button[aria-label="Graph options"]');
    const option = `[...document.querySelectorAll(".kplex-publication-canvas-menu button")].find(button => button.textContent.endsWith("Show siblings"))`;
    await waitFor(host, `${option}?.getAttribute("aria-checked") === "true"`);
    await host.evaluate(`${option}.click()`);
    await waitFor(host, `${center(home)} && !${region} && !document.querySelector('.kplex-role-sibling')`);
    assert.equal(await host.evaluate(`${find(toggle)}.getAttribute('aria-pressed')`), "false");
    assert.ok(await host.evaluate(`!!${find(`[data-publication-node="${map}"]`)}`), "a direct neighbor stays in the graph");
    await click(host, toggle);
    await waitFor(host, `${region}?.scrollHeight > ${region}?.clientHeight`);
    assert.equal(await host.evaluate(`${region}.querySelectorAll('.kplex-role-sibling').length`), 32);
  } finally {
    await host?.cleanup();
    await site.close();
  }
});

test("the combined lateral column stays above the children and scrolls independently of the camera", async () => {
  const site = await publicationSite("friends");
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setDeviceMetricsOverride", {width:1600,height:950,deviceScaleFactor:1,mobile:false});
    await host.command("Page.navigate", {url: `${site.url}/`});
    const region = find('[data-publication-strip-scroll="left"]');
    await waitFor(host, `${center(home)} && ${region}?.scrollHeight > ${region}?.clientHeight`);
    const visible = await host.evaluate(`(() => {
      const rect = ${region}.getBoundingClientRect(), child = ${find(".kplex-role-child")}.getBoundingClientRect();
      return {x:Math.round(rect.left + rect.width/2), y:Math.round(rect.top + rect.height/2),
        height:${region}.clientHeight, gap:child.top-rect.bottom, left:${region}.querySelectorAll(".kplex-role-left").length,
        right:${region}.querySelectorAll(".kplex-role-right").length, position:${region}.scrollTop,
        transform:document.querySelector(".kplex-camera").style.transform};
    })()`);
    assert(visible.gap > 10 && visible.gap < 60 && visible.height === 350 && visible.left >= 12 && visible.right >= 12, JSON.stringify(visible));
    const routes = `(() => {
      const nodes = new Map([... ${region}.querySelectorAll('[data-publication-occurrence]')].map(card => [card.dataset.publicationOccurrence, card]));
      return [...document.querySelectorAll('[data-publication-source="attention"]')].flatMap(edge => {
        const card = nodes.get(edge.dataset.publicationTarget);
        if (!card) return [];
        const path = edge.querySelector('path');
        const point = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM());
        const error = Math.min(...[...card.querySelectorAll('[data-kplex-gate]')].map(gate => {
          const rect = gate.getBoundingClientRect();
          return Math.hypot(point.x-rect.x-rect.width/2,point.y-rect.y-rect.height/2);
        }));
        return [[edge.dataset.publicationTarget,error]];
      });
    })()`;
    const before = await host.evaluate(routes);
    // The painted gate has a CSS border, so its center can differ from the route by a pixel.
    assert(before.length > 0 && before.length < visible.left + visible.right && before.every(([, error]) => error < 2), JSON.stringify({visible, before}));
    await host.command("Input.dispatchMouseEvent", {type:"mouseWheel", x:visible.x, y:visible.y, deltaX:0, deltaY:240});
    await waitFor(host, `${region}.scrollTop > ${visible.position}`);
    await waitFor(host, `JSON.stringify(${routes}.map(row=>row[0])) !== ${JSON.stringify(JSON.stringify(before.map(row=>row[0])))}`);
    assert((await host.evaluate(routes)).every(([, error]) => error < 2));
    assert.equal(await host.evaluate("document.querySelector('.kplex-camera').style.transform"), visible.transform);

    await host.command("Emulation.setTouchEmulationEnabled", {enabled:true,maxTouchPoints:2});
    const touch = (type, touchPoints) => host.command("Input.dispatchTouchEvent", {type,touchPoints});
    const stripCards = `[...${region}.querySelectorAll('[data-publication-node]')]`;
    const pointFor = `card => {
      const {x,y,width,height} = card.getBoundingClientRect();
      const point = {x:x+width/2,y:y+height/2};
      return card.contains(document.elementFromPoint(point.x,point.y)) ? point : null;
    }`;
    const visibleCards = `${stripCards}.map(${pointFor}).filter(Boolean)`;
    const [scrollStart] = await host.evaluate(`${visibleCards}.slice(-1)`);
    const scrollBefore = await host.evaluate(`${region}.scrollTop`);
    await touch("touchStart", [{...scrollStart,id:1}]);
    for (const delta of [12, 38, 72]) await touch("touchMove", [{x:scrollStart.x,y:scrollStart.y-delta,id:1}]);
    await touch("touchEnd", []);
    await waitFor(host, `${region}.scrollTop > ${scrollBefore}`);
    assert.equal(await host.evaluate("document.querySelector('.kplex-camera').style.transform"), visible.transform);

    const cameraScale = "new DOMMatrix(getComputedStyle(document.querySelector('.kplex-camera')).transform).a";
    for (const origins of ["both cards in the strip", "column card and center"]) {
      await click(host, '[aria-label="Fit graph"]');
      const [a,b] = await host.evaluate(`(() => {
        const cards = ${visibleCards};
        const first = cards[1], second = ${origins === "both cards in the strip"
          ? "cards[4]" : `(${pointFor})(${find("[data-publication-center]")})`};
        return [first,second];
      })()`);
      assert(a && b, origins);
      const first = {...a,id:1}, second = {...b,id:2};
      const beforePinch = await host.evaluate(cameraScale);
      await touch("touchStart", [first]);
      await touch("touchStart", [first,second]);
      const dx = (b.x-a.x)*.12, dy = (b.y-a.y)*.12;
      await touch("touchMove", [{x:a.x-dx,y:a.y-dy,id:1},{x:b.x+dx,y:b.y+dy,id:2}]);
      await touch("touchEnd", []);
      await waitFor(host, `${cameraScale} > ${beforePinch * 1.12}`);
      assert.equal(await host.evaluate(center(home)), true, origins);
    }
  } finally {await host?.cleanup(); await site.close();}
});

/** Read actual hosted output, with support for earlier release fixtures stored as ZIP files. */
async function nativeSiteFiles() {
  const bytes = new Map();
  const directory = process.env.KPLEX_NATIVE_PUBLICATION_DIR;
  if (directory) {
    const manifest = await readFile(join(directory, "publication.json"));
    bytes.set("publication.json", manifest);
    for (const {path} of JSON.parse(manifest).resources) {
      assert(isPublicationPath(path), "Only exported resource paths may be read");
      bytes.set(path, await readFile(join(directory, path)));
    }
    return bytes;
  }
  const zip = await readFile(process.env.KPLEX_NATIVE_PUBLICATION_ZIP);
  for (let at = 0; at + 30 <= zip.length && zip.readUInt32LE(at) === 0x04034b50;) {
    assert.equal(zip.readUInt16LE(at + 8), 0, "production archive uses ZIP store entries");
    const size = zip.readUInt32LE(at + 18), length = zip.readUInt16LE(at + 26), extra = zip.readUInt16LE(at + 28);
    const begin = at + 30 + length + extra, end = begin + size;
    assert(end <= zip.length);
    const path = zip.toString("utf8", at + 30, at + 30 + length);
    assert(!bytes.has(path));
    bytes.set(path, zip.subarray(begin, end));
    at = end;
  }
  return bytes;
}

test("the exact site exported by Obsidian works at a nested static URL",
  {skip: !(process.env.KPLEX_NATIVE_PUBLICATION_DIR || process.env.KPLEX_NATIVE_PUBLICATION_ZIP)}, async () => {
  const bytes = await nativeSiteFiles();
  const manifest = JSON.parse(bytes.get("publication.json"));
  assert.equal(manifest.version, 2);
  for (const {path, sha256: hash} of manifest.resources) assert.equal(sha256(bytes.get(path)), hash);
  const site = await publicationSite();
  site.files.clear();
  for (const [path, bytesForPath] of bytes) site.files.set(path, bytesForPath);
  let browser;
  try {
    browser = await chromiumHarness("window.sourceModules = {};");
    await browser.command("Page.navigate", {url: `${site.url}${prefix}`});
    await waitFor(browser, center(manifest.entry));
    const helpDrawing = manifest.nodes.find(node => node.title === "Excalidraw integration");
    if (helpDrawing) {
      await browser.command("Page.navigate", {url: `${site.url}${prefix}?node=${helpDrawing.id}`});
      const scopedText = `${selectors.content} svg text[font-family*="-font-"]`;
      await waitFor(browser, `${center(helpDrawing.id)} && !!${find(scopedText)}`);
      const fonts = await browser.evaluate(`(async () => {
        const text = ${find(scopedText)};
        const family = text.getAttribute("font-family").split(",")[0];
        const loaded = await document.fonts.load("16px " + family, text.textContent);
        const indented = [...document.querySelectorAll(${JSON.stringify(scopedText)})].filter(text => /^ +\\S/.test(text.textContent));
        return {family, loaded: loaded.map(font => font.status), applied: getComputedStyle(text).fontFamily.includes(family),
          indentation: indented.map(text => ({indent: text.textContent.match(/^ +/)[0].length, whitespace: getComputedStyle(text).whiteSpace}))};
      })()`);
      assert(fonts.applied && fonts.loaded.includes("loaded"), JSON.stringify(fonts));
      assert(fonts.indentation.length && fonts.indentation.every(row => row.indent > 0 && row.whitespace === "pre"), JSON.stringify(fonts));
      if (manifest.colorMode === "both") {
        const next = await browser.evaluate(`getComputedStyle(${find(".kplex-publication")}).colorScheme === "dark" ? "light" : "dark"`);
        const label = next === "dark" ? "Dark" : "Light";
        await chooseToolbarTheme(browser, label);
        await waitFor(browser, `${find(themeTrigger)}.getAttribute("aria-label") === "Color theme (${label})"`);
        const note = bytes.get(notePath(helpDrawing.id)).toString("utf8");
        if (note.includes('data-publication-drawing-mode="light"') && note.includes('data-publication-drawing-mode="dark"')) {
          await waitFor(browser, `!!${find(`${selectors.content} figure[data-publication-drawing-mode="${next}"] svg`)}`);
          assert.equal(await browser.evaluate(`document.querySelectorAll("${selectors.content} figure[data-publication-drawing-mode]").length`), 1);
        }
      }
      return;
    }
    const guide = manifest.nodes.find(node => node.title === "Guide");
    await waitFor(browser, `!!${find(`${selectors.content} a[href*="${guide.id}"]`)}`);
    await click(browser, `${selectors.content} a[href*="${guide.id}"]`);
    await waitFor(browser, `${center(guide.id)} && ${bodyContains("Published guide text")}`);
    const drawing = manifest.nodes.find(node => node.kind === "drawing" && node.title.startsWith("Publication diagram"));
    if (drawing) {
      assert(drawing.asset);
      await browser.command("Page.navigate", {url: `${site.url}${prefix}?node=${drawing.id}`});
      await waitFor(browser, `${center(drawing.id)} && !!${find(`${selectors.content} svg a`)}`);
      await browser.evaluate(`${find(`${selectors.content} svg a`)}.focus()`);
      await press(browser, "Enter", "Enter", 13);
      await waitFor(browser, `${center(guide.id)} && location.hash === '#h-guide'`);
    }
    const twoSided = manifest.nodes.find(node => node.title === "Two-sided drawing");
    if (twoSided) {
      await browser.command("Page.navigate", {url: `${site.url}${prefix}?node=${twoSided.id}`});
      await waitFor(browser, `${center(twoSided.id)} && ${bodyContains("Two-sided Markdown marker.")}`);
      const view = `${selectors.content} figure[data-publication-width="176"] svg`;
      await waitFor(browser, `!!${find(view)}`);
      assert.equal(await browser.evaluate(`getComputedStyle(${find(view)}.parentElement).getPropertyValue('--kplex-published-drawing-width').trim()`), "176px");
      assert.equal(await browser.evaluate(`Array.from(${find(selectors.content)}.querySelectorAll('figure svg')).length`), 7);
    }
  } finally {
    await browser?.cleanup();
    await site.close();
  }
});

test("the exact offline HTML exported by Obsidian works directly from disk",
  {skip: !process.env.KPLEX_NATIVE_OFFLINE_PUBLICATION}, async () => {
  const host = await chromiumHarness("window.sourceModules = {};");
  try {
    await host.command("Network.enable");
    await host.command("Network.setBlockedURLs", {urls: ["http://*", "https://*"]});
    await host.command("Page.navigate", {url: pathToFileURL(process.env.KPLEX_NATIVE_OFFLINE_PUBLICATION).href});
    await waitFor(host, `${bodyContains("Welcome")} && location.protocol === 'file:'`);
    const guide = `${selectors.content} a[href^="#node="]`;
    await click(host, guide);
    await waitFor(host, bodyContains("Published guide text"));
  } finally {
    await host.cleanup();
  }
});

test("the exact offline folder exported by Obsidian opens with its separate notes and assets",
  {skip: !process.env.KPLEX_NATIVE_OFFLINE_FOLDER_PUBLICATION}, async () => {
  const directory = process.env.KPLEX_NATIVE_OFFLINE_FOLDER_PUBLICATION;
  const manifest = JSON.parse(await readFile(join(directory, "publication.json"), "utf8"));
  for (const {path, sha256: checksum} of manifest.resources) {
    assert(isPublicationPath(path));
    assert.equal(sha256(await readFile(join(directory, path))), checksum);
  }
  const host = await chromiumHarness("window.sourceModules = {};");
  try {
    await host.command("Network.enable");
    await host.command("Network.setBlockedURLs", {urls: ["http://*", "https://*"]});
    await host.command("Page.navigate", {url: pathToFileURL(join(directory, "index.html")).href});
    await waitFor(host, `${bodyContains("Welcome")} && location.protocol === 'file:'`);
    await waitFor(host, `Array.from(document.querySelectorAll(${JSON.stringify(`${selectors.content} img`)})).some(image => image.naturalWidth > 0 && image.src.startsWith('blob:'))`);
    await click(host, `${selectors.content} a[href^="#node="]`);
    await waitFor(host, bodyContains("Published guide text"));
  } finally {
    await host.cleanup();
  }
});

test("the published reader adapts its child grid, Sidecar and controls to the available space", async () => {
  const site = await publicationSite("responsive", "both", [home, map, other], undefined, {dock: "left"});
  const visual = process.env.KPLEX_BROWSER_VISUAL_EVIDENCE === "true" ? createValidationRun("responsive-reader-visual") : null;
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setEmulatedMedia", {features: [{name: "prefers-color-scheme", value: "light"}]});
    const resize = width => host.command("Emulation.setDeviceMetricsOverride",
      {width, height: 760, deviceScaleFactor: 1, mobile: width < 600});
    await resize(1440);
    await host.command("Page.navigate", {url: site.url + prefix});
    await waitFor(host, bodyContains("Introduction"));
    await host.evaluate(`window.responsiveNote = ${find(selectors.content)}.firstElementChild`);

    const columnCount = `(() => {
      const positions = [...document.querySelectorAll(".kplex-role-child")].map(node => parseFloat(node.style.top));
      const firstRow = Math.min(...positions);
      return positions.filter(top => Math.abs(top - firstRow) < 1).length;
    })()`;
    for (const [width, columns, dock] of [[1440, 5, "left"], [680, 3, "bottom"], [390, 2, "bottom"], [320, 1, "bottom"], [1440, 5, "left"]]) {
      await resize(width);
      await host.command("Emulation.setTouchEmulationEnabled", {enabled: width < 600});
      await waitFor(host, `${columnCount} === ${columns} && !!${find(`[data-sidecar-dock="${dock}"]`)}`);
      const layout = await host.evaluate(`(() => {
        const controls = [...document.querySelectorAll(".kplex-publication-icon-control")];
        const viewportWidth = document.documentElement.clientWidth;
        const search = document.querySelector('.kplex-search-shell input').getBoundingClientRect();
        return {
          noHorizontalOverflow: document.documentElement.scrollWidth <= viewportWidth,
          inside: controls.every(control => {const rect = control.getBoundingClientRect();return rect.left >= 0 && rect.right <= viewportWidth;}),
          icons: controls.every(control => control.ariaLabel && control.title && control.querySelector("svg") && control.textContent === ""),
          buttonWidth: controls[0].offsetWidth,
          searchWidth: search.width,
          noteRetained: window.responsiveNote === ${find(selectors.content)}.firstElementChild,
        };
      })()`);
      assert(layout.noHorizontalOverflow && layout.inside && layout.icons && layout.noteRetained, JSON.stringify(layout));
      assert.equal(layout.buttonWidth, width < 600 ? 44 : 32);
      assert(layout.searchWidth > 200, JSON.stringify(layout));
      if (width === 390) {
        await waitFor(host, `(() => {
          const viewport = ${find(".kplex-publication-viewport")}.getBoundingClientRect();
          const controls = ${find(".kplex-publication-camera-actions")}.getBoundingClientRect();
          return [...document.querySelectorAll(".kplex-role-child")].every(node => {
            const rect = node.getBoundingClientRect();
            return rect.top >= viewport.top && rect.bottom <= controls.top;
          });
        })()`);
      }
      if (visual && (width === 390 || width === 1440)) await writeFile(join(visual.directory, `reader-${width}.png`),
        Buffer.from((await host.command("Page.captureScreenshot", {format: "png"})).data, "base64"));
    }

    await resize(390);
    await waitFor(host, `!!${find('[data-sidecar-dock="bottom"]')}`);
    await host.command("Emulation.setTouchEmulationEnabled", {enabled: true});
    const touch = await host.evaluate(`(() => {
      const {x, y, width, height} = ${find(brandTrigger)}.getBoundingClientRect();
      return {x: x + width / 2, y: y + height / 2};
    })()`);
    await host.command("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [touch]});
    await host.command("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
    await waitFor(host, `${find(brandMenu)}?.querySelectorAll("a").length === 5`);
    assert(await host.evaluate(`(() => {
      const bounds = ${find(brandMenu)}.getBoundingClientRect();
      return bounds.left >= 0 && bounds.right <= innerWidth && bounds.bottom <= innerHeight;
    })()`));
    await press(host, "Escape", "Escape", 27);
    await waitFor(host, `!${find(brandMenu)}`);
    await click(host, 'button[aria-label="Graph options"]');
    await host.evaluate(`${canvasSubmenuTrigger("Sidecar")}.click()`);
    assert.deepEqual(await host.evaluate(`[...${find('[role="menu"][aria-label="Sidecar"]')}.querySelectorAll('button')]
      .map(button => button.textContent.replace(/^✓/, ''))`), ["Hide", "Bottom"]);
    assert.equal(await host.evaluate(`${find('[role="menu"][aria-label="Sidecar"] [aria-checked="true"]')}.textContent`), "✓Bottom");
    await press(host, "Escape", "Escape", 27);
    await press(host, "Escape", "Escape", 27);
    const trigger = find(themeTrigger);
    await host.evaluate(`${trigger}.focus()`);
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, `!!${find(themeMenu)} && document.activeElement.textContent.endsWith("Auto")`);
    await press(host, "ArrowUp", "ArrowUp", 38);
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, `${trigger}.ariaLabel === "Color theme (Dark)" && document.activeElement === ${trigger} && ${bodyContains("dark drawing")}`);
    await chooseToolbarTheme(host, "Auto");
    await waitFor(host, `${trigger}.ariaLabel === "Color theme (Auto)" && ${bodyContains("light drawing")}`);
  } finally {
    await host?.cleanup();
    await site.close();
    if (visual) {visual.complete(); console.log(`Visual evidence ${visual.directory}`);}
  }
});

test("a pinned production reader navigates, searches and renders only admitted static resources", async () => {
  const site = await publicationSite();
  const visual = process.env.KPLEX_BROWSER_VISUAL_EVIDENCE === "true" ? createValidationRun("publish-reader-visual") : null;
  const capture = async (host, filename) => {
    if (visual) await writeFile(join(visual.directory, filename), Buffer.from((await host.command("Page.captureScreenshot", {format: "png"})).data, "base64"));
  };
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Emulation.setDeviceMetricsOverride", {width: 1200, height: 800, deviceScaleFactor: 1, mobile: false});
    await host.command("Emulation.setEmulatedMedia", {features: [{name: "prefers-color-scheme", value: "light"}]});
    await host.command("Page.navigate", {url: `${site.url}/`});
    await waitFor(host, center(home));
    await host.command("Page.navigate", {url: `${site.url}${prefix}`});
    await waitFor(host, `${center(home)} && ${bodyContains("Introduction")} && location.pathname === ${JSON.stringify(prefix)}`);
    await waitFor(host, `${find('img[alt="Verified media"]')}?.src.startsWith('blob:')`);
    await waitFor(host, `${find(`${selectors.content} a[download]`)}?.href.startsWith('blob:')`);
    assert.equal(await host.evaluate(`${find('img[alt="Outside"]')}?.getAttribute('src') ?? null`), null);
    assert.equal(await host.evaluate("window.publicNoteScriptRan ?? false"), false);
    assert.equal(await host.evaluate(`${find('a[onclick]')} === null`), true);
    assert.equal(site.requests.includes("data/search.json"), false);
    await waitFor(host, `getComputedStyle(${find(".kplex-publication")}).backgroundColor === 'rgb(250, 241, 243)'`);
    assert.deepEqual(await cardAppearance(host, home), {fill: "rgb(222, 201, 237)", color: "rgb(55, 36, 62)", gate: 12.6});
    assert.equal(await host.evaluate(`getComputedStyle(${find("[data-publication-center]")}).fontSize`), "15.84px");
    assert.equal((await cardAppearance(host, map)).gate, 9.45);
    assert.deepEqual(await cardAppearance(host, other), {fill: "rgb(243, 215, 173)", color: "rgb(114, 77, 40)", gate: 8.4});
    const styledEdge = find('.kplex-edge-visible[stroke="#aa4488"]');
    assert.equal(await host.evaluate(`${styledEdge}?.getAttribute('stroke-width')`), "2.4");
    assert.match(await host.evaluate(`${styledEdge}?.getAttribute('marker-start')`), /-triangle\)$/);
    assert.equal(await host.evaluate(`${styledEdge}?.getAttribute('marker-end')`), null);
    const compatibleEdge = find('.kplex-edge-visible[stroke="#5522ee"]');
    assert.match(await host.evaluate(`${compatibleEdge}?.getAttribute('marker-start')`), /-arrow\)$/);
    assert.equal(await host.evaluate(`${compatibleEdge}?.getAttribute('marker-end')`), null);
    assert.match(await host.evaluate(`${find(".kplex-publication-status")}.textContent`), /display limit/);
    await capture(host, "wide-light.png");

    await host.evaluate(`${find(`${selectors.content} svg a`)}.focus()`);
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, `${center(map)} && ${bodyContains("shared topology")} && location.hash === '#h-projection'`);
    assert.equal(await host.evaluate("document.activeElement.textContent"), "Atlas");
    assert.deepEqual(await cardAppearance(host, home), {fill: "rgb(171, 217, 235)", color: "rgb(55, 36, 62)", gate: 8.4});
    assert.deepEqual(await cardAppearance(host, other), {fill: "rgb(210, 217, 242)", color: "rgb(114, 77, 40)", gate: 8.925});
    assert.match(await host.evaluate(`${find('.kplex-edge[data-publication-source="attention"] .kplex-edge-visible')}?.getAttribute('marker-end')`), /-bar\)$/);
    await host.evaluate("history.back()");
    await waitFor(host, `${center(home)} && ${bodyContains("Introduction")}`);
    await host.evaluate("history.forward()");
    await waitFor(host, `${center(map)} && ${bodyContains("shared topology")}`);
    await host.evaluate("window.readerBeforeReload = true");
    await host.command("Page.reload");
    await waitFor(host, `!window.readerBeforeReload && ${center(map)} && ${bodyContains("shared topology")}`);
    assert.equal(await host.evaluate("location.hash"), "#h-projection");
    await click(host, '[aria-label="History back"]');
    await waitFor(host, center(home));
    await click(host, '[aria-label="History forward"]');
    await waitFor(host, center(map));

    const search = '[aria-label="Find note"]';
    const address = ".kplex-publication-address input";
    await type(host, address, "Atlas");
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, "document.querySelectorAll('.kplex-publication-address-matches button').length === 2");
    await click(host, ".kplex-publication-address-matches li:last-child button");
    await waitFor(host, `${center(other)} && ${bodyContains("separate public thought")}`);
    await type(host, search, "Cartography");
    await waitFor(host, `${find(".kplex-search-result")}?.textContent.includes('Atlas')`);
    await press(host, "Enter", "Enter", 13);
    await waitFor(host, center(map));
    assert.equal(site.requests.includes("data/search.json"), false);
    await click(host, 'button[aria-pressed="false"]');
    await waitFor(host, "!document.querySelector('.kplex-publication-search-options [role=status]')");
    await type(host, search, "rareword");
    await waitFor(host, `${find(".kplex-search-result")}?.textContent.includes('rareword')`);
    assert.equal(site.requests.filter(path => path === "data/search.json").length, 1);

    await host.command("Emulation.setDeviceMetricsOverride", {width: 390, height: 750, deviceScaleFactor: 1, mobile: true});
    await host.command("Emulation.setEmulatedMedia", {features: [{name: "prefers-color-scheme", value: "dark"}]});
    await waitFor(host, `!!${find('[data-sidecar-dock="bottom"]')} && getComputedStyle(${find(".kplex-publication")}).backgroundColor === 'rgb(33, 19, 30)'`);
    await host.evaluate(`${find('[aria-label="Find note"]')}.blur()`);
    await capture(host, "narrow-dark.png");
    const layout = await host.evaluate(`(() => {const side=${find(selectors.sidecar)}.getBoundingClientRect();const graph=${find(".kplex-publication-viewport")}.getBoundingClientRect();return {sideTop:side.top,graphBottom:graph.bottom,pageWidth: document.documentElement.scrollWidth}})()`);
    assert(layout.sideTop + 0.5 >= layout.graphBottom && layout.pageWidth <= 390, JSON.stringify(layout));
    await click(host, 'button[aria-label="Close Sidecar"]');
    await waitFor(host, `${find(selectors.sidecar)} === null && document.activeElement.getAttribute('aria-label') === 'Show Sidecar'`);
    await click(host, 'button[aria-expanded="false"][aria-controls]');
    await waitFor(host, bodyContains("shared topology"));
  } finally {
    await host?.cleanup(); await site.close();
    if (visual) {visual.complete(); console.log(`Visual evidence ${visual.directory}`);}
  }
});

test("stale notes, bad checksums and embedded mounts cannot affect another reader", async () => {
  const site = await publicationSite();
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Page.navigate", {url: `${site.url}${prefix}?node=${map}`});
    await waitFor(host, `${center(map)} && ${bodyContains("shared topology")}`);
    site.pause.set(notePath(home), 500);
    await click(host, `${selectors.content} a`);
    await waitFor(host, center(home));
    await type(host, ".kplex-publication-address input", other);
    await click(host, ".kplex-publication-address button[type=submit]");
    await waitFor(host, `${center(other)} && ${bodyContains("separate public thought")}`);
    await new Promise(resolve => setTimeout(resolve, 550));
    assert.equal(await host.evaluate(bodyContains("Introduction")), false);

    const original = site.files.get(notePath(map));
    site.files.set(notePath(map), Buffer.alloc(original.length, 65));
    await type(host, ".kplex-publication-address input", map);
    await click(host, ".kplex-publication-address button[type=submit]");
    await waitFor(host, `${find(`${selectors.sidecar} [role=alert]`)}?.textContent.includes('Could not open this note')`);
    assert.equal(await host.evaluate(`${find(selectors.content)}.childElementCount`), 0);
    site.files.set(notePath(map), original);
    await click(host, `${selectors.sidecar} [role=alert] button`);
    await waitFor(host, bodyContains("shared topology"));

    const standaloneURL = await host.evaluate("location.href");
    await host.evaluate(`(async () => {
      const publicationUrl=new URL('./publication.json',location.href);
      const manifest=await(await fetch(publicationUrl)).json();
      const {mountCompass}=await import('./runtime/compass.js');
      const left=document.createElement('div'),right=document.createElement('div');
      left.id='embedded-left';right.id='embedded-right';document.body.append(left,right);
      window.embeddedLeft=mountCompass(left,manifest,{publicationUrl});
      window.embeddedRight=mountCompass(right,{...manifest,entry:'${other}'},{publicationUrl});
    })()`);
    await waitFor(host, `${center(home, "#embedded-left")} && ${center(other, "#embedded-right")}`);
    await click(host, `#embedded-left [data-publication-node="${map}"]`);
    await waitFor(host, `${center(map, "#embedded-left")} && ${center(other, "#embedded-right")}`);
    assert.equal(await host.evaluate("location.href"), standaloneURL);
    assert.equal(await host.evaluate(`(() => {try {window.embeddedLeft.update({version:2});} catch {return ${center(map, "#embedded-left")}} return false;})()`), true);
    await host.evaluate("window.embeddedLeft.dispose(); window.embeddedRight.dispose()");
    assert.equal(await host.evaluate("document.getElementById('embedded-left').childElementCount + document.getElementById('embedded-right').childElementCount"), 0);
  } finally {await host?.cleanup(); await site.close();}
});

const scaleEnabled = process.env.KPLEX_PUBLISH_SCALE === "true";

test("static reader remains usable for a 3,000-note publication and reports dense overflow", {skip: !scaleEnabled}, async () => {
  const run = createValidationRun("publish-reader-scale");
  const report = {completed: false};
  let site, host;
  try {
    const nodeCount = 3000, denseCount = 240, regionMaximum = 80;
    const nodes = Array.from({length: nodeCount}, (_, index) => ({
      id: `43fe67a0-0c67-4d68-bf0a-${String(index).padStart(12, "0")}`,
      title: `Reader note ${String(index).padStart(4, "0")}`,
      kind: "document",
    }));
    const tokens = nodes.map((_, index) => `focus${String(index).padStart(4, "0")}`);
    const fileText = nodes.map(({id}, index) => ({id, text: `Scale test discussion ${tokens[index]}, sample approved published text.`}));
    const notes = fileText.map(({id, text}) => ({path: notePath(id), bytes: new TextEncoder().encode(`<p>${text}</p>`)}));
    const relations = [];
    for (const node of nodes.slice(1, denseCount + 1)) {
      relations.push({source: nodes[0].id, target: node.id, role: "left", relationType: 1, direction: 1},
        {source: node.id, target: nodes[0].id, role: "right", relationType: 1, direction: 2});
    }
    for (let index = 1; index < nodes.length - 1; index++) {
      relations.push({source: nodes[index].id, target: nodes[index + 1].id, role: "next", relationType: 1, direction: 1},
        {source: nodes[index + 1].id, target: nodes[index].id, role: "previous", relationType: 1, direction: 2});
    }
    Object.assign(report, {nodeCount, relationCount: relations.length, denseCount, regionMaximum, revision: "real built runtime and site assembler"});
    const pack = await builtPack();
    const startAssembly = performance.now();
    const bundle = await assemblePublicationSite({id: publicationId, title: "Reader scale fixture", entry: nodes[0].id, nodes, relations,
      appearance: {maximum: regionMaximum}}, notes, pack, {
      digest: async bytes => sha256(bytes), current: () => true, signal: new AbortController().signal, search: fileText,
    });
    report.assemblyMs = performance.now() - startAssembly;
    site = await serveSite(bundle.files);
    report.bytes = {manifest: site.files.get("publication.json").length, search: site.files.get("data/search.json").length,
      publication: bundle.files.reduce((total, file) => total + file.bytes.byteLength, 0)};
    host = await chromiumHarness("window.sourceModules = {};");
    report.browser = (await host.command("Browser.getVersion")).product;
    await host.command("Performance.enable");
    const first = nodes[0].id;
    const cold = [];
    for (const path of ["/", prefix]) {
      const start = performance.now();
      await host.command("Page.navigate", {url: `${site.url}${path}`});
      await waitFor(host, `location.pathname === ${JSON.stringify(path)} && ${center(first)} && ${bodyContains(tokens[0])}`, 30_000);
      cold.push({path, usableMs: performance.now() - start});
    }
    report.cold = cold;
    await waitFor(host, `${find(".kplex-publication-status")}?.textContent.includes('display limit')`, 30_000);
    const dense = await host.evaluate(`(() => {
      const center = document.querySelector('[data-publication-center]');
      return {gate: Number(center.querySelector('.gate-wrap-left .kplex-gate-count')?.textContent),
        cards: document.querySelectorAll('[data-publication-node]').length,
        lateralCards: document.querySelectorAll('[data-publication-strip-scroll="left"] [data-publication-node]').length,
        directEdges: document.querySelectorAll('.kplex-edge[data-publication-source="attention"]').length};
    })()`);
    assert.equal(dense.gate, denseCount);
    assert.equal(dense.lateralCards, regionMaximum);
    assert(dense.directEdges > 0 && dense.directEdges < dense.lateralCards);
    assert(dense.cards > regionMaximum && dense.cards < denseCount + 1);
    report.dense = dense;
    report.heapAfterReadyBytes = (await host.command("Performance.getMetrics")).metrics.find(metric => metric.name === "JSHeapUsedSize")?.value;
    assert.equal(site.requests.includes("data/search.json"), false);
    const address = ".kplex-publication-address input", search = '[aria-label="Find note"]';
    const samples = Array.from({length: 20}, (_, index) => 300 + index * 128);
    const navigation = [], titleSearch = [], textSearch = [];
    for (const index of samples) {
      const start = performance.now();
      await type(host, address, nodes[index].id);
      await press(host, "Enter", "Enter", 13);
      await waitFor(host, `${center(nodes[index].id)} && ${bodyContains(tokens[index])}`, 30_000);
      navigation.push(performance.now() - start);
    }
    for (const index of samples) {
      const query = nodes[index].title;
      const start = performance.now();
      await type(host, search, query);
      await waitFor(host, `${find(".kplex-search-result")}?.textContent.trim() === ${JSON.stringify(query)}`, 30_000);
      titleSearch.push(performance.now() - start);
    }
    assert.equal(site.requests.includes("data/search.json"), false);
    const startText = performance.now();
    await click(host, 'button[aria-pressed="false"]');
    for (const index of samples) {
      const term = tokens[index];
      const start = performance.now();
      await type(host, search, term);
      await waitFor(host, `${find(".kplex-search-result small")}?.textContent.includes(${JSON.stringify(term)})`, 30_000);
      textSearch.push(performance.now() - start);
      if (index === samples[0]) report.firstFullTextResultMs = performance.now() - startText;
    }
    assert.equal(site.requests.filter(path => path === "data/search.json").length, 1);
    const percentiles = times => {
      const sorted = [...times].sort((left, right) => left - right);
      return {samples: times, p50: sorted[Math.ceil(times.length * 0.5) - 1], p95: sorted[Math.ceil(times.length * 0.95) - 1]};
    };
    report.timings = {navigation: percentiles(navigation), titleSearch: percentiles(titleSearch), textSearch: percentiles(textSearch.slice(1))};
    report.heapAfterInteractionsBytes = (await host.command("Performance.getMetrics")).metrics.find(metric => metric.name === "JSHeapUsedSize")?.value;
    report.timingMethod = "Local loopback, end to end from test action to observed DOM, including Chromium automation and polling overhead. Full-text warm samples exclude the initial index load.";
    report.completed = true;
  } catch (error) {
    report.error = String(error);
    throw error;
  } finally {
    try {
      await host?.cleanup(); await site?.close();
      await writeFile(join(run.directory, "reader-scale.json"), JSON.stringify(report, null, 2) + "\n");
      console.log(`Scale evidence ${run.directory}`);
    } finally {run.complete();}
  }
});
