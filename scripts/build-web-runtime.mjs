/** Build the separately versioned reader against this exact plugin checkout. */
import {execFileSync} from "node:child_process";
import {copyFile, mkdir, readFile, readdir, writeFile} from "node:fs/promises";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {checkArchitecture} from "./check-architecture.mjs";
import {readBuildRelease} from "./releaseMetadata.mjs";
import {resolveWebCheckout} from "./webRuntimeCheckout.mjs";

const root = new URL("../", import.meta.url);
const rootPath = fileURLToPath(root);
const output = join(rootPath, "dist-web");
const {version} = await readBuildRelease(root, process.env.KPLEX_RELEASE_TAG);
const {errors} = checkArchitecture(rootPath);
if (errors.length) throw new Error(errors.join("\n"));
const reader = await resolveWebCheckout();
const npm = process.env.npm_execpath;
if (!npm) throw new Error("Run npm run build:web to use the project's npm executable");
const readerCommit = execFileSync("git", ["rev-parse", "HEAD"], {cwd: reader, encoding: "utf8"}).trim();
const env = {...process.env, KPLEX_SHARED_SOURCE: rootPath, KPLEX_WEB_PACK_VERSION: version, KPLEX_WEB_SOURCE_COMMIT: readerCommit};
delete env.KPLEX_RELEASE_TAG;
execFileSync(process.execPath, [npm, "ci"], {cwd: reader, stdio: "inherit", timeout: 180_000});
execFileSync(process.execPath, [npm, "run", "build"], {cwd: reader, env, stdio: "inherit", timeout: 180_000});

const artifacts = join(reader, "dist-web");
const metadata = JSON.parse(await readFile(join(artifacts, "build-input.json"), "utf8"));
if (metadata.version !== version) throw new Error("Web runtime pack version differs from the plugin build");
const files = await readdir(artifacts, {withFileTypes: true});
await mkdir(output, {recursive: true});
for (const item of files) {
  if (item.isFile() && item.name !== "build-input.json" && !item.name.endsWith(".tgz")
    && (!item.name.startsWith("kplex-web-runtime-") || item.name === `kplex-web-runtime-${version}.json`)) {
    await copyFile(join(artifacts, item.name), join(output, item.name));
  }
}
const stagedPackage = join(artifacts, "npm");
const packageMetadata = JSON.parse(await readFile(join(stagedPackage, "package.json"), "utf8"));
const packageOutput = join(output, "npm");
await mkdir(join(packageOutput, "LICENSES"), {recursive: true});
for (const item of ["package.json", "README.md", ...packageMetadata.files]) {
  if (item === "LICENSES/") {
    for (const notice of await readdir(join(stagedPackage, item))) {
      await copyFile(join(stagedPackage, item, notice), join(packageOutput, item, notice));
    }
  } else {
    await copyFile(join(stagedPackage, item), join(packageOutput, item));
  }
}
await writeFile(join(output, "build-input.json"), JSON.stringify({...metadata, checkout: reader}) + "\n");
