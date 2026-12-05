/** Canvas context actions share the reader's anchored menu dismissal and viewport bounds. */
import {useLayoutEffect, useRef, useState, type KeyboardEvent} from "react";
import type {ViewPoint} from "../core/plex/views/contracts";
import {compassControls} from "../lang/webPublication";
import {FloatingLayer} from "../ui/components/FloatingLayer";

type CanvasChoice = Readonly<{label: string; kind: "menuitemradio" | "menuitemcheckbox"; checked: boolean; select: () => void}>;
type CanvasSubmenu = Readonly<{label: string; choices: readonly CanvasChoice[]}>;
const positioning = {preferredWidth: 216, minimumWidth: 160, viewportMargin: 8, anchorGap: 4, minimumMaxHeight: 180};

/** Present canvas actions with a nested menu that fits in the same viewport-bounded layer. */
export function PublicationCanvasMenu({anchor, point, choices, onDismiss}: {
  anchor: HTMLElement; point?: ViewPoint; choices: readonly (CanvasChoice | CanvasSubmenu)[]; onDismiss: () => void;
}) {
  const anchorRef = useRef<HTMLElement | null>(anchor);
  const panel = useRef<HTMLDivElement>(null);
  const nested = useRef<HTMLDivElement>(null);
  const [submenu, setSubmenu] = useState<string | null>(null);
  anchorRef.current = anchor;

  /** Focus the current choice on entry, falling back to the first item. */
  function focusSubmenu() {
    const menu = nested.current;
    (menu?.querySelector<HTMLButtonElement>("[aria-checked=true]") ?? menu?.querySelector("button"))?.focus();
  }

  useLayoutEffect(() => {
    if (submenu) focusSubmenu();
  }, [submenu]);

  /** Restore the submenu trigger while keeping the parent menu open. */
  function closeSubmenu() {
    setSubmenu(null);
    panel.current?.querySelector<HTMLButtonElement>("[aria-haspopup=menu][aria-expanded=true]")?.focus();
  }

  /** Keep arrow traversal within the focused menu and support keyboard entry and return. */
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Tab") {onDismiss(); return;}
    const target = event.target as HTMLButtonElement;
    const menu = target.closest("[role=menu]");
    if (!menu) return;
    if (event.key === "ArrowRight" && target.getAttribute("aria-haspopup") === "menu") {
      if (submenu) focusSubmenu();
      else target.click();
    } else if (event.key === "ArrowLeft" && menu !== panel.current) closeSubmenu();
    else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      const buttons = Array.from(menu.querySelectorAll("button")).filter(button => button.closest("[role=menu]") === menu);
      const index = buttons.indexOf(target);
      const next = event.key === "Home" ? 0 : event.key === "End" ? buttons.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
      buttons[next]?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  /** Apply a leaf choice and return focus to the canvas menu trigger. */
  function item({label, kind, checked, select}: CanvasChoice, index: number, autofocus = false) {
    return <button key={label} type="button" role={kind} aria-checked={checked}
      autoFocus={autofocus && index === 0} onClick={() => {select(); onDismiss(); anchor.focus({preventScroll: true});}}>
      <span className="kplex-publication-menu-check" aria-hidden="true">{checked ? "✓" : ""}</span>{label}
    </button>;
  }

  return <FloatingLayer open anchorRef={anchorRef} anchorPoint={point} panelRef={panel} insideRoots={() => [panel.current, anchor]}
    dismissWhenAnchorHidden onDismiss={onDismiss} portalTarget={() => anchor.closest(".kplex-publication")} positioning={positioning}
    handleEscape={event => {
      if (!submenu) return true;
      event.preventDefault();
      event.stopPropagation();
      closeSubmenu();
      return false;
    }}>
    {style => <div ref={panel} style={style} className="kplex-publication-address-menu kplex-publication-canvas-menu" role="menu"
      aria-label={compassControls.graphOptions} onKeyDown={onKey}>
      {choices.map((choice, index) => "choices" in choice ? <div key={choice.label} role="none">
        <button type="button" role="menuitem" aria-haspopup="menu" aria-expanded={submenu === choice.label}
          onClick={() => submenu === choice.label ? closeSubmenu() : setSubmenu(choice.label)}>
          <span className="kplex-publication-menu-check" aria-hidden="true" />{choice.label}
          <span className="kplex-publication-submenu-arrow" aria-hidden="true">▸</span>
        </button>
        {submenu === choice.label && <div ref={nested} role="menu" aria-label={choice.label}>
          {choice.choices.map((leaf, index) => item(leaf, index))}
        </div>}
      </div> : item(choice, index, true))}
    </div>}
  </FloatingLayer>;
}
