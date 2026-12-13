/**
 * Exact-build desktop acceptance for Elastic Canvas native handoff, editing hints and file conflicts.
 * Run after staging build:local in the explicit Small vault. Uses real Obsidian UI,
 * the public Vault port and trusted renderer input. Reports and captures stay private.
 */
import assert from "node:assert/strict";
import {createHash, randomUUID} from "node:crypto";
import {copyFileSync, existsSync, readFileSync, realpathSync, writeFileSync} from "node:fs";
import {homedir} from "node:os";
import {join, resolve} from "node:path";
import {setTimeout as delay} from "node:timers/promises";
import {fileURLToPath} from "node:url";
import {createValidationRun} from "../../validationArtifacts.mjs";
import {acquireHostLock} from "./hostLock.mjs";
import {obsidianCliExecutable, spawnNativeSync} from "./processTools.mjs";
import {validateTarget} from "./runner.mjs";
import {runElasticVaultReload} from "./elasticCanvasReload.mjs";

const projectRoot = fileURLToPath(new URL("../../..", import.meta.url));
const vaultName = process.env.KPLEX_TEST_VAULT_NAME;
assert.equal(vaultName, "kplex-test-small", "The Elastic native lane requires the prepared Small vault");
const target = validateTarget({
  vaultName, vaultPath: process.env.KPLEX_TEST_VAULT_PATH, configDir: process.env.KPLEX_TEST_CONFIG_DIR,
});
const userData = process.env.KPLEX_OBSIDIAN_USER_DATA ?? (process.platform === "win32"
  ? join(process.env.APPDATA, "obsidian") : process.platform === "darwin"
    ? join(homedir(), "Library", "Application Support", "obsidian")
    : join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), "obsidian"));
const controllerKey = "__kplexElasticAcceptance349";
const fixtureName = "__kplex_elastic_349_" + randomUUID().slice(0, 10);
const artifacts = ["main.js", "manifest.json", "styles.css"];
const scale = process.argv.includes("--scale");
const handoffOnly = process.argv.includes("--handoff-only");
const webEditorOnly = process.argv.includes("--web-editor");
const bookmarksAndProfile = process.argv.includes("--bookmarks-and-profile");
const textCards = process.argv.includes("--text-cards");
const saveMenu = process.argv.includes("--save-menu");
const textSizing = process.argv.includes("--text-sizing");
const source = resolve(process.env.KPLEX_ELASTIC_ARTIFACTS ?? join(projectRoot, "dist"));
const lock = acquireHostLock({userDataPath: userData});
let run;
let started = false;
let settingsBefore;
let enablementBefore;
let beforeHashes;
let stageBackup;
const snapshots = {settings: join(target.pluginDir, "data.json"), enablement: join(target.config, "community-plugins.json")};
const report = {status: "running", node: process.version, os: process.platform, fixture: fixtureName,
  mode: textSizing ? "text-sizing" : saveMenu ? "save-menu" : textCards ? "text-cards" : scale ? "scale" : webEditorOnly ? "web-editor"
    : bookmarksAndProfile ? "bookmarks-and-profile" : handoffOnly ? "handoff-only" : "handoff-and-gestures"};

/** Execute only against the verified selected vault and report native transport errors. */
function cli(command, ...args) {
  const result = spawnNativeSync(obsidianCliExecutable(), ["vault=" + vaultName, command, ...args], {
    encoding: "utf8", timeout: 20000, maxBuffer: 8 * 1024 * 1024, killSignal: "SIGKILL",
  });
  const output = result.stdout?.trim() ?? "";
  if (result.error || result.status !== 0 || /^(?:Error:|=> (?:Error|TypeError):)/mu.test(output)) {
    throw Error(result.error?.message ?? (output || result.stderr || "Native CLI exited with " + result.status));
  }
  return output;
}

/** One JSON result is emitted by every outer controller expression. */
function evaluate(code) {
  return JSON.parse(cli("eval", "code=" + code).replace(/^=>\s*/u, ""));
}

/** Check the staged artifact bytes independently of renderer registration. */
function hashes(directory) {
  return Object.fromEntries(artifacts.map(name => [
    name, createHash("sha256").update(readFileSync(join(directory, name))).digest("hex"),
  ]));
}

/** Poll one bounded condition without blocking the native renderer or changing its clocks. */
async function until(get, message, timeout = 120000) {
  const end = Date.now() + timeout;
  do {
    const value = get();
    if (value) return value;
    await delay(240);
  } while (Date.now() < end);
  throw Error(message);
}

/** Run only against the installed production view and fixture-owned native leaves/files.
 * Inspect the actual hint strip during native card editing and captured gate gestures. */
async function nativeAcceptance(key, name, captureDir, runScale, fileHandoffOnly, runWebEditor, runBookmarksAndProfile,
  runTextCards, runSaveMenu, runTextSizing) {
  const controller = {phase: "preflight", cases: [], done: false, cancelled: false, draftOwners: new Map()};
  window[key] = controller;
  const p = app.plugins.plugins["k-plex"];
  const workspace = app.workspace;
  const baselineLeaf = workspace.getMostRecentLeaf();
  const originalSettings = structuredClone(p.settings);
  const win = require("@electron/remote").getCurrentWindow();
  const root = () => host?.view.contentEl.querySelector(".kplex-app");
  const session = () => host?.view.documentSession.elastic;
  const translator = (id, values) => p.translator(id, values);
  const wait = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const owned = [];
  const rendererErrors = [];
  const onRendererError = event => {
    if (rendererErrors.length < 8) rendererErrors.push(String(event.message));
  };
  window.addEventListener("error", onRendererError);
  let folder;
  let host;
  let native;
  let intercepted;
  let previousBounds;

  /** Narrow assertions name failing public behavior instead of exposing arbitrary vault contents. */
  const check = (condition, message) => { if (!condition) throw Error(message); };
  /** Observe actual product settlement and cancel promptly on owner request. */
  const ready = async (predicate, message, duration = 10000) => {
    const deadline = Date.now() + duration;
    do {
      check(!controller.cancelled, "Native Elastic scenario cancelled");
      const value = await predicate();
      if (value) return value;
      await wait(35);
    } while (Date.now() < deadline);
    throw Error(message);
  };

  /** Focus only the selected disposable window and wait for its content owner. */
  async function focus(leaf) {
    await workspace.revealLeaf(leaf);
    workspace.setActiveLeaf(leaf, {focus: true});
    if (require("@electron/remote").process.platform === "darwin") require("@electron/remote").app.focus({steal: true});
    win.show();
    win.focus();
    win.webContents.focus();
    await ready(() => win.isFocused() && window.document.hasFocus(), "Disposable native window did not focus");
  }

  /** Group fixtures with an actual main workspace tab, never an active native sidebar. */
  async function createCanvasTestTab() {
    let mainLeaf;
    let width = 0;
    workspace.iterateRootLeaves(leaf => {
      const current = leaf.view.containerEl.getBoundingClientRect().width;
      if (current > width) {mainLeaf = leaf; width = current;}
    });
    check(mainLeaf, "No visible main Obsidian workspace tab can anchor this fixture");
    await focus(mainLeaf);
    const leaf = workspace.getLeaf("tab");
    let inMainWorkspace = false;
    workspace.iterateRootLeaves(candidate => {if (candidate === leaf) inMainWorkspace = true;});
    check(inMainWorkspace, "The fixture tab opened outside the main Obsidian workspace");
    return leaf;
  }

  /** Find usable body paint even when a native tooltip or corner control covers the midpoint. */
  function hitPoint(element) {
    if (!element) return undefined;
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height) return undefined;
    for (const [a, b] of [[.5, .5], [.35, .4], [.65, .4], [.35, .65], [.65, .65]]) {
      const x = Math.round(box.left + box.width * a), y = Math.round(box.top + box.height * b);
      if (element.contains(element.ownerDocument.elementFromPoint(x, y))) return {x, y};
    }
    return undefined;
  }

  /** Send input only when the exact native surface owns the hit target. */
  function point(element) {
    const hit = hitPoint(element);
    check(hit, "Native target is hidden or covered: " + String(element.className)
      + " activeHost=" + String(workspace.activeLeaf === host) + " viewport=" + root()?.clientWidth + "x" + root()?.clientHeight);
    return hit;
  }

  /** Send a real mouse event through the owning renderer, rather than calling an interaction handler. */
  const mouse = (type, where, clickCount = 1, modifiers = []) =>
    win.webContents.sendInputEvent({type, ...where, button: "left", clickCount, modifiers});
  /** Follow an item that repositions during layout without restarting its stationary hover delay. */
  async function hoverUntil(element, matches, message) {
    let previous;
    await ready(() => {
      const current = hitPoint(element);
      if (!current) return false;
      if (current.x !== previous?.x || current.y !== previous?.y) {
        mouse("mouseMove", current);
        previous = current;
        return false;
      }
      return element.matches(":hover") && matches();
    }, message);
  }
  /** Verify trusted click delivery on the selected control. */
  async function click(element, at) {
    const where = at ?? point(element);
    let trusted = false;
    const listen = event => {trusted = event.isTrusted;};
    element.addEventListener("click", listen, {once: true, capture: true});
    try {
      mouse("mouseMove", where);
      await wait(35);
      const settled = at ?? point(element);
      mouse("mouseDown", settled);
      await wait(20);
      mouse("mouseUp", settled);
      await ready(() => trusted, "No trusted click delivered");
    } finally { element.removeEventListener("click", listen, true); }
  }

  /** Preserve real native click counts so React receives the browser's trusted dblclick. */
  async function doubleClick(element, where = point(element)) {
    let trusted = false;
    const listen = event => {trusted = event.isTrusted;};
    element.addEventListener("dblclick", listen, {once: true, capture: true});
    try {
      mouse("mouseMove", where);
      for (const count of [1, 2]) {
        mouse("mouseDown", where, count);
        await wait(20);
        mouse("mouseUp", where, count);
        await wait(25);
      }
      await ready(() => trusted, "No trusted double-click delivered");
    } finally { element.removeEventListener("dblclick", listen, true); }
  }

  /** Sample several actual release positions without simulating a React pointer event. */
  async function drag(element, dx, dy, beforeRelease, modifiers = []) {
    const at = point(element);
    const gateName = element.getAttribute("data-kplex-gate");
    const cardPath = element.closest("[data-kplex-path]")?.getAttribute("data-kplex-path");
    let pointerDown = false, pointerUp = false;
    const listenDown = event => {
      const target = event.target;
      pointerDown = event.isTrusted && (element.contains(target) || Boolean(gateName
        && target.closest('[data-kplex-gate="' + gateName + '"]')
        && target.closest("[data-kplex-path]")?.getAttribute("data-kplex-path") === cardPath));
    };
    const listenUp = event => {pointerUp = event.isTrusted;};
    window.document.addEventListener("pointerdown", listenDown, {once: true, capture: true});
    window.document.addEventListener("pointerup", listenUp, {once: true, capture: true});
    try {
      mouse("mouseMove", at);
      await wait(35);
      mouse("mouseDown", at, 1, modifiers);
      await wait(35);
      for (let step = 1; step <= 7; step++) {
        win.webContents.sendInputEvent({type: "mouseMove", x: at.x + Math.round(dx * step / 7),
          y: at.y + Math.round(dy * step / 7), modifiers: ["leftbuttondown", ...modifiers]});
        await wait(15);
      }
      const observed = beforeRelease?.(at);
      mouse("mouseUp", {x: at.x + dx, y: at.y + dy}, 1, modifiers);
      await ready(() => pointerDown && pointerUp, "Trusted Canvas drag did not reach the expected target (down="
        + pointerDown + ", up=" + pointerUp + ")");
      return observed;
    } finally {
      window.document.removeEventListener("pointerdown", listenDown, true);
      window.document.removeEventListener("pointerup", listenUp, true);
    }
  }

  /** Dispatch the native command registration used by the command palette. */
  function command(id) {
    const fullId = "k-plex:" + id;
    check(app.commands.commands[fullId], "K-Plex command is not published: " + id);
    return app.commands.executeCommandById(fullId);
  }

  /** Use localized button labels and the existing shared modal shell. */
  function modalButton(id, selector = "button") {
    const label = translator(id);
    return [...window.document.querySelectorAll(".modal-container .kplex-modal " + selector)]
      .find(button => button.getAttribute("aria-label") === label || button.textContent.trim() === label);
  }

  /** Find the real Obsidian checkbox row independently of language and classes on its icon. */
  function rememberToggle() {
    const label = translator("elastic.remember");
    const rows = window.document.querySelectorAll(".modal-container .kplex-modal .setting-item");
    const row = [...rows].find(element => element.querySelector(".setting-item-name")?.textContent === label);
    return row?.querySelector(".checkbox-container");
  }

  /** Read the current exact testing card, never a similarly named card in another workspace leaf. */
  const elasticNode = path => [...(root()?.querySelectorAll("[data-kplex-spatial-id]") ?? [])]
    .find(element => element.dataset.kplexPath === path && element.getBoundingClientRect().width > 0);
  /** A closed modal can still cover the card during its native exit animation. */
  const hittableCard = path => {
    const card = elasticNode(path);
    return hitPoint(card) ? card : undefined;
  };
  /** Use the graph's ordinary Fit control when a resized split left the card outside the current camera. */
  async function revealCard(path) {
    const visible = hittableCard(path);
    if (visible) return visible;
    const fit = await ready(() => [...root().querySelectorAll(".kplex-zoom-controls button")]
      .find(button => button.getAttribute("aria-label") === translator("graph.fitGraph") && hitPoint(button)),
    "Shared Fit button missing or covered in the main workspace");
    await click(fit);
    return await ready(() => hittableCard(path), "K-Plex card missing or covered after Fit");
  }

  /** Ordinary acceptance only observes the existing core capability. The isolated web-editor
   * lane can change it temporarily and records the last step even if the native CLI stalls. */
  async function verifyWebEditors(toggleCore) {
    const video = "https://www.youtube.com/watch?v=QH2-TGUlwu4", web = "http://127.0.0.1:9/elastic-smoke";
    const viewer = app.internalPlugins.plugins.webviewer, viewerWasEnabled = viewer.enabled;
    const stages = [];
    /** Leave one bounded diagnostic receipt outside the vault when probing an application transition. */
    const stage = name => {
      controller.phase = name;
      if (toggleCore) {
        stages.push(name);
        require("node:fs").writeFileSync(require("node:path").join(captureDir, "web-editor-steps.json"), JSON.stringify(stages));
      }
    };
    const editorButton = url => elasticNode(url)?.querySelector(".kplex-thought-corner-action");
    const attention = host.view.documentSession.centerPath;
    try {
      stage("add off-attention web cards");
      const position = session().visibleMembers().find(member => member.nodeId === attention)?.position ?? {x: 0, y: 0};
      session().admitUrl(video, {x: position.x - 170, y: position.y + 105});
      session().admitUrl(web, {x: position.x + 185, y: position.y + 105});
      if (toggleCore && viewer.enabled) await viewer.disable(false);
      if (toggleCore) p.index.notifyPresentation();
      await ready(() => elasticNode(video) && elasticNode(web), "Elastic Canvas did not display both web cards");
      check(editorButton(video) && !editorButton(video).disabled && !elasticNode(video).classList.contains("is-selected"),
        "The YouTube editor icon is unavailable off attention");
      check(Boolean(editorButton(web) && !editorButton(web).disabled) === p.canOpenUrlInWebViewer(web),
        "The generic editor icon disagrees with Web Viewer availability");
      if (toggleCore) {
        stage("enable the native Web Viewer");
        await viewer.enable(false);
        stage("refresh web editor availability");
        p.index.notifyPresentation();
        await ready(() => p.canOpenUrlInWebViewer(web) && editorButton(web) && !editorButton(web).disabled,
          "Enabling the native Web Viewer did not make the generic URL editor available");
        await revealCard(web);
        stage("open the inline generic URL guest");
        await click(await ready(() => hitPoint(editorButton(web)) && editorButton(web), "Web editor icon is obscured"));
        await ready(() => host.view.documentSession.plexView.editors.bindings.some(binding => binding.target.path === web)
          && root().querySelector(".kplex-central-editor-overlay webview")?.getAttribute("src") === web,
          "The off-attention web card did not open its inline guest");
        check(host.view.documentSession.centerPath === attention, "Opening the URL editor stole the canvas attention");
        stage("close the inline generic URL guest");
        const close = await ready(() => [...root().querySelectorAll(".kplex-central-editor-overlay button")].find(button =>
          button.textContent.trim() === translator("app.useNormalCentralNode") && hitPoint(button)), "No reachable inline-editor Close control");
        await click(close);
        await ready(() => !host.view.documentSession.plexView.editors.bindings.length, "Closing the URL editor did not retire its binding");
      }
    } finally {
      if (toggleCore) {
        stage("restore Web Viewer enablement");
        if (viewerWasEnabled && !viewer.enabled) await viewer.enable(false);
        if (!viewerWasEnabled && viewer.enabled) await viewer.disable(false);
        p.index.notifyPresentation();
      }
    }
    controller.cases.push({id: "off-attention-url-editors", youtubeButton: true, nativeWebViewerToggled: toggleCore, nativeWebGuestOpened: toggleCore});
  }
  /** Select the real native file card by its fixture heading. */
  const nativeNode = title => [...(native?.view.containerEl.querySelectorAll(".canvas-node") ?? [])]
    .find(element => element.textContent.includes(title) && element.getBoundingClientRect().width > 0);

  /** Use the installed settings queue for an isolated fixture preference. */
  async function setField(field, value) {
    await p.updateCanvasViewConfiguration("elastic", {field}, {kind: "set", value});
    await p.settingsWriteQueue;
  }

  /** Open the same saved file in its own real native tab, including while K-Plex keeps a draft. */
  async function openNative(file) {
    native = workspace.getLeaf("tab");
    await native.openFile(file, {active: true});
    await focus(native);
    check(native.view.getViewType() === "canvas" && native.getViewState().state.file === file.path, "The exact saved native Canvas did not open");
  }

  /** Close only the fixture's native tab, then verify the re-admitted K-Plex editor. */
  async function closeNative() {
    native?.detach();
    native = undefined;
    await focus(host);
    await ready(() => !session().nativeOpen && !session().locked, "Elastic editor stayed locked after native close", 15000);
  }

  /** Observe the standard card rectangle in an actual on-disk read. */
  async function geometry(file, notePath) {
    const json = JSON.parse(await app.vault.read(file));
    const card = json.nodes.find(item => item.type === "file" && item.file === notePath);
    check(card, "Expected file-backed standard Canvas card missing");
    return [card.x, card.y];
  }

  /** Collect separate source counters without logging any vault links or note contents. */
  function work() {
    const semantic = p.index.getSemanticPreparationDiagnostics();
    const source = p.index.sourceAcquisition.getActivityCounters();
    return {fullBuilds: semantic.fullBuilds, scopeRequests: semantic.requested, reads: source.vaultReads, parses: source.parses};
  }

  /** Keep a handle only for this owned tab's recovery record, so test data can be removed later. */
  function retainDraft() {
    const owner = session(), draft = owner?.getIntent().draft;
    if (draft) controller.draftOwners.set(draft, owner);
  }

  /** Capture the actual mounted graph without exposing another tab or vault. */
  async function captureElement(filename, element = root()) {
    const content = element.getBoundingClientRect();
    const image = await win.webContents.capturePage({
      x: Math.max(0, Math.round(content.left)), y: Math.max(0, Math.round(content.top)),
      width: Math.round(content.width), height: Math.round(content.height),
    });
    require("node:fs").writeFileSync(captureDir + "/" + filename, image.toPNG());
  }

  /** Construct valid standard cards with typed Elastic membership owned by this fixture. */
  function scaleCanvas(files, prefix, dense, guide) {
    const heroPositions = [[0, 0], [-230, -115], [-240, 0], [-225, 112], [0, -150], [0, 152],
      [228, -118], [241, 0], [226, 115], [438, 55]];
    const count = files.length;
    const nodes = files.map((file, index) => {
      const first = heroPositions[index];
      const column = (index - heroPositions.length) % 70;
      const row = Math.floor((index - heroPositions.length) / 70);
      const x = first ? first[0] : (column - 35) * 195;
      const y = first ? first[1] : 235 + row * 79;
      const id = prefix + "-" + index;
      const reference = file ? {type: "file", file: file.path} : {type: "link", url: "https://scale.invalid/card/" + index};
      return {id, ...reference, x: x * 2 - 200, y: y * 2 - 150, width: 400, height: 300,
        ...(index && !guide ? {kplex: {parent: prefix + "-0"}} : {})};
    });
    const edges = [];
    /** Build native local links only. Native Canvas interprets their style and direction. */
    function addEdge(from, to, label) {
      edges.push({id: prefix + "-edge-" + edges.length, fromNode: nodes[from].id, toNode: nodes[to].id,
        fromEnd: "none", toEnd: "arrow", ...(label ? {label} : {})});
    }
    for (let index = 1; index < count; index++) {
      addEdge(guide || index <= 9 ? 0 : index - 1, index, guide && index === 1 ? "Interview material" : undefined);
      if (dense && index > 2) {
        addEdge(index - 2, index);
        addEdge(Math.floor(index / 2), index);
        if (index >= 72) addEdge(index - 70, index);
      }
    }
    const ids = nodes.map(node => node.id);
    // A single large discovery branch represents a rigid root movement while
    // every physical endpoint still belongs to the actual Obsidian vault.
    return {nodes, edges, kplex: {view: "elastic", version: 1, id: window.crypto.randomUUID(), scale: 2,
      seeds: guide ? ids : [ids[0]], attention: ids[0],
      frontiers: guide ? [] : [{id: ids[0], active: true, roles: [{role: "child", children: ids.slice(1), complete: true}]}],
      suppressed: [], suppressedEdges: [], hiddenCards: [], hiddenEdges: [], projectedEdges: []}};
  }

  /** Allow only exact newly created file cards and record fixture costs separately. */
  async function growScaleInventory(files, count, maxMs) {
    const start = performance.now();
    const groupSize = 128;
    const disk = require("node:fs/promises"), path = require("node:path");
    const vaultPath = app.vault.adapter.getBasePath();
    const allPaths = [];
    // Fixture provisioning goes through the desktop watcher in batches. The measured
    // opens and saves still resolve real TFiles and use the registered production view.
    for (let first = files.length; first < count; ) {
      check(!controller.cancelled, "Native Elastic scenario cancelled");
      const group = Math.floor((first - 10) / groupSize);
      const dir = folder.path + "/Scale " + group;
      const end = Math.min(count, 10 + (group + 1) * groupSize);
      await disk.mkdir(path.join(vaultPath, dir), {recursive: true});
      const batch = Array.from({length: end - first}, (_, index) => dir + "/Card " + String(first + index).padStart(4, "0") + ".txt");
      const writes = await Promise.allSettled(batch.map(relative =>
        disk.writeFile(path.join(vaultPath, relative), "Synthetic Elastic Canvas scale attachment.\n", {flag: "wx"})));
      const failed = writes.find(result => result.status === "rejected");
      if (failed) throw failed.reason;
      allPaths.push(...batch);
      first = end;
      await wait(35);
    }
    const created = await ready(() => {
      const entries = allPaths.map(relative => app.vault.getFileByPath(relative));
      return entries.every(Boolean) && entries;
    }, "Scale fixture did not become available through the desktop Vault watcher", maxMs);
    files.push(...created);
    return performance.now() - start;
  }

  /** Run one actual open, trusted movement, and committed save against the native view. */
  async function measureScale(files, count, dense) {
    const density = dense ? "dense" : "sparse";
    const prefix = "size-" + count + "-" + density;
    controller.phase = prefix;
    const fixture = scaleCanvas(files.slice(0, count), prefix, dense, false);
    const bytes = JSON.stringify(fixture);
    const file = await app.vault.create(folder.path + "/" + prefix + ".canvas", bytes);
    owned.push(file);
    await ready(() => p.getIndexDiagnosticsStatus().upToDate, "Small indexing did not settle before opening " + prefix, 45000);
    const heap = () => Number.isFinite(window.performance.memory?.usedJSHeapSize)
      ? window.performance.memory.usedJSHeapSize : null;
    const heapBefore = heap();
    const startOpen = performance.now();
    check(await host.view.documentSession.openElasticFile(file), "Registered file opening refused " + prefix);
    const openMs = performance.now() - startOpen;
    const id = fixture.nodes[0].id;
    const card = await ready(() => root()?.querySelector('[data-kplex-spatial-id="' + id + '"]'), "First real rendered card missing for " + prefix);
    const firstMountedMs = performance.now() - startOpen;
    const logical = session().projection().document.members.size;
    const visibleMembers = session().visibleMembers().length;
    const mounted = root().querySelectorAll("[data-kplex-spatial-id]").length;
    const mountedEdges = root().querySelectorAll("[data-kplex-spatial-edge-id]").length;
    check(logical === count && visibleMembers === count && mounted <= 2048 && mounted > 1,
      "Native Elastic projection did not retain the expected logical cards or mounted scene cap");
    const heapAfterOpen = heap();
    const fileBeforeDrag = await app.vault.read(file);
    await ready(() => p.getIndexDiagnosticsStatus().upToDate, "Native graph did not settle after opening " + prefix, 45000);
    const beforeDrag = work();
    const beforePosition = session().member(id).position;
    const untouchedBefore = session().member(fixture.nodes.at(-1).id).position;
    let frameId, lastFrame;
    let previewFrames = 0, previewedNodes = 0;
    const frameGaps = [], previewGaps = [];
    /** Diagnostic frame samples bound observation overhead and finish on mouse release. */
    function sampleFrame(now) {
      if (lastFrame !== undefined && frameGaps.length < 60) frameGaps.push(now - lastFrame);
      lastFrame = now;
      if (card.classList.contains("is-spatial-moving")) {
        if (previewFrames && frameGaps.length) previewGaps.push(frameGaps.at(-1));
        previewFrames++;
        if (!previewedNodes) previewedNodes = root().querySelectorAll("[data-kplex-spatial-id].is-spatial-moving").length;
      }
      frameId = window.requestAnimationFrame(sampleFrame);
    }
    frameId = window.requestAnimationFrame(sampleFrame);
    const dragStart = performance.now();
    try { await drag(card, 25, 16, undefined, ["shift"]); }
    finally { window.cancelAnimationFrame(frameId); }
    await ready(() => session().dirty, "Trusted spatial movement did not publish " + prefix);
    const dragMs = performance.now() - dragStart;
    const afterDrag = work();
    const afterPosition = session().member(id).position;
    const movedAfter = session().member(fixture.nodes.at(-1).id).position;
    check(previewFrames > 0 && previewedNodes > 0 && previewedNodes <= mounted,
      "Owning viewport did not use a bounded spatial drag preview");
    check(root().querySelectorAll(".is-spatial-moving").length === 0, "Drag preview remained mounted after commitment");
    check(afterPosition.x !== beforePosition.x && movedAfter.x !== untouchedBefore.x,
      "A rigid branch gesture failed to move the root and an offscreen movement descendant");
    check(await app.vault.read(file) === fileBeforeDrag, "Pointer movement changed the native file before Save");
    check(afterDrag.fullBuilds === beforeDrag.fullBuilds && afterDrag.scopeRequests === beforeDrag.scopeRequests
      && afterDrag.reads === beforeDrag.reads && afterDrag.parses === beforeDrag.parses,
    "Dragging a cached view admitted source or full semantic work");
    retainDraft();
    const saveStart = performance.now();
    check(command("kplex-save-canvas") !== false, "Named command refused " + prefix);
    await ready(() => !session().dirty && !session().busy, "Saving the scaled Canvas did not settle for " + prefix, 25000);
    const saveMs = performance.now() - saveStart;
    const final = await app.vault.read(file);
    const parsed = JSON.parse(final);
    check(parsed.nodes.length === count && parsed.edges.length === fixture.edges.length, "Saving dropped logical cards or native local edges");
    check(final !== fileBeforeDrag, "The movement did not reach persisted Canvas geometry");
    await ready(() => p.getIndexDiagnosticsStatus().upToDate, "Small indexing did not settle after saving " + prefix, 45000);
    const afterSave = work();
    check(afterSave.fullBuilds === beforeDrag.fullBuilds && afterSave.scopeRequests === beforeDrag.scopeRequests
      && afterSave.reads === beforeDrag.reads && afterSave.parses === beforeDrag.parses,
    "Layout-only save admitted source or full semantic work");
    controller.cases.push({id: prefix, logical, visibleMembers, mounted, mountedEdges,
      references: {files: fixture.nodes.filter(node => node.type === "file").length,
        links: fixture.nodes.filter(node => node.type === "link").length},
      viewport: {width: root().clientWidth, height: root().clientHeight},
      localEdges: parsed.edges.length, bytes: new TextEncoder().encode(final).length,
      openMs, firstMountedMs, dragMs, saveMs,
      frameSamples: frameGaps.length, maxFrameGapMs: frameGaps.length ? Math.max(...frameGaps) : null,
      maxPreviewGapMs: previewGaps.length ? Math.max(...previewGaps) : null,
      previewFrames, previewedNodes, heapBefore, heapAfterOpen, heapAfterSave: heap(), beforeDrag, afterDrag, afterSave});
  }

  /** Exercise the real options against one local connector without changing the saved document or the scale timings. */
  async function checkConnectorRail(guideFile) {
    const saved = await app.vault.read(guideFile);
    const rail = () => root()?.querySelector(".kplex-layout-toggle");
    const path = () => root()?.querySelector('[data-kplex-spatial-edge-id="guide-edge-0"] .kplex-edge-visible');
    /** Compare screen coordinates from actual SVG paint and the relationship gate's native hit target. */
    const gateRoute = () => {
      const line = path(), gate = root()?.querySelector('[data-kplex-spatial-id="guide-0"] [data-kplex-gate="left"]');
      const transform = line?.getScreenCTM();
      if (!transform || !gate) return undefined;
      const rect = gate.getBoundingClientRect(), start = line.getPointAtLength(0).matrixTransform(transform);
      return Math.hypot(start.x - rect.left - rect.width / 2, start.y - rect.top - rect.height / 2) <= 2;
    };
    const curved = () => path()?.getAttribute("d")?.includes(" C ");
    const control = field => root()?.querySelector(`input[data-kplex-control="${field}:[]"]`);
    /** Ensure a trusted click reached the declared field and its saved visual setting. */
    const change = async (field, value) => {
      await click(await ready(() => hitPoint(control(field)) && control(field), "Connector option is not hittable"));
      await ready(() => control(field)?.checked === value, "The connector option did not settle");
      await p.settingsWriteQueue;
    };
    await ready(() => gateRoute() === false && curved() === false, "Center-to-center straight route did not paint");
    await click(await ready(() => hitPoint(rail()) && rail(), "Canvas layout control is not hittable"));
    await change("connectFromGates", true);
    await ready(() => gateRoute() === true && curved() === false, "Straight gate route did not paint");
    await change("curvedConnectors", true);
    await ready(() => gateRoute() === true && curved() === true, "Curved gate route did not paint");
    await change("connectFromGates", false);
    await ready(() => gateRoute() === false && curved() === true, "Curved center route did not paint");
    await change("curvedConnectors", false);
    await click(rail());
    check(await app.vault.read(guideFile) === saved, "A connector presentation edit changed the Canvas file");
    controller.cases.push({id: "guide-native-connector-choices", combinations: 4, savedFileUntouched: true});
  }

  /** Produce a readable actual guide image and verify local edges remain document-only. */
  async function scaleAcceptance() {
    controller.phase = "scale guide and local edge authority";
    const labels = ["Research notebook", "Interview notes", "Field observations", "Reading list", "Working questions",
      "Research plan", "Case studies", "Evidence table", "Discussion draft", "Follow-up ideas"];
    const members = [];
    for (const label of labels) {
      const note = await app.vault.create(folder.path + "/" + label + ".md", "# " + label + "\n\nSynthetic research fixture.\n");
      owned.push(note);
      members.push(note);
    }
    if (!win.isMaximized()) {
      previousBounds = win.getBounds();
      win.maximize();
      await ready(() => win.isMaximized(), "Disposable native window did not maximize");
    }
    await setField("attenuation", 1);
    await setField("connectFromGates", false);
    await setField("curvedConnectors", false);
    p.settings.showAttachments = true;
    p.settings.showDocumentAttachments = true;
    p.settings.showPageNodes = true;
    await p.saveSettings(false, false);
    await p.settingsWriteQueue;
    const guide = scaleCanvas(members, "guide", false, true);
    const guideFile = await app.vault.create(folder.path + "/Research notebook.canvas", JSON.stringify(guide));
    owned.push(guideFile);
    await openNative(guideFile);
    await ready(() => nativeNode(labels[0]) && nativeNode(labels[1]), "Native Canvas did not render both local-edge file cards");
    const [origin, neighbor] = members;
    const ownedText = await Promise.all([app.vault.read(origin), app.vault.read(neighbor)]);
    await ready(() => {
      const outgoing = app.metadataCache.resolvedLinks[guideFile.path];
      return outgoing && outgoing[origin.path] === 1 && outgoing[neighbor.path] === 1;
    }, "Obsidian did not publish Canvas-to-card references", 30000);
    native.detach();
    native = undefined;
    host = workspace.getLeaf("tab");
    await host.setViewState({type: "k-plex-react-view", state: {plexSession: {version: 1, centerPath: origin.path}}, active: true});
    await host.view.waitUntilReady();
    await focus(host);
    check(await host.view.documentSession.openElasticFile(guideFile), "Actual native file opening refused the guide Canvas");
    await ready(() => root()?.querySelectorAll("[data-kplex-spatial-id]").length === members.length
      && root().querySelectorAll("[data-kplex-spatial-edge-id]").length > 0, "K-Plex did not show the actual authored local edges", 30000);
    const fullscreen = root().querySelector('[data-kplex-display-control="fullscreen"]');
    if (fullscreen) await click(fullscreen);
    await click(await ready(() => [...root().querySelectorAll(".kplex-zoom-controls button")]
      .find(button => button.getAttribute("aria-label") === translator("graph.fitGraph")), "Shared Fit button missing"));
    await wait(300);
    await checkConnectorRail(guideFile);
    await captureElement("elastic-research-guide.png");
    if (fullscreen) await click(fullscreen);
    await ready(() => p.getIndexDiagnosticsStatus().upToDate && p.index.get(origin.path) && p.index.get(neighbor.path),
      "Indexing did not settle before the native local-edge assertion", 60000);
    const directLink = Boolean(app.metadataCache.resolvedLinks[origin.path]?.[neighbor.path]
      || app.metadataCache.resolvedLinks[neighbor.path]?.[origin.path]);
    const directEvidence = p.index.state.evidence.between(origin.path, neighbor.path).length;
    const directRelationship = Boolean(p.index.get(origin.path)?.neighbours.has(neighbor.path)
      || p.index.get(neighbor.path)?.neighbours.has(origin.path));
    check(!directLink && !directEvidence && !directRelationship,
      "A native local Canvas edge leaked into note-to-note ontology");
    const observed = session().projection().document.localEdges.values().next().value;
    check(observed?.from === guide.nodes[0].id && observed.to === guide.nodes[1].id
      && observed.label === "Interview material", "Imported edge was not retained as an explicit local association");
    check(ownedText[0] === await app.vault.read(origin) && ownedText[1] === await app.vault.read(neighbor),
      "Local Canvas association modified native Markdown bytes");
    controller.cases.push({id: "guide-native-local-edge", canvasToCards: 2, directLink,
      directEvidence, directRelationship, shown: members.length, screenshot: "elastic-research-guide.png"});

    for (const count of [100, 500, 2000, 5000]) {
      controller.phase = "scale-inventory-" + count;
      let setupMs;
      // Reuse the real vault inventory at the largest size. Local URL cards isolate the
      // document limit from Watcher saturation while retaining 2,000 real file endpoints.
      const cards = count === 5000
        ? [...members, ...Array.from({length: count - members.length}, () => null)]
        : members;
      if (count !== 5000) setupMs = await growScaleInventory(members, count, 90000);
      const firstCase = controller.cases.length;
      await measureScale(cards, count, false);
      controller.cases[firstCase].fixtureSetupMs = setupMs;
      await measureScale(cards, count, true);
    }
  }
  try {
    check(!window.document.querySelector(".modal-container .modal,.modal-container .prompt"), "Close existing native dialogs in Small before running the probe");
    check(p.layoutReady && !p.isStartupInitializing(), "The exact staged plugin has not settled");
    check(!app.vault.getFolderByPath(name), "Owned fixture folder already exists");
    folder = await app.vault.createFolder(name);
    if (runScale) {
      await scaleAcceptance();
      controller.status = "passed";
      return;
    }
    if (!win.isMaximized()) {
      previousBounds = win.getBounds();
      win.maximize();
      await ready(() => win.isMaximized(), "Disposable native window did not maximize");
    }
    const originTitle = "Elastic fixture " + name.slice(-10);
    const publicId = runTextCards ? window.crypto.randomUUID() : null;
    const origin = await app.vault.create(folder.path + "/" + originTitle + ".md",
      (publicId ? "---\nkplex-id: " + publicId + "\n---\n\n" : "") + "# " + originTitle + "\n\nNative Canvas fixture.\n");
    owned.push(origin);
    await p.updateCanvasViewConfiguration("elastic", {field: "folder"}, {kind: "remove"});
    await p.settingsWriteQueue;
    await setField("parallelEditing", "ask");

    controller.phase = "select elastic and save";
    host = await createCanvasTestTab();
    await host.setViewState({type: "k-plex-react-view", state: {plexSession: {version: 1, centerPath: origin.path}}, active: true});
    await host.view.waitUntilReady();
    await focus(host);
    await ready(() => root() && host.view.documentSession.centerPath === origin.path,
      "The fixture note did not become the Compass attention", 30000);
    if (runWebEditor) {
      check(await host.view.documentSession.plexView.requestSelection("elastic"), "Cannot select Elastic Canvas for the web editor probe");
      await ready(() => elasticNode(origin.path), "Elastic Canvas did not mount the isolated web editor seed");
      retainDraft();
      await verifyWebEditors(true);
      controller.status = "passed";
      return;
    }
    const trigger = await ready(() => root().querySelector(".kplex-filter-trigger"), "Shared view selector trigger missing");
    await click(trigger);
    const select = await ready(() => window.document.querySelector(".kplex-view-selector select"), "Shared Canvas View selector missing");
    check([...select.options].some(option => option.value === "elastic" && option.textContent === translator("elastic.view")),
      "Exploration Canvas is absent from the real Canvas View selector");
    select.value = "elastic";
    select.dispatchEvent(new select.ownerDocument.defaultView.Event("change", {bubbles: true}));
    await ready(() => root()?.querySelector(".kplex-elastic-document") && elasticNode(origin.path), "Elastic toolbar or initial seed missing", 30000);
    if (!runSaveMenu && !runTextSizing) {
      if (!window.document.querySelector(".kplex-view-selector select")) await click(trigger);
      const reflow = await ready(() => window.document.querySelector("[data-kplex-tooltip-disabled-reason]"), "Disabled Reflow has no explanation");
      check(reflow.querySelector("input").disabled, "Elastic Reflow became available");
      reflow.scrollIntoView({block: "nearest"});
      await hoverUntil(reflow, () => window.document.querySelector(".kplex-control-tooltip")?.textContent.includes(translator("elastic.reflowUnavailable")),
        "The disabled Reflow option did not show its explanatory tooltip");
    }
    if (window.document.querySelector(".kplex-view-selector select")) await click(trigger);
    retainDraft();
    /** Capture only visible field identities owned by the active Save dialog. */
    const field = key => [...window.document.querySelectorAll(".modal-container .kplex-modal input")]
      .find(element => element.getAttribute("aria-label") === translator(key) && hitPoint(element));
    /** Dismiss the form without accepting the current folder suggestion. */
    const cancelSave = async () => {
      const input = await ready(() => field("elastic.name"), "Canvas Save name missing before dismissal");
      const modal = input.closest(".modal");
      const close = modal.querySelector(".modal-close-button") ?? modal.querySelector(".modal-header-button .lucide-x")?.closest(".modal-header-button");
      if (close && hitPoint(close)) await click(close);
      else {
        input.focus();
        for (let attempt = 0; modal.isConnected && attempt < 2; attempt++) {
          win.webContents.sendInputEvent({type: "keyDown", keyCode: "Escape"});
          win.webContents.sendInputEvent({type: "keyUp", keyCode: "Escape"});
          await wait(100);
        }
      }
      await ready(() => !modal.isConnected, "Cancelled Canvas Save did not close");
    };
    /** Type into the real controlled folder suggester using this vault's renderer input. */
    const typeFolder = async (input, value) => {
      input.focus(); input.select();
      await win.webContents.insertText(value);
      await ready(() => input.value === value, "The native Canvas folder field did not accept typing");
    };
    const menuControl = key => [...window.document.querySelectorAll(".menu-item")].find(item =>
      item.querySelector(".menu-item-title")?.textContent === translator(key) && hitPoint(item));
    const openCanvasFileMenu = async () => {
      const toolbar = await ready(() => root()?.querySelector(".kplex-topbar .kplex-elastic-document"), "Canvas toolbar missing");
      check(![...toolbar.querySelectorAll("button")].some(button =>
        button.getAttribute("aria-label") === translator("actions.view.elastic.save")), "The Canvas toolbar still shows the disk button");
      await click(toolbar.querySelector("button"));
      return ready(() => menuControl("actions.view.elastic.save-as"), "Canvas menu does not offer Save As");
    };
    const saveFromMenu = async () => {
      await openCanvasFileMenu();
      await click(await ready(() => menuControl("actions.view.elastic.save"), "Named Canvas menu does not offer Save"));
    };
    check(command("kplex-save-canvas") !== false, "First Save command refused an editable draft");
    const firstDestination = await ready(() => field("elastic.folder"), "First Save did not request a folder");
    const folderSuggestion = firstDestination.value;
    check(folderSuggestion.length > 0, "First Save did not offer a folder suggestion");
    const chosenFolder = folder.path + "/Saved canvases";
    await typeFolder(firstDestination, chosenFolder);
    await cancelSave();
    check(session().dirty && !session().file && !app.vault.getFolderByPath(chosenFolder)
      && p.settings.canvasViewSettings?.elastic?.values?.folder === undefined, "Cancelling first Save changed the draft, vault or folder preference");

    const draftSaveAs = await openCanvasFileMenu();
    check(!menuControl("actions.view.elastic.save"), "Untitled Canvas offers both Save and Save As");
    await click(draftSaveAs);
    const input = await ready(() => field("elastic.name"), "Canvas name modal missing");
    check(input.value === originTitle, "Default Canvas name did not come from the captured seed");
    const destination = await ready(() => field("elastic.folder"), "First Save did not ask again after cancel");
    await typeFolder(destination, "../outside");
    await ready(() => modalButton("common.save")?.disabled, "An invalid Canvas folder left Save enabled");
    await typeFolder(destination, chosenFolder);
    await click(await ready(() => modalButton("common.save"), "Named Save action missing"));
    const saved = await ready(() => !session().busy && !session().dirty && session().file, "Named Canvas did not save", 20000);
    check(saved.path.startsWith(chosenFolder + "/"), "Saved Canvas escaped the selected fixture folder");
    check(p.settings.canvasViewSettings?.elastic?.values?.folder === chosenFolder, "First Save did not remember its accepted folder");
    owned.push(saved);
    const namedSaveAs = await openCanvasFileMenu();
    check(menuControl("actions.view.elastic.save"), "Named Canvas is missing Save next to Save As");
    await click(namedSaveAs);
    await ready(() => field("elastic.name"), "Repeat Canvas Save name missing");
    check(!field("elastic.folder"), "Repeat Canvas Save asked again for the remembered destination");
    await cancelSave();
    controller.cases.push({id: "first-save-folder", cancelledWithoutWrite: true, invalidFolderRejected: true, folderRemembered: true,
      diskButtonAbsent: true, untitledSaveAsOnly: true, namedSaveAndSaveAs: true});
    const initialBytes = await app.vault.read(saved);
    const initial = JSON.parse(initialBytes);
    check(initial.kplex?.view === "elastic" && initial.nodes.length === 1 && initial.nodes[0].file === origin.path,
      "New Elastic document was not a standard one-seed Canvas");
    const initialGeometry = await geometry(saved, origin.path);
    controller.cases.push({id: "registered-selector-and-save", file: saved.path, geometry: initialGeometry});

    if (runSaveMenu) {
      controller.phase = "save named Canvas with and without autosave";
      await setField("autosave", false);
      await drag(await revealCard(origin.path), 38, 29);
      await ready(() => session().dirty, "The manual-save move did not dirty the named Canvas");
      retainDraft();
      check(await app.vault.read(saved) === initialBytes, "The Canvas wrote to disk with autosave disabled");
      await saveFromMenu();
      await ready(() => !session().dirty && !session().busy, "Manual Save did not settle the named Canvas");
      const manualGeometry = await geometry(saved, origin.path);
      check(JSON.stringify(manualGeometry) !== JSON.stringify(initialGeometry), "Manual Save did not persist the moved card");
      await setField("autosave", true);
      await drag(await revealCard(origin.path), 32, 24);
      await ready(() => !session().dirty && !session().busy, "Autosave did not settle the named Canvas");
      const automaticGeometry = await geometry(saved, origin.path);
      check(JSON.stringify(automaticGeometry) !== JSON.stringify(manualGeometry), "Autosave did not persist the moved card");
      controller.cases.push({id: "named-canvas-file-saves", manualSaveThroughMenu: true, autosaveWithoutButton: true});
      controller.status = "passed";
      return;
    }

    if (runTextSizing) {
      controller.phase = "save Elastic text at native card proportions";
      await setField("parallelEditing", "lock");
      await setField("autosave", false);
      await openCanvasFileMenu();
      await click(await ready(() => menuControl("actions.view.elastic.text-card.add"), "Canvas note action missing"));
      const editor = await ready(() => root().querySelector(".kplex-elastic-text-card .cm-content[contenteditable=true]"), "Canvas text editor missing");
      const card = editor.closest("[data-kplex-spatial-id]");
      const id = card.dataset.kplexSpatialId;
      const elasticText = "Text entered in Elastic Canvas";
      await win.webContents.insertText(elasticText);
      const expected = await ready(() => {
        const text = session().member(id)?.textCard;
        return text?.markdown === elasticText && text;
      }, "Elastic Canvas did not accept the text");
      await click(await ready(() => {
        const button = card.querySelector("header button:first-of-type");
        return hitPoint(button) && button;
      }, "Canvas text Done button missing"));
      retainDraft();
      await saveFromMenu();
      const readSaved = async () => JSON.parse(await app.vault.read(saved));
      const inNative = await ready(async () => {
        const data = await readSaved();
        return !session().dirty && !session().busy && data.nodes.find(node => node.id === id);
      }, "The Elastic text card did not reach the Canvas file");
      check(inNative.width === expected.width && inNative.height === expected.height,
        "The stored text dimensions changed with the coordinate scale");
      await openNative(saved);
      const nativeCard = await ready(() => nativeNode(elasticText), "Native Canvas did not render the Elastic text card");
      const nativeFile = await ready(() => nativeNode(originTitle), "Native Canvas did not render the reference file card");
      const nativeRatio = nativeCard.getBoundingClientRect().width / nativeFile.getBoundingClientRect().width;
      const fileWidth = initial.nodes[0].width;
      check(Math.abs(nativeRatio - expected.width / fileWidth) < .05, "Native text and file cards had the wrong visible proportions");
      controller.phase = "create and reopen a native text card at full size";
      const surface = await ready(() => native.view.containerEl.querySelector(".canvas-wrapper"), "Native Canvas pointer surface missing");
      const freePoint = () => {
        const rect = surface.getBoundingClientRect();
        for (const [a, b] of [[.72, .24], [.34, .68], [.72, .69], [.27, .33]]) {
          const x = Math.round(rect.left + rect.width * a), y = Math.round(rect.top + rect.height * b);
          const target = surface.ownerDocument.elementFromPoint(x, y);
          if (surface.contains(target) && !target.closest(".canvas-node, button")) return {x, y};
        }
      };
      await doubleClick(surface, await ready(freePoint, "No empty native Canvas area could receive a double-click"));
      await ready(() => {
        const editorNode = surface.querySelector(".canvas-node.is-editing");
        const active = surface.ownerDocument.activeElement;
        return editorNode?.contains(active) && active.matches("iframe, [contenteditable=true]");
      }, "The native double-click did not focus a text editor");
      const nativeText = "Text entered in Obsidian Canvas";
      await win.webContents.insertText(nativeText);
      await click(surface, await ready(freePoint, "No empty native Canvas area could end text editing"));
      await ready(() => !surface.querySelector(".canvas-node.is-editing"), "Native Canvas did not leave its text editor");
      const fromNative = await ready(async () => (await readSaved()).nodes.find(node => node.type === "text" && node.text === nativeText),
        "Obsidian Canvas did not save its new text card");
      await closeNative();
      await ready(() => {
        const text = session().member(fromNative.id)?.textCard;
        return text?.markdown === nativeText && text.width === fromNative.width && text.height === fromNative.height;
      }, "K-Plex shrank the native card on handoff");
      const reopened = await ready(() => root().querySelector(`[data-kplex-spatial-id="${fromNative.id}"]`),
        "Elastic Canvas did not render the native text card");
      check(parseFloat(reopened.style.width) === fromNative.width && parseFloat(reopened.style.height) === fromNative.height,
        "The native dimensions did not reach the Elastic card renderer");
      check(!session().dirty, "Reopening native text incorrectly queued a write");
      controller.cases.push({id: "native-text-dimensions", scale: initial.kplex.scale, nativeWidthRatio: nativeRatio,
        fromElastic: [inNative.width, inNative.height], fromNative: [fromNative.width, fromNative.height]});

      controller.phase = "tighten an existing text link on explicit native handoff";
      const readRecord = async id => (await readSaved()).nodes.find(node => node.id === id);
      await app.vault.process(saved, bytes => {
        const data = JSON.parse(bytes);
        const file = data.nodes.find(node => node.file === origin.path);
        const text = data.nodes.find(node => node.id === id);
        Object.assign(text, {x: file.x + 1850, y: file.y + 1100});
        data.edges.push({id: "legacy-text-link", fromNode: file.id, fromSide: "bottom", toNode: id, toSide: "top"});
        return JSON.stringify(data);
      });
      check(await host.view.documentSession.openElasticFile(saved), "Could not reopen the saved text-link fixture");
      const previous = await readRecord(id);
      const fileBefore = await readRecord(initial.nodes[0].id);
      const elasticBefore = await ready(() => {
        const row = session().member(id);
        return session().canTightenNativeTextLinks()
          && row?.position.x === (previous.x + previous.width / 2) / initial.kplex.scale && row.position;
      }, "K-Plex did not reconcile the legacy text link and its exact native placement");
      await focus(host);
      await openCanvasFileMenu();
      await click(await ready(() => menuControl("actions.view.elastic.native.tighten-text"), "Shorter text link action missing"));
      native = await ready(() => workspace.getLeavesOfType("canvas").find(leaf => leaf.getViewState().state?.file === saved.path),
        "Shorter text link action did not open the native Canvas");
      const moved = await readRecord(id);
      check(moved.x < previous.x && moved.y < previous.y && moved.width === previous.width && moved.height === previous.height,
        "Native text link did not shorten with the card dimensions intact");
      check(JSON.stringify(await readRecord(fileBefore.id)) === JSON.stringify(fileBefore), "The note card moved during text link adjustment");
      await ready(() => nativeNode(elasticText), "Native Canvas did not render the adjusted text card");
      await closeNative();
      check(JSON.stringify(session().member(id).position) === JSON.stringify(elasticBefore)
        && !session().dirty, "Text spacing changed the Elastic arrangement or dirtied the document");
      await openNative(saved);
      await drag(await ready(() => nativeNode(elasticText), "Adjusted text card did not reopen in native Canvas"), 36, 24);
      const nativeMove = await ready(async () => {
        const row = await readRecord(id);
        return (row.x !== moved.x || row.y !== moved.y) && row;
      }, "Obsidian Canvas did not save its text card move");
      check(JSON.stringify(nativeMove.kplex?.textLinkOffset) === JSON.stringify(moved.kplex.textLinkOffset),
        "Obsidian Canvas discarded the saved text position translation");
      await closeNative();
      const scale = initial.kplex.scale;
      await ready(() => {
        const {x, y} = session().member(id).position;
        return x === elasticBefore.x + (nativeMove.x - moved.x) / scale
          && y === elasticBefore.y + (nativeMove.y - moved.y) / scale;
      }, "Elastic Canvas did not reflect the subsequent native move");
      controller.cases.push({id: "native-text-link-spacing", before: [previous.x, previous.y], after: [moved.x, moved.y],
        sameElasticPosition: true, sameNativeFileCard: true, nativeMoveRoundTrip: true});
      controller.status = "passed";
      return;
    }

    if (runTextCards) {
      controller.phase = "edit and convert canvas-only notes";
      await setField("connectFromGates", true);
      const bitmap = new window.OffscreenCanvas(104, 48);
      const paint = bitmap.getContext("2d");
      paint.fillStyle = "#1e6463";
      paint.fillRect(0, 0, 104, 48);
      paint.fillStyle = "#f3ca69";
      paint.fillRect(14, 14, 76, 20);
      const pixels = new Uint8Array(await (await bitmap.convertToBlob({type: "image/png"})).arrayBuffer());
      const image = await app.vault.createBinary(folder.path + "/Card image.png", pixels.buffer);
      owned.push(image);
      /** Hold one real Canvas write so the link suggester is observed throughout its busy state. */
      async function linkDuringAutosave(editor, id) {
        controller.phase = "keep the native Markdown link suggester open during autosave";
        const processFile = app.vault.process;
        const descriptor = Object.getOwnPropertyDescriptor(app.vault, "process");
        let started = false, release;
        const pending = new Promise(resolve => {release = resolve;});
        intercepted = () => {
          if (descriptor) Object.defineProperty(app.vault, "process", descriptor);
          else delete app.vault.process;
          intercepted = undefined;
          release();
        };
        app.vault.process = function(file, change, options) {
          if (file !== saved || started) return processFile.call(this, file, change, options);
          started = true;
          return pending.then(() => processFile.call(this, file, change, options));
        };
        const suggestions = () => [...window.document.querySelectorAll(".suggestion-container .suggestion-item")]
          .find(item => hitPoint(item) && item.textContent.includes(origin.basename));
        try {
          await win.webContents.insertText("\n\n[[");
          await win.webContents.insertText(origin.basename.slice(0, -3));
          await ready(suggestions, "Typing [[ did not open Obsidian's link suggester");
          await ready(() => started && session().busy, "The named Canvas did not begin autosaving the link draft");
          await wait(180);
          check(editor.contains(window.document.activeElement) && suggestions(),
            "The Canvas autosave moved focus or closed the open Obsidian link suggester");
          await click(suggestions());
          await ready(() => session().member(id)?.textCard?.markdown.includes(origin.basename + "]]") && !suggestions(),
            "The live editor did not accept a suggested link while saving");
        } finally {intercepted?.();}
        const committed = session().member(id).textCard.markdown;
        await ready(async () => !session().dirty && !session().busy && JSON.parse(await app.vault.read(saved)).nodes
          .some(node => node.id === id && node.text === committed), "The newer link edit did not autosave after the first write");
        controller.cases.push({id: "canvas-text-suggester-autosave", editorFocusRetained: true, suggestionAcceptedWhileSaving: true,
          newerEditPersisted: true});
        controller.phase = "edit and convert canvas-only notes";
      }
      /** Verify the local editor replaces ordinary navigation hints and retires them on Done. */
      async function addText(markdown, pasteImage = false) {
        await click(await ready(() => root().querySelector(".kplex-topbar .kplex-elastic-document button"), "Canvas menu button missing"));
        await click(await ready(() => [...window.document.querySelectorAll(".menu-item")].find(item =>
          item.querySelector(".menu-item-title")?.textContent === translator("actions.view.elastic.text-card.add") && hitPoint(item)), "Add Canvas note missing"));
        const editor = await ready(() => root().querySelector(".kplex-elastic-text-card .cm-content[contenteditable=true]"), "Native Canvas Markdown editor missing");
        const card = editor.closest("[data-kplex-spatial-id]");
        const hint = root().querySelector(".kplex-canvas-usage-tips");
        check(p.settings.showCanvasHints ? hint?.textContent === translator("tips.editCard") : !hint,
          "The native editor did not respect canvas editing hints");
        await win.webContents.insertText(markdown);
        const id = card.dataset.kplexSpatialId;
        await ready(() => session().member(id)?.textCard?.markdown === markdown, "Typing did not update the Canvas Markdown source");
        if (pasteImage) {
          const filename = name + "-pasted.png";
          const path = await app.fileManager.getAvailablePathForAttachment(filename, saved.path);
          const transfer = new window.DataTransfer();
          transfer.items.add(new window.File([pixels], filename, {type: "image/png"}));
          try {
            editor.dispatchEvent(new window.ClipboardEvent("paste", {clipboardData: transfer, bubbles: true, cancelable: true}));
            await ready(() => session().member(id)?.textCard?.markdown.includes(filename), "Pasting an image did not insert an embed");
          } finally {
            const attached = app.vault.getFileByPath(path);
            if (attached) owned.push(attached);
          }
        } else await linkDuringAutosave(editor, id);
        const preview = await ready(() => {
          const button = card.querySelector("header button:first-of-type");
          return hitPoint(button) && button;
        }, "Canvas text editor's Done button never entered the viewport");
        await click(preview);
        await ready(() => card.querySelector("strong"), "Markdown preview did not render");
        check(root().querySelector(".kplex-canvas-usage-tips")?.textContent !== translator("tips.editCard"),
          "The editing hint survived Done");
        return id;
      }
      const firstText = "First **canvas-only** note";
      const firstWithImage = firstText + "\n\n![[" + image.path + "]]\n\n";
      const first = await addText(firstWithImage, true);
      const second = await addText("Second **canvas-only** note");
      const originCard = session().visibleMembers().find(card => card.nodeId === origin.path);
      const fitGraph = async () => {
        const fit = [...root().querySelectorAll("button")].find(button => button.getAttribute("aria-label") === translator("graph.fitGraph") && hitPoint(button));
        check(fit, "Fit Graph control unavailable");
        await click(fit);
      };
      await fitGraph();
      const card = id => root().querySelector(`[data-kplex-spatial-id="${id}"]`);
      const gate = (id, side) => card(id)?.querySelector(`[data-kplex-gate="${side}"]`);
      await ready(() => card(first)?.querySelector(".markdown-rendered img[src]")?.naturalWidth === 104,
        "Native Markdown embed did not load the Canvas image");
      check([...card(first).querySelectorAll("[data-kplex-gate]")].filter(element => getComputedStyle(element).visibility === "visible").length === 4,
        "With gates enabled the text card did not show all four connection points");
      /** Sample the displayed instruction without moving the pointer off its target. */
      function activeHint() {
        const hint = root().querySelector(".kplex-canvas-usage-tips");
        return hint && {text: hint.textContent, opacity: getComputedStyle(hint).opacity};
      }
      // Let the card settle after Fit Graph before measuring its connection points.
      await hoverUntil(card(first), () => {
        const hint = activeHint();
        return p.settings.showCanvasHints ? hint?.text === translator("tips.textCard") && hint.opacity === "1" : !hint;
      }, "Hovering a Canvas note did not show its full-strength hint");
      /** During capture a local connection must be legible without hovering away from the destination. */
      async function link(from, fromSide, to, toSide) {
        const a = await ready(() => hitPoint(gate(from, fromSide)), "Source gate cannot be hit");
        const b = await ready(() => hitPoint(gate(to, toSide)), "Target gate cannot be hit");
        const feedback = await drag(gate(from, fromSide), b.x - a.x, b.y - a.y, activeHint);
        check(p.settings.showCanvasHints ? feedback?.text === translator("tips.localLink") && feedback.opacity === "1" : !feedback,
          "The local link gesture did not show its full-strength canvas hint");
        return ready(() => session().textCardConnections(from).find(({edge}) =>
          edge.from === from && edge.to === to && edge.fromSide === fromSide && edge.toSide === toSide)?.edge, "Gate drag did not create its exact local connection");
      }
      const incoming = await link(originCard.id, "top", first, "bottom");
      session().removeConnection(incoming.id, true);
      await link(first, "bottom", originCard.id, "top");
      await link(first, "right", second, "left");
      const cardBounds = () => {
        const {position, textCard} = session().member(first);
        const {width, height} = textCard;
        return {width, height, left: position.x - width / 2, right: position.x + width / 2,
          top: position.y - height / 2, bottom: position.y + height / 2};
      };
      for (const [region, dx, dy, cursor] of [
        ["top", 0, -14, "ns-resize"], ["right", 14, 0, "ew-resize"], ["bottom", 0, 14, "ns-resize"], ["left", -14, 0, "ew-resize"],
        ["top-left", -14, -14, "nwse-resize"], ["top-right", 14, -14, "nesw-resize"],
        ["bottom-left", -14, 14, "nesw-resize"], ["bottom-right", 14, 14, "nwse-resize"],
      ]) {
        const target = () => card(first)?.querySelector(`[data-kplex-text-resize="${region}"]`);
        const handle = await ready(() => hitPoint(target()) && target(), "Missing or covered resize region: " + region);
        check(getComputedStyle(handle).cursor === cursor, "Wrong resize cursor for " + region);
        check(!handle.querySelector("svg"), "The resize region shows an icon");
        const start = cardBounds();
        const feedback = await drag(handle, dx, dy, activeHint);
        check(p.settings.showCanvasHints ? feedback?.text === translator("tips.resize") && feedback.opacity === "1" : !feedback,
          "Resize did not show its full-strength canvas hint for " + region);
        const next = await ready(() => {
          const current = cardBounds();
          return (dx ? current.width > start.width : current.height > start.height) && current;
        }, "Resize did not commit from " + region);
        check(dx ? Math.abs(next[dx < 0 ? "right" : "left"] - start[dx < 0 ? "right" : "left"]) < .001 : next.width === start.width,
          "Resize shifted the opposite horizontal edge from " + region);
        check(dy ? Math.abs(next[dy < 0 ? "bottom" : "top"] - start[dy < 0 ? "bottom" : "top"]) < .001 : next.height === start.height,
          "Resize shifted the opposite vertical edge from " + region);
      }
      const toggle = () => card(first).querySelector("header button[aria-expanded]");
      await click(toggle());
      await ready(() => card(first).classList.contains("is-text-folded"), "Fold did not replace the card body");
      check(card(first).querySelector(".kplex-elastic-text-heading")?.textContent.endsWith("…"), "Folded card omitted its first-line summary");
      await saveFromMenu();
      await ready(() => !session().dirty && !session().busy, "Manual Save did not settle the text cards");
      const before = JSON.parse(await app.vault.read(saved));
      const firstRecord = before.nodes.find(node => node.id === first);
      check(firstRecord?.text.startsWith(firstWithImage) && firstRecord.text.includes(name + "-pasted.png")
        && firstRecord.kplex?.folded === true && before.edges.length === 2, "Native Canvas text, fold state or edges missing");
      check(before.edges.some(edge => edge.fromNode === first && edge.fromSide === "right" && edge.toNode === second && edge.toSide === "left"),
        "Native Canvas did not preserve the exact selected connection sides");
      await click(toggle());
      await ready(() => !card(first).classList.contains("is-text-folded"), "Unfold did not restore the card");
      check(await session().save(), "Canvas did not save the unfolded layout");
      await ready(() => !session().busy && !root().querySelector(".kplex-elastic-document")?.textContent.includes(translator("elastic.dirty")),
        "The unfolded canvas did not present its saved status");
      await captureElement("canvas-only-notes.png");
      async function reviewPublishing(hasText) {
        let publisher;
        try {
          await p.openPublishModal();
          publisher = await ready(() => p.publishModal, "Publish did not open its native modal");
          publisher.showStep("content");
          publisher.update({title: name, entryPath: origin.path, include: [],
            includePaths: [origin.path], exclude: [], excludePaths: [], canvasPaths: [saved.path], uuidProperty: "kplex-id"});
          // A newly written fixture note can still be entering Obsidian's global ID inventory.
          for (let attempt = 0; attempt < 3; attempt++) {
            await publisher.preview(true);
            if (!publisher.review?.issues.some(issue => issue.code === "metadata-unavailable")) break;
            await new Promise(resolve => window.setTimeout(resolve, 300));
          }
          if (publisher.review?.changes?.length) {
            await publisher.applyIds();
            await publisher.preview(true);
          }
          const review = await ready(() => publisher.contentEl.querySelector('[data-publish-review="elastic-canvases"]'),
            "The selected canvas did not reach publication review: " + publisher.statusText + " "
              + JSON.stringify(publisher.review?.issues.map(issue => issue.code)));
          const row = [...review.querySelectorAll(".setting-item")].find(item => item.querySelector(".setting-item-name")?.textContent === translator("publish.canvasText"));
          check(Boolean(row) === hasText, "The canvas-only opt-in did not reflect the selected canvas");
          if (row) {
            check(!publisher.includeCanvasText && publisher.canvases.canvases.every(canvas => canvas.cards.every(card => card.html === undefined)),
              "Private Canvas text was present before opt-in");
            row.scrollIntoView({block: "nearest"});
            await click(row.querySelector(".checkbox-container"));
            await ready(() => publisher.includeCanvasText && publisher.canvases.canvases.some(canvas =>
              canvas.cards.some(card => card.html?.includes("<strong>canvas-only</strong>"))), "Review did not include opted-in Canvas Markdown");
          }
        } finally {publisher?.close();}
      }
      controller.phase = "review publication consent with canvas-only notes";
      await reviewPublishing(true);
      controller.phase = "convert canvas-only notes to Markdown";
      async function convert(id, filename) {
        const menu = () => root().querySelector(`[data-kplex-spatial-id="${id}"] header button:last-child`);
        if (!hitPoint(menu())) await fitGraph();
        await click(await ready(() => hitPoint(menu()) && menu(), "Card menu missing"));
        await click(await ready(() => [...window.document.querySelectorAll(".menu-item")].find(item =>
          item.querySelector(".menu-item-title")?.textContent === translator("elastic.convertText") && hitPoint(item)), "Convert to Markdown menu action missing"));
        const modal = (await ready(() => field("elastic.convertFilename"), "Conversion filename missing")).closest(".modal");
        const name = modal.querySelector(`input[aria-label="${translator("elastic.convertFilename")}"]`);
        await click(name);
        await win.webContents.insertText(filename);
        const destination = modal.querySelector(".kplex-folder-path-input input");
        await click(destination);
        await win.webContents.insertText(folder.path);
        const relationship = modal.querySelector("select");
        check(relationship?.options.length > 2, "Conversion did not offer relationship properties");
        relationship.selectedIndex = 2;
        relationship.dispatchEvent(new window.Event("change", {bubbles: true}));
        const property = relationship.options[relationship.selectedIndex].textContent;
        const createdPath = folder.path + "/" + filename + ".md";
        const submit = [...modal.querySelectorAll("button")].find(button => button.textContent === translator("elastic.convertText"));
        await click(submit);
        const created = await ready(() => app.vault.getFileByPath(createdPath), "Conversion did not create its exact Markdown file");
        owned.push(created);
        await ready(() => session().member(id)?.nodeId === created.path, "Conversion did not replace the exact Canvas card");
        return {created, property};
      }
      const firstResult = await convert(first, "Converted first");
      const firstMarkdown = await app.vault.read(firstResult.created);
      check(firstMarkdown.includes(firstText) && firstMarkdown.includes(firstResult.property + ":") && firstMarkdown.includes(origin.basename),
        "Conversion did not preserve Markdown and the selected YAML relationship");
      check(session().textCardConnections(first).some(({member}) => member.id === second), "First conversion lost the local text-to-text connection");
      const secondResult = await convert(second, "Converted second");
      check((await app.vault.read(secondResult.created)).includes(firstResult.created.basename), "Second conversion did not write the former canvas-only connection");
      check(await session().save(), "Canvas conversion did not save");
      const after = JSON.parse(await app.vault.read(saved));
      check(after.nodes.find(card => card.id === first)?.file === firstResult.created.path
        && after.nodes.find(card => card.id === second)?.file === secondResult.created.path, "Promoted cards did not save as native file records");
      controller.phase = "review publication consent after both conversions";
      await reviewPublishing(false);
      controller.cases.push({id: "canvas-only-text", formatted: true, exactNativeRecords: true, convertedTwoSteps: true, yaml: true,
        fourGates: true, nativeMarkdownEditor: true, imageEmbed: true, imagePaste: true, resized: true, folded: true,
        conditionalPublishingOptIn: true, screenshot: "canvas-only-notes.png"});
      controller.status = "passed";
      return;
    }

    controller.phase = "saved Canvas bookmarks and history";
    /** Read this destination by the document marker, independently of node chips with the same path. */
    const canvasChip = (kind, path) => [...(root()?.querySelectorAll(`[data-kplex-${kind}-canvas]`) ?? [])].find(element =>
      element.getAttribute(`data-kplex-${kind}-canvas`) === path);
    await ready(() => canvasChip("history", saved.path), "First save did not create an Elastic Canvas history item");
    const fileMenu = await ready(() => root()?.querySelector(".kplex-topbar .kplex-elastic-document button"),
      "Canvas actions are absent from the main toolbar");
    await click(fileMenu);
    await click(await ready(() => [...window.document.querySelectorAll(".menu-item")].find(item =>
      item.querySelector(".menu-item-title")?.textContent === translator("elastic.pinCanvas")), "Pin this canvas is absent from the menu"));
    await ready(() => canvasChip("pinned", saved.path), "Pin this canvas did not create a shared pinned row");
    const alternate = await app.vault.create(chosenFolder + "/Second exploration.canvas",
      JSON.stringify({...initial, kplex: {...initial.kplex, id: window.crypto.randomUUID()}}));
    owned.push(alternate);
    check(await host.view.documentSession.openElasticFile(alternate), "The alternate saved Canvas did not open");
    await ready(() => canvasChip("history", alternate.path)?.getAttribute("aria-current") === "page",
      "The opened Canvas is absent from current workspace history");
    await click(await ready(() => canvasChip("history", saved.path), "The previous Canvas history item was lost"));
    await ready(() => session().file === saved, "Canvas history reopened a note rather than the saved document");
    await ready(() => canvasChip("history", saved.path)?.getAttribute("aria-current") === "page", "History did not select the previous Canvas");
    const destinations = p.settings.navigationHistory;
    const currentEntry = destinations.findIndex(entry => entry.kind === "elastic-canvas" && entry.path === saved.path);
    check(destinations[currentEntry - 1]?.path === alternate.path, "Explicit Canvas selection did not update history order");
    const historyBack = await ready(() => [...root().querySelectorAll(".kplex-topbar button")].find(button =>
      button.getAttribute("aria-label") === translator("toolbar.navigateBack") && !button.disabled), "History back is unavailable for another saved Canvas");
    const dispatchBack = p.actionManager.dispatch;
    let backResult;
    p.actionManager.dispatch = function captureHistoryBack(request) {
      const action = dispatchBack.call(this, request);
      if (request.id === "history.back") void action.then(result => {backResult = result;});
      return action;
    };
    try {
      await click(historyBack);
      await ready(() => backResult, "History back did not deliver the catalog action");
      check(backResult.status === "completed" && session().file === alternate, "History back did not open the alternate Canvas: "
        + JSON.stringify({result: backResult, current: session().file?.path, center: host.view.documentSession.centerPath, dirty: session().dirty}));
    } finally {p.actionManager.dispatch = dispatchBack;}
    await click(await ready(() => canvasChip("pinned", saved.path), "The Canvas bookmark disappeared after navigating"));
    await ready(() => session().file === saved, "Pinned Canvas activation did not reopen its saved document");
    controller.cases.push({id: "canvas-bookmarks-and-history", toolbar: true, reopenedFromPin: true, reopenedFromHistory: true});

    if (runBookmarksAndProfile) {
      controller.phase = "view-aware note bookmarks";
      check(command("kplex-toggle-pin") !== false, "Cannot pin the active Elastic card");
      const elasticNotePin = await ready(() => p.settings.pinnedNodes.find(entry => entry?.kind === "node" && entry.path === origin.path),
        "Pin action did not save its invoking view");
      check(elasticNotePin.view === "elastic" && elasticNotePin.canvasPath === saved.path, "Elastic note pin lost the saved Canvas identity");
      const viewSession = host.view.documentSession.plexView;
      const noteChip = (kind, path) => [...(root()?.querySelectorAll(`[data-kplex-${kind}-path]`) ?? [])].find(element =>
        element.getAttribute(`data-kplex-${kind}-path`) === path);
      const revealChip = async (target, message) => {
        const chip = await ready(target, message);
        chip.scrollIntoView({block: "nearest", inline: "center"});
        return ready(() => hitPoint(chip) && chip, message + " after scrolling");
      };
      let facets;
      for (const view of ["classic", "mindmap", "wuxing"]) {
        const file = await app.vault.create(folder.path + "/Bookmark " + view + ".md", "# Bookmark " + view + "\n");
        owned.push(file);
        await p.togglePinned({kind: "node", path: file.path, view});
        await click(await revealChip(() => noteChip("pinned", file.path), "Saved note pin missing in " + view));
        await ready(() => viewSession.definition.id === view && host.view.documentSession.centerPath === file.path,
          "Note pin did not restore " + view);
        if (view === "wuxing") facets = file;
      }
      await click(await revealChip(() => noteChip("pinned", origin.path), "Elastic note pin missing"));
      await ready(() => viewSession.definition.id === "elastic" && session().file === saved
        && host.view.documentSession.centerPath === origin.path, "Elastic note pin did not restore its saved exploration");
      await click(await revealChip(() => noteChip("history", facets.path), "Facets note missing from History"));
      await ready(() => viewSession.definition.id === "wuxing" && host.view.documentSession.centerPath === facets.path,
        "History restored the note in the wrong view");
      await click(await revealChip(() => canvasChip("pinned", saved.path), "The original Canvas bookmark is missing"));
      await ready(() => viewSession.definition.id === "elastic" && session().file === saved, "Could not return to the original Canvas");
      controller.cases.push({id: "note-bookmark-views", views: ["classic", "mindmap", "wuxing", "elastic"], historyRestoredView: true});

      controller.phase = "publication profile save feedback";
      let publisher;
      try {
        await p.openPublishModal();
        publisher = await ready(() => p.publishModal, "Publish did not open its native modal");
        const chooseProfile = id => {
          const select = publisher.contentEl.querySelector('select[data-publish-focus="profile"]');
          select.value = id;
          select.dispatchEvent(new select.ownerDocument.defaultView.Event("change", {bubbles: true}));
        };
        chooseProfile("");
        publisher.showStep("content");
        const save = () => publisher.contentEl.querySelector('button[data-publish-focus="save"]');
        check(save()?.disabled, "An untouched profile can be saved");
        publisher.update({title: name, entryPath: origin.path});
        check(!save()?.disabled, "Editing the profile did not enable Save profile");
        await click(await revealChip(save, "Save profile is covered"));
        const receipt = await ready(() => p.settings.publishProfiles?.profiles.find(row => row.title === name),
          "Save profile did not persist the authored profile");
        await ready(() => save()?.disabled && publisher.statusText === translator("publish.saved"),
          "The successful save did not announce completion and disable its button");
        chooseProfile(receipt.id);
        check(save()?.disabled, "Reopening an unchanged saved profile left its button enabled");
        controller.cases.push({id: "publication-profile-save", cleanDisabled: true, savedStatus: true, reselectedClean: true});
      } finally {publisher?.close();}
      controller.status = "passed";
      return;
    }

    controller.phase = "configured Remove from Canvas shortcut";
    check(await host.view.documentSession.openElasticFile(alternate), "The shortcut's owned Canvas did not open");
    const disposable = await app.vault.create(folder.path + "/Card to remove.md", "# Card to remove\n");
    owned.push(disposable);
    const page = await ready(() => p.index.getVaultSearchPage(disposable.path, disposable), "The shortcut's note did not enter the file inventory");
    session().admit(page, {x: 180, y: 120});
    const preferences = structuredClone(p.settings.actionPreferences);
    try {
      const custom = structuredClone(preferences);
      custom.localBindings["node.elastic.remove"] = [{match: "key", value: "F8", modifiers: ["shift"]}];
      await p.updateActionPreferences(custom);
      await click(await revealCard(disposable.path));
      await ready(() => host.view.documentSession.centerPath === disposable.path, "The shortcut's card did not become the current target");
      for (const type of ["keyDown", "keyUp"]) win.webContents.sendInputEvent({type, keyCode: "F8", modifiers: ["shift"]});
      await ready(() => !session().visibleMembers().some(member => member.nodeId === disposable.path),
        "The configured graph shortcut did not remove the targeted Canvas card");
      check(await app.vault.read(disposable) === "# Card to remove\n", "Canvas removal changed the underlying note");
    } finally {await p.updateActionPreferences(preferences);}
    check(command("kplex-save-canvas") !== false, "Cannot settle the owned shortcut fixture");
    await ready(() => !session().dirty && !session().busy, "The shortcut fixture could not save");
    check(await host.view.documentSession.openElasticFile(saved), "Cannot reopen the original native-handoff fixture");
    controller.cases.push({id: "configured-remove-from-canvas", trustedInput: true, noteUnchanged: true});

    controller.phase = "modifier movement and quick card menu";
    const motionFiles = [origin];
    for (let index = 1; index < 4; index++) {
      const file = await app.vault.create(folder.path + "/Movement " + index + ".md", "# Movement " + index + "\n");
      motionFiles.push(file);
      owned.push(file);
    }
    const movementIds = motionFiles.map((_, index) => "movement-" + index);
    const movementNodes = motionFiles.map((file, index) => ({id: movementIds[index], type: "file", file: file.path,
      x: index * 480, y: index % 2 * 220, width: 400, height: 300}));
    const movementEdges = movementIds.slice(1).map((id, index) => ({id: "motion-edge-" + index,
      fromNode: movementIds[index], toNode: id, fromSide: "right", toSide: "left"}));
    const movementFile = await app.vault.create(chosenFolder + "/Movement canvas.canvas", JSON.stringify({
      nodes: movementNodes, edges: movementEdges, kplex: {...initial.kplex, id: window.crypto.randomUUID(),
        seeds: movementIds, attention: movementIds[0], frontiers: [], hiddenCards: [], hiddenEdges: [], projectedEdges: []},
    }));
    owned.push(movementFile);
    check(await host.view.documentSession.openElasticFile(movementFile), "The movement probe Canvas did not open");
    const snapshotMotion = () => movementIds.map(id => session().member(id).position);
    const actualChanges = before => snapshotMotion().flatMap((point, index) => point.x !== before[index].x || point.y !== before[index].y ? [index] : []);
    const primary = require("node:process").platform === "darwin" ? "meta" : "control";
    const motionControl = async (modifiers, expected) => {
      const before = snapshotMotion();
      const card = await revealCard(origin.path);
      await drag(card, 27, -16, undefined, modifiers);
      await ready(() => actualChanges(before).length > 0, "Drag did not settle with " + modifiers.join("+"));
      check(JSON.stringify(actualChanges(before)) === JSON.stringify(expected),
        "Unexpected moved cards for " + modifiers.join("+") + " " + JSON.stringify(actualChanges(before)));
      check(host.view.documentSession.centerPath === origin.path, "A body drag changed the focused card");
    };
    await motionControl([], [0]);
    await motionControl(["shift"], [0, 1]);
    await motionControl([primary, "shift"], [0, 1, 2]);
    await wait(275);
    mouse("mouseMove", point(await revealCard(motionFiles[1].path)));
    const quick = await ready(() => elasticNode(motionFiles[1].path)?.querySelector("[data-kplex-spatial-actions]"),
      "Hovering over a card did not reveal its quick actions button");
    check(host.view.documentSession.centerPath === origin.path, "Revealing card actions changed the canvas attention");
    check(hitPoint(quick), "The hovered card's quick actions button overlaps another control");
    await click(quick);
    await click(await ready(() => menuControl("elastic.anchor"), "The quick menu did not offer anchoring directly"));
    await ready(() => session().member(movementIds[1]).anchored && elasticNode(motionFiles[1].path)?.querySelector(".kplex-thought-anchor"),
      "Quick-menu anchoring did not mark the exact hovered card");
    check(host.view.documentSession.centerPath === origin.path, "Using another card's quick actions changed the canvas attention");
    await click(await revealCard(origin.path));
    await ready(() => host.view.documentSession.centerPath === origin.path, "The drag origin could not be selected");
    await motionControl([primary, "shift"], [0]);
    await saveFromMenu();
    await ready(() => !session().dirty && !session().busy, "Manual Save did not settle the moved Canvas");
    controller.cases.push({id: "modifier-movement-and-card-menu", modes: ["single", "one-hop", "two-hop"], anchorStopsMovement: true});

    controller.phase = "content filters and native card labels";
    const tagName = "kplex-elastic-native-" + name.slice(-8);
    const tagPath = "tag:" + tagName;
    const ghostName = "Missing neighbor " + name.slice(-8);
    const filterFile = await app.vault.create(folder.path + "/Filter and label fixture.md",
      "# Filter and label fixture\n\n#" + tagName + "\n\n[[" + ghostName + "]]\n");
    owned.push(filterFile);
    const filterPage = await ready(() => p.index.getVaultSearchPage(filterFile.path, filterFile), "The filter fixture did not enter the file inventory");
    const filterTrigger = () => root()?.querySelector(".kplex-filter-trigger");
    const tagToggle = () => [...window.document.querySelectorAll(".kplex-filter-visibility-grid input")].find(input =>
      input.getAttribute("aria-label") === translator("filter.showLabel", {label: translator("filter.visibilityTags").toLocaleLowerCase()}));
    /** Change only Tags through the live shared visibility control for this exact view. */
    const setTags = async value => {
      await click(await ready(filterTrigger, "Views and lenses trigger missing"));
      const input = await ready(tagToggle, "Tags visibility input missing");
      if (input.checked !== value) {
        const label = input.closest("label");
        label.scrollIntoView({block: "nearest"});
        await click(label);
        await ready(() => tagToggle()?.checked === value, "Tags did not toggle");
      }
      await click(filterTrigger());
    };
    await setTags(false);
    session().admit(filterPage, {x: 40, y: -145});
    await click(await revealCard(filterFile.path));
    await ready(() => host.view.documentSession.centerPath === filterFile.path, "The filter fixture did not become the canvas attention");
    const disclosure = await ready(() => elasticNode(filterFile.path)?.querySelector(".is-spatial-disclosure"), "The initial Explore affordance is missing");
    await click(disclosure);
    const visibleBefore = await ready(() => {
      const member = session().visibleMembers().find(row => row.nodeId === filterFile.path);
      return member && session().projection().document.frontiers.get(member.id)?.active && session().visibleMembers();
    }, "The initial exploration never expanded", 30000);
    check(!visibleBefore.some(row => row.nodeId === tagPath), "A hidden tag was added to the exploration");
    const selectorMore = card => card?.querySelector("button.is-more-disclosure");
    const fileBeforeVisibility = await app.vault.read(movementFile);
    await setTags(true);
    check(session().visibleMembers().length === visibleBefore.length && await app.vault.read(movementFile) === fileBeforeVisibility,
      "Visibility toggling changed membership or saved Canvas bytes");
    const more = await ready(() => selectorMore(elasticNode(filterFile.path)), "Newly eligible neighbors did not display Add more neighbors");
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      check(more.querySelector(".kplex-branch-disclosure-symbol").getAnimations().some(animation => animation.playState === "running"),
        "The new Add more neighbors button did not light up after the filter change");
    }
    const expectedMoreHint = translator("actions.node.elastic.explore-more.description");
    mouse("mouseMove", point(more));
    await ready(() => [...window.document.querySelectorAll(".kplex-control-tooltip")].some(tip => tip.textContent === expectedMoreHint),
      "Hovering over Add more neighbors did not explain what the button does");
    await click(await ready(() => {
      const current = selectorMore(elasticNode(filterFile.path));
      return hitPoint(current) && current;
    }, "The Add more neighbors button was no longer reachable after its tooltip"));
    const tagMember = await ready(() => session().visibleMembers().find(row => row.nodeId === tagPath), "Add more neighbors did not add the newly eligible tag");
    const tagPosition = tagMember.position;
    await setTags(false);
    await ready(() => !elasticNode(tagPath), "The already admitted tag remained visible with Tags off");
    check(session().member(tagMember.id)?.position === tagPosition, "Hiding the tag changed its position or membership");
    await setTags(true);
    await ready(() => elasticNode(tagPath), "Re-enabling Tags did not restore the already admitted card");
    check(session().member(tagMember.id)?.position === tagPosition, "Restoring the tag changed its position");
    const folderPage = await ready(() => p.index.getVaultSearchPage("folder:" + folder.path), "The folder has no canonical graph page");
    const ghostPage = await ready(() => session().visibleMembers().map(row => session().page(row.nodeId)).find(page =>
      page && !page.file && !page.isFolder && !page.isTag && page.name === ghostName), "The explicit exploration did not admit its placeholder");
    session().admit(folderPage, {x: -85, y: 170});
    await saveFromMenu();
    await ready(() => !session().dirty && !session().busy, "The label fixture did not save");
    const labels = [
      translator("elastic.nativeTagLabel", {name: "#" + tagName}), translator("elastic.nativeFolderLabel", {name: folderPage.name}),
      translator("elastic.nativePlaceholderLabel", {name: ghostPage.name}),
    ];
    const savedTextCards = JSON.parse(await app.vault.read(movementFile)).nodes.filter(card => card.type === "text");
    check(labels.every(label => savedTextCards.some(card => card.text === label)), "Special cards did not save their types as native Canvas text");
    // Keep the actual saved card records but place them in one column for the native viewport probe.
    const display = await app.vault.create(chosenFolder + "/Native label display.canvas", JSON.stringify({
      nodes: savedTextCards.map((card, index) => ({...card, x: -180, y: index * 120 - 180})), edges: [],
    }));
    owned.push(display);
    await openNative(display);
    const displayText = value => value.replace(/[“”„]/g, '"').trim();
    const renderedCards = () => [...native.view.containerEl.querySelectorAll(".canvas-node")].map(card => displayText(card.textContent));
    try {await ready(() => labels.every(label => renderedCards().some(text => text.includes(displayText(label)))),
      "Obsidian Canvas did not render all three type labels");}
    catch (error) {throw Error(error.message + ": " + JSON.stringify(renderedCards()));}
    await closeNative();
    controller.cases.push({id: "content-filters-and-native-labels", explicitExploreMore: true, stablePosition: true, standardText: labels.length});

    await verifyWebEditors(false);
    await saveFromMenu();
    await ready(() => !session().dirty && !session().busy, "The URL fixture did not save");
    check(await host.view.documentSession.openElasticFile(saved), "Cannot reopen the original native-handoff fixture after new interaction validation");

    controller.phase = "ask and remember safe lock";
    await openNative(saved);
    const fileCard = await ready(() => nativeNode(originTitle), "Native Canvas did not render the saved Markdown card");
    await drag(fileCard, 50, 42);
    const nativeGeometry = await ready(async () => {
      const current = await geometry(saved, origin.path);
      return current[0] !== initialGeometry[0] || current[1] !== initialGeometry[1] ? current : false;
    }, "Native Canvas did not save the trusted move");
    await focus(host);
    const lockAction = await ready(() => modalButton("elastic.lock"), "Parallel edit choice was not shown on the same saved document");
    check(session().nativeOpen && session().locked, "Ask did not enforce the safe pre-answer lock");
    check(lockAction.classList.contains("mod-cta"), "Lock was not the default primary choice");
    await captureElement("elastic-native-lock.png", lockAction.closest(".modal"));
    await click(await ready(rememberToggle, "Remember my choice control missing"));
    await click(lockAction);
    await ready(async () => (await p.loadData()).canvasViewSettings?.elastic?.values?.parallelEditing === "lock",
      "Remember choice did not persist through the settings queue");
    await ready(() => !window.document.querySelector(".modal-container .modal"), "Native lock dialog did not dismiss");
    await focus(host);
    check(session().locked && !session().isEditable(), "Remembered lock released editing while native is open");
    const lockedBefore = session().dirty;
    const lockedCard = hittableCard(origin.path);
    const lockedId = session().visibleMembers().find(member => member.nodeId === origin.path)?.id;
    check(lockedId && session().startMove(lockedId, false) === null, "Locked document admitted a captured edit");
    if (lockedCard) await drag(lockedCard, 43, 26);
    command("kplex-save-canvas");
    await wait(220);
    check(session().dirty === lockedBefore && JSON.stringify(await geometry(saved, origin.path)) === JSON.stringify(nativeGeometry),
      "Locked K-Plex drag or Save changed the persisted native position");
    controller.cases.push({id: "native-overlap-remember-lock", nativeGeometry, persistedPolicy: "lock",
      trustedLockedDrag: Boolean(lockedCard)});

    controller.phase = "native close and settled K-Plex save";
    await closeNative();
    await openNative(saved);
    await focus(host);
    await wait(250);
    check(session().locked && !modalButton("elastic.lock"), "Remembered lock did not suppress the next overlap prompt");
    await closeNative();
    check(!session().conflict && session().isEditable(), "Native close did not re-admit the current file");
    const reread = session().visibleMembers().find(member => member.nodeId === origin.path)?.position;
    const nativeNow = JSON.parse(await app.vault.read(saved));
    const rawSeed = nativeNow.nodes.find(node => node.file === origin.path);
    check(reread && reread.x === (rawSeed.x + rawSeed.width / 2) / nativeNow.kplex.scale
      && reread.y === (rawSeed.y + rawSeed.height / 2) / nativeNow.kplex.scale,
    "K-Plex did not reconcile geometry from the native edit");
    await ready(() => p.getIndexDiagnosticsStatus().upToDate, "Small indexing did not settle before the geometry-only interval", 60000);
    const beforeWork = work();
    await drag(await revealCard(origin.path), 49, 35);
    await ready(() => session().dirty, "Trusted body move did not dirty the Elastic document");
    retainDraft();
    check(command("kplex-save-canvas") !== false, "Unlocked named Save command refused editing");
    await ready(() => !session().busy && !session().dirty, "K-Plex geometry save did not settle");
    let kplexGeometry = await geometry(saved, origin.path);
    check(JSON.stringify(kplexGeometry) !== JSON.stringify(nativeGeometry), "K-Plex geometry edit did not become durable");
    await wait(350);
    await ready(() => p.getIndexDiagnosticsStatus().upToDate, "Indexing did not settle after the geometry-only save", 45000);
    const afterWork = work();
    check(afterWork.fullBuilds === beforeWork.fullBuilds, "A geometry-only Canvas save triggered a full semantic build");
    const resolved = app.metadataCache.resolvedLinks[saved.path] ?? {};
    const unresolved = app.metadataCache.unresolvedLinks[saved.path] ?? {};
    controller.cases.push({id: "close-reread-and-geometry-save", nativeGeometry, kplexGeometry,
      beforeWork, afterWork, canvasLinkMap: {resolved: Object.keys(resolved).length, ownsSeed: origin.path in resolved,
        unresolved: Object.keys(unresolved).length}});
    await captureElement("elastic-native-canvas.png");

    controller.phase = "opt-in autosave after movement";
    await setField("autosave", true);
    const manualBytes = await app.vault.read(saved);
    await drag(await revealCard(origin.path), 28, 19);
    await ready(() => session().dirty, "Trusted body move did not dirty the autosave fixture");
    check(await app.vault.read(saved) === manualBytes, "Automatic file write ran before the settled-edit delay");
    await ready(() => !session().dirty && !session().busy, "Enabled autosave did not commit the settled named edit");
    const autosavedGeometry = await geometry(saved, origin.path);
    check(JSON.stringify(autosavedGeometry) !== JSON.stringify(kplexGeometry), "Autosave did not persist the moved card");
    kplexGeometry = autosavedGeometry;
    await setField("autosave", false);
    controller.cases.push({id: "opt-in-autosave", geometry: autosavedGeometry, deferredUntilSettled: true});

    if (!fileHandoffOnly) {
      controller.phase = "native relationship gate";
      await revealCard(origin.path);
      await setField("alwaysShowGates", true);
      await ready(() => p.index.get(origin.path), "Gate fixture is missing from native canonical source inventory");
      await wait(350);
      const gate = await ready(() => elasticNode(origin.path)?.querySelector('[data-kplex-gate="bottom"]'),
        "Ordinary bottom relationship gate missing");
      const gatePoint = point(gate);
      const canvas = gate.closest(".kplex-plex");
      const displacement = [[4, 90], [0, 60], [45, 70], [-45, 70], [95, 10], [-95, 10]]
        .find(([x, y]) => {
          const hit = window.document.elementFromPoint(gatePoint.x + x, gatePoint.y + y);
          return canvas.contains(hit) && !hit.closest(".kplex-thought, .kplex-edge-hit, .kplex-zoom-controls, .kplex-find, button, input, select, textarea");
        });
      check(displacement, "No unobstructed native Canvas release point beside the gate");
      const autosavedBytes = await app.vault.read(saved);
      check(session().isEditable(), "Native gate fixture was unexpectedly read-only");
      const gatePreview = await drag(gate, ...displacement, at => ({
        connector: Boolean(root()?.querySelector(".kplex-drag-connector")),
        sourceActive: Boolean(root()?.querySelector(".is-connect-origin")),
        sourceConnected: gate.isConnected,
        sourcePoint: at,
        sameViewport: root()?.querySelector(".kplex-plex") === canvas,
        editable: session().isEditable(),
      }));
      const composer = () => window.document.querySelector(".modal-container .kplex-add-related-form");
      await ready(composer, "Gate drag did not open the shared relationship composer (" + JSON.stringify(gatePreview) + ")");
      win.webContents.sendInputEvent({type: "keyDown", keyCode: "Escape"});
      win.webContents.sendInputEvent({type: "keyUp", keyCode: "Escape"});
      await ready(() => !composer(), "Relationship composer did not honor native Escape");
      check(!session().dirty && await app.vault.read(saved) === autosavedBytes, "Cancelling gate authoring moved a card or changed the Canvas");
      controller.cases.push({id: "native-relationship-gate", sharedRelationshipComposer: true, cancelledWithoutChange: true});
    }

    controller.phase = "allow overlap and reject current-byte conflict";
    await setField("parallelEditing", "ask");
    await openNative(saved);
    await focus(host);
    await click(await ready(() => modalButton("elastic.allow"), "Keep editing both action missing"));
    check(session().nativeOpen && session().allowsParallel && session().isEditable(), "Explicit parallel choice did not enable editing");
    check((await p.loadData()).canvasViewSettings?.elastic?.values?.parallelEditing === "ask",
      "One-time parallel choice unexpectedly changed the saved preference");
    await ready(() => !window.document.querySelector(".modal-container .modal"), "Native parallel dialog did not dismiss");
    await focus(host);
    await drag(await revealCard(origin.path), 61, 43);
    await ready(() => session().dirty, "Allowed parallel body move did not create an editable draft");
    retainDraft();

    const processFile = app.vault.process;
    const descriptor = Object.getOwnPropertyDescriptor(app.vault, "process");
    let injected = false, rejected = false;
    intercepted = () => {
      if (descriptor) Object.defineProperty(app.vault, "process", descriptor);
      else delete app.vault.process;
      intercepted = undefined;
    };
    // Place an actual independent Vault write between Save's captured base and
    // its next compare callback. No simulated adapter replaces either mutation.
    app.vault.process = function(file, change, options) {
      if (file !== saved || injected) return processFile.call(this, file, change, options);
      injected = true;
      return processFile.call(this, file, bytes => {
        const updated = JSON.parse(bytes);
        updated.externalReceipt = {value: name};
        return JSON.stringify(updated);
      }).then(() => processFile.call(this, file, current => {
        try { return change(current); } catch (error) { rejected = true; throw error; }
      }, options));
    };
    check(command("kplex-save-canvas") !== false, "Parallel-edit Save was refused before reaching its compare guard");
    await ready(() => injected && rejected && session().conflict && !session().busy, "The exact-byte write guard did not reject the intervening external revision", 20000);
    intercepted();
    const guarded = JSON.parse(await app.vault.read(saved));
    check(session().dirty && guarded.externalReceipt?.value === name,
      "The guarded conflict discarded the draft or overwrote the independent revision");
    check(JSON.stringify(await geometry(saved, origin.path)) === JSON.stringify(kplexGeometry),
      "The rejected draft escaped to disk");
    const draftKey = session().getIntent().draft;
    await ready(async () => draftKey && Boolean((await session().drafts.read(draftKey))?.baseBytes),
      "Recoverable conflict draft did not reach its vault-local store", 10000);
    controller.cases.push({id: "parallel-opt-in-cas-conflict", injected, rejected, draftDurable: true});

    controller.phase = "restore the dirty workspace view";
    const savedState = structuredClone(host.getViewState());
    check(savedState.state?.plexSession?.elastic?.draft === draftKey, "Native workspace state omitted the durable draft key");
    await closeNative();
    await host.setViewState({type: "empty"});
    await host.setViewState(savedState);
    await host.view.waitUntilReady();
    await focus(host);
    await ready(() => session()?.dirty && session().conflict && session().getIntent().draft === draftKey,
      "Native view remount did not restore the preserved conflict draft", 20000);
    retainDraft();
    check(JSON.parse(await app.vault.read(saved)).externalReceipt?.value === name,
      "Recovering the dirty view changed the independent revision");
    controller.cases.push({id: "native-view-remount-draft-recovery", fullApplicationRestart: false});

    controller.phase = "native Sidecar";
    const seedCard = await revealCard(origin.path);
    await click(seedCard);
    await wait(500);
    check(!p.sidecarLeaves.get(host), "Single click opened an editor");
    await doubleClick(seedCard);
    const sidecar = await ready(() => p.sidecarLeaves.get(host)?.view.file === origin && p.sidecarLeaves.get(host),
      "Double-click did not open the original note in this Canvas's Sidecar");
    check(sidecar !== host && p.isManagedSidecarLeaf(sidecar), "The Note editor has no exact Sidecar ownership");
    controller.cases.push({id: "native-sidecar", singleClickOpenedEditor: false, ownedSidecar: true});
    controller.status = "passed";
  } catch (error) {
    controller.error = String(error?.stack ?? error);
    if (rendererErrors.length) controller.error += "\nRenderer errors: " + JSON.stringify(rendererErrors);
    controller.status = "failed";
  } finally {
    window.removeEventListener("error", onRendererError);
    controller.lastPhase = controller.phase;
    controller.phase = "cleanup";
    const clean = [];
    /** Restore independent owners even if an earlier restoration fails. */
    const cleanup = async (label, effect) => {
      try { await effect(); clean.push({label, ok: true}); }
      catch (error) { clean.push({label, ok: false, error: String(error)}); }
    };
    await cleanup("compare-observer", () => {intercepted?.();});
    await cleanup("owned-leaves", async () => {
      retainDraft();
      if (host && p.sidecarLeaves.has(host)) await p.closeSidecar(host);
      native?.detach();
      host?.detach();
    });
    await cleanup("drafts", async () => {
      for (const [draft, owner] of controller.draftOwners) {
        await owner.draftWork;
        await owner.drafts.remove(draft);
        check(!await owner.drafts.read(draft), "Owned recovery record still exists");
      }
    });
    await cleanup("settings", async () => {
      if (JSON.stringify(p.settings) === JSON.stringify(originalSettings)) return;
      p.settings = originalSettings;
      await p.saveSettings(false, false);
      await p.settingsWriteQueue;
    });
    await cleanup("fixture", async () => {
      if (!runScale) for (const file of owned.reverse()) if (app.vault.getFileByPath(file.path) === file) await app.vault.delete(file, true);
      if (folder?.path === name && app.vault.getFolderByPath(name) === folder) await app.vault.delete(folder, true);
      check(!app.vault.getFolderByPath(name), "Owned Canvas fixture folder survived");
    });
    if (previousBounds) await cleanup("window-geometry", async () => {
      win.unmaximize();
      if (win.isMaximized()) await wait(100);
      win.setBounds(previousBounds);
    });
    await cleanup("active-workspace-leaf", async () => {
      if (baselineLeaf?.view.containerEl.isConnected) await focus(baselineLeaf);
    });
    controller.cleanup = clean;
    controller.done = true;
  }
}

try {
  assert.equal(realpathSync(cli("vault", "info=path").replace(/^path\s+/u, "")), target.vault, "CLI returned another vault");
  assert(!evaluate("JSON.stringify(Boolean(window[" + JSON.stringify(controllerKey) + "]))"), "Another Elastic controller owns this vault");
  run = createValidationRun(scale ? "elastic-canvas-scale" : "elastic-canvas-native");
  console.log("Elastic native evidence: " + run.directory);
  if (process.argv.includes("--stage-local")) {
    stageBackup = new Map(artifacts.map(/** Preserve the existing disposable vault installation exactly. */ name =>
      [name, readFileSync(join(target.pluginDir, name))]));
    for (const [name, bytes] of stageBackup) writeFileSync(join(run.directory, "previous-" + name), bytes);
    for (const name of artifacts) copyFileSync(join(source, name), join(target.pluginDir, name));
    cli("plugin:reload", "id=k-plex", "filter=community");
    await until(() => evaluate('JSON.stringify(Boolean(app.plugins.plugins["k-plex"]?.layoutReady && !app.plugins.plugins["k-plex"].isStartupInitializing()))'),
      "Staged build did not initialize", 30000);
  }
  assert(evaluate('JSON.stringify(Boolean(app.plugins.plugins["k-plex"]?.layoutReady && !app.plugins.plugins["k-plex"].isStartupInitializing()))'),
    "Open Small and wait for the exact staged K-Plex build to initialize");
  beforeHashes = hashes(source);
  assert.deepEqual(hashes(target.pluginDir), beforeHashes, "Stage and reload the exact build:local artifacts before this lane");
  settingsBefore = readFileSync(snapshots.settings);
  enablementBefore = readFileSync(snapshots.enablement);
  writeFileSync(join(run.directory, "previous-settings.json"), settingsBefore);
  report.artifacts = beforeHashes;
  report.host = cli("version");
  evaluate("void (" + nativeAcceptance.toString() + ")(" + [controllerKey, fixtureName, run.directory, scale, handoffOnly, webEditorOnly,
    bookmarksAndProfile, textCards, saveMenu, textSizing].map(value => JSON.stringify(value)).join(",")
    + "); JSON.stringify(true)");
  started = true;
  const status = await until(() => {
    const value = evaluate("JSON.stringify((()=>{const c=window[" + JSON.stringify(controllerKey)
      + "];return c&&{done:c.done,phase:c.phase,status:c.status,lastPhase:c.lastPhase,cases:c.cases,error:c.error,cleanup:c.cleanup}})())");
    report.native = value;
    return value?.done && value;
  }, "Elastic native workflow deadline exceeded", scale ? 600000 : 180000);
  assert.equal(status.status, "passed", status.error);
  assert(status.cleanup.every(row => row.ok), JSON.stringify(status.cleanup));
  assert.deepEqual(hashes(target.pluginDir), beforeHashes);
  report.status = "passed";
} catch (error) {
  report.status = "failed";
  report.error = String(error?.stack ?? error);
  console.error(error);
  process.exitCode = 1;
} finally {
  if (started) {
    try {
      const key = "window[" + JSON.stringify(controllerKey) + "]";
      evaluate("JSON.stringify(!!" + key + " && (" + key + ".cancelled=true))");
      const settled = await until(() => evaluate("JSON.stringify(!" + key + " || " + key + ".done)"),
        "Elastic native controller did not settle for cleanup", 30000);
      assert(settled);
      evaluate("JSON.stringify(delete " + key + ")");
      assert(!existsSync(join(target.vault, fixtureName)), "Owned fixture folder remains");
      assert.deepEqual(hashes(target.pluginDir), beforeHashes, "Installed exact-build artifacts changed");
      assert(enablementBefore.equals(readFileSync(snapshots.enablement)), "Community enablement bytes changed");
      const settingsAfter = readFileSync(snapshots.settings);
      if (!settingsBefore.equals(settingsAfter)) {
        // Restore arbitrary original formatting only after the actual settings
        // owner has restored every value. Never overwrite an unexpected setting.
        assert.deepEqual(JSON.parse(settingsAfter.toString("utf8")), JSON.parse(settingsBefore.toString("utf8")));
        writeFileSync(snapshots.settings, settingsBefore);
      }
      report.nativeCleanupVerified = true;
    } catch (error) {
      report.cleanupError = String(error?.stack ?? error);
      report.status = "failed";
      console.error(error);
      process.exitCode = 1;
    }
  }
  if (report.status === "passed" && process.argv.includes("--reload")) {
    try {
      report.reload = await runElasticVaultReload({evaluate, target});
      assert.deepEqual(hashes(target.pluginDir), beforeHashes, "Vault reload changed the installed build");
    } catch (error) {
      report.reload = {status: "failed", error: String(error?.stack ?? error)};
      report.status = "failed";
      console.error(error);
      process.exitCode = 1;
    }
  }
  if (stageBackup) {
    try {
      for (const [name, bytes] of stageBackup) writeFileSync(join(target.pluginDir, name), bytes);
      cli("plugin:reload", "id=k-plex", "filter=community");
      for (const [name, bytes] of stageBackup) assert(bytes.equals(readFileSync(join(target.pluginDir, name))), "Original artifact was not restored");
      report.stageRestored = true;
    } catch (error) {
      report.stageRestoreError = String(error?.stack ?? error);
      report.status = "failed";
      console.error(error);
      process.exitCode = 1;
    }
  }
  try {
    if (run) writeFileSync(join(run.directory, "elastic-native.json"), JSON.stringify(report, null, 2) + "\n");
  } finally {
    try { run?.complete(); } finally { lock.release(); }
  }
}
