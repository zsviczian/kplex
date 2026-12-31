# Note types, node details and optional properties

A note type is a tag selected as a note's primary type and node style. The normal tag node remains searchable, navigable and pinnable. Other tags keep their usual meaning.

The tag tree starts at `#`. Open it from the parent gate of a top-level tag or search for `#` in Find. Each top-level tag appears under this root, and nested tags keep their existing parent.

Right-click a tag and choose **Appearance sources → Create tag style…** to start a style for its full path. The menu lists the tag's style once it is configured. A nested tag inherits appearance fields from its ancestors. Each more specific style can change individual fields, so a tag can inherit the background from `#media` and the label prefix from `#media/book`.

The default selector is `Note type`. Change its name under **Settings → K-Plex → Visual styling → Node styling → Note type property** if your vault uses another name.

```yaml
---
Note type: person
tags:
  - person
  - person/friend
title: Sir John Michael Doe Jr.
nickname: Johnny
company: Microsoft
---
```

You can also define the note type in the note text:

```markdown
note type:: #person
```

Nested tag names such as `person/friend` are supported. Enter one valid tag; a value such as `Big idea` needs an explicit replacement, for example `big-idea`. K-Plex does not invent tag names.

## Create a note with properties

The related-note composer places **Name**, **Note type** and **Folder** before the optional properties and creation type and template controls. **Action** sits below the type section. Choose a note type with the same tag suggester used in **Set note type** to reveal its configured properties. Saving a new Markdown note, including a Markdown-backed drawing, writes the selected type and its matching tag together.

Configure shared rows under **Settings → K-Plex → Visual styling → Node styling → Common properties**. **Alias** is included for creation by default. You can disable it, add other fields or change its property name to `Name`. A metadata field called `Name` writes that property; the filename input remains independent.

Common rows come first, followed by type-specific rows. Matching property names share one row, ignoring case and normalizing whitespace to hyphens. A type can refine the common row's options without clearing an entered value. Changing types retains shared edits, and only the currently offered properties are saved. Unset controls leave template values untouched; explicit values replace the selected property. Aliases and tags preserve existing entries.

Creation properties apply only to newly created writable notes. Choosing an existing note, web link or placeholder keeps the drafts available but does not retype the target, move it or add metadata. An explicitly entered Alias can still supply the relationship's link caption. If a later save fails after creating the file, use the retained-file recovery action; it does not create another file or replay properties that already saved.

## Set or clear a note type

The shared picker in **Set note type**, **Add relationship**, note-type repair, text-card conversion, **Quick Filter**, and **Graph Lenses** remembers whether to show all tags or only types already used in notes or configured in **Node styles**. Browse the indented hierarchy, or type a tag name or path to see styled matches alongside their parent paths. In the filtered tree, parents that give context appear as headings. You can type and save a new tag in forms that assign a note type with either filter.

Right-click a physical Markdown node and choose **Set note type…**. Saving sets the note-type document property and adds the selected tag to the tags document property. Other tags and properties are preserved.

**Remove old tag … from the tags document property** is off by default. Enable it to remove that exact old tag. Nested tags and tags in the note text remain. Changing `person` to `project` therefore normally keeps `person`, `person/friend` and other existing tags, and adds `project`.

**Clear** removes the note-type document property after you save. Old tags are kept unless you choose removal. If the note text contains `note type:: #person`, K-Plex will use `person` after you clear the document property. Edit that line in the note text to remove this type too. The dialog checks for this situation but does not edit the note text. If the text cannot be checked, open the note to check or remove its type manually.

## Rename or move tags

On Obsidian versions with native tag renaming, right-click a tag and choose **Rename tag…** to edit its full path. Drop a tag onto another tag to nest it. You can also drag from a tag's **Parent** gate to its new parent, or from the parent's **Child** gate to the tag you want to move. Use **Move tag to root** to remove a tag's parent.

The change applies to the tag and its descendants. Obsidian updates tags in note text and document properties. K-Plex also updates the configured Note type document property. If a move can merge with an existing branch, K-Plex asks you to acknowledge that the merged assignments cannot be separated automatically. A separate prompt appears when styles, note type property definitions, or lenses can follow the new path. Each prompt can remember your choice.

## Show properties under node names

Open **Node styles** on the same Settings page, then edit or add the style for a note type. Its **Node details** section contains the ordered property list, **Show on node** and **Show during creation** toggles, and a live sample from a matching note. Appearance and details share one Save; Cancel discards both drafts. Common properties have the same independent visibility choices and can appear on notes without a type.

Enable **Show property label** to put a field name or your own display label before its value. An optional Lucide icon or emoji can appear alongside it. Without these options, the existing value-only appearance remains. At the node's width limit, the label shortens before the value. Alias is hidden in supplementary node details by default; this does not disable alias-based titles or link captions. Explicit saved type-specific visibility is retained.

For a direct shortcut, open **Set note type**, choose a valid type and click the **Configure note type** settings icon. It opens that selected type's properties and appearance without saving the note-type draft. Close the settings editor to return to that draft.

Each tag has one style, shown with its `#` prefix. Ordinary tags use it through the existing primary-tag and prefix-matching rules; selecting the tag as the note type gives that same style priority. Its matching prefix rule supplies inherited appearance, and explicit attributes in its exact style take precedence. Canvas tag nodes use the same style for their colors, border, text, and label prefix. They retain their square-ish outline and leading tag icon, followed by any distinct configured icon. Type-specific property lists belong to the exact selected type and refine matching common rows. **Label prefix** and **Node details** are available in the same editor.

Existing tag and note-type styles migrate automatically, including saved themes. Where both define an attribute, the explicit note-type value wins; tag attributes fill the gaps. Prefixes, unknown style attributes and matching priority are retained. The old duplicate definitions are removed, and no notes are changed. A merged value also applies to ordinary tag use?for example, a former blue note-type background replaces a conflicting yellow tag background.

For the example above, show `nickname` and `company`, or keep an ID filename such as `ER12345.md` and show its `title` property underneath. The main node label stays unchanged. Compass, Mind Map and Facets measure the extra lines before placing nodes and their gates.

Configure up to 16 unique property names in each common or type-specific list. Text, numbers, booleans and simple lists from document properties are displayed; `0` and `false` remain visible. Missing/empty values add no blank line, and complex objects are omitted. Text is limited to 512 characters per line and 16 list items, with visual ellipsis and a hover description. Fields in the note text are not part of this display. Type matching ignores case and an optional leading `#`. **Property font size** under Visual styling controls the text size for all nodes; the default is 12px.

These are optional defaults, not required fields. Viewing a note or saving its type alone does not add them. **Set note type** lists the defined properties and offers **Save type and add missing properties** when needed. You can also right-click the note and choose **Add missing note-type properties…**. Review its missing fields and confirm. Only absent document properties are added with empty values; existing values, including null, empty, `0` and `false`, remain untouched. Hidden display fields can also be added. Set a valid note type and its matching tag first if needed, then recheck.

## Review existing notes

Choose **Review note types** on the Node styling Settings page or in the Command Palette. This checks document properties and groups findings:

| Finding | Fix |
| --- | --- |
| Invalid note-type value | Choose a valid replacement. Each included note receives the new type and its matching tag in its document properties. |
| Present as property but not as tag | Add the exact missing tag to the tags document property, preserving the type property's value. A child tag alone does not satisfy parent membership. |
| Notes missing configured properties | Add only the listed absent fields, preserving every existing value. |
| Needs manual inspection | Open notes with ambiguous types or unsupported property values; these are not changed in bulk. |

Each group shows a distinct-note count. **View notes** lists clickable paths and missing-field details without editing anything. **Fix…** opens a file-level preview with inclusion controls. Uncheck any notes to exclude them, then apply. **Recheck** refreshes the report after edits.

Progress distinguishes changed, unchanged, skipped, failed and unprocessed notes. A multi-file operation is sequential, not globally atomic: Cancel stops pending files and keeps earlier successful changes. Files that changed since preview are skipped or reported for inspection. Each selected file is revalidated before its native write.

Coverage shows checked notes, unavailable information and notes without a note-type document property. Types defined only in the note text are not checked or treated as errors. The review runs only when requested and does not change notes automatically.

## Open the native Properties sidebar

With Obsidian's **Properties view** core plugin enabled, right-click a physical Markdown node and choose **Show file properties**. This uses Obsidian's own File properties sidebar action with that exact file. Obsidian controls placement, focus, pinning and editing. Attachments, folders, tags, placeholders and section-only nodes do not offer the action.
