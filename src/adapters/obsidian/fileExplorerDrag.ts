/**
 * Obsidian host adapter for reading active single-file drags and exporting native file selections.
 * The host's drag manager is not part of the public typed API, so this module owns the narrow,
 * guarded compatibility bridge and returns current Vault files of any type to host-bound UI.
 */
import type { App, TFile, TFolder } from "obsidian";

type NativeFilesDrag = {type: string};
type DragManagerBridge = {
  draggable?: unknown;
  dragFiles?: (event: DragEvent, files: TFile[]) => NativeFilesDrag | null;
  onDragStart?: (event: DragEvent, draggable: NativeFilesDrag) => void;
  onDragEnd?: () => void;
};

type AppDragBridge = {
  dragManager?: DragManagerBridge;
};

type FileDragCandidate = {
  path?: unknown;
};

/** Use File Explorer's multi-file drag constructor and release only the exact native payload we started. */
export function startFileExplorerDrag(app: App, event: DragEvent, files: readonly TFile[]): (() => void) | null {
  const manager = (app as App & AppDragBridge).dragManager;
  if (!event.dataTransfer || files.length < 2 || !manager || manager.draggable || typeof manager.dragFiles !== "function"
    || typeof manager.onDragStart !== "function" || typeof manager.onDragEnd !== "function") return null;
  let draggable: NativeFilesDrag | null = null;
  const finish = (): void => {
    if (draggable && manager.draggable === draggable) manager.onDragEnd?.();
  };
  try {
    // Targets can update the native list during a drag. K-Plex keeps its own captured group.
    draggable = manager.dragFiles(event, [...files]);
    if (draggable?.type !== "files") return null;
    manager.onDragStart(event, draggable);
    return manager.draggable === draggable ? finish : null;
  } catch {
    finish();
    return null;
  }
}

/** Narrow an untrusted drag value to an object that exposes a path for Vault resolution. */
function hasFilePath(value: unknown): value is FileDragCandidate {
  return Boolean(value && typeof value === "object" && "path" in value);
}

/**
 * Extract one file from File Explorer or the resolved link payload used by Bases and note links.
 * Require the native link context as well as a resolved file; unresolved/external links and
 * multi-file selections cannot choose an arbitrary graph endpoint. No plain-text drop is parsed.
 *
 * @param draggable Host drag-manager payload whose runtime shape is validated before use.
 * @returns The candidate for one native file or resolved link, or `null` when unsupported.
 */
export function singleFileExplorerDragCandidate(draggable: unknown): FileDragCandidate | null {
  if (!draggable || typeof draggable !== "object") return null;
  const value = draggable as Record<string, unknown>;
  if (value.type === "folder") return hasFilePath(value.file) ? value.file : hasFilePath(value.folder) ? value.folder : null;
  if (value.type === "file") {
    return hasFilePath(value.file) ? value.file : null;
  }
  if (value.type === "link" && typeof value.linktext === "string" && value.linktext.trim()
    && typeof value.sourcePath === "string") {
    return hasFilePath(value.file) ? value.file : null;
  }
  if (value.type === "files") {
    if (!Array.isArray(value.files) || value.files.length !== 1) return null;
    const candidate: unknown = value.files[0];
    return hasFilePath(candidate) ? candidate : null;
  }
  return null;
}

/**
 * Resolve a supported native file/link drag to the Vault's current `TFile` of any type.
 * Resolving by path avoids trusting stale/private file objects and rejects folders and
 * external operating-system drags. Native link resolution remains owned by Obsidian.
 *
 * @param app Obsidian application instance owning the Vault and internal drag manager.
 * @returns The current file for a supported single-file drag, otherwise `null`.
 */
export function getDraggedFile(app: App): TFile | null {
  // Obsidian does not expose dragManager in its public type declarations. Keep the compatibility
  // bridge isolated here; Excalidraw uses the same host object for File Explorer drag handling.
  const draggable = (app as unknown as AppDragBridge).dragManager?.draggable;
  const candidate = singleFileExplorerDragCandidate(draggable);
  if (!candidate || typeof candidate.path !== "string") return null;
  const file = app.vault.getFileByPath(candidate.path);
  return file;
}

/** Retain the Markdown-only facade for callers whose operation specifically requires a note. */
export function getDraggedMarkdownFile(app: App): TFile | null {
  const file = getDraggedFile(app);
  return file?.extension.toLowerCase() === "md" ? file : null;
}

/** Resolve a native Files folder drag separately from note/link and external Files payloads. */
export function getDraggedFolder(app: App): TFolder | null {
  const candidate = singleFileExplorerDragCandidate((app as unknown as AppDragBridge).dragManager?.draggable);
  return candidate && typeof candidate.path === "string" ? candidate.path === "/" ? app.vault.getRoot() : app.vault.getFolderByPath(candidate.path) : null;
}
