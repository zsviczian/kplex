/** Exercise the folder writer against Chromium's actual File System Access handles. */
import assert from "node:assert/strict";
import {mkdir, readFile, readdir, realpath, rename, writeFile} from "node:fs/promises";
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
    const shellPaths = [], revealedFiles = [], progress = [], owningWindow = {};
    const stored = new Map(), pickerDefaults = [];
    const history = {loadLocalStorage: key => stored.get(key), saveLocalStorage: (key, path) => stored.set(key, path)};
    let selectedPath = parent;
    let canceled = false;
    const owner = {electron: {remote: {getCurrentWindow: () => owningWindow,
      dialog: {showOpenDialog: async (dialogOwner, options) => {
        assert.equal(dialogOwner, owningWindow);
        assert.deepEqual(options.properties, ["openDirectory", "createDirectory"]);
        pickerDefaults.push(options.defaultPath);
        return {canceled, filePaths: canceled ? [] : [selectedPath]};
      }}}, shell: {openPath: async path => {shellPaths.push(path);return "";},
        showItemInFolder: path => {revealedFiles.push(path);}}}};
    const destination = await native.chooseDesktopPublicationFolder(owner, undefined, history);
    assert.equal(native.publicationOutputCanOpen(destination), true);
    const file = (path, ...parts) => ({path, parts: parts.map(text => new TextEncoder().encode(text))});
    const files = [file("index.html", "<!doctype html>", "<p>ready"), file(".nojekyll", ""),
      file("publication.json", "{}"), file("runtime/demo.js", "ready")];
    const signal = new AbortController().signal;
    const result = await native.writePublicationFolder(destination, "Field guide", "site", files, signal, () => true,
      {progress: (done, total) => progress.push([done, total])});
    assert.deepEqual(result, {name: "Field guide (2)", subfolder: "Field guide (2)"});
    assert.deepEqual(progress, [[0, 4], [1, 4], [2, 4], [3, 4], [4, 4]]);
    const publishedFile = join(parent, result.subfolder, "index.html");
    assert.equal(await readFile(publishedFile, "utf8"), "<!doctype html><p>ready");
    assert.equal(await readFile(join(parent, "Field guide", "keep.txt"), "utf8"), "unchanged");
    assert.equal(await native.openPublicationOutput(destination, result, "folder"), true);
    assert.equal(await native.openPublicationOutput(destination, result, "index"), true);
    assert.equal(await native.openPublicationOutput(destination, {name: "..", subfolder: ".."}, "folder"), false);
    assert.deepEqual(revealedFiles, [publishedFile]);
    assert.deepEqual(shellPaths, [publishedFile]);
    owner.electron.shell.showItemInFolder = () => {throw Error("Unavailable shell reveal");};
    assert.equal(await native.openPublicationOutput(destination, result, "folder"), true);
    assert.equal(shellPaths.at(-1), join(parent, result.subfolder));
    owner.electron.shell.showItemInFolder = path => {revealedFiles.push(path);};

    const abort = new AbortController();
    await assert.rejects(native.writePublicationFolder(destination, "Cancelled", "site", files, abort.signal, () => true,
      {progress: done => {if (done === 2) abort.abort();}}), {name: "AbortError"});
    assert.deepEqual((await readdir(parent)).sort(), ["Field guide", "Field guide (2)"]);
    const concurrent = await Promise.all([1, 2].map(() =>
      native.writePublicationFolder(destination, "Same title", "site", files, signal, () => true)));
    assert.deepEqual(concurrent.map(output => output.subfolder).sort(), ["Same title", "Same title (2)"]);

    selectedPath = join(parent, "My exact name");
    await mkdir(selectedPath);
    await writeFile(join(selectedPath, "keep.txt"), "unrelated");
    const rootDestination = await native.chooseDesktopPublicationFolder(owner, undefined, history);
    const rootOptions = {placement: "root"};
    const rootOutput = await native.writePublicationFolder(rootDestination, "Different title", "site", files, signal, () => true, rootOptions);
    assert.deepEqual(rootOutput, {name: "My exact name", subfolder: null});
    assert.deepEqual((await readdir(selectedPath)).sort(), [".nojekyll", "index.html", "keep.txt", "publication.json", "runtime"]);
    assert.equal(await native.openPublicationOutput(rootDestination, rootOutput, "folder"), true);
    assert.equal(revealedFiles.at(-1), join(selectedPath, "index.html"));
    await assert.rejects(native.writePublicationFolder(rootDestination, "Replacement", "site", files, signal, () => true, rootOptions), {reason: "conflict"});
    assert.equal(await readFile(join(selectedPath, "keep.txt"), "utf8"), "unrelated");
    assert.equal(await readFile(join(selectedPath, "index.html"), "utf8"), "<!doctype html><p>ready");

    selectedPath = join(parent, "Cancel in place");
    await mkdir(selectedPath);
    await writeFile(join(selectedPath, "keep.txt"), "unrelated");
    const interruptedRoot = await native.chooseDesktopPublicationFolder(owner, undefined, history);
    const interrupt = new AbortController();
    await assert.rejects(native.writePublicationFolder(interruptedRoot, "Different title", "site", files, interrupt.signal, () => true, {
      ...rootOptions, progress: done => {if (done === 3) interrupt.abort();},
    }), {name: "AbortError"});
    assert.deepEqual(await readdir(selectedPath), ["keep.txt"]);
    assert.deepEqual(pickerDefaults, [undefined, await realpath(parent), await realpath(join(parent, "My exact name"))]);

    const survivingParent = join(parent, "Surviving parent"), removedParent = join(survivingParent, "Moved folder");
    selectedPath = join(removedParent, "Nested output");
    await mkdir(selectedPath, {recursive: true});
    await native.chooseDesktopPublicationFolder(owner, undefined, history);
    const savedFolder = await realpath(selectedPath);
    await rename(removedParent, join(survivingParent, "New name"));
    canceled = true;
    assert.equal(await native.chooseDesktopPublicationFolder(owner, undefined, history), null);
    assert.equal(pickerDefaults.at(-1), await realpath(survivingParent));
    assert.deepEqual([...stored.values()], [savedFolder], "the fallback and cancellation preserve the last selection");

    canceled = false;
    selectedPath = parent;
    const denied = () => {throw Error("Local storage unavailable");};
    assert.equal(native.publicationOutputCanOpen(await native.chooseDesktopPublicationFolder(owner, undefined,
      {loadLocalStorage: denied, saveLocalStorage: denied})), true);
    assert.equal(pickerDefaults.at(-1), undefined);

    const requests = [];
    const remote = {fetch: async (url, options) => {requests.push({url, options});return new Response('{"schema":1}');}};
    assert.deepEqual(await native.loadOfficialRuntimePack(remote, signal), {schema: 1});
    assert.deepEqual(requests, [{url: "https://cdn.jsdelivr.net/npm/@zsviczian/kplex-web@latest/runtime-pack.json",
      options: {cache: "reload", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", signal}}]);
    await assert.rejects(native.loadOfficialRuntimePack({fetch: async () => new Response(null, {status: 404})}, signal), {reason: "format"});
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
        const {name:siteName}=await writePublicationFolder(parent,'Field guide','site',site,signal,current);
        const folder=await parent.getDirectoryHandle(siteName);
        const runtime=await folder.getDirectoryHandle('runtime');
        const {name:offlineName}=await writePublicationFolder(parent,'Field guide','offline',[html],signal,current);
        const offlineFolder=await parent.getDirectoryHandle(offlineName);
        let checks=0, cancelType, invalidType;
        const abort=new AbortController();
        try {await writePublicationFolder(parent,'Interrupted','site',site,abort.signal,()=>{
          if(++checks===8)abort.abort();
          return !abort.signal.aborted;
        });} catch(error) {cancelType=error.name;}
        try {await writePublicationFolder(parent,'Invalid','site',[...site,file('../escaped.html','absent')],signal,current);}
        catch(error) {invalidType=error.reason;}
        const exact=await parent.getDirectoryHandle('Exact folder',{create:true});
        const exactOutput=await writePublicationFolder(exact,'Ignored','offline',[html],signal,current,{placement:'root'});
        if(exactOutput.subfolder!==null||exactOutput.name!=='Exact folder'||await read(exact,'index.html')!=='<!doctype html><p>publication')throw Error('Root export did not use the exact folder');
        let conflict;
        try {await writePublicationFolder(exact,'Ignored','offline',[file('index.html','replacement')],signal,current,{placement:'root'});}
        catch(error) {conflict=error.reason;}
        if(conflict!=='conflict'||await read(exact,'index.html')!=='<!doctype html><p>publication')throw Error('Root export replaced a file');
        const fileNames=[];
        for await(const name of parent.keys())fileNames.push(name);
        return {pickerMode,cancelledPicker,siteName,offlineName,cancelType,invalidType,fileNames:fileNames.sort(),
          manifest:await read(folder,'publication.json'),nojekyll:await read(folder,'.nojekyll'),
          runtime:await read(runtime,'demo.js'),offline:await read(offlineFolder,'index.html'),sentinel:await read(existing,'keep.txt')};
      }finally{await root.removeEntry(scope,{recursive:true});}
    })()`);
    assert.deepEqual(result, {
      pickerMode: "readwrite", cancelledPicker: null, siteName: "Field guide (2)", offlineName: "Field guide (offline)",
      cancelType: "AbortError", invalidType: "write_failed", fileNames: ["Exact folder", "Field guide", "Field guide (2)", "Field guide (offline)"],
      manifest: "{}", nojekyll: "", runtime: "ready", offline: "<!doctype html><p>publication", sentinel: "unchanged",
    });
  } finally {
    await browser.cleanup();
  }
});
