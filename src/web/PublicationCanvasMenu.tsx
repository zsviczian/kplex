/** Canvas context actions share the reader's anchored menu dismissal and viewport bounds. */
import {useLayoutEffect, useRef, useState, type KeyboardEvent} from "react";
import type {ViewPoint} from "../core/plex/views/contracts";
import {compassControls, readerThemeControls} from "../lang/webPublication";
import {FloatingLayer} from "../ui/components/FloatingLayer";
import {PublicationGlyph, type PublicationControlIcon} from "./PublicationControl";

type CanvasChoice = Readonly<{label: string; icon?: PublicationControlIcon; kind: "menuitemradio" | "menuitemcheckbox"; checked: boolean; select: () => void}>;
type CanvasSubmenu = Readonly<{label: string; choices: readonly CanvasChoice[]}>;
const positioning = {preferredWidth: 216, minimumWidth: 160, viewportMargin: 8, anchorGap: 4, minimumMaxHeight: 180};
const themePositioning = {...positioning, preferredWidth: 142, minimumWidth: 112, minimumMaxHeight: 138};

/** Present canvas actions with a nested menu that fits in the same viewport-bounded layer. */
export function PublicationCanvasMenu({anchor, point, choices, onDismiss, variant = "canvas"}: {
  anchor: HTMLElement; point?: ViewPoint; choices: readonly (CanvasChoice | CanvasSubmenu)[]; onDismiss: () => void;
  variant?: "canvas" | "theme";
}) {
  const anchorRef = useRef<HTMLElement | null>(anchor);
  const panel = useRef<HTMLDivElement>(null);
  const nested = useRef<HTMLDivElement>(null);
  const [submenu, setSubmenu] = useState<string | null>(null);
  const isThemeMenu = variant === "theme";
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
  function item({label, icon, kind, checked, select}: CanvasChoice, autofocus = false) {
    return <button key={label} type="button" role={kind} aria-checked={checked}
      autoFocus={autofocus} onClick={() => {select(); onDismiss(); anchor.focus({preventScroll: true});}}>
      <span className="kplex-publication-menu-check" aria-hidden="true">{checked ? "✓" : ""}</span>
      {icon && <PublicationGlyph icon={icon} />}{label}
    </button>;
  }

  return <FloatingLayer open anchorRef={anchorRef} anchorPoint={point} panelRef={panel} insideRoots={() => [panel.current, anchor]}
    dismissWhenAnchorHidden onDismiss={onDismiss} portalTarget={() => anchor.closest(".kplex-publication")}
    positioning={isThemeMenu ? themePositioning : positioning}
    handleEscape={event => {
      if (!submenu) return true;
      event.preventDefault();
      event.stopPropagation();
      closeSubmenu();
      return false;
    }}>
    {style => <div ref={panel} style={style} className="kplex-publication-address-menu kplex-publication-canvas-menu" role="menu"
      aria-label={isThemeMenu ? readerThemeControls.label : compassControls.graphOptions} onKeyDown={onKey}>
      {choices.map((choice, index) => "choices" in choice ? <div key={choice.label} role="none">
        <button type="button" role="menuitem" aria-haspopup="menu" aria-expanded={submenu === choice.label}
          onClick={() => submenu === choice.label ? closeSubmenu() : setSubmenu(choice.label)}>
          <span className="kplex-publication-menu-check" aria-hidden="true" />{choice.label}
          <span className="kplex-publication-submenu-arrow" aria-hidden="true">▸</span>
        </button>
        {submenu === choice.label && <div ref={nested} role="menu" aria-label={choice.label}>
          {choice.choices.map(leaf => item(leaf))}
        </div>}
      </div> : item(choice, isThemeMenu ? choice.checked : index === 0))}
    </div>}
  </FloatingLayer>;
}
