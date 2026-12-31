/**
 * Host-bound canvas menu composition. The caller owns the view, modal/settings effects and native
 * menu lifetime; this builder receives localized copy, current display state and narrow callbacks.
 * Node and relationship menus retain their separate semantic owners.
 */
import { Menu, type MenuItem } from "obsidian";
import {addNativeSubmenu, retainMenuItem, setLiveMenuChecked} from "../adapters/obsidian/nativeSubmenu";
import type { ActionId } from "../core/plex/actions";
import {captureAttachmentVisibility} from "../core/plex/attachmentVisibility";
import {contentVisibilityPatch, type ContentVisibilityValues} from "../core/plex/contentVisibility";
import type { Translator } from "../lang";
import {nodeVisibilityControls, type CanvasVisibilityKey} from "./features/ContentVisibilityActions";
import type {CapturedCanvasViewMenuItem} from "./plexViews/contributionContracts";
import {appendCanvasViewMenu} from "./plexViews/contributionMenu";
import {appendGraphViewMenus, type GraphViewMenu} from "./graphViewMenu";
import type {AutoLensCatalog} from "../lens/AutoLens";

type VisibilityMenu = {
  values: ContentVisibilityValues;
  fixedDocumentLayout?: boolean;
  set: (enabled: boolean, key?: CanvasVisibilityKey) => Promise<void>;
  relationshipLabels?: {checked: boolean; disabled: boolean; set: (enabled: boolean) => Promise<void>};
};

function appendVisibilityMenu(root: Menu, menu: Menu, translate: Translator, visibility: VisibilityMenu, current: () => boolean): void {
  const scope = visibility.fixedDocumentLayout ? "document" : "lenses";
  let values = visibility.values, pending = 0;
  const rows = new Map<CanvasVisibilityKey, MenuItem>(), bulk = new Map<boolean, MenuItem>();
  const effective = () => ({...values, ...captureAttachmentVisibility(values)});
  const disabled = (key: CanvasVisibilityKey) => scope === "document" && key === "renderSiblings";
  const refresh = () => {
    const visible = effective();
    for (const [key, row] of rows) setLiveMenuChecked(row, !disabled(key) && Boolean(visible[key]));
    for (const [enabled, row] of bulk) row.setDisabled(!Object.keys(contentVisibilityPatch(values, scope, enabled)).length);
  };
  const set = (enabled: boolean, key?: CanvasVisibilityKey) => {
    if (!current()) return;
    const patch = contentVisibilityPatch(values, scope, enabled, key);
    if (!Object.keys(patch).length) return;
    values = {...values, ...patch};
    refresh();
    pending++;
    void visibility.set(enabled, key).finally(() => {
      if (--pending) return;
      values = visibility.values;
      refresh();
    });
  };
  for (const enabled of [true, false]) menu.addItem(item => {
    retainMenuItem(root, menu, item);
    bulk.set(enabled, item.setTitle(translate(enabled ? "visibility.enableAll" : "visibility.disableAll")).onClick(() => set(enabled)));
  });
  menu.addSeparator();
  for (const [key, label] of [...nodeVisibilityControls, ["renderSiblings", "filter.siblings"], ["showCrossLinks", "filter.crossLinks"]] as const) {
    menu.addItem(item => {
      retainMenuItem(root, menu, item);
      rows.set(key, item.setTitle(translate(label)).setDisabled(disabled(key)).onClick(() => set(!effective()[key], key)));
    });
  }
  refresh();
  const labels = visibility.relationshipLabels;
  if (labels) {
    menu.addSeparator();
    let saving = false;
    menu.addItem(item => {
      retainMenuItem(root, menu, item);
      item.setTitle(translate("settings.ui.show.relationship.labels")).setChecked(labels.checked).setDisabled(labels.disabled).onClick(() => {
        if (saving || labels.disabled || !current()) return;
        saving = true;
        const enabled = !labels.checked;
        setLiveMenuChecked(item.setDisabled(true), enabled);
        void labels.set(enabled).finally(() => {
          saving = false;
          setLiveMenuChecked(item.setDisabled(labels.disabled), labels.checked);
        });
      });
    });
  }
}

/** Build the bare-canvas menu with checked display modes and support reporting as the last item. */
export function createPlexContextMenu(options: {
  translate: Translator;
  zen: boolean;
  fullscreen: boolean;
  fullscreenAvailable: boolean;
  runAction: (id: ActionId) => void;
  reportBug: () => void;
  readOnly?: {active: boolean; toggle: () => void};
  contributions?: readonly CapturedCanvasViewMenuItem[];
  views?: readonly CapturedCanvasViewMenuItem[];
  breadcrumbsAvailable?: boolean;
  publishAvailable?: boolean;
  graphViewMenu?: GraphViewMenu;
  autoLensCatalog?: AutoLensCatalog;
  current?: () => boolean;
  visibility?: VisibilityMenu;
}): Menu {
  const { translate, runAction } = options;
  const menu = new Menu();
  if (options.views?.length) addNativeSubmenu(menu, translate("view.menu"), "panels-top-left",
    /** The controller captures this canvas and all registered subview choices before opening. */ submenu => appendCanvasViewMenu(submenu, options.views ?? [], translate));
  const visibility = options.visibility;
  if (visibility) addNativeSubmenu(menu, translate("filter.visibility"), "eye", submenu =>
    appendVisibilityMenu(menu, submenu, translate, visibility, options.current ?? (() => true)));
  if (options.graphViewMenu && options.current && options.autoLensCatalog)
    appendGraphViewMenus(menu, translate, options.graphViewMenu, options.autoLensCatalog, options.current, options.visibility?.fixedDocumentLayout === true);
  menu.addItem(/** Start/resume the same view session as commands and local shortcuts. */ item => item
    .setTitle(translate("actions.view.wander.start")).setIcon("shuffle")
    .onClick(/** Keep the surface captured by the composing caller. */ () => runAction("view.wander.start")));
  addNativeSubmenu(menu, translate("export.menu"), "download", /** Native menus retain their owning canvas and user activation. */ submenu => {
    submenu.addItem(/** Markdown uses the same captured scene service as the published command. */ item => item
      .setTitle(translate("export.canvasMarkdown")).setIcon("file-output")
      .onClick(/** Dispatch on the composing surface. */ () => runAction("view.export.markdown")));
    submenu.addItem(/** Image output also retains the same toolbar/palette service. */ item => item
      .setTitle(translate("export.canvasImage")).setIcon("image")
      .onClick(/** Dispatch on the composing surface. */ () => runAction("view.export.image")));
    submenu.addItem(/** The native view owns this trail; an empty trail cannot export. */ item => item
      .setTitle(translate("export.breadcrumbsMarkdown")).setIcon("footprints")
      .setDisabled(!options.breadcrumbsAvailable)
      .onClick(/** Clipboard export starts within the owning native gesture. */ () => {if (options.breadcrumbsAvailable) runAction("view.export.breadcrumbs");}));
    if (options.publishAvailable) submenu.addItem(/** Desktop publication shares native command and local shortcut routing. */ item => item
      .setTitle(translate("publish.command")).setIcon("globe").onClick(() => runAction("view.publish.open")));
  });
  menu.addSeparator();
  menu.addItem(/** Native settings owns its existing page and lifetime. */ item => item
    .setTitle(translate("actions.canvasSettings")).setIcon("settings").onClick(() => runAction("view.settings.open")));
  const readOnly = options.readOnly;
  if (readOnly) menu.addItem(item => item
    .setTitle(translate("vaultPolicy.readOnly")).setIcon("lock").setChecked(readOnly.active).onClick(readOnly.toggle));
  menu.addItem(/** Report current Zen state without acquiring or persisting display modes. */ item => item
    .setTitle(translate("actions.canvasZen")).setIcon("scan-eye").setChecked(options.zen)
    .onClick(/** Delegate the exact existing toggle. */ () => runAction("view.zen.toggle")));
  if (options.fullscreenAvailable) menu.addItem(/** Preserve platform availability and current view state. */ item => item
    .setTitle(translate("actions.canvasFullscreen")).setIcon("maximize").setChecked(options.fullscreen)
    .onClick(/** Fullscreen remains independent of Zen. */ () => runAction("view.fullscreen.toggle")));
  menu.addItem(/** Reuse Obsidian's native color control through the caller's owned dialog. */ item => item
    .setTitle(translate("actions.canvasBackground")).setIcon("palette").onClick(() => runAction("view.appearance.background")));
  if (options.contributions?.length) {menu.addSeparator(); appendCanvasViewMenu(menu, options.contributions, translate);}
  menu.addSeparator();
  menu.addItem(/** Invoke support synchronously so its clipboard writer retains native user activation. */ item => item
    .setTitle(translate("support.reportTitle")).setIcon("bug").onClick(options.reportBug));
  return menu;
}
