/** Render a saved, preflighted drawing through the companion; the caller owns every approved image byte. */
import {FileView, parseLinktext, type App, type TFile} from "obsidian";
import type {PublicationDrawingFormat} from "../../application/publish/selection";
import type {PublicationThemeMode} from "../../core/plex/publicationTheme";
import {publicationFragment, publicationNodeLink} from "../../ui/features/publicationContent";

type DrawingImage = Readonly<{id: string; file: TFile; mimeType: string; dataURL: string; size: {width: number; height: number}}>;
type DrawingEmbedDisplay = Readonly<{width?: string; height?: string; theme?: PublicationThemeMode}>;
/** The subset of the public Excalidraw Automate contract Publish consumes. */
type DrawingEmbedOptions = Readonly<{
  sourcePath: string; format: PublicationDrawingFormat; document: Document; signal?: AbortSignal; scale?: number; inlineFonts: boolean;
  theme?: PublicationThemeMode;
  resolveAsset: (asset: Readonly<{drawing: TFile; id: string; file: TFile | null}>) => DrawingImage;
  mapLink: (link: string, drawing: TFile) => string | null;
}>;
type DrawingEmbedResult = (Readonly<{kind: "svg"; svg: SVGSVGElement} | {kind: "png"; png: Blob}> & DrawingEmbedDisplay
  | Readonly<{kind: "markdown"; subpath: string}>) & Readonly<{file: TFile}>;
type DrawingBridge = {
  renderMarkdownDrawingEmbed: (reference: string, options: DrawingEmbedOptions) => Promise<DrawingEmbedResult | null>;
  getSceneFromFile?: (file: TFile) => Promise<{elements?: unknown} | null>;
  decompressFromBase64: (data: string) => string;
};
type DrawingWindow = Window & typeof window & {ExcalidrawAutomate?: DrawingBridge};
type DrawingOptions = Readonly<{fragment?: string; useThumbnail?: boolean; pngScale?: number}>;
type SourceInput = DrawingOptions & Readonly<{app: App; owner: Window & typeof window; file: TFile; source: string;
  notes: ReadonlyMap<string, string>; format: PublicationDrawingFormat; images: readonly DrawingImage[]; current: () => void;
  theme?: PublicationThemeMode; signal?: AbortSignal}>;
type DrawingExport = Readonly<{format: "svg"; svg: SVGSVGElement} | {format: "png"; png: Blob}> & DrawingEmbedDisplay;
type DrawingReference = Readonly<{id: string; target: string}>;
type DrawingCrop = "group" | "area" | "frame" | "clippedframe";
type DrawingSelection = Readonly<{mode: DrawingCrop; target: string; bySection: boolean}>;
type DrawingImageReference = Readonly<{kind: "image"; suffix: string; padding?: number; selection?: DrawingSelection}>;
type DrawingEmbedReference = DrawingImageReference | Readonly<{kind: "text" | "invalid"; suffix: string}>;
type DrawingElement = Readonly<Record<string, unknown>>;
type DrawingScene = Readonly<{elements: readonly unknown[]; json: string; files?: unknown}>;
const maxVectorSource = 1024 * 1024;
const maxCompressedScene = 96 * 1024;
const svgNamespace = "http://www.w3.org/2000/svg";
const drawingDataHeader = /^#{1,2} (?:Excalidraw Data|Text Elements|Element Links|Embedded [Ff]iles|Markdown Images)[ \t]*(?:\r?\n|$)/m;
const drawingFence = /^#{1,2} Drawing[ \t]*\r?\n[ \t\r\n]*```(json|compressed-json)[ \t]*\r?\n([\s\S]+?)\r?\n```(?=\r?\n|$)/gm;
const transclusion = /!\[\[|!\[[^\]\n]*\]\(/;
const imageId = /^[\w-]{1,128}$/;
const maxDrawingImages = 64;
const maxPadding = 4_096;

export type PublicationDrawingDiagnostic = Readonly<{
  phase: "review" | "export";
  stage: "bridge" | "template" | "format" | "dependencies" | "size" | "compression" | "scene" | "element" | "font" | "reference"
    | "render" | "svg" | "sanitization" | "dependency-unavailable" | "dependency-approval" | "image";
}>;

export class PublicationDrawingError extends Error {
  /** Keep foreign exception details and drawing source out of local diagnostics. */
  constructor(readonly diagnostic: PublicationDrawingDiagnostic) { super(diagnostic.stage); }
}

/** Use the public gateway only when it exposes saved embed rendering and scene decompression. */
function bridgeFor(owner: Window): DrawingBridge | null {
  // Excalidraw installs its public gateway in the app window. A modal can be owned by a popout.
  const bridge = (window as DrawingWindow).ExcalidrawAutomate ?? (owner as DrawingWindow).ExcalidrawAutomate;
  if (typeof bridge?.renderMarkdownDrawingEmbed !== "function" || typeof bridge.decompressFromBase64 !== "function") return null;
  return bridge;
}

/** Prevent drawing-template compatibility redirects and separate dirty drawing lifetimes. */
function canAdmitTemplate(app: App, file: TFile): boolean {
  if (file.extension !== "md" || /[#|^\u005b\u005d\p{Cc}]/u.test(file.path)
    || app.vault.getFileByPath(file.path) !== file) return false;
  const legacyCompanion = app.vault.getFileByPath(`${file.path.slice(0, -3)}.excalidraw`);
  if (legacyCompanion && legacyCompanion.stat.mtime > file.stat.mtime) return false;
  let open = false;
  app.workspace.iterateAllLeaves(leaf => {
    const view = leaf.view;
    if (view instanceof FileView && view.file === file && view.getViewType() === "excalidraw") open = true;
  });
  return !open;
}

/** Locate only the public prose outside drawing data, retaining original Markdown offsets and line endings. */
export function savedDrawingProseRanges(body: string): readonly Readonly<{start: number; end: number}>[] {
  const [drawing, another] = body.matchAll(drawingFence);
  const start = drawingDataHeader.exec(body)?.index ?? drawing?.index;
  if (!drawing || another || start === undefined || start > drawing.index) return [];
  const prefix = body.slice(0, start);
  const prefixEnd = /(?:^|\r?\n)%%[ \t]*\r?\n$/.exec(prefix)?.index ?? prefix.length;
  const footer = drawing.index + drawing[0].length;
  const closing = /^\r?\n%%[ \t]*\r?\n/.exec(body.slice(footer));
  const ranges: {start: number; end: number}[] = [];
  // Excalidraw inserts this compatibility instruction when it saves a drawing with a Markdown side.
  const marker = /^==\u26a0[ \t]+Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document\.[ \t]+\u26a0==[^\r\n]*(?:\r?\n|$)/m.exec(prefix.slice(0, prefixEnd));
  const end = marker?.index ?? prefixEnd;
  if (end > 0) ranges.push({start: 0, end});
  if (marker && marker.index + marker[0].length < prefixEnd) ranges.push({start: marker.index + marker[0].length, end: prefixEnd});
  if (closing && footer + closing[0].length < body.length) ranges.push({start: footer + closing[0].length, end: body.length});
  return ranges;
}

/** Locate individual visible Text Elements blocks for an exact, explicitly addressed caret link. */
export function savedDrawingTextRanges(body: string): readonly Readonly<{id: string; start: number; end: number}>[] {
  if (body.length > maxVectorSource) return [];
  const [drawing, another] = body.matchAll(drawingFence);
  if (!drawing || another) return [];
  const bridge = drawing[1] === "compressed-json" ? bridgeFor(window) : null;
  const decoded = bridge?.decompressFromBase64;
  let scene: DrawingScene;
  try {
    scene = readDrawingScene(drawing[1], drawing[2], "review", decoded && bridge ? data => Reflect.apply(decoded, bridge, [data]) : undefined);
  } catch { return []; }
  const textIds = new Set<string>();
  for (const element of scene.elements) {
    if (element && typeof element === "object" && "type" in element && element.type === "text"
      && "id" in element && typeof element.id === "string" && !("isDeleted" in element && element.isDeleted === true)) textIds.add(element.id);
  }
  if (!textIds.size) return [];
  const before = body.slice(0, drawing.index), headings = [...before.matchAll(/^#{1,2} Text Elements[ \t]*\r?\n/gm)];
  if (headings.length !== 1) return [];
  const start = headings[0].index + headings[0][0].length;
  const tail = before.slice(start);
  const stop = /^#{1,2} (?:Element Links|Embedded [Ff]iles|Markdown Images)[ \t]*(?:\r?\n|$)/m.exec(tail)?.index ?? tail.length;
  const text = tail.slice(0, stop), blocks: {id: string; start: number; end: number}[] = [];
  const IDs = new Set<string>(), duplicates = new Set<string>();
  const comments = [...text.matchAll(/%%[\s\S]*?(?:%%|$)/g)];
  // Mask the entire section before finding IDs. An ID planted inside a comment cannot
  // split that comment across two blocks and assign private text to a later public ID.
  const visible = text.replace(/%%[\s\S]*?(?:%%|$)/g, comment => comment.replace(/[^\r\n]/g, " "));
  let last = 0, commentIndex = 0;
  for (const match of visible.matchAll(/\s\^([\w-]{8,21})[ \t]*(?=\r?\n|$)/g)) {
    const id = match[1], end = match.index + match[0].length;
    if (IDs.has(id)) duplicates.add(id);
    IDs.add(id);
    // Text-link instructions, Obsidian comments and their potential anchors are metadata.
    // Admit only authored spans before the anchor and never inherit a later block's content.
    let from = last;
    while (commentIndex < comments.length && comments[commentIndex].index < match.index) {
      const marker = comments[commentIndex++];
      if (marker.index > from) blocks.push({id, start: start + from, end: start + marker.index});
      from = Math.max(from, marker.index + marker[0].length);
    }
    if (match.index > from) blocks.push({id, start: start + from, end: start + match.index});
    last = end;
  }
  // EA-created/older drawings also write non-text element links here. Those rows
  // still delimit neighboring Text Elements, but they never become public prose.
  return blocks.filter(({id}) => textIds.has(id) && !duplicates.has(id));
}

/** Classify a fragment without decoding or broadening the already resolved vault path. */
export function publicationDrawingReference(fragment = ""): DrawingEmbedReference {
  let suffix = fragment;
  try { suffix = decodeURIComponent(fragment); } catch { /* Literal percent signs are valid frame names. */ }
  if (!suffix) return {kind: "image", suffix};
  if (suffix.length > 512 || /[|\p{Cc}]/u.test(suffix) || !suffix.startsWith("#")) return {kind: "invalid", suffix};
  const image = /^#(\^?)(?:(group|area|frame|clippedframe)=([\s\S]*)|(as-image)(?=,|$)([\s\S]*))$/.exec(suffix);
  if (!image) return {kind: "text", suffix};
  const [, caret, mode, target, asImage, tail] = image;
  const value = asImage ? tail : target, paddingMatch = /,padding=(\d+(?:\.\d+)?|\.\d+)$/.exec(value);
  const padding = paddingMatch ? Number(paddingMatch[1]) : undefined;
  const reference = paddingMatch ? value.slice(0, -paddingMatch[0].length) : value;
  if (padding !== undefined && (!Number.isFinite(padding) || padding > maxPadding)
    || /[#^|,\u005b\u005d\\]/u.test(reference) || reference.length > 240) return {kind: "invalid", suffix};
  if (asImage) return caret && !reference ? {kind: "image", suffix, padding} : {kind: "text", suffix};
  if (mode === "frame" && !reference) return {kind: "image", suffix: `#^frame=${paddingMatch?.[0] ?? ""}`, padding};
  if (!reference.trim() || caret && (mode === "group" || mode === "area") && !imageId.test(reference)) return {kind: "invalid", suffix};
  return {kind: "image", suffix, padding, selection: {mode: mode as DrawingCrop, target: reference, bySection: !caret}};
}

/** Parse one explicit width and height using the companion's dimension/alias precedence. */
export function publicationDrawingEmbedAlias(raw: string): Readonly<{label: string; width?: string; height?: string}> {
  const aliases = raw.replace(/\\\|/g, "|").split("|").map(part => part.trim());
  /** Restrict output dimensions to the interoperable numeric and percentage subset. */
  const dimensions = (part: string | undefined): {width?: string; height?: string} | undefined => {
    const matchWidth = /^(\d{1,5}%?)(?:x(\d{1,5}%?))?$/.exec(part ?? "");
    const matchHeight = /^x(\d{1,5}%?)$/.exec(part ?? "");
    const width = matchWidth?.[1], height = matchWidth?.[2] ?? matchHeight?.[1];
    if ((!width && !height) || [width, height].some(value => value !== undefined && /^0\d/.test(value))) return;
    return {width, height};
  };
  const second = dimensions(aliases[1]);
  if (second) return {label: aliases[0], ...second};
  const first = aliases.length <= 2 ? dimensions(aliases[0]) : undefined;
  if (first) return {label: "", ...first};
  return {label: aliases.length === 1 ? raw.trim() : aliases[0]};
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

/** Bound PNG allocations conservatively before the companion builds any canvas. */
function pngExportScale(elements: readonly DrawingElement[], requested = 1, padding = 128): number {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const element of elements) {
    const x = Number(element.x ?? 0), y = Number(element.y ?? 0);
    const width = Math.abs(Number(element.width ?? 0)), height = Math.abs(Number(element.height ?? 0));
    const margin = Math.max(width, height, 24);
    minX = Math.min(minX, x - margin);minY = Math.min(minY, y - margin);
    maxX = Math.max(maxX, x + width + margin);maxY = Math.max(maxY, y + height + margin);
  }
  const side = Math.max(maxX - minX, maxY - minY, 1) + 2 * padding;
  return Number.isFinite(side) && Number.isFinite(requested) && requested >= 1 && requested <= 3 ? Math.min(requested, 4_096 / side) : 0;
}

/** Decode and bound saved scene JSON through the existing companion decoder for compressed drawings. */
function readDrawingScene(kind: string, raw: string, phase: PublicationDrawingDiagnostic["phase"], decompress?: (data: string) => string): DrawingScene {
  const encoded = kind === "compressed-json" ? raw.trim().replace(/\r?\n/g, "") : raw.trim();
  if (kind === "compressed-json" && (!decompress || encoded.length > maxCompressedScene || !/^[a-z0-9+/=]+$/i.test(encoded))) {
    throw new PublicationDrawingError({phase, stage: "compression"});
  }
  let json: string | undefined;
  try { json = kind === "json" ? encoded : decompress?.(encoded); }
  catch { throw new PublicationDrawingError({phase, stage: "compression"}); }
  if (!json || json.length > maxVectorSource) throw new PublicationDrawingError({phase, stage: "size"});
  let scene: unknown;
  try { scene = JSON.parse(json); }
  catch { throw new PublicationDrawingError({phase, stage: "scene"}); }
  if (!scene || typeof scene !== "object") throw new PublicationDrawingError({phase, stage: "scene"});
  if (!("elements" in scene) || !Array.isArray(scene.elements) || scene.elements.length > 2_000) throw new PublicationDrawingError({phase, stage: "element"});
  return {elements: scene.elements as unknown[], json, files: "files" in scene ? scene.files : undefined};
}

/** Inspect the companion's consumed scene and bound dependencies before any render can start. */
function preflightDrawing(source: string, decompress: (data: string) => string, phase: PublicationDrawingDiagnostic["phase"]):
  Readonly<{references: readonly DrawingReference[]; elements: readonly DrawingElement[]}> {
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
  const scene = readDrawingScene(match[1], match[2], phase, decompress);
  const allowedTypes = new Set(["rectangle", "diamond", "ellipse", "line", "arrow", "freedraw", "text", "frame", "magicframe", "image"]);
  if (scene.files && typeof scene.files === "object" && Object.keys(scene.files).length) throw failure("dependencies");
  const usedImages = new Set<string>(), liveElements: Record<string, unknown>[] = [];
  for (const unknownElement of scene.elements) {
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
  if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}\p{Script=Bopomofo}]/u.test(`${textData}${scene.json}`)) {
    throw failure("font");
  }
  return {references: Array.from(usedImages, id => ({id, target: bindings.get(id)!})), elements: liveElements};
}

/** Bound author-supplied padding before the native renderer allocates any image. */
function drawingPadding(app: App, file: TFile, image: DrawingImageReference, phase: PublicationDrawingDiagnostic["phase"]): number | undefined {
  if (image.padding !== undefined) return image.padding;
  const metadata = app.metadataCache.getFileCache(file)?.frontmatter;
  for (const property of ["excalidraw-export-padding", "excalidraw-export-svgpadding"]) {
    const raw: unknown = metadata && Object.getOwnPropertyDescriptor(metadata, property)?.value;
    const padding = typeof raw === "string" || typeof raw === "number" ? parseInt(String(raw), 10) : NaN;
    if (Number.isNaN(padding)) continue;
    if (padding < 0 || padding > maxPadding) throw new PublicationDrawingError({phase, stage: "size"});
    return padding;
  }
  return undefined;
}

/** Match a saved Text Element heading against Excalidraw's case-insensitive heading lookup. */
function drawingTextHeading(element: DrawingElement, name: string): boolean {
  if (element.type !== "text") return false;
  const customData = element.customData, text2Path: unknown = customData && typeof customData === "object" && "text2Path" in customData ? customData.text2Path : undefined;
  const customText: unknown = text2Path && typeof text2Path === "object" && "text" in text2Path ? text2Path.text : undefined;
  const body = typeof customText === "string" ? customText
    : typeof element.rawText === "string" ? element.rawText.toLowerCase().split("\n", 1)[0].trim() : "";
  return /^#*(# .*)$/.exec(body)?.[1] === `# ${name.toLowerCase()}`;
}

/** Resolve a single live crop anchor before the companion could fall back to an entire drawing. */
function cropAnchor(selection: DrawingSelection, elements: readonly DrawingElement[]): string | undefined {
  const frame = selection.mode === "frame" || selection.mode === "clippedframe";
  /** Use the same frame-name fallback as Excalidraw and never pick an ambiguous name. */
  const matchesFrame = (element: DrawingElement, name: string): boolean => element.type === "frame" && (element.id === name || (element.name ?? "Frame") === name);
  const matches = elements.filter(element => element.isDeleted !== true && (frame ? matchesFrame(element, selection.target)
    : selection.bySection ? drawingTextHeading(element, selection.target) : element.id === selection.target));
  const id = matches.length === 1 ? matches[0].id : undefined;
  if (typeof id !== "string" || !imageId.test(id)) return;
  if (frame && elements.filter(element => element.isDeleted !== true && matchesFrame(element, id)).length !== 1) return;
  return id;
}

/** Anchor the rendition in the exact source file and reject crops that could fall back to the whole drawing. */
async function embedReference(input: SourceInput, bridge: DrawingBridge, image: DrawingImageReference, elements: readonly DrawingElement[]): Promise<string> {
  const selection = image.selection;
  if (!selection) {
    return image.suffix || (input.useThumbnail ? "#^as-image" : "#^frame=");
  }
  let candidates = elements;
  if (selection.bySection && (selection.mode === "area" || selection.mode === "group")) {
    if (!bridge.getSceneFromFile) throw new PublicationDrawingError({phase: "export", stage: "bridge"});
    // The saved Markdown Text Elements can be newer than the JSON scene text.
    const scene = await bridge.getSceneFromFile(input.file);
    input.current();
    const rows: unknown = scene?.elements;
    if (!Array.isArray(rows) || rows.length > elements.length) throw new PublicationDrawingError({phase: "export", stage: "reference"});
    candidates = (rows as unknown[]).filter((row): row is DrawingElement => !!row && typeof row === "object" && !Array.isArray(row));
  }
  const id = cropAnchor(selection, candidates);
  if (!id || !elements.some(element => element.id === id)) throw new PublicationDrawingError({phase: "export", stage: "reference"});
  const padding = image.padding === undefined ? "" : /,padding=[\d.]+$/.exec(image.suffix)?.[0] ?? "";
  return `#^${selection.mode}=${id}${padding}`;
}

/** Review the saved template without opening a drawing, running a loader, or reading dependencies. */
export function reviewPublicationDrawing(app: App, file: TFile, source: string, format: PublicationDrawingFormat, options: DrawingOptions = {}):
  Readonly<{diagnostic: PublicationDrawingDiagnostic} | {references: readonly DrawingReference[]}> {
  let stage: PublicationDrawingDiagnostic["stage"] = "bridge";
  try {
    const bridge = bridgeFor(window);
    const decompress = bridge?.decompressFromBase64;
    if (!bridge || !decompress) return {diagnostic: {phase: "review", stage}};
    stage = "template";
    if (!canAdmitTemplate(app, file)) return {diagnostic: {phase: "review", stage}};
    const result = preflightDrawing(source, data => Reflect.apply(decompress, bridge, [data]), "review");
    const image = publicationDrawingReference(options.fragment);
    if (image.kind !== "image" || image.selection && (!image.selection.bySection || image.selection.mode === "frame" || image.selection.mode === "clippedframe")
      && !cropAnchor(image.selection, result.elements)) return {diagnostic: {phase: "review", stage: "reference"}};
    const padding = drawingPadding(app, file, image, "review");
    if (format === "png" && pngExportScale(result.elements, options.pngScale, padding) < 0.001) return {diagnostic: {phase: "review", stage: "size"}};
    return {references: result.references};
  } catch (error) { return {diagnostic: error instanceof PublicationDrawingError ? error.diagnostic : {phase: "review", stage}}; }
}

/** Resolve authored element links against the drawing and map only selected publication nodes. */
function publicDrawingLink(input: SourceInput, source: string): string | null {
  const wiki = /^\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/.exec(source);
  const markdown = /^\[[^\]]*\]\(([^)]+)\)$/.exec(source);
  const {path: linkPath, subpath} = parseLinktext(wiki?.[1] ?? markdown?.[1] ?? source);
  let path = linkPath;
  if (markdown) {
    try { path = decodeURIComponent(path); } catch { return null; }
  }
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)|[\p{Cc}\\]/iu.test(path)) return null;
  const linked = path ? input.app.metadataCache.getFirstLinkpathDest(path, input.file.path) : input.file;
  const id = linked && input.app.vault.getFileByPath(linked.path) === linked && input.notes.get(linked.path);
  return id ? publicationNodeLink(id, publicationFragment(subpath)) : null;
}

/** Render the reviewed file with a per-call asset resolver, allowing only the reviewed image bytes. */
export async function renderPublicationDrawing(input: SourceInput): Promise<DrawingExport> {
  const failure = (stage: PublicationDrawingDiagnostic["stage"]): PublicationDrawingError =>
    new PublicationDrawingError({phase: "export", stage});
  input.current();
  const bridge = bridgeFor(input.owner);
  if (!bridge) throw failure("bridge");
  if (!canAdmitTemplate(input.app, input.file)) throw failure("template");
  const checked = preflightDrawing(input.source, data => bridge.decompressFromBase64(data), "export");
  const image = publicationDrawingReference(input.fragment);
  if (image.kind !== "image") throw failure("reference");
  const padding = drawingPadding(input.app, input.file, image, "export");
  const scale = input.format === "png" ? pngExportScale(checked.elements, input.pngScale, padding) : undefined;
  if (scale !== undefined && scale < 0.001) throw failure("size");
  const images = new Map(input.images.map(asset => [asset.id, asset]));
  if (images.size !== checked.references.length || checked.references.some(({id}) => !images.has(id))) throw failure("dependency-approval");

  let result: DrawingEmbedResult | null;
  try {
    const reference = await embedReference(input, bridge, image, checked.elements);
    input.current();
    result = await bridge.renderMarkdownDrawingEmbed(reference, {
      sourcePath: input.file.path, format: input.format, document: input.owner.document, signal: input.signal, scale, inlineFonts: true,
      theme: input.theme,
      resolveAsset: ({drawing, id, file}) => {
        input.current();
        const asset = images.get(id);
        if (drawing !== input.file || !asset || file !== asset.file || input.app.vault.getFileByPath(file.path) !== file) throw failure("image");
        return asset;
      },
      mapLink: (link, drawing) => drawing === input.file ? publicDrawingLink(input, link) : null,
    });
  } catch (error) {
    input.current();
    throw error instanceof PublicationDrawingError ? error : failure("render");
  }
  input.current();
  if (!result || result.file !== input.file || result.kind !== input.format) throw failure("reference");
  if (input.theme && result.theme !== input.theme) throw failure("bridge");
  const {width, height} = result;
  if (result.kind === "png") {
    if (!result.png || result.png.type !== "image/png" || !result.png.size) throw failure("image");
    return {format: "png", png: result.png, width, height};
  }
  const {svg} = result;
  if (svg?.namespaceURI !== svgNamespace || svg.localName !== "svg" || svg.querySelector("foreignObject,iframe")) throw failure("svg");
  return {format: "svg", svg, width, height};
}
