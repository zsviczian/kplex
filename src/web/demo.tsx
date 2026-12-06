import {createRoot} from "react-dom/client";
import {mountStandaloneCompass} from "./mount";
import {compassControls} from "../lang/webPublication";
import {fetchManifest} from "./resources";

declare const __KPLEX_CDN_CSS__: string | undefined;

const element = document.querySelector<HTMLElement>("[data-kplex-demo]");
if (element) {
  // The moving CDN entry carries its own stylesheet so both come from the same release.
  if (typeof __KPLEX_CDN_CSS__ === "string") {
    const owner = element.ownerDocument;
    const view = owner.defaultView;
    if (view) {
      const styles = new view.CSSStyleSheet();
      styles.replaceSync(__KPLEX_CDN_CSS__);
      owner.adoptedStyleSheets = [...owner.adoptedStyleSheets, styles];
    }
  }
  openStandalonePublication(element);
}

/** Load from the page's path whether the script is next to it or in a pinned runtime directory. */
function openStandalonePublication(container: HTMLElement) {
  const owner = container.ownerDocument.defaultView;
  if (!owner) return;
  const manifestUrl = new URL("./publication.json", container.ownerDocument.baseURI);
  const controller = new owner.AbortController();
  let mount: ReturnType<typeof mountStandaloneCompass> | undefined;
  let status: ReturnType<typeof createRoot> | undefined = createRoot(container);
  const open = async () => {
    status?.render(<p className="kplex-publication-opening" role="status">{compassControls.loading}</p>);
    try {
      const fixture = await fetchManifest(owner, manifestUrl, controller.signal);
      controller.signal.throwIfAborted();
      status?.unmount();
      status = undefined;
      mount = mountStandaloneCompass(container, fixture, manifestUrl);
    } catch {
      if (controller.signal.aborted) return;
      status ??= createRoot(container);
      status.render(<p className="kplex-publication-opening" role="alert">
        {owner.crypto.subtle ? compassControls.loadFailed : compassControls.insecure}{" "}
        <button type="button" autoFocus onClick={() => {void open();}}>{compassControls.retry}</button>
      </p>);
    }
  };
  owner.addEventListener("pagehide", event => {
    if (!event.persisted) {controller.abort(); status?.unmount(); mount?.dispose();}
  });
  void open();
}
