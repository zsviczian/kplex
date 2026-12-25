# K-Plex indexing architecture

K-Plex deliberately separates **what the vault says** from **how K-Plex resolves that evidence into a visible graph**.

## SI3 persistence checkpoint — Accepted

SI3 adds the [version-5 neutral source repository](SOURCE_REPOSITORY.md): immutable per-source families, atomic head activation, independent lexical/host-resolution validity and source inventory. Per-file patches acquire before semantic no-op suppression; complete semantic rebuilds use batched body-v2 first and leave neutral persistence to inventory after publication. It preserves body-v2, graph schemas 1–3 and synchronous graph publication. Complete source heads, not graph snapshots, are the new source-progress boundary; graph snapshots remain the current semantic acceleration. SI3 is **Accepted** with the memory/cleanup limits and [validation evidence](validation/settings-independent-indexing-si3-2026-09-29.md) recorded separately. SI4 builds on that foundation as described below; SI3 alone did not establish settings independence.

## SI5 source-backed startup — accepted

Source adoption starts from bounded durable-head discovery before optional graph hydration. An active graph with a recognized older semantic policy can supply physical/search acceleration, while current requested views compile neutral facts. It is never promoted to the new policy or persisted as a mixed complete graph. Changed-policy partial checkpoints are not resumed by skipping their old semantic results.

When graph metadata/chunks are missing or corrupt but neutral progress exists, the existing structural/host-link collector builds a physical baseline. `hasPhysicalBaseline()` permits local file/folder maintenance; `isFullSnapshotHydrated()` stays false. Startup source reconciliation resumes missing/dirty owners, then requested scope preparation determines readiness. Unavailable storage remains explicit. The canonical compiler's explicit node projection now reconstructs the complete body-only global search/suggestion catalog without retaining relationship evidence. Complete search vocabulary and requested semantic readiness are distinct; neither the physical preview nor empty node-projection neighbours establishes relationship coverage. Changed-owner synthetic incidence is bounded and acknowledged with publication; the existing tombstone writer privately captures retired candidates while immediately masking live readers. The bounded warm investigation and desktop regressions are recorded in the [closeout audit](validation/settings-independent-indexing-si5-closeout-audit-2026-10-04.md); the maintainer reports physical iPad and Android passes, closing SI5. The [final acceptance report](validation/settings-independent-indexing-si5-acceptance-2026-10-04.md) distinguishes these qualitative results from independently measured desktop evidence.

A requested family failure identifies its owner and queues one local repair through the existing source scheduler. Valid unrelated heads stay unchanged; source readiness closes until a validated replacement completes. An independent later corruption of the same physical revision may repair again. Immutable neutral bodies and compatible body-v2 entries are preferred before a genuine Vault read/parse miss.

Production no longer writes full-graph progress checkpoints or pauses ingestion to serialize them. Neutral source heads own durable progress. The legacy checkpoint reader and complete acceleration writer remain compatible with existing data. Historical timer/backoff characterization lives in `tests/support/legacyGraphCheckpointWriter.mjs`; the writer and its post-commit pause hook are absent from production. No database schema/store or user data is deleted by this retirement.

Index unload releases graph/search/body/visual/relation-cache ownership even if a retiring view or continuation still references the old index. It does not mutate independently held published pages. The [candidate validation report](validation/settings-independent-indexing-si5-progress-2026-10-03.md) retains small-vault faults, large functional convergence, exact foreground warm measurements and excluded stress outcomes. Extreme synthetic cold behavior is accepted by the maintainer. Neither ownership cleanup nor zero Markdown reads establishes paint latency or a memory root cause.

## SI4 settings-independent requested publication

`main.ts:saveSettings()` classifies immutable settings projections. Semantic changes invalidate a policy revision and prepare current demands from neutral facts; visibility changes refresh scope coverage while retaining the semantic revision. Presentation uses SI1's provider. Valid source heads and source completion are independent of all K-Plex settings.

`ObsidianSourceAcquisition` owns source activation and local host maintenance. Its settings-neutral durable dependency index locates complete requested owner coverage. Production requests use `prepareRequestedNeighborhood` and supplemental `prepareRequestedCandidateDegrees`; GraphIndex publishes their canonical compiler output synchronously under policy, source, host, maintenance and demand fences. Gates, siblings, labels/search, explanations and edit readiness consume one coherent publication. A local graph/presentation commit that supersedes in-flight preparation triggers one retry for remaining live demand. An unchanged pending/missing input does not self-schedule. A hidden semantic parent is still part of the private proof, but its unrelated incidence is not expanded into a normal visible Plex. Visibility changes can request that incidence later.

Warm source adoption retains the observation coordinates of the accepted durable head. Reusing unchanged facts in a new session never fabricates a new epoch/revision or rewrites a head just to restamp it. Physical identity, dirty metadata, environment and generation checks still reject stale facts.

Clean warm dependency verification selects dependency state, owner, repair journal and a fresh complete head in one readonly transaction. After the await, cancellation/unload, memory/unsaved/deletion overlays and an intervening same-repository source activation still reject reuse or force ordinary inspection. Owner revision/sequence/version/order checks remain; repair/legacy upgrade and writes retain their rereads. This avoids an extra head-inspection transaction per clean owner without caching heads or deleting the later freshness reconciliation. The [exact correction report](validation/settings-independent-indexing-si5-merged-selection-2026-10-04.md) separates request counts from transaction latency and preserves the four whole-owner passes. Existing time slices, leases, digest validation and watchdogs are unchanged.

Known Markdown edits update the changed source and proven referrers. A late unsaved acquisition retains its source-local retry owner even if an earlier inventory already consumed the host event; it cannot silently strand readiness with no dirty file. Physical creation always materializes the canonical patch baseline, including when a prepared scope already contains the file. Known folder moves/deletions walk only the affected existing file tree in cooperative slices; patches wait for that maintenance, navigation/pins remap, and parent/child deletion counts are deduplicated by physical identity. Rename body reuse settles a queued retained tombstone before reading its immutable families without unmasking the retired semantic binding. That wait is an explicit rename-only opt-in; ordinary masked retained-body readers remain nonblocking. Attachments are materialized/dematerialized using the existing file/ghost boundary without queuing a full graph build. Genuine uncertain resolver/configuration changes coalesce into cached-fact reconciliation. The no-change idle poll only checks observations.

The superseded `prepareCachedSemantics` and global `contributorDiscovery` acquisition methods have no application callers and are removed from the runtime. Historical characterization fixtures install their intact implementations from `tests/support/retiredSourcePrototypes.mjs`. Pair/direct-order algorithms and old contributor repository APIs remain only for characterization, type/shared helpers and stored-data compatibility; they are absent from the shipped settings path. No source/body records or legacy stores are deleted by this consolidation. Production graph-progress persistence is retired as described above; bounded SI5 feature acceptance is complete; merge and release remain separate actions.

The [independence design](INDEX_SETTINGS_INDEPENDENCE_DESIGN.md) tracks acceptance. Earlier SI4a/private proofs remain historical evidence, not separate live runtime routes.

## Startup admission

Initial preparation, including complete saved-cache hydration and its source/repair closure, keeps
the existing Responsive/Balanced/Faster pacing regardless of tab focus. Slowing that finite startup
owner widens the window for native file changes to exhaust its guarded hydration retry. The
initial-index completion flag changes pacing only; no source/cache guard or retry limit is relaxed.
After initial readiness, automatic P1/P2 view preparation and P3/P4 work read one live native focus
hint. A K-Plex tab or sidepanel in
its focused owning document uses the selected Responsive/Balanced/Faster pacing; another active
view or an unfocused/hidden document uses the live `backgroundIndexingEffort` preference. The
0–100 slider defaults to 10: zero holds automatic work at admission and safe checkpoints without timers,
1 gives a 2,000 ms rest after 6 ms work, and 100 uses the selected foreground pacing exactly.
Intermediate rests interpolate logarithmically (10 gives 1,338 ms in Responsive). Native selection,
owning-window focus/visibility and live preference events wake retained continuations. No focus
event changes demand, invalidates a cache or restarts a source/graph owner. P0 mutations retain
their immediate priority; foreground P1/P2 keep their existing unpaced behavior. Paused edits retain
one dirty backlog until focus or a live effort change resumes it, without periodic catch-up retries.
This is a cooperative allowance, not a hard task-duration or CPU cap.
Parser workers, indivisible publication and source-repository-only yields retain their existing bounds.

Complete snapshot saves wait for actual K-Plex focus before serialization or writer admission,
including when initial preparation was admitted before a view opened. The previous active cache,
save deadline and generation fences remain intact. Once admitted, a save finishes at the selected
normal pace after switching tabs, even when optional background effort is zero. Real edits still
supersede obsolete writers; focus changes never do. The wait owns no IDB transaction or polling
timer and is released on focus, supersession or unload. Small source/URL repository writes retain
their existing correctness lifetimes. Status distinguishes waiting-for-focus from saving. Each
inactive native Plex surface dims its brand mark to 0.5, including external-app focus and popouts.
At zero effort, paused P1/P2/P3 owners cannot hold an admitted save behind retained leases;
P0 mutations still preempt that save. Normal priorities resume when the host regains focus.

The restart-required per-device policy is captured once from the main host's existing presentation
environment. Desktop defaults on, tablet and phone off; phone maps to the persisted `mobile` key.
Missing/malformed booleans use those defaults and explicit false survives migration. The six flat
settings are workflow preferences, excluded from appearance/import inventories and graph signatures.
See [startup controls](STARTUP_INDEXING.md) for user-facing behavior.

`main.ts` owns one session admission task, with the existing restore/initial/rebuild tasks retaining
their completion and retry ownership. Lightweight native setup, saved navigation and Sidecar restore
remain independent. Layout readiness plus an enabled policy, an actual opening, or explicit rebuild
admits the existing catalog/cache/source/URL pipeline. An early opening is remembered; inactive live
views count. Native mounting never awaits the task. Reopening retains successful phases; initial
cancellation and storage retry stay with their existing owners. The former large-cold-iOS pre-open
veto is replaced by the device policy; platform memory budgets and post-open cancellation remain.

Before admission, GraphIndex retains demand without starting it. The pre-restore fence records native
changes in existing coalesced owner/path records; deleted identities are discarded, not journaled.
Source acquisition keeps dirty body/metadata observations without starting its subscriptions or
repository work. Admission validates current policy/inventory normally, including equal-stat edits.
URL replay/discovery respects those edit fences instead of treating stat-matching cached input as
current. Unchanged warm caches remain reusable. Hydration/source watchdogs begin with admitted work.

Obsidian emits `Vault.create` for existing files during pre-layout vault discovery. The temporary
fence retains native physical inventory observations, but does not classify that enumeration as a
body edit or retire independent URL cache owners. Normal restart source/metadata/resolution and
Date-environment validation still runs; modifies/deletes/renames and post-layout creates retain
ordinary invalidation, including same-stat edits before admission.

An incomplete source-backed initial adoption remains owned by the initial-index coordinator.
Settled source inventory, requested semantic completion and coherent settings publications can
notify one coalesced continuation. It joins original preparation/adoption, rechecks lifetime,
policy/demand/source/publication fences and lets actual adoption establish completion. Unchanged
failed input does not create a retry loop. While that owner is incomplete, an automatic dirty-index
flush cannot replace startup-only, zero-edited-path backlog with a competing full builder. Genuine
edits, structural changes, cold/on-demand work and explicit rebuilding retain their existing owners.

The legacy `urlIndexingMode` setting already migrates to `background`; this feature does not restore
the retired URL-mode UI or make graph/cache admission depend on that compatibility field.

Device strategy is captured alongside startup admission: `indexingModeDesktop`,
`indexingModeTablet`, and `indexingModeMobile` default to Eager/On demand/On demand. These six
flat workflow preferences merge independently across devices and stay outside semantic signatures,
appearance themes and foreign imports. The global `indexingMode` remains compatibility data;
production passes the captured strategy explicitly into GraphIndex. Runtime diagnostics report
that captured strategy rather than a later settings edit. Missing device fields adopt the stated
defaults independently, including upgrades from the former global strategy.

## Pipeline

```text
Vault tree / tag tree / Obsidian links / frontmatter / body fields / Date properties / URLs
                                  │
                                  ▼
                          RelationEvidence[]
                     (with source provenance)
                                  │
                                  ▼
                         RelationResolver
                 precedence + relationship truth table
                                  │
                                  ▼
                        resolved GraphState
                                  │
              atomic full swap / atomic source commits
                                  │
                                  ▼
                         GraphIndex queries
                   neighbourhood / search / explain
```

The main boundaries are:

- `src/core/parser/metadata.ts` — host-free canonical grammar for legacy Dataview-style body fields, body URLs and property-value references, with explicit cooperative runtime capabilities.
- `src/index/fieldParser.ts` — narrow Obsidian compatibility facade for metadata merge/linkpath resolution and the historical cooperative signature; it contains no duplicate grammar.
- `MetadataParser.ts` — production worker/fallback boundary using the portable owner; the legacy `MetadataParseWorker` class delegates here and contains no parser copy.
- `src/core/graph/evidence.ts` — host-free immutable relationship evidence, compact copy-on-write store, provenance and precedence; `src/index/RelationEvidence.ts` is the legacy re-export facade.
- `src/core/graph/resolver.ts` — host-free ExcaliBrain-compatible classification/resolution/explanation owner with injected cooperative clock/yield/lifetime; `src/index/RelationResolver.ts` supplies the renderer runtime for the historical signature.
- `GraphState.ts` — the published graph repository state; full replacements are private-first, while per-source commits are atomic.
- `GraphBuilder.ts` — collects all vault evidence for complete private builds and can also create the low-cost structural/link baseline used by cold progressive startup.
- `GraphIndex.ts` — owns full-snapshot publication, progressive cold-start publication, snapshot persistence, and neighbourhood/search/explanation queries.

C13b keeps explicit semantic paths as the compatibility key for evidence declarations and neighbour maps. These paths are not opaque IDs and core does not infer file/kind/basename semantics from them. Original declarations remain stored once; reverse/inverse perspectives are generated on read, hidden evidence remains directional, and declaration IDs/multiplicity survive forks, rename and compaction. C13c now compiles full semantics into portable nodes over normalized facts; its host adapter cooperatively binds legacy `GraphPage`/file targets. Publication remains outside the resolver and incremental preparation/publication remains C14a/C14b.

## Frontmatter precedence

K-Plex intentionally differs from classic ExcaliBrain here.

If the **same declaring note** has a frontmatter ontology relationship and a conflicting body ontology relationship to the **same target**, frontmatter wins.

Example:

```yaml
---
Parent: "[[B]]"
---
```

```md
Child:: [[B]]
```

The visible result is `B = Parent — DEFINED`.

The important architectural rule is that the body `Child` evidence is **not deleted during collection**. Both declarations enter `RelationEvidenceStore`. `RelationResolver.applyOntologyPrecedence()` marks the body declaration overridden when resolving the pair. Explainability can therefore show:

```text
USED        Frontmatter ontology · Parent — Defined
OVERRIDDEN  Body ontology · Child — Defined
```

If frontmatter and body declare the **same** role, both may remain active because there is no conflict. Conflicts wholly within one source tier continue through the normal ExcaliBrain-compatible classifier.

## Evidence provenance

Evidence records retain enough context to answer “why is this relationship here?” and to support future source-aware editing:

- source and target paths;
- semantic role;
- defined/inferred type;
- link direction;
- source kind (`frontmatter-ontology`, `inline-ontology`, `obsidian-link`, `date-property`, etc.);
- ontology/property field name;
- raw field value where available;
- body line number and source-range offsets where available;
- original declaring note, target and role before the inverse view is generated.

Right-clicking a visible graph connector exposes this information through **Explain relationship**.

## Body fields

The parser supports the legacy Dataview forms exercised by `tests/fixtures/excalibrain-indexing`:

```md
Parent:: [[B]]
(Parent:: [[B]])
[Parent:: [[B]]]
**Parent**:: [[B]]
- Parent:: [[B]]
Text (Friend:: [[B]], [[C]]) and [[D]] remains an ordinary link.
```

Multiple inline fields on one physical line are parsed independently. YAML/frontmatter, fenced code and inline code are excluded from body-field parsing.

## Date properties

Obsidian properties configured as type **Date** are mapped through the enabled Daily Notes configuration using Obsidian's Moment formatter, so customized Daily Notes formats are honored rather than being limited to a small token subset. Existing daily notes resolve to physical Markdown files; missing dates become virtual targets. The Date-property name and raw value remain provenance on the inferred relationship.

This is different from interpreting every ISO-looking string as a date: K-Plex checks the Obsidian property type registry first.

## Settings compatibility and prepared presentation (SI0/SI1)

The accepted SI0/SI1 implementation separates semantic snapshot policy from prepared presentation. `core/graph/settingsPolicy.ts` owns the immutable classifier used by all settings saves and by named legacy/current signature comparison. Hierarchy/inference and image-suppression selectors remain conservative semantic policy. Tag labels, selected type/style fields, label limits and visual dictionaries use `index/GraphPresentation.ts`: current MetadataCache plus valid parsed-body cache only, with explicit pending facets and no Markdown fallback.

Current presentation is prepared before restored pages become visible and is published synchronously with its search/policy caches. Presentation subscribers are separate from semantic/evidence revisions. The finite compiler/page compatibility facade remains a documented integration seam. See [settings ownership, exact signatures and consumer inventories](SETTINGS_PRESENTATION_OWNERSHIP.md) for the retired-exclusion reconciliation decision, historical image-signature limitation, callers and later owners. Exact runtime and native acceptance are recorded in the [SI0/SI1](validation/settings-independent-indexing-si0-si1-2026-09-29.md) and [SI2](validation/settings-independent-indexing-si2-2026-09-29.md) validation reports; current settings independence is covered by the SI4 section above; these historical reports certify only their named slices.

## Neutral property references (SI2 accepted)

`ObsidianReferenceSourceCollector` acquires references from every eligible frontmatter/physical inline value without ontology or image settings. One value header, bounded shared payload chunks and deduplicated target candidates replace configured ontology/presentation source occurrences. Map-only inline observations remain distinct where the accepted image-value map differs from physical ontology occurrences. No arbitrary property database is created; empty property-name discovery stays separate.

The portable `ReferenceSourcePolicyRead` is shared by full compilation and `NormalizedSourcePatchPreparer`. Selection precedes both node materialization and lazy published-entity seeding. Unassigned candidates are retained only in the input stream and cannot create source/target nodes, ghosts, URL/tag ownership, declarations or missing-target rebuild demand. Policy replay can activate parent/friend/challenger assignments, move or deactivate them, and choose image-suppression inputs without reparsing that stream. Existing evidence/resolver precedence and multiplicity remain authoritative; private evidence ordering preserves configured label order.

Reference output is capped at 256 records and additionally flushed by a 256 KiB retained-byte estimate; raw payload chunks are at most 16,384 UTF-16 code units. Oversized indivisible lexical identities travel alone, so this is not an absolute heap/latency bound. Payload serialization/hashing occurs once per original value, with no whole-frontmatter or whole-vault neutral DTO. Details, ownership and acceptance coverage are in [the source contract](NORMALIZED_SOURCE_CONTRACT.md).

SI2 did **not** persist neutral facts across restarts or remove settings-triggered semantic rebuilds. Accepted SI3 adds durable source reuse; historical SI4a proved private cached interpretation. The current SI4 route above integrates demand-driven interpretation. Image/hierarchy changes reinterpret facts under a new policy, and SI1 presentation remains a separate provider.

## Snapshot publication, demand gating, and startup persistence

Explicit authoritative rebuilds and the legacy startup fallback without reusable neutral heads construct a complete graph privately and atomically replace the published state. **That fallback cold build is the deliberate exception to full private construction:** `GraphBuilder` first creates a structure + host-link baseline, then ingests the preferred center note and its bounded child-note neighborhood through the same atomic per-source patch boundary. `GraphIndex` publishes that useful non-authoritative neighborhood immediately, installs a bounded working search index, and progressively commits the remaining Markdown sources with batched UI notifications. Search entries grow with those commits and are rebuilt once at completion so folders, tags, attachments and virtual nodes are all included. The partial graph is never persisted as the authoritative snapshot and `main.ts` does not mark initial indexing complete until `GraphIndex.isFullSnapshotHydrated()` is true. Rebuilds remain generation-scoped and cancellable, so a cancelled partial graph stays usable but is retried instead of being mistaken for complete. `main.ts` tracks a dirty revision and clears the backlog only when a build actually publishes the revision it started from.

During cold Markdown ingestion, an unrelated sync or metadata event no longer invalidates the builder generation. The coordinator retains changed Markdown paths and its dirty revision, then patches those sources after the current pass reaches a complete graph. GraphBuilder still checks the exact file identity/path/mtime/size before each per-file publication, so a file changed during its own read cannot publish stale content. An explicit cancellation or an in-flight source read that becomes stale may still end the pass; the next attempt reuses completed neutral heads/body-cache work and may read a compatible historical checkpoint. Unsupported structural changes remain conservative full-build cases.

Automatic edit indexing is **visibility-demand gated**. An Obsidian K-Plex tab can remain mounted while hidden behind another tab; that does not count as visible demand. Hidden surfaces retain the dirty backlog but do not automatically parse/build, persist a new snapshot, or run the graph React subscription. Revealing a K-Plex surface catches up from the accumulated dirty revision. Explicit commands and the documented once-per-session startup path are separate from this automatic edit policy.

Folder and tag **node visibility is presentation state, not an index mode**. Their structural topology is maintained from Obsidian's in-memory `Vault` tree and `MetadataCache`, without Markdown body reads. `showFolderNodes` and `showTagNodes` must therefore never participate in the semantic-settings signature or schedule a rebuild; hiding them only filters already-materialized nodes, and revealing them reuses the same graph immediately.

The resolved semantic graph is persisted in **IndexedDB as a transactional, generation-scoped chunked snapshot**. The active metadata record is written only after the new page/evidence generation is complete, so interrupted writes cannot make a partial generation authoritative. A vault signature plus semantic-settings signature decides whether the restored snapshot is already fresh. Startup captures the signature, file inventory and folder paths in one Vault tree pass. If no compatible saved generation exists, it skips that pass and starts the normal cold builder.

Before saving a complete generation, the ordinary vault stamp traversal checks each native file and folder against its graph entry. The page writer counts physical rows as it streams them, excluding ghosts, tags, URLs and transient previews. Both checks and the structural revision must agree through activation. A mismatch preserves the previous generation and can request one coordinated recovery for that revision. A one-page prose refresh retains its own guarded marker check.

Obsidian can report only a deleted folder after clearing its child list. In that case the removal path follows the graph's direct file-tree declarations as well as native children. It rechecks occupancy before retiring each endpoint so that a replacement at the same path survives.

A complete generation remains reusable after edits to existing Markdown files and bounded changes in unchanged folders. K-Plex compares saved paths with the captured inventory, restores the graph and patches affected sources and proven dependents. Mixed attachment additions and removals require a complete local dependency lookup and a single publication of the repaired endpoints and their referrers. Uncertain membership, unsupported moves and structural changes outside that proof use ordinary recovery.

An Eager restart can also repair an additive folder tree, including nested and empty branches. The compatible active snapshot must have every old folder and file, with at most 256 added folders, notes and attachments combined. Each attachment must also pass the attachment checks, even when it lives outside the new subtree. A Canvas document, unverified links, ambiguous paths, folder removals or missing ancestry prevent this joint repair. The saved preview remains readable while the source journal closes. A private overlay links folders parent first, binds files, then recompiles the union of affected referrers. Publication rechecks the tree, native identities, file revisions, source closure, structural epoch and policy. Only that publication grants physical folder coverage. An empty folder alone still requires a new durable generation.

After a rejected preview, an unchanged native folder inventory can establish that a newly created folder was absent before the event. K-Plex can check membership and the current native identities at resolver close without treating the preview as a complete graph. A real topology change still invalidates a private build. An uncertain event still requires broad validation.

When a structural rejection or a single live rename interrupts hydration, automatic startup can keep the published preview available while joining an active source comparison. The rename must advance the native structure and graph publication revisions exactly once. Private hydration still fails, and the preview grants no repair authority. A successful comparison lets the coordinator reuse sources in one atomic build. Each completed host comparison or validated source in the same broad sweep renews a 90-second inactivity limit. A different sweep, queued work and status updates cannot renew it. Explicit rebuild, unload, failure or expiry releases the observer. Ordinary cold startup and unresolved native resolution keep the progressive path.

The restart header reader can renew its comparison after local source writes. The repository records only completed transactions with unchanged dependency membership in the reader's bounded, in-memory window. Every increment of both the source sequence and projection revision must be present. The reader rechecks each affected owner's latest durable header, native input, resolver coverage and final closed revision. An unknown writer, gap, changed membership or overflow retires the proof. A successful comparison leaves unpublished graph changes pending.

A second local save can supersede an in-flight lookup of the root or a changed header. A new matching receipt permits another lookup. The reader must still verify the complete interval, including that newer sequence, before accepting it. A stationary lookup failure cannot drive a retry loop.

When that proof falls back to a sweep, an initial per-note resolver event can be satisfied by the same validated observation. This requires a matching owner, revision, saved dependencies and no later work for the file. The graph change journal remains independent. A periodic poll during a sweep cannot queue a second sweep. When a real file lacks metadata, the next poll checks that file directly. Stale references require a verified absence from the native catalog before retirement.

A broad source inventory that loses its open IndexedDB connection can wait once outside transactions through the short reconnect backoffs. It yields to foreground work and checks the interrupted selection again. The original source sequence, dependencies and native inputs must still validate before the inventory can publish. An unavailable cold cache retains the in-memory path. Persistent outages cannot authorize a partial inventory.

The comparison also spans order-coordinate repair. Each wave of up to 16 transactions checks the exact input revision and records only its own successful commits. After an interruption, K-Plex waits for every transaction in the wave to settle, verifies the contiguous committed revisions against the durable root, and reopens the affected headers. An unexplained change still requires a fresh proof. No source owner is acknowledged during that verification.

The first coherent startup save and its first retry stay prompt. Repeated supersessions after writer admission wait for 5, 10 and then 15 seconds of quiet, capped at 30 seconds from the last interrupted attempt. Waiting for focus consumes no retry. A later successful patch can resume the save owed by a partially committed batch.

A coherent Eager writer can include repeated prose saves to one Markdown note while serializing a replacement generation. It keeps the original file stamp and latest verified revision, with no edit log. Another owner or a change to topology, provenance, discovery or resolution retires that writer. If host acknowledgment is still pending after the last batch, the writer can wait up to 30 seconds outside any transaction. Supersession and unload release that wait.

Before activation, one vault traversal checks that substituting the original stamp recovers the admission signature. The writer also checks the live file identity, current source and policy, and the complete semantic fingerprint. One transaction compares the original active root, verifies both staged page copies and updates their timestamps if needed alongside the new pointer and vault signature. An edit after sealing cancels obsolete work through the normal generation guard. A rejected comparison leaves the previous root intact. A subsequent publication can resume the outstanding save.

After startup, repeated physical edits to one Markdown note can share the ordinary edit deadline. The old and current vault signatures are computed in one traversal. A schema 3 Markdown point record can carry its page chunk index. A single transaction verifies the active root, settings, complete source fingerprint including provenance, page facets and relations in both copies. It updates the two modification times and the root's timestamp and vault signature together. The semantic generation and evidence remain unchanged. Missing locators, multiple owners, changed discovery or provenance and outstanding graph changes require the ordinary full writer. A superseded transaction cannot replace a newer root.

Old full-graph `checkpoint` generations remain read-only migration inputs. A compatible checkpoint retains its verified completed-source set and resumes unfinished/changed sources; a completed build writes a new `active` acceleration generation. Current builds persist progress through per-source neutral heads and never reserialize the growing graph at timed intervals. The former saving indicator and timer/backoff algorithm are retained only by historical characterization fixtures.

Warm startup uses that IndexedDB generation progressively too: targeted page/evidence reads publish the remembered/active center plus one relationship hop before full snapshot hydration finishes. That preview remains navigable and searchable while the complete generation streams in; it is never treated as authoritative until hydration succeeds.

The complete graph snapshot is optional derived acceleration; the neutral source repository is durable acquisition progress, guarded independently by physical and host revisions. Losing/rejecting a graph generation or changing settings must not reset valid source heads. Database opening retains its short deadline and bounded retry backoff, and a late stale connection is closed. Graph fallback can acquire missing work from the vault; source storage failure remains explicit and cannot fabricate saved-source authority. Page/evidence hydration is chunked, time-sliced, and generation checked. Deferred snapshot/orphan maintenance is cancelled when there is no visible K-Plex demand.

Orphan cleanup reads both snapshot pointers in one metadata transaction. If that read fails or either pointer is malformed, cleanup does nothing; a transient IndexedDB error must never turn a referenced generation into an apparent orphan. Snapshot stream failures produce path-free reason codes such as `active-pages-missing-chunk` and `checkpoint-evidence-read-error`. Metadata presence alone does not prove that all referenced chunks can be read.

Progressive snapshot hydration is also bounded against a *stalled* asynchronous read. `GraphIndex` records its current restore phase (including metadata and targeted preview reads), last active phase, terminal outcome and sampled page/relation/evidence/search/resolver progress. Unload immediately settles the hydration wait and stops its watchdog; cancelled startup continuations do not rebuild. If a run makes no phase/progress for 90 seconds, an inactivity watchdog invalidates that hydration generation and releases startup as an unsuccessful restore; the existing coordinator then rebuilds authoritatively. The already-published preview may remain usable while this happens, but it is never considered the complete graph. If the abandoned IndexedDB operation later resumes, generation checks prevent it from publishing over newer state. This is deliberately an inactivity bound rather than a total-startup deadline so legitimately large snapshots may continue as long as they are making progress.

Runtime inspection and fault-injection procedure: [Obsidian runtime testing](OBSIDIAN_RUNTIME_TESTING.md).

The local IndexedDB metadata store also keeps the last 20 index decisions as reason codes, timestamps and counts, without vault paths or note content. `GraphIndex.getIndexDiagnostics()` exposes a copy for CLI inspection. It records cache selection/rejection, restore/reconcile outcomes, full versus progressive build decisions and snapshot write results. If IndexedDB is unavailable, the current session still retains its diagnostics in memory.

The startup inventory pass is required to detect changes made while Obsidian or K-Plex was closed; an event journal alone cannot prove that no sync or external edit occurred. Reusing the complete graph and patching the measured delta avoids reopening every Markdown body. A full structural baseline from Obsidian metadata would avoid body reads but still traverse and resolve the whole vault; it remains the fallback for unsupported topology changes. A future extension could compare cached Obsidian link maps with saved link evidence for mixed add/delete or rename batches, then patch only affected declarers. That requires a bounded correctness test for alias/path resolution before replacing the current conservative fallback.

Startup temporarily records vault and metadata changes while the saved generation is inspected and hydrated. The synchronous inventory walk captures its current source revision. Events before that revision are already covered by the inventory and can be discarded; later events stay in the per-file backlog after restore. This closes the gap before normal reactive listeners register, including when preview hydration yields to the host.

A durable per-file body parse cache is keyed by file path + mtime. On large iOS cold starts K-Plex now publishes the center + child neighborhood first, then prewarms the remaining compact body cache in bounded checkpoints before continuing progressive semantic ingestion. This preserves a useful first paint while retaining the low-memory/resumable checkpoint strategy that avoids rereading every body after interruption. Desktop full rebuilds may still overlap a small, byte-capped number of native file reads; parsing remains bounded. Worker parsing is disabled on iOS to avoid structured-clone duplication.

Semantic no-op detection uses a compact per-file fingerprint kept independently of the hot parsed-body LRU and persisted with page snapshot records. This allows prose-only or unrelated frontmatter edits to stay no-ops even after a warm restore or after the hot body entry has been evicted.

An observed edit cannot replace a displayed complete neighborhood with a recovery cover that has acquired only the selected contributor's body. The canonical graph remains readable through source closure, including after that contributor's atomic file commit. Real relationship edits update that same canonical state immediately; read continuity grants no source or mutation authority. Current complete scopes retain precedence, and native identity, demand and policy fences still retire obsolete reads. Source/publication acknowledgment clears the temporary canonical read owner.

Incremental publication has one synchronous repository boundary per committed Markdown source, and cold progressive startup intentionally reuses that same boundary. Private staging may await parsing, portable preparation, evidence cleanup and cooperative binding, but once `GraphIndex` accepts a `PatchFileCommit` it applies the staged graph/fingerprint/cache state, patches affected search entries and invalidates affected presentation caches before subscriber callbacks run. The builder cannot continue to another awaited source until that boundary returns. Source revision fences include the exact path and current vault identity as well as mtime/size, so a file renamed or deleted during any await cancels the stale source instead of publishing it. Earlier committed sources remain published; cancellation does not itself request a full rebuild. Demand/backlog scheduling remains a separate `main.ts` concern for C15.

A newly created Markdown note is materialized as one file-tree endpoint and placed in the per-file patch backlog. Creation during an in-flight startup pass is reconciled after that pass; it does not by itself schedule another full-vault scan. A changed source revision cancels and retries a visible cold pass after the current task settles. Folder and non-Markdown structural changes still use the full structural path.


The last saved Markdown center can disappear while K-Plex is closed. After source validation, a current missing-center result and a complete native inventory can let the planned Eager compiler finish before applying ordinary navigation fallback. This does not grant the preview authority. After a policy change on a previously hydrated graph, an absent remembered path alone cannot keep an idle indicator incomplete. A live request, replacement, canonical placeholder or other preparation failure still requires its own normal handling.

## Index indicator

Only an admitted graph compiler can announce indexing. A coordinator attempt that immediately defers keeps the underlying activity visible. The indicator distinguishes settled work, waiting and active work. A hollow center during activity means the graph is already available. The dot remains visible during the pulse. Reduced motion or a paused effort disables the animation. Hover or long press shows concurrent activities. The meter appears only when the leading activity has a known total and measures that activity alone.

## Presentation predicates are not graph indexing

The visible Plex can be filtered through a declarative predicate engine without broadening the persistent graph snapshot. The existing Keyword / Tag / Note type controls compile to that generic predicate representation. Named Graph Lenses parse a safe Bases-inspired expression syntax into the same AST; style rules will reuse that selector layer.

Predicate contexts are separated by meaning:

- `node.*` — K-Plex node fields already present in the semantic graph;
- `edge.*` — the resolved relationship shown in the Plex;
- `evidence.*` — provenance retained in `RelationEvidence`;
- `note.*` — arbitrary Markdown frontmatter resolved lazily from Obsidian `MetadataCache`;
- `file.*` — physical file metadata;
- `this.*` — the current center thought.

Arbitrary frontmatter **values are not copied into `GraphPage`, graph snapshots or IndexedDB** for filtering. SI3 separately stores original reference-bearing values required for source provenance, never a general property mirror. A predicate that references `note.status`, for example, reads that value from Obsidian's already-parsed metadata cache when evaluating the currently visible Plex. Predicate dependency tracking tells the UI when such cached metadata can affect the current view. That refresh path is separate from semantic graph reconstruction.

The incremental semantic fingerprint likewise distinguishes graph-relevant frontmatter values from arbitrary presentation metadata. Every reference-bearing field participates regardless of ontology/image assignment, alongside aliases/tags, finite note type/style compatibility fields, Date properties and host summaries. Version-3 equality tokens stream each reference-bearing value once plus separate location metadata. Unrelated non-reference property names/values do not participate; explanatory context within a reference-bearing value does. Ontology/image settings themselves do not select fingerprint inputs. A newly seen non-semantic property name may update the lightweight discovered-field catalogue, but that bookkeeping does not emit a semantic graph change or re-resolve relationship evidence.


Named lenses are persisted presentation rules with three target scopes: **node**, **edge**, and **evidence**. Include lenses are combined by union; exclude lenses subtract from that result. With no active include lens, the already-materialized Plex is the baseline. The central node remains visible. Evidence selectors evaluate retained relationship decisions, including `evidence.active` and `evidence.suppressionReason`, without discovering additional graph depth.

The expression parser supports property comparisons, `and` / `or` / `not`, parentheses, bracket notation for property names with spaces, and safe helpers such as `file.hasTag("meeting")`, `file.inFolder("Projects")`, and `.contains(...)`. It produces the predicate AST directly and has no `eval`, `Function`, JavaScript callback, or Dataview execution path.

This layer is intentionally not a whole-vault or arbitrary-depth graph query API. K-Plex keeps the bounded, structured Plex model; a separate graph-query API can be considered independently in the future.

## Compatibility fixture

Run:

```bash
npm test
```

The golden fixture is `tests/fixtures/excalibrain-indexing`.

The current automated baseline covers README assertions **1–33 plus P1–P6**, including parsing, explicit/inferred reconciliation, K-Plex frontmatter precedence, Previous/Next, Hidden, note type, folders, tags, URLs, Date → Daily Notes, placeholders, explanation provenance, malformed-delimiter parser regression, idempotent/shared-lifetime derived URL-origin patching, stale derived-node search cleanup, and tag-aware incremental patch equivalence.

Assertions **34–50** cover the runtime-only central-note section outline, including nested heading structure, folding, projection of hidden descendant relationships to the nearest visible folded section, and restoration of the unchanged note-level persistent index after collapse.

## Planned work avoidance (not implemented by C08P)

The definitive checkpoint ledger is [Refactor plan.md](../Refactor%20plan.md), section C08P. Preserve these assigned opportunities through subsequent extractions:

- C11/C12: compact per-file normalized semantic contributions; no new persistence yet.
- Measured parser-worker benchmarking remains a separate follow-up after the C13 boundary work; C13a preserves the existing worker count and iOS fallback policy.
- C14: latest-wins per-source compilation with atomic per-file commit; supersession does not imply a full rebuild.
- C16: extract current snapshot/cache bytes and transactions first; evaluate semantic shards and checkpoint-plus-delta persistence separately with migration, compaction and fallback designs.
- C17 (or measured C13 follow-up): maintained search/secondary indexes to avoid redundant whole-graph passes without sacrificing atomic publication or increasing retained memory unnecessarily.

These are measured follow-up design opportunities, not shipped capabilities or permission to redesign the index before its boundaries are extracted.

C13c full compilation is accepted with exact same-input accepted-compiler parity. The host owns physical file binding, body/cache acquisition and platform runtime selection; the portable owner has terminal read rejection, exact identity mapping and cooperative resolution. Source/legacy binding checks remain across awaits. C13W is a separate deferred worker experiment; C13 acceptance does not claim that experiment or physical/cold performance completion.
