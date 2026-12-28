/** Exercise the real production bundler across clean Git, dirty Git and source-archive inputs. */
import assert from "node:assert/strict";
import test from "node:test";
import {copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {fileURLToPath} from "node:url";
import {spawnSync, spawn} from "node:child_process";
import {runInNewContext} from "node:vm";
import {measureInstallableArtifacts, reportInstallableArtifacts} from "../scripts/testing/webRuntimeArtifacts.mjs";

const catalogSource = 'export const englishCatalog = {"fixture.key": {message: "你好, déjà!", context: "Translator-only release fixture guidance.", params: []}};';

/** Use the real build configuration and its localization projection in isolated release fixtures. */
async function copyBuildConfiguration(root) {
  await mkdir(join(root, "scripts"));
  await mkdir(join(root, "src/lang"), {recursive: true});
  await Promise.all([
    copyFile(new URL("../esbuild.config.mjs", import.meta.url), join(root, "esbuild.config.mjs")),
    copyFile(new URL("../scripts/compact-localization.mjs", import.meta.url), join(root, "scripts/compact-localization.mjs")),
    copyFile(new URL("../scripts/locale-decoder.mjs", import.meta.url), join(root, "scripts/locale-decoder.mjs")),
    copyFile(new URL("../scripts/pool-bundle-strings.mjs", import.meta.url), join(root, "scripts/pool-bundle-strings.mjs")),
    copyFile(new URL("../scripts/releaseMetadata.mjs", import.meta.url), join(root, "scripts/releaseMetadata.mjs")),
    writeFile(join(root, "src/lang/en.ts"), catalogSource),
    writeFile(join(root, "src/lang/de.ts"), 'export function createGermanCatalog(){const germanTranslations={"fixture.key":"Guten Tag, Grüße!"};return germanTranslations[0];}'),
  ]);
}

/** Fail with captured build/Git diagnostics instead of accepting a missing tool or partial build. */
function run(root, executable, args, tag) {
  const env = {...process.env};
  delete env.KPLEX_RELEASE_TAG;
  if (tag) env.KPLEX_RELEASE_TAG = tag;
  const result = spawnSync(executable, args, {cwd: root, env, encoding: "utf8", timeout: 30000});
  assert.equal(result.status, 0, String(result.error ?? result.stderr ?? result.stdout));
}

test("production artifacts are identical with clean, dirty and absent Git metadata", async () => {
  const root = await mkdtemp(join(tmpdir(), "kplex-release-build-"));
  try {
    await mkdir(join(root, "empty-hooks"));
    await copyBuildConfiguration(root);
    await writeFile(join(root, "manifest.json"), JSON.stringify({id: "k-plex", version: "3.2.1"}));
    const sourceCss = ".test { display: block; }\n";
    await writeFile(join(root, "styles.css"), sourceCss);
    await writeFile(join(root, ".gitignore"), "node_modules/\ndist/\n");
    await writeFile(join(root, "src/main.ts"), 'import {Plugin} from "obsidian"; export {englishCatalog} from "./lang/en"; export {createGermanCatalog} from "./lang/de"; export default class FixturePlugin extends Plugin {marker(){return "visible-native-plugin";}} export const build = __KPLEX_BUILD_ID__; export const script = () => document.createElement("script");');
    await symlink(fileURLToPath(new URL("../node_modules", import.meta.url)), join(root, "node_modules"), process.platform === "win32" ? "junction" : "dir");
    run(root, "git", ["init", "--quiet"]);
    run(root, "git", ["add", "."]);
    run(root, "git", ["-c", "user.name=Release test", "-c", "user.email=release@example.invalid", "-c", "commit.gpgsign=false",
      "-c", `core.hooksPath=${join(root, "empty-hooks")}`, "commit", "--quiet", "-m", "Fixture"]);
    run(root, process.execPath, ["esbuild.config.mjs", "production"]);
    const clean = await readFile(join(root, "dist/main.js"));
    assert.match(clean.toString(), /3\.2\.1/);
    assert.doesNotMatch(clean.toString(), /source-archive|\.dirty|createElement\(["']script["']\)/);
    assert.match(clean.toString(), /createElement\("template"\)/, "Reproducibility must preserve React script hardening");
    assert.match(clean.toString(), /visible-native-plugin/, "Plugin behavior stays visible in ordinary executable JavaScript");
    assert.match(clean.toString(), /你好, déjà!/, "The production build emits translation text as UTF-8");
    assert.doesNotMatch(clean.toString(), /Translator-only release fixture guidance/);
    const decoderLicense = (await readFile(new URL("../node_modules/fflate/LICENSE", import.meta.url), "utf8")).trim();
    assert(clean.toString().includes(decoderLicense), "The generated bundle retains the full decoder license");
    // Load through the host's CommonJS resolver and exercise the compressed data without browser globals.
    class NativePlugin {}
    const module = {exports: {}}, required = [];
    runInNewContext(clean.toString(), {module, exports: module.exports,
      require(id) {required.push(id);assert.equal(id, "obsidian");return {Plugin: NativePlugin};},
      eval() {throw Error("Generated plugin requested an evaluator");},
      Function() {throw Error("Generated plugin requested dynamic compilation");},
    });
    const instance = new module.exports.default();
    assert(instance instanceof NativePlugin);
    assert.equal(instance.marker(), "visible-native-plugin");
    assert.equal(module.exports.englishCatalog["fixture.key"].message, "你好, déjà!");
    assert.equal(module.exports.createGermanCatalog(), "Guten Tag, Grüße!");
    assert.equal(Object.hasOwn(module.exports.englishCatalog["fixture.key"], "context"), false);
    assert.deepEqual(required, ["obsidian"]);
    run(root, process.execPath, ["esbuild.config.mjs", "production"]);
    assert.deepEqual(await readFile(join(root, "dist/main.js")), clean, "Repeated release builds are byte-identical");
    run(root, process.execPath, ["esbuild.config.mjs", "local"]);
    const localClean = (await readFile(join(root, "dist/main.js"))).toString();
    const cleanIdentity = localClean.match(/3\.2\.1\+[a-f0-9]{12}\.local\.\d{8}T\d{9}Z/)?.[0];
    assert(cleanIdentity, "Clean local identity includes Git revision and UTC timestamp");
    assert.equal(localClean.replace(cleanIdentity, "3.2.1"), clean.toString(), "Local builds preserve all production optimizations and hardening");
    await writeFile(join(root, "untracked.txt"), "Unrelated checkout change\n");
    run(root, process.execPath, ["esbuild.config.mjs", "production"]);
    assert.deepEqual(await readFile(join(root, "dist/main.js")), clean);
    run(root, process.execPath, ["esbuild.config.mjs", "local"]);
    const localDirty = (await readFile(join(root, "dist/main.js"))).toString();
    assert.match(localDirty, /3\.2\.1\+[a-f0-9]{12}\.dirty\.local\.\d{8}T\d{9}Z/);
    await rm(join(root, ".git"), {recursive: true});
    run(root, process.execPath, ["esbuild.config.mjs", "production"]);
    assert.deepEqual(await readFile(join(root, "dist/main.js")), clean);
    run(root, process.execPath, ["esbuild.config.mjs", "local"]);
    const archive = (await readFile(join(root, "dist/main.js"))).toString();
    assert.match(archive, /3\.2\.1\+source-archive\.local\.\d{8}T\d{9}Z/);
    run(root, process.execPath, ["esbuild.config.mjs", "local"]);
    assert.notEqual((await readFile(join(root, "dist/main.js"))).toString(), archive, "Actual local builds receive distinct timestamps");
    run(root, process.execPath, ["esbuild.config.mjs", "production"]);
    assert.deepEqual(await readFile(join(root, "dist/main.js")), clean, "Local builds never contaminate source-archive releases");
    assert.deepEqual(await readFile(join(root, "dist/manifest.json")), await readFile(join(root, "manifest.json")));
    assert.equal(await readFile(join(root, "dist/styles.css"), "utf8"), ".test{display:block}\n");
    assert.equal(await readFile(join(root, "styles.css"), "utf8"), sourceCss);
    const beta = {id: "k-plex", version: "3.2.2-beta-1"};
    await writeFile(join(root, "manifest-beta.json"), JSON.stringify(beta));
    const stableManifest = await readFile(join(root, "manifest.json"), "utf8");
    run(root, process.execPath, ["esbuild.config.mjs", "production"], beta.version);
    assert.deepEqual(JSON.parse(await readFile(join(root, "dist/manifest.json"), "utf8")), beta);
    assert.equal(await readFile(join(root, "manifest.json"), "utf8"), stableManifest);
    assert.equal((await readFile(join(root, "dist/main.js"), "utf8")).replace(beta.version, "3.2.1"), clean.toString());
  } finally {await rm(root, {recursive: true, force: true});}
});

test("production build rejects a dependency that loads the Node filesystem", async () => {
  const root = await mkdtemp(join(tmpdir(), "kplex-fs-build-"));
  try {
    await copyBuildConfiguration(root);
    await writeFile(join(root, "manifest.json"), JSON.stringify({id: "k-plex", version: "3.2.1"}));
    await writeFile(join(root, "styles.css"), "");
    await writeFile(join(root, "src/main.ts"), 'export {desktop} from "./dependency";');
    await writeFile(join(root, "src/dependency.ts"), 'export const desktop = () => import("fs/promises");');
    await symlink(fileURLToPath(new URL("../node_modules", import.meta.url)), join(root, "node_modules"), process.platform === "win32" ? "junction" : "dir");
    const env = {...process.env};
    delete env.KPLEX_RELEASE_TAG;
    const result = spawnSync(process.execPath, ["esbuild.config.mjs", "production"], {cwd: root, env, encoding: "utf8", timeout: 30000});
    assert.equal(result.status, 1, String(result.error ?? result.stderr));
    assert.match(result.stderr, /src\/dependency\.ts imports fs\/promises/);
    await assert.rejects(readFile(join(root, "dist/main.js")), {code: "ENOENT"});
  } finally {await rm(root, {recursive: true, force: true});}
});

test("development watch refreshes identity on actual source rebuilds", {timeout: 45000}, async () => {
  const root = await mkdtemp(join(tmpdir(), "kplex-watch-build-"));
  let child;
  /** Wait only for this owned fixture's generated output; retain the established build deadline. */
  const output = async previous => {
    const deadline=Date.now()+10000;
    while(Date.now()<deadline){
      try{const text=await readFile(join(root,"dist/main.js"),"utf8"),id=text.match(/3\.2\.1\+source-archive\.local\.\d{8}T\d{9}Z/)?.[0];if(id&&id!==previous)return id;}catch{ /* The owned watch build may not have emitted its first artifact yet. */ }
      await new Promise(resolve=>setTimeout(resolve,50));
    }
    throw Error("Owned watch build did not complete");
  };
  try{
    await copyBuildConfiguration(root);
    await writeFile(join(root,"manifest.json"),JSON.stringify({id:"k-plex",version:"3.2.1"}));
    const sourceCss = ".test { display: block; }\n";
    await writeFile(join(root,"styles.css"),sourceCss);
    const watchSource = 'export {englishCatalog} from "./lang/en"; export const build=__KPLEX_BUILD_ID__;';
    await writeFile(join(root,"src/main.ts"),watchSource+"export const value=1;");
    await symlink(fileURLToPath(new URL("../node_modules",import.meta.url)),join(root,"node_modules"),process.platform==="win32"?"junction":"dir");
    child=spawn(process.execPath,["esbuild.config.mjs"],{cwd:root,stdio:"ignore",windowsHide:true});
    const first=await output();
    assert.match(await readFile(join(root,"dist/main.js"),"utf8"), /Translator-only release fixture guidance/);
    assert.equal(await readFile(join(root,"dist/styles.css"),"utf8"), sourceCss);
    await writeFile(join(root,"src/main.ts"),watchSource+"export const value=2;");
    assert.notEqual(await output(first),first);
  }finally{
    if(child&&child.exitCode===null){const done=new Promise(resolve=>child.once("exit",resolve));child.kill();await done;}
    await rm(root,{recursive:true,force:true});
  }
});

test('release workflow keeps the deterministic production command and never invokes local builds',async()=>{
  const workflow=await readFile(new URL('../.github/workflows/release.yml',import.meta.url),'utf8');
  const manifest=JSON.parse(await readFile(new URL('../package.json',import.meta.url),'utf8'));
  assert.match(workflow,/npm run build(?:\s|$)/);assert(!workflow.includes('build:local'));assert(!workflow.includes('esbuild.config.mjs local'));
  assert.match(manifest.scripts.build,/esbuild\.config\.mjs production$/);assert.match(manifest.scripts['build:local'],/esbuild\.config\.mjs local$/);
});

test('web runtime artifact report counts exact installable bytes and ignores separate browser output', async t => {
  const root = await mkdtemp(join(tmpdir(), 'kplex-installable-budget-'));
  t.after(() => rm(root, {recursive: true, force: true}));
  const baseline = join(root, 'baseline');
  await mkdir(baseline);
  const css = Buffer.from('/* é */');
  const manifest = Buffer.from('{"id":"k-plex"}');
  const mainBudget = 5_242_880 - css.length - manifest.length;
  for (const directory of [root, baseline]) {
    await writeFile(join(directory, 'styles.css'), css);
    await writeFile(join(directory, 'manifest.json'), manifest);
  }
  await writeFile(join(baseline, 'main.js'), Buffer.alloc(mainBudget - 2));
  await writeFile(join(root, 'main.js'), Buffer.alloc(mainBudget - 2));
  await writeFile(join(root, 'browser.js'), Buffer.alloc(500));

  const first = reportInstallableArtifacts(root, baseline);
  assert.equal(first.artifact.totalBytes, 5_242_878);
  assert.equal(first.artifact.files['styles.css'].bytes, css.length);
  assert.match(first.artifact.files['main.js'].sha256, /^[0-9a-f]{64}$/);
  assert.deepEqual(first.artifact, first.baseline);
  assert.equal(first.passed, true);

  await writeFile(join(root, 'main.js'), Buffer.alloc(mainBudget - 1));
  const grew = reportInstallableArtifacts(root, baseline);
  assert.equal(grew.deltaBytes, 1);
  assert.equal(grew.withinBudget, true);
  assert.equal(grew.passed, false);

  await writeFile(join(root, 'main.js'), Buffer.alloc(mainBudget));
  const atLimit = reportInstallableArtifacts(root);
  assert.equal(atLimit.artifact.totalBytes, 5_242_880);
  assert.equal(atLimit.passed, false);

  await writeFile(join(root, 'main.js'), '');
  assert.throws(() => measureInstallableArtifacts(root), /Empty installable artifact: main\.js/);
});
