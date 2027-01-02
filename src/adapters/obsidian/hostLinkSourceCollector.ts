/**
 * Obsidian aggregate link-map normalization and coherent collection. Count maps are not lexical
 * Markdown occurrences. Cached replay shares the same record constructor; no semantic role is
 * selected here, and the caller owns host revisions and publication.
 */
import { TFile, type Vault } from "obsidian";
import {currentVaultFile, isCaseInsensitiveVault, isDetachedVaultFile, recoverVaultLinkCase} from "./vaultFileIdentity";
import { nodeId, type GraphNodeKind } from "../../core/graph/model";
import {
  MAX_NORMALIZED_SOURCE_RECORDS_PER_BATCH,
  sourceGeneration,
  sourceRevision,
  sourceSnapshotRevision,
  type HostLinkOccurrence,
  type NormalizedSourceBatch,
  type NormalizedSourceRecord,
  type SourceEntityRef,
  type SourceReadBoundary,
  type SourceRevision,
} from "../../core/graph/source";

export type HostLinkMap = Readonly<Record<string, Readonly<Record<string, number>>>>;

export type HostLinkSourceCollectorHost = Readonly<{
  includes?(path: string): boolean;
  includesTarget?(source: string, target: string): boolean;
  vault: Pick<Vault, "getFileByPath"> & Partial<Pick<Vault, "getRoot" | "adapter">>;
  metadataCache: Readonly<{
    resolvedLinks: HostLinkMap;
    unresolvedLinks: HostLinkMap;
  }>;
}>;

export type HostLinkSourceCollectorRuntime = Readonly<{
  isCurrent: () => boolean;
  checkpoint: () => Promise<boolean>;
  /** Monotonic source-event revision owned by the existing index coordinator. */
  sourceRevision: () => number;
}>;

export type HostLinkSignatureEntries = Readonly<{
  resolved: ReadonlyArray<readonly [string, number]>;
  unresolved: ReadonlyArray<readonly [string, number]>;
}>;

export type HostLinkOwnerOrder = Readonly<{ resolved: readonly string[]; unresolved: readonly string[] }>;
type HostLinkScanResult = Readonly<{ digest: string; ownerOrder?: HostLinkOwnerOrder }>;
type HostLinkEmitter = (record: HostLinkOccurrence) => Promise<boolean>;

let collectorRunSequence = 0;
const CHECKPOINT_INTERVAL = 64;
/** Explicit owner-order capture is acquisition-only and must reject, never truncate, oversized maps. */
const MAX_OWNER_ORDER_OWNERS = 100_000;
const MAX_OWNER_ORDER_BYTES = 8 * 1024 * 1024;
const utf8 = new TextEncoder();
function encodedBytes(value: string): number { return utf8.encode(value).byteLength; }

class HostLinkDigest {
  private a = 2166136261 >>> 0;
  private b = 3339675911 >>> 0;
  private c = 374761393 >>> 0;
  private d = 668265263 >>> 0;
  private length = 0;

  update(value: string | number | null | undefined): void {
    const text = value === null ? "<null>" : value === undefined ? "<undefined>" : String(value);
    for (let index = 0; index < text.length; index += 1) {
      const code = text.charCodeAt(index);
      this.a = Math.imul(this.a ^ code, 16777619) >>> 0;
      this.b = Math.imul(this.b ^ (code + this.length), 2246822519) >>> 0;
      this.c = Math.imul(this.c ^ (code + (this.length << 1)), 3266489917) >>> 0;
      this.d = Math.imul(this.d ^ (code + (this.length >>> 1)), 2654435761) >>> 0;
      this.length += 1;
    }
    this.separator();
  }

  private separator(): void {
    this.a = Math.imul(this.a, 16777619) >>> 0;
    this.b = Math.imul(this.b ^ this.length, 2246822519) >>> 0;
    this.c = Math.imul(this.c ^ (this.length << 1), 3266489917) >>> 0;
    this.d = Math.imul(this.d ^ (this.length >>> 1), 2654435761) >>> 0;
    this.length += 1;
  }

  value(): string {
    return [this.length, this.a, this.b, this.c, this.d].map((value) => value.toString(36)).join(":");
  }
}

function fileKind(file: TFile): GraphNodeKind {
  return file.extension === "md" ? "document" : "attachment";
}

function materializedFileRef(file: TFile): SourceEntityRef {
  return {
    id: nodeId(file.path),
    kind: fileKind(file),
    state: "materialized",
    semanticPath: file.path,
    physicalPath: file.path,
  };
}

function missingFileRef(path: string): SourceEntityRef {
  return {
    id: nodeId(path),
    kind: "unresolved",
    state: "missing",
    semanticPath: path,
  };
}

function unresolvedRef(path: string): SourceEntityRef {
  return {
    id: nodeId(path),
    kind: "unresolved",
    state: "unresolved",
    semanticPath: path,
  };
}

function sourceRef(host: HostLinkSourceCollectorHost, path: string): SourceEntityRef {
  const file = host.vault.getFileByPath(path);
  return file instanceof TFile ? materializedFileRef(file) : missingFileRef(path);
}

function resolvedTargetRef(host: HostLinkSourceCollectorHost, path: string): SourceEntityRef {
  const file = currentVaultFile(host.vault, host.vault.getFileByPath(path));
  return file instanceof TFile ? materializedFileRef(file) : missingFileRef(path);
}

function sourceMapRevision(sourcePath: string, hostRevision: number): SourceRevision {
  return sourceRevision(`host-links:${sourcePath}\u0000${hostRevision}`);
}

/** Normalize one genuine aggregate count using exact current host identity, never a lexical guess. */
export function hostLinkRecord(
  host: HostLinkSourceCollectorHost,
  source: SourceEntityRef,
  revision: SourceRevision,
  targetPath: string,
  occurrenceCount: number,
  kind: HostLinkOccurrence["kind"],
): HostLinkOccurrence {
  const recovered = kind === "unresolved-link" ? recoverVaultLinkCase(host.vault, targetPath, true) : null;
  const targetEntity = recovered ? materializedFileRef(recovered)
    : kind === "obsidian-link" ? resolvedTargetRef(host, targetPath) : unresolvedRef(targetPath);
  return {
    kind: recovered ? "obsidian-link" : kind,
    source,
    sourceRevision: revision,
    provenance: { surface: "host", definition: kind === "obsidian-link" ? "resolvedLinks" : "unresolvedLinks" },
    target: {
      entity: targetEntity,
      // MetadataCache maps expose the selected target identity/count, not the literal Markdown
      // spelling, heading, or physical location. Do not fabricate information the host map lacks.
      rawTarget: targetPath,
      resolvedBy: recovered || kind === "obsidian-link" ? "host" : "unresolved",
    },
    occurrenceCount,
  };
}

/** Read the exact count-bearing link-map inputs used by semantic no-op detection. */
export function readHostLinkSignatureEntries(
  metadataCache: HostLinkSourceCollectorHost["metadataCache"],
  sourcePath: string,
  includesTarget?: (target: string) => boolean,
): HostLinkSignatureEntries {
  const resolved = Object.entries(metadataCache.resolvedLinks[sourcePath] ?? {}).filter(([path]) => includesTarget?.(path) ?? true).sort(([left], [right]) => left.localeCompare(right));
  const unresolved = Object.entries(metadataCache.unresolvedLinks[sourcePath] ?? {}).filter(([path]) => includesTarget?.(path) ?? true).sort(([left], [right]) => left.localeCompare(right));
  return { resolved, unresolved };
}

/**
 * Obsidian adapter for aggregate resolved/unresolved MetadataCache link maps.
 *
 * A collector instance is either a whole-map C12b1 read or one source-scoped incremental read.
 * Both use the same normalization path. Initial batches are non-final; `finalize()` re-scans only
 * the count-bearing maps and emits the final empty batch iff the family digest and source-event
 * revision still match. The boundary therefore describes this link-map family only, not an atomic
 * whole-vault snapshot shared with structural/ontology/Date/body families.
 */
export class ObsidianHostLinkSourceCollector {
  readonly boundary: SourceReadBoundary;
  private readonly startingRevision: number;
  private readonly startingSourcePath: string | null;
  private initialDigest: string | null = null;
  private nextSequence = 0;
  private state: "new" | "collecting" | "collected" | "failed" | "finalized" = "new";

  constructor(
    private readonly host: HostLinkSourceCollectorHost,
    private readonly runtime: HostLinkSourceCollectorRuntime,
    sourcePath?: string,
  ) {
    this.startingRevision = runtime.sourceRevision();
    this.startingSourcePath = sourcePath ?? null;
    const label = `obsidian-host-links-${++collectorRunSequence}${sourcePath ? `:${sourcePath}` : ":all"}`;
    this.boundary = {
      generation: sourceGeneration(label),
      snapshotRevision: sourceSnapshotRevision(`${label}:boundary`),
    };
  }

  async collectBatches(consume: (batch: NormalizedSourceBatch) => Promise<boolean> | boolean): Promise<boolean> {
    if (this.state !== "new" || !this.isCurrent()) return false;
    this.state = "collecting";
    try {
      let records: NormalizedSourceRecord[] = [];
      const emit: HostLinkEmitter = async (record) => {
        records.push(record);
        if (records.length < MAX_NORMALIZED_SOURCE_RECORDS_PER_BATCH) return true;
        const batch: NormalizedSourceBatch = {
          boundary: this.boundary,
          sequence: this.nextSequence++,
          final: false,
          records,
        };
        records = [];
        if (!(await consume(batch))) return false;
        return this.checkpoint();
      };
      const scanned = await this.scan(emit);
      if (!scanned || !this.isCurrent()) {
        this.state = "failed";
        return false;
      }
      if (records.length) {
        const batch: NormalizedSourceBatch = {
          boundary: this.boundary,
          sequence: this.nextSequence++,
          final: false,
          records,
        };
        if (!(await consume(batch)) || !(await this.checkpoint())) {
          this.state = "failed";
          return false;
        }
      }
      this.initialDigest = scanned.digest;
      this.state = "collected";
      return true;
    } catch (error) {
      this.state = "failed";
      throw error;
    }
  }

  async finalize(): Promise<NormalizedSourceBatch | null> {
    if (this.state !== "collected" || this.initialDigest === null || !this.isCurrent()) return null;
    this.state = "failed";
    const verification = await this.scan();
    if (!verification || !this.isCurrent() || verification.digest !== this.initialDigest) return null;
    this.state = "finalized";
    return {
      boundary: this.boundary,
      sequence: this.nextSequence++,
      final: true,
      records: [],
    };
  }

  isBoundaryCurrent(boundary: SourceReadBoundary): boolean {
    return this.state === "finalized" && this.isCurrent()
      && boundary.generation === this.boundary.generation
      && boundary.snapshotRevision === this.boundary.snapshotRevision;
  }

  private async checkpoint(): Promise<boolean> {
    if (!this.isCurrent()) return false;
    if (!(await this.runtime.checkpoint())) return false;
    return this.isCurrent();
  }

  private isCurrent(): boolean {
    return this.runtime.isCurrent() && this.runtime.sourceRevision() === this.startingRevision;
  }

  private *sourceEntries(map: HostLinkMap): IterableIterator<readonly [string, Readonly<Record<string, number>>]> {
    if (this.startingSourcePath !== null) {
      const targets = map[this.startingSourcePath];
      if (targets) yield [this.startingSourcePath, targets];
      return;
    }
    for (const sourcePath in map) {
      if (!Object.prototype.hasOwnProperty.call(map, sourcePath)) continue;
      const targets = map[sourcePath];
      if (targets) yield [sourcePath, targets];
    }
  }

  /** Capture both whole-map owner permutations under the same order-sensitive double scan as collection. */
  async captureOwnerOrder(): Promise<HostLinkOwnerOrder | null> {
    if (this.state !== "new" || this.startingSourcePath !== null || !this.isCurrent()) return null;
    this.state = "collecting";
    const initial = await this.scan(undefined, true);
    if (!initial?.ownerOrder || !(await this.checkpoint())) { this.state = "failed"; return null; }
    const verification = await this.scan();
    if (!verification || !this.isCurrent() || verification.digest !== initial.digest) { this.state = "failed"; return null; }
    this.state = "finalized";
    return { resolved: [...initial.ownerOrder.resolved], unresolved: [...initial.ownerOrder.unresolved] };
  }

  /** Scan order-sensitively; only explicit acquisition capture allocates the two owner arrays. */
  private async scan(emit?: HostLinkEmitter, captureOwnerOrder = false): Promise<HostLinkScanResult | null> {
    const digest = new HostLinkDigest();
    const ownerOrder: { resolved: string[]; unresolved: string[] } | undefined = captureOwnerOrder
      ? { resolved: [], unresolved: [] } : undefined;
    // Two JSON array brackets per family are part of the exact persisted capture budget.
    let processed = 0, capturedOwners = 0, capturedBytes = captureOwnerOrder ? 4 : 0;
    const families: ReadonlyArray<readonly [HostLinkOccurrence["kind"], HostLinkMap]> = [
      ["obsidian-link", this.host.metadataCache.resolvedLinks],
      ["unresolved-link", this.host.metadataCache.unresolvedLinks],
    ];
    for (const [kind, map] of families) {
      const phase = ownerOrder ? kind === "obsidian-link" ? ownerOrder.resolved : ownerOrder.unresolved : undefined;
      for (const [sourcePath, targets] of this.sourceEntries(map)) {
        if (this.host.includes?.(sourcePath) === false) continue;
        if (isCaseInsensitiveVault(this.host.vault)) {
          const owner = this.host.vault.getFileByPath(sourcePath);
          if (owner && isDetachedVaultFile(this.host.vault, owner)) continue;
        }
        if (phase) {
          capturedOwners += 1;
          capturedBytes += encodedBytes(JSON.stringify(sourcePath)) + (phase.length ? 1 : 0);
          if (capturedOwners > MAX_OWNER_ORDER_OWNERS || capturedBytes > MAX_OWNER_ORDER_BYTES) return null;
          phase.push(sourcePath);
        }
        if (!this.isCurrent()) return null;
        digest.update(kind);
        digest.update(sourcePath);
        // One immutable source fact/revision per source map, shared by its bounded batches.
        const source = emit ? sourceRef(this.host, sourcePath) : null;
        const revision = emit ? sourceMapRevision(sourcePath, this.startingRevision) : null;
        for (const targetPath in targets) {
          if (!Object.prototype.hasOwnProperty.call(targets, targetPath)) continue;
          if (this.host.includesTarget?.(sourcePath, targetPath) === false) continue;
          const occurrenceCount = targets[targetPath];
          if (typeof occurrenceCount !== "number" || !Number.isSafeInteger(occurrenceCount) || occurrenceCount < 0) return null;
          digest.update(targetPath);
          digest.update(occurrenceCount);
          if (emit && source && revision && !(await emit(hostLinkRecord(this.host, source, revision, targetPath, occurrenceCount, kind)))) return null;
          processed += 1;
          if ((processed % CHECKPOINT_INTERVAL) === 0 && !(await this.checkpoint())) return null;
        }
        if (!(await this.checkpoint())) return null;
      }
    }
    return this.isCurrent() ? { digest: digest.value(), ...(ownerOrder ? { ownerOrder } : {}) } : null;
  }
}
