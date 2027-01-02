/** Native confirmation for captured physical moves. FileManager owns link updates and rename events. */
import {formActions, FormSetting, iconButton, KplexModal as Modal} from "../adapters/obsidian/KplexModal";


import {Notice, type App, type ButtonComponent} from "obsidian";
import type { Translator } from "../lang";
import { commitPhysicalMove, revalidatePhysicalMove, type PhysicalMovePlan } from "../adapters/obsidian/physicalNodeMove";
import { readObsidianPresentationEnvironment } from "../adapters/obsidian/presentationEnvironment";
import { formatShortcut } from "../core/plex/shortcutPresentation";

export class MoveToFolderModal extends Modal {
  private opened = false;
  private pending = false;
  private skipConfirmation = false;
  private buttons: ButtonComponent[] = [];
  private feedback: HTMLElement | null = null;

  /** Capture identities before the confirmation takes focus; closing never reverses an accepted move. */
  constructor(app: App, private readonly plan: PhysicalMovePlan | readonly PhysicalMovePlan[], private readonly translate: Translator,
    private readonly current: () => boolean, private readonly retired: () => void,
    private readonly saveSkipConfirmation?: () => Promise<void>) { super(app); }

  /** Render the actual source/destination and keep the destructive operation behind explicit consent. */
  onOpen(): void {
    this.opened = true;
    const single = "source" in this.plan ? this.plan : null;
    this.setTitle(single ? this.translate("moveNode.title", {name: single.source.name}) : this.translate("selection.move"));
    if (single) this.contentEl.createEl("p", {text: this.translate("moveNode.description", {source: single.sourcePath, destination: single.destination})});
    else if (!("source" in this.plan) && this.plan.length) {
      this.contentEl.createEl("p", {text: this.plan[0].folderPath});
      const list = this.contentEl.createEl("ul");
      for (const item of this.plan) list.createEl("li", {text: item.sourcePath});
    }
    const shortcut = formatShortcut({key: "", modifiers: ["alt"]},
      readObsidianPresentationEnvironment(this.contentEl.ownerDocument.defaultView ?? undefined), {
        shift: this.translate("shortcut.shift"), command: this.translate("shortcut.command"),
        control: this.translate("shortcut.control"), option: this.translate("shortcut.option"), alt: this.translate("shortcut.alt"),
      }, true, "");
    if (single && shortcut) this.contentEl.createEl("p", {cls: "setting-item-description", text: this.translate("moveNode.modifierTip", {shortcut})});
    if (this.saveSkipConfirmation) new FormSetting(this.contentEl).setName(this.translate("delete.dontAskAgain"))
      .addToggle(toggle => toggle.onChange(value => {if (!this.pending) this.skipConfirmation = value;}));
    this.feedback = this.contentEl.createEl("p", { cls: "mod-warning", attr: { "role": "alert" } });
    formActions(this.contentEl)
      .addButton(/** Cancel has no vault effects. */ button => { this.buttons.push(button); iconButton(button, this.translate("common.cancel"), "x").onClick(/** Close only this confirmation. */ () => this.close()); })
      .addButton(/** A native CTA owns the single submit operation. */ button => { this.buttons.push(button); iconButton(button, this.translate("moveNode.move"), "folder-input").setCta().onClick(/** Observe asynchronous native failure inside this shell. */ () => { void this.submit(); }); });
  }

  /** Recheck exact incarnations, names and collisions immediately before the native operation. */
  private async submit(): Promise<void> {
    if (!this.opened || this.pending || !this.current()) return;
    this.pending = true;
    for (const button of this.buttons) button.setDisabled(true);
    const plans = "source" in this.plan ? [this.plan] : this.plan;
    let moved = 0;
    const showFailure = (message: string): void => {
      if (moved && moved < plans.length) {
        new Notice(this.translate("selection.movePartial", {moved, total: plans.length}));
        if (this.opened) this.close();
      } else if (this.opened && this.current()) {
        if (this.feedback) this.feedback.textContent = message;
        this.pending = false;
        for (const button of this.buttons) button.setDisabled(false);
      }
    };
    try {
      // Recheck the whole group before moving its first member, then fence each awaited write.
      for (const plan of plans) {
        const result = revalidatePhysicalMove(this.app, plan);
        if (!result.ok) { showFailure(this.translate(`moveNode.${result.reason}`)); return; }
      }
      for (const plan of plans) {
        if (!this.opened || !this.current()) {
          showFailure(this.translate("moveNode.changed"));
          return;
        }
        const result = await commitPhysicalMove(this.app, plan);
        if (!result.ok) { showFailure(this.translate(`moveNode.${result.reason}`)); return; }
        moved++;
        if (result.warning && this.current()) new Notice(this.translate("moveNode.movedWarning"));
      }
      if (this.skipConfirmation && this.current()) await this.saveSkipConfirmation?.();
      this.close();
    } catch (error) {
      // A host may finish the rename before reporting a subsequent link-update failure. Never retry it.
      showFailure(this.translate("moveNode.failed", {error: error instanceof Error ? error.message : String(error)}));
    }
  }

  /** Retire UI completions even when a native operation accepted before close is still running. */
  onClose(): void { this.opened = false; this.contentEl.empty(); this.buttons = []; this.feedback = null; this.retired(); }
}
