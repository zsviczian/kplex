/**
 * Type-checks the two diagnostic report calls against the actual GraphIndex source and exported
 * result contracts. A negative control removes those methods to reproduce TS2339. This focused
 * consumer check is not a substitute for npm run build against the installed host dependencies.
 * Compiler-host overlays are memory-only and use TypeScript's slash-normalized paths on Windows.
 * Both public exports must retain safe, complete recovery counts and navigation timings without
 * native file or folder details. URL membership exposes only fixed counters for graph binding.
 * The positive lane uses unmodified production source;
 * only the negative control removes declarations. No dependency stub is supplied by this test.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import ts from "typescript";
import {build} from "esbuild";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

test('selected-source comparison diagnostics export fixed codes and never invoke private getters',async()=>{
  const built=await build({entryPoints:[join(root,'src/application/indexRecoveryDiagnostics.ts')],bundle:true,write:false,platform:'node',format:'cjs'});
  const module={exports:{}};new Function('module','exports',built.outputFiles[0].text)(module,module.exports);
  const project=module.exports.projectIndexRecoveryDiagnostics;
  const warm={checks:4,matches:2,refreshes:1,contributorChecks:1,contributorMatches:1,baselines:1,lastBlock:'role'};
  assert.deepEqual(project({warmPreview:{...warm,path:'PRIVATE.md'}}).warmPreview,warm);
  const detail={...warm,contributorMisses:2,contributorInterruptions:3,contributorRetries:1,contributorRecoveries:1,
    directionMismatches:1,ontologyMismatches:2,inferenceMismatches:0,roleMismatches:3,reciprocalMismatches:4};
  assert.deepEqual(project({warmPreview:{...detail,owner:'PRIVATE.md'}}).warmPreview,detail);
  const reasons={...detail,contributorFreshRetries:1,contributorRetryLimit:0,contributorWindowChanges:0,
    contributorOwnerChanges:1,contributorMaintenanceChanges:0,contributorHostGaps:1};
  assert.deepEqual(project({warmPreview:{...reasons,owner:'PRIVATE.md'}}).warmPreview,reasons);
  for(const lastBlock of ['stale-center','stale-endpoint','endpoint','endpoint-unverified','endpoint-replaced','endpoint-changed']){
    const deferred={...warm,deferredChecks:2,deferredMatches:1,lastBlock};
    assert.deepEqual(project({warmPreview:{...deferred,owner:'PRIVATE.md'}}).warmPreview,deferred);
  }
  const write={storageWaitMs:5,pagesMs:10,evidenceMs:15,checkpointMs:2,storageCreditMs:4};
  assert.equal(module.exports.projectSnapshotWriteDiagnostics(write).storageWaitMs,undefined,'History retains its original size');
  const measured=project({snapshot:write}).snapshot;
  for(const key of Object.keys(write))assert.equal(measured[key],write[key]);
  assert.equal(project({warmPreview:{...warm,lastBlock:'PRIVATE.md'}}).warmPreview.lastBlock,'unavailable');
  assert.equal(project({get warmPreview(){throw Error('Never run a getter');}}).warmPreview,undefined);
  const deletion=project({deletion:{fileEvents:1,folderEvents:2,previewFolders:1,earlyEvents:1,replacedEvents:0,
    retiredPairs:3,evidenceMismatches:2,maxPublicationMs:17,path:'PRIVATE.md'}}).deletion;
  assert.deepEqual(deletion,{fileEvents:1,folderEvents:2,previewFolders:1,earlyEvents:1,replacedEvents:0,
    retiredPairs:3,evidenceMismatches:2,maxPublicationMs:17});
  assert.equal(project({deletion:{get retiredPairs(){throw Error('Never run a getter');}}}).deletion.retiredPairs,null);
  assert.equal(project({}).deletion,undefined);
  assert.deepEqual(project({deletion:{...deletion,history:1,root:2,pendingPreview:3,superseded:4,maxRedirectMs:5,
    target:"PRIVATE.md",get redirectPath(){throw Error("Read private path");}}}).deletion,
    {...deletion,history:1,root:2,pendingPreview:3,superseded:4,maxRedirectMs:5});
  for (const folderProofFailure of ["startup-origin-missing","startup-origin-empty","startup-origin-moved","startup-parent",
    "startup-destination","startup-duplicate","startup-child","startup-child-type","startup-child-parent",
    "startup-child-name","startup-child-path","startup-file-origin","startup-folder-origin","startup-root-lookup",
    "startup-markdown-missing","startup-markdown-replaced","startup-markdown-mapping",
    "startup-attachment-missing","startup-attachment-replaced","startup-attachment-mapping",
    "startup-member-lookup","startup-final-check","startup-identity"]) {
    const source = project({source:{folderProofFailure,restartDigestReuses:31,folderRechecks:2,folderRecheckSuccesses:1}}).source;
    assert.equal(source.folderProofFailure,folderProofFailure);
    assert.equal(source.restartDigestReuses,31);
    assert.deepEqual([source.folderRechecks,source.folderRecheckSuccesses],[2,1]);
  }
  assert.equal(project({source:{folderRechecks:0}}).source.folderRechecks,undefined);
  assert.equal(project({source:{folderRecheckSuccesses:'PRIVATE.md'}}).source.folderRecheckSuccesses,undefined);
  for(const restartOutcome of ['coordinates-retired','accepted','resumed']){
    const receipt=project({source:{restartOutcome,restartCoordinateRetirements:3}}).source;
    assert.equal(receipt.restartOutcome,restartOutcome);
    assert.equal(receipt.restartCoordinateRetirements,3);
  }
  assert.equal(project({source:{restartOutcome:'Private/Note.md'}}).source.restartOutcome,'unavailable');
  assert.equal(project({source:{restartCoordinateRetirements:-2}}).source.restartCoordinateRetirements,null);
  const progress=project({source:{restartInterruption:'known-file',restartOwnersExamined:42,restartOwnersRepeated:2,
    restartOwnersRetained:38,restartHeaderInterruptions:1}}).source;
  assert.equal(progress.restartInterruption,'known-file');
  const timing={attempts:3,interruptedAttempts:2,coalescedEvents:12,quietMs:500,totalMs:2000,interruptedMs:1100,
    headerReadMs:10,validationMs:1600,checkpointMs:500,idleMs:370,dependencyMs:200,maintenanceMs:140};
  assert.deepEqual(project({source:{restartTiming:{...timing,owner:'PRIVATE.md'}}}).source.restartTiming,timing);
  const resumed={restartHeaderResumes:2,restartHeadersReused:512,restartHeadersDiscarded:256};
  const discarded={sequence:256,projection:0,connection:0,rootUnavailable:0,ineligible:0,noRetry:0,
    resolver:0,environment:0,lifecycle:0,nativeMismatch:0,proofRejected:0};
  assert.deepEqual(project({source:{...resumed,restartHeaderDiscards:{...discarded,path:'PRIVATE.md'}}}).source.restartHeaderDiscards,discarded);
  assert.equal(project({source:{...resumed}}).source.restartHeaderDiscards,undefined);
  const changes={continued:2,insertions:1,retirements:1,coordinates:0,sequenceGap:0,projectionGap:1,
    ownerMissing:0,ownerChanged:0,allTouched:0,windowRetired:1};
  assert.deepEqual(project({source:{restartRangeChanges:{...changes,path:'PRIVATE.md'}}}).source.restartRangeChanges,changes);
  assert.equal(project({source:{...resumed}}).source.restartRangeChanges,undefined);
  const roots={openingPending:2,openingUnsaved:0,openingSuperseded:1,openingInvalid:0,openingOther:0,
    closingPending:0,closingUnsaved:0,closingSuperseded:1,closingInvalid:0,closingOther:0,joined:1,repaired:1,retries:2,recovered:1};
  const continued=project({source:{restartRootFailures:{...roots,reason:'PRIVATE'},restartSequenceContinuations:3}}).source;
  assert.deepEqual(continued.restartRootFailures,roots);
  assert.equal(continued.restartSequenceContinuations,3);
  const credited={...timing,headerCreditMs:8,restCreditMs:3};
  const proof=project({source:{...resumed,restartTiming:credited}}).source;
  for(const [key,value] of Object.entries(resumed))assert.equal(proof[key],value);
  assert.deepEqual(proof.restartTiming,credited);
  const joined={outcome:'ready',waits:1,handoffs:2,elapsedMs:512};
  const handoff={adoptions:3,signals:2,resumes:1,builds:1,firstSignalMs:230,firstBuildMs:244};
  assert.deepEqual(project({startupRepair:{...handoff,index:{path:'PRIVATE.md'},source:'private'}}).startupRepair,handoff);
  assert.deepEqual(project({startupRepair:{adoptions:Infinity,signals:-1,builds:0,get resumes(){throw Error('private');}}}).startupRepair,
    {adoptions:null,signals:null,resumes:null,builds:0});
  assert(!('startupRepair' in project({})));
  assert.deepEqual(project({startupJoin:{...joined,reason:'PRIVATE.md'}}).startupJoin,joined);
  assert.deepEqual(project({startupJoin:{outcome:'PRIVATE.md',waits:-1,handoffs:Infinity,get elapsedMs(){throw Error('Private value');}}}).startupJoin,
    {outcome:'unavailable',waits:null,handoffs:null,elapsedMs:null});
  const invalidTiming=project({source:{restartTiming:{...timing,attempts:-1,idleMs:Infinity,get totalMs(){throw Error('host getter');}}}}).source.restartTiming;
  assert.deepEqual([invalidTiming.attempts,invalidTiming.idleMs,invalidTiming.totalMs],[null,null,null]);
  assert.deepEqual([progress.restartOwnersExamined,progress.restartOwnersRepeated,progress.restartOwnersRetained,progress.restartHeaderInterruptions],[42,2,38,1]);
  const invalid=project({source:{restartInterruption:'Private/Note.md',restartOwnersExamined:Infinity,
    restartOwnersRetained:-1,get restartHeaderInterruptions(){throw new Error('host getter');}}}).source;
  assert.equal(invalid.restartInterruption,'unavailable');
  assert.deepEqual([invalid.restartOwnersExamined,invalid.restartOwnersRepeated,invalid.restartOwnersRetained,invalid.restartHeaderInterruptions],[null,null,null,null]);
  assert.deepEqual(project({source:{metadataComparison:{outcome:'different',family:'resolution',path:'Private/Note.md'}}}).source.metadataComparison,
    {outcome:'different',family:'resolution'});
  let reads=0;const malformed={outcome:'private exception text'};
  Object.defineProperty(malformed,'family',{get(){reads++;throw Error('Private value');}});
  assert.deepEqual(project({source:{metadataComparison:malformed}}).source.metadataComparison,{outcome:'unavailable',family:'unavailable'});
  assert.equal(reads,0);
  assert.deepEqual(project({source:{environmentChange:{kind:'date-registry',fields:1,scoped:true,property:'Private field'}}}).source.environmentChange,
    {kind:'date-registry',fields:1,scoped:true});
  const environment={kind:'Private field',fields:-1};Object.defineProperty(environment,'scoped',{get(){reads++;throw Error('Private value')}});
  assert.deepEqual(project({source:{environmentChange:environment}}).source.environmentChange,{kind:'unavailable',fields:null,scoped:null});
  assert.equal(reads,0,'Environment diagnostics never invoke getters or expose dynamic field names');
  assert.equal(project({source:{uncoveredResolverCause:'resolve-missing-native-file'}}).source.uncoveredResolverCause,'resolve-missing-native-file');
  assert.equal(project({source:{uncoveredResolverCause:'Private note.md'}}).source.uncoveredResolverCause,'unavailable');
  const url={policyPreparations:1,flushes:3,pendingPaths:0,maxPendingPaths:20,timerPending:false,privateUrl:'https://private.invalid/'};
  assert.deepEqual(project({url}).url,{policyPreparations:1,flushes:3,pendingPaths:0,maxPendingPaths:20,timerPending:false});
  const metrics={restoreMs:131,discoveryMs:18,restored:123,checked:124,reads:1,cacheAvailable:true,cacheWritesFailed:0};
  assert.deepEqual(project({url:{...url,...metrics}}).url,
    {policyPreparations:1,flushes:3,pendingPaths:0,maxPendingPaths:20,timerPending:false,...metrics});
  const replay={pageReads:3,records:129,invalid:2,skipped:4,pathMismatches:1,alreadyPresent:3,ownersBefore:4,ownersAfter:124,
    emptyOwners:30,compiledOwners:93,flushes:2,elapsedMs:132,readMs:14,readCreditMs:8,replayMs:112,priorityMs:22,
    pacingMs:39,pacingLateMs:2,restCreditMs:6,flushMs:9,maxFlushMs:5};
  const observed=project({url:{...url,...metrics,liveOwners:124,restoreTiming:{...replay,origin:'PRIVATE'}}}).url;
  assert.deepEqual(observed.restoreTiming,replay);assert.equal(observed.liveOwners,124);
  const coverage={...replay,liveSkips:3,graphChecks:123,missingSignatures:7,missingSignaturesWithLinks:2,writerPages:1};
  assert.deepEqual(project({url:{...metrics,restoreTiming:{...coverage,owner:'PRIVATE'}}}).url.restoreTiming,coverage);
  const ownerCoverage={changed:0,omitted:0,listedBound:0,listedUnbound:0,listedMissing:0,listedOther:0,listedWithLinks:0,
    unlistedBound:0,unlistedUnbound:0,unlistedMissing:7,unlistedOther:0,unlistedWithLinks:2};
  assert.deepEqual(project({url:{...metrics,ownerCoverage:{...ownerCoverage,source:'PRIVATE.md'}}}).url.ownerCoverage,ownerCoverage);
  const unsafe={...ownerCoverage,listedBound:Infinity,/** An unsafe report getter must never run. */ get changed(){reads++;throw Error('Private value');}};
  assert.deepEqual(project({url:{...metrics,ownerCoverage:unsafe}}).url.ownerCoverage,{...ownerCoverage,listedBound:null,changed:null});
  const guarded=project({source:{restartHeaderDiscards:{get sequence(){reads++;throw Error('Private value');}}},
    url:{...metrics,restoreTiming:{get readMs(){reads++;throw Error('Private value');},compiledOwners:-1,maxFlushMs:Infinity}}});
  assert.equal(guarded.source.restartHeaderDiscards.sequence,null);
  for(const key of ['readMs','compiledOwners','maxFlushMs'])assert.equal(guarded.url.restoreTiming[key],null);
  Object.defineProperty(url,'policyPreparations',{get(){reads++;throw Error('Private value')}});
  assert.equal(project({url}).url.policyPreparations,null);assert.equal(reads,0);
});
test('incomplete status reasons use only known aggregate codes',async()=>{
  const api=await reportRuntime(),index=indexFacts();
  for(const reason of ['semantic-scope','local-counts','search-vocabulary','source-validation','startup','build-interrupted','PRIVATE.md']){
    const status=()=>({upToDate:false,phase:'incomplete',indexedFiles:16,totalFiles:12538,incompleteReason:reason});
    const output=JSON.parse(api.createIndexDiagnosticsReport(index,status,'1.2.3'));
    assert.equal(output.index.status.incompleteReason,reason==='PRIVATE.md'?'unavailable':reason);
  }
});
const indexPath = join(root, "src/index/GraphIndex.ts").replaceAll("\\", "/");
const probePath = join(root, "tests/__indexDiagnosticsReportContract__.ts").replaceAll("\\", "/");
const probe = `
import type { GraphIndex } from "../src/index/GraphIndex";
/** Exercise the exact report operations that previously produced TS2339. */
export function report(index: GraphIndex) {
  const saved = index.getSavedSnapshotSummary();
  return { saved, decisions: index.getIndexDiagnostics() };
}
`;

/** Resolve the real project types, applying only the requested in-memory source overlay. */
function reportDiagnostics(indexSource = readFileSync(indexPath, "utf8")) {
  const configPath = join(root, "tsconfig.json");
  const config = ts.readConfigFile(configPath, ts.sys.readFile);
  assert.equal(config.error, undefined);
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  assert.deepEqual(parsed.errors, []);
  const options = { ...parsed.options, noEmit: true };
  const host = ts.createCompilerHost(options);
  const readFile = host.readFile.bind(host);
  const fileExists = host.fileExists.bind(host);
  host.readFile = (path) => path === probePath ? probe : path === indexPath ? indexSource : readFile(path);
  host.fileExists = (path) => path === probePath || fileExists(path);
  const program = ts.createProgram([indexPath, probePath], options, host);
  const source = program.getSourceFile(probePath);
  assert(source);
  return [...program.getSyntacticDiagnostics(source), ...program.getSemanticDiagnostics(source)]
    .map((diagnostic) => ({ code: diagnostic.code, message: ts.flattenDiagnosticMessageText(diagnostic.messageText, "\n") }));
}

test("diagnostic report calls type-check against the real GraphIndex public methods", () => {
  assert.deepEqual(reportDiagnostics(), []);
});

test("missing diagnostic methods reproduce both reported TS2339 failures", () => {
  const source = readFileSync(indexPath, "utf8");
  const file = ts.createSourceFile(indexPath, source, ts.ScriptTarget.Latest, true);
  const graph = file.statements.find((statement) => ts.isClassDeclaration(statement) && statement.name.text === "GraphIndex");
  const methods = graph.members.filter((member) => ts.isMethodDeclaration(member)
    && ["getSavedSnapshotSummary", "getIndexDiagnostics"].includes(member.name.getText(file)));
  assert.equal(methods.length, 2);
  let missing = source;
  for (const method of methods.reverse())
    missing = missing.slice(0, method.getFullStart()) + missing.slice(method.end);
  const diagnostics = reportDiagnostics(missing);
  assert.equal(diagnostics.length, 2);
  assert(diagnostics.every((diagnostic) => diagnostic.code === 2339), JSON.stringify(diagnostics));
  assert(diagnostics.some((diagnostic) => diagnostic.message.includes("getSavedSnapshotSummary")));
  assert(diagnostics.some((diagnostic) => diagnostic.message.includes("getIndexDiagnostics")));
});

/** Load actual formatting/sanitizing owners with only the native Platform/version boundary stubbed. */
async function reportRuntime(){
  const built=await build({stdin:{resolveDir:root,contents:'export * from "./src/application/IndexingActivity"; export {createSupportReport,createDiagnosticJson} from "./src/application/supportReport"; export {captureIndexDiagnostics,createIndexDiagnosticsReport} from "./src/adapters/obsidian/indexDiagnosticsReport";'},bundle:true,write:false,platform:'node',format:'cjs',plugins:[{name:'native-report-boundary',setup(builder){builder.onResolve({filter:/^obsidian$/},()=>({path:'obsidian',namespace:'native-report'}));builder.onLoad({filter:/.*/,namespace:'native-report'},()=>({contents:'export const apiVersion="1.14.4"; export const Platform={isWin:true};',loader:'js'}));}}]});
  const module={exports:{}};new Function('module','exports',built.outputFiles[0].text)(module,module.exports);return module.exports;
}
/** Native report ports expose retained scalar facts only and fail if formatting requests acquisition. */
function indexFacts(){return{size:7,getSavedSnapshotSummary:()=>({storage:'available',invalidActive:false,active:null,checkpoint:null}),indexedMarkdownFileCount:()=>3,isFullSnapshotHydrated:()=>false,
  getSnapshotHydrationDiagnostics:()=>({phase:'metadata',outcome:'running'}),getSourceRepositoryDiagnostics:()=>({}),getIndexDiagnostics:()=>[]};}

test('both actual exports preserve one identical branded activity object as compact ASCII',async()=>{
  const api=await reportRuntime(),d=new api.IndexingActivity(()=>0);d.cause('unscoped-resolved');const token=d.begin('host-inventory','global','unscoped-resolved');d.end(token,'complete');
  const capture=d.capture('on-demand','background','responsive','1.2.3+abcdef012345'),index=indexFacts(),status=()=>({upToDate:false,phase:'indexing',indexedFiles:3,totalFiles:7});
  const input={capturedAt:'2026-10-17T00:00:00.000Z',indexReport:api.captureIndexDiagnostics(index,status,'1.2.3'),environment:{},indexingPreferences:{},startup:{},session:{}};
  const native=api.createDiagnosticJson(input,capture),parsed=JSON.parse(native);
  const support=api.createSupportReport(input,capture);
  const report=JSON.parse(support.slice(support.indexOf('```json\n')+8,-5));
  const {build,...settings}=capture.settings;
  assert.deepEqual(parsed.indexingActivity,{...capture,settings});assert.deepEqual(report,parsed);assert.equal(report.index.indexingActivity,undefined);
  assert.equal(support.slice(support.indexOf('```json\n')+8,-5),native);assert(native.includes('  "indexingActivity": '+JSON.stringify({...capture,settings})+',\n'));
  assert.equal(Buffer.byteLength(native),native.length);assert(Buffer.byteLength(native)<=49152);assert(Buffer.byteLength(support)<=49152);
});

test('native report rejects new-summary proxies without traps and ignores oversized unsupported raw fields',async()=>{
  const api=await reportRuntime(),d=new api.IndexingActivity(()=>0),capture=d.capture(),index=indexFacts(),status=()=>({upToDate:false,phase:'indexing',indexedFiles:0,totalFiles:7});
  let traps=0;const hostile=new Proxy({},{get(){traps++;throw Error('secret')},getOwnPropertyDescriptor(){traps++;throw Error('secret')},ownKeys(){traps++;throw Error('secret')}}),revoked=Proxy.revocable({},{});revoked.revoke();
  const serializer={toJSON(){traps++;throw Error('secret')}};
  for(const value of [hostile,revoked.proxy,serializer,JSON.parse(JSON.stringify(capture))])assert.equal(JSON.parse(api.createIndexDiagnosticsReport(index,status,'1.2.3',value)).indexingActivity,null);
  assert.equal(traps,0);
  index.getSnapshotHydrationDiagnostics=()=>({phase:'metadata',futureUnsupportedField:'x'.repeat(40000)});
  const text=api.createIndexDiagnosticsReport(index,status,'1.2.3',capture),report=JSON.parse(text);
  const {build,...settings}=capture.settings;
  assert.equal(report.reportStatus,undefined);assert.equal(report.index.hydration.phase,'metadata');assert.deepEqual(report.indexingActivity,{...capture,settings});assert(Buffer.byteLength(text)<=49152);
});

test('both diagnostic exports limit navigation timings to known stages and safe numbers', /** Supply private fields and malformed waits at each projection boundary. */ async()=>{
  const api=await reportRuntime(),index=indexFacts();let reads=0;
  const status=/** Copy only existing passive startup status. */ ()=>({upToDate:false,phase:'loading-cache',indexedFiles:0,totalFiles:3});
  const pages={elapsedMs:101.75,priorityMs:53.4,pacingMs:21.3,readMs:12.3,yieldMs:4,reads:7,firstReadAfterMs:55.5,file:'PRIVATE'};
  const navigation={pages,relations:{...pages,readMs:NaN,priorityMs:-4,pacingLateMs:-5,get readCreditMs(){reads++;throw Error("PRIVATE");}},
    facets:{...pages,bodyHotHits:1,bodyQueuedHits:2,bodyTransactions:3,bodyRequests:10,bodyStoreHits:8,bodySkipped:9,
      get reads(){reads++;throw Error('PRIVATE');}},search:{...pages,mutationMs:1,currentNodeMs:30.2,
      visibleNeighborhoodMs:19,urlInventoryMs:3,pacingLateMs:2.9,readCreditMs:10,restCreditMs:6},
    physicalChecks:2,physicalCheckMs:2.4,publishMs:1.75,owner:'PRIVATE',custom:pages};
  const evidenceTiming={...pages,visibleBaselineMs:12.9,visiblePatchMs:9,visibleHostMs:4,visibleGateMs:0,sharedChecks:15,
    decodeMs:2.9,get visibleOtherMs(){reads++;throw Error('PRIVATE');}};
  index.getSnapshotHydrationDiagnostics=/** Capture a passive sample without invoking its getters. */ ()=>({navigation,evidenceTiming,
    topologyRechecks:1,topologyRetries:0,topologyWaitMs:23.1,topologyRecovery:'unsettled',topologyBlock:'publication-gap',topologyBaselines:2,
    topologyAdmission:'membership',topologyPublications:6,topologyFilePatches:4,topologyInitialBaselines:2,topologyRenames:0,
    topologyJournal:4949,topologyResolverCandidates:4942,topologyResolverMatches:0,privateResolvers:['PRIVATE']});
  const native=api.createIndexDiagnosticsReport(index,status,'1.2.3');
  const support=api.createSupportReport({capturedAt:'2026-12-22T14:11:32.000Z',indexReport:api.captureIndexDiagnostics(index,status,'1.2.3')});
  const raw=JSON.parse(native).index.hydration.navigation,wrapped=JSON.parse(support.slice(support.indexOf('```json\n')+8,-5));
  assert.deepEqual(raw,wrapped.index.hydration.navigation);
  assert.deepEqual(raw.pages,{elapsedMs:101,priorityMs:53,pacingMs:21,readMs:12,yieldMs:4,reads:7,firstReadAfterMs:55});
  for(const {index:output} of [JSON.parse(native),wrapped])assert.deepEqual(output.hydration.evidenceTiming,
    {...raw.pages,visibleBaselineMs:12,visiblePatchMs:9,visibleHostMs:4,visibleGateMs:0,sharedChecks:15,decodeMs:2});
  assert.equal(raw.relations.readMs,null);assert.equal(raw.relations.priorityMs,null);
  assert.equal(raw.relations.pacingLateMs,null);assert.equal(raw.relations.readCreditMs,undefined);
  assert.deepEqual(raw.search,{...raw.pages,mutationMs:1,currentNodeMs:30,visibleNeighborhoodMs:19,urlInventoryMs:3,pacingLateMs:2,readCreditMs:10,restCreditMs:6});
  assert.equal(raw.facets.reads,null);assert.equal(reads,0);
  assert.deepEqual(raw.facets,{...raw.pages,reads:null,bodyHotHits:1,bodyQueuedHits:2,bodyTransactions:3,
    bodyRequests:10,bodyStoreHits:8,bodySkipped:9});
  for (const {index:{hydration}} of [JSON.parse(native),wrapped]) {
    assert.deepEqual([hydration.topologyRechecks,hydration.topologyRetries,hydration.topologyWaitMs],[1,0,23]);
    assert.deepEqual([hydration.topologyRecovery,hydration.topologyBlock,hydration.topologyBaselines],['unsettled','publication-gap',2]);
    assert.deepEqual([hydration.topologyAdmission,hydration.topologyPublications,hydration.topologyFilePatches,
      hydration.topologyInitialBaselines,hydration.topologyRenames],['membership',6,4,2,0]);
    assert.deepEqual([hydration.topologyJournal,hydration.topologyResolverCandidates,hydration.topologyResolverMatches],[4949,4942,0]);
  }
  assert.equal(raw.physicalChecks,2);assert.equal(raw.physicalCheckMs,2);assert.equal(raw.publishMs,1);
  assert.equal(raw.custom,undefined);
  assert(!native.includes('PRIVATE'));assert(!support.includes('PRIVATE'));
  index.getSnapshotHydrationDiagnostics=()=>({topologyRechecks:1,topologyRecovery:'unsettled',topologyBlock:'PRIVATE',
    topologyAdmission:'PRIVATE',get topologyPublications(){reads++;throw Error('PRIVATE');},
    get topologyBaselines(){reads++;throw Error('PRIVATE');},get topologyJournal(){reads++;throw Error('PRIVATE');}});
  const rejected=JSON.parse(api.createIndexDiagnosticsReport(index,status,'1.2.3')).index.hydration;
  assert.equal(rejected.topologyBlock,'unavailable');
  assert.equal(rejected.topologyAdmission,'unavailable');
  assert.equal(rejected.topologyPublications,null);
  assert.equal(rejected.topologyBaselines,undefined);
  assert.equal(rejected.topologyJournal,undefined);
  assert.equal(reads,0);
});

test('center recovery aggregates survive both diagnostic exports without private payloads',async()=>{
  const api=await reportRuntime(),index=indexFacts();
  const centerCheck={trigger:'initial',outcome:'repaired',sourceReadyBefore:false,sourceReadyAfter:false,activeBefore:true,coverageBefore:'preview',coverageAfter:'local',presented:[0,2,0,0,0],before:[0,2,0,0,0],after:[0,7,0,0,0],path:'PRIVATE-NOTE',content:'PRIVATE-CONTENT'};
  index.getIndexDiagnostics=()=>[{at:123,stage:'reconcile',reason:'center-watchdog:repaired',durationMs:12,centerCheck}];
  const native=api.createIndexDiagnosticsReport(index,()=>({upToDate:false,phase:'indexing',indexedFiles:3,totalFiles:7}),'1.2.3');
  const parsed=JSON.parse(native),support=api.createSupportReport({capturedAt:'2026-10-18T00:00:00.000Z',indexReport:api.captureIndexDiagnostics(index,()=>({upToDate:false,phase:'indexing',indexedFiles:3,totalFiles:7}),'1.2.3'),environment:{},indexingPreferences:{},startup:{},session:{}});
  const report=JSON.parse(support.slice(support.indexOf('```json\n')+8,-5));
  assert.deepEqual(parsed.index.decisions[0].centerCheck,report.index.decisions[0].centerCheck);assert.equal(report.index.decisions[0].reason,'center-watchdog:repaired');
  assert.deepEqual(report.index.decisions[0].centerCheck.after,[0,7,0,0,0]);assert(!native.includes('PRIVATE'));assert(!support.includes('PRIVATE'));
});

test('diagnostic exports distinguish added folders from file counts and reject partial folder evidence', /** Keep explicit zeros, disallow native values. */ async()=>{
  const api=await reportRuntime(),index=indexFacts();let reads=0;
  const status=/** Supply an already captured index state. */ ()=>({upToDate:true,phase:'ready',indexedFiles:12,totalFiles:12});
  /** Read the exact copies users receive. Folder names and caller methods must never cross the boundary. */
  function copies(delta){
    index.getSnapshotPersistenceDiagnostics=/** Expose a passive fixture only. */ ()=>({restoreDelta:delta});
    const native=api.createIndexDiagnosticsReport(index,status,'1.2.3');
    const support=api.createSupportReport({capturedAt:'2026-11-04T14:11:32.000Z',indexReport:api.captureIndexDiagnostics(index,status,'1.2.3')});
    assert(!native.includes('PRIVATE'));assert(!support.includes('PRIVATE'));
    const raw=JSON.parse(native),wrapped=JSON.parse(support.slice(support.indexOf('```json\n')+8,-5));
    assert.deepEqual(raw.index.cache.persistence.restoreDelta,wrapped.index.cache.persistence.restoreDelta);
    return raw.index.cache.persistence.restoreDelta;
  }
  const files={classification:'folders',added:9,removed:0,markdownAdded:9,markdownRemoved:0};
  for(const [foldersAdded,foldersRemoved] of [[2,0],[0,2],[1,1],[0,0]]){
    const expected={...files,foldersAdded,foldersRemoved};
    assert.deepEqual(copies({...expected,folderNames:['PRIVATE-FOLDER']}),expected);
  }
  const only={...files,added:0,markdownAdded:0,foldersAdded:1,foldersRemoved:0};
  assert.deepEqual(copies(only),only);
  for(const invalid of [{},{foldersAdded:1},{foldersRemoved:1},{foldersAdded:'PRIVATE-FOLDER',foldersRemoved:0},
    {foldersAdded:-1,foldersRemoved:1},{foldersAdded:1,foldersRemoved:1.5},{foldersAdded:Infinity,foldersRemoved:0},
    {foldersAdded:0,foldersRemoved:Number.MAX_SAFE_INTEGER+1}])assert.deepEqual(copies({...files,...invalid}),files);
  assert.deepEqual(copies({...files,foldersAdded:1,/** Fail if the projection tries to inspect a native getter. */ get foldersRemoved(){reads++;throw Error('PRIVATE-ERROR');}}),files);
  assert.equal(reads,0);
});

test('recovery blockers and writer error classes survive both exports without private values',async()=>{
 const api=await reportRuntime(),index=indexFacts();let getters=0;
 const source={dependenciesReady:false,localAuthorityReady:false,pendingKnown:2152,inventoryActive:true,
  restartRootUnavailable:1,restartRootSequenceChanges:2,restartRootProjectionChanges:5,restartRootProjectionReuses:4,
  restartRootSequenceReuses:13,restartRootSequenceRechecks:1,restartRootSequenceUnproven:1,
  restartFirstSequenceBlock:'point-mismatch',folderProofFailure:'membership',folderRechecks:3,folderRecheckSuccesses:2,
  waitingForMetadata:true,staleOwnersRetired:2,metadataWaits:1,inventoryRetriesDeferred:12,sameRevisionRetries:3,
  pass:{phase:'sources',outcome:'cancelled',elapsedMs:1000,visited:42,total:11988,scopeChanges:1,path:'PRIVATE-PATH'},
  inventories:{recent:[{startMs:4,elapsedMs:1000,trigger:'uncovered-non-file',resolverCause:'incomplete-folder-proof',phase:'sources',
   folderProofFailure:'startup-membership',
   metadataRetained:34,metadataOverBudget:21,metadataOversize:5,metadataInvalidated:8,deferredCoordinates:76,retryQuietMs:2000.4,
   firstProofMiss:'storage-unavailable',storageUnavailable:3,unsavedRepairs:2,storageWaits:1,storageRecoveries:1,resolverReuses:412,
   outcome:'cancelled',endCause:'build-paused',visited:42,total:11988,path:'PRIVATE-PATH'}]}};
 Object.defineProperty(source,'warmAuthority',{get(){getters++;throw Error('PRIVATE-ERROR')}});
 index.getSnapshotPersistenceDiagnostics=()=>({waitingForFocus:false,focusWaitMs:3456.7,focusWaits:2,focusSupersessions:1,
  scheduledReason:'PRIVATE-PATH',writerReason:'restore-repair',
  admittedCancellations:8,deferredRetries:7,lastCancellationPhase:'evidence',lastCancellationKind:'physical',pageRefreshes:2,
  restoreRejection:'folder-structure-changed',buildTrigger:'startup:source-adoption',foldedSaves:3,
  cancellationsByPhase:{pages:5,evidence:3,open:0,'PRIVATE-PATH':2},cancellationsByKind:{physical:6,semantic:2,other:-1,'PRIVATE-PATH':4},
  restoreDelta:{classification:'attachments',added:2,removed:1,markdownAdded:0,markdownRemoved:0,path:'PRIVATE-PATH'},
  writerPatch:{targets:1,changed:1,unchanged:0,semantic:1,discovery:0,physicalOnly:0,resolution:1,path:'PRIVATE-PATH'},
  lastRepair:{journal:3,extraReferrers:4,targets:7,changed:5,unchanged:2,semantic:3,discovery:1,physicalOnly:1,resolution:2,
    semanticReferrers:1,forced:2,missingSignature:0,signatureChanges:1,provenanceOnly:0,path:'PRIVATE-PATH'}});
 index.getSourceRepositoryDiagnostics=()=>({readFailures:11,readCancellations:7,readSupersessions:3});
 index.getSnapshotHydrationDiagnostics=()=>({phase:'complete',outcome:'complete',repairSourceWaitMs:23,repairLookupMs:5,repairPatchMs:7});
 index.getIndexRecoveryDiagnostics=()=>({demandedCenters:1,incompleteCenters:1,activeCenterTasks:0,dependencyPendingCenters:1,foregroundLeases:0,
  waitingForSources:true,source,snapshot:{phase:'pages',outcome:'failed',errorName:'DataCloneError',elapsedMs:20,pageChunks:2,evidenceChunks:0,message:'PRIVATE-ERROR',
   storageWaitMs:9,storageCreditMs:5,checkpointMs:6,pagesMs:0,evidenceMs:0}});
 index.getGraphBuildDiagnostics=()=>({active:{mode:'atomic',startMs:999,elapsedMs:500,trigger:'vault:delete',pendingMarkdown:2,
  phase:'presentation',phaseMs:{notes:100,presentation:390,'PRIVATE-PHASE':10},outcome:'running',processedNotes:11988,totalNotes:11988},recent:[]});
 const native=api.createIndexDiagnosticsReport(index,()=>({upToDate:false,phase:'updating',indexedFiles:3,totalFiles:3}),'1.2.3'),parsed=JSON.parse(native);
 const support=api.createSupportReport({capturedAt:'2026-11-04T14:11:32.000Z',indexReport:api.captureIndexDiagnostics(index,()=>({upToDate:false,phase:'updating',indexedFiles:3,totalFiles:3}),'1.2.3'),environment:{},indexingPreferences:{},startup:{},session:{}});
 const report=JSON.parse(support.slice(support.indexOf('```json\n')+8,-5));
 assert.deepEqual(parsed.index.recovery,report.index.recovery);assert.equal(parsed.index.recovery.source.pass.scopeChanges,1);
 assert.deepEqual(parsed.index.cache.persistence,report.index.cache.persistence);
 for(const out of [parsed.index,report.index]){
  const s=out.recovery.source,p=out.cache.persistence;
  assert.deepEqual([s.restartRootUnavailable,s.restartRootSequenceChanges,s.restartRootProjectionChanges,s.restartRootProjectionReuses],[1,2,5,4]);
  assert.deepEqual([s.restartRootSequenceReuses,s.restartRootSequenceRechecks,s.restartRootSequenceUnproven],[13,1,1]);
  assert.deepEqual([s.restartFirstSequenceBlock,s.folderProofFailure],['point-mismatch','membership']);
  assert.deepEqual([s.folderRechecks,s.folderRecheckSuccesses],[3,2]);
  const pass=out.work.sourceInventories.recent[0];
  assert.equal(pass.folderProofFailure,'startup-membership');
  assert.deepEqual([pass.deferredCoordinates,pass.retryQuietMs],[76,2000]);
  assert.deepEqual([pass.metadataRetained,pass.metadataOverBudget,pass.metadataOversize,pass.metadataInvalidated],[34,21,5,8]);
  assert.deepEqual([out.hydration.repairSourceWaitMs,out.hydration.repairLookupMs,out.hydration.repairPatchMs],[23,5,7]);
  assert.deepEqual([out.cache.writer.storageWaitMs,out.cache.writer.storageCreditMs,out.cache.writer.checkpointMs],[9,5,6]);
  assert.deepEqual([s.waitingForMetadata,s.staleOwnersRetired,s.metadataWaits,s.inventoryRetriesDeferred,s.sameRevisionRetries,pass.resolverReuses],
   [true,2,1,12,3,412]);
  assert.deepEqual([pass.firstProofMiss,pass.storageUnavailable,pass.unsavedRepairs,pass.storageWaits,pass.storageRecoveries],
   ['storage-unavailable',3,2,1,1]);
  assert.deepEqual([p.admittedCancellations,p.deferredRetries,p.lastCancellationPhase,p.lastCancellationKind,p.pageRefreshes],[8,7,'evidence','physical',2]);
  assert.deepEqual([p.restoreRejection,p.buildTrigger,p.foldedSaves],['folder-structure-changed','startup:source-adoption',3]);
  assert.deepEqual(p.cancellationsByPhase,{pages:5,evidence:3});assert.deepEqual(p.cancellationsByKind,{physical:6,semantic:2});
  assert.deepEqual([p.focusWaitMs,p.focusWaits,p.focusSupersessions],[3456,2,1]);
  assert.equal(p.writerReason,'restore-repair');
  assert.deepEqual(p.restoreDelta,{classification:'attachments',added:2,removed:1,markdownAdded:0,markdownRemoved:0});
  assert.deepEqual(p.lastRepair,{journal:3,extraReferrers:4,targets:7,changed:5,unchanged:2,semantic:3,discovery:1,physicalOnly:1,resolution:2,
    semanticReferrers:1,forced:2,missingSignature:0,signatureChanges:1,provenanceOnly:0});
  assert.deepEqual(p.writerPatch,{targets:1,changed:1,unchanged:0,semantic:1,discovery:0,physicalOnly:0,resolution:1});
  assert.deepEqual([out.sources.readFailures,out.sources.readCancellations,out.sources.readSupersessions],[11,7,3]);
 }
 assert.deepEqual(parsed.index.work,report.index.work);assert.equal(parsed.index.work.graphBuilds.active.phaseMs.presentation,390);
 assert.equal(parsed.index.work.sourceInventories.recent[0].endCause,'build-paused');
 assert.equal(parsed.index.cache.writer.errorName,'DataCloneError');assert.equal(parsed.index.recovery.waitingForSources,true);
 assert.equal(getters,0);assert(!native.includes('PRIVATE'));assert(!support.includes('PRIVATE'));
 assert(Buffer.byteLength(native)<=49152&&Buffer.byteLength(support)<=49152);
 index.getSnapshotPersistenceDiagnostics=()=>({lastCancellationKind:'PRIVATE-NOTE',lastCancellationPhase:'PRIVATE-PATH',restoreRejection:'active-pages-PRIVATE',
  buildTrigger:'startup:PRIVATE-NOTE',foldedSaves:-1,cancellationsByKind:{get physical(){getters++;throw Error('PRIVATE-ERROR');}}});
 const sanitized=api.createIndexDiagnosticsReport(index,()=>({upToDate:true,phase:'ready',indexedFiles:3,totalFiles:3}),'1.2.3');
 assert(!sanitized.includes('PRIVATE'));assert.equal(getters,0);
});

test('fixed source failure and folder revalidation reasons survive the canonical projection',async()=>{
 const api=await reportRuntime(),index=indexFacts();
 index.getSourceRepositoryDiagnostics=()=>({lastReason:'activated',lastReadFailure:'superseded'});
 index.getIndexDiagnostics=()=>[{at:123,stage:'reconcile',reason:'physical-folder-inventory-revalidated',modified:2827}];
 const report=JSON.parse(api.createIndexDiagnosticsReport(index,()=>({upToDate:false,phase:'updating',indexedFiles:3,totalFiles:3}),'1.2.3'));
 assert.equal(report.index.sources.lastReadFailure,'superseded');assert.equal(report.index.sources.lastReason,'activated');
 assert.equal(report.index.decisions[0].reason,'physical-folder-inventory-revalidated');
 index.getSourceRepositoryDiagnostics=()=>({lastReadFailure:'Private failure string'});
 assert.equal(JSON.parse(api.createIndexDiagnosticsReport(index,()=>({upToDate:false,phase:'updating',indexedFiles:3,totalFiles:3}),'1.2.3')).index.sources.lastReadFailure,'unavailable');
});
