/** A publication owns its Sidecar layout state and pointer capture for the lifetime of one mount. */
import {useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode} from "react";
import {compassControls} from "../lang/webPublication";
import type {SidecarDock} from "../core/plex/publicationCanvas";

const lateralDockMinWidth = 736;
const dividerSpace = 20;

type Drag = Readonly<{pointer: number; origin: number; size: number}>;

type DividerProps = Readonly<{
  dock: SidecarDock; sidecarId: string; size: number; minimum: number; maximum: number; onSize: (size: number) => void;
}>;

/** Give pointer, touch and keyboard users one physical boundary with the same size limits. */
function SidecarDivider({dock, sidecarId, size, minimum, maximum, onSize}: DividerProps) {
  const element = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const isLateral = dock !== "bottom";
  const growthDirection = dock === "left" ? 1 : -1;

  /** Convert a viewport-space pointer into the active split axis. */
  function coordinate(event: PointerEvent<HTMLDivElement>): number {
    return isLateral ? event.clientX : event.clientY;
  }

  /** Apply a finite pixel size within the two panes' available room. */
  function resize(value: number): void {
    onSize(Math.max(minimum, Math.min(maximum, Math.round(value))));
  }

  /** Retire only this divider's active capture, including during a dock change. */
  function release(target: HTMLDivElement, pointer: number): void {
    if (drag.current?.pointer !== pointer) return;
    drag.current = null;
    if (target.hasPointerCapture(pointer)) target.releasePointerCapture(pointer);
  }

  useLayoutEffect(() => {
    const target = element.current;
    /** A hidden, rotated or unmounted split ends the old physical gesture. */
    return () => {if (target && drag.current) release(target, drag.current.pointer);};
  }, [dock]);

  /** Focus the separator without scrolling and keep the drag alive outside its narrow target. */
  function start(event: PointerEvent<HTMLDivElement>): void {
    if (event.button !== 0 || drag.current) return;
    event.preventDefault();
    event.currentTarget.focus({preventScroll: true});
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {pointer: event.pointerId, origin: coordinate(event), size};
  }

  /** Moving the divider towards the graph always grows the Sidecar. */
  function move(event: PointerEvent<HTMLDivElement>): void {
    const active = drag.current;
    if (active?.pointer === event.pointerId) resize(active.size + growthDirection * (coordinate(event) - active.origin));
  }

  /** Commit the final position and release this pointer. */
  function end(event: PointerEvent<HTMLDivElement>): void {
    move(event);
    release(event.currentTarget, event.pointerId);
  }

  /** Cancellation and lost capture preserve the last size that was actually displayed. */
  function cancel(event: PointerEvent<HTMLDivElement>): void {
    release(event.currentTarget, event.pointerId);
  }

  /** Match the arrow's physical movement and offer direct access to the two limits. */
  function key(event: KeyboardEvent<HTMLDivElement>): void {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const [increase, decrease] = isLateral ? dock === "left" ? ["ArrowRight", "ArrowLeft"] : ["ArrowLeft", "ArrowRight"] : ["ArrowUp", "ArrowDown"];
    const step = event.shiftKey ? 1 : 10;
    let value: number;
    if (event.key === "Home") value = minimum;
    else if (event.key === "End") value = maximum;
    else if (event.key === increase) value = size + step;
    else if (event.key === decrease) value = size - step;
    else return;
    event.preventDefault();
    resize(value);
  }

  return <div ref={element} className="kplex-publication-divider" role="separator" tabIndex={0}
    aria-label={compassControls.resizeSidecar} aria-controls={sidecarId} aria-orientation={isLateral ? "vertical" : "horizontal"}
    aria-valuemin={minimum} aria-valuemax={maximum} aria-valuenow={size}
    onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={cancel} onLostPointerCapture={cancel} onKeyDown={key} />;
}

/** Fit the split to its own reader element and remember both axes while switching placement. */
export function PublicationWorkspace({canvas, sidecarId, sidecarOpen, preferredDock, onDock, renderSidecar}: {
  canvas: ReactNode; sidecarId: string; sidecarOpen: boolean; preferredDock: SidecarDock; onDock: (dock: SidecarDock) => void;
  renderSidecar: (dock: SidecarDock, switchDock?: () => void) => ReactNode;
}) {
  const container = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState({width: 0, height: 0});
  const [dimensions, setDimensions] = useState<Partial<Record<SidecarDock, number>>>({});
  const canDockLaterally = available.width >= lateralDockMinWidth;
  const dock = canDockLaterally ? preferredDock : "bottom";
  const isLateral = dock !== "bottom";
  const extent = isLateral ? available.width : available.height;
  const maximum = Math.max(0, extent - (isLateral ? 260 : 160) - dividerSpace);
  const minimum = Math.min(maximum, isLateral ? 240 : 120);
  const requested = dimensions[dock] ?? Math.round(extent * (isLateral ? .34 : .43));
  const size = Math.max(minimum, Math.min(maximum, requested));
  const style = sidecarOpen ? {
    "--kplex-publication-sidecar-size": `${size}px`,
    "--kplex-publication-divider-size": `${dividerSpace}px`,
  } as CSSProperties : undefined;

  useLayoutEffect(() => {
    const target = container.current, owner = target?.ownerDocument.defaultView;
    if (!target || !owner) return;
    const workspace = target;
    /** A reader inside a narrow embed also needs the bottom layout on a wide monitor. */
    function measure() {
      const width = workspace.clientWidth, height = workspace.clientHeight;
      setAvailable(previous => previous.width === width && previous.height === height ? previous : {width, height});
    }
    const observer = new owner.ResizeObserver(measure);
    observer.observe(target);
    measure();
    return () => observer.disconnect();
  }, []);

  /** Keep the user-chosen size for the physical axis that received this input. */
  function resize(size: number): void {
    setDimensions(previous => previous[dock] === size ? previous : {...previous, [dock]: size});
  }

  /** Moving Sidecar reflows the same document and leaves its current navigation intact. */
  function switchDock(): void {
    onDock(dock === "bottom" ? "right" : "bottom");
  }

  return <div ref={container} className={`kplex-publication-workspace${sidecarOpen ? " is-sidecar-open" : ""}`}
    data-sidecar-dock={sidecarOpen ? dock : undefined} style={style}>
    {canvas}
    {sidecarOpen ? <>
      <SidecarDivider dock={dock} sidecarId={sidecarId} size={size} minimum={minimum} maximum={maximum} onSize={resize} />
      {renderSidecar(dock, canDockLaterally ? switchDock : undefined)}
    </> : <div id={sidecarId} hidden />}
  </div>;
}
