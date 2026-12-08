/** Machine-editable appearance values. These are stored style fields, independent of host paint. */
import {LINK_COLOR_FIELDS, NODE_COLOR_FIELDS, isPaletteColorId, isThemeColorName, parseLiteralColor} from "../contracts/colorValue";

type Field = Readonly<{type: "color" | "boolean"} | {type: "text"; max: number} |
  {type: "number"; min: number; max: number} | {type: "choice"; values: readonly string[]}>;

/** Advertise the same bounds and finite choices enforced at batch admission. */
function range(min: number, max: number): Field {return {type: "number", min, max};}
const text = {type: "text", max: 128} as const;
const stroke = {type: "choice", values: ["solid", "dashed", "dotted"]} as const;
const fill = {type: "choice", values: ["solid", "hachure", "cross-hatch"]} as const;
const arrow = {type: "choice", values: ["none", "arrow", "bar", "dot", "triangle"]} as const;

/** Fill the canonical stored color slots with their shared machine grammar. */
function colors(keys: readonly string[]): Record<string, Field> {
  return Object.fromEntries(keys.map(key => [key, {type: "color"}]));
}

export const CONFIGURATION_STYLE_FIELDS: Readonly<Record<"node" | "link", Readonly<Record<string, Field>>>> = {
  node: {...colors(NODE_COLOR_FIELDS), prefix: text, icon: text, fillStyle: fill,
    fontSize: range(8, 40), fontFamily: range(1, 4), maxLabelLength: range(1, 500), maxWidth: range(40, 2000),
    strokeShaprness: {type: "choice", values: ["round", "sharp"]}, strokeWidth: range(0, 8), strokeStyle: stroke,
    padding: range(0, 100), gateRadius: range(2, 8), gateOffset: range(0, 100), gateFillStyle: fill, roughness: range(0, 3),
    embedWidth: range(40, 2000), embedHeight: range(40, 2000)},
  link: {...colors(LINK_COLOR_FIELDS), strokeWidth: range(0.5, 8), strokeStyle: stroke,
    startArrowHead: arrow, endArrowHead: arrow, showLabel: {type: "boolean"}, fontSize: range(8, 40), fontFamily: range(1, 4), roughness: range(0, 3)},
};

/** Admit only editable color literals and exact typed source references. */
function validColor(value: unknown): boolean {
  if (typeof value === "string") return parseLiteralColor(value) !== null;
  if (!value || typeof value !== "object" || Object.keys(value).length !== 2 || !("kind" in value)) return false;
  return value.kind === "theme" && "variable" in value && isThemeColorName(value.variable) ||
    value.kind === "palette" && "id" in value && isPaletteColorId(value.id);
}

/** Check one explicit style value; null is reserved by the edit protocol for inheritance. */
export function validConfigurationStyleField(schema: Field, value: unknown): boolean {
  switch (schema.type) {
    case "color": return validColor(value);
    case "boolean": return typeof value === "boolean";
    case "text": return typeof value === "string" && value.length <= schema.max
      && [...value].every(character => character.charCodeAt(0) >= 32);
    case "number": return typeof value === "number" && Number.isFinite(value) && value >= schema.min && value <= schema.max;
    case "choice": return typeof value === "string" && schema.values.includes(value);
  }
}
