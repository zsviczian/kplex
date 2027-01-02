/** Portable Elastic Canvas state, geometry and scene admission tests. No host acquisition,
 * native persistence, rendering, or frame timing is implied by these fixtures. */
import assert from "node:assert/strict";
import test from "node:test";
import {loadPortableModules} from "./support/portableTypeScript.mjs";

const {exports: elastic} = loadPortableModules([
  "src/core/plex/views/elastic/document.ts",
  "src/core/plex/views/elastic/definition.ts",
  "src/core/plex/views/elastic/spatial.ts",
  "src/ui/plexViews/elastic/frontier.ts",
]);

/** Use card IDs unrelated to their opaque canonical identities. */
function candidate(id) {
  return {id: "card-" + id, nodeId: "node-" + id};
}

/** Ordinary test graph construction enters through the same explicit seed as the native host. */
function seed(id) {
  return elastic.createElasticDocument({...candidate(id), position: {x: 0, y: 0}});
}

/** Commit one finite role page. Stored candidates retain their initial card IDs. */
function expand(document, author, ids, role = "child", complete = true, measurements) {
  return elastic.expandElasticFrontier(document, candidate(author).id,
    [{role, candidates: ids.map(candidate), cursor: ids.length, complete}], measurements);
}

/** Grant only current canonical cache reads, with no simulation or source acquisition. */
function cache(rows = []) {
  const sources = new Map(), reads = {nodes: 0, roles: 0, pairs: 0};
  for (const [source, role, target, definition] of rows) {
    const key = source + ":" + role, existing = sources.get(key) ?? [];
    existing.push({node: {id: candidate(target).nodeId}, role, definition, direction: 1, relationType: 1});
    sources.set(key, existing);
  }
  return {
    reads,
    reader: {
      coverage: "cached",
      /** Simulate a current read frame. */ isCurrent: () => true,
      /** Bounded public node lookups return small immutable facts. */ node: id => {reads.nodes++; return {id};},
      /** Traverse only bounded cache prefixes. */ relations: (id, role, maximum) => {
        reads.roles++;
        const items = sources.get(id + ":" + role) ?? [];
        return {items: items.slice(0, maximum), truncated: items.length > maximum, coverage: "cached"};
      },
      /** Exact cached incidence remains separate from document support. */ relation: (id, target, role) => {
        reads.pairs++;
        const items = (sources.get(id + ":" + role) ?? []).filter(/** Preserve exact occurrence identity. */ item => item.node.id === target);
        return {items, coverage: "cached", truncated: false};
      },
    },
  };
}

test("diamond and cycle support preserve unique cards and independent movement ownership", () => {
  let document = expand(seed("A"), "A", ["B", "C"]);
  document = expand(document, "B", ["D"]);
  const initialD = document.members.get("card-D");
  document = expand(document, "C", ["D"]);
  document = expand(document, "D", ["A"]);
  assert.equal(document.members.size, 4);
  assert.equal(document.members.get("card-D"), initialD);
  assert.equal(initialD.parent, "card-B");
  assert.deepEqual([...elastic.elasticVisibleMembers(document)].sort(), ["card-A", "card-B", "card-C", "card-D"]);

  const foldedB = elastic.setElasticFrontierOpen(document, "card-B", false);
  assert(elastic.elasticVisibleMembers(foldedB).has("card-D"), "C's separate discovery supports D while B is folded");
  const foldedBoth = elastic.setElasticFrontierOpen(foldedB, "card-C", false);
  assert(!elastic.elasticVisibleMembers(foldedBoth).has("card-D"), "A cycle cannot keep itself visible");
  assert.equal(elastic.nearestElasticSurvivor(document, foldedBoth, "card-D").id, "card-B");
  const restored = elastic.revealElasticMember(foldedBoth, "card-D");
  assert(elastic.elasticVisibleMembers(restored).has("card-D"));
  assert.equal(restored.members.get("card-D"), initialD);
  assert.equal(restored.frontiers.get("card-B").active, true);
  assert.equal(restored.frontiers.get("card-C").active, false);
});

test("folded coordinates, independent seeds, explicit removal, and associations stay local", () => {
  let document = expand(seed("A"), "A", ["B"]);
  document = expand(document, "B", ["C"]);
  document = elastic.addElasticLocalEdge(document, {id: "association", from: "card-A", to: "card-C", label: "Draft link"});
  document = elastic.setElasticAnchor(document, "card-C", true);
  const closed = elastic.setElasticFrontierOpen(document, "card-A", false);
  assert.deepEqual([...elastic.elasticVisibleMembers(closed)], ["card-A", "card-C"]);
  assert.deepEqual([...closed.seeds], ["card-A"]);
  assert.equal(closed.localEdges.size, 1);

  const removed = elastic.removeElasticMember(document, "card-C");
  assert(removed.suppressed.has("node-C"));
  assert.equal(removed.localEdges.size, 0);
  assert.equal(document.localEdges.size, 1, "The preceding revision can be restored by Undo");
  const expanded = expand(removed, "B", ["C"]);
  assert(!expanded.members.has("card-C"));
  assert.deepEqual(elastic.elasticNeighbourCandidates(removed, removed.members.get("card-B"), "child",
    [{page: {path: "node-C"}}], () => true, 1, 1).pages, [], "Removing a card also excludes it from Add more neighbors");
  const added = elastic.addElasticSeed(expanded, candidate("C"), {x: 410, y: -25}, undefined, true);
  assert.equal(added.members.get("card-C").parent, undefined);
  assert.deepEqual(added.members.get("card-C").position, {x: 410, y: -25});
  assert(!added.suppressed.has("node-C"));
  assert(added.seeds.has("card-C"));
});

test("all semantic directions can discover members and measured clearance keeps existing cards unchanged", () => {
  const size = {width: 350, height: 170};
  const document = seed("A");
  const movements = {
    parent: [0, -1], child: [0, 1], left: [-1, 0], right: [1, 0], previous: [-1, -1], next: [1, 1],
  };
  for (const [role, [x, y]] of Object.entries(movements)) {
    const next = expand(document, "A", ["B", "C"], role, true, new Map([["card-A", size]]));
    const a = next.members.get("card-A"), b = next.members.get("card-B"), c = next.members.get("card-C");
    assert.equal(a, document.members.get("card-A"));
    assert.deepEqual([Math.sign(b.position.x), Math.sign(b.position.y)], [x, y]);
    assert.notDeepEqual(b.position, c.position, "New siblings use deterministic free positions");
    assert.equal(elastic.elasticRoleFrontier(next, "card-A", role).complete, true);
  }
  const doc = expand(document, "A", Array.from({length: 80}, (_, index) => "bulk-" + index));
  assert.equal(doc.members.size, elastic.ELASTIC_LIMITS.expansionBatch + 1);
  assert.equal(elastic.elasticRoleFrontier(doc, "card-A", "child").complete, false);
});

test("movement uses the requested connection depth, current visibility, and captured geometry", () => {
  let document = expand(seed("A"), "A", ["B", "X", "Y"]);
  document = expand(document, "B", ["C"]);
  document = expand(document, "C", ["D"]);
  document = elastic.addElasticLocalEdge(document, {id: "local", from: "card-X", to: "card-C"});
  const weights = plan => plan.map(({id, weight}) => [id, weight]);
  const connections = {
    projected: [{source: "card-B", target: "card-D"}],
    presents: path => path !== "node-Y",
  };
  assert.deepEqual(weights(elastic.planElasticMovement(document, "card-A", 0, 0.5, connections)), [["card-A", 1]]);
  assert.deepEqual(weights(elastic.planElasticMovement(document, "card-A", 1, 0.5, connections)),
    [["card-A", 1], ["card-B", 0.5], ["card-X", 0.5]]);
  assert.deepEqual(weights(elastic.planElasticMovement(document, "card-A", 2, 0.5, connections)),
    [["card-A", 1], ["card-B", 0.5], ["card-X", 0.5], ["card-C", 0.25], ["card-D", 0.25]]);
  assert(weights(elastic.planElasticMovement(document, "card-C", 1, 1)).some(([id]) => id === "card-X"), "Local links work in both directions");
  document = elastic.setElasticAnchor(document, "card-B", true);
  document = elastic.setElasticAnchor(document, "card-X", true);
  const selected = new Set(["card-A", "card-B", "card-C", "missing"]);
  const group = elastic.planElasticSelectionMovement(document, "card-A", selected);
  assert.deepEqual(weights(group), [["card-A", 1], ["card-C", 1]]);
  assert.deepEqual(elastic.planElasticSelectionMovement(document, "card-B", selected), []);
  const groupPositions = elastic.elasticMovementPositions(group, {x: 24, y: -16});
  for (const {id, position} of group) assert.deepEqual(groupPositions.get(id), {x: position.x + 24, y: position.y - 16});
  assert.deepEqual(elastic.planElasticMovement(document, "card-B", 2, 1), []);
  assert.deepEqual(weights(elastic.planElasticMovement(document, "card-A", 2, 1, connections)), [["card-A", 1]]);
  document = elastic.setElasticAnchor(document, "card-B", false);
  const plan = elastic.planElasticMovement(document, "card-A", 1, 0.5, connections);
  const firstFrame = elastic.elasticMovementPositions(plan, {x: 60, y: 10});
  const releaseFrame = elastic.elasticMovementPositions(plan, {x: 20, y: -4});
  const moved = elastic.moveElasticMembers(document, releaseFrame);
  assert.deepEqual(firstFrame.get("card-A"), {x: 60, y: 10});
  assert.deepEqual(moved.members.get("card-A").position, {x: 20, y: -4});
  const beforeB = document.members.get("card-B").position;
  assert.deepEqual(moved.members.get("card-B").position, {x: beforeB.x + 10, y: beforeB.y - 2});
  assert.equal(moved.members.get("card-C"), document.members.get("card-C"));
  assert.equal(moved.members.get("card-D"), document.members.get("card-D"));
  assert.equal(elastic.moveElasticMembers(moved, releaseFrame), moved);
});

test("projection keeps canonical and local authority separate while attention preserves coordinates", () => {
  let document = expand(seed("A"), "A", ["B"]);
  document = elastic.addElasticSeed(document, candidate("C"), {x: -620, y: 125}, undefined, true);
  document = elastic.addElasticLocalEdge(document, {id: "local", from: "card-B", to: "card-C", label: "Review"});
  const data = cache([["node-A", "child", "B", "Studies"], ["node-B", "parent", "A", "Studies"],
    ["node-A", "left", "B", "Consults"], ["node-B", "left", "A", "Consults"]]);
  const input = {attention: "node-A", read: data.reader, maximum: 2048, document: {document}};
  const first = elastic.projectElastic(input);
  const next = elastic.projectElastic({...input, attention: "node-B"});
  assert.equal(first.entry, "card-A");
  assert.equal(next.editor, "card-B");
  assert.deepEqual(new Map(first.occurrences.map(row => [row.id, row.position])),
    new Map(next.occurrences.map(row => [row.id, row.position])));
  assert.deepEqual(first.edges.map(edge => edge.id).sort(), next.edges.map(edge => edge.id).sort());
  assert.equal(first.edges.filter(edge => edge.kind === "semantic").length, 2);
  assert.deepEqual(first.edges.find(/** Inspect local paint data independently of canonical evidence. */ edge => edge.id === "local").local,
    {label: "Review", direction: undefined});
  assert(!("sourceNode" in first.edges.find(/** Local associations cannot authorize relationship mutation. */ edge => edge.id === "local")));
  const id = first.edges.find(/** Suppression represents a particular projection rather than all pair relationships. */ edge => edge.kind === "semantic").id;
  const suppressed = elastic.setElasticEdgeSuppressed(document, id, true);
  const after = elastic.projectElastic({...input, document: {document: suppressed}});
  assert(!after.edges.some(/** Suppression is document-local and cannot change the cache. */ edge => edge.id === id));
  const measured = first.occurrences.map(/** Layout uses the existing native editor envelope without a repack. */
    row => ({id: row.id, width: row.id === "card-A" ? 800 : 120, height: 120}));
  const layout = elastic.elasticViewDefinition.layout(first, measured);
  assert.deepEqual(layout.positions.get("card-A"), {x: 0, y: 0, width: 800, height: 120});
});

test("connector configuration remains independent of cross-link visibility and document topology", () => {
  let document = expand(seed("A"), "A", ["B"], "previous");
  document = elastic.addElasticSeed(document, candidate("C"), {x: 400, y: 120}, undefined, true);
  document = elastic.addElasticLocalEdge(document, {id: "local", from: "card-B", to: "card-C"});
  const data = cache([["node-A", "previous", "B", "Discovery"], ["node-B", "next", "A", "Discovery"],
    ["node-A", "child", "C", "Additional"]]);
  const input = {attention: "node-A", read: data.reader, maximum: 10, document: {document}};
  const full = elastic.projectElastic(input);
  const hidden = elastic.projectElastic({...input, document: {document, showCrossLinks: false}});
  const gates = elastic.projectElastic({...input, configuration: {status: "available", values: {connectFromGates: true}}});
  const curved = elastic.projectElastic({...input, configuration: {status: "available", values: {curvedConnectors: true}}});
  const discovery = projection => projection.edges.find(edge => edge.kind === "semantic" && edge.relation.definition === "Discovery");
  const extra = full.edges.find(edge => edge.kind === "semantic" && edge.relation.definition === "Additional");
  assert.equal(extra.crossLink, true);
  assert.equal(discovery(full).crossLink, undefined);
  assert.deepEqual(hidden.edges.map(edge => edge.id), ["local", discovery(full).id]);
  assert.deepEqual(hidden.occurrences, full.occurrences);
  assert.equal(gates.connectionPresentation, undefined);
  assert.equal(gates.connectorStyle, "straight");
  assert.deepEqual([discovery(gates).sourcePort, discovery(gates).targetPort], ["left", "right"]);
  assert.equal(curved.connectionPresentation, "node-centers");
  assert.equal(curved.connectorStyle, "bezier");
  assert.deepEqual(curved.edges, full.edges);
});

test("logical membership reaches 5,000 cards without widening shared scene or viewport bounds", () => {
  for (const count of [100, 500, 2000, 5000]) {
    const members = new Map(), frontiers = new Map();
    for (let index = 0; index < count; index++) {
      const row = {...candidate(index), position: {x: index * 190, y: 0}, parent: index ? "card-" + (index - 1) : undefined};
      members.set(row.id, row);
      if (index + 1 < count) frontiers.set(row.id, {active: true,
        roles: new Map([["child", {children: ["card-" + (index + 1)], cursor: 1, complete: true}]])});
    }
    const document = {...seed(0), members, frontiers};
    const data = cache();
    const maximum = elastic.ELASTIC_LIMITS.scene;
    const complete = elastic.projectElastic({attention: "node-0", read: data.reader, maximum, document: {document}});
    assert.equal(complete.occurrences.length, Math.min(maximum, count));
    assert(data.reads.roles <= 2400);
    assert(data.reads.pairs <= 2048);
    assert.equal(elastic.elasticVisibleMembers(document).size, count);
    assert.equal(elastic.planElasticMovement(document, "card-0", 2, 1).length, 3);
    const viewport = {x: (count - 5) * 190, y: -80, width: 500, height: 200};
    const frame = elastic.projectElastic({attention: "node-0", read: data.reader, maximum,
      document: {document, viewport, retained: ["card-1"]}});
    assert(frame.occurrences.length < 20);
    assert(frame.occurrences.some(/** Attention remains admitted away from the screen. */ row => row.id === "card-0"));
    assert(frame.occurrences.some(/** Explicit selection remains admitted away from the screen. */ row => row.id === "card-1"));
    assert(frame.occurrences.some(/** The far end of a deep exploration remains reachable. */ row => row.id === "card-" + (count - 5)));
    assert.equal(elastic.elasticVisibleMembers(document).size, count);
  }
});

test("frontier status distinguishes empty, partial, unavailable, and limited without changing membership", () => {
  const rolePages = elastic.ELASTIC_RELATION_ROLES.map(/** Verified empty cached public read for each role. */
    role => ({role, candidates: [], cursor: 0, complete: true}));
  const document = elastic.expandElasticFrontier(seed("A"), "card-A", rolePages);
  const input = {attention: "node-A", read: cache().reader, maximum: 2048};
  const empty = elastic.projectElastic({...input, document: {document}}).occurrences[0];
  assert.equal(empty.disclosure.canExpand, false);
  assert.equal(empty.disclosure.expanded, false);
  for (const status of ["loading", "unavailable", "partial", "limited"]) {
    const frontierStatus = new Map([["card-A", {status, canExpand: true, remaining: 12}]]);
    const result = elastic.projectElastic({...input, document: {document, frontierStatus}});
    assert.equal(result.occurrences.length, 1);
    assert.deepEqual(result.occurrences[0].disclosure, {expanded: true, canExpand: true, status, remaining: 12});
  }
});

test("visibility exposes an extra eligible neighbor before a completed cursor without moving saved cards", () => {
  const document = elastic.expandElasticFrontier(seed("A"), "card-A", elastic.ELASTIC_RELATION_ROLES.map(
    /** A search with folders hidden saw a note and exhausted all admitted visible role rows. */ role =>
      ({role, candidates: role === "child" ? [candidate("B")] : [], cursor: role === "child" ? 1 : 0, complete: true})));
  const before = document.members.get("card-B"), rows = [{page: {path: "node-folder", isFolder: true}}, {page: {path: "node-B"}}];
  /** Reuse one matching rule for conservative look-ahead and the separately accepted click. */
  const probe = (accepts, budget = rows.length) => elastic.elasticNeighbourCandidates(document, document.members.get("card-A"), "child", rows, accepts, 1, budget);
  const noFolders = probe(/** Simulate current node-category visibility. */ page => !page.isFolder);
  assert.deepEqual(noFolders, {pages: [], examined: 2, exhausted: true});
  const folders = probe(/** A newly enabled folder can sort before the saved completed cursor. */ () => true);
  assert.deepEqual(folders, {pages: [rows[0].page], examined: 1, exhausted: false});
  assert.deepEqual(probe(/** An exhausted budget proves nothing about additional candidates. */ () => true, 0), {pages: [], examined: 0, exhausted: false});

  const input = {attention: "node-A", read: cache().reader, maximum: 2048};
  const shown = elastic.projectElastic({...input, document: {document, hasMoreNeighbours: /** Only expanded cards ask for cache proof. */ id => {
    assert.equal(id, "card-A");
    return folders.pages.length > 0;
  }}});
  assert.equal(shown.occurrences.find(row => row.id === "card-A").disclosure.hasMore, true);
  const folded = elastic.projectElastic({...input, document: {document: elastic.setElasticFrontierOpen(document, "card-A", false),
    hasMoreNeighbours: () => { throw Error("Folded branches must not probe for more neighbors"); }}});
  const foldedControl = folded.occurrences.find(row => row.id === "card-A").disclosure;
  assert(foldedControl.canExpand);
  assert(!foldedControl.expanded && !foldedControl.hasMore);
  assert.equal(shown.occurrences.find(row => row.id === "card-B").position, before.position);
  assert(!shown.occurrences.some(row => row.id === "card-folder"), "Showing the affordance cannot populate the exploration");
  assert.equal(document.members.size, 2);

  const after = elastic.expandElasticFrontier(document, "card-A", [{role: "child", candidates: [candidate("folder")], cursor: 1, complete: false}]);
  assert.equal(after.members.size, 3);
  assert.equal(after.members.get("card-B"), before);
  assert.deepEqual(elastic.elasticRoleFrontier(after, "card-A", "child").children, ["card-B", "card-folder"]);
});

test("bounded dense crosslink reads reserve final identity validation for every admitted card", () => {
  const count = 2048, full = new Map(), frontiers = new Map();
  const ids = Array.from({length: count}, (unused, index) => "node-" + index);
  let cost = 0;
  for (let index = 0; index < count; index++) {
    const row = {...candidate(index), position: {x: index * 190, y: 0}, parent: index ? "card-" + (index - 1) : undefined};
    full.set(row.id, row);
    if (index + 1 < count) frontiers.set(row.id, {active: true,
      roles: new Map([["child", {children: ["card-" + (index + 1)], cursor: 1, complete: true}]])});
  }
  const document = {...seed(0), members: full, frontiers};
  const read = {
    coverage: "cached",
    /** The owning scene maintains its read budget separately from the semantic revision. */ isCurrent: () => true,
    /** Revalidation consumes an operation even when the admitted node DTO was cached. */ node: id => ++cost <= 16_384 ? {id} : null,
    /** Dense hit queries exercise the maximum possible intake per admitted role. */
    relations: (source, role, maximum) => {
      cost += maximum + 1;
      const items = ids.slice(0, maximum).map(/** Canonical mock relationship rows preserve the requested role. */
        id => ({node: {id}, relationType: 1, direction: 1, role}));
      return {items, coverage: "cached", truncated: true};
    },
    /** Exact cached row requires the source, target proof and admitted target lookup. */
    relation: (source, target, role) => {
      cost += 3;
      return {items: [{node: {id: target}, relationType: 1, direction: 1, role}], coverage: "cached", truncated: false};
    },
  };
  const projection = elastic.projectElastic({attention: "node-0", read, maximum: count, document: {document}});
  assert.equal(projection.occurrences.length, count);
  assert(projection.truncated);
  for (const {nodeId} of projection.occurrences) assert(read.node(nodeId), "Host layout can still validate every canonical note");
  assert(cost <= 16_384);
});
