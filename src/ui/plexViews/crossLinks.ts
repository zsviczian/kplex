/** Bounded cache-only connector composition for non-Classic views. Canonical incidence/style stays with GraphIndex; exact admitted occurrence geometry supplies physical ports. No acquisition, classification or relationship writing occurs here. */
import type {GraphPage, Neighbour, PositionedEdge, PositionedNode} from "../../types";
import type {KplexSettings} from "../../settings";
import {resolveLinkStyle} from "../../index/style";
import {occurrenceKey, semanticSceneEdge} from "./scene";
import {composeCrossLinks, crossLinkPort} from "../../core/plex/views/crossLinks";

/**
 * Add one closest compatible visible occurrence pair for each extra canonical relationship.
 * Primary semantic pairs win; ties follow admitted scene order, so a repeated note never gains
 * fabricated ancestry. Synthetic/transient endpoints and unsupported physical ports are excluded.
 * Hard work/edge caps return an honest limited flag; zero reads cannot assert semantic completeness.
 */
export function appendOccurrenceCrossLinks(nodes: readonly PositionedNode[], edges: PositionedEdge[],
  read: {get(path: string): GraphPage | undefined; visibleRelationshipsWithin(page: GraphPage, within: Set<string>): Neighbour[]},
  settings: KplexSettings): {limited: boolean} {
  const copies = new Map<string, PositionedNode[]>();
  for (const node of nodes) {
    if (!node.occurrenceId || node.page.transient || read.get(node.page.path) !== node.page || node.physicalPorts === undefined) continue;
    const rows = copies.get(node.page.path) ?? []; rows.push(node); copies.set(node.page.path, rows);
  }
  const primary = edges.flatMap(edge => semanticSceneEdge(edge) ? [[edge.sourcePath, edge.targetPath] as const] : []);
  const limited = composeCrossLinks(copies, primary,
    (source, within) => read.visibleRelationshipsWithin(source.page, within),
    relation => copies.get(relation.page.path)?.[0].page === relation.page ? relation.page.path : "",
    (node, role) => crossLinkPort(node.physicalPorts, node.peerPort?.side, role),
    ({source, target, sourcePort, targetPort}, relation) => {
      edges.push({id: JSON.stringify(["cross", occurrenceKey(source), occurrenceKey(target), relation.role]), kind: "semantic",
        sourcePath: source.page.path, targetPath: target.page.path, sourceOccurrence: occurrenceKey(source), targetOccurrence: occurrenceKey(target),
        sourcePort, targetPort, role: relation.role, relationType: relation.relationType,
        typeDefinition: relation.typeDefinition, direction: relation.linkDirection, style: resolveLinkStyle(relation, settings, source.page), isCrossLink: true});
    });
  return {limited};
}
