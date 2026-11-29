/** Open a self-contained publication from bytes carried by the owning document. */
import {isPublicationPath, PUBLICATION_MANIFEST_MAX_BYTES} from "../core/plex/publication";
import {compassControls} from "../lang/webPublication";
import {mountOfflineCompass} from "./mount";
import {offlineNodeAddress} from "./navigation";
import {publicationResources} from "./resources";

const element = document.querySelector<HTMLElement>("[data-kplex-demo]");
if (element) openOfflinePublication(element);

/** Treat detached note and asset tags as bytes and pass them through the regular resource verifier. */
function openOfflinePublication(container: HTMLElement): void {
  const document = container.ownerDocument, owner = document.defaultView;
  if (!owner) return;
  try {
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
      async (path, limit, signal) => {signal.throwIfAborted(); return bytes(path, limit);},
      owner.location.protocol === "file:" ? offlineNodeAddress : undefined));
    owner.addEventListener("pagehide", function dispose(event) {
      if (event.persisted) return;
      owner.removeEventListener("pagehide", dispose);
      overlay.dispose();
    });
  } catch {
    const message = document.createElement("p");
    message.className = "kplex-publication-opening";
    message.setAttribute("role", "alert");
    message.textContent = compassControls.loadFailed;
    container.replaceChildren(message);
  }
}
