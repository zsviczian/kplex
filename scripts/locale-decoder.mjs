/** Synchronous decoder for the build-generated, per-language JSON data. */
import {inflateSync, strFromU8} from "fflate/browser";

const base64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

/** Decode a generated Base64 payload without relying on host-specific APIs. */
function decodeBase64(payload) {
  const end = payload.endsWith("==") ? payload.length - 2
    : payload.endsWith("=") ? payload.length - 1 : payload.length;
  const bytes = new Uint8Array(Math.floor(end * 6 / 8));
  let accumulator = 0;
  let bits = 0;
  let offset = 0;
  for (let index = 0; index < end; index++) {
    accumulator = (accumulator << 6) | base64.indexOf(payload[index]);
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes[offset++] = accumulator >> bits;
    }
  }
  return bytes;
}

/** Decode the requested translation data for the existing catalog materializer. */
export function decodeLocale(payload) {
  return JSON.parse(strFromU8(inflateSync(decodeBase64(payload))));
}
