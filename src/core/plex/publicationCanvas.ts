/** Finite canvas preferences shared by the publishing host, manifest, and reader addresses. */
import type {PublicationThemeMode} from "./publicationTheme";

export type PublicationView = "compass" | "mindmap" | "elastic";
export type SidecarDock = "left" | "right" | "bottom";
export type ReaderTheme = PublicationThemeMode | "system";
export type PublicationCanvasSettings = {
  view: PublicationView; canvas?: string; siblings: boolean; ontology: boolean; crosslinks: boolean;
  sidecar: boolean; dock: SidecarDock; theme: ReaderTheme;
};

export const publicationCanvasToggles = ["siblings", "ontology", "crosslinks", "sidecar"] as const;
export const publicationCanvasChoices = {
  view: ["compass", "mindmap", "elastic"], dock: ["left", "right", "bottom"], theme: ["system", "light", "dark"],
} as const;
export const publicationCanvasFields = ["view", "canvas", ...publicationCanvasToggles, "dock", "theme"] as const;
export const defaultPublicationCanvas = {
  view: "compass", siblings: true, ontology: true, crosslinks: false, sidecar: true, dock: "right", theme: "system",
} as const satisfies PublicationCanvasSettings;

/** Only explicitly specified and supported values can override the existing defaults. */
export function readPublicationCanvasDefaults(value: unknown): Partial<PublicationCanvasSettings> | undefined {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const raw = value as Record<string, unknown>, settings: Partial<PublicationCanvasSettings> = {};
  const view = publicationCanvasChoices.view.find(choice => choice === raw.view);
  const dock = publicationCanvasChoices.dock.find(choice => choice === raw.dock);
  const theme = publicationCanvasChoices.theme.find(choice => choice === raw.theme);
  if (view) settings.view = view;
  if (typeof raw.canvas === "string" && /^[a-f0-9-]{36}$/.test(raw.canvas)) settings.canvas = raw.canvas;
  if (dock) settings.dock = dock;
  if (theme) settings.theme = theme;
  for (const field of publicationCanvasToggles) {
    const enabled = raw[field];
    if (typeof enabled === "boolean") settings[field] = enabled;
  }
  return Object.keys(settings).length ? settings : undefined;
}
