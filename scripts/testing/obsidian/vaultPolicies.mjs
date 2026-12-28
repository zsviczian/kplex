/** Exact-build Windows/macOS desktop checks in the existing disposable Small vault. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {copyFileSync, readFileSync, realpathSync} from "node:fs";
import {join, relative, resolve} from "node:path";
import {homedir} from "node:os";
import {acquireHostLock} from "./hostLock.mjs";
import {obsidianCliExecutable, spawnNativeSync} from "./processTools.mjs";
import {runControlledProbe} from "./controlledProbe.mjs";
import {validateTarget} from "./runner.mjs";

/** Preserve the original storage and workspace while exercising the installed production owners. */
async function scenario(app, c) {
  const assert = (condition, message) => {if (!condition) throw Error(message);};
  const get = () => app.plugins.plugins["k-plex"];
  const delay = ms => new Promise(resolve => window.setTimeout(resolve, ms));
  const until = async (check, message) => {
    const end = Date.now() + 85_000;
    while (!check()) {assert(!c.closed && Date.now() < end, message); await delay(50);}
  };
  const request = task => new Promise((resolve, reject) => {
    task.onsuccess = () => resolve(task.result);
    task.onerror = () => reject(task.error);
  });
  const windowOwner = require("@electron/remote").getCurrentWindow();
  windowOwner.restore(); windowOwner.show(); windowOwner.focus();
  const base = "KplexPolicyProbe-" + Date.now();
  const origin = base + "/Origin.md", privateFolder = base + "/Never", secret = privateFolder + "/Secret.md";
  const privateUrl = "https://excluded.example/policy-probe", goodUrl = "https://visible.example/policy-probe";
  const database = "k-plex-index-v1-" + [...new TextEncoder().encode(app.vault.getName())].map(byte => byte.toString(16).padStart(2, "0")).join("").slice(0, 96);
  const originalLayout = app.workspace.getLayout();
  const writeData = bytes => app.vault.adapter.write(c.dataPath, bytes);
  let stored, disabled = false, folder;
  const restores = [], ownedLeaves = [], bytes = {};
  const disable = async () => {await app.plugins.disablePlugin("k-plex"); disabled = true;};
  const enable = async () => {
    await app.plugins.enablePlugin("k-plex"); disabled = false;
    const plugin = get();
    if (plugin?.whenInitialized) assert(await plugin.whenInitialized(), "Plugin initialization");
    return plugin;
  };
  const checkActive = plugin => plugin.initialIndexComplete && plugin.index.activeSnapshotGeneration
    && !plugin.index.isBuilding() && !plugin.index.getSnapshotPersistenceDiagnostics().active;
  const recordRetirement = (plugin, index) => {
    const retirement = {};
    const tasks = {cache: index.indexedDb.purgePromise, preparation: plugin.indexPreparationTask,
      initial: plugin.initialIndexTask, rebuild: plugin.rebuildTask, sourceRecovery: plugin.initialSourceRecoveryTask};
    for (const [name, task] of Object.entries(tasks)) {
      retirement[name] = task ? "pending" : "absent";
      task?.then(value => {retirement[name] = value === false ? "refused" : "settled";}, () => {retirement[name] = "failed";});
    }
    return retirement;
  };
  try {
    c.progress = {phase: "backup"};
    await get().settingsWriteQueue;
    await disable();
    const databases = await indexedDB.databases();
    stored = {exists: databases.some(row => row.name === database), version: 0, rows: {}};
    if (stored.exists) {
      const db = await request(indexedDB.open(database));
      try {
        stored.version = db.version;
        stored.rows = Object.fromEntries(await Promise.all([...db.objectStoreNames].map(async name => {
          const store = db.transaction(name).objectStore(name);
          const schema = {keyPath: store.keyPath, autoIncrement: store.autoIncrement};
          const indexes = [...store.indexNames].map(indexName => {
            const index = store.index(indexName);
            return {name: indexName, keyPath: index.keyPath, unique: index.unique, multiEntry: index.multiEntry};
          });
          const [keys, values] = await Promise.all([request(store.getAllKeys()), request(store.getAll())]);
          return [name, {keys, values, schema, indexes}];
        })));
        require("node:fs").writeFileSync(c.backupPath, require("node:v8").serialize(stored));
      } finally {db.close();}
    }
    folder = await app.vault.createFolder(base);
    await app.vault.createFolder(privateFolder);
    bytes[origin] = "---\nPolicy child: " + JSON.stringify("[[" + secret + "]]") + "\n---\n[Good](" + goodUrl + ")";
    bytes[base + "/Movable.md"] = "Policy fixture";
    bytes[secret] = "---\naliases: [Policy private name]\n---\n[Secret](" + privateUrl + ")\n[[" + origin + "]]";
    for (const [path, content] of Object.entries(bytes)) await app.vault.create(path, content);
    const settings = JSON.parse(c.originalData);
    Object.assign(settings, {neverIndexPaths: [], navigateOnly: true, lastActivePath: origin,
      embedCentralNode: false, backgroundIndexingEffort: 100, indexBeforeViewDesktop: true, indexingModeDesktop: "eager", urlIndexingMode: "eager"});
    settings.hierarchy = {...settings.hierarchy, children: ["Policy child"]};
    await writeData(JSON.stringify(settings));
    let p = await enable();
    c.progress = {phase: "baseline"};
    await p.activateView();
    await p.ensureIndexReady("vault-policy-test");
    await until(() => checkActive(p) && p.index.get(origin) && p.index.get(secret), "Unfiltered persisted baseline");
    const baseline = {pages: p.index.size, generation: p.index.activeSnapshotGeneration};

    c.progress = {phase: "canvas-read-only", baseline};
    let nativeCalls = 0;
    for (const [host, name] of [[app.vault, "create"], [app.fileManager, "trashFile"], [app.fileManager, "processFrontMatter"]]) {
      const original = host[name];
      host[name] = function(...args) {nativeCalls++; return original.apply(this, args);};
      restores.push(() => {host[name] = original;});
    }
    const addCanvas = async () => {
      const leaf = app.workspace.getLeaf("tab");
      ownedLeaves.push(leaf);
      await leaf.setViewState({type: "k-plex-react-view", active: true});
      await app.workspace.revealLeaf(leaf);
      await leaf.view.waitUntilReady();
      p.notifyNavigation("folder:" + base, leaf);
      return leaf;
    };
    const peer = await addCanvas(), canvas = await addCanvas();
    assert(!p.isCanvasReadOnly(canvas) && !Object.hasOwn(p.settings, "navigateOnly"), "Legacy setting carried into a fresh canvas");
    const viewport = () => canvas.view.contentEl.querySelector(".kplex-plex");
    const gate = () => {
      const nodes = [...(viewport()?.querySelectorAll(".kplex-thought[data-kplex-path]") ?? [])];
      return nodes.find(node => node.dataset.kplexPath === "folder:" + base)?.querySelector(".kplex-gate.has-connections");
    };
    const input = windowOwner.webContents;
    const mouse = (type, x, y) => input.sendInputEvent({type, x, y, ...(type === "mouseMove" ? {} : {button: "left", clickCount: 1})});
    const preview = () => viewport()?.querySelector(".kplex-drag-connector");
    await until(() => gate()?.getBoundingClientRect().width, "Vault folder gate was not rendered");
    windowOwner.focus(); input.focus();
    const drag = () => {
      const box = gate().getBoundingClientRect();
      const x = Math.round(box.x + box.width / 2), y = Math.round(box.y + box.height / 2);
      assert(gate().contains(document.elementFromPoint(x, y)), "Vault folder gate is outside the visible viewport");
      mouse("mouseDown", x, y);
      mouse("mouseMove", x + 24, y + 24);
      return () => mouse("mouseUp", x + 24, y + 24);
    };
    let release = drag();
    try {
      await until(preview, "Editable Vault gate did not start a connection drag");
      p.setCanvasReadOnly(canvas, true);
      await until(() => viewport()?.dataset.kplexReadOnly && !preview(), "Read-only did not cancel the active drag");
    } finally {release();}
    release = drag();
    try {await delay(200); assert(!preview(), "Read-only Vault gate started a connection drag");} finally {release();}
    assert(!p.isCanvasReadOnly(peer), "Read-only state leaked to another canvas");
    const deleted = await p.deleteNode(p.index.get(origin), canvas);
    assert(deleted.reasonKey === "vaultPolicy.writeBlocked" && nativeCalls === 0, "A read-only canvas entered a vault writer");
    assert(p.index.search("Origin", 30, "vault").some(page => page.path === origin), "Read-only disabled search");
    p.notifyNavigation(origin, canvas);
    await until(() => canvas.view.documentSession?.centerPath === origin, "Read-only disabled navigation");

    c.progress = {phase: "exclude", baseline, nativeCalls};
    const excludedReads = [];
    for (const name of ["read", "cachedRead", "readBinary"]) {
      const original = app.vault[name];
      app.vault[name] = function(file, ...args) {
        if (file.path === secret || file.path.startsWith(privateFolder + "/")) excludedReads.push(name);
        return original.call(this, file, ...args);
      };
      restores.push(() => {app.vault[name] = original;});
    }
    await p.setNeverIndexPaths([privateFolder]);
    assert(!p.index.get(secret), "Excluded page survived synchronous publication retirement");
    await p.ensureIndexReady("vault-policy-test");
    await until(() => checkActive(p) && p.index.get(origin) && !p.index.get(secret), "Filtered persisted index did not settle");
    assert(!p.index.search("Policy private name", 30, "vault").some(page => page.path === secret), "Excluded alias in search");
    assert(!p.index.get(privateUrl), "Excluded URL in graph");
    assert(p.index.getNeighborhood(origin)?.children.every(item => item.page.path !== secret), "Excluded relationship");
    assert(excludedReads.length === 0, "Excluded native read");
    const db = await p.index.indexedDb.open();
    for (const name of db.objectStoreNames) {
      const rows = await request(db.transaction(name).objectStore(name).getAll());
      const serialized = JSON.stringify(rows);
      assert(!serialized.includes(secret) && !serialized.includes(privateUrl) && !serialized.includes("Policy private name"), "Excluded payload in " + name);
    }
    const candidate = {pages: p.index.size, generation: p.index.activeSnapshotGeneration};
    const warm = [];
    for (let pass = 0; pass < 2; pass++) {
      c.progress = {phase: "warm-plugin-reload", pass, baseline, candidate};
      await p.settingsWriteQueue; await disable(); p = await enable();
      await p.ensureIndexReady("vault-policy-test");
      await until(() => checkActive(p) && p.index.get(origin), "Filtered warm index did not settle");
      assert(!p.index.get(secret) && excludedReads.length === 0, "Never index lost on reload");
      assert(!app.workspace.getLeavesOfType("k-plex-react-view").some(leaf => p.isCanvasReadOnly(leaf)), "Read-only persisted on reload");
      const build = {generation: p.index.activeSnapshotGeneration, builds: p.index.getSemanticPreparationDiagnostics().fullBuilds,
        reads: p.index.getSourceAcquisitionCounters().vaultReads};
      assert(build.generation === candidate.generation && build.builds === 0 && build.reads === 0, "Warm restart replaced or reacquired the unchanged index");
      warm.push(build);
    }
    c.progress = {phase: "rename", baseline, candidate, warm};
    const movable = app.vault.getFileByPath(base + "/Movable.md");
    const concealed = privateFolder + "/Movable.md", restored = base + "/Moved.md";
    const first = p.index;
    await app.vault.rename(movable, concealed);
    c.progress.retirement = recordRetirement(p, first);
    await until(() => p.index !== first && !p.pathPolicyChanging && checkActive(p), "Move into exclusion did not reconcile");
    assert(!p.index.get(concealed), "Move into exclusion republished the file");
    c.progress = {...c.progress, phase: "reinclude"};
    const second = p.index;
    await app.vault.rename(movable, restored);
    c.progress.retirement = recordRetirement(p, second);
    await until(() => p.index !== second && !p.pathPolicyChanging && checkActive(p), "Move out of exclusion did not reconcile");
    assert(p.index.get(restored)?.file === movable && excludedReads.length === 0, "Reincluded file was not acquired normally");
    return {baseline, candidate, warm, excludedReads: excludedReads.length, nativeCalls, vaultGateDrags: "editable, cancelled on lock, blocked while locked", moves: 2};
  } finally {
    c.progress = {...c.progress, phase: "cleanup"};
    for (const leaf of ownedLeaves) leaf.detach();
    for (const restore of restores.reverse()) restore();
    if (!disabled) await disable();
    if (folder && app.vault.getAbstractFileByPath(base) === folder) await app.vault.delete(folder, true);
    try {
      if (stored?.exists) {
        // A cancelled boundary move can leave the scratch database absent.
        const opening = indexedDB.open(database, stored.version);
        opening.onupgradeneeded = () => {
          for (const [name, {schema, indexes}] of Object.entries(stored.rows)) {
            if (opening.result.objectStoreNames.contains(name)) continue;
            const store = opening.result.createObjectStore(name, schema);
            for (const {name: indexName, keyPath, unique, multiEntry} of indexes) store.createIndex(indexName, keyPath, {unique, multiEntry});
          }
        };
        const db = await request(opening);
        try {
          const tx = db.transaction(Object.keys(stored.rows), "readwrite");
          const done = new Promise((resolve, reject) => {tx.oncomplete = resolve; tx.onabort = tx.onerror = () => reject(tx.error);});
          for (const [name, {keys, values}] of Object.entries(stored.rows)) {
            const store = tx.objectStore(name);
            store.clear();
            values.forEach((value, i) => store.keyPath === null ? store.put(value, keys[i]) : store.put(value));
          }
          await done;
        } finally {db.close();}
      } else if (stored) await request(indexedDB.deleteDatabase(database));
    } finally {
      await writeData(c.originalData);
      const p = await enable();
      await app.workspace.changeLayout(originalLayout);
      await p.settingsWriteQueue;
      await writeData(c.originalData);
      await app.vault.adapter.write(c.enabledPath, c.originalEnabled);
    }
    assert(!app.vault.getAbstractFileByPath(base), "Fixture remained");
  }
}

const vault = process.env.KPLEX_TEST_VAULT_NAME;
assert.equal(vault, "kplex-test-small");
const target = validateTarget({vaultName: vault, vaultPath: process.env.KPLEX_TEST_VAULT_PATH, configDir: process.env.KPLEX_TEST_CONFIG_DIR});
const reportDir = resolve(process.env.KPLEX_HOST_REPORT_DIR);
const root = resolve(import.meta.dirname, "../../..");
const userData = process.env.KPLEX_OBSIDIAN_USER_DATA ?? (process.platform === "win32"
  ? join(process.env.APPDATA, "obsidian") : join(homedir(), "Library", "Application Support", "obsidian"));
const lock = acquireHostLock({userDataPath: userData});
const cli = (...args) => {
  const result = spawnNativeSync(obsidianCliExecutable(), ["vault=" + vault, ...args], {encoding: "utf8", timeout: 15_000});
  if (result.error || result.status !== 0 || /^Error:/m.test(result.stdout)) throw Error(result.error?.message ?? (result.stderr || result.stdout));
  return result.stdout.trim();
};
const hash = path => createHash("sha256").update(readFileSync(path)).digest("hex");
const assets = ["main.js", "styles.css", "manifest.json"];
let staged = false;
try {
  assert.equal(realpathSync(cli("vault", "info=path")), target.vault);
  copyFileSync(join(target.pluginDir, "data.json"), join(reportDir, "original-settings.json"));
  copyFileSync(join(target.config, "community-plugins.json"), join(reportDir, "original-enabled.json"));
  for (const file of assets) copyFileSync(join(target.pluginDir, file), join(reportDir, "previous-" + file));
  staged = true;
  for (const file of assets) {
    copyFileSync(join(root, "dist", file), join(target.pluginDir, file));
    assert.equal(hash(join(root, "dist", file)), hash(join(target.pluginDir, file)));
  }
  cli("plugin:reload", "id=k-plex");
  const configRelative = relative(target.vault, target.config).replaceAll("\\", "/");
  const setup = {
    dataPath: configRelative + "/plugins/k-plex/data.json",
    enabledPath: configRelative + "/community-plugins.json",
    originalData: readFileSync(join(target.pluginDir, "data.json"), "utf8"),
    originalEnabled: readFileSync(join(target.config, "community-plugins.json"), "utf8"),
    backupPath: join(reportDir, "original-cache.v8"),
  };
  await runControlledProbe("vault-policies", scenario, "Object.assign(c," + JSON.stringify(setup) + ");",
    ["src/main.ts", "src/adapters/obsidian/indexPathPolicy.ts", "src/application/CanvasEditMode.ts"], {maximumMs: 480_000});
} finally {
  try {
    if (staged) {
      for (const file of assets) copyFileSync(join(reportDir, "previous-" + file), join(target.pluginDir, file));
      cli("plugin:reload", "id=k-plex");
      for (const file of assets) assert.equal(hash(join(target.pluginDir, file)), hash(join(reportDir, "previous-" + file)));
    }
  } finally {lock.release();}
}
