/** Describe a single committed renderer style from captured appearance and matching lens layers.
 * This module keeps finite readback records with the scene lifetime. It never evaluates predicates,
 * measures the DOM, reads notes or acquires a graph source. */
import {PUBLIC_STYLE_INSPECTION_LIMITS, PublicApiError, type PublicCanvasStyle,
  type PublicStyleLayer, type PublicStyleTarget, type PublicStyleValues} from "../application/publicApiContracts";
import {colorValuesEqual} from "../core/contracts/colorValue";
import {CONFIGURATION_STYLE_FIELDS} from "../core/plex/configurationStyleFields";
import type {ElementStyleLayer} from "../index/style";
import type {CompiledGraphLens} from "../lens/GraphLens";
import type {LinkStyle, NodeStyle} from "../types";

const nodeFields = Object.keys(CONFIGURATION_STYLE_FIELDS.node);
const linkFields = Object.keys(CONFIGURATION_STYLE_FIELDS.link);

type Appearance = NodeStyle | LinkStyle;

/** Pick only supported scalar and color fields. Historic opaque color strings retain their identity. */
function styleValues(target: PublicStyleTarget, input: Appearance): PublicStyleValues {
  const values: Record<string, PublicStyleValues[string]> = {};
  for (const field of target.kind === "node" ? nodeFields : linkFields) {
    const value: unknown = Reflect.get(input, field);
    if (typeof value === "number" && Number.isFinite(value) || typeof value === "boolean" || typeof value === "string")
      values[field] = value;
    else if (value && typeof value === "object" && "kind" in value) {
      if (value.kind === "palette" && "id" in value && typeof value.id === "string")
        values[field] = {kind: "palette", id: value.id};
      if (value.kind === "theme" && "variable" in value && typeof value.variable === "string")
        values[field] = {kind: "theme", variable: value.variable};
    }
  }
  return values;
}

/** Record only the matches already used by the renderer, with a sentinel for overflow. */
export function captureStyleLenses(): {layers: CompiledGraphLens[]; applied: (lens: CompiledGraphLens) => void} {
  const layers: CompiledGraphLens[] = [];
  return {layers, applied: /** Closing the trace budget never interrupts rendering. */ lens => {
    if (layers.length <= PUBLIC_STYLE_INSPECTION_LIMITS.layers) layers.push(lens);
  }};
}

/** Assemble a selected style trace only on request. Winners omit values supplied by the
 * renderer itself, such as a scaled sibling's font size. Native CSS remains live in paint. */
export function summarizePublicStyle(target: PublicStyleTarget, effective: Appearance, baseline: Appearance,
  appearance: readonly ElementStyleLayer<Appearance>[], lenses: readonly CompiledGraphLens[],
  paint: Readonly<Record<string, string>>): PublicCanvasStyle {
  if (appearance.length + lenses.length > PUBLIC_STYLE_INSPECTION_LIMITS.layers)
    throw new PublicApiError("LIMIT_EXCEEDED", "Style inspection exceeds its layer budget.");
  const layers: PublicStyleLayer[] = [], style = styleValues(target, effective);
  let sources = lenses.length;
  for (const layer of appearance) {
    sources += layer.sources.length;
    if (sources > PUBLIC_STYLE_INSPECTION_LIMITS.sources)
      throw new PublicApiError("LIMIT_EXCEEDED", "Style inspection exceeds its source budget.");
    layers.push({sources: layer.sources, values: styleValues(target, layer.style)});
  }
  for (const lens of lenses) {
    const values = target.kind === "node" ? lens.style?.node : lens.style?.edge;
    if (values) layers.push({sources: [{kind: "lens", id: lens.id, name: lens.name}], values: styleValues(target, values)});
  }
  const winners: Record<string, number> = {};
  for (const [index, layer] of layers.entries()) {
    for (const [field, value] of Object.entries(layer.values)) {
      if (colorValuesEqual(value, style[field])) winners[field] = index;
      else delete winners[field];
    }
  }
  return {target, effective: style, withoutStyleLenses: styleValues(target, baseline), layers, winners, paint};
}

/** Retain exact occurrence callbacks for this render only; an omitted tail cannot prove absence. */
export class PublicNodeStyleFrame {
  private readonly reads = new Map<string, (() => PublicCanvasStyle) | null>();
  private truncated = false;

  /** Store only rendered public targets, bounded independently of native scene size. */
  add(id: string, read: () => PublicCanvasStyle): void {
    if (this.reads.has(id)) this.reads.set(id, null);
    else if (this.reads.size < PUBLIC_STYLE_INSPECTION_LIMITS.nodes) this.reads.set(id, read);
    else this.truncated = true;
  }

  /** No path normalization or current-metadata lookup can substitute for the captured occurrence. */
  read(id: string): PublicCanvasStyle {
    const read = this.reads.get(id);
    if (read) return read();
    if (read === null) throw new PublicApiError("UNAVAILABLE", "The canvas has an ambiguous occurrence identity.");
    if (this.truncated) throw new PublicApiError("LIMIT_EXCEEDED", "The requested occurrence may lie beyond the style inspection limit.");
    throw new PublicApiError("NOT_FOUND", "The node occurrence is not painted in this canvas.");
  }
}

/** Find one exact painted link in a bounded inventory without copying a second edge list. */
export function publicStyleLink<T>(rows: readonly T[], id: string, identify: (row: T) => string): T | undefined {
  for (let index = 0; index < Math.min(rows.length, PUBLIC_STYLE_INSPECTION_LIMITS.links); index++) {
    if (identify(rows[index]) === id) return rows[index];
  }
  if (rows.length > PUBLIC_STYLE_INSPECTION_LIMITS.links)
    throw new PublicApiError("LIMIT_EXCEEDED", "The requested link may lie beyond the style inspection limit.");
  return undefined;
}
