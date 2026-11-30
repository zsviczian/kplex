/** Acquire the official browser build as inert export data after the author's request. */
import {RUNTIME_PACK_MAX_BYTES, RuntimePackError, WEB_RUNTIME_PACKAGE_NAME, WEB_RUNTIME_PACK_ENTRY} from "../../application/publish/runtimePack";

const jsDelivrPackages = "https://cdn.jsdelivr.net/npm/";

/** Map a K-Plex compatibility version to its published npm release. */
export function officialRuntimePackageVersion(pluginVersion: string): string {
  // The first browser package used its own release number. Its pack targets K-Plex 0.4.6.
  return pluginVersion === "0.4.6" ? "0.0.1" : pluginVersion;
}

/** Request the pinned npm package, omitting credentials, referrer and vault data. */
export async function loadOfficialRuntimePack(owner: Window, version: string, signal: AbortSignal): Promise<unknown> {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new RuntimePackError("version");
  const packageVersion = officialRuntimePackageVersion(version);
  const response = await owner.fetch(`${jsDelivrPackages}${WEB_RUNTIME_PACKAGE_NAME}@${packageVersion}/${WEB_RUNTIME_PACK_ENTRY}`, {
    credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", signal,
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
