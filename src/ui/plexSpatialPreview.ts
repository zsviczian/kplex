/** Display one captured spatial drag in the owning canvas without publishing new scene state. */
import {edgeGeometry} from "../core/plex/connectorGeometry";
import type {ViewPoint} from "../core/plex/views/contracts";
import {nearestElasticPorts} from "../core/plex/views/elastic/definition";
import type {PositionedEdge, PositionedNode} from "../types";
import {thoughtConnectorPoints} from "./plexViews/nodeConnections";
import {edgePhysicalOccurrence, semanticSceneEdge} from "./plexViews/scene";

/** Only this preview owns these node offsets, incident paths and their original DOM values. */
export type PlexSpatialPreview = Readonly<{
  update: (delta: ViewPoint) => void;
  dispose: () => void;
}>;

type SpatialConnectorPresentation = Readonly<{centered: boolean; style: "straight" | "bezier"}>;

/** One captured endpoint remains grounded in world coordinates throughout a gesture. */
function offsetNode(node: PositionedNode, weight: number, delta: ViewPoint): PositionedNode {
  return weight ? {...node, x: node.x + weight * delta.x, y: node.y + weight * delta.y} : node;
}

/** Retain semantic gates and update facing sides for center routes and Canvas-only associations. */
function connectorGeometry(edge: PositionedEdge, source: PositionedNode, target: PositionedNode,
  presentation: SpatialConnectorPresentation, initial = false) {
  const [from, to] = !presentation.centered && semanticSceneEdge(edge) && edge.sourcePort && edge.targetPort
    ? [edge.sourcePort, edge.targetPort] : nearestElasticPorts(source, target);
  const points = thoughtConnectorPoints(source, target, {source: from, target: to}, presentation.centered);
  return points || initial ? edgeGeometry(points?.source ?? source, points?.target ?? target, from, to, presentation.style) : null;
}

/** Prepare only the visible subset of a movement plan and its incident connectors. */
export function preparePlexSpatialPreview(root: HTMLElement, nodes: ReadonlyMap<string, PositionedNode>,
  edges: readonly PositionedEdge[], weights: ReadonlyMap<string, number>, presentation: SpatialConnectorPresentation,
  editor?: Readonly<{element: HTMLElement; id: string; scale: number}>,
): PlexSpatialPreview | null {
  const owner = root.ownerDocument.defaultView;
  if (!owner || owner.closed) return null;
  const moving: Array<{element: HTMLElement | SVGGElement; weight: number}> = [];
  for (const element of Array.from(root.querySelectorAll<HTMLElement>("[data-kplex-spatial-id]"))) {
    const weight = weights.get(element.dataset.kplexSpatialId ?? "");
    if (weight) moving.push({element, weight});
  }
  if (editor) {
    const weight = weights.get(editor.id);
    if (weight) moving.push({element: editor.element, weight: weight * editor.scale});
  }
  const edgeElements = new Map(Array.from(root.querySelectorAll<SVGGElement>("[data-kplex-spatial-edge-id]"),
    element => [element.dataset.kplexSpatialEdgeId, element]));
  const incident = edges.flatMap(edge => {
    const aId = edgePhysicalOccurrence(edge, "source"), bId = edgePhysicalOccurrence(edge, "target");
    const aWeight = weights.get(aId) ?? 0, bWeight = weights.get(bId) ?? 0;
    if (!aWeight && !bWeight) return [];
    const element = edgeElements.get(edge.id), a = nodes.get(aId), b = nodes.get(bId);
    if (!element || !a || !b) return [];
    if (aWeight === bWeight) {
      moving.push({element, weight: aWeight});
      return [];
    }
    const label = element.querySelector<SVGGElement>(".kplex-edge-label-wrap");
    const midpoint = connectorGeometry(edge, a, b, presentation, true)?.midpoint;
    return [{edge, element, a, b, aWeight, bWeight, label, midpoint, hidden: element.classList.contains("is-spatial-overlapped"),
      paths: Array.from(element.querySelectorAll<SVGPathElement>(".kplex-edge-visible, .kplex-edge-hit"),
        path => ({path, original: path.getAttribute("d") ?? ""}))}];
  });
  let latest: ViewPoint = {x: 0, y: 0};
  let frame: number | null = null;
  let painted = false;
  let disposed = false;

  /** One owning-window frame consumes the newest pointer delta and writes affected geometry only. */
  const paint = (): void => {
    frame = null;
    if (disposed || !root.isConnected) return;
    if (!painted) {
      painted = true;
      for (const {element, weight} of moving) {
        element.classList.add("is-spatial-moving");
        if (weight !== 1) element.style.setProperty("--kplex-spatial-weight", String(weight));
      }
    }
    root.style.setProperty("--kplex-spatial-x", `${latest.x}px`);
    root.style.setProperty("--kplex-spatial-y", `${latest.y}px`);
    for (const edge of incident) {
      const geometry = connectorGeometry(edge.edge, offsetNode(edge.a, edge.aWeight, latest), offsetNode(edge.b, edge.bWeight, latest), presentation);
      edge.element.classList.toggle("is-spatial-overlapped", !geometry);
      if (!geometry) continue;
      for (const {path} of edge.paths) path.setAttribute("d", geometry.d);
      if (edge.label && edge.midpoint) edge.label.setAttribute("transform", `translate(${geometry.midpoint.x - edge.midpoint.x} ${geometry.midpoint.y - edge.midpoint.y})`);
    }
  };

  return {
    update: /** Many pointer events share a single pending frame. */ delta => {
      if (disposed) return;
      latest = delta;
      if (frame === null) frame = owner.requestAnimationFrame(paint);
    },
    dispose: /** Cancellation and commit both release temporary positions before React can publish again. */ () => {
      if (disposed) return;
      disposed = true;
      if (frame !== null) owner.cancelAnimationFrame(frame);
      if (painted) {
        root.style.removeProperty("--kplex-spatial-x");
        root.style.removeProperty("--kplex-spatial-y");
        for (const {element, weight} of moving) {
          element.classList.remove("is-spatial-moving");
          if (weight !== 1) element.style.removeProperty("--kplex-spatial-weight");
        }
      }
      for (const edge of incident) {
        edge.element.classList.toggle("is-spatial-overlapped", edge.hidden);
        for (const {path, original} of edge.paths) path.setAttribute("d", original);
        edge.label?.removeAttribute("transform");
      }
    },
  };
}
