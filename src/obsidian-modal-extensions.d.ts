import "obsidian";

declare module "obsidian" {
  interface Modal {
    /** Native handler consults this before dismissing from the backdrop or a header swipe. */
    canDismiss(): boolean;
    /**
     * Undocumented runtime hook present in Obsidian's Modal implementation.
     *
     * This is the Obsidian implementation of onEscape:
     *
     *     e.prototype.onEscapeKey = function(e) {
     *         e.defaultPrevented || (e.preventDefault(),
     *         this.close())
     *     }
     */
    onEscapeKey(event: KeyboardEvent): void;
  }
}
