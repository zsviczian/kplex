/** Reviewed settings automation over the existing Obsidian settings owner. */
import {PublicApiError} from "./publicApiContracts";
import {CONFIGURATION_STYLE_FIELDS} from "../core/plex/configurationStyleFields";
import {captureOntologyBatchInput} from "../core/contracts/ontologyBatch";
import {ontologyConfiguration} from "../core/contracts/ontologyConfiguration";
import {ontologyDescription, ontologyReadModel} from "../core/contracts/ontologyReadModel";
import {normalizeFieldName} from "../core/contracts/fieldName";
import {tagStyleKey} from "../core/contracts/tagStyle";
import type {SavedPin} from "../core/plex/savedPins";
import {packagePrivacy} from "../core/plex/sharing/validation";
import {themeValuesEqual} from "../core/plex/appearanceThemes";
import {CONFIGURATION_EDIT_OPERATIONS, CONFIGURATION_PREFERENCES, CONFIGURATION_SECTIONS, EDIT_CONFIGURATION_LIMITS as limits,
  copyConfigurationValue, identity, invalid, matchesConfigurationPatch, only, prepareConfigurationEdits, record,
  requireWritableConfiguration, validateConfigurationDependencies,
  type ConfigurationFacts, type ConfigurationPlan, type ConfigurationSection, type ConfigurationState} from "./configurationEdits";

export const SETTINGS_CONFIGURATION_CAPABILITIES = {
  sections: CONFIGURATION_SECTIONS, edits: CONFIGURATION_EDIT_OPERATIONS, limits, styleFields: CONFIGURATION_STYLE_FIELDS,
  preferences: CONFIGURATION_PREFERENCES, format: "kplex-configuration", version: 1,
  operations: ["read", "exportSettings", "previewEdits", "previewImport", "previewRollback", "applyEdits"],
} as const;
export type ConfigurationPageRequest = Readonly<{section: ConfigurationSection; offset?: number; limit?: number}>;
export type ConfigurationPinRead = Readonly<{id: string; kind: "fixed" | "periodic" | "canvas" | "unsupported"; path: string | null;
  period?: string; label: string; state: string}>;
export type ConfigurationPagesPort = Readonly<{
  read: () => ConfigurationState;
  readDisk: () => Promise<Partial<ConfigurationState>>;
  pins: (pins: readonly SavedPin[], offset: number, limit: number) => readonly ConfigurationPinRead[];
  facts: ConfigurationFacts;
  now: () => number;
  revision: () => number;
  current: () => boolean;
  sessionId: string;
  capture: (plan: ConfigurationPlan) => () => boolean;
  save: (plan: ConfigurationPlan, current: () => boolean) => Promise<{refreshPending: boolean}>;
}>;
type Review = Readonly<{plan: ConfigurationPlan; current: () => boolean; expiresAt: number; rollbackId?: string}>;
type Rollback = Readonly<{plan: ConfigurationPlan; expiresAt: number}>;

/** Produce bounded configuration rows, never discovered vault data. */
function rows(state: ConfigurationState, section: ConfigurationSection, port: ConfigurationPagesPort, offset: number, limit: number) {
  switch (section) {
    case "themes": {
      requireWritableConfiguration(state, ["appearanceThemes"]);
      const library = state.appearanceThemes;
      return {total: library?.themes.length ?? 0, items: library?.themes.slice(offset, offset + limit).map(theme => ({
        ...theme, selected: theme.id === library.selectedId,
      })) ?? []};
    }
    case "palette":
      if (state.colorPreferencesFuture !== undefined) throw new PublicApiError("UNSUPPORTED", "Newer palette data is read-only");
      return page(state.colorPreferences.palette);
    case "lenses":
      if (state.graphLensesColorFuture !== undefined) throw new PublicApiError("UNSUPPORTED", "Newer lens data is read-only");
      return page(state.graphLenses);
    case "pins": return {total: state.pinnedNodes.length, items: port.pins(state.pinnedNodes, offset, limit)};
    case "nodeStyles": return {total: state.tagStyleList.length, items: state.tagStyleList.slice(offset, offset + limit).map(selector => ({
      selector, style: state.tagNodeStyles[selector] ?? {},
    }))};
    case "relationshipStyles": {
      const keys = Object.keys(state.hierarchyLinkStyles);
      const ontology = ontologyConfiguration(captureOntologyBatchInput(state));
      return {total: keys.length, items: keys.slice(offset, offset + limit).map(field => ({
        field, style: state.hierarchyLinkStyles[field], configured: ontology.roles.has(normalizeFieldName(field)),
      }))};
    }
    case "ontology": {
      const input = captureOntologyBatchInput(state);
      const {items, total} = page(ontologyReadModel(ontologyConfiguration(input), input.ontologyDescriptions));
      return {total, items: items.map(field => ({
        ...field, ...(field.partner ? {partnerDescription: ontologyDescription(input.ontologyDescriptions ?? {}, field.partner)} : {}),
      }))};
    }
    case "preferences": return page(Object.keys(CONFIGURATION_PREFERENCES).map(key => ({key, value: Reflect.get(state, key) as unknown})));
  }
  /** Do not copy off-page row definitions or theme appearance. */
  function page<T>(items: readonly T[]) {return {total: items.length, items: items.slice(offset, offset + limit)};}
}

/** Build only explicit, merge-oriented edits from a versioned export page. */
function importEdits(state: ConfigurationState, request: unknown): readonly unknown[] {
  const input = record(copyConfigurationValue(request));only(input, ["document", "replace"]);
  const exported = record(input.document);only(exported, ["format", "version", "section", "items", "total", "offset", "nextOffset", "truncated"]);
  if (typeof input.replace !== "boolean" || exported.format !== "kplex-configuration" || exported.version !== 1
    || !Array.isArray(exported.items) || !exported.items.length || exported.items.length > limits.edits) invalid("Invalid configuration import page");
  const section = exported.section, ontology = section === "ontology" ? ontologyConfiguration(captureOntologyBatchInput(state)) : undefined;
  const handled = new Set<string>();
  const items = exported.items.map(record);
  return items.flatMap<unknown>(row => {
    switch (section) {
      case "themes": {
        only(row, ["id", "name", "appearance", "selected"]);
        return [{kind: "theme", action: "install", id: row.id, replace: input.replace, value: {name: row.name, appearance: row.appearance}}];
      }
      case "palette": {
        only(row, ["id", "name", "light", "dark"]);
        collision(state.colorPreferences.palette.some(pair => pair.id === row.id), row.id);
        return [{kind: "palette", action: "set", id: row.id, value: {name: row.name, light: row.light, dark: row.dark}}];
      }
      case "nodeStyles": {
        only(row, ["selector", "style"]);
        const key = tagStyleKey(identity(row.selector)).toLowerCase();
        collision(Object.keys(state.tagNodeStyles).some(name => name.toLowerCase() === key), row.selector);
        return [{kind: "node-style", action: "set", selector: row.selector, style: row.style}];
      }
      case "relationshipStyles": {
        only(row, ["field", "style", "configured"]);
        const key = normalizeFieldName(identity(row.field, 4096));
        collision(Object.keys(state.hierarchyLinkStyles).some(name => normalizeFieldName(name) === key), row.field);
        return [{kind: "relationship-style", action: "set", field: row.field, style: row.style}];
      }
      case "lenses": {
        only(row, ["id", "name", "scope", "mode", "expression", "style", "enabled"]);
        collision(state.graphLenses.some(lens => lens.id === row.id), row.id);
        return [{kind: "lens", action: "set", id: row.id,
          // An imported definition always starts disabled and can be enabled in a separate review.
          enabled: false, value: {name: row.name, scope: row.scope, mode: row.mode, expression: row.expression, style: row.style}}];
      }
      case "pins": {
        only(row, ["id", "kind", "path", "period", "label", "state"]);
        if (row.kind !== "fixed") invalid("Only fixed file pins can be imported; choose fixed rows from the exported page");
        collision(state.pinnedNodes.includes(identity(row.path, 4096)), row.path);
        return [{kind: "pin", action: "add", path: row.path}];
      }
      case "preferences": {
        only(row, ["key", "value"]);
        collision(!themeValuesEqual(Reflect.get(state, identity(row.key)), row.value), row.key);
        return [{kind: "preference", key: row.key, value: row.value}];
      }
      case "ontology": {
        only(row, ["key", "name", "role", "roles", "partner", "partnerRole", "description", "partnerDescription", "configured", "discovered"]);
        const field = identity(row.name, 4096), key = normalizeFieldName(field);
        if (handled.has(key)) return [];
        const partner = row.partner === undefined ? null : identity(row.partner, 4096);
        const partnerKey = partner ? normalizeFieldName(partner) : null;
        collision(ontology?.roles.has(key), field);
        if (partnerKey) collision(ontology?.roles.has(partnerKey), partner);
        handled.add(key);if (partnerKey) handled.add(partnerKey);
        return [{kind: "ontology", edit: {kind: "assign", field, role: row.role, partner,
          ...(partnerKey && !ontology?.roles.has(partnerKey) ? {createPartner: true} : {}),
          ...(typeof row.description === "string" ? {description: row.description} : {}),
          ...(typeof row.partnerDescription === "string" ? {partnerDescription: row.partnerDescription} : {}),
        }}];
      }
      default: return invalid("Unknown configuration export section");
    }
  });
  /** Imports never infer authority to overwrite a destination entry. */
  function collision(exists: boolean | undefined, target: unknown): void {
    if (exists && input.replace !== true) invalid(`Configuration already exists: ${identity(target, 4096)}`);
  }
}

/** Own only finite, expiring review and rollback capabilities for this API lifetime. */
export class PublicApiSettingsConfiguration {
  private port: ConfigurationPagesPort | null;
  private readonly reviews = new Map<string, Review>();
  private readonly rollbacks = new Map<string, Rollback>();
  private sequence = 0;

  /** Capture the existing settings capabilities for one API session. */
  constructor(port: ConfigurationPagesPort) {this.port = port;}

  /** Retire retained tokens and release all host references. */
  dispose(): void {this.port = null;this.reviews.clear();this.rollbacks.clear();}

  /** Fail before reading live or durable settings on a retired handle. */
  private active(): ConfigurationPagesPort {
    const port = this.port;
    if (!port || !port.current()) throw new PublicApiError("API_UNAVAILABLE", "Configuration API is unavailable");
    return port;
  }

  /** Read one page with exact totals and continuation in the same revision. */
  read(request: ConfigurationPageRequest) {
    const port = this.active();
    if (!request || !CONFIGURATION_SECTIONS.includes(request.section)) invalid("Unknown configuration section");
    const {section, offset = 0, limit = limits.page} = request;
    if (!Number.isSafeInteger(offset) || offset < 0 || !Number.isSafeInteger(limit) || limit < 1 || limit > limits.page)
      invalid("Invalid configuration page bounds");
    const value = rows(port.read(), section, port, offset, limit);
    const nextOffset = offset + value.items.length < value.total ? offset + value.items.length : null;
    return copyConfigurationValue({section, offset, total: value.total, items: value.items, nextOffset, truncated: nextOffset !== null});
  }

  /** Export one complete page as data, excluding transient vault/UI preferences and host objects. */
  export(request: ConfigurationPageRequest & Readonly<{allowPrivate?: boolean}>) {
    const {section, ...page} = this.read(request);
    if ((section === "pins" || section === "lenses" || packagePrivacy(page.items).length) && request.allowPrivate !== true)
      invalid("This export can include private vault paths or selectors; set allowPrivate: true");
    return {format: "kplex-configuration" as const, version: 1 as const, section, ...page};
  }

  /** Build a review from explicit intents against current machine-editable settings. */
  preview(request: unknown) {
    const port = this.active();
    return this.offer(port, prepareConfigurationEdits(port.read(), request, port.facts));
  }

  /** Imports share the same validation, current-owner fences and single write as ordinary edits. */
  previewImport(request: unknown) {
    const port = this.active(), state = port.read();
    return this.offer(port, prepareConfigurationEdits(state, {edits: importEdits(state, request)}, port.facts));
  }

  /** A verified save can be reversed only after a new review of the still-current changed roots. */
  previewRollback(request: unknown) {
    const port = this.active(), row = record(copyConfigurationValue(request));only(row, ["rollbackId"]);
    const rollbackId = identity(row.rollbackId), rollback = this.rollbacks.get(rollbackId), state = port.read();
    if (!rollback || rollback.expiresAt <= port.now() || !matchesConfigurationPatch(state, rollback.plan.after))
      throw new PublicApiError("STALE_REVISION", "Rollback is missing, expired or the saved settings have changed");
    const {before, after} = rollback.plan;
    validateConfigurationDependencies(state, {...state, ...before}, port.facts);
    return this.offer(port, {before: after, after: before, pinPaths: []}, rollbackId);
  }

  /** Retain at most the advertised number of detached, revision-fenced offers. */
  private offer(port: ConfigurationPagesPort, plan: ConfigurationPlan, rollbackId?: string) {
    const before = port.revision(), current = port.capture(plan);
    const previewId = `edit-${port.sessionId}-${++this.sequence}`, expiresAt = port.now() + limits.previewMilliseconds;
    this.retain(this.reviews, previewId, {plan, current, expiresAt, rollbackId}, port.now(), limits.plans);
    return copyConfigurationValue({previewId, expiresAt, configurationRevision: before, before: plan.before, after: plan.after});
  }

  /** Require explicit consent, consume the token and recheck inside the shared disk queue. */
  async apply(request: unknown) {
    const port = this.active(), row = record(copyConfigurationValue(request));only(row, ["previewId", "confirm"]);
    if (row.confirm !== true) throw new PublicApiError("CONFIRMATION_REQUIRED", "Apply requires confirm: true");
    const id = identity(row.previewId), review = this.reviews.get(id);
    this.reviews.delete(id);
    if (!review) throw new PublicApiError("STALE_REVISION", "Preview is missing, expired or already used");
    /** Acceptance owns expiry and loaded plugin lifetime until the durable write begins. */
    const current = () => this.port === port && port.current() && port.now() < review.expiresAt && review.current()
      && (!review.rollbackId || this.rollbacks.has(review.rollbackId));
    if (!current() || !matchesConfigurationPatch(port.read(), review.plan.before))
      throw new PublicApiError("STALE_REVISION", "Reviewed configuration changed or expired");
    if (!Object.keys(review.plan.after).length) return {state: "unchanged" as const, refreshPending: false, verified: true, readback: {}, rollbackId: null};
    let saved: {refreshPending: boolean};
    try {saved = await port.save(review.plan, current);}
    catch (error) {
      if (error instanceof PublicApiError) throw error;
      if (error instanceof Error && error.name === "SettingsConflictError")
        throw new PublicApiError("STALE_REVISION", "Configuration was superseded before storage");
      throw new PublicApiError("WRITE_FAILED", "Settings storage failed; make a fresh preview");
    }
    if (review.rollbackId) this.rollbacks.delete(review.rollbackId);
    const receipt = {state: "saved" as const, refreshPending: saved.refreshPending, verified: false, readback: null, rollbackId: null};
    try {
      if (this.port !== port || !port.current()) return receipt;
      const disk = await port.readDisk();
      if (this.port !== port || !port.current() || !matchesConfigurationPatch(disk, review.plan.after)
        || !matchesConfigurationPatch(port.read(), review.plan.after)) return receipt;
      const rollbackId = `rollback-${port.sessionId}-${++this.sequence}`, expiresAt = port.now() + limits.rollbackMilliseconds;
      this.retain(this.rollbacks, rollbackId, {plan: review.plan, expiresAt}, port.now(), limits.rollback);
      const readback = Object.fromEntries(Object.keys(review.plan.after).map(key => [key, Reflect.get(disk, key) as unknown]));
      return {...receipt, verified: true, readback: copyConfigurationValue(readback), rollbackId};
    } catch {return receipt;}
  }

  /** Evict expired and oldest entries opportunistically without timers or background work. */
  private retain<T extends {expiresAt: number}>(entries: Map<string, T>, id: string, value: T, now: number, maximum: number): void {
    for (const [key, entry] of entries) if (entry.expiresAt <= now) entries.delete(key);
    if (entries.size >= maximum) {
      const oldest = entries.keys().next();if (!oldest.done) entries.delete(oldest.value);
    }
    entries.set(id, value);
  }
}
