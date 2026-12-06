/** Shared Find and labelled address controls for the standalone Compass reader. */
import {useEffect, useId, useMemo, useRef, useState, type SyntheticEvent} from "react";
import type {NodeId} from "../core/graph/model";
import {publicationSearchPath} from "../core/plex/publication";
import {SEARCH_FOCUS_SHORTCUT} from "../core/plex/shortcutPresentation";
import {compassControls} from "../lang/webPublication";
import {FormField} from "../ui/components/FormField";
import {SearchBox} from "../ui/features/SearchBox";
import type {Publication} from "./publication";
import type {PublicationResources} from "./resources";
import {readPublicationAddress, type PublicationLocation} from "./navigation";
import {PublicationControl} from "./PublicationControl";
import {publicationSearch, readFullText} from "./search";

/** Find titles and aliases immediately, and load approved note text only when explicitly requested. */
export function PublicationTools({publication, resources, page, searchFocus, onChoose}: {
  publication: Publication; resources: PublicationResources; page: () => URL; searchFocus: number; onChoose: (location: PublicationLocation) => void;
}) {
  const controls = useRef<HTMLDivElement>(null);
  const id = useId();
  const [address, setAddress] = useState("");
  const [candidates, setCandidates] = useState<readonly NodeId[]>([]);
  const [addressMissing, setAddressMissing] = useState(false);
  const [full, setFull] = useState(false);
  const [index, setIndex] = useState<ReturnType<typeof readFullText> | null>(null);
  const [searchError, setSearchError] = useState(false);
  const search = useMemo(() => publicationSearch(publication, full ? index : null), [publication, full, index]);

  useEffect(() => {
    const owner = controls.current?.ownerDocument.defaultView;
    if (!full || !owner || index) return;
    const controller = new owner.AbortController();
    const signal = controller.signal;
    setSearchError(false);
    resources.text(publicationSearchPath, signal).then(value => {
      if (!signal.aborted) setIndex(readFullText(JSON.parse(value), publication));
    }).catch(() => {if (!signal.aborted) setSearchError(true);});
    return () => controller.abort();
  }, [full, publication, resources, index]);

  /** Keep identical names actionable as separate choices instead of guessing which note is intended. */
  function jump(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const linked = readPublicationAddress(address.trim(), page(), publication);
    const next = linked ? linked.matches : search.address(address);
    if (next.length !== 1) {setCandidates(next); setAddressMissing(!next.length); return;}
    setCandidates([]);
    setAddressMissing(false);
    onChoose(linked?.location ?? {id: next[0]});
  }

  return <div className="kplex-publication-tools" ref={controls}>
    <div className="kplex-publication-search">
      <SearchBox graph={search.graph} revision={index && full ? 1 : 0} onActivate={id => onChoose({id})} portalSelector=".kplex-publication"
        appTopbarSelector=".kplex-publication-header" placeholder={compassControls.find} ariaLabel={compassControls.find}
        focusRequest={searchFocus} inputTitle={`${compassControls.find} (${SEARCH_FOCUS_SHORTCUT.key})`} inputKeyShortcuts={SEARCH_FOCUS_SHORTCUT.key} />
      {publication.manifest?.fullText && <div className="kplex-publication-search-options">
        <PublicationControl icon="file-search" label={compassControls.fullText} aria-pressed={full} onClick={() => setFull(value => !value)} />
        {full && (searchError || !index) && <span role="status">{searchError ? compassControls.searchUnavailable : compassControls.searchLoading}</span>}
      </div>}
    </div>
    <form className="kplex-publication-address" onSubmit={jump}>
      <FormField label={compassControls.address} layout="inline" controlId={id}
        actions={<PublicationControl icon="corner-down-left" label={compassControls.open} type="submit" />}>
        <input id={id} type="text" placeholder={compassControls.address} autoComplete="off" maxLength={512} value={address} onChange={event => {
          setAddress(event.currentTarget.value);
          setCandidates([]);
          setAddressMissing(false);
        }} />
      </FormField>
      {addressMissing && <span role="status">{compassControls.nodeUnavailable}</span>}
      {candidates.length > 1 && <div className="kplex-publication-address-matches">
        <p>{compassControls.chooseNote}</p>
        <ul>{candidates.slice(0, 24).map(candidate => <li key={candidate}>
          <button type="button" onClick={() => {setCandidates([]); onChoose({id: candidate});}}>{publication.nodes.get(candidate)?.name} · {candidate}</button>
        </li>)}</ul>
        {candidates.length > 24 && <p>{compassControls.chooseAddress}</p>}
      </div>}
    </form>
  </div>;
}
