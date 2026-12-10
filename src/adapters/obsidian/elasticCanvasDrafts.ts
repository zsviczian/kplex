/**
 * Durable vault-local recovery for user-authored Elastic Canvas drafts.
 * The recovery store lives outside derived graph caches and returns success
 * only when its IndexedDB transaction completes.
 */
import {CapacitorAdapter, FileSystemAdapter, type App} from "obsidian";
import {ELASTIC_CANVAS_LIMITS} from "../../core/plex/views/elastic/canvasCodec";

export interface ElasticCanvasDraft {
  readonly bytes: string;
  readonly filePath?: string;
  readonly baseBytes?: string;
}

const storeName = "drafts";

/** Derive a stable local identity from the publicly supported native vault adapters. */
function vaultIdentity(app: App): string {
  const {adapter} = app.vault;
  if (typeof FileSystemAdapter !== "undefined" && adapter instanceof FileSystemAdapter) return adapter.getBasePath();
  if (typeof CapacitorAdapter !== "undefined" && adapter instanceof CapacitorAdapter) return adapter.getFullPath("");
  throw new Error("Elastic Canvas draft storage has no vault identity");
}

/** Derive a bounded IndexedDB name without storing the vault path in the database name. */
async function databaseName(identity: string): Promise<string> {
  const digest = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(identity));
  const key = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  return "k-plex-elastic-drafts-" + key;
}

/** Validate independently persisted bytes without treating them as a decoded Canvas document. */
function validDraft(value: unknown): value is ElasticCanvasDraft {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const draft = value as Partial<Record<keyof ElasticCanvasDraft, unknown>>;
  return typeof draft.bytes === "string" && draft.bytes.length <= ELASTIC_CANVAS_LIMITS.characters
    && (draft.filePath === undefined || (typeof draft.filePath === "string"
      && draft.filePath.length <= 2048 && draft.filePath.endsWith(".canvas")))
    && (draft.baseBytes === undefined || (typeof draft.baseBytes === "string"
      && draft.baseBytes.length <= ELASTIC_CANVAS_LIMITS.characters))
    && (draft.filePath === undefined) === (draft.baseBytes === undefined);
}

/** Own a durable draft queue whose keys and data stay local to the selected vault. */
export class ElasticCanvasDraftStore {
  private name?: Promise<string>;
  private queue = Promise.resolve();

  /** Resolve the native vault identity lazily on the first actual recovery operation. */
  constructor(private readonly app: App) {}

  /** Read an explicitly restored recovery key, keeping any invalid payload untouched. */
  read(key: string): Promise<ElasticCanvasDraft | undefined> {
    return this.enqueue(async () => {
      const draft: unknown = await this.request(key, "readonly", store => store.get(key));
      if (draft === undefined) return undefined;
      if (!validDraft(draft)) throw new Error("Invalid Elastic Canvas recovery data");
      return draft;
    });
  }

  /** Replace the current recovery copy only after a meaningful document edit. */
  write(key: string, draft: ElasticCanvasDraft): Promise<void> {
    return this.enqueue(async () => {
      if (!validDraft(draft)) throw new Error("Invalid Elastic Canvas recovery data");
      await this.request(key, "readwrite", store => store.put(draft, key));
    });
  }

  /** Remove a recovery copy only following explicit discard or verified save. */
  remove(key: string): Promise<void> {
    return this.enqueue(async () => {
      await this.request(key, "readwrite", store => store.delete(key));
    });
  }

  /** Preserve write/discard ordering across asynchronous open and transaction operations. */
  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const next = this.queue.then(operation);
    this.queue = next.then(() => undefined, () => undefined);
    return next;
  }

  /** Open a short-lived connection; this store does not follow index-clearing operations. */
  private async open(): Promise<IDBDatabase> {
    this.name ??= databaseName(vaultIdentity(this.app));
    const name = await this.name;
    return new Promise<IDBDatabase>((resolve, reject) => {
      const request = window.indexedDB.open(name, 1);
      let blocked = false;
      request.onupgradeneeded = () => {
        if (!request.result.objectStoreNames.contains(storeName)) request.result.createObjectStore(storeName);
      };
      request.onsuccess = () => {
        if (blocked) request.result.close();
        else resolve(request.result);
      };
      request.onerror = () => reject(request.error ?? new Error("Elastic Canvas recovery is unavailable"));
      request.onblocked = () => {
        blocked = true;
        reject(new Error("Elastic Canvas recovery database is blocked"));
      };
    });
  }

  /** Read or mutate one key and await transaction durability before releasing the connection. */
  private async request<T>(
    key: string,
    mode: IDBTransactionMode,
    operation: (store: IDBObjectStore) => IDBRequest<T>,
  ): Promise<T> {
    if (!/^[a-z0-9._-]{1,128}$/iu.test(key)) throw new Error("Invalid Elastic Canvas recovery key");
    const db = await this.open();
    try {
      return await new Promise<T>((resolve, reject) => {
        const transaction = db.transaction(storeName, mode);
        const request = operation(transaction.objectStore(storeName));
        transaction.oncomplete = () => resolve(request.result);
        transaction.onerror = () => reject(transaction.error ?? request.error ?? new Error("Elastic Canvas recovery failed"));
        transaction.onabort = () => reject(transaction.error ?? new Error("Elastic Canvas recovery was interrupted"));
      });
    } finally {
      db.close();
    }
  }
}
