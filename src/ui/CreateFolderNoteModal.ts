/**
 * Native Obsidian dialog for creating a real note in a physical folder. The plugin owns vault
 * changes; this shell owns controls, validation, the shared completion selector's root and cleanup.
 */
import {FormSetting as Setting, KplexModal as Modal, formActions, labelIconButton} from "../adapters/obsidian/KplexModal";

import type {DrawingTemplateChoices} from "./features/DrawingTemplateSelect";
import {CreationTypeTabs, type CreationTypeTabControl} from "./features/CreationTypeTabs";
import {ObsidianIcon} from "./ObsidianIcon";
import { graphFolder } from "../adapters/obsidian/graphFolder";
import {noteTypeAsTag} from "../adapters/obsidian/tagNoteType";
import { SavedRelationshipPendingError } from "../adapters/obsidian/relationshipMetadataWrite";
import {Notice, type ButtonComponent, type TFolder, type WorkspaceLeaf} from "obsidian";
import {createElement, Fragment} from "react";
import { createRoot, type Root } from "react-dom/client";
import type KplexPlugin from "../main";
import type { GraphPage } from "../types";
import type { GhostMaterializationKind } from "./MaterializeGhostModal";
import type { CompletionIntent } from "../core/plex/actions";
import type { RelatedNoteInvocation } from "./NewRelatedNoteModal";
import {resolveCreationAfterSaving, type CreationAfterSavingAction} from "../core/plex/createdNoteDestination";
import { CreationCompletionSelect } from "./features/CreationCompletionSelect";
import {FormField} from "./components/FormField";
import {NoteTypePickerField} from "./NoteTypePickerField";

import {Tabs} from "./components/Tabs";

let folderTabSequence = 0;

export class CreateFolderNoteModal extends Modal {
  private noteName = "";
  private noteType = "";
  private noteTypeRoot: Root | null = null;
  private tabRoot: Root | null = null;
  private tabPanels: {note: HTMLElement; folder: HTMLElement} | null = null;
  private folderTab: "note" | "folder" = "note";
  private readonly tabPrefix = `kplex-folder-create-${++folderTabSequence}`;
  private folderName = "";
  private folderButton: ButtonComponent | null = null;
  private releaseMigration: (() => void) | null = null;
  private templateRoot: Root | null = null;
  private templatePath: string | undefined;
  private templatePaths: Record<GhostMaterializationKind, string> = {markdown: "", excalidraw: ""};
  private templateKind: GhostMaterializationKind | undefined;
  private templateChoices: DrawingTemplateChoices | null = null;
  private selectedKind: GhostMaterializationKind = "markdown";
  private creationTabControl: CreationTypeTabControl | null = null;
  private creating = false;
  private opened = false;
  private completing = false;
  private invalidated = false;
  private closingForCompletion = false;
  private ignoreInvokerFocus = false;
  private releaseInteraction: (() => void) | null = null;
  private releaseFolderRename: (() => void) | null = null;
  private creationNavigation: string | undefined;
  private completionPath: string | null = null;
  private pending = false;
  private continuation: CreationAfterSavingAction;
  private nameInput: HTMLInputElement | null = null;
  private folderDescription: HTMLParagraphElement | null = null;
  private completionRoot: Root | null = null;
  private readonly nativeFolder: TFolder | null;
  private readonly hostContainer: HTMLElement | null;
  private readonly invokingDocument: Document;
  private readonly invokingElement: HTMLElement | null;

  /** Capture folder incarnation and invoking surface before the native form takes focus. */
  constructor(
    private readonly plugin: KplexPlugin,
    private readonly folder: GraphPage,
    private readonly hostLeaf?: WorkspaceLeaf,
    private readonly invocation: RelatedNoteInvocation = {},
    private readonly allowSubfolders = false,
    private readonly onCreated?: (page: GraphPage) => void,
  ) {
    super(plugin.app);
    this.nativeFolder = graphFolder(plugin.app, folder);
    this.hostContainer = hostLeaf?.view.containerEl ?? null;
    this.invokingDocument = this.hostContainer?.ownerDocument ?? this.modalEl.ownerDocument;
    const active = this.invokingDocument.activeElement;
    this.invokingElement = active && "focus" in active ? active as HTMLElement : null;
    this.continuation = resolveCreationAfterSaving(invocation.continuation ?? "configured", plugin.createdNoteCompletionControl(hostLeaf).value);
  }

  /** Native writes may settle after dismissal; only a connected current invocation receives UI effects. */
  private canComplete(): boolean {
    if (this.creating && this.plugin.settings.lastActivePath !== this.creationNavigation && !(this.completing && this.plugin.settings.lastActivePath === this.completionPath)) this.invalidated = true;
    return !this.invalidated && (this.opened || this.completing) && this.invocation.current?.() !== false
      && (!this.hostContainer || this.hostContainer.isConnected && this.hostContainer.ownerDocument === this.invokingDocument);
  }

  /** Restore only the original connected control or its explicitly provided graph surface. */
  private restoreInvoker(): void {
    if (!this.canComplete()) return;
    if (this.invokingElement?.isConnected && this.invokingElement.ownerDocument === this.invokingDocument) this.invokingElement.focus();
    else this.invocation.focusGraph?.();
  }

  /** Produce a localized folder display label while retaining its underlying vault path. */
  private folderLabel(): string {
    if (this.folder.path === "folder:/") return this.plugin.translator("common.vaultRoot");
    if (this.nativeFolder) return this.nativeFolder.path;
    return this.folder.path.startsWith("folder:") ? this.folder.path.slice("folder:".length) : this.folder.name;
  }

  /** Reuse exact-destination validation; matching basenames elsewhere never block this folder. */
  private validateName(): ReturnType<KplexPlugin["validateRelatedNoteName"]> {
    const folderPath = this.nativeFolder?.path ?? "";
    return this.plugin.validateRelatedNoteName(this.noteName, folderPath === "/" ? "" : folderPath);
  }

  /** Creation controls remain unavailable during writes and saved publication-pending states. */
  private refreshButtons(): void {
    this.renderNoteType();
    this.renderCompletionControls();
    this.renderTemplate();
    this.folderButton?.setDisabled(this.creating || this.pending || !this.canComplete() || !this.folderName.trim());
    this.renderTabs();
  }

  /** Use the shared picker and keep its draft across file-kind and folder-tab switches. */
  private renderNoteType(): void {
    const id = this.tabPrefix + "-note-type";
    const field = createElement(FormField, {label: this.plugin.translator("creation.noteType"), controlId: id, layout: "inline",
      children: createElement(NoteTypePickerField, {plugin: this.plugin, id, ownerId: this.suggestionOwnerId, value: this.noteType,
        disabled: this.creating || this.pending || this.folderTab === "folder",
        onChange: value => {this.noteType = value; this.refreshButtons();}})});
    const error = this.noteType.trim() && !noteTypeAsTag(this.noteType)
      ? createElement("p", {className: "setting-item-description is-error", role: "alert"}, this.plugin.translator("noteType.invalidTag")) : null;
    this.noteTypeRoot?.render(createElement(Fragment, null, field, error));
  }

  /** One after-saving choice owns navigation/opening; rendering never saves a fallback. */
  private renderCompletionControls(): void {
    if (!this.opened || !this.completionRoot) return;
    const completion = this.plugin.createdNoteCompletionControl(this.hostLeaf);
    this.completionRoot.render(createElement(CreationCompletionSelect, {...completion, compact: true,
      translate: this.plugin.translator, value: this.continuation, disabled: this.creating || this.pending,
      onChange: /** Remember an actual user selection across every creation dialog. */ value => {
        this.continuation = value; completion.onChange(value); this.renderCompletionControls();
      },
    }));
  }

  /** Render one selected create action inside the shared type panel; native shell retains mutation ownership. */
  private renderTemplate(): void {
    if (!this.templateChoices) return;
    const validation = this.validateName();
    const enabled = this.canComplete() && this.opened && !this.creating && !this.pending && validation.valid && !validation.existing
      && (!this.noteType.trim() || Boolean(noteTypeAsTag(this.noteType)));
    this.templateRoot?.render(createElement(CreationTypeTabs, {
      value: this.selectedKind, types: this.plugin.isExcalidrawAvailable() ? ["markdown", "excalidraw"] : ["markdown"], translate: this.plugin.translator,
      disabled: this.creating || this.pending,
      onChange: /** Explicit tab selection restores its draft and remembers the choice independently of a successful create. */ kind => {
        if(!this.opened||!this.canComplete()||this.creating||this.pending||kind === "placeholder")return;
        this.selectedKind=kind;this.templatePath=this.templatePaths[kind];this.templateKind=this.templatePath?kind:undefined;this.refreshButtons();
        this.creationTabControl?.onChange(kind);
      },
      template: {choices: this.templateChoices, value: this.templatePath ?? "", resultsOwnerId: this.suggestionOwnerId, onChange: /** Search text never reaches the committed per-kind draft. */ path => {
        if(this.creating||this.pending)return;
        this.templatePath=path;this.templatePaths[this.selectedKind]=path;this.templateKind=path?this.selectedKind:undefined;this.refreshButtons();
      }},
      actions: createElement("button", {type: "button", className: "mod-cta kplex-icon-action",
        "aria-label": this.plugin.translator(this.selectedKind === "markdown" ? "addRelated.createMarkdown" : "addRelated.createExcalidraw"),
        disabled: !enabled, onClick: /** The button and native Scope submit the same selected-kind operation. */ () => {void this.create(this.selectedKind);}},
      createElement(ObsidianIcon, {name: this.selectedKind === "markdown" ? "text-initial" : "palette", size: 20})),
    }));
  }

  /** Submit the validated creation request to the plugin and show localized failure feedback; the modal retains its existing busy/close lifecycle. */
  private async create(kind: GhostMaterializationKind, intent: CompletionIntent | CreationAfterSavingAction = this.continuation): Promise<void> {
    if (!this.canComplete() || this.creating || this.pending || this.templatePath && this.templateKind !== kind) return;
    const noteType = noteTypeAsTag(this.noteType);
    if (this.noteType.trim() && !noteType) return;
    const folder = this.nativeFolder;
    if (!folder || (folder === this.plugin.app.vault.getRoot() ? this.plugin.app.vault.getRoot() : this.plugin.app.vault.getFolderByPath(folder.path)) !== folder) {
      new Notice(this.plugin.translator("addRelated.endpointChanged")); return;
    }
    const validation = this.validateName();
    if (!validation.valid) {
      new Notice(validation.error ?? this.plugin.translator("note.validation.enterValid"), 2800);
      return;
    }
    if (validation.existing) {
      new Notice(this.plugin.translator("note.existsNamed", { name: validation.stem }), 2800);
      return;
    }

    this.creating = true;
    this.creationNavigation = this.plugin.settings.lastActivePath;
    this.refreshButtons();
    try {
      if(this.templatePath)this.templateChoices?.validate?.(this.templatePath,kind);
      const folderPath = folder.path === "/" || folder.path === "" ? "folder:/" : `folder:${folder.path}`;
      const page = await this.plugin.createNewNodeInFolder({...this.folder, path: folderPath}, this.noteName, kind, folder, this.templatePath, noteType);
      if (!page) return;
      await this.plugin.rememberNewNodeDefaultType(kind);
      if (!this.canComplete()) return;
      this.onCreated?.(page);
      const action = resolveCreationAfterSaving(intent, this.continuation);
      if (action === "another") {
        this.noteName = "";
        if (this.nameInput) { this.nameInput.value = ""; this.nameInput.focus(); }
        return;
      }
      this.completing = true; this.completionPath = page.path;
      this.closingForCompletion = true; this.ignoreInvokerFocus = true;
      try { this.close(); } finally { this.closingForCompletion = false; }
      if (action === "return") this.restoreInvoker();
      if (action !== "return") await this.plugin.finishNewRelatedNode(page, this.hostLeaf, action, /** Preserve the original native surface across delayed opening. */ () => this.canComplete());
      if (action === "follow" && this.canComplete()) this.invocation.focusGraph?.();
    } catch (error) {
      if (error instanceof SavedRelationshipPendingError) {
        this.pending = true;
        if (this.canComplete()) this.contentEl.createDiv({ text: this.plugin.translator("addRelated.savedPending"), attr: { role: "status" } });
      }
      if (this.canComplete() && (!(error instanceof SavedRelationshipPendingError) || !error.noticeReported)) new Notice(error instanceof SavedRelationshipPendingError ? error.message : this.plugin.translator("note.createFailed", { error: error instanceof Error ? error.message : String(error) }), 5000);
    } finally {
      this.completing = false;
      this.completionPath = null;
      this.creating = false;
      if (!this.opened) { this.releaseInteraction?.(); this.releaseInteraction = null; }
      if (this.opened) this.refreshButtons();
    }
  }

  /** Shared navigation retains each mounted panel and saves only an explicit tab selection. */
  private renderTabs(): void {
    if (!this.tabPanels) return;
    this.tabPanels.note.hidden = this.folderTab !== "note";
    this.tabPanels.folder.hidden = this.folderTab !== "folder";
    this.tabRoot?.render(createElement(Tabs, {prefix: this.tabPrefix, label: this.plugin.translator("folderActions.tabs"),
      items: [{id: "note", label: this.plugin.translator("folderActions.noteTab")}, {id: "folder", label: this.plugin.translator("folderActions.folderTab")}],
      value: this.folderTab, disabled: this.creating || this.pending,
      onChange: /** An unavailable or retired tab cannot change the remembered preference. */ value => {
        if (!this.canComplete() || this.creating || this.pending || value !== "note" && value !== "folder") return;
        this.folderTab = value; this.plugin.settings.folderCreationTab = value;
        void this.plugin.saveSettings(false, false); this.refreshButtons();
      }}));
  }

  /** Create one literal native child; this structural path never writes relationship properties. */
  private async createSubfolder(): Promise<void> {
    if (!this.canComplete() || this.creating || this.pending || !this.nativeFolder) return;
    const name = this.folderName.trim(), folder = this.nativeFolder;
    if (!name || name === "." || name === ".." || /[. ]$/.test(name) || [...name].some(/** No traversal or invalid native filename bytes. */ c => (c.codePointAt(0) ?? 0) < 32 || '/\\<>:"|?*'.includes(c))) {new Notice(this.plugin.translator("folderPicker.invalid")); return;}
    const path = folder.path === "/" || !folder.path ? name : folder.path + "/" + name;
    if (this.plugin.app.vault.getFolderByPath(folder.path) !== folder && folder !== this.plugin.app.vault.getRoot()) {new Notice(this.plugin.translator("addRelated.endpointChanged")); return;}
    if (this.plugin.app.vault.getAbstractFileByPath(path)) {new Notice(this.plugin.translator("moveNode.conflict")); return;}
    this.creationNavigation = this.plugin.settings.lastActivePath; this.creating = true; this.refreshButtons();
    try {await this.plugin.app.vault.createFolder(path); if (this.canComplete()) this.close();}
    catch (error) {if (this.canComplete()) new Notice(error instanceof Error ? error.message : this.plugin.translator("folderActions.failed"));}
    finally {this.creating = false; if (this.opened) this.refreshButtons();}
  }

  /** Render the physical-folder note creation form with localized captions and feedback; the native Modal owns its open/close shell. */
  onOpen(): void {
    this.opened = true;
    this.releaseMigration = this.hostContainer?.onWindowMigrated?.(/** The captured native shell retires on canvas migration. */ () => this.close()) ?? null;
    /** User interaction outside the captured native shell retires late UI effects, while a native write remains durable. */
    const outsideInteraction = (event: Event): void => {
      const target = event.target;
      if (event.type === "focusin" && (this.closingForCompletion || this.completing && this.ignoreInvokerFocus && target === this.invokingElement)) {
        this.ignoreInvokerFocus = false; return;
      }
      if (event.type === "pointerdown") this.ignoreInvokerFocus = false;
      if (target && target !== this.invokingDocument.body && "nodeType" in target && !this.modalEl.contains(target as Node) && !this.ownsSuggestionTarget(target)) this.invalidated = true;
    };
    this.invokingDocument.addEventListener("pointerdown", outsideInteraction, true);
    this.invokingDocument.addEventListener("focusin", outsideInteraction, true);
    this.releaseInteraction = /** Exact-document listeners live through intentional completion close, then retire in finally. */ () => {
      this.invokingDocument.removeEventListener("pointerdown", outsideInteraction, true);
      this.invokingDocument.removeEventListener("focusin", outsideInteraction, true);
    };
    const excalidrawAvailable = this.plugin.isExcalidrawAvailable();
    const defaultKind: GhostMaterializationKind = this.plugin.settings.newNodeDefaultType === "excalidraw" && excalidrawAvailable
      ? "excalidraw"
      : "markdown";
    this.selectedKind = defaultKind;
    this.creationTabControl = this.plugin.creationTypeTabControl();

    this.titleEl.setText(this.allowSubfolders ? this.plugin.translator("folderActions.createTitle", {folder: this.folderLabel()}) : this.plugin.translator("folderNote.title"));
    this.modalEl.addClass("kplex-create-folder-note-modal");
    this.folderDescription = this.contentEl.createEl("p", {
      text: this.plugin.translator("folderNote.help", { folder: this.folderLabel() }),
      cls: "setting-item-description",
    });
    let form = this.contentEl;
    if (this.allowSubfolders) {
      this.folderTab = this.plugin.settings.folderCreationTab;
      this.tabRoot = createRoot(this.contentEl.createDiv());
      const note = this.contentEl.createDiv({attr: {id: this.tabPrefix + "-panel-note", role: "tabpanel", "aria-labelledby": this.tabPrefix + "-tab-note"}});
      const folder = this.contentEl.createDiv({attr: {id: this.tabPrefix + "-panel-folder", role: "tabpanel", "aria-labelledby": this.tabPrefix + "-tab-folder"}});
      this.tabPanels = {note, folder}; form = note;
      new Setting(folder).setName(this.plugin.translator("folderActions.name")).addText(/** Subfolder and note drafts remain independent across tab changes. */ text => {
        text.inputEl.setAttribute("aria-label", this.plugin.translator("folderActions.name"));
        text.onChange(/** Draft edits never invalidate source/index state. */ value => {this.folderName = value; this.refreshButtons();});
      });
      formActions(folder).addButton(/** One native create follows final path and identity checks. */ button => {this.folderButton = button;
        labelIconButton(button.buttonEl, this.plugin.translator("folderActions.create"), "folder-plus"); button.setCta().onClick(/** Submit the captured folder only. */ () => {void this.createSubfolder();});});
    }
    const renameRef = this.plugin.app.vault.on("rename", /** Follow the exact captured physical folder; a replacement at its former path is a different origin. */ file => {
      if (file === this.nativeFolder && this.opened && this.folderDescription?.isConnected) {
        this.folderDescription.setText(this.plugin.translator("folderNote.help", { folder: this.folderLabel() }));
        this.refreshButtons();
      }
    });
    this.releaseFolderRename = /** Retire the native source subscription with the visible form, including intentional completion closes. */ () => this.plugin.app.vault.offref(renameRef);

    const nameSetting = new Setting(form)
      .setName(this.plugin.translator("folderNote.noteName"))
      .addText((text) => {
        this.nameInput = text.inputEl;
        text
          .setPlaceholder(this.plugin.translator("folderNote.placeholder"))
          .onChange((value) => {
            this.noteName = value;
            this.refreshButtons();
          });
        text.inputEl.focus();
      });
    nameSetting.settingEl.addClass("kplex-create-folder-note-name-setting");

    const options = form.createDiv({cls: "kplex-folder-note-options"});
    this.noteTypeRoot = createRoot(options.createDiv());
    const completion = options.createDiv({cls: "kplex-creation-completion-row"});
    this.completionRoot = createRoot(completion);

    const availableTemplates = this.plugin.creationTemplateOptions();
    const choices = excalidrawAvailable ? availableTemplates : {...availableTemplates,files:availableTemplates.files.filter(file=>file.kind === "markdown")};
    this.templateChoices=choices;
    if (choices) {
      const selected=choices.files.find(file=>file.path===choices.selected);
      this.templatePath = selected?.path ?? "";
      this.templateKind = selected ? selected.kind ?? "excalidraw" : undefined;
      if(this.templateKind)this.selectedKind=this.templateKind;
      this.templatePaths = {markdown: "", excalidraw: ""};
      this.templatePaths[this.selectedKind] = this.templatePath;
      if (this.creationTabControl.value === "markdown" || this.creationTabControl.value === "excalidraw") {
        this.selectedKind = this.creationTabControl.value === "excalidraw" && excalidrawAvailable ? "excalidraw" : "markdown";
        this.templatePath = this.templatePaths[this.selectedKind];this.templateKind = this.templatePath ? this.selectedKind : undefined;
      }
      this.templateRoot = createRoot(options.createDiv());
      this.renderTemplate();
    }

    this.refreshButtons();
    /** Submit protocol excludes composition, AltGraph and held keys before scheduling any file creation. */
    const submit = (event: KeyboardEvent, intent?: CompletionIntent): false | undefined => {
      if (event.defaultPrevented || event.isComposing || event.key === "Dead" || event.getModifierState?.("AltGraph")
        || this.contentEl.querySelector('input[aria-expanded="true"]')) return;
      if (this.allowSubfolders && this.folderTab === "folder") {event.preventDefault(); if (!event.repeat) void this.createSubfolder(); return false;}
      const validation = this.validateName();
      if (!validation.valid || validation.existing || this.creating || this.pending) return false;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) void this.create(this.selectedKind, intent);
      return false;
    };
    this.scope.register(["Mod"], "Enter", event => submit(event));
    this.scope.register(["Alt"], "Enter", event => submit(event, "return"));
    this.scope.register(["Mod", "Shift"], "Enter", event => submit(event, "another"));
  }

  /** Retire controls and release the owning session; an already started native write remains durable. */
  onClose(): void {
    if (!this.opened) return;
    this.releaseMigration?.(); this.releaseMigration = null;
    this.releaseFolderRename?.(); this.releaseFolderRename = null;
    if (!this.completing) { this.releaseInteraction?.(); this.releaseInteraction = null; }
    if (!this.completing) this.restoreInvoker();
    this.opened = false;
    if (!this.completing) this.invalidated = true;
    this.templateRoot?.unmount(); this.templateRoot = null;
    this.noteTypeRoot?.unmount(); this.noteTypeRoot = null;
    this.completionRoot?.unmount(); this.completionRoot = null;
    this.tabRoot?.unmount(); this.tabRoot = null; this.tabPanels = null; this.folderButton = null;
    this.contentEl.empty();
    this.nameInput = null; this.folderDescription = null;
    this.invocation.onClosed?.();
  }
}
