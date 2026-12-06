/** Render the toolbar mark and define project links shared by both reader menus. */
import {useState} from "react";
import {readerBrandControls} from "../lang/webPublication";
import {PublicationCanvasMenu} from "./PublicationCanvasMenu";

export const publicationResourceLinks = [
  {label: readerBrandControls.github, href: "https://github.com/zsviczian/kplex"},
  {label: readerBrandControls.npm, href: "https://www.npmjs.com/package/@zsviczian/kplex-web"},
  {label: readerBrandControls.community, href: "https://community.obsidian.md/plugins/k-plex"},
  {label: readerBrandControls.playlist, href: "https://www.youtube.com/playlist?list=PLH_fBE-KxyiM"},
  {label: readerBrandControls.book, href: "https://community.sketch-your-mind.com/sym"},
] as const;

/** Project links are regular browser links so they work in hosted and offline publications. */
export function PublicationBrand() {
  const [anchor, setAnchor] = useState<HTMLButtonElement | null>(null);
  return <>
    <button className="kplex-publication-brand" type="button" aria-label={readerBrandControls.label}
      title={readerBrandControls.label} aria-haspopup="menu" aria-expanded={Boolean(anchor)}
      onClick={event => setAnchor(anchor ? null : event.currentTarget)}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.77 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18Z" />
        <path d="M9 13a4.5 4.5 0 0 0 3-4M6.003 5.125A3 3 0 0 0 6.401 6.5M3.477 10.896a4 4 0 0 1 .585-.396M6 18a4 4 0 0 1-1.967-.516M12 13h4M12 18h6a2 2 0 0 1 2 2v1M12 8h8M16 8V5a2 2 0 0 1 2-2" />
        <circle cx="16" cy="13" r=".5" /><circle cx="18" cy="3" r=".5" /><circle cx="20" cy="21" r=".5" /><circle cx="20" cy="8" r=".5" />
      </svg>
    </button>
    {anchor && <PublicationCanvasMenu anchor={anchor} variant="brand" choices={publicationResourceLinks} onDismiss={() => setAnchor(null)} />}
  </>;
}
