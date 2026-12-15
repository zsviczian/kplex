# Publish a static K-Plex site

K-Plex Publish turns selected notes and saved Exploration Canvases into a read-only
browser publication. Readers can navigate nodes, open published notes and
drawings in the Sidecar, and search.
Anyone who receives the export can read every file it contains.

## 1. Select notes

In desktop Obsidian, run **K-Plex: Publish static site** from the command palette
or choose **Export → Publish static site** from the canvas context menu.
Enter the public title and choose a Markdown note or a `.canvas` file as the entry. A Canvas entry opens the published map first. Under **Include notes**, use
**All vault notes** to select every Markdown note, including subfolders.
For a smaller selection, add rules for individual notes, folders, tags, or
property conditions. Choose the rule type, fill in the fields below it, then
select **Add rule**. Use **Include subfolders** to extend a folder rule to its
descendants. **Exclude notes** takes precedence over inclusion. The entry note
must be in the final selection. For a Canvas entry, include at least one Markdown note and review the cards that will appear on the map.

A **Property condition** matches saved Obsidian note properties with the same
editor used by lenses. For example, select **Status**, **Equals**, and `Public`
to match notes whose **Status** text property is **Public**. Multiple
inclusion rules add matching notes to the selection. A matching exclusion
removes the note.

## 2. Choose what to share

Add **Public properties** when readers should be able to search by values such
as a project's status. The values are readable in the publication data. Publish includes visible ontology
labels on connections between selected notes independently of this list.
Enable **Use configured display names** to use the
same property priority as **Display aliases** in K-Plex and include note aliases
in search. Otherwise, nodes use filenames. Choose whether to provide
full-text search. **Note ID property**
holds the stable identity used in publication links.
**Match my current Obsidian theme** captures the active light or dark appearance,
including supported colors, fonts, text sizes, and Markdown styles. Readers
use fallback fonts when the chosen family is unavailable. **Save profile**
keeps these settings in your vault for next time. The button is enabled when
you have profile changes. K-Plex confirms when the save succeeds.

Under **Exploration canvases**, select **Add canvas** and choose each saved K-Plex
canvas you want to share. Save changes to the canvas before previewing. The
canvas selection is saved with the publication profile. Each canvas uses the
saved positions of its visible cards for the notes and web links included in
this publication. Choose those notes under **Include notes** and review the
optional web links separately. Selecting a canvas does not add its source files
to the publication. Folded cards, unpublished cards, and text, group, and
attachment cards are omitted. Approved attachments remain available from the
notes that reference them.

## 3. Review publication

Select **Preview publication** to see the exact notes and relationship count
before generating files. If the review needs more relationship data, select
**Check vault relationships** to look across the vault for links to the notes
you selected. This can take a while in a large vault. The publication uses
your current note selection. If the check cannot finish, wait for indexing to
settle before retrying. During the check, review shows progress through the
selected notes and any active indexing work it is waiting on. **Stop review**
returns you to the wizard so you can retry later.

The **Exploration canvases** review lists each chosen file and its included and
omitted card counts. Local connections between included cards and saved
relationships supported by the publication appear in the reader, with their
labels. If a canvas has no eligible cards, is unavailable, or shares its saved
identity with another selection, resolve the listed issue before exporting. Use
**Save canvas as** in K-Plex to give a copied canvas a new identity.

Use **Back** from review to check or edit the setup. Returning to a current
review after checking setup keeps its approvals. Editing the setup generates
a fresh review.

Enable **Include web link nodes** to add the visible HTTP(S) nodes connected
to selected notes and their indexed site parents. Review the destinations
before exporting. A reader who selects one of these nodes can view the linked
page in the Sidecar or open the original in a browser tab. Live pages need an
internet connection and the destination's permission to be embedded. YouTube
video nodes use YouTube's player on web-hosted publications. The player
receives the site's origin as its referrer. When you open an export directly
from disk, the Sidecar links to the video.
For recognized GitHub links, the Sidecar fetches a preview from GitHub's
public API when the reader selects the node. It shows commit summaries for
comparisons and descriptions for repositories, pull requests, issues, and
tagged releases. The original link is available if GitHub requires sign-in
or limits public API requests.

Turn on **Review linked attachments** before previewing to list local images,
audio, video and PDFs that selected notes link to or embed. Approve attachments
individually or use **Select all attachments** or **Clear attachment selection**.
These files can contain their own metadata, so check the originals before sharing. An attachment in an
excluded folder stays excluded. Embedded notes must belong to the selection.

Choose SVG or PNG under **Excalidraw image format**. The **PNG resolution**
slider sets the export density from 1× to 3×. Large drawings can be scaled
down to fit the export limit. SVG embeds supported drawing fonts and keeps links
to selected notes interactive. Drawing images require an Excalidraw plugin
build with the `renderMarkdownDrawingEmbed()` Excalidraw Automate API.
Publish uses saved drawing content, including when a drawing is open in a tab.
Save drawing changes before previewing if you want to include them.

K-Plex exports the Markdown side of a two-sided drawing that has
`excalidraw-open-md: true`. Drawings that open on the canvas publish as drawings.
In Preview, use **Include Markdown backs of drawings** to share the back of
specific drawings as well. Use the list's **Select all Markdown backs** and
**Clear Markdown back selection** icon buttons to change the whole list. A
drawing goes above its Markdown back unless the
Markdown already embeds that drawing. An authored self-embed appears where it was written.
`excalidraw-embed-md: true` controls a whole-file embed in another note.
An embed such as `![[Drawing#Back of the note section]]` or
`![[Drawing#^block-id]]` shows the requested Markdown excerpt independently
of both settings and the drawing's direct page. Preview includes any attachments
referenced by that excerpt. `![[Drawing#^as-image]]`
selects the image explicitly and `![[#^as-image]]` selects the drawing side
of the containing note. A two-sided note that opens in Markdown can also use
its own filename as an image embed when its embed setting uses the image.
Thumbnail, group, area, frame and clipped-frame references render through
Excalidraw. An explicit `#^frame=` selects the whole drawing. Authored
padding and display dimensions such as `|320x200` apply to the occurrence.
Unsized embeds use the configured Excalidraw preview dimensions.

If a drawing needs an attachment, the preview shows the file to approve.
If a drawing cannot be exported, the review shows its filename and the
reason with the option to continue with the remaining content. Raw drawing
scene data stays in the vault.

If the preview proposes note IDs, check the listed changes and select
**Apply these note IDs** to approve those edits. K-Plex writes the reviewed
property through Obsidian, using `kplex-id` by default. Valid unique IDs are
preserved. Resolve duplicate IDs in Obsidian or exclude the affected notes.
K-Plex reindexes the notes updated with an ID. This can take a while in a
large vault. An interrupted write can leave already-saved IDs in place.
Check the results, give indexing time to settle, and select **Preview
publication** again.

In Publication review, click a linked finding to inspect it. Use Ctrl/Cmd
hover for Obsidian's Page preview, or right-click a vault file for the native
open options. Web links open only when selected.

## 4. Set up the reader

**Site color mode** defaults to **Light and dark**, so readers can switch
modes in the header. You can also choose a single palette. **Excalidraw image color mode**
controls the drawings independently. When you export both drawing renditions,
the reader shows the rendition that matches its current palette.

Under **Reader defaults**, choose the initial view, Sidecar position and
visibility, siblings, crosslinks, and relationship labels. If the site has both
palettes, choose light, dark, or **Follow system**. Settings in a shared link take
priority. Enable **Include pins** to show published note and canvas pins in their saved
order. Use **Add canvas** under **Exploration canvases** to select each saved canvas you
want to share. Its pin appears in the reader when **Include pins** is enabled.
Session history appears after a reader visits another note.

## 5. Export publication

**Export site** can use **Load from jsDelivr** without downloading a runtime
in Obsidian. Readers fetch `@zsviczian/kplex-web@latest/cdn.js` from jsDelivr
and the notes and assets from your site. The CDN entry includes its styles
and supports earlier publication formats. Choose **Include runtime files** to
serve everything from your site. Both offline formats require a runtime
pack. Re-export a site that uses an older reader URL to switch it to the
`latest` channel.

A publication containing Exploration Canvas bundles a compatible reader with the
static site, offline folder, or single-file HTML export. Choose a reader pack
with Exploration Canvas support to enable these exports. If any selected saved
canvas has visible canvas-only notes, the **Review** step offers **Include
canvas-only notes**. It starts off for each review. Turn it on to publish the
formatted text, saved card sizes, fold state, and connections between included
cards. Readers can unfold canvas-only notes. With attachment publishing enabled,
local images embedded in those notes appear in the attachment review. Select an
image there to include it. **Export site** displays an inline YouTube player.
**Export offline folder** and **Export offline HTML** display a YouTube watch link.
Use a reader pack that supports the media you include.

In the browser, open a named canvas from **Graph options** to see its saved layout,
or right-click a node and choose **Start exploration here** to start a temporary
canvas from any published node. Drag a card to move it. Shift-drag moves the
card and its direct connections. Hold Ctrl (Command on Mac) and Shift while
dragging to move cards up to two connections away. Use **Show published
connections** to expand into other published notes, or open a card's menu to
hide it. These changes last until you reload or close the page. **Reset canvas
layout** restores the exported arrangement.

![Published Exploration Canvas with its saved connector and the selected note open in the Sidecar](images/elastic-published-reader.png)

Select **Download latest runtime** to fetch the official pack, or **Choose
runtime file** to use a local JSON file. A check mark alongside the filename
confirms that K-Plex verified the pack and its file checksums. Use the trash
icon on that row to clear the pack from the wizard and choose another. This
leaves any runtime file you selected on disk. A bundled site or offline
publication keeps the reader included when it was exported.

The npm package distributes JavaScript modules, CSS, and notices. It also
contains `runtime-pack.json`, an export bundle holding those same files with
their lengths and SHA-256 digests. K-Plex validates the bundle and writes its
browser files into each publication. For a local build, `npm run build:web`
builds the reader revision in `web-runtime.lock.json` against the plugin checkout
and creates `dist-web/kplex-web-runtime-<version>.json` for manual import.
The K-Plex Web project owns the reader's npm release and version. For manual
import, get `runtime-pack.json` from the K-Plex Web npm package.
[K-Plex Web](https://github.com/zsviczian/kplex-web) · [npm package](https://www.npmjs.com/package/@zsviczian/kplex-web)
After publishing, check that jsDelivr's `@latest/cdn.js` and
`@latest/runtime-pack.json` serve the new release. Refresh stale aliases
with the [jsDelivr cache tool](https://www.jsdelivr.com/tools/purge).
If the notes, canvases, or selection change after review, run **Preview publication** again.

For site and offline folder exports, choose **Create a subfolder** under
**Save files in** to let K-Plex name a new folder. Choose **Use selected folder**
to use an exact folder name. If that folder has contents, you can keep unrelated
files and replace conflicting export files, confirm replacement of the folder's
contents, or choose another folder. Replacement permanently deletes the confirmed
contents. Top-level dot folders and Git worktree pointers stay in place unless
**Delete hidden folders** is on.

Choose **Mind Map** from **Graph options** to explore branches. Use the + and −
buttons to expand and collapse a branch, or click a note to make it the new
root. Hold **Alt** (**Option** on macOS) while hovering over a node to highlight
its visible connections, or hover over a gate to highlight just that gate's
connections. Click the **K-Plex** logo or choose **Graph options → About** for
project links. When the export includes the reader, its license notices ship
in `LICENSES/` or in the source of the self-contained HTML export.

Right-click the canvas or open **Graph options** to switch views and toggle
crosslinks or ontology labels. Labels use the author's visibility settings.
When the publication includes both palettes, choose **Theme** for **Light**,
**Dark** or **System**. Left-click the canvas to dismiss it. In Compass, use
**Show siblings** in the menu or at the bottom left to control the sibling column. Scroll inside a crowded column
to see more friends, challengers or siblings.

Press **F4** to focus search, **Alt+Shift+S** to show or hide the Sidecar, and
**Alt+←** or **Alt+→** to navigate back or forward. Right-click a graph node
to copy a link with its short or full public ID. The short ID is the first
eight characters of the full ID. If several notes share the same prefix,
use the full ID. The **Note address** field and hosted links accept either
form, for example `index.html?node-id=8b38a1a3`.
Copied links include the graph view, sibling, crosslink and ontology visibility,
Sidecar visibility and dock, and the theme choice. In **Graph options**,
open **Sidecar** to hide it or dock it left, right, or at the bottom.
**System theme** follows the recipient's
browser when the publication includes both palettes.
Add `&view=mindmap` or `&view=compass` to choose a view. Offline links can
specify the view in the fragment, for example
`index.html#node=8b38a1a3&view=mindmap`.

- **Export site** creates files for a static web host.
- **Export offline folder** keeps notes and assets in separate files. Open
  `index.html` directly and keep the whole folder together. The `local/` folder
  contains additional encoded copies for browsers to read and verify under
  `file:` URLs.
- **Export offline HTML** opens Save As for a single self-contained HTML file.
  Choose its name and location. The picker asks for confirmation if that file
  already exists.

The progress bar counts notes during conversion and files during writing.
If export stops, the message above the export buttons explains which stage
failed. If a note or an attachment caused the failure, the message identifies
that file when available.
**Cancel export** appears during generation and while writing new files. Confirmed
replacement continues once deletion or overwriting begins. **Open publication
in browser when finished** starts a local preview for site exports. After a
single-file HTML export it opens the saved HTML when the picker provides a path,
or opens a local preview of the same HTML when Save As keeps the path private.
The preview stays available while K-Plex is running or until you open another
preview. The saved HTML can be opened independently from the folder you chose.
If **Show export folder…** prompts you to select the saved HTML, select it
to reveal its location in Finder or your system file manager.
K-Plex remembers these options, the export location mode, reader defaults,
site runtime choice, pins, and color settings across exports. Download or
choose a runtime pack for each new Publish dialog when exporting offline or
including the runtime files with a site. Review approvals for attachments
and drawing backs belong to each publication.

Note, folder and tag rules select Markdown documents. Folder and tag rules do
not publish the vault's structural index. Unselected targets are absent from
the public graph and search. Preview the actual authored content before sharing.

The converter supports static Markdown and approved local assets, including
sanitized static SVG images. Script-driven Markdown, arbitrary postprocessors,
unapproved dependencies, and editable drawing scenes stay in the vault.
YouTube embeds in the note body become links to the video. Other remote media is omitted.
Preview lists the source and target for both outcomes. Use an approved local
attachment to include media directly.

## Open and navigate

Open either offline format directly in a browser. The reader, notes, search
index, and approved media work without a server.

Choose **Open site in browser** below the export buttons to open the hosted-format
site from a temporary `http://127.0.0.1:…/` address. K-Plex runs the preview
inside desktop Obsidian and serves only the completed export. The address is
for this computer. Use a static host over HTTPS when sharing the site with
others.

Drag the divider next to the Sidecar to resize it. The Sidecar header can
move it below the graph or back to the right. Narrow readers place it below
the graph automatically. You can also focus the divider and use the arrow keys.
Use **Show siblings** in the reader to toggle sibling nodes. Scroll the sibling
area to reach nodes beyond the visible list.

## Publish to GitHub Pages

1. Create a public repository for the exported site. Put the exported site
   contents in its root, with `index.html` and `.nojekyll` at the top level.
   Commit and push those files to `main`.
2. In the GitHub repository, open **Settings → Pages**. Under **Build and
   deployment**, choose **Deploy from a branch**, select **main** and
   **/(root)**, then save.
3. When deployment finishes, choose **Visit site** under **Settings → Pages**.
   A project site typically opens at `https://<user>.github.io/<repository>/`.

Keep the exported paths intact. The same site works at the root or under a
project subpath. A CMS can embed the hosted URL in an iframe if its policy
allows it. [GitHub Pages publishing source guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

On republication, deploy the new complete directory and remove stale files from
the previous deployment. An export cannot retract existing copies, cached
pages, or content preserved in Git history.

## File format

The version 2 `publication.json` identifies the required runtime version,
publication and entry UUIDs, public nodes, exact directed relationship roles,
resolved presentation fields, and the size and SHA-256 digest of each generated
resource. Shareable addresses use `?node=<uuid>` with an optional fragment.

- `notes/<uuid>.html` contains sanitized document or drawing content.
- `assets/<sha256>.<ext>` contains approved media or sanitized vector drawings.
- `data/search.json` contains optional full-text postings and approved snippets.
- `theme/publication.css` contains optional, allowlisted appearance values from
  the active author theme.
- `runtime/` contains the pinned local reader, and `LICENSES/` carries its
  notices and corresponding-source information.

See the [implementation specification and validation notes](proposals/KPLEX_PUBLISH_MVP.md).
