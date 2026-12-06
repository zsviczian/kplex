/** Own the native Sidecar's YouTube media surface and its guest-browser lifetime. */
import {ItemView, Platform, type ViewStateResult, type WorkspaceLeaf} from "obsidian";
import type {Translator} from "../lang";
import {youtubeEmbed} from "./features/urlEmbed";

export const KPLEX_YOUTUBE_VIEW_TYPE = "kplex-youtube-player";
const playerReferrer = "https://sketch-your-mind.com/kplex/";

export class KplexYouTubePlayerView extends ItemView {
  private url: string | null = null;
  private releaseMigration?: () => void;
  private mounted = false;

  /** One leaf owns one player. The caller supplies its translator and explicit browser action. */
  constructor(leaf: WorkspaceLeaf, private readonly translate: Translator,
    private readonly openBrowser: (url: string, document: Document) => void) {super(leaf);}

  /** Supply the registered workspace state identity. */
  getViewType(): string {return KPLEX_YOUTUBE_VIEW_TYPE;}

  /** Label the native tab and accessible embedded player. */
  getDisplayText(): string {return this.translate("sidecar.youtubePlayer");}

  /** Use Obsidian's media icon for this specific view. */
  getIcon(): string {return "circle-play";}

  /** Keep the original URL available for indexed-node matching and Sidecar restoration. */
  getState(): Record<string, unknown> {return this.url ? {url: this.url} : {};}

  /** Reject invalid saved state and leave a same-video player running during native layout updates. */
  async setState(state: unknown, result: ViewStateResult): Promise<void> {
    const raw = (state as {url?: unknown} | null)?.url;
    const next = typeof raw === "string" && youtubeEmbed(raw) ? raw : null;
    if (this.url !== next) {
      this.url = next;
      if (this.mounted) this.renderPlayer();
    }
    await super.setState(state, result);
  }

  /** Mount using the adopted window's DOM and replace the old guest if the leaf migrates. */
  async onOpen(): Promise<void> {
    this.mounted = true;
    this.contentEl.addClass("kplex-youtube-player");
    this.renderPlayer();
    this.releaseMigration = this.containerEl.onWindowMigrated?.(/** A guest belongs to the window where it was created. */ () => this.renderPlayer());
  }

  /** Removing the guest stops its media when the user changes views or closes the Sidecar. */
  async onClose(): Promise<void> {
    this.mounted = false;
    this.releaseMigration?.();
    this.releaseMigration = undefined;
    this.contentEl.empty();
    this.contentEl.removeClass("kplex-youtube-player");
  }

  /** Use YouTube's real controls without autoplay or requesting pages from unrecognized hosts.
   * Desktop guests can send the referring client identity before navigation. The browser
   * action is always available, including for videos that disable embedded playback. */
  private renderPlayer(): void {
    this.contentEl.empty();
    const target = this.url && youtubeEmbed(this.url);
    if (!target) return;
    const embed = new URL(target.url);
    const watch = new URL("https://www.youtube.com/watch");
    watch.searchParams.set("v", embed.pathname.split("/").at(-1)!);
    const start = embed.searchParams.get("start");
    if (start) watch.searchParams.set("t", start);
    const actions = this.contentEl.createDiv("kplex-youtube-player-actions");
    const open = actions.createEl("button", {type: "button", text: this.translate("graph.openBrowser")});
    open.addEventListener("click", /** Open the corresponding video and start time in the owner window. */
      () => this.openBrowser(watch.href, open.ownerDocument));
    const surface = this.contentEl.createDiv("kplex-youtube-player-surface");
    surface.style.setProperty("--kplex-youtube-ratio", String(target.aspectRatio ?? 16 / 9));
    const frameClass = {cls: "kplex-youtube-player-frame"};
    const frame = Platform.isMobile ? surface.createEl("iframe", frameClass) : surface.createEl("webview", frameClass);
    frame.setAttribute("title", this.getDisplayText());
    if (Platform.isMobile) {
      frame.setAttribute("allow", "fullscreen; picture-in-picture; encrypted-media");
      frame.setAttribute("allowfullscreen", "");
      frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-presentation");
      frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    } else {
      frame.setAttribute("webpreferences", "contextIsolation=yes, nodeIntegration=no, sandbox=yes");
      frame.setAttribute("httpreferrer", playerReferrer);
    }
    frame.setAttribute("src", embed.href);
  }
}
