/** Open double-clickable publications with inline or verified split-file resource transport. */
import {createRoot} from "react-dom/client";
import {isPublicationPath, offlineResourceChunkBytes, offlineResourcePath, offlineResourceTemplate, PUBLICATION_MANIFEST_MAX_BYTES} from "../core/plex/publication";
import {compassControls} from "../lang/webPublication";
import {mountOfflineCompass} from "./mount";
import {offlineNodeAddress} from "./navigation";
import {publicationResources} from "./resources";

const element = document.querySelector<HTMLElement>("[data-kplex-demo]");
if (element) openOfflinePublication(element);

/** Treat inline records and file resources as bytes and pass them through the regular verifier. */
function openOfflinePublication(container: HTMLElement): void {
  const document = container.ownerDocument, owner = document.defaultView;
  if (!owner) return;
  try {
    const split = container.hasAttribute("data-kplex-local-folder");
    // Earlier exporters can use a newer pack. Parse the same static markup in an inert document
    // when the older shell lacks the template. Publication content never supplies this markup.
    const templateSelector = "template[data-kplex-file-transport]";
    const transport = split ? (document.querySelector<HTMLTemplateElement>(templateSelector)
      ?? new owner.DOMParser().parseFromString(offlineResourceTemplate, "text/html").querySelector<HTMLTemplateElement>(templateSelector)) : null;
    if (split && !transport) throw new Error("Offline publication transport is unavailable");
    const entries = new Map<string, HTMLScriptElement>();
    for (const script of Array.from(document.querySelectorAll<HTMLScriptElement>('script[type="application/octet-stream"][data-kplex-resource]'))) {
      const path = script.dataset.kplexResource;
      if ((!isPublicationPath(path) && path !== "publication.json") || entries.has(path) || entries.size >= 40_000) {
        throw new Error("Invalid offline publication resource");
      }
      entries.set(path, script);
    }
    /** Check encoded length before making the browser allocate a decoded buffer. */
    const bytes = (path: string, limit: number): Uint8Array<ArrayBuffer> => {
      const encoded = entries.get(path)?.textContent;
      if (encoded === undefined || encoded === null || encoded.length > Math.ceil(limit / 3) * 4) throw new Error("Offline resource unavailable");
      const raw = owner.atob(encoded);
      if (raw.length > limit) throw new Error("Offline resource exceeds its declared size");
      const result = new Uint8Array(raw.length);
      for (let index = 0; index < raw.length; index++) result[index] = raw.charCodeAt(index);
      return result;
    };
    const fixture: unknown = JSON.parse(new TextDecoder("utf-8", {fatal: true}).decode(bytes("publication.json", PUBLICATION_MANIFEST_MAX_BYTES)));
    const overlay = mountOfflineCompass(container, fixture, manifest => publicationResources(owner, new URL(owner.location.href), manifest,
      async (path, limit, signal) => {
        signal.throwIfAborted();
        return transport ? localFileBytes(document, transport, path, limit, signal) : bytes(path, limit);
      },
      owner.location.protocol === "file:" ? offlineNodeAddress : undefined));
    owner.addEventListener("pagehide", function dispose(event) {
      if (event.persisted) return;
      owner.removeEventListener("pagehide", dispose);
      overlay.dispose();
    });
  } catch {
    createRoot(container).render(<p className="kplex-publication-opening" role="alert">{compassControls.loadFailed}</p>);
  }
}

/** Read a strictly bounded local transport file without granting script execution or file fetch access.
 * A closed shadow root confines stylesheet rules to this disposable reader. The caller checks the
 * manifest digest before using any recovered note, search, theme or media bytes. */
async function localFileBytes(document: Document, transport: HTMLTemplateElement, path: string, limit: number,
  signal: AbortSignal): Promise<Uint8Array<ArrayBuffer>> {
  const owner = document.defaultView;
  if (!owner) throw new Error("Offline publication window is unavailable");
  signal.throwIfAborted();
  // Import markup from the offline document into its live realm before constructing the shadow root.
  const markup = document.importNode(transport.content, true);
  const wrapper = markup.querySelector<HTMLDivElement>("div[hidden]");
  const host = wrapper?.querySelector("div");
  const probe = host?.querySelector("span");
  const link = host?.querySelector("link");
  if (!wrapper || !host || !probe || !link) throw new Error("Invalid offline publication transport");
  probe.setAttribute("data-kplex-local-bytes", path);
  const shadow = host.attachShadow({mode: "closed"});
  shadow.append(probe, link);
  const href = new URL(offlineResourcePath(path), owner.location.href).href;
  /** Release a pending stylesheet load on either browser settlement or note retirement. */
  const settle = () => new Promise<void>((resolve, reject) => {
    /** Retire only this pending file load when it settles or its note is replaced. */
    const finish = (error?: Error): void => {
      owner.clearTimeout(deadline);
      signal.removeEventListener("abort", abort);
      link.onload = link.onerror = null;
      if (error) reject(error); else resolve();
    };
    /** Settle before disposing the DOM even if a local file is missing. */
    const abort = (): void => finish(new Error("Offline resource load cancelled"));
    const deadline = owner.setTimeout(/** Bound a file dialog, slow device or missing resource. */
      () => finish(new Error("Offline resource did not load")), 30_000);
    signal.addEventListener("abort", abort, {once: true});
    link.onload = /** Read computed data only after the scoped stylesheet applies. */ () => finish();
    link.onerror = /** Missing or blocked path results in a resource failure. */ () => finish(new Error("Offline resource unavailable"));
    link.href = href;
    document.body.append(wrapper);
  });
  try {
    await settle();
    signal.throwIfAborted();
    const style = owner.getComputedStyle(probe), bytes = new Uint8Array(limit);
    for (let offset = 0; offset < limit; offset += offlineResourceChunkBytes) {
      const size = Math.min(offlineResourceChunkBytes, limit - offset);
      const quoted = style.getPropertyValue(`--kplex-file-${offset / offlineResourceChunkBytes}`).trim();
      if (!quoted.startsWith('"') || !quoted.endsWith('"') || quoted.length !== Math.ceil(size / 3) * 4 + 2) {
        throw new Error("Invalid offline resource data block");
      }
      const decoded = owner.atob(quoted.slice(1, -1));
      if (decoded.length !== size) throw new Error("Offline resource data block size mismatch");
      for (let index = 0; index < size; index++) bytes[offset + index] = decoded.charCodeAt(index);
    }
    return bytes;
  } finally {wrapper.remove();}
}
