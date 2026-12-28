/** Read-only publication content adapter. Markdown-it parses inert syntax and the Vault resolves local targets. */
import {indexedFile, canIndexReference} from "./indexPathPolicy";
import type {MarkdownIt, StateInline, Token} from "markdown-it";
import {getFrontMatterInfo, parseLinktext, type App, type CachedMetadata, type TFile} from "obsidian";
import type {PublicationDrawingFormat} from "../../application/publish/selection";
import {youtubeVideo} from "../../core/contracts/videoUrl";
import {youtubeEmbed} from "../../ui/features/urlEmbed";
import {parseBodyMetadataCore} from "../../core/parser/metadata";
import {isPublicationId, isPublicationPath} from "../../core/plex/publication";
import {PUBLICATION_CONTENT_MAX_CHARS, publicationExternalLink, publicationFragment, publicationNodeLink, sanitizePublicationContent, sanitizePublicationVector} from "../../ui/features/publicationContent";
import type {PublicationThemeChoice, PublicationThemeMode} from "../../core/plex/publicationTheme";
import {markdownBuffersMatchSaved} from "./embeddedMarkdownLeaf";
import {publicationDrawingEmbedAlias, publicationDrawingReference, PublicationDrawingError, renderPublicationDrawing,
  reviewPublicationDrawing, savedDrawingProseRanges, savedDrawingTextRanges, type PublicationDrawingDiagnostic} from "./publishDrawing";

const maximumSource = 2 * 1024 * 1024;
const maximumMedia = 32 * 1024 * 1024;
const maximumDrawingMedia = 16 * 1024 * 1024;
const maximumText = 64 * 1024 * 1024;
const maximumEmbedDepth = 5;
const maximumReferences = 200_000;
const raster = /^(?:png|jpg|jpeg|gif|webp|avif)$/;
const svgNamespace = "http://www.w3.org/2000/svg";
const audio = /^(?:mp3|ogg|wav)$/;
const video = /^(?:mp4|webm)$/;
export type PublicationWarningCode = "external-embed-link" | "excluded" | "unresolved" | "remote-media" | "unsupported" | "cycle" | "fragment" | "drawing-unsupported" | "asset-metadata";
export type PublicationContentWarning = Readonly<{source: string; target?: string; code: PublicationWarningCode; blocking?: boolean; drawing?: PublicationDrawingDiagnostic}>;
export type PublicationAssetCandidate = Readonly<{path: string; bytes: number; retainsMetadata: boolean; requiredBy?: readonly string[]}>;
export type PublicationCanvasTextSource = Readonly<{canvasId: string; cardId: string; file: TFile; markdown: string}>;
export type CapturedPublicationContent = Readonly<{
  notes: ReadonlyMap<string, {html: string; text: string}>;
  canvasText: ReadonlyMap<string, ReadonlyMap<string, string>>;
  assets: readonly {path: string; bytes: Uint8Array<ArrayBuffer>; sourcePath: string}[];
  drawingAssets: ReadonlyMap<string, string>;
  warnings: readonly PublicationContentWarning[];
  isCurrent: () => boolean;
}>;
type Input = Readonly<{app: App; notes: ReadonlyMap<string, string>; current: () => boolean; signal?: AbortSignal;
  canvasTextCards?: readonly PublicationCanvasTextSource[];
  yieldWork?: () => Promise<void>; mediaAllowed?: (file: TFile) => boolean; drawingFormat?: PublicationDrawingFormat; drawingPngScale?: number; approvedDrawingBacks?: ReadonlySet<string>}>;
type CaptureInput = Input & Readonly<{ownerDocument: Document; approvedMedia: ReadonlySet<string>; allowUnsupportedDrawings?: boolean;
  drawingTheme?: PublicationThemeChoice; onProgress?: (done: number, total: number) => void}>;
type Reference = Readonly<{target: string; label: string; embed: boolean; wiki: boolean; alias?: string}>;
type Resolved = Readonly<{file: TFile; fragment: string}>;
type SourceRange = Readonly<{start: number; end: number}>;
type ReadNote = Readonly<{file: TFile; source: string; body: string; bodyStart: number; prose: readonly SourceRange[]; cache: CachedMetadata;
  drawing: boolean; openMarkdown: boolean; embedMarkdown: boolean}>;
type DrawingRequest = Readonly<{fragment: string; useThumbnail: boolean}>;
type DrawingAsset = Readonly<{id: string; file: TFile; extension: string}>;
type DrawingReview = Readonly<{images: readonly DrawingAsset[]} | {diagnostic: PublicationDrawingDiagnostic; target?: string}>;
type DrawingRendition = Readonly<{markup: string; asset: string; width?: string; height?: string; mode?: PublicationThemeMode}>;
type DrawingMarkup = readonly DrawingRendition[];
const primaryDrawing: DrawingRequest = {fragment: "", useThumbnail: false};

export class PublicationContentError extends Error {
  /** Keep diagnostics local to the author and leave public copy to the caller. */
  constructor(readonly reason: "stale" | "limit" | "drawing-unsupported" | "media-invalid" | "dirty", readonly path?: string,
    readonly drawing?: PublicationDrawingDiagnostic, readonly target?: string) { super(reason); }
}

/** Mark Obsidian references in the ordinary Markdown inline stream, respecting fenced/code syntax. */
function wikiReference(state: StateInline, silent: boolean): boolean {
  const from = state.pos, embed = state.src.startsWith("![[", from), start = from + (embed ? 3 : 2);
  if (!embed && !state.src.startsWith("[[", from)) return false;
  // Inspect only the grammar's maximum reference width. An unmatched repeated opener cannot
  // send this rule repeatedly scanning the remaining body.
  const local = state.src.slice(start, Math.min(start + 2048, state.posMax));
  const end = local.indexOf("]]");
  if (end < 1 || /[\r\n[]/.test(local.slice(0, end))) return false;
  const value = local.slice(0, end), separator = /\\?\|/.exec(value);
  const target = (separator ? value.slice(0, separator.index) : value).trim();
  if (!target) return false;
  if (!silent) {
    const token = state.push("publication_reference", "", 0);
    const suffix = separator ? value.slice(separator.index + separator[0].length).trim() : "";
    token.meta = {target, label: embed && /^\d+(?:x\d+)?$/.test(suffix) ? "" : suffix, alias: suffix, embed, wiki: true} satisfies Reference;
  }
  state.pos = start + end + 2;
  return true;
}

/** Create the converter only for an explicitly opened publication workflow. */
async function markdownConverter(): Promise<MarkdownIt> {
  const {default: Markdown} = await import("markdown-it");
  // Tokenize raw HTML so it can be elided rather than exported as visible attribute text.
  const parser = new Markdown({html: true, xhtmlOut: true, linkify: false, typographer: false, maxNesting: 40});
  parser.inline.ruler.before("link", "publication_reference", wikiReference);
  // Links are parsed before they are reviewed and replaced. A rejected scheme must not be
  // rendered back as the original Markdown literal containing a private destination.
  parser.validateLink = () => true;
  parser.normalizeLink = input => input;
  parser.renderer.rules.publication_reference = (tokens, index) => tokens[index].content;
  parser.renderer.rules.html_inline = () => "";
  parser.renderer.rules.html_block = () => "";
  return parser;
}

/** Encode user-authored text in generated XHTML without introducing raw markup. */
function escape(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
    .replace(/[\p{Cc}\ufffe\uffff]/gu, value => ["\t", "\n", "\r"].includes(value) ? value : "");
}

/** Prepare Canvas prose for review before the author approves individual media. */
export async function createPublicationCanvasTextRenderer() {
  const parser = await markdownConverter();
  return (markdown: string): string => renderCanvasMarkdown(parser, markdown);
}

/** Resolve only the embed types explicitly supported for Canvas prose. */
function renderCanvasMarkdown(parser: MarkdownIt, markdown: string, images?: ReadonlyMap<string, string>): string {
  const tokens = parser.parse(publicBody(markdown), {});
  for (const token of tokens) for (const [index, child] of (token.children ?? []).entries()) {
    if (child.type === "publication_reference" || child.type === "image") {
      const ref = referenceForToken(child);
      if (!ref) continue;
      const asset = ref.embed && images?.get(canvasImageKey(ref));
      const markup = ref.embed && (asset ? publicationImage(asset, ref.label) : publicationCanvasVideo(ref.target, ref.label));
      const plain = ref.wiki ? "" : ref.label;
      child.type = markup ? "publication_reference" : "text";
      child.content = markup || plain;
    } else if (child.type === "link_open") {
      child.attrs = [];
      child.tag = "span";
      const label = token.children?.[index + 1];
      if (child.markup === "autolink" && label?.type === "text") label.content = "";
    } else if (child.type === "link_close") child.tag = "span";
  }
  return parser.renderer.render(tokens, parser.options, {}).replaceAll("\r\n", "\n");
}

/** Keep wiki targets distinct from URL-escaped Markdown targets while resolving the same card. */
function canvasImageKey(reference: Reference): string {return `${reference.wiki ? "wiki" : "markdown"}:${reference.target}`;}

/** Turn a verified publication path into inert image markup. */
function publicationImage(path: string, label: string): string {return `<img src="./${path}" alt="${escape(label)}" />`;}

/** Emit only the canonical player link for an explicitly embedded YouTube video. */
function publicationCanvasVideo(target: string, label: string): string | undefined {
  const url = publicationExternalLink(target);
  const video = url && youtubeEmbed(url);
  if (!video) return;
  const title = label.replace(/\|\d+(?:x\d+)?\s*$/i, "").trim();
  return `<a href="${escape(video.url)}">${escape(title || "YouTube")}</a>`;
}

/** Read the converter's existing reference tokens without interpreting raw HTML or code. */
function referenceForToken(token: Token): Reference | null {
  if (token.type === "publication_reference") return token.meta as Reference;
  if (token.type === "link_open") return {target: String(token.attrGet("href") ?? ""), label: "", embed: false, wiki: false};
  if (token.type === "image") return {target: String(token.attrGet("src") ?? ""), label: token.content, alias: token.content, embed: true, wiki: false};
  return null;
}

/** Preserve note and SVG label text for search without indexing embedded font bytes. */
function searchableText(node: Node): string {
  if (node.nodeType === 1) {
    const element = node as Element;
    if (element.localName === "style" || element.getAttribute("data-publication-drawing-mode") === "dark") return "";
  }
  return node.hasChildNodes() ? Array.from(node.childNodes, searchableText).join("") : node.textContent ?? "";
}

/** Slice only authored ranges, keeping native heading and block offsets meaningful across drawing data. */
function authoredSlice(source: string, ranges: readonly SourceRange[], start = 0, end = source.length): string {
  return ranges.filter(range => range.end > start && range.start < end)
    .map(range => source.slice(Math.max(start, range.start), Math.min(end, range.end))).join("\n\n");
}

/** The direct view and an embed choose a side independently, as in the companion. */
function requestedEmbed(note: ReadNote, fragment: string): DrawingRequest | null {
  if (!note.drawing || (!fragment && note.embedMarkdown) || publicationDrawingReference(fragment).kind === "text") return null;
  return {fragment, useThumbnail: true};
}

/** Direct Markdown-first notes are public by selection. Drawing-first backs require a separate opt-in. */
function includesDrawingProse(note: ReadNote, input: Input): boolean {
  return !note.drawing || note.openMarkdown || input.approvedDrawingBacks?.has(note.file.path) === true;
}

/** Display sizing is excluded from the render key so different occurrences reuse the same image. */
function drawingKey(note: ReadNote, request: DrawingRequest): string {
  return JSON.stringify([note.file.path, request.fragment, request.useThumbnail]);
}

/** Apply per-occurrence dimensions to shared drawing bytes, using the companion's embed defaults. */
function drawingFigure(drawing: DrawingMarkup | null, alias?: string): string {
  if (!drawing) return "";
  const authored = publicationDrawingEmbedAlias(alias ?? "");
  return drawing.map(rendition => {
    const width = authored.width ?? (alias === undefined ? undefined : rendition.width);
    const height = authored.height ?? (alias === undefined ? undefined : rendition.height);
    const mode = rendition.mode ? ` data-publication-drawing-mode="${rendition.mode}"` : "";
    return `<figure data-publication-drawing="true"${mode}${width && /^\d{1,5}%?$/.test(width) ? ` data-publication-width="${width}"` : ""}${height && /^\d{1,5}%?$/.test(height) ? ` data-publication-height="${height}"` : ""}>${rendition.markup}</figure>`;
  }).join("");
}

/** Use the canonical metadata grammar and omit private inline fields and Obsidian comments. */
function publicBody(body: string): string {
  const {inlineFieldOccurrences} = parseBodyMetadataCore(body);
  let visible = "", cursor = 0;
  for (const {start, end} of inlineFieldOccurrences.sort((a, b) => a.start - b.start || b.end - a.end)) {
    if (start < cursor) continue;
    visible += body.slice(cursor, start);
    cursor = end;
  }
  visible += body.slice(cursor);
  // A missing closing marker still denotes text hidden in Obsidian. Retire it to EOF.
  return visible.replace(/%%[\s\S]*?(?:%%|$)/g, "");
}

/** Classify only local media that the publisher can validate or reconstruct. */
function assetExtension(file: TFile): string | null {
  const extension = file.extension.toLowerCase();
  return raster.test(extension) || audio.test(extension) || video.test(extension) || extension === "pdf" || extension === "svg" ? extension : null;
}

/** Report containers whose approved bytes retain authored or embedded metadata. */
function retainsMetadata(extension: string): boolean { return extension !== "png" && extension !== "svg"; }

/** Rebuild an authored SVG attachment with no links, active markup, metadata or subresources. */
function cleanSvg(bytes: Uint8Array<ArrayBuffer>, owner: Window & typeof window): Uint8Array<ArrayBuffer> {
  const raw = new TextDecoder("utf-8", {fatal: true}).decode(bytes);
  if (raw.length > PUBLICATION_CONTENT_MAX_CHARS || /<!\s*(?:doctype|entity)|<\?(?!xml\s)/i.test(raw)) throw new Error("Unsupported SVG format");
  const vector = new owner.DOMParser().parseFromString(raw, "image/svg+xml");
  if (vector.documentElement.namespaceURI !== svgNamespace || vector.documentElement.localName !== "svg" || vector.querySelector("parsererror")) {
    throw new Error("Invalid SVG");
  }
  const copy = sanitizePublicationVector(vector.documentElement, owner.document, {nodeIds: new Set(), assetPaths: new Set(), allowExternalLinks: false});
  return new TextEncoder().encode(new owner.XMLSerializer().serializeToString(copy));
}

/** Read actual binary magic before labeling a downloaded resource as media. */
function supportedBinary(bytes: Uint8Array<ArrayBuffer>, extension: string): boolean {
  const ascii = (offset: number, length: number) => String.fromCharCode(...bytes.subarray(offset, offset + length));
  if (bytes.length < 12) return false;
  if (extension === "png") return bytes[0] === 137 && ascii(1, 7) === "PNG\r\n\x1a\n";
  if (extension === "jpg" || extension === "jpeg") return bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
  if (extension === "gif") return /^GIF8[79]a$/.test(ascii(0, 6));
  if (extension === "webp") return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WEBP";
  if (extension === "wav") return ascii(0, 4) === "RIFF" && ascii(8, 4) === "WAVE";
  if (extension === "avif" || extension === "mp4") return ascii(4, 4) === "ftyp";
  if (extension === "ogg") return ascii(0, 4) === "OggS";
  if (extension === "webm") return bytes[0] === 26 && bytes[1] === 69 && bytes[2] === 223 && bytes[3] === 163;
  if (extension === "mp3") return ascii(0, 3) === "ID3" || (bytes[0] === 255 && (bytes[1] & 224) === 224);
  return extension === "pdf" && ascii(0, 5) === "%PDF-";
}

/** Keep visual PNG chunks and discard arbitrary text, EXIF, profiles and trailing bytes. */
function cleanPng(bytes: Uint8Array<ArrayBuffer>): Uint8Array<ArrayBuffer> {
  const chunks: Uint8Array<ArrayBuffer>[] = [bytes.subarray(0, 8)];
  const known = new Set(["IHDR", "PLTE", "IDAT", "IEND", "tRNS", "sRGB", "gAMA", "cHRM", "acTL", "fcTL", "fdAT"]);
  const data = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8, pixels = false, ended = false;
  while (offset + 12 <= bytes.length) {
    const length = data.getUint32(offset), next = offset + length + 12;
    if (next > bytes.length) break;
    const kind = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
    if (offset === 8 && (kind !== "IHDR" || length !== 13 || !data.getUint32(16) || !data.getUint32(20)
      || data.getUint32(16) * data.getUint32(20) > 36_000_000)) break;
    if (known.has(kind)) chunks.push(bytes.subarray(offset, next));
    if (kind === "IDAT") pixels = true;
    if (kind === "IEND") { ended = length === 0; break; }
    offset = next;
  }
  if (!pixels || !ended) throw new PublicationContentError("media-invalid");
  const result = new Uint8Array(chunks.reduce((size, chunk) => size + chunk.length, 0));
  let written = 0;
  for (const chunk of chunks) { result.set(chunk, written); written += chunk.length; }
  return result;
}

/** Use exact saved identities for each content read and never structurally broaden note membership. */
class ContentCapture {
  readonly warnings: PublicationContentWarning[] = [];
  readonly files = new Map<string, {file: TFile; mtime: number; size: number}>();
  private readonly warningKeys = new Set<string>();
  private readonly readNotes = new Map<string, ReadNote>();
  private readonly reviewedDrawings = new Map<string, DrawingReview>();
  private readonly drawingTextRanges = new WeakMap<ReadNote, ReturnType<typeof savedDrawingTextRanges>>();
  private loadedChars = 0;
  private references = 0;
  private steps = 0;

  /** Own transient parsing and reference work for one preview or capture. */
  constructor(readonly input: Input, private readonly parser: MarkdownIt) {}

  /** Let author cancellation and native metadata events run during large bounded selections. */
  checkpoint(path: string, interval: number): Promise<void> | null {
    if (++this.steps % interval || !this.input.yieldWork) return null;
    return this.input.yieldWork().then(() => this.current(path));
  }

  /** Fence abort and publication revision before and after foreign asynchronous work. */
  current(path?: string): void {
    this.input.signal?.throwIfAborted();
    if (!this.input.current()) throw new PublicationContentError("stale", path);
    if (!path) return;
    const stamp = this.files.get(path);
    if (stamp && (indexedFile(this.input.app, path) !== stamp.file || stamp.file.path !== path
      || stamp.file.stat.mtime !== stamp.mtime || stamp.file.stat.size !== stamp.size)) throw new PublicationContentError("stale", path);
  }

  /** Retain tracked file IDs only while the preview/capture is in progress. */
  observe(file: TFile): void {
    if (!this.files.has(file.path)) this.files.set(file.path, {file, mtime: file.stat.mtime, size: file.stat.size});
    this.current(file.path);
  }

  /** Deduplicate only local author-facing diagnostics. */
  warn(source: string, code: PublicationWarningCode, target?: string, blocking?: boolean, drawing?: PublicationDrawingDiagnostic): void {
    const key = JSON.stringify([source, code, target]);
    if (this.warningKeys.has(key)) return;
    this.warningKeys.add(key);
    this.warnings.push({source, target, code, blocking, drawing});
  }

  /** Resolve written targets through the native context and current exact Vault identities. */
  resolve(source: TFile, ref: Reference): Resolved | null {
    if (++this.references > maximumReferences) throw new PublicationContentError("limit", source.path);
    if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|\\)/i.test(ref.target)) {
      if (ref.embed) this.warn(source.path, "remote-media");
      return null;
    }
    const split = parseLinktext(ref.target);
    let path = split.path;
    if (!ref.wiki) {
      try { path = decodeURIComponent(path); } catch { this.warn(source.path, "unresolved"); return null; }
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(path) || /[\p{Cc}\\]/u.test(path)) return null;
    if (path && !canIndexReference(this.input.app, source.path, path)) return null;
    const file = path ? this.input.app.metadataCache.getFirstLinkpathDest(path, source.path) : source;
    if (!file || indexedFile(this.input.app, file.path) !== file) {
      this.warn(source.path, "unresolved", ref.target); return null;
    }
    return {file, fragment: split.subpath};
  }

  /** Read only selected Markdown and detect dirty buffers without committing them. */
  async note(path: string): Promise<ReadNote> {
    this.current(path);
    const existing = this.readNotes.get(path);
    if (existing) return existing;
    const file = indexedFile(this.input.app, path);
    if (!this.input.notes.has(path) || !file || file.extension !== "md") throw new PublicationContentError("stale", path);
    this.observe(file);
    if (file.stat.size > maximumSource) throw new PublicationContentError("limit", path);
    const cache = this.input.app.metadataCache.getFileCache(file);
    if (!cache) throw new PublicationContentError("stale", path);
    const source = await this.input.app.vault.read(file);
    this.current(path);
    if (!markdownBuffersMatchSaved(this.input.app, file, source)) throw new PublicationContentError("dirty", path);
    this.loadedChars += source.length;
    if (source.length > maximumSource || this.loadedChars > maximumText) throw new PublicationContentError("limit", path);
    const frontmatter = getFrontMatterInfo(source);
    if (!frontmatter.exists && /^\uFEFF?---\r?\n/.test(source)) throw new PublicationContentError("stale", path);
    const metadata = cache.frontmatter ?? {};
    const drawing = file.path.toLowerCase().endsWith(".excalidraw.md") || Boolean(Reflect.getOwnPropertyDescriptor(metadata, "excalidraw-plugin"));
    const offset = frontmatter.contentStart;
    const prose = drawing ? savedDrawingProseRanges(source.slice(offset)).map(({start, end}) => ({start: start + offset, end: end + offset}))
      : [{start: offset, end: source.length}];
    const note = {file, source, body: authoredSlice(source, prose), bodyStart: offset, prose, cache, drawing,
      openMarkdown: drawing && Reflect.getOwnPropertyDescriptor(metadata, "excalidraw-open-md")?.value === true,
      embedMarkdown: drawing && Boolean(Reflect.getOwnPropertyDescriptor(metadata, "excalidraw-embed-md")?.value)};
    this.readNotes.set(path, note);
    return note;
  }

  /** Reuse review of the same saved render across separately sized occurrences. */
  drawing(note: ReadNote, request: DrawingRequest): DrawingReview {
    this.current(note.file.path);
    const key = drawingKey(note, request), previous = this.reviewedDrawings.get(key);
    if (previous) return previous;
    const reviewed = this.reviewDrawing(note, request);
    this.reviewedDrawings.set(key, reviewed);
    return reviewed;
  }

  /** Resolve only reviewed local image files and account for the total dependency read budget. */
  private reviewDrawing(note: ReadNote, request: DrawingRequest): DrawingReview {
    const review = reviewPublicationDrawing(this.input.app, note.file, note.source, this.input.drawingFormat ?? "svg",
      {...request, pngScale: this.input.drawingPngScale});
    if ("diagnostic" in review) return review;
    let bytes = 0;
    const images: DrawingAsset[] = [];
    for (const {id, target} of review.references) {
      const app = this.input.app;
      const file = app.metadataCache.getFirstLinkpathDest(target, note.file.path);
      const extension = file && assetExtension(file);
      bytes += file?.stat.size ?? 0;
      if (!file || indexedFile(app, file.path) !== file || !extension || !(extension === "svg" || raster.test(extension))
        || bytes > maximumDrawingMedia || (this.input.mediaAllowed && !this.input.mediaAllowed(file))) {
        return {diagnostic: {phase: "review", stage: "dependency-unavailable"}, target: file?.path ?? target};
      }
      this.observe(file);
      images.push({id, file, extension});
    }
    return {images};
  }

  /** Walk the actual Markdown token tree instead of scanning arbitrary text or code. */
  referencesIn(body: string): readonly Reference[] {
    return this.parser.parse(publicBody(body), {}).flatMap(token => (token.children ?? []).flatMap(child => referenceForToken(child) ?? []));
  }

  /** Resolve local image embeds in the saved Canvas context through the same asset policy as notes. */
  async visitCanvasImages({file, markdown}: PublicationCanvasTextSource,
    visit: (reference: Reference, file: TFile, extension: string) => void | Promise<void>): Promise<void> {
    this.observe(file);
    for (const reference of this.referencesIn(markdown)) {
      const pause = this.checkpoint(file.path, 128);
      if (pause) await pause;
      if (!reference.embed || publicationExternalLink(reference.target)) continue;
      const hit = this.resolve(file, reference);
      if (!hit) continue;
      const extension = assetExtension(hit.file);
      if (!extension || !(extension === "svg" || raster.test(extension)) || hit.file.stat.size > maximumMedia) {
        this.warn(file.path, "unsupported", hit.file.path);
        continue;
      }
      if (this.input.mediaAllowed && !this.input.mediaAllowed(hit.file)) {
        this.warn(file.path, "excluded", hit.file.path);
        continue;
      }
      await visit(reference, hit.file, extension);
    }
  }

  /** Render the already authorized Canvas text with its staged image paths. */
  renderCanvasText(markdown: string, images: ReadonlyMap<string, string>): string {
    return renderCanvasMarkdown(this.parser, markdown, images);
  }

  /** Match heading and block snapshots using native cached source ranges. */
  section(note: ReadNote, subpath: string): string | null {
    if (!subpath) return note.body;
    const canonical = publicationFragment(subpath);
    /** Body offsets from Obsidian may also address the saved drawing scene. Only authored ranges can enter XHTML. */
    const proseAt = (start: number): boolean => note.prose.some(range => start >= range.start && start < range.end);
    if (canonical.startsWith("b-")) {
      const match = Object.entries(note.cache.blocks ?? {}).find(([id]) => publicationFragment(`^${id}`) === canonical);
      if (!match) return null;
      const {start, end} = match[1].position;
      if (proseAt(start.offset)) return authoredSlice(note.source, note.prose, start.offset, end.offset);
      return this.drawingText(note, subpath);
    }
    const headings = note.cache.headings ?? [], index = headings.findIndex(heading => publicationFragment(heading.heading) === canonical);
    if (index < 0) return null;
    const heading = headings[index], start = heading.position.start.offset;
    if (!proseAt(start)) return null;
    const next = headings.slice(index + 1).find(other => other.level <= heading.level);
    return authoredSlice(note.source, note.prose, start, next?.position.start.offset);
  }

  /** Admit an explicitly referenced Excalidraw text block where the native cache and saved text agree. */
  drawingText(note: ReadNote, subpath: string): string | null {
    const reference = note.drawing && subpath.startsWith("#^") && publicationDrawingReference(subpath);
    if (!reference || reference.kind !== "text") return null;
    const id = reference.suffix.slice(2);
    const block = note.cache.blocks && Object.prototype.hasOwnProperty.call(note.cache.blocks, id) ? note.cache.blocks[id] : undefined;
    if (!block) return null;
    const {start, end} = block.position, text = note.source.slice(note.bodyStart);
    let cached = this.drawingTextRanges.get(note);
    if (!cached) this.drawingTextRanges.set(note, cached = savedDrawingTextRanges(text));
    const ranges = cached.filter(range => range.id === id);
    return ranges.length ? authoredSlice(text, ranges, start.offset - note.bodyStart, end.offset - note.bodyStart) || null : null;
  }

  /** Preserve public video IDs as click-to-open links while keeping arbitrary remote embed URLs local. */
  external(note: ReadNote, ref: Reference): {href?: string} | null {
    const external = publicationExternalLink(ref.target);
    if (!external) return null;
    if (!ref.embed) return {href: external};
    const video = youtubeVideo(new URL(external));
    if (video) {
      const href = `https://www.youtube.com/watch?v=${video.id}`;
      this.warn(note.file.path, "external-embed-link", href);
      return {href};
    }
    this.warn(note.file.path, "remote-media", external);
    return {};
  }

  /** Apply a selected reference, with exact asset or UUID membership preceding all emitted output. */
  private async resolveMarkup(note: ReadNote, ref: Reference, stack: readonly string[], useAsset: AssetFor, drawingFor: DrawingFor): Promise<{inner: string; href?: string}> {
    this.current(note.file.path);
    const external = this.external(note, ref);
    if (external) return {inner: escape(ref.label || external.href || ""), href: external.href};
    if (!canIndexReference(this.input.app, note.file.path, ref.target)) return {inner: ""};
    const hit = this.resolve(note.file, ref);
    if (!hit) return {inner: escape(ref.label)};
    const path = hit.file.path, id = this.input.notes.get(path);
    if (id) {
      const fragment = publicationFragment(hit.fragment), href = publicationNodeLink(id, fragment);
      if (!ref.embed) return {inner: escape(ref.label || hit.file.basename), href};
      const nested = await this.note(path), request = requestedEmbed(nested, hit.fragment);
      // An image rendition is terminal. A two-sided note can embed its own drawing without recursively transcluding its Markdown.
      if (request) {
        const drawing = await drawingFor(nested, request);
        return {inner: drawingFigure(drawing, ref.alias ?? "")};
      }
      if (stack.includes(path) || stack.length >= maximumEmbedDepth) {
        this.warn(note.file.path, "cycle", path); return {inner: escape(ref.label)};
      }
      const selected = this.section(nested, hit.fragment);
      if (selected === null) { this.warn(note.file.path, "fragment", path); return {inner: escape(ref.label)}; }
      const content = await this.renderMarkdown(nested, selected, [...stack, path], useAsset, drawingFor);
      return {inner: `<section>${content}</section>`};
    }
    const extension = assetExtension(hit.file);
    const asset = extension && await useAsset(hit.file, extension);
    if (asset && extension) {
      const src = `./${asset}`, label = escape(ref.label);
      if (!ref.embed || extension === "pdf") return {inner: label || escape(extension.toUpperCase()), href: src};
      if (extension === "svg" || raster.test(extension)) return {inner: publicationImage(asset, ref.label)};
      if (audio.test(extension)) return {inner: `<audio src="${src}">${label}</audio>`};
      return {inner: `<video src="${src}">${label}</video>`};
    }
    this.warn(note.file.path, extension ? "excluded" : hit.file.extension === "md" ? "excluded" : "unsupported", path);
    return {inner: escape(ref.label)};
  }

  /** Build bounded XHTML, using the original Markdown renderer only after every target is decided. */
  async renderMarkdown(note: ReadNote, body: string, stack: readonly string[], useAsset: AssetFor, drawingFor: DrawingFor): Promise<string> {
    const tokens = this.parser.parse(publicBody(body), {});
    let generated = 0;
    for (let row = 0; row < tokens.length; row++) {
      const token = tokens[row], children = token.children;
      if (token.type === "heading_open" && tokens[row + 1]?.type === "inline") {
        const fragment = publicationFragment(tokens[row + 1].content);
        if (fragment) token.attrSet("id", fragment);
      }
      if (!children) continue;
      const last = children.at(-1);
      const block = last?.type === "text" && /\s\^([-\w]+)\s*$/.exec(last.content);
      if (block && last && tokens[row - 1]?.type === "paragraph_open") {
        const fragment = publicationFragment(`^${block[1]}`);
        if (fragment) tokens[row - 1].attrSet("id", fragment);
        last.content = last.content.slice(0, block.index);
      }
      const tagStack: {tag: string; omitLabel: boolean}[] = [];
      for (const child of children) {
        const ref = referenceForToken(child);
        if (child.type === "link_close") { child.tag = tagStack.pop()?.tag ?? "span"; continue; }
        if (tagStack.at(-1)?.omitLabel) { child.content = ""; continue; }
        if (!ref) continue;
        const markup = await this.resolveMarkup(note, ref, stack, useAsset, drawingFor);
        const pause = this.checkpoint(note.file.path, 128);
        if (pause) await pause;
        generated += markup.inner.length + (markup.href?.length ?? 0);
        if (generated > PUBLICATION_CONTENT_MAX_CHARS) throw new PublicationContentError("limit", note.file.path);
        if (child.type === "link_open") {
          child.attrs = [];
          if (markup.href) child.attrSet("href", markup.href);
          child.tag = markup.href ? "a" : "span";
          tagStack.push({tag: child.tag, omitLabel: !markup.href && child.markup === "autolink"});
        } else {
          child.type = "publication_reference";
          child.content = markup.href && tagStack.at(-1)?.tag !== "a" ? `<a href="${escape(markup.href)}">${markup.inner}</a>` : markup.inner;
        }
      }
    }
    for (let row = 0; row < tokens.length; row++) {
      const token = tokens[row], inline = tokens[row + 2];
      if (token.type !== "blockquote_open" || inline?.type !== "inline") continue;
      const marker = /^\[!([\w-]{1,32})\][+-]?(?:\s|$)/.exec(inline.content);
      if (marker) {
        token.attrSet("data-callout", marker[1].toLowerCase());
        const first = inline.children?.[0];
        if (first?.type === "text" && first.content.startsWith(marker[0])) first.content = first.content.slice(marker[0].length);
      }
    }
    return this.parser.renderer.render(tokens, this.parser.options, {});
  }

  /** Verify every saved file again after the last awaited export operation. */
  finish(): void { for (const path of this.files.keys()) this.current(path); this.current(); }
}

type AssetFor = (file: TFile, extension: string) => Promise<string | null>;
type DrawingFor = (note: ReadNote, request: DrawingRequest) => Promise<DrawingMarkup | null>;

/** Review exact asset paths, including safe drawing dependencies, without exporting bytes or modifying notes. */
export async function inspectPublicationContent(input: Input): Promise<{assets: readonly PublicationAssetCandidate[]; warnings: readonly PublicationContentWarning[];
  drawingBacks: readonly string[]; canvasImagePaths: ReadonlySet<string>}> {
  const work = new ContentCapture(input, await markdownConverter()), assets = new Map<string, PublicationAssetCandidate>();
  const requested = new Set<string>(), reviewedMarkdown = new Map<string, number>(), drawingBacks: string[] = [];
  const canvasImagePaths = new Set<string>();
  /** Merge the path's strongest requirement when prose and one or more drawings refer to it. */
  const addCandidate = (file: TFile, extension: string, source: string, required: boolean): void => {
    work.observe(file);
    const existing = assets.get(file.path);
    const requiredBy = existing?.requiredBy;
    assets.set(file.path, {path: file.path, bytes: file.stat.size, retainsMetadata: retainsMetadata(extension),
      requiredBy: required && !requiredBy?.includes(source) ? [...(requiredBy ?? []), source] : requiredBy});
    if (retainsMetadata(extension)) work.warn(source, "asset-metadata", file.path);
  };
  /** Review only image variants actually needed by the direct view or an authored Markdown embed. */
  const reviewDrawing = (note: ReadNote, request: DrawingRequest): void => {
    const path = note.file.path, key = drawingKey(note, request);
    if (requested.has(key)) return;
    requested.add(key);
    const drawing = work.drawing(note, request);
    if ("diagnostic" in drawing) work.warn(path, "drawing-unsupported", drawing.target ?? (request.fragment || undefined), true, drawing.diagnostic);
    else for (const {file, extension} of drawing.images) addCandidate(file, extension, path, true);
  };
  /** Follow drawing Markdown actually requested by an embed, including prose skipped in the direct view. */
  const reviewReferences = async (note: ReadNote, body: string, stack: readonly string[]): Promise<void> => {
    const path = note.file.path;
    for (const reference of work.referencesIn(body)) {
      const pause = work.checkpoint(path, 128);
      if (pause) await pause;
      if (work.external(note, reference)) continue;
      const hit = work.resolve(note.file, reference);
      if (!hit) continue;
      if (input.notes.has(hit.file.path)) {
        if (reference.embed) {
          const nested = await work.note(hit.file.path), request = requestedEmbed(nested, hit.fragment);
          if (request) reviewDrawing(nested, request);
          else if (nested.drawing) {
            const nestedPath = nested.file.path;
            if (stack.includes(nestedPath) || stack.length >= maximumEmbedDepth) {
              work.warn(path, "cycle", nestedPath);
              continue;
            }
            // A plain whole-note embed is already covered when the direct page publishes its Markdown.
            if (!hit.fragment && includesDrawingProse(nested, input)) continue;
            const key = JSON.stringify([nestedPath, hit.fragment]);
            if ((reviewedMarkdown.get(key) ?? maximumEmbedDepth) <= stack.length) continue;
            const text = work.section(nested, hit.fragment);
            if (text === null) {work.warn(path, "fragment", nestedPath + hit.fragment);continue;}
            reviewedMarkdown.set(key, stack.length);
            await reviewReferences(nested, text, [...stack, nestedPath]);
          }
        }
        continue;
      }
      const extension = assetExtension(hit.file);
      if (!extension) { work.warn(path, hit.file.extension === "md" ? "excluded" : "unsupported", hit.file.path); continue; }
      if (input.mediaAllowed && !input.mediaAllowed(hit.file)) { work.warn(path, "excluded", hit.file.path); continue; }
      if (hit.file.stat.size > maximumMedia) { work.warn(path, "unsupported", hit.file.path); continue; }
      addCandidate(hit.file, extension, path, false);
    }
  };
  for (const path of input.notes.keys()) {
    const note = await work.note(path);
    const pause = work.checkpoint(path, 16);
    if (pause) await pause;
    if (note.drawing && !note.openMarkdown) {
      reviewDrawing(note, primaryDrawing);
      if (publicBody(note.body).trim()) drawingBacks.push(path);
    }
    if (includesDrawingProse(note, input)) await reviewReferences(note, note.body, [path]);
  }
  for (const card of input.canvasTextCards ?? []) {
    await work.visitCanvasImages(card, (_reference, file, extension) => {
      addCandidate(file, extension, card.file.path, false);
      canvasImagePaths.add(file.path);
    });
  }
  work.finish();
  return {assets: [...assets.values()].sort((a, b) => a.path.localeCompare(b.path)), warnings: work.warnings, drawingBacks: drawingBacks.sort((a, b) => a.localeCompare(b)), canvasImagePaths};
}

/** Convert approved content into detached HTML and content-addressed media, without any host writes. */
export async function capturePublicationContent(input: CaptureInput): Promise<CapturedPublicationContent> {
  const work = new ContentCapture(input, await markdownConverter()), owner = input.ownerDocument.defaultView;
  if (!owner) throw new PublicationContentError("stale");
  const bySource = new Map<string, string>(), assets = new Map<string, CapturedPublicationContent["assets"][number]>();
  const notes = new Map<string, {html: string; text: string}>(), drawingCache = new Map<string, DrawingMarkup | null>();
  const canvasText = new Map<string, Map<string, string>>();
  const drawingAssets = new Map<string, string>();
  const nodeIds = new Set(input.notes.values());
  if (nodeIds.size !== input.notes.size || ![...nodeIds].every(isPublicationId)) throw new PublicationContentError("stale");
  let assetSize = 0, totalHtml = 0;
  const serializer = new owner.XMLSerializer();

  /** Stage a normalized derivative rather than an original private name or encoded SVG scene. */
  const stageAsset = async (sourcePath: string, extension: string, bytes: Uint8Array<ArrayBuffer>): Promise<string> => {
    const hash = [...new Uint8Array(await owner.crypto.subtle.digest("SHA-256", bytes))].map(byte => byte.toString(16).padStart(2, "0")).join("");
    work.current(sourcePath);
    const path = `assets/${hash}.${extension === "jpeg" ? "jpg" : extension}`;
    if (!isPublicationPath(path)) throw new PublicationContentError("media-invalid", sourcePath);
    bySource.set(sourcePath, path);
    if (!assets.has(path)) { assets.set(path, {path, bytes, sourcePath}); assetSize += bytes.byteLength; }
    if (assetSize > 192 * 1024 * 1024) throw new PublicationContentError("limit", sourcePath);
    return path;
  };

  /** Validate only declared and explicitly approved local bytes, reusing staged copies. */
  const admitAsset = async (file: TFile, extension: string): Promise<Uint8Array<ArrayBuffer> | null> => {
    const sourcePath = file.path;
    if (!input.approvedMedia.has(sourcePath) || input.mediaAllowed && !input.mediaAllowed(file)) return null;
    const previous = bySource.get(sourcePath);
    if (previous) return assets.get(previous)!.bytes;
    work.observe(file);
    if (file.stat.size > maximumMedia) throw new PublicationContentError("limit", sourcePath);
    const raw = new Uint8Array(await input.app.vault.readBinary(file));
    work.current(sourcePath);
    try {
      if (raw.length > maximumMedia) throw new Error("Media is too large");
      if (extension === "svg") return cleanSvg(raw, owner);
      if (!supportedBinary(raw, extension)) throw new Error("Invalid media container");
      return extension === "png" ? cleanPng(raw) : raw;
    } catch { throw new PublicationContentError("media-invalid", sourcePath); }
  };

  /** Resolve only approved media and deduplicate by staged public bytes. */
  const useAsset: AssetFor = async (file, extension) => {
    const previous = bySource.get(file.path);
    if (previous) { work.current(file.path); return previous; }
    const bytes = await admitAsset(file, extension);
    return bytes ? stageAsset(file.path, extension, bytes) : null;
  };

  /** Build a data URL for the isolated loader while keeping the original vault filename private. */
  const prepareImage = async (file: TFile, extension: string, bytes: Uint8Array<ArrayBuffer>) => {
    const mimeType = `image/${extension === "svg" ? "svg+xml" : extension === "jpg" ? "jpeg" : extension}`;
    const url = owner.URL.createObjectURL(new owner.Blob([bytes], {type: mimeType}));
    try {
      const image = new owner.Image();
      image.src = url;
      await image.decode();
      work.current(file.path);
      const size = {width: image.naturalWidth, height: image.naturalHeight};
      if (!size.width || !size.height || size.width * size.height > 36_000_000) throw new Error("Image dimensions exceed publication limits");
      const parts: string[] = [];
      const blockSize = 12 * 1024;
      for (let index = 0; index < bytes.length; index += blockSize) {
        const block = bytes.subarray(index, index + blockSize);
        parts.push(owner.btoa(String.fromCharCode(...block)));
        const pause = work.checkpoint(file.path, 64);
        if (pause) await pause;
      }
      return {dataURL: `data:${mimeType};base64,${parts.join("")}`, mimeType, size, bytes, file, extension};
    } finally { owner.URL.revokeObjectURL(url); }
  };

  /** Render one saved image variant once, including only image derivatives authorized in review. */
  const drawingFor: DrawingFor = async (note, request) => {
    const path = note.file.path, key = drawingKey(note, request), previous = drawingCache.get(key);
    if (previous !== undefined) return previous;
    const format = input.drawingFormat ?? "svg";
    try {
      const review = work.drawing(note, request);
      if ("diagnostic" in review) throw new PublicationContentError("drawing-unsupported", path, review.diagnostic, review.target);
      for (const {file} of review.images) {
        if (!input.approvedMedia.has(file.path)) throw new PublicationContentError("drawing-unsupported", path,
          {phase: "export", stage: "dependency-approval"}, file.path);
      }
      const prepared = new Map<string, Awaited<ReturnType<typeof prepareImage>>>();
      const images = [];
      for (const {id, file, extension} of review.images) {
        let ready = prepared.get(file.path);
        if (!ready) {
          try {
            const bytes = await admitAsset(file, extension);
            if (!bytes || bytes.length > maximumDrawingMedia) throw new Error("Drawing image unavailable");
            ready = await prepareImage(file, extension, bytes);
          } catch (error) {
            work.current(path);
            work.current(file.path);
            if (error instanceof PublicationContentError && error.reason !== "media-invalid") throw error;
            throw new PublicationContentError("drawing-unsupported", path, {phase: "export", stage: "image"}, file.path);
          }
          prepared.set(file.path, ready);
        }
        images.push({id, file, mimeType: ready.mimeType, dataURL: ready.dataURL, size: ready.size});
      }
      const choice = input.drawingTheme ?? "current";
      const themes: readonly (PublicationThemeMode | undefined)[] = choice === "both" ? ["light", "dark"] : [choice === "current" ? undefined : choice];
      const results: {result: Awaited<ReturnType<typeof renderPublicationDrawing>>; mode?: PublicationThemeMode}[] = [];
      for (const theme of themes) {
        const result = await renderPublicationDrawing({app: input.app, owner, file: note.file, source: note.source, notes: input.notes, format,
          ...request, theme, pngScale: input.drawingPngScale, images, signal: input.signal, current: () => work.current(path)});
        results.push({result, mode: choice === "both" ? theme : undefined});
      }
      /** Stage resources only after every requested rendition has rendered. */
      const stageRendition = async ({result, mode}: typeof results[number]): Promise<DrawingRendition> => {
        const {width, height} = result;
        work.current(path);
        if (result.format === "png") {
          if (result.png.size > maximumMedia) throw new PublicationDrawingError({phase: "export", stage: "size"});
          const bytes = new Uint8Array(await result.png.arrayBuffer());
          work.current(path);
          if (!supportedBinary(bytes, "png")) throw new PublicationDrawingError({phase: "export", stage: "image"});
          const clean = cleanPng(bytes);
          const publicPath = await stageAsset(path, "png", clean);
          return {markup: `<img src="./${publicPath}" alt="" />`, asset: publicPath, width, height, mode};
        }
        // The exported SVG may reference only bytes injected through this loader. Rewrite the
        // resulting data URLs to public package resources before either serialization.
        const publicImages = new Map(Array.from(prepared.values(), asset => [asset.dataURL, asset])), occupied = new Set<string>();
        const xlink = "http://www.w3.org/1999/xlink";
        const imageSources = [];
        for (const image of Array.from(result.svg.querySelectorAll("image"))) {
          const approved = publicImages.get(image.getAttribute("href") ?? image.getAttributeNS(xlink, "href") ?? "");
          if (!approved) throw new PublicationDrawingError({phase: "export", stage: "image"});
          imageSources.push({image, approved});
        }
        for (const {image, approved} of imageSources) {
          const publicPath = bySource.get(approved.file.path) ?? await stageAsset(approved.file.path, approved.extension, approved.bytes);
          occupied.add(publicPath);
          image.removeAttributeNS(xlink, "href");
          image.setAttribute("href", `./${publicPath}`);
        }
        const clean = sanitizePublicationVector(result.svg, input.ownerDocument, {nodeIds, assetPaths: occupied, allowDrawingFonts: true});
        const root = clean.firstElementChild;
        if (!root || root.localName !== "svg") throw new PublicationContentError("drawing-unsupported", path);
        // A standalone asset lives one directory below index.html. The inline copy stays rooted at
        // the publication URL and is scoped independently when a browser mounts the same diagram.
        const standalone = root.cloneNode(true) as Element;
        for (const anchor of Array.from(standalone.querySelectorAll("a[href^='?node=']"))) {
          anchor.setAttribute("href", `../${anchor.getAttribute("href") ?? ""}`);
        }
        for (const image of Array.from(standalone.querySelectorAll("image[href^='./assets/']"))) {
          image.setAttribute("href", `./${image.getAttribute("href")!.slice("./assets/".length)}`);
        }
        const asset = await stageAsset(path, "svg", new TextEncoder().encode(serializer.serializeToString(standalone)));
        return {markup: serializer.serializeToString(root), asset, width, height, mode};
      };
      const drawing: DrawingRendition[] = [];
      for (const rendition of results) drawing.push(await stageRendition(rendition));
      drawingCache.set(key, drawing);
      return drawing;
    } catch (error) {
      work.current(path);
      if (error instanceof PublicationContentError && error.reason !== "drawing-unsupported") throw error;
      const diagnostic: PublicationDrawingDiagnostic = (error instanceof PublicationContentError ? error.drawing
        : error instanceof PublicationDrawingError ? error.diagnostic : undefined) ?? {phase: "export", stage: "sanitization"};
      const target = (error instanceof PublicationContentError ? error.target : undefined) ?? (request.fragment || undefined);
      if (!input.allowUnsupportedDrawings) throw new PublicationContentError("drawing-unsupported", path, diagnostic, target);
      work.warn(path, "drawing-unsupported", target, true, diagnostic);
      drawingCache.set(key, null);
      return null;
    }
  };
  let done = 0;
  input.onProgress?.(done, input.notes.size);
  for (const [path, id] of input.notes) {
    const note = await work.note(path);
    const pause = work.checkpoint(path, 16);
    if (pause) await pause;
    let authoredDrawing: DrawingMarkup | null = null;
    /** Capture an actual self-embed occurrence while preserving its authored Markdown position. */
    const renderEmbed: DrawingFor = async (target, request) => {
      const rendering = await drawingFor(target, request);
      if (target === note && rendering) authoredDrawing ??= rendering;
      return rendering;
    };
    const prose = includesDrawingProse(note, input)
      ? await work.renderMarkdown(note, note.body, [path], useAsset, renderEmbed) : "";
    const figure = note.drawing && !note.openMarkdown && !authoredDrawing ? await drawingFor(note, primaryDrawing) : null;
    const drawing = authoredDrawing ?? figure;
    if (drawing?.[0] && !note.openMarkdown) drawingAssets.set(id, drawing[0].asset);
    const raw = drawingFigure(figure) + prose;
    work.current(path);
    const document = sanitizePublicationContent(raw, input.ownerDocument, {nodeIds, assetPaths: new Set(assets.keys())});
    const html = Array.from(document.childNodes, child => serializer.serializeToString(child)).join("");
    const text = Array.from(document.childNodes, searchableText).join(" ").replace(/\s+/g, " ").trim();
    totalHtml += html.length;
    if (totalHtml > maximumText) throw new PublicationContentError("limit", path);
    notes.set(id, {html, text});
    done++;
    input.onProgress?.(done, input.notes.size);
  }
  for (const card of input.canvasTextCards ?? []) {
    const images = new Map<string, string>();
    await work.visitCanvasImages(card, async (reference, file, extension) => {
      const path = await useAsset(file, extension);
      if (path) images.set(canvasImageKey(reference), path);
    });
    let cards = canvasText.get(card.canvasId);
    if (!cards) canvasText.set(card.canvasId, cards = new Map<string, string>());
    cards.set(card.cardId, work.renderCanvasText(card.markdown, images));
  }
  work.finish();
  const stamps = Array.from(work.files), {app, signal, current} = input;
  return {notes, canvasText, assets: [...assets.values()], drawingAssets, warnings: work.warnings, isCurrent: () => {
    return !signal?.aborted && current() && stamps.every(([path, stamp]) => indexedFile(app, path) === stamp.file
      && stamp.file.path === path && stamp.file.stat.mtime === stamp.mtime && stamp.file.stat.size === stamp.size);
  }};
}
