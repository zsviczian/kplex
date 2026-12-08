/** Prepare bounded, detached settings transactions for the public automation interface. */
import {PublicApiError} from "./publicApiContracts";
import {CONFIGURATION_STYLE_FIELDS, validConfigurationStyleField} from "../core/plex/configurationStyleFields";
import {appearanceColorReferences, STYLE_SETTINGS_KEYS} from "../core/contracts/appearance";
import {isPaletteColorId, parseLiteralColor} from "../core/contracts/colorValue";
import {normalizeFieldName} from "../core/contracts/fieldName";
import {ontologyConfiguration, type OntologyConfigurationInput} from "../core/contracts/ontologyConfiguration";
import {OntologyBatchError, prepareOntologyBatch} from "../core/contracts/ontologyBatch";
import {tagStyleKey} from "../core/contracts/tagStyle";
import {applyThemeAppearance, BASE_THEME_STYLE_KEYS, canCaptureThemeAppearance, captureThemeAppearance, DEFAULT_THEME_ID, editAppearanceThemeLibrary, readAppearanceThemes,
  recordThemeAppearance, themeValuesEqual, type AppearanceThemeLibrary, type ThemeAppearanceInput} from "../core/plex/appearanceThemes";
import {moveSavedPin, savedPinEntries, type SavedPin} from "../core/plex/savedPins";
import {validSharedLens} from "../core/plex/sharing/validation";
import {type InstalledSharedLens} from "../core/plex/sharing/transfer";
import {migrateColorPreferences, type SemanticColorPair} from "../core/plex/colorPreferences";

export const CONFIGURATION_SECTIONS = ["themes", "palette", "nodeStyles", "relationshipStyles", "lenses", "ontology", "pins", "preferences"] as const;
export type ConfigurationSection = typeof CONFIGURATION_SECTIONS[number];
export const CONFIGURATION_PREFERENCES = {
  noteTypeField: "text", displayAllStylePrefixes: "boolean", showFolderNodes: "boolean", showTagNodes: "boolean",
  showPageNodes: "boolean", showURLNodes: "boolean", showVirtualNodes: "boolean", showInferredNodes: "boolean",
  showCrossLinks: "boolean", renderSiblings: "boolean", wrapNodeLabels: "boolean",
} as const;
type Preferences = { [K in keyof typeof CONFIGURATION_PREFERENCES]: typeof CONFIGURATION_PREFERENCES[K] extends "text" ? string : boolean };
export type ConfigurationState = Omit<ThemeAppearanceInput, "graphLenses"> & OntologyConfigurationInput & Preferences & {
  graphLenses: InstalledSharedLens[]; pinnedNodes: SavedPin[]; appearanceThemes?: AppearanceThemeLibrary;
  appearanceThemesFuture?: unknown; colorPreferencesFuture?: unknown; graphLensesColorFuture?: unknown;
};
export const CONFIGURATION_ROOTS = [...STYLE_SETTINGS_KEYS, "hierarchy", "ontologyDescriptions", "ontologyPairingVersion", "appearanceThemes", "pinnedNodes",
  ...Object.keys(CONFIGURATION_PREFERENCES) as (keyof Preferences)[]] as const;
export type ConfigurationRoot = typeof CONFIGURATION_ROOTS[number];
export type ConfigurationPatch = Partial<Pick<ConfigurationState, ConfigurationRoot>>;
type Draft = {-readonly [K in keyof ConfigurationState]: ConfigurationState[K]};
type Fields = Record<string, unknown>;
export type ConfigurationPlan = Readonly<{before: ConfigurationPatch; after: ConfigurationPatch; pinPaths: readonly string[]}>;
export type ConfigurationFacts = Readonly<{
  fork: () => {id: string; name: string};
  pinExists: (path: string) => boolean;
  paletteUsage: (id: string) => boolean;
}>;

export const EDIT_CONFIGURATION_LIMITS = Object.freeze({page: 64, edits: 64, plans: 8, rollback: 8, previewMilliseconds: 300_000,
  rollbackMilliseconds: 1_800_000, characters: 524_288, entries: 16_384, depth: 20});
export const CONFIGURATION_EDIT_OPERATIONS = ["node-style", "relationship-style", "palette", "lens", "pin", "preference", "ontology", "theme"] as const;

/** Normalize validation failures into stable machine diagnostics. */
export function invalid(message: string): never {throw new PublicApiError("INVALID_ARGUMENT", message);}

/** Read a copied record before inspecting its machine-facing fields. */
export function record(value: unknown): Fields {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid("Expected a JSON record");
  return value as Fields;
}

/** Refuse misspelled keys as early as unsupported operations. */
export function only(value: Fields, fields: readonly string[]): void {
  if (Object.keys(value).some(key => !fields.includes(key))) invalid("Unexpected configuration field");
}

/** Preserve authored spelling and reject control characters in exact identities. */
export function identity(value: unknown, maximum = 128): string {
  if (typeof value !== "string" || !value || value !== value.trim() || !validConfigurationStyleField({type: "text", max: maximum}, value))
    invalid("Expected a nonempty bounded identity without surrounding whitespace");
  return value;
}

/** Copy finite JSON before retaining or interpreting values. No getter is evaluated. */
export function copyConfigurationValue<T>(value: T): T {
  const limits = EDIT_CONFIGURATION_LIMITS;
  let remaining = limits.characters, entries = limits.entries;
  /** Charge the total budget before constructing any large record or array. */
  function copy(item: unknown, depth: number): unknown {
    if (--entries < 0 || depth > limits.depth || remaining < 0) throw new PublicApiError("LIMIT_EXCEEDED", "Configuration data exceeds its structural budget");
    if (item === undefined || item === null || typeof item === "boolean") return item;
    if (typeof item === "string") {
      remaining -= item.length * 2 + 2;
      if (remaining < 0) throw new PublicApiError("LIMIT_EXCEEDED", "Configuration text exceeds its size budget");
      return item;
    }
    if (typeof item === "number" && Number.isFinite(item)) return item;
    if (typeof item !== "object" || !item) invalid("Configuration values must be finite JSON data");
    if (Array.isArray(item)) {
      if (item.length > entries) throw new PublicApiError("LIMIT_EXCEEDED", "Configuration array exceeds its entry budget");
      return Array.from({length: item.length}, (_, index) => own(String(index)));
    }
    const keys = Object.keys(item);
    if (keys.length > entries) throw new PublicApiError("LIMIT_EXCEEDED", "Configuration record exceeds its entry budget");
    return Object.fromEntries(keys.map(key => {
      remaining -= key.length * 2 + 2;
      if (["__proto__", "constructor", "prototype"].includes(key)) invalid("Reserved configuration key");
      return [key, own(key)];
    }));
    /** Reject accessors and sparse arrays without consulting prototypes. */
    function own(key: string): unknown {
      const field = Object.getOwnPropertyDescriptor(item, key);
      if (!field || !("value" in field)) invalid("Configuration requires own data properties");
      return copy(field.value, depth + 1);
    }
  }
  return copy(value, 0) as T;
}

/** Compare whole reviewed roots at the queue boundary, preserving order and legacy fields. */
export function matchesConfigurationPatch(state: Partial<ConfigurationState>, patch: ConfigurationPatch): boolean {
  return CONFIGURATION_ROOTS.every(key => !Object.prototype.hasOwnProperty.call(patch, key) || themeValuesEqual(state[key], patch[key]));
}

/** Leave schemas from a newer plugin version under their existing owner's control. */
export function requireWritableConfiguration(state: ConfigurationState, roots: readonly ConfigurationRoot[]): void {
  const appearance = roots.includes("appearanceThemes") || STYLE_SETTINGS_KEYS.some(key => roots.includes(key));
  if (appearance && state.appearanceThemesFuture !== undefined ||
    roots.includes("colorPreferences") && state.colorPreferencesFuture !== undefined ||
    roots.includes("graphLenses") && state.graphLensesColorFuture !== undefined)
    throw new PublicApiError("UNSUPPORTED", "Newer configuration data is read-only");
}

/** Work with an exact definition name or the published canonical key. */
function relationshipField(draft: Draft, value: unknown): string {
  const field = identity(value, 4096), key = normalizeFieldName(field);
  const configuration = ontologyConfiguration(draft);
  if (!configuration.roles.has(key)) throw new PublicApiError("NOT_FOUND", `Unconfigured relationship field: ${field}`);
  return key;
}

/** Patch explicit overrides without dropping inherited or unknown pre-existing fields. */
function editStyle(kind: "node" | "link", style: Fields | undefined, edit: unknown): Fields {
  const changes = record(edit), schema = CONFIGURATION_STYLE_FIELDS[kind], next = {...style};
  only(changes, Object.keys(schema));
  for (const [field, value] of Object.entries(changes)) {
    if (value === null) delete next[field];
    else if (validConfigurationStyleField(schema[field], value)) next[field] = value;
    else invalid(`Invalid ${kind} style field: ${field}`);
  }
  return next;
}

/** Write the existing shared tag/note-type dictionary and its ordered prefix matching list. */
function nodeStyle(draft: Draft, row: Fields): void {
  only(row, ["kind", "action", "selector", "style", "index"]);
  const name = tagStyleKey(identity(row.selector)), existing = Object.keys(draft.tagNodeStyles).find(key => key.toLowerCase() === name.toLowerCase());
  if (!name) invalid("Node style selector is empty");
  const key = existing ?? name;
  if (row.action === "set") {
    draft.tagNodeStyles = {...draft.tagNodeStyles, [key]: editStyle("node", draft.tagNodeStyles[key], row.style)};
    if (!existing) draft.tagStyleList = [...draft.tagStyleList, key];
  } else if (row.action === "remove" && existing) {
    draft.tagNodeStyles = {...draft.tagNodeStyles};delete draft.tagNodeStyles[key];
    draft.tagStyleList = draft.tagStyleList.filter(value => value !== key);
  } else if (row.action === "move" && existing) {
    draft.tagStyleList = putAt(draft.tagStyleList, draft.tagStyleList.indexOf(key), row.index);
  } else invalid("Invalid node style action or unknown selector");
}

/** Edit each inverse endpoint explicitly. Legacy spelling aliases share one canonical slot. */
function linkStyle(source: ConfigurationState, draft: Draft, row: Fields): void {
  only(row, ["kind", "action", "field", "style", "inverse"]);
  if (row.action !== "set" && row.action !== "remove") invalid("Invalid relationship style action");
  const field = row.action === "set" ? relationshipField(draft, row.field) : normalizeFieldName(identity(row.field, 4096));
  const next = {...draft.hierarchyLinkStyles};
  /** Preserve other fields while eliminating aliases that could continue to win in the renderer. */
  const update = (key: string, value: unknown): void => {
    const aliases = Object.keys(next).filter(name => normalizeFieldName(name) === key);
    const previous = next[key] ?? next[aliases[0]];
    if (row.action === "remove" && !previous) throw new PublicApiError("NOT_FOUND", `No relationship style for ${key}`);
    for (const alias of aliases) delete next[alias];
    if (row.action === "set") next[key] = editStyle("link", previous, value);
  };
  update(field, row.style);
  if (row.inverse !== undefined) {
    const inverse = record(row.inverse);only(inverse, ["field", "style"]);
    const partner = normalizeFieldName(identity(inverse.field, 4096));
    const configured = ontologyConfiguration(draft).pairs.get(field)?.partner
      ?? (row.action === "remove" ? ontologyConfiguration(source).pairs.get(field)?.partner : undefined);
    if (!configured || partner !== normalizeFieldName(configured)) invalid("The inverse field does not match the configured ontology pair");
    update(partner, inverse.style);
  }
  draft.hierarchyLinkStyles = next;
}

/** Move an existing entry to its final zero-based index. */
function putAt<T>(rows: readonly T[], from: number, index: unknown): T[] {
  if (from < 0 || typeof index !== "number" || !Number.isInteger(index) || index < 0 || index >= rows.length) invalid("Invalid configuration order target");
  const next = [...rows], [item] = next.splice(from, 1);next.splice(index, 0, item);
  return next;
}

/** Preserve other settings and existing pair fields when changing the private palette. */
function palette(draft: Draft, row: Fields): void {
  only(row, ["kind", "action", "id", "value"]);
  const id = identity(row.id, 64);
  if (!isPaletteColorId(id)) invalid("Invalid palette ID");
  const entries = [...draft.colorPreferences.palette], index = entries.findIndex(item => item.id === id);
  if (row.action === "set") {
    const value = record(row.value);only(value, ["name", "light", "dark"]);
    const name = identity(value.name, 100), {light, dark} = value;
    if (typeof light !== "string" || typeof dark !== "string" || !parseLiteralColor(light) || !parseLiteralColor(dark)) invalid("Both palette variants must be color literals");
    const pair: SemanticColorPair = {...entries[index], id, name, light, dark};
    if (index < 0) entries.push(pair);else entries[index] = pair;
    if (entries.length > 5000) invalid("The palette is full");
  } else if (row.action === "remove" && index >= 0) entries.splice(index, 1);
  else invalid("Invalid palette action or unknown color");
  draft.colorPreferences = {...draft.colorPreferences, palette: entries};
}

/** Lens admission uses the same predicate and appearance grammar as portable lens sharing. */
function lens(draft: Draft, row: Fields): void {
  only(row, ["kind", "action", "id", "value", "enabled", "index"]);
  const id = identity(row.id), entries = [...draft.graphLenses], index = entries.findIndex(item => item.id === id);
  if (row.action === "set") {
    const value = record(row.value);only(value, ["name", "scope", "mode", "expression", "style"]);
    const enabled = row.enabled ?? entries[index]?.enabled ?? false, definition = {...value, id};
    if (typeof enabled !== "boolean" || !validSharedLens(definition)) invalid("Invalid lens definition, selector or style");
    const next = {...entries[index], ...definition, name: definition.name.trim(), expression: definition.expression.trim(),
      style: definition.style, enabled};
    if (index < 0) entries.push(next);else entries[index] = next;
  } else if (row.action === "enable" && index >= 0 && typeof row.enabled === "boolean") entries[index] = {...entries[index], enabled: row.enabled};
  else if (row.action === "remove" && index >= 0) entries.splice(index, 1);
  else if (row.action === "move" && index >= 0) {draft.graphLenses = putAt(entries, index, row.index);return;}
  else invalid("Invalid lens action or unknown lens");
  draft.graphLenses = entries;
}

/** Existing periodic and unsupported entries keep their occurrence IDs and saved positions. */
function pin(draft: Draft, row: Fields, facts: ConfigurationFacts, paths: Set<string>): void {
  only(row, ["kind", "action", "path", "id", "before"]);
  const entries = savedPinEntries(draft.pinnedNodes);
  if (row.action === "add") {
    const path = identity(row.path, 4096);
    if (!facts.pinExists(path)) throw new PublicApiError("NOT_FOUND", `Vault file is unavailable: ${path}`);
    paths.add(path);
    if (!draft.pinnedNodes.includes(path)) draft.pinnedNodes = [...draft.pinnedNodes, path];
    return;
  }
  const id = identity(row.id, 8192);
  if (!entries.some(entry => entry.id === id)) throw new PublicApiError("NOT_FOUND", "Saved pin occurrence is unavailable");
  if (row.action === "remove") draft.pinnedNodes = entries.filter(entry => entry.id !== id).map(entry => entry.entry);
  else if (row.action === "move") {
    const before = row.before === null ? null : identity(row.before, 8192);
    if (before !== null && !entries.some(entry => entry.id === before)) throw new PublicApiError("NOT_FOUND", "Saved pin anchor is unavailable");
    draft.pinnedNodes = moveSavedPin(draft.pinnedNodes, {id, before, expected: entries.map(entry => entry.id)}) ?? draft.pinnedNodes;
  } else invalid("Invalid pin action");
}

/** Expose only presentation preferences with finite, explicit values. */
function preference(draft: Draft, row: Fields): void {
  only(row, ["kind", "key", "value"]);
  const key = identity(row.key);
  if (!Object.prototype.hasOwnProperty.call(CONFIGURATION_PREFERENCES, key)) invalid("Unsupported configuration preference");
  if (key === "noteTypeField") draft.noteTypeField = identity(row.value);
  else if (typeof row.value === "boolean") Object.assign(draft, {[key]: row.value});
  else invalid("Expected a boolean preference");
}

/** Use the canonical ontology editor once for the ordered declarations in the batch. */
function ontology(draft: Draft, edits: readonly unknown[]): void {
  if (!edits.length) return;
  try {
    const plan = prepareOntologyBatch(draft, edits);
    draft.hierarchy = {...draft.hierarchy, ...plan.output.hierarchy};
    draft.ontologyDescriptions = plan.output.ontologyDescriptions;
    draft.ontologyPairingVersion = plan.output.ontologyPairingVersion;
  } catch (error) {
    if (error instanceof OntologyBatchError) invalid(`Ontology edit ${error.index + 1} (${error.issue}): ${error.message}`);
    throw error;
  }
}

/** Install and activate themes using the same library admission and lens-color projection as Settings. */
function theme(draft: Draft, row: Fields): void {
  only(row, ["kind", "action", "id", "value", "replace"]);
  const id = identity(row.id, 100), source = draft.appearanceThemes;
  if (!source) throw new PublicApiError("UNAVAILABLE", "Appearance theme library is unavailable");
  copyConfigurationValue(source);
  if (row.action === "select") {
    if (!source.themes.some(item => item.id === id)) throw new PublicApiError("NOT_FOUND", "Appearance theme is unavailable");
    draft.appearanceThemes = editAppearanceThemeLibrary(source, {kind: "select", id});
  }
  else if (row.action === "install") {
    if (id === DEFAULT_THEME_ID) invalid("Choose a custom theme ID for import");
    const value = record(row.value);only(value, ["name", "appearance"]);
    const existing = source.themes.some(item => item.id === id);
    if (existing && row.replace !== true) invalid(`Theme already exists: ${id}`);
    const appearance = record(value.appearance), base = record(appearance.base), semantic = record(appearance.semantic);
    only(appearance, ["base", "semantic"]);
    only(base, [...BASE_THEME_STYLE_KEYS, "backgroundColor", "standardStyleDefaults"]);
    only(semantic, ["tagNodeStyles", "tagStyleList", "hierarchyLinkStyles", "colorPreferences", "lensColors"]);
    if (base.backgroundColor !== undefined && !validConfigurationStyleField({type: "color"}, base.backgroundColor))
      invalid("Invalid theme canvas color");
    for (const key of BASE_THEME_STYLE_KEYS) themeStyle(key.endsWith("NodeStyle") ? "node" : "link", base[key]);
    for (const style of Object.values(record(semantic.tagNodeStyles))) themeStyle("node", style);
    for (const style of Object.values(record(semantic.hierarchyLinkStyles))) themeStyle("link", style);
    const candidate = {id, name: identity(value.name, 100), appearance};
    const themes = existing ? source.themes.map(item => item.id === id ? candidate : item) : [...source.themes, candidate];
    draft.appearanceThemes = readAppearanceThemes({...source, themes});
    if (!draft.appearanceThemes) invalid("Invalid or conflicting appearance theme");
  } else invalid("Invalid theme action");
  // The lens projection mutates each lens object; leave every persisted opening value intact.
  if (source.selectedId !== draft.appearanceThemes.selectedId || row.action === "install" && source.selectedId === id) {
    draft.graphLenses = draft.graphLenses.map(item => ({...item}));
    const selected = draft.appearanceThemes.themes.find(item => item.id === draft.appearanceThemes?.selectedId);
    if (!selected) invalid("Selected appearance theme is missing");
    applyThemeAppearance(draft, selected.appearance);
  }
}

/** A complete portable theme uses absence for inheritance and validated style values for overrides. */
function themeStyle(kind: "node" | "link", value: unknown): void {
  if (!themeValuesEqual(editStyle(kind, undefined, value), value)) invalid("Invalid inherited field in portable theme");
}

/** Validate dependencies against final batch values, allowing palette and style edits in either order. */
export function validateConfigurationDependencies(source: ConfigurationState, draft: ConfigurationState, facts: ConfigurationFacts): void {
  if (themeValuesEqual(source.colorPreferences, draft.colorPreferences) &&
    STYLE_SETTINGS_KEYS.every(key => themeValuesEqual(source[key], draft[key]))) return;
  if (migrateColorPreferences(draft.colorPreferences).future !== undefined) invalid("Invalid color preferences");
  const previous = new Set(source.colorPreferences.palette.map(pair => pair.id));
  const next = new Set(draft.colorPreferences.palette.map(pair => pair.id));
  for (const id of previous) if (!next.has(id) && facts.paletteUsage(id)) invalid(`Palette color is used by a view preset: ${id}`);
  /** Return distinct named color references without flattening paint or host variables. */
  const references = (state: ConfigurationState): Set<string> => new Set(appearanceColorReferences(state)
    .flatMap(value => typeof value !== "string" && value.kind === "palette" ? [value.id] : []));
  const opening = references(source);
  for (const id of references(draft)) if (!next.has(id) && (previous.has(id) || !opening.has(id))) invalid(`Palette color is required by appearance: ${id}`);
}

/** Prepare an immutable compare-and-swap plan, with ontology declarations preceding appearance. */
export function prepareConfigurationEdits(source: ConfigurationState, request: unknown, facts: ConfigurationFacts): ConfigurationPlan {
  const input = record(copyConfigurationValue(request));only(input, ["edits"]);
  if (!Array.isArray(input.edits) || input.edits.length < 1 || input.edits.length > EDIT_CONFIGURATION_LIMITS.edits)
    invalid(`Supply 1–${EDIT_CONFIGURATION_LIMITS.edits} configuration edits`);
  const rows = input.edits.map(record), draft: Draft = {...source}, paths = new Set<string>();
  const themes = rows.filter(row => row.kind === "theme");
  if (themes.length && rows.length !== 1) invalid("Review a theme installation or selection in its own batch");
  // A style can target a relationship introduced in the same atomic batch.
  const ontologyEdits = rows.filter(row => row.kind === "ontology").map(row => {only(row, ["kind", "edit"]);return row.edit;});
  ontology(draft, ontologyEdits);
  for (const row of rows) {
    switch (row.kind) {
      case "ontology": break;
      case "theme": theme(draft, row);break;
      case "node-style": nodeStyle(draft, row);break;
      case "relationship-style": linkStyle(source, draft, row);break;
      case "palette": palette(draft, row);break;
      case "lens": lens(draft, row);break;
      case "pin": pin(draft, row, facts, paths);break;
      case "preference": preference(draft, row);break;
      default: invalid("Unsupported configuration operation");
    }
  }
  validateConfigurationDependencies(source, draft, facts);
  const editsAppearance = STYLE_SETTINGS_KEYS.some(key => !themeValuesEqual(source[key], draft[key]));
  if (!themes.length && editsAppearance && draft.appearanceThemes) {
    // Theme recording clones its library. Refuse an oversized reviewed owner before cloning it.
    copyConfigurationValue(draft.appearanceThemes);
    if (!canCaptureThemeAppearance(draft)) invalid("Current appearance cannot be stored as a theme");
    const appearance = captureThemeAppearance(draft);
    const fork = draft.appearanceThemes.selectedId === DEFAULT_THEME_ID ? facts.fork() : {id: "", name: ""};
    draft.appearanceThemes = recordThemeAppearance(draft.appearanceThemes, appearance, fork.id, fork.name);
  }
  const keys = CONFIGURATION_ROOTS.filter(key => !themeValuesEqual(source[key], draft[key]));
  requireWritableConfiguration(source, keys);
  const before = Object.fromEntries(keys.map(key => [key, source[key]])), after = Object.fromEntries(keys.map(key => [key, draft[key]]));
  const pinPaths = keys.includes("pinnedNodes") ? [...paths].filter(path => draft.pinnedNodes.includes(path) && !source.pinnedNodes.includes(path)) : [];
  return copyConfigurationValue({before, after, pinPaths});
}
