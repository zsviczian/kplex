/** Exercise native publication review and real destination writes using owned fixtures. */
import {existsSync, readFileSync, realpathSync} from 'node:fs';
import {join, resolve} from 'node:path';
import {runControlledProbe} from './controlledProbe.mjs';

/** Drive the installed modal and actual native FileManager in Small. All test notes are owned. */
async function scenario(app, c) {
  const plugin = app.plugins.plugins['k-plex'], translate = plugin.translator;
  const previousProfiles = plugin.settings.publishProfiles, previousPolicy = plugin.savedSettingsPolicy;
  const previousExportPreferences = plugin.settings.publishExportPreferences;
  delete plugin.settings.publishExportPreferences;
  const previousPins = plugin.settings.pinnedNodes;
  const previousLinkStyles = plugin.settings.hierarchyLinkStyles;
  const crypto = require('node:crypto'), fs = require('node:fs'), path = require('node:path');
  const remote = require('@electron/remote'), win = remote.getCurrentWindow(), bounds = win.getBounds(), wasMaximized = win.isMaximized();
  const theme = {light: document.body.classList.contains('theme-light'), dark: document.body.classList.contains('theme-dark')};
  const folder = `Kplex-Publish-${Date.now()}`, files = [], releases = [], cases = [];
  const restoreHelpFiles = [];
  let openHelpDrawing;
  const originalElectron = Object.getOwnPropertyDescriptor(window, 'electron');
  const pickerKeys = ['showDirectoryPicker', 'showSaveFilePicker'];
  const originalPickers = new Map(pickerKeys.map(key => [key, Object.getOwnPropertyDescriptor(window, key)]));
  const automate = window.ExcalidrawAutomate, eaMethod = 'renderMarkdownDrawingEmbed';
  const renderEmbed = automate?.[eaMethod], eaDescriptor = automate && Object.getOwnPropertyDescriptor(automate, eaMethod);
  const eaFormats = new Set();
  const openedOutputs = [];
  const openedSites = [];
  let parent, failure, drawing, twoSided, embedMarkdown, picture, pictureSvg, nativeThumbnail;
  const wait = ms => new Promise(done => window.setTimeout(done, ms));
  const check = (value, message) => {if (!value) throw Error(message);};
  const modal = () => document.querySelector('.kplex-publish-modal');
  const steps = ['selection', 'content', 'review', 'reader', 'export'];
  const currentStep = () => modal()?.querySelector('[data-publish-step]:not([hidden])')?.dataset.publishStep;
  const readyReview = () => plugin.publishModal?.hasReadyPreview();
  const exportError = () => modal()?.querySelector('.kplex-publish-export-error:not(:empty)');
  const status = () => exportError()?.textContent ?? modal()?.querySelector('.kplex-form-actions [role="status"]')?.textContent;
  const packFeedback = () => modal()?.querySelector('[data-publish-pack-feedback]');
  const packReady = () => !plugin.publishModal?.work && !!packFeedback()?.closest('.kplex-publish-pack-ready') && !!packFeedback()?.querySelector('svg');
  const button = key => [...(modal()?.querySelectorAll('button') ?? [])].find(element => element.textContent === translate(key));
  const setting = key => [...(modal()?.querySelectorAll('.setting-item') ?? [])].find(row =>
    row.querySelector('.setting-item-name')?.textContent === translate(key));
  const chooseMode = async (key, value) => {
    await stepTo(key === 'publish.siteRuntime' ? 'export' : 'reader');
    const select = setting(key)?.querySelector('select');
    check(select, 'Missing export color mode '+key);
    select.value = value;
    select.dispatchEvent(new Event('change', {bubbles:true}));
  };
  const markup = bytes => new DOMParser().parseFromString(`<article xmlns="http://www.w3.org/1999/xhtml">${bytes}</article>`, 'application/xhtml+xml');
  const figureBox = figure => (figure?.querySelector('svg')?.getAttribute('viewBox') ?? '').split(/\s+/).map(Number);
  const until = async (read, message, maximum = 40_000) => {
    const deadline = Date.now() + maximum;
    while (!read()) {check(!c.closed && Date.now() < deadline, message + ' · ' + status());await wait(50);}
  };
  const clickButton = async key => {
    await until(() => button(key) && !button(key).disabled && !button(key).closest('[hidden]'), 'Control unavailable ' + key);
    button(key).click();
  };
  const stepTo = async target => {
    while (currentStep() !== target) {
      const current = currentStep(), index = steps.indexOf(current);
      check(index >= 0, 'No visible Publish step');
      await clickButton(index > steps.indexOf(target) ? 'publish.editSelection' : current === 'content' ? 'publish.preview' : 'publish.continue');
      await until(() => currentStep() !== current, 'Did not move from Publish step ' + current);
    }
    check(modal().querySelectorAll('[data-publish-step]:not([hidden])').length === 1
      && modal().querySelector('.kplex-publish-step-count')?.textContent === translate('publish.stepCount', {current: steps.indexOf(target) + 1, total: steps.length}),
    'Only the current Publish step and its matching progress should be visible');
  };
  const click = async key => {
    if ((key === 'publish.preview' && currentStep() !== 'review') || key === 'publish.save') await stepTo('content');
    await clickButton(key);
  };
  const create = async (name, body) => {
    const file = await app.vault.create(`${folder}/${name}.md`, body);
    files.push(file);
    plugin.index.insertCreatedFile(file);
    releases.push(plugin.index.acquireSemanticDemand(file.path));
    return file;
  };
  /** Feed the normal pack input without bypassing runtime validation. */
  const choosePack = bytes => {
    const input = modal().querySelector('input[type=file]');
    const transfer = new DataTransfer();
    transfer.items.add(new File([bytes], 'kplex-web-runtime.json', {type: 'application/json'}));
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', {bubbles: true}));
  };
  const loadPack = async () => {
    await stepTo('export');
    if (packReady()) {
      await chooseMode('publish.siteRuntime', 'bundle');
      return;
    }
    await until(() => modal()?.querySelector('input[type=file]'), 'The runtime pack step did not appear after preview');
    if (c.download) {
      const fetch = window.fetch, expected = 'https://cdn.jsdelivr.net/npm/@zsviczian/kplex-web@latest/runtime-pack.json';
      let requests = 0;
      window.fetch = (url, options) => {
        if (url !== expected) return fetch.call(window, url, options);
        check(options.cache === 'reload' && options.credentials === 'omit' && options.referrerPolicy === 'no-referrer',
          'Runtime download did not refresh the latest runtime or preserve local-only data');
        requests++;
        return c.download === 'live' ? fetch.call(window, url, options) : Promise.resolve(new Response(fs.readFileSync(c.pack)));
      };
      try {
        await click('publish.packDownload');
        await until(() => !plugin.publishModal?.work, 'The runtime request did not finish');
        check(packReady(), 'The downloaded runtime did not show a verification check: ' + packFeedback()?.textContent);
        check(requests === 1, 'The latest package URL was not requested once');
      } finally {window.fetch = fetch;}
    } else {
      choosePack(fs.readFileSync(c.pack));
      await until(packReady, 'Local runtime pack did not show a verification check');
    }
    check(!button('publish.packDownload') && !button('publish.packChooseFile') && button('publish.packRemove'),
      'The ready row and remove action must replace both runtime acquisition buttons');
    await chooseMode('publish.siteRuntime', 'bundle');
  };
  const paths = new WeakMap();
  /** Give the native modal handles confined to fixture output. Chromium tests separately exercise real handle semantics. */
  const fixtureHandle = (absolute, kind) => {
    const relative = path.relative(c.directory, absolute);
    check(!relative.startsWith('..' + path.sep) && relative !== '..' && !path.isAbsolute(relative), 'Fixture file escaped the output root');
    const handle = {
      name: path.basename(absolute), kind,
      async isSameEntry(other) {return paths.get(other) === absolute && other.kind === kind;},
    };
    paths.set(handle, absolute);
    if (kind === 'file') return Object.assign(handle, {
      async getFile() {
        const file = new File([fs.readFileSync(absolute)], handle.name, {lastModified: fs.statSync(absolute).mtimeMs});
        paths.set(file, absolute);
        return file;
      },
      async createWritable() {
        const parts = [];
        return {async write(part) {parts.push(Buffer.from(part));}, async close() {fs.writeFileSync(absolute, Buffer.concat(parts));}, async abort() {parts.length = 0;}};
      },
    });
    const child = (name, childKind, create) => {
      check(path.basename(name) === name && name !== '.' && name !== '..', 'Invalid fixture child');
      const target = path.join(absolute, name);
      if (!fs.existsSync(target)) {
        if (!create) throw new DOMException('Missing entry', 'NotFoundError');
        if (childKind === 'directory') fs.mkdirSync(target);
        else fs.writeFileSync(target, '', {flag: 'wx'});
      }
      const stat = fs.lstatSync(target);
      if (stat.isSymbolicLink() || (childKind === 'directory' ? !stat.isDirectory() : !stat.isFile())) {
        throw new DOMException('Wrong entry kind', 'TypeMismatchError');
      }
      return fixtureHandle(target, childKind);
    };
    return Object.assign(handle, {
      getDirectoryHandle: async (name, options) => child(name, 'directory', options?.create),
      getFileHandle: async (name, options) => child(name, 'file', options?.create),
      async *values() {
        for (const entry of fs.readdirSync(absolute, {withFileTypes: true})) {
          if (entry.isFile() || entry.isDirectory()) yield child(entry.name, entry.isDirectory() ? 'directory' : 'file', false);
        }
      },
      async removeEntry(name, options) {
        check(path.basename(name) === name && name !== '.' && name !== '..', 'Invalid fixture removal');
        const target = path.join(absolute, name);
        if (options?.recursive) fs.rmSync(target, {recursive: true});
        else if (fs.lstatSync(target).isDirectory()) fs.rmdirSync(target);
        else fs.unlinkSync(target);
      },
    });
  };
  /** Offer owned handles and intercept shell actions while driving the installed publishing modal. */
  const selectDestination = (choose, {save, pathForFile = file => paths.get(file) ?? '',
    openPath = async output => {openedOutputs.push(output);return '';}} = {}) => {
    check(originalElectron?.value?.shell, 'Native shell is unavailable');
    Object.defineProperty(window, 'showDirectoryPicker', {configurable: true, value: async options => {
      const result = await choose(win, options);
      if (result.canceled) throw new DOMException('Canceled picker', 'AbortError');
      return fixtureHandle(result.filePaths[0], 'directory');
    }});
    Object.defineProperty(window, 'showSaveFilePicker', {configurable: true, value: async options => {
      const result = await save(win, options);
      if (result.canceled) throw new DOMException('Canceled picker', 'AbortError');
      const parent = fixtureHandle(path.dirname(result.filePath), 'directory');
      return parent.getFileHandle(path.basename(result.filePath), {create: true});
    }});
    Object.defineProperty(window, 'electron', {...originalElectron, value: {...originalElectron.value,
      webUtils: {getPathForFile: pathForFile},
      shell: {...originalElectron.value.shell, openPath,
        showItemInFolder: item => {openedOutputs.push(path.dirname(item));},
        openExternal: async url => {openedSites.push(url);}}}});
  };
  /** Verify completed files and the progress observed through the installed native modal. */
  const saveFolder = async (name, format) => {
    await stepTo('export');
    const destination = path.join(c.directory, name);
    fs.mkdirSync(destination);
    let pickerCalls = 0;
    selectDestination(async (owner, options) => {
      check(owner === win && options.mode === 'readwrite' && options.id === 'kplex-publication', 'The native chooser lost its window or directory option');
      pickerCalls++;
      return {canceled: false, filePaths: [destination]};
    });
    const child = format === 'site' ? 'Owned publication' : 'Owned publication (offline folder)';
    const success = translate(format === 'site' ? 'publish.exportSiteComplete' : 'publish.exportOfflineComplete', {folder: child});
    const trigger = format === 'site' ? 'publish.export' : 'publish.exportOfflineFolder';
    const publishing = plugin.publishModal, originalStatus = publishing.status, observed = [];
    let sawCancel = false;
    const observer = new MutationObserver(() => {sawCancel ||= !!button('publish.cancelWork');});
    observer.observe(modal(), {subtree: true, childList: true});
    publishing.status = function (message) {observed.push(message);return originalStatus.call(this, message);};
    try {
      await click(trigger);
      await until(() => !publishing.work && (status() === success || exportError() || ['publish.drawing', 'publish.failed', 'publish.stale',
        'publish.destinationFailed', 'publish.destinationUnavailable'].some(key => status() === translate(key))), 'Folder export did not finish');
    } finally {publishing.status = originalStatus;observer.disconnect();}
    check(status() === success && pickerCalls === 1, 'Folder export rejected · ' + status() + ' · ' +
      JSON.stringify({name, graphCurrent: publishing.graph?.isCurrent(), progress: observed.slice(-4)}));
    check(sawCancel, 'The in-progress export did not show Cancel');
    check(!button('publish.cancelWork'), 'Cancel remained visible after export completed');
    const reveal = button('publish.showExportFolder'), exportButton = button(trigger);
    check(reveal && exportButton && (exportButton.compareDocumentPosition(reveal) & Node.DOCUMENT_POSITION_FOLLOWING),
      'Completion actions must follow the export controls');
    const entries = new Map();
    const collect = (directory, prefix = '') => {
      for (const entry of fs.readdirSync(directory, {withFileTypes: true})) {
        const relative = prefix + entry.name, source = path.join(directory, entry.name);
        if (entry.isDirectory()) collect(source, relative + '/');
        else if (entry.isFile()) entries.set(relative, fs.readFileSync(source));
      }
    };
    collect(path.join(destination, child));
    check(observed.includes(translate('publish.writingProgress', {done: 0, total: entries.size}))
      && observed.includes(translate('publish.writingProgress', {done: entries.size, total: entries.size})), 'File writing did not report start and completion');
    return entries;
  };
  const saveSite = async name => {
    const entries = await saveFolder(name, 'site');
    const manifest = JSON.parse(entries.get('publication.json').toString('utf8'));
    check(manifest.resources.every(row => crypto.createHash('sha256').update(entries.get(row.path)).digest('hex') === row.sha256), 'Manifest hash mismatch');
    return {manifest, entries};
  };
  const requestPreview = url => new Promise((resolve, reject) => {
    const request = require('node:http').get(url, response => {
      const parts = [];
      response.on('data', chunk => parts.push(chunk));
      response.on('end', () => resolve({status: response.statusCode, bytes: Buffer.concat(parts)}));
      response.on('error', reject);
    });
    request.setTimeout(5000, () => request.destroy(Error('Preview request timed out')));
    request.on('error', reject);
  });
  /** Wait for content review, approving only the explicit graph preparation when offered. */
  const awaitReviewedSite = async () => {
    const ready = readyReview;
    const blocked = () => [translate('publish.unavailable'), translate('publish.failed'), translate('publish.stale')].includes(status());
    await until(() => ready() || button('publish.prepare') || blocked(), 'Graph did not reach review');
    if (button('publish.prepare')) await click('publish.prepare');
    await until(() => ready() || blocked(), 'Complete graph did not become reviewable', 130_000);
    check(ready(), 'Publication graph is blocked · ' + JSON.stringify(c.progress.graph) + ' · ' + status());
  };
  const helpPublication = async () => {
    const integrationPath = '03 Build and edit/Excalidraw integration.md';
    const challengersPath = '07 Use cases/Argument maps with Challengers.md';
    const selected = ['00 Start Here/K-Plex Help.md', '00 Start Here/Get started.md', '00 Start Here/First 5 minutes.md',
      '01 Core concepts/Idea Compass.md', '01 Core concepts/Relationship roles.md', '01 Core concepts/Ontology and relationship fields.md',
      integrationPath, challengersPath];
    const exact = selected.map(item => app.vault.getFileByPath(item));
    check(exact.every(Boolean) && app.vault.getMarkdownFiles().length >= 150, 'The approved Help copy is incomplete');
    for (const file of exact) restoreHelpFiles.push({file, bytes: await app.vault.read(file), reviewed: undefined});
    await until(() => app.vault.getMarkdownFiles().every(file => app.metadataCache.getFileCache(file)) && app.metadataCache.isCacheClean?.() !== false,
      'Copied Help metadata did not settle', 120_000);
    plugin.settings.hierarchyLinkStyles = {...previousLinkStyles, child: {...previousLinkStyles.child, showLabel: false}};
    plugin.settings.publishProfiles = {version: 1, profiles: [{version: 1, id: crypto.randomUUID(), title: 'Owned publication', entryPath: selected[0],
      uuidProperty: 'kplex-id', include: selected.map(path => ({kind: 'note', path})), exclude: [], includePaths: [], excludePaths: [], properties: [],
      aliases: true, fullText: true, includeMedia: true, theme: true}]};
    app.commands.executeCommandById('k-plex:kplex-publish-static-site');
    await until(modal, 'The managed Help window did not open Publish');
    c.progress = {phase: 'help-review'};
    await click('publish.preview');
    await until(() => button('publish.applyIds') || button('publish.prepare') || readyReview(), 'Help preview did not admit the exact selection');
    for (const row of restoreHelpFiles) check(await app.vault.read(row.file) === row.bytes, 'Preview wrote a Help note');
    if (button('publish.applyIds')) {
      await click('publish.applyIds');
      await until(() => status() === translate('publish.idsApplied'), 'Help UUID outcomes unavailable');
      for (const row of restoreHelpFiles) row.reviewed = await app.vault.read(row.file);
      await click('publish.preview');
    }
    await awaitReviewedSite();
    plugin.publishModal.close();
    openHelpDrawing = app.workspace.getLeaf("tab");
    await openHelpDrawing.setViewState({type: "excalidraw", state: {file: integrationPath}, active: false});
    await until(() => openHelpDrawing?.view.getViewType() === "excalidraw" && openHelpDrawing.view.file?.path === integrationPath,
      'The test drawing did not open in an Excalidraw workspace tab');
    app.commands.executeCommandById('k-plex:kplex-publish-static-site');
    await until(modal, 'Publish did not reopen with the drawing tab present');
    await click('publish.preview');
    await awaitReviewedSite();
    check(!modal().textContent.includes(translate('publish.drawingSavedFileNeeded')), 'An open Excalidraw tab blocked the saved drawing');
    const integrationBack = () => {
      const heading = [...modal().querySelectorAll('summary')].find(row => row.textContent === translate('publish.drawingBacks'));
      return [...(heading?.parentElement.querySelectorAll('.setting-item') ?? [])].find(row =>
        row.querySelector('.setting-item-name')?.textContent === integrationPath)?.querySelector('.checkbox-container');
    };
    const drawingToggles = () => [...(integrationBack()?.closest('details').querySelectorAll('.checkbox-container') ?? [])];
    const attachmentToggles = () => [...(button('publish.selectAllAttachments')?.closest('details').querySelectorAll('.checkbox-container') ?? [])];
    for (const key of ['publish.selectAllDrawingBacks', 'publish.selectNoDrawingBacks', 'publish.selectAllAttachments', 'publish.selectNoAttachments']) {
      const action = button(key);
      check(action?.querySelector('svg.kplex-lucide') && action.getAttribute('aria-label') === translate(key) && !action.hasAttribute('title'),
        'Selection action lacks its accessible native icon: ' + key);
    }
    check(drawingToggles().length > 1 && attachmentToggles().length > 1, 'Bulk review needs multiple notes and attachments');
    const publishing = plugin.publishModal, reviewContent = publishing.reviewContent;
    let refreshes = 0;
    publishing.reviewContent = function (...args) {refreshes++; return reviewContent.apply(this, args);};
    try {
      for (const [key, selected] of [['publish.selectAllDrawingBacks', true], ['publish.selectNoDrawingBacks', false]]) {
        const previous = refreshes;
        const action = button(key);
        action.focus();
        await click(key);
        await until(() => button(key) !== action && drawingToggles().length > 1
          && drawingToggles().every(toggle => toggle.classList.contains('is-enabled') === selected), 'Bulk drawing consent did not settle');
        check(refreshes === previous + 1 && document.activeElement === button(key), 'Bulk drawing consent lost focus or repeated review');
        check(attachmentToggles().every(toggle => !toggle.classList.contains('is-enabled')), 'Bulk drawing consent selected attachments');
      }
    } finally {publishing.reviewContent = reviewContent;}
    for (const [key, selected] of [['publish.selectAllAttachments', true], ['publish.selectNoAttachments', false]]) {
      await click(key);
      check(attachmentToggles().length > 1 && attachmentToggles().every(toggle => toggle.classList.contains('is-enabled') === selected),
        'Bulk attachment consent did not change every attachment');
      check(drawingToggles().every(toggle => !toggle.classList.contains('is-enabled')), 'Bulk attachment consent selected drawing backs');
    }
    cases.push('Accessible bulk icons independently select and clear drawing backs and attachments');
    const external = [...modal().querySelectorAll('summary')].find(element => element.textContent === translate('publish.referencesExternal'));
    check(external, 'Preview did not explain how YouTube embeds are published');
    external.parentElement.open = true;
    await until(() => external.parentElement.textContent.includes('https://www.youtube.com/watch?v=pQbv5jSaW9Q'),
      'Review did not identify the source video and disposition');
    const firstVideo = external.parentElement.querySelector('li');
    const noteLink = firstVideo?.querySelector('a.internal-link'), webLink = firstVideo?.querySelector('a.external-link');
    check(noteLink?.dataset.href?.endsWith('.md') && webLink?.href.startsWith('https://www.youtube.com/'),
      'A review row did not make its source and remote target independently navigable');
    noteLink.scrollIntoView({block:'center'});
    const hit = noteLink.getClientRects()[0], point = {x:Math.round(hit.left + Math.min(hit.width / 2, 20)),y:Math.round(hit.top + hit.height / 2)};
    check(document.elementFromPoint(point.x, point.y) === noteLink, 'The review link is obscured');
    const mouse = (type, options = {}) => win.webContents.sendInputEvent({type,...point,...options});
    mouse('mouseMove');
    await wait(400);
    check(!document.querySelector('.kplex-publish-hover'), 'Hover without Mod opened a review preview');
    mouse('mouseMove', {x:point.x-25});
    const mac = process.platform === 'darwin', key = mac ? 'Meta' : 'Control', modifiers = [mac ? 'meta' : 'control'];
    const hoverData = {mouse:[], events:[]};
    noteLink.addEventListener('mouseover', event => hoverData.mouse.push([event.ctrlKey,event.metaKey]), {once:true});
    const hoverCapture = app.workspace.on('hover-link', event => {if(event.targetEl===noteLink) hoverData.events.push(event.linktext);});
    win.webContents.sendInputEvent({type:'keyDown',keyCode:key,modifiers});
    try {
      mouse('mouseMove', {modifiers});
      try {await until(() => document.querySelector('.kplex-publish-hover')?.textContent.trim(), 'The review link did not open Obsidian Page preview', 6000);}
      catch(error) {
        const popover = plugin.publishModal.findingHover.hoverPopover;
        throw Error(String(error)+' · '+JSON.stringify({...hoverData,preview:popover?.hoverEl?.className,
          popups:[...document.querySelectorAll('.hover-popover')].map(element=>({class:element.className,text:!!element.textContent.trim()}))}));
      }
    } finally {app.workspace.offref(hoverCapture);win.webContents.sendInputEvent({type:'keyUp',keyCode:key});}
    mouse('mouseMove', {x:0,y:0});
    await until(() => !document.querySelector('.kplex-publish-hover'), 'The review Page preview did not retire', 6000);
    mouse('mouseMove');mouse('mouseDown', {button:'right',clickCount:1});mouse('mouseUp', {button:'right',clickCount:1});
    await until(() => plugin.publishModal.findingMenu, 'Right-click did not open a native file menu', 6000);
    const menu = plugin.publishModal.findingMenu;
    check(menu.items.some(item => /new tab/i.test(item.titleEl?.textContent ?? ''))
      && menu.items.some(item => /new window/i.test(item.titleEl?.textContent ?? '')), 'The review file menu lost tab or window actions');
    menu.hide();
    cases.push('Publication findings open native modifier hover previews and file menus, with explicit safe web links');
    check(integrationBack(), 'Review did not offer the saved drawing back');
    check(!integrationBack().classList.contains('is-enabled'), 'Drawing back was enabled without approval');
    const scroll = modal().querySelector('.kplex-publish-sections');
    for (const [width, mode] of [[1000, 'light'], [630, 'dark']]) {
      win.setSize(width, 760);
      document.body.classList.toggle('theme-light', mode === 'light');
      document.body.classList.toggle('theme-dark', mode === 'dark');
      integrationBack().scrollIntoView({block: 'center'});
      await wait(200);
      check(scroll.scrollWidth <= scroll.clientWidth + 1 && integrationBack().getBoundingClientRect().width > 0,
        'Drawing-back and link review overflowed the publication modal');
      fs.writeFileSync(path.join(c.directory, `help-drawing-review-${mode}.png`), (await win.webContents.capturePage()).toPNG());
    }
    win.setBounds(bounds);
    document.body.classList.toggle('theme-light', theme.light);
    document.body.classList.toggle('theme-dark', theme.dark);
    const compassToggle = () => [...modal().querySelectorAll('[data-publish-step="review"] .setting-item')].find(row =>
      row.querySelector('.setting-item-name')?.textContent === 'Assets/Icon - Compass.svg')?.querySelector('.checkbox-container');
    const compassAsset = compassToggle();
    check(compassAsset, 'The Idea Compass dependency is missing from the attachment review');
    const pendingCompass = () => [...modal().querySelectorAll('[data-publish-step="review"] li')].some(li =>
      li.textContent.includes('Assets/Icon - Compass.svg') && li.textContent.includes(translate('publish.drawingApprovalNeeded')));
    check(pendingCompass(), 'The SVG must be described as awaiting attachment approval');
    compassAsset.click();
    check(!pendingCompass(), 'Approving the SVG did not clear the drawing dependency warning');
    await stepTo('export');
    check(setting('publish.siteRuntime')?.querySelector('select')?.value === 'cdn'
      && button('publish.packDownload')?.disabled === false && !button('publish.export')?.disabled
      && button('publish.exportOffline')?.disabled && button('publish.exportOfflineFolder')?.disabled,
    'Only the CDN site should be available without a pack');
    const defaultFolder = setting('publish.revealOnExport')?.querySelector('.checkbox-container');
    const defaultBrowser = setting('publish.openBrowserOnExport')?.querySelector('.checkbox-container');
    check(defaultBrowser?.classList.contains('is-enabled') && !defaultFolder?.classList.contains('is-enabled'),
      'Browser and file manager did not have independent completion settings');
    const cdn = await saveSite('help-cdn-publication');
    const localUrl = openedSites.at(-1), entry = cdn.entries.get('index.html');
    check(/^http:\/\/127\.0\.0\.1:\d+\/[0-9a-f-]+\/$/.test(localUrl) && openedOutputs.length === 0,
      'The automatic browser action did not launch a loopback preview');
    check(![...cdn.entries.keys()].some(path => path.startsWith('runtime/'))
      && entry.toString('utf8').includes('https://cdn.jsdelivr.net/npm/@zsviczian/kplex-web@latest/cdn.js')
      && cdn.manifest.colorMode === 'both',
    'CDN-backed export wrote or requested a local runtime');
    const page = await requestPreview(localUrl);
    check(page.status === 200 && page.bytes.equals(entry)
      && (await requestPreview(new URL('publication.json', localUrl))).bytes.equals(cdn.entries.get('publication.json'))
      && (await requestPreview(new URL('missing.md', localUrl))).status === 404,
    'The preview did not serve exactly the completed export');
    check(button('publish.openSite'), 'The completed site did not offer to reopen in the browser');
    cases.push('Export site worked without a runtime pack and opened a loopback preview of the saved files');
    const publishedRoot = path.join(c.directory, 'help-cdn-publication', 'Owned publication');
    const placement = setting('publish.folderPlacement').querySelector('select');
    placement.value = 'root';
    placement.dispatchEvent(new Event('change', {bubbles: true}));
    const sentinel = path.join(publishedRoot, 'keep.txt'), nested = path.join(publishedRoot, 'notes', 'keep.txt');
    fs.writeFileSync(sentinel, 'keep in root');
    fs.writeFileSync(nested, 'keep alongside notes');
    const gitConfig = path.join(publishedRoot, '.git', 'config');
    fs.mkdirSync(path.dirname(gitConfig));
    fs.writeFileSync(gitConfig, 'owned test metadata');
    const alternateRoot = path.join(c.directory, 'another destination');
    fs.mkdirSync(alternateRoot);
    let pickerCalls = 0;
    selectDestination(async () => {
      return {canceled: false, filePaths: [++pickerCalls === 1 ? publishedRoot : alternateRoot]};
    });
    const prompt = () => plugin.publishModal.destinationPrompt?.modalEl;
    const promptButton = key => [...(prompt()?.querySelectorAll('button') ?? [])]
      .find(element => element.textContent === translate(key) && !element.disabled);
    /** Drive the choices in the child modal while the original export remains pending. */
    const chooseDestinationAction = async key => {
      await until(() => promptButton(key), 'Missing destination action ' + key);
      promptButton(key).click();
    };
    await click('publish.export');
    await until(() => prompt()?.textContent.includes(path.basename(publishedRoot)), 'The non-empty destination prompt did not identify the chosen folder');
    const choiceKeys = ['publish.keepAndExport', 'publish.replaceAndExport', 'publish.chooseAnotherFolder'];
    for (const [width, mode] of [[1000, 'light'], [630, 'dark']]) {
      win.setSize(width, 760);
      document.body.classList.toggle('theme-light', mode === 'light');
      document.body.classList.toggle('theme-dark', mode === 'dark');
      await wait(200);
      const bounds = prompt().getBoundingClientRect();
      for (const key of choiceKeys) {
        const rect = promptButton(key)?.getBoundingClientRect();
        check(rect?.height && rect.left >= bounds.left && rect.right <= bounds.right
          && rect.top >= bounds.top && rect.bottom <= Math.min(bounds.bottom, innerHeight),
        'Publication recovery action is clipped at ' + width + ' px: ' + key);
      }
      fs.writeFileSync(path.join(c.directory, `export-existing-${mode}.png`), (await win.webContents.capturePage()).toPNG());
    }
    win.setBounds(bounds);
    document.body.classList.toggle('theme-light', theme.light);
    document.body.classList.toggle('theme-dark', theme.dark);
    await chooseDestinationAction('publish.replaceAndExport');
    check(promptButton('publish.confirmReplaceAndExport') && prompt().textContent.includes(path.basename(publishedRoot))
      && fs.readFileSync(path.join(publishedRoot, 'index.html')).equals(entry) && fs.existsSync(sentinel),
    'Replacement touched the previous output before confirmation');
    await chooseDestinationAction('publish.editSelection');
    await chooseDestinationAction('publish.chooseAnotherFolder');
    await until(() => !plugin.publishModal.work && openedSites.length === 2 && button('publish.openSite'),
      'Choosing a different folder did not complete the export');
    check(pickerCalls === 2 && fs.readFileSync(path.join(alternateRoot, 'index.html')).equals((await requestPreview(openedSites.at(-1))).bytes)
      && fs.readFileSync(path.join(publishedRoot, 'index.html')).equals(entry), 'Choosing a new folder touched the original');

    selectDestination(async () => ({canceled: false, filePaths: [publishedRoot]}));
    fs.writeFileSync(path.join(publishedRoot, 'index.html'), 'old entry page');
    await click('publish.export');
    await chooseDestinationAction('publish.keepAndExport');
    await until(() => !plugin.publishModal.work && openedSites.length === 3 && button('publish.openSite'),
      'Keeping folder contents did not complete and auto-open the publication');
    check(fs.readFileSync(path.join(publishedRoot, 'index.html')).equals((await requestPreview(openedSites.at(-1))).bytes)
      && fs.readFileSync(path.join(publishedRoot, 'index.html'), 'utf8') !== 'old entry page'
      && fs.readFileSync(sentinel, 'utf8') === 'keep in root' && fs.readFileSync(nested, 'utf8') === 'keep alongside notes',
    'The keep choice did not update the publication while retaining unrelated root and nested files');

    await click('publish.export');
    await chooseDestinationAction('publish.replaceAndExport');
    plugin.publishModal.destinationPrompt.close();
    await until(() => !plugin.publishModal.work && status() === translate('publish.exportCancelled'),
      'Dismissing the destructive confirmation did not cancel');
    check(fs.existsSync(sentinel) && fs.existsSync(nested) && button('publish.showExportFolder') && button('publish.openSite'),
      'Dismissing the confirmation changed the export or removed the previous open actions');
    await click('publish.export');
    await chooseDestinationAction('publish.replaceAndExport');
    await chooseDestinationAction('publish.confirmReplaceAndExport');
    await until(() => !plugin.publishModal.work && openedSites.length === 4 && button('publish.openSite'),
      'Confirmed replacement did not complete and auto-open the publication');
    check(!fs.existsSync(sentinel) && !fs.existsSync(nested)
      && fs.readFileSync(gitConfig, 'utf8') === 'owned test metadata'
      && !fs.readdirSync(publishedRoot).some(name => name.startsWith('.kplex-export-'))
      && fs.readFileSync(path.join(publishedRoot, 'index.html')).equals((await requestPreview(openedSites.at(-1))).bytes),
    'Confirmed replacement left stale contents behind or failed to write the publication');
    await click('publish.showExportFolder');
    await until(() => openedOutputs.at(-1) === publishedRoot, 'Folder action did not point to the replacement');
    selectDestination(async () => ({canceled: true, filePaths: []}));
    await click('publish.export');
    await until(() => !plugin.publishModal.work && status() === translate('publish.exportCancelled'),
      'Canceling another export did not return to the completed export');
    check(button('publish.showExportFolder') && button('publish.openSite'),
      'Canceling another export erased the completion actions');
    const restoredPlacement = setting('publish.folderPlacement').querySelector('select');
    restoredPlacement.value = 'subfolder';
    restoredPlacement.dispatchEvent(new Event('change', {bubbles: true}));
    cases.push('A non-empty root offered a different destination, merged over existing output, and cleared the folder only after confirmation');
    await loadPack();
    c.progress = {phase: 'help-site', selected: exact.length};
    const {manifest, entries} = await saveSite('help-publication');
    check(manifest.nodes.length === selected.length && manifest.nodes.every(node => exact.some(file => file.basename === node.title)), 'Publication exposed unselected Help nodes');
    const helpDrawing = manifest.nodes.find(node => node.title === 'Excalidraw integration');
    check(manifest.icons?.[helpDrawing?.roleStyles?.center?.icon]?.shapes.length > 0 && !('noteIcon' in manifest),
      'The Help drawing lost its configured node icon or exported a corner document icon');
    check(manifest.nodes.every(node => node.kind !== 'url') && !entries.get('index.html').toString('utf8').includes('frame-src'),
      'The default Help export published external graph nodes');
    cases.push('Publication captured the native Help type icon and kept web nodes opt-in');
    check(entries.has('data/search.json') && entries.has('theme/publication.css'), 'Help presentation or search is missing');
    check(manifest.relations.length > 0 && manifest.relations.every(row => manifest.nodes.some(node => node.id === row.source)
      && manifest.nodes.some(node => node.id === row.target)), 'Help graph relations did not preserve the induced selection');
    const rootChild = manifest.relations.find(row => row.source === manifest.entry && row.role === 'child' && row.relationType === 1);
    const sequence = manifest.relations.find(row => row.role === 'next' && /\bnext\b/i.test(row.definition ?? ''));
    check(rootChild && rootChild.definition === undefined && sequence
      && manifest.nodes.every(node => !Object.keys(node.properties ?? {}).length),
      'Publication did not preserve source ontology visibility independently of public note properties');
    cases.push('Visible ontology captions were exported with an empty property allowlist and hidden captions stayed omitted');
    const noteHtml = entries.get(`notes/${manifest.entry}.html`).toString('utf8');
    check(noteHtml.includes('?node='), 'Help entry links did not rewrite to published UUIDs');
    const getStarted = manifest.nodes.find(node => node.title === 'Get started');
    check(entries.get(`notes/${getStarted.id}.html`).toString('utf8').includes('https://www.youtube.com/watch?v=pQbv5jSaW9Q'),
      'The published video title does not open the public video');
    const integration = manifest.nodes.find(node => node.title === 'Excalidraw integration');
    check(manifest.pins === undefined, 'Pins were exposed without approval');
    const exportedDrawing = entries.get(integration.asset).toString('utf8');
    const defaultDrawing = markup(entries.get(`notes/${integration.id}.html`).toString('utf8'));
    check(defaultDrawing.documentElement.firstElementChild?.localName === 'figure' && !defaultDrawing.querySelector('h1,h2'),
      'Unapproved Markdown back was exported or the drawing did not lead');
    check(/@font-face[^}]+data:font\/(woff2|woff|ttf|otf);base64,/.test(exportedDrawing)
      && /font-family="[^"]+-font-/.test(exportedDrawing) && /@font-face/.test(defaultDrawing.querySelector('svg style')?.textContent ?? ''),
      'SVG text is missing the actual Excalidraw embedded font in the reader or standalone file');
    check(openHelpDrawing.view.file?.path === integrationPath && openHelpDrawing.view.getViewType() === "excalidraw",
      'Publishing closed the drawing tab');
    cases.push('An open Excalidraw tab did not block preview or export of the saved drawing');
    await stepTo('review');
    integrationBack().click();
    await until(() => integrationBack()?.classList.contains('is-enabled') && readyReview(),
      'Approved drawing back did not refresh publication review');
    const approved = await saveSite('help-publication-with-back');
    const back = markup(approved.entries.get(`notes/${integration.id}.html`).toString('utf8'));
    check(back.documentElement.firstElementChild?.localName === 'figure' && back.querySelector('h1,h2')
      && !back.documentElement.textContent.includes('Switch to EXCALIDRAW VIEW'), 'Approved back lost its authored prose or the drawing was appended');
    check(eaFormats.has('svg'), 'The Help export did not exercise the Excalidraw Automate embed renderer');
    cases.push('Help publication uses Excalidraw Automate for SVGs with embedded fonts and preserves separate drawing-back approval');
    if (c.pins) {
      plugin.settings.pinnedNodes = [selected[1], 'Start Here.md', selected[0], selected[1]];
      await stepTo('reader');
      const toggle = setting('publish.includePins')?.querySelector('.checkbox-container');
      check(toggle && !toggle.classList.contains('is-enabled'), 'Include pins did not default off');
      toggle.click();
      const pinned = await saveSite('help-with-pins');
      const order = [selected[1], selected[0]].map(path => manifest.nodes.find(node => node.title === app.vault.getFileByPath(path).basename)?.id);
      check(JSON.stringify(pinned.manifest.pins) === JSON.stringify(order), 'Pins lost saved order or exposed an excluded note');
      cases.push('Pin opt-in exported only selected note IDs in saved order');
    }
    if (c.colorModes) {
      await stepTo('reader');
      check(setting('publish.siteColorMode')?.querySelector('select')?.value === 'both'
        && setting('publish.drawingColorMode')?.querySelector('select')?.value === 'current',
      'The default reader and drawing color modes are not independent');
      await chooseMode('publish.drawingColorMode', 'both');
      const both = await saveSite('help-both-color-modes');
      const styles = both.entries.get('theme/publication.css').toString('utf8');
      const note = markup(both.entries.get(`notes/${integration.id}.html`).toString('utf8'));
      const light = note.querySelector('figure[data-publication-drawing-mode="light"] svg');
      const dark = note.querySelector('figure[data-publication-drawing-mode="dark"] svg');
      check(both.manifest.colorMode === 'both' && styles.includes('prefers-color-scheme: light') && styles.includes('prefers-color-scheme: dark'),
        'The export lost one of its reader palettes');
      check(light && dark && light.outerHTML !== dark.outerHTML, 'The export did not contain both Excalidraw renditions');
      await chooseMode('publish.siteColorMode', 'light');
      await chooseMode('publish.drawingColorMode', 'dark');
      const fixed = await saveSite('help-light-site-dark-drawings');
      const fixedNode = fixed.manifest.nodes.find(node => node.id === integration.id);
      check(fixed.manifest.colorMode === 'light' && fixedNode.asset !== both.manifest.nodes.find(node => node.id === integration.id)?.asset
        && !fixed.entries.get(`notes/${integration.id}.html`).toString('utf8').includes('data-publication-drawing-mode'),
      'A fixed site mode changed or filtered the independently chosen drawing mode');
      cases.push('The Help export verified paired and independent reader and Excalidraw color modes');
    }
    await chooseMode('publish.siteColorMode', 'dark');
    await chooseMode('publish.drawingColorMode', 'light');
    for (const [key, value] of [['publish.includePins', true], ['publish.revealOnExport', true], ['publish.openBrowserOnExport', false]]) {
      await stepTo(key === 'publish.includePins' ? 'reader' : 'export');
      const toggle = setting(key)?.querySelector('.checkbox-container');
      check(toggle, 'Missing preference ' + key);
      if (toggle.classList.contains('is-enabled') !== value) toggle.click();
    }
    await plugin.settingsWriteQueue;
    const saved = JSON.parse(await app.vault.adapter.read(plugin.manifest.dir + '/data.json')).publishExportPreferences;
    check(saved.includePins && saved.revealFolder && saved.openBrowser === false && saved.siteMode === 'dark'
      && saved.drawingMode === 'light' && saved.siteRuntime === 'bundle', 'The explicit export preferences did not reach disk');
    plugin.publishModal.close();
    app.commands.executeCommandById('k-plex:kplex-publish-static-site');
    await until(modal, 'The Publish modal did not reopen');
    await click('publish.preview');
    await awaitReviewedSite();
    await stepTo('export');
    check(setting('publish.siteColorMode')?.querySelector('select')?.value === 'dark'
      && setting('publish.drawingColorMode')?.querySelector('select')?.value === 'light'
      && setting('publish.siteRuntime')?.querySelector('select')?.value === 'bundle'
      && setting('publish.includePins')?.querySelector('.is-enabled')
      && setting('publish.revealOnExport')?.querySelector('.is-enabled')
      && !setting('publish.openBrowserOnExport')?.querySelector('.is-enabled'), 'The next export did not show the saved preferences');
    check(compassToggle() && !compassToggle().classList.contains('is-enabled')
      && button('publish.exportOffline')?.disabled, 'The new review must still ask for attachment consent');
    await stepTo('review');
    compassToggle().click();
    await stepTo('export');
    check(button('publish.packDownload')?.disabled === false &&
      ['publish.export', 'publish.exportOffline', 'publish.exportOfflineFolder'].every(key => button(key)?.disabled === true),
      'A new Publish dialog must offer a download and wait for an explicit pack before bundled or offline export');
    await loadPack();
    check(['publish.export', 'publish.exportOffline', 'publish.exportOfflineFolder'].every(key => button(key)?.disabled === false),
      'An explicit pack must enable the compatible formats');
    cases.push('Saved export preferences reopened while the new Publish dialog required a fresh pack selection');
    check(button('publish.editSelection')?.textContent === translate('publish.editSelection'), 'Review did not offer Back');
    await stepTo('selection');
    check(currentStep() === 'selection'
      && setting('publish.name')?.querySelector('input')?.value === 'Owned publication',
      'Back did not show the same publication setup and draft');
    await click('publish.preview');
    await stepTo('export');
    check(compassToggle()?.classList.contains('is-enabled') && !button('publish.exportOffline')?.disabled,
      'Checking the setup without edits lost the reviewed attachment selection');
    await stepTo('content');
    const webToggle = setting('publish.webLinks')?.querySelector('.checkbox-container');
    check(webToggle && !webToggle.classList.contains('is-enabled'), 'Missing opt-in to publish web link nodes');
    webToggle.click();
    await click('publish.preview');
    await awaitReviewedSite();
    await until(() => compassToggle(), 'The edited profile did not return to content review');
    if (!compassToggle().classList.contains('is-enabled')) compassToggle().click();
    check([...modal().querySelectorAll('summary')].some(item => item.textContent.startsWith(translate('publish.webLinksReviewed'))),
      'The Help review did not list the external destinations');
    const withWeb = await saveSite('help-publication-with-web-links');
    const argumentMap = withWeb.manifest.nodes.find(node => node.title === 'Argument maps with Challengers');
    const alternative = withWeb.manifest.nodes.find(node => node.title === 'Alternative designs');
    check(argumentMap && alternative?.url === 'https://www.mdpi.com/2071-1050/17/15/7142'
      && withWeb.manifest.relations.some(row => row.source === argumentMap.id && row.target === alternative.id)
      && withWeb.manifest.relations.some(row => row.source === alternative.id && row.target === argumentMap.id)
      && withWeb.manifest.icons?.[alternative.style?.icon]?.shapes.length
      && withWeb.entries.get('index.html').toString('utf8').includes('frame-src https: http:'),
      'Help publication missed the authored web node, its globe or its admitted relations');
    cases.push('Back preserved the draft and the Help Challenger example exported visible web nodes and both directions');
    return {cases, notes: manifest.nodes.length, relations: manifest.relations.length,
      bytes: [...entries.values()].reduce((total, bytes) => total + bytes.length, 0)};
  };
  /** Reproduce the reported GitHub example in the native UI with only its source note selected. */
  const helpSiteParents = async () => {
    const releasePath = '11 Release notes/Release 0.1.3.md';
    const note = app.vault.getFileByPath(releasePath);
    check(note, 'The disposable Help copy is missing Release 0.1.3');
    const saved = {file: note, bytes: await app.vault.read(note), reviewed: undefined};
    restoreHelpFiles.push(saved);
    await until(() => app.vault.getMarkdownFiles().every(file => app.metadataCache.getFileCache(file))
      && app.metadataCache.isCacheClean?.() !== false, 'Copied Help metadata did not settle', 120_000);
    plugin.settings.publishProfiles = {version: 1, profiles: [{version: 1, id: crypto.randomUUID(), title: 'Owned publication',
      entryPath: releasePath, uuidProperty: 'kplex-id', include: [{kind: 'note', path: releasePath}], includeWebLinks: true, theme: true}]};
    c.progress = {phase: 'help-site-parents-review'};
    app.commands.executeCommandById('k-plex:kplex-publish-static-site');
    await click('publish.preview');
    await until(() => button('publish.applyIds') || button('publish.prepare') || readyReview(),
      'The release note did not reach publication review');
    if (button('publish.applyIds')) {
      await click('publish.applyIds');
      await until(() => status() === translate('publish.idsApplied'), 'The temporary release-note ID was not recorded');
      saved.reviewed = await app.vault.read(note);
      await click('publish.preview');
    }
    await awaitReviewedSite();
    check([...modal().querySelectorAll('summary')].some(item => item.textContent.startsWith(translate('publish.webLinksReviewed'))),
      'The review did not list the linked websites');
    await loadPack();
    c.progress = {phase: 'help-site-parents-export'};
    const {manifest, entries} = await saveSite('help-site-parents');
    const github = manifest.nodes.find(node => node.url === 'https://github.com/');
    const changelog = manifest.nodes.find(node => node.url === 'https://github.com/zsviczian/kplex/compare/0.1.2...0.1.3');
    const pull = manifest.nodes.find(node => node.url === 'https://github.com/zsviczian/kplex/pull/120');
    check(github && changelog && pull
      && manifest.relations.some(row => row.source === changelog.id && row.target === github.id && row.role === 'parent')
      && manifest.relations.some(row => row.source === github.id && row.target === pull.id && row.role === 'child')
      && entries.get('index.html').toString('utf8').includes("connect-src 'self' https://api.github.com;"),
      'Help publication omitted the indexed GitHub parent or its allowed public preview');
    check(manifest.nodes.filter(node => node.kind === 'document').length === 1 && await app.vault.read(note) === (saved.reviewed ?? saved.bytes),
      'The export widened the note selection or modified the source');
    return {cases: ['The native export retained the indexed GitHub site parent and its admitted children from Release 0.1.3'],
      nodes: manifest.nodes.length, relations: manifest.relations.length};
  };
  /** Dispatch the real native canvas menu and invoke Publish from its Export submenu. */
  const helpPublishMenu = async () => {
    const leaf = app.workspace.getLeaf('tab');
    let menu;
    const descriptor = Object.getOwnPropertyDescriptor(plugin, 'showKplexMenuAtMouseEvent');
    const show = plugin.showKplexMenuAtMouseEvent;
    try {
      await leaf.setViewState({type: 'k-plex-react-view', active: true});
      await app.workspace.revealLeaf(leaf);
      await leaf.view.waitUntilReady();
      const readCanvas = () => leaf.view.containerEl.querySelector('.kplex-plex');
      await until(() => readCanvas()?.getBoundingClientRect().width > 0, 'The disposable Help canvas did not render');
      plugin.showKplexMenuAtMouseEvent = function (value, ...args) {
        menu = value;
        value.setUseNativeMenu(false);
        return show.call(this, value, ...args);
      };
      const canvas = readCanvas(), owner = canvas.ownerDocument.defaultView, bounds = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new owner.MouseEvent('contextmenu', {bubbles: true, cancelable: true, clientX: bounds.left + 8, clientY: bounds.top + 8}));
      const exports = menu?.items.find(item => item.titleEl?.textContent === translate('export.menu'))?.submenu;
      const publish = exports?.items.find(item => item.titleEl?.textContent === translate('publish.command'));
      check(publish && !menu.items.includes(publish), 'Publish is missing from the native Export submenu');
      publish.callback(new owner.MouseEvent('click'));
      plugin.dismissKplexMenu();
      await until(() => currentStep() === 'selection', 'The submenu did not open the publication setup');
      return {cases: ['The native canvas Export submenu opened the Publish setup']};
    } finally {
      plugin.dismissKplexMenu();
      plugin.publishModal?.close();
      if (descriptor) Object.defineProperty(plugin, 'showKplexMenuAtMouseEvent', descriptor);
      else delete plugin.showKplexMenuAtMouseEvent;
      leaf.detach();
    }
  };
  /** Exercise the real chooser and both export destinations with a saved canvas and an excluded note. */
  const publishElastic = async () => {
    const firstNoteId = crypto.randomUUID(), secondNoteId = crypto.randomUUID(), canvasId = crypto.randomUUID();
    const first = await create('Public home', `---\nkplex-id: ${firstNoteId}\n---\n\n# Public home\n\n[[Public second]]\n\n![[Review attachment.png]]`);
    const second = await create('Public second', `---\nkplex-id: ${secondNoteId}\n---\n\n# Public second`);
    const hidden = await create('PRIVATE_RANDOM_CANVAS_CARD', '# Private for canvas acceptance');
    const pixel = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAScY42YAAAAASUVORK5CYII=';
    const attachment = await app.vault.createBinary(`${folder}/Review attachment.png`, Uint8Array.from(Buffer.from(pixel, 'base64')).buffer);
    files.push(attachment);
    const canvasPicture = await app.vault.createBinary(`${folder}/Canvas-only picture.png`, Uint8Array.from(Buffer.from(pixel, 'base64')).buffer);
    files.push(canvasPicture);
    /** Construct standard Canvas nodes with the exact native rectangle used by the saved scale. */
    const card = (id, file, x, y) => ({id, type: 'file', file: file.path, x, y, width: 240, height: 100});
    const canvasPath = `${folder}/Selected research canvas.canvas`;
    const bytes = JSON.stringify({
      nodes: [card('home', first, -520, 82), card('second', second, 170, -150), card('private', hidden, 680, -200),
        {id: 'comment', type: 'text', text: '## Canvas commentary\n\n**Reviewed prose**\n\n![[PRIVATE_RANDOM_CANVAS_IMAGE.png]]\n\n![[Canvas-only picture.png]]\n\n![Tiny Desk Concert|100](https://youtu.be/5-UCY71UzSM)',
          x: 560, y: 250, width: 338, height: 222, kplex: {folded: true, textLinkOffset: {x: -200, y: 100}}}],
      edges: [{id: 'public-edge', fromNode: 'home', toNode: 'second', label: 'Published route', toEnd: 'arrow'},
        {id: 'private-edge', fromNode: 'second', toNode: 'private', label: 'PRIVATE_RANDOM_CANVAS_EDGE'},
        {id: 'comment-edge', fromNode: 'comment', toNode: 'home', fromSide: 'bottom', toSide: 'right', label: 'Comment'}],
      thirdParty: {secret: 'PRIVATE_RANDOM_CANVAS_METADATA'},
      kplex: {view: 'elastic', version: 1, id: canvasId, scale: 2, attention: 'home',
        seeds: ['home', 'second', 'private', 'comment'], frontiers: [], hiddenCards: [], hiddenEdges: [], projectedEdges: [], suppressed: [], suppressedEdges: []},
    });
    const canvas = await app.vault.create(canvasPath, bytes);
    const unselected = await app.vault.create(`${folder}/Unselected native canvas.canvas`, '{"nodes":[],"edges":[]}');
    files.push(canvas, unselected);
    plugin.settings.pinnedNodes = [first.path, {kind: 'elastic-canvas', path: unselected.path}, {kind: 'elastic-canvas', path: canvas.path}, second.path];
    /** Wait for the notes' native metadata. Publication owns the separate graph-readiness decision. */
    const metadataReady = () => [first, second, hidden].every(file => app.metadataCache.getFileCache(file))
      && app.metadataCache.getFirstLinkpathDest('Review attachment.png', first.path) === attachment
      && app.metadataCache.getFirstLinkpathDest('Canvas-only picture.png', canvas.path) === canvasPicture
      && app.metadataCache.isCacheClean?.() !== false;
    await until(metadataReady, 'Saved canvas fixture metadata did not settle');
    const missingCanvas = `${folder}/Renamed canvas.canvas`;
    plugin.settings.publishProfiles = {version: 1, profiles: [{version: 1, id: crypto.randomUUID(), title: 'Owned publication', entryPath: first.path,
      uuidProperty: 'kplex-id', include: [{kind: 'note', path: first.path}, {kind: 'note', path: second.path}], exclude: [],
      includePaths: [], excludePaths: [], properties: [], aliases: false, fullText: false, includeMedia: true, theme: false, canvasPaths: [missingCanvas]}]};
    app.commands.executeCommandById('k-plex:kplex-publish-static-site');
    await until(modal, 'Publish did not open');
    c.progress = {phase: 'missing-canvas-review'};
    for (let attempt = 0; attempt < 4; attempt++) {
      await until(metadataReady, 'Native attachment metadata did not settle');
      await stepTo('content');
      await stepTo('review');
      await until(() => !plugin.publishModal.work, 'The missing Canvas review did not finish');
      if (plugin.publishModal.prepareAvailable) {
        await click('publish.prepare');
        await until(() => !plugin.publishModal.work, 'The requested review did not finish');
      }
      const owner = plugin.publishModal;
      c.progress = {phase: 'missing-canvas-review', status: status(), attempt: attempt + 1,
        canvases: owner.canvases?.findings.length, assets: owner.media?.assets.length, issues: owner.review?.issues.map(issue => issue.code)};
      if (owner.canvases && owner.graph?.isCurrent()) break;
    }
    const canvasIssue = () => [...modal().querySelectorAll('[data-publish-review="elastic-canvases"] .setting-item')]
      .find(row => row.textContent.includes('Renamed canvas.canvas'));
    const attachments = () => [...modal().querySelectorAll('[data-publish-step="review"] details')]
      .find(group => group.querySelector('summary')?.textContent.startsWith(translate('publish.assets')));
    check(status() === translate('publish.canvasReviewBlocked') && canvasIssue()?.textContent.includes(translate('publish.elasticCanvasUnavailable')),
      'A missing canvas must show an actionable Canvas warning instead of drawing instructions · ' + JSON.stringify(c.progress));
    check(attachments()?.textContent.includes(attachment.name) && attachments()?.querySelector('.checkbox-container'),
      'A missing canvas hid the attachment approval controls');
    check(!readyReview() && !button('publish.continue'), 'A selected unavailable canvas must not silently disappear from the export');
    canvasIssue().querySelector('button').click();
    await until(readyReview, 'Removing a missing canvas did not restore the review');
    await stepTo('reader');
    cases.push('A missing canvas kept attachment approval visible and could be removed from Review before continuing');
    await stepTo('selection');
    c.progress = {phase: 'elastic-entry-choice'};
    setting('publish.entry').querySelector('button').click();
    const chooserInput = () => document.querySelector('.prompt-input');
    await until(chooserInput, 'The entry chooser did not open');
    chooserInput().value = 'Selected research canvas';
    chooserInput().dispatchEvent(new Event('input', {bubbles: true}));
    const row = () => [...document.querySelectorAll('.kplex-action-picker-row')].find(item => item.textContent.includes(canvasPath));
    await until(row, 'The actual saved canvas did not appear in the chooser');
    chooserInput().focus();
    for (const type of ['keyDown', 'keyUp']) win.webContents.sendInputEvent({type, keyCode: 'Enter'});
    await until(() => setting('publish.entry')?.textContent.includes(canvasPath), 'Choosing a Canvas entry did not retain its exact path');
    await stepTo('content');
    check(modal().querySelector('[data-publish-selection="elastic-canvases"]')?.textContent.includes(canvasPath),
      'Choosing a Canvas entry did not also admit it to the Canvas review');
    c.progress = {phase: 'elastic-canvas-review'};
    const owner = plugin.publishModal, captureGraph = owner.captureGraph;
    const refreshedBytes = bytes + '\n';
    let updated = false;
    owner.captureGraph = async function (...args) {
      if (!updated) {
        updated = true;
        await app.vault.modify(canvas, refreshedBytes);
      }
      return captureGraph.apply(this, args);
    };
    /** Observe the owner settling before retrying a review invalidated by native publications. */
    const reviewSettled = () => currentStep() === 'review' && !plugin.publishModal?.work;
    try {
      for (let attempt = 0; attempt < 4 && !readyReview(); attempt++) {
        await until(metadataReady, 'Native metadata did not settle before Canvas review');
        await stepTo('content');
        await click('publish.preview');
        await until(reviewSettled, 'Canvas publication review did not settle', 125_000);
        if (button('publish.prepare')) await click('publish.prepare');
        await until(reviewSettled, 'Requested Canvas publication graph did not settle', 125_000);
        c.progress = {phase: 'elastic-canvas-review', attempt: attempt + 1, status: owner.statusText,
          issues: owner.review?.issues.map(issue => issue.code), noteIds: owner.review?.changes.length, graphCurrent: owner.graph?.isCurrent()};
        if (owner.statusText === translate('publish.stale')) cases.push('A saved Canvas change invalidated its open publication review');
      }
      check(updated && readyReview(), 'A fresh Canvas publication review remained unavailable · ' + JSON.stringify(c.progress));
      check(cases.includes('A saved Canvas change invalidated its open publication review'), 'Changed Canvas bytes left the previous review writable');
    } finally {owner.captureGraph = captureGraph;}
    const canvasReview = () => modal().querySelector('[data-publish-review="elastic-canvases"]');
    canvasReview()?.querySelector('summary')?.click();
    await until(() => canvasReview()?.textContent.includes(canvasPath), 'Review did not identify the selected canvas');
    await until(() => setting('publish.canvasText'), 'Review did not offer consent for canvas-only text');
    check(!owner.includeCanvasText && owner.canvases.canvases.every(canvas => canvas.cards.every(card => card.html === undefined)),
      'Canvas-only text was included without consent');
    const canvasAssetRow = () => [...modal().querySelectorAll('[data-publish-step="review"] .setting-item')]
      .find(row => row.querySelector('a[data-href]')?.dataset.href === canvasPicture.path);
    check(!canvasAssetRow(), 'An image from an unapproved Canvas card appeared in the attachment review');
    setting('publish.canvasText').querySelector('.checkbox-container').click();
    await until(() => owner.includeCanvasText && owner.canvases.canvases.some(canvas =>
      canvas.cards.some(card => card.html?.includes('<strong>Reviewed prose</strong>'))), 'Canvas-only text did not reach review after consent');
    await until(canvasAssetRow, 'The Canvas-only image did not reach the normal attachment review');
    check(!owner.approvedMedia.has(canvasPicture.path), 'Opting in to Canvas prose approved its image automatically');
    canvasAssetRow().querySelector('.checkbox-container').click();
    check(owner.approvedMedia.has(canvasPicture.path) && !owner.approvedMedia.has(attachment.path), 'Canvas image approval selected unrelated files');
    c.progress = {phase: 'elastic-canvas-export'};
    await stepTo('reader');
    setting('publish.includePins').querySelector('.checkbox-container').click();
    await stepTo('export');
    check(button('publish.export').disabled && button('publish.exportOffline').disabled, 'Canvases must wait for a compatible reader pack');
    const earlierPack = JSON.parse(fs.readFileSync(c.pack, 'utf8'));
    delete earlierPack.canvasPins;
    choosePack(JSON.stringify(earlierPack));
    await until(() => status() === translate('publish.canvasPinsPack'), 'A pre-canvas-pin pack was not recognized');
    check(button('publish.export').disabled && button('publish.exportOffline').disabled, 'An older pack would silently omit the canvas pin');
    const textlessPack = JSON.parse(fs.readFileSync(c.pack, 'utf8'));
    delete textlessPack.canvasText;
    delete textlessPack.canvasVideos;
    delete textlessPack.canvasVideoModes;
    delete textlessPack.canvasImages;
    choosePack(JSON.stringify(textlessPack));
    await until(() => status() === translate('publish.canvasTextReader'), 'A pre-canvas-text pack was not recognized');
    check(button('publish.export').disabled && button('publish.exportOffline').disabled, 'An older pack would omit canvas-only text');
    const olderVideoPack = JSON.parse(fs.readFileSync(c.pack, 'utf8'));
    delete olderVideoPack.canvasVideoModes;
    choosePack(JSON.stringify(olderVideoPack));
    await until(() => status() === translate('publish.canvasVideoReader'), 'A click-to-play reader pack was not recognized');
    check(button('publish.export').disabled && button('publish.exportOffline').disabled, 'An older reader would ignore the export format for canvas videos');
    const imagelessPack = JSON.parse(fs.readFileSync(c.pack, 'utf8'));
    delete imagelessPack.canvasImages;
    choosePack(JSON.stringify(imagelessPack));
    await until(() => status() === translate('publish.canvasImageReader'), 'A pre-image reader pack was not recognized');
    check(button('publish.export').disabled && button('publish.exportOffline').disabled, 'An older pack would omit the approved Canvas image');
    await loadPack();
    const {manifest} = await saveSite('elastic-static');
    const publicCanvas = manifest.canvases?.[0];
    check(manifest.canvases?.length === 1 && publicCanvas.id === canvasId && publicCanvas.title === canvas.basename,
      'The selected canvas was missing or an unselected canvas was included');
    check(manifest.canvasDefaults?.view === 'elastic' && manifest.canvasDefaults.canvas === canvasId && manifest.entry === firstNoteId,
      'A Canvas entry did not set the correct reader destination');
    check(JSON.stringify(manifest.pins) === JSON.stringify([firstNoteId, secondNoteId])
      && JSON.stringify(manifest.canvasPins) === JSON.stringify([{id: canvasId, position: 1}]), 'The selected pin was missing or out of order');
    check(JSON.stringify(publicCanvas.cards.filter(card => card.node).map(({node, x, y}) => [node, x, y]))
      === JSON.stringify([[firstNoteId, -200, 66], [secondNoteId, 145, -50]]),
      'Static export changed published identities or the saved spatial layout');
    check(publicCanvas.edges.length === 2 && publicCanvas.edges[0].label === 'Published route' && publicCanvas.edges[0].toEnd === 'arrow',
      'Static export lost the approved connection or included a private edge');
    const text = publicCanvas.cards.find(card => card.html !== undefined), textEdge = publicCanvas.edges.find(edge => edge.from === text?.id);
    const img = /<img src="\.\/(assets\/[a-f0-9]{64}\.png)"/.exec(text?.html ?? '')?.[1];
    check(img && manifest.resources.filter(resource => resource.path.startsWith('assets/')).map(resource => resource.path).join() === img,
      'The export did not include exactly the approved Canvas-only image');
    check(text?.html.includes('<strong>Reviewed prose</strong>') && text.html.includes('youtube.com/embed/5-UCY71UzSM') && text.x === 464.5 && text.y === 130.5
      && text.width === 338 && text.height === 222 && text.fold?.height === 40 && text.fold.folded
      && textEdge?.fromSide === 'bottom' && textEdge?.toSide === 'right', 'Static export lost canvas-only text or its Elastic presentation');
    check(!JSON.stringify(manifest).includes('PRIVATE_RANDOM_CANVAS') && !JSON.stringify(manifest).includes(canvasPath),
      'The public manifest includes a private canvas value');
    const html = path.join(c.directory, 'selected-elastic.html');
    selectDestination(async () => ({canceled:true}), {save: async () => ({canceled:false, filePath:html})});
    await click('publish.exportOffline');
    await until(() => !plugin.publishModal.work && fs.existsSync(html), 'The native offline HTML did not finish');
    const offline = fs.readFileSync(html, 'utf8');
    const encodedManifest = /data-kplex-resource="publication\.json">([A-Za-z0-9+/=]+)<\/script>/.exec(offline)?.[1];
    check(encodedManifest, 'The offline HTML is missing its embedded manifest');
    const offlineManifest = JSON.parse(Buffer.from(encodedManifest, 'base64').toString('utf8'));
    check(JSON.stringify(offlineManifest.canvases) === JSON.stringify(manifest.canvases), 'The offline HTML changed the selected canvas');
    check(JSON.stringify(offlineManifest.canvasPins) === JSON.stringify(manifest.canvasPins), 'The offline HTML omitted the selected canvas pin');
    const splitFiles = await saveFolder('elastic-offline', 'offline-folder');
    const splitManifest = JSON.parse(splitFiles.get('publication.json').toString('utf8'));
    check(splitFiles.has(img) && JSON.stringify(splitManifest.canvases) === JSON.stringify(manifest.canvases),
      'The offline folder lost the Canvas image or changed the reviewed card markup');
    check(await app.vault.read(canvas) === refreshedBytes, 'Publishing changed the saved Canvas document');
    return {cases: [...new Set(cases), 'Canvas entry, YouTube and approved Canvas image exported to hosted, offline HTML and offline folder formats',
      'Export kept the selected canvas pin in order and excluded the unselected pin'],
      canvas: {nodes: publicCanvas.cards.length, edges: publicCanvas.edges.length}, offline: html};
  };
  try {
    check(plugin && app.vault.getFiles().length < 1000, 'An initialized Small vault is required');
    if (c.help || c.drawing) {
      check(typeof renderEmbed === 'function', 'Stage an Excalidraw build exposing renderMarkdownDrawingEmbed before running this lane');
      Object.defineProperty(automate, eaMethod, {configurable:true, value:async function (reference, options) {
        const result = await renderEmbed.call(this, reference, options);
        if (result?.kind === options.format) eaFormats.add(result.kind);
        return result;
      }});
    }
    win.restore();win.show();win.focus();win.webContents.focus();
    if (c.help && c.publishMenu) return await helpPublishMenu();
    if (c.help) return await (c.siteParents ? helpSiteParents() : helpPublication());
    parent = await app.vault.createFolder(folder);
    if (c.elasticOnly) return await publishElastic();
    const guideId = '5a6cc009-ad52-4744-a541-725bd4aac8a6';
    const sentinel = 'KPLEX_PRIVATE_PUBLISH_8025';
    const picturePath = `${folder}/Example.png`;
    const svgPath = `${folder}/Stopwatch.svg`;
    const pixel = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jN2sAAAAASUVORK5CYII=';
    picture = await app.vault.createBinary(picturePath, Uint8Array.from(Buffer.from(pixel, 'base64')).buffer);
    const stopwatch = fs.existsSync(c.stopwatch) ? fs.readFileSync(c.stopwatch)
      : Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8"/></svg>');
    pictureSvg = await app.vault.createBinary(svgPath, Uint8Array.from(stopwatch).buffer);
    const homeText = `# Welcome\n\nSee [[${folder}/Guide|Reader guide]] and [[${folder}/${sentinel}]].\n\nSafe body marker.\n\n![[${picturePath}]]\n\n![[${svgPath}]]`;
    const childField = plugin.settings.hierarchy.children[0];
    check(childField, 'A known native child-field configuration is required');
    const childDefinition = childField.toLowerCase().replace(/\s+/g, '-').trim();
    // Imported styles may carry a null marker to suppress one endpoint. The web format uses "none".
    plugin.settings.hierarchyLinkStyles = {...previousLinkStyles, [childDefinition]: {
      ...previousLinkStyles[childDefinition], showLabel: true, startArrowHead: null, endArrowHead: 'triangle',
    }};
    const sideRefs = c.drawing ? `\n\n![[${folder}/Two-sided drawing|180]]\n\n![[${folder}/Embed Markdown drawing]]\n\n![[${folder}/Embed Markdown drawing#^as-image|125]]\n\n![[${folder}/Two-sided drawing#Authored heading]]\n\n![[${folder}/Two-sided drawing#Drawing]]` : '';
    const home = await create('Home', homeText), guide = await create('Guide', `---\nkplex-id: ${guideId}\n${JSON.stringify(childField)}: ${JSON.stringify(`[[${folder}/Home]]`)}\n---\n# Guide\n\nPublished guide text.${sideRefs}`);
    const hidden = await create(sentinel, `---\nkplex-id: c777cb08-b740-46cb-8168-28fbad70ea67\n---\n${sentinel} in private body.`);
    const drawingId = 'a6c3c02f-1d14-43ae-b4da-5257760834cb';
    const twoSidedId = 'a6c3c02f-1d14-43ae-b4da-5257760834cc', embedMarkdownId = 'a6c3c02f-1d14-43ae-b4da-5257760834cd';
    if (c.drawing) {
      const automation = window.ExcalidrawAutomate?.getAPI();
      check(automation, 'Real Excalidraw companion is required for this lane');
      try {
        const element = automation.getElement(automation.addRect(12, 12, 100, 50));
        element.link = `[[${folder}/Guide#Guide]]`;
        const pictureId = await automation.addImage(40, 100, pictureSvg, false, false);
        check(pictureId, 'Companion could not attach the local SVG fixture');
        const name = await automation.create({filename: 'Publication diagram', foldername: folder, silent: true,
          frontmatterKeys: {'excalidraw-plugin': 'parsed', 'kplex-id': drawingId}});
        drawing = app.vault.getFileByPath(name);
        check(drawing?.path.startsWith(folder + '/'), 'Companion drawing escaped the owned fixture');
        files.push(drawing);
        plugin.index.insertCreatedFile(drawing);
        releases.push(plugin.index.acquireSemanticDemand(drawing.path));
      } finally {automation.destroy();}
      const twoSidedAutomation = window.ExcalidrawAutomate.getAPI();
      try {
        const frame = twoSidedAutomation.addFrame(0, 0, 180, 100, 'Publish inset');
        const included = twoSidedAutomation.addRect(22, 20, 32, 28);
        twoSidedAutomation.getElement(included).frameId = frame;
        const neighbour = twoSidedAutomation.addRect(64, 28, 20, 20);
        twoSidedAutomation.getElement(neighbour).frameId = frame;
        twoSidedAutomation.addToGroup([included, neighbour]);
        twoSidedAutomation.addRect(410, 180, 45, 50);
        const source = `${folder}/Two-sided drawing`;
        const plaintext = `# Authored heading\n\nTwo-sided Markdown marker.\n\n![[${source}|176x100]]\n\n![[#^as-image,padding=4|165]]\n\n![[#^frame=|155]]\n\n![[#^clippedframe=Publish inset|145]]\n\n![[#^group=${included}|135]]\n\n![[#^area=${included},padding=0|115]]\n\n![[#^frame=Publish inset|105]]`;
        const name = await twoSidedAutomation.create({exactPath: `${source}.md`, silent: true, plaintext,
          frontmatterKeys: {'excalidraw-plugin': 'parsed', 'excalidraw-open-md': true, 'excalidraw-thumbnail': 'Publish inset', 'kplex-id': twoSidedId}});
        twoSided = app.vault.getFileByPath(name);
      } finally {twoSidedAutomation.destroy();}
      const embedAutomation = window.ExcalidrawAutomate.getAPI();
      try {
        embedAutomation.addRect(0, 0, 90, 50);
        const name = await embedAutomation.create({exactPath: `${folder}/Embed Markdown drawing.md`, silent: true,
          plaintext: 'Embedded Markdown side marker.', frontmatterKeys: {'excalidraw-plugin': 'parsed', 'excalidraw-embed-md': true, 'kplex-id': embedMarkdownId}});
        embedMarkdown = app.vault.getFileByPath(name);
      } finally {embedAutomation.destroy();}
      for (const file of [twoSided, embedMarkdown]) {
        check(file?.path.startsWith(folder + '/'), 'Two-sided companion fixture escaped the owned folder');
        files.push(file);
        plugin.index.insertCreatedFile(file);
        releases.push(plugin.index.acquireSemanticDemand(file.path));
      }
    }
    await until(() => files.every(file => app.metadataCache.getFileCache(file)) && app.metadataCache.isCacheClean?.() !== false,
      'Fixture metadata did not settle');
    if (twoSided) {
      const automation = window.ExcalidrawAutomate.getAPI(), saved = await app.vault.read(twoSided);
      try {
        const options = {drawingThumbnail: true, withBackground: false, withTheme: true};
        const source = await automation.getSceneFromFile(twoSided);
        const native = await automation.createSVG(twoSided.path, false, options, undefined, 'light', 4);
        const full = await automation.createSVG(twoSided.path, false, {...options, drawingThumbnail: false}, undefined, 'light', 4);
        nativeThumbnail = {raw: /^excalidraw-thumbnail: *(.*)$/m.exec(saved)?.[1],
          property: app.metadataCache.getFileCache(twoSided)?.frontmatter?.['excalidraw-thumbnail'],
          frames: source.elements.filter(element => element.type === 'frame').map(({name, width, height}) => ({name, width, height})),
          native: native?.getAttribute('viewBox'), full: full?.getAttribute('viewBox')};
        check(nativeThumbnail.raw && nativeThumbnail.property === 'Publish inset' && nativeThumbnail.frames.some(frame => frame.name === 'Publish inset'),
          `Invalid native thumbnail fixture ${JSON.stringify(nativeThumbnail)}`);
      } finally {automation.destroy();}
    }
    c.progress = {phase: 'open', cases};
    plugin.settings.publishProfiles = {version: 1, profiles: [{version: 1, id: crypto.randomUUID(), title: 'Owned publication', entryPath: home.path,
      uuidProperty: 'kplex-id', include: [{kind: 'folder', path: folder, recursive: true}], exclude: [{kind: 'note', path: hidden.path}],
      includePaths: [], excludePaths: [], properties: [childField], aliases: false, fullText: true, includeMedia: true, theme: true}]};
    app.commands.executeCommandById('k-plex:kplex-publish-static-site');
    await until(modal, 'Command did not open the shared modal');
    check(button('publish.allVaultNotes') && !button('publish.export') && !button('publish.cancelWork') && !modal().querySelector('input[type=file]'),
      'Setup should offer all vault notes and defer pack/export actions');
    const idRow = setting('publish.idProperty');
    check(idRow?.compareDocumentPosition(modal().querySelector('.kplex-publish-rules')) & Node.DOCUMENT_POSITION_FOLLOWING,
      'The note ID property belongs before the selection rules');
    await until(() => modal().querySelector(`[aria-label="${translate('publish.propertyName')}"]`), 'Public property suggestions did not render');
    const selector = modal().querySelector('.kplex-publish-rules select');
    await until(() => modal().querySelector(`[aria-label="${translate('publish.ruleNote')}"]`), 'The note rule picker did not appear before Add');
    selector.value = 'predicate';
    selector.dispatchEvent(new Event('change', {bubbles: true}));
    await until(() => modal().textContent.includes(translate('publish.conditionHelp')), 'Property condition had no concrete example');
    await click('publish.allVaultNotes');
    check(plugin.publishModal.draft.include.some(rule => rule.kind === 'folder' && rule.path === '/' && rule.recursive),
      'All vault notes did not select the recursive vault root');
    await stepTo('content');
    const sections = modal().querySelector('.kplex-publish-sections');
    const include = modal().querySelector('[data-publish-selection="include"]');
    const properties = modal().querySelector('[data-publish-selection="properties"]');
    const selectionFollowsControls = element => element.querySelector('.kplex-publish-setup-actions').compareDocumentPosition(
      element.querySelector('.kplex-publish-selected')) & Node.DOCUMENT_POSITION_FOLLOWING;
    check(selectionFollowsControls(include) && selectionFollowsControls(properties) && properties.firstElementChild.tagName === 'H3',
      'Selection lists must follow the controls under section headings');
    const property = properties.querySelector('input[role=combobox]');
    const propertyField = property.closest('.kplex-publish-choice');
    check(propertyField && !propertyField.querySelector('.kplex-search-icon'), 'The property suggestion included a search icon');
    const width = propertyField.getBoundingClientRect().width;
    check(width > 0 && property.getBoundingClientRect().width >= width - 50, 'The authored property field did not fill the row');
    property.scrollIntoView({block: 'center'});
    const beforeProperty = sections.scrollTop;
    Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(property, 'publish-fixture-field');
    property.dispatchEvent(new InputEvent('input', {bubbles: true}));
    await click('publish.addProperty');
    check(properties.querySelector('.kplex-publish-selected').textContent.includes('publish-fixture-field'), 'The public property was not added');
    check(Math.abs(sections.scrollTop - beforeProperty) <= 1, 'Adding a public property moved the setup scroll position');
    const addedProperty = [...properties.querySelectorAll('.kplex-publish-selected .setting-item')].find(row => row.textContent.includes('publish-fixture-field'));
    addedProperty.querySelector('button').click();
    check(Math.abs(sections.scrollTop - beforeProperty) <= 1, 'Removing a public property moved the setup scroll position');
    cases.push('Full-width suggestion controls, selection order and stable add/remove scroll positions were verified in the desktop form');
    for (const [width, mode] of [[1000, 'light'], [630, 'dark']]) {
      win.setSize(width, 760);
      document.body.classList.toggle('theme-light', mode === 'light'); document.body.classList.toggle('theme-dark', mode === 'dark');
      await wait(200);
      check(sections.scrollWidth <= sections.clientWidth + 1, 'Publish setup overflows horizontally');
      const field = properties.querySelector('input[role=combobox]'), position = field?.closest('.setting-item')?.getBoundingClientRect();
      check(position && field.getBoundingClientRect().width > position.width / 2, 'Property suggestions shrink unexpectedly in the narrower form');
      fs.writeFileSync(path.join(c.directory, `setup-${mode}-${width}.png`), (await win.webContents.capturePage()).toPNG());
    }
    win.setBounds(bounds);
    document.body.classList.toggle('theme-light', theme.light); document.body.classList.toggle('theme-dark', theme.dark);
    plugin.publishModal.close();
    app.commands.executeCommandById('k-plex:kplex-publish-static-site');
    await until(modal, 'The original saved profile did not reopen');
    await stepTo('content');
    check(button('publish.save')?.disabled === true, 'An unchanged saved profile offered to save again');
    c.progress = {phase: 'profile-and-privacy-preview', cases};
    await click('publish.preview');
    await until(() => button('publish.applyIds') && !button('publish.applyIds').disabled, 'UUID review is absent');
    const idAction = button('publish.applyIds');
    const idHelp = document.getElementById(idAction.getAttribute('aria-describedby'));
    check(idAction.closest('.kplex-form-actions') && idHelp?.textContent === translate('publish.idsPending'),
      'The ID action must explain reindexing before editing the selected notes');
    check(await app.vault.read(home) === homeText, 'Opening or previewing wrote a note');
    check(app.metadataCache.getFileCache(guide)?.frontmatter?.['kplex-id'] === guideId, 'Existing UUID changed before approval');
    check(!button('publish.export') && !button('publish.exportOffline') && !button('publish.cancelWork') && !modal().querySelector('input[type=file]'),
      'Preview offered export before note ID approval');
    cases.push('Saved private profile and preview left all note bytes unchanged');
    c.progress = {phase: 'uuid-consent', cases};
    await click('publish.applyIds');
    await until(() => status() === translate('publish.idsApplied'), 'Native ID writes did not settle');
    const reviewedId = app.metadataCache.getFileCache(home)?.frontmatter?.['kplex-id'];
    check(typeof reviewedId === 'string' && reviewedId.length === 36, 'Blank frontmatter did not acquire a saved UUID');
    check((await app.vault.read(home)).trimEnd().endsWith(homeText), 'Native frontmatter write changed the authored Markdown body');
    check(app.metadataCache.getFileCache(guide)?.frontmatter?.['kplex-id'] === guideId, 'Existing UUID changed after approval');
    cases.push('Explicit approval assigned one ID through native FileManager and preserved existing content');
    c.progress = {phase: 'runtime-and-graph', cases};
    const publishing = plugin.publishModal;
    const graph = publishing.captureGraph;
    const graphProgress = [];
    const beforeGraph = {mode: plugin.index.isOnDemandMode() ? 'on-demand' : 'eager',
      diagnostics: plugin.index.getSemanticPreparationDiagnostics()};
    publishing.captureGraph = async function (scope, signal, allowPreparation, report) {
      const progress = update => {graphProgress.push(update);report?.(update);};
      try {const result = await graph.call(this, scope, signal, allowPreparation, progress);c.progress.graph = 'captured';return result;}
      catch(error){
        c.progress.graph = {error: String(error), authority: plugin.index.sourceAcquisition.hasSemanticDependencies(),
          coverage: files.map(file => ({name: file.basename, ...plugin.index.viewScopeCoverage(file.path)})),
          diagnostics: plugin.index.getSemanticPreparationDiagnostics()};
        throw error;
      }
    };
    const index = plugin.index;
    const originalCoverage = index.viewScopeCoverage, originalPreparation = index.preparePublicationAuthority;
    const originalStatus = publishing.ports.indexStatus;
    const progressListeners = new Set();
    const hydration = translate('index.statusLoadingCache');
    let activeLabels = hydration, preparationRequests = 0, releaseHeldPreparation;
    const heldPreparation = new Promise(resolve => {releaseHeldPreparation = resolve;});
    publishing.ports.indexStatus = {
      read: () => ({activeWork:true, label:activeLabels}),
      subscribe(listener) {progressListeners.add(listener);return () => progressListeners.delete(listener);},
    };
    // Simulate incomplete coverage on the edited note until explicit consent reaches the real preparation owner.
    index.viewScopeCoverage = function (filePath) {
      const coverage = originalCoverage.call(this, filePath);
      return filePath === home.path && preparationRequests < 2 ? {...coverage, complete: false} : coverage;
    };
    index.preparePublicationAuthority = function (current) {
      preparationRequests++;
      if (preparationRequests === 1) return heldPreparation;
      return originalPreparation.call(this, current);
    };
    try {
      await click('publish.preview');
      await until(() => button('publish.prepare'), 'Incomplete coverage did not ask for approval');
      const action = button('publish.prepare'), help = document.getElementById(action.getAttribute('aria-describedby'));
      check(preparationRequests === 0, 'Preview started relationship preparation without approval');
      check(action.closest('.kplex-form-actions') && help?.textContent === translate('publish.prepareHelp')
        && !status()?.includes(translate('publish.prepareHelp')), 'The relationship check needs one explanation and a footer action');
      for (const [width, mode] of [[1000, 'light'], [630, 'dark']]) {
        win.setSize(width, 760);
        document.body.classList.toggle('theme-light', mode === 'light'); document.body.classList.toggle('theme-dark', mode === 'dark');
        await wait(200);
        const description = help.getBoundingClientRect(), control = action.getBoundingClientRect();
        check(description.width > 0 && description.height > 0 && control.top >= description.bottom,
          'The review action overlaps its explanation');
        check(sections.scrollWidth <= sections.clientWidth + 1, 'The review overflows horizontally');
        fs.writeFileSync(path.join(c.directory, `review-relationships-${mode}-${width}.png`), (await win.webContents.capturePage()).toPNG());
      }
      await click('publish.prepare');
      const activity = () => modal()?.querySelector('[data-publish-index-activity]');
      await until(() => preparationRequests === 1, 'The fixture did not hold the approved review');
      check(activity()?.textContent === hydration && button('publish.cancelReview'),
        'The pending review did not display the index activity and Stop review');
      const urls = translate('indexing.urlsProgress', {processed:4, total:12});
      activeLabels = [hydration, urls].join('\n');
      for (const listener of progressListeners) listener();
      check(activity().textContent === activeLabels && getComputedStyle(activity()).whiteSpace === 'pre-line'
        && activity().parentElement.textContent.includes(translate('publish.waitingForIndex')),
      'The review did not explain its wait and show simultaneous index activity');
      fs.writeFileSync(path.join(c.directory, 'review-index-wait.png'), (await win.webContents.capturePage()).toPNG());
      await click('publish.cancelReview');
      await until(() => !publishing.work && status() === translate('publish.reviewCancelled'), 'Stop review did not end the wait');
      check(progressListeners.size === 0 && !readyReview() && preparationRequests === 1, 'Stopping review leaked an index subscription or retried preparation');
      releaseHeldPreparation(false);
      await click('publish.preview');
      await until(() => button('publish.prepare'), 'A fresh review did not offer to check vault relationships');
      await click('publish.prepare');
      await until(() => !publishing.work, 'The approved relationship check did not finish', 130_000);
      check(preparationRequests === 2 && progressListeners.size === 0, 'The retry must request preparation once and retire the listener');
      check(index.isOnDemandMode() === (beforeGraph.mode === 'on-demand'), 'Publication changed the indexing mode');
      cases.push('Publication explains ID reindexing and checks incoming relationships only on approval. The review action fits at both tested widths.');
    } finally {
      releaseHeldPreparation(false);
      index.viewScopeCoverage = originalCoverage; index.preparePublicationAuthority = originalPreparation;
      publishing.ports.indexStatus = originalStatus;
      win.setBounds(bounds);
      document.body.classList.toggle('theme-light', theme.light); document.body.classList.toggle('theme-dark', theme.dark);
    }
    if (!readyReview()) {
      check(status() === translate('publish.stale'), 'The approved relationship check failed: ' + JSON.stringify(c.progress.graph));
      // The first audit can finish while Obsidian is still publishing metadata from the ID edit.
      await until(() => !plugin.index.hasActiveSourcePreparation() && app.metadataCache.isCacheClean?.() !== false,
        'The source changes after ID approval did not settle');
      await click('publish.preview');
      await awaitReviewedSite();
    }
    check(graphProgress.some(update => update.phase === 'notes' && update.done === 2 && update.total === 2),
      'Publication did not report progress through the selected notes');
    cases.push('Publication shows simultaneous index activity while waiting, stops on request, and reports selected-note counts on retry.');
    await stepTo('export');
    check(button('publish.export') && button('publish.exportOffline')?.disabled && button('publish.exportOfflineFolder')?.disabled
      && !button('publish.cancelWork'), 'Offline export became available before pack verification');
    await loadPack();
    await click('publish.packRemove');
    check(!packReady() && !publishing.runtimeFor('offline') && button('publish.packChooseFile') && button('publish.packDownload')
      && document.activeElement === button('publish.packDownload'), 'Removing the pack did not restore acquisition controls and focus');
    choosePack('invalid runtime JSON');
    await until(() => !publishing.work && packFeedback()?.textContent.includes(translate('publish.packInvalid')),
      'An invalid runtime replacement did not explain the error beside the pack controls');
    check(!packReady() && !publishing.runtimeFor('offline'), 'An invalid pack enabled offline export');
    choosePack(fs.readFileSync(c.pack));
    await until(() => packReady() && packFeedback().textContent.includes('kplex-web-runtime.json')
      && !packFeedback().textContent.includes(translate('publish.packInvalid')),
    'A valid replacement did not clear the error and identify the new runtime file');
    if (drawing) check(button('publish.export')?.disabled && modal().textContent.includes(svgPath),
      'The review offered to publish a drawing before its exact embedded SVG was approved');
    await stepTo('review');
    const attachment = [...modal().querySelectorAll('[data-publish-step="review"] .setting-item')].find(row =>
      row.querySelector('.setting-item-name')?.textContent === picturePath);
    const approval = attachment?.querySelector('.checkbox-container');
    check(approval && !approval.classList.contains('is-enabled'), 'Referenced media must appear unapproved in preview');
    approval.click();
    await click('publish.selectAllAttachments');
    check([...attachment.closest('details').querySelectorAll('.checkbox-container')].every(toggle => toggle.classList.contains('is-enabled')),
      'Select all did not enable every reviewed attachment');
    await click('publish.selectNoAttachments');
    check([...attachment.closest('details').querySelectorAll('.checkbox-container')].every(toggle => !toggle.classList.contains('is-enabled')),
      'Select none did not clear every reviewed attachment');
    await click('publish.selectAllAttachments');
    await stepTo('export');
    check(button('publish.export') && button('publish.exportOffline') && button('publish.exportOfflineFolder') && !button('publish.cancelWork'),
      'Completed preview did not reveal exactly the export actions');
    selectDestination(async () => ({canceled: true, filePaths: []}));
    await click('publish.export');
    await until(() => status() === translate('publish.exportCancelled') && button('publish.export'), 'Dismissing the picker did not return to the completed preview');
    cases.push('Setup and note IDs gate the review, and the runtime enables both offline formats');
    const failedOutput = path.join(c.directory, 'owned-invalid-attachment-publication');
    fs.mkdirSync(failedOutput);
    selectDestination(async () => ({canceled: false, filePaths: [failedOutput]}));
    await chooseMode('publish.siteRuntime', 'cdn');
    const readBinary = app.vault.readBinary;
    app.vault.readBinary = function (file) {
      return file === picture ? Promise.resolve(new Uint8Array([0]).buffer) : readBinary.call(this, file);
    };
    try {
      await click('publish.export');
      await until(() => !publishing.work && exportError(), 'Conversion failure did not show an export alert');
      const expected = translate('publish.exportInvalidMedia', {path: picturePath});
      check(exportError().textContent === expected && exportError().getAttribute('role') === 'alert'
        && !modal().querySelector('.kplex-form-actions [role="status"]').textContent,
      'Export should identify the failing attachment and how to proceed above the actions');
      check(packReady() && !fs.readdirSync(failedOutput).length, 'A conversion failure changed the runtime or wrote export files');
      for (const [width, mode] of [[1000, 'light'], [630, 'dark']]) {
        win.setSize(width, 760);
        document.body.classList.toggle('theme-light', mode === 'light'); document.body.classList.toggle('theme-dark', mode === 'dark');
        await wait(200);
        const alert = exportError().getBoundingClientRect(), action = button('publish.export').getBoundingClientRect();
        check(alert.height > 0 && action.top >= alert.bottom, 'The export alert overlaps the actions');
        check(sections.scrollWidth <= sections.clientWidth + 1, 'The runtime controls overflow their container');
        fs.writeFileSync(path.join(c.directory, `export-feedback-${mode}-${width}.png`), (await win.webContents.capturePage()).toPNG());
      }
      cases.push('A verified runtime replaces acquisition controls until removed. An invalid attachment during CDN site export is named above the actions and produces no files.');
    } finally {
      app.vault.readBinary = readBinary;
      win.setBounds(bounds);
      document.body.classList.toggle('theme-light', theme.light); document.body.classList.toggle('theme-dark', theme.dark);
    }
    await chooseMode('publish.siteRuntime', 'bundle');
    c.progress = {phase: 'native-export', cases};
    setting('publish.revealOnExport')?.querySelector('.checkbox-container')?.click();
    const {manifest, entries} = await saveSite('owned-publication');
    await until(() => openedOutputs.some(output => path.basename(output) === 'Owned publication'), 'Completed output did not auto-open the export folder');
    check(manifest.version === 2 && manifest.entry === reviewedId, 'Unexpected public entry');
    check(manifest.nodes.length === (drawing ? 5 : 2) && manifest.nodes.some(node => node.id === guideId), 'Selected documents split from private ones incorrectly');
    const child = manifest.relations.find(row => row.source === guideId && row.target === reviewedId && row.role === 'child'
      && row.relationType === 1 && row.definition === childDefinition);
    check(child
      && manifest.relations.some(row => row.source === reviewedId && row.target === guideId && row.role === 'parent' && row.relationType === 1),
    'Package did not preserve the native defined relation and inverse role');
    const reverse = child.direction === (plugin.settings.inverseArrowDirection ? 1 : 2);
    check(child.style?.startHead === (reverse ? 'triangle' : 'none') && child.style?.endHead === (reverse ? 'none' : 'triangle'),
      'Publication lost the legacy no-arrowhead override or swapped its endpoint');
    cases.push('Legacy null arrowheads exported as explicit none and retained the opposite triangle marker.');
    for (const [name, bytes] of entries) check(!name.includes(sentinel) && !bytes.includes(Buffer.from(sentinel)), 'Excluded sentinel leaked');
    check([...entries.keys()].some(name => name.startsWith('assets/') && name.endsWith('.png')), 'Approved referenced image was not carried into the site');
    check([...entries.keys()].some(name => name.startsWith('assets/') && name.endsWith('.svg')), 'Approved Stopwatch SVG was not carried into the site');
    check(entries.get(`notes/${reviewedId}.html`).includes(Buffer.from(`?node=${guideId}`)), 'Public link did not point to the selected UUID');
    if (drawing) {
      const svg = entries.get(manifest.nodes.find(node => node.id === drawingId)?.asset)?.toString('utf8');
      const html = entries.get(`notes/${drawingId}.html`)?.toString('utf8');
      check(svg?.includes(`../?node=${guideId}`) && html?.includes(`?node=${guideId}`), 'Real drawing did not preserve its published vector link');
      check(svg?.includes('<image') && /href="\.\/[a-f0-9]{64}\.svg"/.test(svg), 'Real drawing did not embed the verified companion SVG asset');
      cases.push('Unopened Excalidraw vector drawing kept the selected UUID link inside HTML and in the standalone SVG');
      const direct = manifest.nodes.find(node => node.id === twoSidedId);
      const directDoc = markup(entries.get(`notes/${twoSidedId}.html`));
      const figures = [...directDoc.querySelectorAll('figure[data-publication-drawing]')];
      check(direct && !direct.asset && directDoc.documentElement.textContent.includes('Two-sided Markdown marker.') && figures.length === 7,
        'Open as Markdown did not keep prose with only explicitly embedded image renditions');
      const [thumbnail, forced, full, clipped, group, area, frame] = figures.map(figureBox);
      check(thumbnail[2] > 0 && thumbnail[2] < 255 && forced[2] > 0 && forced[2] < 255 && full[2] > 400 && full[2] < 540
        && clipped[2] > 0 && clipped[2] < 255 && group[2] > 0 && group[2] < 140 && area[2] > 0 && area[2] < group[2]
        && frame[2] > 0 && frame[2] < 255,
      `Companion image variants lost crop/thumbnail geometry ${JSON.stringify({export: figures.map(figureBox), nativeThumbnail})}`);
      check(figures[0].getAttribute('data-publication-width') === '176' && figures[0].getAttribute('data-publication-height') === '100',
        'Authored drawing embed dimensions were lost');
      const guideDoc = markup(entries.get(`notes/${guideId}.html`));
      check(guideDoc.documentElement.textContent.includes('Embedded Markdown side marker.') && guideDoc.querySelector('figure[data-publication-width="125"] svg')
        && !guideDoc.documentElement.textContent.includes('compressed-json') && !guideDoc.documentElement.textContent.includes('Excalidraw Data'),
        'Markdown-side, as-image and hidden drawing-data fragment rules diverged');
      cases.push('Two-sided Markdown, self-images, embedded Markdown, dimensions, thumbnails, and explicit group, area and frame variants were verified');
    }
    cases.push('The fulfilled folder export contained every digest-verified resource without the private sentinel');
    c.progress = {phase: 'offline-export', cases};
    const autoReveal = setting('publish.revealOnExport')?.querySelector('.checkbox-container');
    check(autoReveal?.classList.contains('is-enabled'), 'Folder reveal did not default on');
    autoReveal.click();
    const placement = value => {
      const select = setting('publish.folderPlacement').querySelector('select');
      select.value = value;
      select.dispatchEvent(new Event('change', {bubbles:true}));
    };
    placement('root');
    const htmlDirectory = path.join(c.directory, 'owned-publication-offline');
    fs.mkdirSync(htmlDirectory);
    const htmlName = 'My offline copy.html', htmlPath = path.join(htmlDirectory, htmlName), sibling = path.join(htmlDirectory, 'keep.txt');
    fs.writeFileSync(htmlPath, 'Before overwrite');
    fs.writeFileSync(sibling, 'Keep alongside publication');
    let canceled = true, pickerCalls = 0, releaseOpen;
    const opener = new Promise(resolve => {releaseOpen = resolve;});
    selectDestination(async () => {throw Error('Offline HTML must use Save As');}, {
      save: async (owner, options) => {
        check(owner === win && options.suggestedName === 'Owned publication.html'
          && options.types[0].accept['text/html'].includes('.htm'), 'Save As lost its owner, suggested name or overwrite policy');
        pickerCalls++;
        return canceled ? {canceled: true} : {canceled: false, filePath: htmlPath};
      },
      openPath: async output => {
        openedOutputs.push(output);
        await opener;
        return '';
      },
    });
    const alreadyOpened = openedOutputs.length;
    try {
      await click('publish.exportOffline');
      await until(() => pickerCalls === 1 && status() === translate('publish.exportCancelled') && !plugin.publishModal.work,
        'Canceled Save As did not return to export');
      check(fs.readFileSync(htmlPath, 'utf8') === 'Before overwrite', 'Canceled Save As changed the existing HTML');
      canceled = false;
      await click('publish.exportOffline');
      await until(() => pickerCalls === 2 && status() === translate('publish.exportHtmlComplete', {filename: htmlName})
        && openedOutputs.length === alreadyOpened + 1, 'The single-file export did not save and invoke the browser opener');
      check(openedOutputs.at(-1) === htmlPath, 'Automatic opening did not select the chosen filename');
      const reveal = button('publish.showExportFolder'), open = button('publish.openOffline');
      check(reveal && open && !open.closest('[hidden]') && !button('publish.cancelWork')
        && (button('publish.exportOffline').compareDocumentPosition(reveal) & Node.DOCUMENT_POSITION_FOLLOWING),
        'Completion actions must be visible below the footer while automatic opening is pending');
      await click('publish.showExportFolder');
      await until(() => openedOutputs.at(-1) === htmlDirectory, 'Show folder did not reveal the chosen HTML');
      await click('publish.openOffline');
      await until(() => openedOutputs.at(-1) === htmlPath, 'Open offline publication chose the wrong HTML file');
      check(fs.readFileSync(sibling, 'utf8') === 'Keep alongside publication'
        && fs.readdirSync(htmlDirectory).length === 2, 'Offline HTML touched other folder contents');
    } finally {releaseOpen();placement('subfolder');}
    const offline = fs.readFileSync(htmlPath);
    const embedded = new Map([...offline.toString('utf8').matchAll(/data-kplex-resource="([^"]+)">([A-Za-z0-9+/=]*)<\/script>/g)]
      .map(([, name, content]) => [name, Buffer.from(content, 'base64')]));
    const offlineManifest = JSON.parse(embedded.get('publication.json').toString('utf8'));
    check(offlineManifest.entry === manifest.entry && JSON.stringify(offlineManifest.nodes) === JSON.stringify(manifest.nodes),
      'The offline HTML changed the selected graph');
    check(offlineManifest.resources.every(row => crypto.createHash('sha256').update(embedded.get(row.path)).digest('hex') === row.sha256),
      'An offline resource does not match its reviewed digest');
    for (const bytes of embedded.values()) check(!bytes.includes(Buffer.from(sentinel)), 'Private content leaked through offline encoding');
    cases.push('Native Save As kept the exact HTML name and unrelated files, showed both completion actions, and carried the reviewed resources');
    const previewName = 'My pathless copy.html', previewPath = path.join(htmlDirectory, previewName);
    selectDestination(async () => {throw Error('Offline HTML must use Save As');}, {
      save: async () => ({canceled:false, filePath:previewPath}),
      pathForFile: file => !paths.has(file) && file.name === previewName ? previewPath : '',
    });
    const previewsBeforeHtml = openedSites.length;
    await click('publish.exportOffline');
    await until(() => status() === translate('publish.exportHtmlComplete', {filename:previewName})
      && openedSites.length === previewsBeforeHtml + 1, 'Pathless Save As did not automatically preview the saved HTML');
    check(button('publish.openHtmlPreview') && button('publish.htmlLocateFolder') && !button('publish.openOffline')
      && (await requestPreview(openedSites.at(-1))).bytes.equals(fs.readFileSync(previewPath)),
    'Pathless completion did not offer both actions or streamed different HTML');
    await click('publish.openHtmlPreview');
    await until(() => openedSites.length === previewsBeforeHtml + 2, 'The pathless HTML preview button did not reopen the publication');
    const locate = modal().querySelector('.kplex-publish-output-actions input[type=file]');
    const fileSelection = new DataTransfer();
    fileSelection.items.add(new File([fs.readFileSync(previewPath)], previewName, {type:'text/html'}));
    locate.files = fileSelection.files;
    const revealedBeforeHtml = openedOutputs.length;
    locate.dispatchEvent(new Event('change', {bubbles:true}));
    await until(() => openedOutputs.length === revealedBeforeHtml + 1 && openedOutputs.at(-1) === htmlDirectory,
      'Selecting the saved HTML did not invoke the correct file-manager handoff');
    cases.push('With no Save As path, the single HTML file automatically opened as a byte-identical local preview and could be revealed after a fresh selection.');
    c.progress = {phase: 'offline-folder-export', cases};
    setting('publish.openBrowserOnExport')?.querySelector('.checkbox-container')?.click();
    const offlineFolder = await saveFolder('owned-publication-offline-folder', 'offline-folder');
    const offlineFolderManifest = JSON.parse(offlineFolder.get('publication.json').toString('utf8'));
    check(offlineFolderManifest.entry === manifest.entry && offlineFolder.has(`notes/${reviewedId}.html`)
      && [...offlineFolder.keys()].some(name => name.startsWith('assets/'))
      && [...offlineFolder.keys()].some(name => name.startsWith('local/')), 'The local folder did not split reviewed notes and assets');
    await click('publish.openOffline');
    await until(() => openedOutputs.some(output => path.basename(output) === 'index.html' && path.dirname(output).endsWith('(offline folder)')),
      'Open offline HTML did not open the newly created file');
    cases.push('Native offline folder contained distinct assets, progress and desktop open actions');
    c.progress = {phase: 'native-layout', cases};
    const widths = [];
    for (const [width, mode] of [[1000, 'light'], [630, 'dark']]) {
      win.setSize(width, 760);
      document.body.classList.toggle('theme-light', mode === 'light');document.body.classList.toggle('theme-dark', mode === 'dark');
      await wait(250);
      const sections = modal().querySelector('.kplex-publish-sections');
      check(sections.scrollWidth <= sections.clientWidth + 1, 'Publish form overflows horizontally');
      check([...sections.querySelectorAll('.kplex-publish-rules [hidden]')].every(row => getComputedStyle(row).display === 'none'),
        'A rule displays controls for an unselected rule type');
      const columns = getComputedStyle(sections).gridTemplateColumns;
      check(columns.split(' ').length === 1 && currentStep() === 'export',
        'Only the active export step should be visible');
      const modalBounds = modal().getBoundingClientRect();
      for (const key of ['publish.editSelection', 'publish.export', 'publish.exportOffline', 'publish.exportOfflineFolder',
        'publish.showExportFolder', 'publish.openOffline']) {
        const bounds = button(key).getBoundingClientRect();
        check(bounds.height > 0 && bounds.top >= modalBounds.top && bounds.bottom <= modalBounds.bottom && bounds.bottom <= innerHeight,
          'An action is hidden below the visible review: ' + key);
      }
      fs.writeFileSync(path.join(c.directory, `${mode}-${width}.png`), (await win.webContents.capturePage()).toPNG());
      widths.push({width, mode, columns});
    }
    if (drawing) {
      c.progress = {phase: 'png-export', cases};
      await stepTo('content');
      const format = setting('publish.drawingFormat')?.querySelector('select');
      check(format, 'The drawing format choice is missing');
      format.value = 'png';
      format.dispatchEvent(new Event('change', {bubbles: true}));
      const density = setting('publish.drawingPngScale')?.querySelector('input[type=range]');
      check(density && density.getBoundingClientRect().width > 0, 'The PNG resolution slider is missing');
      density.value = '2';
      density.dispatchEvent(new Event('input', {bubbles: true}));
      await until(() => plugin.publishModal.draft.drawingPngScale === 2, 'PNG slider did not retain the selected resolution');
      await click('publish.preview');
      await awaitReviewedSite();
      await click('publish.selectAllAttachments');
      if (c.colorModes) await chooseMode('publish.drawingColorMode', 'both');
      const png = await saveSite('png-drawing-site');
      const asset = png.manifest.nodes.find(node => node.id === drawingId)?.asset;
      check(asset?.endsWith('.png') && png.entries.get(asset)?.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])),
        'The actual companion did not generate a usable PNG drawing');
      const pngGuide = markup(png.entries.get(`notes/${guideId}.html`));
      const authored = pngGuide.querySelector('figure[data-publication-width="180"] img')?.getAttribute('src')?.slice(2);
      const imageBytes = authored && png.entries.get(authored);
      check(imageBytes?.readUInt32BE(16) >= 360, 'The PNG resolution did not increase actual thumbnail pixels');
      if (c.colorModes) {
        const dark = pngGuide.querySelector('figure[data-publication-width="180"][data-publication-drawing-mode="dark"] img')
          ?.getAttribute('src')?.slice(2);
        check(png.manifest.colorMode === 'both' && dark && dark !== authored && png.entries.get(dark)?.readUInt32BE(16) >= 360,
          'Paired PNGs lost their color independence or configured raster density');
      }
      check(eaFormats.has('svg') && eaFormats.has('png'), 'The SVG and PNG publications did not both use the EA embed renderer');
      cases.push('The actual Excalidraw Automate embed renderer generated verified SVG and PNG assets');
    }
    if (c.republish) {
      c.progress = {phase: 'rename-and-republish', cases};
      const oldAsset = manifest.nodes.find(node => node.id === drawingId)?.asset;
      const oldGuidePath = guide.path;
      await app.fileManager.renameFile(guide, `${folder}/Guide revised.md`);
      if (drawing) await app.vault.delete(drawing, true);
      await until(() => app.metadataCache.getFileCache(guide)?.frontmatter?.['kplex-id'] === guideId
        && app.metadataCache.isCacheClean?.() !== false && plugin.index.get(guide.path)?.file === guide
        && plugin.index.get(oldGuidePath)?.file !== guide && !plugin.index.hasActiveSourcePreparation(),
      'The native rename and deletion did not converge');
      await stepTo('content');
      for (let attempt = 0; attempt < 2; attempt++) {
        await click('publish.preview');
        await until(() => button('publish.prepare') || readyReview()
          || [translate('publish.unavailable'), translate('publish.stale')].includes(status()), 'Republish graph unavailable');
        if (button('publish.prepare')) await click('publish.prepare');
        await until(() => readyReview()
          || [translate('publish.unavailable'), translate('publish.stale')].includes(status()), 'Republish did not admit updated scope', 125_000);
        if (readyReview()) break;
        await until(() => !plugin.index.hasActiveSourcePreparation() && app.metadataCache.isCacheClean?.() !== false,
          'Source inputs did not settle for a fresh preview');
      }
      check(readyReview(), 'Updated scope remained unavailable · ' + JSON.stringify(c.progress.graph));

      const next = await saveSite('republished-site');
      check(next.manifest.nodes.some(node => node.id === guideId && node.title === 'Guide revised') && next.entries.has(`notes/${guideId}.html`), 'Republish changed the renamed note’s public address');
      if (drawing) check(!next.manifest.nodes.some(node => node.id === drawingId) && !next.entries.has(`notes/${drawingId}.html`) && !next.entries.has(oldAsset),
        'Republish retained the deleted drawing or its generated resource');
      cases.push('Renamed note kept its public UUID and the new site folder omitted the deleted drawing and SVG');
    }
    return {cases, widths, nativeThumbnail, bytes: [...entries.values()].reduce((total, bytes) => total + bytes.length, 0), graph: {
      before: beforeGraph, after: {mode: plugin.index.isOnDemandMode() ? 'on-demand' : 'eager', diagnostics: plugin.index.getSemanticPreparationDiagnostics()},
    }};
  } catch (error) {failure = error;throw error;}
  finally {
    const problems = [], clean = async (name, fn) => {try{await fn();}catch(error){problems.push(name + ' · ' + error);}};
    await clean('modal', () => plugin.publishModal?.close());
    await clean('test drawing tab', () => openHelpDrawing?.detach());
    await clean('site preview', () => plugin.publicationPreview.close());
    await clean('EA call tracking', () => {
      if (!automate || !renderEmbed || (!c.help && !c.drawing)) return;
      if (eaDescriptor) Object.defineProperty(automate, eaMethod, eaDescriptor);
      else delete automate[eaMethod];
    });
    await clean('desktop output hooks', () => {
      if (originalElectron) Object.defineProperty(window, 'electron', originalElectron);
      else delete window.electron;
      for (const [key, descriptor] of originalPickers) {
        if (descriptor) Object.defineProperty(window, key, descriptor);
        else delete window[key];
      }
    });
    for (const {file, bytes, reviewed} of restoreHelpFiles) if (reviewed !== undefined && reviewed !== bytes) await clean('restore owned Help file', async () => {
      check(app.vault.getFileByPath(file.path) === file && await app.vault.read(file) === reviewed, 'The reviewed Help file changed during testing');
      await app.vault.modify(file, bytes);
      check(await app.vault.read(file) === bytes, 'The reviewed Help file was not restored');
    });
    for (const release of releases.reverse()) await clean('demand', release);
    for (const file of files.reverse()) if (app.vault.getFileByPath(file.path) === file) await clean('fixture', () => app.vault.delete(file, true));
    if (picture && app.vault.getFileByPath(picture.path) === picture) await clean('owned image', () => app.vault.delete(picture, true));
    if (pictureSvg && app.vault.getFileByPath(pictureSvg.path) === pictureSvg) await clean('owned SVG', () => app.vault.delete(pictureSvg, true));
    if (parent && app.vault.getFolderByPath(folder) === parent && !parent.children.length) await clean('folder', () => app.vault.delete(parent, true));
    await clean('native window', () => {
      document.body.classList.toggle('theme-light', theme.light);document.body.classList.toggle('theme-dark', theme.dark);
      win.setBounds(bounds);if (wasMaximized) win.maximize();
    });
    await clean('settings queue', () => plugin.settingsWriteQueue);
    await clean('settings', async () => {
      if (previousProfiles === undefined) delete plugin.settings.publishProfiles;
      else plugin.settings.publishProfiles = previousProfiles;
      if (previousExportPreferences === undefined) delete plugin.settings.publishExportPreferences;
      else plugin.settings.publishExportPreferences = previousExportPreferences;
      plugin.settings.pinnedNodes = previousPins;
      plugin.settings.hierarchyLinkStyles = previousLinkStyles;
      plugin.savedSettingsPolicy = previousPolicy;
      await app.vault.adapter.write(plugin.manifest.dir + '/data.json', c.originalData);
    });
    if (problems.length) throw Error((failure ? String(failure) + ' · ' : '') + problems.join(' · '));
  }
}

if (!['kplex-test-small', 'kplex-help-publish-test'].includes(process.env.KPLEX_TEST_VAULT_NAME)) throw Error('Explicit Small or approved Help copy required');
const config = process.env.KPLEX_TEST_CONFIG_DIR, name = JSON.parse(readFileSync('dist/manifest.json', 'utf8')).version;
if (process.env.KPLEX_TEST_VAULT_NAME === 'kplex-help-publish-test') {
  const copy = resolve('.test-work/vaults/kplex-help-publish-test');
  if (realpathSync(process.env.KPLEX_TEST_VAULT_PATH) !== copy || realpathSync(config) !== join(copy, '.obsidian') || existsSync(join(copy, '.git'))) {
    throw Error('Use the exact approved Help copy outside its live Git checkout');
  }
}
const pack = resolve(`dist-web/kplex-web-runtime-${name}.json`);
if (!existsSync(pack)) throw Error('Build the matching web runtime pack first');
const definitions = 'c.originalData='+JSON.stringify(readFileSync(join(config, 'plugins/k-plex/data.json'), 'utf8'))+';'
  +'Object.assign(c,'+JSON.stringify({pack, directory: process.env.KPLEX_HOST_REPORT_DIR,
    stopwatch: resolve('..', 'kplex-help', 'Assets', 'Icon - Stopwatch.svg'),
    download: ['true', 'live'].includes(process.env.KPLEX_PUBLISH_DOWNLOAD) ? process.env.KPLEX_PUBLISH_DOWNLOAD : false,
    colorModes: process.env.KPLEX_PUBLISH_COLOR_MODES === 'true',
    pins: process.env.KPLEX_PUBLISH_PINS === 'true',
    siteParents: process.env.KPLEX_PUBLISH_SITE_PARENTS === 'true',
    publishMenu: process.env.KPLEX_PUBLISH_MENU === 'true',
    elasticOnly: process.env.KPLEX_PUBLISH_ELASTIC === 'true',
    help: process.env.KPLEX_TEST_VAULT_NAME === 'kplex-help-publish-test', drawing: process.env.KPLEX_PUBLISH_DRAWING === 'true',
    republish: process.env.KPLEX_PUBLISH_REPUBLISH === 'true'})+');';
await runControlledProbe('publish-mvp', scenario, definitions,
  ['src/adapters/obsidian/PublishModal.tsx', 'src/adapters/obsidian/publishSelection.ts', 'src/adapters/obsidian/publishGraph.ts', 'src/adapters/obsidian/publishContent.ts',
    'src/adapters/obsidian/PublishDestinationModal.ts', 'src/adapters/obsidian/publishDestination.ts', 'src/adapters/obsidian/publishNativeDestination.ts', 'src/adapters/obsidian/publishRuntimeDownload.ts'],
  {maximumMs: 300_000});
