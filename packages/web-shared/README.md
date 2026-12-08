# K-Plex shared web source

The [K-Plex Web reader](https://github.com/zsviczian/kplex-web) consumes this
private source package by exact K-Plex commit. Its build stages the files in
`files.json` with their repository-relative paths. K-Plex itself keeps using
the same source files in place. The package has no Obsidian runtime dependency.

The manifest includes the portable publication contract, graph presentation,
shared React components, and the inputs for the reader stylesheet and packaging.
When the reader needs another shared module, update the inventory here and update
the reader's source pin together. Run the reader build and the cross-project
browser tests before publishing a reader or plugin release.
