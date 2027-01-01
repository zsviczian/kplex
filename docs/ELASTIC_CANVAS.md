# Exploration Canvas

Choose **Exploration Canvas** under **Views and lenses → Canvas view** to start with the current node. Returning to the view brings back the tab's existing exploration. Choose **New Exploration Canvas** to start over, or use **New Exploration Canvas from this node** to start from a node you are looking at.

![A research exploration with ten file cards and a labeled local connection in Exploration Canvas](elastic-canvas.png)

## Explore and arrange

- Select a node to bring it into focus. Double-click a file node to open the document through K-Plex's usual opening behavior. Hover over any card for one second to reveal its **…** menu. The button stays on that card until you hover over another card for one second. On touchscreens, tap a card to reveal its menu.
- The document icon opens an editor on the card. It also appears on recognized YouTube videos and, while Obsidian's Web Viewer is enabled, on other web links.
- Use **+ (Explore neighbors)** to reveal connected nodes and **−** to fold the branch. Nodes that another open branch still supports stay visible. Reopen a folded branch with its regular **+**. The **Add more neighbors** button, shown as a list with a plus, adds more matching neighbors to an already open branch and keeps its current cards in place. Cards you explicitly remove stay out of automatic exploration until you add them back yourself.
- Drag a card to move it on its own. Shift-drag also moves directly connected cards. Ctrl+Shift-drag (Command+Shift-drag on Mac) moves cards up to two connections away. **Keep card fixed** anchors a card and stops movement through it. The anchor icon marks a fixed card.
- Shift-click cards to add or remove them from a selection. Use **Select** in a card's context menu to add its visible children, parents, or other relations. Drag a selected card to move the group while keeping the spacing between cards. Fixed cards stay in place.
- Drag a relationship gate to use the usual relationship tools. The link handle copies a link when clicked. Drag it into a note to insert the link, onto blank space in another Exploration Canvas to add the card, or onto the center of another K-Plex view to navigate there.
- **Connect cards on this canvas** draws a line between two cards and stores it in the canvas file. Use **Convert to relationship** to open the relationship composer when the connection belongs in your notes.

Open **Canvas layout** to choose **Connect through gates** and **Curved connectors** independently. The same preferences are available in Exploration Canvas settings. With gates off, connectors leave the card at its edge along the center-to-center route.

Under **Views and lenses**, **Cross-links** controls additional relationships between displayed cards. Discovery connections and links drawn on the canvas form its primary links. Filters hide and restore cards at their saved positions. When a filter makes **Add more neighbors** available, its icon briefly lights up. Hover over the icon for a reminder of what it does. The current card stays visible while you work. Reflow, Siblings and Sort within zone are unavailable in this view.

## Canvas-only notes

Choose **Add canvas-only note** in the canvas menu. Click the body to open Obsidian's Markdown editor, then select **Done** to return to the formatted view. Use Markdown embeds such as `![[diagram.png]]`, or paste or drop an image into the editor to save it to Obsidian's attachment folder and insert an embed.

Drag any edge or corner to resize the card. Use the chevron to fold the card to its first line and retain its expanded size. Drag from any of its four gates to a card or gate to make a connection. Drags to or from a canvas-only note create a connection on the canvas. Drag the header to move the card on a touch screen.

Markdown, expanded dimensions, placement, and connections are saved in standard JSON Canvas fields. A text card keeps its width and height between Exploration Canvas and Obsidian Canvas. Resize a card in either view to update its saved dimensions. K-Plex stores the fold in its own card metadata.

K-Plex keeps new text cards close to the notes they connect to in Obsidian Canvas. For an existing canvas with long text links, choose **Open in Obsidian Canvas with shorter text links** in the canvas menu. This adjusts the saved native text positions while keeping their Exploration Canvas positions and card sizes.

Open the card’s **Card actions** menu to connect it to another card or choose **Convert to Markdown file**. Choose a filename, a vault folder and an optional Note Type. For each connected Markdown file, choose the relationship property to write in the new note’s YAML or explicitly keep the connection on the canvas. A connection to another canvas-only note stays on the canvas until you convert that second note. Other notes are left untouched.

## Save and reopen

Share a saved exploration by choosing it in [Publish a static K-Plex site](PUBLISH.md). Readers can move cards, hide them, and explore connections to other published notes. **Reset canvas layout** restores the published arrangement.

Open the canvas menu beside the canvas name and choose **Save canvas as** to name a new exploration. Your first save also asks for a folder. You can choose an existing folder or type a new path. K-Plex remembers the folder after saving and uses it for future canvases. You can set or change it under **Settings → K-Plex → Canvas behavior → Views → Exploration Canvas**. The canvas menu also offers **Open saved canvas** and **Open in Obsidian Canvas**. Each named exploration is a standard Obsidian Canvas file. In Files, use **Open as Exploration Canvas** to open one in K-Plex. Ordinary Canvas files can also be opened this way. **Save canvas as** adopts them into a new Exploration Canvas file.

The file keeps your visible arrangement, folded branches, anchors, and canvas connections. Newly saved folder, tag, and unresolved-note cards have type labels in Obsidian Canvas. K-Plex previews native annotations and groups. If K-Plex reports that some cards could not be displayed, use **Open in Obsidian Canvas** to inspect the saved cards.

K-Plex automatically saves settled edits to a named canvas. If you turn off **Automatically save named canvases** in Exploration Canvas settings, use **Save canvas** in the canvas menu. Use **Save canvas as** to create a copy. Autosave pauses while the file is open in Obsidian Canvas or when a conflicting change is detected. K-Plex keeps edits awaiting a save in this vault's local recovery storage.

Use **Pin this canvas** in the canvas file menu to bookmark the saved exploration. Canvas pins and History entries have their own icon and reopen the saved layout. A note pin remembers the view where you pinned it. A note in History reopens its last visited view. Legacy note bookmarks open in Compass. An untitled canvas appears in its tab's History until it is saved or replaced.

## Editing the same file in both views

When the same file is open in another native Obsidian Canvas tab, K-Plex asks whether to lock editing until that tab closes. **Lock K-Plex editing** is the default choice. You can still navigate the exploration, pan, and zoom. Closing the last native Canvas tab lets K-Plex reload the saved geometry before it accepts edits.

![Obsidian’s parallel-edit prompt with Lock K-Plex editing, Keep editing both, and Remember my choice](elastic-canvas-lock.png)

**Remember my choice** saves the policy. Change it at any time under **When also open in Obsidian Canvas** in Exploration Canvas settings. **Keep editing both** allows parallel editing. Native autosave and Undo can still overwrite another editor's changes. If K-Plex detects that the saved file changed while you were editing its draft, it keeps your draft and offers to reload or save a copy.

Obsidian Sync can also resolve simultaneous edits to Canvas files by keeping the most recently modified version. [Obsidian Sync conflict handling](https://obsidian.md/help/sync/troubleshoot)

## Large explorations

An exploration supports up to 5,000 members. K-Plex limits the mounted scene to 2,048 cards and renders a window around the current viewport. Folding a branch or moving the camera keeps offscreen cards in the exploration and in the saved file. For a canvas containing only native annotations or groups, use Obsidian Canvas to work with those cards.
