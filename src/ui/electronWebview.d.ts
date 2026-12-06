export {};

declare global {
  interface HTMLElementTagNameMap {
    /** Electron guest element. Only create this tag on the desktop host. */
    webview: HTMLElement;
  }
}
