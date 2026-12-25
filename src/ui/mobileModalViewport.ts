/**
 * Fit a native Obsidian modal to the visible mobile WebView area. The software keyboard can
 * shrink VisualViewport without changing window.innerHeight or the modal container's height.
 * Keep this at the host shell; portable input components receive only their own geometry.
 */
export type MobileModalLayout = "fullscreen" | "floating";

/** Use the same visible area for fullscreen and draggable modal layouts. */
export function fitMobileModalToViewport(modalEl: HTMLElement, contentEl: HTMLElement, layout: MobileModalLayout): () => void {
  const ownerDocument = modalEl.ownerDocument;
  const ownerWindow = ownerDocument.defaultView;
  if (!ownerWindow || !ownerDocument.body.classList.contains("is-mobile")) return () => {};

  const layoutClass = `kplex-mobile-${layout}-modal`;
  modalEl.classList.add(layoutClass);
  const viewport = ownerWindow.visualViewport;
  let visibleHeight = viewport?.height ?? ownerWindow.innerHeight;
  let revealFrame: number | null = null;

  /** Reveal a clipped editor within the dialog without scrolling the vault or moving the card. */
  const revealFocusedEditor = (): void => {
    revealFrame = null;
    const active = ownerDocument.activeElement;
    if (!active || !contentEl.contains(active) || !active.matches('input[type="text"], textarea, [contenteditable="true"]')) return;
    const top = contentEl.getBoundingClientRect().top + contentEl.clientTop;
    const height = contentEl.clientHeight;
    const field = active.getBoundingClientRect();
    if (field.top >= top && field.bottom <= top + height) return;
    contentEl.scrollTop += field.top + field.height / 2 - (top + height / 2);
  };

  const update = () => {
    const current = ownerWindow.visualViewport;
    const nextHeight = current?.height ?? ownerWindow.innerHeight;
    modalEl.setCssProps({
      "--kplex-visible-left": `${current?.offsetLeft ?? 0}px`,
      "--kplex-visible-top": `${current?.offsetTop ?? 0}px`,
      "--kplex-visible-width": `${current?.width ?? ownerWindow.innerWidth}px`,
      "--kplex-visible-height": `${nextHeight}px`,
    });
    // A keyboard resize can clip a lower input after the browser has already focused it.
    if (layout === "floating" && nextHeight < visibleHeight && revealFrame === null) {
      revealFrame = ownerWindow.requestAnimationFrame(revealFocusedEditor);
    }
    visibleHeight = nextHeight;
  };

  update();
  viewport?.addEventListener("resize", update);
  viewport?.addEventListener("scroll", update);
  ownerWindow.addEventListener("resize", update);
  return () => {
    if (revealFrame !== null) ownerWindow.cancelAnimationFrame(revealFrame);
    viewport?.removeEventListener("resize", update);
    viewport?.removeEventListener("scroll", update);
    ownerWindow.removeEventListener("resize", update);
    modalEl.classList.remove(layoutClass);
  };
}
