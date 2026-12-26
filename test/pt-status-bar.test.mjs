import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ptBarApi = require('../src/runtime/pt-status-bar.js');
const { createPtStatusBarController } = ptBarApi;

function createMockDom() {
  const split = (s) => String(s || '').split(',').map((x) => x.trim()).filter(Boolean);
  const matchSimple = (el, part) => {
    if (!el || el.nodeType !== 1) return false;
    let rem = part;
    const tagM = rem.match(/^([a-z0-9-]+)/i);
    if (tagM) {
      if (el.tagName !== tagM[1].toUpperCase()) return false;
      rem = rem.slice(tagM[0].length);
    }
    while (rem.length > 0) {
      const clsM = rem.match(/^\.([a-z0-9_-]+)/i);
      if (clsM) {
        if (!el.classList.contains(clsM[1])) return false;
        rem = rem.slice(clsM[0].length);
        continue;
      }
      const attrM = rem.match(/^\[([^\]]+)\]/);
      if (attrM) {
        const expr = attrM[1].trim();
        const mEq = expr.match(/^([a-z0-9-]+)="([^"]+)"$/);
        if (mEq) {
          if (el.getAttribute(mEq[1]) !== mEq[2]) return false;
        } else if (!el.hasAttribute(expr)) {
          return false;
        }
        rem = rem.slice(attrM[0].length);
        continue;
      }
      return false;
    }
    return true;
  };
  const matchSel = (el, sel) => split(sel).some((s) => matchSimple(el, s));

  class El {
    constructor(tag, attrs = {}) {
      this.nodeType = 1;
      this.tagName = String(tag).toUpperCase();
      this.parentNode = null;
      this.childNodes = [];
      this.hidden = false;
      this.textContent = '';
      this._attrs = new Map();
      this._cls = new Set();
      this._listeners = new Map();
      this.shadowRoot = null;
      this.style = {
        display: '',
        visibility: '',
        color: '',
        marginRight: '',
        setProperty(k, v) { this[k] = String(v); },
        getPropertyValue(k) { return this[k] || ''; },
        removeProperty(k) { delete this[k]; },
      };
      this.classList = {
        add: (...cs) => { cs.forEach((c) => c && this._cls.add(c)); this._attrs.set('class', [...this._cls].join(' ')); },
        remove: (...cs) => { cs.forEach((c) => this._cls.delete(c)); this._attrs.set('class', [...this._cls].join(' ')); },
        contains: (c) => this._cls.has(c),
      };
      for (const [k, v] of Object.entries(attrs)) this.setAttribute(k, v);
    }
    get parentElement() { return this.parentNode?.nodeType === 1 ? this.parentNode : null; }
    get children() { return this.childNodes.filter((c) => c.nodeType === 1); }
    get firstChild() { return this.childNodes[0] || null; }
    get nextSibling() {
      const p = this.parentNode;
      if (!p) return null;
      const i = p.childNodes.indexOf(this);
      return i >= 0 && i + 1 < p.childNodes.length ? p.childNodes[i + 1] : null;
    }
    get previousSibling() {
      const p = this.parentNode;
      if (!p) return null;
      const i = p.childNodes.indexOf(this);
      return i > 0 ? p.childNodes[i - 1] : null;
    }
    get isConnected() {
      let cur = this;
      while (cur) { if (cur === doc.documentElement) return true; cur = cur.parentNode; }
      return false;
    }
    get className() { return this._attrs.get('class') || ''; }
    set className(v) {
      this._cls = new Set(String(v || '').split(/\s+/).filter(Boolean));
      this._attrs.set('class', [...this._cls].join(' '));
    }
    getAttribute(k) { return this._attrs.has(k) ? this._attrs.get(k) : null; }
    hasAttribute(k) { return this._attrs.has(k); }
    setAttribute(k, v) {
      const s = String(v);
      this._attrs.set(k, s);
      if (k === 'class') this._cls = new Set(s.split(/\s+/).filter(Boolean));
    }
    removeAttribute(k) {
      this._attrs.delete(k);
      if (k === 'class') this._cls.clear();
    }
    appendChild(ch) {
      if (ch.parentNode) ch.parentNode.removeChild(ch);
      ch.parentNode = this;
      this.childNodes.push(ch);
      return ch;
    }
    insertBefore(ch, ref) {
      if (!ref) return this.appendChild(ch);
      if (ch.parentNode) ch.parentNode.removeChild(ch);
      const idx = this.childNodes.indexOf(ref);
      ch.parentNode = this;
      if (idx >= 0) this.childNodes.splice(idx, 0, ch);
      else this.childNodes.push(ch);
      return ch;
    }
    removeChild(ch) {
      const i = this.childNodes.indexOf(ch);
      if (i >= 0) { this.childNodes.splice(i, 1); ch.parentNode = null; }
      return ch;
    }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); }
    contains(node) {
      let cur = node;
      while (cur) { if (cur === this) return true; cur = cur.parentNode; }
      return false;
    }
    matches(sel) { return matchSel(this, sel); }
    closest(sel) {
      let cur = this;
      while (cur && cur.nodeType === 1) { if (matchSel(cur, sel)) return cur; cur = cur.parentElement; }
      return null;
    }
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => {
        for (const c of n.childNodes) {
          if (c.nodeType === 1) {
            if (matchSel(c, sel)) out.push(c);
            walk(c);
          }
        }
      };
      walk(this);
      return out;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    attachShadow() {
      this.shadowRoot = new El('shadow-root');
      this.shadowRoot.host = this;
      return this.shadowRoot;
    }
    getBoundingClientRect() { return { left: 100, top: 600, width: 280, height: 180 }; }
    addEventListener(type, fn) {
      let s = this._listeners.get(type);
      if (!s) { s = new Set(); this._listeners.set(type, s); }
      s.add(fn);
    }
    removeEventListener(type, fn) { this._listeners.get(type)?.delete(fn); }
    dispatchEvent(ev) {
      const e = typeof ev === 'string' ? { type: ev, target: this, stopPropagation() {}, preventDefault() {} } : ev;
      const s = this._listeners.get(e.type);
      if (s) for (const fn of [...s]) fn(e);
    }
  }

  const html = new El('html');
  html.setAttribute('data-ag-cs-lang', 'zh-CN');
  const body = new El('body');
  html.appendChild(body);
  const doc = {
    documentElement: html,
    body,
    createElement: (t) => new El(t),
    createElementNS: (_ns, t) => new El(t),
    querySelector: (s) => body.querySelector(s),
    querySelectorAll: (s) => body.querySelectorAll(s),
    addEventListener: (t, f) => body.addEventListener(t, f),
    removeEventListener: (t, f) => body.removeEventListener(t, f),
    dispatchEvent: (e) => body.dispatchEvent(e),
    execCommand: () => true,
  };
  let refreshCount = 0;
  const win = {
    document: doc,
    innerWidth: 1200,
    innerHeight: 800,
    MutationObserver: class { observe() {} disconnect() {} },
    __agPrismTelemetry: { refresh: () => { refreshCount++; } },
  };
  return { doc, win, body, El, getRefreshCount: () => refreshCount };
}

function makeSampleSnap(tps = 68.4, rounds = 3, uf = 0.82) {
  return {
    groups: [
      {
        id: 'gemini',
        name: 'Gemini',
        windows: {
          '5h': { remainingFraction: 0.72, resetTime: Date.now() + 3600_000 * 2 },
          weekly: { remainingFraction: 0.91, resetTime: Date.now() + 86400_000 * 3 },
        },
      },
      {
        id: 'claude',
        name: 'Claude / GPT',
        windows: {
          '5h': { remainingFraction: 0.15, resetTime: Date.now() + 3600_000 },
          weekly: { remainingFraction: 0.44, resetTime: Date.now() + 86400_000 * 5 },
        },
      },
    ],
    isUsingLocalGeminiApiKey: true,
    speed: {
      model: 'gemini-3-pro',
      routedModel: 'gemini-3-pro-exp',
      steps: 14,
      rounds,
      requests: 7,
      counts: { toolCalls: 9, thinkingOutput: 8200 },
      costUsd: 0.58,
      tps: 55.2,
      sessionTps: 52.0,
      peakTps: 91.5,
      latestTps: tps,
      recentTps: [41.2, 48.0, 56.4, tps],
      recentSamples: [
        { tps: 41.2, cr: 72.1, out: 620, ttft: 1.2 },
        { tps: 48.0, cr: 75.5, out: 740, ttft: 1.0 },
        { tps: 56.4, cr: 78.2, out: 810, ttft: 0.9 },
        { tps, cr: 81.8, out: 917, ttft: 0.84 },
      ],
      ttftSeconds: 0.84,
      sessionTtftSeconds: 0.92,
      modelSeconds: 245,
      toolSeconds: 79,
      latestCacheRate: 0.76,
      avgCacheRate: 0.68,
      tokens: {
        inputTokens: 98000,
        uncachedTokens: 24000,
        cachedTokens: 74000,
        outputTokens: 26500,
        thinkingTokens: 8200,
        totalTokens: 124500,
      },
      cache: {
        latestCachedTokens: 18200,
        latestInputTokens: 24000,
        latestCacheWriteTokens: 0,
        hitRate: 0.68,
        latestHitRate: 0.76,
      },
      taskUsage: {
        subagents: 2,
        subagentTokens: 18400,
        tokens: { totalTokens: 124500 },
        cache: { hitRate: 0.707 },
      },
      subagentItems: [
        { id: 'sub-1', title: 'Research Agent', status: 'done', model: 'Gemini Helium', usedTokens: 99300, maxTokens: 512000, usedPct: 19.4, totalTokens: 18400, cacheRate: 70.7, tps: 142.3, requests: 12, toolCalls: 48, costUsd: 0.28 },
      ],
      context: {
        usedFraction: uf,
        usedTokens: Math.round(512000 * uf),
        maxTokens: 512000,
        model: 'gemini-3-pro',
        compactions: 1,
        categories: [
          { k: 'msg', tokens: 75600, pct: 14.8 },
          { k: 'sys', tokens: 4500, pct: 0.9 },
          { k: 'stool', tokens: 13500, pct: 2.6 },
          { k: 'skill', tokens: 4200, pct: 0.8 },
          { k: 'rule', tokens: 3000, pct: 0.6 },
          { k: 'sub', tokens: 2900, pct: 0.6 },
          { k: 'plug', tokens: 1500, pct: 0.3 },
          { k: 'mcp', tokens: 493, pct: 0.1 },
        ],
        models: [
          { key: 'gemini neon', name: 'Neon', role: 'planner', usedTokens: 105700, maxTokens: 512000, usedPct: 20.6, compactions: 1, isCurrent: true },
          { key: 'gemini helium', name: 'Helium', role: 'execution', usedTokens: 99300, maxTokens: 512000, usedPct: 19.4, compactions: 1, isCurrent: false },
        ],
      },
    },
  };
}

test('pt-status-bar mounts 0 DOM when disabled or in prism style', () => {
  const { doc, win, body, El } = createMockDom();
  const ft = new El('div', { class: 'agy-composer-footer' });
  body.appendChild(ft);

  const c1 = createPtStatusBarController({ win, doc, telemetryModule: 'on', telemetryBarStyle: 'prism' });
  assert.equal(c1.isEnabled(), false);
  assert.equal(body.querySelector('[data-milet-pt-bar]'), null);
  c1.destroy();

  const c2 = createPtStatusBarController({ win, doc, telemetryModule: 'off', telemetryBarStyle: 'powertools' });
  assert.equal(c2.isEnabled(), false);
  assert.equal(body.querySelector('[data-milet-pt-bar]'), null);
  c2.destroy();
});

test('pt-status-bar renders 3 PowerTools triggers, dual quota ring, tone/compact toggles, and 3 independent popovers', () => {
  const { doc, win, body, El, getRefreshCount } = createMockDom();
  const conv = new El('div', { 'data-testid': 'conversation-view', 'data-cascade-id': 'cid-1' });
  const ft = new El('div', { class: 'agy-composer-footer' });
  ft.appendChild(new El('div', { class: 'left-group' }));
  ft.appendChild(new El('div', { class: 'send-group' }));
  conv.appendChild(ft);
  body.appendChild(conv);

  const ctl = createPtStatusBarController({
    win, doc,
    telemetryModule: 'on',
    telemetryBarStyle: 'powertools',
    ptBarContextRing: 'on',
    ptBarSpeedStats: 'on',
    ptBarQuotaRing: 'on',
    ptBarIndicatorTone: 'semantic',
    ptBarCompact: 'off',
  });
  assert.equal(ctl.isEnabled(), true);
  assert.equal(ctl.getDebugState().barCount, 1);

  const host = ft.querySelector('[data-milet-pt-bar="1"]');
  assert.ok(host && host.shadowRoot, 'PowerTools bar must mount shadow DOM host inside composer footer');
  assert.equal(ft.children[1], host, 'Bar must insert before last send group');

  // Single snapshot already populates recentTps sparkline and all rich PowerTools fields
  ctl.onSnapshot({ anc: ft, cid: 'cid-1', snap: makeSampleSnap(68.4, 3, 0.82) });

  const sr = host.shadowRoot;
  const tCtx = sr.querySelector('[data-testid="milet-pt-context-trigger"]');
  const tSpd = sr.querySelector('[data-testid="milet-pt-speed-trigger"]');
  const tQta = sr.querySelector('[data-testid="milet-pt-quota-trigger"]');
  assert.ok(tCtx && tSpd && tQta);
  assert.equal(tCtx.hidden, false);
  assert.equal(tSpd.hidden, false);
  assert.equal(tQta.hidden, false);
  assert.ok(tQta.querySelector('[data-testid="milet-pt-dual-quota-ring"]'), 'Must render dual quota ring for 5h+weekly');
  assert.equal(tCtx.style.color, 'var(--wn)', '82% context must use warning semantic color');
  assert.equal(tSpd.style.color, 'var(--ok)', '68.4 TPS must use success semantic color');

  // Verify fixed SpeedIcon needle attributes & tok/s label
  const needle = tSpd.querySelector('line');
  assert.ok(needle, 'SpeedIcon must include needle line');
  assert.equal(needle.getAttribute('class'), 'pt-nd', 'Needle must use class attribute (not cls)');
  assert.match(String(needle.getAttribute('transform') || ''), /^rotate\(-?\d+ 12 12\.2\)$/, 'Needle must rotate explicitly around (12, 12.2)');
  assert.match(tSpd.querySelector('.pt-lbl').textContent, /tok\/s$/, 'Speed label must use tok/s unit');

  // 1) Context popover (in document.body portal): 8-category swatches + lowercase k + step cache + Orchestrator + Subagent + /compact
  tCtx.dispatchEvent('click');
  const portal = doc.querySelector('[data-milet-pt-portal="1"]');
  assert.ok(portal && portal.shadowRoot, 'Popovers must render inside document.body portal to escape overflow:hidden');
  assert.equal(ft.querySelector('[data-testid="milet-pt-context-popover"]'), null, 'Popover must not live inside footer shadow root');
  const pSr = portal.shadowRoot;
  const pCtx = pSr.querySelector('[data-testid="milet-pt-context-popover"]');
  const pSpd = pSr.querySelector('[data-testid="milet-pt-stats-popover"]');
  const pQta = pSr.querySelector('[data-testid="milet-pt-quota-popover"]');
  assert.equal(pCtx.hidden, false);
  assert.equal(pSpd.hidden, true);
  assert.equal(pQta.hidden, true);
  assert.match(String(pCtx.style.bottom || ''), /^\d+px$/, 'Portal popover must compute fixed bottom from trigger rect');
  assert.match(String(pCtx.style.left || ''), /^\d+px$/, 'Portal popover must compute clamped fixed left from trigger rect');
  // Clicking inside the portal must not dismiss the open popover
  doc.dispatchEvent({ type: 'click', target: portal, stopPropagation() {}, preventDefault() {} });
  assert.equal(pCtx.hidden, false, 'Click inside portal must keep popover open');
  assert.ok(pCtx.querySelector('.pt-sw'), 'Context popover must render square swatches');
  assert.ok(pCtx.querySelector('[data-testid="milet-pt-ctx-row-mcp"]'), 'Context popover must render 8-category breakdown incl. MCP');
  const collectText = (n) => (n ? (n.textContent || '') + (n.childNodes || []).map(collectText).join(' ') : '');
  assert.match(collectText(pCtx.querySelector('[data-testid="milet-pt-ctx-row-msg"]')), /75\.6k/, 'Tokens must use lowercase k with 1 decimal');
  assert.ok(pCtx.querySelector('[data-testid="milet-pt-step-cache-bar"]'), 'Context popover must render step cache breakdown bar');
  assert.ok(pCtx.querySelector('[data-testid="milet-pt-orch-ctx"]'), 'Context popover must render Orchestrator context section');
  assert.ok(pCtx.querySelector('[data-testid="milet-pt-sub-ctx"]'), 'Context popover must render Subagent context section');
  assert.equal(pCtx.querySelector('[data-testid="milet-pt-compact-btn"]'), null, 'Context popover must not render removed /compact button');

  // 2) Speed stats popover: cost row + dual-line sparkline + collapsible more stats + subagent rollup
  tSpd.dispatchEvent('click');
  assert.equal(pCtx.hidden, true);
  assert.equal(pSpd.hidden, false);
  assert.ok(pSpd.querySelector('[data-testid="milet-pt-cost-row"]'), 'Stats popover must render API reference cost row');
  assert.ok(pSpd.querySelector('[data-testid="milet-pt-sparkline"]'), 'recentSamples >= 2 must render sparkline SVG immediately');
  assert.ok(pSpd.querySelector('[data-testid="milet-pt-cache-line"]'), 'Dual-line sparkline must render cache hit rate curve');
  assert.ok(pSpd.querySelector('[data-testid="milet-pt-sub-rollup"]'), 'Stats popover must render subagent rollup section');
  const moreToggle = pSpd.querySelector('[data-testid="milet-pt-more-toggle"]');
  const moreBody = pSpd.querySelector('[data-testid="milet-pt-more-stats"]');
  assert.ok(moreToggle && moreBody);
  assert.equal(moreBody.hidden, true, 'More statistics must start collapsed');
  moreToggle.dispatchEvent('click');
  assert.equal(moreBody.hidden, false, 'More statistics must expand on click');
  assert.equal(moreToggle.getAttribute('aria-expanded'), 'true');
  assert.ok(moreBody.querySelectorAll('.pt-kv').length >= 5, 'Expanded more stats must include input/cache/output/thinking/requests');

  // 3) Quota popover: weekly pace tick mark, 2-row pace info, and refresh button
  tQta.dispatchEvent('click');
  assert.equal(pSpd.hidden, true);
  assert.equal(pQta.hidden, false);
  assert.ok(pQta.querySelector('[data-testid="milet-pt-pace-tick"]'), 'Weekly quota bar must render linear pace tick mark');
  assert.ok(pQta.querySelector('[data-testid="milet-pt-pace-info"]'), 'Weekly quota must render 2-row pace summary');
  const refBtn = pQta.querySelector('[data-testid="milet-pt-quota-refresh"]');
  assert.ok(refBtn);
  refBtn.dispatchEvent('click');
  assert.equal(getRefreshCount(), 1, 'Quota refresh button must call telemetry.refresh');

  // Tone muted + compact icon-only mode
  ctl.sync({ ptBarIndicatorTone: 'muted', ptBarCompact: 'on' });
  assert.equal(tCtx.style.color, '', 'Muted tone must clear semantic color');
  assert.equal(tCtx.querySelector('.pt-lbl'), null, 'Compact mode must hide text labels');
  assert.equal(tCtx.getAttribute('data-compact'), '1');

  // Switching back to prism unmounts cleanly with 0 residue (including portal)
  ctl.sync({ telemetryBarStyle: 'prism' });
  assert.equal(ctl.isEnabled(), false);
  assert.equal(ctl.getDebugState().barCount, 0);
  assert.equal(body.querySelector('[data-milet-pt-bar]'), null);
  assert.equal(body.querySelector('[data-milet-pt-portal]'), null);
  ctl.destroy();
});

test('pt-status-bar module-level onSnapshot populates bar after off -> on transition', () => {
  const { doc, win, body, El } = createMockDom();
  const conv = new El('div', { 'data-testid': 'conversation-view', 'data-cascade-id': 'cid-2' });
  const ft = new El('div', { class: 'agy-composer-footer' });
  ft.appendChild(new El('div', { class: 'left-group' }));
  ft.appendChild(new El('div', { class: 'send-group' }));
  conv.appendChild(ft);
  body.appendChild(conv);

  const ctl = createPtStatusBarController({ win, doc, telemetryModule: 'off', telemetryBarStyle: 'powertools' });
  assert.equal(ctl.isEnabled(), false);
  assert.equal(typeof ptBarApi.onSnapshot, 'function', 'Module API must expose onSnapshot delegating to active controller');

  ctl.sync({ telemetryModule: 'on', telemetryBarStyle: 'powertools' });
  assert.equal(ctl.isEnabled(), true);
  assert.equal(ctl.getDebugState().barCount, 1);

  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-2', snap: makeSampleSnap(164.7, 3, 0.206) });
  const sr = ft.querySelector('[data-milet-pt-bar="1"]').shadowRoot;
  assert.equal(sr.querySelector('[data-testid="milet-pt-speed-trigger"]').querySelector('.pt-lbl').textContent, '165 tok/s');
  assert.equal(sr.querySelector('[data-testid="milet-pt-context-trigger"]').querySelector('.pt-lbl').textContent, '20.6%');
  ctl.destroy();
});

test('pt-status-bar anchors right after model-selector-trigger, expands category children, scrolls >3 subagents, and aligns popovers 1:1', () => {
  const { doc, win, body, El } = createMockDom();
  win.getComputedStyle = (el) => ({ display: el?.style?.display || '' });

  const conv = new El('div', { 'data-testid': 'conversation-view', 'data-cascade-id': 'cid-align' });
  const ft = new El('div', { class: 'agy-composer-footer' });
  ft.style.display = 'flex';
  const left = new El('div', { class: 'left-group' });
  left.style.display = 'flex';
  const msWrap = new El('div', { class: 'ms-wrap' });
  const ms = new El('button', { 'data-testid': 'model-selector-trigger' });
  msWrap.appendChild(ms);
  const plusBtn = new El('button', { class: 'plus-btn' });
  left.appendChild(plusBtn);
  left.appendChild(msWrap);
  const send = new El('div', { class: 'send-group' });
  ft.appendChild(left);
  ft.appendChild(send);
  conv.appendChild(ft);
  body.appendChild(conv);

  const ctl = createPtStatusBarController({
    win, doc,
    telemetryModule: 'on',
    telemetryBarStyle: 'powertools',
    ptBarContextRing: 'on',
    ptBarSpeedStats: 'on',
    ptBarQuotaRing: 'on',
    ptBarIndicatorTone: 'semantic',
    ptBarCompact: 'off',
  });
  const host = left.querySelector('[data-milet-pt-bar="1"]');
  assert.ok(host, 'Bar must mount inside left flex group next to model selector');
  assert.equal(left.children[2], host, 'Bar must sit immediately after model-selector wrapper');
  assert.equal(ft.querySelector('[data-milet-pt-bar="1"]'), host, 'Only one bar mounted');

  const styleTxt = doc.querySelector('[data-milet-pt-portal="1"]').shadowRoot.querySelector('style').textContent;
  assert.ok(host.shadowRoot.querySelector('style').textContent.includes('margin-right:0'), 'Host CSS must not use margin-right:auto');
  assert.ok(styleTxt.includes('max-height:192px'), 'Subagent list must cap visible height to ~3 rows with scrolling');
  assert.ok(styleTxt.includes('::-webkit-scrollbar-button{display:none'), 'Scrollbar arrows must be hidden');
  assert.ok(styleTxt.includes('::-webkit-scrollbar-thumb{background:transparent'), 'Scrollbar thumb must be hidden by default');

  const snap = makeSampleSnap(174.4, 4, 0.391);
  snap.speed.context.categories = [
    { k: 'msg', label: 'Chat Messages', tokens: 175100, pct: 34.2, children: [{ label: 'User', tokens: 25100, pct: 4.9 }, { label: 'Assistant', tokens: 150000, pct: 29.3 }] },
    { k: 'sys', label: 'System Prompt', tokens: 4200, pct: 0.8, children: [{ label: 'System prompt', tokens: 4200, pct: 0.8 }] },
    { k: 'stool', label: 'Tools', tokens: 12500, pct: 2.4, children: [{ label: 'read_file', tokens: 8000, pct: 1.6 }, { label: 'run_command', tokens: 4500, pct: 0.8 }] },
  ];
  snap.speed.context.models = [
    { key: 'gemini neon', name: 'Neon', fullName: 'Gemini Neon (Medium)', role: 'planner', usedTokens: 200100, maxTokens: 512000, usedPct: 39.1, compactions: 0, isCurrent: true },
    { key: 'gemini helium', name: 'Helium', fullName: 'Gemini Helium (Medium)', role: 'execution', usedTokens: 158000, maxTokens: 512000, usedPct: 30.9, compactions: 0, isCurrent: false },
  ];
  snap.speed.subagentItems = [1, 2, 3, 4].map((i) => ({
    id: `sub-${i}`,
    title: `Tweet Extractor ${i}`,
    status: 'done',
    model: 'Gemini Hydrogen (tiered)',
    routingBadge: 'tiered',
    usedTokens: 67000 + i * 1000,
    maxTokens: 512000,
    usedPct: 13.1 + i,
    totalTokens: 913900,
    cacheRate: 75.9,
    tps: 289.2,
    requests: 12,
    toolCalls: 48,
    costUsd: 0.61,
    compactions: 1,
  }));
  snap.speed.taskUsage.subagents = 4;

  const collectText = (n) => (n ? (n.textContent || '') + (n.childNodes || []).map(collectText).join(' ') : '');
  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-align', snap });
  const sr = host.shadowRoot;
  const pSr = doc.querySelector('[data-milet-pt-portal="1"]').shadowRoot;
  sr.querySelector('[data-testid="milet-pt-context-trigger"]').dispatchEvent('click');

  const pCtx = pSr.querySelector('[data-testid="milet-pt-context-popover"]');
  const msgRow = pCtx.querySelector('[data-testid="milet-pt-ctx-row-msg"]');
  const sysRow = pCtx.querySelector('[data-testid="milet-pt-ctx-row-sys"]');
  assert.equal(msgRow.tagName, 'BUTTON', 'Category with >=2 children must be expandable button');
  assert.equal(sysRow.tagName, 'DIV', 'Category with single redundant child matching parent must not show arrow');
  assert.equal(pCtx.querySelector('[data-testid="milet-pt-ctx-row-msg-kids"]'), null);
  msgRow.dispatchEvent('click');
  const msgKids = pCtx.querySelector('[data-testid="milet-pt-ctx-row-msg-kids"]');
  assert.ok(msgKids && msgKids.children.length === 2, 'Clicking expandable row must toggle child breakdown rows');

  const orch = pCtx.querySelector('[data-testid="milet-pt-orch-ctx"]');
  assert.ok(orch);
  assert.match(collectText(orch), /规划.*Neon.*当前.*39\.1%/, 'Orchestrator planner row must match screenshot');
  assert.match(collectText(orch), /执行.*Helium.*30\.9%/, 'Orchestrator execution row must match screenshot');
  assert.equal(orch.querySelector('.mi').getAttribute('title'), 'Gemini Neon (Medium)', 'Orchestrator row must keep fullName tooltip');

  const subHdrEl = pCtx.querySelector('[data-testid="milet-pt-sub-ctx-hdr"]');
  assert.ok(subHdrEl.querySelector('svg'), 'Subagent header must render robot SVG icon');
  assert.match(collectText(subHdrEl), /子智能体上下文.*4/);
  assert.equal(pCtx.querySelector('[data-testid="milet-pt-sub-list"]'), null, 'Subagent list must stay collapsed until clicking View details');
  const subTgl = pCtx.querySelector('[data-testid="milet-pt-sub-toggle"]');
  assert.ok(subTgl, 'Subagent toggle button must render');
  assert.match(collectText(subTgl), /查看详情/);
  subTgl.dispatchEvent('click');
  const subList = pCtx.querySelector('[data-testid="milet-pt-sub-list"]');
  assert.ok(subList, 'Subagent list must render after clicking View details');
  assert.equal(subList.children.length, 4, 'All 4 subagents rendered inside scrollable .sub-list');
  const firstSub = subList.children[0];
  assert.match(collectText(firstSub), /Hydrogen.*tiered/);
  assert.match(collectText(firstSub), /总 913\.9k.*缓存 75\.9%.*289 tok\/s.*\$0\.61/);

  // Closing and reopening popover resets subagents to collapsed
  sr.querySelector('[data-testid="milet-pt-speed-trigger"]').dispatchEvent('click');
  const pSpd = pSr.querySelector('[data-testid="milet-pt-stats-popover"]');
  assert.match(collectText(pSpd), /近期吞吐与缓存/);
  assert.match(collectText(pSpd), /近 4 次 均值/);
  assert.ok(pSpd.querySelector('.sp-det'), 'Sparkline card must render detail footer row');
  const rollHdr = pSpd.querySelector('[data-testid="milet-pt-sub-rollup-hdr"]');
  assert.ok(rollHdr && rollHdr.querySelector('svg'), 'Stats subagent rollup header must render robot SVG icon');
  doc.dispatchEvent({ type: 'click', target: body, stopPropagation() {}, preventDefault() {} });
  sr.querySelector('[data-testid="milet-pt-context-trigger"]').dispatchEvent('click');
  assert.equal(pCtx.querySelector('[data-testid="milet-pt-sub-list"]'), null, 'Reopening popover must start with subagents collapsed again');

  // Toggle triggers off -> bar stays right next to model selector (never shifts right)
  ctl.sync({ ptBarSpeedStats: 'off', ptBarQuotaRing: 'off' });
  assert.equal(left.children[2], host);
  ctl.destroy();
});

test('normalizeRendererTrajectory preserves tokenBreakdown, invokeSubagent labels, and metadata subagentSpec', async () => {
  const { normalizeRendererTrajectory } = await import('../vendor/pulse-dashboard/sidecars/panel/renderer-rpc-normalizers.mjs');
  const subId = '11111111-2222-3333-4444-555555555555';
  const norm = normalizeRendererTrajectory({
    status: 'CASCADE_RUN_STATUS_1',
    trajectory: {
      cascadeId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
      metadata: {
        subagentName: 'Helper',
        subagentSpec: { role: 'Tweet Extractor', typeName: 'browser' },
      },
      steps: [
        {
          type: 'CORTEX_STEP_TYPE_INVOKE_SUBAGENT',
          invokeSubagent: {
            conversationId: subId,
            role: 'Code Reviewer',
            typeName: 'research',
            results: [{ conversationId: subId, role: 'Code Reviewer', typeName: 'research' }],
          },
        },
      ],
      generatorMetadata: [
        {
          stepIndices: [0],
          chatModel: {
            usage: { inputTokens: '100', outputTokens: '20' },
            chatStartMetadata: {
              contextWindowMetadata: {
                estimatedTokensUsed: 1200,
                maxContextTokens: 512000,
                tokenBreakdown: {
                  groups: [
                    { label: 'Chat Messages', tokens: 900, children: [{ label: 'User', tokens: 300 }, { label: 'Assistant', tokens: 600 }] },
                  ],
                },
              },
            },
          },
        },
      ],
    },
  }, 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee');

  assert.deepEqual(norm.trajectory.metadata.subagentSpec, { role: 'Tweet Extractor', typeName: 'browser' });
  assert.equal(norm.trajectory.metadata.subagentName, 'Helper');
  assert.equal(norm.trajectory.steps[0].invokeSubagent.role, 'Code Reviewer');
  assert.equal(norm.trajectory.steps[0].invokeSubagent.results[0].role, 'Code Reviewer');
  const tb = norm.trajectory.generatorMetadata[0].chatModel.chatStartMetadata.contextWindowMetadata.tokenBreakdown;
  assert.equal(tb.groups.length, 1);
  assert.equal(tb.groups[0].children.length, 2);
});

test('pt-status-bar heals stale 8-char hex subagent titles from live DOM subagent-node', () => {
  const { doc, win, body, El } = createMockDom();
  const conv = new El('div', { 'data-testid': 'conversation-view', 'data-cascade-id': 'cid-heal' });
  const subNode = new El('div', { 'data-testid': 'subagent-node', 'data-cascade-id': '18236cac-0000-4000-8000-000000000001' });
  subNode.textContent = 'Tweet Extractor Agent\nRunning...';
  conv.appendChild(subNode);
  const ft = new El('div', { class: 'agy-composer-footer' });
  ft.appendChild(new El('div', { class: 'left-group' }));
  ft.appendChild(new El('div', { class: 'send-group' }));
  conv.appendChild(ft);
  body.appendChild(conv);

  const ctl = createPtStatusBarController({
    win, doc,
    telemetryModule: 'on',
    telemetryBarStyle: 'powertools',
  });
  const snap = makeSampleSnap(120, 2, 0.3);
  snap.speed.subagentItems = [
    { id: '18236cac-0000-4000-8000-000000000001', title: '18236cac', status: 'done', model: 'Gemini Hydrogen', usedTokens: 50000, maxTokens: 512000, usedPct: 9.8, totalTokens: 100000 },
  ];
  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-heal', snap });
  const sr = ft.querySelector('[data-milet-pt-bar="1"]').shadowRoot;
  const pSr = doc.querySelector('[data-milet-pt-portal="1"]').shadowRoot;
  sr.querySelector('[data-testid="milet-pt-context-trigger"]').dispatchEvent('click');
  pSr.querySelector('[data-testid="milet-pt-sub-toggle"]').dispatchEvent('click');
  const collectText = (n) => (n ? (n.textContent || '') + (n.childNodes || []).map(collectText).join(' ') : '');
  const txt = collectText(pSr.querySelector('[data-testid="milet-pt-sub-list"]'));
  assert.match(txt, /Tweet Extractor Agent/, 'Stale 8-char hex title must be replaced by live subagent-node title');
  assert.doesNotMatch(txt, /18236cac/, 'Stale hex prefix must not remain visible');
  ctl.destroy();
});

test('protobuf-ES tokenBreakdown shape (name/estimatedTokens/items) survives normalizeRendererTrajectory + normalizeHostCategories', async () => {
  const { normalizeRendererTrajectory } = await import('../vendor/pulse-dashboard/sidecars/panel/renderer-rpc-normalizers.mjs');
  const { normalizeHostCategories } = await import('../vendor/pulse-dashboard/sidecars/panel/context.mjs');
  const norm = normalizeRendererTrajectory({
    status: 'CASCADE_RUN_STATUS_1',
    trajectory: {
      cascadeId: 'aaaaaaaa-bbbb-cccc-dddd-ffffffffffff',
      steps: [],
      generatorMetadata: [
        {
          stepIndices: [0],
          chatModel: {
            usage: { inputTokens: '100', outputTokens: '20' },
            chatStartMetadata: {
              contextWindowMetadata: {
                estimatedTokensUsed: 10000n,
                maxContextTokens: 512000n,
                tokenBreakdown: {
                  groups: [
                    {
                      label: '',
                      name: 'Plugins',
                      tokens: 0n,
                      estimatedTokens: 2000n,
                      items: [
                        { label: '', name: 'milet-obsidian-prism', tokens: 0n, estimatedTokens: 1400n },
                        { label: '', name: 'agy-powertools', tokens: 0n, estimatedTokens: 600n },
                      ],
                    },
                    {
                      label: '',
                      name: 'System Prompt',
                      tokens: 0n,
                      estimatedTokens: 8000n,
                      items: [
                        { label: '', name: 'skills', tokens: 0n, estimatedTokens: 3000n },
                        { label: '', name: 'core', tokens: 0n, estimatedTokens: 5000n },
                      ],
                    },
                  ],
                },
              },
            },
          },
        },
      ],
    },
  }, 'aaaaaaaa-bbbb-cccc-dddd-ffffffffffff');
  const tb = norm.trajectory.generatorMetadata[0].chatModel.chatStartMetadata.contextWindowMetadata.tokenBreakdown;
  assert.equal(tb.groups.length, 2);
  assert.equal(tb.groups[0].label, 'Plugins');
  assert.equal(tb.groups[0].tokens, 2000);
  assert.equal(tb.groups[0].children[0].label, 'milet-obsidian-prism');

  const cats = normalizeHostCategories(tb.groups, 10000, 512000);
  const plug = cats.find((c) => c.k === 'plug');
  const skill = cats.find((c) => c.k === 'skill');
  assert.ok(plug && plug.children.length === 2, 'Plugins must keep both child items');
  assert.equal(plug.children[0].label, 'milet-obsidian-prism');
  assert.ok(skill && skill.tokens === 3000, 'skills child must split out from System Prompt');
});

test('pt-status-bar loads uncached category details on click, caches them, and collapses on close', () => {
  const { doc, win, body, El, getRefreshCount } = createMockDom();
  const conv = new El('div', { 'data-testid': 'conversation-view', 'data-cascade-id': 'cid-lazy' });
  const ft = new El('div', { class: 'agy-composer-footer' });
  ft.appendChild(new El('div', { class: 'left-group' }));
  ft.appendChild(new El('div', { class: 'send-group' }));
  conv.appendChild(ft);
  body.appendChild(conv);

  const ctl = createPtStatusBarController({ win, doc, telemetryModule: 'on', telemetryBarStyle: 'powertools' });
  const snapNoKids = makeSampleSnap(100, 2, 0.25);
  snapNoKids.speed.context.categories = [
    { k: 'skill', label: 'Skills', tokens: 4200, pct: 0.8 },
    { k: 'plug', label: 'Plugins', tokens: 1500, pct: 0.3 },
  ];
  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-lazy', snap: snapNoKids });
  const sr = ft.querySelector('[data-milet-pt-bar="1"]').shadowRoot;
  const pSr = doc.querySelector('[data-milet-pt-portal="1"]').shadowRoot;
  const tCtx = sr.querySelector('[data-testid="milet-pt-context-trigger"]');
  const pCtx = pSr.querySelector('[data-testid="milet-pt-context-popover"]');
  const collectText = (n) => (n ? (n.textContent || '') + (n.childNodes || []).map(collectText).join(' ') : '');

  tCtx.dispatchEvent('click');
  const plugRow = pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug"]');
  assert.equal(plugRow.tagName, 'BUTTON', 'Uncached category must render expandable lazy button');
  assert.equal(getRefreshCount(), 0, 'Opening popover must NOT trigger refresh before clicking category');

  plugRow.dispatchEvent('click');
  assert.equal(getRefreshCount(), 1, 'Clicking uncached category must trigger 1 on-demand refresh');
  assert.ok(pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug-loading"]'), 'Must show loading placeholder');

  // Snapshot returns with real children -> cached immediately & rendered
  const snapWithKids = makeSampleSnap(100, 2, 0.25);
  snapWithKids.speed.context.categories = [
    { k: 'skill', label: 'Skills', tokens: 4200, pct: 0.8, children: [{ label: 'code-review', tokens: 2400, pct: 0.5 }, { label: 'karpathy', tokens: 1800, pct: 0.3 }] },
    { k: 'plug', label: 'Plugins', tokens: 1500, pct: 0.3, children: [{ label: 'milet-obsidian-prism', tokens: 1000, pct: 0.2 }, { label: 'agy-powertools', tokens: 500, pct: 0.1 }] },
  ];
  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-lazy', snap: snapWithKids });
  assert.match(collectText(pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug-kids"]')), /milet-obsidian-prism/);

  // Close popover -> clears expanded state
  doc.dispatchEvent({ type: 'click', target: body, stopPropagation() {}, preventDefault() {} });
  // Stale snapshot without kids arrives -> cache still serves kids without refreshing again
  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-lazy', snap: snapNoKids });
  tCtx.dispatchEvent('click');
  assert.equal(pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug-kids"]'), null, 'Reopening popover must start collapsed');
  pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug"]').dispatchEvent('click');
  assert.equal(getRefreshCount(), 1, 'Re-expanding from cache must NOT trigger another refresh');
  assert.match(collectText(pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug-kids"]')), /milet-obsidian-prism/);
  ctl.destroy();
});

test('TrajectoryJson retains tokenBreakdown, invokeSubagent labels, and trajectoryMetadata.subagentSpec', async () => {
  const { TrajectoryJson } = await import('../vendor/pulse-dashboard/sidecars/panel/trajectory-json.mjs');
  const tj = new TrajectoryJson();
  tj.write(JSON.stringify({
    trajectory: {
      cascadeId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
      metadata: { subagentName: 'Helper', subagentSpec: { role: 'Tweet Extractor', typeName: 'browser' } },
      steps: [{
        type: 'CORTEX_STEP_TYPE_INVOKE_SUBAGENT',
        invokeSubagent: {
          conversationId: '11111111-2222-3333-4444-555555555555',
          role: 'Code Reviewer',
          typeName: 'research',
          results: [{ conversationId: '11111111-2222-3333-4444-555555555555', role: 'Code Reviewer', typeName: 'research' }],
        },
      }],
      generatorMetadata: [{
        stepIndices: [0],
        chatModel: {
          usage: { inputTokens: '100', outputTokens: '20' },
          chatStartMetadata: {
            contextWindowMetadata: {
              estimatedTokensUsed: 5000,
              maxContextTokens: 512000,
              tokenBreakdown: {
                groups: [{ name: 'Plugins', estimatedTokens: 2000, items: [{ name: 'milet-obsidian-prism', estimatedTokens: 1400 }] }],
              },
            },
          },
        },
      }],
    },
  }));
  const parsed = tj.end();
  assert.deepEqual(parsed.trajectory.metadata.subagentSpec, { role: 'Tweet Extractor', typeName: 'browser' });
  assert.equal(parsed.trajectory.metadata.subagentName, 'Helper');
  assert.equal(parsed.trajectory.steps[0].invokeSubagent.role, 'Code Reviewer');
  assert.equal(parsed.trajectory.steps[0].invokeSubagent.results[0].role, 'Code Reviewer');
  const tb = parsed.trajectory.generatorMetadata[0].chatModel.chatStartMetadata.contextWindowMetadata.tokenBreakdown;
  assert.equal(tb.groups[0].name, 'Plugins');
  assert.equal(tb.groups[0].items[0].name, 'milet-obsidian-prism');
});

test('post-compaction calibrates Orchestrator models, uses trajectory.tokenBreakdown, and hides stale step-cache bar', async () => {
  const { trajectoryMetrics } = await import('../vendor/pulse-dashboard/sidecars/panel/metrics.mjs');
  const res = trajectoryMetrics({
    status: 'CASCADE_RUN_STATUS_1',
    numTotalSteps: 4,
    contextWindowUsage: { estimatedTokensUsed: 33400, maxContextTokens: 512000, estimatedAfterCompaction: true, lastStepIndex: 3 },
    compactedAtStepIndices: [2],
    trajectory: {
      cascadeId: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
      tokenBreakdown: {
        groups: [{ label: 'Plugins', tokens: 2000, children: [{ label: 'milet-obsidian-prism', tokens: 1200 }, { label: 'other', tokens: 800 }] }],
      },
      steps: [
        { type: 'USER_INPUT', status: 'DONE' },
        { type: 'PLANNER_RESPONSE', status: 'DONE' },
        { type: 'CHECKPOINT', status: 'DONE', checkpoint: { intentOnly: false } },
        { type: 'PLANNER_RESPONSE', status: 'DONE' },
      ],
      generatorMetadata: [
        {
          stepIndices: [0],
          chatModel: {
            model: 'gemini-neon',
            modelDisplayName: 'Gemini Neon (Medium)',
            usage: { apiProvider: 'API_PROVIDER_GOOGLE_GEMINI', inputTokens: '2000', cacheReadTokens: '460000', outputTokens: '500' },
            chatStartMetadata: { contextWindowMetadata: { estimatedTokensUsed: 493200, maxContextTokens: 512000 } },
          },
        },
        {
          stepIndices: [1],
          chatModel: {
            model: 'gemini-helium',
            modelDisplayName: 'Gemini Helium (Medium)',
            usage: { apiProvider: 'API_PROVIDER_GOOGLE_GEMINI', inputTokens: '2200', cacheReadTokens: '462800', outputTokens: '600' },
            chatStartMetadata: { contextWindowMetadata: { estimatedTokensUsed: 504600, maxContextTokens: 512000 } },
          },
        },
      ],
    },
  });
  assert.equal(res.context.usedTokens, 33400);
  assert.equal(res.context.estimatedAfterCompaction, true);
  assert.ok(res.context.models && res.context.models.length === 2);
  for (const m of res.context.models) {
    assert.equal(m.usedTokens, 33400, `Expected ${m.name} to drop to compacted 33400`);
    assert.equal(m._ls, undefined, 'Internal _ls field must be stripped');
  }
  const plug = res.context.categories.find((c) => c.k === 'plug');
  assert.ok(plug && plug.children.length === 2, 'trajectory.tokenBreakdown fallback must populate category children');

  const { doc, win, body, El } = createMockDom();
  const conv = new El('div', { 'data-testid': 'conversation-view', 'data-cascade-id': 'cid-cmp' });
  const ft = new El('div', { class: 'agy-composer-footer' });
  conv.appendChild(ft);
  body.appendChild(conv);
  const ctl = createPtStatusBarController({ win, doc, telemetryModule: 'on', telemetryBarStyle: 'powertools' });
  const snap = makeSampleSnap(100, 2, 0.065);
  snap.speed.context.usedTokens = 33400;
  snap.speed.context.estimatedAfterCompaction = true;
  snap.speed.cache.latestCachedTokens = 462800;
  snap.speed.cache.latestInputTokens = 465000;
  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-cmp', snap });
  const sr = ft.querySelector('[data-milet-pt-bar="1"]').shadowRoot;
  const pSr = doc.querySelector('[data-milet-pt-portal="1"]').shadowRoot;
  sr.querySelector('[data-testid="milet-pt-context-trigger"]').dispatchEvent('click');
  assert.equal(pSr.querySelector('[data-testid="milet-pt-step-cache-bar"]'), null, 'Stale pre-compaction step cache bar must be hidden');
  ctl.destroy();
});

test('loadCatDetails ignores unrelated snapshot without children while refresh promise is pending', async () => {
  const { doc, win, body, El } = createMockDom();
  let resolveRefresh;
  win.__agPrismTelemetry = {
    refresh: () => new Promise((r) => { resolveRefresh = r; }),
  };
  const conv = new El('div', { 'data-testid': 'conversation-view', 'data-cascade-id': 'cid-race' });
  const ft = new El('div', { class: 'agy-composer-footer' });
  conv.appendChild(ft);
  body.appendChild(conv);
  const ctl = createPtStatusBarController({ win, doc, telemetryModule: 'on', telemetryBarStyle: 'powertools' });
  const snapNoKids = makeSampleSnap(100, 2, 0.25);
  snapNoKids.speed.context.categories = [{ k: 'plug', label: 'Plugins', tokens: 1500, pct: 0.3 }];
  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-race', snap: snapNoKids });
  const sr = ft.querySelector('[data-milet-pt-bar="1"]').shadowRoot;
  const pSr = doc.querySelector('[data-milet-pt-portal="1"]').shadowRoot;
  const pCtx = pSr.querySelector('[data-testid="milet-pt-context-popover"]');
  sr.querySelector('[data-testid="milet-pt-context-trigger"]').dispatchEvent('click');
  pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug"]').dispatchEvent('click');
  assert.ok(pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug-loading"]'));

  // Unrelated background poll arrives without children while refresh() is still in flight
  ptBarApi.onSnapshot({ anc: ft, cid: 'cid-race', snap: snapNoKids });
  assert.ok(pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug-loading"]'), 'Must stay in loading state until refresh promise settles');

  // Refresh settles with no children -> clears loading and marks checked
  resolveRefresh();
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug-loading"]'), null, 'Loading must clear after refresh settles');
  assert.equal(pCtx.querySelector('[data-testid="milet-pt-ctx-row-plug"]').tagName, 'DIV', 'Dead arrow must clear after confirmed empty refresh');
  ctl.destroy();
});

test('real exa.cortex_pb.TokenGroup shape (name/numTokens/children) survives normalizeRendererTrajectory, normalizeHostCategories, and TrajectoryJson', async () => {
  const { normalizeRendererTrajectory } = await import('../vendor/pulse-dashboard/sidecars/panel/renderer-rpc-normalizers.mjs');
  const { normalizeHostCategories } = await import('../vendor/pulse-dashboard/sidecars/panel/context.mjs');
  const { TrajectoryJson } = await import('../vendor/pulse-dashboard/sidecars/panel/trajectory-json.mjs');
  const raw = {
    status: 'CASCADE_RUN_STATUS_1',
    trajectory: {
      cascadeId: 'aaaaaaaa-bbbb-cccc-dddd-000000000001',
      steps: [],
      generatorMetadata: [{
        stepIndices: [0],
        chatModel: {
          usage: { inputTokens: '100', outputTokens: '20' },
          chatStartMetadata: {
            contextWindowMetadata: {
              estimatedTokensUsed: 20000n,
              maxContextTokens: 512000n,
              tokenBreakdown: {
                totalTokens: 20000,
                groups: [
                  { name: 'System Prompt', numTokens: 4718, children: [{ name: 'identity', numTokens: 99 }, { name: 'guidelines', numTokens: 4619 }] },
                  { name: 'Tools', numTokens: 14135, children: [{ name: 'read_file', numTokens: 2800 }, { name: 'run_command', numTokens: 11335 }] },
                  { name: 'Chat Messages', numTokens: 1147, children: Array.from({ length: 30 }, (_, i) => ({ name: `step-${i}`, numTokens: i === 29 ? 900 : 10 })) },
                ],
              },
            },
          },
        },
      }],
    },
  };
  const norm = normalizeRendererTrajectory(raw, raw.trajectory.cascadeId);
  const tb = norm.trajectory.generatorMetadata[0].chatModel.chatStartMetadata.contextWindowMetadata.tokenBreakdown;
  assert.equal(tb.groups.length, 3);
  assert.equal(tb.groups[0].label, 'System Prompt');
  assert.equal(tb.groups[0].tokens, 4718);
  assert.equal(tb.groups[2].children.length, 24);
  assert.equal(tb.groups[2].children[0].label, 'step-29', 'Heaviest child must survive top-24 sort before slice');

  const cats = normalizeHostCategories(tb.groups, 20000, 512000);
  const sys = cats.find((c) => c.k === 'sys');
  const stool = cats.find((c) => c.k === 'stool');
  assert.ok(sys && sys.children.length === 2);
  assert.ok(stool && stool.children[0].label === 'run_command');

  const tj = new TrajectoryJson();
  tj.write(JSON.stringify(raw, (_, v) => (typeof v === 'bigint' ? v.toString() : v)));
  const parsed = tj.end();
  const ptb = parsed.trajectory.generatorMetadata[0].chatModel.chatStartMetadata.contextWindowMetadata.tokenBreakdown;
  assert.equal(ptb.groups[0].numTokens, 4718);
  assert.equal(ptb.groups[0].children[0].numTokens, 99);
});
