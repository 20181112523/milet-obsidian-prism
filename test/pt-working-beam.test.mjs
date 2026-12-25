import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { createPtWorkingBeamController } = require('../src/runtime/pt-working-beam.js');

function createMockDom(opts = {}) {
  function splitSelectors(sel) {
    return String(sel || '')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function matchSimple(el, part) {
    if (!el || el.nodeType !== 1) return false;
    let s = part;
    const isI = /\[([^\]=]+)\*="([^"]+)"\s+i\]/i;
    while (true) {
      const mAttr = s.match(/^([a-z0-9-]+)?\[([^\]]+)\]/i);
      if (!mAttr) break;
      const idx = mAttr.index;
      if (idx !== 0) break;
      if (mAttr[1] && el.tagName !== mAttr[1].toUpperCase()) return false;
      const expr = mAttr[2].trim();
      const mSubI = expr.match(/^([a-z0-9-]+)\*="([^"]+)"\s+i$/i);
      const mSub = expr.match(/^([a-z0-9-]+)\*="([^"]+)"$/);
      const mEq = expr.match(/^([a-z0-9-]+)="([^"]+)"$/);
      if (mSubI) {
        const v = String(el.getAttribute(mSubI[1]) || '').toLowerCase();
        if (!v.includes(mSubI[2].toLowerCase())) return false;
      } else if (mSub) {
        const v = String(el.getAttribute(mSub[1]) || '');
        if (!v.includes(mSub[2])) return false;
      } else if (mEq) {
        if (el.getAttribute(mEq[1]) !== mEq[2]) return false;
      } else if (!el.hasAttribute(expr)) {
        return false;
      }
      s = s.slice(mAttr[0].length);
    }
    if (!s) return true;
    // Handle tag + .class + [attr]
    let rem = s;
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
        const mSubI = expr.match(/^([a-z0-9-]+)\*="([^"]+)"\s+i$/i);
        const mSub = expr.match(/^([a-z0-9-]+)\*="([^"]+)"$/);
        const mEq = expr.match(/^([a-z0-9-]+)="([^"]+)"$/);
        if (mSubI) {
          if (!String(el.getAttribute(mSubI[1]) || '').toLowerCase().includes(mSubI[2].toLowerCase())) return false;
        } else if (mSub) {
          if (!String(el.getAttribute(mSub[1]) || '').includes(mSub[2])) return false;
        } else if (mEq) {
          if (el.getAttribute(mEq[1]) !== mEq[2]) return false;
        } else if (!el.hasAttribute(expr)) {
          return false;
        }
        rem = rem.slice(attrM[0].length);
        continue;
      }
      if (isI.test(rem)) return false;
      return false;
    }
    return true;
  }

  function matchSelector(el, sel) {
    for (const raw of splitSelectors(sel)) {
      if (raw.includes('>')) {
        const [parentSel, childSel] = raw.split('>').map((x) => x.trim());
        if (matchSimple(el, childSel) && el.parentElement && matchSimple(el.parentElement, parentSel)) return true;
        continue;
      }
      const chain = raw.split(/\s+/);
      if (chain.length === 1) {
        if (matchSimple(el, chain[0])) return true;
        continue;
      }
      let cur = el;
      if (!matchSimple(cur, chain[chain.length - 1])) continue;
      let idx = chain.length - 2;
      cur = cur.parentElement;
      while (cur && idx >= 0) {
        if (matchSimple(cur, chain[idx])) idx--;
        cur = cur.parentElement;
      }
      if (idx < 0) return true;
    }
    return false;
  }

  const moInstances = [];
  const rafQueue = new Map();
  let rafSeq = 1;

  class El {
    constructor(tag, attrs = {}) {
      this.nodeType = 1;
      this.tagName = String(tag).toUpperCase();
      this.parentNode = null;
      this.childNodes = [];
      this.hidden = false;
      this.disabled = false;
      this._rect = { left: 0, top: 0, width: 320, height: 80 };
      this._attrs = new Map();
      this._cls = new Set();
      this._listeners = new Map();
      this.style = {
        display: '',
        visibility: '',
        opacity: '',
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
    get isConnected() {
      let cur = this;
      while (cur) { if (cur === doc.documentElement) return true; cur = cur.parentNode; }
      return false;
    }
    get id() { return this._attrs.get('id') || ''; }
    set id(v) { this.setAttribute('id', v); }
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
    removeChild(ch) {
      const i = this.childNodes.indexOf(ch);
      if (i >= 0) { this.childNodes.splice(i, 1); ch.parentNode = null; }
      return ch;
    }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); }
    matches(sel) { return matchSelector(this, sel); }
    closest(sel) {
      let cur = this;
      while (cur && cur.nodeType === 1) {
        if (matchSelector(cur, sel)) return cur;
        cur = cur.parentElement;
      }
      return null;
    }
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => {
        for (const c of n.childNodes) {
          if (c.nodeType === 1) {
            if (matchSelector(c, sel)) out.push(c);
            walk(c);
          }
        }
      };
      walk(this);
      return out;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; }
    getBoundingClientRect() { return this._rect; }
    getContext(type, attrs) { return typeof opts.getContext === 'function' ? opts.getContext(this, type, attrs) : null; }
    addEventListener(type, fn) {
      if (typeof fn !== 'function') return;
      let set = this._listeners.get(type);
      if (!set) { set = new Set(); this._listeners.set(type, set); }
      set.add(fn);
    }
    removeEventListener(type, fn) {
      this._listeners.get(type)?.delete(fn);
    }
    dispatchEvent(ev) {
      const event = typeof ev === 'string'
        ? { type: ev, defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } }
        : ev;
      const set = this._listeners.get(event.type);
      if (set) for (const fn of [...set]) fn(event);
      return !event.defaultPrevented;
    }
  }

  const html = new El('html');
  const head = new El('head');
  const body = new El('body');
  html.appendChild(head);
  html.appendChild(body);

  const doc = {
    hidden: false,
    documentElement: html,
    head,
    body,
    hasFocus: () => true,
    createElement: (tag) => new El(tag),
    createElementNS: (_ns, tag) => new El(tag),
    getElementById: (id) => html.querySelectorAll('*').find((el) => el.id === id) || null,
    querySelector: (sel) => html.querySelector(sel),
    querySelectorAll: (sel) => html.querySelectorAll(sel),
    addEventListener() {},
    removeEventListener() {},
  };
  doc.querySelectorAll = (sel) => body.querySelectorAll(sel);
  doc.querySelector = (sel) => body.querySelector(sel);

  const win = {
    document: doc,
    devicePixelRatio: 1,
    addEventListener() {},
    removeEventListener() {},
    getComputedStyle: () => ({ borderTopLeftRadius: '16px', getPropertyValue: () => '' }),
    requestAnimationFrame: (cb) => { const id = rafSeq++; rafQueue.set(id, cb); return id; },
    cancelAnimationFrame: (id) => { rafQueue.delete(id); },
    MutationObserver: class {
      constructor(cb) { this.cb = cb; moInstances.push(this); }
      observe() {}
      disconnect() {}
    },
  };

  function flushRaf(now) {
    const entries = [...rafQueue.entries()];
    rafQueue.clear();
    for (const [, cb] of entries) cb(now);
  }

  return { doc, win, body, El, moInstances, flushRaf };
}

test('pt-working-beam does not leak running state from sidebar or another conversation view', () => {
  const { doc, win, body, El } = createMockDom();

  // Sidebar has a running session spinner
  const sidebar = new El('aside');
  const sbRow = new El('div', { class: 'agy-sidebar-row' });
  sbRow.appendChild(new El('div', { 'data-testid': 'status-task-running' }));
  sidebar.appendChild(sbRow);
  body.appendChild(sidebar);

  // Conversation A (active, finished)
  const convA = new El('div', { 'data-testid': 'conversation-view' });
  const cardA = new El('div', { class: 'surface-composer-card' });
  cardA.appendChild(new El('button', { 'data-testid': 'model-selector-trigger' }));
  convA.appendChild(cardA);
  body.appendChild(convA);

  // Conversation B (hidden/inactive, still running)
  const convB = new El('div', { 'data-testid': 'conversation-view' });
  convB.style.display = 'none';
  const cardB = new El('div', { class: 'surface-composer-card' });
  cardB.appendChild(new El('button', { 'data-testid': 'model-selector-trigger' }));
  cardB.appendChild(new El('button', { 'data-testid': 'input-cancel-button' }));
  convB.appendChild(cardB);
  convB.appendChild(new El('div', { 'data-testid': 'status-task-running' }));
  body.appendChild(convB);

  const ctl = createPtWorkingBeamController({ win, doc, ptComposerBeam: 'on' });
  assert.equal(ctl.getDebugState().hasHost, true);
  assert.equal(ctl.getDebugState().active, false, 'Finished session A must stay inactive even when sidebar and session B are running');
  ctl.destroy();
});

test('pt-working-beam ignores hidden/disabled stop buttons and stops when stop button is hidden', async () => {
  const { doc, win, body, El, moInstances } = createMockDom();

  const conv = new El('div', { 'data-testid': 'conversation-view' });
  const card = new El('div', { class: 'surface-composer-card' });
  card.appendChild(new El('button', { 'data-testid': 'model-selector-trigger' }));
  const stopBtn = new El('button', { 'data-testid': 'input-cancel-button' });
  stopBtn.disabled = true;
  card.appendChild(stopBtn);
  conv.appendChild(card);
  body.appendChild(conv);

  const ctl = createPtWorkingBeamController({ win, doc, ptComposerBeam: 'on' });
  assert.equal(ctl.getDebugState().active, false, 'Disabled stop button must keep beam inactive');

  // Enable stop button -> trigger mutation observer scan
  stopBtn.disabled = false;
  moInstances.forEach((m) => m.cb([]));
  await new Promise((r) => setTimeout(r, 130));
  assert.equal(ctl.getDebugState().active, true, 'Enabled visible stop button must activate beam');

  // Hide stop button via style.display = 'none' -> beam must stop
  stopBtn.style.display = 'none';
  moInstances.forEach((m) => m.cb([]));
  await new Promise((r) => setTimeout(r, 130));
  assert.equal(ctl.getDebugState().active, false, 'Hidden stop button must deactivate beam');

  // Restore stop button then remove it -> beam must stop
  stopBtn.style.display = '';
  moInstances.forEach((m) => m.cb([]));
  await new Promise((r) => setTimeout(r, 130));
  assert.equal(ctl.getDebugState().active, true);

  stopBtn.remove();
  moInstances.forEach((m) => m.cb([]));
  await new Promise((r) => setTimeout(r, 130));
  assert.equal(ctl.getDebugState().active, false, 'Removed stop button must deactivate beam');

  ctl.destroy();
});

test('pt-working-beam ignores running indicators inside a second visible conversation view', () => {
  const { doc, win, body, El } = createMockDom();

  // Conversation A (picked first, finished)
  const convA = new El('div', { 'data-testid': 'conversation-view' });
  const cardA = new El('div', { class: 'surface-composer-card' });
  cardA.appendChild(new El('button', { 'data-testid': 'model-selector-trigger' }));
  convA.appendChild(cardA);
  body.appendChild(convA);

  // Conversation B (also visible in split view, running)
  const convB = new El('div', { 'data-testid': 'conversation-view' });
  const cardB = new El('div', { class: 'surface-composer-card' });
  cardB.appendChild(new El('button', { 'data-testid': 'model-selector-trigger' }));
  convB.appendChild(cardB);
  convB.appendChild(new El('div', { 'data-testid': 'agent-running-indicator' }));
  body.appendChild(convB);

  const ctl = createPtWorkingBeamController({ win, doc, ptComposerBeam: 'on' });
  assert.equal(ctl.getDebugState().active, false, 'Session A must not inherit agent-running-indicator from session B');
  ctl.destroy();
});

function createMockGl(canvas, { asyncLose = false } = {}) {
  let lost = false;
  let drawCalls = 0;
  let loseCalls = 0;
  const gl = {
    VERTEX_SHADER: 1,
    FRAGMENT_SHADER: 2,
    COMPILE_STATUS: 3,
    LINK_STATUS: 4,
    ARRAY_BUFFER: 5,
    STATIC_DRAW: 6,
    FLOAT: 7,
    COLOR_BUFFER_BIT: 8,
    TRIANGLE_STRIP: 9,
    createShader: () => ({}),
    shaderSource() {},
    compileShader() {},
    getShaderParameter: () => true,
    deleteShader() {},
    createProgram: () => ({}),
    attachShader() {},
    linkProgram() {},
    getProgramParameter: () => true,
    deleteProgram() {},
    useProgram() {},
    createBuffer: () => ({}),
    bindBuffer() {},
    bufferData() {},
    deleteBuffer() {},
    getAttribLocation: () => 0,
    enableVertexAttribArray() {},
    vertexAttribPointer() {},
    getUniformLocation: (_p, n) => n,
    viewport() {},
    clearColor() {},
    clear() {},
    drawArrays() { drawCalls++; },
    uniform2f() {},
    uniform1f() {},
    uniform4fv() {},
    uniform1i() {},
    isContextLost: () => lost,
    getExtension(name) {
      if (name !== 'WEBGL_lose_context') return null;
      return {
        loseContext() {
          loseCalls++;
          lost = true;
          const fire = () => canvas.dispatchEvent('webglcontextlost');
          if (asyncLose) setTimeout(fire, 0);
          else fire();
        },
      };
    },
    __restore() {
      lost = false;
      canvas.dispatchEvent('webglcontextrestored');
    },
    __loseExternal() {
      lost = true;
      const ev = { type: 'webglcontextlost', defaultPrevented: false, preventDefault() { this.defaultPrevented = true; } };
      canvas.dispatchEvent(ev);
      return ev;
    },
    __stats: () => ({ lost, drawCalls, loseCalls }),
  };
  return gl;
}

test('pt-working-beam does not permanently fall back to SVG when switching composer cards', async () => {
  for (const asyncLose of [false, true]) {
    const glByCanvas = new Map();
    const { doc, win, body, El, moInstances, flushRaf } = createMockDom({
      getContext: (cv, type) => {
        if (type !== 'webgl') return null;
        if (!glByCanvas.has(cv)) glByCanvas.set(cv, createMockGl(cv, { asyncLose }));
        return glByCanvas.get(cv);
      },
    });

    const convA = new El('div', { 'data-testid': 'conversation-view' });
    const cardA = new El('div', { class: 'surface-composer-card' });
    cardA.appendChild(new El('button', { 'data-testid': 'model-selector-trigger' }));
    cardA.appendChild(new El('button', { 'data-testid': 'input-cancel-button' }));
    convA.appendChild(cardA);
    body.appendChild(convA);

    const ctl = createPtWorkingBeamController({ win, doc, ptComposerBeam: 'on' });
    flushRaf(100);
    const canvasA = cardA.querySelector('.milet-pt-beam-canvas');
    assert.ok(canvasA, 'Card A must mount WebGL canvas');
    assert.equal(glByCanvas.get(canvasA).__stats().drawCalls, 1, 'Card A must render via WebGL');

    // Switch to card B -> triggers clearOverlay() -> disposeGl() -> loseContext() on canvas A
    convA.remove();
    const convB = new El('div', { 'data-testid': 'conversation-view' });
    const cardB = new El('div', { class: 'surface-composer-card' });
    cardB.appendChild(new El('button', { 'data-testid': 'model-selector-trigger' }));
    cardB.appendChild(new El('button', { 'data-testid': 'input-cancel-button' }));
    convB.appendChild(cardB);
    body.appendChild(convB);

    moInstances.forEach((m) => m.cb([]));
    await new Promise((r) => setTimeout(r, 140));
    // Wait one more turn so async webglcontextlost events from old canvas have fired
    await new Promise((r) => setTimeout(r, 20));

    assert.equal(glByCanvas.get(canvasA).__stats().loseCalls, 1, 'Old canvas context should be disposed');
    assert.equal(ctl.getDebugState().glFailed, false, `Switching cards must not lock glFailed (asyncLose=${asyncLose})`);
    assert.equal(ctl.getDebugState().ctxLost, false, `Switching cards must not leave ctxLost=true (asyncLose=${asyncLose})`);
    assert.equal(cardB.querySelector('.milet-pt-beam-svg'), null, 'Card B must not fall back to SVG');
    const canvasB = cardB.querySelector('.milet-pt-beam-canvas');
    assert.ok(canvasB, 'Card B must keep WebGL canvas');

    flushRaf(200);
    assert.equal(glByCanvas.get(canvasB).__stats().drawCalls, 1, 'Card B must continue rendering via WebGL');
    ctl.destroy();
  }
});

test('pt-working-beam temporarily falls back with glow halo on genuine context loss and recovers on restore', () => {
  const glByCanvas = new Map();
  const { doc, win, body, El, flushRaf } = createMockDom({
    getContext: (cv, type) => {
      if (type !== 'webgl') return null;
      if (!glByCanvas.has(cv)) glByCanvas.set(cv, createMockGl(cv));
      return glByCanvas.get(cv);
    },
  });

  const conv = new El('div', { 'data-testid': 'conversation-view' });
  const card = new El('div', { class: 'surface-composer-card' });
  card.appendChild(new El('button', { 'data-testid': 'model-selector-trigger' }));
  card.appendChild(new El('button', { 'data-testid': 'input-cancel-button' }));
  conv.appendChild(card);
  body.appendChild(conv);

  const ctl = createPtWorkingBeamController({ win, doc, ptComposerBeam: 'on' });
  flushRaf(100);
  const canvas = card.querySelector('.milet-pt-beam-canvas');
  const gl = glByCanvas.get(canvas);
  assert.ok(canvas);
  assert.equal(gl.__stats().drawCalls, 1);

  // Genuine context loss on active canvas
  const ev = gl.__loseExternal();
  assert.equal(ev.defaultPrevented, true, 'webglcontextlost must call preventDefault to allow restoration');
  assert.equal(ctl.getDebugState().ctxLost, true);
  assert.equal(ctl.getDebugState().glFailed, false);
  assert.equal(canvas.style.display, 'none');

  const svg = card.querySelector('.milet-pt-beam-svg');
  assert.ok(svg, 'SVG fallback must be mounted during context loss');
  const glowFilter = svg.querySelector('filter');
  assert.ok(glowFilter && glowFilter.getAttribute('id') === 'milet-pt-beam-fb-glow', 'SVG fallback must include glow blur filter');
  const halo = svg.querySelector('.milet-pt-beam-halo');
  assert.ok(halo, 'SVG fallback must include halo path');
  assert.equal(halo.getAttribute('stroke-width'), '6');
  assert.equal(svg.querySelectorAll('.milet-pt-beam-arc').length, 2);

  // Context restored -> SVG removed, canvas shown, WebGL resumes
  gl.__restore();
  assert.equal(ctl.getDebugState().ctxLost, false);
  assert.equal(ctl.getDebugState().glFailed, false);
  assert.equal(card.querySelector('.milet-pt-beam-svg'), null, 'SVG fallback must be removed on restore');
  assert.equal(canvas.style.display, '', 'Canvas visibility must be restored');

  flushRaf(200);
  assert.equal(gl.__stats().drawCalls, 2, 'WebGL rendering must resume after context restore');
  ctl.destroy();
});
