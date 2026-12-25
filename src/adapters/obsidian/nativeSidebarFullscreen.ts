/**
 * Owns the native button lease for fullscreen in a phone sidebar WebView. Obsidian 1.16
 * builds these controls from sidebar descriptors independently of the main body's overlays.
 * Scope the compatibility hooks to the active drawer and restore them when its session ends.
 */
import type { App } from "obsidian";

type Sidebar = "left" | "right";
type AndroidSidebarBar = { side: Sidebar; width: number; title: unknown; views: unknown; more: unknown; end: unknown };
type NativeSidebarChrome = {
  getAndroidSidebarBar: (side: Sidebar) => AndroidSidebarBar | null;
  getOwnBarSidebarRect: (side: Sidebar) => DOMRectReadOnly | null;
  requestPost: () => void;
};
type SidebarLease = { sides: Map<Sidebar, number>; restore: () => void };

const leases = new WeakMap<NativeSidebarChrome, SidebarLease>();

/** Use only the descriptor hooks present in Obsidian's native chrome owner. */
function readChrome(app: App): NativeSidebarChrome | null {
  const chrome = (app as App & { nativeChrome?: Partial<NativeSidebarChrome> }).nativeChrome;
  if (!chrome || typeof chrome.getAndroidSidebarBar !== "function" ||
    typeof chrome.getOwnBarSidebarRect !== "function" || typeof chrome.requestPost !== "function") return null;
  return chrome as NativeSidebarChrome;
}

/** Replace one callable while preserving its original own or inherited property on release. */
function wrapChromeMethod<Key extends "getAndroidSidebarBar" | "getOwnBarSidebarRect">(
  chrome: NativeSidebarChrome, key: Key, wrap: (original: NativeSidebarChrome[Key]) => NativeSidebarChrome[Key],
): (() => void) | null {
  const descriptor = Object.getOwnPropertyDescriptor(chrome, key);
  const wrapped = wrap(chrome[key]);
  if (!Reflect.set(chrome, key, wrapped)) return null;
  return /** Release this exact wrapper and leave any later replacement owned by its caller. */ () => {
    if (chrome[key] !== wrapped) return;
    if (descriptor) Reflect.defineProperty(chrome, key, descriptor);
    else Reflect.deleteProperty(chrome, key);
  };
}

/** One native publisher can serve both sidebar WebViews, including during drawer transitions. */
function createLease(chrome: NativeSidebarChrome): SidebarLease | null {
  const sides = new Map<Sidebar, number>();
  const restoreAndroid = wrapChromeMethod(chrome, "getAndroidSidebarBar", original =>
    /** Keep Android's side and width for the child WebView while sending an empty button bar. */
    function (this: NativeSidebarChrome, side) {
      const bar = Reflect.apply(original, this, [side]);
      return bar && sides.has(side) ? { ...bar, title: null, views: null, more: null, end: null } : bar;
    });
  if (!restoreAndroid) return null;
  const restoreIos = wrapChromeMethod(chrome, "getOwnBarSidebarRect", original =>
    /** iOS builds both the drawer toolbar and the left vault switcher from this rectangle. */
    function (this: NativeSidebarChrome, side) {
      return sides.has(side) ? null : Reflect.apply(original, this, [side]);
    });
  if (!restoreIos) { restoreAndroid(); return null; }
  return {
    sides,
    /** Restore the host methods once the last sidebar leaves fullscreen. */
    restore() { restoreIos(); restoreAndroid(); },
  };
}

/** Suppress controls for the drawer containing this host before it moves to the overlay. */
export function leaseNativeSidebarFullscreen(app: App, content: HTMLElement): (() => void) | null {
  if (!content.ownerDocument.body.classList.contains("is-sidebar-web-view")) return null;
  const drawer = content.closest(".workspace-drawer");
  // The host's descriptor keys are logical sides, even when the drawer classes also encode RTL placement.
  const side = drawer?.classList.contains("mod-primary") ? "left" : drawer?.classList.contains("mod-secondary") ? "right" : null;
  const chrome = side && readChrome(app);
  if (!side || !chrome) return null;
  const lease = leases.get(chrome) ?? createLease(chrome);
  if (!lease) return null;
  leases.set(chrome, lease);
  const { sides } = lease;
  sides.set(side, (sides.get(side) ?? 0) + 1);
  chrome.requestPost();
  let released = false;
  return /** Recompute from the live host state after release, including changes to Sync or the active view. */ () => {
    if (released) return;
    released = true;
    const remaining = (sides.get(side) ?? 1) - 1;
    if (remaining > 0) sides.set(side, remaining);
    else sides.delete(side);
    if (sides.size === 0) {
      lease.restore();
      leases.delete(chrome);
    }
    chrome.requestPost();
  };
}
