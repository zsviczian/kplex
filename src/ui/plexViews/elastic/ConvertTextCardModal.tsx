/** Convert one exact Canvas text occurrence using the native note creation and YAML writer. */
import {useState} from "react";
import {createRoot, type Root} from "react-dom/client";
import type {ButtonComponent, TFile} from "obsidian";
import {FormSetting, KplexModal, formActions, formField, formSelect} from "../../../adapters/obsidian/KplexModal";
import {noteTypeAsTag} from "../../../adapters/obsidian/tagNoteType";
import type KplexPlugin from "../../../main";
import type {GraphPage} from "../../../types";
import {FolderPathInput} from "../../FolderPathInput";
import {bindNoteTypePicker, type TagNameSuggest} from "../../TagNameSuggest";

type Link = Readonly<{id: string; label: string; target: GraphPage; file: TFile}>;

/** Reuse the native folder picker in the conversion form. */
function Destination({plugin, owner, onChange}: {plugin: KplexPlugin; owner: string; onChange: (value: string) => void}) {
  const [value, setValue] = useState("");
  const [folders] = useState(() => plugin.app.vault.getAllFolders(true).map(folder => folder.path));
  return <FolderPathInput value={value} folders={folders} resultsOwnerId={owner} translate={plugin.translator}
    onChange={next => {setValue(next); onChange(next);}} />;
}

export class ConvertTextCardModal extends KplexModal {
  private folderRoot?: Root;
  private suggestions?: TagNameSuggest;
  private file?: TFile;
  private sourcePath?: string;
  private live = false;
  private busy = false;

  constructor(private readonly plugin: KplexPlugin, private readonly markdown: string,
    private readonly links: readonly Link[], private readonly current: () => boolean,
    private readonly accept: (page: GraphPage, edges: ReadonlySet<string>) => boolean,
    private readonly closed: () => void) {super(plugin.app);}

  /** Name, destination and the selected property on the new note are explicit creation inputs. */
  onOpen(): void {
    this.live = true;
    const t = this.plugin.translator, root = this.contentEl;
    this.titleEl.setText(t("elastic.convertText"));
    root.createEl("p", {text: t("elastic.convertTextHelp")});
    let name = "", folder = "", noteType = "";
    new FormSetting(root).setName(t("elastic.convertFilename")).addText(input => {
      input.inputEl.setAttribute("aria-label", t("elastic.convertFilename"));
      input.onChange(value => {name = value; refresh();});
      queueMicrotask(() => {if (this.live) input.inputEl.focus();});
    });
    const destination = new FormSetting(root).setName(t("folderPicker.label"));
    formField(destination);
    this.folderRoot = createRoot(destination.controlEl);
    this.folderRoot.render(<Destination plugin={this.plugin} owner={this.suggestionOwnerId} onChange={value => {folder = value;}} />);
    const typeRow = new FormSetting(root).setName(t("noteType.tag"));
    typeRow.controlEl.addClass("kplex-note-type-picker");
    typeRow.addText(input => {
      input.inputEl.setAttribute("aria-label", t("noteType.tag"));
      input.setPlaceholder(t("noteType.placeholder")).onChange(value => {noteType = value; refresh();});
      typeRow.addButton(button => {this.suggestions = bindNoteTypePicker(this.plugin, input.inputEl, button.buttonEl, this.suggestionOwnerId);});
    });
    const choices = new Map<string, string>();
    const fields = [...new Set(this.plugin.allOntologyFields().filter(field => field.trim()))];
    for (const {id, label} of this.links) {
      const setting = new FormSetting(root).setName(label).setDesc(t("elastic.convertProperty"));
      formSelect(setting).addDropdown(input => {
        input.selectEl.setAttribute("aria-label", label);
        input.addOption("", t("elastic.chooseProperty")).addOption("0", t("elastic.keepOnCanvas"));
        for (const [index, field] of fields.entries()) input.addOption(String(index + 1), field);
        input.onChange(value => {
          if (value) choices.set(id, fields[Number(value) - 1] ?? "");
          else choices.delete(id);
          refresh();
        });
      });
    }
    const status = root.createEl("p", {attr: {role: "status", "aria-live": "polite"}});
    let submit: ButtonComponent | undefined;
    const refresh = (): void => {
      submit?.setDisabled(this.busy || !name.trim() || Boolean(noteType.trim() && !noteTypeAsTag(noteType)) || choices.size !== this.links.length);
    };
    const form = formActions(root);
    form.addButton(button => button.setButtonText(t("common.cancel")).onClick(() => this.close()));
    form.addButton(button => {
      submit = button.setCta().setButtonText(t("elastic.convertText")).onClick(async () => {
        if (this.busy || !this.live || button.buttonEl.disabled) return;
        this.busy = true;
        refresh(); status.setText("");
        const applicable = this.links.flatMap(link => {
          const field = choices.get(link.id);
          return field ? [{...link, field}] : [];
        });
        const selectedType = noteType.trim() ? noteType : null;
        const current = (): boolean => this.live && this.current()
          && applicable.every(({file, target}) => this.app.vault.getFileByPath(target.path) === file);
        try {
          if (!current()) throw new Error(t("addRelated.endpointChanged"));
          if (!this.file) await this.plugin.createConvertedCanvasNote(name, folder, this.markdown, file => {
            this.file = file; this.sourcePath = file.path;
          }, current);
          else await this.plugin.waitForCreatedFileAutomation(this.file);
          if (!this.file || this.file.path !== this.sourcePath) throw new Error(t("addRelated.endpointChanged"));
          const page = await this.plugin.completeConvertedCanvasNote(this.file, selectedType, applicable, current);
          if (!current() || !this.accept(page, new Set(applicable.map(link => link.id)))) throw new Error(t("addRelated.endpointChanged"));
          this.close();
        } catch (error) {
          if (!this.live) return;
          const message = error instanceof Error ? error.message : String(error);
          status.setText(this.file ? t("ghost.recoverCreated", {path: this.file.path, error: message}) : message);
        } finally {this.busy = false; if (this.live) refresh();}
      });
    });
    refresh();
  }

  /** The source card stays in the Canvas until the file and approved properties are saved. */
  onClose(): void {
    this.live = false;
    this.folderRoot?.unmount(); this.suggestions?.dispose();
    this.contentEl.empty(); this.closed();
  }
}
