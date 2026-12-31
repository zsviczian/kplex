/** Finite section-scoped visibility values shared by native Settings and Views and lenses.
 * This presentation policy stages booleans only; persistence and rendering remain host-owned. */
import {ATTACHMENT_VISIBILITY_KEYS, captureAttachmentVisibility} from "./attachmentVisibility";
export const COMMON_CONTENT_VISIBILITY = ["showPageNodes", "showTagNodes", "showFolderNodes", "showURLNodes", "showVirtualNodes", ...ATTACHMENT_VISIBILITY_KEYS, "showInferredNodes", "showCrossLinks"] as const;
export type ContentVisibilityKey = typeof COMMON_CONTENT_VISIBILITY[number] | "showNeighborCount" | "renderSiblings" | "showAttachments";
export type ContentVisibilityScope = "settings" | "lenses" | "document";
export type ContentVisibilityValues = Readonly<Partial<Record<ContentVisibilityKey, boolean>>>;

/** Return only boolean controls present in the invoking section, with their existing ownership. */
export function contentVisibilityKeys(scope: ContentVisibilityScope): readonly ContentVisibilityKey[] {
  if (scope === "document") return COMMON_CONTENT_VISIBILITY;
  return [...COMMON_CONTENT_VISIBILITY, scope === "settings" ? "showNeighborCount" : "renderSiblings"];
}

/** Stage explicit changed values together; an empty patch is a true no-op, including mixed-state repeats. */
export function contentVisibilityPatch(values: ContentVisibilityValues, scope: ContentVisibilityScope, enabled: boolean,
  selectedKey?: ContentVisibilityKey): Partial<Record<ContentVisibilityKey, boolean>> {
  const patch: Partial<Record<ContentVisibilityKey, boolean>> = {};
  const effective = {...values, ...captureAttachmentVisibility(values)};
  if (selectedKey !== undefined) {
    if (!contentVisibilityKeys(scope).includes(selectedKey) || Boolean(effective[selectedKey]) === enabled) return patch;
    if (enabled && values.showAttachments === false && ATTACHMENT_VISIBILITY_KEYS.some(key => key === selectedKey)) {
      // Lifting the legacy gate exposes just the selected category.
      Object.assign(patch, captureAttachmentVisibility(values), {showAttachments: true});
    }
    patch[selectedKey] = enabled;
    return patch;
  }
  for (const key of contentVisibilityKeys(scope)) if (effective[key] !== enabled) patch[key] = enabled;
  if (Object.keys(patch).length && values.showAttachments !== enabled) patch.showAttachments = enabled;
  return patch;
}
