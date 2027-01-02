/** Immutable Elastic Canvas membership, discovery support, and world geometry. Canonical
 * relationships, attention and the camera remain outside this document. The owning session
 * may use unchanged references for no-op detection and retain prior revisions for Undo. */
import type {NodeId} from "../../../graph/model";
import type {LinkDirection, Role} from "../../../graph/relations";
import type {PhysicalPort, ViewPoint} from "../contracts";
import {DEFAULT_ELASTIC_TEXT_SIZE} from "./canvasGeometry";
import {ELASTIC_WORLD_BOUND, ElasticPlacementIndex, placeElasticCard, validElasticPosition,
  type ElasticSize, type ElasticSpatialIndex} from "./spatial";

export const ELASTIC_LIMITS = {members: 5000, scene: 2048, supportLinks: 30_000, edges: 20_000, expansionBatch: 48} as const;
export const ELASTIC_RELATION_ROLES = ["parent", "child", "left", "right", "previous", "next"] as const satisfies readonly Role[];
export type ElasticRole = typeof ELASTIC_RELATION_ROLES[number];
/** Preserve the legacy derived role in imported support without admitting it as a new semantic relation. */
export const ELASTIC_SUPPORT_ROLES = [...ELASTIC_RELATION_ROLES, "sibling"] as const;

/** Passive native Canvas groups have no canonical identity or interaction authority. */
export type ElasticAnnotation = Readonly<ElasticSize & {label: string; description?: string}>;
/** Markdown and dimensions are owned solely by the Canvas document. */
export type ElasticTextCard = Readonly<ElasticSize & {markdown: string; folded?: boolean}>;

/** Folding changes the card's footprint, while native Canvas keeps its full dimensions. */
export function elasticTextCardSize(card: ElasticTextCard): ElasticSize {
  return card.folded ? {width: card.width, height: Math.min(card.height, 40)} : card;
}

/** The header uses the first nonempty Markdown line, without a leading heading marker. */
export function elasticTextCardSummary(markdown: string): string {
  return markdown.trimStart().split(/\r?\n/, 1)[0].replace(/^#{1,6}\s+/, "").trim().slice(0, 160);
}

/** A card retains its stable identity, position and independently resolved canonical binding. */
export type ElasticMember = Readonly<{
  id: string;
  nodeId: NodeId | null;
  position: ViewPoint;
  parent?: string;
  anchored?: boolean;
  annotation?: ElasticAnnotation;
  textCard?: ElasticTextCard;
}>;
export type ElasticRoleFrontier = Readonly<{children: readonly string[]; cursor: number; complete: boolean}>;
export type ElasticFrontier = Readonly<{active: boolean; roles: ReadonlyMap<Role, ElasticRoleFrontier>}>;
export type ElasticLocalEdge = Readonly<{id: string; from: string; to: string; label?: string; direction?: LinkDirection | null;
  fromSide?: PhysicalPort; toSide?: PhysicalPort}>;
export type ElasticDocument = Readonly<{
  members: ReadonlyMap<string, ElasticMember>;
  seeds: ReadonlySet<string>;
  frontiers: ReadonlyMap<string, ElasticFrontier>;
  suppressed: ReadonlySet<NodeId>;
  localEdges: ReadonlyMap<string, ElasticLocalEdge>;
  suppressedEdges: ReadonlySet<string>;
}>;

export type ElasticExpansionCandidate = Readonly<{id: string; nodeId: NodeId; size?: ElasticSize}>;
export type ElasticExpansionPage = Readonly<{
  role: ElasticRole;
  candidates: readonly ElasticExpansionCandidate[];
  /** A host-owned bounded prefix cursor. Geometry changes never advance this cursor. */
  cursor: number;
  complete: boolean;
}>;
export type ElasticMovementItem = Readonly<{id: string; position: ViewPoint; weight: number}>;
export type ElasticMovementDepth = 0 | 1 | 2;
export type ElasticMovementConnections = Readonly<{
  /** Genuine semantic connections already admitted by the current scene. */
  projected: readonly Readonly<{source: string; target: string}>[];
  /** Share the current view filters for endpoints outside the mounted viewport. */
  presents: (node: NodeId) => boolean;
}>;

/** Optional measurements are reused from the shared node/editor measurement pipeline. */
export type ElasticMeasurements = ReadonlyMap<string, ElasticSize>;
const EMPTY_FRONTIER: ElasticFrontier = {active: false, roles: new Map()};
const EMPTY_ROLE: ElasticRoleFrontier = {children: [], cursor: 0, complete: false};

type ElasticDocumentRead = {
  primary: ReadonlyMap<NodeId, ElasticMember>;
  visible?: ReadonlySet<string>;
  index?: ElasticSpatialIndex;
};
const reads = new WeakMap<ElasticDocument, ElasticDocumentRead>();

/** One document revision can share canonical lookups across navigation, admission and movement. */
function documentRead(exploration: ElasticDocument): ElasticDocumentRead {
  const previous = reads.get(exploration);
  if (previous) return previous;
  const primary = new Map<NodeId, ElasticMember>();
  for (const member of exploration.members.values()) if (member.nodeId !== null && !primary.has(member.nodeId)) primary.set(member.nodeId, member);
  const read: ElasticDocumentRead = {primary};
  reads.set(exploration, read);
  return read;
}

/** Start a fresh per-canvas exploration. Attention changes do not replace this document. */
export function createElasticDocument(seed?: ElasticMember): ElasticDocument {
  const exploration: ElasticDocument = {
    members: new Map(), seeds: new Set(), frontiers: new Map(), suppressed: new Set(), localEdges: new Map(), suppressedEdges: new Set(),
  };
  return seed?.id && validElasticPosition(seed.position)
    ? {...exploration, members: new Map([[seed.id, {...seed, parent: undefined}]]), seeds: new Set([seed.id])}
    : exploration;
}

/** Find the primary card without interpreting a canonical identity as a path or a kind. */
export function elasticMemberByNodeId(exploration: ElasticDocument, id: NodeId): ElasticMember | undefined {
  return documentRead(exploration).primary.get(id);
}

/** Return current persisted frontier details or the initial empty state for an unexplored card. */
export function elasticFrontier(exploration: ElasticDocument, id: string): ElasticFrontier {
  return exploration.frontiers.get(id) ?? EMPTY_FRONTIER;
}

/** Reuse the same bounded role cursor when a user explicitly requests another batch. */
export function elasticRoleFrontier(exploration: ElasticDocument, id: string, role: Role): ElasticRoleFrontier {
  return elasticFrontier(exploration, id).roles.get(role) ?? EMPTY_ROLE;
}

/** Seed/anchor insertion order gives a stable tie break for alternative support paths. */
function visibilityRoots(exploration: ElasticDocument): Set<string> {
  const roots = new Set(exploration.seeds);
  for (const member of exploration.members.values()) if (member.anchored) roots.add(member.id);
  return roots;
}

/** Add valid outgoing discovery support in configured role order, independent of movement parenting. */
function appendSupport(frontier: ElasticFrontier, append: (child: string) => void): void {
  for (const role of ELASTIC_SUPPORT_ROLES) {
    for (const child of frontier.roles.get(role)?.children ?? []) append(child);
  }
}

/**
 * Visible membership is reachability through open discovery frontiers. An alternate
 * expanded frontier keeps a node visible even if its movement parent is folded.
 * A visited set bounds cycles, including cycles with no connection to a seed.
 */
export function elasticVisibleMembers(exploration: ElasticDocument): ReadonlySet<string> {
  const read = documentRead(exploration);
  if (read.visible) return read.visible;
  const visible = new Set<string>(), queue: string[] = [];
  /** Add each still-admitted card once. Suppressed canonical nodes require an explicit add. */
  const admit = (id: string): void => {
    const member = exploration.members.get(id);
    if (!member || visible.has(id) || member.nodeId !== null && exploration.suppressed.has(member.nodeId)) return;
    visible.add(id);
    queue.push(id);
  };
  for (const id of visibilityRoots(exploration)) admit(id);
  for (let cursor = 0; cursor < queue.length; cursor++) {
    const frontier = exploration.frontiers.get(queue[cursor]);
    if (frontier?.active) appendSupport(frontier, admit);
  }
  read.visible = visible;
  return visible;
}

/** Index current visible geometry once per committed revision. Measured placement can use a
 * short-lived alternate index that includes the actual editor/card envelopes. */
export function elasticSpatialIndex(exploration: ElasticDocument, measurements?: ElasticMeasurements): ElasticSpatialIndex {
  const read = documentRead(exploration);
  if (!measurements && read.index) return read.index;
  const index = placementIndex(exploration, measurements);
  if (!measurements) read.index = index;
  return index;
}

/** Placement inserts in the same index while laying out the rest of the explicit batch. */
function placementIndex(exploration: ElasticDocument, measurements?: ElasticMeasurements): ElasticPlacementIndex {
  const rows: ElasticMember[] = [];
  for (const id of elasticVisibleMembers(exploration)) {
    const member = exploration.members.get(id);
    if (member) rows.push(member);
  }
  return new ElasticPlacementIndex(rows.map(/** Use visible measured geometry, including large editor cards. */
    member => ({id: member.id, position: member.position,
      size: measurements?.get(member.id) ?? (member.textCard ? elasticTextCardSize(member.textCard) : member.annotation)})));
}

/** Place a document-local Markdown card without admitting a semantic node or scope. */
export function addElasticTextCard(exploration: ElasticDocument, id: string, origin: ViewPoint,
  measurements?: ElasticMeasurements, exact = false): ElasticDocument {
  if (!id || exploration.members.has(id) || exploration.members.size >= ELASTIC_LIMITS.members || !validElasticPosition(origin)) return exploration;
  const textCard: ElasticTextCard = {markdown: "", ...DEFAULT_ELASTIC_TEXT_SIZE};
  const position = exact ? origin : placeElasticCard(elasticSpatialIndex(exploration, measurements), origin, textCard);
  return {...exploration, members: new Map([...exploration.members, [id, {id, nodeId: null, position, textCard}]]),
    seeds: new Set([...exploration.seeds, id])};
}

/** Keep the same card and geometry while updating its authored source. */
export function editElasticTextCard(exploration: ElasticDocument, id: string, markdown: string): ElasticDocument {
  const member = exploration.members.get(id);
  if (!member?.textCard || member.textCard.markdown === markdown) return exploration;
  const members = new Map(exploration.members);
  members.set(id, {...member, textCard: {...member.textCard, markdown}});
  return {...exploration, members};
}

/** Commit one document-local size or fold change without affecting membership or connections. */
export function updateElasticTextCardLayout(exploration: ElasticDocument, id: string,
  change: Pick<ElasticTextCard, "folded"> | (ElasticSize & {position: ViewPoint})): ElasticDocument {
  const member = exploration.members.get(id);
  if (!member?.textCard) return exploration;
  const {textCard} = member;
  if ("position" in change) {
    const {position, width, height} = change;
    if (!validElasticPosition(position) || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0
      || (width === textCard.width && height === textCard.height)) return exploration;
    return {...exploration, members: new Map(exploration.members).set(id, {...member, position, textCard: {...textCard, width, height}})};
  }
  if (Boolean(textCard.folded) === Boolean(change.folded)) return exploration;
  return {...exploration, members: new Map(exploration.members).set(id, {...member, textCard: {...textCard, folded: change.folded}})};
}

/** Change the exact card to a file and retire only connections already saved as relationships. */
export function promoteElasticTextCard(exploration: ElasticDocument, id: string, nodeId: NodeId,
  savedEdges: ReadonlySet<string>): ElasticDocument {
  const member = exploration.members.get(id);
  if (!member?.textCard || elasticMemberByNodeId(exploration, nodeId)) return exploration;
  const members = new Map(exploration.members);
  members.set(id, {...member, nodeId, textCard: undefined});
  const localEdges = new Map(exploration.localEdges);
  for (const edgeId of savedEdges) {
    const edge = localEdges.get(edgeId);
    if (edge && (edge.from === id || edge.to === id)) localEdges.delete(edgeId);
  }
  const suppressed = new Set(exploration.suppressed);
  suppressed.delete(nodeId);
  return {...exploration, members, localEdges, suppressed};
}

/** Update only explicitly selected disclosure state. Existing discovery and positions survive folds. */
export function setElasticFrontierOpen(exploration: ElasticDocument, id: string, active: boolean): ElasticDocument {
  if (!exploration.members.has(id)) return exploration;
  const frontier = elasticFrontier(exploration, id);
  if (frontier.active === active) return exploration;
  const frontiers = new Map(exploration.frontiers);
  frontiers.set(id, {...frontier, active});
  return {...exploration, frontiers};
}

/**
 * Reveal an exact existing card through a stable shortest discovery path. Opening an
 * existing route keeps movement ownership, positions and alternate discovery support.
 * An orphan can be restored by an explicit navigation that promotes it to a seed.
 */
export function revealElasticMember(exploration: ElasticDocument, id: string): ElasticDocument {
  const member = exploration.members.get(id);
  if (!member || elasticVisibleMembers(exploration).has(id)) return exploration;
  const queue: string[] = [];
  const previous = new Map<string, string | null>();
  /** Unseen records are traversed exactly once, even through cycle-closing alternate routes. */
  const admit = (child: string, parent: string | null): void => {
    const target = exploration.members.get(child);
    if (!target || previous.has(child) || target.nodeId !== null && exploration.suppressed.has(target.nodeId) && child !== id) return;
    previous.set(child, parent);
    queue.push(child);
  };
  for (const root of visibilityRoots(exploration)) admit(root, null);
  for (let cursor = 0; cursor < queue.length && !previous.has(id); cursor++) {
    const parent = queue[cursor], frontier = exploration.frontiers.get(parent);
    if (frontier) appendSupport(frontier, /** Reveal may walk closed support without admitting new cards. */ child => admit(child, parent));
  }
  let seeds = exploration.seeds, frontiers = exploration.frontiers;
  if (!previous.has(id)) seeds = new Set([...seeds, id]);
  else {
    const updated = new Map(frontiers);
    for (let parent = previous.get(id); parent; parent = previous.get(parent)) {
      const frontier = updated.get(parent);
      if (frontier && !frontier.active) updated.set(parent, {...frontier, active: true});
    }
    frontiers = updated;
  }
  let suppressed = exploration.suppressed;
  if (member.nodeId !== null && suppressed.has(member.nodeId)) {
    const updated = new Set(suppressed);
    updated.delete(member.nodeId);
    suppressed = updated;
  }
  return {...exploration, seeds, frontiers, suppressed};
}

/** Explicit nonmember navigation adds an independent seed near the camera without authoring
 * a semantic relationship. An exact native drop may retain its requested point. */
export function addElasticSeed(exploration: ElasticDocument, candidate: ElasticExpansionCandidate, origin: ViewPoint,
  measurements?: ElasticMeasurements, exact = false): ElasticDocument {
  const existing = elasticMemberByNodeId(exploration, candidate.nodeId);
  if (existing) return revealElasticMember(exploration, existing.id);
  if (!candidate.id || exploration.members.has(candidate.id) || exploration.members.size >= ELASTIC_LIMITS.members || !validElasticPosition(origin)) return exploration;
  const position = exact ? origin : placeElasticCard(elasticSpatialIndex(exploration, measurements), origin, candidate.size);
  const members = new Map(exploration.members);
  members.set(candidate.id, {id: candidate.id, nodeId: candidate.nodeId, position});
  const suppressed = new Set(exploration.suppressed);
  suppressed.delete(candidate.nodeId);
  return {...exploration, members, seeds: new Set([...exploration.seeds, candidate.id]), suppressed};
}

/** Count stored supports, including folded history, to bound traversals independently of cards. */
function supportCount(exploration: ElasticDocument): number {
  let total = 0;
  for (const frontier of exploration.frontiers.values()) for (const role of frontier.roles.values()) total += role.children.length;
  return total;
}

/**
 * Admit explicit cached expansion pages in one immutable commit. Ordered action inputs arrive
 * from the shared semantic/lens owner. Existing nodes and alternate support never move or
 * change first-discovery ownership, and a cached publication never grows the document itself.
 */
export function expandElasticFrontier(exploration: ElasticDocument, sourceId: string, pages: readonly ElasticExpansionPage[],
  measurements?: ElasticMeasurements): ElasticDocument {
  const source = exploration.members.get(sourceId);
  if (!source || !elasticVisibleMembers(exploration).has(sourceId)) return exploration;
  if (pages.length === 0) return setElasticFrontierOpen(exploration, sourceId, true);
  const frontier = elasticFrontier(exploration, sourceId);
  const members = new Map(exploration.members), roles = new Map(frontier.roles), primary = new Map(documentRead(exploration).primary);
  const placement = placementIndex(exploration, measurements);
  let remaining = ELASTIC_LIMITS.expansionBatch, availableSupports = ELASTIC_LIMITS.supportLinks - supportCount(exploration);
  let changed = !frontier.active;
  for (const page of pages.slice(0, ELASTIC_RELATION_ROLES.length)) {
    if (!Number.isSafeInteger(page.cursor) || page.cursor < 0) continue;
    const before = roles.get(page.role) ?? EMPTY_ROLE;
    const children = [...before.children], supported = new Set(children);
    let admittedAll = page.candidates.length <= remaining;
    for (const candidate of page.candidates.slice(0, remaining)) {
      remaining--;
      if (!candidate.id || exploration.suppressed.has(candidate.nodeId) || candidate.nodeId === source.nodeId) continue;
      let member = primary.get(candidate.nodeId);
      if (member && supported.has(member.id)) continue;
      if (availableSupports <= 0 || !member && members.size >= ELASTIC_LIMITS.members) {
        admittedAll = false;
        continue;
      }
      if (!member) {
        if (members.has(candidate.id)) { admittedAll = false; continue; }
        const position = placeElasticCard(placement, source.position, candidate.size, page.role, measurements?.get(sourceId));
        member = {id: candidate.id, nodeId: candidate.nodeId, position, parent: sourceId};
        members.set(member.id, member);
        primary.set(candidate.nodeId, member);
        placement.add({id: member.id, position, size: candidate.size});
      }
      availableSupports--;
      supported.add(member.id);
      children.push(member.id);
    }
    const cursor = admittedAll ? page.cursor : before.cursor;
    const complete = admittedAll && page.complete;
    if (children.length !== before.children.length || cursor !== before.cursor || complete !== before.complete) {
      changed = true;
      roles.set(page.role, {children, cursor, complete});
    }
  }
  if (!changed) return exploration;
  const frontiers = new Map(exploration.frontiers);
  frontiers.set(sourceId, {active: true, roles});
  return {...exploration, members, frontiers};
}

/** A successful gate drop can admit a new target at its captured world position without
 * consuming an expansion cursor. A previously admitted target keeps its geometry/parent. */
export function admitElasticGateTarget(exploration: ElasticDocument, sourceId: string, role: ElasticRole,
  candidate: ElasticExpansionCandidate, position: ViewPoint): ElasticDocument {
  const source = exploration.members.get(sourceId);
  if (!source || candidate.nodeId === source.nodeId || !candidate.id || !validElasticPosition(position)
    || !elasticVisibleMembers(exploration).has(sourceId)) return exploration;
  const existing = elasticMemberByNodeId(exploration, candidate.nodeId);
  const targetId = existing?.id ?? candidate.id;
  const before = elasticRoleFrontier(exploration, sourceId, role);
  if (before.children.includes(targetId)) return revealElasticMember(exploration, targetId);
  if (supportCount(exploration) >= ELASTIC_LIMITS.supportLinks
    || !existing && (exploration.members.size >= ELASTIC_LIMITS.members || exploration.members.has(targetId))) return exploration;
  const members = new Map(exploration.members);
  if (!existing) members.set(targetId, {id: targetId, nodeId: candidate.nodeId, position, parent: sourceId});
  const suppressed = new Set(exploration.suppressed);
  suppressed.delete(candidate.nodeId);
  const roles = new Map(elasticFrontier(exploration, sourceId).roles);
  roles.set(role, {...before, children: [...before.children, targetId]});
  const frontiers = new Map(exploration.frontiers);
  frontiers.set(sourceId, {active: true, roles});
  return {...exploration, members, frontiers, suppressed};
}

/** Reset just this card's stored discovery support. Exclusively supported descendants fold;
 * their stored membership/geometry and other supports remain available to rediscovery. */
export function resetElasticFrontier(exploration: ElasticDocument, id: string): ElasticDocument {
  if (!exploration.frontiers.has(id)) return exploration;
  const frontiers = new Map(exploration.frontiers);
  frontiers.delete(id);
  return {...exploration, frontiers};
}

/** Anchor adds an independent visible root and stops branch movement through the card. */
export function setElasticAnchor(exploration: ElasticDocument, id: string, anchored: boolean): ElasticDocument {
  const member = exploration.members.get(id);
  if (!member || Boolean(member.anchored) === anchored) return exploration;
  const members = new Map(exploration.members);
  members.set(id, {...member, anchored});
  return {...exploration, members};
}

/** Remove a local membership without deleting any canonical document or semantic edge.
 * Existing alternate support survives; dangling movement parents and local edges do not. */
export function removeElasticMember(exploration: ElasticDocument, id: string): ElasticDocument {
  const member = exploration.members.get(id);
  if (!member) return exploration;
  const members = new Map(exploration.members);
  members.delete(id);
  for (const [otherId, other] of members) if (other.parent === id) members.set(otherId, {...other, parent: member.parent});
  const seeds = new Set(exploration.seeds);
  seeds.delete(id);
  const suppressed = new Set(exploration.suppressed);
  if (member.nodeId !== null && ![...members.values()].some(/** Native duplicate cards keep their own visual membership. */ other => other.nodeId === member.nodeId)) {
    suppressed.add(member.nodeId);
  }
  const frontiers = new Map(exploration.frontiers);
  frontiers.delete(id);
  for (const [source, frontier] of frontiers) {
    const roles = new Map(frontier.roles);
    let adjusted = false;
    for (const [role, row] of roles) if (row.children.includes(id)) {
      adjusted = true;
      roles.set(role, {...row, children: row.children.filter(/** Remove only the retired card's support. */ child => child !== id)});
    }
    if (adjusted) frontiers.set(source, {...frontier, roles});
  }
  const localEdges = new Map(exploration.localEdges);
  for (const [edgeId, edge] of localEdges) if (edge.from === id || edge.to === id) localEdges.delete(edgeId);
  return {...exploration, members, seeds, suppressed, frontiers, localEdges};
}

/** Keep a saved card and its world geometry when the host rebinds an exact native identity. */
export function remapElasticNode(exploration: ElasticDocument, previous: NodeId, incoming: NodeId): ElasticDocument {
  if (previous === incoming || !elasticMemberByNodeId(exploration, previous) && !exploration.suppressed.has(previous)) return exploration;
  const members = new Map(exploration.members);
  for (const [id, member] of members) if (member.nodeId === previous) members.set(id, {...member, nodeId: incoming});
  const suppressed = new Set(exploration.suppressed);
  if (suppressed.delete(previous)) suppressed.add(incoming);
  return {...exploration, members, suppressed};
}

/** A surviving exact movement ancestor is preferred to an unrelated visible seed after a
 * fold or removal. Navigation/editor preflight and attention mutation remain host-owned. */
export function nearestElasticSurvivor(before: ElasticDocument, after: ElasticDocument, id: string): ElasticMember | undefined {
  const visible = elasticVisibleMembers(after);
  const visited = new Set<string>();
  for (let path: string | undefined = id; path && !visited.has(path); path = before.members.get(path)?.parent) {
    visited.add(path);
    const member = after.members.get(path);
    if (visible.has(path) && member?.nodeId) return member;
  }
  const from = before.members.get(id)?.position;
  let closest: ElasticMember | undefined, distance = Infinity;
  for (const seed of visibilityRoots(after)) {
    const member = after.members.get(seed);
    if (!member?.nodeId || !visible.has(seed)) continue;
    const candidate = from ? Math.hypot(member.position.x - from.x, member.position.y - from.y) : 0;
    if (candidate < distance) { closest = member; distance = candidate; }
  }
  return closest;
}

/** Store an association between existing visible cards. It has no semantic write authority. */
export function addElasticLocalEdge(exploration: ElasticDocument, edge: ElasticLocalEdge): ElasticDocument {
  if (!edge.id || edge.from === edge.to || exploration.localEdges.has(edge.id) || exploration.localEdges.size >= ELASTIC_LIMITS.edges) return exploration;
  const visible = elasticVisibleMembers(exploration);
  if (!visible.has(edge.from) || !visible.has(edge.to)) return exploration;
  return {...exploration, localEdges: new Map([...exploration.localEdges, [edge.id, edge]])};
}

/** Retire a document-local association after an explicit removal or successful conversion. */
export function removeElasticLocalEdge(exploration: ElasticDocument, edgeId: string): ElasticDocument {
  if (!exploration.localEdges.has(edgeId)) return exploration;
  const localEdges = new Map(exploration.localEdges);
  localEdges.delete(edgeId);
  return {...exploration, localEdges};
}

/** Keep suppression document-local; callers must retain canonical authority for actual writes. */
export function setElasticEdgeSuppressed(exploration: ElasticDocument, edgeId: string, suppressed: boolean): ElasticDocument {
  if (!edgeId || exploration.suppressedEdges.has(edgeId) === suppressed
    || suppressed && exploration.suppressedEdges.size >= ELASTIC_LIMITS.edges) return exploration;
  const suppressedEdges = new Set(exploration.suppressedEdges);
  if (suppressed) suppressedEdges.add(edgeId);
  else suppressedEdges.delete(edgeId);
  return {...exploration, suppressedEdges};
}

/**
 * Capture one or two steps along visible canvas connections when a modified drag starts.
 * Discovery support and local links also cover offscreen cards. The current scene supplies
 * additional semantic links. An anchor blocks traversal and each card uses its nearest step.
 */
export function planElasticMovement(exploration: ElasticDocument, origin: string, depth: ElasticMovementDepth,
  attenuation: number, connections?: ElasticMovementConnections): readonly ElasticMovementItem[] {
  const start = exploration.members.get(origin);
  const visible = elasticVisibleMembers(exploration);
  if (!start || start.anchored || !visible.has(origin)) return [];
  const originItem = {id: origin, position: start.position, weight: 1};
  const factor = Number.isFinite(attenuation) ? Math.min(1, Math.max(0, attenuation)) : 1;
  if (depth === 0 || factor === 0) return [originItem];
  const adjacent = new Map<string, Set<string>>();
  /** Record an undirected connection without admitting a folded or missing endpoint. */
  const connect = (from: string, to: string): void => {
    if (from === to || !visible.has(from) || !visible.has(to)) return;
    if (!adjacent.has(from)) adjacent.set(from, new Set());
    if (!adjacent.has(to)) adjacent.set(to, new Set());
    adjacent.get(from)?.add(to);
    adjacent.get(to)?.add(from);
  };
  for (const [source, frontier] of exploration.frontiers) if (frontier.active && visible.has(source)) {
    appendSupport(frontier, child => connect(source, child));
  }
  for (const edge of exploration.localEdges.values()) connect(edge.from, edge.to);
  for (const edge of connections?.projected ?? []) connect(edge.source, edge.target);

  const planned: ElasticMovementItem[] = [originItem];
  const visited = new Set([origin]);
  let frontier: readonly string[] = [origin];
  for (let step = 1; step <= depth && frontier.length; step++) {
    const next: string[] = [];
    for (const id of frontier) for (const neighbour of adjacent.get(id) ?? []) {
      if (visited.has(neighbour)) continue;
      visited.add(neighbour);
      const card = exploration.members.get(neighbour);
      if (!card || card.anchored || connections && !card.textCard && (!card.nodeId || !connections.presents(card.nodeId))) continue;
      planned.push({id: card.id, position: card.position, weight: factor ** step});
      next.push(card.id);
    }
    frontier = next;
  }
  return planned;
}

/** Capture visible selected cards at full weight. Anchored cards remain fixed. */
export function planElasticSelectionMovement(exploration: ElasticDocument, origin: string,
  selected: ReadonlySet<string>): readonly ElasticMovementItem[] {
  const visible = elasticVisibleMembers(exploration);
  if (!selected.has(origin) || !visible.has(origin) || exploration.members.get(origin)?.anchored) return [];
  const plan: ElasticMovementItem[] = [];
  for (const id of selected) {
    const member = exploration.members.get(id);
    if (member && !member.anchored && visible.has(id)) plan.push({id, position: member.position, weight: 1});
  }
  return plan;
}

/** Calculate a transient frame from captured positions. One shared bound retains the group spacing. */
export function elasticMovementPositions(plan: readonly ElasticMovementItem[], delta: ViewPoint): ReadonlyMap<string, ViewPoint> {
  if (!Number.isFinite(delta.x) || !Number.isFinite(delta.y)) return new Map();
  let factor = 1;
  for (const item of plan) {
    const x = delta.x * item.weight, y = delta.y * item.weight;
    if (x > 0) factor = Math.min(factor, (ELASTIC_WORLD_BOUND - item.position.x) / x);
    if (x < 0) factor = Math.min(factor, (-ELASTIC_WORLD_BOUND - item.position.x) / x);
    if (y > 0) factor = Math.min(factor, (ELASTIC_WORLD_BOUND - item.position.y) / y);
    if (y < 0) factor = Math.min(factor, (-ELASTIC_WORLD_BOUND - item.position.y) / y);
  }
  return new Map(plan.map(/** Every frame uses its uncumulative pointer-down geometry. */
    item => [item.id, {x: item.position.x + delta.x * item.weight * factor, y: item.position.y + delta.y * item.weight * factor}]));
}

/** Commit one gesture as a single document revision. Retained or unchanged cards share identity. */
export function moveElasticMembers(exploration: ElasticDocument, positions: ReadonlyMap<string, ViewPoint>): ElasticDocument {
  let members: Map<string, ElasticMember> | undefined;
  for (const [id, position] of positions) {
    const member = exploration.members.get(id);
    if (!member || member.anchored || !validElasticPosition(position)
      || member.position.x === position.x && member.position.y === position.y) continue;
    members ??= new Map(exploration.members);
    members.set(id, {...member, position});
  }
  return members ? {...exploration, members} : exploration;
}
