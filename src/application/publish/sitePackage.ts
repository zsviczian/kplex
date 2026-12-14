/** Assemble a complete, deterministic site before handing reviewed files to the host. */
import {
  isPublicationPath, publicationSearchPath, publicationThemePath, PUBLICATION_MAX_BYTES, PUBLICATION_MANIFEST_MAX_BYTES,
  readPublicationManifest, type PublishedCanvasPin, type PublicationManifest, type PublicationResource,
} from "../../core/plex/publication";
import {offlineRuntimePath, publicationShell, type PublicationDigest, type SiteRuntime} from "./runtimePack";
import {buildPublicationSearch, type PublicationSearchRow} from "../../core/plex/publicationSearch";
import {publicationWebPolicy} from "../../core/plex/githubPreview";

export type StaticFile = Readonly<{path: string; bytes: Uint8Array<ArrayBuffer>}>;
export type PublicationSite = Readonly<{manifest: PublicationManifest; files: readonly StaticFile[]}>;
type SiteContent = Omit<PublicationManifest, "version" | "runtimeVersion" | "resources" | "fullText">;

/** Keep hosted package size errors distinct from other assembly failures. */
export class PublicationSiteLimit extends Error {}

/** Detect the exact player markup emitted from approved Canvas Markdown. */
export function publicationHasCanvasVideo(canvases: PublicationManifest["canvases"]): boolean {
  return canvases?.some(canvas => canvas.cards.some(card => card.html?.includes('<a href="https://www.youtube.com/embed/'))) ?? false;
}

/** Keep the author's pin order inside the independently reviewed note, URL and canvas scopes. */
export function selectPublicationPins(paths: readonly string[], notes: ReadonlyMap<string, string>, web: ReadonlyMap<string, string>,
  canvases?: ReadonlyMap<string, string>): Pick<PublicationManifest, "pins" | "canvasPins"> {
  const pins = new Set<string>(), canvasPins = new Map<string, PublishedCanvasPin>();
  for (const path of paths) {
    const canvas = canvases?.get(path);
    if (canvas) {
      if (!canvasPins.has(canvas)) canvasPins.set(canvas, {id: canvas, position: pins.size + canvasPins.size});
      continue;
    }
    const note = notes.get(path) ?? web.get(path);
    if (note) pins.add(note);
  }
  return {...(pins.size ? {pins: [...pins]} : {}), ...(canvasPins.size ? {canvasPins: [...canvasPins.values()]} : {})};
}

/** Generate a complete fresh package with a verified manifest covering every output except itself. */
export async function assemblePublicationSite(
  content: SiteContent, notesAndAssets: readonly StaticFile[], runtime: SiteRuntime,
  options: Readonly<{digest: PublicationDigest; current: () => boolean; signal: AbortSignal; theme?: string;
    search?: readonly PublicationSearchRow[]; previewHint?: string}>,
): Promise<PublicationSite> {
  const encoder = new TextEncoder();
  const entries = new Map<string, Uint8Array<ArrayBuffer>>();
  let bytes = 0;
  /** Reject duplicate names and accumulated byte overflow before keeping another file. */
  const put = (path: string, data: Uint8Array<ArrayBuffer>): void => {
    if (!isPublicationPath(path) || entries.has(path)) throw new Error("Invalid or duplicate publication path");
    bytes += data.byteLength;
    if (data.byteLength > 32 * 1024 * 1024 || bytes > PUBLICATION_MAX_BYTES) throw new PublicationSiteLimit("Publication exceeds package limit");
    entries.set(path, data);
  };
  /** Recheck export ownership after any asynchronous hashing or content work. */
  const checked = (): void => {
    options.signal.throwIfAborted();
    if (!options.current()) throw new Error("Publication review changed");
  };
  checked();
  const pack = "files" in runtime ? runtime : undefined;
  if (content.canvases?.length && pack?.elasticCanvases !== true) throw new Error("This publication requires an Exploration Canvas reader pack");
  if (content.canvases?.some(canvas => canvas.cards.some(card => card.html !== undefined)) && pack?.canvasText !== true)
    throw new Error("This publication requires a reader pack that supports canvas-only notes");
  if (content.canvasPins?.length && pack?.canvasPins !== true) throw new Error("This publication requires a reader pack that supports canvas pins");
  const web = publicationWebPolicy(content.nodes);
  const youtube = publicationHasCanvasVideo(content.canvases);
  if (youtube && !pack?.canvasVideoModes) throw new Error("This publication requires a reader pack with format-specific canvas video support");
  if (!pack?.canvasImages && content.canvases?.some(canvas => canvas.cards.some(card => card.html?.includes('<img src="./assets/'))))
    throw new Error("This publication requires a reader pack that supports canvas images");
  put("index.html", encoder.encode(publicationShell(options.previewHint, !pack, {...web, youtube})));
  put(".nojekyll", new Uint8Array());
  for (const file of pack?.files ?? []) if (file.path !== offlineRuntimePath) put(file.path, encoder.encode(file.text));
  for (const file of notesAndAssets) {
    if (!file.path.startsWith("notes/") && !file.path.startsWith("assets/")) throw new Error("Invalid publication content path");
    put(file.path, file.bytes);
  }
  if (options.theme !== undefined) put(publicationThemePath, encoder.encode(options.theme));
  if (options.search !== undefined) {
    const approved = new Set(content.nodes.map(node => node.id)), seen = new Set<string>();
    const search = options.search.map(({id, text}) => {
      if (!approved.has(id) || seen.has(id) || text.length > 100_000) throw new Error("Invalid public search row");
      seen.add(id);
      return {id, text};
    });
    put(publicationSearchPath, encoder.encode(JSON.stringify(buildPublicationSearch(search))));
  }
  const resources: PublicationResource[] = [];
  const files: StaticFile[] = [];
  for (const path of [...entries.keys()].sort()) {
    checked();
    const data = entries.get(path)!;
    resources.push({path, bytes: data.byteLength, sha256: await options.digest(data)});
    files.push({path, bytes: data});
  }
  checked();
  const manifest = readPublicationManifest({...content, version: 2, runtimeVersion: runtime.version, fullText: options.search !== undefined, resources});
  const manifestBytes = encoder.encode(JSON.stringify(manifest) + "\n");
  if (manifestBytes.byteLength > PUBLICATION_MANIFEST_MAX_BYTES || bytes + manifestBytes.byteLength > PUBLICATION_MAX_BYTES) {
    throw new PublicationSiteLimit("Publication exceeds package limit");
  }
  files.push({path: "publication.json", bytes: manifestBytes});
  return {manifest, files};
}
