/** Keep the standalone reader's attribution in a browser-owned, keyboard-dismissible dialog. */
import {useId, useRef} from "react";
import {compassControls} from "../lang/webPublication";

declare const __KPLEX_READER_LICENSES__: readonly (readonly [string, string])[];

/** Match the Brain Circuit icon used in the Obsidian toolbar. */
export function PublicationLicenses() {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const notices = typeof __KPLEX_READER_LICENSES__ === "undefined" ? [] : __KPLEX_READER_LICENSES__;
  if (!notices.length) return null;
  return <>
    <button className="kplex-publication-brand" type="button" aria-label={compassControls.about} aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
        <path d="M9 13a4.5 4.5 0 0 0 3-4M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M6 18a4 4 0 0 1-1.967-.516M12 13h4M12 18h6a2 2 0 0 1 2 2v1M12 8h8M16 8V5a2 2 0 0 1 2-2" />
        <circle cx="16" cy="13" r=".5" /><circle cx="18" cy="3" r=".5" /><circle cx="20" cy="21" r=".5" /><circle cx="20" cy="8" r=".5" />
      </svg>
    </button>
    <dialog className="kplex-publication-license-dialog" ref={dialog} aria-labelledby={title} onKeyDown={event => event.stopPropagation()}>
      <div className="kplex-publication-license-heading">
        <h2 id={title}>{compassControls.licenses}</h2>
        <button type="button" autoFocus onClick={() => dialog.current?.close()}>{compassControls.close}</button>
      </div>
      {notices.map(([name, text]) => <section key={name}><h3>{name}</h3><pre>{text}</pre></section>)}
    </dialog>
  </>;
}
