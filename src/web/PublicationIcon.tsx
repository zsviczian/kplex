import {createElement, type ReactNode} from "react";
import type {PublishedIcon} from "../core/plex/publicationIcon";

/** Render the geometry admitted by the publication manifest reader. */
export function PublicationIcon({icon, size, className}: {icon: PublishedIcon; size: number; className?: string}) {
  /** Paint groups recursively from validated tags and attributes. */
  function render(shape: PublishedIcon["shapes"][number], key: number): ReactNode {
    return createElement(shape.tag, {...shape.attrs, key}, shape.shapes.length ? shape.shapes.map(render) : undefined);
  }
  return <svg {...icon.attrs} width={size} height={size} viewBox={icon.viewBox} className={className} aria-hidden="true" focusable="false">
    {icon.shapes.map(render)}
  </svg>;
}
