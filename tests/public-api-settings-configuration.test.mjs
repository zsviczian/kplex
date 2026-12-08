/** The app planner uses real ontology, lens, palette, theme and saved-pin contracts. */
import assert from "node:assert/strict";
import test from "node:test";
import {plexViewModules} from "./support/plexViewFixture.mjs";

const M = await plexViewModules(["src/application/PublicApiSettingsConfiguration.ts", "src/core/plex/colorPreferences.ts",
  "src/core/plex/appearanceThemes.ts", "src/core/plex/savedPins.ts"]);
const lens = {name: "Drafts", scope: "node", mode: "style", expression: 'note.state == "draft"',
  style: {node: {borderColor: {kind: "palette", id: "ink"}}}};
const pair = {kind: "ontology", edit: {kind: "assign", field: "Explains", role: "parent", partner: "Explained by", createPartner: true,
  description: "Points to the explanation", partnerDescription: "Points to the subject"}};
const colors = {kind: "palette", action: "set", id: "ink", value: {name: "Ink", light: "#123456", dark: "#abcdef"}};
const pin = {kind: "pin", action: "add", path: "Notes/A.md"};

/** Supply durable readback and a controllable queue without a second settings implementation. */
function fixture() {
  let state = {
    hierarchy: {parents: [], children: [], hidden: [], leftFriends: [], rightFriends: [], previous: [], next: [], exclusions: [], futureRole: ["Keep"]},
    ontologyPairingVersion: 1, ontologyDescriptions: {}, graphLenses: [], pinnedNodes: [{kind: "periodic", period: "day"}],
    tagNodeStyles: {}, tagStyleList: [], hierarchyLinkStyles: {}, colorPreferences: M.defaultColorPreferences(), noteTypeField: "Note type",
    baseNodeStyle: {}, centralNodeStyle: {}, inferredNodeStyle: {}, virtualNodeStyle: {}, siblingNodeStyle: {}, urlNodeStyle: {},
    attachmentNodeStyle: {}, folderNodeStyle: {}, tagNodeStyle: {}, baseLinkStyle: {}, inferredLinkStyle: {}, folderLinkStyle: {}, tagLinkStyle: {},
    standardStyleDefaults: "native", displayAllStylePrefixes: false, showFolderNodes: false,
  };
  state.appearanceThemes = M.createAppearanceThemes(state, state, false, {default: "Default", user: "User", custom: "Custom"});
  let now = 1000, revision = 1, writes = 0, pause, failure, diskFailure, refreshPending = false;
  const facts = {fork: () => ({id: "test-theme", name: "Custom"}), pinExists: path => path === pin.path, paletteUsage: () => false};
  const api = new M.PublicApiSettingsConfiguration({
    read: () => state,
    readDisk: async () => {if (diskFailure) throw Error("Unavailable");return structuredClone(state);},
    pins: (pins, offset, limit) => M.savedPinEntries(pins).slice(offset, offset + limit).map(row => ({
      id: row.id, kind: typeof row.entry === "string" ? "fixed" : "periodic", path: typeof row.entry === "string" ? row.entry : null, label: "Pin", state: "ready",
    })),
    facts, now: () => now, revision: () => revision, current: () => true, sessionId: "test",
    capture: () => {const opening = revision;return () => opening === revision;},
    save: async (plan, current) => {
      await pause;
      if (!current()) {const error = Error("Stale");error.name = "SettingsConflictError";throw error;}
      if (failure) throw Error("Write refused");
      state = {...state, ...structuredClone(plan.after)};revision++;writes++;
      return {refreshPending};
    },
  });
  return {api, facts, state: () => state, writes: () => writes, revise: () => revision++, advance: ms => now += ms,
    pause: value => pause = value, fail: () => failure = true, failDisk: () => diskFailure = true, refresh: () => refreshPending = true};
}

/** Run one explicit review and confirmation using the same API as desktop automation. */
async function save(api, edits) {
  const preview = api.preview({edits});
  return api.apply({previewId: preview.previewId, confirm: true});
}

test("combined review installs an ontology pair, independent endpoint styles, note type styling, lens, pin and preference in one write", async () => {
  const f = fixture();
  const edits = [
    {kind: "relationship-style", action: "set", field: "Explains", style: {strokeWidth: 3, endArrowHead: "arrow"},
      inverse: {field: "Explained by", style: {showLabel: false, strokeStyle: "dashed"}}},
    {kind: "node-style", action: "set", selector: "Article", style: {icon: "book-open", fontSize: 24, borderColor: {kind: "palette", id: "ink"}}},
    {kind: "lens", action: "set", id: "drafts", value: lens, enabled: true},
    pin, pair, {kind: "preference", key: "showFolderNodes", value: true}, colors,
  ];
  const preview = f.api.preview({edits});
  assert.equal(f.writes(), 0);
  assert.equal(preview.after.appearanceThemes.selectedId, "test-theme");
  preview.after.tagNodeStyles["#Article"].fontSize = 9;
  await assert.rejects(f.api.apply({previewId: preview.previewId, confirm: false}), {code: "CONFIRMATION_REQUIRED"});
  const result = await f.api.apply({previewId: preview.previewId, confirm: true});
  assert.equal(f.writes(), 1);
  assert.equal(result.verified, true);
  assert.equal(result.readback.tagNodeStyles["#Article"].fontSize, 24);
  assert.equal(f.state().hierarchyLinkStyles["explained-by"].showLabel, false);
  assert.deepEqual(f.state().hierarchy.futureRole, ["Keep"]);
  assert.equal(f.state().graphLenses[0].enabled, true);
  assert.equal(f.api.read({section: "ontology"}).items.find(row => row.name === "Explains").partner, "Explained by");
  assert.equal(f.api.read({section: "pins", limit: 1}).nextOffset, 1);
  assert.equal(f.api.read({section: "pins", offset: 1}).items[0].path, pin.path);
  await assert.rejects(f.api.apply({previewId: preview.previewId, confirm: true}), {code: "STALE_REVISION"});

  const rollback = f.api.previewRollback({rollbackId: result.rollbackId});
  assert.equal(f.state().showFolderNodes, true);
  const reverted = await f.api.apply({previewId: rollback.previewId, confirm: true});
  assert.equal(reverted.verified, true);
  assert.throws(() => f.api.previewRollback({rollbackId: result.rollbackId}), {code: "STALE_REVISION"});
  assert.equal(f.state().appearanceThemes.selectedId, "default");
  assert.deepEqual(f.state().hierarchy.parents, []);
  assert.deepEqual(f.state().tagNodeStyles, {});
  assert.deepEqual(f.state().graphLenses, []);
  assert.deepEqual(f.state().pinnedNodes, [{kind: "periodic", period: "day"}]);
  assert.equal(f.state().showFolderNodes, false);
});

test("rejects invalid endpoints, payloads, stale or expired previews and queued conflicts", async () => {
  const f = fixture();
  for (const [edits, code] of [
    [[{...pin, path: "Not Found.md"}], "NOT_FOUND"],
    [[{kind: "relationship-style", action: "set", field: "Missing", style: {strokeWidth: 2}}], "NOT_FOUND"],
    [[{kind: "lens", action: "set", id: "draft", value: {...lens, expression: "true"}}], "INVALID_ARGUMENT"],
    [[{kind: "node-style", action: "set", selector: "A", style: {borderColor: "var(--anything)"}}], "INVALID_ARGUMENT"],
    [[{kind: "node-style", action: "set", selector: "A", style: {unexpected: "anything"}}], "INVALID_ARGUMENT"],
    [[{kind: "preference", key: "nodeTitleScript", value: "return true"}], "INVALID_ARGUMENT"],
    [[Object.defineProperty({}, "kind", {enumerable: true, get() {assert.fail("getter evaluated");}})], "INVALID_ARGUMENT"],
  ]) assert.throws(() => f.api.preview({edits}), {code});
  const stale = f.api.preview({edits: [pin]});
  f.revise();
  await assert.rejects(f.api.apply({previewId: stale.previewId, confirm: true}), {code: "STALE_REVISION"});
  const expired = f.api.preview({edits: [pin]});
  f.advance(M.SETTINGS_CONFIGURATION_CAPABILITIES.limits.previewMilliseconds);
  await assert.rejects(f.api.apply({previewId: expired.previewId, confirm: true}), {code: "STALE_REVISION"});
  const queued = f.api.preview({edits: [pin]});
  let release;
  f.pause(new Promise(resolve => release = resolve));
  const pending = f.api.apply({previewId: queued.previewId, confirm: true});
  f.revise();release();
  await assert.rejects(pending, {code: "STALE_REVISION"});
  assert.equal(f.writes(), 0);
});

test("distinguishes a rejected write from a saved but unverified write", async () => {
  const failed = fixture();failed.fail();
  await assert.rejects(save(failed.api, [pin]), {code: "WRITE_FAILED"});
  assert.equal(failed.writes(), 0);
  const f = fixture();f.failDisk();f.refresh();
  const receipt = await save(f.api, [pin]);
  assert.deepEqual(receipt, {state: "saved", refreshPending: true, verified: false, readback: null, rollbackId: null});
  assert.equal(f.writes(), 1);
});

test("portable export/import requires collision review, preserves typed palette colors and imports lenses disabled", async () => {
  const origin = fixture(), destination = fixture();
  await save(origin.api, [colors, {kind: "lens", action: "set", id: "drafts", value: lens, enabled: true}]);
  assert.throws(() => origin.api.export({section: "lenses"}), {code: "INVALID_ARGUMENT"});
  for (const section of ["palette", "lenses"]) {
    const document = origin.api.export({section, allowPrivate: true});
    const preview = destination.api.previewImport({document, replace: false});
    assert.equal((await destination.api.apply({previewId: preview.previewId, confirm: true})).verified, true);
    assert.throws(() => destination.api.previewImport({document, replace: false}), {code: "INVALID_ARGUMENT"});
  }
  assert.equal(destination.state().graphLenses[0].enabled, false);
  assert.deepEqual(destination.state().graphLenses[0].style, lens.style);
  assert.throws(() => destination.api.preview({edits: [{kind: "palette", action: "remove", id: "ink"}]}), {code: "INVALID_ARGUMENT"});
  const receipt = await save(destination.api, [{kind: "palette", action: "remove", id: "ink"}, {kind: "lens", action: "remove", id: "drafts"}]);
  assert.equal(receipt.verified, true);
});

test("enabled state and ordering update existing lens and pin identities without recreating rows", async () => {
  const f = fixture();
  await save(f.api, [colors, pin, {kind: "lens", action: "set", id: "one", value: lens}, {kind: "lens", action: "set", id: "two", value: lens}]);
  const [periodic, file] = f.api.read({section: "pins"}).items;
  const receipt = await save(f.api, [{kind: "lens", action: "move", id: "two", index: 0}, {kind: "lens", action: "enable", id: "two", enabled: true},
    {kind: "pin", action: "move", id: file.id, before: periodic.id}]);
  assert.equal(receipt.verified, true);
  assert.deepEqual(f.state().graphLenses.map(item => [item.id, item.enabled]), [["two", true], ["one", false]]);
  assert.equal(f.state().pinnedNodes[0], pin.path);
});

test("theme exports preserve stored appearance, and installation and selection are separately reviewed", async () => {
  const origin = fixture(), destination = fixture();
  await save(origin.api, [{kind: "node-style", action: "set", selector: "Article", style: {fontSize: 24}}]);
  const document = origin.api.export({section: "themes", offset: 1, limit: 1});
  assert.equal(document.items[0].id, "test-theme");
  const invalid = structuredClone(document);
  invalid.items[0].appearance.base.backgroundColor = "url(https://example.test/paint)";
  assert.throws(() => destination.api.previewImport({document: invalid, replace: false}), {code: "INVALID_ARGUMENT"});
  const review = destination.api.previewImport({document, replace: false});
  assert.equal((await destination.api.apply({previewId: review.previewId, confirm: true})).verified, true);
  assert.equal(destination.state().appearanceThemes.selectedId, "default");
  assert.equal((await save(destination.api, [{kind: "theme", action: "select", id: "test-theme"}])).verified, true);
  assert.equal(destination.state().tagNodeStyles["#Article"].fontSize, 24);
});

test("later appearance schemas stay read-only while a disjoint pin edit preserves them", async () => {
  const f = fixture();
  const future = {version: 200, preserve: ["opaque"]};
  f.state().appearanceThemesFuture = future;
  assert.throws(() => f.api.read({section: "themes"}), {code: "UNSUPPORTED"});
  assert.throws(() => f.api.preview({edits: [colors]}), {code: "UNSUPPORTED"});
  assert.equal((await save(f.api, [pin])).verified, true);
  assert.equal(f.state().appearanceThemesFuture, future);
});

test("one portable ontology endpoint carries and installs the independently authored inverse description", async () => {
  const origin = fixture(), destination = fixture();
  await save(origin.api, [pair]);
  const document = origin.api.export({section: "ontology", limit: 1});
  assert.equal(document.items.length, 1);
  assert.equal(typeof document.items[0].partnerDescription, "string");
  const review = destination.api.previewImport({document, replace: false});
  assert.equal((await destination.api.apply({previewId: review.previewId, confirm: true})).verified, true);
  assert.deepEqual(destination.state().ontologyDescriptions, {"Explains": "Points to the explanation", "Explained by": "Points to the subject"});
});
