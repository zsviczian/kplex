/** Render one standalone reader's navigation, scrollable graph and camera. */
import {Fragment, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent} from "react";
import {nodeId, type NodeId} from "../core/graph/model";
import {publicationThemePath} from "../core/plex/publication";
import {SEARCH_FOCUS_SHORTCUT} from "../core/plex/shortcutPresentation";
import type {ViewPoint} from "../core/plex/views/contracts";
import {reduceMindMap} from "../core/plex/views/mindmap/actions";
import type {MindMapState} from "../core/plex/views/mindmap/state";
import {compassControls, readerThemeControls} from "../lang/webPublication";
import {bindHoverHighlight, HoverHighlight} from "../ui/components/hoverHighlight";
import {PlexArrowMarkers, PlexConnectorLabel, PlexConnectorStroke, PlexGate, PlexNodeCard, PlexNodeLabel, PlexNodeText, plexMarker} from "../ui/features/PlexPaint";
import {shortPublicationId, type Publication} from "./publication";
import type {PublicationResources} from "./resources";
import {publicationAddress, type PublicationLocation, usePublicationNavigation} from "./navigation";
import {defaultPublicationCanvas, type PublicationCanvasSettings} from "../core/plex/publicationCanvas";
import {PublicationAddressMenu} from "./PublicationAddressMenu";
import {PublicationBrand, publicationResourceLinks} from "./PublicationBrand";
import {PublicationCanvasMenu} from "./PublicationCanvasMenu";
import {PublicationControl} from "./PublicationControl";
import {PublicationIcon} from "./PublicationIcon";
import {usePublicationMotion} from "./publicationMotion";
import {PublicationScrollStrip, stripScrollSelector} from "./PublicationScrollStrip";
import {PublicationTools} from "./PublicationTools";
import {PublicationSidecar} from "./PublicationSidecar";
import {lateralDockMinWidth, PublicationWorkspace} from "./PublicationWorkspace";
import {publicationCardBounds, publicationEdgeRoute, publicationScene, type PublicationScrollOffsets, type PublicationStripBounds} from "./scene";
import {readPublicationTheme, selectPublicationTheme} from "./theme";
import type {PublicationThemeMode} from "../core/plex/publicationTheme";

type Camera = ViewPoint & {scale: number};
type Pointer = ViewPoint & {inStrip: boolean};
type HoverTarget = {occurrence: string; port?: string};
const directionalKeys = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]} as const;
const shortcuts = {back: "Alt+ArrowLeft", forward: "Alt+ArrowRight", sidecar: "Alt+Shift+S"} as const;
const stripLabels = {left: compassControls.friends, right: compassControls.challengers, sibling: compassControls.siblings};
const toolbarThemes = [["light", readerThemeControls.light, "sun"], ["dark", readerThemeControls.dark, "moon"],
  ["system", readerThemeControls.auto, "sun-moon"]] as const;
const dockChoices = [["right", compassControls.sidecarRight], ["left", compassControls.sidecarLeft], ["bottom", compassControls.sidecarBottom]] as const;
const dockIcons = {right: "panel-right", left: "panel-left", bottom: "panel-bottom"} as const;
const narrowGraphWidth = 600;
const emptyScroll: PublicationScrollOffsets = {};

/** Keep wheel input and one-finger scrolling local to a clipped column. */
function withinStrip(event: {target: EventTarget | null}, viewport: HTMLDivElement): boolean {
  const Element = viewport.ownerDocument.defaultView?.Element;
  return Boolean(Element && event.target instanceof Element && event.target.closest(stripScrollSelector));
}

function gesture(first: Pointer, second?: Pointer) {
  return second ? {x: (first.x + second.x) / 2, y: (first.y + second.y) / 2,
    distance: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y))} : {...first, distance: 1};
}

/** Mount-local navigation and camera. Pointer moves only touch the camera transform. */
export function Compass({publication, markerPrefix, resources, browser}: {publication: Publication; markerPrefix: string; resources?: PublicationResources; browser?: Window}) {
  const reader = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const exitLayer = useRef<HTMLDivElement>(null);
  const motion = usePublicationMotion(viewport, exitLayer);
  const navigation = usePublicationNavigation(publication, browser, motion.capture);
  const attention = navigation.attention.id;
  const settings: PublicationCanvasSettings = {...defaultPublicationCanvas,
    crosslinks: publication.manifest?.appearance?.showCrossLinks ?? defaultPublicationCanvas.crosslinks,
    ...publication.manifest?.canvasDefaults,
    ...navigation.attention.canvas};
  const {view, siblings: showSiblings, crosslinks: showCrossLinks, ontology: showOntology, sidecar: sidecarOpen} = settings;
  const [mindMapState, setMindMapState] = useState<MindMapState>();
  const [hovered, setHovered] = useState<HoverTarget | null>(null);
  const hover = useRef<HoverHighlight<HoverTarget>>(null);
  const [childColumnLimit, setChildColumnLimit] = useState<number>();
  const [canDockLaterally, setCanDockLaterally] = useState(true);
  const dock = canDockLaterally ? settings.dock : "bottom";
  const scene = useMemo(() => publicationScene(publication, attention, showSiblings, view, mindMapState, showCrossLinks, childColumnLimit),
    [publication, attention, showSiblings, view, mindMapState, showCrossLinks, childColumnLimit]);
  const viewLabel = view === "mindmap" ? compassControls.mindMap : compassControls.view;
  const entry = scene.cards.find(card => card.center)!;
  const [stripScroll, setStripScroll] = useState<{attention: NodeId; offsets: PublicationScrollOffsets}>();
  const scrolls = stripScroll?.attention === attention ? stripScroll.offsets : emptyScroll;
  const group = useRef<HTMLDivElement>(null);
  const cameraActions = useRef<HTMLDivElement>(null);
  const camera = useRef<Camera>({x: 0, y: 0, scale: 1});
  const manuallyMoved = useRef(false);
  const pointerState = useRef<{points: Map<number, Pointer>; origin: Pointer | null; moved: boolean}>({points: new Map(), origin: null, moved: false});
  const focusCenter = useRef(false);
  const captionId = useId();
  const sidecarToggle = useRef<HTMLButtonElement>(null);
  const [searchFocus, focusSearch] = useState(0);
  const [addressMenu, setAddressMenu] = useState<{id: NodeId; anchor: HTMLElement} | null>(null);
  const [canvasMenu, setCanvasMenu] = useState<{anchor: HTMLElement; point?: ViewPoint} | null>(null);
  const [themeMenu, setThemeMenu] = useState<HTMLButtonElement | null>(null);
  const [addressCopied, setAddressCopied] = useState(false);
  const readerKey = useRef<(event: KeyboardEvent) => void>(() => {});
  const historyList = useRef<HTMLOListElement>(null);
  const [theme, setTheme] = useState<CSSProperties>();
  const [themeFailed, setThemeFailed] = useState(false);
  const [systemMode, setSystemMode] = useState<PublicationThemeMode>("light");
  const exportedMode = publication.manifest?.colorMode;
  const pins = publication.manifest?.pins;
  const authorMode = theme?.colorScheme === "dark" ? "dark" : theme?.colorScheme === "light" ? "light" : undefined;
  const themeChoice = exportedMode === "both" ? settings.theme : exportedMode ?? authorMode ?? "system";
  const colorMode = themeChoice === "system" ? systemMode : themeChoice;
  const [, themeName, themeIcon] = toolbarThemes.find(([mode]) => mode === themeChoice)!;
  const toggleSidecar = () => navigation.changeCanvas({sidecar: !sidecarOpen});

  const routes = useMemo(() => scene.edges.flatMap(edge => {
    const route = publicationEdgeRoute(scene, edge, scrolls);
    return route ? [{edge, route}] : [];
  }), [scene, scrolls]);
  const highlightedEdges = new Set<string>();
  const highlightedCards = new Set<string>();
  if (hovered) for (const {edge} of routes) {
    if (edge.source === hovered.occurrence && (!hovered.port || edge.sourcePort === hovered.port) ||
      edge.target === hovered.occurrence && (!hovered.port || edge.targetPort === hovered.port)) {
      highlightedEdges.add(edge.id);
      highlightedCards.add(edge.source);
      highlightedCards.add(edge.target);
    }
  }
  const emphasis = (highlighted: boolean) => highlighted ? " is-highlighted" : highlightedEdges.size ? " is-dimmed" : "";

  useLayoutEffect(() => {
    const root = reader.current, graph = viewport.current, owner = root?.ownerDocument.defaultView;
    if (!root || !graph || !owner) return;
    /** The reader width governs docking. The remaining graph width governs the child grid. */
    const measure = () => {
      const width = graph.clientWidth;
      setCanDockLaterally(root.clientWidth >= lateralDockMinWidth);
      setChildColumnLimit(width < 360 ? 1 : width < narrowGraphWidth ? 2 : width < 880 ? 3 : undefined);
    };
    const observer = new owner.ResizeObserver(measure);
    observer.observe(root);
    observer.observe(graph);
    measure();
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const element = viewport.current, owner = element?.ownerDocument.defaultView;
    if (!element || !owner) return;
    const highlight = new HoverHighlight<HoverTarget>(owner, true, setHovered);
    hover.current = highlight;
    const unbind = bindHoverHighlight(element, highlight);
    return () => {hover.current = null; unbind();};
  }, []);
  useLayoutEffect(() => {hover.current?.clear();}, [scene]);
  useEffect(() => {
    const owner = viewport.current?.ownerDocument.defaultView;
    if (!addressCopied || !owner) return;
    const timer = owner.setTimeout(() => setAddressCopied(false), 3500);
    return () => owner.clearTimeout(timer);
  }, [addressCopied]);

  /** Standalone shortcuts also work before the reader has received its first focus. */
  readerKey.current = event => {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey) return;
    if (resources && event.key === SEARCH_FOCUS_SHORTCUT.key && !event.altKey && !event.shiftKey) {
      event.preventDefault();
      if (!event.repeat) focusSearch(value => value + 1);
      return;
    }
    const target = event.target as HTMLElement | null;
    if (!event.altKey || target?.isContentEditable || target?.closest?.("input,textarea,select")) return;
    if (resources && event.shiftKey && (event.code === "KeyS" || event.key.toLowerCase() === "s")) {
      event.preventDefault();
      if (!event.repeat) toggleSidecar();
    } else if (!event.shiftKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      if (!event.repeat) navigation.move(event.key === "ArrowLeft" ? -1 : 1);
    }
  };
  useEffect(() => {
    if (!browser) return;
    const onKey = (event: KeyboardEvent) => readerKey.current(event);
    browser.addEventListener("keydown", onKey);
    return () => browser.removeEventListener("keydown", onKey);
  }, [browser]);
  useLayoutEffect(() => {
    const list = historyList.current;
    if (list) list.scrollLeft = list.scrollWidth;
  }, [navigation.visits]);

  useEffect(() => {
    const scheme = viewport.current?.ownerDocument.defaultView?.matchMedia("(prefers-color-scheme: dark)");
    if (!scheme) return;
    const sync = () => setSystemMode(scheme.matches ? "dark" : "light");
    sync();
    scheme.addEventListener("change", sync);
    return () => scheme.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const owner = viewport.current?.ownerDocument.defaultView;
    if (!owner || !resources?.has(publicationThemePath)) return;
    const abort = new owner.AbortController(), signal = abort.signal;
    resources.text(publicationThemePath, signal).then(css => {if (!signal.aborted) setTheme(readPublicationTheme(css));})
      .catch(() => {if (!signal.aborted) setThemeFailed(true);});
    return () => abort.abort();
  }, [resources]);

  function paint(next: Camera) {
    camera.current = next;
    if (group.current) group.current.style.transform = `translate(${next.x}px, ${next.y}px) scale(${next.scale})`;
  }

  /** Fit the visible frames without zooming out to contain their hidden rows. */
  function fit() {
    const element = viewport.current;
    if (!element) return;
    let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
    const include = (x: number, y: number, width: number, height: number) => {
      left = Math.min(left, x); right = Math.max(right, x + width);
      top = Math.min(top, y); bottom = Math.max(bottom, y + height);
    };
    for (const {bounds, strip} of scene.cards) {
      if (!strip) include(bounds.x - bounds.width / 2, bounds.y - bounds.height / 2, bounds.width, bounds.height);
    }
    for (const {x, y, width, height} of scene.strips.values()) include(x, y, width, height);
    manuallyMoved.current = false;
    if (element.clientWidth < narrowGraphWidth) {
      // Narrow child grids often extend mainly below the focus. Fit their actual bounds above the controls.
      const clearance = cameraActions.current ? cameraActions.current.offsetHeight + 10 : 0;
      const width = element.clientWidth - 32, height = element.clientHeight - 32 - clearance;
      const contentWidth = right - left, contentHeight = bottom - top;
      const scale = Math.max(.25, Math.min(1, width / contentWidth, height / contentHeight));
      const x = contentWidth * scale <= width ? (left + right) / 2 : entry.bounds.x;
      const y = contentHeight * scale <= height ? (top + bottom) / 2 : entry.bounds.y;
      paint({x: -x * scale, y: -y * scale - clearance / 2, scale});
      return;
    }
    const xExtent = Math.max(entry.bounds.x - left, right - entry.bounds.x);
    const yExtent = Math.max(entry.bounds.y - top, bottom - entry.bounds.y);
    const scale = Math.max(.25, Math.min(1, (element.clientWidth / 2 - 22) / xExtent, (element.clientHeight / 2 - 22) / yExtent));
    paint({x: -entry.bounds.x * scale, y: -entry.bounds.y * scale, scale});
  }

  function adjust(anchor: ViewPoint, destination: ViewPoint, factor: number) {
    motion.cancel();
    hover.current?.clear();
    const {x, y, scale} = camera.current;
    const nextScale = Math.max(.25, Math.min(3, scale * factor));
    manuallyMoved.current = true;
    paint({x: destination.x - (anchor.x - x) * nextScale / scale, y: destination.y - (anchor.y - y) * nextScale / scale, scale: nextScale});
  }

  function zoom(factor: number) {
    adjust({x: 0, y: 0}, {x: 0, y: 0}, factor);
  }

  function position(element: HTMLDivElement, clientX: number, clientY: number) {
    const rect = element.getBoundingClientRect();
    return {x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2};
  }

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    fit();
    motion.play(attention, camera.current.scale);
    if (focusCenter.current) {
      element.querySelector<HTMLElement>("[data-publication-center]")?.focus({preventScroll: true});
      focusCenter.current = false;
    }
    const onWheel = (event: WheelEvent) => {
      if (withinStrip(event, element)) return;
      event.preventDefault();
      const anchor = position(element, event.clientX, event.clientY);
      const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? element.clientHeight : 1);
      adjust(anchor, anchor, Math.exp(-Math.max(-200, Math.min(200, delta)) / 350));
    };
    /** A clipped column keeps native scroll until the reader claims the two-finger gesture. */
    const onTouch = (event: TouchEvent) => {
      const state = pointerState.current;
      if (state.points.size > 0 && state.moved && event.cancelable) event.preventDefault();
    };
    const owner = element.ownerDocument.defaultView;
    const observer = owner ? new owner.ResizeObserver(() => {if (!manuallyMoved.current) fit();}) : null;
    observer?.observe(element);
    element.addEventListener("wheel", onWheel, {passive: false});
    element.addEventListener("touchstart", onTouch, {passive: false});
    element.addEventListener("touchmove", onTouch, {passive: false});
    return () => {
      observer?.disconnect();
      element.removeEventListener("wheel", onWheel);
      element.removeEventListener("touchstart", onTouch);
      element.removeEventListener("touchmove", onTouch);
    };
  }, [publication, attention, view, showSiblings, mindMapState, childColumnLimit]);

  function activate(id: NodeId, fromKeyboard: boolean) {
    const canvas = publication.published.get(id)?.url ? {sidecar: true} : undefined;
    if (navigation.activate({id, canvas}) && id !== attention) focusCenter.current = fromKeyboard;
  }

  /** Return focus to the persistent header action when a Sidecar close button is removed. */
  function closeSidecar() {
    navigation.changeCanvas({sidecar: false});
    sidecarToggle.current?.focus();
  }

  /** Follow document or SVG links without changing the owning reader session. */
  function activateDocument(location: PublicationLocation) {
    navigation.activate(location);
  }

  /** Build a public address for this mount's own entry page. */
  function page(): URL {
    const href = browser?.location.href ?? (resources && new URL("index.html", resources.siteURL).href);
    if (!href) throw new Error("Publication address unavailable");
    const url = new URL(href);
    url.search = "";
    url.hash = "";
    return url;
  }

  function showAddressMenu(id: NodeId, anchor: HTMLElement): void {
    setCanvasMenu(null);
    setThemeMenu(null);
    setAddressCopied(false);
    setAddressMenu({id, anchor});
  }

  /** Canvas and node menus are mutually exclusive. Retain the real trigger for keyboard focus. */
  function showCanvasMenu(anchor: HTMLElement, point?: ViewPoint) {
    setAddressMenu(null);
    setThemeMenu(null);
    hover.current?.clear();
    setCanvasMenu({anchor, point});
  }

  /** Pins and session history navigate through the same address as the canvas. */
  function trail(locations: readonly PublicationLocation[], label: string, bottom = false) {
    return <nav className={`kplex-publication-trail ${bottom ? "kplex-publication-history" : "kplex-publication-pins"}`} aria-label={label}>
      <span>{label}</span>
      <ol ref={bottom ? historyList : undefined}>
        {locations.map(location => {
          const node = publication.published.get(location.id);
          const style = node?.style, iconIndex = style?.icon ?? node?.trailIcon;
          const icon = iconIndex === undefined ? undefined : publication.manifest?.icons?.[iconIndex];
          return <li key={location.id}>
            <a href={publicationAddress(page(), {...location, canvas: {...navigation.attention.canvas, ...location.canvas}}).href}
              aria-current={location.id === attention ? "location" : undefined}
              style={{backgroundColor: style?.fill, color: style?.color, "--kplex-publication-trail-border": style?.stroke} as CSSProperties}
              onClick={event => {
                if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
                event.preventDefault();
                activateDocument(location);
              }}>{icon && <PublicationIcon icon={icon} size={12} />}<span>{publication.nodes.get(location.id)?.name}</span></a>
          </li>;
        })}
      </ol>
    </nav>;
  }

  /** Keep graph shortcuts while a focused column supports native scrolling keys. */
  function onKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.altKey) return;
    if (event.target === event.currentTarget && (event.key === "ContextMenu" || event.shiftKey && event.key === "F10")) {
      event.preventDefault();
      const {left, top} = event.currentTarget.getBoundingClientRect();
      showCanvasMenu(event.currentTarget, {x: left + 12, y: top + 12});
      return;
    }
    if ((event.target as HTMLElement).matches?.(stripScrollSelector) &&
      ["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) return;
    if (event.key === "Home" || event.key === "0") {motion.cancel(); fit();}
    else if (event.key === "+" || event.key === "=") zoom(1.25);
    else if (event.key === "-") zoom(.8);
    else if (Object.prototype.hasOwnProperty.call(directionalKeys, event.key)) {
      const [x, y] = directionalKeys[event.key as keyof typeof directionalKeys];
      const cards = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("[data-publication-node]"));
      const target = cards.find(card => card === event.target)?.dataset.publicationOccurrence;
      const origin = publicationCardBounds(scene, target ? scene.cardById.get(target) ?? entry : entry, scrolls);
      let nearest = -1, distance = Infinity;
      for (const [index, card] of cards.entries()) {
        const bounds = publicationCardBounds(scene, scene.cardById.get(card.dataset.publicationOccurrence!)!, scrolls);
        const dx = bounds.x - origin.x, dy = bounds.y - origin.y;
        const forward = dx * x + dy * y;
        const weight = forward + 2 * Math.abs(dx * y - dy * x);
        if (forward > 0 && weight < distance) {nearest = index; distance = weight;}
      }
      const next = cards[nearest];
      next?.focus({preventScroll: !next.closest(stripScrollSelector)});
    } else return;
    event.preventDefault();
  }

  /** Track the physical gate under the pointer separately from its card. */
  function onPointerOver(event: ReactPointerEvent<HTMLDivElement>) {
    const Element = event.currentTarget.ownerDocument.defaultView?.Element;
    if (!Element || !(event.target instanceof Element) || pointerState.current.points.size) return;
    const occurrence = event.target.closest("[data-publication-occurrence]")?.getAttribute("data-publication-occurrence");
    const port = event.target.closest("[data-kplex-gate]")?.getAttribute("data-kplex-gate") ?? undefined;
    if (occurrence) hover.current?.enter({occurrence, port}, event);
    else hover.current?.clear();
  }

  /** Take over from an independently scrolling column only when a second finger joins. */
  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if (canvasMenu) setCanvasMenu(null);
    if (addressMenu) setAddressMenu(null);
    const state = pointerState.current;
    if (!state.points.size) state.moved = false;
    const inStrip = withinStrip(event, event.currentTarget);
    if (inStrip && event.pointerType !== "touch") return;
    if (state.points.size >= 2) return;
    const point = {...position(event.currentTarget, event.clientX, event.clientY), inStrip};
    if (state.points.size === 0) state.origin = point;
    state.points.set(event.pointerId, point);
    if (event.pointerType === "touch" && state.points.size === 2) {
      state.moved = true;
      event.preventDefault();
      for (const id of state.points.keys()) capturePointer(event.currentTarget, id);
    }
  }

  /** Capture to the viewport so a clipped card can leave the scene during zoom. */
  function capturePointer(element: HTMLDivElement, id: number) {
    try {element.setPointerCapture(id);} catch { /* Continue with events delivered by native capture. */ }
  }

  /** Move the camera around the current contact midpoint while retaining native one-finger scroll. */
  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const state = pointerState.current;
    const current = state.points.get(event.pointerId);
    if (!current) return;
    const [first, second] = state.points.values();
    const previous = gesture(first, second);
    const point = {...position(event.currentTarget, event.clientX, event.clientY), inStrip: current.inStrip};
    state.points.set(event.pointerId, point);
    const [nextFirst, nextSecond] = state.points.values();
    const next = gesture(nextFirst, nextSecond);
    if (!nextSecond && current.inStrip && !state.moved) return;
    if (!state.moved && !nextSecond && state.origin && Math.hypot(point.x - state.origin.x, point.y - state.origin.y) < 5) return;
    if (!state.moved) {
      state.moved = true;
      for (const id of state.points.keys()) capturePointer(event.currentTarget, id);
    } else if (!event.currentTarget.hasPointerCapture(event.pointerId)) capturePointer(event.currentTarget, event.pointerId);
    adjust(previous, next, next.distance / previous.distance);
  }

  function onPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    pointerState.current.points.delete(event.pointerId);
  }

  const body = publication.body(attention);
  const toggleSiblings = () => navigation.changeCanvas({siblings: !showSiblings});
  const siblingsControl = <PublicationControl icon="network" label={compassControls.showSiblings} data-publication-siblings-toggle
    title={showSiblings ? compassControls.hideSiblings : compassControls.showSiblings} aria-pressed={showSiblings} onClick={toggleSiblings} />;
  const graphControls = <>
    {view === "compass" && siblingsControl}
    <PublicationControl icon="minus" label={compassControls.zoomOut} onClick={() => zoom(.8)} />
    <PublicationControl icon="plus" label={compassControls.zoomIn} onClick={() => zoom(1.25)} />
    <PublicationControl icon="maximize" label={compassControls.fit} onClick={() => {motion.cancel(); fit();}} />
    <PublicationControl icon="ellipsis" label={compassControls.graphOptions} aria-haspopup="menu" aria-expanded={Boolean(canvasMenu)}
      onClick={event => showCanvasMenu(event.currentTarget)} />
  </>;
  /** Paint the same card in world coordinates or relative to its scroll content. */
  function renderCard(card: typeof scene.cards[number], panel?: PublicationStripBounds) {
    const bounds = panel ? {...card.bounds, x: card.bounds.x - panel.x, y: card.bounds.y - panel.contentTop} : card.bounds;
    const icons = publication.manifest?.icons;
    const icon = card.style?.icon != null ? icons?.[card.style.icon] : undefined;
    return <Fragment key={`${card.id}:${card.node.id}`}><PlexNodeCard bounds={bounds} semanticRole={card.role}
      className={emphasis(highlightedCards.has(card.id)).trim()}
      data-publication-node={card.node.id} data-publication-occurrence={card.id} data-publication-center={card.center || undefined}
      role="button" tabIndex={0} aria-label={card.node.name} aria-current={card.center || undefined}
      style={{fontSize: card.fontSize, backgroundColor: card.style?.fill, borderColor: card.style?.stroke, color: card.style?.color,
        "--kplex-gate-size": `${card.gateSize}px`, "--kplex-gate-fill": card.style?.gate} as CSSProperties}
      onClick={/** Activate the painted thought in this reader. */ event => activate(card.node.id, event.detail === 0)}
      onContextMenu={event => {
        if (!resources) return;
        event.preventDefault();
        showAddressMenu(card.node.id, event.currentTarget);
      }}
      onKeyDown={/** Keep keyboard activation equivalent to a primary click. */ event => {
        if (resources && (event.key === "ContextMenu" || event.shiftKey && event.key === "F10")) {
          event.preventDefault();
          showAddressMenu(card.node.id, event.currentTarget);
        } else if (event.key === "Enter" || event.key === " ") {event.preventDefault(); activate(card.node.id, true);}
      }}>
      <PlexNodeLabel wrap={scene.wrap}>
        {icon && <PublicationIcon icon={icon} size={card.center ? 18 : card.role === "sibling" ? 9 : 13} className="kplex-publication-node-icon" />}
        <PlexNodeText label={card.node.name} maximum={card.node.maxLabelLength} center={card.center} />
      </PlexNodeLabel>
      {card.gates.map(/** Gates describe this card's published incidence. */ ({side, count}) =>
        <PlexGate key={side} side={side} connected={count > 0} count={count ? String(count) : null}
          highlighted={highlightedEdges.size > 0 && hovered?.occurrence === card.id && hovered.port === side} aria-hidden="true" />)}
    </PlexNodeCard>
    {card.branch?.canExpand && <button type="button" className="kplex-publication-branch" aria-expanded={card.branch.expanded}
      aria-label={`${card.branch.expanded ? compassControls.collapseBranch : compassControls.expandBranch} · ${card.node.name}`}
      style={{left: bounds.x + 16, top: bounds.y + bounds.height / 2 + 3}}
      onClick={() => setMindMapState(current => reduceMindMap(current, scene.projection, {kind: "toggle", occurrenceId: card.id}) ?? current)}>
      {card.branch.expanded ? "−" : "+"}
    </button>}</Fragment>;
  }
  const canvas = <div ref={viewport} className="kplex-publication-viewport" role="group" aria-label={viewLabel} tabIndex={0}
      onKeyDown={onKey} onPointerOver={onPointerOver} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd}
      onLostPointerCapture={/** Transferring a card's implicit capture to the viewport keeps that contact live. */ event => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) onPointerEnd(event);
      }}
      onContextMenu={event => {
        if (event.defaultPrevented) return;
        event.preventDefault();
        showCanvasMenu(event.currentTarget, {x: event.clientX, y: event.clientY});
      }}
      onPointerLeave={event => {hover.current?.clear(); if (!event.currentTarget.hasPointerCapture(event.pointerId)) onPointerEnd(event);}}
      onClickCapture={/** A completed graph gesture cannot activate a card under either finger. */ event => {
        if (event.detail && pointerState.current.moved) {
          event.stopPropagation(); pointerState.current.moved = false;
        }
      }}>
      <div className="kplex-camera" ref={group}>
        <svg className="kplex-links" width="3200" height="2400" viewBox="-1600 -1200 3200 2400" aria-hidden="true">
          <PlexArrowMarkers prefix={markerPrefix} />
          {routes.map(({edge, route}) => {
            const {id, source, target, label, stroke, strokeWidth, startHead, endHead} = edge;
            return <g key={id} className={`kplex-edge${emphasis(highlightedEdges.has(id))}`} data-publication-source={source} data-publication-target={target}
              data-publication-crosslink={edge.crossLink || undefined}>
              <PlexConnectorStroke d={route.d} stroke={stroke ?? "var(--kplex-publication-link)"} strokeWidth={strokeWidth ?? 1.2}
                markerStart={plexMarker(startHead, markerPrefix)} markerEnd={plexMarker(endHead, markerPrefix)} />
              {showOntology && <PlexConnectorLabel label={label} midpoint={route.midpoint} fontSize={edge.labelSize}
                color={edge.labelColor ?? "var(--text-muted)"} background="var(--background-primary)" />}
            </g>;
          })}
        </svg>
        <div className="kplex-nodes">
          {scene.cards.map(card => card.strip ? null : renderCard(card))}
        </div>
        {[...scene.strips].map(([id, panel]) =>
          <PublicationScrollStrip key={JSON.stringify([attention, id])} id={id} panel={panel} start={scrolls[id] ?? panel.initialScrollTop}
            label={id === "left" && publication.manifest?.appearance?.geometry?.lateralArrangement === "left" ? compassControls.lateral : stripLabels[id]}
            onScroll={top => setStripScroll(previous => {
              const offsets = previous?.attention === attention ? previous.offsets : emptyScroll;
              return offsets[id] === top ? previous : {attention, offsets: {...offsets, [id]: top}};
            })}>
            {scene.cards.map(card => card.strip === id ? renderCard(card, panel) : null)}
          </PublicationScrollStrip>)}
      </div>
      <div className="kplex-publication-exits" ref={exitLayer} aria-hidden="true" />
    </div>;
  const menuShortId = addressMenu ? shortPublicationId(publication, addressMenu.id) : undefined;
  const copyLocation = addressMenu && {id: addressMenu.id, canvas: {...settings, theme: themeChoice}};
  const colorStyle = exportedMode === "both" ? selectPublicationTheme(theme, colorMode)
    : exportedMode ? {...theme, colorScheme: colorMode} : theme;
  return <main ref={reader} className={`kplex-publication${resources ? " kplex-publication-production" : ""}`} style={colorStyle}
    onKeyDown={browser ? undefined : event => readerKey.current(event.nativeEvent)}>
    <header className="kplex-publication-header">
      <div className="kplex-publication-heading"><PublicationBrand /><h1>{publication.title}</h1></div>
      <div className="kplex-publication-controls">
        <PublicationControl icon="arrow-left" label={compassControls.back} onClick={() => navigation.move(-1)} disabled={!navigation.canGoBack}
          aria-keyshortcuts={shortcuts.back} title={compassControls.backTooltip} />
        <PublicationControl icon="arrow-right" label={compassControls.forward} onClick={() => navigation.move(1)} disabled={!navigation.canGoForward}
          aria-keyshortcuts={shortcuts.forward} title={compassControls.forwardTooltip} />
        {resources ? <PublicationControl ref={sidecarToggle} icon={dockIcons[dock]} label={sidecarOpen ? compassControls.hideSidecar : compassControls.showSidecar}
          aria-expanded={sidecarOpen} aria-controls={`sidecar-${captionId}`}
          aria-keyshortcuts={shortcuts.sidecar} title={sidecarOpen ? compassControls.hideSidecarTooltip : compassControls.showSidecarTooltip}
          onClick={toggleSidecar} /> : graphControls}
        {exportedMode === "both" && <PublicationControl icon={themeIcon} label={readerThemeControls.trigger(themeName)}
          aria-haspopup="menu" aria-expanded={Boolean(themeMenu)} onClick={event => {
            setCanvasMenu(null);
            setAddressMenu(null);
            setThemeMenu(themeMenu ? null : event.currentTarget);
          }} />}
      </div>
      {resources && <PublicationTools publication={publication} resources={resources} page={page} searchFocus={searchFocus} onChoose={activateDocument} />}
      {resources && pins?.length ? trail(pins.map(id => ({id: nodeId(id)})), compassControls.pins) : null}
    </header>
    {resources ? <PublicationWorkspace sidecarId={`sidecar-${captionId}`} sidecarOpen={sidecarOpen}
      dock={dock} canDockLaterally={canDockLaterally} onDock={dock => navigation.changeCanvas({dock})}
      canvas={<div className="kplex-publication-canvas">
        {canvas}
        <div ref={cameraActions} className="kplex-publication-controls kplex-publication-camera-actions">{graphControls}</div>
        <div className="kplex-publication-status" aria-live="polite">
          {navigation.addressProblem && <p>{navigation.addressProblem === "ambiguous"
            ? compassControls.ambiguousAddress : compassControls.nodeUnavailable}</p>}
          {scene.truncated && <p>{compassControls.sceneLimited}</p>}
          {themeFailed && <p>{compassControls.themeUnavailable}</p>}
          {addressCopied && <p>{compassControls.addressCopied}</p>}
        </div>
      </div>}
      renderSidecar={/** Keep the same document instance when layout alone changes. */ (dock, switchDock) =>
        <PublicationSidecar publication={publication} resources={resources} id={`sidecar-${captionId}`} contentScope={`${markerPrefix}-document`}
          location={navigation.attention} colorMode={colorMode} onClose={closeSidecar} onNavigate={activateDocument} dock={dock} onSwitchDock={switchDock} />}
    /> : <>
      {canvas}
      <section className="kplex-publication-note" aria-labelledby={captionId} aria-live="polite">
        <h2 id={captionId}>{entry.node.name}</h2>
        {body && <p>{body}</p>}
      </section>
    </>}
    {resources && navigation.visits.length > 1 && trail(navigation.visits, compassControls.history, true)}
    {themeMenu && <PublicationCanvasMenu anchor={themeMenu} variant="theme" onDismiss={() => setThemeMenu(null)}
      choices={toolbarThemes.map(([theme, label, icon]) => ({label, icon, kind: "menuitemradio", checked: themeChoice === theme,
        select: () => navigation.changeCanvas({theme})}))} />}
    {canvasMenu && <PublicationCanvasMenu anchor={canvasMenu.anchor} point={canvasMenu.point} onDismiss={() => setCanvasMenu(null)}
      choices={[
        {label: compassControls.view, kind: "menuitemradio", checked: view === "compass", select: () => navigation.changeCanvas({view: "compass"})},
        {label: compassControls.mindMap, kind: "menuitemradio", checked: view === "mindmap", select: () => navigation.changeCanvas({view: "mindmap"})},
        {label: compassControls.crossLinks, kind: "menuitemcheckbox", checked: showCrossLinks, select: () => navigation.changeCanvas({crosslinks: !showCrossLinks})},
        ...(view === "compass" ? [{label: compassControls.showSiblings, kind: "menuitemcheckbox" as const, checked: showSiblings, select: toggleSiblings}] : []),
        {label: compassControls.linkOntology, kind: "menuitemcheckbox", checked: showOntology, select: () => navigation.changeCanvas({ontology: !showOntology})},
        ...(resources ? [{label: compassControls.sidecar, choices: [
          {label: compassControls.sidecarHide, kind: "menuitemradio" as const, checked: !sidecarOpen,
            select: () => navigation.changeCanvas({sidecar: false})},
          ...dockChoices.filter(([choice]) => canDockLaterally || choice === "bottom").map(([choice, label]) => ({
            label, kind: "menuitemradio" as const, checked: sidecarOpen && dock === choice,
            select: () => navigation.changeCanvas(canDockLaterally ? {dock: choice, sidecar: true} : {sidecar: true})})),
        ]}] : []),
        ...(exportedMode === "both" ? [{label: compassControls.theme, choices: toolbarThemes.map(([theme, label, icon]) => ({
          label: theme === "system" ? readerThemeControls.system : label, icon, kind: "menuitemradio" as const,
          checked: themeChoice === theme, select: () => navigation.changeCanvas({theme}),
        }))}] : []),
        {label: compassControls.about, choices: publicationResourceLinks},
      ]} />}
    {resources && addressMenu && copyLocation && <PublicationAddressMenu key={addressMenu.id} anchor={addressMenu.anchor}
      address={publicationAddress(page(), copyLocation).href}
      shortAddress={menuShortId && publicationAddress(page(), copyLocation, menuShortId).href}
      onDismiss={restoreFocus => {
        setAddressMenu(null);
        if (restoreFocus && addressMenu.anchor.isConnected) addressMenu.anchor.focus({preventScroll: true});
      }} onCopied={() => setAddressCopied(true)} />}
  </main>;
}
