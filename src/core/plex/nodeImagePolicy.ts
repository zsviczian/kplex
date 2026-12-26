/**
 * Presentation-only consent policy for resolved node image destinations. The existing host link
 * resolver still owns accepted property syntax and local attachment resolution. This policy performs
 * no I/O and is shared by resolution and the final image DOM boundary; it grants no web-embed consent.
 * The display limits apply equally to static images and video frames.
 */

export const NODE_THUMBNAIL_SIZE = {
  nodeThumbnailSize: {min: 24, max: 96, step: 1, default: 48},
  nodeThumbnailHoverSize: {min: 100, max: 400, step: 1, default: 200},
} as const;

/** Clamp a saved or edited size in canvas pixels, using the slider's default when absent. */
export function nodeThumbnailSize(key: keyof typeof NODE_THUMBNAIL_SIZE, value: unknown): number {
  const {min, max, default: fallback} = NODE_THUMBNAIL_SIZE[key];
  return typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : fallback;
}

/** Recognize HTTP(S) destinations after link resolution, including decoded/local-looking values. */
export function isRemoteNodeImageSource(source: string): boolean {
  return /^https?:\/\//i.test(source.trim());
}

/**
 * Check the resolved destination (remote URL or Vault file path), never the host-generated resource
 * URL used to display a local attachment. Only an explicit boolean opt-in permits remote imagery.
 */
export function canDisplayNodeImage(destination: string, allowRemoteNodeImages: boolean): boolean {
  return !isRemoteNodeImageSource(destination) || allowRemoteNodeImages === true;
}
