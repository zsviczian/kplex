/**
 * Native Obsidian view shells, active-view hotkey scopes and React-root lifecycle for K-Plex
 * surfaces. Owning-document focus listeners dim inactive brands and wake shared scheduling;
 * migration, view close and plugin unload release their exact document/window registrations.
 * The view owns reversible session display leases and restores them before close/unload or cross-document adoption. React registers/unregisters scoped actions with its owning surface. View registration
 * IDs stay stable; display titles use the plugin translator.
 */
import {indexedFile} from "../adapters/obsidian/indexPathPolicy";
import { ItemView, Scope, WorkspaceLeaf, type ViewStateResult } from "obsidian";
import { createRoot, type Root } from "react-dom/client";
import type KplexPlugin from "../main";
import type { KplexViewSurface } from "../settings";
import { readObsidianPresentationEnvironment } from "../adapters/obsidian/presentationEnvironment";
import { KplexApp } from "./App";
import { KplexDisplayModes, registerDisplayModeUnload } from "./KplexDisplayModes";
import { KplexCenterPresentation } from "./KplexCenterPresentation";
import { KplexDocumentSession, nativeLeafId } from "./KplexDocumentSession";
import {ElasticWorkspaceSession} from "./plexViews/elastic/session";

export const KPLEX_VIEW_TYPE = "k-plex-react-view";
export const KPLEX_SIDEPANEL_VIEW_TYPE = "k-plex-sidepanel-view";

abstract class BaseKplexView extends ItemView {
  documentSession: KplexDocumentSession | null = null;
  private centerPresentation: KplexCenterPresentation | null = null;
  private pendingState: Record<string, unknown> | null = null;
  private initializationGeneration = 0;
  private initializationTerminal = false;
  private closed = false;
  private root: Root | null = null;
  private windowMigrationCleanup: (() => void) | null = null;
  private ready = false;
  private renderGeneration = 0;
  private readyResolvers: Array<() => void> = [];
  private displayModes: KplexDisplayModes | null = null;
  private releaseDisplayLifecycle: (() => void) | null = null;
  private releaseIndexFocus: (() => void) | null = null;

  /** Bind the native leaf, inherited hotkey scope and K-Plex owner; React owns surface handlers. */
  constructor(leaf: WorkspaceLeaf, protected plugin: KplexPlugin) {
    super(leaf);
    this.scope = new Scope(this.app.scope);
  }

  /** Defaults become authoritative only after saved settings; buffered native state wins over those defaults. */
  private initializePresentation(): void {
    if (this.documentSession) return;
    this.documentSession = new KplexDocumentSession(this.plugin.settings, nativeLeafId(this.app.workspace, this.leaf), () => {
      this.app.workspace.requestSaveLayout();
      this.refreshTitle();
    });
    const owner = this.documentSession;
    owner.bindElastic(new ElasticWorkspaceSession(this.plugin, this.leaf, () => owner.persist(), owner.editMode));
    this.centerPresentation = new KplexCenterPresentation(this.plugin.settings, () => {this.app.workspace.requestSaveLayout();});
    if (this.pendingState) {this.restorePresentation(this.pendingState);this.pendingState = null;}
  }

  /** Apply the existing native session/center restore owners after initialization, without settings writes. */
  private restorePresentation(state: unknown): void {
    if (state && typeof state === "object" && "centerPresentation" in state) this.centerPresentation?.restore(state.centerPresentation);
    this.documentSession?.restore(state && typeof state === "object" && "plexSession" in state ? state.plexSession : undefined);
  }

  /** Each native leaf serializes its representation independently of other Plex views. */
  getState(): Record<string, unknown> {
    if (!this.documentSession || !this.centerPresentation) return {...super.getState(), ...structuredClone(this.pendingState)};
    return {...super.getState(), centerPresentation: {...this.centerPresentation.getSnapshot()}, plexSession: this.documentSession.getState()};
  }

  /** Restore native workspace state without writing plugin settings or replacing the React root. */
  async setState(state: unknown, result: ViewStateResult): Promise<void> {
    // Native workspace state is JSON; detach nested session/future values throughout the asynchronous settings wait.
    if (!this.documentSession) this.pendingState = state && typeof state === "object" ? structuredClone(state as Record<string, unknown>) : {};
    else this.restorePresentation(state);
    await super.setState(state, result);
    if (this.documentSession) this.plugin.onKplexViewStateRestored(this.leaf, this.documentSession);
    this.refreshTitle();
  }

  /** Return the localized native-view title without changing the view registration ID. */
  getDisplayText(): string {
    const elastic = this.documentSession;
    if (elastic?.plexView.definition.id === "elastic" && elastic.elastic?.file && indexedFile(this.app, elastic.elastic.file.path) === elastic.elastic.file) return elastic.elastic.file.basename;
    const pendingSession = this.pendingState?.plexSession;
    const pendingPath: unknown = pendingSession && typeof pendingSession === "object" ? Reflect.get(pendingSession, "centerPath") : null;
    const path = this.documentSession?.centerPath ?? (typeof pendingPath === "string" ? pendingPath : null);
    const file = path ? indexedFile(this.app, path) : null;
    return file?.basename ?? (path ? this.plugin.index?.get(path)?.name : null) ?? this.plugin.translator("view.displayName");
  }

  /** Obsidian 1.15's native updateHeader refreshes tab captions and accessible names together. */
  private refreshTitle(): void {
    const leaf = this.leaf as WorkspaceLeaf & {updateHeader?: () => void};
    leaf?.updateHeader?.();
  }
  /** Return the host Lucide icon ID used for the native K-Plex tab. */
  getIcon(): string { return "brain-circuit"; }
  /** Identify the owning surface so profile and environment policy stay outside the renderer. */
  protected abstract getSurface(): KplexViewSurface;

  /** Native fold ownership follows this exact React lifetime, independently of graph readiness. */
  getPlexFoldGeneration(): number { return this.renderGeneration; }

  /** Restore the same content node to its native group before a fold; Zen remains independent. */
  prepareForPlexFold(): void { this.displayModes?.exitFullscreen(false); }

  /** Resolve after initial rendering, or on close so pending callers cannot retain a dead view. */
  waitUntilReady(): Promise<void> {
    if (this.ready || this.closed || this.initializationTerminal) return Promise.resolve();
    return new Promise<void>((resolve) => this.readyResolvers.push(resolve));
  }

  /** Mark the initial render ready and release each queued readiness waiter exactly once. */
  private markReady(): void {
    if (this.ready) return;
    this.ready = true;
    for (const resolve of this.readyResolvers.splice(0)) resolve();
  }

  /** Rebind subscriptions when the active index is retired or replaced by a path-policy change. */
  rebindIndex(): void {
    if (!this.closed && this.root) {this.renderReact(); this.refreshTitle();}
  }

  /** Replace the React root in this owning document, releasing any previous root and listeners. */
  protected renderReact(): void {
    if (!this.documentSession || !this.centerPresentation || !this.displayModes) return;
    this.plugin.restorePlexFoldBeforeReveal(this.leaf);
    this.ready = false;
    const generation = ++this.renderGeneration;
    this.root?.unmount();
    this.root = createRoot(this.contentEl);
    this.root.render(<KplexApp
      plugin={this.plugin}
      surface={this.getSurface()}
      hostLeaf={this.leaf}
      translate={this.plugin.translator}
      environment={readObsidianPresentationEnvironment(this.contentEl.ownerDocument.defaultView ?? undefined)}
      displayModes={this.displayModes}
      centerPresentation={this.centerPresentation}
      documentSession={this.documentSession}
      onReady={/** Readiness belongs to the current mounted action/focus adapter, including migration. */ () => {
        if (generation === this.renderGeneration && this.root) this.markReady();
      }}
    />);
  }

  /** Open a native loading shell without delaying workspace restoration on saved settings or graph readiness. */
  async onOpen(): Promise<void> {
    await super.onOpen();
    this.closed = false;this.initializationTerminal = false;
    const generation = ++this.initializationGeneration;
    this.contentEl.empty();
    this.contentEl.addClass("kplex-view-host");
    this.contentEl.toggleClass("kplex-sidepanel-host", this.getSurface() === "sidepanel");
    this.contentEl.setAttribute("aria-busy", "true");
    this.contentEl.createDiv({text: this.plugin.translator("startup.loading"), attr: {role: "status"}});
    void this.plugin.whenInitialized().then(/** A closed/replaced native leaf cannot acquire services from a later completion. */ ready => {
      if (this.closed || generation !== this.initializationGeneration) return;
      if (this.leaf.view !== this) {this.initializationTerminal = true;for (const resolve of this.readyResolvers.splice(0)) resolve();return;}
      if (!ready) {this.showInitializationFailure();return;}
      this.initializePresentation();
      this.contentEl.empty();this.contentEl.removeAttribute("aria-busy");
      this.mountInitializedView();this.refreshTitle();
    }).catch(/** A render failure is terminal for this attempt, never an unhandled continuation or a default-settings canvas. */ error => {
      console.error("K-Plex view initialization failed", error);
      if (!this.closed && generation === this.initializationGeneration && this.leaf.view === this) this.showInitializationFailure();
    });
  }

  /** Terminal loading failure releases reveal waiters while keeping the buffered native state intact. */
  private showInitializationFailure(): void {
    this.initializationTerminal = true;this.contentEl.empty();this.contentEl.removeAttribute("aria-busy");
    this.contentEl.createDiv({text: this.plugin.translator("startup.failed"), attr: {role: "alert"}});
    for (const resolve of this.readyResolvers.splice(0)) resolve();
  }

  /** Mount the existing native display/action/index integration only after settings and services are authoritative. */
  private mountInitializedView(): void {
    this.displayModes = new KplexDisplayModes(this.contentEl, true, this.app);
    const workspace = this.app.workspace;
    /** Layout/migration can replace active native views without another focus event. */
    const syncNavigation = (): void => {
      const active = workspace.getActiveViewOfType(ItemView);
      this.displayModes?.setHostActive(active === this || Boolean(active && this.contentEl.contains(active.containerEl)), this.getSurface() !== "sidepanel");
      this.syncIndexActivity();
    };
    this.releaseDisplayLifecycle = registerDisplayModeUnload(this.plugin, this.displayModes);
    this.displayModes.ownCleanup(/** Plugin unload can retire a view before native onClose. */ () => {
      this.releaseIndexFocus?.();this.releaseIndexFocus = null;
    });
    const activeRef = this.app.workspace.on("active-leaf-change", /** A different native pane exits fullscreen; embedded content in this view retains its owner. */ leaf => {
      const active = leaf === this.leaf || Boolean(leaf && this.contentEl.contains(leaf.view.containerEl));
      this.displayModes?.setHostActive(active, this.getSurface() !== "sidepanel");
      if (!active) this.displayModes?.exitFullscreen(false);
      this.syncIndexActivity();
    });
    const renameRef = this.app.vault.on("rename", /** A same-file rename changes the native caption without resetting the camera. */ () => this.refreshTitle());
    const layoutRef = this.app.workspace.on("layout-change", /** Native layout destruction must never leave an orphaned fullscreen host. */ () => {
      if (!this.containerEl.isConnected) this.displayModes?.exitFullscreen(false);
      syncNavigation();
    });
    this.displayModes.ownCleanup(/** Remove exact workspace subscriptions on either view close or plugin unload. */ () => {
      workspace.offref(activeRef); workspace.offref(layoutRef); this.app.vault.offref(renameRef);
    });
    if (typeof this.containerEl.onWindowMigrated === "function") {
      this.windowMigrationCleanup = this.containerEl.onWindowMigrated(/** Unmount in the source realm before restoring an overlay host into its adopted native parent. */ () => {
        this.plugin.restorePlexFoldBeforeReveal(this.leaf);
        this.root?.unmount(); this.root = null;
        this.displayModes?.exitFullscreen();
        this.bindIndexFocus();
        syncNavigation();
        this.renderReact();
      });
    }
    this.bindIndexFocus();
    syncNavigation();
    this.renderReact();
    // View construction/reveal must never wait for a potentially long initial index. On mobile,
    // awaiting the build here makes the sidepanel appear not to open at all and can keep
    // setViewState() pending long enough for the WebView to look hung. Render the indexing state
    // immediately, then let the index publish asynchronously into the mounted React view.
    void this.plugin.onKplexViewOpened(this.leaf, this.documentSession ?? undefined).catch((error) => console.error("K-Plex view initialization failed", error));
  }

  /** Dim this surface's brand when another tab/window owns focus; shared index policy stays plugin-owned. */
  private syncIndexActivity(): void {
    const document = this.contentEl.ownerDocument;
    const active = this.app.workspace.getActiveViewOfType(ItemView) === this
      && document.visibilityState !== "hidden" && document.hasFocus();
    this.contentEl.toggleClass("kplex-index-background", !active);
    this.plugin.refreshIndexActivity();
  }

  /** Rebind exact owning-window listeners after migration, with no timer or retained retired document. */
  private bindIndexFocus(): void {
    this.releaseIndexFocus?.();
    const document = this.contentEl.ownerDocument, owner = document.defaultView;
    /** Use the current owning document after every native focus/visibility transition. */
    const sync = (): void => this.syncIndexActivity();
    owner?.addEventListener("focus", sync);
    owner?.addEventListener("blur", sync);
    document.addEventListener("visibilitychange", sync);
    this.releaseIndexFocus = /** Detach from the exact original targets, including a retired source window. */ () => {
      owner?.removeEventListener("focus", sync);owner?.removeEventListener("blur", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }

  /** Release window hooks, React resources and pending waiters before native view teardown. */
  async onClose(): Promise<void> {
    this.releaseIndexFocus?.();this.releaseIndexFocus = null;
    this.closed = true;this.initializationGeneration++;
    if (this.documentSession && this.leaf.view === this) this.plugin.restorePlexFoldBeforeReveal(this.leaf);
    this.displayModes?.dispose(); this.displayModes = null;
    this.releaseDisplayLifecycle?.(); this.releaseDisplayLifecycle = null;
    this.windowMigrationCleanup?.();
    this.windowMigrationCleanup = null;
    this.renderGeneration++;
    this.root?.unmount();
    this.root = null;
    this.ready = false;
    for (const resolve of this.readyResolvers.splice(0)) resolve();
    if (this.documentSession) this.plugin.onKplexViewClosed(this.leaf, this.documentSession);
    this.documentSession?.dispose();
    await super.onClose();
  }
}

export class KplexView extends BaseKplexView {
  /** Preserve the serialized normal/pop-out view type so existing workspaces restore unchanged. */
  getViewType(): string { return KPLEX_VIEW_TYPE; }
  /** Derive normal versus pop-out ownership from the native content document after each move. */
  protected getSurface(): KplexViewSurface {
    // A regular leaf can migrate into a popout. Its document lives in a different window then.
    return this.contentEl.ownerDocument.defaultView === window ? "leaf" : "popout";
  }
}

export class KplexSidepanelView extends BaseKplexView {
  /** Preserve the serialized sidepanel view type used by existing workspace state. */
  getViewType(): string { return KPLEX_SIDEPANEL_VIEW_TYPE; }
  /** Sidepanel shells always use the dedicated sidepanel layout and opening policy. */
  protected getSurface(): KplexViewSurface { return "sidepanel"; }
}
