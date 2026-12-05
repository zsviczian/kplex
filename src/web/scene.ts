/** Resolve shared Compass and Mind Map projection and paint geometry for a standalone publication. */
import type {NodeId} from "../core/graph/model";
import {LinkDirection, RelationType} from "../core/graph/relations";
import {connectorGatePoint, edgeGeometry} from "../core/plex/connectorGeometry";
import {gateDiameter, nodeLabelFontSize, nodeSize, siblingNodeSize} from "../core/plex/nodeGeometry";
import {publicationRoles} from "../core/plex/publication";
import {classicNodePorts, classicViewDefinition} from "../core/plex/views/classic/definition";
import {siblingScale, type ClassicGeometryPreferences} from "../core/plex/views/classic/geometry";
import {composeCrossLinks, crossLinkPort} from "../core/plex/views/crossLinks";
import {mindMapViewDefinition} from "../core/plex/views/mindmap/definition";
import type {MindMapState} from "../core/plex/views/mindmap/state";
import type {PhysicalPort, PlexArea, PlexOccurrence, PlexViewEdge, PlexViewRelation, ViewPoint} from "../core/plex/views/contracts";
import type {Publication} from "./publication";
import type {PublicationView} from "./navigation";

const defaultGeometry: ClassicGeometryPreferences = {
  compactingFactor: 2, horizontalCompactingFactor: 2, compactView: false, minLinkLength: 18,
  parentColumns: 2, childColumns: 5, siblingRelativeSize: 85,
  parentMaxHeight: 300, childMaxHeight: 400, friendMaxHeight: 350, siblingMaxHeight: 250,
};
const defaultTypography = {baseFontSize: 12.4, wrapNodeLabels: false, propertyFontSize: 10};

/** Resolve the publication's presentation around the same projection and layout used in Obsidian. */
export function publicationScene(publication: Publication, attention: NodeId, renderSiblings = true,
  view: PublicationView = "compass", mindMapState?: MindMapState, showCrossLinks = false) {
  const {read} = publication;
  const appearance = publication.manifest?.appearance;
  const flipped = appearance?.flip ?? false;
  const preferences = {...defaultGeometry, ...appearance?.geometry, flipEastWest: flipped};
  if (publication.manifest) preferences.siblingMaxHeight += 40;
  const typography = {baseFontSize: appearance?.typography?.baseFontSize ?? defaultTypography.baseFontSize,
    wrapNodeLabels: appearance?.typography?.wrapNodeLabels ?? defaultTypography.wrapNodeLabels,
    propertyFontSize: appearance?.typography?.propertyFontSize ?? defaultTypography.propertyFontSize};
  const ports = classicNodePorts(flipped);
  const mindMap = view === "mindmap", definition = mindMap ? mindMapViewDefinition : classicViewDefinition;
  const projection = definition.project({attention, read, maximum: appearance?.maximum ?? 100,
    ...(mindMap ? {layoutRoot: attention, state: mindMapState} : {state: {renderSiblings},
      configuration: {status: "available", values: {flipEastWest: flipped}}})});
  if (!projection) throw new Error("Publication attention is unavailable");
  const measured = projection.occurrences.map(occurrence => {
    const node = occurrence.nodeId && read.node(occurrence.nodeId);
    if (!node) throw new Error("Publication occurrence is unavailable");
    const center = occurrence.id === projection.entry;
    const sibling = occurrence.role === "sibling";
    const scale = sibling ? siblingScale(preferences) : 1;
    const published = publication.published.get(node.id);
    const roles = published?.roleStyles;
    // Native style applies the relation layer before the occurrence layer for inferred siblings.
    const inferred = occurrence.relation?.relationType === RelationType.INFERRED ? roles?.inferred : undefined;
    const role = center ? roles?.center : sibling ? roles?.sibling : undefined;
    const style = {...published?.style, ...inferred, ...role};
    const styleFont = role?.fontSize ?? inferred?.fontSize ?? published?.style?.fontSize ?? (center ? 30 : sibling ? 15 : 20);
    const gateRadius = role?.gateRadius ?? inferred?.gateRadius ?? published?.style?.gateRadius ?? 5;
    const fontSize = nodeLabelFontSize(styleFont * scale, center, typography.baseFontSize) * (sibling && publication.manifest ? .8 : 1);
    const base = nodeSize(node.name, styleFont, typography, center, node.maxLabelLength);
    const size = siblingNodeSize(base, scale, styleFont * scale, typography);
    return {occurrence, node, center, fontSize, style, gateSize: gateDiameter({gateRadius: gateRadius * scale}),
      measurement: {id: occurrence.id, ...size, expandedWidth: size.width, expandedReserve: 0, mini: null, envelope: null,
        controlReserve: occurrence.branch?.canExpand ? {right: 0, bottom: 23} : undefined}};
  });
  const layout = definition.layout(projection, measured.map(row => row.measurement),
    {...preferences, alignSiblingsToFirstParent: Boolean(publication.manifest)}, false);
  const crossLinks: PlexViewEdge[] = [];
  let crossLinksLimited = false;
  if (showCrossLinks) {
    type PositionedThought = ViewPoint & {node: NodeId; occurrence: PlexOccurrence};
    const copies = new Map<string, PositionedThought[]>();
    for (const {node, occurrence, center} of measured) {
      if (!mindMap && center) continue;
      const positions = copies.get(node.id) ?? [];
      positions.push({...layout.positions.get(occurrence.id)!, node: node.id, occurrence});
      copies.set(node.id, positions);
    }
    const primary = projection.edges.flatMap(edge => edge.kind === "semantic" ? [[edge.sourceNode, edge.targetNode] as const] : []);
    crossLinksLimited = composeCrossLinks(copies, primary, function* (source): Iterable<PlexViewRelation> {
      for (const role of publicationRoles) yield* read.relations(source.node, role).items;
    }, relation => relation.node.id, (entry, role) => crossLinkPort(mindMap ? entry.occurrence.ports : ports, entry.occurrence.peerPort?.side, role),
    ({source, target, sourcePort, targetPort}, relation) => {
      crossLinks.push({id: JSON.stringify(["cross", source.occurrence.id, target.occurrence.id]), kind: "semantic",
        source: source.occurrence.id, target: target.occurrence.id, sourceNode: source.node, targetNode: target.node, sourcePort, targetPort, relation});
    });
  }
  const allEdges = [...projection.edges, ...crossLinks];
  const connections = new Map<string, Map<PhysicalPort, number>>();
  if (mindMap) {
    /** Mind Map gates follow the actual physical connectors. */
    const count = (id: string, port: PhysicalPort): void => {
      const byPort = connections.get(id) ?? new Map<PhysicalPort, number>();
      byPort.set(port, (byPort.get(port) ?? 0) + 1);
      connections.set(id, byPort);
    };
    for (const edge of allEdges) {count(edge.source, edge.sourcePort); count(edge.target, edge.targetPort);}
  }
  const cards = measured.map(({occurrence, node, center, fontSize, gateSize, style}) => ({
    id: occurrence.id, node, center, fontSize, gateSize, style, role: occurrence.role ?? "center" as const,
    bounds: layout.positions.get(occurrence.id)!,
    branch: occurrence.branch,
    gates: mindMap ? [...connections.get(occurrence.id) ?? []].map(([side, count]) => ({side, count}))
      : (Object.keys(ports) as PhysicalPort[]).map(side => {
      const role = ports[side]!;
      const peers = role === "left" ? "previous" : role === "right" ? "next" : null;
      const rows = read.relations(node.id, role).items;
      const count = peers ? new Set([...rows, ...read.relations(node.id, peers).items].map(row => row.node.id)).size : rows.length;
      return {side, count};
    }),
  }));
  const cardById = new Map(cards.map(card => [card.id, card]));
  const siblingViewport = layout.areas.find(area => area.id === "sibling")?.viewport;
  const edges = allEdges.map((edge, index) => {
    const source = cardById.get(edge.source)!, target = cardById.get(edge.target)!;
    const route = edgeGeometry(connectorGatePoint(source.bounds, edge.sourcePort, source.gateSize),
      connectorGatePoint(target.bounds, edge.targetPort, target.gateSize), edge.sourcePort, edge.targetPort, "bezier");
    const direction = edge.kind === "semantic" ? edge.relation.direction : null;
    const style = edge.kind === "semantic" ? publication.linkStyle(edge.sourceNode, edge.targetNode, edge.relation.role) : undefined;
    const label = edge.kind === "semantic" ? edge.relation.definition ?? null : null;
    return {id: edge.id, source: edge.source, target: edge.target, route, label, labelSize: style?.labelSize, labelColor: style?.labelColor,
      crossLink: index >= projection.edges.length,
      sourcePort: edge.sourcePort, targetPort: edge.targetPort,
      stroke: style?.stroke, strokeWidth: style?.width,
      startHead: style?.startHead ?? ((style?.arrowStart ?? (direction === LinkDirection.FROM || direction === LinkDirection.BOTH)) ? "arrow" : undefined),
      endHead: style?.endHead ?? ((style?.arrowEnd ?? (direction === LinkDirection.TO || direction === LinkDirection.BOTH)) ? "arrow" : undefined)};
  });
  return {cards, cardById, edges, siblingViewport, wrap: typography.wrapNodeLabels, truncated: projection.truncated || crossLinksLimited, projection};
}

type Scene = ReturnType<typeof publicationScene>;
type Card = Scene["cards"][number];
type Edge = Scene["edges"][number];

/** Align a connector endpoint to its clipped sibling's actual position during scrolling. */
function displayedGate(card: Card, port: PhysicalPort, panel: NonNullable<PlexArea["viewport"]>, scrollTop: number) {
  const point = connectorGatePoint(card.bounds, port, card.gateSize);
  if (card.role !== "sibling") return point;
  const y = point.y + panel.y - panel.contentTop - scrollTop;
  return y >= panel.y && y <= panel.y + panel.height ? {...point, y} : null;
}

/** Keep direct routes intact and paint sibling routes only while their endpoints are visible. */
export function publicationEdgeRoute(scene: Scene, edge: Edge, scrollTop: number): Edge["route"] | null {
  const panel = scene.siblingViewport;
  if (!panel) return edge.route;
  const source = scene.cardById.get(edge.source)!, target = scene.cardById.get(edge.target)!;
  if (source.role !== "sibling" && target.role !== "sibling") return edge.route;
  const from = displayedGate(source, edge.sourcePort, panel, scrollTop), to = displayedGate(target, edge.targetPort, panel, scrollTop);
  return from && to ? edgeGeometry(from, to, edge.sourcePort, edge.targetPort, "bezier") : null;
}
