/** Retarget tag-backed style definitions, properties and authored lens predicates. */
import {normalizeFieldName} from "../contracts/fieldName";
import {movedTagPath} from "../graph/tagPaths";
import {mergedNodePropertyRows, type NoteTypeProperties} from "./nodeProperties";
import type {AppearanceThemeLibrary} from "./appearanceThemes";
import type {GraphPredicateExpression, GraphPredicateValue} from "./predicate";
import {rewritePredicateStrings} from "./predicateParser";

type TagSettings<Style extends object, Lens extends {expression: string}> = {
  tagNodeStyles: Record<string, Style>;
  tagStyleList: string[];
  noteTypeProperties: NoteTypeProperties;
  graphLenses: Lens[];
  appearanceThemes?: AppearanceThemeLibrary;
};

/** Retain the destination's choices where both definitions configure the same property. */
function moveDefinitions<T>(source: Readonly<Record<string, T>>, move: (key: string) => string | null, merge: (incoming: T, existing: T) => T): Record<string, T> | undefined {
  const moves = Object.entries(source).flatMap(([key, value]) => {
    const next = move(key);
    return next && next !== key ? [{key, next, value}] : [];
  });
  if (!moves.length) return undefined;
  const result = {...source};
  for (const {key} of moves) delete result[key];
  const identities = new Map(Object.keys(result).map(key => [key.toLowerCase(), key]));
  for (const {next, value} of moves) {
    const identity = next.toLowerCase(), existing = identities.get(identity);
    const key = existing ?? next;
    Object.defineProperty(result, key, {value: existing ? merge(value, result[key]) : value, enumerable: true, writable: true, configurable: true});
    identities.set(identity, key);
  }
  return result;
}

/** Visit tag and selector literals without treating matching titles or unrelated properties as tags. */
function* tagLiterals(expression: GraphPredicateExpression, field: string, move: (tag: string) => string | null): IterableIterator<readonly [GraphPredicateValue, string]> {
  if (expression.kind === "not") {yield* tagLiterals(expression.expression, field, move);return;}
  if (expression.kind === "all" || expression.kind === "any") {
    for (const child of expression.expressions) yield* tagLiterals(child, field, move);
    return;
  }
  const tagLiteral = function* (selector: GraphPredicateValue | undefined, literal: GraphPredicateValue | undefined, tagCall = false): IterableIterator<readonly [GraphPredicateValue, string]> {
    if (selector?.kind !== "property" || literal?.kind !== "literal" || typeof literal.value !== "string") return;
    const {namespace, key} = selector;
    const isNoteType = namespace === "node" && key === "noteType"
      || (namespace === "note" || namespace === "this") && normalizeFieldName(key) === field;
    const isTags = (namespace === "file" || namespace === "node") && key === "tags";
    const isPath = key === "path" && (namespace === "node" || namespace === "this")
      || (namespace === "edge" || namespace === "evidence") && (key === "sourcePath" || key === "targetPath");
    const next = tagCall || isNoteType || isTags ? move(literal.value)
      : isPath && literal.value.startsWith("tag:") ? move(literal.value.slice(4)) : null;
    if (next !== null) yield [literal, isPath && !tagCall ? `tag:${next}` : next];
  };
  if (expression.kind === "compare" && (expression.operator === "eq" || expression.operator === "neq")) {
    yield* tagLiteral(expression.left, expression.right);
    yield* tagLiteral(expression.right, expression.left);
  } else if (expression.kind === "call" && expression.functionName !== "file.inFolder" && expression.functionName !== "value.exists") {
    yield* tagLiteral(expression.args[0], expression.args[1], expression.functionName === "tags.has");
  }
}

/** Rewrite style identities and their first-match order together for one appearance. */
function movedTagStyles<T extends object>(settings: {tagNodeStyles: Record<string, T>; tagStyleList: string[]}, move: (key: string) => string | null):
  {tagNodeStyles?: Record<string, T>; tagStyleList?: string[]} {
  const patch: {tagNodeStyles?: Record<string, T>; tagStyleList?: string[]} = {};
  const styles = moveDefinitions(settings.tagNodeStyles, move, (incoming, existing) => ({...incoming, ...existing}));
  if (styles) patch.tagNodeStyles = styles;
  const order = settings.tagStyleList.map(key => move(key) ?? key);
  if (order.some((key, index) => key !== settings.tagStyleList[index])) {
    const keys = new Map(Object.keys(styles ?? settings.tagNodeStyles).map(key => [key.toLowerCase(), key]));
    patch.tagStyleList = [...new Set(order.map(key => keys.get(key.toLowerCase()) ?? key))];
  }
  return patch;
}

/** An empty patch means there is no appearance/lens decision to ask for. */
export function tagRenameSettings<Style extends object, Lens extends {expression: string}>(settings: TagSettings<Style, Lens>, field: string, from: string, to: string): Partial<TagSettings<Style, Lens>> {
  const move = (value: string): string | null => movedTagPath(value, from, to);
  const patch: Partial<TagSettings<Style, Lens>> = movedTagStyles(settings, move);
  const library = settings.appearanceThemes;
  if (library) {
    const themes = library.themes.map(theme => {
      const style = movedTagStyles(theme.appearance.semantic, move);
      if (!Object.keys(style).length) return theme;
      return {...theme, appearance: {...theme.appearance, semantic: {...theme.appearance.semantic, ...style}}};
    });
    if (themes.some((theme, index) => theme !== library.themes[index])) patch.appearanceThemes = {...library, themes};
  }
  const properties = moveDefinitions(settings.noteTypeProperties, key => move(key)?.toLowerCase() ?? null,
    (incoming, existing) => mergedNodePropertyRows(incoming, existing));
  if (properties) patch.noteTypeProperties = properties;
  const lenses = settings.graphLenses.map(lens => {
    const expression = rewritePredicateStrings(lens.expression, tree => tagLiterals(tree, normalizeFieldName(field), move));
    return expression === lens.expression ? lens : {...lens, expression};
  });
  if (lenses.some((lens, index) => lens !== settings.graphLenses[index])) patch.graphLenses = lenses;
  return patch;
}
