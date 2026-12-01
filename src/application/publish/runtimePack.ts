/** Validates the independently built files copied into a static publication. */

export const RUNTIME_PACK_MAX_BYTES = 16 * 1024 * 1024;
export const WEB_RUNTIME_PACKAGE_NAME = "@zsviczian/kplex-web";
export const WEB_RUNTIME_PACK_ENTRY = "runtime-pack.json";
export const offlineRuntimePath = "runtime/offline.js";
export const jsDelivrPackages = "https://cdn.jsdelivr.net/npm/";

const requiredFiles = [
  "runtime/demo.js", "runtime/compass.js", "runtime/compass.css",
  "LICENSES/K-Plex.txt", "LICENSES/React.txt", "LICENSES/ReactDOM.txt", "LICENSES/Scheduler.txt", "LICENSES/Source.txt",
];

const runtimePath = /^runtime\/(?:compass\.css|(?:compass|demo|chunk(?:-[a-zA-Z0-9]+)?)\.js(?:\.LEGAL\.txt)?)$/;
const releaseVersion = /^\d+\.\d+\.\d+$/;
const sha256 = /^[0-9a-f]{64}$/;

export type RuntimeFile = Readonly<{path: string; bytes: number; sha256: string; text: string}>;
export type RuntimePack = Readonly<{schema: 1; version: string; offlineFolder?: true; colorModes?: true; pins?: true; files: readonly RuntimeFile[]}>;
export type CdnRuntime = Readonly<{version: string; packageVersion: string; colorModes?: true; pins?: true; cssIntegrity: string; scriptIntegrity: string}>;
export type SiteRuntime = RuntimePack | CdnRuntime;
export type PublicationDigest = (bytes: Uint8Array<ArrayBuffer>) => Promise<string>;
type PackFailure = "format" | "version" | "limit" | "integrity";

/** Use only published, verified immutable packages for the no-download hosted export. */
export function officialCdnRuntime(version: string): CdnRuntime | undefined {
  if (version !== "0.4.6") return undefined;
  return {version, packageVersion: "0.0.1",
    cssIntegrity: "sha256-rldbgzN0Z3JKiv+jNoQlJtki4pgrul0I/3SPzu9Ntm8=",
    scriptIntegrity: "sha256-WT/gpuMrEWkfyhdxUn1DUCt1Il20kPYskltCgM2RNCM="};
}

/** Map the manifest compatibility version to the npm package release used for pack downloads. */
export function officialRuntimePackageVersion(version: string): string {
  return officialCdnRuntime(version)?.packageVersion ?? version;
}

export class RuntimePackError extends Error {
  readonly reason: PackFailure;

  /** Keep file content and paths out of author-facing validation errors. */
  constructor(reason: PackFailure) {
    super(reason);
    this.reason = reason;
  }
}

/** Reject malformed, oversized, incompatible, duplicate or incomplete local runtime packs. */
export async function readRuntimePack(raw: unknown, expectedVersion: string, digest: PublicationDigest, signal?: AbortSignal): Promise<RuntimePack> {
  if (!raw || typeof raw !== "object" || !("schema" in raw) || raw.schema !== 1
    || !("version" in raw) || typeof raw.version !== "string" || !releaseVersion.test(raw.version)
    || !("files" in raw) || !Array.isArray(raw.files)) throw new RuntimePackError("format");
  if (raw.version !== expectedVersion) throw new RuntimePackError("version");
  if (raw.files.length > 40) throw new RuntimePackError("limit");
  const encoder = new TextEncoder(), names = new Set<string>(), paths = new Set<string>(), files: RuntimeFile[] = [];
  let total = 0;
  for (const input of raw.files as unknown[]) {
    signal?.throwIfAborted();
    if (!input || typeof input !== "object" || !("path" in input) || typeof input.path !== "string"
      || !("text" in input) || typeof input.text !== "string" || !("bytes" in input) || !Number.isSafeInteger(input.bytes)
      || !("sha256" in input) || typeof input.sha256 !== "string" || !sha256.test(input.sha256)) throw new RuntimePackError("format");
    const {path, text} = input;
    const folded = path.toLowerCase();
    if ((!runtimePath.test(path) && path !== offlineRuntimePath && !requiredFiles.includes(path)) || names.has(folded)) throw new RuntimePackError("format");
    if (text.length > RUNTIME_PACK_MAX_BYTES) throw new RuntimePackError("limit");
    const bytes = encoder.encode(text);
    total += bytes.byteLength;
    if (total > RUNTIME_PACK_MAX_BYTES) throw new RuntimePackError("limit");
    if (!bytes.byteLength || input.bytes !== bytes.byteLength || await digest(bytes) !== input.sha256) throw new RuntimePackError("integrity");
    names.add(folded);
    paths.add(path);
    files.push({path, text, bytes: bytes.byteLength, sha256: input.sha256});
  }
  if (!requiredFiles.every(path => paths.has(path))) throw new RuntimePackError("format");
  const offlineFolder = "offlineFolder" in raw ? raw.offlineFolder : undefined;
  const colorModes = "colorModes" in raw ? raw.colorModes : undefined;
  const pins = "pins" in raw ? raw.pins : undefined;
  if (offlineFolder !== undefined && (offlineFolder !== true || !paths.has(offlineRuntimePath))) throw new RuntimePackError("format");
  if (colorModes !== undefined && colorModes !== true || pins !== undefined && pins !== true) throw new RuntimePackError("format");
  signal?.throwIfAborted();
  return {schema: 1, version: raw.version, ...(offlineFolder && {offlineFolder}), ...(colorModes && {colorModes}), ...(pins && {pins}),
    files: files.sort((left, right) => left.path < right.path ? -1 : Number(left.path > right.path))};
}

/** Escape supplied text before placing it in ordinary generated HTML content. */
export function publicationHtmlText(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

/** Bootstrap relative data with either bundled files or a single pinned, credential-free CDN package. */
export function publicationShell(previewHint = "", runtime?: CdnRuntime): string {
  const cdn = runtime && officialCdnRuntime(runtime.version);
  if (runtime && !cdn) throw new RuntimePackError("version");
  const base = cdn ? `${jsDelivrPackages}${WEB_RUNTIME_PACKAGE_NAME}@${cdn.packageVersion}/` : "./runtime/";
  const originPolicy = cdn ? ` ${base}` : "";
  const cssIntegrity = cdn ? ` crossorigin="anonymous" integrity="${cdn.cssIntegrity}"` : "";
  const scriptIntegrity = cdn ? ` crossorigin="anonymous" integrity="${cdn.scriptIntegrity}"` : "";
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'${originPolicy}; style-src 'self' 'unsafe-inline'${originPolicy}; img-src 'self' blob:; media-src 'self' blob:; font-src 'self' data:; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'">
  <title>K-Plex</title>
  <link rel="stylesheet" href="${base}compass.css"${cssIntegrity}>
</head>
<body class="kplex-publication-demo">
  <div data-kplex-demo><p class="kplex-publication-opening" role="status">${publicationHtmlText(previewHint)}</p></div>
  <script type="module" src="${base}demo.js"${scriptIntegrity}></script>
</body>
</html>
`;
}
