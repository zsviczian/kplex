/** Portable SVG geometry. Only inert drawing attributes cross the publication boundary. */
const tags = ["path", "circle", "ellipse", "line", "polyline", "polygon", "rect", "g"] as const;
const attributes = {
  fill: /^(?:none|currentColor|#[0-9a-f]{3,8})$/i,
  stroke: /^(?:none|currentColor|#[0-9a-f]{3,8})$/i,
  strokeWidth: /^[\d.]+$/,
  strokeLinecap: /^(?:butt|round|square)$/,
  strokeLinejoin: /^(?:miter|round|bevel)$/,
  fillRule: /^(?:nonzero|evenodd)$/,
  opacity: /^[\d.]+$/,
  fillOpacity: /^[\d.]+$/,
  strokeOpacity: /^[\d.]+$/,
  transform: /^(?:(?:matrix|translate|scale|rotate|skewX|skewY)\([\deE+.,\s-]+\)[,\s]*)+$/,
  d: /^[mMlLhHvVcCsSqQtTaAzZeE\d+.,\s-]+$/,
  points: /^[\deE+.,\s-]+$/,
};
const coordinates = ["x", "y", "x1", "y1", "x2", "y2", "cx", "cy", "r", "rx", "ry", "width", "height"] as const;
const scalar = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;

type IconShape = Readonly<{tag: typeof tags[number]; attrs: Readonly<Record<string, string>>; shapes: readonly IconShape[]}>;
export type PublishedIcon = Readonly<{viewBox: string; attrs: Readonly<Record<string, string>>; shapes: readonly IconShape[]}>;
export const PUBLICATION_MAX_ICONS = 1024;

/** Treat missing and malformed objects as having no geometry fields. */
function iconRecord(raw: unknown): Record<string, unknown> {
  return raw && typeof raw === "object" && !Array.isArray(raw) ? raw as Record<string, unknown> : {};
}

/** Allow bounded coordinates and paint without external references, CSS or event attributes. */
function paint(raw: unknown): Record<string, string> {
  const source = iconRecord(raw);
  const result: Record<string, string> = {};
  for (const [name, pattern] of Object.entries(attributes)) {
    const value = source[name];
    const maximum = name === "d" || name === "points" ? 4096 : name === "transform" ? 128 : 32;
    if (typeof value === "string" && value.length <= maximum && pattern.test(value)) result[name] = value;
  }
  for (const name of coordinates) {
    const value = source[name];
    if (typeof value === "string" && value.length <= 32 && scalar.test(value) && Math.abs(Number(value)) <= 100_000) result[name] = value;
  }
  return result;
}

/** Rebuild the icon from allowlisted fields so it can be painted without importing SVG markup. */
export function readPublicationIcon(raw: unknown): PublishedIcon | undefined {
  const {viewBox, attrs, shapes} = iconRecord(raw);
  if (typeof viewBox !== "string" || viewBox.length > 100) return;
  const box = viewBox.trim().split(/[\s,]+/);
  if (box.length !== 4 || !box.every(value => scalar.test(value) && Math.abs(Number(value)) <= 100_000)
    || Number(box[2]) <= 0 || Number(box[3]) <= 0) return;
  let remaining = 64;
  /** Walk only recognized shape tags and spend a shared budget across nested groups. */
  function geometry(rawShapes: unknown, depth: number): IconShape[] {
    if (!Array.isArray(rawShapes) || depth > 6) return [];
    const result: IconShape[] = [];
    for (const shape of rawShapes) {
      if (remaining-- <= 0) break;
      const {tag: name, attrs, shapes} = iconRecord(shape);
      const tag = tags.find(value => value === name);
      if (tag) result.push({tag, attrs: paint(attrs), shapes: tag === "g" ? geometry(shapes, depth + 1) : []});
    }
    return result;
  }
  const safeShapes = geometry(shapes, 0);
  return safeShapes.length ? {viewBox: box.join(" "), attrs: paint(attrs), shapes: safeShapes} : undefined;
}
