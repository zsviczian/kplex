import {useLayoutEffect, useRef, type ReactNode} from "react";
import type {PublicationStripBounds, PublicationStripId} from "./scene";

export const stripScrollSelector = "[data-publication-strip-scroll]";

/** Let native scrolling own each clipped column within the graph camera. */
export function PublicationScrollStrip({id, label, panel, start, onScroll, children}: {
  id: PublicationStripId; label: string; panel: PublicationStripBounds; start: number;
  onScroll: (top: number) => void; children: ReactNode;
}) {
  const scroll = useRef<HTMLDivElement>(null);
  const initialScroll = useRef(start);
  useLayoutEffect(() => {
    if (scroll.current) scroll.current.scrollTop = initialScroll.current;
  }, []);
  return <div className="kplex-zone-panel" style={{left: panel.x, top: panel.y, width: panel.width, height: panel.height}}>
    <div className="kplex-zone-scroll kplex-publication-strip-scroll" data-publication-strip-scroll={id}
      ref={scroll} role="region" aria-label={label} tabIndex={0} onScroll={event => onScroll(event.currentTarget.scrollTop)}>
      <div className="kplex-zone-content" style={{height: panel.contentHeight}}>{children}</div>
    </div>
  </div>;
}
