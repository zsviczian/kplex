/** Desktop-only HTTP preview. A plugin instance owns at most one completed site's loopback listener. */
import {Platform} from "obsidian";
import type {PublicationResource} from "../../core/plex/publication";

type Server = import("node:http").Server;
type ServerResponse = import("node:http").ServerResponse;
type PreviewEntry = Pick<PublicationResource, "path" | "bytes">;
type PreviewBody = Uint8Array | readonly Uint8Array[];
const types = new Map([
  ["html", "text/html; charset=utf-8"], ["js", "text/javascript; charset=utf-8"], ["css", "text/css; charset=utf-8"],
  ["json", "application/json"], ["txt", "text/plain; charset=utf-8"], ["png", "image/png"], ["jpeg", "image/jpeg"],
  ["jpg", "image/jpeg"], ["gif", "image/gif"], ["webp", "image/webp"], ["avif", "image/avif"], ["svg", "image/svg+xml"],
  ["mp3", "audio/mpeg"], ["ogg", "audio/ogg"], ["wav", "audio/wav"], ["mp4", "video/mp4"], ["webm", "video/webm"], ["pdf", "application/pdf"],
]);

/** Use consistent preview headers and finish responses that have no body. */
function reply(response: ServerResponse, status: number, type?: string, length?: number) {
  if (response.destroyed) return;
  response.writeHead(status, {"Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer", ...(type && {"Content-Type": type}), ...(length !== undefined && {"Content-Length": length})});
  if (length === undefined) response.end();
}

export class PublicationSitePreview {
  private server: Server | undefined;
  private generation = 0;

  /** Retire the existing preview and any pending listener before a replacement or unload. */
  close(): void {
    this.generation++;
    const server = this.server;
    this.server = undefined;
    server?.close();
    server?.closeAllConnections();
  }

  /** Serve only the already assembled HTML fragments, without making another copy or resolving a filesystem path. */
  openHtml(parts: readonly Uint8Array[], launch: (url: string) => Promise<void>): Promise<boolean> {
    const bytes = parts.reduce((total, part) => total + part.byteLength, 0);
    return this.open([{path: "index.html", bytes}], async () => parts, launch);
  }

  /** Open a random, loopback-only origin path that can resolve exactly the exported resources. */
  async open<T extends PreviewEntry>(files: readonly T[], read: (path: string, file: T) => Promise<PreviewBody | undefined>,
    launch: (url: string) => Promise<void>): Promise<boolean> {
    if (!Platform.isDesktop) return false;
    this.close();
    const generation = this.generation;
    const [{createServer}, {randomUUID}, {pipeline, Readable}] = await Promise.all([import("http"), import("crypto"), import("stream")]);
    if (generation !== this.generation) return false;
    const prefix = `/${randomUUID()}/`, catalog = new Map(files.map(file => [file.path, file]));
    let host = "";
    const server = createServer({requestTimeout: 15_000, headersTimeout: 10_000}, (request, response) => {
      if (request.headers.host !== host || this.server !== server) {reply(response, 404);return;}
      const {method, url} = request;
      if (method !== "GET" && method !== "HEAD") {reply(response, 405);return;}
      const rawPath = url?.split("?", 1)[0];
      if (!rawPath?.startsWith(prefix)) {reply(response, 404);return;}
      const path = rawPath.slice(prefix.length) || "index.html", file = catalog.get(path);
      if (!file) {reply(response, 404);return;}
      const type = types.get(path.slice(path.lastIndexOf(".") + 1)) ?? "application/octet-stream";
      void read(path, file).then(body => {
        if (!body || this.server !== server) {reply(response, 404);return;}
        if (response.destroyed) return;
        reply(response, 200, type, file.bytes);
        if (method === "HEAD") response.end();
        else if (body instanceof Uint8Array) response.end(body);
        else pipeline(Readable.from(body, {objectMode: false}), response, error => {if (error) response.destroy();});
      }, () => reply(response, 404));
    });
    server.maxConnections = 16;
    try {
      await new Promise<void>((ready, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", ready);
      });
      if (generation !== this.generation) {server.close();return false;}
      const address = server.address();
      if (!address || typeof address === "string") {server.close();return false;}
      host = `127.0.0.1:${address.port}`;
      this.server = server;
      server.unref();
      await launch(`http://${host}${prefix}`);
      return this.server === server;
    } catch {
      if (this.server === server) this.close();
      else server.close();
      return false;
    }
  }
}
