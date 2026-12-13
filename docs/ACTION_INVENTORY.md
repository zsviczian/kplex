# Action inventory and compatibility boundary

This inventory records the bounded feature assignment in `ACTION_MANAGER_IMPROVEMENT.md`. Structural C15–C26 work remains paused. `src/core/plex/actions.ts` is the portable metadata owner; `src/application/ActionManager.ts` resolves fresh surface/shared-command targets and accepts execution. Host effects remain in existing plugin services. App and PlexGraph retain their state and projection/camera policies.

The catalog contains fixed actions, not commands generated from files, fields, edges or saved history. A descriptor with no mounted/capable implementation is unavailable. Publication controls Obsidian discovery independently of local shortcuts. Commands use the public registration API with no global default hotkeys.

## Preserved commands

All IDs below are **local Obsidian IDs**; Obsidian owns the existing `k-plex:` prefix. All remain published on upgrade. Ordinary commands dispatch through the manager after a pure check. Ontology commands retain `editorCheckCallback` and a short-lived invocation token for the supplied editor/cursor field.

| Existing command | Catalog action | Canonical operation / target |
| --- | --- | --- |
| `kplex-start` | `surface.open-tab` | `activateView`; native surface opening |
| `kplex-rebuild-index` | `index.rebuild` | `rebuildIndex`; existing indexing owner |
| `kplex-copy-index-diagnostics` | `index.copy-diagnostics` | Existing diagnostics clipboard operation |
| `kplex-open-popout` | `surface.open-popout` | Existing window-opening path; device capability retained |
| `kplex-open-sidepanel` | `surface.open-sidepanel` | `activateSidepanel` |
| `kplex-search` | `search.focus` | App search focus; suitable surface ownership |
| `kplex-add-child` | `relationship.create-center.child` | `openRelationModal`; accepted center of the associated canvas |
| `kplex-add-parent` | `relationship.create-center.parent` | Same composer and center selection |
| `kplex-add-friend` | `relationship.create-center.left` | Same composer; semantic friend role |
| `kplex-add-challenger` | `relationship.create-center.right` | Same composer; semantic challenger role |
| `kplex-sync-tab-from-plex` | `document.sync-from-center` | `syncMostRecentTabWithKplex`; shared center |
| `kplex-sync-plex-from-tab` | `center.sync-from-document` | `syncKplexWithMostRecentTab`; explicit document policy |
| `kplex-focus-active-note` | `center.focus-active-note` | Existing active-note focus policy |
| `kplex-ontology-select` | `ontology.assign.select` | Editor field chooser → `assignFieldToOntology` |
| `kplex-ontology-parent` | `ontology.assign.parent` | Supplied editor field → parent assignment |
| `kplex-ontology-child` | `ontology.assign.child` | Supplied editor field → child assignment |
| `kplex-ontology-left` | `ontology.assign.left` | Supplied editor field → friend assignment |
| `kplex-ontology-right` | `ontology.assign.right` | Supplied editor field → challenger assignment |
| `kplex-ontology-previous` | `ontology.assign.previous` | Supplied editor field → previous assignment |
| `kplex-ontology-next` | `ontology.assign.next` | Supplied editor field → next assignment |
| `kplex-ontology-hidden` | `ontology.assign.hidden` | Supplied editor field → hidden assignment |
| `kplex-ontology-excluded` | `ontology.assign.excluded` | Supplied editor field → excluded assignment |

Nine newly default-published commands are `kplex-actions`, `kplex-configure-actions`, `kplex-focus-graph`, `kplex-history-back`, `kplex-history-forward`, `kplex-toggle-pin`, `kplex-open-pins`, `kplex-support-report-bug` and `kplex-wander`. Other configurable actions are publishable with their catalog's stable IDs, initially unpublished. Composer session entries have no host command.

## Preserved local mappings

The compatibility exports in `internalHotkeys.ts` remain available. Migration reads **raw persisted data before merging defaults**, uses the existing legacy sanitizer and translates `null` to explicit `[]`. Legacy Latin letters/digits become physical `KeyX`/`DigitN` bindings, matching the historical matcher. Named keys remain logical. Unknown legacy entries are bounded compatibility data and never dispatch.

| Legacy action | Catalog action | Existing local default |
| --- | --- | --- |
| `moveUp` | `selection.move.up` | ArrowUp |
| `moveDown` | `selection.move.down` | ArrowDown |
| `moveLeft` | `selection.move.left` | ArrowLeft |
| `moveRight` | `selection.move.right` | ArrowRight |
| `sectionUp` | `selection.section.up` | Alt+ArrowUp |
| `sectionDown` | `selection.section.down` | Alt+ArrowDown |
| `sectionLeft` | `selection.section.left` | Alt+ArrowLeft |
| `sectionRight` | `selection.section.right` | Alt+ArrowRight |
| `activate` | `node.activate` | Enter; established neighbor activation/center rename compatibility |
| `focusSearch` | `search.focus` | F4 |
| `focusFind` | `find.focus` | Mod+F |
| `addParent` | `relationship.create-center.parent` | Mod+ArrowUp |
| `addChild` | `relationship.create-center.child` | Mod+ArrowDown |
| `addFriend` | `relationship.create-center.left` | Mod+ArrowLeft |
| `addChallenger` | `relationship.create-center.right` | Mod+ArrowRight |

`Mod` resolves from the environment's platform convention. New logical mnemonic defaults do not replace explicit migrated/user mappings. Disabled bindings and false publication survive subsequent loads. Fresh installs enable crossing sections at arrow boundaries; any existing saved settings object is an upgrade and preserves the previous boundary behavior.

## Interaction dispositions and retained owners

“Configurable” means a catalog action reachable from local action/help/settings and, where metadata allows, a published command. A local graph shortcut needs actual graph ownership; visibility or the workspace's active leaf is insufficient. Native protocols are not configurable global graph actions.

| Pointer/control meaning | Disposition / catalog route | Canonical owner and consumed route |
| --- | --- | --- |
| Click node; select/reveal displayed occurrence; section jump | Configurable `node.activate`, `selection.move.*`, `selection.section.*`, `selection.center`, `nodes.open` | PlexGraph occurrence selection/reveal; App `activate`; projected rows only |
| Double-click/open file, URL, unresolved node or heading | Configurable `node.open`, `node.edit` | Existing notes/URLs center and ensure the managed sidecar via `openSidecar`; sections retain `openSection`, ghosts retain deliberate materialization, and `node.edit` keeps its document-opening policy |
| Open existing tab/new tab/adjacent pane/pop-out/browser/web viewer | Configurable `node.open.focus-tab`, `node.open.{new-tab,split,window,browser,web-viewer}` | `focusOpenFileTab`, `openFileInNewTab`, `openFileInAdjacentPane`, `openFileInPopout`, `openUrlInBrowser`, `openUrlInWebViewer`; owning leaf/document and device predicates retained |
| Node context menu, rename, note type, copy link, delete | Configurable `node.context-menu`, `node.rename`, `node.note-type`, `node.copy-link`, `node.delete` | Existing context menu/RenameNoteModal/note-type dialog/delete service; delete requires selection or explicit target |
| Node/gate Add note; create parent/child/friend/challenger/previous/next | Configurable `relationship.create-center.*`, `relationship.create-selected.*` | `RelationModal` and canonical `createRelationToPage`; center and selected origins remain distinct |
| Drag connection; choose target; visible connection mode | Configurable `relationship.connect`, `relationship.connect-visible` plus retained pointer gesture | Existing relation composer and graph gesture policy; roles are semantic, never a previous/next-to-physical-gate cast |
| Connection details, relink, unlink | Configurable `relationship.details`, `relationship.relink`, `relationship.unlink` | Existing evidence picker/RelationshipExplanationModal and canonical writers; inferred-only evidence is inspectable, not fabricated removable data |
| Create/return, create another, follow, edit, cancel | Session `composer.{submit,another,follow,edit,cancel}` | Existing composer submit/close callbacks, captured origin and explicit saved/pending outcomes; no global commands |
| Search input and Find control | Configurable `search.focus`, `find.focus` | App search focus and PlexGraph Find disclosure; search selection remains a native list operation |
| Back/forward buttons and history footer | Configurable `history.back`, `history.forward`, `history.open` | App history cursor and complete searchable picker; missing history never materializes a file |
| Pin/unpin, pinned footer, ordered slots | Configurable `pin.toggle`, `pin.add`, `pin.remove`, `pins.open`, `pin.open-slot.1`…`.9` | Existing pin persistence and App activation/picker; saved slots are resolved before hydration/filtering |
| Expand/fold center Markdown sections or heading descendants | Configurable `sections.{toggle,fold-all,unfold-all}`, `section.{toggle-level,fold-descendants,unfold-descendants}` | PlexGraph's existing transient section projection/fold sets; not ontology tree folding |
| Depth, aliases, connectors, areas, filter/lens/sort/visibility controls | Configurable `view.depth.toggle`, `view.aliases.toggle`, `view.connectors.toggle`, `view.areas.toggle`, `view.{filters.open,lens.choose,sort.choose,visibility.open}` | Existing App toolbar setting callbacks and native filter disclosure; presentation-only effects |
| Layout controls, zoom, fit, pan | Configurable `view.layout-controls`, `view.zoom-in`, `view.zoom-out`, `view.fit`, `view.pan.*` | Existing PlexGraph `applyCamera`, `fit` and layout disclosure; no second camera model |
| Embedded editor, sidecar, sync menu, move/detach/fold sidecar | Configurable `editor.focus`, `view.center-editor.toggle`, `view.sidecar.*`, `view.sync.choose` | Existing embedded editor and managed companion-leaf operations; position literals remain left/right/above/below |
| Action menu/help/preferences | Configurable `actions.open`, `keyboard.help`, `actions.configure` | Catalog-generated command palette, separate read-only KeyboardHelpModal and native settings; palette launch captures center separately from strict selection |
| Native button Enter/Space, link activation, slider arrows, menu traversal, Tab | Native widget protocol | Widget/native Scope owns delivery; graph dispatcher does not expand into these contexts |
| Editor caret, clipboard, undo, composition/dead/AltGraph input | Native editor/input protocol | Existing editor/suggester; only explicit focus-transfer actions may participate in owned editor regions |
| Suggestion acceptance before composer submit | Session/native protocol | Existing suggester acceptance consumes its event; it cannot also submit |
| Shortcut recording | Native isolated recorder protocol | Settings recorder; action dispatch is suspended during recording |

Pointer drag/resize/touch suppression remains in the scene implementation. Those mechanics do not become action-manager state. Context-menu and toolbar callbacks must converge on the same manager operation/target/outcome where configurable; direct calls to the canonical service must be audited for parity before delivery sign-off.

The native Actions and Shortcuts settings page and local action picker derive their rows from `ACTION_CATALOG`. Register fixed operations in that catalog before exposing them from UI or publishing a command. Supply a current-context implementation in the owning surface or host, and route each menu or toolbar action through the same ID. The shortcut default and native-publication default are independent of whether the operation is configurable. The command registration regression rejects direct `addCommand` calls outside the catalog adapter.

| Audited workflow | Catalog route and target |
| --- | --- |
| Move a note or folder | `node.move` opens the canonical native move dialog for the captured physical item. |
| Link earlier or later daily note | `node.daily.link-previous`, `node.daily.link-next` search only after acceptance, then open the current relationship composer. |
| Breadcrumb export, canvas background and K-Plex settings | `view.export.breadcrumbs`, `view.appearance.background`, `view.settings.open` reuse the current trail, canvas color editor and native settings bridge. |
| Publish Static Site | `view.publish.open` preserves the desktop command ID `kplex-publish-static-site` and uses the existing publication workflow. |
| Synchronize or reveal the linked document | The sync menu uses the existing `document.sync-from-center` and `center.sync-from-document` actions. `view.sync.reveal-linked` reveals the tab that owns the current link. |
| Copy the K-Plex CLI Skill | `support.copy-cli-skill` copies the existing Skill text through the shared clipboard owner. |
| Exploration Canvas card actions | `node.elastic.remove`, `node.elastic.anchor.toggle`, and `node.elastic.connect-local` act on the accepted card. `branch.toggle` and `node.elastic.explore-more` own the two disclosure buttons. The selected-card menu opens through `node.context-menu`. |
| Exploration Canvas document actions | `view.elastic.new`, `view.elastic.open`, `view.elastic.save`, `view.elastic.save-as`, `view.elastic.native`, `view.elastic.undo`, and `view.elastic.pin.toggle` operate on the invoking canvas. |

Keep individual dynamic rows such as named canvas views, saved presets, appearance sources and connection evidence under their existing picker or menu owner. The entries require data from the originating context. A local Exploration Canvas connector's Remove and Convert options act on the exact painted connector passed to its menu. Existing `relationship.details`, `relationship.relink` and `relationship.unlink` offer keyboard workflows for semantic relationships. Native widget controls retain their original input handling.

`view.fit` centers the current central node and renews its automatic fit lifetime. With Auto fit on navigation enabled, later displayed geometry follows that camera until manual `view.zoom-*`, `view.pan.*` or camera gestures retire it; a new navigation renews fitting. This remains PlexGraph policy, with no new action ID or manager camera state. Native embedded drawing fitting has a separate untouched view-mode lifetime and keeps the existing untransformed host surface.

## Acceptance and evidence boundary

Foundation tests are in `tests/action-foundation.test.mjs`. They cover command/catalog identity, cheap availability, shared/local targets, strict selection, capture and generation checks, run/cancel/session guards, malformed arguments, outcomes, migration, exact chord/ambiguity policy and public command diffs. They do not establish native Scope precedence, global-hotkey retention, keyboard layout transport, physical-device touch or complete operation availability. Those remain in the assignment's exact-build Obsidian H01–H28/platform acceptance lane.

No fallback plugin discovery, global graph-key capture, second semantic classifier, second history engine, bulk relationship writer or host hotkey-file editing is introduced by these contracts.

## Laptop-friendly fresh defaults

The legacy migration table above describes preserved existing bindings. Fresh defaults use / search, ? read-only help, R rename, 0 select center, M node menu, Ctrl/Cmd+Shift+G graph focus and Ctrl/Cmd+Shift+E associated editor focus. No fresh default requires a function key, Home or ContextMenu key. Saved bindings and explicit disables survive; Reset adopts the current default. Printable-only chords, including Shift punctuation, are registered and compiled only for the graph region.

## Wander session

`view.wander.start` publishes `kplex-wander` by default and routes through the same owning surface as the existing action palette and Plex/node native context menus. The node-menu label explicitly starts from the current center. `view.wander.stop` is configurable and initially unpublished. The bottom X and priority Escape dispatch this same stop operation. Neither action changes saved settings or command hotkeys.

`WanderController` owns one per-view cancellable cycle and immutable entry-Zen snapshot; `PlexGraph` supplies finite displayed occurrence candidates, selection/reveal and exact-incarnation preflight. App’s normal activation/history/document-sync owner receives explicit user/Wander navigation intent. Native input and other accepted surface actions pause without intercepting playback widgets; native dialogs retain Escape ownership. View unload/migration retires the controller and its owning-window timer.

## Bare-canvas context menu

`createPlexContextMenu` composes Wander, K-Plex settings, checked Zen and desktop fullscreen toggles,
the background picker, and a final separated Report a bug item. It captures the launching surface
for existing playback/display actions. Settings uses the existing guarded native bridge; support
uses the existing synchronous clipboard-first entry point before any action-dispatch await. These
local menu labels introduce no new published command IDs or default command-count changes.

`PlexBackgroundModal` owns a local native ColorComponent draft and Save/Cancel controls. The graph
view closes its owned picker on unmount/migration. Cancel/retired callbacks never persist; unchanged
Save preserves alpha, and a changed color follows the native Settings opaque-color policy and normal
settings persistence/presentation refresh. No graph policy, storage schema or relationship data is
introduced.

The finite `relationship.hide` action is shared by connector context menus, Connection details and configurable graph commands. It always confirms an exact Markdown source and configured Hidden field, adds evidence through the existing metadata writer, preserves original source links and publishes one canonical source. File-delete confirmation preferences do not grant Hidden write consent.


## Rooted hierarchy actions (#219)

`branch.toggle` addresses an exact selected occurrence and its current canonical node. `branches.expand-generation` and `branches.collapse-generation` operate only on the currently displayed bounded frontier; they are not recursive scanners. `view.root.selected` explicitly adopts the selected/current note as root. These actions are configurable and initially unpublished, with no new default shortcut. The node disclosure, native menu, generation buttons and current-note root button dispatch through the same existing action owner.

Branch expansion is separate from `editor.expand`/`editor.collapse`. A fold or different root that would remove a live occurrence editor is refused with a localized explanation. Primary unmodified Mind Map pointer activation requests the exact eligible occurrence's editor after accepted navigation; keyboard/Find selection never does so. A retired originating view cannot issue the delayed editor request. Unsupported targets and modifier opening keep existing behavior. Capacity remains one per canvas.

Attention-following definitions remain compatible with one another. A live attention-following editor cannot switch into occurrence hosting merely because both definitions advertise editor capability: close it first. Existing Compass/Wu Xing attention-host consumers need no API changes. Rooted maps permit one initial current-prepared-root fit, then preserve manual/restored camera intent across attention/editor/geometry changes; explicit Fit/reroot remain deliberate.
