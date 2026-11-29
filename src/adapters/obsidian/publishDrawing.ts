/** Render a saved, preflighted drawing through the companion; the caller owns every approved image byte. */
import {FileView, parseLinktext, type App, type TFile} from "obsidian";
import type {PublicationDrawingFormat} from "../../application/publish/selection";
import {publicationFragment, publicationNodeLink} from "../../ui/features/publicationContent";

type LinkContext = {originalLink: string; obsidianLink: string; linkedFile: TFile | null; hostFile: TFile};
type ExportLinkHook = (data: LinkContext) => string;
type DrawingImage = Readonly<{id: string; mimeType: string; dataURL: string; size: {width: number; height: number};
  created: number; hasSVGwithBitmap: boolean; shouldScale: boolean}>;
type DrawingLoad = {addFiles: (files: DrawingImage[]) => void; fileIDWhiteList?: ReadonlySet<string>};
type DrawingLoader = {loadSceneFiles: (args: DrawingLoad) => Promise<void>; terminate: boolean; emptyPDFDocsMap?: () => void};
type ExportSettings = {withBackground: boolean; withTheme: boolean; isMask: boolean; skipInliningFonts: boolean};
type DrawingAPI = {
  createSVG(path: string, includeFonts: boolean, settings: ExportSettings, loader: DrawingLoader, theme: string,
    padding: number, rewriteObsidianLinks: boolean, includeInternalLinks: boolean): Promise<SVGSVGElement | null>;
  createPNG(path: string, scale: number, settings: ExportSettings, loader: DrawingLoader, theme: string, padding: number): Promise<Blob | null>;
  getEmbeddedFilesLoader(isDark: boolean): DrawingLoader;
  decompressFromBase64(data: string): string;
  destroy(): void;
};
type DrawingBridge = {
  getAPI?: () => DrawingAPI | null;
  verifyMinimumPluginVersion?: (minimum: string) => boolean;
  decompressFromBase64?: (data: string) => string;
  onUpdateElementLinkForExportHook?: ExportLinkHook;
};
type DrawingWindow = Window & typeof window & {ExcalidrawAutomate?: DrawingBridge};
type SourceInput = Readonly<{app: App; owner: Window & typeof window; file: TFile; source: string;
  notes: ReadonlyMap<string, string>; format: PublicationDrawingFormat; images: readonly DrawingImage[]; current: () => void}>;
type DrawingExport = Readonly<{format: "svg"; svg: SVGSVGElement} | {format: "png"; png: Blob}>;
type DrawingReference = Readonly<{id: string; target: string}>;
const activeExports = new WeakMap<DrawingBridge, Promise<DrawingExport>>();
const maxVectorSource = 1024 * 1024;
const maxCompressedScene = 96 * 1024;
const svgNamespace = "http://www.w3.org/2000/svg";
const drawingDataHeader = /^#{1,2} (?:Excalidraw Data|Text Elements|Element Links|Embedded [Ff]iles|Markdown Images)[ \t]*(?:\n|$)/m;
const drawingFence = /^#{1,2} Drawing[ \t]*\n[ \t\n]*```(json|compressed-json)[ \t]*\n([\s\S]+?)\n```(?=\n|$)/gm;
const transclusion = /!\[\[|!\[[^\]\n]*\]\(/;
const imageId = /^[\w-]{1,128}$/;
const maxDrawingImages = 64;

export type PublicationDrawingDiagnostic = Readonly<{
  phase: "review" | "export";
  stage: "bridge" | "template" | "format" | "dependencies" | "size" | "compression" | "scene" | "element" | "font"
    | "hook" | "loader" | "render" | "svg" | "sanitization" | "cleanup" | "dependency-unavailable" | "dependency-approval" | "image";
}>;

export class PublicationDrawingError extends Error {
  /** Keep foreign exception details and drawing source out of local diagnostics. */
  constructor(readonly diagnostic: PublicationDrawingDiagnostic) { super(diagnostic.stage); }
}

/** Vector publication requires the version that supports dependency isolation and link rewriting. */
function bridgeFor(owner: Window): DrawingBridge | null {
  // Excalidraw installs its public gateway in the app window. A modal can be owned by a popout.
  const bridge = (window as DrawingWindow).ExcalidrawAutomate ?? (owner as DrawingWindow).ExcalidrawAutomate;
  if (!bridge?.getAPI || bridge.verifyMinimumPluginVersion?.("2.29.0") !== true) return null;
  return bridge;
}

/** Prevent drawing-template compatibility redirects and separate dirty drawing lifetimes. */
function canAdmitTemplate(app: App, file: TFile): boolean {
  if (file.extension !== "md" || /[#|\u005b\u005d\p{Cc}]/u.test(file.path)
    || app.metadataCache.getFirstLinkpathDest(file.path, "") !== file) return false;
  const legacyCompanion = app.vault.getFileByPath(`${file.path.slice(0, -3)}.excalidraw`);
  if (legacyCompanion && legacyCompanion.stat.mtime > file.stat.mtime) return false;
  let open = false;
  app.workspace.iterateAllLeaves(leaf => {
    const view = leaf.view;
    if (view instanceof FileView && view.file === file && view.getViewType() === "excalidraw") open = true;
  });
  return !open;
}

/** Return authored note text outside the companion's drawing data and never show its raw scene. */
export function savedDrawingProse(body: string): string {
  const normalized = body.replace(/\r\n?/g, "\n");
  const [drawing, another] = normalized.matchAll(drawingFence);
  const start = drawingDataHeader.exec(normalized)?.index ?? drawing?.index;
  if (!drawing || another || start === undefined || start > drawing.index) return "";
  const before = normalized.slice(0, start).replace(/(?:^|\n)%%[ \t]*\n$/, "\n");
  const after = /^\n%%[ \t]*\n([\s\S]*)$/.exec(normalized.slice(drawing.index + drawing[0].length))?.[1];
  return `${before}\n${after ?? ""}`;
}

/** Admit exactly simple local image bindings; equations, Markdown images, and URL loaders stay outside this export. */
function imageBindings(data: string, failure: (stage: PublicationDrawingDiagnostic["stage"]) => PublicationDrawingError): Map<string, string> {
  if (/^#{1,2} Markdown Images[ \t]*(?:\n|$)/m.test(data)) throw failure("dependencies");
  const bindings = new Map<string, string>();
  const sections = [...data.matchAll(/^#{1,2} Embedded [Ff]iles[ \t]*\n([\s\S]*?)(?=^#{1,2} |(?![\s\S]))/gm)];
  if (sections.length > 1) throw failure("dependencies");
  for (const entry of sections[0]?.[1].split("\n") ?? []) {
    const line = entry.trim();
    if (!line || line === "%%") continue;
    const ref = /^([\w-]{1,128}):[ \t]*\[\[([^#|^\]\\\r\n]+)\]\]$/.exec(line);
    if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/|\.\.?\/)|\p{Cc}/iu.test(ref[2]) || bindings.has(ref[1])
      || bindings.size >= maxDrawingImages) throw failure("dependencies");
    bindings.set(ref[1], ref[2]);
  }
  return bindings;
}

/** Prevent full-size canvas allocation for unusually large or corrupt public drawings. */
function pngExportScale(elements: readonly Record<string, unknown>[]): number {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const element of elements) {
    const x = Number(element.x ?? 0), y = Number(element.y ?? 0);
    const width = Math.abs(Number(element.width ?? 0)), height = Math.abs(Number(element.height ?? 0));
    const margin = Math.max(width, height, 24);
    minX = Math.min(minX, x - margin);minY = Math.min(minY, y - margin);
    maxX = Math.max(maxX, x + width + margin);maxY = Math.max(maxY, y + height + margin);
  }
  const side = Math.max(maxX - minX + 24, maxY - minY + 24, 1);
  return Number.isFinite(side) ? Math.min(1, 4_096 / side) : 0;
}

/** Inspect the companion's consumed scene and bound dependencies before any render can start. */
function preflightDrawing(source: string, decompress: (data: string) => string, phase: PublicationDrawingDiagnostic["phase"]):
  Readonly<{references: readonly DrawingReference[]; scale: number}> {
  /** Do not catch or surface companion error text, which can contain vault paths or source bytes. */
  const failure = (stage: PublicationDrawingDiagnostic["stage"]) => new PublicationDrawingError({phase, stage});
  if (source.length > maxVectorSource) throw failure("size");
  // The companion processes drawings in raw or parsed text mode before its isolated file loader.
  // Refuse transclusions, on-load settings, embedded file maps and custom font/glyph loads first.
  const normalized = source.replace(/\r\n?/g, "\n");
  const matches = [...normalized.matchAll(drawingFence)], match = matches[0];
  const chapter = [...normalized.matchAll(/^#{1,2} Drawing[ \t]*(?:\n|$)/gm)];
  if (matches.length !== 1 || !match || chapter.length !== 1 || chapter[0].index !== match.index) throw failure("format");
  const firstData = drawingDataHeader.exec(normalized)?.index ?? match.index;
  const data = normalized.slice(firstData, match.index);
  const precedingProse = normalized.slice(0, firstData);
  const textData = data.split(/^#{1,2} (?:Element Links|Embedded [Ff]iles|Markdown Images)[ \t]*\n/m, 1)[0];
  if (/^\s*excalidraw-onload-script\s*:/im.test(normalized) || transclusion.test(data)
    || /# (?:Excalidraw Data|Text Elements)(?:\n|$)/.test(precedingProse)) throw failure("dependencies");
  if ((normalized.match(/```compressed-json\n/g)?.length ?? 0) !== (match[1] === "compressed-json" ? 1 : 0)) throw failure("format");
  const bindings = imageBindings(data, failure);
  const encoded = match[1] === "compressed-json" ? match[2].trim().replaceAll("\n", "") : match[2].trim();
  if (match[1] === "compressed-json" && (encoded.length > maxCompressedScene || !/^[a-z0-9+/=]+$/i.test(encoded))) throw failure("compression");
  let json: string;
  try { json = match[1] === "json" ? encoded : decompress(encoded); }
  catch { throw failure("compression"); }
  if (!json || json.length > maxVectorSource) throw failure("size");
  let scene: {elements?: unknown; files?: unknown};
  try { scene = JSON.parse(json) as typeof scene; }
  catch { throw failure("scene"); }
  if (!scene || typeof scene !== "object") throw failure("scene");
  const allowedTypes = new Set(["rectangle", "diamond", "ellipse", "line", "arrow", "freedraw", "text", "frame", "magicframe", "image"]);
  if (scene.files && typeof scene.files === "object" && Object.keys(scene.files).length) throw failure("dependencies");
  if (!Array.isArray(scene.elements) || scene.elements.length > 2_000) throw failure("element");
  const usedImages = new Set<string>(), liveElements: Record<string, unknown>[] = [];
  for (const unknownElement of scene.elements as unknown[]) {
    if (!unknownElement || typeof unknownElement !== "object" || Array.isArray(unknownElement)) throw failure("element");
    const element = unknownElement as Record<string, unknown>;
    if (element.isDeleted === true) continue;
    const {type, fontFamily, fileId} = element;
    if (typeof type !== "string" || !allowedTypes.has(type)) throw failure("element");
    if (type === "text") {
      if (typeof fontFamily !== "number" || ![1, 2, 3, 5, 6, 7, 8, 9, 10].includes(fontFamily)) throw failure("font");
      if ([element.text, element.rawText, element.originalText].some(value => typeof value === "string" && transclusion.test(value))) {
        throw failure("dependencies");
      }
    }
    if (type === "image") {
      if (typeof fileId !== "string" || !imageId.test(fileId) || !bindings.has(fileId)) throw failure("dependencies");
      usedImages.add(fileId);
    }
    liveElements.push(element);
  }
  if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u.test(`${textData}${json}`)) {
    throw failure("font");
  }
  return {references: Array.from(usedImages, id => ({id, target: bindings.get(id)!})), scale: pngExportScale(liveElements)};
}

/** Review the saved template without opening a drawing, running a loader, or reading dependencies. */
export function reviewPublicationDrawing(app: App, file: TFile, source: string, format: PublicationDrawingFormat):
  Readonly<{diagnostic: PublicationDrawingDiagnostic} | {references: readonly DrawingReference[]}> {
  let stage: PublicationDrawingDiagnostic["stage"] = "bridge";
  try {
    const bridge = bridgeFor(window);
    const decompress = bridge?.decompressFromBase64;
    if (!bridge || !decompress) return {diagnostic: {phase: "review", stage}};
    stage = "template";
    if (!canAdmitTemplate(app, file)) return {diagnostic: {phase: "review", stage}};
    const result = preflightDrawing(source, data => Reflect.apply(decompress, bridge, [data]), "review");
    if (format === "png" && result.scale < 0.001) return {diagnostic: {phase: "review", stage: "size"}};
    return {references: result.references};
  } catch (error) { return {diagnostic: error instanceof PublicationDrawingError ? error.diagnostic : {phase: "review", stage}}; }
}

/** Recover only the fragment from a proven companion-resolved link. */
function linkFragment(source: string): string {
  const target = /^\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/.exec(source)?.[1]
    ?? /^\[[^\]]*\]\(([^)]+)\)$/.exec(source)?.[1] ?? source;
  return publicationFragment(parseLinktext(target).subpath);
}

/** Restore the unrelated hook, retire this loader and destroy the local API on every exit. */
function releaseDrawing(bridge: DrawingBridge, descriptor: PropertyDescriptor | undefined, hook: ExportLinkHook | undefined,
  loader: DrawingLoader | undefined, api: DrawingAPI): void {
  let failed = false;
  try {
    if (hook && bridge.onUpdateElementLinkForExportHook === hook) {
      if (descriptor) Object.defineProperty(bridge, "onUpdateElementLinkForExportHook", descriptor);
      else Reflect.deleteProperty(bridge, "onUpdateElementLinkForExportHook");
    }
  } catch { failed = true; }
  try { if (loader) { loader.terminate = true; loader.emptyPDFDocsMap?.(); } }
  catch { failed = true; }
  try { api.destroy(); }
  catch { failed = true; }
  if (failed) throw new PublicationDrawingError({phase: "export", stage: "cleanup"});
}

/** Export one exact saved file and restore the companion's hook and loader on every exit. */
async function exportDrawing(input: SourceInput, bridge: DrawingBridge): Promise<DrawingExport> {
  input.current();
  if (!canAdmitTemplate(input.app, input.file)) throw new PublicationDrawingError({phase: "export", stage: "template"});
  let api: DrawingAPI | null | undefined;
  try { api = bridge.getAPI?.(); } catch { throw new PublicationDrawingError({phase: "export", stage: "bridge"}); }
  if (!api || api === bridge || (input.format === "svg" ? typeof api.createSVG !== "function" : typeof api.createPNG !== "function")
    || typeof api.getEmbeddedFilesLoader !== "function"
    || typeof api.decompressFromBase64 !== "function" || typeof api.destroy !== "function") throw new PublicationDrawingError({phase: "export", stage: "bridge"});
  const scopedApi = api;
  const descriptor = input.format === "svg" ? Object.getOwnPropertyDescriptor(bridge, "onUpdateElementLinkForExportHook") : undefined;
  const old = input.format === "svg" ? bridge.onUpdateElementLinkForExportHook : undefined;
  let activeHook: ExportLinkHook | undefined;
  let loader: DrawingLoader | undefined;
  let stage: PublicationDrawingDiagnostic["stage"] = "hook";
  try {
    const checked = preflightDrawing(input.source, data => scopedApi.decompressFromBase64(data), "export");
    if (checked.references.length !== input.images.length || checked.references.some(({id}, index) => id !== input.images[index]?.id)) {
      throw new PublicationDrawingError({phase: "export", stage: "dependency-approval"});
    }
    stage = "loader";
    loader = scopedApi.getEmbeddedFilesLoader(false);
    if (!loader || typeof loader.loadSceneFiles !== "function" || typeof loader.terminate !== "boolean") throw new PublicationDrawingError({phase: "export", stage});
    // Feed only the bytes K-Plex already resolved and approved. The companion never runs
    // its loader, so no network, Markdown postprocessor, nested drawing or PDF reads occur.
    loader.loadSceneFiles = async ({addFiles, fileIDWhiteList}) => {
      input.current();
      const images = input.images.filter(({id}) => !fileIDWhiteList || fileIDWhiteList.has(id));
      if (images.length) addFiles(images);
    };
    const settings = {withBackground: false, withTheme: false, isMask: false, skipInliningFonts: true};
    if (input.format === "png") {
      if (checked.scale < 0.001) throw new PublicationDrawingError({phase: "export", stage: "size"});
      stage = "render";
      const png = await scopedApi.createPNG(input.file.path, checked.scale, settings, loader, "light", 12);
      input.current();
      if (!png || png.type !== "image/png" || !png.size) throw new PublicationDrawingError({phase: "export", stage: "image"});
      return {format: "png", png};
    }
    stage = "hook";
    if (descriptor && !descriptor.configurable) throw new PublicationDrawingError({phase: "export", stage});
    /** Rewrite only links that resolve to exact included native identities. */
    activeHook = data => {
      if (data.hostFile !== input.file) return old ? Reflect.apply(old, bridge, [data]) : data.obsidianLink;
      const linked = data.linkedFile;
      const id = linked && input.app.vault.getFileByPath(linked.path) === linked && input.notes.get(linked.path);
      return id ? publicationNodeLink(id, linkFragment(data.originalLink)) : "about:blank";
    };
    Object.defineProperty(bridge, "onUpdateElementLinkForExportHook", {value: activeHook, configurable: true, writable: true, enumerable: descriptor?.enumerable ?? true});
    input.current();
    stage = "render";
    const svg = await scopedApi.createSVG(input.file.path, false, settings, loader, "light", 12, true, true);
    input.current();
    if (bridge.onUpdateElementLinkForExportHook !== activeHook) throw new PublicationDrawingError({phase: "export", stage: "hook"});
    if (svg?.namespaceURI !== svgNamespace || svg.localName !== "svg" || svg.querySelector("foreignObject,iframe")) {
      throw new PublicationDrawingError({phase: "export", stage: "svg"});
    }
    // Copy the SVG before serializing. Companion-created namespaces and metadata are not part
    // of the transfer, and the consumer independently reconstructs only safe geometry and links.
    return {format: "svg", svg};
  } catch (error) {
    throw error instanceof PublicationDrawingError ? error : new PublicationDrawingError({phase: "export", stage});
  } finally {
    releaseDrawing(bridge, descriptor, activeHook, loader, scopedApi);
  }
}

/** Serialize drawing exports while the shared companion hook belongs to one publisher. */
export async function renderPublicationDrawing(input: SourceInput): Promise<DrawingExport> {
  const bridge = bridgeFor(input.owner);
  if (!bridge) throw new PublicationDrawingError({phase: "export", stage: "bridge"});
  const predecessor = activeExports.get(bridge);
  const current = (predecessor ? predecessor.catch(() => undefined) : Promise.resolve()).then(() => exportDrawing(input, bridge));
  activeExports.set(bridge, current);
  try { return await current; }
  finally { if (activeExports.get(bridge) === current) activeExports.delete(bridge); }
}
