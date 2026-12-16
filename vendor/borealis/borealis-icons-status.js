(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const A = (s) => 'data-ag-br-' + s;
  const T = (s) => `[data-testid="${s}"]`;
  const OWNED = 'data-ag-prism-theme-pack-owned';
  const HIDDEN_SVG = A('orig-icon-hidden'), SWAPPED = A('icon-swapped'), BRAND_SWAPPED = A('brand-swapped');
  const NAV_BTN = A('nav-btn'), KIT_SVG = A('kit-svg'), REPLACED_SP = A('status-replaced');
  const ROW_ACTIVE = A('row-active-status'), ROW_TIME = A('row-time'), MERCURY_READY = A('mercury-ready');
  const WS_HILITE = A('ws-highlight'), SETTINGS_OPEN = A('settings-open'), RAIL_TIP = A('rail-tip'), RAIL_TIER = A('rail-tier');
  const COLLAPSED_ATTR = 'data-ag-borealis-sidebar-collapsed';

  const ROW_SB = T('conversation-row-sidebar'), ROW_PP = '.ag-prism-part-conv-row', PROJ_HDR = T('project-header');
  const BRAND_SEL = `${T('app-logo-menu-trigger')},${T('app-icon-new-conversation-button')}`;
  const TOGGLE_SEL = `${T('sidebar-toggle')},${T('toggle-sidebar-button')}`;
  const SET_SEL = `${T('settings-button')},${T('open-settings-button')}`;
  const LIST_SEL = T('conversation-list-sidebar');
  const ACTIVE_ROW_SEL = `${ROW_SB}[data-selected="true"],.agy-sidebar-row[data-selected="true"],${ROW_PP}[data-selected="true"],${ROW_PP}.is-active`;
  const NATIVE_SP_SEL = `${T('status-loading-spinner')},${T('status-task-running')}`;
  const RAIL_TIP_SEL = `.ag-br-rail-mono-btn,${T('new-conversation-button')},${T('automations-button')},${T('plugins-button')},${SET_SEL},.ag-cs-sb-more-btn`;
  const SETTINGS_DLG_SEL = '#ag-br-qs-popover[data-open="true"],[data-ag-cs-settings-dlg="1"],div[role="dialog"][aria-label*="Settings" i],div[role="dialog"][aria-label*="设置"]';
  const CLICK_SYNC_SEL = `${TOGGLE_SEL},${ROW_SB},${ROW_PP},${PROJ_HDR},.ag-prism-part-proj-btn,${SET_SEL}`;
  const WS_ID_ATTRS = ['data-project-id', 'data-sidebar-section-drop-id', 'data-sidebar-section-id', 'data-workspace-id', 'data-path'];
  const TIME_RE = /^(?:刚刚|now|\d+\s*(?:s|m|h|d|w|mo|y|秒|分|分钟|小时|天|周|个月|年))$/i;
  const TIER_RANK = { none: 0, unread: 1, waiting: 2, running: 3, error: 4 };

  const ICON_SPECS = [
    [TOGGLE_SEL, 0, 'iconSidebarToggle', 15],
    [`button[aria-label="后退"],button[aria-label="Back"],${T('nav-back-button')}`, 0, 'iconArrowLeft', 14, 1],
    [`button[aria-label="前进"],button[aria-label="Forward"],${T('nav-forward-button')}`, 0, 'iconArrowRight', 14, 1],
    [T('sidebar-search-button'), 0, 'iconSearch', 14],
    [T('conversation-filter-button'), 0, 'iconSearch', 13],
    [T('new-conversation-button'), 1, 'new-chat', 16],
    [T('automations-button'), 0, 'iconBolt', 14],
    [T('plugins-button'), 0, 'iconPlugins', 14],
    [SET_SEL, 0, 'iconSettings', 15, 2],
    [T('sidebar-add-project-button'), 0, 'iconPlus', 14],
    [T('customize-sidebar-button'), 0, 'iconMoreHorizontal', 15],
    [T('toggle-aux-sidebar'), 0, 'iconRightDrawer', 15],
    [T('add-context-button'), 1, 'attach', 16],
    [T('ag-prism-dock-trigger'), 1, 'prism-dock', 17],
  ];

  const ST_LBL = {
    thinking: ['正在思考', 'Thinking'], task: ['后台任务运行中', 'Running task'],
    approval: ['等待你的批准', 'Waiting for approval'], question: ['等待你的回复', 'Waiting for reply'],
    error: ['执行异常 · 点击查看', 'Needs attention'], 'done-unread': ['已完成 · 未读', 'Completed · Unread'], settling: ['正在收尾', 'Finishing up'],
  };
  const TIER_LBL = { running: ['运行中', 'Running'], waiting: ['待处理', 'Waiting'], error: ['异常', 'Error'], unread: ['未读', 'Unread'] };
  const RAIL_LBL = {
    'new-conversation-button': ['新建会话', 'New conversation'], 'automations-button': ['自动化', 'Automations'],
    'plugins-button': ['插件', 'Plugins'], 'settings-button': ['设置', 'Settings'], 'open-settings-button': ['设置', 'Settings'],
  };

  const ga = (n, k) => n?.getAttribute?.(k) ?? null;
  const sa = (n, k, v) => { try { n?.setAttribute?.(k, v); } catch {} };
  const ra = (n, k) => { try { n?.removeAttribute?.(k); } catch {} };
  const qs = (n, s) => { try { return n?.querySelector?.(s) || null; } catch { return null; } };
  const qsa = (n, s) => { try { return n?.querySelectorAll?.(s) || []; } catch { return []; } };
  const cl = (n, s) => { try { return n?.closest?.(s) || null; } catch { return null; } };
  const rm = (n) => { try { n?.remove?.(); } catch {} };
  const off = (o) => { try { o?.disconnect?.(); } catch {} };
  const dead = (n) => !n || n.isConnected === false;
  const stateToTier = (st) => (st === 'error' ? 'error' : (st === 'thinking' || st === 'task' || st === 'settling') ? 'running' : (st === 'approval' || st === 'question') ? 'waiting' : st === 'done-unread' ? 'unread' : 'none');

  function isZhLocale(doc) {
    return String(doc?.documentElement?.lang || '').toLowerCase().startsWith('zh')
      || /[\u4e00-\u9fff]/.test(String(qs(doc, T('new-conversation-button'))?.textContent || ''));
  }

  function formatStatusLabel(st, elapsedMs, zh) {
    const pair = ST_LBL[st];
    if (!pair) return '';
    const base = pair[zh ? 0 : 1];
    return st === 'thinking' || st === 'task' ? `${base} · ${Math.max(0.1, elapsedMs / 1000).toFixed(1)}s` : base;
  }

  function mkOwned(doc, tag, cls, attrs) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    sa(el, OWNED, '1');
    if (attrs) for (const [k, v] of Object.entries(attrs)) sa(el, k, v);
    return el;
  }

  function createIconsStatusController(doc, opts) {
    const isSuspFn = typeof opts?.isSuspended === 'function' ? opts.isSuspended : () => false;
    let destroyed = false, polarity = 'dark', suspended = false, isCollapsed = false;
    let stEng = null, nextWeakId = 1, brandSeq = 1, railSig = '';
    let railBox = null, mPill = null, mList = null, lastRow = null;
    let mRaf = 0, expTmr = 0, locTmr = 0, tipTmr = 0, wsHiTmr = 0;
    let tipEl = null, tipText = null, tipAnchor = null, tipMode = '', tipSavedTitle = null, wsHiEl = null;
    let obsToggle = null, htmlObs = null, toggleObs = null, listRo = null, listObs = null, obsList = null;

    const mIcons = new Map(), mBrands = new Map(), mCarets = new Map(), slots = new Map();
    const mNavs = new Set(), hidSvgs = new Set(), repSpins = new Set(), mRows = new Set(), mTimes = new Set();
    const rowIds = new WeakMap(), slotTid = new WeakMap(), listeners = [];

    const getKit = () => root.__agPrismBorealisKitEngine || null;
    const canMicro = () => typeof root.DOMParser === 'function' && typeof doc?.importNode === 'function';
    const isHome = () => ga(doc?.documentElement, 'data-ag-borealis-home-active') === '1';
    const isSel = (el) => ga(el, 'data-selected') === 'true' || ga(el, 'data-active') === '1' || Boolean(el?.classList?.contains?.('is-active'));

    const mkObs = (el, o, fn) => {
      if (typeof root.MutationObserver !== 'function' || !el) return null;
      try { const x = new root.MutationObserver(fn); x.observe(el, o); return x; } catch { return null; }
    };

    function isMotionReduced() {
      if (destroyed || suspended || isSuspFn()) return true;
      const html = doc?.documentElement;
      if (ga(html, 'data-ag-borealis-motion') === 'off' || ga(html, 'data-ag-cs-win-blur') === '1') return true;
      try { return typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
    }

    function tagKitSvgs(node) {
      if (!node) return;
      if (String(node.tagName || '').toLowerCase() === 'svg') sa(node, KIT_SVG, '1');
      for (const s of qsa(node, 'svg')) sa(s, KIT_SVG, '1');
    }

    function hideEl(el, attr, set, vis) {
      if (!el) return;
      if (ga(el, attr) !== '1') sa(el, attr, '1');
      try { el.style?.setProperty?.('display', 'none', 'important'); if (vis) el.style?.setProperty?.('visibility', 'hidden', 'important'); } catch {}
      set.add(el);
    }

    function hideOrigSvgs(btn) {
      if (!btn || typeof btn.querySelectorAll !== 'function') return null;
      for (const n of qsa(btn, '.ag-anim-icon')) rm(n);
      if (btn.hasAttribute?.('data-ag-cs-icon-injected')) ra(btn, 'data-ag-cs-icon-injected');
      let first = null;
      for (const s of qsa(btn, 'svg')) {
        if (ga(s, KIT_SVG) === '1' || cl(s, `.ag-br-kit-icon, .ag-br-settings-caret, [${OWNED}="1"]`)) continue;
        hideEl(s, HIDDEN_SVG, hidSvgs, 1);
        if (!first && s.parentNode === btn) first = s;
      }
      return first;
    }

    function keepKitVisible(wrap) {
      if (!wrap) return;
      for (const n of qsa(wrap, '.ag-anim-icon')) rm(n);
      for (const s of qsa(wrap, `[${KIT_SVG}="1"]`)) {
        ra(s, 'data-ag-cs-orig-svg'); ra(s, 'hidden');
        try { s.hidden = false; s.style?.removeProperty?.('display'); } catch {}
      }
    }

    function pruneMap(map, getN) {
      for (const [k, v] of Array.from(map.entries())) {
        const n = getN ? getN(v) : v;
        if (dead(k) || dead(n)) { rm(n); map.delete(k); }
      }
    }

    function pruneEphemeralRefs() {
      for (const set of [mNavs, hidSvgs, repSpins, mRows, mTimes]) {
        for (const el of Array.from(set)) if (dead(el)) set.delete(el);
      }
      if (lastRow?.isConnected === false) lastRow = null;
      if (tipAnchor?.isConnected === false) hideTooltip();
      if (wsHiEl?.isConnected === false) wsHiEl = null;
    }

    function insertLeading(btn, wrap, before) {
      if (before && before.parentNode === btn) btn.insertBefore(wrap, before);
      else if (btn.firstChild) btn.insertBefore(wrap, btn.firstChild);
      else btn.appendChild(wrap);
    }

    // 1. Brand Marks & Navigation Kit Icons (+ Bottom Settings Caret)
    function syncBrandMarks() {
      const kit = getKit();
      if (!kit || typeof kit.createBorealisBrandMark !== 'function' || !doc?.querySelectorAll) return;
      pruneMap(mBrands, (v) => v.wrap);
      for (const btn of qsa(doc, BRAND_SEL)) {
        if (!btn) continue;
        const cur = mBrands.get(btn);
        if (cur && cur.wrap.parentNode === btn && cur.polarity === polarity) { sa(btn, BRAND_SWAPPED, '1'); keepKitVisible(cur.wrap); continue; }
        if (cur) { rm(cur.wrap); mBrands.delete(btn); }
        let orig = null;
        for (const s of qsa(btn, 'svg')) if (ga(s, KIT_SVG) !== '1' && !cl(s, '.ag-br-brand-icon')) { orig = s; break; }
        let mark = null; try { mark = kit.createBorealisBrandMark(polarity, 18, `br-sb-${brandSeq++}`); } catch {}
        if (!mark) continue;
        tagKitSvgs(mark); if (orig) hideEl(orig, HIDDEN_SVG, hidSvgs, 1); sa(btn, BRAND_SWAPPED, '1');
        const wrap = mkOwned(doc, 'span', 'ag-br-kit-icon ag-br-brand-icon', { 'aria-hidden': 'true' });
        wrap.appendChild(mark); insertLeading(btn, wrap, orig); mBrands.set(btn, { wrap, polarity });
      }
    }

    function syncNavigationIcons() {
      const kit = getKit();
      if (!kit || !doc?.querySelectorAll) return;
      pruneMap(mIcons); pruneMap(mCarets);
      for (const [sel, isMicro, name, sz, flag] of ICON_SPECS) {
        for (const raw of qsa(doc, sel)) {
          if (!raw || cl(raw, `${T('app-logo-menu-trigger')}, [${OWNED}="1"]`)) continue;
          const tag = String(raw.tagName || '').toUpperCase();
          const btn = tag !== 'BUTTON' && tag !== 'A' && qs(raw, 'button') ? qs(raw, 'button') : raw;
          if (!btn) continue;
          if (flag === 1) { sa(btn, NAV_BTN, '1'); mNavs.add(btn); }
          const cur = mIcons.get(btn);
          if (cur && cur.parentNode === btn) { sa(btn, SWAPPED, '1'); keepKitVisible(cur); hideOrigSvgs(btn); }
          else if (!cl(btn, `[${SWAPPED}="1"]`) && !qs(btn, `[${SWAPPED}="1"], .ag-br-kit-icon`)) {
            let icon = null;
            try {
              if (isMicro && canMicro() && typeof kit.createMicroIconDual === 'function') icon = kit.createMicroIconDual(name, sz || 16);
              else if (!isMicro && typeof kit[name] === 'function') icon = kit[name](sz || 15);
            } catch {}
            if (!icon) continue;
            tagKitSvgs(icon); const first = hideOrigSvgs(btn); sa(btn, SWAPPED, '1');
            const wrap = mkOwned(doc, 'span', 'ag-br-kit-icon', { 'aria-hidden': 'true' });
            wrap.appendChild(icon); insertLeading(btn, wrap, first); mIcons.set(btn, wrap);
          } else hideOrigSvgs(btn);
          if (flag === 2 && typeof kit.iconChevronDown === 'function' && !mCarets.has(btn)) {
            const cSvg = kit.iconChevronDown(12);
            if (cSvg) {
              tagKitSvgs(cSvg);
              const caret = mkOwned(doc, 'span', 'ag-br-settings-caret', { 'aria-hidden': 'true' });
              caret.appendChild(cSvg); btn.appendChild(caret); mCarets.set(btn, caret);
            }
          }
        }
      }
    }

    // 2. 6-State Pixel Status Engine (Single Indicator + Zero Leaks)
    function getRowTid(el, prefix) {
      const cid = ga(el, 'data-cascade-id') || ga(el, 'data-conversation-id') || ga(el, 'data-conv-id');
      if (cid) return `${prefix}:${cid}`;
      let id = rowIds.get(el);
      if (!id) { id = `${prefix}:w${nextWeakId++}`; rowIds.set(el, id); }
      return id;
    }

    function markRowTime(row) {
      for (const el of qsa(row, 'span, time')) {
        if (!el || ga(el, ROW_TIME) === '1' || el.children?.length > 0 || cl(el, '.ag-br-status-slot, .agy-row-actions, .agy-row-shortcut-badge')) continue;
        const txt = String(el.textContent || '').trim();
        if (txt && txt.length <= 10 && TIME_RE.test(txt)) { sa(el, ROW_TIME, '1'); mTimes.add(el); }
      }
    }

    function syncRowActiveAttr(row, st) {
      if (!row?.setAttribute) return;
      if (st && st !== 'idle') { sa(row, ROW_ACTIVE, '1'); mRows.add(row); markRowTime(row); }
      else { if (ga(row, ROW_ACTIVE) === '1') ra(row, ROW_ACTIVE); mRows.delete(row); }
    }

    function unregisterStatusThread(eng, tid, rec) {
      const r = rec || slots.get(tid) || null;
      try {
        if (eng) {
          if (typeof eng.unregisterThread === 'function') eng.unregisterThread(tid);
          else {
            eng.setThreadState?.(tid, 'idle');
            const e = eng.entries?.get?.(tid);
            if (e) { try { eng.clearSettleTimer?.(e); } catch {} e.canvas = e.ctx = e.slotEl = null; eng.entries.delete(tid); }
            eng.syncRafLoop?.();
          }
        }
      } catch {}
      if (r?.slot) { if (tipAnchor === r.slot) hideTooltip(); rm(r.slot); }
      if (r?.host) syncRowActiveAttr(r.host, 'idle');
      slots.delete(tid);
    }

    function ensureStatusEngine() {
      if (stEng || destroyed) return stEng;
      const kit = getKit();
      if (!kit || typeof kit.SidebarStatusEngine !== 'function') return null;
      try {
        stEng = new kit.SidebarStatusEngine({
          theme: polarity,
          isReducedMotion: isMotionReduced,
          onSettleComplete(tid) {
            if (destroyed || !stEng) return;
            const rec = slots.get(tid);
            if (!rec || dead(rec.host)) { unregisterStatusThread(stEng, tid, rec); return; }
            const next = isSel(rec.host) ? 'idle' : 'done-unread';
            if (next === 'idle') { unregisterStatusThread(stEng, tid, rec); return; }
            stEng.setThreadState(tid, next); rec.state = next; syncRowActiveAttr(rec.host, next);
          },
        });
      } catch { stEng = null; }
      return stEng;
    }

    function inferState(row, sp, prev, flags) {
      if (ga(row, 'data-ag-cs-row-error') === '1' || qs(row, '[data-agent-state="error"], [data-status="error"]')) return 'error';
      if (flags?.amber || qs(row, '[data-agent-state="waiting"], [data-status="approval"], [aria-label*="approval" i]')) return 'approval';
      if (qs(row, '[data-status="question"], [aria-label*="question" i]')) return 'question';
      if (ga(row, 'data-ag-cs-row-running') === '1' || Boolean(sp)) {
        if (ga(sp, 'data-testid') === 'status-task-running' || ga(row, 'data-ag-sub-running') === '1' || qs(row, `[data-ag-sub-running="1"], ${T('background-task-row')}, ${T('status-task-running')}`)) return 'task';
        return 'thinking';
      }
      if (prev === 'thinking' || prev === 'task') return 'begin-settle';
      if (prev === 'settling') return 'keep-settling';
      const sel = isSel(row);
      if (flags?.unread && !sel) return 'done-unread';
      return prev === 'done-unread' && !sel ? 'done-unread' : 'idle';
    }

    function hideSpinners(host, kept) {
      for (const s of qsa(host, `${NATIVE_SP_SEL}, .ag-prism-part-spinner, .ag-prism-sb-spin`)) {
        if (s && s !== kept) hideEl(s, REPLACED_SP, repSpins, 0);
      }
    }

    function ensureSlot(tid, host, sp, eng) {
      let rec = slots.get(tid);
      if (!rec || !rec.slot || rec.host !== host) {
        if (rec?.slot) { if (tipAnchor === rec.slot) hideTooltip(); rm(rec.slot); }
        const slot = mkOwned(doc, 'span', 'ag-br-status-slot', { 'data-testid': 'borealis-status-badge', 'data-state': 'idle', 'aria-hidden': 'true' });
        rec = { host, slot, state: 'idle', startedAt: Date.now() };
        slots.set(tid, rec); slotTid.set(slot, tid); eng.registerThread(tid, slot, 'idle');
      }
      if (sp && sp.parentNode) {
        hideEl(sp, REPLACED_SP, repSpins, 0); hideSpinners(host, sp);
        if (rec.slot.parentNode !== sp.parentNode) sp.parentNode.insertBefore(rec.slot, sp);
      } else {
        hideSpinners(host, null);
        const last = host.lastElementChild;
        const target = qs(host, '.ag-prism-part-conv-meta') || (last && String(last.className || '').includes('shrink-0') ? last : host);
        if (rec.slot.parentNode !== target) target.appendChild(rec.slot);
      }
      return rec;
    }

    function applyRowStatus(tid, row, sp, eng, flags) {
      const prev = eng.getThreadState(tid), desired = inferState(row, sp, prev, flags);
      if (desired === 'idle') {
        if (slots.has(tid) || eng.entries?.has?.(tid)) unregisterStatusThread(eng, tid, slots.get(tid));
        syncRowActiveAttr(row, 'idle'); return;
      }
      const rec = ensureSlot(tid, row, sp, eng);
      let finalSt = prev;
      if (desired === 'begin-settle') { eng.beginSettle(tid, prev === 'task' ? 'task' : 'thinking'); finalSt = 'settling'; }
      else if (desired !== 'keep-settling' && desired !== prev) {
        eng.setThreadState(tid, desired); finalSt = desired;
        if (desired === 'thinking' || desired === 'task') rec.startedAt = Date.now();
      }
      rec.state = finalSt; syncRowActiveAttr(row, finalSt);
    }

    function syncSidebarStatuses() {
      const eng = ensureStatusEngine();
      if (!eng || !doc?.querySelectorAll) return;
      const alive = new Set();
      const scan = (sel, pfx, spSel, fn) => {
        for (const r of qsa(doc, sel)) {
          const tid = getRowTid(r, pfx);
          alive.add(tid);
          applyRowStatus(tid, r, qs(r, spSel), eng, fn ? fn(r) : null);
        }
      };
      scan(ROW_SB, 'sb', NATIVE_SP_SEL);
      scan(ROW_PP, 'pp', '.ag-prism-part-spinner', (r) => ({ unread: Boolean(qs(r, '.ag-pp-ud')) }));
      scan('.ag-prism-sb-row', 'st', '.ag-prism-sb-spin', (r) => ({ amber: Boolean(qs(r, '.ag-prism-sb-amber')) }));

      const hasSwarmGlyph = (h) => (
        ga(h, 'data-ag-br-swarm-glyph') === '1'
        || Boolean(ga(h, 'data-ag-br-member-kind'))
        || Boolean(qs(h, '.ag-br-swarm-glyph,.ag-br-swarm-glyph-slot,[data-testid="borealis-swarm-glyph"],[data-ag-br-swarm-glyph]'))
        || (ga(h, 'data-testid') === 'subagent-node' && typeof mods.createSessionMastheadController === 'function')
      );
      for (const sp of qsa(doc, `${T('overview-panel')} :is(${NATIVE_SP_SEL})`)) {
        if (!sp || cl(sp, ROW_SB)) continue;
        const host = cl(sp, `${T('subagent-node')}, ${T('running-row')}, ${T('background-task-row')}`) || sp.parentElement;
        if (!host) continue;
        if (hasSwarmGlyph(host)) { hideEl(sp, REPLACED_SP, repSpins, 0); continue; }
        const tid = getRowTid(host, 'ov');
        alive.add(tid);
        const rec = ensureSlot(tid, host, sp, eng);
        const kind = ga(host, 'data-testid') === 'background-task-row' || ga(sp, 'data-testid') === 'status-task-running' ? 'task' : 'thinking';
        if (eng.getThreadState(tid) !== kind) { eng.setThreadState(tid, kind); rec.startedAt = Date.now(); }
        rec.state = kind;
      }

      for (const [tid, rec] of Array.from(slots.entries())) {
        if (!alive.has(tid) || dead(rec.host) || dead(rec.slot)) unregisterStatusThread(eng, tid, rec);
      }
      if (eng.entries?.entries) {
        for (const [tid, e] of Array.from(eng.entries.entries())) {
          if (!slots.has(tid) || dead(e?.slotEl)) unregisterStatusThread(eng, tid, slots.get(tid) || null);
        }
      }
    }

    // 3. Instant Borealis Floating Tooltip (Status + Collapsed 56px Rail)
    const restoreTitle = () => { if (tipSavedTitle) { sa(tipSavedTitle[0], 'title', tipSavedTitle[1]); tipSavedTitle = null; } };
    const stopTipTmr = () => { if (tipTmr) { root.clearInterval?.(tipTmr); tipTmr = 0; } };
    function hideTooltip() { stopTipTmr(); restoreTitle(); tipAnchor = null; tipMode = ''; if (tipEl) sa(tipEl, 'data-visible', '0'); }

    function resolveRailTip(el) {
      if (!el) return null;
      const zh = isZhLocale(doc), idx = zh ? 0 : 1;
      if (el.classList?.contains?.('ag-br-rail-mono-btn')) {
        const name = String(ga(el, RAIL_TIP) || ga(el, 'aria-label') || '').trim();
        if (!name) return null;
        const tier = ga(el, RAIL_TIER) || 'none';
        const suf = TIER_LBL[tier] ? ` · ${TIER_LBL[tier][idx]}` : '';
        return { text: name + suf, state: tier === 'none' ? 'rail' : tier };
      }
      if (!isCollapsed) return null;
      const id = ga(el, 'data-testid') || '';
      const fb = RAIL_LBL[id] ? RAIL_LBL[id][idx] : (el.classList?.contains?.('ag-cs-sb-more-btn') ? (zh ? '更多' : 'More') : '');
      const saved = tipSavedTitle && tipSavedTitle[0] === el ? tipSavedTitle[1] : ga(el, 'title');
      const text = fb || String(ga(el, 'aria-label') || saved || '').trim();
      return text ? { text, state: 'rail' } : null;
    }

    function updateTooltip() {
      if (!tipEl || dead(tipAnchor)) { hideTooltip(); return; }
      if (tipMode === 'rail') {
        const info = resolveRailTip(tipAnchor);
        if (!info) { hideTooltip(); return; }
        sa(tipEl, 'data-state', info.state); if (tipText) tipText.textContent = info.text; return;
      }
      const tid = slotTid.get(tipAnchor), rec = tid ? slots.get(tid) : null;
      const st = rec?.state || ga(tipAnchor, 'data-state') || 'idle';
      const lbl = st && st !== 'idle' ? formatStatusLabel(st, Date.now() - (rec?.startedAt || Date.now()), isZhLocale(doc)) : '';
      if (!lbl) { hideTooltip(); return; }
      sa(tipEl, 'data-state', st); if (tipText) tipText.textContent = lbl;
    }

    function showTooltip(anchor, mode) {
      if (destroyed || !anchor?.getBoundingClientRect || !doc?.body) return;
      if (mode !== 'rail' && ga(anchor, 'data-state') === 'idle') return;
      if (tipSavedTitle && tipSavedTitle[0] !== anchor) restoreTitle();
      if (mode === 'rail' && !tipSavedTitle && anchor.hasAttribute?.('title')) {
        const t = ga(anchor, 'title');
        if (t !== null) { tipSavedTitle = [anchor, t]; ra(anchor, 'title'); }
      }
      if (!tipEl || !tipEl.isConnected) {
        tipEl = mkOwned(doc, 'div', 'ag-br-status-tooltip', { role: 'tooltip', 'data-visible': '0' });
        const dot = doc.createElement('span'); dot.className = 'ag-br-status-tooltip-dot';
        tipText = doc.createElement('span');
        tipEl.appendChild(dot); tipEl.appendChild(tipText); doc.body.appendChild(tipEl);
      }
      tipAnchor = anchor; tipMode = mode || 'status';
      updateTooltip();
      if (!tipAnchor) return;
      const r = anchor.getBoundingClientRect(), tw = tipEl.offsetWidth || 112, th = tipEl.offsetHeight || 26;
      const vw = root.innerWidth || 1280, vh = root.innerHeight || 800;
      let left = r.right + 10;
      if (left + tw + 10 > vw) left = Math.max(8, r.left - tw - 10);
      tipEl.style.left = `${Math.round(left)}px`;
      tipEl.style.top = `${Math.round(Math.max(8, Math.min(vh - th - 8, r.top + r.height / 2 - th / 2)))}px`;
      sa(tipEl, 'data-visible', '1');
      stopTipTmr();
      if (tipMode === 'status') {
        const st = ga(anchor, 'data-state');
        if ((st === 'thinking' || st === 'task') && typeof root.setInterval === 'function' && !isMotionReduced()) tipTmr = root.setInterval(updateTooltip, 200);
      }
    }

    // 4. Spring Mercury Pill + List-Level MutationObserver & Scroll Auto-Hide
    const onListScroll = () => { if (tipAnchor) hideTooltip(); };
    function detachListWatchers() {
      off(listRo); off(listObs);
      try { obsList?.removeEventListener?.('scroll', onListScroll, false); } catch {}
      listRo = listObs = obsList = null;
    }

    function observeList(list) {
      if (list === obsList) return;
      detachListWatchers();
      obsList = list;
      if (!list) return;
      if (typeof root.ResizeObserver === 'function') {
        try { listRo = new root.ResizeObserver(() => { if (!destroyed) syncMercuryPill(true); }); listRo.observe(list); } catch { listRo = null; }
      }
      listObs = mkObs(list, { subtree: true, attributes: true, attributeFilter: ['data-selected', 'data-active', 'class'] }, (muts) => {
        for (const m of muts) if (!cl(m.target, `[${OWNED}="1"]`)) { scheduleLocalSync(0); return; }
      });
      try { list.addEventListener?.('scroll', onListScroll, { passive: true }); } catch {}
    }

    function syncMercuryPill(forceInstant) {
      if (destroyed || !doc) return;
      const list = qs(doc, LIST_SEL);
      if (!list) { if (mList) { ra(mList, MERCURY_READY); mList = null; } detachListWatchers(); return; }
      observeList(list);
      if (!list.getBoundingClientRect) { if (mList) { ra(mList, MERCURY_READY); mList = null; } return; }
      if (mList !== list) {
        if (mList) ra(mList, MERCURY_READY);
        if (mPill && mPill.parentNode !== list) { rm(mPill); mPill = null; }
        mList = list;
      }
      if (!mPill || mPill.parentNode !== list) {
        mPill = mkOwned(doc, 'div', 'ag-br-side-pill-indicator', { 'aria-hidden': 'true', 'data-visible': '0' });
        if (list.firstChild) list.insertBefore(mPill, list.firstChild); else list.appendChild(mPill);
      }
      const row = isCollapsed || isHome() ? null : qs(list, ACTIVE_ROW_SEL);
      if (!row?.getBoundingClientRect) { sa(mPill, 'data-visible', '0'); ra(list, MERCURY_READY); lastRow = null; return; }
      const lr = list.getBoundingClientRect(), rr = row.getBoundingClientRect();
      if (rr.width < 8 || rr.height < 8 || lr.width < 20) { sa(mPill, 'data-visible', '0'); ra(list, MERCURY_READY); return; }
      const snap = Boolean(forceInstant || !lastRow || lastRow === row || isMotionReduced());
      if (snap) sa(mPill, 'data-instant', '1'); else ra(mPill, 'data-instant');
      mPill.style.width = `${Math.round(rr.width)}px`;
      mPill.style.height = `${Math.round(rr.height)}px`;
      mPill.style.transform = `translate3d(${Math.round(rr.left - lr.left + (list.scrollLeft || 0))}px, ${Math.round(rr.top - lr.top + (list.scrollTop || 0))}px, 0)`;
      sa(mPill, 'data-visible', '1'); sa(list, MERCURY_READY, '1'); lastRow = row;
      if (snap && typeof root.requestAnimationFrame === 'function') {
        if (mRaf) root.cancelAnimationFrame?.(mRaf);
        mRaf = root.requestAnimationFrame(() => { mRaf = 0; if (!destroyed && mPill) ra(mPill, 'data-instant'); });
      }
    }

    // 5. 56px Collapsed Narrow Rail (Deduped Partitions + Live Re-Query Focus)
    const cleanWsId = (raw) => { const s = String(raw || '').trim(); return !s || s === 'main-section-header' || s === 'standalone' ? '' : s; };
    const readWsName = (hdr) => String((qs(hdr, `${T('project-header-label')}, .ag-prism-part-proj-name`) || hdr)?.textContent || '').trim().replace(/\s+/g, ' ');
    function readWsId(hdr) {
      let cur = hdr;
      for (let d = 0; d < 7 && cur; d += 1) {
        for (const k of WS_ID_ATTRS) { const v = cleanWsId(ga(cur, k)); if (v) return v; }
        if (ga(cur, 'data-testid') === 'conversation-list-sidebar') break;
        cur = cur.parentElement || cur.parentNode;
      }
      return '';
    }

    function isHeaderHidden(hdr, list) {
      if (dead(hdr)) return true;
      const gcs = typeof root.getComputedStyle === 'function' ? root.getComputedStyle : null;
      const cGrid = hdr.classList?.contains?.('ag-prism-part-proj-btn')
        ? (cl(hdr, '.ag-prism-part-grid[data-collapsed="1"]') || (cl(hdr, '.ag-prism-part-section[data-collapsed="true"]') ? cl(hdr, '.ag-prism-part-grid') : null))
        : null;
      let inGrid = Boolean(cGrid), cur = hdr;
      while (cur && cur !== list && cur !== doc && cur !== doc?.documentElement) {
        if (cur.hidden === true || ga(cur, 'aria-hidden') === 'true') return true;
        const st = cur.style;
        if (st?.display === 'none' || (!inGrid && (st?.visibility === 'hidden' || st?.pointerEvents === 'none'))) return true;
        const parent = cur.parentElement || cur.parentNode;
        const isShell = parent === list || Boolean(cur.classList?.contains?.('ag-prism-partitions-root'));
        if (gcs) {
          try {
            const cs = gcs(cur);
            if (cs && ((!inGrid && (cs.visibility === 'hidden' || cs.pointerEvents === 'none')) || ((!isCollapsed || !isShell) && cs.display === 'none'))) return true;
          } catch {}
        }
        if (cur === cGrid) inGrid = false;
        cur = parent;
      }
      return false;
    }

    const listWsHdrs = (list) => (!list?.querySelectorAll ? [] : Array.from(qsa(list, '.ag-prism-part-proj-btn')).concat(Array.from(qsa(list, PROJ_HDR))).filter((h) => !isHeaderHidden(h, list)));

    function collectRailWorkspaces(list) {
      const out = [], seenIds = new Set(), seenNames = new Set();
      for (const hdr of listWsHdrs(list)) {
        if (out.length >= 14) break;
        const name = readWsName(hdr), id = readWsId(hdr), normName = name.toLowerCase();
        if (!name || (id ? seenIds.has(id) : seenNames.has(normName))) continue;
        if (id) seenIds.add(id);
        seenNames.add(normName);
        const grp = cl(hdr, '.ag-prism-part-project') || cl(hdr, '[data-sidebar-section-drop-id], [data-sidebar-section-id]') || cl(hdr, T('project-header-container'))?.parentElement || hdr.parentElement?.parentElement;
        let active = false, tier = 'none';
        for (const row of qsa(grp, `${ROW_SB}, ${ROW_PP}`)) {
          if (isSel(row)) active = true;
          const st = ga(qs(row, '.ag-br-status-slot'), 'data-state') || (ga(row, 'data-ag-cs-row-running') === '1' ? 'thinking' : 'idle');
          const t = stateToTier(st);
          if (TIER_RANK[t] > TIER_RANK[tier]) tier = t;
        }
        out.push({ id, name, normName, active, tier });
      }
      return out;
    }

    function findLiveWsHdr(id, normName) {
      const hdrs = listWsHdrs(qs(doc, LIST_SEL));
      if (id) for (const h of hdrs) if (readWsId(h) === id) return h;
      for (const h of hdrs) if (readWsName(h).toLowerCase() === normName) return h;
      return null;
    }

    function expandFocusWs(id, normName) {
      const html = doc?.documentElement;
      if (ga(html, 'data-ag-cs-sidebar-collapsed') === '1') ra(html, 'data-ag-cs-sidebar-collapsed');
      const tb = qs(doc, TOGGLE_SEL);
      if (ga(tb, 'aria-expanded') === 'false') try { tb.click(); } catch {}
      scheduleLocalSync(20);
      const focusNow = () => {
        if (destroyed) return;
        const live = findLiveWsHdr(id, normName);
        if (dead(live)) return;
        const sec = cl(live, '.ag-prism-part-section[data-collapsed="true"]');
        if (sec) try { qs(sec, '.ag-prism-part-sec-toggle')?.click?.(); } catch {}
        if (ga(live, 'aria-expanded') === 'false') try { live.click(); } catch {}
        try { live.scrollIntoView?.({ block: 'nearest', behavior: isMotionReduced() ? 'auto' : 'smooth' }); } catch {}
        if (wsHiEl && wsHiEl !== live) ra(wsHiEl, WS_HILITE);
        wsHiEl = live; sa(live, WS_HILITE, '1');
        if (wsHiTmr) root.clearTimeout?.(wsHiTmr);
        if (typeof root.setTimeout === 'function') {
          wsHiTmr = root.setTimeout(() => { wsHiTmr = 0; if (wsHiEl) ra(wsHiEl, WS_HILITE); wsHiEl = null; }, 700);
        }
      };
      if (typeof root.setTimeout === 'function') { if (expTmr) root.clearTimeout?.(expTmr); expTmr = root.setTimeout(() => { expTmr = 0; focusNow(); }, 95); }
      else focusNow();
    }

    function syncCollapsedRail() {
      const html = doc?.documentElement;
      if (!html) return;
      const next = ga(html, 'data-ag-cs-sidebar-collapsed') === '1' || ga(qs(doc, TOGGLE_SEL), 'aria-expanded') === 'false';
      const changed = next !== isCollapsed;
      isCollapsed = next;
      if (next) sa(html, COLLAPSED_ATTR, '1'); else ra(html, COLLAPSED_ATTR);

      if (changed) {
        hideTooltip();
        try {
          if (typeof root.CustomEvent === 'function' && typeof root.dispatchEvent === 'function') {
            root.dispatchEvent(new root.CustomEvent('ag-borealis-sidebar-toggle', { detail: { expanded: !next, collapsed: next } }));
          }
          root.__agPrismBorealis?.onSidebarToggle?.({ expanded: !next, collapsed: next });
        } catch {}
      }

      const list = qs(doc, LIST_SEL);
      if (!list) return;
      if (!railBox || railBox.parentNode !== list) {
        rm(railBox); railBox = mkOwned(doc, 'div', 'ag-br-rail-monograms', { role: 'list' });
        list.appendChild(railBox); railSig = '';
      }
      if (!next) return;

      const wsList = collectRailWorkspaces(list);
      const sig = wsList.map((w) => `${w.id || w.normName}:${w.name}:${w.active ? 1 : 0}:${w.tier}`).join('|');
      if (sig === railSig) return;
      railSig = sig;
      while (railBox.firstChild) railBox.removeChild(railBox.firstChild);
      if (!wsList.length) return;

      const div = doc.createElement('div'); div.className = 'ag-br-rail-divider'; sa(div, 'aria-hidden', 'true');
      railBox.appendChild(div);
      const kit = getKit();
      for (const ws of wsList) {
        const wsId = ws.id, wsNorm = ws.normName, btn = doc.createElement('button');
        btn.type = 'button'; btn.className = 'ag-br-rail-mono-btn';
        sa(btn, 'role', 'listitem'); sa(btn, RAIL_TIP, ws.name); sa(btn, RAIL_TIER, ws.tier); sa(btn, 'aria-label', ws.name);
        if (wsId) sa(btn, 'data-project-id', wsId);
        if (ws.active) sa(btn, 'data-active', '1');
        const folder = typeof kit?.iconWorkspaceFolder === 'function' ? kit.iconWorkspaceFolder(16) : null;
        if (folder) { tagKitSvgs(folder); btn.appendChild(folder); } else btn.textContent = ws.name.slice(0, 1).toUpperCase();
        if (ws.tier !== 'none') {
          const dot = doc.createElement('span'); dot.className = 'ag-br-rail-status-dot';
          sa(dot, 'data-tier', ws.tier); sa(dot, 'aria-hidden', 'true'); btn.appendChild(dot);
        }
        btn.addEventListener('click', () => { hideTooltip(); expandFocusWs(wsId, wsNorm); });
        railBox.appendChild(btn);
      }
    }

    function syncSettingsCaretState() {
      if (!mCarets.size || !doc) return;
      const dlgOpen = Boolean(qs(doc, SETTINGS_DLG_SEL));
      for (const btn of mCarets.keys()) {
        if (dlgOpen || ga(btn, 'aria-expanded') === 'true' || ga(btn, 'data-state') === 'open') sa(btn, SETTINGS_OPEN, '1');
        else if (btn.hasAttribute?.(SETTINGS_OPEN)) ra(btn, SETTINGS_OPEN);
      }
    }

    function scheduleLocalSync(ms) {
      if (destroyed || locTmr) return;
      const run = () => { if (!destroyed) { syncCollapsedRail(); syncMercuryPill(false); syncSettingsCaretState(); } };
      if (typeof root.setTimeout !== 'function') { run(); return; }
      locTmr = root.setTimeout(() => { locTmr = 0; run(); }, ms || 16);
    }

    function setupWatchers() {
      if (listeners.length === 0 && doc?.addEventListener) {
        const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); listeners.push([t, ev, fn, cap]); } };
        addL(doc, 'pointerover', (e) => {
          const s = cl(e.target, '.ag-br-status-slot');
          if (s) { if (s !== tipAnchor) showTooltip(s, 'status'); return; }
          if (isCollapsed) { const rb = cl(e.target, RAIL_TIP_SEL); if (rb && rb !== tipAnchor) showTooltip(rb, 'rail'); }
        }, true);
        addL(doc, 'pointerout', (e) => {
          if (!tipAnchor) return;
          if ((!e.relatedTarget || !tipAnchor.contains?.(e.relatedTarget)) && (e.target === tipAnchor || tipAnchor.contains?.(e.target))) hideTooltip();
        }, true);
        addL(doc, 'pointerdown', () => { if (tipAnchor) hideTooltip(); }, true);
        addL(doc, 'click', (e) => { if (cl(e.target, CLICK_SYNC_SEL)) scheduleLocalSync(18); }, true);
        addL(root, 'blur', hideTooltip, false);
        addL(root, 'resize', () => { hideTooltip(); if (!destroyed) syncMercuryPill(true); }, false);
      }
      if (!htmlObs && doc?.documentElement) {
        htmlObs = mkObs(doc.documentElement, { attributes: true, attributeFilter: ['data-ag-cs-sidebar-collapsed', 'data-ag-cs-resizing', 'data-ag-borealis-home-active'] }, () => scheduleLocalSync(0));
      }
      const tb = qs(doc, TOGGLE_SEL);
      if (tb !== obsToggle) {
        off(toggleObs); toggleObs = null; obsToggle = tb;
        if (tb) toggleObs = mkObs(tb, { attributes: true, attributeFilter: ['aria-expanded'] }, () => scheduleLocalSync(0));
      }
    }

    function sync(nextPolarity, nextSuspended) {
      if (destroyed) return;
      const norm = nextPolarity === 'light' ? 'light' : 'dark';
      const polChanged = norm !== polarity;
      polarity = norm;
      if (typeof nextSuspended === 'boolean') suspended = nextSuspended;
      setupWatchers(); pruneEphemeralRefs(); syncBrandMarks(); syncNavigationIcons();
      syncSidebarStatuses(); syncCollapsedRail(); syncMercuryPill(false); syncSettingsCaretState();
      if (stEng) { if (polChanged) stEng.setTheme(polarity); stEng.refreshReducedMotion(); }
    }

    function setSuspended(flag) {
      const next = Boolean(flag);
      if (next === suspended) return;
      suspended = next;
      if (next) hideTooltip();
      stEng?.refreshReducedMotion?.();
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true; hideTooltip();
      for (const t of [locTmr, expTmr, wsHiTmr]) if (t) root.clearTimeout?.(t);
      locTmr = expTmr = wsHiTmr = 0;
      if (mRaf) { root.cancelAnimationFrame?.(mRaf); mRaf = 0; }
      if (wsHiEl) { ra(wsHiEl, WS_HILITE); wsHiEl = null; }
      off(htmlObs); off(toggleObs); htmlObs = toggleObs = obsToggle = null;
      detachListWatchers();
      for (const [t, ev, fn, cap] of listeners) try { t.removeEventListener?.(ev, fn, cap); } catch {}
      listeners.length = 0;
      try { stEng?.destroy?.(); } catch {}
      stEng = null;
      ra(doc?.documentElement, COLLAPSED_ATTR); ra(mList, MERCURY_READY);
      for (const n of [mPill, railBox, tipEl]) rm(n);
      mList = mPill = railBox = tipEl = tipText = lastRow = null;
      const clrM = (m, attr, fn) => { for (const [k, v] of m.entries()) { if (attr) ra(k, attr); rm(fn ? fn(v) : v); } m.clear(); };
      const clrS = (s, attr, props) => { for (const el of s) { ra(el, attr); if (props) for (const p of props) try { el?.style?.removeProperty?.(p); } catch {} } s.clear(); };
      clrM(mBrands, BRAND_SWAPPED, (v) => v.wrap); clrM(mIcons, SWAPPED); clrM(mCarets, SETTINGS_OPEN); clrM(slots, null, (v) => v.slot);
      clrS(mNavs, NAV_BTN); clrS(mRows, ROW_ACTIVE); clrS(mTimes, ROW_TIME);
      clrS(hidSvgs, HIDDEN_SVG, ['display', 'visibility']); clrS(repSpins, REPLACED_SP, ['display']);
    }

    return {
      sync, setSuspended, destroy,
      getDebugState: () => ({
        polarity, suspended, isCollapsed,
        mountedBrandCount: mBrands.size, mountedIconCount: mIcons.size,
        statusSlotCount: slots.size, engineEntryCount: stEng?.entries?.size ?? 0,
        mercuryReady: ga(mList, MERCURY_READY) === '1', rafActive: Boolean(stEng?.isRafActive?.()),
      }),
    };
  }

  mods.createIconsStatusController = createIconsStatusController;
})(typeof window !== 'undefined' ? window : globalThis);
