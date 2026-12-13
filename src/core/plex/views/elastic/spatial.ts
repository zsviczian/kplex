/** Bounded world-space queries and local placement for Elastic Canvas documents. */
import type {Role} from "../../../graph/relations";
import type {ViewPoint, ViewRect} from "../contracts";

/** Native coordinates plus half of the largest accepted native card fit inside this bound. */
export const ELASTIC_WORLD_BOUND = 1_000_100_000;
const CELL = 256;
const CARD_CLEARANCE = 28;
const MAX_INDEX_CELLS = 25;
const MAX_QUERY_CELLS = 1024;
const MAX_PLACEMENT_RINGS = 8;

export type ElasticSize = Readonly<{width: number; height: number}>;
export type ElasticSpatialRow = Readonly<{id: string; position: ViewPoint; size?: ElasticSize}>;
export type ElasticSpatialIndex = Readonly<{within: (bounds: ViewRect) => readonly string[]; bounds: ViewRect | null}>;
const DEFAULT_SIZE: ElasticSize = {width: 180, height: 68};
const ROLE_OFFSET: Readonly<Record<Role, ViewPoint>> = {
  parent: {x: 0, y: -1}, child: {x: 0, y: 1}, left: {x: -1, y: 0}, right: {x: 1, y: 0},
  previous: {x: -1, y: -1}, next: {x: 1, y: 1}, sibling: {x: 1, y: -1},
};

/** Runtime coordinates are finite and bounded before entering the shared geometry owner. */
export function validElasticPosition(point: ViewPoint): boolean {
  return Number.isFinite(point.x) && Math.abs(point.x) <= ELASTIC_WORLD_BOUND
    && Number.isFinite(point.y) && Math.abs(point.y) <= ELASTIC_WORLD_BOUND;
}

/** Missing measurements use the common ordinary-card envelope until that card is measured. */
function measuredSize(size?: ElasticSize): ElasticSize {
  if (!size || !Number.isFinite(size.width) || size.width <= 0 || !Number.isFinite(size.height) || size.height <= 0) return DEFAULT_SIZE;
  return {width: Math.min(size.width, ELASTIC_WORLD_BOUND), height: Math.min(size.height, ELASTIC_WORLD_BOUND)};
}

/** Stored positions describe card centers. The spatial owner queries top-left rectangles. */
function cardBounds(position: ViewPoint, size?: ElasticSize, clearance = 0): ViewRect {
  const box = measuredSize(size);
  return {x: position.x - box.width / 2 - clearance, y: position.y - box.height / 2 - clearance,
    width: box.width + 2 * clearance, height: box.height + 2 * clearance};
}

/** Ordinary card collisions include touching the requested clearance boundary. */
function intersects(a: ViewRect, b: ViewRect): boolean {
  return a.x <= b.x + b.width && a.x + a.width >= b.x && a.y <= b.y + b.height && a.y + a.height >= b.y;
}

/** Derive cell coverage in constant time before deciding whether enumeration is economical. */
function cellSpan(bounds: ViewRect) {
  const left = Math.floor(bounds.x / CELL);
  const right = Math.floor((bounds.x + bounds.width) / CELL);
  const top = Math.floor(bounds.y / CELL);
  const bottom = Math.floor((bounds.y + bounds.height) / CELL);
  return {left, right, top, bottom, count: (right - left + 1) * (bottom - top + 1)};
}

/** Deterministic cell keys avoid assumptions about card IDs or signed coordinate ranges. */
function cellKey(x: number, y: number): string {
  return x + ":" + y;
}

/** Produce an encompassing top-left rectangle without disturbing existing positions. */
function unionBounds(previous: ViewRect | null, next: ViewRect): ViewRect {
  if (!previous) return next;
  const x = Math.min(previous.x, next.x), y = Math.min(previous.y, next.y);
  return {x, y, width: Math.max(previous.x + previous.width, next.x + next.width) - x,
    height: Math.max(previous.y + previous.height, next.y + next.height) - y};
}

/**
 * Each committed document can retain one query index. Spacious queries and oversized cards
 * use exact rectangle checks rather than creating a grid proportional to imported coordinates.
 * The placement owner may append new cards only during its synchronous admission transaction.
 */
export class ElasticPlacementIndex implements ElasticSpatialIndex {
  private readonly rectangles = new Map<string, ViewRect>();
  private readonly cells = new Map<string, string[]>();
  private readonly oversized: string[] = [];
  private extent: ViewRect | null = null;

  /** Index one immutable set of admitted geometry for scene culling or placement. */
  constructor(rows: Iterable<ElasticSpatialRow>) {
    for (const row of rows) this.add(row);
  }

  /** Return current indexed geometric extent for Fit and rare dense-placement fallback. */
  get bounds(): ViewRect | null { return this.extent; }

  /** Add a new card to the placement transaction without rebuilding for the rest of the batch. */
  add(row: ElasticSpatialRow): void {
    if (this.rectangles.has(row.id) || !validElasticPosition(row.position)) return;
    const rect = cardBounds(row.position, row.size);
    this.rectangles.set(row.id, rect);
    this.extent = unionBounds(this.extent, rect);
    const span = cellSpan(rect);
    if (span.count > MAX_INDEX_CELLS) {
      this.oversized.push(row.id);
      return;
    }
    for (let x = span.left; x <= span.right; x++) for (let y = span.top; y <= span.bottom; y++) {
      const key = cellKey(x, y), prior = this.cells.get(key);
      if (prior) prior.push(row.id);
      else this.cells.set(key, [row.id]);
    }
  }

  /** Return exact overlapping card IDs once each, including oversized editor envelopes. */
  within(bounds: ViewRect): readonly string[] {
    if (!this.extent || !intersects(this.extent, bounds)) return [];
    const span = cellSpan(bounds), matches: string[] = [];
    if (!Number.isFinite(span.count) || span.count > MAX_QUERY_CELLS) {
      for (const [id, rect] of this.rectangles) if (intersects(bounds, rect)) matches.push(id);
      return matches;
    }
    const candidates = new Set(this.oversized);
    for (let x = span.left; x <= span.right; x++) for (let y = span.top; y <= span.bottom; y++) {
      for (const id of this.cells.get(cellKey(x, y)) ?? []) candidates.add(id);
    }
    for (const id of candidates) {
      const rect = this.rectangles.get(id);
      if (rect && intersects(bounds, rect)) matches.push(id);
    }
    return matches;
  }
}

/** Clamp placement fallback inside the same finite range used when importing positions. */
function clamped(value: number): number {
  return Math.max(-ELASTIC_WORLD_BOUND, Math.min(ELASTIC_WORLD_BOUND, value));
}

/**
 * Place a new node near the source or requested point. Try the role's natural side first,
 * then a bounded ring search with measured clearance. A crowded area falls back just
 * outside the existing extent. Existing cards never move to admit a new one.
 */
export function placeElasticCard(index: ElasticSpatialIndex, origin: ViewPoint, size?: ElasticSize, role?: Role,
  originSize?: ElasticSize): ViewPoint {
  const card = measuredSize(size), source = measuredSize(originSize);
  const offset = role ? ROLE_OFFSET[role] : {x: 0, y: 0};
  const preferred = {
    x: origin.x + offset.x * (source.width / 2 + card.width / 2 + CARD_CLEARANCE * 2),
    y: origin.y + offset.y * (source.height / 2 + card.height / 2 + CARD_CLEARANCE * 2),
  };
  if (validElasticPosition(preferred) && index.within(cardBounds(preferred, card, CARD_CLEARANCE)).length === 0) return preferred;
  const xStep = card.width + CARD_CLEARANCE * 2, yStep = card.height + CARD_CLEARANCE * 2;
  for (let ring = 1; ring <= MAX_PLACEMENT_RINGS; ring++) {
    for (let row = -ring; row <= ring; row++) for (let column = -ring; column <= ring; column++) {
      if (Math.abs(column) !== ring && Math.abs(row) !== ring) continue;
      const point = {x: preferred.x + column * xStep, y: preferred.y + row * yStep};
      if (validElasticPosition(point) && index.within(cardBounds(point, card, CARD_CLEARANCE)).length === 0) return point;
    }
  }
  const extent = index.bounds;
  if (extent) {
    const right = extent.x + extent.width + xStep;
    if (Math.abs(right) <= ELASTIC_WORLD_BOUND) return {x: right, y: clamped(preferred.y)};
    const left = extent.x - xStep;
    if (Math.abs(left) <= ELASTIC_WORLD_BOUND) return {x: left, y: clamped(preferred.y)};
  }
  return {x: clamped(preferred.x), y: clamped(preferred.y)};
}
