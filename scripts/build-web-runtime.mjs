import {build, transform} from "esbuild";
import {createHash} from "node:crypto";
import {copyFile, mkdir, readFile, writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {checkArchitecture} from "./check-architecture.mjs";
import {compactLocalization} from "./compact-localization.mjs";
import {readBuildRelease} from "./releaseMetadata.mjs";
import {publicationFaviconLink, readRuntimePack, WEB_RUNTIME_PACKAGE_NAME, WEB_RUNTIME_PACK_ENTRY} from "../src/application/publish/runtimePack.ts";

const root = new URL("../", import.meta.url);
const output = new URL("dist-web/", root);
const rootPath = fileURLToPath(root);
/** Normalize text packaging across ordinary Windows checkouts and Git source archives. */
const readText = async path => (await readFile(new URL(path, root), "utf8")).replace(/\r\n/g, "\n");
const {version, baseVersion} = await readBuildRelease(root, process.env.KPLEX_RELEASE_TAG);
const {webRuntimeVersion} = JSON.parse(await readText("package.json"));
if (!/^\d+\.\d+\.\d+$/.test(webRuntimeVersion)) throw new Error("Specify a numeric webRuntimeVersion in package.json");
const sourceCommit = process.env.KPLEX_WEB_SOURCE_COMMIT;
if (sourceCommit !== undefined && !/^[0-9a-f]{40}$/.test(sourceCommit)) throw new Error("Expected a full K-Plex source commit SHA");
const sourceUrl = sourceCommit ? `https://github.com/zsviczian/kplex/tree/${sourceCommit}` : "https://github.com/zsviczian/kplex/releases";
const architecture = checkArchitecture(rootPath);
if (architecture.errors.length) throw new Error(architecture.errors.join("\n"));

const licenses = {
  "K-Plex": "LICENSE",
  React: "node_modules/react/LICENSE",
  ReactDOM: "node_modules/react-dom/LICENSE",
  Scheduler: "node_modules/scheduler/LICENSE",
  Lucide: "src/web/lucide-license.txt",
};
const notices = await Promise.all(Object.entries(licenses).map(async ([name, path]) => [name, await readText(path)]));
notices.push(["Source", `K-Plex Web ${webRuntimeVersion} (pack ${version})\nCopyright K-Plex contributors. Distributed under AGPL-3.0-only.\nCorresponding source: ${sourceUrl}\nUse the source for the exact release that supplied this runtime. When redistributing a custom build, make its exact corresponding source available.\n`]);
// A single-file publication has no accompanying LICENSES folder, so keep its notices in the inline runtime.
const offlineNotices = notices.flatMap(([name, content]) => [name, ...content.split(/\r\n?|\n|\u2028|\u2029/)])
  .map(line => `// ${line}`).join("\n");

const sharedOptions = {
  absWorkingDir: rootPath,
  bundle: true, platform: "browser", target: "es2021", minify: true, charset: "utf8", metafile: true, logLevel: "info",
  define: {__KPLEX_CDN_CSS__: "undefined"},
  plugins: [compactLocalization(rootPath)],
};
const [shared, browser, appearance] = await Promise.all([
  readText("styles.css"),
  readText("src/web/compass.css"),
  readText("src/web/publicationAppearance.css"),
]);
const {code: stylesheet} = await transform(`@scope (.kplex-publication) {\n${shared}\n}\n${browser}\n${appearance}`,
  {loader: "css", minify: true, sourcefile: "compass.css"});
const [result, offline, cdn] = await Promise.all([
  build({...sharedOptions, entryPoints: {demo: "src/web/demo.tsx", compass: "src/web/mount.tsx"},
    outdir: fileURLToPath(output), splitting: true, chunkNames: "[name]", format: "esm", legalComments: "linked"}),
  build({...sharedOptions, entryPoints: ["src/web/offline.tsx"], outfile: fileURLToPath(new URL("offline.js", output)),
    format: "iife", legalComments: "none", write: false, banner: {js: offlineNotices}}),
  build({...sharedOptions, entryPoints: ["src/web/demo.tsx"], outfile: fileURLToPath(new URL("cdn.js", output)),
    define: {...sharedOptions.define, __KPLEX_CDN_CSS__: JSON.stringify(stylesheet)}, format: "esm", legalComments: "eof", write: false,
    banner: {js: `/*! K-Plex Web ${webRuntimeVersion} | AGPL-3.0-only | Corresponding source: ${sourceUrl} */`}}),
]);
for (const file of [...Object.keys(result.metafile.inputs), ...Object.keys(offline.metafile.inputs), ...Object.keys(cdn.metafile.inputs)]) {
  if (!/^(src\/(?:web|core|lang|ui\/features|ui\/components)\/|node_modules\/(?:react|react-dom|scheduler)\/)/.test(file)) {
    throw new Error(`Unexpected browser input ${file}`);
  }
}
await Promise.all([
  writeFile(new URL("compass.css", output), stylesheet),
  writeFile(new URL("index.html", output), (await readText("src/web/index.html")).replace("<!-- kplex-publication-favicon -->", publicationFaviconLink)),
  copyFile(new URL("src/web/publication.json", root), new URL("publication.json", output)),
]);

const hash = async bytes => createHash("sha256").update(bytes).digest("hex");
const offlineScript = offline.outputFiles[0].text;
if (/<\/script|<!--/i.test(offlineScript)) throw new Error("Offline runtime contains an HTML script boundary");
const packFiles = await Promise.all([
  ...Object.keys(result.metafile.outputs).map(path => path.split("/").at(-1)).concat("compass.css").map(async name =>
    [`runtime/${name}`, await readFile(new URL(name, output), "utf8")]),
  ...notices.map(([name, text]) => [`LICENSES/${name}.txt`, text]),
  ["runtime/offline.js", offlineScript],
]);
const files = await Promise.all(packFiles.map(async ([path, text]) => {
  const encoded = new TextEncoder().encode(text);
  return {path, text, bytes: encoded.byteLength, sha256: await hash(encoded)};
}));
// The legacy flag tells existing exporters that the inline runtime carries the notices.
const pack = await readRuntimePack({schema: 1, version: baseVersion, offlineFolder: true, colorModes: true, pins: true, licenseDialog: true, canvasDefaults: true, files}, hash);
const packText = JSON.stringify(pack) + "\n";
await Promise.all([
  writeFile(new URL(`kplex-web-runtime-${version}.json`, output), packText),
  writeNpmPackage(pack, packText, cdn.outputFiles[0].text),
]);

/** Stage just the verified browser files and notices in a public npm package directory. */
async function writeNpmPackage({files}, packText, cdnScript) {
  const directory = new URL("npm/", output);
  await mkdir(new URL("LICENSES/", directory), {recursive: true});
  const packageFiles = [...files.map(({path, text}) => ({name: path.replace(/^runtime\//, ""), text})), {name: "cdn.js", text: cdnScript}];
  const manifest = {
    name: WEB_RUNTIME_PACKAGE_NAME,
    version: webRuntimeVersion,
    description: "Read-only K-Plex Compass and Sidecar for static publications.",
    license: "AGPL-3.0-only",
    type: "module",
    exports: {
      ".": "./compass.js",
      "./compass.js": "./compass.js",
      "./compass.css": "./compass.css",
      "./cdn.js": "./cdn.js",
      "./runtime-pack.json": `./${WEB_RUNTIME_PACK_ENTRY}`,
    },
    jsdelivr: "./compass.js",
    unpkg: "./compass.js",
    repository: {type: "git", url: "git+https://github.com/zsviczian/kplex.git"},
    publishConfig: {access: "public"},
    files: ["LICENSES/", ...packageFiles.filter(({name}) => !name.startsWith("LICENSES/")).map(({name}) => name), WEB_RUNTIME_PACK_ENTRY],
  };
  await Promise.all([
    ...packageFiles.map(({name, text}) => writeFile(new URL(name, directory), text)),
    writeFile(new URL(WEB_RUNTIME_PACK_ENTRY, directory), packText),
    writeFile(new URL("package.json", directory), JSON.stringify(manifest, null, 2) + "\n"),
    writeFile(new URL("README.md", directory), await readText("src/web/npm-readme.md")),
  ]);
}
