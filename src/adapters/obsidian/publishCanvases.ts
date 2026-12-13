/** Capture saved Elastic Canvas geometry through the native codec without widening publication consent. */
import type {App, TFile} from "obsidian";
import type {PublicationDigest} from "../../application/publish/runtimePack";
import {
  isPublicationId, isPublicationWebUrl, PUBLICATION_MAX_BYTES, PUBLICATION_MAX_CANVAS_TEXT_CHARS,
  type PublishedElasticCanvas, type PublishedElasticCard, type PublishedElasticEdge, type PublishedRelation,
} from "../../core/plex/publication";
import {canvasTextCardSize, decodeElasticCanvas, ELASTIC_CANVAS_LIMITS, ElasticCanvasFormatError, type ElasticCanvasDecoded, type ElasticCanvasReference} from "../../core/plex/views/elastic/canvasCodec";
import {elasticSemanticEdgeId} from "../../core/plex/views/elastic/definition";
import {elasticTextCardSize} from "../../core/plex/views/elastic/document";
import {canonicalWebUrl} from "./urlIdentity";
import {createPublicationCanvasTextRenderer, type PublicationCanvasTextSource} from "./publishContent";

type CanvasIssue = "unavailable" | "empty" | "duplicate" | "limit";
type CanvasFinding = Readonly<{path: string} & ({issue: CanvasIssue} | {included: number; omitted: number})>;
type CanvasSource = Readonly<{file: TFile; path: string; mtime: number; size: number}>;
type CanvasReceipt = CanvasSource & Readonly<{hash: string}>;
type CanvasWork = Readonly<{signal: AbortSignal; current(): boolean}>;
type CanvasScope = Readonly<{
  publicationId: string;
  notes: ReadonlyMap<string, string>; web: ReadonlyMap<string, string>; relations: readonly PublishedRelation[];
  includeTextCards?: boolean;
  presentation?: Pick<PublishedElasticCanvas, "connectFromGates" | "curvedConnectors" | "alwaysShowGates">;
}>;
export type PublicationCanvasReview = Readonly<{
  canvases: readonly PublishedElasticCanvas[];
  textSources: readonly PublicationCanvasTextSource[];
  idsByPath: ReadonlyMap<string, string>;
  findings: readonly CanvasFinding[];
  textCardCount: number;
  isCurrent(): boolean;
  verify(work: CanvasWork): Promise<boolean>;
}>;

/** A UTF-8 source can use up to three bytes per UTF-16 code unit accepted by the codec. */
const maximumCanvasBytes = ELASTIC_CANVAS_LIMITS.characters * 3;

/** Use exact vault references and the original consent for each already published note or URL. */
function nodeFor(reference: ElasticCanvasReference, scope: CanvasScope): string | undefined {
  if (reference.kind === "file") return scope.notes.get(reference.path);
  if (reference.kind === "link") {
    const url = canonicalWebUrl(reference.url);
    if (isPublicationWebUrl(url)) return scope.web.get(url);
  }
  return undefined;
}

/** Observe exact native identity as well as a replacement under the same vault path. */
function sourceCurrent(app: App, source: CanvasSource): boolean {
  const {file, path, size, mtime} = source;
  return file.path === path && file.stat.size === size && file.stat.mtime === mtime && app.vault.getFileByPath(path) === file;
}

/** Roles keep a saved projected edge within the relationships approved by the note preview. */
function relationKey(from: string, to: string, role: string): string {
  return `${from}/${to}/${role}`;
}

/** Publish a new, opaque drawing of the visible subset rather than copying authoring metadata. */
function projectCanvas(saved: ElasticCanvasDecoded, id: string, title: string, scope: CanvasScope,
  relations: ReadonlyMap<string, PublishedRelation>, text: Pick<PublicationCanvasTextSource, "cardId" | "markdown">[],
  renderText?: (markdown: string) => string): PublishedElasticCanvas | undefined {
  const {cards, edges, attention, frontiers, suppressedEdges} = saved.document;
  const publishedCards: PublishedElasticCard[] = [], publishedEdges: PublishedElasticEdge[] = [];
  const cardIds = new Map<string, PublishedElasticCard>(), admitted = new Set<string>();
  for (const card of cards) {
    if (!card.visible) continue;
    const position = {id: `card-${publishedCards.length + 1}`, x: card.x, y: card.y};
    let published: PublishedElasticCard;
    if (renderText && card.reference.kind === "text") {
      const html = renderText(card.reference.text);
      if (html.length > PUBLICATION_MAX_CANVAS_TEXT_CHARS) throw new ElasticCanvasFormatError("limit");
      text.push({cardId: position.id, markdown: card.reference.text});
      const size = canvasTextCardSize(card);
      published = {...position, html, ...size, fold: {
        height: elasticTextCardSize({...size, markdown: "", folded: true}).height,
        folded: card.folded === true,
      }};
    } else {
      const node = nodeFor(card.reference, scope);
      if (!node || admitted.has(node)) continue;
      admitted.add(node);
      published = {...position, node};
    }
    publishedCards.push(published);
    cardIds.set(card.id, published);
  }
  const entry = (attention ? cardIds.get(attention) : undefined) ?? publishedCards[0];
  if (!entry) return;
  const visible = new Set<unknown>(Array.isArray(saved.root.edges) ? saved.root.edges : []);
  const suppressed = new Set(suppressedEdges);
  const support = new Set<string>();
  for (const frontier of frontiers) if (frontier.active) {
    for (const {role, children} of frontier.roles) for (const child of children) support.add(elasticSemanticEdgeId(frontier.id, child, role));
  }
  for (const edge of edges) {
    if (!visible.has(saved.edgeRecords.get(edge.id))) continue;
    const from = cardIds.get(edge.from), to = cardIds.get(edge.to);
    if (!from || !to || from === to) continue;
    const approved = edge.role && from.node && to.node && relations.get(relationKey(from.node, to.node, edge.role));
    if (edge.kind === "projected" && (!approved || suppressed.has(edge.id))) continue;
    const label = edge.kind === "local" ? edge.label : approved ? approved.definition : undefined;
    const semantic = edge.kind === "projected" && approved;
    publishedEdges.push({id: `edge-${publishedEdges.length + 1}`, from: from.id, to: to.id,
      ...(label?.trim() && label.length <= 192 && !/\p{Cc}/u.test(label) ? {label} : {}),
      ...(semantic ? {role: semantic.role, ...(semantic.style ? {style: semantic.style} : {}),
        ...(!support.has(elasticSemanticEdgeId(edge.from, edge.to, semantic.role)) ? {crossLink: true} : {})} : {}),
      ...(edge.kind === "local" && edge.fromSide ? {fromSide: edge.fromSide} : {}),
      ...(edge.kind === "local" && edge.toSide ? {toSide: edge.toSide} : {}),
      ...(edge.fromEnd ? {fromEnd: edge.fromEnd} : {}), ...(edge.toEnd ? {toEnd: edge.toEnd} : {})});
  }
  return {id, title, entry: entry.id, cards: publishedCards, edges: publishedEdges, ...scope.presentation};
}

/** Capture only explicitly selected saved files. Report empty or unavailable selections locally. */
export async function inspectPublicationCanvases(app: App, paths: readonly string[], scope: CanvasScope,
  work: CanvasWork, digest: PublicationDigest): Promise<PublicationCanvasReview | null> {
  const receipts: CanvasReceipt[] = [], canvases: PublishedElasticCanvas[] = [], findings: CanvasFinding[] = [];
  const textSources: PublicationCanvasTextSource[] = [];
  const idsByPath = new Map<string, string>();
  const admitted = new Set<string>(), encoder = new TextEncoder();
  // Use only supplied, approved relations and avoid copying the site's graph or acquiring sources.
  const relations = new Map<string, PublishedRelation>();
  for (const row of scope.relations) relations.set(relationKey(row.source, row.target, row.role), row);
  let total = 0, textCardCount = 0, totalText = 0;
  const renderText = scope.includeTextCards ? await createPublicationCanvasTextRenderer() : undefined;
  /** Observe both the review owner and the exact native revision after every awaited read. */
  const isCurrent = (): boolean => work.current() && !work.signal.aborted && receipts.every(source => sourceCurrent(app, source));
  for (const path of paths) {
    if (!isCurrent()) return null;
    const file = app.vault.getFileByPath(path);
    const title = file?.basename.trim();
    if (!file || file.path !== path || file.extension.toLowerCase() !== "canvas" || !title || title.length > 240 || /\p{Cc}/u.test(title)) {
      findings.push({path, issue: "unavailable"});
      continue;
    }
    const source = {file, path, mtime: file.stat.mtime, size: file.stat.size};
    total += source.size;
    if (source.size > maximumCanvasBytes || total > PUBLICATION_MAX_BYTES) {
      findings.push({path, issue: "limit"});
      if (total > PUBLICATION_MAX_BYTES) break;
      continue;
    }
    try {
      const bytes = await app.vault.read(file);
      if (!isCurrent() || !sourceCurrent(app, source)) return null;
      const saved = decodeElasticCanvas(bytes);
      // Native canvases have no document UUID. Give them a profile-scoped address without writing the vault file.
      const identity = saved.source === "elastic" ? saved.document.id : await digest(encoder.encode(`kplex-canvas/${scope.publicationId}/${path}`))
        .then(hash => `${hash.slice(0, 8)}-${hash.slice(8, 12)}-8${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`);
      if (!isCurrent() || !sourceCurrent(app, source)) return null;
      if (!isPublicationId(identity)) {
        findings.push({path, issue: "unavailable"});
        continue;
      }
      if (admitted.has(identity)) {
        findings.push({path, issue: "duplicate"});
        continue;
      }
      const textCards = saved.document.cards.filter(card => card.visible && card.reference.kind === "text").length;
      textCardCount += textCards;
      const text: Pick<PublicationCanvasTextSource, "cardId" | "markdown">[] = [];
      const canvas = projectCanvas(saved, identity, title, scope, relations, text, renderText);
      totalText += canvas?.cards.reduce((size, card) => size + (card.html?.length ?? 0), 0) ?? 0;
      if (totalText > PUBLICATION_MAX_CANVAS_TEXT_CHARS * 4) throw new ElasticCanvasFormatError("limit");
      const hash = await digest(encoder.encode(bytes));
      if (!isCurrent() || !sourceCurrent(app, source)) return null;
      receipts.push({...source, hash});
      if (!canvas) {
        // A text-only selection is intentionally omitted until its contents are approved.
        findings.push(textCards && !renderText ? {path, included: 0, omitted: saved.document.cards.length} : {path, issue: "empty"});
        continue;
      }
      admitted.add(canvas.id);
      canvases.push(canvas);
      for (const card of text) textSources.push({...card, file, canvasId: canvas.id});
      idsByPath.set(path, canvas.id);
      findings.push({path, included: canvas.cards.length, omitted: saved.document.cards.length - canvas.cards.length});
    } catch (error) {
      if (!isCurrent() || !sourceCurrent(app, source)) return null;
      findings.push({path, issue: error instanceof ElasticCanvasFormatError && error.code === "limit" ? "limit" : "unavailable"});
    }
  }
  return {canvases, textSources, idsByPath, findings, textCardCount, isCurrent,
    /** Recheck reviewed bytes at the output boundary, including saves with equal stamps. */
    async verify(owner) {
      for (const {file, hash} of receipts) {
        if (!isCurrent() || !owner.current() || owner.signal.aborted) return false;
        try {
          const bytes = await app.vault.read(file);
          if (bytes.length > ELASTIC_CANVAS_LIMITS.characters || await digest(encoder.encode(bytes)) !== hash) return false;
        } catch { return false; }
      }
      return isCurrent() && owner.current() && !owner.signal.aborted;
    }};
}

/** Replace preview prose only with markup produced by the same reviewed publication's asset capture. */
export function withPublishedCanvasText(canvases: readonly PublishedElasticCanvas[] | undefined,
  markup: ReadonlyMap<string, ReadonlyMap<string, string>>): readonly PublishedElasticCanvas[] | undefined {
  return canvases?.map(canvas => {
    const text = markup.get(canvas.id);
    return text ? {...canvas, cards: canvas.cards.map(card => card.html !== undefined
      ? {...card, html: text.get(card.id) ?? card.html} : card)} : canvas;
  });
}
