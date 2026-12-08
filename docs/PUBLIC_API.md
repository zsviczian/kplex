# Public K-Plex API, version 1

K-Plex exposes its existing ontology, indexed relationships and open canvases to trusted local scripts and plugins. The entry point is `window.kplexApi`:

```js
const api = window.kplexApi?.v1;
if (!api) throw new Error("K-Plex API v1 is unavailable");
const capabilities = api.capabilities();
```

Settings and services start in a deferred task after workspace readiness and
native CSS completion, including when reloading into an already-ready workspace.
During that interval the API remains unavailable rather than exposing
default configuration. A startup integration can wait for the current plugin
instance, then acquire its API:

```js
const plugin = app.plugins.plugins["k-plex"];
if (!plugin || !await plugin.whenInitialized()) {
  throw new Error("K-Plex initialization failed or the instance unloaded");
}
if (app.plugins.plugins["k-plex"] !== plugin) throw new Error("K-Plex reloaded");
const api = plugin.api?.v1;
if (!api) throw new Error("K-Plex API v1 is unavailable");
```

`whenInitialized()` settles `false` on initialization failure or unload. It
establishes saved settings and service availability, independently of graph
coverage or index settlement. Continue checking each operation's coverage and
revision, and reacquire the plugin and API after reload.

The API introduced in PR #240 has earlier complete repository verification and subsequent focused Windows native acceptance. The [original validation record](validation/public-api-cli-240-2026-10-30.md) and [main refresh checkpoint](validation/public-api-cli-240-refresh-2026-10-31.md) distinguish tested revisions, results, hashes and remaining platform limits. The original [implementation brief](proposals/PUBLIC_API_CLI_V1.md) records scope and delivery gates.

The [window entry-point checkpoint](validation/public-api-window-240-2026-10-31.md) records focused validation and native main/popout reload acceptance for `window.kplexApi`.

`window.kplexApi.version` is `1`; `window.kplexApi.versions` lists supported versions. This protocol is independent of the internal [Canvas-view API](CANVAS_VIEW_API.md). The same frozen API root is available in the main window and existing or newly opened popouts. Closing a popout removes its alias; plugin unload removes all owned aliases. `app.plugins.plugins["k-plex"].api` remains an alias for existing callers. Reacquire the API after plugin reload. Retained old handles return `API_UNAVAILABLE` and release their host capabilities.

The API runs locally inside Obsidian. It creates no HTTP server, MCP server or network listener. It is a trusted automation interface, not a sandbox: an Obsidian `eval` caller already has host privileges. Markdown creation and editing remain with Obsidian; this API supplies no note or relationship CRUD.

## Results and revisions

Every public operation returns an envelope. Passive graph/configuration reads are synchronous;
explicit usage lookup, selected-source inspection and actions return a promise:

```text
// Success
{ok: true, value, revision: {semantic, source, configuration}, coverage, truncated}
// Failure
{ok: false, error: {code, message}, revision: {semantic, source, configuration}}
```

Revisions are session-local observations, not durable cross-device sequence numbers. A canvas also carries its own revision. A returned DTO is detached from plugin settings, graph pages, native leaves and React state. Canonical node IDs are exact and case-sensitive; use the separate `path` and `file.path` fields when those are present. Do not derive a path or node kind from an ID.

Read options include `expectedRevision`, `requireComplete` and an optional synchronous `isCancelled()` callback. A stale revision fails explicitly. `requireComplete` never waits for indexing or starts additional work; incomplete or truncated results fail with `INDEX_INCOMPLETE`.

Coverage distinguishes configuration, global, local, cached and unknown scopes. A complete ontology definition list is not proof of complete graph coverage. Search readiness, neutral-source readiness, one prepared neighborhood and complete global relationship coverage are separate facts. Empty or missing partial results cannot prove a whole-vault negative.

## Complete ontology fields in external inputs

`v1.completeOntology({text, cursor, limit?, ...readOptions})` is an additive,
synchronous configuration read. Discover it through
`capabilities().value.operations.includes("completeOntology")` and check that the
method exists. Older K-Plex versions without this capability remain valid API v1
providers for their existing operations.

`text` is a plain string containing the input or current logical line. `cursor`
is an explicit **UTF-16 code-unit offset**, from zero through `text.length`, as
used by HTML input selections. Only the logical line before that cursor is
matched; CR, LF and Unicode line separators delimit lines. Returned replacement
offsets address the **original text**, with an inclusive `start` and exclusive
`end`. Nothing after the cursor is consumed. Text is never silently truncated.

The success envelope contains:

```ts
{
  state: "matched" | "no-match" | "disabled",
  context: null | {
    range: {start: number, end: number},
    query: string,
    role: "all" | "parent" | "child" | "leftFriend" | "rightFriend" | "previous" | "next",
    trigger: string,
    prefix: string
  },
  items: Array<{name: string, role: string, roles: string[],
    partner?: string, partnerRole?: string, description?: string}>,
  truncated: boolean
}
```

`disabled` means the native ontology suggester preference is disabled. `no-match`
means no configured trigger matches the current context. Both return no context
or items. A matched trigger with no eligible field still returns `matched`, its
context, and an empty list. These are successful reads; an unavailable/retired API
returns the ordinary `API_UNAVAILABLE` failure. An API owner without the optional
completion port returns `UNSUPPORTED` and does not advertise the operation.

The matcher, role selection and inverse-aware filtering are shared with the
native Markdown suggester. Live generic and six role triggers, historical/custom
values, empty triggers, generic-before-role collision precedence and the
mid-sentence prefix are preserved. Direct physical-name matches precede
inverse-partner-only matches, then matches in the candidate's own description. Generic options retain their native alphabetical
order; role options retain configured order. `name` is the exact physical insertion
value. Partner and description annotations are inert text, never insertion syntax.

Requests accept up to **65,536 UTF-16 units**, and `limit` is an integer from 1
through **100**, default **20**. Invalid cursors/limits return `INVALID_ARGUMENT`.
Excess input, configured trigger or vocabulary budgets return `LIMIT_EXCEEDED`;
configured and decoded physical vocabularies are each capped at 8,192 entries.
The normal 1 MiB output budget also applies. Excess candidates set `truncated`;
`requireComplete: true` then returns `INDEX_INCOMPLETE` as for other API reads.

Completion works once settings are loaded, without an open graph, indexing or
hydration readiness. It does not read Markdown, enumerate files, acquire graph
sources, hydrate/rebuild an index, persist settings or use the network. Coverage
is configuration-complete, not a certificate about graph coverage.

The caller owns DOM updates, wrappers, caret placement and its keyboard/popup
lifetime. K-Plex's native Markdown insertion still honors `boldFields` and its
trailing space; completion data does not include either formatting policy.
Reacquire `window.kplexApi` on use and before selection. Compare the public root
identity and configuration revision, then revalidate the current text/cursor and
selected exact name. Completion preferences participate in the existing
configuration coordinate; submitted local saves retire earlier configurations
before entering the disk queue, including same-reference and A-to-B-to-A edits.
A same-value save may conservatively advance this opaque coordinate too.

```js
// Optional integration: no private settings, registered EditorSuggest or graph is needed.
function completionFor(text, cursor) {
  const provider = window.kplexApi;
  const api = provider?.v1;
  const capabilities = api?.capabilities();
  if (provider?.version !== 1 || !capabilities?.ok ||
      !capabilities.value.operations.includes("completeOntology") ||
      typeof api.completeOntology !== "function") return null;
  const result = api.completeOntology({text, cursor, limit: 20});
  if (!result.ok || result.value.state !== "matched") return null;
  return {provider, configuration: result.revision.configuration, ...result.value};
}

const offered = completionFor("(::pPar)", 7);
// On selection, call completionFor again with the actual current input/cursor.
// Require the same provider/configuration and an offered item's exact name.
// The consumer then replaces context.range and applies its own wrapper/caret policy.
```

## Discover ontology and indexed knowledge

| Method | Input and result |
| --- | --- |
| `capabilities()` | Supported operations, limits and optional exporter availability. |
| `status(options?)` | Current indexing phase, known file counts, mode, hydration, search readiness, source readiness and coverage. Unknown total counts remain `null`. |
| `coverage({id?, ...options}?)` | Current global or exact-node coverage certificate. |
| `ontology({includeDiscovered?, limit?, ...options}?)` | Configured physical fields, roles, inverse partners, each field's own description, and configured/discovered flags. Discovery is opt-in and can be incomplete. |
| `ontologyGuide({format?, includeDiscovered?, limit?, ...options}?)` | JSON or Markdown ontology guidance, including exact-property syntax. Missing descriptions supply no invented meaning. |
| `node({id, ...options})` | One indexed node, or `null`, with explicit node kind, resolution and optional file facts. |
| `search({query, limit?, ...options})` | Bounded ranked search of the currently published vocabulary. Returns `items`, `scanned` and `truncated`. |
| `neighbors({id, role?, limit?, ...options})` | Bounded canonical relationships from one indexed node, independent of canvas lenses and visibility controls. |
| `evidence({sourceId, targetId, limit?, ...options})` | Bounded pair-specific decisions, actual source provenance, overridden evidence and reconciled roles. |

Ontology is available once settings are loaded, before graph hydration finishes. Descriptions belong to physical fields; the two members of an inverse pair may have independent text. Unassigned discovered properties are inventory, not relationship definitions. Either endpoint can author one physical property; K-Plex does not automatically write a reciprocal property in the other note.

Graph reads use published facts. They do not trigger source acquisition, Markdown reads/parsing, targeted hydration or semantic rebuilding. A pending or cached neighborhood is reported as such. Canonical roles are `parent`, `child`, `left`, `right`, `previous` and `next`; evidence retains explicit/inferred authority and source identity. Optional siblings in a visual projection do not become fabricated canonical declarations.

Default graph pages contain at most 40 results; the maximum is 200. Search text is bounded to 512 characters. Search and neighborhood inspection have an 8,192-entry work budget and can truncate before examining all candidates. Ontology has a separate 2,048-field cap. Pair evidence defaults to 128 decisions and allows at most 512. Output is limited to 1,048,576 encoded characters, with a separate structural guard. Check `api.limits` and the envelope's truncation/coverage fields rather than assuming every result is exhaustive. Explicit ontology-usage cursors below resume bounded stored-fact work; they do not expand passive graph reads.

## Inspect and consolidate ontology safely

The four additive operations below are optional API-v1 capabilities. Discover their exact names
in `capabilities().value.operations`; `effects` identifies async stored-fact reads, async selected
source reads, synchronous review and async confirmed configuration writes. Unavailable/retired
providers return the established `UNSUPPORTED`/`API_UNAVAILABLE` errors. They are not GraphQL
resolvers and do not change synchronous graph reads. Reacquire the API after reload.

### Stored field-to-document lookup

```js
let cursor;
do {
  const page = await api.ontologyDocuments({field: 'Cites old', limit: 20, cursor});
  if (!page.ok) throw new Error(page.error.code);
  for (const document of page.value.documents) console.log(document.path, document.sourceId);
  cursor = page.value.cursor ?? undefined;
} while (cursor);
```

`ontologyDocuments({field, limit?, cursor?, ...readOptions})` returns
`{field, normalizedField, documents:[{path,name,sourceId}], cursor, exhausted, postingComplete,
wholeVaultComplete:false, partial:true, scanned, truncated}`. Source IDs are opaque; paths remain
separate. Matching uses normalized physical names and includes recorded unassigned, scalar,
non-link and semantically overridden usages. It shares the native Show documents authentication
owner, never derives usage from active edges, and exposes no note values.

Each call examines at most **512 posting steps** and **16 selected metadata sources**, retaining
at most one 128-ID posting page. `limit` defaults to40/max100; work budgets can produce fewer
results or an **empty page with a continuation**. Continue until `cursor === null`. Successful
continuations consume their old token; there are at most8 live leases, one active request, and
a fixed **120-second** traversal lifetime. Page size may change within its bound. Changed fields, expired/replayed tokens,
source sequences, overlay ownership, API configuration or reload invalidate the cursor with
`STALE_REVISION`. Restart from the intended scope rather than reusing that token. Cancellation
is checked across repository awaits.

Stored metadata authentication is capped before decoding at8192 records/1MiB/128 chunks per
selected source. Historical grammar requiring extra compatibility work, stale/missing facts,
invalid or over-budget families produce incomplete posting coverage. Existing protected-reader
lease bookkeeping still occurs in IndexedDB; there are no Markdown reads/parses, source-fact
writes, acquisition, repair, graph hydration, reindexing or network requests.

`exhausted` describes this traversal's end; `postingComplete` separately describes its observed
stored posting. Neither certifies whole-vault coverage. The envelope is always cached/incomplete,
and `requireComplete:true` fails with `INDEX_INCOMPLETE`. Even an empty exhausted complete posting
cannot authorize deleting an assignment. An exhaustive source audit requires explicit approval
and bounded inspection of a selected Markdown inventory, as described in the worked guide.

### Explicit selected-file occurrence inspection

```js
const result = await api.inspectOntologyOccurrences({
  path: 'Selected.md', fields: ['Cites old', 'Cites', 'Cited by'], limit: 1024
});
if (!result.ok) throw new Error(result.error.code);
console.log(result.value.snapshot, result.value.occurrences, result.value.unsupported);
```

`inspectOntologyOccurrences({path, fields, limit?, expectedSnapshot?, ...readOptions})` performs
**one Vault.read** for all requested fields in one saved Markdown file. No vault inventory,
other note read, settings write or index publication occurs. It reuses the canonical cooperative
body parser, skips its ordinary values/URL retention, and uses supported Obsidian YAML decoding.
The content SHA-256 in `snapshot.id` identifies the exact inspected original string;
`snapshot.authority` is `saved`, with observed mtime/size as additional facts. Supplying an old
`expectedSnapshot` fails explicitly, even when stat values happen to agree.

Each occurrence contains exact `name`, `normalizedName`, `syntax` (`frontmatter`, `line`,
`parenthesized`, `bracketed`), `keyRange`, `line`, `column` and `yamlKey`. Body `keyRange` is
**zero-based, half-open UTF-16** in that original string; line is one-based and column zero-based.
CRLF, BOM, surrogate pairs, list markers and emphasis do not shift those key tokens. YAML provides
the exact logical top-level `yamlKey`, with null textual range/line/column. Legacy evidence spans
are unchanged and are **never safe replacement ranges**. Repeated declarations remain separate.

Limits:512 requested fields,512 units per field,1MiB UTF-8 and1MiB UTF-16 source,65536 units of
YAML/8192 YAML properties, default256/max1024 occurrences, one concurrent inspection. Excess
source is rejected before parsing. Truncated/unsupported results are explicit and prevent
`complete:true`. Invalid/duplicate YAML, alias/merge/complex indirection and exceptional YAML
budgets are conservatively unsupported; the API does not fabricate editable key locations.
Host buffers in main/popout or K-Plex embedded editors must match saved content (CRLF/LF host
normalization alone is accepted). Dirty/ambiguous buffers, rename/delete, cancellation, changed
source/publication and unload fail closed. No bodies or values are returned.

### Reviewed configuration batches

```js
const preview = api.previewOntologyConfiguration({edits: [
  {kind:'assign', field:'Cites', role:'parent', partner:'Cited by', createPartner:true,
    description:'References a source; formerly Cites old.', partnerDescription:'Is referenced by.'},
  {kind:'describe', field:'Cites', description:'References a source; formerly Cites old.'}
]});
if (!preview.ok || preview.value.state !== 'ready') throw new Error('Review conflicts first');
// Present preview.value.changes/before/after and obtain the user's explicit approval first.
const saved = await api.applyOntologyConfiguration({previewId:preview.value.previewId, confirm:true});
if (!saved.ok) throw new Error(saved.error.code);
console.log(saved.value.state, saved.value.refreshPending, saved.value.verified, saved.value.readback);
```

Intents reuse native ontology rules: `assign` with role and a partner string creates/updates a
pair (`createPartner:true` when needed; `movePair:true` only for an explicitly approved move).
`partner:null` unpairs while retaining independent physical assignments. `describe` changes one
exact configured field's wording; an empty description clears it. `remove` retires one exact
configured assignment. A normalization-equivalent spelling correction transfers its description;
later removing the obsolete exact spelling is rejected rather than deleting the new identity.

The entire ordered batch (max128 edits,8192 configured entries,1MiB input/state) validates before
acceptance. Conflicts return `state:'conflict'`, `previewId:null` and indexed conflict details;
ready previews show exact before/after definitions and per-intent endpoint changes. At most16
detached plans live for5minutes. Apply requires `confirm:true`, consumes the token once, and
rechecks local submitted/incoming owners and affected endpoints **inside the canonical queue**.
Remote/local A-to-B-to-A cannot revive an old review. Unrelated settings and unknown keys survive.
No configuration operation rewrites notes or reciprocal declarations. Description-only changes
and already-compatible pairing retain the presentation-only update path.

A receipt's `state:'saved'` acknowledges the established durable writer; `refreshPending`
separately reports semantic/presentation follow-up. `verified` compares current accepted endpoint
readback with the reviewed result; `readbackScope:'reviewed-endpoints'` limits that data. It is not
a whole-settings/disk export. Retirement, supersession or excessive readback after acceptance
returns saved/unverified with null readback rather than falsely reporting an unsaved operation.
Do not replay after uncertain completion: reacquire/read back and prepare a fresh review.

The [worked consolidation guide](ONTOLOGY_CONSOLIDATION.md) covers approved source auditing,
YAML/body collisions, guarded public Obsidian writes, backups, stale/dirty buffers, interruption,
readback and idempotence. The [K-Plex CLI skill](../skills/kplex-obsidian-cli/SKILL.md) retains vault-selection,
coverage and authorization safeguards. These capabilities do not authorize personal-vault cleanup.

## Read and control a specific canvas

```js
const canvases = api.canvases();
if (!canvases.ok) throw new Error(canvases.error.code);
const canvasId = canvases.value[0]?.id;
const snapshot = api.canvas({canvasId});
const markdown = api.context({canvasId});
```

Canvas IDs belong to native canvas sessions. They expire when that canvas closes or the plugin reloads. Supply an explicit `canvasId` whenever more than one canvas is open; omission returns `AMBIGUOUS_CANVAS` instead of selecting the focused or most recent surface.

Canvas discovery allows at most 64 open registrations and fails explicitly beyond that inventory. A snapshot bounds its own projection to 2,048 occurrences, 4,096 connections, 256 areas and 256 decorations, plus bounded text/points and at most 128 active lens summaries. Omitted tails report `truncated`; a scene snapshot is not an unbounded export.

`canvas()` reads the committed visual model already produced by that canvas. It includes view/root/attention, selected preset, active lenses, quick/area filters, folds, selection, occurrence identities and bounds, area scroll/viewport facts, camera, connections, decorative guides and coverage. The API does not rerun a classifier or layout. `foldState` distinguishes actual branch expansion, central section expansion and unfolded groups; `folds` remains the concise list of explicitly collapsed branch occurrences.

The snapshot carries `semanticRevision`, `sourceRevision` and `configurationRevision` stamped when its render frame was committed. The envelope carries the current API revisions and that canvas's revision coordinate. `scenePending` is true when the frame is stale against current publications, the requested scene/scope is still pending, or a transition has not settled. Its coverage cannot certify completeness while pending. `motionPending` additionally reports scene motion or an unflushed camera write. Camera values describe committed transforms, not a promise that pixels have painted. A canvas expected-revision check includes `expectedRevision.canvas`; ordinary graph reads use semantic/source/configuration coordinates.

Three scopes remain distinct:

- The canonical graph contains indexed semantic nodes and relationships.
- The materialized scene contains occurrences admitted by one view. A node can have multiple visual occurrences; sections and groups are not canonical note nodes.
- `included` and `inViewport` report filter inclusion and current visible placement separately. Offscreen or clipped occurrences are not absent graph nodes.

Connections have explicit `semantic`, `structural` or `decorative` kinds. Decorative Facets guides never become relationship evidence. `context()` projects the same bounded scene into Markdown for an agent; it does not export note bodies.

Explicit actions use the existing native save/editor/session owners and affect only the selected canvas:

```js
await api.navigate({canvasId, path: "Existing note.md"});
await api.selectView({canvasId, viewId: "mindmap"});
await api.selectPreset({canvasId, presetId: "map-roles"});
```

Navigation requires an existing physical vault file already available in the filename catalog. It does not create or materialize a missing note. View selection uses registered view IDs (`classic`, `mindmap`, `wuxing` for Compass, Mind Map and Facets). Preset selection is available only where the current view supplies that enabled, unambiguous choice. Actions can legitimately start the same bounded view demand as their interactive equivalents.

Action receipts contain `status: "accepted" | "completed"`, the canvas ID and its observed revision. `accepted` means the existing owner accepted the request; asynchronous native save/navigation or React scene admission can still be pending. `completed` reports the requested metadata observed at return, not paint or animation completion. Immediate refusal and retirement return explicit failures. Reacquire `canvas()` and verify the desired attention/root/view/preset together with `scenePending` before treating the final visual transition as observed. Never infer a completed navigation from an accepted receipt alone.

## Export a committed Mind Map as Markdown

PR #237's shared Mind Map Markdown exporter is integrated through a read-only API operation:

The API uses the native preview's **Visible ontology only** default, including the shared
capture changes merged in #238. It does not include hidden ontology labels by default.

```js
const exported = api.exportMarkdown({canvasId});
// Or export one admitted visual branch, using its exact occurrence ID:
const branch = api.exportMarkdown({canvasId, subtreeOccurrenceId: "RETURNED_OCCURRENCE_ID"});
```

The envelope's value contains the existing formatter's `markdown`, `title`, `nodes` and `warnings`,
plus `canvasId` and `canvasRevision` identifying the captured canvas. A subtree ID is a visual
occurrence ID from that canvas, not a canonical note path. Multiple canvases still require an
explicit canvas ID. The operation requires a current committed Mind Map scene and uses the same
capture and formatter as the native export dialog. It does not select a view or open a dialog.

Export scope is the constructed map or selected constructed subtree. It preserves displayed
order, current filters, collapsed branches and independent repeated occurrences; viewport
clipping does not remove offscreen constructed rows. It never expands a branch, traverses the
canonical graph again, reads note bodies, prepares sources or changes the canvas. No clipboard
or file-save side effect is granted by the API: callers receive the exact Markdown bytes and
choose what to do with them.

Inspect `warnings` (`unresolved`, `adjusted`, `references`, `omitted`, `partial`, `collapsed`) before
assuming a lossless or exhaustive export. Structural/unsupported outlines and syntax-sensitive
targets may be omitted or converted with warnings. The common API output budget still applies,
even though the standalone formatter allows a larger output. The [Mind Map export contract](proposals/MINDMAP_MARKDOWN_EXPORT.md)
documents Builder compatibility, ordering, links and formatter limits. This integration's full
repository and exact-build Windows native validation pass with the rest of PR #240.

The outer envelope carries `revision.canvas`, and reports `truncated: true` when the formatter
reports omitted or partial content. `requireComplete: true` requires current scope coverage and
also rejects those omitted/partial results with `INDEX_INCOMPLETE`. Intentional collapsed branches
retain their separate warning; strict mode does not expand them or turn a constructed-map export
into a whole-vault export. A mismatched expected canvas coordinate or a changed export frame
returns `STALE_REVISION`; a view without the shared Markdown export capability returns
`UNSUPPORTED`. Version 1 exposes this as an explicit JavaScript read method, not a GraphQL field.

## Vault configuration

Use `capabilities().value.configuration` to discover the settings methods, sections, edit kinds,
style fields, value ranges and limits. These methods extend `window.kplexApi.v1.configuration`.
The existing Facets and lens package methods under [Portable configuration](#portable-configuration)
also remain available.

| Method | Result |
| --- | --- |
| `read({section, offset?, limit?, expectedRevision?})` | Saved themes, named palette pairs, node styles in matching order, relationship overrides, lens definitions in priority order, configured ontology, ordered pins or supported preferences |
| `exportSettings({section, offset?, limit?, allowPrivate?})` | One versioned `kplex-configuration` page |
| `previewEdits({edits})` | An expiring token and detached `before` / `after` values for the settings roots that would change |
| `previewImport({document, replace})` | Review a portable page and explicitly accept or refuse collisions |
| `previewRollback({rollbackId})` | Review the inverse of an earlier verified save while the changed settings still match |
| `await applyEdits({previewId, confirm: true})` | Commit a reviewed transaction, including import or rollback |

Read pages carry `total`, `offset`, `nextOffset` and `truncated`. Follow `nextOffset` until it is
`null`. Pass the opening envelope's `revision` as `expectedRevision` to fence multi-page reads.
A page covers only its requested configuration section. Reduce the limit if the response hits a size bound.
Edits whose reviewed settings roots exceed the advertised transaction budget return `LIMIT_EXCEEDED`.

### Edit a vault configuration

Prepare the batch in one call. Review its before/after values and call apply in a separate invocation.

```js
const configuration = window.kplexApi.v1.configuration;
configuration.previewEdits({edits: [
  {kind: "ontology", edit: {
    kind: "assign", field: "Explains", role: "parent",
    partner: "Explained by", createPartner: true,
  }},
  {kind: "palette", action: "set", id: "ink",
    value: {name: "Ink", light: "#294860", dark: "#8bbce0"}},
  {kind: "node-style", action: "set", selector: "Article",
    style: {icon: "book-open", borderColor: {kind: "palette", id: "ink"}, fontSize: 21}},
  {kind: "relationship-style", action: "set", field: "Explains",
    style: {strokeWidth: 3, endArrowHead: "arrow"},
    inverse: {field: "Explained by", style: {strokeStyle: "dashed", showLabel: false}}},
  {kind: "lens", action: "set", id: "drafts", enabled: false,
    value: {name: "Drafts", scope: "node", mode: "style", expression: 'note.state == "draft"',
      style: {node: {borderColor: {kind: "palette", id: "ink"}}}}},
  {kind: "pin", action: "add", path: "Notes/Introduction.md"},
  {kind: "preference", key: "showCrossLinks", value: true},
]});
```

| Edit kind | Actions and arguments |
| --- | --- |
| `ontology` | Supply one canonical [ontology edit](#reviewed-configuration-batches) in `edit`. Declarations are prepared before style changes in the same batch. |
| `node-style` | `set` with `selector` and a partial `style`, `remove` with `selector`, or `move` with `selector` and final zero-based `index`. Tag prefixes and values of the configured Style property use the same style dictionary. |
| `relationship-style` | `set` with the configured `field` and `style`, or `remove` with `field`. Supply `inverse: {field, style?}` to edit the configured partner in the same operation. Each endpoint receives its own overrides. |
| `palette` | `set` with `id` and `value: {name, light, dark}`, or `remove` with `id`. Active appearance and view dependencies are checked. |
| `lens` | `set` with `id`, `value: {name, scope, mode, expression, style?}` and optional `enabled`. New lenses start disabled by default. Change activation with `enable` and `enabled`, reorder with `move` and final zero-based `index`, or `remove`, each with the lens `id`. Later matching style lenses win field by field. |
| `pin` | `add` with an exact existing vault file `path`, `remove` with the returned occurrence `id`, or `move` with that `id` and `before` set to another occurrence ID or `null` for the end. Pin labels are derived from K-Plex's native presentation. |
| `preference` | Supply an advertised `key` and its typed `value`. `noteTypeField` is the canonical Style property preference. |
| `theme` | `select` with an installed theme `id`. Use a separate batch for a theme selection or installation. |

Omit style fields to keep their saved overrides. Use `null` to clear an override and restore
inheritance. A color can be a hex or RGB(A) literal, `"transparent"`, `{kind: "palette", id}`,
or `{kind: "theme", variable}` for one CSS custom property. Theme and palette references retain
their identities when the Obsidian color mode changes.

Apply using `await configuration.applyEdits({previewId, confirm: true})`. A token is single-use
and expires after five minutes. A reload or intervening configuration change can retire it earlier.
A changed batch joins the native queued settings write. `state: "saved"` means storage accepted
the batch. `verified: true` confirms the reviewed values were observed in both stored and live
settings. `refreshPending` reports pending or failed display refresh independently. When storage
was accepted but verification failed, inspect the current settings before taking another action.
`WRITE_FAILED` or `STALE_REVISION` requires a fresh preview. An unchanged batch returns
`state: "unchanged"`. Verified writes may return a session-local rollback ID valid for up to
30 minutes. Use `previewRollback` and confirm its new token to restore the reviewed roots.

### Export and import settings pages

Use `exportSettings` to create a detached versioned JSON page. Preserve exact IDs and spellings.
For portability across vaults, import palette and ontology pages before styles or lens definitions
that reference them. The destination must already contain the paths of any fixed pins you import.
Read returns periodic and unsupported pin rows. Select the fixed rows for portable pin import.
Exporting paths or lens selectors requires `allowPrivate: true`. Review theme, ontology and style
pages for private labels and identifiers before sharing.

Pass the exported page as `document` to `previewImport`. `replace: true` permits collisions on
the selected entries. Style imports merge the supplied fields. Existing entries outside the page
are retained. Imported lenses start disabled. A theme import takes one exported theme per review.
Choose a unique custom ID and name when importing factory appearance into another vault. Select an
installed theme in a separate review. Existing-style precedence is preserved on imports, and newly
added styles, lenses and fixed pins follow the source page order at the end of the destination list.
Use move operations to adjust ordering relative to existing entries.

### Inspect effective canvas styles

Call `inspectStyle({canvasId, kind: "node" | "link", id, expectedRevision?})`. Use the exact
occurrence or connection ID returned by `canvas({canvasId})` and pass that envelope's revision.
Wait for a committed frame with `scenePending: false`.

The result includes the effective style, the same element's `withoutStyleLenses` baseline, and
`layers` ordered from first applied to last applied. `winners` maps each configured field to its
winning layer index. `paint` contains CSS color inputs, including theme and palette references and
fallbacks. The baseline uses the current committed element's geometry and membership. Inspection
does not toggle lenses or acquire note content. A pending frame returns `UNAVAILABLE`, a retired
revision returns `STALE_REVISION`, and unsupported structural connectors return `UNSUPPORTED`.

## Portable configuration

Configuration methods use the same [portable package format, validator, privacy checks and import planner](PORTABLE_PRESETS.md) as the native Facets/lens UI. They do not edit `data.json` directly.

```js
api.configuration.list({offset: 0, limit: 100});
api.configuration.export({kind: "facets", id: "map-roles", lensIds: []});
api.configuration.export({kind: "lens", id: "my-lens", allowPrivate: true});
api.configuration.validate(packageJson);
```

`list()` pages presets, lenses and palette identities independently using the same offset/limit, with separate totals and an aggregate `truncated` flag. The maximum page is 200. Export is explicit per definition. Lens enabled state is excluded from packages. Selected dependencies and privacy consent are explicit; `allowPrivate` defaults to false. The validator returns its canonical structured `valid`/`invalid` result within the API envelope.

Import requires a reviewed, expiring capability and a second explicit confirmation:

```js
const preview = api.configuration.preview(packageJson, {
  targetId: "reviewed-copy",
  replace: false,
  lensIds: [],
  replacePalette: [],
});
if (!preview.ok) throw new Error(preview.error.code);

// Inspect preview.value.package, choices, privacy and target identity first.
const saved = await api.configuration.apply({
  previewId: preview.value.previewId,
  confirm: true,
});
```

Only 16 previews are retained per API instance; a preview expires after five minutes, and applying it consumes it. The returned package and choices are detached: editing them cannot change the retained plan. A changed choice requires a new preview. Replacing an installed target requires `replace: true` with its exact identity. Dependency lenses are opt-in and imported disabled; colliding dependency lenses must be imported separately. Palette replacement is opt-in.

The preview captures target, dependency, palette, incoming-settings and appearance ownership, and the queued writer checks those owners again before acceptance. Receiving a different configuration and then the original values does not revive an old review. Stale/invalid previews, capacity failures and rejected saves publish no partial configuration. Unrelated entries remain mergeable. Import never selects a canvas view/preset, automatically enables a lens, edits notes or changes ontology/index policy.

A successful apply returns `state: "saved"`, `refreshPending`, `verified`, the observed configuration revision and exact target readback. `refreshPending: true` means persistence succeeded but display refresh is pending; do not replay the old import. `verified: false` means the accepted save could not be verified against current live state, for example after a later settings receipt, an unavailable readback or API teardown. When readback is unavailable, the receipt's revision and readback are `null`. Reacquire the current API and inspect the target. A failed apply requires a fresh preview before retrying.

## GraphQL

`query()` executes actual GraphQL through bundled GraphQL.js, using the same read operations:

```js
const result = api.query({
  query: `query Knowledge($id: ID!) {
    ontology { fields { name role partner description configured discovered } }
    node(id: $id) { id name kind path }
    neighbors(id: $id, limit: 20) {
      items { targetId role relationType definition }
      truncated
      coverage { scope complete pending }
      revision { semantic source configuration }
    }
  }`,
  variables: {id: "Existing note.md"},
  operationName: "Knowledge",
});
```

The outer result is the normal API envelope. GraphQL execution then supplies `value.data` and optional `value.errors`; inspect both. Field errors retain their machine code in `extensions.code`. Variables, aliases, fragments and schema introspection are supported. Actions are explicit JavaScript methods: no GraphQL mutation or subscription API is registered. Request-level `requireComplete` applies to each requested read's actual scope: configured ontology can succeed before graph completion, while incomplete graph reads produce field errors. An explicit discovered-ontology completeness request also requires a complete discovery certificate. The outer envelope's global coverage remains informative and does not veto a configuration-only query.

The transport is constructed lazily. Queries are bounded to 16,384 characters and 4,096 tokens, with depth 20, expanded-selection and execution cost 65,536, bounded variable structures, normal per-read page/work limits and the shared output cap. Graph/canvas root reads reserve their worst-case work before execution; aliases share the total budget. Search also has a 262,144-character inspection budget. Repeated aliases and fragments consume those budgets. All resolvers run synchronously within a revision frame; there is no uncontrolled recursive graph traversal or asynchronous hydration. Use `capabilities()` and schema introspection for discovery instead of assuming a handwritten query language.

## Errors and optional exports

Machine codes include `API_UNAVAILABLE`, `INVALID_ARGUMENT`, `NOT_FOUND`, `AMBIGUOUS_CANVAS`, `INDEX_INCOMPLETE`, `LIMIT_EXCEEDED`, `STALE_REVISION`, `CANCELLED`, `CONFIRMATION_REQUIRED`, `WRITE_FAILED`, `UNAVAILABLE` and `UNSUPPORTED`. Messages are developer diagnostics; code is the stable discriminator.

Mind Map Markdown export reuses the shared service from merged PR #237 and is advertised as
`exports.mindmapMarkdown: true`. PR #238's native PNG export is now merged, but image export
through this API remains unavailable (`exports.image: false`). Future API integration must reuse that shared exporter;
version 1 adds no duplicate capture or export engine. See [Obsidian CLI usage](CLI.md) for direct
invocation and readback examples.

GraphQL.js is bundled under its MIT license. Its full installed copyright and permission notice is retained in the generated JavaScript through the adapter's legal-comment block, alongside the bundler's existing third-party legal comments.
