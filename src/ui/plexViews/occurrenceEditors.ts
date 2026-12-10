/** Exact displayed-occurrence document admission. Geometry never substitutes attention or a duplicate.
 * The native host supplies format eligibility; this boundary retains canonical target and incarnation checks. */
import type {PlexEditorBinding, PlexEditorDocument, SavedPlexEditorIntent} from "../../application/PlexEditorBindings";
import {nodeId} from "../../core/graph/model";
import type {PlexProjection, PlexViewDefinition, PlexViewRead} from "../../core/plex/views/contracts";
import type {GraphPage} from "../../types";
import {actionNodeRef} from "../../adapters/obsidian/actionNode";

export type OccurrenceEditorHost = Readonly<{bindings: readonly PlexEditorBinding[];
  /** The native owner verifies current target identity and supported document representation. */
  supports: (page: GraphPage) => boolean}>;
export type AdmittedOccurrenceEditor = Readonly<{binding: PlexEditorBinding; page: GraphPage}>;

/** Capture one canonical document target without confusing a URL with a Vault file. */
export function occurrenceEditorTarget(page: GraphPage): PlexEditorDocument | null {
  if (page.transient) return null;
  const reference = actionNodeRef(page), id = nodeId(reference.identity);
  if (reference.kind === "file" && page.file && reference.fileIdentity)
    return {nodeId: id, path: page.file.path, fileIdentity: reference.fileIdentity};
  if (reference.kind === "url" && !page.file && page.url)
    return {kind: "url", nodeId: id, path: page.url};
  return null;
}

/** Reacquire the restored identity without reading content, retargeting a changed URL or borrowing a file alias. */
export function restoreOccurrenceEditorTarget(saved: SavedPlexEditorIntent["target"], page: GraphPage,
  supports: (page: GraphPage) => boolean): PlexEditorDocument | null {
  const current = occurrenceEditorTarget(page);
  return current && current.nodeId === saved.nodeId && current.kind === saved.kind && current.path === saved.path && supports(page) ? current : null;
}

/** Reacquire the captured native incarnation as well as the exact canonical document. */
export function resolveOccurrenceEditorPage(binding: PlexEditorBinding, source: {get: (id: string) => GraphPage | undefined},
  supports: (page: GraphPage) => boolean): GraphPage | null {
  const page = source.get(binding.target.nodeId);
  if (!page) return null;
  const target = restoreOccurrenceEditorTarget(binding.target, page, supports);
  return target && target.fileIdentity === binding.target.fileIdentity ? page : null;
}

/** Pure/cache-only checks followed by a narrow native eligibility proof; no file reads or acquisition. */
export function admitOccurrenceEditors(definition: PlexViewDefinition, projection: PlexProjection, read: PlexViewRead,
  source: {get: (id: string) => GraphPage | undefined}, host?: OccurrenceEditorHost): ReadonlyMap<string, AdmittedOccurrenceEditor> {
  const admitted = new Map<string, AdmittedOccurrenceEditor>();
  if (!host?.bindings.length) return admitted;
  if (definition.editorHosting === undefined || host.bindings.length > 1) throw new Error("Unsupported editor binding host");
  for (const binding of host.bindings) {
    const occurrences = projection.occurrences.filter(row => row.id === binding.occurrenceId);
    const occurrence = occurrences[0];
    if (occurrences.length !== 1 || !occurrence.nodeId || occurrence.synthetic || occurrence.section || occurrence.representation !== "thought"
      || binding.viewId !== definition.id || occurrence.nodeId !== binding.target.nodeId || !read.node(occurrence.nodeId)) {
      throw new Error("Unavailable bound editor occurrence");
    }
    const page = resolveOccurrenceEditorPage(binding, source, host.supports);
    if (!page) throw new Error("Unavailable bound editor document");
    if (admitted.has(binding.occurrenceId)) throw new Error("Duplicate editor binding occurrence");
    admitted.set(binding.occurrenceId, {binding, page});
  }
  return admitted;
}
