import {useEffect, useRef, useState} from "react";
import {readGitHubPreview, type GitHubPage, type GitHubPreviewData} from "../core/plex/githubPreview";
import {compassControls} from "../lang/webPublication";
import {fetchBoundedJson} from "./resources";

/** Present a public GitHub preview as text. The Sidecar owns the request lifetime and external link. */
export function PublicationGitHubPreview({page}: {page: GitHubPage}) {
  const root = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<GitHubPreviewData | null>();
  const {repository, preview} = page;
  useEffect(() => {
    const owner = root.current?.ownerDocument.defaultView;
    if (!owner || !repository || !preview) return;
    const abort = new owner.AbortController();
    void fetchBoundedJson(owner, new owner.URL(preview.api), 8 * 1024 * 1024, abort.signal).then(result => {
      if (!abort.signal.aborted) setData(readGitHubPreview(repository, preview, result));
    }).catch(() => {if (!abort.signal.aborted) setData(null);});
    return () => abort.abort();
  }, [repository, preview]);

  return <div ref={root} className="kplex-publication-github-preview">
    {!preview ? <p>{compassControls.githubOpenOriginal}</p>
      : data === undefined ? <p role="status">{compassControls.githubLoading}</p>
        : data === null ? <p role="status">{compassControls.githubPreviewUnavailable}</p>
          : <>
            <h3>{data.title}</h3>
            {data.description && <p className="kplex-publication-github-description">{data.description}</p>}
            {data.commits && (data.commits.length ? <>
              {data.total !== undefined && data.total > data.commits.length && <p>{compassControls.githubCommitCount(data.commits.length, data.total)}</p>}
              <ol>{data.commits.map(commit => <li key={commit.href}>
                <a href={commit.href} target="_blank" rel="noopener noreferrer"><code>{commit.sha}</code> {commit.title}</a>
              </li>)}</ol>
            </> : <p>{compassControls.githubNoCommits}</p>)}
          </>}
  </div>;
}
