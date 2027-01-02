/** Canvas-local selections compile through the same node predicate as the quick lens. */
import {compileGraphPredicate, predicateAll, predicateAny, predicateCall, predicateLiteral, predicateNot, predicateProperty,
  type CompiledGraphPredicate, type GraphPredicateExpression} from "../core/plex/predicate";
import {RelationType} from "../core/graph/relations";
import {TAG_ROOT_PATH} from "../core/graph/tagPaths";
import {relationLabel} from "../core/plex/directionalRelationCaption";
import {normalizeFieldName} from "../core/contracts/fieldName";
import type {OntologyPair} from "../core/contracts/ontologyConfiguration";

export const AUTO_LENS_NODE_TYPES = [
  ["document", "filter.autoLensNotes"], ["attachment", "filter.autoLensAttachments"], ["unresolved", "filter.visibilityPlaceholders"],
] as const;

/** Null includes all values. An empty set includes none. */
export type AutoLensSelection = ReadonlySet<string> | null;
export type AutoLensState = Readonly<{tags: AutoLensSelection; kinds: AutoLensSelection; ontology: AutoLensSelection}>;
export const EMPTY_AUTO_LENS: AutoLensState = {tags: null, kinds: null, ontology: null};
export function isAutoLensActive(lens: AutoLensState): boolean {
  return lens.tags !== null || lens.kinds !== null || lens.ontology !== null;
}
export const AUTO_LENS_INFERRED = "inferred";
type LensRelation = Readonly<{relationType?: RelationType; typeDefinition?: string}>;
export type AutoLensCatalog = Readonly<{tags: readonly (readonly [string, string])[];
  ontology: readonly (readonly [string, string])[]}>;

/** Match resolved relationship definitions. A connector supporting several definitions survives
 * as long as it still has a selected definition. */
function ontologyChoices(relation: LensRelation, pairs?: ReadonlyMap<string, OntologyPair>): (readonly [string, string])[] {
  if (relation.relationType === RelationType.INFERRED) return [[AUTO_LENS_INFERRED, ""]];
  if (relation.relationType !== RelationType.DEFINED) return [];
  const names = relation.typeDefinition?.split(",").map(label => relationLabel(label, true)) ?? [];
  return names.flatMap<readonly [string, string]>(name => {
    if (!name) return [];
    const field = normalizeFieldName(name), pair = pairs?.get(field);
    if (!pair) return [[`ontology:${name.toLocaleLowerCase()}`, name]];
    const partner = normalizeFieldName(pair.partner);
    const keys = field < partner ? [field, partner] : [partner, field];
    const label = field < partner ? `${pair.field} / ${pair.partner}` : `${pair.partner} / ${pair.field}`;
    return [[`ontology-pair:${JSON.stringify(keys)}`, label]];
  });
}

export function matchesAutoLensOntology(selection: AutoLensSelection, relation: LensRelation, pairs?: ReadonlyMap<string, OntologyPair>): boolean {
  if (selection === null) return true;
  const choices = ontologyChoices(relation, pairs);
  return !choices.length || choices.some(([key]) => selection.has(key));
}

/** Only projected pages and represented relationships contribute choices. */
export function autoLensCatalog<Page extends Readonly<{path: string; tags: readonly string[]; isTag: boolean}>>(pages: Iterable<Page>,
  relations: Iterable<LensRelation>, pairs?: ReadonlyMap<string, OntologyPair>, readTags: (page: Page) => readonly string[] = page => page.tags): AutoLensCatalog {
  const tags = new Map<string, string>(), ontology = new Map<string, string>();
  const addTag = (raw: string): void => {
    const tag = raw.trim().replace(/^#/, "");
    if (tag) tags.set(tag.toLocaleLowerCase(), `#${tag}`);
  };
  for (const page of pages) {
    if (page.isTag && page.path !== TAG_ROOT_PATH) addTag(page.path.slice(4));
    for (const tag of readTags(page)) addTag(tag);
  }
  for (const relation of relations) for (const [key, name] of ontologyChoices(relation, pairs)) ontology.set(key, name);
  const compare = (a: readonly [string, string], b: readonly [string, string]) => a[1].localeCompare(b[1], undefined, {sensitivity: "base", numeric: true});
  return {tags: [...tags].sort(compare), ontology: [...ontology].sort(compare)};
}

export function compileAutoLens(quick: CompiledGraphPredicate | null, lens: AutoLensState): CompiledGraphPredicate | null {
  if (!lens.tags && !lens.kinds) return quick;
  const filters: GraphPredicateExpression[] = [];
  if (quick) filters.push(quick.expression);
  const kinds = predicateProperty("node", "kind");
  if (lens.kinds) {
    const managed = AUTO_LENS_NODE_TYPES.map(([kind]) => kind);
    filters.push(predicateAny(predicateNot(predicateCall("collection.contains", predicateLiteral(managed), kinds)),
      predicateCall("collection.contains", predicateLiteral([...lens.kinds]), kinds)));
  }
  if (lens.tags) {
    const path = predicateProperty("node", "path");
    const tag = predicateProperty("node", "tag"), tags = predicateProperty("node", "tags");
    filters.push(predicateAny(predicateCall("text.equals", kinds, predicateLiteral("container")),
      predicateCall("text.equals", path, predicateLiteral(TAG_ROOT_PATH)),
      predicateNot(predicateAny(predicateCall("value.exists", tag), predicateCall("value.exists", tags))),
      predicateCall("tags.hasAny", tag, predicateLiteral(lens.tags)),
      predicateCall("tags.hasAny", tags, predicateLiteral(lens.tags))));
  }
  return compileGraphPredicate(predicateAll(...filters));
}
