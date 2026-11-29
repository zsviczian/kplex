/** Capture an author-approved snapshot of Obsidian's portable CSS values in the native window. */
import {isPaletteColorId, isThemeColorName, type ColorValue} from "../../core/contracts/colorValue";
import type {ColorPreferencesV1} from "../../core/plex/colorPreferences";
import {publicationThemeTokens, writePublicationTheme} from "../../core/plex/publicationTheme";
import {paletteColorProperty, themeColorProperty} from "./colorPresentation";

const colorSpelling = /^[a-z0-9#(),.% /+-]+$/i;
const themeSources: Readonly<Record<string, string>> = {
  "kplex-publication-panel": "background-secondary",
  "kplex-publication-link": "graph-line",
};

/** Resolve colors in the actual owning document without carrying CSS expressions into the export. */
export function publicationColors(document: Document, settings?: Readonly<{colorPreferences: ColorPreferencesV1; backgroundColor?: ColorValue}>) {
  const owner = document.defaultView;
  const element = document.querySelector(".kplex-app") ?? document.body;
  const tokens = owner?.getComputedStyle(element);
  const mode = document.body.classList.contains("theme-dark") ? "dark" : "light";
  const palette = new Map(settings?.colorPreferences.palette.map(pair => [pair.id, pair[mode]]));
  const canvas = document.createElementNS("http://www.w3.org/1999/xhtml", "canvas") as HTMLCanvasElement;
  canvas.width = canvas.height = 1;
  const context = canvas.getContext("2d", {willReadFrequently: true});
  const colors = new Map<string, string | undefined>();
  /** Normalize an allowed CSS color to inert sRGB hex, including Obsidian's newer OKLCH values. */
  const hex = (value: string): string | undefined => {
    const color = value.trim();
    if (!context || !color || color.length > 256 || !colorSpelling.test(color)) return undefined;
    if (colors.has(color)) return colors.get(color);
    context.fillStyle = "#010203";
    context.fillStyle = color;
    if (context.fillStyle === "#010203") {
      context.fillStyle = "#040506";
      context.fillStyle = color;
      if (context.fillStyle === "#040506") return undefined;
    }
    let result: string | undefined = /^#[a-f0-9]{6}$/i.test(context.fillStyle) ? context.fillStyle : undefined;
    if (result === undefined) {
      const rgba = /^rgba\((\d+), (\d+), (\d+), ([.\d]+)\)$/.exec(context.fillStyle);
      // Preserve low-alpha RGB channels when the CSS parser already supplies exact components.
      const channels = rgba ? rgba.slice(1).map((part, index) => Math.round(Number(part) * (index === 3 ? 255 : 1))) : undefined;
      if (!channels) {
        context.clearRect(0, 0, 1, 1);
        context.fillRect(0, 0, 1, 1);
      }
      const pixel = channels ?? context.getImageData(0, 0, 1, 1).data;
      result = "#" + Array.from(pixel).slice(0, pixel[3] === 255 ? 3 : 4).map(channel => channel.toString(16).padStart(2, "0")).join("");
    }
    colors.set(color, result);
    return result;
  };

  /** Resolve native named and theme-backed styles while dropping their source identities. */
  const resolve = (color: ColorValue | undefined): string | undefined => {
    if (color === undefined || color === null) return undefined;
    if (typeof color === "string") return hex(color);
    if (color.kind === "palette" && isPaletteColorId(color.id)) return hex(tokens?.getPropertyValue(paletteColorProperty(color.id)) ?? "") ?? hex(palette.get(color.id) ?? "");
    if (color.kind !== "theme" || !isThemeColorName(color.variable)) return undefined;
    return hex(tokens?.getPropertyValue(themeColorProperty(color.variable)) ?? "") ?? hex(tokens?.getPropertyValue(color.variable) ?? "");
  };

  /** Preserve the author's active Obsidian mode and the reading-view typography in that mode. */
  const stylesheet = (): string => {
    const pane = document.querySelector(".markdown-reading-view .markdown-rendered, .markdown-preview-view.markdown-rendered");
    const note = pane ? owner?.getComputedStyle(pane) : undefined;
    const bodyText: Readonly<Record<string, string | undefined>> = {
      "font-text": note?.fontFamily,
      "font-text-size": note?.fontSize,
      "line-height-normal": note?.lineHeight === "normal" ? undefined : note?.lineHeight,
    };
    const values = new Map<string, string>();
    for (const [name, kind] of publicationThemeTokens) {
      const source = "--" + (themeSources[name] ?? name);
      const raw = bodyText[name] || note?.getPropertyValue(source).trim() || tokens?.getPropertyValue(source).trim();
      if (!raw) continue;
      const value = kind === "color" ? hex(raw) : raw;
      if (value !== undefined) values.set(name, value);
    }
    const canvasColor = resolve(settings?.backgroundColor);
    if (canvasColor) values.set("kplex-publication-canvas", canvasColor);
    return writePublicationTheme(mode, values);
  };

  return {resolve, stylesheet};
}
