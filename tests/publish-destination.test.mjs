/** Exercise the folder writer against Chromium's actual File System Access handles. */
import assert from "node:assert/strict";
import test from "node:test";
import {browserBundle, chromiumHarness} from "./support/browserTypeScript.mjs";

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
