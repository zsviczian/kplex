/**
 * Validate the portable metadata grammar, its serialized worker and its cancellable fallback.
 * The isolated worker realm also measures string work without modifying host intrinsics.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath, pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temp = mkdtempSync(join(tmpdir(), "kplex-parser-core-"));
process.on("exit", () => rmSync(temp, { recursive: true, force: true }));
const bundledPath = join(temp, "metadata-parser.mjs");
const fieldNamePath = join(temp, "field-name.mjs");
const sourcePath = join(root, "src/core/parser/metadata.ts");
const fieldNameSourcePath = join(root, "src/core/contracts/fieldName.ts");
const compilerOptions = { target: ts.ScriptTarget.ES2021, module: ts.ModuleKind.ESNext, strict: true };
const fieldNameCompiled = ts.transpileModule(readFileSync(fieldNameSourcePath, "utf8"), {
  compilerOptions, fileName: fieldNameSourcePath, reportDiagnostics: true,
});
const fieldNameErrors = (fieldNameCompiled.diagnostics ?? []).filter((item) => item.category === ts.DiagnosticCategory.Error);
if (fieldNameErrors.length) throw new Error(fieldNameErrors.map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n")).join("\n"));
writeFileSync(fieldNamePath, fieldNameCompiled.outputText);
const compiled = ts.transpileModule(readFileSync(sourcePath, "utf8"), {
  compilerOptions, fileName: sourcePath, reportDiagnostics: true,
});
const compileErrors = (compiled.diagnostics ?? []).filter((item) => item.category === ts.DiagnosticCategory.Error);
if (compileErrors.length) throw new Error(compileErrors.map((item) => ts.flattenDiagnosticMessageText(item.messageText, "\n")).join("\n"));
writeFileSync(bundledPath, compiled.outputText.replace(/from ["']\.\.\/contracts\/fieldName["']/g, 'from "./field-name.mjs"'));
const parser = await import(pathToFileURL(bundledPath).href);
const oracle = JSON.parse(readFileSync(join(root, "tests/fixtures/parser-c12c-oracle.json"), "utf8"));

test('Markdown URL titles and image alt text survive optional quoted title attributes', async () => {
  const worker = vm.runInNewContext(`(${parser.parseBodyMetadataCore.toString()})`, Object.create(null));
  const cases = [
    ['He visto el video ![Por qué ser solo &quot;BUENA PERSONA&quot;](https://www.youtube.com/watch?v=hBYxZP38kRE "Teoría de Juegos")', 'https://www.youtube.com/watch?v=hBYxZP38kRE', 'Por qué ser solo &quot;BUENA PERSONA&quot;'],
    ['![Teoría de Juegos, Veritasium](https://www.youtube.com/watch?v=vBgrvVY1jGo "Veritasium, el dilema del prisionero")', 'https://www.youtube.com/watch?v=vBgrvVY1jGo', 'Teoría de Juegos, Veritasium'],
    ["[A source](https://example.com/path?x=1&t=20 'Optional title')", 'https://example.com/path?x=1&t=20', 'A source'],
    ['[A source](https://example.com/path "Title (with parentheses)")', 'https://example.com/path', 'A source'],
    ['![Pensamiento sistémico](https://youtu.be/jnBj07_-Jl0?is=ewiYfLfvCt44PQXM)', 'https://youtu.be/jnBj07_-Jl0?is=ewiYfLfvCt44PQXM', 'Pensamiento sistémico'],
    ['![](https://example.com/one "Fallback (with parentheses)")', 'https://example.com/one', 'Fallback (with parentheses)'],
    ["[  ](https://example.com/two 'Fallback title')", 'https://example.com/two', 'Fallback title'],
    [String.raw`![](https://example.com/three "Escaped \"title\"")`, 'https://example.com/three', 'Escaped "title"'],
  ];
  for (const [input, url, label] of cases) {
    const expected = [{url, label, line: 1}];
    assert.deepEqual(parser.parseBodyMetadataCore(input).urls, expected, input);
    assert.deepEqual((await parser.parseBodyMetadataCooperativeCore(input, noTimerRuntime(), 60000)).urls, expected, input);
    assert.deepEqual(JSON.parse(JSON.stringify(worker(input))).urls, expected, input);
  }
});

test('cooperative optional-title fallback retains cancellation during a long attribute scan',async()=>{
  await assert.rejects(parser.parseBodyMetadataCooperativeCore('![](https://example.com/long "'+'x'.repeat(200000)+'")',noTimerRuntime({shouldContinue:phase=>phase!=='markdown-url-title'})),/cancelled/);
});

function bodyInput(item) {
  if (typeof item.input === "string") return item.input;
  const spec = item.inputSpec;
  switch (spec.kind) {
    case "malformed-label-url": return `${spec.repeat.repeat(spec.count)}${spec.suffix}`;
    case "large-fenced-code": return [
      "Parent:: [[A]]",
      "```json",
      `{"blob":"${"x".repeat(spec.bytes)}","fake":"Friend:: [[Ignored]]"}`,
      "```",
      "Child:: [[B]]",
    ].join("\n");
    case "long-paragraph-url": return `${"x".repeat(spec.bytes)} ${spec.url}`;
    case "repeated-round-field": return `${"(".repeat(spec.count)}${spec.suffix}`;
    default: throw new Error(`Unknown parser oracle input spec: ${spec.kind}`);
  }
}

function noTimerRuntime(overrides = {}) {
  return {
    now: () => 0,
    yield: async () => {},
    shouldContinue: () => true,
    ...overrides,
  };
}


test("portable parser loads in a clean process without Obsidian or browser globals", () => {
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", `
    import assert from "node:assert/strict";
    const parser = await import(${JSON.stringify(pathToFileURL(bundledPath).href)});
    assert.equal(typeof globalThis.window, "undefined");
    assert.equal(typeof globalThis.document, "undefined");
    assert.equal(typeof globalThis.Worker, "undefined");
    assert.deepEqual(parser.parseBodyMetadataCore("Parent:: [[A]]\\r\\nhttps://example.com"), {
      inlineFields: { parent: ["[[A]]"] },
      inlineFieldOccurrences: [{ name: "Parent", normalizedName: "parent", value: "[[A]]", line: 1, start: 0, end: 14, syntax: "line" }],
      urls: [{ url: "https://example.com", line: 2 }],
    });
  `], { cwd: temp, encoding: "utf8" });
  assert.equal(result.status, 0, result.stdout + result.stderr);
});

test("portable synchronous grammar and property-reference iterator match the frozen accepted C12c oracle", () => {
  assert.match(oracle.provenance, /accepted C12c/);
  for (const item of oracle.bodyCases) {
    assert.deepEqual(parser.parseBodyMetadataCore(bodyInput(item)), item.expected, item.name);
  }
  for (const item of oracle.valueCases) {
    assert.deepEqual(parser.extractLinkReferencesFromValue(item.value), item.expected, item.name);
    assert.deepEqual([...parser.iterateLinkReferencesFromValue(item.value)], item.expected, `${item.name} streaming`);
  }
});

test("property Markdown labels retain the literal target grammar through nested and malformed delimiters", () => {
  const cases = ["[Readable](https://example.com/path)", "[ outer [inner](Target) [Next](Other)",
    "[empty]() [ valid ](target )", "[broken] [real](Target)", "[a](missing [b](end)",
    "[[Wiki]] [text\\]part](Target)", "[a](One) [b](One)", "[incomplete](target"];
  for (let seed = 1; seed < 100; seed++) {
    let value = "", state = seed;
    for (let index = 0; index < 150; index++) { state = (state * 1664525 + 1013904223) >>> 0; value += "[]() ab"[state % 7]; }
    cases.push(value);
  }
  for (const value of cases) {
    const expected = [...value.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)].map(match => ({
      rawTarget: match[1], label: match[0].slice(1, match[0].indexOf("](")).trim(),
    }));
    assert.deepEqual([...parser.iterateMarkdownLinkSteps(value)].filter(Boolean), expected, value);
  }
  assert.deepEqual([...parser.iterateMarkdownLinkSteps({ nested: [cases[0], false] })].filter(Boolean),
    [{ rawTarget: "https://example.com/path", label: "Readable" }]);
  const start = performance.now();
  assert.deepEqual([...parser.iterateMarkdownLinkSteps(`${"[a".repeat(500_000)} https://example.com/path`)].filter(Boolean), []);
  assert.deepEqual([...parser.iterateMarkdownLinkSteps(`${"[a](".repeat(250_000)} https://example.com/path`)].filter(Boolean), []);
  assert(performance.now() - start < 1_000, "Malformed property labels must not retry an unbounded suffix");
});

test("portable cooperative grammar matches frozen outputs across normal and pathological scans", async () => {
  for (const item of oracle.bodyCases) {
    let yields = 0;
    const actual = await parser.parseBodyMetadataCooperativeCore(bodyInput(item), noTimerRuntime({
      yield: async () => { yields += 1; },
    }), 60_000);
    assert.deepEqual(actual, item.expected, item.name);
    assert.equal(yields, 0, `${item.name} yielded before its fake clock budget expired`);
  }
});

test("cooperative runtime owns budget, awaited-yield cancellation, and dense-scan cancellation", async () => {
  let yieldCount = 0;
  await parser.parseBodyMetadataCooperativeCore(`${"[a".repeat(64 * 1024)} https://example.com/path`, noTimerRuntime({
    yield: async () => { yieldCount += 1; },
  }), 4);
  assert.equal(yieldCount, 0, "a clock that never reaches the deadline must not schedule a yield");

  let firstNow = true;
  yieldCount = 0;
  await parser.parseBodyMetadataCooperativeCore("Parent:: [[A]]\nChild:: [[B]]", noTimerRuntime({
    now: () => firstNow ? (firstNow = false, 0) : 4,
    yield: async () => { yieldCount += 1; },
  }), 4);
  assert.equal(yieldCount, 1, "reaching the budget at a cooperative boundary must yield exactly once for a fixed clock");

  firstNow = true;
  let yielded = false;
  await assert.rejects(
    parser.parseBodyMetadataCooperativeCore("Parent:: [[A]]\nChild:: [[B]]", noTimerRuntime({
      now: () => firstNow ? (firstNow = false, 0) : 4,
      yield: async () => { yielded = true; },
      shouldContinue: () => !yielded,
    }), 4),
    (error) => error instanceof Error && error.message === "K-Plex cooperative metadata parse cancelled",
  );
  assert.equal(yielded, true, "cancellation must be checked after the awaited host yield");

  let inlineChecks = 0;
  await assert.rejects(
    parser.parseBodyMetadataCooperativeCore(`${"(".repeat(512 * 1024)}x:: y)`, noTimerRuntime({
      shouldContinue: (phase) => phase !== "inline-field-scan" || ++inlineChecks < 3,
    }), 60_000),
    /K-Plex cooperative metadata parse cancelled/,
  );
  assert(inlineChecks >= 3, "dense inline scans must observe cancellation without waiting for the time budget");

  await assert.rejects(
    parser.parseBodyMetadataCooperativeCore("x", undefined, 4),
    /K-Plex cooperative metadata parse runtime is required/,
  );
});

/** Prose without candidate syntax must not allocate case-folded prefixes for each letter. */
test("worker case folding depends on the matched syntax, independent of prose length", () => {
  const worker = vm.runInNewContext(`
    const lower = String.prototype.toLowerCase;
    let calls = 0;
    /** Count case conversions only in the isolated worker. */
    String.prototype.toLowerCase = function () { calls++; return lower.call(this); };
    const parse = ${parser.parseBodyMetadataCore.toString()};
    /** Return the incremental conversion count for one real parser invocation. */
    (input) => { calls = 0; parse(input); return calls; }
  `, Object.create(null));
  for (const suffix of ["", " [Label](HtTPs://example.com)"]) {
    const prose = "How often do the hours change? ";
    assert.equal(worker(prose.repeat(4096) + suffix), worker(prose + suffix));
  }
});

/** Exercise URL boundaries and masked lines before a field with historical CRLF coordinates. */
test("sparse prose preserves exact URL boundaries, masked regions and field offsets", async () => {
  const lines = [
    "Ordinary prose <!--", "Parent:: hidden http://hidden", "-->",
    "`https://hidden` xhttp://word _OBSIdian://word ftp://other https://",
    "How often? ".repeat(2048) + " [Label](hTtPs://site/path?q=http://nested) ObSiDiAn://open?vault=A!",
    "HTTP://last.", "  Parent:: [[A]]",
  ];
  const start = lines.slice(0, -1).join("\n").length + 3;
  const expected = {
    inlineFields: { parent: ["[[A]]"] },
    inlineFieldOccurrences: [{ name: "Parent", normalizedName: "parent", value: "[[A]]", line: 7,
      start, end: start + 14, syntax: "line" }],
    urls: [{ url: "hTtPs://site/path?q=http://nested", label: "Label", line: 5 },
      { url: "ObSiDiAn://open?vault=A", line: 5 }, { url: "HTTP://last", line: 6 }],
  };
  const input = lines.join("\r\n");
  const worker = vm.runInNewContext(`(${parser.parseBodyMetadataCore.toString()})`, Object.create(null));
  assert.deepEqual(parser.parseBodyMetadataCore(input), expected);
  assert.deepEqual(JSON.parse(JSON.stringify(worker(input))), expected);
  assert.deepEqual(await parser.parseBodyMetadataCooperativeCore(input, noTimerRuntime()), expected);
  for (const scan of ["line-feature-scan", "url-scan"]) {
    let checks = 0;
    await assert.rejects(parser.parseBodyMetadataCooperativeCore(lines[4], noTimerRuntime({
      /** Cancel during the prose prefix even before the first genuine URL. */
      shouldContinue: (phase) => phase !== scan || ++checks < 3,
    })), /cancelled/);
  }
});

test("serialized worker core has no module closure and exactly matches the frozen grammar", () => {
  const isolated = vm.runInNewContext(`(${parser.parseBodyMetadataCore.toString()})`, Object.create(null));
  for (const item of oracle.bodyCases) {
    const actual = JSON.parse(JSON.stringify(isolated(bodyInput(item))));
    assert.deepEqual(actual, item.expected, item.name);
  }
});

/** Search aliases supplement, rather than multiply or relocate, the primary body URL occurrence. */
test("URL aliases retain every label across duplicate lines with synchronous/cooperative/worker parity", async () => {
  const url = "https://help.obsidian.md";
  const content = `[First](${url}) [Second](${url})\n[Third](${url}) [First](${url})\n[](${url}) <${url}>\n\`[Code](${url})\`\n<!-- [Hidden](${url}) -->`;
  const expected = { inlineFields: {}, inlineFieldOccurrences: [], urls: [{ url, label: "Second", line: 1, aliases: ["First", "Second", "Third"] }] };
  assert.deepEqual(parser.parseBodyMetadataCore(content), expected);
  assert.deepEqual(await parser.parseBodyMetadataCooperativeCore(content, noTimerRuntime()), expected);
  const worker = vm.runInNewContext(`(${parser.parseBodyMetadataCore.toString()})`, Object.create(null));
  assert.deepEqual(JSON.parse(JSON.stringify(worker(content))), expected);
  assert.deepEqual(parser.parseBodyMetadataCore(`${url}\n[Later](${url})`).urls, [{ url, line: 1, aliases: ["Later"] }]);
});

/** Parser3 changed URL label metadata only: all frozen URL-free parser2 inputs retain exact grammar. */
test("URL-free parser2 grammar remains byte-equivalent in synchronous, cooperative and worker parsing", async () => {
  const legacyCases = oracle.bodyCases.filter(item => item.expected.urls.length === 0);
  assert(legacyCases.length > 0, "Frozen accepted grammar contains URL-free inputs");
  const worker = vm.runInNewContext(`(${parser.parseBodyMetadataCore.toString()})`, Object.create(null));
  for (const item of legacyCases) {
    const input = bodyInput(item);
    assert.deepEqual(parser.parseBodyMetadataCore(input), item.expected, item.name);
    assert.deepEqual(await parser.parseBodyMetadataCooperativeCore(input, noTimerRuntime()), item.expected, item.name);
    assert.deepEqual(JSON.parse(JSON.stringify(worker(input))), item.expected, item.name);
  }
});

/** Optional search aliases do not alter parser2 primary URL, field, line or occurrence grammar. */
test("parser3 retains frozen parser2 primary grammar including all URL-bearing cases", async () => {
  const primary = body => ({ ...body, urls: body.urls.map(({ aliases, ...url }) => url) });
  const runtime = noTimerRuntime();
  for (const item of oracle.bodyCases) {
    const input = bodyInput(item);
    assert.deepEqual(primary(parser.parseBodyMetadataCore(input)), item.expected, item.name);
    assert.deepEqual(primary(await parser.parseBodyMetadataCooperativeCore(input, runtime)), item.expected, item.name);
  }
});


test("escaped and nested square brackets retain rendered external-link labels in worker and cooperative parsing",async()=>{
 const url="https://github.com/mnaoumov/obsidian-advanced-note-composer/issues/307";
 for(const [label,expected] of [[String.raw`\[FR\] #307`,"[FR] #307"],["[FR] #307","[FR] #307"],[String.raw`A \\ [B]`,String.raw`A \ [B]`]]){
  const input=`[${label}](${url})`,sync=parser.parseBodyMetadataCore(input),cooperative=await parser.parseBodyMetadataCooperativeCore(input,noTimerRuntime());
  assert.equal(sync.urls[0].label,expected);assert.deepEqual(cooperative,sync);
 }
});

test("cooperative escaped label scans retain cancellation checkpoints",async()=>{
 let scanned=false;
 await assert.rejects(parser.parseBodyMetadataCooperativeCore('['+String.raw`\x`.repeat(200000)+'](https://example.com)',noTimerRuntime({shouldContinue:phase=>{if(phase==='link-label-scan'){scanned=true;return false;}return true;}})),/cancelled/);
 assert.equal(scanned,true);
});
