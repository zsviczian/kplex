# Temporary handoff: K-Plex for VS Code MVP

Prepared by Zsolt's Codex Agent.

**Status: planning only; no extension implementation or new repository is delivered by this commit.**

The draft pull request from `2026-12-09-vscode-mvp` into `main` is the authoritative implementation brief and cross-repository delivery checklist. Remove this temporary bootstrap file before final review; do not archive it or replace the root `HANDOFF.md` with it.

## Requested outcome

Create a separate `zsviczian/kplex-vscode` repository and deliver an installable VS Code MVP for Markdown links, wikilinks, YAML frontmatter ontology and code hierarchy/navigation. Reuse K-Plex's portable semantics and graph presentation, and K-Plex Web's browser-facing components where practical. The Obsidian impact must remain minimal and low risk.

## Investigated baselines

- K-Plex `main`: `502a0c9d7b04ed1c1a6f41b4e517728d5050ff3e`.
- K-Plex Web `main`: `c1f73a3b8a7f0c831201e5ccf3ea8e8392fc8869`.
- Elastic Canvas PR #349 remains unmerged and is not an MVP prerequisite.

Recheck remote heads, applicable instructions and existing companion work before implementation. Continue this branch for K-Plex changes; keep VS Code runtime/dependencies/tests in the new repository and reader changes in a separately linked K-Plex Web PR.

## Safety boundary

Do not port the Obsidian application, resume C15-C26, change Obsidian indexing/cache/settings/release behavior, or add VS Code dependencies to the plugin bundle. Prefer explicit pinned build-time source reuse and narrowly additive host-free seams. Preserve the existing reader's publication contract. Native VS Code editors own editing; graph-authored note/code mutation is outside this initial MVP.

Repository creation, implementation, executable validation, packaging and companion PRs remain tasks in the draft PR. This planning commit changes no runtime files. Do not mark the MVP implemented or ready until the cross-repository acceptance checklist is supported by actual results.
