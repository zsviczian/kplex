# K-Plex architecture

This records the boundary being built by the [refactor plan](../Refactor%20plan.md). E00 adds the first production presentation seam under `src/core/contracts/`, `src/core/plex/` and `src/adapters/obsidian/`; the graph, indexing, lens and most UI runtime still live in the legacy paths. A passing architecture check proves only the migrated roots and their reachable imports are host-clean, not that the remaining graph or UI is host-independent.

```mermaid
flowchart TB
  main["Obsidian main.ts / composition"] --> host["adapters/obsidian"]
  main --> app["application"]
  main --> features["ui/features"]
  host --> app
  host --> graph["core/graph"]
  features --> app
  features --> plex["core/plex"]
  features --> components["ui/components"]
  app --> plex
  app --> graph
  plex --> graph
  graph --> contracts["core/contracts"]
  parser["core/parser"] --> contracts
  features --> lang["lang"]
  host --> lang
```

Arrows mean **may import**, not call direction. A capability interface belongs in the lowest layer that needs it. For example, an application navigation port is defined by application code and implemented by the Obsidian adapter; application code does not import that adapter. React feature content may use a graph read contract but may not classify relationships again. Portable components may use React and standard DOM APIs but not Obsidian, domain policy or plugin state.

| Layer | Owns | May depend on |
| --- | --- | --- |
| `src/lang/` | English source catalog and host-free typed lookup/formatting | Lang only |
| `src/core/contracts/` | Small shared host-free values when actually needed | Itself |
| `src/core/parser/` | Plain Markdown/property grammar, parser DTOs and injected cooperative parsing | Parser and contracts |
| `src/core/graph/` | Identities, evidence, source compilation, relationship meaning, queries | Graph and contracts |
| `src/core/plex/` | Projection policy, predicates, pure layout strategies and semantic-to-physical gate mapping | Plex, graph and contracts |
| `src/application/` | Use cases, revisions, intent coordination and narrow host ports | Application and core |
| `src/ui/components/` | Domain-independent React interaction mechanics | Components, React and ReactDOM |
| `src/ui/features/` | Portable feature presentation | Features, components, application, core, lang, React and ReactDOM |
| `src/adapters/obsidian/` | Vault/source collection, writes, storage, native shells and lifecycle binding | Other layers, lang and Obsidian |
| `src/main.ts` | Plugin lifecycle and composition | Other layers and Obsidian |

## Publication reader

The Obsidian adapter selects and renders material from the vault. The
application packages it as publication data, an HTML shell, and assets. The
[K-Plex Web project](https://github.com/zsviczian/kplex-web) owns the separate
browser entry points and interprets those files without Obsidian.

The [shared source inventory](../packages/web-shared/README.md) lists the
portable modules and styles the browser build stages from this repository.
Standalone reader releases pin the K-Plex Git revision. The plugin
pins a reader revision for integration and builds it against the current
plugin source. Both builds retain the same publication format and public
runtime-pack paths. Browser-only startup and Sidecar code live in the reader
repository.

## Internal Plex view policies

Ontology descriptions remain settings-owned vocabulary metadata. The pure
`core/contracts/ontologyReadModel` projects decoded assignments, exact physical
names, reciprocal fields and optional descriptions together with caller-supplied
discovery facts. It has no discovery/index/source capability. Description-only
edits use the existing serialized ontology writer and presentation notification;
they are deliberately absent from semantic signatures and graph settings policy,
so wording never requests semantic preparation or source recovery.

`core/plex/views/` contains host-free projection/layout definitions and the static
registry. Classic's ordered neighbourhood/sibling policy and measured geometry
have one implementation; retained host APIs delegate to it. The second-order
sibling area follows every displayed direct neighbor's real relationships;
expanded child occurrences take display precedence. Optional cached incidence
remains owner-count bounded and cannot delay direct-center authority. `ui/plexViews/`
binds admitted canonical pages, lazy styles/counts and existing sections through
narrow host reads. Definitions receive revision-scoped DTOs, finite preferences
and measurements; they cannot access the plugin, GraphIndex, Vault or native leaves.

`application/PlexViewSession` owns per-document view choice, bounded restoration
and exact outgoing-resource disposal. `KplexDocumentSession` retains native
workspace/editor/Sidecar ownership. Shared actions additionally fence view
revision; occurrence IDs remain separate from canonical endpoints. The shared
renderer accepts explicit areas, physical ports and entry/editor/frame anchors. Compass and Facets retain the existing single attention-following native editor. Accepted Mind Map uses the shared capacity-one occurrence host; it does not introduce a second editor implementation or authorize simultaneous editors. Both off-origin framing and rooted/manual/restored camera guards remain part of the shared host.
For a rooted hierarchy whose primary action centers a node, App joins the shared native save/close preflight before accepting the latest destination. A root editor transfers its mode and dimensions through one transient presentation intent; PlexGraph reopens it only after the new root occurrence and exact native file are admitted. An independent branch editor is saved without being promoted to the center. Folding remains a separate action and refuses to hide a live editor. Failed saves preserve the original buffer, root and attention.
The graph's read-only pending-transition port also covers the interval after native close and before root admission. Onward navigation joins that same saved intent. A navigation phase prevents synchronous root notifications from admitting an obsolete target; a rejected onward request retains the current valid intent, while stale views, unsupported destinations and newer explicit editors retain their existing rejection guards.
Production definitions are Compass (`classic`), Mind Map (`mindmap`) and Facets (`wuxing`, retaining its stored identity). Facets presets reuse cached-property availability, the shared predicate/lens owner, measured badges/colors, explicit native assignment actions and input-transparent model decorations. Pure policy never writes note metadata or classifies a phase-derived model guide as canonical evidence. Corpus scoring, arbitrary multihop demand
and compact large-map rendering require explicit follow-up capabilities. The [API reference](CANVAS_VIEW_API.md) and [developer guide](CANVAS_VIEW_DEVELOPER_GUIDE.md) identify the current public entries and executable examples.
See [the implemented contract and capability matrix](PLEX_VIEW_PLUGINS.md#16-implemented-boundary-and-capability-matrix).
This scoped feature does not resume C15–C26 or retire compatibility facades.

`core/plex/views/configuration.ts` validates finite versioned type settings separately
from session state. `ui/plexViews/settingsContributions.ts` composes native declarative
pages under **Canvas behavior → Views**, with Compass's legacy controls retaining
their flat/profile/color owners. New namespace writes share the existing serialized
settings writer; incoming changes merge supported fields without replacing unrelated
view configuration. Unknown/future payloads remain inert and preserved.

The native **Canvas view** select is part of **Views and lenses**. It captures the
opening session, subscribes to its successful selection, rechecks editor/lifetime
guards and leaves the panel/draft mounted across compatible transitions. The existing
registry supplies production options; disabled Compass remains visible when alone.
Same-scope selection and new type configuration do not acquire or rebuild sources. Shared controlled condition rows serve lenses and native Facets rule drafts; availability-aware evaluation explicitly distinguishes current/candidate properties and unknown inputs without changing legacy boolean matching.

Optional section snapshots adapt the existing explicit `SectionExpansion` owner for one source revision. Ordinary shared node measurement/tree/fold rendering and validated physical source anchors retain canonical note/occurrence/evidence identities. `sectionSource` selects attention (Compass/compatibility) or the pinned layout root (Mind Map); unsupported Facets hides/refuses section controls. Central source editors exclude their own outline, while another bound editor retains its document and lifetime. Structural heading rows remain separate from canonical hierarchy branches. Non-Classic conformance and Mind Map integration have separate tests and exact-source native acceptance.

## Trusted public API and CLI

PR #240 composes a versioned local automation API without resuming C15–C26. Its
[reference](PUBLIC_API.md), [CLI guide](CLI.md) and [original brief](proposals/PUBLIC_API_CLI_V1.md)
distinguish implemented contracts from platform acceptance. Complete repository verification and
exact-build Windows native validation pass; remaining environment limits are recorded in the
[validation report](validation/public-api-cli-240-2026-10-30.md).

`application/PublicApi` owns detached envelopes, bounded operation arguments, revision/coherence
checks and read-only use cases. `publicApi/createPublicApi` composes existing plugin/index/native
capabilities once settings are loaded, independently of graph admission. Configuration revisions
observe a fixed inventory of immutable settings owners; they do not traverse the vault or copy
the settings model. Submitted settings writes also retire prior configurations before queueing,
including legacy same-reference and A-to-B-to-A edits. Completion reads never submit writes.
`core/contracts/ontologyCompletion` owns literal trigger matching, physical role selection and
inverse-aware filtering shared by `editor/OntologySuggester` and the settings-only public port.
The native editor retains bold/trailing-space insertion; HTML consumers own their DOM/caret policy.
The pure ontology read projection from PR #239 supplies physical names,
roles, inverse partners, authored descriptions and configured/discovered state before hydration.

`adapters/obsidian/publicApiGraph` delegates to passive bounded `GraphIndex` readers over existing
published node/search/relation/evidence owners. It owns no acquisition, scheduler, cache or
classifier. Whole-graph certificates, local requested coverage, search vocabulary and cached
previews remain distinct. `publicApiGraphql` lazily constructs the genuine GraphQL.js schema;
synchronous resolvers consume the same application reads under token, depth, expanded-selection,
work, variable and output budgets. Default and introspection resolvers share execution metering.
There are no GraphQL mutations, subscriptions or network listeners. Its retained legal-comment
block carries GraphQL.js's installed MIT notice into the bundled release.

PR267 adds explicit asynchronous ontology inspection beside those passive reads.
`OntologyUsagePager` owns finite expiring cursor leases over `NeutralSourceRepository`'s existing
postings; it never recollects an entire result or acquires missing facts. Internal snapshot guards
observe in-process overlay/activation epochs and the durable sequence, including pending-only
continuations. The same selected metadata membership reader serves the native usage dialog.
An optional manifest budget rejects exceptional/legacy families before decoding; existing readers
retain their compatibility behavior. Existing protected-reader lease bookkeeping remains intact.
`ontologyOccurrences` reads one explicit saved file through Vault and projects canonical parser
key-token hooks on demand, with metadata/value retention disabled. Indexed records, worker DTOs
and historical evidence-coordinate semantics remain unchanged; logical YAML keys never become
fabricated replacement ranges. The native buffer owner covers workspace and embedded editors.

`PublicApiOntologyConfiguration` and the pure `ontologyBatch` planner reuse native ontology
validation and the established queued/reconciled writer. No second settings queue or note writer
is introduced. Whole-batch previews are finite, detached, expiring and single-use; local submitted
and incoming owners plus endpoint comparisons guard acceptance inside that queue. Readback is
bounded to reviewed endpoints and cannot erase a durable-save receipt. Shared substring/fuzzy
matching adds own descriptions after physical/partner names without reading sources or changing
canonical insertion. This feature does not resume paused structural refactoring.

`application/PublicCanvasRegistry` leases existing native document-session identities; App owns
fresh committed metadata/action callbacks, and PlexGraph publishes committed scene readers.
`ui/publicCanvasScene` only projects supplied geometry/filter/viewport facts on explicit read;
it never runs layout, relation classification, DOM measurement or source work. Snapshot
semantic/source/configuration stamps identify the render frame independently of the envelope's
current revisions. Stale/pending frames cannot certify complete coverage. Camera DOM-transform
commits advance the same canvas coordinate; motion/paint remain separate observations. Canonical
nodes, visual occurrences, filter inclusion, viewport intersection and decorative guides stay
explicitly separate. Navigation/view/preset actions delegate to the captured existing native
preflight/session/contribution owners and report accepted versus observed completion.

`application/PublicApiConfiguration` wraps the canonical portable package validator, exporter,
planner, installed-capacity preview and queued writer. It retains at most sixteen session-scoped,
five-minute one-shot reviews, captures original remote/appearance owners including A→B→A changes,
and requires explicit apply confirmation. Imported lenses remain disabled; no canvas selection or
note write is granted. Readback or display-refresh failure after durable acceptance remains a
saved receipt. Unload disposes configuration reviews and host ports, canvas registrations, service
ports and lazy GraphQL schema before index teardown; old public handles cannot retain the retired
plugin/index/native surfaces.

`application/PublicApiSettingsConfiguration` owns the bounded settings pages and expiring
configuration reviews. `configurationEdits` prepares finite settings patches using the
canonical ontology, palette, lens, theme and pin contracts. Mixed batches enter the existing
appearance/settings writer once. The queued writer checks reviewed owners after incoming
settings reconciliation and uses the existing policy classifier for invalidation. The public
receipt verifies only reviewed values against native stored data and current live settings.

Style inspection reads one committed node occurrence or connector through the same canvas
registration. `ui/publicCanvasStyle` explains the standard, ontology, tag, note-type and lens
layers used by that render. The renderer captures matching lens sources during its existing
merge. Inspection projects the selected trace on demand and performs no additional predicate
evaluation, source acquisition or indexing.

Merged PR #237 supplies the shared `ui/export/captureMindMapMarkdown` and portable
`core/plex/export/mindMapMarkdown` owners. Public `exportMarkdown` captures the exact committed
Mind Map scene/filter lifetime and invokes those same services for whole-map or exact-occurrence
subtree output. It returns formatter bytes/warnings with canvas identity/revision, without
clipboard, save, source acquisition, branch expansion or a second layout/traversal engine. Current
filters/folds constrain scope; offscreen constructed rows remain eligible. The public output cap
still applies. The native image exporter is integrated through merged PR #239; public API image export remains deferred.
This API introduces no image capture engine. Validation history and platform limits are recorded in the
[API validation report](validation/public-api-window-240-2026-10-31.md).

## Action dispatch boundary

The action-manager feature extends the accepted C14 boundaries without resuming structural C15–C26 work. `src/core/plex/actions.ts` owns finite stable IDs, immutable metadata and discriminated request/target/outcome values. `actionPreferences.ts` owns bounded workflow preferences, legacy binding migration and compiled chord/context matching. Neither module acquires host state or executable behavior from persisted data.

`src/application/ActionManager.ts` resolves bounded synchronous snapshots from generation-scoped surface registrations and narrow host context ports. `check()` is pure; `prepare()` captures intent and accepts synchronously before a keyboard event is consumed. Its one-run preparation and session guards own temporary dispatch exclusivity. Execution refreshes capability facts while retaining the captured target and invocation snapshot. Existing writers still revalidate native file/evidence identity at their own persistence boundaries.

`src/adapters/obsidian/actionCommands.ts` reconciles desired publication with actual public-API registrations using stable local IDs, preserves ordinary/editor callback kinds and releases short-lived editor invocation tokens. `actionNode.ts` maps exact semantic references and opaque native-file incarnation tokens without retaining a path-to-file identity index. Main/settings compose these adapters, persist workflow preferences serially and notify action presentation independently of semantic publication.

`src/ui/ActionSettingsController.ts` contributes native declarative definitions for every catalog action plus a custom-rendered filter header using public Obsidian components. Definition metadata remains available to global Settings search even when local name/chord/assignment filters hide original page rows. Render cleanup owns exact row/header listeners, the preference subscription and transient shortcut recorder; native Back, search navigation, tab hide and plugin unload retire those owners independently. The typed window-migration hook rebinds global-search listeners when Obsidian moves detached page content into its Settings window; structural DOM guards accept adopted nodes that retain their creating realm. Workflow edits use the existing serialized preference save and command/matcher installation. Retry rebases the exact operation on fresh saved preferences; unsupported future schemas are read-only. The main settings gear navigates to the plugin root; the named configure action uses a guarded native page-path bridge with root/page-link fallback. There is no separate configuration modal.

Published commands associate with the graph-focused surface in the owning window, then the active main or sidebar K-Plex leaf, its active Sidecar, or the recent leaf. Native `getMostRecentLeaf()` excludes sidebars, so it cannot alone identify a sidebar's target while the command palette owns focus. Add relationship commands capture the accepted center of the associated canvas. They are unavailable while that canvas awaits a native follow target. Commands invoked without a native canvas association can use shared attention. Selected actions retain the resolved occurrence.

App and PlexGraph supply fresh-ref implementation/snapshot ports and retain selection, projection, camera, history and native workspace ownership. The focused-region keyboard adapter shares one synchronous acceptance path across concrete native Scope registrations and root-local DOM delivery; native widgets, editors and modal session protocols keep their input ownership. Composer sessions retain captured native endpoint identity and distinguish saved publication, saved-pending and recoverable partial creation. These boundaries create no second graph store, history engine, mutation scheduler or relationship classifier.

Adding a relationship to a newly created physical file is an additive native frontmatter write. It checks the captured file identities inside `FileManager.processFrontMatter`, preserves existing property values and template metadata, and does not require canonical pair readiness or read the parent drawing body. Its `saved-pending` result means the property is committed while ordinary metadata/source reconciliation catches up; the composer can complete Return, Create another or Open for editing immediately. It does not grant semantic write authority to stale evidence. General relinking and provenance-sensitive removal retain their existing canonical-pair requirements.

The keyboard adapter installs a committed preference matcher and native bindings synchronously, separately from React hint rerendering and surface registration. Concrete keys exist only for the current actual focus region, and an owning-document focus lease prevents background popouts from acquiring the globally active native keymap. Native Scope stops after a matching concrete callback even when it returns undefined; `src/adapters/obsidian/actionScope.ts` therefore feature-detects the reviewed unofficial parent `handleKey(KeyboardEvent, KeymapInfo)` boundary. Only a declined native callback delegates to the exact captured parent, with the original event/context and receiver. A separate event WeakSet prevents DOM redelivery; accepted parent false is consumed, unhandled undefined remains unconsumed, and retired scopes cannot forward. Concrete actions take priority. The later typing-selection workflow adds graph-only key-null fallbacks for exactly empty/Shift modifier masks; declined events use the same exact parent bridge. There is no all-modifier graph capture, synthesized production input or global command/hotkey lookup. Primary release declarations and the native inspection are retained in the action validation report. Explicit graph focus reveals its captured native surface before focusing, with a post-reveal generation fence. Editor focus uses an exact-mount native adapter: the current native view receives its public focus request, while the companion drawing uses its existing focusable canvas root. Completion requires visible native content to own DOM focus; a hidden title or nonfocusable wrapper cannot report success. Mount migration, background documents and controller disposal retire the focus capability. The embedded-leaf adapter reconciles exact live-mount focus at owning-document bubble phase, after native ancestor WorkspaceLeaf handlers; it preserves the existing desktop versus sidebar/mobile activation policy, changes no Scope, and removes its listener before disposal.

Native `SuggestModal.selectSuggestion()` closes before calling `onChooseSuggestion()`. The action menu and finite target picker capture a still-live choice before delegating to that public native method, preserve native modifier bookkeeping, and execute only after their original session releases. Cancellation, duplicate choice and retired callbacks remain inert.

The compatibility inventory and retained operation owners are recorded in [ACTION_INVENTORY.md](ACTION_INVENTORY.md). Portable tests and dependency checks complement the separate exact-build native acceptance lane; neither static typing nor DOM tests establish native Scope ordering, command hotkey retention or physical-device behavior.

The checker walks static imports and re-exports, type-only imports, literal `import()` types, literal dynamic imports and `require()` calls, resolving aliases through `tsconfig.json`. It rejects unresolved/nonliteral loading, forbidden host imports/globals, Obsidian DOM helper calls and wrong-direction edges in migrated layers. A portable root cannot import an unmigrated legacy file: migrate or introduce a narrow host-free contract first. Adapter-to-core imports are allowed. New layer cycles fail. The real `npm run build` remains necessary for full TypeScript and Obsidian-type validation; the checker does not prove runtime portability, behavior or a working second host.

No grandfathered migrated edges exist. E00 contributes four migrated production roots: the host-free presentation contract, pure routing/profile policy, pure Obsidian fact classifier and Obsidian presentation adapter. Legacy `src/index/`, `src/lens/`, most of `src/ui/` and `src/settings.ts` still have Obsidian coupling. `src/ui/viewProfile.ts` is a compatibility facade over the migrated profile selector and is intended to retire with the remaining migration facades at C25. C03–C05 migrate UI mechanics; C08–C20 migrate graph, application and Plex contracts; C21–C24 move intent and host shells. Record any temporary exact-edge exception with its reason and retirement checkpoint before adding it; the current checker has no such exception mechanism.

| New feature | First owner and check |
| --- | --- |
| Relationship source or ontology rule | Obsidian adapter collects facts; graph compiler/resolver owns meaning and evidence. Compare canonical declarations and decisions. |
| Shared URL referrers | Source records preserve each declaring note for one URL identity; graph read contracts retain all relationships. Showing multiple referrers around a centered URL is [feature request #26](https://github.com/zsviczian/kplex/issues/26), outside refactor scope. |
| Search or lens operator | Graph read/query or Plex predicate contract; preserve ranking/filter ordering and lazy property reads. |
| Condensed, expanded, rotated or mindmap view | Projection policy decides included semantic nodes; layout strategy maps roles to positions/gates. Mode changes must not rebuild graph semantics. |
| Toolbar action or modal | Portable component/feature for reusable interaction, application intent for action, native shell for Obsidian workspace or Vault effects. |
| Device-dependent action or shortcut hint | Host adapter supplies device/input/OS facts and available actions; portable presentation selects applicable affordances and formats catalog copy from the actual shortcut. |
| Another PKM host | A new adapter implements existing narrow ports and supplies normalized facts; no host-specific parsing of opaque core IDs. |

The localization boundary now has an English source catalog and typed translator under `src/lang/`. `src/adapters/obsidian/localization.ts` reads the host language with Obsidian's typed `getLanguage()` export and constructs the translator; missing locales/keys fall back to English. Portable feature presentation can receive/use the translator without importing Obsidian. Core graph semantics do not import UI translations. L00 established representative production copy; L01 migrates legacy copy and enforces known presentation sinks, with dynamic labels/parameters still subject to source review. Console diagnostics remain English. Bundled presentation catalogs now cover German, French, Spanish, Dutch, Japanese, Simplified Chinese (`zh-CN`), Traditional Chinese (`zh-TW`) and Russian while retaining English as the source/fallback catalog.

English remains readable in the CommonJS bundle. The production build embeds the
other catalogs as independently compressed JSON data. Each factory decodes its
data only when its locale is requested, and the translator caches the validated
selection. The production build supplies the browser decoder through esbuild.

The environment boundary is established by E00. `src/core/contracts/presentationEnvironment.ts` defines host-free device, key-convention, input-mode and host-action facts; `src/core/plex/viewPresentation.ts` owns pure command/routing decisions and the explicit `phone` → persisted `mobile` layout-key mapping. `src/adapters/obsidian/presentationEnvironmentFacts.ts` holds the pure Obsidian flag/viewport classifier, and `src/adapters/obsidian/presentationEnvironment.ts` reads those facts at the host boundary. `src/main.ts` composes a fresh environment when routing commands/views or selecting profiles, so there is no process-wide mutable platform singleton. Existing desktop/tablet/phone command and layout behavior remains the production policy, while graph semantics, indexing and iOS memory policy stay outside this presentation contract. Mobile keyboard presence is reported as `unknown` when the host cannot detect an attached keyboard; future shortcut hints must not treat that as a confirmed absence. L00 pairs catalog copy with `src/core/plex/shortcutPresentation.ts`, which formats the actual shortcut convention, such as Command/Option on macOS or Control/Alt on Windows. A future host supplies its own environment facts and available actions. Device class does not imply keyboard, pointer, touch or pop-out support; physical phone/tablet checks remain separate from desktop emulation.

Run `npm run verify` before review. It runs architecture self-tests/checker, the restricted host-free core type/runtime lane, official Obsidian ESLint, the aggregate behavioral tests and the production build. `npm run verify:obsidian` is a separate, strict, explicitly configured exact-build test-vault lane; it is not part of portable CI.

## C08 graph contracts

`src/core/graph/model.ts` introduces an exact opaque `NodeId` and a readonly `GraphNodeView` with explicit kind/resolution and optional plain file metadata. Core must not infer paths, case rules or kind from an ID. `src/core/graph/settings.ts` describes only the values used by today's legacy semantic-index signature; presentation metadata still present in that signature is separated in C18 rather than reinterpreted in C08.

`src/adapters/obsidian/graphContracts.ts` maps a legacy `GraphPage` or settings object at the host boundary. Mapping one node is bounded: it creates a small view/file facet and shares existing metadata arrays through readonly types. These types do not freeze legacy data. C09 binds its first production consumer to the existing publication/presentation revision; legacy graph identity, settings persistence and snapshot schemas remain authoritative and unchanged. `check:core` covers all core `.ts`/`.tsx` files with ES2021 only and no DOM/Node ambient types; clean-process runtime tests exercise opaque IDs, while adapter tests cover every legacy node kind and the narrow settings mapping.

## C09 first graph read port: search

C09 introduces `src/core/graph/read.ts` with the deliberately narrow `GraphSearchRead` capability. Its production consumer is `src/ui/features/SearchBox.tsx` (the old `src/ui/SearchBox.tsx` path is a compatibility re-export): the search box now receives ranked `GraphSearchHit` values containing an opaque `NodeId`, a plain `GraphNodeView`, and the already-resolved display label and secondary caption. Secondary captions come from the adapter; the consumer never interprets opaque IDs as paths. It no longer imports `GraphIndex`, `GraphPage`, `TFile`, plugin state, or mutable neighbour maps. `App` injects the native search icon and existing portal/topbar selectors; the feature renders the portable `FuzzySuggester` directly, avoiding a transitive Obsidian import through the legacy input wrapper. Architecture checks and an actual browser consumer test cover this dependency boundary. Search ranking, visibility, entry-point ordering, prefix caching, configured display-name policy, and the search index itself remain owned by the legacy `GraphIndex`; C17 is responsible for extracting search semantics later.

`createLegacyGraphSearchRead()` in `src/adapters/obsidian/graphContracts.ts` is the compatibility boundary. It delegates each query to the existing `GraphIndex.search()`/`titleFor()` behavior and maps only returned pages through the C08 node-view mapper. It does not copy/cache the vault or create a second graph. Metadata arrays remain readonly shared references, so a hit is **not a frozen snapshot**: mapped hits are valid for the publication/presentation revision in which `search()` ran. `App` passes its existing index `renderRevision` to `SearchBox`; full/preview publication, incremental commits, rename/delete, optimistic index notifications, and display-name refresh already emit through that boundary, causing the search box to query again. Activation crosses back into legacy composition by resolving only the opaque ID with `GraphIndex.get()` immediately before the existing navigation callback.

This is intentionally not a general graph API. `layout.ts`, `PlexGraph.tsx`, `PlexFilter.tsx`, legacy lens composition, relationship explanation/evidence, and other navigation/search callers still consume the concrete legacy index or legacy graph pages. The actual predicate/parser/lens evaluation is now portable under C10. Neighborhood and evidence ports should be added only when a real later consumer is migrated; presentation-filtered `neighbours()` must not be mislabeled as raw semantic adjacency. C10 owns lazy property/predicate extraction and C17 owns search implementation extraction.

## C10 portable predicate and lens runtime

C10 moves predicate execution into `src/core/plex/predicate.ts` and include/exclude/style/evidence composition into `src/core/plex/lens.ts`. The core sees only `GraphNodeView`, explicit semantic/file paths, plain edge/evidence records, a field-at-a-time `GraphPropertyProvider`, and a pair-scoped `GraphEvidenceProvider`. It has no Obsidian, `GraphIndex`, `GraphPage`, `TFile`, plugin, window, or mutable-neighbour dependency. Plain file facets carry physical mtime/basename/ctime/size; explicit node mtime retains semantic page time, including null on unbacked nodes. `node.path`, `file.path` and `this.path` selectors preserve the legacy semantic path, independently of the physical file path. Raw edge relationType/linkDirection selector values retain their numeric representation; kind/direction selectors retain their descriptive strings.

`src/core/plex/predicateParser.ts` owns the unchanged grammar; the legacy parser path is a re-export. `src/lens/GraphPredicate.ts` remains a compatibility delegate for current PlexGraph callers. `src/adapters/obsidian/predicateContracts.ts` owns its cached-property provider, plain context/candidate mapping and bounded evidence provider; it uses the public file lookup for a requested Markdown field and never reads bodies. `src/lens/GraphLens.ts` retains persisted-definition validation/style sanitation but delegates runtime matching/style composition to core through typed adapters, without unchecked double casts. Evidence mapping calls `explainRelationship()` only for evidence-scope candidates and copies plain decision records. Idle/null/style-only visibility paths avoid needless candidate mapping. Parser/AST evaluation has one implementation; Simple builders still compose through compatibility exports. This is intentionally not a generic graph API. C19/C24 own later retirement of the legacy candidate/composition facades. Existing `App` metadata-cache notifications increment only the predicate presentation revision for visible views; they do not request a semantic rebuild, while hidden mounted views catch up through their normal reveal/render path.

C09 acceptance evidence is in [C09 validation](validation/C09-2026-09-26.md). Open queries refresh after publication without losing focus. Deletion preserves legacy materialization semantics: a deleted file becomes a searchable unresolved placeholder when placeholders are enabled; hiding placeholders removes it from the result list. The read port does not change that policy.

C10 acceptance evidence is in [C10 validation](validation/C10-2026-09-26.md): restricted/clean-process checks, prior-evaluator comparisons and exact-build large-vault property/lens/evidence/layout assertions passed. No production indexing, persisted formats, grammar, native UI mechanics or responsive routing changed.

## C11 normalized source contract

`src/core/graph/source.ts` defines the host-free normalized source vocabulary used by later C12/C13 work. C11 has **no production consumer**: the existing `GraphBuilder`/`RelationEvidence`/`RelationResolver` pipeline remains authoritative. The contract keeps opaque node identity independent from semantic/physical paths and materialization state, preserves typed source occurrences/provenance and exact producer-selected targets, and deliberately omits relationship role/type/direction/precedence. Explicit contribution owners retain per-note ownership for tag membership; metadata surfaces and name-only field-discovery facts preserve later precedence/discovery inputs. Malformed URLs retain their node with no origin fact. Host link resolution, Date-property/Daily Notes normalization and presentation-link counting stay producer/adapter responsibilities; semantic classification stays graph-owned.

Source iteration is a bounded sequence of at most 256 records per batch. A dense file may span many batches; the contract has no per-file occurrence array. This is a record-count bound, not a payload-byte/memory guarantee; C12 must retain byte budgets and avoid repeated dense-value copying. Test-only fixture producers materialize tiny arrays; production must not add a second full-vault DTO. Opaque per-source revisions are separate from coherent whole-read generation/snapshot tokens. Batch sequence is the validity/ordering token within a coherent boundary; changed batch content requires a new boundary. The small contract-seam helpers reject mixed/stale generations and allow publication only after a final sequential batch whose read boundary is still current. They are not a production scheduler or publisher.

The complete current-family mapping, provenance availability, URL-origin derivation, image-only reconciliation facts, fixture strategy and C12 adoption order are documented in [Normalized source contract](NORMALIZED_SOURCE_CONTRACT.md). `tests/normalized-source-contract.test.mjs` compiles the contract into a clean Node process with no Obsidian/window shim, produces records from the existing compatibility Markdown fixture, compares direct-family multiplicity with the legacy graph golden, and exercises a separate opaque/source-relative/shared-URL fixture. Production C12 adapters now consume this contract across every existing semantic source family.

## C12a production structural collection

`ObsidianStructuralSourceCollector` now owns full-build Vault tree and cached tag reads. It emits bounded C11 records; the legacy `GraphBuilder` consumes them to create pages and evidence using its existing semantics. File facts carry exact semantic/physical paths and file facets. `materializedFile()` rebinds a plain facet through the host for the transitional `GraphPage.file` reference. The real Obsidian root is `/` with an empty host name; its semantic page retains the existing `/` display label.

Tag records preserve raw host spelling. At C12a, the legacy compiler's `ensureTagPath()` owned normalization, hierarchy construction and deduplication; a run-local map resolves each raw tag once and retains only existing graph page references, not lists of members. C13c retires transitional raw-tag identities: the Obsidian adapter binds explicit canonical tag IDs/paths and retains raw host spelling in provenance; the portable compiler owns hierarchy and naming. Note-owned contribution revisions distinguish physical membership input from the tag declaring the relation. Full metadata enrichment already skips tag attachment; incremental tag collection remains legacy for C14. Raw repeated memberships retain their original declaration multiplicity; only hierarchy edges are deduplicated.

Collection accepts at most 256 records per batch and allows a file-tree target fact to arrive later. The present structural emitter sends each relationship adjacent to its entity, so unresolved structural references are short-lived; the generic C11 contract alone does not bound arbitrary compiler deferral. Finalization compares a second structural/tag digest without constructing discarded DTOs, and fences both scans with the existing plugin source-event revision. `getIndexSourceRevision()` is a narrow compatibility accessor over the existing dirty revision, with coordination ownership moving in C15; it creates no new scheduler or subscription. Rejected/reentrant/cancelled collection cannot finalize or replay. The collector owns no timers/listeners/storage and expires with its build.

At C12a acceptance, the remaining families stayed on their existing owners. C12b/C12c subsequently migrated link, ontology and metadata facts; parsing/cache reads and incremental publication still have C13/C14/C16 owners. Current GraphIndex/coordinator publication and follow-up semantics are unchanged; C12a is not a full latest-wins publisher or a host-free compiler.

## C12b production host-link and ontology collection

`ObsidianHostLinkSourceCollector` owns production reads of Obsidian's aggregate `resolvedLinks` and `unresolvedLinks` maps for both full rebuilds and source-scoped incremental patches. Each normalized record preserves the exact source/target map identity and host occurrence count. Resolved endpoints carry the exact materialized file path/kind selected by the host map; unresolved endpoints remain explicit unresolved semantic identities. Aggregate maps do not expose literal Markdown spelling, headings or physical locations, so the adapter does not invent them. Whole-map collection streams source/target entries directly, caps every normalized batch at 256 records, checkpoints cooperatively and verifies the family digest a second time before finality. The same existing monotonic source-event revision fences both scans. Semantic no-op fingerprints use the adapter's count-bearing map reader rather than a second GraphBuilder-owned host-map read.

`ObsidianOntologySourceCollector` receives the already merged per-file metadata view from the existing parser/cache path. It selects only configured ontology fields, emits frontmatter/inline `OntologyOccurrence` facts and owns source-relative `getFirstLinkpathDest()` resolution. Literal raw targets, heading/block subpaths, configured field identity, physical inline field spelling, raw values and inline line/start/end provenance remain separate facts. The shared property-value link grammar now has a streaming iterator so dense values can feed bounded normalized batches without first materializing a target array; the compatibility `extractLinksFromValue()` wrapper remains for legacy imagery/section/editing consumers, while C12c consumes normalized presentation references. Per-file collection fences the source-event revision plus file path/mtime/size across async checkpoints.

At C12b, `GraphBuilder` remained the only semantic compiler; C13c now delegates full semantics to the portable compiler while the legacy patch owner remains for C14. It maps configured ontology fields to the existing hierarchy roles, preserves duplicate assignments across multiple configured role groups, applies self/index exclusions through the existing evidence helpers, creates existing virtual/URL targets and leaves precedence/inverse resolution in `RelationResolver`. Full rebuild and incremental patch paths use the same host-link/ontology adapters; staging/publication policy is unchanged and remains C14/C15 work. Host-link counts are retained as source facts even though the current compiler intentionally creates one generic inferred declaration per source/target summary, matching legacy behavior.

C12c moves the final graph-construction `resolvedLinks` read into a demand-only source/visual-target adapter service; GraphBuilder retains no whole-vault count copy. The compatibility `extractLinksFromValue()` resolver also remains outside C12b where it serves presentation-only lazy imagery (`GraphIndex`, C18), section expansion (`SectionExpansion`, C20b), and relationship editing/unlink verification (`main.ts`, C22). C12c image reconciliation now consumes normalized presentation facts. C13 owns parser/compiler host separation; these residual consumers are not a second GraphBuilder ontology collector. C12c completes Date/Daily Notes, body URL/origin, discovery and remaining semantic metadata source collection. Compiler/parser portability remains C13. C12b therefore does not claim an atomic whole-vault source snapshot: structural, host-link and per-file ontology families have explicit independent attempt boundaries, all guarded by the existing coordinator revision.

C12b review preserved exact external Markdown target whitespace and case-sensitive file kinds through a frozen pre-extraction grammar comparison. Host-link batches share one immutable source fact/revision per source map rather than allocating those repeatedly for every target. Ontology failed/reentrant attempts and source-file changes cannot report a current finalized boundary. These family fences do not replace C14/C15's final publication/source coordination work.


## Production metadata source adoption (C12c)

`src/adapters/obsidian/metadataSourceCollector.ts` supplies Date targets/provenance, body URL occurrences and optional origins, configured presentation references and their exact host counts, semantic aliases/tags/note-type/primary-tag inputs, and physical property-name discovery. Both full and cooperative incremental graph construction consume these normalized batches; semantic no-op discovery uses the same field-only family. The compiler retains scalar/array precedence, tag/style selection, configured roles, image-link suppression, origin evidence and lifetime. Inline values retain the established parsed value-map owner; physical occurrences own discovery and only genuine source locations.

The host service contains private registry/Daily Notes/Moment compatibility reads and source-relative file resolution. Configured metadata values are narrow plain projections: unsupported objects carry a non-null marker without host references, preserving frontmatter precedence. Per-note visual count reconciliation retains no second whole-vault input map. No collector owns listeners, timers or storage. Family/source revision fences are preserved and do not constitute an atomic whole-vault snapshot. [The complete residual seam inventory](NORMALIZED_SOURCE_CONTRACT.md#c12c-completeness-and-retained-host-seams) assigns parser/compiler binding to C13, incremental publication to C14, scheduling/revisions to C15 and cache orchestration to C16. Source-boundary adoption completes C12 without declaring the legacy graph compiler portable.

## Portable parser ownership (C13a)

`src/core/parser/metadata.ts` is the single owner of K-Plex's accepted Markdown body grammar, property-reference enumeration and plain parser DTOs. It contains the self-contained synchronous worker function, the cooperative equivalent and the streaming/nested property-value reference iterator. Shared field-name normalization now lives in `src/core/contracts/fieldName.ts` and is re-exported from the parser module for compatibility. The cooperative entry point requires an explicit `{ now, yield, shouldContinue }` runtime; the portable module has no Obsidian import, browser/DOM global, default timer, Node API or storage dependency. The synchronous worker function remains closure-free when serialized with `toString()`.

`src/index/fieldParser.ts` is now a named host compatibility facade. It retains only host metadata merge/acquisition helpers, source-relative `getFirstLinkpathDest()` resolution, and the historical `parseBodyMetadataCooperative(content, shouldContinue, budgetMs)` signature that supplies the renderer clock/timer to the portable runtime. Production pure consumers (`MetadataParser` worker source, ontology/metadata collectors and direct normalization/parser callers) use the portable owner. `MetadataParseWorker` retains its legacy class name but delegates to `MetadataParser`; it owns no grammar.

The remaining production facade callers are intentionally narrow: `GraphBuilder` uses `mergeFileMetadata` until C13c moves compiler inputs; `MetadataParser` uses the cooperative runtime bridge for worker fallback; `GraphIndex`, `SectionExpansion` and `main.ts` use host-resolving `extractLinksFromValue` for lazy imagery (C18), section projection (C20b) and editing/unlink verification (C22); `SectionExpansion` also retains the cooperative bridge until C20b separates section acquisition/projection. C13b moves `RelationEvidence`/`RelationResolver` semantics and does not retire these parser compatibility calls. `parseFileMetadata` and the pure re-exports remain compatibility surface only and have no current production caller. C13c owns removal of the compiler-side metadata merge dependency. C13 remains incomplete until C13b and C13c are accepted.

## Portable evidence and resolver ownership (C13b accepted)

`src/core/graph/relations.ts` now owns only the relationship enums/roles and generic semantic relation flags needed by evidence/resolution. `RelationType` remains `DEFINED = 1`, `INFERRED = 2`; `LinkDirection` remains `TO = 1`, `FROM = 2`, `BOTH = 3`. The generic resolver target contains only an explicit semantic `path` and neighbour map. `GraphPage`, `TFile`, settings, plugin state and host materialization stay outside core; `src/types.ts` re-exports the stable enums/roles and binds the generic relation shape back to the legacy `GraphPage`.

`src/core/graph/evidence.ts` is the single owner of `RelationEvidenceStore`, declaration provenance, frontmatter precedence and evidence-to-relation application. Its copy-on-write fork/tombstone/path indexes, declaration sequence/counts, original-only storage, virtual inverse views, global/path-scoped removal and rename behavior are unchanged. Path-keyed APIs remain explicit semantic-path compatibility APIs; they do not derive paths/kinds from opaque IDs. C13c now binds normalized source identities into compiler keys and binds actual files in the host adapter.

`src/core/graph/resolver.ts` is the single owner of role vectors, classification, pair/full resolution and explanation decisions/reasons. Cooperative resolution takes an explicit `{ now, yield, isCurrent }` runtime and retains the 7 ms slice budget, 256-record progress cadence and batch cancellation checkpoints, with lifetime checks before and after awaited yields. Core selects no timer or browser global. `src/index/RelationEvidence.ts` is a pure re-export facade. `src/index/RelationResolver.ts` keeps the historical production signature and is the host seam that supplies `performance.now()` plus the renderer `window.setTimeout(..., 0)` yield. Existing `GraphBuilder`, `GraphIndex`, snapshot hydration and `SectionExpansion` callers therefore use the portable owner without changing publication/file binding. C14/C15 still own incremental publication and coordination; C13c still owns normalized-source-to-page/evidence compilation and host file binding. C13a–C13c are accepted; the parent semantic extraction is Done, with the separate worker experiment still deferred.

At C13b, English explanation summaries/source labels and suppression text were moved unchanged and independently compared. L01 now separates stable semantic reason codes from UI catalog formatting, with accepted-English fixtures verifying wording. The Obsidian predicate compatibility adapter retains the historical `evidence.suppressionReason` value for saved lenses and exposes `evidence.suppressionCode` for new code-based predicates. This does not move presentation copy into portable graph semantics or change persisted settings/cache schemas.

## Portable full compiler and host binding (C13c accepted)

`src/core/graph/compiler.ts` owns full and per-source semantic compilation from normalized C11 source facts. `NormalizedGraphCompiler` receives only bounded `NormalizedSourceBatch` reads, the narrow `GraphCompilerSettings` projection and an injected `{ now, yield, isCurrent }` runtime. It owns entity/tag/URL materialization semantics, ontology/inferred/date/tree evidence, metadata/discovery projection, presentation-link suppression, evidence ownership and final resolver application. `NodeId` is the primary identity; semantic and physical paths are optional independent facets. Pathful compatibility graphs retain their exact semantic path as the C13b resolver key, while pathless identities use a private generated key that is never projected as a semantic path. `PortableGraphCompilation` maps those internal keys back to exact IDs and exposes path fields only when they really exist.

The production full-build path in `src/index/GraphBuilder.ts` now streams the existing structural, host-link, ontology and metadata collectors directly into that compiler. The structural read remains open across host-link and Markdown/body acquisition, is finalized only after those source families complete, and is checked again before and after host binding. `GraphBuilder` still owns bounded body/cache lookup, parser invocation, Daily Notes/registry and source-relative host services through the existing collectors, platform budgets, generation/file-revision fences, and final legacy `GraphPage`/`TFile` binding. `ObsidianStructuralSourceCollector.materializedFile()` is the only full-build TFile rebind used by the adapter. `PortableGraphCompilation.legacyEvidence()` is a named compatibility seam for the existing path-keyed `GraphState`/snapshot shape and deliberately refuses pathless graphs rather than substituting opaque IDs for paths.

C14a delegates incremental semantic preparation to `NormalizedSourcePatchPreparer` in `src/core/graph/patch.ts`, which reuses `NormalizedGraphCompiler` with lazy exact-ID published-entity reads. Scoped structural collection emits only the edited entity/tag memberships; indexed declaration replacement and shared tag/URL lifetime reconciliation remain host-side. At the C14b review boundary, `GraphBuilder` still owns private copy-on-write staging/binding, but it no longer decides when a staged file becomes repository-visible. It hands a narrow synchronous `PatchFilePublisher` contract to `GraphIndex`: the repository applies the prepared graph, hot field cache and semantic fingerprint together, refreshes affected title/visual/relation caches and search entries, then notifies subscribers before control can cross another await. Semantic no-ops still publish mtime/discovery bookkeeping without emitting a graph event.

The same C14b fence captures each source's exact path, mtime and size and confirms that Obsidian's current `Vault.getFileByPath()` still returns the same `TFile` after every awaited read/parse/preparation/commit-adjacent yield. A rename or delete therefore makes older work cancel rather than publish under a stale path; already-committed earlier files remain visible and uncommitted current paths remain pending. This does not move demand/backlog coordination from `main.ts` (C15), persistence/body-cache orchestration from IndexedDB code (C16), or introduce a second graph. Invalid batches still reject before stable-state lookups and explicit missing-materialized-target outcomes retain the existing rebuild-required path. `GraphIndex`, snapshot hydration and `SectionExpansion` remain legacy consumers.

C13c review makes rejected compiler input terminal, uses delimiter-safe generated private keys, preserves producer tag IDs/paths and first-meaningful URL labels, and protects derived ancestor IDs from collisions with later producer facts. The Obsidian adapter now binds canonical tag IDs/paths explicitly while raw spelling remains provenance. `legacyEvidence()` validates node bindings without a whole-declaration scan, and host binding yields with generation checks rather than copying all relationships in one browser task. Existing English explanations remain L01 work. C14a provides shared semantic patch preparation; C14b coherent publication passed main-agent strict and desktop-native oracle/lifecycle checks and is accepted with parent C14. The maintainer reports device P1 passed and accepts P2 despite indexing completing too quickly to induce physical overlap; that race remains unproven on-device, with deterministic native/portable race coverage recorded in the C14b validation report. Refactoring is paused at C14 by the maintainer; C15/C16 and later migration seams remain planned, not active.

## Settings-independent acquisition and restart

The [indexing design](INDEX_SETTINGS_INDEPENDENCE_DESIGN.md) records accepted SI1–SI4 behavior and
SI5 validation. `ObsidianSourceAcquisition` owns host events, inventory and canonical resolver/Date
inputs; `NeutralSourceRepository` owns immutable bounded facts, selected heads and storage lifetimes.
GraphIndex compiles requested scopes from those facts. Complete graph snapshots are optional
acceleration, and a physical fallback never becomes complete semantic authority by implication.
Source heads own acquisition progress; legacy graph checkpoint reads remain, while their production
progress writer is retired. A source-backed global node projection restores body-only virtual/URL
search and finite suggestions after cache loss. Eager initial startup then completes relationships
through the existing batched full compiler before reporting completion; on-demand retains local
semantics. A coalesced source-owner publication journal feeds existing background per-file graph
commits after a complete eager baseline exists. Exact source/native/metadata receipts acknowledge
only captured observations; source and host backlog closure are both required to renew global
coverage. Current-node requests and canvas writes retain their higher scheduler priorities. See
the [eager recovery validation](validation/eager-navigation-fix-2026-11-01.md) for evidence and limits.

An unscoped resolver event still closes source readiness and requires cooperative reconciliation.
Current canonical resolution output can be compared with an exact selected family using deterministic
bounded digest batches. Equal output retains the original head and observation; changed/corrupt
output follows normal source replacement. Every comparison retains family reader leases, validates
frames/chunks/postings and rejects cancellation or a changed selected head. A head-only manifest
inspection uses a read-only transaction because it owns no chunks requiring cleanup protection.

Unchanged restart host comparison uses `inspectWithLocalDependencies()` to share the clean
dependency-owner/head selection. Its result is call-local observation, not durable publication
authority. Legacy, repair, memory and uncertain selections retain ordinary inspection/repair.
The subsequent metadata visit pins and authenticates normally, matches the observed revision and
sequence before delivery, and checks them again in its existing original-connection lease-release
transaction. Native incarnation/stat, cache/environment, cancellation and final dependency-projection
fences remain independent. No source-head cache, schema or scheduling policy is added.

A decoded body's weakly held selection avoids repeating values/body-URL validation only when the
subsequent inspection selects the exact same durable revision and sequence. Host families remain
independently validated, and a changed head falls back to full validation. Inventory CPU slices use
elapsed budgets rather than a timer per source. These changes remain within the existing acquisition,
repository and publication owners; they do not resume C15–C26.


During durable-source startup, GraphIndex publishes a bounded saved preview, waits for the existing
source owner's authority and prepares available current requested scopes before full optional cache
hydration. Source readiness retries remain in ObsidianSourceAcquisition; GraphIndex owns only one
readiness observer, cancelled with the restore's existing watchdog/policy/unload lifetime. Completed
inventory work and compiler continuations advance the unchanged inactivity watchdog. Compatible full
cache search still loads afterward. After cache loss, `NormalizedGraphCompiler` uses its explicit node
projection over canonical structural, host-link and cached Markdown facts. `PortableNodeCompilation`
contains node metadata/discovered fields, retains no evidence or neighbours and cannot authorize
relationship readiness. GraphBuilder binds the nodes privately; GraphIndex atomically publishes finite
presentation facets and search only after source/host/policy/generation fences close. Requested-scope
semantics and complete search vocabulary have separate readiness checks.

Ordinary source-backed edits retain a byte-bounded backlog of conservative old synthetic endpoints,
not a second source-to-target catalog. Existing source-local discovery and requested compilation prove
shared tag/URL/virtual materialization before pruning. Rename/delete masks live source readers
synchronously; a retirement observer reads authenticated old families under the existing tombstone
writer pin, expires before activation and remains owned by repository flush. Backlog membership is
acknowledged only with the exact synchronous publication. Incomplete old incidence keeps search
readiness pending and requests one exceptional node-only recovery, never a normal full graph rebuild.
Neither source progress, a physical preview nor empty node-projection neighbours prove global
relationship coverage. Native scale and physical-device acceptance remain SI5 work.

### Keyboard usability follow-up

`actionBindingContexts` is the shared portable owner for concrete chord focus regions: printable-only bindings, including Shift punctuation, belong to the graph; explicit modified/named focus chords retain their catalog-owned native regions. Both compilation and native Scope registration consume it, so a canvas mnemonic cannot steal text or require artificial native-editor fallthrough. `KeyboardHelpModal` is a read-only reference with live preference subscription and exact close cleanup; it cannot dispatch a listed action. `ActionMenuModal` remains the executable palette. App owns both leases. Both native shells share `actionSuggestion.ts` for complex suggestion rows: callers supply translated text and effective formatted bindings; the renderer owns no action routing or listeners. Keyboard help retains fixed header/search/footer and one bounded result scroller; the executable palette retains Obsidian’s native prompt input/results and keyboard selection lifecycle.

Fresh printable defaults use Alt/Option physical key codes; presentation maps familiar codes to readable keycaps while matching remains code-based. Saved overrides/disables retain their meaning. `usePlexTypeSelection` owns a separate ephemeral phrase over the existing displayed occurrence projection, preserving exact occurrence IDs across areas and expanded rows. Selection and reveal stay in `usePlexKeyboardNavigation`; there is no vault acquisition, filtering, center change or persistent query. Graph query controls use finite native Scope registrations; exact empty/Shift text fallbacks run after concrete local bindings so graph typing takes precedence over parent letter shortcuts. Declined input forwards its original event/context to the captured parent once. Physical native registrations use the host’s uppercase/base virtual key while the compiler verifies actual code/modifiers. The common dispatcher gives connection sessions and custom actions their existing priority. Native editors/search/widgets never enter this graph-only typing owner.

App's center-and-open-sidecar operation shares the existing centering/history path while deferring document synchronization to the explicit owned sidecar open. PlexGraph dispatches it for an accepted existing node. It never toggles the sidecar or adopts arbitrary user leaves; existing sidecar capability/lifetime rules remain authoritative. Separate explicit edge-arrow actions can acquire the visible eligible tab in one unambiguous adjacent group on the configured side. They select the initial synchronization direction before entering the existing managed companion lifecycle; normal Open and geometry-only observation still do not acquire ordinary tabs.

## Appearance and native color editors

PR #158 extends the existing settings, presentation and view owners. C14 remains accepted and C15–C26 remain paused; this feature introduces no source format, cache schema, semantic classifier or scheduler.

| Responsibility | Owner |
| --- | --- |
| Literal/theme/palette identities and finite known appearance slots | `core/contracts/colorValue.ts`, `appearance.ts` |
| Local paired palette, four semantic slots, optional Compass preferences | `core/plex/colorPreferences.ts`, settings migration |
| Atomic replacement/adoption and edited-field merging | `core/plex/colorEditing.ts`, existing serialized `main.updateStyleSettings()` queue |
| Style inheritance and final supplied-field lens precedence | `index/style.ts`, existing lens/projection owners |
| Actual document/mode CSS binding | Obsidian `ColorScope`; fixed-owner appearance subscriptions |
| Detached native drafts, paired examples and retirement | `StyleEditorModal`, shared source/literal controls and `ColorPreview` |
| Four clipped viewport sectors | `core/plex/compassBackground.ts`; existing PlexGraph camera/resize owner |
| Exact moving-center pose | Existing `ElementMotion` and sampled `centerArrivalFrames` |

A color value is a preserved literal string, `{kind: "theme", variable}` or `{kind: "palette", id}`. Identity is independent of its current RGB and of an editable palette name. `colorPreferences.version = 1` stores literal Light/Dark pairs, semantic source choices and an off-by-default Compass object. An absent intensity inherits; numeric 0–15 is an explicit percentage. The local `standardStyleDefaults` marker distinguishes native absence from legacy backfill. Foreign graph imports retain local appearance preferences. Factory-equal saved literals remain explicit.

Unsupported preference formats or known unsupported lens colors retain their original raw JSON through unrelated saves and imports; destructive/editing operations are read-only. Runtime preservation markers are omitted from persisted settings. A future producer adding source forms/slots must version its format; the known-slot visitor is deliberately not an arbitrary JSON reference scanner.

The disk queue captures latest appearance fields at execution, validates, saves, then publishes committed fields whose owners have not changed. It copies the complete finite inventory, including deleted optional root values. Editors merge only explicitly changed fields. A durable save followed by failed display refresh reports saved/pending, rather than inviting a destructive retry. Palette deletion/replacement is one settings-only operation. Paint classification strips known colors while retaining conservative mixed-geometry/predicate behavior. Ordinary source events compare fixed appearance owners without enumerating style dictionaries or probing CSS. Stable scene occurrences reuse resolved base paint.

Live graph colors use bounded actual-document CSS bindings; they never depend on preview snapshots. Previews alone copy already loaded CSS into a script-free, resource-blocked isolated document. Per-editor revision caches cap CSS at 8 MiB estimated UTF-16, 128 sheets/30,000 rules, 32 ancestors, 64 requested tokens and 16 built-in expressions. Inaccessible, incomplete or unmodelled context is Estimated. Samples never become saved RGB. The per-mode base and source-alpha layers keep transparent counterpart cards independent of the current modal; uncertain underlying surfaces cannot certify contrast.

Compass uses four non-interactive SVG polygons outside the camera. Its apex comes from captured rendered-center geometry, the current camera and the exact owned animation's piecewise numeric poses. Web Animations [iteration progress already includes effect easing](https://www.w3.org/TR/web-animations-1/#iteration-progress); it is not eased a second time. Native editor overlays use their real settled geometry. One center-only pose record supports enabling tint during arrival, including when tint was off. Existing camera frames follow only active center motion; completion, cancellation, supersession, hidden/zero-size views, migration and unload stop following. No per-frame node-rectangle scan or independent idle loop is introduced. Sector color/intensity changes retain existing source, layout, editor, image and camera owners.

See [appearance guide](APPEARANCE.md), [public theme tokens](THEMING.md) and [validation/evidence](validation/native-styling-158-2026-10-15.md).

Settings subpages replace the tab root, and a native CSS refresh can replace an open editor's originating subpage. The existing tab separates that transient action-page guard from the stable owning Settings body used for theme sampling. Attached roots retain their explicit local CSS context. Lazy Compass opening still checks the original page and generation; the modal's lifetime owns its callbacks and window cleanup. No other window is selected implicitly.

`ColorSwatchList` shares one bounded preview snapshot across a visible page's property pairs and style sequences, using the same preview-only source projection as usage cards. Native descriptions are cloned by Obsidian; the overview binds the mounted clones through the declarative render lifecycle. Palette-only edits reuse the pending/completed snapshot. Native row cleanup and window teardown retire the owner. Literal palette rows reuse the same dual-strip renderer without CSS harvesting. `colorCounterpart` performs only an explicitly requested local HSL-lightness reflection, retaining exact alpha; display rounding never normalizes untouched persisted literals.

## Per-Plex document sessions and Footprints

`BaseKplexView` owns one `KplexDocumentSession` per native incarnation. It survives React/window remounts and ends on native close. Its version-1 native workspace projection allowlists center, sync mode, verified target ID and companion preferences. `nativeLeafId()` isolates the host ID bridge and validates it through public `Workspace.getLeafById()`. A duplicated leaf can copy its center, but cannot copy ownership. Legacy global preferences seed one unambiguous startup host. Incoming plugin settings update defaults, not live workspace claims.

`sidecarLeaves` remains the only managed-companion map. Existing host-scoped requests and destination-scoped native completion leases serialize both ordinary and managed opens. Completion checks native view incarnation, ownership revision, destination, request identity, captured path and canonical TFile. Accepted native opens cannot be cancelled; retirement prevents their later mode/focus/remembered-state effects. Pending native file/URL observations belong to the session and retain exact source-leaf/revision proof across remounts. Hidden observations do not acquire semantic demand. Unknown URLs wait for existing catalog publication rather than starting a discovery pass.

`PlexFootprints` is a portable, memory-only chronological sequence of visit IDs and small action references. App records at accepted activation, seeds once from the accepted center and remaps paths through the existing early native rename owner. It retains no native files, pages, graph revisions, DOM or content. Global history/pins keep their previous settings writer and semantics. No trail enters workspace/settings/cache/support projections. Only an explicit Copy as Markdown gesture projects the current trail into clipboard text; there is no automatic or persisted trail export. `PlexFootprintsPanel` resolves only a 40-row range with shared `collectionRange`, `FloatingLayer`, saved-node labels and host icons; opening/resetting has no source or settings capabilities. The sequence naturally grows until reset/close; only rendering is bounded. The disclosure shows newest first without reversing the retained store. ClipboardSession owns the shared synchronous writer/pending/denial/retirement mechanics used by both Footprints and the support-report compatibility facade; copying uses the invoking document and no acquisition or settings capability. See [PR #187 validation](validation/plex-sync-footprints-187-2026-10-19.md).
