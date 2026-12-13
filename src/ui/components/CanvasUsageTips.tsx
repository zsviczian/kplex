/** Stationary, click-through canvas instructions for passive, hover and gesture hints.
 * The owning viewport observes pointer movement so cards, controls and drop targets
 * under the text keep their normal hit tests. */
import {useEffect, useRef, type ReactNode} from "react";

/** Hover and captured gestures need full contrast while the pointer is occupied.
 * Only gestures announce updates, so browsing items stays quiet for screen readers. */
export function CanvasUsageTips({children, contextual, introductory = false}: {
  children?: ReactNode; contextual?: "gesture" | "hover"; introductory?: boolean;
}) {
  const text = useRef<HTMLSpanElement>(null);
  useEffect(/** Listen only while this viewport has a visible hint. */ () => {
    const label = text.current, strip = label?.parentElement, viewport = strip?.parentElement;
    if (!label || !strip || !viewport) return;
    const owner = strip.ownerDocument.defaultView;
    /** Clear emphasis when the pointer leaves, starts a gesture or the window loses focus. */
    const leave = (): void => strip.removeAttribute("data-hovered");
    /** Inline bounds exclude the unused margins on either side of short hints. */
    const move = (event: PointerEvent): void => {
      if (event.buttons || event.pointerType === "touch") return;
      const {left, top, right, bottom} = label.getBoundingClientRect();
      strip.toggleAttribute("data-hovered", event.clientX >= left && event.clientX <= right
        && event.clientY >= top && event.clientY <= bottom);
    };
    viewport.addEventListener("pointermove", move, true);
    viewport.addEventListener("pointerdown", leave, true);
    viewport.addEventListener("pointerleave", leave);
    owner?.addEventListener("blur", leave);
    return () => {
      viewport.removeEventListener("pointermove", move, true);
      viewport.removeEventListener("pointerdown", leave, true);
      viewport.removeEventListener("pointerleave", leave);
      owner?.removeEventListener("blur", leave);
    };
  }, [Boolean(children)]);
  if (!children) return null;
  return <div className={`kplex-canvas-usage-tips${contextual ? " is-contextual" : ""}${introductory ? " is-introductory" : ""}`}
    role={contextual === "gesture" ? "status" : undefined} aria-live={contextual === "gesture" ? "polite" : undefined}>
    <span ref={text}>{children}</span>
  </div>;
}
