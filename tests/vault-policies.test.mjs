import assert from "node:assert/strict";
import test from "node:test";
import {contributorBrowserBundle, contributorBrowserInitialize} from "./support/contributorBrowserFixture.mjs";
import {chromiumHarness} from "./support/browserTypeScript.mjs";
import {centerGateSettings} from "./support/requestedCenterGateFixture.mjs";

const bundle = await contributorBrowserBundle([
  "src/adapters/obsidian/indexPathPolicy.ts",
  "src/adapters/obsidian/cachedNoteTypeChoices.ts",
  "src/application/CanvasEditMode.ts",
  "src/adapters/obsidian/relationshipMetadataWrite.ts",
  "src/application/ActionManager.ts",
  "src/core/graph/neverIndexPaths.ts",
  "src/core/plex/actions.ts",
  "src/index/GraphIndex.ts",
]);

/** Use real Chromium storage and production source/graph owners with a deterministic Vault double. */
async function runScenario(scenario, ...args) {
  const browser = await chromiumHarness(bundle);
  try {
    assert.equal(await browser.evaluate(contributorBrowserInitialize), true);
    assert.equal(await browser.evaluate(`(${scenario.toString()})(...${JSON.stringify(args)})`), true);
  } finally {await browser.cleanup();}
}

for (const mode of ["eager", "on-demand"]) {
  for (const fromObsidian of [false, true]) test((fromObsidian ? "Obsidian's Excluded files" : "Never index")
    + " excludes native bodies, graph/search, links, URLs and stored source facts in " + mode, async () => {
    await runScenario(async (mode, fromObsidian, defaults) => {
      const M = window.sourceModules, name = "never-index-" + mode + "-" + fromObsidian, f = await fixture(name);
      const visible = f.add("Home.md", "Child:: [[Private/Secret]]\nChild:: [[Peer]]\n[Public](https://visible.example/)\n[Local](obsidian://open?file=Private%2FSecret.md)\n[Absolute](obsidian://open?path=C%3A%2FVault%2FPrivate%2FSecret.md)");
      f.add("Peer.md", "");
      f.add("Private/Secret.md", "[Private](https://excluded.example/)", {aliases: ["Hidden alias"]});
      f.metadata.get(visible.path).hostTags = ["#shared/nested"];
      f.metadata.get(visible.path).frontmatter = {Friend: "[[Private/Secret]]", Due: "2026-12-25"};
      f.app.daily.folder = "Private";
      f.app.dateFields.add("Due");
      f.app.metadataCache.resolvedLinks = {"Home.md": {"Private/Secret.md": 1, "Peer.md": 1}, "Private/Secret.md": {"Home.md": 1}};
      f.app.metadataCache.unresolvedLinks = {"Home.md": {"Private/Future": 1}};
      for (let i = 0; i < 1000; i++) f.add("Private/Inbox" + i + ".md", "Field:: undisclosed");
      f.app.vault.getName = () => name;
      f.app.vault.adapter = {getFullPath: path => "C:/Vault/" + path};
      f.app.vault.getAllLoadedFiles = () => [...f.files.values()];
      const settings = {...defaults, hierarchy: {parents: ["Parent"], children: ["Child"], leftFriends: ["Friend"], rightFriends: [], previous: [], next: [], hidden: [], exclusions: []},
        indexingMode: mode, urlIndexingMode: "eager", indexingThrottle: "faster", backgroundIndexingEffort: 100, pinnedNodes: [], tagStyleList: [], excludeFilepaths: []};
      const makeIndex = () => new M.GraphIndex({app: f.app, settings, getIndexSourceRevision: () => 0, startupDiagnostics: {
        mark() {}, count() {}, phase() {}, processed() {}, recordWork() {},
      }}, f.app);
      let index;
      try {
        const paths = M.normalizeNeverIndexPaths("Private/\nPrivate\n../bad\n");
        equal(paths, ["Private"], "Canonical path list");
        f.app.metadataCache.userIgnoreFilters = [/^Private/i];
        M.installIndexPathPolicy(f.app, fromObsidian ? [] : paths, fromObsidian ? M.obsidianExcludedFilePatterns(f.app) : []);
        equal([M.canIndexPath(f.app, "private/A.md"), M.canIndexPath(f.app, "Privateer.md")], [!fromObsidian, !fromObsidian],
          "Explicit folder rules use exact case and segments, while native patterns retain their prefix semantics");
        equal(M.indexedFiles(f.app, f.app.vault.getMarkdownFiles()).length, 2, "Two owners admitted out of 1003");
        index = makeIndex();
        await index.writeIndexPathPolicy("fixture-policy");
        if (mode === "eager") ok(await index.rebuild(), "Complete Eager graph before excluded tag metadata arrives");
        f.metadata.get("Private/Secret.md").hostTags = ["#excluded/tag", "#shared/nested"];
        if (mode === "eager") {
          ok(await index.rebuild(), "Excluded tag metadata cannot invalidate the next complete Eager graph");
          ok(index.get("tag:shared/nested")?.neighbours.has(visible.path), "Included nested tag membership survives");
        } else {
          ok(await index.initializeOnDemandBaseline(), "On-demand baseline");
          const release = index.acquireSemanticDemand(visible.path);
          try {while (index.onDemandTasks.size) await Promise.all([...index.onDemandTasks.values()]);}
          finally {release();}
        }
        index.insertCreatedFile(f.files.get("Private/Secret.md"));
        ok(!index.state.pages.has("Private/Secret.md"), "Optimistic file insertion does not publish an excluded path");
        await index.primePhysicalSearchCatalog();
        await index.startBackgroundUrlIndex();
        await index.flushSourceRepository();
        ok(index.get("Home.md") && index.get("Peer.md"), "Included files remain discoverable");
        equal(index.search("Secret", 20, "vault").map(page => page.path), [], "No private search hit");
        ok(!JSON.stringify(index.allPages().map(page => page.path)).includes("Private"), "No private file, folder or ghost");
        ok(!index.get("https://excluded.example/"), "Excluded source URL does not publish");
        ok(!index.get("tag:excluded/tag"), "Excluded-only tag does not publish");
        ok(!index.get("tag:shared/nested")?.neighbours.has("Private/Secret.md"), "Shared tag omits the excluded note");
        ok(!(index.get("Home.md").neighbours.has("Private/Secret.md")), "Excluded target has no relationship");
        ok(index.get("Home.md").neighbours.has("Peer.md"), "Included relationship remains");
        const cached = await index.sourceAcquisition.readBody(visible);
        ok(cached && !JSON.stringify(cached).includes("Private"), "Included source has a reusable redacted body");
        ok(!f.reads.some(path => path.startsWith("Private/")), "No excluded body read");
        const db = await index.indexedDb.open();
        for (const store of db.objectStoreNames) {
          const values = await value(db.transaction(store).objectStore(store).getAll());
          const serialized = JSON.stringify(values);
          ok(!serialized.includes("Private/") && !serialized.includes("excluded.example") && !serialized.includes("Hidden alias")
            && !serialized.includes("excluded/tag"), "No excluded payload in " + store);
        }
        for (let pass = 0; pass < 2; pass++) {
          index.destroy();
          index = makeIndex();
          equal(await index.readIndexPathPolicy(), "fixture-policy", "Policy ownership survives reload " + pass);
        }
        return true;
      } finally {index?.destroy(); f.close();}
    }, mode, fromObsidian, centerGateSettings({showFolderNodes: true}));
  });
}

test("a detached case-only path does not split a note or interrupt rebuilding relationships", async () => {
  await runScenario(async defaults => {
    const M = window.sourceModules, f = await fixture("stale-case-coordinate");
    const actor = f.add("Actor.md");
    const daily = f.add("Daily.md", "", {Attended: "[[input/Event]]"});
    const event = f.add("Input/Event.md", "", {Earlier: "[[Actor]]"});
    const root = new ContributorFolder(), input = new ContributorFolder(), detached = new ContributorFolder();
    Object.assign(input, {path: "Input", name: "Input", parent: root, children: [event]});
    Object.assign(detached, {path: "input", name: "input", children: []});
    const stale = new ContributorFile("input/Event.md");
    stale.parent = detached;
    detached.children.push(stale);
    event.parent = input; actor.parent = daily.parent = root; root.children = [input, actor, daily];
    f.app.vault.getRoot = () => root;
    f.app.vault.getName = () => "stale-case-coordinate";
    f.app.vault.adapter = {insensitive: true};
    f.app.vault.getFileByPath = path => path === stale.path ? stale : f.files.get(path) ?? null;
    f.app.vault.getAbstractFileByPath = path => path === input.path ? input : f.app.vault.getFileByPath(path);
    f.app.vault.getFolderByPath = path => path === input.path ? input : path === "" || path === "/" ? root : null;
    f.app.metadataCache.getFirstLinkpathDest = raw => raw === "Actor" ? actor : raw === "input/Event" || raw === stale.path ? stale : null;
    f.app.metadataCache.resolvedLinks = {[stale.path]: {[actor.path]: 1}, [event.path]: {[actor.path]: 1}, [daily.path]: {[stale.path]: 1}};
    f.app.metadataCache.unresolvedLinks = {[daily.path]: {"input/Event": 1}};
    f.metadata.get(daily.path).frontmatterLinks = [{link: "input/Event", original: "[[input/Event]]", key: "Attended"}];
    const settings = {...defaults, hierarchy: {parents: ["Earlier"], children: [], leftFriends: ["Attended"], rightFriends: [],
      previous: [], next: [], hidden: [], exclusions: []}, pinnedNodes: [], tagStyleList: [], excludeFilepaths: [],
      indexingMode: "eager", indexingThrottle: "faster", backgroundIndexingEffort: 100};
    const plugin = {app: f.app, settings, getIndexSourceRevision: () => 0};
    const index = new M.GraphIndex(plugin, f.app);
    try {
      ok(await index.rebuild(), "A detached path could not abort a complete rebuild");
      equal(index.getNeighborhood(actor.path)?.children.map(row => row.page.path), [event.path], "The actor has one physical child");
      ok(index.evidenceBetween(event.path, daily.path).some(row => row.declaredByPath === daily.path
        && row.declaredTargetPath === event.path && row.fieldName === "Attended"), "The daily note retained its exact ontology on the current spelling");
      ok(!index.state.pages.has(stale.path) && !index.state.pages.has("input/Event"), "No stale physical or ghost copy was published");
      const preview = await index.hostPreview.build(event.path, {completeHostCover: true});
      ok(preview?.state.pages.has(daily.path), "The host preview finds reverse links using the old spelling");
      f.app.vault.adapter.insensitive = false;
      detached.parent = root;
      root.children.push(detached);
      f.files.set(stale.path, stale);
      f.metadata.set(stale.path, {frontmatter: {Earlier: "[[Actor]]"}});
      f.texts.set(stale.path, "");
      ok(await index.rebuild(), "Case-sensitive vault can build both real notes");
      equal(new Set(index.getNeighborhood(actor.path)?.children.map(row => row.page.path)).size, 2,
        "Two real case-distinct files remain separate");
    } finally {index.destroy(); f.close();}
    return true;
  }, centerGateSettings({showFolderNodes: true, showInferredNodes: true}));
});

test("native path patterns are captured and moves reconcile only changed coordinates", async () => {
  await runScenario(async () => {
    const M = window.sourceModules, f = await fixture("host-ignore-boundaries");
    try {
      f.app.plugins = {plugins: {"obsidian-excalidraw-plugin": {settings: {scriptFolderPath: "Drawings\\Scripts/"}}}};
      equal(M.excalidrawScriptFolder(f.app), "Drawings/Scripts", "Offer the configured companion folder");
      f.app.plugins.plugins["obsidian-excalidraw-plugin"].settings.scriptFolderPath = "/";
      equal(M.excalidrawScriptFolder(f.app) ?? null, null, "A root setting is never suggested");
      f.app.plugins.plugins = {};
      equal(M.excalidrawScriptFolder(f.app) ?? null, null, "An absent companion supplies no guessed folder");
      f.app.vault.configDir = ".custom-config";
      const reads = [];
      f.app.vault.adapter = {read: async path => {
        reads.push(path);
        return JSON.stringify({scriptFolderPath: "Custom scripts"});
      }};
      const directory = ".custom-config/plugins/obsidian-excalidraw-plugin";
      f.app.plugins.manifests = {"obsidian-excalidraw-plugin": {dir: directory}};
      equal(await M.savedExcalidrawScriptFolder(f.app), "Custom scripts", "An installed disabled companion still offers its saved path");
      f.app.plugins.manifests["obsidian-excalidraw-plugin"].dir = "Other folder";
      equal(await M.savedExcalidrawScriptFolder(f.app) ?? null, null, "The fallback only reads within the native plugin directory");
      equal(reads, [directory + "/data.json"], "No unrelated configuration read");

      const host = f.app.metadataCache;
      host.userIgnoreFilters = [/^Archive\/Project\/.*\.md$/i, /^Ignore me/i, /^Ignore me/i];
      const patterns = M.obsidianExcludedFilePatterns(f.app);
      equal(patterns.length, 2, "Duplicate rules share one canonical signature entry");
      M.installIndexPathPolicy(f.app, ["Manual"], patterns);
      host.userIgnoreFilters.splice(0, 3, /^NeverUsed/i);
      ok(!M.canIndexPath(f.app, "archive/project/Note.md") && M.canIndexPath(f.app, "NeverUsed/Note.md"), "The active policy does not borrow live mutable host state");
      const note = {path: "Archive/Project/Note.md"}, folder = {path: "Archive/Project", children: [note]};
      ok(M.moveChangesIndexPathPolicy(f.app, folder, "Work/Project", ["Manual"]), "A folder move can change a descendant match while both folder paths remain included");
      ok(!M.moveChangesIndexPathPolicy(f.app, folder, "archive/project", ["Manual"]), "A same-policy subtree move does not trigger a rebuild");
      ok(M.moveChangesIndexPathPolicy(f.app, {path: "Work", children: []}, "Manual", ["Manual"]), "The manual exclusion boundary remains active");
      f.add("Archive/Project/Script.md", "", {"Note type": "scriptPrivateField"});
      f.add("Manual/Script.md");
      f.add("Visible.md", "", {"Note type": "public"});
      f.metadata.get("Archive/Project/Script.md").hostTags = ["#scriptPrivateField"];
      f.metadata.get("Manual/Script.md").hostTags = ["#manualPrivateField"];
      f.metadata.get("Visible.md").hostTags = ["#public"];
      const picker = await M.cachedNoteTypeChoices(f.app, "Note type", window, () => true);
      equal([...picker.tags], ["#public"], "The picker skips tags found only in excluded owners");
      equal([...picker.types], ["public"], "The picker skips types found only in excluded owners");
      return true;
    } finally {f.close();}
  });
});

test("Read-only is scoped to one canvas and revokes queued native writes", async () => {
  await runScenario(async () => {
    const M = window.sourceModules, f = await fixture("canvas-read-only");
    const file = f.add("Origin.md", "");
    const first = new M.CanvasEditMode(), second = new M.CanvasEditMode();
    const modes = new Map([["first", first], ["second", second]]);
    let executions = 0, navigations = 0, mutations = 0, calls = 0, resume;
    const manager = new M.ActionManager({
      readCommandContext: () => ({sharedCenter: null}),
      blocked: context => M.actionEditsCanvas(context) && modes.get(context.surfaceId)?.getSnapshot() ? "vaultPolicy.writeBlocked" : null,
      captureExecution: context => M.actionEditsCanvas(context) ? modes.get(context.surfaceId)?.capture() : undefined,
      implementations: {
        "node.delete": {availability: () => ({state: "enabled"}), execute: () => {executions++; return {status: "completed"};}},
        "view.sidecar.attach-from-pane": {availability: () => ({state: "enabled"}), execute: () => {navigations++; return {status: "completed"};}},
      },
    });
    try {
      for (const id of modes.keys()) manager.registerSurface({id, generation: 1, readSnapshot: () => ({mounted: true, visible: true, center: null, selected: null, focusRegion: "canvas", interactionRevision: 0})});
      const action = {id: "node.delete", source: "internal", surfaceId: "first", target: {kind: "explicit", node: {identity: file.path, path: file.path, kind: "file"}}};
      const pending = manager.prepare(action);
      const attach = {id: "view.sidecar.attach-from-pane", source: "internal", surfaceId: "first"};
      const pendingAttach = manager.prepare(attach);
      equal(pending.state, "accepted", "Action captured before the switch");
      equal(pendingAttach.state, "accepted", "Sidecar navigation captured before the switch");
      f.app.fileManager = {async processFrontMatter(_file, mutate) {
        calls++;
        await new Promise(resolve => {resume = resolve;});
        mutate({});
      }};
      const write = mode => M.writeRelationshipMetadata(f.app, file, new Set(["child"]), () => {mutations++;},
        {current: mode.capture(), own: () => () => {}, pending() {}, savedPendingMessage: () => "saved"});
      const result = write(first).catch(error => error.message);
      ok(resume, "Native writer reached its awaited read");
      first.set(true);
      resume();
      equal(await pending.run(), {status: "unavailable", reasonKey: "vaultPolicy.writeBlocked"}, "Queued action rechecks the initiating canvas");
      for (const id of ["view.sidecar.toggle", "view.sidecar.attach-from-center", "view.sidecar.attach-from-pane",
        "view.sidecar.position", "view.sidecar.detach", "view.sidecar.collapse-plex", "document.sync-from-center", "center.sync-from-document"]) {
        equal(M.actionEditsCanvas({metadata: M.ACTION_BY_ID.get(id), target: {kind: "none"}}), false, id + " is navigation");
      }
      equal(await pendingAttach.run(), {status: "completed"}, "Turning on Read-only preserves pending Sidecar navigation");
      equal(await manager.dispatch(attach), {status: "completed"}, "Read-only can still attach an adjacent pane");
      equal(navigations, 2, "Sidecar navigation ran in the protected canvas");
      equal(await result, "cancelled", "Callback cannot mutate after the switch");
      equal(await write(first).catch(error => error.message), "cancelled", "New writes fail before entering native FileManager");
      equal(await manager.dispatch({...action, surfaceId: "second"}), {status: "completed"}, "Other canvas retains its edit authority");
      const again = write(second);
      resume();
      await again;
      equal([executions, mutations, calls], [1, 1, 2], "Only the other canvas ran an edit");
      first.set(false);
      const old = first.capture();
      first.set(true);
      first.set(false);
      equal(old(), false, "Unlocking cannot revive previously captured edits");
      equal(first.capture()(), true, "New edits may start after unlocking");
      equal(new M.CanvasEditMode().getSnapshot(), false, "A fresh canvas starts editable");
      return true;
    } finally {manager.dispose(); first.dispose(); second.dispose(); f.close();}
  });
});
