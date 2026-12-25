/**
 * Fit a native Obsidian modal to the visible mobile WebView area. The software keyboard can
 * shrink VisualViewport without changing window.innerHeight or the modal container's height.
 * Keep this at the host shell; portable input components receive only their own geometry.
 */
import { enableDraggableDialog } from "./components/DraggableDialog";

/** Use the native phone layout, including when a phone is in landscape. */
export function usesPhoneModalLayout(doc: Document): boolean {
  const classes = doc.body.classList;
  return classes.contains("is-phone") || (classes.contains("is-mobile") && !classes.contains("is-tablet") && (doc.defaultView?.innerWidth ?? 0) < 600);
}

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

/** Fill the phone viewport and enable title dragging when a larger form has room. */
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
  let touch: {id: number; released: boolean} | null = null, touchTimer: number | null = null;
  let pendingLayout = false, pendingScroll = false;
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
    if (touch) {pendingScroll = true; return;}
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
    // Blurring a text field can resize the WebView between pointer-down and the synthesized click.
    // Keep the phone's hit targets in place until the current touch has finished activating them.
    if (touch) {pendingLayout = true; return;}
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
    const phone = mobile && usesPhoneModalLayout(doc);
    const draggable = !phone && next.width >= 720 && next.height >= 480;
    if (draggable && !releaseDrag) releaseDrag = enableDraggableDialog({modalEl, handleEl: titleEl, getViewportBounds: () => bounds, viewportElement: container ?? undefined});
    if (!draggable && releaseDrag) {releaseDrag(); releaseDrag = null;}
    if (!mobile) return;

    modalEl.classList.toggle("kplex-phone-adaptive-modal", phone);
    modalEl.classList.toggle("kplex-keyboard-viewport", keyboardOpen);
    container?.classList.toggle("kplex-adaptive-keyboard-container", keyboardOpen && !phone);
    const values = {[variables.left]: `${next.left}px`, [variables.top]: `${next.top}px`, [variables.width]: `${next.width}px`, [variables.height]: `${next.height}px`};
    modalEl.setCssProps(values);
    if (keyboardOpen && !phone) container?.setCssProps(values);
    if ((changed || keyboardOpen !== wasOpen) && (keyboardOpen || wasOpen) && frame === null) frame = view.requestAnimationFrame(adjustScroll);
  };

  const finishTouch = (): void => {
    touchTimer = null;
    touch = null;
    if (pendingLayout) {pendingLayout = false; update();}
    if (pendingScroll && frame === null) frame = view.requestAnimationFrame(adjustScroll);
    pendingScroll = false;
  };
  const scheduleTouchFinish = (delay: number): void => {
    if (touchTimer !== null) view.clearTimeout(touchTimer);
    touchTimer = view.setTimeout(finishTouch, delay);
  };
  const onTouchStart = (event: PointerEvent): void => {
    if (event.pointerType !== "touch" || !event.isPrimary || !modalEl.classList.contains("kplex-phone-adaptive-modal") || !modalEl.contains(event.target as Node)) return;
    if (touchTimer !== null) {view.clearTimeout(touchTimer); touchTimer = null;}
    touch = {id: event.pointerId, released: false};
  };
  const onTouchEnd = (event: PointerEvent): void => {
    if (!touch || event.pointerId !== touch.id) return;
    touch.released = true;
    // A scroll or cancelled touch has no click. Older WebViews may defer a real tap's click.
    scheduleTouchFinish(event.type === "pointercancel" ? 0 : 350);
  };
  const onTouchClick = (): void => {if (touch?.released) scheduleTouchFinish(0);};
  const onWindowBlur = (): void => {if (touch) scheduleTouchFinish(0);};

  if (mobile) modalEl.classList.add("kplex-mobile-adaptive-modal");
  if (container) modalEl.classList.add("kplex-in-modal-container");
  // Native keyboard insets can change on either root without dispatching a window resize.
  const keyboardObserver = mobile ? new view.MutationObserver(update) : null;
  keyboardObserver?.observe(doc.body, {attributes: true, attributeFilter: ["style", "class"]});
  keyboardObserver?.observe(doc.documentElement, {attributes: true, attributeFilter: ["style"]});
  if (mobile) {
    doc.addEventListener("pointerdown", onTouchStart, true);
    doc.addEventListener("pointerup", onTouchEnd, true);
    doc.addEventListener("pointercancel", onTouchEnd, true);
    doc.addEventListener("click", onTouchClick, true);
    view.addEventListener("blur", onWindowBlur);
  }
  viewport?.addEventListener("resize", update);
  viewport?.addEventListener("scroll", update);
  view.addEventListener("resize", update);
  const release = (): void => {
    releaseDrag?.(); releaseDrag = null;
    if (frame !== null) view.cancelAnimationFrame(frame);
    if (touchTimer !== null) view.clearTimeout(touchTimer);
    keyboardObserver?.disconnect();
    viewport?.removeEventListener("resize", update);
    viewport?.removeEventListener("scroll", update);
    view.removeEventListener("resize", update);
    view.removeEventListener("pagehide", release);
    doc.removeEventListener("pointerdown", onTouchStart, true);
    doc.removeEventListener("pointerup", onTouchEnd, true);
    doc.removeEventListener("pointercancel", onTouchEnd, true);
    doc.removeEventListener("click", onTouchClick, true);
    view.removeEventListener("blur", onWindowBlur);
    modalEl.classList.remove("kplex-mobile-adaptive-modal", "kplex-phone-adaptive-modal", "kplex-keyboard-viewport", "kplex-in-modal-container");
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
