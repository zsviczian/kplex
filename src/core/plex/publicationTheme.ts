/** The finite literal appearance contract shared by the publishing host and browser reader. */
type ThemeToken = "color" | "font" | "length" | "line-height" | "weight" | "font-style";
export type PublicationThemeMode = "light" | "dark";
export type PublicationThemeChoice = PublicationThemeMode | "current" | "both";

export const publicationThemeTokens: ReadonlyMap<string, ThemeToken> = new Map([
  ...[
    "background-primary", "background-secondary", "background-modifier-border", "background-modifier-hover",
    "text-normal", "text-muted", "text-faint", "interactive-accent", "interactive-normal", "interactive-hover", "text-on-accent",
    "kplex-publication-panel", "kplex-publication-link", "kplex-publication-canvas", "link-color", "link-color-hover", "link-external-color",
    "code-background", "code-normal", "blockquote-border-color", "blockquote-color", "table-border-color",
    "table-header-background", "text-highlight-bg", "color-red", "color-green", "color-orange", "color-blue",
    "color-cyan", "color-purple",
  ].map((name): [string, ThemeToken] => [name, "color"]),
  ...["font-interface", "font-text", "font-monospace", "inline-title-font"].map((name): [string, ThemeToken] => [name, "font"]),
  ...["font-ui-medium", "font-text-size", "p-spacing", "heading-spacing", "inline-title-size", "input-radius", "button-radius", "callout-radius"]
    .map((name): [string, ThemeToken] => [name, "length"]),
  ["line-height-normal", "line-height"],
  ["inline-title-weight", "weight"],
  ["inline-title-color", "color"],
  ...[1, 2, 3, 4, 5, 6].flatMap((level): [string, ThemeToken][] => [
    ["h" + level + "-color", "color"], ["h" + level + "-size", "length"], ["h" + level + "-weight", "weight"],
    ["h" + level + "-font", "font"], ["h" + level + "-line-height", "line-height"], ["h" + level + "-style", "font-style"],
  ]),
]);

const genericFonts = new Set(["serif", "sans-serif", "monospace", "cursive", "fantasy", "system-ui",
  "ui-serif", "ui-sans-serif", "ui-monospace", "ui-rounded", "emoji", "math", "fangsong", "-apple-system"]);
const reservedFonts = new Set(["inherit", "initial", "revert", "revert-layer", "unset", "default"]);

/** Retain bounded font family names. Generated styling never imports or embeds font assets. */
function fontList(value: string): string | undefined {
  const entries = value.split(",");
  if (!entries.length || entries.length > 10) return undefined;
  const fonts: string[] = [];
  for (const entry of entries) {
    const part = entry.trim(), quoted = /^(['"])(.*?)\1$/u.exec(part);
    const name = quoted?.[2] ?? part;
    if (!/^[\p{L}\p{N}][\p{L}\p{M}\p{N} _.-]{0,79}$/u.test(name) && name !== "-apple-system") return undefined;
    if (reservedFonts.has(name.toLowerCase())) return undefined;
    fonts.push(!quoted && genericFonts.has(name.toLowerCase()) ? name.toLowerCase() : JSON.stringify(name));
  }
  return fonts.join(", ");
}

/** Canonically bound typographic dimensions while keeping relative lengths relative in the reader. */
function lengthValue(value: string): string | undefined {
  if (value === "0") return value;
  const match = /^(\d{1,3}(?:\.\d{1,4})?|\.\d{1,4})(px|rem|em)$/.exec(value);
  if (!match) return undefined;
  const size = Number(match[1]), unit = match[2];
  return size <= (unit === "px" ? 160 : 8) ? String(size) + unit : undefined;
}

/** Accept only a literal with the spelling and range expected by that specific portable token. */
export function readPublicationThemeToken(name: string, raw: string): string | undefined {
  const value = raw.trim();
  if (!value || value.length > 320) return undefined;
  switch (publicationThemeTokens.get(name)) {
    case "color": return /^#[\da-f]{6}(?:[\da-f]{2})?$/i.test(value) ? value.toLowerCase() : undefined;
    case "font": return fontList(value);
    case "length": return lengthValue(value);
    case "line-height": return /^(?:[1-3](?:\.\d{1,4})?|0\.[5-9]\d{0,3}|4(?:\.0{1,4})?)$/.test(value) ? String(Number(value)) : lengthValue(value);
    case "weight": return value === "normal" || value === "bold" || /^(?:[1-9]\d{0,2}|1000)$/.test(value) ? value : undefined;
    case "font-style": return /^(?:normal|italic|oblique)$/.test(value) ? value : undefined;
    default: return undefined;
  }
}

/** Serialize the recorded mode and only individually admitted literal declarations. */
export function writePublicationTheme(mode: PublicationThemeMode, values: ReadonlyMap<string, string>, conditional = false): string {
  const declarations = conditional ? [] : ["  color-scheme: " + mode + ";"];
  for (const [name, raw] of values) {
    const value = readPublicationThemeToken(name, raw);
    if (value !== undefined) declarations.push("  --" + name + ": " + value + ";");
  }
  const css = ".kplex-publication {\n" + declarations.join("\n") + "\n}\n";
  return conditional ? `@media (prefers-color-scheme: ${mode}) {\n${css}}\n` : css;
}
