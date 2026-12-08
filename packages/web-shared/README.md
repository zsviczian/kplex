# K-Plex shared web source

The [K-Plex Web reader](https://github.com/zsviczian/kplex-web) fetches a pinned
K-Plex Git commit and stages the files from `files.json`. Its build uses the
same publication contract, graph presentation, React components, and styles
that the Obsidian plugin uses from this checkout.

Edit the shared code at its existing path in the K-Plex checkout. Update
`files.json` when the reader needs another portable file. To use the changes
in the standalone reader, update its `shared-source.json` to the corresponding
K-Plex commit. For joint development, `npm run build:web` builds the pinned
reader with this checkout's shared sources.
