/**
 * Native Obsidian dialog for adding, moving or replacing a document-property ontology. The
 * shared selector owns all six direction choices. Exact replacement approval and partial-write
 * receipts stay plugin-owned; this shell owns localized feedback, frozen retry intent and cleanup.
 */
import {indexedFiles} from "../adapters/obsidian/indexPathPolicy";
import {KplexModal as Modal, FormSetting as Setting, formField, formActions, labelIconButton} from "../adapters/obsidian/KplexModal";
import {createElement} from "react";
import {createRoot, type Root} from "react-dom/client";
import { SavedRelationshipPendingError } from "../adapters/obsidian/relationshipMetadataWrite";
import {hasIndependentFrontmatterDeclarations, reciprocalPreflight, ReciprocalRelationshipWriteError, type ReciprocalWriteReceipt} from "../adapters/obsidian/reciprocalRelationshipWrite";
import {eligibleRelationshipOwner} from "../adapters/obsidian/relationshipOwner";
import {ontologyConfiguration} from "../core/contracts/ontologyConfiguration";
import {normalizeFieldName} from "../core/contracts/fieldName";
import {Notice, type TFile, setIcon, type WorkspaceLeaf} from "obsidian";
import type KplexPlugin from "../main";
import type {ConnectionOntologyChange} from "../main";
import type { GateRole, GateSide, GraphPage, LinkDirection, RelationshipRole } from "../types";
import {RelationType} from "../core/graph/relations";

import { captureRelatedEndpoint, refreshCapturedPage, type RelatedNoteCommit, type RelatedNoteInvocation } from "./NewRelatedNoteModal";
import {RelationshipSelectionControl} from "./RelationshipSelectionControl";
import { AddToOntologyModal } from "./AddToOntologyModal";
import {SelectedOntologyEditor} from "./SelectedOntologyEditor";

/** Creation supports all semantic roles without pretending previous/next are physical gates. */
export type CreateRelationModalOptions = {
  mode: "create";
  origin: GraphPage;
  semanticRole: RelationshipRole;
  fixedTarget?: GraphPage;
  onCommitted?: (result: RelatedNoteCommit) => void;
  hostLeaf?: WorkspaceLeaf;
  invocation?: RelatedNoteInvocation;
  /** Retained creation caller flag; the shared composer always exposes its six-role selector. */
  allowRoleSelection?: boolean;
};

/** Legacy moves retain their physical storage controls; exact ontology replacement fixes its
 * approved owner set and exposes every semantic direction through the shared selector. */
export type RelinkRelationModalOptions = {
  mode: "relink";
  /** Relink is also reused by Connection details to add/specify an ontology property. */
  purpose?: "move" | "ontology-add" | "ontology-specify" | "ontology-change";
  /** Exact source-specific approval; changing ontology never inherits broad relink removal. */
  ontologyChange?: ConnectionOntologyChange;
  current?: () => boolean;
  initialField?: string;
  initialStoragePath?: string;
  origin: GraphPage;
  semanticRole: RelationshipRole;
  fixedTarget?: GraphPage;
  existingDirection?: LinkDirection | null;
  onCommitted?: (result: RelatedNoteCommit) => void;
  onCommitStart?: (role: GateRole) => void;
  onCommitEnd?: (success: boolean) => void;
  /** Release an optional action-manager dialog session on native close or surface teardown. */
  onClosed?: () => void;
  allowRoleSelection?: boolean;
  hostLeaf?: WorkspaceLeaf;
};


export type RelationModalOptions = CreateRelationModalOptions | RelinkRelationModalOptions;

/** Map the six semantic directions onto the four physical gates for existing target search. */
function gateForRole(role: RelationshipRole): GateSide {
  if (role === "parent") return "top";
  if (role === "child") return "bottom";
  if (role === "left" || role === "previous") return "left";
  return "right";
}

/** Render the established Obsidian Lucide icon and theme class. */
function addIcon(el: HTMLElement, name: string): void {
  setIcon(el, name);
  el.querySelector("svg")?.classList.add("kplex-lucide");
}

export class RelationModal extends Modal {
  private readonly selectedOntologyEditor: SelectedOntologyEditor;
  private selectedField: string;
  private direction: RelationshipRole;
  private searchAllDirections = false;
  private selectedPath: string | null = null;
  private query = "";
  private activeIndex = 0;
  private busy = false;
  private resultsEl: HTMLDivElement | null = null;
  private saveButton: HTMLButtonElement | null = null;
  private searchInput: HTMLInputElement | null = null;
  private selectedStoragePath: string | null = null;
  private opened = false;
  private pending = false;
  private selectedIdentity: TFile | null = null;
  private storageIdentity: TFile | null = null;
  private releaseRename: (() => void) | null = null;
  private ontologyDialog: AddToOntologyModal | null = null;
  private ontologyRoot: Root | null = null;
  private renderOntologySelection: () => void = () => {};
  private refreshOperationControls: () => void = () => {};
  private reciprocalHint: HTMLDivElement | null = null;
  private reciprocalStatus: HTMLDivElement | null = null;
  private reciprocalReceipt: ReciprocalWriteReceipt | null = null;
  private reciprocalTarget: GraphPage | null = null;

  /** Capture the exact endpoints/storage file before the modal takes focus. */
  constructor(private plugin: KplexPlugin, private options: RelinkRelationModalOptions) {
    super(plugin.app);
    const doc = this.modalEl.ownerDocument;
    this.selectedOntologyEditor = new SelectedOntologyEditor(plugin, /** A migrated or closed parent cannot accept vocabulary UI callbacks. */ () => this.opened && this.modalEl.isConnected && this.modalEl.ownerDocument === doc);
    this.options = { ...options, origin: captureRelatedEndpoint(options.origin), fixedTarget: options.fixedTarget ? captureRelatedEndpoint(options.fixedTarget) : undefined };
    this.direction = options.semanticRole;
    this.selectedField = options.initialField?.trim() || plugin.defaultOntologyField(this.semanticRole);
    if (options.mode === "relink" && options.fixedTarget) {
      const candidates = plugin.index.relationshipStorageCandidates(options.origin.path, options.fixedTarget.path);
      this.selectedStoragePath = options.initialStoragePath && candidates.includes(options.initialStoragePath)
        ? options.initialStoragePath
        : candidates[0] ?? null;
    }
    this.storageIdentity = this.selectedStoragePath ? plugin.app.vault.getFileByPath(this.selectedStoragePath) : null;
  }

  /** Rank bounded native note candidates without allowing the captured origin as target. */
  private candidates(): TFile[] {
    if (this.options.fixedTarget) return [];
    const q = this.query.trim().toLowerCase();
    const blocked = this.plugin.index.gateNeighbourPaths(this.options.origin, gateForRole(this.semanticRole));
    return indexedFiles(this.plugin.app, this.plugin.app.vault.getMarkdownFiles())
      .filter((file) => file.path !== this.options.origin.path)
      .filter((file) => !blocked.has(file.path))
      .filter((file) => !q || file.basename.toLowerCase().includes(q) || file.path.toLowerCase().includes(q))
      .sort((a, b) => a.basename.localeCompare(b.basename, undefined, { numeric: true, sensitivity: "base" }))
      .slice(0, 60);
  }

  /** A selected path is insufficient if a deleted note was recreated at that path. */
  private selectedFile(): TFile | null {
    const file = this.selectedIdentity;
    return file && this.plugin.app.vault.getFileByPath(file.path) === file ? file : null;
  }

  /** All looks up an existing property's role. A new property uses the last explicit direction. */
  private get semanticRole(): RelationshipRole {
    const assigned = this.searchAllDirections ? this.plugin.ontologyRoleForField(this.selectedField) : null;
    return assigned && assigned !== "hidden" && assigned !== "excluded" ? assigned : this.direction;
  }

  private newOntologyField(): string | null {
    const field = this.selectedField.trim();
    return this.options.purpose === "ontology-change" && field && !this.plugin.ontologyRoleForField(field) ? field : null;
  }

  /** Add/specify is reciprocal authoring; a source-specific move never mirrors another declaration. */
  private reciprocalValidation(): ReturnType<typeof reciprocalPreflight> {
    if (this.options.purpose === "ontology-change") {
      if (this.options.ontologyChange?.selection.declarations.length !== 2) return {approval: {enabled: false}};
      return reciprocalPreflight(ontologyConfiguration(this.plugin.settings), true, this.selectedField, this.semanticRole, true);
    }
    const authoring = this.options.purpose === "ontology-add" || this.options.purpose === "ontology-specify";
    if (!authoring || this.plugin.settings.alsoWriteInverseOntology !== true) return {approval: {enabled: false}};
    const target = this.options.fixedTarget;
    const writable = Boolean(eligibleRelationshipOwner(this.plugin.app, this.options.origin)
      && target && eligibleRelationshipOwner(this.plugin.app, target) && this.options.origin.file !== target.file);
    return reciprocalPreflight(ontologyConfiguration(this.plugin.settings), true, this.selectedField, this.semanticRole, writable);
  }

  /** Require an actual captured endpoint and no previously saved pending write. */
  private canSave(): boolean {
    return !this.pending && !this.ontologyDialog && !this.selectedOntologyEditor.active && this.options.current?.() !== false
      && (this.options.purpose !== "ontology-change" || Boolean(this.options.ontologyChange))
      && !this.reciprocalValidation().reasonKey
      && (this.plugin.ontologyRoleForField(this.selectedField) === this.semanticRole || Boolean(this.newOntologyField()))
      && Boolean(this.options.fixedTarget || this.selectedFile());
  }

  /** Keep native save availability aligned with the synchronous operation guard. */
  private updateSaveButton(): void {
    this.refreshOperationControls();
    if (this.saveButton) this.saveButton.disabled = this.busy || !this.canSave();
    this.contentEl.querySelectorAll<HTMLSelectElement>("[data-kplex-relation-role], #kplex-relation-modal-storage").forEach(/** A retained partial receipt owns its original role and physical storage choice. */ (control: HTMLSelectElement) => {control.disabled = this.busy || this.pending;});
    if (this.reciprocalHint) {
      const reason = this.newOntologyField() ? undefined : this.reciprocalValidation().reasonKey;
      this.reciprocalHint.hidden = !reason;
      this.reciprocalHint.setText(reason ? this.plugin.translator(reason) : "");
    }
    this.renderOntologySelection();
  }

  /** Show each file's durable outcome and one retry action bound to the original approved receipt. */
  private renderReciprocalFailure(): void {
    if (!this.opened || !this.reciprocalReceipt) return;
    this.reciprocalStatus ??= this.contentEl.createDiv({cls: "kplex-reciprocal-status", attr: {role: "status"}});
    this.reciprocalStatus.empty();
    this.reciprocalStatus.createDiv({text: this.plugin.translator("reciprocal.partial")});
    for (const outcome of this.reciprocalReceipt.outcomes) this.reciprocalStatus.createDiv({text: this.plugin.translator("reciprocal.outcome", {
      path: outcome.path, field: outcome.field, state: this.plugin.translator(outcome.state === "pending" ? "reciprocal.pending" : "reciprocal.saved"),
    })});
    formActions(this.reciprocalStatus).addButton(button => {
      labelIconButton(button.buttonEl, this.plugin.translator("reciprocal.retry"), "rotate-ccw");
      button.buttonEl.setAttribute("data-kplex-reciprocal-retry", "");
      button.setCta().setDisabled(this.busy).onClick(/** Retry owns no fresh relationship or physical note creation. */ () => void this.retryReciprocal(button.buttonEl));
    });
  }

  /** Resume missing approved writes, then notify only this still-open invocation of publication. */
  private async retryReciprocal(invoker?: HTMLElement): Promise<void> {
    const receipt = this.reciprocalReceipt, target = this.reciprocalTarget;
    if (!this.opened || this.busy || !receipt || !target) return;
    const doc = invoker?.ownerDocument, restoreFocus = Boolean(invoker && doc?.activeElement === invoker);
    this.busy = true; this.updateSaveButton(); this.renderReciprocalFailure();
    try {
      await receipt.retry();
      if (!this.opened || this.reciprocalReceipt !== receipt) return;
      this.options.onCommitted?.({state: "saved-published", page: refreshCapturedPage(this.plugin, target)});
      this.close();
    } catch (error) {
      if (!this.opened || this.reciprocalReceipt !== receipt) return;
      if (error instanceof ReciprocalRelationshipWriteError) this.reciprocalReceipt = error.receipt;
      new Notice(error instanceof Error ? error.message : this.plugin.translator("reciprocal.partial"), 5000);
    } finally {
      this.busy = false;
      if (this.opened) {
        this.updateSaveButton(); this.renderReciprocalFailure();
        if (restoreFocus && doc && doc.activeElement === doc.body) this.reciprocalStatus?.querySelector<HTMLButtonElement>("[data-kplex-reciprocal-retry]")?.focus();
      }
    }
  }

  /** Define vocabulary in the shared editor before applying any connection change. The child
   * retains this connection's role; Cancel restores the selection and parent close retires it. */
  private createOntologyField(invoker: HTMLElement, accept: (field: string) => void, draft = ""): void {
    if (!this.opened || this.busy || this.pending || this.ontologyDialog || this.options.current?.() === false) return;
    const role = this.semanticRole;
    const dialog = new AddToOntologyModal(this.plugin, draft, /** Only the owning live picker accepts the saved physical field. */ field => {
      if (this.opened && this.ontologyDialog === dialog && this.semanticRole === role && this.plugin.ontologyFieldsForRole(role).includes(field)) accept(field);
    }, /** Restore focus only while this exact parent and child still own the picker. */ () => {
      if (this.ontologyDialog !== dialog) return;
      this.ontologyDialog = null;
      if (this.opened) { this.updateSaveButton(); if (invoker.isConnected) invoker.focus(); }
    }, undefined, {role});
    this.ontologyDialog = dialog;
    this.updateSaveButton(); dialog.open();
  }

  /** Render candidate notes with localized empty/help copy while preserving ranking and actual vault labels. */
  private renderResults(): void {
    if (!this.resultsEl) return;
    this.resultsEl.empty();
    const files = this.candidates();
    if (this.activeIndex >= files.length) this.activeIndex = Math.max(0, files.length - 1);

    if (!files.length) {
      this.resultsEl.createDiv({ cls: "kplex-relation-empty", text: this.plugin.translator("relation.noAvailableMatches") });
      this.selectedPath = null;
      this.updateSaveButton();
      return;
    }

    if (!this.selectedPath || !files.some((file) => file.path === this.selectedPath)) {
      this.selectedPath = files[this.activeIndex]?.path ?? null;
      this.selectedIdentity = files[this.activeIndex] ?? null;
    } else {
      this.activeIndex = Math.max(0, files.findIndex((file) => file.path === this.selectedPath));
    }

    files.forEach((file, index) => {
      const button = this.resultsEl!.createEl("button", {
        cls: index === this.activeIndex ? "is-selected" : "",
        attr: { type: "button", "aria-label": file.path },
      });
      addIcon(button, "file-text");
      button.createSpan({ cls: "kplex-relation-file-name", text: file.basename });
      button.createEl("small", { text: file.path });
      button.addEventListener("click", () => {
        const wasSelected = this.selectedPath === file.path && this.activeIndex === index;
        this.activeIndex = index;
        this.selectedPath = file.path;
        this.selectedIdentity = file;
        this.resultsEl?.querySelectorAll("button").forEach((item) => item.classList.remove("is-selected"));
        button.classList.add("is-selected");
        button.focus();
        this.updateSaveButton();
        // A second click on the selected result behaves like pressing Enter. This keeps the
        // explicit check button workflow while making an already-highlighted result actionable.
        if (wasSelected) void this.confirm();
      });
      button.addEventListener("keydown", (event) => {
        if (event.isComposing || event.repeat || event.getModifierState("AltGraph")) return;
        if (event.key === "Enter") {
          event.preventDefault();
          this.activeIndex = index;
          this.selectedPath = file.path;
        this.selectedIdentity = file;
          void this.confirm();
        }
      });
      button.addEventListener("dblclick", () => {
        this.activeIndex = index;
        this.selectedPath = file.path;
        this.selectedIdentity = file;
        void this.confirm();
      });
    });
    this.updateSaveButton();
  }

  /** Persist once, distinguish saved-pending from failure, and never report an early writer return as a commit. */
  private async confirm(): Promise<void> {
    if (!this.opened || this.busy) return;
    if (!this.canSave()) {this.updateSaveButton(); return;}
    this.busy = true; this.updateSaveButton();
    let success = false;
    const role = this.semanticRole;
    this.options.onCommitStart?.(role === "previous" ? "left" : role === "next" ? "right" : role);
    const capturedTarget = this.options.fixedTarget;
    try {
      if (!capturedTarget) return;
      const origin = refreshCapturedPage(this.plugin, this.options.origin);
      const target = refreshCapturedPage(this.plugin, capturedTarget);
      if (this.storageIdentity) {
        if (this.plugin.app.vault.getFileByPath(this.storageIdentity.path) !== this.storageIdentity) throw new Error(this.plugin.translator("addRelated.endpointChanged"));
        this.selectedStoragePath = this.storageIdentity.path;
      }
      /** Both the vocabulary queue and the connection writer reauthorize the originating invocation. */
      const current = () => this.opened && this.modalEl.isConnected && this.options.current?.() !== false;
      const changing = this.options.purpose === "ontology-change" ? this.options.ontologyChange : undefined;
      let field = this.selectedField;
      if (changing) {
        const draft = this.newOntologyField();
        if (draft) {
          await this.plugin.assignFieldToOntology(draft, role, undefined, undefined, current);
          if (!current()) return;
          field = draft;
        } else {
          const key = normalizeFieldName(field);
          field = this.plugin.ontologyFieldsForRole(role).find(candidate => normalizeFieldName(candidate) === key) ?? field.trim();
        }
      }
      const result = changing
        ? await this.plugin.changeConnectionOntology(changing, role, field, current)
        : this.options.purpose === "ontology-add" || this.options.purpose === "ontology-specify"
        ? await this.plugin.addOntologyToConnection(origin, target, role, field, this.selectedStoragePath, current)
        : await this.plugin.relinkCentralNeighbour(origin, target, role, field, this.options.existingDirection ?? null, this.selectedStoragePath);
      if (result.state === "unavailable") return;
      success = true;
      this.options.onCommitted?.({ state: "saved-published", page: result.page });
      if (this.opened) this.close();
    } catch (error) {
      if (error instanceof ReciprocalRelationshipWriteError && capturedTarget) {
        const saved = error.outcomes.some(/** Partial failure cannot turn a durable first declaration into an unsaved operation. */ outcome => outcome.state !== "pending");
        if (saved) {success = true; this.options.onCommitted?.({state: "saved-pending", page: capturedTarget});}
        if (this.opened) {
          this.pending = true; this.reciprocalReceipt = error.receipt; this.reciprocalTarget = capturedTarget;
          this.renderReciprocalFailure();
        }
        return;
      }
      if (error instanceof SavedRelationshipPendingError && capturedTarget) {
        this.pending = true; success = true;
        this.options.onCommitted?.({ state: "saved-pending", page: capturedTarget });
        if (this.opened && this.contentEl) {
          const status = this.contentEl.createDiv({ attr: { role: "status" }, text: this.plugin.translator("addRelated.savedPending") });
          const refresh = status.createEl("button", { text: this.plugin.translator("addRelated.refreshSaved"), attr: { type: "button" } });
          refresh.addEventListener("click", /** Reconcile the saved pair explicitly without issuing a second relationship mutation. */ () => {
            if (!this.opened || refresh.disabled) return;
            refresh.disabled = true;
            void this.plugin.index.prepareRelationshipPair(this.options.origin.file?.path ?? this.options.origin.path, capturedTarget.file?.path ?? capturedTarget.path)
              .then(/** A targeted current-pair publication confirms the already saved relationship. */ ready => {
                if (ready && this.opened) { this.options.onCommitted?.({ state: "saved-published", page: capturedTarget }); this.close(); }
              }).catch(/** Retain saved status and permit another explicit refresh after a transient failure. */ () => {})
              .finally(/** Detached controls are ignored when the dialog closed during reconciliation. */ () => { if (this.opened) refresh.disabled = false; });
          });
        }
      }
      if (!(error instanceof SavedRelationshipPendingError) || !error.noticeReported) {
        new Notice(error instanceof SavedRelationshipPendingError ? error.message : this.plugin.translator("relation.updateFailed", { error: error instanceof Error ? error.message : String(error) }), 5000);
      }
    } finally {
      this.options.onCommitEnd?.(success); this.busy = false;
      if (this.opened) {this.updateSaveButton(); if (this.reciprocalReceipt) this.renderReciprocalFailure();}
    }
  }

  /** Render the relationship/ontology picker with localized captions and feedback; the native Modal owns its open/close shell. */
  onOpen(): void {
    this.opened = true;
    const releaseMigration = this.options.hostLeaf?.view.containerEl.onWindowMigrated?.(/** Migrating the invoking surface closes all nested drafts before callbacks can resume. */ () => this.close());
    const rename = this.plugin.app.vault.on("rename", /** Follow renamed identities and expose updated endpoint labels. */ file => {
      if (file === this.options.origin.file) this.options.origin = { ...this.options.origin, path: file.path };
      if (file === this.options.fixedTarget?.file) this.options.fixedTarget = { ...this.options.fixedTarget, path: file.path };
      if (file === this.storageIdentity) this.selectedStoragePath = file.path;
      this.contentEl.querySelector<HTMLElement>(".kplex-relation-origin")?.setText(this.plugin.index.titleFor(this.options.origin));
    });
    this.releaseRename = /** Native close releases only the listeners owned by this invocation. */ () => {this.plugin.app.vault.offref(rename); releaseMigration?.();};
    this.contentEl.createDiv({ cls: "kplex-relation-origin", text: this.plugin.index.titleFor(this.options.origin) });
    const roleLabel = (role: RelationshipRole): string => ({ parent: this.plugin.translator("role.parent"), child: this.plugin.translator("role.child"), left: this.plugin.translator("role.friend"), right: this.plugin.translator("role.challenger"), previous: this.plugin.translator("role.previous"), next: this.plugin.translator("role.next") } satisfies Record<RelationshipRole, string>)[role];
    const roleName = roleLabel(this.semanticRole);
    this.titleEl.setText(
      this.options.mode === "relink"
        ? (this.options.purpose === "ontology-change"
            ? this.plugin.translator("actions.relationship.relink")
            : this.options.purpose === "ontology-specify"
            ? this.plugin.translator("relation.specifyOntology")
            : this.options.purpose === "ontology-add"
              ? this.plugin.translator("relation.addOntologyTitle")
              : this.plugin.translator("relation.move"))
        : this.plugin.translator("relation.addRole", { role: roleName.toLowerCase() }),
    );
    this.modalEl.addClass("kplex-relation-modal");
    this.modalEl.setAttr("data-kplex-tooltip-scope", "");
    this.contentEl.addClass("kplex-relation-modal-content");

    // Native property selection and import compose the same searchable ontology picker.
    const repopulateFields = (createdField?: string) => {
      if (createdField) this.selectedField = createdField;
      this.renderOntologySelection();
    };
    if (this.options.fixedTarget) {
      const summary = this.contentEl.createDiv({ cls: "kplex-relation-summary" });
      summary.createSpan({ cls: "kplex-relation-direction", text: roleName });
      summary.createSpan({ cls: "kplex-relation-target", text: this.plugin.index.titleFor(this.options.fixedTarget), attr: { title: this.options.fixedTarget.path } });
    } else {
      this.contentEl.createEl("label", { cls: "kplex-relation-label", text: this.plugin.translator("relation.markdownNote"), attr: { for: "kplex-relation-modal-search" } });
      const searchWrap = this.contentEl.createDiv({ cls: "kplex-relation-search-wrap" });
      const searchIcon = searchWrap.createSpan({ cls: "kplex-icon" });
      addIcon(searchIcon, "search");
      const searchInput = searchWrap.createEl("input", {
        attr: { id: "kplex-relation-modal-search", type: "text", placeholder: this.plugin.translator("relation.searchNotes"), autocomplete: "off" },
      });
      this.searchInput = searchInput;
      this.resultsEl = this.contentEl.createDiv({ cls: "kplex-relation-results" });
      searchInput.addEventListener("input", () => {
        this.query = searchInput.value;
        this.activeIndex = 0;
        this.selectedPath = null;
        this.renderResults();
      });
      searchInput.addEventListener("keydown", (event) => {
        if (event.isComposing || event.key === "Dead" || event.getModifierState("AltGraph") || event.key === "Enter" && event.repeat) return;
        const files = this.candidates();
        if (event.key === "ArrowDown") {
          event.preventDefault();
          this.activeIndex = Math.min(Math.max(0, files.length - 1), this.activeIndex + 1);
          this.selectedPath = files[this.activeIndex]?.path ?? null;
      this.selectedIdentity = files[this.activeIndex] ?? null;
          this.renderResults();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          this.activeIndex = Math.max(0, this.activeIndex - 1);
          this.selectedPath = files[this.activeIndex]?.path ?? null;
      this.selectedIdentity = files[this.activeIndex] ?? null;
          this.renderResults();
        } else if (event.key === "Enter") {
          event.preventDefault();
          if (!this.selectedPath && files[0]) this.selectedPath = files[0].path;
          void this.confirm();
        }
      });
      this.renderResults();
    }

    let storageHint: HTMLDivElement | null = null;
    const replacementHelp = this.contentEl.createDiv({cls: "setting-item-description"});
    const storagePanel = this.contentEl.createDiv({cls: "kplex-relation-storage"});
    if (this.options.purpose !== "ontology-change" && this.options.mode === "relink" && this.options.fixedTarget) {
      const storageCandidates = this.plugin.index.relationshipStorageCandidates(this.options.origin.path, this.options.fixedTarget.path);
      const evidence = this.plugin.index.evidenceBetween(this.options.origin.path, this.options.fixedTarget.path);
      const rankFor = (path: string): number => {
        let rank = 9;
        for (const item of evidence) {
          if (item.declaredByPath !== path) continue;
          const score = item.sourceKind === "frontmatter-ontology" ? 0
            : item.sourceKind === "inline-ontology" ? 1
              : item.sourceKind === "obsidian-link" || item.sourceKind === "unresolved-link" ? 2 : 4;
          rank = Math.min(rank, score);
        }
        return rank;
      };
      if (storageCandidates.length > 1) {
        const storageRow = formField(new Setting(storagePanel).setName(this.plugin.translator("relation.writePropertyToNote")));
        let storageSelect!: HTMLSelectElement;
        storageRow.addDropdown(dropdown => {storageSelect = dropdown.selectEl;});
        storageSelect.id = "kplex-relation-modal-storage";
        storageSelect.setAttribute("aria-label", this.plugin.translator("relation.writePropertyToNote"));
        for (let candidateIndex = 0; candidateIndex < storageCandidates.length; candidateIndex += 1) {
          const path = storageCandidates[candidateIndex];
          const page = this.plugin.index.get(path);
          const title = page ? this.plugin.index.titleFor(page) : path;
          storageSelect.createEl("option", { text: candidateIndex === 0 ? this.plugin.translator("relation.recommendedSuffix", { title }) : title, attr: { value: path } });
        }
        this.selectedStoragePath = this.selectedStoragePath && storageCandidates.includes(this.selectedStoragePath)
          ? this.selectedStoragePath : storageCandidates[0];
        storageSelect.value = this.selectedStoragePath ?? storageCandidates[0];
        storageHint = storagePanel.createDiv({ cls: "kplex-relation-hint" });
        const ontologyAction = this.options.purpose === "ontology-add" || this.options.purpose === "ontology-specify";
        storageHint.setText(ontologyAction
          ? (rankFor(storageCandidates[0]) < 9
              ? this.plugin.translator("relation.ontologyEvidenceRecommendation")
              : this.plugin.translator("relation.ontologyEitherNote"))
          : (rankFor(storageCandidates[0]) < 9
              ? this.plugin.translator("relation.moveEvidenceRecommendation")
              : this.plugin.translator("relation.moveEitherNote")));
        storageSelect.addEventListener("change", () => {
          if (this.busy || this.pending) {storageSelect.value = this.selectedStoragePath ?? ""; return;}
          this.selectedStoragePath = storageSelect.value;
          this.storageIdentity = this.plugin.app.vault.getFileByPath(storageSelect.value);
          updateStorageHint();
        });
      } else if (storageCandidates[0]) {
        this.selectedStoragePath = storageCandidates[0];
      }
      if (this.options.purpose === "ontology-add" || this.options.purpose === "ontology-specify") {
        storagePanel.createDiv({
          cls: "setting-item-description",
          text: this.options.purpose === "ontology-specify"
            ? this.plugin.translator("relation.specifyOntologyHelp")
            : this.plugin.translator("relation.addOntologyHelp"),
        });
      } else if (hasIndependentFrontmatterDeclarations(evidence, this.options.origin.path, this.options.fixedTarget.path)) {
        storagePanel.createDiv({cls: "setting-item-description", text: this.plugin.translator("relation.independentDeclarations")});
      }
    }

    const updateStorageHint = () => {
      if (!storageHint || !this.options.fixedTarget || !this.selectedStoragePath) return;
      const storingOnOrigin = this.selectedStoragePath === this.options.origin.path;
      const page = this.plugin.index.get(this.selectedStoragePath);
      const effectiveField = storingOnOrigin ? this.selectedField : this.plugin.inverseOntologyField(this.selectedField, this.semanticRole);
      const ontologyAction = this.options.purpose === "ontology-add" || this.options.purpose === "ontology-specify";
      storageHint.setText(ontologyAction
        ? this.plugin.translator("relationship.directionPreview", { field: effectiveField, owner: page ? this.plugin.index.titleFor(page) : this.selectedStoragePath,
            target: this.plugin.index.titleFor(storingOnOrigin ? this.options.fixedTarget : this.options.origin) })
        : this.plugin.translator("relation.willWriteProperty", { field: effectiveField, note: page ? this.plugin.index.titleFor(page) : this.selectedStoragePath }));
    };

    const propertyRow = formField(new Setting(this.contentEl).setName(this.plugin.translator("relation.noteProperty")));
    propertyRow.nameEl.id = "kplex-relation-modal-field-label";
    const picker = propertyRow.controlEl.createDiv({cls: "kplex-relation-ontology-picker", attr: {role: "group", "aria-labelledby": propertyRow.nameEl.id}});
    this.ontologyRoot = createRoot(picker);
    const creationHint = propertyRow.controlEl.createDiv({
      cls: "kplex-relation-new-ontology kplex-relationship-selection-detail setting-item-description", attr: {role: "status"},
    });

    const hint = this.contentEl.createDiv({ cls: "kplex-relation-hint" });
    const updateInverseHint = () => {
      hint.hidden = this.options.origin.file?.extension === "md";
      if (hint.hidden) return;
      const inverseField = this.plugin.inverseOntologyField(this.selectedField, this.semanticRole);
      hint.setText(this.plugin.translator("relation.inverseTargetStorage", { property: inverseField }));
    };
    this.renderOntologySelection = /** Re-render values without replacing the shared input or its local search state. */ () => {
      if (!this.opened) return;
      const draft = this.newOntologyField();
      creationHint.hidden = !draft;
      creationHint.setText(!draft ? "" : this.options.ontologyChange?.selection.declarations.length === 2
        ? this.plugin.translator("relation.createPairedOntologyFirst")
        : this.plugin.translator("relation.createOntologyOnSave", {role: roleLabel(this.semanticRole)}));
      this.ontologyRoot?.render(createElement(RelationshipSelectionControl, {
        plugin: this.plugin, role: this.searchAllDirections ? "all" : this.direction, field: this.selectedField,
        allowAllDirections: this.options.purpose === "ontology-change", canEditNew: Boolean(draft),
        disabled: this.busy || this.pending || Boolean(this.ontologyDialog) || this.selectedOntologyEditor.active,
        onChange: /** Replacement shares the six-role vocabulary; existing add/move storage controls retain their ownership. */ (role, field) => {
          if (this.busy || this.pending) return;
          this.searchAllDirections = role === "all";
          if (role !== "all") this.direction = role;
          this.selectedField = field;
          this.contentEl.querySelector(".kplex-relation-direction")?.setText(roleLabel(this.semanticRole));
          updateInverseHint(); updateStorageHint(); this.updateSaveButton();
        },
        onCreate: this.options.purpose !== "ontology-add" && this.options.purpose !== "ontology-specify" ? undefined : /** Saving vocabulary returns to this same connection draft without applying a property. */ invoker => this.createOntologyField(invoker, field => {
          repopulateFields(field); updateInverseHint(); updateStorageHint(); this.updateSaveButton();
        }),
        onEdit: /** The common editor retains target and storage drafts while changing vocabulary. */ invoker => {
          const newField = this.newOntologyField();
          if (newField) {
            this.createOntologyField(invoker, field => {
              repopulateFields(field); updateInverseHint(); updateStorageHint(); this.updateSaveButton();
            }, newField);
            return;
          }
          this.selectedOntologyEditor.open(this.selectedField, invoker, () => {
            // The editor closes after its save callback. Render after it releases the parent.
            invoker.ownerDocument.defaultView?.queueMicrotask(() => {
              if (!this.opened) return;
              this.contentEl.querySelector(".kplex-relation-direction")?.setText(roleLabel(this.semanticRole));
              repopulateFields(); updateInverseHint(); updateStorageHint(); this.updateSaveButton();
            });
          });
        },
      }));
    };
    repopulateFields();
    updateInverseHint();
    updateStorageHint();

    this.reciprocalHint = this.contentEl.createDiv({cls: "setting-item-description kplex-reciprocal-preflight", attr: {role: "status"}});

    const additional = this.contentEl.createDiv({cls: "kplex-relation-additional", attr: {role: "status"}});
    additional.createDiv({cls: "setting-item-description", text: this.plugin.translator("relation.additionalOntologyHelp")});
    const replace = additional.createEl("button", {attr: {type: "button", "data-kplex-replace-existing": ""}});
    labelIconButton(replace, this.plugin.translator("actions.relationship.relink"), "replace");
    replace.addEventListener("click", /** Change the current editor's intent without another setup/confirmation dialog. */ () => {
      if (!this.opened || this.busy || this.pending || this.options.current?.() === false || !this.options.fixedTarget) return;
      const approved = this.plugin.captureConnectionOntologyChange(this.options.origin.path, this.options.fixedTarget.path);
      if (!approved) return;
      const primary = approved.selection.primary;
      const origin = this.plugin.index.get(primary.declaredByPath), target = this.plugin.index.get(primary.declaredTargetPath);
      if (!origin || !target) return;
      this.options = {...this.options, purpose: "ontology-change", ontologyChange: approved,
        origin: captureRelatedEndpoint(origin), fixedTarget: captureRelatedEndpoint(target)};
      this.direction = primary.declaredRole; this.searchAllDirections = false; this.selectedField = primary.fieldName;
      this.selectedStoragePath = primary.declaredByPath; this.storageIdentity = origin.file;
      this.contentEl.querySelector(".kplex-relation-origin")?.setText(this.plugin.index.titleFor(origin));
      const label = this.contentEl.querySelector<HTMLElement>(".kplex-relation-target");
      label?.setText(this.plugin.index.titleFor(target)); label?.setAttribute("title", target.path);
      this.contentEl.querySelector(".kplex-relation-direction")?.setText(roleLabel(this.semanticRole));
      updateInverseHint(); this.updateSaveButton();
      this.contentEl.querySelector<HTMLSelectElement>(".kplex-add-related-role-select")?.focus();
    });
    this.refreshOperationControls = /** Reuse the same form when an additive draft becomes exact replacement. */ () => {
      const changing = this.options.purpose === "ontology-change";
      storagePanel.hidden = changing;
      replacementHelp.hidden = !changing;
      if (changing) replacementHelp.setText(this.plugin.translator(
        this.options.ontologyChange?.selection.declarations.length === 2 ? "relation.changeOntologyPairHelp" : "relation.changeOntologyHelp"));
      const additive = this.options.purpose === "ontology-add" || this.options.purpose === "ontology-specify";
      const explicit = additive && this.options.fixedTarget && this.plugin.index.evidenceBetween(this.options.origin.path, this.options.fixedTarget.path)
        .some(item => item.relationType === RelationType.DEFINED || item.sourceKind === "frontmatter-ontology" || item.sourceKind === "inline-ontology");
      additional.hidden = !explicit;
      replace.hidden = !explicit || !this.options.fixedTarget || !this.plugin.captureConnectionOntologyChange(this.options.origin.path, this.options.fixedTarget.path);
      replace.disabled = this.busy || this.pending;
      if (changing) {
        additional.remove();
        this.titleEl.setText(this.plugin.translator("actions.relationship.relink"));
        if (this.saveButton) labelIconButton(this.saveButton, this.plugin.translator("actions.relationship.relink"), "check");
      }
    };

    const actions = formActions(this.contentEl);
    actions.addButton(button => {
      labelIconButton(button.buttonEl, this.plugin.translator("common.cancel"), "x");
      button.onClick(() => this.close());
    });

    const ontologySave = this.options.purpose === "ontology-add" || this.options.purpose === "ontology-specify";
    const saveLabel = this.options.purpose === "ontology-change" ? this.plugin.translator("actions.relationship.relink")
      : ontologySave ? this.plugin.translator(this.options.purpose === "ontology-specify" ? "relation.specifyOntologyButton" : "relation.addOntologyButton") : this.plugin.translator("relation.save");
    actions.addButton(button => {
      labelIconButton(button.buttonEl, saveLabel, "check"); button.setCta(); this.saveButton = button.buttonEl;
      button.onClick(() => void this.confirm());
    });
    this.updateSaveButton();

    this.contentEl.ownerDocument.defaultView?.queueMicrotask(/** Focus only a still-mounted native input. */ () => { if (this.opened) this.searchInput?.focus(); });
  }

  /** Invalidate delayed completion UI and release captured rename resources before clearing controls. */
  onClose(): void {
    if (!this.opened) return;
    this.opened = false; this.options.onClosed?.(); this.releaseRename?.(); this.releaseRename = null;
    this.reciprocalReceipt = null; this.reciprocalTarget = null; this.reciprocalStatus = null; this.reciprocalHint = null;
    this.selectedOntologyEditor.close();
    this.renderOntologySelection = () => {}; this.ontologyRoot?.unmount(); this.ontologyRoot = null;
    this.refreshOperationControls = () => {};
    const ontologyDialog = this.ontologyDialog; this.ontologyDialog = null; ontologyDialog?.close();
    this.contentEl.empty();
  }
}
