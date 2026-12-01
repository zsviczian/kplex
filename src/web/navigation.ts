/** Keep location/history ownership inside one reader. Only the standalone reader receives a window. */
import {useEffect, useRef, useState} from "react";
import type {NodeId} from "../core/graph/model";
import type {Publication} from "./publication";

export type PublicationLocation = Readonly<{id: NodeId; fragment?: string}>;
type NavigationState = Readonly<{
  entries: readonly PublicationLocation[];
  index: number;
  missing: boolean;
  visits: readonly PublicationLocation[];
  browser?: BrowserPosition;
}>;
type BrowserPosition = Readonly<{position: number; last: number}>;
const maximumVisits = 80;

/** Revisit moves a thought to the latest slot while keeping a bounded session trail. */
function visit(previous: readonly PublicationLocation[], location: PublicationLocation): readonly PublicationLocation[] {
  return [...previous.filter(entry => entry.id !== location.id), location].slice(-maximumVisits);
}

/** Decode bounded printable fragments without throwing for malformed addresses. */
function decodeFragment(value: string): string | undefined {
  try {
    const fragment = decodeURIComponent(value.replace(/^#/, ""));
    return fragment.length <= 200 && !/\p{Cc}/u.test(fragment) ? fragment || undefined : undefined;
  } catch {
    return undefined;
  }
}

/** Read the public URL with a non-disclosing fallback for a missing ID. */
function locationFrom(publication: Publication, url: URL): {location: PublicationLocation; missing: boolean} {
  const local = url.protocol === "file:" && url.hash.startsWith("#node=") ? new URLSearchParams(url.hash.slice(1)) : null;
  const raw = local ? local.get("node") : url.searchParams.get("node") ?? url.searchParams.get("node-id");
  const node = raw && publication.nodes.get(raw.toLowerCase());
  const fragment = local ? decodeFragment(encodeURIComponent(local.get("fragment") ?? "")) : decodeFragment(url.hash);
  return {location: {id: node ? node.id : publication.entry, fragment: node || !raw ? fragment : undefined},
    missing: Boolean(raw && !node)};
}

/** File navigation can update its fragment without changing the opened file URL. */
export function offlineNodeAddress(id: string, fragment: string): string {
  const parts = new URLSearchParams({node: id});
  if (fragment) parts.set("fragment", fragment);
  return `#${parts}`;
}

/** Admit a document or diagram link only when it refers to this publication and a known public thought. */
export function documentDestination(raw: string, site: URL, publication: Publication, currentId: NodeId): PublicationLocation | undefined {
  try {
    const url = new URL(raw, site);
    if (url.origin !== site.origin || url.pathname !== site.pathname && url.pathname !== `${site.pathname}index.html`) return undefined;
    if (raw.startsWith("#node=") && site.protocol === "file:") {
      const {location, missing} = locationFrom(publication, url);
      return missing ? undefined : location;
    }
    if (raw.startsWith("#")) return {id: currentId, fragment: decodeFragment(url.hash)};
    const value = url.searchParams.get("node") ?? url.searchParams.get("node-id");
    if (!value) return undefined;
    const {location, missing} = locationFrom(publication, url);
    return missing ? undefined : location;
  } catch {
    return undefined;
  }
}

/** Use the reader's actual path for both nested websites and offline HTML files. */
export function publicationAddress(base: URL, location: PublicationLocation): URL {
  const url = new URL(base);
  if (url.protocol === "file:") {
    url.hash = offlineNodeAddress(location.id, location.fragment ?? "");
    return url;
  }
  url.searchParams.delete("node-id");
  url.searchParams.set("node", location.id);
  url.hash = location.fragment ? encodeURIComponent(location.fragment) : "";
  return url;
}

/** Accept a copied address only when it points back to this exact published site and a public note. */
export function readPublicationAddress(raw: string, base: URL, publication: Publication): PublicationLocation | undefined {
  try {
    const url = new URL(raw, base);
    if (url.protocol !== base.protocol || url.origin !== base.origin || url.username || url.password) return undefined;
    const page = (path: string) => path.endsWith("/") ? path + "index.html" : path;
    if (page(url.pathname) !== page(base.pathname)
      || !(url.searchParams.has("node") || url.searchParams.has("node-id") || url.protocol === "file:" && url.hash.startsWith("#node="))) return undefined;
    const {location, missing} = locationFrom(publication, url);
    return missing ? undefined : location;
  } catch {
    return undefined;
  }
}

/** Distinguish this publication's cloned history markers from host or previous document state. */
function readBrowserPosition(entry: unknown, publicationId: string): BrowserPosition | null {
  if (!entry || typeof entry !== "object" || !("kplexPublication" in entry) || entry.kplexPublication !== publicationId
    || !("position" in entry) || typeof entry.position !== "number" || !Number.isSafeInteger(entry.position) || entry.position < 0
    || !("last" in entry) || typeof entry.last !== "number" || !Number.isSafeInteger(entry.last) || entry.last < entry.position) return null;
  return {position: entry.position, last: entry.last};
}

/** Treat reload/native history as browser navigation and embedded mounts as purely local navigation. */
export function usePublicationNavigation(publication: Publication, owner?: Window) {
  const publicationId = publication.manifest?.id;
  const [state, setState] = useState<NavigationState>(() => {
    const initial = owner ? locationFrom(publication, new URL(owner.location.href)) : {location: {id: publication.entry}, missing: false};
    const browser = owner && publicationId ? readBrowserPosition(owner.history.state, publicationId) ?? {position: 0, last: 0} : undefined;
    return {entries: [initial.location], index: 0, missing: initial.missing, browser, visits: [initial.location]};
  });
  const attention = state.entries[state.index];
  const browserEnd = useRef(state.browser?.last ?? 0);
  useEffect(() => {
    if (!owner || !publicationId) return;
    const history = owner.history;
    const onPopState = (event: PopStateEvent) => {
      const {location, missing} = locationFrom(publication, new URL(owner.location.href));
      const marker = readBrowserPosition(event.state, publicationId);
      // A push after going back replaces newer entries, including stale bounds on older markers.
      const browser = marker ? {...marker, last: Math.max(marker.position, browserEnd.current)} : {position: 0, last: 0};
      browserEnd.current = browser.last;
      history.replaceState({kplexPublication: publicationId, ...browser}, "");
      setState(previous => ({entries: [location], index: 0, missing, browser, visits: visit(previous.visits, location)}));
    };
    const initial = readBrowserPosition(history.state, publicationId) ?? {position: 0, last: 0};
    history.replaceState({kplexPublication: publicationId, ...initial}, "");
    owner.addEventListener("popstate", onPopState);
    return () => owner.removeEventListener("popstate", onPopState);
  }, [owner, publication, publicationId]);

  /** Route canvas, addresses, search and safe document links through one history operation. */
  function activate(location: PublicationLocation): boolean {
    if (!publication.nodes.has(location.id) || !state.missing && attention.id === location.id && attention.fragment === location.fragment) return false;
    if (owner && publicationId && state.browser) {
      const position = state.browser.position + 1, browser = {position, last: position};
      owner.history.pushState({kplexPublication: publicationId, ...browser}, "", publicationAddress(new URL(owner.location.href), location));
      browserEnd.current = position;
      setState({entries: [location], index: 0, missing: false, browser, visits: visit(state.visits, location)});
      return true;
    }
    const index = state.index + 1;
    setState({entries: [...state.entries.slice(0, index), location], index, missing: false, visits: visit(state.visits, location)});
    return true;
  }

  const canGoBack = state.browser ? state.browser.position > 0 : state.index > 0;
  const canGoForward = state.browser ? state.browser.position < state.browser.last : state.index + 1 < state.entries.length;

  /** Do not move the host document's history from an embedded Compass. */
  function move(delta: -1 | 1) {
    if (!(delta === -1 ? canGoBack : canGoForward)) return;
    if (owner && state.browser) owner.history.go(delta);
    else {
      const index = state.index + delta;
      setState({...state, index, missing: false, visits: visit(state.visits, state.entries[index])});
    }
  }

  return {attention, activate, move, visits: state.visits, missing: state.missing, canGoBack, canGoForward};
}
