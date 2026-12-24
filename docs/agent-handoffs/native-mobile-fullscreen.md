# Obsidian 1.16 native mobile chrome in K-Plex fullscreen

**Implementation handoff — Zsolt's Codex Agent, 2026-12-24.** This draft adds a planning file only. It is not a runtime fix or evidence of device acceptance. Implement and validate on this branch, then remove the temporary handoff file before final merge (retain the design decisions and results in the PR and executable tests).

## Problem and scope

Obsidian 1.16 (public mobile release 1.16.2, December 22, 2026) introduces native navigation and header buttons on supported mobile phones. The maintainer's screenshots contrast the native interface (separate bottom navigation and floating + button, native top buttons) with the old HTML toolbar (single bottom strip in desktop mobile emulation). When K-Plex is opened in a sidepanel or a supported main workspace tab and enters K-Plex fullscreen, native controls remain above the graph and can obscure K-Plex's own controls, including the recovery/exit control. CSS that hides the HTML navbar cannot hide controls rendered outside the WebView.

Reproduce on a real device with **Settings → Interface → Native interface** enabled. Open K-Plex through the existing sidepanel entry, enter fullscreen, attempt to use the graph controls, then exit fullscreen. Repeat from a main tab where the host and current K-Plex surface policy support one. Compare with Native interface disabled. **`app.emulateMobile(true)` on desktop produces the legacy HTML toolbar, not the native interface.** Desktop screenshots, DOM hit tests and computed styles cannot prove the native buttons have disappeared or are no longer intercepting touch.

Deliver a localized Obsidian host integration fix, not a new presentation mode or a redesign. Preserve the existing supported surface-opening policy, independent fullscreen/Zen states, shared display actions, same React root/camera/selection, sidebar restoration, Windows native titlebar exclusions and minimum supported Obsidian version. Fullscreen means immersive within Obsidian, not browser/OS fullscreen. No new setting, no persistent changes to the user's Native interface preference, no unrelated index, semantic, settings, publishing or architecture work.

Related: [#339 broader 1.16 compatibility](https://github.com/zsviczian/kplex/issues/339), [#83 fullscreen and Zen](https://github.com/zsviczian/kplex/issues/83), [#314 earlier mobile sidebar fullscreen fix](https://github.com/zsviczian/kplex/pull/314), [#96 Windows controls must remain accessible](https://github.com/zsviczian/kplex/issues/96). This is a focused companion to #339, not a claim to fix its other acceptance criteria.

## Verified baseline

Base: [9694dd0](https://github.com/zsviczian/kplex/commit/9694dd0e7fbd0c4001c52ff0697d088f696b6325). Recheck the branch and repository instructions before implementing.

- [KplexDisplayModes.ts](https://github.com/zsviczian/kplex/blob/9694dd0e7fbd0c4001c52ff0697d088f696b6325/src/ui/KplexDisplayModes.ts): `toggleFullscreen()` already creates `.kplex-fullscreen-overlay` as a **direct child of content.ownerDocument.body**, moves the existing content into it and retains an anchor for exact restoration. `exitFullscreen()` removes this overlay. `syncNativeChrome()` calls the mobile navigation lease with active = fullscreen OR active (main workspace OR Zen); immersive = fullscreen OR Zen. Fullscreen has one owner per document. `dispose()` and pagehide release resources.
- [mobileNavigationChrome.ts](https://github.com/zsviczian/kplex/blob/9694dd0e7fbd0c4001c52ff0697d088f696b6325/src/adapters/obsidian/mobileNavigationChrome.ts): `leaseMobileNavigationChrome()` manages the exact class `kplex-mobile-navbar-docked` or `kplex-mobile-navbar-hidden` on `body > .app-container > .mobile-navbar`, observes direct app children for replacement and transfers ownership per document. `leaseMobileFullscreenDrawer()` manages drawer/backdrop stacking. Despite the historical name/comment, the existing navbar lease only manipulates DOM/CSS, not the native platform controls.
- [styles.css](https://github.com/zsviczian/kplex/blob/9694dd0e7fbd0c4001c52ff0697d088f696b6325/styles.css#L3926-L3959): fullscreen overlay is already fixed/inset 0 and below native menus/previews. Legacy navbar hidden class uses display:none; docked class reserves the actual bar's height. Do not remove these behaviors or the drawer stacking fix.
- [KplexView.tsx](https://github.com/zsviczian/kplex/blob/9694dd0e7fbd0c4001c52ff0697d088f696b6325/src/ui/KplexView.tsx): existing active-leaf, layout-change, window migration, onClose and plugin unload paths own display lifetime. Reuse these, including active embedded content checks and camera-resize preparation.
- [fullscreenChrome.ts](https://github.com/zsviczian/kplex/blob/9694dd0e7fbd0c4001c52ff0697d088f696b6325/src/adapters/obsidian/fullscreenChrome.ts): Windows-only measurement/exclusion of native window buttons is a distinct concern; preserve it.

## Host findings (self-contained implementation reference)

Official [native interface documentation](https://docs.obsidian.md/themes/native-interface) and [1.16 mobile release notes](https://obsidian.md/changelog/2026-12-22-mobile-v1.16.2/) confirm native UI outside the WebView, enabled by default on supported iPhone and Android 12+ phone layouts, and the documented main-document body class `has-native-chrome`. Android can switch out of native UI in tablet layouts. Separate native sidebar WebViews use `is-sidebar-web-view`; native sheet documents use `is-native-sheet`; iOS Duo can have a vertical native bar (`has-native-bar`). Do not assume every mobile document is the main native-chrome owner.

The maintainer supplied static analysis of Obsidian 1.16.2 app.js. The following internal behavior is a candidate to validate, **not a supported public API or physical-device evidence**:

1. Core Slides presentation and the image lightbox create a direct body child with `data-covers-native-chrome="true"`. Native overlay discovery scans direct children of the main body, ignoring closing/native-alert elements; a nonempty `dataset.coversNativeChrome` is truthy (even the string "false").
2. Android uses overlay presence in toolbar visibility: `hidden: hasOverlays || navbarButtonGroup.hidden || !navbarElement.isConnected`. Both bottom islands, including the floating + button, should hide. Overlapping header groups may also hide; native text selection can end when the page becomes covered.
3. iOS checks intersection between overlay layout geometry (offsetLeft/Top/Width/Height and offsetParent) and native button frames. A real viewport-sized overlay, not a zero-size or display:none marker, should cover the relevant groups. Include orientation and native side/vertical bar layouts if available.
4. The host observes body class changes and direct child-list mutations. **Set the attribute before appending** the body child and remove the element on exit; attribute-only changes on existing elements may not trigger a recomputation. To retire an existing marker, remove it rather than setting its value to "false".
5. Alternative from supplied static analysis: internal `app.mobileNavbar.hide()` detaches the HTML navbar and sets its button group's hidden flag; `show()` restores conditionally (keyboard/search/editor toolbar state). It may hide native bottom controls too, but modifies shared state, may race host show/hide, and cannot be assumed to hide native header controls. Prefer the overlay contract. Do not blindly invoke private hide/show or toggle the preference `app.vault.getConfig("mobileNativeInterface")`. Check actual installed types/docs and host version before introducing any internal seam; isolate, feature-detect, explain fallback and verify physically.
6. Do not override `--safe-area-inset-*`, `--native-header-inset` or `--mobile-toolbar-height` to hide chrome. The supplied analysis also notes the 1.16 legacy navbar moves from transform to translate and removes `--hidden-nav-navbar-transform`; current K-Plex uses neither removed variable nor old transform for hiding.

## Proposed implementation — reuse before adding anything

### Fullscreen: tag the overlay K-Plex already owns

Prefer the smallest change: create the existing fullscreen overlay with the host's data attribute in the creation attributes, not on the nested React root. This is illustrative, not a prescribed new API:

```ts
// In the existing host-owned fullscreen entry path, after establishing the
// native-chrome document and mobile capability:
this.overlay = document.body.createDiv({
  cls: "kplex-fullscreen-overlay",
  attr: { "data-covers-native-chrome": "true" },
});
```

Gate the internal contract to the mobile host/capability (documented body class; consider a narrowly mobile-scoped pre-tagged overlay if needed for live native-interface transitions, and validate both paths). Leave desktop unchanged. Preserve existing legacy CSS lease even when native interface is enabled; it remains needed for old hosts, desktop emulation, and fallback. Avoid a second viewport marker when the existing overlay is the recognized body child. Do not add a new DOM observer or global state unless needed to reconcile actual host lifecycle.

**Sidebar ownership is a key device investigation.** On native phones, a sidepanel may have a separate WebView/document. Inspect the fullscreen overlay's actual document and its body classes in both tab and sidepanel paths. The current content-owning-document overlay is correct for same-document fullscreen, but tagging a sidebar child is not proven to notify the main native chrome observer. If the fullscreen surface belongs to a different document, determine how Obsidian's own fullscreen content crosses this boundary and whether a verified, accessible main host document is available through the existing host composition. Do not blindly use global document, guess a bridge, move the React root across WebViews, add a browser fullscreen call, or bypass the host. A small host-scoped marker in the **actual** chrome-owning body is acceptable only if needed and physically validated; lease it to this fullscreen session. If no safe verified mechanism exists, report the sidebar case as a blocker rather than declaring success from the tab or desktop path.

For the conditional separate marker, set all attributes/styles before append: fixed inset 0, pointer-events:none, transparent, aria-hidden=true, no focusable content, meaningful viewport geometry. Remove exactly that marker on release. Keep UI stacking as before; neither the marker nor overlay may intercept native dialogs/menus incorrectly.

### Lifetime and mode transitions

- Integrate with the existing display owner and mobile host adapter; do not copy action handlers into graph controls, menus or commands. Both surfaces use the same path. Preserve preparation/focus, native drawer classes, root identity, anchor restoration, native header exclusions and existing docking behavior.
- Ensure acquisition/removal is idempotent on repeated toggles, ownership transfer, active leaf changes, pagehide, detach, layout change, migration, failed entry and plugin unload. No retained marker, callbacks, stale owner or unexpected body mutation after release. If a capability or document changes while fullscreen is active, reconcile safely (including toggling Native interface if the host permits, orientation/phone-tablet transitions). Avoid broad subtree observation and avoid removing foreign plugin/host overlay state. Let Obsidian recalculate its own visibility from remaining overlays instead of forcing buttons visible on exit.
- Preserve normal/Zen-only/Fullscreen-only/combined mode independence and existing legacy mobile behavior. The **requested fix is fullscreen**: native header and bottom controls overlapping fullscreen should disappear. Zen-only historically hides the bottom HTML navbar without taking over the viewport; do not add a full-viewport native overlay for Zen-only merely because both modes share the immersive boolean. Test native Zen-only and transition Fullscreen+Zen → Zen; if bottom chrome can be hidden safely without changing Zen semantics, reuse the host lease. If that requires an additional private API or hides unrelated header controls, document the gap and obtain a design decision rather than silently broadening Zen behavior. Zen's legacy CSS behavior remains mandatory. Normal mode should respect the native interface's own visibility/layout and any other overlay.
- Scope all changes to Obsidian host code and relevant CSS. No duplicate layout engine, no new setting, no new dependency, no shared state changes outside the existing lease.

## Physical-device diagnostic (optional, before coding)

In a disposable vault on a physical Android/iPhone, run in the verified main chrome-owning document (e.g. Android remote WebView devtools), not desktop emulation:

```js
(() => {
  const cover = document.createElement("div");
  cover.dataset.coversNativeChrome = "true";
  cover.setAttribute("aria-hidden", "true");
  Object.assign(cover.style, {
    position: "fixed", inset: "0", pointerEvents: "none",
    background: "transparent"
  });
  document.body.appendChild(cover);
  setTimeout(() => cover.remove(), 5000);
})();
```

Observe native controls disappearing and returning, and underlying touch interaction. This isolated probe only verifies the host candidate, not K-Plex integration. Do not persist the probe in shipped code. See [Obsidian mobile development](https://docs.obsidian.md/plugins/mobile) and [Android remote debugging](https://developer.chrome.com/docs/devtools/remote-debugging).

## Tests and acceptance

Extend actual existing tests rather than introducing a parallel harness:

- [tests/display-modes.test.mjs](https://github.com/zsviczian/kplex/blob/9694dd0e7fbd0c4001c52ff0697d088f696b6325/tests/display-modes.test.mjs), already in npm test: test direct-body covering attribute at insertion, owning document, nonzero geometry, correct mode gating, absence on desktop/legacy or inert legacy behavior if pre-tagging, restoration and foreign-overlay coexistence. Cover repeated enter/exit, unload/close, pagehide, failed acquisition, owner transfer/migration, and class changes if a reconciler is introduced. Keep legacy dock/hidden and sidebar Zen assertions, graph root/camera preservation and Windows checks.
- [mobileNavigationCases.mjs](https://github.com/zsviczian/kplex/blob/9694dd0e7fbd0c4001c52ff0697d088f696b6325/scripts/testing/obsidian/mobileNavigationCases.mjs) and [mobileSidebarCases.mjs](https://github.com/zsviczian/kplex/blob/9694dd0e7fbd0c4001c52ff0697d088f696b6325/scripts/testing/obsidian/mobileSidebarCases.mjs): retain native desktop-host legacy-navbar and drawer stacking checks; label them **HTML/emulation**, not physical-native evidence. Add DOM contract checks without asserting that CSS visibility or elementFromPoint proves native visibility.
- Use `node --test tests/display-modes.test.mjs`, `npm run verify:obsidian:display-modes`, the applicable existing phone/workspace lane (inspect `verify:obsidian:authoring-workspace-phone` and runner prerequisites), and `npm run verify` as required by repository instructions. Stage exact build with `npm run build:local` for native checks; record actual host/build/platform. No reason to expand the change into indexing; do not run additional expensive indexing-specific suites solely because of this UI change. Follow AGENTS, CODING_STANDARDS, CONTRIBUTING, UI_RULES where applicable and validation artifact retention.

| Environment | Acceptance |
| --- | --- |
| Real Android 12+ phone, 1.16.2+ Native interface on | Both bottom islands (navigation and floating +) and overlapping top controls hide in fullscreen; exit and all graph controls respond to touch. Sidebar entry and tab where supported. |
| Real iPhone, 1.16.2+ Native interface on | Same requirement, including geometry, safe areas, orientation and vertical bar if available. Sidebar and supported tab. |
| Same real devices, Native interface off | Legacy HTML toolbar hides and restores; same mode behavior as before. |
| Desktop `app.emulateMobile(true)`, and older supported mobile hosts | Legacy dock/hide/release, drawer layering, mode combinations and recovery controls still work. |
| Tablet / foldable / split-screen layout where available | Preserve supported tab and sidebar behavior, capability changes, orientation, native-off fallback. |
| Desktop Windows/macOS/Linux as applicable | Fullscreen/Zen and desktop window controls unchanged; no mobile overlay marker or chrome changes on desktop. |

On each physical native-enabled path capture before/fullscreen/after and confirm:
- [ ] Native buttons actually disappear and do not intercept taps over K-Plex toolbar, fit/zoom, fullscreen exit and other controls; graph pan/pinch/tap still work.
- [ ] Enter/exit repeatedly from sidepanel and supported tab; original pane and sidebar state restored; no orphan overlays, leaked markers or unexpected changes to layout/selection/camera.
- [ ] While fullscreen, keyboard/editor interactions, native menus, modals/prompts, previews, rotations, background/foreground transitions and return to graph work; temporary host overlays don't prematurely restore obscuring navigation.
- [ ] Close full-screen leaf, switch to another native pane, unload/disable/reload plugin; controls recover when no other owner needs them hidden. Coexisting host/Excalidraw overlay is not removed or force-restored.
- [ ] Native interface on/off and older host compatibility; normal and all four mode combinations tested, explicit native Zen-only result documented.

**Merge gate:** real Android and iOS native-enabled fullscreen evidence (sidepanel and main tab where supported), plus actual legacy/off and desktop-emulated regression evidence. If access to either physical platform is unavailable, keep draft and explicitly record missing acceptance; desktop emulation is never a substitute. Record exact K-Plex build SHA, Obsidian version, device/OS/layout, Native interface state, entry surface, actual observed behavior and any residual limitation in the PR. Keep raw screenshots/logs in permitted validation storage; do not invent or commit routine evidence.

## Status at handoff

Repository source and official docs inspected; the proposal is based on the maintainer's supplied static host analysis, not a direct re-analysis of app.js. No runtime edits, build, tests or physical-device probes executed by the drafting agent. The existing overlay is the preferred initial solution; the native sidebar WebView boundary and Zen-only behavior are explicit device validation/design risks. The implementation agent must resolve or clearly report them.
