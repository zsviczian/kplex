/** Bind standard Canvas records to exact current canonical identities without reading note
 * bodies or deriving ontology. New special cards receive localized standard Canvas text.
 * The adapter carries existing native records even when their cards or edges are folded or
 * cannot be represented in the shared graph scene. */
import type {App, TFile} from "obsidian";
import {nodeId, type NodeId} from "../../../core/graph/model";
import {LinkDirection, type Role} from "../../../core/graph/relations";
import {tagDisplayName} from "../../../core/graph/presentation";
import {ELASTIC_CANVAS_LIMITS, ElasticCanvasFormatError, type ElasticCanvasCard, type ElasticCanvasDecoded, type ElasticCanvasDocument,
  type ElasticCanvasEdge, type ElasticCanvasReference} from "../../../core/plex/views/elastic/canvasCodec";
import {createElasticDocument, ELASTIC_SUPPORT_ROLES, elasticVisibleMembers, type ElasticAnnotation, type ElasticDocument,
  type ElasticFrontier, type ElasticLocalEdge, type ElasticMember,
  type ElasticRoleFrontier} from "../../../core/plex/views/elastic/document";
import {collectElasticEdges} from "../../../core/plex/views/elastic/definition";
import {graphFolder} from "../../../adapters/obsidian/graphFolder";
import {canonicalWebUrl, isObsidianUri, webUrlOrigin} from "../../../adapters/obsidian/urlIdentity";
import type {Translator} from "../../../lang";
import type {GraphPage} from "../../../types";
import type {PlexViewRead} from "../../../core/plex/views/contracts";

type Binding = Readonly<{reference: ElasticCanvasReference; file?: TFile; localPage?: GraphPage}>;
type PageLookup = (path: string) => GraphPage | undefined;
type NativeLabel = "elastic.nativeFolderLabel" | "elastic.nativeTagLabel" | "elastic.nativePlaceholderLabel";

/** Leave space for the type prefix when a new label reaches the codec's reference limit.
 * The stored target path always keeps its full identity. */
function nativeCardLabel(translate: Translator, key: NativeLabel, name: string): string {
  const label = translate(key, {name});
  const limit = ELASTIC_CANVAS_LIMITS.reference;
  if (label.length <= limit) return label;
  const budget = limit - translate(key, {name: "…"}).length;
  const last = name.charCodeAt(budget - 1);
  const end = last >= 0xd800 && last <= 0xdbff ? budget - 1 : budget;
  return translate(key, {name: name.slice(0, end) + "…"});
}

/** Create a document-local HTTP(S) page using the existing canonical and eligibility rules.
 * It carries no semantic incidence, native identity or authority to materialize an index page. */
export function elasticWebPage(raw: string): GraphPage | undefined {
  const text = raw.trim();
  if (!/^https?:\/\/\S+$/iu.test(text) || !webUrlOrigin(text)) return undefined;
  const url = canonicalWebUrl(text);
  return {path: url, file: null, name: url, url, isFolder: false, isTag: false, mtime: null,
    neighbours: new Map(), aliases: [], tags: [], noteType: null, primaryStyleTag: null, styleTags: [], maxLabelLength: 0};
}

/** A saved tag or placeholder supplies its own identity while the graph is cold. */
function savedReferencePage(reference: ElasticCanvasReference): GraphPage | undefined {
  if (reference.kind === "link") return elasticWebPage(reference.url);
  if (reference.kind !== "tag" && reference.kind !== "placeholder" && reference.kind !== "virtual") return undefined;
  const isTag = reference.kind === "tag";
  const {path} = reference;
  const name = isTag ? tagDisplayName(path, true) : path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/i, "") || path;
  return {path, name, file: null, url: null, isFolder: false, isTag, mtime: null,
    neighbours: new Map(), aliases: [], tags: [], noteType: null, primaryStyleTag: null, styleTags: [], maxLabelLength: 0};
}

/** A new graph binding supplies its exact identity and a readable native text fallback for
 * types outside JSON Canvas. Existing card records retain their original native text. */
export function elasticReference(app: App, page: GraphPage, translate: Translator): Binding | null {
  if (page.transient) return null;
  if (page.file) {
    return app.vault.getFileByPath(page.file.path) === page.file
      ? {reference: {kind: "file", path: page.file.path}, file: page.file}
      : null;
  }
  if (page.url) return {reference: {kind: "link", url: page.url}, localPage: elasticWebPage(page.url)};
  // The graph can shorten tag labels. Native Canvas needs the full name to distinguish nested tags.
  if (page.isTag) {
    const tag = tagDisplayName(page.path, true);
    return {reference: {kind: "tag", path: page.path,
      label: nativeCardLabel(translate, "elastic.nativeTagLabel", tag.startsWith("#") ? tag : "#" + tag)}};
  }
  if (page.isFolder) {
    const folder = graphFolder(app, page);
    return folder ? {reference: {kind: "folder", path: folder.path || "/",
      label: nativeCardLabel(translate, "elastic.nativeFolderLabel", page.name)}} : null;
  }
  return {reference: {kind: "placeholder", path: page.path,
    label: nativeCardLabel(translate, "elastic.nativePlaceholderLabel", page.name)}};
}

/** Resolve documented standard paths and individually typed special references. A file can
 * bind before its source is indexed, using only the captured exact Vault identity. */
function resolveReference(app: App, lookup: PageLookup, reference: ElasticCanvasReference): NodeId | null {
  switch (reference.kind) {
    case "file": return app.vault.getFileByPath(reference.path) ? nodeId(reference.path) : null;
    case "folder": {
      const folder = reference.path === "/" ? app.vault.getRoot() : app.vault.getFolderByPath(reference.path);
      return folder ? nodeId(!folder.path || folder.path === "/" ? "folder:/" : "folder:" + folder.path) : null;
    }
    case "link": {
      const local = elasticWebPage(reference.url);
      if (!local && !isObsidianUri(reference.url)) return null;
      const canonical = lookup(local?.path ?? reference.url);
      if (canonical?.url && !canonical.transient) return nodeId(canonical.path);
      return local ? nodeId(local.path) : null;
    }
    case "tag": return lookup(reference.path)?.isTag || reference.path.startsWith("tag:") && reference.path.length > 4
      ? nodeId(reference.path) : null;
    case "virtual":
    case "placeholder": {
      const page = lookup(reference.path);
      return !page || !page.file && !page.isFolder && !page.isTag && !page.url ? nodeId(reference.path) : null;
    }
    default: return null;
  }
}

/** Keep Canvas arrow endpoints as local presentation, without creating semantic authority. */
function localDirection(edge: ElasticCanvasEdge): LinkDirection | null {
  if (edge.fromEnd === "arrow") return edge.toEnd === "arrow" ? LinkDirection.BOTH : LinkDirection.FROM;
  return edge.toEnd === "arrow" ? LinkDirection.TO : null;
}

/** Native Canvas groups are passive regions. */
function nativeAnnotation(card: ElasticCanvasCard, scale: number): ElasticAnnotation | undefined {
  const {reference} = card;
  if (reference.kind !== "group") return undefined;
  return {label: reference.label?.slice(0, 128) ?? "",
    width: (card.width ?? 260) / scale, height: (card.height ?? 100) / scale};
}

/** Keep a stable document-local URL facade until that exact binding is replaced or discarded. */
function admittedCanvasBinding(app: App, reference: ElasticCanvasReference): Binding {
  const file = reference.kind === "file" ? app.vault.getFileByPath(reference.path) ?? undefined : undefined;
  const localPage = savedReferencePage(reference);
  return {reference, file, localPage};
}

/** Preserve native standard card order and unresolved cards, including duplicate file cards. */
export function readElasticDocument(app: App, lookup: PageLookup, saved: ElasticCanvasDecoded): {
  document: ElasticDocument; byNode: Map<NodeId, Binding>; records: Map<string, ElasticCanvasCard>;
} {
  const members = new Map<string, ElasticMember>(), frontiers = new Map<string, ElasticFrontier>();
  const byNode = new Map<NodeId, Binding>(), records = new Map<string, ElasticCanvasCard>();
  const savedDocument = saved.document;
  for (const card of savedDocument.cards) {
    const canonical = resolveReference(app, lookup, card.reference);
    const scale = savedDocument.scale ?? 1, annotation = nativeAnnotation(card, scale);
    const textCard = card.reference.kind === "text" ? {markdown: card.reference.text,
      width: (card.width ?? 280) / scale, height: (card.height ?? 280) / scale, ...(card.folded ? {folded: true} : {})} : undefined;
    members.set(card.id, {id: card.id, nodeId: canonical, position: {x: card.x, y: card.y}, parent: card.parent,
      anchored: card.anchored, ...(annotation ? {annotation} : {}), ...(textCard ? {textCard} : {})});
    records.set(card.id, card);
    if (canonical !== null && !byNode.has(canonical)) byNode.set(canonical, admittedCanvasBinding(app, card.reference));
  }
  for (const frontier of savedDocument.frontiers) {
    const roles = new Map<Role, ElasticRoleFrontier>();
    for (const row of frontier.roles) {
      roles.set(row.role, {children: row.children, cursor: row.cursor ?? row.children.length, complete: row.complete === true});
    }
    frontiers.set(frontier.id, {active: frontier.active, roles});
  }
  const localEdges = new Map<string, ElasticLocalEdge>();
  for (const edge of savedDocument.edges) if (edge.kind === "local") {
    localEdges.set(edge.id, {id: edge.id, from: edge.from, to: edge.to, label: edge.label, direction: localDirection(edge),
      fromSide: edge.fromSide, toSide: edge.toSide});
  }
  const suppressed = new Set<NodeId>();
  for (const ref of savedDocument.suppressed) {
    const id = resolveReference(app, lookup, ref);
    if (id !== null) {
      suppressed.add(id);
      if (!byNode.has(id)) byNode.set(id, admittedCanvasBinding(app, ref));
    }
  }
  const document = {...createElasticDocument(), members, frontiers, localEdges, suppressed,
    seeds: new Set(savedDocument.seeds), suppressedEdges: new Set(savedDocument.suppressedEdges)};
  return {document, byNode, records};
}

/** For an already captured native file, a rename updates its path and preserves the subpath. */
function currentReference(reference: ElasticCanvasReference, binding?: Binding): ElasticCanvasReference {
  if (reference.kind === "file" && binding?.file && reference.path !== binding.file.path) return {...reference, path: binding.file.path};
  return reference;
}

/** Save exact file dimensions and subpaths from the last admitted native record. A missing
 * binding with no prior record fails the save instead of silently omitting a card. */
function savedCard(member: ElasticMember, visible: boolean, records: ReadonlyMap<string, ElasticCanvasCard>,
  bindings: ReadonlyMap<NodeId, Binding>, scale: number): ElasticCanvasCard {
  const prior = records.get(member.id), bound = member.nodeId === null ? undefined : bindings.get(member.nodeId);
  const text = member.textCard;
  const resized = text && (!prior || text.width * scale !== prior.width || text.height * scale !== prior.height);
  const reference = text ? {kind: "text" as const, text: text.markdown}
    : prior?.reference.kind === "text" && bound ? bound.reference : prior?.reference ?? bound?.reference;
  if (!reference) throw new ElasticCanvasFormatError("format");
  return {id: member.id, reference: currentReference(reference, bound), x: member.position.x, y: member.position.y,
    width: prior?.width, height: prior?.height, folded: text?.folded,
    ...(resized ? {worldSize: {width: text.width, height: text.height}} : {}),
    parent: member.parent, anchored: member.anchored, visible};
}

/** Canvas arrow endpoints are mapped from actual relation/local arrow direction. */
function nativeArrows(direction?: LinkDirection | null): Pick<ElasticCanvasEdge, "fromEnd" | "toEnd"> {
  return {fromEnd: direction === LinkDirection.FROM || direction === LinkDirection.BOTH ? "arrow" : "none",
    toEnd: direction === LinkDirection.TO || direction === LinkDirection.BOTH ? "arrow" : "none"};
}

/** Keep old edge styling if the user hasn't edited it in K-Plex. Unknown fields round-trip
 * through the codec's preserved raw edge record, including for hidden edges and Save As. */
function savedLocalEdge(edge: ElasticLocalEdge, prior?: ElasticCanvasEdge): ElasticCanvasEdge {
  const base = prior?.kind === "local" ? prior : undefined;
  const arrows = base && localDirection(base) === (edge.direction ?? null) ? {} : nativeArrows(edge.direction);
  return {...base, id: edge.id, from: edge.from, to: edge.to, kind: "local", label: edge.label,
    fromSide: edge.fromSide, toSide: edge.toSide, ...arrows};
}

/** Preserve native edge order, folded standard records and stable projection direction.
 * Only new canonical edges are limited to the currently visible, proven graph. */
function savedEdges(document: ElasticDocument, visible: ReadonlySet<string>, base: ElasticCanvasDecoded | undefined, read: PlexViewRead): ElasticCanvasEdge[] {
  /** Folding changes visibility without changing edge ownership. The codec writes hidden edges separately. */
  const hasEndpoints = (edge: {from: string; to: string}): boolean => document.members.has(edge.from) && document.members.has(edge.to);
  const edges = new Map<string, ElasticCanvasEdge>();
  for (const previous of base?.document.edges ?? []) {
    const local = document.localEdges.get(previous.id);
    if (local && hasEndpoints(local)) edges.set(local.id, savedLocalEdge(local, previous));
    else if (previous.kind === "projected" && hasEndpoints(previous)
      && !document.suppressedEdges.has(previous.id)) edges.set(previous.id, previous);
  }
  for (const edge of document.localEdges.values()) {
    if (hasEndpoints(edge) && !edges.has(edge.id)) edges.set(edge.id, savedLocalEdge(edge));
  }
  const canonicals = [], primary = new Set<NodeId>();
  for (const member of document.members.values()) {
    if (member.nodeId === null || primary.has(member.nodeId) || !visible.has(member.id) || !read.node(member.nodeId)) continue;
    primary.add(member.nodeId);
    canonicals.push({...member, nodeId: member.nodeId});
  }
  const projection = collectElasticEdges(document, canonicals, read, 20_000).edges;
  if (read.isCurrent()) for (const edge of projection) {
    if (edge.kind !== "semantic" || edges.has(edge.id)) continue;
    const {role, definition, direction} = edge.relation;
    edges.set(edge.id, {id: edge.id, from: edge.source, to: edge.target, kind: "projected", role,
      label: definition, ontology: definition, ...nativeArrows(direction)});
  }
  return [...edges.values()];
}

/** A file subpath and descriptive label are presentation, not suppression identity. */
function referenceKey(reference: ElasticCanvasReference): string {
  switch (reference.kind) {
    case "link": return JSON.stringify([reference.kind, reference.url]);
    case "text": return JSON.stringify([reference.kind, reference.text]);
    case "group": return JSON.stringify([reference.kind, reference.label]);
    case "unknown": return JSON.stringify([reference.kind, reference.type]);
    default: return JSON.stringify([reference.kind, reference.path]);
  }
}

/** Preserve unbound native suppressions while removing only suppressions explicitly cleared
 * by an exact resolved member. A retargeted file carries its new native path. */
function savedSuppressions(document: ElasticDocument, bindings: ReadonlyMap<NodeId, Binding>,
  base: ElasticCanvasDecoded | undefined): readonly ElasticCanvasReference[] {
  const resolved = new Set<string>(), active = new Map<string, ElasticCanvasReference>();
  for (const [id, binding] of bindings) {
    const reference = currentReference(binding.reference, binding);
    resolved.add(referenceKey(binding.reference));
    resolved.add(referenceKey(reference));
    if (document.suppressed.has(id)) active.set(referenceKey(reference), reference);
  }
  const result = new Map<string, ElasticCanvasReference>();
  // Maintain the original order of unrelated, unavailable and still-suppressed references.
  for (const ref of base?.document.suppressed ?? []) {
    const key = referenceKey(ref), replacement = active.get(key);
    if (!resolved.has(key)) result.set(key, ref);
    else if (replacement) result.set(key, replacement);
  }
  for (const [key, ref] of active) if (!result.has(key)) result.set(key, ref);
  return [...result.values()];
}

/** Serialize user-authored membership and standard nodes, with only bounded cached semantic reads. */
export function writeElasticDocument(document: ElasticDocument, id: string, records: ReadonlyMap<string, ElasticCanvasCard>,
  bindings: ReadonlyMap<NodeId, Binding>, base: ElasticCanvasDecoded | undefined, read: PlexViewRead, attention?: string): ElasticCanvasDocument {
  const visible = elasticVisibleMembers(document), cards: ElasticCanvasCard[] = [];
  for (const row of document.members.values()) cards.push(savedCard(row, visible.has(row.id), records, bindings, base?.document.scale ?? 1));
  return {id, scale: base?.document.scale, cards, edges: savedEdges(document, visible, base, read),
    seeds: [...document.seeds],
    frontiers: [...document.frontiers].map(/** Only authored and existing discovery support is serialized. */ ([id, frontier]) => ({id, active: frontier.active,
      roles: ELASTIC_SUPPORT_ROLES.flatMap(/** Keep canonical role order independently of visual geometry. */ role => {
        const input = frontier.roles.get(role);
        return input ? [{role, ...input}] : [];
      })})),
    suppressed: savedSuppressions(document, bindings, base), suppressedEdges: [...document.suppressedEdges],
    attention, lens: base?.document.lens};
}
