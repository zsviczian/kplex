/** Exact-build configuration, rendering and plugin-reload acceptance in disposable Small. */
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {homedir} from "node:os";
import {join, resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {runControlledProbe} from "./controlledProbe.mjs";
import {acquireHostLock} from "./hostLock.mjs";
import {validateTarget} from "./runner.mjs";

/** Exercise the public API through the loaded bundle, with independently observed native paint. */
async function scenario(app, controller) {
  let plugin = app.plugins.plugins["k-plex"], api = window.kplexApi?.v1, leaf;
  if (!api || app.setting.isOpen || app.vault.getMarkdownFiles().length >= 1000) throw Error("Open disposable Small with Settings closed");
  const layout = app.workspace.getLayout(), path = plugin.manifest.dir + "/data.json", owned = [], cases = [];
  const suffix = crypto.randomUUID().slice(0, 8), type = "API type " + suffix, field = "API parent " + suffix, inverse = "API child " + suffix;
  const normalized = field.toLowerCase().replaceAll(" ", "-"), lensId = "api-lens-" + suffix, paletteId = "api-palette-" + suffix;
  const prop = "Note type";
  controller.progress = {phase: "preparation", cases};

  /** Fail with the exact native observation while respecting the controller's lifetime. */
  const check = (condition, message) => {if (controller.closed || !condition) throw Error(message);};
  /** Capture bounded current values, including the machine error if the operation failed. */
  const value = result => {check(result?.ok, "Public API: " + JSON.stringify(result));return result.value;};
  /** Wait for normal committed paint and graph publication without changing scheduling. */
  const until = async (read, message) => {
    const end = Date.now() + 30000;
    let result;
    while (!(result = read())) {
      check(Date.now() < end, message);
      await new Promise(resolve => window.setTimeout(resolve, 50));
    }
    return result;
  };
  /** Create nonce-named notes owned by this probe. */
  const create = async (name, body) => {
    const file = await app.vault.create("__kplex_api_" + suffix + "_" + name + ".md", body);
    owned.push(file);return file;
  };
  /** Admit each test transaction through the same public review and confirmation as CLI callers. */
  const apply = async edits => {
    const preview = value(api.configuration.previewEdits({edits}));
    const receipt = value(await api.configuration.applyEdits({previewId: preview.previewId, confirm: true}));
    check(receipt.state === "saved" && receipt.verified, "Write was not verified: " + JSON.stringify(receipt));
    return receipt;
  };
  /** Reload the actual executable and reacquire all lifetime-owned API handles. */
  const reload = async () => {
    await app.plugins.disablePlugin("k-plex");
    await app.plugins.enablePlugin("k-plex");
    plugin = app.plugins.plugins["k-plex"];
    check(await plugin?.whenInitialized(), "K-Plex reload did not initialize");
    api = window.kplexApi.v1;
  };

  try {
    await until(() => !plugin.isStartupInitializing() && !plugin.index.hasActiveSemanticPreparation(), "Initial K-Plex startup did not settle");
    const caps = value(api.capabilities());
    check(caps.configuration.operations.includes("previewEdits") && caps.operations.includes("inspectStyle"), "Configuration capability discovery");
    const target = await create("target", "Owned target.\n");
    const source = await create("source", "---\n" + JSON.stringify(prop) + ": " + JSON.stringify(type) + "\n" +
      JSON.stringify(field) + ": " + JSON.stringify("[[" + target.basename + "]]") + "\n---\n");
    const invalid = api.configuration.previewEdits({edits: [{kind: "pin", action: "add", path: "__missing_" + suffix + ".md"}]});
    check(invalid.error?.code === "NOT_FOUND", "Missing pin target accepted");
    const stale = value(api.configuration.previewEdits({edits: [{kind: "pin", action: "add", path: target.path}]}));
    const edits = [
      {kind: "ontology", edit: {kind: "assign", field, role: "parent", partner: inverse, createPartner: true}},
      {kind: "preference", key: "noteTypeField", value: prop},
      {kind: "palette", action: "set", id: paletteId, value: {name: "API ink " + suffix, light: "#123456", dark: "#123456"}},
      {kind: "node-style", action: "set", selector: type, style: {icon: "book-open", borderColor: {kind: "palette", id: paletteId}, strokeWidth: 3}},
      {kind: "relationship-style", action: "set", field, style: {strokeColor: "#a06020", strokeWidth: 3, showLabel: true},
        inverse: {field: inverse, style: {strokeColor: "#b02060", strokeStyle: "dashed"}}},
      {kind: "lens", action: "set", id: lensId, value: {name: "API lens", mode: "style", scope: "node",
        expression: "node.path == " + JSON.stringify(source.path), style: {node: {borderColor: "#127cc1"}}}},
      {kind: "pin", action: "add", path: source.path},
    ];
    const preview = value(api.configuration.previewEdits({edits}));
    check((await api.configuration.applyEdits({previewId: preview.previewId, confirm: false})).error?.code === "CONFIRMATION_REQUIRED", "Confirmation was bypassed");
    const result = value(await api.configuration.applyEdits({previewId: preview.previewId, confirm: true}));
    check(result.verified && result.readback.hierarchyLinkStyles[normalized].strokeColor === "#a06020", "Combined disk readback " + JSON.stringify(result));
    check((await api.configuration.applyEdits({previewId: stale.previewId, confirm: true})).error?.code === "STALE_REVISION", "Superseded preview applied");
    check((await api.configuration.applyEdits({previewId: preview.previewId, confirm: true})).error?.code === "STALE_REVISION", "Consumed preview replayed");
    cases.push("mixed durable save, inverse readback, missing-target refusal, explicit confirmation and stale-token refusal");

    controller.progress.phase = "native renderer";
    leaf = app.workspace.getLeaf("tab");
    await leaf.setViewState({type: "k-plex-react-view", active: true});await leaf.view.waitUntilReady();
    plugin.notifyNavigation(source.path, leaf);
    const canvas = await until(() => value(api.canvases()).find(row => row.root === source.path && row.surface === "main"), "Owned Plex did not center");
    const scene = () => api.canvas({canvasId: canvas.id}).value;
    /** Resolve the exact public occurrence and separately locate its painted native element. */
    const card = () => [...leaf.view.contentEl.querySelectorAll(".kplex-thought.kplex-role-center")].find(row => row.dataset.kplexPath === source.path);
    const inspect = kind => {
      const current = scene();
      const id = kind === "node" ? current?.occurrences.find(row => row.nodeId === source.path && row.role === "center")?.id
        : current?.connections.find(row => row.definition === normalized && row.targetNodeId === target.path)?.id;
      return id ? api.inspectStyle({canvasId: canvas.id, kind, id}) : undefined;
    };
    const stroke = id => [...leaf.view.contentEl.querySelectorAll(".kplex-edge-hit")].find(row => row.dataset.kplexEdgeId === id)
      ?.parentElement?.querySelector(".kplex-edge-visible")?.getAttribute("stroke");
    const node = await until(() => {
      const style = inspect("node")?.value;
      return style?.effective.icon === "book-open" && card() && window.getComputedStyle(card()).borderColor === "rgb(18, 52, 86)" ? style : null;
    }, "The saved note type style did not reach native paint");
    const link = await until(() => {
      const style = inspect("link")?.value;
      return style?.effective.strokeWidth === 3 && stroke(style.target.id) === "#a06020" ? style : null;
    }, "The saved ontology style did not reach the native connector");
    check(node.layers.some(layer => layer.sources.some(source => source.kind === "note-type")) &&
      link.layers.some(layer => layer.sources.some(source => source.kind === "ontology")), "Effective styles lack configured sources");
    const enabled = await apply([{kind: "lens", action: "enable", id: lensId, enabled: true}]);
    await until(() => inspect("node")?.value?.effective.borderColor === "#127cc1" &&
      window.getComputedStyle(card()).borderColor === "rgb(18, 124, 193)", "Enabled lens did not override native paint");
    const withLens = value(inspect("node"));
    check(withLens.withoutStyleLenses.borderColor.id === paletteId && withLens.layers[withLens.winners.borderColor].sources[0].id === lensId,
      "Lens-free baseline or winning source is incorrect");
    const rollback = value(api.configuration.previewRollback({rollbackId: enabled.rollbackId}));
    check(value(await api.configuration.applyEdits({previewId: rollback.previewId, confirm: true})).verified, "Reviewed rollback did not verify");
    await until(() => inspect("node")?.value?.effective.borderColor?.id === paletteId &&
      window.getComputedStyle(card()).borderColor === "rgb(18, 52, 86)", "Rollback did not restore lens-off native paint");
    cases.push("actual canvas note and connector paint with lenses off, lens winner, and reviewed rollback");

    controller.progress.phase = "plugin reload";
    const pending = value(api.configuration.previewEdits({edits: [{kind: "lens", action: "enable", id: lensId, enabled: true}]}));
    const originalApi = api;
    leaf.detach();leaf = undefined;
    await reload();
    check(originalApi.configuration.read({section: "lenses"}).error?.code === "API_UNAVAILABLE", "Retired API still reads settings");
    check((await api.configuration.applyEdits({previewId: pending.previewId, confirm: true})).error?.code === "STALE_REVISION", "Preview survived reload");
    check(value(api.configuration.read({section: "lenses"})).items.some(row => row.id === lensId && !row.enabled), "Disabled lens did not persist");
    check(value(api.configuration.read({section: "pins"})).items.some(row => row.path === source.path && row.state === "ready"), "Pin did not persist");
    check(value(api.configuration.read({section: "nodeStyles"})).items.some(row => row.selector === "#" + type), "Node style did not persist");
    check(value(api.configuration.read({section: "relationshipStyles"})).items.some(row => row.field === normalized && row.configured), "Ontology style did not persist");
    await apply([{kind: "lens", action: "remove", id: lensId}]);
    check(!value(api.configuration.read({section: "lenses"})).items.some(row => row.id === lensId), "Lens removal did not publish");
    cases.push("real plugin reload, saved settings reuse, retired tokens and durable lens removal");
    return {cases};
  } finally {
    const errors = [];
    /** Restore each owned resource even if another restoration fails. */
    const clean = async run => {try {await run();} catch (error) {errors.push(String(error));}};
    await clean(() => leaf?.detach());
    for (const file of owned) await clean(async () => {
      if (!file.path.startsWith("__kplex_api_" + suffix + "_")) throw Error("Fixture identity changed");
      if (app.vault.getFileByPath(file.path) === file) await app.vault.delete(file, true);
    });
    await clean(() => app.plugins.plugins["k-plex"]?.settingsWriteQueue);
    await clean(() => app.plugins.disablePlugin("k-plex"));
    await clean(() => app.vault.adapter.write(path, controller.originalData));
    await clean(() => app.plugins.enablePlugin("k-plex"));
    await clean(() => app.plugins.plugins["k-plex"]?.whenInitialized());
    await clean(() => app.workspace.changeLayout(layout));
    await clean(() => app.vault.adapter.write(path, controller.originalData));
    if (errors.length) throw Error("Configuration probe cleanup: " + errors.join("; "));
  }
}

/** Entry point for an exact-build staging caller that already owns the native host lock. */
export async function runPublicApiSettingsProbe() {
  assert.equal(process.env.KPLEX_TEST_VAULT_NAME, "kplex-test-small", "Explicit disposable Small vault required");
  const target = validateTarget({vaultName: process.env.KPLEX_TEST_VAULT_NAME,
    vaultPath: process.env.KPLEX_TEST_VAULT_PATH, configDir: process.env.KPLEX_TEST_CONFIG_DIR});
  const original = readFileSync(join(target.pluginDir, "data.json"), "utf8");
  return runControlledProbe("public-api-settings", scenario, "c.originalData=" + JSON.stringify(original) + ";", [
    "src/application/configurationEdits.ts", "src/application/PublicApiSettingsConfiguration.ts", "src/publicApi/createPublicApi.ts",
    "src/main.ts", "src/ui/publicCanvasStyle.ts",
  ]);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const profile = process.env.KPLEX_OBSIDIAN_USER_DATA ?? (process.platform === "win32" ? join(process.env.APPDATA, "obsidian")
    : process.platform === "darwin" ? join(homedir(), "Library", "Application Support", "obsidian")
      : join(process.env.XDG_CONFIG_HOME ?? join(homedir(), ".config"), "obsidian"));
  const lock = acquireHostLock({userDataPath: profile});
  try {await runPublicApiSettingsProbe();} finally {lock.release();}
}
