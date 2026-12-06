/** Keep the standalone reader's attribution in a browser-owned, keyboard-dismissible dialog. */
import {useId, type RefObject} from "react";
import {compassControls} from "../lang/webPublication";

declare const __KPLEX_READER_LICENSES__: readonly (readonly [string, string])[];
const notices = typeof __KPLEX_READER_LICENSES__ === "undefined" ? [] : __KPLEX_READER_LICENSES__;
export const publicationHasLicenses = notices.length > 0;

export function PublicationLicenses({dialog}: {dialog: RefObject<HTMLDialogElement | null>}) {
  const title = useId();
  if (!publicationHasLicenses) return null;
  return <dialog className="kplex-publication-license-dialog" ref={dialog} aria-labelledby={title} onKeyDown={event => event.stopPropagation()}>
      <div className="kplex-publication-license-heading">
        <h2 id={title}>{compassControls.licenses}</h2>
        <button type="button" autoFocus onClick={() => dialog.current?.close()}>{compassControls.close}</button>
      </div>
      {notices.map(([name, text]) => <section key={name}><h3>{name}</h3><pre>{text}</pre></section>)}
  </dialog>;
}
