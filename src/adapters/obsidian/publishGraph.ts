/** Detach an induced public graph from K-Plex's existing certified relation and style owners. */
import type {App, TFile} from "obsidian";
import {normalizeFieldName} from "../../core/contracts/fieldName";
import {ontologyConfiguration} from "../../core/contracts/ontologyConfiguration";
import {LinkDirection, RelationType} from "../../core/graph/relations";
import {PUBLICATION_MAX_RELATIONS, type PublicationAppearance, type PublishedNode, type PublishedRelation, type PublishedStyle, type PublishedValue} from "../../core/plex/publication";
import {classicFlipped} from "../../core/plex/views/classic/configuration";
import {classicViewDefinition} from "../../core/plex/views/classic/definition";
import {readViewConfiguration} from "../../core/plex/views/configuration";
import type {GraphIndex} from "../../index/GraphIndex";
import {resolveLinkStyle, resolveNodeStyle} from "../../index/style";
import {captureSettingsPolicy} from "../../core/graph/settingsPolicy";
import {directionalRelationCaption, hasDirectionalCaption, relationLabel} from "../../core/plex/directionalRelationCaption";
import type {KplexSettings} from "../../settings";
import type {NodeStyle} from "../../types";
import type {NativePublishSelection} from "./publishSelection";
import {publicationColors} from "./publishTheme";
import {publicationIcons} from "./publishIcons";

type GraphPorts = Readonly<{
  app: App; index: GraphIndex; settings: () => KplexSettings; revision: () => number;
  owner: Window; document: Document; scope: NativePublishSelection; signal: AbortSignal; allowPreparation: boolean;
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
  const {fontSize, gateRadius} = style;
  return {fill: color.resolve(style.backgroundColor), stroke: color.resolve(style.borderColor), color: color.resolve(style.textColor),
    gate: color.resolve(style.gateBackgroundColor), fontSize: fontSize !== undefined && fontSize >= 6 && fontSize <= 96 ? fontSize : undefined,
    gateRadius: gateRadius !== undefined && gateRadius >= 0 && gateRadius <= 40 ? gateRadius : undefined, icon: icon(style.icon)};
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
  const color = publicationColors(document, settings);
  const {icons, capture: icon} = publicationIcons();
  const noteIcon = icon("file-text") ?? undefined;
  const {profile, identities: approvedIdentities} = scope.selection;
  const display = {renderAlias: true, nameFields: settings.nameFields};
  const pairs = ontologyConfiguration(settings).pairs;
  const identities = new Map(approvedIdentities.map(row => [row.path, row.id]));
  const targets = new Set(identities.keys());
  const nodes: PublishedNode[] = [], relations: PublishedRelation[] = [];
  const isCurrent = (): boolean => !signal.aborted && scope.isCurrent() && ports.revision() === sourceRevision
    && JSON.stringify(captureSettingsPolicy(ports.settings())) === policy;
  const checked = (): void => {
    signal.throwIfAborted();
    if (!isCurrent()) throw new PublishGraphError("stale");
  };
  const complete = (file: TFile): boolean => index.viewScopeCoverage(file.path).complete;
  const deadline = owner.performance.now() + 120_000;
  checked();
  if (scope.files.some(file => !complete(file))) {
    if (!ports.allowPreparation) throw new PublishGraphError("approval");
    if (!await awaitPublicationAuthority(index, owner, signal, isCurrent, deadline)) {
      checked();
      throw new PublishGraphError("incomplete");
    }
    checked();
  }
  for (let offset = 0; offset < scope.files.length; offset += 8) {
    checked();
    const batch = scope.files.slice(offset, offset + 8);
    const release = batch.filter(file => !complete(file)).map(file => index.acquireSemanticDemand(file.path, true));
    try {
      while (batch.some(file => !complete(file))) {
        if (owner.performance.now() >= deadline) throw new PublishGraphError("incomplete");
        if (batch.every(file => complete(file) || !index.viewScopeCoverage(file.path).pending) && !index.hasActiveSourcePreparation()) throw new PublishGraphError("incomplete");
        await new Promise<void>(done => owner.setTimeout(done, 35));
        checked();
      }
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
          style: cardStyle(resolveNodeStyle(page, null, "child", settings), color, icon), roleStyles: {
            center: cardStyle(resolveNodeStyle(page, null, "center", settings), color, icon),
            sibling: cardStyle(resolveNodeStyle(page, null, "sibling", settings), color, icon),
            inferred: cardStyle(resolveNodeStyle(page, {page, role: "child", relationType: RelationType.INFERRED, linkDirection: null}, "child", settings), color, icon),
          }});
        for (const row of index.visibleRelationshipsWithin(page, targets)) {
          if (row.role === "sibling") continue;
          const target = identities.get(row.page.path);
          if (!target) continue;
          const link = resolveLinkStyle(row, settings, page);
          const reverse = row.linkDirection === (settings.inverseArrowDirection ? LinkDirection.TO : LinkDirection.FROM);
          // A visible ontology caption is public graph presentation. Property values have their own allowlist.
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
              startHead: reverse ? link.endArrowHead : link.startArrowHead, endHead: reverse ? link.startArrowHead : link.endArrowHead}});
          if (relations.length > PUBLICATION_MAX_RELATIONS) throw new PublishGraphError("limit");
        }
      }
    } finally { for (const dispose of release.reverse()) dispose(); }
    // Settled global scans also yield so generation can be cancelled under large profiles.
    if (offset + batch.length < scope.files.length) await new Promise<void>(done => owner.setTimeout(done, 0));
  }
  checked();
  const entry = identities.get(profile.entryPath);
  if (!entry) throw new PublishGraphError("incomplete");
  return {id: profile.id, title: profile.title, entry, nodes, relations, icons, noteIcon, appearance: publicationAppearance(settings), isCurrent,
    theme: profile.theme ? color.stylesheet() : undefined};
}
