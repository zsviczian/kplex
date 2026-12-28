/** Own a fileless native Markdown editor. The Canvas session remains the sole text writer. */
import {vaultContentBlock} from "./vaultContentPolicy";
import {MarkdownView, Platform, type App, type WorkspaceLeaf} from "obsidian";
import {mountEmbeddedWorkspaceLeaf} from "./embeddedMarkdownLeaf";
import {focusEmbeddedMarkdownView, registerEmbeddedMarkdownFocus} from "./embeddedMarkdownFocus";

type SourceView = MarkdownView & {modes?: {source?: MarkdownView["currentMode"]}; setMode?: (mode: MarkdownView["currentMode"]) => void};

/** Clipboard images can arrive without a filename or file extension. */
function attachmentName(image: File): string {
  const name = image.name.split(/[\\/]/).at(-1)?.trim() ?? "";
  if (/\.[a-z0-9]{1,10}$/i.test(name)) return name;
  const extension = image.type === "image/jpeg" ? "jpg" : /^image\/([a-z0-9]{1,10})(?:\+xml)?$/u.exec(image.type)?.[1];
  if (!extension) throw new Error("Unsupported image format");
  return `${name || "Pasted image"}.${extension}`;
}

/** Reuse the native editing surface without opening, creating or saving a Markdown file. */
export function mountEmbeddedMarkdownFragment(app: App, hostLeaf: WorkspaceLeaf, host: HTMLElement, markdown: string,
  changed: (markdown: string) => void, failed: (error: unknown) => void) {
  class FragmentView extends MarkdownView {
    constructor(leaf: WorkspaceLeaf) {
      super(leaf);
      this.allowNoFile = true;
      this.file = null;
    }

    /** Editor changes are recorded synchronously through the exact fragment owner. */
    override async save(): Promise<void> {}
  }

  const embedded = mountEmbeddedWorkspaceLeaf(app, hostLeaf, host);
  const {leaf} = embedded, view = new FragmentView(leaf) as SourceView;
  let live = true, ready = false;
  const activate = (): void => {
    const keepHost = Platform.isMobile || Boolean(hostLeaf.view.containerEl.closest(".workspace-sidedock"));
    app.workspace.setActiveLeaf(keepHost ? hostLeaf : leaf, {focus: false});
  };
  const releaseFocus = registerEmbeddedMarkdownFocus(host, activate, () => live && ready);
  const change = app.workspace.on("editor-change", (editor, info) => {
    if (live && ready && info === view) changed(editor.getValue());
  });
  void leaf.open(view).then(() => {
    if (!live) {embedded.dispose(); return;}
    if (view.modes?.source) view.setMode?.(view.modes.source);
    view.setViewData(markdown, true);
    ready = true;
    focusEmbeddedMarkdownView(host, view, activate);
  }).catch((error: unknown) => {if (live) failed(error);});

  return {
    /** A document-level Undo or restore may replace the card while this editor still owns its caret. */
    sync(markdown: string) {
      if (live && ready && view.editor.getValue() !== markdown.replace(/\r\n/g, "\n")) view.setViewData(markdown, false);
    },
    /** Save a dropped or pasted image in Obsidian's configured attachment folder. */
    async insertImage(image: File, sourcePath: string, current: () => boolean) {
      if (!live || !ready || !current()) return;
      const {editor} = view;
      const from = editor.getCursor("from"), to = editor.getCursor("to"), before = editor.getValue();
      const path = await app.fileManager.getAvailablePathForAttachment(attachmentName(image), sourcePath);
      const bytes = await image.arrayBuffer();
      if (!live || !current()) return;
      if (vaultContentBlock(app)) return;
      const file = await app.vault.createBinary(path, bytes);
      if (!live || !current()) return;
      if (vaultContentBlock(app)) return;
      const link = app.fileManager.generateMarkdownLink(file, sourcePath);
      const embed = link.startsWith("!") ? link : "!" + link;
      if (before === editor.getValue()) editor.replaceRange(embed, from, to);
      else editor.replaceSelection(embed);
    },
    dispose() {
      if (!live) return;
      live = false;
      releaseFocus();
      app.workspace.offref(change);
      embedded.dispose();
    },
  };
}
