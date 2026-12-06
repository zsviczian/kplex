/** Acquire the official browser build as inert export data after the author's request. */
import {latestRuntimePackUrl, RUNTIME_PACK_MAX_BYTES, RuntimePackError} from "../../application/publish/runtimePack";

/** Request the latest npm pack, omitting credentials, referrer and vault data. */
export async function loadOfficialRuntimePack(owner: Window, signal: AbortSignal): Promise<unknown> {
  const response = await owner.fetch(latestRuntimePackUrl, {
    // The latest URL can still be fresh in Obsidian's HTTP cache after a new npm release.
    cache: "reload", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", signal,
  });
  const advertisedLength = Number(response.headers.get("content-length"));
  if (!response.ok || !response.body) {
    await response.body?.cancel();
    throw new RuntimePackError("format");
  }
  if (advertisedLength > RUNTIME_PACK_MAX_BYTES) {
    await response.body.cancel();
    throw new RuntimePackError("limit");
  }
  const reader = response.body.getReader();
  const decoder = new TextDecoder("utf-8", {fatal: true});
  const segments: string[] = [];
  let size = 0;
  try {
    for (;;) {
      signal.throwIfAborted();
      const part = await reader.read();
      if (part.done) break;
      size += part.value.byteLength;
      if (size > RUNTIME_PACK_MAX_BYTES) throw new RuntimePackError("limit");
      segments.push(decoder.decode(part.value, {stream: true}));
    }
    segments.push(decoder.decode());
    signal.throwIfAborted();
    const raw: unknown = JSON.parse(segments.join(""));
    return raw;
  } catch (error) {
    await reader.cancel().catch(/** The browser may already have cancelled the response. */ () => undefined);
    throw error;
  } finally {
    reader.releaseLock();
  }
}
