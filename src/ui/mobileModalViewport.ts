/**
 * Fit a native Obsidian modal to the visible mobile WebView area. The software keyboard can
 * shrink VisualViewport without changing window.innerHeight or the modal container's height.
 * Keep this at the host shell; portable input components receive only their own geometry.
 */
import { enableDraggableDialog } from "./components/DraggableDialog";

/** Fit a form that fills the usable mobile viewport. */
export function fitMobileModalToViewport(modalEl: HTMLElement): () => void {
  const ownerDocument = modalEl.ownerDocument;
  const ownerWindow = ownerDocument.defaultView;
  if (!ownerWindow || !ownerDocument.body.classList.contains("is-mobile")) return () => {};

  const layoutClass = "kplex-mobile-fullscreen-modal";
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

/** Keep native placement on compact screens and enable title dragging when the form has room. */
export function bindAdaptiveModalViewport(modalEl: HTMLElement, contentEl: HTMLElement, titleEl: HTMLElement, containerEl: HTMLElement): () => void {
  const doc = modalEl.ownerDocument, view = doc.defaultView;
  if (!view) return () => {};
  const mobile = doc.body.classList.contains("is-mobile"), viewport = view.visualViewport;
  const container = modalEl.parentElement === containerEl && containerEl.classList.contains("modal-container") ? containerEl : null;
  const editable = 'input[type="text"], textarea, [contenteditable="true"]';
  // Smaller differences can be the native status/navigation insets with the keyboard closed.
  const minimumKeyboardResize = 72;
  const variables = {left: "--kplex-visible-left", top: "--kplex-visible-top", width: "--kplex-visible-width", height: "--kplex-visible-height"};
  let releaseDrag: (() => void) | null = null, frame: number | null = null;
  let layoutWidth = view.innerWidth, normalHeight = view.innerHeight, keyboardOpen = false;
  let bounds = {left: 0, top: 0, width: view.innerWidth, height: view.innerHeight};
  let scroll: {before: number; after: number} | null = null;
  const focusedEditor = () => {
    const active = doc.activeElement;
    return active && contentEl.contains(active) && active.matches(editable) ? active : null;
  };

  /** Restore scroll that we applied for the keyboard, while preserving manual scrolling. */
  const adjustScroll = (): void => {
    frame = null;
    const max = Math.max(0, contentEl.scrollHeight - contentEl.clientHeight);
    const current = contentEl.scrollTop;
    const owned = scroll && Math.abs(current - Math.min(scroll.after, max)) < 1;
    if (!keyboardOpen) {
      if (owned && scroll) contentEl.scrollTop = scroll.before;
      scroll = null;
      return;
    }
    const field = focusedEditor()?.getBoundingClientRect();
    if (!field) return;
    const top = contentEl.getBoundingClientRect().top + contentEl.clientTop, height = contentEl.clientHeight;
    if (field.top >= top && field.bottom <= top + height) return;
    contentEl.scrollTop += field.top + field.height / 2 - (top + height / 2);
    scroll = {before: owned && scroll ? scroll.before : current, after: contentEl.scrollTop};
  };

  const update = (): void => {
    const widthChanged = view.innerWidth !== layoutWidth;
    layoutWidth = view.innerWidth;
    // Obsidian's native Android sheet may signal occlusion in CSS without shrinking VisualViewport.
    const nativeStyle = mobile ? view.getComputedStyle(modalEl) : null;
    const nativeInset = Math.max(0, Number.parseFloat(nativeStyle?.getPropertyValue("--keyboard-height") ?? "") || 0);
    const safeTop = Number.parseFloat(nativeStyle?.getPropertyValue("--safe-area-inset-top") ?? "") || 0;
    const layoutHeight = view.innerHeight, visualHeight = viewport?.height ?? layoutHeight;
    if (widthChanged || layoutHeight > normalHeight || (!nativeInset && !keyboardOpen && !focusedEditor())) normalHeight = layoutHeight;
    const visualTop = viewport?.offsetTop ?? 0, top = Math.max(visualTop, safeTop);
    const visualBottom = visualTop + visualHeight;
    const bottom = nativeInset ? Math.min(visualBottom, normalHeight - nativeInset) : visualBottom;
    const next = {left: viewport?.offsetLeft ?? 0, top, width: viewport?.width ?? layoutWidth, height: Math.max(0, bottom - top)};
    const changed = next.height !== bounds.height || next.top !== bounds.top || next.width !== bounds.width || next.left !== bounds.left;
    const wasOpen = keyboardOpen;
    keyboardOpen = mobile && (nativeInset > 0 || layoutHeight - visualHeight >= minimumKeyboardResize ||
      (normalHeight - layoutHeight >= minimumKeyboardResize && (Boolean(focusedEditor()) || wasOpen)));
    bounds = next;
    // The form is up to 680 px wide. Keep room around it and for a useful vertical drag range.
    const draggable = !doc.body.classList.contains("is-phone") && next.width >= 720 && next.height >= 480;
    if (draggable && !releaseDrag) releaseDrag = enableDraggableDialog({modalEl, handleEl: titleEl, getViewportBounds: () => bounds, viewportElement: container ?? undefined});
    if (!draggable && releaseDrag) {releaseDrag(); releaseDrag = null;}
    if (!mobile) return;

    modalEl.classList.toggle("kplex-keyboard-viewport", keyboardOpen);
    container?.classList.toggle("kplex-adaptive-keyboard-container", keyboardOpen);
    const values = {[variables.left]: `${next.left}px`, [variables.top]: `${next.top}px`, [variables.width]: `${next.width}px`, [variables.height]: `${next.height}px`};
    modalEl.setCssProps(values);
    if (keyboardOpen) container?.setCssProps(values);
    if ((changed || keyboardOpen !== wasOpen) && (keyboardOpen || wasOpen) && frame === null) frame = view.requestAnimationFrame(adjustScroll);
  };

  if (mobile) modalEl.classList.add("kplex-mobile-adaptive-modal");
  if (container) modalEl.classList.add("kplex-in-modal-container");
  // Native keyboard insets can change on either root without dispatching a window resize.
  const keyboardObserver = mobile ? new view.MutationObserver(update) : null;
  keyboardObserver?.observe(doc.body, {attributes: true, attributeFilter: ["style", "class"]});
  keyboardObserver?.observe(doc.documentElement, {attributes: true, attributeFilter: ["style"]});
  viewport?.addEventListener("resize", update);
  viewport?.addEventListener("scroll", update);
  view.addEventListener("resize", update);
  const release = (): void => {
    releaseDrag?.(); releaseDrag = null;
    if (frame !== null) view.cancelAnimationFrame(frame);
    keyboardObserver?.disconnect();
    viewport?.removeEventListener("resize", update);
    viewport?.removeEventListener("scroll", update);
    view.removeEventListener("resize", update);
    view.removeEventListener("pagehide", release);
    modalEl.classList.remove("kplex-mobile-adaptive-modal", "kplex-keyboard-viewport", "kplex-in-modal-container");
    container?.classList.remove("kplex-adaptive-keyboard-container");
    for (const variable of Object.values(variables)) {
      modalEl.style.removeProperty(variable);
      container?.style.removeProperty(variable);
    }
  };
  view.addEventListener("pagehide", release);
  update();
  return release;
}
