/**
 * The viewport hint strip follows live preferences, accepted gestures and rendered occurrences
 * independently of the scene's optional modifier-gated highlighting.
 * Visible recovery inputs belong to this canvas's attention, root, hierarchy and editor scopes.
 * Native editor buttons share captured maximize intent and file eligibility. Document clipping
 * leaves recovery chrome independent; the open document/root supplies this canvas's Properties target.
 * Central Markdown outlines use the definition's explicit attention/root source, independent
 * from branch disclosure and other editor documents. The existing section owner loads only
 * explicit requests, fences rerooted reads and shares measurement, tree drawing and actions.
 * Host-bound Plex scene composition, shared captured center-arrival motion and finite Wander navigation ports, layout and relationship interactions. Semantic resolution stays index/core-owned; UI labels and on-demand evidence hints use the injected translator. Navigation fits keep the central node centered and follow late geometry until manual camera input; publication and ordinary pane resizing preserve manual intent. Sidecar open/close transitions explicitly reframe the current viewport after native layout settles, with pending work retired by input, navigation or unmount. View-owned display transitions retain camera coordinates and scene settings. Device typography stages scalar live preferences and persists after input settles; unmount flushes storage without replaying stale overrides. Area-height gestures own viewport pointer capture and persist existing presentation settings on completion or interruption. History and pinned drag targets share composer eligibility; external file drops follow the rendered area's semantic role. Theme-native area previews follow the existing drop action without intercepting capture or moving the dragged thought. Visible rows retain finite cache-only presentation demand; hidden surfaces and effect teardown release it. Geometry defers gate/count queries until a row intersects the displayed viewport, including partially clipped rows. Ordinary unfiltered scenes project cross-links for clipped visible rows; filtered and section scenes retain their established edge/count policy. Scene-local React keys capture paths before canonical pages can mutate during rename; semantic pages and actions retain their live identity. Normal-mode keyboard and exact-phrase typing selection are view-local; the displayed occurrence projection supplies all candidates and the shared selection owner reveals them without changing the center, filters or native search. Host methods own activation/rename/creation. Filtered badge numerators use revision-scoped semantic endpoint membership independently of connector routing and viewport clipping. Pane-fit native layout controls own local touch containment and bounded scrolling without changing preferences or browser range behavior. Accessible layout-wrapper hints use the shell's shared tooltip owner; inputs retain concise accessible names.
 * Hierarchy Find selects and reveals exact occurrences without activating attention or opening an editor.
 * Registered view layout rails share the native Settings queued writer and measured layout pipeline;
 * Daily journal gap links share this captured node menu across every registered canvas layout.
 * they preserve camera intent and editor instances without acquiring semantic sources.
 * Visual resolution and metadata refreshes retain the index consent epoch; teardown and revocation
 * reject late publication. Hover enlargement uses the same already-guarded image element.
 * Connector Hidden actions share the plugin writer; this surface owns their pending confirmation
 * dialogs and retires approval when its graph generation or owning window is released. Disabled
 * Hidden menu entries remain available for explicit first-field setup when configuration is absent.
 * Evidence hints distinguish literal property references from descriptive source-kind labels;
 * shared localization metadata owns reference quoting. Optional Compass paint shares the camera frame
 * and exact center-animation lifetime, owns no input target, and never rebuilds graph geometry.
 * Draft connectors measure their captured visible gate occurrence, including overflow transforms;
 * sibling body drops add a center relation without rewriting their shared-parent evidence.
 * Desktop thought bodies and expanded descendants export native Obsidian links; only regular
 * scene occurrences hold same-view relink authority. Touch and gates retain pointer ownership.
 * Explicit primary-modifier placeholder opening delegates folder choice to the native creation owner.
 * Central-editor corner clicks share modifier expansion; expanded mini rows use the same path
 * tooltip as full canvas nodes and keep a separate accessible name.
 * Startup recovery remains eligible across visibility changes until its current check completes.
 * Committed-link notices reuse this surface's live visibility rules without admitting index work.
 * Opt-in rooted hierarchies retain root/attention/editor intent separately, reconcile finite frontier
 * leases after scene admission and share exact ancestor filtering and catalog-backed branch actions.
 * Their first current local preparation may fit once; manual/restored cameras and live editors win.
 * File-location menu actions share captured action targets and delegate to guarded native APIs.
 * Markdown and PNG export detach only the committed presentation; their dialogs own no graph reader.
 * File and folder Open menus share native reveal capabilities; captured folder incarnations cannot transfer to a same-path replacement.
 */
import { wheelCamera } from "./components/wheelCamera";
import {trackpadPinchSensitivity} from "../core/plex/trackpadNavigation";
import {canDisplayNodeImage, NODE_THUMBNAIL_SIZE, nodeThumbnailSize} from "../core/plex/nodeImagePolicy";
import {youtubeThumbnailLoader} from "../adapters/obsidian/youtubeThumbnails";
import {editorOverlayClip, editorOverlayFrame} from "./editorOverlayFrame";
import {edgeViewportClip, edgeViewportEndpoints, revealRowScrollTop, editorToolbarInsets} from "./plexViews/areaVisibility";
import {thoughtConnectorPoints, thoughtCornerRadius} from "./plexViews/nodeConnections";
import {nodeLabelFontSize} from "../core/plex/nodeGeometry";
import {ontologyConfiguration} from "../core/contracts/ontologyConfiguration";
import {hasDirectionalCaption,directionalRelationCaption,relationLabel} from "../core/plex/directionalRelationCaption";
import { canDefineConnection, connectionActionAllowed, tagMembershipPair } from "./structuralConnectionActions";
import { graphTagValue } from "../adapters/obsidian/tagMembership";
import {exactTagStyleKey} from "../core/contracts/tagStyle";
import { structuralDropKind, structuralAreaDrop, tagHierarchyDrop } from "./StructuralNodeDropActions";
import { isNoteTypeTagConnection } from "../core/graph/presentation";
import { DEFAULT_RENDERED_LINK_WIDTH, nodeStyleLayers, linkStyleLayers } from "../index/style";
import {addElementStyleMenu, addElementStyleActions} from "./ElementStyleMenu";
import type {ElementStyleSource} from "../core/contracts/styleSource";
import type {PublicCanvasStyle, PublicStyleTarget} from "../application/publicApiContracts";
import {captureStyleLenses, PublicNodeStyleFrame, publicStyleLink, summarizePublicStyle} from "./publicCanvasStyle";
import { subscribeAppearanceSources } from "../adapters/obsidian/colorChanges";
import {HoverHighlight, bindHoverHighlight} from "./components/hoverHighlight";
import {HoverPreview, bindHoverPreview} from "./components/hoverPreview";
import {COMPASS_DIRECTIONS, COMPASS_COLOR_VARIABLES, COMPASS_SEMANTIC_SLOTS, compassIntensity} from "../core/plex/colorPreferences";
import {colorValueCss, semanticColorCss} from "../adapters/obsidian/colorPresentation";
import type {MotionPose} from "./components/motionPose";
import { ColorScope } from "../adapters/obsidian/colorScope";
import {NodeTextContrastScope, nodeTextPaint} from "./nodeTextContrast";
import {centerRelationCounts} from "../core/contracts/centerRecovery";
import {startCenterWatchdog} from "./components/centerWatchdog";
import { appearanceColorReferences, STYLE_SETTINGS_KEYS } from "../core/contracts/appearance";
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type DragEvent, type MouseEvent, type PointerEvent, type RefObject, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { nodeTooltipPath } from "./nodeTooltipPath";
import { createPlexContextMenu } from "./plexContextMenu";
import {appendGraphViewMenus, type GraphViewMenu} from "./graphViewMenu";
import {autoLensCatalog, matchesAutoLensOntology} from "../lens/AutoLens";
import {createAutoLensTagReader} from "../adapters/obsidian/autoLensTags";
import { CameraMotion } from "./components/CameraMotion";
import { ColorSourceModal } from "./ColorSourceModal";
import { Keymap, Menu, Notice, Platform, type TFile, type WorkspaceLeaf } from "obsidian";
import { addNativeSubmenu } from "../adapters/obsidian/nativeSubmenu";
import {addNodeLinkCopyMenu} from "../adapters/obsidian/nodeLinkClipboard";
import { getDraggedFile, getDraggedFolder } from "../adapters/obsidian/fileExplorerDrag";
import { graphFolder } from "../adapters/obsidian/graphFolder";
import { prepareNativeMove, preparePhysicalMoves } from "../adapters/obsidian/physicalNodeMove";
import {readCanvasGroupDrag, startCanvasGroupDrag} from "../adapters/obsidian/canvasGroupDrag";
import { canDragCanvasNode, draggedGraphPage, draggedHttpUrl, finishNodeLinkDrag, isNodeLinkDragCurrent, nodeLinkDragSource, readFolderDropSource, startNodeLinkDrag, type NodeLinkDragRelationship, type NodeLinkDragSource } from "../adapters/obsidian/nodeLinkDrag";
import { urlEmbed, youtubeEmbed } from "./features/urlEmbed";
import { isWebViewerAvailable } from "../adapters/obsidian/externalUrl";
import {isObsidianUri} from "../adapters/obsidian/urlIdentity";
import type KplexPlugin from "../main";
import type { KplexDisplayModeState } from "./KplexDisplayModes";
import type { GraphIndex } from "../index/GraphIndex";
import type { KplexLayoutProfile, KplexSettings, KplexViewSurface, SidecarMarkdownMode } from "../settings";
import type { GateRole, GateSide, GraphPage, Neighbour, Neighborhood, NodeStyle, NodeVisual, PositionedEdge, PositionedNode, Role, RelationshipRole, } from "../types";
import { LinkDirection, RelationType } from "../types";
import {connectorGatePoint, edgeGeometry} from "../core/plex/connectorGeometry";
import {PlexArrowMarkers, PlexConnectorLabel, PlexConnectorStroke, plexMarker} from "./features/PlexPaint";
import { alphaHexToCss, canvasNodeIcons, extraCanvasTagIconWidth, resolveLinkStyle, resolveNodeStyle, currentNodeColorStyle, nodePaint, nodePaintFallbacks, withNodeLensPaint, NATIVE_CANVAS_FILL, NATIVE_LINK_STROKE, NATIVE_LINK_TEXT, NATIVE_LINK_LABEL_FILL } from "../index/style";
import { TYPOGRAPHY_FIELDS, TYPOGRAPHY_LIMITS, type TypographyValues } from "../core/plex/typographyPreferences";
import { appendVisibleCrossLinks, presentationPage, projectNodeCounts, scrollZoneForRole, rowIntersectsViewport, effectiveLabelLimit, expandedMiniLayout, horizontalDensity, gateDiameter, siblingScale, withAreaHeightOverrides, type CenterNodeSize, type ZoneViewport, type ZoneAreaBounds } from "./layout";
import { LayoutSlider } from "./components/LayoutSlider";
import {appendOccurrenceCrossLinks} from "./plexViews/crossLinks";
import { centeredViewportFit, restoredViewportCamera, sameFitCamera, zoomedViewportCamera, type FitCamera } from "./components/viewportFit";
import { projectFilteredGateCounts } from "./filteredGateCounts";
import { LayoutControls } from "./components/LayoutControls";
import {readViewConfiguration, readViewConfigurationAt} from "../core/plex/views/configuration";
import {boundedViewColors} from "../core/plex/views/decorations";
import {canvasViewText} from "./plexViews/labels";
import {plexAreaDropMeaning} from "../core/plex/views/dropTargets";
import {plexSectionDocument} from "../core/plex/views/sections";
import {focusEmbeddedMarkdown} from "../adapters/obsidian/embeddedMarkdownFocus";
import {areaContains, areaShapePath, transformAreaShape} from "../core/contracts/areaGeometry";
import type {CanvasViewContributionController} from "./plexViews/CanvasViewContributionController";
import type {CanvasViewLayoutControl} from "./plexViews/contributionContracts";
import {CanvasViewLayoutControls} from "./plexViews/CanvasViewLayoutControls";
import {CanvasViewHeading} from "./plexViews/CanvasViewHeading";
import { LayoutCheckbox } from "./components/LayoutCheckbox";
import { lateralArrangementSurface } from "./viewProfile";
import { centerArrivalFrames, type MotionRect } from "./components/centerArrival";
import type { WanderDestination, WanderScene } from "../application/WanderController";
import { ElementMotion } from "./components/ElementMotion";
import { ResizableAreaFrame } from "./components/ResizableAreaFrame";
import { ThoughtNode, type ConnectionDragState } from "./ThoughtNode";
import {linkedNodeHidden} from "./linkedNodeVisibility";
import {nodeId, type NodeId} from "../core/graph/model";
import {useHierarchyDemand} from "./plexViews/useHierarchyDemand";
import {hierarchyReferenceAncestor} from "../core/plex/views/hierarchy";
import {hierarchyPathClosure} from "../core/plex/views/hierarchy";
import type {AreaId as ScrollZone, PlexViewDefinition, PlexBranchAction} from "../core/plex/views/contracts";
import type {PlexViewSession} from "../application/PlexViewSession";
import {classicViewDefinition, classicPorts} from "../core/plex/views/classic/definition";
import {classicFlipped} from "../core/plex/views/classic/configuration";
import {sourceGateRole, gateCreationRole, gateGroupRole} from "./features/gateRelationshipIntent";
import {externalFilesPayload} from "../adapters/obsidian/externalFileImport";
import {plexViewContributionFor} from "./plexViews/contributions";
import {reflowArea} from "./plexViews/reflowArea";
import {prepareViewScene, plexViewRead, attentionFallbackScene} from "./plexViews/prepareScene";
import {occurrenceEditorTarget, resolveOccurrenceEditorPage, restoreOccurrenceEditorTarget} from "./plexViews/occurrenceEditors";
import {occurrenceKey, edgeOccurrence, edgePhysicalOccurrence, semanticSceneEdge, semanticEdgeForTarget, type HostPlexScene, type SceneViewport} from "./plexViews/scene";
import {createPlexSectionViewContext} from "./plexViews/sections";
import {viewLabel} from "./plexViews/labels";
import {ViewDecorations, viewDecorationCounts} from "./plexViews/ViewDecorations";
import {createLegacyPropertyProvider} from "../adapters/obsidian/predicateContracts";
import {nodePropertyReader} from "../adapters/obsidian/nodeProperties";
import {nodePropertyFontSize} from "../core/plex/nodeProperties";
import {useNodePropertyMeasurement} from "./plexViews/useNodePropertyMeasurement";
import { DropAreaPreview } from "./components/DropAreaPreview";
import { DoubleTapGesture } from "./components/DoubleTapGesture";
import { ObsidianIcon } from "./ObsidianIcon";
import { CentralNodeEditor } from "./CentralNodeEditor";
import { PlexFind, matchesFindNode, matchesOntologyFind } from "./features/PlexFind";
import { RelationshipExplanationModal } from "./RelationshipExplanationModal";
import { RenameNoteModal } from "./RenameNoteModal";
import { captureFolderRename } from "../adapters/obsidian/renameNote";
import {classicExpandedChildren} from "../core/plex/views/classic/projection";
import { buildCentralSectionExpansion, canExpandCentralSections, projectCentralSectionExpansion, type CentralSectionExpansion } from "../index/SectionExpansion";
import { GraphPredicateEngine, type CompiledGraphPredicate, type GraphPredicateEdgeContext } from "../lens/GraphPredicate";
import { graphLensEdgeStyle, graphLensNodeStyle, graphLensStyleSources, matchesGraphLenses, type CompiledGraphLensSet } from "../lens/GraphLens";
import type { Translator, PlainTranslationKey } from "../lang";
import { usePlexKeyboardNavigation, type PlexKeyboardNode } from "./usePlexKeyboardNavigation";
import { usePlexTypeSelection } from "./usePlexTypeSelection";
import { PlexTypeSelectionStatus } from "./features/PlexTypeSelectionStatus";
import { type ActionContext, type ActionImplementation } from "../application/ActionManager";
import type {PlexEditorBinding} from "../application/PlexEditorBindings";
import { ACTION_DIRECTIONS, type ActionId, type ActionOutcome, type ActionRequest, type NodeRef } from "../core/plex/actions";
import { actionNodeRef, resolveActionPage } from "../adapters/obsidian/actionNode";
import { acceptPlexKeyEvent } from "./actionKeyboardOwnership";
import { compileActionBindings } from "../core/plex/actionPreferences";
import { formatActionBinding } from "./actionPresentation";
import { readObsidianPresentationEnvironment } from "../adapters/obsidian/presentationEnvironment";
import { fileRevealMenuState, nativeRevealTarget, revealFile } from "../adapters/obsidian/fileReveal";
import {exportRelationshipOntology} from "../core/plex/relationshipOntology";
import type {MarkdownOntology} from "../core/plex/export/mindMapMarkdown";
import {captureMindMapMarkdown} from "./export/captureMindMapMarkdown";
import {exportMindMapMarkdown, MIND_MAP_MARKDOWN_LIMITS} from '../core/plex/export/mindMapMarkdown';
import {PublicApiError} from '../application/publicApiContracts';
import {MindMapMarkdownModal} from "./export/MindMapMarkdownModal";
import {CanvasImageExportModal} from "./export/CanvasImageExportModal";
import { surfaceAction } from "./surfaceActionImplementation";
import {translateActionText} from "./actionPresentation";
import { SavedRelationshipPendingError } from "../adapters/obsidian/relationshipMetadataWrite";
import { captureSurfaceContinuation } from "./surfaceContinuation";
import type { CanvasEditMode } from "../application/CanvasEditMode";
import { ActionTargetPicker, type ActionPickerItem, type ActionPickerEvent } from "./ActionTargetPicker";
import type { GraphActionPorts, SavedGateDragRequest, SurfaceActionImplementations } from "./usePlexActions";
import {readPublicCanvasScene, publicCanvasSelection, type PublicScenePublication} from './publicCanvasScene';
import {attachmentVisibilitySignature} from "../core/plex/attachmentVisibility";
import {PlexCanvasHints, type CanvasDropTip, type CanvasHintEvents} from "./PlexCanvasHints";
import { hasClickModifier, matchesSourceModifier } from "./components/modifierClick";
import type {ElasticGraphPort, PlexSpatialMove} from "./plexViews/elastic/graphPort";
import {ElasticTextCardView} from "./plexViews/elastic/TextCard";
import type {ElasticMovementDepth} from "../core/plex/views/elastic/document";
import {preparePlexSpatialPreview, type PlexSpatialPreview} from "./plexSpatialPreview";
import type {ViewRect} from "../core/plex/views/contracts";

type Point = { x: number; y: number };
type HoverState =
  | { kind: "node"; path: string }
  | { kind: "gate"; path: string; gate: GateSide }
  | { kind: "edge"; id: string }
  | null;

type EdgeHoverTooltip = {
  edgeId: string;
  left: number;
  top: number;
  text: string;
} | null;

type EdgeGates = { source: GateSide; target: GateSide };
type ConnectDrag = {
  originPath: string;
  originOccurrenceId?: string;
  documentKey?: string;
  localText?: boolean;
  sourceGateElement: HTMLElement;
  savedSource?: {current: () => boolean; release: () => void};
  gate: GateSide;
  semanticRole?: GateRole;
  pointerId: number;
  current: Point;
  startClientX: number;
  startClientY: number;
  moved: boolean;
};
type NodeDrag = {
  path: string;
  occurrenceId?: string;
  pointerId: number;
  offsetX: number;
  offsetY: number;
  startClientX: number;
  startClientY: number;
  x: number;
  y: number;
  moved: boolean;
};

/** Own the threshold, captured connection depth, and one temporary preview for a body press. */
type SpatialPointer = {
  node: PositionedNode;
  root: HTMLDivElement;
  owner: Window;
  pointerId: number;
  touch: boolean;
  start: Point;
  scale: number;
  depth: ElasticMovementDepth;
  selected?: ReadonlySet<string>;
  documentKey: string;
  hold: number | null;
  moved: boolean;
  plan: PlexSpatialMove | null;
  preview: PlexSpatialPreview | null;
};

type AreaHoverState = { zone: ScrollZone; edgeActive: boolean; axis?: "height" | "width" } | null;
type AreaHeightKey = "parentMaxHeight" | "childMaxHeight" | "friendMaxHeight" | "siblingMaxHeight";
type AreaHeightControl = {kind: "classic"; key: AreaHeightKey; min: number; max: number}
  | {kind: "view"; key: string; min: number; max: number};
type AreaResizeDrag = {
  zone: ScrollZone;
  /** Capture the declared physical edge; opaque view area IDs carry no direction semantics. */
  edge: "top" | "bottom" | "left" | "right";
  axis: "height" | "width";
  pointerId: number;
  startClient: number;
  startSize: number;
  startScale: number;
  changed: boolean;
};

type ScrollValues = Record<ScrollZone, number>;
type ZoneBooleanMap = Partial<Record<ScrollZone, boolean>>;
type ZoneStringMap = Partial<Record<ScrollZone, string>>;

const AREA_RESIZE_EDGE_PX = 7;
const AREA_TOUCH_RESIZE_EDGE_PX = 22;
const EMPTY_SCROLLS: ScrollValues = {};
const MAX_ZOOM = 3;
const IOS_MAX_ZOOM = 1.85;
const TOUCH_GATE_LONG_PRESS_MS = 420;
const NODE_RELINK_MIN_DRAG_PX = 36;
const CENTRAL_EDITOR_IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "gif", "webp", "svg", "avif", "bmp", "heic", "heif"]);
// Native media formats: https://obsidian.md/help/file-formats . The native leaf owns decoding/playback.
const CENTRAL_EDITOR_MEDIA_EXTENSIONS = new Set(["mkv", "mov", "mp4", "ogv", "webm", "flac", "m4a", "mp3", "ogg", "wav", "3gp"]);

/** Keep embedded-center expansion bounded to native views requested by the feature set. */
function supportsCentralEditorFile(page: GraphPage | undefined): boolean {
  const extension = page?.file?.extension.toLocaleLowerCase();
  return extension === "md"
    || extension === "pdf"
    || extension === "canvas"
    || extension === "excalidraw"
    || Boolean(extension && (CENTRAL_EDITOR_IMAGE_EXTENSIONS.has(extension) || CENTRAL_EDITOR_MEDIA_EXTENSIONS.has(extension)));
}

const NODE_RELINK_HYSTERESIS_PX = 48;
const gateKey = (path: string, gate: GateSide) => `${path}::${gate}`;

const EVIDENCE_ROLE_LABEL: Record<string, PlainTranslationKey> = {
  parent: "role.parent",
  child: "role.child",
  left: "role.friend",
  right: "role.challenger",
  previous: "role.previous",
  next: "role.next",
  hidden: "role.hidden",
};
const GROUP_SELECTION_ROLES = [
  ["child", "graph.zoneChildren"], ["parent", "graph.zoneParents"], ["left", "selection.friends"],
  ["right", "selection.challengers"], ["next", "role.next"], ["previous", "role.previous"],
  ["sibling", "graph.zoneSiblings"],
] as const satisfies readonly (readonly [Role, PlainTranslationKey])[];
const EMPTY_GROUP: ReadonlySet<string> = new Set();
const EVIDENCE_SOURCE_LABEL: Record<string, PlainTranslationKey> = {
  "obsidian-link": "graph.sourceResolvedLink",
  "unresolved-link": "graph.sourceUnresolvedLink",
  "frontmatter-ontology": "graph.sourceDocumentProperty",
  "inline-ontology": "graph.sourceBodyProperty",
  "body-url": "graph.sourceBodyUrl",
  "property-url": "graph.sourcePropertyUrl",
  "date-property": "graph.sourceDateProperty",
  "file-tree": "graph.sourceFolderTree",
  "tag-tree": "graph.sourceTagTree",
  "url-origin": "graph.sourceUrlOrigin",
};
const relationTypeText = (type: RelationType, translate: Translator): string => translate(type === RelationType.DEFINED ? "graph.relationDefined" : "graph.relationInferred");

/** Lazily format relationship evidence for a connector hint using localized role/source labels and original provenance. */
function edgeEvidenceTooltipText(index: GraphIndex, edge: PositionedEdge, translate: Translator): string | null {
  if (!semanticSceneEdge(edge)) return null;
  const sourcePath = edge.explanationSourcePath ?? edge.sourcePath;
  const targetPath = edge.explanationTargetPath ?? edge.targetPath;
  const explanation = index.explainRelationship(sourcePath, targetPath);
  if (!explanation) return null;

  const lines: string[] = [];
  if (explanation.resolvedRoles.length) {
    const resolved = explanation.resolvedRoles
      .map((item) => `${EVIDENCE_ROLE_LABEL[item.role] ? translate(EVIDENCE_ROLE_LABEL[item.role]) : item.role} · ${relationTypeText(item.relationType, translate)}`)
      .join(", ");
    lines.push(translate("graph.resolved", { roles: resolved }));
  } else if (explanation.hidden) {
    lines.push(translate("graph.resolvedHidden"));
  }

  const seen = new Set<string>();
  let evidenceShown = 0;
  for (const decision of explanation.decisions) {
    const evidence = decision.evidence;
    const sourceKey = EVIDENCE_SOURCE_LABEL[evidence.sourceKind];
    const source = (evidence.fieldName ?? evidence.definition ?? (sourceKey ? translate(sourceKey) : evidence.sourceKind)).trim();
    const roleKey = EVIDENCE_ROLE_LABEL[evidence.role];
    const resolution = `${roleKey ? translate(roleKey) : evidence.role} · ${relationTypeText(evidence.relationType, translate)}`;
    const text = evidence.fieldName
      ? translate(decision.active ? "graph.evidenceFieldDecision" : "graph.evidenceFieldDecisionOverridden", {field:evidence.fieldName.trim(),resolution})
      : translate(decision.active ? "graph.evidenceDecision" : "graph.evidenceDecisionOverridden", { source, resolution });
    if (!seen.has(text)) {
      seen.add(text);
      lines.push(text);
      evidenceShown += 1;
    }
    if (evidenceShown >= 4) break;
  }
  const remaining = Math.max(0, explanation.decisions.length - evidenceShown);
  if (remaining > 0) lines.push(translate("graph.moreEvidence", { count: remaining }));
  return lines.length ? lines.join("\n") : null;
}

type ZoneDisplayLayout = {
  nodes: PositionedNode[];
  localPositions: Map<string, Point>;
  contentHeight: number;
  count: number;
  filtering: boolean;
};

type ExpandedMiniThought = {
  key: string;
  relation: Neighbour;
  label: string;
  style: NodeStyle;
  baseStyle: NodeStyle;
  localX: number;
  localY: number;
  width: number;
  height: number;
};

type ExpandedCluster = {
  /** Captured base-scene identity; the displayed parent may be a geometry clone with a live path. */
  key: string;
  parent: PositionedNode;
  left: number;
  top: number;
  width: number;
  viewportHeight: number;
  contentHeight: number;
  scrollTop: number;
  children: ExpandedMiniThought[];
};

/** Explicit physical ports are shared; absent legacy ports delegate to Classic's compatibility policy. */
function gatesForEdge(edge: PositionedEdge): EdgeGates {
  return edge.sourcePort && edge.targetPort ? {source: edge.sourcePort, target: edge.targetPort} : classicPorts(edge.role);
}


/** Project a pending direct relation locally; semantic writes remain owned by the composer. */
function applyOptimisticRelink(base: Neighborhood, targetPath: string, role: GateRole): Neighborhood {
  const all = [...base.parents, ...base.children, ...base.leftFriends, ...base.rightFriends, ...base.siblings];
  const found = all.find((item) => item.page.path === targetPath);
  if (!found) return base;
  const next: Neighborhood = {
    ...base,
    parents: base.parents.filter((item) => item.page.path !== targetPath),
    children: base.children.filter((item) => item.page.path !== targetPath),
    leftFriends: base.leftFriends.filter((item) => item.page.path !== targetPath),
    rightFriends: base.rightFriends.filter((item) => item.page.path !== targetPath),
    siblings: base.siblings.filter((item) => item.page.path !== targetPath),
  };
  const moved: Neighbour = { ...found, role };
  if (role === "parent") next.parents.push(moved);
  else if (role === "child") next.children.push(moved);
  else if (role === "left") next.leftFriends.push(moved);
  else next.rightFriends.push(moved);
  return next;
}

function neighborhoodHasRelink(base: Neighborhood | null | undefined, targetPath: string, role: GateRole): boolean {
  if (!base) return false;
  const list = role === "parent" ? base.parents
    : role === "child" ? base.children
      : role === "left" ? base.leftFriends : base.rightFriends;
  return list.some((item) => item.page.path === targetPath);
}

function semanticRoleForGate(gate: GateSide): GateRole {
  switch (gate) {
    case "top": return "parent";
    case "bottom": return "child";
    case "left": return "left";
    case "right": return "right";
  }
}

function semanticRoleForPosition(point: Point, currentRole?: GateRole, hysteresis = 0): GateRole {
  const scores: Record<GateRole, number> = {
    parent: -point.y,
    child: point.y,
    left: -point.x,
    right: point.x,
  };
  if (currentRole) scores[currentRole] += hysteresis;
  let best: GateRole = "parent";
  for (const role of ["child", "left", "right"] as GateRole[]) {
    if (scores[role] > scores[best]) best = role;
  }
  return best;
}

function normalizedRole(role: Role | "center"): GateRole | null {
  if (role === "parent" || role === "child" || role === "left" || role === "right") return role;
  if (role === "previous") return "left";
  if (role === "next") return "right";
  return null;
}

function oppositeGate(gate: GateSide): GateSide {
  if (gate === "top") return "bottom";
  if (gate === "bottom") return "top";
  if (gate === "left") return "right";
  return "left";
}

/** Native styles supply the same diameter used by the card paint. */
function gatePoint(node: PositionedNode, gate: GateSide): Point {
  return connectorGatePoint(node, gate, gateDiameter(node.style));
}

const markerFor = plexMarker;

/** Translate the displayed zone heading while preserving semantic role and layout classification. */
function matchesZoneFilter(node: PositionedNode, filter: string): boolean {
  const q = filter.trim().toLowerCase();
  if (!q) return true;
  const members = node.page.transient?.groupMembers;
  return node.label.toLowerCase().includes(q) || (members
    ? members.some(member => member.page.name.toLowerCase().includes(q) || member.page.path.toLowerCase().includes(q)
      || member.page.aliases.some(alias => alias.toLowerCase().includes(q)))
    : node.page.path.toLowerCase().includes(q));
}

function matchesGraphPredicatePage(
  engine: GraphPredicateEngine,
  predicate: CompiledGraphPredicate | null,
  page: GraphPage,
  label: string,
  typeDefinition: string | undefined,
  center: GraphPage | undefined,
  edge: GraphPredicateEdgeContext = {},
): boolean {
  return engine.matches(predicate, {
    node: { page, label },
    center,
    edge: { ...edge, definition: typeDefinition ?? edge.definition },
  });
}

function matchesGraphPredicateNode(
  engine: GraphPredicateEngine,
  predicate: CompiledGraphPredicate | null,
  node: PositionedNode,
  center: GraphPage | undefined,
): boolean {
  return matchesGraphPredicatePage(engine, predicate, node.page, node.label, node.typeDefinition, center, {
    role: node.role,
    relationType: node.relationType,
    linkDirection: node.linkDirection,
    sourcePath: node.semanticSourceId ?? center?.path,
    targetPath: node.page.path,
  });
}

function matchesVisibleLensPage(
  engine: GraphPredicateEngine,
  index: GraphIndex,
  lenses: CompiledGraphLensSet,
  page: GraphPage,
  label: string,
  typeDefinition: string | undefined,
  center: GraphPage | undefined,
  edge: GraphPredicateEdgeContext = {},
): boolean {
  return matchesGraphLenses(engine, index, lenses, {
    page,
    label,
    center,
    edge: { ...edge, definition: typeDefinition ?? edge.definition },
  });
}

function matchesVisibleLensNode(
  engine: GraphPredicateEngine,
  index: GraphIndex,
  lenses: CompiledGraphLensSet,
  node: PositionedNode,
  center: GraphPage | undefined,
): boolean {
  return matchesVisibleLensPage(engine, index, lenses, node.page, node.label, node.typeDefinition, center, {
    role: node.role,
    relationType: node.relationType,
    linkDirection: node.linkDirection,
    sourcePath: node.semanticSourceId ?? center?.path,
    targetPath: node.page.path,
  });
}

function matchesVisibleCandidate(
  engine: GraphPredicateEngine,
  index: GraphIndex,
  predicate: CompiledGraphPredicate | null,
  lenses: CompiledGraphLensSet,
  page: GraphPage,
  label: string,
  typeDefinition: string | undefined,
  center: GraphPage | undefined,
  edge: GraphPredicateEdgeContext = {},
): boolean {
  return matchesGraphPredicatePage(engine, predicate, page, label, typeDefinition, center, edge)
    && matchesVisibleLensPage(engine, index, lenses, page, label, typeDefinition, center, edge);
}

function filterNeighborhoodForLenses(
  neighborhood: Neighborhood,
  contextCenter: GraphPage,
  engine: GraphPredicateEngine,
  index: GraphIndex,
  predicate: CompiledGraphPredicate | null,
  lenses: CompiledGraphLensSet,
  matchesOntology: (relation: Neighbour) => boolean,
): Neighborhood {
  const filter = (items: Neighbour[], displayedRole: Role) => items.filter((item) => matchesOntology(item) && matchesVisibleCandidate(
    engine,
    index,
    predicate,
    lenses,
    item.page,
    index.titleFor(item.page),
    item.typeDefinition,
    contextCenter,
    {
      // Match the same role users see in the rendered Plex. `previous`/`next` relationships are
      // displayed in the left/right zones, so Keep layout and Reflow must evaluate identically.
      role: displayedRole,
      relationType: item.relationType,
      linkDirection: item.linkDirection,
      sourcePath: neighborhood.center.path,
      targetPath: item.page.path,
    },
  ));
  return {
    ...neighborhood,
    parents: filter(neighborhood.parents, "parent"),
    children: filter(neighborhood.children, "child"),
    leftFriends: filter(neighborhood.leftFriends, "left"),
    rightFriends: filter(neighborhood.rightFriends, "right"),
    siblings: filter(neighborhood.siblings, "sibling"),
  };
}

/** Paint admitted visible connectors and explicit tree-ancestor continuations. Hidden gates lose their
 * note arrowheads/captions; read-only boundary marks never become node or edit targets. */
function Edge({
  edge,
  nodes,
  viewportForNode,
  inverseArrowDirection,
  connectorStyle,
  viewConnectorStyle,
  centerAnchored = false,
  spatial = false,
  labelBackground,
  crossLinkOpacity,
  highlighted,
  dimmed,
  passive = false,
  onHover,
  onMove,
  onLeave,
  onContextMenu,
  onClick,
}: {
  edge: PositionedEdge;
  nodes: Map<string, PositionedNode>;
  viewportForNode: (node: PositionedNode) => SceneViewport | undefined;
  inverseArrowDirection: boolean;
  connectorStyle: "bezier" | "straight";
  viewConnectorStyle?: "bezier" | "straight";
  centerAnchored?: boolean;
  spatial?: boolean;
  labelBackground: string;
  crossLinkOpacity: number;
  highlighted: boolean;
  dimmed: boolean;
  passive?: boolean;
  onHover: (event: PointerEvent<SVGPathElement>) => void;
  onMove: (event: PointerEvent<SVGPathElement>) => void;
  onLeave: () => void;
  onContextMenu: (event: MouseEvent<SVGPathElement>) => void;
  onClick?: (event: MouseEvent<SVGPathElement>) => void;
}) {
  const source = nodes.get(edgePhysicalOccurrence(edge, "source"));
  const target = nodes.get(edgePhysicalOccurrence(edge, "target"));
  if (!source || !target) return null;

  const gates = gatesForEdge(edge);
  const centered = centerAnchored && edge.kind !== "decorative";
  const points = thoughtConnectorPoints(source, target, gates, centered);
  const overlapped = points === null;
  // Spatial previews can separate initially overlapping cards without mounting a replacement edge.
  if (overlapped && !spatial) return null;
  const a = points?.source ?? source;
  const b = points?.target ?? target;
  const sourceArea = viewportForNode(source), targetArea = viewportForNode(target);
  const endpoints = edgeViewportEndpoints(a, b, gates.source, gates.target, sourceArea, targetArea, {source, target, centerLine: centered,
    // Only the constructed tree proves ancestor context; arrow direction and ontology roles do not.
    continueSource: target.branch?.parent === edgePhysicalOccurrence(edge, "source"),
    continueTarget: source.branch?.parent === edgePhysicalOccurrence(edge, "target")});
  if (!endpoints) return null;
  // Internal routes stay inside their own area. Cross-area routes connect bounded continuation
  // anchors freely; the canvas clips them, without cutting a curve at an unrelated union box.
  const clip = sourceArea && sourceArea === targetArea ? edgeViewportClip(edge, nodes, viewportForNode) : undefined;
  if (clip === null) return null;
  const geometry = edgeGeometry(endpoints.source.point, endpoints.target.point, endpoints.source.port, endpoints.target.port,
    viewConnectorStyle ?? (centered ? "straight" : connectorStyle));
  const style = edge.style;
  const dash = style.strokeStyle === "dashed" ? "7 7" : style.strokeStyle === "dotted" ? "2 6" : undefined;
  const reverse = edge.direction === (inverseArrowDirection ? LinkDirection.TO : LinkDirection.FROM);
  const markerStart = endpoints.source.continued ? undefined : markerFor(reverse ? style.endArrowHead : style.startArrowHead);
  const markerEnd = endpoints.target.continued ? undefined : markerFor(reverse ? style.startArrowHead : style.endArrowHead);
  const baseWidth = style.strokeWidth ?? DEFAULT_RENDERED_LINK_WIDTH;
  const strokeWidth = highlighted ? Math.max(baseWidth + 1.7, 2.8) : baseWidth;
  const stroke = alphaHexToCss(style.strokeColor, NATIVE_LINK_STROKE);
  const label = style.showLabel && !endpoints.source.continued && !endpoints.target.continued
    ? spatial && !semanticSceneEdge(edge) ? edge.caption ?? null : relationLabel(edge.caption ?? edge.typeDefinition, edge.relationType === RelationType.DEFINED) : null;

  const resolvedCrossLinkOpacity = edge.isCrossLink && !highlighted ? crossLinkOpacity : undefined;

  const content = <g data-kplex-spatial-edge-id={spatial ? edge.id : undefined}
    className={`kplex-edge${overlapped ? " is-spatial-overlapped" : ""}${edge.isCrossLink ? " is-cross-link" : ""}${passive ? " is-hover-peek" : ""}${highlighted ? " is-highlighted" : ""}${dimmed ? " is-dimmed" : ""}`}>
    <g className="kplex-edge-paint">
      <PlexConnectorStroke
        opacity={resolvedCrossLinkOpacity}
        d={geometry.d}
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dash}
        markerEnd={markerEnd}
        markerStart={markerStart}
      />
      <path
        className="kplex-edge-hit"
        data-kplex-edge-id={edge.id}
        d={geometry.d}
        fill="none"
        stroke="transparent"
        strokeWidth={Math.max(14, baseWidth + 12)}
        vectorEffect="non-scaling-stroke"
        onPointerEnter={onHover}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        onContextMenu={onContextMenu}
        onClick={onClick}
      />
      {(["source", "target"] as const).map(/** Read-only continuation marks never become a gate/drop/action target. */ end => endpoints[end].continued ? <circle key={end}
        data-kplex-edge-continuation={end} className="kplex-edge-continuation" aria-hidden="true" pointerEvents="none"
        cx={endpoints[end].point.x} cy={endpoints[end].point.y} r={3.5} fill={labelBackground} stroke={stroke}
        strokeWidth={1.5} vectorEffect="non-scaling-stroke" opacity={resolvedCrossLinkOpacity} /> : null)}
      <EdgeLabel label={label} midpoint={geometry.midpoint} style={style} background={labelBackground} opacity={resolvedCrossLinkOpacity} />
    </g>
  </g>;
  return clip ? <svg x={clip.left} y={clip.top} width={clip.width} height={clip.height}
    viewBox={`${clip.left} ${clip.top} ${clip.width} ${clip.height}`} overflow="hidden">{content}</svg> : content;
}

/** Shared SVG label presentation for ordinary and expanded-descendant connectors. Caption text
 * is already projected; this component preserves the selected caption, fonts and colors. */
function EdgeLabel({label,midpoint,style,background,opacity}:{label:string|null;midpoint:Point;style:PositionedEdge['style'];background:string;opacity?:number}){
  if(!label)return null;
  return <PlexConnectorLabel label={label} midpoint={midpoint} fontSize={style.fontSize}
    color={alphaHexToCss(style.textColor,NATIVE_LINK_TEXT)} background={background} opacity={opacity} />;
}

/** Compose the deterministic Plex scene and publish gesture transitions to the independent hint strip.
 * Native-follow layouts land immediately while explicit navigation retains motion and central Open uses a main tab. */
export function PlexGraph({ viewDefinition = classicViewDefinition, viewSession, viewContributions, viewRevision = 0, plugin, index, settings: viewSettings, paintSettings, paintLenses, surface, hostLeaf, predicate, lenses, filterLayoutMode, predicateRevision, showCrossLinks, activePath, navigationOrigin = "user", onSemanticDemandAcquired, renderRevision, semanticRevision, findFocusRequest, footprintsControl, onExportBreadcrumbs, graphViewMenu, onEditStyleLens, hasBreadcrumbs, areaSettingsMode, onAreaSettingsModeChange, onApplyFindFilter, appliedFindFilterQuery, onClearFindFilter, onActivate, onWanderActivate, onOpen, onOpenInSidecar, onCentralNodeEditorChange, onCentralNodeModeChange, onPropertiesFileChange, actionPorts, actionSurfaceId, displayState, fullscreenAvailable, sidecarOpen, publicScene, publicFrame, elastic, canvasEditMode, readOnly = false }: {
  viewDefinition?: PlexViewDefinition;
  viewSession?: PlexViewSession;
  viewContributions?: CanvasViewContributionController;
  viewRevision?: number;
  plugin: KplexPlugin;
  index: GraphIndex;
  settings: KplexSettings;
  paintSettings: KplexSettings;
  paintLenses: CompiledGraphLensSet;
  surface: KplexViewSurface;
  hostLeaf: WorkspaceLeaf;
  predicate: CompiledGraphPredicate | null;
  lenses: CompiledGraphLensSet;
  filterLayoutMode: "keep" | "reflow";
  predicateRevision: number;
  showCrossLinks: boolean;
  activePath: string;
  navigationOrigin?: "user" | "wander" | "follow";
  onSemanticDemandAcquired?: (path: string) => void;
  renderRevision: number;
  semanticRevision: number;
  findFocusRequest: number;
  footprintsControl?: ReactNode;
  onExportBreadcrumbs?: () => void;
  graphViewMenu?: GraphViewMenu;
  onEditStyleLens?: (id: string) => void;
  hasBreadcrumbs?: () => boolean;
  areaSettingsMode: boolean;
  onAreaSettingsModeChange: (enabled: boolean) => void;
  onApplyFindFilter: (query: string) => void;
  appliedFindFilterQuery: string | null;
  onClearFindFilter: () => void;
  onActivate: (page: GraphPage, intent?: "destination") => boolean | void;
  onWanderActivate: (page: GraphPage) => void;
  onOpen: (page: GraphPage) => void | Promise<unknown>;
  onOpenInSidecar: (page: GraphPage) => Promise<void>;
  onCentralNodeEditorChange: (enabled: boolean) => void;
  onPropertiesFileChange?: (file: TFile | null | undefined) => void;
  onCentralNodeModeChange: (mode: SidecarMarkdownMode) => void;
  actionPorts: RefObject<GraphActionPorts | null>;
  actionSurfaceId: string;
  displayState: KplexDisplayModeState;
  fullscreenAvailable: boolean;
  sidecarOpen: boolean;
  /** Only the public adapter consumes this lazy, post-commit scene capability. */
  publicScene?: RefObject<PublicScenePublication|null>;
  publicFrame?: Readonly<{source:number;configuration:number}>;
  elastic?: ElasticGraphPort;
  canvasEditMode?: CanvasEditMode;
  readOnly?: boolean;
}) {
  const translate = plugin.translator;
  const canEditCanvas = (): boolean => !(canvasEditMode?.getSnapshot() ?? readOnly);
  const captureCanvasMutation = (): (() => boolean) => canvasEditMode?.capture() ?? canEditCanvas;
  const canRenameTags = plugin.canRenameTags?.() ?? false;
  const classic = plexViewContributionFor(viewDefinition);
  const ClassicControls = classic?.Controls;
  const viewport = useRef<HTMLDivElement | null>(null);
  const hints = useRef<CanvasHintEvents>(null);
  const viewLifetime = viewSession?.getLifetime() ?? 0;
  const currentElastic = useRef(elastic);
  currentElastic.current = elastic;
  const elasticCrossLinks = elastic && showCrossLinks;
  const [spatialWindow, setSpatialWindow] = useState<ViewRect>();
  const spatialWindowCurrent = useRef<ViewRect | undefined>(undefined);
  const [spatialSelection, setSpatialSelection] = useState<string>();
  const [spatialActionsCard, setSpatialActionsCard] = useState<string>();
  const pendingSpatialActions = useRef<{card: string; owner: Window; timer: number} | null>(null);
  const cancelSpatialActionsHover = useCallback((card?: string) => {
    const pending = pendingSpatialActions.current;
    if (!pending || (card !== undefined && card !== pending.card)) return;
    pending.owner.clearTimeout(pending.timer);
    pendingSpatialActions.current = null;
  }, []);
  useLayoutEffect(/** A different view or document must earn its own card menu. */ () => {
    setSpatialActionsCard(undefined);
    return () => cancelSpatialActionsHover();
  }, [elastic?.documentKey, viewSession, viewLifetime, cancelSpatialActionsHover]);
  useEffect(/** Background leaves cannot finish an incoming hover. */ () => {
    const owner = viewport.current?.ownerDocument.defaultView;
    if (!elastic?.documentKey || !owner) return;
    const onBlur = () => cancelSpatialActionsHover();
    owner.addEventListener("blur", onBlur);
    const releaseVisibility = plugin.subscribeKplexVisibility(() => {
      if (!plugin.isKplexLeafVisible(hostLeaf)) cancelSpatialActionsHover();
    });
    return () => {owner.removeEventListener("blur", onBlur);releaseVisibility();cancelSpatialActionsHover();};
  }, [elastic?.documentKey, plugin, hostLeaf, viewLifetime, cancelSpatialActionsHover]);
  /** Keep the last exposed menu while the pointer spends a full second over a new card. */
  const scheduleSpatialActionsHover = (card: string, element: HTMLElement) => {
    if (pendingSpatialActions.current?.card === card) return;
    cancelSpatialActionsHover();
    if (spatialActionsCard === card) return;
    const owner = element.ownerDocument.defaultView;
    if (!owner) return;
    const timer = owner.setTimeout(() => {
      pendingSpatialActions.current = null;
      if (viewport.current?.contains(element) && element.matches(":hover")) setSpatialActionsCard(card);
    }, 1000);
    pendingSpatialActions.current = {card, owner, timer};
  };
  /** Recheck a captured document and latest native ownership before any editing effect. */
  const canEditElastic = (documentKey = elastic?.documentKey): boolean => {
    const owner = currentElastic.current;
    return canEditCanvas() && (documentKey ? owner?.documentKey === documentKey && !owner.readOnly && (owner.isEditable?.() ?? true) : !owner);
  };
  const subscribePropertyCss = useCallback(/** Native CSS settings invalidate only this viewport's font context. */ (changed: () => void) => {
    const ref = plugin.app.workspace.on("css-change", changed);return /** The same native workspace owns the exact registered callback. */ () => plugin.app.workspace.offref(ref);
  }, [plugin]);
  const measureProperties = useNodePropertyMeasurement(viewport, nodePropertyFontSize(viewSettings.propertyFontSize), viewLifetime, subscribePropertyCss);
  const [viewPropertyRevision, refreshViewProperties] = useState(0);
  const [nodePropertyRevision, refreshNodeProperties] = useState(0);
  const readNodeProperties = useMemo(/** Rebind only lazy presentation reads when common/type definitions, actual font metrics or admitted metadata change. */ () => nodePropertyReader(plugin.app, viewSettings.noteTypeProperties, viewSettings.commonNodeProperties, measureProperties),
    [plugin, viewSettings.noteTypeProperties, viewSettings.commonNodeProperties, measureProperties, renderRevision, semanticRevision, viewPropertyRevision, nodePropertyRevision]);
  const [nodeVisuals, setNodeVisuals] = useState<Map<string, NodeVisual>>(new Map());
  const readNodeThumbnail = useCallback(/** Measure admitted imagery without decoding a video or resolving additional notes. */ (page: GraphPage): NodeVisual["mode"] | undefined => {
    if (page.transient) return undefined;
    const visual = nodeVisuals.get(page.path);
    if (visual && canDisplayNodeImage(visual.path, viewSettings.allowRemoteNodeImages)) return visual.mode;
    return page.file && viewSettings.generateLocalVideoThumbnails && plugin.localVideoThumbnails?.eligible(page.file)
      ? "thumbnail" : undefined;
  }, [nodeVisuals, plugin, viewSettings.allowRemoteNodeImages, viewSettings.generateLocalVideoThumbnails]);
  const classicRead = useMemo(() => ({titleFor: (page: GraphPage) => index.titleFor(page),
    detailsFor: readNodeProperties, thumbnailFor: readNodeThumbnail,
    neighbours: (page: GraphPage, role: Role) => index.neighbours(page, role), neighbourCount: (page: GraphPage) => index.neighbourCount(page),
    gateStats: (page: GraphPage) => index.gateStats(page), visibleRelationshipsWithin: (source: GraphPage, paths: ReadonlySet<string>) => index.visibleRelationshipsWithin(source, paths)}), [index, readNodeProperties, readNodeThumbnail]);
  const occurrenceEditorCapable = viewDefinition.editorHosting !== undefined;
  const boundEditorBinding = occurrenceEditorCapable ? viewSession?.editors.bindings[0] : undefined;
  const occurrenceEditorPolicy = occurrenceEditorCapable && ((!classic && viewDefinition.editorHosting !== "attention-and-occurrence") || Boolean(boundEditorBinding));
  const pendingEditorIntent = useMemo(() => viewSession?.readEditorIntent() ?? null, [viewSession, viewRevision, viewDefinition]);
  const boundEditorClose = useRef<{id: string; close: () => Promise<void>} | null>(null);
  const editorViewLease = useRef<(() => void) | null>(null);
  const selectionPreflight = useRef<(suspend?: boolean) => Promise<boolean>>(async () => true);
  const [centerEditorSuspended, setCenterEditorSuspended] = useState(readOnly);
  const centerEditorNavigation = useRef<{binding: PlexEditorBinding; current: () => boolean; target?: NodeRef; navigating?: boolean} | null>(null);
  const [editorNavigationRevision, setEditorNavigationRevision] = useState(0);
  const editorSwitch = useRef<object | null>(null);
  const [editorSwitching, setEditorSwitching] = useState(false);
  const editorExpansionCurrent = useRef<(context: ActionContext) => PositionedNode | null>(() => null);
  const editorAttention = useRef(activePath);editorAttention.current = activePath;
  const retainedBoundEditor = useRef<{id: string; page: GraphPage; node: PositionedNode} | null>(null);
  const automaticEditorClose = useRef<string | null>(null);
  const webViewerAvailable = isWebViewerAvailable(plugin.app);
  /** Video cards have their own supported player. General web cards follow native Web Viewer availability. */
  const supportsVisibleUrlEditor = (page: GraphPage): boolean => Boolean(!page.transient && !page.file && page.url
    && (webViewerAvailable ? urlEmbed(page.url) : youtubeEmbed(page.url)));
  /** Native-file identity or supported HTTP(S) target is independent of attention and layout geometry. */
  const supportsBoundEditor = (page: GraphPage): boolean => page.file
    ? Boolean(supportsCentralEditorFile(page) && !page.transient && plugin.app.vault.getFileByPath(page.file.path) === page.file)
    : supportsVisibleUrlEditor(page);
  const boundEditorPage = boundEditorBinding ? resolveOccurrenceEditorPage(boundEditorBinding,
    elastic?.page ? {get: /** A named canvas can render an exact URL before the semantic index sees it. */ path => index.get(path) ?? elastic.page?.(path)} : index,
    supportsBoundEditor) : null;
  const boundEditorConcealed = Boolean(boundEditorBinding && (!boundEditorPage || !index.isVisiblePage(boundEditorPage)));
  const rooted = viewDefinition.navigation === "rooted";
  const sceneScope = rooted ? viewSession?.layoutRoot(nodeId(activePath)) ?? activePath : activePath;
  const acquireHierarchyScope = useCallback(/** Reuse the canonical demand owner; the view never starts parsing or a separate rebuild. */
    (id: NodeId) => index.acquireSemanticDemand(id), [index]);
  const hierarchyDemand = useHierarchyDemand(viewSession, viewDefinition, nodeId(sceneScope), acquireHierarchyScope);
  useLayoutEffect(/** Retain root demand before an outgoing attention effect releases its lease. */ () => {
    if (!rooted || !viewSession) return;
    viewSession.ensureRoot(nodeId(activePath));
    return index.acquireSemanticDemand(sceneScope);
  }, [index, viewSession, viewDefinition.id, rooted, sceneScope]);
  const [findQuery, setFindQuery] = useState("");
  const [findIncludePath, setFindIncludePath] = useState(false);
  const [findCursor, setFindCursor] = useState(0);
  const [layoutControlsOpen, setLayoutControlsOpen] = useState(false);
  const [layoutOverrides, setLayoutOverrides] = useState<Partial<KplexLayoutProfile>>({});
  const layoutDraft = useRef<KplexLayoutProfile | null>(null);
  const typographyDraft = useRef<object | null>(null);
  const typographyDevice = plugin.getTypographyDevice();
  const typographySave = useRef<{ id: number; window: Window } | null>(null);
  const [areaHeightOverrides, setAreaHeightOverrides] = useState<Partial<Record<AreaHeightKey, number>>>({});
  // App receives fresh prepared facades during unrelated renders. Explicit drafts survive those
  // publications; mutating one temporary facade would discard slow slider changes mid-gesture.
  const flipEastWest = Boolean(classic) && classicFlipped(readViewConfiguration(viewDefinition, plugin.settings.canvasViewSettings));
  const settings = useMemo(() => Object.assign(withAreaHeightOverrides(viewSettings, areaHeightOverrides), layoutOverrides, {flipEastWest}), [viewSettings, areaHeightOverrides, layoutOverrides, flipEastWest]);
  const publicStyleNodes = publicScene ? new PublicNodeStyleFrame() : undefined;
  const paintedNodeStyles = useMemo(/** Reuse resolved colors for stable scene occurrences across hover/count/scroll renders. */ () => new WeakMap<object, ReturnType<typeof currentNodeColorStyle>>(), [paintSettings]);
  const colorScope = useRef<ColorScope | null>(null);
  const textContrastScope = useRef<NodeTextContrastScope | null>(null);
  const compassRefresh = useRef<() => void>(/** Context can initialize before layout has captured a center. */ () => {});
  const [badgeColorRevision, setBadgeColorRevision] = useState(0);
  const badgeRefresh = useRef<() => void>(() => {});
  badgeRefresh.current = viewDefinition.capabilities.badges === true ? () => setBadgeColorRevision(revision => revision + 1) : () => {};
  // This fixed-length inventory compares current appearance owners, not cloned presentation facades.
  // Ordinary source/status publications therefore never enumerate configured styles or probe CSS.
  const baseColorConfiguration = useMemo(/** Capture configured source identities once per actual appearance change. */ () => ({
    preferences: plugin.settings.colorPreferences, references: [...appearanceColorReferences(plugin.settings), ...(plugin.settings.colorPreferences.compass.enabled ? COMPASS_DIRECTIONS.map(/** Validate the four public direction defaults only while tint is enabled. */ direction => ({kind: "theme" as const, variable: COMPASS_COLOR_VARIABLES[direction]})) : [])],
  }), STYLE_SETTINGS_KEYS.map(key => plugin.settings[key]));
  const viewColors = useMemo(/** Registered configuration supplies finite color identities only; failed policies stay locally unavailable. */ () => {
    if (!viewDefinition.colorReferences) return [];
    try {return boundedViewColors(viewDefinition.colorReferences(readViewConfiguration(viewDefinition, plugin.settings.canvasViewSettings)));} catch {return [];}
  }, [viewDefinition, plugin.settings.canvasViewSettings]);
  const viewColorSignature = JSON.stringify(viewColors);
  const colorConfiguration = useMemo(/** Equal configured colors retain the same scope even when numeric layout preferences change. */ () => ({
    preferences: baseColorConfiguration.preferences, references: [...baseColorConfiguration.references, ...viewColors], observeContext: true,
  }), [baseColorConfiguration, viewColorSignature]);
  useLayoutEffect(/** Share live node colors across the graph, pins, and history in this view. */ () => {
    if (colorScope.current) { colorScope.current.update(colorConfiguration); return; }
    const root = viewport.current?.closest<HTMLElement>(".kplex-app"); if (!root) return;
    textContrastScope.current = new NodeTextContrastScope(root);
    colorScope.current = new ColorScope(root, colorConfiguration, {
      onChange: /** Resolve live color context before refreshing visible paint and decorations. */ () => {compassRefresh.current();badgeRefresh.current();textContrastScope.current?.invalidate();},
      subscribeCss: changed => { const ref = plugin.app.workspace.on("css-change", changed); return () => plugin.app.workspace.offref(ref); },
    });
  }, [plugin, colorConfiguration]);
  useEffect(/** Migration/unload retires the captured owning-window scope before a replacement mounts. */ () => () => {
    colorScope.current?.dispose(); colorScope.current = null;
    textContrastScope.current?.dispose(); textContrastScope.current = null;
  }, [plugin]);
  const readAutoLensTags = useMemo(() => createAutoLensTagReader(plugin.app), [plugin]);
  const autoLensTagsActive = graphViewMenu?.autoLens.tags != null;
  const predicateEngine = useMemo(() => new GraphPredicateEngine(plugin.app, autoLensTagsActive ? readAutoLensTags : undefined),
    [plugin, autoLensTagsActive, readAutoLensTags]);
  useEffect(/** Acquire before acknowledging App's preview handover so the center never loses its final live demand. */ () => {
    const release = index.acquireSemanticDemand(activePath);
    onSemanticDemandAcquired?.(activePath);
    return release;
  }, [index, activePath, onSemanticDemandAcquired]);
  useEffect(/** A borrowed preview can vanish during acquisition; acknowledge again once publication makes this live center readable. */ () => {
    onSemanticDemandAcquired?.(activePath);
  }, [activePath, onSemanticDemandAcquired, renderRevision]);
  // getNeighborhood() performs relationship classification/filtering. Keep it stable during local
  // pointer/camera/hover state updates; only rebuild it when navigation, settings, or the index
  // actually changes. This removes the largest source of wasted work in dense Plex scenes.
  const persistentNeighborhood = useMemo(() => {
    if (classic) return classic.neighborhood({getNeighborhood: path => index.getNeighborhood(path)}, activePath);
    const center = index.get(activePath) ?? elastic?.page?.(activePath);
    return center ? {center, parents: [], children: [], leftFriends: [], rightFriends: [], siblings: []} : null;
  }, [classic, index, activePath, renderRevision, semanticRevision, elastic?.documentKey]);
  const sectionDocument = plexSectionDocument(viewDefinition, nodeId(activePath), rooted ? nodeId(sceneScope) : undefined);
  const sectionDocumentOwner = useRef(sectionDocument);sectionDocumentOwner.current = sectionDocument;
  const sectionDocumentPage = useMemo(/** The declared central source is a cached canonical page, independent of attention/editor identity. */ () =>
    sectionDocument ? index.get(sectionDocument) : undefined, [index, sectionDocument, renderRevision, semanticRevision]);
  const recoveryNeighborhood = useRef(persistentNeighborhood), recoveryCenter = useRef(activePath);
  const initialCenterChecked = useRef(false);
  recoveryNeighborhood.current = persistentNeighborhood; recoveryCenter.current = activePath;
  const centralEditorCapable = Boolean(
    supportsCentralEditorFile(persistentNeighborhood?.center)
    || (persistentNeighborhood?.center.url && urlEmbed(persistentNeighborhood.center.url)),
  );
  const centralEditorAvailable = occurrenceEditorPolicy ? Boolean(boundEditorBinding)
    : viewDefinition.capabilities.editor && settings.embedCentralNode && centralEditorCapable && !(readOnly && centerEditorSuspended);
  const sectionEditorAvailable = occurrenceEditorPolicy ? boundEditorBinding?.target.nodeId === sectionDocument : centralEditorAvailable;
  useLayoutEffect(/** A live native editor blocks incompatible view transitions without changing its document owner. */ () =>
    {const release = centralEditorAvailable ? viewSession?.retainEditor() : undefined;editorViewLease.current = release ?? null;
      return () => {release?.();if (editorViewLease.current === release) editorViewLease.current = null;};}, [centralEditorAvailable, viewSession]);
  useLayoutEffect(/** The shared selector captures this canvas before awaiting any native save. */ () =>
    viewSession?.guardSelection(() => selectionPreflight.current()), [viewSession]);
  useLayoutEffect(/** Retain live native file editing through attention changes. A web guest needs no note source. */ () =>
    boundEditorBinding && boundEditorBinding.target.kind !== "url" ? index.acquireSemanticDemand(boundEditorBinding.target.nodeId) : undefined,
    [index, boundEditorBinding?.id]);
  const centralEditorCanMaximize = surface !== "sidepanel";
  const [centralEditorMaximized, setCentralEditorMaximized] = useState(false);
  const centralEditorAvailabilityRef = useRef(centralEditorAvailable);
  const centralEditorSizeKeyRef = useRef("");
  const [viewportSize, setViewportSize] = useState({ width: 0, height: 0 });
  const centralEditorRestoreCamera = useRef<{ x: number; y: number; scale: number } | null>(null);
  const restoreCentralEditorCamera = useRef(false);
  const centralEditorSize = useMemo<CenterNodeSize | undefined>(() => {
    if (!centralEditorAvailable || occurrenceEditorPolicy) return undefined;
    if (centralEditorCanMaximize && centralEditorMaximized && viewportSize.width > 0 && viewportSize.height > 0) {
      return {
        width: Math.max(280, viewportSize.width - 36),
        // Reserve enough top/bottom Plex margin for the editor-local controls to sit outside the
        // document while still communicating that the user remains inside the graph surface.
        height: Math.max(220, viewportSize.height - 60),
      };
    }
    const availableWidth = viewportSize.width > 0 ? Math.max(180, viewportSize.width - 24) : Number.POSITIVE_INFINITY;
    const availableHeight = viewportSize.height > 0 ? Math.max(220, viewportSize.height - 80) : Number.POSITIVE_INFINITY;
    return {
      width: Math.min(availableWidth, Math.max(360, Math.min(720, settings.centerEmbedWidth))),
      height: Math.min(availableHeight, Math.max(260, Math.min(460, settings.centerEmbedHeight))),
    };
  }, [centralEditorAvailable, centralEditorCanMaximize, centralEditorMaximized, viewportSize.width, viewportSize.height, settings.centerEmbedWidth, settings.centerEmbedHeight, occurrenceEditorPolicy]);
  const [sectionExpanded, setSectionExpanded] = useState(false);
  const sectionRequestedDocument = useRef<string | null>(null);
  const [sectionExpansion, setSectionExpansion] = useState<CentralSectionExpansion | null>(null);
  const contentVisibility = [
    settings.showFolderNodes ? "1" : "0",
    settings.showTagNodes ? "1" : "0",
    settings.showPageNodes ? "1" : "0",
    settings.showURLNodes ? "1" : "0",
    attachmentVisibilitySignature(settings),
    settings.showVirtualNodes ? "1" : "0",
    settings.showInferredNodes ? "1" : "0",
  ].join("|");
  const sectionProjectionRevision = [
    contentVisibility,
    settings.inferAllLinksAsFriends ? "1" : "0",
    settings.renderSiblings ? "1" : "0",
    settings.maxItemCount,
  ].join("|");
  // Presentation publications reproject cached section evidence; only semantic/source revisions
  // above may trigger the asynchronous Markdown expansion again.
  const projectedSectionExpansion = useMemo(() => sectionExpansion && sectionExpansion.centerPath === sectionDocument
    ? projectCentralSectionExpansion(plugin, index, sectionExpansion)
    : null, [sectionExpansion, sectionDocument, plugin, index, sectionProjectionRevision, renderRevision, semanticRevision]);
  const [expandedSectionIds, setExpandedSectionIds] = useState<Set<string>>(new Set());
  const sectionRevision = useRef({source: sectionExpansion, value: 0});
  if (sectionRevision.current.source !== sectionExpansion) sectionRevision.current = {source: sectionExpansion, value: sectionRevision.current.value + 1};
  const sectionFoldCenter = useRef<string | null>(null);
  useLayoutEffect(/** Unsupported views retire only outline presentation; native editors keep
   * their existing document/save lifecycle and are never replaced with a section tree. */ () => {
    if (viewDefinition.capabilities.sections === true) return;
    setSectionExpanded(false);setSectionExpansion(null);
    setExpandedSectionIds(current => current.size ? new Set() : current);sectionFoldCenter.current = null;
  }, [viewDefinition.capabilities.sections, viewLifetime]);
  const [sceneTransitioning, setSceneTransitioning] = useState(false);
  const [sceneMotion] = useState(() => new ElementMotion());
  const suppressLayoutMotionUntil = useRef(0);
  const incomingCenter = useRef<{ identity: string; rect: MotionRect | null; origin: "user" | "wander" } | null>(null);
  const navigationOccurrence = useRef<{ identity: string; id: string } | null>(null);
  const wanderMotion = useRef(false);
  const wanderSelection = useRef<{ center: string; previous: string | null; owned: string } | null>(null);
  const previousNodeRects = useRef<Map<string, { left: number; top: number; width: number; height: number }>>(new Map());
  const [layoutRevision, setLayoutRevision] = useState(0);
  const [optimisticRelink, setOptimisticRelink] = useState<{ targetPath: string; role: GateRole } | null>(null);
  const [relationshipUpdating, setRelationshipUpdating] = useState(false);
  const optimisticCommitToken = useRef(0);
  const optimisticCenter = useRef(activePath);
  useEffect(/** Navigation retires presentation owned by the old center; durable native writes may still settle. */ () => {
    if (optimisticCenter.current === activePath) return;
    optimisticCenter.current = activePath; optimisticCommitToken.current++;
    setOptimisticRelink(null); setRelationshipUpdating(false);
  }, [activePath]);
  const effectivePersistentNeighborhood = useMemo(() => persistentNeighborhood && optimisticRelink
    ? applyOptimisticRelink(persistentNeighborhood, optimisticRelink.targetPath, optimisticRelink.role)
    : persistentNeighborhood, [persistentNeighborhood, optimisticRelink]);
  const effectiveSectionExpansion = useMemo(() => projectedSectionExpansion && optimisticRelink && projectedSectionExpansion.centerPath === activePath
    ? { ...projectedSectionExpansion, centerNeighborhood: applyOptimisticRelink(projectedSectionExpansion.centerNeighborhood, optimisticRelink.targetPath, optimisticRelink.role) }
    : projectedSectionExpansion, [projectedSectionExpansion, optimisticRelink, activePath]);
  const neighborhood = classic ? effectiveSectionExpansion?.centerNeighborhood ?? effectivePersistentNeighborhood : effectivePersistentNeighborhood;
  const predicateCenter = viewDefinition.hierarchy ? index.get(sceneScope) ?? neighborhood?.center : neighborhood?.center;
  const ontology = graphViewMenu?.autoLens.ontology ?? null;
  const ontologyPairs = settings.ontologyPairingVersion === 1 ? ontologyConfiguration(settings).pairs : undefined;
  const matchesOntology = useCallback((relation: Pick<PositionedNode, "relationType" | "typeDefinition">) =>
    matchesAutoLensOntology(ontology, relation, ontologyPairs), [ontology, ontologyPairs]);
  const globalFiltering = ontology !== null || predicate !== null || lenses.lenses.some((lens) => lens.mode === "include" || lens.mode === "exclude");
  const matchesNodeFilters = (node: PositionedNode): boolean => (elastic || matchesOntology(node))
    && matchesGraphPredicateNode(predicateEngine, predicate, node, predicateCenter)
    && matchesVisibleLensNode(predicateEngine, index, lenses, node, predicateCenter);
  const matchesOntologyEdge = (edge: PositionedEdge): boolean =>
    !semanticSceneEdge(edge) || matchesOntology(edge);
  /** Elastic visibility is presentation only. The current attention remains as the camera and
   * native editor anchor when its category is hidden. Other cards keep their saved positions. */
  const canDisplayElasticPage = (page: GraphPage): boolean => page.path === activePath || index.isVisiblePage(page, settings);
  const canPresentElasticPage = (page: GraphPage): boolean => page.path === activePath || canDisplayElasticPage(page)
    && (!globalFiltering || matchesVisibleCandidate(predicateEngine, index, predicate, lenses, page, index.titleFor(page), undefined,
      predicateCenter, {role: "child", sourcePath: predicateCenter?.path, targetPath: page.path}));
  /** Read the same cached presentation for offscreen traversal during modified drags. */
  const canPresentElasticMember = (path: string): boolean => {
    const page = index.get(path) ?? elastic?.page?.(path);
    return Boolean(page && canPresentElasticPage(page));
  };
  const currentElasticVisibility = useRef(canPresentElasticPage);
  currentElasticVisibility.current = canPresentElasticPage;
  const [unfoldedGroups, setUnfoldedGroups] = useState<{ center: string; keys: ReadonlySet<string> }>({ center: sceneScope, keys: new Set() });
  useEffect(/** Navigation and disabling grouping retire only this view's unfolded buckets. */ () => {
    setUnfoldedGroups(current => current.center === sceneScope && current.keys.size === 0 ? current : { center: sceneScope, keys: new Set() });
  }, [sceneScope, settings.groupRelations]);
  /** Project only this already admitted neighborhood, using the current view's unfolded keys. */
  const projectGroups = (value: Neighborhood): Neighborhood => settings.groupRelations
    ? (classic?.group(value, settings.lateralArrangement === "left", unfoldedGroups.center === sceneScope ? unfoldedGroups.keys : new Set(), translate, boundEditorBinding?.target.nodeId) ?? value)
    : value;
  /** Unfold in place without navigation, history, source acquisition or a semantic write. */
  const unfoldGroup = (page: GraphPage): void => {
    if (page.transient?.kind !== "group") return;
    const key = page.transient.sectionId;
    setUnfoldedGroups(current => ({ center: sceneScope, keys: new Set([...(current.center === sceneScope ? current.keys : []), key]) }));
  };

  // Keep the optimistic role in place until the authoritative rebuilt graph actually agrees.
  // RelationModal awaits the metadata write/rebuild, but React may not have committed the new
  // index revision yet when its success callback fires. Clearing here instead of in the modal
  // callback prevents the confusing new-side → old-side → new-side flash.
  useEffect(() => {
    if (!optimisticRelink || !relationshipUpdating) return;
    if (!neighborhoodHasRelink(persistentNeighborhood, optimisticRelink.targetPath, optimisticRelink.role)) return;
    // Section expansion is rebuilt asynchronously from the new authoritative index. Keep the
    // optimistic overlay until that transient scene has caught up as well, otherwise expanded
    // mode can still flash the old side for one render.
    if (sectionExpanded && sectionExpansion && !neighborhoodHasRelink(sectionExpansion.centerNeighborhood, optimisticRelink.targetPath, optimisticRelink.role)) return;
    setOptimisticRelink(null);
    setRelationshipUpdating(false);
  }, [persistentNeighborhood, sectionExpanded, sectionExpansion, renderRevision, optimisticRelink, relationshipUpdating]);
  const layoutSectionExpansion = useMemo(() => {
    if (!effectiveSectionExpansion) return null;
    if (!settings.groupRelations && (!globalFiltering || filterLayoutMode !== "reflow")) return effectiveSectionExpansion;
    const contextCenter = effectiveSectionExpansion.centerNeighborhood.center;
    const project = (value: Neighborhood) => {const filtered = globalFiltering && (filterLayoutMode === "reflow" || settings.groupRelations)
      ? filterNeighborhoodForLenses(value, contextCenter, predicateEngine, index, predicate, lenses, matchesOntology) : value;
      return projectGroups(classic?.retainEditor(value, filtered, boundEditorBinding) ?? filtered);};
    return {
      ...effectiveSectionExpansion,
      centerNeighborhood: project(effectiveSectionExpansion.centerNeighborhood),
      sections: effectiveSectionExpansion.sections.map((section) => ({
        ...section,
        neighborhood: project(section.neighborhood),
      })),
    };
  }, [classic, boundEditorBinding, effectiveSectionExpansion, globalFiltering, filterLayoutMode, predicateEngine, index, predicate, lenses, matchesOntology, predicateRevision, settings.groupRelations, settings.lateralArrangement, unfoldedGroups, activePath, sceneScope, translate]);
  const layoutNeighborhood = useMemo(() => {
    if (!neighborhood) return null;
    const filtered = globalFiltering && (filterLayoutMode === "reflow" || settings.groupRelations) && !layoutSectionExpansion
      ? filterNeighborhoodForLenses(neighborhood, neighborhood.center, predicateEngine, index, predicate, lenses, matchesOntology) : neighborhood;
    return projectGroups(classic?.retainEditor(neighborhood, filtered, boundEditorBinding) ?? filtered);
  }, [boundEditorBinding, classic, neighborhood, globalFiltering, filterLayoutMode, layoutSectionExpansion, predicateEngine, index, predicate, lenses, matchesOntology, predicateRevision, settings.groupRelations, settings.lateralArrangement, unfoldedGroups, activePath, sceneScope, translate]);
  const scenePolicyKey = useMemo(/** Equivalent wrappers and paint-only updates retain the actual geometry policy. */ () => classic?.policyKey(settings) ?? viewDefinition.id, [classic, viewDefinition, settings]);
  const sceneGeometryKey = useMemo(/** Compare consumed values, never mutable page identity or source clocks alone. */ () =>
    classic?.geometryKey(layoutNeighborhood, classicRead, settings) ?? "", [classic, layoutNeighborhood, classicRead, settings]);
  /** Share exact current admission between rendering, restored intent and branch-removal preflight. */
  const touchBranchControls = readObsidianPresentationEnvironment(hostLeaf?.view?.containerEl?.ownerDocument.defaultView ?? undefined).inputModes.touch === true;
  const prepareSelectedDefinition = (state: unknown, bindings: readonly PlexEditorBinding[] = viewSession?.editors.bindings ?? [],
    unfiltered = false): ReturnType<typeof prepareViewScene> => {
    const current = viewSession?.capture() ?? (() => true);
    const propertyProvider = viewDefinition.capabilities.properties ? createLegacyPropertyProvider(plugin.app, current, node => index.get(node.id)?.file) : undefined;
    let viewDependencies;
    try {viewDependencies = viewDefinition.propertyDependencies?.(state, readViewConfiguration(viewDefinition, settings.canvasViewSettings));} catch { /* Invalid declarations retain the original finite read budget. */ }
    const coldPages = new Map<string, GraphPage | undefined>();
    /** A saved member's exact file may be rendered before the index prepares it. */
    const get = (path: string): GraphPage | undefined => {
      const current = index.get(path);
      if (current || !elastic?.page) return current;
      if (!coldPages.has(path)) coldPages.set(path, elastic.page(path));
      return coldPages.get(path);
    };
    const source: Parameters<typeof plexViewRead>[0] = elastic?.page ? {get,
      neighbours: (page, role) => index.neighbours(page, role), sortNeighbours: rows => index.sortNeighbours(rows),
      titleFor: page => index.titleFor(page), captureSemanticGateRead: () => index.captureSemanticGateRead(),
      isVisiblePage: canDisplayElasticPage, explainRelationship: (source, target) => index.explainRelationship(source, target),
      viewScopeCoverage: path => index.viewScopeCoverage(path), cachedViewRelation: (source, target, role) => index.cachedViewRelation(source, target, role),
    } : index;
    const read = plexViewRead(source, current, elastic ? Math.max(1024, settings.maxItemCount) : settings.maxItemCount, activePath, viewDefinition.hierarchy ? 256 : 0,
      propertyProvider ? {...propertyProvider, viewDependencies} : undefined);
    const sections = viewDefinition.capabilities.sections === true && sectionExpanded
      ? effectiveSectionExpansion && createPlexSectionViewContext(effectiveSectionExpansion, `section-${sectionRevision.current.value}`, expandedSectionIds, index, current) : undefined;
    return prepareViewScene(viewDefinition, read, {get, titleFor: page => index.titleFor(page), detailsFor: readNodeProperties, thumbnailFor: readNodeThumbnail}, activePath, state, settings, current,
      bindings.length ? undefined : centralEditorSize,
      node => unfiltered || !globalFiltering || Boolean(elastic) || filterLayoutMode === "keep" && !settings.groupRelations || matchesNodeFilters(node),
      {translate, unfolded: unfoldedGroups.center === sceneScope ? unfoldedGroups.keys : new Set(), areaHeights: viewSession?.getAreaHeights(), areaWidths: viewSession?.getAreaWidths(), layoutRoot: rooted ? nodeId(sceneScope) : undefined,
        retainedScopes: hierarchyDemand.held, touchControls: touchBranchControls, ...(sections !== undefined ? {sections} : {}),
        ...(elastic ? {document: {...elastic.projection(!unfiltered && findQuery.trim() ? undefined : spatialWindow, spatialSelection, unfiltered ? canDisplayElasticPage : canPresentElasticPage),
          showCrossLinks: elasticCrossLinks}} : {})},
      occurrenceEditorCapable && bindings.length ? {bindings, supports: supportsBoundEditor} : undefined);
  };
  const branchPreflight = useRef<(state: unknown) => boolean>(() => false);
  branchPreflight.current = state => !prepareSelectedDefinition(state).failure;
  useLayoutEffect(/** Refuse a branch-state mutation before it can remove the exact live editor occurrence. */ () =>
    viewSession?.guardState(state => branchPreflight.current(state)), [viewSession, viewLifetime]);
  const preparedDefinitionScene = useMemo(() => classic ? null : prepareSelectedDefinition(viewSession?.state),
    [classic, viewDefinition, viewRevision, viewSession, index, activePath, renderRevision, semanticRevision, settings, centralEditorSize, globalFiltering, filterLayoutMode, predicateEngine, predicate, lenses, matchesOntology, predicateRevision, unfoldedGroups, translate, rooted, sceneScope, occurrenceEditorPolicy, webViewerAvailable, predicateCenter, hierarchyDemand.revision, viewPropertyRevision, effectiveSectionExpansion, expandedSectionIds, sectionExpanded, touchBranchControls, readNodeProperties, elastic ? null : readNodeThumbnail, elastic, elasticCrossLinks, spatialWindow, spatialSelection, Boolean(findQuery.trim())]);
  useLayoutEffect(/** Only an actually admitted selected scene can request finite source frontiers or commit stable side/fold intent. */ () => {
    if (!viewDefinition.hierarchy || !viewSession) return;
    const current = viewSession.capture();
    const projection = preparedDefinitionScene && !preparedDefinitionScene.failure ? preparedDefinitionScene.projection : null;
    // Filtering can hide an expanded branch without collapsing it or retiring its cached candidates.
    hierarchyDemand.synchronize(preparedDefinitionScene?.unfilteredPreparation ?? projection);
    if (current() && viewSession.definition === viewDefinition && viewSession.layoutRoot(nodeId(activePath)) === sceneScope
      && projection?.stateSuggestion !== undefined) viewSession.updateState(projection.stateSuggestion);
  }, [preparedDefinitionScene, viewDefinition, viewSession, viewLifetime, hierarchyDemand.revision]);
  useLayoutEffect(/** Reacquire the exact document and occurrence before restored intent becomes a live editor. */ () => {
    if (classic || !pendingEditorIntent || !viewSession || boundEditorBinding) return;
    const page = index.get(pendingEditorIntent.target.nodeId) ?? elastic?.page?.(pendingEditorIntent.target.nodeId);
    const target = page && restoreOccurrenceEditorTarget(pendingEditorIntent.target, page, supportsBoundEditor);
    if (!target || elastic && target.kind !== "url") return;
    const candidate: PlexEditorBinding = {...pendingEditorIntent, id: "restored-intent", closing: false, target};
    if (prepareSelectedDefinition(viewSession.state, [candidate]).failure) return;
    preserveCameraOnNextLayout.current = true;
    viewSession.editors.open(candidate);
  }, [pendingEditorIntent, viewSession, boundEditorBinding, renderRevision, semanticRevision, viewLifetime, settings, elastic?.documentKey, webViewerAvailable]);
  /** Share expanded child admission between actual strips and sibling duplicate suppression. */
  const expandedChildRelations = useCallback((page: GraphPage, center: GraphPage): Neighbour[] => {
    return classicExpandedChildren(page, center, {identity: page => page.path, neighbours: (page, role) => index.neighbours(page, role)}, settings.maxItemCount,
      child => !globalFiltering || matchesOntology(child)
        && matchesVisibleCandidate(predicateEngine, index, predicate, lenses, child.page, index.titleFor(child.page), child.typeDefinition, center,
          {role: child.role, relationType: child.relationType, linkDirection: child.linkDirection, sourcePath: page.path, targetPath: child.page.path}));
  }, [index, settings.maxItemCount, predicateEngine, predicate, lenses, matchesOntology, globalFiltering, predicateRevision]);
  const classicLayoutRead = useMemo(() => ({...classicRead,
    /** Hidden direct witnesses have no displayed strips from which to suppress a sibling. */
    expandedChildren: (row: Neighbour, role: Role, center: GraphPage): Neighbour[] => {
      if (globalFiltering && (!matchesOntology(row) || !matchesVisibleCandidate(predicateEngine, index, predicate, lenses, row.page, index.titleFor(row.page), row.typeDefinition, center,
        {role, relationType: row.relationType, linkDirection: row.linkDirection, sourcePath: center.path, targetPath: row.page.path}))) return [];
      return expandedChildRelations(row.page, center);
    },
  }), [classicRead, index, expandedChildRelations, globalFiltering, predicateEngine, predicate, lenses, matchesOntology, predicateRevision]);
  const sceneGeometry = useMemo<HostPlexScene>(() => {
    try {
      if (preparedDefinitionScene) {
        if (preparedDefinitionScene.failure) return attentionFallbackScene(index, activePath, settings, centralEditorSize);
        const prepared = preparedDefinitionScene.scene;
        if (viewDefinition.capabilities.document || !globalFiltering || !showCrossLinks) return prepared;
        // Filtered gate numerators describe represented semantic pairs independently of viewport clipping,
        // just as in Compass. The same bounded cached connector pass supplies those real pairs once.
        const edges = [...prepared.edges], result = appendOccurrenceCrossLinks(prepared.nodes, edges, index, settings);
        return {...prepared, edges, crossLinksLimited: result.limited};
      }
      return layoutNeighborhood && classic ? layoutSectionExpansion
        ? classic.sections(layoutSectionExpansion, classicLayoutRead, settings, expandedSectionIds, showCrossLinks, centralEditorSize, true, boundEditorBinding && boundEditorPage ? {binding: boundEditorBinding, page: boundEditorPage} : undefined)
        : classic.layout(layoutNeighborhood, classicLayoutRead, settings, showCrossLinks && globalFiltering, centralEditorSize, true, boundEditorBinding && boundEditorPage ? {binding: boundEditorBinding, page: boundEditorPage} : undefined)
        : {nodes: [], edges: [], zoneAreas: {}, zoneViewports: {}};
    } catch { return attentionFallbackScene(index, activePath, settings, centralEditorSize); }
  // Reader wrappers may change on equivalent source publications. Only expanded-strip filters
  // add geometry inputs; ordinary paint/source wrappers retain the existing measured scene.
  }, [classic, preparedDefinitionScene, scenePolicyKey, sceneGeometryKey, semanticRevision, layoutSectionExpansion, layoutSectionExpansion ? settings : null,
    layoutSectionExpansion ? readNodeThumbnail : null,
    settings.graphDepth === 2 && globalFiltering ? predicate : null, settings.graphDepth === 2 && globalFiltering ? lenses : null,
    settings.graphDepth === 2 ? matchesOntology : null,
    settings.graphDepth === 2 && globalFiltering ? predicateRevision : 0,
    expandedSectionIds, index, layoutRevision, showCrossLinks, globalFiltering, centralEditorSize, viewLifetime, boundEditorBinding, boundEditorPage, nodePropertyRevision]);
  const viewFailed = Boolean(sceneGeometry.failed);
  const scene = useMemo(() => viewFailed || layoutSectionExpansion || !classic ? sceneGeometry : classic.bind(sceneGeometry, layoutNeighborhood),
    [classic, viewFailed, sceneGeometry, layoutNeighborhood, layoutSectionExpansion]);
  /** The menu asks the current layout for its bounded, unfiltered candidates. This read-only
   * pass runs on menu launch and never publishes another scene or acquires new source demand. */
  const collectAutoLensCatalog = (): ReturnType<typeof autoLensCatalog> => {
    let baseline = scene;
    if (globalFiltering || elastic && findQuery.trim()) {
      if (!classic) baseline = prepareSelectedDefinition(viewSession?.state, undefined, true).scene;
      else if (effectiveSectionExpansion) baseline = classic.sections({
        ...effectiveSectionExpansion,
        centerNeighborhood: projectGroups(effectiveSectionExpansion.centerNeighborhood),
        sections: effectiveSectionExpansion.sections.map(section => ({...section, neighborhood: projectGroups(section.neighborhood)})),
      }, classicRead, settings, expandedSectionIds, showCrossLinks, centralEditorSize, true);
      else if (neighborhood) baseline = classic.layout(projectGroups(neighborhood), classicRead, settings, showCrossLinks, centralEditorSize, true);
    }
    const pages = baseline.nodes.map(node => node.page);
    const edges = [...baseline.edges];
    if (showCrossLinks && !elastic && neighborhood) {
      if (classic) appendVisibleCrossLinks(baseline.nodes, edges, index, settings, neighborhood.center.path);
      else appendOccurrenceCrossLinks(baseline.nodes, edges, index, settings);
    }
    const relations: Pick<Neighbour, "relationType" | "typeDefinition">[] = edges.filter(semanticSceneEdge);
    for (const node of baseline.nodes) {
      const members = node.page.transient?.groupMembers ?? [];
      for (const member of members) {pages.push(member.page);relations.push(member);}
      if (!classic || settings.graphDepth !== 2 || effectiveSectionExpansion || node.role === "center"
        || node.page.transient || !neighborhood || node.page.path === boundEditorBinding?.target.nodeId) continue;
      for (const child of classicExpandedChildren(node.page, neighborhood.center, {...classicRead, identity: page => page.path},
        settings.maxItemCount, () => true)) {
        pages.push(child.page);relations.push(child);
      }
    }
    return autoLensCatalog(pages.filter(page => !page.transient), relations, ontologyPairs, readAutoLensTags);
  };
  useLayoutEffect(/** Local placement can reuse the last projected cards' measured envelopes. */ () => {
    elastic?.measurements?.(new Map(scene.nodes.map(node => [occurrenceKey(node), {width: node.width, height: node.height}])));
  }, [elastic?.documentKey, elastic?.measurements, scene.nodes]);
  const classicEditorCounts = useMemo(/** One linear pass rejects ambiguous section copies before native admission. */ () => {
    if (!classic) return null;
    const counts = new Map<string, number>();for (const node of scene.nodes) {const key = classic.editorKey(node, activePath);if (key) counts.set(key, (counts.get(key) ?? 0) + 1);}return counts;
  }, [classic, scene.nodes, activePath]);
  useEffect(/** Restore Compass intent only at a current exact displayed role occurrence. */ () => {
    if (!classic || !pendingEditorIntent || !viewSession || boundEditorBinding) return;
    const page = index.get(pendingEditorIntent.target.nodeId), node = scene.nodes.find(row => classic.editorKey(row, activePath) === pendingEditorIntent.occurrenceId);
    if (!page || !node || classicEditorCounts?.get(pendingEditorIntent.occurrenceId) !== 1
      || node.page.file !== page.file || node.page.url !== page.url) return;
    const target = restoreOccurrenceEditorTarget(pendingEditorIntent.target, page, supportsBoundEditor);
    if (!target) return;
    preserveCameraOnNextLayout.current = true;viewSession.editors.open({...pendingEditorIntent, target});
  }, [classic, classicEditorCounts, pendingEditorIntent, viewSession, boundEditorBinding, scene.nodes, index, activePath, webViewerAvailable]);
  const ZONES = useMemo(() => [...new Set([...Object.keys(scene.zoneAreas), ...Object.keys(scene.zoneViewports)])], [scene.zoneAreas, scene.zoneViewports]);
  const AREA_HEIGHT_CONFIG: Record<string, AreaHeightControl | undefined> = classic?.heightControls ?? Object.fromEntries((scene.areas ?? []).flatMap(area =>
    area.heightPreference ? [[area.id, {kind: "view" as const, key: area.heightPreference.key, min: area.heightPreference.minimum, max: area.heightPreference.maximum}]] : []));
  const AREA_WIDTH_CONFIG: Record<string, {key: string; min: number; max: number; edge: "left" | "right"; value?: number} | undefined> = Object.fromEntries((scene.areas ?? []).flatMap(area =>
    area.widthPreference && area.widthResizeEdge ? [[area.id, {key: area.widthPreference.key, min: area.widthPreference.minimum,
      max: area.widthPreference.maximum, edge: area.widthResizeEdge, value: area.widthPreference.value}]] : []));
  /** Read declared editable sizes; band thickness may intentionally differ from the outer frame. */
  const areaHeight = (zone: string): number => {
    const config = AREA_HEIGHT_CONFIG[zone];
    return config?.kind === "view" ? scene.areas?.find(area => area.id === zone)?.heightPreference?.value ?? viewSession?.getAreaHeights()[config.key] ?? scene.zoneAreas[zone]?.height ?? config.min
      : config ? settings[config.key] : scene.zoneAreas[zone]?.height ?? 0;
  };
  /** Width is opt-in and always belongs to the captured native canvas, never global preferences. */
  const areaWidth = (zone: string): number => {const config = AREA_WIDTH_CONFIG[zone];return config?.value ?? (config ? viewSession?.getAreaWidths()[config.key] : undefined) ?? scene.zoneAreas[zone]?.width ?? 0;};
  /** Classic heights retain their existing settings save; native-session dimensions already persist. */
  const persistAreaSize = (zone: string, axis: "height" | "width" = "height"): void => {if (axis === "height" && AREA_HEIGHT_CONFIG[zone]?.kind !== "view") void plugin.saveSettings(false);};
  /** Literal area names and catalog labels share the same accessible resize/filter controls. */
  const zoneTitle = (zone: string, translator: Translator, arrangement: KplexSettings["lateralArrangement"]): string => {
    const area = scene.areas?.find(area => area.id === zone);
    return area?.label ?? (area?.labelKey ? viewLabel(area.labelKey, translator) : classic?.title(zone, translator, arrangement) ?? zone);
  };
  const buildZoneDisplayLayout = (zone: string, panel: ZoneViewport, nodes: PositionedNode[], filter: string,
    preferences: KplexSettings, _read: GraphIndex, centerPath: string): ZoneDisplayLayout => classic
      ? classic.repack(zone, panel, nodes, filter, preferences, classicRead, centerPath, (node, value) => isEditorOccurrence(node) || matchesZoneFilter(node, value))
      : reflowArea(panel, nodes, filter, (node, value) => isEditorOccurrence(node) || matchesZoneFilter(node, value), scene.areas?.find(area => area.id === zone)?.reflow);
  const areaForNode = (node: PositionedNode): string | null => node.areaId ?? (classic ? scrollZoneForRole(node.role, settings.lateralArrangement) : null);
  const hasEditableAreas = ZONES.some(zone => Boolean(AREA_HEIGHT_CONFIG[zone] || AREA_WIDTH_CONFIG[zone]));
  useEffect(/** A compatible view change cannot leave inert area editing enabled in a decorative-only or empty scene. */ () => {
    if (areaSettingsMode && !hasEditableAreas) onAreaSettingsModeChange(false);
  }, [areaSettingsMode, hasEditableAreas, onAreaSettingsModeChange]);
  const isEditorOccurrence = (node: PositionedNode): boolean => occurrenceEditorPolicy ? occurrenceKey(node) === boundEditorBinding?.occurrenceId : scene.editorOccurrence
    ? occurrenceKey(node) === scene.editorOccurrence : Boolean(classic && node.role === "center");
  const framingOccurrence = (): PositionedNode | undefined => scene.frameOccurrence
    ? scene.nodes.find(node => occurrenceKey(node) === scene.frameOccurrence) : scene.nodes.find(node => node.role === "center");
  /** Resolve the current admitted root/entry, never a global active canvas or independent attention target. */
  const navigationNode = (): PositionedNode | undefined => scene.nodes.find(node => occurrenceKey(node) === (scene.projection?.root ?? scene.entryOccurrence))
    ?? (classic ? scene.nodes.find(node => node.role === "center") : undefined);
  /** Duplicate canonical notes retain separate pointer gestures; legacy path identity remains compatible. */
  const isDraggedNode = (node: PositionedNode): boolean => Boolean(nodeDrag && (nodeDrag.occurrenceId
    ? occurrenceKey(node) === nodeDrag.occurrenceId : node.page.path === nodeDrag.path));
  const sceneNodeKeys = useMemo(/** Capture unique reconciliation keys for this scene without changing mutable canonical page identity. */ () => {
    const occurrences = new Map<string, number>();
    return new Map(scene.nodes.map(/** Keep renamed endpoints and new-name placeholders distinct even if geometry rebuilds before their authoritative handover. */ (node) => {
      const path = node.page.path;
      const occurrence = occurrences.get(path) ?? 0;
      occurrences.set(path, occurrence + 1);
      // Encode the pair: vault paths are opaque strings and can contain any delimiter. Ordinary
      // scenes keep one stable key per path; only an intermediate collision needs an occurrence.
      return [node, node.occurrenceId ?? JSON.stringify([path, occurrence])];
    }));
  }, [scene.nodes]);
  const admittedBoundEditor = scene.boundEditors?.find(item => item.binding.id === boundEditorBinding?.id);
  const admittedBoundNode = admittedBoundEditor ? scene.nodes.find(node => occurrenceKey(node) === admittedBoundEditor.binding.occurrenceId) : undefined;
  if (admittedBoundEditor && admittedBoundNode) {
    const previous = retainedBoundEditor.current;
    retainedBoundEditor.current = {id: admittedBoundEditor.binding.id,
      page: previous?.id === admittedBoundEditor.binding.id ? previous.page : {...admittedBoundEditor.page}, node: admittedBoundNode};
  }
  if (!boundEditorBinding) retainedBoundEditor.current = null;
  const currentBoundHost = retainedBoundEditor.current?.id === boundEditorBinding?.id ? retainedBoundEditor.current : null;
  const boundOccurrenceRemoved = Boolean((classic || elastic) && boundEditorBinding && currentBoundHost && !admittedBoundEditor);
  const centralEditorNode = useMemo(() => centralEditorAvailable
    ? occurrenceEditorPolicy ? admittedBoundNode ?? currentBoundHost?.node ?? null : scene.nodes.find(isEditorOccurrence) ?? null
    : null, [centralEditorAvailable, occurrenceEditorPolicy, scene.nodes, boundEditorBinding, admittedBoundNode]);
  const centralEditorPage = occurrenceEditorPolicy ? currentBoundHost?.page ?? null : centralEditorAvailable ? persistentNeighborhood?.center ?? null : null;
  const propertiesFile = (centralEditorPage ?? scene.nodes.find(/** Root identity stays independent of attention in rooted views. */ node => node.role === "center")?.page)?.file ?? null;
  useLayoutEffect(/** The actual open document owns Properties; collapsing restores this view's rendered root/center. */ () => {
    onPropertiesFileChange?.(propertiesFile);
    return () => onPropertiesFileChange?.(undefined);
  }, [onPropertiesFileChange, propertiesFile, propertiesFile?.path]);
  const centralEditorGeometry = useRef<{node: PositionedNode | null; page: GraphPage | null; clip?: ZoneViewport}>({node: centralEditorNode, page: centralEditorPage});
  centralEditorGeometry.current = {node: centralEditorNode, page: centralEditorPage};
  const thumbnailLoader = useMemo(/** Remote fallback reads current permission independently of React's render timing. */ () =>
    youtubeThumbnailLoader(/** The existing settings owner grants only an explicit opt-in. */ () => plugin.settings.allowRemoteNodeImages === true), [plugin]);
  const visualRefreshTimers = useRef(new Map<string, number>());
  const visualPages = useMemo(() => [...new Map(
    scene.nodes.filter((node) => !node.page.transient).map((node) => [node.page.path, node.page]),
  ).values()], [scene.nodes]);
  const visualPageByPath = useMemo(() => new Map(visualPages.map((page) => [page.path, page])), [visualPages]);
  useEffect(/** Cached-field views refresh only admitted current files; real note edits retain normal index maintenance. No body read or semantic notification is requested here. */ () => {
    if (!viewDefinition.capabilities.properties && !viewSettings.commonNodeProperties?.some(row => row.visible) && !Object.values(viewSettings.noteTypeProperties ?? {}).some(rows => rows.some(row => row.visible))) return;
    const current = viewSession?.capture() ?? (() => true);
    let alive = true;
    const ref = plugin.app.metadataCache.on("changed", /** Late metadata from a retired view or replaced native file has no presentation authority. */ file => {
      if (!alive || !current() || visualPageByPath.get(file.path)?.file !== file || plugin.app.vault.getFileByPath(file.path) !== file) return;
      const page = visualPageByPath.get(file.path)!;
      const lines = nodePropertyReader(plugin.app, viewSettings.noteTypeProperties, viewSettings.commonNodeProperties, measureProperties)(page);
      const displayed = scene.nodes.find(node => node.page === page && !node.page.transient)?.propertyLines ?? [];
      if (JSON.stringify(lines) !== JSON.stringify(displayed)) refreshNodeProperties(revision => alive && current() ? revision + 1 : revision);
      if (viewDefinition.capabilities.properties) refreshViewProperties(/** Retain the lifetime fence even if React delays this state updater. */ revision => alive && current() ? revision + 1 : revision);
    });
    return /** Exact view-owned listener is retired before replacement/unmount. */ () => {alive = false; plugin.app.metadataCache.offref(ref);};
  }, [plugin, viewDefinition, viewLifetime, viewSession, visualPageByPath, viewSettings.noteTypeProperties, viewSettings.commonNodeProperties, measureProperties, scene.nodes]);
  useEffect(/** Resolve visible imagery under one consent epoch and retire publication on teardown. */ () => {
    let cancelled = false;
    const revision = index.getNodeVisualRevision();
    if (!visualPages.length) {
      setNodeVisuals(/** An already empty scene has no visual geometry to retire. */ current => current.size ? new Map() : current);
      return () => { cancelled = true; };
    }
    const releaseView = viewSession?.own(() => {cancelled = true;});
    void index.resolveNodeVisuals(visualPages).then(/** Reject results resolved before a permission change. */ (resolved) => {
      if (!cancelled && revision === index.getNodeVisualRevision()) {
        setNodeVisuals(/** Recheck the epoch at publication. Equivalent results must retain identity
         * because a thumbnail can change scene geometry and start another visible resolution. */ current => {
          if (cancelled || revision !== index.getNodeVisualRevision()) return current;
          if (current.size === resolved.size && [...resolved].every(/** Reuse the current frame when its complete presentation is equal. */ ([path, visual]) => {
            const previous = current.get(path);
            return previous?.src === visual.src && previous.path === visual.path && previous.mode === visual.mode
              && previous.alt === visual.alt && previous.youtubeId === visual.youtubeId;
          })) return current;
          return resolved;
        });
      }
    });
    return () => { cancelled = true; releaseView?.(); };
  }, [viewSession, viewLifetime, index, visualPages, settings.thumbnailProperty, settings.nodeImageProperty, settings.attachmentImageDisplay, settings.allowRemoteNodeImages, renderRevision]);
  useEffect(/** Subscribe only this surface's visible metadata; pending work retires with its consent policy. */ () => {
    let cancelled = false;
    /** Refresh a visible node without acquisition; epoch checks also protect deferred React updaters. */
    const refreshVisibleVisual = (page: GraphPage) => {
      index.invalidateNodeVisual(page.path);
      const revision = index.getNodeVisualRevision();
      void index.resolveNodeVisuals([page]).then(/** Fence the promise before scheduling any state update. */ (resolved) => {
        if (cancelled || revision !== index.getNodeVisualRevision()) return;
        setNodeVisuals(/** A queued updater must still belong to this effect and consent epoch. */ (current) => {
          if (cancelled || revision !== index.getNodeVisualRevision()) return current;
          const next = new Map(current);
          const visual = resolved.get(page.path);
          if (visual) next.set(page.path, visual); else next.delete(page.path);
          return next;
        });
      });
    };
    const ref = plugin.app.metadataCache.on("changed", (file) => {
      const page = visualPageByPath.get(file.path);
      if (!page) return;
      // Frontmatter is already in MetadataCache, so refresh immediately. Dataview-style inline
      // fields reach K-Plex's parsed-body cache through the normal incremental patch shortly after;
      // one debounced follow-up catches that state without forcing a file read or semantic emit.
      refreshVisibleVisual(page);
      const pending = visualRefreshTimers.current.get(page.path);
      if (pending !== undefined) window.clearTimeout(pending);
      visualRefreshTimers.current.set(page.path, window.setTimeout(() => {
        visualRefreshTimers.current.delete(page.path);
        const currentPage = visualPageByPath.get(page.path);
        if (currentPage) refreshVisibleVisual(currentPage);
      }, 3500));
    });
    return () => {
      cancelled = true;
      plugin.app.metadataCache.offref(ref);
      for (const timer of visualRefreshTimers.current.values()) window.clearTimeout(timer);
      visualRefreshTimers.current.clear();
    };
  }, [plugin, index, visualPageByPath, settings.thumbnailProperty, settings.nodeImageProperty, settings.attachmentImageDisplay, settings.allowRemoteNodeImages]);
  const clipboardOwner = useMemo(/** A successor view in the same DOM must not inherit outgoing cleanup. */ () => ({}), [viewLifetime]);
  useEffect(/** A retired/migrated canvas releases clipboard captures without invalidating another canvas's copy. */ () => {
    return () => {plugin.nodeLinkClipboard?.retireOwner(clipboardOwner);};
  }, [plugin, clipboardOwner]);
  useEffect(/** Check the initial stationary center, with no timer reset on ordinary graph progress. */ () => {
    if (!classic || initialCenterChecked.current) return;
    const element = viewport.current, owner = element?.ownerDocument, view = owner?.defaultView;
    if (!element || !owner || !view) return;
    let alive = true, releaseWatch: (() => void) | null = null;
    const visible = (): boolean => alive && !owner.hidden && element.ownerDocument === owner
      && recoveryCenter.current === activePath && plugin.isKplexLeafVisible(hostLeaf);
    /** Hidden/replaced surfaces never acquire repair work; a still-unchecked reveal gets a fresh delay. */
    const reconcile = (): void => {
      if (!visible()) {releaseWatch?.(); releaseWatch = null; return;}
      if (releaseWatch || initialCenterChecked.current) return;
      releaseWatch = startCenterWatchdog({
        schedule: (run, delay) => {const timer = view.setTimeout(run, delay); return () => view.clearTimeout(timer);},
        sourceReady: () => index.isCenterRecoverySourceReady(),
        localReady: () => index.hasLocalBaseline(),
        subscribe: changed => index.subscribePresentation(changed),
        check: /** A pending or retired attempt must not consume this view's startup recovery. */ async (trigger, isCurrent) => {
          if (!isCurrent() || !visible()) return true;
          const complete = await index.recheckVisibleCenter(activePath, centerRelationCounts(recoveryNeighborhood.current), trigger, () => isCurrent() && visible());
          if (complete && isCurrent() && visible()) initialCenterChecked.current = true;
          return complete;
        },
      });
    };
    const releaseVisibility = plugin.subscribeKplexVisibility(reconcile);
    const closed = (): void => {alive = false; releaseWatch?.(); releaseWatch = null;};
    owner.addEventListener("visibilitychange", reconcile); view.addEventListener("pagehide", closed, {once: true});
    reconcile();
    return /** Release the exact owning document, timer, readiness subscription and view generation. */ () => {
      closed(); releaseVisibility(); owner.removeEventListener("visibilitychange", reconcile); view.removeEventListener("pagehide", closed);
    };
  }, [plugin, index, hostLeaf, activePath, classic]);
  const cameraElement = useRef<HTMLDivElement | null>(null);
  const cameraMotion = useRef(new CameraMotion());
  const centralEditorOverlayElement = useRef<HTMLDivElement | null>(null);
  const compassElement = useRef<SVGSVGElement | null>(null);
  const compassCenter = useRef<{element: HTMLElement | null; owner: Document; left: number; top: number; width: number; height: number} | null>(null);
  const compassPreferences = useRef(paintSettings.colorPreferences);
  compassPreferences.current = paintSettings.colorPreferences;
  const compassOpacity = useRef(0);
  const compassSync = useRef<() => boolean>(/** No follower can start before a committed viewport owner exists. */ () => false);
  const cameraWritePending = useRef(false);
  const cameraFrame = useRef<number | null>(null);
  const cameraFrameWindow = useRef<Window | null>(null);
  const zoneScrollRefs = useRef<Partial<Record<ScrollZone, HTMLDivElement>>>({});
  const camera = useRef({ x: 0, y: 0, scale: 1 });
  const committedCamera = useRef({...camera.current});
  const cameraFlushRevision = useRef(0);
  const cameraAtRender = {...camera.current}, cameraFlushAtRender = cameraFlushRevision.current;
  const publishPublicScene = useRef<()=>void>(/** No API frame exists before the first committed scene. */ ()=>{});
  const cameraIntentPlaced = useRef(false);
  const previousCameraViewport = useRef<{width: number; height: number} | null>(null);
  const automaticFit = useRef<{ path: string; camera: FitCamera } | null>(null);
  const hierarchyInitialFrame = useRef<{key: string; settled: boolean} | null>(null);
  const miniNamePrefix = useId();
  const previousSidecarOpen = useRef(sidecarOpen);
  const reframeSidecarViewport = useRef<() => void>(/** Deferred native transitions use only the latest composed scene/settings. */ () => {});
  const fitCurrentScene = useRef<() => void>(/** Native resize callbacks must wait for the first composed scene fit. */ () => {});
  const [hover, setHover] = useState<HoverState>(null);
  const [crossLinkPeek, setCrossLinkPeek] = useState<Exclude<HoverState, { kind: "edge" }>>(null);
  const hoverHighlight = useRef<HoverHighlight<Exclude<HoverState, null>> | null>(null);
  const hoverPreview = useRef<HoverPreview | null>(null);
  const edgeTooltipTimer = useRef<number | null>(null);
  const edgeTooltipPoint = useRef<Point>({ x: 0, y: 0 });
  const [edgeHoverTooltip, setEdgeHoverTooltip] = useState<EdgeHoverTooltip>(null);
  const [zoneScrollTop, setZoneScrollTop] = useState<ScrollValues>({ ...EMPTY_SCROLLS });
  const [zoneFilterOpen, setZoneFilterOpen] = useState<ZoneBooleanMap>({});
  const [zoneFilters, setZoneFilters] = useState<ZoneStringMap>({});
  const [pendingNodeFlair, setPendingNodeFlair] = useState<{ path: string; requestedAt: number } | null>(null);
  const [activeNodeFlair, setActiveNodeFlair] = useState<string | null>(null);
  const [flairFilterZone, setFlairFilterZone] = useState<ScrollZone | null>(null);
  const flairClearTimer = useRef<number | null>(null);
  const flairPendingTimer = useRef<number | null>(null);
  const [expandedScrollTop, setExpandedScrollTop] = useState<Record<string, number>>({});
  const historyDragHover = useRef<HTMLElement | null>(null);
  const [connectDrag, setConnectDrag] = useState<ConnectDrag | null>(null);
  const savedGateCapture = useRef<ConnectDrag["savedSource"]>(undefined);
  const [nodeDrag, setNodeDrag] = useState<NodeDrag | null>(null);
  const spatialPointer = useRef<SpatialPointer | null>(null);
  const previousSpatialDocument = useRef<string | undefined>(undefined);
  const retainedSpatialDocument = useRef<string | null>(null);
  const nativeNodeDrag = useRef<NodeLinkDragSource | null>(null);
  const releaseGroupDrag = useRef<(() => void) | null>(null);
  useEffect(/** Navigation and owner-document teardown retire only this view's accepted native drag. */ () => () => {
    finishNodeLinkDrag(plugin.app, nativeNodeDrag.current);
    nativeNodeDrag.current = null;
  }, [plugin, activePath]);
  const [areaHover, setAreaHover] = useState<AreaHoverState>(null);
  const areaOutline = useRef<HoverHighlight<Exclude<AreaHoverState, null>> | null>(null);
  const [externalDropZone, setDropZone] = useState<GateRole | "center" | null>(null);
  const [externalDropTip, setExternalDropTip] = useState<CanvasDropTip | null>(null);
  const [folderDropId, setFolderDropId] = useState<string | null>(null);
  /** Clear all native previews together, including the exact folder body highlighted by a move. */
  const setExternalDropZone = (zone: GateRole | "center" | null, tip: CanvasDropTip | null = null, folderId: string | null = null): void => {
    setDropZone(zone);
    setExternalDropTip(tip);
    setFolderDropId(folderId);
  };
  const [propertyDropArea, setPropertyDropArea] = useState<string | null>(null);
  const [spatialDropReady, setSpatialDropReady] = useState(false);
  const externalDropPoint = useRef<Point | null>(null);
  const [resizingArea, setResizingArea] = useState<ScrollZone | null>(null);
  const areaResizeDrag = useRef<AreaResizeDrag | null>(null);
  const areaResizeFrame = useRef<{ owner: Window; id: number } | null>(null);
  const pendingAreaSize = useRef<{ zone: ScrollZone; axis: "height" | "width"; value: number } | null>(null);
  useEffect(/** Accept later settings edits after the local pointer gesture has released ownership. */ () => {
    if (!areaResizeDrag.current) setAreaHeightOverrides({});
  }, [viewSettings.parentMaxHeight, viewSettings.childMaxHeight, viewSettings.friendMaxHeight, viewSettings.siblingMaxHeight]);
  const panDrag = useRef<{ pointerId: number; button: number; pointerType: string; x: number; y: number; cx: number; cy: number; moved: boolean; sourceEdgeId?: string } | null>(null);
  const areaSettingsDismissPointer = useRef<{ pointerId: number; startClientX: number; startClientY: number } | null>(null);
  const touchPointers = useRef(new Map<number, Point>());
  const pinchGesture = useRef<{ startDistance: number; worldMidpoint: Point; startScale: number } | null>(null);
  const suppressActivateUntil = useRef(0);
  const suppressSyntheticClickUntil = useRef(0);
  const suppressNativeDoubleClickUntil = useRef(0);
  const touchDoubleTap = useRef(new DoubleTapGesture());
  const layoutSaveTimer = useRef<number | null>(null);
  const preserveCameraOnNextLayout = useRef(false);
  const displayResizePending = useRef(false);
  const displayResizeLayout = useRef(false);
  const measuredViewport = useRef({ width: 0, height: 0 });
  const suppressAutoFitUntil = useRef(0);
  /** Body ownership ends at cancellation, release, pinch takeover, or view retirement. */
  const retireSpatialPointer = (retainTouch = false): SpatialPointer | null => {
    const pointer = spatialPointer.current;
    if (!pointer) return null;
    spatialPointer.current = null;
    if (pointer.plan) hints.current?.moving(0);
    currentElastic.current?.setMovementPending?.(false);
    if (pointer.hold !== null) pointer.owner.clearTimeout(pointer.hold);
    pointer.preview?.dispose();
    pointer.root.classList.remove("is-editing-spatial-document");
    if (pointer.moved) {
      suppressActivateUntil.current = Date.now() + 220;
      suppressNativeDoubleClickUntil.current = Date.now() + 220;
    }
    if (!retainTouch && pointer.touch) {
      touchPointers.current.delete(pointer.pointerId);
      if (!touchPointers.current.size) pointer.root.classList.remove("is-touch-gesturing");
    }
    if (!retainTouch && pointer.root.hasPointerCapture(pointer.pointerId)) pointer.root.releasePointerCapture(pointer.pointerId);
    return pointer;
  };
  useLayoutEffect(/** A locked or retired document cannot receive a late body edit. */ () => {
    const root = viewport.current, owner = root?.ownerDocument.defaultView;
    if (!root || !owner || !elastic) return;
    const cancelOnBlur = /** Blur retires capture and preview in the actual owning window. */ (): void => { retireSpatialPointer(); };
    owner.addEventListener("blur", cancelOnBlur);
    return () => { owner.removeEventListener("blur", cancelOnBlur); retireSpatialPointer(); };
  }, [elastic?.documentKey, elastic?.readOnly, viewLifetime, activePath]);
  /** Reflow the current source outline without changing camera, editor document or native command ownership. */
  const updateSectionFolds = (updater: (current: Set<string>) => Set<string>): void => {
    if (viewDefinition.capabilities.sections !== true || !sectionExpansion) return;
    // Folding is an outline operation, not navigation. Preserve the user's exact viewport while
    // the transient section scene reflows around the changed subtree.
    preserveCameraOnNextLayout.current = true;
    // Folding changes only the transient outline. ResizeObserver can fire while relation clusters
    // reflow; suppress auto-fit briefly so the camera remains *exactly* where the user left it.
    suppressAutoFitUntil.current = Date.now() + 2500;
    setExpandedSectionIds(updater);
    retainFocusedEditorOwner();
  };
  /** Obsidian's ancestor leaf can claim command routing on a retained-focus control click.
   * Reuse the actual live native focus owner only while its content still owns DOM focus;
   * this neither selects a document nor brings a background editor into focus. */
  const retainFocusedEditorOwner = (): void => {
    const mount = viewport.current?.querySelector<HTMLElement>(".kplex-central-editor-leaf-host");
    if (mount?.contains(mount.ownerDocument.activeElement)) focusEmbeddedMarkdown(mount);
  };
  /** Explicitly request or retire only the declared central source, preserving already-focused native input. */
  const toggleCentralSections = (): void => {
    if (viewDefinition.capabilities.sections !== true || sectionEditorAvailable) return;
    preserveCameraOnNextLayout.current = true;
    suppressAutoFitUntil.current = Date.now() + 2500;
    sectionRequestedDocument.current = sectionExpanded ? null : sectionDocument;
    setSectionExpanded(!sectionExpanded);
    retainFocusedEditorOwner();
  };
  const sceneTransitionTimer = useRef<number | null>(null);
  const sceneTransitionTimerWindow = useRef<Window | null>(null);
  const lastTransitionScene = useRef<string | null>(null);
  const transitionScene = JSON.stringify([viewDefinition.id, sceneScope]);
  const transitionPath = useRef(sceneScope);
  const pathChangedThisRender = transitionPath.current !== sceneScope;
  const enteringTransitionScene = lastTransitionScene.current !== transitionScene;
  const touchLongPress = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    timer: number;
    nodePath?: string;
    edgeId?: string;
  } | null>(null);

  const pendingGateLongPress = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    timer: number;
    element: HTMLSpanElement;
    nodePath: string;
    gate: GateSide;
  } | null>(null);

  const cancelTouchLongPress = () => {
    if (touchLongPress.current) window.clearTimeout(touchLongPress.current.timer);
    touchLongPress.current = null;
  };

  const cancelPendingGateLongPress = () => {
    if (pendingGateLongPress.current) window.clearTimeout(pendingGateLongPress.current.timer);
    pendingGateLongPress.current = null;
  };

  useEffect(() => () => {
    cancelTouchLongPress();
    cancelPendingGateLongPress();
  }, []);

  useEffect(() => plugin.subscribeNodeFlair((path) => {
    if (flairClearTimer.current !== null) window.clearTimeout(flairClearTimer.current);
    if (flairPendingTimer.current !== null) window.clearTimeout(flairPendingTimer.current);
    setActiveNodeFlair(null);
    setFlairFilterZone(null);
    setPendingNodeFlair({ path, requestedAt: Date.now() });
    flairPendingTimer.current = window.setTimeout(() => {
      flairPendingTimer.current = null;
      setPendingNodeFlair((current) => current?.path === path ? null : current);
    }, 15000);
  }), [plugin]);

  useEffect(() => () => {
    if (flairClearTimer.current !== null) window.clearTimeout(flairClearTimer.current);
    if (flairPendingTimer.current !== null) window.clearTimeout(flairPendingTimer.current);
  }, []);

  const clearEdgeTooltip = () => {
    if (edgeTooltipTimer.current !== null) window.clearTimeout(edgeTooltipTimer.current);
    edgeTooltipTimer.current = null;
    setEdgeHoverTooltip(null);
  };

  /** Clear both immediate instructions and the separate preview/highlight candidates. */
  const clearHoverIntent = (clearActive = false) => {
    hints.current?.hover(null);
    hoverPreview.current?.clear();
    hoverHighlight.current?.clear(clearActive);
    clearEdgeTooltip();
    if (clearActive) setHover(null);
  };

  useEffect(/** Native previews share one owner across regular thoughts and expanded rows. */ () => {
    const element = viewport.current;
    if (!element) return;
    const intent = new HoverPreview();
    hoverPreview.current = intent;
    const release = bindHoverPreview(element, intent);
    const releaseVisibility = plugin.subscribeKplexVisibility(/** Background native leaves cannot retain preview candidates. */ () => {
      if (!plugin.isKplexLeafVisible(hostLeaf)) intent.clear();
    });
    return () => {releaseVisibility(); release(); if (hoverPreview.current === intent) hoverPreview.current = null;};
  }, [plugin, hostLeaf, activePath, Boolean(neighborhood)]);

  useEffect(/** Each rendered graph owns its modifier listeners and delayed activation. */ () => {
    const element = viewport.current;
    if (!element) return;
    const intent = new HoverHighlight<Exclude<HoverState, null>>(element.ownerDocument.defaultView ?? window, viewSettings.hoverHighlightRequiresAlt, setHover, 750, {
      accepts: /** Only real node/gate candidates can request a temporary crosslink projection. */ target => target.kind !== "edge",
      publish: /** Connector hover and untrusted/touch candidates retain ordinary highlighting only. */ target => setCrossLinkPeek(target?.kind === "node" || target?.kind === "gate" ? target : null),
    });
    hoverHighlight.current = intent;
    setHover(null);
    const release = bindHoverHighlight(element, intent);
    const releaseVisibility = plugin.subscribeKplexVisibility(/** Hidden native leaves cannot retain stationary mouse candidates. */ () => {
      if (!plugin.isKplexLeafVisible(hostLeaf)) intent.clear();
    });
    return () => { releaseVisibility(); release(); if (hoverHighlight.current === intent) hoverHighlight.current = null; };
  }, [plugin, hostLeaf, viewSettings.hoverHighlightRequiresAlt, activePath, Boolean(neighborhood)]);

  /** Route nodes, gates and connectors through the same surface-owned intent. */
  const scheduleHoverIntent = (next: Exclude<HoverState, null>, event: {altKey: boolean; pointerType: string; isTrusted?: boolean}) => {
    clearEdgeTooltip();
    hoverHighlight.current?.enter(next, event);
  };

  const edgeTooltipPosition = (clientX: number, clientY: number): Point => {
    const el = viewport.current;
    if (!el) return { x: 12, y: 12 };
    const rect = el.getBoundingClientRect();
    return {
      x: Math.max(8, Math.min(el.clientWidth - 260, clientX - rect.left + 14)),
      y: Math.max(8, Math.min(el.clientHeight - 110, clientY - rect.top + 14)),
    };
  };

  const scheduleEdgeHover = (edge: PositionedEdge, event: PointerEvent<SVGPathElement>) => {
    if (event.pointerType === "touch") return;
    scheduleHoverIntent({ kind: "edge", id: edge.id }, event);
    if (scene.nodes.some(node => (node.page.path === edge.sourcePath || node.page.path === edge.targetPath) && node.page.transient?.kind === "group")) return;
    edgeTooltipPoint.current = edgeTooltipPosition(event.clientX, event.clientY);
    edgeTooltipTimer.current = window.setTimeout(() => {
      edgeTooltipTimer.current = null;
      const text = edgeEvidenceTooltipText(index, edge, translate);
      if (!text) return;
      const point = edgeTooltipPoint.current;
      setEdgeHoverTooltip({ edgeId: edge.id, left: point.x, top: point.y, text });
    }, 1000);
  };

  const moveEdgeHover = (edge: PositionedEdge, event: PointerEvent<SVGPathElement>) => {
    if (event.pointerType === "touch") return;
    const point = edgeTooltipPosition(event.clientX, event.clientY);
    edgeTooltipPoint.current = point;
    setEdgeHoverTooltip((current) => current?.edgeId === edge.id
      ? { ...current, left: point.x, top: point.y }
      : current);
  };

  useEffect(/** Restore only this current view/scope’s bounded outline preference; source data is reacquired by its existing owner. */ () => {
    transitionPath.current = sceneScope;
    const restored = viewSession?.definition === viewDefinition && viewDefinition.capabilities.sections
      ? viewSession.readTransient(viewDefinition.id, nodeId(activePath))?.sections : undefined;
    sectionRequestedDocument.current = restored?.expanded ? sectionDocument : null;
    setSectionExpanded(restored?.expanded ?? false);
    setSectionExpansion(null);
    setExpandedSectionIds(new Set(restored?.unfolded ?? []));
    sectionFoldCenter.current = restored?.expanded ? sectionDocument : null;
  }, [sceneScope, viewLifetime]);

  useEffect(/** Passive follow has no transition timer or arrival delay; deliberate navigation keeps its temporary transition. */ () => {
    const enteringScene = lastTransitionScene.current !== transitionScene;
    lastTransitionScene.current = transitionScene;
    const viewWindow = viewport.current?.ownerDocument.defaultView ?? window;
    if (sceneTransitionTimer.current !== null) (sceneTransitionTimerWindow.current ?? viewWindow).clearTimeout(sceneTransitionTimer.current);
    sceneTransitionTimer.current = null;
    sceneTransitionTimerWindow.current = null;
    // Returning focus can change an attention/follow origin without changing a rooted scene.
    // Only a new root/view owns arrival opacity; source catch-up retains its connectors.
    const animate = !viewDefinition.capabilities.document && enteringScene && navigationOrigin !== "follow" && settings.animationSpeed > 0;
    setSceneTransitioning(animate);
    if (!animate) return;
    sceneTransitionTimerWindow.current = viewWindow;
    sceneTransitionTimer.current = viewWindow.setTimeout(/** Retire this center's temporary deliberate-transition state. */ () => {
      sceneTransitionTimer.current = null;
      sceneTransitionTimerWindow.current = null;
      setSceneTransitioning(false);
    }, settings.animationSpeed <= 0 ? 0 : Math.max(140, Math.round(620 / Math.max(0.25, settings.animationSpeed))));
  }, [transitionScene, navigationOrigin, settings.animationSpeed]);

  useEffect(() => {
    if (!sectionEditorAvailable || !sectionExpanded) return;
    preserveCameraOnNextLayout.current = true;
    suppressAutoFitUntil.current = Date.now() + 2500;
    setSectionExpanded(false);
    setSectionExpansion(null);
    setExpandedSectionIds(new Set());
    sectionFoldCenter.current = null;
  }, [sectionEditorAvailable, sectionExpanded]);

  useEffect(() => {
    if (centralEditorAvailable || !centralEditorMaximized) return;
    preserveCameraOnNextLayout.current = true;
    suppressAutoFitUntil.current = Date.now() + 2500;
    restoreCentralEditorCamera.current = centralEditorRestoreCamera.current !== null;
    setCentralEditorMaximized(false);
  }, [centralEditorAvailable, centralEditorMaximized]);

  useEffect(/** Load this center's outline and fence late results when expansion or its native owner changes. */ () => {
    let cancelled = false;
    const currentView = viewSession?.capture() ?? (() => true);
    /** Rerooting is distinct from a view lifetime; an old read must lose authority immediately. */
    const currentSource = (): boolean => !cancelled && currentView() && sectionRequestedDocument.current === sectionDocument && sectionDocumentOwner.current === sectionDocument
      && (viewDefinition.sectionSource !== "layout-root" || !viewSession || viewSession.layoutRoot(nodeId(activePath)) === sectionDocument);
    if (!viewDefinition.capabilities.sections || !sectionExpanded || sectionRequestedDocument.current !== sectionDocument
      || !sectionDocumentPage?.file || sectionDocumentPage.file.extension !== "md") {
      setSectionExpansion(null);
      return () => { cancelled = true; };
    }
    void buildCentralSectionExpansion(plugin, index, sectionDocumentPage, currentSource).then((expanded) => {
      if (!currentSource()) return;
      if (!expanded) {
        setSectionExpansion(null);
        setSectionExpanded(false);
        return;
      }
      setSectionExpansion(expanded);
      setExpandedSectionIds((current) => {
        const expandable = new Set(expanded.sections.filter((section) => section.childIds.length).map((section) => section.id));
        if (sectionFoldCenter.current !== expanded.centerPath) {
          sectionFoldCenter.current = expanded.centerPath;
          return expandable;
        }
        return new Set([...current].filter((id) => expandable.has(id)));
      });
      setSceneTransitioning(true);
      const viewWindow = viewport.current?.ownerDocument.defaultView ?? window;
      if (sceneTransitionTimer.current !== null) (sceneTransitionTimerWindow.current ?? viewWindow).clearTimeout(sceneTransitionTimer.current);
      sceneTransitionTimerWindow.current = viewWindow;
      sceneTransitionTimer.current = viewWindow.setTimeout(/** Retire the outline arrival in the window that created its timer. */ () => {
        sceneTransitionTimer.current = null;
        sceneTransitionTimerWindow.current = null;
        setSceneTransitioning(false);
      }, settings.animationSpeed <= 0 ? 0 : Math.max(140, Math.round(620 / Math.max(0.25, settings.animationSpeed))));
    }).catch(/** Failed explicit source loading stays retryable and cannot publish after retirement. */ () => {
      if (!currentSource()) return;
      sectionRequestedDocument.current = null;
      setSectionExpanded(false);setSectionExpansion(null);setExpandedSectionIds(new Set());
      new Notice(translate("graph.sectionLoadFailed"));
    });
    return () => { cancelled = true; };
  }, [sectionExpanded, sectionDocumentPage?.path, sectionDocumentPage?.mtime, plugin, index, settings.animationSpeed, viewDefinition, viewLifetime]);
  /** Keep native editor geometry in viewport coordinates; expose camera scale only to opt-in Markdown content, never host canvases. */
  const syncCentralEditorOverlay = (): void => {
    const overlay = centralEditorOverlayElement.current;
    // Native wheel listeners outlive the render that installed them. Read current geometry so
    // zoom works after enabling the editor or selecting a different file, without requiring pan.
    const { node, page, clip } = centralEditorGeometry.current;
    if (!overlay || !node || !page) return;
    if (overlay.classList.contains("is-native-view-fullscreen")) return;
    const current = camera.current;
    const canvasHeight = viewport.current?.clientHeight ?? node.height;
    const sceneTools = viewport.current?.querySelector<HTMLElement>(".kplex-scene-tools");
    const footerControls = Array.from(viewport.current?.querySelectorAll<HTMLElement>(".kplex-layout-controls") ?? []);
    const canvas = {width: viewport.current?.clientWidth ?? node.width, height: canvasHeight,
      topInset: sceneTools?.offsetHeight ? sceneTools.offsetTop + sceneTools.offsetHeight + 4 : 4,
      bottomInset: footerControls.reduce(/** Recovery buttons must also clear existing canvas footer controls. */
        (inset, control) => control.offsetHeight ? Math.max(inset, canvasHeight - control.offsetTop + 4) : inset, 4)};
    // Read the single native host before writing frame geometry; do not measure every graph node.
    const content = overlay.querySelector<HTMLElement>(".kplex-central-editor-content");
    const inset = {left: content?.offsetLeft ?? 7, top: content?.offsetTop ?? 7};
    const toolbarElement = overlay.querySelector<HTMLElement>(".kplex-central-editor-toolbar");
    const toolbarHeight = toolbarElement?.offsetHeight ?? 30;
    const buttons = Array.from(toolbarElement?.querySelectorAll("button") ?? []);
    const minimumToolbarWidth = buttons.reduce(/** Keep actual native controls plus a small title allowance reachable in a thin visible slice. */
      (width, button) => width + button.offsetWidth, 30) + Math.max(0, buttons.length - 1) * 2;
    const frame = editorOverlayFrame(node, current, canvas, overlay.classList.contains("is-maximized"));
    const body = {left: frame.left + inset.left, top: frame.top + inset.top,
      width: Math.max(1, frame.width - 2 * inset.left), height: Math.max(1, frame.height - 2 * inset.top)};
    const area = clip ? {left: current.x + clip.left * current.scale, top: current.y + clip.top * current.scale,
      width: clip.width * current.scale, height: clip.height * current.scale} : undefined;
    const toolbar = editorToolbarInsets(body, canvas, area, toolbarHeight, minimumToolbarWidth);
    for (const [key, value] of Object.entries(frame)) overlay.style.setProperty(key, `${value}px`);
    overlay.style.setProperty("--kplex-editor-camera-scale", String(current.scale));
    for (const side of ["top", "right", "left"] as const) overlay.style.setProperty(`--kplex-editor-toolbar-${side}`, `${toolbar[side]}px`);
    if (area) {
      // Positioned document/frame elements share the area aperture through legacy rect clipping;
      // the separate recovery toolbar remains outside the clip on older Obsidian WebViews.
      overlay.style.setProperty("--kplex-editor-frame-clip", editorOverlayClip(frame, area));
      overlay.style.setProperty("--kplex-editor-body-clip", editorOverlayClip(body, area));
    } else {
      overlay.style.removeProperty("--kplex-editor-frame-clip");
      overlay.style.removeProperty("--kplex-editor-body-clip");
    }
  };

  /** Request a different scene slice only after the viewport leaves its overscanned interior. */
  const updateSpatialWindow = (): void => {
    if (!currentElastic.current || spatialPointer.current?.moved) return;
    const root = viewport.current, pose = camera.current;
    if (!root || !root.clientWidth || !root.clientHeight) return;
    const width = root.clientWidth / pose.scale, height = root.clientHeight / pose.scale;
    const left = -pose.x / pose.scale, top = -pose.y / pose.scale;
    const marginX = width * .15, marginY = height * .15, previous = spatialWindowCurrent.current;
    if (previous && left - marginX >= previous.x && top - marginY >= previous.y
      && left + width + marginX <= previous.x + previous.width && top + height + marginY <= previous.y + previous.height) return;
    const bufferX = width * .45, bufferY = height * .45;
    const next = {x: left - bufferX, y: top - bufferY, width: width + 2 * bufferX, height: height + 2 * bufferY};
    spatialWindowCurrent.current = next;
    setSpatialWindow(next);
  };

  /** Share the existing camera callback with finite center-motion paint; never poll an idle scene. */
  const requestCameraFrame = (): void => {
    if (cameraFrame.current !== null) return;
    const viewWindow = viewport.current?.ownerDocument.defaultView ?? window;
    cameraFrameWindow.current = viewWindow;
    cameraFrame.current = viewWindow.requestAnimationFrame(/** Publish camera intent once, then sample only the tracked center's owned effect. */ () => {
      cameraFrame.current = null; cameraFrameWindow.current = null;
      if (cameraWritePending.current) {
        cameraWritePending.current = false;
        const element = cameraElement.current, current = camera.current;
        if (element) element.style.transform = `translate(${current.x}px, ${current.y}px) scale(${current.scale})`;
        syncCentralEditorOverlay();
        updateSpatialWindow();
      }
      if (compassSync.current()) requestCameraFrame();
    });
  };

  /** Update four bounded polygons from stored target geometry and actual Web Animation progress. */
  const syncCompass = (): boolean => {
    const root = viewport.current, svg = compassElement.current, target = compassCenter.current;
    if (!svg || !root) return false;
    const size = measuredViewport.current, view = root.ownerDocument.defaultView;
    const visible = Boolean(classic) && compassPreferences.current.compass.enabled && compassOpacity.current > 0 && root.isConnected
      && !root.ownerDocument.hidden && !!view && !view.closed && size.width > 0 && size.height > 0
      && !!target && target.owner === root.ownerDocument;
    svg.style.setProperty("display", visible ? "" : "none");
    if (!visible || !target) return false;
    const pose = target.element ? sceneMotion.sample(target.element) : null;
    const x = target.left + (pose ? pose.originX + (target.width / 2 - pose.originX) * pose.scaleX + pose.x : target.width / 2);
    const y = target.top + (pose ? pose.originY + (target.height / 2 - pose.originY) * pose.scaleY + pose.y : target.height / 2);
    const current = camera.current;
    const box = `0 0 ${size.width} ${size.height}`; if (svg.getAttribute("viewBox") !== box) svg.setAttribute("viewBox", box);
    const polygons = classic!.tint(size.width, size.height, {x: current.x + x * current.scale, y: current.y + y * current.scale});
    for (let index = 0; index < COMPASS_DIRECTIONS.length; index++) {
      const direction = COMPASS_DIRECTIONS[index];
      const physical = flipEastWest && (direction === "east" || direction === "west") ? direction === "east" ? "west" : "east" : direction;
      const points = polygons[physical].map(/** Serialize one bounded viewport vertex without touching a graph occurrence. */ point => `${point.x},${point.y}`).join(" ");
      const polygon = svg.children[index]; if (polygon?.getAttribute("points") !== points) polygon?.setAttribute("points", points);
    }
    return !!target.element && sceneMotion.isRunning(target.element);
  };
  compassSync.current = syncCompass;
  compassRefresh.current = /** Theme/source updates read one numeric token, never a node or stylesheet inventory. */ (): void => {
    const root = viewport.current, svg = compassElement.current; if (!root || !svg) return;
    const prefs = compassPreferences.current;
    const opacity = prefs.compass.enabled ? compassIntensity(prefs, root.ownerDocument.body.classList.contains("theme-light") ? "light" : "dark",
      root.ownerDocument.defaultView?.getComputedStyle(root).getPropertyValue("--kplex-compass-opacity")) : 0;
    compassOpacity.current = opacity;
    svg.style.setProperty("fill-opacity", String(opacity));
    if (syncCompass()) requestCameraFrame();
  };
  useLayoutEffect(/** Paint-only toggles reuse current target/animation; geometry and native editors stay mounted. */ () => {
    compassRefresh.current();
  }, [paintSettings.colorPreferences]);

  /** Apply camera intent; manual movement retires late-layout fitting until navigation or explicit Fit. */
  const applyCamera = (nextOrUpdater: FitCamera | ((current: FitCamera) => FitCamera), fitted = false) => {
    const next = typeof nextOrUpdater === "function" ? nextOrUpdater(camera.current) : nextOrUpdater;
    camera.current = next;
    cameraIntentPlaced.current = true;
    if (fitted) automaticFit.current = { path: sceneScope, camera: { ...next } };
    else automaticFit.current = null;
    // Pointer streams on iOS can deliver substantially more events than the screen can paint.
    // Coalesce camera writes to one per animation frame, and use a 2D transform for graph-only
    // content. Native embedded views are positioned separately above the camera so Excalidraw and
    // other host canvases continue receiving untransformed pointer coordinates at every Plex zoom.
    cameraWritePending.current = true;
    if (!fitted && cameraElement.current) cameraMotion.current.touch(cameraElement.current);
    requestCameraFrame();
    return next;
  };

  const flushCameraTransform = () => {
    const element = cameraElement.current;
    const current = camera.current;
    if (element) element.style.transform = `translate(${current.x}px, ${current.y}px) scale(${current.scale})`;
    committedCamera.current={...current};cameraFlushRevision.current++;
    publishPublicScene.current();
    cameraWritePending.current = false;
    syncCentralEditorOverlay();
    updateSpatialWindow();
    if (compassSync.current()) requestCameraFrame();
  };

  /** Expand or restore the embedded central editor without losing the user's previous Plex camera. */
  const setCentralEditorMaximizedState = (maximized: boolean): void => {
    if (maximized && !centralEditorCanMaximize) return;
    if (maximized === centralEditorMaximized) return;
    preserveCameraOnNextLayout.current = true;
    suppressAutoFitUntil.current = Date.now() + 2500;
    if (maximized) {
      centralEditorRestoreCamera.current = { ...camera.current };
      restoreCentralEditorCamera.current = false;
    } else {
      restoreCentralEditorCamera.current = true;
    }
    setCentralEditorMaximized(maximized);
  };

  /** Retire only this binding after its existing native save succeeds; rejected saves retain recovery ownership. */
  const closeBoundEditor = async (id: string): Promise<ActionOutcome> => {
    const transaction = viewSession?.editors.beginClose(id);
    if (!transaction) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
    try {
      const native = boundEditorClose.current;
      if (native?.id === id) await native.close();
      else if (retainedBoundEditor.current?.id === id) throw new Error("Bound native host is not ready to close");
      preserveCameraOnNextLayout.current = true;
      return transaction.commit() ? {status: "completed"} : {status: "cancelled"};
    } catch {
      transaction.cancel(); new Notice(translate("actions.editor-save-failed"));
      return {status: "failed", reasonKey: "actions.editor-save-failed"};
    }
  };
  useEffect(/** Authoritative removal safely closes once; a failed save stays open for explicit recovery. */ () => {
    if (!boundEditorBinding || boundEditorBinding.closing) return;
    if (!readOnly && !boundEditorConcealed && !boundOccurrenceRemoved) {automaticEditorClose.current = null; return;}
    if (automaticEditorClose.current === boundEditorBinding.id) return;
    automaticEditorClose.current = boundEditorBinding.id;
    void closeBoundEditor(boundEditorBinding.id);
  }, [boundEditorBinding, boundEditorConcealed, boundOccurrenceRemoved, readOnly, renderRevision, semanticRevision]);

  useEffect(/** Close the ordinary center editor through its native save boundary. */ () => {
    if (!readOnly) {setCenterEditorSuspended(false); return;}
    if (!boundEditorBinding && centralEditorAvailable) void selectionPreflight.current(true);
  }, [readOnly, boundEditorBinding, centralEditorAvailable]);

  /** Save/close through the existing host transaction before the selector retires this view. */
  selectionPreflight.current = async (suspend = false) => {
    if (editorSwitch.current) return false;
    const current = viewSession?.capture() ?? (() => false), token = {};editorSwitch.current = token;setEditorSwitching(true);
    try {
      if (boundEditorBinding) {if ((await closeBoundEditor(boundEditorBinding.id)).status !== "completed") return false;}
      else if (centralEditorAvailable) {
        const native = boundEditorClose.current;
        if (centralEditorPage?.file && !native && !suspend) return false;
        try {await native?.close();} catch {new Notice(translate("actions.editor-save-failed"));return false;}
        if (!current()) return false;
        if (suspend) setCenterEditorSuspended(true);
        else onCentralNodeEditorChange(false);
        setCentralEditorMaximized(false);
      }
      if (!current()) return false;
      editorViewLease.current?.();editorViewLease.current = null;
      return true;
    } finally {if (editorSwitch.current === token) {editorSwitch.current = null;if (viewport.current?.isConnected) setEditorSwitching(false);}}
  };

  /** Inspect only current presentation intent; a new explicit editor or root retires the old handoff. */
  const hasPendingEditorNavigation = (): boolean => {
    const pending = centerEditorNavigation.current;
    return Boolean(pending?.target && !pending.navigating && pending.current() && viewSession && !viewSession.editors.bindings.length
      && viewSession.layoutRoot(nodeId(activePath)) === pending.target.identity);
  };
  /** Save the exact outgoing native host, or join its already-saved center presentation. */
  const prepareEditorNavigation = async (): Promise<boolean> => {
    const previous = hasPendingEditorNavigation() ? centerEditorNavigation.current : null;
    centerEditorNavigation.current = null;
    const binding = viewSession?.editors.bindings[0];
    const carry = binding && viewSession && rooted && viewDefinition.hierarchy?.primary === "center"
      && scene.nodes.some(node => occurrenceKey(node) === binding.occurrenceId && node.page.path === sceneScope && node.branch?.depth === 0)
      ? {binding, current: viewSession.capture()} : previous;
    if (!await selectionPreflight.current()) {
      if (previous?.current() && !viewSession?.editors.bindings.length && !centerEditorNavigation.current)
        centerEditorNavigation.current = previous;
      return false;
    }
    if (carry?.current()) centerEditorNavigation.current = {...carry, navigating: true};
    return true;
  };
  /** Queue presentation intent, never a native editor, until the new root is actually displayed. */
  const completeEditorNavigation = (page: GraphPage | null): void => {
    const pending = centerEditorNavigation.current;
    // An onward request rejected before rerooting retains the already-saved current editor intent.
    if (!page && pending?.target && pending.current() && !viewSession?.editors.bindings.length
      && viewSession?.layoutRoot(nodeId(activePath)) === pending.target.identity) {
      pending.navigating = false;setEditorNavigationRevision(revision => revision + 1);return;
    }
    if (!pending || !page?.file || !pending.current() || !supportsBoundEditor(page)
      || viewSession?.layoutRoot(nodeId(page.path)) !== page.path) {centerEditorNavigation.current = null; return;}
    pending.target = actionNodeRef(page);
    pending.navigating = false;
    setEditorNavigationRevision(revision => revision + 1);
  };
  /** Reacquire exact file and root occurrence after save/navigation before opening the next host. */
  const restoreNavigatedEditor = (): void => {
    const pending = centerEditorNavigation.current, target = pending?.target;
    if (!pending || !target || pending.navigating) return;
    if (!pending.current() || !viewSession || viewSession.layoutRoot(nodeId(activePath)) !== target.identity) {
      centerEditorNavigation.current = null; return;
    }
    const page = resolveActionPage(index, target);
    if (!page || !supportsBoundEditor(page) || !index.isVisiblePage(page)) {centerEditorNavigation.current = null; return;}
    const node = scene.nodes.find(row => row.page.file === page.file && row.page.path === page.path && row.branch?.depth === 0);
    if (viewSession.editors.bindings.length) {centerEditorNavigation.current = null; return;}
    if (!node) return;
    centerEditorNavigation.current = null;
    const reference = actionNodeRef(page);
    if (!reference.fileIdentity || !page.file) return;
    preserveCameraOnNextLayout.current = true;
    viewSession.editors.open({...pending.binding, occurrenceId: occurrenceKey(node),
      target: {nodeId: nodeId(reference.identity), path: page.file.path, fileIdentity: reference.fileIdentity}});
  };
  useLayoutEffect(restoreNavigatedEditor, [editorNavigationRevision, viewRevision, viewLifetime, activePath, scene.nodes, renderRevision, semanticRevision]);

  /** Restore the graph camera when necessary, then return the center to its compact Plex node. */
  const collapseCentralEditor = (): void => {
    if (occurrenceEditorPolicy && boundEditorBinding) {
      void plugin.actionManager.dispatch({id: "editor.collapse", source: "toolbar", surfaceId: actionSurfaceId, args: {bindingId: boundEditorBinding.id}}); return;
    }
    if (centralEditorMaximized && centralEditorRestoreCamera.current) {
      restoreCentralEditorCamera.current = false;
      applyCamera(centralEditorRestoreCamera.current);
      centralEditorRestoreCamera.current = null;
      flushCameraTransform();
    }
    setCentralEditorMaximized(false);
    onCentralNodeEditorChange(false);
  };

  useLayoutEffect(/** Explicit editor maximization owns its camera; display-only resizing preserves the existing coordinates. */ () => {
    const el = viewport.current;
    if (!el) return;
    if (displayResizePending.current || displayResizeLayout.current) return;
    if (centralEditorMaximized && centralEditorAvailable) {
      const center = centralEditorNode ?? {x: 0, y: 0};
      applyCamera({ x: el.clientWidth / 2 - center.x, y: el.clientHeight / 2 - center.y, scale: 1 });
      flushCameraTransform();
      return;
    }
    if (!restoreCentralEditorCamera.current || !centralEditorRestoreCamera.current) return;
    restoreCentralEditorCamera.current = false;
    applyCamera(centralEditorRestoreCamera.current);
    centralEditorRestoreCamera.current = null;
    flushCameraTransform();
  }, [centralEditorMaximized, centralEditorAvailable, centralEditorNode?.x, centralEditorNode?.y, viewportSize.width, viewportSize.height]);

  const sceneLayoutKey = [
    sceneScope,
    centralEditorSize ? `central-editor:${centralEditorSize.width}:${centralEditorSize.height}` : "central-editor:-",
    scene.nodes.map((node) => `${node.role}:${node.page.path}:${node.x}:${node.y}:${node.width}:${node.height}`).join("|"),
    ...ZONES.map((zone) => {
      const panel = scene.zoneViewports[zone];
      return panel ? `${zone}:${panel.left}:${panel.top}:${panel.width}:${panel.height}:${panel.contentTop}:${panel.contentHeight}` : `${zone}:-`;
    }),
  ].join("::");

  useLayoutEffect(/** Measure final layout after cancelling old motion, then land an intentional center from its captured screen origin. */ () => {
    const root = viewport.current;
    if (!root) return;
    // Measure actual target layout, never a retained or still-running transform from the prior
    // scene. Live configuration and relationship gestures own coordinates directly.
    sceneMotion.cancelAll();

    // Navigation starts automatic fit ownership. Later requested-neighborhood publications may
    // enlarge the scene; follow them only while no manual camera action has retired that ownership.
    // Explicit presentation/display transitions still preserve their camera and bounded-list scroll.
    const preserveCamera = preserveCameraOnNextLayout.current;
    const editorModeChanged = centralEditorAvailabilityRef.current !== centralEditorAvailable;
    const editorSizeKey = centralEditorSize ? `${centralEditorSize.width}:${centralEditorSize.height}` : "";
    const editorSizeChanged = centralEditorSizeKeyRef.current !== editorSizeKey;
    const previousViewport = previousCameraViewport.current;
    const viewportChanged = Boolean(previousViewport && (previousViewport.width !== root.clientWidth || previousViewport.height !== root.clientHeight));
    // Initial native/CSS layout may shrink after reload's first placement in any view. Keep the
    // framing occurrence visible while automatic placement still owns the camera; manual/restored
    // cameras, live editors and ordinary scene reflow must retain their coordinates.
    const followAutomaticFit = !elastic && (!viewportChanged || !boundEditorBinding && !centralEditorAvailable)
      && (!rooted || viewportChanged && !boundEditorBinding) && !preserveCamera && !displayResizeLayout.current && !centralEditorMaximized
      && automaticFit.current?.path === sceneScope && sameFitCamera(automaticFit.current.camera, camera.current);
    const shouldRecenter = !preserveCamera && (!cameraIntentPlaced.current || pathChangedThisRender || viewportChanged && followAutomaticFit || !rooted && editorModeChanged
      || (settings.allowAutozoom && editorSizeChanged && followAutomaticFit));
    const newSpatialDocument = elastic && previousSpatialDocument.current !== elastic.documentKey;
    previousSpatialDocument.current = elastic?.documentKey;
    if (newSpatialDocument || shouldRecenter || (settings.allowAutozoom && followAutomaticFit)) {
      if (!elastic && settings.allowAutozoom) fit();
      else {
        const el = viewport.current;
        // Retain zoom while centering the actual framing occurrence. Situated views do not place attention at the world origin.
        if (el) {
          const center = framingOccurrence() ?? {x: 0, y: 0};
          applyCamera(/** Navigation owns translation only when autozoom is disabled. */ current => ({...current,
            x: el.clientWidth / 2 - center.x * current.scale, y: el.clientHeight / 2 - center.y * current.scale}), true);
        }
      }
    }

    compassCenter.current = null;
    flushCameraTransform();
    if (elastic) {
      // Spatial coordinates are stable across navigation and folds; the shared camera carries attention.
      previousNodeRects.current.clear();
      incomingCenter.current = null;
      previousCameraViewport.current = {width: root.clientWidth, height: root.clientHeight};
      centralEditorAvailabilityRef.current = centralEditorAvailable;
      centralEditorSizeKeyRef.current = editorSizeKey;
      preserveCameraOnNextLayout.current = false;
      displayResizeLayout.current = false;
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const nextRects = new Map<string, { left: number; top: number; width: number; height: number }>();
    const elements = root.querySelectorAll<HTMLElement>("[data-kplex-path]");
    elements.forEach((element) => {
      const path = element.dataset.kplexPath;
      if (!path) return;
      const rect = element.getBoundingClientRect();
      if (element.classList.contains("kplex-role-center")) {
        const centerUsesEditor = centralEditorAvailable && centralEditorNode?.role === "center";
        const measured = centerUsesEditor ? centralEditorOverlayElement.current?.getBoundingClientRect() ?? rect : rect;
        const current = camera.current;
        compassCenter.current = {element: centerUsesEditor ? null : element, owner: root.ownerDocument,
          left: (measured.left - rootRect.left - root.clientLeft - current.x) / current.scale,
          top: (measured.top - rootRect.top - root.clientTop - current.y) / current.scale,
          width: measured.width / current.scale, height: measured.height / current.scale};
      }
      if (nextRects.has(path)) return;
      nextRects.set(path, { left: rect.left, top: rect.top, width: rect.width, height: rect.height });
    });

    const speed = Math.max(0, Math.min(2, settings.animationSpeed));
    const reduceMotion = root.ownerDocument.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    if (!root.ownerDocument.hidden && speed > 0 && navigationOrigin !== "follow" && !reduceMotion && !displayResizeLayout.current && !areaResizeDrag.current && !nodeDrag && !connectDrag && Date.now() >= suppressLayoutMotionUntil.current) {
      // At 1x, shared thoughts migrate for ~520ms so their old→new position is legible without
      // making navigation feel delayed. Intentional centers use the shared curved landing,
      // while genuinely new thoughts enter over ~390ms. The slider is a speed multiplier.
      const duration = Math.max(170, Math.round(520 / Math.max(0.25, speed)));
      const easing = "cubic-bezier(.2,.72,.22,1)";
      elements.forEach((element) => {
        const path = element.dataset.kplexPath;
        if (!path) return;
        const measured = element.getBoundingClientRect();
        // Do not promote clipped rows into animation layers spanning the entire overflow list.
        // Their final DOM geometry remains available to scrolling, selection and export.
        const aperture = element.closest?.<HTMLElement>(".kplex-zone-scroll, .kplex-expanded-scroll")?.getBoundingClientRect();
        const left = Math.max(rootRect.left, aperture?.left ?? rootRect.left), right = Math.min(rootRect.right, aperture?.right ?? rootRect.right);
        const top = Math.max(rootRect.top, aperture?.top ?? rootRect.top), bottom = Math.min(rootRect.bottom, aperture?.bottom ?? rootRect.bottom);
        if (measured.right <= left || measured.left >= right || measured.bottom <= top || measured.top >= bottom) return;
        const current = { left: measured.left, top: measured.top, width: measured.width, height: measured.height };
        const isIncoming = element.classList.contains("kplex-role-center") && pathChangedThisRender && incomingCenter.current?.identity === path;
        const previous = isIncoming ? incomingCenter.current?.rect : previousNodeRects.current.get(path);
        if (previous) {
          // Bounding rectangles are screen pixels; transforms live inside the scaled camera.
          const dx = (previous.left - current.left) / camera.current.scale;
          const dy = (previous.top - current.top) / camera.current.scale;
          const sx = current.width > 0 ? previous.width / current.width : 1;
          const sy = current.height > 0 ? previous.height / current.height : 1;
          if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5 || Math.abs(sx - 1) > 0.02 || Math.abs(sy - 1) > 0.02) {
            const curved = isIncoming && !centralEditorAvailable;
            const tracked = compassCenter.current?.element === element;
            const poses: MotionPose[] | undefined = tracked ? [] : undefined;
            if (poses && !curved) poses.push({offset: 0, x: dx, y: dy, scaleX: sx, scaleY: sy, originX: 0, originY: 0},
              {offset: 1, x: 0, y: 0, scaleX: 1, scaleY: 1, originX: 0, originY: 0});
            sceneMotion.play(element, curved ? centerArrivalFrames(previous, current, camera.current.scale, poses) : [
              { transformOrigin: "0 0", transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})`, opacity: 0.90 },
              { transformOrigin: "0 0", transform: "translate(0, 0) scale(1, 1)", opacity: 1 },
            ], { duration: curved ? Math.max(220, Math.round((incomingCenter.current?.origin === "wander" ? 820 : 520) / Math.max(0.25, speed))) : element.classList.contains("kplex-role-center") ? Math.max(150, Math.round(duration * 0.58)) : duration, easing }, poses);
          }
          return;
        }

        const role = Array.from(element.classList).find((value) => value.startsWith("kplex-role-"))?.replace("kplex-role-", "") ?? "child";
        const offset = role === "parent" ? [0, 22] : role === "child" ? [0, -22] : role === "left" || role === "previous" ? [22, 0] : role === "right" || role === "next" ? [-22, 0] : [0, 14];
        let poses: MotionPose[] | undefined;
        if (compassCenter.current?.element === element) {
          const origin = root.ownerDocument.defaultView?.getComputedStyle(element).transformOrigin.split(" ").map(Number.parseFloat) ?? [0, 0];
          const originX = origin[0] || 0, originY = origin[1] || 0;
          poses = [{offset: 0, x: offset[0], y: offset[1], scaleX: 0.92, scaleY: 0.92, originX, originY},
            {offset: 1, x: 0, y: 0, scaleX: 1, scaleY: 1, originX, originY}];
        }
        sceneMotion.play(element, [
          { transform: `translate(${offset[0]}px, ${offset[1]}px) scale(.92)`, opacity: 0 },
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
        ], { duration: Math.max(160, Math.round(duration * 0.75)), easing }, poses);
      });
    }
    incomingCenter.current = null;
    previousNodeRects.current = nextRects;
    previousCameraViewport.current = {width: root.clientWidth, height: root.clientHeight};
    centralEditorAvailabilityRef.current = centralEditorAvailable;
    centralEditorSizeKeyRef.current = editorSizeKey;
    preserveCameraOnNextLayout.current = false;
    displayResizeLayout.current = false;
    syncCentralEditorOverlay();
    if (compassSync.current()) requestCameraFrame();
  }, [sceneLayoutKey, navigationOrigin, settings.animationSpeed, nodeDrag?.path, connectDrag?.originPath, sceneMotion, viewportSize.width, viewportSize.height, displayState.revision, elastic?.documentKey]);

  /** Toolbar/keyboard zoom shares the camera owner and preserves the world point at viewport center. */
  const zoomFromCenter = (scale: number): void => {
    const el = viewport.current;
    if (el) applyCamera(current => zoomedViewportCamera(current, {x: el.clientWidth / 2, y: el.clientHeight / 2}, scale));
  };
  /** Center the actual central node and fit symmetric displayed bounds; explicit Fit renews ownership. */
  const fit = () => {
    const el = viewport.current;
    if (!el) return;
    if (centralEditorMaximized) {
      const center = centralEditorNode ?? {x: 0, y: 0};
      applyCamera({ x: el.clientWidth / 2 - center.x, y: el.clientHeight / 2 - center.y, scale: 1 }, true);
      return;
    }

    let minX = Number.POSITIVE_INFINITY;
    let minY = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    let maxY = Number.NEGATIVE_INFINITY;
    const includeRect = (left: number, top: number, right: number, bottom: number) => {
      minX = Math.min(minX, left);
      minY = Math.min(minY, top);
      maxX = Math.max(maxX, right);
      maxY = Math.max(maxY, bottom);
    };

    const completeBounds = elastic?.contentBounds?.();
    if (completeBounds) includeRect(completeBounds.x, completeBounds.y,
      completeBounds.x + completeBounds.width, completeBounds.y + completeBounds.height);

    for (const node of scene.nodes) {
      const zone = areaForNode(node);
      if (zone && scene.zoneViewports[zone]) continue;
      includeRect(node.x - node.width / 2 - 14, node.y - node.height / 2 - 14,
        node.x + node.width / 2 + Math.max(14, (node.controlReserve?.right ?? 0) + 4),
        node.y + node.height / 2 + Math.max(14, (node.controlReserve?.bottom ?? 0) + 4));
    }
    for (const zone of ZONES) {
      const panel = scene.zoneViewports[zone];
      if (!panel) continue;
      includeRect(panel.left - 12, panel.top - 12, panel.left + panel.width + 12, panel.top + panel.height + 12);
    }

    // Empty labeled regions are part of a view's scene, even when no thought supplies their extents.
    for (const decoration of scene.decorations ?? []) {
      if (decoration.kind === "region") includeRect(decoration.bounds.x - 12, decoration.bounds.y - 12, decoration.bounds.x + decoration.bounds.width + 12, decoration.bounds.y + decoration.bounds.height + 12);
      else {
        if (decoration.stroke !== "none") for (const point of decoration.points) includeRect(point.x - 12, point.y - 12, point.x + 12, point.y + 12);
        const bounds = decoration.caption?.bounds;if (bounds) includeRect(bounds.x - 4, bounds.y - 4, bounds.x + bounds.width + 4, bounds.y + bounds.height + 4);
      }
    }
    for (const badge of scene.badgeBounds ?? []) includeRect(badge.bounds.x - 4, badge.bounds.y - 4, badge.bounds.x + badge.bounds.width + 4, badge.bounds.y + badge.bounds.height + 4);

    if (!Number.isFinite(minX) || !Number.isFinite(minY) || !Number.isFinite(maxX) || !Number.isFinite(maxY)) {
      applyCamera({ x: el.clientWidth / 2, y: el.clientHeight / 2, scale: 1 }, true);
      return;
    }

    const maxScale = Platform.isIosApp ? IOS_MAX_ZOOM : MAX_ZOOM;
    const center = framingOccurrence() ?? { x: 0, y: 0 };
    applyCamera(centeredViewportFit(el.clientWidth, el.clientHeight, center,
      { left: minX, top: minY, right: maxX, bottom: maxY }, maxScale), true);
  };
  fitCurrentScene.current = fit;
  useLayoutEffect(/** A cold rooted map fits its first current local preparation once; this is not a complete-incidence claim. Manual/restored camera and live editors outrank it. */ () => {
    if (!viewDefinition.hierarchy || !viewSession || viewSession.definition !== viewDefinition || viewSession.getLifetime() !== viewLifetime
      || viewSession.layoutRoot(nodeId(activePath)) !== sceneScope) return;
    const key = JSON.stringify([viewDefinition.id, viewLifetime, sceneScope]);
    if (hierarchyInitialFrame.current?.key !== key) hierarchyInitialFrame.current = {key,
      settled: Boolean(viewSession.readTransient(viewDefinition.id, nodeId(activePath)))};
    const frame = hierarchyInitialFrame.current;
    if (frame.settled || viewFailed || !index.viewScopeCoverage(sceneScope).prepared) return;
    frame.settled = true;
    if (!boundEditorBinding && settings.allowAutozoom && automaticFit.current?.path === sceneScope
      && sameFitCamera(automaticFit.current.camera, camera.current)) {
      fitCurrentScene.current(); flushCameraTransform();
    }
  }, [viewDefinition, viewSession, viewLifetime, sceneScope, sceneLayoutKey, renderRevision, semanticRevision, viewFailed, boundEditorBinding?.id, settings.allowAutozoom]);
  reframeSidecarViewport.current = /** Reframe only a usable native viewport; ordinary disabled autozoom retains scale, while explicit maximization owns its full-size editor frame. */ () => {
    const el = viewport.current;
    if (!el || !el.isConnected || el.clientWidth <= 0 || el.clientHeight <= 0) return;
    if (centralEditorMaximized || !elastic && settings.allowAutozoom) fit();
    else {
      const center = framingOccurrence() ?? {x: 0, y: 0};
      applyCamera(/** Preserve zoom while translating the focal point into the new viewport center. */ current => ({...current, x: el.clientWidth / 2 - center.x * current.scale, y: el.clientHeight / 2 - center.y * current.scale}));
    }
    flushCameraTransform();
  };

  useEffect(/** Sidecar ownership transitions reframe once after native split/layout updates, never on ordinary renders or splitter drags. */ () => {
    if (previousSidecarOpen.current === sidecarOpen) return;
    previousSidecarOpen.current = sidecarOpen;
    const el = viewport.current, owner = el?.ownerDocument.defaultView;
    if (!el || !owner) return;
    let retired = false;
    let frame: number;
    const retireSidecarFraming = /** New input or teardown outranks this pending layout intent in its original window. */ (): void => {
      retired = true; owner.cancelAnimationFrame(frame);
      el.removeEventListener("pointerdown", retireSidecarFraming, true); el.removeEventListener("wheel", retireSidecarFraming, true); el.removeEventListener("keydown", retireSidecarFraming, true);
    };
    frame = owner.requestAnimationFrame(/** Let native layout and its ResizeObserver publish the new scene dimensions first. */ () => {
      if (retired) return;
      frame = owner.requestAnimationFrame(/** Read the latest scene, camera and autozoom preference after the layout boundary. */ () => {
        if (!retired) { reframeSidecarViewport.current(); retireSidecarFraming(); }
      });
    });
    el.addEventListener("pointerdown", retireSidecarFraming, true);
    el.addEventListener("wheel", retireSidecarFraming, true);
    el.addEventListener("keydown", retireSidecarFraming, true);
    return /** Navigation, another transition and unmount release the exact frames/listeners. */ retireSidecarFraming;
  }, [sidecarOpen, activePath]);


  const toWorld = (clientX: number, clientY: number): Point => {
    const el = viewport.current;
    if (!el) return { x: 0, y: 0 };
    const rect = el.getBoundingClientRect();
    return {
      x: (clientX - rect.left - camera.current.x) / camera.current.scale,
      y: (clientY - rect.top - camera.current.y) / camera.current.scale,
    };
  };

  /** Identify native controls whose pointer and keyboard behavior the canvas must preserve. */
  const isAreaControlTarget = (target: Element | null): boolean => Boolean(target?.closest(
    ".kplex-zoom-controls, .kplex-zone-tools, .kplex-layout-controls, .kplex-filter-panel, input, select, textarea, button",
  ));

  /** Distinguish empty canvas from graph content before revealing frames or dismissing edit mode. */
  const isEmptyAreaTarget = (target: Element | null): boolean => {
    if (!target || isAreaControlTarget(target)) return false;
    return !target.closest(".kplex-thought, .kplex-edge-hit, [data-kplex-gate], .kplex-expanded-cluster");
  };

  /** Resolve the nearest editable edge in screen pixels, or an empty area interior in world coordinates. */
  const areaHoverAt = (
    clientX: number,
    clientY: number,
    target: Element | null,
    edgePixels = AREA_RESIZE_EDGE_PX,
    allowCoveredEdge = false,
  ): AreaHoverState => {
    if (!target || isAreaControlTarget(target)) return null;
    const emptyTarget = isEmptyAreaTarget(target);
    if (!emptyTarget && !allowCoveredEdge) return null;
    const point = toWorld(clientX, clientY);
    const threshold = edgePixels / Math.max(0.01, camera.current.scale);
    let edgeMatch: { zone: ScrollZone; distance: number; axis: "height" | "width" } | null = null;
    const interiorMatches: Array<{ zone: ScrollZone; score: number }> = [];

    for (const zone of ZONES) {
      const area = scene.zoneAreas[zone];
      if (!area) continue;
      const right = area.left + area.width;
      const bottom = area.top + area.height;
      const resizeY = area.resizeEdge === "top" ? area.top : bottom;
      if (point.x >= area.left && point.x <= right) {
        const distance = Math.abs(point.y - resizeY);
        if (AREA_HEIGHT_CONFIG[zone] && distance <= threshold && (!edgeMatch || distance < edgeMatch.distance)) edgeMatch = { zone, distance, axis: "height" };
      }
      const widthConfig = AREA_WIDTH_CONFIG[zone];
      if (widthConfig && point.y >= area.top && point.y <= bottom) {
        const distance = Math.abs(point.x - (widthConfig.edge === "left" ? area.left : right));
        if (distance <= threshold && (!edgeMatch || distance < edgeMatch.distance)) edgeMatch = {zone, distance, axis: "width"};
      }
      if (!emptyTarget || !areaContains({x: area.left, y: area.top, width: area.width, height: area.height}, point, area.shape)) continue;
      const horizontalDistance = Math.abs(point.x - (area.left + area.width / 2)) / Math.max(1, area.width);
      const verticalDistance = Math.abs(point.y - (area.top + area.height / 2)) / Math.max(1, area.height);
      interiorMatches.push({ zone, score: horizontalDistance + verticalDistance * 0.12 });
    }

    if (edgeMatch) return { zone: edgeMatch.zone, edgeActive: true, axis: edgeMatch.axis };
    interiorMatches.sort((a, b) => a.score - b.score);
    return interiorMatches[0] ? { zone: interiorMatches[0].zone, edgeActive: false } : null;
  };

  /** Avoid re-rendering the scene for pointer motion that stays on the same affordance. */
  const setAreaHoverIfChanged = (next: AreaHoverState): void => {
    setAreaHover((current) => current?.zone === next?.zone && current?.edgeActive === next?.edgeActive && current?.axis === next?.axis ? current : next);
  };

  useEffect(/** Area outlines share the hover modifier lifetime, with immediate eligible feedback. */ () => {
    const element = viewport.current;
    if (!element) return;
    const intent = new HoverHighlight<Exclude<AreaHoverState, null>>(element.ownerDocument.defaultView!,
      viewSettings.areaOutlineRequiresAlt && !areaSettingsMode, setAreaHoverIfChanged, 0);
    areaOutline.current = intent;
    const release = bindHoverHighlight(element, intent);
    return /** Layout/navigation retirement must not revive an old area on a later key press. */ () => {
      release();
      if (areaOutline.current === intent) areaOutline.current = null;
    };
  }, [viewSettings.areaOutlineRequiresAlt, areaSettingsMode, activePath, sceneLayoutKey]);

  /** Retain a geometric candidate for stationary modifier changes without taking touch ownership. */
  const updateAreaHover = (next: AreaHoverState, event: {altKey: boolean; pointerType: string}): void => {
    if (next && event.pointerType !== "touch") areaOutline.current?.enter(next, event);
    else areaOutline.current?.clear();
  };

  /** Clamp and update an existing presentation setting while retaining the current camera; persistence happens at gesture end. */
  const setAreaHeight = (zone: ScrollZone, height: number): boolean => {
    const config = AREA_HEIGHT_CONFIG[zone];
    if (!config) return false;
    const next = Math.max(config.min, Math.min(config.max, Math.round(height)));
    if (config.kind === "view") {
      if (!viewSession?.setAreaHeight(config.key, next)) return false;
    } else {
      if (plugin.settings[config.key] === next) return false;
      plugin.settings[config.key] = next;
      setAreaHeightOverrides((current) => ({ ...current, [config.key]: next }));
    }
    retainAreaCamera();
    return true;
  };

  /** Preserve the existing camera suppression for either dimension without retargeting attention. */
  const retainAreaCamera = (): void => {
    preserveCameraOnNextLayout.current = true;
    suppressAutoFitUntil.current = Date.now() + 1200;
    setLayoutRevision((value) => value + 1);
  };

  /** Horizontal edits use the existing session writer and the same camera/paint lifetime as heights. */
  const setAreaWidth = (zone: ScrollZone, width: number): boolean => {
    const config = AREA_WIDTH_CONFIG[zone];if (!config) return false;
    const next = Math.max(config.min, Math.min(config.max, Math.round(width)));
    if (!viewSession?.setAreaWidth(config.key, next)) return false;
    retainAreaCamera();return true;
  };

  /** Commit the latest sampled dimension once per paint, or synchronously before release/save. */
  const flushAreaSize = (): void => {
    const frame = areaResizeFrame.current;
    if (frame) frame.owner.cancelAnimationFrame(frame.id);
    areaResizeFrame.current = null;
    const pending = pendingAreaSize.current;
    pendingAreaSize.current = null;
    if (pending && (pending.axis === "height" ? setAreaHeight(pending.zone, pending.value) : setAreaWidth(pending.zone, pending.value)) && areaResizeDrag.current) areaResizeDrag.current.changed = true;
  };

  /** Finish only the owning pointer and persist a changed height once, without scheduling a semantic rebuild. */
  const finishAreaResize = (pointerId: number): boolean => {
    const drag = areaResizeDrag.current;
    if (!drag || drag.pointerId !== pointerId) return false;
    flushAreaSize();
    areaResizeDrag.current = null;
    setResizingArea(null);
    if (drag.changed) persistAreaSize(drag.zone, drag.axis);
    return true;
  };

  /** Remember an empty-canvas press so a stationary release can exit area editing. */
  const armAreaSettingsDismiss = (e: PointerEvent<HTMLDivElement>, target: Element): void => {
    if (!areaSettingsMode || !isEmptyAreaTarget(target)) {
      areaSettingsDismissPointer.current = null;
      return;
    }
    areaSettingsDismissPointer.current = {
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
    };
  };

  /** Retain editing during pan gestures by cancelling the stationary-press candidate after movement. */
  const updateAreaSettingsDismiss = (e: PointerEvent<HTMLDivElement>): void => {
    const pending = areaSettingsDismissPointer.current;
    if (!pending || pending.pointerId !== e.pointerId) return;
    if (Math.hypot(e.clientX - pending.startClientX, e.clientY - pending.startClientY) > 7) {
      areaSettingsDismissPointer.current = null;
    }
  };

  /** Exit editing only after an unmoved empty-canvas press, leaving pan and resize sessions active. */
  const finishAreaSettingsDismiss = (e: PointerEvent<HTMLDivElement>): void => {
    const pending = areaSettingsDismissPointer.current;
    if (!pending || pending.pointerId !== e.pointerId) return;
    areaSettingsDismissPointer.current = null;
    const panMoved = panDrag.current?.pointerId === e.pointerId && panDrag.current.moved;
    if (!panMoved && Math.hypot(e.clientX - pending.startClientX, e.clientY - pending.startClientY) <= 7) {
      onAreaSettingsModeChange(false);
      setAreaHoverIfChanged(null);
    }
  };

  useEffect(() => {
    /** Persist an interrupted edit before navigation or surface teardown discards its pointer. */
    return () => {
      flushAreaSize();
      const drag = areaResizeDrag.current;
      areaResizeDrag.current = null;
      if (drag?.changed) persistAreaSize(drag.zone, drag.axis);
    };
  }, [plugin, activePath]);

  useEffect(() => {
    // Zone scroll/filter state is navigation state. Reset it only when the central note changes,
    // never when the same graph receives a delayed metadata/index update.
    const nextScrolls: ScrollValues = { ...EMPTY_SCROLLS };
    for (const zone of ZONES) nextScrolls[zone] = scene.zoneViewports[zone]?.initialScrollTop ?? 0;
    setZoneScrollTop(nextScrolls);
    setZoneFilterOpen({});
    setZoneFilters({});
    setExpandedScrollTop({});
    clearHoverIntent(true);
    setConnectDrag(null);
    setNodeDrag(null);
    setAreaHover(null);
    setResizingArea(null);
    areaResizeDrag.current = null;
    areaSettingsDismissPointer.current = null;
    panDrag.current = null;

    const resetTimer = window.setTimeout(() => {
      for (const zone of ZONES) {
        const scrollEl = zoneScrollRefs.current[zone];
        if (scrollEl) scrollEl.scrollTop = nextScrolls[zone];
      }
    }, 0);
    return () => window.clearTimeout(resetTimer);
  }, [sceneScope, viewLifetime, viewDefinition]);

  useEffect(/** Observe the actual pane, preserving manual/display-transition intent and fitting only the current owned scene. */ () => {
    const el = viewport.current;
    if (!el) return;
    type WindowWithResizeObserver = Window & { ResizeObserver: typeof ResizeObserver };
    const owningWindow = (el.ownerDocument.defaultView ?? window) as WindowWithResizeObserver;
    const updateViewport = /** Distinguish one deliberate display transition from ordinary native pane resizing. */ (): void => {
      const width = el.clientWidth, height = el.clientHeight;
      const preserveDisplayCamera = displayResizePending.current;
      displayResizePending.current = false;
      if (measuredViewport.current.width === width && measuredViewport.current.height === height) return;
      measuredViewport.current = { width, height };
      if (compassSync.current()) requestCameraFrame();
      if (preserveDisplayCamera) { preserveCameraOnNextLayout.current = true; displayResizeLayout.current = true; }
      setViewportSize({ width, height });
      updateSpatialWindow();
      // Context-only theme variables can appear/disappear at responsive pane breakpoints.
      colorScope.current?.invalidate();
      if (preserveDisplayCamera || centralEditorMaximized || Date.now() < suppressAutoFitUntil.current) return;
      if (!currentElastic.current && settings.allowAutozoom && automaticFit.current?.path === sceneScope
        && sameFitCamera(automaticFit.current.camera, camera.current)) fitCurrentScene.current();
    };
    updateViewport();
    const observer = new owningWindow.ResizeObserver(updateViewport);
    observer.observe(el);
    /** Reappearance joins the existing frame owner only if exact center motion still needs following. */
    const visible = (): void => { if (!el.ownerDocument.hidden && compassSync.current()) requestCameraFrame(); };
    el.ownerDocument.addEventListener("visibilitychange", visible);
    return () => {observer.disconnect(); el.ownerDocument.removeEventListener("visibilitychange", visible);};
  }, [settings.allowAutozoom, centralEditorMaximized, displayState.revision, sceneScope]);

  useEffect(/** Own one canvas wheel listener with current navigation/pinch preferences, retiring it on replacement. */ () => {
    const el = viewport.current;
    if (!el) return;
    /** Preserve native editor/list scrolling and anchor every admitted pan/zoom to the pointer. */
    const wheel = (e: WheelEvent) => {
      const target = e.target as Element | null;
      // Editors and bounded lists keep native scrolling; the canvas uses the selected navigation mode.
      if (target?.closest?.(".kplex-central-editor-content, .modal-container")) return;
      if (!e.ctrlKey && !e.metaKey && target?.closest?.(".kplex-zone-scroll, .kplex-expanded-scroll, .kplex-elastic-text-content")) return;
      e.preventDefault();
      if (centralEditorMaximized || spatialPointer.current?.moved) return;
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      applyCamera((c) => {
        const next = wheelCamera(c, e, {x: px, y: py}, settings.trackpadNavigation,
          Platform.isIosApp ? IOS_MAX_ZOOM : MAX_ZOOM, rect.height, trackpadPinchSensitivity(settings.trackpadPinchSensitivity));
        // If the middle/left/right pan gesture is also active, reset its anchor to the newly
        // zoomed camera so the next pointermove cannot snap back to the pre-zoom position.
        const drag = panDrag.current;
        if (drag) {
          drag.x = e.clientX;
          drag.y = e.clientY;
          drag.cx = next.x;
          drag.cy = next.y;
        }
        return next;
      });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, [centralEditorMaximized, settings.trackpadNavigation, settings.trackpadPinchSensitivity]);

  useEffect(() => {
    const el = viewport.current;
    if (!el) return;
    /** Keep graph touch gestures local while preserving native scrolling in empty bounded lists. */
    const protectTouchGesture = (event: TouchEvent) => {
      // K-Plex owns touch gestures inside its canvas. Stop Obsidian Mobile's edge/top swipe
      // recognizers from interpreting graph pans as sidebar/command-palette gestures. Native
      // editor/relationship scrolling remains available inside their bounded surfaces.
      const target = event.target as Element | null;
      if (target?.closest?.(".kplex-central-editor-content, .modal-container, input, select, textarea, button")) return;
      event.stopPropagation();
      const scrollSurface = target?.closest?.(".kplex-zone-scroll, .kplex-expanded-scroll");
      const graphTarget = target?.closest?.("[data-kplex-path], .kplex-edge-hit");
      // Empty bounded relationship lists keep native one-finger scrolling. A touch that starts on
      // a thought/connector belongs to the Plex, so two-finger pinch works even when the Plex is
      // visually full of thoughts (important on iPad where there may be almost no bare canvas).
      if (scrollSurface && !graphTarget && !pinchGesture.current && panDrag.current?.pointerType !== "touch") return;
      if (event.cancelable) event.preventDefault();
    };
    el.addEventListener("touchstart", protectTouchGesture, { passive: false });
    el.addEventListener("touchmove", protectTouchGesture, { passive: false });
    return () => {
      el.removeEventListener("touchstart", protectTouchGesture);
      el.removeEventListener("touchmove", protectTouchGesture);
    };
  }, []);

  useEffect(/** Release this graph's delayed writes, motion and owning-window tasks when its surface retires. */ () => () => {
    if (layoutSaveTimer.current !== null) window.clearTimeout(layoutSaveTimer.current);
    layoutDraft.current = null;
    // Only an unstarted debounce needs flushing. A save already awaiting view refresh has written
    // its settings and must not start a second persistence operation while this view retires.
    if (typographySave.current) {
      typographySave.current.window.clearTimeout(typographySave.current.id);
      void plugin.persistTypographySettings();
    }
    typographySave.current = null;
    typographyDraft.current = null;
    sceneMotion.cancelAll();
    hoverHighlight.current?.clear(false);
    if (edgeTooltipTimer.current !== null) window.clearTimeout(edgeTooltipTimer.current);
    if (sceneTransitionTimer.current !== null) (sceneTransitionTimerWindow.current ?? window).clearTimeout(sceneTransitionTimer.current);
    sceneTransitionTimer.current = null;
    sceneTransitionTimerWindow.current = null;
    if (cameraFrame.current !== null) (cameraFrameWindow.current ?? window).cancelAnimationFrame(cameraFrame.current);
    cameraFrameWindow.current = null;
    cameraMotion.current.dispose();
    viewport.current?.classList.remove("is-touch-gesturing", "is-pinch-gesturing");
  }, [sceneMotion]);

  /** Debounce the current surface's axis and column values without requesting semantic work. */
  const scheduleLayoutSave = () => {
    if (layoutSaveTimer.current !== null) window.clearTimeout(layoutSaveTimer.current);
    layoutSaveTimer.current = window.setTimeout(() => {
      layoutSaveTimer.current = null;
      const draft = layoutDraft.current;
      if (!draft) return;
      void plugin.updateLayoutProfile(surface, draft).then(/** Retire only the saved draft; a newer input must remain visible. */ () => {
        if (layoutDraft.current !== draft) return;
        layoutDraft.current = null;
        setLayoutOverrides({});
      });
    }, 180);
  };

  const hierarchyMatchedOccurrences = useMemo(/** Keep/Reflow and interaction candidates use the same real ancestor closure, with exact duplicate-occurrence identity. */ () => {
    if (!viewDefinition.hierarchy) return null;
    const matched = scene.nodes.filter(/** A live editor is pinned exactly; matching one same-note occurrence grants no authority to another path. */ node =>
      occurrenceKey(node) === boundEditorBinding?.occurrenceId || !globalFiltering || node.page.transient?.kind === "group"
      || matchesNodeFilters(node));
    const keep = new Set(hierarchyPathClosure(scene.nodes.map(/** Reuse only the displayed, admitted parent identities. */ node => ({id: occurrenceKey(node), parent: node.branch?.parent})),
      matched.map(/** Selection and Find retain occurrence identity. */ occurrenceKey), scene.entryOccurrence, viewDefinition.hierarchy.maximumDepth));
    // Source-validated outline rows are structural presentation, not graph branches. They
    // remain available to the existing heading-fold/Find owners alongside the fixed root.
    for (const node of scene.nodes) if (node.page.transient?.kind === "section") keep.add(occurrenceKey(node));
    return keep;
  }, [viewDefinition, scene.nodes, scene.entryOccurrence, boundEditorBinding?.id, globalFiltering, predicateEngine, predicate, predicateCenter, index, lenses, matchesOntology, predicateRevision]);
  const filterMatchedNodePaths = useMemo(() => {
    if (hierarchyMatchedOccurrences) return new Set(scene.nodes.filter(node => hierarchyMatchedOccurrences.has(occurrenceKey(node))).map(node => node.page.path));
    const connected = new Set<string>(), selected = new Set<string>();
    if (elastic && ontology !== null) for (const edge of scene.edges) {
      if (!semanticSceneEdge(edge)) continue;
      connected.add(edge.sourcePath);connected.add(edge.targetPath);
      if (matchesOntologyEdge(edge)) {selected.add(edge.sourcePath);selected.add(edge.targetPath);}
    }
    const matches = new Set<string>();
    for (const node of scene.nodes) {
      if (!globalFiltering || node.role === "center" || occurrenceKey(node) === scene.entryOccurrence || node.canvasText
        || node.page.transient?.kind === "group" || (matchesNodeFilters(node) && (!connected.has(node.page.path) || selected.has(node.page.path)))) matches.add(node.page.path);
    }
    // Section headings are structural containers. If a section-level relationship matches the
    // global filter, retain its heading node so the matching result is not visually orphaned.
    if (sectionExpansion && globalFiltering) {
      for (const edge of scene.edges) {
        if (!matches.has(edge.targetPath)) continue;
        const source = scene.nodes.find((node) => node.page.path === edge.sourcePath);
        if (source?.page.transient?.kind === "section") matches.add(source.page.path);
      }
    }
    return matches;
  }, [scene.nodes, scene.edges, scene.entryOccurrence, elastic, globalFiltering, predicate, lenses, matchesOntology, predicateRevision, predicateEngine, index, predicateCenter, sectionExpansion, hierarchyMatchedOccurrences]);

  const nodeMatchesCurrentFilter = (node: PositionedNode): boolean =>
    hierarchyMatchedOccurrences ? hierarchyMatchedOccurrences.has(occurrenceKey(node))
      : occurrenceEditorPolicy && occurrenceKey(node) === boundEditorBinding?.occurrenceId || filterMatchedNodePaths.has(node.page.path);
  const linkedNodeFeedback = useRef<(origin: GraphPage, target: GraphPage) => void>(() => {});
  linkedNodeFeedback.current = /** Inspect only the saved pair and this scene's filters; a known ancestor/root stays visible. */ (origin, target) => {
    const currentOrigin = index.get(origin.file?.path ?? origin.path) ?? origin;
    const currentTarget = index.get(target.file?.path ?? target.path) ?? target;
    if (currentOrigin.file !== origin.file || currentTarget.file !== target.file) return;
    const hidden = linkedNodeHidden(index, settings, predicateEngine, predicate, lenses, currentOrigin, currentTarget, predicateCenter);
    const occurrences = scene.nodes.filter(node => node.page.path === currentTarget.path);
    const areaHidden = occurrences.length > 0 && occurrences.every(node => !nodeMatchesCurrentFilter(node)
      || !matchesZoneFilter(node, zoneFilters[areaForNode(node) ?? ""] ?? ""));
    if (hidden && !occurrences.length || areaHidden) new Notice(translate("notice.linkedNodeHidden", {name: index.titleFor(currentTarget)}), 6000);
  };
  useLayoutEffect(/** Feedback reads current view-local filters; navigation, view replacement and unmount retire captured completions. */ () => {
    if (!hostLeaf) return;
    return plugin.registerLinkedNodeFeedback(hostLeaf, /** A stable lease reads the latest filters after an awaited save. */ (origin, target) => linkedNodeFeedback.current(origin, target));
  }, [plugin, hostLeaf, activePath, viewDefinition, sceneScope]);
  const zoneDisplayLayouts = useMemo(() => {
    const layouts: Partial<Record<ScrollZone, ZoneDisplayLayout>> = {};
    for (const zone of ZONES) {
      const panel = scene.zoneViewports[zone];
      if (!panel) continue;
      const nodes = scene.nodes.filter((node) => areaForNode(node) === zone && nodeMatchesCurrentFilter(node));
      const layout = buildZoneDisplayLayout(zone, panel, nodes, zoneFilters[zone] ?? "", settings, index, neighborhood?.center.path ?? activePath);
      layouts[zone] = layout;
    }
    return layouts;
  }, [scene.nodes, scene.zoneViewports, filterMatchedNodePaths, zoneFilters, settings.parentColumns, settings.childColumns, layoutRevision, index, neighborhood?.center, activePath]);

  const renderedNodeMap = useMemo(() => {
    const map = new Map<string, PositionedNode>();
    for (const node of scene.nodes) {
      const zone = areaForNode(node);
      const panel = zone ? scene.zoneViewports[zone] : undefined;
      const local = zone ? zoneDisplayLayouts[zone]?.localPositions.get(occurrenceKey(node)) : undefined;
      let rendered = panel && zone && local
        ? { ...node, x: panel.left + local.x, y: panel.top + local.y - (zoneScrollTop[zone] ?? 0) }
        : node;
      if (nodeDrag && isDraggedNode(node)) rendered = { ...rendered, x: nodeDrag.x, y: nodeDrag.y };
      map.set(occurrenceKey(node), rendered);
    }
    return map;
  }, [scene.nodes, scene.zoneViewports, zoneDisplayLayouts, zoneScrollTop, nodeDrag]);

  const displayedEditorNode = occurrenceEditorPolicy && centralEditorNode
    ? renderedNodeMap.get(occurrenceKey(centralEditorNode)) ?? centralEditorNode : centralEditorNode;
  const editorArea = displayedEditorNode ? areaForNode(displayedEditorNode) : null;
  const editorClip = !centralEditorMaximized && occurrenceEditorPolicy && editorArea ? scene.zoneViewports[editorArea] : undefined;
  centralEditorGeometry.current = {node: displayedEditorNode, page: centralEditorPage, clip: editorClip};
  useLayoutEffect(/** Scroll/resize update the same native host, including its actual area clipping. */ () => {
    syncCentralEditorOverlay();
  }, [displayedEditorNode?.x, displayedEditorNode?.y, displayedEditorNode?.width, displayedEditorNode?.height, editorClip, centralEditorMaximized, viewportSize.width, viewportSize.height]);

  useEffect(() => {
    const pending = pendingNodeFlair;
    if (!pending) return;
    const targetNode = scene.nodes.find((node) => node.page.path === pending.path);
    if (!targetNode) return;

    const finishFlair = (path: string | null, filterZone: ScrollZone | null) => {
      if (flairPendingTimer.current !== null) {
        window.clearTimeout(flairPendingTimer.current);
        flairPendingTimer.current = null;
      }
      setPendingNodeFlair(null);
      setActiveNodeFlair(path);
      setFlairFilterZone(filterZone);
      if (flairClearTimer.current !== null) window.clearTimeout(flairClearTimer.current);
      flairClearTimer.current = window.setTimeout(() => {
        flairClearTimer.current = null;
        setActiveNodeFlair(null);
        setFlairFilterZone(null);
      }, 3600);
    };

    const zone = areaForNode(targetNode);
    const panel = zone ? scene.zoneViewports[zone] : undefined;
    if (zone && panel) {
      const layout = zoneDisplayLayouts[zone];
      const local = layout?.localPositions.get(pending.path);
      if (!local) {
        // The relationship exists, but a bounded-list filter is hiding it. Point the user's
        // attention at the filter rather than silently failing to show where the new link went.
        finishFlair(null, zone);
        return;
      }

      const viewWindow = viewport.current?.ownerDocument.defaultView ?? window;
      viewWindow.requestAnimationFrame(() => {
        const scrollEl = zoneScrollRefs.current[zone];
        if (!scrollEl) return;
        const maxScroll = Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
        const targetTop = Math.max(0, Math.min(maxScroll, local.y - scrollEl.clientHeight / 2));
        scrollEl.scrollTo({ top: targetTop, behavior: "smooth" });
      });
    }

    // Find actions also need to recover from a manually panned/zoomed Plex. Scrollable zones own
    // their internal vertical position, so make the whole zone visible; other nodes use their own
    // world-space rectangle. This keeps camera movement minimal instead of resetting zoom-to-fit.
    const viewportEl = viewport.current;
    if (viewportEl) {
      const rect = panel
        ? { left: panel.left, top: panel.top, right: panel.left + panel.width, bottom: panel.top + panel.height }
        : {
          left: targetNode.x - targetNode.width / 2,
          top: targetNode.y - targetNode.height / 2,
          right: targetNode.x + targetNode.width / 2,
          bottom: targetNode.y + targetNode.height / 2,
        };
      const current = camera.current;
      const margin = 32;
      const left = current.x + rect.left * current.scale;
      const right = current.x + rect.right * current.scale;
      const top = current.y + rect.top * current.scale;
      const bottom = current.y + rect.bottom * current.scale;
      let dx = 0;
      let dy = 0;
      if (left < margin) dx = margin - left;
      else if (right > viewportEl.clientWidth - margin) dx = viewportEl.clientWidth - margin - right;
      if (top < margin) dy = margin - top;
      else if (bottom > viewportEl.clientHeight - margin) dy = viewportEl.clientHeight - margin - bottom;
      if (dx || dy) applyCamera({ ...current, x: current.x + dx, y: current.y + dy });
    }

    finishFlair(pending.path, null);
  }, [pendingNodeFlair, scene.nodes, scene.zoneViewports, zoneDisplayLayouts]);

  const revealedEditor = useRef<string | null>(null);
  useLayoutEffect(/** Reveal a newly admitted contained attention or resized bound editor once.
   * Ordinary scrolling/selection never pulls it back or changes the camera/editor focus. */ () => {
    const node = boundEditorBinding ? admittedBoundNode : scene.nodes.find(row => occurrenceKey(row) === scene.entryOccurrence && !!row.areaId);
    if (!node) {revealedEditor.current = null;return;}
    const zone = areaForNode(node), panel = zone ? scene.zoneViewports[zone] : undefined;
    const key = boundEditorBinding ? `${boundEditorBinding.id}:${boundEditorBinding.dimensions.width}:${boundEditorBinding.dimensions.height}`
      : JSON.stringify([viewLifetime, scene.entryOccurrence, zone, node.width, node.height, panel?.width, panel?.height]);
    if (revealedEditor.current === key) return;
    if (!zone || !panel || panel.scrollable === false) {revealedEditor.current = key;return;}
    const scroll = zoneScrollRefs.current[zone], local = zoneDisplayLayouts[zone]?.localPositions.get(occurrenceKey(node));
    if (!scroll || !local) return;
    const top = revealRowScrollTop(local.y, node.height + 32, scroll.scrollTop, scroll.clientHeight, scroll.scrollHeight);
    revealedEditor.current = key;
    if (top !== scroll.scrollTop) {scroll.scrollTop = top;setZoneScrollTop(current => ({...current, [zone]: top}));}
  }, [boundEditorBinding, admittedBoundNode, scene.entryOccurrence, scene.nodes, scene.zoneViewports, zoneDisplayLayouts, viewLifetime]);

  const pendingBranchReveal = useRef<{id: string; lifetime: number; scope: string; previousScene: HostPlexScene; camera: {x: number; y: number; scale: number}; scrollTop?: number} | null>(null);
  useLayoutEffect(/** An accepted single-branch expansion reveals its exact row after measured reflow, without changing selection or editor focus; fixed areas reuse minimal canvas reveal. */ () => {
    const pending = pendingBranchReveal.current;
    if (!pending) return;
    if (pending.lifetime !== viewLifetime || pending.scope !== sceneScope || !sameFitCamera(pending.camera, camera.current)) { pendingBranchReveal.current = null; return; }
    if (scene === pending.previousScene) return;
    const node = scene.nodes.find(row => occurrenceKey(row) === pending.id), zone = node ? areaForNode(node) : null;
    if (!node?.branch?.expanded) { pendingBranchReveal.current = null; return; }
    const panel = zone ? scene.zoneViewports[zone] : undefined, scroll = zone ? zoneScrollRefs.current[zone] : undefined;
    const local = zone ? zoneDisplayLayouts[zone]?.localPositions.get(pending.id) : undefined;
    if (node?.branch?.expanded && zone && panel && scroll && local) {
      const top = revealRowScrollTop(local.y, node.height, scroll.scrollTop, scroll.clientHeight, scroll.scrollHeight);
      pending.scrollTop = top;
      if (top !== scroll.scrollTop) { scroll.scrollTop = top; setZoneScrollTop(current => ({...current, [zone]: top})); }
    }
    if (node?.branch?.expanded && panel?.scrollable === false) {
      revealFindHit(node.page.path, sceneNodeKeys.get(node));
      pending.camera = {...camera.current};
    }
    if (node?.branch?.status !== "loading") pendingBranchReveal.current = null;
  }, [scene, zoneDisplayLayouts, viewLifetime, sceneScope]);

  const admittedEdgeOccurrences = useMemo(/** Scroll position never removes an admitted relationship; real filters and area membership still do. */ () => {
    const admitted = new Set<string>();
    for (const node of scene.nodes) {
      if (!nodeMatchesCurrentFilter(node)) continue;
      const zone = areaForNode(node), panel = zone ? scene.zoneViewports[zone] : undefined;
      if (isDraggedNode(node) || !zone || !panel || zoneDisplayLayouts[zone]?.localPositions.has(occurrenceKey(node))) admitted.add(occurrenceKey(node));
    }
    return admitted;
  }, [scene.nodes, scene.zoneViewports, filterMatchedNodePaths, zoneDisplayLayouts, nodeDrag]);

  const visibleOccurrenceIds = useMemo(() => {
    const paths = new Set<string>();
    for (const node of scene.nodes) {
      if (!nodeMatchesCurrentFilter(node)) continue;
      if (isDraggedNode(node)) {
        paths.add(occurrenceKey(node));
        continue;
      }
      const zone = areaForNode(node);
      const panel = zone ? scene.zoneViewports[zone] : undefined;
      if (!zone || !panel) {
        paths.add(occurrenceKey(node));
        continue;
      }
      if (!zoneDisplayLayouts[zone]?.localPositions.has(occurrenceKey(node))) continue;
      const rendered = renderedNodeMap.get(occurrenceKey(node));
      if (!rendered) continue;
      const panelBottom = panel.top + panel.height;
      // Visible rows drive finite metadata demand and discovery; admitted edges have independent paint clipping.
      if (rendered.y - rendered.height / 2 >= panel.top && rendered.y + rendered.height / 2 <= panelBottom) {
        paths.add(occurrenceKey(node));
      }
    }
    return paths;
  }, [scene.nodes, scene.zoneViewports, filterMatchedNodePaths, zoneDisplayLayouts, renderedNodeMap, nodeDrag]);

  const visibleNodePaths = useMemo(() => new Set(scene.nodes.filter(node => visibleOccurrenceIds.has(occurrenceKey(node))).map(node => node.page.path)), [scene.nodes, visibleOccurrenceIds]);
  const shownPeerTargets = useMemo(/** Retain filtered peer endpoints per displayed occurrence for its badge and tooltip. */ () => {
    const targets = new Map<string, Set<string>>();
    if (globalFiltering) for (const edge of scene.edges) {
      if (!matchesOntologyEdge(edge) || !edge.sourceOccurrence || !edge.targetOccurrence || !["left", "right", "previous", "next"].includes(edge.role)
        || !visibleOccurrenceIds.has(edge.sourceOccurrence) || !visibleOccurrenceIds.has(edge.targetOccurrence)) continue;
      const rows = targets.get(edge.sourceOccurrence) ?? new Set<string>(); rows.add(edge.targetPath); targets.set(edge.sourceOccurrence, rows);
    }
    return targets;
  }, [scene.edges, globalFiltering, matchesOntology, visibleOccurrenceIds]);

  const filteredGateCounts = useMemo(/** Count surviving scene pairs by canonical endpoint membership, before viewport clipping. */ () => {
    if (!globalFiltering) return null;
    return projectFilteredGateCounts(scene.nodes, scene.edges.filter(matchesOntologyEdge), filterMatchedNodePaths, index);
  }, [globalFiltering, scene.nodes, scene.edges, filterMatchedNodePaths, index, matchesOntology, renderRevision, semanticRevision, predicateRevision]);

  const expandedClusters = useMemo<ExpandedCluster[]>(/** Project descendant strips with the original base node's captured scene identity. */ () => {
    if (!viewDefinition.capabilities.descendants || sectionExpansion || settings.graphDepth !== 2 || !neighborhood) return [];
    const clusters: ExpandedCluster[] = [];

    for (const baseNode of scene.nodes) {
      if (isEditorOccurrence(baseNode) || baseNode.role === "center" || baseNode.page.transient?.kind === "group" || !visibleNodePaths.has(baseNode.page.path)) continue;
      if (isDraggedNode(baseNode)) continue;
      const parent = renderedNodeMap.get(baseNode.page.path);
      if (!parent) continue;

      const relations = expandedChildRelations(baseNode.page, neighborhood.center);
      if (!relations.length) continue;

      const miniScale = parent.role === "sibling" ? siblingScale(settings) : 1;
      const metrics = expandedMiniLayout(settings, parent.width, relations.length, miniScale);
      const { width, columns, rowHeight, contentHeight, columnGap, topGap } = metrics;
      const top = parent.y + parent.height / 2 + topGap;
      const zone = areaForNode(baseNode);
      const bounds = zone ? scene.zoneViewports[zone] ?? scene.zoneAreas[zone] : undefined;
      // Child boxes are rendered above the camera as siblings of scrollers. Clip their actual
      // viewport to their owning band's bottom so they cannot leak into the child region.
      const viewportHeight = bounds ? Math.min(metrics.viewportHeight, bounds.top + bounds.height - top) : metrics.viewportHeight;
      if (viewportHeight <= 0) continue;
      const cellWidth = width / columns;
      const scrollTop = Math.max(0, Math.min(expandedScrollTop[parent.page.path] ?? 0, Math.max(0, contentHeight - viewportHeight)));
      const clusterKey = `expanded:${sceneNodeKeys.get(baseNode)}`;

      const children: ExpandedMiniThought[] = relations.map((relation, indexValue) => {
        const col = indexValue % columns;
        const row = Math.floor(indexValue / columns);
        const baseStyle = resolveNodeStyle(relation.page, relation, "child", settings);
        const label = index.titleFor(relation.page);
        const lensStyle = graphLensNodeStyle(predicateEngine, index, lenses, {
          page: relation.page,
          label,
          center: neighborhood.center,
          edge: { role: relation.role, relationType: relation.relationType, definition: relation.typeDefinition, linkDirection: relation.linkDirection, sourcePath: baseNode.page.path, targetPath: relation.page.path },
        });
        const style = { ...baseStyle, ...lensStyle };
        const maxChars = Math.min(22, effectiveLabelLimit(style.maxLabelLength ?? 30));
        const shownChars = Math.min(label.length + (relation.page.isTag ? style.prefix?.length ?? 0 : 0), maxChars);
        const iconReserve = extraCanvasTagIconWidth(relation.page, style, false);
        const nodeWidth = Math.max(64 * miniScale, Math.min(cellWidth - columnGap, (34 + shownChars * 3.8 + iconReserve) * miniScale));
        return {
          key: JSON.stringify([clusterKey, relation.page.path, indexValue]),
          relation,
          label,
          style,
          baseStyle,
          localX: (col + 0.5) * cellWidth,
          localY: row * rowHeight + rowHeight / 2,
          width: nodeWidth,
          height: 16 * miniScale * (settings.baseFontSize ?? 12.4) / 12.4,
        };
      });

      clusters.push({
        key: clusterKey,
        parent,
        left: parent.x - width / 2,
        top,
        width,
        viewportHeight,
        contentHeight,
        scrollTop,
        children,
      });
    }

    return clusters;
  }, [expandedChildRelations, sectionExpansion, settings.graphDepth, settings.compactingFactor, settings.horizontalCompactingFactor, settings.compactView, settings.minLinkLength, settings.childColumns, settings.maxItemCount, settings.siblingRelativeSize, neighborhood, scene.nodes, sceneNodeKeys, visibleNodePaths, renderedNodeMap, expandedScrollTop, index, layoutRevision, predicate, lenses, predicateRevision, predicateEngine]);

  /** Pair wording consumes only existing exact-pair explanations; physical definitions remain
   * authoritative for filtering, styles and source mutations. Transient occurrences retain their
   * real document endpoints even when their section has folded out of the visible scene. */
  const connectionCaption = useCallback((definition:string|undefined,show:boolean|undefined,sourcePath:string,targetPath:string,
    sourcePage?:GraphPage,targetPage?:GraphPage):string|undefined=>{
    const pairs=ontologyPairs;
    if(!show||!pairs||!hasDirectionalCaption(definition,pairs))return definition;
    const explanation=sectionExpansion?.explanations.get(sourcePath+'\u0000'+targetPath)??index.explainRelationship(sourcePath,targetPath);
    const source=sourcePage??sectionExpansion?.sections.find(/** Folded section sources still carry their original document identity. */ section=>section.page.path===sourcePath)?.page;
    const physicalSource=source?.transient?.kind==='section'?source.transient.sourcePath:source?.transient?.actualPath??source?.path??sourcePath;
    const physicalTarget=targetPage?.transient?.kind==='section'?targetPage.transient.sourcePath:targetPage?.transient?.actualPath??targetPage?.path??targetPath;
    return directionalRelationCaption(definition,pairs,physicalSource,physicalTarget,explanation?.decisions);
  },[index,sectionExpansion,ontologyPairs]);

  const retainedPresentationDemand = useRef<Set<GraphPage>>(new Set());
  /** Retain exact visible page membership across unrelated scene renders; new page incarnations still repair. */
  const presentationDemandPages = useMemo(() => {
    const pages = new Set<GraphPage>();
    for (const node of scene.nodes) if (visibleNodePaths.has(node.page.path)) {
      const page = presentationPage(node.page, index);
      if (page) pages.add(page);
    }
    for (const cluster of expandedClusters) for (const child of cluster.children) {
      const y = cluster.top + child.localY - cluster.scrollTop;
      if (y - child.height / 2 >= cluster.top && y + child.height / 2 <= cluster.top + cluster.viewportHeight) {
        const page = presentationPage(child.relation.page, index);
        if (page) pages.add(page);
      }
    }
    const retained = retainedPresentationDemand.current;
    if (retained.size === pages.size && [...pages].every(page => retained.has(page))) return retained;
    retainedPresentationDemand.current = pages;
    return pages;
  }, [scene.nodes, visibleNodePaths, expandedClusters, index]);
  // This is a separate occurrence selection. It owns neither attention nor keyboard navigation.
  const groupScope = JSON.stringify([viewDefinition.id, viewLifetime, elastic?.documentKey ?? activePath]);
  const [groupSelection, setGroupSelection] = useState<{scope: string; keys: ReadonlySet<string>}>(() => ({scope: groupScope, keys: EMPTY_GROUP}));
  const groupKeys = groupSelection.scope === groupScope ? groupSelection.keys : EMPTY_GROUP;
  const clearGroup = (): void => {
    if (groupKeys.size) setGroupSelection({scope: groupScope, keys: EMPTY_GROUP});
  };
  const selectableSceneOccurrences = useMemo(/** Selection follows admitted area rows independently of scrolling. */ () => {
    const occurrences = new Map<string, {page: GraphPage; spatialId?: string}>();
    for (const node of scene.nodes) {
      const key = sceneNodeKeys.get(node);
      if (key !== undefined && admittedEdgeOccurrences.has(occurrenceKey(node)) && (!node.page.transient || node.canvasText)) {
        occurrences.set(key, {page: node.page, spatialId: elastic ? occurrenceKey(node) : undefined});
      }
    }
    return occurrences;
  }, [scene.nodes, sceneNodeKeys, admittedEdgeOccurrences, Boolean(elastic)]);
  const selectableOccurrences = useMemo(() => {
    if (!expandedClusters.length) return selectableSceneOccurrences;
    const occurrences = new Map(selectableSceneOccurrences);
    for (const cluster of expandedClusters) for (const child of cluster.children) {
      occurrences.set(child.key, {page: child.relation.page});
    }
    return occurrences;
  }, [selectableSceneOccurrences, expandedClusters]);
  const activeGroup = useRef({scope: groupScope, selectableOccurrences, groupKeys});
  useLayoutEffect(/** Stale native drag payloads and menus can read only committed occurrences. */ () => {
    activeGroup.current = {scope: groupScope, selectableOccurrences, groupKeys};
  }, [groupScope, selectableOccurrences, groupKeys]);
  useEffect(() => () => {releaseGroupDrag.current?.(); releaseGroupDrag.current = null;}, [groupScope]);
  const groupModifier = (event: Pick<MouseEvent, "shiftKey" | "altKey" | "ctrlKey" | "metaKey">): boolean =>
    event.shiftKey && !event.altKey && !event.ctrlKey && !event.metaKey;
  const toggleGroup = (key: string | undefined, event: MouseEvent<HTMLDivElement>): boolean => {
    if (!groupModifier(event) || !key || !selectableOccurrences.has(key)) return false;
    event.preventDefault();
    event.stopPropagation();
    if (event.detail > 1 || Date.now() < suppressActivateUntil.current) return true;
    setGroupSelection(previous => {
      const keys = new Set(previous.scope === groupScope ? previous.keys : undefined);
      if (keys.has(key)) keys.delete(key); else keys.add(key);
      return {scope: groupScope, keys};
    });
    return true;
  };
  const relatedSelection = (key: string): Map<Role, Set<string>> => {
    const result = new Map<Role, Set<string>>();
    const origin = selectableOccurrences.get(key)?.page;
    if (!origin || origin.transient) return result;
    const source = index.get(origin.path) ?? origin;
    const byPath = new Map<string, string[]>();
    for (const [id, {page}] of selectableOccurrences) {
      if (page.path === origin.path) continue;
      const keys = byPath.get(page.path);
      if (keys) keys.push(id); else byPath.set(page.path, [id]);
    }
    for (const [role] of GROUP_SELECTION_ROLES) {
      const matches = new Set<string>();
      const rows = role === "sibling" ? neighborhood?.center.path === origin.path ? neighborhood.siblings : [] : index.neighbours(source, role);
      for (const row of rows) {
        const keys = byPath.get(row.page.path);
        if (!keys || !matchesOntology(row) || !matchesVisibleCandidate(predicateEngine, index, predicate, lenses, row.page,
          index.titleFor(row.page), row.typeDefinition, predicateCenter, {role, relationType: row.relationType, linkDirection: row.linkDirection,
            sourcePath: source.path, targetPath: row.page.path})) continue;
        for (const id of keys) matches.add(id);
      }
      if (matches.size) result.set(role, matches);
    }
    return result;
  };
  const currentRelatedSelection = useRef(relatedSelection);
  useLayoutEffect(() => {currentRelatedSelection.current = relatedSelection;});
  const presentationDemandCenters = useMemo(/** Keep recovery ownership stable across presentation-only renders. */ () => new Set([
    activePath, sceneScope, ...hierarchyDemand.held, ...(boundEditorBinding ? [boundEditorBinding.target.nodeId] : []),
  ]), [activePath, sceneScope, hierarchyDemand.revision, boundEditorBinding?.target.nodeId, viewDefinition.id, viewLifetime]);
  useEffect(() => {
    let release: (() => void) | null = null;
    /** Hidden Obsidian leaves stay mounted; release optional work until this surface is revealed. */
    const refreshVisibility = (): void => {
      const visible = plugin.isKplexLeafVisible(hostLeaf);
      if (visible && !release) release = index.acquirePresentationDemand(presentationDemandPages, presentationDemandCenters);
      else if (!visible && release) { release(); release = null; }
    };
    refreshVisibility();
    const releaseView = viewSession?.own(() => {release?.();release = null;});
    const unsubscribe = plugin.subscribeKplexVisibility(refreshVisibility);
    return () => { unsubscribe(); releaseView?.(); release?.(); };
  }, [plugin, hostLeaf, index, presentationDemandPages, presentationDemandCenters, viewSession, viewLifetime]);

  const expandedConnectors = useMemo(/** Descendant captions retain their real definition tier, matching ordinary connector labels. */ () => {
    if (settings.graphDepth !== 2) return [] as Array<{ key:string;sourcePath:string;targetPath:string;d:string;stroke:string;width:number;dash?:string;markerStart?:string;markerEnd?:string;definition?:string;caption?:string;relationType:RelationType;midpoint:Point;style:PositionedEdge['style'];inspectStyle?:()=>PublicCanvasStyle }>;
    const connectors: Array<{ key:string;sourcePath:string;targetPath:string;d:string;stroke:string;width:number;dash?:string;markerStart?:string;markerEnd?:string;definition?:string;caption?:string;relationType:RelationType;midpoint:Point;style:PositionedEdge['style'];inspectStyle?:()=>PublicCanvasStyle }> = [];
    for (const cluster of expandedClusters) {
      const source = gatePoint(cluster.parent, "bottom");
      for (const child of cluster.children) {
        const childY = cluster.top + child.localY - cluster.scrollTop;
        const childTop = childY - child.height / 2;
        const childBottom = childY + child.height / 2;
        if (childTop < cluster.top || childBottom > cluster.top + cluster.viewportHeight) continue;
        const target = { x: cluster.left + child.localX, y: childTop - 2 };
        const geometry = edgeGeometry(source, target, "bottom", "top", settings.connectorStyle);
        const baseStyle = resolveLinkStyle(child.relation, paintSettings, cluster.parent.page);
        const trace = publicScene ? captureStyleLenses() : undefined;
        const lensStyle = neighborhood ? graphLensEdgeStyle(predicateEngine, index, paintLenses, {
          page: child.relation.page,
          label: child.label,
          center: neighborhood.center,
          edge: { role: child.relation.role, relationType: child.relation.relationType, definition: child.relation.typeDefinition, linkDirection: child.relation.linkDirection, sourcePath: cluster.parent.page.path, targetPath: child.relation.page.path },
        }, trace?.applied) : {};
        const style = { ...baseStyle, ...lensStyle };
        const reverse = child.relation.linkDirection === (settings.inverseArrowDirection ? LinkDirection.TO : LinkDirection.FROM);
        connectors.push({
          key: child.key, sourcePath: cluster.parent.page.path, targetPath: child.relation.page.path,
          definition: child.relation.typeDefinition,
          relationType: child.relation.relationType,
          caption: connectionCaption(child.relation.typeDefinition,style.showLabel,cluster.parent.page.path,child.relation.page.path,cluster.parent.page,child.relation.page),
          midpoint: geometry.midpoint, style,
          d: geometry.d,
          stroke: alphaHexToCss(style.strokeColor, NATIVE_LINK_STROKE),
          inspectStyle: trace ? /** Capture the descendant's live paint match and use the same resolved base layers. */ () =>
            summarizePublicStyle({kind: "link", id: `expanded-edge:${child.key}`}, style, baseStyle,
              linkStyleLayers(child.relation, paintSettings, cluster.parent.page, child.relation.page), trace.layers,
              {stroke: alphaHexToCss(style.strokeColor, NATIVE_LINK_STROKE), text: alphaHexToCss(style.textColor, NATIVE_LINK_TEXT)}) : undefined,
          width: Math.max(0.65, (style.strokeWidth ?? DEFAULT_RENDERED_LINK_WIDTH) * 0.75),
          dash: style.strokeStyle === "dashed" ? "5 5" : style.strokeStyle === "dotted" ? "1.5 5" : undefined,
          markerStart: markerFor(reverse ? style.endArrowHead : style.startArrowHead),
          markerEnd: markerFor(reverse ? style.startArrowHead : style.endArrowHead),
        });
      }
    }
    return connectors;
  }, [expandedClusters, settings.graphDepth, settings.connectorStyle, settings.inverseArrowDirection, settings.baseLinkStyle, settings.hierarchyLinkStyles, neighborhood, predicateEngine, index, paintLenses, predicateRevision, connectionCaption, publicScene]);

  // Find uses this surface's projection, including overflow rows and expanded children.
  // Global lenses and area filters exclude candidates; camera clipping does not.
  const findNodePaths = new Set<string>();
  const findOccurrences = new Map<string, {path: string; occurrenceId?: string}>();
  for (const node of scene.nodes) {
    const zone = areaForNode(node);
    if (!nodeMatchesCurrentFilter(node)) continue;
    if (zone && scene.zoneViewports[zone] && !zoneDisplayLayouts[zone]?.localPositions.has(occurrenceKey(node))) continue;
    if (matchesFindNode(findQuery, node.label, node.page.path, findIncludePath)) {
      findNodePaths.add(node.page.path); findOccurrences.set(node.occurrenceId ?? node.page.path,
        {path: node.page.path, occurrenceId: node.occurrenceId ? sceneNodeKeys.get(node) : undefined});
    }
  }
  for (const cluster of expandedClusters) for (const child of cluster.children) {
    if (matchesFindNode(findQuery, child.label, child.relation.page.path, findIncludePath)) {
      findNodePaths.add(child.relation.page.path);findOccurrences.set(child.relation.page.path, {path: child.relation.page.path});
    }
  }
  const findPaths = [...findOccurrences.keys()];
  const finding = !centralEditorMaximized && Boolean(findQuery.trim());
  const findHitKey = JSON.stringify(findPaths);
  /** Reveal a displayed card without transferring attention or document ownership. */
  const revealCardElement = (root: HTMLElement, target: HTMLElement): void => {
    const scroll = target.closest<HTMLElement>(".kplex-zone-scroll, .kplex-expanded-scroll");
    if (scroll) {
      const nodeRect = target.getBoundingClientRect(), scrollRect = scroll.getBoundingClientRect();
      if (nodeRect.top < scrollRect.top || nodeRect.bottom > scrollRect.bottom) {
        scroll.scrollTo({ top: scroll.scrollTop + ((nodeRect.top + nodeRect.bottom - scrollRect.top - scrollRect.bottom) / 2) / camera.current.scale, behavior: "auto" });
      }
    }
    const rect = target.getBoundingClientRect(), bounds = root.getBoundingClientRect();
    const dx = rect.width > bounds.width - 64 ? (bounds.left + bounds.right - rect.left - rect.right) / 2
      : rect.left < bounds.left + 32 ? bounds.left + 32 - rect.left : rect.right > bounds.right - 32 ? bounds.right - 32 - rect.right : 0;
    const dy = rect.height > bounds.height - 80 ? (bounds.top + bounds.bottom - rect.top - rect.bottom) / 2
      : rect.top < bounds.top + 48 ? bounds.top + 48 - rect.top : rect.bottom > bounds.bottom - 32 ? bounds.bottom - 32 - rect.bottom : 0;
    if (dx || dy) applyCamera((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
  };
  /** Find reuses the camera framing applied to an explicitly opened card editor. */
  const revealFindHit = (path: string, keyboardId?: string): void => {
    const root = viewport.current;
    if (!root) return;
    const target = Array.from(root.querySelectorAll<HTMLElement>("[data-kplex-path]")).find((element) =>
      keyboardId ? element.dataset.kplexKeyboardId === keyboardId : element.dataset.kplexPath === path);
    if (target) revealCardElement(root, target);
  };
  useLayoutEffect(/** A collision-free insertion can land outside the current aperture. Reveal the editor once. */ () => {
    const root = viewport.current, id = elastic?.editingTextCard;
    if (!root || !id) return;
    const target = Array.from(root.querySelectorAll<HTMLElement>(".kplex-elastic-text-card")).find(element => element.dataset.kplexSpatialId === id);
    if (target) revealCardElement(root, target);
  }, [elastic?.documentKey, elastic?.editingTextCard]);
  const keyboardNodes = useMemo<PlexKeyboardNode[]>(/** Select displayed rows, retaining overflow positions but excluding filtered-out nodes. */ () => {
    const nodes: PlexKeyboardNode[] = [];
    for (const node of scene.nodes) {
      if (!nodeMatchesCurrentFilter(node)) continue;
      const zone = areaForNode(node);
      const panel = zone ? scene.zoneViewports[zone] : undefined;
      const local = zone ? zoneDisplayLayouts[zone]?.localPositions.get(occurrenceKey(node)) : undefined;
      if (panel && !local) continue;
      const rendered = renderedNodeMap.get(occurrenceKey(node)) ?? node;
      const area = zone ? scene.zoneAreas[zone] : undefined;
      nodes.push({ id: sceneNodeKeys.get(node)!, path: node.page.path, label: node.label, section: zone ?? "center",
        x: rendered.x, y: rendered.y, sectionX: area ? area.left + area.width / 2 : node.x,
        sectionY: area ? area.top + area.height / 2 : node.y });
    }
    for (const cluster of expandedClusters) for (const child of cluster.children) {
      const zone = areaForNode(cluster.parent);
      const area = zone ? scene.zoneAreas[zone] : undefined;
      nodes.push({ id: child.key, path: child.relation.page.path, label: child.label, section: zone ?? "center",
        x: cluster.left + child.localX, y: cluster.top + child.localY - cluster.scrollTop,
        sectionX: area ? area.left + area.width / 2 : cluster.parent.x,
        sectionY: area ? area.top + area.height / 2 : cluster.parent.y });
    }
    return nodes;
  }, [scene.nodes, scene.zoneViewports, scene.zoneAreas, sceneNodeKeys, filterMatchedNodePaths, zoneDisplayLayouts, expandedClusters, renderedNodeMap]);
  const selection = usePlexKeyboardNavigation({
    activePath, scopeKey: JSON.stringify([viewDefinition.id, viewLifetime, elastic?.documentKey ?? sceneScope]), normalMode: !viewFailed && !areaSettingsMode && !connectDrag && !nodeDrag && !resizingArea && !relationshipUpdating,
    nodes: keyboardNodes, entryId: scene.entryOccurrence,
    reveal: /** Reveal the exact occurrence through existing overflow scroll and camera policy. */ node => {
      clearHoverIntent(true); revealFindHit(node.path, node.id);
    },
  });
  useEffect(/** Hierarchy Find selects its exact displayed hit without activation; legacy Find retains reveal-only behavior. */ () => {
    if (!centralEditorMaximized && findPaths.length) {
      const hit = findOccurrences.get(findPaths[((findCursor % findPaths.length) + findPaths.length) % findPaths.length]);
      if (hit) {
        if ((viewDefinition.hierarchy || elastic) && hit.occurrenceId) selection.select(hit.occurrenceId);
        else revealFindHit(hit.path, hit.occurrenceId);
      }
    }
  }, [findQuery, findCursor, findHitKey, centralEditorMaximized, viewDefinition, viewLifetime, sceneScope]);
  /** Cancel passive-follow motion immediately; deliberate navigation captures its live source rectangle. */
  const prepareNavigation = (identity: string, origin: "user" | "wander" | "follow"): void => {
    if (origin === "follow") {
      sceneMotion.cancelAll();
      incomingCenter.current = null;
      navigationOccurrence.current = null;
      wanderMotion.current = false;
      return;
    }
    const root = viewport.current;
    const selected = selection.readSelected();
    const explicit = navigationOccurrence.current?.identity === identity ? navigationOccurrence.current.id : null;
    navigationOccurrence.current = null;
    const occurrences = Array.from(root?.querySelectorAll<HTMLElement>("[data-kplex-path]") ?? []).filter(/** Paths remain exact opaque projection identities. */ element => element.dataset.kplexPath === identity);
    const element = occurrences.find(/** The selected duplicate owns its source geometry when explicitly chosen. */ item => item.dataset.kplexKeyboardId === (explicit ?? selected?.id)) ?? occurrences[0];
    const rect = element?.getBoundingClientRect();
    const bounds = root?.getBoundingClientRect();
    const visible = rect && bounds && rect.width > 0 && rect.height > 0 && rect.bottom > bounds.top && rect.top < bounds.bottom && rect.right > bounds.left && rect.left < bounds.right;
    incomingCenter.current = { identity, origin, rect: visible ? { left: rect.left, top: rect.top, width: rect.width, height: rect.height } : null };
    wanderMotion.current = origin === "wander";
  };
  const wanderCandidates = useMemo<readonly WanderDestination[]>(/** Reuse the finite occurrence projection once per publication instead of rescanning it on every readiness poll. */ () => {
    const pages = new Map(scene.nodes.map(/** Exact occurrence keys disambiguate repeated semantic endpoints. */ node => [sceneNodeKeys.get(node), node.page]));
    for (const cluster of expandedClusters) for (const child of cluster.children) pages.set(child.key, child.relation.page);
    return keyboardNodes.flatMap(/** Transient headings/section targets and unresolved placeholders cannot start autonomous navigation. */ node => {
      const projected = pages.get(node.id);
      const page = index.get(node.path);
      if (!page || projected?.transient || page.transient || page.path === activePath || !(page.file || page.isFolder || page.isTag || page.url)
        || !index.isVisiblePage(page, settings) || page.file && plugin.app.vault.getFileByPath(page.file.path) !== page.file) return [];
      return [{ node: actionNodeRef(page), occurrenceId: node.id }];
    });
  }, [keyboardNodes, scene.nodes, sceneNodeKeys, expandedClusters, index, plugin, settings, activePath, renderRevision, semanticRevision]);
  /** Read current local scene/motion readiness without acquiring sources or rebuilding projection. */
  const readWanderScene = (): WanderScene => {
    const root = viewport.current;
    const center = persistentNeighborhood?.center;
    // Numerical/physical gate coverage is independent of navigable local incidence. A view may
    // omit gates or keep a rooted layout while attention moves. Read the existing cache-only
    // certificate for attention instead; this never acquires sources or requires corpus readiness.
    const currentCenter = center?.path === activePath && index.get(activePath) === center;
    const prepared = currentCenter && index.viewScopeCoverage(activePath).prepared;
    return { center: root?.isConnected && currentCenter ? center.path : null,
      ready: Boolean(root?.isConnected && plugin.isKplexLeafVisible(hostLeaf) && prepared && !viewFailed && !scene.failed && !sceneTransitioning && !pathChangedThisRender
        && !sceneMotion.isRunning() && !nodeDrag && !connectDrag && !areaSettingsMode && !relationshipUpdating), candidates: wanderCandidates };
  };
  /** Revalidate occurrence, visibility and native incarnation after anticipation or an index publication. */
  const resolveWanderDestination = (destination: WanderDestination): GraphPage | null => {
    if (!readWanderScene().candidates.some(item => item.occurrenceId === destination.occurrenceId && item.node.identity === destination.node.identity)) return null;
    const page = resolveActionPage(index, destination.node);
    return page && index.isVisiblePage(page, settings) && (!page.file || plugin.app.vault.getFileByPath(page.file.path) === page.file) ? page : null;
  };
  /** Use existing selection/reveal and keep an exact lease so user-owned selection is never erased. */
  const highlightWander = (destination: WanderDestination): boolean => {
    if (!resolveWanderDestination(destination)) return false;
    wanderSelection.current = { center: activePath, previous: selection.readSelected()?.id ?? null, owned: destination.occurrenceId };
    return selection.select(destination.occurrenceId);
  };
  /** Release only a still-owned temporary highlight and cancel Wander-origin motion on interruption. */
  const clearWander = (): void => {
    const owned = wanderSelection.current; wanderSelection.current = null;
    if (owned?.center === activePath && selection.readSelected()?.id === owned.owned && !selection.select(owned.previous)) selection.select(null);
    if (wanderMotion.current) { sceneMotion.cancelAll(); incomingCenter.current = null; wanderMotion.current = false; }
  };
  const keyboardSelection = selection.selectedId;
  useLayoutEffect(/** Keep the exact keyboard row admitted if the camera pans away. */ () => {
    if (elastic) setSpatialSelection(keyboardSelection ?? undefined);
  }, [elastic?.documentKey, keyboardSelection]);
  const outgoingViewState = useRef({selected: selection.readSelected, groups: unfoldedGroups, sectionExpanded, expandedSectionIds});
  outgoingViewState.current = {selected: selection.readSelected, groups: unfoldedGroups, sectionExpanded, expandedSectionIds};
  const [keyboardConnect, setKeyboardConnect] = useState<NodeRef | null>(null);
  const keyboardConnectRef = useRef<NodeRef | null>(null);
  const typeSelection = usePlexTypeSelection({ activePath, scopeKey: JSON.stringify([viewDefinition.id, viewLifetime, sceneScope]), nodes: keyboardNodes, selection,
    normalMode: !viewFailed && !areaSettingsMode && !connectDrag && !nodeDrag && !resizingArea && !relationshipUpdating && !centralEditorMaximized && !keyboardConnect,
  });
  const visibleConnectSession = `${actionSurfaceId}:visible-connect`;
  const graphDialogs = useRef(new Set<{ close(): void; retire?(): void }>());
  useLayoutEffect(/** Entering read-only mode releases the current canvas's edit gestures and dialogs. */ () => {
    if (!readOnly) return;
    cancelPendingGateLongPress();
    cancelTouchLongPress();
    retireSpatialPointer();
    if (connectDrag?.savedSource) connectDrag.savedSource.release();
    else if (connectDrag?.sourceGateElement?.hasPointerCapture(connectDrag.pointerId)) {
      connectDrag.sourceGateElement.releasePointerCapture(connectDrag.pointerId);
    }
    setConnectDrag(null);
    setNodeDrag(null);
    setExternalDropZone(null);
    setPropertyDropArea(null);
    setSpatialDropReady(false);
    clearHoverIntent(true);
    keyboardConnectRef.current = null;
    setKeyboardConnect(null);
    plugin.actionManager.closeSession(visibleConnectSession);
    for (const dialog of [...graphDialogs.current]) {if (dialog.retire) dialog.retire(); else dialog.close();}
    graphDialogs.current.clear();
  }, [readOnly]);
  const graphDialogSerial = useRef(0);
  const connectionAppearance = useRef<((sourcePath: string, targetPath: string, invoker: HTMLButtonElement, current: () => boolean, edgeId: string) => void) | null>(null);
  const markdownExportPresentation = useRef({scene, matches: filterMatchedNodePaths, areas: zoneDisplayLayouts, clusters: expandedClusters, paintSettings, paintLenses});
  markdownExportPresentation.current = {scene, matches: filterMatchedNodePaths, areas: zoneDisplayLayouts, clusters: expandedClusters, paintSettings, paintLenses};
  const imageExportPresentation = useRef({scene, matches: filterMatchedNodePaths, areas: zoneDisplayLayouts, paintSettings, paintLenses, showCrossLinks, zoneScrollTop, expandedScrollTop});
  imageExportPresentation.current = {scene, matches: filterMatchedNodePaths, areas: zoneDisplayLayouts, paintSettings, paintLenses, showCrossLinks, zoneScrollTop, expandedScrollTop};
  useEffect(/** Unmount/window migration invalidates visible-target sessions and closes owned pickers. */ () => () => {
    keyboardConnectRef.current = null;
    plugin.actionManager.closeSession(visibleConnectSession);
    for (const dialog of graphDialogs.current) { if (dialog.retire) dialog.retire(); else dialog.close(); }
    graphDialogs.current.clear();
    actionPorts.current = null;
  }, [actionPorts]);

  /** Ordinary scenes acquire cross-links only for clipped visible rows; filtering retains the full-scene edge/count policy. */
  const visibleEdgeProjection = useMemo(() => {
    const edges = scene.edges.filter((edge) => admittedEdgeOccurrences.has(edgePhysicalOccurrence(edge, "source")) && admittedEdgeOccurrences.has(edgePhysicalOccurrence(edge, "target")));
    const crossLinks = !elastic && !classic && showCrossLinks && !globalFiltering ? appendOccurrenceCrossLinks(
      scene.nodes.filter(node => visibleOccurrenceIds.has(occurrenceKey(node))).map(node => renderedNodeMap.get(occurrenceKey(node)) ?? node), edges, index, settings) : {limited: false};
    if (classic && showCrossLinks && !globalFiltering && !layoutSectionExpansion && neighborhood) {
      appendVisibleCrossLinks(scene.nodes.filter(node => visibleNodePaths.has(node.page.path)), edges,
        index, settings, neighborhood.center.path);
    }
    if (classic && !showCrossLinks && crossLinkPeek && !connectDrag && !nodeDrag && !resizingArea && !areaSettingsMode && neighborhood) {
      appendVisibleCrossLinks(scene.nodes.filter(node => visibleNodePaths.has(node.page.path)), edges,
        index, settings, neighborhood.center.path, {
          path: crossLinkPeek.path,
          accepts: /** Match the actual canonical endpoint gate, independent of arrow reversal or screen placement. */ edge => {
            if (crossLinkPeek.kind === "node") return true;
            const gates = gatesForEdge(edge);
            return edge.sourcePath === crossLinkPeek.path && gates.source === crossLinkPeek.gate
              || edge.targetPath === crossLinkPeek.path && gates.target === crossLinkPeek.gate;
          },
        });
    }
    return {limited: Boolean(scene.crossLinksLimited || crossLinks.limited), edges: edges.filter(matchesOntologyEdge).map((edge) => {
      const target = renderedNodeMap.get(edgeOccurrence(edge, "target"));
      if (!target || !predicateCenter) return edge;
      const lensStyle = graphLensEdgeStyle(predicateEngine, index, lenses, {
        page: target.page,
        label: target.label,
        center: predicateCenter,
        edge: {
          role: edge.role, relationType: edge.relationType, definition: edge.typeDefinition, linkDirection: edge.direction,
          sourcePath: edge.explanationSourcePath ?? edge.sourcePath, targetPath: edge.explanationTargetPath ?? edge.targetPath,
        },
      });
      return Object.keys(lensStyle).length ? { ...edge, style: { ...edge.style, ...lensStyle } } : edge;
    })};
  }, [scene.edges, scene.nodes, scene.crossLinksLimited, admittedEdgeOccurrences, visibleNodePaths, visibleOccurrenceIds, renderedNodeMap, neighborhood, predicateEngine, index, settings, lenses,
    predicateRevision, showCrossLinks, globalFiltering, matchesOntology, layoutSectionExpansion, crossLinkPeek, connectDrag, nodeDrag, resizingArea, areaSettingsMode, predicateCenter]);
  const visibleEdges = visibleEdgeProjection.edges;
  const actionEdges = useMemo(/** Visible extra canonical links share the existing evidence/action owner; decorations remain excluded by each action gate. */ () =>
    [...scene.edges.filter(matchesOntologyEdge), ...visibleEdges.filter(edge => edge.isCrossLink && !scene.edges.some(existing => existing.id === edge.id))], [scene.edges, visibleEdges, matchesOntology]);

  /** Native preview and public export share the merged exporter's exact filter/geometry capture.
   * This detaches the existing scene only; neither caller classifies, lays out or reads notes. */
  const captureCurrentMindMapMarkdown=()=>{
    const extraNodes: PositionedNode[] = [], extraEdges: PositionedEdge[] = [];
    const extraPositions = new Map<string, {x: number; y: number}>(), extraPainted = new Map(expandedConnectors.map(connector => [connector.key, connector]));
    for (const cluster of expandedClusters) for (const child of cluster.children) {
      const position = {x: cluster.left + child.localX, y: cluster.top + child.localY};extraPositions.set(child.key, position);
      extraNodes.push({...cluster.parent, ...child.relation, occurrenceId: child.key, areaId: undefined, label: child.label, style: child.style, ...position, width: child.width, height: child.height,
        branch: {parent: occurrenceKey(cluster.parent), depth: 2, side: position.x < 0 ? -1 : 1, reference: false, expanded: true, canExpand: false, status: "ready"}});
      const painted = extraPainted.get(child.key);
      extraEdges.push({id: child.key, sourcePath: cluster.parent.page.path, targetPath: child.relation.page.path,
        sourceOccurrence: occurrenceKey(cluster.parent), targetOccurrence: child.key, role: child.relation.role,
        relationType: child.relation.relationType, typeDefinition: child.relation.typeDefinition, direction: child.relation.linkDirection,
        style: painted?.style ?? {...paintSettings.baseLinkStyle, showLabel: false}, caption: painted?.caption});
    }
    const exportNodes = [...scene.nodes, ...extraNodes];
    const included = new Set(scene.nodes.filter(/** Camera/scroll clipping does not remove constructed rows. */ node => {
      const zone = areaForNode(node);
      return nodeMatchesCurrentFilter(node) && (!zone || !scene.zoneViewports[zone] || zoneDisplayLayouts[zone]?.localPositions.has(occurrenceKey(node)));
    }).map(occurrenceKey));
    for (const node of extraNodes) included.add(occurrenceKey(node));
    const center = scene.projection?.root ?? scene.nodes.find(node => node.role === "center")?.occurrenceId ?? scene.nodes.find(node => node.role === "center")?.page.path;
    if (center) included.add(center);
    const painted = new Map(paintedEdges.map(edge => [edge.id, edge]));
    const exportEdges = [...actionEdges.map(edge => painted.get(edge.id) ?? {...edge, style: {...edge.style, showLabel: false}}), ...extraEdges];
    const visibleLabels = new Map<string, string[]>();
    for (const edge of exportEdges) if ((!edge.kind || edge.kind === "semantic") && edge.style.showLabel) {
      const label = relationLabel(edge.caption ?? edge.typeDefinition, edge.relationType === RelationType.DEFINED);if (!label) continue;
      const key = JSON.stringify([edgeOccurrence(edge, "source"), edgeOccurrence(edge, "target")].sort()), list = visibleLabels.get(key) ?? [];
      list.push(label);visibleLabels.set(key, list);
    }
    const ontologyCache = new Map<string, MarkdownOntology>();
    const snapshot = captureMindMapMarkdown(plugin.app, {...scene, nodes: exportNodes, edges: [...scene.edges, ...extraEdges]}, included,
      /** Reflow positions omit only transient scroll offsets. */ node => {
        const extra = extraPositions.get(occurrenceKey(node));if (extra) return extra;
        const zone = areaForNode(node), panel = zone ? scene.zoneViewports[zone] : undefined;
        const local = zone ? zoneDisplayLayouts[zone]?.localPositions.get(occurrenceKey(node)) : undefined;
        return panel && local ? {x: panel.left + local.x, y: panel.top + local.y} : node;
      }, {edges: exportEdges, ontology: /** Reuse Connection details' active decisions and the rendered relationship's driving definition. */ (source, target, edge) => {
        const key = JSON.stringify([occurrenceKey(source), occurrenceKey(target)]), cached = ontologyCache.get(key);if (cached) return cached;
        const sourcePath = edge?.explanationSourcePath ?? edge?.sourcePath ?? source.page.transient?.sourcePath ?? source.page.path;
        const targetPath = edge?.explanationTargetPath ?? edge?.targetPath ?? target.page.transient?.sourcePath ?? target.page.path;
        const explanation = sectionExpansion?.explanations.get(sourcePath + "\u0000" + targetPath) ?? index.explainRelationship(sourcePath, targetPath);
        const resolved = exportRelationshipOntology(explanation, edge ? edge.typeDefinition : target.typeDefinition);
        const primary = connectionCaption(resolved.primary, true, sourcePath, targetPath, source.page, target.page);
        const additional = resolved.additional.map(field => connectionCaption(field, true, sourcePath, targetPath, source.page, target.page) ?? field).filter(field => field !== primary);
        const visible = visibleLabels.get(JSON.stringify([occurrenceKey(source), occurrenceKey(target)].sort())) ?? [];
        const result: MarkdownOntology = {primary, additional, visiblePrimary: primary && visible.includes(primary) ? primary : undefined,
          visibleAdditional: visible.filter(label => label !== primary)};
        ontologyCache.set(key, result);return result;
      }});
    return {snapshot, exportNodes};
  };

  useLayoutEffect(/** Publish only the committed scene; API reads never request a React render or recompute layout. */ ()=>{
    const registry=plugin.publicCanvases;if(!publicScene||!registry)return;
    if(cameraFlushRevision.current===cameraFlushAtRender)committedCamera.current={...cameraAtRender};
    const current=viewSession?.capture()??(/** Compatibility hosts retain their existing mounted-document lifetime. */ ()=>true);
    /** A single synchronous read maps existing render data and current passive coverage facts. */
    const read=()=>{
      const scope=index.viewScopeCoverage(sceneScope),revision=plugin.readPublicApiRevision();
      const stale=semanticRevision!==revision.semantic||publicFrame?.source!==revision.source||publicFrame?.configuration!==revision.configuration;
      const pending=Boolean(viewFailed||scene.failed||sceneTransitioning||pathChangedThisRender||scope.pending||stale);
      const value=readPublicCanvasScene({scene,edges:actionEdges,rendered:renderedNodeMap,clusters:settings.graphDepth===2?expandedClusters:[],
        area:areaForNode,included:nodeMatchesCurrentFilter,visible:visibleOccurrenceIds,scroll:zoneScrollTop,camera:committedCamera.current,viewport:viewportSize,
        semanticRevision,sourceRevision:publicFrame?.source,configurationRevision:publicFrame?.configuration,pending,motion:sceneMotion.isRunning()||cameraWritePending.current,
        coverage:{scope:scope.coverage==='unavailable'?'unknown':scope.coverage,complete:scope.complete&&!pending,pending},
        selection:publicCanvasSelection(keyboardSelection,scene.nodes,sceneNodeKeys,settings.graphDepth===2?expandedClusters:[]),folds:scene.nodes.slice(0,2048).filter(/** Only explicit collapsed branches enter this occurrence list. */ node=>node.branch?.canExpand&&!node.branch.expanded)
          .map(/** Preserve the exact rendered occurrence rather than a canonical-path alias. */ node=>occurrenceKey(node)),
        filters:{layoutMode:filterLayoutMode,globalActive:globalFiltering,find:findQuery,areas:Object.fromEntries(Object.entries(zoneFilters)
          .filter(/** Missing area filters are absent, not non-JSON undefined values. */ (entry):entry is [string,string]=>typeof entry[1]==='string'))},
        decorationLabel:/** Authored labels remain literal; translated labels use the existing view-text owner. */ decoration=>
          decoration.kind==='region'?decoration.label??canvasViewText({key:decoration.labelKey},translate):decoration.caption?canvasViewText(decoration.caption.label,translate):undefined});
      const branches:Array<{occurrenceId:string;expanded:boolean}>=[],sections:string[]=[],groups:string[]=[];
      let truncated=value.truncated,scanned=0;
      for(const node of scene.nodes){if(++scanned>2048){truncated=true;break;}if(node.branch){const occurrenceId=occurrenceKey(node);if(occurrenceId.length>4096){truncated=true;continue;}branches.push({occurrenceId,expanded:Boolean(node.branch.expanded)});}}
      scanned=0;for(const id of expandedSectionIds){if(++scanned>2048){truncated=true;break;}if(id.length>4096){truncated=true;continue;}sections.push(id);}
      if(unfoldedGroups.center===sceneScope){scanned=0;for(const id of unfoldedGroups.keys){if(++scanned>2048){truncated=true;break;}if(id.length>4096){truncated=true;continue;}groups.push(id);}}
      return {...value,truncated,foldState:{branches,sections:{expanded:sectionExpanded,expandedIds:sections},groups:{unfoldedIds:groups}}};
    };
    /** Public export uses the native preview's visible-ontology default and bounds capture
     * before copying authored text; the formatter's standalone default includes hidden labels. */
    const exportMarkdown=(subtree?:string)=>{
      if(!current()||viewDefinition.id!=='mindmap'||viewFailed||!scene.projection?.root)throw new PublicApiError('UNSUPPORTED','This canvas has no Mind Map Markdown export.');
      if(scene.nodes.length>MIND_MAP_MARKDOWN_LIMITS.nodes||scene.edges.length>MIND_MAP_MARKDOWN_LIMITS.links)
        throw new PublicApiError('LIMIT_EXCEEDED','The committed Mind Map exceeds its export budget.');
      let remaining=500_000;
      for(const node of scene.nodes){remaining-=occurrenceKey(node).length+node.label.length+node.page.path.length+(node.branch?.parent?.length??0)+(node.typeDefinition?.length??0);if(remaining<0)throw new PublicApiError('LIMIT_EXCEEDED','Mind Map text exceeds its export budget.');}
      for(const edge of scene.edges){remaining-=edgeOccurrence(edge,'source').length+edgeOccurrence(edge,'target').length+(edge.typeDefinition?.length??0);if(remaining<0)throw new PublicApiError('LIMIT_EXCEEDED','Mind Map links exceed their export budget.');}
      const {snapshot}=captureCurrentMindMapMarkdown();
      if(subtree!==undefined&&!snapshot.nodes.some(/** The shared capture, rather than a path guess, admits subtree identities. */ node=>node.id===subtree))
        throw new PublicApiError('NOT_FOUND','The subtree occurrence is absent from this Mind Map export.');
      return exportMindMapMarkdown(snapshot,subtree,"visible");
    };
    /** A public read uses this render's actual painted layers rather than evaluating a lens
     * against potentially newer metadata or rebuilding a candidate scene. */
    const inspectStyle=(target:PublicStyleTarget):PublicCanvasStyle=>{
      const revision=plugin.readPublicApiRevision();
      if(!current()||scene.failed||viewFailed||sceneTransitioning||pathChangedThisRender
        ||index.viewScopeCoverage(sceneScope).pending||semanticRevision!==revision.semantic
        ||publicFrame?.source!==revision.source||publicFrame?.configuration!==revision.configuration)
        throw new PublicApiError('UNAVAILABLE','The committed canvas appearance is pending.');
      if(target.kind==='node'&&publicStyleNodes)return publicStyleNodes.read(target.id);
      if(target.kind==='link'){
        const edge=publicStyleLink(paintedEdges,target.id,/** Connector IDs belong to the public scene. */ row=>row.id);
        if(edge){
          if(!('inspectStyle' in edge)||typeof edge.inspectStyle!=='function')
            throw new PublicApiError('UNSUPPORTED','This connector has no semantic style trace.');
          return edge.inspectStyle();
        }
        const expanded=publicStyleLink(expandedConnectors,target.id,/** Descendant IDs match publicCanvasScene. */ row=>'expanded-edge:'+row.key);
        if(expanded?.inspectStyle)return expanded.inspectStyle();
      }
      throw new PublicApiError('NOT_FOUND','The style target is not painted in this canvas.');
    };
    /** Imperative camera flushes advance the same scene coordinate after their DOM transform commits. */
    const publish=()=>{if(current()&&viewport.current?.isConnected)publicScene.current={revision:registry.nextRevision(),read,exportMarkdown,inspectStyle};};
    publishPublicScene.current=publish;publish();
    return /** Old camera/React generations cannot overwrite a migrated or replacement scene lease. */ ()=>{
      if(publicScene.current?.read===read)publicScene.current=null;
      if(publishPublicScene.current===publish)publishPublicScene.current=()=>{};
    };
  });

  useEffect(/** Scrolling/filtering/removal retires an occurrence; a later same-path row needs a new mouse entry. */ () => {
    if (crossLinkPeek && !visibleNodePaths.has(crossLinkPeek.path)) clearHoverIntent(true);
  }, [crossLinkPeek, visibleNodePaths]);

  const paintedEdges = useMemo(/** Re-layer visible edge colors without rebuilding their route or scene. */ () => visibleEdges.map(edge => {
    const target = renderedNodeMap.get(edgeOccurrence(edge, "target")); if (!target || !predicateCenter) return edge;
    if (!semanticSceneEdge(edge)) return edge;
    const current = resolveLinkStyle({page: target.page, role: edge.role, relationType: edge.relationType, typeDefinition: edge.typeDefinition, linkDirection: edge.direction}, paintSettings,
      renderedNodeMap.get(edgeOccurrence(edge, "source"))?.page);
    const trace = publicScene ? captureStyleLenses() : undefined;
    const layered = graphLensEdgeStyle(predicateEngine, index, paintLenses, {page: target.page, label: target.label, center: predicateCenter,
      edge: {role: edge.role, relationType: edge.relationType, definition: edge.typeDefinition, linkDirection: edge.direction,
        sourcePath: edge.explanationSourcePath ?? edge.sourcePath, targetPath: edge.explanationTargetPath ?? edge.targetPath}}, trace?.applied);
    const baseline={...edge.style,strokeColor:current.strokeColor,textColor:current.textColor};
    const style={...baseline,...layered};
    const sourcePath=edge.explanationSourcePath??edge.sourcePath,targetPath=edge.explanationTargetPath??edge.targetPath;
    const styled={...edge,style,caption:connectionCaption(edge.typeDefinition,style.showLabel,sourcePath,targetPath,
      (renderedNodeMap.get(sourcePath)??renderedNodeMap.get(edgeOccurrence(edge, "source")))?.page,(renderedNodeMap.get(targetPath)??renderedNodeMap.get(edgeOccurrence(edge, "target")))?.page)};
    return trace ? {...styled, inspectStyle: /** Read only the accumulated lens matches and the renderer layer resolver. */ () =>
      summarizePublicStyle({kind: "link", id: edge.id}, style, baseline,
        linkStyleLayers(edge, paintSettings, renderedNodeMap.get(edgeOccurrence(edge, "source"))?.page, target.page),
        trace.layers, {stroke: alphaHexToCss(style.strokeColor, NATIVE_LINK_STROKE), text: alphaHexToCss(style.textColor, NATIVE_LINK_TEXT)})} : styled;
  }), [visibleEdges, renderedNodeMap, neighborhood, paintSettings, predicateEngine, index, paintLenses, connectionCaption, renderRevision, semanticRevision, predicateCenter, publicScene]);

  const interaction = useMemo(() => {
    const edgeIds = new Set<string>();
    const nodePaths = new Set<string>();
    const gates = new Set<string>();
    if (!hover) return { edgeIds, nodePaths, gates };

    if (hover.kind === "edge") edgeIds.add(hover.id);
    else if (hover.kind === "node") {
      nodePaths.add(hover.path);
      for (const edge of visibleEdges) if (edge.sourcePath === hover.path || edge.targetPath === hover.path) edgeIds.add(edge.id);
    } else {
      nodePaths.add(hover.path);
      gates.add(gateKey(hover.path, hover.gate));
      for (const edge of visibleEdges) {
        const edgeGates = gatesForEdge(edge);
        if ((edge.sourcePath === hover.path && edgeGates.source === hover.gate) || (edge.targetPath === hover.path && edgeGates.target === hover.gate)) edgeIds.add(edge.id);
      }
    }

    for (const edge of visibleEdges) {
      if (!edgeIds.has(edge.id)) continue;
      const edgeGates = gatesForEdge(edge);
      nodePaths.add(edge.sourcePath);
      nodePaths.add(edge.targetPath);
      gates.add(gateKey(edge.sourcePath, edgeGates.source));
      gates.add(gateKey(edge.targetPath, edgeGates.target));
    }
    return { edgeIds, nodePaths, gates };
  }, [hover, visibleEdges]);

  /** Descendant strips expose bottom-to-top connectors outside the primary edge inventory.
   * Keep direct node/gate neighbors visible without treating a two-hop neighbor as focused. */
  const expandedConnectorDimmed = (connector: {sourcePath: string; targetPath: string}): boolean => {
    if (finding || !hover) return false;
    if (hover.kind === "node") return hover.path !== connector.sourcePath && hover.path !== connector.targetPath;
    if (hover.kind === "gate") return !(hover.path === connector.sourcePath && hover.gate === "bottom"
      || hover.path === connector.targetPath && hover.gate === "top");
    return true;
  };

  const connectBlockedPaths = useMemo(() => {
    if (!connectDrag) return new Set<string>();
    const origin = index.get(connectDrag.originPath);
    if (!origin) return new Set<string>();
    if (origin.isFolder || origin.isTag) {
      // Folder gates select physical destinations; only empty-space child-gate drops create notes.
      const role = connectDrag.semanticRole ?? semanticRoleForGate(connectDrag.gate);
      return new Set(scene.nodes.filter(node => node.page.path !== origin.path && !structuralDropKind(origin, node.page)
        && !(canRenameTags && tagHierarchyDrop(origin, node.page, role))).map(node => node.page.path));
    }
    const blocked = index.gateNeighbourPaths(origin, connectDrag.gate);
    // Scene tags remain read-only ontology endpoints; physical folders accept explicit native moves.
    for (const node of scene.nodes) {
      if (structuralDropKind(origin, node.page)) blocked.delete(node.page.path);
      else if (node.page.isFolder) blocked.add(node.page.path);
      else if (node.page.isTag) blocked.add(node.page.path);
    }
    if (!origin.file || origin.file.extension !== "md") {
      for (const node of scene.nodes) {
        if (!node.page.isFolder && (!node.page.file || node.page.file.extension !== "md")) blocked.add(node.page.path);
      }
    }
    blocked.delete(origin.path);
    return blocked;
  }, [canRenameTags, connectDrag, index, scene.nodes]);

  const connectBlockedEdgeIds = useMemo(() => {
    const ids = new Set<string>();
    if (!connectDrag) return ids;
    for (const edge of visibleEdges) {
      const gates = gatesForEdge(edge);
      if ((edge.sourcePath === connectDrag.originPath && gates.source === connectDrag.gate) ||
          (edge.targetPath === connectDrag.originPath && gates.target === connectDrag.gate)) ids.add(edge.id);
    }
    return ids;
  }, [connectDrag, visibleEdges]);

  /** Use the graph's pointer owner for a live saved gate without activating the saved node. */
  const beginSavedGateDrag = ({page, gate, event, element, current, onEnd}: SavedGateDragRequest): boolean => {
    const root = viewport.current, originPath = page.path;
    if (!canEditCanvas() || !root?.isConnected || !element.isConnected || root.ownerDocument !== element.ownerDocument || !current()
      || event.button !== 0 || event.pointerType === "touch" || viewFailed || areaSettingsMode || centralEditorMaximized
      || connectDrag || savedGateCapture.current || nodeDrag || spatialPointer.current || panDrag.current || areaResizeDrag.current
      || page.transient || index.get(originPath) !== page || elastic && !canEditElastic(elastic.documentKey)) return false;
    const file = page.file, folder = page.isFolder ? graphFolder(plugin.app, page) : null;
    if (page.isFolder && !folder || file && plugin.app.vault.getFileByPath(file.path) !== file) return false;
    const ownerDocument = root.ownerDocument;
    const surfaceCurrent = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
    if (!surfaceCurrent()) return false;
    try { root.setPointerCapture(event.pointerId); } catch { return false; }
    event.preventDefault();
    event.stopPropagation();
    const canEdit = captureCanvasMutation();
    const savedSource: NonNullable<ConnectDrag["savedSource"]> = {
      current: /** The exact row, native endpoint, and owning canvas must all still match. */ () => savedGateCapture.current === savedSource
        && element.isConnected && element.ownerDocument === ownerDocument && current() && surfaceCurrent() && canEdit()
        && page.path === originPath && index.get(originPath) === page && page.file === file
        && (!file || plugin.app.vault.getFileByPath(originPath) === file)
        && (!folder || graphFolder(plugin.app, page) === folder),
      release: /** Retire the captured pointer and let the saved bar restore its own hover state. */ () => {
        if (savedGateCapture.current !== savedSource) return;
        savedGateCapture.current = undefined;
        try { if (root.hasPointerCapture(event.pointerId)) root.releasePointerCapture(event.pointerId); }
        catch { /* The browser may already have retired the pointer. */ }
        finally { onEnd(); }
      },
    };
    savedGateCapture.current = savedSource;
    cancelSpatialActionsHover();
    areaOutline.current?.clear();
    clearHoverIntent(false);
    setConnectDrag({originPath, documentKey: elastic?.documentKey, sourceGateElement: element, savedSource, gate,
      semanticRole: semanticRoleForGate(gate), pointerId: event.pointerId, current: toWorld(event.clientX, event.clientY),
      startClientX: event.clientX, startClientY: event.clientY, moved: false});
    return true;
  };

  const savedConnectorSource = connectDrag?.savedSource;
  useLayoutEffect(/** Saved-row capture follows its exact view and is cancelled by Escape or native blur. */ () => {
    if (!savedConnectorSource) return;
    const owner = viewport.current?.ownerDocument.defaultView;
    const cancelSaved = () => {
      setConnectDrag(drag => drag?.savedSource === savedConnectorSource ? null : drag);
      clearHoverIntent(true);
    };
    if (!savedConnectorSource.current()) { savedConnectorSource.release(); cancelSaved(); return; }
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault(); event.stopPropagation(); cancelSaved();
    };
    owner?.addEventListener("blur", cancelSaved);
    owner?.addEventListener("keydown", escape, true);
    return () => {
      owner?.removeEventListener("blur", cancelSaved);
      owner?.removeEventListener("keydown", escape, true);
      savedConnectorSource.release();
    };
  }, [savedConnectorSource, activePath, viewLifetime, displayState.revision]);

  /** Begin gate connection ownership; touch gate gestures cancel a pending node double-tap. */
  const startGateDrag = (node: PositionedNode, gate: GateSide, event: PointerEvent<HTMLSpanElement>) => {
    if (!canEditCanvas() || elastic && !canEditElastic()) return;
    if (event.button !== 0 || node.page.transient && !node.canvasText) return;
    if (node.physicalPorts && !node.physicalPorts[gate]) return;
    cancelSpatialActionsHover();
    areaOutline.current?.clear();

    if (event.pointerType === "touch") {
      touchDoubleTap.current.reset();
      cancelPendingGateLongPress();
      const element = event.currentTarget;
      const pointerId = event.pointerId;
      const startX = event.clientX;
      const startY = event.clientY;
      const canStart = captureCanvasMutation();
      const timer = window.setTimeout(() => {
        const pending = pendingGateLongPress.current;
        if (!canStart()) {cancelPendingGateLongPress();return;}
        if (!pending || pending.pointerId !== pointerId || touchPointers.current.size > 1 || pinchGesture.current) return;
        pendingGateLongPress.current = null;
        cancelTouchLongPress();
        panDrag.current = null;
        touchPointers.current.delete(pointerId);
        if (touchPointers.current.size === 0) viewport.current?.classList.remove("is-touch-gesturing");
        suppressActivateUntil.current = Date.now() + 220;
        clearHoverIntent(false);
        setHover({ kind: "gate", path: pending.nodePath, gate: pending.gate });
        setConnectDrag({
          originPath: pending.nodePath,
          originOccurrenceId: elastic ? occurrenceKey(node) : undefined,
          documentKey: elastic?.documentKey, localText: Boolean(node.canvasText),
          sourceGateElement: pending.element,
          gate: pending.gate,
          semanticRole: sourceGateRole(pending.gate, node.physicalPorts, flipEastWest) ?? undefined,
          pointerId,
          current: toWorld(startX, startY),
          startClientX: startX,
          startClientY: startY,
          moved: false,
        });
        try { pending.element.setPointerCapture(pointerId); } catch { /* Pointer can already be captured by WebKit. */ }
      }, TOUCH_GATE_LONG_PRESS_MS);
      pendingGateLongPress.current = { pointerId, startX, startY, timer, element, nodePath: node.page.path, gate };
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    clearHoverIntent(false);
    setHover({ kind: "gate", path: node.page.path, gate });
    setConnectDrag({
      originPath: node.page.path,
      originOccurrenceId: elastic ? occurrenceKey(node) : undefined,
      documentKey: elastic?.documentKey, localText: Boolean(node.canvasText),
      sourceGateElement: event.currentTarget,
      gate,
      semanticRole: sourceGateRole(gate, node.physicalPorts, flipEastWest) ?? undefined,
      pointerId: event.pointerId,
      current: toWorld(event.clientX, event.clientY),
      startClientX: event.clientX,
      startClientY: event.clientY,
      moved: false,
    });
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  /** Arm spatial movement when declared, or preserve the established direct-neighbor and native link gestures. */
  const startNodeDrag = (node: PositionedNode, event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "touch") touchDoubleTap.current.reset();
    const target = event.target as Element;
    if (target.closest("[data-kplex-gate], button") || !canEditCanvas()) return;
    if (elastic && event.button === 0) {
      const root = viewport.current, owner = root?.ownerDocument.defaultView;
      if (!root || !owner || spatialPointer.current) return;
      event.stopPropagation();
      const touch = event.pointerType === "touch";
      const start = {x: event.clientX, y: event.clientY};
      const depth = !touch && event.shiftKey ? event.ctrlKey || event.metaKey ? 2 : 1 : 0;
      const key = sceneNodeKeys.get(node);
      const group = key && groupKeys.has(key) && depth === 0
        ? new Set([...groupKeys].flatMap(id => {
          const spatialId = selectableOccurrences.get(id)?.spatialId;
          return spatialId === undefined ? [] : [spatialId];
        })) : undefined;
      const pointer: SpatialPointer = {node, root, owner, pointerId: event.pointerId, touch, start,
        scale: camera.current.scale, depth, selected: group && group.size > 1 ? group : undefined,
        documentKey: elastic.documentKey, hold: null, moved: false, plan: null, preview: null};
      spatialPointer.current = pointer;
      elastic.setMovementPending?.(true);
      if (touch) {
        cancelSpatialActionsHover();
        event.preventDefault();
        root.classList.add("is-touch-gesturing");
        if (!node.canvasText) pointer.hold = owner.setTimeout(/** A stationary touch opens the same captured context menu as mouse and keyboard. */ () => {
          if (spatialPointer.current !== pointer || pointer.moved || touchPointers.current.size !== 1) return;
          retireSpatialPointer();
          suppressActivateUntil.current = Date.now() + 650;
          showNodeContextMenuAt(node, start.x, start.y, sceneNodeKeys.get(node));
        }, 520);
      }
      return;
    }
    // HTML dragstart requires the default mouse gesture and its original DOM source. Moving an
    // overflow row through pointer capture would remove that source before native drag can begin.
    // Touch and pen retain their existing pointer owner; gates keep their connector gesture.
    if (event.pointerType === "mouse" && event.button === 0 && canDragCanvasNode(node.page)) {
      areaOutline.current?.clear();
      clearHoverIntent(true);
      event.stopPropagation();
      return;
    }
    if (groupModifier(event)) {event.stopPropagation(); return;}
    if (event.button !== 0 || (!normalizedRole(node.role) && node.role !== "sibling") || node.page.isFolder || node.page.isTag || node.page.transient || neighborhood?.center.isFolder || neighborhood?.center.isTag) return;
    const captureElement = viewport.current;
    if (!captureElement) return;
    areaOutline.current?.clear();
    clearHoverIntent(true);
    event.preventDefault();
    event.stopPropagation();
    const world = toWorld(event.clientX, event.clientY);
    const displayed = renderedNodeMap.get(occurrenceKey(node)) ?? node;
    setNodeDrag({
      path: node.page.path,
      occurrenceId: node.occurrenceId,
      pointerId: event.pointerId,
      offsetX: world.x - displayed.x,
      offsetY: world.y - displayed.y,
      startClientX: event.clientX,
      startClientY: event.clientY,
      x: displayed.x,
      y: displayed.y,
      moved: false,
    });
    // Dragging removes an overflow row and renders a new floating thought. The original
    // row cannot retain capture across that DOM replacement; the viewport owns the gesture.
    captureElement.setPointerCapture(event.pointerId);

    if (event.pointerType === "touch") {
      cancelTouchLongPress();
      viewport.current?.classList.add("is-touch-gesturing");
      const element = captureElement;
      const pointerId = event.pointerId;
      const clientX = event.clientX;
      const clientY = event.clientY;
      const timer = window.setTimeout(() => {
        const pending = touchLongPress.current;
        if (!pending || pending.pointerId !== pointerId || pending.nodePath !== node.page.path) return;
        touchLongPress.current = null;
        setNodeDrag(null);
        touchPointers.current.delete(pointerId);
        if (touchPointers.current.size === 0) viewport.current?.classList.remove("is-touch-gesturing");
        suppressActivateUntil.current = Date.now() + 650;
        try { element.releasePointerCapture(pointerId); } catch { /* Capture may already be released. */ }
        showNodeContextMenuAt(node, clientX, clientY);
      }, 520);
      touchLongPress.current = { pointerId, startX: clientX, startY: clientY, timer, nodePath: node.page.path };
    }
  };

  /** Begin capture only beyond the threshold, so a mouse tap retains native click/double-click. */
  const updateSpatialPointer = (event: PointerEvent<HTMLDivElement>): boolean => {
    const pointer = spatialPointer.current;
    if (!pointer || pointer.pointerId !== event.pointerId) return false;
    const dx = event.clientX - pointer.start.x, dy = event.clientY - pointer.start.y;
    if (!pointer.moved && Math.hypot(dx, dy) <= (pointer.touch ? 9 : 6)) return true;
    if (!pointer.moved) {
      pointer.moved = true;
      cancelSpatialActionsHover();
      if (pointer.hold !== null) pointer.owner.clearTimeout(pointer.hold);
      pointer.hold = null;
      touchDoubleTap.current.reset();
      areaOutline.current?.clear();
      clearHoverIntent(true);
      if (canEditElastic(pointer.documentKey)) {
        const connections = pointer.depth === 0 ? undefined : {
          projected: scene.projection?.edges.filter(edge => edge.kind === "semantic") ?? [],
          presents: canPresentElasticMember,
        };
        pointer.plan = currentElastic.current?.startMove(occurrenceKey(pointer.node), pointer.depth, connections, pointer.selected) ?? null;
      }
      if (pointer.plan) {
        hints.current?.moving(pointer.plan.weights.size);
        pointer.root.classList.add("is-editing-spatial-document");
        const editor = centralEditorOverlayElement.current && displayedEditorNode
          ? {element: centralEditorOverlayElement.current, id: occurrenceKey(displayedEditorNode), scale: pointer.scale} : undefined;
        pointer.preview = preparePlexSpatialPreview(pointer.root, renderedNodeMap, paintedEdges, pointer.plan.weights,
          {centered: scene.projection?.connectionPresentation === "node-centers", style: scene.projection?.connectorStyle ?? "straight"}, editor);
      }
      if (event.type !== "pointerup" && !pointer.root.hasPointerCapture(pointer.pointerId)) pointer.root.setPointerCapture(pointer.pointerId);
    }
    event.preventDefault();
    event.stopPropagation();
    if (pointer.touch) touchPointers.current.set(pointer.pointerId, {x: event.clientX, y: event.clientY});
    pointer.preview?.update({x: dx / pointer.scale, y: dy / pointer.scale});
    return true;
  };

  /** Transfer multiple touch pointers to camera zoom and discard pending node tap pairs. */
  const beginPinch = () => {
    touchDoubleTap.current.reset();
    const points = [...touchPointers.current.values()];
    if (points.length < 2) { pinchGesture.current = null; return; }
    const a = points[0];
    const b = points[1];
    const distance = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
    const el = viewport.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const midX = (a.x + b.x) / 2 - rect.left;
    const midY = (a.y + b.y) / 2 - rect.top;
    viewport.current?.classList.add("is-pinch-gesturing");
    pinchGesture.current = {
      startDistance: distance,
      startScale: camera.current.scale,
      worldMidpoint: {
        x: (midX - camera.current.x) / camera.current.scale,
        y: (midY - camera.current.y) / camera.current.scale,
      },
    };
  };

  /** Rebase on surviving contacts so a finger leaving a pinch cannot become a tap or jump the camera. */
  const finishTouchContact = (pointerId: number): void => {
    if (!touchPointers.current.delete(pointerId)) return;
    const wasPinching = Boolean(pinchGesture.current);
    if (wasPinching) suppressActivateUntil.current = Date.now() + 220;
    pinchGesture.current = null;
    panDrag.current = null;
    if (touchPointers.current.size >= 2) {
      beginPinch();
      return;
    }
    const [remaining] = touchPointers.current;
    viewport.current?.classList.remove("is-pinch-gesturing");
    if (wasPinching && remaining) {
      const [id, point] = remaining;
      panDrag.current = {pointerId: id, button: 0, pointerType: "touch", x: point.x, y: point.y, cx: camera.current.x, cy: camera.current.y, moved: true};
    }
    if (!remaining) viewport.current?.classList.remove("is-touch-gesturing");
  };

  const mouseButtonCanPan = (button: number, overThought: boolean): boolean => {
    if (settings.mouseInteractionMode === "legacy") return button === 0 || button === 1 || button === 2;
    if (settings.mouseInteractionMode === "middle-only") return button === 1;
    // Smart default: familiar map/canvas controls. Left-drag empty canvas or middle-drag anywhere;
    // right-click remains free for context menus.
    return button === 1 || (button === 0 && !overThought);
  };

  /** Both native clicks and captured stationary releases use the same explicit source action.
   * Camera capture retargets native clicks to the viewport; it must not disable this shortcut. */
  const openConnectorSource = (edge: PositionedEdge, event: Pick<MouseEvent, "altKey" | "ctrlKey" | "metaKey" | "shiftKey">): boolean => {
    if (connectDrag || nodeDrag || Date.now() < suppressActivateUntil.current
      || !matchesSourceModifier(event, settings.connectionSourceModifier, sourcePrimaryKey)) return false;
    const origin = index.get(edge.sourcePath), target = index.get(edge.targetPath);if (!origin || !target) return false;
    void plugin.actionManager.dispatch({id: "relationship.details", args: {directSource: true}, source: "internal", surfaceId: actionSurfaceId,
      target: {kind: "edge", origin: actionNodeRef(origin), target: actionNodeRef(target), evidenceId: edge.id}});
    return true;
  };

  /** Claim resize gestures before node/gate handlers can consume a covered edge.
   * Other pointer input retains the existing graph and native-control routing.
   */
  const captureAreaResize = (e: PointerEvent<HTMLDivElement>): void => {
    if (areaResizeDrag.current) {
      // Additional fingers must not start a pinch or relink during a height edit.
      e.preventDefault();
      e.stopPropagation();
      return;
    }
    if (connectDrag || nodeDrag || spatialPointer.current || panDrag.current || touchPointers.current.size) return;
    const target = e.target as Element;
    if ((e.pointerType === "touch" || e.button === 0) && (e.pointerType !== "touch" || areaSettingsMode)) {
      const areaHit = e.pointerType !== "touch" && !areaSettingsMode && viewSettings.areaOutlineRequiresAlt && !e.altKey ? null : areaHoverAt(
        e.clientX,
        e.clientY,
        target,
        e.pointerType === "touch" ? AREA_TOUCH_RESIZE_EDGE_PX : AREA_RESIZE_EDGE_PX,
        areaSettingsMode,
      );
      if (areaHit?.edgeActive) {
        const axis = areaHit.axis ?? "height", config = axis === "width" ? AREA_WIDTH_CONFIG[areaHit.zone] : AREA_HEIGHT_CONFIG[areaHit.zone];
        if (!config) return;
        touchDoubleTap.current.reset();
        clearHoverIntent(true);
        panDrag.current = null;
        areaSettingsDismissPointer.current = null;
        areaResizeDrag.current = {
          zone: areaHit.zone,
          edge: axis === "width" ? AREA_WIDTH_CONFIG[areaHit.zone]!.edge : scene.zoneAreas[areaHit.zone]?.resizeEdge ?? "bottom",
          axis,
          pointerId: e.pointerId,
          startClient: axis === "width" ? e.clientX : e.clientY,
          startSize: axis === "width" ? areaWidth(areaHit.zone) : areaHeight(areaHit.zone),
          startScale: camera.current.scale,
          changed: false,
        };
        setAreaHoverIfChanged(areaHit);
        setResizingArea(areaHit.zone);
        e.preventDefault();
        e.stopPropagation();
        e.currentTarget.setPointerCapture(e.pointerId);
        return;
      }
    }
  };

  const graphControlSelector = ".kplex-central-editor-content, .kplex-zoom-controls, .kplex-zone-tools, .kplex-layout-controls, .kplex-filter-panel, input, select, textarea, button";

  /** Observe both contacts before card/gate handlers can start a second drag or swallow the event.
   * A lone contact can still belong to a descendant or to a native scroll surface. */
  const captureGraphPointer = (e: PointerEvent<HTMLDivElement>): void => {
    captureAreaResize(e);
    if (e.pointerType !== "touch" || areaResizeDrag.current || connectDrag || centralEditorMaximized
      || (e.target as Element).closest(graphControlSelector)) return;
    touchPointers.current.set(e.pointerId, {x: e.clientX, y: e.clientY});
    if (touchPointers.current.size < 2) return;
    e.preventDefault();
    e.stopPropagation();
    const startingPinch = !pinchGesture.current;
    if (startingPinch) {
      cancelTouchLongPress();
      cancelPendingGateLongPress();
      retireSpatialPointer(true);
      clearHistoryDragHover();
      areaSettingsDismissPointer.current = null;
      panDrag.current = null;
      setNodeDrag(null);
      suppressActivateUntil.current = Date.now() + 220;
      e.currentTarget.classList.add("is-touch-gesturing");
      beginPinch();
    }
    // Cards and connectors can be replaced when a drag is retired or a scroll row is clipped.
    // Keep tracking on the stable viewport even if either contact's original hit target leaves.
    for (const pointerId of startingPinch ? touchPointers.current.keys() : [e.pointerId]) {
      try { e.currentTarget.setPointerCapture(pointerId); } catch { /* Keep processing touches delivered by the browser. */ }
    }
  };

  /** Route a single canvas press to pan, tap or long-press after capture has claimed multi-touch. */
  const down = (e: PointerEvent<HTMLDivElement>) => {
    if (connectDrag || nodeDrag || spatialPointer.current) return;
    const target = e.target as Element;
    if (target.closest(graphControlSelector)) return;
    if (centralEditorMaximized) return;
    if (e.button === 0 && !target.closest("[data-kplex-path], [data-kplex-spatial-id], .kplex-zone-scroll, .kplex-expanded-scroll")) clearGroup();


    armAreaSettingsDismiss(e, target);

    // Empty-canvas click/touch is an explicit escape hatch for hover intent. Pointer-leave events
    // can occasionally lag in Obsidian/WebView, leaving a node/gate/connector visually highlighted
    // until the mouse moves again. Clicking the canvas should always clear that transient state.
    if (!target.closest(".kplex-thought, .kplex-edge-hit, [data-kplex-gate]")) clearHoverIntent(true);

    if (e.pointerType === "touch") {
      // Empty bounded lists own one-finger vertical scrolling. A thought/edge inside such a list
      // still belongs to the graph so pinch can begin over visible content, not only bare canvas.
      const scrollSurface = target.closest(".kplex-zone-scroll, .kplex-expanded-scroll");
      const graphTarget = target.closest("[data-kplex-path], .kplex-edge-hit");
      if (scrollSurface && !graphTarget) return;
      e.preventDefault();
      e.stopPropagation();
      viewport.current?.classList.add("is-touch-gesturing");

      // Obsidian Mobile/browser native long-press menus are unreliable once K-Plex owns the
      // touch stream (which it must do to prevent workspace edge/top swipe gestures). Provide an
      // explicit long-press gesture for thought and connector context menus instead. Gate touches
      // are handled separately: a stationary hold becomes a relationship drag, while movement
      // before the hold remains a camera gesture.
      cancelTouchLongPress();
      const gateEl = target.closest("[data-kplex-gate]");
      const nodeEl = !gateEl ? target.closest<HTMLElement>("[data-kplex-path]") : null;
      const edgeEl = !gateEl && !nodeEl ? target.closest<SVGPathElement>("[data-kplex-edge-id]") : null;
      const nodePath = nodeEl?.dataset.kplexPath;
      const edgeId = edgeEl?.dataset.kplexEdgeId;
      if (nodePath || edgeId) {
        const pointerId = e.pointerId;
        const clientX = e.clientX;
        const clientY = e.clientY;
        const timer = window.setTimeout(() => {
          const pending = touchLongPress.current;
          if (!pending || pending.pointerId !== pointerId || touchPointers.current.size !== 1 || pinchGesture.current) return;
          touchLongPress.current = null;
          panDrag.current = null;
          suppressActivateUntil.current = Date.now() + 650;
          if (pending.nodePath) {
            const node = renderedNodeMap.get(pending.nodePath) ?? scene.nodes.find((candidate) => candidate.page.path === pending.nodePath);
            if (node) showNodeContextMenuAt(node, clientX, clientY);
          } else if (pending.edgeId) {
            const edge = visibleEdges.find((candidate) => candidate.id === pending.edgeId);
            if (edge) void showEdgeContextMenuAt(edge, clientX, clientY);
          }
        }, 520);
        touchLongPress.current = { pointerId, startX: clientX, startY: clientY, timer, nodePath, edgeId };
      }

      panDrag.current = { pointerId: e.pointerId, button: 0, pointerType: "touch", x: e.clientX, y: e.clientY, cx: camera.current.x, cy: camera.current.y, moved: false };
      return;
    }

    touchDoubleTap.current.reset();
    if (![0, 1, 2].includes(e.button)) return;
    const overThought = Boolean(target.closest(".kplex-thought"));
    if (!mouseButtonCanPan(e.button, overThought)) return;
    const scrollZone = target.closest<HTMLElement>(".kplex-zone-scroll");
    if (e.button === 0 && scrollZone) {
      const rect = scrollZone.getBoundingClientRect();
      if (rect.right - e.clientX <= 12) return; // leave the native scrollbar draggable
    }
    e.preventDefault();
    areaOutline.current?.clear();
    setAreaHoverIfChanged(null);
    panDrag.current = { pointerId: e.pointerId, button: e.button, pointerType: e.pointerType, x: e.clientX, y: e.clientY, cx: camera.current.x, cy: camera.current.y, moved: false,
      sourceEdgeId: e.button === 0 ? target.closest<SVGPathElement>(".kplex-edge-hit")?.dataset.kplexEdgeId : undefined };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  /** Update the owning resize, node/link drag or camera gesture; resize deltas use the scale captured at press time. */
  const move = (e: PointerEvent<HTMLDivElement>) => {
    if (updateSpatialPointer(e)) return;
    const resizeDrag = areaResizeDrag.current;
    if (resizeDrag) {
      if (e.pointerId !== resizeDrag.pointerId) return;
      const direction = resizeDrag.edge === "bottom" || resizeDrag.edge === "right" ? 1 : -1;
      const delta = direction * ((resizeDrag.axis === "width" ? e.clientX : e.clientY) - resizeDrag.startClient) / Math.max(0.3, resizeDrag.startScale);
      pendingAreaSize.current = { zone: resizeDrag.zone, axis: resizeDrag.axis, value: resizeDrag.startSize + delta };
      if (!areaResizeFrame.current) {
        const owner = viewport.current?.ownerDocument.defaultView ?? window;
        areaResizeFrame.current = { owner, id: owner.requestAnimationFrame(flushAreaSize) };
      }
      e.preventDefault();
      return;
    }
    updateAreaSettingsDismiss(e);
    if (connectDrag) {
      if (e.pointerId !== connectDrag.pointerId) return;
      if (connectDrag.savedSource && !connectDrag.savedSource.current()) {setConnectDrag(null);clearHoverIntent(true);return;}
      if (!connectDrag.savedSource) updateHistoryDragHover(index.get(connectDrag.originPath), e.clientX, e.clientY, e.currentTarget.ownerDocument, gateCreationRole(connectDrag.semanticRole ?? semanticRoleForGate(connectDrag.gate), e, plugin.settings.lateralCreationRoles));
      setConnectDrag((current) => current ? {
        ...current,
        current: toWorld(e.clientX, e.clientY),
        moved: current.moved || Math.hypot(e.clientX - current.startClientX, e.clientY - current.startClientY) > 6,
      } : null);
      return;
    }
    if (nodeDrag) {
      if (e.pointerId !== nodeDrag.pointerId) return;
      updateHistoryDragHover(index.get(nodeDrag.path), e.clientX, e.clientY, e.currentTarget.ownerDocument);
      const world = toWorld(e.clientX, e.clientY);
      if (e.pointerType === "touch") touchPointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const moved = nodeDrag.moved || Math.hypot(e.clientX - nodeDrag.startClientX, e.clientY - nodeDrag.startClientY) > 6;
      if (moved && touchLongPress.current?.pointerId === e.pointerId) cancelTouchLongPress();
      setNodeDrag((current) => current ? { ...current, x: world.x - current.offsetX, y: world.y - current.offsetY, moved } : null);
      return;
    }

    if (e.pointerType === "touch" && touchPointers.current.has(e.pointerId)) {
      touchPointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touchPointers.current.size === 1 && panDrag.current?.pointerId !== e.pointerId) return;
      e.preventDefault();
      e.stopPropagation();
      const pendingGate = pendingGateLongPress.current;
      if (pendingGate && pendingGate.pointerId === e.pointerId) {
        const gateDistance = Math.hypot(e.clientX - pendingGate.startX, e.clientY - pendingGate.startY);
        if (gateDistance > 10) cancelPendingGateLongPress();
        else return; // Keep a deliberate gate hold stationary until it is promoted to a connector drag.
      }
      const pendingLongPress = touchLongPress.current;
      if (pendingLongPress && pendingLongPress.pointerId === e.pointerId && Math.hypot(e.clientX - pendingLongPress.startX, e.clientY - pendingLongPress.startY) > 10) {
        cancelTouchLongPress();
      }
      if (touchPointers.current.size >= 2) {
        cancelTouchLongPress();
        cancelPendingGateLongPress();
        if (!pinchGesture.current) beginPinch();
        const pinch = pinchGesture.current;
        const points = [...touchPointers.current.values()];
        const el = viewport.current;
        if (!pinch || points.length < 2 || !el) return;
        const a = points[0];
        const b = points[1];
        const distance = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y));
        const rect = el.getBoundingClientRect();
        const midX = (a.x + b.x) / 2 - rect.left;
        const midY = (a.y + b.y) / 2 - rect.top;
        // Scale the change from the gesture's start, so pointer-event frequency cannot affect zoom speed.
        const ratio = distance / pinch.startDistance;
        const zoom = Math.pow(ratio, trackpadPinchSensitivity(settings.trackpadPinchSensitivity));
        const scale = Math.max(0.3, Math.min(Platform.isIosApp ? IOS_MAX_ZOOM : MAX_ZOOM, pinch.startScale * zoom));
        applyCamera({
          scale,
          x: midX - pinch.worldMidpoint.x * scale,
          y: midY - pinch.worldMidpoint.y * scale,
        });
        suppressActivateUntil.current = Date.now() + 220;
        return;
      }
    }

    const drag = panDrag.current;
    if (!drag || e.pointerId !== drag.pointerId) {
      if (e.pointerType !== "touch") {
        updateAreaHover(areaHoverAt(e.clientX, e.clientY, e.target as Element, AREA_RESIZE_EDGE_PX, areaSettingsMode), e);
      }
      return;
    }
    // Snapshot the ref before scheduling state. Never dereference panDrag.current from inside
    // the state updater: pointerup/cancel can clear the ref before React executes the updater.
    const x = drag.cx + e.clientX - drag.x;
    const y = drag.cy + e.clientY - drag.y;
    drag.moved = drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > (drag.pointerType === "touch" ? 4 : 2);
    if (drag.moved && drag.pointerType === "touch") suppressActivateUntil.current = Date.now() + 220;
    applyCamera((current) => ({ ...current, x, y }));
  };

  /** Complete a stationary touch synchronously; two taps open without waiting for a native dblclick. */
  const completeTouchTap = (page: GraphPage, event: PointerEvent<HTMLDivElement>, capturedOccurrence?: string): void => {
    suppressSyntheticClickUntil.current = Date.now() + 350;
    if (page.transient?.kind === "group") { unfoldGroup(page); touchDoubleTap.current.reset(); return; }
    if (page.transient?.kind === "section") {
      touchDoubleTap.current.reset();
      runNodeAction("node.open", page);
      return;
    }
    const target = index.get(page.transient?.actualPath ?? page.path);
    if (!target) {
      touchDoubleTap.current.reset();
      return;
    }
    if (touchDoubleTap.current.complete(target.path, event.timeStamp, event.clientX, event.clientY)) {
      // Android may also synthesize dblclick; consume that duplicate while retaining desktop mouse opening.
      suppressNativeDoubleClickUntil.current = Date.now() + 500;
      runNodeAction(target.url && !isObsidianUri(target.url) ? "node.open.browser" : "node.open", target);
    } else {
      const occurrence = capturedOccurrence ?? event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-kplex-keyboard-id]")?.dataset.kplexKeyboardId;
      activateOccurrence(target, occurrence, true);
    }
  };

  /** Reuse canonical gate membership and the composer's writable-endpoint requirement for all fixed targets. */
  const relationshipDropRoles = (origin: GraphPage, target: GraphPage, semanticRole?: RelationshipRole): GateRole[] => {
    if (target.path === origin.path || target.isFolder || target.isTag || origin.isFolder || origin.isTag
      || (origin.file?.extension !== "md" && target.file?.extension !== "md")) return [];
    const gates: Array<{ role: GateRole; gate: GateSide }> = [
      { role: "parent", gate: "top" }, { role: "child", gate: "bottom" },
      { role: "left", gate: "left" }, { role: "right", gate: "right" },
    ];
    return gates.filter(({ role }) => !semanticRole || role === gateGroupRole(semanticRole))
      .filter(({ gate }) => !index.gateNeighbourPaths(origin, gate).has(target.path)).map(({ role }) => role);
  };

  /** Resolve history and pinned open buttons through one owner-document hit test and eligibility check. */
  const historyRelationshipTarget = (origin: GraphPage, clientX: number, clientY: number, ownerDocument: Document, semanticRole?: RelationshipRole): { button: HTMLElement; target: GraphPage } | null => {
    const button = ownerDocument.elementFromPoint(clientX, clientY)?.closest<HTMLElement>("[data-kplex-history-path], [data-kplex-pinned-path]");
    const path = button?.dataset.kplexHistoryPath ?? button?.dataset.kplexPinnedPath;
    const canvas = button?.dataset.kplexHistoryCanvas ?? button?.dataset.kplexPinnedCanvas;
    const target = path ? index.get(path) ?? (canvas === path
      ? index.getVaultSearchPage(path, plugin.app.vault.getFileByPath(path) ?? undefined) : undefined) : undefined;
    if (!button || !target) return null;
    if (structuralDropKind(origin, target)) return { button, target };
    if (origin.isTag && target.isTag && plugin.canRenameTags?.() && tagHierarchyDrop(origin, target, semanticRole ?? "parent")) return { button, target };
    const roles = relationshipDropRoles(origin, target, semanticRole);
    return (semanticRole ? roles.includes(gateGroupRole(semanticRole)) : roles.length > 0) ? { button, target } : null;
  };

  /** Retire the view-owned history/pinned drag affordance on leave, release, cancellation or unload. */
  const clearHistoryDragHover = (): void => {
    historyDragHover.current?.classList.remove("is-relationship-drop-target");
    historyDragHover.current = null;
  };
  useEffect(/** Retire the affordance when drag ownership ends or this graph unmounts. */ () => {
    if (!connectDrag && !nodeDrag) clearHistoryDragHover();
    return clearHistoryDragHover;
  }, [connectDrag?.originPath, nodeDrag?.path]);

  /** Highlight only the same eligible endpoint that an eventual drop can select. */
  const updateHistoryDragHover = (origin: GraphPage | undefined, clientX: number, clientY: number, ownerDocument: Document, semanticRole?: RelationshipRole): void => {
    const next = origin ? historyRelationshipTarget(origin, clientX, clientY, ownerDocument, semanticRole)?.button ?? null : null;
    if (next === historyDragHover.current) return;
    clearHistoryDragHover();
    next?.classList.add("is-relationship-drop-target");
    historyDragHover.current = next;
  };

  /** A gate states its role directly; body drops on history or pinned chips offer the remaining eligible roles. */
  const openHistoryRelationshipMenu = (origin: GraphPage, clientX: number, clientY: number, ownerDocument: Document, semanticRole?: RelationshipRole, immediateMove = false, additiveOnly = false): boolean => {
    if (elastic && !canEditElastic()) return false;
    const hit = historyRelationshipTarget(origin, clientX, clientY, ownerDocument, semanticRole);
    if (!hit) return false;
    const { target } = hit;
    if (plugin.openStructuralNodeDrop(origin, target, {immediateMove, semanticRole, current: captureCanvasMutation()})) return true;
    const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
    const invocation = elastic ? {additiveOnly, current: () => current() && canEditElastic(elastic.documentKey)} : additiveOnly ? {additiveOnly: true} : undefined;
    if (semanticRole) {
      plugin.openRelationModal({ hostLeaf, mode: "create", origin, fixedTarget: target, semanticRole, invocation,
        onCommitted: /** Retire hover only when this captured graph intent still owns the view. */ () => { if (current()) clearHoverIntent(true); } });
      return true;
    }
    const menu = new Menu();
    const roles: Array<{ role: GateRole; labelKey: PlainTranslationKey; icon: string }> = [
      { role: "parent", labelKey: "role.parent", icon: "arrow-up" },
      { role: "child", labelKey: "role.child", icon: "arrow-down" },
      { role: "left", labelKey: "role.friend", icon: "arrow-left" },
      { role: "right", labelKey: "role.challenger", icon: "arrow-right" },
    ];
    const eligibleRoles = relationshipDropRoles(origin, target);
    for (const relation of roles.filter(({ role }) => eligibleRoles.includes(role))) {
      menu.addItem(/** Preserve the dragged origin and fixed historical endpoint until explicit commit. */ (item) => item
        .setTitle(translate(relation.labelKey))
        .setIcon(relation.icon)
        .onClick(/** Delegate ontology selection and persistence to the canonical relationship modal. */ () => plugin.openRelationModal({
          hostLeaf,
          mode: "create",
          origin,
          fixedTarget: target,
          semanticRole: relation.role,
          invocation,
          onCommitted: /** Durable completion cannot alter a subsequently navigated/interacted graph. */ () => { if (current()) clearHoverIntent(true); },
        })));
    }
    plugin.showKplexMenuAtPosition(menu, { x: clientX, y: clientY }, ownerDocument, hostLeaf);
    return true;
  };

  /** Resolve actual center and rendered semantic areas, including their nodes; controls and out-of-area nodes remain blocked. */
  const externalFileDropTarget = (clientX: number, clientY: number, target: Element | null): "center" | "blocked" | GateRole | null => {
    if (!target) return null;
    if (isAreaControlTarget(target) || target.closest(".kplex-find")) return "blocked";
    if (target.closest(".kplex-central-editor-overlay")) return "blocked";
    const gate = target.closest<HTMLElement>("[data-kplex-gate]");
    if (gate) {
      const node = scene.nodes.find(row => (sceneNodeKeys.get(row) ?? occurrenceKey(row)) === gate.closest<HTMLElement>("[data-kplex-keyboard-id]")?.dataset.kplexKeyboardId);
      const side = gate.dataset.kplexGate as GateSide;
      return node?.physicalPorts !== undefined ? node.physicalPorts[side] ?? "blocked" : node ? semanticRoleForGate(side) : "blocked";
    }
    const center = target.closest<HTMLElement>("[data-kplex-keyboard-id]");
    const root = navigationNode();
    if (center && root && center.dataset.kplexKeyboardId === (sceneNodeKeys.get(root) ?? occurrenceKey(root))) return "center";
    // The viewport is a neutral geometry probe: area meaning does not change when its content
    // happens to cover the dropped pixel. The real hit still owns center/control exclusions.
    const area = areaHoverAt(clientX, clientY, viewport.current, 0);
    if (area) {
      const declared = scene.areas?.find(candidate => candidate.id === area.zone);
      if (declared?.dropTarget) {
        const meaning = plexAreaDropMeaning(declared);
        return meaning.kind === "navigation" ? "center" : meaning.kind === "relationship" ? meaning.role : "blocked";
      }
      const explicit = declared?.dropRole;
      if (explicit) return explicit;
      return classic?.dropRole(area.zone) ?? "blocked";
    }
    return !isEmptyAreaTarget(target) || target.closest("[data-kplex-path]") ? "blocked" : null;
  };

  /** Category meaning uses the same real area hit-test; gates, native editors and controls keep
   * their own targets. A decorative region or read-only preset never gains property authority. */
  const propertyAssignmentAt = (clientX: number, clientY: number, target: Element | null): {areaId: string; assignmentId: string} | null => {
    if (!target || isAreaControlTarget(target) || target.closest(".kplex-find, .kplex-central-editor-overlay, [data-kplex-gate], [data-kplex-history-path], [data-kplex-pinned-path]")) return null;
    const root = navigationNode(), node = target.closest<HTMLElement>("[data-kplex-keyboard-id]");
    if (root && node?.dataset.kplexKeyboardId === (sceneNodeKeys.get(root) ?? occurrenceKey(root))) return null;
    const hit = areaHoverAt(clientX, clientY, viewport.current, 0), area = hit && scene.areas?.find(candidate => candidate.id === hit.zone);
    const meaning = area && plexAreaDropMeaning(area);
    return area && meaning?.kind === "property" && scene.propertyAssignments?.some(target => target.id === meaning.assignmentId)
      ? {areaId: area.id, assignmentId: meaning.assignmentId} : null;
  };
  /** Capture one canvas/preset/file incarnation without attaching native effects to the policy. */
  const propertyAssignmentLifetime = (page: GraphPage): (() => boolean) => {
    const session = viewSession?.capture() ?? (() => true), revision = viewSession?.getSnapshot(), stored = plugin.settings.canvasViewSettings;
    const surface = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
    const file = page.file, path = file?.path, canEdit = captureCanvasMutation();
    return () => canEdit() && session() && surface() && viewSession?.getSnapshot() === revision && plugin.settings.canvasViewSettings === stored
      && !!file && file.path === path && plugin.app.vault.getFileByPath(path ?? "") === file;
  };
  /** Both native drops and the accessible action dispatch this captured host confirmation. */
  const openPropertyAssignment = (page: GraphPage, assignmentId: string, accepted: () => boolean = () => true): boolean => {
    const scope = viewport.current, assignment = scene.propertyAssignments?.find(target => target.id === assignmentId);
    if (!scope || !accepted() || !assignment || typeof plugin.canAssignCanvasProperty !== "function" || !plugin.canAssignCanvasProperty(page, assignment)) return false;
    const current = propertyAssignmentLifetime(page), focus = neighborhood?.center;
    const related = page.path === focus?.path || !!focus?.neighbours.has(page.path)
      || scene.edges.some(edge => edge.sourcePath === focus?.path && edge.targetPath === page.path || edge.targetPath === focus?.path && edge.sourcePath === page.path);
    return plugin.openCanvasPropertyAssignment({scope, page, assignment, current: () => accepted() && current(), unrelated: !related,
      ...(!related && focus ? {connect: () => {if (accepted() && current()) plugin.openRelationModal({hostLeaf, mode: "create", origin: focus,
        fixedTarget: page, semanticRole: "child", invocation: {additiveOnly: true}});}} : {})});
  };

  /** Resolve explicit gate/area origin in this admitted scene; an arbitrary region cannot borrow root write authority. */
  const dropOriginAt = (clientX: number, clientY: number, target: Element | null): GraphPage | undefined => {
    const gate = target?.closest<HTMLElement>("[data-kplex-gate]");
    const area = !gate ? areaHoverAt(clientX, clientY, viewport.current, 0) : null;
    const declared = area ? scene.areas?.find(row => row.id === area.zone) : undefined;
    const meaning = declared && plexAreaDropMeaning(declared);
    const id = gate?.closest<HTMLElement>("[data-kplex-keyboard-id]")?.dataset.kplexKeyboardId
      ?? (meaning?.kind === "relationship" ? meaning.origin : declared?.dropOrigin);
    const node = id ? scene.nodes.find(row => (gate ? sceneNodeKeys.get(row) ?? occurrenceKey(row) : occurrenceKey(row)) === id) : navigationNode();
    return node && !node.page.transient && index.get(node.page.path) === node.page
      && (!node.page.file || plugin.app.vault.getFileByPath(node.page.file.path) === node.page.file) ? node.page : undefined;
  };

  /** Capture one primary edge/current canonical row; removal additionally requires a certified pair. No acquisition or geometry-derived relationship authority. */
  const nativeDragRelationship = (node: PositionedNode, requireReady = true): NodeLinkDragRelationship | undefined => {
    const incoming = scene.edges.filter(edge => semanticSceneEdge(edge) && !edge.isCrossLink
      && edgeOccurrence(edge, "target") === occurrenceKey(node) && edge.targetPath === node.page.path && edge.role === node.role);
    if (incoming.length !== 1) return undefined;
    const edge = incoming[0], origin = index.get(edge.sourcePath);
    if (!origin || origin.transient || origin.file && plugin.app.vault.getFileByPath(origin.file.path) !== origin.file) return undefined;
    if (requireReady && !index.isSemanticWriteReady(origin.path, node.page.path)) return undefined;
    // Compass places previous/next at its left/right gates; retain the actual canonical role,
    // rather than treating the physical placement as relationship evidence.
    const roles: Role[] = edge.role === "left" ? ["left", "previous"] : edge.role === "right" ? ["right", "next"] : [edge.role];
    const canonical = roles.flatMap(role => index.neighbours(origin, role)).filter(row => row.page === node.page
      && row.relationType === edge.relationType && row.typeDefinition === edge.typeDefinition && row.linkDirection === edge.direction);
    if (canonical.length !== 1) return undefined;
    return {origin: actionNodeRef(origin), role: canonical[0].role, direction: edge.direction,
      relationType: edge.relationType, typeDefinition: edge.typeDefinition};
  };

  /** One captured native payload and actual hit decide between admission and existing authoring. */
  const routeSpatialDrop = (event: DragEvent<HTMLDivElement>, commit: boolean): boolean => {
    if (!elastic) return false;
    const root = event.currentTarget;
    const hit = root.ownerDocument.elementFromPoint(event.clientX, event.clientY);
    if (hit?.closest(".kplex-central-editor-overlay")) return false;
    event.preventDefault();
    event.stopPropagation();
    const documentKey = elastic.documentKey, source = nodeLinkDragSource(plugin.app);
    const file = getDraggedFile(plugin.app), folder = getDraggedFolder(plugin.app);
    const files = event.dataTransfer.types.includes("Files") && !source && !file && !folder;
    const copyFolder = files ? index.get("folder:/") ?? index.getVaultSearchPage("folder:/") : undefined;
    const plain = !source && (event.dataTransfer.types.includes("text/plain") || event.dataTransfer.types.includes("text/uri-list"));
    const folderPath = folder === plugin.app.vault.getRoot() ? "folder:/" : folder && `folder:${folder.path}`;
    const payload = (folderPath ? index.get(folderPath) ?? index.getVaultSearchPage(folderPath) : draggedGraphPage(plugin.app, index, event)) ?? null;
    const card = hit?.closest<HTMLElement>("[data-kplex-spatial-id]");
    const target = card && renderedNodeMap.get(card.dataset.kplexSpatialId ?? "");
    const gate = hit?.closest<HTMLElement>("[data-kplex-gate]");
    const origin = target && !hit?.closest("button") && index.get(target.page.path) === target.page ? target.page : undefined;
    const role = gate && target ? sourceGateRole(gate.dataset.kplexGate as GateSide, target.physicalPorts, false)
      : origin?.isFolder || origin?.isTag ? "child" : payload?.isFolder || payload?.isTag ? "parent" : "child";
    const blank = Boolean(hit && isEmptyAreaTarget(hit) && !hit.closest(graphControlSelector) && !hit.closest(".kplex-find"));
    const url = commit && blank && elastic.admitUrl && !payload && !source && !file && !folder && !files ? draggedHttpUrl(event) : null;
    const tagMove = !blank && canRenameTags && origin && role && payload && tagHierarchyDrop(origin, payload, role);
    const structural = tagMove || !blank && origin && role && payload && structuralAreaDrop(origin, payload, role);
    const canAccept = canEditElastic(documentKey) && (!source || isNodeLinkDragCurrent(source)) && (blank
      ? Boolean(payload || url || !commit && plain || copyFolder?.isFolder)
      : Boolean(origin && role && payload && (structural || relationshipDropRoles(origin, payload, role).includes(role))));
    setSpatialDropReady(!commit && canAccept && blank);
    if (!commit) {
      setExternalDropZone(null, !canAccept ? null : blank ? files ? "tips.import" : "tips.admit"
        : tagMove ? "tips.moveTag" : structural ? origin.isTag || payload.isTag ? "tips.dropTag" : "tips.dropFolder"
        : role === "left" || role === "right" ? role : "tips.relationshipReview");
      event.dataTransfer.dropEffect = canAccept ? "copy" : "none";
      return true;
    }
    if (!canAccept) return true;
    const point = toWorld(event.clientX, event.clientY);
    if (blank) {
      if (payload) elastic.admit(payload, point);
      else if (url) elastic.admitUrl?.(url, point);
      else if (copyFolder?.isFolder) {
        const owner = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
        const current = () => owner() && canEditElastic(documentKey);
        let copies = 0;
        plugin.openExternalFileImports(copyFolder, externalFilesPayload(event.dataTransfer), "child", hostLeaf, actionSurfaceId, {
          current,
          onCopied: /** Each accepted copy becomes an independent member without a relationship write. */ page => {
            if (!current()) return;
            const offset = copies++;
            currentElastic.current?.admit(page, {x: point.x + offset % 4 * 220, y: point.y + Math.floor(offset / 4) * 92});
          },
        });
      }
    } else if (origin && payload && role && !plugin.openStructuralNodeDrop(origin, payload, {immediateMove: event.altKey, semanticRole: role, current: captureCanvasMutation()})) {
      const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
      plugin.openRelationModal({hostLeaf, mode: "create", origin, fixedTarget: payload, semanticRole: gateCreationRole(role, event, plugin.settings.lateralCreationRoles),
        invocation: {additiveOnly: true, current: () => current() && canEditElastic(documentKey)}});
    }
    return true;
  };

  /** Folder moves require an explicit child target; center drops use the shell's navigation route. */
  const routeFolderDrop = (event: DragEvent<HTMLDivElement>, commit: boolean): boolean => {
    const source = readFolderDropSource(plugin.app, event);
    if (!source) return false;
    const root = event.currentTarget;
    const {clientX, clientY} = event;
    const hit = root.ownerDocument.elementFromPoint(clientX, clientY);
    const target = hit && root.contains(hit) ? externalFileDropTarget(clientX, clientY, hit) : "blocked";
    // Keep Files admission into empty Exploration Canvas space. Its center is still a destination.
    if (source.folder && !source.fromCanvas && elastic && target === null) return false;
    const navigate = source.folder && (target === "center" || (!elastic && target === null));
    if (commit && navigate) return true;
    if (navigate) {
      setExternalDropZone("center");
      setPropertyDropArea(null);
      setSpatialDropReady(false);
      event.preventDefault();
      event.stopPropagation();
      event.dataTransfer.dropEffect = "copy";
      return true;
    }
    const page = target === "child" ? dropOriginAt(clientX, clientY, hit) : undefined;
    const destination = page ? graphFolder(plugin.app, page) : null;
    const folderId = hit?.closest("[data-kplex-gate]")?.closest<HTMLElement>("[data-kplex-keyboard-id]")?.dataset.kplexKeyboardId;
    const allowed = !viewFailed && (!elastic || canEditElastic(elastic.documentKey));
    event.preventDefault();
    event.stopPropagation();
    setSpatialDropReady(false);
    setPropertyDropArea(null);
    if (commit) {
      if (allowed && source.folder && destination) plugin.openCanvasFolderDrop(source.folder, destination, event.altKey, captureCanvasMutation());
      return true;
    }
    const eligible = allowed && source.folder && destination && prepareNativeMove(plugin.app, source.folder, destination).ok;
    if (eligible && !folderId) externalDropPoint.current = toWorld(clientX, clientY);
    setExternalDropZone(eligible && !folderId ? "child" : null, eligible ? "tips.dropFolder" : null, eligible ? folderId ?? null : null);
    event.dataTransfer.dropEffect = eligible ? "move" : "none";
    return true;
  };

  /** A known canvas tag payload dropped onto a tag body nests under that exact tag. */
  const routeTagDrop = (event: DragEvent<HTMLDivElement>, commit: boolean): boolean => {
    if (!canRenameTags || elastic && !canEditElastic()) return false;
    const source = nodeLinkDragSource(plugin.app);
    const child = source && isNodeLinkDragCurrent(source) ? draggedGraphPage(plugin.app, index, event) : null;
    if (!child?.isTag) return false;
    const root = event.currentTarget, hit = root.ownerDocument.elementFromPoint(event.clientX, event.clientY);
    if (!hit || !root.contains(hit) || hit.closest("button, .kplex-central-editor-overlay")) return false;
    const body = hit.closest<HTMLElement>("[data-kplex-path]");
    const side = hit.closest<HTMLElement>("[data-kplex-gate]")?.dataset.kplexGate as GateSide | undefined;
    const role = side ? externalFileDropTarget(event.clientX, event.clientY, hit) : "child";
    const parent = body?.dataset.kplexPath ? index.get(body.dataset.kplexPath) : null;
    if (!parent?.isTag || !role) return false;
    const move = tagHierarchyDrop(parent, child, role);
    event.preventDefault();event.stopPropagation();
    setSpatialDropReady(false);setPropertyDropArea(null);
    if (commit) {
      if (move) plugin.openTagRename(move.from, move.to, captureCanvasMutation());
    } else {
      const occurrence = body?.dataset.kplexKeyboardId;
      setExternalDropZone(null, move ? "tips.moveTag" : null, move ? occurrence : null);
      event.dataTransfer.dropEffect = move ? "copy" : "none";
    }
    return true;
  };

  /** Group drops have their own payload and never fall through to a single-node edit. */
  const routeGroupDrop = (event: DragEvent<HTMLDivElement>, commit: boolean): boolean => {
    const source = readCanvasGroupDrag(plugin.app, event.dataTransfer, commit);
    if (!source) return false;
    event.preventDefault();
    event.stopPropagation();
    const root = event.currentTarget;
    const hit = root.ownerDocument.elementFromPoint(event.clientX, event.clientY);
    const body = hit?.closest<HTMLElement>("[data-kplex-path]");
    const area = hit && externalFileDropTarget(event.clientX, event.clientY, hit);
    const folder = !hit || !root.contains(hit) || hit.closest("button, .kplex-central-editor-overlay")
      || hit.closest("[data-kplex-gate]") && area !== "child"
      ? undefined : body?.dataset.kplexPath ? index.get(body.dataset.kplexPath)
        : area === "child" ? dropOriginAt(event.clientX, event.clientY, hit) : undefined;
    const accepted = canEditCanvas() && !viewFailed && (!elastic || canEditElastic(elastic.documentKey))
      && source.pages && folder?.isFolder && (commit || preparePhysicalMoves(plugin.app, source.pages, folder).ok);
    event.dataTransfer.dropEffect = accepted ? "move" : "none";
    if (commit && accepted && source.pages && folder) {
      const current = captureCanvasMutation(), view = viewSession?.capture();
      plugin.openCanvasGroupMove(source.pages, folder, () => root.isConnected && current() && view?.() !== false
        && (!elastic || canEditElastic(elastic.documentKey)));
    } else if (!commit) {
      if (accepted && !body) externalDropPoint.current = toWorld(event.clientX, event.clientY);
      setExternalDropZone(accepted && !body ? "child" : null, accepted ? "tips.dropFolder" : null,
        accepted ? body?.dataset.kplexKeyboardId ?? null : null);
    }
    return true;
  };

  /** Accept native files or captured Plex links; same-view node drags retain relinking semantics. */
  const dragExternalFileOver = (event: DragEvent<HTMLDivElement>): void => {
    // A bound occurrence editor owns its native text drop; changing dropEffect here can suppress
    // the browser's drop before the corresponding drop handler has a chance to yield ownership.
    if ((event.target as Element | null)?.closest(".kplex-central-editor-overlay")) {setExternalDropZone(null);setPropertyDropArea(null);setSpatialDropReady(false); return;}
    if (routeGroupDrop(event, false)) return;
    if (!canEditCanvas()) return;
    if (routeTagDrop(event, false)) return;
    if (routeFolderDrop(event, false)) return;
    if (routeSpatialDrop(event, false)) return;
    externalDropPoint.current = toWorld(event.clientX, event.clientY);
    if (event.dataTransfer.types.includes("Files") && !getDraggedFile(plugin.app) && !getDraggedFolder(plugin.app) && !nodeLinkDragSource(plugin.app)) {
      const hit = externalFileDropTarget(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
      setExternalDropZone(hit === "blocked" ? null : hit ?? "center", hit === "blocked" ? null : "tips.import"); setPropertyDropArea(null);
      event.preventDefault(); event.stopPropagation(); event.dataTransfer.dropEffect = hit === "blocked" ? "none" : "copy"; return;
    }
    const target = draggedGraphPage(plugin.app, index, event);
    const file = getDraggedFile(plugin.app);
    if (!target && (nodeLinkDragSource(plugin.app) || !file)) { setExternalDropZone(null);setPropertyDropArea(null); return; }
    const property = propertyAssignmentAt(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    if (property) {
      const assignment = scene.propertyAssignments?.find(target => target.id === property.assignmentId), source = nodeLinkDragSource(plugin.app);
      const eligible = target && assignment && (!source || isNodeLinkDragCurrent(source)) && typeof plugin.canAssignCanvasProperty === "function" && plugin.canAssignCanvasProperty(target, assignment);
      setExternalDropZone(null);setPropertyDropArea(eligible ? property.areaId : null);
      event.preventDefault();event.stopPropagation();event.dataTransfer.dropEffect = eligible ? "copy" : "none";return;
    }
    setPropertyDropArea(null);
    const hit = externalFileDropTarget(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    // Empty canvas uses App's navigation fallback; preview that same action at the center.
    if (!hit) { setExternalDropZone("center"); return; }
    const origin = dropOriginAt(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    const source = nodeLinkDragSource(plugin.app);
    const tagMove = canRenameTags && origin && target && tagHierarchyDrop(origin, target, hit);
    const structural = tagMove || hit !== "center" && hit !== "blocked" && origin && target && structuralAreaDrop(origin, target, hit);
    const eligible = hit === "center" ? true
      : hit !== "blocked" && origin && target && (structural
        ? !source || isNodeLinkDragCurrent(source) : relationshipDropRoles(origin, target, hit).includes(hit));
    // A same-view relink retains its relationship family. Only creation accepts lateral modifiers.
    const relink = source && source === nativeNodeDrag.current && source.occurrence?.relationship?.origin.identity === origin?.path;
    setExternalDropZone(hit !== "blocked" && eligible ? hit : null, !eligible ? null
      : tagMove ? "tips.moveTag" : structural ? origin.isTag || target.isTag ? "tips.dropTag" : "tips.dropFolder"
      : !relink && (hit === "left" || hit === "right") ? hit : null);
    event.preventDefault();
    event.stopPropagation();
    event.dataTransfer.dropEffect = eligible ? "copy" : "none";
  };

  /** Keep child-to-child dragleave events from blinking the preview; leaving the canvas retires it. */
  const leaveExternalFile = (event: DragEvent<HTMLDivElement>): void => {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX >= bounds.right || event.clientY < bounds.top || event.clientY >= bounds.bottom) {setExternalDropZone(null);setPropertyDropArea(null);setSpatialDropReady(false);}
  };

  useEffect(/** Retire external previews when a drag ends outside this canvas, loses its window or navigates away. */ () => {
    setExternalDropZone(null);
    setPropertyDropArea(null);
    setSpatialDropReady(false);
    const element = viewport.current;
    const ownerDocument = element?.ownerDocument;
    const ownerWindow = ownerDocument?.defaultView;
    if (!element || !ownerDocument || !ownerWindow) return;
    /** An outside dragover clears this view only; it never consumes the host's drag delivery. */
    const outside = (event: DocumentEventMap["dragover"]): void => {
      if (!element.contains(event.target as Node | null)) {setExternalDropZone(null);setPropertyDropArea(null);setSpatialDropReady(false);}
      if (!plugin.isKplexLeafVisible(hostLeaf)) return;
      const page = draggedGraphPage(plugin.app, index, event);
      if (!page) return;
      const chip = (event.target as Element | null)?.closest("[data-kplex-history-path], [data-kplex-pinned-path]");
      if (!chip || !hostLeaf.view.containerEl.contains(chip)) {clearHistoryDragHover(); return;}
      updateHistoryDragHover(page, event.clientX, event.clientY, ownerDocument);
      if ((event.target as Element | null)?.closest("[data-kplex-history-path], [data-kplex-pinned-path]")) event.preventDefault();
    };
    /** Native body dragging leaves viewport delivery; preserve its existing history/pin targets. */
    const outsideDrop = (event: DocumentEventMap["drop"]): void => {
      if (event.defaultPrevented || element.contains(event.target as Node | null)) return;
      const chip = (event.target as Element | null)?.closest("[data-kplex-history-path], [data-kplex-pinned-path]");
      if (!chip || !hostLeaf.view.containerEl.contains(chip)) return;
      event.preventDefault();
      event.stopPropagation();
      const page = draggedGraphPage(plugin.app, index, event);
      const source = nodeLinkDragSource(plugin.app);
      if (page && (!source || isNodeLinkDragCurrent(source))) openHistoryRelationshipMenu(page, event.clientX, event.clientY, ownerDocument, undefined, event.altKey, Boolean(source));
      suppressActivateUntil.current = Date.now() + 220;
    };
    /** Clear feedback on completion/cancellation without handling the drop itself. */
    const finish = (): void => { setExternalDropZone(null);setPropertyDropArea(null);setSpatialDropReady(false); clearHistoryDragHover(); };
    ownerDocument.addEventListener("dragover", outside, true);
    ownerDocument.addEventListener("dragend", finish, true);
    ownerDocument.addEventListener("drop", finish, true);
    ownerDocument.addEventListener("drop", outsideDrop, true);
    ownerWindow.addEventListener("blur", finish);
    return /** Release only this viewport's feedback listeners on navigation or unmount. */ () => {
      ownerDocument.removeEventListener("dragover", outside, true);
      ownerDocument.removeEventListener("dragend", finish, true);
      ownerDocument.removeEventListener("drop", finish, true);
      ownerDocument.removeEventListener("drop", outsideDrop, true);
      ownerWindow.removeEventListener("blur", finish);
    };
  }, [activePath]);

  /** Navigate external link drops; same-view moves and additive drops use the shared composer. */
  const dropExternalFile = (event: DragEvent<HTMLDivElement>): void => {
    setExternalDropZone(null);
    setPropertyDropArea(null);
    if ((event.target as Element | null)?.closest(".kplex-central-editor-overlay")) return;
    if (routeGroupDrop(event, true)) return;
    if (!canEditCanvas()) return;
    if (routeTagDrop(event, true)) return;
    if (routeFolderDrop(event, true)) return;
    if (routeSpatialDrop(event, true)) return;
    if (event.dataTransfer.types.includes("Files") && !getDraggedFile(plugin.app) && !getDraggedFolder(plugin.app) && !nodeLinkDragSource(plugin.app)) {
      const element = event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY);
      const hit = externalFileDropTarget(event.clientX, event.clientY, element);
      event.preventDefault(); event.stopPropagation();
      if (hit === "blocked") return;
      const origin = hit && hit !== "center" ? dropOriginAt(event.clientX, event.clientY, element) : navigationNode()?.page;
      if (origin) plugin.openExternalFileImports(origin, externalFilesPayload(event.dataTransfer), gateCreationRole(hit && hit !== "center" ? hit : "child", event, plugin.settings.lateralCreationRoles), hostLeaf, actionSurfaceId);
      return;
    }
    const target = draggedGraphPage(plugin.app, index, event);
    if (!target && (nodeLinkDragSource(plugin.app) || !getDraggedFile(plugin.app))) return;
    const source = nodeLinkDragSource(plugin.app);
    const property = propertyAssignmentAt(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    if (property) {
      event.preventDefault();event.stopPropagation();
      if (target && (!source || isNodeLinkDragCurrent(source))) openPropertyAssignment(target, property.assignmentId);
      return;
    }
    const structuralHit = externalFileDropTarget(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    const structuralOrigin = dropOriginAt(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    if (structuralHit === "center" && target) {event.preventDefault(); event.stopPropagation(); onActivate(target, "destination"); return;}
    if (target && structuralOrigin && structuralHit && structuralHit !== "center" && structuralHit !== "blocked" && (structuralAreaDrop(structuralOrigin, target, structuralHit)
      || canRenameTags && tagHierarchyDrop(structuralOrigin, target, structuralHit))) {
      event.preventDefault(); event.stopPropagation();
      if (!source || isNodeLinkDragCurrent(source)) plugin.openStructuralNodeDrop(structuralOrigin, target, {immediateMove: event.altKey, semanticRole: structuralHit, current: captureCanvasMutation()});
      return;
    }
    if (source?.owner === viewport.current && nativeNodeDrag.current === source && isNodeLinkDragCurrent(source)) {
      const originals = scene.nodes.filter(node => sceneNodeKeys.get(node) === source.occurrence?.id && node.page === target && node.role === source.role);
      const original = originals.length === 1 ? originals[0] : undefined;
      const captured = source.occurrence?.relationship, current = original && nativeDragRelationship(original);
      // The exact source, current primary edge and target origin must all agree. Otherwise the
      // explicit canonical target below may authorize creation, never removal of another edge.
      if (original && captured && current && structuralOrigin && captured.origin.identity === structuralOrigin.path
        && captured.origin.identity === current.origin.identity && captured.origin.kind === current.origin.kind
        && captured.origin.fileIdentity === current.origin.fileIdentity && captured.origin.path === current.origin.path
        && captured.role === current.role && captured.direction === current.direction
        && captured.relationType === current.relationType && captured.typeDefinition === current.typeDefinition) {
        event.preventDefault(); event.stopPropagation(); suppressActivateUntil.current = Date.now() + 220;
        if (structuralHit && structuralHit !== "center" && structuralHit !== "blocked") commitNodeAreaDrop(original, structuralHit, structuralOrigin, true, event);
        return;
      }
    }
    const hit = externalFileDropTarget(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    if (!hit) return;
    if (hit === "center" && !target) return;
    event.preventDefault();
    event.stopPropagation();
    if (hit === "center") { if (target) onActivate(target, "destination"); return; }
    const origin = dropOriginAt(event.clientX, event.clientY, event.currentTarget.ownerDocument.elementFromPoint(event.clientX, event.clientY));
    if (hit === "blocked" || !origin || !target || !relationshipDropRoles(origin, target, hit).includes(hit)) return;
    const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
    plugin.openRelationModal({ hostLeaf, mode: "create", origin, fixedTarget: target, semanticRole: gateCreationRole(hit, event, plugin.settings.lateralCreationRoles), ...(source ? {invocation: {additiveOnly: true}} : {}),
      onCommitted: /** Publication remains durable while old view feedback is fenced. */ () => { if (current()) clearHoverIntent(true); } });
  };

  /** Compass neighbors retain directional hysteresis. Other views authorize only explicit area drop roles, never ontology inferred from a phase or screen quadrant. */
  const nodeDropRole = (node: PositionedNode, position: Point, clientX: number, clientY: number, hit: Element | null): GateRole | null => {
    const currentRole = normalizedRole(node.role);
    if (classic && currentRole && settings.lateralArrangement !== "left") return semanticRoleForPosition(settings.flipEastWest ? {...position, x: -position.x} : position, currentRole, NODE_RELINK_HYSTERESIS_PX / Math.max(0.3, camera.current.scale));
    if (currentRole) {
      const area = externalFileDropTarget(clientX, clientY, hit);
      return area && area !== "center" && area !== "blocked" ? area : null;
    }
    if (node.role !== "sibling") return null;
    const area = externalFileDropTarget(clientX, clientY, hit);
    return area && area !== "center" && area !== "blocked" ? area : null;
  };

  /** Share the exact durable/optimistic composer path between touch relinks and native body drops. */
  const commitNodeAreaDrop = (original: PositionedNode, nextRole: GateRole, origin = navigationNode()?.page,
    relink = Boolean(classic || original.semanticSourceId === origin?.path), modifiers = {altKey: false, ctrlKey: false, metaKey: false, shiftKey: false}): void => {
    if (!canEditCanvas()) return;
    const center = origin;
    const currentRole = relink ? normalizedRole(original.role) : null;
    // Moving within the shared list never turns an existing challenger into a friend.
    if (classic && settings.lateralArrangement === "left" && nextRole === "left" && currentRole === "right") return;
    if (!center || nextRole === currentRole || !relationshipDropRoles(center, original.page, nextRole).includes(nextRole)) return;
    const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
    const commitRoot = viewport.current, commitDocument = commitRoot?.ownerDocument;
    const token = ++optimisticCommitToken.current;
    /** Pending feedback belongs to this exact mounted view/token, independently of modal focus. */
    const ownsFeedback = (): boolean => token === optimisticCommitToken.current && Boolean(commitRoot?.isConnected)
      && viewport.current === commitRoot && commitRoot?.ownerDocument === commitDocument;
    const relinkFeedback = {
      onCommitStart: /** A retired gesture cannot install optimistic presentation. */ (role: GateRole) => {
        if (!current()) return;
        setOptimisticRelink({ targetPath: original.page.path, role });
        setRelationshipUpdating(true);
      },
      onCommitEnd: /** A failed write releases only its own still-mounted optimistic token. */ (success: boolean) => {
        if (!success && ownsFeedback()) {
          setRelationshipUpdating(false);
          setOptimisticRelink(null);
        }
      },
    };
    plugin.openRelationModal({
      hostLeaf, origin: center, fixedTarget: original.page,
      ...(currentRole ? {mode: "relink" as const, existingDirection: original.linkDirection, semanticRole: nextRole, ...relinkFeedback}
        : {mode: "create" as const, semanticRole: gateCreationRole(nextRole, modifiers, plugin.settings.lateralCreationRoles), invocation: {additiveOnly: true as const}}),
      onCommitted: /** Confirmed non-Classic publication retires feedback without waiting on Compass-only lists; saved-pending is still pending. */ result => {
        if (!classic && result.state === "saved-published" && ownsFeedback()) {
          setOptimisticRelink(null);
          setRelationshipUpdating(false);
        }
        if (current()) clearHoverIntent(true);
      },
    });
  };

  /** Finish resize, drag, pan or touch activation with one owner; movement cannot complete a tap pair. */
  const up = (e: PointerEvent<HTMLDivElement>) => {
    if (spatialPointer.current?.pointerId === e.pointerId) {
      updateSpatialPointer(e);
      const pointer = retireSpatialPointer();
      if (!pointer) return;
      if (pointer.moved) {
        const admittedGroup = pointer.selected && new Set([...selectableOccurrences.values()].map(item => item.spatialId));
        if (pointer.plan && canEditElastic(pointer.documentKey) && (!admittedGroup || [...pointer.plan.weights.keys()].every(id => admittedGroup.has(id)))) {
          preserveCameraOnNextLayout.current = true;
          pointer.plan.commit({x: (e.clientX - pointer.start.x) / pointer.scale, y: (e.clientY - pointer.start.y) / pointer.scale});
        }
      } else if (pointer.touch) {
        setSpatialActionsCard(occurrenceKey(pointer.node));
        completeTouchTap(pointer.node.page, e, sceneNodeKeys.get(pointer.node));
      }
      return;
    }
    clearHistoryDragHover();
    // A rejected history/pinned endpoint remains an explicit target, rather than empty canvas
    // that could open an unfixed composer or relink the dragged node to a different area.
    const relationshipChip = e.currentTarget.ownerDocument.elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-kplex-history-path], [data-kplex-pinned-path]");
    if (areaResizeDrag.current?.pointerId === e.pointerId) {
      const ownerDocument = e.currentTarget.ownerDocument;
      const hitTarget = ownerDocument.elementFromPoint(e.clientX, e.clientY);
      finishAreaResize(e.pointerId);
      updateAreaHover(areaHoverAt(e.clientX, e.clientY, hitTarget, AREA_RESIZE_EDGE_PX, areaSettingsMode), e);
      return;
    }
    finishAreaSettingsDismiss(e);
    if (pendingGateLongPress.current?.pointerId === e.pointerId) cancelPendingGateLongPress();
    if (connectDrag && e.pointerId === connectDrag.pointerId) {
      const drag = connectDrag;
      if (!canEditCanvas() || drag.documentKey && !canEditElastic(drag.documentKey)) {setConnectDrag(null);clearHoverIntent(true);return;}
      const hit = e.currentTarget.ownerDocument.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
      const targetEl = hit?.closest<HTMLElement>("[data-kplex-path]") ?? null;
      // The final pointer can arrive before React publishes the last movement from a saved row.
      const moved = drag.moved || Boolean(drag.savedSource && Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY) > 6);
      if (drag.savedSource && (!drag.savedSource.current() || !moved || !hit || !viewport.current?.contains(hit)
        || !targetEl && hit.closest(graphControlSelector))) {
        setConnectDrag(null);clearHoverIntent(true);return;
      }
      const targetCard = hit?.closest<HTMLElement>("[data-kplex-spatial-id]");
      if (drag.localText || targetCard?.classList.contains("kplex-elastic-text-card")) {
        const from = drag.originOccurrenceId, to = targetCard?.dataset.kplexSpatialId;
        const gate = hit?.closest<HTMLElement>("[data-kplex-gate]")?.dataset.kplexGate as GateSide | undefined;
        if (moved && from && to && from !== to && targetCard && viewport.current?.contains(targetCard)) {
          elastic?.connectCards?.(from, to, drag.gate, gate);
        }
        setConnectDrag(null);
        clearHoverIntent(true);
        suppressActivateUntil.current = Date.now() + 180;
        return;
      }
      const origin = index.get(drag.originPath);
      const semanticRole = gateCreationRole(drag.semanticRole ?? semanticRoleForGate(drag.gate), e, plugin.settings.lateralCreationRoles);
      if (origin && moved && (openHistoryRelationshipMenu(origin, e.clientX, e.clientY, e.currentTarget.ownerDocument, semanticRole, e.altKey) || relationshipChip)) {
        setConnectDrag(null);
        clearHoverIntent(true);
        suppressActivateUntil.current = Date.now() + 220;
        if (e.pointerType === "touch") {
          touchPointers.current.delete(e.pointerId);
          if (touchPointers.current.size === 0) viewport.current?.classList.remove("is-touch-gesturing");
        }
        return;
      }
      const targetPath = targetEl?.dataset.kplexPath ?? null;
      const target = targetPath ? index.get(targetPath) : null;
      const documentKey = elastic?.documentKey;
      const point = elastic && moved && !targetEl && hit && viewport.current?.contains(hit)
        && isEmptyAreaTarget(hit) && !hit.closest(graphControlSelector) ? toWorld(e.clientX, e.clientY) : undefined;
      // A destination gate selects this target note; only the captured source gate owns intent.
      const fixedTarget = target && !target.isFolder && !target.isTag && target.path !== drag.originPath && !connectBlockedPaths.has(target.path) ? target : undefined;
      setConnectDrag(null);
      clearHoverIntent(true);
      suppressActivateUntil.current = Date.now() + 180;
      if (drag.savedSource && targetEl && (!target || target.transient || target.path === drag.originPath || connectBlockedPaths.has(target.path))) return;
      if (elastic && moved && !point && !target) return;
      if (origin && target && moved && plugin.openStructuralNodeDrop(origin, target, {immediateMove: e.altKey, semanticRole, current: captureCanvasMutation()})) return;
      if (target?.isFolder) return;
      if (canRenameTags && origin?.isTag && moved && !targetEl && hit && viewport.current?.contains(hit)
        && semanticRole === "parent" && isEmptyAreaTarget(hit) && !hit.closest(graphControlSelector)) {
        plugin.openTagMoveToRoot(origin, captureCanvasMutation());return;
      }
      if (origin?.isFolder) {
        if (moved && !target && semanticRole === "child") plugin.openCreateInFolderModal(origin, hostLeaf, point && documentKey ? {
          current: () => canEditElastic(documentKey),
          onCreated: page => {if (canEditElastic(documentKey)) currentElastic.current?.admit(page, point, drag.originOccurrenceId, semanticRole);},
        } : undefined);
        return;
      }
      if (origin?.isTag) return;
      if (origin && !target?.isTag) {
        const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
        plugin.openRelationModal({
          hostLeaf,
          mode: "create",
          origin,
          semanticRole,
          fixedTarget,
          ...(documentKey ? {invocation: {current: () => current() && canEditElastic(documentKey)}} : {}),
          onCommitted: /** Admit a successfully published native target using the captured empty-space position. */ result => {
            if (!current()) return;
            clearHoverIntent(true);
            if (point && documentKey && canEditElastic(documentKey) && result.state === "saved-published")
              currentElastic.current?.admit(result.page, point, drag.originOccurrenceId, semanticRole);
          },
        });
      }
      return;
    }
    if (nodeDrag && e.pointerId === nodeDrag.pointerId) {
      const drag = nodeDrag;
      if (touchLongPress.current?.pointerId === e.pointerId) cancelTouchLongPress();
      const original = scene.nodes.find(isDraggedNode);
      const dragDistance = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
      if (drag.moved && canEditCanvas()) {
        touchDoubleTap.current.reset();
        suppressActivateUntil.current = Date.now() + 220;
        const draggedNode = renderedNodeMap.get(drag.occurrenceId ?? drag.path);
        if (dragDistance >= NODE_RELINK_MIN_DRAG_PX && original
          && (openHistoryRelationshipMenu(original.page, e.clientX, e.clientY, e.currentTarget.ownerDocument) || relationshipChip)) {
          setNodeDrag(null);
          clearHoverIntent(true);
          if (e.pointerType === "touch") {
            touchPointers.current.delete(e.pointerId);
            if (touchPointers.current.size === 0) viewport.current?.classList.remove("is-touch-gesturing");
          }
          return;
        }
        if (dragDistance >= NODE_RELINK_MIN_DRAG_PX && draggedNode && original) {
          const hit = e.currentTarget.ownerDocument.elementFromPoint(e.clientX, e.clientY);
          const property = propertyAssignmentAt(e.clientX, e.clientY, hit);
          const nextRole = nodeDropRole(original, draggedNode, e.clientX, e.clientY, hit);
          const drop = externalFileDropTarget(e.clientX, e.clientY, hit);
          if (property) openPropertyAssignment(original.page, property.assignmentId);
          else if (drop === "center") onActivate(original.page, "destination");
          else if (nextRole) commitNodeAreaDrop(original, nextRole, dropOriginAt(e.clientX, e.clientY, hit), undefined, e);
        }
      } else if (original) {
        // Starting a potential relationship-relink drag uses pointer capture. Some Chromium/React
        // combinations then suppress the synthetic click, so make a tap explicitly navigate.
        if (e.pointerType === "touch") {
          completeTouchTap(original.page, e, drag.occurrenceId);
        } else {
          suppressActivateUntil.current = Date.now() + 180;
          const occurrence = sceneNodeKeys.get(original);
          if (occurrence) navigationOccurrence.current = { identity: original.page.path, id: occurrence };
          activateOccurrence(original.page, drag.occurrenceId, true);
        }
      }
      setNodeDrag(null);
      if (e.pointerType === "touch") {
        touchPointers.current.delete(e.pointerId);
        if (touchPointers.current.size === 0) viewport.current?.classList.remove("is-touch-gesturing");
      }
      return;
    }
    if (e.pointerType === "touch" && touchPointers.current.has(e.pointerId)) {
      const activePan = panDrag.current;
      const moved = activePan && activePan.pointerId === e.pointerId ? activePan.moved : Boolean(pinchGesture.current);
      const wasOnlyTouch = touchPointers.current.size === 1;
      const wasSuppressed = Date.now() < suppressActivateUntil.current;
      if (touchLongPress.current?.pointerId === e.pointerId) cancelTouchLongPress();

      // Mobile Chromium/Obsidian does not reliably synthesize a click after K-Plex calls
      // preventDefault() to own pan/pinch gestures. Treat a stationary one-finger pointer-up as
      // the activation gesture explicitly. This also avoids waiting for a browser click delay.
      if (!moved && wasOnlyTouch && !wasSuppressed && activePan?.pointerId === e.pointerId) {
        const hit = e.currentTarget.ownerDocument.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
        const gate = hit?.closest<HTMLElement>("[data-kplex-gate]");
        const nodeEl = !gate ? hit?.closest<HTMLElement>("[data-kplex-path]") : null;
        const nodePath = nodeEl?.dataset.kplexPath;
        const node = nodePath ? (renderedNodeMap.get(nodePath) ?? scene.nodes.find((candidate) => candidate.page.path === nodePath)) : undefined;
        // Expanded mini nodes share this gesture owner without belonging to the primary scene map.
        const page = node?.page ?? (nodePath ? index.get(nodePath) : undefined);
        if (page) {
          completeTouchTap(page, e);
        } else {
          touchDoubleTap.current.reset();
        }
      } else {
        touchDoubleTap.current.reset();
      }

      if (moved) suppressActivateUntil.current = Date.now() + 220;
      finishTouchContact(e.pointerId);
      return;
    }
    const finishedPan = panDrag.current;
    if (finishedPan && finishedPan.pointerId === e.pointerId) {
      if (finishedPan.moved) suppressActivateUntil.current = Date.now() + 220;
      panDrag.current = null;
      if (!finishedPan.moved && finishedPan.button === 0 && e.button === 0 && finishedPan.sourceEdgeId) {
        const hit = e.currentTarget.ownerDocument.elementFromPoint(e.clientX, e.clientY)?.closest<SVGPathElement>(".kplex-edge-hit");
        const edge = hit?.dataset.kplexEdgeId === finishedPan.sourceEdgeId ? visibleEdges.find(row => row.id === finishedPan.sourceEdgeId) : undefined;
        if (edge && openConnectorSource(edge, e)) suppressActivateUntil.current = Date.now() + 180;
      }
    }
  };

  /** Release cancelled pointer ownership, persist area changes and discard pending touch taps. */
  const cancel = (e: PointerEvent<HTMLDivElement>) => {
    if (spatialPointer.current?.pointerId === e.pointerId) retireSpatialPointer();
    areaOutline.current?.clear();
    clearHistoryDragHover();
    touchDoubleTap.current.reset();
    if (areaSettingsDismissPointer.current?.pointerId === e.pointerId) areaSettingsDismissPointer.current = null;
    if (areaResizeDrag.current?.pointerId === e.pointerId) {
      finishAreaResize(e.pointerId);
      setAreaHoverIfChanged(null);
      return;
    }
    if (pendingGateLongPress.current?.pointerId === e.pointerId) cancelPendingGateLongPress();
    if (connectDrag?.pointerId === e.pointerId) {
      setConnectDrag(null);
      clearHoverIntent(true);
    }
    if (nodeDrag?.pointerId === e.pointerId) {
      if (touchLongPress.current?.pointerId === e.pointerId) cancelTouchLongPress();
      setNodeDrag(null);
    }
    if (e.pointerType === "touch") {
      if (touchLongPress.current?.pointerId === e.pointerId) cancelTouchLongPress();
      finishTouchContact(e.pointerId);
    }
    if (panDrag.current?.pointerId === e.pointerId) panDrag.current = null;
  };

  /** Retire actual relationship capture loss; stale child loss cannot cancel a newer viewport-owned drag. */
  const lostPointerCapture = (event: PointerEvent<HTMLDivElement>): void => {
    if (connectDrag?.pointerId === event.pointerId || nodeDrag?.pointerId === event.pointerId || spatialPointer.current?.pointerId === event.pointerId) {
      // A touch/overflow row can surrender its implicit capture after the stable viewport has
      // claimed this same pointer. Its bubbling loss event does not end the viewport's gesture.
      if (event.currentTarget.hasPointerCapture(event.pointerId)) return;
      cancel(event);
      return;
    }
    if (event.target === event.currentTarget) {
      if (event.pointerType === "touch" && touchPointers.current.has(event.pointerId)) {
        cancel(event);
        return;
      }
      clearHistoryDragHover();
      if (finishAreaResize(event.pointerId)) setAreaHoverIfChanged(null);
    }
  };

  /** Resolve a selected transient occurrence from this projection, otherwise reacquire its exact canonical node. */
  const graphActionPage = (context: ActionContext): GraphPage | null => {
    if (context.target.kind !== "node") return null;
    const target = context.target;
    const occurrence = scene.nodes.find(node => target.occurrenceId
      ? sceneNodeKeys.get(node) === target.occurrenceId : node.page.path === target.node.identity);
    if (occurrence?.page.transient?.kind === "group") return ["node.activate", "node.open", "node.context-menu"].includes(context.request.id) ? occurrence.page : null;
    if (target.node.kind === "section") {
      const page = occurrence?.page;
      if (page?.transient?.kind !== "section" || target.node.fileIdentity !== undefined && actionNodeRef(page).fileIdentity !== target.node.fileIdentity) return null;
      const source = sectionExpansion?.sourceRevision;
      if (source && (source.file.path !== source.path || source.file.stat.mtime !== source.mtime || source.file.stat.size !== source.size
        || plugin.app.vault.getFileByPath(source.path) !== source.file || plugin.app.metadataCache.getFileCache(source.file) !== source.cache)) return null;
      return !page.file || plugin.app.vault.getFileByPath(page.file.path) === page.file ? page : null;
    }
    return resolveActionPage({get: path => index.get(path) ?? elastic?.page?.(path)
      ?? (/\.canvas$/i.test(path) && !target.occurrenceId ? index.getVaultSearchPage(path, plugin.app.vault.getFileByPath(path) ?? undefined) : undefined)}, target.node);
  };
  /** Share the surface's ordinary Open availability between dispatch and double-click hints. */
  const canOpenNode = (page: GraphPage): boolean => surface !== "sidepanel" || page.transient?.kind === "section"
    || Boolean(page.file && (elastic || page.path === activePath));
  const graphAction = surfaceAction;
  /** Capture an explicit occurrence and optional maximize intent through the same dispatcher as menus/keys. */
  const runNodeAction = (id: ActionId, target: GraphPage, occurrenceId?: string, intent?: "destination", maximize?: boolean): void => {
    const request: ActionRequest = id === "node.activate" && intent ? {id, source: "context-menu", surfaceId: actionSurfaceId,
      target: {kind: "explicit", node: actionNodeRef(target), occurrenceId}, args: {intent}}
      : id === "editor.expand" ? {id, source: "context-menu", surfaceId: actionSurfaceId, target: {kind: "explicit", node: actionNodeRef(target), occurrenceId}, args: {maximize}}
      : {id, source: "context-menu", surfaceId: actionSurfaceId, target: {kind: "explicit", node: actionNodeRef(target), occurrenceId}};
    void plugin.actionManager.dispatch(request).then(outcome => {
        if ((intent || ["editor.expand", "branch.toggle", "branches.expand-generation", "branches.collapse-generation", "view.root.selected"].includes(id))
          && outcome.status === "unavailable") new Notice(translateActionText(translate, outcome.reasonKey));
      });
  };
  /** Generation controls address only this canvas surface; failed editor-removing transitions remain visible and unchanged. */
  const runGenerationAction = (id: "branches.expand-generation" | "branches.collapse-generation"): void => {
    void plugin.actionManager.dispatch({id, source: "toolbar", surfaceId: actionSurfaceId}).then(/** Refusal is a result, never an optimistic fold. */ outcome => {
      if (outcome.status === "unavailable") new Notice(translateActionText(translate, outcome.reasonKey));
    });
  };
  /** Reuse current section-fold state and descendant policy for pointer, menu and keyboard routes. */
  const applySectionAction = (page: GraphPage, id: "section.toggle-level" | "section.fold-descendants" | "section.unfold-descendants"): void => {
    if (viewDefinition.capabilities.sections !== true) return;
    const section = sectionExpansion?.sections.find(candidate => candidate.id === page.transient?.sectionId);
    if (!section?.childIds.length) return;
    const descendants = new Set<string>();
    /** Traverse only the current projected section tree; ontology graphs are never treated as trees. */
    const collect = (sectionId: string): void => {
      const current = sectionExpansion?.sections.find(candidate => candidate.id === sectionId);
      if (!current) return;
      for (const childId of current.childIds) { descendants.add(childId); collect(childId); }
    };
    collect(section.id);
    updateSectionFolds(/** Apply the existing local expansion-set behavior through one owner. */ current => {
      const next = new Set(current);
      if (id === "section.toggle-level") { if (next.has(section.id)) next.delete(section.id); else next.add(section.id); }
      else if (id === "section.fold-descendants") { next.delete(section.id); for (const childId of descendants) next.delete(childId); }
      else {
        next.add(section.id);
        for (const childId of descendants) if (sectionExpansion?.sections.find(candidate => candidate.id === childId)?.childIds.length) next.add(childId);
      }
      return next;
    });
  };
  /** Execute connection inspection/removal with existing pair evidence and canonical writer safety. */
  const performEdgeAction = async (context: ActionContext, edge: PositionedEdge, id: "relationship.details" | "relationship.relink" | "relationship.unlink" | "relationship.hide"): Promise<ActionOutcome> => {
    if (!semanticSceneEdge(edge)) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
    const liveView = viewSession?.capture() ?? (() => true);
    const canEdit = captureCanvasMutation();
    const viewCurrent = (): boolean => liveView() && (!viewSession || viewSession.getLifetime() === viewLifetime);
    /** A captured view and native action surface must both survive every awaited read or write. */
    const current = (): boolean => viewCurrent() && (id === "relationship.details" || canEdit())
      && context.generation !== undefined && plugin.isActionSurfaceCurrent(actionSurfaceId, context.generation);
    const sourcePath = edge.explanationSourcePath ?? edge.sourcePath;
    const targetPath = edge.explanationTargetPath ?? edge.targetPath;
    const sourcePage = scene.nodes.find(node => node.page.path === sourcePath)?.page ?? index.get(sourcePath);
    const targetPage = scene.nodes.find(node => node.page.path === targetPath)?.page ?? index.get(targetPath);
    if (!connectionActionAllowed(id, sourcePage, targetPage)) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
    const explanation = sectionExpansion?.explanations.get(`${sourcePath}\u0000${targetPath}`) ?? index.explainRelationship(sourcePath, targetPath);
    if (!explanation) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
    /** Own inspection/role dialogs until native close, preserving canonical evidence and source choice. */
    const openDetails = (initialFocus?: "sources"): ActionOutcome => {
      if (!current()) return {status: "cancelled"};
      const sessionId = `${actionSurfaceId}:details:${++graphDialogSerial.current}`;
      const dialog = new RelationshipExplanationModal(plugin, explanation, {
        role: edge.role, centerPath: viewDefinition.hierarchy ? sourcePath : neighborhood?.center.path, hostLeaf,
        initialFocus, canEdit,
        sourceTitle: scene.nodes.find(node => node.page.path === sourcePath)?.label,
        targetTitle: scene.nodes.find(node => node.page.path === targetPath)?.label,
        onStyle: /** The inspector may survive an ontology edit; the current render owns painted style sources. */ invoker => {
          if (viewCurrent() && invoker.isConnected) connectionAppearance.current?.(sourcePath, targetPath, invoker, viewCurrent, edge.id);
        },
      }, /** Native close/window teardown release the exact captured pair session. */ () => { graphDialogs.current.delete(dialog); plugin.actionManager.closeSession(sessionId); });
      graphDialogs.current.add(dialog); dialog.open();
      return { status: "opened", sessionId };
    };
    if (id === "relationship.details") {
      if (context.request.id === "relationship.details" && context.request.args?.directSource === true) {
        try {
          const source = await plugin.singleRelationshipSourceLocation(sourcePath, targetPath, current);
          if (!current()) return {status: "cancelled"};
          if (source?.current()) {await plugin.openRelationshipEvidenceLocation(source, hostLeaf);return {status: "completed"};}
        } catch { /* Unavailable source content keeps the reviewed inspector as the safe fallback. */ }
        return openDetails("sources");
      }
      return openDetails();
    }
    if (id === "relationship.hide") {
      let confirmation: { close(): void } | null = null;
      return plugin.hideRelationship(sourcePath,targetPath, /** Retired surfaces cannot approve a late native read. */ current,
        /** Exact surface/window teardown closes only its pending native confirmation. */ modal => {
          if (confirmation) graphDialogs.current.delete(confirmation);
          confirmation = modal;
          if (modal) graphDialogs.current.add(modal);
        });
    }
    if (id === "relationship.relink") {
      const approved = plugin.captureConnectionOntologyChange(sourcePath, targetPath);
      const defining = !approved && canDefineConnection(sourcePage, targetPage, edge.relationType);
      if (!approved && !defining) return openDetails();
      const evidence = approved?.selection.primary;
      const origin = index.get(evidence?.declaredByPath ?? sourcePath), target = index.get(evidence?.declaredTargetPath ?? targetPath);
      if (!origin || !target || !current()) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
      const role = evidence?.declaredRole ?? (edge.role === "parent" || edge.role === "child" || edge.role === "left" || edge.role === "right" || edge.role === "previous" || edge.role === "next" ? edge.role : "child");
      const sessionId = `${actionSurfaceId}:relink:${++graphDialogSerial.current}`;
      const dialog = plugin.openRelationModal({ mode: "relink", purpose: defining ? "ontology-specify" : "ontology-change", ontologyChange: approved ?? undefined, current, hostLeaf, origin, fixedTarget: target,
        semanticRole: role, existingDirection: evidence?.direction, initialField: evidence?.fieldName, initialStoragePath: evidence?.declaredByPath,
        onClosed: /** Relink never leaves a guard or native modal behind a retired graph surface. */ () => { graphDialogs.current.delete(dialog); plugin.actionManager.closeSession(sessionId); },
      });
      graphDialogs.current.add(dialog); return { status: "opened", sessionId };
    }
    const origin = scene.nodes.find(node => node.page.path === edge.sourcePath)?.page ?? index.get(edge.sourcePath);
    const target = scene.nodes.find(node => node.page.path === edge.targetPath)?.page ?? index.get(edge.targetPath);
    const affected = [origin, target].filter((page): page is GraphPage => Boolean(page)).map(actionNodeRef);
    try {
      const membership = tagMembershipPair(origin, target);
      if (membership) {
        const file = membership.note.file!;
        const tag = graphTagValue(membership.tag);
        const changed = await plugin.unlinkTagMembership(membership.note, membership.tag, current);
        if (!current()) return changed ? { status: "committed", affected } : {status: "cancelled"};
        const bodyTag = plugin.app.metadataCache.getFileCache(file)?.tags?.some(/** Exact native body occurrences retain the connection and its source inspection. */ item => item.tag.replace(/^#/, "").toLocaleLowerCase() === tag?.toLocaleLowerCase());
        if (!changed || bodyTag) return openDetails();
        clearHoverIntent(true); return { status: "committed", affected };
      }
      const candidate = await plugin.directFrontmatterUnlinkCandidate(explanation.decisions.map(decision => decision.evidence));
      if (!current()) return {status: "cancelled"};
      if (!candidate || !await plugin.unlinkFrontmatterEvidence(candidate, undefined, current)) {
        return openDetails();
      }
      if (current()) clearHoverIntent(true); return { status: "committed", affected };
    } catch (error) {
      if (!(error instanceof SavedRelationshipPendingError)) throw error;
      if (!error.noticeReported) new Notice(error.message);
      return { status: "saved-pending", affected, reasonKey: "actions.savedPending" };
    }
  };
  /** Open a native finite projection/connection picker and retain one session until it closes. */
  const ownGraphPicker = <T,>(items: readonly ActionPickerItem<T>[], placeholder: string, choose: (target: T, event: ActionPickerEvent) => void): ActionOutcome => {
    const sessionId = `${actionSurfaceId}:graph-picker:${++graphDialogSerial.current}`;
    // Native SuggestModal closes and restores graph focus before delivering its captured choice.
    // That legitimate focus return advances interaction revision; scene/native/view identity must still match.
    const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
    const picker = new ActionTargetPicker(plugin.app, items, placeholder,
      /** A closed outgoing picker cannot submit another view's semantic action. */ (target, event) => {
        if (current() && (!viewSession || viewSession.getLifetime() === viewLifetime)) choose(target, event);
      },
      /** Close/unmount releases the original surface's picker guard exactly once. */ () => {
        graphDialogs.current.delete(picker); plugin.actionManager.closeSession(sessionId);
      });
    graphDialogs.current.add(picker); picker.open();
    return { status: "opened", sessionId };
  };
  /** Capture exactly this rendered hierarchy, including overflow rows, without another projection or graph read. */
  const openMindMapMarkdown = (context: ActionContext): ActionOutcome => {
    const root = viewport.current;
    if (!root || viewFailed || !scene.nodes.length) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
    const {snapshot, exportNodes} = captureCurrentMindMapMarkdown();
    const selected = context.target.kind === "node" ? context.target.occurrenceId : selection.readSelected()?.id;
    const occurrence = exportNodes.find(/** Translate the surface's keyboard key to its exact scene occurrence once. */ node => sceneNodeKeys.get(node) === selected || occurrenceKey(node) === selected);
    const selectedId = occurrence ? occurrenceKey(occurrence) : undefined;
    const captured = markdownExportPresentation.current;
    const surfaceCurrent = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
    const sessionId = `${actionSurfaceId}:markdown-export:${++graphDialogSerial.current}`;
    const dialog = new MindMapMarkdownModal(plugin.app, {snapshot, sourceScope: root,
      selected: selectedId && snapshot.nodes.some(/** A grouped/section row has no invented subtree export. */ node => node.id === selectedId) ? selectedId : undefined,
      current: /** A changed filter, hierarchy, center, view or document cannot authorize stale output. */ () => surfaceCurrent()
        && markdownExportPresentation.current.scene === captured.scene && markdownExportPresentation.current.matches === captured.matches && markdownExportPresentation.current.areas === captured.areas
        && markdownExportPresentation.current.clusters === captured.clusters && markdownExportPresentation.current.paintSettings === captured.paintSettings && markdownExportPresentation.current.paintLenses === captured.paintLenses,
      closed: /** Release the exact originating canvas's dialog and manager guard. */ () => {graphDialogs.current.delete(dialog);plugin.actionManager.closeSession(sessionId);},
    });
    graphDialogs.current.add(dialog);dialog.open();return {status: "opened", sessionId};
  };
  /** Freeze this exact canvas for the reusable DOM snapshot/raster services, without another graph projection. */
  const openCanvasImage = (context: ActionContext): ActionOutcome => {
    const root = viewport.current;
    if (!root || viewFailed || !scene.nodes.length) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
    clearHoverIntent(true);
    const captured = imageExportPresentation.current, transform = cameraElement.current?.style.transform;
    const surfaceCurrent = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
    const appearance = plugin.captureAppearanceOwner(), document = root.ownerDocument;
    const generation = context.generation;
    const sessionId = `${actionSurfaceId}:image-export:${++graphDialogSerial.current}`;
    const dialog = new CanvasImageExportModal(plugin.app, {sourceScope: root, mobile: Platform.isMobile,
      center: compassCenter.current?.element, name: scene.nodes.find(/** Use the committed framing label instead of the globally active note. */ node => node.role === "center")?.label ?? translate("export.image.filenameStem"),
      current: /** Prepared pixels belong to this mounted canvas/document, independently of later scene refreshes. */ () => Boolean(generation !== undefined && plugin.isActionSurfaceCurrent(actionSurfaceId, generation)
        && viewport.current === root && root.isConnected && root.ownerDocument === document && document.defaultView && !document.defaultView.closed),
      captureCurrent: /** Unfinished capture cannot mix a changed scene, paint, scroll, camera or native theme owner. */ () => {
        const latest = imageExportPresentation.current;
        return surfaceCurrent() && plugin.isAppearanceOwnerCurrent(appearance) && cameraElement.current?.style.transform === transform
          && latest.scene === captured.scene && latest.matches === captured.matches && latest.areas === captured.areas
          && latest.paintSettings === captured.paintSettings && latest.paintLenses === captured.paintLenses && latest.showCrossLinks === captured.showCrossLinks
          && latest.zoneScrollTop === captured.zoneScrollTop && latest.expandedScrollTop === captured.expandedScrollTop;
      },
      closed: /** Release only the source canvas's dialog/session. */ () => {graphDialogs.current.delete(dialog);plugin.actionManager.closeSession(sessionId);},
    });
    graphDialogs.current.add(dialog);dialog.open();return {status: "opened", sessionId};
  };
  /** Pick a specific current connection instead of guessing among multiple evidence-bearing neighbors. */
  const pickConnection = (context: ActionContext, id: "relationship.details" | "relationship.relink" | "relationship.unlink" | "relationship.hide"): ActionOutcome | Promise<ActionOutcome> => {
    if (context.target.kind === "edge") {
      const target = context.target;
      const edge = semanticEdgeForTarget(actionEdges, target.origin.identity, target.target.identity, target.evidenceId);
      if (!edge) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
      return performEdgeAction(context, edge, id);
    }
    const page = graphActionPage(context);
    if (!page) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
    const edges = actionEdges.filter(edge => semanticSceneEdge(edge) && (edge.sourcePath === page.path || edge.targetPath === page.path));
    const items = edges.flatMap(/** Capture endpoint identities now, before the native picker takes focus. */ edge => {
      const source = scene.nodes.find(node => node.page.path === edge.sourcePath)?.page ?? index.get(edge.sourcePath);
      const target = scene.nodes.find(node => node.page.path === edge.targetPath)?.page ?? index.get(edge.targetPath);
      if (!connectionActionAllowed(id, source, target) || !source || !target) return [];
      return [{ value: { origin: actionNodeRef(source), target: actionNodeRef(target), evidenceId: edge.id },
        label: `${scene.nodes.find(node => node.page.path === edge.sourcePath)?.label ?? source.name} → ${scene.nodes.find(node => node.page.path === edge.targetPath)?.label ?? target.name}`,
        detail: `${relationLabel(edge.typeDefinition, edge.relationType === RelationType.DEFINED) ?? translate(EVIDENCE_ROLE_LABEL[edge.role] ?? "role.child")} · ${relationTypeText(edge.relationType, translate)}` }];
    });
    if (!items.length) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
    return ownGraphPicker(items, translate("actions.connectionsPlaceholder"), /** Revalidate captured endpoints through manager and current pair evidence. */ pair => {
      void plugin.actionManager.dispatch({ id, source: "local-menu", surfaceId: actionSurfaceId, target: { kind: "edge", ...pair } });
    });
  };
  /** Open the existing composer with captured endpoints and a surface-owned session lease. */
  const connectFrom = (context: ActionContext): ActionOutcome => {
    if (elastic && !canEditElastic()) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
    const targetRequest = context.target;
    const originRef = targetRequest.kind === "edge" ? targetRequest.origin : targetRequest.kind === "node" ? targetRequest.node : null;
    const targetRef = targetRequest.kind === "edge" ? targetRequest.target : undefined;
    const origin = originRef ? resolveActionPage(index, originRef) : null;
    const target = targetRef ? resolveActionPage(index, targetRef) : undefined;
    if (!origin || origin.isFolder || origin.isTag || targetRef && (!target || target.isFolder || target.isTag || target.path === origin.path)) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
    const sessionId = `${actionSurfaceId}:connect:${++graphDialogSerial.current}`;
    const ownerDocument = viewport.current?.ownerDocument;
    const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
    const generation = context.generation;
    const dialog = plugin.openRelationModal({ hostLeaf, mode: "create", origin, fixedTarget: target ?? undefined, semanticRole: "child",
      invocation: {
        current: /** Detached or locked sources cannot authorize late composer effects. */ () => Boolean(current() && (!elastic || canEditElastic(elastic.documentKey))
          && viewport.current?.ownerDocument === ownerDocument && generation !== undefined && plugin.isActionSurfaceCurrent(actionSurfaceId, generation)),
        focusGraph: /** Explicit continuation focuses only the originating live graph. */ () => viewport.current?.closest<HTMLElement>(".kplex-app")?.focus({ preventScroll: true }),
        onClosed: /** Release exactly this captured composer's callback and manager guard. */ () => { graphDialogs.current.delete(dialog); plugin.actionManager.closeSession(sessionId); },
      },
    });
    graphDialogs.current.add(dialog);
    return { status: "opened", sessionId };
  };
  /** Shared menu and action eligibility for canonical files and non-root native folders. */
  const renameTargetFor = (page: GraphPage | null) => {
    if (!page || page.transient) return null;
    const target = nativeRevealTarget(plugin.app, page);
    if (!target) return null;
    if ("children" in target) return captureFolderRename(plugin.app, target) ? target : null;
    return plugin.app.vault.getFileByPath(target.path) === target ? target : null;
  };
  /** Track native rename lifetime so held or repeated commands cannot stack duplicate dialogs. */
  const renameFrom = (context: ActionContext): ActionOutcome => {
    const target = renameTargetFor(graphActionPage(context));
    if (!target) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
    const sessionId = `${actionSurfaceId}:rename:${++graphDialogSerial.current}`;
    const generation = context.generation;
    const dialog = new RenameNoteModal(plugin, target, {
      current: /** Rename retains its captured native identity and originating view generation. */ () => Boolean(viewport.current?.isConnected && (!viewSession || viewSession.getLifetime() === viewLifetime) && generation !== undefined && plugin.isActionSurfaceCurrent(actionSurfaceId, generation)),
      onClosed: /** Native cancellation and graph teardown retire the same rename session. */ () => { graphDialogs.current.delete(dialog); plugin.actionManager.closeSession(sessionId); },
    });
    graphDialogs.current.add(dialog); dialog.open();
    return { status: "opened", sessionId };
  };
  /** File cards keep their view's established hosting policy. Elastic web guests can open in place. */
  const usesOccurrenceEditor = (node: PositionedNode): boolean => occurrenceEditorCapable && (elastic
    ? supportsVisibleUrlEditor(node.page)
    : (!classic || node.role !== "center") && (viewDefinition.editorHosting !== "attention-and-occurrence" || node.page.path !== activePath));
  /** Preserve an existing attention embed while exposing supported web cards anywhere in the view. */
  const canExpandEditorForNode = (node: PositionedNode, page: GraphPage): boolean =>
    viewDefinition.capabilities.editor === true && (supportsBoundEditor(page)
      || !usesOccurrenceEditor(node) && isEditorOccurrence(node) && !page.transient && Boolean(page.url && urlEmbed(page.url)));
  /** Admit only the captured displayed occurrence with current filter, target and visible-area authority. */
  const editorExpansion = (context: ActionContext): PositionedNode | null => {
    if (!viewDefinition.capabilities.editor || !viewSession || context.target.kind !== "node" || !context.target.occurrenceId) return null;
    const target = context.target, page = graphActionPage(context);
    const node = scene.nodes.find(item => (classic ? sceneNodeKeys.get(item) : occurrenceKey(item)) === target.occurrenceId);
    if (!node || !page) return null;
    if (!canExpandEditorForNode(node, page) || (classic?.editorIdentity(node) ?? node.page.path) !== page.path
      || node.page.file !== page.file || node.page.url !== page.url || !index.isVisiblePage(page)
      || actionNodeRef(page).path !== target.node.path || page.file && page.file.path !== target.node.path || !nodeMatchesCurrentFilter(node)) return null;
    if (classic && classicEditorCounts?.get(classic.editorKey(node, activePath) ?? "") !== 1) return null;
    const area = areaForNode(node);
    if (area && scene.zoneViewports[area] && !zoneDisplayLayouts[area]?.localPositions.has(occurrenceKey(node))) return null;
    // A saved metadata publication can replace a page facade without replacing its native file.
    // Reacquire current facts while retaining this exact displayed occurrence and incarnation.
    return node.page === page ? node : {...node, page};
  };
  editorExpansionCurrent.current = editorExpansion;
  /** Close/resize retain the invocation incarnation instead of inheriting a later editor opened at that occurrence. */
  const capturedEditorId = (context: ActionContext): string | undefined =>
    context.request.id === "editor.collapse" || context.request.id === "editor.resize"
      ? context.request.args?.bindingId ?? context.invocationSnapshot?.editorBindingId : context.invocationSnapshot?.editorBindingId;
  const editorExpandAction: ActionImplementation = {
    availability: context => editorExpansion(context) && !editorSwitch.current && !viewSession?.editors.bindings[0]?.closing
      ? {state: "enabled"} : {state: "disabled", reasonKey: "actions.target-unavailable"},
    execute: /** Save and revalidate before admitting this exact document; maximize only after acceptance. */ async context => {
      const initial = editorExpansion(context), file = initial?.page.file;
      if (!initial || !viewSession || editorSwitch.current) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      const reference = actionNodeRef(initial.page), url = initial.page.url, current = viewSession.capture(), attention = activePath;
      const openOccurrence = usesOccurrenceEditor(initial);
      const targetOccurrence = classic?.editorKey(initial, activePath) ?? occurrenceKey(initial);
      const target = openOccurrence ? occurrenceEditorTarget(initial.page) : null;
      if (openOccurrence && !target) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      const token = {};editorSwitch.current = token;setEditorSwitching(true);
      try {
        const previous = viewSession.editors.bindings[0];
        if (previous && (!target || previous.occurrenceId !== targetOccurrence || previous.target.nodeId !== target.nodeId
          || previous.target.path !== target.path || previous.target.kind !== target.kind || previous.target.fileIdentity !== target.fileIdentity)) {
          const outcome = await closeBoundEditor(previous.id);
          if (outcome.status !== "completed") return outcome;
        } else if (!occurrenceEditorPolicy && centralEditorAvailable && centralEditorPage?.path !== initial.page.path) {
          const native = boundEditorClose.current;
          if (!native) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
          try {await native.close();} catch {
            new Notice(translate("actions.editor-save-failed"));return {status: "failed", reasonKey: "actions.editor-save-failed"};
          }
          if (!current() || editorAttention.current !== attention) return {status: "cancelled"};
          onCentralNodeEditorChange(false);
        }
        // Saving may publish new canonical pages or retire the captured area/filter/view. Reacquire
        // the same occurrence and document through the latest committed shared action boundary.
        if (!current() || editorAttention.current !== attention || editorSwitch.current !== token) return {status: "cancelled"};
        const node = editorExpansionCurrent.current(context);
        if (!node || node.page.file !== file || node.page.url !== url || actionNodeRef(node.page).fileIdentity !== reference.fileIdentity)
          return {status: "unavailable", reasonKey: "actions.target-unavailable"};
        preserveCameraOnNextLayout.current = true;
        const maximize = context.request.id === "editor.expand" ? context.request.args?.maximize : undefined;
        if (!target) {
          if (onActivate(node.page, "destination") === false) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
          onCentralNodeEditorChange(true);
          if (maximize !== undefined) setCentralEditorMaximizedState(maximize);
          return {status: "completed"};
        }
        const result = viewSession.editors.open({viewId: viewDefinition.id, occurrenceId: targetOccurrence,
          target,
          dimensions: {width: Math.max(360, Math.min(720, settings.centerEmbedWidth)), height: Math.max(260, Math.min(460, settings.centerEmbedHeight))},
          mode: settings.centralNodeMarkdownMode});
        if (result.status === "unavailable") return {status: "unavailable", reasonKey: "actions.target-unavailable"};
        if (maximize !== undefined) setCentralEditorMaximizedState(maximize);
        return {status: "completed"};
      } finally {
        if (editorSwitch.current === token) {editorSwitch.current = null;if (viewport.current?.isConnected) setEditorSwitching(false);}
      }
    },
  };
  const editorCollapseAction: ActionImplementation = {
    availability: context => {
      const binding = viewSession?.editors.bindings[0];
      return occurrenceEditorPolicy && binding && !binding.closing && capturedEditorId(context) === binding.id
        ? {state: "enabled"} : {state: "disabled", reasonKey: "actions.target-unavailable"};
    },
    execute: context => {
      const id = capturedEditorId(context);
      return id ? closeBoundEditor(id) : {status: "unavailable", reasonKey: "actions.target-unavailable"};
    },
  };
  /** Exact selected occurrence/canonical pairing precedes a pure state reduction; neither a foreign node nor a missing row grants branch authority. */
  const nextBranchState = (context: ActionContext, kind: PlexBranchAction["kind"]): unknown => {
    if (!viewDefinition.hierarchy || !viewSession || viewSession.definition !== viewDefinition || viewSession.getLifetime() !== viewLifetime
      || viewSession.layoutRoot(nodeId(activePath)) !== sceneScope) return null;
    const prepared = prepareSelectedDefinition(viewSession.state), projection = prepared.projection;
    if (!projection || prepared.failure) return null;
    if (kind === "toggle") {
      if (context.target.kind !== "node") return null;
      const target = context.target, node = scene.nodes.find(row => occurrenceKey(row) === target.occurrenceId);
      if (!node || graphActionPage(context) !== node.page || node.page.path !== target.node.identity) return null;
      return viewDefinition.hierarchy.reduce(viewSession.state, projection, {kind, occurrenceId: occurrenceKey(node)});
    }
    return viewDefinition.hierarchy.reduce(viewSession.state, projection, {kind});
  };
  /** Resolve branch intent against this committed projection; only the existing session may commit guarded folds. */
  const branchAction = (kind: PlexBranchAction["kind"]): ActionImplementation => ({
    availability: /** Pure preflight cannot acquire scopes or remove a live native editor. */ context => {
      const next = nextBranchState(context, kind);
      if (!next || !viewSession) return {state: "disabled", reasonKey: "actions.target-unavailable"};
      return viewSession.editors.bindings.length && !branchPreflight.current(next)
        ? {state: "disabled", reasonKey: "actions.branch-editor-blocked"} : {state: "enabled"};
    },
    execute: /** Recheck actual current branch state and editor admission at accepted execution. */ context => {
      const next = nextBranchState(context, kind);
      if (!next || !viewSession) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      preserveCameraOnNextLayout.current = true;
      const accepted = viewSession.updateState(next);
      if (accepted && kind === "toggle" && context.target.kind === "node") {
        const id = context.target.occurrenceId;
        const node = scene.nodes.find(row => occurrenceKey(row) === id);
        if (node?.branch && !node.branch.expanded) pendingBranchReveal.current = {id: occurrenceKey(node), lifetime: viewLifetime, scope: sceneScope, previousScene: scene, camera: {...camera.current}};
        else pendingBranchReveal.current = null;
      }
      return accepted ? {status: "completed"} : {status: "unavailable", reasonKey: "actions.branch-editor-blocked"};
    },
  });
  /** Open the shared color source editor for the exact owning graph and theme. */
  const chooseCanvasBackground = (): ActionOutcome => {
    const sourceScope = viewport.current;
    if (!sourceScope?.isConnected) return {status: "unavailable", reasonKey: "actions.surface-unavailable"};
    const owner = plugin.captureAppearanceOwner();
    const opening = structuredClone({colorPreferences: plugin.settings.colorPreferences, baseNodeStyle: plugin.settings.baseNodeStyle,
      baseLinkStyle: plugin.settings.baseLinkStyle, backgroundColor: plugin.settings.backgroundColor});
    const sessionId = `${actionSurfaceId}:background:${++graphDialogSerial.current}`;
    /** Stale source previews retain the opening theme without borrowing a later selection. */
    const current = (): Pick<typeof plugin.settings, "colorPreferences" | "baseNodeStyle" | "baseLinkStyle" | "backgroundColor"> => plugin.isAppearanceOwnerCurrent(owner) ? plugin.settings : opening;
    const dialog = new ColorSourceModal(plugin.app, {
      title: translate("actions.canvasBackground"), initial: opening.backgroundColor,
      sourceScope, translate, bindEditor: editor => plugin.bindAppearanceEditor(editor, owner), target: {kind: "canvas"},
      preferences: () => current().colorPreferences, nodeStyle: () => current().baseNodeStyle,
      linkStyle: () => current().baseLinkStyle, background: () => current().backgroundColor,
      subscribeCss: changed => { const ref = plugin.app.workspace.on("css-change", changed); return () => plugin.app.workspace.offref(ref); },
      subscribeColors: changed => subscribeAppearanceSources(listener => plugin.index.subscribePresentation(listener), () => plugin.settings, changed),
      onSave: async color => plugin.updateStyleSettings(draft => {
        if (color && typeof color !== "string" && color.kind === "palette" && !draft.colorPreferences.palette.some(pair => pair.id === color.id)) throw new Error("Named color no longer exists");
        draft.backgroundColor = color; draft.standardStyleDefaults = "native";
      }, owner),
      onClosed: () => {graphDialogs.current.delete(dialog); plugin.actionManager.closeSession(sessionId);},
    });
    graphDialogs.current.add(dialog); dialog.open();
    return {status: "opened", sessionId};
  };
  const graphImplementations: SurfaceActionImplementations = {
    "view.appearance.background": graphAction(chooseCanvasBackground),
    "view.export.breadcrumbs": graphAction(/** Clipboard permission belongs to this invoking action. */ () => onExportBreadcrumbs?.(),
      () => Boolean(onExportBreadcrumbs && hasBreadcrumbs?.())),
    "node.move": graphAction(/** Keep the existing native move dialog and writer. */ context => {
      const target = graphActionPage(context);
      if (!target || target.transient || !nativeRevealTarget(plugin.app, target)?.parent) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
      plugin.openMoveNodeModal(target, hostLeaf, actionSurfaceId, current);
      return {status: "completed"};
    }, context => {
      const target = graphActionPage(context);
      return Boolean(target && !target.transient && nativeRevealTarget(plugin.app, target)?.parent);
    }),
    "branch.toggle": branchAction("toggle"),
    "branches.expand-generation": branchAction("expand-generation"),
    "branches.collapse-generation": branchAction("collapse-generation"),
    "view.root.selected": {
      availability: /** Reroot is explicit and never implicitly closes a native editor. */ context => {
        const page = graphActionPage(context);
        if (!viewDefinition.hierarchy || !viewSession || !page || page.transient) return {state: "disabled", reasonKey: "actions.target-unavailable"};
        return viewSession.editors.bindings.length && page.path !== sceneScope ? {state: "disabled", reasonKey: "actions.root-editor-blocked"} : {state: "enabled"};
      },
      execute: /** The rooted session retires outgoing frontier/camera scope through its existing lifetime. */ context => {
        const page = graphActionPage(context);
        if (!viewDefinition.hierarchy || !viewSession || !page || page.transient) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
        return viewSession.setRoot(nodeId(page.path)) ? {status: "completed"} : {status: "unavailable", reasonKey: "actions.root-editor-blocked"};
      },
    },
    "editor.expand": editorExpandAction,
    "editor.collapse": editorCollapseAction,
    "editor.resize": {
      availability: context => {
        const binding = viewSession?.editors.bindings[0];
        return occurrenceEditorPolicy && binding && !binding.closing && capturedEditorId(context) === binding.id && Boolean(admittedBoundEditor)
          ? {state: "enabled"} : {state: "disabled", reasonKey: "actions.target-unavailable"};
      },
      execute: context => {
        if (context.request.id !== "editor.resize" || !context.request.args || !viewSession) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
        preserveCameraOnNextLayout.current = true;
        return viewSession.editors.resize(context.request.args.bindingId, context.request.args)
          ? {status: "completed"} : {status: "unavailable", reasonKey: "actions.target-unavailable"};
      },
    },
    "selection.center": graphAction(/** Select/reveal the displayed center without changing shared navigation. */ () => selection.select(scene.entryOccurrence ?? keyboardNodes.find(node => node.section === "center")?.id ?? null)),
    "node.activate": graphAction(/** Keyboard activation and explicit centering share accepted navigation/root admission. */ context => {
      const page = graphActionPage(context);
      if (!page) return;
      if (page.transient?.kind === "group") { unfoldGroup(page); return; }
      if (page.transient?.kind === "section") return plugin.openSection(page, hostLeaf);
      if (elastic && page.path === activePath) {
        const root = viewport.current;
        const id = context.target.kind === "node" ? context.target.occurrenceId : undefined;
        const position = id ? renderedNodeMap.get(id) : framingOccurrence();
        if (root && position) applyCamera(current => ({...current, x: root.clientWidth / 2 - position.x * current.scale,
          y: root.clientHeight / 2 - position.y * current.scale}));
      }
      // Saved History/pin/picker targets identify a canonical destination, rather than a
      // displayed branch occurrence. Their root admission must not depend on branch-click policy.
      const savedDestination = context.request.target?.kind === "explicit" && context.target.kind === "node" && !context.target.occurrenceId;
      if (savedDestination || context.request.source === "local-hotkey" || context.request.id === "node.activate" && context.request.args?.intent === "destination") {
        if (viewDefinition.navigation === "rooted" && !viewSession)
          return {status: "unavailable", reasonKey: "actions.target-unavailable"};
        if (context.target.kind === "node" && context.target.occurrenceId) navigationOccurrence.current = {identity: page.path, id: context.target.occurrenceId};
        return onActivate(page, "destination") === false ? {status: "unavailable", reasonKey: "actions.target-unavailable"} : {status: "completed"};
      }
      // Preserve legacy branch activation policy for implicit targets. Displayed occurrences
      // remain distinct from saved destinations and retain their native editor/attention guards.
      if (viewDefinition.hierarchy?.primary === "expand" && context.target.kind === "node" && !context.target.occurrenceId
        && !viewSession?.setRoot(nodeId(page.path))) return {status: "unavailable", reasonKey: "actions.root-editor-blocked"};
      if (context.target.kind === "node" && context.target.occurrenceId) navigationOccurrence.current = { identity: page.path, id: context.target.occurrenceId };
      onActivate(page);
      return;
    }, context => Boolean(graphActionPage(context))),
    "node.assign-category": graphAction(/** Native drop and accessible invocation share the captured property action owner. */ context => {
      const page = graphActionPage(context);if (!page) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      const current = propertyAssignmentLifetime(page);
      const assignmentId = context.request.id === "node.assign-category" ? context.request.args?.assignmentId : undefined;
      if (assignmentId) return openPropertyAssignment(page, assignmentId, current) ? undefined : {status: "unavailable", reasonKey: "actions.target-unavailable"};
      const scope = viewport.current;if (!scope) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      const menu = new Menu();
      for (const assignment of scene.propertyAssignments ?? []) if (plugin.canAssignCanvasProperty(page, assignment))
        menu.addItem(item => item.setTitle(canvasViewText(assignment.label, translate)).setIcon("tag")
          .onClick(() => {if (current()) openPropertyAssignment(page, assignment.id, current);}));
      const bounds = scope.getBoundingClientRect();plugin.showKplexMenuAtPosition(menu, {x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2}, scope.ownerDocument, hostLeaf);
      return undefined;
    }, context => {const page = graphActionPage(context);return !!page && typeof plugin.canAssignCanvasProperty === "function"
      && !!scene.propertyAssignments?.some(assignment => plugin.canAssignCanvasProperty(page, assignment));}),
    "view.property-assignment.undo": graphAction(/** Revert only this canvas's current guarded receipt. */ () => {
      const scope = viewport.current;return scope && plugin.undoCanvasPropertyAssignment(scope) ? undefined : {status: "unavailable", reasonKey: "actions.target-unavailable"};
    }, () => !!viewport.current && typeof plugin.canUndoCanvasPropertyAssignment === "function" && plugin.canUndoCanvasPropertyAssignment(viewport.current)),
    "node.open": graphAction(/** Elastic tabs open in their paired Sidecar independently of attention. */ context => {
      const page = graphActionPage(context);
      if (page?.transient?.kind === "group") { unfoldGroup(page); return; }
      if (page?.transient?.kind === "section") return plugin.openSection(page, hostLeaf);
      if (page?.url && isObsidianUri(page.url)) return onOpen(page);
      if (page?.file && (elastic
        ? surface === "sidepanel" || readObsidianPresentationEnvironment(viewport.current?.ownerDocument.defaultView ?? undefined).device === "phone"
        : page.path === activePath)) return plugin.openFileInMainTab(page.file);
      if (page?.file || page?.url) {
        if (context.target.kind === "node" && context.target.occurrenceId) navigationOccurrence.current = { identity: page.path, id: context.target.occurrenceId };
        return onOpenInSidecar(page);
      }
      if (page && context.request.id === "node.open" && context.request.args?.chooseFolder) {
        return plugin.openPage(page, viewport.current?.ownerDocument, { chooseFolder: true, preserveCenter: context.request.args.preserveCenter === true, hostLeaf });
      }
      if (page) return onOpen(page);
      return;
    }, /** Captured sections, central files and explicit folder prompts remain usable without a Sidecar destination. */ context => {
      const page = graphActionPage(context);
      const folderPrompt = context.request.id === "node.open" && context.request.args?.chooseFolder
        && page && !page.file && !page.url && !page.isFolder && !page.isTag && !page.transient;
      return Boolean(page && (canOpenNode(page) || folderPrompt));
    }),
    "node.edit": graphAction(/** Explicit editing opens this accepted file through existing host policy. */ context => {
      const page = graphActionPage(context); if (page?.file) return onOpen(page);
    }, context => Boolean(graphActionPage(context)?.file)),
    "node.rename": graphAction(renameFrom, context => Boolean(renameTargetFor(graphActionPage(context)))),
    "node.show-properties": graphAction(context => {const page = graphActionPage(context);if (page) return plugin.showNodeProperties(page, hostLeaf);return;}, context => {const page = graphActionPage(context);return !!page && plugin.canShowNodeProperties(page);}),
    "node.add-properties": graphAction(context => {
      const page = graphActionPage(context);if (!page?.file) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      const sessionId = `${actionSurfaceId}:note-properties:${++graphDialogSerial.current}`;
      const dialog = plugin.openNoteTypeReview(page.file, () => {if (dialog) graphDialogs.current.delete(dialog);plugin.actionManager.closeSession(sessionId);}, hostLeaf);
      if (!dialog) return {status: "unavailable", reasonKey: "actions.target-unavailable"};graphDialogs.current.add(dialog);return {status: "opened", sessionId};
    }, context => {const page = graphActionPage(context);return !!page && plugin.canInitializeNodeProperties(page);}),
    "node.note-type": graphAction(/** Delegate document-property editing to its established host modal. */ context => {
      const page = graphActionPage(context); if (!page) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
      const sessionId = `${actionSurfaceId}:note-type:${++graphDialogSerial.current}`;
      const dialog = plugin.openNoteTypeModal(page, /** Closing or unmounting retires exactly the modal's original guard. */ () => {
        if (dialog) graphDialogs.current.delete(dialog); plugin.actionManager.closeSession(sessionId);
      });
      if (!dialog) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
      graphDialogs.current.add(dialog); return { status: "opened", sessionId };
    }, context => { const page = graphActionPage(context); return page?.file?.extension === "md" && !page.transient; }),
    "node.delete": graphAction(/** Delete requires explicit/selected target and keeps the host's confirmation semantics. */ context => {
      const page = graphActionPage(context); if (page) return plugin.deleteNode(page, hostLeaf, page.path === activePath);
      return;
    }, context => {
      const page = graphActionPage(context);
      if (page?.isFolder) return context.request.source === "context-menu" && !page.transient && page.path !== "folder:/" && Boolean(nativeRevealTarget(plugin.app, page)?.parent);
      return Boolean(page && !page.transient && !page.isTag && !page.url && (!page.file || page.file.extension === "md"));
    }),
    "node.copy-link": graphAction(/** Start the native clipboard write in this gesture; destination formatting belongs to paste. */ context => {
      const page = graphActionPage(context); if (!page) return;
      const root = viewport.current; if (!root) return;
      const document = root.ownerDocument;
      return plugin.nodeLinkClipboard?.copy(page, document, /** Graph navigation does not retire a copy, but teardown or migration does. */ () =>
        viewport.current === root && root.isConnected && root.ownerDocument === document && (!viewSession || viewSession.getLifetime() === viewLifetime), clipboardOwner);
    }, /** Only current supported targets and a real clipboard writer can expose Copy. */ context => {
      const page = graphActionPage(context), document = viewport.current?.ownerDocument;
      return Boolean(page && document && plugin.nodeLinkClipboard?.canCopy(page, document));
    }),
    "node.context-menu": graphAction(/** Anchor keyboard menus to the exact selected occurrence, retaining native Escape/click-outside behavior. */ context => {
      const page = graphActionPage(context); if (!page) return;
      const occurrence = context.target.kind === "node" ? context.target.occurrenceId : undefined;
      let node = scene.nodes.find(candidate => occurrence ? sceneNodeKeys.get(candidate) === occurrence : candidate.page.path === page.path);
      if (!node) {
        for (const cluster of expandedClusters) {
          const child = cluster.children.find(candidate => occurrence ? candidate.key === occurrence : candidate.relation.page.path === page.path);
          if (child) { node = { ...cluster.parent, page: child.relation.page, role: "child", label: child.label, style: child.style,
            relationType: child.relation.relationType, typeDefinition: child.relation.typeDefinition, linkDirection: child.relation.linkDirection,
            x: cluster.left + child.localX, y: cluster.top + child.localY - cluster.scrollTop, width: child.width, height: child.height }; break; }
        }
      }
      if (!node) return;
      const element = Array.from(viewport.current?.querySelectorAll<HTMLElement>("[data-kplex-keyboard-id]") ?? []).find(candidate => candidate.dataset.kplexKeyboardId === (occurrence ?? sceneNodeKeys.get(node)));
      const elasticOnly = context.request.id === "node.context-menu" && context.request.args?.elasticOnly === true;
      if (elasticOnly) {
        const anchor = element?.querySelector("[data-kplex-spatial-actions]")?.getBoundingClientRect();
        if (elastic && anchor) showNodeContextMenuAt(node, anchor.left, anchor.bottom, occurrence, true);
        return;
      }
      const rect = element?.getBoundingClientRect() ?? viewport.current?.getBoundingClientRect();
      if (rect) showNodeContextMenuAt(node, rect.left + rect.width / 2, rect.top + rect.height / 2, occurrence);
    }, context => Boolean(graphActionPage(context))),
    "sections.toggle": graphAction(/** Reuse the declared central document's existing outline owner. */ () => toggleCentralSections(), () => viewDefinition.capabilities.sections === true && canExpandCentralSections(sectionDocumentPage, sectionDocument ?? "") && !sectionEditorAvailable),
    "sections.fold-all": graphAction(/** Fold only this center's current section projection. */ () => updateSectionFolds(() => new Set()), () => viewDefinition.capabilities.sections === true && Boolean(sectionExpansion)),
    "sections.unfold-all": graphAction(/** Expand only actual current sections with children. */ () => updateSectionFolds(() => new Set(sectionExpansion?.sections.filter(section => section.childIds.length).map(section => section.id))), () => viewDefinition.capabilities.sections === true && Boolean(sectionExpansion)),
    "view.zoom-in": graphAction(/** Keep existing platform clamp and zoom increment. */ () => zoomFromCenter(Math.min(Platform.isIosApp ? IOS_MAX_ZOOM : MAX_ZOOM, camera.current.scale * 1.15))),
    "view.zoom-out": graphAction(/** Keep existing minimum and zoom decrement. */ () => zoomFromCenter(Math.max(.3, camera.current.scale / 1.15))),
    "view.fit": graphAction(/** Reuse the camera owner's current displayed-scene fitting policy. */ () => fit()),
    "view.layout-controls": graphAction(/** Existing sliders retain native arrows and Tab protocols after disclosure. */ () => setLayoutControlsOpen(value => !value)),
    "nodes.open": {
      availability: /** Only currently displayed occurrences participate; no graph search runs while checking. */ () => keyboardNodes.length ? { state: "enabled" } : { state: "disabled", reasonKey: "actions.target-unavailable" },
      execute: /** Native picker Enter selects/reveals; Mod+Enter activates only its captured, still-displayed occurrence. */ () => {
        const items = keyboardNodes.flatMap(/** Capture each finite displayed occurrence's identity at launch. */ node => {
          const page = scene.nodes.find(candidate => sceneNodeKeys.get(candidate) === node.id)?.page ?? index.get(node.path);
          return page ? [{ value: { node, ref: actionNodeRef(page) }, label: node.label, detail: node.path }] : [];
        });
        return ownGraphPicker(items, translate("actions.nodesPlaceholder"), ({ node, ref }, event) => {
          if (!selection.select(node.id)) return;
          viewport.current?.closest<HTMLElement>(".kplex-app")?.focus({ preventScroll: true });
          if (event.ctrlKey || event.metaKey) void plugin.actionManager.dispatch({ id: "node.activate", source: "local-menu", surfaceId: actionSurfaceId,
            target: { kind: "explicit", node: ref, occurrenceId: node.id } });
        });
      },
    },
    "relationship.connect": graphAction(connectFrom, context => {
      if (context.target.kind === "edge") return (!context.target.evidenceId || Boolean(semanticEdgeForTarget(actionEdges, context.target.origin.identity, context.target.target.identity, context.target.evidenceId))) && context.target.origin.kind !== "folder" && context.target.origin.kind !== "tag" && context.target.target.kind !== "folder" && context.target.target.kind !== "tag";
      const page = graphActionPage(context); return Boolean(page && !page.isFolder && !page.isTag && !page.transient);
    }),
    "relationship.connect-visible": graphAction(/** Freeze the origin while arrows choose a target without changing center. */ context => {
      const page = graphActionPage(context); if (!page) return { status: "unavailable", reasonKey: "actions.target-unavailable" };
      keyboardConnectRef.current = actionNodeRef(page); setKeyboardConnect(keyboardConnectRef.current);
      viewport.current?.closest<HTMLElement>(".kplex-app")?.focus({ preventScroll: true });
      return { status: "opened", sessionId: visibleConnectSession };
    }, context => { const page = graphActionPage(context); return Boolean(page && !page.isFolder && !page.isTag && !page.transient); }),
  };
  for (const [id, direction] of [["node.daily.link-previous", "previous"], ["node.daily.link-next", "next"]] as const) {
    graphImplementations[id] = graphAction(/** Only an accepted action searches for another daily note. */ async context => {
      const target = graphActionPage(context);
      if (!target || target.transient || !plugin.dailyNoteGapDirections(target).includes(direction)) return {status: "unavailable", reasonKey: "actions.target-unavailable"};
      const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
      try {await plugin.openDailyNoteGapLink(target, direction, hostLeaf, actionSurfaceId, current);}
      catch (error) {
        console.error("K-Plex daily note gap lookup failed", error);
        new Notice(translate("daily.lookupFailed"));
        return {status: "failed", reasonKey: "daily.lookupFailed"};
      }
      return {status: "completed"};
    }, context => {
      const target = graphActionPage(context);
      return Boolean(target && !target.transient && plugin.dailyNoteGapDirections(target).includes(direction));
    });
  }
  if (occurrenceEditorPolicy) graphImplementations["view.center-editor.toggle"] = {
    availability: context => {
      if (context.invocationSnapshot?.editorBindingId) return editorCollapseAction.availability(context);
      const selected = context.invocationSnapshot?.selected;
      return selected ? editorExpandAction.availability({...context, target: {kind: "node", node: selected.node, occurrenceId: selected.occurrenceId}})
        : {state: "disabled", reasonKey: "actions.target-unavailable"};
    },
    execute: context => {
      if (context.invocationSnapshot?.editorBindingId) return editorCollapseAction.execute(context);
      const selected = context.invocationSnapshot?.selected;
      return selected ? editorExpandAction.execute({...context, target: {kind: "node", node: selected.node, occurrenceId: selected.occurrenceId}})
        : {status: "unavailable", reasonKey: "actions.target-unavailable"};
    },
  };
  for (const direction of ACTION_DIRECTIONS) {
    graphImplementations[`selection.move.${direction}`] = graphAction(/** Spatial selection consumes the existing finite displayed projection. */ () => selection.move(direction, false));
    graphImplementations[`selection.section.${direction}`] = graphAction(/** Explicit modifier jumps retain established section policy. */ () => selection.move(direction, true));
    graphImplementations[`view.pan.${direction}`] = graphAction(/** Move the existing camera by a viewport-space step; never move semantic nodes. */ () => applyCamera(camera => ({ ...camera,
      x: camera.x + (direction === "left" ? 80 : direction === "right" ? -80 : 0),
      y: camera.y + (direction === "up" ? 80 : direction === "down" ? -80 : 0) })));
  }
  for (const id of ["section.toggle-level", "section.fold-descendants", "section.unfold-descendants"] as const) {
    graphImplementations[id] = graphAction(/** Section intents share the menu/pointer expansion owner. */ context => {
      const page = graphActionPage(context); if (page) applySectionAction(page, id);
    }, context => viewDefinition.capabilities.sections === true && graphActionPage(context)?.transient?.kind === "section");
  }
  const toggleBranch = graphImplementations["branch.toggle"];
  /** Resolve the exact rendered card and its current cached disclosure for either action. */
  const spatialFrontierTarget = (context: ActionContext, page = graphActionPage(context)) => {
    if (!elastic || context.target.kind !== "node") return;
    const id = context.target.occurrenceId;
    if (!page) return;
    const node = scene.nodes.find(/** Never rebind an explicit occurrence to another card. */ candidate =>
      (!id || occurrenceKey(candidate) === id) && candidate.page.path === page.path && candidate.page.file === page.file);
    const disclosure = node && spatialDisclosures.get(occurrenceKey(node));
    return node && disclosure ? {node, disclosure} : undefined;
  };
  graphImplementations["node.elastic.explore-more"] = graphAction(/** Only an accepted action can grow the exploration. */ context => {
    const target = spatialFrontierTarget(context);
    if (target?.disclosure.hasMore) toggleSpatialFrontier(target.node, undefined, true);
  }, /** Stale or unavailable cached candidates never advertise a working shortcut. */ context =>
    Boolean(canEditElastic(elastic?.documentKey) && spatialFrontierTarget(context)?.disclosure.hasMore));
  /** One fold command composes declared branch and Markdown-section owners; unsupported notes
   * remain unavailable, and none of these controls acquires navigation or editor authority. */
  const foldOwner = (context: ActionContext): ActionImplementation | undefined => {
    const page = graphActionPage(context);
    const role = context.request.id === "branch.toggle" ? context.request.args?.role : undefined;
    if (elastic && page && context.target.kind === "node") {
      const target = spatialFrontierTarget(context, page);
      if (!target || !(target.disclosure.canExpand || target.disclosure.expanded)) return;
      return graphAction(() => toggleSpatialFrontier(target.node, role), () => canEditElastic(elastic.documentKey));
    }
    if (role) return;
    if (page?.transient?.kind === "section") return graphImplementations["section.toggle-level"];
    if (viewDefinition.hierarchy) return toggleBranch;
    return page?.path === sectionDocument && !page.transient ? graphImplementations["sections.toggle"] : undefined;
  };
  graphImplementations["branch.toggle"] = {
    availability: context => foldOwner(context)?.availability(context) ?? {state: "disabled", reasonKey: "actions.target-unavailable"},
    execute: context => foldOwner(context)?.execute(context) ?? {status: "unavailable", reasonKey: "actions.target-unavailable"},
  };
  for (const id of ["relationship.details", "relationship.relink", "relationship.unlink", "relationship.hide"] as const) {
    graphImplementations[id] = {
      availability: /** Structural actions use the same endpoint capability as menus and execution, without source acquisition. */ context => {
        if (id !== "relationship.details" && elastic && !canEditElastic()) return {state: "disabled", reasonKey: "actions.target-unavailable"};
        if (context.target.kind === "edge") return Boolean(semanticEdgeForTarget(actionEdges, context.target.origin.identity, context.target.target.identity, context.target.evidenceId))
          && connectionActionAllowed(id, resolveActionPage(index, context.target.origin) ?? undefined, resolveActionPage(index, context.target.target) ?? undefined)
          ? { state: "enabled" } : { state: "disabled", reasonKey: "actions.target-unavailable" };
        const page = graphActionPage(context);
        return page && actionEdges.some(/** Only actually writable incident connections belong in the action picker. */ edge => semanticSceneEdge(edge) && (edge.sourcePath === page.path || edge.targetPath === page.path) && connectionActionAllowed(id, index.get(edge.sourcePath), index.get(edge.targetPath)))
          ? { state: "enabled" } : { state: "disabled", reasonKey: "actions.target-unavailable" };
      },
      execute: /** A picker exposes every displayed incident edge; selected edge actions use current evidence. */ context =>
        id !== "relationship.details" && elastic && !canEditElastic() ? {status: "unavailable", reasonKey: "actions.target-unavailable"} : pickConnection(context, id),
    };
  }
  for (const [id, destination] of [["node.open.focus-tab", "focus-tab"], ["node.open.new-tab", "new-tab"], ["node.open.split", "split"], ["node.open.window", "window"], ["node.open.browser", "browser"], ["node.open.web-viewer", "web-viewer"], ["node.open.system", "system"], ["node.open.navigation", "navigation"]] as const) {
    graphImplementations[id] = graphAction(/** Open the exact accepted file/URL using existing device-aware destinations. */ context => {
      const page = graphActionPage(context); if (!page) return;
      if (destination === "browser" && page.url) return plugin.openUrlInBrowser(page.url, viewport.current?.ownerDocument);
      if (destination === "web-viewer" && page.url) return plugin.openUrlInWebViewer(page.url);
      if (destination === "system" || destination === "navigation") {
        const target = nativeRevealTarget(plugin.app, page);
        if (target) return revealFile(plugin.app, target, destination,
          readObsidianPresentationEnvironment(viewport.current?.ownerDocument.defaultView ?? undefined));
        return;
      }
      if (!page.file) return;
      if (destination === "focus-tab") return plugin.focusOpenFileTab(page.file);
      if (destination === "new-tab") return plugin.openFileInNewTab(page.file);
      if (destination === "split") return plugin.openFileInAdjacentPane(page.file, hostLeaf);
      if (destination === "window") return plugin.openFileInPopout(page.file);
    }, context => {
      const page = graphActionPage(context);
      if (destination === "browser") return Boolean(page?.url && !isObsidianUri(page.url));
      if (destination === "web-viewer") return Boolean(page?.url) && plugin.canOpenUrlInWebViewer(page?.url ?? undefined);
      if (destination === "system" || destination === "navigation") {
        if (!page || !nativeRevealTarget(plugin.app, page)) return false;
        const reveal = fileRevealMenuState(plugin.app, readObsidianPresentationEnvironment(viewport.current?.ownerDocument.defaultView ?? undefined));
        return destination === "system" ? reveal.systemLabel !== null : reveal.navigation;
      }
      if (!page?.file) return false;
      const state = plugin.getFileOpenMenuState(page.file);
      return destination === "focus-tab" ? state.focusOpenTab : destination === "new-tab" || destination === "split" && state.adjacentPane || destination === "window" && state.popoutWindow;
    });
  }
  graphImplementations["view.export.image"] = graphAction(openCanvasImage,
    /** Export admission is local presentation state, never a source request. */ () => !viewFailed && scene.nodes.length > 0 && Boolean(viewport.current?.isConnected));
  graphImplementations["view.export.markdown"] = graphAction(openMindMapMarkdown,
    /** Export availability reads only the committed local scene; it never prepares hierarchy scopes. */ () => !viewFailed && scene.nodes.length > 0 && Boolean(viewport.current?.isConnected));
  actionPorts.current = {
    implementations: viewFailed ? Object.fromEntries(Object.keys(graphImplementations).map(id => [id, id === "editor.collapse" || id === "view.root.selected" || id === "view.center-editor.toggle" && occurrenceEditorPolicy && boundEditorBinding ? graphImplementations[id as ActionId] : {
      availability: () => ({state: "disabled" as const, reasonKey: "actions.target-unavailable"}),
      execute: () => ({status: "unavailable" as const, reasonKey: "actions.target-unavailable"}),
    }])) : graphImplementations,
    readEditorBindingId: () => viewSession?.editors.bindings[0]?.id,
    openSavedNodeMenu: /** Saved rows share the graph's ordinary context actions without borrowing another card occurrence. */ (page, x, y) => showNodeContextMenuAt(page, x, y),
    beginSavedGateDrag,
    canEditAreas: /** Read live admitted capability instead of inferring it from a view ID or a global setting. */ () => !viewFailed && hasEditableAreas,
    preparePresentationChange: /** Preserve the existing manual/restored camera owner across view configuration and state changes. */ () => {
      sceneMotion.cancelAll(); preserveCameraOnNextLayout.current = true;
    },
    prepareEditorTransition: prepareEditorNavigation,
    hasPendingEditorTransition: hasPendingEditorNavigation,
    completeEditorTransition: completeEditorNavigation,
    prepareNavigation, readWanderScene, highlightWander, clearWander,
    navigateWander: /** Accept only an exact still-displayed destination through the shared App activation path. */ destination => {
      const page = resolveWanderDestination(destination);
      if (!page || !readWanderScene().ready) return false;
      onWanderActivate(page); return true;
    },
    prepareDisplayResize: /** Keep exact zoom/pan across toolbar/overlay resizing, including viewport-dependent central editors. */ () => {
      displayResizePending.current = true; displayResizeLayout.current = true; preserveCameraOnNextLayout.current = true;
    },
    clearSelection: /** Pointer graph gestures retire typing and highlighting without affecting native controls. */ () => { typeSelection.clear(); selection.select(null); },
    normalMode: !viewFailed && !areaSettingsMode && !connectDrag && !nodeDrag && !resizingArea && !relationshipUpdating,
    readCenterOccurrence: /** Creation may edit only the unique current attention occurrence; rooted/repeated/transitioning scenes cannot guess. */ () => {
      if (pathChangedThisRender || viewFailed || sceneTransitioning) return null;
      const candidates = scene.nodes.filter(/** Exclude neighbors and historical rooted occurrences. */ node => node.page.path === activePath);
      if (candidates.length !== 1) return null;
      const node = candidates[0], occurrenceId = classic ? sceneNodeKeys.get(node) : occurrenceKey(node);
      return occurrenceId ? {node: actionNodeRef(node.page), occurrenceId} : null;
    },
    readSelected: /** Validate exact selected occurrence against this render before exposing its semantic reference. */ () => {
      const selected = selection.readSelected(); if (!selected) return null;
      const page = scene.nodes.find(node => sceneNodeKeys.get(node) === selected.id)?.page ?? index.get(selected.path);
      return page ? { node: actionNodeRef(page), occurrenceId: selected.id } : null;
    },
    handleSessionKey: /** Visible connection protocol takes priority; otherwise unclaimed typing selects displayed occurrences only. */ (event, matchedAction) => {
      if (!canEditCanvas()) return false;
      const origin = keyboardConnectRef.current;
      if (!origin) {
        // Default Backspace history gestures yield to an active query. Explicit customized
        // Backspace actions retain their saved intent, as do all matched printable shortcuts.
        const editsQuery = typeSelection.readQuery() && event.key === "Backspace" && (!matchedAction
          || (matchedAction === "history.back" || matchedAction === "history.forward")
          && !Object.prototype.hasOwnProperty.call(plugin.settings.actionPreferences.localBindings, matchedAction));
        if (matchedAction && !editsQuery && event.key !== "Escape" && event.key !== "Tab") return false;
        return typeSelection.handleKey(event);
      }
      if (event.key !== "Escape" && event.key !== "Enter" && matchedAction !== "search.focus") return false;
      acceptPlexKeyEvent(event);
      if (event.repeat) return true;
      if (event.key === "Escape") {
        keyboardConnectRef.current = null; setKeyboardConnect(null); plugin.actionManager.closeSession(visibleConnectSession); return true;
      }
      const selected = selection.readSelected();
      const target = selected ? scene.nodes.find(node => sceneNodeKeys.get(node) === selected.id)?.page ?? index.get(selected.path) : null;
      if (matchedAction !== "search.focus" && event.key === "Enter" && (!target || target.path === origin.path || target.isFolder || target.isTag || target.transient)) return true;
      keyboardConnectRef.current = null; setKeyboardConnect(null); plugin.actionManager.closeSession(visibleConnectSession);
      void plugin.actionManager.dispatch({ id: "relationship.connect", source: "internal", surfaceId: actionSurfaceId,
        target: matchedAction === "search.focus" ? { kind: "explicit", node: origin } : { kind: "edge", origin, target: target ? actionNodeRef(target) : origin } });
      return true;
    },
  };

  useLayoutEffect(/** Retire the outgoing scene synchronously while keeping the native shell/editor/Sidecar alive. */ () => {
    if (!viewSession) return;
    const sameDocument = !elastic || retainedSpatialDocument.current === null || retainedSpatialDocument.current === elastic.documentKey;
    if (elastic) retainedSpatialDocument.current = elastic.documentKey;
    const restored = sameDocument ? viewSession.readTransient(viewDefinition.id, nodeId(activePath)) : undefined;
    if (restored) {
      const root = viewport.current;
      const camera = root ? restoredViewportCamera(restored.camera, restored.viewport, {width: root.clientWidth, height: root.clientHeight}) : restored.camera;
      preserveCameraOnNextLayout.current = true; suppressAutoFitUntil.current = Date.now() + 2500; applyCamera(camera);
      setUnfoldedGroups({center: sceneScope, keys: new Set(restored.unfolded)});
      if (restored.selected) selection.select(restored.selected);
    } else selection.select(null);
    return viewSession.own(() => {
      flushAreaSize();
      const resize = areaResizeDrag.current;
      areaResizeDrag.current = null;
      if (resize?.changed) persistAreaSize(resize.zone, resize.axis);
      viewSession.retainTransient(viewDefinition.id, {attention: nodeId(recoveryCenter.current), scope: nodeId(elastic ? recoveryCenter.current : sceneScope), camera: centralEditorRestoreCamera.current ?? camera.current,
        viewport: previousCameraViewport.current ?? undefined,
        selected: outgoingViewState.current.selected()?.id ?? null,
        unfolded: outgoingViewState.current.groups.center === sceneScope ? [...outgoingViewState.current.groups.keys] : [],
        sections: {expanded: outgoingViewState.current.sectionExpanded, unfolded: [...outgoingViewState.current.expandedSectionIds]}});
      optimisticCommitToken.current++;
      setOptimisticRelink(null); setRelationshipUpdating(false);
      setSectionExpanded(false); setSectionExpansion(null); setExpandedSectionIds(new Set());
      setNodeDrag(null); setConnectDrag(null); setExternalDropZone(null);setPropertyDropArea(null);
      setSceneTransitioning(false); previousNodeRects.current.clear(); incomingCenter.current = null;
      cancelTouchLongPress(); cancelPendingGateLongPress(); clearEdgeTooltip();
      sceneMotion.cancelAll(); clearHoverIntent(true);
      const root = viewport.current;
      for (const pointerId of touchPointers.current.keys()) {
        try { if (root?.hasPointerCapture(pointerId)) root.releasePointerCapture(pointerId); } catch { /* already retired native pointer */ }
      }
      touchPointers.current.clear(); pinchGesture.current = null; panDrag.current = null;
      root?.classList.remove("is-touch-gesturing", "is-pinch-gesturing");
      for (const dialog of [...graphDialogs.current]) {if (dialog instanceof ColorSourceModal) dialog.retire();else dialog.close();} graphDialogs.current.clear();
      keyboardConnectRef.current = null; setKeyboardConnect(null); plugin.actionManager.closeSession(visibleConnectSession);
      if (cameraFrame.current !== null) (cameraFrameWindow.current ?? window).cancelAnimationFrame(cameraFrame.current);
      cameraFrame.current = null; cameraFrameWindow.current = null;
      if (sceneTransitionTimer.current !== null) (sceneTransitionTimerWindow.current ?? window).clearTimeout(sceneTransitionTimer.current);
      sceneTransitionTimer.current = null; sceneTransitionTimerWindow.current = null;
      finishNodeLinkDrag(plugin.app, nativeNodeDrag.current); nativeNodeDrag.current = null;
    });
  }, [viewSession, viewLifetime, elastic?.documentKey ?? sceneScope]);

  const connectionStateFor = (node: PositionedNode): ConnectionDragState => {
    if (!connectDrag) return "normal";
    if (node.page.path === connectDrag.originPath) return "origin";
    if (elastic && (connectDrag.localText || node.canvasText)) return "candidate";
    return connectBlockedPaths.has(node.page.path) ? "blocked" : "candidate";
  };

  const persistentPageFor = (page: GraphPage): GraphPage | null => {
    const actualPath = page.transient?.actualPath ?? (page.transient?.kind === "section" ? page.transient.sourcePath : page.path);
    return index.get(actualPath) ?? elastic?.page?.(actualPath) ?? null;
  };

  const spatialDisclosures = useMemo(/** Disclosure is presented by the existing node control and has no hierarchy authority. */ () => new Map(
    (scene.projection?.occurrences ?? []).flatMap(row => row.disclosure ? [[row.id, row.disclosure] as const] : [])), [scene.projection]);
  const [disclosureMotion] = useState(() => new ElementMotion());
  const previousDisclosures = useRef<{visibility: string; predicate: typeof predicate; lenses: typeof lenses; rows: typeof spatialDisclosures} | undefined>(undefined);
  useLayoutEffect(/** A new document starts with no filter transition or pending emphasis. */ () => () => {
    previousDisclosures.current = undefined;
    disclosureMotion.cancelAll();
  }, [elastic?.documentKey, viewLifetime, disclosureMotion]);
  useLayoutEffect(/** Filter feedback is confined to the newly available controls already painted in this viewport. */ () => {
    if (!elastic?.documentKey) return;
    const previous = previousDisclosures.current;
    previousDisclosures.current = {visibility: contentVisibility, predicate, lenses, rows: spatialDisclosures};
    if (!previous || (previous.visibility === contentVisibility && previous.predicate === predicate && previous.lenses === lenses)) return;
    const root = viewport.current;
    if (!root || root.ownerDocument.defaultView?.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.querySelectorAll<HTMLElement>(".is-more-disclosure:enabled .kplex-branch-disclosure-symbol").forEach(symbol => {
      const card = symbol.closest<HTMLElement>("[data-kplex-spatial-id]")?.dataset.kplexSpatialId;
      if (card === undefined || previous.rows.get(card)?.hasMore) return;
      disclosureMotion.play(symbol, [
        {boxShadow: "0 0 0 0 transparent"},
        {boxShadow: "0 0 0 4px var(--interactive-accent)", offset: 0.18},
        {boxShadow: "0 0 0 0 transparent"},
      ], {duration: 1500, easing: "ease-out"});
    });
  }, [elastic?.documentKey, contentVisibility, predicate, lenses, spatialDisclosures, disclosureMotion]);

  /** Shared pointer, keyboard, and native menus address the exact captured frontier. */
  const toggleSpatialFrontier = (node: PositionedNode, role?: Role, loadMore = false): void => {
    if (!elastic || !canEditElastic(elastic.documentKey) || !canPresentElasticMember(node.page.path)) return;
    preserveCameraOnNextLayout.current = true;
    elastic.toggle(occurrenceKey(node), role, {loadMore, prepareAttentionRemoval: () => selectionPreflight.current(),
      accepts: /** An explicitly requested expansion can finish after the active filters change. */ page => currentElasticVisibility.current(page)});
  };

  /** Recognize explicit in-place placeholder creation without changing ordinary file modifiers. */
  const isPlaceholderFolderGesture = (page: GraphPage, event: MouseEvent<HTMLDivElement>): boolean =>
    Boolean(Keymap.isModEvent(event.nativeEvent)) && !page.file && !page.url && !page.isFolder && !page.isTag && !page.transient;

  /** Alt/Option alone explicitly centers a node; Mod remains the placeholder-creation gesture. */
  const isCenterNodeGesture = (event: MouseEvent<HTMLDivElement>): boolean => event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey;

  /** The definition chooses primary branch toggling or activation. Shared branch guards refuse folds that would remove a live editor; root and attention remain unchanged. */
  const activateOccurrence = (page: GraphPage, occurrenceId: string | undefined, primary: boolean): void => {
    if (elastic && page.file && !index.get(page.path)) {
      runNodeAction("node.activate", page, occurrenceId, "destination");
      return;
    }
    if (primary && viewDefinition.hierarchy?.primary === "center") {
      runNodeAction("node.activate", page, occurrenceId, "destination");return;
    }
    if (primary && viewDefinition.hierarchy?.primary === "expand" && occurrenceId) {
      const node = scene.nodes.find(value => occurrenceKey(value) === occurrenceId);
      if (node?.branch?.reference) {
        if (node.page !== page || viewSession && (viewSession.definition !== viewDefinition || viewSession.getLifetime() !== viewLifetime
          || viewSession.layoutRoot(nodeId(activePath)) !== sceneScope)) return;
        const earlier = hierarchyReferenceAncestor(scene.nodes.map(row => ({id: occurrenceKey(row), canonical: row.page.path,
          parent: row.branch?.parent, reference: row.branch?.reference})), occurrenceId, viewDefinition.hierarchy.maximumDepth);
        selection.select(earlier ?? occurrenceId);
        new Notice(translate("mindmap.cycleReference"), 5000);
        return;
      }
      selection.select(occurrenceId);
      if (node?.branch && (node.branch.canExpand || node.branch.expanded)) runNodeAction("branch.toggle", page, occurrenceId);
      return;
    }
    if (!primary || viewDefinition.hierarchy?.primary !== "activate-editor" || !occurrenceId || !page.file || !supportsBoundEditor(page)) {
      runNodeAction("node.activate", page, occurrenceId); return;
    }
    const current = viewSession?.capture() ?? (() => true), reference = actionNodeRef(page);
    void plugin.actionManager.dispatch({id: "node.activate", source: "context-menu", surfaceId: actionSurfaceId,
      target: {kind: "explicit", node: reference, occurrenceId}}).then(/** A retired view or rejected activation cannot authorize a late editor at a reused occurrence ID. */ outcome => {
      if (!current() || outcome.status !== "completed") return;
      return plugin.actionManager.dispatch({id: "editor.expand", source: "context-menu", surfaceId: actionSurfaceId,
        target: {kind: "explicit", node: reference, occurrenceId}}).then(/** Capacity and stale-native admission retain the existing buffer and explain refusal. */ result => {
          if (current() && result.status === "unavailable") new Notice(translateActionText(translate, result.reasonKey));
        });
    });
  };

  /** Materialize a modified placeholder in place; ordinary clicks retain normal navigation. */
  const activateNode = (page: GraphPage, occurrenceId?: string, event?: MouseEvent<HTMLDivElement>): void => {
    if (event && toggleGroup(occurrenceId, event)) return;
    if (event && !event.shiftKey && Date.now() >= Math.max(suppressActivateUntil.current, suppressSyntheticClickUntil.current)) clearGroup();
    if (page.transient?.kind === "group") {
      if (Date.now() >= Math.max(suppressActivateUntil.current, suppressSyntheticClickUntil.current)) unfoldGroup(page);
      return;
    }
    if (page.transient?.kind === "section") return;
    const target = persistentPageFor(page);
    if (!target || Date.now() < Math.max(suppressActivateUntil.current, suppressSyntheticClickUntil.current)) return;
    if (event && isPlaceholderFolderGesture(page, event)) {
      event.preventDefault();
      if (event.detail > 1) return;
      void plugin.actionManager.dispatch({ id: "node.open", source: "context-menu", surfaceId: actionSurfaceId,
        target: { kind: "explicit", node: actionNodeRef(target) }, args: { chooseFolder: true, preserveCenter: true } });
      return;
    }
    if (event && isCenterNodeGesture(event)) {
      event.preventDefault();
      if (event.detail > 1) return;
      runNodeAction("node.activate", target, occurrenceId, "destination");
      return;
    }
    activateOccurrence(target, occurrenceId, !event || !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey));
  };

  /** Open through mouse double-click unless a completed touch pair already performed the same action. */
  const openNode = (page: GraphPage): void => {
    if (Date.now() < suppressNativeDoubleClickUntil.current) return;
    if (page.transient?.kind === "group") { unfoldGroup(page); return; }
    if (page.transient?.kind === "section") {
      runNodeAction("node.open", page);
      return;
    }
    const target = persistentPageFor(page);
    if (target) runNodeAction("node.open", target);
  };

  /** Show the captured card's Canvas actions directly or in the full native node menu. */
  const showNodeContextMenuAt = (target: PositionedNode | GraphPage, clientX: number, clientY: number, occurrenceId?: string, elasticOnly = false): void => {
    touchDoubleTap.current.reset();
    const node = "page" in target ? target : undefined;
    const page = "page" in target ? target.page : target;
    const persistent = persistentPageFor(page);
    const isMarkdown = Boolean(persistent?.file?.extension === "md");
    const canExpand = viewDefinition.capabilities.sections === true && canExpandCentralSections(persistent, sectionDocument ?? "");
    const menu = new Menu();
    const menuCurrent = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
    const capturedPage = actionNodeRef(page);
    const capturedPersistent = persistent ? actionNodeRef(persistent) : null;
    const capturedNativeTarget = persistent ? nativeRevealTarget(plugin.app, persistent) : null;
    const capturedFolderPath = persistent?.isFolder ? capturedNativeTarget?.path : null;
    const capturedRenameTarget = page.transient?.kind === "section" ? null : renameTargetFor(persistent);
    const capturedRenamePath = capturedRenameTarget?.path;
    const tagPath = persistent && !page.transient ? graphTagValue(persistent) : null;
    const tag = plugin.canRenameTags?.() && canEditCanvas() && (!elastic || canEditElastic()) ? tagPath : null;
    /** Preserve menu-launch native identity even when a canonical graph page mutates while open. */
    const runCapturedNodeAction = (id: ActionId, target: GraphPage, role?: RelationshipRole): void => {
      if ((id === "node.copy-link" || id === "node.open" && page.transient?.kind === "section") && !menuCurrent()) return;
      const reference = target === page ? capturedPage : capturedPersistent;
      if (!reference) return;
      if (id === "node.rename" && (!menuCurrent() || !capturedRenameTarget || capturedRenameTarget.path !== capturedRenamePath
        || renameTargetFor(persistent) !== capturedRenameTarget)) return;
      if (capturedFolderPath && (id === "node.open.system" || id === "node.open.navigation")
        && nativeRevealTarget(plugin.app, {file: null, isFolder: true, path: `folder:${capturedFolderPath}`}) !== capturedNativeTarget) return;
      if (id === "node.delete" && capturedFolderPath && (!menuCurrent() || capturedNativeTarget?.path !== capturedFolderPath
        || nativeRevealTarget(plugin.app, target) !== capturedNativeTarget)) return;
      const request = {source: "context-menu", surfaceId: actionSurfaceId,
        target: {kind: "explicit", node: reference, occurrenceId: occurrenceId ?? (node && sceneNodeKeys.get(node))} } as const;
      void plugin.actionManager.dispatch(id === "branch.toggle" && role ? {...request, id, args: {role}} : {...request, id});
    };

    const menuDocument = viewport.current?.ownerDocument ?? document;
    /** A new canvas keeps the exact clicked note regardless of the current view. */
    const appendNewElastic = (hostMenu: Menu): void => {
      if (persistent && !page.transient) hostMenu.addItem(item => item.setTitle(translate("actions.node.new-elastic")).setIcon("waypoints")
        .onClick(() => {if (menuCurrent()) runCapturedNodeAction("node.new-elastic", persistent);}));
    };

    /** Both the quick button and the ordinary context submenu share these action dispatches. */
    const appendElasticActions = (submenu: Menu): void => {
      if (!elastic || !node) return;
      const id = occurrenceKey(node);
      const current = () => menuCurrent() && canEditElastic(elastic.documentKey);
      const disclosure = spatialDisclosures.get(id);
      appendNewElastic(submenu);
      if (disclosure && (disclosure.canExpand || disclosure.expanded)) {
        submenu.addItem(item => item.setTitle(disclosure.expanded ? elastic.labels.collapse : elastic.labels.expand)
          .setIcon(disclosure.expanded ? "minus" : "plus").setDisabled(elastic.readOnly).onClick(() => {if (current()) runCapturedNodeAction("branch.toggle", page);}));
        if (disclosure.expanded && disclosure.hasMore) submenu.addItem(item => item.setTitle(translate("actions.node.elastic.explore-more"))
          .setIcon("list-plus").setDisabled(elastic.readOnly).onClick(() => {if (current()) runCapturedNodeAction("node.elastic.explore-more", page);}));
        if (!elastic.readOnly && disclosure.canExpand) addNativeSubmenu(submenu, elastic.labels.expandRole, "git-branch", roles => {
          for (const role of ["parent", "child", "left", "right", "previous", "next"] as const)
            roles.addItem(item => item.setTitle(translate(EVIDENCE_ROLE_LABEL[role])).onClick(() => {if (current()) runCapturedNodeAction("branch.toggle", page, role);}));
        });
      }
      elastic.nodeMenu?.(submenu, node, () => menuCurrent() && currentElastic.current?.documentKey === elastic.documentKey);
    };
    if (elasticOnly) {
      appendElasticActions(menu);
      plugin.showKplexMenuAtPosition(menu, {x: clientX, y: clientY}, menuDocument, hostLeaf);
      return;
    }

    if (graphViewMenu) {
      appendGraphViewMenus(menu, translate, graphViewMenu, collectAutoLensCatalog(), menuCurrent, Boolean(elastic));
      menu.addSeparator();
    }
    const selectedKey = occurrenceId ?? (node && sceneNodeKeys.get(node));
    if (selectedKey && selectableOccurrences.has(selectedKey) && !page.transient) {
      const relationSets = relatedSelection(selectedKey);
      const origin = actionNodeRef(page);
      const select = (role?: Role): void => {
        const live = activeGroup.current;
        const latestPage = live.selectableOccurrences.get(selectedKey)?.page;
        const currentPage = resolveActionPage(index, origin);
        if (!menuCurrent() || live.scope !== groupScope || !latestPage || !currentPage || currentPage.path !== latestPage.path) return;
        const latest = currentRelatedSelection.current(selectedKey);
        const keys = role ? latest.get(role) : new Set([...latest.values()].flatMap(set => [...set]));
        if (keys?.size) setGroupSelection(previous => ({
          scope: groupScope, keys: new Set([...(previous.scope === groupScope ? previous.keys : []), ...keys]),
        }));
      };
      addNativeSubmenu(menu, translate("selection.select"), "list-checks", submenu => {
        for (const [role, label] of GROUP_SELECTION_ROLES) {
          submenu.addItem(item => item.setTitle(translate(label)).setDisabled(!relationSets.has(role)).onClick(() => select(role)));
        }
        submenu.addSeparator();
        submenu.addItem(item => item.setTitle(translate("selection.allRelations")).setDisabled(!relationSets.size).onClick(() => select()));
      });
    }
    const appearance = plugin.captureAppearanceOwner();
    const relation: Neighbour | null = !node || node.role === "center" ? null : {page, role: node.role, relationType: node.relationType ?? RelationType.DEFINED,
      typeDefinition: node.typeDefinition, linkDirection: node.linkDirection ?? null};
    const sources = nodeStyleLayers(page, relation, node?.role ?? "center", paintSettings).flatMap(layer => layer.sources);
    if (node && predicateCenter) sources.push(...graphLensStyleSources(predicateEngine, index, paintLenses, {page, label: node.label, center: predicateCenter,
      edge: node.role === "center" ? undefined : {role: node.role, relationType: node.relationType, definition: node.typeDefinition, linkDirection: node.linkDirection,
        sourcePath: node.semanticSourceId ?? predicateCenter.path, targetPath: page.path}}, "node")
      .map(lens => ({kind: "lens" as const, id: lens.id, name: lens.name})));
    addElementStyleMenu(menu, sources, translate, () => menuCurrent() && plugin.isAppearanceOwnerCurrent(appearance),
      source => openElementStyleSource(source, page.path),
      tagPath && !exactTagStyleKey(plugin.settings.tagNodeStyles, tagPath) ? () => {
        const scope = viewport.current, currentTag = index.get(page.path);
        if (scope && currentTag && graphTagValue(currentTag) === tagPath) plugin.openTagStyleEditor(tagPath, scope, page.path);
      } : undefined);
    if (page.transient?.kind === "group") {
      menu.addItem(item => item.setTitle(translate("groups.unfold", { name: page.name, count: page.transient?.groupMembers?.length ?? 0 }))
        .setIcon("ungroup").onClick(() => { unfoldGroup(page); }));
      plugin.showKplexMenuAtPosition(menu, {x: clientX, y: clientY}, menuDocument, hostLeaf);
      return;
    }
    menu.addItem(/** Start/resume from the current center, independent of the clicked node. */ item => item
      .setTitle(translate("wander.fromCenter")).setIcon("shuffle")
      .onClick(/** All native entry points dispatch the same surface-owned action. */ () => void plugin.actionManager.dispatch({ id: "view.wander.start", source: "context-menu", surfaceId: actionSurfaceId })));
    menu.addSeparator();
    if (plugin.nodeLinkClipboard) addNodeLinkCopyMenu(menu, plugin.nodeLinkClipboard, page, menuDocument, translate,
      () => menuCurrent() && (!page.isTag || index.getVaultSearchPage(capturedPage.path)?.isTag === true), clipboardOwner,
      node ? () => runCapturedNodeAction("node.copy-link", page) : undefined);
    const canvasFile = persistent?.file?.extension?.toLowerCase() === "canvas" ? persistent.file : undefined;
    if (persistent && canvasFile) menu.addItem(item => item.setTitle(translate("actions.node.open-exploration")).setIcon("waypoints")
      .onClick(() => {if (menuCurrent()) runCapturedNodeAction("node.open-exploration", persistent);}));
    if (elastic && node) {
      addNativeSubmenu(menu, translate("elastic.view"), "waypoints", appendElasticActions);
    } else appendNewElastic(menu);

    if (persistent && typeof plugin.canAssignCanvasProperty === "function"
      && scene.propertyAssignments?.some(assignment => plugin.canAssignCanvasProperty(persistent, assignment)))
      menu.addItem(item => item.setTitle(translate("actions.node.assign-category")).setIcon("tag")
        .onClick(() => runCapturedNodeAction("node.assign-category", persistent)));
    if (viewport.current && typeof plugin.canUndoCanvasPropertyAssignment === "function" && plugin.canUndoCanvasPropertyAssignment(viewport.current))
      menu.addItem(item => item.setTitle(translate("actions.view.property-assignment.undo")).setIcon("undo-2")
        .onClick(() => void plugin.actionManager.dispatch({id: "view.property-assignment.undo", source: "context-menu", surfaceId: actionSurfaceId})));

    if (viewDefinition.hierarchy && persistent) {
      if (node?.branch?.canExpand) menu.addItem(/** Branch disclosure is independent of native editor expansion. */ item => item
        .setTitle(translate(node.branch?.expanded ? "mindmap.collapseBranch" : "mindmap.expandBranch")).setIcon(node.branch?.expanded ? "minus" : "plus")
        .onClick(/** The manager rechecks the exact captured occurrence and native editor guard. */ () => runCapturedNodeAction("branch.toggle", persistent)));
      menu.addItem(/** Explicit root choice keeps ordinary activation and Sidecar ownership separate. */ item => item
        .setTitle(translate("actions.view.root.selected")).setIcon("git-fork")
        .onClick(/** Native confirmation cannot borrow a new menu target. */ () => runCapturedNodeAction("view.root.selected", persistent)));
      menu.addSeparator();
    }

    if (persistent && capturedNativeTarget?.parent && !page.transient) menu.addItem(/** Physical files and folders share the catalog's native move action. */ item => item
      .setTitle(translate("moveNode.move")).setIcon("folder-input").onClick(/** Retain this menu's exact surface and native target. */ () => {
        if (menuCurrent() && nativeRevealTarget(plugin.app, persistent) === capturedNativeTarget) runCapturedNodeAction("node.move", persistent);
      }));

    const persistentFile = persistent?.file;
    const revealState = fileRevealMenuState(plugin.app,
      readObsidianPresentationEnvironment(viewport.current?.ownerDocument.defaultView ?? undefined));
    if (persistent && capturedNativeTarget && page.transient?.kind !== "section"
      && (persistentFile || revealState.systemLabel || revealState.navigation)) {
      const openState = persistentFile ? plugin.getFileOpenMenuState(persistentFile)
        : {focusOpenTab: false, adjacentPane: false, popoutWindow: false};
      addNativeSubmenu(menu, translate("graph.openMenu"), "external-link",
        /** Populate platform-supported destinations without replacing the owning context menu. */
        (openMenu) => {
        if (openState.focusOpenTab) {
          openMenu.addItem(/** Configure the existing-file action without creating a duplicate tab. */ (item) => item
            .setTitle(translate("graph.focusOpenTab"))
            .setIcon("scan-eye")
            .onClick(/** Reveal the selected file through native workspace focus. */ () => runCapturedNodeAction("node.open.focus-tab", persistent)));
        }
        if (persistentFile) openMenu.addItem(/** Configure an independent file tab on every form factor. */ (item) => item
          .setTitle(translate("graph.openNewTab"))
          .setIcon("file-plus-2")
          .onClick(/** Create a tab through the host instead of changing the graph center. */ () => runCapturedNodeAction("node.open.new-tab", persistent)));
        if (openState.adjacentPane) {
          openMenu.addItem(/** Configure a split destination anchored to this graph and its companion. */ (item) => item
            .setTitle(translate("graph.openAdjacentPane"))
            .setIcon("panel-right-open")
            .onClick(/** Preserve this Plex/Sidecar pair while opening the file outside it. */ () => runCapturedNodeAction("node.open.split", persistent)));
        }
        if (openState.popoutWindow) {
          openMenu.addItem(/** Configure the desktop-only native window destination. */ (item) => item
            .setTitle(translate("graph.openPopoutWindow"))
            .setIcon("external-link")
            .onClick(/** Delegate window creation and unavailable-host feedback. */ () => runCapturedNodeAction("node.open.window", persistent)));
        }
        const systemLabel = revealState.systemLabel;
        if (systemLabel) openMenu.addItem(/** Use the platform's file-manager caption and the same captured node. */ item => item
          .setTitle(translate(systemLabel)).setIcon("folder-open")
          .onClick(/** Reveal the physical file through Obsidian's desktop action. */ () => runCapturedNodeAction("node.open.system", persistent)));
        if (revealState.navigation) openMenu.addItem(/** Files owns sidebar expansion, focus and highlighting. */ item => item
          .setTitle(translate("actions.node.open.navigation")).setIcon("folder-tree")
          .onClick(/** Shared dispatch rechecks the enabled core plugin before revealing. */ () => runCapturedNodeAction("node.open.navigation", persistent)));
      });
      menu.addSeparator();
    }

    if (persistent?.url && page.transient?.kind !== "section") {
      if (isObsidianUri(persistent.url)) menu.addItem(/** Protocol actions require explicit Open and never use a web guest or Sidecar. */ item => item
        .setTitle(translate("graph.openMenu")).setIcon("external-link").onClick(() => runCapturedNodeAction("node.open", persistent)));
      else addNativeSubmenu(menu, translate("graph.openMenu"), "external-link", (openMenu) => {
        openMenu.addItem((item) => item
          .setTitle(translate("graph.openBrowser"))
          .setIcon("globe")
          .onClick(() => runCapturedNodeAction("node.open.browser", persistent)));
        if (plugin.canOpenUrlInWebViewer(persistent.url ?? undefined)) {
          openMenu.addItem((item) => item
            .setTitle(translate("graph.openWebViewer"))
            .setIcon("panel-top-open")
            .onClick(() => runCapturedNodeAction("node.open.web-viewer", persistent)));
        }
      });
      menu.addSeparator();
    }

    if (persistent && !persistent.isFolder && !persistent.isTag && !persistent.url && page.transient?.kind !== "section") {
      menu.addItem((item) => item
        .setTitle(translate("graph.addNote"))
        .setIcon("file-plus-2")
        .onClick(() => runCapturedNodeAction("relationship.create-selected.child", persistent)));
    }

    if (isMarkdown && persistent && page.transient?.kind !== "section") {
      for (const direction of plugin.dailyNoteGapDirections(persistent)) menu.addItem(/** Every registered layout uses this same captured node context menu. */ item => item
        .setTitle(translate(direction === "previous" ? "daily.linkPrevious" : "daily.linkNext")).setIcon(direction === "previous" ? "calendar-arrow-up" : "calendar-arrow-down")
        .onClick(/** Candidate discovery and composition share the accepted target with configurable shortcuts. */ () => {
          if (menuCurrent()) runCapturedNodeAction(direction === "previous" ? "node.daily.link-previous" : "node.daily.link-next", persistent);
        }));
      menu.addItem((item) => item
        .setTitle(translate("graph.setNoteType"))
        .setIcon("tags")
        .onClick(() => runCapturedNodeAction("node.note-type", persistent)));
      if (plugin.canShowNodeProperties(persistent)) menu.addItem(item => item.setTitle(translate("actions.node.show-properties")).setIcon("info")
        .onClick(() => runCapturedNodeAction("node.show-properties", persistent)));
      if (plugin.canInitializeNodeProperties(persistent)) menu.addItem(item => item.setTitle(translate("actions.node.add-properties")).setIcon("list-plus")
        .onClick(() => runCapturedNodeAction("node.add-properties", persistent)));
    }

    if (persistent && capturedRenameTarget) {
      menu.addItem((item) => item
        .setTitle(translate("children" in capturedRenameTarget ? "graph.renameFolder" : "graph.renameNote"))
        .setIcon("pencil-line")
        .onClick(() => runCapturedNodeAction("node.rename", persistent)));
    }
    if (tag && persistent) {
      const editable = captureCanvasMutation();
      const current = (): boolean => editable() && (!elastic || canEditElastic(elastic.documentKey)) && menuCurrent() && index.get(persistent.path) === persistent;
      menu.addItem(item => item.setTitle(translate("tagRename.rename")).setIcon("pencil-line")
        .onClick(() => {plugin.openTagRename(tag, null, current);}));
      if (tag.includes("/")) menu.addItem(item => item.setTitle(translate("tagRename.moveToRoot")).setIcon("arrow-up-to-line")
        .onClick(() => {plugin.openTagMoveToRoot(persistent, current);}));
    }

    if (persistent && page.transient?.kind !== "section") {
      const pinned = canvasFile ? plugin.isElasticCanvasPinned(persistent.path) : plugin.isPinned(persistent.path);
      menu.addItem((item) => item
        .setTitle(translate(canvasFile ? pinned ? "elastic.unpinCanvas" : "elastic.pinCanvas" : pinned ? "graph.unpinNote" : "graph.pinNote"))
        .setIcon(pinned ? "pin-off" : "pin")
        .onClick(() => runCapturedNodeAction("pin.toggle", persistent)));
    }

    if (persistent && !persistent.isTag && !persistent.url && page.transient?.kind !== "section" &&
        (persistent.isFolder ? capturedFolderPath && capturedFolderPath !== "/" && capturedNativeTarget?.parent : !persistent.file || persistent.file.extension === "md")) {
      menu.addSeparator();
      menu.addItem((item) => item
        .setTitle(translate(persistent.isFolder ? "graph.deleteFolder" : persistent.file ? "graph.deleteNote" : "graph.deletePlaceholder"))
        .setIcon("trash-2")
        .onClick(() => runCapturedNodeAction("node.delete", persistent)));
    }

    if (isMarkdown && persistent && !page.transient && canExpand && !sectionEditorAvailable) {
      menu.addSeparator();
      menu.addItem((item) => item
        .setTitle(translate(sectionExpanded ? "graph.collapseSections" : "graph.expandSections"))
        .setIcon(sectionExpanded ? "fold-vertical" : "unfold-vertical")
        .onClick(() => runCapturedNodeAction("sections.toggle", persistent)));
      if (sectionExpanded && sectionExpansion) {
        menu.addItem((item) => item
          .setTitle(translate("graph.foldAllSections"))
          .setIcon("list-tree")
          .onClick(() => runCapturedNodeAction("sections.fold-all", persistent)));
        menu.addItem((item) => item
          .setTitle(translate("graph.unfoldAllSections"))
          .setIcon("list-tree")
          .onClick(() => runCapturedNodeAction("sections.unfold-all", persistent)));
      }
    }

    if (page.transient?.kind === "section") {
      const section = sectionExpansion?.sections.find((candidate) => candidate.id === page.transient?.sectionId);
      menu.addItem((item) => item
        .setTitle(translate("graph.openSection"))
        .setIcon("heading")
        .onClick(() => runCapturedNodeAction("node.open", page)));
      if (section?.childIds.length) {
        menu.addSeparator();
        for (const [id, label, icon] of [
          ["section.toggle-level", expandedSectionIds.has(section.id) ? "graph.foldOneLevel" : "graph.unfoldOneLevel", expandedSectionIds.has(section.id) ? "square-minus" : "square-plus"],
          ["section.fold-descendants", "graph.foldAllDescendants", "fold-vertical"],
          ["section.unfold-descendants", "graph.unfoldAllDescendants", "unfold-vertical"],
        ] as const) menu.addItem(/** Native menus invoke the same current-section policy as local actions. */ item => item
          .setTitle(translate(label)).setIcon(icon).onClick(() => runCapturedNodeAction(id, page)));
      }
    }

    const doc = viewport.current?.ownerDocument ?? document;
    plugin.showKplexMenuAtPosition(menu, { x: clientX, y: clientY }, doc, hostLeaf);
  };

  /** Route node context gestures through the shared host-destination/action policy. */
  const showNodeContextMenu = (node: PositionedNode, event: MouseEvent<HTMLDivElement>): void => {
    if (Date.now() < suppressActivateUntil.current) return;
    showNodeContextMenuAt(node, event.clientX, event.clientY);
  };

  /** Preserve native appearance ownership and exact source identities while reusing existing editors. */
  const openElementStyleSource = (source: ElementStyleSource, previewPath?: string): void => {
    const scope = viewport.current;if (!scope?.isConnected) return;
    if (source.kind === "lens") {
      const lens = plugin.settings.graphLenses.find(lens => lens.id === source.id);
      if (lens?.enabled && lens.mode === "style") onEditStyleLens?.(source.id);
    } else plugin.openElementStyleSource(source, scope, previewPath);
  };

  /** Details and the connector menu use the same painted source/lens identities. */
  const connectionStyleSources = (edge: PositionedEdge): ElementStyleSource[] => {
    const target = scene.nodes.find(node => node.page.path === edge.targetPath)?.page ?? index.get(edge.targetPath);
    const styledTarget = renderedNodeMap.get(edgeOccurrence(edge, "target")) ?? scene.nodes.find(node => node.page.path === target?.path);
    const styledOrigin = renderedNodeMap.get(edgeOccurrence(edge, "source"))?.page;
    const sources = linkStyleLayers({typeDefinition: edge.typeDefinition, relationType: edge.relationType}, paintSettings, styledOrigin, styledTarget?.page).flatMap(layer => layer.sources);
    if (styledTarget && predicateCenter) sources.push(...graphLensStyleSources(predicateEngine, index, paintLenses, {page: styledTarget.page, label: styledTarget.label, center: predicateCenter,
      edge: {role: edge.role, relationType: edge.relationType, definition: edge.typeDefinition, linkDirection: edge.direction,
        sourcePath: edge.explanationSourcePath ?? edge.sourcePath, targetPath: edge.explanationTargetPath ?? edge.targetPath}}, "edge")
      .map(lens => ({kind: "lens" as const, id: lens.id, name: lens.name})));
    return sources;
  };

  /** Reacquire the current projected edge after a child editor updates a still-mounted inspector. */
  const openConnectionAppearanceMenu = (sourcePath: string, targetPath: string, invoker: HTMLButtonElement, ownerCurrent: () => boolean, edgeId: string): void => {
    const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
    if (!ownerCurrent() || !current() || !invoker.isConnected) return;
    const matches = (candidate: PositionedEdge): boolean => semanticSceneEdge(candidate)
      && ((candidate.explanationSourcePath ?? candidate.sourcePath) === sourcePath && (candidate.explanationTargetPath ?? candidate.targetPath) === targetPath
        || (candidate.explanationSourcePath ?? candidate.sourcePath) === targetPath && (candidate.explanationTargetPath ?? candidate.targetPath) === sourcePath);
    const edge = scene.edges.find(candidate => candidate.id === edgeId && matches(candidate)) ?? scene.edges.find(matches);
    if (!edge) {new Notice(translateActionText(translate, "actions.target-unavailable")); return;}
    const menu = new Menu(), appearance = plugin.captureAppearanceOwner();
    addElementStyleActions(menu, connectionStyleSources(edge), translate,
      () => ownerCurrent() && current() && plugin.isAppearanceOwnerCurrent(appearance), style => openElementStyleSource(style));
    const bounds = invoker.getBoundingClientRect();
    plugin.showKplexMenuAtPosition(menu, {x: bounds.left, y: bounds.bottom}, invoker.ownerDocument, hostLeaf);
  };
  useLayoutEffect(/** A retained inspector uses only a committed scene, never an abandoned React render. */ () => {
    if (!neighborhood) return;
    connectionAppearance.current = openConnectionAppearanceMenu;
    return () => {if (connectionAppearance.current === openConnectionAppearanceMenu) connectionAppearance.current = null;};
  });

  const textPortDocument = elastic?.documentKey;
  const connectedTextPorts = useMemo(() => {
    const ports = new Map<string, Set<GateSide>>();
    if (!textPortDocument) return ports;
    const textPaths = new Set(scene.nodes.flatMap(node => node.canvasText ? [node.page.path] : []));
    if (!textPaths.size) return ports;
    for (const edge of visibleEdges) {
      const gates = gatesForEdge(edge);
      for (const [path, gate] of [[edge.sourcePath, gates.source], [edge.targetPath, gates.target]] as const) {
        if (!textPaths.has(path)) continue;
        const set = ports.get(path) ?? new Set<GateSide>();
        set.add(gate);
        ports.set(path, set);
      }
    }
    return ports;
  }, [textPortDocument, scene.nodes, visibleEdges]);

  const tipEnvironment = readObsidianPresentationEnvironment(viewport.current?.ownerDocument.defaultView ?? undefined);
  const preferences = plugin.settings.actionPreferences;
  const tipBindings = useMemo(/** Resolve conflicts only when the saved chords or platform change. */ () =>
    compileActionBindings(preferences, tipEnvironment.keyConvention), [preferences, tipEnvironment.keyConvention]);
  if (!neighborhood) return <div className="kplex-empty">{translate("graph.selectNote")}</div>;

  /** Show connection actions; absent Hidden configuration opens explicit setup rather than disabling the action. */
  const showEdgeContextMenuAt = async (edge: PositionedEdge, clientX: number, clientY: number): Promise<void> => {
    if (!semanticSceneEdge(edge)) {
      if (!elastic?.edgeMenu) return;
      const menu = new Menu(), doc = viewport.current?.ownerDocument;
      if (!doc) return;
      const captured = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
      elastic.edgeMenu(menu, edge, () => captured() && canEditElastic(elastic.documentKey));
      plugin.showKplexMenuAtPosition(menu, {x: clientX, y: clientY}, doc, hostLeaf);
      return;
    }
    touchDoubleTap.current.reset();
    const group = scene.nodes.find(node => (node.page.path === edge.sourcePath || node.page.path === edge.targetPath) && node.page.transient?.kind === "group");
    if (group) { showNodeContextMenuAt(group, clientX, clientY); return; }
    const menu = new Menu();
    const origin = scene.nodes.find(node => node.page.path === edge.sourcePath)?.page ?? index.get(edge.sourcePath);
    const target = scene.nodes.find(node => node.page.path === edge.targetPath)?.page ?? index.get(edge.targetPath);
    if (!origin || !target) return;
    const current = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
    let source: Awaited<ReturnType<typeof plugin.singleRelationshipSourceLocation>> = null;
    try {source = await plugin.singleRelationshipSourceLocation(edge.explanationSourcePath ?? edge.sourcePath, edge.explanationTargetPath ?? edge.targetPath, current);} catch { /* Keep ordinary connection actions when provenance cannot be read. */ }
    if (!current()) return;
    const appearance = plugin.captureAppearanceOwner(), sources = connectionStyleSources(edge);
    addElementStyleMenu(menu, sources, translate, () => current() && plugin.isAppearanceOwnerCurrent(appearance), style => openElementStyleSource(style));
    if (source?.current()) menu.addItem(/** Click rechecks current provenance rather than retaining an old line. */ item => item.setTitle(translate("explain.goToSource")).setIcon("locate-fixed")
      .onClick(() => void plugin.actionManager.dispatch({id: "relationship.details", args: {directSource: true}, source: "context-menu", surfaceId: actionSurfaceId,
        target: {kind: "edge", origin: actionNodeRef(origin), target: actionNodeRef(target), evidenceId: edge.id}})));
    const membership = tagMembershipPair(origin, target);
    if (membership && canEditCanvas() && (!elastic || canEditElastic())) {
      const toNoteType = !isNoteTypeTagConnection(origin, target);
      const canEdit = captureCanvasMutation();
      const surfaceCurrent = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId));
      const current = () => canEdit() && surfaceCurrent();
      menu.addItem(item => item.setTitle(translate(toNoteType ? "tagAssignment.toNoteType" : "tagAssignment.toTag")).setIcon(toNoteType ? "file-type" : "tags")
        .onClick(() => {if (current()) plugin.changeTagAssignment(membership.note, membership.tag, toNoteType, current);}));
    }
    const canChange = connectionActionAllowed("relationship.relink", origin, target)
      && plugin.captureConnectionOntologyChange(edge.explanationSourcePath ?? edge.sourcePath, edge.explanationTargetPath ?? edge.targetPath);
    const canDefine = !canChange && canDefineConnection(origin, target, edge.relationType);
    if ((!elastic || canEditElastic()) && (canChange || canDefine)) {
      menu.addItem(/** Reacquire exact property approval on activation instead of trusting menu-time evidence. */ item => item
        .setTitle(translate(canDefine ? "explain.specifyOntology" : "actions.relationship.relink")).setIcon(canDefine ? "plus" : "replace").onClick(() => void plugin.actionManager.dispatch({
          id: "relationship.relink", source: "context-menu", surfaceId: actionSurfaceId,
          target: {kind: "edge", origin: actionNodeRef(origin), target: actionNodeRef(target), evidenceId: edge.id},
        })));
    }
    for (const [id, key, icon] of [["relationship.details", "graph.connectionDetails", "list-tree"], ["relationship.unlink", "graph.unlinkConnection", "unlink"], ["relationship.hide", "hide.title", "eye-off"]] as const) {
      if (!connectionActionAllowed(id, origin, target) || id !== "relationship.details" && elastic && !canEditElastic()) continue;
      menu.addItem(/** Capture exact endpoints while native menus own arrow/Enter/Escape protocol. */ item => item
        .setTitle(translate(key)).setIcon(icon).onClick(() => void plugin.actionManager.dispatch({ id, source: "context-menu", surfaceId: actionSurfaceId,
          target: { kind: "edge", origin: actionNodeRef(origin), target: actionNodeRef(target), evidenceId: edge.id } })));
    }
    if (elastic?.edgeMenu) elastic.edgeMenu(menu, edge, () => current() && canEditElastic(elastic.documentKey));
    const doc = viewport.current?.ownerDocument ?? document;
    plugin.showKplexMenuAtPosition(menu, { x: clientX, y: clientY }, doc, hostLeaf);
  };

  /**
   * Capture the actual rendered DOM occurrence before handing its payload to Obsidian. The one
   * existing canvas owner/lifetime and exact canonical source fence removal authority. Descendant
   * strips without one admitted primary scene edge remain copy-only, with their own displayed key.
   */
  const beginNativeNodeDrag = (page: GraphPage, role: Role | "center", label: string, event: DragEvent<HTMLDivElement>): void => {
    const owner = viewport.current, element = event.currentTarget, id = element.dataset.kplexKeyboardId;
    if (!owner || !canEditCanvas()) { event.preventDefault(); return; }
    clearHoverIntent(true);
    const selected = id && groupKeys.has(id) ? [...groupKeys].flatMap(key => {
      const occurrence = selectableOccurrences.get(key);
      return occurrence ? [{key, node: actionNodeRef(occurrence.page), folder: graphFolder(plugin.app, occurrence.page)}] : [];
    }) : [];
    if (selected.length > 1) {
      const current = captureCanvasMutation(), document = owner.ownerDocument;
      releaseGroupDrag.current?.();
      releaseGroupDrag.current = startCanvasGroupDrag(plugin.app, event.nativeEvent, () => {
        const live = activeGroup.current;
        if (!owner.isConnected || !owner.contains(element) || owner.ownerDocument !== document || !current() || live.scope !== groupScope) return null;
        const pages: GraphPage[] = [];
        for (const {key, node, folder} of selected) {
          const currentPage = resolveActionPage({get: path => index.get(path) ?? currentElastic.current?.page?.(path) ?? undefined}, node);
          if (!currentPage || currentPage.path !== live.selectableOccurrences.get(key)?.page.path || !live.groupKeys.has(key)
            || currentPage.isFolder && (!folder || graphFolder(plugin.app, currentPage) !== folder)) return null;
          pages.push(currentPage);
        }
        return pages;
      });
      if (!releaseGroupDrag.current) event.preventDefault();
      return;
    }
    const candidates = scene.nodes.filter(node => sceneNodeKeys.get(node) === id && node.page === page && node.role === role);
    const currentView = viewSession?.capture() ?? (() => true);
    const currentSurface = captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false});
    const reference = actionNodeRef(page), document = element.ownerDocument;
    const selector = id ? `[data-kplex-keyboard-id="${CSS.escape(id)}"]` : "";
    let source: NodeLinkDragSource | null = null;
    source = startNodeLinkDrag(plugin.app, page, event.nativeEvent, owner, role, label, navigationNode()?.page.file?.path ?? "", id ? {id,
      relationship: !elastic && candidates.length === 1 ? nativeDragRelationship(candidates[0], false) : undefined,
      current: /** A retired gesture, filtered/removed row, migrated document or replaced native file cannot regain source authority. */ () => Boolean(source && nativeNodeDrag.current === source
        && currentView() && currentSurface() && element.isConnected && owner.contains(element) && element.ownerDocument === document
        && element.dataset.kplexKeyboardId === id && owner.querySelectorAll(selector).length === 1
        && (resolveActionPage(index, reference) === page || elastic && currentElastic.current?.documentKey === elastic.documentKey
          && page.file && elastic.page?.(reference.identity)?.file === page.file)
        && page.path === reference.identity && page.path === reference.path
        && (!page.file || plugin.app.vault.getFileByPath(page.file.path) === page.file))} : undefined);
    nativeNodeDrag.current = source;
    if (!nativeNodeDrag.current) event.preventDefault();
  };

  /** Native completion/cancellation releases this view's token and suppresses compatibility activation. */
  const endNativeNodeDrag = (): void => {
    releaseGroupDrag.current?.();
    releaseGroupDrag.current = null;
    finishNodeLinkDrag(plugin.app, nativeNodeDrag.current);
    nativeNodeDrag.current = null;
    suppressActivateUntil.current = Date.now() + 220;
    setExternalDropZone(null);
    setPropertyDropArea(null);
    clearHoverIntent(true);
  };

  /** Render live counts only for viewport-intersecting regular rows with captured scene keys, retaining transient section gate ownership. */
  const renderNode = (baseNode: PositionedNode, displayNode: PositionedNode, hydrateCounts = true) => {
    const spatialId = elastic ? occurrenceKey(baseNode) : undefined;
    if (spatialId && elastic && baseNode.canvasText) return <ElasticTextCardView key={spatialId} app={plugin.app} hostLeaf={hostLeaf}
      id={spatialId} bounds={displayNode} card={baseNode.canvasText} sourcePath={elastic.textSourcePath ?? ""} labels={translate}
      editing={elastic.editingTextCard === spatialId} editable={!elastic.readOnly} anchored={elastic.isAnchored?.(spatialId) ?? false}
      editorWritable={elastic.textEditorWritable ?? !elastic.readOnly}
      groupSelected={groupKeys.has(spatialId)}
      onSelect={event => {
        const handled = toggleGroup(spatialId, event);
        if (!handled && Date.now() >= suppressActivateUntil.current) clearGroup();
        return handled;
      }}
      alwaysShowGates={elastic.alwaysShowGates || scene.projection?.connectionPresentation !== "node-centers"}
      ports={connectedTextPorts.get(baseNode.page.path)} connecting={connectionStateFor(baseNode)}
      onGate={(side, event) => startGateDrag(baseNode, side, event)}
      scale={() => camera.current.scale} maximumSize={elastic.textCardMaximumSize}
      onResizePending={/** Keep resize guidance visible until release or capture cancellation. */ pending => {
        hints.current?.resizing(pending);
        elastic.setMovementPending?.(pending);
      }}
      onResize={bounds => {if (canEditElastic(elastic.documentKey)) elastic.resizeTextCard?.(spatialId, bounds);}}
      onFold={folded => elastic.foldTextCard?.(spatialId, folded)}
      onEdit={() => {if (Date.now() >= suppressActivateUntil.current) elastic.editTextCard?.(spatialId);}}
      onDone={() => elastic.editTextCard?.(undefined)} onChange={value => elastic.changeTextCard?.(spatialId, value)}
      onHover={/** Canvas-only cards have no semantic highlight owner. */ active => hints.current?.hover(active ? baseNode : null)}
      onDrag={event => startNodeDrag(baseNode, event)}
      onMenu={event => {
        event.preventDefault();
        event.stopPropagation();
        const key = elastic.documentKey, menu = new Menu();
        elastic.textCardMenu?.(menu, spatialId, () => viewport.current?.isConnected === true && currentElastic.current?.documentKey === key);
        plugin.showKplexMenuAtMouseEvent(menu, event.nativeEvent, hostLeaf);
      }} />;
    const disclosure = spatialId ? spatialDisclosures.get(spatialId) : undefined;
    const highlightedGates = new Set<GateSide>();
    for (const gate of ["top", "bottom", "left", "right"] as GateSide[]) {
      if (interaction.gates.has(gateKey(baseNode.page.path, gate))) highlightedGates.add(gate);
    }
    if (connectDrag?.originPath === baseNode.page.path) highlightedGates.add(connectDrag.gate);

    const trace = publicStyleNodes ? captureStyleLenses() : undefined;
    const lensNodeStyle = predicateCenter ? graphLensNodeStyle(predicateEngine, index, paintLenses, {
      page: baseNode.page,
      label: baseNode.label,
      center: predicateCenter,
      edge: baseNode.role === "center" ? undefined : {
        role: baseNode.role, relationType: baseNode.relationType, definition: baseNode.typeDefinition, linkDirection: baseNode.linkDirection,
        sourcePath: baseNode.semanticSourceId ?? predicateCenter.path, targetPath: baseNode.page.path,
      },
    }, trace?.applied) : {};
    const countedDisplayNode = hydrateCounts && (!displayNode.physicalPorts || Object.keys(displayNode.physicalPorts).length > 0) ? projectNodeCounts(displayNode, index) : displayNode;
    let colorStyle = paintedNodeStyles.get(baseNode);
    if (!colorStyle) {colorStyle = currentNodeColorStyle(baseNode, paintSettings); paintedNodeStyles.set(baseNode, colorStyle);}
    const style = withNodeLensPaint(colorStyle, lensNodeStyle);
    if (trace && publicStyleNodes) publicStyleNodes.add(occurrenceKey(baseNode), /** Retain the painted occurrence and its unstyled sibling/layout values. */ () => {
      const relation = baseNode.role === "center" ? null : {page: baseNode.page, role: baseNode.role,
        relationType: baseNode.relationType ?? RelationType.DEFINED, typeDefinition: baseNode.typeDefinition, linkDirection: baseNode.linkDirection ?? null};
      return summarizePublicStyle({kind: "node", id: occurrenceKey(baseNode)}, style, colorStyle,
        nodeStyleLayers(baseNode.page, relation, baseNode.role, paintSettings), trace.layers, nodePaint(style, nodePaintFallbacks(baseNode)));
    });
    const styledDisplayNode = { ...countedDisplayNode, style,
      ...(countedDisplayNode.peerPort ? {peerPort: {...countedDisplayNode.peerPort,
        shownCount: globalFiltering ? shownPeerTargets.get(occurrenceKey(baseNode))?.size ?? 0 : undefined}} : {}) };
    const gateCounts = filteredGateCounts?.isCurrent() ? filteredGateCounts.counts.get(baseNode.page.path) : undefined;
    const nodeForDisplay = globalFiltering && gateCounts
      ? {
        ...styledDisplayNode,
        gateStats: {
          top: { ...countedDisplayNode.gateStats.top, shownCount: gateCounts.top },
          bottom: { ...countedDisplayNode.gateStats.bottom, shownCount: gateCounts.bottom },
          left: { ...countedDisplayNode.gateStats.left, shownCount: gateCounts.left },
          right: { ...countedDisplayNode.gateStats.right, shownCount: gateCounts.right },
        },
      }
      : styledDisplayNode;
    const hasCentralEditor = isEditorOccurrence(baseNode) && centralEditorPage !== null;
    const editorTarget = persistentPageFor(baseNode.page);
    const canOpenCentralEditor = editorTarget && !hasCentralEditor && (!baseNode.page.transient || Boolean(classic?.editorIdentity(baseNode)))
      && (!classic || classicEditorCounts?.get(classic.editorKey(baseNode, activePath) ?? "") === 1)
      && canExpandEditorForNode(baseNode, editorTarget);

    return <ThoughtNode
      key={JSON.stringify([viewDefinition.id, viewLifetime, sceneNodeKeys.get(baseNode)])}
      node={nodeForDisplay}
      translate={translate}
      badgeColorRevision={badgeColorRevision}
      branchStatus={disclosure?.status === "loading" ? translate("mindmap.loading") : disclosure?.status === "partial" ? translate("mindmap.partial")
        : disclosure?.status === "limited" ? translate("mindmap.limited") : disclosure?.status === "unavailable" ? translate("mindmap.unavailable")
        : visibleEdgeProjection.limited && baseNode === navigationNode() ? translate("mindmap.limited") : baseNode.branch?.reference ? translate("mindmap.reference") : baseNode.branch?.status === "loading" ? translate("mindmap.loading")
        : baseNode.branch?.status === "limited" ? translate("mindmap.limited") : baseNode.branch?.status === "partial" ? translate("mindmap.partial")
        : baseNode.branch?.status === "unavailable" ? translate("mindmap.unavailable") : undefined}
      branchStatusHint={baseNode.branch?.reference ? translate("mindmap.cycleReference")
        : baseNode.branch?.status === "partial" ? translate("mindmap.partialHint")
        : baseNode.branch?.status === "unavailable" ? translate("mindmap.unavailableHint") : undefined}
      visual={hasCentralEditor ? undefined : nodeVisuals.get(baseNode.page.path)}
      thumbnailLoader={thumbnailLoader}
      localVideoThumbnails={plugin.localVideoThumbnails}
      content={hasCentralEditor ? <div className="kplex-central-editor-placeholder" aria-hidden="true" /> : undefined}
      cornerAction={canOpenCentralEditor ? {
        icon: "file-text",
        label: translate(occurrenceEditorPolicy || !isEditorOccurrence(baseNode) ? "actions.editor.expand" : centralEditorCanMaximize ? "app.useCentralNodeEditorExpandedHint" : "app.useCentralNodeEditor"),
        disabled: editorSwitching,
        onClick: event => editorTarget && runNodeAction("editor.expand", editorTarget, classic ? sceneNodeKeys.get(baseNode) : occurrenceKey(baseNode), undefined, hasClickModifier(event)),
      } : undefined}
      settings={settings}
      selected={baseNode.page.path === activePath}
      keyboardId={sceneNodeKeys.get(baseNode)}
      keyboardSelected={keyboardSelection === sceneNodeKeys.get(baseNode)}
      groupSelected={groupKeys.has(sceneNodeKeys.get(baseNode) ?? "")}
      highlighted={!connectDrag && (crossLinkPeek !== null && interaction.nodePaths.has(baseNode.page.path)
        || (finding ? findNodePaths.has(baseNode.page.path) : interaction.nodePaths.has(baseNode.page.path)))}
      dimmed={!connectDrag && !finding && hover !== null && !groupKeys.has(sceneNodeKeys.get(baseNode) ?? "") && !interaction.nodePaths.has(baseNode.page.path)}
      highlightedGates={highlightedGates}
      hideGates={!elastic && scene.projection?.connectionPresentation === "node-centers"}
      contextualGates={Boolean(elastic && !elastic.alwaysShowGates && scene.projection?.connectionPresentation === "node-centers")}
      spatialId={spatialId}
      spatialAnchored={Boolean(spatialId && elastic?.isAnchored?.(spatialId))}
      dragging={isDraggedNode(baseNode)}
      folderDropTarget={folderDropId === sceneNodeKeys.get(baseNode)}
      flair={activeNodeFlair === baseNode.page.path}
      connectionState={connectionStateFor(baseNode)}
      onActivate={/** Capture the clicked occurrence; explicit placeholder folder gestures retain their target. */ (_node, event) => {if (!viewFailed) activateNode(baseNode.page, sceneNodeKeys.get(baseNode), event);}}
      onOpen={/** Selection and explicit create/center gestures do not open a file on double click. */ (_, event) => { if (!viewFailed && !groupModifier(event) && !isPlaceholderFolderGesture(baseNode.page, event) && !isCenterNodeGesture(event)) openNode(baseNode.page); }}
      nativeDraggable={!elastic && !viewFailed && canDragCanvasNode(baseNode.page) && !hasCentralEditor}
      nativeExport={elastic && !viewFailed && canDragCanvasNode(baseNode.page) && !hasCentralEditor ? baseNode.page.isFolder ? {
        label: translate("actions.node.move"), icon: "folder-input",
        activate: () => runNodeAction("node.move", baseNode.page, sceneNodeKeys.get(baseNode)),
      } : {
        label: elastic.labels.exportHandle,
        activate: () => runNodeAction("node.copy-link", baseNode.page, sceneNodeKeys.get(baseNode)),
      } : undefined}
      spatialActions={spatialId !== undefined && spatialId === spatialActionsCard && !viewFailed && !hasCentralEditor ? {
          label: translate("elastic.cardActions"),
          open: /** Show this card's Canvas actions from its own button. */ () => {
            void plugin.actionManager.dispatch({id: "node.context-menu", source: "toolbar", surfaceId: actionSurfaceId,
              target: {kind: "explicit", node: actionNodeRef(baseNode.page), occurrenceId: sceneNodeKeys.get(baseNode)}, args: {elasticOnly: true}});
          },
        } : undefined}
      onNativeDragStart={/** The actual displayed key and primary semantic context travel through the shared native payload. */ (_, event) => beginNativeNodeDrag(baseNode.page, baseNode.role, baseNode.label, event)}
      onNativeDragEnd={endNativeNodeDrag}
      onHoverNode={/** Immediate hints do not change the delayed highlight policy. */ (_, event) => {
        if (connectDrag || nodeDrag || spatialPointer.current?.moved) return;
        if (event.pointerType !== "touch") hints.current?.hover(baseNode);
        scheduleHoverIntent({kind: "node", path: baseNode.page.path}, event);
      }}
      onHoverGate={/** A gate takes priority over its card until the pointer leaves it. */ (_, gate, event) => {
        if (connectDrag || nodeDrag || spatialPointer.current?.moved) return;
        if (event.pointerType !== "touch") hints.current?.hover(baseNode, sourceGateRole(gate, baseNode.physicalPorts, flipEastWest) ?? undefined);
        scheduleHoverIntent({kind: "gate", path: baseNode.page.path, gate}, event);
      }}
      readGateAnalytics={/** Match the hovered occurrence's current filter without opening another source read. */ (role, expectedCount) => {
        const page = presentationPage(baseNode.page, index);
        if (!page || globalFiltering && (!filteredGateCounts?.isCurrent() || !gateCounts)) return null;
        const targets = globalFiltering
          ? (role === "peer" ? shownPeerTargets.get(occurrenceKey(baseNode)) : filteredGateCounts?.pairs.get(baseNode.page.path)) ?? new Set<string>()
          : undefined;
        return index.gateAnalytics(page, role, {targets, expectedCount});
      }}
      onHoverEnd={() => {
        if (spatialId !== undefined) cancelSpatialActionsHover(spatialId);
        if (!connectDrag && !nodeDrag && !spatialPointer.current?.moved) clearHoverIntent(true);
      }}
      onHoverPreview={(_, targetEl, event) => {
        if (baseNode.page.transient?.kind === "group") return;
        if (connectDrag || nodeDrag || spatialPointer.current?.moved) return;
        if (spatialId !== undefined && event.pointerType !== "touch" && !event.buttons && !viewFailed && !hasCentralEditor)
          scheduleSpatialActionsHover(spatialId, targetEl);
        hoverPreview.current?.enter(targetEl, event,
          /** Reserve the modified Elastic drag chord while keeping the ordinary native preview. */ previewEvent => {
            if (!elastic || !previewEvent.shiftKey)
              plugin.triggerHoverPreview(baseNode.page, targetEl, previewEvent, neighborhood.center.file?.path ?? "");
          });
      }}
      onGatePointerDown={(_, gate, event) => startGateDrag(baseNode, gate, event)}
      onNodePointerDown={(_, event) => startNodeDrag(baseNode, event)}
      onContextMenu={(_, event) => {if (!viewFailed) showNodeContextMenu(baseNode, event);}}
      branchFold={elastic && disclosure && (disclosure.canExpand || disclosure.expanded) ? {
        kind: "spatial", hasChildren: true, expanded: disclosure.expanded, hiddenDescendantCount: 0,
        disabled: elastic.readOnly, expandedTitle: elastic.labels.collapse, foldedTitle: elastic.labels.expand,
        onToggle: /** The disclosure shares the catalog's exact-branch shortcut and menu. */ () => runNodeAction("branch.toggle", baseNode.page, occurrenceKey(baseNode)),
      } : baseNode.branch && (baseNode.branch.canExpand || baseNode.branch.expanded) && viewDefinition.hierarchy ? {
        kind: "branch",
        hasChildren: true, expanded: baseNode.branch.expanded, hiddenDescendantCount: 0,
        expandedTitle: translate("mindmap.collapseBranch"), foldedTitle: translate("mindmap.expandBranch"),
        onToggle: /** Separate branch disclosure dispatches the same guarded action as menus and keys. */ () => runNodeAction("branch.toggle", baseNode.page, occurrenceKey(baseNode)),
      } : undefined}
      spatialLoadMore={elastic && disclosure?.expanded && disclosure.hasMore ? {
        kind: "more", hasChildren: true, expanded: false, hiddenDescendantCount: 0, disabled: elastic.readOnly,
        foldedTitle: translate("actions.node.elastic.explore-more.description"),
        onToggle: /** The extra disclosure and configurable shortcut use one exact action target. */ () =>
          runNodeAction("node.elastic.explore-more", baseNode.page, occurrenceKey(baseNode)),
      } : undefined}
      sectionFold={baseNode.page.transient?.kind === "section" ? (() => {
        const section = sectionExpansion?.sections.find((candidate) => candidate.id === baseNode.page.transient?.sectionId);
        if (!section) return undefined;
        const descendants = new Set<string>();
        const collect = (id: string) => {
          const current = sectionExpansion?.sections.find((candidate) => candidate.id === id);
          if (!current) return;
          for (const childId of current.childIds) { descendants.add(childId); collect(childId); }
        };
        collect(section.id);
        return {
          hasChildren: section.childIds.length > 0,
          expanded: expandedSectionIds.has(section.id),
          hiddenDescendantCount: expandedSectionIds.has(section.id) ? 0 : descendants.size,
          onToggle: /** Pointer folding uses the same accepted occurrence as keyboard and native menus. */ () => runNodeAction("section.toggle-level", baseNode.page, sceneNodeKeys.get(baseNode)),
        };
      })() : (viewDefinition.capabilities.sections && baseNode.role === "center" && baseNode.page.path === sectionDocument
        && !sectionEditorAvailable && persistentPageFor(baseNode.page)?.file?.extension === "md" ? {
        hasChildren: true,
        expanded: sectionExpanded,
        hiddenDescendantCount: 0,
        expandedTitle: translate("graph.foldNoteSections"),
        foldedTitle: translate("graph.unfoldNoteSections"),
        onToggle: /** Center folding shares the catalog's current projection availability. */ () => runNodeAction("sections.toggle", baseNode.page, sceneNodeKeys.get(baseNode)),
      } : undefined)}
    />;
  };

  const standardNodes = scene.nodes.filter((node) => {
    const zone = areaForNode(node);
    return !zone || !scene.zoneViewports[zone];
  });
  const draggedBaseNode = nodeDrag ? scene.nodes.find(isDraggedNode) ?? null : null;
  /**
   * Use the actual captured gate occurrence rather than a path-keyed layout copy. Overflow rows,
   * borders and custom gate sizes can change its painted position. Pointer capture leaves event
   * targets on the source, so only an owning-document hit test can choose the destination gate.
   */
  const connectionPreview = (): {path: string; tip: CanvasDropTip} | null => {
    const drag = connectDrag, root = viewport.current;
    if (!drag || !root || !drag.sourceGateElement.isConnected
      || (drag.savedSource ? !drag.savedSource.current() : !root.contains(drag.sourceGateElement))) return null;
    const source = drag.sourceGateElement.getBoundingClientRect();
    const start = toWorld(source.left + source.width / 2, source.top + source.height / 2);
    const bounds = root.getBoundingClientRect();
    const clientX = bounds.left + camera.current.x + drag.current.x * camera.current.scale;
    const clientY = bounds.top + camera.current.y + drag.current.y * camera.current.scale;
    const hit = root.ownerDocument.elementFromPoint(clientX, clientY);
    const target = hit?.closest<HTMLElement>("[data-kplex-path]");
    const gateElement = hit?.closest<HTMLElement>("[data-kplex-gate]");
    const path = target?.dataset.kplexPath;
    const page = path ? index.get(path) : null;
    const spatialTarget = hit?.closest<HTMLElement>("[data-kplex-spatial-id]");
    const localTarget = spatialTarget?.dataset.kplexSpatialId !== drag.originOccurrenceId
      && (spatialTarget?.classList.contains("kplex-elastic-text-card") || drag.localText && spatialTarget);
    let end = drag.current, targetGate = oppositeGate(drag.gate);
    if (gateElement && root.contains(gateElement) && (localTarget || page && (!page.isTag || canRenameTags)
      && page.path !== drag.originPath && !connectBlockedPaths.has(page.path))) {
      const gate = gateElement.dataset.kplexGate;
      if (gate === "top" || gate === "bottom" || gate === "left" || gate === "right") {
        const rect = gateElement.getBoundingClientRect();
        end = toWorld(rect.left + rect.width / 2, rect.top + rect.height / 2);
        targetGate = gate;
      }
    }
    const origin = index.get(drag.originPath);
    const role = drag.semanticRole ?? semanticRoleForGate(drag.gate);
    const structural = origin && page && structuralDropKind(origin, page);
    const tagMove = canRenameTags && origin && (page ? tagHierarchyDrop(origin, page, role)
      : role === "parent" && graphTagValue(origin)?.includes("/") && hit && isEmptyAreaTarget(hit) && !hit.closest(graphControlSelector));
    const tip = drag.localText || localTarget ? "tips.localLink"
      : !origin && drag.documentKey ? "tips.linkToText"
      : structural === "move" ? "tips.dropFolder"
      : structural === "tag" ? "tips.dropTag"
      : tagMove ? "tips.moveTag"
      : origin?.isTag ? "tips.tag"
      : origin?.isFolder ? role === "child" ? "tips.createInFolder" : "moveNode.gate"
      : role === "left" || role === "right" ? role : "tips.connect";
    return {path: edgeGeometry(start, end, drag.gate, targetGate, scene.projection?.connectorStyle ?? settings.connectorStyle).d, tip};
  };
  const connectorPreview = connectionPreview();
  const savedConnectorPortal = connectorPreview && savedConnectorSource ? viewport.current?.closest(".kplex-app") : null;
  const savedConnectorFrame = savedConnectorPortal?.getBoundingClientRect();
  const connectorViewportFrame = savedConnectorFrame ? viewport.current?.getBoundingClientRect() : undefined;

  /** Compose the shared region affordance with localized names and the existing height-setting policy. */
  const renderAreaFrame = (zone: ScrollZone, area: ZoneAreaBounds) => {
    const edgeActive = resizingArea === zone || (areaHover?.zone === zone && areaHover.edgeActive);
    const config = AREA_HEIGHT_CONFIG[zone], widthConfig = AREA_WIDTH_CONFIG[zone];
    return <ResizableAreaFrame
      key={zone}
      className={`kplex-area-frame kplex-area-${zone} is-edge-${area.resizeEdge}${widthConfig ? ` is-width-resizable is-side-${widthConfig.edge}` : ""}${!config ? " is-no-height-resize" : ""}${areaSettingsMode ? " is-settings-mode" : ""}${edgeActive ? " is-active" : ""}${resizingArea === zone ? " is-resizing" : ""}`}
      left={area.left} top={area.top} width={area.width} height={area.height}
      shapePath={area.shape ? areaShapePath({x: area.left, y: area.top, width: area.width, height: area.height}, area.shape) : undefined}
      edge={area.resizeEdge} editing={areaSettingsMode && Boolean(config || widthConfig)} heightEditing={areaSettingsMode && Boolean(config)} label={zoneTitle(zone, translate, settings.lateralArrangement)}
      value={areaHeight(zone)} min={config?.min ?? area.height} max={config?.max ?? area.height}
      onHeightChange={/** Persist keyboard height edits through the same presentation-only path as pointer edits. */ (height) => { if (setAreaHeight(zone, height)) persistAreaSize(zone); }}
      widthControl={widthConfig ? {edge: widthConfig.edge, label: translate("graph.areaWidth", {zone: zoneTitle(zone, translate, settings.lateralArrangement)}),
        value: areaWidth(zone), min: widthConfig.min, max: widthConfig.max,
        onChange: /** Keep keyboard width edits with this exact canvas's workspace owner. */ width => {setAreaWidth(zone, width);}} : undefined}
    />;
  };

  const renderScrollZone = (zone: ScrollZone, panel: ZoneViewport) => {
    const allNodes = scene.nodes.filter((node) => areaForNode(node) === zone && !isDraggedNode(node));
    const filter = zoneFilters[zone] ?? "";
    const layout = zoneDisplayLayouts[zone] ?? buildZoneDisplayLayout(zone, panel, allNodes, filter, settings, index, neighborhood?.center.path ?? activePath);
    const displayedNodes = layout.nodes.filter((node) => !isDraggedNode(node));
    return <div
      key={zone}
      className={`kplex-zone-panel kplex-zone-${zone}`}
      style={{ left: panel.left, top: panel.top, width: panel.width, height: panel.height }}
    >
      <div className="kplex-zone-tools" onPointerDown={(event: PointerEvent<HTMLDivElement>) => event.stopPropagation()}>
        {zoneFilterOpen[zone] && <input
          className="kplex-zone-filter-input"
          type="text"
          value={filter}
          placeholder={translate("graph.filterZonePlaceholder", { zone: zoneTitle(zone, translate, settings.lateralArrangement).toLowerCase() })}
          aria-label={translate("graph.filterZone", { zone: zoneTitle(zone, translate, settings.lateralArrangement) })}
          onChange={(event: ChangeEvent<HTMLInputElement>) => {
            const value = event.currentTarget.value;
            setZoneFilters((current) => ({ ...current, [zone]: value }));
            const scrollEl = zoneScrollRefs.current[zone];
            if (scrollEl) scrollEl.scrollTop = 0;
            setZoneScrollTop((current) => ({ ...current, [zone]: 0 }));
          }}
          onPointerDown={(event: PointerEvent<HTMLInputElement>) => event.stopPropagation()}
          autoFocus
        />}
        <span className={`kplex-zone-filter-control${flairFilterZone === zone ? " is-new-flair" : ""}`}>
          <span className="kplex-zone-count" aria-label={translate("graph.zoneCount", { count: layout.count, zone: zoneTitle(zone, translate, settings.lateralArrangement).toLowerCase() })}>{layout.count}</span>
          <button
            type="button"
            className={`kplex-zone-filter-button${zoneFilterOpen[zone] ? " is-on" : ""}`}
            aria-pressed={Boolean(zoneFilterOpen[zone])}
            aria-label={translate("graph.filterZone", { zone: zoneTitle(zone, translate, settings.lateralArrangement) })}
            onPointerDown={(event: PointerEvent<HTMLButtonElement>) => event.stopPropagation()}
            onClick={(event: MouseEvent<HTMLButtonElement>) => {
              event.stopPropagation();
              const closing = Boolean(zoneFilterOpen[zone]);
              setZoneFilterOpen((current) => ({ ...current, [zone]: !current[zone] }));
              if (closing) {
                setZoneFilters((current) => ({ ...current, [zone]: "" }));
                const scrollEl = zoneScrollRefs.current[zone];
                if (scrollEl) scrollEl.scrollTop = 0;
                setZoneScrollTop((current) => ({ ...current, [zone]: 0 }));
              }
            }}
          ><ObsidianIcon name="filter" size={15} /></button>
        </span>
      </div>
      <div
        ref={(element: HTMLDivElement | null) => { zoneScrollRefs.current[zone] = element ?? undefined; }}
        className={panel.scrollable === false ? "kplex-zone-fixed" : "kplex-zone-scroll"}
        onScroll={(event: { currentTarget: HTMLDivElement }) => {
          const scrollTop = event.currentTarget.scrollTop;
          if (pendingBranchReveal.current && pendingBranchReveal.current.scrollTop !== scrollTop) pendingBranchReveal.current = null;
          setZoneScrollTop((current) => ({ ...current, [zone]: scrollTop }));
        }}
      >
        <div className="kplex-zone-content" style={{ height: layout.contentHeight }}>
          {displayedNodes.map((node) => {
            const local = layout.localPositions.get(occurrenceKey(node));
            if (!local) return null;
            const hydrateCounts = rowIntersectsViewport(local.y, node.height, zoneScrollTop[zone] ?? 0, panel.height);
            return renderNode(node, { ...node, x: local.x, y: local.y }, hydrateCounts);
          })}
        </div>
      </div>
    </div>;
  };

  /** Render a projected descendant strip with its captured base-scene key, independently of mutable parent paths. */
  const renderExpandedCluster = (cluster: ExpandedCluster) => {
    const scrollable = cluster.contentHeight > cluster.viewportHeight + 0.5;
    return <div
      key={cluster.key}
      className="kplex-expanded-cluster"
      style={{ left: cluster.left, top: cluster.top, width: cluster.width, height: cluster.viewportHeight }}
      onPointerDown={(event: PointerEvent<HTMLDivElement>) => event.stopPropagation()}
    >
      <div
        className={`kplex-expanded-scroll${scrollable ? " is-scrollable" : ""}`}
        onScroll={(event: { currentTarget: HTMLDivElement }) => {
          const scrollTop = event.currentTarget.scrollTop;
          setExpandedScrollTop((current) => ({ ...current, [cluster.parent.page.path]: scrollTop }));
        }}
      >
        <div className="kplex-expanded-content" style={{ height: cluster.contentHeight }}>
          {cluster.children.map((child) => {
            const accessibleNameId = `${miniNamePrefix}-${encodeURIComponent(child.key)}`;
            const maxChars = Math.min(22, effectiveLabelLimit(child.style.maxLabelLength ?? 30));
            const tag = child.relation.page.isTag;
            const label = tag ? `${child.style.prefix ?? ""}${child.label}` : child.label;
            const text = label.length > maxChars ? `${label.slice(0, Math.max(1, maxChars - 1))}…` : label;
            let current = paintedNodeStyles.get(child);
            if (!current) {
              current = currentNodeColorStyle({page: child.relation.page, role: "child", relationType: child.relation.relationType,
                typeDefinition: child.relation.typeDefinition, linkDirection: child.relation.linkDirection, style: child.style}, paintSettings);
              paintedNodeStyles.set(child, current);
            }
            const trace = publicStyleNodes ? captureStyleLenses() : undefined;
            const lensStyle = neighborhood ? graphLensNodeStyle(predicateEngine, index, paintLenses, {page: child.relation.page, label: child.label,
              center: neighborhood.center, edge: {role: child.relation.role, relationType: child.relation.relationType, definition: child.relation.typeDefinition,
                linkDirection: child.relation.linkDirection, sourcePath: cluster.parent.page.path, targetPath: child.relation.page.path}}, trace?.applied) : {};
            const style = withNodeLensPaint(current, lensStyle);
            const node = {page: child.relation.page, role: "child" as const, relationType: child.relation.relationType,
              typeDefinition: child.relation.typeDefinition, linkDirection: child.relation.linkDirection};
            const fallback = nodePaintFallbacks(node), paint = nodePaint(style, fallback);
            const textPaint = nodeTextPaint(style, paint, fallback);
            if (trace && publicStyleNodes) publicStyleNodes.add(child.key, /** Descendant paint uses live color layers and its own occurrence context. */ () =>
              summarizePublicStyle({kind: "node", id: child.key}, style, currentNodeColorStyle({...node, style: child.baseStyle}, paintSettings),
                nodeStyleLayers(node.page, child.relation, node.role, paintSettings), trace.layers, paint));
            return <div
              key={child.key}
              className={`kplex-expanded-mini-thought${cluster.parent.role === "sibling" ? " is-sibling-descendant" : ""}${findNodePaths.has(child.relation.page.path) ? " is-find-match" : ""}${keyboardSelection === child.key ? " is-keyboard-selected" : ""}${groupKeys.has(child.key) ? " is-group-selected" : ""}${folderDropId === child.key ? " is-folder-drop-target" : ""}`}
              data-kplex-group-selected={groupKeys.has(child.key) || undefined}
              data-kplex-keyboard-id={child.key}
              aria-current={keyboardSelection === child.key ? "true" : undefined}
              aria-labelledby={accessibleNameId}
              data-kplex-path={child.relation.page.path}
              data-kplex-auto-contrast={textPaint.contrast}
              data-kplex-node-tooltip={nodeTooltipPath(child.relation.page.path)}
              draggable={canDragCanvasNode(child.relation.page)}
              onDragStart={/** A descendant exports its exact displayed key without acquiring another occurrence's primary-edge authority. */ (event: DragEvent<HTMLDivElement>) => beginNativeNodeDrag(child.relation.page, "child", child.label, event)}
              onDragEnd={endNativeNodeDrag}
              style={{
                left: child.localX - child.width / 2,
                top: child.localY - child.height / 2,
                width: child.width,
                height: child.height,
                background: paint.background,
                color: textPaint.color,
                borderColor: paint.border,
                ...(tag ? {borderRadius: thoughtCornerRadius(style, false), borderWidth: style.strokeWidth,
                  borderStyle: style.strokeStyle === "dashed" || style.strokeStyle === "dotted" ? style.strokeStyle : "solid"} : {}),
                fontSize: 8 * (cluster.parent.role === "sibling" ? siblingScale(settings) : 1) * (tag
                  ? nodeLabelFontSize(style.fontSize ?? 18, false, settings.baseFontSize) / nodeLabelFontSize(18, false)
                  : (settings.baseFontSize ?? 12.4) / 12.4),
              }}
              onClick={(event: MouseEvent<HTMLDivElement>) => { event.stopPropagation(); activateNode(child.relation.page, child.key, event); }}
              onDoubleClick={/** Explicit create/center and selection gestures belong to single click. */ (event: MouseEvent<HTMLDivElement>) => { event.stopPropagation(); if (!groupModifier(event) && !isPlaceholderFolderGesture(child.relation.page, event) && !isCenterNodeGesture(event)) openNode(child.relation.page); }}
              onContextMenu={/** Mini occurrences reuse the same captured native node menu policy. */ (event: MouseEvent<HTMLDivElement>) => {
                event.preventDefault(); event.stopPropagation(); runNodeAction("node.context-menu", child.relation.page, child.key);
              }}
              onPointerEnter={(event: PointerEvent<HTMLDivElement>) => {
                if (connectDrag || nodeDrag) return;
                const target = event.currentTarget;
                hoverPreview.current?.enter(target, event.nativeEvent,
                  /** Expanded rows use the same modifier transitions and native preview path as full nodes. */ previewEvent => plugin.triggerHoverPreview(child.relation.page, target, previewEvent, neighborhood?.center.file?.path ?? ""));
              }}
              onPointerLeave={/** Retire the exact mini-row before another graph can receive a modifier. */ () => hoverPreview.current?.clear()}
            >
              <span id={accessibleNameId} className="kplex-accessible-name">{label}</span>
              <span className="kplex-expanded-mini-gate" />
              {canvasNodeIcons(child.relation.page, child.style).map(name => <ObsidianIcon key={name} name={name}
                size={cluster.parent.role === "sibling" ? 8 * siblingScale(settings) : 8} className="kplex-expanded-mini-icon" />)}
              <span className="kplex-expanded-mini-label">{text}</span>
            </div>;
          })}
        </div>
      </div>
    </div>;
  };

  /** Update only the current surface profile while retaining the user's camera. */
  const changeLayoutValue = (key: "compactingFactor" | "horizontalCompactingFactor" | "parentColumns" | "childColumns", value: number) => {
    const draft = { compactingFactor: settings.compactingFactor, horizontalCompactingFactor: horizontalDensity(settings),
      parentColumns: settings.parentColumns, childColumns: settings.childColumns, ...layoutDraft.current, [key]: value };
    layoutDraft.current = draft;
    setLayoutOverrides(draft);
    suppressLayoutMotionUntil.current = Date.now() + 800;
    suppressAutoFitUntil.current = Date.now() + 1200;
    sceneMotion.cancelAll();
    preserveCameraOnNextLayout.current = true;
    setLayoutRevision((revision) => revision + 1);
    scheduleLayoutSave();
  };
  const contributedLayoutControls = plugin.viewSettingsRegistry.layoutControls(viewDefinition, viewContributions?.context() ?? undefined);
  const configuredLayout = readViewConfiguration(viewDefinition, settings.canvasViewSettings ?? {});
  /** Live view-specific rails reuse the same queued Settings writer; they never change selection or acquire graph sources. */
  const changeViewLayoutValue = (control: CanvasViewLayoutControl, value: number | boolean): void | Promise<void> => {
    if (!contributedLayoutControls.includes(control) || viewSession?.definition !== viewDefinition || viewSession.getSnapshot() !== viewRevision) return;
    const captured = viewSession.capture(), revision = viewRevision;
    /** Unsent work cannot borrow another view, root/state revision or disposed native surface. */
    const current = (): boolean => captured() && viewSession.getSnapshot() === revision;
    sceneMotion.cancelAll(); preserveCameraOnNextLayout.current = true;
    if (control.kind === "checkbox" && control.state) {
      if (typeof value !== "boolean" || !viewContributions) return;
      void viewContributions.capture({kind: "state", action: {id: control.state.actionId, args: value}}).run().then(/** A retired canvas cannot borrow another panel's state action or show its feedback. */ outcome => {
        if (current() && outcome.status !== "completed") new Notice(translate("view.unavailable"));
      });
      return;
    }
    return plugin.updateCanvasViewConfiguration(viewDefinition.id, {field: control.field, path: control.path}, {kind: "set", value}, undefined, current).catch(/** The queued writer retains committed values on failure; report it without inventing an optimistic setting. */ error => {
      if (!current()) return;
      console.error("K-Plex view layout setting was not saved", error);
      new Notice(translate("view.settingsSaveFailed"));
    }).finally(/** Restore the committed scalar after rejection without remounting or stealing the native slider's focus. */ () => {
      if (current()) setLayoutRevision(revision => revision + 1);
    });
  };
  /** Persist only this device's arrangement context; pop-outs use the same main-tab owner as reads. */
  const changeSimplifiedLayout = (enabled: boolean): void => {
    suppressLayoutMotionUntil.current = Date.now() + 800;
    suppressAutoFitUntil.current = Date.now() + 1200;
    sceneMotion.cancelAll();
    preserveCameraOnNextLayout.current = true;
    void plugin.updateLayoutProfile(lateralArrangementSurface(surface), {lateralArrangement: enabled ? "left" : "split"});
  };
  /** Report each scalar's inheritance separately from its effective displayed value. */
  const typographyHint = (field: keyof TypographyValues, help: string): string => {
    const customized = Object.keys(plugin.settings.typographyProfiles[typographyDevice] ?? {}).includes(field);
    return `${help} ${translate(customized ? "typography.customized" : "typography.inherited")}`;
  };

  /** Persist one shared media size through the queued settings writer without changing semantic data. */
  const changeThumbnailSize = async (key: keyof typeof NODE_THUMBNAIL_SIZE, value: number): Promise<void> => {
    plugin.settings[key] = nodeThumbnailSize(key, value);
    try {
      await plugin.saveSettings(false, true);
    } catch (error) {
      new Notice(translate("actions.saveFailed", {error: String(error)}));
    }
  };

  /** Stage scalar values in the captured device record and debounce storage only; late saves never replay overrides after reset. */
  const changeTypography = (patch: Partial<TypographyValues>): void => {
    const draft = {};
    typographyDraft.current = draft;
    plugin.stageTypographyOverride(typographyDevice, patch);
    suppressLayoutMotionUntil.current = Date.now() + 800;
    suppressAutoFitUntil.current = Date.now() + 1200;
    sceneMotion.cancelAll();
    preserveCameraOnNextLayout.current = true;
    setLayoutRevision((revision) => revision + 1);
    if (typographySave.current) typographySave.current.window.clearTimeout(typographySave.current.id);
    const ownerWindow = viewport.current?.ownerDocument.defaultView ?? window;
    const id = ownerWindow.setTimeout(/** Persist latest live preferences once, including intervening reset or edits from another surface. */ () => {
      typographySave.current = null;
      void plugin.persistTypographySettings().then(/** Retire only a successfully saved exact input token; failed storage leaves the latest live edit available for retry. */ saved => {
        if (saved && typographyDraft.current === draft) typographyDraft.current = null;
      });
    }, 180);
    typographySave.current = { id, window: ownerWindow };
  };

  /** Preview the existing navigation/gate/relink action; chips and native controls keep their own feedback. */
  const relationshipDropArea = (): GateRole | "center" | null => {
    if (externalDropZone) return externalDropZone;
    const element = viewport.current;
    if (!element || (!nodeDrag?.moved && !connectDrag?.moved)) return null;
    const point = nodeDrag ? { x: nodeDrag.x + nodeDrag.offsetX, y: nodeDrag.y + nodeDrag.offsetY } : connectDrag?.current;
    if (!point) return null;
    const bounds = element.getBoundingClientRect();
    const clientX = bounds.left + camera.current.x + point.x * camera.current.scale;
    const clientY = bounds.top + camera.current.y + point.y * camera.current.scale;
    const hit = element.ownerDocument.elementFromPoint(clientX, clientY);
    if (!hit || !element.contains(hit) || isAreaControlTarget(hit) || hit.closest("[data-kplex-history-path], [data-kplex-pinned-path]")) return null;
    if (nodeDrag) {
      if (Math.hypot(clientX - nodeDrag.startClientX, clientY - nodeDrag.startClientY) < NODE_RELINK_MIN_DRAG_PX) return null;
      const original = scene.nodes.find(isDraggedNode);
      const currentRole = original ? normalizedRole(original.role) : null;
      if (!original) return null;
      const nextRole = nodeDropRole(original, nodeDrag, clientX, clientY, hit);
      return nextRole !== currentRole ? nextRole : null;
    }
    const origin = connectDrag ? index.get(connectDrag.originPath) : undefined;
    if (!connectDrag || !origin || origin.isFolder || origin.isTag || origin.path !== navigationNode()?.page.path) return null;
    const target = hit.closest<HTMLElement>("[data-kplex-path]");
    // The center's areas describe center relations, never a connection between two other nodes.
    if (target || hit.closest("[data-kplex-gate]")) return null;
    return (connectDrag.semanticRole ?? semanticRoleForGate(connectDrag.gate));
  };
  const dropAreaZone = relationshipDropArea();
  const visibleAreaZone = resizingArea ?? areaHover?.zone ?? null;
  const visibleArea = visibleAreaZone ? scene.zoneAreas[visibleAreaZone] : undefined;
  const previewRoot = navigationNode();
  const previewCenter = previewRoot ? renderedNodeMap.get(occurrenceKey(previewRoot)) ?? previewRoot : undefined;
  const previewPoint = externalDropZone ? externalDropPoint.current : connectDrag?.current ?? nodeDrag;
  const declaredPreviewArea = scene.areas?.filter(area => area.dropRole === dropAreaZone).find(area => previewPoint
    && areaContains(area.bounds, previewPoint, area.shape));
  const previewArea = dropAreaZone === "center" && previewCenter
    ? { left: previewCenter.x - previewCenter.width / 2, top: previewCenter.y - previewCenter.height / 2, width: previewCenter.width, height: previewCenter.height }
    : dropAreaZone && dropAreaZone !== "center" ? declaredPreviewArea ? scene.zoneAreas[declaredPreviewArea.id]
      : classic ? scene.zoneAreas[dropAreaZone] : undefined : undefined;
  const centerPreviewPadding = dropAreaZone === "center" ? 4 : 0;
  // Match Obsidian's native Mod convention, including Control on Linux/unknown desktop platforms.
  const sourcePrimaryKey = Platform.isMacOS || Platform.isIosApp ? "meta" : "control";
  /** Reuse the same measured area hit and clipped affordance for native and pointer body drags. */
  const propertyPreview = (): ZoneAreaBounds | undefined => {
    if (propertyDropArea) return scene.zoneAreas[propertyDropArea];
    const scope = viewport.current, original = nodeDrag?.moved ? scene.nodes.find(isDraggedNode) : undefined;
    if (!scope || !nodeDrag || !original || typeof plugin.canAssignCanvasProperty !== "function") return undefined;
    const bounds = scope.getBoundingClientRect(), clientX = bounds.left + camera.current.x + (nodeDrag.x + nodeDrag.offsetX) * camera.current.scale;
    const clientY = bounds.top + camera.current.y + (nodeDrag.y + nodeDrag.offsetY) * camera.current.scale;
    const target = propertyAssignmentAt(clientX, clientY, scope.ownerDocument.elementFromPoint(clientX, clientY));
    const assignment = target && scene.propertyAssignments?.find(row => row.id === target.assignmentId);
    return target && assignment && plugin.canAssignCanvasProperty(original.page, assignment) ? scene.zoneAreas[target.areaId] : undefined;
  };
  const propertyPreviewBounds = propertyPreview();
  /** Generic paint components receive only validated path data, retaining their domain-free
   * boundary. The shared geometry owner supplies the same band as world-space hit testing. */
  const dropPreviewPath = (area: ZoneAreaBounds | undefined): string | undefined => {
    if (!area?.shape) return undefined;
    const {scale, x, y} = camera.current, shape = transformAreaShape(area.shape, scale, x, y);
    return shape ? areaShapePath({x: x + area.left * scale, y: y + area.top * scale, width: area.width * scale, height: area.height * scale}, shape) : undefined;
  };

  const connectionSearchHint = keyboardConnect && tipBindings.bindingsFor("search.focus", "graph")
    .map(/** Only available custom search bindings can finish this session. */ binding =>
      formatActionBinding(binding, tipEnvironment, translate)).filter(Boolean).join(" / ");
  const connectionOrigin = keyboardConnect ? resolveActionPage(index, keyboardConnect) : null;
  const canvasFill = alphaHexToCss(paintSettings.backgroundColor, NATIVE_CANVAS_FILL);

  return <div
    ref={viewport}
    data-kplex-read-only={readOnly || undefined}
    data-kplex-contrast-backdrop={canvasFill}
    className={`kplex-plex${viewportSize.width >= 600 && viewportSize.height > 0 && viewportSize.height < 80 ? " is-short-canvas" : ""}${finding ? " is-finding" : ""}${navigationOrigin === "follow" ? " is-following-document" : !elastic && settings.animationSpeed > 0 && (sceneTransitioning || pathChangedThisRender || enteringTransitionScene) ? " is-scene-transitioning" : ""}${sectionExpanded ? " is-section-expanded" : ""}${centralEditorMaximized ? " is-central-editor-maximized" : ""}${Platform.isIosApp ? " is-ios" : ""}${areaSettingsMode ? " is-area-settings-mode" : ""}${areaHover?.edgeActive ? " is-area-resize-ready" : ""}${resizingArea ? " is-area-resizing" : ""}${areaHover?.edgeActive && areaHover.axis === "width" || areaResizeDrag.current?.axis === "width" ? " is-area-width-resize" : ""}${spatialDropReady ? " is-spatial-drop-ready" : ""}${elastic?.readOnly ? " is-spatial-readonly" : ""}`}
    style={{
      background: canvasFill,
      "--kplex-motion-scale": String(Math.max(0, Math.min(2, settings.animationSpeed))),
      "--kplex-motion-ms": settings.animationSpeed <= 0 ? "0ms" : `${Math.max(140, Math.round(520 / Math.max(.25, settings.animationSpeed)))}ms`,
    } as CSSProperties}
    onPointerDownCapture={captureGraphPointer}
    onDragOver={dragExternalFileOver}
    onDragLeave={leaveExternalFile}
    onDrop={dropExternalFile}
    onPointerDown={down}
    onPointerMove={move}
    onPointerUp={up}
    onPointerCancel={cancel}
    onLostPointerCapture={lostPointerCapture}
    onPointerLeave={(event: PointerEvent<HTMLDivElement>) => {
      if (spatialPointer.current?.pointerId === event.pointerId && !event.currentTarget.hasPointerCapture(event.pointerId)) retireSpatialPointer();
      if (!areaResizeDrag.current && event.pointerType !== "touch") areaOutline.current?.clear();
    }}
    onContextMenu={/** Bare Plex context uses the existing native menu owner; node/edge menus stop propagation themselves. */ (event: MouseEvent<HTMLDivElement>) => {
      event.preventDefault();
      const target = event.target as Element;
      if (target.closest("[data-kplex-path], .kplex-edge-hit, button, input, .kplex-central-editor-overlay") || Date.now() < suppressActivateUntil.current) return;
      /** Report a failed visibility write without leaving an unhandled native menu callback. */
      const visibilitySaveFailed = (): void => {new Notice(translate("visibility.saveFailed"));};
      const menuRoot = event.currentTarget;
      const menu = createPlexContextMenu({ translate, zen: displayState.zen, fullscreen: displayState.fullscreen, fullscreenAvailable,
        graphViewMenu, autoLensCatalog: graphViewMenu && collectAutoLensCatalog(),
        current: captureSurfaceContinuation(() => viewport.current, () => plugin.actionManager.readSnapshot(actionSurfaceId), {checkInteraction: false}),
        readOnly: canvasEditMode && {active: canvasEditMode.getSnapshot(), toggle: () => {
          if (menuRoot.isConnected && viewport.current === menuRoot) plugin.setCanvasReadOnly(hostLeaf, !canvasEditMode.getSnapshot());
        }},
        contributions: viewContributions?.menus(), views: viewContributions?.selectionMenus(),
        visibility: {
          get values() {return plugin.settings;},
          fixedDocumentLayout: Boolean(elastic),
          set: async (enabled, key) => {
            await plugin.setCanvasContentVisibility(elastic ? "document" : "lenses", enabled, key).catch(visibilitySaveFailed);
          },
          relationshipLabels: {
            get checked() {return plugin.settings.baseLinkStyle.showLabel ?? false;},
            get disabled() {return plugin.settings.appearanceThemesFuture !== undefined || plugin.settings.colorPreferencesFuture !== undefined;},
            set: async enabled => {
              await plugin.updateStyleSettings(draft => {draft.baseLinkStyle.showLabel = enabled;}).then(result => {
                if (result.refreshPending) new Notice(translate("styles.operation.savedRefreshPending"));
              }).catch(visibilitySaveFailed);
            },
          },
        },
        breadcrumbsAvailable: hasBreadcrumbs?.() ?? false, publishAvailable: tipEnvironment.device === "desktop",
        runAction: /** Reuse the exact view-scoped action owner for playback and display modes. */ id => { void plugin.actionManager.dispatch({ id, source: "context-menu", surfaceId: actionSurfaceId }); },
        reportBug: /** Start the existing clipboard-first support flow before any async dispatch. */ () => plugin.reportBug(viewport.current ?? undefined, actionSurfaceId),
      });
      elastic?.canvasMenu?.(menu);
      plugin.showKplexMenuAtMouseEvent(menu, event.nativeEvent, hostLeaf);
    }}
  >
    {connectorPreview && savedConnectorPortal && savedConnectorFrame && connectorViewportFrame && createPortal(
      <svg className="kplex-saved-connector-preview" aria-hidden="true" focusable="false">
        <g transform={`translate(${connectorViewportFrame.left - savedConnectorFrame.left + camera.current.x} ${connectorViewportFrame.top - savedConnectorFrame.top + camera.current.y}) scale(${camera.current.scale})`}>
          <path className="kplex-drag-connector" d={connectorPreview.path} fill="none" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>, savedConnectorPortal)}
    {!centralEditorMaximized && !displayState.zen && <CanvasViewHeading heading={scene.projection?.heading} translate={translate} />}
    {scene.projection?.status && <div className="kplex-view-status" role="status">{canvasViewText(scene.projection.status, translate)}</div>}
    {keyboardConnect && <div className="kplex-find kplex-connection-session" role="status">
      <span><strong>{translate("actions.connectFrom", { origin: connectionOrigin ? index.titleFor(connectionOrigin) : keyboardConnect.path })}</strong> · {connectionSearchHint
        ? translate("actions.connectHint", { submit: "Enter", search: connectionSearchHint, cancel: "Escape" })
        : translate("actions.connectHintNoSearch", { submit: "Enter", cancel: "Escape" })}</span>
      <button type="button" aria-label={translate("common.cancel")} onClick={/** Cancel only this captured visible-target session. */ () => { keyboardConnectRef.current = null; setKeyboardConnect(null); plugin.actionManager.closeSession(visibleConnectSession); }}><ObsidianIcon name="x" size={15} /></button>
    </div>}
    <span className="kplex-keyboard-announcement" aria-live="polite" aria-atomic="true">{keyboardSelection
      ? translate("hotkeys.selection", { label: keyboardNodes.find(node => node.id === keyboardSelection)?.label ?? "" }) : ""}</span>
    <PlexTypeSelectionStatus query={typeSelection.query} count={typeSelection.count} index={typeSelection.index} translate={translate} />
    {relationshipUpdating && <div className="kplex-relationship-updating" aria-live="polite" aria-busy="true"><ObsidianIcon name="loader-circle" size={16} /><span>{translate("graph.updatingRelationship")}</span></div>}
    <div className={`kplex-scene-tools${centralEditorMaximized || displayState.zen ? " is-suspended" : ""}`}>
    <PlexFind query={findQuery} focusRequest={findFocusRequest} visible={!centralEditorMaximized && !displayState.zen}
      includePath={findIncludePath} onIncludePathChange={/** A new vocabulary starts its own reveal cycle. */ (includePath) => { setFindIncludePath(includePath); setFindCursor(0); }}
      pathIcon={<ObsidianIcon name="folder-kanban" size={15} />} pathLabel={translate("find.includePath")}
      onApplyFilter={onApplyFindFilter} filterIcon={<ObsidianIcon name="list-filter" size={15} />} filterLabel={translate("find.applyFilter")}
      appliedFilterQuery={appliedFindFilterQuery} onClearFilter={onClearFindFilter}
      onChange={/** Start a fresh cycle for each edited term. */ (query) => { setFindQuery(query); setFindCursor(0); }}
      onNext={/** Cycle in either direction without global navigation. */ (backward) => setFindCursor((cursor) => cursor + (backward ? -1 : 1))}
      icon={<ObsidianIcon name="search" size={15} />} closeIcon={<ObsidianIcon name="x" size={14} />}
      label={translate("find.ariaLabel")} placeholder={translate("find.placeholder")} closeLabel={translate("find.close")}
      matchLabel={translate("find.matches", { count: findPaths.length })} />
    {!centralEditorMaximized && !displayState.zen && footprintsControl}
    </div>
    <svg ref={compassElement} className="kplex-compass-background" aria-hidden="true" focusable="false">
      {COMPASS_DIRECTIONS.map(/** Keep four stable decoration nodes; React never owns their animated points. */ direction => <polygon key={direction} points="" fill={colorValueCss(paintSettings.colorPreferences.compass.fills[direction],
        colorValueCss({kind: "theme", variable: COMPASS_COLOR_VARIABLES[direction]}, semanticColorCss(COMPASS_SEMANTIC_SLOTS[direction])))} />)}
    </svg>
    {viewFailed && <div className="kplex-view-error" role="status">{translate("view.failed")}
      <button type="button" onClick={() => viewSession?.recover()}>{translate("view.recover")}</button>
      {viewDefinition.hierarchy && <button type="button" onClick={/** A missing/renamed root has an explicit recovery path; attention never implicitly reroots it. */ () => {
        const page = index.get(activePath);if (page) runNodeAction("view.root.selected", page);
      }}>{translate("mindmap.useAttentionRoot")}</button>}
      {boundEditorBinding && <button type="button" data-kplex-close-bound-editor disabled={boundEditorBinding.closing}
        onClick={/** Hidden buffers remain recoverable through the same explicit save-aware action. */ () => {
          void plugin.actionManager.dispatch({id: "editor.collapse", source: "toolbar", surfaceId: actionSurfaceId, args: {bindingId: boundEditorBinding.id}});
        }}>{translate("actions.editor.collapse")}</button>}</div>}
    {viewSettings.showCanvasHints && !viewFailed && !keyboardConnect && !typeSelection.query && !relationshipUpdating &&
      <PlexCanvasHints ref={hints} key={elastic?.documentKey ?? viewLifetime} translate={translate} environment={tipEnvironment}
        bindings={tipBindings} nodes={renderedNodeMap} elastic={elastic} editingAreas={areaSettingsMode} resizingArea={Boolean(resizingArea)}
        editorOpen={Boolean(centralEditorPage)} selected={Boolean(keyboardSelection)} canOpenNode={canOpenNode}
        clickTogglesBranch={viewDefinition.hierarchy?.primary === "expand"}
        gatesVisible={Boolean(elastic) || scene.projection?.connectionPresentation !== "node-centers"}
        highlightRequiresAlt={viewSettings.hoverHighlightRequiresAlt}
        drop={connectorPreview?.tip ?? (propertyPreviewBounds ? "tips.category" : externalDropTip
          ?? (dropAreaZone === "center" ? "tips.navigate" : dropAreaZone ? "tips.relationshipReview" : null))} />}
    <div ref={cameraElement} className="kplex-camera" style={{ transform: `translate(${camera.current.x}px, ${camera.current.y}px) scale(${camera.current.scale})` }}>
      {scene.decorations && <ViewDecorations decorations={scene.decorations} translate={translate}
        counts={viewDecorationCounts(scene.decorations, scene.nodes, filterMatchedNodePaths, zoneDisplayLayouts)} />}
      <svg className="kplex-links" width="3200" height="2400" viewBox="-1600 -1200 3200 2400">
        <PlexArrowMarkers />
        {(scene.sectionTreeEdges ?? []).map((treeEdge) => {
          const source = renderedNodeMap.get(treeEdge.sourceOccurrence ?? treeEdge.sourcePath) ?? scene.nodes.find((node) => node.page.path === treeEdge.sourcePath);
          const target = renderedNodeMap.get(treeEdge.targetOccurrence ?? treeEdge.targetPath) ?? scene.nodes.find((node) => node.page.path === treeEdge.targetPath);
          if (!source || !target || !visibleNodePaths.has(source.page.path) || !visibleNodePaths.has(target.page.path)) return null;
          // Folder-tree geometry: each parent owns a vertical spine from its small bottom-left
          // structural port; the child receives one horizontal L-branch at its left-center edge.
          // This is intentionally orthogonal and never enters through the semantic top gate.
          const sourceInset = source.role === "center" ? 20 : 14;
          const sourceX = source.x - source.width / 2 + sourceInset;
          const sourceY = source.y + source.height / 2;
          const targetX = target.x - target.width / 2;
          const targetY = target.y;
          const d = `M ${sourceX} ${sourceY} L ${sourceX} ${targetY} L ${targetX} ${targetY}`;
          const sourceIsCenter = source.role === "center";
          return <g key={treeEdge.id}>
            <path className="kplex-section-tree-edge" d={d} fill="none" vectorEffect="non-scaling-stroke" />
            {sourceIsCenter && <rect
              className="kplex-section-root-port"
              x={sourceX - 3.5}
              y={sourceY - 3.5}
              width="7"
              height="7"
              rx="1.5"
              vectorEffect="non-scaling-stroke"
            />}
          </g>;
        })}
        {paintedEdges.map((edge) => <Edge
          key={edge.id}
          edge={edge}
          nodes={renderedNodeMap}
          viewportForNode={node => {const zone = areaForNode(node);return zone ? scene.zoneViewports[zone] : undefined;}}
          inverseArrowDirection={settings.inverseArrowDirection}
          connectorStyle={settings.connectorStyle}
          viewConnectorStyle={scene.projection?.connectorStyle}
          centerAnchored={scene.projection?.connectionPresentation === "node-centers"}
          spatial={Boolean(elastic)}
          labelBackground={NATIVE_LINK_LABEL_FILL}
          crossLinkOpacity={Math.max(0, Math.min(1, settings.crossLinkOpacity / 100))}
          highlighted={!connectDrag && (crossLinkPeek !== null && interaction.edgeIds.has(edge.id)
            || (finding ? matchesOntologyFind(findQuery, edge.style.showLabel ? relationLabel(edge.caption ?? edge.typeDefinition, edge.relationType === RelationType.DEFINED) ?? undefined : undefined) : interaction.edgeIds.has(edge.id)))}
          dimmed={connectDrag ? connectBlockedEdgeIds.has(edge.id) : !finding && hover !== null && !interaction.edgeIds.has(edge.id)}
          passive={Boolean(crossLinkPeek && !showCrossLinks && edge.isCrossLink)}
          onHover={(event) => { if (!connectDrag && !nodeDrag && !spatialPointer.current?.moved) scheduleEdgeHover(edge, event); }}
          onMove={(event) => { if (!connectDrag && !nodeDrag && !spatialPointer.current?.moved) moveEdgeHover(edge, event); }}
          onLeave={() => { if (!connectDrag && !nodeDrag && !spatialPointer.current?.moved) clearHoverIntent(true); }}
          onClick={/** Configured source navigation is explicit, never hover preparation or a drag continuation. */ event => {
            if (openConnectorSource(edge, event)) {event.preventDefault();event.stopPropagation();}
          }}
          onContextMenu={(event) => {
            event.preventDefault();
            event.stopPropagation();
            void showEdgeContextMenuAt(edge, event.clientX, event.clientY);
          }}
        />)}
        {expandedConnectors.map((connector) => <g key={`expanded-edge:${connector.key}`} className={`kplex-expanded-connector${expandedConnectorDimmed(connector) ? " is-dimmed" : ""}`}><g className="kplex-edge-paint"><path
          className="kplex-expanded-edge"
          d={connector.d}
          fill="none"
          stroke={connector.stroke}
          strokeWidth={connector.width}
          strokeDasharray={connector.dash}
          markerStart={connector.markerStart}
          markerEnd={connector.markerEnd}
          vectorEffect="non-scaling-stroke"
        /><EdgeLabel label={connector.style.showLabel?relationLabel(connector.caption??connector.definition,connector.relationType===RelationType.DEFINED):null} midpoint={connector.midpoint} style={connector.style} background={NATIVE_LINK_LABEL_FILL} /></g></g>)}
        {connectorPreview && !savedConnectorPortal && <path className="kplex-drag-connector" d={connectorPreview.path} fill="none" vectorEffect="non-scaling-stroke" />}
      </svg>

      {areaSettingsMode
        ? ZONES.map((zone) => {
          const area = scene.zoneAreas[zone];
          return area ? renderAreaFrame(zone, area) : null;
        })
        : visibleAreaZone && visibleArea ? renderAreaFrame(visibleAreaZone, visibleArea) : null}

      <div className="kplex-nodes">
        {standardNodes.filter((node) => !isDraggedNode(node) && visibleOccurrenceIds.has(occurrenceKey(node))).map((node) => renderNode(node, renderedNodeMap.get(occurrenceKey(node)) ?? node))}
        {ZONES.map((zone) => {
          const panel = scene.zoneViewports[zone];
          return panel ? renderScrollZone(zone, panel) : null;
        })}
        {settings.graphDepth === 2 && expandedClusters.map(renderExpandedCluster)}
        {draggedBaseNode && renderNode(draggedBaseNode, renderedNodeMap.get(draggedBaseNode.page.path) ?? draggedBaseNode)}
      </div>
    </div>

    {dropAreaZone && previewArea && viewport.current && <DropAreaPreview
      className={dropAreaZone === "center" ? "kplex-center-drop-preview is-navigation-drop-target" : `kplex-area-${dropAreaZone} is-relationship-drop-area`}
      left={camera.current.x + previewArea.left * camera.current.scale - centerPreviewPadding}
      top={camera.current.y + previewArea.top * camera.current.scale - centerPreviewPadding}
      width={previewArea.width * camera.current.scale + centerPreviewPadding * 2}
      height={previewArea.height * camera.current.scale + centerPreviewPadding * 2}
      shapePath={dropPreviewPath(declaredPreviewArea ? scene.zoneAreas[declaredPreviewArea.id] : undefined)}
      viewportWidth={viewport.current.clientWidth} viewportHeight={viewport.current.clientHeight}
    />}
    {propertyPreviewBounds && viewport.current && <DropAreaPreview className="is-property-drop-target"
      left={camera.current.x + propertyPreviewBounds.left * camera.current.scale} top={camera.current.y + propertyPreviewBounds.top * camera.current.scale}
      width={propertyPreviewBounds.width * camera.current.scale} height={propertyPreviewBounds.height * camera.current.scale}
      shapePath={dropPreviewPath(propertyPreviewBounds)}
      viewportWidth={viewport.current.clientWidth} viewportHeight={viewport.current.clientHeight} />}

    {centralEditorPage && displayedEditorNode && <div
      ref={centralEditorOverlayElement}
      data-kplex-editor-binding={boundEditorBinding?.id}
      data-kplex-editor-occurrence={boundEditorBinding?.occurrenceId}
      inert={readOnly || boundEditorConcealed || undefined}
      className={`kplex-central-editor-overlay${centralEditorMaximized ? " is-maximized" : ""}${editorClip ? " is-area-clipped" : ""}`}
      style={{
        ...editorOverlayFrame(displayedEditorNode, camera.current, viewportSize, centralEditorMaximized),
        visibility: boundEditorConcealed ? "hidden" : undefined,
        "--kplex-editor-camera-scale": camera.current.scale,
      } as CSSProperties}
      onContextMenu={(event: MouseEvent<HTMLDivElement>) => event.stopPropagation()}
    >
      <CentralNodeEditor
        key={boundEditorBinding?.id ?? centralEditorPage.path}
        bindingId={boundEditorBinding?.id}
        onCloseReady={close => {
          const registration = {id: boundEditorBinding?.id ?? centralEditorPage.path, close}; boundEditorClose.current = registration;
          return () => {if (boundEditorClose.current === registration) boundEditorClose.current = null;};
        }}
        plugin={plugin}
        hostLeaf={hostLeaf}
        canEdit={canEditCanvas}
        page={centralEditorPage}
        defaultMode={boundEditorBinding?.mode ?? settings.centralNodeMarkdownMode}
        maximized={centralEditorMaximized}
        allowMaximize={centralEditorCanMaximize}
        activateHostLeafOnInteraction={surface === "sidepanel" || Platform.isMobile}
        onModeChange={mode => boundEditorBinding ? viewSession?.editors.setMode(boundEditorBinding.id, mode) : onCentralNodeModeChange(mode)}
        onMaximizedChange={setCentralEditorMaximizedState}
        onLayout={syncCentralEditorOverlay}
        onCollapse={collapseCentralEditor}
        onOpenMenu={/** Reuse the exact central node's context policy and owning view menu. */ (button) => {
          const bounds = button.getBoundingClientRect();
          showNodeContextMenuAt(displayedEditorNode, bounds.left, bounds.bottom);
        }}
        onNavigate={(nextFile) => {
          const target = index.get(nextFile.path);
          if (target) onActivate(target);
        }}
        translate={translate}
      />
    </div>}

    {edgeHoverTooltip && <div
      className="kplex-edge-hover-tooltip"
      role="tooltip"
      style={{ left: edgeHoverTooltip.left, top: edgeHoverTooltip.top }}
    >{edgeHoverTooltip.text}</div>}

    <LayoutControls width={viewportSize.width} height={viewportSize.height} expanded={layoutControlsOpen} toggle={
      <button type="button" className="kplex-icon-button kplex-layout-toggle" aria-label={translate("graph.configureLayout")}
        aria-expanded={layoutControlsOpen} aria-pressed={layoutControlsOpen}
        onClick={/** Keep configuration local to this view; hidden sliders are unmounted. */ () => void plugin.actionManager.dispatch({ id: "view.layout-controls", source: "toolbar", surfaceId: actionSurfaceId })}>
        <ObsidianIcon name="sliders-horizontal" size={16} />
      </button>
      }>
      {ClassicControls && <ClassicControls values={settings} translate={translate} onValue={changeLayoutValue} onSimplified={changeSimplifiedLayout}
        simplifiedHint={`${translate("layout.simplifiedHelp")} ${translate("layout.arrangementScope", {
          device: translate(`typography.${typographyDevice}`), surface: translate(lateralArrangementSurface(surface) === "leaf" ? "layout.mainTab" : "layout.sidepanel"),
        })}`} />}
      <CanvasViewLayoutControls key={`${viewDefinition.id}:${viewLifetime}`} controls={contributedLayoutControls} configuration={configuredLayout} translate={translate} onChange={changeViewLayoutValue}
        readValue={control => readViewConfigurationAt(viewDefinition, settings.canvasViewSettings ?? {}, control)} />
      <div className="kplex-density-axes">
      <div className="kplex-typography-group">
      <div className="kplex-typography-scope">
        <span>{translate("typography.scopeHint", { device: translate(`typography.${typographyDevice}`),
          state: translate(TYPOGRAPHY_FIELDS.some(/** A value equal to the shared default still counts as explicit customization. */ field => Object.prototype.hasOwnProperty.call(plugin.settings.typographyProfiles[typographyDevice] ?? {}, field)) ? "typography.customizedShort" : "typography.inheritedShort") })}</span>
        <button aria-label={translate("typography.resetAll")} onClick={/** Reset invalidates only device values; pending storage can never resurrect a prior input. */ () => {
          if (typographySave.current) typographySave.current.window.clearTimeout(typographySave.current.id);
          typographySave.current = null; typographyDraft.current = null;
          suppressLayoutMotionUntil.current = Date.now() + 800;
          suppressAutoFitUntil.current = Date.now() + 1200;
          sceneMotion.cancelAll(); preserveCameraOnNextLayout.current = true;
          void plugin.resetTypographyOverride(typographyDevice);
        }}><ObsidianIcon name="rotate-ccw" size={11} /></button>
      </div>
      <div className="kplex-typography-controls">
        <div className="kplex-density-axes">
        <LayoutSlider label={translate("graph.baseFontSize")} caption={translate("graph.baseFontSizeShort")}
          hint={typographyHint("baseFontSize", translate("settings.ui.base.font.size.help"))} icon={<ObsidianIcon name="type" size={11} />}
          value={settings.baseFontSize} displayValue={settings.baseFontSize.toFixed(1)} min={TYPOGRAPHY_LIMITS.baseFontSize.min} max={TYPOGRAPHY_LIMITS.baseFontSize.max} step={TYPOGRAPHY_LIMITS.baseFontSize.step}
          onChange={/** Scale this device typography while keeping style proportions. */ (value) => changeTypography({ baseFontSize: value })} />
        <LayoutSlider label={translate("settings.ui.max.label.length")} caption={translate("typography.labelLengthShort")}
          hint={typographyHint("maxLabelLength", translate("settings.ui.max.label.length.help"))} icon={<ObsidianIcon name="text" size={11} />}
          value={settings.baseNodeStyle.maxLabelLength ?? 30} displayValue={String(settings.baseNodeStyle.maxLabelLength ?? 30)}
          min={TYPOGRAPHY_LIMITS.maxLabelLength.min} max={TYPOGRAPHY_LIMITS.maxLabelLength.max} step={TYPOGRAPHY_LIMITS.maxLabelLength.step}
          onChange={/** Change the device character budget independently of either density axis. */ value => changeTypography({ maxLabelLength: value })} />
        <LayoutSlider label={translate("settings.ui.maximum.node.width")} caption={translate("graph.maximumNodeWidthShort")}
          hint={typographyHint("maxWidth", translate("typography.deviceWidthHelp"))} icon={<ObsidianIcon name="between-horizontal-start" size={11} />}
          value={settings.baseNodeStyle.maxWidth ?? 286} displayValue={String(settings.baseNodeStyle.maxWidth ?? 286)} min={TYPOGRAPHY_LIMITS.maxWidth.min} max={TYPOGRAPHY_LIMITS.maxWidth.max} step={TYPOGRAPHY_LIMITS.maxWidth.step}
          onChange={/** Override this device regular-node width before explicit style precedence. */ (value) => changeTypography({ maxWidth: value })} />
        </div>
        <LayoutCheckbox label={translate("settings.ui.wrap.node.labels")} checked={settings.wrapNodeLabels}
          hint={typographyHint("wrapNodeLabels", translate("settings.ui.wrap.node.labels.help"))} controlId="wrap-node-labels"
          onChange={/** Set this device fixed two-line label setting. */ enabled => changeTypography({wrapNodeLabels: enabled})} />
      </div>
      </div>
      <LayoutSlider label={translate("graph.nodeThumbnailSize")} caption={translate("graph.nodeThumbnailSize")}
        icon={<ObsidianIcon name="image" size={11} />} value={settings.nodeThumbnailSize ?? NODE_THUMBNAIL_SIZE.nodeThumbnailSize.default}
        displayValue={String} {...NODE_THUMBNAIL_SIZE.nodeThumbnailSize}
        onChange={/** Resize inline images and video frames, reserving room in automatically placed nodes. */ value => changeThumbnailSize("nodeThumbnailSize", value)} />
      <LayoutSlider label={translate("graph.nodeThumbnailHoverSize")} caption={translate("graph.nodeThumbnailHoverSize")}
        icon={<ObsidianIcon name="scan" size={11} />} value={settings.nodeThumbnailHoverSize ?? NODE_THUMBNAIL_SIZE.nodeThumbnailHoverSize.default}
        displayValue={String} {...NODE_THUMBNAIL_SIZE.nodeThumbnailHoverSize}
        onChange={/** Resize only the enlarged frame shown on hover. */ value => changeThumbnailSize("nodeThumbnailHoverSize", value)} />
      </div>
    </LayoutControls>

    <div className="kplex-zoom-controls">
      <button type="button" aria-label={translate("actions.view.export.image")} disabled={viewFailed || !scene.nodes.length}
        onClick={/** Capture this canvas through the same action as its menu and palette. */ event => {event.stopPropagation();void plugin.actionManager.dispatch({id: "view.export.image", source: "toolbar", surfaceId: actionSurfaceId});}}><ObsidianIcon name="image" size={16} /></button>
      {viewDefinition.hierarchy && <>
        {activePath !== sceneScope && <button type="button" aria-label={translate("mindmap.useAttentionRoot")}
          onClick={/** External navigation keeps this map intact; only this explicit action adopts the current note as its new root. */ event => {
            event.stopPropagation();const page=index.get(activePath);if(page)runNodeAction("view.root.selected",page);
          }}><ObsidianIcon name="git-fork" size={16} /></button>}
        <button type="button" aria-label={translate("actions.branches.expand-generation")}
          disabled={!preparedDefinitionScene?.projection?.occurrences.some(row => row.branch?.canExpand && !row.branch.expanded)}
          onClick={/** Bounded next frontier is a shared action, not recursive source work in the control. */ event => {event.stopPropagation();runGenerationAction("branches.expand-generation");}}><ObsidianIcon name="list-plus" size={16} /></button>
        <button type="button" aria-label={translate("actions.branches.collapse-generation")}
          disabled={!preparedDefinitionScene?.projection?.occurrences.some(row => row.branch?.canExpand && row.branch.expanded)}
          onClick={/** Collapsing a generation uses the same exact editor-removal guard as one branch. */ event => {event.stopPropagation();runGenerationAction("branches.collapse-generation");}}><ObsidianIcon name="list-minus" size={16} /></button>
      </>}
      <button aria-label={translate("graph.zoomIn")} onClick={(e: MouseEvent<HTMLButtonElement>) => { e.stopPropagation(); void plugin.actionManager.dispatch({ id: "view.zoom-in", source: "toolbar", surfaceId: actionSurfaceId }); }}><ObsidianIcon name="zoom-in" size={16} /></button>
      <button aria-label={translate("graph.zoomOut")} onClick={(e: MouseEvent<HTMLButtonElement>) => { e.stopPropagation(); void plugin.actionManager.dispatch({ id: "view.zoom-out", source: "toolbar", surfaceId: actionSurfaceId }); }}><ObsidianIcon name="zoom-out" size={16} /></button>
      <button aria-label={translate("graph.fitGraph")} onClick={(e: MouseEvent<HTMLButtonElement>) => { e.stopPropagation(); void plugin.actionManager.dispatch({ id: "view.fit", source: "toolbar", surfaceId: actionSurfaceId }); }}><ObsidianIcon name="focus" size={16} /></button>
      {fullscreenAvailable && <button type="button" data-kplex-display-control="fullscreen" aria-pressed={displayState.fullscreen} aria-label={translate(displayState.fullscreen ? "actions.exitFullscreen" : "actions.enterFullscreen")} onClick={/** Dispatch the view-owned fullscreen action through the unified manager. */ event => { event.stopPropagation(); void plugin.actionManager.dispatch({ id: "view.fullscreen.toggle", source: "toolbar", surfaceId: actionSurfaceId }); }}><ObsidianIcon name={displayState.fullscreen ? "minimize" : "maximize"} size={16} /></button>}
      <button type="button" data-kplex-display-control="zen" aria-pressed={displayState.zen} aria-label={translate(displayState.zen ? "actions.exitZen" : "actions.enterZen")} onClick={/** Zen remains independent from native viewport coverage. */ event => { event.stopPropagation(); void plugin.actionManager.dispatch({ id: "view.zen.toggle", source: "toolbar", surfaceId: actionSurfaceId }); }}><ObsidianIcon name={displayState.zen ? "shrink" : "expand"} size={16} /></button>
    </div>
  </div>;
}
