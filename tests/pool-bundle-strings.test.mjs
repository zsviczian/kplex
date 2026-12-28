/** Test the production string pooling pass against executable CommonJS fixtures. */
import assert from "node:assert/strict";
import test from "node:test";
import {runInNewContext} from "node:vm";
import {poolBundleStrings} from "../scripts/pool-bundle-strings.mjs";

const repeated = '"a shared label with non-ASCII text: déjà vu"';
const identity = "3.2.1";

/** Evaluates only the fixture under test and returns its serialized result across the VM boundary. */
function execute(source, additionalGlobals = {}) {
  const module = {exports: null};
  runInNewContext(source, {...additionalGlobals, module});
  return JSON.stringify(module.exports);
}

test("pools profitable literals while preserving UTF-8 bytes and inserting token boundaries", () => {
  const source = `#!/usr/bin/env node
/*! preserve this notice */
"";"use strict";
const $aa="reserved";let seen;
function choose(value){switch(value){case${repeated}:return${repeated};}}
try{throw${repeated}}catch(e){seen=e}
module.exports=[(function(){return this})(),$aa,seen,choose(${repeated}),
  ${repeated}in{[${repeated}]:true},${Array(9).fill(repeated).join(",")}];`;
  const pooled = poolBundleStrings(source, identity);

  assert(Buffer.byteLength(pooled) < Buffer.byteLength(source));
  assert.equal(execute(pooled), execute(source));
  assert.equal(poolBundleStrings(source, identity), pooled);
  assert(pooled.startsWith('#!/usr/bin/env node\n/*! preserve this notice */\n"";"use strict";'));
  assert.match(pooled, /const \$ab="a shared label/);
  assert.match(pooled, /case \$ab:return \$ab/);
  assert.match(pooled, /\$ab in/);
});

test("retains literals used with keys, deletion and code that scanner rules inspect", () => {
  const source = `
const keep={${repeated}:true};
const element=document.createElement(${repeated});
const imported=require(${repeated});
module.exports=[keep[${repeated}], delete ${repeated},element,imported,${Array(9).fill(repeated).join(",")}];`;
  const sandbox = {document: {createElement: value => value}, require: value => value};
  const pooled = poolBundleStrings(source, identity);

  assert(Buffer.byteLength(pooled) < Buffer.byteLength(source));
  assert.equal(execute(pooled, sandbox), execute(source, sandbox));
  for (const fragment of [
    `{${repeated}:true}`, `keep[${repeated}]`, `delete ${repeated}`,
    `document.createElement(${repeated})`, `require(${repeated})`,
  ]) assert(pooled.includes(fragment), fragment);
});

test("preserves the source of functions serialized for isolated workers", () => {
  const source = `
function parse(content){return [content,${Array(9).fill(repeated).join(",")}];}
const parseArrow=(content)=>[content,${Array(9).fill(repeated).join(",")}];
module.exports=[parse.toString(),parseArrow["toString"](),${Array(9).fill(repeated).join(",")}];`;
  const pooled = poolBundleStrings(source, identity);
  const result = JSON.parse(execute(pooled));

  assert(Buffer.byteLength(pooled) < Buffer.byteLength(source));
  assert.equal(execute(pooled), execute(source));
  for (const serialized of result.slice(0, 2)) {
    assert.equal(runInNewContext(`(${serialized})("note")`).join(","), ["note", ...result.slice(2)].join(","));
  }
});

test("keeps local and release identities and preserves code with dynamic scopes", () => {
  const localIdentity = identity + "+abcd.local.20261227";
  const source = buildId => `module.exports=[${Array(18).fill(JSON.stringify("build identity " + buildId)).join(",")},
    ${Array(9).fill(repeated).join(",")}];`;
  const production = poolBundleStrings(source(identity), identity);
  const local = poolBundleStrings(source(localIdentity), localIdentity);
  assert(production.includes(source(identity).split(",")[0]));
  assert.equal(local.replaceAll(localIdentity, identity), production);

  for (const code of [`eval("1");${source(identity)}`, `with({}){${source(identity)}}`]) {
    assert.equal(poolBundleStrings(code, identity), code);
  }
  assert.equal(poolBundleStrings('module.exports="short";', identity), 'module.exports="short";');
  assert.throws(() => poolBundleStrings("module.exports=[", identity), SyntaxError);
});
