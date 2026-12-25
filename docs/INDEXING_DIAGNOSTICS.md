# Unified diagnostics and indexing history

**Copy index diagnostics** and **Report bug** use one synchronous capture and safe projection.
The former copies raw JSON; the latter wraps exactly that JSON in the existing support-report
Markdown heading and fenced block, preserving the native preview and clipboard controls.
Separate invocations naturally have different capture times. Neither command starts indexing,
opens storage, records readiness or waits for historical loading.

## Canonical JSON, version 2

| Section | Contents |
| --- | --- |
| `plugin` | Fixed plugin ID, installed `manifestVersion` and embedded `buildId`, separately |
| `index` | Status, graph, hydration, sources, recovery, decisions, `work` and `cache` |
| `index.cache` | Saved generations, passive connection/failure receipts, pending/active persistence with remaining delay, latest writer outcome |
| `environment` | Host/API/installer versions, OS, device, locale, theme and permitted installed-plugin metadata |
| `indexingPreferences` | Allowlisted indexing/pacing and related preferences |
| `startup` | Admission, progress, timing availability, aggregate source/semantic work and bounded detailed phases |
| `session` | Bounded finite session events, capture availability and omission summary |
| `indexingActivity` | Current lifetime's existing schema-1/capture-1 numeric activity summary |
| `indexingHistory` | Compact prior lifetimes, schema/statistics version 1, availability and bounds |
| `truncation`, `limits` | Explicit deterministic omissions and the combined export budget |

Identity and environment are not repeated inside the index. Current activity's `settings.build`
moves to `plugin.buildId`; every historical session retains its own manifest and build values.
For example, an installed manifest `0.4.1` and embedded build `0.4.2` remain distinct.

`indexingPreferences.backgroundIndexingEffort` records the live relative 0–100 preference:
zero pauses automatic inactive-tab work (including visible-view preparation), 10 is the conservative default, and 100 uses the selected
foreground speed. It is not a CPU percentage. Initial preparation remains uninterrupted, and a
snapshot save already admitted while focused keeps progressing after switching away.
At 100% effort the required save of a coherent startup graph can also begin while
unfocused. Lower effort keeps the K-Plex focus check, including the visible paired
Sidecar exception at positive effort. Ordinary edit saves still require K-Plex focus.
`index.cache.persistence.waitingForFocus` distinguishes a due save held before admission from an
active writer or storage failure. The previous complete cache remains usable while it waits.
The recorded pacing preference is still Responsive/Balanced/Faster; these passive snapshots do not
record a focus timeline or measure CPU. The inactive native brand mark dims to 0.5 independently
of whether there is currently work to do.

Within `index.cache.persistence`, `cancellationsByPhase` groups storage-confirmed cancellations
by interrupted phase and `cancellationsByKind` groups them by the change that interrupted
the writer. Each summary adds up to `admittedCancellations`.
A wait for focus contributes to neither. The two distributions do not identify which edit
interrupted a particular phase. `foldedSaves` counts activated writers that incorporated
physical-only edits, once per save regardless of the number of edits. Only positive counts
appear in these optional fields. Earlier builds did not capture them.

`index.cache.persistence.restoreDelta` counts added and removed files separately from
folders. The optional pair `foldersAdded` and `foldersRemoved` counts folder paths present
on just one side of the comparison. Nine new notes in two new nested folders count as nine
added files and two added folders. An empty folder can change with zero file additions.
Matching positive counts on both sides do not establish a rename. A missing pair means that
the report supplies no folder counts for that comparison. These counts contain no names.

`restoreRejection` retains the first rejected candidate's reason even if a later fallback
succeeds. It can identify a structural mismatch with no chunk read error. A specific guard
failure takes precedence over a generic incomplete or cancelled read. `buildTrigger` identifies
the first full build that actually started in this plugin lifetime, including
`startup:source-adoption`. The two fields are independent. Use `index.hydration.route` and
`index.work` to check the recovery path and outcome.

`index.hydration.navigation` explains time spent preparing a full saved graph before
navigation. It excludes the small targeted preview and later evidence loading. The four
optional rows measure the page stream, the second pass binding relationships, display
facets and search entries. Retries accumulate in the same rows for the current restore.
The elapsed times use the renderer clock. Waits are included in each row's `elapsedMs`
and appear once the waiting caller resumes.
`index.hydration.evidenceTiming` uses the same counters for evidence loading after
navigation. It stays separate so a long evidence stream cannot inflate time to navigation.

- `priorityMs` measures holds behind higher-priority work, including navigation or edits.
  The highest blocking lane gets each interval in `mutationMs`, `currentNodeMs`,
  `visibleNeighborhoodMs` or `urlInventoryMs`. The time it takes the caller to resume
  after release is included only in the total. Do not add these portions to that total.
  Within `visibleNeighborhoodMs` the counters `visibleBaselineMs`, `visiblePatchMs`,
  `visibleOtherMs`, `visibleHostMs` and `visibleGateMs` attribute each interval once in
  that order. The first three cover structural preparation, visible changes and remaining
  foreground owners, including sorted folder covers. A private restore can continue
  alongside provisional note and tag previews and gate
  recounts when those are the only higher-priority requests. `sharedChecks` counts admitted
  checkpoints during that overlap. Source verification and writes retain their usual priority.
- `decodeMs` covers synchronous processing of completed chunks, including the consumer
  that installs records into the private graph. No per-record timer runs.
- `pacingMs` measures time in shared scheduler rests or an inactive-effort pause.
  `pacingLateMs` measures the portion after the scheduled rest deadline. It includes
  continuation delays and cannot distinguish app throttling from other work on the machine.
  `restCreditMs` measures the scheduled reduction in rests opened by that phase after
  uninterrupted native storage waits. Shorter timers can be interrupted, so this value
  cannot predict elapsed time saved. The CPU allowance remains unchanged and each
  scheduled rest still leaves at least four milliseconds for the host.
- `yieldMs` measures explicit yields to the host event loop.
- `reads` and `readMs` cover completed IndexedDB transaction batches for chunked page and
  relationship streams. For facets they cover completed body-cache batches, including
  lookups served by queued writes. A hot in-memory field cache hit bypasses those batches.
  `readCreditMs` measures the part of native transaction waits credited as idle time by
  the scheduler. Memory hits receive no credit. Legacy cursor reads are outside these counters.
- In `facets`, `bodySkipped` counts Markdown inputs where the selected display fields
  need no body or must await host metadata. `bodyHotHits` and `bodyQueuedHits` count
  lookups satisfied by the field cache and write queue before a storage request.
  `bodyTransactions` counts native read transactions, `bodyRequests` counts individual
  key lookups and `bodyStoreHits` counts records that pass validation. A later queued
  replacement can still take precedence over a validated record. A lower transaction
  count with the same number of requests means more lookups shared each transaction.
- `firstReadAfterMs` measures the time from entering a chunk stream until it issues its first
  read. It includes connection setup and any priority or pacing waits. A stream interrupted
  before the first read contributes to the row totals but does not set this field.

`physicalChecks` and `physicalCheckMs` summarize repeated checks of the physical vault
during these stages. Their duration can overlap a row's elapsed time. `publishMs` covers
synchronous installation of the navigable graph and notification of subscribers. The
`navigable-graph-published` activity milestone identifies a trusted warm publication.
These measurements include concurrent renderer activity and cannot establish CPU, disk
latency or screen paint. They retain no file names and cause no additional cache traffic.

`index.recovery.warmPreview` describes attempts to avoid preparing the entire vault's
structure ahead of the saved graph. Compare `checks`, `matches` and `baselines`.
`refreshes` includes local checks after gaps in resolver notifications.
`contributorChecks` and `contributorMatches` cover the subset that checked cached bodies
for differing direct Markdown relationships. One attempt examines at most eight peers
with a combined physical size of at most 1 MiB. It never reads their Markdown files.
`lastBlock` records the last reason for structural fallback. For example, `role` means
that a relationship still differed, while `budget` means the local limit was reached.
Editing still requires current source authority.
`deferredChecks` and `deferredMatches` count the subset using a compatible snapshot that
still needs source verification. A locally matching first hop can avoid a competing structural
pass. During this check Markdown neighbors must also match their reciprocal roles and
cross-links so their gates can use the same local graph. A missing or changed center,
clipped Markdown neighbor or unconfirmed endpoint can produce
`stale-center` or `stale-endpoint`. `window` refers to unavailable startup tracking.
For an initially fresh preview, `endpoint-unverified` indicates a missing physical
observation, `endpoint-changed` a differing file stamp and `endpoint-replaced` a changed
native binding. An unchanged peer can still qualify after a resolver notification.
Its captured file identity and stamps remain valid only for this scheduling decision.

For a `role` fallback, inspect `directionMismatches`, `ontologyMismatches`,
`inferenceMismatches`, `roleMismatches` and `reciprocalMismatches`. Several differences
can apply to one check. `contributorMisses` counts unavailable cached inputs.
`contributorInterruptions` counts interrupted reads or local comparisons.
`contributorRetries` and `contributorRecoveries` show how often a single retry after
unrelated resolver activity was attempted and succeeded. `contributorFreshRetries`
counts retries where the earlier preview had a gap but the new contributor check
observed every subsequent notification. The comparison still needs fresh inputs
and matching relationship roles. An unsuccessful retry decision records one
reason, in order of precedence. `contributorRetryLimit` means the one retry was
spent. `contributorWindowChanges` covers a changed view or source selection.
`contributorOwnerChanges` covers a changed native owner or metadata object.
`contributorMaintenanceChanges` means some maintenance was unaccounted for.
`contributorHostGaps` means the new check lacked continuous evidence that every
notification concerned unrelated files.

On an unchanged Eager restart with a saved preview, source verification can start
after private relations have loaded, while the full display and search are prepared.
The verifier and navigation timings can overlap. If verification finishes first,
promotion drains any pending graph repairs. Each relationship write still requires
current evidence. A completed source check avoids a second warm header walk.

When a tree change interrupts a compatible snapshot, `index.hydration.topologyRechecks`
counts attempts to recheck the native tree. Before the first page, a membership
change can request that check. After decoding starts, the reader needs either
a live rename or a verified membership change with a foreground file commit.
Every intervening publication must be accounted for at interruption and again
after source closure. A structural refresh alone cannot authorize recovery.
If the initial inventory matched the saved graph, a file still missing after
source closure disqualifies a retry before another page read. The partial graph and cursor are
discarded before the wait. Only the same active generation can reopen from the
beginning after a fresh physical check and source reconciliation.
`topologyWaitMs` includes the source check, background scheduling and rereading
the active generation. `topologyRetries` counts actual reopenings of the page
stream. The original interruption remains in `firstFailure`. Compare the final
route, repair result, full builds and saves to see whether recovery succeeded.
Only one retry is available. A changed policy, replaced owner, deletion from the
saved graph or another move can require normal recovery. Temporary additions
that disappear before recovery need no replacement generation on their own.
If the foreground graph already published a changed link destination, the repair
recompiles that owner even when aggregate link counts match. The existing
`lastRepair.forced` includes those owners.

For an interrupted partial page stream, `index.hydration.topologyAdmission`
records the initial decision. `topologyPublications` counts public graph revisions
since the preview. The corresponding `topologyFilePatches`,
`topologyInitialBaselines` and `topologyRenames` count file commits, structural
refreshes and endpoint remaps in that interval. Later publications can change
`topologyBaselines` and block recapture even after a successful admission.

| Code | Decision at interruption |
| --- | --- |
| `membership`, `rename` | Physical membership or a live rename qualified for the source check. |
| `no-change`, `no-live-commit` | No membership loss or rename was observed, or the tree changed without a file commit or rename. |
| `publication-gap`, `publication-limit` | The counts do not account for every revision or exceed the 256-publication limit. |
| `reader-failed`, `policy`, `saved-endpoint` | A storage read failed, the policy changed, or a rename touched a saved endpoint. |
| `window-missing`, `window-replaced`, `preview`, `folders` | Live observations, the visible preview or the original folder identities were unavailable. |
| `candidate`, `superseded`, `build`, `retry-limit` | The generation is ineligible, the request changed, another build is running or the retry was already spent. |

The optional `topologyRecovery` field identifies the last decision. A saved
preview endpoint (`saved-endpoint`) and an ineligible snapshot (`ineligible`)
skip the attempt. After `waiting`, a rejection identifies the failed check as
`source`, `generation`, `unsettled`, `delta` or `proof`. A new stream progresses
from `reopened` to `restored` or `rejected`. A restored stream still needs the
ordinary repair and persistence receipts to establish durable reuse.

For `unsettled`, `index.hydration.topologyBlock` identifies the first failed check.

| Code | Why the saved stream could not reopen |
| --- | --- |
| `build`, `structure`, `dependencies` | A build or tree operation is active, or source dependencies are unavailable. |
| `journal-missing`, `journal-limit` | The graph journal is absent or more than 256 owners still require repair. |
| `window-missing`, `window-replaced` | The original live edit observations are unavailable or belong to another hydration run. |
| `edit-limit`, `publication-limit` | A distinct edit could not be retained, or the combined publication count exceeded the batch limit. |
| `saved-endpoint`, `publication-gap` | A rename affected the saved preview, or some intervening publication could not be accounted for. |

`topologyJournal` counts distinct pending Markdown paths at the first recovery
check, including resolver notifications and affected referrers. It can greatly
exceed the number of edited files. If that count exceeds 256, a completed source
sweep can nominate unchanged owners for a fresh comparison. The sweep must have
authenticated their values, metadata, URLs and individual resolution targets.
`topologyResolverCandidates` counts nominations that still pass the original
file and event checks. The comparison retains at most 8,192 fixed-size receipts
during this recovery. It keeps no note bodies or URLs.

`topologyResolverMatches` counts entries retired only after the new graph was
published with the same native file and semantic signature. An older saved
signature or a newer event leaves that path pending. If more than 256 owners
remain after reading the saved pages, `journal-limit` can also accompany a
`rejected` retry. A later dependency lookup still checks the expanded repair
size. A cancelled sweep grants no graph coverage.

`topologyBaselines` counts actual structural publications when the check reached
publication accounting. `warmPreview.baselines` counts requests. Only after the
old stream has been discarded and sources have settled can several accounted
structural publications qualify for one fresh decode. This never resumes a
partially read page. The new decode rechecks the physical tree, owner identities,
current policy and required repairs.

`index.recovery.startupJoin` describes the most recent decision to wait for
source verification before starting a replacement build. The outcome records
an absent source task (`inactive`), ineligible preview (`preview`), unresolved
native metadata (`native`), or the state of the wait. `waits` is zero or one.
`handoffs` counts joins of successor checks after structural changes. They
share the original timeout. `elapsedMs` includes the waits and is recorded at
completion. Only current source authority selects the compiler.

After successful hydration a cached graph can still need changes before its
relationships are current. If a folder moves during source verification,
`index.hydration.lastRepairBlock` can report `structure-changed` even though
hydration succeeded. This distinguishes a changed native tree from a settings
or semantic policy change. A busy writer or an unfinished source pass can
defer an intact repair. A rejected plan cannot be replayed against a new tree.
During that verification K-Plex can reuse the bounded native folder inventory
from hydration. It releases the inventory when verification closes. A verified
Markdown inventory can also confirm that a remembered note disappeared while
its canvas was closed, even if an unrelated folder changed.

`index.recovery.startupRepair` appears when a rejected repair hands a cached
display to the startup source verifier. `adoptions` counts attempts to adopt
current sources. `signals` counts readiness notifications accepted for review,
and `resumes` counts those still current when startup resumed. A new edit can
supersede a notification. `builds` counts requests for the startup compiler.
Compare this with completed and interrupted builds in `index.work.graphBuilds`.
`firstSignalMs` and `firstBuildMs` are elapsed times from the handoff. Each
is absent until observed. Already verified sources can start compilation
without another notification. A gap can include superseded signals, pending
work or a quiet period. These session counters add no storage writes.

While source verification is still running, a local request can prepare its
preview without replacing a fully hydrated Eager graph. If the status becomes
incomplete, `index.status.incompleteReason` reports the first blocking condition
at export time. The codes distinguish an interrupted build (`build-interrupted`),
source validation (`source-validation`), missing semantic coverage (`semantic-scope`),
search vocabulary (`search-vocabulary`), gate counts (`local-counts`) and startup
adoption (`startup`). A healthy center alone cannot certify the complete index.

For a compatible snapshot with one modified Markdown note and unchanged structure, source
verification can begin when the read-only graph is published, alongside evidence loading.
`index.hydration.repairSourceWaitMs` measures time the repair still spent joining source work.
`repairLookupMs` covers the reverse dependency lookup and `repairPatchMs` covers applying
the graph repair, including any storage or scheduling waits in that work. These are elapsed
times across attempts. `repairElapsedMs` also includes time between attempts.

`index.cache.persistence.lastRepair.journal` counts pending source entries at admission.
Older builds sampled the live journal after acknowledgement, so zero could hide actual
repairs. `extraReferrers` counts additional owners selected through reverse lookup.
`semanticReferrers` counts how many of those required semantic publication.
`forced`, `missingSignature` and `signatureChanges` split `semantic` into owners requiring
recompilation for resolution or endpoint changes, owners lacking a saved fingerprint and
owners whose previous topology fingerprint differed. `provenanceOnly` counts evidence
changes with unchanged topology. A real semantic or evidence change still requires a
coherent replacement generation. These counters contain no paths or signatures.

The current `index.cache.writer` reports `pagesMs` and `evidenceMs` for each finished
phase of a full write. Within them, `storageWaitMs` counts waiting for successful transactions
after dispatch, `storageCreditMs` is the portion excluded from work accounting, and
`checkpointMs` measures waits at scheduler checkpoints. These values overlap the phase
totals. An admitted writer can count its own native waits toward the next rest, preserving
the CPU allowance, minimum rest and host task boundary. Reduced background effort receives
no such credit. The timings are omitted from persisted session history.

`index.work` shows the active and six most recent finished attempts of each kind in the current
plugin lifetime. Graph builds record the trigger, coalesced backlog categories, queued Markdown
count, last reported note progress, phase durations and the outcome at the publication or
cancellation boundary. They show whether a complete graph was already available, whether source
preparation was active, and whether the build requested an inventory pause. Source inventories
record the trigger, the matching uncovered-resolver category when available, last phase, number
of source owners visited, revision-change counts, and whether a build paused the pass. Both
use elapsed milliseconds from the same renderer clock so overlapping intervals can be compared.

`attempt` starts at one and advances on a replacement inventory until successful closure.
`metadataCompared` counts completed comparisons against cached metadata before the source
sweep. An interrupted comparison can show substantial progress even when `visited` is zero.
`metadataReused` is the subset that matched an earlier interrupted attempt after checking
the current host facts, file identity, revision and selected source again. These comparisons
avoid a second metadata-family read. The subsequent resolver sweep still runs in full.
`metadataRetained` counts exact retry records admitted during the pass. `metadataOverBudget`
counts admissions prevented by the shared memory limit and `metadataOversize` counts records
rejected by a per-note size or density guard. `metadataInvalidated` counts retained entries
that did not pass the current selection and metadata comparison. The short-lived records
preserve ordered facts in compact UTF-8 form and never add IndexedDB rows.
`deferredCoordinates` counts owners whose intrinsic metadata could be checked before
updating a changed file order. The subsequent full projection still verifies the actual
positions. Repeated interruptions during startup can extend the quiet period for another
inventory to two, three or four seconds. `retryQuietMs` records this requested interval.
The deadline remains four seconds from the first notification of the waiting retry.
`readTransactions` and `writeTransactions` count successful read-only and read/write source
repository transactions during the inventory, including concurrent readers and temporary
leases. A read/write transaction need not change source data. `familyVisits` and
`familyComparisons` count component access and comparison operations.

An inventory's `sourceSweepMs` gives elapsed times for pacing, inspection, dependencies,
host observations and acquisition. Several measurements overlap. Within `hostObservations`,
`fingerprint` includes `fingerprintCheckpoint` waits, of which `fingerprintIdle` measures
scheduled rests. `observationWrites` times the batched saves. Across the entire inventory,
`inventoryIdle` measures shared scheduler rests on completion, including early cancellation.
`inventoryRestCredit` counts scheduled reductions across shared rests during that pass.
These reductions can overlap graph hydration. Only native storage waits qualify.
Validation work and reduced inactive effort keep their existing pacing.
`storagePending` measures successful native request and commit waits.
`validationPending` covers asynchronous digest operations and cooperative renderer yields
during source validation. Each category counts overlapping intervals once. Its `Credited`
and `Uncredited` fields show how much of that wait the scheduler deducted from the current
work slice and how much it left charged. A shared rest, another scheduling boundary or reduced
background effort can prevent a deduction. Synchronous preparation remains charged. Storage,
validation and idle intervals can overlap each other. These are elapsed times, with possible
concurrent renderer work. Adding them will overstate the duration.

`index.recovery.source.folderProofFailure` identifies the last recorded reason that a folder
event lacked reliable local coverage. Check the inventory's own `folderProofFailure` for
attribution to a particular pass. During startup, `startup-missing` and `startup-retired`
describe the lifetime of the captured inventory. `startup-capacity` indicates a size limit.
`startup-path`, `startup-membership` and `startup-identity` distinguish coordinate, child-count
and native object checks. `startup-busy` and `startup-sweep` indicate overlapping work.
Newer builds split `startup-identity` into `startup-file-origin` and `startup-folder-origin`
for original membership, `startup-root-lookup` and `startup-member-lookup` for old and new
vault lookups, and `startup-final-check` for the final consistency check. A verified filename
rename survives the separate descendant notification of a parent move only while the same
file, parent, names and path lookups agree. Moves between captured parents also require
matching membership counts at both ends. Newer reports split file-origin failures into
`startup-markdown-*` and `startup-attachment-*` codes with suffixes `missing`, `replaced`
or `mapping` for absent originals, changed native identities and broken rename chains.
An unmatched native notification can still require global verification without a folder reason.

The activity milestone `first-visible-contributors-prepared` records the first publication
that includes selected visible neighbors with the requested center during recovery. It can
precede `first-requested-scope-authoritative` because verified positive relationships can
be displayed while other incoming links are still being checked. Only the complete source
and relationship checks can authorize editing. Neither milestone measures a screen repaint.

Every field is a fixed category, count, timing or
Boolean. No note or folder keys, content, or exception messages are recorded. These receipts are
held in memory and exported through the same privacy projection on both commands.

When a broad inventory cannot finish validation, `firstProofMiss` gives the first known
stage that lacked evidence. For example, `dependency-selection` concerns the per-note lookup
and `final-dependencies` concerns the check of the entire result. A cancelled inventory can
have an end cause without a missing proof. Optional positive counts distinguish observed
storage unavailability (`storageUnavailable`), attempts to wait for a live connection
(`storageWaits`), successful reconnects (`storageRecoveries`) and in-memory repairs
without a durable receipt (`unsavedRepairs`). A reconnect still requires validation.
`resolverReuses` counts initial resolver notifications satisfied by the current
owner's validated observation during that sweep, avoiding a second acquisition.
These counts concern operations and may overlap. They do not measure unique notes.

`index.recovery.source.waitingForMetadata` appears while a live Markdown file lacks
the Obsidian metadata needed for validation. A matching event can release the wait.
The existing 30-second poll can also detect silent recovery by checking that one file.
No new inventory or database write is needed to check the wait. Dependency authority
still requires the ordinary completion checks.

Four optional session counters distinguish pauses from repeated work. `metadataWaits`
counts entries into that wait. `staleOwnersRetired` counts queued references whose
path lookup still returned the old file after verified removal from the Markdown
catalog. `inventoryRetriesDeferred` counts requests deferred during an active scan,
metadata wait or retry delay. `sameRevisionRetries` counts broad retries after
an incomplete or failed pass on unchanged source input. Automatic retries for
unchanged failures back off up to five minutes. These counters omit zeros and
store no paths, note content or additional IndexedDB records.

The `snapshot-structure-mismatch` decision means a complete save could not match
its graph to the native tree. The old generation remains active. A
`vault:snapshot-structure` build trigger identifies a coordinated repair.
An `indexing` phase transition requires an admitted compiler. Count attempts and
their outcomes from build receipts, since consecutive stages can share a label.

`index.recovery.source.folderProofFailure` identifies the last failed folder check at
resolver close. It distinguishes incomplete membership, missing source authority, and
missing or invalidated checks for creation or mutation. `restartFirstSequenceBlock` identifies
the first obstacle to retaining source header work across an observed sequence change.
These optional codes stay in the current session. They add no per-file records to history.

When native topology changes require broad source validation, K-Plex waits for a one-second
quiet interval within a four-second coalescing window. If Obsidian still reports that link
resolution is busy, the window releases waiters and the next clean resolver close wakes the
queued audit. Existing source-local updates can continue during the wait. Source inventory
receipts start when a scan is admitted, and a later topology change still invalidates an
in-progress scan. Startup folder-rename verification keeps its shorter existing window.

When saved-preview hydration is interrupted, automatic graph retries wait for pending source
validation and for the graph's 1.1-second edit quiet period. Further view and interval checks
reuse the previous attempt until native topology, the graph revision, or source readiness
changes. Edits still invalidate an active build as soon as they arrive.
Opening or revealing a view can request catch-up. Its trigger alone does not represent a
changed file or topology and cannot require a second build after source-backed startup publishes.

`index.cache.connection` distinguishes a healthy handle, normal retry backoff, a closed lifetime
and a newer unsupported database. It retains the last finite failure cause/native error class
after a successful reopen, with snapshot connection retry/recovery counts. Messages, stacks,
database names and note data are excluded. A storage-related hydration `firstFailure.storage`
also captures those facts at the failed boundary, independently of subsequent recovery.
A snapshot reader can await one existing connection-backoff interval before decoding; this is
not another graph-decoding attempt, a new source certificate or permission to reuse corrupt chunks.
Persistent storage failures, policy/native drift, missing chunks and newer schemas remain failures.

`url-background-start` now marks admission of the complete web-link operation, including cached
link restoration. Earlier builds recorded it after restoration, so their start-to-complete interval
measures only the final missing-owner sweep. Do not use that older interval as total web-link time.

Both formats fit **48 KiB including the Markdown wrapper**. Current scalar state is readable;
large numeric activity and historical summaries occupy compact JSON lines. Historical dictionaries
appear once through the current activity's `columns`, or once in history if current activity is
unavailable. A prior session never repeats the complete support report or its dictionaries.

Trimming first removes older healthy historical summaries, then older exceptional summaries;
current state/activity take priority. If necessary, oldest session events, excess plugin metadata
and older detailed startup rows follow. Counts disclose every omission. Export trimming never
changes recorder state or persisted history. A report can contain fewer sessions than storage.
Historical export omissions are counted once in `truncation.historicalSessionsOmitted`.
If the report still exceeds the budget after older index decisions are removed, older work
receipts are dropped last. Each receipt window includes its own `omitted` count.

## Rolling history and durability

One existing IndexedDB `meta` key, `indexing-history`, holds compact evolving session rows.
There is no database schema upgrade, vault file, installation identifier, networking or upload.
An explicit purge of the index database also removes this local diagnostic history.
Retention is bounded to the current lifetime plus **16 previous lifetimes**, and **96 KiB** of
ASCII JSON. Oldest rows are evicted, preferentially retaining the two most recent failures or
interruptions when possible within both bounds. No counters are joined across lifetimes/builds.

Each row contains manifest/build identities, UTC start/checkpoint timestamps, termination status,
aggregate counters, reason ordinals, phase durations, the last global explanation, up to four
recent outcomes, incomplete/active work and the compact cache-save pending/active/writer receipt.
This preserves a failed or stalled cache writer even if graph preparation already settled.
When available, `previousSessions[].cache` also carries the recovery path in `restoreRoute`
and the same optional `restoreRejection`, `buildTrigger`, cancellation counts and
`foldedSaves` as the live persistence section. When folders changed, `cache.restoreDelta`
retains only `foldersAdded` and `foldersRemoved`, including a zero on the unchanged side.
These fixed categories and counts share the
existing checkpoint without adding an event log, per-edit writes or a new storage key.
Elapsed measurements use the existing monotonic
recorder; wall time only describes historical observations and ordering. A missing normal-unload
marker is **`interrupted-or-unknown`**, which does not assert that Obsidian crashed.

The write policy is deliberately bounded:

- Start loading/merging asynchronously at plugin startup, with an initial lifetime marker.
- Allow one early checkpoint at first strict readiness, so fast development reloads retain useful
  results even before five minutes have elapsed.
- Retain an observed failure promptly, at most once per five minutes, so a quick restart does not
  lose the failure between the initial marker and the periodic checkpoint.
- Thereafter checkpoint at most every **five minutes**, only for changed or still-active/stalled
  work. One timer also covers indexing with no progress or phase transitions. Idle wakes do not write.
  Each completed checkpoint resets that timer, including an early readiness/failure checkpoint.
- Backgrounding flushes only an already-due checkpoint. Normal unload attempts one final checkpoint;
  durability never relies on unload. `Reload app without saving` may omit normal unload entirely.

Existing coarse boundaries only set a dirty flag. File/progress loops do not serialize or write
history. Writes are serialized/coalesced to one pending and one latest checkpoint. A native atomic
read/merge/write preserves another lifetime's newer rows. Diagnostic connections open only an
existing supported database, have a one-second abort deadline and close after completion. Their
failure cannot change index storage health, retry admission, source acquisition or graph behavior.

Historical export reads immutable, already-loaded memory. `loading`/`unavailable` remains explicit
when needed. Persisted rows are re-projected through fixed shapes, finite numeric categories,
strict timestamp/version/build grammars and size/count bounds; malformed rows are rejected.
Unknown fields, paths, contents, ontology/property names, URLs, queries, identifiers and raw errors
cannot become history. Installed-plugin/theme metadata is allowed only in the current support
report and is never copied into historical sessions.

## Local build identities

`npm run build` remains the deterministic release/scanner build: identity is the manifest version,
with identical behavior in clean/dirty Git checkouts and source archives. Release workflows keep
using that command. No timestamp, dynamic Git metadata or generated-code fingerprint enters it.

Use **`npm run build:local`** for optimized local vault deployment. It uses production minification,
React hardening and bundle settings, but the existing esbuild `define` injects a bounded identity:
`VERSION+12hex[.dirty].local.YYYYMMDDTHHmmssSSSZ`, or
`VERSION+source-archive.local.YYYYMMDDTHHmmssSSSZ`. Never publish these artifacts as releases.
`npm run dev` refreshes the same local identity on each actual watch rebuild without causing an
extra rebuild. There is no bundle self-hash or post-compilation identity insertion.

## History/export overhead checks

Representative supplied diagnostic samples combined with 80 installed plugins,
32 session events, startup rows and 16 prior sessions produced Markdown exports
of 47,517, 47,338 and 49,028 bytes, within the 49,152-byte combined limit.
They retained three, one and two prior sessions with explicit omission counts;
the corresponding persisted histories remained 28.5–32.4 KB. Export omissions
did not remove persisted sessions.

Amplified checks measured about 1.2 ms of process CPU per statistical checkpoint, approximately
124 KB retained heap per controller with 16 prior sessions (including its recorder
and closures), and 0.83 ms mean / 1.3 ms p95 for 100 real Chromium IndexedDB
writes of a 32,668-byte history. A simulated idle day performed 288 safeguard
wakes with zero writes; a million coarse dirty notifications also performed zero
writes. These are isolated diagnostic measurements, not whole-vault startup CPU
or physical-mobile measurements. Native indexing/restart acceptance is separate.

## Restart acceptance

Usable graph readiness and durable complete-cache activation are distinct. Reports expose both.
The indicator stays green when the usable graph is ready and only a scheduled cache save remains;
the tooltip discloses unsaved cache state. Active validation, URL work and actual writes remain busy.
URL completion explicitly refreshes status even when its final sweep publishes no graph changes.
`index.recovery.source.uncoveredResolverCause` preserves a fixed native event category after
later known edits; it never includes a file identity. `index.sources.lastReadFailure` preserves the
latest fixed reader outcome across successful activations. A cancellation/supersession category
is distinct from damaged stored data. Physical-folder revalidation retains its literal reason code.
Intervening note-patch batches retain an earlier pending cache-save deadline; closing the last
Plex preserves a completed graph's save, while partial graphs retain cancellation. Reloading before
a write commits can still require recovery: no unload-time synchronous full-vault flush is added.
After coherent initial hydration/reconciliation, the coordinator consumes any required startup
snapshot immediately, including a save queued by an early foreground patch. It adds no scheduled
wait and does not block navigation on storage. An unchanged restored snapshot needs no rewrite;
partial/source-backed views cannot flush a complete generation. Ordinary later edits retain the
existing five-minute coalescing bound because a complete large-vault snapshot is expensive.
Hydration can finish before independent startup source validation. The one-time save handoff
remains requested until that owner and its pending graph repairs close; existing source/graph
completion callbacks consume the debt. A later startup repair must not inherit the edit-idle wait.
An unchanged metadata patch with unchanged physical stamps and no new discovered fields does
not schedule another snapshot or cancel a valid writer. Physical-only edits, including an
equal-mtime size change, still require persistence. An admitted Eager writer can absorb repeated
physical changes to one proven owner before activation. A host acknowledgment still pending at
the end of staging can delay activation for up to 30 seconds. This wait holds no transaction.
Each successful writer that absorbs edits increments `foldedSaves` once. A change that invalidates
the writer retains the previous deadline for its replacement. Only the current writer can clear it.
The full snapshot includes the entire graph, including URL and virtual nodes, rather than just
Markdown files. Its per-path page records support requested-center startup; bulk page/evidence
chunks support full restoration. Rewriting both representations is substantial maintenance in a
large graph. Individual source inputs remain independently durable in the existing source store;
no-op metadata notifications must not request another full snapshot simply to renew their receipt.
Follow [the restart acceptance procedure](../CONTRIBUTING.md#indexing-and-persistence-acceptance),
including two unchanged **Reload app without saving** cycles and post-0.4.1 targeted regressions.

A closed saved source inventory may reuse exact activation-bound native observation
checksums on restart. The cheap comparison must not be confused with a source-family
audit: unchanged owners are neither authenticated again nor replayed. A finite offline
edit set uses existing source-local repair and compatible-snapshot patching. Legacy,
missing or invalid reuse proof takes ordinary authenticated recovery once; reports
must show its actual admission and settlement. The diagnostic history is independent
of these index reuse records and cannot grant index readiness.

Restart certificate reads use bounded sixteen-owner waves in one readonly transaction;
validation, ordering and the number of records read remain unchanged.
Native enumeration reordering also updates existing owner-coordinate CAS records in bounded
sixteen-owner waves. All existing per-owner checks and the final count-journal proof remain;
the work neither reacquires source facts nor changes the current native ordering.

Repeated hydration guards reuse the exact format-4 settings-signature bytes for the same
immutable paired ontology projection and scalar policy. The ontology owner retires that
projection on committed changes. Legacy mutable hierarchies and malformed scalar shapes retain
uncached encoding; signature formats and snapshot compatibility do not change.

`index.recovery.source.environmentChange` retains the latest fixed environment reason
(`date-registry`, `daily-notes` or `unknown`), changed-field count and whether field scope
was proven. It contains no property names or settings values. A Date-only registry change
uses the existing closed field-membership derivative to repair affected owners, including
an explicitly proven empty impact for a retired field. It does not repeat a vault-wide
source inventory. Daily Notes interpretation changes, an invalidated inventory scope or
unavailable dependency proof retain ordinary broad recovery. Subsequent file events do
not overwrite this separate reason receipt.

`index.recovery.url` includes the number of captured reference-policy preparations and the
existing URL publication counters. Replay keeps all owner, alias, metadata and origin state;
it shares only immutable configured-field selection within one semantic policy revision.
An ontology or image-property change retires that selection, and all existing file/cache,
policy, cancellation and atomic-publication guards still apply. This avoids rebuilding the
same configured-field lookup for every restored URL owner without skipping URL discovery.
A synthetic replay of 2,500 owners, 20,000 URLs and 427 paired ontology fields measured
4,805 ms before reuse and 2,630 ms afterward, with one captured policy. This isolates CPU
work with fixture data and pacing disabled; it does not measure production startup or I/O.

Graph usability and the activity indicator are separate. Green means the index is
current and idle. An inert debounce or a scheduled cache save alone leaves it green.
The tooltip gives the pending save's five-minute upper bound. Amber marks queued work
or a prerequisite wait. Active work such as metadata validation, URL restoration or
cache writing pulses amber when motion is enabled and work is unpaused. A hollow
center during activity means the graph is already usable. Red marks incomplete work
or a reported failure. A failed optional save or URL pass can leave the graph readable.

**Validating note metadata** checks Obsidian's cached information. **Verifying
cached notes** checks stored source data. Each phase has its own progress count.
If the vault changes during a check and K-Plex has to repeat it, the tooltip
shows the new pass number and why the previous check stopped. It clears the old
counts while waiting. A replacement check stays amber while it runs, and a
successful check ends the sequence. A later independent check starts at pass one.

During startup a small populated folder can move or disappear while a saved graph
is loading. K-Plex checks the original file identities, folder membership and
current paths again when Obsidian finishes resolving links. A complete match lets
the normal restart checks account for affected notes and referring links. Missing,
replaced or ambiguous members still require broader validation. Neither the
folder event nor the preview can make the graph authoritative.

An interrupted automatic build waits for changed input, such as a new ontology
revision, a native move or newly reusable sources. Repeated visibility events alone
cannot restart the same failed work. The build diagnostics distinguish a superseded
body input (`body-input-changed`) from an unavailable selection (`body-unavailable`).
These reasons carry no note data. The indicator reconciles terminal notifications
even if a direct graph update fell between two throttled coordinator ticks.

Parsed native metadata is not proof that Obsidian's aggregate link maps have
finished loading. Where the guarded native `isCacheClean()` capability is
available, the existing source owner waits on the public `resolved` event before
comparing restart inputs. Intermediate resolver closes recheck that capability;
unload cancels the listener and settles the wait. This uses no polling timer,
transaction, parsing or foreground-priority lease. The tooltip reports **Waiting
for Obsidian link resolution**, and recovery reports the fixed `native-resolution`
phase. Cached graph presentation remains independently usable.

A complete, current header/input comparison can discharge unchanged initial
per-file resolver notifications. Notification cardinality alone does not turn
them into changed sources. Actual body modifications, new incarnations, moves,
replay damage and changed cached inputs retain ordinary selective repair and its
dependency fan-out. This does not equate temporarily empty native maps with
deleted relationships.
After startup, a known metadata/resolver notification compares the selected source's current
canonical families with its authenticated stored facts before rewriting an equal activation.
That bounded equality check preserves the original source observation and does not scan other
notes. Real body events, changed physical stamps, metadata/resolution changes, damaged families
and new incarnations retain the ordinary repair path.
`recovery.source.metadataComparison` records only the last equality outcome and fixed family
code, so another repair can be distinguished from an equal notification without recording its note.

Full graph publication, including snapshot recovery and progressive cold startup,
uses exact per-source publication receipts to consume the coordinator's covered
startup-create backlog. A newer same-source observation remains queued. A
completed graph with only covered startup bookkeeping can become current without
another whole-vault patch pass. Watch both full-build starts and subsequent
per-file batch sizes when diagnosing prolonged startup work.

The single tracked body-free startup baseline does not consume a snapshot retry
when no foreground task is pending and no file has committed. A compatible stale
candidate also retains that exact receipt during foreground preparation. Its
accounted file commits become bounded read-only repair obligations across private
decoding, rather than discarded graph work. Source closure and normal per-file
repair still precede authority. Unaccounted/reentrant publications and actual
native or policy drift retain the rejection fences and existing single retry.

## Deferred startup

With pre-open preparation disabled and no opened Plex, status is **Waiting for K-Plex to open**
(`deferred`), with readiness false. Passive diagnostics do not enumerate files, hydrate cache data or
admit work. Startup diagnostics include the captured persisted device class, `beforeView` preference
the session’s `mode` and the `admitted` flag. The `index-admitted` timing mark separates deferred time from actual preparation;
source/hydration inactivity watchdogs start only when their existing phase begins.

## Initial-center recovery

A node-only source recovery publication retains existing fenced cached/local
center reads before replacing the global facade. Their native-file, source and
policy guards continue to apply, and they grant no new write authority. A
stationary center must not lose body-only connections while global source
validation is pending, including at an intermediate presentation notification.

Each newly mounted visible Plex checks its initial stationary Markdown center after
three seconds. Progress events do not postpone the check. An incomplete check may
get one check when its local baseline becomes ready and one when the existing
global source owner becomes ready. Already-observed milestones do not repeat;
there are at most three checks and no polling loop. The `local-ready` trigger
does not claim global source or write authority. Navigation, hiding, closing and window retirement fence or cancel
the check. Existing foreground readers and demand owners perform any repair;
the watchdog does not start a full build or write notes.

The existing persisted decision history and both diagnostic exports include
`center-watchdog:*` entries. Their optional `centerCheck` contains the trigger,
outcome, source-readiness flags, active-work flag, before/after coverage and three
five-number count vectors: `presented`, `before` and `after`. Vector order is
parents, children, left friends, right friends, siblings. Counts describe the
display-limited neighborhood before lenses and section expansion. `durationMs`
includes awaited work and is not CPU time or paint latency.

`canonical` denotes the existing current complete-center proof. `local`, `cached`,
`preview` and `missing` describe progressively different read coverage, not write
authority. `repaired` means role counts changed; `repainted` means a presentation
notification was needed; neither alone proves complete coverage. A `checking`
entry without completion can identify work still awaiting its existing owner,
or a completion no longer present in the bounded history. Entries are historical;
use the report's current active-work counters to distinguish those situations.
Counts cannot detect every same-count relationship substitution or explain a host
that has not yet supplied the missing metadata.

No center path, filename, tag, URL, note content or raw error is retained. The
decision history stays capped at 20 entries and protects its latest two
non-healthy center entries from later background traffic. Collection uses the
existing diagnostic storage queue, without a new database schema or settings
writer. After an incomplete startup, use **Copy index diagnostics** or **Report
bug** before restarting again. Repair remains a bounded safeguard, not a claim
that every intermittent startup failure has been eliminated.

## Collection and privacy

Use the reviewed build normally for several hours to a day, then use **Copy index diagnostics** or **Report bug**. Review the copied text before sharing it. Record symptoms, build changes and plugin reloads separately. Copying never uploads a report or resets the capture. Several reports from one session overlap; they are not independent samples. No debug-console setup or profiling is needed.

The `indexingActivity` capture lasts for one plugin lifetime. Reload, process termination and mobile process eviction reset that current recorder; compact checkpoints survive in `indexingHistory` as described above. The separate bounded startup-decision history, including center checks, also uses existing diagnostic storage. Only fixed categories, counts, durations and public build/mode metadata enter the activity recorder. It retains no note/drawing content, paths, names, URLs, property values, custom field names, queries, raw exceptions/stacks or source identities. Existing disclosed theme/plugin metadata remains subject to the existing support-report policy.

The current-session recorder creates no timers, polling, watchers, I/O, network or CPU/heap sampling. Its history wrapper owns only the bounded checkpoint timer and diagnostic metadata operations described above. `processed()`/per-file/parser/link/evidence/IDB loops add no new instrumentation. Coarse pass/phase/invalidation boundaries sample already maintained numeric counters; detailed owner/overlap profiling stays opt-in and separate.

## Interrupted header verification

`index.recovery.source.restartHeaderResumes` counts attempts that deferred at
least one complete, unchanged page of headers until the unseen ranges were
checked. `restartHeadersReused` counts headers whose database reread was avoided.
`restartHeadersDiscarded` counts abandoned entries. Every retained page requires
an unchanged range and a fresh comparison of file identity, coordinates and
native metadata. A change to an input can force a fresh range read. Full
pages share the retry memory budget and use at most one quarter of it. No
header progress is persisted across plugin lifetimes.

When any entries are discarded, `index.recovery.source.restartHeaderDiscards`
attributes each discarded owner slot to one reason. Sum the values to check
`restartHeadersDiscarded`. A slot is one entry in a retained page. A file can
contribute more than once if different attempts each abandon a page containing it.

| Reason | What prevented reuse |
| --- | --- |
| `sequence` | The durable source sequence changed between attempts. Counts include ranges touched by known replacements and all retained ranges when any intervening write is unaccounted for. |
| `projection` | The projection changed between attempts with the same sequence. |
| `connection` | The observer no longer covered the same open database connection. |
| `rootUnavailable` | The required dependency root could not be read. |
| `ineligible`, `noRetry` | The next comparison could not reuse whole pages, or the interrupted work had no eligible retry. |
| `resolver`, `environment` | Link resolution or the interpretation environment invalidated the comparison. |
| `lifecycle` | The comparison was paused or disposed. |
| `nativeMismatch` | A deferred page failed revalidation against the current files or metadata. |
| `proofRejected` | Another verification condition failed, including supersession during an attempt. |

Use the existing root change counts for changes **during** each attempt.
A restart can have zero such changes even if edits in the gaps prevent all
page reuse. Discarding a page alone does not imply a source audit or rebuild.

`restartSequenceContinuations` counts changes between attempts where at least
one range could remain deferred. The same open observer must prove every
intervening sequence and revision through replacements of known owners. Ranges
containing those owners are read again. An unknown write or membership change
cannot use this exception.

When dependency lookups fail, `restartRootFailures` groups them by stage
(`opening` or `closing`) and reason (`Pending`, `Unsaved`, `Superseded`, `Invalid`
or `Other`). `joined` counts pending local writes that were allowed to finish.
This includes an already running deletion retry when a verified folder change
leaves only a bounded set of pending deletions. The reader never starts a flush
or waits for a retry timer. It must still obtain a fresh dependency root.
`repaired` counts selected dependency journals reconciled for a known owner.
`retries` counts single fresh opening lookups after supersession or
after qualifying local work settled. `recovered` counts successful fresh lookups.
Always check `restartOutcome` and the actual inventory passes to determine
whether verification completed without a sweep.

`index.recovery.source.restartOwnersRepeated` counts repeated examinations of native
owners. Obsidian can change metadata in place without replacing a file. K-Plex therefore
reads the current fingerprint and checks the selected header again after a move.
`restartDigestReuses` counts asynchronous checksums avoided on an exact match across
interrupted attempts and a fallback sweep. Each reuse requires a current fingerprint,
the same file and the same selected sequence. A checksum cannot authorize a graph or
cache write. Each short-lived receipt stores the full checksum, the exact UTF-8 input,
the native revision and the selected sequence. Digest entries and metadata retries
share an estimated 2 MiB budget on desktop and 256 KiB on mobile. At most three
quarters can hold digest entries. Completion, cancellation or disposal releases them.

Clean restarts have no extra quiet period. When an attributed file or folder
operation interrupts the checks, the usual one-second quiet period applies. A second
interruption allows two seconds for related changes, a third allows three seconds,
and subsequent interruptions allow four. Each pending retry has a fixed deadline
four seconds after the event that opened it. Further changes cannot extend that
deadline. Foreground reads remain available. A pause resets the sequence, and loss
of resolver attribution restores the ordinary global verification interval.

`index.recovery.source.restartTiming` reports aggregate elapsed milliseconds for
the current plugin lifetime. Each completed attempt contributes one measurement,
including an attempt that lost its captured state. These fields add no IndexedDB rows.

| Fields | Interpretation |
|---|---|
| `attempts`, `interruptedAttempts`, `interruptedMs` | Header attempts that ended, the subset interrupted by a changed scope or a superseded selection, and the time spent on that subset. |
| `totalMs` | Elapsed time in header attempts. It includes `interruptedMs` and divides into the following three parts, subject to rounding. |
| `headerReadMs` | Paged and individual header reads. |
| `headerCreditMs`, `restCreditMs` | Native header wait eligible for pacing credit and shared scheduler credit actually applied at restart checkpoints. The latter can include other work. Neither is additional elapsed time. |
| `dependencyMs` | Dependency root checks, coordinate repairs, pending referrer lookups, changed-owner reconciliation and retirements. |
| `validationMs` | Remaining time in those attempts, including native comparisons, fingerprints, checksums and scheduler waits. |
| `checkpointMs`, `idleMs` | Scheduler waits within validation and the subset spent pacing. Subtract `idleMs` from `checkpointMs` to estimate time yielding to higher priority work. |
| `coalescedEvents` | Additional topology changes after the interrupted inventory has exited and before the pending retry starts. Events while an inventory is still running or unwinding are excluded. |
| `quietMs` | Actual time callers spent waiting for a header retry to start. Joined callers share one wait. |
| `maintenanceMs` | Local source maintenance immediately after the restart checks. |

`quietMs` and `maintenanceMs` fall outside `totalMs`. Initial native resolver waits,
other graph work and any fallback inventory have their own lifetimes. Renderer
suspension or background throttling can lengthen elapsed times. Compare attempt
and owner counts across runs before attributing a delay to extra work.

### Changes between header attempts

The optional `index.recovery.source.restartRangeChanges` counters explain why
an interrupted header comparison could or could not continue across a durable
sequence change. `continued` counts intervals where a bounded record of committed
keys allowed the reader to keep untouched ranges. `insertions`, `retirements`
and `coordinates` count individual operations in those intervals. Each affected
range gets a fresh read. The reader stops at the next retained key boundary,
even when new files shifted the page boundaries. Retained headers still require
native comparison and a final dependency check.

| Counter | Why reuse stopped |
| --- | --- |
| `sequenceGap`, `projectionGap` | A durable source or dependency revision was outside the observed interval. |
| `ownerMissing`, `ownerChanged` | The owner disappeared or its original identity or revision could not be confirmed. |
| `allTouched` | Every remaining range had a changed key. |
| `windowRetired` | Continuous observation of the original connection was lost. |

These are interval counts. Use `restartHeaderDiscards.sequence` for the
number of discarded header slots and `restartHeadersReused` for avoided reads.
No recovery keys or paths are exported or written to a new store.

## Background URL inventory

`index.recovery.url` distinguishes time awaiting cached URL restoration (`restoreMs`) from
the subsequent check of current Markdown owners (`discoveryMs`). These are
recorded when each phase ends. `restored`, `checked`, `reads`, `cacheAvailable`
and `cacheWritesFailed` use the existing URL owner counters. A checked owner
can reuse cached data and require no file read.

Opening a URL while an Eager snapshot is hydrating can start cache replay early.
That replay now shares the background priority of the graph reader until replay
finishes. Foreground navigation still takes precedence. Compare the navigation
and evidence `urlInventoryMs` waits, source readiness and URL completion together.
Sharing the scheduler can advance primary graph readiness and delay URL completion.
On-demand replay and ordinary post-hydration replay keep their original priority.

`restoreTiming` measures the shared cache operation from its own start. It can
begin before a background caller joins it. The counters are independent of
graph readiness. They are collected at existing cursor, owner and publication
boundaries without an additional database query, per-file log or timer.

| Field | How to interpret it |
| --- | --- |
| `elapsedMs`, `pageReads`, `records` | Total shared restore duration on completion, completed cursor pages and records delivered for validation. A terminal page can be empty. |
| `readMs` | Elapsed time in completed page reads, including cursor callbacks, cloning and size checks. |
| `replayMs` | Time validating and applying completed pages, including waits inside owner processing. |
| `priorityMs`, `pacingMs`, `pacingLateMs` | Time waiting for higher-priority work, scheduled rests including late wakes, and the late portion. These can overlap replay. |
| `readCreditMs`, `restCreditMs` | Completed native cursor waits credited by the scheduler and shared credit applied at restore checkpoints. Neither value adds to elapsed time. |
| `flushes`, `flushMs`, `maxFlushMs` | Count, total and longest synchronous URL publication during restoration, up to downstream notification. These intervals can overlap reads, replay or waits. |
| `invalid`, `skipped` | Records rejected by cache validation and valid records skipped due to missing or changed files or new events. |
| `emptyOwners`, `compiledOwners` | Accepted empty records and owners published through the URL graph patch path. A patch can retain a document page without emitting a relationship. |
| `ownersBefore`, `ownersAfter` | Distinct owner map size at the beginning and end of cache restoration. |
| `pathMismatches`, `alreadyPresent` | Current matching records resolving to a different native path, and records whose native owner already existed before processing. These counts can overlap. |
| `liveSkips` | Records skipped to protect live URL processing or a newer owner. The old cursor must not delete or overwrite that owner's saved data. |
| `graphChecks`, `missingSignatures`, `missingSignaturesWithLinks` | Records checked against a hydrated graph, those lacking a matching Markdown signature, and the subset of missing signatures with URL links. These checks do not remove owners. |
| `writerPages` | Nonempty pages entering replay while a complete graph save is admitted. Overlap alone cannot establish storage contention. |

Compare these map sizes with `url.liveOwners` at export and `url.checked` from
the later Markdown enumeration. `url.restored` counts accepted records. The
counts can differ across native events and do not by themselves establish
duplicate database reads. Durations include host scheduling and are not CPU
measurements. None of these diagnostics contain paths, URLs or labels.

When replay encountered missing signatures, `index.recovery.url.ownerCoverage`
can report a sample of up to 64 of those owners after discovery completes.
The prefixes `listed` and `unlisted` refer to membership in the existing
Markdown enumeration. The suffix describes the primary graph page at that path.

| Suffix | Observation |
| --- | --- |
| `Bound` | The page had the same native file. |
| `Unbound` | The page existed without a file. |
| `Missing` | There was no page. |
| `Other` | The page had a different file. |
| `WithLinks` | The URL owner had connections. This overlaps the preceding counts. |

`changed` counts samples that lost stable comparison evidence, including a
replaced owner, a new graph signature or loss of the complete graph. `omitted`
counts misses outside the sample. An unlisted file alone does not establish a
stale cache entry. The comparison uses the current discovery pass and does
not purge records.

The five-second background publication timer stays in effect. During a fast
restore, the reader also checks for at least 8,192 pending paths after a
completed database page. It yields to foreground work and checks the batch
again before publishing. A single owner or page can exceed this threshold.
Foreground edits and the first useful requested URL retain immediate publication.

## Folder recovery

`folderProofFailure` can distinguish a missing, empty or moved origin, an unverified
parent, an occupied destination, a duplicate coordinate or an inconsistent child.
For inconsistent children the suffix distinguishes type, parent, name and path.
If a parent moves first and a verified child still has its exact former path,
K-Plex rechecks that subtree once when native resolution finishes. Compare
`folderRechecks` with `folderRecheckSuccesses` to see how often the paths settled and
the original membership and identities were verified. Zero counts are omitted.
The field reports the latest failed check. An eventual sweep or retirement can replace
an earlier reason. No path, folder name or file identifier is exported.

A move back to the original folder path can qualify for local recovery if the
same native folder, its earlier move and the returning subtree are verified.
A replacement folder, another previously occupied destination or an unresolved
earlier move still requires the ordinary membership checks.

## Deletion and relationship inspection

`index.recovery.deletion` holds fixed-size counters for this plugin lifetime. `fileEvents` and
`folderEvents` count reactive Vault delete notifications. `earlyEvents` still had the same
occupant and `replacedEvents` already had a different occupant. `previewFolders` counts
folder cleanups scoped to displayed or explicitly prepared endpoints before full recovery.
`retiredPairs` counts invalidated physical pair reads, even when the remaining note supplies
an independent declaration. `evidenceMismatches` counts inspector disagreement episodes,
including those unrelated to deletion.

`maxPublicationMs` is the longest observed elapsed time from confirmed cleanup admission
to synchronous graph notification, including any intervening folder batches. It excludes
time before absence was confirmed, later asynchronous evidence acquisition and browser paint.
These aggregates do not identify a file, prove a visible delay or cause any additional writes.

For confirmed folder deletions, `history`, `pendingPreview` and `root` count affected
canvases that selected an available history node, a surviving file awaiting its own
preview, or the vault root. `superseded` counts attempts rejected because a native
identity or navigation intent took precedence. `maxRedirectMs` measures the longest
interval from confirmed folder removal to synchronous selection on a canvas. It excludes
preview acquisition, React commit and paint. These outcomes count canvases, so their
sum can differ from the number of folder events.

## Retention and interpretation

The current recorder uses one fixed 1,024-cell Float64 store (8,192 backing bytes), eight Uint32 totals, fixed tokens/scalars and static dictionaries. The backing size is not its complete retained-memory cost; container/dictionary/clock overhead must be measured. Its current-session additional-state target remains 32 KiB. Separately, rolling history retains at most the decoded bounded session summaries plus one pending/latest checkpoint; the 96 KiB storage limit is an encoded-byte bound, not a JavaScript heap measurement.

- 25 hourly slots retain the previous full 24 hours plus the current partial hour. Slots rotate only on real coarse activity. Explicit copy projects the relevant window without mutating it; long idle jumps visit at most 25 slots.
- Lifetime totals, first-observed startup milestones, two active pass rows, 16 recent completed rows and a separate last-global-pass explanation survive local churn. Old detail rotates; lifetime totals do not. Two active-detail slots are a real cap: overflow increments omissions and makes outcome coverage explicitly capacity-limited.
- Start counts belong to the start hour. Outcomes and whole-interval counter observations belong entirely to the completion hour. No work is prorated across hours. Passes and lanes may overlap: their counter deltas and elapsed times are **not exclusive work or CPU** and must not be summed as such.
- A visit/check is not a unique note. Unknown/reset/absent counters become null, not zero. Saturation at `2^32 - 1` sets an explicit flag; it never wraps. These summaries do not measure physical storage bytes, CPU, energy, exclusive waits or paint.
- Monotonic session-relative milliseconds establish order. Detected clock rollback clamps ordering; long observed gaps are recorded without claiming suspend or continuous execution. Zero observations in an hour do not prove continuous idle or zero CPU.
- The current activity object is at most 8 KiB; the complete copied report remains at most 48 KiB including the Markdown wrapper. At activity capture, oldest recent detail is omitted first, then phase aggregate detail, then oldest displayed hour rows if necessary. Explicit omission counters preserve interpretation. Core totals, startup and last-global explanation remain. Recorder state is not truncated by copying.

## Shared field dictionary

Both exports receive the same owned `indexingActivity` object and shared projection. Eight fixed weak admission slots admit only the eight latest deeply frozen captures constructed by this module, without strongly retaining those report objects. Both synchronous export paths use the same fresh capture. Older captures become unavailable; this is a copy-boundary safety check, not persistent authority. Unknown objects, getters, proxies and `toJSON` cannot become a diagnostic input. JSON roundtrips do not preserve that internal brand. No persisted trust format is introduced.

`columns` supplies fixed public dictionaries and column order for numeric rows. Categories are fixed ordinal values, not vault IDs. Every row below resets with the plugin lifetime; no user-supplied keys are retained.

The legacy detailed `on-demand-center-patched` marker occurs inside a per-file patch loop and is deliberately excluded from default capture. Its default milestone remains null. Requested-scope publication supplies the coarse semantic-readiness boundary instead.

| Field | Owner, unit and aggregation | Limits/privacy/interpretation |
| --- | --- | --- |
| `schemaVersion`, `captureVersion` | Recorder/projection public integer versions | Unknown external objects/versions are unavailable. |
| `status`, `ageMs`, `windowStartMs` | Recorder lifecycle and injected monotonic clock, milliseconds | Session-relative; no wall clock or persistent session/vault ID. |
| `clock`, `clockRegressions`, `longObservationGaps` | Recorder coarse-boundary clock observations | Gaps are not proof of sleep, CPU or continuous coverage. |
| `saturated`, `outcomeCoverage` | Fixed recorder capacity/counter guards | Capacity-limited outcomes are incomplete observations, not successful zero work. |
| `totals` | Starts and complete/incomplete/cancelled/failed/superseded outcomes; coarse cause and unrecognized-category counts | Fixed counters; starts include work whose detail could not fit; omitted outcomes are disclosed. |
| `causes`, `pendingCause` | Fixed reason histogram plus first/coalesced cause mask since pass admission | Triggering observations, not a proven root cause. Unknown values increment a finite unknown category. |
| `milestones` | First actually observed known startup boundary, milliseconds after construction | Remains after readiness; absent milestones are null. No synthetic time-to-idle. |
| `phases` | Source/hydration lanes: current phase/open elapsed, transition counts, closed elapsed sums/maxima | Existing finite phase vocabulary; close on actual pass termination; elapsed includes awaits and lanes overlap. |
| `hours` | Hour index; local/global/unknown starts, completed/cancelled/incomplete-or-failed observations; source check/read/parse and build/save interval deltas | Fixed 25 rows; completion-time deltas are nonexclusive. No inferred per-hour CPU. |
| `recent`, `active`, `lastGlobal` | Kind/scope/start/elapsed/outcome/first cause/selection reason/coalesced mask; nine source and five session-work interval deltas; flags | 16 / 2 / 1 bounded rows. Last global is independent of local churn. Active rows have no fabricated outcome. |
| Source work columns | Acquisition's existing `checked`, `reusedBodies`, `legacyBodies`, `vaultReads`, `parses`, `repaired`, `resolutionRefreshes`, `pendingMetadata`, `failures` | Counter deltas across pass intervals; no identity sets or parallel per-file counters. |
| Session work columns | StartupDiagnostics' existing source inventory/full build/node catalog starts and activated complete/checkpoint saves | Saves count activation, not an attempted write. Lifetime owners remain authoritative. |
| `settings` | Actual session indexing mode, actual URL strategy, live pacing mode | Build identity is canonical at `plugin.buildId`, and separately retained in each historical session. Pending preferences remain separate from actual strategy; no runtime bundle hash or private label. Missing facts are null. |
| `current` | Already retained pending/source/hydration/semantic/build-blocked, persistence and scheduler scalar counts, plus current existing work counters | Read only on explicit capture through passive owners. Unsupported facts remain null; ready does not mean no background work. |
| `omitted` | Rotated/capacity/report-recent/report-phase/report-hour/expired-hour counts | Copy omissions and retained-state expiry are distinct; copying never erases history. |
| `work`, `duration`, `hoursBasis`, `columns` | Fixed public interpretation strings and dictionaries | No arbitrary labels, coercions, schema keys or private values. |

### Current health column owners

`ACTIVITY_CURRENT_COLUMNS` is the one ordering authority. The first 14 columns retain the initial
schema prefix; nine source counters and five session-work counters follow. The appended health
columns add no continuously maintained counters: explicit copy reads existing sizes, flags and
lifetime totals only. `StartupDiagnostics.captureActivity()` fills its own five session counters
by dictionary name; the index leaves those slots null. Missing facts remain null.

| Columns | Existing O(1) owner/fact | Interpretation |
| --- | --- | --- |
| `pendingKnown`, `knownImpactTasks`, `sourceActive` | Source acquisition's pending-known set size, impact-task count and inventory-promise flag | Pending-known owners can remain dormant in On-demand mode; this is not proof of active CPU work. |
| `hydrationActive`, `semanticActive`, `buildBlocked` | Hydration task flag, semantic-preparation task map size and build-blocked demand map size | `semanticActive` and `scopeTasks` intentionally expose the same existing task count under the stable prefix and appended health name. No scope validation/iteration occurs. |
| `repoWrites`, `repoDeleteTask` | Repository admitted writer-lane map size and delete-task flag | A lane can await storage or hold a pending replacement; neither value measures transactions or physical I/O. |
| `cacheWrites`, `cacheWriterActive` | Queued-body map size and existing body-writer flag | The ordinary queue retains in-flight batches until commit; no new writer/flush is started. |
| `schedulerMutation`, `schedulerCurrent`, `schedulerVisible`, `schedulerUrl`, `schedulerBackground`, `schedulerWaiting` | Existing scheduler aggregate lane counts/waiter size | Awaited/paced work is included; no CPU, idle or exclusive-wait claim. |
| `demandedCenters`, `scopeTasks`, `onDemandTasks`, `gateTasks` | Demand-count, semantic-preparation, On-demand and gate-task map sizes | Counts only, without paths, map iteration or acquisition. |
| `handoverStarts`, `handoverCompletions`, `handoverFailures` | Existing local-read handover lifetime totals | Starts need not equal completions while work is pending. |
| `semanticRequested`, `semanticPrepared`, `semanticPublished`, `semanticCancelled`, `semanticPendingObservations` | Existing semantic-preparation lifetime totals | Pending observations are cumulative admissions, not the current pending-task count. |
| `fullBuildAdmissions` | Existing GraphIndex full-build admission total | Includes progressive and private rebuilds; distinct from `fullBuildStarts`, which counts the complete GraphBuilder compiler entry. |
| `urlActive`, `urlProcessed`, `urlTotal` | Existing independent URL progress/task/publication scalars | URL work is not local semantic readiness; actual URL strategy is currently background even if a pending preference differs. |

The report uses the index's constructor-captured Eager/On-demand strategy, not a pending setting.
Pacing comes from the live scheduler. These passive getters never read a file/revision, enumerate
the vault, open storage, drain queues, compute status, freeze startup diagnostics or schedule work.

## Illustrative long-session readings

The examples below explain schema 1; they are **not measured native reports**. The selected-field
JSON fragment is incomplete for readability, not an alternative schema or an import format. Decode
all numeric rows using their own exported `columns` dictionaries; do not assume that ordinal values
are names or source identities. [The recorder tests](../tests/indexing-activity.test.mjs) remain the
executable authority for the accelerated scenarios.

Consider their serial fixture: a global `host-inventory` pass starts at 0 ms and completes at
500 ms after observing 88 checks. Its `firstCause` is `uncovered-non-file`, while its
`selectionReason` is `unscoped-resolved`. Then one local `local-maintenance` pass runs at each
hour from 1 through 24, lasting 25 ms and observing two checks, one fresh read and one parse.
There are no overlapping passes in this illustration. The two-hour row below is an intermediate
reading of that same schedule; the existing test directly asserts the 24/48-hour boundaries.

| Selected reading | At 2 h + 25 ms | At 24 h + 25 ms | At 48 h, with no activity since hour 24 |
| --- | --- | --- | --- |
| `ageMs` | 7,200,025 | 86,400,025 | 172,800,000 |
| `windowStartMs` | 0 | 0 | 86,400,000 |
| `totals`: `starts` / `complete` | 3 / 3 | 25 / 25 | 25 / 25 |
| Hour indices in `hours` before byte-budget omissions | 0 through 2 | 0 through 24 | 24 through 48 |
| `recent` rows / `omitted.rotated` | 3 / 0 | 16 / 9 | 16 / 9 |
| `omitted.oldHours` | 0 | 0 | 24 |
| `lastGlobal`: `startMs` / `checked` | 0 / 88 | 0 / 88 | 0 / 88 |

At the 24-hour boundary, selected fields would read:

```json
{
  "schemaVersion": 1,
  "captureVersion": 1,
  "ageMs": 86400025,
  "windowStartMs": 0,
  "outcomeCoverage": "complete",
  "totals": [25, 25, 0, 0, 0, 0, 25, 0],
  "omitted": { "rotated": 9, "capacity": 0, "oldHours": 0 }
}
```

The totals row decodes as 25 starts, 25 complete outcomes and 25 cause observations; the other
outcomes and unrecognized-category count are zero. This says nothing about CPU or storage bytes.
In an overlapping workload, adding pass-level reads or elapsed times would count shared intervals
more than once. A native capture's `current` queue/task fields describe the copy instant separately
from cumulative totals; dormant `pendingKnown` entries alone do not establish active work.

At 48 hours, startup's `strict-ready` milestone remains 500 ms and `lastGlobal` still explains the
old global pass, even though hour 0 is outside the displayed window and its pass has left `recent`.
It does **not** indicate a new global rebuild or identify a proven root cause. Copying alone leaves
`longObservationGaps` unchanged at zero in this fixture; the next actual coarse activity records
the observed long gap. Empty hour rows do not establish continuous idle, sleep or zero CPU.

Treat these other states explicitly:

- If a sampled counter falls from 10 to 0 during a pass, that pass's `checked` delta is `null`
  and its `flags` column records the counter reset. It is not ten negative checks or zero work.
- If more than two passes overlap, `omitted.capacity` increases and `outcomeCoverage` becomes
  `capacity-limited`. Recorded outcomes are incomplete observations, even after those passes end.
- `omitted.rotated` describes completed-pass ring eviction. `omitted.reportRecent`,
  `omitted.reportPhaseLanes` and `omitted.reportHours` describe copy-size omissions, which do
  not alter retained history. Neither category resets lifetime totals or `lastGlobal`.
- Reloading K-Plex starts a fresh current lifetime: totals restart, current pass rows disappear
  and `lastGlobal` is initially `null`. Compact previous-session summaries remain separately
  available in `indexingHistory`; they never merge with the new lifetime's counters. Do not
  subtract current-session counters across a reload or treat historical totals as current work.

## Validation gates

Accelerated 24/48-hour tests cover retention, rollover, idle gaps, overlap, cancellation, privacy,
saturation, disposal and event storms. They do not establish 24 hours of real-device use. A real
120.34-minute Windows On-demand session now passes five natural edit/drain/capture checkpoints,
240 foreground samples and 235 unchanged-idle controls. A temporary test-owned display-awake
lease prevents the existing host timeout and is released during cleanup; failed focus controls
remain preserved. The aged-session actual Settings/main/popout report lane also passes.
Independent amplified overhead measurements remain separate from native timing observations.
Actual 24-hour, macOS and physical-mobile acceptance remain unrun. Folder-wave resource gains
cannot pay for diagnostic overhead. See [the PR validation report](validation/local-folder-diagnostics-174-2026-10-17.md)
for measured results, exact conditions and remaining platform checks.
