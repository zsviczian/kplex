/** Package the same admitted publication as a local browser document. */
import {PUBLICATION_MAX_BYTES, publicationSearchPath, publicationThemePath} from "../../core/plex/publication";
import {offlineRuntimePath, publicationHtmlText, type PublicationDigest, type RuntimePack} from "./runtimePack";
import type {PublicationSite} from "./sitePackage";

type OfflineOptions = Readonly<{
  digest: PublicationDigest; base64: (bytes: Uint8Array<ArrayBuffer>) => string;
  signal: AbortSignal; current: () => boolean; yieldWork: () => Promise<void>; licensesLabel: string;
}>;

/** Keep one bound for hosted and offline downloads, including base64 overhead. */
export class OfflinePublicationLimit extends Error {}

/** Build the local HTML after review, keeping all note and media bytes inert in the source document. */
export async function offlinePublicationHtml(
  site: PublicationSite, pack: RuntimePack, options: OfflineOptions,
): Promise<readonly Uint8Array<ArrayBuffer>[]> {
  const script = pack.files.find(file => file.path === offlineRuntimePath)?.text.replace(/\r\n?/g, "\n");
  const css = pack.files.find(file => file.path === "runtime/compass.css")?.text;
  // HTML normalizes line endings before the CSP hash check. Reject markup boundaries in the trusted build inputs.
  if (!script || !css || /<\/script|<!--/i.test(script) || /<\/style/i.test(css) || script.includes("\0")) {
    throw new Error("Runtime pack does not support offline publication");
  }
  const encoder = new TextEncoder(), parts: Uint8Array<ArrayBuffer>[] = [];
  let size = 0, encodedSinceYield = 0;
  /** Accumulate encoded fragments without copying the entire document into a single string. */
  const append = (text: string): void => {
    const bytes = encoder.encode(text);
    size += bytes.byteLength;
    if (size > PUBLICATION_MAX_BYTES) throw new OfflinePublicationLimit("Offline publication exceeds package limit");
    parts.push(bytes);
  };
  /** Yielding and hashing must both retain the exact reviewed snapshot. */
  const checked = (): void => {
    options.signal.throwIfAborted();
    if (!options.current()) throw new Error("Publication review changed");
  };
  /** Encode on a byte boundary divisible by three so only the final block is padded. */
  const embed = async (path: string, bytes: Uint8Array<ArrayBuffer>): Promise<void> => {
    append(`<script type="application/octet-stream" data-kplex-resource="${path}">`);
    for (let offset = 0; offset < bytes.length; offset += 48 * 1024) {
      const block = bytes.subarray(offset, offset + 48 * 1024);
      append(options.base64(block));
      encodedSinceYield += block.byteLength;
      if (encodedSinceYield >= 768 * 1024) {
        encodedSinceYield = 0;
        await options.yieldWork();
        checked();
      }
    }
    append("</script>\n");
  };
  checked();
  const hex = await options.digest(encoder.encode(script));
  if (!/^[0-9a-f]{64}$/.test(hex)) throw new Error("Invalid runtime digest");
  const checksum = options.base64(Uint8Array.from(hex.match(/../g)!, pair => parseInt(pair, 16)));
  checked();
  append(`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${checksum}'; style-src 'unsafe-inline'; img-src blob:; media-src blob:; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>K-Plex</title>
<style>${css}</style></head><body class="kplex-publication-demo">
<div data-kplex-demo></div>\n`);
  const entries = new Map(site.files.map(file => [file.path, file.bytes]));
  const resources = site.manifest.resources.filter(({path}) =>
    path.startsWith("notes/") || path.startsWith("assets/") || path === publicationSearchPath || path === publicationThemePath);
  await embed("publication.json", encoder.encode(JSON.stringify({...site.manifest, resources})));
  for (const [index, {path}] of resources.entries()) {
    checked();
    const bytes = entries.get(path);
    if (!bytes) throw new Error("Missing reviewed resource");
    await embed(path, bytes);
    // Thousands of short notes may otherwise finish a chain of microtasks before the host can cancel.
    if ((index + 1) % 128 === 0) { await options.yieldWork(); checked(); }
  }
  const notices = pack.files.filter(file => file.path.startsWith("LICENSES/"));
  append(`<details class="kplex-publication-licenses"><summary>${publicationHtmlText(options.licensesLabel)}</summary>`);
  for (const notice of notices) append(`<h2>${publicationHtmlText(notice.path.slice(9, -4))}</h2><pre>${publicationHtmlText(notice.text)}</pre>`);
  append(`</details><script>${script}</script></body></html>\n`);
  checked();
  return parts;
}
