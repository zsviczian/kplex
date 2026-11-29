# K-Plex Web

The browser build of K-Plex Compass and Sidecar for read-only publications.
`compass.js` is an ES module and `compass.css` supplies its styles. Pin the full
package version when loading both files from npm or a CDN such as jsDelivr or
UNPKG. On a static site, keep the runtime modules together in the same folder.

Import `mountCompass` from `compass.js` and pass a container, a K-Plex
publication manifest and an options object with the manifest's `publicationUrl`.
The returned handle supports `update(manifest)` and `dispose()`. The exported
`demo.js` opens a standalone publication. `offline.js` is the classic script
used by the offline exporter.

`runtime-pack.json` holds the same files and their checksums for importing into
the Obsidian export tool as data. The browser loads the runtime as JavaScript.
Exports can be hosted independently of the CDN.

The source and publishing guide are in the [K-Plex repository](https://github.com/zsviczian/kplex).
See `LICENSES/` for notices and the corresponding source reference.
