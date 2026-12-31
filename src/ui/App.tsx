/**
 * Saved navigation remains visible before native tree/cache readiness. Provisional absence never
 * authorizes replacing the requested center with a different history entry or the vault root.
 * Properties following leases one live graph-selected editor/root file, with a center fallback while loading.
 * Host-bound React shell for K-Plex navigation, startup guidance, File Explorer note drops, toolbar and Sidecar controls. It composes shared components and injected environment/localization capabilities; plugin methods own host effects. The native view owns session display modes; React projects Zen chrome and supplies exact camera-resize preparation without replacing its root. Search/Find scopes and hints use effective action bindings; each surface releases its own registrations on teardown.
 * Wander owns one cancellable per-view session over graph projection ports and the shared activation path;
 * explicit navigation origins and native input pause it without replacing history, editor or Zen owners.
 * The root leases one shared delayed-hover/long-press tooltip owner for its rendering document.
 * Cross-link visibility reads shared persisted settings rather than temporary quick-filter or Find snapshots.
 * Explicit F4/history/pin/drop destinations reroot only this captured rooted session after editor/native-identity admission; ordinary attention and passive document follow retain the root.
 * Area editing is available only through the current admitted graph capability, with the shared action owner rechecking submission.
 * Action-dispatched sync/Sidecar menus resolve fresh surface-local control anchors without routing DOM events through the action manager.
 * Native follow retains the latest canonical file while hidden and suppresses fallback scenes/motion during partial hydration.
 * Directional Sidecar attachment controls project host eligibility and use the same native follow owner for inward synchronization.
 * Sidecar ownership supplies the graph with open/closed transitions for viewport reframing. Sidecar modifier-clicks capture finite maximize intent; native document/fold owners perform the guarded transition.
 * Existing native File properties panes follow the active surface's central file through a leased host adapter.
 * Global Find consumes existing tag/folder/file/URL vocabulary with caller-owned native type icons;
 * current native files and captured Plex links share drop navigation without source acquisition.
 * Native-view sessions retain independent centers/pending native follow and memory-only Footprints
 * across React/window remounts. Saved history and pins continue through the shared settings writer.
 * Accepted centers remain mounted across provisional startup preview handovers; saved destinations
 * retain an App-owned recovery action even when no graph can yet render.
 * Saved chips project the shared node style resolver; the History list owns mouse grab scrolling
 * independently of node activation, native touch scrolling and canvas gestures.
 * Pins keep the complete canonical saved collection and use handle-only reorder mechanics;
 * unavailable rows retain their slots, and native move menus share the guarded settings writer.
 * Index status animates passive host effort through CSS; a paused background has a steady red dot.
 * The settings menu shares a vault-independent CLI handoff through its invoking window's clipboard.
 */
import {indexedFiles, canIndexNodePath} from "../adapters/obsidian/indexPathPolicy";
import { subscribeAppearanceSources } from "../adapters/obsidian/colorChanges";
import {CanvasViewContributionController} from "./plexViews/CanvasViewContributionController";
import {MarkdownHelpModal} from "./MarkdownHelpModal";
import {canvasViewText} from "./plexViews/labels";
import {ELASTIC_VIEW_ID} from "../core/plex/views/elastic/configuration";
import type {ElasticGraphPort} from "./plexViews/elastic/graphPort";
import {ElasticChoiceModal} from "./plexViews/elastic/modals";
import type {AppearanceOwner} from "../core/plex/appearanceThemes";
import { ColorSourceModal } from "./ColorSourceModal";
import type { LensColorRequest, LensColorDialog, LensSharingRequest } from "./PlexFilter";
import {PortablePackageModal} from "./sharing/PortablePackageModal";
import {exportLensPackage} from "../core/plex/sharing/transfer";
import {LENS_AUTHORING_CONTEXT} from "../core/plex/sharing/authoring";
import { appearanceWithoutColors } from "../core/contracts/appearance";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type DragEvent as ReactDragEvent,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
import { FileView, View, Menu, Notice, type TFile, type WorkspaceLeaf } from "obsidian";
import {nodeId} from "../core/graph/model";
import type KplexPlugin from "../main";
import type {PublicCanvasRegistration} from '../application/PublicCanvasRegistry';
import {PublicApiError} from '../application/publicApiContracts';
import {publicCanvasState, type PublicScenePublication} from './publicCanvasScene';
import type { GraphPage, PositionedEdge } from "../types";
import {eligibleRelationshipOwner} from "../adapters/obsidian/relationshipOwner";
import {deletedFileNavigationTarget, survivingHistoryTarget} from "../adapters/obsidian/deletedFileNavigation";
import type { PresentationEnvironment } from "../core/contracts/presentationEnvironment";
import { isGraphSplitCommandAvailable } from "../core/plex/viewPresentation";
import { type ActionContext } from "../application/ActionManager";
import { type ActionId, type ActionOutcome } from "../core/plex/actions";
import { actionNodeRef, resolveActionPage } from "../adapters/obsidian/actionNode";
import { ActionMenuModal } from "./ActionMenuModal";
import { KeyboardHelpModal } from "./KeyboardHelpModal";
import { ActionTargetPicker, type ActionPickerItem } from "./ActionTargetPicker";
import { usePlexActions, type GraphActionPorts, type SurfaceActionImplementations } from "./usePlexActions";
import { centerViewSettings } from "./KplexCenterPresentation";
import type { Translator } from "../lang";
import { WanderController } from "../application/WanderController";
import { WanderControls } from "./features/WanderControls";
import type { KplexDisplayModes } from "./KplexDisplayModes";
import { physicalPositionLabel } from "./features/positionPresentation";
import { SidecarAttachControls } from "./features/SidecarAttachControls";
import { effectiveActionBindings } from "../core/plex/actionPreferences";
import { formatActionBinding } from "./actionPresentation";
import { surfaceAction } from "./surfaceActionImplementation";
import { hasClickModifier } from "./components/modifierClick";
import {canvasToolbarRequest, settingsToolbarChoice, toolbarShortcutHints} from "./toolbarShortcuts";
import { toolbarMenuAnchor } from "./menuAnchor";
import type { DocumentSyncMode, KplexViewSurface, NodeSortOrder, SidecarMarkdownMode, SidecarPosition } from "../settings";
import { SearchBox } from "./features/SearchBox";
import { searchResultIconName } from "./features/searchResultPresentation";
import { nodeListPresentation } from "./nodeListPresentation";
import {nodeTooltipPath} from "./nodeTooltipPath";
import {PinnedNodeBar, type PinnedNodeRow} from "./PinnedNodeBar";
import {useSavedConnectionGates} from "./SavedConnectionGates";
import {TooltipButton} from "./components/TooltipButton";
import {captureSurfaceContinuation} from "./surfaceContinuation";
import {type SavedPinMove} from "../core/plex/savedPins";
import {isSavedCanvasDestination, isSavedNodeDestination, SAVED_CANVAS_ICON, savedCanvasLabel, savedNodeHistory, savedNodePath,
  type SavedNavigationDestination, type SavedNodeDestination} from "../core/plex/savedCanvasDestination";
import {savedPinPresentation} from "./savedPinPresentation";
import {HorizontalDragScroll} from "./components/HorizontalDragScroll";
import {HoverPreview, bindHoverPreview} from "./components/hoverPreview";
import {nodeMarkdownLink} from "./nodeMarkdownLink";
import { createLegacyGraphSearchRead } from "../adapters/obsidian/graphContracts";
import { isEmbeddedMarkdownLeaf } from "../adapters/obsidian/embeddedMarkdownLeaf";
import { focusEmbeddedMarkdown } from "../adapters/obsidian/embeddedMarkdownFocus";
import { getDraggedFile } from "../adapters/obsidian/fileExplorerDrag";
import { graphFolder } from "../adapters/obsidian/graphFolder";
import {captureAttachmentVisibility} from "../core/plex/attachmentVisibility";
import {isObsidianUri} from "../adapters/obsidian/urlIdentity";
import {readViewConfiguration} from "../core/plex/views/configuration";
import {externalFilesPayload} from "../adapters/obsidian/externalFileImport";
import { canDragNodeLink, draggedGraphPage, finishNodeLinkDrag, nodeLinkDragSource, readFolderDropSource, startNodeLinkDrag, type NodeLinkDragSource } from "../adapters/obsidian/nodeLinkDrag";
import { registerFilePropertiesCenter, type FilePropertiesCenterLease } from "../adapters/obsidian/filePropertiesCenter";
import { ActionButton } from "./components/ActionButton";
import { DoubleTapGesture } from "./components/DoubleTapGesture";
import { InfoBubble } from "./components/InfoBubble";
import type { FloatingLayerDismissReason } from "./components/FloatingLayer";
import { PlexGraph } from "./PlexGraph";
import {plexViewContributionFor} from "./plexViews/contributions";
import { PlexFootprintsPanel } from "./PlexFootprintsPanel";
import {footprintsMarkdownSession} from "./footprintsMarkdown";
import {ClipboardSession} from "../application/ClipboardSession";
import {addNodeLinkCopyMenu} from "../adapters/obsidian/nodeLinkClipboard";
import { ObsidianIcon } from "./ObsidianIcon";
import { VaultStatsModal } from "./VaultStatsModal";
import {ConvertTextCardModal} from "./plexViews/elastic/ConvertTextCardModal";
import { EMPTY_PLEX_FILTER, PlexFilter, type GraphFilterLayoutMode, type PlexFilterState, type PlexVisibilitySetting } from "./PlexFilter";
import {compileAutoLens, EMPTY_AUTO_LENS, isAutoLensActive} from "../lens/AutoLens";
import type {GraphViewMenu} from "./graphViewMenu";
import { compilePlexFilter } from "../lens/SimplePlexFilter";
import { compileGraphLensDefinitions, type GraphLensDefinition } from "../lens/GraphLens";
import { installKplexLongPressTooltips, KPLEX_CONTROL_LONG_PRESS_EVENT } from "./LongPressTooltip";

type BooleanToolbarSetting = PlexVisibilitySetting | "renderAlias" | "showCrossLinks" | "groupRelations" | "graphLensesReflow";
type IndexStatus = ReturnType<KplexPlugin["getIndexStatus"]>;

/**
 * Subscribe to host-owned index status, catching changes between render and subscription and on
 * reveal. Hidden surfaces skip intermediate progress but accept terminal readiness so a transient
 * native geometry change cannot leave a stale preparation indicator. Release all channels on teardown.
 */
function useIndexStatus(plugin: KplexPlugin, hostLeaf: WorkspaceLeaf): IndexStatus {
  const [status, setStatus] = useState(() => plugin.getIndexStatus());
  const lastStatusRef = useRef(status);
  useEffect(() => {
    /** Publish changed visible status facts or hidden terminal readiness; repeated graph events are no-ops. */
    const refresh = (): void => {
      const next = plugin.getIndexStatus();
      // Terminal readiness must clear a stale indicator even if native leaf geometry has not
      // settled yet. Skip intermediate hidden-view progress to avoid background render churn.
      const visible = plugin.isKplexLeafVisible(hostLeaf);
      if (!visible && next.phase !== "incomplete" && next.hasIssue === lastStatusRef.current.hasIssue && (!next.upToDate || next.activeWork
        || lastStatusRef.current.upToDate && !lastStatusRef.current.activeWork
          && lastStatusRef.current.cacheSavePending === next.cacheSavePending)) return;
      const previous = lastStatusRef.current;
      if (previous.upToDate === next.upToDate
        && previous.activeWork === next.activeWork
        && previous.hasIssue === next.hasIssue
        && previous.cacheSavePending === next.cacheSavePending
        && previous.effortPercent === next.effortPercent
        && previous.progressPercent === next.progressPercent
        && previous.phase === next.phase
        && previous.label === next.label
        // Only a checkpoint renders the independent published-file count.
        && (next.phase !== "saving-cache" || previous.indexedFiles === next.indexedFiles
          && previous.totalFiles === next.totalFiles)) return;
      lastStatusRef.current = next;
      setStatus(next);
    };
    const releaseCoordinator = plugin.subscribeIndexStatus(refresh);
    const releaseIndex = plugin.index.subscribe(refresh);
    const releasePresentation = plugin.index.subscribePresentation(refresh);
    const releaseVisibility = plugin.subscribeKplexVisibility(refresh);
    // Close the render-to-effect race: the index may finish before these listeners attach.
    refresh();
    return () => {
      releaseCoordinator();
      releaseIndex();
      releasePresentation();
      releaseVisibility();
    };
  }, [plugin, hostLeaf]);
  return status;
}

/** Keep the meter next to its activity, separate from concurrent work with different units. */
function IndexStatusDetails({status, available, checkpoint}: {
  status: IndexStatus;
  available?: string;
  checkpoint?: string;
}) {
  const [first, ...others] = status.label.split("\n");
  return <div className="kplex-index-status-details">
    {available && <strong>{available}</strong>}
    <div>{first}</div>
    {status.progressPercent !== undefined &&
      <progress aria-hidden="true" max={100} value={status.progressPercent} />}
    {checkpoint && <div>{checkpoint}</div>}
    {others.length > 0 && <div className="kplex-index-activities">{others.join("\n")}</div>}
  </div>;
}

/** Scale the amber activity halo with live effort. Reserve solid red for a reported problem.
 * Show one status callout on hover/long press; double-tap and keyboard open the vault summary. */
function IndexStatusIndicator({
  status,
  available,
  indicatorRef,
  open,
  onHoverStart,
  onHoverEnd,
  onToggle,
}: {
  status: IndexStatus;
  available?: string;
  indicatorRef?: RefObject<HTMLButtonElement | null>;
  open: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onToggle: () => void;
}) {
  const taps = useRef(new DoubleTapGesture());
  const press = useRef<{ time: number; x: number; y: number } | null>(null);
  const lastTouch = useRef(-1000);
  const localRef = useRef<HTMLButtonElement>(null);
  const controlRef = indicatorRef ?? localRef;
  const nameId = useId();
  useEffect(/** The shared stationary-touch owner opens this control's dedicated callout. */ () => {
    const control = controlRef.current;
    if (!control) return;
    control.addEventListener(KPLEX_CONTROL_LONG_PRESS_EVENT, onHoverStart);
    return () => control.removeEventListener(KPLEX_CONTROL_LONG_PRESS_EVENT, onHoverStart);
  }, [controlRef, onHoverStart]);
  const state = status.hasIssue || status.phase === "incomplete" ? "is-incomplete"
    : status.activeWork ? "is-updating" : status.upToDate ? "is-ready" : "is-waiting";
  return <>
    <span id={nameId} className="kplex-accessible-name">{available && available + "\n"}{status.label}</span>
    <button
      ref={controlRef}
      type="button"
      className={`kplex-index-status ${state}${available ? " is-available" : ""}${status.effortPercent === 0 ? " is-paused" : ""}`}
      style={{animationDuration: `${100 / Math.max(1, status.effortPercent)}s`}}
      aria-labelledby={nameId}
      data-kplex-tooltip="callout"
      aria-expanded={open}
      aria-haspopup="dialog"
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onFocus={onHoverStart}
      onBlur={onHoverEnd}
      onDoubleClick={/** Ignore the mouse double-click synthesized after a handled touch pair. */ (event) => {
        if (event.timeStamp - lastTouch.current > 800) onToggle();
      }}
      onPointerDown={/** Record short stationary taps; the shared guard owns completed long presses. */ (event) => {
        if (event.pointerType === "touch") press.current = { time: event.timeStamp, x: event.clientX, y: event.clientY };
      }}
      onPointerCancel={() => { press.current = null; taps.current.reset(); }}
      onPointerUp={/** Use completed tap pairs because mobile WebViews need not synthesize double-click. */ (event) => {
        if (event.pointerType !== "touch") return;
        lastTouch.current = event.timeStamp;
        const start = press.current;
        press.current = null;
        if (!start || event.timeStamp - start.time > 400 || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 7) {
          taps.current.reset(); return;
        }
        if (taps.current.complete("index-status", event.timeStamp, event.clientX, event.clientY)) onToggle();
      }}
      onKeyDown={/** Keep keyboard activation available without opening on a single pointer click. */ (event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        onToggle();
      }}
    />
  </>;
}

/** Render a labeled toolbar action and pass its owning-window click event to native menu callers. */
function ToolButton({ icon, title, on, pressed, disabled, onClick }: {
  icon: string;
  title: string;
  on?: boolean;
  pressed?: boolean;
  disabled?: boolean;
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
}) {
  return <button
    className={`kplex-icon-button${on ? " is-on" : ""}`}
    aria-label={title}
    data-kplex-tooltip-lines={title.includes("\n") || undefined}
    aria-pressed={pressed}
    disabled={disabled}
    onClick={onClick}
  ><ObsidianIcon name={icon} size={17} /></button>;
}

/** Compatibility shells can be constructed before their native document is bound. */
function emptyElasticSubscription(): () => void {return () => {};}
/** No document revision exists before the native owner is initialized. */
function emptyElasticSnapshot(): number {return 0;}

/** Compose the native toolbar, filters and scene; shared visibility preferences persist through plugin-owned host effects. */
export function KplexApp({ plugin, surface, hostLeaf, translate, environment, onReady, displayModes, centerPresentation, documentSession }: {
  plugin: KplexPlugin;
  surface: KplexViewSurface;
  hostLeaf: WorkspaceLeaf;
  translate: Translator;
  environment: PresentationEnvironment;
  onReady?: () => void;
  displayModes: KplexDisplayModes;
  centerPresentation: import("./KplexCenterPresentation").KplexCenterPresentation;
  documentSession: import("./KplexDocumentSession").KplexDocumentSession;
}) {
  const canvasNameId = useId();
  const viewRevision = useSyncExternalStore(documentSession.plexView.subscribe, documentSession.plexView.getSnapshot);
  const publicFrame=plugin.readPublicApiRevision?.()??{semantic:0,source:0,configuration:0};
  const plexViewDefinition = documentSession.plexView.definition;
  const elastic = documentSession.elastic;
  const elasticActive = plexViewDefinition.id === ELASTIC_VIEW_ID;
  const elasticRevision = useSyncExternalStore(elastic?.subscribe ?? emptyElasticSubscription, elastic?.getSnapshot ?? emptyElasticSnapshot);
  useEffect(/** Restore only the selected document; other built-in views acquire no Elastic sources. */ () => {
    if (!elastic || !elasticActive || !documentSession.initialized) return;
    elastic.setActive(true);
    void elastic.restore(documentSession.elasticIntent);
    return () => elastic.setActive(false);
  }, [elastic, elasticActive, documentSession, documentSession.initialized]);
  const ViewLabels = plexViewContributionFor(plexViewDefinition)?.Labels;
  const displayState = useSyncExternalStore(displayModes.subscribe, displayModes.getSnapshot);
  const centerMode = useSyncExternalStore(centerPresentation.subscribe, centerPresentation.getSnapshot);
  const rootRef = useRef<HTMLDivElement>(null);
  const breadcrumbsClipboard = useRef<ClipboardSession | null>(null);
  useEffect(/** A retired canvas cannot emit clipboard feedback into its replacement. */ () => () => breadcrumbsClipboard.current?.dispose(), []);
  /** Copy this native view's Footprints without opening the disclosure, navigating or acquiring sources. */
  const exportBreadcrumbs = (): void => {
    const source = rootRef.current;if (!source?.isConnected || !documentSession.footprints.length || breadcrumbsClipboard.current?.state === "copying") return;
    breadcrumbsClipboard.current?.dispose();
    const session = footprintsMarkdownSession(documentSession.footprints,
      /** Cached identity/link formatting matches the Footprints disclosure. */ visit => nodeMarkdownLink(visit.node, resolveActionPage(plugin.index, visit.node)), source.ownerDocument);
    breadcrumbsClipboard.current = session;
    session.listen(/** Native success alone permits a copied Notice; retired sessions suppress late feedback. */ state => {
      if (state === "copied" || state === "failed") new Notice(translate(state === "copied" ? "footprints.copied" : "footprints.copyFailed"));
    });session.copy();
  };
  const syncMenuButtonRef = useRef<HTMLButtonElement>(null);
  const sidecarMoveButtonRef = useRef<HTMLButtonElement>(null);
  const graphActionPorts = useRef<GraphActionPorts | null>(null);
  const publicScene = useRef<PublicScenePublication|null>(null);
  const publicPorts = useRef<PublicCanvasRegistration|null>(null);
  const publicMetadataRevision = useRef(0);
  const pendingEditorNavigation = useRef<{run: () => GraphPage | null} | null>(null);
  const viewContributions = useMemo(/** Own exactly this native canvas; focus never redirects a contributed request. */ () =>
    new CanvasViewContributionController(documentSession.plexView, plugin.viewSettingsRegistry, {
      settings: () => plugin.settings.canvasViewSettings,
      mounted: () => Boolean(rootRef.current?.isConnected),
      beforePresentationChange: () => graphActionPorts.current?.preparePresentationChange?.(),
      update: (id, address, edit, expected) => plugin.updateCanvasViewConfiguration(id, address, edit, expected),
      openSettings: (id, target) => plugin.openCanvasViewSettings(id, target),
      openHelp: /** Native modal ownership stays with this App; target content never follows current global focus. */ (id, target, help, current) => {
        if (!current()) return false;
        const modal = new MarkdownHelpModal(plugin.app, canvasViewText(help.name, plugin.translator), canvasViewText(help.markdown, plugin.translator), current,
          /** Opening the relevant existing editor preserves captured view/preset identity. */ () => {if (current()) plugin.openCanvasViewSettings(id, target);},
          /** Native close retires exactly this dialog from the invoking canvas inventory. */ () => actionDialogs.current.delete(modal));
        actionDialogs.current.add(modal);modal.open();return true;
      },
      failed: error => {console.error("K-Plex canvas contribution was not completed", error); new Notice(plugin.translator("view.settingsSaveFailed"));},
    }), [documentSession, plugin]);
  useEffect(/** Retire all captured view callbacks before this native App generation disappears. */ () => () => viewContributions.dispose(), [viewContributions]);
  useEffect(/** Camera preparation must precede native overlay movement and React toolbar visibility changes. */ () => displayModes.onBeforeResize(/** Prepare only the currently mounted graph generation. */ () => graphActionPorts.current?.prepareDisplayResize?.()), [displayModes]);
  const [wander] = useState(/** One controller owns this view generation; all graph capabilities are read live. */ () => new WanderController({
    readScene: /** A detached graph cannot claim readiness or navigation eligibility. */ () => graphActionPorts.current?.readWanderScene?.() ?? { center: null, ready: false, candidates: [] },
    highlight: /** Selection/reveal remain owned by the graph's existing controller. */ destination => graphActionPorts.current?.highlightWander?.(destination) ?? false,
    clear: /** Retire only this session's highlight and arrival motion. */ () => graphActionPorts.current?.clearWander?.(),
    navigate: /** Graph preflight revalidates before the shared App activation. */ destination => graphActionPorts.current?.navigateWander?.(destination) ?? false,
    readZen: /** Snapshot the per-view session mode, independently of fullscreen. */ () => displayModes.getSnapshot().zen,
    setZen: /** Restore exact entry state through the existing resize owner. */ enabled => displayModes.setZen(enabled),
    now: /** Use monotonic time in the actual owning window. */ () => (rootRef.current?.ownerDocument.defaultView ?? window).performance.now(),
    schedule: /** Retain the scheduling window so migration cancels the exact timer. */ (callback, delay) => {
      const owner = rootRef.current?.ownerDocument.defaultView ?? window;
      const id = owner.setTimeout(callback, delay);
      return /** Clear this timer even after the native content moves documents. */ () => owner.clearTimeout(id);
    },
    random: /** Route tests inject seeded randomness; production uses ordinary local randomness. */ () => Math.random(),
  }));
  const wanderState = useSyncExternalStore(wander.subscribe, wander.getSnapshot);
  useEffect(/** Native unload and source-window retirement stop Wander even before React closes. */ () => {
    const release = displayModes.ownCleanup(/** Native view teardown cancels every pending cycle. */ () => wander.dispose());
    const owner = rootRef.current?.ownerDocument.defaultView;
    const retire = /** Window destruction cannot leave a live session retaining the old realm. */ (): void => wander.dispose();
    owner?.addEventListener("pagehide", retire);
    return /** Migration/unmount restores entry Zen and removes the exact lifetime lease. */ () => {
      owner?.removeEventListener("pagehide", retire); release(); wander.dispose();
    };
  }, [wander, displayModes]);
  const actionDialogs = useRef(new Set<{ close(): void }>());
  const dialogSerial = useRef(0);
  const readOnly = useSyncExternalStore(documentSession.editMode.subscribe, documentSession.editMode.getSnapshot);
  useEffect(/** Policy activation retires work captured by open canvas dialogs. */ () => {
    if (readOnly) for (const dialog of actionDialogs.current) dialog.close();
  }, [readOnly]);
  useEffect(/** Retire captured modal actions before a migrated/unmounted surface can receive work. */ () => () => {
    for (const dialog of actionDialogs.current) dialog.close();
    actionDialogs.current.clear();
  }, []);
  const indexStatusRef = useRef<HTMLButtonElement>(null);
  const indexStatus = useIndexStatus(plugin, hostLeaf);
  const [showStartupIndexBubble, setShowStartupIndexBubble] = useState(false);
  const [indexStatusInfoMode, setIndexStatusInfoMode] = useState<"closed" | "hover">("closed");
  const suppressRestoredIndexStatusFocusRef = useRef(false);
  const [renderRevision, forceRender] = useState(0);
  const [paintRevision, forcePaint] = useState(0);
  const [plexFilter, setPlexFilter] = useState<PlexFilterState>(EMPTY_PLEX_FILTER);
  const [autoLens, setAutoLens] = useState(EMPTY_AUTO_LENS);
  const [styleLensRequest, setStyleLensRequest] = useState<{id: string; sequence: number} | null>(null);
  const [filterLayoutMode, setFilterLayoutMode] = useState<GraphFilterLayoutMode>("keep");
  const [findFilterOwner, setFindFilterOwner] = useState<{
    query: string; previousFilter: PlexFilterState; previousLayout: GraphFilterLayoutMode;
  } | null>(null);
  /** Apply a temporary Find filter while retaining the prior quick filter and layout exactly once. */
  const applyFindFilter = (query: string): void => {
    setFindFilterOwner((owner) => owner ? { ...owner, query } : {
      query, previousFilter: plexFilter, previousLayout: filterLayoutMode,
    });
    setPlexFilter((current) => ({ ...current, field: "node.label", operator: "contains", value: query }));
    setFilterLayoutMode("reflow");
  };
  /** Restore the Find-owned filter without overwriting a later manual edit in Filters and lenses. */
  const clearFindFilter = (): void => {
    if (!findFilterOwner) return;
    if (plexFilter.field === "node.label" && plexFilter.operator === "contains"
      && plexFilter.value === findFilterOwner.query && filterLayoutMode === "reflow") {
      setPlexFilter(findFilterOwner.previousFilter);
      setFilterLayoutMode(findFilterOwner.previousLayout);
    }
    setFindFilterOwner(null);
  };
  const plexFilterPredicate = useMemo(() => compileAutoLens(compilePlexFilter(plexFilter), autoLens), [plexFilter, autoLens]);
  const [graphLenses, setGraphLensesState] = useState<GraphLensDefinition[]>(() => plugin.settings.graphLenses);
  const compiledGraphLenses = useMemo(() => compileGraphLensDefinitions(graphLenses), [graphLenses]);
  // Both active filters share the scene's layout. A disabled or paint-only lens cannot trigger reflow.
  const savedLensesReflow = plugin.settings.graphLensesReflow
    && compiledGraphLenses.lenses.some(/** Only compiled filtering lenses can hide a node or relation. */ lens => lens.mode !== "style");
  const reflowFilteredScene = isAutoLensActive(autoLens) || savedLensesReflow || (plexFilterPredicate !== null && filterLayoutMode === "reflow");
  const [predicateRevision, refreshPredicates] = useState(0);
  const [hostWidth, setHostWidth] = useState(0);
  const [sidecarRevision, setSidecarRevision] = useState(0);
  const [searchFocusRequest, setSearchFocusRequest] = useState(0);
  const [findFocusRequest, setFindFocusRequest] = useState(0);
  const [areaSettingsMode, setAreaSettingsMode] = useState(false);
  const [initialWorkspaceFile] = useState<TFile | null>(() => plugin.app.workspace.getActiveFile());
  const [activePath, setActivePath] = useState(() => {
    if (documentSession.pendingFollow) return documentSession.pendingFollow.file.path;
    if (documentSession.centerPath) return documentSession.centerPath;
    const history = savedNodeHistory(plugin.settings.navigationHistory);
    // During Obsidian workspace restore, getActiveFile()/getMostRecentLeaf() can temporarily point
    // at the first serialized tab in a group. A restored K-Plex view should keep its own persisted
    // center until the startup sidecar/link re-association window has finished.
    return (plugin.isStartupInitializing() && plugin.settings.lastActivePath
      ? plugin.settings.lastActivePath
      : initialWorkspaceFile?.path) ?? (
      plugin.settings.lastActivePath
      || history[history.length - 1]
      || "folder:/"
    );
  });
  const activePathRef = useRef(activePath);
  // Child deletion can hand a file to its unresolved spelling before the parent event arrives.
  const deletedAliasRef = useRef<{source: string; alias: string} | null>(null);
  const activePageRef = useRef<GraphPage | null>(plugin.index.get(activePath) ?? null);
  const [navigationOrigin, setNavigationOrigin] = useState<"user" | "wander" | "follow">("user");
  const pendingDocumentFollowRef = useRef<TFile | null>(documentSession.pendingFollow?.file ?? null);
  const pendingDocumentDemandRef = useRef<{ file: TFile | null; path: string; page: GraphPage | null; graphAcknowledged: boolean; release: () => void } | null>(null);
  const wasLeafVisibleRef = useRef(plugin.isKplexLeafVisible(hostLeaf));
  const pendingFileExplorerDropRef = useRef<TFile | null>(null);
  const activeFileRef = useRef<TFile | null>(
    documentSession.pendingFollow?.file ?? plugin.index.get(activePath)?.file ?? (initialWorkspaceFile?.path === activePath ? initialWorkspaceFile : null),
  );
  const [savedHistoryCursor, setHistoryCursor] = useState(() => Math.max(0, plugin.settings.navigationHistory.length - 1));
  const [historyCanvas, setHistoryCanvas] = useState<TFile>();
  const activeCanvasPath = elasticActive ? elastic?.file?.path : undefined;
  // Native deletions can shift the saved history while this view stays on the same item.
  const activeHistoryIndex = activeCanvasPath && historyCanvas === elastic?.file
    ? plugin.settings.navigationHistory.findIndex(entry => isSavedCanvasDestination(entry) && entry.path === activeCanvasPath)
    : plugin.settings.navigationHistory.findLastIndex(entry => savedNodePath(entry) === activePath);
  const historyCursor = activeHistoryIndex >= 0 ? activeHistoryIndex : Math.min(savedHistoryCursor, Math.max(0, plugin.settings.navigationHistory.length - 1));
  useEffect(/** Catch native setState both before and after mounting without recording a provisional startup center. */ () => {
    const restore = (): void => {
      const path = documentSession.pendingFollow?.file.path ?? documentSession.centerPath;
      if (!documentSession.initialized) return;
      if (!path || path === activePathRef.current) {forceRender(value => value + 1);return;}
      deletedAliasRef.current = null;
      activePathRef.current = path;activePageRef.current = plugin.index.get(path) ?? null;
      activeFileRef.current = activePageRef.current?.file ?? null;setActivePath(path);
    };
    const release = documentSession.subscribeRestoration(restore);restore();return release;
  }, [documentSession, plugin]);

  /** Retire only this surface's native-center demand after graph handover, supersession, hiding or unmount. */
  const releasePendingDocumentDemand = useCallback((): void => {
    const demand = pendingDocumentDemandRef.current;
    pendingDocumentDemandRef.current = null;
    demand?.release();
  }, []);
  useEffect(/** The App retains exact-center acquisition while PlexGraph is absent or changing centers. */ () => releasePendingDocumentDemand, [releasePendingDocumentDemand]);

  /** Acquire the replacement center before retiring its predecessor; synchronous publication owns the same handover receipt. */
  const acquirePendingDocumentDemand = useCallback((path: string, file: TFile | null, page: GraphPage | null = null): void => {
    const previous = pendingDocumentDemandRef.current;
    if (previous?.path === path && previous.file === file) return;
    const demand = {file, path, page, graphAcknowledged: false, release: /** Acquisition may acknowledge before returning its release capability. */ (): void => {}};
    pendingDocumentDemandRef.current = demand;
    try {
      const release = plugin.index.acquireSemanticDemand(path);
      if (pendingDocumentDemandRef.current === demand) demand.release = release;
      else release();
    } catch (error) {
      if (pendingDocumentDemandRef.current === demand) pendingDocumentDemandRef.current = null;
      throw error;
    } finally {previous?.release();}
  }, [plugin]);

  /**
   * Center an exact page; sidecar-open commands defer document synchronization to their owned open.
   * Passive follow keeps companion propagation: each host destination independently skips an
   * exact same-file observation, while other linked destinations still receive genuine navigation.
   * Explicit destinations may reroot after the outgoing editor saves, before changing attention or history.
   */
  const activate = useCallback((target: GraphPage, record = true, syncDocuments = true, origin: "user" | "wander" | "follow" = "user", reroot = false, preparedElastic = false): boolean => {
    if (!canIndexNodePath(plugin.app, target.path) || target.file && !canIndexNodePath(plugin.app, target.file.path)) return false;
    if (target.isFolder && !graphFolder(plugin.app, target)) return false;
    const alreadyCentral = target.path === activePathRef.current;
    if (reroot && target.file && plugin.app.vault.getFileByPath(target.file.path) !== target.file) return false;
    const changesRoot = reroot && documentSession.plexView.definition.navigation === "rooted"
      && documentSession.plexView.layoutRoot(nodeId(activePathRef.current)) !== target.path;
    const requiresElasticPreflight = !preparedElastic && !alreadyCentral && documentSession.plexView.definition.id === ELASTIC_VIEW_ID
      && (centerPresentation.getSnapshot().embedCentralNode || origin !== "follow" && (plugin.isSidecarOpen(hostLeaf) || plugin.getDocumentSyncMode(hostLeaf) !== "off"));
    if (requiresElasticPreflight || pendingEditorNavigation.current || changesRoot && graphActionPorts.current?.hasPendingEditorTransition?.()
      || documentSession.plexView.editors.bindings.length && (changesRoot
      || documentSession.plexView.definition.navigation !== "rooted" && target.path !== activePathRef.current)) {
      if (origin === "follow" || target.file && plugin.app.vault.getFileByPath(target.file.path) !== target.file) return false;
      const ports = graphActionPorts.current, prepare = ports?.prepareEditorTransition;if (!prepare) return false;
      const current = documentSession.plexView.capture(), reference = actionNodeRef(target);
      const run = (): GraphPage | null => {const page = resolveActionPage({get: /** Native explicit navigation may outpace catalog hydration even after the outgoing editor saves. */ identity =>
        plugin.index.get(identity) ?? elastic?.page(identity) ?? (reroot ? plugin.index.getVaultSearchPage(identity, plugin.app.vault.getFileByPath(identity) ?? undefined) : undefined)}, reference);
        return current() && page && activate(page, record, syncDocuments, origin, reroot, preparedElastic || requiresElasticPreflight) ? page : null;};
      if (pendingEditorNavigation.current) {pendingEditorNavigation.current.run = run;return true;}
      const pending = {run};pendingEditorNavigation.current = pending;
      const admission = requiresElasticPreflight
        ? plugin.prepareElasticDocumentNavigation(hostLeaf, target, syncDocuments).then(accepted => accepted && (!centerPresentation.getSnapshot().embedCentralNode || prepare()))
        : prepare();
      void admission.then(accepted => {if (pendingEditorNavigation.current !== pending) return;pendingEditorNavigation.current = null;
        const page = accepted && current() ? pending.run() : null;
        ports?.completeEditorTransition?.(page);
      }).catch(() => {if (pendingEditorNavigation.current === pending) pendingEditorNavigation.current = null;new Notice(translate("actions.editor-save-failed"));});
      return true;
    }
    if (reroot && documentSession.plexView.definition.navigation === "rooted" && !documentSession.plexView.setRoot(nodeId(target.path))) {
      new Notice(translate("actions.root-editor-blocked")); return false;
    }
    if (documentSession.plexView.definition.id === ELASTIC_VIEW_ID && elastic?.hasDocument
        && !elastic.activate(target, origin === "follow")) return false;
    // Only an accepted explicit destination may materialize its existing native file in the index.
    // A refused root change must not create demand or publish a provisional destination.
    if (reroot && target.file && !plugin.index.get(target.path)) target = plugin.index.insertCreatedFile(target.file);
    if (target.path !== activePathRef.current || origin === "follow") {
      if (origin !== "wander") wander.pause();
      graphActionPorts.current?.prepareNavigation?.(target.path, origin);
    }
    // Any newer explicit navigation supersedes a note waiting for partial indexing.
    deletedAliasRef.current = null;
    pendingFileExplorerDropRef.current = null;
    activePathRef.current = target.path;
    activePageRef.current = target;
    activeFileRef.current = target.file;
    pendingDocumentFollowRef.current = null;
    documentSession.pendingFollow = null;
    documentSession.pendingUrl = null;
    // A just-published preview can depend on this lease. Keep it until the child graph acquires its own.
    const demand = pendingDocumentDemandRef.current;
    if (demand && (demand.file !== target.file || demand.path !== target.path)) releasePendingDocumentDemand();
    setNavigationOrigin(origin);
    setActivePath(target.path);
    documentSession.footprints.accept(actionNodeRef(target));
    documentSession.centerPath = target.path;
    documentSession.persist();
    plugin.settings.lastActivePath = target.path;
    if (record && documentSession.plexView.definition.id !== ELASTIC_VIEW_ID) {
      setHistoryCanvas(undefined);
      const entry: SavedNodeDestination = {kind: "node", path: target.path, view: documentSession.plexView.definition.id};
      const next = [...plugin.settings.navigationHistory.filter(saved => savedNodePath(saved) !== target.path), entry].slice(-40);
      plugin.settings.navigationHistory = next;
      setHistoryCursor(next.length - 1);
    }
    void plugin.saveSettings(false, false);
    if (syncDocuments) {
      if (target.url && !isObsidianUri(target.url) && origin === "user") {
        // The managed Sidecar follows focus without opening a browser or changing another tab.
        void plugin.syncSidecarToPage(hostLeaf, target);
        if (alreadyCentral && plugin.settings.singleClickExternalNavigation === true)
          void plugin.openPage(target, hostLeaf.view.containerEl.ownerDocument, {hostLeaf});
        return true;
      }
      void plugin.syncPageToDocumentLeaf(target, hostLeaf);
      void plugin.syncSidecarToPage(hostLeaf, target);
    }
    return true;
  }, [plugin, hostLeaf, wander, releasePendingDocumentDemand, documentSession, translate, elastic, centerPresentation]);

  /** Transfer a settled preview lease only after this exact graph center has acquired its own semantic demand. */
  const acknowledgeDocumentDemandHandover = useCallback((path?: string): void => {
    const demand = pendingDocumentDemandRef.current;
    if (!demand || path !== undefined && demand.path !== path) return;
    if (path !== undefined) demand.graphAcknowledged = true;
    if (demand.page && (demand.page.path !== demand.path || demand.page.file || demand.page.url || demand.page.isFolder || demand.page.isTag)) {
      releasePendingDocumentDemand();return;
    }
    const target = plugin.index.get(demand.path);
    if (demand.page && target && (target.path !== demand.path || target.file || target.url || target.isFolder || target.isTag)) {
      releasePendingDocumentDemand();return;
    }
    if (!pendingDocumentFollowRef.current && activePathRef.current === demand.path && demand.graphAcknowledged
      && target?.file === demand.file && (demand.file || target && !target.url && !target.isFolder && !target.isTag)
      && plugin.index.viewScopeCoverage(demand.path).prepared) releasePendingDocumentDemand();
  }, [plugin, releasePendingDocumentDemand]);

  /** Rejecting an unaccepted native intent returns to this view's last accepted center. */
  const restoreAcceptedDocumentCenter = useCallback((): void => {
    const path = documentSession.centerPath;
    if (!path || path === activePathRef.current) return;
    activePathRef.current = path;
    activePageRef.current = plugin.index.get(path) ?? null;
    activeFileRef.current = activePageRef.current?.file ?? null;
    setActivePath(path);
  }, [documentSession, plugin]);

  /** Settle only the latest eligible native file once its exact index page is available to a visible Plex. */
  const activatePendingDocumentFollow = useCallback((): void => {
    const file = pendingDocumentFollowRef.current;
    if (!plugin.isKplexLeafVisible(hostLeaf)) {
      releasePendingDocumentDemand();
      return;
    }
    // Settled preview ownership survives intervening publications until the graph acknowledges acquisition.
    if (!file) return;
    const intent = documentSession.pendingFollow;
    if (!intent || intent.file !== file || intent.revision !== documentSession.revision
      || plugin.app.vault.getFileByPath(file.path) !== file || !plugin.shouldFollowDocumentFile(file, hostLeaf, intent.leaf)) {
      pendingDocumentFollowRef.current = null;
      documentSession.pendingFollow = null;
      releasePendingDocumentDemand();
      restoreAcceptedDocumentCenter();
      return;
    }
    const retainScene = documentSession.plexView.definition.id === ELASTIC_VIEW_ID;
    if (!retainScene) {
      setNavigationOrigin("follow");
      // Show loading in attention-scoped canvases until this followed document is available.
      setActivePath(file.path);
    }
    // Even a readable page can be borrowed from the previous graph's preview scope.
    // Retain this exact center before switching graphs and retiring that previous scope.
    acquirePendingDocumentDemand(file.path, file);
    // Synchronous acquisition/publication may already settle or supersede this observation.
    if (pendingDocumentFollowRef.current !== file) return;
    const target = plugin.index.get(file.path);
    if (target?.file === file && !activate(target, true, true, "follow") && retainScene) {
      pendingDocumentFollowRef.current = null;
      documentSession.pendingFollow = null;
      releasePendingDocumentDemand();
    }
  }, [plugin, hostLeaf, activate, acquirePendingDocumentDemand, releasePendingDocumentDemand, restoreAcceptedDocumentCenter]);

  /** Retain native identity while hidden without rendering the graph or starting relationship acquisition. */
  const observeDocumentFollow = useCallback((file: TFile | null): void => {
    if (!file || !plugin.shouldFollowDocumentFile(file, hostLeaf) || plugin.app.vault.getFileByPath(file.path) !== file) return;
    if (documentSession.plexView.definition.id === ELASTIC_VIEW_ID && elastic?.offerFollow(file)) {
      pendingDocumentFollowRef.current = null;
      documentSession.pendingFollow = null;
      releasePendingDocumentDemand();
      return;
    }
    if (!pendingDocumentFollowRef.current && activeFileRef.current === file && activePathRef.current === file.path) {
      const target = plugin.index.get(file.path);
      // Native same-file echoes preserve explicit motion/representation, but other linked companions may still differ.
      if (target?.file === file && plugin.isKplexLeafVisible(hostLeaf)) {
        void plugin.syncPageToDocumentLeaf(target, hostLeaf);
        void plugin.syncSidecarToPage(hostLeaf, target);
      }
      return;
    }
    const intent = plugin.captureDocumentFollow(file, hostLeaf);if (!intent) return;
    documentSession.pendingUrl = null;
    documentSession.pendingFollow = intent;
    pendingDocumentFollowRef.current = file;
    pendingFileExplorerDropRef.current = null;
    if (documentSession.plexView.definition.id !== ELASTIC_VIEW_ID) {
      activePathRef.current = file.path;
      activePageRef.current = plugin.index.get(file.path) ?? null;
      activeFileRef.current = file;
    }
    activatePendingDocumentFollow();
  }, [plugin, hostLeaf, activatePendingDocumentFollow, documentSession, elastic, releasePendingDocumentDemand]);

  /** Retain unknown/hidden URLs without acquiring sources; publication can complete the same native intent. */
  const activatePendingDocumentUrl = useCallback((): void => {
    const intent = documentSession.pendingUrl;
    if (!intent) return;
    const followed = plugin.getDocumentFollowUrl(hostLeaf, intent.leaf);
    if (intent.revision !== documentSession.revision || !followed || followed.url !== intent.url) {
      documentSession.pendingUrl = null;
      return;
    }
    if (!plugin.isKplexLeafVisible(hostLeaf) || !followed.path) return;
    const target = plugin.index.get(followed.path);
    // The existing host resolver may canonicalize the native URL (for example a root slash).
    if (target?.url && target.path === followed.path) activate(target, true, true, "follow");
  }, [plugin, hostLeaf, activate, documentSession]);

  /** Native Web Viewer observations retain their exact source across hidden React remounts. */
  const observeDocumentUrl = useCallback((sourceLeaf: WorkspaceLeaf | undefined): void => {
    if (!sourceLeaf) return;
    const followed = plugin.getDocumentFollowUrl(hostLeaf, sourceLeaf);if (!followed || followed.path === activePathRef.current) return;
    pendingDocumentFollowRef.current = null;
    documentSession.pendingFollow = null;
    releasePendingDocumentDemand();
    restoreAcceptedDocumentCenter();
    documentSession.pendingUrl = {url: followed.url, leaf: sourceLeaf, revision: documentSession.revision};
    activatePendingDocumentUrl();
  }, [plugin, hostLeaf, activatePendingDocumentUrl, documentSession, releasePendingDocumentDemand, restoreAcceptedDocumentCenter]);

  /** Complete a queued File Explorer note drop as soon as partial indexing publishes that note. */
  const activatePendingFileExplorerDrop = useCallback(() => {
    const file = pendingFileExplorerDropRef.current;
    if (!file) return;
    if (plugin.app.vault.getFileByPath(file.path) !== file) {
      pendingFileExplorerDropRef.current = null;
      return;
    }
    const target = plugin.index.get(file.path);
    if (!target) return;
    pendingFileExplorerDropRef.current = null;
    activate(target, true, true, "user", true);
  }, [plugin, activate]);

  /** Register and clean up the pending-drop index subscription for this mounted K-Plex surface. */
  const subscribePendingFileExplorerDrop = useCallback(
    () => plugin.index.subscribe(activatePendingFileExplorerDrop),
    [plugin, activatePendingFileExplorerDrop],
  );

  useEffect(subscribePendingFileExplorerDrop, [subscribePendingFileExplorerDrop]);

  /** A confirmed folder removal retires this canvas's physical descendant even if its semantic
   * placeholder still exists. Do not record a visit or sync native tabs during passive recovery. */
  const redirectDeletedDescendant = useCallback((folder: string, started: number): void => {
    const previous = activePathRef.current;
    // A folder move updates the TFile and the saved session before the graph can publish its new path.
    const tracked = activeFileRef.current;
    const source = tracked && tracked.path === documentSession.centerPath ? tracked.path
      : deletedAliasRef.current?.alias === previous ? deletedAliasRef.current.source : previous;
    if (!source.startsWith(folder + "/") || documentSession.disposed || !documentSession.initialized
      || documentSession.plexView.definition.id === ELASTIC_VIEW_ID) return;
    if (documentSession.pendingFollow || documentSession.pendingUrl
      || documentSession.centerPath !== previous && documentSession.centerPath !== source
      || plugin.app.vault.getAbstractFileByPath(source)
      || source !== previous && plugin.app.vault.getFileByPath(previous)
      || tracked && plugin.app.vault.getFileByPath(tracked.path) === tracked) {
      plugin.index.recordDeletionNavigation("superseded", started);
      return;
    }
    const target = survivingHistoryTarget(plugin.app, plugin.settings.navigationHistory,
      (path, file) => plugin.index.getVaultSearchPage(path, file));
    const path = target?.path ?? "folder:/";
    const view = documentSession.plexView;
    if (view.definition.navigation === "rooted") {
      const root = view.layoutRoot(nodeId(previous));
      if (root === previous || root === source) view.setRoot(nodeId(path));
    }
    const visible = plugin.isKplexLeafVisible(hostLeaf);
    deletedAliasRef.current = null;
    activePathRef.current = path;
    activePageRef.current = target ?? null;
    activeFileRef.current = target?.file ?? null;
    documentSession.centerPath = path;
    if (plugin.settings.lastActivePath === previous || plugin.settings.lastActivePath === source) plugin.settings.lastActivePath = path;
    documentSession.persist();
    setActivePath(path);
    const pending = target?.file && plugin.index.get(path)?.file !== target.file;
    plugin.index.recordDeletionNavigation(pending ? "pendingPreview" : path === "folder:/" ? "root" : "history", started);
    // Acquire after changing the refs. A synchronous preview publication now observes the new owner.
    if (visible && target?.file) acquirePendingDocumentDemand(path, target.file);
    else releasePendingDocumentDemand();
  }, [plugin, documentSession, hostLeaf, acquirePendingDocumentDemand, releasePendingDocumentDemand]);
  useEffect(() => plugin.subscribeFolderDeletion(redirectDeletedDescendant), [plugin, redirectDeletedDescendant]);

  /** Semantic and metadata-only publications share the same unambiguous deleted-file navigation handover. */
  const activateDeletedFilePlaceholder = useCallback((): void => {
    if (!plugin.isKplexLeafVisible(hostLeaf)) return;
    const placeholder = deletedFileNavigationTarget(plugin.app, activePathRef.current, path => plugin.index.get(path));
    if (!placeholder) return;
    const previousPath = activePathRef.current;
    acquirePendingDocumentDemand(placeholder.path, null, placeholder);
    if (activePathRef.current !== previousPath || pendingDocumentDemandRef.current?.path !== placeholder.path) return;
    deletedAliasRef.current = {source: previousPath, alias: placeholder.path};
    activePathRef.current = placeholder.path;
    activePageRef.current = placeholder;
    activeFileRef.current = null;
    setActivePath(placeholder.path);
  }, [plugin, hostLeaf, acquirePendingDocumentDemand]);

  useEffect(/** Publications settle a pending native identity before any visible scene catches up. */ () => {
    /** Keep rename identity and latest native-follow intent coherent with this publication. */
    const refresh = () => {
      activatePendingDocumentFollow();
      activatePendingDocumentUrl();
      // A TFile keeps its object identity while Obsidian renames or moves it. Track the central file
      // by that identity and adopt its new path only after the rebuilt index has published it. This
      // prevents the center from briefly/finally falling back to folder:/ when its filename changes.
      const trackedFile = activeFileRef.current;
      const currentPage = plugin.index.get(activePathRef.current);
      const trackedPage = activePageRef.current;
      const trackedFilePresent = trackedFile && plugin.app.vault.getFileByPath(trackedFile.path) === trackedFile;
      activateDeletedFilePlaceholder();
      // Vault rename already remapped this session's saved folder coordinate. Follow it once the
      // folder is published, independently of the most recently active Plex tab.
      const movedFolderPath = !currentPage && trackedPage?.isFolder ? documentSession.centerPath : null;
      if (movedFolderPath && movedFolderPath !== activePathRef.current) {
        const movedFolder = plugin.index.get(movedFolderPath);
        if (movedFolder && graphFolder(plugin.app, movedFolder)) {
          activePathRef.current = movedFolderPath;
          setActivePath(movedFolderPath);
        }
      }
      // A centered ghost has no native file to track until materialization mutates that exact
      // accepted page. Follow only its identity remap; replacement objects and other Plex centers
      // cannot authorize navigation, history changes or document synchronization on this surface.
      if (!trackedFile && !currentPage && trackedPage?.file && trackedPage.path !== activePathRef.current
        && plugin.index.get(trackedPage.path) === trackedPage
        && plugin.app.vault.getFileByPath(trackedPage.file.path) === trackedPage.file) {
        activePathRef.current = trackedPage.path;
        activeFileRef.current = trackedPage.file;
        setActivePath(trackedPage.path);
      }
      if (trackedFile && trackedFile.path === activePathRef.current && !plugin.index.get(trackedFile.path)
        && plugin.isManagedCreatedFile(trackedFile) && plugin.app.vault.getFileByPath(trackedFile.path) === trackedFile) {
        // A full index build can have started before this note was created. If that stale snapshot
        // publishes after the user has already selected the optimistic node, immediately reinsert the
        // known TFile instead of allowing the center to fall back to the previous history entry.
        plugin.index.insertCreatedFile(trackedFile);
        return;
      }
      if (trackedFilePresent && trackedFile.path !== activePathRef.current && plugin.index.get(trackedFile.path)) {
        activePathRef.current = trackedFile.path;
        setActivePath(trackedFile.path);
      }
      activePageRef.current = plugin.index.get(activePathRef.current) ?? activePageRef.current;
      acknowledgeDocumentDemandHandover();
      // Hidden tabs/sidebars stay mounted in Obsidian. Do not run the graph React tree for a shared
      // index publication unless this surface is actually visible; it catches up on reveal.
      if (plugin.isKplexLeafVisible(hostLeaf)) forceRender((value) => value + 1);
    };
    const release = plugin.index.subscribe(refresh);
    // A child's demand/layout effect can publish after render but before App's effects attach.
    // Catch that settled snapshot now, without reacquiring sources or waiting for another event.
    refresh();
    return release;
  }, [plugin, hostLeaf, documentSession, activatePendingDocumentFollow, activatePendingDocumentUrl, activateDeletedFilePlaceholder, acknowledgeDocumentDemandHandover]);
  useEffect(/** Host previews publish through presentation; settle the owned native intent without refreshing semantics. */ () => plugin.index.subscribePresentation(/** Adopt a newly readable exact center, then repaint only visible surfaces. */ (event) => {
    if (event.kind === "paint") {
      if (plugin.isKplexLeafVisible(hostLeaf)) forcePaint(value => value + 1);
      return;
    }
    activatePendingDocumentFollow();
    activatePendingDocumentUrl();
    activateDeletedFilePlaceholder();
    acknowledgeDocumentDemandHandover();
    if (plugin.isKplexLeafVisible(hostLeaf)) forceRender((value) => value + 1);
  }), [plugin, hostLeaf, activatePendingDocumentFollow, activatePendingDocumentUrl, activateDeletedFilePlaceholder, acknowledgeDocumentDemandHandover]);
  /** Reconcile native visibility after workspace events or settled drawer geometry, retaining only the newest hidden file. */
  const reconcileDocumentFollowVisibility = useCallback((): void => {
    // A hidden mounted view may have skipped one or more shared index publications while another
    // K-Plex surface was visible. Re-render exactly once when this leaf becomes visible again.
    const visible = plugin.isKplexLeafVisible(hostLeaf);
    const revealed = visible && !wasLeafVisibleRef.current;
    wasLeafVisibleRef.current = visible;
    if (!visible) releasePendingDocumentDemand();
    if (visible) {
      if (revealed) observeDocumentFollow(plugin.getDocumentFollowFile(hostLeaf));
      activatePendingDocumentFollow();
      activatePendingDocumentUrl();
      activateDeletedFilePlaceholder();
      const retained = activePageRef.current;
      if (revealed && retained?.path === activePathRef.current && !retained.file && !retained.url && !retained.isFolder && !retained.isTag
        && !plugin.index.get(retained.path)) acquirePendingDocumentDemand(retained.path, null, retained);
      acknowledgeDocumentDemandHandover();
      forceRender(/** Catch up once with skipped shared publications. */ (value) => value + 1);
    }
  }, [plugin, hostLeaf, observeDocumentFollow, activatePendingDocumentFollow, activatePendingDocumentUrl, activateDeletedFilePlaceholder, acquirePendingDocumentDemand, acknowledgeDocumentDemandHandover, releasePendingDocumentDemand]);
  useEffect(/** Native workspace notifications share the geometry observer's reveal reconciliation. */ () =>
    plugin.subscribeKplexVisibility(reconcileDocumentFollowVisibility), [plugin, reconcileDocumentFollowVisibility]);
  useEffect(() => {
    if (!plexFilterPredicate?.dependencies.usesFrontmatter && !compiledGraphLenses.usesFrontmatter) return;
    const ref = plugin.app.metadataCache.on("changed", (file) => {
      if (file.extension === "md" && plugin.isKplexLeafVisible(hostLeaf)) {
        refreshPredicates((value) => value + 1);
      }
    });
    return () => plugin.app.metadataCache.offref(ref);
  }, [plugin, hostLeaf, plexFilterPredicate, compiledGraphLenses.usesFrontmatter]);
  useEffect(() => plugin.subscribeGraphLenses((next) => setGraphLensesState(current =>
    JSON.stringify(appearanceWithoutColors("graphLenses", current)) === JSON.stringify(appearanceWithoutColors("graphLenses", next)) ? current : next)), [plugin]);
  useEffect(/** Native ownership changes retire pending follow before an unrelated index event can complete it. */ () => plugin.subscribeSidecar(() => {
    activatePendingDocumentFollow();activatePendingDocumentUrl();setSidecarRevision(value => value + 1);
  }), [plugin, activatePendingDocumentFollow, activatePendingDocumentUrl]);
  useEffect(() => plugin.subscribeNavigation((path, owner, reroot = false) => {
    if (owner && owner !== hostLeaf) return;
    const target = plugin.index.get(path) ?? (reroot ? plugin.index.getVaultSearchPage(path, plugin.app.vault.getFileByPath(path) ?? undefined) : undefined);
    if (target) activate(target, true, true, "user", reroot);
  }), [plugin, activate]);
  useEffect(
    () => plugin.subscribeSearchFocus(hostLeaf, () => setSearchFocusRequest((value) => value + 1)),
    [plugin, hostLeaf],
  );

  useEffect(/** Native file/leaf events retain hidden follow intent without observing the Plex's own embedded view. */ () => {
    /** Observe an eligible external document; native destinations own same-file no-op decisions. */
    const followFile = (file: TFile | null) => {
      const activeView = plugin.app.workspace.getActiveViewOfType(FileView);
      if (!activeView) {observeDocumentUrl(plugin.app.workspace.getActiveViewOfType(View)?.leaf);return;}
      // Embedded navigation has its own callback. Re-activating/detaching that leaf must not
      // follow Obsidian's previous document back into the Plex's navigation history.
      if (!activeView || activeView.leaf === hostLeaf || isEmbeddedMarkdownLeaf(activeView.leaf)) return;
      if (file && !plugin.shouldFollowDocumentFile(file, hostLeaf, activeView.leaf)) return;
      observeDocumentFollow(file);
    };

    const fileRef = plugin.app.workspace.on("file-open", followFile);
    const leafRef = plugin.app.workspace.on("active-leaf-change", /** Hidden native activation still supplies the newest eligible file identity. */ leaf => {
      if (plugin.isKplexLeafVisible(hostLeaf)) forceRender(/** Refresh native action availability only for visible leaves. */ (value) => value + 1);
      followFile(plugin.app.workspace.getActiveFile());
      observeDocumentUrl(leaf ?? undefined);
    });
    return /** Release only this mounted view's workspace observations. */ () => {
      plugin.app.workspace.offref(fileRef);
      plugin.app.workspace.offref(leafRef);
    };
  }, [plugin, hostLeaf, observeDocumentFollow, observeDocumentUrl]);

  const indexedPage = plugin.index.get(activePath) ?? (elasticActive ? elastic?.page(activePath) : undefined);
  const exactPage = !pendingDocumentFollowRef.current || indexedPage?.file === pendingDocumentFollowRef.current
    ? indexedPage : undefined;
  const waitingForDocumentHandover = pendingDocumentDemandRef.current?.path === activePath
    && pendingDocumentDemandRef.current.file === null && pendingDocumentDemandRef.current.page?.path === activePath
    && !pendingDocumentDemandRef.current.page.file && !pendingDocumentDemandRef.current.page.url
    && !pendingDocumentDemandRef.current.page.isFolder && !pendingDocumentDemandRef.current.page.isTag;
  // A borrowed preview can disappear when the old center retires, before the new preview publishes.
  // Keep a followed native center through that gap instead of falling back to unrelated history.
  const waitingForDocument = waitingForDocumentHandover || pendingDocumentFollowRef.current !== null || navigationOrigin === "follow"
    && activeFileRef.current !== null && plugin.app.vault.getFileByPath(activeFileRef.current.path) === activeFileRef.current;
  const trackedCenter = activePageRef.current;
  const missingFolderCenter = !exactPage && trackedCenter?.isFolder === true && trackedCenter.path === activePath
    && !graphFolder(plugin.app, trackedCenter);
  const savedCenterPath = documentSession.centerPath;
  // The rename listener can remap the session before the new coordinate becomes readable.
  const movedFolderPath = missingFolderCenter && savedCenterPath !== activePath && savedCenterPath?.startsWith("folder:")
    && plugin.app.vault.getFolderByPath(savedCenterPath.slice("folder:".length)) ? savedCenterPath : null;
  const deletedFolderCenter = missingFolderCenter && !movedFolderPath;
  const fallbackPath = exactPage || waitingForDocument ? null
    : movedFolderPath ?? plugin.resolveNavigationFallbackPath(activePath, deletedFolderCenter);
  // Before the native tree/cache is ready, absence is provisional. Keep this surface's saved
  // center and loading state rather than displaying a different node and persisting it.
  const waitingForStartupCenter = !exactPage && !plugin.isNavigationFallbackReady();
  const page = exactPage
    ?? (waitingForDocumentHandover ? pendingDocumentDemandRef.current?.page ?? undefined : undefined)
    // The outgoing graph can own this accepted endpoint's only provisional preview. Keep its
    // replacement mounted until its own demand publishes; never retain another center or a retired file.
    ?? (waitingForStartupCenter && !pendingDocumentFollowRef.current && activePageRef.current?.path === activePath
      && (!activePageRef.current.isFolder || graphFolder(plugin.app, activePageRef.current))
      && (!activePageRef.current.file || plugin.app.vault.getFileByPath(activePath) === activePageRef.current.file)
      ? activePageRef.current : undefined)
    ?? (fallbackPath ? plugin.index.get(fallbackPath) : undefined)
    ?? (waitingForDocument || movedFolderPath || waitingForStartupCenter ? undefined : plugin.index.get("folder:/"));
  const hasPage = Boolean(page);
  useEffect(/** Seed only on first entry and restore attention through the shared navigation transaction. */ () => {
    if (!elasticActive || !elastic || elastic.busy) return;
    const pending = elastic.takeAttention();
    const target = pending ? elastic.page(pending) : undefined;
    if (target && target.path !== activePathRef.current) activate(target, false, false);
    else if (page) elastic.seed(page);
  }, [elastic, elasticActive, elasticRevision, page, activate]);
  useEffect(/** A native tab can leave this canvas hidden until the user returns to answer the prompt. */ () => {
    if (!elastic || !elasticActive) return;
    const request = (): void => {
      if (plugin.isKplexLeafVisible(hostLeaf)) void elastic.promptNativeOverlap();
    };
    request();
    const leaf = plugin.app.workspace.on("active-leaf-change", request);
    return () => plugin.app.workspace.offref(leaf);
  }, [elastic, elasticActive, elasticRevision, plugin, hostLeaf]);
  const propertiesCenterFile = useRef<TFile | null>(null);
  const propertiesGraphFile = useRef<{file: TFile | null} | null>(null);
  const propertiesCenterLease = useRef<FilePropertiesCenterLease | null>(null);
  propertiesCenterFile.current = page?.file ?? null;
  const updatePropertiesFile = useCallback(/** One mounted graph supplies its open editor or actual root; teardown restores the App fallback. */ (file: TFile | null | undefined) => {
    propertiesGraphFile.current = file === undefined ? null : {file};
    propertiesCenterLease.current?.refresh();
  }, []);
  useEffect(/** The native Properties follower owns no graph demand and retires with this exact root/document. */ () => {
    const lease = registerFilePropertiesCenter(plugin.app, hostLeaf,
      /** The graph owns editor/root identity; loading surfaces retain the existing center fallback. */ () => propertiesGraphFile.current ? propertiesGraphFile.current.file : propertiesCenterFile.current,
      /** Background Plex roots must not replace the foreground surface's utility-pane identity. */ () => plugin.isKplexLeafVisible(hostLeaf));
    propertiesCenterLease.current = lease;
    return /** Release this root without cancelling a native disk operation already accepted by the host. */ () => {
      if (propertiesCenterLease.current === lease) propertiesCenterLease.current = null;
      lease.dispose();
    };
  }, [plugin, hostLeaf]);
  useEffect(/** Refresh only a changed center identity/path; color and progress renders do not reload Properties. */ () => {
    propertiesCenterLease.current?.refresh();
  }, [page?.file, page?.path]);
  const graphSearchRead = useMemo(() => createLegacyGraphSearchRead({
    /** Search existing notes, folders, tags and URL vocabulary independently of current Plex filters. */
    search: (query, limit) => plugin.index.search(query, limit, "vault"),
    titleFor: (target) => plugin.index.titleFor(target),
  }), [plugin.index]);

  useEffect(/** Claim startup guidance after the first useful page, and permanently close it on readiness. */ () => {
    if (indexStatus.upToDate) {
      setShowStartupIndexBubble(false);
      return;
    }
    if (!page || !plugin.isKplexLeafVisible(hostLeaf)) return;
    if (plugin.claimStartupIndexInfoBubble()) setShowStartupIndexBubble(true);
  }, [plugin, hostLeaf, page?.path, indexStatus.upToDate, renderRevision]);

  /** Keep explicit and outside-pointer/Escape dismissal on the same caller-owned state transition. */
  const dismissStartupIndexBubble = useCallback((): void => {
    setShowStartupIndexBubble(false);
  }, []);

  /** Detailed index status replaces startup guidance once the user explicitly inspects the marker. */
  const acknowledgeIndexStatusInspection = useCallback((): void => {
    if (!indexStatus.upToDate) plugin.claimStartupIndexInfoBubble();
    setShowStartupIndexBubble(false);
  }, [plugin, indexStatus.upToDate]);

  /** Open transient index details for pointer hover or keyboard focus. */
  const showIndexStatusOnHover = useCallback((): void => {
    if (suppressRestoredIndexStatusFocusRef.current) {
      suppressRestoredIndexStatusFocusRef.current = false;
      return;
    }
    acknowledgeIndexStatusInspection();
    setIndexStatusInfoMode("hover");
  }, [acknowledgeIndexStatusInspection]);

  /** Close the transient hover/focus detail. */
  const hideIndexStatusAfterHover = useCallback((): void => {
    setIndexStatusInfoMode("closed");
  }, []);

  /** Open the persistent About vault dialog from double-click/double-tap or keyboard input. */
  const openVaultStats = useCallback((): void => {
    acknowledgeIndexStatusInspection();
    setIndexStatusInfoMode("closed");
    new VaultStatsModal(plugin).open();
  }, [acknowledgeIndexStatusInspection, plugin]);

  /** Dismiss index details while preventing Escape focus restoration from reopening them. */
  const dismissIndexStatusInfo = useCallback((reason?: FloatingLayerDismissReason): void => {
    if (reason === "escape") {
      suppressRestoredIndexStatusFocusRef.current = true;
      const view = indexStatusRef.current?.ownerDocument.defaultView;
      if (view) {
        view.queueMicrotask(
          /** Limit suppression to the synchronous focus restoration performed for this Escape. */
          () => { suppressRestoredIndexStatusFocusRef.current = false; },
        );
      } else {
        suppressRestoredIndexStatusFocusRef.current = false;
      }
    }
    setIndexStatusInfoMode("closed");
  }, []);

  const indexStatusInfoOpen = indexStatusInfoMode !== "closed";
  const graphAvailable = indexStatus.upToDate && indexStatus.activeWork ? translate("index.graphAvailable") : undefined;
  const indexStatusMessage = <IndexStatusDetails status={indexStatus} available={graphAvailable}
    checkpoint={!plugin.index.isOnDemandMode() && indexStatus.phase === "saving-cache"
      ? translate("index.filesIndexed", { indexed: indexStatus.indexedFiles, total: indexStatus.totalFiles }) : undefined} />;

  // The first render can show the empty indexing view, which has no rootRef. Attach once the
  // graph root appears, and release the document-scoped hover/long-press owner on teardown.
  useEffect(/** Share delayed control hints across ordinary and portalled surfaces in this document. */ () => {
    const el = rootRef.current;
    if (!el) return;
    return installKplexLongPressTooltips(el.ownerDocument);
  }, [hasPage]);

  useEffect(/** Measure the original pane profile through the current rendering document’s observer. */ () => {
    // Workspace layout events can precede mobile drawer geometry. The host survives the loading
    // surface, so observing it also catches a reveal while rootRef is temporarily absent.
    const el = hostLeaf.view.containerEl;
    if (!el) return;
    type ResizeWindow = Window & { ResizeObserver: typeof ResizeObserver };
    const owningWindow = (el.ownerDocument.defaultView ?? window) as ResizeWindow;
    const update = /** Fullscreen coverage must not switch the original pane’s condensed scene profile. */ (): void => {
      reconcileDocumentFollowVisibility();
      if (!displayModes.getSnapshot().fullscreen) setHostWidth((rootRef.current ?? el).getBoundingClientRect().width);
    };
    update();
    const observer = new owningWindow.ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [displayModes, hostLeaf, reconcileDocumentFollowVisibility]);

  useEffect(() => {
    if (!page || !documentSession.initialized || documentSession.pendingFollow || documentSession.pendingUrl || activePathRef.current !== activePath) return;
    const replacingMissingCenter = page.path !== activePath;
    // During partial startup hydration the root can exist before a still-valid persisted center has
    // been restored. Never persist that temporary root. Once the authoritative index is ready, a
    // genuinely missing center falls back through navigation history and only then to folder:/.
    if (replacingMissingCenter && page.path === "folder:/" && !deletedFolderCenter && !plugin.isNavigationFallbackReady()) return;
    const view = documentSession.plexView;
    if (deletedFolderCenter && replacingMissingCenter && view.definition.navigation === "rooted"
      && view.layoutRoot(nodeId(activePath)) === activePath) view.setRoot(nodeId(page.path));
    activePathRef.current = page.path;
    activePageRef.current = page;
    activeFileRef.current = page.file;
    if (documentSession.initialized && !documentSession.footprints.length) documentSession.footprints.accept(actionNodeRef(page));
    if (documentSession.centerPath !== page.path) {documentSession.centerPath = page.path;documentSession.persist();}
    if (replacingMissingCenter) {
      setActivePath(page.path);
      const historyIndex = plugin.settings.navigationHistory.findLastIndex(entry => savedNodePath(entry) === page.path);
      if (historyIndex >= 0) setHistoryCursor(historyIndex);
    }
    if (plugin.settings.lastActivePath === page.path) return;
    plugin.settings.lastActivePath = page.path;
    void plugin.saveSettings(false, false);
  }, [page?.path, activePath, deletedFolderCenter, plugin, documentSession, documentSession.initialized]);

  /** Open the target through the host while preserving this surface's document for external-link routing. */
  /** Center the accepted existing note and ensure its managed sidecar is open without toggling it. */
  const centerAndOpenSidecar = useCallback(async (target: GraphPage) => {
    if (elasticActive && target.path !== activePathRef.current) {
      const current = documentSession.plexView.capture(), prepare = graphActionPorts.current?.prepareEditorTransition;
      if (prepare && (!await prepare() || !current())) return;
      if (!await plugin.prepareElasticDocumentNavigation(hostLeaf, target, false) || !current()) return;
    }
    if (!activate(target, true, false, "user", false, elasticActive) && elasticActive) return;
    return plugin.openSidecar(hostLeaf, target);
  }, [activate, plugin, hostLeaf, elasticActive, documentSession]);

  const open = useCallback((target: GraphPage) => {
    return plugin.openPage(target, hostLeaf.view.containerEl.ownerDocument, {hostLeaf});
  }, [plugin, hostLeaf]);

  const updateGraphLenses = useCallback((next: GraphLensDefinition[], baseline?: GraphLensDefinition[], owner?: AppearanceOwner) => plugin.setGraphLenses(next, baseline, owner), [plugin]);
  /** Native sharing stays bound to this invoking canvas and appearance epoch, including when focus moves. */
  const shareGraphLens = useCallback((request: LensSharingRequest): LensColorDialog => {
    const owner = plugin.captureAppearanceOwner(), sourceScope = rootRef.current ?? request.sourceScope, lens = request.lens;
    const current = (): boolean => sourceScope.isConnected && plugin.isAppearanceOwnerCurrent(owner);
    const dialog = new PortablePackageModal(plugin.app, {kind: "lens", mode: request.mode,
      context: {sourceScope, current, read: () => plugin.readPortableSharingState(), preview: plan => {if (!current()) throw new Error("Retired sharing preview");plugin.previewPortableSharing(plan);}, bindEditor: editor => plugin.bindAppearanceEditor(editor, owner),
        save: (plan, alive) => plugin.importPortableSharing(plan, () => current() && alive(), owner)},
      build: lens ? (_selected, allowPrivate) => exportLensPackage(lens, plugin.settings.colorPreferences.palette, LENS_AUTHORING_CONTEXT, allowPrivate) : undefined,
      closed: () => actionDialogs.current.delete(dialog)});
    actionDialogs.current.add(dialog);dialog.open();return {element: dialog.containerEl, retire: () => dialog.retire()};
  }, [plugin]);

  const lensAppearance = useMemo(/** Only the lens control subscribes; inactive metadata cannot rebuild the parent scene. */ () => ({
    capture: /** Capture at editor/action opening, not when Save eventually runs. */ () => plugin.captureAppearanceOwner(),
    isCurrent: /** Reject old activation epochs, including A→B→A. */ (owner: AppearanceOwner) => plugin.isAppearanceOwnerCurrent(owner),
    subscribe: /** The control releases its selected-theme observation on unmount. */ (changed: () => void) => plugin.subscribeAppearanceThemes(changed),
    name: /** Display data is read only on opening; render/paint never scans saved themes. */ () => plugin.settings.appearanceThemes?.themes.find(theme => theme.id === plugin.settings.appearanceThemes?.selectedId)?.name ?? translate("themes.userName"),
  }), [plugin, translate]);

  /** The native shell previews current paint; the detached React lens still owns its local draft. */
  const editLensColor = useCallback((request: LensColorRequest): LensColorDialog => {
    const target = request.target, owner = request.owner ?? plugin.captureAppearanceOwner();
    const opening = structuredClone({colorPreferences: plugin.settings.colorPreferences, baseNodeStyle: plugin.settings.baseNodeStyle,
      baseLinkStyle: plugin.settings.baseLinkStyle, backgroundColor: plugin.settings.backgroundColor});
    /** A retired draft keeps its own palette/base while the document’s native CSS may still change. */
    const current = (): Pick<typeof plugin.settings, "colorPreferences" | "baseNodeStyle" | "baseLinkStyle" | "backgroundColor"> => plugin.isAppearanceOwnerCurrent(owner) ? plugin.settings : opening;
    const dialog = new ColorSourceModal(plugin.app, {sourceScope: rootRef.current?.querySelector<HTMLElement>(".kplex-plex") ?? rootRef.current ?? request.sourceScope, translate, bindEditor: editor => plugin.bindAppearanceEditor(editor, owner), title: request.title, target, initial: request.initial,
      help: translate("colors.parentHelp"), actionLabel: translate("colors.useColor"), preferences: () => current().colorPreferences,
      nodeStyle: () => ({...current().baseNodeStyle, ...request.nodeStyle()}), linkStyle: () => ({...current().baseLinkStyle, ...request.linkStyle()}),
      background: () => current().backgroundColor, inherit: () => target.kind === "canvas" ? current().backgroundColor
        : target.kind === "node" ? current().baseNodeStyle[target.field] : current().baseLinkStyle[target.field],
      subscribeCss: changed => {const ref = plugin.app.workspace.on("css-change", changed); return () => plugin.app.workspace.offref(ref);},
      subscribeColors: changed => subscribeAppearanceSources(listener => plugin.index.subscribePresentation(listener), () => plugin.settings, changed),
      onSave: async source => {if (!plugin.isAppearanceOwnerCurrent(owner) || !request.apply(source)) throw new Error("Lens editor retired"); return {refreshPending: false};},
    }); dialog.open(); return {element: dialog.containerEl, retire: () => dialog.retire()};
  }, [plugin, translate]);

  /** Reopen the captured Canvas destination or center a legacy node without reshuffling history. */
  const goHistory = async (delta: number) => {
    const list = plugin.settings.navigationHistory;
    if (!list.length) return false;
    const cursor = Math.max(0, Math.min(list.length - 1, historyCursor + delta));
    if (cursor === historyCursor) return false;
    const entry = list[cursor];
    if (isSavedCanvasDestination(entry)) {
      const file = plugin.app.vault.getFileByPath(entry.path);
      return file ? openElasticFile(file, false) : false;
    }
    if (!await navigateSavedNode(entry, false)) return false;
    setHistoryCanvas(undefined);
    setHistoryCursor(cursor);
    return true;
  };

  /** Persist a shared visibility preference and refresh mounted views without rebuilding the index. */
  const toggleToolbarSetting = async (key: BooleanToolbarSetting) => {
    plugin.settings[key] = !plugin.settings[key];
    // These toolbar/filter controls are presentation-only. Folder/tag topology and aliases reuse
    // already-materialized graph state, so toggling them must not rebuild the semantic index.
    await plugin.saveSettings(false, true);
    forceRender((value) => value + 1);
  };

  /** Change only this native leaf; workspace state survives migration/restart without changing other views. */
  const setCentralNodeEditorEnabled = (enabled: boolean): void => {
    centerPresentation.update({embedCentralNode: enabled});
  };

  /** Remember the mode selected in the embedded center so the next center opens the same way. */
  const rememberCentralNodeMarkdownMode = (mode: SidecarMarkdownMode): void => {
    centerPresentation.update({centralNodeMarkdownMode: mode});
  };

  const setNodeSortOrder = async (order: NodeSortOrder) => {
    if (plugin.settings.nodeSortOrder === order) return;
    plugin.settings.nodeSortOrder = order;
    await plugin.saveSettings(false, true);
    forceRender((value) => value + 1);
  };

  const graphViewMenu: GraphViewMenu = {
    sort: plugin.settings.nodeSortOrder,
    setSort: order => {void setNodeSortOrder(order).catch(() => new Notice(translate("filter.menuSaveFailed")));},
    get lenses() {return plugin.settings.graphLenses;},
    lensesReadOnly: plugin.settings.graphLensesColorFuture !== undefined || plugin.settings.appearanceThemesFuture !== undefined,
    setLensEnabled: async (id, enabled) => {
      await plugin.setGraphLensVisibility(id, enabled).then(result => {
        if (result.refreshPending) new Notice(translate("styles.operation.savedRefreshPending"));
      }).catch(() => new Notice(translate("filter.menuSaveFailed")));
    },
    autoLens,
    setAutoLens: (key, selection) => setAutoLens(current => ({...current, [key]: selection})),
  };

  const setSiblingVisibility = async (show: boolean) => {
    if (plugin.settings.renderSiblings === show) return;
    plugin.settings.renderSiblings = show;
    // Siblings are derived from the existing semantic graph, so changing visibility only needs
    // a presentation refresh; the persisted setting remains the default for future K-Plex views.
    await plugin.saveSettings(false, true);
    forceRender((value) => value + 1);
  };

  const setDocumentSyncMode = async (mode: DocumentSyncMode) => {
    await plugin.setDocumentSyncMode(hostLeaf, mode, page);
    forceRender((value) => value + 1);
  };

  /** Resolve this surface's live control after action dispatch; native Menu retains document/clamping/dismissal ownership. */
  const showToolbarMenu = (menu: Menu, control: RefObject<HTMLButtonElement | null>): void => {
    const anchor = toolbarMenuAnchor(rootRef.current, control.current);
    if (anchor) plugin.showKplexMenuAtPosition(menu, anchor.position, anchor.ownerDocument, hostLeaf);
  };

  /** Open existing sync choices at the owning button for pointer, keyboard and palette invocation. */
  const showDocumentSyncMenu = () => {
    const menu = new Menu();
    const current = plugin.getDocumentSyncMode(hostLeaf);

    menu.addItem((item) => item
      .setTitle(translate("app.syncRecentTabWithPlex"))
      .setIcon("arrow-right")
      .setDisabled(!page?.file && !page?.url)
      .onClick(() => runAction("document.sync-from-center")));
    menu.addItem((item) => item
      .setTitle(translate("app.syncPlexWithRecentTab"))
      .setIcon("arrow-left")
      .onClick(() => runAction("center.sync-from-document")));

    menu.addSeparator();
    const choices: Array<[DocumentSyncMode, string, string]> = [
      ["off", translate("app.syncModeOff"), "unlink"],
      ["recent", translate("app.syncModeRecent"), "link"],
      ["pinned", translate("app.syncModePinned"), "pin"],
    ];
    for (const [mode, title, icon] of choices) {
      menu.addItem((item) => item
        .setTitle(title)
        .setIcon(icon)
        .setChecked(current === mode)
        .onClick(() => void setDocumentSyncMode(mode)));
    }
    menu.addSeparator();
    menu.addItem((item) => item
      .setTitle(translate("app.showLinkedTab"))
      .setIcon("scan-eye")
      .setDisabled(!plugin.hasDocumentSyncTarget(hostLeaf))
      .onClick(() => runAction("view.sync.reveal-linked")));
    showToolbarMenu(menu, syncMenuButtonRef);
  };

  const toggleExpandedView = async () => {
    plugin.settings.graphDepth = plugin.settings.graphDepth === 2 ? 1 : 2;
    await plugin.saveSettings(false, false);
    forceRender((value) => value + 1);
  };

  const toggleConnectorStyle = async () => {
    if (elasticActive) {
      const owner = documentSession.plexView;
      const configuration = readViewConfiguration(owner.definition, plugin.settings.canvasViewSettings);
      if (configuration.status !== "available") return;
      await plugin.updateCanvasViewConfiguration(ELASTIC_VIEW_ID, {field: "curvedConnectors"},
        {kind: "set", value: configuration.values.curvedConnectors !== true}, undefined, owner.capture());
      return;
    }
    plugin.settings.connectorStyle = plugin.settings.connectorStyle === "straight" ? "bezier" : "straight";
    await plugin.saveSettings(false, false);
    forceRender((value) => value + 1);
  };

  /** Copy the CLI handoff from the invoking native window while clipboard activation is available. */
  const copyCliSkill = (): void => {
    const root = rootRef.current;
    if (!root?.isConnected) return;
    const clipboard = root.ownerDocument.defaultView?.navigator.clipboard;
    const text = translate("app.kplexSkillClipboard", {
      skillUrl: "https://github.com/zsviczian/kplex/blob/main/skills/kplex-obsidian-cli/SKILL.md",
    });
    const copy = new ClipboardSession(text, typeof clipboard?.writeText === "function" ? value => clipboard.writeText(value) : null);
    copy.listen(/** Report the clipboard result only while the invoking canvas still exists. */ state => {
      if (state !== "copied" && state !== "failed") return;
      copy.dispose();
      if (root.isConnected) new Notice(translate(state === "copied" ? "app.kplexSkillCopied" : "app.kplexSkillCopyFailed"));
    });
    copy.copy();
  };

  /** Open the owning-window native settings menu with its catalog-backed options. */
  const showSettingsMenu = (event?: MouseEvent<HTMLButtonElement>) => {
    const choice = event ? settingsToolbarChoice(event, environment) : "menu";
    if (choice === "plugin") { runAction("view.settings.open"); return; }
    if (choice === "areas") { runAction("view.areas.toggle"); return; }
    const menu = new Menu();
    menu.addItem((item) => item
      .setTitle(translate("app.pluginSettings"))
      .setIcon("settings")
      .onClick(() => runAction("view.settings.open")));
    if (graphActionPorts.current?.canEditAreas?.()) menu.addItem((item) => item
      .setTitle(translate("app.areaSettings"))
      .setIcon("move-vertical")
      .setChecked(areaSettingsMode)
      .onClick(() => runAction("view.areas.toggle")));
    menu.addSeparator();
    menu.addItem((item) => item
      .setTitle(translate("app.copyKplexSkill"))
      .setIcon("copy")
      .onClick(() => runAction("support.copy-cli-skill")));
    if (event) plugin.showKplexMenuAtMouseEvent(menu, event.nativeEvent, hostLeaf);
    else {
      const root = rootRef.current;
      const bounds = root?.getBoundingClientRect();
      if (root && bounds) plugin.showKplexMenuAtPosition(menu, { x: bounds.left + 40, y: bounds.top + 40 }, root.ownerDocument, hostLeaf);
    }
  };

  /** Disclose Vault search and request focus without changing the central node. */
  const activateSearch = () => setSearchFocusRequest((value) => value + 1);
  const searchHint = effectiveActionBindings(plugin.settings.actionPreferences, "search.focus")
    .map(binding => formatActionBinding(binding, environment, translate)).filter(Boolean).join(" / ");
  const searchCopy = { placeholder: searchHint ? translate("search.placeholderWithShortcut", { shortcut: searchHint }) : translate("search.placeholder"), ariaLabel: translate("search.ariaLabel") };

  /** Focus bare Plex space while preserving controls and portaled filter-header drag focus. */
  const handlePlexPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    plugin.dismissKplexMenu();
    const target = event.target as Element | null;
    if (target?.closest("[data-kplex-wander-control]")) return;
    wander.pause();
    // React portal capture still reaches this shell before the header's native drag listener.
    if (target?.closest(".kplex-central-editor-content, .kplex-filter-panel, [data-kplex-saved-gates], input, textarea, select, button, a, [contenteditable='true'], [role='button']")) return;
    graphActionPorts.current?.clearSelection?.();
    rootRef.current?.focus({ preventScroll: true });
  };

  /** Accept current native files and exact Plex URL/tag/placeholder links without source acquisition. */
  const handlePlexDragOver = (event: ReactDragEvent<HTMLDivElement>) => {
    if (documentSession.plexView.definition.editorHosting !== undefined && (event.target as Element).closest(".kplex-central-editor-overlay")) return;
    const folderDrop = readFolderDropSource(plugin.app, event);
    if (folderDrop) {
      event.preventDefault(); event.dataTransfer.dropEffect = folderDrop.folder ? "copy" : "none"; return;
    }
    const target = draggedGraphPage(plugin.app, plugin.index, event);
    if (event.dataTransfer.types.includes("Files") && !getDraggedFile(plugin.app) && !nodeLinkDragSource(plugin.app)) {
      event.preventDefault(); event.dataTransfer.dropEffect = "copy"; return;
    }
    if (!target && (nodeLinkDragSource(plugin.app) || !getDraggedFile(plugin.app)) && !event.dataTransfer.types.includes("text/plain")) return;
    event.preventDefault();
  };

  /** Re-center on an existing dropped endpoint; only native files may wait for partial indexing. */
  const handlePlexDrop = (event: ReactDragEvent<HTMLDivElement>) => {
    if (documentSession.plexView.definition.editorHosting !== undefined && (event.target as Element).closest(".kplex-central-editor-overlay")) return;
    const folderDrop = readFolderDropSource(plugin.app, event);
    if (folderDrop) {
      event.preventDefault(); event.stopPropagation();
      const {folder} = folderDrop;
      if (!folder) return;
      pendingFileExplorerDropRef.current = null;
      const path = folder === plugin.app.vault.getRoot() ? "folder:/" : `folder:${folder.path}`;
      plugin.index.primeSavedNavigation([path]);
      const page = plugin.index.get(path); if (page?.isFolder) activate(page, true, true, "user", true);
      return;
    }
    if (event.dataTransfer.types.includes("Files") && !getDraggedFile(plugin.app) && !nodeLinkDragSource(plugin.app)) {
      event.preventDefault(); event.stopPropagation();
      const origin = plugin.index.get(activePathRef.current);
      if (origin && !documentSession.editMode.getSnapshot()) plugin.openExternalFileImports(origin, externalFilesPayload(event.dataTransfer), "child", hostLeaf, actions.surfaceId);
      return;
    }
    let target = draggedGraphPage(plugin.app, plugin.index, event);
    const file = getDraggedFile(plugin.app);
    if (!target && (nodeLinkDragSource(plugin.app) || !file)) return;
    if (!target && file) target = plugin.index.getVaultSearchPage(file.path) ?? null;
    event.preventDefault();
    event.stopPropagation();
    if (target) {
      pendingFileExplorerDropRef.current = null;
      activate(target, true, true, "user", true);
      return;
    }
    if (file) pendingFileExplorerDropRef.current = file;
  };

  /** Explicit graph focus reveals its captured native tab; other foreground actions reveal when invoked as published commands. */
  const uiAction = (execute: Parameters<typeof surfaceAction>[0], available?: Parameters<typeof surfaceAction>[1]) => surfaceAction(
    /** A fresh generation check after native reveal prevents late focus theft during migration/close. */ async context => {
      if (context.request.id === "graph.focus" || context.request.source === "obsidian-command" && ["actions.open", "keyboard.help", "editor.focus", "search.focus", "find.focus"].includes(context.request.id)) {
        if (!await plugin.revealActionSurface(actions.surfaceId) || context.generation === undefined || !plugin.isActionSurfaceCurrent(actions.surfaceId, context.generation)) return { status: "cancelled" };
      }
      return execute(context);
    }, available);
  /** Resolve exactly the accepted node; pin/history actions never choose another row after filtering. */
  const actionPage = (context: ActionContext): GraphPage | null => context.target.kind === "node"
    ? resolveActionPage({get: id => plugin.index.get(id) ?? (elasticActive ? elastic?.page(id) : undefined)
      ?? (/\.canvas$/i.test(id) ? plugin.index.getVaultSearchPage(id, plugin.app.vault.getFileByPath(id) ?? undefined) : undefined)}, context.target.node) : null;
  /** Saved destinations can recover a loading surface; graph occurrences retain their graph owner. */
  const savedDestinationAction: NonNullable<SurfaceActionImplementations["node.activate"]> = {
    availability: /** Recheck the exact saved identity without admitting an unavailable or transient row. */ context => {
      const target = actionPage(context);
      return context.request.target?.kind === "explicit" && context.target.kind === "node" && !context.target.occurrenceId
        && target && !target.transient ? {state: "enabled"} : {state: "disabled", reasonKey: "actions.target-unavailable"};
    },
    execute: /** Preserve native identity, editor and rooted-navigation guards through the existing owner. */ context => {
      const target = actionPage(context);
      if (context.request.target?.kind !== "explicit" || context.target.kind !== "node" || context.target.occurrenceId || !target || target.transient)
        return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      return activate(target, true, true, "user", true) ? {status: "completed"} : {status: "unavailable", reasonKey: "actions.target-unavailable"};
    },
  };
  /** Resolve a symbolic pin at activation, not at menu-open time. Existing native identity/editor
   * admission owns navigation; unavailable periods explain the safe native creation workflow. */
  const activateSavedPin = (id: string): void => {
    if (!rootRef.current?.isConnected || !actions.readSnapshot().mounted) return;
    const row = plugin.readSavedPins().find(/** Reacquire the saved occurrence rather than a previously resolved filename. */ row => row.id === id);if (!row) return;
    if (row.state !== "ready" || !row.path) {
      if (row.period && row.state === "missing" && row.path) plugin.openPeriodicPinCreation(row.id, row.path, hostLeaf, /** Only the invoking canvas may accept creation or opening. */ () => !!rootRef.current?.isConnected && actions.readSnapshot().mounted, actions.surfaceId);
      else if (row.period) new Notice(translate("pins.configureNotice"));
      return;
    }
    const file = plugin.app.vault.getFileByPath(row.path);
    if (row.canvas) {
      if (file) void openElasticFile(file);
      return;
    }
    void navigateSavedNode(isSavedNodeDestination(row.entry) ? row.entry : row.path);
  };
  /** Open a finite pins/history list without materializing missing files or compressing saved slots. */
  const openSavedPicker = (kind: "pins" | "history"): ActionOutcome => {
    type SavedChoice = {pin: string} | {canvas: TFile} | {entry: Exclude<SavedNavigationDestination, {kind: "elastic-canvas"}>} | null;
    const items: ActionPickerItem<SavedChoice>[] = kind === "pins" ? plugin.readSavedPins().map(/** Share the exact toolbar presentation and preserve symbolic identity across rollover. */ row => {
      const target = row.path && !row.canvas ? plugin.index.get(row.path) : undefined;
      const presentation = savedPinPresentation(row, target, target ? plugin.index.titleFor(target) : undefined, paintSettings, translate, page?.path ?? "", activeCanvasPath);
      return {label: presentation.label, icon: presentation.icon, detail: presentation.detail, disabled: !(presentation.actionable ?? presentation.available), value: {pin: row.id}};
    }) : plugin.settings.navigationHistory.filter(entry => canIndexNodePath(plugin.app, typeof entry === "string" ? entry : entry.path)).reverse().map(/** Retain unavailable saved rows explicitly. */ entry => {
      if (isSavedCanvasDestination(entry)) {
        const file = plugin.app.vault.getFileByPath(entry.path);
        return {label: savedCanvasLabel(entry.path), icon: SAVED_CANVAS_ICON, detail: entry.path, disabled: !file, value: file ? {canvas: file} : null};
      }
      const path = typeof entry === "string" ? entry : entry.path;
      const target = plugin.index.get(path);
      const presentation = target ? nodeListPresentation(target, plugin.index.titleFor(target)) : null;
      return { label: presentation?.label ?? translate("actions.missingTarget", { path }), icon: presentation?.icon ?? "file-question",
        detail: path, disabled: !target, value: target ? {entry} : null };
    });
    const current = captureSurfaceContinuation(/** Retain the launching document and canvas incarnation. */ () => rootRef.current,
      /** Native picker focus is expected; another center or view retires the choice. */ () => actions.readSnapshot(), {checkInteraction: false});
    const sessionId = `${actions.surfaceId}:picker:${++dialogSerial.current}`;
    const picker = new ActionTargetPicker(plugin.app, items, translate(kind === "pins" ? "actions.pinsPlaceholder" : "actions.historyPlaceholder"),
      /** Dispatch the captured target only after manager identity and surface checks. */ target => {
        if (!current() || !target) return;
        if ("pin" in target) activateSavedPin(target.pin);
        else if ("canvas" in target) void openElasticFile(target.canvas);
        else void navigateSavedNode(target.entry);
      }, /** Release exclusivity and callback ownership on every modal exit. */ () => {
        actionDialogs.current.delete(picker); plugin.actionManager.closeSession(sessionId);
      });
    actionDialogs.current.add(picker); picker.open();
    return { status: "opened", sessionId };
  };
  /** Capture selected-or-center before native modal focus replaces the launching region. */
  const openLocalActions = (help: boolean): ActionOutcome => {
    if (help) {
      const sessionId = `${actions.surfaceId}:help:${++dialogSerial.current}`;
      const modal = new KeyboardHelpModal(plugin, /** Native close retires the reference without executing a listed action. */ () => {
        actionDialogs.current.delete(modal); plugin.actionManager.closeSession(sessionId);
      });
      actionDialogs.current.add(modal); modal.open();
      return { status: "opened", sessionId };
    }
    const snapshot = actions.readSnapshot();
    /** Detach target identity from canonical pages, whose native file can change while the menu is open. */
    const capture = (target: GraphPage | undefined) => target ? { file: target.file, reference: actionNodeRef(target) } : null;
    const capturedCenter = capture(page);
    const capturedSelected = snapshot.selected;
    const selectedPage = capture(capturedSelected ? plugin.index.get(capturedSelected.node.identity) : undefined);
    const sessionId = `${actions.surfaceId}:menu:${++dialogSerial.current}`;
    const modal = new ActionMenuModal(plugin, plugin.actionManager, actions.surfaceId,
      /** Follow same-file rename, refuse deletion/replacement, and preserve strict selected occurrence. */ () => {
        /** Reacquire one captured node without ever falling back to another note at the old path. */
        const refresh = (captured: ReturnType<typeof capture>): ReturnType<typeof actionNodeRef> | null => {
          if (!captured) return null;
          const file = captured.file;
          if (file && plugin.app.vault.getFileByPath(file.path) !== file) return null;
          const current = file ? plugin.index.get(file.path) : resolveActionPage(plugin.index, captured.reference);
          return current && (!file || current.file === file) ? actionNodeRef(current) : null;
        };
        const currentSelection = graphActionPorts.current?.readSelected();
        const selectedNode = capturedSelected?.node.kind === "section" ? capturedSelected.node : refresh(selectedPage);
        const selected = capturedSelected && selectedNode && currentSelection?.occurrenceId === capturedSelected.occurrenceId
          ? { node: selectedNode, occurrenceId: capturedSelected.occurrenceId } : null;
        return { center: refresh(capturedCenter), selected };
      },
      /** Retire modal leases independently of target validity or successful execution. */ () => {
        actionDialogs.current.delete(modal); plugin.actionManager.closeSession(sessionId);
      });
    actionDialogs.current.add(modal); modal.open();
    return { status: "opened", sessionId };
  };
  /** Focus the existing filter/lens control through its native disclosure and focus behavior. */
  const openFilterControl = (): void => {
    if (displayModes.getSnapshot().zen) displayModes.toggleZen();
    const trigger = rootRef.current?.querySelector<HTMLButtonElement>(".kplex-filter-trigger");
    if (!trigger) return;
    if (trigger.getAttribute("aria-expanded") !== "true") trigger.click();
    trigger.focus();
  };
  const uriCenter = Boolean(page?.url && isObsidianUri(page.url));

  /** Use the graph's native editor owner before replacing the entire exploration. */
  const prepareElasticEditor = useCallback(async (): Promise<boolean> => {
    const prepare = graphActionPorts.current?.prepareEditorTransition;
    return !prepare || await prepare();
  }, []);

  /** Close or save the active native editor, then navigate to a surviving exact member. */
  const activateElasticSurvivor = useCallback(async (path: string, prepare = prepareElasticEditor): Promise<boolean> => {
    const target = elastic?.page(path), current = documentSession.plexView.capture();
    if (!target || !await prepare() || !current()) return false;
    return activate(target) && activePathRef.current === target.path;
  }, [elastic, documentSession, prepareElasticEditor, activate]);

  /** Open a captured exact Canvas file and keep this tab's dirty draft until its decision succeeds. */
  const openElasticFile = useCallback(async (file: TFile, record = true): Promise<boolean> => {
    if (!elastic || plugin.app.vault.getFileByPath(file.path) !== file) return false;
    if (!(elastic.file === file && documentSession.plexView.definition.id === ELASTIC_VIEW_ID)) {
      const current = documentSession.plexView.capture();
      if (!await elastic.prepareLeave() || !current() || !await prepareElasticEditor() || !current()) return false;
      if (!await documentSession.plexView.requestSelection(ELASTIC_VIEW_ID)) return false;
      if (plugin.app.vault.getFileByPath(file.path) !== file || !await elastic.open(file)) return false;
    }
    setHistoryCanvas(file);
    if (record) void plugin.recordElasticCanvasHistory(file).catch(/** A failed history write cannot undo a safely opened document. */ error => {
      console.error("K-Plex Canvas history write failed", error); new Notice(translate("view.settingsSaveFailed"));
    });
    return true;
  }, [elastic, plugin, documentSession, prepareElasticEditor, translate]);

  /** Restore a bookmark's view through the existing editor and document preflights. */
  async function navigateSavedNode(entry: string | SavedNodeDestination, record = true): Promise<boolean> {
    const path = typeof entry === "string" ? entry : entry.path;
    const view = documentSession.plexView;
    const savedView = typeof entry === "string" ? view.registry.fallbackId : view.registry.resolve(entry.view).id;
    const file = plugin.app.vault.getFileByPath(path);
    const pageForTarget = () => plugin.index.get(path) ?? (file ? plugin.index.getVaultSearchPage(path, file) : undefined);
    if (typeof entry !== "string" && entry.canvasPath) {
      const canvas = plugin.app.vault.getFileByPath(entry.canvasPath);
      if (!canvas || !await openElasticFile(canvas, record)) return false;
      const target = elastic?.hasMember(path) ? elastic.page(path) : undefined;
      if (!target) return true;
      elastic?.takeAttention();
      return activate(target, false, true, "user", true);
    }
    if (!pageForTarget() && !(savedView === ELASTIC_VIEW_ID && elastic?.hasMember(path))) return false;
    if (view.definition.id !== savedView && !await view.requestSelection(savedView)) return false;
    const target = (savedView === ELASTIC_VIEW_ID ? elastic?.page(path) : undefined) ?? pageForTarget();
    return !!target && !target.transient && activate(target, record, true, "user", true);
  }
  const observedCanvasFile = elasticActive ? elastic?.file : undefined;
  useEffect(/** Named saves and successful workspace restoration register a single history destination. */ () => {
    if (!observedCanvasFile) return;
    setHistoryCanvas(observedCanvasFile);
    void plugin.recordElasticCanvasHistory(observedCanvasFile, true).catch(/** The native file remains safely saved when history storage fails. */ error => {
      console.error("K-Plex Canvas history write failed", error); new Notice(translate("view.settingsSaveFailed"));
    });
  }, [plugin, observedCanvasFile, translate]);
  useEffect(/** A native file-menu request on phone routes to this exact Side panel. */ () => {
    documentSession.openElasticFile = openElasticFile;
    return () => {if (documentSession.openElasticFile === openElasticFile) documentSession.openElasticFile = undefined;};
  }, [documentSession, openElasticFile]);

  /** Create in the current surface only after its existing native editor and draft are protected. */
  const newElasticHere = async (target: GraphPage): Promise<void> => {
    if (!elastic) return;
    const reference = actionNodeRef(target), current = documentSession.plexView.capture(), file = target.file;
    if (!await elastic.prepareLeave() || !current() || !await prepareElasticEditor() || !current()) return;
    const page = resolveActionPage(plugin.index, reference) ?? (file ? plugin.index.getVaultSearchPage(file.path, file) : undefined);
    if (!page || file && page.file !== file) return;
    if (await documentSession.plexView.requestSelection(ELASTIC_VIEW_ID)) elastic.newDocument(page);
  };

  /** Explicit seed choices use the native action picker and the current vault file owner. */
  const promptNewElastic = async (): Promise<void> => {
    if (!page) return;
    const seed = page, current = documentSession.plexView.capture();
    const modal = new ElasticChoiceModal(plugin.app, translate, translate("actions.view.elastic.new"), translate("elastic.chooseSeed"), [
      {value: "choose", label: translate("elastic.chooseSeed")},
      {value: "attention", label: translate("elastic.useAttention"), primary: true},
    ] as const);
    actionDialogs.current.add(modal);
    const choice = await modal.ask();
    actionDialogs.current.delete(modal);
    if (!choice || !current()) return;
    if (choice.value === "attention") {await newElasticHere(seed); return;}
    const files = indexedFiles(plugin.app, plugin.app.vault.getMarkdownFiles());
    const picker: ActionTargetPicker<TFile> = new ActionTargetPicker(plugin.app, files.map(/** Keep exact captured files through the native picker lifetime. */ file =>
      ({label: file.basename, detail: file.path, value: file, icon: "file-text"})), translate("elastic.chooseSeed"),
      /** An obsolete picker cannot seed another canvas. */ file => {
        if (!current() || plugin.app.vault.getFileByPath(file.path) !== file) return;
        const target = plugin.index.getVaultSearchPage(file.path, file);
        if (target) void newElasticHere(target);
      }, () => actionDialogs.current.delete(picker));
    actionDialogs.current.add(picker); picker.open();
  };

  /** Open saved documents through the same shared native file picker in the invoking tab. */
  const pickElasticFile = (all = false): void => {
    if (!elastic) return;
    const folder = elastic.folder, current = documentSession.plexView.capture();
    const files = indexedFiles(plugin.app, plugin.app.vault.getFiles()).filter(/** This inventory is requested only when explicitly choosing a saved document. */ file =>
      file.extension.toLowerCase() === "canvas" && (all || folder === "/" && !file.path.includes("/") || file.path.startsWith(folder + "/")));
    const rows: ActionPickerItem<TFile | null>[] = files.map(file => ({label: file.basename, detail: file.path, value: file, icon: "waypoints"}));
    if (!all) rows.push({label: translate("elastic.allVaultsFiles"), value: null, icon: "folder-open"});
    const picker: ActionTargetPicker<TFile | null> = new ActionTargetPicker(plugin.app, rows, translate("actions.view.elastic.open"), file => {
      if (!current()) return;
      if (file) void openElasticFile(file); else pickElasticFile(true);
    }, () => actionDialogs.current.delete(picker));
    actionDialogs.current.add(picker); picker.open();
  };

  /** Resolve the exact occurrence selected by the manager without borrowing a different card. */
  const elasticActionMember = (context: ActionContext) => {
    if (!elasticActive || !elastic?.isEditable() || context.target.kind !== "node") return undefined;
    const target = actionPage(context);
    if (!target || target.transient) return undefined;
    if (context.target.occurrenceId) {
      const member = elastic.member(context.target.occurrenceId);
      return member?.nodeId === target.path ? member : undefined;
    }
    return elastic.visibleMembers().find(member => member.nodeId === target.path);
  };

  /** Local connection choices identify exact visible cards independently of the semantic composer. */
  const connectElasticLocal = (from: string): ActionOutcome => {
    if (!elastic?.isEditable()) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
    const model = elastic.key;
    const current = captureSurfaceContinuation(() => rootRef.current, () => actions.readSnapshot(), {checkInteraction: false});
    const rows = elastic.visibleConnectableMembers().flatMap(member => {
      if (member.id === from) return [];
      if (member.textCard) return [{label: member.textCard.markdown.trim().split(/\r?\n/, 1)[0].slice(0, 100) || translate("elastic.textCard"),
        detail: translate("elastic.textCard"), value: member.id, icon: "notebook-pen"}];
      const target = member.nodeId && elastic.page(member.nodeId);
      return target ? [{label: plugin.index.titleFor(target), detail: target.path, value: member.id, icon: "file-text"}] : [];
    });
    if (!rows.length) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
    const sessionId = `${actions.surfaceId}:elastic-local:${++dialogSerial.current}`;
    const picker: ActionTargetPicker<string> = new ActionTargetPicker(plugin.app, rows, translate("elastic.connectionTarget"), to => {
      if (current() && elastic.key === model) elastic.connect(from, to);
    }, () => {
      actionDialogs.current.delete(picker); plugin.actionManager.closeSession(sessionId);
    });
    actionDialogs.current.add(picker); picker.open();
    return {status: "opened", sessionId};
  };

  /** Convert a local association through normal relationship authoring and retain it on failure or cancellation. */
  const appendElasticEdgeMenu = (menu: Menu, edge: PositionedEdge, current: () => boolean): void => {
    if (!elastic) return;
    const local = edge.kind === "derived";
    if (local) {
      const source = plugin.index.get(edge.sourcePath), target = plugin.index.get(edge.targetPath);
      const eligible = source && target && !source.isFolder && !target.isFolder && !source.isTag && !target.isTag
        && (eligibleRelationshipOwner(plugin.app, source) || eligibleRelationshipOwner(plugin.app, target));
      if (source && target && eligible) menu.addItem(item => item
        .setTitle(translate("elastic.convertConnection")).setIcon("waypoints").setDisabled(!elastic.isEditable())
        .onClick(() => {
          if (!current() || !elastic.isEditable()) return;
          const launch = elastic.key;
          const dialog = plugin.openRelationModal({mode: "create", origin: source, fixedTarget: target, semanticRole: "child", hostLeaf,
            invocation: {current: () => current() && elastic.key === launch && elastic.isEditable(), additiveOnly: true,
              onClosed: () => actionDialogs.current.delete(dialog)},
            onCommitted: result => {
              if (result.state === "saved-published" && current() && elastic.key === launch) elastic.removeConnection(edge.id, true);
            }});
          actionDialogs.current.add(dialog);
        }));
    }
    menu.addItem(item => item.setTitle(translate("elastic.remove")).setIcon("minus-circle")
      .setDisabled(!elastic.isEditable()).onClick(() => {if (current()) elastic.removeConnection(edge.id, local);}));
  };

  /** Append to the shared canvas menu so command dispatch and availability stay surface-owned. */
  const appendElasticFileMenu = (menu: Menu): void => {
    if (!elastic) return;
    const documentKey = elastic.key, ownsView = documentSession.plexView.capture();
    /** A retired native menu cannot operate on a different exploration in the same tab. */
    const current = (): boolean => ownsView() && elastic.key === documentKey;
    const root = rootRef.current, file = elastic.file;
    const canvas = file && plugin.index.getVaultSearchPage(file.path, file);
    if (root && canvas) addNodeLinkCopyMenu(menu, plugin.nodeLinkClipboard, canvas, root.ownerDocument, translate,
      () => current() && root.isConnected && rootRef.current === root, rootRef);
    const entries = [
      ["view.elastic.new", "file-plus"], ["view.elastic.open", "folder-open"],
      ["view.elastic.text-card.add", "notebook-pen"],
      ["view.elastic.save", "save"], ["view.elastic.save-as", "copy-plus"], ["view.elastic.native", "external-link"],
      ["view.elastic.native.tighten-text", "minimize-2"],
    ] as const;
    for (const [id, icon] of entries) {
      if (id === "view.elastic.save" && !elastic.file) continue;
      if (id === "view.elastic.native.tighten-text" && !elastic.canTightenNativeTextLinks()) continue;
      menu.addItem(item => item.setTitle(translate(`actions.${id}`))
        .setIcon(icon).setDisabled(plugin.actionManager.check({id, source: "context-menu", surfaceId: actions.surfaceId}).state === "disabled")
        .onClick(() => {if (current()) runAction(id);}));
    }
    menu.addSeparator();
    const pinned = elastic.file && plugin.isElasticCanvasPinned(elastic.file.path);
    menu.addItem(item => item.setTitle(translate(pinned ? "elastic.unpinCanvas" : "elastic.pinCanvas"))
      .setIcon(pinned ? "pin-off" : "pin").setDisabled(!elastic.file).onClick(() => {if (current()) runAction("view.elastic.pin.toggle");}));
    menu.addItem(item => item.setTitle(translate("elastic.undo")).setIcon("undo-2")
      .setDisabled(plugin.actionManager.check({id: "view.elastic.undo", source: "context-menu", surfaceId: actions.surfaceId}).state === "disabled")
      .onClick(() => {if (current()) runAction("view.elastic.undo");}));
  };

  /** Shared renderer owns all pointer mechanics; the captured document owns only settled effects. */
  const elasticPort: ElasticGraphPort | undefined = elasticActive && elastic ? {
    documentKey: elastic.key, projection: elastic.projection, page: elastic.page, contentBounds: elastic.contentBounds,
    isAnchored: id => elastic.member(id)?.anchored === true,
    startMove: elastic.startMove, setMovementPending: elastic.setMovementPending, readOnly: readOnly || !elastic.isEditable(),
    isEditable: () => !documentSession.editMode.getSnapshot() && elastic.isEditable(),
    alwaysShowGates: elastic.alwaysShowGates, admit: elastic.admit, admitUrl: elastic.admitUrl, measurements: rows => elastic.setMeasurements(rows), labels: {
      exportHandle: translate("elastic.exportHandle"), expand: translate("elastic.expand"), collapse: translate("elastic.collapse"),
      expandRole: translate("elastic.expandRole"),
    },
    toggle: (id, role, options) => {void elastic.toggle(id, role,
      path => activateElasticSurvivor(path, options?.prepareAttentionRemoval), options?.loadMore, options?.accepts);},
    canvasMenu: appendElasticFileMenu,
    editingTextCard: readOnly ? undefined : elastic.editingTextCard, textEditorWritable: !readOnly && elastic.textEditorWritable, textSourcePath: elastic.file?.path,
    editTextCard: id => elastic.editTextCard(id), changeTextCard: (id, value) => elastic.changeTextCard(id, value),
    foldTextCard: (id, folded) => elastic.foldTextCard(id, folded), resizeTextCard: (id, bounds) => elastic.resizeTextCard(id, bounds),
    textCardMaximumSize: elastic.textCardMaximumSize,
    connectCards: (from, to, fromSide, toSide) => elastic.connect(from, to, fromSide, toSide),
    textCardMenu: (menu, id, current) => {
      const card = elastic.member(id);
      if (!card?.textCard) return;
      const enabled = elastic.isEditable();
      menu.addItem(item => item.setTitle(translate("elastic.editText")).setIcon("pencil").setDisabled(!enabled)
        .onClick(() => {if (current()) elastic.editTextCard(id);}));
      menu.addItem(item => item.setTitle(translate("actions.node.elastic.connect-local")).setIcon("link-2")
        .setDisabled(!enabled || elastic.visibleConnectableMembers().length < 2)
        .onClick(() => {if (current()) connectElasticLocal(id);}));
      menu.addItem(item => item.setTitle(translate("elastic.convertText")).setIcon("file-text").setDisabled(!enabled)
        .onClick(() => {
          const expected = elastic.member(id);
          if (!current() || !elastic.isEditable() || !expected?.textCard) return;
          const documentKey = elastic.key, connections = elastic.textCardConnections(id);
          const eligible = connections.flatMap(({edge, page}) => {
            const file = page && plugin.app.vault.getFileByPath(page.path);
            return page && file?.extension === "md" ? [{id: edge.id, label: edge.label ? `${page.path} · ${edge.label}` : page.path, target: page, file}] : [];
          });
          const ownsDocument = documentSession.plexView.capture();
          const valid = (): boolean => {
            if (!ownsDocument() || elastic.key !== documentKey || !elastic.isEditable() || elastic.member(id) !== expected) return false;
            const latest = elastic.textCardConnections(id);
            return latest.length === connections.length && latest.every(({edge}, index) => edge === connections[index].edge);
          };
          elastic.editTextCard(undefined);
          const dialog = new ConvertTextCardModal(plugin, expected.textCard.markdown, eligible, valid,
            (page, edges) => elastic.promoteTextCard(id, expected, page, edges), () => actionDialogs.current.delete(dialog));
          actionDialogs.current.add(dialog);
          dialog.open();
        }));
      menu.addItem(item => item.setTitle(translate(card.anchored ? "elastic.unanchor" : "elastic.anchor")).setIcon("anchor").setDisabled(!enabled)
        .onClick(() => {if (current()) elastic.anchor(id, !card.anchored);}));
      menu.addItem(item => item.setTitle(translate("elastic.remove")).setIcon("minus-circle").setDisabled(!enabled)
        .onClick(() => {if (current()) void elastic.remove(id, activateElasticSurvivor);}));
    },
    nodeMenu: (menu, node, current) => {
      const id = node.occurrenceId, member = id && elastic.member(id);
      if (!id || !member) return;
      menu.addSeparator();
      const target = {kind: "explicit", node: actionNodeRef(node.page), occurrenceId: id} as const;
      for (const [actionId, label, icon] of [
        ["node.elastic.anchor.toggle", member.anchored ? "elastic.unanchor" : "elastic.anchor", "anchor"],
        ["node.elastic.connect-local", "actions.node.elastic.connect-local", "link-2"],
        ["node.elastic.remove", "elastic.remove", "minus-circle"],
      ] as const) {
        const request = {id: actionId, source: "context-menu", surfaceId: actions.surfaceId, target} as const;
        menu.addItem(item => item.setTitle(translate(label)).setIcon(icon)
          .setDisabled(plugin.actionManager.check(request).state === "disabled")
          .onClick(() => {if (current()) void plugin.actionManager.dispatch(request);}));
      }
    },
    edgeMenu: appendElasticEdgeMenu,
  } : undefined;
  /** Save is shared by the canvas menu and configurable shortcuts. */
  const canSaveElastic = (): boolean => Boolean(!documentSession.editMode.getSnapshot() && elasticActive && elastic?.hasDocument && !elastic.busy && !elastic.locked && !elastic.readOnly);
  const appImplementations: SurfaceActionImplementations = {
    "node.activate": savedDestinationAction,
    "node.open-exploration": uiAction(/** Open the selected native Canvas through the existing desktop/phone destination owner. */ async context => {
      const file = actionPage(context)?.file;
      if (file?.extension.toLowerCase() === "canvas") await plugin.openElasticInKplex(file, hostLeaf);
    }, context => actionPage(context)?.file?.extension?.toLowerCase() === "canvas"),
    "node.new-elastic": uiAction(/** Use the captured node and the current device's supported destination. */ async context => {
      const target = actionPage(context);
      if (!target || target.transient) return;
      if (environment.device === "phone") await newElasticHere(target);
      else await plugin.openNewElasticFrom(target, hostLeaf);
    }, context => Boolean(actionPage(context))),
    "node.elastic.remove": uiAction(/** Remove only the accepted canvas occurrence and protect its native editor. */ async context => {
      const member = elasticActionMember(context);
      if (!member || !elastic) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      await elastic.remove(member.id, activateElasticSurvivor);
      return {status: "completed"};
    }, context => Boolean(elasticActionMember(context))),
    "node.elastic.anchor.toggle": uiAction(/** Anchoring stores movement intent independently of saved pins. */ context => {
      const member = elasticActionMember(context);
      if (!member || !elastic) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      elastic.anchor(member.id, !member.anchored);
      return {status: "completed"};
    }, context => Boolean(elasticActionMember(context))),
    "node.elastic.connect-local": uiAction(/** Choose a target without writing a semantic relationship to a note. */ context => {
      const member = elasticActionMember(context);
      return member ? connectElasticLocal(member.id) : {status: "unavailable", reasonKey: "actions.target-unavailable"};
    }, context => Boolean(elasticActionMember(context) && elastic && elastic.visibleConnectableMembers().length > 1)),
    "view.elastic.undo": uiAction(/** Undo only the current canvas's presentation edits, respecting its editor guard. */ async () => {
      if (elasticActive && elastic?.isEditable()) await elastic.undo(activateElasticSurvivor);
    }, () => Boolean(elasticActive && elastic?.isEditable() && elastic.hasUndo)),
    "view.elastic.new": uiAction(/** The command and canvas menu open the same explicit seed choice. */ () => promptNewElastic(), () => Boolean(page && elastic)),
    "view.elastic.text-card.add": uiAction(() => elastic?.addTextCard(), () => Boolean(elasticActive && elastic?.isEditable())),
    "view.elastic.open": uiAction(/** Choose a saved file in the invoking tab. */ () => pickElasticFile(), () => Boolean(elastic && !elastic.busy)),
    "view.elastic.save": uiAction(/** Graph-focus shortcuts share the explicit file save and conflict guards. */ async () => {await elastic?.save();}, canSaveElastic),
    "view.elastic.save-as": uiAction(/** A separate copy remains available while a native editor owns the original. */ async () => {await elastic?.save(true);},
      () => Boolean(elasticActive && elastic?.hasDocument && !elastic.busy)),
    "view.elastic.native": uiAction(/** Surrender the document's writer lease before handing it to native Canvas. */ () => elastic?.openNative(),
      () => Boolean(elasticActive && elastic?.hasDocument && !elastic.busy)),
    "view.elastic.native.tighten-text": uiAction(() => elastic?.openNative(true),
      () => Boolean(elasticActive && elastic?.canTightenNativeTextLinks())),
    "actions.open": uiAction(/** Show actions for this surface's captured context. */ () => openLocalActions(false)),
    "support.copy-cli-skill": uiAction(copyCliSkill),
    "view.sync.reveal-linked": uiAction(/** Resolve and show this canvas's current synchronization target. */ async () =>
      ({status: await plugin.showLinkedDocumentLeaf(hostLeaf) ? "completed" : "unavailable"}), () => plugin.hasDocumentSyncTarget(hostLeaf)),
    "keyboard.help": uiAction(/** Help derives from the effective catalog/preferences. */ () => openLocalActions(true)),
    "graph.focus": uiAction(/** Explicit focus never follows an unrelated native editor file. */ () => rootRef.current?.focus({ preventScroll: true })),
    "editor.focus": uiAction(/** Delegate to the exact native representation; a visible wrapper alone never proves that focus transferred. */ () => {
      const mount = rootRef.current?.querySelector<HTMLElement>(".kplex-central-editor-leaf-host");
      if (mount) return focusEmbeddedMarkdown(mount) ? undefined : { status: "unavailable", reasonKey: "actions.unavailable" };
      const frame = rootRef.current?.querySelector<HTMLElement>(".kplex-central-editor-content .kplex-embedded-web-frame");
      if (frame?.getClientRects().length) {
        frame.focus({ preventScroll: true });
        if (frame.ownerDocument.activeElement === frame) return;
      }
      return plugin.focusAssociatedEditor(hostLeaf) ? undefined : { status: "unavailable", reasonKey: "actions.unavailable" };
    }, /** No hidden editor creation is part of focus availability. */ () => Boolean(rootRef.current?.querySelector(".kplex-central-editor-content")) || plugin.hasAssociatedEditor(hostLeaf)),
    "search.focus": uiAction(/** Reveal the toolbar before requesting native search focus, without retargeting the center. */ () => {
      if (displayModes.getSnapshot().zen) displayModes.toggleZen();
      activateSearch();
    }),
    "find.focus": uiAction(/** Reveal Zen-hidden Find before requesting this Plex’s field focus. */ () => {
      if (displayModes.getSnapshot().zen) displayModes.toggleZen();
      setFindFocusRequest(value => value + 1);
    }),
    "history.back": uiAction(/** A native Canvas transition reports its guarded result through the same action. */ async () =>
      ({status: await goHistory(-1) ? "completed" : "cancelled"})),
    "history.forward": uiAction(/** Traverse the existing history cursor without acquiring missing files. */ async () =>
      ({status: await goHistory(1) ? "completed" : "cancelled"})),
    "history.open": uiAction(/** Include all saved history, beyond the footer's visible subset. */ () => openSavedPicker("history")),
    "pins.open": uiAction(/** Preserve saved order and unavailable rows in the complete searchable pins picker. */ () => openSavedPicker("pins")),
    "view.aliases.toggle": uiAction(/** Reuse the current toolbar's presentation-only mutation. */ () => toggleToolbarSetting("renderAlias")),
    "view.fullscreen.toggle": uiAction(/** Reveal the native group before fullscreen moves its content; the view retains Zen and overlay ownership. */ () => {
      plugin.restorePlexFoldBeforeReveal(hostLeaf);
      displayModes.toggleFullscreen();
    }, () => displayModes.fullscreenAvailable),
    "view.wander.start": uiAction(/** All start surfaces resume the same per-view session. */ () => wander.start(), () => Boolean(page && rootRef.current?.querySelector(".kplex-plex"))),
    "view.wander.stop": uiAction(/** Stop restores the immutable entry Zen state. */ () => wander.stop(), () => wander.getSnapshot().phase !== "stopped"),
    "view.zen.toggle": uiAction(/** Independent session chrome visibility never changes persisted settings. */ () => displayModes.toggleZen()),
    "view.depth.toggle": uiAction(/** Reuse the established projection depth setting outside document layouts. */ () => toggleExpandedView(), () => !elasticActive),
    "view.groups.toggle": uiAction(/** Grouping changes presentation without rebuilding semantics. */ () => toggleToolbarSetting("groupRelations"), () => !elasticActive),
    "view.connectors.toggle": uiAction(/** Camera and connector appearance remain presentation-only. */ () => toggleConnectorStyle()),
    "view.areas.toggle": uiAction(/** Only the current graph's real editable areas can enter this transient surface-local mode. */ () => setAreaSettingsMode(value => !value),
      () => Boolean(graphActionPorts.current?.canEditAreas?.())),
    "view.center-editor.toggle": uiAction(/** Existing embedded editor capability and cleanup remain graph-owned. */ () => setCentralNodeEditorEnabled(!centerMode.embedCentralNode)),
    "view.sync.choose": uiAction(/** Open the same keyboard-accessible native sync menu. */ () => showDocumentSyncMenu()),
    "view.sidecar.toggle": uiAction(/** Toggle this leaf's companion; captured modifier intent optionally folds the completed pair. */ context => page ? plugin.toggleSidecar(hostLeaf, page, context.request.id === "view.sidecar.toggle" && context.request.args?.maximize === true) : undefined,
      /** A URI cannot populate a web pane; an existing companion can still be closed. */ () => surface !== "sidepanel" && Boolean(page) && (!uriCenter || plugin.isSidecarOpen(hostLeaf))),
    "view.sidecar.attach-from-center": uiAction(/** Reuse the eligible adjacent pane and populate it from this center. */ () => plugin.attachAdjacentSidecar(hostLeaf, "to-leaf", page),
      /** Folder/tag/ghost centers and protocol actions cannot populate an ordinary document pane. */ () => Boolean(!uriCenter && (page?.file || page?.url) && plugin.getAdjacentSidecarCandidate(hostLeaf))),
    "view.sidecar.attach-from-pane": uiAction(/** Preserve the pane's content and reuse native follow's partial-index demand handover. */ async () => {
      const target = await plugin.attachAdjacentSidecar(hostLeaf, "to-plex");
      if (target?.file) observeDocumentFollow(target.file);
      else if (target) {
        const indexed = plugin.index.get(target.path);
        if (indexed) activate(indexed, true, false);
      }
    }, /** An empty pane has nothing to bring into the Plex. */ () => plugin.getAdjacentSidecarTarget(hostLeaf) !== null),
    "view.sidecar.detach": uiAction(/** Detach the existing companion without selecting a different native leaf. */ () => plugin.detachSidecar(hostLeaf), () => surface !== "sidepanel" && plugin.isSidecarOpen(hostLeaf)),
    "view.sidecar.position": uiAction(/** Explicit choices and keyboard menu share the same host move implementation. */ context => {
      if (context.request.id === "view.sidecar.position" && context.request.args?.position && page) return plugin.moveSidecar(hostLeaf, context.request.args.position, page);
      showSidecarMoveMenu();
      return;
    }, () => surface !== "sidepanel" && Boolean(page)),
    "view.elastic.pin.toggle": uiAction(/** Bookmark the saved Canvas document rather than its current note. */ async () => {
      const file = elasticActive ? elastic?.file : undefined;
      if (!file || !await plugin.toggleElasticCanvasPin(file)) return {status: "unavailable"};
      return {status: "completed"};
    }, /** Drafts acquire a pin target after the first successful save. */ () => Boolean(elasticActive && elastic?.file)),
  };
  for (const id of ["view.filters.open", "view.lens.choose", "view.sort.choose", "view.visibility.open"] as const) {
    appImplementations[id] = uiAction(openFilterControl, () => id !== "view.sort.choose" || !elasticActive);
  }
  for (const id of ["pin.toggle", "pin.add", "pin.remove"] as const) {
    appImplementations[id] = {
      availability: /** Pinning supports current materialized semantic nodes, without a graph scan. */ context => actionPage(context)
        ? { state: "enabled" } : { state: "disabled", reasonKey: "actions.target-unavailable" },
      execute: /** Add/remove are idempotent; stale remove requests cannot toggle a pin back on. */ async context => {
        const target = actionPage(context);
        if (!target) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
        const file = target.file, canvas = file?.extension?.toLowerCase() === "canvas";
        const pinned = canvas ? plugin.isElasticCanvasPinned(target.path) : plugin.isPinned(target.path);
        if (id === "pin.toggle" || id === "pin.add" && !pinned || id === "pin.remove" && pinned) {
          const view = documentSession.plexView.definition.id;
          if (canvas && file) await plugin.toggleElasticCanvasPin(file);
          else await plugin.togglePinned({kind: "node", path: target.path, view,
            ...(view === ELASTIC_VIEW_ID && elastic?.file && elastic.hasMember(target.path) ? {canvasPath: elastic.file.path} : {})});
        }
        forceRender(value => value + 1);
        return { status: "completed" };
      },
    };
  }
  for (const slot of [1, 2, 3, 4, 5, 6, 7, 8, 9] as const) {
    appImplementations[`pin.open-slot.${slot}`] = uiAction(/** Slot resolution precedes hydration filtering, so missing earlier entries do not shift meanings. */ () => {
      const row = plugin.readSavedPins()[slot - 1];if (row) activateSavedPin(row.id);
    }, /** Missing fixed slots stay unavailable; periodic slots can explain a missing destination. */ () => {
      const row = plugin.readSavedPins()[slot - 1];return !!row && (row.state === "ready" || !!row.period);
    });
  }
  const sidecarAvailable = surface !== "sidepanel";
  const sidecarPosition = sidecarAvailable ? plugin.getSidecarPosition(hostLeaf) : null;
  const sidecarOpen = Boolean(sidecarPosition);
  const sidecarEdgePosition = sidecarPosition ?? plugin.getDocumentSidecarPosition(hostLeaf);
  const adjacentSidecar = sidecarAvailable ? plugin.getAdjacentSidecarCandidate(hostLeaf) : null;
  const foldPlexIcon = sidecarEdgePosition === "left" ? "panel-right-close"
    : sidecarEdgePosition === "above" ? "panel-bottom-close"
      : sidecarEdgePosition === "below" ? "panel-top-close"
        : "panel-left-close";
  const closeSidecarIcon = sidecarEdgePosition === "left" ? "panel-left-close"
    : sidecarEdgePosition === "above" ? "panel-top-close"
      : sidecarEdgePosition === "below" ? "panel-bottom-close"
        : "panel-right-close";
  const openSidecarIcon = sidecarEdgePosition === "left" ? "panel-left-open"
    : sidecarEdgePosition === "above" ? "panel-top-open"
      : sidecarEdgePosition === "below" ? "panel-bottom-open"
        : "panel-right-open";
  const condensedBySidecar = sidecarAvailable && sidecarOpen && hostWidth > 0 && hostWidth <= plugin.settings.sidecarCondensedBreakpoint;
  const profileSurface: KplexViewSurface = condensedBySidecar ? "sidepanel" : surface;
  const baseViewSettings = useMemo(/** Retain the existing profile's identity across non-settings publications. */ () => plugin.getViewSettings(profileSurface), [plugin, profileSurface, renderRevision]);
  const basePaintSettings = useMemo(/** Only paint publication refreshes color-only inputs. */ () => plugin.getViewSettings(profileSurface), [plugin, profileSurface, renderRevision, paintRevision]);
  const viewSettings = useMemo(/** Local center mode changes layout only in its own leaf. */ () => centerViewSettings(baseViewSettings, centerMode), [baseViewSettings, centerMode]);
  const paintSettings = useMemo(/** Preserve inherited profile fields and paint-only ownership. */ () => centerViewSettings(basePaintSettings, centerMode), [basePaintSettings, centerMode]);
  const paintLenses = useMemo(/** Reuse compiled predicates while replacing only their already-sanitized style payloads. */ () => {
    const styles = new Map(plugin.settings.graphLenses.map(lens => [lens.id, lens.style]));
    return {...compiledGraphLenses, lenses: compiledGraphLenses.lenses.map(lens => ({...lens, style: styles.get(lens.id)}))};
  }, [plugin, compiledGraphLenses, paintRevision]);
  const actions = usePlexActions({ plugin, hostLeaf, readViewRevision: documentSession.plexView.getSnapshot, root: rootRef, convention: environment.keyConvention,
    center: page, graph: graphActionPorts, implementations: appImplementations, mounted: hasPage,
    onUserInteraction: /** Native commands/keyboard interactions pause before their accepted work. */ () => wander.pause(),
    readEscapeAction: /** Wander stops first; subsequent Escapes follow the existing display hierarchy. */ () => wander.getSnapshot().phase !== "stopped" ? "view.wander.stop" : displayModes.getSnapshot().zen ? "view.zen.toggle" : displayModes.getSnapshot().fullscreen ? "view.fullscreen.toggle" : null,
    historyBack: historyCursor > 0, historyForward: historyCursor < plugin.settings.navigationHistory.length - 1, onReady });
  /** Forward intentional toolbar/control actions with explicit owning surface. */
  const runAction = (id: ActionId): void => actions.dispatch({ id, source: "toolbar" });
  const supportButton = <ToolButton icon="bug" title={translate("support.reportTitle")} onClick={/** Invoke the owning clipboard writer directly before any action-dispatch await, including partial startup. */ event => plugin.reportBug(event.currentTarget, actions.surfaceId)} />;

  useLayoutEffect(/** Publish callbacks only after this App's metadata commits; reads never follow another leaf's focus. */ ()=>{
    const registry=plugin.publicCanvases;if(!registry)return;
    publicMetadataRevision.current=registry.nextRevision();
    const committedDocument=rootRef.current?.ownerDocument,committedRoot=documentSession.plexView.layoutRoot(nodeId(activePath));
    /** Native document incarnation and DOM ownership jointly fence asynchronous public actions. */
    const current=()=>!documentSession.disposed&&Boolean(rootRef.current?.isConnected)&&rootRef.current?.ownerDocument===committedDocument;
    publicPorts.current={current,
      summary:/** Camera-only commits and ordinary session changes share one monotonic API coordinate. */ ()=>({
        viewId:plexViewDefinition.id,attention:activePath,root:committedRoot,
        surface:rootRef.current?.ownerDocument!==window.document?'popout':surface==='sidepanel'?'sidebar':'main',
        visible:plugin.isKplexLeafVisible(hostLeaf),revision:Math.max(publicMetadataRevision.current,publicScene.current?.revision??0)}),
      snapshot:/** Existing session/configuration owners supply inert, bounded metadata beside the committed scene. */ ()=>{
        const frame=publicScene.current;if(!frame||!current()||documentSession.plexView.definition!==plexViewDefinition
          ||documentSession.plexView.getSnapshot()!==viewRevision||activePathRef.current!==activePath)return null;
        const scene=frame.read(),choices=viewContributions.choices(),choice=choices.find(/** Current contributed choice retains its stable preset identity. */ item=>Boolean(item.selected));
        const selected=choice?.options.find(/** Only the actually selected option becomes preset metadata. */ option=>option.id===choice.selected);
        const lenses:import('../application/publicApiContracts').PublicCanvasSnapshot['lenses'][number][]=[];
        let truncated=scene.truncated,scanned=0;
        for(const lens of graphLenses){if(++scanned>8192||lenses.length===128){truncated=true;break;}if(lens.enabled){if(lens.name.length>4096)truncated=true;lenses.push({id:lens.id,name:lens.name.slice(0,4096),mode:lens.mode,scope:lens.scope});}}
        if(plexFilter.value.length>4096)truncated=true;
        return {...scene,state:publicCanvasState(documentSession.plexView.state),preset:selected?{id:selected.id,label:canvasViewText(selected.label,translate)}:null,
          lenses,truncated,filters:{...scene.filters,quick:{field:plexFilter.field,operator:plexFilter.operator,value:plexFilter.value.slice(0,4096)}}};
      },
      exportMarkdown:/** The exact committed Mind Map publication owns capture and the shared formatter. */ subtree=>{
        const frame=publicScene.current;if(!frame||!current()||documentSession.plexView.definition!==plexViewDefinition
          ||documentSession.plexView.getSnapshot()!==viewRevision||activePathRef.current!==activePath)
          throw new PublicApiError('UNAVAILABLE','The committed canvas export is unavailable.');
        return frame.exportMarkdown(subtree);
      },
      inspectStyle:/** The mounted scene owns the selected renderer input and its captured trace. */ target=>{
        const frame=publicScene.current;if(!frame||!current()||documentSession.plexView.definition!==plexViewDefinition
          ||documentSession.plexView.getSnapshot()!==viewRevision||activePathRef.current!==activePath)
          throw new PublicApiError('UNAVAILABLE','The committed canvas appearance is unavailable.');
        return frame.inspectStyle(target);
      },
      navigate:/** Existing-file navigation joins the same save-before-reroot path as native File Explorer drops. */ async path=>{
        const file=plugin.app.vault.getFileByPath(path);
        if(!current()||!file)throw new PublicApiError('NOT_FOUND','The requested vault file is unavailable.');
        const target=plugin.index.getVaultSearchPage(path);
        if(!target||target.file!==file)throw new PublicApiError('UNAVAILABLE','The existing file is not available in the filename catalog.');
        if(!activate(target,true,true,'user',true))throw new PublicApiError('UNAVAILABLE','The captured canvas refused navigation.');
        const observed=publicPorts.current?.summary();return observed?.attention===path&&observed.root===path?'completed':'accepted';
      },
      selectView:/** The selected native session retains editor persistence, latest-request and retirement guards. */ async id=>{
        if(!current()||!documentSession.plexView.registry.has(id))throw new PublicApiError('INVALID_ARGUMENT','Unknown canvas view.');
        if(!await documentSession.plexView.requestSelection(id)||!current())throw new PublicApiError('UNAVAILABLE','The captured canvas refused the view change.');
        return publicPorts.current?.summary().viewId===id?'completed':'accepted';
      },
      selectPreset:/** A fresh contributed command preserves preset validation and this exact canvas's state owner. */ async id=>{
        if(!current())throw new PublicApiError('API_UNAVAILABLE','The canvas has retired.');
        const options=viewContributions.choices().flatMap(/** Contributions already enforce finite group/option bounds. */ choice=>choice.options)
          .filter(/** No guessed view ID, settings edit or global active preset is used. */ option=>option.id===id&&option.enabled);
        if(options.length!==1)throw new PublicApiError('INVALID_ARGUMENT','The preset is unavailable or ambiguous in this canvas.');
        const result=await options[0].command.run();
        if(result.status!=='completed'||!current())throw new PublicApiError('UNAVAILABLE','The captured canvas refused the preset change.');
        return publicPorts.current?.snapshot()?.preset?.id===id?'completed':'accepted';
      },
    };
  });
  useLayoutEffect(/** Register one lifetime, with fresh committed delegates; rerenders must not retire an accepted async action. */ ()=>{
    if(!plugin.publicCanvases)return;
    /** Retired or not-yet-committed metadata has no public native capability. */
    const ports=()=>{const value=publicPorts.current;if(!value)throw new PublicApiError('API_UNAVAILABLE','Canvas metadata is unavailable.');return value;};
    const release=plugin.publicCanvases.register(documentSession,{
      current:()=>Boolean(publicPorts.current?.current()),summary:()=>ports().summary(),snapshot:()=>ports().snapshot(),
      exportMarkdown:subtree=>{const exportMarkdown=ports().exportMarkdown;if(!exportMarkdown)throw new PublicApiError('UNSUPPORTED','Canvas Markdown export is unavailable.');return exportMarkdown(subtree);},
      inspectStyle:/** Keep inspection on the latest committed registration, including after popout migration. */ target=>{
        const inspectStyle=ports().inspectStyle;
        if(!inspectStyle)throw new PublicApiError('UNSUPPORTED','Canvas style inspection is unavailable.');
        return inspectStyle(target);
      },
      navigate:path=>ports().navigate(path),selectView:id=>ports().selectView(id),selectPreset:id=>ports().selectPreset(id),
    });
    return /** Cleanup cannot remove a replacement mount's registration or preserve native closures. */ ()=>{release();publicPorts.current=null;publicScene.current=null;};
  },[plugin,documentSession]);

  const savedNodeDrag = useRef<NodeLinkDragSource | null>(null);
  const savedNodePreview = useRef<HoverPreview | null>(null);
  const savedConnectionGates = useSavedConnectionGates({
    root: rootRef, translate, requireModifier: plugin.settings.gateTooltipRequiresAlt !== false,
    readPage: /** Only published saved nodes in a live, enabled graph can own a connector. */ path => {
      if (!hasPage || displayState.zen || !graphActionPorts.current?.beginSavedGateDrag || !plugin.isKplexLeafVisible(hostLeaf)) return;
      const target = plugin.index.get(path);
      if (!target || target.path !== path || target.transient || target.file && (target.file.path !== path || plugin.app.vault.getFileByPath(path) !== target.file)
        || target.isFolder && !graphFolder(plugin.app, target)) return;
      return target;
    },
    readCounts: /** Hover reads available count coverage without claiming index demand. */ target => plugin.index.gateStats(target, {requestProof: false}),
    readAnalytics: /** Saved gates describe published relationships independently of canvas lenses. */ (target, role, expectedCount) =>
      plugin.index.gateAnalytics(target, role, {expectedCount}),
    begin: /** The graph takes over pointer capture and commit, including for nodes outside its neighborhood. */ request => {
      savedNodePreview.current?.clear();
      return graphActionPorts.current?.beginSavedGateDrag?.(request) ?? false;
    },
  });
  useEffect(/** Saved lists share one document-owned hover lease, including a modifier pressed after entry. */ () => {
    const root = rootRef.current;if (!root) return;
    const preview = new HoverPreview();savedNodePreview.current = preview;
    const release = bindHoverPreview(root, preview);
    const releaseVisibility = plugin.subscribeKplexVisibility(/** Hidden tabs cannot retain hover affordances. */ () => {
      if (!plugin.isKplexLeafVisible(hostLeaf)) {preview.clear();savedConnectionGates.clear();}
    });
    return () => {releaseVisibility();release();if (savedNodePreview.current === preview) savedNodePreview.current = null;};
  }, [plugin, hostLeaf, savedConnectionGates.clear]);
  /** Only this still-current physical saved destination can open the native page preview. */
  const enterSavedNodePreview = (path: string | null, element: HTMLButtonElement, event: PointerEvent): void => {
    const target = path ? plugin.index.get(path) ?? plugin.index.getVaultSearchPage(path, plugin.app.vault.getFileByPath(path) ?? undefined) : null;
    const file = target?.file;if (!target || !file) return;
    savedNodePreview.current?.enter(element, event, /** Rename/deletion during a stationary hover retires its physical target. */ previewEvent => {
      if (element.isConnected && file.path === path && plugin.app.vault.getFileByPath(path) === file) plugin.triggerHoverPreview(target, element, previewEvent, page?.file?.path ?? "");
    });
  };
  /** Retire only this saved-list gesture; native dragend may already have released it. */
  const endSavedNodeDrag = (): void => {
    finishNodeLinkDrag(plugin.app, savedNodeDrag.current); savedNodeDrag.current = null;
  };
  useEffect(/** App teardown/window migration retires outbound saved links independently of graph readiness. */ () =>
    () => {finishNodeLinkDrag(plugin.app, savedNodeDrag.current); savedNodeDrag.current = null;plugin.nodeLinkClipboard?.retireOwner(rootRef);}, [plugin]);
  /** Use the graph's ordinary context actions even if the saved note is outside the visible neighborhood. */
  const savedNodeMenu = (path: string | null, event: MouseEvent<HTMLButtonElement>): void => {
    if (!path) return;
    const target = plugin.index.getVaultSearchPage(path, plugin.app.vault.getFileByPath(path) ?? undefined);
    if (!target) return;
    event.preventDefault();
    event.stopPropagation();
    const open = graphActionPorts.current?.openSavedNodeMenu;
    if (open) {open(target, event.clientX, event.clientY);return;}
    // History stays available while a graph is still mounting.
    const button = event.currentTarget, menu = new Menu();
    addNodeLinkCopyMenu(menu, plugin.nodeLinkClipboard, target, button.ownerDocument, translate, () => button.isConnected, rootRef);
    plugin.showKplexMenuAtMouseEvent(menu, event.nativeEvent, hostLeaf);
  };
  /** Export the exact cached saved destination through the same native adapter as canvas nodes. */
  const beginSavedNodeDrag = (path: string | null, label: string, event: ReactDragEvent<HTMLButtonElement>): void => {
    savedNodePreview.current?.clear();
    const target = path ? plugin.index.get(path) ?? plugin.index.getVaultSearchPage(path) : null;
    const root = rootRef.current, element = event.currentTarget, document = element.ownerDocument;
    if (!target || !root) {event.preventDefault(); return;}
    endSavedNodeDrag();
    const source = startNodeLinkDrag(plugin.app, target, event.nativeEvent, root, "center", label, page?.file?.path ?? "", {
      id: path ?? "",
      /** Retire this occurrence when its row/gesture/document changes; canonical link copies remain adapter-owned. */
      current: () => savedNodeDrag.current === source && rootRef.current === root && root.isConnected
        && element.isConnected && element.ownerDocument === document && root.ownerDocument === document,
    });
    savedNodeDrag.current = source;
    if (!source) event.preventDefault();
    else event.stopPropagation();
  };

  // History belongs to loaded settings, not semantic readiness. Preserve every saved slot on
  // both loading and graph surfaces; unresolved targets stay inert until their owner publishes.
  const historyBar = <footer className="kplex-history-bar">
    <span className="kplex-history-label">{translate("app.navigationHistory")}</span>
    <HorizontalDragScroll className="kplex-history-list" directionalLinks>
      {elasticActive && elastic?.hasDocument && !elastic.file && <button type="button" className="is-active" disabled aria-current="page">
        <ObsidianIcon name={SAVED_CANVAS_ICON} size={12} /><span className="kplex-history-text">{translate("elastic.untitled")}</span>
      </button>}
      {plugin.settings.navigationHistory.filter(entry => canIndexNodePath(plugin.app, typeof entry === "string" ? entry : entry.path)).slice(-14).reverse().map((entry, indexValue) => {
        if (isSavedCanvasDestination(entry)) {
          const file = plugin.app.vault.getFileByPath(entry.path), title = savedCanvasLabel(entry.path);
          const current = entry.path === activeCanvasPath && historyCanvas === file;
          return <TooltipButton key={`elastic-canvas:${entry.path}`} data-kplex-history-canvas={entry.path} data-kplex-history-path={entry.path}
            label={`${title}\n${entry.path}`} data-kplex-node-tooltip={nodeTooltipPath(entry.path)}
            aria-current={current ? "page" : undefined} disabled={!file} className={current ? "is-active" : ""}
            draggable={Boolean(file)} onContextMenu={event => savedNodeMenu(entry.path, event)}
            onDragStart={event => beginSavedNodeDrag(entry.path, title, event)} onDragEnd={endSavedNodeDrag}
            onPointerEnter={/** Saved documents expose gates only if already present as graph nodes. */ event => savedConnectionGates.enter(entry.path, event.currentTarget, event.nativeEvent)}
            onClick={/** Saved documents reopen with the same editor and draft guards as the Canvas file picker. */ () => {if (file) void openElasticFile(file);}}>
            <ObsidianIcon name={SAVED_CANVAS_ICON} size={12} /><span className="kplex-history-text">{title}</span>
          </TooltipButton>;
        }
        const path = typeof entry === "string" ? entry : entry.path;
        const item = plugin.index.get(path);
        const {label: title, icon, style, contrast} = item ? nodeListPresentation(item, plugin.index.titleFor(item), paintSettings) : {label: path, icon: "file-question"};
        return <TooltipButton key={`${path}:${indexValue}`} data-kplex-history-path={path} data-kplex-auto-contrast={contrast}
          label={`${title}\n${path}`} data-kplex-node-tooltip={nodeTooltipPath(path)} disabled={!item}
          className={path === activePath && !(activeCanvasPath && historyCanvas === elastic?.file) ? "is-active" : ""} style={style}
          draggable={Boolean(item && canDragNodeLink(item))}
          onContextMenu={event => savedNodeMenu(path, event)}
          onDragStart={/** Dragging a history destination never changes navigation history. */ event => beginSavedNodeDrag(path, title, event)} onDragEnd={endSavedNodeDrag}
          onPointerEnter={/** Share saved gates and the ordinary native hover preview. */ event => {
            savedConnectionGates.enter(path, event.currentTarget, event.nativeEvent);
            enterSavedNodePreview(path, event.currentTarget, event.nativeEvent);
          }} onPointerLeave={() => savedNodePreview.current?.clear()}
          onClick={/** Restore the saved view before activating its exact note. */ () => {if (item) void navigateSavedNode(entry);}}>
          <ObsidianIcon name={icon} size={12} /><span className="kplex-history-text">{title}</span>
        </TooltipButton>;
      })}
    </HorizontalDragScroll>
  </footer>;

  if (!page) return <div
    ref={rootRef}
    tabIndex={0}
    role="region"
    aria-labelledby={canvasNameId}
    className="kplex-app"
    data-floating-layer-boundary={environment.device === "desktop" ? undefined : ""}
    data-kplex-tooltip-scope
    onDragOver={handlePlexDragOver}
    onDrop={handlePlexDrop}
  >
    <span id={canvasNameId} className="kplex-accessible-name">{translate("view.displayName")}</span>
    <div className={`kplex-main-column${plugin.settings.wrapNodeLabels ? " is-two-line-history" : ""}`}>
      <div aria-hidden="true" />
      <div className="kplex-graph-area kplex-empty">
        <div className="kplex-index-status-empty">
          <IndexStatusIndicator
            status={indexStatus}
            available={graphAvailable}
            indicatorRef={indexStatusRef}
            open={indexStatusInfoOpen}
            onHoverStart={showIndexStatusOnHover}
            onHoverEnd={hideIndexStatusAfterHover}
            onToggle={openVaultStats}
          />
          <InfoBubble
            open={indexStatusInfoOpen}
            targetRef={indexStatusRef}
            message={indexStatusMessage}
            onDismiss={dismissIndexStatusInfo}
          />
        </div>
        <span>{translate("app.buildingIndex")}</span>
      </div>
      {!displayState.zen && historyBar}
    </div>
    {!displayState.zen && <div className="kplex-empty-support">{supportButton}</div>}
  </div>;

  const linkedLabel = plugin.getLinkedDocumentLeafLabel(hostLeaf);
  const syncMode = plugin.getDocumentSyncMode(hostLeaf);
  const syncTargetAvailable = plugin.hasDocumentSyncTarget(hostLeaf);
  const syncIcon = syncMode === "pinned" ? "pin" : syncMode === "recent" ? "link" : "unlink";
  const syncTitle = syncMode === "off"
    ? translate("app.syncStatusOff")
    : syncMode === "recent"
      ? (syncTargetAvailable ? translate("app.syncStatusRecent") : translate("app.syncStatusNoRecent"))
      : (syncTargetAvailable
        ? translate("app.syncStatusPinned", { suffix: linkedLabel ? ` · ${linkedLabel}` : "" })
        : translate("app.syncStatusPinnedUnavailable"));
  const pinnedPages: PinnedNodeRow[] = plugin.readSavedPins().map(/** Keep all canonical slots; only cached node styles are read. */ row => {
    const target = row.path && !row.canvas ? plugin.index.get(row.path) : undefined;
    const dragTarget = target ?? (row.state === "ready" && row.path ? plugin.index.getVaultSearchPage(row.path,
      row.canvas ? plugin.app.vault.getFileByPath(row.path) ?? undefined : undefined) : null);
    return {...savedPinPresentation(row, target, target ? plugin.index.titleFor(target) : undefined, paintSettings, translate, page.path, activeCanvasPath),
      draggable: row.state === "ready" && Boolean(dragTarget && canDragNodeLink(dragTarget))};
  });
  /** Surface feedback follows the existing writer; failed/cancelled moves never navigate. */
  const movePin = (move: SavedPinMove): void => {void plugin.movePinned(move).catch(/** Report failure without retrying stale intent. */ error => {
    console.error("K-Plex pin move failed", error);new Notice(translate("pins.saveFailed"));
  });};
  /** Native movement choices are reachable through pointer and keyboard handle activation. */
  const pinMoveMenu = (id: string, button: HTMLButtonElement): void => {
    const expected = pinnedPages.map(/** Native menu admission captures every canonical slot, including missing targets. */ row => row.id), index = expected.indexOf(id);if (index < 0) return;
    const current = captureSurfaceContinuation(/** Keep the captured App incarnation and owning document. */ () => rootRef.current,
      /** Native menus may borrow focus but cannot borrow a later graph/navigation generation. */ () => actions.readSnapshot(), {checkInteraction: false});
    const sourceDocument = button.ownerDocument;
    const menu = new Menu();
    for (const [label, before, disabled] of [["pins.moveLeft", expected[index - 1], index === 0],
      ["pins.moveRight", expected[index + 2] ?? null, index === expected.length - 1]] as const)
      menu.addItem(/** Commit the same captured identity/order as a pointer drop. */ item => item.setTitle(translate(label)).setDisabled(disabled)
        .onClick(/** Close/migration and another canvas's newer order both retire the old menu intent. */ () => {
          if (current() && button.isConnected && button.ownerDocument === sourceDocument) movePin({id, before: before ?? null, expected});
        }));
    const bounds = button.getBoundingClientRect();plugin.showKplexMenuAtPosition(menu, {x: bounds.left, y: bounds.bottom}, button.ownerDocument, hostLeaf);
  };



  /** The action-dispatched Sidecar menu shares fresh control anchoring without changing position choices. */
  const showSidecarMoveMenu = () => {
    const menu = new Menu();
    const options: Array<[SidecarPosition, string, string]> = [
      ["right", translate("position.right"), "panel-right"], ["left", translate("position.left"), "panel-left"], ["above", translate("position.above"), "panel-top"], ["below", translate("position.below"), "panel-bottom"],
    ];
    for (const [position, label, icon] of options) menu.addItem((item) => item
      .setTitle(label).setIcon(icon).setChecked(sidecarEdgePosition === position)
      .onClick(/** Position choices dispatch the same typed intent as a configured shortcut. */ () => actions.dispatch({ id: "view.sidecar.position", source: "context-menu", args: { position } })));
    showToolbarMenu(menu, sidecarMoveButtonRef);
  };

  void sidecarRevision; // subscription is a render trigger; all state is owned by the plugin.

  return <div
    ref={rootRef}
    className={`kplex-app kplex-surface-${surface}${condensedBySidecar ? " is-sidecar-condensed" : ""}${displayState.zen ? " is-zen" : ""}`}
    data-floating-layer-boundary={environment.device === "desktop" ? undefined : ""}
    data-kplex-tooltip-scope
    tabIndex={0}
    role="region"
    aria-labelledby={canvasNameId}
    onPointerDownCapture={handlePlexPointerDown}
    onWheelCapture={/** A real graph/editor wheel gesture pauses; playback widgets retain their own input. */ event => { if (!(event.target as Element).closest("[data-kplex-wander-control]")) wander.pause(); }}
    onDragStartCapture={/** External/graph drag input is user-owned even without node activation. */ () => wander.pause()}
    onContextMenuCapture={/** Opening native menus holds the current route. */ () => wander.pause()}
    onDragOver={handlePlexDragOver}
    onDrop={handlePlexDrop}
  >
    <span id={canvasNameId} className="kplex-accessible-name">{translate("view.displayName")}</span>
    <div className={`kplex-main-column${plugin.settings.wrapNodeLabels ? " is-two-line-history" : ""}`}>
      <div className="kplex-top-stack">
        <header className="kplex-topbar">
          <IndexStatusIndicator
            status={indexStatus}
            available={graphAvailable}
            indicatorRef={indexStatusRef}
            open={indexStatusInfoOpen}
            onHoverStart={showIndexStatusOnHover}
            onHoverEnd={hideIndexStatusAfterHover}
            onToggle={openVaultStats}
          />
          <InfoBubble
            open={showStartupIndexBubble && !indexStatus.upToDate && !indexStatusInfoOpen}
            targetRef={indexStatusRef}
            message={translate("index.incompleteBubble")}
            dismissLabel={translate("infoBubble.dismiss")}
            onDismiss={dismissStartupIndexBubble}
          />
          <InfoBubble
            open={indexStatusInfoOpen}
            targetRef={indexStatusRef}
            message={indexStatusMessage}
            onDismiss={dismissIndexStatusInfo}
          />
          <div className="kplex-brand"><ObsidianIcon name="brain-circuit" size={20} className="kplex-brand-mark" /><strong>{translate("view.displayName")}</strong></div>
          <ActionButton
            label={translate("toolbar.navigateBack")}
            icon={<ObsidianIcon name="arrow-big-left" size={17} />}
            onClick={() => runAction("history.back")}
            disabled={historyCursor <= 0}
          />
          <ActionButton
            label={translate("toolbar.navigateForward")}
            icon={<ObsidianIcon name="arrow-big-right" size={17} />}
            onClick={() => runAction("history.forward")}
            disabled={historyCursor >= plugin.settings.navigationHistory.length - 1}
          />
          <SearchBox
            graph={graphSearchRead}
            icon={<ObsidianIcon name="search" size={16} />}
            resultIcon={/** Explicit type facets choose the host's native Lucide icon. */ hit => <ObsidianIcon name={searchResultIconName(hit.node)} size={16} />}
            portalSelector=".kplex-app"
            appTopbarSelector=".kplex-topbar"
            revision={renderRevision}
            onActivate={/** Physical search remains usable during partial hydration; materialize only the selected current file. */ (id) => {
              const target = plugin.index.getVaultSearchPage(id);
              if (target) activate(target, true, true, "user", true);
            }}
            focusRequest={searchFocusRequest}
            placeholder={searchCopy.placeholder}
            ariaLabel={searchCopy.ariaLabel}
          />
          <PlexFilter
            plugin={plugin}
            styleEditRequest={styleLensRequest}
            viewSession={documentSession.plexView}
            viewContributions={viewContributions}
            index={plugin.index}
            center={page}
            revision={renderRevision}
            value={{ ...plexFilter, showCrossLinks: plugin.settings.showCrossLinks }}
            onChange={/** Persist cross-link changes separately from temporary filters; manual edits retire Find ownership. */ (next) => {
              if (next.showCrossLinks !== plugin.settings.showCrossLinks) void toggleToolbarSetting("showCrossLinks");
              setFindFilterOwner(null); setPlexFilter(next);
            }}
            lenses={plugin.settings.graphLenses} colorPalette={plugin.settings.colorPreferences.palette}
            onLensesChange={updateGraphLenses} onEditColor={editLensColor} onShareLens={shareGraphLens} appearance={lensAppearance} lensesReadOnly={plugin.settings.graphLensesColorFuture !== undefined || plugin.settings.appearanceThemesFuture !== undefined}
            layoutMode={filterLayoutMode}
            onLayoutModeChange={/** An explicit layout choice belongs to the filter panel. */ (mode) => {
              setFindFilterOwner(null); setFilterLayoutMode(mode);
            }}
            savedLensesReflow={plugin.settings.graphLensesReflow}
            onSavedLensesReflowChange={/** Saved lens layout survives view recreation and shares the normal settings writer. */ () => void toggleToolbarSetting("graphLensesReflow")}
            showSiblings={plugin.settings.renderSiblings}
            onShowSiblingsChange={(show) => void setSiblingVisibility(show)}
            visibility={{
              showAttachments: plugin.settings.showAttachments,
              ...captureAttachmentVisibility(plugin.settings),
              showVirtualNodes: plugin.settings.showVirtualNodes,
              showInferredNodes: plugin.settings.showInferredNodes,
              showPageNodes: plugin.settings.showPageNodes,
              showFolderNodes: plugin.settings.showFolderNodes,
              showTagNodes: plugin.settings.showTagNodes,
              showURLNodes: plugin.settings.showURLNodes,
            }}
            onVisibilityChange={(key) => void toggleToolbarSetting(key)}
            onVisibilitySet={/** Submit all invoking-section flags together without changing this canvas's temporary filters. */ async enabled => {
              await plugin.setContentVisibility(elasticActive ? "document" : "lenses", enabled);
            }}
            sortOrder={plugin.settings.nodeSortOrder}
            onSortOrderChange={(order) => void setNodeSortOrder(order)}
            translate={translate}
          />
          {elasticActive && elastic && <div className="kplex-elastic-document">
            <ActionButton label={translate("elastic.documentMenu")} icon={<ObsidianIcon name="waypoints" size={16} />}
              onClick={event => {
                const menu = new Menu();
                appendElasticFileMenu(menu);
                const anchor = toolbarMenuAnchor(rootRef.current, event.currentTarget);
                if (anchor) menu.showAtPosition(anchor.position, anchor.ownerDocument);
              }} />
            <strong>{elastic.file?.basename ?? translate("elastic.untitled")}</strong>
            {elastic.dirty && <span>{translate("elastic.dirty")}</span>}
            {elastic.busy && <span role="status">{translate("elastic.loading")}</span>}
            {elastic.locked && <span role="status">{translate("elastic.locked")}</span>}
            {elastic.nativeOpen && elastic.allowsParallel && !elastic.locked && <span role="status">{translate("elastic.parallelActive")}</span>}
            {elastic.readOnly && !elastic.locked && <span role="status">{translate("elastic.readOnly")}</span>}
            {elastic.hasUnsupported && <span role="status">{translate("elastic.partial")}</span>}
            {elastic.conflict && <button type="button" onClick={() => void elastic.promptConflict()}>{translate("elastic.conflict")}</button>}
            {elastic.pendingFollow && <button type="button" disabled={!elastic.isEditable()} onClick={() => {
              const file = elastic.pendingFollow;
              if (!file || plugin.app.vault.getFileByPath(file.path) !== file) return;
              const target = plugin.index.getVaultSearchPage(file.path, file);
              if (target) activate(target, true, true, "user", true);
            }}>{translate("elastic.followAdd")}</button>}
          </div>}
          <div className="kplex-top-actions is-compact">
            {supportButton}
            <button
              ref={syncMenuButtonRef}
              type="button"
              aria-haspopup="menu"
              data-kplex-menu-trigger="sync"
              className={`kplex-icon-button${syncMode !== "off" && syncTargetAvailable ? " is-on" : ""}`}
              aria-label={translate("app.syncActions", { status: syncTitle })}
              onClick={() => runAction("view.sync.choose")}
            ><ObsidianIcon name={syncIcon} size={17} /></button>
            <ToolButton
              icon="type"
              title={translate(plugin.settings.renderAlias ? "app.displayAliasesOn" : "app.displayAliasesOff")}
              on={plugin.settings.renderAlias}
              onClick={() => runAction("view.aliases.toggle")}
            />
            <span className="kplex-toolbar-divider" />
            <ToolButton icon={!elasticActive && plugin.settings.graphDepth === 2 ? "list-chevrons-down-up" : "list-chevrons-up-down"} title={translate(!elasticActive && plugin.settings.graphDepth === 2 ? "app.singleLevelView" : "app.expandedView")} on={!elasticActive && plugin.settings.graphDepth === 2} disabled={elasticActive} onClick={() => runAction("view.depth.toggle")} />
            <ToolButton icon="group" title={translate("actions.view.groups.toggle")} on={!elasticActive && plugin.settings.groupRelations} pressed={!elasticActive && plugin.settings.groupRelations} disabled={elasticActive} onClick={() => runAction("view.groups.toggle")} />
            {isGraphSplitCommandAvailable(environment) && <ToolButton icon="plus" title={[translate("actions.surface.new-tab"), toolbarShortcutHints("canvas", environment, translate)].filter(Boolean).join("\n")} onClick={/** Modified openings retain this surface's action and host ownership. */ event => {
              const request = canvasToolbarRequest(event, environment); if (request) actions.dispatch(request);
            }} />}
            <ToolButton icon="settings" title={[translate("app.settingsMenu"), toolbarShortcutHints("settings", environment, translate)].filter(Boolean).join("\n")} on={areaSettingsMode} onClick={showSettingsMenu} />
          </div>
        </header>

        {(pinnedPages.length > 0 || plugin.settings.showDailyCalendar) && <PinnedNodeBar rows={pinnedPages} translate={translate} onMove={movePin} onMenu={pinMoveMenu}
          onContextMenu={(row, event) => savedNodeMenu(row.path, event)}
          onDragStart={/** Saved bodies share history's exact native link and lifetime owner. */ (row, event) => beginSavedNodeDrag(row.path, row.label, event)} onDragEnd={endSavedNodeDrag}
          onHoverPreview={(row, element, event) => {
            if (row.available) savedConnectionGates.enter(row.path, element, event);
            if (!row.canvas) enterSavedNodePreview(row.path, element, event);
          }} onHoverEnd={() => savedNodePreview.current?.clear()}
          onCalendar={plugin.settings.showDailyCalendar ? /** The native date picker retains this canvas and its current day. */ () => plugin.openDailyNoteCalendar(hostLeaf, actions.surfaceId, page.path) : undefined}
          onActivate={activateSavedPin} onRemove={/** Bookmark removal works without preparing a missing destination. */ id => {void plugin.removePinnedEntry(id).catch(/** Keep write failures visible. */ error => {
            console.error("K-Plex pin removal failed", error);new Notice(translate("pins.saveFailed"));
          });}} />}
      </div>

      <main className="kplex-workspace">
        <section className="kplex-graph-area" data-kplex-tooltip-boundary>
          {ViewLabels && <ViewLabels translate={translate} configuration={readViewConfiguration(plexViewDefinition, plugin.settings.canvasViewSettings)} />}
          <PlexGraph canvasEditMode={documentSession.editMode} readOnly={readOnly} publicFrame={publicFrame} publicScene={plugin.publicCanvases?publicScene:undefined} viewDefinition={plexViewDefinition} viewSession={documentSession.plexView} viewContributions={viewContributions} viewRevision={viewRevision} sidecarOpen={sidecarOpen} plugin={plugin} index={plugin.index} settings={viewSettings} paintSettings={paintSettings} paintLenses={paintLenses} surface={profileSurface} hostLeaf={hostLeaf} predicate={plexFilterPredicate} lenses={compiledGraphLenses} filterLayoutMode={reflowFilteredScene && !elasticActive ? "reflow" : "keep"} predicateRevision={predicateRevision} showCrossLinks={plugin.settings.showCrossLinks} activePath={page.path} renderRevision={renderRevision} findFocusRequest={findFocusRequest} elastic={elasticPort}
          graphViewMenu={graphViewMenu}
            onEditStyleLens={/** A canvas source menu opens only this canvas's existing lens editor. */ id => setStyleLensRequest(previous => ({id, sequence: (previous?.sequence ?? 0) + 1}))}
            onExportBreadcrumbs={exportBreadcrumbs} hasBreadcrumbs={/** Read the native trail only when composing the menu. */ () => documentSession.footprints.length > 0}
            footprintsControl={<PlexFootprintsPanel trail={documentSession.footprints} translate={translate}
              readRow={/** Resolve visible references only; unavailable nodes never trigger acquisition or creation. */ visit => {
                const target = resolveActionPage(plugin.index, visit.node);
                return target ? {...nodeListPresentation(target, plugin.index.titleFor(target)), available: true}
                  : {label: visit.node.identity, icon: "circle-help", available: false};
              }} formatLink={/** Explicit clipboard projection uses current cached facets or the captured link; never acquire sources. */ visit => nodeMarkdownLink(visit.node, resolveActionPage(plugin.index, visit.node))}
              navigate={/** Normal activation preserves global history and records this repeated visit once. */ visit => {
                const target = resolveActionPage(plugin.index, visit.node);
                if (target && (target.path !== activePathRef.current || documentSession.plexView.definition.navigationEntry === "attention"
                  && documentSession.plexView.layoutRoot(nodeId(target.path)) !== target.path)) activate(target, true, true, "user", true);
              }} />}
          actionPorts={graphActionPorts} actionSurfaceId={actions.surfaceId} displayState={displayState} fullscreenAvailable={displayModes.fullscreenAvailable}
          semanticRevision={plugin.index.getSemanticRevision()} navigationOrigin={navigationOrigin} onSemanticDemandAcquired={acknowledgeDocumentDemandHandover} onActivate={/** Explicit destinations may reroot; occurrence attention and document synchronization retain their existing owners. */ (target, intent) => activate(target, true, true, "user", intent === "destination")} onWanderActivate={/** Explicit Wander origin survives asynchronous scene publications. */ target => activate(target, true, true, "wander")} onOpen={open} onOpenInSidecar={centerAndOpenSidecar} onCentralNodeEditorChange={setCentralNodeEditorEnabled} onPropertiesFileChange={updatePropertiesFile} onCentralNodeModeChange={rememberCentralNodeMarkdownMode} areaSettingsMode={areaSettingsMode} onAreaSettingsModeChange={setAreaSettingsMode}
          onApplyFindFilter={applyFindFilter} appliedFindFilterQuery={findFilterOwner?.query ?? null} onClearFindFilter={clearFindFilter} />
          {wanderState.phase !== "stopped" && <WanderControls state={wanderState} translate={translate}
            stopIcon={<ObsidianIcon name="x" size={17} />} playbackIcon={<ObsidianIcon name={wanderState.phase === "paused" ? "play" : "pause"} size={17} />} paceIcon={<ObsidianIcon name="timer" size={11} />}
            onStop={/** Stop is the same catalog operation as Escape/native actions. */ () => runAction("view.wander.stop")}
            onToggle={/** Playback controls never feed the auto-pause input path. */ () => wanderState.phase === "paused" ? wander.play() : wander.pause()}
            onSeconds={/** Pace affects the next cycle, not global animation speed. */ seconds => wander.setSeconds(seconds)} />}
        </section>
      </main>

      {sidecarAvailable && <div className={`kplex-sidecar-controls is-${sidecarEdgePosition}${sidecarOpen ? " is-open" : " is-closed"}`} aria-label={translate("app.sidecarControls")}>
        <button type="button" className="kplex-sidecar-primary" disabled={uriCenter && !sidecarOpen} aria-pressed={sidecarOpen} aria-label={sidecarOpen ? translate("app.closeSidecar") : translate("app.openSidecarAt", { position: physicalPositionLabel(sidecarEdgePosition, translate) })} onClick={/** Capture any modifier without changing ordinary toolbar/command toggle defaults. */ event => actions.dispatch({ id: "view.sidecar.toggle", source: "toolbar", args: { maximize: hasClickModifier(event) } })}><ObsidianIcon name={sidecarOpen ? closeSidecarIcon : openSidecarIcon} size={16} /></button>
        {adjacentSidecar && <SidecarAttachControls position={sidecarEdgePosition}
          toLeaf={Boolean(!uriCenter && (page?.file || page?.url))} toPlex={plugin.getAdjacentSidecarTarget(hostLeaf) !== null}
          toLeafLabel={translate("actions.view.sidecar.attach-from-center")} toPlexLabel={translate("actions.view.sidecar.attach-from-pane")}
          icon={/** Host supplies the installed Lucide icon renderer. */ name => <ObsidianIcon name={name} size={16} />}
          onToLeaf={/** All entry points share typed action availability and ownership. */ () => runAction("view.sidecar.attach-from-center")}
          onToPlex={/** Reverse flow keeps the exact initiating surface. */ () => runAction("view.sidecar.attach-from-pane")} />}
        {sidecarOpen && <>
          <button type="button" aria-label={translate("app.foldForSidecar")} onClick={/** Explicit surface dispatch reaches the graph-independent host fold owner. */ () => runAction("view.sidecar.collapse-plex")}><ObsidianIcon name={foldPlexIcon} size={15} /></button>
          <button ref={sidecarMoveButtonRef} type="button" aria-haspopup="menu" data-kplex-menu-trigger="sidecar-position" aria-label={translate("app.moveSidecar")} onClick={() => runAction("view.sidecar.position")}><ObsidianIcon name="move" size={15} /></button>
          <button aria-label={translate("app.detachSidecar")} onClick={() => runAction("view.sidecar.detach")}><ObsidianIcon name="unlink" size={15} /></button>
        </>}
      </div>}

      {historyBar}
    </div>
    {savedConnectionGates.layer}
  </div>;
}
