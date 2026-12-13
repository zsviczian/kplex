/** Saved Elastic documents remain distinct from graph nodes in shared navigation and pins. */
export type SavedCanvasDestination = Readonly<{kind: "elastic-canvas"; path: string} & Record<string, unknown>>;
export type SavedNodeDestination = Readonly<{kind: "node"; path: string; view: string; canvasPath?: string} & Record<string, unknown>>;
export type SavedNavigationDestination = string | SavedNodeDestination | SavedCanvasDestination;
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

/** Keep an explicit note view without confusing its optional owning canvas with a node path. */
export function isSavedNodeDestination(value: unknown): value is SavedNodeDestination {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const {kind, path, view, canvasPath} = value as Partial<SavedNodeDestination>;
  return kind === "node" && typeof path === "string" && path.length > 0 && path.length <= 4096
    && typeof view === "string" && /^[a-z][a-z0-9.-]{0,79}$/.test(view)
    && (canvasPath === undefined || view === "elastic" && isSavedCanvasDestination({kind: "elastic-canvas", path: canvasPath}));
}

/** Priming and public pin selection receive semantic paths only. */
export function savedNodePath(value: unknown): string | undefined {
  return typeof value === "string" ? value : isSavedNodeDestination(value) ? value.path : undefined;
}

/** Use one saved slot per note and one independent slot for each Canvas document. */
export function sameSavedNavigationDestination(a: SavedNavigationDestination, b: SavedNavigationDestination): boolean {
  if (isSavedCanvasDestination(a)) return isSavedCanvasDestination(b) && a.path === b.path;
  return savedNodePath(a) === savedNodePath(b);
}

/** Read legacy note history alongside explicitly saved Canvas entries, preserving saved order. */
export function loadSavedNavigationHistory(value: unknown): SavedNavigationDestination[] {
  if (!Array.isArray(value)) return [];
  return value.filter(/** Keep only known navigation destinations. */ (entry): entry is SavedNavigationDestination =>
    typeof entry === "string" || isSavedCanvasDestination(entry) || isSavedNodeDestination(entry));
}

/** Startup and graph fallback consume only node history, without admitting Canvas destinations. */
export function savedNodeHistory(history: readonly SavedNavigationDestination[]): string[] {
  return history.flatMap(/** Saved Canvas rows open a document directly. */ entry => {
    const path = savedNodePath(entry);
    return path === undefined ? [] : [path];
  });
}

/** Remap exact native paths while preserving the original descriptor and future fields. */
export function remapSavedNavigationDestination<T extends SavedCanvasDestination | SavedNodeDestination>(entry: T, remap: (path: string) => string): T {
  const path = remap(entry.path);
  const canvas = isSavedNodeDestination(entry) ? entry.canvasPath : undefined;
  const canvasPath = canvas === undefined ? undefined : remap(canvas);
  return path === entry.path && canvasPath === canvas ? entry : {...entry, path, ...(canvasPath === undefined ? {} : {canvasPath})};
}
