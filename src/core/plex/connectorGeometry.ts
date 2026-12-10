/** SVG connector geometry shared by native and browser views. */
import type {PhysicalPort, ViewPoint} from "./views/contracts";

type ConnectorCardBounds = ViewPoint & Readonly<{width: number; height: number}>;
type RoundedConnectorCard = ConnectorCardBounds & Readonly<{radius: number}>;
type EdgeGeometry = {d: string; midpoint: ViewPoint};
const GATE_GAP = 3;

/** Intersect the outward center ray with the straight sides or rounded corner of a painted card. */
function cardBoundary(node: RoundedConnectorCard, toward: ViewPoint): ViewPoint {
  const dx = toward.x - node.x, dy = toward.y - node.y, width = node.width / 2, height = node.height / 2;
  const x = Math.abs(dx), y = Math.abs(dy), radius = Math.min(width, height, node.radius);
  let t = Math.min(x ? width / x : Infinity, y ? height / y : Infinity);
  if (radius > 0 && x * t > width - radius && y * t > height - radius) {
    const cx = width - radius, cy = height - radius, a = x * x + y * y, b = -2 * (x * cx + y * cy);
    const c = cx * cx + cy * cy - radius * radius;
    t = (-b + Math.sqrt(Math.max(0, b * b - 4 * a * c))) / (2 * a);
  }
  return {x: node.x + dx * t, y: node.y + dy * t};
}

/** Clip a center-to-center connector to the card bodies and suppress spans through overlapping cards. */
export function connectorCenterPoints(source: RoundedConnectorCard, target: RoundedConnectorCard): Readonly<{source: ViewPoint; target: ViewPoint}> | null {
  const dx = target.x - source.x, dy = target.y - source.y;
  if (!Number.isFinite(dx + dy) || dx === 0 && dy === 0) return null;
  const a = cardBoundary(source, target), b = cardBoundary(target, source);
  return (b.x - a.x) * dx + (b.y - a.y) * dy > 0 ? {source: a, target: b} : null;
}

/** Position a physical gate from the same center-relative card bounds used for painting. */
export function connectorGatePoint(node: ConnectorCardBounds, gate: PhysicalPort, diameter: number): ViewPoint {
  const gateRadius = diameter / 2;
  switch (gate) {
    case "top": return { x: node.x, y: node.y - node.height / 2 - GATE_GAP - gateRadius };
    case "bottom": return { x: node.x, y: node.y + node.height / 2 + GATE_GAP + gateRadius };
    case "left": return { x: node.x - node.width / 2 - GATE_GAP - gateRadius, y: node.y };
    case "right": return { x: node.x + node.width / 2 + GATE_GAP + gateRadius, y: node.y };
  }
}

function gateVector(gate: PhysicalPort): ViewPoint {
  switch (gate) {
    case "top": return { x: 0, y: -1 };
    case "bottom": return { x: 0, y: 1 };
    case "left": return { x: -1, y: 0 };
    case "right": return { x: 1, y: 0 };
  }
}

function cubicPoint(a: ViewPoint, c1: ViewPoint, c2: ViewPoint, b: ViewPoint, t: number): ViewPoint {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  return {
    x: uu * u * a.x + 3 * uu * t * c1.x + 3 * u * tt * c2.x + tt * t * b.x,
    y: uu * u * a.y + 3 * uu * t * c1.y + 3 * u * tt * c2.y + tt * t * b.y,
  };
}

/** Construct the shared SVG route and caption anchor after host-specific endpoint clipping. */
export function edgeGeometry(a: ViewPoint, b: ViewPoint, sourceGate: PhysicalPort, targetGate: PhysicalPort, connectorStyle: "bezier" | "straight"): EdgeGeometry {
  if (connectorStyle === "straight") {
    return { d: `M ${a.x} ${a.y} L ${b.x} ${b.y}`, midpoint: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 } };
  }

  // TheBrain-style connectors are deliberately shallow. Shorter control handles avoid the
  // exaggerated loops produced when lateral displacement is large compared with node spacing.
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  const control = Math.max(20, Math.min(108, distance * 0.20));
  const av = gateVector(sourceGate);
  const bv = gateVector(targetGate);
  const c1 = { x: a.x + av.x * control, y: a.y + av.y * control };
  const c2 = { x: b.x + bv.x * control, y: b.y + bv.y * control };
  return {
    d: `M ${a.x} ${a.y} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${b.x} ${b.y}`,
    midpoint: cubicPoint(a, c1, c2, b, 0.5),
  };
}
