/** Resolve the web project's pinned checkout and the inputs used by the last browser build. */
import {execFileSync} from "node:child_process";
import {mkdir, readFile} from "node:fs/promises";
import {join, resolve} from "node:path";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

/** Read the only reader source revision admitted by the default release build. */
export async function resolveWebCheckout() {
  if (process.env.KPLEX_WEB_CHECKOUT) return resolve(process.env.KPLEX_WEB_CHECKOUT);
  const {revision} = JSON.parse(await readFile(join(root, "web-runtime.lock.json"), "utf8"));
  if (!/^[0-9a-f]{40}$/.test(revision)) throw new Error("Invalid K-Plex Web revision");
  const directory = join(root, ".test-work", "web-reader", revision);
  await mkdir(directory, {recursive: true});
  const git = (...args) => execFileSync("git", args, {cwd: directory, encoding: "utf8", timeout: 180_000,
    env: {...process.env, GIT_TERMINAL_PROMPT: "0"}}).trim();
  try {
    if (git("rev-parse", "--verify", "--quiet", "HEAD") === revision && git("status", "--porcelain") === "") return directory;
  } catch {
    // The pinned reader has not been fetched on this machine yet.
  }
  git("init");
  git("fetch", "--depth=1", "https://github.com/zsviczian/kplex-web.git", revision);
  git("checkout", "--detach", revision);
  if (git("rev-parse", "HEAD") !== revision || git("status", "--porcelain") !== "") {
    throw new Error("K-Plex Web checkout differs from its pin");
  }
  return directory;
}

/** Use the source and build metadata for the exact reader used by integration tests. */
export async function readWebBuild() {
  const metadata = JSON.parse(await readFile(join(root, "dist-web", "build-input.json"), "utf8"));
  if (typeof metadata.checkout !== "string" || !/^\.build-input\/[0-9a-f]{64}$/.test(metadata.relativeInput)) {
    throw new Error("Invalid web build metadata. Run npm run build:web.");
  }
  return {...metadata, input: join(metadata.checkout, metadata.relativeInput)};
}
