/** The mounted Elastic view owns one exploration, native file lease and vault-local recovery. */
import {Notice, type TFile, type WorkspaceLeaf} from "obsidian";
import {LinkDirection, type Role} from "../../../core/graph/relations";
import type KplexPlugin from "../../../main";
import {nodeId, type NodeId} from "../../../core/graph/model";
import type {GraphPage} from "../../../types";
import type {PhysicalPort, ViewPoint, ViewRect} from "../../../core/plex/views/contracts";
import {readViewConfiguration} from "../../../core/plex/views/configuration";
import {configuredElasticFolder, ELASTIC_DEFAULT_FOLDER, ELASTIC_VIEW_ID} from "../../../core/plex/views/elastic/configuration";
import {elasticViewDefinition, type ElasticFrontierStatus, type ElasticProjectionInput} from "../../../core/plex/views/elastic/definition";
import {decodeElasticCanvas, encodeElasticCanvas, ELASTIC_CANVAS_LIMITS, type ElasticCanvasDecoded, type ElasticCanvasCard} from "../../../core/plex/views/elastic/canvasCodec";
import {createElasticDocument, elasticMemberByNodeId, elasticFrontier, elasticRoleFrontier, elasticVisibleMembers,
  elasticSpatialIndex, setElasticFrontierOpen, revealElasticMember, addElasticSeed, expandElasticFrontier, removeElasticMember,
  moveElasticMembers, planElasticMovement, planElasticSelectionMovement, elasticMovementPositions, setElasticAnchor, addElasticLocalEdge, nearestElasticSurvivor,
  admitElasticGateTarget, ELASTIC_RELATION_ROLES, ELASTIC_LIMITS, type ElasticDocument, type ElasticRole,
  type ElasticMember, type ElasticExpansionPage, type ElasticMeasurements, type ElasticMovementConnections, type ElasticMovementDepth,
  removeElasticLocalEdge, setElasticEdgeSuppressed, remapElasticNode, addElasticTextCard, editElasticTextCard, promoteElasticTextCard, updateElasticTextCardLayout}
  from "../../../core/plex/views/elastic/document";
import {PlexHierarchyDemand} from "../../../application/PlexHierarchyDemand";
import {elasticCanvasFolderPath, ElasticCanvasFileSession, type ElasticCanvasFileChange, type ElasticCanvasSave} from "../../../adapters/obsidian/elasticCanvasFiles";
import {ElasticCanvasDraftStore} from "../../../adapters/obsidian/elasticCanvasDrafts";
import {plexViewRead} from "../prepareScene";
import {elasticReference, elasticWebPage, readElasticDocument, writeElasticDocument} from "./documentBinding";
import {ElasticChoiceModal, ElasticFilenameModal, type ElasticSaveDestination} from "./modals";
import type {PlexSpatialMove} from "./graphPort";
import {elasticNeighbourCandidates} from "./frontier";
import type {ElasticWorkspaceIntent} from "../../../core/plex/views/elastic/workspaceIntent";

type EditChoice = "lock" | "allow";
type CardBinding = NonNullable<ReturnType<typeof elasticReference>>;
type PendingExpansion = {role?: ElasticRole; path: NodeId; accepts?: (page: GraphPage) => boolean; timer?: number};
const FRONTIER_PREVIEW_SOURCES = 96;
const FRONTIER_PREVIEW_ROWS = 4_096;
const FRONTIER_CLICK_ROWS = ELASTIC_LIMITS.supportLinks + ELASTIC_LIMITS.expansionBatch;

/** Run stable document mutations only through this owner; render and hover do not write data. */
export class ElasticWorkspaceSession {
  private model = createElasticDocument();
  private entries = new Map<NodeId, CardBinding>();
  private records = new Map<string, ElasticCanvasCard>();
  private history: ElasticDocument[] = [];
  private measures: ElasticMeasurements | undefined;
  private baseline?: ElasticCanvasDecoded;
  private recoveryKey?: string;
  private missingPath?: string;
  private documentId: string = window.crypto.randomUUID();
  private revision = 0;
  private readonly subscribers = new Set<() => void>();
  private readonly pending = new Map<string, PendingExpansion>();
  private readonly frontierStatus = new Map<string, ElasticFrontierStatus>();
  private readonly requested = new Set<string>();
  private readonly sourceDemand: PlexHierarchyDemand;
  private readonly drafts: ElasticCanvasDraftStore;
  private readonly files: ElasticCanvasFileSession;
  private readonly modals = new Set<{close(): void}>();
  private releaseIndex?: () => void;
  private releaseReferents?: () => void;
  private saveDraftTimer?: number;
  private autosaveTimer?: number;
  private movementPending = false;
  private draftWork: Promise<void> = Promise.resolve();
  private overlap?: EditChoice;
  private overlapPrompted = false;
  private pendingNativeHandoff = false;
  private checkingFile = false;
  private checkAgain = false;
  private recoveryFailed = false;
  private active = false;
  private disposed = false;
  private restoreStarted = false;
  private needsSave = false;
  private showingConflict = false;
  private inFlight = false;
  private savingInPlace = false;
  private passivePending?: TFile;
  private workspaceAttention?: string;
  private viewCenter: ViewPoint = {x: 0, y: 0};
  private pendingAttention?: string;
  private textEditor?: string;
  private textUndoStarted = false;

  /** The session retains its state across selection changes and React popout remounts. */
  constructor(private readonly plugin: KplexPlugin, readonly leaf: WorkspaceLeaf, private readonly persist: () => void,
    private readonly editMode?: import("../../../application/CanvasEditMode").CanvasEditMode) {
    this.drafts = new ElasticCanvasDraftStore(plugin.app);
    this.files = new ElasticCanvasFileSession(plugin.app, change => this.fileChanged(change));
    this.sourceDemand = new PlexHierarchyDemand(path => plugin.index.acquireSemanticDemand(path), 16);
  }

  /** React snapshots are numeric and stable; all mutable effects stay behind the owning adapter. */
  getSnapshot = (): number => this.revision;

  /** A React/window remount replaces a listener without abandoning the underlying document. */
  subscribe = (listener: () => void): (() => void) => {
    this.subscribers.add(listener);
    return () => this.subscribers.delete(listener);
  };

  /** Publish once per committed operation, never from drag motion. */
  private notify(): void {
    if (this.disposed) return;
    this.revision++;
    for (const listener of this.subscribers) listener();
  }

  /** Transient document key for retiring captured geometry and pointer state. */
  get key(): string {return this.documentId;}
  /** The current membership or manual layout differs from its durable baseline. */
  get dirty(): boolean {return this.needsSave;}
  /** File operations serialize on the owning session. */
  get busy(): boolean {return this.inFlight;}
  /** An ordinary native document can be empty, and still owns the file session. */
  get hasDocument(): boolean {return this.model.members.size > 0 || this.baseline !== undefined;}
  /** Undo contains committed user edits in this invocation. */
  get hasUndo(): boolean {return this.history.length > 0;}
  /** Capture the exact native file, including for rename/delete handling. */
  get file(): TFile | undefined {return this.files.file;}
  /** Query current workspace state, including hidden and deferred native editors. */
  get nativeOpen(): boolean {return this.files.nativeOpen;}
  /** Separate a detected file conflict from the user's in-memory draft. */
  get conflict(): boolean {return this.showingConflict || this.files.conflict;}
  /** Adopting an ordinary native document creates a separately saveable draft. */
  get readOnly(): boolean {return this.baseline?.source === "elastic" && this.files.readOnly;}
  /** Hold passive follow intent until the user explicitly adds the file. */
  get pendingFollow(): TFile | undefined {return this.passivePending;}
  /** Preserve unavailable, duplicate and unsupported native cards with a visible status. */
  get hasUnsupported(): boolean {
    const known = new Set<NodeId>();
    for (const member of this.model.members.values()) {
      if (member.nodeId === null) {
        if (!member.annotation && !member.textCard) return true;
        continue;
      }
      if (known.has(member.nodeId)) return true;
      known.add(member.nodeId);
    }
    return false;
  }

  /** Use only existing declarative settings and current effective values. */
  private config(): Readonly<Record<string, unknown>> {
    const config = readViewConfiguration(elasticViewDefinition, this.plugin.settings.canvasViewSettings);
    return config.status === "available" ? config.values : {};
  }

  /** Use only explicit valid destinations. The default remains a suggestion until the first save. */
  private configuredFolder(): string | undefined {
    const folder = configuredElasticFolder(this.plugin.settings.canvasViewSettings);
    return folder === undefined ? undefined : elasticCanvasFolderPath(folder) ?? undefined;
  }

  /** Scope the saved-canvas picker to the chosen folder or the proposed initial destination. */
  get folder(): string {return this.configuredFolder() ?? ELASTIC_DEFAULT_FOLDER;}

  /** Relationship gates remain available on selected nodes when the permanent option is off. */
  get alwaysShowGates(): boolean {return this.config().alwaysShowGates === true;}

  /** A remembered configuration choice supersedes this one overlap's response. */
  get allowsParallel(): boolean {
    const setting = this.config().parallelEditing;
    return setting === "allow" || setting === "ask" && this.overlap === "allow";
  }

  /** Block edit admissions immediately and continue through the fresh-byte closing check. */
  get locked(): boolean {
    return this.pendingNativeHandoff || this.checkingFile || this.files.needsNativeRefresh || this.nativeOpen && !this.allowsParallel;
  }

  /** Recheck present native editors and writer status synchronously at each mutation boundary. */
  isEditable = (): boolean => this.active && this.canWrite();

  /** A settled edit can save even after the user switches away from its view. */
  private canWrite(): boolean {return !this.inFlight && this.hasWriteAccess();}

  /** Keep native writer and overlap checks independent of snapshot write progress. */
  private hasWriteAccess(): boolean {return !this.disposed && !this.editMode?.getSnapshot() && !this.readOnly && !this.locked;}

  /** Reflect only the native file/draft key in Obsidian workspace state. */
  getIntent(): ElasticWorkspaceIntent {return {path: this.file?.path ?? this.missingPath, draft: this.recoveryKey};}
  get editingTextCard(): string | undefined {return this.textEditor;}
  /** An in-place save owns a settled snapshot. New editor input belongs to the next revision. */
  get textEditorWritable(): boolean {
    return this.active && this.textEditor !== undefined && (!this.inFlight || this.savingInPlace) && this.hasWriteAccess();
  }

  /** Activate shared source demand only for this displayed Elastic view. */
  setActive(value: boolean): void {
    if (this.active === value || this.disposed) return;
    this.active = value;
    if (value) {
      this.releaseIndex = this.plugin.index.subscribe(() => this.completeExpansions());
      this.scheduleAutosave();
    }
    else {
      this.releaseIndex?.();
      this.releaseIndex = undefined;
      this.clearExpansionRequests();
    }
    this.syncDemand();
  }

  /** Reconcile exact native identity on rename; a new file at the previous path cannot take its place. */
  private observeReferents(): void {
    if (this.releaseReferents) return;
    const vault = this.plugin.app.vault;
    const rename = vault.on("rename", (file, oldPath) => {
      const current = this.entries.get(nodeId(oldPath));
      if (!current?.file || current.file !== file) return;
      const previous = nodeId(oldPath), next = nodeId(file.path);
      this.entries.set(next, current);
      this.replaceModel(remapElasticNode(this.model, previous, next), false);
    });
    this.releaseReferents = () => vault.offref(rename);
  }

  /** A loaded exact reference can render before source acquisition, with no relationship authority. */
  page = (identity: string): GraphPage | undefined => {
    const binding = this.entries.get(nodeId(identity));
    if (binding?.file && this.plugin.app.vault.getFileByPath(identity) !== binding.file) return undefined;
    const indexed = this.plugin.index.get(identity);
    if (indexed) return indexed;
    if (binding?.file) return this.plugin.index.getVaultSearchPage(identity, binding.file);
    // Occurrence editors and their geometry subscribe to page identity. Reuse the fallback
    // facade from the exact Canvas binding until a canonical indexed page takes over.
    const local = binding?.localPage;
    return local?.path === identity ? local : undefined;
  };

  /** Hydrate only this saved file or this native leaf's own recovery record. */
  async restore(intent: ElasticWorkspaceIntent): Promise<void> {
    if (this.restoreStarted || this.disposed) return;
    this.restoreStarted = true;
    if (!intent.path && !intent.draft) return;
    this.missingPath = intent.path;
    this.inFlight = true;
    this.notify();
    try {
      // Resolve recovery first so the comparison uses a fresh snapshot of the named file.
      this.recoveryKey = intent.draft;
      const recovery = intent.draft ? await this.drafts.read(intent.draft).then(
        draft => ({draft}), (error: unknown) => ({error})) : undefined;
      if (this.disposed) return;
      const file = intent.path && this.plugin.app.vault.getFileByPath(intent.path);
      let base: ElasticCanvasDecoded | undefined;
      if (file) {
        try {base = await this.files.open(file);}
        catch (error) {if (!intent.draft) throw error;}
      }
      if (this.disposed) return;
      if (base) this.adopt(base, this.files.file);
      else this.missingPath = intent.path;
      if (recovery) {
        if ("error" in recovery) throw recovery.error;
        const recovered = recovery.draft;
        if (!recovered) {
          this.recoveryKey = undefined;
          this.persist();
          return;
        }
        if (recovered.bytes === base?.bytes) {
          // A vault save can complete before IndexedDB and Obsidian retire the old pointer.
          // Exact equality proves all recovered content is already durable.
          this.retireRecovery();
          this.persist();
          return;
        }
        this.adopt(decodeElasticCanvas(recovered.bytes), undefined);
        this.baseline = recovered.baseBytes ? decodeElasticCanvas(recovered.baseBytes) : base;
        this.needsSave = true;
        this.showingConflict = Boolean(recovered.baseBytes && (!base || base.bytes !== recovered.baseBytes));
        this.missingPath = recovered.filePath ?? intent.path;
      }
    } catch (error) {this.report("elastic.openFailed", error);}
    finally {
      if (!this.disposed) {
        this.inFlight = false;
        this.scheduleAutosave();
        this.notify();
      }
    }
  }

  /** A first-entry seed is created once. Navigation never replaces the exploration. */
  seed(page: GraphPage): void {
    if (!this.hasDocument && !this.inFlight && this.active && this.restoreStarted && !this.missingPath) this.newDocument(page);
  }

  /** Change attention through the caller's existing editor/Sidecar/navigation preflight. */
  activate(page: GraphPage, passive: boolean): boolean {
    const canonical = nodeId(page.path), member = elasticMemberByNodeId(this.model, canonical);
    if (member) {
      if (!elasticVisibleMembers(this.model).has(member.id)) {
        if (!this.isEditable()) return false;
        this.replaceModel(revealElasticMember(this.model, member.id));
      }
      this.workspaceAttention = member.id;
      if (this.passivePending) {this.passivePending = undefined; this.notify();}
      return true;
    }
    if (passive || !this.isEditable()) return false;
    const next = this.ownPage(page);
    if (!next) return false;
    const result = addElasticSeed(this.model, next, this.viewCenter, this.measures);
    if (result === this.model) return false;
    this.workspaceAttention = elasticMemberByNodeId(result, canonical)?.id;
    this.passivePending = undefined;
    this.replaceModel(result);
    return true;
  }

  /** Hold a passive nonmember without requesting new source or changing attention. */
  offerFollow(file: TFile): boolean {
    if (elasticMemberByNodeId(this.model, nodeId(file.path))) return false;
    if (this.passivePending !== file) {this.passivePending = file; this.notify();}
    return true;
  }

  /** Use a restored document's preferred visible member as an ordinary navigation target. */
  takeAttention(): string | undefined {
    const next = this.pendingAttention;
    this.pendingAttention = undefined;
    return next;
  }

  /** Collect spatial input without persisting camera, focus or selected-only state. */
  projection = (bounds?: ViewRect, selected?: string, accepts?: (page: GraphPage) => boolean): ElasticProjectionInput => {
    if (bounds) this.viewCenter = {x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2};
    const document = this.model, budget = {sources: FRONTIER_PREVIEW_SOURCES, rows: FRONTIER_PREVIEW_ROWS};
    const retained = [selected, this.textEditor].filter((id): id is string => id !== undefined);
    return {document, viewport: bounds, retained, frontierStatus: this.frontierStatus,
      spatial: elasticSpatialIndex(document),
      hasMoreNeighbours: /** Report only known extra neighbors within this frame's finite published-read budget. */ id => {
        const source = document.members.get(id);
        if (document !== this.model || !source?.nodeId || budget.sources <= 0 || budget.rows <= 0
          || document.members.size >= ELASTIC_LIMITS.members) return false;
        budget.sources--;
        const page = this.plugin.index.get(source.nodeId);
        // A missing scope can still be explicitly explored. Its absence is no proof that an
        // already-open branch has more neighbors, so do not paint a speculative '+'.
        if (!page || !this.plugin.index.viewScopeCoverage(source.nodeId).prepared) return false;
        const matches = this.neighbourAcceptance(accepts);
        for (const role of ELASTIC_RELATION_ROLES) {
          if (budget.rows <= 0) break;
          const found = elasticNeighbourCandidates(document, source, role, this.plugin.index.neighbours(page, role), matches, 1, budget.rows);
          budget.rows -= found.examined;
          if (found.pages.length) return true;
        }
        return false;
      }};
  };

  /** Neighbors must meet current shared content visibility, including after a pending read settles. */
  private neighbourAcceptance(accepts?: (page: GraphPage) => boolean): (page: GraphPage) => boolean {
    return /** The optional canvas predicate adds its current Quick lens and named lens conditions. */ page =>
      this.plugin.index.isVisiblePage(page) && (accepts?.(page) ?? true);
  }

  /** Fit uses logical visible positions, including cards outside the mounted scene. */
  contentBounds = (): ViewRect | undefined => elasticSpatialIndex(this.model).bounds ?? undefined;

  /** Reuse already measured card footprints for future collision-aware placement. */
  setMeasurements(value: ElasticMeasurements): void {this.measures = value;}

  /** Resolve the exact stable card for node menu actions. */
  member(id: string): ElasticMember | undefined {return this.model.members.get(id);}

  /** Expose exact membership without enumerating the graph or authorizing a semantic write. */
  hasMember(identity: string): boolean {return Boolean(elasticMemberByNodeId(this.model, nodeId(identity)));}

  /** Identify visible targets for the shared native action picker. */
  visibleMembers(): readonly ElasticMember[] {
    return [...elasticVisibleMembers(this.model)].flatMap(id => {
      const member = this.model.members.get(id);
      return member?.nodeId ? [member] : [];
    });
  }

  /** Offer exact document occurrences to local connection actions without index lookups. */
  visibleConnectableMembers(): readonly ElasticMember[] {
    return [...elasticVisibleMembers(this.model)].flatMap(id => {
      const member = this.model.members.get(id);
      return member && (member.nodeId || member.textCard) ? [member] : [];
    });
  }

  /** Add a document-local Markdown note at the pointer or near the current camera. */
  addTextCard(point?: ViewPoint): void {
    if (!this.isEditable()) return;
    const id = window.crypto.randomUUID(), next = addElasticTextCard(this.model, id, point ?? this.viewCenter, this.measures, !!point);
    if (next === this.model) return;
    this.textEditor = id;
    this.textUndoStarted = false;
    this.replaceModel(next);
  }

  /** A canvas-only editor does not change note attention or the Sidecar. */
  editTextCard(id: string | undefined): void {
    if (id && (!this.isEditable() || !this.model.members.get(id)?.textCard) || id === this.textEditor) return;
    this.textEditor = id;
    this.textUndoStarted = false;
    const next = id ? updateElasticTextCardLayout(this.model, id, {folded: false}) : this.model;
    if (next !== this.model) this.replaceModel(next);
    else this.notify();
  }

  /** Folding retains the whole native Markdown source and expanded geometry. */
  foldTextCard(id: string, folded: boolean): void {
    if (!this.isEditable()) return;
    if (folded && this.textEditor === id) {this.textEditor = undefined; this.textUndoStarted = false;}
    this.replaceModel(updateElasticTextCardLayout(this.model, id, {folded}));
  }

  /** Text card dimensions are stored directly as native JSON Canvas integers. */
  get textCardMaximumSize(): number {return ELASTIC_CANVAS_LIMITS.dimension;}

  resizeTextCard(id: string, bounds: ViewRect): void {
    if (!this.isEditable() || bounds.width > this.textCardMaximumSize || bounds.height > this.textCardMaximumSize) return;
    this.replaceModel(updateElasticTextCardLayout(this.model, id, {width: bounds.width, height: bounds.height,
      position: {x: bounds.x, y: bounds.y}}));
  }

  /** Each editor turn owns one Undo entry; recovery and save use the latest accepted source. */
  changeTextCard(id: string, markdown: string): void {
    if (id !== this.textEditor || !this.textEditorWritable || markdown.length > ELASTIC_CANVAS_LIMITS.characters) return;
    const next = editElasticTextCard(this.model, id, markdown);
    if (next === this.model) return;
    this.replaceModel(next, !this.textUndoStarted);
    this.textUndoStarted = true;
  }

  /** Project only incident edges of the captured card. Pending local counterparts stay in the document. */
  textCardConnections(id: string) {
    return [...this.model.localEdges.values()].flatMap(edge => {
      const other = edge.from === id ? edge.to : edge.to === id ? edge.from : undefined;
      const member = other && this.model.members.get(other);
      return member ? [{edge, member, page: member.nodeId ? this.page(member.nodeId) : undefined}] : [];
    });
  }

  /** Keep the occurrence and remaining local edges after a successful native file write. */
  promoteTextCard(id: string, expected: ElasticMember, page: GraphPage, savedEdges: ReadonlySet<string>): boolean {
    if (!this.isEditable() || this.model.members.get(id) !== expected) return false;
    const candidate = this.ownPage(page);
    if (!candidate) return false;
    const next = promoteElasticTextCard(this.model, id, candidate.nodeId, savedEdges);
    if (next === this.model) return false;
    if (this.textEditor === id) {this.textEditor = undefined; this.textUndoStarted = false;}
    // The persistent file and YAML now own the promoted content. Canvas Undo cannot roll back those writes.
    this.history = [];
    this.replaceModel(next, false);
    return true;
  }

  /** Admit a typed native graph entity independent of derived ontology. */
  private ownPage(page: GraphPage): {id: string; nodeId: NodeId} | null {
    const binding = elasticReference(this.plugin.app, page, this.plugin.translator);
    if (!binding) return null;
    const id = nodeId(page.path);
    if (!this.entries.has(id)) this.entries.set(id, binding);
    return {id: window.crypto.randomUUID(), nodeId: id};
  }

  /** Commit the captured connected cards on release, after rechecking the document revision. */
  startMove = (id: string, depth: ElasticMovementDepth, connections?: ElasticMovementConnections,
    selected?: ReadonlySet<string>): PlexSpatialMove | null => {
    if (!this.isEditable()) return null;
    const captured = this.model, attenuation = this.config().attenuation;
    const plan = selected ? planElasticSelectionMovement(captured, id, selected)
      : planElasticMovement(captured, id, depth, typeof attenuation === "number" ? attenuation : 1, connections);
    if (!plan.length) return null;
    return {weights: new Map(plan.map(row => [row.id, row.weight])),
      commit: delta => {
        if (this.isEditable() && this.model === captured) this.replaceModel(moveElasticMembers(captured, elasticMovementPositions(plan, delta)));
      }};
  };

  /** A native drop adds an independent seed; a successful shared gate operation adds its discovered target. */
  admit = (page: GraphPage, point: ViewPoint, parent?: string, role?: Role): void => {
    if (!this.isEditable()) return;
    const incoming = this.ownPage(page);
    if (!incoming) return;
    const prior = elasticMemberByNodeId(this.model, incoming.nodeId);
    const next = prior ? revealElasticMember(this.model, prior.id)
      : parent && role && role !== "sibling" ? admitElasticGateTarget(this.model, parent, role, incoming, point)
        : addElasticSeed(this.model, incoming, point, this.measures, true);
    this.replaceModel(next);
  };

  /** A native web link can remain local to the document until a real relationship is authored. */
  admitUrl = (raw: string, point: ViewPoint): void => {
    const page = elasticWebPage(raw);
    if (page) this.admit(page, point);
  };

  /** A fold/removal may hide the center only after the caller accepts replacement navigation. */
  private async commitVisibility(next: ElasticDocument, before: ElasticDocument,
    accept: (path: string) => Promise<boolean>): Promise<void> {
    if (next === before) return;
    const attention = this.workspaceAttention;
    if (attention && !elasticVisibleMembers(next).has(attention)) {
      const survivor = nearestElasticSurvivor(before, next, attention);
      if (!survivor?.nodeId || !await accept(survivor.nodeId)) return;
    }
    if (this.isEditable() && this.model === before) this.replaceModel(next);
  }

  /** Fold through shared navigation preflight. Reopening retains saved positions. */
  async toggle(id: string, role: Role | undefined, accept: (path: string) => Promise<boolean>, loadMore = false,
    accepts?: (page: GraphPage) => boolean): Promise<void> {
    if (!this.isEditable() || role === "sibling") return;
    const before = this.model, member = before.members.get(id), frontier = elasticFrontier(before, id);
    if (!member?.nodeId) return;
    if (!loadMore && !role && frontier.active) {
      await this.commitVisibility(setElasticFrontierOpen(before, id, false), before, accept);
      return;
    }
    if (!loadMore && !role && frontier.roles.size && !frontier.active) {
      this.replaceModel(setElasticFrontierOpen(before, id, true));
      return;
    }
    this.expand(id, member.nodeId, role, accepts);
  }

  /** Observe the existing bounded source owner only for an explicitly requested frontier. */
  private expand(id: string, path: NodeId, role?: ElasticRole, accepts?: (page: GraphPage) => boolean): void {
    if (this.pending.has(id)) return;
    const scope = this.plugin.index.viewScopeCoverage(path), page = this.plugin.index.get(path);
    if (scope.prepared && page) {this.admitNeighbours(id, page, role, scope.complete, accepts); return;}
    if (this.pending.size >= 16) {
      this.frontierStatus.set(id, {status: "limited"}); this.notify(); return;
    }
    const pending: PendingExpansion = {path, role, accepts};
    this.pending.set(id, pending);
    this.requested.add(id);
    this.frontierStatus.set(id, {status: "loading"});
    pending.timer = window.setTimeout(/** Bound failed source preparation without retaining idle polling. */ () => {
      if (this.pending.get(id) !== pending) return;
      this.finishExpansion(id);
      this.requested.delete(id);
      this.frontierStatus.set(id, {status: "unavailable"});
      this.syncDemand();
      this.notify();
    }, 7_000);
    this.syncDemand();
    this.completeExpansions();
    this.notify();
  }

  /** Fill an explicit bounded batch from current matching rows, including eligible rows that
   * were before a saved offset under earlier filters. Existing supports retain their identity. */
  private admitNeighbours(id: string, page: GraphPage, role: ElasticRole | undefined, complete: boolean,
    accepts?: (page: GraphPage) => boolean): void {
    const source = this.model.members.get(id);
    if (!this.isEditable() || source?.nodeId !== page.path) return;
    const roles = role ? [role] : ELASTIC_RELATION_ROLES;
    const limit = Math.floor(ELASTIC_LIMITS.expansionBatch / roles.length), pages: ElasticExpansionPage[] = [];
    const matches = this.neighbourAcceptance(accepts);
    let budget = FRONTIER_CLICK_ROWS;
    for (const requested of roles) {
      const cursor = elasticRoleFrontier(this.model, id, requested).cursor;
      if (budget <= 0) break;
      const read = elasticNeighbourCandidates(this.model, source, requested, this.plugin.index.neighbours(page, requested), matches, limit, budget);
      budget -= read.examined;
      const candidates = read.pages.flatMap(/** Resolve native identity only for the accepted finite batch. */ neighbor => {
        const candidate = this.ownPage(neighbor);
        return candidate ? [candidate] : [];
      });
      pages.push({role: requested, candidates, cursor: Math.max(cursor, read.examined), complete: complete && read.exhausted});
    }
    this.frontierStatus.set(id, {status: complete ? "ready" : "partial"});
    const next = expandElasticFrontier(this.model, id, pages, this.measures);
    if (next !== this.model) this.replaceModel(next);
    else this.notify();
  }

  /** Consume only the still-current visible owner and stop its preparation timer. */
  private completeExpansions(): void {
    if (!this.isEditable()) return;
    for (const [id, request] of this.pending) {
      if (this.model.members.get(id)?.nodeId !== request.path || !elasticVisibleMembers(this.model).has(id)) {
        this.finishExpansion(id); continue;
      }
      const scope = this.plugin.index.viewScopeCoverage(request.path), page = this.plugin.index.get(request.path);
      if (!scope.prepared || !page) continue;
      this.finishExpansion(id);
      this.admitNeighbours(id, page, request.role, scope.complete, request.accepts);
    }
    this.syncDemand();
  }

  /** Release exactly the outstanding timer marker for one explicit frontier. */
  private finishExpansion(id: string): void {
    const pending = this.pending.get(id);
    if (pending?.timer !== undefined) window.clearTimeout(pending.timer);
    this.pending.delete(id);
  }

  /** Deselection and replacement cancel pending work even when no further publication arrives. */
  private clearExpansionRequests(): void {
    for (const id of this.pending.keys()) this.finishExpansion(id);
    this.requested.clear();
    this.frontierStatus.clear();
  }

  /** Retire collapsed or hidden scopes and preserve independent owners in the shared index. */
  private syncDemand(): void {
    const visible = elasticVisibleMembers(this.model), scopes: NodeId[] = [];
    for (const id of this.requested) {
      const path = this.model.members.get(id)?.nodeId;
      if (!this.active || !path || !visible.has(id) || !this.pending.has(id) && !elasticFrontier(this.model, id).active) {
        this.requested.delete(id);
        this.finishExpansion(id);
      } else if (this.pending.has(id) || !this.plugin.index.viewScopeCoverage(path).complete) scopes.push(path);
    }
    this.sourceDemand.synchronize(ELASTIC_VIEW_ID, nodeId(this.documentId), scopes);
  }

  /** Changes to movement anchoring preserve semantic membership and native files. */
  anchor(id: string, value: boolean): void {if (this.isEditable()) this.replaceModel(setElasticAnchor(this.model, id, value));}

  /** Remove a member only after protecting the current attention/editor host. */
  async remove(id: string, accept: (path: string) => Promise<boolean>): Promise<void> {
    if (!this.isEditable()) return;
    const before = this.model;
    await this.commitVisibility(removeElasticMember(before, id), before, accept);
  }

  /** Local edge creation never invokes the ontology writer. */
  connect(from: string, to: string, fromSide?: PhysicalPort, toSide?: PhysicalPort): void {
    if (this.isEditable()) this.replaceModel(addElasticLocalEdge(this.model, {id: window.crypto.randomUUID(), from, to,
      ...(fromSide ? {fromSide, direction: LinkDirection.TO} : {}), ...(toSide ? {toSide} : {})}));
  }

  /** Local removal and semantic projection suppression affect only the saved exploration. */
  removeConnection(id: string, local: boolean): void {
    if (this.isEditable()) this.replaceModel(local ? removeElasticLocalEdge(this.model, id) : setElasticEdgeSuppressed(this.model, id, true));
  }

  /** Undo one document commit after the same visibility guard as an explicit fold. */
  async undo(accept: (path: string) => Promise<boolean>): Promise<void> {
    const next = this.history.at(-1), before = this.model;
    if (!next || !this.isEditable()) return;
    const attention = this.workspaceAttention;
    if (attention && !elasticVisibleMembers(next).has(attention)) {
      const survivor = nearestElasticSurvivor(before, next, attention);
      if (!survivor?.nodeId || !await accept(survivor.nodeId)) return;
    }
    if (!this.isEditable() || this.model !== before) return;
    this.history.pop();
    this.replaceModel(next, false);
  }

  /** Publish one immutable document revision, queueing recovery only after a gesture commits. */
  private replaceModel(next: ElasticDocument, remember = true): void {
    if (this.disposed || next === this.model) return;
    if (remember) {
      this.history.push(this.model);
      if (this.history.length > 32) this.history.shift();
    }
    this.model = next;
    const openCard = this.textEditor ? next.members.get(this.textEditor)?.textCard : undefined;
    if (this.textEditor && (!openCard || openCard.folded)) {
      this.textEditor = undefined;
      this.textUndoStarted = false;
    }
    this.needsSave = true;
    this.queueDraft();
    this.syncDemand();
    this.notify();
  }

  /** Explicitly replace the current document after the caller's save/discard preflight. */
  newDocument(page: GraphPage): boolean {
    const binding = elasticReference(this.plugin.app, page, this.plugin.translator);
    if (!binding || this.disposed || this.inFlight) return false;
    this.restoreStarted = true;
    this.retireRecovery();
    this.files.clear();
    this.documentId = window.crypto.randomUUID();
    this.entries = new Map([[nodeId(page.path), binding]]);
    const seed = {id: window.crypto.randomUUID(), nodeId: nodeId(page.path), position: {x: 0, y: 0}};
    this.clearDocumentRuntime();
    this.model = createElasticDocument(seed);
    this.workspaceAttention = seed.id;
    this.pendingAttention = seed.nodeId;
    this.observeReferents();
    this.needsSave = true;
    this.queueDraft();
    this.notify();
    return true;
  }

  /** Replace the graph only after the native service has decoded the whole exact file. */
  async open(file: TFile): Promise<boolean> {
    if (this.inFlight || this.disposed || this.file === file && this.hasDocument) return this.file === file;
    this.inFlight = true;
    this.restoreStarted = true;
    this.notify();
    try {
      const loaded = await this.files.open(file);
      if (this.disposed) return false;
      this.retireRecovery();
      this.adopt(loaded, file);
      this.persist();
      return true;
    } catch (error) {this.report("elastic.openFailed", error); return false;}
    finally {this.inFlight = false; this.notify();}
  }

  /** Separate the decoded baseline from current camera, attention and gesture state. */
  private adopt(decoded: ElasticCanvasDecoded, file: TFile | undefined): void {
    const same = file && this.missingPath === file.path && this.baseline?.document.id === decoded.document.id;
    const currentId = this.workspaceAttention;
    const overlap = this.overlap, overlapPrompted = this.overlapPrompted, nativeHandoff = this.pendingNativeHandoff;
    const data = readElasticDocument(this.plugin.app, path => this.plugin.index.getVaultSearchPage(path), decoded);
    this.clearDocumentRuntime();
    if (same) {
      // An ordinary native autosave may refresh clean geometry in the middle of
      // an overlap prompt. The same open tab still owns that prompt and response.
      this.overlap = overlap;
      this.overlapPrompted = overlapPrompted;
      this.pendingNativeHandoff = nativeHandoff;
    }
    this.documentId = decoded.document.id || window.crypto.randomUUID();
    this.model = data.document;
    this.records = data.records;
    this.entries = data.byNode;
    this.baseline = decoded;
    this.missingPath = file?.path;
    const preferred = same && currentId ? currentId : decoded.document.attention;
    const visible = elasticVisibleMembers(this.model);
    const attention = (preferred && visible.has(preferred) ? this.model.members.get(preferred) : undefined)
      ?? this.visibleMembers()[0];
    this.workspaceAttention = attention?.id;
    this.pendingAttention = attention?.nodeId ?? undefined;
    this.observeReferents();
    this.syncDemand();
  }

  /** Reset only document-specific resources; native K-Plex leaf identity remains intact. */
  private clearDocumentRuntime(): void {
    this.clearExpansionRequests();
    this.cancelAutosave();
    this.history = [];
    this.records = new Map();
    this.baseline = undefined;
    this.missingPath = undefined;
    this.needsSave = false;
    this.showingConflict = false;
    this.overlap = undefined;
    this.overlapPrompted = false;
    this.pendingNativeHandoff = false;
    this.workspaceAttention = undefined;
    this.pendingAttention = undefined;
    this.passivePending = undefined;
    this.textEditor = undefined;
    this.textUndoStarted = false;
  }

  /** Preflight an explicit replacement or native handoff using the same draft prompt. */
  async prepareLeave(): Promise<boolean> {
    if (this.inFlight) return false;
    if (!this.dirty) return true;
    if (this.canAutosave()) return this.save();
    const before = this.model, t = this.plugin.translator;
    const modal = new ElasticChoiceModal(this.plugin.app, t, t("elastic.dirty"), t("elastic.saveBefore"), [
      {value: "discard", label: t("elastic.discard")},
      {value: "save", label: t("common.save"), primary: true},
    ] as const);
    const choice = await this.ask(modal);
    if (!choice || this.model !== before || this.disposed) return false;
    return choice.value === "save" ? await this.save() : true;
  }

  /** Dialog ownership stays with the invoking leaf. */
  private async ask<T>(modal: {close(): void; ask(): Promise<T>}): Promise<T> {
    this.modals.add(modal);
    try {return await modal.ask();}
    finally {this.modals.delete(modal);}
  }

  /** Capture all saved membership using the same bounded canonical read as the renderer. */
  private serialize() {
    return writeElasticDocument(this.model, this.documentId, this.records, this.entries, this.baseline,
      plexViewRead(this.plugin.index, () => !this.disposed, ELASTIC_LIMITS.scene), this.workspaceAttention);
  }

  /** Save As remains available for a separate copy during a lock or conflict. */
  async save(copy = false, tightenTextLinks = false): Promise<boolean> {
    const canEdit = this.editMode?.capture() ?? (() => true);
    if (!canEdit() || this.inFlight || this.disposed || !this.hasDocument) return false;
    const as = copy || !this.file || this.baseline?.source !== "elastic";
    if (!as && this.conflict) {await this.promptConflict(); return false;}
    if (!as && (this.locked || this.readOnly)) return false;
    if (!as && !this.dirty && !tightenTextLinks) return true;
    const before = this.model;
    const configuredFolder = as ? this.configuredFolder() : undefined;
    let destination: ElasticSaveDestination | null = null;
    if (as) {
      const seed = this.workspaceAttention && this.model.members.get(this.workspaceAttention)?.nodeId;
      const title = this.file?.basename ?? (seed ? this.page(seed)?.name : undefined) ?? this.plugin.translator("elastic.untitled");
      destination = await this.ask(new ElasticFilenameModal(this.plugin.app, this.plugin.translator, title,
        configuredFolder ?? ELASTIC_DEFAULT_FOLDER, configuredFolder === undefined));
      if (!destination || !canEdit() || this.disposed || before !== this.model || this.inFlight) return false;
    }
    this.inFlight = true;
    this.savingInPlace = !as;
    this.notify();
    let saved = false;
    try {
      const document = this.serialize();
      const result = destination ? await this.files.saveAs(document, destination.folder, destination.name, this.baseline, canEdit)
        : await this.files.save(document, tightenTextLinks ? false : this.allowsParallel, tightenTextLinks, canEdit);
      saved = this.finishSave(result, before);
      if (saved && destination && configuredFolder === undefined) await this.rememberFolder(destination.folder);
      return saved;
    } catch (error) {if (canEdit()) this.report("elastic.saveFailed", error); return false;}
    finally {
      this.inFlight = false;
      this.savingInPlace = false;
      if (saved && this.dirty) this.scheduleAutosave();
      this.notify();
    }
  }

  /** Commit the accepted first-save folder after the Canvas file is durable, preserving any
   * destination chosen in Settings or another tab while the save was in progress. */
  private async rememberFolder(folder: string): Promise<void> {
    if (this.configuredFolder() !== undefined) return;
    try {
      await this.plugin.updateCanvasViewConfiguration(ELASTIC_VIEW_ID, {field: "folder"}, {kind: "set", value: folder},
        undefined, () => this.configuredFolder() === undefined);
    } catch (error) {
      if (this.configuredFolder() === undefined) this.report("view.settingsSaveFailed", error);
    }
  }

  /** Clear recovery only after the exact durable commit succeeds. */
  private finishSave(result: ElasticCanvasSave, before: ElasticDocument): boolean {
    if (this.disposed) return false;
    if (result.kind !== "saved" && result.kind !== "unchanged") {
      if (result.kind === "conflict" || result.kind === "missing") this.showingConflict = true;
      else this.report(result.kind === "locked" ? "elastic.locked" : "elastic.saveFailed", "error" in result ? result.error : undefined);
      return false;
    }
    this.baseline = result.loaded;
    this.documentId = result.loaded.document.id;
    this.missingPath = result.file.path;
    this.records = new Map(result.loaded.document.cards.map(card => [card.id, card]));
    this.showingConflict = false;
    if (this.model === before) {
      if (result.adjustedCards) {
        const positions = new Map(result.loaded.document.cards.map(card => [card.id, {x: card.x, y: card.y}]));
        this.model = moveElasticMembers(this.model, positions);
        new Notice(this.plugin.translator("elastic.adjusted", {count: result.adjustedCards}));
      }
      this.needsSave = false;
      this.retireRecovery();
    } else this.queueDraft();
    this.persist();
    return true;
  }

  /** Reload asks for confirmed discard if a dirty recovery is present; a copy keeps both versions. */
  async promptConflict(): Promise<void> {
    const t = this.plugin.translator, before = this.model, file = this.file;
    const modal = new ElasticChoiceModal(this.plugin.app, t, t("elastic.view"), t("elastic.conflict"), [
      ...(file && this.plugin.app.vault.getFileByPath(file.path) === file ? [{value: "reload", label: t("elastic.reload")}] as const : []),
      {value: "copy", label: t("elastic.saveCopy"), primary: true},
    ] as const);
    const choice = await this.ask(modal);
    if (!choice || this.disposed || this.model !== before) return;
    if (choice.value === "copy") {await this.save(true); return;}
    if (file) await this.refreshExternal(true);
  }

  /** Existing layout adjustment is an explicit handoff and requires an exclusive write. */
  canTightenNativeTextLinks(): boolean {
    if (!this.file || this.baseline?.source !== "elastic" || (this.baseline.document.scale ?? 1) <= 1
      || this.busy || this.conflict || this.nativeOpen || !this.isEditable()) return false;
    for (const edge of this.model.localEdges.values()) {
      const from = this.model.members.get(edge.from), to = this.model.members.get(edge.to);
      const [text, peer] = from?.textCard ? [from, to] : [to, from];
      if (!text?.textCard || text.anchored || !peer?.nodeId) continue;
      const kind = this.entries.get(peer.nodeId)?.reference.kind;
      if (kind === "file" || kind === "link") return true;
    }
    return false;
  }

  /** Open the same saved standard file natively and release the local writer until native close. */
  async openNative(tightenTextLinks = false): Promise<void> {
    if (tightenTextLinks && (!this.canTightenNativeTextLinks() || !await this.save(false, true))) return;
    if (!this.file && !await this.save()) return;
    const file = this.file;
    if (!file || this.disposed) return;
    const wasDirty = this.dirty;
    if (!await this.prepareLeave() || this.disposed || this.file !== file || this.plugin.app.vault.getFileByPath(file.path) !== file) return;
    if (wasDirty && this.dirty) {
      await this.refreshExternal(true);
      if (this.dirty || this.file !== file || this.disposed) return;
    }
    this.pendingNativeHandoff = true;
    this.files.releaseWriter();
    this.notify();
    try {
      const workspace = this.plugin.app.workspace;
      const open = workspace.getLeavesOfType("canvas").find(leaf => leaf.getViewState().state?.file === file.path);
      if (open) await workspace.revealLeaf(open);
      else {
        const leaf = workspace.getLeaf("tab");
        await leaf.openFile(file, {active: true});
        await workspace.revealLeaf(leaf);
      }
    } catch (error) {this.report("elastic.openFailed", error);}
    finally {
      this.pendingNativeHandoff = false;
      if (this.nativeOpen && this.allowsParallel) this.files.refreshWriter();
      if (!this.files.nativeOpen) await this.refreshExternal(false);
      this.notify();
    }
  }

  /** The lock is effective before the user answers. Dismissal keeps the safe default for this overlap. */
  async promptNativeOverlap(): Promise<void> {
    if (!this.active || this.overlapPrompted || !this.nativeOpen || this.config().parallelEditing !== "ask" || this.disposed) return;
    this.overlapPrompted = true;
    const file = this.file, key = this.documentId, t = this.plugin.translator;
    const modal = new ElasticChoiceModal(this.plugin.app, t, t("elastic.parallel"), t("elastic.overlap"), [
      {value: "allow", label: t("elastic.allow")},
      {value: "lock", label: t("elastic.lock"), primary: true},
    ] as const, true);
    const choice = await this.ask(modal);
    if (this.disposed || this.file !== file || this.documentId !== key || !this.nativeOpen) return;
    this.overlap = choice?.value ?? "lock";
    if (this.overlap === "allow") this.files.refreshWriter();
    this.notify();
    if (choice?.remember) {
      try {await this.plugin.updateCanvasViewConfiguration(ELASTIC_VIEW_ID, {field: "parallelEditing"}, {kind: "set", value: choice.value});}
      catch (error) {this.report("view.settingsSaveFailed", error);}
    }
  }

  /** Native events never adopt external bytes over an in-memory draft. */
  private fileChanged(change: ElasticCanvasFileChange): void {
    if (this.disposed || change.file !== this.file) return;
    if (change.kind === "rename") {this.missingPath = change.file.path; this.persist();}
    if (change.kind === "delete") {this.showingConflict = true; if (this.dirty) this.queueDraft();}
    if (change.kind === "native-open" && this.allowsParallel) this.files.refreshWriter();
    if (change.kind === "native-closed") {
      this.overlap = undefined; this.overlapPrompted = false;
      void this.refreshExternal(false);
    }
    if ((change.kind === "modify" || change.kind === "rename") && !this.inFlight) {
      if (this.dirty) this.showingConflict = this.files.conflict;
      else void this.refreshExternal(false);
    }
    this.notify();
  }

  /** After native close, confirm fresh file bytes before restoring writer access. */
  private async refreshExternal(discard: boolean): Promise<void> {
    if (!this.file || this.disposed || this.inFlight) return;
    if (this.checkingFile) {this.checkAgain = true; return;}
    const file = this.file;
    this.checkingFile = true;
    this.notify();
    const before = this.model;
    try {
      if (discard || !this.dirty) {
        const loaded = await this.files.reload();
        if (this.file !== file || this.disposed || this.model !== before) return;
        if (discard) this.retireRecovery();
        this.adopt(loaded, file);
        this.persist();
      } else {
        const result = await this.files.recheckAfterNativeClose();
        if (this.file !== file || this.disposed) return;
        if (result === "changed" || result === "missing") this.showingConflict = true;
      }
      if (!this.nativeOpen && !this.files.needsNativeRefresh) this.files.refreshWriter();
    } catch (error) {this.report("elastic.openFailed", error);}
    finally {
      this.checkingFile = false;
      this.notify();
      if (this.checkAgain) {this.checkAgain = false; void this.refreshExternal(false);}
      else if (!this.nativeOpen) this.scheduleAutosave();
    }
  }

  /** Schedule a vault-local durable recovery write following a committed edit. */
  private queueDraft(): void {
    if (!this.recoveryKey) {
      this.recoveryKey = window.crypto.randomUUID();
      this.persist();
    }
    if (this.saveDraftTimer !== undefined) window.clearTimeout(this.saveDraftTimer);
    this.saveDraftTimer = window.setTimeout(/** Catch serialization and deferred store failures independently. */ () => {
      this.saveDraftTimer = undefined;
      try {this.writeDraft();} catch (error) {this.report("elastic.draftFailed", error);}
    }, 300);
    this.scheduleAutosave();
  }

  /** Pause a queued automatic write while a card gesture owns document geometry. */
  setMovementPending = (pending: boolean): void => {
    this.movementPending = pending;
    if (pending) this.cancelAutosave();
    else this.scheduleAutosave();
  };

  /** Automatic writes use the manual save guard and stay paused throughout any native overlap. */
  private scheduleAutosave(): void {
    this.cancelAutosave();
    if (!this.canAutosave()) return;
    this.autosaveTimer = window.setTimeout(/** Recheck the file lease and current settings after the edit settles. */ () => {
      this.autosaveTimer = undefined;
      if (this.canAutosave()) void this.save();
    }, 1200);
  }

  /** Only an owned, conflict-free named file can autosave. */
  private canAutosave(): boolean {
    return this.config().autosave === true && this.baseline?.source === "elastic" && !!this.file
      && this.dirty && !this.movementPending && this.canWrite() && !this.conflict && !this.nativeOpen && this.modals.size === 0;
  }

  /** Retire the pending file write when replacing or disposing of its document. */
  private cancelAutosave(): void {
    if (this.autosaveTimer !== undefined) window.clearTimeout(this.autosaveTimer);
    this.autosaveTimer = undefined;
  }

  /** Serialize writes and removals so a completed save cannot resurrect an older recovery. */
  private writeDraft(): void {
    const key = this.recoveryKey;
    if (!key || !this.dirty) return;
    const bytes = encodeElasticCanvas(this.serialize(), this.baseline), filePath = this.file?.path ?? this.missingPath, baseBytes = this.baseline?.bytes;
    this.draftWork = this.draftWork.then(() => this.drafts.write(key, {bytes,
      ...(filePath && baseBytes ? {filePath, baseBytes} : {})})).catch((error: unknown) => {
      if (!this.recoveryFailed) this.report("elastic.draftFailed", error);
      this.recoveryFailed = true;
    });
  }

  /** Remove a recovery record only after confirmed discard or successful save. */
  private retireRecovery(): void {
    this.cancelAutosave();
    if (this.saveDraftTimer !== undefined) window.clearTimeout(this.saveDraftTimer);
    this.saveDraftTimer = undefined;
    const key = this.recoveryKey;
    this.recoveryKey = undefined;
    if (key) this.draftWork = this.draftWork.then(() => this.drafts.remove(key)).catch(error => {this.report("elastic.draftFailed", error);});
  }

  /** Report user-facing errors only while their native surface is live. */
  private report(key: "elastic.openFailed" | "elastic.saveFailed" | "elastic.draftFailed" | "elastic.locked" | "view.settingsSaveFailed", error?: unknown): void {
    if (error) console.error("K-Plex Elastic Canvas operation failed", error);
    if (!this.disposed) new Notice(this.plugin.translator(key));
  }

  /** Preserve a final dirty revision on teardown, then release native leaves, timers and requests. */
  dispose(): void {
    if (this.disposed) return;
    this.cancelAutosave();
    if (this.saveDraftTimer !== undefined) {
      window.clearTimeout(this.saveDraftTimer);
      this.saveDraftTimer = undefined;
      try {this.writeDraft();} catch (error) {this.report("elastic.draftFailed", error);}
    }
    this.disposed = true;
    this.releaseIndex?.();
    this.releaseReferents?.();
    this.clearExpansionRequests();
    this.sourceDemand.dispose();
    this.files.dispose();
    for (const modal of this.modals) modal.close();
    this.subscribers.clear();
  }
}
