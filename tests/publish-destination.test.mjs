/** Exercise the folder writer against Chromium's actual File System Access handles. */
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import test from "node:test";
import {build} from "esbuild";
import {browserBundle, chromiumHarness} from "./support/browserTypeScript.mjs";

test("completed publication preview and shell actions use only approved file handles", async () => {
  const bundle = await build({stdin: {contents: `
    export * from "./src/adapters/obsidian/publishNativeDestination.ts";
    export {PublicationSitePreview} from "./src/adapters/obsidian/publishSitePreview.ts";
    export {loadOfficialRuntimePack} from "./src/adapters/obsidian/publishRuntimeDownload.ts";`, resolveDir: process.cwd()},
    bundle: true, write: false, platform: "node", format: "esm", plugins: [{name: "desktop-host", setup(context) {
      context.onResolve({filter: /^obsidian$/}, () => ({path: "obsidian", namespace: "desktop-host"}));
      context.onLoad({filter: /.*/, namespace: "desktop-host"}, () => ({contents: "export const Platform = {isDesktop: true};"}));
    }}]});
  const native = await import(`data:text/javascript;base64,${Buffer.from(bundle.outputFiles[0].text).toString("base64")}`);
  const preview = new native.PublicationSitePreview();
  const resource = new File(["<!doctype html><p>approved"], "index.html");
  let body = resource, url;
  const opened = [], revealed = [];
  const directory = {async getFileHandle(name) {assert.equal(name, "index.html");return {getFile: async () => body};}};
  const owner = {crypto, electron: {
    shell: {openExternal: async value => {url = value;}, openPath: async path => {opened.push(path);return "";},
      showItemInFolder: path => revealed.push(path)},
    webUtils: {getPathForFile: file => file === resource ? "selected/index.html" : ""},
  }};
  try {
    const sha256 = createHash("sha256").update(Buffer.from(await resource.arrayBuffer())).digest("hex");
    const actions = await native.publicationFolderActions(owner, directory, preview, [{path: "index.html", bytes: resource.size, sha256}]);
    assert.equal(await actions.folder(), true);
    assert.deepEqual(revealed, ["selected/index.html"]);
    assert.equal(await actions.index(), true);
    assert.match(url, /^http:\/\/127\.0\.0\.1:/);
    assert.equal(await (await fetch(url)).text(), await resource.text());
    assert.equal((await fetch(new URL("private.txt", url))).status, 404);
    body = new File(["<!doctype html><p>modified"], "index.html");
    assert.equal(body.size, resource.size);
    assert.equal((await fetch(url)).status, 404, "same-size changed output is refused");
    assert.deepEqual(await native.publicationFileActions(owner, await directory.getFileHandle("index.html")), {});
    body = resource;
    const offline = await native.publicationFileActions(owner, await directory.getFileHandle("index.html"));
    assert.equal(await offline.index(), true);
    assert.deepEqual(opened, ["selected/index.html"]);
    assert.equal((await native.publicationHtmlActions(owner, await directory.getFileHandle("index.html"), preview, [])).browserPreview, false);

    const saved = new File(["<!doctype html><p>saved output"], "Guide.html");
    const selected = new File(["<!doctype html><p>saved output"], saved.name);
    owner.electron.webUtils.getPathForFile = file => file === selected ? "chosen/Guide.html" : "";
    const parts = [new TextEncoder().encode("<!doctype html>"), new TextEncoder().encode("<p>saved output")];
    const pathless = await native.publicationHtmlActions(owner, {name: saved.name, getFile: async () => saved}, preview, parts);
    assert.equal(pathless.folder, undefined);
    assert.equal(pathless.browserPreview, true);
    assert.equal(await pathless.index(), true);
    const page = await fetch(url);
    assert.equal(page.headers.get("content-length"), String(saved.size));
    assert.equal(page.headers.get("content-type"), "text/html; charset=utf-8");
    assert.equal(await page.text(), await saved.text());
    assert.equal(await (await fetch(url, {method: "HEAD"})).text(), "");
    assert.equal((await fetch(new URL("Guide.html", url))).status, 404);
    assert.equal(pathless.locate(new File(["wrong"], "Private.html")), false, "refuse a differently named file");
    assert.equal(pathless.locate(saved), false, "an opaque file does not grant reveal access");
    assert.equal(pathless.locate(selected), true);
    assert.deepEqual(revealed, ["selected/index.html", "chosen/Guide.html"]);
  } finally {preview.close();}

  const signal = new AbortController().signal, requests = [];
  const remote = {fetch: async (url, options) => {requests.push({url, options});return new Response('{"schema":1}');}};
  assert.deepEqual(await native.loadOfficialRuntimePack(remote, signal), {schema: 1});
  assert.deepEqual(requests, [{url: "https://cdn.jsdelivr.net/npm/@zsviczian/kplex-web@latest/runtime-pack.json",
    options: {cache: "reload", credentials: "omit", redirect: "error", referrerPolicy: "no-referrer", signal}}]);
  await assert.rejects(native.loadOfficialRuntimePack({fetch: async () => new Response(null, {status: 404})}, signal), {reason: "format"});
});

test("folder exports keep previous publications and cancel without a partial site", async () => {
  const browser = await chromiumHarness(await browserBundle(["src/adapters/obsidian/publishDestination.ts"]));
  try {
    const result = await browser.evaluate(`(async()=>{
      const {choosePublicationFile,choosePublicationFolder,inspectPublicationFolder,writePublicationFolder} = window.sourceModules;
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
        const {name:offlineName}=await writePublicationFolder(parent,'Field guide','offline-folder',site,signal,current);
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
        const exactOutput=await writePublicationFolder(exact,'Ignored','site',site,signal,current,{placement:'root'});
        if(exactOutput.subfolder!==null||exactOutput.name!=='Exact folder'||await read(exact,'index.html')!=='<!doctype html><p>publication')throw Error('Root export did not use the exact folder');
        let conflict;
        try {await writePublicationFolder(exact,'Ignored','site',[file('index.html','replacement'),...site.slice(1)],signal,current,{placement:'root'});}
        catch(error) {conflict=error.reason;}
        if(conflict!=='conflict'||await read(exact,'index.html')!=='<!doctype html><p>publication')throw Error('Root export replaced a file');
        const occupied=await inspectPublicationFolder(existing);
        if(!occupied?.canReplace||occupied.directory!==existing)throw Error('Browser inspection lost the selected root');
        await writePublicationFolder(existing,'Ignored','site',site,signal,current,{placement:'root',overwrite:{folder:occupied,mode:'keep'}});
        if(await read(existing,'index.html')!=='<!doctype html><p>publication')throw Error('Fallback picker could not keep a non-conflicting file');
        const gitDir=await existing.getDirectoryHandle('.git',{create:true});
        const gitControl=await gitDir.getFileHandle('config',{create:true});
        const gitSink=await gitControl.createWritable();await gitSink.write('repo');await gitSink.close();
        const updated=[file('index.html','updated'),...site.slice(1)];
        await writePublicationFolder(existing,'Ignored','site',updated,signal,current,{placement:'root',overwrite:{folder:await inspectPublicationFolder(existing),mode:'keep'}});
        if(await read(existing,'index.html')!=='updated'||await read(existing,'keep.txt')!=='unchanged')throw Error('Keep failed to update only the output');
        const stale=await inspectPublicationFolder(existing);
        await existing.getFileHandle('added.txt',{create:true});
        const reason=async (promise,expected)=>{try {await promise;}catch(error){if((error.reason??error.name)===expected)return;throw error;}throw Error('Expected '+expected);};
        await reason(writePublicationFolder(existing,'Ignored','site',site,signal,current,{placement:'root',overwrite:{folder:stale,mode:'replace'}}),'changed');
        const selected=await inspectPublicationFolder(existing);
        const cancelled=new AbortController();cancelled.abort();
        await reason(writePublicationFolder(existing,'Ignored','site',site,cancelled.signal,current,{placement:'root',overwrite:{folder:selected,mode:'replace-all'}}),'AbortError');
        if(await read(existing,'added.txt')!==''||await read(gitDir,'config')!=='repo')throw Error('A refused write removed confirmed entries');
        const stop=new AbortController();
        await writePublicationFolder(existing,'Ignored','site',site,stop.signal,current,{placement:'root',overwrite:{folder:selected,mode:'replace'},startReplacing:()=>stop.abort()});
        if(await read(gitDir,'config')!=='repo'||await read(existing,'index.html')!=='<!doctype html><p>publication')throw Error('Default replace lost hidden folders or stopped after deletion');
        await reason(existing.getFileHandle('keep.txt'),'NotFoundError');
        await reason(existing.getFileHandle('added.txt'),'NotFoundError');
        await writePublicationFolder(existing,'Ignored','site',site,signal,current,{placement:'root',overwrite:{folder:await inspectPublicationFolder(existing),mode:'replace-all'}});
        await reason(existing.getDirectoryHandle('.git'),'NotFoundError');
        const handle=await existing.getFileHandle('Named copy.htm',{create:true});
        const chosenFile=await choosePublicationFile({showSaveFilePicker:async options=>{
          if(options.suggestedName!=='Suggested.html'||!options.types[0].accept['text/html'].includes('.htm'))throw Error('Unexpected save picker options');
          return handle;
        }},'Suggested.html');
        await chosenFile.write(html.parts,()=>{});
        const approvedAgain=await choosePublicationFile({showSaveFilePicker:async()=>handle},'Named copy.htm');
        let writes=0, cancelledWrite;
        try {await approvedAgain.write(file('unused','Partial',' download').parts,()=>{
          if(++writes===2)throw new DOMException('Canceled','AbortError');
        });}catch(error){cancelledWrite=error.name;}
        if(cancelledWrite!=='AbortError'||await read(existing,chosenFile.name)!=='<!doctype html><p>publication')
          throw Error('Canceled browser save changed the original file');
        const staleFile=await choosePublicationFile({showSaveFilePicker:async()=>handle},'Named copy.htm');
        const external=await handle.createWritable();await external.write('changed since Save As');await external.close();
        await reason(staleFile.write(html.parts,()=>{}),'changed');
        if(await read(existing,handle.name)!=='changed since Save As')throw Error('Stale Save As overwrote an external edit');
        const restricted=await parent.getDirectoryHandle('Protected contents',{create:true});
        await restricted.getDirectoryHandle('.nojekyll',{create:true});
        await restricted.getFileHandle('unrelated.txt',{create:true});
        await reason(writePublicationFolder(restricted,'Ignored','site',site,signal,current,{placement:'root',overwrite:{folder:await inspectPublicationFolder(restricted),mode:'replace'}}),'conflict');
        if(!await restricted.getFileHandle('unrelated.txt'))throw Error('Replacement began before checking protected collisions');
        const partial=await parent.getDirectoryHandle('Partial replacement',{create:true});
        await partial.getFileHandle('old.txt',{create:true});
        await partial.getDirectoryHandle('.git',{create:true});
        await reason(writePublicationFolder(partial,'Ignored','site',site,signal,current,{placement:'root',
          overwrite:{folder:await inspectPublicationFolder(partial),mode:'replace'},
          progress: written=>{if(written===1)throw Error('fixture interrupted');}}),'partial');
        await reason(partial.getFileHandle('old.txt'),'NotFoundError');
        if(!await partial.getDirectoryHandle('.git'))throw Error('Interrupted replacement lost a protected directory');
        const remaining=[];for await(const name of partial.keys())remaining.push(name);
        if(remaining.join(',')!=='.git')throw Error('Interrupted replacement left new output behind');
        const fileNames=[];
        for await(const name of parent.keys())fileNames.push(name);
        return {pickerMode,cancelledPicker,siteName,offlineName,cancelType,invalidType,fileNames:fileNames.sort(),
          manifest:await read(folder,'publication.json'),nojekyll:await read(folder,'.nojekyll'),
          runtime:await read(runtime,'demo.js'),offline:await read(offlineFolder,'index.html')};
      }finally{await root.removeEntry(scope,{recursive:true});}
    })()`);
    assert.deepEqual(result, {
      pickerMode: "readwrite", cancelledPicker: null, siteName: "Field guide (2)", offlineName: "Field guide (offline folder)",
      cancelType: "AbortError", invalidType: "write_failed", fileNames: ["Exact folder", "Field guide", "Field guide (2)", "Field guide (offline folder)", "Partial replacement", "Protected contents"],
      manifest: "{}", nojekyll: "", runtime: "ready", offline: "<!doctype html><p>publication",
    });
  } finally {
    await browser.cleanup();
  }
});
