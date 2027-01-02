import {createElement} from "react";
import {createRoot, type Root} from "react-dom/client";
import {Notice} from "obsidian";
import {formActions, formField, FormSetting, KplexModal, labelIconButton} from "../adapters/obsidian/KplexModal";
import {excalidrawScriptFolder, obsidianExcludedFilePatterns, savedExcalidrawScriptFolder} from "../adapters/obsidian/indexPathPolicy";
import {neverIndexMatcher, normalizeNeverIndexPaths} from "../core/graph/neverIndexPaths";
import type KplexPlugin from "../main";
import {FolderPathInput} from "./FolderPathInput";

/** Both exclusions stay local to this dialog until one explicit Apply. */
export class IndexExclusionsModal extends KplexModal {
  private root: Root | undefined;

  constructor(private readonly plugin: KplexPlugin, private readonly onClosed: () => void) {
    super(plugin.app, "adaptive");
    this.contentEl.addClass("kplex-index-exclusions");
  }

  onOpen(): void {
    const app = this.plugin.app;
    const translate = this.plugin.translator;
    const openingPaths = [...this.plugin.settings.neverIndexPaths];
    const openingSkip = this.plugin.settings.skipObsidianExcludedFiles;
    let paths = openingPaths, skip = openingSkip, value = "", applying = false;
    let scriptFolder = excalidrawScriptFolder(app);
    this.setTitle(translate("vaultPolicy.neverIndex"));
    const field = formField(new FormSetting(this.contentEl))
      .setName(translate("vaultPolicy.excludedPaths"))
      .setDesc(translate("vaultPolicy.neverIndexHelp"));
    const editor = field.controlEl.createDiv({cls: "kplex-never-index-paths"});
    const picker = editor.createDiv({cls: "kplex-never-index-picker"});
    const host = picker.createDiv({cls: "kplex-never-index-input"});
    const add = picker.createEl("button", {type: "button", cls: "clickable-icon"});
    labelIconButton(add, translate("vaultPolicy.addPath"), "plus");
    const scripts = editor.createEl("button", {
      type: "button", cls: "kplex-never-index-scripts", text: translate("vaultPolicy.addExcalidrawScripts"),
    });
    const list = editor.createEl("ul", {cls: "kplex-never-index-list", attr: {"aria-label": translate("vaultPolicy.excludedPaths")}});
    const source = new FormSetting(this.contentEl)
      .setName(translate("vaultPolicy.skipObsidianExcludedFiles"))
      .setDesc(translate("vaultPolicy.skipObsidianExcludedFilesHelp"));
    const footer = formActions(this.contentEl);
    footer.setDesc(translate("vaultPolicy.applyHelp"));
    const cancel = footer.controlEl.createEl("button", {type: "button", text: translate("common.cancel")});
    const apply = footer.controlEl.createEl("button", {type: "button", cls: "mod-cta", text: translate("vaultPolicy.applyPaths")});
    const root = this.root = createRoot(host);
    const folders = app.vault.getAllFolders(true).map(folder => folder.path || "/");
    const pathsChanged = (): boolean => JSON.stringify(paths) !== JSON.stringify(openingPaths);
    const candidate = (): string | undefined => normalizeNeverIndexPaths([value])[0];
    const focusInput = (): void => {host.querySelector("input")?.focus({preventScroll: true});};

    const updateApply = (): void => {apply.disabled = applying || (!pathsChanged() && skip === openingSkip);};
    const updateAdd = (): void => {
      const path = candidate();
      add.disabled = applying || path === undefined || paths.includes(path);
    };
    const updateScripts = (): void => {
      const folder = scriptFolder;
      // A native folder prefix can include the trailing slash. Check the directory
      // prefix so an exact file exclusion does not hide the folder shortcut.
      scripts.hidden = !folder || !neverIndexMatcher(paths)(folder)
        || (skip && obsidianExcludedFilePatterns(app).some(pattern => pattern.test(folder + "/")));
      scripts.disabled = applying;
    };
    const renderRows = (): void => {
      list.empty();
      list.hidden = paths.length === 0;
      for (const [index, path] of paths.entries()) {
        const row = list.createEl("li");
        row.createSpan({text: path === "/" ? translate("common.vaultRoot") : path});
        const remove = row.createEl("button", {type: "button", cls: "clickable-icon"});
        labelIconButton(remove, translate("vaultPolicy.removePath", {path}), "x");
        remove.disabled = applying;
        remove.onclick = () => {
          paths = paths.filter(candidate => candidate !== path);
          updateDraft();
          const next = list.querySelectorAll("button")[Math.min(index, paths.length - 1)];
          if (next) next.focus({preventScroll: true});
          else focusInput();
        };
      }
    };
    const updateDraft = (): void => {
      renderRows();
      updateAdd();
      updateScripts();
      updateApply();
    };
    const append = (path: string | undefined): void => {
      if (applying || path === undefined || paths.includes(path)) return;
      paths = normalizeNeverIndexPaths([...paths, path]);
      value = "";
      updateDraft();
      renderInput();
      focusInput();
    };
    const renderInput = (): void => root.render(createElement(FolderPathInput, {
      value, folders, translate, preserveEmpty: true, browse: true, openResultsOnFocus: false, disabled: applying,
      ariaLabel: translate("vaultPolicy.excludedPaths"), resultsOwnerId: this.suggestionOwnerId,
      onPlainEnter: () => append(candidate()),
      onChange: next => {value = next; updateAdd(); renderInput();},
    }));

    source.addToggle(toggle => {
      toggle.setValue(skip).setDisabled(applying).onChange(next => {
        skip = next;
        updateScripts();
        updateApply();
      });
      apply.onclick = async () => {
        if (apply.disabled) return;
        applying = true;
        cancel.disabled = true;
        toggle.setDisabled(true);
        updateDraft();
        renderInput();
        try {
          // Keep unrelated settings changes that arrived while this dialog was open.
          const current = this.plugin.settings;
          await this.plugin.setIndexExclusions(
            pathsChanged() ? paths : current.neverIndexPaths,
            skip !== openingSkip ? skip : current.skipObsidianExcludedFiles,
          );
          if (this.root === root) this.close();
        } catch (error) {
          console.error("K-Plex could not apply indexing exclusions", error);
          if (this.root === root) {
            new Notice(translate("vaultPolicy.pathChangeFailed"));
            applying = false;
            cancel.disabled = false;
            toggle.setDisabled(false);
            updateDraft();
            renderInput();
          }
        }
      };
    });
    cancel.onclick = () => this.close();
    add.onclick = () => append(candidate());
    scripts.onclick = () => {if (!scripts.hidden) append(scriptFolder);};
    updateDraft();
    renderInput();
    if (!scriptFolder) void savedExcalidrawScriptFolder(app).then(folder => {
      if (this.root !== root) return;
      scriptFolder = excalidrawScriptFolder(app) ?? folder;
      updateScripts();
    });
  }

  onClose(): void {
    this.root?.unmount();
    this.root = undefined;
    this.contentEl.empty();
    this.onClosed();
  }
}
