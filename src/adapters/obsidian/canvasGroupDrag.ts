/** Private native drag payload. A retired gesture cannot become a single-file or external drop. */
import type {App} from "obsidian";
import type {GraphPage} from "../../types";

type GroupDrag = Readonly<{token: string; pages: () => readonly GraphPage[] | null}>;
const dragType = "application/x-kplex-selected-nodes";
const active = new WeakMap<App, GroupDrag>();
let sequence = 0;

export function startCanvasGroupDrag(app: App, data: DataTransfer, pages: GroupDrag["pages"]): () => void {
  const drag = {token: String(++sequence), pages};
  data.setData(dragType, drag.token);
  data.effectAllowed = "move";
  active.set(app, drag);
  return () => {if (active.get(app) === drag) active.delete(app);};
}

export function readCanvasGroupDrag(app: App, data: DataTransfer, drop: boolean): {pages: readonly GraphPage[] | null} | null {
  if (!data.types.includes(dragType)) return null;
  const drag = active.get(app);
  return {pages: drag && (!drop || data.getData(dragType) === drag.token) ? drag.pages() : null};
}
