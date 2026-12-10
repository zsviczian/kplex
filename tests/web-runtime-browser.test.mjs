import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile, readdir} from "node:fs/promises";
import {createServer} from "node:http";
import test from "node:test";
import {runInNewContext} from "node:vm";
import {join} from "node:path";
import {readWebBuild} from "../scripts/webRuntimeCheckout.mjs";
import {readBuildRelease} from "../scripts/releaseMetadata.mjs";
import {browserBundle, chromiumHarness} from "./support/browserTypeScript.mjs";
import {latestRuntimeReaderUrl, publicationShell, readRuntimePack, offlineRuntimePath, WEB_RUNTIME_PACKAGE_NAME} from "../src/application/publish/runtimePack.ts";

const artifacts = new URL("../dist-web/", import.meta.url);
const web = await readWebBuild();

test("one synthetic publication has the same Compass roles, bounds and connector routes in both hosts", async () => {
  const fixture = JSON.parse(await readFile(join(web.input, "src/web/publication.json"), "utf8"));
  const window = {};
  runInNewContext(await browserBundle([join(web.input, "src/web/publication.ts"), join(web.input, "src/web/scene.ts"), "src/ui/plexViews/classic/layout.ts",
    "src/core/plex/views/classic/projection.ts", "src/core/plex/views/classic/definition.ts", "src/core/plex/nodeGeometry.ts",
    "src/core/plex/connectorGeometry.ts"]), {window});
  const {readPublication, publicationScene, buildScene, projectClassicNeighborhood, CLASSIC_NEIGHBOR_ROLES,
    classicPorts, gateDiameter, connectorGatePoint, edgeGeometry} = window.sourceModules;
  const publication = readPublication(fixture);
  const {cards, edges} = publicationScene(publication, publication.entry);
  const pages = new Map(fixture.nodes.map(({id, title}) => [id, {path: id, name: title, file: {extension: "md"}, styleTags: []}]));
  const neighbours = (page, role) => Array.from(publication.read.relations(page.path, role).items, value => ({
    page: pages.get(value.node.id), role: value.role, relationType: value.relationType, typeDefinition: value.definition, linkDirection: value.direction,
  }));
  const neighborhood = projectClassicNeighborhood(pages.get(fixture.entry), {identity: page => page.path, neighbours,
    sort: rows => rows.sort((a, b) => publication.read.compare(publication.read.node(a.page.path), publication.read.node(b.page.path)))}, 100, true);
  const index = {titleFor: page => page.name, neighbours,
    visibleRelationshipsWithin: (source, targets) => CLASSIC_NEIGHBOR_ROLES.flatMap(role => neighbours(source, role)).filter(row => targets.has(row.page.path))};
  // Match the standalone presentation with the native depth-one profile and no expanded strips.
  const settings = {compactingFactor: 2, horizontalCompactingFactor: 2, compactView: false, minLinkLength: 18,
    graphDepth: 1, maxItemCount: 100, parentColumns: 2, childColumns: 5, siblingRelativeSize: 85,
    parentMaxHeight: 300, childMaxHeight: 400, friendMaxHeight: 350, siblingMaxHeight: 250, baseFontSize: 12.4,
    wrapNodeLabels: false, propertyFontSize: 10, baseNodeStyle: {fontSize: 20, gateRadius: 5, strokeWidth: 1},
    centralNodeStyle: {fontSize: 30}, siblingNodeStyle: {fontSize: 15}, tagStyleList: [], tagNodeStyles: {},
    hierarchyLinkStyles: {}, baseLinkStyle: {showLabel: true, endArrowHead: "arrow"}};
  const native = buildScene(neighborhood, index, settings, false, undefined, true, undefined, false, false);
  const comparable = value => JSON.parse(JSON.stringify(value));
  assert.deepEqual(comparable(cards.map(({node, role, bounds: {x,y,width,height}, gateSize}) => [node.id, role, x, y, width, height, gateSize])),
    comparable(native.nodes.map(({page, role, x, y, width, height, style}) => [page.path, role, x, y, width, height, gateDiameter(style)])));
  const browserCards = new Map(cards.map(card => [card.id, card]));
  const nativeCards = new Map(native.nodes.map(card => [card.page.path, card]));
  const routes = native.edges.map(({sourcePath, targetPath, role, typeDefinition}) => {
    const source = nativeCards.get(sourcePath), target = nativeCards.get(targetPath), ports = classicPorts(role);
    const route = edgeGeometry(connectorGatePoint(source, ports.source, gateDiameter(source.style)),
      connectorGatePoint(target, ports.target, gateDiameter(target.style)), ports.source, ports.target, "bezier");
    return [sourcePath, targetPath, typeDefinition ?? null, route.d];
  });
  assert.deepEqual(comparable(edges.map(edge => [browserCards.get(edge.source).node.id, browserCards.get(edge.target).node.id, edge.label, edge.route.d]).sort()),
    comparable(routes.sort()));
});

async function localPublication(packFiles) {
  const files = packFiles ?? new Map((await readdir(artifacts)).map(name => [name, new URL(name, artifacts)]));
  const types = {html: "text/html", js: "text/javascript", css: "text/css", json: "application/json"};
  const server = createServer(async (request, response) => {
    const path = new URL(request.url, "http://localhost").pathname;
    const name = path.replace(/^\/(?:notes\/fieldwork\/)?/, "") || "index.html";
    if (!files.has(name)) return void response.writeHead(404).end();
    response.setHeader("Content-Type", types[name.split(".").at(-1)] ?? "text/plain");
    const file = files.get(name);
    response.end(file instanceof URL ? await readFile(file) : file);
  });
  await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
  return {url: `http://127.0.0.1:${server.address().port}`, close: () => new Promise(resolve => server.close(resolve))};
}

test("published Elastic Canvas supports temporary card dragging, expansion, hiding and reset", async () => {
  const {version} = await readBuildRelease(new URL("../", import.meta.url), process.env.KPLEX_RELEASE_TAG);
  const raw = JSON.parse(await readFile(new URL(`kplex-web-runtime-${version}.json`, artifacts), "utf8"));
  const entry = "10000000-0000-4000-8000-000000000001";
  const neighbor = "10000000-0000-4000-8000-000000000002";
  const next = "10000000-0000-4000-8000-000000000003";
  const secondHop = "10000000-0000-4000-8000-000000000004";
  const thirdHop = "10000000-0000-4000-8000-000000000005";
  const canvas = "20000000-0000-4000-8000-000000000001";
  const files = new Map(raw.files.map(({path, text}) => [path, text]));
  const nodes = [entry, neighbor, next, secondHop, thirdHop];
  const resources = nodes.map(id => {
    const path = `notes/${id}.html`, text = "<p>Public fixture.</p>";
    files.set(path, text);
    return {path, bytes: Buffer.byteLength(text), sha256: createHash("sha256").update(text).digest("hex")};
  });
  files.set("index.html", publicationShell());
  files.set("publication.json", JSON.stringify({version: 2, runtimeVersion: raw.version, id: "30000000-0000-4000-8000-000000000001",
    title: "Test publication", entry, fullText: false, resources,
    canvasDefaults: {view: "elastic", canvas, sidecar: false},
    nodes: nodes.map((id, index) => ({id, title: index ? `Neighbor ${index}` : "A longer label without clipping",
      kind: "document", style: {maxLabelLength: 100, maxWidth: 370}})),
    relations: [{source: entry, target: next, role: "child", relationType: 1, direction: 1}],
    canvases: [{id: canvas, title: "Elastic", entry: "one",
      cards: [{id: "one", node: entry, x: -290, y: -70, width: 100, height: 75},
        {id: "two", node: neighbor, x: -70, y: -20, width: 100, height: 75},
        {id: "three", node: secondHop, x: 120, y: 65},
        {id: "four", node: thirdHop, x: 310, y: 105}],
      edges: [{id: "wire", from: "one", to: "two", toEnd: "arrow"}, {id: "wire-two", from: "two", to: "three"},
        {id: "wire-three", from: "three", to: "four"}]}],
  }));
  const site = await localPublication(files);
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Page.addScriptToEvaluateOnNewDocument", {source: "window.addEventListener('error', event => {window.readerTestError = event.message})"});
    await host.command("Page.navigate", {url: site.url});
    const node = "document.querySelector('[data-publication-occurrence=one]')";
    const path = "document.querySelector('[data-publication-elastic-edge=wire] path').getAttribute('d')";
    await waitFor(host, `Boolean(${node})`).catch(async error => {
      const state = await host.evaluate("({text:document.body?.textContent?.slice(0,300),error:window.readerTestError})");
      throw new Error(JSON.stringify(state), {cause: error});
    });
    const start = await host.evaluate(`(() => {const node = ${node};
      return {left: node.style.left, height: parseFloat(node.style.height),
        label: node.textContent, shadow: getComputedStyle(node).boxShadow};})()`);
    assert(start.height < 40);
    assert(start.label.includes("A longer label without clipping"));
    assert.notEqual(start.shadow, "none");
    const mouse = (type, x, y, buttons, modifiers) =>
      host.command("Input.dispatchMouseEvent", {type, x, y, button: "left", buttons, modifiers, clickCount: 1});
    const card = id => `document.querySelector('[data-publication-occurrence=${id}]')`;
    const ids = ["one", "two", "three", "four"];
    const positions = () => host.evaluate(`[${ids.map(id => `[${card(id)}.offsetLeft, ${card(id)}.offsetTop]`).join(",")}]`);
    const drag = async (modifiers, dx, dy, count) => {
      const before = await positions();
      const {x, y, wire} = await host.evaluate(`(() => {const box = ${node}.getBoundingClientRect();
        return {x: box.x + box.width / 2, y: box.y + box.height / 2, wire: ${path}};})()`);
      await mouse("mousePressed", x, y, 1, modifiers);
      await mouse("mouseMoved", x + dx, y + dy, 1, modifiers);
      await waitFor(host, `${ids.slice(0, count).map(id => `Boolean(${card(id)}.style.translate)`).join(" && ")}
        && ${path} !== ${JSON.stringify(wire)}`);
      assert.deepEqual(await positions(), before, "Preview leaves committed positions intact");
      for (const id of ids.slice(count)) assert.equal(await host.evaluate(`${card(id)}.style.translate`), "");
      await mouse("mouseReleased", x + dx, y + dy, 0, modifiers);
      await waitFor(host, `${node}.offsetLeft !== ${before[0][0]} && !${node}.style.translate`);
      const after = await positions();
      const [anchorX, anchorY] = [after[0][0] - before[0][0], after[0][1] - before[0][1]];
      for (const [index, [px, py]] of after.entries()) {
        if (index >= count) assert.deepEqual(after[index], before[index]);
        else {
          assert(Math.abs(px - before[index][0] - anchorX) <= 1);
          assert(Math.abs(py - before[index][1] - anchorY) <= 1);
        }
      }
      assert.equal(await host.evaluate(`${node}.getAttribute('aria-current')`), "true");
    };
    await drag(0, 40, 30, 1);
    await drag(8, -31, -15, 2);
    await drag(8 | 2, 35, -22, 3);
    await drag(8 | 4, -26, 20, 3);
    await host.evaluate("document.querySelector('[data-publication-expand-card=one]').click()");
    await waitFor(host, `Boolean(document.querySelector('[data-publication-node="${next}"]'))`);
    await host.evaluate(`document.querySelector('[data-publication-occurrence=two] + [data-publication-card-controls] [aria-haspopup=menu]').click()`);
    await waitFor(host, "[...document.querySelectorAll('[role=menuitem]')].some(item => item.textContent.includes('Hide card'))");
    await host.evaluate("[...document.querySelectorAll('[role=menuitem]')].find(item => item.textContent.includes('Hide card')).click()");
    await waitFor(host, "!document.querySelector('[data-publication-occurrence=two]')");
    await host.evaluate("document.querySelector('button[aria-label=\"Graph options\"]').click()");
    await waitFor(host, "[...document.querySelectorAll('[role=menuitem]')].some(item => item.textContent.includes('Reset canvas layout'))");
    await host.evaluate("[...document.querySelectorAll('[role=menuitem]')].find(item => item.textContent.includes('Reset canvas layout')).click()");
    await waitFor(host, `${node}.style.left === ${JSON.stringify(start.left)} && Boolean(document.querySelector('[data-publication-occurrence=two]'))
      && !document.querySelector('[data-publication-node="${next}"]')`);
  } finally {
    await host?.cleanup();
    await site.close();
  }
});

test("the versioned runtime pack yields a working local static site at root and nested paths", async () => {
  const {version, baseVersion} = await readBuildRelease(new URL("../", import.meta.url), process.env.KPLEX_RELEASE_TAG);
  const encoded = await readFile(new URL(`kplex-web-runtime-${version}.json`, artifacts), "utf8");
  const raw = JSON.parse(encoded);
  const hash = async bytes => createHash("sha256").update(bytes).digest("hex");
  const pack = await readRuntimePack(raw, hash);
  assert.deepEqual(pack, raw);
  assert.equal(pack.offlineFolder, true);
  await assert.rejects(() => readRuntimePack({...raw, files: raw.files.filter(({path}) => path !== offlineRuntimePath)}, hash),
    {reason: "format"});
  const later = await readRuntimePack({...raw, version: "999.0.0"}, hash);
  assert.equal(later.version, "999.0.0");
  for (const bad of [
    {...raw, files: raw.files.slice(1)},
    {...raw, files: [...raw.files, {...raw.files[0], path: "runtime/../outside.js"}]},
    {...raw, files: [...raw.files, {...raw.files[0], path: raw.files[0].path.toUpperCase()}]},
    {...raw, files: [{...raw.files[0], text: `${raw.files[0].text}a`}, ...raw.files.slice(1)]},
    {...raw, schema: 2},
  ]) await assert.rejects(() => readRuntimePack(bad, hash));
  const npm = new URL("npm/", artifacts);
  const packageManifest = JSON.parse(await readFile(new URL("package.json", npm), "utf8"));
  assert.equal(packageManifest.name, WEB_RUNTIME_PACKAGE_NAME);
  assert.equal(packageManifest.version, web.webRuntimeVersion);
  assert.equal(pack.version, baseVersion, "The publication format keeps a numeric runtime version");
  assert.equal(packageManifest.exports["."], "./compass.js");
  assert.equal(packageManifest.jsdelivr, packageManifest.unpkg);
  assert.equal(await readFile(new URL("runtime-pack.json", npm), "utf8"), encoded);
  for (const {path, text} of pack.files) {
    assert.equal(await readFile(new URL(path.replace(/^runtime\//, ""), npm), "utf8"), text);
  }
  const files = new Map(pack.files.map(({path, text}) => [path, text]));
  files.set("index.html", publicationShell());
  files.set("publication.json", await readFile(new URL("publication.json", artifacts), "utf8"));
  const site = await localPublication(files);
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    for (const path of ["/", "/notes/fieldwork/"]) {
      await host.command("Page.navigate", {url: `${site.url}${path}`});
      await waitFor(host, `${JSON.stringify(`${site.url}${path}`)} === location.href && document.querySelector('[data-publication-center]')?.dataset.publicationNode === 'n1'`);
      assert.equal(await host.evaluate("document.querySelector('link[rel=stylesheet]').href"), `${site.url}${path}runtime/compass.css`);
    }
  } finally {
    await host?.cleanup();
    await site.close();
  }
});

test("the self-contained CDN entry opens an earlier publication and applies its own styles", async () => {
  const id = "39dd0b40-6990-41e1-b2e4-a4911cfe3d00";
  const manifest = {version: 2, runtimeVersion: "0.4.5", id, title: "Earlier publication", entry: id,
    fullText: false, nodes: [{id, title: "Earlier thought", kind: "tag"}], relations: [], resources: []};
  const shell = publicationShell("", true).replace(` ${latestRuntimeReaderUrl}`, "").replace(latestRuntimeReaderUrl, "./cdn.js");
  const site = await localPublication(new Map([["index.html", shell], ["publication.json", JSON.stringify(manifest)],
    ["cdn.js", new URL("npm/cdn.js", artifacts)]]));
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Page.navigate", {url: `${site.url}/notes/fieldwork/`});
    await waitFor(host, `document.querySelector('[data-publication-center]')?.dataset.publicationNode === '${id}'`);
    assert.equal(await host.evaluate("getComputedStyle(document.querySelector('[data-publication-center]')).position"), "absolute");
    assert.deepEqual(await host.evaluate("performance.getEntriesByType('resource').map(e => new URL(e.name).pathname.split('/').pop()).filter(name => name !== 'favicon.ico').sort()"),
      ["cdn.js", "publication.json"]);
    assert.match(await host.evaluate("document.querySelector('head link[rel=icon]').href"), /^data:image\/svg\+xml,/);
  } finally {
    await host?.cleanup();
    await site.close();
  }
});

test("the CDN reader opens without constructable stylesheets and themes an attachment download", async () => {
  const id = "39dd0b40-6990-41e1-b2e4-a4911cfe3d00";
  const media = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAScY42YAAAAASUVORK5CYII=", "base64");
  const sha256 = createHash("sha256").update(media).digest("hex");
  const asset = `assets/${sha256}.png`;
  const manifest = {version: 2, runtimeVersion: "0.4.5", id, title: "Earlier publication", entry: id,
    fullText: false, nodes: [{id, title: "Map attachment", kind: "attachment", asset}], relations: [],
    resources: [{path: asset, bytes: media.byteLength, sha256}]};
  const shell = publicationShell("", true).replace(` ${latestRuntimeReaderUrl}`, "")
    .replace(latestRuntimeReaderUrl, "./cdn.js")
    .replace('<script type="module"', '<script src="./legacy.js"></script><script type="module"');
  const site = await localPublication(new Map([
    ["index.html", shell], ["publication.json", JSON.stringify(manifest)], [asset, media],
    ["cdn.js", new URL("npm/cdn.js", artifacts)],
    ["legacy.js", 'Object.defineProperty(window, "CSSStyleSheet", {value: undefined});'],
  ]));
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Page.navigate", {url: site.url});
    const selector = ".kplex-publication-note-content a[download]";
    await waitFor(host, `document.querySelector(${JSON.stringify(selector)})?.href.startsWith("blob:")`);
    assert.equal(await host.evaluate("typeof CSSStyleSheet"), "undefined");
    const link = await host.evaluate(`(() => {
      const link = document.querySelector(${JSON.stringify(selector)});
      link.parentElement.style.setProperty("--kplex-reader-link", "rgb(50, 60, 70)");
      return {color: getComputedStyle(link).color, name: link.download};
    })()`);
    assert.deepEqual(link, {color: "rgb(50, 60, 70)", name: asset.slice("assets/".length)});
  } finally {
    await host?.cleanup();
    await site.close();
  }
});

async function waitFor(host, expression) {
  const deadline = Date.now() + 10_000;
  for (;;) {
    try {
      const value = await host.evaluate(expression);
      if (value) return value;
    } catch (error) {
      if (!/Execution context|Cannot find context/.test(String(error))) throw error;
    }
    if (Date.now() >= deadline) throw new Error(`Publication did not settle: ${expression}`);
    await new Promise(resolve => setTimeout(resolve, 30));
  }
}

test("standalone Compass loads its artifacts over HTTP and interacts with shared paint", async () => {
  const site = await localPublication();
  let host;
  try {
    host = await chromiumHarness("window.sourceModules = {};");
    await host.command("Page.navigate", {url: `${site.url}/notes/fieldwork/`});
    const center = selector => `document.querySelector('${selector || "[data-kplex-demo]"} [data-publication-center]')?.dataset.publicationNode`;
    assert.equal(await waitFor(host, center()), "n1");
    assert.match(await host.evaluate("document.querySelector('head link[rel=icon]').href"), /^data:image\/svg\+xml,/);
    const geometry = await host.evaluate(`(() => {
      const cards = [...document.querySelectorAll('[data-publication-node]')];
      const group = document.querySelector('[data-publication-source="attention"]');
      const path = group.querySelector('.kplex-edge-visible');
      const source = document.querySelector('[data-publication-center]');
      const target = cards.find(card => card.dataset.publicationOccurrence === group.dataset.publicationTarget);
      const point = distance => path.getPointAtLength(distance).matrixTransform(path.getScreenCTM());
      const error = (p, gate) => {const rect=gate.getBoundingClientRect();return Math.hypot(rect.x+rect.width/2-p.x,rect.y+rect.height/2-p.y)};
      return {roles: cards.map(card => card.className), labels: Array.from(document.querySelectorAll('.kplex-edge-label'), label => label.textContent),
        font: getComputedStyle(source).fontSize, size: source.getBoundingClientRect().width,
        sourceError: Math.min(...Array.from(source.querySelectorAll('[data-kplex-gate]'), gate => error(point(0), gate))),
        targetError: Math.min(...Array.from(target.querySelectorAll('[data-kplex-gate]'), gate => error(point(path.getTotalLength()), gate)))};
    })()`);
    assert.deepEqual(geometry.roles, ["center", "parent", "child", "child", "left", "right", "sibling", "sibling"].map(role => `kplex-thought kplex-role-${role}`));
    assert(geometry.labels.includes("Survey") && geometry.labels.includes("Sample"));
    assert.equal(geometry.font, "21.6px");
    assert(geometry.size > 50 && geometry.sourceError < 1 && geometry.targetError < 1, JSON.stringify(geometry));

    const click = async selector => {
      const point = await host.evaluate(`(() => { const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return {x:r.x+r.width/2,y:r.y+r.height/2}; })()`);
      for (const type of ["mousePressed", "mouseReleased"]) await host.command("Input.dispatchMouseEvent", {type,...point,button:"left",clickCount:1});
    };
    await click('[data-publication-node="n4"]');
    await waitFor(host, `${center()} === 'n4'`);
    await click('[aria-label="History back"]');
    await waitFor(host, `${center()} === 'n1'`);
    await click('[aria-label="History forward"]');
    await waitFor(host, `${center()} === 'n4'`);
    await host.evaluate(`document.querySelector('[data-publication-center]').focus()`);
    for (const type of ["keyDown", "keyUp"]) await host.command("Input.dispatchKeyEvent", {type,key:"ArrowDown",code:"ArrowDown",windowsVirtualKeyCode:40});
    assert.equal(await host.evaluate("document.activeElement.dataset.publicationNode"), "n7");
    for (const type of ["keyDown", "keyUp"]) await host.command("Input.dispatchKeyEvent", {type,key:"Enter",code:"Enter",windowsVirtualKeyCode:13});
    await waitFor(host, `${center()} === 'n7' && document.activeElement.dataset.publicationNode === 'n7'`);

    const transform = "document.querySelector('.kplex-camera').style.transform";
    const before = await host.evaluate(transform);
    await click('[aria-label="Zoom in"]');
    assert.notEqual(await host.evaluate(transform), before);
    const viewport = await host.evaluate(`(() => {const r=document.querySelector('.kplex-publication-viewport').getBoundingClientRect();return {x:r.x+30,y:r.y+30};})()`);
    const zoomed = await host.evaluate(transform);
    for (const [type,offset] of [["mousePressed",0],["mouseMoved",16],["mouseMoved",42],["mouseReleased",42]]) {
      await host.command("Input.dispatchMouseEvent", {type,x:viewport.x+offset,y:viewport.y+offset,button:"left",buttons:type === "mouseReleased" ? 0 : 1,clickCount:1});
    }
    assert.notEqual(await host.evaluate(transform), zoomed);
    await click('[aria-label="Fit graph"]');
    assert.equal(await host.evaluate(transform), before);
    await host.command("Input.dispatchMouseEvent", {type:"mouseWheel",...viewport,deltaX:0,deltaY:-70});
    await waitFor(host, `${transform} !== ${JSON.stringify(before)}`);
    await click('[aria-label="Fit graph"]');

    await host.command("Emulation.setDeviceMetricsOverride", {width:375,height:700,deviceScaleFactor:2,mobile:true});
    await host.command("Emulation.setTouchEmulationEnabled", {enabled:true,maxTouchPoints:2});
    assert(await waitFor(host, "document.documentElement.clientWidth===375 && document.documentElement.scrollWidth===375"));
    const small = await host.evaluate(transform);
    for (const [type,offset] of [["touchStart",0],["touchMove",10],["touchMove",34],["touchEnd",null]]) {
      await host.command("Input.dispatchTouchEvent", {type,touchPoints: offset===null?[]:[{id:1,x:100-offset,y:180},{id:2,x:210+offset,y:180}]});
    }
    assert.notEqual(await host.evaluate(transform), small);
    assert.equal(await host.evaluate(center()), "n7");

    await host.command("Page.navigate", {url: `${site.url}/`});
    assert.equal(await waitFor(host, `${center()} === 'n1'`), true);
    const mounts = await host.evaluate(`(async () => {
      const {mountCompass}=await import('./compass.js');
      const fixture=await (await fetch('./publication.json')).json();
      const first=document.body.appendChild(document.createElement('div'));first.id='first';
      const second=document.body.appendChild(document.createElement('div'));second.id='second';
      window.firstMount=mountCompass(first,fixture);window.secondMount=mountCompass(second,{...fixture,entry:'n4'});
      const errors=[];
      for (const bad of [{...fixture,version:2},{...fixture,entry:'missing'},{...fixture,nodes:fixture.nodes.slice(0,7)}]) {
        try{window.firstMount.update(bad);}catch(error){errors.push(error.message);}
      }
      window.fixture=fixture;
      return errors;
    })()`);
    assert.deepEqual(mounts, ["Unsupported publication fixture version", "Missing publication entry node", "Missing publication relationship endpoint"]);
    assert.equal(await waitFor(host, center("#first")), "n1");
    assert.equal(await waitFor(host, center("#second")), "n4");
    assert.equal(await host.evaluate("new Set(Array.from(document.querySelectorAll('marker'),marker=>marker.id)).size"), 12);
    assert.equal(await host.evaluate(`(() => {const outside=document.body.appendChild(document.createElement('div'));outside.className='kplex-thought';const position=getComputedStyle(outside).position;outside.remove();return position;})()`), "static");
    await host.evaluate(`firstMount.update({...fixture, entry:'n5', nodes:fixture.nodes.map(node => node.id==='n5' ? {...node,title:'New survey'} : node).concat(Array.from({length:5000},(_,i)=>({id:'synthetic-'+i,title:'Synthetic '+i})))})`);
    await waitFor(host, `${center("#first")} === 'n5' && document.querySelector('#first .kplex-publication-note h2')?.textContent === 'New survey'`);
    assert.equal(await host.evaluate(center("#second")), "n4");
    await host.evaluate("firstMount.dispose();firstMount.dispose()");
    assert.equal(await host.evaluate("document.querySelector('#first').childElementCount"), 0);
    assert.equal(await host.evaluate(center("#second")), "n4");
  } finally {
    try { await host?.cleanup(); } finally { await site.close(); }
  }
});
