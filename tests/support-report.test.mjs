/** Pure contracts for bounded passive event capture, safe recovery counts and allowlisted support text. */
import assert from "node:assert/strict";
import test from "node:test";
import { browserBundle } from "./support/browserTypeScript.mjs";
const source = await browserBundle(["src/application/SessionEventRecorder.ts", "src/application/supportReport.ts", "src/application/IndexingActivity.ts", "src/application/GraphBuildDiagnostics.ts"]);
const host = {};
new Function("window", source)(host);
const { SessionEventRecorder, SESSION_EVENT_LIMIT, SESSION_EVENT_BYTE_LIMIT, SESSION_EVENT_MAX_AGE_MS, createSupportReport, SUPPORT_REPORT_BYTE_LIMIT } = host.sourceModules;
const {IndexingActivity,ACTIVITY_SOURCE_COLUMNS,ACTIVITY_SESSION_COLUMNS,ACTIVITY_CURRENT_COLUMNS}=host.sourceModules;
const {GraphBuildDiagnostics,GRAPH_BUILD_PHASES,GRAPH_BUILD_TRIGGERS}=host.sourceModules;

/** Create one shared branded snapshot at the real capture owner, without native dependencies. */
function activityFixture(){let now=0;const recorder=new IndexingActivity(()=>now),source=Object.fromEntries(ACTIVITY_SOURCE_COLUMNS.map(key=>[key,0])),session=Object.fromEntries(ACTIVITY_SESSION_COLUMNS.map(key=>[key,0]));
  recorder.mark('onload');recorder.cause('uncovered-non-file');const token=recorder.begin('host-inventory','global','unscoped-resolved',source,session);now=35;source.checked=88;recorder.end(token,'complete',source,session);
  return{recorder,capture:recorder.capture('on-demand','background','responsive','1.2.3+abcdef012345',...Array(ACTIVITY_CURRENT_COLUMNS.length).fill(0))};}

/** Parse only the formatter's fenced payload so tests inspect the exact bytes shown and copied. */
function payload(text) {
  assert(text.startsWith("## K-Plex support report\n\n```json\n"));
  assert(text.endsWith("\n```\n"));
  return JSON.parse(text.slice(text.indexOf("```json\n") + 8, -5));
}
/** Identity is canonical at the report root rather than duplicated inside current activity. */
function exportedActivity(capture) { const {build, ...settings}=capture.settings;return {...capture,settings}; }
/** Supply a realistic aggregate index with opaque strings only in deliberate hostile extra fields. */
function indexFixture() {
  return { formatVersion: 1, generatedAt: "2026-10-10T11:00:00.000Z", plugin: { id: "k-plex", version: "0.1.0" }, platform: "desktop",
    device: { obsidianApiVersion: "1.14.4", operatingSystem: "macos", formFactor: "desktop" }, status: { upToDate: false, phase: "indexing", indexedFiles: 4, totalFiles: 73 },
    graph: { nodes: 152, publishedMarkdownFiles: 4, authoritative: false },
    hydration: { run: 2, phase: "source-authority", lastActivePhase: "source-authority", startedAt: 1730000000000, phaseStartedAt: 1730000000004, lastProgressAt: 1730000000008,
      pages: 4, relations: 13, evidence: 8, outcome: "running" },
    saved: { storage: "available", invalidActive: false, active: { createdAt: 1730000000000, schema: 3 }, checkpoint: { createdAt: 1730000000000, schema: 3, completedMarkdownFiles: 4 } },
    sources: { formatVersion: 1, databaseVersion: 9, factFormatVersion: 4, factCompilerVersion: 4, bodyParserVersion: 3, resolutionVersion: 1, storage: "available",
      activated: 4, unsaved: 2, empty: 0, chunksWritten: 14, bytesWritten: 5200, familiesReused: 6, readFailures: 1, sequenceMin: 1, sequenceMax: 6, peakDecodeBytes: 2400,
      lastReason: "pending-metadata", familyFailures: { values: 0, "body-urls": 1, metadata: 0, resolution: 0 } },
    decisions: [{ at: 1730000000000, stage: "restore", reason: "source-backed-physical-baseline", added: 4, changedKeys: ["datePropertyRelations"] }] };
}
/** Build one ordinary passive report input without any runtime host capabilities. */
function inputFixture() {
  return { capturedAt: "2026-10-10T11:00:01.000Z", indexReport: indexFixture(), environment: { pluginVersion: "0.1.0", obsidianApiVersion: "1.14.4", operatingSystem: "macos",
    formFactor: "desktop", locale: "en", theme: "dark", surfaceKind: "tab" }, indexingPreferences: { indexingMode: "on-demand", urlIndexingMode: "background", indexingThrottle: "responsive" },
    startup: { enabled: false, frozen: false, phases: [], milestones: {}, progress: { source: { phase: "source-reconciliation", pass: 2, processed: 4, total: 73 }, hydration: null },
      source: { checked: 73, reusedBodies: 69, vaultReads: 4, parses: 4, failures: 0 }, semantic: { requested: 1, pending: 1, lastReason: "pending-metadata" } },
    session: { eventsCaptureStatus: "active", events: [{ code: "plugin-start", atMs: 0 }, { code: "index-phase-change", atMs: 350, phase: "indexing" }], droppedEvents: 0, retainedBytes: 109 } };
}

test('support text embeds one compact shared activity object without changing existing fields',()=>{
  const {capture}=activityFixture(),input=inputFixture(),text=createSupportReport(input,capture),report=payload(text);
  assert.deepEqual(report.indexingActivity,exportedActivity(capture));assert.equal(report.index.status.indexedFiles,4);assert.equal(report.startup.source.checked,73);
  assert(text.includes('  "indexingActivity": '+JSON.stringify(exportedActivity(capture))+',\n'));assert.equal(createSupportReport(input,capture),text);
  assert.equal(Buffer.byteLength(text),text.length);assert.equal(report.index.indexingActivity,undefined,'Activity has one top-level owner, not a duplicate parsed index field');
});

test('new activity inputs reject accessors/proxies/toJSON and retired/parsed captures without execution',()=>{
  let calls=0;const secret='private-vault/path.md';const hostile=new Proxy({},{get(){calls++;throw Error(secret)},getOwnPropertyDescriptor(){calls++;throw Error(secret)},ownKeys(){calls++;throw Error(secret)}}),getter={get schemaVersion(){calls++;throw Error(secret)},toJSON(){calls++;throw Error(secret)}};
  const revoked=Proxy.revocable({},{});revoked.revoke();const {recorder,capture}=activityFixture();
  for(const value of [hostile,getter,revoked.proxy,JSON.parse(JSON.stringify(capture))]){const text=createSupportReport(inputFixture(),value);assert.equal(payload(text).indexingActivity,null);assert(!text.includes(secret));}
  const input=inputFixture();Object.defineProperty(input.indexReport,'indexingActivity',{get(){calls++;throw Error(secret)}});assert.equal(payload(createSupportReport(input)).indexingActivity,null,'Parsed/native index fields cannot introduce a second activity projection');
  for(let index=0;index<8;index++)recorder.capture();assert.equal(payload(createSupportReport(inputFixture(),capture)).indexingActivity,null);assert.equal(calls,0);
});

test('work receipts include exact phase timing, finite reasons and rotation without private payloads',()=>{
  const input=inputFixture(),privateText='Private/Note.md?Alice=secret';
  let now=0,calls=0;
  const builds=new GraphBuildDiagnostics(()=>now);
  const context={hadCompleteGraph:true,sourcePreparationActiveAtStart:true,sourceAuthorityReadyAtStart:false,inventoryPauseRequested:true};
  for(let attempt=0;attempt<7;attempt++){
    builds.begin('atomic',{trigger:'startup:post-initial-backlog',backlog:['vault:delete',privateText],pendingMarkdown:3,
      retryReason:'source-change',retryQuietMs:2200},context);
    now+=4;builds.phase('notes');builds.progress(3,10);
    now+=9;builds.phase('presentation');now+=5;
    builds.cancel('folder-delete');builds.cancel('view-closed');builds.finish('cancelled',null,true,true);
  }
  builds.begin('progressive',{trigger:'startup:initial-index'},context);now+=3;
  const buildWindow=input.indexReport.graphBuilds=builds.snapshot();
  const receipt={startMs:45,elapsedMs:70,trigger:'uncovered-non-file',resolverCause:'retired-folder-proof',endCause:'build-paused',
    folderProofFailure:privateText,
    firstProofMiss:privateText,storageWaits:0,storageUnavailable:privateText,unsavedRepairs:-1,resolverReuses:privateText,
    phase:'sources',outcome:'cancelled',visited:4,total:73,scopeChanges:1,path:privateText,
    attempt:2,metadataCompared:0,metadataReused:privateText,readTransactions:56,writeTransactions:12,familyVisits:privateText,familyComparisons:32,
    sourceSweepMs:{inspection:12.5,dependencies:21,acquisition:privateText,path:privateText,storagePending:12,inventoryIdle:32,
      storageCredited:10,storageUncredited:2,validationPending:4,validationCredited:3,validationUncredited:1,
      fingerprint:21,fingerprintIdle:17,fingerprintCheckpoint:18,observationWrites:1},toJSON(){calls++;throw Error(privateText);}};
  Object.defineProperty(receipt,'hostChanges',{get(){calls++;throw Error(privateText);}});
  Object.defineProperty(receipt,'storageRecoveries',{get(){calls++;throw Error(privateText);}});
  Object.defineProperty(buildWindow.active.phaseMs,'notes',{get(){calls++;throw Error(privateText);}});
  buildWindow.active.cancelledBy=privateText;
  buildWindow.active.retryReason=privateText;buildWindow.active.retryQuietMs=-3;
  input.indexReport.recovery={source:{restartFirstSequenceBlock:privateText,folderProofFailure:privateText,inventories:{active:null,recent:[receipt]},
    waitingForMetadata:privateText,staleOwnersRetired:0,metadataWaits:privateText,inventoryRetriesDeferred:-1,
    get sameRevisionRetries(){calls++;throw Error(privateText);}}};
  const text=createSupportReport(input),work=payload(text).index.work;
  assert.equal(work.clock,'renderer-monotonic');assert.equal(work.graphBuilds.recent.length,6);assert.equal(work.graphBuilds.omitted,1);
  assert.deepEqual(work.graphBuilds.recent[0].phaseMs,{structure:4,notes:9,presentation:5});
  assert.deepEqual(work.graphBuilds.recent[0].backlog,['vault:delete','unknown']);assert.equal(work.graphBuilds.recent[0].cancelledBy,'folder-delete');
  assert.equal(work.graphBuilds.recent[0].processedNotes,3);assert.equal(work.graphBuilds.recent[0].sourceChanged,true);
  assert.equal(work.graphBuilds.recent[0].retryReason,'source-change');assert.equal(work.graphBuilds.recent[0].retryQuietMs,2200);
  assert.equal(work.graphBuilds.active.retryReason,'unavailable');assert.equal(work.graphBuilds.active.retryQuietMs,null);
  assert.equal(work.graphBuilds.active.elapsedMs,3);assert.equal(work.graphBuilds.active.cancelledBy,'unavailable');
  assert.equal(work.graphBuilds.active.phaseMs.notes,undefined);assert.equal(work.sourceInventories.recent[0].hostChanges,null);
  assert.equal(work.sourceInventories.recent[0].endCause,'build-paused');assert.equal(work.sourceInventories.recent[0].resolverCause,'retired-folder-proof');
  assert.deepEqual(work.sourceInventories.recent[0].sourceSweepMs,{inspection:12,dependencies:21,storagePending:12,inventoryIdle:32,
    storageCredited:10,storageUncredited:2,validationPending:4,validationCredited:3,validationUncredited:1,
    fingerprint:21,fingerprintIdle:17,fingerprintCheckpoint:18,observationWrites:1});
  const source=payload(text).index.recovery.source, recent=work.sourceInventories.recent[0];
  assert.equal(recent.folderProofFailure,'unavailable');
  assert.deepEqual([recent.attempt,recent.metadataCompared,recent.readTransactions,recent.writeTransactions,recent.familyComparisons],[2,0,56,12,32]);
  assert(!Object.hasOwn(recent,'familyVisits'));
  assert.deepEqual([source.restartFirstSequenceBlock,source.folderProofFailure,recent.firstProofMiss],Array(3).fill('unavailable'));
  for(const key of ['storageUnavailable','unsavedRepairs','storageWaits','storageRecoveries','resolverReuses','metadataReused'])assert(!Object.hasOwn(recent,key));
  for(const key of ['waitingForMetadata','staleOwnersRetired','metadataWaits','inventoryRetriesDeferred','sameRevisionRetries'])assert(!Object.hasOwn(source,key));
  assert.equal(builds.snapshot().active.cancelledBy,null,'Export cannot mutate the live recorder');
  assert.equal(calls,0);assert(!text.includes(privateText));
});

test('maximum environment/event/startup pressure preserves the shared activity core under48KiB',()=>{
  const {capture}=activityFixture(),input=inputFixture(),max=Number.MAX_SAFE_INTEGER;
  input.startup.enabled=true;input.startup.phases=Array.from({length:32},()=>({lane:'source',phase:'dependency-final-validation',pass:max,processed:max,total:max,startedMs:max,endedMs:max,uniqueOwners:max,counters:{physicalRevisionComparisons:max,headPageOwners:max,inventoryFiles:max,inventoryFolders:max}}));
  input.startup.overlaps=Array.from({length:32},()=>({first:'dependency-final-validation',second:'resolution-reconciliation',owners:max}));
  input.session.events=Array.from({length:96},(_,index)=>({code:'semantic-preparation-failure',atMs:index,phase:'dependency-final-validation',category:'navigation',outcome:'superseded',durationMs:max,count:max}));
  input.environment.activePluginsAvailability='available';input.environment.activePluginTotalCount=700;
  input.environment.activePlugins=Array.from({length:700},(_,index)=>({kind:'community',id:'plugin-'+index,name:'漢'.repeat(128),version:'12345.12345.12345'}));
  input.indexReport.decisions=Array.from({length:20},()=>({at:max,stage:'reconcile',reason:'complete-restored',added:max,removed:max,modified:max,completedMarkdownFiles:max,durationMs:max}));
  const build={startMs:max,elapsedMs:max,mode:'atomic',trigger:'startup:partial-restore-incomplete',backlog:GRAPH_BUILD_TRIGGERS,
    pendingMarkdown:max,totalNotes:max,processedNotes:max,phase:'presentation',phaseMs:Object.fromEntries(GRAPH_BUILD_PHASES.map(phase=>[phase,max])),outcome:'running'};
  const inventory={startMs:max,elapsedMs:max,trigger:'uncovered-non-file',resolverCause:'folder-membership-incomplete',outcome:'running',
    firstProofMiss:'dependency-completion',storageUnavailable:max,unsavedRepairs:max,storageWaits:max,storageRecoveries:max,resolverReuses:max,
    visited:max,total:max,sourceChanges:max,scopeChanges:max,hostChanges:max,metadataCompared:max,metadataReused:max};
  input.indexReport.graphBuilds={active:build,recent:Array.from({length:12},()=>({...build,outcome:'complete'}))};
  input.indexReport.recovery={source:{waitingForMetadata:true,staleOwnersRetired:max,metadataWaits:max,inventoryRetriesDeferred:max,
    sameRevisionRetries:max,inventories:{active:inventory,recent:Array.from({length:12},()=>({...inventory,outcome:'cancelled'}))}}};
  const text=createSupportReport(input,capture),report=payload(text);
  assert(Buffer.byteLength(text)<=SUPPORT_REPORT_BYTE_LIMIT);assert.deepEqual(report.indexingActivity,exportedActivity(capture));assert.equal(report.indexingActivity.lastGlobal[5],capture.lastGlobal[5]);assert.deepEqual(report.indexingActivity.totals,capture.totals);
  assert.equal(report.session.events.length,0);assert(report.truncation.activePluginsOmitted>0);assert(!/[^\u0000-\u007f]/.test(text));
  assert.equal(report.index.work.graphBuilds.active.phase,'presentation');assert.equal(report.index.work.sourceInventories.active.total,max);
  assert.equal(report.index.work.sourceInventories.active.metadataReused,max);
  assert.equal(report.index.work.graphBuilds.recent.length+report.index.work.graphBuilds.omitted,12);
  assert.equal(report.index.work.sourceInventories.recent.length+report.index.work.sourceInventories.omitted,12);
});

test("session work counts survive disabled detailed timings without exporting arbitrary fields", /** Only finite nonnegative counts enter the public report. */ () => {
  const input = inputFixture();
  input.startup.sessionWork = { sourceInventoryPasses: 2, fullBuildStarts: 1, nodeCatalogStarts: 0,
    completeSnapshotSaves: 1, checkpointSaves: 0, owner: "private-owner-receipt.md" };
  const report = payload(createSupportReport(input));
  assert.equal(report.startup.detailedTelemetry, "disabled");
  assert.deepEqual(report.startup.sessionWork, { sourceInventoryPasses: 2, fullBuildStarts: 1, nodeCatalogStarts: 0,
    completeSnapshotSaves: 1, checkpointSaves: 0 });
  assert(!createSupportReport(input).includes("private-owner-receipt.md"));
  input.startup.sessionWork.fullBuildStarts = -1;input.startup.sessionWork.completeSnapshotSaves = Infinity;
  assert.equal(payload(createSupportReport(input)).startup.sessionWork.fullBuildStarts, null);
  assert.equal(payload(createSupportReport(input)).startup.sessionWork.completeSnapshotSaves, null);
  delete input.startup.sessionWork;
  assert.equal(payload(createSupportReport(input)).startup.sessionWork.sourceInventoryPasses, null,
    "Older/missing evidence is unknown, never a fabricated zero");
});

test('snapshot attempt attribution survives only through finite allowlisted scalar fields', /** Hostile diagnostic extras and enum values never become shareable vault data. */ () => {
  const input=inputFixture(),h=input.indexReport.hydration;
  Object.assign(h,{attempts:2,route:'full-snapshot',firstFailure:{reason:'publication-superseded',phase:'pages',operation:'checkpoint',
    publicationCause:'file-patch',attempt:1,pages:0,relations:0,evidence:0,expectedPublication:2,actualPublication:3,sourceRevision:0,policyRevision:1,
    path:'private-note.md',signature:'private-source-signature',error:new Error('private-note-body')}});
  h.observedSaves=5;h.editedFiles=2;
  const repair={preparationPasses:4,preparationSourceRetries:2,repairAttempts:3,repairDeferrals:2,
    firstRepairAt:1730000000000,repairElapsedMs:471,firstRepairBlock:'busy',lastRepairBlock:'source-pending'};
  Object.assign(h,repair);
  h.retryFailure={...h.firstFailure,reason:'physical-stat-changed',attempt:2,phase:'evidence'};
  const first=payload(createSupportReport(input)).index.hydration;
  assert.equal(first.observedSaves,5);assert.equal(first.editedFiles,2);
  for(const [key,value] of Object.entries(repair))assert.equal(first[key],value,key);
  assert.equal(first.retryFailure.reason,'physical-stat-changed');assert.equal(first.retryFailure.attempt,2);
  assert.equal(first.retryFailure.phase,'evidence');
  assert.equal(first.attempts,2);assert.equal(first.route,'full-snapshot');
  assert.equal(first.firstFailure.reason,'publication-superseded');assert.equal(first.firstFailure.operation,'checkpoint');
  assert.equal(first.firstFailure.publicationCause,'file-patch');assert.equal(first.firstFailure.expectedPublication,2);
  const serialized=JSON.stringify(first);assert(!serialized.includes('private-'));
  h.firstFailure.reason='private-note.md';h.firstFailure.operation='private-source-signature';h.route='private-note-body';
  h.firstRepairBlock='private-note.md';h.lastRepairBlock='private-field';h.repairElapsedMs=Number.NaN;
  h.preparationPasses=-1;
  assert.equal(payload(createSupportReport(input)).index.hydration.repairElapsedMs,null);
  assert.equal(payload(createSupportReport(input)).index.hydration.preparationPasses,null);
  const hostile=JSON.stringify(payload(createSupportReport(input)).index.hydration);
  assert(!hostile.includes('private-'));
  let calls=0;
  Object.defineProperty(h,'retryFailure',{get(){calls++;throw Error('private-retry');}});
  Object.defineProperty(h,'firstFailure',{get(){calls++;throw Error('private-body');}});
  assert.equal(payload(createSupportReport(input)).index.hydration.firstFailure,null);assert.equal(calls,0);
});

test('storage failure attribution survives recovery without exporting errors, database names or accessors',()=>{
 const input=inputFixture(),secret='private-vault/path.md',failure={at:1730000000000,cause:'database-error',errorName:'AbortError',sourceReason:'none',message:secret,stack:secret};
 const connection={state:'available',failures:1,snapshotRetries:1,snapshotRecoveries:1,retryInMs:0,lastFailure:failure,databaseName:secret};
 input.indexReport.saved.connection=connection;
 input.indexReport.hydration.firstFailure={reason:'storage-unavailable',phase:'pages',operation:'chunk',storage:connection};
 const report=payload(createSupportReport(input));assert.equal(report.index.cache.connection.lastFailure.errorName,'AbortError');
 assert.equal(report.index.hydration.firstFailure.storage.snapshotRecoveries,1);assert(!JSON.stringify(report).includes(secret));
 let calls=0;Object.defineProperty(failure,'errorName',{get(){calls++;throw Error(secret)}});
 assert.equal(payload(createSupportReport(input)).index.cache.connection.lastFailure.errorName,'unavailable');assert.equal(calls,0);
 failure.cause=secret;failure.sourceReason=secret;connection.state=secret;
 assert(!createSupportReport(input).includes(secret));
});

test("support output preserves useful aggregate index and partial startup facts, with explicit unknown evidence", /** Ordinary facts survive the privacy boundary without inventing readiness or telemetry. */ () => {
  const report = payload(createSupportReport(inputFixture()));
  assert.equal(report.formatVersion, 2); assert.equal(report.index.status.indexedFiles, 4); assert.equal(report.index.status.totalFiles, 73);
  assert.equal(report.index.graph.authoritative, false); assert.equal(report.index.sources.lastReason, "pending-metadata");
  assert.deepEqual(report.index.decisions[0].changedKeys, ["datePropertyRelations"]);
  assert.equal(report.startup.progress.source.processed, 4); assert.equal(report.startup.detailedTelemetry, "disabled"); assert.deepEqual(report.startup.phases, []);
  assert.equal(report.session.eventsCaptureStatus, "active"); assert.equal(report.session.rawConsoleCaptureStatus, "unsupported");
  assert.equal(report.environment.hostVersion, "unavailable"); assert.equal(report.environment.enabledPluginCount, null);
  assert.deepEqual(report.indexingPreferences, { indexingMode: "on-demand", urlIndexingMode: "background", indexingThrottle: "responsive", backgroundIndexingEffort: null, excalidrawFitOnNodeOpen: null });
});
test("hostile input cannot disclose paths, note titles, metadata, URLs, accounts, tokens, errors or ASCII reason secrets", /** Inject private data into plausible sources and extra properties rather than testing one scrub regex. */ () => {
  const secrets = ["/Users/alice/Private Vault/Medical.md", "C:\\Users\\Alice\\Secret Vault\\Salary.md", "https://secret.example/private?token=abc", "Alice's medical history",
    "alice@example.invalid", "Bearer-my-private-api-token", "custom-secret-property-value", "fake-bearer-secret", "Error: secret network failure\nat private/path.ts:12"];
  const input = inputFixture(), dirty = { vaultName: secrets[0], file: { path: secrets[1] }, url: secrets[2], title: secrets[3], account: secrets[4], token: secrets[5],
    metadata: secrets[6], error: new Error(secrets[8]), stack: secrets[8], toJSON: /** Arbitrary host serializers must never run. */ () => { throw new Error("serializer called"); } };
  Object.assign(input.indexReport, dirty); Object.assign(input.indexReport.saved.active, dirty); Object.assign(input.indexReport.device, dirty);
  Object.assign(input.indexReport.sources, dirty); input.indexReport.sources.lastReason = secrets[7]; input.indexReport.status.phase = secrets[0];
  input.indexReport.decisions.push({ at: 10, stage: "build", reason: secrets[7], changedKeys: [secrets[6]], ...dirty });
  Object.assign(input.environment, dirty); input.environment.locale = "en-x-private-token"; input.environment.pluginVersion = secrets[5];
  Object.assign(input.startup, dirty); input.startup.enabled = true; input.startup.milestones[secrets[0]] = 1;
  input.startup.phases = [{ lane: "source", phase: secrets[3], counters: { [secrets[6]]: 7 }, uniqueOwners: 2, owner: secrets[1], ...dirty }];
  input.startup.overlaps = [{ first: secrets[3], second: "source-reconciliation", owners: 1 }];
  input.session.events.push({ code: "action-failed", atMs: 1, category: "action", message: secrets[8], ...dirty });
  input.session.events.push({ code: secrets[7], atMs: 2 }); input.indexingPreferences.indexingMode = secrets[6];
  const text = createSupportReport(input), report = payload(text);
  for (const secret of secrets) assert(!text.includes(secret), secret);
  assert.equal(report.index.decisions[1].reason, "unrecognized"); assert.equal(report.environment.locale, "unavailable");
  assert.equal(report.index.sources.lastReason, "unavailable"); assert.equal(report.session.events.length, 3);
  assert.equal(report.indexingPreferences.indexingMode, "unavailable");
  const serializedIndex = indexFixture(); serializedIndex.privatePayload = secrets; serializedIndex.decisions.push({ at: 10, stage: "build", reason: secrets[7] });
  const serialized = { ...input, indexReport: JSON.stringify(serializedIndex) };
  for (const secret of secrets) assert(!createSupportReport(serialized).includes(secret), secret);
});
test("report reads only own data fields and performs no host effects, getters, iteration or serializers", /** Controlled host APIs fail loudly if report generation attempts work. */ () => {
  const input = inputFixture(); let calls = 0;
  const fail = /** Count any accidental capability access before rejecting it. */ () => { calls++; throw new Error("private host error"); };
  input.vault = { getFiles: fail, read: fail }; input.indexReport.read = fail; input.indexReport.rebuild = fail; input.indexReport.storage = { transaction: fail };
  Object.defineProperty(input.indexReport, "saved", { get: fail }); Object.defineProperty(input.environment, "locale", { get: fail });
  input.startup = { enabled: true, phases: [Object.defineProperty({ lane: "source" }, "phase", { get: fail })], toJSON: fail };
  input.session.events[Symbol.iterator] = fail;
  assert.doesNotThrow(/** Format without invoking any test capability. */ () => createSupportReport(input)); assert.equal(calls, 0);
  const proxy = Proxy.revocable({}, {}); proxy.revoke(); input.indexReport = proxy.proxy;
  assert.doesNotThrow(/** Revoked unknown proxies become unknown fields rather than a disclosed exception. */ () => createSupportReport(input));
});
test("unknown and malformed evidence stays explicit; disabled and disposed capture cannot falsely imply no failures", /** Report unavailable startup/index without hiding missing capture behind empty success. */ () => {
  const input = inputFixture(); input.indexReport = "not-json"; input.startup = null;
  for (const status of ["disabled", "disposed", "unavailable"]) {
    input.session.eventsCaptureStatus = status; const report = payload(createSupportReport(input));
    assert.equal(report.index.availability, "unavailable"); assert.equal(report.startup.detailedTelemetry, "unavailable");
    assert.equal(report.session.eventsCaptureStatus, status); assert.deepEqual(report.session.events, []);
  }
  input.indexReport = "x".repeat(100000); assert.equal(payload(createSupportReport(input)).index.availability, "unavailable");
  input.environment = { pluginVersion: { toString: /** Untrusted coercion must remain unused. */ () => "private" }, obsidianApiVersion: Infinity, theme: "secret" };
  input.capturedAt = "private-date"; const report = payload(createSupportReport(input)); assert.equal(report.generatedAt, "unavailable"); assert.equal(report.plugin.manifestVersion, "unavailable");
});
test("recorder copies immutable scalar events and preserves monotonic occurrence time", /** Mutating producers or snapshots cannot rewrite retained evidence. */ () => {
  let now = 100; const recorder = new SessionEventRecorder(/** Inject deterministic occurrence clock. */ () => now);
  const fields = { phase: "indexing", durationMs: 23.9, count: 4, error: new Error("private"), extra: "private" };
  recorder.record("plugin-start"); now = 150.9; recorder.record("index-phase-change", fields); fields.phase = "ready";
  now = 110; recorder.record("navigation-request"); const snapshot = recorder.snapshot();
  assert.deepEqual(snapshot.events.map(/** Inspect retained times rather than wall-clock strings. */ event => event.atMs), [0, 50, 50]);
  assert.equal(snapshot.events[1].phase, "indexing"); assert.equal(snapshot.events[1].durationMs, 23); assert(!JSON.stringify(snapshot).includes("private"));
  assert(Object.isFrozen(snapshot)); assert(Object.isFrozen(snapshot.events)); assert(Object.isFrozen(snapshot.events[1]));
  assert.throws(/** Frozen detached events cannot be mutated by report consumers. */ () => { snapshot.events[1].count = 99; }, TypeError);
  assert.equal(recorder.snapshot().events[1].count, 4);
});
test("recorder rejects unknown codes, fields and malformed numeric values without retaining strings", /** Runtime callers cannot bypass finite vocabulary with a type assertion or raw error. */ () => {
  const recorder = new SessionEventRecorder(/** This fixture holds time at the session origin. */ () => 0);
  recorder.record("private-path.md", { message: "secret" }); recorder.record("action-failed", { category: "private", phase: "private", outcome: "private", durationMs: NaN, count: Infinity });
  recorder.record("action-failed", { durationMs: -1, count: 1.5 });
  assert.deepEqual(recorder.snapshot().events, [{ code: "action-failed", atMs: 0 }, { code: "action-failed", atMs: 0 }]);
});
test("dense capture obeys both fixed entry and byte limits, with deterministic rotation", /** Simulate event pressure without graph reads, render subscriptions or per-file strings. */ () => {
  let now = 0; const recorder = new SessionEventRecorder(/** Dense fixture increments only the injected monotonic clock. */ () => now);
  for (let index = 0; index < 100000; index++) { now++; recorder.record("semantic-preparation-failure", { phase: "dependency-final-validation", outcome: "superseded", category: "navigation", durationMs: Number.MAX_SAFE_INTEGER, count: Number.MAX_SAFE_INTEGER }); }
  const snapshot = recorder.snapshot(); assert(snapshot.events.length <= SESSION_EVENT_LIMIT); assert(snapshot.retainedBytes <= SESSION_EVENT_BYTE_LIMIT);
  assert(snapshot.events.length < SESSION_EVENT_LIMIT, "Byte cap applies independently of entry cap");
  assert.equal(snapshot.droppedEvents, 100000 - snapshot.events.length); assert.equal(snapshot.events.at(-1).atMs, 100000);
  assert.equal(snapshot.retainedBytes, snapshot.events.reduce(/** Verify exact retained JSON bytes for finite ASCII DTOs. */ (bytes, event) => bytes + Buffer.byteLength(JSON.stringify(event)), 0));
  assert.equal(recorder.slots.length, SESSION_EVENT_LIMIT, "Backing ring does not grow with event volume");
});
test("age expiry, disabled capture and disposal need no timers and release all retained events", /** Clock changes are observed only at existing record/snapshot boundaries. */ () => {
  let now = 0; const recorder = new SessionEventRecorder(/** Advance the age clock explicitly, never with a timer. */ () => now);
  recorder.record("plugin-start"); now = SESSION_EVENT_MAX_AGE_MS; assert.equal(recorder.snapshot().events.length, 1);
  now++; assert.equal(recorder.snapshot().events.length, 0); assert.equal(recorder.snapshot().droppedEvents, 1);
  recorder.record("view-created"); recorder.dispose(); recorder.dispose(); recorder.record("view-created");
  assert.equal(recorder.snapshot().eventsCaptureStatus, "disposed"); assert.equal(recorder.snapshot().retainedBytes, 0); assert.deepEqual(recorder.snapshot().events, []);
  assert(recorder.slots.every(/** Disposed ring must not retain retired DTOs. */ slot => slot === undefined));
  const disabled = new SessionEventRecorder(/** Disabled capture never needs even a clock read. */ () => { throw new Error("clock should not run"); }, false);
  disabled.record("plugin-start"); assert.equal(disabled.snapshot().eventsCaptureStatus, "disabled"); assert.deepEqual(disabled.snapshot().events, []);
});
test("bad injected clocks cannot break capture or move occurrence backwards", /** Malformed timing is unknown operational data, not an error-string source. */ () => {
  let value = 50; const recorder = new SessionEventRecorder(/** Supply finite, invalid and throwing clock cases. */ () => { if (value === "throw") throw new Error("private clock stack"); return value; });
  for (const next of [60, NaN, Infinity, -5, "throw", 80]) { value = next; recorder.record("navigation-settle"); }
  assert.deepEqual(recorder.snapshot().events.map(/** Extract normalized occurrence values. */ event => event.atMs), [10, 10, 10, 10, 10, 30]);
});
test("maximum hostile-safe report truncates oldest events deterministically before startup rows", /** Bound final clipboard bytes after indented Markdown formatting, not only the raw ring JSON. */ () => {
  const input = inputFixture(), max = Number.MAX_SAFE_INTEGER;
  input.indexReport.persistence = { admittedCancellations: max, deferredRetries: max, pageRefreshes: max,
    restoreDelta: { classification: "folders", added: max, removed: max, markdownAdded: max, markdownRemoved: max, foldersAdded: max, foldersRemoved: max },
    restoreRejection: "checkpoint-evidence-storage-unavailable", buildTrigger: "startup:partial-restore-incomplete", foldedSaves: max,
    cancellationsByPhase: { none: max, open: max, pages: max, evidence: max, activate: max },
    cancellationsByKind: { none: max, physical: max, semantic: max, discovery: max, other: max },
    lastCancellationKind: "discovery", lastCancellationPhase: "evidence" };
  input.indexReport.recovery = { source: { restartRootSequenceChanges: max, restartRootSequenceReuses: max,
    restartRootSequenceRechecks: max, restartRootSequenceUnproven: max }, snapshot: { pageRefresh: true } };
  input.startup.enabled = true;
  input.startup.phases = Array.from({ length: 32 }, /** Construct the largest allowed scalar phase fixtures. */ (_, index) => ({ lane: "hydration", phase: "dependency-final-validation", pass: max, processed: max, total: max,
    startedMs: max, endedMs: max, uniqueOwners: max, counters: { physicalRevisionComparisons: max, headPageOwners: max, inventoryFiles: max, inventoryFolders: max } }));
  input.startup.overlaps = Array.from({ length: 32 }, /** Each overlap is bounded and path-free. */ () => ({ first: "dependency-final-validation", second: "resolution-reconciliation", owners: max }));
  input.session.events = Array.from({ length: 96 }, /** Arrange oldest-to-newest event identity for trimming assertions. */ (_, index) => ({ code: "semantic-preparation-failure", atMs: index, phase: "dependency-final-validation", category: "navigation", outcome: "superseded", durationMs: max, count: max }));
  const text = createSupportReport(input), report = payload(text); assert.equal(createSupportReport(input), text);
  assert(Buffer.byteLength(text) <= SUPPORT_REPORT_BYTE_LIMIT); assert(report.truncation.oldestEventsOmitted > 0);
  assert.equal(report.index.cache.persistence.admittedCancellations, max);
  assert.deepEqual(report.index.cache.persistence.restoreDelta, input.indexReport.persistence.restoreDelta);
  assert.deepEqual(report.index.cache.persistence.cancellationsByPhase, input.indexReport.persistence.cancellationsByPhase);
  assert.deepEqual(report.index.cache.persistence.cancellationsByKind, input.indexReport.persistence.cancellationsByKind);
  assert.equal(report.index.cache.writer.pageRefresh, true);
  assert.equal(report.index.recovery.source.restartRootSequenceUnproven, max);
  assert.equal(report.truncation.oldestStartupPhasesOmitted, 0); assert.equal(report.truncation.oldestStartupOverlapsOmitted, 0);
  assert.equal(report.session.events.length + report.truncation.oldestEventsOmitted, 96);
  if (report.session.events.length) { assert.equal(report.session.events[0].atMs, report.truncation.oldestEventsOmitted); assert.equal(report.session.events.at(-1).atMs, 95); }
  assert.equal(input.session.events.length, 96, "Formatting must not mutate retained host snapshots");
});
test("large sparse arrays and dynamic counters are projected with fixed work and finite keys", /** Ignore huge collections instead of enumerating a discovered host inventory. */ () => {
  const input = inputFixture(); input.startup.enabled = true;
  input.startup.phases = []; input.startup.phases.length = 100000000; input.startup.phases[99999999] = { lane: "source", phase: "source-inventory", counters: { secret: 4 } };
  input.session.events = []; input.session.events.length = 100000000; input.session.events[99999999] = { code: "plugin-start", atMs: 7 };
  const report = payload(createSupportReport(input)); assert.equal(report.startup.phases.length, 32); assert.equal(report.session.events.length, 1);
  assert.equal(report.truncation.oldestStartupPhasesOmitted, 100000000 - 32); assert.equal(report.truncation.oldestEventsOmitted, 100000000 - 96);
  assert(!JSON.stringify(report).includes("secret")); assert(Buffer.byteLength(createSupportReport(input)) <= SUPPORT_REPORT_BYTE_LIMIT);
});
test("predeclared composed reasons remain useful, arbitrary ASCII strings do not", /** Preserve native index categories while refusing an apparently syntactically safe private token. */ () => {
  const input = inputFixture(); const reasons = ["cold-progressive:startup:no-snapshot", "per-file-patch:metadata:changed|vault:create-markdown", "active-pages-missing-chunk", "checkpoint-quota-exceeded", "snapshot-structure-mismatch", "my-secret-api-token"];
  input.indexReport.decisions = reasons.map(/** Exercise native diagnostic variants without injecting executable owners. */ reason => ({ stage: "restore", reason, at: 10 }));
  assert.deepEqual(payload(createSupportReport(input)).index.decisions.map(/** Compare only projected reason codes. */ row => row.reason), [...reasons.slice(0, -1), "unrecognized"]);
});
test("deterministic hostile scalar fuzz cannot leak through accepted DTO property names", /** Sweep every user-string boundary using realistic unique private payloads and Unicode escapes. */ () => {
  for (let index = 0; index < 256; index++) {
    const secret = `private-user-${index}-token-秘密-https://private.example/path`, input = inputFixture();
    input.capturedAt = secret;
    for (const key of ["pluginVersion", "obsidianApiVersion", "operatingSystem", "formFactor", "locale", "theme", "surfaceKind", "hostVersion", "installerVersion", "enabledPluginCount"]) input.environment[key] = secret;
    for (const key of ["indexingMode", "urlIndexingMode", "indexingThrottle"]) input.indexingPreferences[key] = secret;
    input.indexReport.plugin.version = secret; input.indexReport.generatedAt = secret; input.indexReport.platform = secret;
    for (const key of ["upToDate", "phase", "indexedFiles", "totalFiles"]) input.indexReport.status[key] = secret;
    input.indexReport.sources.lastReason = secret; input.indexReport.sources.activated = secret; input.indexReport.saved.active.createdAt = secret;
    input.indexReport.decisions = [{ at: secret, stage: secret, reason: secret, changedKeys: [secret] }];
    input.startup.enabled = true; input.startup.phases = [{ lane: secret, phase: secret, pass: secret, counters: { inventoryFiles: secret }, uniqueOwners: secret }];
    input.startup.overlaps = [{ first: secret, second: secret, owners: secret }]; input.startup.semantic.lastReason = secret;
    input.session.events = [{ code: "action-failed", atMs: 4, phase: secret, outcome: secret, category: secret, durationMs: secret, count: secret }];
    const text = createSupportReport(input); assert(!text.includes("private-user-")); assert(!text.includes("private.example")); assert(!text.includes("秘密"));
    assert(Buffer.byteLength(text) <= SUPPORT_REPORT_BYTE_LIMIT); payload(text);
  }
});

test("explicit customization metadata keeps active plugin names and versions, custom theme and snippet counts only", /** Intentional plugin/theme names survive while unrelated manifest/settings payloads remain excluded. */ () => {
  const input = inputFixture(), secret = "private-vault-path.md";
  Object.assign(input.environment, { activePluginsAvailability: "available", activePluginTotalCount: 2,
    activePlugins: [{ kind: "core", id: "canvas", name: "Canvas", version: "secret-core-version", path: secret },
      { kind: "community", id: "obsidian-excalidraw-plugin", name: "Excalidraw 日本語", version: "2.17.0-beta.1+build.2", dir: secret, authorUrl: "https://private.example", settings: { token: secret } }],
    customThemeAvailability: "available", customThemeName: "Minimal カスタム", cssSnippetsAvailability: "available", enabledCssSnippetCount: 2, availableCssSnippetCount: 4,
    snippets: [secret], enabledSnippets: [secret], themePath: secret });
  input.indexingPreferences.excalidrawFitOnNodeOpen = true;
  const text = createSupportReport(input), report = payload(text), environment = report.environment;
  assert.deepEqual(environment.activePlugins, [{ kind: "core", id: "canvas", name: "Canvas", version: null },
    { kind: "community", id: "obsidian-excalidraw-plugin", name: "Excalidraw 日本語", version: "2.17.0-beta.1+build.2" }]);
  assert.equal(environment.activePluginsAvailability, "available"); assert.equal(environment.activePluginTotalCount, 2); assert.equal(environment.activePluginsOmitted, 0);
  assert.equal(environment.customThemeName, "Minimal カスタム"); assert.equal(environment.enabledCssSnippetCount, 2); assert.equal(environment.availableCssSnippetCount, 4);
  assert.equal(report.indexingPreferences.excalidrawFitOnNodeOpen, true);
  assert(!text.includes(secret)); assert(!text.includes("private.example")); assert(!text.includes("secret-core-version"));
  assert(!/[^\u0000-\u007f]/.test(text)); assert.equal(Buffer.byteLength(text), text.length);
});

test("customization source availability distinguishes unavailable metadata and the default theme", /** Unsupported sources never masquerade as an empty plugin/snippet inventory or a known custom theme. */ () => {
  const input = inputFixture(); Object.assign(input.environment, { activePlugins: [{ kind: "community", id: "private-plugin", name: "Private plugin", version: "1.0.0" }], activePluginTotalCount: 1,
    customThemeName: "Private theme", enabledCssSnippetCount: 7, availableCssSnippetCount: 9 });
  let environment = payload(createSupportReport(input)).environment;
  assert.equal(environment.activePluginsAvailability, "unavailable"); assert.equal(environment.activePluginTotalCount, null); assert.deepEqual(environment.activePlugins, []);
  assert.equal(environment.activePluginsOmitted, null); assert.equal(environment.customThemeAvailability, "unavailable"); assert.equal(environment.customThemeName, null);
  assert.equal(environment.cssSnippetsAvailability, "unavailable"); assert.equal(environment.enabledCssSnippetCount, null); assert.equal(environment.availableCssSnippetCount, null);
  Object.assign(input.environment, { activePluginsAvailability: "available", activePlugins: [], activePluginTotalCount: 0, customThemeAvailability: "available", customThemeName: null,
    cssSnippetsAvailability: "available", enabledCssSnippetCount: 0, availableCssSnippetCount: 0 });
  environment = payload(createSupportReport(input)).environment;
  assert.equal(environment.activePluginsAvailability, "available"); assert.equal(environment.activePluginTotalCount, 0); assert.equal(environment.activePluginsOmitted, 0);
  assert.equal(environment.customThemeAvailability, "available"); assert.equal(environment.customThemeName, null); assert.equal(environment.enabledCssSnippetCount, 0);
  input.environment.customThemeName = "theme\nprivate-data"; environment = payload(createSupportReport(input)).environment;
  assert.equal(environment.customThemeAvailability, "unavailable"); assert.equal(environment.customThemeName, null);
});

test("customization metadata rejects unsafe fields without getters, coercion or iterator work", /** Accessors, controls, overlength metadata and path-shaped IDs/versions cannot enter the explicit allowlist. */ () => {
  const input = inputFixture(); let calls = 0;
  const fail = /** Fail loudly if any hostile accessor or serializer executes. */ () => { calls++; throw Error("private getter"); };
  const row = { kind: "community", id: "legitimate-plugin", name: "n".repeat(129), version: "https://private.example/version", toJSON: fail };
  Object.defineProperty(row, "path", { get: fail }); Object.defineProperty(row, "name", { get: fail });
  const rows = [row, { kind: "community", id: "/Users/private/plugin", name: "Private", version: "1.0.0" },
    { kind: "community", id: "controls", name: "Name\u202eprivate", version: "1.0.0\nprivate" }]; rows[Symbol.iterator] = fail;
  Object.assign(input.environment, { activePluginsAvailability: "available", activePluginTotalCount: 3, activePlugins: rows, customThemeAvailability: "available", customThemeName: "n".repeat(129),
    cssSnippetsAvailability: "available", enabledCssSnippetCount: Infinity, availableCssSnippetCount: -1 });
  const environment = payload(createSupportReport(input)).environment;
  assert.equal(calls, 0); assert.deepEqual(environment.activePlugins, [{ kind: "community", id: "legitimate-plugin", name: null, version: null }, { kind: "community", id: "controls", name: null, version: null }]);
  assert.equal(environment.activePluginsOmitted, 1); assert.equal(environment.customThemeAvailability, "unavailable"); assert.equal(environment.enabledCssSnippetCount, null);
  assert.equal(environment.availableCssSnippetCount, null); input.indexingPreferences.excalidrawFitOnNodeOpen = "private";
  assert.equal(payload(createSupportReport(input)).indexingPreferences.excalidrawFitOnNodeOpen, null);
});

test("large active-plugin metadata trims deterministic prefixes after events and remains within exact Unicode byte bound", /** Bound copied manifest slots and final output independently; no input object or snapshot is mutated. */ () => {
  const input = inputFixture(), rows = Array.from({ length: 700 }, /** Maximize authorized metadata while keeping independently recognizable IDs. */ (_, index) => ({ kind: "community", id: `plugin-${String(index).padStart(4, "0")}`, name: "界".repeat(128), version: "1.2.3-beta." + "a".repeat(110) }));
  Object.assign(input.environment, { activePluginsAvailability: "available", activePluginTotalCount: rows.length, activePlugins: rows,
    customThemeAvailability: "available", customThemeName: "テーマ", cssSnippetsAvailability: "available", enabledCssSnippetCount: 1, availableCssSnippetCount: 2 });
  const text = createSupportReport(input), report = payload(text), environment = report.environment;
  assert(Buffer.byteLength(text) <= SUPPORT_REPORT_BYTE_LIMIT); assert.equal(Buffer.byteLength(text), text.length); assert.equal(createSupportReport(input), text);
  assert.equal(report.session.events.length, 0); assert.equal(report.truncation.oldestEventsOmitted, input.session.events.length);
  assert(environment.activePlugins.length > 0 && environment.activePlugins.length < 512);
  assert.equal(environment.activePluginsOmitted, 700 - environment.activePlugins.length); assert.equal(report.truncation.activePluginsOmitted, environment.activePluginsOmitted);
  assert.equal(environment.activePlugins[0].id, "plugin-0000"); assert.equal(environment.activePlugins.at(-1).id, `plugin-${String(environment.activePlugins.length - 1).padStart(4, "0")}`);
  assert.equal(rows.length, 700); assert.equal(input.session.events.length, 2);
  // Sparse lengths must not cause inventory-sized traversal or import a tail private entry.
  const sparse = []; sparse.length = 100000000; sparse[99999999] = { kind: "community", id: "private-tail", name: "Private tail", version: "1.0.0" };
  input.environment.activePlugins = sparse; input.environment.activePluginTotalCount = sparse.length;
  const projected = payload(createSupportReport(input)).environment; assert.deepEqual(projected.activePlugins, []); assert.equal(projected.activePluginsOmitted, sparse.length);
});
