/**
 * Obsidian drag boundary for Plex nodes. Desktop links use the native DragManager; folders
 * use a private HTML drag payload that only Plex can turn into a physical move. Touch and
 * gate gestures remain caller-owned. Captured node identity and occurrence live for one
 * gesture. Reading a drop performs no enumeration, acquisition or writes.
 */
import type { App, TFolder } from "obsidian";
import type { NodeRef } from "../../core/plex/actions";
import { tagDisplayName } from "../../core/graph/presentation";
import type { GraphPage, LinkDirection, RelationType, Role } from "../../types";
import { actionNodeRef, resolveActionPage } from "./actionNode";
import { getDraggedFile, getDraggedFolder, singleFileExplorerDragCandidate } from "./fileExplorerDrag";
import { graphFolder, graphFolderPath } from "./graphFolder";
import {canonicalWebUrl, webUrlOrigin} from "./urlIdentity";

/** Captured canonical relationship context, never permission to mutate without current scene admission. */
export type NodeLinkDragRelationship = Readonly<{origin: NodeRef; role: Role; direction?: LinkDirection | null;
  relationType?: RelationType; typeDefinition?: string}>;

/** One displayed source and its existing canvas lifetime; no occurrence registry or graph snapshot is retained. */
export type NodeLinkDragOccurrence = Readonly<{id: string; current: () => boolean; relationship?: NodeLinkDragRelationship}>;

/** Native, transient source metadata; exact occurrence and owner distinguish an internal move from a copy. */
export type NodeLinkDragSource = Readonly<{
  kind: "kplex-node-link";
  owner: object;
  node: NodeRef;
  role: Role | "center";
  occurrence?: NodeLinkDragOccurrence;
}>;

type NativeDraggable = { type: string; title: string; icon: string; source?: unknown };
type DragManagerBridge = {
  draggable?: { source?: unknown } | null;
  dragLink?: (event: DragEvent, linktext: string, sourcePath: string, title?: string, source?: unknown) => NativeDraggable;
  onDragStart?: (event: DragEvent, draggable: NativeDraggable) => void;
  onDragEnd?: () => void;
};

// Tags have no verified native DragManager type. Keep only their current gesture identity here;
// plain HTML text travels through CodeMirror's ordinary external-text drop path.
const plainTagDrags = new WeakMap<App, NodeLinkDragSource>();

const canvasFolderDragType = "application/x-kplex-folder";
const canvasFolderDrags = new WeakMap<App, Readonly<{
  source: NodeLinkDragSource;
  folder: TFolder;
  path: string;
  token: string;
}>>();
let folderDragSequence = 0;

/** Feature-detect the reviewed unpublished API at one host boundary. */
function dragManager(app: App): DragManagerBridge | undefined {
  return (app as App & { dragManager?: DragManagerBridge }).dragManager;
}

/** Only persistent file, unresolved-link, URL and tag nodes have a meaningful outbound link. */
export function canDragNodeLink(page: GraphPage): boolean {
  return !page.transient && !page.isFolder;
}

/** A regular canvas can also export a persistent folder other than the vault root. */
export function canDragCanvasNode(page: GraphPage): boolean {
  const folderPath = graphFolderPath(page);
  return canDragNodeLink(page) || (!page.transient && folderPath !== null && folderPath !== "/");
}

/**
 * Start the drag synchronously during HTML dragstart. Native links use Obsidian's manager,
 * tags travel as plain text, and folders carry a private navigation and move token. Never claim
 * another drag's manager state or use a folder as an outbound link.
 * @returns The exact source token to retire on drag end, or null when no drag was accepted.
 */
export function startNodeLinkDrag(app: App, page: GraphPage, event: DragEvent, owner: object, role: Role | "center", title: string, sourcePath: string,
  occurrence?: NodeLinkDragOccurrence): NodeLinkDragSource | null {
  const manager = dragManager(app);
  if (!event.dataTransfer || !canDragCanvasNode(page) || manager?.draggable || plainTagDrags.has(app) || canvasFolderDrags.has(app)) return null;
  if (page.file && app.vault.getFileByPath(page.file.path) !== page.file) return null;
  const source: NodeLinkDragSource = { kind: "kplex-node-link", owner, node: actionNodeRef(page), role, ...(occurrence ? {occurrence} : {}) };
  try {
    if (page.isFolder) {
      const folder = graphFolder(app, page);
      if (!folder || !occurrence?.id) return null;
      const token = String(++folderDragSequence);
      event.dataTransfer.setData(canvasFolderDragType, token);
      event.dataTransfer.effectAllowed = "copyMove";
      canvasFolderDrags.set(app, {source, folder, path: folder.path, token});
      return source;
    }
    if (page.isTag) {
      event.dataTransfer.setData("text/plain", `#${tagDisplayName(page.path, true).replace(/^#/, "")}`);
      event.dataTransfer.effectAllowed = "copyLink";
      plainTagDrags.set(app, source);
      return source;
    }
    if (!manager?.onDragStart || !manager.dragLink) return null;
    const draggable = manager.dragLink(event, page.url ?? page.file?.path ?? page.path, sourcePath, title, source);
    manager.onDragStart(event, draggable);
    return nodeLinkDragSource(app) === source ? source : null;
  } catch {
    // A compatibility failure cannot erase a newer drag or propagate through React's event loop.
    finishNodeLinkDrag(app, source);
    return null;
  }
}

/** Read only this adapter's finite source shape from the host's currently active drag. */
export function nodeLinkDragSource(app: App): NodeLinkDragSource | null {
  const manager = dragManager(app), tag = plainTagDrags.get(app);
  if (tag && !manager?.draggable) return tag;
  if (tag) plainTagDrags.delete(app); // Another native drag cannot inherit stale tag authority.
  const source = manager?.draggable?.source;
  if (!source || typeof source !== "object" || !("kind" in source) || source.kind !== "kplex-node-link"
    || !("owner" in source) || !source.owner || typeof source.owner !== "object"
    || !("node" in source) || !source.node || typeof source.node !== "object"
    || !("role" in source) || typeof source.role !== "string") return null;
  const node = source.node as Partial<NodeRef>;
  if (typeof node.identity !== "string" || typeof node.path !== "string"
    || !["file", "url", "ghost", "tag"].includes(node.kind ?? "")) return null;
  return source as NodeLinkDragSource;
}

/** Check the owning gesture/occurrence lifetime only. Consumers must separately validate current canonical relationship context before permitting removal. */
export function isNodeLinkDragCurrent(source: NodeLinkDragSource | null): boolean {
  try {return Boolean(source?.occurrence && typeof source.occurrence.id === "string" && source.occurrence.id
    && typeof source.occurrence.current === "function" && source.occurrence.current());} catch {return false;}
}

/** Recognize both native Files folders and exact, live canvas folder drags. A retired
 * private payload stays handled so it cannot fall through to a generic link or import. */
export function readFolderDropSource(app: App, event: Pick<DragEvent, "dataTransfer" | "type">): {folder: TFolder | null; fromCanvas: boolean} | null {
  const nativeDrag = dragManager(app)?.draggable;
  if (!event.dataTransfer?.types?.includes(canvasFolderDragType)) {
    const folder = getDraggedFolder(app);
    return folder ? {folder: singleFileExplorerDragCandidate(nativeDrag) === folder ? folder : null, fromCanvas: false} : null;
  }
  const drag = canvasFolderDrags.get(app);
  // The browser exposes only the type while hovering. The drop must also present the
  // token from this exact gesture, including across documents within one Obsidian app.
  const folder = drag && !nativeDrag && isNodeLinkDragCurrent(drag.source)
    && drag.folder.path === drag.path && app.vault.getFolderByPath(drag.path) === drag.folder
    && (event.type !== "drop" || event.dataTransfer.getData(canvasFolderDragType) === drag.token) ? drag.folder : null;
  return {folder, fromCanvas: true};
}

/** Read the one URL from a browser URI-list. Comments carry no target identity. */
export function draggedHttpUrl(event?: Pick<DragEvent, "dataTransfer">): string | null {
  const uris = event?.dataTransfer?.getData("text/uri-list").split(/\r?\n/).map(line => line.trim())
    .filter(line => line && !line.startsWith("#"));
  if (uris?.length !== 1) return null;
  const [url] = uris;
  return /^https?:\/\/\S+$/i.test(url) && webUrlOrigin(url) ? url : null;
}

/** Resolve exact native files, captured Plex identities and single existing web/tag links without scans, parsing note bodies or creating targets. Selected cold files may use the existing physical-search facade; only accepted navigation materializes them. */
export function draggedGraphPage(app: App, read: {get(path: string): GraphPage | undefined; getVaultSearchPage?(path: string): GraphPage | null | undefined}, event?: Pick<DragEvent, "dataTransfer">): GraphPage | null {
  if (event?.dataTransfer?.types?.includes(canvasFolderDragType)) return null;
  const source = nodeLinkDragSource(app);
  if (source) {
    const page = resolveActionPage({get: identity => read.get(identity) ?? read.getVaultSearchPage?.(identity) ?? undefined}, source.node);
    return page && (!page.file || app.vault.getFileByPath(page.file.path) === page.file) ? page : null;
  }
  const file = getDraggedFile(app);
  if (file) return read.get(file.path) ?? read.getVaultSearchPage?.(file.path) ?? null;
  const native = dragManager(app)?.draggable;
  // An actual resolved file wins above: its #heading is not a tag. Accept only an unambiguous
  // single tag from the known native link shape or ordinary text when no native drag owns it.
  const link = native && "type" in native && native.type === "link" && "linktext" in native && typeof native.linktext === "string"
    && "sourcePath" in native && typeof native.sourcePath === "string" && !("file" in native && native.file) ? native.linktext : null;
  const text = link ?? (!native ? draggedHttpUrl(event) ?? event?.dataTransfer?.getData("text/plain") : null);
  if (!text) return null;
  if (/^https?:\/\/\S+$/i.test(text) && webUrlOrigin(text)) {
    const page = read.get(canonicalWebUrl(text));return page?.url && !page.transient ? page : null;
  }
  if (!/^#[^\s#[\]|]+$/u.test(text)) return null;
  const page = read.get(`tag:${text.slice(1)}`);
  return page?.isTag && !page.transient ? page : null;
}

/** Retire only the exact accepted source; native global dragend may already have cleaned it up. */
export function finishNodeLinkDrag(app: App, source: NodeLinkDragSource | null): void {
  if (source && canvasFolderDrags.get(app)?.source === source) canvasFolderDrags.delete(app);
  if (source && plainTagDrags.get(app) === source) plainTagDrags.delete(app);
  const manager = dragManager(app);
  if (source && manager?.draggable?.source === source) manager.onDragEnd?.();
}
