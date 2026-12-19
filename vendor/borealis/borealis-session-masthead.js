(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg', OW = 'data-ag-prism-theme-pack-owned', HIA = 'data-ag-br-swarm-hidden-native', GCA = 'data-ag-br-swarm-glyph';
const SKIP_TXT = 'kbd, .agy-row-shortcut-badge, .ag-br-status-slot, [data-ag-prism-theme-pack-owned="1"], [aria-hidden="true"], [class*="shortcut"], [class*="keycap"]';
const CKEY = 'ag_br_masthead_clock_mode_v1', WKS = ['\u65e5', '\u4e00', '\u4e8c', '\u4e09', '\u56db', '\u4e94', '\u516d'], TAU = Math.PI * 2;
const CHV_RE = /chevron|caret|arrow-down|arrow-right/i;
const FB_SPIN = '[data-testid="status-loading-spinner"],.animate-spin';
const BG_EXCL = '[data-testid="background-task-row"], [data-testid="running-items-tasks"]';
const SH_SEL = '[data-ag-br-status-replaced="1"],[data-ag-br-swarm-hidden-native="1"],[data-ag-br-orig-icon-hidden="1"]';
const HIDE_NAT = '.ag-br-status-slot, .ag-br-tool-icon, [data-testid="status-loading-spinner"], .animate-spin';
const AUX_RE = /\b(swarm|worker|coordinator|orchestrator|subagent|explore|research|browser|coder|review|agent|eng-|ws-|home-|sidebar-|native-|craft)\b|\u5b50\u4ee3\u7406|\u5b50\u667a\u80fd\u4f53|\u5e2d\u4f4d/i;
const CONV_IN = [
'[data-testid="subagent-node"]', '[data-testid="subagent-row"]', '[data-testid="subagent-call-row"]', '[data-testid="tool-call-row"]',
'button[aria-expanded]',
'div[aria-expanded]', '[data-testid="tool-group-collapsible"] + div button',
'[data-testid="tool-group-collapsible"] + div div[role="button"]',
'[data-testid="worked-for-collapsible"] + div button', '[data-testid="worked-for-collapsible"] + div div[role="button"]',
].join(', ');
const STARTERS = [
{ id: 'review-diff', sh: 'Clover4Leaf', lb: '\u5ba1\u67e5\u5f53\u524d\u53d8\u66f4', pr: '\u8bf7\u5ba1\u67e5\u5f53\u524d\u5de5\u4f5c\u533a\u5c1a\u672a\u63d0\u4ea4\u7684 Diff \u53d8\u66f4\uff0c\u6309\u98ce\u9669\u7ea7\u522b\u5217\u51fa\u6f5c\u5728\u56de\u5f52\u4e0e\u4f18\u5316\u5efa\u8bae\u3002' },
{ id: 'module-arch', sh: 'Cookie7Sided', lb: '\u62c6\u89e3\u6a21\u5757\u67b6\u6784', pr: '\u8bf7\u68b3\u7406\u5f53\u524d\u4ed3\u5e93\u7684\u6838\u5fc3\u6a21\u5757\u5206\u5c42\u4e0e\u6570\u636e\u6d41\u8c03\u7528\u94fe\uff0c\u6807\u51fa\u9ad8\u8026\u5408\u70b9\u3002' },
{ id: 'launch-swarm', sh: 'SoftBurst', lb: '\u62c9\u8d77 Swarm \u534f\u540c', pr: '\u8bf7\u6309\u53ea\u8bfb\u8c03\u7814 + \u5e76\u884c\u65bd\u5de5 + \u72ec\u7acb\u89c6\u89c9\u590d\u5ba1\u62c6\u89e3\u4efb\u52a1\uff0c\u5e76\u89c4\u5212\u591a\u4ee3\u7406\u5206\u5de5\u8fb9\u754c\u3002' },
];
const kl = (e) => (e?.children ? e.children.length : (e?.childNodes ? e.childNodes.length : 0));
const ga = (e, k) => e?.getAttribute?.(k);
const sa = (e, k, v) => { if (v == null) { if (e?.hasAttribute?.(k)) e.removeAttribute(k); } else if (ga(e, k) !== v) e.setAttribute(k, v); };
const rm = (n) => { try { n?.remove?.(); } catch {} };
const ra = (n, k) => { try { n?.removeAttribute?.(k); } catch {} };
const setSw = (mh, n) => { sa(mh.swB, 'data-active', n > 0 ? 'true' : 'false'); const sl = n > 0 ? `Swarm \u00b7 ${n} \u6d3b\u8dc3` : 'Swarm \u5f85\u547d'; if (mh.swT.textContent !== sl) mh.swT.textContent = sl; };
const mk = (d, t, c, x, a) => { const e = d.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; if (a) for (const k in a) e.setAttribute(k, String(a[k])); return e; };
const sn = (d, t, a) => { const e = d.createElementNS(SVG_NS, t); if (a) for (const k in a) e.setAttribute(k, String(a[k])); return e; };
function cleanLbl(el) {
if (!el) return '';
let out = '';
const w = (n) => {
if (!n) return;
if (n.nodeType === 3) { out += String(n.nodeValue || ''); return; }
if (n !== el && typeof n.matches === 'function' && n.matches(SKIP_TXT)) return;
const ks = n.childNodes?.length ? n.childNodes : n.children;
if (ks && ks.length) for (let i = 0; i < ks.length; i += 1) w(ks[i]);
else if (typeof n._text === 'string' && n._text) out += n._text;
else if (n === el && typeof n.textContent === 'string') out += n.textContent;
};
w(el);
return out.replace(/(?:\s*(?:Ctrl|Cmd|Alt|Shift|\u2318|\u2325|\u21e7)\s*\+\s*[A-Z0-9]+)+\s*$/i, '').replace(/\s+/g, ' ').trim();
}
function scallopFb(p, ro, ri) {
const pts = [], st = p * 2;
for (let i = 0; i < st; i += 1) {
const a = -Math.PI / 2 + (i * TAU) / st, r = i % 2 === 0 ? ro : ri;
pts.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
}
let d = '';
for (let i = 0; i < st; i += 1) {
const p0 = pts[(i - 1 + st) % st], p1 = pts[i], p2 = pts[(i + 1) % st];
const m1x = (p0[0] + p1[0]) * 0.5, m1y = (p0[1] + p1[1]) * 0.5, m2x = (p1[0] + p2[0]) * 0.5, m2y = (p1[1] + p2[1]) * 0.5;
if (i === 0) d += `M${m1x.toFixed(2)},${m1y.toFixed(2)}`;
d += ` Q${p1[0].toFixed(2)},${p1[1].toFixed(2)} ${m2x.toFixed(2)},${m2y.toFixed(2)}`;
}
return `${d} Z`;
}
const shCache = new Map();
function shapeD(name, ins) {
const k = `${name}:${ins}`;
if (shCache.has(k)) return shCache.get(k);
let d = '';
const ke = root.__agPrismBorealisKitEngine;
if (ke && typeof ke.getStaticShapePathD === 'function') {
try {
const raw = ke.getStaticShapePathD(name, 100 * (1 - 2 * ins));
if (typeof raw === 'string' && raw.length > 8) {
const off = 100 * ins;
d = raw.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_m, x, y) => `${(Number(x) + off).toFixed(2)},${(Number(y) + off).toFixed(2)}`);
}
} catch {}
}
if (!d) d = name === 'Cookie12Sided' ? scallopFb(12, 47.5, 42.5) : (name === 'Clover4Leaf' ? scallopFb(4, 46, 31) : (name === 'Cookie7Sided' ? scallopFb(7, 46, 38) : scallopFb(10, 46, 36)));
shCache.set(k, d); return d;
}
const dotDeg = (h, m) => { const a = Math.min(h, m), b = Math.max(h, m), s1 = b - a, s2 = 360 - s1; return Number((s1 >= s2 ? a + s1 * 0.5 : (b + s2 * 0.5) % 360).toFixed(2)); };
const dateZh = (d) => `${d.getMonth() + 1}\u6708${d.getDate()}\u65e5 \u5468${WKS[d.getDay()]}`;
const hasSpin = (n) => {
if (mods.swarmGlyphs?.hasLiveNativeSpinner) return mods.swarmGlyphs.hasLiveNativeSpinner(n);
if (typeof n.querySelector === 'function' && !n.querySelector(FB_SPIN)) return false;
return Array.from(n.querySelectorAll?.(FB_SPIN) || []).some((sp) => sp && sp.isConnected !== false && !sp.hidden && !sp.closest?.(`[${OW}="1"], ${BG_EXCL}`) && (sp.style?.display !== 'none' || sp.matches?.(SH_SEL) || sp.closest?.(SH_SEL)));
};
function isSubRun(n) {
if (!n || n.isConnected === false || String(n.tagName || '').toLowerCase() === 'svg') return false;
if (ga(n, 'data-testid') === 'conversation-pill-icon-subagent' || n.matches?.(`${BG_EXCL}, [data-testid="running-row"]`) || n.closest?.(BG_EXCL)) return false;
if (ga(n, 'data-ag-sub-running') === '1' || ga(n, 'aria-busy') === 'true' || ga(n, 'data-running') === 'true' || ga(n, 'data-state') === 'running') return true;
if (Array.from(n.querySelectorAll?.('.ag-br-status-slot[data-state="thinking"], .ag-br-status-slot[data-state="tool"], [data-ag-br-status="thinking"], [data-ag-br-status="tool"]') || []).some((el) => !el.closest?.(BG_EXCL))) return true;
return hasSpin(n);
}
const isTrail = (s, c) => Boolean(s && (CHV_RE.test(String(ga(s, 'class') || '')) || (c && String(c.textContent || '').trim() && s === c.lastElementChild)));
function insPrompt(doc, pr, sc) {
const b = sc?.querySelector?.('[data-testid="agent-input-box"]') || doc.querySelector?.('[data-testid="agent-input-box"]');
const ed = b?.querySelector?.('[contenteditable="true"], textarea');
if (!ed) return false;
try { ed.focus?.(); } catch {}
if (ed.tagName === 'TEXTAREA') {
try {
const ds = Object.getOwnPropertyDescriptor(root.HTMLTextAreaElement?.prototype || {}, 'value');
if (ds?.set) ds.set.call(ed, pr); else ed.value = pr;
ed.dispatchEvent?.(new (root.InputEvent || root.Event)('input', { bubbles: true }));
return true;
} catch {}
}
try { if (typeof doc.execCommand === 'function' && doc.execCommand('insertText', false, pr)) return true; } catch {}
try { ed.textContent = pr; ed.dispatchEvent?.(new (root.InputEvent || root.Event)('input', { bubbles: true, inputType: 'insertText', data: pr })); return true; } catch {}
return false;
}
function createSessionMastheadController(doc, hooks = {}) {
const isSuspFn = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
const getPolFn = typeof hooks.getPolarity === 'function' ? hooks.getPolarity : () => 'dark';
const onSwFn = typeof hooks.onSwarmCountChange === 'function' ? hooks.onSwarmCountChange : null;
let pol = getPolFn() === 'light' ? 'light' : 'dark', susp = false, dead = false;
let cMode = 'analog', cTmr = 0, rafId = 0, t1 = null, cSeed = false, lCv = null, lAct = -1, lTot = -1;
const CV_MIN_TURNS = 12, CV_TAIL_KEEP = 4;
const CV_EXEMPT_SEL = '[data-turn-content="latest"],[data-ag-br-streaming="1"],[aria-busy="true"],[data-testid="interaction-takeover-card"],[data-testid="changed-files-card"],[data-testid="ask-question-card"],[data-testid="inline-permission-card"],[data-testid="computer-confirmation-card"]';
const vs = new Map(), gls = new Map(), hNat = new Set(), cGls = new Set();
const cvTracked = new Set(), cvExempt = new Set(), cvNear = new Set();
let cvIo = null, cvActive = false, cvEscaped = false, cvHostVp = null, cvNavTmr = 0, cvEscTmr = 0;
function cvClearAll() {
  if (cvNavTmr) { root.clearTimeout?.(cvNavTmr); cvNavTmr = 0; }
  if (cvEscTmr) { root.clearTimeout?.(cvEscTmr); cvEscTmr = 0; }
  for (const el of cvTracked) {
    el?.classList?.remove?.('ag-br-turn-cv');
    try { el?.style?.removeProperty?.('--ag-br-turn-h'); } catch {}
    cvIo?.unobserve?.(el);
  }
  cvTracked.clear(); cvExempt.clear(); cvNear.clear(); cvActive = false; cvEscaped = false; cvHostVp = null;
}
function ensureCvIo() {
  if (cvIo || typeof root.IntersectionObserver !== 'function') return cvIo;
  cvIo = new root.IntersectionObserver((entries) => {
    if (dead || !cvActive) return;
    for (let i = 0; i < entries.length; i += 1) {
      const en = entries[i], el = en?.target;
      if (!el || !cvTracked.has(el)) continue;
      if (en.isIntersecting) {
        cvNear.add(el);
        el.classList?.remove?.('ag-br-turn-cv');
      } else {
        cvNear.delete(el);
        if (en.boundingClientRect && en.boundingClientRect.height > 20) {
          try { el.style?.setProperty?.('--ag-br-turn-h', `${Math.round(en.boundingClientRect.height)}px`); } catch {}
        }
        if (!cvExempt.has(el)) el.classList?.add?.('ag-br-turn-cv');
      }
    }
  }, { rootMargin: '400px 0px' });
  return cvIo;
}
function syncTurnCv(vp, turns, exempt) {
  if (!vp || dead) return;
  if (cvHostVp && cvHostVp !== vp) cvClearAll();
  if (cvEscaped) return;
  if (turns.length < CV_MIN_TURNS) {
    if (cvTracked.size) cvClearAll();
    return;
  }
  const io = ensureCvIo();
  if (!io) return;
  cvActive = true;
  cvHostVp = vp;
  const liveSet = new Set(turns);
  for (const el of Array.from(cvTracked)) {
    if (!liveSet.has(el) || el.isConnected === false) {
      el?.classList?.remove?.('ag-br-turn-cv');
      io.unobserve?.(el);
      cvTracked.delete(el); cvExempt.delete(el); cvNear.delete(el);
    }
  }
  const keepFrom = Math.max(0, turns.length - CV_TAIL_KEEP);
  const focused = doc?.activeElement;
  for (let i = 0; i < turns.length; i += 1) {
    const el = turns[i];
    const wasEx = cvExempt.has(el);
    const ex = i >= keepFrom || exempt.has(el) || el.matches?.(':focus-within') || (focused && el.contains?.(focused));
    if (ex) {
      cvExempt.add(el);
      el.classList?.remove?.('ag-br-turn-cv');
    } else {
      cvExempt.delete(el);
      if (wasEx && cvTracked.has(el) && !cvNear.has(el)) {
        io.unobserve?.(el);
        io.observe(el);
      }
    }
    if (!cvTracked.has(el)) {
      cvTracked.add(el);
      io.observe(el);
    }
  }
}
const cvReobserve = () => {
  if (dead || !cvActive || cvEscaped || !cvIo) return;
  for (const el of cvTracked) {
    if (el?.isConnected !== false && !cvExempt.has(el) && !cvNear.has(el)) { cvIo.unobserve?.(el); cvIo.observe(el); }
  }
};
const isFindInput = (el) => {
  if (!el || el.tagName !== 'INPUT') return false;
  const tp = String(el.type || '').toLowerCase();
  if (tp === 'search') return true;
  const lb = `${ga(el, 'aria-label') || ''} ${ga(el, 'placeholder') || ''}`;
  return /find|search|\u67e5\u627e|\u641c\u7d22/i.test(lb);
};
const armCvReset = (ms, checkFind) => {
  if (cvEscTmr) { root.clearTimeout?.(cvEscTmr); cvEscTmr = 0; }
  if (typeof root.setTimeout !== 'function') return;
  cvEscTmr = root.setTimeout(() => {
    cvEscTmr = 0;
    if (dead || !cvActive || !cvEscaped) return;
    if (checkFind && isFindInput(doc?.activeElement)) { armCvReset(6000, true); return; }
    cvEscaped = false;
    cvReobserve();
  }, ms);
  cvEscTmr?.unref?.();
};
const onCvEscapeKey = (ev) => {
  if (dead || !cvActive || !ev) return;
  const k = String(ev.key || '').toLowerCase();
  if ((ev.ctrlKey || ev.metaKey) && k === 'f') {
    cvEscaped = true;
    for (const el of cvTracked) { el.classList?.remove?.('ag-br-turn-cv'); cvIo?.unobserve?.(el); }
    armCvReset(12000, true);
  } else if (cvEscaped && k === 'escape') {
    armCvReset(60, false);
  } else if (cvEscaped && (k === 'f3' || k === 'enter')) {
    armCvReset(12000, true);
  }
};
const onCvEscapeClick = (ev) => {
  if (dead || !cvActive || !ev?.target?.closest) return;
  if (ev.target.closest('[data-testid="conversation-navigator-turn"],[data-testid="conversation-navigator-group"]')) {
    for (const el of cvTracked) el.classList?.remove?.('ag-br-turn-cv');
    if (cvNavTmr) { root.clearTimeout?.(cvNavTmr); cvNavTmr = 0; }
    if (typeof root.setTimeout === 'function' && cvIo) {
      cvNavTmr = root.setTimeout(() => { cvNavTmr = 0; cvReobserve(); }, 900);
    }
    return;
  }
  const tg = ev.target.closest('button[aria-expanded],summary,[data-testid*="collapsible"]');
  if (!tg) return;
  const turn = tg.closest?.('.ag-br-turn-cv');
  if (turn) { cvExempt.add(turn); turn.classList?.remove?.('ag-br-turn-cv'); }
};
doc?.addEventListener?.('keydown', onCvEscapeKey, true);
doc?.addEventListener?.('click', onCvEscapeClick, true);
try { if (root.localStorage?.getItem?.(CKEY) === 'stacked') cMode = 'stacked'; } catch {}
function mkDial() {
const svg = sn(doc, 'svg', { class: 'v4-masthead-dial-svg', width: 72, height: 72, viewBox: '0 0 100 100', 'aria-hidden': 'true' });
const sh = sn(doc, 'g', { class: 'v4-masthead-dial-shell' }), an = sn(doc, 'g', { class: 'v4-masthead-analog-layer' });
sh.appendChild(sn(doc, 'path', { class: 'v4-masthead-dial-shell-path', d: shapeD('Cookie12Sided', 0.025) }));
const hG = sn(doc, 'g', { class: 'v4-masthead-hand-hour', transform: 'rotate(0 50 50)' });
hG.appendChild(sn(doc, 'rect', { class: 'v4-masthead-hand-hour-rect', x: 46.375, y: 25.625, width: 7.25, height: 28, rx: 3.625, ry: 3.625 }));
const mG = sn(doc, 'g', { class: 'v4-masthead-hand-minute', transform: 'rotate(0 50 50)' });
mG.appendChild(sn(doc, 'rect', { class: 'v4-masthead-hand-minute-rect', x: 46.375, y: 18.625, width: 7.25, height: 35, rx: 3.625, ry: 3.625 }));
const dh = sn(doc, 'g', { class: 'v4-masthead-dot-hover' }), dp = sn(doc, 'g', { class: 'v4-masthead-dot-pos', transform: 'rotate(180 50 50)' });
dp.appendChild(sn(doc, 'circle', { class: 'v4-masthead-dot', cx: 50, cy: 16.5, r: 4.25 }));
dh.appendChild(dp); an.appendChild(hG); an.appendChild(mG); an.appendChild(dh);
svg.appendChild(sh); svg.appendChild(an);
return { svg, hG, mG, dp };
}
function mkView(cv) {
const el = mk(doc, 'header', 'v4-session-masthead', null, { [OW]: '1', 'data-testid': 'borealis-session-masthead', 'aria-label': '\u4f1a\u8bdd\u5f00\u7bc7\u6249\u9875' });
const dBtn = mk(doc, 'button', 'v4-masthead-dial', null, { type: 'button', 'data-mode': cMode, 'aria-pressed': String(cMode === 'stacked'), title: '\u70b9\u51fb\u5207\u6362\u6a21\u62df\u8868\u76d8 / \u53e0\u5b57\u6570\u5b57\u949f' });
const dl = mkDial(), stk = mk(doc, 'span', 'v4-masthead-stacked', null, { 'aria-hidden': 'true' });
const hh = mk(doc, 'span', 'v4-masthead-stacked-hh', '00'), mm = mk(doc, 'span', 'v4-masthead-stacked-mm', '00');
stk.appendChild(hh); stk.appendChild(mm); dBtn.appendChild(dl.svg); dBtn.appendChild(stk);
dBtn.addEventListener('click', (ev) => {
ev.preventDefault(); ev.stopPropagation();
cMode = cMode === 'analog' ? 'stacked' : 'analog';
for (const r of vs.values()) { r.dBtn.setAttribute('data-mode', cMode); r.dBtn.setAttribute('aria-pressed', String(cMode === 'stacked')); }
try { root.localStorage?.setItem?.(CKEY, cMode); } catch {}
});
const inf = mk(doc, 'div', 'v4-masthead-info'), mEl = mk(doc, 'div', 'v4-masthead-meta'), tEl = mk(doc, 'h1', 'v4-masthead-title'), bns = mk(doc, 'div', 'v4-masthead-beans');
const dfB = mk(doc, 'button', 'v4-masthead-bean is-diff', null, { type: 'button', 'data-has-diff': 'false' });
const pm = sn(doc, 'svg', { class: 'v4-masthead-bean-icon', width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.45, 'stroke-linecap': 'round', 'aria-hidden': 'true' });
pm.appendChild(sn(doc, 'path', { d: 'M8 2.8V9.2M4.8 6H11.2M4.8 12.4H11.2' }));
const dfT = mk(doc, 'span', 'v4-masthead-bean-text', '\u5de5\u4f5c\u533a\u51c0\u7a7a');
dfB.appendChild(pm); dfB.appendChild(dfT);
dfB.addEventListener('click', (ev) => {
ev.preventDefault(); ev.stopPropagation();
const pn = cv.closest?.('[data-tiling-pane], [data-pane-id]') || cv;
const cd = pn.querySelector?.('[data-testid="changed-files-card"]') || doc.querySelector?.('[data-testid="changed-files-card"]');
if (cd) { cd.scrollIntoView?.({ behavior: 'smooth', block: 'center' }); return; }
doc.querySelector?.('[data-testid="toggle-aux-sidebar"]')?.click?.();
});
const swB = mk(doc, 'button', 'v4-masthead-bean is-swarm', null, { type: 'button', 'data-active': 'false' });
swB.appendChild(mk(doc, 'span', 'v4-masthead-bean-dot', null, { 'aria-hidden': 'true' }));
const swT = mk(doc, 'span', 'v4-masthead-bean-text', 'Swarm \u5f85\u547d');
swB.appendChild(swT);
swB.addEventListener('click', (ev) => {
ev.preventDefault(); ev.stopPropagation();
const pn = cv.closest?.('[data-tiling-pane], [data-pane-id]') || doc;
const pl = pn.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]') || doc.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]');
if (pl) { pl.click(); return; }
doc.querySelector?.('[data-testid="toggle-aux-sidebar"]')?.click?.();
});
bns.appendChild(dfB); bns.appendChild(swB); inf.appendChild(mEl); inf.appendChild(tEl); inf.appendChild(bns);
el.appendChild(dBtn); el.appendChild(inf);
const sDk = mk(doc, 'div', 'v4-starter-dock', null, { [OW]: '1', 'data-testid': 'borealis-starter-dock', 'data-visible': 'false' });
const sLs = mk(doc, 'div', 'v4-starter-list', null, { role: 'group', 'aria-label': '\u7a7a\u4f1a\u8bdd\u5feb\u6377\u8d77\u6b65\u63d0\u793a' });
for (let i = 0; i < STARTERS.length; i += 1) {
const sp = STARTERS[i], b = mk(doc, 'button', 'v4-starter-pill', null, { type: 'button', 'data-starter-id': sp.id, title: sp.pr });
const gw = mk(doc, 'span', 'v4-starter-glyph', null, { 'aria-hidden': 'true' }), s = sn(doc, 'svg', { class: 'v4-starter-glyph-svg', width: 18, height: 18, viewBox: '0 0 100 100', 'aria-hidden': 'true' });
s.appendChild(sn(doc, 'path', { class: 'v4-starter-glyph-path', d: shapeD(sp.sh, 0.04) }));
gw.appendChild(s); b.appendChild(gw); b.appendChild(mk(doc, 'span', 'v4-starter-label', sp.lb));
b.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); insPrompt(doc, sp.pr, cv.closest?.('[data-tiling-pane], [data-pane-id]') || cv); });
sLs.appendChild(b);
}
sDk.appendChild(sLs);
const ent = { el, sDk, dBtn, dl, hh, mm, mEl, tEl, dfB, dfT, swB, swT, repo: '', cSig: '' };
vs.set(cv, ent);
if (!cTmr) armClk();
return ent;
}
function updClk() {
if (vs.size === 0 || dead) return;
const nw = new Date(), h = nw.getHours(), m = nw.getMinutes();
const hh = String(h).padStart(2, '0'), mm = String(m).padStart(2, '0'), ds = dateZh(nw), bk = `${hh}:${mm}:${ds}`;
let hd = 0, md = 0, dd = 0, ok = false;
for (const mh of vs.values()) {
const sig = `${bk}:${mh.repo}`;
if (mh.cSig === sig) continue;
if (!ok) { hd = Number((((h % 12) * 30 + m * 0.5) % 360).toFixed(2)); md = Number(((m * 6) % 360).toFixed(2)); dd = dotDeg(hd, md); ok = true; }
mh.cSig = sig;
sa(mh.dl.hG, 'transform', `rotate(${hd} 50 50)`); sa(mh.dl.mG, 'transform', `rotate(${md} 50 50)`); sa(mh.dl.dp, 'transform', `rotate(${dd} 50 50)`);
if (mh.hh.textContent !== hh) mh.hh.textContent = hh;
if (mh.mm.textContent !== mm) mh.mm.textContent = mm;
const nm = mh.repo ? `${ds} \u00b7 ${mh.repo}` : ds;
if (mh.mEl.textContent !== nm) mh.mEl.textContent = nm;
}
}
const clrClk = () => { if (cTmr) { root.clearTimeout?.(cTmr); cTmr = 0; } };
function armClk() {
clrClk();
if (dead || doc?.hidden || vs.size === 0) return;
const nw = new Date(), ms = Math.max(200, (60 - nw.getSeconds()) * 1000 - nw.getMilliseconds() + 40);
cTmr = root.setTimeout?.(() => { cTmr = 0; if (!dead && !doc?.hidden) { updClk(); armClk(); } }, ms) || 0;
}
function readMeta(cv, multi) {
const pn = cv.closest?.('[data-tiling-pane], [data-pane-id]') || null, sc = pn || cv, ss = pn || (!multi ? doc : cv);
const cs = Array.from(ss.querySelectorAll?.('nav[aria-label="Breadcrumb"] [data-testid="breadcrumb-segment"]') || []);
const cur = cs.find((c) => ga(c, 'aria-current') === 'page') || (cs.length ? cs[cs.length - 1] : null);
const rt = cleanLbl(cur) || cleanLbl(sc.querySelector?.('[data-testid="pane-titlebar"] [data-testid="conversation-title"], [data-testid="pane-titlebar"] h1')
|| (!multi && doc.querySelector?.('[data-testid="title-menu-bar"] [data-testid="breadcrumb-title"], [data-testid="pane-titlebar"] [data-testid="conversation-title"]')))
|| (!multi && cleanLbl(doc.querySelector?.('[data-testid="conversation-row-sidebar"][data-selected="true"]')));
const prev = cs.length >= 2 ? cs[cs.length - 2] : null;
const ws = sc.querySelector?.('[data-testid="breadcrumb-workspace"], [data-testid="workspace-title"]')
|| (!multi ? doc.querySelector?.('[data-testid="breadcrumb-workspace"], [data-testid="workspace-title"]') : null);
let dfCnt = sc.querySelectorAll?.('[data-testid="changed-files-card"] button[data-diff-action="accept"], [data-testid="changed-files-card"] [data-testid="changed-file-row"]')?.length || 0;
if (!dfCnt && !multi) {
  const rvRow = doc.querySelector?.('[data-testid="overview-panel-row-review-detail"]');
  const rvNum = rvRow ? Number(String(rvRow.querySelector?.('.rounded-full')?.textContent || rvRow.textContent || '').match(/\b(\d+)\b/)?.[1] || 0) : 0;
  dfCnt = rvNum || (doc.querySelectorAll?.('[data-testid="changed-files-card"] button[data-diff-action="accept"], [data-testid="changed-files-card"] [data-testid="changed-file-row"]')?.length || 0);
}
const sSel = '[data-testid="subagent-node"], [data-ag-br-swarm-glyph="1"], [data-side-panel-body] [data-testid="subagent-row"]';
const localSwarm = pn?.querySelectorAll?.(sSel);
const sNs = pn && (localSwarm?.length || multi) ? (localSwarm || []) : doc.querySelectorAll?.(sSel) || [];
let aSw = 0;
const seen = new Set();
for (let i = 0; i < sNs.length; i += 1) {
const n = sNs[i];
if (!n || seen.has(n) || String(n.tagName || '').toLowerCase() === 'svg' || ga(n, 'data-testid') === 'conversation-pill-icon-subagent' || n.matches?.(`${BG_EXCL}, [data-testid="running-row"]`) || n.closest?.(BG_EXCL)) continue;
seen.add(n);
if (isSubRun(n)) aSw += 1;
}
let hasRdx = false;
try {
  const rdx = mods.userProfile?.getSwarmLiveStats?.(doc);
  hasRdx = Boolean(rdx && rdx.hasStore);
  if (!multi && rdx) {
    const ra0 = Number(rdx.activeCount) || (rdx.hasRunning ? 1 : 0);
    if (ra0 > aSw) aSw = ra0;
  }
} catch {}
if (!hasRdx) {
  try {
    const fb = root.__agPrismHostEnhancer?.getActiveFiberSubagents?.(doc) || root.__agPrismHostEnhancer?._activeFiberSubagents;
    if (fb && typeof fb.activeCount === 'number' && fb.activeCount > aSw) aSw = fb.activeCount;
  } catch {}
}
return {
title: rt ? rt.slice(0, 72) : '\u5f53\u524d\u4f1a\u8bdd',
repo: (cleanLbl(prev) || cleanLbl(ws)).slice(0, 36),
diff: dfCnt, aSw,
empty: !cv.querySelector?.('[data-testid="user-input-step"], [data-testid="planner-response-text"], [data-testid="agent-response"]'),
};
}
function syncTurnLayout(vp) {
const list = vp.querySelector?.('.gap-y-3'), pendingSel = '[data-testid="pending-user-messages"]';
const turns = [], pending = new Map(), exempt = new Set(), latest = new Set(), changed = [];
for (const el of list?.children || []) {
  if (el.tagName === 'DIV' && el.classList?.contains('flex') && el.classList.contains('items-start')) turns.push(el);
}
for (const el of list?.querySelectorAll?.(pendingSel + ',' + CV_EXEMPT_SEL) || []) {
  let turn = el;
  while (turn && turn !== list && turn.parentElement !== list) turn = turn.parentElement;
  if (!turn || turn === list) continue;
  if (el !== turn && el.matches(pendingSel) && !pending.has(turn)) pending.set(turn, el);
  if (el !== turn && ga(el, 'data-turn-content') === 'latest') latest.add(turn);
  if (el.matches(CV_EXEMPT_SEL)) exempt.add(turn);
}
const clear = (el) => {
  if (/(?:cqh|px)/i.test(el.style?.minHeight || '')) { el.style.minHeight = ''; changed.push(el); }
};
for (let i = 0; i < turns.length; i += 1) {
  const t = turns[i], pm = pending.get(t);
  if (pm || (i < turns.length - 1 && !latest.has(t))) clear(t);
  if (pm) for (let j = 0; j < pm.children.length - 1; j += 1) clear(pm.children[j]);
}
// Clearing sizes and cancelling animations can both dirty style.
let animations;
if (changed.length >= 8 && vp.getAnimations) {
  const targets = new Set(changed);
  animations = vp.getAnimations({ subtree: true }).filter(an => targets.has(an.effect?.target));
} else {
  animations = changed.flatMap(el => el.getAnimations?.() || []);
}
for (const an of animations) {
  try { if (an?.effect?.getKeyframes?.().some(k => k && 'minHeight' in k)) an.cancel(); } catch {}
}
syncTurnCv(vp, turns, exempt);
}
function unView(cv) { const r = vs.get(cv); if (!r) return; rm(r.el); rm(r.sDk); vs.delete(cv); }
function syncMh(cvsA, skipSp) {
const cvs = cvsA || (doc.querySelector?.('.agy-home') ? [] : Array.from(doc.querySelectorAll?.('[data-testid="conversation-view"]') || []));
const al = new Set(cvs);
for (const cv of Array.from(vs.keys())) if (!al.has(cv) || cv.isConnected === false) unView(cv);
if (!cvs.length) { if (cvHostVp?.isConnected === false) cvClearAll(); clrClk(); return; }
const multi = cvs.length > 1, pl = [];
for (let i = 0; i < cvs.length; i += 1) {
const cv = cvs[i], vp = cv.querySelector?.('[data-testid="autoscroll-viewport"]');
if (vp && !skipSp) syncTurnLayout(vp);
const inn = (vp && Array.from(vp.children || []).find((c) => c.tagName === 'DIV')) || vp;
if (inn) pl.push([cv, inn, readMeta(cv, multi)]);
}
for (let i = 0; i < pl.length; i += 1) {
const [cv, inn, mt] = pl[i], mh = vs.get(cv) || mkView(cv);
mh.repo = mt.repo;
if (mh.tEl.textContent !== mt.title) mh.tEl.textContent = mt.title;
sa(mh.dfB, 'data-has-diff', mt.diff > 0 ? 'true' : 'false');
const dl = mt.diff > 0 ? `${mt.diff} \u5904\u5f85\u5ba1` : '\u5de5\u4f5c\u533a\u51c0\u7a7a';
if (mh.dfT.textContent !== dl) mh.dfT.textContent = dl;
setSw(mh, mt.aSw);
if (mh.el.parentNode !== inn) { if (inn.firstChild) inn.insertBefore(mh.el, inn.firstChild); else inn.appendChild(mh.el); }
sa(mh.sDk, 'data-visible', mt.empty ? 'true' : 'false');
if (mh.sDk.hidden !== !mt.empty) mh.sDk.hidden = !mt.empty;
if (mt.empty) { if (mh.sDk.parentNode !== inn) inn.appendChild(mh.sDk); }
else if (mh.sDk.parentNode) mh.sDk.remove();
}
updClk();
}
function szCv(cv, sz) {
const dpr = Math.min(2, Number(root.devicePixelRatio) || 1), px = Math.round(sz * dpr), cp = `${sz}px`;
if (cv.width !== px) cv.width = px;
if (cv.height !== px) cv.height = px;
if (cv.style.width !== cp) cv.style.width = cp;
if (cv.style.height !== cp) cv.style.height = cp;
return dpr;
}
function hideNat(n) {
const mkH = (e) => { if (e.style?.display === 'none' && !e.matches?.(SH_SEL)) return; if (ga(e, HIA) !== '1') { e.setAttribute(HIA, '1'); hNat.add(e); } };
if (typeof n.querySelector !== 'function' || n.querySelector(HIDE_NAT)) {
const hs = n.querySelectorAll?.(HIDE_NAT);
if (hs) for (let i = 0; i < hs.length; i += 1) if (!hs[i].closest?.('.ag-br-swarm-glyph-slot')) mkH(hs[i]);
}
if (typeof n.querySelector !== 'function' || n.querySelector(`svg:not([${OW}="1"])`)) {
const ss = n.querySelectorAll?.(`svg:not([${OW}="1"])`);
if (ss) for (let i = 0; i < ss.length; i += 1) if (!ss[i].closest?.(`[${OW}="1"]`) && !isTrail(ss[i], n)) mkH(ss[i]);
}
}
function collectGls(sg, cvs, glOnly) {
const dir = Array.from(doc.querySelectorAll?.('[data-testid="subagent-node"], [data-side-panel-body] [data-testid="subagent-row"], [data-testid="aux-pane-split"] [data-testid="subagent-row"]') || []);
const aSp = Array.from(doc.querySelectorAll?.('[data-side-panel-body] [data-testid="status-loading-spinner"], [data-testid="aux-pane-split"] [data-testid="status-loading-spinner"]') || []);
const rawCand = [], seen = new Set();
const skip = (n) => {
const tag = String(n?.tagName || '').toLowerCase();
if (tag === 'svg' || tag === 'path' || tag === 'g') return true;
const tid = String(ga(n, 'data-testid') || '').toLowerCase();
if (tid.startsWith('subagent-tab-') || tid === 'subagent-conversation' || tid === 'subagent-sidebar' || tid === 'subagent-header' || tid === 'subagent-composer') return true;
if (tid === 'subagent-stop' || tid === 'subagent-group-collapsible' || tid === 'worked-for-collapsible' || tid === 'thinking-collapsible-trigger' || tid === 'step-plan-item' || tid === 'background-task-row' || tid === 'running-row' || tid === 'running-items-tasks' || tid === 'conversation-pill-icon-subagent' || tid.startsWith('conversation-pill-icon-') || tid.includes('-icon-') || tid.endsWith('-icon')) return true;
if (tid.includes('scroll-to-bottom') || n.matches?.('.agy-scroll-bottom') || n.closest?.(BG_EXCL)) return true;
const lbl = cleanLbl(n);
if (tid !== 'subagent-node' && tid !== 'subagent-row' && /^(?:full\s*view|working|completed|scroll\s*to\s*bottom|close\s*review|review)$/i.test(lbl)) return true;
return Boolean(sg?.isExpandMoreButton?.(lbl));
};
for (let i = 0; i < dir.length; i += 1) {
const n = dir[i];
if (!n || seen.has(n) || skip(n) || n.closest?.(`[${OW}="1"]`)) continue;
seen.add(n); rawCand.push(n);
}
for (let i = 0; i < aSp.length; i += 1) {
const sp = aSp[i];
if (!sp || sp.closest?.(`[data-testid="conversation-view"], [data-testid="subagent-tab-conversation"], ${BG_EXCL}, [data-testid="step-plan"], [data-testid="step-plan-card"], .agy-scroll-bottom`)) continue;
const r = sp.closest?.('[data-testid="subagent-node"], [data-testid="subagent-row"], [role="listitem"], li') || null;
if (!r || seen.has(r) || skip(r) || r.closest?.(`[${OW}="1"]`)) continue;
const tid = String(ga(r, 'data-testid') || '').toLowerCase(), tx = cleanLbl(r);
if (tid === 'subagent-node' || tid === 'subagent-row' || (tx.length >= 2 && tx.length <= 160 && AUX_RE.test(tx))) { seen.add(r); rawCand.push(r); }
}
const leafOnly = (arr) => {
if (arr.length <= 1) return arr;
const set = new Set(arr), par = new Set();
let hasPar = false;
for (let i = 0; i < arr.length; i += 1) {
let p = arr[i].parentElement || arr[i].parentNode;
if (p) hasPar = true;
for (let hops = 0; p && hops < 24; hops += 1) { if (set.has(p)) { par.add(p); break; } p = p.parentElement || p.parentNode; }
}
if (!hasPar) {
for (let i = 0; i < arr.length; i += 1) for (let j = 0; j < arr.length; j += 1) if (i !== j && arr[i].contains?.(arr[j])) { par.add(arr[i]); break; }
}
return arr.filter((n) => !par.has(n));
};
const out = leafOnly(rawCand);
const cv0 = cvs[0] || null;
const hasFreshConvSub = cvs.some((cv) => Boolean(cv?.querySelector?.('[data-testid="subagent-node"]:not([data-ag-br-swarm-glyph="1"])')));
if (glOnly && cSeed && cv0 === lCv && !hasFreshConvSub) {
for (const n of Array.from(cGls)) {
if (!n || n.isConnected === false) { cGls.delete(n); continue; }
if (!seen.has(n)) { seen.add(n); out.push(n); }
}
return out;
}
cGls.clear();
const cm = [];
for (let c = 0; c < cvs.length; c += 1) {
const ls = cvs[c]?.querySelectorAll?.(CONV_IN);
if (!ls) continue;
for (let i = 0; i < ls.length; i += 1) {
const n = ls[i];
if (!n || seen.has(n)) continue;
if (gls.has(n)) { cm.push(n); continue; }
if (skip(n) || n.closest?.(`[${OW}="1"], [data-testid="overview-panel"], [data-side-panel-body], ${BG_EXCL}`)) continue;
if (sg ? sg.isSubagentLaunchRow(n) : ga(n, 'data-testid') === 'subagent-node') cm.push(n);
}
}
for (const n of leafOnly(cm)) {
if (!seen.has(n)) { seen.add(n); out.push(n); cGls.add(n); }
}
cSeed = true; lCv = cv0;
return out;
}
function syncGls(cvsA, glOnly) {
const sg = mods.swarmGlyphs, cvs = cvsA || Array.from(doc.querySelectorAll?.('[data-testid="conversation-view"]') || []);
const ns = collectGls(sg, cvs, glOnly), al = new Set(ns), pl = [];
let aCnt = 0;
for (let i = 0; i < ns.length; i += 1) {
const n = ns[i], rec = gls.get(n);
const k = rec && ga(n, 'data-ag-br-member-kind') ? rec.k : (sg ? sg.classifyMemberKind(n) : 'subagent');
const rl = k === 'subagent' ? (rec && rec.k === 'subagent' && rec.rl ? rec.rl : (sg ? sg.resolveSubagentRole(ga(n, 'data-subagent-role') || `${cleanLbl(n)} ${ga(n, 'aria-label') || ''}`) : 'self')) : '';
const run = isSubRun(n), sz = 18;
if (run) aCnt += 1;
pl.push([n, k, rl, run, sz, run || typeof sg?.createStaticSubagentSvg !== 'function' ? 'canvas' : 'svg']);
}
const unG = (n, r) => { rm(r.w); ra(n, GCA); ra(n, 'data-ag-br-member-kind'); ra(n, 'data-ag-br-subagent-role'); };
for (const [n, r] of Array.from(gls.entries())) {
if (!al.has(n) || n.isConnected === false) { unG(n, r); gls.delete(n); cGls.delete(n); }
}
for (let i = 0; i < pl.length; i += 1) {
const [n, k, rl, run, sz, wm] = pl[i];
sa(n, 'data-ag-br-member-kind', k); sa(n, 'data-ag-br-subagent-role', rl || null); sa(n, GCA, '1');
let r = gls.get(n);
if (!r) {
hideNat(n);
const wa = { [OW]: '1', 'data-testid': 'borealis-swarm-glyph', 'data-member-kind': k, 'aria-hidden': 'true' };
if (rl) wa['data-subagent-role'] = rl;
const w = mk(doc, 'span', 'ag-br-swarm-glyph-slot ag-br-swarm-glyph', null, wa);
if (n.firstChild) n.insertBefore(w, n.firstChild); else n.appendChild(w);
r = { w, m: '', cv: null, ctx: null, sv: null, sk: '', k, rl, run, sz, hk: kl(n) };
gls.set(n, r);
} else {
r.k = k; r.rl = rl; r.run = run; r.sz = sz;
sa(r.w, 'data-member-kind', k); sa(r.w, 'data-subagent-role', rl || null);
if (r.w.parentNode !== n || n.firstChild !== r.w || kl(n) !== r.hk) {
hideNat(n);
if (r.w.parentNode === n && n.firstChild !== r.w) n.insertBefore(r.w, n.firstChild);
r.hk = kl(n);
}
}
if (wm === 'svg') {
const nk = `${k}:${rl}:${sz}:${pol}`;
if (r.m !== 'svg' || r.sk !== nk) {
rm(r.cv); r.cv = null; r.ctx = null; rm(r.sv); r.sv = null;
const sv = sg.createStaticSubagentSvg(doc, k, rl || 'self', sz, sg.PALETTE[pol] || sg.PALETTE.dark);
r.w.appendChild(sv); r.sv = sv; r.sk = nk; r.m = 'svg';
}
} else if (r.m !== 'canvas') {
rm(r.sv); r.sv = null; r.sk = '';
const cv = mk(doc, 'canvas', 'ag-br-swarm-glyph-cv');
r.w.appendChild(cv); r.cv = cv; r.ctx = typeof cv.getContext === 'function' ? cv.getContext('2d') : null; r.m = 'canvas';
}
}
let rdxAct = 0, rdxTot = 0;
if (cvs.length <= 1) {
  try {
    const rdx = mods.userProfile?.getSwarmLiveStats?.(doc);
    if (rdx && typeof rdx === 'object') {
      rdxAct = Number(rdx.activeCount) || (rdx.hasRunning ? 1 : 0);
      rdxTot = Math.max(Number(rdx.totalCount) || 0, rdxAct);
    }
  } catch {}
}
const effAct = Math.max(aCnt, rdxAct), tCnt = Math.max(ns.length, rdxTot), pTot = lTot, cntChg = effAct !== lAct || tCnt !== lTot;
lAct = effAct; lTot = tCnt;
if (cntChg && glOnly && vs.size > 0) {
const multi = cvs.length > 1;
for (const [cv, mh] of vs.entries()) {
if (!cv || cv.isConnected === false) continue;
let n = effAct;
if (multi) { const pn = cv.closest?.('[data-tiling-pane], [data-pane-id]'); if (pn) { n = 0; for (let i = 0; i < pl.length; i += 1) if (pl[i][3] && pn.contains?.(pl[i][0])) n += 1; } }
setSw(mh, n);
}
}
let pill = doc.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]');
const swEv = cntChg && (tCnt > 0 || pTot > 0 || Boolean(pill));
if (swEv || (effAct > 0 && (!pill || ga(pill, 'data-standby') === 'true'))) {
if (swEv && onSwFn) try { onSwFn(effAct, tCnt); } catch {}
try { mods.syncTopbarSwarmPill?.(); } catch {}
pill = doc.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]');
}
if (pill) {
const dot = pill.querySelector?.('.ag-br-swarm-dot');
if (dot) {
let cv = dot.querySelector?.('canvas.ag-br-t1-cv');
if (!cv) { cv = mk(doc, 'canvas', 'ag-br-t1-cv', null, { [OW]: '1', 'aria-hidden': 'true' }); dot.appendChild(cv); dot.setAttribute('data-t1', '1'); }
const m = String(pill.textContent || '').match(/(\d+)/);
const act = ga(pill, 'data-standby') === 'true' ? 0 : (m ? Number(m[1]) : 1);
t1 = { cv, ctx: typeof cv.getContext === 'function' ? cv.getContext('2d') : null, act, sk: act > 0 ? '' : (t1 && t1.cv === cv ? t1.sk : '') };
}
} else t1 = null;
return { swarmChanged: swEv, activeSwarm: aCnt, totalSwarm: tCnt };
}
function paint(nowMs) {
const sg = mods.swarmGlyphs;
if (!sg) return;
const pal = sg.PALETTE[pol] || sg.PALETTE.dark, red = Boolean(susp || isSuspFn()), ts = nowMs * 0.001;
for (const r of gls.values()) {
if (r.m !== 'canvas' || !r.ctx) continue;
const dpr = szCv(r.cv, r.sz);
r.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); r.ctx.clearRect(0, 0, r.sz, r.sz);
if (r.k === 'subagent') sg.drawSubagentGlyph(r.ctx, r.sz, r.rl || 'self', r.run, ts, pal, red);
else sg.drawSwarmMember(r.ctx, r.sz, r.k, r.run, ts, pal, red);
}
if (t1?.ctx && t1.cv?.isConnected !== false) {
const sk = t1.act <= 0 ? `${pol}:0` : '';
if (sk && t1.sk === sk) return;
const dpr = szCv(t1.cv, 13);
t1.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); t1.ctx.clearRect(0, 0, 13, 13);
sg.drawT1Matrix(t1.ctx, t1.act, ts, pal, red); t1.sk = sk;
}
}
function hasAct() {
if (t1 && t1.act > 0) return true;
for (const r of gls.values()) if (r.run) return true;
return false;
}
const stopRaf = () => { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } };
function tick(now) {
rafId = 0;
if (dead || susp || isSuspFn() || doc?.hidden || !hasAct()) return;
paint(now);
if (typeof root.requestAnimationFrame === 'function') rafId = root.requestAnimationFrame(tick);
}
function runRaf() {
paint(typeof root.performance?.now === 'function' ? root.performance.now() : Date.now());
if (dead || susp || isSuspFn() || doc?.hidden || !hasAct()) { stopRaf(); return; }
if (!rafId && typeof root.requestAnimationFrame === 'function') rafId = root.requestAnimationFrame(tick);
}
const onVis = () => { if (dead) return; if (doc?.hidden) { clrClk(); stopRaf(); } else { updClk(); armClk(); runRaf(); } };
doc?.addEventListener?.('visibilitychange', onVis);
return {
sync(nPol, nSusp, opts) {
if (dead) return;
const pPol = pol;
pol = nPol === 'light' ? 'light' : 'dark';
if (typeof nSusp === 'boolean') susp = nSusp;
const cvs = doc.querySelector?.('.agy-home') ? [] : Array.from(doc.querySelectorAll?.('[data-testid="conversation-view"]') || []);
const gOnly = Boolean(opts && opts.glyphsOnly);
const polOnly = pPol !== pol && vs.size > 0 && cvs.length === vs.size && cvs.every((c) => vs.has(c));
if (!gOnly) syncMh(cvs, polOnly);
const res = syncGls(cvs, gOnly);
if (susp || isSuspFn()) { stopRaf(); paint(0); } else runRaf();
return res;
},
setSuspended(flag) { susp = Boolean(flag); if (susp) stopRaf(); else runRaf(); },
getDebugState: () => {
let canvasGlyphCount = 0, svgGlyphCount = 0;
for (const r of gls.values()) { if (r.m === 'canvas') canvasGlyphCount += 1; else if (r.m === 'svg') svgGlyphCount += 1; }
return {
mounted: vs.size > 0, viewCount: vs.size, clockMode: cMode,
starterVisible: Array.from(vs.values()).some((v) => v.sDk && !v.sDk.hidden),
glyphCount: gls.size, canvasGlyphCount, svgGlyphCount, rafActive: Boolean(rafId), cvTurnCount: cvTracked.size, cvActive,
};
},
destroy() {
dead = true; clrClk(); stopRaf();
doc?.removeEventListener?.('visibilitychange', onVis);
doc?.removeEventListener?.('keydown', onCvEscapeKey, true);
doc?.removeEventListener?.('click', onCvEscapeClick, true);
cvClearAll(); cvIo?.disconnect?.(); cvIo = null;
for (const cv of Array.from(vs.keys())) unView(cv);
for (const [n, r] of Array.from(gls.entries())) { rm(r.w); ra(n, GCA); ra(n, 'data-ag-br-member-kind'); ra(n, 'data-ag-br-subagent-role'); }
gls.clear(); cGls.clear(); cSeed = false; lCv = null; lAct = -1; lTot = -1;
if (t1?.cv) { ra(t1.cv.parentNode, 'data-t1'); rm(t1.cv); }
t1 = null;
for (const n of hNat) ra(n, HIA);
hNat.clear();
},
};
}
mods.createSessionMastheadController = createSessionMastheadController;
})(typeof window !== 'undefined' ? window : globalThis);
