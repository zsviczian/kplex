/** Encode finite reader preferences in hosted queries and offline fragments. */
import {publicationCanvasFields as fields, readPublicationCanvasDefaults, type PublicationCanvasSettings} from "../core/plex/publicationCanvas";

/** Ignore unknown choices without resetting view preferences supplied by another address. */
export function readCanvasSettings(query: URLSearchParams, local?: URLSearchParams | null): Partial<PublicationCanvasSettings> {
  const values = fields.map(field => {
    const raw = local?.get(field) ?? query.get(field);
    return [field, raw === "1" ? true : raw === "0" ? false : raw] as const;
  });
  return readPublicationCanvasDefaults(Object.fromEntries(values)) ?? {};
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
