(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg', OW = 'data-ag-prism-theme-pack-owned';
const SPR = 'cubic-bezier(0.16, 1, 0.3, 1)', FST = 'cubic-bezier(0.16, 1, 0.3, 1)';
const FB_SPIN = '[data-testid="status-loading-spinner"],.animate-spin';
const BG_EXCL = '[data-testid="background-task-row"],[data-testid="running-items-tasks"]';
const SH_SEL = '[data-ag-br-status-replaced="1"],[data-ag-br-swarm-hidden-native="1"],[data-ag-br-orig-icon-hidden="1"]';
const CV_SEL = '[data-testid="conversation-view"]', BOX_SEL = '[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox';
const OVERLAY_IGN_SEL = '#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],#ag-prism-pe-root,.ag-br-mp-pop,.ag-br-mp-portal,.ag-br-qs-popover,[data-ag-prism-owned="1"],[data-ag-prism-theme-pack-owned="1"],[data-testid="model-selector-trigger"],[role="menu"],[role="listbox"]';
const EXIT_SEL = '[data-testid="queued-messages-card"],[data-testid="interaction-takeover-card"],.agy-takeover-frame,[data-testid="ask-question-card"],[data-testid="side-question-panel"],[data-testid="inline-permission-card"],[data-testid="computer-confirmation-card"],[data-testid="computer-permissions-card"]';
const POP_SEL = '[data-base-ui-portal],[data-radix-portal],[data-radix-popper-content-wrapper]';
const GHOST_SEL = `${EXIT_SEL},[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-ag-attachment-chip="1"]`;
const MAG_SEL = '.ag-br-orb-slot,.agy-scroll-bottom,[data-testid="home-send-button"],.agy-home button[type="submit"]';
const FLEX_GRP = '.v4-masthead-beans,.v4-starter-list';
const UPD_SEL = '[data-testid="app-update-button"],[data-testid="manual-update-button"],[data-testid*="update" i],[aria-label*="update" i],[aria-label*="restart" i],[aria-label*="\u66f4\u65b0"],[aria-label*="\u91cd\u542f"]';
const ED_FOCUS_SEL = 'textarea,[contenteditable="true"],input[type="text"],[role="textbox"]';
const qs = (r, s) => r?.querySelector?.(s) || null, qa = (r, s) => r?.querySelectorAll?.(s) || [];
const ga = (e, k) => e?.getAttribute?.(k), sa1 = (e, k, v) => e?.setAttribute?.(k, String(v)), ra = (e, k) => e?.removeAttribute?.(k);
const clOf = (e, s) => e?.closest?.(s), isDead = (e) => !e || e.isConnected === false, rnd = (v) => Math.round(v * 10) / 10;
const ap = (p, ...cs) => { for (const c of cs) if (c) p.appendChild(c); return p; };
const rm = (e) => { try { e?.remove?.(); } catch {} }, sa = (e, a) => { for (const k in a) e.setAttribute(k, String(a[k])); return e; };
const sn = (d, t, a) => sa(d.createElementNS(SVG_NS, t), a);
const mk = (d, t, c, a, x) => { const e = d.createElement(t); if (c) e.className = c; if (a) sa(e, a); if (x != null) e.textContent = x; return e; };
const waveSvg = (d) => ap(sn(d, 'svg', { class: 'ag-br-swarm-wave-svg', viewBox: '0 0 44 9', fill: 'none', 'aria-hidden': 'true' }),
sn(d, 'path', { d: 'M0 4.5 Q2.75 1.1 5.5 4.5 T11 4.5 T16.5 4.5 T22 4.5 T27.5 4.5 T33 4.5 T38.5 4.5 T44 4.5', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
function createWorkspaceFxController(hooks = {}) {
const doc = root.document;
const isSusp = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
const onRet = typeof hooks.onHomeReturn === 'function' ? hooks.onHomeReturn : null;
const tms = new Set(), ripSc = new WeakSet(), routeAnimations = [];
let dead = false, lKey = isHomeVis(qs(doc, '.agy-home')) ? 'home' : '', lHome = lKey === 'home', lSend = 0, lBloom = 0;
if (lHome) root.__agPrismBorealisLastHomeActiveAt = Date.now();
let tCnt = 0, lMode = 'none', sPill = null, sLbl = null, exitCnt = 0, trRaf = 0, trGen = 0;
let dDep = 0, aVeil = null, toast = null, tHide = 0, tMorph = 0, bodyObs = null, portalObs = null;
let aiBeat = 'idle', beatTimer = 0, typeTimer = 0, magEl = null, magRect = null, magRaf = 0, magX = 0, magY = 0;
const rcMap = new WeakMap(), trackedCards = new Set(), activeGhosts = new Set(), obsPortals = new WeakSet();
const clrT = (t) => { if (t) { clearTimeout(t); tms.delete(t); } return 0; };
const ghostKindOf = (el) => {
  if (!el?.matches) return 'popover';
  if (el.matches('[role="menu"],[data-radix-menu-content],[data-testid*="menu"],[data-testid="fastpick"],.agy-fastpick')) return 'menu';
  if (el.matches('[role="dialog"],[role="alertdialog"],.agy-dialog,[data-testid="interaction-takeover-card"],.agy-takeover-frame')) return 'dialog';
  if (el.matches('[role="tooltip"],.compact-tooltip,.reactTooltipComponenttooltip')) return 'tooltip';
  if (el.matches('[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-ag-attachment-chip="1"]')) return 'chip';
  return 'popover';
};
const hasNativeExit = (el) => Boolean(el && (el.hasAttribute?.('data-ending-style') || ga(el, 'data-state') === 'closed' || qs(el, '[data-ending-style],[data-state="closed"]')));
const snapCard = (el, kindOverride, bounds) => {
if (isDead(el) || typeof el.getBoundingClientRect !== 'function' || ga(el, OW) === '1') return;
const r = bounds || el.getBoundingClientRect();
if (!r || r.width <= 12 || r.height <= 12) return;
const cs = typeof root.getComputedStyle === 'function' ? root.getComputedStyle(el) : null;
const st = { left: `${rnd(r.left)}px`, top: `${rnd(r.top)}px`, width: `${rnd(r.width)}px`, height: `${rnd(r.height)}px` };
if (cs) {
if (cs.backgroundColor && cs.backgroundColor !== 'rgba(0, 0, 0, 0)') st.background = cs.backgroundColor;
if (cs.color) st.color = cs.color;
if (cs.borderRadius) st.borderRadius = cs.borderRadius;
if (cs.boxShadow && cs.boxShadow !== 'none') st.boxShadow = cs.boxShadow;
if (cs.padding) st.padding = cs.padding;
if (cs.fontFamily) st.fontFamily = cs.fontFamily;
}
rcMap.set(el, { style: st, l: r.left, t: r.top, kind: kindOverride || ghostKindOf(el) });
trackedCards.add(el);
};
// Let the browser deliver a batch of post-layout bounds. A direct click still
// takes an immediate snapshot before the host can detach the card.
let cardObserver;
const inClosedPane = el => clOf(el, '[data-testid="aux-pane-split"] > div:last-child[style*="visibility: hidden"]');
const forgetCard = el => {
  rcMap.delete(el);
  trackedCards.delete(el);
};
const scanExitCards = () => {
if (dead || !doc?.querySelectorAll) return;
for (const el of Array.from(trackedCards)) {
  if (isDead(el)) spawnExitGhost(el);
}
for (const el of qa(doc, EXIT_SEL)) {
  if (inClosedPane(el)) {
    cardObserver?.unobserve(el);
    forgetCard(el);
    continue;
  }
  if (!root.IntersectionObserver || el.nodeType !== 1) { snapCard(el); continue; }
  if (!cardObserver) cardObserver = new root.IntersectionObserver(entries => {
    if (dead) return;
    for (const { target, boundingClientRect } of entries) {
      cardObserver.unobserve(target);
      // A close can race the queued measurement. Never animate stale panel contents.
      if (inClosedPane(target)) forgetCard(target);
      else snapCard(target, undefined, boundingClientRect);
    }
  });
  cardObserver.observe(el);
}
};
const spawnExitGhost = (card) => {
const rec = rcMap.get(card);
forgetCard(card);
if (!rec || dead || isSusp() || !doc?.body || typeof card.cloneNode !== 'function' || inClosedPane(card) || hasNativeExit(card)) return;
if (typeof card.querySelectorAll === 'function' && qa(card, '*').length > 40) return;
for (const og of Array.from(activeGhosts)) {
  if (og._kind === rec.kind && Math.abs((og._l ?? 0) - rec.l) < 40 && Math.abs((og._t ?? 0) - rec.t) < 40) {
    activeGhosts.delete(og); rm(og);
  }
}
let g;
try { g = card.cloneNode(true); } catch { return; }
if (!g) return;
ra(g, 'id');
for (const n of qa(g, '[id]')) ra(n, 'id');
sa(g, { [OW]: '1', 'aria-hidden': 'true', 'data-ghost-kind': rec.kind });
try { g.inert = true; } catch {}
if (g.classList?.add) g.classList.add('ag-br-ghost-exit');
else g.className = `${g.className ? g.className + ' ' : ''}ag-br-ghost-exit`;
if (g.style) Object.assign(g.style, { position: 'fixed', margin: '0', pointerEvents: 'none', zIndex: '2147482890' }, rec.style);
g._kind = rec.kind; g._l = rec.l; g._t = rec.t;
ap(doc.body, g);
activeGhosts.add(g); exitCnt += 1;
const tid = setTimeout(() => { tms.delete(tid); activeGhosts.delete(g); rm(g); }, 140);
tms.add(tid);
};
const dropSvg = () => ap(sn(doc, 'svg', { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' }),
sn(doc, 'path', { d: 'M8 10.5V3M8 3L5.2 5.8M8 3L10.8 5.8', stroke: 'currentColor', 'stroke-width': 1.45, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
sn(doc, 'path', { d: 'M3 10.5V12a1.2 1.2 0 0 0 1.2 1.2h7.6A1.2 1.2 0 0 0 13 12v-1.5', stroke: 'currentColor', 'stroke-width': 1.45, 'stroke-linecap': 'round' }));
function ensureRip() {
if (dead || !doc?.querySelectorAll) return;
const scs = qa(doc, `${BOX_SEL} .surface-composer`), need = [];
for (let i = 0; i < scs.length; i += 1) {
const sc = scs[i];
if (ripSc.has(sc) && sc.firstChild?.classList?.contains?.('ag-br-composer-ripple')) continue;
need.push([sc, !qs(sc, '.ag-br-composer-ripple'), !qs(sc, '.ag-br-drop-overlay')]);
}
for (let i = 0; i < need.length; i += 1) {
const [sc, aR, aO] = need[i];
if (aR) sc.insertBefore(mk(doc, 'span', 'ag-br-composer-ripple', { [OW]: '1', 'aria-hidden': 'true' }), sc.firstChild);
if (aO) ap(sc, ap(mk(doc, 'div', 'ag-br-drop-overlay', { [OW]: '1', 'data-testid': 'borealis-drop-hint', 'aria-hidden': 'true' }), ap(mk(doc, 'span', 'ag-br-drop-pill'), dropSvg(), mk(doc, 'span', '', null, '\u677e\u624b\u6302\u8f7d\u4e3a\u4e0a\u4e0b\u6587\u82af\u7247'))));
ripSc.add(sc);
}
}
function veil(kind, ms) {
if (dead || isSusp() || !doc?.body) return;
rm(aVeil);
const v = mk(doc, 'div', 'ag-br-trans-veil', { [OW]: '1', 'data-kind': kind, 'aria-hidden': 'true' });
ap(doc.body, v); aVeil = v;
const tid = setTimeout(() => { tms.delete(tid); if (aVeil === v) aVeil = null; rm(v); }, ms);
tms.add(tid);
}
function showBorealisToast(opts = {}) {
if (dead || !doc?.body) return;
const tone = opts.tone === 'success' || opts.tone === 'warn' ? opts.tone : 'info', msg = String(opts.message || '').trim();
if (!msg) return;
if (tHide) tHide = clrT(tHide);
if (tMorph) tMorph = clrT(tMorph);
const shown = Boolean(toast && toast.isConnected);
if (!toast) {
toast = ap(mk(doc, 'div', 'ag-br-toast ag-br-toast-split', { [OW]: '1', 'data-testid': 'borealis-toast', role: 'status', 'aria-live': 'polite' }),
mk(doc, 'span', 'ag-br-toast-stamp ag-br-toast-seal', { 'aria-hidden': 'true' }),
mk(doc, 'span', 'ag-br-toast-bridge', { 'aria-hidden': 'true' }),
mk(doc, 'span', 'ag-br-toast-msg'));
ap(doc.body, toast);
}
sa1(toast, 'data-tone', tone);
const te = qs(toast, '.ag-br-toast-msg');
if (te) te.textContent = msg;
sa1(toast, 'data-phase', shown ? 'morphing' : 'entering');
if (!isSusp()) {
tMorph = setTimeout(() => { tms.delete(tMorph); tMorph = 0; if (toast && !dead) sa1(toast, 'data-phase', 'shown'); }, shown ? 180 : 220);
tms.add(tMorph);
} else sa1(toast, 'data-phase', 'shown');
tHide = setTimeout(() => {
tms.delete(tHide); tHide = 0;
if (!toast || dead) return;
sa1(toast, 'data-phase', 'exiting');
const oid = setTimeout(() => { tms.delete(oid); if (toast && ga(toast, 'data-phase') === 'exiting') { rm(toast); toast = null; } }, isSusp() ? 0 : 180);
tms.add(oid);
}, Math.max(1200, Number(opts.durationMs) || 2400));
tms.add(tHide);
}
mods.showBorealisToast = showBorealisToast;
function fireBloom() {
if (dead || isSusp()) return;
const now = Date.now();
if (now - lBloom < 350 || mods.homeSurge?.isActive?.()) return;
lBloom = now;
try { mods.homeSurge?.playReturnBloom?.(ga(doc?.documentElement, 'data-ag-borealis-preset') || 'terracotta', { durationMs: 220 }); } catch {}
}
function isSubRun(n) {
if (!n || n.isConnected === false || String(n.tagName || '').toLowerCase() === 'svg') return false;
if (ga(n, 'data-testid') === 'conversation-pill-icon-subagent' || n.matches?.(`${BG_EXCL},[data-testid="running-row"]`) || clOf(n, BG_EXCL)) return false;
if (ga(n, 'data-ag-sub-running') === '1' || ga(n, 'aria-busy') === 'true' || ga(n, 'data-running') === 'true' || ga(n, 'data-state') === 'running') return true;
if (Array.from(qa(n, '.ag-br-status-slot[data-state="thinking"],.ag-br-status-slot[data-state="tool"],[data-ag-br-status="thinking"],[data-ag-br-status="tool"]')).some((el) => !clOf(el, BG_EXCL))) return true;
if (mods.swarmGlyphs?.hasLiveNativeSpinner && (!n.matches?.('[data-testid="subagent-tab-content"]') || !qs(n, BG_EXCL))) return mods.swarmGlyphs.hasLiveNativeSpinner(n);
if (typeof n.querySelector === 'function' && !qs(n, FB_SPIN)) return false;
return Array.from(qa(n, FB_SPIN)).some((sp) => !isDead(sp) && !sp.hidden && !clOf(sp, `[${OW}="1"],${BG_EXCL}`) && (sp.style?.display !== 'none' || sp.matches?.(SH_SEL) || clOf(sp, SH_SEL)));
}
function swarmStats(cEl) {
if (!doc?.querySelectorAll) return { v: false, a: 0, t: 0 };
const ns = qa(doc, '[data-testid="subagent-node"],[data-ag-br-swarm-glyph="1"],[data-side-panel-body] [data-testid="subagent-row"],[data-testid="aux-pane-split"] [data-testid="subagent-row"],[data-testid="subagent-tab-content"]'), seen = new Set();
let a = 0;
for (let i = 0; i < ns.length; i += 1) {
const n = ns[i];
if (!n || seen.has(n) || String(n.tagName || '').toLowerCase() === 'svg') continue;
if (ga(n, 'data-testid') === 'conversation-pill-icon-subagent' || n.matches?.(`${BG_EXCL},[data-testid="running-row"]`) || clOf(n, BG_EXCL)) continue;
seen.add(n);
if (isSubRun(n)) a += 1;
}
const sc = cEl || qs(doc, CV_SEL), idle = qs(sc, '[data-testid="idle-status-text"]');
const m = idle ? String(idle.textContent || '').match(/(\d+)\s+subagents?\s+running|(\d+)\s*\u4e2a\u5b50(?:\u4ee3\u7406|\u667a\u80fd\u4f53)/i) : null;
const fa = m ? Number(m[1] || m[2]) || 0 : 0;
if (fa > a) a = fa;
let rdxA = 0, rdxT = 0, hasRdx = false;
try {
  const rdx = mods.userProfile?.getSwarmLiveStats?.(doc);
  if (rdx && typeof rdx === 'object') {
    hasRdx = Boolean(rdx.hasStore);
    rdxA = Number(rdx.activeCount) || (rdx.hasRunning ? 1 : 0);
    rdxT = Math.max(Number(rdx.totalCount) || 0, rdxA);
  }
} catch {}
let fbCnt = 0;
if (!hasRdx) {
  try {
    const fb = root.__agPrismHostEnhancer?.getActiveFiberSubagents?.(doc) || root.__agPrismHostEnhancer?._activeFiberSubagents;
    if (fb && typeof fb.activeCount === 'number' && fb.activeCount > 0) fbCnt = fb.activeCount;
  } catch {}
}
if (fbCnt > a) a = fbCnt;
if (rdxA > a) a = rdxA;
const hasTrig = Boolean(qs(sc, 'button[aria-label*="Swarm" i], a[href*="swarm"], button[title="Swarm"]') || qs(doc, 'button[title="Swarm"]'));
const t = Math.max(seen.size, fbCnt, rdxT);
return { v: t > 0 || a > 0 || hasTrig, a, t };
}
function syncTopbarSwarmPill(hEl, cEl) {
if (dead || !doc?.querySelector) return;
const h = hEl === undefined ? qs(doc, '.agy-home') : hEl;
const c = cEl === undefined ? (h ? null : qs(doc, CV_SEL)) : cEl;
const tb = !h && c ? qs(doc, '[data-testid="pane-titlebar-toolbar"]') : null;
const st = tb ? swarmStats(c) : { v: false, a: 0, t: 0 };
if (!tb || !st.v) { if (sPill?.parentNode) sPill.remove(); return; }
if (!sPill) {
sLbl = mk(doc, 'span', 'ag-br-swarm-label');
const b = ap(mk(doc, 'button', 'ag-br-swarm-pill is-boot', { type: 'button', [OW]: '1', 'data-testid': 'borealis-topbar-swarm-pill', 'aria-label': 'Swarm live status', title: 'Swarm live status' }),
mk(doc, 'span', 'ag-br-swarm-dot', { 'aria-hidden': 'true' }), sLbl, ap(mk(doc, 'span', 'ag-br-swarm-wave-wrap', { 'aria-hidden': 'true' }), waveSvg(doc)));
try { b.style.webkitAppRegion = 'no-drag'; b.style.appRegion = 'no-drag'; } catch {}
b.addEventListener('click', (ev) => {
ev.preventDefault(); ev.stopPropagation();
const ds = qs(doc, `${CV_SEL} button[aria-label*="Swarm" i], ${CV_SEL} a[href*="swarm"], button[title="Swarm"]`);
if (ds) { ds.click(); return; }
const foc = () => {
if (dead) return false;
const tg = qs(doc, '[data-testid="overview-panel"] [data-testid="subagent-node"][data-ag-sub-running="1"]')
|| qs(doc, '[data-testid="overview-panel"] [data-testid="subagent-node"]') || qs(doc, '[data-testid="subagent-node"], [data-testid="subagent-row"]');
tg?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }); return Boolean(tg);
};
if (qs(doc, '[data-testid="overview-panel"]') && foc()) return;
const ax = qs(doc, '[data-testid="toggle-aux-sidebar"]');
if (ax) { ax.click(); const tid = setTimeout(() => { tms.delete(tid); foc(); }, 120); tms.add(tid); }
});
sPill = b;
const bt = setTimeout(() => { tms.delete(bt); b.classList?.remove?.('is-boot'); }, 320);
tms.add(bt);
}
const sb = st.a === 0, sv = sb ? 'true' : 'false';
if (ga(sPill, 'data-standby') !== sv) sa1(sPill, 'data-standby', sv);
const cnt = sb ? st.t : st.a, nl = cnt > 0 ? `Swarm \u00b7 ${cnt}` : 'Swarm';
if (sLbl.textContent !== nl) sLbl.textContent = nl;
const row = Array.from(tb.children || []).find((ch) => ch && ch.nodeType === 1 && ch.tagName === 'DIV' && ch.classList?.contains?.('flex') && ch.getAttribute?.('role') !== 'button' && !ch.matches?.('[data-testid="app-update-button"],[data-testid="manual-update-button"]') && ch !== sPill) || tb;
const isUpdEl = (n) => {
  if (!n?.getAttribute) return false;
  const tid = String(ga(n, 'data-testid') || '').toLowerCase(), al = String(ga(n, 'aria-label') || '').toLowerCase();
  return tid === 'app-update-button' || tid === 'manual-update-button' || tid.includes('update') || al.includes('update') || al.includes('restart') || al.includes('\u66f4\u65b0') || al.includes('\u91cd\u542f');
};
const rowCh = Array.from(row.children || []);
let updIdx = -1;
for (let i = 0; i < rowCh.length; i += 1) {
  const ch = rowCh[i];
  if (!ch || ch === sPill) continue;
  if (isUpdEl(ch)) { updIdx = i; continue; }
  const sub = qa(ch, '[data-testid],[aria-label]');
  for (let j = 0; j < sub.length; j += 1) if (isUpdEl(sub[j])) { updIdx = i; break; }
}
const lastUpd = updIdx >= 0 ? rowCh[updIdx] : null;
let anchor = updIdx >= 0 ? (rowCh[updIdx + 1] || null) : (row.firstElementChild || row.firstChild || null);
if (anchor === sPill) anchor = rowCh[rowCh.indexOf(sPill) + 1] || null;
const sIdx = rowCh.indexOf(sPill);
const needsMove = sPill.parentNode !== row || (lastUpd ? sIdx !== updIdx + 1 : sIdx !== 0);
if (needsMove) {
  if (anchor && typeof row.insertBefore === 'function') row.insertBefore(sPill, anchor);
  else if (sPill.parentNode !== row) ap(row, sPill);
}
}
mods.syncTopbarSwarmPill = syncTopbarSwarmPill;
function isHomeVis(h) {
  return mods.homeTheater?.isHomeVis?.(h)
    ?? Boolean(h && !h.hidden && ga(h, 'aria-hidden') !== 'true' && h.style?.display !== 'none');
}
function activeView(hEl, cEl, early) {
if (!doc?.querySelector) return { k: '', el: null, vp: null, h: false };
const hRaw = hEl === undefined ? qs(doc, '.agy-home') : hEl;
const h = isHomeVis(hRaw) ? hRaw : null;
if (h) return { k: 'home', el: h, vp: null, h: true };
const c = cEl === undefined ? qs(doc, CV_SEL) : cEl;
if (!c) return { k: '', el: null, vp: null, h: false };
const cid = ga(c, 'data-cascade-id') || ga(clOf(c, '[data-cascade-id]'), 'data-cascade-id')
|| (!early && ga(qs(doc, '[data-testid="conversation-row-sidebar"][data-selected="true"]'), 'data-cascade-id')) || '';
return { k: `conv:${cid || 'active'}`, cid, el: clOf(c, 'div.agy-sheet[data-sheet-inset]') || c, cv: c, vp: qs(c, '[data-testid="autoscroll-viewport"]'), h: false };
}
const cancelTrRaf = () => {
  trGen += 1;
  if (trRaf) { root.cancelAnimationFrame?.(trRaf); trRaf = 0; }
  for (const a of routeAnimations.splice(0)) a.cancel?.();
};
const dblRaf = (fn) => {
  cancelTrRaf();
  const gen = trGen;
  if (typeof root.requestAnimationFrame !== 'function') { fn(); return; }
  trRaf = root.requestAnimationFrame(() => {
    if (dead || gen !== trGen) return;
    trRaf = root.requestAnimationFrame(() => {
      trRaf = 0;
      if (dead || gen !== trGen) return;
      fn();
    });
  });
};
const anim = (el, tf, opt, cnt, op0 = 0.92) => {
  if (isDead(el) || isSusp() || typeof el.animate !== 'function') return;
  try {
    const a = el.animate([{ opacity: op0, transform: tf }, { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }], opt);
    if (a) routeAnimations.push(a);
    if (cnt) tCnt += 1;
  } catch {}
};
const spO = (duration, delay = 0) => ({ duration, ...(delay ? { delay } : {}), easing: SPR, fill: 'backwards' });
function syncTrans(hEl, cEl, early = false) {
if (dead) return;
const v = activeView(hEl, cEl, early), ht = doc?.documentElement;
if (ht) {
const nx = v.h ? 'home' : (v.k ? 'workspace' : '');
if (nx) { if (ga(ht, 'data-ag-br-view') !== nx) sa1(ht, 'data-ag-br-view', nx); }
else if (ht.hasAttribute?.('data-ag-br-view')) ra(ht, 'data-ag-br-view');
}
if (!v.k || !v.el) { if (trRaf) cancelTrRaf(); return; }
if (v.h) root.__agPrismBorealisLastHomeActiveAt = Date.now();
if (!lKey) {
const recentH = !v.h && (Date.now() - (Number(root.__agPrismBorealisLastHomeActiveAt) || 0) < 2200 || Date.now() - (Number(root.__agPrismBorealisLastHomeSendAt) || 0) < 2200);
if (!recentH) { lKey = v.k; lHome = v.h; return v; }
lHome = true;
}
if (v.k === lKey || (early && !v.h && !v.cid && !lHome && lKey.startsWith('conv:'))) return;
const fromH = lHome, prevKey = lKey;
const lastSend = Math.max(lSend, Number(root.__agPrismBorealisLastHomeSendAt) || 0);
const surge = fromH && !v.h ? mods.homeSurge?.getDebugState?.() : null;
const surgeLive = surge?.active && surge.mode === 'send';
const sent = fromH && !v.h && (surgeLive || Date.now() - lastSend < 2200);
// Send choreography also animates the masthead created by the full scan.
if (early && sent) return v;
if (fromH && surge?.mode === 'return') mods.homeSurge.clear?.();
if (early && !v.h && !v.vp) { cancelTrRaf(); return v; }
lKey = v.k; lHome = v.h;
cancelTrRaf();
if (isSusp() || ga(ht, 'data-ag-cs-perf-mode') === 'performance') return v;
const preset = ga(ht, 'data-ag-borealis-preset') || 'terracotta';
if (v.h) {
lMode = 'return-home';
dblRaf(() => {
  if (isDead(v.el) || !isHomeVis(v.el) || isSusp()) return;
  fireBloom();
  try { onRet?.(); } catch {}
  anim(v.el, 'translate3d(0, 10px, 0)', spO(220), true, 0.92);
});
return v;
}
const mRaw = String(ga(ht, 'data-ag-cs-motion') || ga(ht, 'data-ag-borealis-motion') || '').trim().toLowerCase();
const isStd = mRaw === 'standard' || mRaw === 'subtle';
if (sent) {
lMode = 'breakthrough';
if (!surgeLive) {
  try { mods.homeSurge?.triggerSendBreakthrough?.(undefined, undefined, preset, { durationMs: isStd ? 220 : 340 }); } catch {}
}
if (isStd) {
  dblRaf(() => anim(v.el, 'translate3d(0, 10px, 0)', spO(220), true, 0.92));
} else {
  dblRaf(() => {
    anim(v.el, 'translate3d(0, 12px, 0) scale(0.975)', spO(340), true, 0.92);
    anim(qs(v.el, '[data-testid="borealis-session-masthead"]'), 'translate3d(0, 8px, 0)', spO(220, 40), false, 0.92);
  });
}
return v;
}
if (fromH) {
lMode = 'thread-enter';
try { mods.homeSurge?.playNavSlide?.(preset); } catch {}
dblRaf(() => anim(v.el, 'translate3d(14px, 0, 0)', spO(220), true, 0.92));
return v;
}
const prevCid = prevKey.startsWith('conv:') ? prevKey.slice(5) : '';
if (prevCid && prevCid !== 'active' && v.cid) {
  lMode = 'thread-swap';
  dblRaf(() => anim(v.vp || v.el, 'translate3d(0, 6px, 0)', spO(160), true, 0.94));
}
return v;
}
function triggerSendRipple(box) {
if (dead || !box) return;
if (clOf(box, '.agy-home')) lSend = Date.now();
const sc = qs(box, '.surface-composer');
if (!sc) return;
ensureRip();
const had = sc.classList?.contains?.('is-br-send-ripple');
sc.classList.remove('is-br-send-ripple');
const addRip = () => { if (!dead && sc.isConnected !== false) sc.classList.add('is-br-send-ripple'); };
if (had && typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(addRip);
else addRip();
const tid = setTimeout(() => { tms.delete(tid); sc.classList.remove('is-br-send-ripple'); }, 460);
tms.add(tid);
}
const boxOf = (ev) => clOf(ev?.target, BOX_SEL) || null;
const isComposerTextTarget = (t, b) => {
if (!t || !b || clOf(t, OVERLAY_IGN_SEL)) return false;
const ed = t.matches?.(ED_FOCUS_SEL) ? t : clOf(t, ED_FOCUS_SEL);
return Boolean(ed && b.contains?.(ed) && !clOf(ed, OVERLAY_IGN_SEL));
};
const applyBeat = (next) => {
  if (dead || !doc?.querySelectorAll) return;
  aiBeat = next;
  for (const bx of qa(doc, BOX_SEL)) if (ga(bx, 'data-ag-br-ai-beat') !== next) sa1(bx, 'data-ag-br-ai-beat', next);
};
const syncAiBeat = (cEl) => {
  if (dead || !doc?.querySelector) return;
  const sc = cEl || qs(doc, CV_SEL);
  const orb = qs(doc, '.ag-br-orb-slot');
  const orbSt = ga(orb, 'data-orb-state');
  const streaming = Boolean(qs(doc, '[data-testid="input-cancel-button"]') || (sc && qs(sc, '[data-ag-br-thinking-live="1"],[data-streaming="true"]')) || orbSt === 'running' || orbSt === 'settling');
  if (streaming) {
    beatTimer = clrT(beatTimer);
    applyBeat('thinking');
    return;
  }
  if (aiBeat === 'thinking') {
    beatTimer = clrT(beatTimer);
    applyBeat('receding');
    beatTimer = setTimeout(() => {
      tms.delete(beatTimer); beatTimer = 0;
      if (!dead && aiBeat === 'receding') applyBeat('idle');
    }, 280);
    tms.add(beatTimer);
    return;
  }
  if (aiBeat !== 'receding' && aiBeat !== 'typing') applyBeat('idle');
};
const clearMag = () => {
  if (magRaf) { root.cancelAnimationFrame?.(magRaf); magRaf = 0; }
  if (magEl?.style) { magEl.style.removeProperty('--ag-br-mag-x'); magEl.style.removeProperty('--ag-br-mag-y'); }
  magEl = null; magRect = null;
};
const paintMag = () => {
  magRaf = 0;
  if (dead || !magEl || !magRect || isSusp()) return;
  const dx = Math.max(-1, Math.min(1, (magX - (magRect.left + magRect.width * 0.5)) / (magRect.width * 0.5)));
  const dy = Math.max(-1, Math.min(1, (magY - (magRect.top + magRect.height * 0.5)) / (magRect.height * 0.5)));
  magEl.style?.setProperty?.('--ag-br-mag-x', `${(dx * 3.5).toFixed(2)}px`);
  magEl.style?.setProperty?.('--ag-br-mag-y', `${(dy * 3.5).toFixed(2)}px`);
};
const onPe = (ev) => {
  if (dead || isSusp()) return;
  const t = typeof ev?.target?.closest === 'function' ? ev.target : ev?.target?.parentNode;
  const btn = clOf(t, MAG_SEL);
  if (!btn || btn === magEl || btn.matches?.(':focus-visible') || typeof btn.getBoundingClientRect !== 'function') return;
  const r = btn.getBoundingClientRect();
  if (!r || r.width < 12 || r.height < 12) return;
  if (magEl && magEl !== btn) clearMag();
  magEl = btn; magRect = r;
};
const onPm = (ev) => {
  if (dead || isSusp()) { clearMag(); return; }
  const t = typeof ev?.target?.closest === 'function' ? ev.target : ev?.target?.parentNode;
  const btn = clOf(t, MAG_SEL);
  if (!btn || btn.matches?.(':focus-visible')) { if (magEl) clearMag(); return; }
  if (btn !== magEl || !magRect) {
    if (typeof btn.getBoundingClientRect !== 'function') { clearMag(); return; }
    const r = btn.getBoundingClientRect();
    if (!r || r.width < 12 || r.height < 12) { clearMag(); return; }
    if (magEl && magEl !== btn) clearMag();
    magEl = btn; magRect = r;
  }
  magX = ev.clientX; magY = ev.clientY;
  if (typeof root.requestAnimationFrame === 'function') { if (!magRaf) magRaf = root.requestAnimationFrame(paintMag); }
  else paintMag();
};
const pulseCls = (el, cls, ms) => {
  if (!el?.classList) return;
  el.classList.remove(cls);
  el.classList.add(cls);
  const tid = setTimeout(() => { tms.delete(tid); el.classList?.remove?.(cls); }, ms);
  tms.add(tid);
};
const triggerFlexPush = (el) => {
  if (!el || isSusp()) return;
  const grp = clOf(el, FLEX_GRP);
  if (!grp) return;
  let item = el;
  while (item && item.parentElement && item.parentElement !== grp) item = item.parentElement;
  if (!item) return;
  const prev = item.previousElementSibling, next = item.nextElementSibling;
  sa1(item, 'data-flex', 'wide');
  if (prev) { sa1(prev, 'data-push', 'left'); sa1(prev, 'data-flex', 'narrow'); }
  if (next) { sa1(next, 'data-push', 'right'); sa1(next, 'data-flex', 'narrow'); }
  const tid = setTimeout(() => {
    tms.delete(tid);
    ra(item, 'data-flex');
    if (prev) { ra(prev, 'data-push'); ra(prev, 'data-flex'); }
    if (next) { ra(next, 'data-push'); ra(next, 'data-flex'); }
  }, 260);
  tms.add(tid);
};
const onInp = (ev) => {
  const b = boxOf(ev);
  if (!b || !isComposerTextTarget(ev.target, b) || aiBeat === 'thinking') return;
  typeTimer = clrT(typeTimer);
  applyBeat('typing');
  typeTimer = setTimeout(() => {
    tms.delete(typeTimer); typeTimer = 0;
    if (!dead && aiBeat === 'typing' && !qs(doc, `${BOX_SEL}[data-ag-borealis-focused="1"]`)) applyBeat('idle');
  }, 1600);
  tms.add(typeTimer);
};
const onFi = (ev) => {
const b = boxOf(ev);
if (!b) return;
if (isComposerTextTarget(ev.target, b)) {
  clearMag();
  const tgt = ev.target;
  const commit = () => {
    if (dead || isDead(b)) return;
    const ae = doc?.activeElement;
    if (ae && ae !== tgt && !isComposerTextTarget(ae, b)) { ra(b, 'data-ag-borealis-focused'); return; }
    sa1(b, 'data-ag-borealis-focused', '1');
  };
  if (typeof root.queueMicrotask === 'function' && doc?.activeElement) root.queueMicrotask(commit);
  else commit();
}
else if (clOf(ev?.target, OVERLAY_IGN_SEL)) ra(b, 'data-ag-borealis-focused');
};
const onFo = (ev) => {
const b = boxOf(ev);
if (b && !isComposerTextTarget(ev.relatedTarget, b)) {
  ra(b, 'data-ag-borealis-focused');
  if (aiBeat === 'typing') applyBeat('idle');
}
};
const hasFiles = (ev) => {
const ts = ev?.dataTransfer?.types;
if (!ts) return false;
if (typeof ts.includes === 'function') return ts.includes('Files');
for (let i = 0; i < ts.length; i += 1) if (ts[i] === 'Files') return true;
return false;
};
const clrDrag = () => { dDep = 0; for (const n of qa(doc, '[data-ag-br-drag-over]')) ra(n, 'data-ag-br-drag-over'); };
const onDe = (ev) => { if (!hasFiles(ev)) return; const b = boxOf(ev); if (b) { ensureRip(); dDep += 1; sa1(b, 'data-ag-br-drag-over', '1'); } };
const onDo = (ev) => { if (!hasFiles(ev)) return; const b = boxOf(ev); if (b && ga(b, 'data-ag-br-drag-over') !== '1') { ensureRip(); sa1(b, 'data-ag-br-drag-over', '1'); } };
const onDl = (ev) => { if (!dDep) return; const b = boxOf(ev); if (!b) return; dDep = Math.max(0, dDep - 1); if (!dDep) ra(b, 'data-ag-br-drag-over'); };
const onHs = (ev) => { if (dead) return; lSend = Math.max(lSend, Number(ev?.detail?.at) || Date.now()); if (ev?.detail?.box) triggerSendRipple(ev.detail.box); };
const onNav = (ev) => {
if (dead) return;
const t = typeof ev?.target?.closest === 'function' ? ev.target : ev?.target?.parentNode;
const ec = clOf(t, GHOST_SEL);
if (ec) snapCard(ec);
const apBtn = clOf(t, 'button[data-diff-action="accept"],button[data-diff-action="reject"],button[aria-label*="Accept" i],button[aria-label*="Allow" i],button[aria-label*="Reject" i],button[aria-label*="Deny" i]');
if (apBtn) {
  const card = clOf(apBtn, '[data-testid="changed-files-card"],[data-testid="interaction-takeover-card"],[data-testid="inline-permission-card"],[data-testid="computer-permissions-card"]');
  if (card) {
    pulseCls(card, 'ag-br-approval-stamped', 420);
    const isAcc = apBtn.matches?.('[data-diff-action="accept"],[aria-label*="Accept" i],[aria-label*="Allow" i]');
    if (isAcc) {
      root.__agBrAudio?.play?.('complete');
      const tid = setTimeout(() => { tms.delete(tid); card?.classList?.add?.('ag-br-approval-collapsed'); }, 220);
      tms.add(tid);
    }
  }
}
const permBtn = clOf(t, '[data-testid="permissions-selector-trigger"],[data-testid^="permissions-preset-option-"]');
if (permBtn) pulseCls(permBtn, 'ag-br-perm-pop', 280);
const regenBtn = clOf(t, '[data-testid*="regenerate" i],[aria-label*="Regenerate" i],[aria-label*="\u91cd\u8bd5"],[aria-label*="\u91cd\u65b0\u751f\u6210"]');
if (regenBtn) pulseCls(regenBtn, 'ag-br-regen-spin', 420);
const chipRm = clOf(t, '[data-testid="attached-context-pill"] button,[data-testid="input-attachment"] button,[data-ag-attachment-chip="1"] button');
if (chipRm) {
  const ch = clOf(chipRm, '[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-ag-attachment-chip="1"]');
  if (ch) { ch.classList?.add?.('ag-br-chip-exiting'); snapCard(ch, 'chip'); }
}
const fxBtn = clOf(t, `${FLEX_GRP} button, ${FLEX_GRP} a`);
if (fxBtn) triggerFlexPush(fxBtn);
};
const onPd = (ev) => {
if (dead) return;
clearMag();
const t = typeof ev?.target?.closest === 'function' ? ev.target : ev?.target?.parentNode;
const ec = clOf(t, GHOST_SEL);
if (ec) snapCard(ec);
};
const attachPortal = (n) => {
  if (!portalObs || !n || n.nodeType !== 1 || ga(n, OW) === '1') return;
  const targets = n.matches?.(POP_SEL) ? [n] : Array.from(qa(n, POP_SEL));
  for (const p of targets) {
    if (obsPortals.has(p)) continue;
    obsPortals.add(p);
    try { portalObs.observe(p, { childList: true, subtree: false }); } catch {}
    for (const ch of Array.from(p.children || [])) if (ch.matches?.(GHOST_SEL)) snapCard(ch);
  }
  if (n.matches?.(GHOST_SEL)) snapCard(n);
};
const handleGhostRems = (ns) => {
  if (!trackedCards.size || !ns?.length || isSusp()) return;
  for (const n of ns) {
    if (!n || n.nodeType !== 1 || ga(n, OW) === '1' || n.classList?.contains?.('ag-br-ghost-exit')) continue;
    if (rcMap.has(n)) spawnExitGhost(n);
    else if (typeof n.querySelectorAll === 'function') for (const x of qa(n, GHOST_SEL)) if (rcMap.has(x)) spawnExitGhost(x);
  }
};
const evs = [['focusin', onFi], ['focusout', onFo], ['input', onInp], ['pointerenter', onPe], ['pointermove', onPm], ['pointerleave', clearMag], ['dragenter', onDe], ['dragover', onDo], ['dragleave', onDl], ['drop', clrDrag], ['dragend', clrDrag], ['pointerdown', onPd], ['click', onNav]];
const bind = (add) => {
const fn = add ? 'addEventListener' : 'removeEventListener';
for (const [e, h] of evs) doc?.[fn]?.(e, h, (e === 'pointermove' || e === 'pointerenter') ? { passive: true, capture: true } : true);
root[fn]?.('dragend', clrDrag, true); root[fn]?.('blur', clrDrag); root[fn]?.('blur', clearMag); root[fn]?.('ag-borealis-home-send', onHs);
if (add && !bodyObs && doc?.body && typeof root.MutationObserver === 'function') {
portalObs = new root.MutationObserver((muts) => {
  if (dead) return;
  for (const mt of muts) {
    if (mt.addedNodes?.length) for (const n of mt.addedNodes) if (n?.nodeType === 1 && n.matches?.(GHOST_SEL)) snapCard(n);
    if (mt.removedNodes?.length) handleGhostRems(mt.removedNodes);
  }
});
bodyObs = new root.MutationObserver((muts) => {
  if (dead) return;
  for (const mt of muts) {
    if (mt.addedNodes?.length) for (const n of mt.addedNodes) attachPortal(n);
    if (mt.removedNodes?.length) handleGhostRems(mt.removedNodes);
  }
});
try { bodyObs.observe(doc.body, { childList: true, subtree: false }); } catch {}
for (const p of qa(doc.body, POP_SEL)) attachPortal(p);
} else if (!add) {
  try { bodyObs?.disconnect?.(); } catch {} bodyObs = null;
  try { portalObs?.disconnect?.(); } catch {} portalObs = null;
}
};
bind(true);
return {
syncRoute() { return syncTrans(undefined, undefined, true); },
sync() {
const raw = qs(doc, '.agy-home'), h = isHomeVis(raw) ? raw : null, c = h ? null : qs(doc, CV_SEL);
ensureRip(); scanExitCards(); syncTopbarSwarmPill(h, c); syncAiBeat(c); syncTrans(h, c);
},
triggerSendRipple, showToast: showBorealisToast,
getDebugState: () => ({ lastViewKey: lKey, lastTransitionMode: lMode, transitionCount: tCnt, swarmPillMounted: Boolean(sPill && sPill.isConnected), exitGhostCount: exitCnt, aiBeat }),
destroy() {
dead = true; cancelTrRaf(); bind(false); clearMag();
cardObserver?.disconnect(); cardObserver = null;
for (const tid of tms) clearTimeout(tid);
tms.clear();
for (const g of activeGhosts) rm(g);
activeGhosts.clear(); trackedCards.clear();
rm(aVeil); rm(toast); rm(sPill);
aVeil = toast = sPill = sLbl = null;
if (mods.showBorealisToast === showBorealisToast) delete mods.showBorealisToast;
if (mods.syncTopbarSwarmPill === syncTopbarSwarmPill) delete mods.syncTopbarSwarmPill;
for (const n of qa(doc, '.ag-br-drop-overlay')) rm(n);
ra(doc?.documentElement, 'data-ag-br-view');
for (const n of qa(doc, '[data-ag-borealis-focused]')) ra(n, 'data-ag-borealis-focused');
for (const n of qa(doc, '[data-ag-br-drag-over]')) ra(n, 'data-ag-br-drag-over');
for (const n of qa(doc, '[data-ag-br-ai-beat]')) ra(n, 'data-ag-br-ai-beat');
for (const n of qa(doc, '[data-flex],[data-push]')) { ra(n, 'data-flex'); ra(n, 'data-push'); }
for (const n of qa(doc, '.surface-composer')) n.classList?.remove?.('is-br-send-ripple', 'is-fluid-send');
},
};
}
mods.createWorkspaceFxController = createWorkspaceFxController;
})(typeof window !== 'undefined' ? window : globalThis);
