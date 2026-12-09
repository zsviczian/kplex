/** Native Elastic Canvas choices share the K-Plex form shell, labels and action layout. */
import type {App} from "obsidian";
import {FormSetting, KplexModal, formActions, iconButton} from "../../../adapters/obsidian/KplexModal";
import type {Translator} from "../../../lang";
import {validImportSegment} from "../../../adapters/obsidian/externalFileImport";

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

/** Ask for a vault-safe leaf name and let the existing storage owner apply collision protection. */
export class ElasticFilenameModal extends KplexModal {
  private result: string | null = null;
  private settle?: (name: string | null) => void;

  /** The default is detached from the invoking node before this modal takes focus. */
  constructor(app: App, private readonly t: Translator, private readonly suggested: string) {super(app);}

  /** This shell never writes a file or acquires its own document lease. */
  ask(): Promise<string | null> {return new Promise(resolve => {this.settle = resolve; this.open();});}

  /** The full-width name field and shared primary button reflect the same validation. */
  onOpen(): void {
    this.setTitle(this.t("actions.view.elastic.save-as"));
    let name = this.suggested;
    const field = new FormSetting(this.contentEl).setName(this.t("elastic.name"));
    let activate = (): void => {};
    let refresh = (): void => {};
    field.addText(input => {
      input.setValue(name).onChange(value => {name = value; refresh();});
      input.inputEl.setAttribute("aria-label", this.t("elastic.name"));
      input.inputEl.addEventListener("keydown", event => {
        if (event.key !== "Enter" || event.isComposing) return;
        event.preventDefault(); activate();
      });
    });
    formActions(this.contentEl).addButton(button => {
      const valid = (): boolean => validImportSegment(name.trim().replace(/\.canvas$/i, ""));
      refresh = (): void => {button.setDisabled(!valid());};
      activate = (): void => {if (valid()) {this.result = name.trim(); this.close();}};
      iconButton(button, this.t("common.save"), "save").setCta().onClick(activate);
      refresh();
    });
    field.controlEl.querySelector<HTMLInputElement>("input")?.select();
  }

  /** Native Close and Escape keep the original document unchanged. */
  onClose(): void {
    this.contentEl.empty();
    const settle = this.settle;
    this.settle = undefined;
    settle?.(this.result);
  }
}
