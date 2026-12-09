/** Saved Elastic documents remain distinct from graph nodes in shared navigation and pins. */
export type SavedCanvasDestination = Readonly<{kind: "elastic-canvas"; path: string} & Record<string, unknown>>;
export type SavedNavigationDestination = string | SavedCanvasDestination;
export const SAVED_CANVAS_ICON = "layout-template";

/** Use the native basename spelling and omit only the Canvas extension. */
export function savedCanvasLabel(path: string): string {
  const name = path.slice(path.lastIndexOf("/") + 1);
  return name.replace(/\.canvas$/i, "") || name;
}

/** Recognize the explicit document destination without interpreting legacy node identities. */
export function isSavedCanvasDestination(value: unknown): value is SavedCanvasDestination {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const {kind, path} = value as Partial<SavedCanvasDestination>;
  return kind === "elastic-canvas" && typeof path === "string" && path.length <= 2048
    && path.toLowerCase().endsWith(".canvas");
}

/** The two destination kinds can reference the same native file independently. */
export function sameSavedNavigationDestination(a: SavedNavigationDestination, b: SavedNavigationDestination): boolean {
  return typeof a === "string" ? a === b : typeof b !== "string" && a.path === b.path;
}

/** Read legacy note history alongside explicitly saved Canvas entries, preserving saved order. */
export function loadSavedNavigationHistory(value: unknown): SavedNavigationDestination[] {
  if (!Array.isArray(value)) return [];
  return value.filter(/** Keep only known navigation destinations. */ (entry): entry is SavedNavigationDestination =>
    typeof entry === "string" || isSavedCanvasDestination(entry));
}

/** Startup and graph fallback consume only node history, without admitting Canvas destinations. */
export function savedNodeHistory(history: readonly SavedNavigationDestination[]): string[] {
  return history.filter(/** Saved Canvas rows open a document rather than centering a graph node. */
    (entry): entry is string => typeof entry === "string");
}

/** Remap an exact saved native path while preserving its type and future descriptor fields. */
export function remapSavedCanvasDestination<T extends SavedCanvasDestination>(entry: T, remap: (path: string) => string): T {
  const path = remap(entry.path);
  return path === entry.path ? entry : {...entry, path};
}
