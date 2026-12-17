(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg';
const TRIGGER_SEL = '[data-testid="model-selector-trigger"]';
const OW = 'data-ag-prism-theme-pack-owned';
const sa = (e, k, v) => e?.setAttribute?.(k, String(v));
const ra = (e, k) => e?.removeAttribute?.(k);
const ga = (e, k) => e?.getAttribute?.(k);
const ap = (p, ...cs) => { for (let i = 0; i < cs.length; i += 1) if (cs[i]) p.appendChild(cs[i]); return p; };
const rm = (e) => { try { e?.remove?.(); } catch {} };
const raf = (fn) => (typeof root.requestAnimationFrame === 'function' ? root.requestAnimationFrame(fn) : (fn(), 0));
const setA = (el, attrs) => { if (attrs) for (const k in attrs) el.setAttribute(k, String(attrs[k])); return el; };
function mk(doc, tag, cls, text, attrs) {
const el = doc.createElement(tag);
if (cls) el.className = cls;
if (text != null) el.textContent = text;
return setA(el, attrs);
}
const sv = (doc, tag, attrs) => setA(doc.createElementNS(SVG_NS, tag), attrs);
const STAR_D = 'M12 2.8C13.2 7.6 16.4 10.8 21.2 12C16.4 13.2 13.2 16.4 12 21.2C10.8 16.4 7.6 13.2 2.8 12C7.6 10.8 10.8 7.6 12 2.8Z';
const RAYS_D = 'M4.2 12H19.8M12 4.2V19.8M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5';
const ORCH_PTS = [[6.6, 6.6], [17.4, 6.6], [6.6, 17.4], [17.4, 17.4]];
function mkIcon(doc, kind, cls) {
const k = kind === 'orch' || kind === 'claude' || kind === 'gpt' ? kind : 'gemini';
const isTrig = cls === 'ag-br-mp-trig-svg', svgEx = isTrig ? ' ag-br-mp-trig-svg' : '';
const wrap = mk(doc, 'span', isTrig ? 'v4-micro-dual' : `${cls || 'ag-br-mp-icon'} v4-micro-dual`, null, { 'data-micro-dual': `model-${k}`, 'aria-hidden': 'true' });
if (wrap.style) { wrap.style.width = '14px'; wrap.style.height = '14px'; }
const mkL = (lCls, st, sw) => sv(doc, 'svg', { class: `v4-micro-layer ${lCls}${svgEx}`, viewBox: '0 0 24 24', width: 14, height: 14, fill: 'none', stroke: st, ...(sw ? { 'stroke-width': sw } : {}), 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', 'data-ag-br-kit-svg': '1' });
const o = mkL('is-outline', 'currentColor', 1.75), f = mkL('is-filled', 'none');
const pl = sv(doc, 'g', { class: 'v4-micro-plate', opacity: '0.22' });
if (k === 'orch') {
ap(pl, sv(doc, 'rect', { x: 7.4, y: 7.4, width: 9.2, height: 9.2, rx: 2.4, fill: 'currentColor', stroke: 'none' }));
ap(o, pl);
ap(f, sv(doc, 'rect', { class: 'micro-soft', opacity: '0.28', x: 6.4, y: 6.4, width: 11.2, height: 11.2, rx: 3, fill: 'currentColor', stroke: 'none' }));
for (const [cx, cy] of ORCH_PTS) {
ap(o, sv(doc, 'circle', { class: 'micro-stroke', cx, cy, r: 2.75 }));
ap(f, sv(doc, 'circle', { cx, cy, r: 3, fill: 'currentColor', stroke: 'none' }));
}
} else if (k === 'claude') {
ap(pl, sv(doc, 'circle', { cx: 12, cy: 12, r: 6, fill: 'currentColor', stroke: 'none' }));
ap(o, pl, sv(doc, 'path', { class: 'micro-stroke', d: RAYS_D }));
ap(f, sv(doc, 'circle', { class: 'micro-soft', opacity: '0.28', cx: 12, cy: 12, r: 8.2, fill: 'currentColor', stroke: 'none' }),
sv(doc, 'path', { d: RAYS_D, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.25, 'stroke-linecap': 'round' }),
sv(doc, 'circle', { cx: 12, cy: 12, r: 3, fill: 'currentColor', stroke: 'none' }));
} else if (k === 'gpt') {
ap(pl, sv(doc, 'circle', { cx: 12, cy: 12, r: 6.3, fill: 'currentColor', stroke: 'none' }));
ap(o, pl, sv(doc, 'circle', { class: 'micro-stroke', cx: 12, cy: 12, r: 7.8, 'stroke-dasharray': '4.2 2.4' }), sv(doc, 'circle', { class: 'micro-stroke', cx: 12, cy: 12, r: 3 }));
ap(f, sv(doc, 'circle', { class: 'micro-soft', opacity: '0.28', cx: 12, cy: 12, r: 8.2, fill: 'currentColor', stroke: 'none' }),
sv(doc, 'circle', { cx: 12, cy: 12, r: 7.6, fill: 'none', stroke: 'currentColor', 'stroke-width': 2.1, 'stroke-dasharray': '4.2 2.4', 'stroke-linecap': 'round' }),
sv(doc, 'circle', { cx: 12, cy: 12, r: 3.4, fill: 'currentColor', stroke: 'none' }));
} else {
ap(pl, sv(doc, 'path', { d: STAR_D, fill: 'currentColor', stroke: 'none' }));
ap(o, pl, sv(doc, 'path', { class: 'micro-stroke', d: STAR_D }), sv(doc, 'circle', { cx: 12, cy: 12, r: 1.35, fill: 'currentColor', stroke: 'none' }));
ap(f, sv(doc, 'rect', { class: 'micro-soft', opacity: '0.28', x: 5.4, y: 5.4, width: 13.2, height: 13.2, rx: 3.6, transform: 'rotate(45 12 12)', fill: 'currentColor', stroke: 'none' }),
sv(doc, 'path', { d: STAR_D, fill: 'currentColor', stroke: 'none' }));
}
return ap(wrap, o, f);
}
function mkBadge(doc, cls, size, d, sw) {
const w = mk(doc, 'span', cls, null, { 'aria-hidden': 'true' });
const s = sv(doc, 'svg', { viewBox: '0 0 14 14', width: size, height: size, fill: 'none' });
return ap(w, ap(s, sv(doc, 'path', { d, stroke: 'currentColor', 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })));
}
function mkLock(doc) {
const s = sv(doc, 'svg', { viewBox: '0 0 16 16', width: 12, height: 12, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.35, 'aria-hidden': 'true' });
return ap(s, sv(doc, 'rect', { x: 3.2, y: 7, width: 9.6, height: 6.8, rx: 2 }), sv(doc, 'path', { d: 'M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7', 'stroke-linecap': 'round' }));
}
const shortP = (name) => String(name || '').replace(/^Gemini\s+4\s+/i, '').replace(/^Claude\s+/i, '').trim() || String(name || '');
const closeOthers = (ctx) => {
try { delete root.__agPeriodicPendingOpen; } catch {}
try { ctx?.setIsOpen?.(false); } catch {}
try { root.__agPrismPeriodicPicker?.close?.(); } catch {}
};
function createModelPickerController() {
const doc = root.document, host = typeof root.addEventListener === 'function' ? root : doc, mf = mods.modelFiber;
const EFFORT_ORDER = mf?.EFFORT_ORDER || ['low', 'medium', 'high', 'xhigh'];
const EFFORT_LABELS = mf?.EFFORT_LABELS || { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'XHigh' };
const POOL_TITLES = mf?.POOL_TITLES || { gemini: { title: 'Gemini 池', tone: 'cobalt' }, partner: { title: 'Claude / GPT 池', tone: 'sage' }, other: { title: '其他模型', tone: 'cobalt' } };
const remEf = new Map(), trigIcons = new Map(), hidIcons = new Set(), deadPortals = new Set();
let portal = null, sub = null, dom = null, actTrig = null, hCtx = null;
let prevExp = null, hadExp = false, open = false, subOpen = false, cTm = 0, pRaf = 0, tRo = null;
let cat = [], plFams = [], selM = 0, selP = 0, selEf = 'high', kbdI = -1;
let passOnce = false, supUntil = 0, dead = false, hold = null;
const isLocked = (t, c) => !t || t.isConnected === false || t.disabled === true || Boolean(t.hasAttribute?.('disabled'))
|| ga(t, 'aria-disabled') === 'true' || ga(t, 'data-disabled') === 'true' || c?.disabled === true;
function syncTriggerIcons() {
if (dead || !doc?.querySelectorAll) return;
for (const o of Array.from(hidIcons)) if (!o || o.isConnected === false) hidIcons.delete(o);
const trigs = doc.querySelectorAll(TRIGGER_SEL);
for (let i = 0; i < trigs.length; i += 1) {
const trig = trigs[i], txt = String(trig.textContent || '');
const kind = (mf?.classifyModelMeta ? mf.classifyModelMeta(txt, /orchestrator|编排/i.test(txt)) : { icon: 'gemini' }).icon || 'gemini';
const origs = trig.querySelectorAll?.('[data-testid="model-selector-icon"], img, svg:not(.ag-br-mp-trig-icon):not(.ag-br-mp-trig-svg):not(.lucide-chevron-down):not(.lucide-chevron-up)');
if (origs) {
for (let j = 0; j < origs.length; j += 1) {
const o = origs[j];
if (!o.closest?.(`[${OW}="1"]`) && ga(o, 'data-ag-br-orig-trig-icon') !== '1') { sa(o, 'data-ag-br-orig-trig-icon', '1'); hidIcons.add(o); }
}
}
sa(trig, 'data-ag-br-trig-icon', '1');
const prev = trigIcons.get(trig);
if (prev && prev.k === kind && prev.e.parentNode === trig) continue;
if (prev?.e) rm(prev.e);
const w = ap(mk(doc, 'span', 'ag-br-mp-trig-icon', null, { [OW]: '1', 'aria-hidden': 'true' }), mkIcon(doc, kind, 'ag-br-mp-trig-svg'));
if (trig.firstChild) trig.insertBefore(w, trig.firstChild); else ap(trig, w);
trigIcons.set(trig, { e: w, k: kind });
}
for (const [trig, rec] of Array.from(trigIcons.entries())) {
if (!trig || trig.isConnected === false) { rm(rec.e); trigIcons.delete(trig); }
}
}
const efOwner = () => {
const c = cat[selM];
return !c ? null : (c.isOrchEntry && plFams.length ? (plFams[selP] || plFams[0]) : c);
};
const pickEf = (o) => {
if (!o?.efforts?.length) return selEf;
const sv0 = remEf.get(o.id);
return (sv0 && o.efforts.includes(sv0)) ? sv0 : (o.efforts.includes(selEf) ? selEf : o.efforts[o.efforts.length - 1]);
};
function clrPush(segs) {
const arr = segs || dom?.eG;
if (!arr) return;
for (let i = 0; i < arr.length; i += 1) { ra(arr[i], 'data-push'); ra(arr[i], 'data-pressing'); }
}
function applyPush(segs, seg) {
if (!segs) return;
clrPush(segs);
const vis = segs.filter((s) => ga(s, 'data-visible') !== 'false'), vi = vis.indexOf(seg);
if (vi < 0) return;
sa(vis[vi], 'data-pressing', 'true');
if (vi > 0) sa(vis[vi - 1], 'data-push', 'left');
if (vi + 1 < vis.length) sa(vis[vi + 1], 'data-push', 'right');
}
function posPortal() {
if (!portal || !actTrig) return;
const r = actTrig.getBoundingClientRect(), vw = Number(root.innerWidth) || 1280, vh = Number(root.innerHeight) || 720;
const pw = Math.min(328, vw - 24), left = Math.max(12, Math.min(vw - pw - 12, r.left));
const mH = Number(portal.getBoundingClientRect?.().height) || Number(portal.offsetHeight) || 0;
const pH = Math.max(220, Math.min(vh - 28, mH > 80 ? mH : 360));
const bot = Math.max(16, Math.min(Math.max(16, vh - pH - 12), vh - r.top + 8));
portal.style.left = `${Math.round(left)}px`;
portal.style.bottom = `${Math.round(bot)}px`;
if (sub) {
const sw = Math.min(276, vw - 24), gap = 6, canR = left + pw + gap + sw <= vw - 12, canL = left - gap - sw >= 12;
let sL = left + pw + gap, side = 'right';
if (!canR && canL) { sL = left - sw - gap; side = 'left'; }
else if (!canR && !canL) { sL = Math.max(12, Math.min(vw - sw - 12, left + 24)); side = sL < left ? 'left' : 'right'; }
sa(sub, 'data-side', side);
sub.style.left = `${Math.round(sL)}px`;
sub.style.bottom = `${Math.round(bot)}px`;
}
}
const schedPos = () => { if (open && !pRaf) pRaf = raf(() => { pRaf = 0; if (open) posPortal(); }); };
function moveMer(mEl, btn, inst) {
if (!mEl || !btn) return;
if (inst) sa(mEl, 'data-instant', 'true'); else ra(mEl, 'data-instant');
mEl.style.transform = `translate3d(0, ${btn.offsetTop || 0}px, 0)`;
mEl.style.height = `${btn.offsetHeight || 32}px`;
sa(mEl, 'data-ready', 'true');
if (inst) { void mEl.offsetWidth; ra(mEl, 'data-instant'); }
}
function syncRail(stEl, hEl, segs, owner) {
if (!stEl || !segs) return;
const efs = owner?.efforts || [], lk = efs.length <= 1;
sa(stEl, 'data-locked', lk ? 'true' : 'false');
if (hEl) hEl.textContent = lk ? '固定单档' : '← → / Tab';
if (lk) {
for (let i = 0; i < segs.length; i += 1) { segs[i].tabIndex = -1; sa(segs[i], 'aria-hidden', 'true'); }
return;
}
const fV = efs[0], lV = efs[efs.length - 1];
for (let i = 0; i < EFFORT_ORDER.length; i += 1) {
const ef = EFFORT_ORDER[i], seg = segs[i], vis = efs.includes(ef);
sa(seg, 'data-visible', vis ? 'true' : 'false');
if (vis && ef === fV) sa(seg, 'data-is-first-visible', 'true'); else ra(seg, 'data-is-first-visible');
if (vis && ef === lV) sa(seg, 'data-is-last-visible', 'true'); else ra(seg, 'data-is-last-visible');
sa(seg, 'aria-pressed', vis && selEf === ef);
seg.tabIndex = vis ? 0 : -1;
sa(seg, 'aria-hidden', vis ? 'false' : 'true');
}
}
function mkRail(onSel) {
const st = mk(doc, 'div', 'ag-br-mp-effort-stage', null, { 'data-locked': 'false' });
const con = mk(doc, 'div', 'ag-br-mp-effort-connected'), segs = [];
for (let i = 0; i < EFFORT_ORDER.length; i += 1) {
const ef = EFFORT_ORDER[i];
const seg = mk(doc, 'button', 'ag-br-mp-effort-seg', EFFORT_LABELS[ef], { type: 'button', 'data-effort': ef, 'data-visible': 'true' });
seg.addEventListener('pointerdown', () => { if (ga(seg, 'data-visible') !== 'false') applyPush(segs, seg); });
seg.addEventListener('pointerleave', () => clrPush(segs));
seg.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); clrPush(segs); if (ga(seg, 'data-visible') !== 'false') onSel(ef); });
ap(con, seg); segs.push(seg);
}
const lk = ap(mk(doc, 'div', 'ag-br-mp-effort-locked-overlay'), mkLock(doc), mk(doc, 'span', null, '固定标准推理 · 无需切档'));
ap(st, con, lk);
return { st, segs };
}
function syncPortal(instMer) {
if (!dom || !portal || !cat.length) return;
const curM = cat[selM] || cat[0], aPool = curM?.pool || 'gemini', aPl = plFams[selP] || plFams[0] || null;
const efL = EFFORT_LABELS[selEf] || '';
if (dom.ph) for (const [pk, h] of dom.ph.entries()) sa(h, 'data-active-pool', pk === aPool ? 'true' : 'false');
for (let i = 0; i < dom.rows.length; i += 1) {
const e = dom.rows[i], m = cat[i], isS = i === selM;
sa(e.b, 'aria-selected', isS);
if (m.isOrchEntry) sa(e.b, 'data-sub-open', subOpen ? 'true' : 'false');
if (i === kbdI && kbdI !== selM) sa(e.b, 'data-kbd-focus', 'true'); else ra(e.b, 'data-kbd-focus');
if (m.isOrchEntry) {
const pN = aPl ? shortP(aPl.name) : '编排';
e.t.textContent = isS && efL ? `${pN} · ${efL}` : pN;
e.t.hidden = false;
} else { e.t.textContent = m.tag || ''; e.t.hidden = !m.tag; }
}
if (dom.eT) dom.eT.textContent = curM?.isOrchEntry && aPl ? `规划深度 · ${shortP(aPl.name)}` : '推理深度';
syncRail(dom.eS, dom.eH, dom.eG, efOwner());
if (sub && dom.oR) {
sa(sub, 'data-open', Boolean(subOpen && plFams.length) ? '1' : '0');
if (dom.oB && aPl) dom.oB.textContent = efL ? `${shortP(aPl.name)} · ${efL}` : shortP(aPl.name);
for (let i = 0; i < dom.oR.length; i += 1) sa(dom.oR[i].b, 'aria-selected', i === selP);
}
posPortal();
raf(() => {
moveMer(dom?.mer, dom?.rows?.[selM]?.b, Boolean(instMer));
if (subOpen && dom?.oM && dom?.oR?.[selP]?.b) {
moveMer(dom.oM, dom.oR[selP].b, Boolean(instMer || ga(dom.oM, 'data-ready') !== 'true'));
}
});
}
const finSel = () => { closeOthers(hCtx); syncPortal(false); syncTriggerIcons(); };
function selModel(idx, fromTog) {
if (idx < 0 || idx >= cat.length) return;
if (isLocked(actTrig, hCtx)) { close(false); return; }
const nm = cat[idx];
if (nm.isOrchEntry) {
if (selM !== idx) {
if (!mf?.commitStandardOption?.(hCtx, nm.orchOption || nm.defaultOption, actTrig)) return;
selM = kbdI = idx;
const pO = plFams[selP] || plFams[0];
selEf = pickEf(pO);
if (pO && pO.efforts.length > 1) remEf.set(pO.id, selEf);
subOpen = plFams.length > 0;
} else subOpen = plFams.length > 0 ? (fromTog ? !subOpen : true) : false;
finSel(); return;
}
const nEf = pickEf(nm), opt = (nm.optionsByEffort && nm.optionsByEffort[nEf]) || nm.defaultOption;
if (!mf?.commitStandardOption?.(hCtx, opt, actTrig)) return;
selM = kbdI = idx; selEf = nEf; subOpen = false;
if (nm.efforts.length > 1) remEf.set(nm.id, selEf);
finSel();
}
function selPlanner(pIdx) {
if (pIdx < 0 || pIdx >= plFams.length) return;
if (isLocked(actTrig, hCtx)) { close(false); return; }
const oI = cat.findIndex((m) => m.isOrchEntry), oM = oI >= 0 ? cat[oI] : cat[selM], fam = plFams[pIdx];
const nEf = pickEf(fam), opt = (fam.optionsByEffort && fam.optionsByEffort[nEf]) || fam.defaultOption;
if (!mf?.commitOrchestratorPlanner?.(hCtx, oM, opt, actTrig)) return;
if (oI >= 0) selM = kbdI = oI;
selP = pIdx; selEf = nEf;
if (fam.efforts.length > 1) remEf.set(fam.id, selEf);
finSel();
}
function selEffort(ef, forceO) {
if (isLocked(actTrig, hCtx)) { close(false); return; }
const oI = cat.findIndex((m) => m.isOrchEntry), useO = Boolean(forceO || cat[selM]?.isOrchEntry) && plFams.length > 0;
const own = useO ? (plFams[selP] || plFams[0]) : efOwner();
if (!own?.efforts?.includes(ef)) return;
const opt = (own.optionsByEffort && own.optionsByEffort[ef]) || own.defaultOption;
const ok = useO ? Boolean(mf?.commitOrchestratorPlanner?.(hCtx, oI >= 0 ? cat[oI] : cat[selM], opt, actTrig))
: Boolean(mf?.commitStandardOption?.(hCtx, opt, actTrig));
if (!ok) return;
if (useO && oI >= 0) selM = kbdI = oI;
selEf = ef; remEf.set(own.id, ef); finSel();
}
function addPoolHead(par, pk, sp, qMap) {
const meta = POOL_TITLES[pk] || POOL_TITLES.other;
const hd = ap(mk(doc, 'div', sp ? 'ag-br-mp-pool-head is-spaced' : 'ag-br-mp-pool-head', null, { 'data-pool': pk }), mk(doc, 'span', 'ag-br-mp-pool-title', meta.title));
const qi = qMap && qMap[pk];
if (qi && qi.text) {
const fill = mk(doc, 'span', 'ag-br-mp-pool-fill');
fill.style.width = `${Math.max(0, Math.min(100, qi.pct))}%`;
ap(hd, ap(mk(doc, 'span', 'ag-br-mp-pool-quota'), mk(doc, 'span', null, qi.text), ap(mk(doc, 'span', 'ag-br-mp-pool-bar'), fill)));
}
ap(par, hd); return hd;
}
function mkRow(cls, attrs, kind, lbl, tag, chev, onClick) {
const row = mk(doc, 'button', cls, null, { type: 'button', role: 'option', ...attrs });
const tSpan = mk(doc, 'span', 'ag-br-mp-tag', tag || '');
ap(row,
ap(mk(doc, 'span', 'ag-br-mp-row-left'), mkIcon(doc, kind || 'gemini', 'ag-br-mp-icon'), mk(doc, 'span', 'ag-br-mp-row-name', lbl)),
ap(mk(doc, 'span', 'ag-br-mp-row-right'), tSpan,
chev ? mkBadge(doc, 'ag-br-mp-chevron', '12', 'M5.2 3.2L9 7L5.2 10.8', '1.5') : null,
mkBadge(doc, 'ag-br-mp-check', '13', 'M2.6 7.3L5.6 10.3L11.5 4.1', '1.75')));
row.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); onClick(); });
return { b: row, t: tSpan };
}
function buildSub() {
if (!plFams.length) return null;
const card = mk(doc, 'div', 'ag-br-orch-subcard', null, { [OW]: '1', 'data-testid': 'borealis-orchestrator-subcard', role: 'region', 'aria-label': 'Orchestrator Planner Picker', 'data-open': '0' });
const badge = mk(doc, 'span', 'ag-br-orch-badge');
const list = mk(doc, 'div', 'ag-br-orch-list ag-br-mp-list', null, { role: 'listbox' });
const oM = mk(doc, 'div', 'ag-br-orch-mercury'), oR = [];
ap(list, oM);
for (let i = 0; i < plFams.length; i += 1) {
const f = plFams[i], rec = mkRow('ag-br-mp-row ag-br-orch-row', { 'data-planner-id': f.id }, f.icon, f.name, f.efforts.length > 1 ? `${f.efforts.length} 档` : '标准', false, () => selPlanner(i));
ap(list, rec.b); oR.push(rec);
}
ap(card, ap(mk(doc, 'div', 'ag-br-orch-head'), mk(doc, 'span', 'ag-br-orch-title', '规划模型 · Planner'), badge), list);
ap(doc.body || doc.documentElement, card);
return { card, badge, oM, oR };
}
function buildShell() {
if (!portal || !cat.length) return;
const top = mk(doc, 'div', 'ag-br-mp-sheet-top', null, { role: 'listbox', 'aria-label': 'Borealis Model Picker' });
const mer = mk(doc, 'div', 'ag-br-mp-mercury'), rows = [], ph = new Map();
ap(top, mer);
const qMap = mods.prismCompat?.readLiveQuotas?.(actTrig) || { gemini: null, partner: null };
let lPool = '';
for (let i = 0; i < cat.length; i += 1) {
const m = cat[i], pk = m.pool || 'gemini';
if (pk !== lPool) { ph.set(pk, addPoolHead(top, pk, lPool !== '', qMap)); lPool = pk; }
const rec = mkRow(m.isOrchEntry ? 'ag-br-mp-row is-orch-entry' : 'ag-br-mp-row', { 'data-model-id': m.id },
m.icon, m.name, m.tag, Boolean(m.isOrchEntry && plFams.length), () => selModel(i, true));
ap(top, rec.b); rows.push(rec);
}
const eT = mk(doc, 'span', null, '推理深度'), eH = mk(doc, 'span');
const { st: eS, segs: eG } = mkRail((ef) => selEffort(ef, false));
const bot = ap(mk(doc, 'div', 'ag-br-mp-sheet-bot'), ap(mk(doc, 'div', 'ag-br-mp-effort-head'), eT, eH), eS);
ap(portal, top, bot);
const sp = buildSub();
sub = sp?.card || null;
dom = { top, bot, mer, rows, ph, eT, eH, eS, eG, oB: sp?.badge || null, oM: sp?.oM || null, oR: sp?.oR || null };
}
const discObs = () => { if (pRaf) { root.cancelAnimationFrame?.(pRaf); pRaf = 0; } try { tRo?.disconnect?.(); } catch {} tRo = null; };
const tearNow = () => {
discObs();
if (cTm) { root.clearTimeout?.(cTm); cTm = 0; }
for (const d of Array.from(deadPortals)) rm(d);
deadPortals.clear(); rm(portal); rm(sub); portal = sub = dom = null;
};
function close(focusTrig) {
if (!open && !portal && !sub && !actTrig) return;
open = subOpen = false; kbdI = -1; discObs(); clrPush();
ra(doc?.documentElement, 'data-ag-br-mp-open');
if (actTrig) {
try { if (hadExp && prevExp !== null) sa(actTrig, 'aria-expanded', prevExp); else ra(actTrig, 'aria-expanded'); } catch {}
if (focusTrig) actTrig.focus?.();
}
actTrig = prevExp = hCtx = null; hadExp = false;
const dl = [portal, sub].filter(Boolean);
portal = sub = dom = null;
if (!dl.length) return;
for (let i = 0; i < dl.length; i += 1) sa(dl[i], 'data-open', '0');
if (typeof root.setTimeout === 'function') {
for (let i = 0; i < dl.length; i += 1) deadPortals.add(dl[i]);
if (cTm) { root.clearTimeout?.(cTm); cTm = 0; }
cTm = root.setTimeout(() => { cTm = 0; for (const d of Array.from(deadPortals)) rm(d); deadPortals.clear(); }, 150);
} else for (let i = 0; i < dl.length; i += 1) rm(dl[i]);
}
function tryOpen(trig) {
if (isLocked(trig, null)) { close(false); return false; }
const ctx = mf?.readRealHostModelContext?.(trig, doc) || null;
if (isLocked(trig, ctx)) { close(false); return false; }
const built = mf?.buildCatalogFromFiber?.(ctx) || { models: [], plannerFamilies: [] };
if (!ctx || !built.models.length) {
close(false); passOnce = true;
const cl = () => { try { trig.click(); } catch {} };
if (typeof root.setTimeout === 'function') root.setTimeout(cl, 0); else cl();
return false;
}
if (actTrig) close(false);
tearNow(); closeOthers(ctx);
sa(doc?.documentElement, 'data-ag-br-mp-open', '1');
actTrig = trig; hadExp = Boolean(trig.hasAttribute?.('aria-expanded')); prevExp = hadExp ? ga(trig, 'aria-expanded') : null;
hCtx = ctx; cat = built.models; plFams = built.plannerFamilies;
const m = mf.matchActiveState(ctx, trig, cat, plFams);
selM = kbdI = m.idx; selP = m.pIdx; selEf = m.eff; subOpen = false; open = true;
sa(trig, 'aria-expanded', 'true');
portal = mk(doc, 'div', 'ag-br-mp-portal', null, { [OW]: '1', 'data-testid': 'borealis-model-picker', 'data-open': '0' });
ap(doc.body || doc.documentElement, portal);
buildShell(); syncPortal(true);
if (typeof root.ResizeObserver === 'function') {
try {
tRo = new root.ResizeObserver(schedPos); tRo.observe(trig);
const comp = trig.closest?.('.surface-composer, [data-testid="agent-input-box"]');
if (comp && comp !== trig) tRo.observe(comp);
} catch {}
}
raf(() => { if (portal && open) sa(portal, 'data-open', '1'); });
return true;
}
const findTrig = (ev) => { const t = ev?.target, n = t && typeof t.closest === 'function' ? t : t?.parentNode; return n?.closest?.(TRIGGER_SEL) || null; };
const stopEv = (ev) => { ev.preventDefault?.(); ev.stopPropagation?.(); ev.stopImmediatePropagation?.(); };
const hasMod = (ev) => Boolean(ev.altKey || ev.shiftKey || ev.ctrlKey || ev.metaKey);
const inPopup = (t) => Boolean(t && ((portal && portal.contains(t)) || (sub && sub.contains(t))));
const isPerOn = () => {
const p = root.__agPrismPeriodicPicker;
if (p && typeof p.open === 'function') return p.getStatus?.()?.mode !== 'off';
const st = root.__agPrismPeriodicStub;
return Boolean(st && st.getStatus?.()?.mode !== 'off');
};
const cancelHold = () => { if (!hold) return; if (hold.tm) root.clearTimeout?.(hold.tm); hold = null; };
function openPer(trig, at, pid) {
close(false); supUntil = Date.now() + 500;
const p = root.__agPrismPeriodicPicker;
if (p && typeof p.open === 'function') { try { p.open(trig); } catch {} return; }
try {
root.__agPeriodicPendingOpen = { trigger: trig, pointerDownAt: at, pointerId: pid ?? 1, autoOpen: true };
root.__agPrismSetting?.('{"action":"request-periodic-picker","reason":"pointerdown"}');
} catch {}
}
function onAct(ev, isDn) {
if (dead || (isDn && ev.button != null && ev.button !== 0)) return;
const trig = findTrig(ev);
if (trig) {
if (isLocked(trig, null)) { cancelHold(); close(false); return; }
if (passOnce || hasMod(ev)) { passOnce = false; cancelHold(); close(false); return; }
stopEv(ev);
if (isDn) {
supUntil = Date.now() + 550;
if (isPerOn() && typeof root.setTimeout === 'function') {
cancelHold();
const d = Date.now(), x = Number(ev.clientX) || 0, y = Number(ev.clientY) || 0, p = ev.pointerId;
const st = { t: trig, d, x, y, p, dr: false, fl: false, tm: 0 };
st.tm = root.setTimeout(() => {
if (hold !== st || dead || isLocked(trig, null)) { cancelHold(); return; }
st.tm = 0; st.fl = true; hold = null; openPer(trig, d, p);
}, 420);
hold = st; return;
}
} else if (Date.now() <= supUntil) return;
if (open && actTrig === trig) close(false); else tryOpen(trig);
return;
}
if (open && ev.target && !inPopup(ev.target)) close(false);
}
const onMv = (ev) => {
if (!hold || dead) return;
const dx = (Number(ev.clientX) || 0) - hold.x, dy = (Number(ev.clientY) || 0) - hold.y;
if (dx * dx + dy * dy >= 64) { hold.dr = true; cancelHold(); }
};
const onUp = () => {
clrPush();
const st = hold;
if (!st || dead) return;
cancelHold();
if (st.fl || st.dr || isLocked(st.t, null)) return;
supUntil = Date.now() + 550;
if (open && actTrig === st.t) close(false); else tryOpen(st.t);
};
const onMd = (ev) => {
if (dead || (ev.button != null && ev.button !== 0)) return;
const trig = findTrig(ev);
if (trig && !isLocked(trig, null) && !passOnce && !hasMod(ev)) stopEv(ev);
};
const onKd = (ev) => {
if (dead || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229) return;
if (!open) {
if (hasMod(ev) || (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'ArrowDown')) return;
const trig = findTrig(ev);
if (!trig || isLocked(trig, null)) return;
stopEv(ev); tryOpen(trig); return;
}
if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
if (ev.key === 'Escape' && !ev.shiftKey) { stopEv(ev); close(true); return; }
if (isLocked(actTrig, hCtx)) { close(false); return; }
if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && !ev.shiftKey) {
stopEv(ev); kbdI = (kbdI + (ev.key === 'ArrowDown' ? 1 : -1) + cat.length) % cat.length;
syncPortal(false); dom?.rows?.[kbdI]?.b?.scrollIntoView?.({ block: 'nearest' }); return;
}
if ((ev.key === 'Enter' || ev.key === ' ') && !ev.shiftKey) {
if (kbdI >= 0 && kbdI < cat.length) { stopEv(ev); selModel(kbdI, true); }
return;
}
if (ev.key === 'ArrowRight' && !ev.shiftKey && kbdI >= 0 && cat[kbdI]?.isOrchEntry && plFams.length && !subOpen) {
stopEv(ev); selModel(kbdI, false); return;
}
if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Tab') {
if (ev.key !== 'Tab' && ev.shiftKey) return;
const own = efOwner();
if (!own || own.efforts.length <= 1) return;
stopEv(ev);
const dir = (ev.key === 'ArrowLeft' || (ev.key === 'Tab' && ev.shiftKey)) ? -1 : 1;
selEffort(own.efforts[(Math.max(0, own.efforts.indexOf(selEf)) + dir + own.efforts.length) % own.efforts.length], false);
}
};
const onSc = (ev) => { if (open && !(ev?.target && inPopup(ev.target))) schedPos(); };
const caps = [
['pointerdown', (e) => onAct(e, true)], ['pointermove', onMv], ['pointerup', onUp],
['pointercancel', () => { clrPush(); cancelHold(); }], ['mousedown', onMd], ['click', (e) => onAct(e, false)], ['keydown', onKd],
];
const bind = (add) => {
const fn = add ? 'addEventListener' : 'removeEventListener';
for (let i = 0; i < caps.length; i += 1) host?.[fn]?.(caps[i][0], caps[i][1], true);
doc?.[fn]?.('scroll', onSc, true);
root[fn]?.('resize', schedPos, add ? { passive: true } : undefined);
root[fn]?.('ag-borealis-sidebar-toggle', schedPos);
};
bind(true); syncTriggerIcons();
return {
isOpen: () => open,
refreshPolarity() { syncTriggerIcons(); if (open) { if (isLocked(actTrig, hCtx)) close(false); else syncPortal(false); } },
getDebugState: () => ({
open, orchSubcardOpen: subOpen, catalogCount: cat.length, plannerCount: plFams.length,
selectedModelIdx: selM, selectedPlannerIdx: selP, selectedEffort: selEf, kbdFocusIdx: kbdI, styledTriggers: trigIcons.size,
}),
close,
destroy() {
dead = true; cancelHold(); close(false); tearNow();
ra(doc?.documentElement, 'data-ag-br-mp-open');
open = false; remEf.clear();
for (const [t, rec] of trigIcons.entries()) { try { ra(t, 'data-ag-br-trig-icon'); rm(rec.e); } catch {} }
trigIcons.clear();
for (const o of hidIcons) { try { ra(o, 'data-ag-br-orig-trig-icon'); } catch {} }
hidIcons.clear(); bind(false);
},
};
}
mods.createModelPickerController = createModelPickerController;
})(typeof window !== 'undefined' ? window : globalThis);
