/** Observe a durable draft through a real reload of the selected disposable vault renderer. */
import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {setTimeout as delay} from "node:timers/promises";

/** Open one owned Elastic draft through native workspace state, then await the real draft transaction. */
async function prepareElasticReload(folder, token) {
  const marker = window.__kplexElasticVaultReload = {token, visited: false};
  try {
    const p = app.plugins.plugins["k-plex"], workspace = app.workspace;
    if (!p?.index || app.vault.getFolderByPath(folder)) throw Error("Cannot start exact Elastic reload fixture");
    const baseline = workspace.getMostRecentLeaf(), native = require("@electron/remote").getCurrentWindow();
    marker.baseline = baseline && Reflect.get(baseline, "id");
    marker.nativeWindow = native.id;
    marker.timeOrigin = performance.timeOrigin;
    await app.vault.createFolder(folder);
    const seed = await app.vault.create(folder + "/Starting point.md", "# Starting point\n");
    const neighbor = await app.vault.create(folder + "/Draft addition.md", "# Draft addition\n");
    const host = workspace.getLeaf("tab");
    await host.setViewState({type: "k-plex-react-view", active: true,
      state: {plexSession: {version: 1, centerPath: seed.path, plexView: {version: 1, id: "elastic"}}}});
    await host.view.waitUntilReady();
    await workspace.revealLeaf(host);
    const session = host.view.documentSession.elastic;
    const until = async (probe, limit = 12000) => {
      const end = Date.now() + limit;
      while (Date.now() < end) {
        const result = await probe();
        if (result) return result;
        await new Promise(resolve => window.setTimeout(resolve, 50));
      }
      throw Error("Elastic draft did not become durable before reload");
    };
    await until(() => session?.visibleMembers().length === 1 && session.isEditable());
    const page = p.index.getVaultSearchPage(neighbor.path, neighbor);
    if (!page) throw Error("Detached exact file could not be resolved");
    session.admit(page, {x: 400, y: 180});
    const markdown = "A **draft** that belongs to this canvas.";
    session.addTextCard({x: 100, y: 350});
    const textId = session.editingTextCard;
    if (!textId) throw Error("The draft text editor did not open");
    session.changeTextCard(textId, markdown);
    session.editTextCard(undefined);
    const neighborId = session.visibleMembers().find(member => member.nodeId === neighbor.path)?.id;
    if (!neighborId) throw Error("The draft's connection target is missing");
    session.connect(textId, neighborId);
    const key = session.getIntent().draft;
    if (!key || !session.dirty || session.visibleMembers().length !== 2) throw Error("Elastic draft was not committed");
    await until(async () => (await session.drafts.read(key))?.bytes.includes(markdown));
    marker.facts = {draft: key, exactCenter: seed.path, added: neighbor.path, leaf: Reflect.get(host, "id"),
      text: {id: textId, markdown, neighbor: neighborId},
      members: session.visibleMembers().map(node => [node.nodeId, node.position]), workspaceType: host.getViewState().type};
    marker.visited = true;
  } catch (error) {
    marker.error = String(error?.stack ?? error);
  }
}

/** Record the real workspace and IndexDB restoration without requesting another file open. */
function restoredElasticReload(folder, baseline) {
  const leaf = app.workspace.getLeavesOfType("k-plex-react-view").find(candidate =>
    candidate.getViewState().state?.plexSession?.elastic?.draft === baseline.facts.draft);
  if (!leaf) return null;
  const session = leaf.view.documentSession?.elastic;
  if (!session?.dirty || session.busy) return null;
  const {id} = baseline.facts.text;
  return {timeOrigin: performance.timeOrigin, center: leaf.view.documentSession.centerPath, key: session.getIntent().draft,
    text: {id, markdown: session.member(id)?.textCard?.markdown, neighbor: session.textCardConnections(id)[0]?.member.id},
    members: session.visibleMembers().map(node => [node.nodeId, node.position]), leaf: Reflect.get(leaf, "id"),
    domCount: leaf.view.containerEl.querySelectorAll(".kplex-node").length, fixtureExists: Boolean(app.vault.getFolderByPath(folder))};
}

/** Independently retire only leaves, records and files this native scenario created. */
async function cleanElasticReload(folder, baseline) {
  const state = window.__kplexElasticVaultReloadCleanup = {};
  try {
    const workspace = app.workspace;
    const vault = app.vault;
    for (const leaf of workspace.getLeavesOfType("k-plex-react-view")) {
      const plex = leaf.getViewState().state?.plexSession;
      if (!plex?.centerPath?.startsWith(folder + "/")) continue;
      const session = leaf.view.documentSession?.elastic;
      const key = session?.getIntent().draft ?? baseline?.facts?.draft;
      const store = session?.drafts;
      leaf.detach();
      await session?.draftWork;
      if (key && store) await store.remove(key);
    }
    const root = vault.getFolderByPath(folder);
    if (root && root.path === folder) await vault.delete(root, true);
    const restore = baseline?.baseline && workspace.getLeafById(baseline.baseline);
    if (restore) await workspace.revealLeaf(restore);
    delete window.__kplexElasticVaultReload;
    state.complete = !vault.getFolderByPath(folder);
  } catch (error) {
    state.error = String(error?.stack ?? error);
  }
}

/** Reload only the verified selected renderer; no other vault window is closed or restarted. */
export async function runElasticVaultReload({evaluate, target}) {
  const folder = "__kplex_elastic_reload_" + randomUUID().slice(0, 10), token = randomUUID();
  let baseline, aftermath, cleanup;
  /** Poll only genuinely durable milestones with a fixed deadline. */
  const until = async (probe, label, timeout = 25000) => {
    const end = Date.now() + timeout;
    let lastError;
    do {
      try {
        const answer = probe();
        if (answer) return answer;
      } catch (error) {lastError = error;}
      await delay(350);
    } while (Date.now() < end);
    throw Error(label + (lastError ? ": " + String(lastError) : ""));
  };
  try {
    evaluate("void (" + prepareElasticReload.toString() + ")(" + JSON.stringify(folder) + "," + JSON.stringify(token) + "); JSON.stringify(true)");
    baseline = await until(() => {
      const result = evaluate("JSON.stringify(window.__kplexElasticVaultReload??null)");
      return result?.error || result?.visited ? result : null;
    }, "Draft setup did not finish");
    assert(!baseline.error, baseline.error);
    assert.equal(baseline.token, token);
    await until(() => readFileSync(join(target.config, "workspace.json"), "utf8").includes(baseline.facts.draft),
      "Obsidian workspace file did not retain the draft pointer");
    const prepare = "(()=>{const w=require('@electron/remote').getCurrentWindow();"
      + "if(w.id!==" + JSON.stringify(baseline.nativeWindow) + "||window.__kplexElasticVaultReload?.token!==" + JSON.stringify(token)
      + ")throw Error('Wrong native window or fixture');"
      + "window.setTimeout(()=>w.webContents.reload(),100);return JSON.stringify(true)})()";
    assert(evaluate(prepare));
    aftermath = await until(() => {
      const result = evaluate("JSON.stringify((" + restoredElasticReload.toString() + ")("
        + JSON.stringify(folder) + "," + JSON.stringify(baseline) + "))");
      return result?.timeOrigin !== baseline.timeOrigin && result;
    }, "Elastic draft did not restore across the selected vault renderer reload", 45000);
    assert.equal(aftermath.key, baseline.facts.draft);
    assert.equal(aftermath.center, baseline.facts.exactCenter);
    assert.equal(aftermath.leaf, baseline.facts.leaf);
    assert(aftermath.fixtureExists);
    assert.deepEqual(aftermath.members, baseline.facts.members);
    assert.deepEqual(aftermath.text, baseline.facts.text);
  } finally {
    evaluate("void (" + cleanElasticReload.toString() + ")(" + JSON.stringify(folder) + "," + JSON.stringify(baseline ?? null) + "); JSON.stringify(true)");
    cleanup = await until(() => {
      const state = evaluate("JSON.stringify(window.__kplexElasticVaultReloadCleanup??null)");
      return state?.error || state?.complete ? state : null;
    }, "Elastic reload fixture cleanup timed out");
    assert(!cleanup.error, cleanup.error);
    evaluate("JSON.stringify(delete window.__kplexElasticVaultReloadCleanup)");
  }
  return {status: "passed", rendererReloaded: true, electronProcessRetained: true, draftCards: aftermath.members.length + 1, textDraftRestored: true,
    workspaceLeafPreserved: true, cleanup: cleanup.complete};
}
