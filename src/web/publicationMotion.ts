/** Animate one reader's visible cards between committed layouts. Camera and hit targets remain layout-owned. */
import {useEffect, useRef, type RefObject} from "react";
import type {NodeId} from "../core/graph/model";
import {ElementMotion} from "../ui/components/ElementMotion";
import {centerArrivalFrames} from "../ui/components/centerArrival";
import {stripScrollSelector} from "./PublicationScrollStrip";

type VisibleCard = Readonly<{element: HTMLElement; id: string; occurrence: string; rect: DOMRect; clipped: boolean}>;
const timing = {duration: 320, easing: "cubic-bezier(.2,.72,.22,1)"};

/** Measure only visible content, using the scroll band as an additional aperture for its cards. */
function visibleCards(root: HTMLElement): VisibleCard[] {
  const viewport = root.getBoundingClientRect();
  const strips = new Map(Array.from(root.querySelectorAll(stripScrollSelector), strip => [strip, strip.getBoundingClientRect()]));
  const cards: VisibleCard[] = [];
  for (const element of Array.from(root.querySelectorAll<HTMLElement>("[data-publication-occurrence]"))) {
    const rect = element.getBoundingClientRect();
    const strip = element.closest(stripScrollSelector);
    const aperture = strip ? strips.get(strip) ?? viewport : viewport;
    if (rect.left >= Math.min(viewport.right, aperture.right) || rect.right <= Math.max(viewport.left, aperture.left)
      || rect.top >= Math.min(viewport.bottom, aperture.bottom) || rect.bottom <= Math.max(viewport.top, aperture.top)) continue;
    cards.push({element, id: element.dataset.publicationNode!, occurrence: element.dataset.publicationOccurrence!, rect,
      clipped: aperture !== viewport && (rect.top < aperture.top || rect.bottom > aperture.bottom)});
  }
  return cards;
}

/** Resolve repeated roles one-to-one, favoring a surviving occurrence before pairing the nearest copy. */
function pairCards(previous: readonly VisibleCard[], next: readonly VisibleCard[]) {
  const remaining = new Set(previous);
  const byOccurrence = new Map(previous.map(card => [card.occurrence, card]));
  const byId = new Map<string, VisibleCard[]>();
  for (const card of previous) {
    const copies = byId.get(card.id);
    if (copies) copies.push(card);
    else byId.set(card.id, [card]);
  }
  const pairs = new Map<VisibleCard, VisibleCard>();
  for (const current of next) {
    const old = byOccurrence.get(current.occurrence);
    if (old?.id === current.id) {pairs.set(current, old); remaining.delete(old);}
  }
  for (const current of next) {
    if (pairs.has(current)) continue;
    let nearest: VisibleCard | undefined, distance = Infinity;
    for (const old of byId.get(current.id) ?? []) {
      if (!remaining.has(old)) continue;
      const gap = Math.hypot(current.rect.x - old.rect.x, current.rect.y - old.rect.y);
      if (gap < distance) {nearest = old; distance = gap;}
    }
    if (nearest) {pairs.set(current, nearest); remaining.delete(nearest);}
  }
  return {pairs, remaining};
}

/** Own transient animation and exit copies within this viewport, following the owning window's motion preference. */
export function usePublicationMotion(viewport: RefObject<HTMLDivElement | null>, exits: RefObject<HTMLDivElement | null>) {
  const motion = useRef(new ElementMotion()).current;
  const pending = useRef<{id: NodeId; cards: readonly VisibleCard[]} | null>(null);

  /** Clear all visual effects when input, the motion preference or the mount supersedes them. */
  function cancel() {
    pending.current = null;
    motion.cancelAll();
    exits.current?.replaceChildren();
  }

  useEffect(() => {
    const preference = viewport.current?.ownerDocument.defaultView?.matchMedia("(prefers-reduced-motion: reduce)");
    preference?.addEventListener("change", cancel);
    return () => {preference?.removeEventListener("change", cancel); cancel();};
  }, []);

  /** Sample what is displayed before navigation mutates the scene, including interrupted transforms. */
  function capture(id: NodeId) {
    const root = viewport.current, owner = root?.ownerDocument.defaultView;
    if (!root || !owner) return;
    if (root.querySelector<HTMLElement>("[data-publication-center]")?.dataset.publicationNode === id) {
      pending.current = null;
      return;
    }
    if (root.ownerDocument.hidden || owner.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof root.animate !== "function") {
      cancel();
      return;
    }
    pending.current = {id, cards: visibleCards(root)};
  }

  /** Run after the destination camera and scroll position have been laid out. */
  function play(id: NodeId, scale: number) {
    const root = viewport.current, layer = exits.current, previous = pending.current;
    cancel();
    if (!root || !layer || previous?.id !== id) return;
    const next = visibleCards(root);
    const {pairs, remaining} = pairCards(previous.cards, next);
    for (const current of next) {
      const old = pairs.get(current)?.rect;
      if (!old) {
        motion.play(current.element, [
          {opacity: 0, transform: "translateY(12px) scale(.94)"},
          {opacity: 1, transform: "none"},
        ], timing);
      } else if (Math.abs(old.left - current.rect.left) > .5 || Math.abs(old.top - current.rect.top) > .5
        || Math.abs(old.width - current.rect.width) > .5 || Math.abs(old.height - current.rect.height) > .5) {
        motion.play(current.element, centerArrivalFrames(old, current.rect, scale), timing);
      }
    }

    const rect = layer.getBoundingClientRect();
    for (const old of remaining) {
      // Cards cut off by a scroller should never escape that aperture as exit copies.
      if (old.clipped || old.element.isConnected) continue;
      const copy = old.element.cloneNode(true) as HTMLElement;
      copy.removeAttribute("role");
      copy.removeAttribute("tabindex");
      copy.removeAttribute("data-publication-node");
      copy.removeAttribute("data-publication-occurrence");
      copy.removeAttribute("data-publication-center");
      copy.style.left = `${old.rect.left - rect.left}px`;
      copy.style.top = `${old.rect.top - rect.top}px`;
      const sx = old.rect.width / parseFloat(copy.style.width), sy = old.rect.height / parseFloat(copy.style.height);
      layer.append(copy);
      const animation = motion.play(copy, [
        {opacity: 1, transformOrigin: "0 0", transform: `scale(${sx}, ${sy})`},
        {opacity: 0, transformOrigin: "0 0", transform: `translateY(-8px) scale(${sx * .95}, ${sy * .95})`},
      ], {...timing, duration: 200});
      if (animation) void animation.finished.then(() => copy.remove(), () => copy.remove());
      else copy.remove();
    }

    // Routes are already correct for the destination. Fade them in as the endpoints settle.
    const links = root.querySelector(".kplex-links");
    if (links) motion.play(links, [{opacity: 0, offset: 0}, {opacity: .12, offset: .45}, {opacity: 1, offset: 1}], timing);
  }

  return {capture, play, cancel};
}
