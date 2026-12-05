/** Choose additional real connections across measured occurrences without changing primary topology. */
import type {Role} from "../../graph/relations";
import type {PhysicalPort, PlexOccurrence, ViewPoint} from "./contracts";

const inverse = {parent: "child", child: "parent", left: "right", right: "left", previous: "next", next: "previous", sibling: "sibling"} as const;

/** Match lateral roles to the one shared peer gate in layouts that declare it. */
export function crossLinkPort(ports: PlexOccurrence["ports"], peer: PhysicalPort | undefined, role: Role): PhysicalPort | undefined {
  const normalized = role === "previous" ? "left" : role === "next" ? "right" : role;
  if (peer && (normalized === "left" || normalized === "right")) return peer;
  return (Object.entries(ports ?? {}) as [PhysicalPort, string][]).find(([, value]) => value === normalized)?.[0];
}

function pair(a: string, b: string): string {
  return JSON.stringify(a < b ? [a, b] : [b, a]);
}

type Link<N> = {source: N; target: N; sourcePort: PhysicalPort; targetPort: PhysicalPort};

/** Pick the closest eligible occurrence pair once per canonical pair. Primary connections win. */
export function composeCrossLinks<N extends ViewPoint, R extends {role: Role}>(
  copies: ReadonlyMap<string, readonly N[]>,
  primary: Iterable<readonly [string, string]>,
  read: (source: N, within: Set<string>) => Iterable<R>,
  targetOf: (relation: R) => string,
  port: (node: N, role: Role) => PhysicalPort | undefined,
  append: (link: Link<N>, relation: R) => void,
): boolean {
  const within = new Set(copies.keys()), seen = new Set<string>();
  for (const [source, target] of primary) seen.add(pair(source, target));
  let work = 0, added = 0;
  for (const [source, sources] of copies) {
    if (++work > 16_384) return true;
    for (const relation of read(sources[0], within)) {
      if (++work > 16_384 || added >= 4096) return true;
      const target = targetOf(relation), targets = copies.get(target);
      if (!targets || target === source) continue;
      const key = pair(source, target);
      if (seen.has(key)) continue;
      let closest: Link<N> | undefined, minimum = Infinity;
      for (const a of sources) for (const b of targets) {
        if (++work > 16_384) return true;
        const sourcePort = port(a, relation.role), targetPort = port(b, inverse[relation.role]);
        if (!sourcePort || !targetPort) continue;
        const distance = (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
        if (distance < minimum) {
          closest = {source: a, target: b, sourcePort, targetPort};
          minimum = distance;
        }
      }
      if (closest) {seen.add(key); added++; append(closest, relation);}
    }
  }
  return false;
}
