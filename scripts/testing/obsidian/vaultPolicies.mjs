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
    let value;
    while (!(value = check())) {assert(!c.closed && Date.now() < end, message); await delay(50);}
    return value;
  };
  const request = task => new Promise((resolve, reject) => {
    task.onsuccess = () => resolve(task.result);
    task.onerror = () => reject(task.error);
  });
  const windowOwner = require("@electron/remote").getCurrentWindow();
  windowOwner.restore(); windowOwner.show(); windowOwner.focus();
  const base = "KplexPolicyProbe-" + Date.now();
  const origin = base + "/Origin.md", privateFolder = base + "/Never", secret = privateFolder + "/Secret.md";
  const legacy = base + "/Legacy exclusion.md";
  const sharedTag = base.toLowerCase() + "/shared", privateTag = base.toLowerCase() + "/private";
  const sharedTagPath = "tag:" + sharedTag, privateTagPath = "tag:" + privateTag;
  const privateUrl = "https://excluded.example/policy-probe", goodUrl = "https://visible.example/policy-probe";
  const database = "k-plex-index-v1-" + [...new TextEncoder().encode(app.vault.getName())].map(byte => byte.toString(16).padStart(2, "0")).join("").slice(0, 96);
  const originalLayout = app.workspace.getLayout();
  const originalExcludedFiles = c.hostExclusions ? app.vault.getConfig("userIgnoreFilters") : undefined;
  const writeData = bytes => app.vault.adapter.write(c.dataPath, bytes);
  let stored, disabled = false, folder, ownsSettings = false, changedExcludedFiles = false;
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
    const movableFolder = c.hostExclusions ? await app.vault.createFolder(base + "/Movable folder") : null;
    bytes[origin] = "---\nPolicy child: " + JSON.stringify("[[" + secret + "]]") + "\ntags: [" + sharedTag + "]\n---\n[Good](" + goodUrl + ")";
    bytes[base + "/Movable.md"] = "Policy fixture";
    if (movableFolder) bytes[movableFolder.path + "/Note.md"] = "A descendant that matches only after the folder moves";
    bytes[secret] = "---\naliases: [Policy private name]\ntags: [" + sharedTag + ", " + privateTag + "]\n---\n[Secret](" + privateUrl + ")\n[[" + origin + "]]";
    for (const [path, content] of Object.entries(bytes)) await app.vault.create(path, content);
    const settings = JSON.parse(c.originalData);
    Object.assign(settings, {neverIndexPaths: [legacy], excludeFilepaths: [], skipObsidianExcludedFiles: false, navigateOnly: true, lastActivePath: origin,
      embedCentralNode: false, backgroundIndexingEffort: 100, indexBeforeViewDesktop: true, indexingModeDesktop: "eager", urlIndexingMode: "eager"});
    settings.hierarchy = {...settings.hierarchy, children: ["Policy child"]};
    await writeData(JSON.stringify(settings));
    let p = await enable();
    c.progress = {phase: "baseline"};
    await p.activateView();
    await p.ensureIndexReady("vault-policy-test");
    await until(() => {
      c.progress.index = {complete: p.initialIndexComplete, generation: p.index.activeSnapshotGeneration,
        building: p.index.isBuilding(), origin: !!p.index.get(origin), secret: !!p.index.get(secret)};
      return checkActive(p) && c.progress.index.origin && c.progress.index.secret;
    }, "Unfiltered persisted baseline");
    const baseline = {pages: p.index.size, generation: p.index.activeSnapshotGeneration};
    assert(p.index.get(privateTagPath)?.neighbours.has(secret), "Unfiltered baseline includes the private tag membership");
    const assertFilteredTags = () => {
      const shared = p.index.get(sharedTagPath);
      assert(!p.index.get(privateTagPath) && shared?.neighbours.has(origin) && !shared.neighbours.has(secret),
        "Excluded note contributed tags or an included tag membership was lost");
    };

    if (c.hostExclusions) {
      const rule = "/^" + privateFolder + "/.*\\.md$/";
      const applyHostRules = rules => {
        changedExcludedFiles = true;
        app.vault.setConfig("userIgnoreFilters", [...(originalExcludedFiles ?? []), ...rules]);
      };
      const settle = async message => {
        await until(() => !p.pathPolicyChanging, message + " path policy");
        await p.ensureIndexReady("obsidian-exclusions-test");
        await until(() => checkActive(p) && p.index.get(origin), message + " cache");
      };
      c.progress = {phase: "native-exclusion-disabled", baseline};
      const unrestricted = p.index;
      applyHostRules([rule]);
      assert(app.metadataCache.isUserIgnored(secret) && !app.metadataCache.isUserIgnored(privateFolder), "Native regex fixture must distinguish files from the folder");
      await delay(150);
      assert(p.index === unrestricted && p.index.get(secret), "Obsidian exclusions changed the default-off index");

      const excludedReads = [];
      for (const name of ["read", "cachedRead"]) {
        const original = app.vault[name];
        app.vault[name] = function(file, ...args) {
          if (file.path.startsWith(privateFolder + "/") && get()?.settings.skipObsidianExcludedFiles
              && app.metadataCache.isUserIgnored(file.path)) excludedReads.push(file.path);
          return original.call(this, file, ...args);
        };
        restores.push(() => {app.vault[name] = original;});
      }

      c.progress = {phase: "native-exclusion-enabled", baseline};
      await p.setIndexExclusions(p.settings.neverIndexPaths, true);
      await settle("Enabled native exclusion");
      assert(p.index !== unrestricted && !p.index.get(secret) && !p.index.get(privateUrl), "Opt-in did not exclude the native-regex source");
      assertFilteredTags();
      assert((await p.loadData()).skipObsidianExcludedFiles === true, "Opt-in was not persisted");
      const activated = {generation: p.index.activeSnapshotGeneration, pages: p.index.size,
        builds: p.index.getSemanticPreparationDiagnostics().fullBuilds, reads: p.index.getSourceAcquisitionCounters().vaultReads};
      assert(activated.builds === 1 && excludedReads.length === 0, "One policy change should admit one build and no excluded reads");
      const unchanged = p.index;
      applyHostRules([rule, rule]);
      await delay(150);
      assert(p.index === unchanged && !p.pathPolicyChanging, "An equivalent native list invalidated the cache");

      const warm = [];
      for (let pass = 0; pass < 2; pass++) {
        c.progress = {phase: "native-exclusion-warm-reload", pass, baseline, activated, warm};
        await p.settingsWriteQueue; await disable(); p = await enable();
        await settle("Unchanged filtered restart");
        assert(!p.index.get(secret) && excludedReads.length === 0, "Restart lost the native exclusion");
        assertFilteredTags();
        const result = {generation: p.index.activeSnapshotGeneration, builds: p.index.getSemanticPreparationDiagnostics().fullBuilds,
          reads: p.index.getSourceAcquisitionCounters().vaultReads};
        assert(result.generation === activated.generation && result.builds === 0 && result.reads === 0, "Unchanged native exclusions did not reuse the saved cache");
        warm.push(result);
      }

      c.progress = {phase: "native-exclusion-folder-move", baseline, activated, warm};
      const movedIndex = p.index, movedPath = privateFolder + "/Movable folder", movedNote = movedPath + "/Note.md";
      await app.vault.rename(movableFolder, movedPath);
      c.progress.retirement = recordRetirement(p, movedIndex);
      await settle("Native-pattern folder move");
      assert(p.index !== movedIndex && !p.index.get(movedNote) && excludedReads.length === 0, "A descendant crossed a native-pattern boundary without reconciliation");

      c.progress = {...c.progress, phase: "native-exclusion-removed"};
      const filtered = p.index;
      applyHostRules([]);
      await settle("Removed native rule");
      assert(p.index !== filtered && p.index.get(secret) && p.index.get(movedNote), "Removing an active host rule did not restore the affected notes");
      assert(p.index.get(privateTagPath)?.neighbours.has(secret), "Removing the exclusion did not restore the note's tag membership");
      const allowed = p.index;
      await p.setIndexExclusions(p.settings.neverIndexPaths, false);
      if (!(originalExcludedFiles ?? []).length) assert(p.index === allowed, "Disabling an empty rule set should not discard its cache");
      assert((await p.loadData()).skipObsidianExcludedFiles === false, "Opt-out was not persisted");
      return {baseline, activated, warm, excludedReads: excludedReads.length, movedDescendant: true};
    }

    c.progress = {phase: "canvas-read-only", baseline};
    let nativeCalls = 0;
    for (const [host, name] of [[app.vault, "create"], [app.fileManager, "trashFile"], [app.fileManager, "renameFile"], [app.fileManager, "processFrontMatter"]]) {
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
    await until(() => canvas.view.documentSession?.centerPath === origin
      && viewport()?.querySelector('.kplex-role-center[data-kplex-path="' + origin + '"]'), "Read-only disabled navigation");

    c.progress = {phase: "read-only-sidecar", baseline};
    const surfaceId = await until(() => [...p.actionSurfaceHosts].find(([, owner]) => owner.leaf === canvas)?.[0], "Read-only canvas action surface unavailable");
    const dispatch = (id, args, target) => p.actionManager.dispatch({id, source: "internal", surfaceId, args, target});
    const noteTarget = path => ({kind: "explicit", node: {identity: path, path, kind: "file"}});
    for (const id of ["node.rename", "relationship.connect"]) {
      const outcome = await dispatch(id, undefined, noteTarget(origin));
      assert(outcome.reasonKey === "vaultPolicy.writeBlocked", "Read-only did not block " + id);
    }
    const toolbar = await until(() => {
      const button = canvas.view.contentEl.querySelector(".kplex-sidecar-primary");
      return button && !button.disabled && button;
    }, "Read-only Sidecar toolbar is disabled");
    toolbar.click();
    const companion = await until(() => {
      const leaf = p.availableSidecarLeaf(canvas);
      return leaf && p.fileForLeaf(leaf)?.path === origin && leaf;
    }, "Read-only could not open a native Sidecar");
    ownedLeaves.push(companion);

    p.setCanvasReadOnly(canvas, false);
    p.setCanvasReadOnly(canvas, true);
    assert(p.availableSidecarLeaf(canvas) === companion && p.getDocumentSyncMode(canvas) === "pinned",
      "Turning on Read-only released the existing Sidecar");

    const detached = await dispatch("view.sidecar.detach");
    assert(detached.status === "completed" && !p.isSidecarOpen(canvas) && p.leafIsAttached(companion), "Detach did not leave the document pane available");
    await until(() => p.getAdjacentSidecarCandidate(canvas) === companion, "Detached pane was not an eligible adjacent tab");
    const outward = await dispatch("view.sidecar.attach-from-center");
    assert(outward.status === "completed" && p.availableSidecarLeaf(canvas) === companion, "Read-only did not attach the adjacent pane from the center");

    const otherPath = base + "/Movable.md";
    const opened = await dispatch("node.open", undefined, noteTarget(otherPath));
    assert(opened.status === "completed" && p.fileForLeaf(companion)?.path === otherPath, "Opening another page did not reuse the attached pane");
    await app.workspace.revealLeaf(canvas);
    const detachedAgain = await dispatch("view.sidecar.detach");
    assert(detachedAgain.status === "completed", "Read-only could not detach the adjacent pane");
    await until(() => p.getAdjacentSidecarTarget(canvas)?.path === otherPath, "The adjacent pane's existing page was unavailable");
    const inward = await dispatch("view.sidecar.attach-from-pane");
    assert(inward.status === "completed" && p.availableSidecarLeaf(canvas) === companion, "Read-only did not attach from the adjacent pane");
    await until(() => canvas.view.documentSession?.centerPath === otherPath
      && viewport()?.querySelector('.kplex-role-center[data-kplex-path="' + otherPath + '"]'), "Read-only did not follow the adjacent pane into the canvas");
    const position = p.getSidecarPosition(canvas) === "below" ? "right" : "below";
    const moved = await dispatch("view.sidecar.position", {position});
    const movedCompanion = p.availableSidecarLeaf(canvas);
    if (movedCompanion && movedCompanion !== companion) ownedLeaves.push(movedCompanion);
    assert(moved.status === "completed" && p.getSidecarPosition(canvas) === position
      && p.fileForLeaf(movedCompanion)?.path === otherPath, "Read-only could not move the adjacent pane");
    const closed = await dispatch("view.sidecar.toggle");
    assert(closed.status === "completed" && !p.isSidecarOpen(canvas), "Read-only could not close the Sidecar");
    assert(nativeCalls === 0 && p.isCanvasReadOnly(canvas), "Sidecar navigation granted a canvas write");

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
    c.progress = {phase: "exclusion-settings", baseline, nativeCalls};
    assert(!app.setting.isOpen, "Close Settings in the disposable Small vault before running this probe");
    const findEditor = () => app.setting.getCurrentPageEl()?.ownerDocument.querySelector(".kplex-index-exclusions");
    const openEditor = async () => {
      p.openSettings();ownsSettings = true;
      await until(() => app.setting.isOpen && app.setting.isInPopoutWindow() === popout
        && app.setting.getCurrentPageEl()?.isConnected, "Native Settings did not open in the expected window");
      await app.setting.openPagePath("k-plex", [p.translator("indexing.pageTitle")]);
      const open = await until(() => {
        const page = app.setting.getCurrentPageEl();
        return !page?.classList.contains("is-sliding") && page?.querySelector(".kplex-edit-index-exclusions");
      }, "The exclusions entry point did not mount in Settings");
      const owner = open.ownerDocument.defaultView.require("@electron/remote").getCurrentWindow();
      owner.show();owner.focus();owner.webContents.focus();
      await until(() => open.ownerDocument.hasFocus(), "The Settings document did not gain focus");
      open.click();
      await until(() => findEditor()?.querySelector('input[role="combobox"]'), "Folder suggester did not mount in the native dialog");
      return findEditor();
    };
    const closeEditor = async () => {
      if (!ownsSettings) return;
      const popout = app.setting.isInPopoutWindow() ? app.setting.getPopoutWindow() : null;
      app.setting.close();ownsSettings = false;
      await until(() => !app.setting.isOpen && (!popout || popout.closed), "Owned Settings window did not close");
    };
    const button = (editor, key, params) => [...editor.querySelectorAll("button")]
      .find(el => (el.getAttribute("aria-label") ?? el.textContent) === p.translator(key, params));
    const indexList = editor => editor.querySelector(".kplex-index-exclusion-list");
    const canvasList = editor => editor.querySelector(".kplex-canvas-exclusion-list");
    const setInput = (editor, value) => {
      const field = editor.querySelector('input[role="combobox"]'), owner = field.ownerDocument.defaultView;
      const setter = Object.getOwnPropertyDescriptor(owner.HTMLInputElement.prototype, "value").set;
      field.focus();
      setter.call(field, value);
      field.dispatchEvent(new owner.Event("input", {bubbles: true}));
      return field;
    };
    const rowCount = editor => indexList(editor).querySelectorAll(".kplex-never-index-list > li").length;
    const skipToggle = editor => editor.querySelector(".checkbox-container");
    const indexBeforeEdit = p.index;
    const settingsWindow = Object.getOwnPropertyDescriptor(app.setting, "shouldUsePopout");
    let popout = true;
    app.setting.shouldUsePopout = () => popout;
    restores.push(() => {
      if (settingsWindow) Object.defineProperty(app.setting, "shouldUsePopout", settingsWindow);
      else delete app.setting.shouldUsePopout;
    });
    const companionId = "obsidian-excalidraw-plugin";
    const installedExcalidraw = app.plugins.plugins[companionId];
    const manifest = app.plugins.manifests[companionId];
    const configured = base + "/Scripts/Child";
    app.plugins.plugins[companionId] = {settings: {scriptFolderPath: configured}};
    restores.push(() => {
      if (installedExcalidraw) app.plugins.plugins[companionId] = installedExcalidraw;
      else delete app.plugins.plugins[companionId];
      if (manifest) app.plugins.manifests[companionId] = manifest;
    });
    let editor = await openEditor();
    assert(app.setting.isInPopoutWindow() && editor.ownerDocument !== document, "Exclusions did not mount in the native popout document");
    assert(rowCount(editor) === 1 && editor.textContent.includes(legacy), "Saved file path was not displayed");
    const scripts = button(editor, "vaultPolicy.addExcalidrawScripts");
    assert(scripts && !scripts.hidden, "Installed Excalidraw folder offer is missing");
    scripts.click();
    assert(scripts.hidden && rowCount(editor) === 2 && editor.textContent.includes(configured),
      "The Excalidraw action did not add its folder and hide the offer");
    assert(p.index === indexBeforeEdit && p.settings.neverIndexPaths.join() === legacy, "The Excalidraw offer applied the draft");
    button(editor, "vaultPolicy.removePath", {path: configured}).click();
    assert(!scripts.hidden && rowCount(editor) === 1, "Removing the staged scripts folder did not restore the offer");
    setInput(indexList(editor), base + "/Scripts");
    await until(() => !button(indexList(editor), "vaultPolicy.addPath").disabled, "An ancestor path could not be added");
    button(indexList(editor), "vaultPolicy.addPath").click();
    assert(scripts.hidden, "An excluded ancestor did not hide the offer");
    button(editor, "vaultPolicy.removePath", {path: base + "/Scripts"}).click();
    assert(!scripts.hidden, "Removing the ancestor did not restore the offer");
    const settingsOwner = editor.ownerDocument.defaultView.require("@electron/remote").getCurrentWindow();
    const [openingWidth, openingHeight] = settingsOwner.getSize();
    const theme = editor.ownerDocument.body.classList;
    const themes = ["theme-light", "theme-dark"].filter(name => theme.contains(name));
    try {
      settingsOwner.setSize(480, openingHeight);
      await until(() => {
        const width = editor.getBoundingClientRect().width;
        return width >= 160 && width <= 460;
      }, "The Settings popout did not reach a usable narrow width");
      editor.scrollIntoView({block: "center"});
      for (const name of ["theme-light", "theme-dark"]) {
        theme.remove("theme-light", "theme-dark");theme.add(name);
        await delay(50);
        const box = editor.getBoundingClientRect();
        const fieldBox = indexList(editor).querySelector("input").getBoundingClientRect();
        const addBox = button(indexList(editor), "vaultPolicy.addPath").getBoundingClientRect();
        const removeBox = button(editor, "vaultPolicy.removePath", {path: legacy}).getBoundingClientRect();
        const applyBox = button(editor, "vaultPolicy.applyPaths").getBoundingClientRect();
        const browseBox = button(indexList(editor), "folderPicker.browse").getBoundingClientRect();
        const scriptsBox = scripts?.getBoundingClientRect();
        const screenshot = await settingsOwner.webContents.capturePage();
        require("node:fs").writeFileSync(require("node:path").join(require("node:path").dirname(c.backupPath),
          "exclusions-" + name + ".png"), screenshot.toPNG());
        assert(browseBox.width <= 36 && browseBox.right <= fieldBox.right + 1
          && applyBox.right <= box.right + 1 && (!scriptsBox || scriptsBox.right <= box.right + 1),
        "Folder disclosure, scripts offer or Apply is stretched in " + name);
        assert(fieldBox.width >= box.width - addBox.width - 30 && addBox.width >= 24
          && removeBox.width >= 24 && Math.max(addBox.right, removeBox.right) <= box.right + 1
          && editor.scrollWidth <= editor.clientWidth + 1, "Exclusion controls at " + name + " " + JSON.stringify({
            editor: [box.width, box.right, editor.scrollWidth, editor.clientWidth], field: [fieldBox.width, fieldBox.right],
            add: [addBox.width, addBox.right], remove: [removeBox.width, removeBox.right],
          }));
      }
    } finally {
      settingsOwner.setSize(openingWidth, openingHeight);
      theme.remove("theme-light", "theme-dark");theme.add(...themes);
    }
    const discard = button(editor, "vaultPolicy.removePath", {path: legacy});
    assert(discard?.querySelector("svg") && !discard.hasAttribute("title"), "Remove must be an accessible single-tooltip SVG button");
    discard.click();
    assert(rowCount(editor) === 0, "Remove did not update the exclusion draft");
    const manual = base + "/Future attachment.svg";
    setInput(indexList(editor), manual);
    const addManual = button(indexList(editor), "vaultPolicy.addPath");
    await until(() => !addManual?.disabled, "A literal file path could not be added");
    addManual.scrollIntoView({block: "nearest"});
    editor.ownerDocument.defaultView.require("@electron/remote").app.focus({steal: true});
    settingsOwner.focus();settingsOwner.webContents.focus();addManual.focus();
    await until(() => editor.ownerDocument.hasFocus() && editor.ownerDocument.activeElement === addManual, "The Add button could not take keyboard focus");
    settingsOwner.webContents.sendInputEvent({type: "keyDown", keyCode: "Space"});
    settingsOwner.webContents.sendInputEvent({type: "char", keyCode: " "});
    settingsOwner.webContents.sendInputEvent({type: "keyUp", keyCode: "Space"});
    await until(() => rowCount(editor) === 1 && editor.textContent.includes(manual), "Keyboard Add did not append the typed path to the draft");
    assert(p.index === indexBeforeEdit && p.settings.neverIndexPaths.join() === legacy, "Draft edits published a path policy");
    skipToggle(editor).click();
    assert(skipToggle(editor).classList.contains("is-enabled"), "The host toggle did not update its draft");
    assert((await p.loadData()).skipObsidianExcludedFiles === false && p.index === indexBeforeEdit,
      "Changing the draft toggle wrote settings or replaced the index");
    button(editor, "common.cancel").click();
    await until(() => !findEditor(), "Cancel did not close the exclusions dialog");
    await closeEditor();
    delete app.plugins.plugins[companionId];
    delete app.plugins.manifests[companionId];

    popout = false;
    editor = await openEditor();
    const canvasEditor = canvasList(editor);
    const canvasPrefix = base + "/";
    setInput(canvasEditor, canvasPrefix);
    const addCanvasPrefix = button(canvasEditor, "vaultPolicy.addPath");
    await until(() => !addCanvasPrefix.disabled, "Canvas prefix could not be staged");
    addCanvasPrefix.click();
    assert(p.settings.excludeFilepaths.length === 0 && p.index === indexBeforeEdit, "Staging the canvas filter changed the live graph");
    button(editor, "vaultPolicy.applyPaths").click();
    await until(() => !findEditor(), "Canvas-only Apply did not close the editor");
    assert(p.index === indexBeforeEdit && p.index.get(origin) && !p.index.isVisiblePage(p.index.get(origin))
      && (await p.loadData()).excludeFilepaths.join() === canvasPrefix, "Canvas-only Apply rebuilt the index, lost the source, or changed prefix spelling");
    await closeEditor();
    editor = await openEditor();
    assert(!app.setting.isInPopoutWindow() && editor.ownerDocument === document, "Folder settings did not return to the main document");
    assert(rowCount(editor) === 1 && editor.textContent.includes(legacy), "Closing Settings changed the saved exclusions");
    assert(button(editor, "vaultPolicy.addExcalidrawScripts")?.hidden, "The offer is visible without Excalidraw");
    assert(!skipToggle(editor).classList.contains("is-enabled"), "Cancel persisted the draft toggle");
    const apply = button(editor, "vaultPolicy.applyPaths"), add = button(indexList(editor), "vaultPolicy.addPath");
    assert(apply?.disabled && add?.disabled && add.querySelector("svg") && !add.hasAttribute("title"), "Unchanged paths must disable Apply and rendered Add has an accessible SVG");
    button(editor, "vaultPolicy.removePath", {path: legacy}).click();
    const search = setInput(indexList(editor), privateFolder);
    const option = () => [...editor.ownerDocument.querySelectorAll('.kplex-folder-path-results [role="option"]')]
      .find(el => el.getAttribute("aria-label") === privateFolder);
    await until(option, "Native Vault folder was not offered in the suggester");
    option().click();
    await until(() => !add.disabled, "Choosing a folder did not enable Add");
    add.click();
    assert(rowCount(editor) === 1 && editor.textContent.includes(privateFolder), "Add did not append the selected folder");
    assert(search.ownerDocument.activeElement === search, "Add did not return focus to the folder field");
    await until(() => search.value === "", "Add did not clear the folder field");
    setInput(indexList(editor), privateFolder);
    assert(add.disabled, "A duplicate rule could be added");
    assert(p.index === indexBeforeEdit && p.settings.neverIndexPaths.join() === legacy, "Add/Remove changed the active index before Apply");

    let submissions = 0, applied;
    button(canvasList(editor), "vaultPolicy.removePath", {path: canvasPrefix}).click();
    skipToggle(editor).click();
    const setExclusions = p.setIndexExclusions;
    p.setIndexExclusions = function(paths, skip, canvas) {submissions++;return (applied = setExclusions.call(this, paths, skip, canvas));};
    try {
      apply.click();
      assert(applied && submissions === 1, "Apply did not submit the whole exclusion list once");
      assert(!p.index.get(secret), "Excluded page survived synchronous publication retirement");
      await applied;
      await p.settingsWriteQueue;
      assert(JSON.stringify((await p.loadData()).neverIndexPaths) === JSON.stringify([privateFolder]), "The applied folder was not saved in the path-list format");
      assert((await p.loadData()).skipObsidianExcludedFiles === true && (await p.loadData()).excludeFilepaths.length === 0, "Apply did not save all exclusion options");
      await until(() => !findEditor(), "Applied draft did not close");
    } finally {p.setIndexExclusions = setExclusions;}
    await closeEditor();

    await p.ensureIndexReady("vault-policy-test");
    await until(() => checkActive(p) && p.index.get(origin) && !p.index.get(secret), "Filtered persisted index did not settle");
    assert(p.index.getSemanticPreparationDiagnostics().fullBuilds === 1, "One Apply should admit exactly one rebuild");
    assertFilteredTags();
    assert(!p.index.search("Policy private name", 30, "vault").some(page => page.path === secret), "Excluded alias in search");
    assert(!p.index.get(privateUrl), "Excluded URL in graph");
    assert(p.index.getNeighborhood(origin)?.children.every(item => item.page.path !== secret), "Excluded relationship");
    assert(excludedReads.length === 0, "Excluded native read");
    const db = await p.index.indexedDb.open();
    for (const name of db.objectStoreNames) {
      const rows = await request(db.transaction(name).objectStore(name).getAll());
      const serialized = JSON.stringify(rows);
      assert(!serialized.includes(secret) && !serialized.includes(privateUrl) && !serialized.includes("Policy private name")
        && !serialized.includes(privateTag), "Excluded payload in " + name);
    }
    const candidate = {pages: p.index.size, generation: p.index.activeSnapshotGeneration};
    const warm = [];
    for (let pass = 0; pass < 2; pass++) {
      c.progress = {phase: "warm-plugin-reload", pass, baseline, candidate};
      await p.settingsWriteQueue; await disable(); p = await enable();
      await p.ensureIndexReady("vault-policy-test");
      await until(() => checkActive(p) && p.index.get(origin), "Filtered warm index did not settle");
      assert(!p.index.get(secret) && excludedReads.length === 0, "Never index lost on reload");
      assertFilteredTags();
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
    return {baseline, candidate, warm, excludedReads: excludedReads.length, nativeCalls, vaultGateDrags: "editable, cancelled on lock, blocked while locked", readOnlySidecar: "open, retain, attach both ways, reuse, detach, move, close", exclusionEditor: "suggest, add, remove, discard, apply once", moves: 2};
  } finally {
    c.progress = {...c.progress, phase: "cleanup"};
    let hostCleanupError;
    if (ownsSettings) app.setting.close();
    for (const leaf of ownedLeaves) {if (app.workspace.getLeafById(leaf.id) === leaf) leaf.detach();}
    for (const restore of restores.reverse()) restore();
    if (!disabled) await disable();
    if (changedExcludedFiles) {
      try {
        app.vault.setConfig("userIgnoreFilters", originalExcludedFiles);
        await app.vault.saveConfig();
        assert(JSON.stringify(app.vault.getConfig("userIgnoreFilters")) === JSON.stringify(originalExcludedFiles), "Obsidian exclusions were not restored");
      } catch (error) {hostCleanupError = error;}
    }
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
    if (hostCleanupError) throw hostCleanupError;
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
    hostExclusions: process.env.KPLEX_HOST_EXCLUSIONS === "true",
  };
  await runControlledProbe("vault-policies", scenario, "Object.assign(c," + JSON.stringify(setup) + ");",
    ["src/main.ts", "src/adapters/obsidian/indexPathPolicy.ts", "src/adapters/obsidian/structuralSourceCollector.ts", "src/application/CanvasEditMode.ts", "src/settings.ts", "src/ui/IndexExclusionsModal.ts", "src/ui/FolderPathInput.tsx", "styles.css"], {maximumMs: 480_000});
} finally {
  try {
    if (staged) {
      for (const file of assets) copyFileSync(join(reportDir, "previous-" + file), join(target.pluginDir, file));
      cli("plugin:reload", "id=k-plex");
      for (const file of assets) assert.equal(hash(join(target.pluginDir, file)), hash(join(reportDir, "previous-" + file)));
    }
  } finally {lock.release();}
}
