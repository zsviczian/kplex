/** Compatibility boundary for the unpublished Obsidian 1.16 FileManager tag service. */
import {getAllTags, type App, type CachedMetadata, type TFile} from "obsidian";
import {movedTagPath, noteTypeTag} from "../../core/graph/tagPaths";
import {noteTypeSelection} from "./tagNoteType";
import {yieldToHostTask} from "./yieldToHostTask";

type NativeTagRenameResult = {changed: number; failed: string[]};
type NativeTagManager = App["fileManager"] & {renameTag?: (from: string, to: string) => Promise<NativeTagRenameResult>};

/** Older hosts retain tag navigation and membership editing. */
export function nativeTagRename(app: App): NativeTagManager["renameTag"] {
  const manager: NativeTagManager = app.fileManager;
  if (typeof manager.renameTag !== "function") return undefined;
  return async (from, to) => {
    const result = await manager.renameTag?.(from, to);
    if (!result || !Array.isArray(result.failed) || typeof result.changed !== "number") throw new Error("Unrecognized native tag rename result");
    return result;
  };
}

type TypeEdit = {file: TFile; path: string; token: string};
type Observation = {source: boolean; collision: boolean; type?: TypeEdit};
type NativeTagMetadata = App["metadataCache"] & {isUserIgnored?: (path: string) => boolean};

/** One cache-only review per user operation. Retain matching files only and update those
 * observations from native events while a dialog is open, including a newly introduced collision. */
export class NativeTagMoveReview {
  private readonly matches = new Map<TFile, Observation>();
  private readonly release: () => void;
  private active = true;

  constructor(private readonly app: App, private readonly field: string, private readonly from: string, private readonly to: string) {
    const metadata = app.metadataCache;
    const changed = metadata.on("changed", (file, _data, cache) => this.observe(file, cache));
    const deleted = metadata.on("deleted", file => {this.matches.delete(file);});
    const renamed = app.vault.on("rename", file => {
      const current = app.vault.getFileByPath(file.path);
      if (current === file) this.observe(current, metadata.getFileCache(current));
    });
    this.release = () => {metadata.offref(changed);metadata.offref(deleted);app.vault.offref(renamed);};
  }

  /** Discovery yields between slices and touches neither the graph nor Markdown storage. */
  async collect(current: () => boolean, ownerWindow: Window): Promise<boolean> {
    let slice = ownerWindow.performance.now();
    for (const file of this.app.vault.getMarkdownFiles()) {
      if (!this.active || !current()) return false;
      this.observe(file, this.app.metadataCache.getFileCache(file));
      if (ownerWindow.performance.now() - slice < 8) continue;
      await yieldToHostTask(ownerWindow);
      slice = ownerWindow.performance.now();
    }
    return this.active && current();
  }

  /** Discard unrelated, ignored and replaced inputs; only cached metadata is consulted. */
  private observe(file: TFile, cache: CachedMetadata | null): void {
    const metadata: NativeTagMetadata = this.app.metadataCache;
    if (!this.active || !cache || this.app.vault.getFileByPath(file.path) !== file || metadata.isUserIgnored?.(file.path)) {
      this.matches.delete(file);return;
    }
    let source = false, collision = false;
    const visit = (value: string): boolean => {
      const tag = noteTypeTag(value);
      if (!tag) return false;
      const matched = movedTagPath(tag, this.from, this.to) !== null;
      source ||= matched;
      collision ||= !matched && movedTagPath(tag, this.to, this.to) !== null;
      return matched;
    };
    for (const tag of getAllTags(cache) ?? []) visit(tag);
    const selection = cache.frontmatter && noteTypeSelection(cache.frontmatter, this.field);
    const type = selection?.supported && selection.value && visit(selection.value) ? {file, path: file.path, token: selection.token} : undefined;
    if (source || collision) this.matches.set(file, {source, collision, type});
    else this.matches.delete(file);
  }

  /** Recheck warning eligibility without re-enumerating the vault or reading its cache again. */
  snapshot(): {collision: boolean; source: boolean; types: TypeEdit[]} {
    const types: TypeEdit[] = [];
    let source = false, collision = false;
    for (const match of this.matches.values()) {
      source ||= match.source;collision ||= match.collision;
      if (match.type) types.push(match.type);
    }
    return {source, collision, types};
  }

  /** Release capture before invoking Obsidian, so the bulk writer cannot keep feeding the review. */
  dispose(): void {if (this.active) {this.active = false;this.release();this.matches.clear();}}
}

/** Obsidian has already handled the tags field. Preserve this property's key and scalar/list form. */
export async function migrateNativeNoteType(app: App, edit: TypeEdit, field: string, from: string, to: string): Promise<void> {
  if (edit.file.path !== edit.path || app.vault.getFileByPath(edit.path) !== edit.file) throw new Error("Note type target changed");
  await app.fileManager.processFrontMatter(edit.file, (frontmatter: Record<string, unknown>) => {
    if (edit.file.path !== edit.path || app.vault.getFileByPath(edit.path) !== edit.file) throw new Error("Note type target changed");
    const current = noteTypeSelection(frontmatter, field);
    if (current.token !== edit.token) throw new Error("Note type changed");
    const raw: unknown = frontmatter[current.key];
    const literal: unknown = Array.isArray(raw) ? raw[0] : raw;
    const authored = typeof literal === "string" && noteTypeTag(literal) ? literal.trim() : current.value;
    const next = authored && movedTagPath(authored, from, to);
    if (next) frontmatter[current.key] = Array.isArray(raw) ? [next] : next;
  });
}
