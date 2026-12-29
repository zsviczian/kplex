/** One vault-wide operation owner for tag menus, body drops and structural gate reconnects. */
import {Notice, type App} from "obsidian";
import {FormSetting, KplexModal, formActions, iconButton} from "../adapters/obsidian/KplexModal";
import {migrateNativeNoteType, nativeTagRename, NativeTagMoveReview} from "../adapters/obsidian/nativeTagRename";
import {noteTypeTag} from "../core/graph/tagPaths";
import {tagRenameSettings} from "../core/plex/tagRenameSettings";
import type {PlainTranslationKey, Translator} from "../lang";
import type {KplexSettings} from "../settings";

type Decision = {choice: "accept" | "keep"; remember: boolean};
export type TagRenameSettingsEdit = {from: string; to: string; field: string; update: boolean; rememberMerge: boolean; policy?: "update" | "keep"};

/** Close the native shell before resolving, so each consent has its own focused lifetime. */
class TagRenameDialog<T> extends KplexModal {
  private answer?: T;

  constructor(app: App, private readonly titleText: string, private readonly render: (dialog: TagRenameDialog<T>) => void,
    private readonly finished: (answer?: T) => void) {super(app);}

  onOpen(): void {this.setTitle(this.titleText);this.render(this);}
  submit(answer: T): void {this.answer = answer;this.close();}
  onClose(): void {this.contentEl.empty();this.finished(this.answer);}
}

export class TagRenameActions {
  private disposed = false;
  private busy = false;
  private dialog?: KplexModal;
  private review?: NativeTagMoveReview;

  constructor(private readonly app: App, private readonly t: Translator, private readonly settings: () => KplexSettings,
    private readonly saveSettings: (edit: TagRenameSettingsEdit) => Promise<void>) {}

  dispose(): void {this.disposed = true;this.dialog?.close();this.review?.dispose();}

  /** Confirm and write at most one subtree at a time, including across canvas windows. */
  open(from: string, destination: string | null, current: () => boolean): boolean {
    if (this.disposed || !current() || !nativeTagRename(this.app)) return false;
    if (this.busy) return true;
    this.busy = true;
    void this.run(from, destination, () => !this.disposed && current()).catch(error => {
      if (!this.disposed) new Notice(this.t("tagRename.failed", {error: error instanceof Error ? error.message : String(error)}));
    }).finally(() => {this.review?.dispose();this.review = undefined;this.busy = false;});
    return true;
  }

  private ask<T>(title: string, render: (dialog: TagRenameDialog<T>) => void): Promise<T | undefined> {
    return new Promise(resolve => {
      const dialog = new TagRenameDialog<T>(this.app, title, render, answer => {
        if (this.dialog === dialog) this.dialog = undefined;
        resolve(answer);
      });
      this.dialog = dialog;
      dialog.open();
    });
  }

  private renameInput(from: string): Promise<string | undefined> {
    return this.ask(this.t("tagRename.title"), dialog => {
      let destination: string | null = null;
      const submit = (): void => {if (destination) dialog.submit(destination);};
      const row = new FormSetting(dialog.contentEl).setName(this.t("tagRename.path"));
      const actions = formActions(dialog.contentEl);
      actions.addButton(button => iconButton(button, this.t("common.cancel"), "x").onClick(() => dialog.close()));
      actions.addButton(button => {
        iconButton(button, this.t("tagRename.rename"), "pencil-line").setCta().setDisabled(true).onClick(submit);
        row.addText(input => {
          input.setValue(`#${from}`).onChange(value => {
            const next = noteTypeTag(value);
            destination = next && next !== from && !next.toLowerCase().startsWith(`${from.toLowerCase()}/`) ? next : null;
            button.setDisabled(!destination);
          });
          input.inputEl.addEventListener("keydown", event => {
            if (event.key !== "Enter" || event.repeat || event.isComposing) return;
            event.preventDefault();submit();
          });
          input.inputEl.select();
        });
      });
    });
  }

  private confirm(title: PlainTranslationKey, description: string, accept: PlainTranslationKey, alternative?: PlainTranslationKey): Promise<Decision | undefined> {
    return this.ask(this.t(title), dialog => {
      dialog.contentEl.createEl("p", {text: description});
      let remember = false;
      new FormSetting(dialog.contentEl).setName(this.t("delete.dontAskAgain")).addToggle(toggle => toggle.onChange(value => {remember = value;}));
      const actions = formActions(dialog.contentEl);
      if (alternative) actions.addButton(button => button.setButtonText(this.t(alternative)).onClick(() => dialog.submit({choice: "keep", remember})));
      else actions.addButton(button => iconButton(button, this.t("common.cancel"), "x").onClick(() => dialog.close()));
      actions.addButton(button => button.setButtonText(this.t(accept)).setCta().onClick(() => dialog.submit({choice: "accept", remember})));
    });
  }

  private async run(from: string, destination: string | null, current: () => boolean): Promise<void> {
    const to = destination ?? await this.renameInput(from);
    const nativeRename = nativeTagRename(this.app);
    if (!current() || !to || !nativeRename || from === to || to.toLowerCase().startsWith(`${from.toLowerCase()}/`)) return;
    const field = this.settings().noteTypeField;
    const names = {from: `#${from}`, to: `#${to}`};
    const review = this.review = new NativeTagMoveReview(this.app, field, from, to);
    if (!await review.collect(current, activeWindow)) return;
    let mergeConsent: Decision | undefined, settingsConsent: Decision | undefined;
    // Either dialog can be open while other vault edits land. Recheck both decisions before the native write.
    while (current() && this.settings().noteTypeField === field) {
      const plan = review.snapshot(), settings = this.settings();
      if (!plan.source) {new Notice(this.t("tagRename.sourceChanged"));return;}
      if (plan.collision && settings.confirmTagMerge && !mergeConsent) {
        mergeConsent = await this.confirm("tagRename.mergeTitle", this.t("tagRename.mergeHelp", names), "tagRename.understand");
        if (!mergeConsent) return;
        continue;
      }
      const policy = settings.tagRenameSettingsPolicy;
      if (!settingsConsent && policy === "ask" && Object.keys(tagRenameSettings(settings, field, from, to)).length) {
        settingsConsent = await this.confirm("tagRename.settingsTitle", this.t("tagRename.settingsHelp", names), "tagRename.updateSettings", "tagRename.keepSettings");
        if (!settingsConsent) return;
        continue;
      }
      review.dispose();
      const result = await nativeRename(names.from, names.to);
      const failed = new Set(result.failed);
      let changedTypes = 0;
      for (const edit of plan.types) {
        if (failed.has(edit.path)) continue;
        try {await migrateNativeNoteType(this.app, edit, field, from, to);changedTypes++;}
        catch {failed.add(edit.path);}
      }
      if (this.disposed) return;
      const update = settingsConsent ? settingsConsent.choice === "accept" : policy === "update";
      const edit = {from, to, field, update: update && (result.changed > 0 || changedTypes > 0), rememberMerge: mergeConsent?.remember === true,
        policy: settingsConsent?.remember ? settingsConsent.choice === "accept" ? "update" as const : "keep" as const : undefined};
      if (edit.update || edit.rememberMerge || edit.policy) await this.saveSettings(edit);
      if (failed.size) new Notice(this.t("tagRename.partial", {count: failed.size, path: [...failed].slice(0, 3).join(", ")}), 8000);
      else new Notice(this.t("tagRename.done", names));
      return;
    }
    if (current()) new Notice(this.t("tagRename.sourceChanged"));
  }
}
