/** Detach an induced public graph from K-Plex's existing certified relation and style owners. */
import type {App, TFile} from "obsidian";
import {normalizeFieldName} from "../../core/contracts/fieldName";
import {ontologyConfiguration} from "../../core/contracts/ontologyConfiguration";
import {LinkDirection, RelationType} from "../../core/graph/relations";
import {isPublicationWebUrl, PUBLICATION_MAX_NODES, PUBLICATION_MAX_RELATIONS, type PublicationAppearance, type PublishedNode, type PublishedRelation, type PublishedStyle, type PublishedValue} from "../../core/plex/publication";
import {classicFlipped} from "../../core/plex/views/classic/configuration";
import {classicViewDefinition} from "../../core/plex/views/classic/definition";
import {readViewConfiguration} from "../../core/plex/views/configuration";
import type {GraphIndex} from "../../index/GraphIndex";
import {resolveLinkStyle, resolveNodeStyle} from "../../index/style";
import {captureSettingsPolicy} from "../../core/graph/settingsPolicy";
import {directionalRelationCaption, hasDirectionalCaption, relationLabel} from "../../core/plex/directionalRelationCaption";
import type {KplexSettings} from "../../settings";
import type {GraphPage, Neighbour, NodeStyle} from "../../types";
import {searchResultIconName} from "../../ui/features/searchResultPresentation";
import {graphNodeKindFromLegacy} from "./graphContracts";
import type {NativePublishSelection} from "./publishSelection";
import {publicationColors} from "./publishTheme";
import {publicationIcons} from "./publishIcons";
import {webUrlOrigin} from "./urlIdentity";

export type PublishGraphProgress = Readonly<{phase: "vault" | "web-links"}>
  | Readonly<{phase: "notes"; done: number; total: number; waiting: boolean}>;

type GraphPorts = Readonly<{
  app: App; index: GraphIndex; settings: () => KplexSettings; revision: () => number;
  owner: Window; document: Document; scope: NativePublishSelection; signal: AbortSignal; allowPreparation: boolean;
  presentationSettings?: () => KplexSettings;
  onProgress: (progress: PublishGraphProgress) => void;
}>;

export class PublishGraphError extends Error {
  readonly reason: "stale" | "approval" | "incomplete" | "limit";

  /** Errors describe local graph state without exposing note or property paths. */
  constructor(reason: PublishGraphError["reason"]) {super(reason);this.reason = reason;}
}

/** Export approved scalar properties, resolving local references through native metadata. */
function approvedProperties(app: App, file: TFile, fields: readonly string[], identities: ReadonlyMap<string, string>): Record<string, PublishedValue> {
  const approved = new Set(fields.map(normalizeFieldName));
  const source = app.metadataCache.getFileCache(file)?.frontmatter ?? {};
  const rows = new Map<string, PublishedValue>();
  const safeText = (value: string): string | undefined => {
    const match = /^\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]$/.exec(value.trim());
    if (match) return identities.get(app.metadataCache.getFirstLinkpathDest(match[1], file.path)?.path ?? "");
    return value.length <= 1000 && value.trim() && !/[\\/]|\[\[|\p{Cc}/u.test(value) ? value : undefined;
  };
  for (const [name, value] of Object.entries(source)) {
    if (name === "position" || name.length > 192 || !approved.has(normalizeFieldName(name))) continue;
    if (typeof value === "number" && Number.isFinite(value) || typeof value === "boolean") rows.set(name, value);
    else if (typeof value === "string") {
      const scalar = safeText(value);
      if (scalar !== undefined) rows.set(name, scalar);
    } else if (Array.isArray(value) && value.length <= 48 && value.every(item => typeof item === "string")) {
      const values = value.flatMap(item => safeText(item) ?? []);
      if (values.length) rows.set(name, values);
    }
  }
  return Object.fromEntries(rows);
}

/** Only these bounded layout preferences cross the publishing boundary. */
function publicationAppearance(settings: KplexSettings): PublicationAppearance {
  const {compactingFactor, horizontalCompactingFactor, compactView, minLinkLength, parentColumns, childColumns, siblingRelativeSize, lateralArrangement,
    parentMaxHeight, childMaxHeight, friendMaxHeight, siblingMaxHeight, baseFontSize, wrapNodeLabels, propertyFontSize} = settings;
  return {maximum: Math.min(400, Math.max(1, Math.round(settings.maxItemCount))),
    flip: classicFlipped(readViewConfiguration(classicViewDefinition, settings.canvasViewSettings)), showCrossLinks: settings.showCrossLinks,
    geometry: {compactingFactor, horizontalCompactingFactor, compactView, minLinkLength, parentColumns, childColumns,
      siblingRelativeSize, lateralArrangement, parentMaxHeight, childMaxHeight, friendMaxHeight, siblingMaxHeight},
    typography: {baseFontSize, wrapNodeLabels, propertyFontSize}};
}

/** Project an effective native card style to bounded renderer fields and resolved colors. */
function cardStyle(style: NodeStyle, color: ReturnType<typeof publicationColors>, icon: ReturnType<typeof publicationIcons>["capture"]): PublishedStyle {
  const {fontSize, gateRadius, maxLabelLength, maxWidth, strokeWidth} = style;
  return {fill: color.resolve(style.backgroundColor), stroke: color.resolve(style.borderColor), color: color.resolve(style.textColor),
    gate: color.resolve(style.gateBackgroundColor), fontSize: fontSize !== undefined && fontSize >= 6 && fontSize <= 96 ? fontSize : undefined,
    gateRadius: gateRadius !== undefined && gateRadius >= 0 && gateRadius <= 40 ? gateRadius : undefined, icon: icon(style.icon),
    maxLabelLength: maxLabelLength !== undefined && maxLabelLength >= 0 && maxLabelLength <= 4096 ? maxLabelLength : undefined,
    maxWidth: maxWidth !== undefined && maxWidth >= 0 && maxWidth <= 4096 ? maxWidth : undefined,
    strokeWidth: strokeWidth !== undefined && strokeWidth >= 0 && strokeWidth <= 40 ? strokeWidth : undefined,
    sharp: style.strokeShaprness === "sharp" || undefined};
}

/** Give an authored web destination a profile-scoped, repeatable public UUID without writing source files. */
async function webLinkId(crypto: Crypto, profileId: string, url: string): Promise<string> {
  const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`kplex-url/${profileId}/${url}`)));
  digest[6] = (digest[6] & 15) | 128;
  digest[8] = (digest[8] & 63) | 128;
  const hex = Array.from(digest.subarray(0, 16), byte => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** Release the modal's wait on cancellation/deadline without interrupting other source consumers. */
async function awaitPublicationAuthority(index: GraphIndex, owner: Window, signal: AbortSignal, current: () => boolean, deadline: number): Promise<boolean> {
  let finish!: () => void;
  const cancelled = new Promise<false>(resolve => {finish = () => resolve(false);});
  const timer = owner.setTimeout(finish, Math.max(0, deadline - owner.performance.now()));
  signal.addEventListener("abort", finish, {once: true});
  try {return await Promise.race([index.preparePublicationAuthority(current), cancelled]);}
  finally {owner.clearTimeout(timer);signal.removeEventListener("abort", finish);}
}

/** Use the existing selected-scope demand owner in bounded batches only after explicit approval. */
export async function capturePublishGraph(ports: GraphPorts) {
  const {app, index, scope, signal, owner, document} = ports;
  const settings = ports.settings(), sourceRevision = ports.revision(), policy = JSON.stringify(captureSettingsPolicy(settings));
  const presentation = ports.presentationSettings?.() ?? settings;
  const color = publicationColors(document, settings);
  const {icons, capture: icon} = publicationIcons();
  const {profile, identities: approvedIdentities} = scope.selection;
  const display = {renderAlias: true, nameFields: settings.nameFields};
  const pairs = ontologyConfiguration(settings).pairs;
  const identities = new Map(approvedIdentities.map(row => [row.path, row.id]));
  const targets = new Set(identities.keys());
  const nodes: PublishedNode[] = [], relations: PublishedRelation[] = [];
  const webPages = new Map<string, {page: GraphPage; id: string}>();
  const usedIds = new Set(identities.values());
  const isCurrent = (): boolean => !signal.aborted && scope.isCurrent() && ports.revision() === sourceRevision
    && JSON.stringify(captureSettingsPolicy(ports.settings())) === policy;
  const checked = (): void => {
    signal.throwIfAborted();
    if (!isCurrent()) throw new PublishGraphError("stale");
  };
  /** Apply the same node type and role choices to notes, web links, pins and history. */
  const stylesFor = (page: GraphPage) => {
    const style = cardStyle(resolveNodeStyle(page, null, "child", presentation), color, icon);
    const trailIcon = style.icon == null
      ? icon(searchResultIconName({kind: graphNodeKindFromLegacy(page), file: page.file})) ?? undefined : undefined;
    return {style, trailIcon, roleStyles: {
      center: cardStyle(resolveNodeStyle(page, null, "center", presentation), color, icon),
      sibling: cardStyle(resolveNodeStyle(page, null, "sibling", presentation), color, icon),
      inferred: cardStyle(resolveNodeStyle(page, {page, role: "child", relationType: RelationType.INFERRED, linkDirection: null}, "child", presentation), color, icon),
    }};
  };
  /** Admit only opted-in web destinations attached to the reviewed Markdown selection. */
  const admitWeb = (page: GraphPage): boolean => profile.includeWebLinks && !page.transient && isPublicationWebUrl(page.url);
  /** Resolve a URL once, then carry its original label and use its public UUID on the canvas. */
  async function captureWeb(page: GraphPage): Promise<string | undefined> {
    const prior = webPages.get(page.path);
    if (prior) return prior.id;
    const raw = page.url;
    if (!admitWeb(page) || !raw) return;
    let url: URL;
    try {url = new URL(raw);} catch {return;}
    if (!isPublicationWebUrl(url.href)) return;
    if (identities.size + webPages.size >= PUBLICATION_MAX_NODES) throw new PublishGraphError("limit");
    const id = await webLinkId(owner.crypto, profile.id, page.path);
    checked();
    if (usedIds.has(id)) throw new PublishGraphError("incomplete");
    const title = page.name.trim() && page.name.length <= 512 && !/\p{Cc}/u.test(page.name) ? page.name : url.hostname;
    usedIds.add(id);
    webPages.set(page.path, {page, id});
    nodes.push({id, title, kind: "url", url: url.href, ...stylesFor(page)});
    return id;
  }
  /** Preserve native role, direction and connector presentation for each admitted directed edge. */
  function appendRelation(page: GraphPage, source: string, row: Neighbour, target: string): void {
    if (row.role === "sibling") return;
    const link = resolveLinkStyle(row, settings, page);
    const reverse = row.linkDirection === (settings.inverseArrowDirection ? LinkDirection.TO : LinkDirection.FROM);
    // Older styles store an explicit no-arrowhead override as null. A missing value still allows the reader's direction fallback.
    const startHead = link.startArrowHead === null ? "none" : link.startArrowHead;
    const endHead = link.endArrowHead === null ? "none" : link.endArrowHead;
    // Visible ontology captions and the public-property allowlist are independent.
    const definition = row.typeDefinition;
    const caption = link.showLabel && hasDirectionalCaption(definition, pairs)
      ? directionalRelationCaption(definition, pairs, page.path, row.page.path, index.explainRelationship(page.path, row.page.path)?.decisions)
      : definition;
    const label = link.showLabel ? relationLabel(caption, row.relationType === RelationType.DEFINED) : null;
    const publicLabel = label && label.length <= 192 && !/\p{Cc}/u.test(label) ? label : undefined;
    relations.push({source, target, role: row.role, relationType: row.relationType, direction: row.linkDirection, definition: publicLabel,
      style: {stroke: color.resolve(link.strokeColor), width: link.strokeWidth,
        labelColor: publicLabel ? color.resolve(link.textColor) : undefined,
        labelSize: publicLabel && link.fontSize !== undefined && link.fontSize >= 6 && link.fontSize <= 96 ? link.fontSize : undefined,
        startHead: reverse ? endHead : startHead, endHead: reverse ? startHead : endHead}});
    if (relations.length > PUBLICATION_MAX_RELATIONS) throw new PublishGraphError("limit");
  }
  const complete = (file: TFile): boolean => index.viewScopeCoverage(file.path).complete;
  const deadline = owner.performance.now() + 120_000;
  checked();
  if (scope.files.some(file => !complete(file))) {
    if (!ports.allowPreparation) throw new PublishGraphError("approval");
    ports.onProgress({phase: "vault"});
    if (!await awaitPublicationAuthority(index, owner, signal, isCurrent, deadline)) {
      checked();
      throw new PublishGraphError("incomplete");
    }
    checked();
  }
  const total = scope.files.length;
  ports.onProgress({phase: "notes", done: 0, total, waiting: false});
  for (let offset = 0; offset < total; offset += 8) {
    checked();
    const batch = scope.files.slice(offset, offset + 8);
    const release = batch.filter(file => !complete(file)).map(file => index.acquireSemanticDemand(file.path, true));
    try {
      if (release.length) ports.onProgress({phase: "notes", done: offset, total, waiting: true});
      while (batch.some(file => !complete(file))) {
        if (owner.performance.now() >= deadline) throw new PublishGraphError("incomplete");
        if (batch.every(file => complete(file) || !index.viewScopeCoverage(file.path).pending) && !index.hasActiveSourcePreparation()) throw new PublishGraphError("incomplete");
        await new Promise<void>(done => owner.setTimeout(done, 35));
        checked();
      }
      if (release.length) ports.onProgress({phase: "notes", done: offset, total, waiting: false});
      for (const file of batch) {
        const source = identities.get(file.path), page = index.get(file.path);
        if (!source || !page || page.file !== file || !complete(file)) throw new PublishGraphError("incomplete");
        const cache = app.metadataCache.getFileCache(file);
        const aliases = profile.aliases ? page.aliases.filter(value =>
          typeof value === "string" && value.trim() && value.length <= 512 && !/[\\/]|\p{Cc}/u.test(value)).slice(0, 64) : undefined;
        const label = profile.aliases ? index.titleFor(page, display) : file.basename;
        const title = label.trim() && label.length <= 512 && !/\p{Cc}/u.test(label) ? label : file.basename;
        nodes.push({id: source, title, kind: cache?.frontmatter?.["excalidraw-plugin"] ? "drawing" : "document", aliases,
          properties: approvedProperties(app, file, profile.properties.filter(name => normalizeFieldName(name) !== normalizeFieldName(profile.uuidProperty)), identities),
          ...stylesFor(page)});
        for (const row of index.visibleRelationshipsWithin(page, targets, profile.includeWebLinks ? admitWeb : undefined)) {
          const target = identities.get(row.page.path) ?? webPages.get(row.page.path)?.id ?? await captureWeb(row.page);
          if (target) appendRelation(page, source, row, target);
        }
      }
    } finally { for (const dispose of release.reverse()) dispose(); }
    ports.onProgress({phase: "notes", done: offset + batch.length, total, waiting: false});
    // Settled global scans also yield so generation can be cancelled under large profiles.
    if (offset + batch.length < total) await new Promise<void>(done => owner.setTimeout(done, 0));
  }
  // Only an indexed parent of an admitted URL can add its site root. Never follow
  // unrelated outgoing links from that root into the exported graph.
  if (webPages.size) ports.onProgress({phase: "web-links"});
  let originSlice = owner.performance.now();
  for (const {page} of webPages.values()) {
    const origin = page.url && webUrlOrigin(page.url);
    if (!origin || origin === page.path || webPages.has(origin)) continue;
    const parent = index.visibleRelationshipsWithin(page, new Set([origin])).find(row => row.role === "parent")?.page;
    if (parent) await captureWeb(parent);
    if (owner.performance.now() - originSlice >= 8) {
      await new Promise<void>(done => owner.setTimeout(done, 0));
      checked();
      originSlice = owner.performance.now();
    }
  }
  // Include all existing directions among the selected notes, web links, and site roots.
  const publishedPaths = new Set([...targets, ...webPages.keys()]);
  let visitedUrls = 0;
  for (const {page, id} of webPages.values()) {
    for (const row of index.visibleRelationshipsWithin(page, publishedPaths)) {
      const target = identities.get(row.page.path) ?? webPages.get(row.page.path)?.id;
      if (target) appendRelation(page, id, row, target);
    }
    if (++visitedUrls % 8 === 0) {
      await new Promise<void>(done => owner.setTimeout(done, 0));
      checked();
    }
  }
  checked();
  // The graph still has a public note fallback when the initial view is a Canvas.
  const entry = /\.canvas$/i.test(profile.entryPath) ? approvedIdentities[0]?.id : identities.get(profile.entryPath);
  if (!entry) throw new PublishGraphError("incomplete");
  const webIds = new Map([...webPages].map(([path, row]) => [path, row.id]));
  return {id: profile.id, title: profile.title, entry, nodes, relations, icons, webIds, appearance: publicationAppearance(presentation), isCurrent,
    theme: profile.theme ? color.stylesheet() : undefined};
}
