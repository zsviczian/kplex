import {build} from "esbuild";
import {createHash} from "node:crypto";
import {copyFile, mkdir, readFile, writeFile} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {checkArchitecture} from "./check-architecture.mjs";
import {compactLocalization} from "./compact-localization.mjs";
import {readRuntimePack, WEB_RUNTIME_PACKAGE_NAME, WEB_RUNTIME_PACK_ENTRY} from "../src/application/publish/runtimePack.ts";

const root = new URL("../", import.meta.url);
const output = new URL("dist-web/", root);
const rootPath = fileURLToPath(root);
/** Normalize text packaging across ordinary Windows checkouts and Git source archives. */
const readText = async path => (await readFile(new URL(path, root), "utf8")).replace(/\r\n/g, "\n");
const version = JSON.parse(await readText("manifest.json")).version;
const architecture = checkArchitecture(rootPath);
if (architecture.errors.length) throw new Error(architecture.errors.join("\n"));

const sharedOptions = {
  absWorkingDir: rootPath,
  bundle: true, platform: "browser", target: "es2021", minify: true, charset: "utf8", metafile: true, logLevel: "info",
  define: {__KPLEX_WEB_RUNTIME_VERSION__: JSON.stringify(version)},
  plugins: [compactLocalization(rootPath)],
};
const [result, offline] = await Promise.all([
  build({...sharedOptions, entryPoints: {demo: "src/web/demo.ts", compass: "src/web/mount.tsx"},
    outdir: fileURLToPath(output), splitting: true, chunkNames: "[name]", format: "esm", legalComments: "linked"}),
  build({...sharedOptions, entryPoints: ["src/web/offline.ts"], outfile: fileURLToPath(new URL("offline.js", output)),
    format: "iife", legalComments: "none", write: false}),
]);
for (const file of [...Object.keys(result.metafile.inputs), ...Object.keys(offline.metafile.inputs)]) {
  if (!/^(src\/(?:web|core|lang|ui\/features|ui\/components)\/|node_modules\/(?:react|react-dom|scheduler)\/)/.test(file)) {
    throw new Error(`Unexpected browser input ${file}`);
  }
}
const [shared, browser, appearance] = await Promise.all([
  readText("styles.css"),
  readText("src/web/compass.css"),
  readText("src/web/publicationAppearance.css"),
]);
await Promise.all([
  writeFile(new URL("compass.css", output), `@scope (.kplex-publication) {\n${shared}\n}\n${browser}\n${appearance}`),
  ...["index.html", "publication.json"].map(file => copyFile(new URL(`src/web/${file}`, root), new URL(file, output))),
]);

const licenses = {
  "K-Plex": "LICENSE",
  React: "node_modules/react/LICENSE",
  ReactDOM: "node_modules/react-dom/LICENSE",
  Scheduler: "node_modules/scheduler/LICENSE",
};
const hash = async bytes => createHash("sha256").update(bytes).digest("hex");
const offlineScript = offline.outputFiles[0].text;
if (/<\/script|<!--/i.test(offlineScript)) throw new Error("Offline runtime contains an HTML script boundary");
const packFiles = await Promise.all([
  ...Object.keys(result.metafile.outputs).map(path => path.split("/").at(-1)).concat("compass.css").map(async name =>
    [`runtime/${name}`, await readFile(new URL(name, output), "utf8")]),
  ...Object.entries(licenses).map(async ([name, path]) => [`LICENSES/${name}.txt`, await readText(path)]),
  ["runtime/offline.js", offlineScript],
  ["LICENSES/Source.txt", `K-Plex Web ${version}\nCopyright K-Plex contributors. Distributed under AGPL-3.0-only.\nCorresponding source: https://github.com/zsviczian/kplex/releases\nUse the source archive for the exact official release that supplied this runtime pack. When redistributing a custom build, make its exact corresponding source available.\n`],
]);
const files = await Promise.all(packFiles.map(async ([path, text]) => {
  const encoded = new TextEncoder().encode(text);
  return {path, text, bytes: encoded.byteLength, sha256: await hash(encoded)};
}));
const pack = await readRuntimePack({schema: 1, version, offlineFolder: true, colorModes: true, pins: true, files}, version, hash);
const packText = JSON.stringify(pack) + "\n";
await Promise.all([
  writeFile(new URL(`kplex-web-runtime-${version}.json`, output), packText),
  writeNpmPackage(pack, packText),
]);

/** Stage just the verified browser files and notices in a public npm package directory. */
async function writeNpmPackage({files, version}, packText) {
  const directory = new URL("npm/", output);
  await mkdir(new URL("LICENSES/", directory), {recursive: true});
  const packageFiles = files.map(({path, text}) => ({name: path.replace(/^runtime\//, ""), text}));
  const manifest = {
    name: WEB_RUNTIME_PACKAGE_NAME,
    version,
    description: "Read-only K-Plex Compass and Sidecar for static publications.",
    license: "AGPL-3.0-only",
    type: "module",
    exports: {
      ".": "./compass.js",
      "./compass.js": "./compass.js",
      "./compass.css": "./compass.css",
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
