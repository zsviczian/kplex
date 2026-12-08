# K-Plex shared web source

The [K-Plex Web reader](https://github.com/zsviczian/kplex-web) consumes
`@zsviczian/kplex-web-shared`. Its build stages the files in `files.json`
with their repository-relative paths. K-Plex uses the same source files in
place. The package has no Obsidian runtime dependency.

The manifest includes the portable publication contract, graph presentation,
shared React components, and the inputs for the reader stylesheet and packaging.
When the reader needs another shared module, update the inventory here. Increment
the package version for a new shared release, commit the inputs, and run
`npm run pack:web-shared` from the plugin root. The tarball in `dist-web/`
contains only the listed files, npm metadata, and the matching source revision.
Install that tarball in a reader checkout, then run its build, package tests,
and the cross-project browser tests before publishing.

Publish the verified tarball to npm with public access. Update the standalone
reader's exact dependency and lockfile, then validate the build after a fresh
`npm ci`. The plugin's production build uses the shared sources in its own
checkout, so it can be compiled without the separate reader or its dependencies.
