/** Copy one public note address with the reader's owning document and clipboard. */
import {useEffect, useRef, useState} from "react";
import {compassControls} from "../lang/webPublication";
import {FloatingLayer} from "../ui/components/FloatingLayer";

const positioning = {preferredWidth: 250, minimumWidth: 160, viewportMargin: 8, anchorGap: 5, minimumMaxHeight: 55};

/** Reuse the shared floating geometry and keep fallback selection available if clipboard access is denied. */
export function PublicationAddressMenu({anchor, address, onDismiss, onCopied}: {
  anchor: HTMLElement; address: string; onDismiss: (restoreFocus: boolean) => void; onCopied: () => void;
}) {
  const anchorRef = useRef<HTMLElement | null>(anchor);
  const panel = useRef<HTMLDivElement>(null);
  const active = useRef(true);
  const [manual, setManual] = useState(false);
  anchorRef.current = anchor;
  useEffect(() => {
    active.current = true;
    return () => {active.current = false;};
  }, []);

  /** Request the browser's clipboard in the original menu gesture. */
  async function copy() {
    try {
      const clipboard = anchor.ownerDocument.defaultView?.navigator.clipboard;
      if (!clipboard) throw new Error("Clipboard unavailable");
      await clipboard.writeText(address);
      if (active.current) {onCopied();onDismiss(true);}
    } catch {if (active.current) setManual(true);}
  }

  return <FloatingLayer open anchorRef={anchorRef} panelRef={panel} insideRoots={() => [panel.current]}
    dismissWhenAnchorHidden onDismiss={reason => onDismiss(reason === "escape")} portalTarget={() => anchor.closest(".kplex-publication")}
    positioning={positioning}>
    {style => <div ref={panel} style={style} className="kplex-publication-address-menu" role={manual ? "dialog" : "menu"}
      aria-label={compassControls.copyAddress}>
      {manual ? <input autoFocus readOnly aria-label={compassControls.address} value={address} onFocus={event => event.currentTarget.select()} />
        : <button type="button" role="menuitem" autoFocus onClick={() => {void copy();}}>{compassControls.copyAddress}</button>}
    </div>}
  </FloatingLayer>;
}
