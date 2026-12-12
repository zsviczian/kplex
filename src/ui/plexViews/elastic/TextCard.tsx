/** Render and edit an exact canvas occurrence without opening a native note. */
import {Component, MarkdownRenderer, Notice, type App, type WorkspaceLeaf} from "obsidian";
import {useEffect, useRef, useState, type MouseEvent, type PointerEvent} from "react";
import type {PhysicalPort, ViewRect} from "../../../core/plex/views/contracts";
import {elasticTextCardSummary, type ElasticTextCard} from "../../../core/plex/views/elastic/document";
import {mountEmbeddedMarkdownFragment} from "../../../adapters/obsidian/embeddedMarkdownFragment";
import type {Translator} from "../../../lang";
import {TooltipButton} from "../../components/TooltipButton";
import {PlexGate, PlexNodeCard} from "../../features/PlexPaint";
import {ObsidianIcon} from "../../ObsidianIcon";

const sides = ["top", "right", "bottom", "left"] as const;
const resizeSteps = new Map([["ArrowLeft", [-12, 0]], ["ArrowRight", [12, 0]], ["ArrowUp", [0, -12]], ["ArrowDown", [0, 12]]]);

type Props = Readonly<{
  app: App; hostLeaf: WorkspaceLeaf; id: string; bounds: ViewRect; card: ElasticTextCard; sourcePath: string; labels: Translator;
  editing: boolean; editable: boolean; editorWritable: boolean; anchored: boolean; alwaysShowGates?: boolean; ports?: ReadonlySet<PhysicalPort>;
  connecting: "normal" | "origin" | "candidate" | "blocked";
  onEdit: () => void; onDone: () => void; onChange: (markdown: string) => void; onFold: (folded: boolean) => void;
  onDrag: (event: PointerEvent<HTMLDivElement>) => void;
  onGate: (side: PhysicalPort, event: PointerEvent<HTMLSpanElement>) => void;
  onMenu: (event: MouseEvent<HTMLElement>) => void;
  scale: () => number; maximumSize?: number; onResizePending: (pending: boolean) => void; onResize: (bounds: ViewRect) => void;
}>;

/** Leave the opposite corner in place while resizing within the native JSON Canvas bounds. */
function resizedBounds(start: ViewRect, dx: number, dy: number, maximum: number): ViewRect {
  const width = Math.min(maximum, Math.max(Math.min(start.width, 128), start.width + dx));
  const height = Math.min(maximum, Math.max(Math.min(start.height, 96), start.height + dy));
  return {x: start.x + (width - start.width) / 2, y: start.y + (height - start.height) / 2, width, height};
}

/** Native preview and an isolated Markdown source editor share the Canvas text buffer. */
export function ElasticTextCardView(props: Props) {
  const {app, hostLeaf, id, card, bounds, sourcePath, labels, editing, editable, anchored, onDrag, onMenu} = props;
  const {markdown, folded} = card;
  const latest = useRef(props);
  latest.current = props;
  const preview = useRef<HTMLDivElement>(null), editorHost = useRef<HTMLDivElement>(null);
  const editor = useRef<ReturnType<typeof mountEmbeddedMarkdownFragment>>(null);
  const [editorError, setEditorError] = useState(false);
  const [resizePreview, setResizePreview] = useState<ViewRect>();
  const resize = useRef<{id: number; x: number; y: number; scale: number; start: ViewRect} | null>(null);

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
  }, [app, editing, folded, markdown, sourcePath]);

  useEffect(() => {
    const host = editorHost.current;
    if (!editing || !host) return;
    setEditorError(false);
    const controller = mountEmbeddedMarkdownFragment(app, hostLeaf, host, latest.current.card.markdown, value => {
      latest.current.onChange(value);
    }, error => {
      console.error("K-Plex could not mount the Canvas Markdown editor", error);
      setEditorError(true);
    });
    editor.current = controller;
    return () => {editor.current = null; controller.dispose();};
  }, [app, hostLeaf, id, editing]);

  useEffect(() => {editor.current?.sync(markdown);}, [markdown]);
  useEffect(() => () => {if (resize.current) latest.current.onResizePending(false);}, []);

  /** Native binary uploads are scoped to this live editor's exact Canvas and selection. */
  const insertImages = (files: FileList | undefined): boolean => {
    const owner = editor.current;
    const images = Array.from(files ?? []).filter(file => file.type.startsWith("image/"));
    if (!owner || !props.editorWritable || !images.length) return false;
    const current = () => editor.current === owner && latest.current.editorWritable;
    void (async () => {
      for (const image of images) await owner.insertImage(image, latest.current.sourcePath, current);
    })().catch((error: unknown) => {
      console.error("K-Plex could not insert an image into the Canvas Markdown editor", error);
      if (current()) new Notice(labels("elastic.imageInsertFailed"));
    });
    return true;
  };

  const updateResize = (event: PointerEvent, commit: boolean): void => {
    const state = resize.current;
    if (!state || event.pointerId !== state.id) return;
    const next = resizedBounds(state.start, (event.clientX - state.x) / state.scale, (event.clientY - state.y) / state.scale,
      props.maximumSize ?? 8192);
    if (!commit) {setResizePreview(next); return;}
    resize.current = null;
    setResizePreview(undefined);
    props.onResize(next);
    props.onResizePending(false);
  };

  return <PlexNodeCard bounds={resizePreview ?? bounds} semanticRole="child"
    className={["kplex-elastic-text-card", "is-spatial-card", anchored && "is-spatial-anchored", editing && "is-selected",
      folded && "is-text-folded", !props.alwaysShowGates && props.connecting === "normal" && "has-contextual-gates",
      props.connecting !== "normal" && `is-connect-${props.connecting}`].filter(Boolean).join(" ")}
    data-kplex-spatial-id={id} role="group" aria-label={labels("elastic.textCard")}
    onPointerDown={onDrag} onContextMenu={event => {
      if (editorHost.current?.contains(event.target as Node)) {event.stopPropagation(); return;}
      onMenu(event);
    }}>
    <header className="kplex-elastic-text-header">
      <ObsidianIcon name={anchored ? "anchor" : "notebook-pen"} size={14} />
      <span className="kplex-elastic-text-heading">{folded && markdown.trim()
        ? elasticTextCardSummary(markdown) + "…" : labels("elastic.textCard")}</span>
      {editing && <TooltipButton label={labels("common.done")} onClick={props.onDone}>
        <ObsidianIcon name="check" size={14} />
      </TooltipButton>}
      <TooltipButton label={labels(folded ? "elastic.unfoldText" : "elastic.foldText")} aria-expanded={!folded} disabled={!editable}
        onClick={() => props.onFold(!folded)}>
        <ObsidianIcon name={folded ? "chevron-right" : "chevron-down"} size={14} />
      </TooltipButton>
      <TooltipButton label={labels("elastic.cardActions")} onClick={onMenu}>
        <ObsidianIcon name="ellipsis" size={16} />
      </TooltipButton>
    </header>
    {!folded && (editing ? <div className="kplex-elastic-text-content kplex-elastic-text-editor"
      onPointerDown={event => event.stopPropagation()} onKeyDown={event => {
        event.stopPropagation();
        if (event.key === "Escape") {event.preventDefault(); props.onDone();}
      }}
      onPasteCapture={event => {if (insertImages(event.clipboardData.files)) {event.preventDefault(); event.stopPropagation();}}}
      onDropCapture={event => {if (insertImages(event.dataTransfer.files)) {event.preventDefault(); event.stopPropagation();}}}
      onDragOver={event => {if (event.dataTransfer.types.includes("Files")) event.preventDefault();}}>
        <div ref={editorHost} className="kplex-elastic-fragment-mount" inert={!props.editorWritable} aria-label={labels("elastic.textMarkdown")} />
        {editorError && <p role="status">{labels("elastic.textEditorFailed")}</p>}
      </div>
      : <div className="kplex-elastic-text-content kplex-elastic-text-preview" tabIndex={0}
        aria-label={labels(editable ? "elastic.editText" : "elastic.textCard")}
        onPointerDown={event => {if (event.pointerType === "touch" || (event.target as Element).closest("a")) event.stopPropagation();}}
        onClick={event => {if (!(event.target as Element).closest("a") && editable) props.onEdit();}}
        onKeyDown={event => {
          if (!editable || event.target !== event.currentTarget || (event.key !== "Enter" && event.key !== " ")) return;
          event.preventDefault(); event.stopPropagation(); props.onEdit();
        }}>
        {markdown ? <div ref={preview} /> : <span className="kplex-elastic-text-empty">{labels("elastic.emptyText")}</span>}
      </div>)}
    {sides.map(side => <PlexGate key={side} side={side} count={null} connected={props.ports?.has(side) ?? false}
      disabled={!editable} aria-hidden="true" onPointerDown={event => props.onGate(side, event)} />)}
    {editable && !folded && <TooltipButton label={labels("elastic.resizeText")} className="kplex-elastic-text-resize"
      onPointerDown={event => {
        if (event.button !== 0) return;
        event.preventDefault(); event.stopPropagation();
        resize.current = {id: event.pointerId, x: event.clientX, y: event.clientY, scale: props.scale(), start: bounds};
        event.currentTarget.setPointerCapture(event.pointerId);
        props.onResizePending(true);
      }}
      onPointerMove={event => updateResize(event, false)} onPointerUp={event => updateResize(event, true)}
      onLostPointerCapture={() => {if (resize.current) {resize.current = null; setResizePreview(undefined); props.onResizePending(false);}}}
      onKeyDown={event => {
        const step = resizeSteps.get(event.key);
        if (!step) return;
        event.preventDefault(); event.stopPropagation();
        props.onResize(resizedBounds(bounds, step[0], step[1], props.maximumSize ?? 8192));
      }}>
      <ObsidianIcon name="move-diagonal" size={13} />
    </TooltipButton>}
  </PlexNodeCard>;
}
