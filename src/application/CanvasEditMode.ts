import type {ActionContext} from "./ActionManager";

/** Canvas commands may write vault content or change an editable canvas document. */
export function actionEditsCanvas({metadata, target}: Pick<ActionContext, "metadata" | "target">): boolean {
  const id = metadata.id;
  const opensExisting = id === "node.open" && target.kind === "node" && target.node.kind !== "ghost";
  return metadata.effect === "vault-write" && !opensExisting
    || id === "editor.expand" || id === "view.center-editor.toggle"
    || id.startsWith("view.sidecar.") && id !== "view.sidecar.detach"
    || id === "node.show-properties" || id === "note-type.review"
    || id.startsWith("node.daily.link-") || id.startsWith("node.elastic.") || id === "node.new-elastic"
    || id === "view.elastic.save" || id === "view.elastic.save-as" || id === "view.elastic.undo"
    || id === "view.elastic.text-card.add" || id === "view.elastic.native.tighten-text"
    || id === "view.publish.open" || id.startsWith("composer.") && id !== "composer.cancel";
}

/** Ephemeral edit authority for one live canvas. No value enters workspace or vault settings. */
export class CanvasEditMode {
  private readOnly = false;
  private revision = 0;
  private disposed = false;
  private readonly listeners = new Set<() => void>();

  getSnapshot = (): boolean => this.readOnly;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  /** Previously issued edit receipts stay retired even after editing is turned back on. */
  capture(): () => boolean {
    const revision = this.revision, allowed = !this.readOnly;
    return () => allowed && !this.disposed && this.revision === revision;
  }

  set(readOnly: boolean): void {
    if (this.disposed || readOnly === this.readOnly) return;
    this.readOnly = readOnly;
    this.revision++;
    for (const listener of this.listeners) listener();
  }

  dispose(): void {
    this.disposed = true;
    this.listeners.clear();
  }
}
