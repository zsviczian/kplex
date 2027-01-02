/** Host composition for explicit tag membership and physical moves; semantic relationship policy stays unchanged. */
import { Notice, type App, type TFile, type TFolder, type Modal, type TAbstractFile } from "obsidian";
import type { GraphPage, RelationshipRole } from "../types";
import type { Translator } from "../lang";
import { graphTagValue, hasYamlTagMembership } from "../adapters/obsidian/tagMembership";
import { preparePhysicalMove, preparePhysicalMoves, prepareNativeMove, commitPhysicalMove, type PhysicalMovePreparation } from "../adapters/obsidian/physicalNodeMove";
import { assignTag, demoteNoteType, noteTypeSelection, unlinkTagAssignment, setNoteType, ensureNoteTypeMembership, NoteTypeChangedError, type NoteTypeSelection, type TagAssignment } from "../adapters/obsidian/tagNoteType";
import {initializeNoteProperties} from "../adapters/obsidian/noteTypeProperties";
import type {NodeProperty} from "../core/plex/nodeProperties";
import { SavedRelationshipPendingError } from "../adapters/obsidian/relationshipMetadataWrite";
import { MoveToFolderModal } from "./MoveToFolderModal";
import { TagAssignmentModal } from "./TagAssignmentModal";
import { tagMembershipPair } from "./structuralConnectionActions";
import { normalizeFieldName } from "../core/contracts/fieldName";
import { reparentedTagPath, TAG_ROOT_PATH } from "../core/graph/tagPaths";

export type StructuralDropOptions = Readonly<{immediateMove?: boolean; semanticRole?: RelationshipRole; current?: () => boolean}>;

/** Cheap capability checks serve hover and dispatch without reading note bodies or source storage. */
export function structuralDropKind(origin: GraphPage, target: GraphPage): "tag" | "move" | null {
  if (origin.transient || target.transient || origin.path === target.path || origin.url || target.url) return null;
  if (tagMembershipPair(origin, target)) return "tag";
  if (target.isFolder && (origin.file || origin.isFolder)) return "move";
  if (origin.isFolder && target.file) return "move";
  return null;
}

/** Use the source gate's role. A tag dropped onto a tag body is that tag's child. */
export function tagHierarchyDrop(origin: GraphPage, target: GraphPage, role: string): {from: string; to: string} | null {
  if (role !== "child" && role !== "parent") return null;
  const [source, parent] = role === "child" ? [target, origin] : [origin, target];
  const from = graphTagValue(source), under = graphTagValue(parent);
  const to = from && (under || parent.path === TAG_ROOT_PATH) ? reparentedTagPath(from, under) : null;
  return from && to ? {from, to} : null;
}

/** Area geometry keeps its normal meaning: a tag/folder is a parent of its member note/file. */
export function structuralAreaDrop(origin: GraphPage, target: GraphPage, role: string): boolean {
  const kind = structuralDropKind(origin, target);
  return kind !== null && role === (origin.isTag || origin.isFolder ? "child" : "parent");
}

export class StructuralNodeDropActions {
  private disposed = false;
  private readonly dialogs = new Set<Modal>();
  private readonly tagQueues = new WeakMap<TFile, Promise<void>>();
  private readonly moving = new WeakSet<TAbstractFile>();

  /** Reuse the plugin's metadata write observer; this owner adds only explicit interaction lifetime. */
  constructor(private readonly app: App, private readonly translate: Translator,
    private readonly write: (file: TFile, fields: ReadonlySet<string>, mutate: (frontmatter: Record<string, unknown>) => void) => Promise<void>,
    private readonly noteTypeField: () => string,
    private readonly moveConfirmation?: {needed: () => boolean; skip: () => Promise<void>}) {}

  /** Consume only supported structural targets; moves need native confirmation, tags need an explicit drop. */
  open(origin: GraphPage, target: GraphPage, options: StructuralDropOptions = {}): boolean {
    if (this.disposed || options.current?.() === false) return false;
    const kind = structuralDropKind(origin, target);
    if (kind === "move") {
      // The source's child gate names the destination folder; its parent gate names the item to move.
      // For a file/folder pair, the folder remains the destination regardless of drag direction.
      const [source, folder] = origin.isFolder && (target.file || options.semanticRole === "child")
        ? [target, origin] : [origin, target];
      return this.openMove(preparePhysicalMove(this.app, source, folder), options.immediateMove, options.current);
    }
    const pair = kind === "tag" ? tagMembershipPair(origin, target) : null;
    return pair ? this.assign(pair.note, pair.tag, "tag", false, options.current) : false;
  }

  /** Files and canvas folder drags carry native endpoints even while the source graph is cold. */
  openFolderMove(source: TFolder, target: TFolder, immediateMove: boolean, current?: () => boolean): boolean {
    return !this.disposed && this.openMove(prepareNativeMove(this.app, source, target), immediateMove, current);
  }

  /** One review lists every physical source before the group can move. */
  openGroupMove(pages: readonly GraphPage[], folder: GraphPage, current: () => boolean): boolean {
    if (this.disposed || !current()) return false;
    const result = preparePhysicalMoves(this.app, pages, folder);
    if (!result.ok) {new Notice(this.translate(`moveNode.${result.reason}`)); return true;}
    if (result.plans.some(plan => this.moving.has(plan.source))) return false;
    for (const plan of result.plans) this.moving.add(plan.source);
    const modal = new MoveToFolderModal(this.app, result.plans, this.translate, () => !this.disposed && current(), () => {
      this.dialogs.delete(modal);
      for (const plan of result.plans) this.moving.delete(plan.source);
    });
    this.dialogs.add(modal);
    modal.open();
    return true;
  }

  /** Share confirmation, preference handling and guarded native rename across all physical drops. */
  private openMove(prepared: PhysicalMovePreparation, immediateMove = false, current: () => boolean = () => true): boolean {
    if (!current()) return false;
    if (!prepared.ok) { new Notice(this.translate(`moveNode.${prepared.reason}`)); return true; }
    if (immediateMove || this.moveConfirmation?.needed() === false) {
      const {plan} = prepared;
      if (this.moving.has(plan.source)) return true;
      this.moving.add(plan.source);
      void (async () => {
        try {
          if (this.disposed || !current()) return;
          const result = await commitPhysicalMove(this.app, plan);
          if (!this.disposed && (!result.ok || result.warning)) new Notice(this.translate(!result.ok ? `moveNode.${result.reason}` : "moveNode.movedWarning"));
        } catch (error) {if (!this.disposed) new Notice(this.translate("moveNode.failed", {error: error instanceof Error ? error.message : String(error)}));}
        finally {this.moving.delete(plan.source);}
      })();
      return true;
    }
    const modal = new MoveToFolderModal(this.app, prepared.plan, this.translate,
      /** Plugin unload fences unsubmitted operations and late notices. */ () => !this.disposed && current(),
      /** Remove exactly the shell that retired. */ () => { this.dialogs.delete(modal); }, this.moveConfirmation?.skip);
    this.dialogs.add(modal); modal.open(); return true;
  }

  /** Drag and conversion share a native draft, one per-file queue and fresh conflict decisions. */
  assign(note: GraphPage, target: GraphPage, initial: TagAssignment = "tag", convert = false, current: () => boolean = () => true): boolean {
    const tag = graphTagValue(target), file = note.file, field = this.noteTypeField();
    if (this.disposed || !current() || !tag || !file || file.extension !== "md") return false;
    const path = file.path;
    const selection = noteTypeSelection(this.app.metadataCache.getFileCache(file)?.frontmatter ?? {}, field);
    const dialog = new TagAssignmentModal(this.app, {tag, name: file.basename, field, selection, initial, convert,
      translate: this.translate, current: () => !this.disposed && current(), retired: () => this.dialogs.delete(dialog),
      save: async (assignment, opening, conflict, live) => {
        if (file.path !== path || this.app.vault.getFileByPath(path) !== file) throw new Error(this.translate("addRelated.endpointChanged"));
        const fields = new Set(["tags", ...(assignment === "note-type" || convert ? [field] : [])]);
        try {
          await this.editTag(file, frontmatter => {
            if (assignment === "note-type" || convert) {
              if (this.noteTypeField() !== field) throw new Error(this.translate("tagAssignment.changed"));
            }
            return convert && assignment === "tag"
              ? demoteNoteType(frontmatter, tag, field, opening, this.translate("tagAssignment.invalid"))
              : assignTag(frontmatter, tag, field, assignment, opening, conflict, this.translate("tagAssignment.invalid"));
          }, live, undefined, fields);
        } catch (error) {
          if (error instanceof SavedRelationshipPendingError && !error.noticeReported && !this.disposed) new Notice(error.message);
          throw error;
        }
      },
    });
    this.dialogs.add(dialog); dialog.open(); return true;
  }

  /** Context editing and repair share the drop queue, exact native identity and saved-observation owner. */
  editNoteType(file: TFile, field: string, opening: NoteTypeSelection, value: string | null, removeOld: boolean, current: () => boolean, stamp?: Readonly<{mtime: number; size: number}>, defaults?: readonly NodeProperty[]): Promise<boolean> {
    return this.editTag(file, frontmatter => {
      if (this.noteTypeField() !== field || stamp && (file.stat.mtime !== stamp.mtime || file.stat.size !== stamp.size)) throw new NoteTypeChangedError(noteTypeSelection(frontmatter, field));
      const changed = setNoteType(frontmatter, field, opening, value, removeOld, this.translate("tagAssignment.invalid"));
      const initialized = defaults ? initializeNoteProperties(frontmatter, field, noteTypeSelection(frontmatter, field), defaults, this.translate("noteType.changed")) : false;
      return changed || initialized;
    }, current, undefined, new Set(["tags", field, ...(defaults?.map(row => row.field) ?? [])]));
  }

  /** Missing-tag repair preserves the valid selector while retaining native stale-file guards. */
  ensureTypeMembership(file: TFile, field: string, opening: NoteTypeSelection, current: () => boolean, stamp: Readonly<{mtime: number; size: number}>): Promise<boolean> {
    return this.editTag(file, frontmatter => {
      if (this.noteTypeField() !== field || file.stat.mtime !== stamp.mtime || file.stat.size !== stamp.size) throw new NoteTypeChangedError(noteTypeSelection(frontmatter, field));
      return ensureNoteTypeMembership(frontmatter, field, opening, this.translate("tagAssignment.invalid"));
    }, current, undefined, new Set([field, "tags"]));
  }

  /** Explicit optional-default initialization uses that same queue and never introduces tag/type selectors. */
  addNoteProperties(file: TFile, field: string, opening: NoteTypeSelection, rows: readonly NodeProperty[], current: () => boolean): Promise<boolean> {
    return this.editTag(file, frontmatter => {
      if (this.noteTypeField() !== field) throw new NoteTypeChangedError(noteTypeSelection(frontmatter, field));
      return initializeNoteProperties(frontmatter, field, opening, rows, this.translate("noteType.changed"));
    }, current, undefined, new Set([field, "tags", ...rows.map(row => row.field)]));
  }

  /** Unlink uses the same per-file queue as drop assignment and never edits inline Markdown tags. */
  unlink(note: GraphPage, target: GraphPage, current: () => boolean): Promise<boolean> {
    const tag = graphTagValue(target), file = note.file;
    if (!tag || !file || file.extension !== "md") return Promise.resolve(false);
    const field = this.noteTypeField();
    return this.editTag(file, /** Remove only this exact membership and its matching selector. */ frontmatter => {
      if (this.noteTypeField() !== field) throw new Error(this.translate("tagAssignment.changed"));
      return unlinkTagAssignment(frontmatter, tag, field, this.translate("tagDrop.invalid"));
    }, current,
      /** Evaluate after prior accepted edits; uncertain/inline-only data remains inspection-only. */ frontmatter => hasYamlTagMembership(frontmatter, tag) || noteTypeSelection(frontmatter, field).supported && noteTypeSelection(frontmatter, field).value?.toLocaleLowerCase() === tag.toLocaleLowerCase(), new Set(["tags", field]));
  }

  /** Serialize exact saved observations; failures do not poison later actions or grant stale write authority. */
  private editTag(file: TFile, mutate: (frontmatter: Record<string, unknown>) => boolean, current: () => boolean = /** Drop actions retain plugin ownership after leaving their source surface. */ () => true,
    needed?: (frontmatter: Record<string, unknown>) => boolean, fields: ReadonlySet<string> = new Set(["tags"])): Promise<boolean> {
    const path = file.path;
    const next = (this.tagQueues.get(file) ?? Promise.resolve()).then(/** Unsubmitted queued mutations require this exact physical incarnation and current invocation. */ async () => {
      if (this.disposed || !current() || file.path !== path || this.app.vault.getFileByPath(path) !== file) return false;
      if (needed && !needed(this.app.metadataCache.getFileCache(file)?.frontmatter ?? {})) return false;
      let changed = false;
      await this.write(file, new Set([...fields].map(normalizeFieldName)), /** Recheck invocation authority inside FileManager's asynchronous read-modify-write callback. */ frontmatter => {
        if (this.disposed || !current() || file.path !== path || this.app.vault.getFileByPath(path) !== file) throw new Error(this.translate("addRelated.endpointChanged"));
        changed = mutate(frontmatter);
      });
      return changed;
    });
    this.tagQueues.set(file, next.then(/** Keep the serialization tail independent of the operation's result. */ () => {}, /** A failed native write leaves future explicit attempts available. */ () => {}));
    return next;
  }

  /** Close owned prompts and prevent queued, unaccepted writes after unload. Accepted writes retain native ownership. */
  dispose(): void { this.disposed = true; for (const dialog of this.dialogs) dialog.close(); this.dialogs.clear(); }
}
