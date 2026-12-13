/** Bounded, host-independent wire contract for an exported static K-Plex site. */
import {LinkDirection, RelationType, type RelationshipRole} from "../graph/relations";
import {PUBLICATION_MAX_ICONS, readPublicationIcon, type PublishedIcon} from "./publicationIcon";
import {readPublicationCanvasDefaults, type PublicationCanvasSettings} from "./publicationCanvas";
import type {ClassicGeometryPreferences} from "./views/classic/geometry";
import type {PhysicalPort} from "./views/contracts";

export const PUBLICATION_MAX_NODES = 10_000;
export const PUBLICATION_MAX_RELATIONS = 250_000;
export const PUBLICATION_MAX_CANVASES = 32;
export const PUBLICATION_MAX_CANVAS_CARDS = 8192;
export const PUBLICATION_MAX_CANVAS_EDGES = 32768;
export const PUBLICATION_MAX_BYTES = 256 * 1024 * 1024;
export const PUBLICATION_MANIFEST_MAX_BYTES = 24 * 1024 * 1024;
export const publicationSearchPath = "data/search.json";
export const publicationThemePath = "theme/publication.css";
/** Complete base64 blocks make each generated local data property independently decodable. */
export const offlineResourceChunkBytes = 48 * 1024;
/** Inert markup for the standalone folder reader's shadow-root resource transport. */
export const offlineResourceTemplate = '<template data-kplex-file-transport><div hidden><div><span></span><link rel="stylesheet"></div></div></template>';
export const publicationRoles: readonly RelationshipRole[] = ["parent", "child", "left", "right", "previous", "next"];

const kinds = ["document", "drawing", "attachment", "folder", "tag", "url"] as const;
const fileName = /^(?:index\.html|\.nojekyll|data\/search\.json|theme\/publication\.css|notes\/[a-f0-9-]{36}\.html|assets\/[a-f0-9]{64}\.(?:png|jpe?g|gif|webp|avif|svg|mp3|ogg|wav|mp4|webm|pdf)|runtime\/(?:compass\.css|(?:compass|demo|chunk(?:-[a-zA-Z0-9]+)?)\.js(?:\.LEGAL\.txt)?)|LICENSES\/(?:K-Plex|React|ReactDOM|Scheduler|Lucide|Source)\.txt)$/;
const hash = /^[a-f0-9]{64}$/;
const arrowHeads = ["none", "arrow", "triangle", "bar", "dot"] as const;
const release = /^(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

export type PublishedStyle = Readonly<{fill?: string; stroke?: string; color?: string; gate?: string; fontSize?: number; gateRadius?: number; icon?: number | null;
  maxLabelLength?: number; maxWidth?: number; strokeWidth?: number; sharp?: boolean}>;
export type PublishedLinkStyle = Readonly<{stroke?: string; width?: number; arrowStart?: boolean; arrowEnd?: boolean;
  labelColor?: string; labelSize?: number;
  startHead?: typeof arrowHeads[number]; endHead?: typeof arrowHeads[number]}>;
export type PublishedValue = string | boolean | number | readonly string[];
export type PublishedNode = Readonly<{
  id: string; title: string; kind: typeof kinds[number]; aliases?: readonly string[];
  properties?: Readonly<Record<string, PublishedValue>>; style?: PublishedStyle; asset?: string;
  url?: string; trailIcon?: number;
  roleStyles?: Readonly<{center?: PublishedStyle; sibling?: PublishedStyle; inferred?: PublishedStyle}>;
}>;
export type PublishedRelation = Readonly<{
  source: string; target: string; role: RelationshipRole; relationType: RelationType; direction: LinkDirection | null; definition?: string; style?: PublishedLinkStyle;
}>;
export type PublicationAppearance = Readonly<{
  maximum?: number; flip?: boolean; showCrossLinks?: boolean; geometry?: Partial<ClassicGeometryPreferences>;
  typography?: {baseFontSize?: number; wrapNodeLabels?: boolean; propertyFontSize?: number};
}>;
export type PublicationResource = Readonly<{path: string; bytes: number; sha256: string}>;
/** A saved camera-independent card uses a public graph identity and center coordinates. */
export const PUBLICATION_MAX_CANVAS_TEXT_CHARS = 256 * 1024;
export type PublishedElasticTextFold = Readonly<{height: number; folded: boolean}>;
export type PublishedElasticCard = Readonly<{id: string; x: number; y: number}> & (
  Readonly<{node: string; html?: never; width?: number; height?: number; fold?: never}> |
  Readonly<{node?: never; html: string; width: number; height: number; fold?: PublishedElasticTextFold}>
);
export type PublishedElasticEdge = Readonly<{id: string; from: string; to: string; label?: string; fromEnd?: "none" | "arrow"; toEnd?: "none" | "arrow";
  fromSide?: PhysicalPort; toSide?: PhysicalPort;
  role?: RelationshipRole; style?: PublishedLinkStyle; crossLink?: boolean}>;
export type PublishedElasticCanvas = Readonly<{id: string; title: string; entry: string;
  cards: readonly PublishedElasticCard[]; edges: readonly PublishedElasticEdge[];
  connectFromGates?: boolean; curvedConnectors?: boolean; alwaysShowGates?: boolean}>;
/** An approved canvas occupies this slot among the reader's existing note and URL pins. */
export type PublishedCanvasPin = Readonly<{id: string; position: number}>;
export type PublicationManifest = Readonly<{
  version: 2; runtimeVersion: string; id: string; title: string; entry: string; nodes: readonly PublishedNode[];
  relations: readonly PublishedRelation[]; resources: readonly PublicationResource[]; appearance?: PublicationAppearance; fullText: boolean;
  colorMode?: "light" | "dark" | "both";
  canvasDefaults?: Readonly<Partial<PublicationCanvasSettings>>;
  pins?: readonly string[];
  canvasPins?: readonly PublishedCanvasPin[];
  icons?: readonly PublishedIcon[];
  canvases?: readonly PublishedElasticCanvas[];
}>;

/** Admit bounded absolute HTTP(S) destinations without user info or browser-dependent authority parsing. */
export function isPublicationWebUrl(value: unknown): value is string {
  return typeof value === "string" && value.length <= 2048 && !/[\s\\<>"\p{Cc}]/u.test(value)
    && /^https?:\/\/(?:[a-z0-9._-]+|\[[a-f0-9:.]+\])(?::\d{1,5})?(?:[/?#]|$)/i.test(value);
}

/** Public site IDs are canonical lowercase UUIDs, independent of private vault paths. */
export function isPublicationId(id: unknown): id is string {
  return typeof id === "string" && uuid.test(id);
}

/** Derive the one legal document resource for a navigation ID. */
export function publicationNotePath(id: string): string {
  if (!isPublicationId(id)) throw new Error("Invalid public note ID");
  return `notes/${id}.html`;
}

/** Allow only package-owned paths using an unambiguous ASCII spelling. */
export function isPublicationPath(path: unknown): path is string {
  return typeof path === "string" && path.length <= 180 && fileName.test(path);
}

/** Identify reviewed content used by both offline formats, excluding hosted runtime assets. */
export function isOfflineContentPath(path: string): boolean {
  return isPublicationPath(path) && (path.startsWith("notes/") || path.startsWith("assets/")
    || path === publicationSearchPath || path === publicationThemePath);
}

/** Map a manifest content path to its parser-only local-file byte transport. */
export function offlineResourcePath(path: string): string {
  if (!isOfflineContentPath(path)) throw new Error("Invalid offline publication resource");
  return `local/${path}.css`;
}

/** Allow only generated transport files in the local folder output, outside the hosted manifest. */
export function isOfflineResourcePath(path: unknown): path is string {
  return typeof path === "string" && path.startsWith("local/") && path.endsWith(".css")
    && isOfflineContentPath(path.slice("local/".length, -".css".length));
}

/** Narrow an untrusted JSON value to a record for the field-specific validators below. */
function record(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Invalid publication record");
  return raw as Record<string, unknown>;
}

/** Public copy is bounded separately from resource sizes and identifiers. */
function text(raw: unknown, maximum: number): raw is string {
  return typeof raw === "string" && raw.length <= maximum && raw.trim().length > 0 && !/\p{Cc}/u.test(raw);
}

/** Reject non-finite or out-of-range geometry before invoking shared layout. */
function numeric(raw: unknown, low: number, high: number): raw is number {
  return typeof raw === "number" && Number.isFinite(raw) && raw >= low && raw <= high;
}

/** Local canvas addresses are opaque to the publication and never resolve to a file path. */
function canvasItemId(raw: unknown): raw is string {
  return typeof raw === "string" && /^[a-z0-9_-]{1,128}$/i.test(raw);
}

/** Detach the approved layout and reject card or connector references outside its catalogue. */
function readPublishedCanvases(raw: unknown, nodes: ReadonlySet<string>): PublishedElasticCanvas[] {
  if (!Array.isArray(raw) || raw.length > PUBLICATION_MAX_CANVASES) throw new Error("Invalid publication canvases");
  const ids = new Set<string>();
  let totalCards = 0, totalEdges = 0, totalText = 0;
  return (raw as unknown[]).map(value => {
    const {id, title, entry, cards, edges, connectFromGates, curvedConnectors, alwaysShowGates} = record(value);
    if (!isPublicationId(id) || ids.has(id) || !text(title, 240) || !canvasItemId(entry)
      || !Array.isArray(cards) || !cards.length || cards.length > PUBLICATION_MAX_CANVAS_CARDS
      || !Array.isArray(edges) || edges.length > PUBLICATION_MAX_CANVAS_EDGES
      || [connectFromGates, curvedConnectors, alwaysShowGates].some(flag => flag !== undefined && typeof flag !== "boolean")) {
      throw new Error("Invalid publication canvas");
    }
    ids.add(id);
    totalCards += cards.length;
    totalEdges += edges.length;
    if (totalCards > PUBLICATION_MAX_CANVAS_CARDS * 4 || totalEdges > PUBLICATION_MAX_CANVAS_EDGES * 4) throw new Error("Publication canvas limit exceeded");
    const cardIds = new Set<string>();
    const publicCards = (cards as unknown[]).map((value): PublishedElasticCard => {
      const {id, node, html, x, y, width, height, fold} = record(value);
      if (!canvasItemId(id) || cardIds.has(id)
        || !numeric(x, -1_000_040_000, 1_000_040_000) || !numeric(y, -1_000_040_000, 1_000_040_000)
        || (width !== undefined && !numeric(width, 1 / 64, 65536)) || (height !== undefined && !numeric(height, 1 / 64, 65536))) {
        throw new Error("Invalid publication canvas card");
      }
      cardIds.add(id);
      if (typeof html === "string" && node === undefined && width !== undefined && height !== undefined) {
        totalText += html.length;
        if (html.length > PUBLICATION_MAX_CANVAS_TEXT_CHARS || totalText > PUBLICATION_MAX_CANVAS_TEXT_CHARS * 4)
          throw new Error("Publication canvas text limit exceeded");
        if (fold !== undefined) {
          const {height: foldedHeight, folded} = record(fold);
          if (!numeric(foldedHeight, 1 / 64, height) || typeof folded !== "boolean") {
            throw new Error("Invalid publication canvas text fold");
          }
          return {id, html, x, y, width, height, fold: {height: foldedHeight, folded}};
        }
        return {id, html, x, y, width, height};
      }
      if (html !== undefined || fold !== undefined || typeof node !== "string" || !nodes.has(node)) throw new Error("Invalid publication canvas card");
      return {id, node, x, y, ...(width === undefined ? {} : {width}), ...(height === undefined ? {} : {height})};
    });
    if (!cardIds.has(entry)) throw new Error("Missing publication canvas entry card");
    const edgeIds = new Set<string>();
    const publicEdges = (edges as unknown[]).map((value): PublishedElasticEdge => {
      const {id, from, to, label, fromEnd, toEnd, fromSide, toSide, style, crossLink, role: rawRole} = record(value);
      const role = publicationRoles.find(value => value === rawRole);
      const sides = ["top", "bottom", "left", "right"] as const;
      const sourceSide = sides.find(side => side === fromSide), targetSide = sides.find(side => side === toSide);
      if (!canvasItemId(id) || edgeIds.has(id) || typeof from !== "string" || !cardIds.has(from) || typeof to !== "string" || !cardIds.has(to)
        || (label !== undefined && !text(label, 192)) || (fromEnd !== undefined && fromEnd !== "none" && fromEnd !== "arrow")
        || (toEnd !== undefined && toEnd !== "none" && toEnd !== "arrow") || rawRole !== undefined && role === undefined
        || fromSide !== undefined && sourceSide === undefined || toSide !== undefined && targetSide === undefined
        || crossLink !== undefined && typeof crossLink !== "boolean") {
        throw new Error("Invalid publication canvas connector");
      }
      edgeIds.add(id);
      return {id, from, to, ...(label === undefined ? {} : {label}), ...(fromEnd === undefined ? {} : {fromEnd}), ...(toEnd === undefined ? {} : {toEnd}),
        ...(sourceSide === undefined ? {} : {fromSide: sourceSide}), ...(targetSide === undefined ? {} : {toSide: targetSide}),
        ...(role === undefined ? {} : {role}), ...(style === undefined ? {} : {style: linkStyle(style)}),
        ...(crossLink === undefined ? {} : {crossLink})};
    });
    return {id, title, entry, cards: publicCards, edges: publicEdges,
      ...(typeof connectFromGates === "boolean" ? {connectFromGates} : {}),
      ...(typeof curvedConnectors === "boolean" ? {curvedConnectors} : {}),
      ...(typeof alwaysShowGates === "boolean" ? {alwaysShowGates} : {})};
  });
}

/** Wire pins can only point to included canvases and own distinct slots in the combined strip. */
function readPublishedCanvasPins(raw: unknown, canvases: readonly PublishedElasticCanvas[], notePins: number): PublishedCanvasPin[] {
  if (!Array.isArray(raw) || raw.length > canvases.length) throw new Error("Invalid publication canvas pins");
  const allowed = new Set(canvases.map(canvas => canvas.id));
  const positions = new Set<number>();
  const last = notePins + raw.length - 1;
  return (raw as unknown[]).map(value => {
    const {id, position} = record(value);
    if (typeof id !== "string" || !allowed.delete(id) || !numeric(position, 0, last) || !Number.isInteger(position) || positions.has(position)) {
      throw new Error("Invalid publication canvas pin");
    }
    positions.add(position);
    return {id, position};
  });
}

/** Check an icon index against the validated catalogue. */
function iconIndex(raw: unknown, count: number): raw is number {
  return numeric(raw, 0, count - 1) && Number.isInteger(raw);
}

/** Resolve only hexadecimal colors, bounded typography and validated icon references. */
function style(raw: unknown, iconCount: number): PublishedStyle {
  const values = record(raw);
  const safe: Partial<Record<"fill" | "stroke" | "color" | "gate", string>> = {};
  for (const key of ["fill", "stroke", "color", "gate"] as const) {
    const value = values[key];
    if (value === undefined) continue;
    if (typeof value !== "string" || !/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(value)) throw new Error("Invalid publication color");
    safe[key] = value;
  }
  const {fontSize, gateRadius, icon, maxLabelLength, maxWidth, strokeWidth, sharp} = values;
  if (fontSize !== undefined && !numeric(fontSize, 6, 96)) throw new Error("Invalid publication font size");
  if (gateRadius !== undefined && !numeric(gateRadius, 0, 40)) throw new Error("Invalid publication gate radius");
  if (icon !== undefined && icon !== null && !iconIndex(icon, iconCount)) throw new Error("Invalid publication icon reference");
  if ((maxLabelLength !== undefined && !numeric(maxLabelLength, 0, 4096)) || (maxWidth !== undefined && !numeric(maxWidth, 0, 4096))
    || (strokeWidth !== undefined && !numeric(strokeWidth, 0, 40)) || (sharp !== undefined && typeof sharp !== "boolean")) {
    throw new Error("Invalid publication card geometry");
  }
  return {...safe, fontSize, gateRadius, ...(icon === undefined ? {} : {icon}),
    ...(maxLabelLength === undefined ? {} : {maxLabelLength}), ...(maxWidth === undefined ? {} : {maxWidth}),
    ...(strokeWidth === undefined ? {} : {strokeWidth}), ...(sharp === undefined ? {} : {sharp})};
}

/** Each supported card context receives the same independently validated paint fields. */
function roleStyles(raw: unknown, iconCount: number): PublishedNode["roleStyles"] {
  const {center, sibling, inferred} = record(raw);
  return {center: center === undefined ? undefined : style(center, iconCount), sibling: sibling === undefined ? undefined : style(sibling, iconCount),
    inferred: inferred === undefined ? undefined : style(inferred, iconCount)};
}

/** Admit a connector's bounded paint and explicit arrow overrides. */
function linkStyle(raw: unknown): PublishedLinkStyle {
  const {stroke, width, arrowStart, arrowEnd, startHead, endHead, labelColor, labelSize} = record(raw);
  if ((stroke !== undefined && (typeof stroke !== "string" || !/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(stroke)))
    || (width !== undefined && !numeric(width, 0.25, 20)) || (arrowStart !== undefined && typeof arrowStart !== "boolean")
    || (arrowEnd !== undefined && typeof arrowEnd !== "boolean")) throw new Error("Invalid publication link style");
  const start = arrowHeads.find(value => value === startHead), end = arrowHeads.find(value => value === endHead);
  if (startHead !== undefined && !start || endHead !== undefined && !end) throw new Error("Invalid publication arrow type");
  if ((labelColor !== undefined && (typeof labelColor !== "string" || !/^#[0-9a-f]{6}(?:[0-9a-f]{2})?$/i.test(labelColor)))
    || (labelSize !== undefined && !numeric(labelSize, 6, 96))) throw new Error("Invalid publication link label");
  return {stroke, width, arrowStart, arrowEnd, startHead: start, endHead: end, labelColor, labelSize};
}

/** Accept only bounded display preferences understood by the shared Compass layout. */
function appearance(raw: unknown): PublicationAppearance {
  const input = record(raw);
  const result: {maximum?: number; flip?: boolean; showCrossLinks?: boolean; geometry?: Partial<ClassicGeometryPreferences>; typography?: PublicationAppearance["typography"]} = {};
  if (input.maximum !== undefined) {
    if (!numeric(input.maximum, 1, 400) || !Number.isInteger(input.maximum)) throw new Error("Invalid publication scene limit");
    result.maximum = input.maximum;
  }
  if (input.flip !== undefined) {
    if (typeof input.flip !== "boolean") throw new Error("Invalid publication orientation");
    result.flip = input.flip;
  }
  if (input.showCrossLinks !== undefined) {
    if (typeof input.showCrossLinks !== "boolean") throw new Error("Invalid publication crosslinks preference");
    result.showCrossLinks = input.showCrossLinks;
  }
  if (input.geometry !== undefined) {
    const source = record(input.geometry);
    const geometry: {[K in keyof ClassicGeometryPreferences]?: ClassicGeometryPreferences[K]} = {};
    const sizes = ["compactingFactor", "horizontalCompactingFactor", "minLinkLength", "parentColumns", "childColumns", "siblingRelativeSize",
      "parentMaxHeight", "childMaxHeight", "friendMaxHeight", "siblingMaxHeight"] as const;
    for (const key of sizes) {
      const value = source[key];
      if (value === undefined) continue;
      if (!numeric(value, 0.1, 4000)) throw new Error("Invalid publication geometry");
      Object.assign(geometry, {[key]: value});
    }
    if (source.compactView !== undefined && typeof source.compactView !== "boolean") throw new Error("Invalid publication compact mode");
    if (source.lateralArrangement !== undefined && source.lateralArrangement !== "split" && source.lateralArrangement !== "left") throw new Error("Invalid publication side layout");
    result.geometry = {...geometry, ...(source.compactView === undefined ? {} : {compactView: source.compactView}),
      ...(source.lateralArrangement === undefined ? {} : {lateralArrangement: source.lateralArrangement})};
  }
  if (input.typography !== undefined) {
    const {baseFontSize, wrapNodeLabels, propertyFontSize} = record(input.typography);
    if ((baseFontSize !== undefined && !numeric(baseFontSize, 6, 48)) || (propertyFontSize !== undefined && !numeric(propertyFontSize, 6, 48))
      || (wrapNodeLabels !== undefined && typeof wrapNodeLabels !== "boolean")) throw new Error("Invalid publication typography");
    result.typography = {baseFontSize, wrapNodeLabels, propertyFontSize};
  }
  return result;
}

/** Validate author-approved scalar properties, constructing a safe own-property record. */
function properties(raw: unknown): Readonly<Record<string, PublishedValue>> {
  const input = Object.entries(record(raw));
  if (input.length > 64) throw new Error("Too many publication properties");
  const result = new Map<string, PublishedValue>();
  for (const [name, value] of input) {
    if (!text(name, 192) || ["__proto__", "constructor", "prototype"].includes(name)) throw new Error("Invalid publication property name");
    if (text(value, 1000) || typeof value === "boolean" || (typeof value === "number" && Number.isFinite(value))) result.set(name, value);
    else if (Array.isArray(value) && value.length <= 48 && value.every(item => text(item, 1000))) result.set(name, [...value] as string[]);
    else throw new Error("Invalid publication property value");
  }
  return Object.fromEntries(result);
}

/** Validate counts, cross-file ownership and exact directed relationship records before admission. */
export function readPublicationManifest(raw: unknown): PublicationManifest {
  const input = record(raw);
  if (input.version !== 2 || typeof input.runtimeVersion !== "string" || !release.test(input.runtimeVersion)) throw new Error("Unsupported publication version");
  const {colorMode} = input;
  if (colorMode !== undefined && colorMode !== "light" && colorMode !== "dark" && colorMode !== "both") throw new Error("Invalid publication color mode");
  if (!isPublicationId(input.id) || !isPublicationId(input.entry) || !text(input.title, 240) || typeof input.fullText !== "boolean"
    || !Array.isArray(input.nodes) || !input.nodes.length || input.nodes.length > PUBLICATION_MAX_NODES
    || !Array.isArray(input.relations) || input.relations.length > PUBLICATION_MAX_RELATIONS
    || !Array.isArray(input.resources) || input.resources.length > PUBLICATION_MAX_NODES * 4) throw new Error("Invalid publication manifest");
  let totalBytes = 0;
  const files = new Set<string>();
  const resources = (input.resources as unknown[]).map((rawFile): PublicationResource => {
    const {path, bytes, sha256} = record(rawFile);
    if (!isPublicationPath(path) || files.has(path) || !numeric(bytes, 0, 32 * 1024 * 1024) || !Number.isInteger(bytes)
      || typeof sha256 !== "string" || !hash.test(sha256)) throw new Error("Invalid publication resource");
    files.add(path);
    totalBytes += bytes;
    if (totalBytes > PUBLICATION_MAX_BYTES) throw new Error("Publication exceeds package limit");
    return {path, bytes, sha256};
  });
  let icons: PublishedIcon[] | undefined;
  if (input.icons !== undefined) {
    if (!Array.isArray(input.icons) || input.icons.length > PUBLICATION_MAX_ICONS) throw new Error("Invalid publication icons");
    icons = input.icons.map(rawIcon => {
      const icon = readPublicationIcon(rawIcon);
      if (!icon) throw new Error("Invalid publication icon");
      return icon;
    });
  }
  const iconCount = icons?.length ?? 0;
  const ids = new Set<string>();
  const ownedNotes = new Set<string>();
  const nodes = (input.nodes as unknown[]).map((rawNode): PublishedNode => {
    const row = record(rawNode);
    const {id, title, aliases, asset, url, trailIcon} = row;
    const kind = kinds.find(value => value === row.kind);
    if (!isPublicationId(id) || ids.has(id) || !text(title, 512) || !kind) throw new Error("Invalid publication node");
    ids.add(id);
    if (kind === "document" || kind === "drawing") {
      const note = publicationNotePath(id);
      if (!files.has(note)) throw new Error("Missing publication note resource");
      ownedNotes.add(note);
    }
    if (asset !== undefined && (typeof asset !== "string" || !asset.startsWith("assets/") || !files.has(asset))) throw new Error("Missing publication asset");
    if (url !== undefined && (kind !== "url" || !isPublicationWebUrl(url))) throw new Error("Invalid publication web link");
    if (trailIcon !== undefined && !iconIndex(trailIcon, iconCount)) throw new Error("Invalid publication trail icon");
    if (aliases !== undefined && (!Array.isArray(aliases) || aliases.length > 64 || !aliases.every(item => text(item, 512)))) throw new Error("Invalid publication aliases");
    return {id, title, kind, ...(aliases === undefined ? {} : {aliases: [...aliases] as string[]}),
      ...(asset === undefined ? {} : {asset}), ...(url === undefined ? {} : {url}), ...(trailIcon === undefined ? {} : {trailIcon}),
      ...(row.style === undefined ? {} : {style: style(row.style, iconCount)}),
      ...(row.roleStyles === undefined ? {} : {roleStyles: roleStyles(row.roleStyles, iconCount)}),
      ...(row.properties === undefined ? {} : {properties: properties(row.properties)})};
  });
  if (!ids.has(input.entry) || [...files].some(path => path.startsWith("notes/") && !ownedNotes.has(path))
    || input.fullText !== files.has(publicationSearchPath)) throw new Error("Invalid publication document catalogue");
  let pins: readonly string[] | undefined;
  if (input.pins !== undefined) {
    if (!Array.isArray(input.pins) || input.pins.length > ids.size) throw new Error("Invalid publication pins");
    const rawPins: readonly unknown[] = input.pins;
    if (new Set(rawPins).size !== rawPins.length || !rawPins.every((id): id is string => typeof id === "string" && ids.has(id))) {
      throw new Error("Invalid publication pins");
    }
    pins = rawPins.slice();
  }
  const edges = new Set<string>();
  const relations = (input.relations as unknown[]).map((rawEdge): PublishedRelation => {
    const {source, target, relationType, direction, definition, role: rawRole, style} = record(rawEdge);
    const role = publicationRoles.find(value => value === rawRole);
    if (typeof source !== "string" || typeof target !== "string" || source === target || !ids.has(source) || !ids.has(target) || !role
      || (relationType !== RelationType.DEFINED && relationType !== RelationType.INFERRED)
      || (direction !== null && direction !== LinkDirection.TO && direction !== LinkDirection.FROM && direction !== LinkDirection.BOTH)
      || (definition !== undefined && !text(definition, 192))) throw new Error("Invalid publication relationship");
    const key = `${source}/${target}/${role}`;
    if (edges.has(key)) throw new Error("Duplicate publication relationship");
    edges.add(key);
    return {source, target, role, relationType, direction, ...(definition === undefined ? {} : {definition}), ...(style === undefined ? {} : {style: linkStyle(style)})};
  });
  const canvasDefaults = readPublicationCanvasDefaults(input.canvasDefaults);
  const canvases = input.canvases === undefined ? undefined : readPublishedCanvases(input.canvases, ids);
  const canvasPins = input.canvasPins === undefined ? undefined : readPublishedCanvasPins(input.canvasPins, canvases ?? [], pins?.length ?? 0);
  if ((canvasDefaults?.canvas !== undefined || canvasDefaults?.view === "elastic") && !canvases?.some(canvas => canvas.id === canvasDefaults.canvas)) {
    throw new Error("Missing publication default canvas");
  }
  return {version: 2, runtimeVersion: input.runtimeVersion, id: input.id, title: input.title, entry: input.entry, fullText: input.fullText,
    nodes, relations, resources, ...(colorMode === undefined ? {} : {colorMode}), ...(pins === undefined ? {} : {pins}),
    ...(canvasPins?.length ? {canvasPins} : {}),
    ...(canvasDefaults && {canvasDefaults}),
    ...(canvases?.length ? {canvases} : {}),
    ...(icons === undefined ? {} : {icons}),
    ...(input.appearance === undefined ? {} : {appearance: appearance(input.appearance)})};
}
