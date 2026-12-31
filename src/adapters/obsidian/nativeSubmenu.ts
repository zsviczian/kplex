/**
 * Native Obsidian submenu compatibility boundary. Obsidian 1.14.2 exposes
 * MenuItem.setSubmenu at runtime, although the installed 1.13 API declarations
 * omit it. The host owns hover, keyboard/touch navigation and menu cleanup. Selected submenu
 * parents use a label check: Obsidian converts boolean checked states to native checkboxes,
 * which cannot also present submenu children on macOS.
 */
import type { Menu, MenuItem } from "obsidian";

/** Add a native submenu, falling back to accessible flat actions on hosts without the private capability. */
export function addNativeSubmenu(menu: Menu, title: string, icon: string, populate: (submenu: Menu) => void, checked?: boolean): (checked: boolean) => void {
  let supported = false;
  let updateChecked: (value: boolean) => void = () => {};
  menu.addItem(/** Bind the host-owned submenu, or label the flat fallback group. */ (item: MenuItem) => {
    const native = item as MenuItem & { setSubmenu?: () => Menu };
    if (typeof native.setSubmenu !== "function") {
      item.setTitle(title).setIsLabel(true);
      if (checked !== undefined) item.setChecked(checked);
      updateChecked = value => setLiveMenuChecked(item, value);
      return;
    }
    supported = true;
    // Keep checked null for actual submenus. Even false becomes type: "checkbox" in Obsidian's
    // native template and loses the child menu. Leaf actions retain normal native checkmarks.
    updateChecked = value => {item.setTitle(value ? `✓ ${title}` : title);};
    updateChecked(checked === true);
    item.setIcon(icon);
    if (checked !== undefined) item.setChecked(null);
    const submenu = native.setSubmenu();
    if (domMenuTrees.has(menu)) useDomMenuTree(submenu);
    populate(submenu);
  });
  if (!supported) populate(menu);
  return updateChecked;
}

/** Obsidian caches the check icon after removing it. Reattach it when a live row is checked again. */
export function setLiveMenuChecked(item: MenuItem, checked: boolean): void {
  item.setChecked(checked);
  const {dom, checkIconEl} = item as MenuItem & {dom?: HTMLElement; checkIconEl?: HTMLElement};
  if (checked && dom && checkIconEl && checkIconEl.parentElement !== dom) dom.appendChild(checkIconEl);
}

type MenuEvent = MouseEvent | KeyboardEvent;
type MenuAction = (event: MenuEvent) => void;
type DomMenu = Menu & {
  items?: (MenuItem & {handleEvent?: MenuAction; submenu?: Menu})[];
  selected?: number;
  runItemAction?: (item: MenuItem, event: MenuEvent, action?: MenuAction) => void;
  onEnter?: (event: KeyboardEvent) => false;
};
const domMenuTrees = new WeakSet<Menu>();
const retainedActions = new WeakMap<Menu, WeakSet<MenuItem>>();

function useDomMenuTree(menu: DomMenu): void {
  if (domMenuTrees.has(menu)) return;
  domMenuTrees.add(menu);
  menu.setUseNativeMenu(false);
  for (const row of menu.items ?? []) if (row.submenu) useDomMenuTree(row.submenu);
}

/** Opt individual actions into the host DOM menu's existing pointer and keyboard dispatch. */
export function retainMenuItem(root: Menu, menu: Menu, item: MenuItem): void {
  const native: DomMenu = menu;
  const {runItemAction, onEnter} = native;
  if (typeof runItemAction !== "function" || typeof onEnter !== "function" || !Array.isArray(native.items)) return;
  let retained = retainedActions.get(menu);
  if (!retained) {
    // OS menus close on selection. Use Obsidian's DOM presenter for this menu tree only.
    useDomMenuTree(root);
    useDomMenuTree(menu);
    const items = new WeakSet<MenuItem>();
    retainedActions.set(menu, items);
    retained = items;
    native.runItemAction = function (this: DomMenu, row, event, action) {
      if (items.has(row)) action?.(event);
      else runItemAction.call(this, row, event, action);
    };
    native.onEnter = function (this: DomMenu, event) {
      const row = this.items?.[this.selected ?? -1];
      if (row && items.has(row) && typeof row.handleEvent === "function") {
        event.preventDefault();
        row.handleEvent(event);
      } else onEnter.call(this, event);
      return false;
    };
  }
  retained.add(item);
}
