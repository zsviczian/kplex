/** Local export preferences. Review-specific note and attachment approvals are owned by the modal. */
import type {PublicationThemeChoice} from "../../core/plex/publicationTheme";
import {readPublicationCanvasDefaults, type PublicationCanvasSettings} from "../../core/plex/publicationCanvas";

export const publicationColorChoices = ["current", "light", "dark", "both"] as const;
export type PublicationFolderPlacement = "subfolder" | "root";
export type PublicationExportPreferences = Readonly<{
  openBrowser: boolean;
  revealFolder: boolean;
  includePins: boolean;
  siteMode: PublicationThemeChoice;
  drawingMode: PublicationThemeChoice;
  siteRuntime: "cdn" | "bundle";
  folderPlacement: PublicationFolderPlacement;
  canvasDefaults?: Readonly<Partial<PublicationCanvasSettings>>;
}>;

/** Read known options individually so older or partially populated settings can retain their choices. */
export function readPublicationExportPreferences(value: unknown): PublicationExportPreferences {
  const raw = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return {
    openBrowser: raw.openBrowser !== false,
    revealFolder: raw.revealFolder === true,
    includePins: raw.includePins === true,
    siteMode: publicationColorChoices.find(mode => mode === raw.siteMode) ?? "both",
    drawingMode: publicationColorChoices.find(mode => mode === raw.drawingMode) ?? "current",
    siteRuntime: raw.siteRuntime === "bundle" ? "bundle" : "cdn",
    folderPlacement: raw.folderPlacement === "root" ? "root" : "subfolder",
    canvasDefaults: readPublicationCanvasDefaults(raw.canvasDefaults),
  };
}

/** A locked site palette takes precedence over the remembered starting theme. */
export function publicationCanvasForExport(preferences: PublicationExportPreferences, supportsColorModes: boolean) {
  const {theme, ...layout} = preferences.canvasDefaults ?? {};
  if (theme && supportsColorModes && preferences.siteMode === "both") return {...layout, theme};
  return Object.keys(layout).length ? layout : undefined;
}
