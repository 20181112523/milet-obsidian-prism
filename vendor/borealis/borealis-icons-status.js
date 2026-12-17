(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

const SVG_NS = 'http://www.w3.org/2000/svg';
const A = (s) => 'data-ag-br-' + s, T = (s) => `[data-testid="${s}"]`, BR = (s) => 'data-ag-borealis-' + s, CS = (s) => 'data-ag-cs-' + s;
const OWNED = 'data-ag-prism-theme-pack-owned', OWN_S = `[${OWNED}="1"]`, KIT_SVG = A('kit-svg'), REP_SP = A('status-replaced');
const ROW_ACT = A('row-active-status'), ROW_TM = A('row-time'), M_RDY = A('mercury-ready');
const WS_HI = A('ws-highlight'), SET_OP = A('settings-open'), SET_AV = A('settings-avatar');
const R_TIP = A('rail-tip'), R_TIER = A('rail-tier'), COL_A = BR('sidebar-collapsed');
const CS_COL = CS('sidebar-collapsed'), CS_RES = CS('resizing'), CS_BLUR = CS('win-blur'), CS_MOT = CS('motion'), CS_IGRM = CS('ignore-rm'), ROW_ERR = CS('row-error'), ROW_RUN = CS('row-running');
const BR_HOME = BR('home-active'), BR_MOT = BR('motion'), AG_ST = 'data-agent-state', DSEL = 'data-selected', DACT = 'data-active', SUB_RUN = 'data-ag-sub-running';
const PP_W = 'data-ag-pp-waiting', PP_Q = 'data-ag-pp-question', PP_A = 'data-ag-pp-approval', DST_A = 'data-status', AL = 'aria-label';
const VIS = 'data-visible', DST = 'data-state', AEXP = 'aria-expanded', AHID = 'aria-hidden', TID = 'data-testid', DINST = 'data-instant';
const SLOT_CLS = 'ag-br-status-slot', SLOT_S = '.' + SLOT_CLS, PP = 'ag-prism-part-', RL = 'ag-br-rail-', SS = 'data-sidebar-section-';

const ROW_SB = T('conversation-row-sidebar'), ROW_PP = `.${PP}conv-row`, PROJ_HDR = T('project-header');
const TOGGLE_SEL = `${T('sidebar-toggle')},${T('toggle-sidebar-button')}`, SET_SEL = `${T('settings-button')},${T('open-settings-button')}`;
const LIST_SEL = T('conversation-list-sidebar'), SB_ROOT = `${T('sidebar-split')}>div:first-child`;
const ACT_ROW = `${ROW_SB}[${DSEL}="true"],.agy-sidebar-row[${DSEL}="true"],${ROW_PP}[${DSEL}="true"],${ROW_PP}.is-active`;
const SP_LOAD = T('status-loading-spinner'), SP_TASK = T('status-task-running'), SP_TRUN = T('task-running-spinner');
const NAT_SP = `${SP_LOAD},${SP_TASK},${SP_TRUN}`, OV_BG = T('background-task-row');
const OV_ROOT = `${T('overview-panel')},[data-side-panel-body]`, OV_SP = `${NAT_SP},${OV_BG} .animate-spin`, OV_BGR = `${OV_BG}[${SUB_RUN}="1"]`;
const HC_SEL = '[data-hover-card-popup],[data-radix-popper-content-wrapper]', HC_SP = `${NAT_SP},[${AG_ST}-dot],.animate-spin`;
const NAT_DOT = `.ag-pp-ud,.ag-prism-sb-amber,[${AG_ST}-dot],[${TID}*="unread" i],[${TID}*="status-dot" i]`;
const WAIT_Q = `svg:not([${KIT_SVG}="1"]),[${AG_ST}],[${DST_A}],.ag-prism-sb-amber,[${TID}],[${AL}],[title]`;
const LIST_ATTRS = [DSEL, DACT, 'class', ROW_RUN, SUB_RUN, ROW_ERR, AG_ST, DST_A, PP_W, PP_Q, PP_A, AL, 'title'];
const W_APPR = /approval|approve|confirm|permission|action.?required|input.?needed|\bwaiting\b|\bpending\b|等待|审批|批准|确认|待处理|拦截/i;
const W_QUES = /question|reply|\bask\b|提问|回复|追问/i;
const R_TIP_S = `.${RL}mono-btn,${T('new-conversation-button')},${T('automations-button')},${T('plugins-button')},${SET_SEL},.ag-cs-sb-more-btn`;
const SET_DLG = '#ag-br-qs-popover[data-open="true"],[data-ag-cs-settings-dlg="1"],div[role="dialog"][aria-label*="Settings" i],div[role="dialog"][aria-label*="设置"]';
const CLK_SYNC = `${TOGGLE_SEL},${ROW_SB},${ROW_PP},${PROJ_HDR},.${PP}proj-btn,${SET_SEL}`;
const AUX_OPEN = `${T('toggle-aux-sidebar')},${T('toggle-overview-panel')},${T('side-question-toolbar-button')},${T('overview-panel-row-review-detail')},${T('changed-files-card-review')},${T('borealis-completion-badge')}`;
const WS_ATTRS = ['data-project-id', `${SS}drop-id`, `${SS}id`, 'data-workspace-id', 'data-path'];
const TIME_RE = /^(?:刚刚|now|\d+\s*(?:s|m|h|d|w|mo|y|秒|分|分钟|小时|天|周|个月|年))$/i, RM_RE = /^(?:standard|ultra)$/;
const TRANK = { none: 0, unread: 1, waiting: 2, running: 3, error: 4 };
const ST_LBL = { thinking: ['正在思考', 'Thinking'], task: ['后台任务运行中', 'Running task'], approval: ['等待你的批准', 'Waiting for approval'], question: ['等待你的回复', 'Waiting for reply'], error: ['执行异常 · 点击查看', 'Needs attention'], 'done-unread': ['已完成 · 未读', 'Completed · Unread'], settling: ['正在收尾', 'Finishing up'] };
const TIER_LBL = { running: ['运行中', 'Running'], waiting: ['待处理', 'Waiting'], error: ['异常', 'Error'], unread: ['未读', 'Unread'] };
const RAIL_LBL = { 'new-conversation-button': ['新建会话', 'New conversation'], 'automations-button': ['自动化', 'Automations'], 'plugins-button': ['插件', 'Plugins'], 'settings-button': ['设置', 'Settings'], 'open-settings-button': ['设置', 'Settings'] };

const ga = (n, k) => n?.getAttribute?.(k) ?? null, g1 = (n, k) => ga(n, k) === '1', hasC = (n, c) => Boolean(n?.classList?.contains?.(c));
const sa = (n, k, v) => { try { n?.setAttribute?.(k, String(v)); } catch {} }, ra = (n, k) => { try { n?.removeAttribute?.(k); } catch {} };
const qs = (n, s) => { try { return n?.querySelector?.(s) || null; } catch { return null; } }, qsa = (n, s) => { try { return n?.querySelectorAll?.(s) || []; } catch { return []; } };
const cl = (n, s) => { try { return n?.closest?.(s) || null; } catch { return null; } }, rm = (n) => { try { n?.remove?.(); } catch {} }, ok = (fn) => { try { return fn(); } catch { return null; } };
const off = (o) => ok(() => o?.disconnect?.()), dead = (n) => !n || n.isConnected === false;
const app = (p, ...cs) => { for (const c of cs) if (c) p?.appendChild?.(c); return p; };
const isSel = (el) => ga(el, DSEL) === 'true' || g1(el, DACT) || hasC(el, 'is-active');
const toTier = (st) => (st === 'error' ? 'error' : (st === 'thinking' || st === 'task' || st === 'settling') ? 'running' : (st === 'approval' || st === 'question') ? 'waiting' : st === 'done-unread' ? 'unread' : 'none');
const isZh = (doc) => String(doc?.documentElement?.lang || '').toLowerCase().startsWith('zh') || /[\u4e00-\u9fff]/.test(String(qs(doc, T('new-conversation-button'))?.textContent || ''));
const fmtLbl = (st, ms, zh) => { const p = ST_LBL[st]; return !p ? '' : (st === 'thinking' || st === 'task' ? `${p[zh ? 0 : 1]} · ${Math.max(0.1, ms / 1000).toFixed(1)}s` : p[zh ? 0 : 1]); };
const mk = (doc, tag, cls, attrs, own) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (own) sa(el, OWNED, '1'); if (attrs) for (const [k, v] of Object.entries(attrs)) sa(el, k, v); return el; };
const mkSvg = (doc, tag, attrs) => { const n = typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag); if (attrs) for (const [k, v] of Object.entries(attrs)) sa(n, k, v); return n; };
const tagKit = (n) => { if (!n) return; if (String(n.tagName || '').toLowerCase() === 'svg') sa(n, KIT_SVG, '1'); for (const s of qsa(n, 'svg')) sa(s, KIT_SVG, '1'); };
const isEdit = (el) => Boolean(el && (/^(?:INPUT|TEXTAREA|SELECT)$/i.test(String(el.tagName || '')) || ga(el, 'contenteditable') === 'true' || cl(el, '[contenteditable="true"],[data-lexical-editor="true"]')));
const cleanId = (v) => { const s = String(v || '').trim(); return !s || s === 'main-section-header' || s === 'standalone' ? '' : s; };
const wsName = (h) => String((qs(h, `${T('project-header-label')},.${PP}proj-name`) || h)?.textContent || '').trim().replace(/\s+/g, ' ');
const isRedDoc = (h, d, s, f) => {
 if (d || s || f() || ga(h, BR_MOT) === 'off' || ga(h, CS_MOT) === 'off' || g1(h, CS_BLUR)) return true;
 if (g1(h, CS_IGRM) || ga(h, BR_MOT) === 'full' || RM_RE.test(String(ga(h, CS_MOT) || ''))) return false;
 return Boolean(ok(() => typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches));
};
function wsId(h) { for (let c = h, d = 0; d < 7 && c; d += 1, c = c.parentElement || c.parentNode) { for (const k of WS_ATTRS) { const v = cleanId(ga(c, k)); if (v) return v; } if (ga(c, TID) === 'conversation-list-sidebar') break; } return ''; }

function inEx(el, stop) {
 for (let c = el; c && c !== stop; c = c.parentElement || c.parentNode) if (g1(c, OWNED) || hasC(c, SLOT_CLS) || hasC(c, 'agy-row-actions') || hasC(c, 'ag-br-kit-icon')) return true;
 return false;
}

function detectWaiting(row) {
 let kind = ''; const nodes = [];
 if (g1(row, PP_Q) || ga(row, DST_A) === 'question') kind = 'question';
 if (g1(row, PP_W) || g1(row, PP_A) || ga(row, DST_A) === 'approval' || ga(row, AG_ST) === 'waiting') kind = 'approval';
 for (const el of qsa(row, WAIT_Q)) {
  if (!el || g1(el, KIT_SVG) || g1(el, OWNED) || inEx(el, row)) continue;
  const cls = String(ga(el, 'class') || el.className || ''), sig = `${ga(el, TID) || ''} ${ga(el, AL) || ''} ${ga(el, 'title') || ''} ${ga(el, AG_ST) || ''} ${ga(el, DST_A) || ''}`;
  const hit = /lucide-(?:circle-help|help-circle|message-circle-question)\b/i.test(cls) || W_QUES.test(sig) ? 'question'
   : (hasC(el, 'ag-prism-sb-amber') || /lucide-(?:shield-alert|shield-question|hand|bell-ring|alert-circle)\b/i.test(cls) || W_APPR.test(sig) ? 'approval' : '');
  if (!hit) continue;
  if (hit === 'approval' || !kind) kind = hit;
  const p = el.parentElement;
  nodes.push(String(el.tagName || '').toLowerCase() === 'svg' && p && p !== row && !String(p.textContent || '').trim() && !inEx(p, row) ? p : el);
 }
 return { kind, nodes };
}

function inferState(row, sp, prev, flags, w) {
 if (g1(row, ROW_ERR) || qs(row, `[${AG_ST}="error"],[${DST_A}="error"]`)) return 'error';
 if (flags?.amber || w?.kind === 'approval') return 'approval';
 if (w?.kind === 'question') return 'question';
 if (g1(row, ROW_RUN) || Boolean(sp)) {
  return ga(sp, TID) === 'status-task-running' || g1(row, SUB_RUN) || qs(row, `[${SUB_RUN}="1"],${OV_BG},${SP_TASK}`) ? 'task' : 'thinking';
 }
 if (prev === 'thinking' || prev === 'task') return 'begin-settle';
 if (prev === 'settling') return 'keep-settling';
 const sel = isSel(row);
 return flags?.unread && !sel ? 'done-unread' : (prev === 'done-unread' && !sel ? 'done-unread' : 'idle');
}

function createIconsStatusController(doc, opts) {
 const isSuspFn = typeof opts?.isSuspended === 'function' ? opts.isSuspended : () => false;
 let deadF = false, pol = 'dark', sus = false, col = false, rInit = false, lHome = false;
 let lDirty = true, pDirty = true, eng = null, wid = 1, rSig = '', pKey = '', pCss = '', uAv = null;
 let rBox = null, mPill = null, mList = null, lRow = null;
 let mRaf = 0, pRaf = 0, expT = 0, locT = 0, tipT = 0, hiT = 0, auxT = 0, hcT = 0, hcT2 = 0;
 let tipEl = null, tipTxt = null, tipAnc = null, tipM = '', tipSv = null, hiEl = null;
 let obsTb = null, hObs = null, tObs = null, lRo = null, lObs = null, oList = null, bObs = null;
 let wExp = true, mColAt = 0, auxU = 0, auxC = 0, gClk = false;

 const mCar = new Map(), mAv = new Map(), slots = new Map(), pIds = new Set();
 const repSp = new Set(), mRows = new Set(), mTms = new Set();
 const rowIds = new WeakMap(), slotTid = new WeakMap(), lsns = [];

 const kitOf = () => root.__agPrismBorealisKitEngine || null, de = () => doc?.documentElement;
 const isHome = () => g1(de(), BR_HOME), isRed = () => isRedDoc(de(), deadF, sus, isSuspFn);
 const isNatMo = typeof root.MutationObserver === 'function' && /\[native code\]/.test(String(root.MutationObserver));
 const isColNow = () => { const h = de(); return Boolean(h && (g1(h, CS_COL) || ga(qs(doc, TOGGLE_SEL), AEXP) === 'false')); };
 const isFn = (v) => typeof v === 'function';
 const mkObs = (el, o, fn) => (isFn(root.MutationObserver) && el ? ok(() => { const x = new root.MutationObserver(fn); x.observe(el, o); return x; }) : null);
 const hideSp = (el) => { if (!el) return; if (!g1(el, REP_SP)) sa(el, REP_SP, '1'); ok(() => el.style?.setProperty?.('display', 'none', 'important')); repSp.add(el); };
 const clrT = (t) => { if (t) root.clearTimeout?.(t); return 0; }, setT = (fn, ms) => (isFn(root.setTimeout) ? root.setTimeout(fn, ms) : (fn(), 0));

 function pruneRefs() {
  for (const [k, v] of Array.from(mCar.entries())) if (dead(k) || dead(v)) { rm(v); mCar.delete(k); }
  for (const [k, v] of Array.from(mAv.entries())) if (dead(k) || dead(v.wrap)) { rm(v.wrap); mAv.delete(k); }
  for (const s of [repSp, mRows, mTms]) for (const el of Array.from(s)) if (dead(el)) s.delete(el);
  if (lRow?.isConnected === false) { lRow = null; pKey = ''; }
  if (tipAnc?.isConnected === false) hideTip();
  if (hiEl?.isConnected === false) hiEl = null;
 }

 function syncAvatars(sc) {
  sc = sc || doc;
  if (!sc?.querySelectorAll) return;
  const up = mods.userProfile?.getProfile?.(doc), hid = Boolean(up?.privacyHidden);
  const url = hid ? '' : String(up?.effectiveAvatarUrl || ''), ch = hid ? 'U' : String(up?.initial1 || up?.initials || 'A'), tone = hid || !(up?.name || up?.email) ? '' : String(up?.tone || '');
  for (const btn of qsa(sc, SET_SEL)) {
   if (!btn || cl(btn, OWN_S)) continue;
   let r = mAv.get(btn);
   if (!r || dead(r.wrap) || r.wrap.parentNode !== btn) {
    if (r?.wrap) rm(r.wrap);
    const wrap = mk(doc, 'span', 'ag-br-settings-avatar', { [AHID]: 'true' }, 1);
    const img = mk(doc, 'img', 'ag-br-settings-av-img', { alt: '', referrerpolicy: 'no-referrer' });
    img.addEventListener?.('error', () => ra(wrap, 'data-has-img'));
    const core = mk(doc, 'span', 'ag-br-settings-av-core');
    app(wrap, img, core);
    sa(btn, SET_AV, '1'); ra(btn, 'data-ag-br-icon-swapped');
    for (const k of qsa(btn, '.ag-br-kit-icon')) rm(k);
    if (btn.firstChild) btn.insertBefore(wrap, btn.firstChild); else btn.appendChild(wrap);
    r = { wrap, img, core, n: -1, ch: '', tone: null, url: null }; mAv.set(btn, r);
   }
   const cLen = btn.children ? btn.children.length : -1;
   if (r.n !== cLen) {
    for (const k of qsa(btn, '.ag-br-kit-icon')) rm(k);
    for (const s of qsa(btn, 'svg')) if (!g1(s, KIT_SVG) && !cl(s, OWN_S)) hideSp(s);
    r.n = btn.children ? btn.children.length : -1;
   }
   if (r.ch !== ch) { r.core.textContent = ch; r.ch = ch; }
   if (r.tone !== tone) { const cs = r.core.style; ok(() => tone ? (cs?.setProperty?.('--av-bg', tone), cs?.setProperty?.('--av-fg', '#fff')) : (cs?.removeProperty?.('--av-bg'), cs?.removeProperty?.('--av-fg'))); r.tone = tone; }
   if (r.url !== url) { if (url) { sa(r.img, 'src', url); sa(r.wrap, 'data-has-img', '1'); } else { ra(r.wrap, 'data-has-img'); ra(r.img, 'src'); } r.url = url; }
  }
 }

 function syncCarets(sc) {
  sc = sc || doc; const kit = kitOf();
  if (!sc?.querySelectorAll) return;
  for (const btn of qsa(sc, SET_SEL)) {
   if (!btn || mCar.has(btn) || cl(btn, OWN_S)) continue;
   const cSvg = ok(() => kit?.iconChevronDown?.(12)) || app(mkSvg(doc, 'svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), mkSvg(doc, 'path', { d: 'M6 9l6 6 6-6' }));
   tagKit(cSvg);
   const caret = app(mk(doc, 'span', 'ag-br-settings-caret', { [AHID]: 'true' }, 1), cSvg);
   btn.appendChild(caret); mCar.set(btn, caret);
  }
 }

 function syncCaretSt() {
  if (!mCar.size || !doc) return;
  const open = ga(doc.getElementById?.('ag-br-qs-popover'), 'data-open') === 'true' || Boolean(qs(doc, SET_DLG));
  for (const btn of mCar.keys()) {
   if (open || ga(btn, AEXP) === 'true' || ga(btn, DST) === 'open') { if (!g1(btn, SET_OP)) sa(btn, SET_OP, '1'); }
   else if (btn.hasAttribute?.(SET_OP)) ra(btn, SET_OP);
  }
 }

 const rowTid = (el, pfx) => {
  const cid = ga(el, 'data-cascade-id') || ga(el, 'data-conversation-id') || ga(el, 'data-conv-id');
  if (cid) return `${pfx}:${cid}`;
  let id = rowIds.get(el); if (!id) { id = `${pfx}:w${wid++}`; rowIds.set(el, id); }
  return id;
 };

 function syncRowAttr(row, st) {
  if (!row?.setAttribute) return;
  if (st && st !== 'idle') {
   sa(row, ROW_ACT, '1'); mRows.add(row);
   for (const el of qsa(row, 'span,time')) {
    if (!el || g1(el, ROW_TM) || el.children?.length > 0 || inEx(el, row) || cl(el, '.agy-row-shortcut-badge')) continue;
    const t = String(el.textContent || '').trim();
    if (t && t.length <= 10 && TIME_RE.test(t)) { sa(el, ROW_TM, '1'); mTms.add(el); }
   }
  } else { if (g1(row, ROW_ACT)) ra(row, ROW_ACT); mRows.delete(row); }
 }

 const unreg = (e, tid, rec) => {
  const r = rec || slots.get(tid) || null;
  ok(() => { if (e?.unregisterThread) e.unregisterThread(tid); else if (e) { e.setThreadState?.(tid, 'idle'); const x = e.entries?.get?.(tid); if (x) { ok(() => e.clearSettleTimer?.(x)); x.canvas = x.ctx = x.slotEl = null; e.entries.delete(tid); } e.syncRafLoop?.(); } });
  if (r?.slot) { if (tipAnc === r.slot) hideTip(); rm(r.slot); }
  if (r?.host) syncRowAttr(r.host, 'idle');
  slots.delete(tid);
 };

 const ensureEng = () => {
  if (eng || deadF) return eng;
  const kit = kitOf();
  if (typeof kit?.SidebarStatusEngine !== 'function') return null;
  eng = ok(() => new kit.SidebarStatusEngine({
   theme: pol, isReducedMotion: isRed,
   onSettleComplete(tid) {
    if (deadF || !eng) return;
    const rec = slots.get(tid);
    if (!rec || dead(rec.host) || isSel(rec.host)) return unreg(eng, tid, rec);
    eng.setThreadState(tid, 'done-unread'); rec.state = 'done-unread'; syncRowAttr(rec.host, 'done-unread');
   },
  }));
  ok(() => eng?.refreshReducedMotion?.());
  return eng;
 };

 const hideNat = (host, kept, wn) => {
  const ex = `${SLOT_S},.agy-row-actions,${OWN_S}`;
  for (const s of qsa(host, `${NAT_SP},.${PP}spinner,.ag-prism-sb-spin,${NAT_DOT}`)) if (s && s !== kept && !cl(s, ex)) hideSp(s);
  for (const d of qsa(host, '.bg-emerald-500,.bg-green-500,.bg-amber-500')) if (d && d !== kept && !String(d.textContent || '').trim() && !cl(d, ex)) hideSp(d);
  if (wn) for (const n of wn) if (n && n !== kept) hideSp(n);
 };

 function ensureSlot(tid, host, sp, e, wn) {
  let rec = slots.get(tid);
  if (!rec || !rec.slot || rec.host !== host) {
   if (rec?.slot) { if (tipAnc === rec.slot) hideTip(); rm(rec.slot); }
   const slot = mk(doc, 'span', SLOT_CLS, { [TID]: 'borealis-status-badge', [DST]: 'idle', [AHID]: 'true' }, 1);
   rec = { host, slot, state: 'idle', startedAt: Date.now() };
   slots.set(tid, rec); slotTid.set(slot, tid); e.registerThread(tid, slot, 'idle');
  }
  const anc = sp?.parentNode ? sp : (wn?.[0]?.parentNode ? wn[0] : null);
  if (anc) { hideSp(anc); hideNat(host, anc, wn); if (rec.slot.parentNode !== anc.parentNode) anc.parentNode.insertBefore(rec.slot, anc); }
  else { hideNat(host, null, wn); const last = host.lastElementChild, target = qs(host, `.${PP}conv-meta`) || (last && String(last.className || '').includes('shrink-0') ? last : host); if (rec.slot.parentNode !== target) target.appendChild(rec.slot); }
  return rec;
 }

 function applyStatus(tid, row, sp, e, flags) {
  const w = detectWaiting(row), prev = e.getThreadState(tid), des = inferState(row, sp, prev, flags, w);
  if (des === 'idle') { if (slots.has(tid) || e.entries?.has?.(tid)) unreg(e, tid, slots.get(tid)); return syncRowAttr(row, 'idle'); }
  const rec = ensureSlot(tid, row, sp, e, w.nodes);
  let fs = prev;
  if (des === 'begin-settle') { e.beginSettle(tid, prev === 'task' ? 'task' : 'thinking'); fs = 'settling'; }
  else if (des !== 'keep-settling' && des !== prev) { e.setThreadState(tid, des); fs = des; if (des === 'thinking' || des === 'task') rec.startedAt = Date.now(); }
  rec.state = fs; syncRowAttr(row, fs);
 }

 function syncStatuses(list) {
  const e = ensureEng();
  if (!e || !doc?.querySelectorAll) return;
  const alive = new Set(), sbSc = list || doc;
  const skipSb = !lDirty && isNatMo && Boolean(lObs && list && list === oList && !qs(doc, '.ag-prism-sb-row'));
  if (skipSb) {
   for (const [tid, rec] of slots.entries()) if (/^(?:sb|pp|st):/.test(tid) && !dead(rec.host) && !dead(rec.slot)) alive.add(tid);
  } else {
   lDirty = false;
   const scan = (sc, sel, pfx, spSel, fn) => { for (const r of qsa(sc, sel)) { const tid = rowTid(r, pfx); alive.add(tid); applyStatus(tid, r, qs(r, spSel), e, fn ? fn(r) : null); } };
   scan(sbSc, ROW_SB, 'sb', NAT_SP, (r) => ({ unread: Boolean(qs(r, `[${TID}*="unread" i],.bg-emerald-500,.bg-green-500`)) }));
   scan(sbSc, ROW_PP, 'pp', `.${PP}spinner`, (r) => ({ unread: Boolean(qs(r, '.ag-pp-ud')) }));
   scan(doc, '.ag-prism-sb-row', 'st', '.ag-prism-sb-spin', (r) => ({ amber: Boolean(qs(r, '.ag-prism-sb-amber')) }));
  }

  const setSt = (tid, host, sp, kind, wn) => { alive.add(tid); const r = ensureSlot(tid, host, sp, e, wn); if (e.getThreadState(tid) !== kind) { e.setThreadState(tid, kind); r.startedAt = Date.now(); } r.state = kind; };
  const hasSwarm = (h) => g1(h, A('swarm-glyph')) || Boolean(ga(h, A('member-kind'))) || Boolean(qs(h, `.ag-br-swarm-glyph,.ag-br-swarm-glyph-slot,${T('borealis-swarm-glyph')},[${A('swarm-glyph')}]`)) || (ga(h, TID) === 'subagent-node' && (typeof mods.createSessionMastheadController === 'function' || typeof mods.createSwarmGlyphsController === 'function'));
  const isTask = (sp, h) => { const t = ga(sp, TID); return t === 'status-task-running' || t === 'task-running-spinner' || ga(h, TID) === 'background-task-row'; };
  for (const ov of qsa(doc, OV_ROOT)) {
   for (const sp of qsa(ov, OV_SP)) {
    if (!sp || cl(sp, `${ROW_SB},${SLOT_S},${OWN_S},.agy-hover-actions`)) continue;
    const host = cl(sp, `${T('subagent-node')},${T('running-row')},${OV_BG}`) || sp.parentElement;
    if (!host) continue;
    if (hasSwarm(host)) { hideSp(sp); continue; }
    setSt(rowTid(host, 'ov'), host, sp, isTask(sp, host) ? 'task' : 'thinking', null);
   }
   for (const row of qsa(ov, OV_BGR)) {
    if (!row || cl(row, ROW_SB)) continue;
    const tid = rowTid(row, 'ov');
    if (alive.has(tid)) continue;
    let sp = qs(row, `${NAT_SP},.animate-spin`);
    if (!sp) for (const sv of qsa(row, 'svg')) if (!g1(sv, KIT_SVG) && !cl(sv, `${SLOT_S},${OWN_S},.agy-hover-actions,button`)) { sp = sv; break; }
    if (sp) setSt(tid, row, sp, 'task', null);
   }
  }
  for (const hc of qsa(doc, HC_SEL)) {
   for (const sp of qsa(hc, HC_SP)) {
    if (!sp || cl(sp, `${SLOT_S},${OWN_S}`)) continue;
    if (sp.hasAttribute?.(`${AG_ST}-dot`) && cl(sp.parentElement, NAT_SP)) { hideSp(sp); continue; }
    const host = cl(sp, `${ROW_SB},${T('subagent-node')},${T('running-row')},${OV_BG}`) || sp.parentElement;
    if (!host) continue;
    const stA = ga(sp, AG_ST) || ga(host, AG_ST) || '', w = detectWaiting(host);
    setSt(rowTid(sp, 'hc'), host, sp, stA === 'error' ? 'error' : (w.kind || (stA === 'waiting' ? 'approval' : (isTask(sp, host) ? 'task' : 'thinking'))), w.nodes);
   }
  }
  for (const [tid, rec] of Array.from(slots.entries())) if (!alive.has(tid) || dead(rec.host) || dead(rec.slot)) unreg(e, tid, rec);
  if (e.entries?.entries) for (const [tid, x] of Array.from(e.entries.entries())) if (!slots.has(tid) || dead(x?.slotEl)) unreg(e, tid, slots.get(tid) || null);
 }

 const restTip = () => { if (tipSv) { sa(tipSv[0], 'title', tipSv[1]); tipSv = null; } };
 const stopTip = () => { if (tipT) { root.clearInterval?.(tipT); tipT = 0; } };
 const hideTip = () => { stopTip(); restTip(); tipAnc = null; tipM = ''; if (tipEl) sa(tipEl, VIS, '0'); };

 function resRailTip(el) {
  if (!el) return null;
  const zh = isZh(doc), idx = zh ? 0 : 1;
  if (hasC(el, `${RL}mono-btn`)) {
   const name = String(ga(el, R_TIP) || ga(el, AL) || '').trim(); if (!name) return null;
   const tier = ga(el, R_TIER) || 'none';
   return { text: name + (TIER_LBL[tier] ? ` · ${TIER_LBL[tier][idx]}` : ''), state: tier === 'none' ? 'rail' : tier };
  }
  if (!col) return null;
  const id = ga(el, TID) || '', fb = RAIL_LBL[id] ? RAIL_LBL[id][idx] : (hasC(el, 'ag-cs-sb-more-btn') ? (zh ? '更多' : 'More') : '');
  const text = fb || String(ga(el, AL) || (tipSv?.[0] === el ? tipSv[1] : ga(el, 'title')) || '').trim();
  return text ? { text, state: 'rail' } : null;
 }

 function updTip() {
  if (!tipEl || dead(tipAnc)) return hideTip();
  if (tipM === 'rail') { const i = resRailTip(tipAnc); if (!i) return hideTip(); sa(tipEl, DST, i.state); if (tipTxt) tipTxt.textContent = i.text; return; }
  const tid = slotTid.get(tipAnc), rec = tid ? slots.get(tid) : null, st = rec?.state || ga(tipAnc, DST) || 'idle', lbl = st && st !== 'idle' ? fmtLbl(st, Date.now() - (rec?.startedAt || Date.now()), isZh(doc)) : '';
  if (!lbl) return hideTip();
  sa(tipEl, DST, st); if (tipTxt) tipTxt.textContent = lbl;
 }

 function showTip(anc, mode) {
  if (deadF || !anc?.getBoundingClientRect || !doc?.body || (mode !== 'rail' && ga(anc, DST) === 'idle')) return;
  if (tipSv && tipSv[0] !== anc) restTip();
  if (mode === 'rail' && !tipSv && anc.hasAttribute?.('title')) { const t = ga(anc, 'title'); if (t !== null) { tipSv = [anc, t]; ra(anc, 'title'); } }
  if (!tipEl || !tipEl.isConnected) { tipTxt = mk(doc, 'span'); tipEl = app(mk(doc, 'div', 'ag-br-status-tooltip', { role: 'tooltip', [VIS]: '0' }, 1), mk(doc, 'span', 'ag-br-status-tooltip-dot'), tipTxt); doc.body.appendChild(tipEl); }
  tipAnc = anc; tipM = mode || 'status'; updTip();
  if (!tipAnc) return;
  const r = anc.getBoundingClientRect(), tw = tipEl.offsetWidth || 112, th = tipEl.offsetHeight || 26, vw = root.innerWidth || 1280, vh = root.innerHeight || 800;
  let left = r.right + 10; if (left + tw + 10 > vw) left = Math.max(8, r.left - tw - 10);
  tipEl.style.left = `${Math.round(left)}px`; tipEl.style.top = `${Math.round(Math.max(8, Math.min(vh - th - 8, r.top + r.height / 2 - th / 2)))}px`;
  sa(tipEl, VIS, '1'); stopTip();
  if (tipM === 'status') { const st = ga(anc, DST); if ((st === 'thinking' || st === 'task') && typeof root.setInterval === 'function' && !isRed()) tipT = root.setInterval(updTip, 200); }
 }

 const onScroll = () => { if (tipAnc) hideTip(); };
 const detachL = () => { off(lRo); off(lObs); ok(() => oList?.removeEventListener?.('scroll', onScroll, false)); lRo = lObs = oList = null; lDirty = pDirty = true; };
 const schedPRaf = () => {
  if (deadF) return;
  pDirty = true;
  if (typeof root.requestAnimationFrame !== 'function') return syncPill(true);
  if (!pRaf) pRaf = root.requestAnimationFrame(() => { pRaf = 0; if (!deadF) syncPill(true); });
 };

 function obsList(list) {
  if (list === oList) return;
  detachL(); oList = list; if (!list) return;
  if (typeof root.ResizeObserver === 'function') lRo = ok(() => { const x = new root.ResizeObserver(() => { if (!deadF) schedPRaf(); }); x.observe(list); return x; });
  lObs = mkObs(list, { childList: true, subtree: true, attributes: true, attributeFilter: LIST_ATTRS }, (muts) => {
   for (const m of muts) if (!cl(m.target, OWN_S)) { lDirty = pDirty = true; schedSync(48); return; }
  });
  ok(() => list.addEventListener?.('scroll', onScroll, { passive: true }));
 }

 function readPill(list, c, h, force) {
  if (!list || !list.getBoundingClientRect) return { m: 0 };
  const row = c || h ? null : qs(list, ACT_ROW);
  if (!row?.getBoundingClientRect) return { m: 1, clr: 1 };
  if (!force && !pDirty && isNatMo && lRo && lObs && list === mList && row === lRow && mPill && mPill.parentNode === list && g1(mPill, VIS) && pKey) return { m: 2 };
  const lr = list.getBoundingClientRect(), rr = row.getBoundingClientRect();
  if (rr.width < 8 || rr.height < 8 || lr.width < 20) return { m: 1, clr: 0 };
  return { m: 3, row, px: Math.round(rr.left - lr.left + (list.scrollLeft || 0)), py: Math.round(rr.top - lr.top + (list.scrollTop || 0)), pw: Math.round(rr.width), ph: Math.round(rr.height) };
 }

 function applyPill(list, s, force) {
  if (deadF || !doc) return;
  if (!list) { if (mList) { ra(mList, M_RDY); mList = null; } pKey = ''; return detachL(); }
  obsList(list);
  if (!list.getBoundingClientRect) { if (mList) { ra(mList, M_RDY); mList = null; } return; }
  if (mList !== list) { if (mList) ra(mList, M_RDY); if (mPill && mPill.parentNode !== list) { rm(mPill); mPill = null; } mList = list; pKey = ''; }
  if (!mPill || mPill.parentNode !== list) { mPill = mk(doc, 'div', 'ag-br-side-pill-indicator', { [AHID]: 'true', [VIS]: '0' }, 1); if (list.firstChild) list.insertBefore(mPill, list.firstChild); else list.appendChild(mPill); }
  pDirty = false;
  if (!s || s.m === 2) return;
  if (s.m !== 3) { sa(mPill, VIS, '0'); ra(list, M_RDY); if (s.clr) lRow = null; pKey = ''; return; }
  const { row, px, py, pw, ph } = s, pk = `${pw}:${ph}:${px}:${py}:${row === lRow ? 1 : 0}`;
  if (!force && pk === pKey && g1(mPill, VIS)) return;
  pKey = pk;
  const sn = Boolean(force || !lRow || lRow === row || isRed());
  if (sn) sa(mPill, DINST, '1'); else ra(mPill, DINST);
  mPill.style.width = `${pw}px`; mPill.style.height = `${ph}px`; mPill.style.transform = `translate3d(${px}px,${py}px,0)`;
  sa(mPill, VIS, '1'); sa(list, M_RDY, '1'); lRow = row;
  if (sn && typeof root.requestAnimationFrame === 'function') { if (mRaf) root.cancelAnimationFrame?.(mRaf); mRaf = root.requestAnimationFrame(() => { mRaf = 0; if (!deadF && mPill) ra(mPill, DINST); }); }
 }

 const syncPill = (f) => { if (!deadF && doc) { const l = qs(doc, LIST_SEL); applyPill(l, readPill(l, col, isHome(), f), f); } };

 function refPartIds() {
  const txt = String(doc?.getElementById?.('ag-prism-partitions-hide-css')?.textContent || '');
  if (txt === pCss) return;
  pCss = txt; pIds.clear();
  const re = /data-sidebar-section(?:-drop)?-id="([^"]+)"/g;
  let m; while ((m = re.exec(txt))) pIds.add(m[1].replace(/\\(.)/g, '$1'));
 }

 function isHdrHid(hdr, list) {
  if (dead(hdr)) return true;
  const isP = hasC(hdr, `${PP}proj-btn`);
  const cG = isP ? (cl(hdr, `.${PP}grid[data-collapsed="1"]`) || (cl(hdr, `.${PP}section[data-collapsed="true"]`) ? cl(hdr, `.${PP}grid`) : null)) : null;
  for (let inG = Boolean(cG), cur = hdr; cur && cur !== list && cur !== doc && cur !== de(); cur = cur.parentElement || cur.parentNode) {
   if (cur.hidden === true || ga(cur, AHID) === 'true' || g1(cur, 'data-ch17-hidden') || g1(cur, 'data-ag-pp-hidden')) return true;
   if (!isP && pIds.size) { const sid = ga(cur, `${SS}drop-id`) || ga(cur, `${SS}id`); if (sid && pIds.has(sid)) return true; }
   const st = cur.style;
   if (st?.display === 'none' || (!inG && (st?.visibility === 'hidden' || st?.pointerEvents === 'none'))) return true;
   if (cur === cG) inG = false;
  }
  return false;
 }

 const wsHdrs = (l) => { if (!l?.querySelectorAll) return []; refPartIds(); return Array.from(qsa(l, `.${PP}proj-btn`)).concat(Array.from(qsa(l, PROJ_HDR))).filter((h) => !isHdrHid(h, l)); };

 function collectWs(list) {
  const out = [], sI = new Set(), sN = new Set();
  for (const hdr of wsHdrs(list)) {
   if (out.length >= 14) break;
   const name = wsName(hdr), id = wsId(hdr), norm = name.toLowerCase();
   if (!name || (id ? sI.has(id) : sN.has(norm))) continue;
   if (id) sI.add(id); sN.add(norm);
   const grp = cl(hdr, `.${PP}project`) || cl(hdr, `[${SS}drop-id],[${SS}id]`) || cl(hdr, T('project-header-container'))?.parentElement || hdr.parentElement?.parentElement;
   let active = false, tier = 'none';
   for (const row of qsa(grp, `${ROW_SB},${ROW_PP}`)) {
    if (isSel(row)) active = true;
    const t = toTier(ga(qs(row, SLOT_S), DST) || (g1(row, ROW_RUN) ? 'thinking' : 'idle'));
    if (TRANK[t] > TRANK[tier]) tier = t;
   }
   out.push({ id, name, norm, active, tier });
  }
  return out;
 }

 function expandWs(id, norm) {
  wExp = true; mColAt = 0;
  const html = de(), tb = qs(doc, TOGGLE_SEL);
  if (g1(html, CS_COL)) ra(html, CS_COL);
  if (ga(tb, AEXP) === 'false') { gClk = true; ok(() => tb.click()); gClk = false; }
  schedSync(20); expT = clrT(expT);
  expT = setT(() => {
   expT = 0; if (deadF) return;
   const hs = wsHdrs(qs(doc, LIST_SEL)), live = (id && hs.find((h) => wsId(h) === id)) || hs.find((h) => wsName(h).toLowerCase() === norm) || null;
   if (dead(live)) return;
   const sec = cl(live, `.${PP}section[data-collapsed="true"]`);
   if (sec) ok(() => qs(sec, `.${PP}sec-toggle`)?.click?.());
   if (ga(live, AEXP) === 'false') ok(() => live.click());
   ok(() => live.scrollIntoView?.({ block: 'nearest', behavior: isRed() ? 'auto' : 'smooth' }));
   if (hiEl && hiEl !== live) ra(hiEl, WS_HI);
   hiEl = live; sa(live, WS_HI, '1'); hiT = clrT(hiT);
   if (typeof root.setTimeout === 'function') hiT = setT(() => { hiT = 0; if (hiEl) ra(hiEl, WS_HI); hiEl = null; }, 700);
  }, 95);
 }

 function restSb() {
  if (deadF || (root.innerWidth || 0) < 1080 || Date.now() - mColAt <= 800) return;
  const html = de(), tb = qs(doc, TOGGLE_SEL), sc = g1(html, CS_COL) || ga(tb, AEXP) === 'false';
  if (g1(html, CS_COL)) ra(html, CS_COL);
  if (sc && tb && ga(tb, AEXP) !== 'true') { gClk = true; ok(() => tb.click()); gClk = false; }
  schedSync(16);
 }

 function syncRail(listArg, nextArg) {
  const html = de(); if (!html) return;
  const next = typeof nextArg === 'boolean' ? nextArg : isColNow();
  if (!rInit) { rInit = true; wExp = !next; }
  const chg = next !== col;
  if (chg && next) {
   const now = Date.now();
   if (now < auxU && now > auxC && wExp && (root.innerWidth || 0) >= 1080 && now - mColAt > 800) { auxU = 0; auxC = now + 900; auxT = clrT(auxT); auxT = setT(() => { auxT = 0; restSb(); }, 36); }
  } else if (chg && !next) wExp = true;
  col = next;
  if (next) { if (!g1(html, COL_A)) sa(html, COL_A, '1'); } else if (html.hasAttribute?.(COL_A)) ra(html, COL_A);
  if (chg) {
   pDirty = true; hideTip();
   ok(() => { if (typeof root.CustomEvent === 'function') root.dispatchEvent?.(new root.CustomEvent('ag-borealis-sidebar-toggle', { detail: { expanded: !next, collapsed: next } })); root.__agPrismBorealis?.onSidebarToggle?.({ expanded: !next, collapsed: next }); });
  }
  const list = listArg !== undefined ? listArg : qs(doc, LIST_SEL); if (!list) return;
  if (!rBox || rBox.parentNode !== list) { rm(rBox); rBox = mk(doc, 'div', `${RL}monograms`, { role: 'list' }, 1); list.appendChild(rBox); rSig = ''; }
  if (!next) return;
  const wsList = collectWs(list), sig = wsList.map((w) => `${w.id || w.norm}:${w.name}:${w.active ? 1 : 0}:${w.tier}`).join('|');
  if (sig === rSig) return;
  rSig = sig;
  while (rBox.firstChild) rBox.removeChild(rBox.firstChild);
  if (!wsList.length) return;
  rBox.appendChild(mk(doc, 'div', `${RL}divider`, { [AHID]: 'true' }));
  const kit = kitOf();
  for (const ws of wsList) {
   const btn = mk(doc, 'button', `${RL}mono-btn`, { role: 'listitem', [R_TIP]: ws.name, [R_TIER]: ws.tier, [AL]: ws.name });
   btn.type = 'button'; if (ws.id) sa(btn, 'data-project-id', ws.id); if (ws.active) sa(btn, DACT, '1');
   const f = ok(() => kit?.iconWorkspaceFolder?.(16));
   if (f) { tagKit(f); btn.appendChild(f); } else btn.textContent = ws.name.slice(0, 1).toUpperCase();
   if (ws.tier !== 'none') btn.appendChild(mk(doc, 'span', `${RL}status-dot`, { 'data-tier': ws.tier, [AHID]: 'true' }));
   btn.addEventListener('click', () => { hideTip(); expandWs(ws.id, ws.norm); });
   rBox.appendChild(btn);
  }
 }

 // Read-Then-Write batch runner: measures pill geometry BEFORE any DOM mutations
 function runBatch(full) {
  const list = qs(doc, LIST_SEL), nc = isColNow(), hm = isHome();
  if (nc !== col || hm !== lHome) pDirty = true;
  lHome = hm;
  const ps = readPill(list, nc, hm, false);
  if (full) { const sb = qs(doc, SB_ROOT) || doc; pruneRefs(); syncAvatars(sb); syncCarets(sb); syncStatuses(list); }
  syncRail(list, nc); applyPill(list, ps, false); syncCaretSt();
 }

 const schedSync = (ms) => { if (!deadF && !locT) locT = setT(() => { locT = 0; if (!deadF) runBatch(false); }, ms || 16); };
 const hasHc = () => { for (const k of slots.keys()) if (k.startsWith('hc:')) return true; return false; };
 const schedHc = (ms) => { if (!deadF && !hcT) hcT = setT(() => { hcT = 0; if (!deadF) syncStatuses(qs(doc, LIST_SEL)); }, ms || 16); };

 function setupWatchers() {
  if (lsns.length === 0 && doc?.addEventListener) {
   const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); lsns.push([t, ev, fn, cap]); } };
   const flipM = () => { if (!col) { wExp = false; mColAt = Date.now(); auxU = 0; } else { wExp = true; mColAt = 0; } };
   addL(doc, 'pointerover', (e) => {
    const s = cl(e.target, SLOT_S); if (s) { if (s !== tipAnc) showTip(s, 'status'); return; }
    if (col) { const rb = cl(e.target, R_TIP_S); if (rb && rb !== tipAnc) showTip(rb, 'rail'); }
    else if (cl(e.target, `${ROW_SB},${ROW_PP}`)) { hcT2 = clrT(hcT2); hcT2 = setT(() => { hcT2 = 0; if (!deadF && qs(doc, HC_SEL)) syncStatuses(qs(doc, LIST_SEL)); }, 340); }
   }, true);
   addL(doc, 'pointerout', (e) => { if (tipAnc && (!e.relatedTarget || !tipAnc.contains?.(e.relatedTarget)) && (e.target === tipAnc || tipAnc.contains?.(e.target))) hideTip(); }, true);
   addL(doc, 'pointerdown', () => { if (tipAnc) hideTip(); }, true);
   addL(doc, 'click', (e) => {
    if (!gClk && cl(e.target, TOGGLE_SEL)) flipM();
    else if (cl(e.target, AUX_OPEN) && !col && wExp && (root.innerWidth || 0) >= 1080 && Date.now() - mColAt > 800) { auxU = Date.now() + 650; schedSync(90); }
    if (cl(e.target, CLK_SYNC)) { lDirty = pDirty = true; schedSync(18); }
   }, true);
   addL(doc, 'keydown', (e) => {
    if (e.defaultPrevented || isEdit(e.target)) return;
    const k = String(e.key || '');
    if ((k === '[' && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k.toLowerCase() === 'b')) flipM();
   }, true);
   addL(root, 'blur', hideTip, false);
   addL(root, 'resize', () => { hideTip(); pDirty = true; schedSync(24); }, false);
   addL(root, 'ag-br-avatar-change', () => { if (!deadF) syncAvatars(qs(doc, SB_ROOT) || doc); }, false);
  }
  if (!uAv && typeof mods.userProfile?.onAvatarChange === 'function') uAv = mods.userProfile.onAvatarChange(() => { if (!deadF) syncAvatars(qs(doc, SB_ROOT) || doc); });
  if (!hObs && de()) hObs = mkObs(de(), { attributes: true, attributeFilter: [CS_COL, CS_RES, BR_HOME, CS_BLUR, BR_MOT, CS_MOT, CS_IGRM] }, (muts) => {
   let lay = false, mot = false;
   for (const m of muts || []) { const a = m?.attributeName; if (!a || a === CS_COL || a === CS_RES || a === BR_HOME) lay = true; else mot = true; }
   if (mot) ok(() => eng?.refreshReducedMotion?.());
   if (lay) { pDirty = true; schedSync(0); }
  });
  const tb = qs(doc, TOGGLE_SEL);
  if (tb !== obsTb) { off(tObs); tObs = null; obsTb = tb; if (tb) tObs = mkObs(tb, { attributes: true, attributeFilter: [AEXP] }, () => { pDirty = true; schedSync(0); }); }
  if (!bObs && doc?.body) bObs = mkObs(doc.body, { childList: true }, () => { if (!deadF && (qs(doc, HC_SEL) || hasHc())) schedHc(16); });
 }

 function sync(nextPol, nextSus) {
  if (deadF) return;
  const norm = nextPol === 'light' ? 'light' : 'dark', chg = norm !== pol;
  pol = norm; if (typeof nextSus === 'boolean') sus = nextSus;
  if (chg) lDirty = pDirty = true;
  setupWatchers(); runBatch(true);
  if (eng) { if (chg) eng.setTheme(pol); eng.refreshReducedMotion(); }
 }

 const setSuspended = (f) => { const n = Boolean(f); if (n === sus) return; sus = n; if (n) hideTip(); eng?.refreshReducedMotion?.(); };

 function destroy() {
  if (deadF) return;
  deadF = true; hideTip();
  for (const t of [locT, expT, hiT, auxT, hcT, hcT2]) clrT(t);
  locT = expT = hiT = auxT = hcT = hcT2 = 0;
  for (const r of [mRaf, pRaf]) if (r) root.cancelAnimationFrame?.(r);
  mRaf = pRaf = 0;
  if (hiEl) { ra(hiEl, WS_HI); hiEl = null; }
  off(hObs); off(tObs); off(bObs); hObs = tObs = obsTb = bObs = null; detachL();
  for (const [t, ev, fn, cap] of lsns) ok(() => t.removeEventListener?.(ev, fn, cap));
  lsns.length = 0; ok(() => uAv?.()); uAv = null; ok(() => eng?.destroy?.()); eng = null;
  ra(de(), COL_A); ra(mList, M_RDY);
  for (const n of [mPill, rBox, tipEl]) rm(n);
  mList = mPill = rBox = tipEl = tipTxt = lRow = null; pKey = ''; pIds.clear();
  const clrM = (m, attr, fn) => { for (const [k, v] of m.entries()) { if (attr) ra(k, attr); rm(fn ? fn(v) : v); } m.clear(); };
  const clrS = (s, attr, props) => { for (const el of s) { ra(el, attr); if (props) for (const p of props) ok(() => el?.style?.removeProperty?.(p)); } s.clear(); };
  clrM(mCar, SET_OP); clrM(mAv, SET_AV, (v) => v.wrap); clrM(slots, null, (v) => v.slot);
  clrS(mRows, ROW_ACT); clrS(mTms, ROW_TM); clrS(repSp, REP_SP, ['display']);
 }

 return {
  sync, setSuspended, destroy,
  getDebugState: () => ({ polarity: pol, suspended: sus, isCollapsed: col, userWantedExp: wExp, mountedCaretCount: mCar.size, mountedAvatarCount: mAv.size, statusSlotCount: slots.size, engineEntryCount: eng?.entries?.size ?? 0, mercuryReady: g1(mList, M_RDY), rafActive: Boolean(eng?.isRafActive?.()) }),
 };
}

mods.createIconsStatusController = createIconsStatusController;
})(typeof window !== 'undefined' ? window : globalThis);
