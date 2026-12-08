/** Exercise the real Sidecar split and controls with mouse, keyboard and touch in Chromium. */
import assert from "node:assert/strict";
import {build} from "esbuild";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {join} from "node:path";
import {chromiumHarness} from "./support/browserTypeScript.mjs";
import {readWebBuild} from "../scripts/webRuntimeCheckout.mjs";

const web = await readWebBuild();
const sources = `
  import {createRoot} from "react-dom/client";
  import {Compass} from "./src/web/Compass";
  import {readPublication} from "./src/web/publication";
  const fixture = "11111111-1111-4111-8111-111111111111";
  const publication = readPublication({version: 2, id: "44444444-4444-4444-8444-444444444444", title: "Published layout",
    entry: fixture, runtimeVersion: "0.4.6", nodes: [{id: fixture, title: "Opening note", kind: "document"}], relations: [],
    fullText: false, resources: [{path: "notes/" + fixture + ".html", bytes: 0, sha256: "0".repeat(64)}]});
  /** Isolate interactive layout from HTTP and archive fixtures. */
  const resources = {siteURL: new URL(location.href), assetPaths: new Set(), has: () => false,
    text: async () => "<p>Opening note from this publication</p>"};
  /** Mount two independent readers in the same owner document. */
  function setup(css) {
    document.body.style.margin = "0";
    const sheet = document.createElement("style");
    sheet.textContent = css + ".sample {width:1000px} .sample .kplex-publication {height:460px; grid-template-rows:auto minmax(0,1fr);}";
    document.head.append(sheet);
    for (const id of ["first", "second"]) {
      const host = document.createElement("div");
      host.className = "sample"; host.id = id; document.body.append(host);
      createRoot(host).render(<Compass publication={publication} resources={resources} markerPrefix={id} />);
    }
  }
  window.sourceModules = {setup};
`;
const element = (selector) => `document.querySelector(${JSON.stringify(selector)})`;
const note = "#first .kplex-publication-note";
const divider = "#first [role=separator]";

/** Observe settled DOM and React state without relying on a fixed delay. */
async function waitFor(host, expression) {
  const end = Date.now() + 4000;
  for (;;) {
    if (await host.evaluate(expression)) return;
    if (Date.now() >= end) throw Error("Sidecar did not settle " + expression);
    await new Promise(resolve => setTimeout(resolve, 20));
  }
}

/** Read the center of the actual pointer capture target. */
function dividerPoint(host) {
  return host.evaluate(`(() => {const {x,y,width,height}=${element(divider)}.getBoundingClientRect();return {x:x+width/2,y:y+height/2};})()`);
}

/** Deliver a trusted resize key through the currently focused separator. */
async function press(host, key, virtualKey) {
  for (const type of ["keyDown", "keyUp"]) {
    await host.command("Input.dispatchKeyEvent", {type, key, code: key, windowsVirtualKeyCode: virtualKey});
  }
}

/** Activate the browser control that offers the selected destination by name. */
function clickButton(host, label) {
  return host.evaluate(`Array.from(document.querySelectorAll('#first button')).find(button =>
    (button.getAttribute('aria-label') || button.textContent).trim() === ${JSON.stringify(label)}).click()`);
}

/** Use genuine trusted mouse events, including a move beyond the separator after capture. */
async function dragMouse(host, point, offset) {
  await host.command("Input.dispatchMouseEvent", {type: "mousePressed", ...point, button: "left", buttons: 1, clickCount: 1});
  const end = {x: point.x + offset, y: point.y};
  await host.command("Input.dispatchMouseEvent", {type: "mouseMoved", ...end, button: "left", buttons: 1});
  await host.command("Input.dispatchMouseEvent", {type: "mouseReleased", ...end, button: "left", buttons: 0, clickCount: 1});
}

/** Commit a vertical resize through the touch event path used by portable devices. */
async function dragTouch(host, point, offset) {
  await host.command("Emulation.setTouchEmulationEnabled", {enabled: true, maxTouchPoints: 1});
  await host.command("Input.dispatchTouchEvent", {type: "touchStart", touchPoints: [{...point, id: 1}]});
  await host.command("Input.dispatchTouchEvent", {type: "touchMove", touchPoints: [{x: point.x, y: point.y + offset, id: 1}]});
  await host.command("Input.dispatchTouchEvent", {type: "touchEnd", touchPoints: []});
  await host.command("Emulation.setTouchEmulationEnabled", {enabled: false});
}

test("Sidecar resizes and moves below the graph without disturbing content or sibling mounts", async () => {
  const bundle = await build({stdin: {contents: sources, resolveDir: web.input, loader: "tsx"}, jsx: "automatic",
    bundle: true, write: false, format: "iife", platform: "browser", target: "es2021"});
  const css = await readFile(join(web.input, "src/web/compass.css"), "utf8");
  const host = await chromiumHarness(bundle.outputFiles[0].text);
  try {
    await host.command("Emulation.setDeviceMetricsOverride", {width: 1200, height: 1070, deviceScaleFactor: 1, mobile: false});
    await host.evaluate(`sourceModules.setup(${JSON.stringify(css)})`);
    await waitFor(host, `${element("#second [data-sidecar-dock=right]")} !== null && ${element("#first .kplex-publication-note-content")}?.textContent.includes("Opening note")`);
    const initial = await host.evaluate(`(() => {
      window.originalNote = ${element(note)};
      window.originalContent = window.originalNote.querySelector(".kplex-publication-note-content > p");
      return {first: window.originalNote.offsetWidth, second: ${element("#second .kplex-publication-note")}.offsetWidth};
    })()`);

    assert.equal(await host.evaluate(`${element(divider)}.getAttribute("aria-orientation")`), "vertical");
    assert.equal(await host.evaluate(`${element(divider)}.offsetWidth`), 6);
    const verticalHandle = await dividerPoint(host);
    await dragMouse(host, {...verticalHandle, x: verticalHandle.x + 5}, -80);
    await waitFor(host, `${element(note)}.offsetWidth >= ${initial.first + 75}`);
    assert.equal(await host.evaluate(`${element("#second .kplex-publication-note")}.offsetWidth`), initial.second);
    const afterDrag = await host.evaluate(`${element(note)}.offsetWidth`);
    await press(host, "ArrowRight", 39);
    await waitFor(host, `${element(note)}.offsetWidth === ${afterDrag - 10}`);

    await clickButton(host, "Move Sidecar below");
    await waitFor(host, `${element("#first [data-sidecar-dock=bottom]")} !== null`);
    assert.equal(await host.evaluate(`${element(divider)}.getAttribute("aria-orientation")`), "horizontal");
    assert.equal(await host.evaluate(`${element(divider)}.offsetHeight`), 6);
    const anchored = await host.evaluate(`({
      below: ${element(note)}.getBoundingClientRect().top >= ${element("#first .kplex-publication-viewport")}.getBoundingClientRect().bottom,
      retained: window.originalNote === ${element(note)} && window.originalContent === window.originalNote.querySelector(".kplex-publication-note-content > p"),
      height: ${element(note)}.offsetHeight
    })`);
    assert(anchored.below && anchored.retained, JSON.stringify(anchored));
    const horizontalHandle = await dividerPoint(host);
    await dragTouch(host, {...horizontalHandle, y: horizontalHandle.y + 5}, -30);
    await waitFor(host, `${element(note)}.offsetHeight >= ${anchored.height + 24}`);
    const bottom = await host.evaluate(`${element(note)}.offsetHeight`);
    await clickButton(host, "Move Sidecar right");
    await waitFor(host, `${element(note)}.offsetWidth === ${afterDrag - 10}`);
    await clickButton(host, "Move Sidecar below");
    await waitFor(host, `${element(note)}.offsetHeight === ${bottom}`);
    await clickButton(host, "Move Sidecar right");
    await waitFor(host, `${element("#first [data-sidecar-dock=right]")} !== null`);

    await host.evaluate(`${element("#first")}.style.width = "390px"`);
    await waitFor(host, `${element("#first [data-sidecar-dock=bottom]")} !== null`);
    assert.equal(await host.evaluate(`!!${element('#first button[aria-label^="Move Sidecar"]')}`), false);
    assert.equal(await host.evaluate(`${element("#second [data-sidecar-dock=right]")} !== null`), true);
    await host.evaluate(`${element("#first")}.style.width = "1000px"`);
    await waitFor(host, `${element("#first [data-sidecar-dock=right]")} !== null`);
    assert.equal(await host.evaluate(`${element(note)}.offsetWidth`), afterDrag - 10);

    await host.evaluate(`${element(divider)}.focus()`);
    await press(host, "Home", 36);
    await waitFor(host, `${element(note)}.offsetWidth === Number(${element(divider)}.getAttribute("aria-valuemin"))`);
    await press(host, "End", 35);
    await waitFor(host, `${element(note)}.offsetWidth === Number(${element(divider)}.getAttribute("aria-valuemax"))`);

    await host.evaluate(`${element('#first [aria-label="Graph options"]')}.click()`);
    await host.evaluate(`${element('#first [role="menuitem"][aria-haspopup="menu"]')}.click()`);
    await clickButton(host, "Left");
    await waitFor(host, `${element("#first [data-sidecar-dock=left]")} !== null`);
    const leftWidth = await host.evaluate(`${element(note)}.offsetWidth`);
    assert(await host.evaluate(`${element(note)}.getBoundingClientRect().right <
      ${element("#first .kplex-publication-viewport")}.getBoundingClientRect().left && window.originalNote === ${element(note)}`));
    await dragMouse(host, await dividerPoint(host), 55);
    await waitFor(host, `${element(note)}.offsetWidth >= ${leftWidth + 50}`);
    const leftAfterDrag = await host.evaluate(`${element(note)}.offsetWidth`);
    await press(host, "ArrowLeft", 37);
    await waitFor(host, `${element(note)}.offsetWidth === ${leftAfterDrag - 10}`);
    await host.evaluate(`${element("#first")}.style.width = "390px"`);
    await waitFor(host, `${element("#first [data-sidecar-dock=bottom]")} !== null`);
    await host.evaluate(`${element("#first")}.style.width = "1000px"`);
    await waitFor(host, `${element("#first [data-sidecar-dock=left]")} !== null && ${element(note)}.offsetWidth === ${leftAfterDrag - 10}`);
  } finally {
    await host.cleanup();
  }
});
