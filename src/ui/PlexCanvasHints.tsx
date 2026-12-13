/**
 * View-local instructions for the current gesture, editor or rendered occurrence. Hints
 * tied to a hovered item stay bright while the pointer must remain on that item. Pointer
 * changes update only the hint strip, independently of delayed highlighting and camera paint.
 * The graph supplies accepted drop intent and live display facts, never a graph reader.
 */
import {useImperativeHandle, useState, type Ref} from "react";
import type {PresentationEnvironment} from "../core/contracts/presentationEnvironment";
import {ACTION_BY_ID, type ActionId, type FocusRegion} from "../core/plex/actions";
import type {compileActionBindings} from "../core/plex/actionPreferences";
import {formatShortcut} from "../core/plex/shortcutPresentation";
import type {PlainTranslationKey, Translator} from "../lang";
import type {GateRole, PositionedNode} from "../types";
import {formatActionBinding, translateActionText} from "./actionPresentation";
import {CanvasUsageTips} from "./components/CanvasUsageTips";
import {occurrenceKey} from "./plexViews/scene";
import type {ElasticGraphPort} from "./plexViews/elastic/graphPort";

/** Pointer gestures already have owners in PlexGraph. Only their transitions affect copy. */
export type CanvasHintEvents = {
  hover: (node: PositionedNode | null, gate?: GateRole) => void;
  moving: (cards: number) => void;
  resizing: (active: boolean) => void;
};

/** Lateral roles need modifier labels. All other drops have one localized instruction. */
export type CanvasDropTip = "left" | "right" | PlainTranslationKey;

type Props = {
  ref: Ref<CanvasHintEvents>;
  translate: Translator;
  environment: PresentationEnvironment;
  bindings: ReturnType<typeof compileActionBindings>;
  nodes: ReadonlyMap<string, PositionedNode>;
  elastic?: Pick<ElasticGraphPort, "readOnly" | "editingTextCard" | "textEditorWritable" | "isAnchored">;
  drop: CanvasDropTip | null;
  editingAreas: boolean;
  resizingArea: boolean;
  editorOpen: boolean;
  selected: boolean;
  canOpenNode: (page: PositionedNode["page"]) => boolean;
  clickTogglesBranch: boolean;
  gatesVisible: boolean;
  highlightRequiresAlt: boolean;
};

/** Present one task at a time. Only gestures use the live region, even when hover hints are bright. */
export function PlexCanvasHints({ref, translate, environment, bindings, nodes, elastic, drop,
  editingAreas, resizingArea, editorOpen, selected, canOpenNode, clickTogglesBranch, gatesVisible, highlightRequiresAlt}: Props) {
  const [target, setTarget] = useState<{id: string; gate?: GateRole} | null>(null);
  const [moving, setMoving] = useState(0);
  const [resizing, setResizing] = useState(false);
  useImperativeHandle(ref, /** Store only the occurrence key so replacements use the current scene. */ () => ({
    hover: /** Discard old hover targets when a gesture takes ownership. */ (node, gate) =>
      setTarget(node ? {id: occurrenceKey(node), gate} : null),
    moving: setMoving,
    resizing: setResizing,
  }), []);
  const labels = {shift: translate("shortcut.shift"), command: translate("shortcut.command"),
    control: translate("shortcut.control"), option: translate("shortcut.option"), alt: translate("shortcut.alt")};
  const alt = formatShortcut({key: "", modifiers: ["alt"]}, environment, labels, true, "");
  const mod = formatShortcut({key: "", modifiers: ["mod"]}, environment, labels, true, "");

  /** One effective chord is enough for the strip. A disabled action contributes no text. */
  const action = (id: ActionId, region: FocusRegion = "graph"): string | null => {
    const metadata = ACTION_BY_ID.get(id);
    if (!metadata) return null;
    for (const binding of bindings.bindingsFor(id, region)) {
      const key = formatActionBinding(binding, environment, translate);
      if (key) return `${translateActionText(translate, metadata.labelKey)} (${key})`;
    }
    return null;
  };
  /** Suppress unavailable shortcuts without leaving separators or empty parentheses. */
  const pair = (first: string | null, second: string | null): string => [first, second].filter(Boolean).join(" · ");

  /** Use actual card capabilities before suggesting a gesture on a hovered occurrence. */
  const nodeTip = (node: PositionedNode, gate?: GateRole): string | null => {
    const {page, branch, canvasText} = node;
    if (canvasText) {
      if (elastic?.readOnly) return null;
      return translate(canvasText.folded ? "elastic.unfoldText" : "tips.textCard");
    }
    if (page.transient?.kind === "group") return translate("tips.group");
    if (page.transient?.kind === "section") return translate("tips.section");
    if (!elastic?.readOnly && gatesVisible) {
      const ports = node.physicalPorts && Object.values(node.physicalPorts);
      if (page.isTag && (!ports || ports.length)) return translate("tips.tag");
      if (page.isFolder && (!gate || gate === "child") && (!ports || ports.includes("child"))) return translate("tips.folder");
      if (gate && !page.transient) return translate(page.isFolder ? "moveNode.gate" : "tips.gate");
    }
    const opens = canOpenNode(page);
    if (opens && page.url) return translate("tips.url");
    if (opens && !page.file && !page.isFolder && !page.isTag && !page.transient && mod) return translate("tips.placeholder", {mod});
    if (clickTogglesBranch && !branch?.reference && (branch?.canExpand || branch?.expanded)) return translate("tips.branch");
    if (elastic && !elastic.readOnly) {
      if (elastic.isAnchored?.(occurrenceKey(node))) return translate("elastic.anchorHint");
      if (mod) return translate("elastic.dragHint", {shift: labels.shift, mod});
    }
    return opens && page.file && mod ? translate("tips.file", {mod}) : null;
  };

  /** Direct manipulation takes precedence over editors, selection and navigation suggestions. */
  const gestureTip = (): string | null => {
    if (drop === "left" || drop === "right") return alt && mod
      ? translate("tips.lateralDrag", {alt, mod, sequence: translate(drop === "left" ? "role.previous" : "role.next"),
        side: translate(drop === "left" ? "role.friend" : "role.challenger")})
      : translate("tips.relationshipReview");
    if (drop) return translate(drop);
    if (moving) return translate(moving > 1 ? "tips.moveCards" : "tips.moveCard");
    if (resizing || resizingArea) return translate("tips.resize");
    return null;
  };
  /** Persistent instructions remain available when the pointer leaves the item. */
  const staticTip = (): string => {
    if (editorOpen) return action("graph.focus", "embedded-editor") ?? translate("tips.pan");
    if (selected) {
      const keys = pair(action("node.activate"), action("node.context-menu"));
      if (keys) return keys;
    }
    if (elastic && !elastic.readOnly) return pair(translate(mod ? "tips.explore" : "elastic.touchDragHint"),
      action("view.elastic.text-card.add") ?? action("view.elastic.save"));
    if (!environment.inputModes.pointer && environment.inputModes.touch) return translate("tips.touch");
    return pair(alt ? translate(highlightRequiresAlt ? "tips.hoverModifier" : "tips.hover", {alt}) : translate("tips.pan"),
      action("find.focus") ?? action("keyboard.help"));
  };

  const gesture = gestureTip();
  const editingCard = elastic?.editingTextCard && (elastic.textEditorWritable ?? !elastic.readOnly);
  const editing = editingCard ? translate("tips.editCard") : editingAreas ? translate("tips.areas") : null;
  const node = !gesture && !editing && target ? nodes.get(target.id) : null;
  const hover = node && nodeTip(node, target?.gate);
  return <CanvasUsageTips contextual={gesture ? "gesture" : hover ? "hover" : undefined} introductory={Boolean(editing)}>
    {gesture ?? editing ?? hover ?? staticTip()}
  </CanvasUsageTips>;
}
