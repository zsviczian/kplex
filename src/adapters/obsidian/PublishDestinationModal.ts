/** Ask how to reuse the selected export folder before granting any overwrite authority. */
import type {App} from "obsidian";
import type {Translator} from "../../lang";
import {formActions, FormSetting, KplexModal} from "./KplexModal";
import type {PublicationOccupiedFolder, PublicationOverwriteMode} from "./publishDestination";

export type PublicationDestinationChoice = PublicationOverwriteMode | "choose";

export class PublishDestinationModal extends KplexModal {
  private choice: PublicationDestinationChoice | null = null;

  /** Deliver exactly one choice when the native dialog closes. */
  constructor(app: App, private readonly t: Translator, private readonly folder: PublicationOccupiedFolder,
    private readonly complete: (choice: PublicationDestinationChoice | null) => void) {
    super(app);
  }

  /** The full native destination makes the scope of either overwrite choice explicit. */
  override onOpen(): void {
    this.showChoices();
  }

  /** Escape and the native close button cancel without modifying the selected folder. */
  override onClose(): void {
    this.contentEl.replaceChildren();
    this.complete(this.choice);
  }

  /** Show the two overwrite policies together with the escape back to the folder picker. */
  private showChoices(): void {
    const {contentEl, folder, t} = this;
    contentEl.replaceChildren();
    this.setTitle(t("publish.destinationOccupied"));
    contentEl.createEl("p", {text: t("publish.destinationOccupiedPath", {folder: folder.path})});
    new FormSetting(contentEl).setName(t("publish.keepFolderContents"))
      .setDesc(t(folder.write ? "publish.keepFolderContentsHelp" : "publish.destinationOverwriteUnavailable"))
      .addButton(button => button.setButtonText(t("publish.keepAndExport")).setCta().onClick(() => this.finish("keep")));
    if (folder.write) {
      new FormSetting(contentEl).setName(t("publish.replaceFolderContents"))
        .setDesc(t(folder.canReplace ? "publish.replaceFolderContentsHelp" : "publish.replaceFolderUnavailable"))
        .addButton(button => button.setButtonText(t("publish.replaceAndExport")).setDestructive().setDisabled(!folder.canReplace)
          .onClick(() => this.confirmReplace()));
    }
    formActions(contentEl).addButton(button =>
      button.setButtonText(t("publish.chooseAnotherFolder")).onClick(() => this.finish("choose")));
  }

  /** Separate the destructive confirmation from the initial selection of the replace policy. */
  private confirmReplace(): void {
    const {contentEl, folder, t} = this;
    contentEl.replaceChildren();
    this.setTitle(t("publish.replaceFolderContents"));
    contentEl.createEl("p", {text: t("publish.confirmReplaceFolder", {folder: folder.path})});
    let includeHiddenFolders = false;
    new FormSetting(contentEl).setName(t("publish.replaceHiddenFolders"))
      .setDesc(t("publish.replaceHiddenFoldersHelp"))
      .addToggle(toggle => toggle.setValue(false).onChange(value => {includeHiddenFolders = value;}));
    const actions = formActions(contentEl);
    actions.addButton(button => button.setButtonText(t("publish.editSelection")).onClick(() => this.showChoices()));
    actions.addButton(button => button.setButtonText(t("publish.confirmReplaceAndExport")).setDestructive()
      .onClick(() => this.finish(includeHiddenFolders ? "replace-all" : "replace")));
  }

  /** Close after recording the explicit choice. */
  private finish(choice: PublicationDestinationChoice): void {
    this.choice = choice;
    this.close();
  }
}
