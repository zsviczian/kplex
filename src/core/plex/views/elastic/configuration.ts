/** Elastic Canvas configuration belongs to the existing shared view settings queue. */
import type {PlexViewConfigurationSchema} from "../configuration";

export const ELASTIC_VIEW_ID = "elastic";
export const ELASTIC_DEFAULT_FOLDER = "K-Plex Canvases";
export type ElasticParallelEditing = "ask" | "lock" | "allow";

/** Accept canonical vault-relative folder syntax. Native collisions are checked only on save. */
function validElasticFolder(value: unknown): boolean {
  if (value === "/") return true;
  if (typeof value !== "string" || value.length === 0 || value.length > 512 || value !== value.trim()
    || /[\\:<>"|?*]/.test(value)) return false;
  for (const char of value) if (char.charCodeAt(0) < 32) return false;
  return value.split("/").every(/** Vault paths cannot use empty or relative traversal segments. */
    part => part !== "" && part !== "." && part !== "..");
}

/** These settings alter coordination or scene presentation without invalidating the index. */
export const elasticConfigurationSchema: PlexViewConfigurationSchema = {version: 1, fields: {
  folder: {defaultValue: ELASTIC_DEFAULT_FOLDER, validate: validElasticFolder},
  autosave: {defaultValue: false, validate: /** Named drafts require an explicit opt-in before writing their Canvas file. */
    value => typeof value === "boolean"},
  parallelEditing: {defaultValue: "ask", validate: /** Remember exactly the selected overlap behavior. */
    value => value === "ask" || value === "lock" || value === "allow"},
  attenuation: {defaultValue: 1, validate: /** Zero moves only the grabbed card. One keeps the branch rigid. */
    value => typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 1},
  alwaysShowGates: {defaultValue: false, validate: /** The shared canvas owns presentation until a user opts into permanent gates. */
    value => typeof value === "boolean"},
}};
