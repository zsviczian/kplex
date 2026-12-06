/** Self-contained Lucide controls. The web runtime ships the Lucide license alongside these paths. */
import type {ComponentPropsWithRef} from "react";

const icons = {
  "arrow-left": <><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></>,
  "arrow-right": <><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>,
  "panel-right": <><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M15 3v18" /></>,
  "panel-left": <><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M9 3v18" /></>,
  "panel-bottom": <><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 15h18" /></>,
  "sun": <>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.93 4.93 1.41 1.41" />
    <path d="m17.66 17.66 1.41 1.41" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.34 17.66-1.41 1.41" />
    <path d="m19.07 4.93-1.41 1.41" />
  </>,
  "moon": <><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" /></>,
  "sun-moon": <>
    <path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4" />
    <path d="M12 2v2" />
    <path d="M12 20v2" />
    <path d="m4.9 4.9 1.4 1.4" />
    <path d="m17.7 17.7 1.4 1.4" />
    <path d="M2 12h2" />
    <path d="M20 12h2" />
    <path d="m6.3 17.7-1.4 1.4" />
    <path d="m19.1 4.9-1.4 1.4" />
  </>,
  "file-search": <>
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="M4.268 21a2 2 0 0 0 1.727 1H18a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v3" />
    <path d="m9 18-1.5-1.5" />
    <circle cx="5" cy="14" r="3" />
  </>,
  "corner-down-left": <><polyline points="9 10 4 15 9 20" /><path d="M20 4v7a4 4 0 0 1-4 4H4" /></>,
  "minus": <><path d="M5 12h14" /></>,
  "plus": <><path d="M5 12h14" /><path d="M12 5v14" /></>,
  "maximize": <>
    <path d="M8 3H5a2 2 0 0 0-2 2v3" />
    <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
    <path d="M3 16v3a2 2 0 0 0 2 2h3" />
    <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
  </>,
  "ellipsis": <><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></>,
  "x": <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  "network": <>
    <rect x="16" y="16" width="6" height="6" rx="1" />
    <rect x="2" y="16" width="6" height="6" rx="1" />
    <rect x="9" y="2" width="6" height="6" rx="1" />
    <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" />
    <path d="M12 12V8" />
  </>,
};

export type PublicationControlIcon = keyof typeof icons;

export function PublicationGlyph({icon}: {icon: PublicationControlIcon}) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">{icons[icon]}</svg>;
}

/** Icon controls keep an accessible name and a tooltip with the action or its shortcut. */
export function PublicationControl({icon, label, title = label, type = "button", ...props}: {
  icon: PublicationControlIcon; label: string;
} & Omit<ComponentPropsWithRef<"button">, "className" | "children" | "aria-label">) {
  return <button {...props} type={type} className="kplex-publication-icon-control" aria-label={label} title={title}>
    <PublicationGlyph icon={icon} />
  </button>;
}
