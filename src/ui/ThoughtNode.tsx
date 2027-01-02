/**
 * Plex node and gate presentation with localized accessibility and interaction hints. Uncertified
 * counts display lower bounds; count completeness never grants relationship editing coverage. Physical gate
 * labels are layout copy. Restore node hover only on an actual return from its gate.
 * Semantic roles, coverage and drag effects belong to callers. Keyboard selection
 * is distinct from the central node and uses caller-supplied occurrence identity. Visible text shares
 * the density-independent geometry limit, preserving prefixes, ellipsis and center allowance.
 * The final image boundary rechecks consent before producing a src, including retained cached props.
 * Automatic URL previews delegate to the injected viewport/consent-aware image lease; this node
 * never acquires network or source data and retains the ordinary label and icon on failure.
 * The inline image or video fits the existing node box, with one shared frame size on hover.
 * The shared compact tooltip shows the node's location. A referenced accessible name retains
 * the visible label and contextual details alongside independent gate hints and page previews.
 * Optional native body dragging or a dedicated export handle delegate the same host payload.
 * Corner actions receive the original stopped click event so caller-owned modifier intent survives.
 * Relation groups replace ordinary gates with an external member count and an unfold accessible name.
 * Revalidation retains only this mounted node's unchanged badge text as cached presentation;
 * native incarnation/value changes retire it, independently of index and relationship-write proof.
 * Branch chevrons and Markdown section plus/minus controls remain separate, with shared gesture
 * isolation and caller-owned actions. This component owns neither traversal nor source loading.
 */
import {nodeThumbnailVerticalInsets, physicalGateStats} from "./plexViews/measurement";
import {nodePropertyFontSize} from "../core/plex/nodeProperties";
import {NodePropertyCaption} from "./NodePropertyCaption";
import {thoughtCornerRadius} from "./plexViews/nodeConnections";
import { useId, type CSSProperties, type DragEvent as ReactDragEvent, type MouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import type { GateSide, NodeVisual, PositionedNode } from "../types";
import {MeasuredNodeBadge} from "./plexViews/MeasuredNodeBadge";
import {NodeStatus} from "./features/NodeStatus";
import { canvasNodeIcons, nodePaint, nodePaintFallbacks } from "../index/style";
import {nodeTextPaint} from "./nodeTextContrast";
import type { KplexSettings } from "../settings";
import { nodeLabelFontSize, gateDiameter } from "./layout";
import {PlexGate, PlexNodeCard, PlexNodeLabel, PlexNodeText} from "./features/PlexPaint";
import {nodeTooltipPath} from "./nodeTooltipPath";
import { ObsidianIcon } from "./ObsidianIcon";
import type { Translator } from "../lang";
import {DEFAULT_GATE_ROLES, formatGateAnalytics, gateTooltipAttributes} from "./gateTooltipPresentation";
import {gateTooltipRef} from "./features/gateTooltipContent";
import type {GateAnalytics, GateAnalyticsRole} from "../core/plex/gateAnalytics";
import { canDisplayNodeImage, NODE_THUMBNAIL_SIZE } from "../core/plex/nodeImagePolicy";
import {NodeVisualImage} from "./features/NodeVisualImage";
import type {LocalVideoThumbnailLoader} from "../application/localVideoThumbnail";
import type {ThumbnailLoader} from "../application/youtubeThumbnails";
import { useGateCountPresentation } from "./useGateCountPresentation";
import { TooltipButton } from "./components/TooltipButton";

/** One caller-owned disclosure action. Separate branch/section instances share event isolation,
 * while their appearance and accessible labels preserve the distinction between the two jobs. */
type ThoughtDisclosure = {kind?: "branch" | "spatial" | "more"; hasChildren: boolean; expanded: boolean; hiddenDescendantCount: number; disabled?: boolean;
  onToggle: () => void; expandedTitle?: string; foldedTitle?: string};

const GATES: GateSide[] = ["top", "bottom", "left", "right"];
export type ConnectionDragState = "normal" | "candidate" | "blocked" | "origin";

/** Render localized nodes and gates, preserving hover boundaries across pointer capture and
 * withholding denied image destinations before any DOM src assignment. */
export function ThoughtNode({
  node,
  settings,
  selected,
  keyboardSelected = false,
  groupSelected = false,
  keyboardId,
  highlighted,
  dimmed,
  highlightedGates,
  hideGates = false,
  contextualGates = false,
  spatialId,
  spatialAnchored,
  dragging,
  folderDropTarget,
  flair = false,
  connectionState = "normal",
  onActivate,
  onOpen,
  onHoverNode,
  onHoverGate,
  readGateAnalytics,
  onHoverEnd,
  onHoverPreview,
  onGatePointerDown,
  onNodePointerDown,
  nativeDraggable = false,
  nativeExport,
  spatialActions,
  onNativeDragStart,
  onNativeDragEnd,
  onContextMenu,
  sectionFold,
  branchFold,
  spatialLoadMore,
  branchStatus,
  branchStatusHint,
  badgeColorRevision = 0,
  visual,
  thumbnailLoader,
  localVideoThumbnails,
  content,
  cornerAction,
  translate,
}: {
  node: PositionedNode;
  settings: KplexSettings;
  selected: boolean;
  keyboardSelected?: boolean;
  groupSelected?: boolean;
  keyboardId?: string;
  highlighted: boolean;
  dimmed: boolean;
  highlightedGates: ReadonlySet<GateSide>;
  /** Scene-scoped appearance only; canonical ports/counts and node actions remain available. */
  hideGates?: boolean;
  /** Show the normal gates on hover or selection instead of drawing an alternate control. */
  contextualGates?: boolean;
  spatialId?: string;
  spatialAnchored?: boolean;
  dragging?: boolean;
  folderDropTarget?: boolean;
  flair?: boolean;
  connectionState?: ConnectionDragState;
  onActivate: (node: PositionedNode, event: MouseEvent<HTMLDivElement>) => void;
  onOpen: (node: PositionedNode, event: MouseEvent<HTMLDivElement>) => void;
  onHoverNode: (node: PositionedNode, event: ReactPointerEvent) => void;
  onHoverGate: (node: PositionedNode, gate: GateSide, event: ReactPointerEvent) => void;
  readGateAnalytics?: (role: GateAnalyticsRole, expectedCount?: number) => GateAnalytics | null;
  onHoverEnd: () => void;
  onHoverPreview: (node: PositionedNode, target: HTMLElement, event: PointerEvent) => void;
  onGatePointerDown: (node: PositionedNode, gate: GateSide, event: ReactPointerEvent<HTMLSpanElement>) => void;
  onNodePointerDown: (node: PositionedNode, event: ReactPointerEvent<HTMLDivElement>) => void;
  nativeDraggable?: boolean;
  nativeExport?: Readonly<{label: string; icon?: string; activate: () => void}>;
  spatialActions?: Readonly<{label: string; open: () => void}>;
  onNativeDragStart?: (node: PositionedNode, event: ReactDragEvent<HTMLDivElement>) => void;
  onNativeDragEnd?: () => void;
  onContextMenu?: (node: PositionedNode, event: MouseEvent<HTMLDivElement>) => void;
  visual?: NodeVisual;
  /** Native composition supplies consent-aware video transport; ordinary images require none. */
  thumbnailLoader?: ThumbnailLoader;
  /** The local preview uses the same thumbnail slot after explicit imagery wins. */
  localVideoThumbnails?: LocalVideoThumbnailLoader<NonNullable<PositionedNode["page"]["file"]>, Document>;
  content?: ReactNode;
  cornerAction?: {
    icon: string;
    label: string;
    disabled?: boolean;
    onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  };
  translate: Translator;
  sectionFold?: ThoughtDisclosure;
  branchFold?: ThoughtDisclosure;
  spatialLoadMore?: ThoughtDisclosure;
  /** Optional hierarchy coverage/reference label; canonical note text and editor content are unchanged. */
  branchStatus?: string;
  /** Explanation of coverage/cycle status, independent of counts and relationship authority. */
  branchStatusHint?: string;
  badgeColorRevision?: number;
}) {
  const accessibleNameId = useId();
  const gateStats = physicalGateStats(node);
  const gateLabels = useGateCountPresentation(node.page.path, gateStats, !!(node.page.isTag || node.page.isFolder), settings.showNeighborCount, node.page.file);
  // Cached props can outlive resolution. Remove the image before React can assign a denied src.
  if (visual && !canDisplayNodeImage(visual.path, settings.allowRemoteNodeImages)) visual = undefined;
  const file = node.page.file;
  const localVideo = !content && !visual && file && settings.generateLocalVideoThumbnails
    && localVideoThumbnails?.eligible(file) ? file : undefined;
  const hasVisual = Boolean(visual || localVideo);
  const style = node.style;
  const isSection = node.page.transient?.kind === "section";
  const group = node.page.transient?.kind === "group" ? node.page.transient : null;
  const strokeStyle = style.strokeStyle === "dashed" ? "dashed" : style.strokeStyle === "dotted" ? "dotted" : "solid";
  const prefix = style.prefix ?? "";
  const label = `${prefix}${node.label}`;
  const click = (e: MouseEvent<HTMLDivElement>) => { e.stopPropagation(); onActivate(node, e); };
  const disclosureIcon = (fold: ThoughtDisclosure): string => {
    if (fold.kind === "more") return "list-plus";
    if (fold.kind === "spatial") return fold.expanded ? "minus" : "plus";
    return fold.expanded ? "chevron-down" : "chevron-right";
  };
  /** Both controls stop native-body gestures before dispatching their distinct shared action. */
  const disclosure = (fold: ThoughtDisclosure | undefined, branch = false): ReactNode => {
    if (!fold?.hasChildren) return null;
    const showGlyph = branch || fold.kind === "branch";
    const label = fold.expanded ? fold.expandedTitle ?? translate("node.foldSectionChildren")
      : `${fold.foldedTitle ?? translate("node.unfoldSectionChildren")}${fold.hiddenDescendantCount ? ` · ${translate("node.hiddenCount", {count: fold.hiddenDescendantCount})}` : ""}`;
    const props = {
      className: `kplex-section-fold-handle${showGlyph ? " is-branch-disclosure" : ""}${fold.kind === "spatial" || fold.kind === "more" ? " is-spatial-disclosure" : ""}${fold.kind === "more" ? " is-more-disclosure" : ""}${branch && node.controlReserve ? " has-expanded-hit-target" : ""}${fold.expanded ? " is-expanded" : " is-folded"}`,
      disabled: fold.disabled,
      onPointerDown: /** Disclosure input never starts node dragging. */ (e: ReactPointerEvent<HTMLButtonElement>) => { e.preventDefault();e.stopPropagation(); },
      onClick: /** Exactly one caller action; note activation cannot receive this click. */ (e: MouseEvent<HTMLButtonElement>) => { e.preventDefault();e.stopPropagation();fold.onToggle(); },
      onDoubleClick: /** A disclosure cannot also open the document. */ (e: MouseEvent<HTMLButtonElement>) => { e.preventDefault();e.stopPropagation(); },
    };
    const glyph = showGlyph && <span className="kplex-branch-disclosure-symbol"><ObsidianIcon name={disclosureIcon(fold)} size={12} /></span>;
    return fold.kind === "more" ? <TooltipButton {...props} label={label}>{glyph}</TooltipButton>
      : <button {...props} type="button" aria-expanded={fold.expanded} aria-label={label}>{glyph}</button>;
  };
  const fallbacks = nodePaintFallbacks(node), paint = nodePaint(style, fallbacks);
  const textPaint = nodeTextPaint(style, paint, fallbacks);
  const gateSize = gateDiameter(style);
  const visualLimit = hasVisual ? Math.max(1, Math.min(node.width - (visual?.mode === "replace" ? 28 : 44),
    node.height - nodeThumbnailVerticalInsets(settings, style.strokeWidth, node.propertyLines))) : undefined;
  const nodeCss = {
    background: isSection || content ? undefined : paint.background,
    color: isSection || content ? undefined : textPaint.color,
    borderColor: isSection || content ? undefined : paint.border,
    borderWidth: isSection ? undefined : `${style.strokeWidth ?? 1}px`,
    borderStyle: isSection ? undefined : strokeStyle,
    borderRadius: isSection ? undefined : thoughtCornerRadius(style, node.role === "center"),
    fontSize: `${nodeLabelFontSize(style.fontSize ?? 18, node.role === "center", settings.baseFontSize)}px`,
    "--kplex-node-property-font-size": `${nodePropertyFontSize(settings.propertyFontSize)}px`,
    "--kplex-gate-size": `${gateSize}px`,
    "--kplex-gate-stroke": paint.gateStroke,
    "--kplex-gate-fill": paint.gateFill,
    "--kplex-section-level": String(node.page.transient?.kind === "section" ? (node.page.transient.level ?? 1) : 0),
    "--kplex-node-visual-limit": visualLimit === undefined ? undefined : `${visualLimit}px`,
    "--kplex-node-thumbnail-size": hasVisual ? `${settings.nodeThumbnailSize ?? NODE_THUMBNAIL_SIZE.nodeThumbnailSize.default}px` : undefined,
    "--kplex-node-thumbnail-hover-size": hasVisual ? `${settings.nodeThumbnailHoverSize ?? NODE_THUMBNAIL_SIZE.nodeThumbnailHoverSize.default}px` : undefined,
  } as CSSProperties;

  const classes = [
    selected ? "is-selected" : "",
    keyboardSelected ? "is-keyboard-selected" : "",
    groupSelected ? "is-group-selected" : "",
    contextualGates ? "has-contextual-gates" : "",
    spatialId ? "is-spatial-card" : "",
    spatialAnchored ? "is-spatial-anchored" : "",
    highlighted ? "is-highlighted" : "",
    dimmed ? "is-dimmed" : "",
    dragging ? "is-dragging" : "",
    folderDropTarget ? "is-folder-drop-target" : "",
    flair ? "is-new-flair" : "",
    connectionState !== "normal" ? `is-connect-${connectionState}` : "",
    node.page.isFolder || node.page.isTag ? "is-structural-thought" : "",
    isSection ? "is-kplex-section" : "",
    group ? "is-relation-group" : "",
    hasVisual ? "has-node-visual" : "",
    content ? "has-embedded-content" : "",
    visual?.mode === "replace" ? "is-node-image-only" : "",
  ].filter(Boolean).join(" ");

  const icon = canvasNodeIcons(node.page, style).map(name => <ObsidianIcon key={name} name={name}
    size={node.role === "center" ? 18 : 13} className="kplex-node-icon" />);
  const labelElement = <PlexNodeLabel wrap={settings.wrapNodeLabels}>
      {node.page.transient?.kind === "section"
        ? <span className="kplex-section-heading-mark" aria-hidden="true">{(() => {
          const level = node.page.transient?.level ?? 1;
          return level <= 3 ? "#".repeat(level) : `H${level}`;
        })()}</span>
        : <>
          {visual?.mode === "thumbnail" && <span className="kplex-node-visual is-thumbnail">
            <NodeVisualImage {...visual} alt="" allowRemote={settings.allowRemoteNodeImages} loader={thumbnailLoader} />
          </span>}
          {localVideo ? <span className="kplex-node-visual is-thumbnail kplex-local-video-visual">
            {icon}
            <NodeVisualImage src="" path={node.page.path} alt="" allowRemote={false} localFile={localVideo} localLoader={localVideoThumbnails} />
          </span> : visual?.mode !== "replace" ? icon : null}
        </>}
      {visual?.mode === "replace"
        ? <span className="kplex-node-visual is-replace">
          <NodeVisualImage {...visual} allowRemote={settings.allowRemoteNodeImages} loader={thumbnailLoader} />
        </span>
        : <PlexNodeText label={label} maximum={style.maxLabelLength} center={node.role === "center"} />}
    </PlexNodeLabel>;

  return <PlexNodeCard bounds={node} semanticRole={node.role}
    className={classes}
    style={nodeCss}
    data-kplex-auto-contrast={isSection || content ? undefined : textPaint.contrast}
    data-kplex-path={node.page.path}
    data-kplex-node-tooltip={group ? undefined : nodeTooltipPath(node.page.file?.path ?? node.page.url
      ?? node.page.transient?.actualPath ?? node.page.transient?.sourcePath ?? node.page.path)}
    data-kplex-spatial-id={spatialId}
    role={group ? "button" : undefined}
    aria-label={group ? translate("groups.unfold", { name: node.label, count: group.groupMembers?.length ?? 0 }) : undefined}
    data-kplex-keyboard-id={keyboardId}
    aria-current={keyboardSelected ? "true" : undefined}
    data-kplex-group-selected={groupSelected || undefined}
    draggable={nativeDraggable}
    onDragStart={/** Legacy bodies and explicit export handles delegate the same exact occurrence. */ (event: ReactDragEvent<HTMLDivElement>) => {
      const target = event.target as Element;
      if (target.closest(".kplex-thought-embedded-content")) return;
      const handle = target.closest("[data-kplex-link-export]");
      if (!(handle && nativeExport) && (!nativeDraggable || target.closest("button, [data-kplex-gate]"))) {
        event.preventDefault();
        return;
      }
      onNativeDragStart?.(node, event);
    }}
    onDragEnd={/** Native completion may already have released the host; the caller's cleanup is idempotent. */ () => onNativeDragEnd?.()}
    onPointerDown={(e: ReactPointerEvent<HTMLDivElement>) => { onNodePointerDown(node, e); }}
    onPointerEnter={(e: ReactPointerEvent<HTMLDivElement>) => {
      onHoverNode(node, e);
      // The surface retains this occurrence so Ctrl/Cmd also works after the pointer stops.
      onHoverPreview(node, e.currentTarget, e.nativeEvent);
    }}
    onPointerLeave={() => { onHoverEnd(); }}
    onClick={click}
    onDoubleClick={(e: MouseEvent<HTMLDivElement>) => { e.stopPropagation(); onOpen(node, e); }}
    onContextMenu={(e: MouseEvent<HTMLDivElement>) => {
      const target = e.target as Element;
      if (target.closest("button, [data-kplex-gate]")) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (onContextMenu) {
        e.preventDefault();
        e.stopPropagation();
        onContextMenu(node, e);
      }
    }}
    aria-labelledby={group ? undefined : accessibleNameId}
  >
    <span id={accessibleNameId} className="kplex-accessible-name">{group ? node.label : translate("node.accessibleLabel", { label: node.label, path: node.page.path })}
      {node.propertyLines?.map(row => ` ${row.field}: ${row.text}.`).join("")}
      {node.viewBadge ? ` ${node.viewBadge.label}. ${node.viewBadge.description ?? node.viewDescription ?? ""}` : node.viewDescription ? ` ${node.viewDescription}` : ""}
      {branchStatus ? ` ${branchStatus}. ${branchStatusHint ?? ""}` : ""}</span>
    {node.viewBadge && <MeasuredNodeBadge badge={node.viewBadge} colorRevision={badgeColorRevision} />}
    {content ? <div
      className="kplex-thought-embedded-content"
      onPointerDown={(e: ReactPointerEvent<HTMLDivElement>) => e.stopPropagation()}
      onClick={(e: MouseEvent<HTMLDivElement>) => e.stopPropagation()}
      onDoubleClick={(e: MouseEvent<HTMLDivElement>) => e.stopPropagation()}
      onContextMenu={(e: MouseEvent<HTMLDivElement>) => e.stopPropagation()}
    >{content}</div> : (node.propertyLines?.length ? <span className="kplex-thought-caption">{labelElement}<span className="kplex-node-properties">
      {node.propertyLines.map(/** The same distinct label/icon/value parts are measured by all canvas layouts. */ row => <NodePropertyCaption key={row.field} line={row} />)}
    </span></span> : labelElement)}
    {cornerAction && <button
      type="button"
      className="kplex-thought-corner-action"
      aria-label={cornerAction.label}
      disabled={cornerAction.disabled}
      onPointerDown={(e: ReactPointerEvent<HTMLButtonElement>) => { e.stopPropagation(); }}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        e.preventDefault();
        e.stopPropagation();
        cornerAction.onClick(e);
      }}
    ><ObsidianIcon name={cornerAction.icon} size={10} /></button>}
    {nativeExport && <TooltipButton className="kplex-thought-link-export" label={nativeExport.label} draggable
      data-kplex-link-export="true"
      onPointerDown={/** An export starts native HTML dragging and never a spatial body gesture. */ event => event.stopPropagation()}
      onClick={/** Click, touch and keyboard use the existing clipboard or Move action. */ event => {
        event.stopPropagation();
        nativeExport.activate();
      }}
      onDoubleClick={/** Export is independent of native document opening. */ event => event.stopPropagation()}
    ><ObsidianIcon name={nativeExport.icon ?? "link-2"} size={13} /></TooltipButton>}
    {spatialAnchored && <span className="kplex-thought-anchor" role="img" aria-label={translate("elastic.anchorHint")}
      data-kplex-control-tooltip><ObsidianIcon name="anchor" size={12} /></span>}
    {spatialActions && <TooltipButton className="kplex-thought-spatial-actions" label={spatialActions.label}
      data-kplex-spatial-actions aria-haspopup="menu"
      onPointerDown={/** The utility control never starts a card or Canvas drag. */ event => event.stopPropagation()}
      onClick={/** Open the card's explicit actions without activating the card a second time. */ event => {
        event.stopPropagation();
        spatialActions.open();
      }}
      onDoubleClick={/** Opening a menu is independent of native document opening. */ event => event.stopPropagation()}
    ><ObsidianIcon name="ellipsis" size={15} /></TooltipButton>}
    {disclosure(sectionFold)}
    {disclosure(branchFold, true)}
    {disclosure(spatialLoadMore, true)}
    {branchStatus && node.viewBadge?.presentation !== "status" && <NodeStatus label={branchStatus} description={branchStatusHint} />}
    {group && <span className="kplex-group-count" aria-hidden="true">{group.groupMembers?.length}</span>}
    {!group && !hideGates && GATES.filter(gate => !node.physicalPorts || Boolean(node.physicalPorts[gate])).map((gate) => {
      // Structural nodes have no lateral relationship vocabulary, even before other counts close.
      const role = node.peerPort?.side === gate ? "peer" : node.physicalPorts?.[gate] ?? DEFAULT_GATE_ROLES[gate];
      const kind = node.page.isTag ? "tag" : node.page.isFolder ? "folder" : undefined;
      const structuralLateral = kind && (role === "left" || role === "right" || role === "peer");
      const stat = structuralLateral ? {visibleCount: 0, hasAny: false, complete: true} : gateStats[gate];
      const gateDisabled = Boolean(node.page.transient);
      return <PlexGate key={gate} side={gate} connected={stat.hasAny} highlighted={highlightedGates.has(gate)}
          disabled={gateDisabled} count={gateLabels[gate].text}
          ref={readGateAnalytics ? gateTooltipRef(/** Resolve provenance only when the shared tooltip becomes visible. */ () =>
            formatGateAnalytics(readGateAnalytics(role, stat.countUnavailable ? undefined : stat.shownCount ?? stat.visibleCount), role, translate)) : undefined}
          onPointerEnter={(e: ReactPointerEvent<HTMLSpanElement>) => { e.stopPropagation(); onHoverGate(node, gate, e); }}
          onPointerLeave={/** A captured gate can release directly over empty canvas or another node. */ (e: ReactPointerEvent<HTMLSpanElement>) => {
            const next = e.relatedTarget;
            if (next && "nodeType" in next && e.currentTarget.closest("[data-kplex-path]")?.contains(next as Node)) {
              e.stopPropagation();
              onHoverNode(node, e);
            }
          }}
          onPointerDown={(e: ReactPointerEvent<HTMLSpanElement>) => { onGatePointerDown(node, gate, e); }}
          onClick={(e: MouseEvent<HTMLSpanElement>) => e.stopPropagation()}
          {...gateTooltipAttributes(gate, role, stat, {translate, kind, requireModifier: settings.gateTooltipRequiresAlt !== false,
            retained: gateLabels[gate].retained})}
        />;
    })}
  </PlexNodeCard>;
}
