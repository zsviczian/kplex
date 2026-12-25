/**
 * Settings effects and snapshot-policy compatibility. This portable owner compares immutable,
 * allowlisted projections, never entire mutable plugin settings. Encoded values remain private;
 * only built-in key names may cross the diagnostic boundary. Array order/multiplicity is retained for the owning policy.
 */
import {appearanceWithoutColors,isColorAppearanceKey} from "../contracts/appearance";
import {ontologyConfiguration} from "../contracts/ontologyConfiguration";
import { sanitizeDatePropertyRelations, type DatePropertyRelations, type SemanticHierarchy } from "./settings";

export const HIERARCHY_ROLES = ["hidden", "parents", "children", "leftFriends", "rightFriends", "previous", "next"] as const;
export const PRESENTATION_KEYS = [
  "showFullTagName", "noteTypeField", "primaryTagField", "tagStyleList", "renderAlias", "nameFields", "nodeTitleScript",
  "baseNodeStyle", "centralNodeStyle", "inferredNodeStyle", "virtualNodeStyle", "siblingNodeStyle", "urlNodeStyle",
  "attachmentNodeStyle", "folderNodeStyle", "tagNodeStyle", "tagNodeStyles", "displayAllStylePrefixes",
  "baseLinkStyle", "inferredLinkStyle", "folderLinkStyle", "tagLinkStyle", "hierarchyLinkStyles", "attachmentImageDisplay", "allowRemoteNodeImages",
  "colorPreferences", "standardStyleDefaults",
] as const;
const SEMANTIC_KEYS = ["inferAllLinksAsFriends", "inverseInfer", "thumbnailProperty", "nodeImageProperty", "datePropertyRelations"] as const;
const VIEW_KEYS = [
  "noteTypeProperties", "commonNodeProperties", "propertyFontSize",
  "graphLensesReflow", "nodeThumbnailSize", "nodeThumbnailHoverSize",
  "hierarchy.exclusions", "showFolderNodes", "showTagNodes", "showPageNodes", "showAttachments", "showDocumentAttachments", "showImageAttachments", "showMediaAttachments", "showOtherAttachments", "showURLNodes",
  "showVirtualNodes", "showInferredNodes", "renderSiblings", "showCrossLinks", "nodeSortOrder", "graphLenses", "excludeFilepaths",
  "backgroundColor", "connectorStyle", "graphDepth", "groupRelations", "compactingFactor", "horizontalCompactingFactor", "compactView", "maxItemCount",
  "minLinkLength", "inverseArrowDirection", "showNeighborCount", "wrapNodeLabels", "baseFontSize", "siblingRelativeSize", "crossLinkOpacity",
  "applyPowerFilter", "parentColumns", "childColumns", "friendMaxHeight", "siblingMaxHeight", "parentMaxHeight",
  "childMaxHeight", "animationSpeed", "layoutProfiles", "typographyProfiles", "canvasViewSettings", "allowAutozoom", "trackpadNavigation", "trackpadPinchSensitivity", "newNodeAfterSaving", "embedCentralNode", "centerEmbedWidth", "centerEmbedHeight",
] as const;
export const SETTING_DIAGNOSTIC_KEYS = [
  ...HIERARCHY_ROLES.map((role) => `hierarchy.${role}` as const), ...SEMANTIC_KEYS, "ontologyPairs",
  ...PRESENTATION_KEYS, "baseNodeStyle.maxLabelLength", ...VIEW_KEYS,
] as const;
export type SettingDiagnosticKey = typeof SETTING_DIAGNOSTIC_KEYS[number];

/** Narrow structural input: K-Plex supplies these fields without leaking its host-owned type. */
export type SettingsPolicyInput = Readonly<{
  hierarchy: SemanticHierarchy;
  ontologyPairingVersion?: number;
  inferAllLinksAsFriends: boolean;
  inverseInfer: boolean;
  datePropertyRelations?: DatePropertyRelations;
  thumbnailProperty?: string;
  nodeImageProperty?: string;
  showFullTagName: boolean;
  noteTypeField: string;
  primaryTagField: string;
  tagStyleList: readonly string[];
  baseNodeStyle: Readonly<{ maxLabelLength?: number }>;
}> & Partial<Readonly<Record<Exclude<typeof PRESENTATION_KEYS[number], "baseNodeStyle" | "tagStyleList" | "noteTypeField" | "primaryTagField" | "showFullTagName">, unknown>>>;

export type SettingsPolicy = Readonly<{
  /** Private, canonical field encodings, independent of subsequent in-place UI mutations. */
  values: Readonly<Partial<Record<SettingDiagnosticKey, string>>>;
}>;
export type SettingsEffects = Readonly<{
  semanticInvalidation: boolean;
  presentationFacets: boolean;
  searchTerms: boolean;
  nodeVisuals: boolean;
  render: boolean;
  /** Device typography changes require rendering, without expanding or recanonicalizing a scope. */
  typographyOnly: boolean;
  /** Color source/value edits repaint existing geometry without requesting semantic work. */
  paintOnly: boolean;
  changedKeys: readonly SettingDiagnosticKey[];
}>;

/** Canonicalize object keys only; meaningful array order and repeated entries stay intact. */
function canonicalValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalValue);
  if (!isRecord(value)) return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonicalValue(value[key])]));
}

/** Restrict runtime JSON decoding and diagnostic inspection to plain object-shaped values. */
function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** Freeze one field's comparison value without retaining mutable caller-owned arrays/objects. */
function encode(value: unknown): string {
  return JSON.stringify(canonicalValue(value)) ?? "undefined";
}

/** Pick only semantic roles and suppression inputs; excluded Date fields are part of compiled policy. */
function scalarSemanticValues(settings: SettingsPolicyInput) {
  return {
    inferAllLinksAsFriends: settings.inferAllLinksAsFriends,
    inverseInfer: settings.inverseInfer,
    datePropertyRelations: sanitizeDatePropertyRelations(settings.datePropertyRelations),
    thumbnailProperty: settings.thumbnailProperty ?? "thumbnail",
    nodeImageProperty: settings.nodeImageProperty ?? "node-image",
  };
}

/** Resolve the canonical hierarchy once; callers may already hold its immutable paired projection. */
function semanticValues(settings: SettingsPolicyInput, hierarchy = ontologyConfiguration(settings).hierarchy,
  values = scalarSemanticValues(settings)): Record<string, unknown> {
  return {hierarchy: Object.fromEntries([...HIERARCHY_ROLES, "exclusions" as const].map(role => [role, [...(hierarchy[role] ?? [])]])), ...values};
}

/** Capture before the next mutation. The caller may continue mutating its original settings. */
export function captureSettingsPolicy(settings: SettingsPolicyInput): SettingsPolicy {
  const values: Partial<Record<SettingDiagnosticKey, string>> = {};
  const configuration = ontologyConfiguration(settings);
  for (const role of HIERARCHY_ROLES) values[`hierarchy.${role}`] = encode(configuration.hierarchy[role]);
  values.ontologyPairs = encode([...configuration.pairs].sort(/** Pair declaration position does not change the bidirectional caption lookup. */ ([first], [second]) => first.localeCompare(second)));
  const semantic = semanticValues(settings);
  for (const key of SEMANTIC_KEYS) values[key] = encode(semantic[key]);
  for (const key of PRESENTATION_KEYS) values[key] = encode(settings[key]);
  values["baseNodeStyle.maxLabelLength"] = encode(settings.baseNodeStyle.maxLabelLength ?? 30);
  const record: object = settings;
  for (const key of VIEW_KEYS) {
    values[key] = encode(key === "hierarchy.exclusions" ? configuration.hierarchy.exclusions ?? [] :
      Object.prototype.hasOwnProperty.call(record, key) ? Reflect.get(record, key) : undefined);
  }
  return { values };
}

/** Classify one named difference set for both runtime settings and saved-signature comparison. */
function effectsForKeys(changedKeys: readonly SettingDiagnosticKey[]): SettingsEffects {
  const has = (...keys: readonly SettingDiagnosticKey[]): boolean => keys.some((key) => changedKeys.includes(key));
  return {
    semanticInvalidation: changedKeys.some((key) => HIERARCHY_ROLES.some((role) => key === `hierarchy.${role}`)) || has(...SEMANTIC_KEYS, "hierarchy.exclusions"),
    presentationFacets: has("showFullTagName", "noteTypeField", "primaryTagField", "tagStyleList", "baseNodeStyle.maxLabelLength"),
    searchTerms: has("showFullTagName", "renderAlias", "nameFields", "nodeTitleScript"),
    nodeVisuals: has("thumbnailProperty", "nodeImageProperty", "attachmentImageDisplay", "allowRemoteNodeImages"),
    render: changedKeys.length > 0,
    paintOnly: false,
    typographyOnly: changedKeys.length === 1 && changedKeys[0] === "typographyProfiles",
    changedKeys,
  };
}

/** Compare immutable projections, including changes made through managers or legacy imports. */
export function classifySettingsChange(before: SettingsPolicy, after: SettingsPolicy): SettingsEffects {
  const changed = SETTING_DIAGNOSTIC_KEYS.filter((key) => before.values[key] !== after.values[key]);
  const paintOnly = changed.length > 0 && changed.every(key => {
    if (!isColorAppearanceKey(key)) return false;
    try {
      const previous = before.values[key], next = after.values[key];
      const decodedPrevious: unknown = previous === undefined || previous === "undefined" ? undefined : JSON.parse(previous);
      const decodedNext: unknown = next === undefined || next === "undefined" ? undefined : JSON.parse(next);
      return encode(appearanceWithoutColors(key, decodedPrevious)) === encode(appearanceWithoutColors(key, decodedNext));
    } catch { return false; }
  });
  return { ...effectsForKeys(changed), paintOnly };
}

/** Style dictionaries and their matching order change presentation without invalidating requested semantic coverage. Mixed changes retain their existing refresh policy. */
export function isStyleOnlySettingsChange(effects: SettingsEffects): boolean {
  return effects.changedKeys.length > 0 && effects.changedKeys.every(
    /** Restrict the exception to the keys edited by the node and ontology style managers. */
    key => key === "tagNodeStyles" || key === "tagStyleList" || key === "hierarchyLinkStyles",
  );
}

/** Filter twice at trust boundaries; custom field names and values must never be exported. */
export function sanitizeChangedSettingKeys(value: unknown): SettingDiagnosticKey[] {
  if (!Array.isArray(value)) return [];
  return SETTING_DIAGNOSTIC_KEYS.filter((key) => value.includes(key));
}

/** One encoding per live immutable paired hierarchy/scalar policy; no mutable plugin settings are retained. */
const signatures = new WeakMap<SemanticHierarchy, Readonly<{values: ReturnType<typeof scalarSemanticValues>; encoded: string}>>();

/** Write format-5 bytes including metadata-only Date exclusions. The ontology owner retires paired projections on committed
 * edits; legacy mutable hierarchies and unsupported scalar shapes retain uncached encoding. */
export function encodeIndexSettingsSignature(settings: SettingsPolicyInput): string {
  const hierarchy = ontologyConfiguration(settings).hierarchy, values = scalarSemanticValues(settings);
  const reusable = settings.ontologyPairingVersion === 1 && typeof values.inferAllLinksAsFriends === "boolean"
    && typeof values.inverseInfer === "boolean" && typeof values.thumbnailProperty === "string" && typeof values.nodeImageProperty === "string";
  const cached = reusable ? signatures.get(hierarchy) : undefined;
  if (cached && SEMANTIC_KEYS.every(key => cached.values[key] === values[key])) return cached.encoded;
  const encoded = JSON.stringify({schema: 1, signatureVersion: 5, ...semanticValues(settings, hierarchy, values)});
  if (reusable) signatures.set(hierarchy, {values, encoded});
  return encoded;
}

export type SignatureCompatibility = Readonly<{
  compatible: boolean;
  reason: "compatible" | "signature-format-changed" | "semantic-settings-changed" | "signature-format-unknown";
  changedKeys: readonly SettingDiagnosticKey[];
  presentationChanged: boolean;
  /** Private upgrade input, never a diagnostic field. The host must reconcile the retired exclusion. */
  retiredFilepath?: string;
}>;

/** Validate recognized string-list fields without accepting unknown future signature shapes. */
function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/** Recognize old inference/mode signatures as semantic mismatches; historical graphs with excluded Date fields require reconciliation. */
export function compareIndexSettingsSignature(raw: unknown, current: SettingsPolicyInput): SignatureCompatibility {
  const unknown: SignatureCompatibility = { compatible: false, reason: "signature-format-unknown", changedKeys: [], presentationChanged: false };
  if (typeof raw !== "string") return unknown;
  let saved: unknown;
  try { saved = JSON.parse(raw); } catch { return unknown; }
  if (!isRecord(saved) || saved.schema !== 1 || !isRecord(saved.hierarchy)) return unknown;
  const legacy = saved.signatureVersion === undefined;
  if (!legacy && saved.signatureVersion !== 2 && saved.signatureVersion !== 3 && saved.signatureVersion !== 4 && saved.signatureVersion !== 5) return unknown;
  const common = ["schema", "hierarchy", "inferAllLinksAsFriends", "inverseInfer"];
  const legacyFields = ["showFullTagName", "noteTypeField", "primaryTagField", "tagStyleList", "maxLabelLength", "excalibrainFilepath"];
  const allowed = legacy ? [...common, ...legacyFields] : [...common, "signatureVersion", "thumbnailProperty", "nodeImageProperty",
    ...([3, 4, 5].includes(Number(saved.signatureVersion)) ? ["datePropertyRelations"] : [])];
  if (Object.keys(saved).some((key) => !allowed.includes(key))) return unknown;
  const hierarchy = saved.hierarchy;
  if (Object.keys(hierarchy).some((key) => ![...HIERARCHY_ROLES, "exclusions", "friends"].includes(key))) return unknown;
  if (HIERARCHY_ROLES.some((role) => !isStringList(role === "leftFriends" ? hierarchy.leftFriends ?? hierarchy.friends : hierarchy[role]))) return unknown;
  if (hierarchy.exclusions !== undefined && !isStringList(hierarchy.exclusions)) return unknown;
  if (hierarchy.friends !== undefined && !isStringList(hierarchy.friends)) return unknown;
  if (typeof saved.inferAllLinksAsFriends !== "boolean" || typeof saved.inverseInfer !== "boolean") return unknown;
  if (legacy) {
    if (typeof saved.showFullTagName !== "boolean" || typeof saved.noteTypeField !== "string" ||
      typeof saved.primaryTagField !== "string" || !isStringList(saved.tagStyleList) ||
      typeof saved.maxLabelLength !== "number" || !Number.isFinite(saved.maxLabelLength) ||
      (saved.excalibrainFilepath !== undefined && typeof saved.excalibrainFilepath !== "string")) return unknown;
  } else if (typeof saved.thumbnailProperty !== "string" || typeof saved.nodeImageProperty !== "string") return unknown;
  if (saved.signatureVersion === 3 && saved.datePropertyRelations !== "inferred" && saved.datePropertyRelations !== "ontology") return unknown;
  if ((saved.signatureVersion === 4 || saved.signatureVersion === 5) && saved.datePropertyRelations !== sanitizeDatePropertyRelations(saved.datePropertyRelations)) return unknown;
  if (saved.signatureVersion === 5 && !isStringList(hierarchy.exclusions)) return unknown;
  const currentPolicy = captureSettingsPolicy(current);
  const oldValues = { ...currentPolicy.values };
  oldValues["hierarchy.exclusions"] = encode(saved.signatureVersion === 5 ? hierarchy.exclusions : []);
  for (const role of HIERARCHY_ROLES) oldValues[`hierarchy.${role}`] = encode(role === "leftFriends" ? hierarchy.leftFriends ?? hierarchy.friends : hierarchy[role]);
  for (const key of SEMANTIC_KEYS) oldValues[key] = encode(key === "datePropertyRelations"
    // Historical mode values must stay distinct from every current role, never sanitize to Parent.
    ? saved.signatureVersion === 4 || saved.signatureVersion === 5 ? saved[key] : saved.signatureVersion === 3 ? saved[key] : "inferred"
    : saved[key] ?? (key === "thumbnailProperty" ? "thumbnail" : "node-image"));
  if (legacy) {
    for (const key of ["showFullTagName", "noteTypeField", "primaryTagField", "tagStyleList"] as const) oldValues[key] = encode(saved[key]);
    oldValues["baseNodeStyle.maxLabelLength"] = encode(saved.maxLabelLength);
  }
  const effects = classifySettingsChange({ values: oldValues }, currentPolicy);
  return {
    compatible: !effects.semanticInvalidation,
    reason: effects.semanticInvalidation ? "semantic-settings-changed" : legacy ? "signature-format-changed" : "compatible",
    changedKeys: effects.changedKeys,
    presentationChanged: legacy && effects.presentationFacets,
    ...(legacy && typeof saved.excalibrainFilepath === "string" && saved.excalibrainFilepath ? { retiredFilepath: saved.excalibrainFilepath } : {}),
  };
}
