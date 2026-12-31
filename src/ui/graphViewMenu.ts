/** Native menu controls shared by canvas and node context menus. */
import type {Menu, MenuItem} from "obsidian";
import {addNativeSubmenu, retainMenuItem, setLiveMenuChecked} from "../adapters/obsidian/nativeSubmenu";
import {NODE_SORT_OPTIONS, type NodeSortOrder} from "../core/plex/nodeSortOrder";
import type {Translator} from "../lang";
import {AUTO_LENS_INFERRED, AUTO_LENS_NODE_TYPES, isAutoLensActive, type AutoLensCatalog, type AutoLensSelection, type AutoLensState} from "../lens/AutoLens";
import type {GraphLensDefinition} from "../lens/GraphLens";

export type GraphViewMenu = Readonly<{
  sort: NodeSortOrder;
  setSort: (order: NodeSortOrder) => void;
  lenses: readonly GraphLensDefinition[];
  lensesReadOnly: boolean;
  setLensEnabled: (id: string | null, enabled: boolean) => Promise<void>;
  autoLens: AutoLensState;
  setAutoLens: (key: keyof AutoLensState, selection: AutoLensSelection) => void;
}>;

/** Reuse the invoking view's settings, lifetime guard and temporary selections. */
export function appendGraphViewMenus(menu: Menu, translate: Translator, options: GraphViewMenu, catalog: AutoLensCatalog, current: () => boolean, fixedLayout: boolean): void {
  if (!fixedLayout) addNativeSubmenu(menu, translate("filter.sortMenu"), "arrow-down-wide-narrow", submenu => {
    for (const [order, label] of NODE_SORT_OPTIONS) submenu.addItem(item => item.setTitle(translate(label)).setChecked(options.sort === order)
      .onClick(() => {if (current()) options.setSort(order);}));
  });
  addNativeSubmenu(menu, translate("filter.graphLenses"), "filter", submenu => {
    if (options.lenses.length) appendSavedLenses(menu, submenu, translate, options, current);
    let autoLens = options.autoLens;
    const updateAutoLens = addNativeSubmenu(submenu, translate("filter.autoLens"), "list-filter", automatic => {
      const addSelection = (key: keyof AutoLensState, title: string, icon: string, choices: readonly (readonly [string, string])[]) => {
        const updateCategory = addNativeSubmenu(automatic, title, icon, category => {
          appendSelection(menu, category, translate, choices, autoLens[key], current, selection => {
            autoLens = {...autoLens, [key]: selection};
            options.setAutoLens(key, selection);
            updateCategory(selection !== null);
            updateAutoLens(isAutoLensActive(autoLens));
          });
        }, autoLens[key] !== null);
      };
      addSelection("tags", translate("filter.visibilityTags"), "tags", catalog.tags);
      addSelection("kinds", translate("filter.autoLensNodeTypes"), "shapes", AUTO_LENS_NODE_TYPES.map(([kind, label]) => [kind, translate(label)]));
      addSelection("ontology", translate("node.gateAnalytics.ontologyHeading"), "git-branch",
        catalog.ontology.map(([key, name]) => [key, key === AUTO_LENS_INFERRED ? translate("node.gateAnalytics.inferred") : name]));
    }, isAutoLensActive(autoLens));
  });
}

function appendSavedLenses(root: Menu, menu: Menu, translate: Translator, options: GraphViewMenu, current: () => boolean): void {
  let lenses = options.lenses, pending = 0;
  const rows = new Map<string, MenuItem>(), bulk = new Map<boolean, MenuItem>();
  const unavailable = (enabled: boolean) => options.lensesReadOnly || lenses.every(lens => lens.enabled === enabled);
  const refresh = () => {
    for (const [enabled, row] of bulk) row.setDisabled(unavailable(enabled));
    for (const lens of lenses) {
      const row = rows.get(lens.id);
      if (row) setLiveMenuChecked(row.setDisabled(options.lensesReadOnly), lens.enabled);
    }
  };
  const change = (id: string | null, enabled: boolean) => {
    if (!current() || options.lensesReadOnly) return;
    lenses = lenses.map(lens => id === null || id === lens.id ? {...lens, enabled} : lens);
    refresh();
    pending++;
    void options.setLensEnabled(id, enabled).finally(() => {
      if (--pending) return;
      lenses = options.lenses;
      refresh();
    });
  };
  for (const enabled of [true, false]) menu.addItem(item => {
    retainMenuItem(root, menu, item);
    bulk.set(enabled, item.setTitle(translate(enabled ? "visibility.enableAll" : "visibility.disableAll"))
      .onClick(() => {if (!unavailable(enabled)) change(null, enabled);}));
  });
  menu.addSeparator();
  for (const lens of lenses) menu.addItem(item => {
    retainMenuItem(root, menu, item);
    rows.set(lens.id, item.setTitle(lens.name).onClick(() => {
      const latest = lenses.find(candidate => candidate.id === lens.id);
      if (latest) change(lens.id, !latest.enabled);
    }));
  });
  menu.addSeparator();
  refresh();
}

function appendSelection(root: Menu, menu: Menu, translate: Translator, choices: readonly (readonly [string, string])[],
  selection: AutoLensSelection, current: () => boolean, change: (selection: AutoLensSelection) => void): void {
  const rows = new Map<string, MenuItem>();
  const updateBulk: (() => void)[] = [];
  const selected = (value: string): boolean => selection === null || selection.has(value);
  const apply = (next: AutoLensSelection): void => {
    if (!current()) return;
    selection = next;
    change(selection);
    for (const [value, row] of rows) setLiveMenuChecked(row, selected(value));
    updateBulk.forEach(update => update());
  };
  const setChoices = (predicate: (value: string) => boolean): void => {
    const values = choices.filter(([value]) => predicate(value)).map(([value]) => value);
    apply(values.length && values.length === choices.length ? null : new Set(values));
  };
  const addBulk = (title: string, disabled: () => boolean, action: () => void) => menu.addItem(item => {
    retainMenuItem(root, menu, item);
    item.setTitle(title).setDisabled(disabled()).onClick(() => {if (!disabled()) action();});
    updateBulk.push(() => {item.setDisabled(disabled());});
  });
  addBulk(translate("filter.autoLensSelectAll"), () => selection === null, () => apply(null));
  addBulk(translate("filter.autoLensSelectNone"), () => selection?.size === 0, () => apply(new Set()));
  addBulk(translate("filter.autoLensInvert"), () => !choices.length, () => setChoices(value => !selected(value)));
  if (choices.length) menu.addSeparator();
  for (const [value, label] of choices) menu.addItem(item => {
    retainMenuItem(root, menu, item);
    rows.set(value, item.setTitle(label).setChecked(selected(value)).onClick(() =>
      setChoices(option => option === value ? !selected(option) : selected(option))));
  });
}
