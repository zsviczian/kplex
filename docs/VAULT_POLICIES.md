# Vault policies

**Navigate-only (vault content)** disables K-Plex operations that create, edit,
rename, move or delete vault files. It also disables K-Plex managed editors and
Sidecar editing. Opening a document for inspection can still hand it off to
Obsidian. Obsidian and other plugins continue to own their normal editing
behavior. K-Plex may still save its own settings, including ontology
configuration, history and pins, and maintain its index and caches. Edits
already accepted by Obsidian or an automated template can finish. K-Plex
can migrate its own settings while this mode is active.

**Never index** is in **Indexing config**. Enter one case-sensitive
vault-relative path per line. A rule matches the exact path and any
descendant. Include the extension for a file. Forward and back slashes are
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
