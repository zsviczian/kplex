/** Exercise the folder writer against Chromium's actual File System Access handles. */
import assert from "node:assert/strict";
import {mkdir, readFile, readdir, writeFile} from "node:fs/promises";
import {join} from "node:path";
import test from "node:test";
import {build} from "esbuild";
import {createValidationRun} from "../scripts/validationArtifacts.mjs";
import {browserBundle, chromiumHarness} from "./support/browserTypeScript.mjs";

test("desktop exports write exclusively to the chosen native path, report progress and open the completed output", async () => {
  const bundle = await build({stdin: {contents: `
    export {writePublicationFolder} from './src/adapters/obsidian/publishDestination.ts';
    export * from './src/adapters/obsidian/publishNativeDestination.ts';
    export {loadOfficialRuntimePack} from './src/adapters/obsidian/publishRuntimeDownload.ts';`, resolveDir: process.cwd()},
    bundle: true, write: false, platform: "node", format: "esm", plugins: [{name: "desktop-host", setup(context) {
      context.onResolve({filter: /^obsidian$/}, () => ({path: "obsidian", namespace: "desktop-host"}));
      context.onLoad({filter: /.*/, namespace: "desktop-host"}, () => ({contents: "export const Platform = {isDesktop: true};"}));
    }}]});
  const native = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);
  const run = createValidationRun("publish-native-destination");
  try {
    const parent = join(run.directory, "output parent");
    await mkdir(parent);
    await mkdir(join(parent, "Field guide"));
    await writeFile(join(parent, "Field guide", "keep.txt"), "unchanged");
    const shellPaths = [], progress = [], owningWindow = {};
    const owner = {electron: {remote: {getCurrentWindow: () => owningWindow,
      dialog: {showOpenDialog: async (dialogOwner, options) => {
        assert.equal(dialogOwner, owningWindow);
        assert.deepEqual(options.properties, ["openDirectory", "createDirectory"]);
        return {canceled: false, filePaths: [parent]};
      }}}, shell: {openPath: async path => {shellPaths.push(path);return "";}}}};
    const destination = await native.chooseDesktopPublicationFolder(owner);
    assert.equal(native.publicationOutputCanOpen(destination), true);
    const file = (path, ...parts) => ({path, parts: parts.map(text => new TextEncoder().encode(text))});
    const files = [file("index.html", "<!doctype html>", "<p>ready"), file(".nojekyll", ""),
      file("publication.json", "{}"), file("runtime/demo.js", "ready")];
    const signal = new AbortController().signal;
    const result = await native.writePublicationFolder(destination, "Field guide", "site", files, signal, () => true,
      (done, total) => progress.push([done, total]));
    assert.equal(result, "Field guide (2)");
    assert.deepEqual(progress, [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4]]);
    assert.equal(await readFile(join(parent, result, "index.html"), "utf8"), "<!doctype html><p>ready");
    assert.equal(await readFile(join(parent, "Field guide", "keep.txt"), "utf8"), "unchanged");
    assert.equal(await native.openPublicationOutput(destination, result, "folder"), true);
    assert.equal(await native.openPublicationOutput(destination, result, "index"), true);
    assert.equal(await native.openPublicationOutput(destination, "..", "folder"), false);
    assert.deepEqual(shellPaths, [join(parent, result), join(parent, result, "index.html")]);

    const abort = new AbortController();
    await assert.rejects(native.writePublicationFolder(destination, "Cancelled", "site", files, abort.signal, () => true,
      done => {if (done === 2) abort.abort();}), {name: "AbortError"});
    assert.deepEqual((await readdir(parent)).sort(), ["Field guide", "Field guide (2)"]);
    const concurrent = await Promise.all([1, 2].map(() =>
      native.writePublicationFolder(destination, "Same title", "site", files, signal, () => true)));
    assert.deepEqual(concurrent.sort(), ["Same title", "Same title (2)"]);

    const requests = [];
    const remote = {fetch: async (url, options) => {requests.push({url, options});return new Response('{"schema":1}');}};
    assert.deepEqual(await native.loadOfficialRuntimePack(remote, "3.2.1", signal), {schema: 1});
    assert.deepEqual(await native.loadOfficialRuntimePack(remote, "0.4.6", signal), {schema: 1});
    await assert.rejects(native.loadOfficialRuntimePack(remote, "3.2.1/../latest", signal), {reason: "version"});
    assert.deepEqual(requests, ["3.2.1", "0.0.1"].map(version => ({url: `https://cdn.jsdelivr.net/npm/@zsviczian/kplex-web@${version}/runtime-pack.json`,
      options: {credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", signal}})));
    await assert.rejects(native.loadOfficialRuntimePack({fetch: async () => new Response(null, {status: 404})}, "3.2.1", signal), {reason: "format"});
  } finally {run.complete();}
});

test("folder exports keep previous publications and cancel without a partial site", async () => {
  const browser = await chromiumHarness(await browserBundle(["src/adapters/obsidian/publishDestination.ts"]));
  try {
    const result = await browser.evaluate(`(async()=>{
      const {choosePublicationFolder,writePublicationFolder} = window.sourceModules;
      const root=await navigator.storage.getDirectory(), scope='publish-'+crypto.randomUUID();
      const parent=await root.getDirectoryHandle(scope,{create:true});
      const existing=await parent.getDirectoryHandle('Field guide',{create:true});
      const sentinel=await existing.getFileHandle('keep.txt',{create:true});
      const original=await sentinel.createWritable();await original.write('unchanged');await original.close();
      const file=(path,...parts)=>({path,parts:parts.map(value=>new TextEncoder().encode(value))});
      const read=async(directory,path)=>await (await (await directory.getFileHandle(path)).getFile()).text();
      const html=file('index.html','<!doctype html>','<p>publication');
      const site=[html,file('.nojekyll',''),file('publication.json','{}'),file('runtime/demo.js','ready')];
      const current=()=>true, signal=new AbortController().signal;
      try {
        let pickerMode;
        const chosen=await choosePublicationFolder({showDirectoryPicker:async options=>(pickerMode=options.mode,parent)});
        if(chosen!==parent)throw Error('Lost selected folder capability');
        const cancelledPicker=await choosePublicationFolder({showDirectoryPicker:async()=>{throw new DOMException('Dismissed','AbortError')}});
        const siteName=await writePublicationFolder(parent,'Field guide','site',site,signal,current);
        const folder=await parent.getDirectoryHandle(siteName);
        const runtime=await folder.getDirectoryHandle('runtime');
        const offlineName=await writePublicationFolder(parent,'Field guide','offline',[html],signal,current);
        const offlineFolder=await parent.getDirectoryHandle(offlineName);
        let checks=0, cancelType, invalidType;
        const abort=new AbortController();
        try {await writePublicationFolder(parent,'Interrupted','site',site,abort.signal,()=>{
          if(++checks===8)abort.abort();
          return !abort.signal.aborted;
        });} catch(error) {cancelType=error.name;}
        try {await writePublicationFolder(parent,'Invalid','site',[...site,file('../escaped.html','absent')],signal,current);}
        catch(error) {invalidType=error.reason;}
        const fileNames=[];
        for await(const name of parent.keys())fileNames.push(name);
        return {pickerMode,cancelledPicker,siteName,offlineName,cancelType,invalidType,fileNames:fileNames.sort(),
          manifest:await read(folder,'publication.json'),nojekyll:await read(folder,'.nojekyll'),
          runtime:await read(runtime,'demo.js'),offline:await read(offlineFolder,'index.html'),sentinel:await read(existing,'keep.txt')};
      }finally{await root.removeEntry(scope,{recursive:true});}
    })()`);
    assert.deepEqual(result, {
      pickerMode: "readwrite", cancelledPicker: null, siteName: "Field guide (2)", offlineName: "Field guide (offline)",
      cancelType: "AbortError", invalidType: "write_failed", fileNames: ["Field guide", "Field guide (2)", "Field guide (offline)"],
      manifest: "{}", nojekyll: "", runtime: "ready", offline: "<!doctype html><p>publication", sentinel: "unchanged",
    });
  } finally {
    await browser.cleanup();
  }
});
