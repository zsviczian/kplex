/** Registered pure scene policy for Elastic Canvas. Projection always consumes bounded
 * cached facts, and layout uses the shared measured cards at committed world positions. */
import type {NodeId} from "../../../graph/model";
import type {Role} from "../../../graph/relations";
import {CANVAS_VIEW_API_VERSION, type PhysicalPort, type PlexDecoration, type PlexDisclosure, type PlexOccurrence, type PlexProjection,
  type PlexViewDefinition, type PlexViewEdge, type PlexViewInput, type PlexViewRead, type PlexViewRelation,
  type ViewPoint, type ViewRect} from "../contracts";
import {ELASTIC_VIEW_ID, elasticConfigurationSchema} from "./configuration";
import {crossLinkPort} from "../crossLinks";
import {ELASTIC_LIMITS, ELASTIC_RELATION_ROLES, ELASTIC_SUPPORT_ROLES, elasticFrontier, elasticMemberByNodeId, elasticRoleFrontier,
  elasticSpatialIndex, elasticVisibleMembers, type ElasticDocument, type ElasticMember} from "./document";
import type {ElasticSpatialIndex} from "./spatial";

export type ElasticFrontierStatus = Readonly<{
  status: PlexDisclosure["status"];
  canExpand?: boolean;
  remaining?: number;
}>;
export type ElasticProjectionInput = Readonly<{
  "document": ElasticDocument;
  viewport?: ViewRect;
  retained?: readonly string[];
  /** A shared cache-only interaction status, typically populated only for requested frontiers. */
  frontierStatus?: ReadonlyMap<string, ElasticFrontierStatus>;
  /** A bounded, cache-only probe for additional candidates on admitted expanded cards. */
  hasMoreNeighbours?: (id: string) => boolean;
  spatial?: ElasticSpatialIndex;
  /** Incoming visibility affects the rendered scene, not the document or its saved edges. */
  showCrossLinks?: boolean;
}>;

const PORTS: PlexOccurrence["ports"] = {top: "parent", bottom: "child", left: "left", right: "right"};
const OPPOSITE: Readonly<Record<PhysicalPort, PhysicalPort>> = {top: "bottom", bottom: "top", left: "right", right: "left"};
const EDGE_FAMILIES: Readonly<Record<Role, string>> = {parent: "vertical", child: "vertical", left: "left",
  right: "right", previous: "timeline", next: "timeline", sibling: "sibling"};
const MAX_ROLE_READS = 2_400;
const MAX_PAIR_READS = 2_048;
const SCENE_READ_CAP = 16_384;
const DEFAULT_EDGE_READ_LIMIT = SCENE_READ_CAP - ELASTIC_LIMITS.members - 64;
const VIEWPORT_PADDING = 120;
const MAX_PASSIVE_REGIONS = 64;

/** The host supplies a narrow revision-scoped document separate from bounded workspace data. */
function elasticInput(input: unknown): input is ElasticProjectionInput {
  if (!input || typeof input !== "object" || !("document" in input)) return false;
  const exploration = input.document;
  return Boolean(exploration && typeof exploration === "object" && "members" in exploration && exploration.members instanceof Map);
}

/** Stable geometric sides do not determine canonical role or authoring authority. */
export function nearestElasticPorts(source: ViewPoint, target: ViewPoint): readonly [PhysicalPort, PhysicalPort] {
  const x = target.x - source.x, y = target.y - source.y;
  const from = Math.abs(x) >= Math.abs(y) ? (x < 0 ? "left" : "right") : (y < 0 ? "top" : "bottom");
  return [from, OPPOSITE[from]];
}

/** Compact opaque IDs are safe for standard Canvas even when imported card IDs or ontology
 * names are long. Reciprocal views of the same role family reuse the same edge identity. */
export function elasticSemanticEdgeId(from: string, to: string, role: Role, ontology?: string): string {
  const [a, b] = from < to ? [from, to] : [to, from];
  const identity = JSON.stringify([a, b, EDGE_FAMILIES[role], ontology ?? ""]);
  let first = 0x811c9dc5, second = 0x9747b28c;
  for (let index = 0; index < identity.length; index++) {
    const value = identity.charCodeAt(index);
    first = Math.imul(first ^ value, 0x01000193);
    second = Math.imul(second ^ value, 0x5bd1e995);
  }
  return "kplex-" + (first >>> 0).toString(16).padStart(8, "0") + (second >>> 0).toString(16).padStart(8, "0");
}

/** Make a frame-local connector solely from a current admitted exact relation. */
function semanticEdge(from: ElasticMember & {nodeId: NodeId}, to: ElasticMember & {nodeId: NodeId}, relation: PlexViewRelation, crossLink: boolean): PlexViewEdge {
  const [sourcePort, targetPort] = nearestElasticPorts(from.position, to.position);
  return {id: elasticSemanticEdgeId(from.id, to.id, relation.role, relation.definition), source: from.id, target: to.id,
    sourceNode: from.nodeId, targetNode: to.nodeId, sourcePort, targetPort, relation, kind: "semantic",
    ...(crossLink ? {crossLink: true} : {})};
}

type CanonicalMember = ElasticMember & {nodeId: NodeId};

/** Narrow the card only after its canonically resolved identity has been confirmed. */
function canonicalMember(member?: ElasticMember): member is CanonicalMember {
  return member?.nodeId !== undefined && member.nodeId !== null;
}

type ElasticEdgeProjection = Readonly<{edges: readonly PlexViewEdge[]; truncated: boolean}>;

/**
 * Edges are current evidence-backed projection plus explicitly local associations. Exact
 * discovery pairs are considered before bounded neighborhood prefixes, so a busy note
 * cannot crowd out its admitted branch. Geometry and persisted local links grant no semantic
 * edit authority. A read exhausted by a stale owner is handled by the scene adapter.
 */
export function collectElasticEdges(exploration: ElasticDocument, admittedCards: readonly CanonicalMember[],
  read: PlexViewRead, maximum: number, readLimit = DEFAULT_EDGE_READ_LIMIT, showCrossLinks = true,
  textCards: readonly ElasticMember[] = []): ElasticEdgeProjection {
  if (admittedCards.length + textCards.length < 2) return {edges: [], truncated: false};
  const byId = new Map<string, CanonicalMember>(), byNodeId = new Map<NodeId, CanonicalMember>();
  for (const card of admittedCards) {
    byId.set(card.id, card);
    byNodeId.set(card.nodeId, card);
  }
  const endpoints = textCards.length ? new Map<string, ElasticMember>([...byId, ...textCards.map(card => [card.id, card] as const)]) : byId;
  const edges = new Map<string, PlexViewEdge>();
  let truncated = false;
  /** Reject invalid/duplicate/cross-scope endpoints and preserve document-local suppressions. */
  const accept = (source: CanonicalMember, relation: PlexViewRelation, crossLink: boolean): void => {
    const target = byNodeId.get(relation.node.id);
    if (!target || target.id === source.id) return;
    const edge = semanticEdge(source, target, relation, crossLink);
    if (exploration.suppressedEdges.has(edge.id) || edges.has(edge.id)) return;
    if (edges.size < maximum) edges.set(edge.id, edge);
    else truncated = true;
  };
  // Explicit local associations retain their opportunity to render in a dense semantic scene.
  for (const edge of exploration.localEdges.values()) {
    const from = endpoints.get(edge.from), to = endpoints.get(edge.to);
    if (!from || !to || from.id === to.id) continue;
    if (edges.size >= maximum) { truncated = true; break; }
    const [sourcePort, targetPort] = nearestElasticPorts(from.position, to.position);
    edges.set(edge.id, {id: edge.id, kind: "derived", source: edge.from, target: edge.to, sourcePort: edge.fromSide ?? sourcePort,
      targetPort: edge.toSide ?? targetPort,
      local: {label: edge.label, direction: edge.direction}});
  }
  let exactReads = 0, remainingReads = readLimit;
  if (read.relation) support: for (const source of admittedCards) {
    const frontier = exploration.frontiers.get(source.id);
    if (!frontier?.active) continue;
    for (const role of ELASTIC_RELATION_ROLES) {
      for (const child of frontier.roles.get(role)?.children ?? []) {
        const target = byId.get(child);
        if (!target || target.id === source.id) continue;
        if (exactReads >= MAX_PAIR_READS || remainingReads < 3) { truncated = true; break support; }
        exactReads++;
        remainingReads -= 3;
        const result = read.relation(source.nodeId, target.nodeId, role);
        for (const relation of result.items) if (relation.node.id === target.nodeId) accept(source, relation, false);
      }
    }
  }
  if (!showCrossLinks) return {edges: [...edges.values()], truncated};
  // Favor the attention/selected cards already ordered first by admission. The read port has
  // its own absolute operation cap and independently refuses unavailable scope.
  const prefix = Math.max(4, Math.min(28, Math.floor(1000 / Math.max(1, admittedCards.length))));
  let roleReads = 0;
  neighbors: for (const source of admittedCards) for (const role of ELASTIC_RELATION_ROLES) {
    if (roleReads >= MAX_ROLE_READS || edges.size >= maximum || remainingReads <= 1) { truncated = true; break neighbors; }
    roleReads++;
    const limit = Math.min(prefix, remainingReads - 1);
    remainingReads -= limit + 1;
    const result = read.relations(source.nodeId, role, limit);
    if (result.coverage === "unavailable") { truncated = true; break neighbors; }
    for (const relation of result.items) accept(source, relation, true);
    if (result.truncated) truncated = true;
  }
  return {edges: [...edges.values()], truncated};
}

/** Use the registered semantic gates for real relationships. Canvas-only links use the facing sides. */
function atRelationshipGates(edge: PlexViewEdge): PlexViewEdge {
  const sourcePort = edge.kind === "semantic" ? crossLinkPort(PORTS, undefined, edge.relation.role) : undefined;
  return sourcePort ? {...edge, sourcePort, targetPort: OPPOSITE[sourcePort]} : edge;
}

/** Project the two independent connector controls without changing stored document geometry. */
function connectorPresentation(input: PlexViewInput): Pick<PlexProjection, "connectionPresentation" | "connectorStyle"> {
  const config = input.configuration?.status === "available" ? input.configuration.values : undefined;
  return {connectionPresentation: config?.connectFromGates === true ? undefined : "node-centers",
    connectorStyle: config?.curvedConnectors === true ? "bezier" : "straight"};
}

/** Padded world viewport reduces mounting churn near screen edges without moving stored geometry. */
function expandedViewport(bounds: ViewRect): ViewRect {
  return {x: bounds.x - VIEWPORT_PADDING, y: bounds.y - VIEWPORT_PADDING,
    width: bounds.width + VIEWPORT_PADDING * 2, height: bounds.height + VIEWPORT_PADDING * 2};
}

/** An unexpanded card can request cached or scoped adjacency. A known empty complete card
 * hides its disclosure, while an unavailable or pending frontier can still be inspected. */
function disclosure(exploration: ElasticDocument, id: string, details?: ElasticFrontierStatus,
  hasMore?: ElasticProjectionInput["hasMoreNeighbours"]): PlexDisclosure {
  const frontier = elasticFrontier(exploration, id);
  const supported = ELASTIC_SUPPORT_ROLES.some(/** A closed frontier with prior rows can always reopen. */
    role => elasticRoleFrontier(exploration, id, role).children.length > 0);
  const complete = ELASTIC_RELATION_ROLES.every(/** This says only whether all role prefixes are certified complete. */
    role => elasticRoleFrontier(exploration, id, role).complete);
  const status = details?.status ?? (exploration.members.size >= ELASTIC_LIMITS.members ? "limited" : "ready");
  const remaining = details?.remaining;
  const more = frontier.active && status !== "loading" && status !== "limited" && hasMore?.(id) === true;
  const canExpand = supported || more || (details?.canExpand ?? !complete);
  return {status, canExpand, expanded: frontier.active && canExpand,
    ...(more ? {hasMore: true} : {}),
    ...(typeof remaining === "number" && Number.isSafeInteger(remaining) && remaining >= 0 ? {remaining} : {})};
}

/** Paint passive records through the shared input-transparent region layer. Card dimensions
 * and positions stay exactly where the native document put them. */
function passiveRegions(exploration: ElasticDocument, candidates: Iterable<string>): Readonly<{
  decorations: readonly PlexDecoration[]; truncated: boolean;
}> {
  const decorations: PlexDecoration[] = [];
  for (const id of candidates) {
    const member = exploration.members.get(id), annotation = member?.annotation;
    if (!member || !annotation || member.nodeId !== null) continue;
    if (decorations.length >= MAX_PASSIVE_REGIONS) return {decorations, truncated: true};
    const {x, y} = member.position, {width, height} = annotation;
    decorations.push({id: "elastic-annotation:" + id, kind: "region", labelKey: "elastic.view", label: annotation.label,
      bounds: {x: x - width / 2, y: y - height / 2, width, height},
      ...(annotation.description ? {description: {literal: annotation.description}} : {})});
  }
  return {decorations, truncated: false};
}

/** Temporary attention fallback only applies before the owning session supplies its first seed. */
function firstScene(input: PlexViewInput): PlexProjection | null {
  if (!input.read.node(input.attention)) return null;
  const id = "elastic-entry";
  return {attention: input.attention, entry: id, editor: id, frame: id,
    occurrences: [{id, nodeId: input.attention, representation: "thought", position: {x: 0, y: 0}, ports: PORTS}],
    edges: [], truncated: false, coverage: input.read.coverage, ...connectorPresentation(input)};
}

/** Bind visible canonical cards to their exact committed positions before the shared layout
 * measures them. Selection and native editor ownership can retain a card outside the viewport. */
export function projectElastic(input: PlexViewInput): PlexProjection | null {
  const payload = input.document;
  if (!elasticInput(payload)) return firstScene(input);
  const exploration = payload.document;
  const {viewport, retained, frontierStatus, hasMoreNeighbours, spatial} = payload;
  if (exploration.members.size === 0) return firstScene(input);
  const visible = elasticVisibleMembers(exploration), focus = elasticMemberByNodeId(exploration, input.attention);
  const maximum = Number.isFinite(input.maximum) ? Math.max(1, Math.min(ELASTIC_LIMITS.scene, Math.floor(input.maximum))) : 1;
  const retainedIds = [focus?.id, ...(input.editors ?? []).map(/** Keep a live native buffer in its actual occurrence. */
    editor => editor.occurrenceId), ...(retained ?? []).slice(0, 64)];
  const admitted: CanonicalMember[] = [], textCards: (ElasticMember & {textCard: NonNullable<ElasticMember["textCard"]>})[] = [];
  const memberIds = new Set<string>(), nodeIds = new Set<NodeId>();
  let admissionReads = 0;
  /** Admit each visible, resolved canonical member once. Preserved native duplicates share
   * the file on disk without creating ambiguous normal navigation targets in this scene. */
  const admit = (id: string | undefined): void => {
    if (!id || admitted.length + textCards.length >= maximum || memberIds.has(id) || !visible.has(id)) return;
    memberIds.add(id);
    const member = exploration.members.get(id);
    if (member?.textCard) {textCards.push({...member, textCard: member.textCard}); return;}
    if (!canonicalMember(member) || nodeIds.has(member.nodeId)) return;
    admissionReads++;
    if (!input.read.node(member.nodeId)) return;
    admitted.push(member);
    nodeIds.add(member.nodeId);
  };
  for (const id of retainedIds) admit(id);
  const candidates = viewport && visible.size > 80
    ? (spatial ?? elasticSpatialIndex(exploration)).within(expandedViewport(viewport))
    : visible;
  for (const id of candidates) {
    if (admitted.length + textCards.length >= maximum) break;
    admit(id);
  }
  if (!admitted.length && !textCards.length) for (const id of visible) { admit(id); if (admitted.length || textCards.length) break; }
  const attention = admitted.find(/** Attention is independent of the view's seed and camera. */ member => member.nodeId === input.attention);
  const entry = attention ?? admitted[0] ?? textCards[0];
  if (!entry || !input.read.isCurrent()) return null;
  const occurrences: PlexOccurrence[] = admitted.map(/** Port positions are presentation and each gate retains the established semantic role. */
    member => ({id: member.id, nodeId: member.nodeId, position: member.position, representation: "thought", ports: PORTS,
      disclosure: disclosure(exploration, member.id, frontierStatus?.get(member.id), hasMoreNeighbours)}));
  for (const {id, position, textCard} of textCards) {
    occurrences.push({id, position, representation: "thought", synthetic: {kind: "document-text", ...textCard}});
  }
  // The host still needs to authenticate and measure each admitted node after projection.
  const edgeLimit = Math.max(0, SCENE_READ_CAP - admissionReads - admitted.length - 64);
  const edgeProjection = collectElasticEdges(exploration, admitted, input.read, maximum * 8, edgeLimit, payload.showCrossLinks !== false, textCards);
  const presentation = connectorPresentation(input);
  const edges = presentation.connectionPresentation === "node-centers" ? edgeProjection.edges : edgeProjection.edges.map(atRelationshipGates);
  const {decorations, truncated: marksLimited} = passiveRegions(exploration, candidates);
  const truncated = marksLimited || edgeProjection.truncated || admitted.length + textCards.length >= maximum && visible.size > maximum;
  return {attention: input.attention, entry: entry.id, ...(attention ? {editor: attention.id} : {}), frame: entry.id,
    occurrences, edges, decorations, coverage: input.read.coverage, truncated, ...presentation,
    ...(truncated ? {status: {key: "elastic.limit"}} : {})};
}

export const elasticViewDefinition: PlexViewDefinition = {
  id: ELASTIC_VIEW_ID,
  version: CANVAS_VIEW_API_VERSION,
  labelKey: "elastic.view",
  icon: "waypoints",
  editorHosting: "attention-and-occurrence",
  capabilities: {document: true, editor: true},
  configuration: elasticConfigurationSchema,
  defaultState: null,
  /** Durable interpretation belongs to the document port. No exploration enters view state. */
  restoreState: () => null,
  project: projectElastic,
  /** Layout never places existing cards again. Shared measurements retain exact editor sizes. */
  layout(projection, measurements) {
    const measured = new Map(measurements.map(/** Preserve the host's card/editor envelope. */ row => [row.id, row]));
    const positions = new Map<string, ViewRect>();
    for (const occurrence of projection.occurrences) {
      const measurement = measured.get(occurrence.id), center = occurrence.position;
      if (measurement && center) positions.set(occurrence.id, {...center, width: measurement.width, height: measurement.height});
    }
    return {positions, areas: [], decorations: projection.decorations};
  },
};
