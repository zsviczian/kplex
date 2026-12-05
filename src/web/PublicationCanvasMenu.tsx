/** Canvas context actions share the reader's anchored menu dismissal and viewport bounds. */
import {useRef, type KeyboardEvent} from "react";
import type {ViewPoint} from "../core/plex/views/contracts";
import {compassControls} from "../lang/webPublication";
import {FloatingLayer} from "../ui/components/FloatingLayer";

type CanvasChoice = Readonly<{label: string; kind: "menuitemradio" | "menuitemcheckbox"; checked: boolean; select: () => void}>;
const positioning = {preferredWidth: 216, minimumWidth: 160, viewportMargin: 8, anchorGap: 4, minimumMaxHeight: 180};

export function PublicationCanvasMenu({anchor, point, choices, onDismiss}: {
  anchor: HTMLElement; point?: ViewPoint; choices: readonly CanvasChoice[]; onDismiss: () => void;
}) {
  const anchorRef = useRef<HTMLElement | null>(anchor);
  const panel = useRef<HTMLDivElement>(null);
  anchorRef.current = anchor;

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Tab") {onDismiss(); return;}
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
    const index = buttons.findIndex(button => button === event.target);
    const target = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
      : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    event.preventDefault();
    event.stopPropagation();
    buttons[target]?.focus();
  }

  return <FloatingLayer open anchorRef={anchorRef} anchorPoint={point} panelRef={panel} insideRoots={() => [panel.current, anchor]}
    dismissWhenAnchorHidden onDismiss={onDismiss} portalTarget={() => anchor.closest(".kplex-publication")} positioning={positioning}>
    {style => <div ref={panel} style={style} className="kplex-publication-address-menu kplex-publication-canvas-menu" role="menu"
      aria-label={compassControls.graphOptions} onKeyDown={onKey}>
      {choices.map(({label, kind, checked, select}, index) => <button key={label} type="button" role={kind} aria-checked={checked}
        autoFocus={index === 0} onClick={() => {select(); onDismiss(); anchor.focus({preventScroll: true});}}>
        <span className="kplex-publication-menu-check" aria-hidden="true">{checked ? "✓" : ""}</span>{label}
      </button>)}
    </div>}
  </FloatingLayer>;
}
