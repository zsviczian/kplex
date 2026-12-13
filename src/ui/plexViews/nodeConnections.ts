/** Shared thought-body geometry for view-scoped center connectors. Canonical roles/ports,
 * evidence and actions are unchanged; callers retain scroll clipping and SVG painting ownership. */
import {connectorCenterPoints, connectorGatePoint} from "../../core/plex/connectorGeometry";
import {gateDiameter} from "../../core/plex/nodeGeometry";
import type {PhysicalPort} from "../../core/plex/views/contracts";
import type {NodeStyle, PositionedNode} from "../../types";
type ConnectionNode = Pick<PositionedNode, "x" | "y" | "width" | "height" | "role" | "style">;
type Point = Readonly<{x: number; y: number}>;
export type ThoughtConnectorPorts = Readonly<{source: PhysicalPort; target: PhysicalPort}>;

/** Use the same radius for painted thought bodies and their measured connector intersections. */
export function thoughtCornerRadius(style: Pick<NodeStyle, "strokeShaprness">, center: boolean): number {
  return style.strokeShaprness === "sharp" ? 5 : center ? 18 : 12;
}

/** Return the visible center-line span; overlapping bodies never receive a backwards label-crossing line. */
export function nodeCenterConnector(source: ConnectionNode, target: ConnectionNode): Readonly<{source: Point; target: Point}> | null {
  const bounds = ({x, y, width, height, style, role}: ConnectionNode) => ({x, y, width, height, radius: thoughtCornerRadius(style, role === "center")});
  return connectorCenterPoints(bounds(source), bounds(target));
}

/** Resolve the same connection endpoints during a drag as after the layout has committed. */
export function thoughtConnectorPoints(source: ConnectionNode, target: ConnectionNode, gates: ThoughtConnectorPorts,
  centered: boolean): Readonly<{source: Point; target: Point}> | null {
  if (centered) return nodeCenterConnector(source, target);
  return {source: connectorGatePoint(source, gates.source, gateDiameter(source.style)),
    target: connectorGatePoint(target, gates.target, gateDiameter(target.style))};
}
