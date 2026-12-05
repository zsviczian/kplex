/** Admit only portable theme values. Never attach untrusted CSS to the page. */
import type {CSSProperties} from "react";
import {parseLiteralColor} from "../core/contracts/colorValue";
import {colorContrastRatio, compositeColor} from "../core/plex/colorContrast";
import {readPublicationThemeToken, type PublicationThemeMode} from "../core/plex/publicationTheme";

const rule = /\s*(?:\.kplex-publication\s*\{([^{}]*)\}|@media\s*\(\s*prefers-color-scheme:\s*(light|dark)\s*\)\s*\{\s*\.kplex-publication\s*\{([^{}]*)\}\s*\})\s*/yu;

/** Convert the exported literal stylesheet to author or legacy system-mode theme properties. */
export function readPublicationTheme(value: string): CSSProperties {
  if (!value.length || value.length > 16 * 1024) throw new Error("Unsupported publication theme");
  const values: Record<string, string> = {};
  const applied = new Set<string>();
  let offset = 0;
  while (offset < value.length) {
    rule.lastIndex = offset;
    const match = rule.exec(value);
    if (!match) throw new Error("Unsupported publication theme");
    offset = rule.lastIndex;
    const declarations = (match[1] ?? match[3]).split(";").map(declaration => declaration.trim()).filter(Boolean);
    const modes = declarations.filter(declaration => declaration.startsWith("color-scheme"));
    if (modes.length) {
      const authorMode = /^color-scheme\s*:\s*(light|dark)$/.exec(modes[0])?.[1];
      if (!authorMode || modes.length !== 1 || match[2] || applied.has("author")) throw new Error("Unsupported publication mode");
      values.colorScheme = authorMode;
    }
    const mode = modes.length ? "author" : match[2] ?? "light";
    if (applied.has(mode)) throw new Error("Duplicate publication theme mode");
    applied.add(mode);
    for (const declaration of declarations) {
      if (declaration === modes[0]) continue;
      const token = /^--([a-z][a-z0-9-]*)\s*:\s*(.+)$/u.exec(declaration);
      const literal = token && readPublicationThemeToken(token[1], token[2]);
      if (!token || literal === undefined || literal === null) throw new Error("Unsupported publication theme token");
      values["--kplex-published-" + mode + "-" + token[1]] = literal;
    }
  }
  return values;
}

/** Project only the selected palette onto the reader's author variables. */
export function selectPublicationTheme(values: CSSProperties | undefined, mode: PublicationThemeMode): CSSProperties {
  const prefix = `--kplex-published-${mode}-`;
  const otherPrefix = `--kplex-published-${mode === "dark" ? "light" : "dark"}-`;
  const tokens = (values ?? {}) as Readonly<Record<string, unknown>>;
  const text = parseLiteralColor(tokens[prefix + "text-normal"]);
  const panel = parseLiteralColor(tokens[prefix + "background-secondary"] ?? tokens[prefix + "background-primary"]);
  const selected: Record<string, string> = {colorScheme: mode};
  for (const [name, value] of Object.entries(tokens)) {
    if (!name.startsWith(prefix) || typeof value !== "string") continue;
    const token = name.slice(prefix.length);
    // Some themes define their button colors only on the active body. An opposite-mode sample can inherit them.
    if (text && (token === "interactive-normal" || token === "interactive-hover") && value === tokens[otherPrefix + token]) {
      const fill = parseLiteralColor(value);
      const contrast = fill && colorContrastRatio(text, panel ? compositeColor(fill, panel) : fill);
      if (contrast !== null && contrast < 3) continue;
    }
    selected["--kplex-published-author-" + token] = value;
  }
  return selected;
}
