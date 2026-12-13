/**
 * Lossless JSON Canvas projection of Elastic documents. Standard visible fields
 * retain native authority. K-Plex owns the exploration fields in its namespace
 * and never treats an on-disk projected edge as permission to edit a note.
 */
import type {Role} from "../../../graph/relations";
import {
  closestCanvasSide, DEFAULT_ELASTIC_TEXT_SIZE, elasticCardCenter, nativeCanvasPlacement, tightenNativeTextLinks,
  type CanvasCenter, type CanvasPlacementInput, type CanvasRectangle, type CanvasSide,
} from "./canvasGeometry";

type JsonRecord = Record<string, unknown>;

export type ElasticCanvasReference =
  | {readonly kind: "file"; readonly path: string; readonly subpath?: string}
  | {readonly kind: "link"; readonly url: string}
  | {readonly kind: "folder" | "tag" | "placeholder" | "virtual"; readonly path: string; readonly label: string}
  | {readonly kind: "text"; readonly text: string}
  | {readonly kind: "group"; readonly label?: string}
  | {readonly kind: "unknown"; readonly type: string};

export interface ElasticCanvasCard {
  readonly id: string;
  readonly reference: ElasticCanvasReference;
  readonly x: number;
  readonly y: number;
  readonly width?: number;
  readonly height?: number;
  readonly nativeOffset?: CanvasCenter;
  readonly folded?: boolean;
  readonly parent?: string;
  readonly anchored?: boolean;
  readonly visible: boolean;
}

export type CanvasEdgeEnd = "none" | "arrow";

export interface ElasticCanvasEdge {
  readonly id: string;
  readonly from: string;
  readonly to: string;
  readonly kind: "local" | "projected";
  readonly label?: string;
  readonly color?: string;
  readonly fromEnd?: CanvasEdgeEnd;
  readonly toEnd?: CanvasEdgeEnd;
  readonly fromSide?: CanvasSide;
  readonly toSide?: CanvasSide;
  readonly role?: Role;
  readonly ontology?: string;
}

export interface ElasticCanvasFrontierRole {
  readonly role: Role;
  readonly children: readonly string[];
  readonly cursor?: number;
  readonly complete?: boolean;
}

export interface ElasticCanvasFrontier {
  readonly id: string;
  readonly active: boolean;
  readonly roles: readonly ElasticCanvasFrontierRole[];
}

export interface ElasticCanvasDocument {
  /** An ordinary native document has no K-Plex UUID until Save As adopts it. */
  readonly id: string;
  readonly scale?: number;
  readonly cards: readonly ElasticCanvasCard[];
  readonly edges: readonly ElasticCanvasEdge[];
  readonly seeds: readonly string[];
  readonly frontiers: readonly ElasticCanvasFrontier[];
  readonly suppressed: readonly ElasticCanvasReference[];
  readonly suppressedEdges: readonly string[];
  readonly attention?: string;
  readonly lens?: string;
}

export interface ElasticCanvasDecoded {
  readonly source: "elastic" | "native";
  readonly "document": ElasticCanvasDocument;
  readonly bytes: string;
  /** Detached standard records and unknown fields. Treat these base references as immutable. */
  readonly root: Readonly<JsonRecord>;
  readonly cardRecords: ReadonlyMap<string, Readonly<JsonRecord>>;
  readonly edgeRecords: ReadonlyMap<string, Readonly<JsonRecord>>;
}

export interface ElasticCanvasEncoding {
  readonly bytes: string;
  readonly adjustedCards: number;
  readonly overlappingCards: number;
}

export const ELASTIC_CANVAS_LIMITS = {
  cards: 8192,
  edges: 32768,
  characters: 24 * 1024 * 1024,
  values: 1_000_000,
  depth: 24,
  coordinate: 1_000_000_000,
  dimension: 65536,
  reference: 2048,
  support: 65536,
} as const;

const schemaVersion = 1;
const maximumIdentifier = 128;
const maximumReference = ELASTIC_CANVAS_LIMITS.reference;
const roles: readonly Role[] = ["parent", "child", "left", "right", "previous", "next", "sibling"];
const edgeEnds: readonly CanvasEdgeEnd[] = ["none", "arrow"];
const unsafeKeys = new Set(["__proto__", "prototype", "constructor"]);

/** A malformed or future document is refused before it can become a writable base. */
export class ElasticCanvasFormatError extends Error {
  /** Identify a codec rejection without exposing any document contents. */
  constructor(readonly code: "format" | "unsupported-version" | "limit" | "namespace") {
    super("Invalid Elastic Canvas document: " + code);
    this.name = "ElasticCanvasFormatError";
  }
}

/** Limit parsed payloads and forbid prototype-mutating keys at any level. */
function validateValues(value: unknown, remaining: {count: number}, depth = 0): void {
  if (--remaining.count < 0 || depth > ELASTIC_CANVAS_LIMITS.depth) throw new ElasticCanvasFormatError("limit");
  if (typeof value === "number" && !Number.isFinite(value)) throw new ElasticCanvasFormatError("format");
  if (Array.isArray(value)) {
    for (const child of value as readonly unknown[]) validateValues(child, remaining, depth + 1);
    return;
  }
  const object = record(value);
  if (!object) return;
  for (const [key, child] of Object.entries(object)) {
    if (unsafeKeys.has(key)) throw new ElasticCanvasFormatError("format");
    validateValues(child, remaining, depth + 1);
  }
}

/** Narrow a parsed JSON object without adapting it into application state. */
function record(value: unknown): JsonRecord | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as JsonRecord
    : undefined;
}

/** Required JSON rows must be objects. */
function requiredRecord(value: unknown): JsonRecord {
  const result = record(value);
  if (!result) throw new ElasticCanvasFormatError("format");
  return result;
}

/** Validate an optional standard array before admitting its records. */
function rows(value: unknown, limit: number): readonly unknown[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new ElasticCanvasFormatError("format");
  if (value.length > limit) throw new ElasticCanvasFormatError("limit");
  return value;
}

/** Standard and owned strings have field-specific maximum lengths. */
function stringValue(value: unknown, limit: number, allowEmpty = false): string {
  if (typeof value !== "string" || (!allowEmpty && !value.length)) throw new ElasticCanvasFormatError("format");
  if (value.length > limit) throw new ElasticCanvasFormatError("limit");
  return value;
}

/** Preserve absent optional fields as absent in native JSON. */
function optionalString(value: unknown, limit: number): string | undefined {
  return value === undefined ? undefined : stringValue(value, limit, true);
}

/** A node or edge ID is opaque, bounded, and exact. */
function identifier(value: unknown): string {
  return stringValue(value, maximumIdentifier);
}

/** Interpret a stored Elastic UUID independently of the Canvas name and path. */
function documentId(value: unknown): string {
  const id = identifier(value);
  if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/iu.test(id)) throw new ElasticCanvasFormatError("format");
  return id;
}

/** Native geometry uses finite, interoperable integers. */
function integer(value: unknown, min: number, max: number): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < min || value > max) {
    throw new ElasticCanvasFormatError("format");
  }
  return value;
}

/** Validate both native positions and native card dimensions. */
function rectangle(raw: Readonly<JsonRecord> | CanvasRectangle): CanvasRectangle {
  const {coordinate, dimension} = ELASTIC_CANVAS_LIMITS;
  return {
    x: integer(raw.x, -coordinate, coordinate),
    y: integer(raw.y, -coordinate, coordinate),
    width: integer(raw.width, 1, dimension),
    height: integer(raw.height, 1, dimension),
  };
}

/** Read one supported semantic role hint without granting write authority. */
function relationshipRole(value: unknown): Role {
  const role = roles.find(candidate => value === candidate);
  if (!role) throw new ElasticCanvasFormatError("format");
  return role;
}

/** Read a portable reference without trying to resolve the target in a vault. */
function reference(value: unknown): ElasticCanvasReference {
  const row = requiredRecord(value);
  switch (row.kind) {
    case "file": {
      const path = stringValue(row.path, maximumReference);
      const subpath = optionalString(row.subpath, maximumReference);
      if (subpath !== undefined && !subpath.startsWith("#")) throw new ElasticCanvasFormatError("format");
      return {kind: row.kind, path, subpath};
    }
    case "link":
      return {kind: row.kind, url: stringValue(row.url, maximumReference)};
    case "folder":
    case "tag":
    case "placeholder":
    case "virtual":
      return {kind: row.kind, path: stringValue(row.path, maximumReference), label: stringValue(row.label, maximumReference, true)};
    case "text":
      return {kind: row.kind, text: stringValue(row.text, ELASTIC_CANVAS_LIMITS.characters, true)};
    case "group":
      return {kind: row.kind, label: optionalString(row.label, maximumReference)};
    case "unknown":
      return {kind: row.kind, type: identifier(row.type)};
    default:
      throw new ElasticCanvasFormatError("format");
  }
}

/** Standard file, subpath, URL, label and text fields win over stored hints. */
function cardReference(raw: JsonRecord, metadata: JsonRecord | undefined): ElasticCanvasReference {
  switch (raw.type) {
    case "file":
      return reference({kind: "file", path: raw.file, subpath: raw.subpath});
    case "link":
      return reference({kind: "link", url: raw.url});
    case "text": {
      const text = stringValue(raw.text, ELASTIC_CANVAS_LIMITS.characters, true);
      if (metadata?.reference === undefined) return {kind: "text", text};
      const saved = reference(metadata.reference);
      if (saved.kind === "folder" || saved.kind === "tag" || saved.kind === "placeholder" || saved.kind === "virtual") {
        return {...saved, label: text};
      }
      return {kind: "text", text};
    }
    case "group":
      return reference({kind: "group", label: raw.label});
    default:
      return reference({kind: "unknown", type: raw.type});
  }
}

/** Admit one card with exact geometry and stable display identity. */
function readCard(raw: JsonRecord, scale: number, visible: boolean, owned: boolean): ElasticCanvasCard {
  const id = identifier(raw.id);
  const native = rectangle(raw);
  const metadata = owned ? record(raw.kplex) : undefined;
  const offset = metadata?.textLinkOffset === undefined ? undefined : requiredRecord(metadata.textLinkOffset);
  const offsetLimit = 2 * ELASTIC_CANVAS_LIMITS.coordinate + ELASTIC_CANVAS_LIMITS.dimension;
  const nativeOffset = offset && {x: integer(offset.x, -offsetLimit, offsetLimit), y: integer(offset.y, -offsetLimit, offsetLimit)};
  return {
    id,
    reference: cardReference(raw, metadata),
    ...elasticCardCenter(native, scale, nativeOffset),
    width: native.width,
    height: native.height,
    ...(nativeOffset ? {nativeOffset} : {}),
    parent: metadata?.parent === undefined ? undefined : identifier(metadata.parent),
    anchored: metadata?.anchored === true || undefined,
    ...(metadata?.folded === true && raw.type === "text" ? {folded: true} : {}),
    visible,
  };
}

/** Read native style hints while retaining unknown option values in the raw edge. */
function edgeEnd(value: unknown): CanvasEdgeEnd | undefined {
  return edgeEnds.find(end => end === value);
}

/** Retain only standard Canvas sides as physical gate hints. */
function edgeSide(value: unknown): CanvasSide | undefined {
  return value === "top" || value === "right" || value === "bottom" || value === "left" ? value : undefined;
}

/** A projected edge retains provenance as a hint only if both endpoints stayed exact. */
function readEdge(raw: JsonRecord, owned: boolean): ElasticCanvasEdge {
  const meta = owned ? record(raw.kplex) : undefined;
  const from = identifier(raw.fromNode);
  const to = identifier(raw.toNode);
  const projected = meta?.kind === "projected" && meta.from === from && meta.to === to;
  const fromSide = edgeSide(raw.fromSide), toSide = edgeSide(raw.toSide);
  return {
    id: identifier(raw.id), from, to, kind: projected ? "projected" : "local",
    label: optionalString(raw.label, ELASTIC_CANVAS_LIMITS.characters),
    color: optionalString(raw.color, maximumIdentifier),
    fromEnd: edgeEnd(raw.fromEnd),
    toEnd: edgeEnd(raw.toEnd),
    ...(fromSide ? {fromSide} : {}), ...(toSide ? {toSide} : {}),
    role: projected && meta.role !== undefined ? relationshipRole(meta.role) : undefined,
    ontology: projected ? optionalString(meta.ontology, maximumReference) : undefined,
  };
}

/** Native deletion can leave stale saved discovery metadata. Remove only dangling references. */
function readFrontiers(metadata: JsonRecord, cards: ReadonlyMap<string, ElasticCanvasCard>): ElasticCanvasFrontier[] {
  const result: ElasticCanvasFrontier[] = [];
  const seen = new Set<string>();
  let totalChildren = 0;
  for (const value of rows(metadata.frontiers, ELASTIC_CANVAS_LIMITS.cards)) {
    const row = requiredRecord(value);
    const id = identifier(row.id);
    if (!cards.has(id)) continue;
    if (seen.has(id)) throw new ElasticCanvasFormatError("format");
    seen.add(id);
    const frontiers: ElasticCanvasFrontierRole[] = [];
    const seenRoles = new Set<Role>();
    for (const item of rows(row.roles, roles.length)) {
      const branch = requiredRecord(item);
      const role = relationshipRole(branch.role);
      if (seenRoles.has(role)) throw new ElasticCanvasFormatError("format");
      seenRoles.add(role);
      const children = [...new Set(rows(branch.children, ELASTIC_CANVAS_LIMITS.cards).map(identifier))]
        .filter(child => cards.has(child));
      totalChildren += children.length;
      if (totalChildren > ELASTIC_CANVAS_LIMITS.support) throw new ElasticCanvasFormatError("limit");
      frontiers.push({
        role, children,
        cursor: branch.cursor === undefined ? undefined : integer(branch.cursor, 0, ELASTIC_CANVAS_LIMITS.support),
        complete: typeof branch.complete === "boolean" ? branch.complete : undefined,
      });
    }
    result.push({id, active: row.active === true, roles: frontiers});
  }
  return result;
}

/** Only an unrelated namespace value with colliding owned fields prevents adoption. */
function mergeNamespace(
  existing: unknown,
  write: JsonRecord,
  ownedKeys: readonly string[],
  allowExisting: boolean,
): JsonRecord | undefined {
  const previous = record(existing);
  if (existing !== undefined && !previous) throw new ElasticCanvasFormatError("namespace");
  if (!allowExisting && previous && ownedKeys.some(key => Object.prototype.hasOwnProperty.call(previous, key))) {
    throw new ElasticCanvasFormatError("namespace");
  }
  const merged: JsonRecord = {...previous};
  for (const key of ownedKeys) delete merged[key];
  for (const [key, value] of Object.entries(write)) {
    if (value !== undefined) merged[key] = value;
  }
  return Object.keys(merged).length ? merged : undefined;
}

/** Movement ownership is acyclic even when semantic and exploration support contain cycles. */
function verifyMovementParents(cards: ReadonlyMap<string, ElasticCanvasCard>): void {
  const validated = new Set<string>();
  for (const card of cards.values()) {
    if (validated.has(card.id)) continue;
    const visited = new Set<string>();
    let current: ElasticCanvasCard | undefined = card;
    while (current && !validated.has(current.id)) {
      if (visited.has(current.id)) throw new ElasticCanvasFormatError("format");
      visited.add(current.id);
      current = current.parent ? cards.get(current.parent) : undefined;
    }
    for (const id of visited) validated.add(id);
  }
}
/** Decode the persisted Canvas document and retain standard records for future guarded saves. */
export function decodeElasticCanvas(bytes: string): ElasticCanvasDecoded {
  if (bytes.length > ELASTIC_CANVAS_LIMITS.characters) throw new ElasticCanvasFormatError("limit");
  let value: unknown;
  try {
    value = JSON.parse(bytes.startsWith("\uFEFF") ? bytes.slice(1) : bytes);
  } catch {
    throw new ElasticCanvasFormatError("format");
  }
  validateValues(value, {count: ELASTIC_CANVAS_LIMITS.values});
  const root = requiredRecord(value);
  const metadata = record(root.kplex);
  const owned = metadata?.view === "elastic";
  if (owned && metadata.version !== schemaVersion) throw new ElasticCanvasFormatError("unsupported-version");
  const scale = owned ? integer(metadata.scale, 1, 64) : 1;
  const id = owned ? documentId(metadata.id) : "";
  const visible = rows(root.nodes, ELASTIC_CANVAS_LIMITS.cards);
  const hidden = owned ? rows(metadata.hiddenCards, ELASTIC_CANVAS_LIMITS.cards - visible.length) : [];
  const cardRecords = new Map<string, JsonRecord>();
  const cards = new Map<string, ElasticCanvasCard>();

  /** Store the standard row through native renames and all future saves. */
  function addCard(input: unknown, visible: boolean): void {
    const raw = requiredRecord(input);
    const card = readCard(raw, scale, visible, owned);
    if (cards.has(card.id)) throw new ElasticCanvasFormatError("format");
    cards.set(card.id, card);
    cardRecords.set(card.id, raw);
  }
  for (const raw of visible) addCard(raw, true);
  for (const raw of hidden) addCard(raw, false);
  verifyMovementParents(cards);

  const savedFrontiers = owned ? readFrontiers(metadata, cards) : [];
  const savedSeeds = new Set(owned ? rows(metadata.seeds, ELASTIC_CANVAS_LIMITS.cards).map(identifier) : []);
  const relatedChildren = new Map<string, string[]>();

  /** A hidden card can remain stored through movement ancestry or any discovered frontier. */
  function noteChild(source: string, child: string): void {
    const current = relatedChildren.get(source);
    if (current) current.push(child);
    else relatedChildren.set(source, [child]);
  }
  for (const card of cards.values()) {
    if (card.parent) noteChild(card.parent, card.id);
  }
  for (const frontier of savedFrontiers) {
    for (const role of frontier.roles) for (const child of role.children) noteChild(frontier.id, child);
  }

  // Native deletion retires a hidden branch only if no surviving movement,
  // discovery, anchor or independent seed still owns it.
  const surviving = new Set<string>();
  const pending: string[] = [];
  for (const card of cards.values()) {
    if (card.visible || card.anchored || savedSeeds.has(card.id)) {
      surviving.add(card.id);
      pending.push(card.id);
    }
  }
  for (let index = 0; index < pending.length; index++) {
    for (const child of relatedChildren.get(pending[index]) ?? []) {
      if (surviving.has(child)) continue;
      surviving.add(child);
      pending.push(child);
    }
  }
  for (const card of cards.values()) {
    if (!surviving.has(card.id)) {
      cards.delete(card.id);
      cardRecords.delete(card.id);
    } else if (card.parent && !surviving.has(card.parent)) {
      cards.set(card.id, {...card, parent: undefined});
    }
  }

  const frontiers = owned ? readFrontiers(metadata, cards) : [];
  const discovered = new Set<string>();
  for (const frontier of frontiers) {
    for (const role of frontier.roles) for (const child of role.children) discovered.add(child);
  }
  const seeds = new Set([...savedSeeds].filter(card => cards.has(card)));
  for (const card of cards.values()) {
    if ((card.visible || card.anchored) && !card.parent && !discovered.has(card.id)) seeds.add(card.id);
  }
  const visibleEdges = rows(root.edges, ELASTIC_CANVAS_LIMITS.edges);
  const hiddenEdges = owned ? rows(metadata.hiddenEdges, ELASTIC_CANVAS_LIMITS.edges - visibleEdges.length) : [];
  const edges = new Map<string, ElasticCanvasEdge>();
  const edgeRecords = new Map<string, JsonRecord>();

  /** Visible malformed endpoints fail closed; hidden stale references retire with their cards. */
  function addEdge(input: unknown, visible: boolean): void {
    const raw = requiredRecord(input);
    const edge = readEdge(raw, owned);
    const from = cards.get(edge.from);
    const to = cards.get(edge.to);
    if (!from || !to || (visible && (!from.visible || !to.visible))) {
      if (!visible) return;
      throw new ElasticCanvasFormatError("format");
    }
    if (edges.has(edge.id)) throw new ElasticCanvasFormatError("format");
    edges.set(edge.id, edge);
    edgeRecords.set(edge.id, raw);
  }
  for (const raw of visibleEdges) addEdge(raw, true);
  for (const raw of hiddenEdges) addEdge(raw, false);
  const suppressedEdges = new Set(owned ? rows(metadata.suppressedEdges, ELASTIC_CANVAS_LIMITS.edges).map(identifier) : []);
  if (owned) {
    for (const input of rows(metadata.projectedEdges, ELASTIC_CANVAS_LIMITS.edges)) {
      const marker = requiredRecord(input);
      const id = identifier(marker.id);
      const from = identifier(marker.from);
      const to = identifier(marker.to);
      const existing = edges.get(id);
      // A native in-place deletion or endpoint edit suppresses the old projection
      // only while both endpoints are still members of the exploration.
      if (cards.has(from) && cards.has(to) && (!existing || existing.kind !== "projected" || existing.from !== from || existing.to !== to)) {
        suppressedEdges.add(id);
      }
    }
  }
  const attention = owned && metadata.attention !== undefined ? identifier(metadata.attention) : undefined;
  return {
    source: owned ? "elastic" : "native",
    bytes, root, cardRecords, edgeRecords,
    document: {
      id, scale, cards: [...cards.values()], edges: [...edges.values()],
      frontiers, seeds: [...seeds],
      suppressed: owned ? rows(metadata.suppressed, ELASTIC_CANVAS_LIMITS.cards).map(reference) : [],
      suppressedEdges: [...suppressedEdges],
      attention: attention && cards.has(attention) ? attention : undefined,
      lens: owned ? optionalString(metadata.lens, maximumIdentifier) : undefined,
    },
  };
}

/** Use the native text dimensions for both the Elastic scene and publishing. */
export function canvasTextCardSize(card: Pick<ElasticCanvasCard, "width" | "height">): {width: number; height: number} {
  return {width: card.width ?? DEFAULT_ELASTIC_TEXT_SIZE.width, height: card.height ?? DEFAULT_ELASTIC_TEXT_SIZE.height};
}

/** Existing standard dimensions are preferred. New file cards leave room for their actual content. */
function cardSize(card: ElasticCanvasCard, previous: Readonly<JsonRecord> | undefined): {width: number; height: number} {
  const prior = previous ? rectangle(previous) : undefined;
  const ref = card.reference;
  const drawing = ref.kind === "file" && /[.]excalidraw(?:[.]md)?$/iu.test(ref.path);
  const standardLargeCard = ref.kind === "file" || ref.kind === "link" || ref.kind === "group";
  const defaults = ref.kind === "text" ? DEFAULT_ELASTIC_TEXT_SIZE
    : drawing ? {width: 500, height: 400} : standardLargeCard ? {width: 400, height: 300} : {width: 260, height: 100};
  return {
    width: integer(card.width ?? prior?.width ?? defaults.width, 1, ELASTIC_CANVAS_LIMITS.dimension),
    height: integer(card.height ?? prior?.height ?? defaults.height, 1, ELASTIC_CANVAS_LIMITS.dimension),
  };
}

const rootKeys = ["view", "version", "id", "scale", "seeds", "frontiers", "suppressed", "suppressedEdges",
  "attention", "lens", "hiddenCards", "hiddenEdges", "projectedEdges"];
const cardKeys = ["parent", "anchored", "reference", "folded", "textLinkOffset"];
const edgeKeys = ["kind", "from", "to", "role", "ontology"];

/** An optional owned standard field should not survive after its explicit removal. */
function optionalField(target: JsonRecord, key: string, value: unknown): void {
  if (value === undefined) delete target[key];
  else target[key] = value;
}

/** Map one card into JSON Canvas, carrying its original raw keys across saves. */
function writeCard(card: ElasticCanvasCard, geometry: CanvasRectangle, base: ElasticCanvasDecoded | undefined,
  nativeOffset: CanvasCenter | undefined): JsonRecord {
  const previous = base?.cardRecords.get(card.id);
  const row: JsonRecord = {...previous, id: card.id, ...geometry};
  const ref = reference(card.reference);
  let customReference: ElasticCanvasReference | undefined;
  switch (ref.kind) {
    case "file":
      row.type = "file";
      row.file = ref.path;
      optionalField(row, "subpath", ref.subpath);
      break;
    case "link":
      row.type = "link";
      row.url = ref.url;
      break;
    case "group":
      row.type = "group";
      optionalField(row, "label", ref.label);
      break;
    case "text":
      row.type = "text";
      row.text = ref.text;
      break;
    case "unknown":
      if (previous?.type !== ref.type) throw new ElasticCanvasFormatError("format");
      break;
    default:
      row.type = "text";
      row.text = ref.label;
      customReference = ref;
  }
  // Old known fields from a changed node type no longer define this card.
  if (previous?.type !== undefined && previous.type !== row.type) {
    if (previous.type === "file") {
      delete row.file;
      delete row.subpath;
    } else if (previous.type === "group") {
      delete row.label;
      delete row.background;
      delete row.backgroundStyle;
    } else if (previous.type === "text") delete row.text;
    else if (previous.type === "link") delete row.url;
  }
  optionalField(row, "kplex", mergeNamespace(previous?.kplex, {
    parent: card.parent, anchored: card.anchored || undefined, reference: customReference,
    folded: ref.kind === "text" && card.folded || undefined,
    textLinkOffset: nativeOffset,
  }, cardKeys, base?.source === "elastic"));
  return row;
}

/** Carry native endpoint styling and apply closest physical sides on new edges. */
function writeEdge(
  edge: ElasticCanvasEdge,
  geometries: ReadonlyMap<string, CanvasRectangle>,
  base: ElasticCanvasDecoded | undefined,
): JsonRecord {
  const from = geometries.get(edge.from);
  const to = geometries.get(edge.to);
  if (!from || !to) throw new ElasticCanvasFormatError("format");
  const previous = base?.edgeRecords.get(edge.id);
  const sameEndpoints = previous?.fromNode === edge.from && previous.toNode === edge.to;
  const row: JsonRecord = {...previous, id: edge.id, fromNode: edge.from, toNode: edge.to};
  if (!sameEndpoints) {
    row.fromSide = edge.fromSide ?? closestCanvasSide(from, to);
    row.toSide = edge.toSide ?? closestCanvasSide(to, from);
  } else {
    if (edge.fromSide) row.fromSide = edge.fromSide;
    if (edge.toSide) row.toSide = edge.toSide;
  }
  if (!sameEndpoints || edge.kind !== "projected") {
    optionalField(row, "label", edge.label ?? previous?.label);
    optionalField(row, "color", edge.color ?? previous?.color);
    optionalField(row, "fromEnd", edge.fromEnd ?? previous?.fromEnd);
    optionalField(row, "toEnd", edge.toEnd ?? previous?.toEnd);
  }
  optionalField(row, "kplex", mergeNamespace(previous?.kplex, edge.kind === "projected" ? {
    kind: "projected", from: edge.from, to: edge.to, role: edge.role, ontology: edge.ontology,
  } : {}, edgeKeys, base?.source === "elastic"));
  return row;
}

/** Compare JSON values without treating insertion order as a document edit. */
function sameJson(first: unknown, second: unknown): boolean {
  if (first === second) return true;
  if (Array.isArray(first) && Array.isArray(second)) {
    const a: readonly unknown[] = first;
    const b: readonly unknown[] = second;
    return a.length === b.length && a.every((value, index) => sameJson(value, b[index]));
  }
  const a = record(first);
  const b = record(second);
  if (!a || !b) return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length
    && keys.every(key => Object.prototype.hasOwnProperty.call(b, key) && sameJson(a[key], b[key]));
}

/** Only explicit normalization or a K-Plex-authored text placement can change a native text gap. */
function textLinkAnchors(doc: ElasticCanvasDocument, cards: ReadonlyMap<string, ElasticCanvasCard>,
  base: ElasticCanvasDecoded | undefined, all: boolean): ReadonlyMap<string, string> {
  const anchors = new Map<string, {id: string; distance: number}>();
  const previous = new Map(base?.document.cards.map(card => [card.id, card]));
  const priorEdges = new Map(base?.document.edges.map(edge => [edge.id, edge]));
  for (const edge of doc.edges) {
    if (edge.kind !== "local") continue;
    const from = cards.get(edge.from), to = cards.get(edge.to);
    if (!from?.visible || !to?.visible) continue;
    const [text, peer] = from.reference.kind === "text" ? [from, to] : [to, from];
    if (text.reference.kind !== "text" || text.anchored || peer.reference.kind !== "file" && peer.reference.kind !== "link") continue;
    const prior = previous.get(text.id), oldEdge = priorEdges.get(edge.id);
    const newLink = !text.nativeOffset && (oldEdge?.from !== edge.from || oldEdge?.to !== edge.to);
    const moved = prior && text.nativeOffset && prior.width === text.width && prior.height === text.height
      && (prior.x !== text.x || prior.y !== text.y);
    if (!all && prior && !newLink && !moved) continue;
    const distance = Math.hypot(text.x - peer.x, text.y - peer.y);
    const existing = anchors.get(text.id);
    if (!existing || distance < existing.distance || distance === existing.distance && peer.id < existing.id) {
      anchors.set(text.id, {id: peer.id, distance});
    }
  }
  return new Map([...anchors].map(([id, anchor]) => [id, anchor.id]));
}

/** Encode standard Canvas plus the exploration namespace, returning exact base bytes on a no-op. */
export function encodeElasticCanvasWithPlacement(
  canvasDoc: ElasticCanvasDocument,
  base?: ElasticCanvasDecoded,
  tightenTextLinks = false,
): ElasticCanvasEncoding {
  documentId(canvasDoc.id);
  if (!tightenTextLinks && base?.source === "elastic" && sameJson(canvasDoc, base.document)) {
    return {bytes: base.bytes, adjustedCards: 0, overlappingCards: 0};
  }
  const {cards, edges} = canvasDoc;
  if (cards.length > ELASTIC_CANVAS_LIMITS.cards || edges.length > ELASTIC_CANVAS_LIMITS.edges) {
    throw new ElasticCanvasFormatError("limit");
  }
  const unique = new Map<string, ElasticCanvasCard>();
  const nativeOffsets = new Map<string, CanvasCenter>();
  const placement: CanvasPlacementInput[] = [];
  for (const card of cards) {
    identifier(card.id);
    if (unique.has(card.id) || !Number.isFinite(card.x) || !Number.isFinite(card.y)) {
      throw new ElasticCanvasFormatError("format");
    }
    unique.set(card.id, card);
    if (card.nativeOffset) nativeOffsets.set(card.id, card.nativeOffset);
    placement.push({id: card.id, x: card.x, y: card.y, nativeOffset: card.nativeOffset, ...cardSize(card, base?.cardRecords.get(card.id))});
  }
  const storedScale = canvasDoc.scale ?? base?.document.scale;
  if (storedScale !== undefined) integer(storedScale, 1, 64);
  const visible = placement.filter(card => unique.get(card.id)?.visible);
  const first = nativeCanvasPlacement(visible, storedScale);
  if (first.scale > 1 && cards.some(card => card.visible && card.reference.kind === "text" && !card.anchored)) {
    const anchors = textLinkAnchors(canvasDoc, unique, base, tightenTextLinks);
    tightenNativeTextLinks(first.rectangles, anchors, nativeOffsets, first.scale, tightenTextLinks);
  }
  const hidden = nativeCanvasPlacement(placement.filter(card => !unique.get(card.id)?.visible), first.scale);
  const rectangles = new Map([...first.rectangles, ...hidden.rectangles]);
  const nodes: JsonRecord[] = [];
  const hiddenCards: JsonRecord[] = [];
  for (const card of cards) {
    const geometry = rectangles.get(card.id);
    if (!geometry) throw new ElasticCanvasFormatError("format");
    rectangle(geometry);
    (card.visible ? nodes : hiddenCards).push(writeCard(card, geometry, base, nativeOffsets.get(card.id)));
  }
  const nativeEdges: JsonRecord[] = [];
  const hiddenEdges: JsonRecord[] = [];
  const projectedEdges: JsonRecord[] = [];
  const edgeIds = new Set<string>();
  for (const edge of edges) {
    identifier(edge.id);
    if (edgeIds.has(edge.id)) throw new ElasticCanvasFormatError("format");
    edgeIds.add(edge.id);
    const shown = unique.get(edge.from)?.visible && unique.get(edge.to)?.visible;
    (shown ? nativeEdges : hiddenEdges).push(writeEdge(edge, rectangles, base));
    if (shown && edge.kind === "projected") projectedEdges.push({id: edge.id, from: edge.from, to: edge.to});
  }
  const root: JsonRecord = {
    ...base?.root,
    nodes,
    edges: nativeEdges,
  };
  root.kplex = mergeNamespace(base?.root.kplex, {
    view: "elastic", version: schemaVersion, id: canvasDoc.id, scale: first.scale,
    hiddenCards, hiddenEdges, projectedEdges,
    seeds: canvasDoc.seeds, frontiers: canvasDoc.frontiers, suppressed: canvasDoc.suppressed,
    suppressedEdges: canvasDoc.suppressedEdges, attention: canvasDoc.attention, lens: canvasDoc.lens,
  }, rootKeys, base?.source === "elastic");
  const bytes = JSON.stringify(root, undefined, "\t");
  if (bytes.length > ELASTIC_CANVAS_LIMITS.characters) throw new ElasticCanvasFormatError("limit");
  // Use the reader as the backstop for malformed/cyclic programmatic metadata
  // before writes. Comparing the decoded document also protects user payloads
  // whose optional keys were omitted by JSON.stringify.
  const generated = decodeElasticCanvas(bytes);
  const unchanged = base && sameJson(base.root, generated.root);
  return {
    bytes: unchanged ? base.bytes : bytes,
    adjustedCards: first.adjusted,
    overlappingCards: first.overlapping,
  };
}

/** Encode without placement diagnostics when the caller only needs a validated draft payload. */
export function encodeElasticCanvas(canvasDoc: ElasticCanvasDocument, base?: ElasticCanvasDecoded): string {
  return encodeElasticCanvasWithPlacement(canvasDoc, base).bytes;
}
