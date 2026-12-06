/** Identify public GitHub pages and the one read-only REST endpoint allowed to preview each one. */
import {isPublicationWebUrl} from "./publication";

export const githubApiOrigin = "https://api.github.com";
const githubSite = "https://github.com";
const ownerName = /^[a-z\d][a-z\d-]{0,38}$/i;
const repoName = /^[a-z\d_.-]{1,100}$/i;

export type GitHubPage = Readonly<{
  repository?: string;
  preview?: Readonly<{api: string; caption: string; comparison: boolean}>;
}>;

/** Git ref values are encoded into API path segments after rejecting malformed paths and separators. */
function isRef(value: string): boolean {
  return value.length <= 256 && /^[a-z\d_.:/-]+$/i.test(value)
    && !value.endsWith(".") && !value.includes("..")
    && value.split("/").every(part => !!part && !part.startsWith(".") && !part.endsWith(".lock"));
}

/** Return a link-only page for GitHub URLs outside the supported repository and item routes. */
export function githubPage(href: unknown): GitHubPage | null {
  if (!isPublicationWebUrl(href)) return null;
  const address = /^(https?):\/\/(?:www\.)?github\.com(?::(\d{1,5}))?(\/[^?#]*)?(?:[?#]|$)/i.exec(href);
  if (!address) return null;
  const [, scheme, port, path = "/"] = address;
  if (port && Number(port) !== (scheme.toLowerCase() === "https" ? 443 : 80)) return null;
  let parts: string[];
  try {parts = path.slice(1).replace(/\/$/, "").split("/").map(part => decodeURIComponent(part));} catch {return {};}
  const [owner, repo, section, ...trail] = parts;
  if (!owner || !repo || !ownerName.test(owner) || !repoName.test(repo) || repo === "." || repo === "..") return {};
  const repository = `${owner}/${repo}`;
  const base = `${githubApiOrigin}/repos/${repository}`;
  const suffix = trail.join("/");
  if (!section) return {repository, preview: {api: base, caption: repository, comparison: false}};
  if ((section === "pull" || section === "issues") && /^[1-9]\d{0,14}$/.test(trail[0] ?? "")) {
    const resource = section === "pull" ? "pulls" : "issues";
    return {repository, preview: {api: `${base}/${resource}/${trail[0]}`, caption: `${repository} #${trail[0]}`, comparison: false}};
  }
  if (section === "compare") {
    const refs = suffix.split("...");
    if (refs.length === 2 && refs.every(isRef)) {
      return {repository, preview: {api: `${base}/compare/${refs.map(encodeURIComponent).join("...")}?per_page=20`,
        caption: suffix, comparison: true}};
    }
  }
  if (section === "releases" && trail[0] === "tag") {
    const tag = trail.slice(1).join("/");
    if (isRef(tag)) return {repository, preview: {api: `${base}/releases/tags/${encodeURIComponent(tag)}`, caption: tag, comparison: false}};
  }
  return {repository};
}

/** Grant web capabilities only for destinations present in this publication. */
export function publicationWebPolicy(nodes: readonly {url?: string}[]): Readonly<{frames: boolean; github?: typeof githubApiOrigin}> {
  let canFrame = false, canPreviewGitHub = false;
  for (const {url} of nodes) {
    if (!url) continue;
    const github = githubPage(url);
    if (!github) canFrame = true;
    else if (github.preview) canPreviewGitHub = true;
  }
  return {frames: canFrame, github: canPreviewGitHub ? githubApiOrigin : undefined};
}

export type GitHubPreviewData = Readonly<{
  title: string; description?: string;
  commits?: readonly Readonly<{href: string; sha: string; title: string}>[];
  total?: number;
}>;

/** Treat remote records as data and admit only fields used by the local preview. */
function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

/** Bound text without treating remote HTML, Markdown or link destinations as markup. */
function excerpt(value: unknown, limit: number): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim().slice(0, limit) : undefined;
}

/** Convert official GitHub JSON into inert text and commit links for the selected repository. */
export function readGitHubPreview(repository: string, preview: NonNullable<GitHubPage["preview"]>, value: unknown): GitHubPreviewData {
  const row = record(value);
  if (!preview.comparison) return {
    title: excerpt(row.title ?? row.name ?? row.full_name, 240) ?? preview.caption,
    description: excerpt(row.body ?? row.description, 16_000),
  };
  const commits = Array.isArray(row.commits) ? row.commits.slice(0, 20).flatMap(item => {
    const {sha, commit} = record(item);
    if (typeof sha !== "string" || !/^[a-f\d]{40}$/i.test(sha)) return [];
    const message = excerpt(record(commit).message, 240);
    return [{sha: sha.slice(0, 7), title: message?.split(/\r?\n/, 1)[0] ?? sha.slice(0, 7), href: `${githubSite}/${repository}/commit/${sha}`}];
  }) : [];
  return {title: preview.caption, commits, total: typeof row.total_commits === "number" && Number.isSafeInteger(row.total_commits)
    && row.total_commits >= commits.length ? row.total_commits : commits.length};
}
