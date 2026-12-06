/** Canvas context actions share the reader's anchored menu dismissal and viewport bounds. */
import {useLayoutEffect, useRef, useState, type KeyboardEvent} from "react";
import type {ViewPoint} from "../core/plex/views/contracts";
import {compassControls, readerBrandControls, readerThemeControls} from "../lang/webPublication";
import {FloatingLayer} from "../ui/components/FloatingLayer";
import {PublicationGlyph, type PublicationControlIcon} from "./PublicationControl";

type CanvasChoice = Readonly<{label: string; icon?: PublicationControlIcon; select: () => void}> & (
  Readonly<{kind: "menuitem"; checked?: never}> | Readonly<{kind: "menuitemradio" | "menuitemcheckbox"; checked: boolean}>
);
type MenuLink = Readonly<{label: string; href: string}>;
type MenuItem = CanvasChoice | MenuLink;
type CanvasSubmenu = Readonly<{label: string; choices: readonly MenuItem[]}>;
const positioning = {preferredWidth: 216, minimumWidth: 160, viewportMargin: 8, anchorGap: 4, minimumMaxHeight: 180};
const themePositioning = {...positioning, preferredWidth: 142, minimumWidth: 112, minimumMaxHeight: 138};
const brandPositioning = {...positioning, preferredWidth: 280, minimumMaxHeight: 235};
const variants = {
  canvas: {label: compassControls.graphOptions, positioning},
  theme: {label: readerThemeControls.label, positioning: themePositioning},
  brand: {label: readerBrandControls.label, positioning: brandPositioning},
};

/** Anchors do not support the native autofocus attribute. */
function focusFirstLink(link: HTMLAnchorElement | null): void {
  link?.focus({preventScroll: true});
}

/** Present canvas actions with a nested menu that fits in the same viewport-bounded layer. */
export function PublicationCanvasMenu({anchor, point, choices, onDismiss, variant = "canvas"}: {
  anchor: HTMLElement; point?: ViewPoint; choices: readonly (MenuItem | CanvasSubmenu)[]; onDismiss: () => void;
  variant?: keyof typeof variants;
}) {
  const anchorRef = useRef<HTMLElement | null>(anchor);
  const panel = useRef<HTMLDivElement>(null);
  const nested = useRef<HTMLDivElement>(null);
  const [submenu, setSubmenu] = useState<string | null>(null);
  const menuVariant = variants[variant];
  anchorRef.current = anchor;

  /** Focus the current choice on entry, falling back to the first item. */
  function focusSubmenu() {
    const menu = nested.current;
    (menu?.querySelector<HTMLElement>("[aria-checked=true]") ?? menu?.querySelector<HTMLElement>("[role^=menuitem]"))?.focus();
  }

  useLayoutEffect(() => {
    if (submenu) focusSubmenu();
  }, [submenu]);

  /** Restore the submenu trigger while keeping the parent menu open. */
  function closeSubmenu() {
    setSubmenu(null);
    panel.current?.querySelector<HTMLButtonElement>("[aria-haspopup=menu][aria-expanded=true]")?.focus();
  }

  /** Restore focus to the trigger after dismissing the menu. */
  function closeMenu() {
    onDismiss();
    anchor.focus({preventScroll: true});
  }

  /** Keep arrow traversal within the focused menu and support keyboard entry and return. */
  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Tab") {closeMenu(); return;}
    const target = event.target as HTMLElement;
    const menu = target.closest("[role=menu]");
    if (!menu) return;
    if (event.key === "ArrowRight" && target.getAttribute("aria-haspopup") === "menu") {
      if (target.getAttribute("aria-expanded") === "true") focusSubmenu();
      else target.click();
    } else if (event.key === "ArrowLeft" && menu !== panel.current) closeSubmenu();
    else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      const items = Array.from(menu.querySelectorAll<HTMLElement>("[role^=menuitem]")).filter(item => item.closest("[role=menu]") === menu);
      const index = items.indexOf(target);
      const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1
        : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  /** Render a native link or a canvas action with the same dismissal behavior. */
  function item(choice: MenuItem, autofocus = false) {
    if ("href" in choice) {
      return <a key={choice.href} role="menuitem" ref={autofocus ? focusFirstLink : undefined}
        href={choice.href} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>{choice.label}</a>;
    }
    const {label, icon, kind, checked, select} = choice;
    return <button key={label} type="button" role={kind} aria-checked={checked}
      autoFocus={autofocus} onClick={() => {closeMenu(); select();}}>
      <span className="kplex-publication-menu-check" aria-hidden="true">{checked ? "✓" : ""}</span>
      {icon && <PublicationGlyph icon={icon} />}{label}
    </button>;
  }

  return <FloatingLayer open anchorRef={anchorRef} anchorPoint={point} panelRef={panel} insideRoots={() => [panel.current, anchor]}
    dismissWhenAnchorHidden onDismiss={onDismiss} portalTarget={() => anchor.closest(".kplex-publication")}
    positioning={menuVariant.positioning}
    handleEscape={event => {
      if (!submenu) return true;
      event.preventDefault();
      event.stopPropagation();
      closeSubmenu();
      return false;
    }}>
    {style => <div ref={panel} style={style} className="kplex-publication-address-menu kplex-publication-canvas-menu" role="menu"
      aria-label={menuVariant.label} onKeyDown={onKey}>
      {choices.map((choice, index) => "choices" in choice ? <div key={choice.label} role="none">
        <button type="button" role="menuitem" aria-haspopup="menu" aria-expanded={submenu === choice.label}
          onClick={() => submenu === choice.label ? closeSubmenu() : setSubmenu(choice.label)}>
          <span className="kplex-publication-menu-check" aria-hidden="true" />{choice.label}
          <span className="kplex-publication-submenu-arrow" aria-hidden="true">▸</span>
        </button>
        {submenu === choice.label && <div ref={nested} role="menu" aria-label={choice.label}>
          {choice.choices.map(leaf => item(leaf))}
        </div>}
      </div> : item(choice, variant === "theme" ? "checked" in choice && choice.checked : index === 0))}
    </div>}
  </FloatingLayer>;
}
