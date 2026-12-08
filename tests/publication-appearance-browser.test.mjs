/** Observe the actual native token projection and browser CSS together in Chromium. */
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {runInNewContext} from "node:vm";
import {join} from "node:path";
import {browserBundle, chromiumHarness} from "./support/browserTypeScript.mjs";
import {readWebBuild} from "../scripts/webRuntimeCheckout.mjs";

const web = await readWebBuild();
const bundle = await browserBundle(["src/adapters/obsidian/publishTheme.ts", join(web.input, "src/web/theme.ts"), "src/core/plex/publicationTheme.ts"]);
const shared = await readFile(join(web.input, "src/web/compass.css"), "utf8");
const appearance = await readFile(join(web.input, "src/web/publicationAppearance.css"), "utf8");
const nativeCSS = [
  ".theme-dark .kplex-app { --background-primary: oklch(24% 0 0); --background-secondary: #262436; --text-normal: #eeeef5;",
  "  --graph-line: #9385a2; --interactive-accent: #bc76ef; --_kplex-color-palette-test: #9056ad; --font-interface: Arial, sans-serif; }",
  ".theme-dark .markdown-rendered { font: 19px/1.7 Georgia, serif; --link-color: #eb9fff; --h2-font: Georgia;",
  "  --h2-color: #cdb8f4; --h2-size: 2em; --h2-weight: 650; --code-background: #281d37;",
  "  --color-orange: #fd9748; --font-monospace: url(private-font-name); }",
].join("\n");
const nativeMarkup = '<div class="kplex-app"></div><div class="markdown-reading-view"><div class="markdown-rendered"></div></div>';
const readerMarkup = [
  '<main class="kplex-publication kplex-publication-production"><header class="kplex-publication-header">Topic</header><div class="kplex-publication-viewport"></div>',
  '<aside class="kplex-publication-note"><div class="kplex-publication-note-content"><h2>Heading</h2><p>Authored paragraph</p>',
  '<a href="?node=known">Public link</a><code>export</code><blockquote data-callout="warning"><p>Author callout</p></blockquote>',
  '</div></aside></main>',
].join("");

test("portable theme tokens round-trip supported literals and reject arbitrary stylesheet input", () => {
  const host = {};
  runInNewContext(bundle, {window: host});
  const {readPublicationTheme, writePublicationTheme} = host.sourceModules;
  const legacy = readPublicationTheme("@media (prefers-color-scheme: dark) { .kplex-publication { --text-normal: #A0B0C0; } }");
  assert.equal(legacy["--kplex-published-dark-text-normal"], "#a0b0c0");
  const captured = writePublicationTheme("light", new Map([
    ["font-text", "Georgia, 'Noto Sans', system-ui"], ["font-text-size", "1.1rem"],
    ["h1-size", "2em"], ["color-red", "#8f0000"], ["font-monospace", "url(private-font)"],
  ]));
  const style = readPublicationTheme(captured);
  assert.equal(style.colorScheme, "light");
  assert.equal(style["--kplex-published-author-font-text"], '"Georgia", "Noto Sans", system-ui');
  assert.equal(style["--kplex-published-author-h1-size"], "2em");
  assert.equal(style["--kplex-published-author-font-monospace"], undefined);
  for (const invalid of [
    "color-scheme: dark light", "--font-text: url(https://example.test/font)",
    "--font-text-size: 2000px", "--unknown: #aabbcc",
    "--link-color: var(--private-token)", "--font-text: 'A'; background-image: url(private)",
  ]) {
    assert.throws(() => readPublicationTheme(".kplex-publication { " + invalid + "; }"), /Unsupported publication/);
  }
});

test("the author's Obsidian mode, graph palette and Markdown typography survive an opposite browser preference", async () => {
  const browser = await chromiumHarness(bundle);
  try {
    await browser.command("Emulation.setEmulatedMedia", {features: [{name: "prefers-color-scheme", value: "light"}]});
    const expression = "(() => { const {publicationColors, readPublicationTheme} = window.sourceModules;"
      + "const style = document.createElement('style'); style.textContent = " + JSON.stringify(nativeCSS + "\n" + shared + "\n" + appearance) + "; document.head.append(style);"
      + "document.body.className = 'theme-dark'; document.body.innerHTML = " + JSON.stringify(nativeMarkup) + ";"
      + "const colors = publicationColors(document, {colorPreferences:{palette:[{id:'saved',light:'#48282a',dark:'#283d50'}]},backgroundColor:{kind:'palette',id:'saved'}}), stylesheet = colors.stylesheet();const palette = colors.resolve({kind:'palette',id:'test'});"
      + "document.body.className = ''; document.body.innerHTML = " + JSON.stringify(readerMarkup) + ";"
      + "const root = document.querySelector('main'); const values = readPublicationTheme(stylesheet);"
      + "for (const [key, value] of Object.entries(values)) { if (key === 'colorScheme') root.style.colorScheme = value; else root.style.setProperty(key, value); }"
      + "const computed = selector => getComputedStyle(document.querySelector(selector));"
      + "const header = computed('header'), note = computed('aside'), paragraph = computed('p'), heading = computed('h2');"
      + "return { mode: note.colorScheme, note: note.backgroundColor, header: header.backgroundColor, text: paragraph.color,"
      + "font: paragraph.fontFamily, size: paragraph.fontSize, line: paragraph.lineHeight, heading: heading.fontSize,"
      + "headingWeight: heading.fontWeight, headingColor: heading.color, link: computed('a').color, code: computed('code').backgroundColor,"
      + "callout: computed('blockquote').borderInlineStartColor, stroke: note.getPropertyValue('--kplex-publication-link').trim(),"
      + "palette, canvas: computed('.kplex-publication-viewport').backgroundColor, stylesheet }; })()";
    const result = await browser.evaluate(expression);
    assert.equal(result.mode, "dark");
    assert.match(result.note, /^rgb\((\d+), \1, \1\)$/);
    assert.notEqual(result.note, "rgb(255, 255, 255)");
    assert.equal(result.header, "rgb(38, 36, 54)");
    assert.equal(result.text, "rgb(238, 238, 245)");
    assert.match(result.font, /Georgia.*serif/);
    assert.equal(result.size, "19px");
    assert.equal(result.line, "32.3px");
    assert.equal(result.heading, "38px");
    assert.equal(result.headingWeight, "650");
    assert.equal(result.headingColor, "rgb(205, 184, 244)");
    assert.equal(result.link, "rgb(235, 159, 255)");
    assert.equal(result.code, "rgb(40, 29, 55)");
    assert.equal(result.callout, "rgb(253, 151, 72)");
    assert.equal(result.stroke, "#9385a2");
    assert.equal(result.palette, "#9056ad");
    assert.equal(result.canvas, "rgb(40, 61, 80)");
    assert(!result.stylesheet.includes("private-font"));
  } finally {
    await browser.cleanup();
  }
});
