/** Copy for the standalone English-language publication reader. */
export const compassControls = {
  licenses: "Runtime licenses",
  close: "Close",
  mindMap: "Mind Map", expandBranch: "Expand branch", collapseBranch: "Collapse branch",
  graphOptions: "Graph options", crossLinks: "Show crosslinks", linkOntology: "Show link ontology",
  view: "Compass", back: "History back", forward: "History forward", zoomIn: "Zoom in", zoomOut: "Zoom out", fit: "Fit graph",
  loadFailed: "Could not open this publication", retry: "Retry", loading: "Opening publication…", loadingNote: "Opening note…",
  find: "Find note", fullText: "Include note text", searchLoading: "Loading note search…", searchUnavailable: "Note search is unavailable",
  address: "Note address", open: "Open", nodeUnavailable: "That thought is unavailable in this publication",
  copyAddress: "Copy note address", addressCopied: "Note address copied",
  copyShortAddress: "Copy link (short ID)", copyFullAddress: "Copy link (full ID)",
  ambiguousAddress: "This short ID matches several notes. Use the full ID.",
  pins: "Pins", history: "Session history",
  backTooltip: "History back (Alt + ←)", forwardTooltip: "History forward (Alt + →)",
  showSidecarTooltip: "Show Sidecar (Alt + Shift + S)", hideSidecarTooltip: "Hide Sidecar (Alt + Shift + S)",
  chooseNote: "Choose a matching thought", chooseAddress: "Enter a note ID to select another match",
  showSidecar: "Show Sidecar", hideSidecar: "Hide Sidecar", closeSidecar: "Close Sidecar",
  showSiblings: "Show siblings", hideSiblings: "Hide siblings", siblings: "Siblings",
  friends: "Friends / Previous", challengers: "Challengers / Next", lateral: "Friends, challengers, and sequence",
  darkMode: "Dark mode", lightMode: "Light mode", systemTheme: "System theme",
  sidecar: "Sidecar", sidecarHide: "Hide", sidecarLeft: "Left", sidecarRight: "Right", sidecarBottom: "Bottom",
  openWebsite: "Open original in a new tab",
  webFrameHelp: "If the page is blank or blocked, open the original.",
  githubLoading: "Loading GitHub preview…",
  githubPreviewUnavailable: "GitHub preview unavailable. Open the original to view the page.",
  githubOpenOriginal: "View this GitHub page in a browser tab.",
  githubNoCommits: "No commits in this comparison.",
  githubCommitCount: (shown: number, total: number) => `Showing ${shown} of ${total} commits`,
  resizeSidecar: "Resize Sidecar", dockSidecarBottom: "Move Sidecar below", dockSidecarRight: "Move Sidecar right",
  noteUnavailable: "Could not open this note", mediaUnavailable: "Some media could not be opened", noDocument: "No document is available for this thought",
  downloadAsset: "Download file", sceneLimited: "Some connections are outside this view’s display limit", themeUnavailable: "Using the default colors",
  insecure: "Open this publication over HTTPS or through a local preview server",
} as const;

export const readerThemeControls = {
  label: "Color theme", light: "Light", dark: "Dark", auto: "Auto",
  trigger: (theme: string) => `Color theme (${theme})`,
} as const;

export const readerBrandControls = {
  label: "K-Plex resources",
  github: "K-Plex on GitHub",
  npm: "K-Plex Web Player on npm",
  community: "K-Plex in Obsidian Community Plugins",
  playlist: "K-Plex YouTube playlist",
  book: "Sketch Your Mind book",
} as const;
