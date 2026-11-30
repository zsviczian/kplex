/** Real-XML/DOM acceptance for the production content adapter and a confined companion double. */
import assert from "node:assert/strict";
import {build} from "esbuild";
import test from "node:test";
import {fileURLToPath} from "node:url";
import {chromiumHarness} from "./support/browserTypeScript.mjs";

const root = new URL("../", import.meta.url);
const source = `import {inspectPublicationContent,capturePublicationContent} from './src/adapters/obsidian/publishContent.ts';
import {publicationDrawingEmbedAlias,publicationDrawingReference,renderPublicationDrawing,reviewPublicationDrawing,savedDrawingProseRanges,savedDrawingTextRanges} from './src/adapters/obsidian/publishDrawing.ts';
import {sanitizePublicationContent} from './src/ui/features/publicationContent.ts';
window.sourceModules = window.contentTest = {inspectPublicationContent,capturePublicationContent,sanitizePublicationContent,
  publicationDrawingEmbedAlias,publicationDrawingReference,renderPublicationDrawing,reviewPublicationDrawing,savedDrawingProseRanges,savedDrawingTextRanges};`;
const obsidian = `export class FileView {} export class TextFileView extends FileView {} export class TFile {} export class TFolder {}
export class Component {} export class WorkspaceLeaf {} export class WorkspaceSplit {} export class MarkdownView extends TextFileView {}
export class Notice {} export class Menu {} export class Modal {} export class AbstractInputSuggest {}
export const Platform={isDesktopApp:true}; export const apiVersion='1.13.0';
export function parseLinktext(text){const index=text.indexOf('#');return index<0?{path:text,subpath:''}:{path:text.slice(0,index),subpath:text.slice(index)}}
export function getFrontMatterInfo(source){const match=/^---\\r?\\n[\\s\\S]*?\\r?\\n---(?:\\r?\\n|$)/.exec(source);return {exists:!!match,contentStart:match?.[0].length??0}}
export function normalizePath(path){return path} export function getAllTags(){return []}
export function setIcon(){} export function getIcon(){return null} export function requireApiVersion(){return true}
export function getLanguage(){return 'en'} export function parseYaml(){return {}}`;

/** Build the real Markdown opener, sanitizers and drawing companion adapter into a browser test realm. */
async function fixture() {
  const result = await build({stdin: {contents: source, resolveDir: fileURLToPath(root)},
    bundle: true, write: false, format: "iife", target: "es2021", platform: "browser", plugins: [{name: "obsidian-fixture", setup(plugin) {
      plugin.onResolve({filter: /^obsidian$/}, () => ({path: "fixture", namespace: "virtual"}));
      plugin.onLoad({filter: /^fixture$/, namespace: "virtual"}, () => ({contents: obsidian}));
    }}]});
  return chromiumHarness(result.outputFiles[0].text);
}

test("publication content excludes hidden references and validates named media before emitting inert XHTML", async () => {
  const host = await fixture();
  try {
    const report = await host.evaluate(`(async()=>{
      const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
      const marker='PRIVATE_PUBLICATION_SENTINEL';
      const headline='Inspection';
      const bodies={
        'Public.md': ["---", "Secret: " + marker, "---", "# Heading", "", "**visible** [[Private/"+marker+"]] [[Other#Inspection|meeting]]", "", "![[Other#Inspection]]", "", "(Hidden:: "+marker+")", "", "%%"+marker+"%%", "", "![[picture.png]] ![[Private/"+marker+".png]]", "", "![pixel](https://example.invalid/leak-"+marker+")", "", "![Tutorial](https://youtu.be/pQbv5jSaW9Q?tracking="+marker+")", "", '<img src="https://example.invalid/'+marker+'" />', "", "<obsidian://open?file="+marker+">", "", "Public block ^example", "", "| A |", "| - |", "| B |"].join('\\n'),
        'Other.md':'# '+headline+'\\n\\nSelected excerpt\\n\\n# Remaining\\n\\nKeep separately',
        ['Private/'+marker+'.md']:'unapproved bytes'
      };
      const image=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jAtsAAAAASUVORK5CYII='),x=>x.charCodeAt(0));
      const hidden=new TextEncoder().encode(marker), extra=new Uint8Array(12+hidden.length);
      new DataView(extra.buffer).setUint32(0,hidden.length);extra.set(new TextEncoder().encode('tEXt'),4);extra.set(hidden,8);
      const media=new Uint8Array(image.length+extra.length);media.set(image.subarray(0,33));media.set(extra,33);media.set(image.subarray(33),33+extra.length);
      const files=new Map(Object.entries(bodies).map(([path,body])=>[path,{path,basename:path.slice(0,-3).split('/').at(-1),extension:'md',stat:{size:body.length,mtime:1}}]));
      files.set('picture.png',{path:'picture.png',basename:'picture',extension:'png',stat:{size:media.byteLength,mtime:1}});
      const privateMedia='Private/'+marker+'.png';
      files.set(privateMedia,{path:privateMedia,basename:marker,extension:'png',stat:{size:media.byteLength,mtime:1}});
      const reads=[], binaries=[];
      const position=offset=>({start:{offset},end:{offset}});
      const cache={headings:[{heading:headline,level:1,position:position(0)},{heading:'Remaining',level:1,position:position(bodies['Other.md'].indexOf('# Remaining'))}]};
      const app={vault:{getFileByPath:path=>files.get(path)??null,read:async file=>{reads.push(file.path);return bodies[file.path]},readBinary:async file=>{binaries.push(file.path);return media.buffer}},
        workspace:{iterateAllLeaves(){}},metadataCache:{getFileCache:()=>cache,getFirstLinkpathDest(path){return files.get(path)??files.get(path+'.md')??null}}};
      const notes=new Map([['Public.md',a],['Other.md',b]]);
      const request={app,notes,ownerDocument:document,current:()=>true,mediaAllowed:file=>!file.path.startsWith('Private/')};
      const preview=await contentTest.inspectPublicationContent(request);
      const before=await contentTest.capturePublicationContent({...request,approvedMedia:new Set()});
      const after=await contentTest.capturePublicationContent({...request,approvedMedia:new Set(['picture.png',privateMedia])});
      const chosen=after.assets[0];
      const current=after.isCurrent();files.get('picture.png').stat.mtime++;
      return {html:after.notes.get(a).html,text:after.notes.get(a).text,unapproved:before.assets.length,preview,binaries,reads,current,changed:after.isCurrent(),
        marker, stripped:!new TextDecoder().decode(chosen.bytes).includes(marker),path:chosen.path};
    })()`);
    assert.deepEqual(report.preview.assets.map(resource => resource.path), ["picture.png"]);
    assert(report.preview.warnings.some(warning => warning.code === "excluded" && warning.target.endsWith(".png")));
    assert(report.preview.warnings.some(warning => warning.code === "remote-media" && warning.target.includes(report.marker)));
    assert(report.preview.warnings.some(warning => warning.code === "external-embed-link" && warning.target === "https://www.youtube.com/watch?v=pQbv5jSaW9Q"));
    assert.match(report.html, /href="https:\/\/www.youtube.com\/watch\?v=pQbv5jSaW9Q"[^>]*>Tutorial<\/a>/);
    assert.equal(report.unapproved, 0);
    assert.deepEqual(report.binaries, ["picture.png"]);
    assert.equal(report.current, true);
    assert.equal(report.changed, false);
    assert(report.reads.every(path => !path.includes(report.marker)));
    assert(!report.html.includes(report.marker));
    assert(!report.text.includes(report.marker));
    assert.match(report.html, /<strong[^>]*>visible<\/strong>/);
    assert.match(report.html, /href="\?node=00000000-0000-4000-8000-000000000002#h-inspection"/);
    assert.match(report.html, /Selected excerpt/);
    assert(!report.html.includes("Keep separately"));
    assert.match(report.html, /data-publication-fragment="b-example"/);
    assert(report.stripped);
    assert.match(report.path, /^assets\/[0-9a-f]{64}\.png$/);
  } finally { await host.cleanup(); }
});

test("reader strips active content, scopes local SVG and never starts deferred media", async () => {
  const host = await fixture();
  try {
    const result = await host.evaluate(`(()=>{
      const id='00000000-0000-4000-8000-000000000001',asset='assets/'+'a'.repeat(64)+'.png';
      const raw='<h1 id="h-heading">Heading</h1><img src="./'+asset+'" onerror="window.bad=true" alt="approved" /><img src="https://example.invalid/no" /><script>window.bad=true</script>'+
        '<svg xmlns="http://www.w3.org/2000/svg" onload="window.bad=true"><defs><clipPath id="aclip"><rect width="20" height="20" /></clipPath></defs>'+
        '<desc>PRIVATE_SVG_METADATA</desc><foreignObject><div xmlns="http://www.w3.org/1999/xhtml">PRIVATE_SVG_FOREIGN</div></foreignObject>'+
        '<a href="?node='+id+'#h-heading"><rect fill="#123456" clip-path="url(#aclip)" transform="matrix(1 0 0 1 0 0)" /></a>'+
        '<a href="javascript:alert(1)"><text>inert</text></a><image href="data:image/png;base64,private" /></svg>';
      const policy={siteURL:new URL('https://example.test/project/'),nodeIds:new Set([id]),assetPaths:new Set([asset]),idPrefix:'reader-one',deferMedia:true};
      const fragment=contentTest.sanitizePublicationContent(raw,document,policy);
      const other=contentTest.sanitizePublicationContent(raw,document,{...policy,idPrefix:'reader-two'});
      document.body.append(fragment,other);
      const nested=document.body.querySelector('svg a rect');
      return {active:!!window.bad,script:!!document.body.querySelector('script,foreignObject,[onload],[onerror]'),src:document.body.querySelector('img').hasAttribute('src'),
        remote:!!document.querySelector('img[src],image[href]'),asset:document.querySelector('[data-publication-asset]').dataset.publicationAsset,
        heading:document.querySelector('h1').dataset.publicationFragment, ids:[...document.querySelectorAll('clipPath')].map(n=>n.id),clip:nested.getAttribute('clip-path'),transform:nested.getAttribute('transform'),
        svgAnchor:nested.parentElement.getAttribute('href'),unsafeAnchor:[...document.querySelectorAll('svg a')][1].hasAttribute('href'),private:document.body.textContent.includes('PRIVATE_SVG_')};
    })()`);
    assert.equal(result.active, false);
    assert.equal(result.script, false);
    assert.equal(result.src, false);
    assert.equal(result.remote, false);
    assert.equal(result.asset, `assets/${"a".repeat(64)}.png`);
    assert.equal(result.heading, "h-heading");
    assert.deepEqual(result.ids, ["reader-one-s1-1", "reader-two-s1-1"]);
    assert.equal(result.clip, "url(#reader-one-s1-1)");
    assert.equal(result.transform, "matrix(1 0 0 1 0 0)");
    assert.equal(result.svgAnchor, "https://example.test/project/?node=00000000-0000-4000-8000-000000000001#h-heading");
    assert.equal(result.unsafeAnchor, false);
    assert.equal(result.private, false);
  } finally { await host.cleanup(); }
});

test("drawing export rewrites public links and restores the shared hook and isolated loader", async () => {
  const host = await fixture();
  try {
    const result = await host.evaluate(`(async()=>{
      const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
      const title='Drawing.excalidraw.md',target='Other.md',privateName='PRIVATE_DRAWING_DESTINATION.md';
      const bases=new Map([title,target,privateName].map(path=>[path,{path,basename:path.slice(0,-3),extension:'md',stat:{size:10,mtime:1}}]));
      const drawing=bases.get(title), selected=bases.get(target), excluded=bases.get(privateName);
      const markdown='---\\nexcalidraw-plugin: parsed\\n---\\n\\n## Drawing\\n\\x60\\x60\\x60compressed-json\\nQU\\n\\nJD\\n\\x60\\x60\\x60\\n';
      const decompress=input=>{if(input!=='QUJD')throw Error('Public companion decoder requires clean base64');return JSON.stringify({elements:[{type:'rectangle'}],files:{}})};
      const base=()=>'/existing-hook'; let exportCount=0,cleaned=0,released=0,foreignReads=0;
      const registry={verifyMinimumPluginVersion:minimum=>minimum==='2.29.0',decompressFromBase64:decompress,onUpdateElementLinkForExportHook:base,getAPI:()=>({
        destroy(){released++},decompressFromBase64:decompress,getEmbeddedFilesLoader(){return {terminate:false,loadSceneFiles:async()=>{foreignReads++},emptyPDFDocsMap(){cleaned++}}},
        async createSVG(path,fonts,settings,loader,theme,padding,rewrite,internal){
          if(path!==title||!fonts||!rewrite||!internal||settings.skipInliningFonts)throw Error('Unsafe drawing invocation');
          exportCount++;await loader.loadSceneFiles({});
          const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
          svg.setAttribute('xmlns',svg.namespaceURI);
          const defs=document.createElementNS(svg.namespaceURI,'defs'), style=document.createElementNS(svg.namespaceURI,'style');
          style.textContent='@font-face { font-family: Virgil; src: url(data:font/woff2;base64,d09GMgAA); }'
            +'@font-face { font-family: Remote; src: url(https://example.invalid/forbidden.woff2); } * { color:red; }';
          defs.append(style); svg.append(defs);
          const label=document.createElementNS(svg.namespaceURI,'text');
          label.setAttribute('font-family','Virgil, sans-serif');label.textContent='Hello';svg.append(label);
          for(const file of [selected,excluded]){
            const anchor=document.createElementNS(svg.namespaceURI,'a');
            anchor.setAttribute('href',registry.onUpdateElementLinkForExportHook({hostFile:drawing,linkedFile:file,originalLink:'[['+file.path+'#Heading]]',obsidianLink:'obsidian://open?file='+file.path}));
            anchor.appendChild(document.createElementNS(svg.namespaceURI,'rect'));svg.appendChild(anchor);
          }
          return svg;
        }
      })};
      window.ExcalidrawAutomate=registry;
      const app={vault:{getFileByPath:path=>bases.get(path)??null,read:async file=>file===drawing?markdown:'# Heading'},workspace:{iterateAllLeaves(){}},
        metadataCache:{getFileCache:file=>file===drawing?{frontmatter:{'excalidraw-plugin':'parsed'}}:{},getFirstLinkpathDest:path=>bases.get(path)??null}};
      const request={app,ownerDocument:document,notes:new Map([[title,a],[target,b]]),approvedMedia:new Set(),current:()=>true};
      const preview=await contentTest.inspectPublicationContent(request);
      const next=await contentTest.capturePublicationContent(request);
      registry.decompressFromBase64=()=>'{';
      const invalid=await contentTest.inspectPublicationContent(request);
      return {html:next.notes.get(a).html,text:next.notes.get(a).text,asset:new TextDecoder().decode(next.assets[0].bytes),restored:registry.onUpdateElementLinkForExportHook===base,exportCount,cleaned,released,foreignReads,
        preview:preview.warnings,diagnostic:invalid.warnings[0]?.drawing};
    })()`);
    assert.match(result.html, /\?node=00000000-0000-4000-8000-000000000002#h-heading/);
    assert.match(result.asset, /href="\.\.\/\?node=00000000-0000-4000-8000-000000000002#h-heading"/);
    assert(!result.html.includes("PRIVATE_DRAWING_DESTINATION"));
    assert(!result.html.includes("obsidian:"));
    assert.equal(result.text, "Hello");
    for (const output of [result.html,result.asset]) {
      assert.match(output, /@font-face\{font-family:svg-s1-font-1;src:url\(data:font\/woff2;base64,d09GMgAA\);\}/);
      assert.match(output, /font-family="svg-s1-font-1, sans-serif"/);
      assert.doesNotMatch(output, /forbidden\.woff2|color:red/);
    }
    assert.equal(result.restored, true);
    assert.equal(result.cleaned, 1);
    assert.equal(result.released, 1);
    assert.equal(result.exportCount, 1);
    assert.equal(result.foreignReads, 0);
    assert.deepEqual(result.preview, []);
    assert.deepEqual(result.diagnostic, {phase: "review", stage: "scene"});
  } finally { await host.cleanup(); }
});

test("approved SVG attachments and native PNG or SVG drawings publish only reviewed media", async () => {
  const host = await fixture();
  try {
    const result = await host.evaluate(String.raw`(async()=>{
      const a='00000000-0000-4000-8000-000000000001',b='00000000-0000-4000-8000-000000000002';
      const asset='Assets/Stopwatch.svg',drawing='Diagram.md',home='Home.md',hidden='Assets/PRIVATE_HIDDEN.svg';
      const marker='PRIVATE_SVG_SENTINEL', svgNamespace='http://www.w3.org/2000/svg';
      const svg='<?xml version="1.0"?><svg xmlns="'+svgNamespace+'" width="64" height="64" viewBox="0 0 64 64" onload="'+marker+'"><title>'+marker+'</title><metadata>'+marker+'</metadata><script>'+marker+'</script><image href="https://example.invalid/'+marker+'"/><a href="https://example.invalid/'+marker+'"><circle cx="32" cy="32" r="21" /></a></svg>';
      const imageId='7e03a6cf1aec0d0e0ca9ca258df9acaa08d88631';
      const scene=JSON.stringify({elements:[{type:'image',fileId:imageId,width:64,height:64},{type:'iframe',isDeleted:true}],files:{}});
      const source='---\nexcalidraw-plugin: parsed\n---\nAuthored description ![[Assets/Stopwatch.svg]]\n\n# Excalidraw Data\n\n## Text Elements\n\n## Embedded Files\n'+imageId+': [[Assets/Stopwatch.svg]]\n\n%%\n## Drawing\n\x60\x60\x60json\n'+scene+'\n\x60\x60\x60\n%%\nTrailing authored text';
      const content=new Map([[home,'![[Assets/Stopwatch.svg]]'],[drawing,source],[asset,svg],[hidden,svg]]);
      const files=new Map([...content].map(([path,data])=>[path,{path,basename:path.split('/').at(-1).split('.')[0],extension:path.split('.').at(-1),stat:{size:data.length,mtime:1}}]));
      const reads=[], formatCalls=[], cleaned=[], progress=[];
      const png=Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jAtsAAAAASUVORK5CYII='),x=>x.charCodeAt(0));
      const before=()=>'/existing-hook';
      const registry={onUpdateElementLinkForExportHook:before,verifyMinimumPluginVersion:()=>true,decompressFromBase64:()=>'',getAPI:()=>( {
        decompressFromBase64:()=>'',destroy(){cleaned.push('api')},
        getEmbeddedFilesLoader(){return {terminate:false,loadSceneFiles:async()=>{throw Error('Foreign loader ran')},emptyPDFDocsMap(){cleaned.push('loader')}}},
        async createSVG(path,fonts,settings,loader){
          if(path!==drawing||!fonts)throw Error('Unexpected drawing');
          formatCalls.push('svg');
          let files; await loader.loadSceneFiles({addFiles:rows=>{files=rows}});
          const image=files[0];
          if(files.length!==1||image.id!==imageId||image.size.width!==64||image.mimeType!=='image/svg+xml')throw Error('Unexpected derivative');
          const root=document.createElementNS(svgNamespace,'svg');
          const child=document.createElementNS(svgNamespace,'image');child.setAttribute('href',image.dataURL);child.setAttribute('width','64');root.append(child);
          return root;
        },
        async createPNG(path,scale,settings,loader){
          if(path!==drawing||scale!==1||registry.onUpdateElementLinkForExportHook!==before)throw Error('Unexpected PNG setup');
          formatCalls.push('png');
          let files;await loader.loadSceneFiles({addFiles:rows=>{files=rows}});
          if(files.length!==1||files[0].id!==imageId)throw Error('Expected admitted drawing image');
          return new Blob([png],{type:'image/png'});
        }
      })};
      window.ExcalidrawAutomate=registry;
      const app={workspace:{iterateAllLeaves(){}},vault:{getFileByPath:path=>files.get(path)??null,
        read:async file=>content.get(file.path),readBinary:async file=>{reads.push(file.path);return new TextEncoder().encode(content.get(file.path)).buffer}},
        metadataCache:{getFileCache:file=>file.path===drawing?{frontmatter:{'excalidraw-plugin':'parsed'}}:{},getFirstLinkpathDest:path=>files.get(path)??null}};
      const request={app,ownerDocument:document,notes:new Map([[drawing,a],[home,b]]),current:()=>true};
      const preview=await contentTest.inspectPublicationContent(request);
      const captureDenied=async()=>{try{await contentTest.capturePublicationContent({...request,approvedMedia:new Set([hidden])});return null}catch(error){return {stage:error.drawing?.stage,path:error.path,target:error.target}}};
      const denied=await captureDenied();
      const readsBefore=reads.slice();
      const missing=await contentTest.inspectPublicationContent({...request,mediaAllowed:file=>file.path!==asset});
      const approvedMedia=new Set([asset]);
      const vector=await contentTest.capturePublicationContent({...request,approvedMedia,approvedDrawingBacks:new Set([drawing]),onProgress:(done,total)=>progress.push([done,total])});
      const bitmap=await contentTest.capturePublicationContent({...request,approvedMedia,approvedDrawingBacks:new Set([drawing]),drawingFormat:'png'});
      const vectorAssets=vector.assets.map(file=>({path:file.path,source:file.sourcePath,text:new TextDecoder().decode(file.bytes)}));
      return {asset,drawing,marker,home,formatCalls,cleaned,readsBefore,reads,preview,denied,progress,missing:missing.warnings.find(row=>row.blocking),
        vectorAssets,vectorNote:vector.notes.get(a).html,homeNote:vector.notes.get(b).html,bitmap:bitmap.notes.get(a).html,bitmapAssets:bitmap.assets.map(file=>file.path)};
    })()`);
    assert.deepEqual(result.preview.assets.map(({path, retainsMetadata, requiredBy}) => ({path, retainsMetadata, requiredBy})),
      [{path: result.asset, retainsMetadata: false, requiredBy: [result.drawing]}]);
    assert.deepEqual(result.preview.warnings, []);
    assert.deepEqual(result.readsBefore, []);
    assert.deepEqual(result.denied, {stage: "dependency-approval", path: result.drawing, target: result.asset});
    assert.deepEqual(result.missing, {code: "drawing-unsupported", source: result.drawing, target: result.asset, blocking: true,
      drawing: {phase: "review", stage: "dependency-unavailable"}});
    assert.deepEqual(result.formatCalls, ["svg", "png"]);
    assert.deepEqual(result.cleaned, ["loader", "api", "loader", "api"]);
    assert.equal(result.reads.length, 2);
    assert(result.reads.every(path => path === result.asset));
    assert.deepEqual(result.progress, [[0,2],[1,2],[2,2]]);
    assert.deepEqual(result.preview.drawingBacks, [result.drawing]);
    assert(result.vectorNote.indexOf("<figure") < result.vectorNote.indexOf("Authored description"));
    assert.match(result.vectorNote, /Authored description/);
    assert.match(result.vectorNote, /Trailing authored text/);
    assert.doesNotMatch(result.vectorNote, /Excalidraw Data|data:|7e03a6cf/);
    assert.match(result.homeNote, /<img[^>]+src="\.\/assets\/[a-f0-9]{64}\.svg"/);
    const image = result.vectorAssets.find(file => file.source === result.asset);
    assert.match(image.text, /<circle/);
    assert.doesNotMatch(image.text, /<script|<metadata|onload|href=|PRIVATE_SVG_SENTINEL/);
    const drawing = result.vectorAssets.find(file => file.source === result.drawing);
    assert.match(drawing.text, /<image href="\.\/[a-f0-9]{64}\.svg"/);
    assert.match(result.vectorNote, /<image href="\.\/assets\/[a-f0-9]{64}\.svg"/);
    assert.match(result.bitmap, /<img src="\.\/assets\/[a-f0-9]{64}\.png"/);
    assert(result.bitmapAssets.some(path => path.endsWith(".png")));
  } finally { await host.cleanup(); }
});

test("drawing references call the isolated companion with exact templates, thumbnail intent and raster scale", async () => {
  const host = await fixture();
  try {
    const report = await host.evaluate(String.raw`(async()=>{
      const {publicationDrawingEmbedAlias,publicationDrawingReference,renderPublicationDrawing,reviewPublicationDrawing,savedDrawingProseRanges,savedDrawingTextRanges}=contentTest;
      const file={path:'Public/Drawing.md',extension:'md',stat:{size:10,mtime:1}}, notes=new Map([[file.path,'00000000-0000-4000-8000-000000000003']]);
      const frontmatter={'excalidraw-export-transparent':false,'excalidraw-export-dark':true,'excalidraw-export-svgpadding':8,'excalidraw-thumbnail':'Feature Frame'};
      const geometry={x:0,y:0,width:90,height:60};
      const elements=[{...geometry,id:'element1',type:'rectangle'},
        {...geometry,id:'frame123',type:'frame',name:'Feature Frame'},
        {...geometry,id:'text1234',type:'text',fontFamily:1,rawText:'# Stale title'},
        {...geometry,id:'deleted1',type:'frame',name:'Retired',isDeleted:true}];
      const source='First public paragraph.\r\n\r\n%%\r\n# Excalidraw Data\r\n\r\n## Text Elements\r\n%% hidden ^fake0001\r\n secret %%# Updated title ^text1234\r\n\r\n[[PRIVATE_SHAPE_LINK]] ^element1\r\n\r\n## Drawing\r\n\x60\x60\x60json\r\n'+JSON.stringify({elements,files:{}})+'\r\n\x60\x60\x60\r\n%%\r\nLast public paragraph.';
      const app={workspace:{iterateAllLeaves(){}},vault:{getFileByPath:()=>null},metadataCache:{getFirstLinkpathDest:path=>path===file.path?file:null,getFileCache:()=>({frontmatter})}};
      const calls=[], parsed=[], previous=()=>'/previous';
      let ignoreThumbnail=false;
      const registry={verifyMinimumPluginVersion:()=>true,decompressFromBase64:()=>'',onUpdateElementLinkForExportHook:previous,getAPI:()=>( {
        destroy(){},decompressFromBase64:()=>'',
        getEmbeddedFilesLoader(isDark){if(isDark!==true)throw Error('Expected drawing theme');return {terminate:false,async loadSceneFiles(){throw Error('Foreign loader ran')}}},
        async getSceneFromFile(target){if(target!==file)throw Error('An unrelated scene was requested');parsed.push(target.path);return {elements:elements.filter(e=>!e.isDeleted).map(e=>e.id==='text1234'?{...e,rawText:'## Updated title'}:e)}},
        async createSVG(path,fonts,settings,loader,theme,padding,rewrite,internal){
          await loader.loadSceneFiles({}); if(!fonts||!rewrite||!internal||settings.skipInliningFonts)throw Error('Unsafe SVG call');
          calls.push({format:'svg',path,theme,padding,...settings});
          const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'), crop=settings.drawingThumbnail&&!ignoreThumbnail||path.includes('#^clippedframe=');
          svg.setAttribute('viewBox','0 0 '+(crop?90+2*padding:450)+' '+(crop?60+2*padding:300));return svg;
        },
        async createPNG(path,scale,settings,loader,theme,padding){
          await loader.loadSceneFiles({});if(registry.onUpdateElementLinkForExportHook!==previous)throw Error('PNG changed SVG linkage');
          calls.push({format:'png',path,scale,theme,padding,...settings});
          const header=new DataView(new ArrayBuffer(24)), crop=settings.drawingThumbnail&&!ignoreThumbnail||path.includes('#^clippedframe=');
          header.setUint32(0,0x89504e47);header.setUint32(12,0x49484452);
          header.setUint32(16,(crop?90+2*padding:450)*scale);header.setUint32(20,(crop?60+2*padding:300)*scale);
          return new Blob([header.buffer],{type:'image/png'});
        }
      })};
      window.ExcalidrawAutomate=registry;
      const input={app,file,owner:window,source,notes,images:[],format:'svg',current:()=>undefined};
      await renderPublicationDrawing(input);
      await renderPublicationDrawing({...input,useThumbnail:true});
      await renderPublicationDrawing({...input,useThumbnail:true,fragment:'#%5Eas-image,padding=3'});
      await renderPublicationDrawing({...input,useThumbnail:true,fragment:'#^frame='});
      await renderPublicationDrawing({...input,useThumbnail:true,fragment:'#^area=element1,padding=.5'});
      await renderPublicationDrawing({...input,useThumbnail:true,fragment:'#group=Updated%20title'});
      await renderPublicationDrawing({...input,useThumbnail:true,fragment:'#^clippedframe=Feature Frame,padding=6',format:'png',pngScale:3});
      ignoreThumbnail=true;
      await renderPublicationDrawing({...input,useThumbnail:true,fragment:'#^as-image,padding=4'});
      await renderPublicationDrawing({...input,useThumbnail:true,fragment:'#^as-image,padding=2',format:'png',pngScale:2});
      const failures={};
      for(const fragment of ['#^group=unknown1','#^frame=Retired','#^as-image,padding=-10','#^clippedframe=Feature|Other','#^text1234']){
        const preflight=reviewPublicationDrawing(app,file,source,'svg',{fragment});
        try{await renderPublicationDrawing({...input,fragment})}catch(error){failures[fragment]=[preflight.diagnostic?.stage,error.diagnostic?.stage]}
      }
      const ranges=savedDrawingProseRanges(source).map(({start,end})=>source.slice(start,end));
      const textRanges=savedDrawingTextRanges(source).map(({id,start,end})=>[id,source.slice(start,end)]);
      return {calls,parsed,failures,ranges,textRanges,unchanged:registry.onUpdateElementLinkForExportHook===previous,
        text:publicationDrawingReference('#^text1234').kind,alias:publicationDrawingEmbedAlias('Caption|75%x320|author-class'),
        noCaption:publicationDrawingEmbedAlias('x240')};
    })()`);
    const paths = report.calls.map(({path}) => path);
    assert.deepEqual(paths, ["Public/Drawing.md", "Public/Drawing.md", "Public/Drawing.md#^as-image,padding=3", "Public/Drawing.md",
      "Public/Drawing.md#^area=element1,padding=.5", "Public/Drawing.md#^group=text1234", "Public/Drawing.md#^clippedframe=frame123,padding=6",
      "Public/Drawing.md#^as-image,padding=4", "Public/Drawing.md#^clippedframe=frame123,padding=4",
      "Public/Drawing.md#^as-image,padding=2", "Public/Drawing.md#^clippedframe=frame123,padding=2"]);
    assert.deepEqual(report.calls.map(({drawingThumbnail}) => drawingThumbnail), [false, true, true, false, false, false, false, true, false, true, false]);
    assert.deepEqual(report.calls.map(({padding}) => padding), [8, 8, 3, 8, 0.5, 8, 6, 4, 4, 2, 2]);
    assert(report.calls.every(({theme, withBackground, withTheme, isMask, skipInliningFonts}) => theme === "dark" && withBackground && withTheme && !isMask && !skipInliningFonts));
    assert.equal(report.calls[6].scale, 3);
    assert.deepEqual(report.calls[6].frameRendering, {enabled: true, name: false, outline: false, clip: true});
    assert.deepEqual(report.parsed, ["Public/Drawing.md"]);
    assert.deepEqual(Object.values(report.failures), Array(5).fill(["reference", "reference"]));
    assert.deepEqual(report.ranges, ["First public paragraph.\r\n", "Last public paragraph."]);
    assert.deepEqual(report.textRanges, [["text1234","# Updated title"]]);
    assert.equal(report.unchanged, true);
    assert.equal(report.text, "text");
    assert.deepEqual(report.alias, {label: "Caption", width: "75%", height: "320"});
    assert.deepEqual(report.noCaption, {label: "", height: "240"});
  } finally { await host.cleanup(); }
});


test("drawing-first notes need opt-in and honor authored self-embed placement", async () => {
  const host = await fixture();
  try {
    const result = await host.evaluate(String.raw`(async()=>{
      const id='00000000-0000-4000-8000-000000000001',path='Diagram.md',svgNamespace='http://www.w3.org/2000/svg';
      const authored='Before the drawing\n\n![[#^as-image|240]]\n\nAfter the drawing';
      const body=authored+'\n\n==\u26a0  Switch to EXCALIDRAW VIEW in the MORE OPTIONS menu of this document. \u26a0== Compatibility instructions\n\n'
        +'# Excalidraw Data\n%%\n## Drawing\n\x60\x60\x60json\n{"elements":[{"type":"rectangle"}],"files":{}}\n\x60\x60\x60\n%%\n';
      const file={path,basename:'Diagram',extension:'md',stat:{size:body.length,mtime:1}};
      const app={vault:{getFileByPath:target=>target===path?file:null,read:async()=>body},workspace:{iterateAllLeaves(){}},
        metadataCache:{getFileCache:()=>({frontmatter:{'excalidraw-plugin':'parsed'}}),getFirstLinkpathDest:target=>target===path?file:null}};
      window.ExcalidrawAutomate={verifyMinimumPluginVersion:()=>true,decompressFromBase64:()=>'',getAPI:()=>({
        destroy(){},decompressFromBase64:()=>'',getEmbeddedFilesLoader:()=>({terminate:false,loadSceneFiles:async()=>{}}),
        createSVG:async()=>{const svg=document.createElementNS(svgNamespace,'svg');svg.append(document.createElementNS(svgNamespace,'rect'));return svg}
      })};
      const request={app,ownerDocument:document,notes:new Map([[path,id]]),current:()=>true,approvedMedia:new Set()};
      const preview=await contentTest.inspectPublicationContent(request);
      const ordinary=await contentTest.capturePublicationContent(request);
      const approved=await contentTest.capturePublicationContent({...request,approvedDrawingBacks:new Set([path])});
      return {paths:preview.drawingBacks,ordinary:ordinary.notes.get(id).html,approved:approved.notes.get(id).html,
        resources:approved.assets.length,hasDrawingAsset:approved.drawingAssets.has(id)};
    })()`);
    assert.deepEqual(result.paths, ["Diagram.md"]);
    assert.match(result.ordinary, /^<figure/);
    assert.doesNotMatch(result.ordinary, /Before the drawing|After the drawing/);
    assert.match(result.approved, /Before the drawing[\s\S]*<figure[^>]+data-publication-width="240"[\s\S]*After the drawing/);
    assert.equal(result.approved.match(/<figure\b/g).length, 1);
    assert.doesNotMatch(result.approved, /Switch to EXCALIDRAW VIEW|Compatibility instructions|Excalidraw Data/);
    assert.equal(result.resources, 1);
    assert.equal(result.hasDrawingAsset, true);
  } finally { await host.cleanup(); }
});


test("drawing open and embed preferences are independent and Markdown fragments are reviewed before export", async () => {
  const host = await fixture();
  try {
    const result = await host.evaluate(String.raw`(async()=>{
      const prefix='00000000-0000-4000-8000-00000000000';
      const names=['Home','Open in Markdown','Embed as Markdown','Drawing by default'];
      const paths=names.map(name=>name+'.md');
      const files=new Map(), bodies=new Map(), metadata=new Map(), calls=[];
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" /></svg>';
      const imagePaths=['section-icon.svg','block-icon.svg','whole-icon.svg','private-icon.svg'];
      const home=paths[0];
      const put=(path,body,cache={})=>{
        bodies.set(path,body);
        files.set(path,{path,basename:path.slice(0,path.lastIndexOf('.')),extension:path.split('.').at(-1),stat:{size:body.length,mtime:1}});
        metadata.set(path,cache);
      };
      for (const path of imagePaths) put(path,svg);
      const drawingData='# Excalidraw Data\n## Text Elements\n\n%%\n## Drawing\n\x60\x60\x60json\n{"elements":[{"type":"rectangle"}],"files":{}}\n\x60\x60\x60\n%%\n';
      const selectedBlock='Explicit block text ![[block-icon.svg]] ^block-id';
      const fragments='## Back of the note section\n\nExplicit section text ![[section-icon.svg]]\n\n'
        +'## Block container\n\n'+selectedBlock+'\n\n## Private section\n\nExcluded source text ![[private-icon.svg]]';
      const defaultBody=drawingData+'\n'+fragments;
      const position=(start,end=start)=>({start:{offset:start},end:{offset:end}});
      put(paths[1],'Markdown-first body.\n\n![[#^as-image]]\n\n'+drawingData,{frontmatter:{'excalidraw-plugin':'parsed','excalidraw-open-md':true}});
      put(paths[2],'Text from a whole-note embed. ![[whole-icon.svg]]\n\n'+drawingData,{frontmatter:{'excalidraw-plugin':'parsed','excalidraw-embed-md':true}});
      put(paths[3],defaultBody,{
        frontmatter:{'excalidraw-plugin':'parsed','excalidraw-open-md':false,'excalidraw-embed-md':false},
        headings:[['Back of the note section',2],['Block container',2],['Private section',2]].map(([heading,level])=>({
          heading,level,position:position(defaultBody.indexOf('## '+heading)),
        })),
        blocks:{'block-id':{position:position(defaultBody.indexOf(selectedBlock),defaultBody.indexOf(selectedBlock)+selectedBlock.length)}},
      });
      put(home,['![[Open in Markdown]]','![[Embed as Markdown]]','![[Drawing by default#back-of-the-note-section]]','![[Drawing by default#^block-id]]'].join('\n\n'));
      window.ExcalidrawAutomate={verifyMinimumPluginVersion:()=>true,decompressFromBase64:()=>'',getAPI:()=>({
        destroy(){},decompressFromBase64:()=>'',getEmbeddedFilesLoader:()=>({terminate:false,loadSceneFiles:async()=>{}}),
        createSVG:async path=>{
          calls.push(path);
          const result=document.createElementNS('http://www.w3.org/2000/svg','svg');
          result.append(document.createElementNS(result.namespaceURI,'rect'));
          return result;
        }
      })};
      const app={vault:{getFileByPath:path=>files.get(path)??null,read:async file=>bodies.get(file.path),
        readBinary:async file=>new TextEncoder().encode(bodies.get(file.path)).buffer},workspace:{iterateAllLeaves(){}},
        metadataCache:{getFileCache:file=>metadata.get(file.path),getFirstLinkpathDest:path=>files.get(path)??files.get(path+'.md')??null}};
      const notes=new Map(paths.map((path,i)=>[path,prefix+(i+1)]));
      const request={app,notes,ownerDocument:document,current:()=>true,approvedMedia:new Set(imagePaths)};
      const preview=await contentTest.inspectPublicationContent(request);
      const captured=await contentTest.capturePublicationContent(request);
      return {reviewed:preview.assets.map(asset=>asset.path),backs:preview.drawingBacks,calls,
        html:[...captured.notes.values()].map(note=>note.html)};
    })()`);
    assert.deepEqual(result.reviewed, ["block-icon.svg", "section-icon.svg", "whole-icon.svg"]);
    assert.deepEqual(result.backs, ["Drawing by default.md", "Embed as Markdown.md"]);
    assert.match(result.html[0], /Text from a whole-note embed/);
    assert.match(result.html[0], /Explicit section text/);
    assert.match(result.html[0], /Explicit block text/);
    assert.equal(result.html[0].match(/<figure\b/g).length, 1);
    assert.equal(result.html[0].match(/<img\b/g).length, 3);
    assert.doesNotMatch(result.html[0], /Markdown-first body|Excluded source text/);
    assert.match(result.html[1], /Markdown-first body[\s\S]*<figure/);
    assert.equal(result.html[1].match(/<figure\b/g).length, 1);
    assert.match(result.html[2], /^<figure/);
    assert.doesNotMatch(result.html[2], /Text from a whole-note embed/);
    assert.match(result.html[3], /^<figure/);
    assert.doesNotMatch(result.html[3], /Explicit section text|Explicit block text|Excluded source text/);
    assert(result.calls.includes("Open in Markdown.md#^as-image"));
  } finally { await host.cleanup(); }
});
