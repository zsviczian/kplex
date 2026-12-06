import {getIcon} from "obsidian";
import {PUBLICATION_MAX_ICONS, readPublicationIcon, type PublishedIcon} from "../../core/plex/publicationIcon";

const svgAttributes = [
  ["stroke-width", "strokeWidth"], ["stroke-linecap", "strokeLinecap"], ["stroke-linejoin", "strokeLinejoin"],
  ["fill-rule", "fillRule"], ["fill-opacity", "fillOpacity"], ["stroke-opacity", "strokeOpacity"],
] as const;

/** Capture one copy of each resolved native icon, with no markup or host dependency in the package. */
export function publicationIcons() {
  const icons: PublishedIcon[] = [];
  const byName = new Map<string, number | null>();
  /** Resolve the native registry once per name and remember both successes and missing icons. */
  const capture = (name?: string): number | null => {
    if (!name) return null;
    if (byName.has(name)) return byName.get(name) ?? null;
    if (icons.length >= PUBLICATION_MAX_ICONS) return null;
    let remaining = 64;
    /** Translate DOM attributes to portable field names before applying the shared geometry validator. */
    function project(element: Element, depth: number): unknown {
      const attrs = Object.fromEntries(Array.from(element.attributes, ({name, value}) => [name, value]));
      for (const [svg, react] of svgAttributes) if (attrs[svg] !== undefined) attrs[react] = attrs[svg];
      const shapes: unknown[] = [];
      if (depth <= 6 && ["svg", "g"].includes(element.localName)) {
        for (const child of Array.from(element.children)) {
          if (remaining-- <= 0) break;
          shapes.push(project(child, depth + 1));
        }
      }
      return {tag: element.localName, viewBox: element.getAttribute("viewBox"), attrs, shapes};
    }
    const element = getIcon(name);
    const icon = element && readPublicationIcon(project(element, 0));
    const index = icon ? icons.push(icon) - 1 : null;
    byName.set(name, index);
    return index;
  };
  return {icons, capture};
}
