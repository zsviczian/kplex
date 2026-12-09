# Elastic Canvas

Choose **Elastic Canvas** under **Views and lenses → Canvas view** to start with the current node. Returning to the view brings back the tab's existing exploration. Choose **New Elastic Canvas** to start over, or use **New Elastic Canvas from this node** to start from a node you are looking at.

![A research exploration with ten file cards and a labeled local connection in Elastic Canvas](elastic-canvas.png)

## Explore and arrange

- Select a node to bring it into focus. Double-click a file node to open the document through K-Plex's usual opening behavior.
- Use **Explore neighbors** to reveal connected nodes. Fold a branch to put it away. Nodes that another open branch still supports stay visible.
- Drag a node's body to move it and the branch it introduced. Hold Shift to move just the node, or use **Move this card only** in the node menu. **Anchor position** stops a branch move at that node.
- Drag a relationship gate to use the usual relationship tools. To export a link into an editor or another view, drag from the node's link handle.
- **Add local connection** joins two nodes in this canvas. The link lives in the canvas file. **Convert to relationship** opens the relationship composer when the connection belongs in your notes.

## Save and reopen

The canvas file actions contain **Save canvas**, **Save canvas as**, **Open saved canvas**, and **Open in Obsidian Canvas**. Choose a default folder under **Settings → K-Plex → Canvas behavior → Views → Elastic Canvas**. Each named exploration is a standard Obsidian Canvas file. In Files, use **Open as Elastic Canvas** to open one in K-Plex. Ordinary Canvas files can also be opened this way. **Save As** adopts them into a new Elastic Canvas file.

The file keeps your visible arrangement, folded branches, anchors, and local connections. Native annotations, groups, and additional copies of a file card stay in the document. K-Plex shows a message when some of those cards have no representation in its current view.

Enable **Automatically save named canvases** to save settled edits after the first manual save. Autosave pauses while the file is open in Obsidian Canvas. K-Plex keeps unsaved changes in this vault's local recovery storage.

## Editing the same file in both views

When the same file is open in another native Obsidian Canvas tab, K-Plex asks whether to lock editing until that tab closes. **Lock K-Plex editing** is the default choice. You can still navigate the exploration, pan, and zoom. Closing the last native Canvas tab lets K-Plex reload the saved geometry before it accepts edits.

![Obsidian’s parallel-edit prompt with Lock K-Plex editing, Keep editing both, and Remember my choice](elastic-canvas-lock.png)

**Remember my choice** saves the policy. Change it at any time under **When also open in Obsidian Canvas** in Elastic Canvas settings. **Keep editing both** allows parallel editing. Native autosave and Undo can still overwrite another editor's changes. If K-Plex detects that the saved file changed while you were editing its draft, it keeps your draft and offers to reload or save a copy.

Obsidian Sync can also resolve simultaneous edits to Canvas files by keeping the most recently modified version. [Obsidian Sync conflict handling](https://obsidian.md/help/sync/troubleshoot)

## Large explorations

An exploration supports up to 5,000 members. K-Plex limits the mounted scene to 2,048 cards and renders a window around the current viewport. Folding a branch or moving the camera keeps offscreen cards in the exploration and in the saved file. For a canvas containing only native annotations or groups, use Obsidian Canvas to work with those cards.
