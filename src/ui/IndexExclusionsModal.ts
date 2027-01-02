import {createElement} from "react";
import {createRoot, type Root} from "react-dom/client";
import {Notice} from "obsidian";
import {formActions, formField, FormSetting, KplexModal, labelIconButton} from "../adapters/obsidian/KplexModal";
import {excalidrawScriptFolder, obsidianExcludedFilePatterns, savedExcalidrawScriptFolder} from "../adapters/obsidian/indexPathPolicy";
import {neverIndexMatcher, normalizeNeverIndexPaths} from "../core/graph/neverIndexPaths";
import type KplexPlugin from "../main";
import {FolderPathInput} from "./FolderPathInput";

/** Canvas and index exclusions share one draft and one explicit Apply. */
export class IndexExclusionsModal extends KplexModal {
  private readonly roots = new Set<Root>();

  constructor(private readonly plugin: KplexPlugin, private readonly onClosed: () => void) {
    super(plugin.app, "adaptive");
    this.contentEl.addClass("kplex-index-exclusions");
  }

  /** Both lists share the picker and controls. Only index rules normalize directory boundaries. */
  private pathEditor(options: {
    title: string; help: string;
    saved: string[]; folders: readonly string[];
    normalize?: (paths: string[]) => string[]; applying: () => boolean; onChange: () => void;
  }) {
    const translate = this.plugin.translator;
    const title = options.title, opening = [...options.saved];
    let paths = opening, value = "";
    const field = formField(new FormSetting(this.contentEl)).setName(title).setDesc(options.help);
    const editor = field.controlEl.createDiv({cls: options.normalize
      ? "kplex-never-index-paths kplex-index-exclusion-list"
      : "kplex-never-index-paths kplex-canvas-exclusion-list"});
    const picker = editor.createDiv({cls: "kplex-never-index-picker"});
    const host = picker.createDiv({cls: "kplex-never-index-input"});
    const add = picker.createEl("button", {type: "button", cls: "clickable-icon"});
    labelIconButton(add, translate("vaultPolicy.addPath"), "plus");
    const list = editor.createEl("ul", {cls: "kplex-never-index-list", attr: {"aria-label": title}});
    const root = createRoot(host);
    this.roots.add(root);
    const active = (): boolean => this.roots.has(root);
    const focus = (): void => {host.querySelector("input")?.focus({preventScroll: true});};
    const candidate = (): string | undefined => options.normalize ? options.normalize([value])[0] : value.trim() || undefined;
    const updateAdd = (): void => {
      const path = candidate();
      add.disabled = options.applying() || path === undefined || paths.includes(path);
    };
    const renderRows = (): void => {
      list.empty();
      list.hidden = paths.length === 0;
      for (const [index, path] of paths.entries()) {
        const row = list.createEl("li");
        row.createSpan({text: path === "/" ? translate("common.vaultRoot") : path});
        const remove = row.createEl("button", {type: "button", cls: "clickable-icon"});
        labelIconButton(remove, translate("vaultPolicy.removePath", {path}), "x");
        remove.disabled = options.applying();
        remove.onclick = () => {
          paths = paths.filter(candidate => candidate !== path);
          renderRows(); updateAdd(); options.onChange();
          const next = list.querySelectorAll("button")[Math.min(index, paths.length - 1)];
          if (next) next.focus({preventScroll: true});
          else focus();
        };
      }
    };
    const append = (path: string | undefined): void => {
      if (!active() || options.applying() || path === undefined || paths.includes(path)) return;
      paths = [...paths, path];
      if (options.normalize) paths = options.normalize(paths);
      value = "";
      renderRows(); updateAdd(); renderInput(); options.onChange();
      focus();
    };
    const renderInput = (): void => root.render(createElement(FolderPathInput, {
      value, folders: options.folders, translate, preserveEmpty: true, browse: true, openResultsOnFocus: false, disabled: options.applying(),
      ariaLabel: title, resultsOwnerId: this.suggestionOwnerId, onPlainEnter: () => append(candidate()),
      onChange: next => {value = next; updateAdd(); renderInput();},
    }));
    add.onclick = () => append(candidate());
    const refresh = (): void => {renderRows(); updateAdd(); renderInput();};
    refresh();
    return {get paths() {return paths;}, changed: () => JSON.stringify(paths) !== JSON.stringify(opening),
      append, active, refresh, insertShortcut: (button: HTMLButtonElement) => editor.insertBefore(button, list)};
  }

  onOpen(): void {
    const app = this.plugin.app, translate = this.plugin.translator, opening = this.plugin.settings;
    const openingSkip = opening.skipObsidianExcludedFiles;
    let skip = openingSkip, applying = false, scriptFolder = excalidrawScriptFolder(app);
    this.setTitle(translate("vaultPolicy.excludedFiles"));
    const folders = app.vault.getAllFolders(true).map(folder => folder.path || "/");
    const canvas = this.pathEditor({title: translate("vaultPolicy.canvasExcludedPaths"), help: translate("vaultPolicy.canvasExcludedPathsHelp"),
      saved: opening.excludeFilepaths, folders: folders.filter(path => path !== "/"), applying: () => applying, onChange: () => updateApply()});
    const indexed = this.pathEditor({title: translate("vaultPolicy.neverIndex"), help: translate("vaultPolicy.neverIndexHelp"),
      saved: opening.neverIndexPaths, folders, normalize: normalizeNeverIndexPaths, applying: () => applying, onChange: () => {updateApply(); updateScripts();}});
    const scripts = this.contentEl.createEl("button", {
      type: "button", cls: "kplex-never-index-scripts", text: translate("vaultPolicy.addExcalidrawScripts"),
    });
    indexed.insertShortcut(scripts);
    const source = new FormSetting(this.contentEl).setName(translate("vaultPolicy.skipObsidianExcludedFiles"))
      .setDesc(translate("vaultPolicy.skipObsidianExcludedFilesHelp"));
    const footer = formActions(this.contentEl);
    footer.setDesc(translate("vaultPolicy.applyHelp"));
    const cancel = footer.controlEl.createEl("button", {type: "button", text: translate("common.cancel")});
    const apply = footer.controlEl.createEl("button", {type: "button", cls: "mod-cta", text: translate("vaultPolicy.applyPaths")});
    const updateApply = (): void => {apply.disabled = applying || (!canvas.changed() && !indexed.changed() && skip === openingSkip);};
    const updateScripts = (): void => {
      const folder = scriptFolder;
      scripts.hidden = !folder || !neverIndexMatcher(indexed.paths)(folder)
        || (skip && obsidianExcludedFilePatterns(app).some(pattern => pattern.test(folder + "/")));
      scripts.disabled = applying;
    };
    source.addToggle(toggle => {
      toggle.setValue(skip).onChange(next => {skip = next; updateScripts(); updateApply();});
      const setBusy = (busy: boolean): void => {
        applying = busy;
        cancel.disabled = busy; toggle.setDisabled(busy);
        canvas.refresh(); indexed.refresh(); updateApply(); updateScripts();
      };
      apply.onclick = async () => {
        if (apply.disabled) return;
        setBusy(true);
        try {
          const current = this.plugin.settings;
          await this.plugin.setIndexExclusions(
            indexed.changed() ? indexed.paths : current.neverIndexPaths,
            skip !== openingSkip ? skip : current.skipObsidianExcludedFiles,
            canvas.changed() ? canvas.paths : current.excludeFilepaths,
          );
          if (indexed.active()) this.close();
        } catch (error) {
          console.error("K-Plex could not apply exclusions", error);
          if (indexed.active()) {
            new Notice(translate("vaultPolicy.pathChangeFailed"));
            setBusy(false);
          }
        }
      };
    });
    cancel.onclick = () => this.close();
    scripts.onclick = () => {if (!scripts.hidden) indexed.append(scriptFolder);};
    updateApply(); updateScripts();
    if (!scriptFolder) void savedExcalidrawScriptFolder(app).then(folder => {
      if (!indexed.active()) return;
      scriptFolder = excalidrawScriptFolder(app) ?? folder;
      updateScripts();
    });
  }

  onClose(): void {
    for (const root of this.roots) root.unmount();
    this.roots.clear();
    this.contentEl.empty();
    this.onClosed();
  }
}
