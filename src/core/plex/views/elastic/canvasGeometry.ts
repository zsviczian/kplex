/**
 * Converts center-based Elastic positions into native Canvas rectangles.
 * Native dimensions and previously saved overlaps remain authoritative across reopen.
 * Only the first Elastic save may scale and make bounded local collision corrections.
 */
export interface CanvasCenter {
  readonly x: number;
  readonly y: number;
}

export interface CanvasRectangle extends CanvasCenter {
  readonly width: number;
  readonly height: number;
}

export interface CanvasPlacementInput extends CanvasRectangle {
  readonly id: string;
  readonly worldSize?: boolean;
}

export type CanvasSide = "top" | "right" | "bottom" | "left";

const initialScales = [2, 3, 4, 6, 8] as const;
const inspectCount = 128;
const cellSize = 512;
const clearance = 12;

/** Convert a native card's top-left geometry back to an exact center. */
export function elasticCardCenter(card: CanvasRectangle, scale: number): CanvasCenter {
  return {x: (card.x + card.width / 2) / scale, y: (card.y + card.height / 2) / scale};
}

/** Round once from an Elastic center and retain the standard native dimensions. */
function nativeRectangle(card: CanvasPlacementInput, scale: number): CanvasRectangle {
  const width = card.worldSize ? Math.round(card.width * scale) : card.width;
  const height = card.worldSize ? Math.round(card.height * scale) : card.height;
  return {
    x: Math.round(scale * card.x - width / 2),
    y: Math.round(scale * card.y - height / 2),
    width,
    height,
  };
}

/** A positive clearance keeps neighboring native card borders distinct. */
function overlaps(a: CanvasRectangle, b: CanvasRectangle): boolean {
  return a.x < b.x + b.width + clearance && b.x < a.x + a.width + clearance
    && a.y < b.y + b.height + clearance && b.y < a.y + a.height + clearance;
}

/** Choose one scale from a deterministic bounded sample of the initial layout. */
function initialScale(cards: readonly CanvasPlacementInput[]): number {
  const count = Math.min(cards.length, inspectCount);
  const sample = Array.from({length: count}, (_, index) => cards[Math.floor(index * cards.length / count)]);
  const minimum = initialScales[0];
  let lowestCollisions = Number.POSITIVE_INFINITY;
  let scale: number = minimum;
  for (const candidate of initialScales) {
    const positions = sample.map(card => nativeRectangle(card, candidate));
    let collisions = 0;
    for (let first = 0; first < positions.length; first++) {
      for (let second = first + 1; second < positions.length; second++) {
        if (overlaps(positions[first], positions[second])) collisions++;
      }
    }
    if (collisions < lowestCollisions) {
      lowestCollisions = collisions;
      scale = candidate;
    }
    if (!collisions) break;
  }
  return scale;
}

/** Address all grid cells touched by a new card and its clearance margin. */
function cells(card: CanvasRectangle): string[] {
  const result: string[] = [];
  const left = Math.floor((card.x - clearance) / cellSize);
  const right = Math.floor((card.x + card.width + clearance) / cellSize);
  const top = Math.floor((card.y - clearance) / cellSize);
  const bottom = Math.floor((card.y + card.height + clearance) / cellSize);
  for (let x = left; x <= right; x++) {
    for (let y = top; y <= bottom; y++) result.push(x + ":" + y);
  }
  return result;
}

/** Test a fixed set of nearby candidate offsets ordered by distance. */
function localOffsets(): readonly CanvasCenter[] {
  const result: CanvasCenter[] = [];
  for (let x = -6; x <= 6; x++) {
    for (let y = -6; y <= 6; y++) {
      if (x || y) result.push({x, y});
    }
  }
  return result.sort((a, b) => a.x ** 2 + a.y ** 2 - b.x ** 2 - b.y ** 2);
}

const offsets = localOffsets();

/** Center-to-center routing chooses a physically appropriate native side on each card. */
export function closestCanvasSide(from: CanvasRectangle, to: CanvasRectangle): CanvasSide {
  const x = (to.x + to.width / 2 - from.x - from.width / 2) / from.width;
  const y = (to.y + to.height / 2 - from.y - from.height / 2) / from.height;
  if (Math.abs(x) >= Math.abs(y)) return x < 0 ? "left" : "right";
  return y < 0 ? "top" : "bottom";
}

/** Place bounded new native cards with stable scale and report any first-save adjustment. */
export function nativeCanvasPlacement(
  cards: readonly CanvasPlacementInput[],
  existingScale: number | undefined,
): {scale: number; rectangles: ReadonlyMap<string, CanvasRectangle>; adjusted: number; overlapping: number} {
  const scale = existingScale ?? initialScale(cards);
  const rectangles = new Map<string, CanvasRectangle>();
  if (existingScale !== undefined || cards.some(card => {
    const size = nativeRectangle(card, scale);
    return size.width > cellSize * 4 || size.height > cellSize * 4;
  })) {
    for (const card of cards) rectangles.set(card.id, nativeRectangle(card, scale));
    return {scale, rectangles, adjusted: 0, overlapping: 0};
  }

  const grid = new Map<string, CanvasRectangle[]>();
  let adjusted = 0;
  let overlapping = 0;

  /** Check only nearby admitted cards. A dense bucket conservatively remains occupied. */
  function occupied(card: CanvasRectangle): boolean {
    for (const key of cells(card)) {
      const bucket = grid.get(key);
      if (!bucket) continue;
      if (bucket.length > inspectCount || bucket.some(other => overlaps(other, card))) return true;
    }
    return false;
  }

  for (const card of cards) {
    const desired = nativeRectangle(card, scale);
    let at = desired;
    if (occupied(at)) {
      const stepX = Math.ceil(desired.width / 2);
      const stepY = Math.ceil(desired.height / 2);

      // A malformed or dense scene cannot force an unbounded search for a native slot.
      for (const offset of offsets) {
        const candidate = {...desired, x: desired.x + stepX * offset.x, y: desired.y + stepY * offset.y};
        if (occupied(candidate)) continue;
        at = candidate;
        adjusted++;
        break;
      }
      if (at === desired) overlapping++;
    }
    rectangles.set(card.id, at);
    for (const key of cells(at)) {
      const bucket = grid.get(key);
      if (bucket) bucket.push(at);
      else grid.set(key, [at]);
    }
  }
  return {scale, rectangles, adjusted, overlapping};
}
