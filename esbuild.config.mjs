/**
 * Builds the K-Plex entry point and owns the watch context and installable artifacts.
 * Optimized builds compact catalogs, harden unused React script-element branches and minify the output.
 */
import esbuild from "esbuild";
import process from "process";
import { builtinModules } from "node:module";
import { execFileSync } from "node:child_process";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { minify } from "terser";
import { compactLocalization } from "./scripts/compact-localization.mjs";
import {poolBundleStrings} from "./scripts/pool-bundle-strings.mjs";
import {readBuildRelease} from "./scripts/releaseMetadata.mjs";

const mode = process.argv[2];
const prod = mode === "production" || mode === "local";
const root = new URL("./", import.meta.url);
const release = prod ? await readBuildRelease(root, process.env.KPLEX_RELEASE_TAG) : null;
let lastLocalTime = 0;

/** Distinguish actual local rebuilds even when the host clock repeats or moves backwards. */
function localBuildStamp() {
  lastLocalTime = Math.max(Date.now(), lastLocalTime + 1);
  return new Date(lastLocalTime).toISOString().replace(/[-:.]/g, "");
}

/** Keep production reproducible from source archives; only development builds include Git state. */
function publicBuildIdentity(version) {
  if (mode === "production") return version;
  let identity;
  try {
    const options = { cwd: new URL(".", import.meta.url), encoding: "utf8", timeout: 5000, stdio: ["ignore", "pipe", "ignore"] };
    const revision = execFileSync("git", ["rev-parse", "--short=12", "HEAD"], options).trim();
    if (!/^[a-f0-9]{12}$/.test(revision)) throw new Error("Unavailable revision");
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=normal"], options).length > 0;
    identity = version + "+" + revision + (dirty ? ".dirty" : "");
  } catch { identity = version + "+source-archive"; }
  return identity + ".local." + localBuildStamp();
}

const buildId = release ? publicBuildIdentity(release.version) : null;

/** Harden React, minify and deduplicate literals while retaining dependency license notices. */
async function optimizeJavaScript(source) {
  // React DOM contains support for rendering/hoisting <script> resources. K-Plex never renders
  // script elements, and community-plugin review correctly rejects bundles that can create them.
  // Keep React for the UI, but make those unused internal branches inert in the shipped bundle.
  const scriptElementPattern = new RegExp(`\\.createElement\\((["'])scr${"ipt"}\\1\\)`);
  const hardened = source.replace(new RegExp(scriptElementPattern, "g"), '.createElement("template")');
  const {code} = await minify(hardened, {
    ecma: 2021,
    compress: {passes: 2},
    // Esbuild already shortens identifiers. Terser's character ranking would let the local
    // build identity alter unrelated identifiers and make the two bundles harder to compare.
    mangle: false,
    format: {ascii_only: false, comments: /^!|@license|@preserve|K-Plex - generated bundle/},
  });
  const optimized = code && poolBundleStrings(code, buildId);
  if (!optimized || scriptElementPattern.test(optimized)) {
    throw new Error("Build hardening failed: runtime script-element creation remains in dist/main.js");
  }
  return optimized;
}

/** Publish optimized output once it is ready, or copy the original CSS for the development watcher. */
async function writeArtifacts(output) {
  await mkdir("dist", { recursive: true });
  await Promise.all([
    copyFile(release?.manifestUrl ?? new URL("manifest.json", root), "dist/manifest.json"),
    ...(output ? [
      writeFile("dist/main.js", output.code),
      writeFile("dist/styles.css", output.styles),
    ] : [copyFile("styles.css", "dist/styles.css")]),
  ]);
}

const context = await esbuild.context({
  banner: { js: "/* K-Plex - generated bundle */" },
  define: { __KPLEX_BUILD_ID__: prod ? JSON.stringify(buildId) : "__kplexWatchBuildIdentity" },
  inject: prod ? [] : ["kplex-watch-build-identity"],
  entryPoints: ["src/main.ts"],
  bundle: true,
  // Keep extensionless imports aligned with TypeScript's resolution order. A legacy
  // NewRelatedNoteModal.tsx may still exist in upgraded checkouts beside the canonical .ts file.
  resolveExtensions: [".ts", ".tsx", ".js", ".jsx", ".css", ".json"],
  external: [
    "obsidian",
    "electron",
    "@codemirror/autocomplete",
    "@codemirror/collab",
    "@codemirror/commands",
    "@codemirror/language",
    "@codemirror/lint",
    "@codemirror/search",
    "@codemirror/state",
    "@codemirror/view",
    "@lezer/common",
    "@lezer/highlight",
    "@lezer/lr",
    ...builtinModules
  ],
  format: "cjs",
  target: "es2021",
  // Obsidian evaluates a CommonJS plugin. Route lazy desktop-only built-ins through its require loader.
  supported: {"dynamic-import": false},
  logLevel: "info",
  sourcemap: prod ? false : "inline",
  treeShaking: true,
  outfile: "dist/main.js",
  charset: "utf8",
  minify: prod,
  metafile: prod,
  write: !prod,
  plugins: prod ? [compactLocalization(fileURLToPath(new URL(".", import.meta.url)))] : [{
    name: "watch-build-identity",
    setup(build) {
      build.onResolve({filter: /^kplex-watch-build-identity$/}, () => ({path: "identity", namespace: "kplex-build"}));
      build.onLoad({filter: /^identity$/, namespace: "kplex-build"}, async () => ({
        contents: `export const __kplexWatchBuildIdentity = ${JSON.stringify(publicBuildIdentity((await readBuildRelease(root)).version))};`, loader: "js",
      }));
    },
  }, {
    name: "copy-plugin-artifacts",
    setup(build) {
      /** Refresh development installable metadata following a successful rebuild. */
      build.onEnd(async (result) => {
        if (result.errors.length === 0) await writeArtifacts();
      });
    }
  }]
});

if (prod) {
  try {
    const {outputFiles, metafile} = await context.rebuild();
    // The dependency graph distinguishes plugin runtime imports from Node-based build tooling.
    const filesystem = /^(?:node:)?fs(?:\/|$)/;
    const runtimeImports = Object.entries(metafile.inputs).flatMap(([file, input]) =>
      input.imports.filter(({path}) => filesystem.test(path)).map(({path}) => file + " imports " + path));
    if (runtimeImports.length) throw new Error("Runtime Node filesystem access is prohibited:\n" + runtimeImports.join("\n"));
    const sourceStyles = await readFile("styles.css", "utf8");
    const [code, styles] = await Promise.all([
      optimizeJavaScript(outputFiles[0].text),
      esbuild.transform(sourceStyles, {loader: "css", charset: "utf8", minify: true, logLevel: "warning"}),
    ]);
    await writeArtifacts({code, styles: styles.code});
  } finally {
    await context.dispose();
  }
} else {
  await writeArtifacts();
  await context.watch();
}
