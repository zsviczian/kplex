/** Observable publication scope, two-phase consent, native authority and recovery contracts. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import test from 'node:test';
import {build} from 'esbuild';

const yaml = createRequire(import.meta.url)('js-yaml');
const obsidian = `
export const Platform = {isMobile: false};
export class FileView {};
export class TextFileView extends FileView {};
export class WorkspaceLeaf {};
export class WorkspaceSplit {};
export const parseLinktext = text => ({path:text,subpath:''});
export const getAllTags = cache => cache.tags ?? [];
export const getFrontMatterInfo = text => {
  const match = /^---\\r?\\n([\\s\\S]*?)\\r?\\n---(?:\\r?\\n|$)/.exec(text);
  return match ? {exists:true, frontmatter:match[1], contentStart:match[0].length}
    : {exists:false, frontmatter:'', contentStart:0};
};`;
const entry=await build({stdin:{contents:`
  export {parsePublishProfile, publicationCanvasPaths, publishUuid} from './src/application/publish/selection';
  export {createPublishSelection} from './src/adapters/obsidian/publishSelection';
  export {inspectPublicationCanvases} from './src/adapters/obsidian/publishCanvases';
  export {TextFileView, getFrontMatterInfo} from 'obsidian';`, resolveDir:process.cwd()},
  bundle:true,write:false,format:'esm',platform:'node',plugins:[{name:'native-boundary',setup(plugin){
    plugin.onResolve({filter:/^obsidian$/},()=>({path:'obsidian',namespace:'native-boundary'}));
    plugin.onLoad({filter:/^obsidian$/,namespace:'native-boundary'},()=>({contents:obsidian}));
  }}]});
const {parsePublishProfile, publicationCanvasPaths, createPublishSelection, inspectPublicationCanvases, publishUuid, TextFileView, getFrontMatterInfo} = await import(
  'data:text/javascript;base64,'+Buffer.from(entry.outputFiles[0].text).toString('base64'));
globalThis.window = {setTimeout, clearTimeout, crypto: globalThis.crypto};

const aId = '4e1e4d15-cb4a-4ab5-8f3f-ce8ec1c15e51';
const bId = '4e1e4d15-cb4a-4ab5-8f3f-ce8ec1c15e52';
const profile = overrides => parsePublishProfile({version:1, id:'7f43fd0f-8185-43b4-9d65-13045e981c7c', title:'Test',
  entryPath:'Public/Home.md', include:[{kind:'folder',path:'Public',recursive:true}], ...overrides});

test('existing profiles leave web link nodes off and a saved opt-in survives parsing', () => {
  assert.equal(profile().includeWebLinks, false);
  assert.equal(parsePublishProfile(profile({includeWebLinks:true})).includeWebLinks, true);
  assert.throws(() => profile({includeWebLinks:'yes'}), /invalid-publish-profile/);
});

test('publication profiles retain only explicitly chosen exact canvas paths', () => {
  assert.equal(profile().canvasPaths, undefined);
  assert.deepEqual(parsePublishProfile(profile({canvasPaths:['Maps/One.canvas','Maps/One.canvas','Maps/Two.CANVAS']})).canvasPaths,
    ['Maps/One.canvas','Maps/Two.CANVAS']);
  for (const canvasPaths of [['Maps/../One.canvas'],['Maps/One.md'],['Maps\\One.canvas'],Array.from({length:33}, (_, i)=>`${i}.canvas`)])
    assert.throws(() => profile({canvasPaths}), /invalid-publish-profile/);
});

test('a Canvas entry implicitly includes that canvas without changing explicitly selected notes or canvases', () => {
  const entryPath = 'Maps/First.canvas';
  const options = profile({entryPath, canvasPaths:['Maps/Second.canvas', entryPath]});
  assert.equal(parsePublishProfile(options).entryPath, entryPath);
  assert.deepEqual(publicationCanvasPaths(options), ['Maps/Second.canvas', entryPath]);
  assert.deepEqual(publicationCanvasPaths(profile({entryPath})), [entryPath]);
  assert.throws(() => profile({entryPath:'Maps/../First.canvas'}), /invalid-publish-profile/);
});

/** Use real JSON Canvas records while modeling only native file handles and exact reads. */
function canvasFixture() {
  const fileCard = (id, file, x = 0, kplex) => ({id,type:'file',file,x,y:5,width:400,height:300,kplex});
  const edge = (id, fromNode, toNode, label, kplex) => ({id,fromNode,toNode,label,kplex,toEnd:'arrow'});
  const id = '68b47146-6360-4077-9e7a-76786a0d798b';
  const root = {
    nodes:[fileCard('note-private-id','Public/Home.md',10), {...fileCard('link-private-id','',420),type:'link',url:'https://EXAMPLE.com/'},
      fileCard('omitted','Private/Hidden.md'), fileCard('duplicate-note','Public/Home.md'),
      {...fileCard('raw-text',''),type:'text',kplex:{folded:true},
        text:'## Canvas commentary\n\n%%Private comment%%\n\n![[Hidden image.png]]\n\n**Shared text**\n\n![Tiny Desk Concert|100](https://youtu.be/5-UCY71UzSM)\n\n![Private media](https://example.com/hidden.png)'}],
    edges:[edge('manual-edge','note-private-id','link-private-id','Public local connection'),
      edge('projected-edge','note-private-id','link-private-id','Private old label',{kind:'projected',from:'note-private-id',to:'link-private-id',role:'child'}),
      edge('stale-edge','note-private-id','link-private-id','Private stale label',{kind:'projected',from:'note-private-id',to:'link-private-id',role:'right'}),
      edge('suppressed-edge','note-private-id','link-private-id','Private suppressed label',{kind:'projected',from:'note-private-id',to:'link-private-id',role:'child'}),
      edge('omitted-edge','note-private-id','omitted','Sensitive boundary'),
      {...edge('text-edge','raw-text','note-private-id','Comment'),fromSide:'bottom',toSide:'right'}],
    kplex:{view:'elastic',version:1,id,scale:2,attention:'link-private-id',suppressedEdges:['suppressed-edge'],
      hiddenCards:[fileCard('folded','Public/Folded.md',920,{parent:'note-private-id'})],
      hiddenEdges:[edge('hidden-edge','note-private-id','link-private-id','Private hidden label')]},
    vendor:{secret:'Private extension state'},
  };
  const rows = new Map(), reads = [];
  /** Expose exact physical files, keeping raw bytes independently changeable like native storage. */
  function add(path,value) {
    const bytes=JSON.stringify(value), name=path.split('/').at(-1);
    rows.set(path,{file:{path,basename:name.slice(0,-7),extension:'canvas',stat:{mtime:1,size:Buffer.byteLength(bytes)}},bytes});
  }
  const app = {vault:{getFileByPath:path=>rows.get(path)?.file,async read(file){reads.push(file.path);return rows.get(file.path).bytes;}}};
  const thirdId = '4e1e4d15-cb4a-4ab5-8f3f-ce8ec1c15e53';
  const scope = {publicationId:profile().id,notes:new Map([['Public/Home.md',aId],['Public/Folded.md',thirdId]]),web:new Map([['https://example.com',bId]]),
    relations:[{source:aId,target:bId,role:'child',definition:'Approved relation'}]};
  const controller = new AbortController();
  const work = {signal:controller.signal,current:()=>true};
  /** Compare publication bytes using an independent implementation of SHA-256. */
  const digest = async bytes=>createHash('sha256').update(bytes).digest('hex');
  return {id, root, add, rows, reads, controller, work, scope,
    inspect:(paths, override=scope)=>inspectPublicationCanvases(app,paths,override,work,digest)};
}

test('canvas capture includes only approved visible cards and their eligible saved connections', async () => {
  const fixture = canvasFixture(), path = 'Private folder/Approved canvas.canvas';
  fixture.add(path,fixture.root);
  fixture.add('Never selected.canvas',fixture.root);
  const review = await fixture.inspect([path]);
  assert.equal(review.textCardCount, 1);
  assert.deepEqual(fixture.reads,[path]);
  assert.deepEqual(review.findings,[{path,included:2,omitted:4}]);
  assert.deepEqual(review.canvases,[{id:fixture.id,title:'Approved canvas',entry:'card-2',cards:[
    {id:'card-1',node:aId,x:105,y:77.5},{id:'card-2',node:bId,x:310,y:77.5},
  ],edges:[{id:'edge-1',from:'card-1',to:'card-2',label:'Public local connection',toEnd:'arrow'},
    {id:'edge-2',from:'card-1',to:'card-2',label:'Approved relation',role:'child',crossLink:true,toEnd:'arrow'}]}]);
  assert.equal(await review.verify(fixture.work),true);
  const file = fixture.rows.get(path);
  file.bytes=file.bytes.replace('Public local connection','Edited local connection');
  assert.equal(review.isCurrent(),true,'The fixture did not deliver a file notification or change the native stamp');
  assert.equal(await review.verify(fixture.work),false,'The output boundary still detects different saved bytes');
});

test('canvas review reports duplicates and unsupported input and rejects retired native files', async () => {
  const fixture = canvasFixture(), a='First.canvas', b='Duplicate.canvas', c='Native.canvas', d='Missing.canvas';
  fixture.add(a,fixture.root);
  fixture.add(b,fixture.root);
  fixture.add(c,{nodes:[]});
  const review = await fixture.inspect([a,b,c,d]);
  assert.deepEqual(review.findings,[{path:a,included:2,omitted:4},{path:b,issue:'duplicate'},
    {path:c,issue:'empty'},{path:d,issue:'unavailable'}]);
  assert.equal(review.canvases.length,1);
  fixture.add(a,fixture.root);
  assert.equal(review.isCurrent(),false);
  const empty = await fixture.inspect([a],{notes:new Map(),web:new Map(),relations:[]});
  assert.deepEqual(empty.findings,[{path:a,included:0,omitted:6}]);
  fixture.controller.abort();
  assert.equal(await fixture.inspect([a]),null);
});

test('a standard native Canvas with no K-Plex metadata can be used as the publication entry', async () => {
  const fixture = canvasFixture(), path = 'Native.canvas';
  fixture.add(path, {nodes:[fixture.root.nodes[0]], edges:[]});
  const first = await fixture.inspect([path]);
  const repeat = await fixture.inspect([path]);
  assert.equal(first.canvases[0].cards[0].node, aId);
  assert.equal(first.idsByPath.get(path), repeat.idsByPath.get(path));
  assert.doesNotMatch(JSON.stringify(first.canvases), /Native\.canvas|note-private-id/);
});

test('only opt-in includes approved canvas prose and visible incident connectors', async () => {
  const fixture = canvasFixture(), path = 'Selected.canvas';
  fixture.add(path, fixture.root);
  const review = await fixture.inspect([path], {...fixture.scope, includeTextCards:true});
  const canvas = review.canvases[0], text = canvas.cards.find(card => card.html !== undefined);
  assert.match(text.html, /<h2>Canvas commentary<\/h2>/);
  assert.match(text.html, /<strong>Shared text<\/strong>/);
  assert.match(text.html, /<a href="https:\/\/www\.youtube\.com\/embed\/5-UCY71UzSM\?playsinline=1">Tiny Desk Concert<\/a>/);
  assert.doesNotMatch(JSON.stringify(canvas), /Private comment|Hidden image|raw-text|hidden\.png|\|100/);
  assert.equal(text.width, 400);
  assert.equal(text.height, 300);
  assert.deepEqual(text.fold, {height:40,folded:true});
  assert.equal(text.node, undefined);
  const connector = canvas.edges.find(edge => edge.from === text.id && edge.label === 'Comment');
  assert.deepEqual([connector?.fromSide,connector?.toSide], ['bottom','right']);
});

/** Event leases model Obsidian object identity, independent native edit and metadata convergence. */
function events() {
  const refs = new Set();
  return {
    on(name, fn) { const ref={name,fn}; refs.add(ref); return ref; },
    offref(ref) { refs.delete(ref); },
    emit(name, ...args) { for (const ref of [...refs]) if (ref.name===name) ref.fn(...args); },
    count() { return refs.size; },
  };
}

/** Model storage as separate from the metadata and buffers that users can concurrently replace. */
function fixture(initial, options = {}) {
  const vaultEvents=events(), metadataEvents=events(), files=new Map(), leaves=[], writes=[], reads=[];
  const f={files, leaves, writes, reads, metadataClean:true, beforeWrite:null, afterWrite:null, noConvergence:false};
  let created=0, activeWrites=0;
  const folders=new Set(['/']);
  /** Preserve bodies verbatim when the simulated native writer updates approved metadata. */
  const content = (frontmatter, body) => Object.keys(frontmatter).length ? `---\n${yaml.dump(frontmatter)}---\n${body}` : body;
  const rowFor = (path, frontmatter={}, tags=[], body='Body stays verbatim.\n\n') => {
    const segments=path.split('/'), name=segments.pop(), text=content(frontmatter, body);
    for (let length=1;length<=segments.length;length++) folders.add(segments.slice(0,length).join('/'));
    const file={name,basename:name.slice(0,-3),extension:'md',path,stat:{ctime:1,mtime:1,size:Buffer.byteLength(text)}};
    const row={file, text, cache:{frontmatter:structuredClone(frontmatter),tags:[...tags]}};
    files.set(path,row);
    return row;
  };
  for (const [path, ...rest] of initial) rowFor(path,...rest);
  const app={
    vault:{...vaultEvents,
      getMarkdownFiles:()=>[...files.values()].map(row=>row.file),
      getFileByPath:path=>files.get(path)?.file??null,
      getFolderByPath:path=>folders.has(path)?{path}:null,
      async read(file){reads.push(file.path);return files.get(file.path).text;},
      async cachedRead(file){return files.get(file.path).text;},
    },
    metadataCache:{...metadataEvents,
      isCacheClean:()=>f.metadataClean,
      getFileCache(file){const row=files.get(file.path); return row?.file===file?row.cache:null;},
    },
    workspace:{iterateAllLeaves(fn){for (const leaf of leaves) fn(leaf);}},
    fileManager:{
      async processFrontMatter(file, mutate){
        assert.equal(++activeWrites,1,'writes overlap');
        try {
          const row=files.get(file.path);
          await f.beforeWrite?.(file);
          const info=getFrontMatterInfo(row.text), before=info.exists?yaml.load(info.frontmatter):{};
          mutate(before);
          row.text=content(before, row.text.slice(info.contentStart));
          file.stat.mtime++;file.stat.size=Buffer.byteLength(row.text);
          writes.push(file.path);
          vaultEvents.emit('modify',file);
          if (!f.noConvergence) {
            row.cache={...row.cache,frontmatter:before};
            metadataEvents.emit('changed',file,row.text,row.cache);
          }
          await f.afterWrite?.(file);
        } finally {activeWrites--;}
      },
    },
  };
  Object.assign(f,{
    selection:createPublishSelection(app,{createId:()=>[aId,bId][created++],yield:async()=>{}, ...options}),
    replace(path){return rowFor(path).file;},
    add(path,frontmatter){const row=rowFor(path,frontmatter);vaultEvents.emit('create',row.file);},
    canvasEvent(name,path,oldPath){vaultEvents.emit(name,{path,extension:'canvas'},oldPath);},
    listeners:()=>vaultEvents.count()+metadataEvents.count(),
    stored:path=>{const info=getFrontMatterInfo(files.get(path).text);return info.exists?yaml.load(info.frontmatter):{};},
  });
  return f;
}

test('only exact selected canvas edits and renames retire the publication review', async () => {
  const f=fixture([['Public/Home.md',{'kplex-id':aId}]]);
  try {
    const p=profile({canvasPaths:['Chosen.canvas']});
    let review=await f.selection.preview(p);
    const scope=f.selection.capture(review.reviewId);
    assert(scope);
    f.canvasEvent('modify','Unrelated.canvas');
    assert.equal(scope.isCurrent(),true);
    f.canvasEvent('rename','Moved.canvas','Chosen.canvas');
    assert.equal(scope.isCurrent(),false);
    review=await f.selection.preview(p);
    const renewed=f.selection.capture(review.reviewId);
    assert(renewed);
    f.canvasEvent('modify','Chosen.canvas');
    assert.equal(renewed.isCurrent(),false);
  } finally {f.selection.dispose();}
});

test('profiles validate their version and exact local paths, reserving native bookkeeping keys', () => {
  assert.equal(profile({}).uuidProperty,'kplex-id');
  assert.equal(profile({}).drawingFormat,'svg');
  assert.equal(profile({drawingFormat:'png'}).drawingFormat,'png');
  assert.equal(profile({drawingFormat:'png'}).drawingPngScale,1);
  assert.equal(profile({drawingFormat:'png',drawingPngScale:2}).drawingPngScale,2);
  assert.equal(profile({drawingFormat:'svg',drawingPngScale:3}).drawingPngScale,3);
  for(const invalid of [null,'2',0,1.5,4]) assert.throws(()=>profile({drawingFormat:'png',drawingPngScale:invalid}),/invalid-publish-profile/);
  assert.throws(()=>profile({drawingFormat:'pdf'}),/invalid-publish-profile/);
  assert.equal(profile({includePaths:['Public/Home.md','Public/Home.md']}).includePaths.length,1);
  assert.throws(()=>profile({version:2}),/invalid-publish-profile/);
  assert.throws(()=>profile({entryPath:'Public/../Home.md'}),/invalid-publish-profile/);
  assert.throws(()=>profile({uuidProperty:'Position'}),/invalid-publish-profile/);
  assert.throws(()=>profile({exclude:[{kind:'folder',path:'Public'}]}),/invalid-publish-rule/);
  assert.equal(publishUuid(aId.toUpperCase()),aId);
});

test('review reports real metadata and rule checks and releases the scope if filtering is cancelled', async () => {
  const rows = [['Public/Home.md', {'kplex-id': aId}], ...Array.from({length: 259}, (_, i) => [`Other/${i}.md`])];
  const f = fixture(rows);
  try {
    const p = profile({includePaths: ['Public/Home.md']});
    const progress = [];
    const review = await f.selection.preview(p, () => true, (...counts) => progress.push(counts));
    assert.deepEqual(progress, [
      ['metadata', 0, 260], ['metadata', 128, 260], ['metadata', 256, 260],
      ['filter', 0, 260], ['filter', 128, 260], ['filter', 256, 260],
    ]);
    assert.deepEqual(review.selectedPaths, ['Public/Home.md']);
    assert.ok(f.selection.capture(review.reviewId));
    let current = true;
    const cancelled = await f.selection.preview(p, () => current, (phase, done) => {
      if (phase === 'filter' && done === 128) current = false;
    });
    assert.equal(cancelled.reviewId, null);
    assert.deepEqual(cancelled.issues, [{code: 'stale'}]);
    assert.equal(f.listeners(), 0);
  } finally {f.selection.dispose();}
});

test('selection uses exact paths, explicit recursion, canonical nested tags and excludes before inclusion',async()=>{
  const f=fixture([['Public/Home.md'],['Elsewhere/Home.md'],['Public/sub/One.md'],['Public/sub/Secret.md',{},['#Open/Child']],
    ['Other/Public.md',{},['#OPEN/Child']],['Private.md',{},['#Private']]]);
  try{
    const p=profile({include:[{kind:'folder',path:'Public',recursive:false},{kind:'tag',tag:'#open'}],
      includePaths:['Public/sub/Secret.md'],exclude:[{kind:'folder',path:'Public/sub',recursive:true}]});
    const result=await f.selection.preview(p);
    assert.deepEqual(result.selectedPaths,['Other/Public.md','Public/Home.md']);
    assert.equal(result.changes.length,2);assert.ok(result.reviewId);
    assert.deepEqual(f.reads,[]);assert.deepEqual(f.writes,[]);
    assert.equal(f.selection.capture(result.reviewId),null,'proposed UUIDs cannot enter graph export');
  } finally{f.selection.dispose();}
  assert.equal(f.listeners(),0);
});

test('all vault notes covers the root and subfolders while property exclusions still win',async()=>{
  const f=fixture([['Public/Home.md',{Status:'Public','kplex-id':'4e1e4d15-cb4a-4ab5-8f3f-ce8ec1c15e53'}],['Loose.md',{Status:'Public'}],
    ['Nested/Level/Second.md',{Status:'Public'}],['Nested/Sensitive.md',{Status:'Private'}]]);
  try{
    const result=await f.selection.preview(profile({
      include:[{kind:'folder',path:'/',recursive:true}],
      exclude:[{kind:'predicate',expression:'note["Status"] == "Private"'}],
    }));
    assert.ok(result.reviewId, JSON.stringify(result.issues));
    assert.deepEqual(result.selectedPaths,['Loose.md','Nested/Level/Second.md','Public/Home.md']);
    assert.deepEqual(f.reads,[]);
    assert.deepEqual(f.writes,[]);
  }finally{f.selection.dispose();}
});

test('unsupported and unavailable exclusions and relocated exact rules block the review',async()=>{
  const f=fixture([['Public/Home.md',{rating:2,complex:{private:true}}],['Private.md']]);
  try{
    const accessible=await f.selection.preview(profile({exclude:[{kind:'predicate',expression:'note.rating > 4'}]}));
    assert.ok(accessible.reviewId);
    const broken=await f.selection.preview(profile({exclude:[{kind:'predicate',expression:'edge.role == "parent"'},
      {kind:'predicate',expression:'note.complex == "test"'},{kind:'note',path:'Private/Unmoved.md'},{kind:'folder',path:'Moved',recursive:true}]}));
    assert.equal(broken.reviewId,null);
    assert.deepEqual(new Set(broken.issues.map(issue=>issue.code)),new Set(['invalid-predicate','unavailable-predicate','missing-note','missing-folder']));
    assert.deepEqual(f.reads,[]);assert.equal(f.listeners(),0);
  }finally{f.selection.dispose();}
});

test('missing authoritative metadata blocks global duplicate detection without reading private bodies',async()=>{
  const f=fixture([['Public/Home.md',{'kplex-id':aId}],['Private.md',{'kplex-id':aId.toUpperCase()}]]);
  try{
    const duplicate=await f.selection.preview(profile({}));
    assert.equal(duplicate.reviewId,null);assert.deepEqual(duplicate.issues,[{code:'uuid-conflict',path:'Public/Home.md'}]);
    assert.deepEqual(duplicate.changes,[]);assert.equal(f.listeners(),0);
    f.files.get('Private.md').cache=null;
    const incomplete=await f.selection.preview(profile({}));
    assert.deepEqual(incomplete.issues,[{code:'metadata-unavailable',path:'Private.md'}]);
    assert.deepEqual(f.reads,[]);
    f.metadataClean=false;
    assert.deepEqual((await f.selection.preview(profile({}))).issues,[{code:'metadata-unavailable'}]);
  }finally{f.selection.dispose();}
});

test('consent is separate and single-use, updates one native field serially, and needs a fresh export review',async()=>{
  const f=fixture([['Public/Home.md',{'Kplex-Id':'incorrect',private:{keep:['nested']}}],['Public/Sub.md',{Name:'Keep'}],['Private.md']]);
  try{
    const p=profile({}), review=await f.selection.preview(p);
    assert.deepEqual(review.changes,[{path:'Public/Home.md',property:'Kplex-Id',before:'incorrect',after:aId},
      {path:'Public/Sub.md',property:'kplex-id',before:undefined,after:bId}]);
    assert.equal((await f.selection.applyIds(review.reviewId,false)).state,'blocked');
    assert.deepEqual(f.writes,[]);
    // The displayed values are a detached copy. Only the current accepted review authorizes writes.
    review.changes[0].after='rewrite-invalid';
    const outcome=await f.selection.applyIds(review.reviewId,true);
    assert.deepEqual(outcome,{state:'complete',receipts:[{path:'Public/Home.md',state:'saved'},{path:'Public/Sub.md',state:'saved'}],remaining:0});
    assert.deepEqual(f.reads,['Public/Home.md','Public/Sub.md']);
    assert.deepEqual(f.stored('Public/Home.md'),{'Kplex-Id':aId,private:{keep:['nested']}});
    assert.ok(f.files.get('Public/Home.md').text.endsWith('Body stays verbatim.\n\n'));
    assert.equal((await f.selection.applyIds(review.reviewId,true)).state,'stale');
    assert.equal(f.selection.capture(review.reviewId),null);
    const second=await f.selection.preview(p), captured=f.selection.capture(second.reviewId);
    assert.ok(captured?.isCurrent());
    assert.ok(captured.files.every(captured.fileIsCurrent));
    assert.deepEqual(captured.selection.identities,[{path:'Public/Home.md',id:aId},{path:'Public/Sub.md',id:bId}]);
    f.add('Copied Template.md',{'kplex-id':aId});
    assert.equal(captured.isCurrent(),false);
    assert.equal(f.selection.capture(second.reviewId),null);
  }finally{f.selection.dispose();}
  assert.equal(f.listeners(),0);
});

test('dirty, replaced or concurrently modified native sources cannot receive a reviewed write',async()=>{
  const p=profile({});
  for (const mode of ['dirty','drawing','replace','old-property','unrelated']){
    const f=fixture([['Public/Home.md']]);
    try {
      const review=await f.selection.preview(p), row=f.files.get('Public/Home.md');
      if (mode==='dirty') f.leaves.push({view:Object.assign(new TextFileView(),{file:row.file,getViewType:()=> 'markdown',getViewData:()=> 'Draft!'})});
      if (mode==='drawing') f.leaves.push({view:Object.assign(new TextFileView(),{file:row.file,getViewType:()=> 'excalidraw',getViewData:()=> row.text})});
      if (mode==='replace') f.replace('Public/Home.md');
      if (mode==='old-property') f.beforeWrite=()=>{row.text=`---\nkplex-id: ${bId}\n---\nNewer text.\n`;};
      if (mode==='unrelated') f.beforeWrite=()=>{f.add('Private Copy.md',{'kplex-id':aId});};
      const result=await f.selection.applyIds(review.reviewId,true);
      assert.equal(result.state,mode==='dirty'||mode==='drawing'?'blocked':'stale',mode);
      assert.deepEqual(f.writes,[],mode);assert.equal(f.listeners(),0,mode);
    }finally{f.selection.dispose();}
  }
});

test('partial cancellation and timeout distinguish durable writes from an unattempted tail',async()=>{
  const p=profile({});
  for (const mode of ['cancel','metadata']){
    const f=fixture([['Public/Home.md'],['Public/Sub.md']],{metadataSettleMs:15});
    try{
      const review=await f.selection.preview(p);
      let current=true;
      if (mode==='cancel') f.afterWrite=()=>{current=false;};
      else f.noConvergence=true;
      const outcome=await f.selection.applyIds(review.reviewId,true,()=>current);
      assert.deepEqual(outcome,{state:'partial',receipts:[{path:'Public/Home.md',state:mode==='cancel'?'saved':'saved-unverified'}],remaining:1});
      assert.deepEqual(f.stored('Public/Home.md'),{'kplex-id':aId});
      assert.deepEqual(f.stored('Public/Sub.md'),{});
      assert.equal(f.listeners(),0);
    }finally{f.selection.dispose();}
  }
});
