/** Package the same admitted publication as a local browser document. */
import {isOfflineContentPath, offlineResourceChunkBytes, offlineResourcePath, offlineResourceTemplate, PUBLICATION_MAX_BYTES} from "../../core/plex/publication";
import {publicationWebPolicy} from "../../core/plex/githubPreview";
import {offlineRuntimePath, publicationFaviconLink, publicationHtmlText, type PublicationDigest, type RuntimePack} from "./runtimePack";
import {publicationHasCanvasVideo, type PublicationSite, type StaticFile} from "./sitePackage";

type OfflineOptions = Readonly<{
  digest: PublicationDigest; base64: (bytes: Uint8Array<ArrayBuffer>) => string;
  signal: AbortSignal; current: () => boolean; yieldWork: () => Promise<void>; licensesLabel: string;
}>;

/** Keep one bound for hosted and offline downloads, including base64 overhead. */
export class OfflinePublicationLimit extends Error {}

/** Yielding and hashing must both retain the exact reviewed snapshot. */
function checkWork(options: OfflineOptions): void {
  options.signal.throwIfAborted();
  if (!options.current()) throw new Error("Publication review changed");
}

/** Bound actual output bytes before accumulating parts for either local format. */
function offlineBudget() {
  let size = 0;
  return (length: number): void => {
    size += length;
    if (size > PUBLICATION_MAX_BYTES) throw new OfflinePublicationLimit("Offline publication exceeds package limit");
  };
}

/** Match only content that can affect this offline reader or provide a verified download. */
function offlineContent(site: PublicationSite) {
  const resources = site.manifest.resources.filter(({path}) => isOfflineContentPath(path));
  const entries = new Map(site.files.map(file => [file.path, file]));
  return {manifest: {...site.manifest, resources}, files: resources.map(({path}) => {
    const file = entries.get(path);
    if (!file) throw new Error("Missing reviewed resource");
    return file;
  })};
}

/** Build the common shell, admitting only the packaged runtime as executable script. */
async function offlineShell(pack: RuntimePack, options: OfflineOptions, manifest: PublicationSite["manifest"], split = false) {
  const script = pack.files.find(file => file.path === offlineRuntimePath)?.text.replace(/\r\n?/g, "\n");
  const css = pack.files.find(file => file.path === "runtime/compass.css")?.text;
  // HTML normalizes line endings before the CSP hash check. Reject markup boundaries in the trusted build inputs.
  if (!script || !css || /<\/script|<!--/i.test(script) || /<\/style/i.test(css) || script.includes("\0")) {
    throw new Error("Runtime pack does not support offline publication");
  }
  checkWork(options);
  const hex = await options.digest(new TextEncoder().encode(script));
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error("Invalid runtime digest");
  const checksum = options.base64(Uint8Array.from(hex.match(/../g)!, pair => parseInt(pair, 16)));
  checkWork(options);
  // File URLs reject CORS reads. Split data is decoded through CSS, with no script permission for separate files.
  const localStyles = split ? " 'self'" : "";
  const transport = split ? `${offlineResourceTemplate}\n` : "";
  const web = publicationWebPolicy(manifest.nodes);
  const frames = web.frames ? " frame-src https: http:;" : publicationHasCanvasVideo(manifest.canvases) ? " frame-src https://www.youtube.com;" : "";
  const githubConnect = web.github ? ` connect-src ${web.github};` : "";
  const open = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${checksum}'; style-src 'unsafe-inline'${localStyles}; img-src blob: data:; media-src blob:; font-src data:; base-uri 'none'; form-action 'none'; object-src 'none';${frames}${githubConnect}">
${publicationFaviconLink}
<title>K-Plex</title>
<style>${css}</style></head><body class="kplex-publication-demo">
<div data-kplex-demo${split ? " data-kplex-local-folder" : ""}></div>\n${transport}`;
  const notices = pack.files.filter(file => file.path.startsWith("LICENSES/"));
  const fallback = pack.licenseDialog ? "" : `<details class="kplex-publication-licenses"><summary>${publicationHtmlText(options.licensesLabel)}</summary>${
    notices.map(notice => `<h2>${publicationHtmlText(notice.path.slice(9, -4))}</h2><pre>${publicationHtmlText(notice.text)}</pre>`).join("")
  }</details>`;
  const close = `${fallback}<script>${script}</script></body></html>\n`;
  return {open, close, notices};
}

/** Encode on complete 3-byte boundaries, pacing large media and collections of short notes alike. */
function offlineEncoding(options: OfflineOptions) {
  let sinceYield = 0, files = 0;
  return async (bytes: Uint8Array<ArrayBuffer>, write: (encoded: string, index: number) => void): Promise<void> => {
    checkWork(options);
    for (let offset = 0; offset < bytes.length; offset += offlineResourceChunkBytes) {
      const block = bytes.subarray(offset, offset + offlineResourceChunkBytes);
      write(options.base64(block), offset / offlineResourceChunkBytes);
      sinceYield += block.byteLength;
      if (sinceYield >= 768 * 1024) {
        sinceYield = 0;
        await options.yieldWork();
        checkWork(options);
      }
    }
    if (++files % 128 === 0) {await options.yieldWork(); checkWork(options);}
  };
}

/** Build the local HTML after review, keeping all note and media bytes inert in the source document. */
export async function offlinePublicationHtml(
  site: PublicationSite, pack: RuntimePack, options: OfflineOptions,
): Promise<readonly Uint8Array<ArrayBuffer>[]> {
  const shell = await offlineShell(pack, options, site.manifest);
  const {manifest, files} = offlineContent(site);
  const encoder = new TextEncoder(), parts: Uint8Array<ArrayBuffer>[] = [];
  const account = offlineBudget(), encode = offlineEncoding(options);
  /** Retain document fragments without copying the entire publication into a single string. */
  const append = (text: string): void => {
    const bytes = encoder.encode(text);
    account(bytes.byteLength);
    parts.push(bytes);
  };
  /** All interpolated paths are emitted by the manifest owner. Bytes remain base64 text. */
  const embed = async (path: string, bytes: Uint8Array<ArrayBuffer>): Promise<void> => {
    append(`<script type="application/octet-stream" data-kplex-resource="${path}">`);
    await encode(bytes, append);
    append("</script>\n");
  };
  append(shell.open);
  await embed("publication.json", encoder.encode(JSON.stringify(manifest)));
  for (const {path, bytes} of files) await embed(path, bytes);
  append(shell.close);
  checkWork(options);
  return parts;
}

/** Derive a split local publication from the same reviewed bytes without changing the hosted format.
 * Raw notes and assets are reusable outside the reader. Generated styles carry only base64 so the
 * reader can recover and verify the same bytes under file: without enabling local script loads. */
export async function offlinePublicationFolder(
  site: PublicationSite, pack: RuntimePack, options: OfflineOptions,
): Promise<readonly StaticFile[]> {
  if (!pack.offlineFolder) throw new Error("Runtime pack does not support offline folders");
  const shell = await offlineShell(pack, options, site.manifest, true);
  const {manifest, files} = offlineContent(site);
  const manifestText = JSON.stringify(manifest);
  const encoder = new TextEncoder(), account = offlineBudget(), encode = offlineEncoding(options);
  const output: StaticFile[] = [];
  /** Every raw or derived file counts against the resulting folder's total. */
  const add = (path: string, bytes: Uint8Array<ArrayBuffer>): void => {
    account(bytes.byteLength);
    output.push({path, bytes});
  };
  const manifestBytes = encoder.encode(manifestText);
  add(".nojekyll", new Uint8Array());
  add("publication.json", manifestBytes);
  const embedded: string[] = [];
  await encode(manifestBytes, block => {embedded.push(block);});
  add("index.html", encoder.encode(`${shell.open}<script type="application/octet-stream" data-kplex-resource="publication.json">${embedded.join("")}</script>\n${shell.close}`));
  for (const notice of shell.notices) add(notice.path, encoder.encode(notice.text));
  for (const {path, bytes} of files) {
    add(path, bytes);
    const lines = [`[data-kplex-local-bytes="${path}"] {`];
    await encode(bytes, (encoded, index) => {lines.push(`--kplex-file-${index}:"${encoded}";`);});
    lines.push("}");
    add(offlineResourcePath(path), encoder.encode(lines.join("\n")));
  }
  checkWork(options);
  return output;
}
