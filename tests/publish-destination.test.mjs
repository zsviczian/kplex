/** Exercise the folder writer against Chromium's actual File System Access handles. */
import assert from "node:assert/strict";
import {existsSync} from "node:fs";
import {mkdir, readFile, readdir, realpath, rename, symlink, writeFile} from "node:fs/promises";
import {join} from "node:path";
import test from "node:test";
import {build} from "esbuild";
import {createValidationRun} from "../scripts/validationArtifacts.mjs";
import {browserBundle, chromiumHarness} from "./support/browserTypeScript.mjs";

test("desktop exports write exclusively to the chosen native path, report progress and open the completed output", async () => {
  const bundle = await build({stdin: {contents: `
    export {inspectPublicationFolder, writePublicationFolder} from './src/adapters/obsidian/publishDestination.ts';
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

    const newFiles = [file("index.html", "second publication"), file(".nojekyll", ""), file("publication.json", '{"version":2}'),
      file("runtime/demo.js", "updated reader"), file("runtime/chunk-new.js", "new file")];
    await writeFile(join(selectedPath, "runtime", "custom.js"), "keep alongside runtime");
    const occupied = await native.inspectPublicationFolder(rootDestination);
    assert.equal(occupied.path, await realpath(selectedPath));
    assert.equal(occupied.canReplace, true);
    assert.deepEqual(await native.writePublicationFolder(rootDestination, "Different title", "site", newFiles, signal, () => true,
      {...rootOptions, overwrite: {folder: occupied, mode: "keep"}}), rootOutput);
    assert.equal(await readFile(join(selectedPath, "index.html"), "utf8"), "second publication");
    assert.equal(await readFile(join(selectedPath, "runtime", "demo.js"), "utf8"), "updated reader");
    assert.equal(await readFile(join(selectedPath, "runtime", "custom.js"), "utf8"), "keep alongside runtime");
    assert.equal(await readFile(join(selectedPath, "keep.txt"), "utf8"), "unrelated");

    await mkdir(join(selectedPath, "runtime", "chunk-occupied.js"));
    await writeFile(join(selectedPath, "runtime", "chunk-occupied.js", "keep.txt"), "directory");
    await assert.rejects(native.writePublicationFolder(rootDestination, "Different title", "site",
      [...files, file("runtime/chunk-occupied.js", "must not overwrite a directory")], signal, () => true,
      {...rootOptions, overwrite: {folder: await native.inspectPublicationFolder(rootDestination), mode: "keep"}}), {reason: "conflict"});
    assert.equal(await readFile(join(selectedPath, "runtime", "demo.js"), "utf8"), "updated reader");
    assert.equal(await readFile(join(selectedPath, "runtime", "chunk-occupied.js", "keep.txt"), "utf8"), "directory");
    assert.equal(await readFile(join(selectedPath, "index.html"), "utf8"), "second publication");

    const outside = join(parent, "outside the export");
    await mkdir(outside);
    await writeFile(join(outside, "publication.css"), "outside contents");
    await symlink(outside, join(selectedPath, "theme"), "junction");
    await assert.rejects(native.writePublicationFolder(rootDestination, "Different title", "site",
      [...files, file("theme/publication.css", "must not follow a junction")], signal, () => true,
      {...rootOptions, overwrite: {folder: await native.inspectPublicationFolder(rootDestination), mode: "keep"}}), {reason: "conflict"});
    assert.equal(await readFile(join(outside, "publication.css"), "utf8"), "outside contents");

    const hiddenFolders = [".git", ".github", ".deploy"];
    for (const folder of hiddenFolders) {
      await mkdir(join(selectedPath, folder));
      await writeFile(join(selectedPath, folder, "keep.txt"), folder);
    }
    await writeFile(join(selectedPath, ".old-hidden-file"), "ordinary dotfile");
    await symlink(outside, join(selectedPath, ".linked"), "junction");
    const stale = await native.inspectPublicationFolder(rootDestination);
    await writeFile(join(selectedPath, "added.txt"), "added while confirming");
    await assert.rejects(native.writePublicationFolder(rootDestination, "Different title", "site", files, signal, () => true,
      {...rootOptions, overwrite: {folder: stale, mode: "replace"}}), {reason: "changed"});
    const beforeReplace = (await readdir(selectedPath)).sort();
    const cancelReplace = new AbortController();
    await assert.rejects(native.writePublicationFolder(rootDestination, "Different title", "site", files, cancelReplace.signal, () => {
      if (!existsSync(join(selectedPath, "index.html"))) cancelReplace.abort();
      cancelReplace.signal.throwIfAborted();
      return true;
    }, {...rootOptions, overwrite: {folder: await native.inspectPublicationFolder(rootDestination), mode: "replace"}}), {name: "AbortError"});
    assert.deepEqual((await readdir(selectedPath)).sort(), beforeReplace);
    assert.equal(await readFile(join(selectedPath, "index.html"), "utf8"), "second publication");
    assert.equal(await readFile(join(selectedPath, "added.txt"), "utf8"), "added while confirming");

    const replaceFolder = await native.inspectPublicationFolder(rootDestination);
    assert.deepEqual(await native.writePublicationFolder(rootDestination, "Different title", "site",
      [file("index.html", "clean replacement"), file("publication.json", "{}"), file(".nojekyll", "")],
      signal, () => true, {...rootOptions, overwrite: {folder: replaceFolder, mode: "replace"}}), rootOutput);
    assert.deepEqual((await readdir(selectedPath)).sort(), [...hiddenFolders, ".linked", ".nojekyll", "index.html", "publication.json"].sort());
    for (const folder of hiddenFolders) assert.equal(await readFile(join(selectedPath, folder, "keep.txt"), "utf8"), folder);
    assert.equal(await realpath(join(selectedPath, ".linked")), await realpath(outside));
    assert.equal(await readFile(join(selectedPath, "index.html"), "utf8"), "clean replacement");
    assert.equal(await readFile(join(outside, "publication.css"), "utf8"), "outside contents");

    await rename(join(selectedPath, ".git"), join(selectedPath, ".git-original"));
    await writeFile(join(selectedPath, ".git"), "gitdir: ../worktree");
    await native.writePublicationFolder(rootDestination, "Different title", "site", files, signal, () => true,
      {...rootOptions, overwrite: {folder: await native.inspectPublicationFolder(rootDestination), mode: "replace"}});
    assert.equal(await readFile(join(selectedPath, ".git"), "utf8"), "gitdir: ../worktree");
    const beforeReplaceAll = (await readdir(selectedPath)).sort();
    const cancelReplaceAll = new AbortController();
    await assert.rejects(native.writePublicationFolder(rootDestination, "Different title", "site", files, cancelReplaceAll.signal, () => {
      if (!existsSync(join(selectedPath, ".git"))) cancelReplaceAll.abort();
      cancelReplaceAll.signal.throwIfAborted();
      return true;
    }, {...rootOptions, overwrite: {folder: await native.inspectPublicationFolder(rootDestination), mode: "replace-all"}}), {name: "AbortError"});
    assert.deepEqual((await readdir(selectedPath)).sort(), beforeReplaceAll);
    assert.equal(await readFile(join(selectedPath, ".git"), "utf8"), "gitdir: ../worktree");
    await native.writePublicationFolder(rootDestination, "Different title", "site", files, signal, () => true,
      {...rootOptions, overwrite: {folder: await native.inspectPublicationFolder(rootDestination), mode: "replace-all"}});
    assert.deepEqual((await readdir(selectedPath)).sort(), [".nojekyll", "index.html", "publication.json", "runtime"]);
    assert.equal(await readFile(join(outside, "publication.css"), "utf8"), "outside contents");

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

    // Saving one HTML file in an occupied directory never grants directory overwrite authority.
    await native.chooseDesktopPublicationFolder(owner, undefined, history);
    const savedHtml = join(parent, "Reader's copy.html");
    const pickHtml = () => native.chooseDesktopPublicationFile(owner, "Public title", history);
    let cancelSave = false;
    owner.electron.remote.dialog.showSaveDialog = async (window, options) => {
      assert.equal(window, owningWindow);
      assert.equal(options.defaultPath, join(await realpath(parent), "Public title.html"));
      assert.ok(options.properties.includes("showOverwriteConfirmation"));
      assert.deepEqual(options.filters[0].extensions, ["html", "htm"]);
      return cancelSave ? {canceled: true} : {canceled: false, filePath: savedHtml};
    };
    const beforeHtmlSave = (await readdir(parent)).sort();
    const freshHtml = await pickHtml();
    await freshHtml.write(file("index.html", "First HTML").parts, () => {});
    assert.equal(freshHtml.name, "Reader's copy.html");
    assert.deepEqual((await readdir(parent)).sort(), [...beforeHtmlSave, freshHtml.name].sort());
    assert.equal(await freshHtml.openOutput("index"), true);
    assert.equal(await freshHtml.openOutput("folder"), true);
    assert.equal(shellPaths.at(-1), savedHtml);
    assert.equal(revealedFiles.at(-1), savedHtml);
    cancelSave = true;
    assert.equal(await pickHtml(), null);
    assert.equal(await readFile(savedHtml, "utf8"), "First HTML");
    cancelSave = false;
    const updateHtml = await pickHtml();
    let checks = 0;
    await assert.rejects(updateHtml.write(file("index.html", "Partial", " output").parts, () => {
      if (++checks === 3) throw new DOMException("Canceled", "AbortError");
    }), {name: "AbortError"});
    assert.equal(await readFile(savedHtml, "utf8"), "First HTML");
    await updateHtml.write(file("index.html", "Updated ", "HTML").parts, () => {});
    assert.equal(await readFile(savedHtml, "utf8"), "Updated HTML");
    const staleHtml = await pickHtml();
    await writeFile(savedHtml, "External edit");
    await assert.rejects(staleHtml.write(file("index.html", "Refuse to replace").parts, () => {}), {reason: "changed"});
    assert.equal(await readFile(savedHtml, "utf8"), "External edit");
    assert.deepEqual((await readdir(parent)).sort(), [...beforeHtmlSave, freshHtml.name].sort());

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
        if(!occupied||occupied.canReplace||occupied.write)throw Error('Browser inspection granted native overwrite access');
        await writePublicationFolder(existing,'Ignored','site',site,signal,current,{placement:'root',overwrite:{folder:occupied,mode:'keep'}});
        if(await read(existing,'index.html')!=='<!doctype html><p>publication')throw Error('Fallback picker could not keep a non-conflicting file');
        const handle=await existing.getFileHandle('Named copy.htm',{create:true});
        const chosenFile=await choosePublicationFile({showSaveFilePicker:async options=>{
          if(options.suggestedName!=='Suggested.html'||!options.types[0].accept['text/html'].includes('.htm'))throw Error('Unexpected save picker options');
          return handle;
        }},'Suggested.html');
        await chosenFile.write(html.parts,()=>{});
        let writes=0, cancelledWrite;
        try {await chosenFile.write(file('unused','Partial',' download').parts,()=>{
          if(++writes===2)throw new DOMException('Canceled','AbortError');
        });}catch(error){cancelledWrite=error.name;}
        if(cancelledWrite!=='AbortError'||await read(existing,chosenFile.name)!=='<!doctype html><p>publication')
          throw Error('Canceled browser save changed the original file');
        const fileNames=[];
        for await(const name of parent.keys())fileNames.push(name);
        return {pickerMode,cancelledPicker,siteName,offlineName,cancelType,invalidType,fileNames:fileNames.sort(),
          manifest:await read(folder,'publication.json'),nojekyll:await read(folder,'.nojekyll'),
          runtime:await read(runtime,'demo.js'),offline:await read(offlineFolder,'index.html'),sentinel:await read(existing,'keep.txt')};
      }finally{await root.removeEntry(scope,{recursive:true});}
    })()`);
    assert.deepEqual(result, {
      pickerMode: "readwrite", cancelledPicker: null, siteName: "Field guide (2)", offlineName: "Field guide (offline folder)",
      cancelType: "AbortError", invalidType: "write_failed", fileNames: ["Exact folder", "Field guide", "Field guide (2)", "Field guide (offline folder)"],
      manifest: "{}", nojekyll: "", runtime: "ready", offline: "<!doctype html><p>publication", sentinel: "unchanged",
    });
  } finally {
    await browser.cleanup();
  }
});
