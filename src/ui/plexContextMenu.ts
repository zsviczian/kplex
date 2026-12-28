/**
 * Host-bound canvas menu composition. The caller owns the view, modal/settings effects and native
 * menu lifetime; this builder receives localized copy, current display state and narrow callbacks.
 * Node and relationship menus retain their separate semantic owners.
 */
import { Menu } from "obsidian";
import {addNativeSubmenu} from "../adapters/obsidian/nativeSubmenu";
import type { ActionId } from "../core/plex/actions";
import {captureAttachmentVisibility} from "../core/plex/attachmentVisibility";
import {contentVisibilityPatch, type ContentVisibilityValues} from "../core/plex/contentVisibility";
import type { Translator } from "../lang";
import {nodeVisibilityControls, type CanvasVisibilityKey} from "./features/ContentVisibilityActions";
import type {CapturedCanvasViewMenuItem} from "./plexViews/contributionContracts";
import {appendCanvasViewMenu} from "./plexViews/contributionMenu";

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
  visibility?: {
    values: ContentVisibilityValues;
    fixedDocumentLayout?: boolean;
    toggle: (key: CanvasVisibilityKey) => void;
    setAll: (enabled: boolean) => void;
    relationshipLabels?: {checked: boolean; disabled: boolean; toggle: () => void};
  };
}): Menu {
  const { translate, runAction } = options;
  const menu = new Menu();
  if (options.views?.length) addNativeSubmenu(menu, translate("view.menu"), "panels-top-left",
    /** The controller captures this canvas and all registered subview choices before opening. */ submenu => appendCanvasViewMenu(submenu, options.views ?? [], translate));
  const visibility = options.visibility;
  if (visibility) addNativeSubmenu(menu, translate("filter.visibility"), "eye", /** Present the same flags as Views and lenses. */ submenu => {
    const values = {...visibility.values, ...captureAttachmentVisibility(visibility.values)};
    for (const enabled of [true, false]) submenu.addItem(/** Reuse the section's atomic bulk operation. */ item => item
      .setTitle(translate(enabled ? "visibility.enableAll" : "visibility.disableAll"))
      .setDisabled(!Object.keys(contentVisibilityPatch(values, visibility.fixedDocumentLayout ? "document" : "lenses", enabled)).length)
      .onClick(/** Apply the explicit bulk value. */ () => visibility.setAll(enabled)));
    submenu.addSeparator();
    for (const [key, label] of [...nodeVisibilityControls, ["renderSiblings", "filter.siblings"], ["showCrossLinks", "filter.crossLinks"]] as const) {
      const disabled = visibility.fixedDocumentLayout === true && key === "renderSiblings";
      submenu.addItem(/** Checked state is the captured effective visibility. */ item => item
        .setTitle(translate(label)).setChecked(!disabled && Boolean(values[key])).setDisabled(disabled)
        .onClick(/** Apply a single flag through the invoking view. */ () => {if (!disabled) visibility.toggle(key);}));
    }
    const labels = visibility.relationshipLabels;
    if (labels) {
      // Bulk actions change which graph content is visible. Labels belong to the appearance theme.
      submenu.addSeparator();
      submenu.addItem(item => item.setTitle(translate("settings.ui.show.relationship.labels"))
        .setChecked(labels.checked).setDisabled(labels.disabled)
        .onClick(() => {if (!labels.disabled) labels.toggle();}));
    }
  });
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
