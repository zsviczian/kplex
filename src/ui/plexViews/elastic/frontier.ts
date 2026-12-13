/** Inspect admitted relationship rows without changing the saved cursor or requesting sources. */
import type {GraphPage, Neighbour} from "../../../types";
import {nodeId} from "../../../core/graph/model";
import {elasticMemberByNodeId, elasticRoleFrontier, type ElasticDocument, type ElasticMember, type ElasticRole}
  from "../../../core/plex/views/elastic/document";

type Candidates = Readonly<{pages: readonly GraphPage[]; examined: number; exhausted: boolean}>;

/** Skip exact discovery supports instead of slicing from a saved offset into a changing filtered
 * list. A probe and an accepted click use this same admission rule with separate budgets. */
export function elasticNeighbourCandidates(document: ElasticDocument, source: ElasticMember, role: ElasticRole,
  rows: readonly Neighbour[], accepts: (page: GraphPage) => boolean, maximum: number, budget: number): Candidates {
  const supported = new Set(elasticRoleFrontier(document, source.id, role).children);
  const pages: GraphPage[] = [];
  let examined = 0;
  for (const {page} of rows) {
    if (examined >= budget || pages.length >= maximum) break;
    examined++;
    const identity = nodeId(page.path);
    if (identity === source.nodeId || document.suppressed.has(identity)) continue;
    const member = elasticMemberByNodeId(document, identity);
    if (member && supported.has(member.id) || !accepts(page)) continue;
    pages.push(page);
  }
  return {pages, examined, exhausted: examined === rows.length};
}
