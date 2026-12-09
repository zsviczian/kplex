/** Native Elastic Canvas choices share the K-Plex form shell, labels and action layout. */
import type {App} from "obsidian";
import {createElement} from "react";
import {createRoot, type Root} from "react-dom/client";
import {FormSetting, KplexModal, formActions, formField, iconButton} from "../../../adapters/obsidian/KplexModal";
import {elasticCanvasFileName, elasticCanvasFolderPath} from "../../../adapters/obsidian/elasticCanvasFiles";
import type {Translator} from "../../../lang";
import {FolderPathInput} from "../../FolderPathInput";

type Choice<T> = Readonly<{value: T; label: string; primary?: boolean}>;
export type ElasticChoice<T> = Readonly<{value: T; remember: boolean}>;

/** Resolve once on an explicit choice, or with null on dismissal. */
export class ElasticChoiceModal<T> extends KplexModal {
  private choice: ElasticChoice<T> | null = null;
  private remember = false;
  private settle?: (value: ElasticChoice<T> | null) => void;

  /** This modal owns its input only; the captured document decides the effect after close. */
  constructor(app: App, private readonly t: Translator, private readonly heading: string,
    private readonly message: string, private readonly choices: readonly Choice<T>[], private readonly canRemember = false) {
    super(app);
  }

  /** Hand a single result to the invoking session even when native Cancel or Escape dismisses it. */
  ask(): Promise<ElasticChoice<T> | null> {
    return new Promise(resolve => {this.settle = resolve; this.open();});
  }

  /** Use native toggles, action buttons and the existing primary treatment. */
  onOpen(): void {
    this.setTitle(this.heading);
    this.contentEl.createEl("p", {text: this.message});
    if (this.canRemember) new FormSetting(this.contentEl).setName(this.t("elastic.remember")).addToggle(toggle =>
      toggle.onChange(value => {this.remember = value;}));
    const actions = formActions(this.contentEl);
    for (const choice of this.choices) actions.addButton(button => {
      button.setButtonText(choice.label).onClick(() => {
        this.choice = {value: choice.value, remember: this.remember}; this.close();
      });
      if (choice.primary) button.setCta();
    });
  }

  /** Clear all retained elements, including when a native view closes while the choice is open. */
  onClose(): void {
    this.contentEl.empty();
    const settle = this.settle;
    this.settle = undefined;
    settle?.(this.choice);
  }
}

export type ElasticSaveDestination = Readonly<{name: string; folder: string}>;

/** Ask for a filename and, when needed, the vault folder used for future saves. */
export class ElasticFilenameModal extends KplexModal {
  private result: ElasticSaveDestination | null = null;
  private settle?: (destination: ElasticSaveDestination | null) => void;
  private folderRoot?: Root;
  private releaseFolderWindow?: () => void;

  /** Seed the form from the invoking canvas and defer all writes until confirmation. */
  constructor(app: App, private readonly t: Translator, private readonly suggested: string,
    private readonly initialFolder: string, private readonly chooseFolder: boolean) {super(app);}

  /** This shell never writes a file or acquires its own document lease. */
  ask(): Promise<ElasticSaveDestination | null> {return new Promise(resolve => {this.settle = resolve; this.open();});}

  /** Keep naming and first-folder selection within one native form and one Save action. */
  onOpen(): void {
    this.setTitle(this.t("actions.view.elastic.save-as"));
    let name = this.suggested, folder = this.initialFolder;
    const field = new FormSetting(this.contentEl).setName(this.t("elastic.name"));
    let activate = (): void => {};
    let refresh = (): void => {};
    /** Native focus and Enter on the name follow the shared Save validation below. */
    field.addText(input => {
      input.setValue(name).onChange(value => {name = value; refresh();});
      input.inputEl.setAttribute("aria-label", this.t("elastic.name"));
      input.inputEl.addEventListener("keydown", event => {
        if (event.key !== "Enter" || event.isComposing) return;
        event.preventDefault(); activate();
      });
    });
    if (this.chooseFolder) {
      const label = this.t("elastic.folder");
      const row = formField(new FormSetting(this.contentEl).setName(label).setDesc(this.t("folderPicker.help")));
      const folders = this.app.vault.getAllFolders(true).map(/** Capture native folder names once for this form. */ ({path}) => path || "/");
      this.folderRoot = createRoot(row.controlEl.createDiv());
      /** Keep the authored path editable while sharing native-window suggestion ownership. */
      const renderFolder = (): void => this.folderRoot?.render(createElement(FolderPathInput, {
        value: folder, folders, translate: this.t, ariaLabel: label, preserveEmpty: true, resultsOwnerId: this.suggestionOwnerId,
        onChange: /** Folder edits remain local until the resulting Canvas file is saved. */ value => {
          folder = value;
          row.setDesc(this.t(elasticCanvasFolderPath(value) ? "folderPicker.help" : "folderPicker.invalid"));
          renderFolder();
          refresh();
        },
      }));
      renderFolder();
      const owner = row.settingEl.ownerDocument.defaultView;
      const close = /** Closing the native window also cancels this unconfirmed destination. */ (): void => this.close();
      owner?.addEventListener("pagehide", close, {once: true});
      this.releaseFolderWindow = /** Release the handler from the native window that owned the folder input. */ () => owner?.removeEventListener("pagehide", close);
    }
    formActions(this.contentEl).addButton(button => {
      /** Use the file adapter's syntax checks without authorizing folder creation here. */
      const readDestination = (): ElasticSaveDestination | null => {
        const path = elasticCanvasFolderPath(folder);
        return path && elasticCanvasFileName(name) ? {name: name.trim(), folder: path} : null;
      };
      refresh = /** Keep the native button disabled while either field is incomplete. */ (): void => {button.setDisabled(!readDestination());};
      activate = /** Return one accepted destination and let the owning session write it. */ (): void => {
        const destination = readDestination();
        if (destination) {this.result = destination; this.close();}
      };
      iconButton(button, this.t("common.save"), "save").setCta().onClick(activate);
      refresh();
    });
    field.controlEl.querySelector<HTMLInputElement>("input")?.select();
  }

  /** Native Close and Escape keep the original document unchanged. */
  onClose(): void {
    this.releaseFolderWindow?.();
    this.releaseFolderWindow = undefined;
    this.folderRoot?.unmount();
    this.folderRoot = undefined;
    this.contentEl.empty();
    const settle = this.settle;
    this.settle = undefined;
    settle?.(this.result);
  }
}
