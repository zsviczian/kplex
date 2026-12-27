/**
 * One transient gate overlay for the history and pin lists in a K-Plex surface. The caller
 * resolves saved node identities and the graph owns the connection gesture. This overlay only
 * measures the hovered button and keeps its gate element mounted until that gesture ends.
 */
import {useCallback, useLayoutEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type RefObject} from "react";
import {createPortal} from "react-dom";
import type {GateSide, GateStats, GraphPage} from "../types";
import type {GateAnalytics, GateAnalyticsRole} from "../core/plex/gateAnalytics";
import type {Translator} from "../lang";
import {PlexGate} from "./features/PlexPaint";
import {useGateCountPresentation} from "./useGateCountPresentation";
import {DEFAULT_GATE_ROLES, formatGateAnalytics, gateTooltipAttributes} from "./gateTooltipPresentation";
import {gateTooltipRef} from "./features/gateTooltipContent";
import type {SavedGateDragRequest} from "./usePlexActions";

type Anchor = Readonly<{path: string; button: HTMLButtonElement; root: HTMLElement; document: Document}>;
type Bounds = Readonly<{left: number; top: number; width: number; height: number; rootWidth: number; rootHeight: number}>;
type Point = Readonly<{x: number; y: number}>;
const gateSides: readonly GateSide[] = ["top", "bottom", "left", "right"];
const gateReach = 18;

/** Reused pin slots may change path without replacing their button, especially at date rollover. */
function anchorIsCurrent(anchor: Anchor): boolean {
  const {button, root, document, path} = anchor;
  return button.isConnected && !button.disabled && root.contains(button) && button.ownerDocument === document
    && (button.dataset.kplexPinnedPath ?? button.dataset.kplexHistoryPath) === path;
}

/** The app portal is outside both scrollers. Limit position to the visible span of the chip. */
function anchorBounds(anchor: Anchor): Bounds | null {
  if (!anchorIsCurrent(anchor)) return null;
  const root = anchor.root.getBoundingClientRect(), button = anchor.button.getBoundingClientRect();
  const scroll = anchor.button.closest(".kplex-history-list, .kplex-pinned-bar")?.getBoundingClientRect() ?? root;
  const left = Math.max(root.left, scroll.left, button.left);
  const top = Math.max(root.top, scroll.top, button.top);
  const right = Math.min(root.right, scroll.right, button.right);
  const bottom = Math.min(root.bottom, scroll.bottom, button.bottom);
  if (right <= left || bottom <= top) return null;
  return {left: left - root.left, top: top - root.top, width: right - left, height: bottom - top, rootWidth: root.width, rootHeight: root.height};
}

/** Keep the gate reachable near app edges, with a small pointer bridge across the space beside the button. */
function overlayPosition(bounds: Bounds): CSSProperties {
  return {
    left: bounds.left, top: bounds.top, width: bounds.width, height: bounds.height,
    "--kplex-saved-gate-left": `${Math.max(-12, 4 - bounds.left)}px`,
    "--kplex-saved-gate-right": `${Math.max(-12, 4 - (bounds.rootWidth - bounds.left - bounds.width))}px`,
    "--kplex-saved-gate-top": `${Math.max(-12, 4 - bounds.top)}px`,
    "--kplex-saved-gate-bottom": `${Math.max(-12, 4 - (bounds.rootHeight - bounds.top - bounds.height))}px`,
  } as CSSProperties;
}

/** Carry hover across the small gap between a chip and one of its overlaid gates. */
function nearAnchor(anchor: Anchor, point: Point | null): boolean {
  if (!point) return false;
  const rect = anchor.button.getBoundingClientRect();
  return point.x >= rect.left - gateReach && point.x <= rect.right + gateReach
    && point.y >= rect.top - gateReach && point.y <= rect.bottom + gateReach;
}

/** Share the canvas's four gate shapes and partial/local count notation. */
function SavedGateOverlay({anchor, bounds, page, gates, active, overlayRef, onPointerDown, translate, requireModifier, readAnalytics}: {
  anchor: Anchor; bounds: Bounds; page: GraphPage; gates: GateStats; active: GateSide | null;
  overlayRef: RefObject<HTMLDivElement | null>; onPointerDown: (gate: GateSide, event: ReactPointerEvent<HTMLSpanElement>) => void;
  translate: Translator; requireModifier: boolean;
  readAnalytics: (page: GraphPage, role: GateAnalyticsRole, expectedCount?: number) => GateAnalytics | null;
}) {
  const kind = page.isTag ? "tag" : page.isFolder ? "folder" : undefined;
  const labels = useGateCountPresentation(page.path, gates, Boolean(kind), true, page.file);
  const rightSpace = bounds.rootWidth - bounds.left - bounds.width;
  return <div ref={overlayRef} className="kplex-saved-connection-gates" data-kplex-saved-gates={anchor.path}
    data-near-left={bounds.left < 38 || undefined} data-near-right={rightSpace < 38 || undefined}
    data-counts-align-left={rightSpace + bounds.width / 2 < 38 || undefined} style={overlayPosition(bounds)}>
    {gateSides.map(gate => {
      const count = labels[gate].text ?? "0";
      const role = DEFAULT_GATE_ROLES[gate];
      const lateral = gate === "left" || gate === "right";
      const stat = kind && lateral ? {visibleCount: 0, hasAny: false, complete: true} : gates[gate];
      return <PlexGate key={gate} side={gate} count={count} connected={stat.hasAny} highlighted={active === gate}
        ref={gateTooltipRef(/** Read only the saved gate that owns the delayed hint. */ () =>
          formatGateAnalytics(readAnalytics(page, role, stat.countUnavailable ? undefined : stat.visibleCount), role, translate))}
        {...gateTooltipAttributes(gate, role, stat, {translate, kind, requireModifier, retained: labels[gate].retained})}
        onPointerDown={/** Give the exact gate and event to the canvas's existing connection owner. */ event => onPointerDown(gate, event)}
        onClick={/** A click on a gate never activates its saved node. */ event => event.stopPropagation()} />;
    })}
  </div>;
}

/** Bind only the currently hovered saved occurrence, including in a native popout. */
export function useSavedConnectionGates(options: {
  root: RefObject<HTMLDivElement | null>;
  readPage: (path: string) => GraphPage | undefined;
  readCounts: (page: GraphPage) => GateStats;
  readAnalytics: (page: GraphPage, role: GateAnalyticsRole, expectedCount?: number) => GateAnalytics | null;
  begin: (request: SavedGateDragRequest) => boolean;
  translate: Translator;
  requireModifier: boolean;
}) {
  const latest = useRef(options);
  latest.current = options;
  const [anchor, setAnchor] = useState<Anchor | null>(null);
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [active, setActive] = useState<GateSide | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const drag = useRef<object | null>(null);
  const pointer = useRef<Point | null>(null);
  const geometry = useRef<Bounds | null>(null);
  const clear = useCallback(/** Borrow no hover state from a newly revealed native tab. */ () => setAnchor(null), []);

  useLayoutEffect(/** Keep one geometry/hover lease in the actual native window. */ () => {
    const owner = anchor?.document.defaultView;
    if (!anchor || !owner) return;
    const {document, button, root} = anchor;
    /** Retain the source during a drag even if the pointer has already left the list. */
    const dismiss = (): void => {if (!drag.current) setAnchor(current => current === anchor ? null : current);};
    /** Reposition after an ancestor changes geometry; clipped/retired chips cannot keep stale gates. */
    const measure = (): void => {
      const next = anchorBounds(anchor);
      geometry.current = next;
      if (next) setBounds(next);
      else dismiss();
    };
    /** Normal pointer motion closes the overlay after it leaves the chip and its small gate margin. */
    const move = (event: PointerEvent): void => {
      pointer.current = {x: event.clientX, y: event.clientY};
      const target = event.target as Node | null;
      if (event.pointerType === "touch" || !(target && (button.contains(target) || overlayRef.current?.contains(target))) && !nearAnchor(anchor, pointer.current)) dismiss();
    };
    /** Leaving the native document retires idle hover even when the last pointer was over a chip. */
    const outside = (event: PointerEvent): void => {if (!event.relatedTarget) dismiss();};
    /** Scroll can put another chip under a stationary pointer. End idle hover without retargeting. */
    const scroll = (): void => {if (drag.current) measure(); else dismiss();};
    const ResizeObserverCtor = owner.ResizeObserver;
    const resize = ResizeObserverCtor ? new ResizeObserverCtor(measure) : null;
    resize?.observe(button);
    resize?.observe(root);
    owner.addEventListener("resize", measure);
    owner.addEventListener("blur", dismiss);
    owner.addEventListener("pagehide", dismiss);
    document.addEventListener("scroll", scroll, true);
    document.addEventListener("pointermove", move, true);
    document.addEventListener("pointerout", outside, true);
    measure();
    return /** Release this exact anchor lease; a new hover installs its own. */ () => {
      resize?.disconnect();
      owner.removeEventListener("resize", measure);
      owner.removeEventListener("blur", dismiss);
      owner.removeEventListener("pagehide", dismiss);
      document.removeEventListener("scroll", scroll, true);
      document.removeEventListener("pointermove", move, true);
      document.removeEventListener("pointerout", outside, true);
    };
  }, [anchor]);

  /** Read the graph only for the current hovered chip, never for the whole saved list. */
  const enter = (path: string | null, button: HTMLButtonElement, event: PointerEvent): void => {
    if (!path || drag.current || event.buttons || event.pointerType !== "mouse" && event.pointerType !== "pen" || !latest.current.readPage(path)) return;
    const root = latest.current.root.current;
    if (!root || !root.contains(button)) return;
    const candidate = {path, button, root, document: button.ownerDocument};
    const next = anchorBounds(candidate);
    if (!next) return;
    pointer.current = {x: event.clientX, y: event.clientY};
    geometry.current = next;
    setBounds(next);
    setAnchor(candidate);
  };

  /** Ask the canvas to capture a drag without losing the originating gate to hover cleanup. */
  const start = (gate: GateSide, event: ReactPointerEvent<HTMLSpanElement>): void => {
    if (!anchor || drag.current || event.button !== 0 || event.pointerType === "touch") return;
    const page = latest.current.readPage(anchor.path), element = event.currentTarget;
    if (!page || !anchorIsCurrent(anchor)) return;
    const token = {};
    drag.current = token;
    const onEnd = (): void => {
      if (drag.current !== token) return;
      drag.current = null;
      setActive(null);
      if (!geometry.current || !anchorIsCurrent(anchor) || !nearAnchor(anchor, pointer.current)) setAnchor(current => current === anchor ? null : current);
    };
    const accepted = latest.current.begin({page, gate, element, event: event.nativeEvent, onEnd,
      current: /** The source is still the exact current saved row, gate, and native endpoint. */ () => drag.current === token && geometry.current !== null
        && latest.current.root.current === anchor.root && anchorIsCurrent(anchor) && element.isConnected
        && element.ownerDocument === anchor.document && latest.current.readPage(anchor.path) === page});
    if (!accepted) {onEnd();return;}
    event.preventDefault();
    event.stopPropagation();
    if (drag.current === token) setActive(gate);
  };

  const page = anchor && anchorIsCurrent(anchor) ? options.readPage(anchor.path) : undefined;
  const layer = anchor && bounds && page ? createPortal(
    <SavedGateOverlay anchor={anchor} bounds={bounds} page={page} gates={options.readCounts(page)} active={active}
      overlayRef={overlayRef} onPointerDown={start} translate={options.translate} requireModifier={options.requireModifier}
      readAnalytics={options.readAnalytics} />, anchor.root) : null;
  return {enter, clear, layer};
}
