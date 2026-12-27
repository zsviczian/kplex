/** Cache-only display of a node's vault location for canvas and saved navigation tooltips. */
import {graphFolderPath} from "../adapters/obsidian/graphFolder";
import {tagDisplayName} from "../core/graph/presentation";

/** Present legacy graph coordinates as paths visible in Obsidian. */
export function nodeTooltipPath(path: string | null): string | undefined {
  if (!path) return undefined;
  if (path.startsWith("tag:")) return `#${tagDisplayName(path, true).replace(/^#/, "")}`;
  if (path.startsWith("folder:")) return graphFolderPath({isFolder: true, path}) ?? path;
  return path;
}
