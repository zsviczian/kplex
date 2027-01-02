/**
 * Serializes K-Plex semantic snapshots and captures physical vault inventory for startup
 * reconciliation. Cached direction rows carry the canonical resolver policy marker; legacy rows
 * reuse their retained evidence through cooperative resolution. Optional row fields are sparse
 * because IndexedDB clones even undefined own properties. Readers accept both representations,
 * reuse exact page paths and create independent sparse runtime objects even for shared stored rows.
 * A startup observer may record folder identities during this same traversal. The observer
 * changes neither persisted fields nor the signature. Callers own storage and publication.
 */
import {canIndexPath} from "../adapters/obsidian/indexPathPolicy";
import {isDetachedVaultFile} from "../adapters/obsidian/vaultFileIdentity";
import { TFile, TFolder, type App } from "obsidian";
import { encodeIndexSettingsSignature } from "../core/graph/settingsPolicy";
import { RESOLVED_DIRECTION_POLICY_VERSION } from "../core/graph/relations";
import type { KplexSettings } from "../settings";
import { LinkDirection, RelationType, type GraphPage, type Relation } from "../types";
import { createGraphState, type GraphState } from "./GraphState";
import { resolveEvidenceStore, resolveEvidenceStoreCooperative } from "./RelationResolver";
import type { EvidenceProvenance, EvidenceRole, RelationEvidence } from "./RelationEvidence";

export const INDEX_SNAPSHOT_VERSION = 1;

export type PersistedRelation = {
  targetPath: string;
  direction: LinkDirection | null;
  isHidden: boolean;
  isParent: boolean;
  parentType?: RelationType;
  parentTypeDefinition?: string;
  isChild: boolean;
  childType?: RelationType;
  childTypeDefinition?: string;
  isLeftFriend: boolean;
  leftFriendType?: RelationType;
  leftFriendTypeDefinition?: string;
  isRightFriend: boolean;
  rightFriendType?: RelationType;
  rightFriendTypeDefinition?: string;
  isNextFriend: boolean;
  nextFriendType?: RelationType;
  nextFriendTypeDefinition?: string;
  isPreviousFriend: boolean;
  previousFriendType?: RelationType;
  previousFriendTypeDefinition?: string;
};

export type PersistedPage = {
  path: string;
  filePath: string | null;
  name: string;
  url: string | null;
  isFolder: boolean;
  isTag: boolean;
  mtime: number | null;
  aliases: string[];
  tags: string[];
  noteType: string | null;
  primaryStyleTag: string | null;
  styleTags: string[];
  maxLabelLength: number;
  /** Compact semantic fingerprint for edit no-op detection after a warm restore. Optional for old snapshots. */
  semanticSignature?: string;
  /** Cached resolved neighbours. Optional so v1/early IndexedDB snapshots still migrate cleanly. */
  relations?: PersistedRelation[];
  /** Resolver direction policy that produced the cached relations; absent in legacy snapshots. */
  resolvedDirectionPolicyVersion?: number;
};

export type PersistedEvidenceDeclaration = EvidenceProvenance & {
  sourcePath: string;
  targetPath: string;
  role: EvidenceRole;
  relationType: RelationType;
  direction: LinkDirection;
};

export type PersistedIndexSnapshot = {
  version: 1;
  createdAt: number;
  vaultSignature: string;
  settingsSignature: string;
  pages: PersistedPage[];
  evidence: PersistedEvidenceDeclaration[];
  discoveredFields: Array<[string, { name: string; count: number }]>;
};

/** Chunked v2 cache manifest. Chunk files are generation-scoped and the manifest is written last,
 * so a crash during persistence can never replace a previously valid cache with a half-written one. */
export type PersistedIndexManifestV2 = {
  version: 2;
  createdAt: number;
  generation: string;
  vaultSignature: string;
  settingsSignature: string;
  pageChunkCount: number;
  evidenceChunkCount: number;
  discoveredFields: Array<[string, { name: string; count: number }]>;
};

function hashText(hash: number, text: string): number {
  let next = hash >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    next ^= text.charCodeAt(i);
    next = Math.imul(next, 16777619) >>> 0;
  }
  return next;
}

/** Physical vault identity and file lookup captured together for startup reconciliation. */
export type VaultInventory = {
  signature: string;
  filesByPath: Map<string, TFile>;
  folderPaths: Set<string>;
};

type PreviousStamp = Readonly<{ file: TFile; mtime: number; size: number }>;
type SnapshotStamp = Readonly<{ signature: string; previousSignature?: string; physicalCount: number | null }>;

/** When saving a single physical edit, fork the running marker at that exact native file.
 * The old marker must still cover every other file and folder. Share sorting, traversal and
 * the entire unchanged prefix with the normal signature, without retaining another inventory. */
function scanVault(app: App, retainInventory: boolean, previous?: PreviousStamp,
  pages?: ReadonlyMap<string, GraphPage>, observeFolder?: (folder: TFolder) => void): VaultInventory & SnapshotStamp {
  let hash = 2166136261 >>> 0;
  let prior: number | undefined;
  let count = 0;
  let matches = true;
  const filesByPath = new Map<string, TFile>();
  const folderPaths = new Set<string>();
  const root = app.vault.getRoot();
  const stack: TFolder[] = [root];
  while (stack.length) {
    const folder = stack.pop()!;
    // Obsidian's real root reports "/" while some test/adapter roots report "". Folder graph
    // identity uses "folder:/" for both; retain that canonical inventory identity only here.
    if (retainInventory) folderPaths.add(folder === root ? "" : folder.path);
    observeFolder?.(folder);
    if (pages && matches) {
      const path = folder === root ? "folder:/" : `folder:${folder.path}`;
      const page = pages.get(path);
      matches = page?.path === path && page.isFolder && !page.transient;
    }
    const directory = `D\0${folder.path}\0`;
    hash = hashText(hash, directory);
    if (prior !== undefined) prior = hashText(prior, directory);
    count += 1;
    const children = [...folder.children].sort((a, b) => a.path.localeCompare(b.path));
    for (const child of children) {
      if (!canIndexPath(app, child.path)) continue;
      if (child instanceof TFolder) {
        stack.push(child);
        continue;
      }
      if (!(child instanceof TFile)) continue;
      if (retainInventory) filesByPath.set(child.path, child);
      if (pages && matches) {
        const page = pages.get(child.path);
        matches = page?.path === child.path && page.file === child && !page.transient;
      }
      const stamp = `F\0${child.path}\0${child.stat.mtime}\0${child.stat.size}\0`;
      if (child === previous?.file) prior = hashText(hash, `F\0${child.path}\0${previous.mtime}\0${previous.size}\0`);
      else if (prior !== undefined) prior = hashText(prior, stamp);
      hash = hashText(hash, stamp);
      count += 1;
    }
  }
  const marker = (value: number): string => `${count}:${value.toString(16).padStart(8, "0")}`;
  return { signature: marker(hash), filesByPath, folderPaths, physicalCount: matches ? count : null,
    ...(prior === undefined ? {} : { previousSignature: marker(prior) }) };
}

/** Capture the startup file inventory and signature in one vault-tree pass. */
export function captureVaultInventory(app: App, observeFolder?: (folder: TFolder) => void): VaultInventory {
  return scanVault(app, true, undefined, undefined, observeFolder);
}

export function computeVaultSignature(app: App): string {
  return scanVault(app, false).signature;
}

/** A verified active root and one changed page need only their previous and current markers. */
export function compareVaultStamp(app: App, previous: PreviousStamp): { signature: string; previousSignature?: string } {
  return scanVault(app, false, previous);
}

/** Prove every native endpoint has its exact graph owner while computing the ordinary save
 * stamp. A null count means an absent or replaced endpoint. The writer compares a successful
 * count with its actual outgoing rows to rule out stale extras without a second inventory. */
export function captureSnapshotStamp(app: App, pages: ReadonlyMap<string, GraphPage>, previous?: PreviousStamp): SnapshotStamp {
  return scanVault(app, false, previous, pages);
}

/** Format 2 separates semantic validity from the disposable schema-3 presentation fields. */
export function computeIndexSettingsSignature(settings: KplexSettings): string {
  return encodeIndexSettingsSignature(settings);
}

/** Persist the original perspective and any supplied provenance, including zero offsets and empty values. */
export function persistedDeclarationFromEvidence(item: RelationEvidence): PersistedEvidenceDeclaration {
  const row: PersistedEvidenceDeclaration = {
    sourcePath: item.declaredByPath,
    targetPath: item.declaredTargetPath,
    role: item.declaredRole,
    relationType: item.relationType,
    direction: item.sourcePath === item.declaredByPath ? item.direction : (
      item.direction === LinkDirection.FROM ? LinkDirection.TO :
        item.direction === LinkDirection.TO ? LinkDirection.FROM : item.direction
    ),
    sourceKind: item.sourceKind,
  };
  copyProvenanceFields(row, item);
  return row;
}

/** Leave absent optional fields unallocated in both directions. Zero offsets and empty values are meaningful. */
function copyProvenanceFields(row: EvidenceProvenance, item: EvidenceProvenance): void {
  if (item.definition !== undefined) row.definition = item.definition;
  if (item.fieldName !== undefined) row.fieldName = item.fieldName;
  if (item.rawValue !== undefined) row.rawValue = item.rawValue;
  if (item.line !== undefined) row.line = item.line;
  if (item.start !== undefined) row.start = item.start;
  if (item.end !== undefined) row.end = item.end;
}

/** Keep all role flags and independently defined metadata. Both preview and chunk stores clone this row. */
function persistedRelationFromRelation(targetPath: string, relation: Relation): PersistedRelation {
  const row: PersistedRelation = {
    targetPath,
    direction: relation.direction,
    isHidden: relation.isHidden,
    isParent: relation.isParent,
    isChild: relation.isChild,
    isLeftFriend: relation.isLeftFriend,
    isRightFriend: relation.isRightFriend,
    isNextFriend: relation.isNextFriend,
    isPreviousFriend: relation.isPreviousFriend,
  };
  copyRelationFields(row, relation);
  return row;
}

/** Preserve every supplied type and definition independently of flags, without allocating twelve empty slots per edge. */
function copyRelationFields(row: PersistedRelation | Relation, relation: PersistedRelation | Relation): void {
  if (relation.parentType !== undefined) row.parentType = relation.parentType;
  if (relation.parentTypeDefinition !== undefined) row.parentTypeDefinition = relation.parentTypeDefinition;
  if (relation.childType !== undefined) row.childType = relation.childType;
  if (relation.childTypeDefinition !== undefined) row.childTypeDefinition = relation.childTypeDefinition;
  if (relation.leftFriendType !== undefined) row.leftFriendType = relation.leftFriendType;
  if (relation.leftFriendTypeDefinition !== undefined) row.leftFriendTypeDefinition = relation.leftFriendTypeDefinition;
  if (relation.rightFriendType !== undefined) row.rightFriendType = relation.rightFriendType;
  if (relation.rightFriendTypeDefinition !== undefined) row.rightFriendTypeDefinition = relation.rightFriendTypeDefinition;
  if (relation.nextFriendType !== undefined) row.nextFriendType = relation.nextFriendType;
  if (relation.nextFriendTypeDefinition !== undefined) row.nextFriendTypeDefinition = relation.nextFriendTypeDefinition;
  if (relation.previousFriendType !== undefined) row.previousFriendType = relation.previousFriendType;
  if (relation.previousFriendTypeDefinition !== undefined) row.previousFriendTypeDefinition = relation.previousFriendTypeDefinition;
}

/** Preserve neighbour order without retaining a second array of entries for high-degree pages. */
export function persistedPageFromGraphPage(page: GraphPage, semanticSignature?: string): PersistedPage {
  const relations: PersistedRelation[] = [];
  for (const [path, relation] of page.neighbours) relations.push(persistedRelationFromRelation(path, relation));
  return {
    path: page.path,
    filePath: page.file?.path ?? null,
    name: page.name,
    url: page.url,
    isFolder: page.isFolder,
    isTag: page.isTag,
    mtime: page.mtime,
    aliases: [...page.aliases],
    tags: [...page.tags],
    noteType: page.noteType,
    primaryStyleTag: page.primaryStyleTag,
    styleTags: [...page.styleTags],
    maxLabelLength: page.maxLabelLength,
    ...(semanticSignature ? { semanticSignature } : {}),
    resolvedDirectionPolicyVersion: RESOLVED_DIRECTION_POLICY_VERSION,
    relations,
  };
}

export function serializeGraphState(
  state: GraphState,
  app: App,
  settings: KplexSettings,
): PersistedIndexSnapshot {
  const pages: PersistedPage[] = [];
  for (const page of state.pages.values()) {
    if (page.transient) continue;
    pages.push(persistedPageFromGraphPage(page));
  }

  // RelationEvidenceStore retains each original fact once and derives inverse perspectives on
  // demand. Persist those original declarations directly; runtime inverse evidence is recreated
  // by the store when a relationship is queried.
  const evidence: PersistedEvidenceDeclaration[] = [];
  for (const item of state.evidence.declarations()) evidence.push(persistedDeclarationFromEvidence(item));

  return {
    version: INDEX_SNAPSHOT_VERSION,
    createdAt: Date.now(),
    vaultSignature: computeVaultSignature(app),
    settingsSignature: computeIndexSettingsSignature(settings),
    pages,
    evidence,
    discoveredFields: [...state.discoveredFields.entries()],
  };
}

export function resolvePersistedPageFile(app: App, page: PersistedPage): TFile | null {
  const path = page.filePath ?? (!page.isFolder && !page.isTag && !page.url ? page.path : null);
  if (!path) return null;
  const candidate = app.vault.getAbstractFileByPath(path);
  return candidate instanceof TFile && !isDetachedVaultFile(app.vault, candidate) ? candidate : null;
}

/** Only a restore guarded by the same physical inventory may skip probing known absent targets. */
export function addPersistedPageToState(
  state: GraphState, saved: PersistedPage, app: App, inventory?: ReadonlyMap<string, TFile>,
): GraphPage {
  const file = inventory && saved.filePath === null && !inventory.has(saved.path) ? null : resolvePersistedPageFile(app, saved);
  const page: GraphPage = {
    path: saved.path,
    file,
    name: saved.name,
    url: saved.url,
    isFolder: saved.isFolder,
    isTag: saved.isTag,
    // Keep the mtime captured when the snapshot was written. GraphIndex uses this marker to
    // identify the handful of Markdown notes that changed while K-Plex was closed and can patch
    // those files without throwing away/rebuilding a 20k-note semantic graph.
    mtime: saved.mtime,
    neighbours: new Map(),
    aliases: [...saved.aliases],
    tags: [...saved.tags],
    noteType: saved.noteType,
    primaryStyleTag: saved.primaryStyleTag,
    styleTags: [...saved.styleTags],
    maxLabelLength: saved.maxLabelLength,
  };
  state.pages.set(page.path, page);
  state.lowercasePathMap.set(page.path.toLowerCase(), page.path);
  return page;
}

/** Keep one path string per exact endpoint instead of retaining a fresh structured clone on every edge.
 * Detached evidence and noncanonical keys retain the original value without any case or alias resolution. */
function restoredPath(path: string, page: GraphPage | undefined): string {
  return page?.path === path ? page.path : path;
}

/** Restore independent current-policy neighbours; legacy/unsupported rows stay empty until retained evidence is resolved. */
export function hydratePersistedPageRelations(state: GraphState, saved: PersistedPage): boolean {
  const source = state.pages.get(saved.path);
  source?.neighbours.clear();
  if (!Array.isArray(saved.relations) || saved.resolvedDirectionPolicyVersion !== RESOLVED_DIRECTION_POLICY_VERSION) return false;
  if (!source) return true;
  for (const persisted of saved.relations) {
    const target = state.pages.get(persisted.targetPath);
    if (!target) continue;
    const relation: Relation = {
      target,
      direction: persisted.direction,
      isHidden: persisted.isHidden,
      isParent: persisted.isParent,
      isChild: persisted.isChild,
      isLeftFriend: persisted.isLeftFriend,
      isRightFriend: persisted.isRightFriend,
      isNextFriend: persisted.isNextFriend,
      isPreviousFriend: persisted.isPreviousFriend,
    };
    copyRelationFields(relation, persisted);
    source.neighbours.set(restoredPath(persisted.targetPath, target), relation);
  }
  return true;
}

export function hydratePersistedRelations(state: GraphState, pages: Iterable<PersistedPage>): boolean {
  let complete = true;
  for (const saved of pages) if (!hydratePersistedPageRelations(state, saved)) complete = false;
  return complete;
}

/** Keep declaration multiplicity and original evidence even when a cached endpoint is absent. */
export function addPersistedEvidenceToState(state: GraphState, declaration: PersistedEvidenceDeclaration): void {
  const provenance: EvidenceProvenance = {sourceKind: declaration.sourceKind};
  copyProvenanceFields(provenance, declaration);
  state.evidence.addDeclaration(
    restoredPath(declaration.sourcePath, state.pages.get(declaration.sourcePath)),
    restoredPath(declaration.targetPath, state.pages.get(declaration.targetPath)), declaration.role,
    declaration.relationType, declaration.direction, provenance,
  );
}

export async function finalizeHydratedGraphStateCooperative(
  state: GraphState,
  isCurrent: () => boolean = () => true,
  batchSize = 240,
  onProgress?: () => void,
): Promise<boolean> {
  return resolveEvidenceStoreCooperative(state.pages, state.evidence, isCurrent, batchSize, onProgress);
}

export function hydrateGraphState(snapshot: PersistedIndexSnapshot, app: App): GraphState {
  const state = createGraphState();
  for (const saved of snapshot.pages) addPersistedPageToState(state, saved, app);
  for (const declaration of snapshot.evidence) addPersistedEvidenceToState(state, declaration);
  state.discoveredFields = new Map(snapshot.discoveredFields);
  if (!hydratePersistedRelations(state, snapshot.pages)) resolveEvidenceStore(state.pages, state.evidence);
  return state;
}

export function isPersistedIndexSnapshot(value: unknown): value is PersistedIndexSnapshot {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<PersistedIndexSnapshot>;
  return candidate.version === INDEX_SNAPSHOT_VERSION &&
    typeof candidate.vaultSignature === "string" &&
    typeof candidate.settingsSignature === "string" &&
    Array.isArray(candidate.pages) && Array.isArray(candidate.evidence) && Array.isArray(candidate.discoveredFields);
}

export function isPersistedIndexManifestV2(value: unknown): value is PersistedIndexManifestV2 {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<PersistedIndexManifestV2>;
  return candidate.version === 2 &&
    typeof candidate.createdAt === "number" &&
    typeof candidate.generation === "string" &&
    typeof candidate.vaultSignature === "string" &&
    typeof candidate.settingsSignature === "string" &&
    Number.isInteger(candidate.pageChunkCount) && Number(candidate.pageChunkCount) >= 0 &&
    Number.isInteger(candidate.evidenceChunkCount) && Number(candidate.evidenceChunkCount) >= 0 &&
    Array.isArray(candidate.discoveredFields);
}
