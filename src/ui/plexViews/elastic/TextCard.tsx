/** Render and edit an exact canvas occurrence without opening a native note. */
import {Component, MarkdownRenderer, type App} from "obsidian";
import {useEffect, useLayoutEffect, useRef, type MouseEvent, type PointerEvent} from "react";
import type {ViewRect} from "../../../core/plex/views/contracts";
import type {Translator} from "../../../lang";
import {TooltipButton} from "../../components/TooltipButton";
import {PlexNodeCard} from "../../features/PlexPaint";
import {ObsidianIcon} from "../../ObsidianIcon";

type Props = Readonly<{
  app: App; id: string; bounds: ViewRect; markdown: string; sourcePath: string; labels: Translator;
  editing: boolean; editable: boolean; anchored: boolean;
  onEdit: () => void; onDone: () => void; onChange: (markdown: string) => void;
  onDrag: (event: PointerEvent<HTMLDivElement>) => void;
  onMenu: (event: MouseEvent<HTMLElement>) => void;
}>;

/** Reuse Obsidian's Markdown paint and dispose its native component on each retired render. */
export function ElasticTextCardView({app, id, bounds, markdown, sourcePath, labels, editing, editable, anchored,
  onEdit, onDone, onChange, onDrag, onMenu}: Props) {
  const preview = useRef<HTMLDivElement>(null), input = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {if (editing) input.current?.focus({preventScroll: true});}, [editing]);
  useEffect(() => {
    const root = preview.current;
    if (!root || !markdown) return;
    const owner = new Component(), staging = root.createDiv({cls: "markdown-rendered"});
    staging.remove();
    let active = true;
    owner.load();
    void MarkdownRenderer.render(app, markdown, staging, sourcePath, owner).then(() => {
      if (active && root.isConnected) root.replaceChildren(staging);
    }).catch(() => {if (active && root.isConnected) root.textContent = markdown;});
    return () => {active = false; owner.unload(); root.replaceChildren();};
  }, [app, editing, markdown, sourcePath]);

  return <PlexNodeCard bounds={bounds} semanticRole="child"
    className={`kplex-elastic-text-card is-spatial-card${anchored ? " is-spatial-anchored" : ""}${editing ? " is-selected" : ""}`}
    data-kplex-spatial-id={id} role="group" aria-label={labels("elastic.textCard")}
    onPointerDown={onDrag} onContextMenu={event => {
      if (editing && event.target === input.current) {event.stopPropagation(); return;}
      onMenu(event);
    }}>
    <header className="kplex-elastic-text-header">
      <ObsidianIcon name={anchored ? "anchor" : "notebook-pen"} size={14} />
      <span>{labels("elastic.textCard")}</span>
      {editing && <TooltipButton label={labels("common.done")} onClick={onDone}>
        <ObsidianIcon name="check" size={14} />
      </TooltipButton>}
      <TooltipButton label={labels("elastic.cardActions")} onClick={onMenu}>
        <ObsidianIcon name="ellipsis" size={16} />
      </TooltipButton>
    </header>
    {editing ? <textarea ref={input} className="kplex-elastic-text-content" aria-label={labels("elastic.textMarkdown")}
      value={markdown} readOnly={!editable} spellCheck onChange={event => onChange(event.currentTarget.value)}
      onPointerDown={event => event.stopPropagation()} onKeyDown={event => {
        event.stopPropagation();
        if (event.key === "Escape") {event.preventDefault(); onDone();}
      }} />
      : <div className="kplex-elastic-text-content kplex-elastic-text-preview" tabIndex={0}
        aria-label={labels(editable ? "elastic.editText" : "elastic.textCard")}
        onPointerDown={event => {if (event.pointerType === "touch" || (event.target as Element).closest("a")) event.stopPropagation();}}
        onClick={event => {if (!(event.target as Element).closest("a") && editable) onEdit();}}
        onKeyDown={event => {
          if (!editable || event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
          event.preventDefault(); event.stopPropagation(); onEdit();
        }}>
        {markdown ? <div ref={preview} /> : <span className="kplex-elastic-text-empty">{labels("elastic.emptyText")}</span>}
      </div>}
  </PlexNodeCard>;
}
