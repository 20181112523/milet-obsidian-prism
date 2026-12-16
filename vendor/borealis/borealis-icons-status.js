(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const A = (s) => 'data-ag-br-' + s, T = (s) => `[data-testid="${s}"]`;
  const OWNED = 'data-ag-prism-theme-pack-owned', KIT_SVG = A('kit-svg'), REPLACED_SP = A('status-replaced');
  const ROW_ACTIVE = A('row-active-status'), ROW_TIME = A('row-time'), MERCURY_READY = A('mercury-ready');
  const WS_HILITE = A('ws-highlight'), SETTINGS_OPEN = A('settings-open'), SETTINGS_AV = A('settings-avatar');
  const RAIL_TIP = A('rail-tip'), RAIL_TIER = A('rail-tier'), COLLAPSED_ATTR = 'data-ag-borealis-sidebar-collapsed';
  const CS_COL = 'data-ag-cs-sidebar-collapsed', VIS = 'data-visible', DST = 'data-state', AEXP = 'aria-expanded', AHID = 'aria-hidden', TID = 'data-testid';

  const ROW_SB = T('conversation-row-sidebar'), ROW_PP = '.ag-prism-part-conv-row', PROJ_HDR = T('project-header');
  const TOGGLE_SEL = `${T('sidebar-toggle')},${T('toggle-sidebar-button')}`;
  const SET_SEL = `${T('settings-button')},${T('open-settings-button')}`;
  const LIST_SEL = T('conversation-list-sidebar');
  const ACTIVE_ROW_SEL = `${ROW_SB}[data-selected="true"],.agy-sidebar-row[data-selected="true"],${ROW_PP}[data-selected="true"],${ROW_PP}.is-active`;
  const SP_LOAD = T('status-loading-spinner'), SP_TASK = T('status-task-running');
  const NATIVE_SP_SEL = `${SP_LOAD},${SP_TASK}`;
  const OV_SP_SEL = `${T('overview-panel')} ${SP_LOAD},${T('overview-panel')} ${SP_TASK},[data-side-panel-body] ${SP_LOAD},[data-side-panel-body] ${SP_TASK}`;
  const NATIVE_DOT_SEL = '.ag-pp-ud,.ag-prism-sb-amber,[data-agent-state-dot],[data-testid*="unread" i],[data-testid*="status-dot" i]';
  const WAIT_APPR_RE = /approval|approve|confirm|permission|action.?required|input.?needed|\bwaiting\b|\bpending\b|等待|审批|批准|确认|待处理|拦截/i;
  const WAIT_QUES_RE = /question|reply|\bask\b|提问|回复|追问/i;
  const RAIL_TIP_SEL = `.ag-br-rail-mono-btn,${T('new-conversation-button')},${T('automations-button')},${T('plugins-button')},${SET_SEL},.ag-cs-sb-more-btn`;
  const SETTINGS_DLG_SEL = '#ag-br-qs-popover[data-open="true"],[data-ag-cs-settings-dlg="1"],div[role="dialog"][aria-label*="Settings" i],div[role="dialog"][aria-label*="设置"]';
  const CLICK_SYNC_SEL = `${TOGGLE_SEL},${ROW_SB},${ROW_PP},${PROJ_HDR},.ag-prism-part-proj-btn,${SET_SEL}`;
  const AUX_OPEN_SEL = `${T('toggle-aux-sidebar')},${T('toggle-overview-panel')},${T('side-question-toolbar-button')},${T('overview-panel-row-review-detail')},${T('changed-files-card-review')},${T('borealis-completion-badge')}`;
  const WS_ID_ATTRS = ['data-project-id', 'data-sidebar-section-drop-id', 'data-sidebar-section-id', 'data-workspace-id', 'data-path'];
  const TIME_RE = /^(?:刚刚|now|\d+\s*(?:s|m|h|d|w|mo|y|秒|分|分钟|小时|天|周|个月|年))$/i;
  const TIER_RANK = { none: 0, unread: 1, waiting: 2, running: 3, error: 4 };
  const ST_LBL = {
    thinking: ['正在思考', 'Thinking'], task: ['后台任务运行中', 'Running task'],
    approval: ['等待你的批准', 'Waiting for approval'], question: ['等待你的回复', 'Waiting for reply'],
    error: ['执行异常 · 点击查看', 'Needs attention'], 'done-unread': ['已完成 · 未读', 'Completed · Unread'], settling: ['正在收尾', 'Finishing up'],
  };
  const TIER_LBL = { running: ['运行中', 'Running'], waiting: ['待处理', 'Waiting'], error: ['异常', 'Error'], unread: ['未读', 'Unread'] };
  const RAIL_LBL = { 'new-conversation-button': ['新建会话', 'New conversation'], 'automations-button': ['自动化', 'Automations'], 'plugins-button': ['插件', 'Plugins'], 'settings-button': ['设置', 'Settings'], 'open-settings-button': ['设置', 'Settings'] };

  const ga = (n, k) => n?.getAttribute?.(k) ?? null, sa = (n, k, v) => { try { n?.setAttribute?.(k, String(v)); } catch {} }, ra = (n, k) => { try { n?.removeAttribute?.(k); } catch {} };
  const qs = (n, s) => { try { return n?.querySelector?.(s) || null; } catch { return null; } }, qsa = (n, s) => { try { return n?.querySelectorAll?.(s) || []; } catch { return []; } };
  const cl = (n, s) => { try { return n?.closest?.(s) || null; } catch { return null; } }, rm = (n) => { try { n?.remove?.(); } catch {} }, ok = (fn) => { try { return fn(); } catch { return null; } };
  const off = (o) => ok(() => o?.disconnect?.()), dead = (n) => !n || n.isConnected === false;
  const app = (p, ...cs) => { for (const c of cs) if (c) p?.appendChild?.(c); return p; };
  const isSel = (el) => ga(el, 'data-selected') === 'true' || ga(el, 'data-active') === '1' || Boolean(el?.classList?.contains?.('is-active'));
  const toTier = (st) => (st === 'error' ? 'error' : (st === 'thinking' || st === 'task' || st === 'settling') ? 'running' : (st === 'approval' || st === 'question') ? 'waiting' : st === 'done-unread' ? 'unread' : 'none');
  const isZh = (doc) => String(doc?.documentElement?.lang || '').toLowerCase().startsWith('zh') || /[\u4e00-\u9fff]/.test(String(qs(doc, T('new-conversation-button'))?.textContent || ''));
  const fmtLbl = (st, ms, zh) => { const p = ST_LBL[st]; return !p ? '' : (st === 'thinking' || st === 'task' ? `${p[zh ? 0 : 1]} · ${Math.max(0.1, ms / 1000).toFixed(1)}s` : p[zh ? 0 : 1]); };
  const mk = (doc, tag, cls, attrs, owned) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (owned) sa(el, OWNED, '1'); if (attrs) for (const [k, v] of Object.entries(attrs)) sa(el, k, v); return el; };
  const mkSvg = (doc, tag, attrs) => { const n = typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag); if (attrs) for (const [k, v] of Object.entries(attrs)) sa(n, k, v); return n; };
  const tagKit = (n) => { if (!n) return; if (String(n.tagName || '').toLowerCase() === 'svg') sa(n, KIT_SVG, '1'); for (const s of qsa(n, 'svg')) sa(s, KIT_SVG, '1'); };
  const isEdit = (el) => Boolean(el && (/^(?:INPUT|TEXTAREA|SELECT)$/i.test(String(el.tagName || '')) || ga(el, 'contenteditable') === 'true' || cl(el, '[contenteditable="true"],[data-lexical-editor="true"]')));
  const cleanId = (v) => { const s = String(v || '').trim(); return !s || s === 'main-section-header' || s === 'standalone' ? '' : s; };
  const wsName = (h) => String((qs(h, `${T('project-header-label')},.ag-prism-part-proj-name`) || h)?.textContent || '').trim().replace(/\s+/g, ' ');
  function wsId(h) {
    for (let cur = h, d = 0; d < 7 && cur; d += 1, cur = cur.parentElement || cur.parentNode) {
      for (const k of WS_ID_ATTRS) { const v = cleanId(ga(cur, k)); if (v) return v; }
      if (ga(cur, TID) === 'conversation-list-sidebar') break;
    }
    return '';
  }

  function detectWaiting(row) {
    let kind = '';
    const nodes = [];
    if (ga(row, 'data-ag-pp-question') === '1' || ga(row, 'data-status') === 'question') kind = 'question';
    if (ga(row, 'data-ag-pp-waiting') === '1' || ga(row, 'data-ag-pp-approval') === '1' || ga(row, 'data-status') === 'approval' || ga(row, 'data-agent-state') === 'waiting') kind = 'approval';
    for (const el of qsa(row, 'svg,[data-testid],[aria-label],[title],[data-agent-state],[data-status],.ag-prism-sb-amber')) {
      if (!el || cl(el, `.ag-br-status-slot,.agy-row-actions,.ag-br-kit-icon,[${OWNED}="1"]`)) continue;
      const cls = String(ga(el, 'class') || el.className || '');
      const sig = `${ga(el, 'data-testid') || ''} ${ga(el, 'aria-label') || ''} ${ga(el, 'title') || ''} ${ga(el, 'data-agent-state') || ''} ${ga(el, 'data-status') || ''}`;
      let hit = '';
      if (/lucide-(?:circle-help|help-circle|message-circle-question)\b/i.test(cls) || WAIT_QUES_RE.test(sig)) hit = 'question';
      else if (el.classList?.contains?.('ag-prism-sb-amber') || /lucide-(?:shield-alert|shield-question|hand|bell-ring|alert-circle)\b/i.test(cls) || WAIT_APPR_RE.test(sig)) hit = 'approval';
      if (!hit) continue;
      if (hit === 'approval' || !kind) kind = hit;
      const p = el.parentElement;
      nodes.push(String(el.tagName || '').toLowerCase() === 'svg' && p && p !== row && !String(p.textContent || '').trim() && !cl(p, '.agy-row-actions') ? p : el);
    }
    return { kind, nodes };
  }

  function inferState(row, sp, prev, flags, waitInfo) {
    if (ga(row, 'data-ag-cs-row-error') === '1' || qs(row, '[data-agent-state="error"],[data-status="error"]')) return 'error';
    if (flags?.amber || waitInfo?.kind === 'approval') return 'approval';
    if (waitInfo?.kind === 'question') return 'question';
    if (ga(row, 'data-ag-cs-row-running') === '1' || Boolean(sp)) {
      return ga(sp, 'data-testid') === 'status-task-running' || ga(row, 'data-ag-sub-running') === '1' || qs(row, `[data-ag-sub-running="1"],${T('background-task-row')},${T('status-task-running')}`) ? 'task' : 'thinking';
    }
    if (prev === 'thinking' || prev === 'task') return 'begin-settle';
    if (prev === 'settling') return 'keep-settling';
    const sel = isSel(row);
    if (flags?.unread && !sel) return 'done-unread';
    return prev === 'done-unread' && !sel ? 'done-unread' : 'idle';
  }

  function createIconsStatusController(doc, opts) {
    const isSuspFn = typeof opts?.isSuspended === 'function' ? opts.isSuspended : () => false;
    let destroyed = false, polarity = 'dark', suspended = false, isCollapsed = false, railInited = false;
    let stEng = null, nextWeakId = 1, railSig = '', pillKey = '', partCss = '', unsubAv = null;
    let railBox = null, mPill = null, mList = null, lastRow = null;
    let mRaf = 0, expTmr = 0, locTmr = 0, tipTmr = 0, wsHiTmr = 0, auxTmr = 0;
    let tipEl = null, tipText = null, tipAnchor = null, tipMode = '', tipSaved = null, wsHiEl = null;
    let obsToggle = null, htmlObs = null, toggleObs = null, listRo = null, listObs = null, obsList = null;
    let wantExp = true, manColAt = 0, auxUntil = 0, auxCool = 0, gClick = false;

    const mCarets = new Map(), mAvatars = new Map(), slots = new Map(), partIds = new Set();
    const repSpins = new Set(), mRows = new Set(), mTimes = new Set();
    const rowIds = new WeakMap(), slotTid = new WeakMap(), listeners = [];

    const getKit = () => root.__agPrismBorealisKitEngine || null, de = () => doc?.documentElement;
    const isHome = () => ga(de(), 'data-ag-borealis-home-active') === '1';
    const mkObs = (el, o, fn) => (typeof root.MutationObserver === 'function' && el ? ok(() => { const x = new root.MutationObserver(fn); x.observe(el, o); return x; }) : null);
    const isReduced = () => Boolean(destroyed || suspended || isSuspFn() || ga(de(), 'data-ag-borealis-motion') === 'off' || ga(de(), 'data-ag-cs-win-blur') === '1' || ok(() => typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches));
    const hideEl = (el, attr, set) => { if (!el) return; if (ga(el, attr) !== '1') sa(el, attr, '1'); ok(() => el.style?.setProperty?.('display', 'none', 'important')); set.add(el); };
    const clrT = (t) => { if (t) root.clearTimeout?.(t); return 0; }, setT = (fn, ms) => (typeof root.setTimeout === 'function' ? root.setTimeout(fn, ms) : (fn(), 0));

    function pruneRefs() {
      for (const [k, v] of Array.from(mCarets.entries())) if (dead(k) || dead(v)) { rm(v); mCarets.delete(k); }
      for (const [k, v] of Array.from(mAvatars.entries())) if (dead(k) || dead(v.wrap)) { rm(v.wrap); mAvatars.delete(k); }
      for (const set of [repSpins, mRows, mTimes]) for (const el of Array.from(set)) if (dead(el)) set.delete(el);
      if (lastRow?.isConnected === false) { lastRow = null; pillKey = ''; }
      if (tipAnchor?.isConnected === false) hideTooltip();
      if (wsHiEl?.isConnected === false) wsHiEl = null;
    }

    function syncAvatars() {
      if (!doc?.querySelectorAll) return;
      const up = mods.userProfile?.getProfile?.(doc), hid = Boolean(up?.privacyHidden);
      const url = hid ? '' : String(up?.effectiveAvatarUrl || ''), ch = hid ? 'U' : String(up?.initial1 || up?.initials || 'A');
      const tone = hid || !(up?.name || up?.email) ? '' : String(up?.tone || '');
      for (const btn of qsa(doc, SET_SEL)) {
        if (!btn || cl(btn, `[${OWNED}="1"]`)) continue;
        let rec = mAvatars.get(btn);
        if (!rec || dead(rec.wrap) || rec.wrap.parentNode !== btn) {
          if (rec?.wrap) rm(rec.wrap);
          const wrap = mk(doc, 'span', 'ag-br-settings-avatar', { [AHID]: 'true' }, 1);
          const img = mk(doc, 'img', 'ag-br-settings-av-img', { alt: '', referrerpolicy: 'no-referrer' });
          img.addEventListener?.('error', () => ra(wrap, 'data-has-img'));
          const core = mk(doc, 'span', 'ag-br-settings-av-core');
          const gSvg = app(mkSvg(doc, 'svg', { width: 8, height: 8, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.6, 'stroke-linecap': 'round', [KIT_SVG]: '1', [AHID]: 'true' }), mkSvg(doc, 'circle', { cx: 12, cy: 12, r: 3.6 }), mkSvg(doc, 'circle', { cx: 12, cy: 12, r: 8.6, 'stroke-dasharray': '3.4 3.4' }));
          app(wrap, img, core, app(mk(doc, 'span', 'ag-br-settings-av-badge'), gSvg));
          sa(btn, SETTINGS_AV, '1'); ra(btn, 'data-ag-br-icon-swapped');
          for (const k of qsa(btn, '.ag-br-kit-icon')) rm(k);
          if (btn.firstChild) btn.insertBefore(wrap, btn.firstChild); else btn.appendChild(wrap);
          rec = { wrap, img, core, n: -1 }; mAvatars.set(btn, rec);
        }
        const cLen = btn.children ? btn.children.length : -1;
        if (rec.n !== cLen) {
          for (const k of qsa(btn, '.ag-br-kit-icon')) rm(k);
          for (const s of qsa(btn, 'svg')) if (ga(s, KIT_SVG) !== '1' && !cl(s, `[${OWNED}="1"]`)) hideEl(s, REPLACED_SP, repSpins);
          rec.n = btn.children ? btn.children.length : -1;
        }
        if (rec.core.textContent !== ch) rec.core.textContent = ch;
        ok(() => tone ? (rec.core.style?.setProperty?.('--av-bg', tone), rec.core.style?.setProperty?.('--av-fg', '#fff')) : (rec.core.style?.removeProperty?.('--av-bg'), rec.core.style?.removeProperty?.('--av-fg')));
        if (url) { if (ga(rec.img, 'src') !== url) sa(rec.img, 'src', url); sa(rec.wrap, 'data-has-img', '1'); }
        else { ra(rec.wrap, 'data-has-img'); ra(rec.img, 'src'); }
      }
    }

    function syncCarets() {
      const kit = getKit();
      if (!doc?.querySelectorAll) return;
      for (const btn of qsa(doc, SET_SEL)) {
        if (!btn || mCarets.has(btn) || cl(btn, `[${OWNED}="1"]`)) continue;
        const cSvg = ok(() => kit?.iconChevronDown?.(12)) || app(mkSvg(doc, 'svg', { width: 12, height: 12, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), mkSvg(doc, 'path', { d: 'M6 9l6 6 6-6' }));
        tagKit(cSvg);
        const caret = app(mk(doc, 'span', 'ag-br-settings-caret', { [AHID]: 'true' }, 1), cSvg);
        btn.appendChild(caret); mCarets.set(btn, caret);
      }
    }

    function syncCaretSt() {
      if (!mCarets.size || !doc) return;
      const open = Boolean(qs(doc, SETTINGS_DLG_SEL));
      for (const btn of mCarets.keys()) {
        if (open || ga(btn, AEXP) === 'true' || ga(btn, DST) === 'open') sa(btn, SETTINGS_OPEN, '1');
        else if (btn.hasAttribute?.(SETTINGS_OPEN)) ra(btn, SETTINGS_OPEN);
      }
    }

    const rowTid = (el, pfx) => {
      const cid = ga(el, 'data-cascade-id') || ga(el, 'data-conversation-id') || ga(el, 'data-conv-id');
      if (cid) return `${pfx}:${cid}`;
      let id = rowIds.get(el); if (!id) { id = `${pfx}:w${nextWeakId++}`; rowIds.set(el, id); }
      return id;
    };

    function syncRowAttr(row, st) {
      if (!row?.setAttribute) return;
      if (st && st !== 'idle') {
        sa(row, ROW_ACTIVE, '1'); mRows.add(row);
        for (const el of qsa(row, 'span,time')) {
          if (!el || ga(el, ROW_TIME) === '1' || el.children?.length > 0 || cl(el, '.ag-br-status-slot,.agy-row-actions,.agy-row-shortcut-badge')) continue;
          const t = String(el.textContent || '').trim();
          if (t && t.length <= 10 && TIME_RE.test(t)) { sa(el, ROW_TIME, '1'); mTimes.add(el); }
        }
      } else { if (ga(row, ROW_ACTIVE) === '1') ra(row, ROW_ACTIVE); mRows.delete(row); }
    }

    const unregThread = (eng, tid, rec) => {
      const r = rec || slots.get(tid) || null;
      ok(() => { if (eng?.unregisterThread) eng.unregisterThread(tid); else if (eng) { eng.setThreadState?.(tid, 'idle'); const e = eng.entries?.get?.(tid); if (e) { ok(() => eng.clearSettleTimer?.(e)); e.canvas = e.ctx = e.slotEl = null; eng.entries.delete(tid); } eng.syncRafLoop?.(); } });
      if (r?.slot) { if (tipAnchor === r.slot) hideTooltip(); rm(r.slot); }
      if (r?.host) syncRowAttr(r.host, 'idle');
      slots.delete(tid);
    };

    const ensureEng = () => {
      if (stEng || destroyed) return stEng;
      const kit = getKit();
      if (typeof kit?.SidebarStatusEngine !== 'function') return null;
      stEng = ok(() => new kit.SidebarStatusEngine({
        theme: polarity, isReducedMotion: isReduced,
        onSettleComplete(tid) {
          if (destroyed || !stEng) return;
          const rec = slots.get(tid);
          if (!rec || dead(rec.host) || isSel(rec.host)) return unregThread(stEng, tid, rec);
          stEng.setThreadState(tid, 'done-unread'); rec.state = 'done-unread'; syncRowAttr(rec.host, 'done-unread');
        },
      }));
      return stEng;
    };

    const hideNative = (host, kept, waitNodes) => {
      for (const s of qsa(host, `${NATIVE_SP_SEL},.ag-prism-part-spinner,.ag-prism-sb-spin,${NATIVE_DOT_SEL}`)) if (s && s !== kept && !cl(s, `.ag-br-status-slot,.agy-row-actions,[${OWNED}="1"]`)) hideEl(s, REPLACED_SP, repSpins);
      for (const d of qsa(host, '.bg-emerald-500,.bg-green-500,.bg-amber-500')) if (d && d !== kept && !String(d.textContent || '').trim() && !cl(d, `.ag-br-status-slot,.agy-row-actions,[${OWNED}="1"]`)) hideEl(d, REPLACED_SP, repSpins);
      if (waitNodes) for (const n of waitNodes) if (n && n !== kept) hideEl(n, REPLACED_SP, repSpins);
    };

    function ensureSlot(tid, host, sp, eng, waitNodes) {
      let rec = slots.get(tid);
      if (!rec || !rec.slot || rec.host !== host) {
        if (rec?.slot) { if (tipAnchor === rec.slot) hideTooltip(); rm(rec.slot); }
        const slot = mk(doc, 'span', 'ag-br-status-slot', { [TID]: 'borealis-status-badge', [DST]: 'idle', [AHID]: 'true' }, 1);
        rec = { host, slot, state: 'idle', startedAt: Date.now() };
        slots.set(tid, rec); slotTid.set(slot, tid); eng.registerThread(tid, slot, 'idle');
      }
      const anc = sp?.parentNode ? sp : (waitNodes?.[0]?.parentNode ? waitNodes[0] : null);
      if (anc) {
        hideEl(anc, REPLACED_SP, repSpins); hideNative(host, anc, waitNodes);
        if (rec.slot.parentNode !== anc.parentNode) anc.parentNode.insertBefore(rec.slot, anc);
      } else {
        hideNative(host, null, waitNodes);
        const last = host.lastElementChild, target = qs(host, '.ag-prism-part-conv-meta') || (last && String(last.className || '').includes('shrink-0') ? last : host);
        if (rec.slot.parentNode !== target) target.appendChild(rec.slot);
      }
      return rec;
    }

    function applyStatus(tid, row, sp, eng, flags) {
      const waitInfo = detectWaiting(row), prev = eng.getThreadState(tid), desired = inferState(row, sp, prev, flags, waitInfo);
      if (desired === 'idle') { if (slots.has(tid) || eng.entries?.has?.(tid)) unregThread(eng, tid, slots.get(tid)); return syncRowAttr(row, 'idle'); }
      const rec = ensureSlot(tid, row, sp, eng, waitInfo.nodes);
      let finalSt = prev;
      if (desired === 'begin-settle') { eng.beginSettle(tid, prev === 'task' ? 'task' : 'thinking'); finalSt = 'settling'; }
      else if (desired !== 'keep-settling' && desired !== prev) { eng.setThreadState(tid, desired); finalSt = desired; if (desired === 'thinking' || desired === 'task') rec.startedAt = Date.now(); }
      rec.state = finalSt; syncRowAttr(row, finalSt);
    }

    function syncStatuses() {
      const eng = ensureEng();
      if (!eng || !doc?.querySelectorAll) return;
      const alive = new Set();
      const scan = (sel, pfx, spSel, fn) => {
        for (const r of qsa(doc, sel)) { const tid = rowTid(r, pfx); alive.add(tid); applyStatus(tid, r, qs(r, spSel), eng, fn ? fn(r) : null); }
      };
      scan(ROW_SB, 'sb', NATIVE_SP_SEL, (r) => ({ unread: Boolean(qs(r, '[data-testid*="unread" i],.bg-emerald-500,.bg-green-500')) }));
      scan(ROW_PP, 'pp', '.ag-prism-part-spinner', (r) => ({ unread: Boolean(qs(r, '.ag-pp-ud')) }));
      scan('.ag-prism-sb-row', 'st', '.ag-prism-sb-spin', (r) => ({ amber: Boolean(qs(r, '.ag-prism-sb-amber')) }));

      const hasSwarm = (h) => ga(h, 'data-ag-br-swarm-glyph') === '1' || Boolean(ga(h, 'data-ag-br-member-kind')) || Boolean(qs(h, '.ag-br-swarm-glyph,.ag-br-swarm-glyph-slot,[data-testid="borealis-swarm-glyph"],[data-ag-br-swarm-glyph]')) || (ga(h, TID) === 'subagent-node' && (typeof mods.createSessionMastheadController === 'function' || typeof mods.createSwarmGlyphsController === 'function'));
      for (const sp of qsa(doc, OV_SP_SEL)) {
        if (!sp || cl(sp, ROW_SB)) continue;
        const host = cl(sp, `${T('subagent-node')},${T('running-row')},${T('background-task-row')}`) || sp.parentElement;
        if (!host) continue;
        if (hasSwarm(host)) { hideEl(sp, REPLACED_SP, repSpins); continue; }
        const tid = rowTid(host, 'ov'); alive.add(tid);
        const rec = ensureSlot(tid, host, sp, eng, null);
        const kind = ga(host, TID) === 'background-task-row' || ga(sp, TID) === 'status-task-running' ? 'task' : 'thinking';
        if (eng.getThreadState(tid) !== kind) { eng.setThreadState(tid, kind); rec.startedAt = Date.now(); }
        rec.state = kind;
      }
      for (const [tid, rec] of Array.from(slots.entries())) if (!alive.has(tid) || dead(rec.host) || dead(rec.slot)) unregThread(eng, tid, rec);
      if (eng.entries?.entries) for (const [tid, e] of Array.from(eng.entries.entries())) if (!slots.has(tid) || dead(e?.slotEl)) unregThread(eng, tid, slots.get(tid) || null);
    }

    const restoreTitle = () => { if (tipSaved) { sa(tipSaved[0], 'title', tipSaved[1]); tipSaved = null; } };
    const stopTipTmr = () => { if (tipTmr) { root.clearInterval?.(tipTmr); tipTmr = 0; } };
    const hideTooltip = () => { stopTipTmr(); restoreTitle(); tipAnchor = null; tipMode = ''; if (tipEl) sa(tipEl, VIS, '0'); };

    function resolveRailTip(el) {
      if (!el) return null;
      const zh = isZh(doc), idx = zh ? 0 : 1;
      if (el.classList?.contains?.('ag-br-rail-mono-btn')) {
        const name = String(ga(el, RAIL_TIP) || ga(el, 'aria-label') || '').trim();
        if (!name) return null;
        const tier = ga(el, RAIL_TIER) || 'none';
        return { text: name + (TIER_LBL[tier] ? ` · ${TIER_LBL[tier][idx]}` : ''), state: tier === 'none' ? 'rail' : tier };
      }
      if (!isCollapsed) return null;
      const id = ga(el, TID) || '', fb = RAIL_LBL[id] ? RAIL_LBL[id][idx] : (el.classList?.contains?.('ag-cs-sb-more-btn') ? (zh ? '更多' : 'More') : '');
      const text = fb || String(ga(el, 'aria-label') || (tipSaved?.[0] === el ? tipSaved[1] : ga(el, 'title')) || '').trim();
      return text ? { text, state: 'rail' } : null;
    }

    function updateTooltip() {
      if (!tipEl || dead(tipAnchor)) return hideTooltip();
      if (tipMode === 'rail') { const info = resolveRailTip(tipAnchor); if (!info) return hideTooltip(); sa(tipEl, DST, info.state); if (tipText) tipText.textContent = info.text; return; }
      const tid = slotTid.get(tipAnchor), rec = tid ? slots.get(tid) : null, st = rec?.state || ga(tipAnchor, DST) || 'idle';
      const lbl = st && st !== 'idle' ? fmtLbl(st, Date.now() - (rec?.startedAt || Date.now()), isZh(doc)) : '';
      if (!lbl) return hideTooltip();
      sa(tipEl, DST, st); if (tipText) tipText.textContent = lbl;
    }

    function showTooltip(anchor, mode) {
      if (destroyed || !anchor?.getBoundingClientRect || !doc?.body || (mode !== 'rail' && ga(anchor, DST) === 'idle')) return;
      if (tipSaved && tipSaved[0] !== anchor) restoreTitle();
      if (mode === 'rail' && !tipSaved && anchor.hasAttribute?.('title')) { const t = ga(anchor, 'title'); if (t !== null) { tipSaved = [anchor, t]; ra(anchor, 'title'); } }
      if (!tipEl || !tipEl.isConnected) {
        tipText = mk(doc, 'span');
        tipEl = app(mk(doc, 'div', 'ag-br-status-tooltip', { role: 'tooltip', [VIS]: '0' }, 1), mk(doc, 'span', 'ag-br-status-tooltip-dot'), tipText);
        doc.body.appendChild(tipEl);
      }
      tipAnchor = anchor; tipMode = mode || 'status'; updateTooltip();
      if (!tipAnchor) return;
      const r = anchor.getBoundingClientRect(), tw = tipEl.offsetWidth || 112, th = tipEl.offsetHeight || 26, vw = root.innerWidth || 1280, vh = root.innerHeight || 800;
      let left = r.right + 10; if (left + tw + 10 > vw) left = Math.max(8, r.left - tw - 10);
      tipEl.style.left = `${Math.round(left)}px`; tipEl.style.top = `${Math.round(Math.max(8, Math.min(vh - th - 8, r.top + r.height / 2 - th / 2)))}px`;
      sa(tipEl, VIS, '1'); stopTipTmr();
      if (tipMode === 'status') { const st = ga(anchor, DST); if ((st === 'thinking' || st === 'task') && typeof root.setInterval === 'function' && !isReduced()) tipTmr = root.setInterval(updateTooltip, 200); }
    }

    const onListScroll = () => { if (tipAnchor) hideTooltip(); };
    const detachList = () => { off(listRo); off(listObs); try { obsList?.removeEventListener?.('scroll', onListScroll, false); } catch {} listRo = listObs = obsList = null; };

    function observeList(list) {
      if (list === obsList) return;
      detachList(); obsList = list; if (!list) return;
      if (typeof root.ResizeObserver === 'function') { try { listRo = new root.ResizeObserver(() => { if (!destroyed) syncPill(true); }); listRo.observe(list); } catch { listRo = null; } }
      listObs = mkObs(list, { subtree: true, attributes: true, attributeFilter: ['data-selected', 'data-active', 'class'] }, (muts) => {
        for (const m of muts) if (!cl(m.target, `[${OWNED}="1"]`)) { schedSync(48); return; }
      });
      try { list.addEventListener?.('scroll', onListScroll, { passive: true }); } catch {}
    }

    function syncPill(force) {
      if (destroyed || !doc) return;
      const list = qs(doc, LIST_SEL);
      if (!list) { if (mList) { ra(mList, MERCURY_READY); mList = null; } pillKey = ''; return detachList(); }
      observeList(list);
      if (!list.getBoundingClientRect) { if (mList) { ra(mList, MERCURY_READY); mList = null; } return; }
      if (mList !== list) { if (mList) ra(mList, MERCURY_READY); if (mPill && mPill.parentNode !== list) { rm(mPill); mPill = null; } mList = list; pillKey = ''; }
      if (!mPill || mPill.parentNode !== list) {
        mPill = mk(doc, 'div', 'ag-br-side-pill-indicator', { [AHID]: 'true', [VIS]: '0' }, 1);
        if (list.firstChild) list.insertBefore(mPill, list.firstChild); else list.appendChild(mPill);
      }
      const row = isCollapsed || isHome() ? null : qs(list, ACTIVE_ROW_SEL);
      if (!row?.getBoundingClientRect) { sa(mPill, VIS, '0'); ra(list, MERCURY_READY); lastRow = null; pillKey = ''; return; }
      const lr = list.getBoundingClientRect(), rr = row.getBoundingClientRect();
      if (rr.width < 8 || rr.height < 8 || lr.width < 20) { sa(mPill, VIS, '0'); ra(list, MERCURY_READY); pillKey = ''; return; }
      const px = Math.round(rr.left - lr.left + (list.scrollLeft || 0)), py = Math.round(rr.top - lr.top + (list.scrollTop || 0)), pw = Math.round(rr.width), ph = Math.round(rr.height);
      const pk = `${pw}:${ph}:${px}:${py}:${row === lastRow ? 1 : 0}`;
      if (!force && pk === pillKey && ga(mPill, VIS) === '1') return;
      pillKey = pk;
      const snap = Boolean(force || !lastRow || lastRow === row || isReduced());
      if (snap) sa(mPill, 'data-instant', '1'); else ra(mPill, 'data-instant');
      mPill.style.width = `${pw}px`; mPill.style.height = `${ph}px`; mPill.style.transform = `translate3d(${px}px,${py}px,0)`;
      sa(mPill, VIS, '1'); sa(list, MERCURY_READY, '1'); lastRow = row;
      if (snap && typeof root.requestAnimationFrame === 'function') { if (mRaf) root.cancelAnimationFrame?.(mRaf); mRaf = root.requestAnimationFrame(() => { mRaf = 0; if (!destroyed && mPill) ra(mPill, 'data-instant'); }); }
    }

    function refreshPartIds() {
      const txt = String(doc?.getElementById?.('ag-prism-partitions-hide-css')?.textContent || '');
      if (txt === partCss) return;
      partCss = txt; partIds.clear();
      const re = /data-sidebar-section(?:-drop)?-id="([^"]+)"/g;
      let m; while ((m = re.exec(txt))) partIds.add(m[1].replace(/\\(.)/g, '$1'));
    }

    function isHdrHid(hdr, list) {
      if (dead(hdr)) return true;
      const isPart = Boolean(hdr.classList?.contains?.('ag-prism-part-proj-btn'));
      const cGrid = isPart ? (cl(hdr, '.ag-prism-part-grid[data-collapsed="1"]') || (cl(hdr, '.ag-prism-part-section[data-collapsed="true"]') ? cl(hdr, '.ag-prism-part-grid') : null)) : null;
      for (let inG = Boolean(cGrid), cur = hdr; cur && cur !== list && cur !== doc && cur !== doc?.documentElement; cur = cur.parentElement || cur.parentNode) {
        if (cur.hidden === true || ga(cur, 'aria-hidden') === 'true' || ga(cur, 'data-ch17-hidden') === '1' || ga(cur, 'data-ag-pp-hidden') === '1') return true;
        if (!isPart && partIds.size) { const sid = ga(cur, 'data-sidebar-section-drop-id') || ga(cur, 'data-sidebar-section-id'); if (sid && partIds.has(sid)) return true; }
        const st = cur.style;
        if (st?.display === 'none' || (!inG && (st?.visibility === 'hidden' || st?.pointerEvents === 'none'))) return true;
        if (cur === cGrid) inG = false;
      }
      return false;
    }

    const listWsHdrs = (list) => { if (!list?.querySelectorAll) return []; refreshPartIds(); return Array.from(qsa(list, '.ag-prism-part-proj-btn')).concat(Array.from(qsa(list, PROJ_HDR))).filter((h) => !isHdrHid(h, list)); };

    function collectWs(list) {
      const out = [], seenI = new Set(), seenN = new Set();
      for (const hdr of listWsHdrs(list)) {
        if (out.length >= 14) break;
        const name = wsName(hdr), id = wsId(hdr), norm = name.toLowerCase();
        if (!name || (id ? seenI.has(id) : seenN.has(norm))) continue;
        if (id) seenI.add(id); seenN.add(norm);
        const grp = cl(hdr, '.ag-prism-part-project') || cl(hdr, '[data-sidebar-section-drop-id],[data-sidebar-section-id]') || cl(hdr, T('project-header-container'))?.parentElement || hdr.parentElement?.parentElement;
        let active = false, tier = 'none';
        for (const row of qsa(grp, `${ROW_SB},${ROW_PP}`)) {
          if (isSel(row)) active = true;
          const t = toTier(ga(qs(row, '.ag-br-status-slot'), 'data-state') || (ga(row, 'data-ag-cs-row-running') === '1' ? 'thinking' : 'idle'));
          if (TIER_RANK[t] > TIER_RANK[tier]) tier = t;
        }
        out.push({ id, name, norm, active, tier });
      }
      return out;
    }

    function expandFocusWs(id, norm) {
      wantExp = true; manColAt = 0;
      const html = de();
      if (ga(html, CS_COL) === '1') ra(html, CS_COL);
      const tb = qs(doc, TOGGLE_SEL);
      if (ga(tb, AEXP) === 'false') { gClick = true; ok(() => tb.click()); gClick = false; }
      schedSync(20);
      const focusNow = () => {
        if (destroyed) return;
        const hdrs = listWsHdrs(qs(doc, LIST_SEL)), live = (id && hdrs.find((h) => wsId(h) === id)) || hdrs.find((h) => wsName(h).toLowerCase() === norm) || null;
        if (dead(live)) return;
        const sec = cl(live, '.ag-prism-part-section[data-collapsed="true"]');
        if (sec) ok(() => qs(sec, '.ag-prism-part-sec-toggle')?.click?.());
        if (ga(live, AEXP) === 'false') ok(() => live.click());
        ok(() => live.scrollIntoView?.({ block: 'nearest', behavior: isReduced() ? 'auto' : 'smooth' }));
        if (wsHiEl && wsHiEl !== live) ra(wsHiEl, WS_HILITE);
        wsHiEl = live; sa(live, WS_HILITE, '1');
        wsHiTmr = clrT(wsHiTmr);
        if (typeof root.setTimeout === 'function') wsHiTmr = setT(() => { wsHiTmr = 0; if (wsHiEl) ra(wsHiEl, WS_HILITE); wsHiEl = null; }, 700);
      };
      expTmr = clrT(expTmr); expTmr = setT(() => { expTmr = 0; focusNow(); }, 95);
    }

    function restoreSidebar() {
      if (destroyed || (root.innerWidth || 0) < 1080 || Date.now() - manColAt <= 800) return;
      const html = de(), tb = qs(doc, TOGGLE_SEL), stillCol = ga(html, CS_COL) === '1' || ga(tb, AEXP) === 'false';
      if (ga(html, CS_COL) === '1') ra(html, CS_COL);
      if (stillCol && tb && ga(tb, AEXP) !== 'true') { gClick = true; ok(() => tb.click()); gClick = false; }
      schedSync(16);
    }

    function syncRail() {
      const html = de(); if (!html) return;
      const next = ga(html, CS_COL) === '1' || ga(qs(doc, TOGGLE_SEL), AEXP) === 'false';
      if (!railInited) { railInited = true; wantExp = !next; }
      const changed = next !== isCollapsed;
      if (changed && next) {
        const now = Date.now();
        if (now < auxUntil && now > auxCool && wantExp && (root.innerWidth || 0) >= 1080 && now - manColAt > 800) {
          auxUntil = 0; auxCool = now + 900; auxTmr = clrT(auxTmr);
          auxTmr = setT(() => { auxTmr = 0; restoreSidebar(); }, 36);
        }
      } else if (changed && !next) wantExp = true;
      isCollapsed = next;
      if (next) sa(html, COLLAPSED_ATTR, '1'); else ra(html, COLLAPSED_ATTR);
      if (changed) {
        hideTooltip();
        ok(() => {
          if (typeof root.CustomEvent === 'function') root.dispatchEvent?.(new root.CustomEvent('ag-borealis-sidebar-toggle', { detail: { expanded: !next, collapsed: next } }));
          root.__agPrismBorealis?.onSidebarToggle?.({ expanded: !next, collapsed: next });
        });
      }
      const list = qs(doc, LIST_SEL); if (!list) return;
      if (!railBox || railBox.parentNode !== list) { rm(railBox); railBox = mk(doc, 'div', 'ag-br-rail-monograms', { role: 'list' }, 1); list.appendChild(railBox); railSig = ''; }
      if (!next) return;
      const wsList = collectWs(list), sig = wsList.map((w) => `${w.id || w.norm}:${w.name}:${w.active ? 1 : 0}:${w.tier}`).join('|');
      if (sig === railSig) return;
      railSig = sig;
      while (railBox.firstChild) railBox.removeChild(railBox.firstChild);
      if (!wsList.length) return;
      railBox.appendChild(mk(doc, 'div', 'ag-br-rail-divider', { [AHID]: 'true' }));
      const kit = getKit();
      for (const ws of wsList) {
        const btn = mk(doc, 'button', 'ag-br-rail-mono-btn', { role: 'listitem', [RAIL_TIP]: ws.name, [RAIL_TIER]: ws.tier, 'aria-label': ws.name });
        btn.type = 'button'; if (ws.id) sa(btn, 'data-project-id', ws.id); if (ws.active) sa(btn, 'data-active', '1');
        const folder = ok(() => kit?.iconWorkspaceFolder?.(16));
        if (folder) { tagKit(folder); btn.appendChild(folder); } else btn.textContent = ws.name.slice(0, 1).toUpperCase();
        if (ws.tier !== 'none') btn.appendChild(mk(doc, 'span', 'ag-br-rail-status-dot', { 'data-tier': ws.tier, [AHID]: 'true' }));
        btn.addEventListener('click', () => { hideTooltip(); expandFocusWs(ws.id, ws.norm); });
        railBox.appendChild(btn);
      }
    }

    const schedSync = (ms) => { if (!destroyed && !locTmr) locTmr = setT(() => { locTmr = 0; if (!destroyed) { syncRail(); syncPill(false); syncCaretSt(); } }, ms || 16); };

    function setupWatchers() {
      if (listeners.length === 0 && doc?.addEventListener) {
        const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); listeners.push([t, ev, fn, cap]); } };
        addL(doc, 'pointerover', (e) => {
          const s = cl(e.target, '.ag-br-status-slot');
          if (s) { if (s !== tipAnchor) showTooltip(s, 'status'); return; }
          if (isCollapsed) { const rb = cl(e.target, RAIL_TIP_SEL); if (rb && rb !== tipAnchor) showTooltip(rb, 'rail'); }
        }, true);
        addL(doc, 'pointerout', (e) => { if (tipAnchor && (!e.relatedTarget || !tipAnchor.contains?.(e.relatedTarget)) && (e.target === tipAnchor || tipAnchor.contains?.(e.target))) hideTooltip(); }, true);
        addL(doc, 'pointerdown', () => { if (tipAnchor) hideTooltip(); }, true);
        addL(doc, 'click', (e) => {
          if (!gClick && cl(e.target, TOGGLE_SEL)) { if (!isCollapsed) { wantExp = false; manColAt = Date.now(); auxUntil = 0; } else { wantExp = true; manColAt = 0; } }
          else if (cl(e.target, AUX_OPEN_SEL)) { if (!isCollapsed && wantExp && (root.innerWidth || 0) >= 1080 && Date.now() - manColAt > 800) { auxUntil = Date.now() + 650; schedSync(90); } }
          if (cl(e.target, CLICK_SYNC_SEL)) schedSync(18);
        }, true);
        addL(doc, 'keydown', (e) => {
          if (e.defaultPrevented || isEdit(e.target)) return;
          const k = String(e.key || '');
          if (!((k === '[' && !e.ctrlKey && !e.metaKey && !e.altKey) || ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && k.toLowerCase() === 'b'))) return;
          if (!isCollapsed) { wantExp = false; manColAt = Date.now(); auxUntil = 0; } else { wantExp = true; manColAt = 0; }
        }, true);
        addL(root, 'blur', hideTooltip, false);
        addL(root, 'resize', () => { hideTooltip(); if (!destroyed) syncPill(true); }, false);
        addL(root, 'ag-br-avatar-change', () => { if (!destroyed) syncAvatars(); }, false);
      }
      if (!unsubAv && typeof mods.userProfile?.onAvatarChange === 'function') unsubAv = mods.userProfile.onAvatarChange(() => { if (!destroyed) syncAvatars(); });
      if (!htmlObs && de()) htmlObs = mkObs(de(), { attributes: true, attributeFilter: [CS_COL, 'data-ag-cs-resizing', 'data-ag-borealis-home-active'] }, () => schedSync(0));
      const tb = qs(doc, TOGGLE_SEL);
      if (tb !== obsToggle) { off(toggleObs); toggleObs = null; obsToggle = tb; if (tb) toggleObs = mkObs(tb, { attributes: true, attributeFilter: [AEXP] }, () => schedSync(0)); }
    }

    function sync(nextPolarity, nextSuspended) {
      if (destroyed) return;
      const norm = nextPolarity === 'light' ? 'light' : 'dark', polChanged = norm !== polarity;
      polarity = norm; if (typeof nextSuspended === 'boolean') suspended = nextSuspended;
      setupWatchers(); pruneRefs(); syncAvatars(); syncCarets(); syncStatuses(); syncRail(); syncPill(false); syncCaretSt();
      if (stEng) { if (polChanged) stEng.setTheme(polarity); stEng.refreshReducedMotion(); }
    }

    const setSuspended = (flag) => { const n = Boolean(flag); if (n === suspended) return; suspended = n; if (n) hideTooltip(); stEng?.refreshReducedMotion?.(); };

    function destroy() {
      if (destroyed) return;
      destroyed = true; hideTooltip();
      for (const t of [locTmr, expTmr, wsHiTmr, auxTmr]) if (t) root.clearTimeout?.(t);
      locTmr = expTmr = wsHiTmr = auxTmr = 0;
      if (mRaf) { root.cancelAnimationFrame?.(mRaf); mRaf = 0; }
      if (wsHiEl) { ra(wsHiEl, WS_HILITE); wsHiEl = null; }
      off(htmlObs); off(toggleObs); htmlObs = toggleObs = obsToggle = null; detachList();
      for (const [t, ev, fn, cap] of listeners) ok(() => t.removeEventListener?.(ev, fn, cap));
      listeners.length = 0; ok(() => unsubAv?.()); unsubAv = null; ok(() => stEng?.destroy?.()); stEng = null;
      ra(de(), COLLAPSED_ATTR); ra(mList, MERCURY_READY);
      for (const n of [mPill, railBox, tipEl]) rm(n);
      mList = mPill = railBox = tipEl = tipText = lastRow = null; pillKey = ''; partIds.clear();
      const clrM = (m, attr, fn) => { for (const [k, v] of m.entries()) { if (attr) ra(k, attr); rm(fn ? fn(v) : v); } m.clear(); };
      const clrS = (s, attr, props) => { for (const el of s) { ra(el, attr); if (props) for (const p of props) ok(() => el?.style?.removeProperty?.(p)); } s.clear(); };
      clrM(mCarets, SETTINGS_OPEN); clrM(mAvatars, SETTINGS_AV, (v) => v.wrap); clrM(slots, null, (v) => v.slot);
      clrS(mRows, ROW_ACTIVE); clrS(mTimes, ROW_TIME); clrS(repSpins, REPLACED_SP, ['display']);
    }

    return {
      sync, setSuspended, destroy,
      getDebugState: () => ({
        polarity, suspended, isCollapsed, userWantedExp: wantExp,
        mountedCaretCount: mCarets.size, mountedAvatarCount: mAvatars.size,
        statusSlotCount: slots.size, engineEntryCount: stEng?.entries?.size ?? 0,
        mercuryReady: ga(mList, MERCURY_READY) === '1', rafActive: Boolean(stEng?.isRafActive?.()),
      }),
    };
  }

  mods.createIconsStatusController = createIconsStatusController;
})(typeof window !== 'undefined' ? window : globalThis);
