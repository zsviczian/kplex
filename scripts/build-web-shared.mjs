/** Stage the exact portable sources for a registry package. */
import {execFileSync} from "node:child_process";
import {copyFile, mkdir, readFile, writeFile} from "node:fs/promises";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const project = "packages/web-shared";
const output = join(root, "dist-web", "shared-npm");
const git = (...args) => execFileSync("git", args, {cwd: root, encoding: "utf8"}).trim();
const readJson = async path => JSON.parse(await readFile(join(root, path), "utf8"));
const files = await readJson(`${project}/files.json`);
const metadata = await readJson(`${project}/package.json`);
const {version: pluginVersion} = await readJson("manifest.json");
const portablePath = /^(?:src\/(?:core|lang|ui\/(?:features|components))\/[\w./-]+\.tsx?|src\/application\/publish\/runtimePack\.ts|scripts\/compact-localization\.mjs|styles\.css|LICENSE)$/;
if (!Array.isArray(files) || new Set(files).size !== files.length ||
    files.some(path => typeof path !== "string" || !portablePath.test(path) || path.split("/").includes(".."))) {
  throw new Error("Invalid K-Plex shared source inventory");
}
const tracked = [...files, "manifest.json", `${project}/README.md`, `${project}/package.json`, `${project}/files.json`];
git("ls-files", "--error-unmatch", "--", ...tracked);
if (git("status", "--porcelain", "--", ...tracked)) {
  throw new Error("Commit the shared package inputs before building distributable source");
}
const revision = git("rev-parse", "HEAD");
await mkdir(output, {recursive: true});
for (const path of files) {
  const destination = join(output, path);
  await mkdir(dirname(destination), {recursive: true});
  await copyFile(join(root, path), destination);
}
await Promise.all([
  copyFile(join(root, project, "README.md"), join(output, "README.md")),
  writeFile(join(output, "package.json"), JSON.stringify({...metadata,
    files: [...files, "files.json"],
    kplexSource: {revision, pluginVersion},
  }, null, 2) + "\n"),
  writeFile(join(output, "files.json"), JSON.stringify(files, null, 2) + "\n"),
]);
