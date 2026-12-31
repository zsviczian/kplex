/** Resolve contrast for the mounted paint surfaces. The existing ColorScope owns CSS invalidation. */
import {ColorSampleReader} from "../adapters/obsidian/colorSample";
import {formatLiteralColor, parseLiteralColor, type LiteralColor} from "../core/contracts/colorValue";
import {automaticNodeText, compositeColor, nodeTextSurfaces} from "../core/plex/colorContrast";
import {alphaHexToCss, nodeHatchColor, type NodePaint, type NodePaintFallbacks} from "../index/style";
import type {ResolvedNodeStyle} from "../types";

const MARK = "data-kplex-auto-contrast";
const BACKDROP = "data-kplex-contrast-backdrop";
const SELECTOR = `[${MARK}]`;
const FOREGROUND = "--_kplex-contrast-text";
const SURFACES = `[${BACKDROP}], .kplex-history-bar, .kplex-pinned-bar`;
const CACHE_LIMIT = 512;
type TextPaint = readonly [foreground: string, fill: string, stripe?: string | null, doubleStripe?: boolean];

/** CSS identity remains the fallback while the owning scope prepares a resolved foreground. */
export function nodeTextPaint(style: ResolvedNodeStyle, paint: NodePaint, fallback: NodePaintFallbacks): {color: string; contrast?: string} {
  if (style.textContrast !== "automatic") return {color: paint.foreground};
  const stripe = nodeHatchColor(style.fillStyle, fallback.hatch);
  const sample: TextPaint = stripe ? [paint.foreground, alphaHexToCss(style.backgroundColor, fallback.fill), stripe, style.fillStyle === "cross-hatch"]
    : [paint.foreground, paint.background];
  return {color: `var(${FOREGROUND}, ${paint.foreground})`, contrast: JSON.stringify(sample)};
}

type SurfaceCache = {
  colors: Map<string, LiteralColor | null>;
  foregrounds: Map<string, string>;
  backdrops?: readonly LiteralColor[];
};

/** Sample each distinct paint in its owning surface, and update only added or repainted elements. */
export class NodeTextContrastScope {
  private readonly reader: ColorSampleReader;
  private readonly observer: MutationObserver;
  private readonly view: Window;
  private readonly queued = new Set<HTMLElement>();
  private surfaces = new WeakMap<HTMLElement, SurfaceCache>();
  private frame: number | null = null;
  private all = true;

  constructor(private readonly root: HTMLElement) {
    this.view = root.ownerDocument.defaultView!;
    this.reader = new ColorSampleReader(root.ownerDocument);
    const {MutationObserver: OwnerObserver} = this.view as Window & {MutationObserver: typeof MutationObserver};
    this.observer = new OwnerObserver(records => {
      for (const record of records) {
        if (record.attributeName === BACKDROP) this.invalidate();
        else if (record.attributeName === MARK) this.queued.add(record.target as HTMLElement);
        else record.addedNodes.forEach(child => {
          if (child.nodeType !== 1) return;
          const element = child as HTMLElement;
          if (element.matches(SELECTOR)) this.queued.add(element);
          element.querySelectorAll<HTMLElement>(SELECTOR).forEach(descendant => this.queued.add(descendant));
        });
      }
      this.schedule();
    });
    this.observer.observe(root, {childList: true, subtree: true, attributes: true, attributeFilter: [MARK, BACKDROP]});
    this.schedule();
  }

  /** Current theme, palette and canvas background changes retire only this view's paint cache. */
  invalidate(): void {
    this.surfaces = new WeakMap();
    this.all = true;
    this.schedule();
  }

  dispose(): void {
    this.observer.disconnect();
    if (this.frame !== null) this.view.cancelAnimationFrame(this.frame);
    this.queued.clear();
    this.reader.dispose();
  }

  private schedule(): void {
    if (this.frame !== null || (!this.all && !this.queued.size)) return;
    this.frame = this.view.requestAnimationFrame(() => {
      this.frame = null;
      const elements = this.all ? this.root.querySelectorAll<HTMLElement>(SELECTOR) : this.queued;
      this.all = false;
      elements.forEach(element => {
        if (!this.root.contains(element)) return;
        const key = element.getAttribute(MARK);
        const foreground = key ? this.foreground(element, key) : "";
        if (element.style.getPropertyValue(FOREGROUND) !== foreground) {
          if (foreground) element.style.setProperty(FOREGROUND, foreground);
          else element.style.removeProperty(FOREGROUND);
        }
      });
      this.queued.clear();
    });
  }

  private foreground(element: HTMLElement, key: string): string {
    const scope = element.closest<HTMLElement>(SURFACES) ?? this.root;
    let cache = this.surfaces.get(scope);
    if (!cache) {cache = {colors: new Map(), foregrounds: new Map()}; this.surfaces.set(scope, cache);}
    const cached = cache.foregrounds.get(key);
    if (cached !== undefined) return cached;
    const [source, fill, stripe, double] = JSON.parse(key) as TextPaint;
    const sample = (color: string): LiteralColor | null => {
      if (!cache.colors.has(color)) {
        if (cache.colors.size >= CACHE_LIMIT) cache.colors.clear();
        cache.colors.set(color, parseLiteralColor(color) ?? this.reader.read(scope, color));
      }
      return cache.colors.get(color) ?? null;
    };
    const preferred = sample(source), background = sample(fill);
    let result = "";
    if (preferred && background) {
      const backdrops = background.alpha === 1 ? [background] : (cache.backdrops ??= this.backdrops(scope, sample));
      const surfaces = nodeTextSurfaces(background, backdrops, stripe ? sample(stripe) : null, !!double);
      const alternatives = ["var(--text-normal)", "var(--text-on-accent)"].map(sample).filter(color => color !== null);
      const chosen = automaticNodeText(preferred, surfaces, alternatives);
      if (chosen !== preferred) result = formatLiteralColor(chosen);
    }
    if (cache.foregrounds.size >= CACHE_LIMIT) cache.foregrounds.clear();
    cache.foregrounds.set(key, result);
    return result;
  }

  /** Composite the owning panel and canvas for translucent fills. Compass candidates cover all
   * directional tints, so camera motion and a node crossing a sector need no resampling. */
  private backdrops(scope: HTMLElement, sample: (color: string) => LiteralColor | null): readonly LiteralColor[] {
    let base: LiteralColor = {red: 0, green: 0, blue: 0, alpha: 0};
    for (let element: HTMLElement | null = scope; element && base.alpha < 1; element = element.parentElement) {
      const css = this.view.getComputedStyle(element);
      if (css.backgroundImage !== "none") return [];
      const color = sample(css.backgroundColor);
      if (color) base = compositeColor(base, color);
    }
    const compass = scope.querySelector(".kplex-compass-background");
    if (!compass) return [base];
    const opacity = Number(this.view.getComputedStyle(compass).fillOpacity);
    if (!(opacity > 0)) return [base];
    return [base, ...Array.from(compass.children).flatMap(sector => {
      const value = sector.getAttribute("fill"), tint = value && sample(value);
      return tint ? [compositeColor({...tint, alpha: tint.alpha * opacity}, base)] : [];
    })];
  }
}
