/**
 * Canonical lexical tag paths shared by host identity construction, neutral dependency projection
 * and compiler hierarchy materialization. Paths describe raw tag spelling; opaque IDs, source
 * authority, semantic roles and persistence remain owned by their existing consumers.
 */

/** The navigation root has no native tag membership. */
export const TAG_ROOT_PATH = "tag:#";

export function isTopLevelTagPath(path: string): boolean {
  return path.startsWith("tag:") && path.length > 4 && path !== TAG_ROOT_PATH && !path.includes("/");
}

/** Preserve canonical segment trimming/empty filtering without retaining growing ancestor strings. */
export function canonicalTagParts(rawTag: string): string[] {
  return rawTag.replace(/^#/, "").split("/").map(
    /** Raw spellings retain provenance; only the explicit semantic coordinate trims segments. */
    part => part.trim()).filter(Boolean);
}

/** Validate a singular user-entered tag without inventing a slug or flattening a hierarchy.
 * Native authoring accepts Unicode letters, marks, numbers and symbols, but not a bare
 * ASCII number. Require nonempty hierarchy segments even where the native lexer is permissive.
 * One optional leading hashtag is cosmetic. */
export function noteTypeTag(value: string | null): string | null {
  const tag = value?.trim().replace(/^#/, "") ?? "";
  return tag && /^[\p{L}\p{M}\p{N}\p{S}_/-]+$/u.test(tag) && !/[+$^|<=>~`]/.test(tag) && !/^[0-9]+$/.test(tag)
    && !/^\/|\/$|\/\//.test(tag) ? tag : null;
}

/** Rename a tag subtree at segment boundaries while preserving descendant spelling. */
export function movedTagPath(value: string, from: string, to: string): string | null {
  const tag = value.replace(/^#/, ""), name = tag.toLowerCase(), source = from.toLowerCase();
  if (name !== source && !name.startsWith(`${source}/`)) return null;
  return `${value.startsWith("#") ? "#" : ""}${to}${tag.slice(from.length)}`;
}

/** A structural drop keeps the leaf name and replaces its parent. */
export function reparentedTagPath(source: string, parent: string | null): string | null {
  if (parent && movedTagPath(parent, source, source) !== null) return null;
  const leaf = source.slice(source.lastIndexOf("/") + 1);
  const destination = parent ? `${parent}/${leaf}` : leaf;
  return destination.toLowerCase() === source.toLowerCase() ? null : destination;
}

/** Normalize a host tag spelling and enumerate each complete ancestor through its leaf in order. */
export function* canonicalTagPaths(rawTag: string): IterableIterator<string> {
  let path = "";
  for (const name of canonicalTagParts(rawTag)) {
    path = path ? `${path}/${name}` : name;
    yield `tag:${path}`;
  }
}
