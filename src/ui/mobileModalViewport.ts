/**
 * Fit a native Obsidian modal to the visible mobile WebView area. The software keyboard can
 * shrink VisualViewport without changing window.innerHeight or the modal container's height.
 * Keep this at the host shell; portable input components receive only their own geometry.
 */
export type MobileModalLayout = "fullscreen" | "floating";

/** Use the same visible area for fullscreen and draggable modal layouts. */
export function fitMobileModalToViewport(modalEl: HTMLElement, layout: MobileModalLayout): () => void {
  const ownerDocument = modalEl.ownerDocument;
  const ownerWindow = ownerDocument.defaultView;
  if (!ownerWindow || !ownerDocument.body.classList.contains("is-mobile")) return () => {};

  const layoutClass = `kplex-mobile-${layout}-modal`;
  modalEl.classList.add(layoutClass);
  const viewport = ownerWindow.visualViewport;
  const update = () => {
    const current = ownerWindow.visualViewport;
    modalEl.setCssProps({
      "--kplex-visible-left": `${current?.offsetLeft ?? 0}px`,
      "--kplex-visible-top": `${current?.offsetTop ?? 0}px`,
      "--kplex-visible-width": `${current?.width ?? ownerWindow.innerWidth}px`,
      "--kplex-visible-height": `${current?.height ?? ownerWindow.innerHeight}px`,
    });
  };

  update();
  viewport?.addEventListener("resize", update);
  viewport?.addEventListener("scroll", update);
  ownerWindow.addEventListener("resize", update);
  return () => {
    viewport?.removeEventListener("resize", update);
    viewport?.removeEventListener("scroll", update);
    ownerWindow.removeEventListener("resize", update);
    modalEl.classList.remove(layoutClass);
  };
}
