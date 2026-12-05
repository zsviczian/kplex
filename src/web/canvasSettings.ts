/** Encode finite reader preferences in hosted queries and offline fragments. */
import type {PublicationThemeMode} from "../core/plex/publicationTheme";

export type PublicationView = "compass" | "mindmap";
export type SidecarDock = "left" | "right" | "bottom";
export type ReaderTheme = PublicationThemeMode | "system";
export type PublicationCanvasSettings = {
  view: PublicationView; siblings: boolean; ontology: boolean; crosslinks: boolean;
  sidecar: boolean; dock: SidecarDock; theme: ReaderTheme;
};

const toggles = ["siblings", "ontology", "crosslinks", "sidecar"] as const;
const choices = {
  view: ["compass", "mindmap"], dock: ["left", "right", "bottom"], theme: ["system", "light", "dark"],
} as const;
const fields = ["view", ...toggles, "dock", "theme"] as const;
export const defaultPublicationCanvas = {
  view: "compass", siblings: true, ontology: true, crosslinks: false, sidecar: true, dock: "right", theme: "system",
} as const satisfies PublicationCanvasSettings;

/** Ignore unknown choices without resetting view preferences supplied by another address. */
export function readCanvasSettings(query: URLSearchParams, local?: URLSearchParams | null): Partial<PublicationCanvasSettings> {
  const value = (name: keyof PublicationCanvasSettings) => local?.get(name) ?? query.get(name);
  const settings: Partial<PublicationCanvasSettings> = {};
  const view = choices.view.find(choice => choice === value("view"));
  const dock = choices.dock.find(choice => choice === value("dock"));
  const theme = choices.theme.find(choice => choice === value("theme"));
  if (view) settings.view = view;
  if (dock) settings.dock = dock;
  if (theme) settings.theme = theme;
  for (const field of toggles) {
    const raw = value(field);
    if (raw === "1" || raw === "0") settings[field] = raw === "1";
  }
  return settings;
}

/** Delete stale recognized parameters while preserving unrelated uses of the same host URL. */
export function writeCanvasSettings(params: URLSearchParams, settings?: Partial<PublicationCanvasSettings>): void {
  for (const field of fields) {
    const value = settings?.[field];
    if (value === undefined) params.delete(field);
    else params.set(field, typeof value === "boolean" ? value ? "1" : "0" : value);
  }
}

export function sameCanvasSettings(left?: Partial<PublicationCanvasSettings>, right?: Partial<PublicationCanvasSettings>): boolean {
  return fields.every(field => left?.[field] === right?.[field]);
}
