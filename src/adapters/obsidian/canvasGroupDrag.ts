/** Keep K-Plex's captured folder-move selection alongside the native File Explorer payload. */
import type {App} from "obsidian";
import type {GraphPage} from "../../types";
import {startFileExplorerDrag} from "./fileExplorerDrag";

type GroupDrag = Readonly<{token: string; pages: () => readonly GraphPage[] | null}>;
const dragType = "application/x-kplex-selected-nodes";
const active = new WeakMap<App, GroupDrag>();
let sequence = 0;

export function startCanvasGroupDrag(app: App, event: DragEvent, pages: GroupDrag["pages"]): (() => void) | null {
  const data = event.dataTransfer;
  if (!data) return null;
  const drag = {token: String(++sequence), pages};
  data.setData(dragType, drag.token);
  const selected = pages() ?? [];
  const files = selected.flatMap(({file}) => file && app.vault.getFileByPath(file.path) === file ? [file] : []);
  const releaseNative = files.length === selected.length ? startFileExplorerDrag(app, event, [...new Set(files)]) : null;
  data.effectAllowed = releaseNative ? "all" : "move";
  active.set(app, drag);
  return () => {
    if (active.get(app) === drag) active.delete(app);
    releaseNative?.();
  };
}

export function readCanvasGroupDrag(app: App, data: DataTransfer, drop: boolean): {pages: readonly GraphPage[] | null} | null {
  if (!data.types.includes(dragType)) return null;
  const drag = active.get(app);
  return {pages: drag && (!drop || data.getData(dragType) === drag.token) ? drag.pages() : null};
}
