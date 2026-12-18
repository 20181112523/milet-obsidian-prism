import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

function load(name, window) {
  const file = new URL('../vendor/borealis/borealis-' + name + '.js', import.meta.url);
  runInNewContext(readFileSync(file, 'utf8'), { window, document: window.document });
  return window.__agPrismBorealisModules;
}

test('Borealis config sync reuses unchanged CSS and refreshes ambient state once', () => {
  let css = 'body{}', writes = 0, syncs = 0;
  const style = { get textContent() { return css; }, set textContent(v) { writes++; css = v; }, remove() {} };
  const attrs = new Map();
  const document = {
    documentElement: {
      setAttribute: (k, v) => attrs.set(k, v), getAttribute: k => attrs.get(k),
      removeAttribute: k => attrs.delete(k),
    },
    body: {}, getElementById: id => id === 'ag-prism-theme-pack-css' ? style : null,
  };
  const ambientStage = { create: () => ({ sync() { syncs++; } }) };
  const win = { document, __agPrismBorealisModules: { ambientStage } };
  load('client', win);
  const api = win.__agPrismThemePack;
  api.syncConfig({ cssText: css, themeOverride: 'dark' });
  api.syncConfig({ cssText: css, themeOverride: 'light' });
  assert.equal(writes, 0);
  assert.equal(syncs, 2);
  api.syncConfig({ cssText: 'body{color:red}' });
  assert.equal(writes, 1);
  api.destroy();
});

test('Borealis privacy settings mask identity even if a stale switch is unchecked', () => {
  const userStatus = { name: 'Sample', email: 'sample@example.invalid', avatarUrl: 'https://example.invalid/photo' };
  const state = { userStatus };
  const store = { getState: () => state };
  const fiber = { __reactFiber$test: { memoizedProps: { store } } };
  const toggle = { getAttribute: key => key === 'aria-label' ? 'Hide name and email' : null };
  const document = { querySelectorAll: () => [fiber], querySelector: () => ({ querySelectorAll: () => [toggle] }) };
  const { userProfile } = load('user-profile', { document });
  for (const key of ['preferences', 'settings', 'userStatus']) {
    state[key] ??= {};
    state[key].hideNameAndEmail = true;
    const profile = userProfile.getProfile(document);
    assert.equal(profile.privacyHidden, true);
    for (const field of ['name', 'email', 'avatarUrl', 'effectiveAvatarUrl']) assert.equal(profile[field], '');
    state[key].hideNameAndEmail = false;
    assert.equal(userProfile.getProfile(document).effectiveAvatarUrl, userStatus.avatarUrl);
  }
});

test('Home width changes stay local and restore the titlebar on teardown', () => {
  const writes = [];
  const top = { style: { removeProperty(k) { writes.push([top, k]); } } };
  const u = { ga: () => null, sa() {}, ra() {}, sp: (...args) => writes.push(args) };
  const win = { __agPrismBorealisModules: { homeHelpers: { u } } };
  const { homeTheater } = load('home-theater', win);
  const ui = { railTop: top }, doc = { documentElement: {} };
  for (const w of [264, 264, 56]) homeTheater.syncRailWidth(doc, ui, w);
  homeTheater.clearHomeAuxDom(ui);
  assert.deepEqual(writes.map(x => x[2]), ['264px', '56px', undefined]);
  assert.ok(writes.every(([node, k]) => node === top && k === '--ag-br-home-rail-w'));
});

test('Ambient stage uses zero ResizeObserver and zero canvas dimension resets', () => {
  let reads = 0, roObserved = 0;
  const writes = [];
  const view = {
    getBoundingClientRect() { reads++; return { width: 800, height: 600 }; },
    insertBefore(el) { this.firstChild = el; el.parentNode = this; el.isConnected = true; },
  };
  const mkNode = () => {
    const node = { style: { setProperty() {} }, appendChild() {}, setAttribute() {}, removeAttribute() {}, getContext: () => null, remove() { this.isConnected = false; } };
    for (const axis of ['width', 'height']) {
      let value;
      Object.defineProperty(node, axis, {
        get: () => value, set(v) { writes.push(axis); value = v; },
      });
    }
    return node;
  };
  const document = {
    documentElement: {}, body: {},
    querySelector: s => s === '[data-testid="conversation-view"]' ? view : null,
    createElement: mkNode,
    createElementNS: mkNode,
  };
  const win = { document, ResizeObserver: class {
    observe() { roObserved++; }
    disconnect() {}
  } };
  const { ambientStage } = load('ambient-stage', win);
  const stage = ambientStage.create({ doc: document, root: win });
  stage.sync();
  assert.equal(roObserved, 0);
  assert.equal(reads, 0);
  assert.deepEqual(writes, []);
  assert.equal(stage.getState().ambientCanvasCount, 0);
  assert.equal(stage.getState().webgl2CanvasCount, 0);
  stage.destroy();
  assert.equal(stage.getState().mounted, false);
});

test('Ch30 coalesces intact boot and theme echoes while recovering missing markers', async () => {
  const attrs = new Map(), style = { textContent: 'body{}', remove() {} };
  const document = {
    documentElement: {
      setAttribute: (k,v) => attrs.set(k,v), getAttribute: k => attrs.get(k),
      removeAttribute: k => attrs.delete(k),
    },
    body: {}, getElementById: k => k === 'ag-prism-theme-pack-css' ? style : null,
  };
  const win = { document };
  load('client', win);
  const api = win.__agPrismThemePack;
  const cfg = { themeId: 'borealis', themeOverride: 'dark', motionLevel: 'ultra' };
  const scans = () => api.getDebugState().routeTelemetry.fullScans;
  api.init(cfg);
  api.sync({ ...cfg, cssText: style.textContent });
  assert.equal(scans(), 1);
  api.init(cfg);
  api.sync({ ...cfg, themeOverride: 'light', cssText: style.textContent });
  assert.equal(scans(), 3);
  assert.equal(api.getDebugState().polarity, 'light');
  api.init(cfg);
  await Promise.resolve();
  api.sync({ ...cfg, cssText: style.textContent });
  assert.equal(scans(), 4);
  attrs.delete('data-ag-borealis-motion');
  api.syncConfig({ ...cfg, cssText: style.textContent });
  assert.equal(scans(), 5);
  assert.equal(attrs.get('data-ag-borealis-motion'), 'ultra');
  api.init(cfg);
  api.sync({ ...cfg, cssText: 'body{color:red}' });
  assert.equal(style.textContent, 'body{color:red}');
  api.destroy();
  assert.equal(api.sync(cfg).ok, false);
});

test('Home applies a simultaneous studio and polarity update without an intermediate skin', () => {
  const skins = [];
  const homeHelpers = {
    PRESET_SPECS: { terracotta: {}, deep_night: {} },
    u: { T: k => k, ga: () => null, ra() {} },
    resolveStudio: (id, pol) => ({ defaultSkin: id + '-' + pol }),
  };
  const homeTheater = { writeSavedSkin: x => skins.push(x), HOME_ATTRS: [] };
  const win = { __agPrismBorealisModules: { homeHelpers, homeTheater } };
  const { homeStage } = load('home-stage', win);
  const stage = homeStage.createHomeStageController({ documentElement: {} });
  stage.syncStudio('dark', 'deep_night');
  stage.syncStudio('dark', 'deep_night');
  stage.syncStudio('light', 'terracotta');
  assert.deepEqual(skins, ['deep_night-dark', 'terracotta-light']);
  stage.destroy();
});

test('Borealis coalesces pointer bursts and cancels the pending frame on teardown', () => {
  const frames = new Map(), listeners = new Map();
  let reads = 0, id = 0;
  const view = {
    getBoundingClientRect() { reads++; return { width: 800, height: 600, left: 2, top: 3 }; },
    insertBefore(el) { this.firstChild = el; el.parentNode = this; },
    addEventListener(k, fn) { listeners.set(k, fn); },
    removeEventListener(k) { listeners.delete(k); },
  };
  const document = {
    documentElement: {}, body: {},
    querySelector: s => s === '[data-testid="conversation-view"]' ? view : null,
    createElement: () => ({ style: {}, appendChild() {}, getContext: () => null, remove() {} }),
  };
  const win = {
    document,
    requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
    cancelAnimationFrame(n) { frames.delete(n); },
  };
  const stage = load('ambient-stage', win).ambientStage.create({ doc: document, root: win });
  stage.sync({ polarity: 'dark', motionLevel: 'ultra' });
  reads = 0;
  for (let n = 0; n < 100; n++) listeners.get('pointermove')({ clientX: n, clientY: n });
  assert.equal(reads, 0);
  assert.equal(frames.size, 1);
  const next = frames.get(id);
  frames.delete(id);
  next(16);
  assert.equal(reads, 1);
  stage.destroy();
  assert.equal(frames.size, 0);
  assert.equal(listeners.size, 0);
});

test('Home bloom reuses its first clip and preserves duration after a delayed frame', () => {
  let frame, reads = 0;
  const rail = { getBoundingClientRect() { reads++; return { width: 264, right: 264 }; } };
  const document = {
    documentElement: {}, body: { appendChild(el) { el.isConnected = true; } },
    createElement: () => ({ ownerDocument: document, style: {} }),
    querySelector: sel => sel.includes('sidebar-split') && sel.includes('first-child') ? rail : null,
  };
  const win = {
    document, performance: { now: () => 0 },
    requestAnimationFrame(fn) { frame = fn; return 1; },
    cancelAnimationFrame() { frame = null; },
  };
  const { homeSurge } = load('home-popovers', win);
  assert.equal(homeSurge.playReturnBloom('deep_night'), true);
  assert.equal(reads, 1);
  frame(700);
  assert.equal(homeSurge.isActive(), true);
  frame(1139);
  assert.equal(homeSurge.isActive(), true);
  frame(1140);
  assert.equal(homeSurge.isActive(), false);
  homeSurge.triggerSendBreakthrough(20, 40, 'deep_night');
  frame(700);
  assert.equal(homeSurge.isActive(), false, 'the send transition keeps its original clock');
});

test('Home visibility probe restores a hidden keep-alive route before returning', () => {
  const attrs = new Map();
  const document = {
    documentElement: {
      setAttribute(k, v) { attrs.set(k, v); },
      getAttribute(k) { return attrs.get(k); },
      removeAttribute(k) { attrs.delete(k); },
    },
    body: {}, querySelector: sel => sel === '.agy-home' ? home : null,
  };
  const home = {};
  const win = { document, location: { pathname: '/' } };
  const mods = load('home-popovers', win);
  mods.homeTheater = {
    isHomeVis() {
      assert.equal(attrs.get('data-ag-borealis-home-active'), '1');
      return false;
    },
  };
  const stage = load('home-stage', win).homeStage.createHomeStageController(document);
  stage.syncVisibility();
  assert.equal(attrs.has('data-ag-borealis-home-active'), false);
  assert.equal(stage.isHomeVisible(), false);
  stage.destroy();
});

test('Replacing Home and conversation in one DOM mutation switches both effect controllers', () => {
  let deliver, home = true;
  const synced = [], ambient = [], attrs = new Map();
  const homeNode = { nodeType: 1, matches: selector => selector === '.agy-home' };
  const conversation = { nodeType: 1, matches: selector => selector === '[data-testid="conversation-view"]' };
  const container = { nodeType: 1, closest: () => null };
  const document = {
    documentElement: {
      getAttribute: k => attrs.get(k), setAttribute: (k, v) => attrs.set(k, v),
      removeAttribute: k => attrs.delete(k),
    },
    body: {}, getElementById: () => ({ textContent: '', remove() {} }),
    querySelector: s => s === '.agy-home' && home ? homeNode : null,
  };
  const win = {
    document,
    MutationObserver: class {
      constructor(cb) { deliver = cb; }
      observe() {}
      disconnect() {}
    },
    __agPrismBorealisModules: {
      homeStage: { createHomeStageController: () => ({ syncVisibility() {} }) },
      createWorkspaceFxController: () => ({ sync() { synced.push(home); } }),
      ambientStage: { create: () => ({ sync() { ambient.push(home); } }) },
    },
  };
  load('client', win);
  const api = win.__agPrismThemePack;
  api.init({ themeId: 'borealis' });
  for (const next of [false, true, false]) {
    home = next;
    deliver([{ type: 'childList', target: container,
      addedNodes: [home ? homeNode : conversation], removedNodes: [home ? conversation : homeNode] }]);
  }
  assert.deepEqual(synced, [true, false, true, false]);
  container.closest = s => s.includes('aux-pane-split') ? container : null;
  home = true;
  deliver([{ type: 'childList', target: container, addedNodes: [homeNode], removedNodes: [conversation] }]);
  assert.deepEqual(synced, [true, false, true, false, true], 'split pane ancestry must not mask the Home route');
  assert.deepEqual(ambient, synced);
  assert.equal(api.getDebugState().routeTelemetry.fullScans, 1);
  api.destroy();
});

test('A quick Home reversal cancels only the return bloom and preserves actual sends', () => {
  for (const mode of ['return', 'send']) {
    let home = true, cleared = 0;
    const homeSurge = { getDebugState: () => ({ active: true, mode }), clear() { cleared++; } };
    const document = {
      documentElement: {},
      querySelector: s => (home ? s === '.agy-home' : s === '[data-testid="conversation-view"]') ? {} : null,
      querySelectorAll: () => [],
    };
    const win = { document, __agPrismBorealisModules: { homeSurge } };
    const fx = load('workspace-fx', win).createWorkspaceFxController();
    home = false;
    fx.sync();
    assert.equal(fx.getDebugState().lastTransitionMode, mode === 'send' ? 'breakthrough' : 'thread-enter');
    assert.equal(cleared, mode === 'return' ? 1 : 0);
    fx.destroy();
  }
});

test('Borealis batches passive card measurements, skips the hidden auxiliary pane and disconnects', () => {
  let callback, disconnected = false, reads = 0, styled = 0;
  const pending = new Set();
  class Observer {
    constructor(fn) { callback = fn; }
    observe(el) { pending.add(el); }
    unobserve(el) { pending.delete(el); }
    disconnect() { disconnected = true; pending.clear(); }
  }
  let closed = false, cloned = 0;
  const card = {
    nodeType: 1, getBoundingClientRect() { reads++; },
    closest: s => closed && s.includes('aux-pane-split') ? {} : null,
    cloneNode() { cloned++; return null; },
  };
  const hidden = { ...card, closest: s => s.includes('aux-pane-split') ? {} : null };
  const document = {
    body: {}, documentElement: {}, querySelector: () => null,
    querySelectorAll: s => s.includes('queued-messages-card') ? [card, hidden] : [],
  };
  const win = { document, IntersectionObserver: Observer, getComputedStyle() { styled++; return {}; } };
  const fx = load('workspace-fx', win).createWorkspaceFxController();
  fx.sync();
  fx.sync();
  assert.equal(reads, 0);
  assert.deepEqual([...pending], [card]);
  const entries = [{ target: card, boundingClientRect: { left: 0, top: 0, width: 200, height: 56 } }];
  callback(entries);
  assert.equal(pending.size, 0);
  assert.equal(styled, 1);
  assert.equal(reads, 0);
  fx.sync();
  closed = true;
  callback(entries);
  card.isConnected = false;
  fx.sync();
  assert.equal(cloned, 0, 'closing before delivery must invalidate the prior visible snapshot');
  card.isConnected = true;
  closed = false;
  fx.sync();
  assert.deepEqual([...pending], [card]);
  fx.destroy();
  callback(entries);
  assert.equal(styled, 1);
  assert.equal(disconnected, true);
  assert.equal(pending.size, 0);
});

test('Ambient stage uses zero WebGL2/2D canvases and switches cleanly to SVG/CSS GPU waves', () => {
  let contexts = 0, frames = 0;
  const view = {
    getBoundingClientRect: () => ({ width: 800, height: 600 }),
    insertBefore(node) { this.firstChild = node; node.parentNode = this; node.isConnected = true; },
  };
  const mkMock = () => ({
    style: { setProperty() {} },
    className: '',
    setAttribute() {},
    removeAttribute() {},
    appendChild() {},
    remove() { this.isConnected = false; },
    getContext() { contexts++; return {}; },
  });
  const document = {
    documentElement: {}, body: {},
    querySelector: s => s === '[data-testid="conversation-view"]' ? view : null,
    createElement: mkMock,
    createElementNS: mkMock,
  };
  const win = { document, requestAnimationFrame: () => ++frames, cancelAnimationFrame() {} };
  const stage = load('ambient-stage', win).ambientStage.create({ doc: document, root: win });
  stage.sync({ polarity: 'dark' });
  document.hidden = true;
  stage.setRunning(true);
  assert.equal(contexts, 0);
  assert.equal(frames, 0);
  document.hidden = false;
  stage.sync();
  assert.equal(stage.getState().fluidEngine, 'svg-css-gpu');
  assert.equal(stage.getState().ambientCanvasCount, 0);
  assert.equal(stage.getState().webgl2CanvasCount, 0);
  assert.equal(stage.getState().active, true);
  stage.setRunning(false);
  stage.setRunning(true);
  assert.equal(contexts, 0);
  stage.destroy();
  assert.equal(stage.getState().active, false);
});

test('Closed Home panels keep quota data live without measuring or rebuilding the overview', () => {
  let reads = 0, overviewQueries = 0, pct = 75;
  const overview = {
    querySelectorAll() { overviewQueries++; return []; },
    querySelector: () => null,
  };
  const hostEl = {
    getBoundingClientRect() { reads++; return { left: 64, width: 960 }; },
    querySelector(s) {
      if (s.endsWith('.is-quotas')) return { style: {} };
      if (s.endsWith('.is-overview')) return Object.assign(overview, { style: {} });
      return null;
    },
  };
  const win = {
    document: { documentElement: {} },
    __agPrismBorealisFluidEngine: { createHomeV4StatsPopovers: () => ({ open() {} }) },
    __agPrismBorealisModules: { prismCompat: { readLiveQuotas: () => ({ gemini: { pct5h: pct } }) } },
  };
  const panel = load('home-popovers', win).createHomeStatsPopoversController(win.document, { hostEl });
  pct = 51;
  panel.refresh();
  panel.syncPosition();
  assert.equal(win.__agBrQuotaSnapshot.gemini.pct5h, 51);
  assert.equal(reads, 0);
  assert.equal(overviewQueries, 0);
  panel.open('overview');
  assert.equal(reads, 1);
  assert.ok(overviewQueries > 0);
  panel.close();
  panel.syncPosition();
  assert.equal(reads, 1);
  panel.destroy();
});

test('Borealis win-blur pauses animations without animation:none or hiding ambient host', () => {
  const readCss = (name) => readFileSync(new URL(`../vendor/borealis/borealis-styles-${name}.css`, import.meta.url), 'utf8');
  for (const name of ['host-native', 'living', 'workspace', 'islands', 'prism-addons']) {
    const css = readCss(name);
    for (const block of css.match(/[^}]*win-blur="1"[^}]*\{[^}]*\}/g) || []) {
      assert.equal(/animation(?:-name)?\s*:\s*none\b/i.test(block), false, `${name} win-blur must not set animation:none: ${block}`);
    }
  }
  const livingCss = readCss('living');
  for (const block of livingCss.match(/[^}]*win-blur="1"[^}]*\{[^}]*\}/g) || []) {
    if (block.includes('.ag-br-ambient-host')) {
      assert.equal(/display\s*:\s*none\b/i.test(block), false, `living win-blur must not hide .ag-br-ambient-host: ${block}`);
    }
  }
});

test('Borealis 2.42.0 Settings h2 icon recovery, Helium/no-4 model recognition, and Home CSS disabled toggle', () => {
  const iconKitSrc = readFileSync(new URL('../vendor/borealis/borealis-icon-kit.js', import.meta.url), 'utf8');
  assert.match(iconKitSrc, /projects\?\|workspaces\?/i, 'underH2 must scope exclusion to Projects/Workspaces headings');
  assert.match(iconKitSrc, /import:\s*'download'/, 'icon-kit must map 2.42.0 Import entry to download glyph');

  const pickerSrc = readFileSync(new URL('../vendor/borealis/borealis-model-picker.js', import.meta.url), 'utf8');
  const fiberSrc = readFileSync(new URL('../vendor/borealis/borealis-model-fiber.js', import.meta.url), 'utf8');
  const popoversSrc = readFileSync(new URL('../vendor/borealis/borealis-home-popovers.js', import.meta.url), 'utf8');
  assert.match(pickerSrc, /Gemini\\s\+\(\?:4\\s\+\)\?/, 'model-picker must support 2.42.0 stripped-4 Gemini names');
  assert.match(fiberSrc, /helium/i, 'model-fiber must recognize Gemini Helium');
  assert.match(popoversSrc, /helium/i, 'home-popovers quota matcher must recognize Gemini Helium');

  const styles = new Map();
  const mkStyle = (id = '') => {
    const s = { id, textContent: '', disabled: false, attrs: new Map(), setAttribute(k, v) { this.attrs.set(k, v); }, remove() { styles.delete(this.id); } };
    return s;
  };
  const baseSt = mkStyle('ag-prism-theme-pack-css');
  styles.set(baseSt.id, baseSt);
  const attrs = new Map();
  let homeEl = null;
  const document = {
    documentElement: {
      setAttribute: (k, v) => attrs.set(k, v), getAttribute: (k) => attrs.get(k) ?? null,
      removeAttribute: (k) => attrs.delete(k), appendChild(el) { if (el?.id) styles.set(el.id, el); return el; },
    },
    head: { appendChild(el) { if (el?.id) styles.set(el.id, el); return el; } },
    body: {},
    createElement: () => mkStyle(),
    getElementById: (id) => styles.get(id) || null,
    querySelector: (sel) => (sel === '.agy-home' ? homeEl : null),
    querySelectorAll: () => [],
  };
  const win = { document, __agPrismBorealisModules: {} };
  load('client', win);
  const api = win.__agPrismThemePack;
  const bundleCss = 'body{color:#111}/*@BR_HOME_S*/.agy-home{color:#222}/*@BR_HOME_E*/.ws{color:#333}';
  api.syncConfig({ cssText: bundleCss, themeOverride: 'dark' });
  const homeSt = styles.get('ag-prism-borealis-home-style');
  assert.ok(homeSt, 'client must split /*@BR_HOME_S*/ slice into #ag-prism-borealis-home-style');
  assert.equal(homeSt.textContent, '.agy-home{color:#222}');
  assert.equal(baseSt.textContent.includes('/*@BR_HOME_S*/'), false);
  assert.equal(homeSt.disabled, true, 'Home stylesheet must be disabled outside Home route');
  homeEl = { isConnected: true, hidden: false, style: {}, getAttribute: () => null };
  api.syncConfig({ cssText: bundleCss, themeOverride: 'light' });
  assert.equal(homeSt.disabled, false, 'Home stylesheet must re-enable on Home route');
  api.destroy();
  assert.equal(styles.has('ag-prism-borealis-home-style'), false);
});

test('Phase 2 Blink invalidation purge & 4-sheet on-demand CSS split', () => {
  const cssFiles = [
    'tokens', 'host-native', 'workspace', 'composer', 'sidebar',
    'home', 'islands', 'prism-addons', 'motion', 'living',
  ];
  for (const name of cssFiles) {
    const css = readFileSync(new URL(`../vendor/borealis/borealis-styles-${name}.css`, import.meta.url), 'utf8');
    assert.equal(css.includes('ag-th-sw'), false, `${name}.css must not reintroduce ag-th-sw`);
    assert.equal(
      /\[data-ag-borealis-sidebar-collapsed="1"\]|\[data-ag-cs-sidebar-collapsed="1"\]/.test(css),
      false,
      `${name}.css must use local [data-ag-br-rail="1"] instead of root sidebar-collapsed attrs`,
    );
    assert.equal(
      /\[data-ag-cs-win-blur="1"\][^{]*>:first-child/.test(css),
      false,
      `${name}.css must not put >:first-child under root win-blur`,
    );
  }
  const sbCss = readFileSync(new URL('../vendor/borealis/borealis-styles-sidebar.css', import.meta.url), 'utf8');
  assert.equal(
    /&\[data-ag-borealis-home-active="1"\]:not\(#_\)\{--sh:/.test(sbCss),
    false,
    'sidebar.css must not redefine --sh..--sts on html[data-ag-borealis-home-active="1"]',
  );

  // Verify 4-sheet split (CORE + HOME + WS + SET) dynamic .disabled toggles & teardown
  const styles = new Map();
  const mkStyle = (id = '') => ({
    id, textContent: '', disabled: false, attrs: new Map(),
    setAttribute(k, v) { this.attrs.set(k, v); },
    remove() { styles.delete(this.id); },
  });
  const baseSt = mkStyle('ag-prism-theme-pack-css');
  styles.set(baseSt.id, baseSt);
  const attrs = new Map();
  let homeEl = null, dlgEl = null;
  const document = {
    documentElement: {
      setAttribute: (k, v) => attrs.set(k, v), getAttribute: (k) => attrs.get(k) ?? null,
      removeAttribute: (k) => attrs.delete(k), appendChild(el) { if (el?.id) styles.set(el.id, el); return el; },
    },
    head: { appendChild(el) { if (el?.id) styles.set(el.id, el); return el; } },
    body: {},
    createElement: () => mkStyle(),
    getElementById: (id) => styles.get(id) || null,
    querySelector: (sel) => {
      if (sel === '.agy-home') return homeEl;
      if (/settings|dialog|account-hero/.test(sel)) return dlgEl;
      return null;
    },
    querySelectorAll: () => [],
  };
  const win = { document, __agPrismBorealisModules: {} };
  load('client', win);
  const api = win.__agPrismThemePack;
  const bundle = 'html{color:#111}/*@BR_HOME_S*/.agy-home{color:#222}/*@BR_HOME_E*//*@BR_WS_S*/.ws{color:#333}/*@BR_WS_E*//*@BR_SET_S*/.st{color:#444}/*@BR_SET_E*/';
  api.syncConfig({ cssText: bundle, themeOverride: 'dark' });
  const homeSt = styles.get('ag-prism-borealis-home-style');
  const wsSt = styles.get('ag-prism-borealis-ws-style');
  const setSt = styles.get('ag-prism-borealis-set-style');
  assert.ok(homeSt && wsSt && setSt, 'all 3 on-demand sheets must be split out');
  assert.equal(homeSt.disabled, true);
  assert.equal(wsSt.disabled, false);
  assert.equal(setSt.disabled, true);
  assert.equal(/@BR_(HOME|WS|SET)_/.test(baseSt.textContent), false);
  homeEl = { isConnected: true, hidden: false, style: {}, getAttribute: () => null };
  dlgEl = { isConnected: true, hidden: false, style: {}, getAttribute: () => null };
  api.syncConfig({ cssText: bundle, themeOverride: 'light' });
  assert.equal(homeSt.disabled, false);
  assert.equal(wsSt.disabled, true);
  assert.equal(setSt.disabled, false);
  api.destroy();
  assert.equal(styles.has('ag-prism-borealis-home-style'), false);
  assert.equal(styles.has('ag-prism-borealis-ws-style'), false);
  assert.equal(styles.has('ag-prism-borealis-set-style'), false);
});

test('Phase 2 sidebar spinner unstick: stale data-ag-cs-row-running never locks thinking without spinner', () => {
  const iconsSrc = readFileSync(new URL('../vendor/borealis/borealis-icons-status.js', import.meta.url), 'utf8');
  const clientSrc = readFileSync(new URL('../vendor/borealis/borealis-client.js', import.meta.url), 'utf8');
  const rtSrc = readFileSync(new URL('../ui-runtime.js', import.meta.url), 'utf8');
  assert.match(iconsSrc, /else if\s*\(\s*lDirty\s*\)/, 'lObs must flush syncStatuses even on pure child removal');
  assert.equal(/if\s*\(\s*g1\(row,\s*ROW_RUN\)\s*\|\|\s*!!spEl\s*\)/.test(iconsSrc), false, 'stale ROW_RUN alone must not lock thinking');
  assert.match(clientSrc, /rems\?\.length/, 'Z_SB mutation router must handle removedNodes without addedNodes');
  assert.match(rtSrc, /raAll\('data-ag-cs-row-running'\)/, 'ui-runtime must clear stale data-ag-cs-row-running entering Borealis');
});

test('Phase 3 regression locks: set-style excludes hidden QS popover, swarm pill is-boot, local vt-freeze, deferred titlebar, and Home title flip', () => {
  const clientSrc = readFileSync(new URL('../vendor/borealis/borealis-client.js', import.meta.url), 'utf8');
  const wsCss = readFileSync(new URL('../vendor/borealis/borealis-styles-workspace.css', import.meta.url), 'utf8');
  const sbCss = readFileSync(new URL('../vendor/borealis/borealis-styles-sidebar.css', import.meta.url), 'utf8');
  const ttSrc = readFileSync(new URL('../src/runtime/theme-toggle.js', import.meta.url), 'utf8');
  const rtSrc = readFileSync(new URL('../ui-runtime.js', import.meta.url), 'utf8');
  const livingSrc = readFileSync(new URL('../vendor/borealis/borealis-home-living.js', import.meta.url), 'utf8');
  const homeCss = readFileSync(new URL('../vendor/borealis/borealis-styles-home.css', import.meta.url), 'utf8');

  assert.match(clientSrc, /:not\(#ag-br-qs-popover/, 'SET_LIVE_SEL must exclude always-mounted hidden #ag-br-qs-popover');
  assert.match(wsCss, /\.ag-br-swarm-pill\{[^}]*&\.is-boot\{animation:ag-br-swarm-in/, 'ag-br-swarm-in must only run on .is-boot');
  assert.match(sbCss, /data-ag-br-vt-freeze="1"/, 'sidebar.css must define local vt-freeze rule');
  assert.equal(/html\[data-ag-br-vt-freeze/.test(sbCss), false, 'vt-freeze must never target html');
  assert.match(ttSrc, /vtFrz\(/, 'theme-toggle must apply local vt-freeze during Borealis ViewTransition');
  assert.match(rtSrc, /CS_BASE_K\[i\] === 'theme-override'/, 'ui-runtime must skip html theme-override write in Borealis');
  assert.match(rtSrc, /syncTitleBarOv\(false, extTh\)/, 'ui-runtime must defer titlebar overlay read on Borealis theme switch');
  assert.match(rtSrc, /skipLay \|\| isExtTheme\(\)/, 'measureCardClr must skip offsetHeight under Borealis');
  assert.match(livingSrc, /ag-br-title-out/, 'home-living must manage elastic title flip exit layer');
  assert.match(livingSrc, /onTitleFlip/, 'home-living must expose manual orb gaze nudge onTitleFlip');
  assert.match(homeCss, /data-ag-br-flipping="1"/, 'home.css must scope title flip clip-path to active flipping state');
  assert.equal(readFileSync(new URL('../vendor/borealis/borealis-home-stage.js', import.meta.url)).length <= 40960, true);
});
