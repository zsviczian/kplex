# Vault policies

Right-click the canvas background and choose **Read-only mode** to explore one
canvas without editing from it. You can search, follow connections, open
existing notes, and use Sidecar to attach and navigate adjacent panes. K-Plex
blocks connection drags, canvas editors, and actions that create, change,
move, or delete files or relationships from that canvas. It also blocks
editing the layout of an Elastic Canvas document. Edits already accepted by
Obsidian or an automated template can finish.

The checkmark belongs to the current canvas. Choose the menu item again to
resume editing. Other canvases and native Obsidian document tabs, including
the Sidecar, remain editable. Closing the canvas or reloading K-Plex resets
the mode.

Open **Indexing config ? Never index**. Pick a folder from the suggestions
or enter a case-sensitive vault-relative path. Use **+** to add it and **?**
to remove a path. Choose **Apply paths** to save the complete list and rebuild
the graph. A rule matches the exact path and any descendant. Include the
extension for a file. Forward and back slashes are
accepted as separators. For example, `Private` covers `Private/Draft.md` and
`Attachments/Scan.png` covers that attachment. `/` excludes all physical
sources. Rules are literal and stay at their configured coordinates when a
file or folder is moved.

K-Plex drops relationship declarations and link occurrences that target an
excluded path, along with property values that contain those links. It also
filters physical search, node imagery, saved destinations, and publication
note and asset selection. Text authored in included notes can still mention
excluded notes or copy their contents. Obsidian's index, other plugins,
already exported files and backups have their own storage lifetimes.

Applying a different rule set retires the active index and deletes its local
index cache before normal preparation resumes. The cache's policy fingerprint
prevents an older, less restrictive cache from being restored on startup.
Crossing the policy boundary during a rename also replaces the cache because
retired source generations may retain old declarations. This can temporarily
clear the graph and require more work than an ordinary file move. Unchanged
rules use the normal warm startup and incremental indexing paths.
