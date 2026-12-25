/**
 * Native view-owned session display modes. Fullscreen leases the same React content node into its
 * owning document's viewport overlay, retaining native pane geometry and exact restoration position.
 * One document owner and an exact window pagehide lease prevent cross-view interference; close,
 * plugin unload and migration restore owned DOM and retire callbacks. No workspace layout writes,
 * persisted settings, browser fullscreen API or semantic/index operations cross this host boundary.
 * Windows toolbar geometry owns a per-entry lease. The active view also leases the owning window's
 * status bar and applicable legacy mobile navbar. Where Obsidian exposes native mobile chrome,
 * the fullscreen overlay signals viewport coverage. A separate native sidebar WebView leases
 * its drawer controls for the same fullscreen session.
 */
import type { App, Component } from "obsidian";
import { leaseFullscreenChrome } from "../adapters/obsidian/fullscreenChrome";
import { leaseMobileNavigationChrome, leaseMobileFullscreenDrawer } from "../adapters/obsidian/mobileNavigationChrome";
import { leaseNativeSidebarFullscreen } from "../adapters/obsidian/nativeSidebarFullscreen";
export type KplexDisplayModeState = Readonly<{ fullscreen: boolean; zen: boolean; revision: number }>;
const fullscreenOwners = new WeakMap<Document, KplexDisplayModes>();
const statusBarOwners = new WeakMap<Document, Set<KplexDisplayModes>>();

/** Register an isolated unload lease; closing a view clears its only captured controller reference. */
export function registerDisplayModeUnload(plugin: Pick<Component, "register">, modes: KplexDisplayModes): () => void {
  let current: KplexDisplayModes | null = modes;
  plugin.register(/** Plugin unload restores the active native lease, even before leaves close. */ () => { current?.dispose(); current = null; });
  return /** View close leaves the plugin's remaining cleanup inert without retaining a native view. */ () => { current = null; };
}

/** Keep independent Zen state and one reversible fullscreen overlay per owning document. */
export class KplexDisplayModes {
  private state: KplexDisplayModeState = { fullscreen: false, zen: false, revision: 0 };
  private listeners = new Set<() => void>();
  private transitions = new Set<() => void>();
  private overlay: HTMLElement | null = null;
  private anchor: HTMLElement | null = null;
  private parent: HTMLElement | null = null;
  private releaseWindow: (() => void) | null = null;
  private releaseChrome: (() => void) | null = null;
  private releaseDrawer: (() => void) | null = null;
  private releaseNativeSidebar: (() => void) | null = null;
  private disposed = false;
  private lifecycleCleanup = new Set<() => void>();
  private hostActive = false;
  private statusBarDocument: Document | null = null;
  private mainWorkspace = true;
  private mobileNavigation: ReturnType<typeof leaseMobileNavigationChrome>;

  /** Native overlay availability is supplied by the host, never the browser fullscreen API. */
  constructor(private readonly content: HTMLElement, readonly fullscreenAvailable: boolean, private readonly app?: App) {
    this.mobileNavigation = leaseMobileNavigationChrome(content);
  }

  /** Track native ownership. Normal sidebar focus keeps mobile navigation in its host layout. */
  setHostActive(active: boolean, mainWorkspace = true): void {
    if (this.disposed) return;
    this.hostActive = active; this.mainWorkspace = mainWorkspace;
    this.syncNativeChrome();
  }

  /** Apply per-pane padding and lease only the active view's owning window chrome. */
  private syncNativeChrome(): void {
    const {fullscreen, zen} = this.state;
    this.content.classList.toggle("kplex-zen-host", zen);
    const next = (fullscreen || this.hostActive) && this.content.isConnected ? this.content.ownerDocument : null;
    if (this.statusBarDocument !== next) {
      this.releaseStatusBar();
      if (next) {
        const owners = statusBarOwners.get(next) ?? new Set<KplexDisplayModes>();
        owners.add(this);
        statusBarOwners.set(next, owners);
        next.body.classList.add("kplex-status-bar-hidden");
        this.statusBarDocument = next;
      }
    }
    this.mobileNavigation.update(fullscreen || this.hostActive && (this.mainWorkspace || zen), fullscreen || zen);
  }

  /** Release the previous window even after the content has been adopted by a popout. */
  private releaseStatusBar(): void {
    const document = this.statusBarDocument;
    if (!document) return;
    this.statusBarDocument = null;
    const owners = statusBarOwners.get(document);
    owners?.delete(this);
    if (!owners?.size) {
      document.body.classList.remove("kplex-status-bar-hidden");
      statusBarOwners.delete(document);
    }
  }

  /** React receives a stable immutable snapshot until an actual mode changes. */
  getSnapshot = (): KplexDisplayModeState => this.state;
  /** Subscribe an exact renderer; retired subscribers cannot keep the native view alive. */
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return /** Remove only this renderer's subscription. */ () => { this.listeners.delete(listener); };
  };
  /** Prepare camera preservation before either native DOM movement or React's Zen layout change. */
  onBeforeResize(listener: () => void): () => void {
    this.transitions.add(listener);
    return /** Retire the exact graph generation's resize preparation. */ () => { this.transitions.delete(listener); };
  }
  /** Native event releases share the controller lifetime, independent of view close ordering. */
  ownCleanup(release: () => void): () => void {
    this.lifecycleCleanup.add(release);
    return /** A migrated renderer releases its exact cleanup without retaining retired controller ports. */ () => { this.lifecycleCleanup.delete(release); };
  }
  /** Notify the graph before dimensions change, then publish one new session snapshot. */
  private prepare(): void { for (const listener of this.transitions) listener(); }
  /** Publish independent mode facts without persisted settings or semantic notifications. */
  private publish(fullscreen: boolean, zen = this.state.zen): void {
    this.state = { fullscreen, zen, revision: this.state.revision + 1 };
    this.syncNativeChrome();
    for (const listener of this.listeners) listener();
  }
  /** Restore an owned HTML control after same-document movement; realm identity may differ in popouts. */
  private restoreFocus(focused: Element | null): void {
    if (focused && this.content.contains(focused) && focused.namespaceURI === "http://www.w3.org/1999/xhtml") (focused as HTMLElement).focus({ preventScroll: true });
  }
  /** Hide or restore only K-Plex chrome, retaining graph controls and the other mode. */
  toggleZen(): void {
    this.setZen(!this.state.zen);
  }
  /** Enforce an exact session state without blind toggles or changing fullscreen. */
  setZen(enabled: boolean): void {
    if (this.disposed || this.state.zen === enabled) return;
    this.prepare(); this.publish(this.state.fullscreen, enabled);
  }
  /** Move the same React host into its viewport overlay and acquire fullscreen chrome for that document. */
  toggleFullscreen(): void {
    if (this.state.fullscreen) { this.exitFullscreen(); return; }
    if (this.disposed || !this.fullscreenAvailable || !this.content.isConnected || !this.content.parentElement) return;
    const document = this.content.ownerDocument;
    fullscreenOwners.get(document)?.exitFullscreen(false);
    this.prepare();
    this.parent = this.content.parentElement;
    this.anchor = this.parent.createDiv({ cls: "kplex-fullscreen-anchor", attr: { "aria-hidden": "true" } });
    this.parent.insertBefore(this.anchor, this.content);
    // Obsidian's native mobile chrome scanner checks the main body's direct children when inserted.
    const body = document.body;
    const coversNativeChrome = body.classList.contains("has-native-chrome") && !body.classList.contains("is-sidebar-web-view");
    this.overlay = document.body.createDiv({
      cls: "kplex-fullscreen-overlay",
      attr: coversNativeChrome ? { "data-covers-native-chrome": "true" } : undefined,
    });
    const focused = document.activeElement;
    this.releaseDrawer = leaseMobileFullscreenDrawer(this.content);
    if (this.app) this.releaseNativeSidebar = leaseNativeSidebarFullscreen(this.app, this.content);
    this.overlay.appendChild(this.content);
    fullscreenOwners.set(document, this);
    this.releaseChrome = leaseFullscreenChrome(this.overlay, /** Toolbar wrapping uses the same camera-preservation boundary as native movement. */ () => this.prepare());
    const ownerWindow = document.defaultView;
    if (ownerWindow) {
      const exit = /** Restore the content before its owning window is retired without stealing native focus. */ (): void => this.exitFullscreen(false);
      ownerWindow.addEventListener("pagehide", exit);
      this.releaseWindow = /** Remove this exact overlay's window callback. */ () => ownerWindow.removeEventListener("pagehide", exit);
    }
    this.publish(true);
    this.restoreFocus(focused);
  }
  /** Retire chrome observations before restoring the original/adopted anchor; native pane changes may decline focus. */
  exitFullscreen(restoreFocus = true): void {
    if (!this.overlay) return;
    this.prepare();
    const document = this.overlay.ownerDocument, focused = this.content.ownerDocument.activeElement;
    this.releaseChrome?.(); this.releaseChrome = null;
    this.releaseDrawer?.(); this.releaseDrawer = null;
    this.releaseWindow?.(); this.releaseWindow = null;
    if (this.anchor?.parentElement) this.anchor.parentElement.insertBefore(this.content, this.anchor);
    else if (this.parent) this.parent.appendChild(this.content);
    this.anchor?.remove(); this.anchor = null; this.parent = null;
    this.overlay.remove(); this.overlay = null;
    this.releaseNativeSidebar?.(); this.releaseNativeSidebar = null;
    if (fullscreenOwners.get(document) === this) fullscreenOwners.delete(document);
    this.publish(false);
    if (restoreFocus) this.restoreFocus(focused);
  }
  /** Close/unload cleanup is idempotent and touches only this controller's overlay and subscribers. */
  dispose(): void {
    if (this.disposed) return;
    this.exitFullscreen(false); this.disposed = true;
    this.mobileNavigation.dispose();
    this.content.classList.remove("kplex-zen-host");
    this.releaseStatusBar();
    for (const release of this.lifecycleCleanup) release(); this.lifecycleCleanup.clear();
    this.listeners.clear(); this.transitions.clear();
  }
}
