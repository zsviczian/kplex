/**
 * Detached presentation counts for an already resolved gate. Independent facets count each
 * connected target once, with provenance and classification supplied by the graph read owner.
 */
import {normalizeFieldName} from "../contracts/fieldName";
import type {EvidenceDecision, RelationEvidence} from "../graph/evidence";
import {LinkDirection, RelationType, type RelationshipRole} from "../graph/relations";

export type GateAnalyticsRole = "parent" | "child" | "left" | "right" | "peer";

export const GATE_ANALYTICS_ROLES: Readonly<Record<GateAnalyticsRole, readonly RelationshipRole[]>> = {
  parent: ["parent"],
  child: ["child"],
  left: ["previous", "left"],
  right: ["next", "right"],
  peer: ["previous", "left", "next", "right"],
};

export type GateAnalytics = Readonly<{
  inferred: number;
  outgoing: number;
  incoming: number;
  yaml: number;
  body: number;
  folder: number;
  tag: number;
  roles: Readonly<Partial<Record<RelationshipRole, number>>>;
  ontologies: readonly Readonly<{field: string; count: number}>[];
  partial: boolean;
}>;

/** Visible semantic rows for one target, before adding its physical provenance. */
export type GateAnalyticsRow = Readonly<{
  role: RelationshipRole;
  relationType: RelationType;
  linkDirection: LinkDirection | null;
}>;

/** The supplied stream represents each target exactly once, even if it occupies several roles. */
export type GateAnalyticsTarget = Readonly<{
  rows: readonly GateAnalyticsRow[];
  decisions: readonly EvidenceDecision[];
}>;

/** Existing host location evidence may identify both YAML and ordinary Markdown on the same pair. */
export type GateLinkLocations = Readonly<{yaml: boolean; body: boolean; complete: boolean}>;

/** Count independently overlapping facets without resolving, acquiring, or inventing evidence. */
export function summarizeGateAnalytics(
  targets: Iterable<GateAnalyticsTarget>,
  readLinkLocations: (evidence: RelationEvidence) => GateLinkLocations,
): GateAnalytics {
  const counts = {inferred: 0, outgoing: 0, incoming: 0, yaml: 0, body: 0, folder: 0, tag: 0};
  const roles: Partial<Record<RelationshipRole, number>> = {};
  const ontologyFields = new Map<string, {field: string; count: number}>();
  let partial = false;
  for (const {rows, decisions} of targets) {
    const targetRoles = new Set(rows.map(row => row.role));
    for (const role of targetRoles) roles[role] = (roles[role] ?? 0) + 1;
    if (rows.some(row => row.relationType === RelationType.INFERRED)) counts.inferred++;
    // FROM describes a link declared from the selected node. The arrow-display preference
    // can reverse its paint without changing which endpoint the graph considers outgoing.
    if (rows.some(row => row.linkDirection === LinkDirection.FROM || row.linkDirection === LinkDirection.BOTH)) counts.outgoing++;
    if (rows.some(row => row.linkDirection === LinkDirection.TO || row.linkDirection === LinkDirection.BOTH)) counts.incoming++;
    let active = false;
    const sources = new Set<"yaml" | "body" | "folder" | "tag">();
    const targetFields = new Set<string>();
    for (const decision of decisions) {
      const {evidence} = decision;
      if (!decision.active || evidence.role === "hidden") continue;
      active = true;
      switch (evidence.sourceKind) {
        case "frontmatter-ontology":
        case "date-property":
          sources.add("yaml");
          break;
        case "property-url":
          // Both unassigned YAML URLs and located inline-field URLs share this evidence kind.
          sources.add(typeof evidence.line === "number" ? "body" : "yaml");
          break;
        case "inline-ontology":
        case "body-url":
          sources.add("body");
          break;
        case "file-tree":
          sources.add("folder");
          break;
        case "tag-tree":
          sources.add("tag");
          break;
        case "obsidian-link":
        case "unresolved-link": {
          const location = readLinkLocations(evidence);
          if (location.yaml) sources.add("yaml");
          if (location.body) sources.add("body");
          if (!location.complete) partial = true;
          break;
        }
      }
      if (evidence.relationType !== RelationType.DEFINED || (evidence.sourceKind !== "frontmatter-ontology"
        && evidence.sourceKind !== "inline-ontology" && evidence.sourceKind !== "date-property")) continue;
      const field = (evidence.fieldName ?? evidence.definition)?.trim();
      if (!field) { partial = true; continue; }
      const normalized = normalizeFieldName(field);
      if (targetFields.has(normalized)) continue;
      targetFields.add(normalized);
      const tally = ontologyFields.get(normalized);
      if (tally) tally.count++;
      else ontologyFields.set(normalized, {field, count: 1});
    }
    if (!active && rows.length) partial = true;
    for (const source of sources) counts[source]++;
  }
  const ontologies = [...ontologyFields.values()].sort((a, b) => b.count - a.count || a.field.localeCompare(b.field));
  return {...counts, roles, ontologies, partial};
}
