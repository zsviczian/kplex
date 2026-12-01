/** Local export preferences. Review-specific note and attachment approvals are owned by the modal. */
import type {PublicationThemeChoice} from "../../core/plex/publicationTheme";

export const publicationColorChoices = ["current", "light", "dark", "both"] as const;
export type PublicationExportPreferences = Readonly<{
  openBrowser: boolean;
  revealFolder: boolean;
  includePins: boolean;
  siteMode: PublicationThemeChoice;
  drawingMode: PublicationThemeChoice;
  siteRuntime: "cdn" | "bundle";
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
  };
}
