/**
 * Per-document Obsidian file binding, native-editor handoff and guarded writes
 * for Elastic Canvas. It compares exact bytes and native file identity before
 * replacing user data, and never opens or changes a native editor itself.
 */
import {assertVaultContentWritable} from "./vaultContentPolicy";
import {normalizePath, type App, type EventRef, type TFile, type TFolder, type Vault} from "obsidian";
import {
  decodeElasticCanvas, encodeElasticCanvasWithPlacement,
  type ElasticCanvasDecoded, type ElasticCanvasDocument,
} from "../../core/plex/views/elastic/canvasCodec";
import {validElasticFolder} from "../../core/plex/views/elastic/configuration";
import {validImportSegment} from "./externalFileImport";

export type ElasticCanvasFileChange =
  | {readonly kind: "modify" | "delete" | "native-open" | "native-closed" | "writer"; readonly file: TFile}
  | {readonly kind: "rename"; readonly file: TFile; readonly oldPath: string}
  | {readonly kind: "read-failed"; readonly file: TFile; readonly error: Error};

export type ElasticCanvasSave =
  | {
    readonly kind: "saved" | "unchanged";
    readonly file: TFile;
    readonly loaded: ElasticCanvasDecoded;
    readonly adjustedCards: number;
    readonly overlappingCards: number;
  }
  | {readonly kind: "locked" | "conflict" | "missing" | "read-only" | "failed"; readonly error?: Error};

export type ElasticCanvasFileCheck = "current" | "changed" | "locked" | "missing";

/** Vault identity keeps plugin leaves from adopting a simultaneous writer for the same document. */
const attached = new WeakMap<Vault, Set<ElasticCanvasFileSession>>();
const compareFailed = new Error("Elastic Canvas file changed");
const nativeLocked = new Error("Elastic Canvas has a native writer");
const invalidated = new Error("Elastic Canvas file binding retired");

/** Vault filenames must remain portable and may never resolve outside the selected folder. */
function validSegment(value: string): boolean {
  return value.length <= 180 && validImportSegment(value) && !value.includes(String.fromCharCode(127));
}
/** Normalize only explicit vault-relative syntax, retaining exact configured folder names. */
export function elasticCanvasFolderPath(value: string): string | null {
  const clean = value.trim();
  if (clean === "/") return "/";
  if (!validElasticFolder(clean)) return null;
  const segments = clean.split("/");
  if (!segments.every(validSegment) || segments[0].startsWith(".")) return null;
  const normalized = segments.map(segment => normalizePath(segment));
  return normalized.every(validSegment) ? normalized.join("/") : null;
}

/** Validate a literal Canvas filename and strip an optional extension once. */
export function elasticCanvasFileName(value: string): string | null {
  const name = value.trim().replace(/[.]canvas$/iu, "");
  if (!validSegment(name)) return null;
  const normalized = normalizePath(name);
  return validSegment(normalized) ? normalized : null;
}

/** Do not pass an untyped thrown value through a public host result. */
function asError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

/** Include deferred tabs and popouts via the public workspace-state boundary. */
export function isNativeElasticCanvasOpen(app: App, file: TFile): boolean {
  let open = false;
  const path = file.path;
  app.workspace.iterateAllLeaves(leaf => {
    if (open) return;
    const state = leaf.getViewState();
    open = state.type === "canvas" && state.state?.file === path;
  });
  return open;
}

/** Own a single displayed document, its current file baseline and its workspace subscriptions. */
export class ElasticCanvasFileSession {
  private bound?: TFile;
  private baseline?: ElasticCanvasDecoded;
  private activeWriter = false;
  private ended = false;
  private busy = false;
  private nativeWasOpen = false;
  private closedNeedsCheck = false;
  private outstandingModify = false;
  private externalTimer?: number;
  private readRevision = 0;
  private hasConflict = false;
  private readonly vaultEvents: EventRef[];
  private readonly workspaceEvent: EventRef;

  /** Install native subscriptions once for the owning K-Plex document session. */
  constructor(private readonly app: App, private readonly listener?: (change: ElasticCanvasFileChange) => void) {
    const {vault, workspace} = app;
    this.vaultEvents = [
      vault.on("modify", file => {
        if (file !== this.bound) return;
        this.queueModified();
      }),
      vault.on("rename", (file, oldPath) => {
        if (file !== this.bound) return;
        this.readRevision++;
        this.syncNativeState();
        this.emit({kind: "rename", file: this.bound, oldPath});
        this.queueModified();
      }),
      vault.on("delete", file => {
        if (file !== this.bound) return;
        this.readRevision++;
        this.hasConflict = true;
        this.releaseWriter();
        this.emit({kind: "delete", file: this.bound});
      }),
    ];
    this.workspaceEvent = workspace.on("layout-change", () => this.syncNativeState());
  }

  /** Return the captured file, even if it has since been deleted and can only be saved as a copy. */
  get file(): TFile | undefined { return this.bound; }

  /** Read the exact last admitted file baseline, independent of the current draft. */
  get loaded(): ElasticCanvasDecoded | undefined { return this.baseline; }

  /** A duplicate binding or ordinary native import can be inspected and saved as a new document. */
  get readOnly(): boolean {
    return Boolean(this.bound && (!this.activeWriter || this.baseline?.source !== "elastic"));
  }

  /** Read current native leaf state immediately for guards on edits and writes. */
  get nativeOpen(): boolean {
    return Boolean(this.bound && this.isCurrent(this.bound) && isNativeElasticCanvasOpen(this.app, this.bound));
  }

  /** After the closing layout event, a new byte proof is still required. */
  get needsNativeRefresh(): boolean { return this.closedNeedsCheck; }

  /** Report a detected external revision or deletion without adopting it into a dirty graph. */
  get conflict(): boolean { return this.hasConflict; }

  /** A duplicated Canvas UUID is never granted a second editing lease in the same vault. */
  get duplicateDocument(): boolean {
    if (!this.baseline?.document.id || !this.bound) return false;
    return [...this.registrations()].some(session =>
      session !== this && session.bound !== this.bound && session.isCurrent(session.bound)
      && session.baseline?.document.id === this.baseline?.document.id);
  }

  /** Read and adopt one exact native file. An unsuccessful read leaves the current binding intact. */
  async open(file: TFile): Promise<ElasticCanvasDecoded> {
    this.begin();
    try {
      const path = file.path;
      if (!this.isCurrent(file, path)) throw invalidated;
      const bytes = await this.app.vault.read(file);
      if (!this.isCurrent(file, path)) throw invalidated;
      const loaded = decodeElasticCanvas(bytes);
      this.bind(file, loaded);
      return loaded;
    } finally {
      this.finish();
    }
  }

  /** Reload after user-approved discard or for a clean document only. */
  reload(): Promise<ElasticCanvasDecoded> {
    if (!this.bound) return Promise.reject(invalidated);
    return this.open(this.bound);
  }

  /** Release write authority during an explicit native handoff, retaining the current recovery base. */
  releaseWriter(): void {
    if (!this.activeWriter) return;
    this.activeWriter = false;
    this.notifyWriters();
  }

  /** Reacquire a writer lease after rereading the file and resolving any conflict. */
  refreshWriter(): boolean {
    if (this.ended || !this.isCurrent(this.bound) || !this.bound || this.baseline?.source !== "elastic") return false;
    if (this.activeWriter) return true;
    const id = this.baseline.document.id;
    const anotherWriter = [...this.registrations()].some(session =>
      session !== this && session.activeWriter
      && (session.bound === this.bound || session.baseline?.document.id === id));
    if (anotherWriter) return false;
    this.activeWriter = true;
    this.notifyWriters();
    return true;
  }

  /** Recheck a closed native file without replacing a dirty draft or its comparison base. */
  async recheckAfterNativeClose(): Promise<ElasticCanvasFileCheck> {
    const file = this.bound;
    const baseline = this.baseline;
    if (!file || !baseline || !this.isCurrent(file)) return "missing";
    if (this.nativeOpen) return "locked";
    const path = file.path;
    const bytes = await this.app.vault.read(file);
    if (!this.isCurrent(file, path) || this.bound !== file || this.baseline !== baseline) return "missing";
    if (this.nativeOpen) return "locked";
    this.closedNeedsCheck = false;
    this.hasConflict = bytes !== baseline.bytes;
    return this.hasConflict ? "changed" : "current";
  }

  /** Save a captured revision by exact-byte compare-and-swap without overwriting a detected conflict. */
  async save(document: ElasticCanvasDocument, allowParallelNative = false, tightenTextLinks = false): Promise<ElasticCanvasSave> {
    const file = this.bound;
    const baseline = this.baseline;
    if (!file || !baseline || !this.isCurrent(file)) return {kind: "missing"};
    if (this.readOnly) return {kind: "read-only"};
    if (this.nativeOpen && !allowParallelNative) return {kind: "locked"};
    if (this.busy) return {kind: "failed", error: new Error("Elastic Canvas file operation is active")};
    const path = file.path;
    this.begin();
    try {
      this.syncNativeState();
      if (this.closedNeedsCheck) {
        const check = await this.recheckAfterNativeClose();
        if (check === "changed") return {kind: "conflict"};
        if (check !== "current") return {kind: check};
      }
      if (document.id !== baseline.document.id) return {kind: "conflict"};
      const encoded = encodeElasticCanvasWithPlacement(document, baseline, tightenTextLinks);
      const next = encoded.bytes;

      /** Revalidate after file-lock acquisition immediately before returning bytes to the writer. */
      const guard = (): void => {
        if (!this.isCurrent(file, path) || this.bound !== file || this.baseline !== baseline || !this.activeWriter) {
          throw invalidated;
        }
        if (!allowParallelNative && this.nativeOpen) throw nativeLocked;
      };

      guard();
      if (next === baseline.bytes) {
        const current = await this.app.vault.read(file);
        guard();
        if (current !== baseline.bytes) throw compareFailed;
      } else {
        assertVaultContentWritable(this.app);
        const written = await this.app.vault.process(file, current => {
          assertVaultContentWritable(this.app);
          guard();
          if (current !== baseline.bytes) throw compareFailed;
          return next;
        });
        if (written !== next) throw compareFailed;
      }
      if (!this.isCurrent(file, path) || this.bound !== file || this.baseline !== baseline) throw invalidated;
      const updated = next === baseline.bytes ? baseline : decodeElasticCanvas(next);
      this.baseline = updated;
      this.closedNeedsCheck = false;
      this.hasConflict = false;
      return {
        kind: next === baseline.bytes ? "unchanged" : "saved",
        file, loaded: updated, adjustedCards: encoded.adjustedCards, overlappingCards: encoded.overlappingCards,
      };
    } catch (error) {
      if (error === compareFailed) {
        this.hasConflict = true;
        return {kind: "conflict"};
      }
      if (error === nativeLocked) return {kind: "locked"};
      if (error === invalidated) return {kind: "missing"};
      return {kind: "failed", error: asError(error)};
    } finally {
      this.finish();
    }
  }

  /** Make a distinct writable copy even if the original native tab is still open. */
  async saveAs(document: ElasticCanvasDocument, folderPath: string, requestedName: string, base = this.baseline): Promise<ElasticCanvasSave> {
    if (this.ended || this.busy) return {kind: "failed", error: invalidated};
    this.begin();
    try {
      const folder = elasticCanvasFolderPath(folderPath);
      if (!folder) throw new Error("Invalid Elastic Canvas folder");
      const name = elasticCanvasFileName(requestedName);
      if (!name) throw new Error("Invalid Elastic Canvas file name");
      const next = {...document, id: window.crypto.randomUUID()};
      const encoded = encodeElasticCanvasWithPlacement(next, base);
      const loaded = decodeElasticCanvas(encoded.bytes);
      const parent = await this.ensureFolder(folder);
      const path = await this.createUnique(parent, name, encoded.bytes);
      if (!this.isCurrent(path)) throw invalidated;
      this.bind(path, loaded);
      return {
        kind: "saved", file: path, loaded,
        adjustedCards: encoded.adjustedCards, overlappingCards: encoded.overlappingCards,
      };
    } catch (error) {
      return {kind: "failed", error: asError(error)};
    } finally {
      this.finish();
    }
  }

  /** Forget the selected file without disposing the canvas lifetime or durable recovery. */
  clear(): void {
    if (this.busy) throw new Error("Elastic Canvas file operation is active");
    this.readRevision++;
    this.releaseWriter();
    attached.get(this.app.vault)?.delete(this);
    this.bound = undefined;
    this.baseline = undefined;
    this.hasConflict = false;
    this.nativeWasOpen = false;
    this.closedNeedsCheck = false;
    this.outstandingModify = false;
  }
  /** Uphold the bound file lifetime when a workspace leaf and the plugin retire. */
  dispose(): void {
    if (this.ended) return;
    this.ended = true;
    this.readRevision++;
    if (this.externalTimer !== undefined) window.clearTimeout(this.externalTimer);
    this.externalTimer = undefined;
    this.outstandingModify = false;
    for (const ref of this.vaultEvents) this.app.vault.offref(ref);
    this.app.workspace.offref(this.workspaceEvent);
    this.releaseWriter();
    attached.get(this.app.vault)?.delete(this);
    this.bound = undefined;
    this.baseline = undefined;
  }

  /** Ensure that a current path denotes the originally captured TFile. */
  private isCurrent(file: TFile | undefined, path = file?.path): boolean {
    return Boolean(!this.ended && file && path && file.path === path && file.extension === "canvas"
      && this.app.vault.getFileByPath(path) === file);
  }

  /** Serialize native file operations in one owning canvas. */
  private begin(): void {
    if (this.ended || this.busy) throw invalidated;
    this.busy = true;
    this.readRevision++;
  }

  /** Process independent modification events missed while saving. */
  private finish(): void {
    this.busy = false;
    if (this.outstandingModify) this.queueModified();
  }

  /** Replace the bound native identity only after a fully admitted read or successful creation. */
  private bind(file: TFile, loaded: ElasticCanvasDecoded): void {
    const heldWriter = this.activeWriter;
    const keepWriter = heldWriter && this.bound === file && this.baseline?.document.id === loaded.document.id;
    this.activeWriter = keepWriter;
    this.bound = file;
    this.baseline = loaded;
    this.hasConflict = false;
    this.nativeWasOpen = false;
    this.closedNeedsCheck = false;
    this.registrations().add(this);
    if (!this.refreshWriter() && heldWriter) this.notifyWriters();
    this.syncNativeState();
  }
  /** Obtain the per-vault set of active bound sessions. */
  private registrations(): Set<ElasticCanvasFileSession> {
    const {vault} = this.app;
    let active = attached.get(vault);
    if (!active) {
      active = new Set();
      attached.set(vault, active);
    }
    return active;
  }

  /** Notify all mounted owners because collision status can affect duplicate tabs. */
  private notifyWriters(): void {
    for (const session of this.registrations()) {
      if (session.bound) session.emit({kind: "writer", file: session.bound});
    }
  }

  /** Forward an event only while this captured host lifetime remains available. */
  private emit(change: ElasticCanvasFileChange): void {
    if (!this.ended) this.listener?.(change);
  }

  /** Publish actual native open and close transitions, with a pending close recheck. */
  private syncNativeState(): void {
    const file = this.bound;
    if (!file || this.ended) return;
    const current = this.nativeOpen;
    if (current === this.nativeWasOpen) return;
    this.nativeWasOpen = current;
    this.closedNeedsCheck = !current;
    this.emit({kind: current ? "native-open" : "native-closed", file});
  }

  /** Coalesce native modification bursts without rereading on pointer movement. */
  private queueModified(): void {
    this.outstandingModify = true;
    if (this.ended || this.busy || this.externalTimer !== undefined) return;
    this.externalTimer = window.setTimeout(() => {
      this.externalTimer = undefined;
      if (this.ended || this.busy) return;
      this.outstandingModify = false;
      void this.inspectModified();
    }, 75);
  }

  /** Compare exact bytes after a modify event and leave any dirty draft intact. */
  private async inspectModified(): Promise<void> {
    const file = this.bound;
    const baseline = this.baseline;
    const revision = ++this.readRevision;
    if (!file || !baseline || !this.isCurrent(file)) return;
    const path = file.path;
    try {
      const bytes = await this.app.vault.read(file);
      if (!this.isCurrent(file, path) || this.readRevision !== revision || this.baseline !== baseline) return;
      if (bytes === baseline.bytes) return;
      this.hasConflict = true;
      this.emit({kind: "modify", file});
    } catch (error) {
      if (this.isCurrent(file, path) && this.readRevision === revision) {
        this.emit({kind: "read-failed", file, error: asError(error)});
      }
    }
  }

  /** Create missing selected paths on explicit Save As with exact native identities. */
  private async ensureFolder(path: string): Promise<TFolder> {
    const {vault} = this.app;
    let parent = vault.getRoot();
    if (path === "/") return parent;
    let currentPath = "";
    for (const segment of path.split("/")) {
      if (this.ended || (parent.path !== "/" && vault.getFolderByPath(parent.path) !== parent)) throw invalidated;
      currentPath = currentPath ? currentPath + "/" + segment : segment;
      if (vault.getFileByPath(currentPath)) throw new Error("Elastic Canvas folder path is occupied");
      const existing = vault.getFolderByPath(currentPath);
      if (existing) {
        parent = existing;
        continue;
      }
      try {
        assertVaultContentWritable(this.app);
        parent = await vault.createFolder(currentPath);
      } catch (error) {
        const createdConcurrently = vault.getFolderByPath(currentPath);
        if (!createdConcurrently) throw asError(error);
        parent = createdConcurrently;
      }
      if (this.ended || parent.path !== currentPath || vault.getFolderByPath(currentPath) !== parent) throw invalidated;
    }
    return parent;
  }

  /** Try unique names without overwriting an existing file or folder, including creation races. */
  private async createUnique(folder: TFolder, name: string, bytes: string): Promise<TFile> {
    const {vault} = this.app;
    const folderPath = folder.path;
    for (let suffix = 1; suffix <= 1024; suffix++) {
      if (this.ended || folder.path !== folderPath
        || (folderPath !== "/" && vault.getFolderByPath(folderPath) !== folder)) throw invalidated;
      const basename = suffix === 1 ? name : name + " " + suffix;
      const path = (folderPath === "/" ? "" : folderPath + "/") + basename + ".canvas";
      if (vault.getFileByPath(path) || vault.getFolderByPath(path)) continue;
      try {
        assertVaultContentWritable(this.app);
      const created = await vault.create(path, bytes);
        if (created.path !== path) throw invalidated;
        return created;
      } catch (error) {
        if (!vault.getFileByPath(path) && !vault.getFolderByPath(path)) throw asError(error);
      }
    }
    throw new Error("Elastic Canvas could not find a unique file name");
  }
}
