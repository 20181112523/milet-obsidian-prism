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

test('ResizeObserver sizes the ambient canvases without forced layout or height resets', () => {
  let callback, reads = 0, disconnected = 0;
  const writes = [];
  const view = {
    getBoundingClientRect() { reads++; return { width: 800, height: 600 }; },
    insertBefore(el) { this.firstChild = el; el.parentNode = this; },
  };
  const document = {
    documentElement: {}, body: {},
    querySelector: s => s === '[data-testid="conversation-view"]' ? view : null,
    createElement: () => {
      const node = { style: {}, appendChild() {}, getContext: () => null, remove() {} };
      for (const axis of ['width', 'height']) {
        let value;
        Object.defineProperty(node, axis, {
          get: () => value, set(v) { writes.push(axis); value = v; },
        });
      }
      return node;
    },
  };
  const win = { document, ResizeObserver: class {
    constructor(fn) { callback = fn; }
    observe() {}
    disconnect() { disconnected++; }
  } };
  const { ambientStage } = load('ambient-stage', win);
  const stage = ambientStage.create({ document });
  const resize = inlineSize => callback([{ target: view, borderBoxSize: [{ inlineSize, blockSize: 600 }] }]);
  resize(800);
  writes.length = 0;
  stage.sync();
  resize(800);
  resize(720);
  assert.equal(reads, 0);
  assert.deepEqual(writes, ['width', 'width']);
  assert.equal(stage.getState().width, 720);
  stage.destroy();
  resize(900);
  assert.equal(disconnected, 1);
  assert.equal(writes.length, 2);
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
