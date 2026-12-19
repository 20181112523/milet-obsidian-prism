(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg', OW = 'data-ag-prism-theme-pack-owned', HIA = 'data-ag-br-orig-icon-hidden';
const KSA = 'data-ag-br-kit-svg', TCA = 'data-ag-br-tool-capsule', MFA = 'data-ag-br-msg-footer', TLA = 'data-ag-br-thinking-live';
const WFC = '[data-testid="worked-for-collapsible"]', TGC = '[data-testid="tool-group-collapsible"]', TCT = '[data-testid="thinking-collapsible-trigger"]';
const SP_S = '[data-testid="status-loading-spinner"],[data-testid="status-task-running"],[data-testid="task-running-spinner"]';
const SCALLOP_8 = 'M12 1.8C13.6 1.8 14.5 3.3 15.4 3.7 16.4 4.1 18.1 3.7 19.3 4.8 20.4 5.9 19.9 7.6 20.3 8.6 20.7 9.6 22.3 10.4 22.3 12 22.3 13.6 20.7 14.5 20.3 15.4 19.9 16.4 20.4 18.1 19.3 19.3 18.1 20.4 16.4 19.9 15.4 20.3 14.5 20.7 13.6 22.3 12 22.3 10.4 22.3 9.6 20.7 8.6 20.3 7.6 19.9 5.9 20.4 4.8 19.3 3.7 18.1 4.1 16.4 3.7 15.4 3.3 14.5 1.8 13.6 1.8 12 1.8 10.4 3.3 9.6 3.7 8.6 4.1 7.6 3.7 5.9 4.8 4.8 5.9 3.7 7.6 4.1 8.6 3.7 9.6 3.3 10.4 1.8 12 1.8Z';
const TN_S = '[data-testid="assistant-message"],[data-testid="turn-container"]', DC_S = '[data-testid="changed-files-card"]';
const AP_CARD_S = `${DC_S},[data-testid="interaction-takeover-card"],[data-testid="inline-permission-card"],[data-testid="computer-permissions-card"]`;
const AP_BTN_S = 'button[data-diff-action="accept"],button[data-diff-action="reject"],button[aria-label*="Accept" i],button[aria-label*="Allow" i],button[aria-label*="Reject" i],button[aria-label*="Deny" i]';
const ga = (e, k) => e?.getAttribute?.(k), cl = (e, s) => e?.closest?.(s), ow = (e) => cl(e, `[${OW}="1"]`);
const sa = (e, k, v) => { if (v == null) { if (e?.hasAttribute?.(k)) e.removeAttribute(k); } else if (ga(e, k) !== v) e.setAttribute(k, v); };
const qs = (r, s) => r?.querySelector?.(s) || null, qa = (r, s) => Array.from(r?.querySelectorAll?.(s) || []);
const rm = (n) => { try { n?.remove?.(); } catch {} }, ra = (n, k) => { try { n?.removeAttribute?.(k); } catch {} };
const isBusy = (r) => ga(r, 'aria-busy') === 'true' || ga(r, 'data-running') === 'true';
const pre = (p, c) => { if (p.firstChild) p.insertBefore(c, p.firstChild); else p.appendChild(c); };
const top1 = (p, c) => { if (c && c.parentNode === p && p.firstChild !== c) p.insertBefore(c, p.firstChild); };
const ap = (p, ...cs) => { for (const c of cs) if (c) p.appendChild(c); return p; };
const clr = (p) => { while (p.firstChild) p.firstChild.remove(); };
const kl = (e) => (e?.children ? e.children.length : (e?.childNodes ? e.childNodes.length : 0));
const mk = (d, t, c, a, x) => { const e = d.createElement(t); if (c) e.className = c; if (a) for (const k in a) e.setAttribute(k, String(a[k])); if (x != null) e.textContent = x; return e; };
const sn = (d, t, a) => { const e = d.createElementNS(SVG_NS, t); for (const k in a) e.setAttribute(k, String(a[k])); return e; };
let flCache = '';
function flowerD() {
const ke = root.__agPrismBorealisKitEngine;
if (ke && typeof ke.getStaticShapePathD === 'function') try { const d = ke.getStaticShapePathD('Flower', 100); if (d) return d; } catch {}
if (flCache) return flCache;
let d = '';
for (let i = 0; i < 8; i += 1) {
const a0 = (i - 0.5) * Math.PI / 4, a1 = i * Math.PI / 4, a2 = (i + 0.5) * Math.PI / 4;
const p = (r, a) => `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
d += (i ? '' : `M${p(27, a0)}`) + `Q${p(46, a1)} ${p(27, a2)}`;
}
return (flCache = `${d}Z`);
}
function flowerSvg(d) {
const s = sn(d, 'svg', { class: 'v4-done-flower-svg', viewBox: '0 0 100 100', width: 16, height: 16, fill: 'none', 'data-done-flower': '8', 'aria-hidden': 'true' });
return ap(s, sn(d, 'path', { class: 'v4-done-flower-petal', d: flowerD(), fill: 'currentColor', 'fill-opacity': 0.14, stroke: 'currentColor', 'stroke-width': 7.2, 'stroke-linejoin': 'round' }), sn(d, 'circle', { class: 'v4-done-flower-core', cx: 50, cy: 50, r: 10.5, fill: 'currentColor', opacity: 0.56 }));
}
const TOOL_SPECS = {
'terminal-run': [['p','ti-b','M12.2 6.8Q12.2 5.4 13.5 6.1L20.6 10.6Q22 11.5 20.6 12.4L13.5 16.9Q12.2 17.6 12.2 16.2Z'],['r','ti-a',2.6,4.2,14.2,15.6,4.6],['c','ti-c',14.6,12,2.2],['p','ti-cut','M6.5 9.6L9.3 12 6.5 14.4']],
'web-research': [['p','ti-b','M16.5 2.4C17.4 6.1 18.6 7.3 22.2 8.2 18.6 9.1 17.4 10.3 16.5 14 15.6 10.3 14.4 9.1 10.8 8.2 14.4 7.3 15.6 6.1 16.5 2.4Z'],['c','ti-a',10.6,13.4,7.1],['c','ti-c',13.6,10.2,2.1]],
'code-edit': [['r','ti-b',9.6,6.4,11.2,14.4,3.2,'rotate(6 15.2 13.6)'],['r','ti-a',3.2,3.2,12,15.4,3.4,'rotate(-5 9.2 10.9)'],['c','ti-c',12.8,12.6,2.1],['p','ti-cut','M6.4 9.7H11.4M6.4 13.1H9.7']],
'approval-confirmed': [['r','ti-b',13.4,13.2,8.2,8.2,3.6],['p','ti-a','M11.2 2.8C13.9 2.8 16.1 3.6 17.4 4.3 18 4.6 18.3 5.1 18.3 5.8V11.2C18.3 16.1 14.9 19.2 12.1 20.8 11.5 21.1 10.9 21.1 10.3 20.8 7.5 19.2 4.1 16.1 4.1 11.2V5.8C4.1 5.1 4.4 4.6 5 4.3 6.3 3.6 8.5 2.8 11.2 2.8Z'],['p','ti-cut','M8.1 11.7L10.3 13.9 14.4 9.4']],
generic: [['r','ti-b',9.2,7.6,11.6,12.4,3.4],['r','ti-a',3.2,4,13,13.2,3.8],['p','ti-cut','M6.6 9.3H12.4M6.6 12.5H10.2']],
};
const CC = 'currentColor', SW = 'stroke-width', SL = 'stroke-linecap';
const TODO_SHAPES = {
done: [['p', SCALLOP_8, { fill: CC }], ['p', 'M8.1 12.2L10.8 14.9 16.1 9.4', { stroke: '#fff', [SW]: 2.35, [SL]: 'round', 'stroke-linejoin': 'round' }]],
failed: [['r', 2, 2, 20, 20, 7.2, { fill: CC }], ['p', 'M12 7.2V13', { stroke: '#fff', [SW]: 2.2, [SL]: 'round' }], ['c', 12, 16.2, 1.25, { fill: '#fff' }]],
in_progress: [['c', 12, 12, 8.4, { stroke: CC, [SW]: 1.85, opacity: 0.2 }], ['p', 'M12 3.6A8.4 8.4 0 0 1 20.4 12', { stroke: CC, [SW]: 2.2, [SL]: 'round' }], ['p', 'M12 9.2C12.4 10.9 13.1 11.6 14.8 12 13.1 12.4 12.4 13.1 12 14.8 11.6 13.1 10.9 12.4 9.2 12 10.9 11.6 11.6 10.9 12 9.2Z', { fill: CC, opacity: 0.85 }]],
pending: [['r', 2.9, 2.9, 18.2, 18.2, 6, { stroke: CC, [SW]: 1.85, fill: CC, 'fill-opacity': 0.06, opacity: 0.95 }]],
skipped: [['r', 2.9, 2.9, 18.2, 18.2, 6, { stroke: CC, [SW]: 1.85, opacity: 0.58, 'stroke-dasharray': '4.2 3.5' }]],
};
function toolSvg(d, kind) {
const s = sn(d, 'svg', { class: 'v4-tool-icon-svg', viewBox: '0 0 24 24', width: 16, height: 16, fill: 'none', 'data-sculpt': 'dual', 'aria-hidden': 'true' });
for (const it of TOOL_SPECS[kind] || TOOL_SPECS.generic) {
const [t, c] = it;
ap(s, t === 'p' ? sn(d, 'path', { class: c, d: it[2] }) : t === 'c' ? sn(d, 'circle', { class: c, cx: it[2], cy: it[3], r: it[4] }) : sn(d, 'rect', { class: c, x: it[2], y: it[3], width: it[4], height: it[5], rx: it[6], ...(it[7] ? { transform: it[7] } : {}) }));
}
return s;
}
const CV_SEL = '[data-testid="conversation-view"], [data-testid="subagent-tab-conversation"]';
const TH_IN = `${WFC}, ${TCT}`;
const TL_IN = [
  '[data-testid="tool-call-row"]', TGC, '[data-testid="running-row"]', '[data-testid="background-task-row"]',
  `${TGC} + div > div[aria-expanded]`, `${TGC} + div button[aria-expanded]:not([data-testid])`, `${WFC} + div button[aria-expanded]:not([data-testid])`,
].join(', ');
const RP_IN = '[data-testid="planner-response-text"], [data-testid="agent-response"]';
const TB_IN = '[data-testid="cascade-system-message-toolbar"]';
const IM_IN = '.inline-pill img, button[title="Swarm"] img';
const NS_SEL = `${SP_S},.ag-cs-thinking-spark`;
const FB_SPIN = `${SP_S},.animate-spin`;
const SH_SEL = '[data-ag-br-status-replaced="1"],[data-ag-br-swarm-hidden-native="1"],[data-ag-br-orig-icon-hidden="1"]';
const STR_SEL = '[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-ag-cs-thought-streaming="1"], [data-op-thought-state="streaming"]';
const DONE_RE = /^(?:worked|thought)\s+for\s+\d|^(?:\u5df2\u601d\u8003|\u5df2\u5de5\u4f5c|\u5df2\u63a2\u7d22|\u5df2\u68c0\u67e5|\u5df2\u8bfb\u53d6)\s*\d*/i;
const LIVE_RE = /\b(?:thinking|working|exploring|searching|analyzing|planning|running)\b|\u6b63\u5728\u601d\u8003|\u601d\u8003\u4e2d|\u6b63\u5728\u63a2\u7d22|\u8fd0\u884c\u4e2d/i;
const CHEV_RE = /chevron|caret|arrow-down|arrow-right/i;
const SUB_RE = /\b\d+\s+subagents?\s+running\b|\d+\s*\u4e2a\u5b50(?:\u4ee3\u7406|\u667a\u80fd\u4f53)|\u6b63\u5728\u7b49\u5f85|\bwaiting\s+for\b/i;
function qCvs(cvs, sel) {
const out = [], seen = new Set();
for (let i = 0; i < cvs.length; i += 1) {
const ls = cvs[i]?.querySelectorAll?.(sel);
if (ls) for (let j = 0; j < ls.length; j += 1) if (ls[j] && !seen.has(ls[j])) { seen.add(ls[j]); out.push(ls[j]); }
}
return out;
}
function tagKit(n) {
if (!n) return;
if (String(n.tagName || '').toLowerCase() === 'svg') sa(n, KSA, '1');
for (const s of qa(n, 'svg')) sa(s, KSA, '1');
}
function isChev(svg, c) {
if (!svg) return false;
if (CHEV_RE.test(String(ga(svg, 'class') || ''))) return true;
if (c && c.firstChild && String(c.textContent || '').trim().length > 0) {
const ks = c.children || [];
for (let k = ks.length - 1; k >= 0; k -= 1) {
if (ga(ks[k], OW) !== '1') { if (svg === ks[k]) return true; break; }
}
}
const ps = svg.querySelectorAll?.('path, polyline');
if (ps && ps.length === 1) {
const d = String(ga(ps[0], 'd') || ga(ps[0], 'points') || '');
if (/[mM]\s*[0-9.\s,-]+(?:[lL]|(?:\s+[0-9.-]+){3,})/.test(d) && d.length < 36 && /6\s*9|9\s*18|6\s*15|15\s*18|8\s*6/.test(d)) return true;
}
return false;
}
function toolKind(r) {
const raw = [ga(r, 'data-tool-name'), ga(r, 'data-tool-kind'), ga(r, 'data-testid'), ga(r, 'aria-label'), String(r.textContent || '').slice(0, 140)].filter(Boolean).join(' ').toLowerCase();
if (/terminal|command|shell|bash|powershell|cmd|exec|background-task|\brun\b|npm |git |运行命令|终端/.test(raw)) return 'terminal-run';
if (/search|web|browser|fetch|url|grep|find|read_file|list_dir|view_file|explor|inspect|搜索|探索|检查|读取|查看|扫描/.test(raw)) return 'web-research';
if (/edit_file|write_file|patch|diff|replace|modify|编辑|修改|写入|代码|补丁/.test(raw)) return 'code-edit';
if (/approv|confirm|accept|verified|passed|已确认|通过/.test(raw)) return 'approval-confirmed';
return 'generic';
}
function hasProseAfter(el) {
for (let d = 0, cur = el; d < 4 && cur; d += 1, cur = cur.parentElement) {
for (let s = cur.nextElementSibling; s; s = s.nextElementSibling) {
if (s.matches?.(RP_IN) || qs(s, RP_IN)) return true;
}
}
return false;
}
function hasInnerTrig(w) {
if (!w || ga(w, 'aria-expanded') === 'false') return false;
if (qs(w, TCT)) return true;
const s = w.nextElementSibling;
return Boolean(s && !s.hidden && s.style?.display !== 'none' && qs(s, TCT));
}
function inCollapsedWorked(el) {
for (let d = 0, cur = el?.parentElement; d < 4 && cur; d += 1, cur = cur.parentElement) {
if (cur.hidden || cur.style?.display === 'none') return true;
const p = cur.previousElementSibling;
if (p && ga(p, 'data-testid') === 'worked-for-collapsible' && ga(p, 'aria-expanded') === 'false') return true;
}
return false;
}
function isThinkLive(el, idx, tot, str) {
if (ga(el, 'data-op-thought-state') === 'streaming' || ga(el, 'data-ag-cs-spark-streaming') === '1'
|| ga(el, 'data-ag-cs-thought-streaming') === '1' || ga(el, 'data-streaming') === 'true') return true;
const t = String(el.textContent || '').replace(/\s+/g, ' ').trim();
const dn = DONE_RE.test(t), lv = LIVE_RE.test(t);
if (!str || idx !== tot - 1) return false;
return lv && !dn ? true : (dn ? false : !hasProseAfter(el));
}
function createConversationFxController(doc, opts = {}) {
const isSuspFn = typeof opts.isSuspended === 'function' ? opts.isSuspended : () => false;
let dead = false, pol = 'dark', susp = false, rafId = 0, lastMs = 0, tdId = 1, todoEng = null;
const ths = new Map(), tls = new Map(), bgs = new Map(), tds = new Map();
const sLs = new Set(), hSv = new Set(), mFt = new Set(), tms = new Set(), seals = new Set(), cpBtns = new Map();
const rfM = new WeakMap(), tbK = new WeakMap(), eIm = new WeakSet(), sealMap = new WeakMap();
let tObs = null, tRoot = null, tTmr = 0, pSig = '';
const hmStr = () => { const n = new Date(); return `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`; };
const onCvClick = (ev) => {
if (dead) return;
const t = typeof ev?.target?.closest === 'function' ? ev.target : ev?.target?.parentNode;
if (!t || !cl(t, CV_SEL)) return;
const cp = cl(t, 'pre button,[data-ag-br-msg-footer="1"] button');
if (cp && !ow(cp) && /\bcopy\b|\u590d\u5236/i.test(`${ga(cp, 'aria-label') || ''} ${ga(cp, 'title') || ''} ${ga(cp, 'data-testid') || ''} ${String(cp.textContent || '').slice(0, 32)}`)) {
const pt = cpBtns.get(cp);
if (pt) { root.clearTimeout?.(pt); tms.delete(pt); }
sa(cp, 'data-copied', 'true'); cp.classList?.add?.('ag-br-copied'); root.__agBrAudio?.play?.('tap');
const tid = root.setTimeout?.(() => { tms.delete(tid); cpBtns.delete(cp); ra(cp, 'data-copied'); cp.classList?.remove?.('ag-br-copied'); }, 1400);
if (tid) { tms.add(tid); cpBtns.set(cp, tid); }
}
const apB = cl(t, AP_BTN_S), card = apB && cl(apB, AP_CARD_S);
if (card?.parentNode) {
const ps = sealMap.get(card); if (ps) { rm(ps); seals.delete(ps); }
const ok = apB.matches?.('[data-diff-action="accept"],[aria-label*="Accept" i],[aria-label*="Allow" i]'), df = ga(card, 'data-testid') === 'changed-files-card';
const msg = ok ? (df ? '\u5df2\u786e\u8ba4\u6587\u4ef6\u53d8\u66f4' : '\u5df2\u6279\u51c6\u6267\u884c') : (df ? '\u5df2\u62d2\u7edd\u6587\u4ef6\u53d8\u66f4' : '\u5df2\u62d2\u7edd\u6267\u884c');
const ic = toolSvg(doc, 'approval-confirmed'); tagKit(ic);
const seal = ap(mk(doc, 'div', 'ag-br-diff-seal', { [OW]: '1', 'data-testid': 'borealis-approval-seal', 'data-tone': ok ? 'accept' : 'reject', role: 'status' }),
ap(mk(doc, 'span', 'ag-br-diff-seal-left'), ic, mk(doc, 'span', 'ag-br-diff-seal-text', null, msg)), mk(doc, 'span', 'ag-br-diff-seal-time', null, hmStr()));
card.parentNode.insertBefore(seal, card.nextSibling || null);
sealMap.set(card, seal); seals.add(seal);
}
};
doc?.addEventListener?.('click', onCvClick, true);
const offTObs = () => {
if (tTmr) { root.clearTimeout?.(tTmr); tTmr = 0; }
try { tObs?.disconnect?.(); } catch {}
tObs = null; tRoot = null;
};
function onTObs(cv0) {
if (dead || !hasAct() || typeof root.MutationObserver !== 'function') { offTObs(); return; }
const cv = cv0 || qs(doc, CV_SEL);
if (!cv) { offTObs(); return; }
if (tObs && tRoot === cv) return;
offTObs();
tObs = new root.MutationObserver(() => {
if (dead || tTmr) return;
tTmr = root.setTimeout?.(() => { tTmr = 0; if (!dead) syncThink(); }, 80) || 0;
});
try { tObs.observe(cv, { characterData: true, subtree: true }); tRoot = cv; } catch { offTObs(); }
}
const prune = () => {
for (const s of [mFt, hSv, seals]) for (const e of s) if (!e || e.isConnected === false) s.delete(e);
};
function hideWrap(el, c) {
const p = el?.parentElement;
if (!p || p === c || ow(p) || qs(p, `[${OW}="1"]`)) return;
if ((p.tagName === 'SPAN' || p.tagName === 'DIV') && String(p.textContent || '').trim() === '' && kl(p) <= 1) {
sa(p, HIA, '1'); hSv.add(p);
}
}
function hideNat(c) {
if (!c || typeof c.querySelectorAll !== 'function') return;
if (qs(c, NS_SEL)) {
for (const e of qa(c, NS_SEL)) {
if (ow(e)) continue;
sa(e, HIA, '1'); hSv.add(e); hideWrap(e, c);
}
}
if (!qs(c, 'svg')) return;
const nSv = qa(c, 'svg').filter((s) => ga(s, KSA) !== '1' && !ow(s));
if (!nSv.length) return;
const keep = isChev(nSv[nSv.length - 1], c);
if (nSv.length === 1 && keep) return;
for (let i = 0, lim = keep ? nSv.length - 1 : nSv.length; i < lim; i += 1) {
const s = nSv[i];
if (isChev(s, c)) continue;
if (ga(s, HIA) !== '1') {
s.setAttribute(HIA, '1');
try { s.style?.setProperty?.('display', 'none', 'important'); s.style?.setProperty?.('visibility', 'hidden', 'important'); } catch {}
}
hSv.add(s); hideWrap(s, c);
}
}
const stopRaf = () => { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } lastMs = 0; };
function hasAct() {
for (const r of ths.values()) { const p = r.th?.getPhase?.(); if (p === 'thinking' || p === 'settling') return true; }
return false;
}
const mkPref = (p) => mk(doc, 'span', 'ag-br-think-prefix-wrap', { [OW]: '1', 'data-testid': 'borealis-thinking-core', 'data-phase': p, 'aria-hidden': 'true' });
function mtDone(h) {
const pw = mkPref('done'), dl = mk(doc, 'span', 'v4-done-mark-layer'), fl = flowerSvg(doc);
tagKit(fl); dl.appendChild(fl); pw.appendChild(dl);
hideNat(h); pre(h, pw);
return { th: null, pw, wr: null, wl: false, lw: true, hk: kl(h) };
}
function toDone(h, r) {
ra(h, TLA);
try { r.th?.destroy?.(); } catch {}
rm(r.pw);
const wr = r.wr;
const nx = mtDone(h);
if (!isSuspFn() && nx.pw?.classList) {
nx.pw.classList.add('is-flower-settle');
const ft = root.setTimeout?.(() => { tms.delete(ft); nx.pw?.classList?.remove?.('is-flower-settle'); }, 380);
if (ft) tms.add(ft);
}
if (wr && wr.parentNode === h) {
sa(wr, 'data-active', 'false');
nx.wr = wr;
const tid = root.setTimeout?.(() => { tms.delete(tid); if (nx.wr === wr) { rm(wr); nx.wr = null; } }, 260);
if (tid) tms.add(tid);
} else rm(wr);
ths.set(h, nx);
return nx;
}
const tkHex = (p) => (p === 'light' ? '#2563EB' : '#5B9BFF');
function paintTh(pw, wr, cb) {
const mp = qs(pw, '.v4-morph-path'); if (mp) sa(mp, 'fill', cb);
const sl = qs(pw, '.v4-settle-stamp-layer'); if (sl) try { sl.style?.setProperty?.('color', cb); } catch {}
const wa = qs(wr, '.v4-wavy-active'); if (wa) sa(wa, 'stroke', cb);
}
function setEl(p, c) { if (typeof p.replaceChildren === 'function') p.replaceChildren(c); else { clr(p); p.appendChild(c); } }
function mtLive(h, fe) {
if (!fe || typeof fe.createThinkingTheater !== 'function') return null;
let th;
try { th = fe.createThinkingTheater({ theme: pol, initialPhase: 'thinking', showReplayButton: false, expandable: false, demoLocked: true, thinkingDurationMs: 12000, getDoneLabel: () => ({ primary: '' }) }); } catch { return null; }
const ps = qs(th.headRow, '.v4-thinking-prefix');
if (!ps) { try { th.destroy?.(); } catch {} return null; }
const sl = qs(ps, '.v4-settle-stamp-layer'); if (sl) setEl(sl, toolSvg(doc, 'approval-confirmed'));
const dl = qs(ps, '.v4-done-mark-layer'); if (dl) setEl(dl, flowerSvg(doc));
const pw = mkPref('thinking'), wr = th.wavyRail || null;
tagKit(ps); pw.appendChild(ps);
if (wr) { sa(wr, OW, '1'); sa(wr, 'data-testid', 'borealis-thinking-wavy'); sa(wr, 'data-active', 'true'); tagKit(wr); }
paintTh(pw, wr, tkHex(pol));
hideNat(h); pre(h, pw); if (wr) h.appendChild(wr);
return { th, pw, wr, wl: true, lw: false, hk: kl(h) };
}
function runRaf() {
if (dead || susp || isSuspFn() || rafId || !hasAct() || typeof root.requestAnimationFrame !== 'function') return;
const step = (ts) => {
rafId = 0;
if (dead || susp || isSuspFn()) return;
const dt = lastMs ? Math.max(1, Math.min(50, ts - lastMs)) : 16;
lastMs = ts;
let run = false;
for (const [h, r] of Array.from(ths.entries())) {
if (!r.th) continue;
const ph = r.th.getPhase?.();
if (ph === 'thinking' || ph === 'settling') {
try { r.th.tick(ts, dt, false); } catch {}
const np = r.th.getPhase?.() || 'done';
if (np === 'done') toDone(h, r);
else { sa(h, TLA, '1'); sa(r.pw, 'data-phase', np); if (r.wr) sa(r.wr, 'data-active', 'true'); run = true; }
}
}
if (run) rafId = root.requestAnimationFrame(step);
else { lastMs = 0; offTObs(); }
};
rafId = root.requestAnimationFrame(step);
}
function unTh(h) {
const r = ths.get(h);
if (!r) return;
ra(h, TLA); try { r.th?.destroy?.(); } catch {}
rm(r.pw); rm(r.wr); ths.delete(h);
}
function syncThink(cvsA, strA) {
if (!doc?.querySelectorAll) return;
const cvs = cvsA || qa(doc, CV_SEL), fe = root.__agPrismBorealisFluidEngine;
const str = strA !== undefined ? strA : Boolean(qs(doc, STR_SEL));
const tgts = [], tSeen = new Set(), lSet = new Set();
for (let c = 0; c < cvs.length; c += 1) {
const raw = cvs[c]?.querySelectorAll?.(TH_IN);
if (!raw || !raw.length) continue;
const cl = [];
for (let i = 0; i < raw.length; i += 1) if (raw[i] && !tSeen.has(raw[i]) && !raw[i].closest?.(`[${OW}="1"]`)) { tSeen.add(raw[i]); tgts.push(raw[i]); cl.push(raw[i]); }
const elg = [];
for (let i = 0; i < cl.length; i += 1) {
const e = cl[i], iw = ga(e, 'data-testid') === 'worked-for-collapsible';
if ((iw && hasInnerTrig(e)) || (!iw && inCollapsedWorked(e))) continue;
elg.push(e);
}
let ch = null;
for (let i = 0; i < elg.length; i += 1) if (isThinkLive(elg[i], i, elg.length, str)) ch = elg[i];
if (ch) lSet.add(ch);
}
const al = new Set(tgts);
for (const h of Array.from(ths.keys())) if (!al.has(h) || h.isConnected === false) unTh(h);
for (let i = 0; i < tgts.length; i += 1) {
const h = tgts[i], lv = lSet.has(h), r = ths.get(h);
if (r && r.lw && !lv && r.pw.parentNode === h && h.firstChild === r.pw && kl(h) === r.hk && !h.hasAttribute?.(TLA)) continue;
if (!r) {
const nr = (lv && mtLive(h, fe)) || mtDone(h);
const act = Boolean(lv || (nr.th && nr.th.getPhase?.() !== 'done'));
sa(h, TLA, act ? '1' : null);
ths.set(h, nr); continue;
}
if (r.lw) {
if (lv) { const lr = mtLive(h, fe); if (lr) { try { r.pw?.remove?.(); r.wr?.remove?.(); } catch {} sa(h, TLA, '1'); ths.set(h, lr); continue; } }
sa(h, TLA, null);
hideNat(h);
top1(h, r.pw);
r.hk = kl(h); continue;
}
if (kl(h) !== r.hk || h.firstChild !== r.pw) {
hideNat(h);
top1(h, r.pw);
}
if (r.wr && r.wr.parentNode !== h) h.appendChild(r.wr);
r.hk = kl(h);
const cp = r.th?.getPhase?.() || 'done';
if (lv && !r.wl) { try { r.th.replay?.(12000); r.th.setDemoLocked?.(true); } catch {} }
else if (lv && cp === 'thinking') { try { r.th.setDemoLocked?.(true); } catch {} }
else if (!lv && (r.wl || cp === 'thinking')) { try { r.th.setDemoLocked?.(false); r.th.finishNow?.(); } catch {} }
r.wl = lv;
const np = r.th?.getPhase?.() || 'done';
if (!lv && np === 'done') toDone(h, r);
else { sa(h, TLA, '1'); sa(r.pw, 'data-phase', np); if (r.wr) sa(r.wr, 'data-active', np === 'done' ? 'false' : 'true'); }
}
const act = hasAct();
if (act) { runRaf(); onTObs(cvs[0]); } else { stopRaf(); offTObs(); }
const sig = `${act ? 1 : 0}:${qs(doc, '[data-testid="interaction-takeover-card"], [data-testid="side-question-panel"], [data-testid="ask-question-option"], [data-testid="changed-files-card"] button[data-diff-action="accept"]') ? 1 : 0}`;
if (pSig && sig !== pSig && typeof root.CustomEvent === 'function') {
try { doc.dispatchEvent?.(new root.CustomEvent('ag-borealis-draft-change', { bubbles: true })); } catch {}
}
pSig = sig;
}
function unTl(r) {
const x = tls.get(r);
if (!x) return;
ra(r, TCA); ra(r, 'data-ag-br-step-state'); ra(r, 'data-ag-br-step-pos');
try { r.style?.removeProperty?.('--ag-br-trace-idx'); } catch {}
rm(x.w); tls.delete(r);
}
const hasSpin = (r) => {
if (mods.swarmGlyphs?.hasLiveNativeSpinner) return mods.swarmGlyphs.hasLiveNativeSpinner(r);
if (typeof r.querySelector === 'function' && !r.querySelector(FB_SPIN)) return false;
return qa(r, FB_SPIN).some((sp) => sp && sp.isConnected !== false && !sp.hidden && !sp.closest?.(`[${OW}="1"]`) && (sp.style?.display !== 'none' || sp.matches?.(SH_SEL) || sp.closest?.(SH_SEL)));
};
function isTlAct(r, isLast) {
if (isBusy(r) || hasSpin(r)) return true;
return isLast && /\b(?:running|searching|reading|editing|executing)\b|\u6b63\u5728|\u6267\u884c\u4e2d|\u641c\u7d22\u4e2d/i.test(String(r.textContent || ''));
}
const tlSn = (r) => `${ga(r, 'data-tool-name') || ''}|${ga(r, 'data-tool-kind') || ''}|${ga(r, 'aria-label') || ''}|${String(r.textContent || '').slice(0, 80)}`;
function syncTools(cvsA, strA, refreshKinds) {
if (!doc?.querySelectorAll) return;
const cvs = cvsA || qa(doc, CV_SEL), str = strA !== undefined ? strA : Boolean(qs(doc, STR_SEL));
const raw = qCvs(cvs, TL_IN), rows = [], seen = new Set(), byG = new Map(), nk = new Map();
for (const r of raw) {
if (!r || seen.has(r) || cl(r, `[${OW}="1"], [data-testid="overview-panel"], [data-testid="step-plan"], [data-testid="step-plan-card"]`)) continue;
if (r.matches?.(`${WFC}, ${TCT}, [data-testid="step-plan-item"], [data-testid="subagent-node"]`)) continue;
if (ga(r, 'data-ag-br-swarm-glyph') === '1' || (!tls.has(r) && mods.swarmGlyphs?.isSubagentLaunchRow?.(r))) continue;
seen.add(r); rows.push(r);
if (!r.matches?.(TGC) && !r.parentNode?.matches?.(`${TCT} + div`)) {
const gk = r.parentNode || doc.body;
if (!byG.has(gk)) byG.set(gk, []);
byG.get(gk).push(r);
}
const ex = tls.get(r);
if (refreshKinds || !ex || ex.w.parentNode !== r) nk.set(r, toolKind(r));
else if (ex.k === 'generic') {
const a = str || isBusy(r) || ga(r, 'data-ag-br-step-state') === 'active';
if (a || ex.a || kl(r) !== ex.hk) { ex.a = a; const sn = tlSn(r); if (sn !== ex.ls) { ex.ls = sn; const k2 = toolKind(r); if (k2 !== 'generic') nk.set(r, k2); } }
}
}
const sp = [];
for (const ls of byG.values()) {
if (ls.length < 2) { if (ls[0]) sp.push([ls[0], null, isTlAct(ls[0], str) ? 'active' : 'done', null]); continue; }
let ai = -1;
for (let i = 0; i < ls.length; i += 1) if (isTlAct(ls[i], str && i === ls.length - 1)) ai = i;
for (let i = 0; i < ls.length; i += 1) sp.push([ls[i], i === 0 ? 'first' : (i === ls.length - 1 ? 'last' : 'mid'), ai < 0 ? 'done' : (i === ai ? 'active' : (i < ai ? 'done' : 'pending')), String(Math.min(i, 12))]);
}
const al = new Set(rows);
// The stylesheet recolors existing SVGs. Keep their identity across theme changes.
for (const r of tls.keys()) if (!al.has(r) || r.isConnected === false) unTl(r);
for (let i = 0; i < rows.length; i += 1) {
const r = rows[i]; sa(r, TCA, '1');
const x = tls.get(r);
if (x) {
const uk = nk.get(r);
if (uk && uk !== x.k && x.w) {
const ic = toolSvg(doc, uk); tagKit(ic);
setEl(x.w, ic); sa(x.w, 'data-tool-kind', uk); x.k = uk; x.ls = ''; x.a = false;
}
if (x.w.parentNode === r && r.firstChild === x.w && kl(r) === x.hk) continue;
hideNat(r);
if (x.w.parentNode !== r) pre(r, x.w);
else top1(r, x.w);
x.hk = kl(r); continue;
}
const k = nk.get(r) || 'generic', ic = toolSvg(doc, k);
tagKit(ic); hideNat(r);
const w = mk(doc, 'span', 'ag-br-tool-icon', { [OW]: '1', 'data-tool-kind': k, 'aria-hidden': 'true' });
w.appendChild(ic); pre(r, w); tls.set(r, { w, k, hk: kl(r), ls: k === 'generic' ? tlSn(r) : '', a: k === 'generic' && (str || isBusy(r)) });
}
for (let i = 0; i < sp.length; i += 1) {
const [r, pos, st, ni] = sp[i];
sa(r, 'data-ag-br-step-pos', pos); sa(r, 'data-ag-br-step-state', st);
if (ni != null && r.style?.getPropertyValue?.('--ag-br-trace-idx') !== ni) r.style?.setProperty?.('--ag-br-trace-idx', ni);
}
}
function todoStateOf(it) {
const raw = String(ga(it, 'data-status') || ga(it, 'data-state') || ga(qs(it, '[data-status]'), 'data-status') || '').toLowerCase();
if (/^(?:done|completed)$/.test(raw)) return 'done';
if (/^(?:in_progress|running|active)$/.test(raw)) return 'in_progress';
if (/^(?:failed|error)$/.test(raw)) return 'failed';
if (/^(?:skipped|cancell?ed)$/.test(raw)) return 'skipped';
if (/^(?:pending|todo)$/.test(raw)) return 'pending';
if (hasSpin(it)) return 'in_progress';
const sv = qs(it, `svg:not([${KSA}="1"])`), cls = String(ga(sv, 'class') || sv?.className || '');
if (/lucide-check|check-circle/i.test(cls)) return 'done';
if (/lucide-(?:x|alert)/i.test(cls)) return 'failed';
return 'pending';
}
const ensureTodoEng = () => {
if (todoEng || dead) return todoEng;
const ke = root.__agPrismBorealisKitEngine;
if (typeof ke?.SidebarStatusEngine !== 'function') return null;
try { todoEng = new ke.SidebarStatusEngine({ theme: pol, isReducedMotion: () => dead || susp || isSuspFn() }); } catch { return null; }
return todoEng;
};
const unregTodo = (tid) => {
if (!tid || !todoEng) return;
try {
todoEng.setThreadState?.(tid, 'idle');
const x = todoEng.entries?.get?.(tid);
if (x) { todoEng.clearSettleTimer?.(x); x.canvas = x.ctx = x.slotEl = null; todoEng.entries.delete(tid); }
todoEng.syncRafLoop?.();
} catch {}
};
function buildTodoStaticSvg(st) {
const s = sn(doc, 'svg', { class: `ag-br-todo-svg is-${st}`, width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', 'aria-hidden': 'true' });
for (const it of TODO_SHAPES[st] || TODO_SHAPES.pending) {
const t = it[0];
s.appendChild(t === 'p' ? sn(doc, 'path', { d: it[1], ...it[2] }) : t === 'c' ? sn(doc, 'circle', { cx: it[1], cy: it[2], r: it[3], ...it[4] }) : sn(doc, 'rect', { x: it[1], y: it[2], width: it[3], height: it[4], rx: it[5], ...it[6] }));
}
tagKit(s); return s;
}
function unTodo(it) {
const r = tds.get(it); if (!r) return;
if (r.tid) unregTodo(r.tid);
ra(it, 'data-ag-br-todo-managed'); rm(r.w); tds.delete(it);
}
function setTodoContent(rec, st, vis) {
const w = rec.w; sa(w, 'data-ag-br-todo-state', st); clr(w);
const eng = st === 'in_progress' && vis ? ensureTodoEng() : null;
if (eng) {
if (!rec.tid) rec.tid = `todo:${tdId++}`;
const arc = mk(doc, 'span', 'ag-br-todo-arc', { [OW]: '1', 'aria-hidden': 'true' });
w.appendChild(arc); eng.registerThread(rec.tid, arc, 'thinking');
rec.arc = true;
} else {
if (rec.tid) { unregTodo(rec.tid); rec.tid = ''; }
rec.arc = false; w.appendChild(buildTodoStaticSvg(st));
}
}
function syncTodoGlyphs(cvsA) {
if (!doc?.querySelectorAll) return;
const cvs = cvsA || qa(doc, CV_SEL), items = qCvs(cvs, '[data-testid="step-plan-item"]'), al = new Set(items);
for (const it of tds.keys()) if (!al.has(it) || it.isConnected === false) unTodo(it);
for (let i = 0; i < items.length; i += 1) {
const it = items[i], st = todoStateOf(it), vis = !it.hidden && it.style?.display !== 'none' && !cl(it, '[hidden]');
sa(it, 'data-ag-br-todo-managed', '1');
let r = tds.get(it);
if (!r) {
const w = mk(doc, 'span', 'ag-br-todo-glyph', { [OW]: '1', 'data-ag-br-todo-state': st, 'aria-hidden': 'true' });
r = { w, st: '', tid: '', arc: false, hk: -1 };
setTodoContent(r, st, vis); hideNat(it); pre(it, w);
r.st = st; r.hk = kl(it); tds.set(it, r); continue;
}
const wantArc = st === 'in_progress' && vis && Boolean(todoEng || root.__agPrismBorealisKitEngine?.SidebarStatusEngine);
if (r.st !== st || r.arc !== wantArc) { setTodoContent(r, st, vis); r.st = st; }
if (kl(it) !== r.hk || it.firstChild !== r.w) { hideNat(it); top1(it, r.w); r.hk = kl(it); }
}
}
function modelKindOf(mn) {
const s = String(mn || '');
if (mods.modelFiber?.classifyModelMeta) return mods.modelFiber.classifyModelMeta(s, /orchestrator|\u7f16\u6392/i.test(s))?.icon || 'gemini';
const l = s.toLowerCase();
if (l.includes('orchestrator') || s.includes('\u7f16\u6392')) return 'orch';
if (/claude|anthropic|opus|sonnet|haiku/.test(l)) return 'claude';
if (/gpt|codex|openai/.test(l)) return 'gpt';
return 'gemini';
}
function stampSvg(v,mn){
if(v!=='files'){
if(!mn){const f=flowerSvg(doc);tagKit(f);return f;}
const fam=modelKindOf(mn);
const s=typeof mods.mkModelIcon==='function'
?mods.mkModelIcon(doc,fam,'ag-br-comp-model-svg',14)
:ap(sn(doc,'svg',{class:'ag-br-comp-model-svg ag-br-mp-gem',width:'14',height:'14',viewBox:'0 0 24 24',fill:'none','aria-hidden':'true','data-gem-family':fam}),
sn(doc,'path',{d:'M12 1.8C13.2 7.3 16.7 10.8 22.2 12C16.7 13.2 13.2 16.7 12 22.2C10.8 16.7 7.3 13.2 1.8 12C7.3 10.8 10.8 7.3 12 1.8Z',fill:'currentColor'}));
tagKit(s);return s;
}
const s = sn(doc, 'svg', { class: 'ag-br-comp-stamp-svg', width: '15', height: '15', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
const ke = root.__agPrismBorealisKitEngine;
let d = '';
if (ke && typeof ke.getStaticShapePathD === 'function') try { d = ke.getStaticShapePathD('Clover4Leaf', 92); } catch {}
const fd = d || 'M50 6C68 6 72 28 50 50 72 28 94 32 94 50 94 68 72 72 50 50 72 72 68 94 50 94 32 94 28 72 50 50 28 72 6 68 6 50 6 32 28 28 50 50 28 28 32 6 50 6Z';
const ba = { class: 'ag-br-comp-stamp-bg', d: fd };
if (ke && d) ba.transform = 'translate(4 4)';
ap(s, sn(doc, 'path', ba), sn(doc, 'path', { class: 'ag-br-comp-stamp-check', d: 'M32 52L45 64L70 37', fill: 'none', 'stroke-width': '10', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
tagKit(s); return s;
}
const readDf = (dc) => {
if (!dc) return null;
const rs = dc.querySelectorAll?.('[data-testid="changed-file-row"], button[data-diff-action="accept"]');
const tx = String(dc.textContent || ''), am = tx.match(/\+(\d+)/), dm = tx.match(/(?:^|\s)-(\d+)/);
return { fc: rs?.length || 1, add: am ? Number(am[1]) : 0, del: dm ? Number(dm[1]) : 0, card: dc };
};
const readModelMap=()=>{const mp=new Map();let ls=null;try{ls=mods.userProfile?.getCachedStore?.(doc)?.getState?.()?.userStatus?.cascadeModelConfigData?.clientModelConfigs;}catch{}if(Array.isArray(ls))for(let i=0;i<ls.length;i+=1){const c=ls[i],ch=c?.modelOrAlias?.choice;if(ch?.case==='model'&&ch.value>0&&c.label)mp.set(ch.value,{l:String(c.label).trim(),id:String(c.modelId||'')});}return mp;};
const fiberStepsOf=(el)=>{if(!el||typeof el!=='object')return null;let f=null;for(const k of Object.keys(el))if(k.startsWith('__reactFiber$')||k.startsWith('__reactInternalInstance$')){f=el[k];break;}for(let d=0;f&&d<10;d+=1,f=f.return){const s=f.memoizedProps?.steps||f.alternate?.memoizedProps?.steps;if(Array.isArray(s)&&s.length)return s;}return null;};
const turnGmOf=(sb,rp)=>{const ss=fiberStepsOf(sb)||fiberStepsOf(rp);if(!ss)return 0;let fb=0;for(let i=ss.length-1;i>=0;i-=1){const st=ss[i],m=st?.metadata,g=m?.generatorModel>0?+m.generatorModel:(m?.modelUsage?.model>0?+m.modelUsage.model:0);if(!g)continue;if(st?.step?.case==='plannerResponse')return g;if(!fb)fb=g;}return fb;};
function turnInfo(rp,gm,mn,mkId,tn0,df0){
const tn=tn0||rp?.closest?.(TN_S)||rp?.parentNode;
const sm=String(tn?.textContent||'').match(/(?:Thought|Worked)\s+for\s+([0-9]+(?:\.[0-9]+)?)\s*(s|m)|(?:\u601d\u8003|\u5de5\u4f5c)\u4e86?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:\u79d2|s)/i);
const el=sm?`${sm[1]||sm[3]}${sm[2]==='m'?'m':'s'}`:'';
const df=df0!==undefined?df0:readDf(qs(tn,DC_S));
if(df)return{v:'files',el,...df,tn,sig:`f:${el}:${df.fc}:${df.add}:${df.del}`,gm:0,mn:'',mk:''};
return{v:'plain',el,gm:gm||0,mn:mn||'',mk:mkId||'',card:null,tn,sig:`p:${el}:${gm||0}:${mn||''}`};
}
function findFt(rp, sbs) {
for (let h = 0, c = rp?.nextElementSibling; h < 3 && c; h += 1, c = c.nextElementSibling) {
if (c.matches?.('[data-testid="user-input-step"], [data-testid="agent-input-box"]')) return null;
if (ga(c, 'data-ag-owned') === '1' || c.classList?.contains?.('ag-cf-gallery')) continue;
const tb = c.matches?.(TB_IN) ? c : qs(c, TB_IN);
if (tb) return tb;
const tx = String(c.textContent || '').trim();
if (SUB_RE.test(tx)) { sbs.push(c); continue; }
const bs = c.querySelectorAll?.(`button:not([${OW}="1"])`);
if (bs && bs.length >= 1 && bs.length <= 7 && (ga(c, MFA) === '1' || tx.length < 64)) return c;
}
return null;
}
function tagTbKids(tb) {
const ks = tb?.children || [];
if (tbK.get(tb) === ks.length && ga(tb, MFA) === '1') return;
for (let k = 0; k < ks.length; k += 1) {
const ch = ks[k];
if (ga(ch, OW) !== '1' && (ga(ch, 'data-testid') === 'idle-status-text' || SUB_RE.test(String(ch.textContent || '')))) sa(ch, 'data-ag-br-subagent-bar', '1');
}
tbK.set(tb, ks.length);
}
function syncFooters(cvsA, strA) {
if (!doc?.querySelectorAll) return;
const cvs = cvsA || qa(doc, CV_SEL), str = strA !== undefined ? strA : Boolean(qs(doc, STR_SEL));
const rps = qCvs(cvs, RP_IN), tbs = qCvs(cvs, TB_IN);
bgs.forEach((rec, sb) => { if (!sb || sb.isConnected === false) { rm(rec?.bg); bgs.delete(sb); } });
let mm=null;const getMm=()=>(mm||(mm=readModelMap()));
const sbs=[],bp=[],fm=[],seenSb=new Set();
for(let t=0;t<tbs.length;t+=1)if(ga(tbs[t],MFA)!=='1'||tbK.get(tbs[t])!==kl(tbs[t]))fm.push(tbs[t]);
for(let i=0;i<rps.length;i+=1){
const rp=rps[i];let sb=rfM.get(rp);
if(!sb||sb.isConnected===false){sb=findFt(rp,sbs);if(sb)rfM.set(rp,sb);}
if(!sb||seenSb.has(sb))continue;
seenSb.add(sb);
if(ga(sb,MFA)!=='1'||tbK.get(sb)!==kl(sb))fm.push(sb);
if(str&&i===rps.length-1)continue;
const ex=bgs.get(sb);
if(ex){
const tn=ex.tn&&ex.tn.isConnected!==false?ex.tn:(rp?.closest?.(TN_S)||rp?.parentNode);
const dc=qs(tn,DC_S);
if(!dc&&ex.v==='plain'&&ex.bg?.parentNode===sb&&ex.gm>0&&ex.mn)continue;
const df=readDf(dc),gm=df?0:turnGmOf(sb,rp),mi=gm?getMm().get(gm):null,mn=mi?mi.l.slice(0,32):'';
const cSig=df?`f:${ex.el}:${df.fc}:${df.add}:${df.del}`:`p:${ex.el}:${gm}:${mn}`;
if(ex.sig===cSig&&ex.card===dc&&ex.bg?.parentNode===sb)continue;
bp.push([sb,turnInfo(rp,gm,mn,mi?.id||'',tn,df),ex]);continue;
}
const g0=turnGmOf(sb,rp),m0=g0?getMm().get(g0):null;
bp.push([sb,turnInfo(rp,g0,m0?m0.l.slice(0,32):'',m0?.id||''),null]);
}
for(let i=0;i<sbs.length;i+=1)sa(sbs[i],'data-ag-br-subagent-bar','1');
for(let i=0;i<fm.length;i+=1){const fb=fm[i];if(ga(fb,MFA)!=='1'){fb.setAttribute(MFA,'1');mFt.add(fb);}tagTbKids(fb);}
const entering=[];
for(let i=0;i<bp.length;i+=1){
const[sb,inf,ex]=bp[i],isF=inf.v==='files';if(ex)rm(ex.bg);
const bg=mk(doc,isF?'button':'div','ag-br-completion-badge',{[OW]:'1','data-testid':'borealis-completion-badge','data-variant':inf.v});if(isF)bg.type='button';
const st=mk(doc,'span','ag-br-comp-stamp',{'aria-hidden':'true'}),mt=mk(doc,'span','ag-br-comp-meta');
ap(bg,ap(st,stampSvg(inf.v,inf.mk||inf.mn)),mt);
if(isF){
mt.textContent=inf.el?`${inf.el} \u00b7 ${inf.fc} \u6587\u4ef6`:`${inf.fc} \u6587\u4ef6\u53d8\u66f4`;
if(inf.add||inf.del)ap(bg,ap(mk(doc,'span','ag-br-comp-diff'),mk(doc,'span','is-add',null,`+${inf.add}`),mk(doc,'span','is-del',null,`-${inf.del}`)));
ap(bg,mk(doc,'span','ag-br-comp-chev',{'aria-hidden':'true'},'\u203a'));
bg.addEventListener('click',(ev)=>{ev.preventDefault();ev.stopPropagation();if(inf.card&&inf.card.isConnected!==false)inf.card.scrollIntoView?.({behavior:'smooth',block:'center'});else qs(doc,'[data-testid="toggle-aux-sidebar"]')?.click?.();});
}else{const ps=[inf.el,inf.mn].filter(Boolean);mt.textContent=ps.length?ps.join(' \u00b7 '):'\u5df2\u5b8c\u6210';}
if(!ex&&!isSuspFn()){bg.classList.add('is-entering');entering.push(bg);}
pre(sb,bg);bgs.set(sb,{bg,sig:inf.sig,v:inf.v,tn:inf.tn,card:inf.card||null,el:inf.el,gm:inf.gm,mn:inf.mn});tbK.set(sb,kl(sb));
}
if(entering.length){
const tid=root.setTimeout?.(()=>{tms.delete(tid);for(const bg of entering)bg.classList.remove('is-entering');},260);
if(tid)tms.add(tid);
}
}
function syncFloat(cvsA){
if(!doc?.querySelectorAll)return;
const cvs=cvsA||qa(doc,CV_SEL),imgs=qCvs(cvs,IM_IN);
for(let i=0;i<imgs.length;i+=1){const im=imgs[i];if(eIm.has(im))continue;eIm.add(im);if(ga(im,'loading')==='lazy'||ga(im,'decoding')==='async')try{im.loading='eager';im.decoding='sync';im.removeAttribute?.('loading');im.decode?.().catch?.(()=>{});}catch{}}
for(const el of sLs)if(!el||el.isConnected===false)sLs.delete(el);
const slS='[data-testid="selection-toolbar"],.agy-selection-toolbar';
if(typeof doc.querySelector==='function'&&!doc.querySelector(slS))return;
for(const b of doc.querySelectorAll(`${slS} button`)){if(!b||b.querySelector?.('.ag-br-sel-label-wrap'))continue;const lb=String(ga(b,'aria-label')||ga(b,'title')||'').trim();if(!lb||lb.length>16||String(b.textContent||'').trim().length>0)continue;const w=mk(doc,'span','ag-br-sel-label-wrap',{[OW]:'1','aria-hidden':'true'});w.appendChild(mk(doc,'span','ag-br-sel-label',null,lb));b.appendChild(w);sLs.add(w);}
}
function sync(nPol,nSusp){
if(dead)return;const nm=nPol==='light'?'light':'dark',pc=nm!==pol;pol=nm;if(typeof nSusp==='boolean')susp=nSusp;
if(pc){const cb=tkHex(pol);for(const r of ths.values())if(r.th){try{r.th.setTheme?.(pol);}catch{}paintTh(r.pw,r.wr,cb);}try{todoEng?.setTheme?.(pol);}catch{}}
prune();const cvs=qa(doc,CV_SEL);
if(!cvs.length){ths.forEach((_,h)=>unTh(h));tls.forEach((_,r)=>unTl(r));tds.forEach((_,it)=>unTodo(it));bgs.forEach((rec,sb)=>{if(!sb||sb.isConnected===false){rm(rec?.bg);bgs.delete(sb);}});stopRaf();offTObs();syncFloat(cvs);return;}
const str=Boolean(qs(doc,STR_SEL));
syncThink(cvs,str);syncTools(cvs,str,pc);syncTodoGlyphs(cvs);syncFooters(cvs,str);syncFloat(cvs);
if(susp||isSuspFn())stopRaf();
}
function setSuspended(flag){const nx=Boolean(flag);if(nx===susp)return;susp=nx;try{todoEng?.refreshReducedMotion?.();}catch{}if(susp)stopRaf();else{syncThink();syncTodoGlyphs();syncFooters();runRaf();}}
function destroy(){
if(dead)return;dead=true;stopRaf();offTObs();doc?.removeEventListener?.('click',onCvClick,true);
for(const tid of tms)root.clearTimeout?.(tid);tms.clear();
for(const cp of cpBtns.keys()){ra(cp,'data-copied');cp?.classList?.remove?.('ag-br-copied');}cpBtns.clear();
for(const s of seals)rm(s);seals.clear();
ths.forEach((_,h)=>unTh(h));tls.forEach((_,r)=>unTl(r));tds.forEach((_,it)=>unTodo(it));
try{todoEng?.destroy?.();}catch{}todoEng=null;
for(const rec of bgs.values())rm(rec?.bg);bgs.clear();
for(const w of sLs)rm(w);sLs.clear();
for(const e of mFt)ra(e,MFA);mFt.clear();
for(const n of qa(doc,'[data-ag-br-subagent-bar="1"]'))ra(n,'data-ag-br-subagent-bar');
for(const s of hSv){ra(s,HIA);try{s?.style?.removeProperty?.('display');s?.style?.removeProperty?.('visibility');}catch{}}hSv.clear();
}
return{sync,setSuspended,destroy,getDebugState:()=>{let liveTheaterCount=0;for(const r of ths.values())if(r.th)liveTheaterCount+=1;return{polarity:pol,suspended:susp,thinkingTheaterCount:ths.size,liveTheaterCount,toolIconCount:tls.size,todoGlyphCount:tds.size,rafActive:Boolean(rafId)};}};
}
mods.createConversationFxController = createConversationFxController;
})(typeof window !== 'undefined' ? window : globalThis);
