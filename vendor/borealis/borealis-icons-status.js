(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const OWNED = 'data-ag-prism-theme-pack-owned';
  const HIDDEN_SVG = 'data-ag-br-orig-icon-hidden';
  const SWAPPED = 'data-ag-br-icon-swapped';
  const BRAND_SWAPPED = 'data-ag-br-brand-swapped';
  const NAV_BTN = 'data-ag-br-nav-btn';
  const KIT_SVG = 'data-ag-br-kit-svg';
  const REPLACED_SP = 'data-ag-br-status-replaced';
  const ROW_ACTIVE = 'data-ag-br-row-active-status';
  const ROW_TIME = 'data-ag-br-row-time';
  const MERCURY_READY = 'data-ag-br-mercury-ready';
  const COLLAPSED_ATTR = 'data-ag-borealis-sidebar-collapsed';
  const WS_HILITE_ATTR = 'data-ag-br-ws-highlight';

  const BRAND_SEL = '[data-testid="app-logo-menu-trigger"], [data-testid="app-icon-new-conversation-button"]';
  const TOGGLE_SEL = '[data-testid="sidebar-toggle"], [data-testid="toggle-sidebar-button"]';
  const LIST_SEL = '[data-testid="conversation-list-sidebar"]';
  const ACTIVE_ROW_SEL = '[data-testid="conversation-row-sidebar"][data-selected="true"], .agy-sidebar-row[data-selected="true"], .ag-prism-part-conv-row[data-selected="true"], .ag-prism-part-conv-row.is-active';
  const NATIVE_SP_SEL = '[data-testid="status-loading-spinner"], [data-testid="status-task-running"]';
  const TIME_RE = /^(?:刚刚|now|\d+\s*(?:s|m|h|d|w|mo|y|秒|分|分钟|小时|天|周|个月|年))$/i;
  const TIER_RANK = { none: 0, unread: 1, waiting: 2, running: 3, error: 4 };

  const ICON_SPECS = [
    [TOGGLE_SEL, 0, 'iconSidebarToggle', 15],
    ['button[aria-label="后退"],button[aria-label="Back"],[data-testid="nav-back-button"]', 0, 'iconArrowLeft', 14, 1],
    ['button[aria-label="前进"],button[aria-label="Forward"],[data-testid="nav-forward-button"]', 0, 'iconArrowRight', 14, 1],
    ['[data-testid="sidebar-search-button"]', 0, 'iconSearch', 14],
    ['[data-testid="conversation-filter-button"]', 0, 'iconSearch', 13],
    ['[data-testid="new-conversation-button"]', 1, 'new-chat', 16],
    ['[data-testid="automations-button"]', 0, 'iconBolt', 14],
    ['[data-testid="plugins-button"]', 0, 'iconPlugins', 14],
    ['[data-testid="settings-button"],[data-testid="open-settings-button"]', 0, 'iconSettings', 15, 2],
    ['[data-testid="sidebar-add-project-button"]', 0, 'iconPlus', 14],
    ['[data-testid="customize-sidebar-button"]', 0, 'iconMoreHorizontal', 15],
    ['[data-testid="toggle-aux-sidebar"]', 0, 'iconRightDrawer', 15],
    ['[data-testid="add-context-button"]', 1, 'attach', 16],
    ['[data-testid="ag-prism-dock-trigger"]', 1, 'prism-dock', 17],
  ];

  const stateToTier = (st) => (st === 'error' ? 'error' : (st === 'thinking' || st === 'task' || st === 'settling') ? 'running' : (st === 'approval' || st === 'question') ? 'waiting' : st === 'done-unread' ? 'unread' : 'none');

  function isZhLocale(doc) {
    if (String(doc?.documentElement?.lang || '').toLowerCase().startsWith('zh')) return true;
    return /[\u4e00-\u9fff]/.test(String(doc?.querySelector?.('[data-testid="new-conversation-button"]')?.textContent || ''));
  }

  function formatStatusLabel(st, elapsedMs, zh) {
    const s = Math.max(0.1, elapsedMs / 1000).toFixed(1) + 's';
    const zhMap = { thinking: `正在思考 · ${s}`, task: `后台任务运行中 · ${s}`, approval: '等待你的批准', question: '等待你的回复', error: '执行异常 · 点击查看', 'done-unread': '已完成 · 未读', settling: '正在收尾' };
    const enMap = { thinking: `Thinking · ${s}`, task: `Running task · ${s}`, approval: 'Waiting for approval', question: 'Waiting for reply', error: 'Needs attention', 'done-unread': 'Completed · Unread', settling: 'Finishing up' };
    return (zh ? zhMap : enMap)[st] || '';
  }

  function mkOwned(doc, tag, cls, attrs) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    el.setAttribute(OWNED, '1');
    if (attrs) for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }

  function createIconsStatusController(doc, opts) {
    const isSuspendedFn = typeof opts?.isSuspended === 'function' ? opts.isSuspended : () => false;
    let destroyed = false, polarity = 'dark', suspended = false, isCollapsed = false;
    let statusEngine = null, nextWeakId = 1, brandSeq = 1, railSig = '';
    let railBox = null, mercuryPill = null, mercuryList = null, lastActiveRow = null;
    let mercuryRaf = 0, expandTimer = 0, localTimer = 0, tipTimer = 0, wsHiliteTimer = 0;
    let tipEl = null, tipText = null, tipAnchor = null, wsHiliteEl = null;
    let obsToggle = null, htmlObs = null, toggleObs = null, listRo = null, obsList = null;

    const mountedIcons = new Map(), mountedBrands = new Map(), mountedCarets = new Map();
    const markedNavs = new Set(), hiddenSvgs = new Set(), replacedSpinners = new Set();
    const markedRows = new Set(), markedTimes = new Set(), statusSlots = new Map();
    const rowWeakIds = new WeakMap(), slotToTid = new WeakMap(), listeners = [];

    const getKit = () => root.__agPrismBorealisKitEngine || null;
    const canMicro = () => typeof root.DOMParser === 'function' && typeof doc?.importNode === 'function';
    const isRowSelected = (el) => el?.getAttribute?.('data-selected') === 'true' || el?.getAttribute?.('data-active') === '1' || Boolean(el?.classList?.contains?.('is-active'));

    function isMotionReduced() {
      if (destroyed || suspended || isSuspendedFn()) return true;
      const html = doc?.documentElement;
      if (html?.getAttribute?.('data-ag-borealis-motion') === 'off' || html?.getAttribute?.('data-ag-cs-win-blur') === '1') return true;
      try { return typeof root.matchMedia === 'function' && root.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch { return false; }
    }

    function tagKitSvgs(node) {
      if (!node) return;
      if (String(node.tagName || '').toLowerCase() === 'svg') node.setAttribute(KIT_SVG, '1');
      const list = node.querySelectorAll?.('svg') || [];
      for (let i = 0; i < list.length; i += 1) list[i].setAttribute(KIT_SVG, '1');
    }

    function hideSvg(svg) {
      if (!svg) return;
      if (svg.getAttribute(HIDDEN_SVG) !== '1') svg.setAttribute(HIDDEN_SVG, '1');
      try { svg.style?.setProperty?.('display', 'none', 'important'); svg.style?.setProperty?.('visibility', 'hidden', 'important'); } catch {}
      hiddenSvgs.add(svg);
    }

    function hideOrigSvgsInBtn(btn) {
      if (!btn || typeof btn.querySelectorAll !== 'function') return null;
      try {
        btn.querySelectorAll('.ag-anim-icon')?.forEach?.((n) => n.remove?.());
        if (btn.hasAttribute?.('data-ag-cs-icon-injected')) btn.removeAttribute('data-ag-cs-icon-injected');
      } catch {}
      const svgs = btn.querySelectorAll('svg');
      let first = null;
      for (let i = 0; i < svgs.length; i += 1) {
        const s = svgs[i];
        if (s.getAttribute(KIT_SVG) === '1' || s.closest?.(`.ag-br-kit-icon, .ag-br-settings-caret, [${OWNED}="1"]`)) continue;
        hideSvg(s);
        if (!first && s.parentNode === btn) first = s;
      }
      return first;
    }

    function keepKitVisible(wrap) {
      if (!wrap) return;
      try { wrap.querySelectorAll?.('.ag-anim-icon')?.forEach?.((n) => n.remove?.()); } catch {}
      try {
        wrap.querySelectorAll?.(`[${KIT_SVG}="1"]`)?.forEach?.((s) => {
          s.removeAttribute('data-ag-cs-orig-svg'); s.removeAttribute('hidden');
          try { s.hidden = false; s.style?.removeProperty?.('display'); } catch {}
        });
      } catch {}
    }

    function pruneMap(map, getNode) {
      for (const [k, v] of Array.from(map.entries())) {
        const node = getNode ? getNode(v) : v;
        if (!k || k.isConnected === false || !node || node.isConnected === false) {
          try { node?.remove?.(); } catch {}
          map.delete(k);
        }
      }
    }

    function pruneSet(set) {
      for (const el of Array.from(set)) {
        if (!el || el.isConnected === false) set.delete(el);
      }
    }

    function pruneEphemeralRefs() {
      for (const s of [markedNavs, hiddenSvgs, replacedSpinners, markedRows, markedTimes]) pruneSet(s);
      if (lastActiveRow?.isConnected === false) lastActiveRow = null;
      if (tipAnchor?.isConnected === false) hideTooltip();
      if (wsHiliteEl?.isConnected === false) wsHiliteEl = null;
    }

    function insertLeading(btn, wrap, before) {
      if (before && before.parentNode === btn) btn.insertBefore(wrap, before);
      else if (btn.firstChild) btn.insertBefore(wrap, btn.firstChild);
      else btn.appendChild(wrap);
    }

    function syncBrandMarks() {
      const kit = getKit();
      if (!kit || typeof kit.createBorealisBrandMark !== 'function' || !doc?.querySelectorAll) return;
      pruneMap(mountedBrands, (v) => v.wrap);
      let nodes; try { nodes = doc.querySelectorAll(BRAND_SEL); } catch { return; }
      for (let i = 0; i < nodes.length; i += 1) {
        const btn = nodes[i];
        if (!btn) continue;
        const cur = mountedBrands.get(btn);
        if (cur && cur.wrap.parentNode === btn && cur.polarity === polarity) { btn.setAttribute(BRAND_SWAPPED, '1'); keepKitVisible(cur.wrap); continue; }
        if (cur) { try { cur.wrap.remove(); } catch {} mountedBrands.delete(btn); }
        let orig = null;
        const svgs = btn.querySelectorAll?.('svg') || [];
        for (let j = 0; j < svgs.length; j += 1) if (svgs[j].getAttribute(KIT_SVG) !== '1' && !svgs[j].closest?.('.ag-br-brand-icon')) { orig = svgs[j]; break; }
        let mark = null; try { mark = kit.createBorealisBrandMark(polarity, 18, `br-sb-${brandSeq++}`); } catch {}
        if (!mark) continue;
        tagKitSvgs(mark); if (orig) hideSvg(orig); btn.setAttribute(BRAND_SWAPPED, '1');
        const wrap = mkOwned(doc, 'span', 'ag-br-kit-icon ag-br-brand-icon', { 'aria-hidden': 'true' });
        wrap.appendChild(mark); insertLeading(btn, wrap, orig); mountedBrands.set(btn, { wrap, polarity });
      }
    }

    function syncNavigationIcons() {
      const kit = getKit();
      if (!kit || !doc?.querySelectorAll) return;
      pruneMap(mountedIcons); pruneMap(mountedCarets);
      for (let s = 0; s < ICON_SPECS.length; s += 1) {
        const [sel, isMicro, name, sz, flag] = ICON_SPECS[s];
        let nodes; try { nodes = doc.querySelectorAll(sel); } catch { continue; }
        for (let i = 0; i < nodes.length; i += 1) {
          const raw = nodes[i];
          if (!raw || raw.closest?.(`[data-testid="app-logo-menu-trigger"], [${OWNED}="1"]`)) continue;
          const tag = String(raw.tagName || '').toUpperCase();
          const btn = tag !== 'BUTTON' && tag !== 'A' && raw.querySelector?.('button') ? raw.querySelector('button') : raw;
          if (!btn) continue;
          if (flag === 1) { btn.setAttribute(NAV_BTN, '1'); markedNavs.add(btn); }
          const cur = mountedIcons.get(btn);
          if (cur && cur.parentNode === btn) { btn.setAttribute(SWAPPED, '1'); keepKitVisible(cur); hideOrigSvgsInBtn(btn); }
          else if (!btn.closest?.(`[${SWAPPED}="1"]`) && !btn.querySelector?.(`[${SWAPPED}="1"], .ag-br-kit-icon`)) {
            let icon = null;
            try {
              if (isMicro && canMicro() && typeof kit.createMicroIconDual === 'function') icon = kit.createMicroIconDual(name, sz || 16);
              else if (!isMicro && typeof kit[name] === 'function') icon = kit[name](sz || 15);
            } catch {}
            if (!icon) continue;
            tagKitSvgs(icon); const first = hideOrigSvgsInBtn(btn); btn.setAttribute(SWAPPED, '1');
            const wrap = mkOwned(doc, 'span', 'ag-br-kit-icon', { 'aria-hidden': 'true' });
            wrap.appendChild(icon); insertLeading(btn, wrap, first); mountedIcons.set(btn, wrap);
          } else hideOrigSvgsInBtn(btn);
          if (flag === 2 && typeof kit.iconChevronDown === 'function' && !mountedCarets.has(btn)) {
            const cSvg = kit.iconChevronDown(12);
            if (cSvg) {
              tagKitSvgs(cSvg);
              const caret = mkOwned(doc, 'span', 'ag-br-settings-caret', { 'aria-hidden': 'true' });
              caret.appendChild(cSvg); btn.appendChild(caret); mountedCarets.set(btn, caret);
            }
          }
        }
      }
    }

    function getRowTid(el, prefix) {
      const cid = el.getAttribute?.('data-cascade-id') || el.getAttribute?.('data-conversation-id') || el.getAttribute?.('data-conv-id');
      if (cid) return `${prefix}:${cid}`;
      let id = rowWeakIds.get(el);
      if (!id) { id = `${prefix}:w${nextWeakId++}`; rowWeakIds.set(el, id); }
      return id;
    }

    function markRowTime(row) {
      const els = row?.querySelectorAll?.('span, time') || [];
      for (let i = 0; i < els.length; i += 1) {
        const el = els[i];
        if (!el || el.getAttribute?.(ROW_TIME) === '1' || el.children?.length > 0 || el.closest?.('.ag-br-status-slot, .agy-row-actions, .agy-row-shortcut-badge')) continue;
        const txt = String(el.textContent || '').trim();
        if (txt && txt.length <= 10 && TIME_RE.test(txt)) { el.setAttribute(ROW_TIME, '1'); markedTimes.add(el); }
      }
    }

    function syncRowActiveAttr(row, st) {
      if (!row?.setAttribute) return;
      if (st && st !== 'idle') { row.setAttribute(ROW_ACTIVE, '1'); markedRows.add(row); markRowTime(row); }
      else {
        if (row.getAttribute?.(ROW_ACTIVE) === '1') row.removeAttribute(ROW_ACTIVE);
        markedRows.delete(row);
      }
    }

    function unregisterStatusThread(eng, tid, rec) {
      const targetRec = rec || statusSlots.get(tid) || null;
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
      if (targetRec?.slot) { if (tipAnchor === targetRec.slot) hideTooltip(); try { targetRec.slot.remove(); } catch {} }
      if (targetRec?.host) syncRowActiveAttr(targetRec.host, 'idle');
      statusSlots.delete(tid);
    }

    function ensureStatusEngine() {
      if (statusEngine || destroyed) return statusEngine;
      const kit = getKit();
      if (!kit || typeof kit.SidebarStatusEngine !== 'function') return null;
      try {
        statusEngine = new kit.SidebarStatusEngine({
          theme: polarity,
          isReducedMotion: () => isMotionReduced(),
          onSettleComplete(tid) {
            if (destroyed || !statusEngine) return;
            const rec = statusSlots.get(tid);
            if (!rec || !rec.host || rec.host.isConnected === false) { unregisterStatusThread(statusEngine, tid, rec); return; }
            const next = isRowSelected(rec.host) ? 'idle' : 'done-unread';
            if (next === 'idle') { unregisterStatusThread(statusEngine, tid, rec); return; }
            statusEngine.setThreadState(tid, next); rec.state = next; syncRowActiveAttr(rec.host, next);
          },
        });
      } catch { statusEngine = null; }
      return statusEngine;
    }

    function inferState(row, spinner, prev, flags) {
      if (row.getAttribute?.('data-ag-cs-row-error') === '1' || row.querySelector?.('[data-agent-state="error"], [data-status="error"]')) return 'error';
      if (flags?.amber || row.querySelector?.('[data-agent-state="waiting"], [data-status="approval"], [aria-label*="approval" i]')) return 'approval';
      if (row.querySelector?.('[data-status="question"], [aria-label*="question" i]')) return 'question';
      if (row.getAttribute?.('data-ag-cs-row-running') === '1' || Boolean(spinner)) {
        if (spinner?.getAttribute?.('data-testid') === 'status-task-running' || row.getAttribute?.('data-ag-sub-running') === '1' || row.querySelector?.('[data-ag-sub-running="1"], [data-testid="background-task-row"], [data-testid="status-task-running"]')) return 'task';
        return 'thinking';
      }
      if (prev === 'thinking' || prev === 'task') return 'begin-settle';
      if (prev === 'settling') return 'keep-settling';
      const sel = isRowSelected(row);
      if (flags?.unread && !sel) return 'done-unread';
      if (prev === 'done-unread') return sel ? 'idle' : 'done-unread';
      return 'idle';
    }

    function hideSpinners(host, kept) {
      const all = host?.querySelectorAll?.(`${NATIVE_SP_SEL}, .ag-prism-part-spinner, .ag-prism-sb-spin`) || [];
      for (let i = 0; i < all.length; i += 1) {
        if (!all[i] || all[i] === kept) continue;
        all[i].setAttribute(REPLACED_SP, '1');
        try { all[i].style?.setProperty?.('display', 'none', 'important'); } catch {}
        replacedSpinners.add(all[i]);
      }
    }

    function ensureSlot(tid, host, spinner, eng) {
      let rec = statusSlots.get(tid);
      if (!rec || !rec.slot || rec.host !== host) {
        if (rec?.slot) { if (tipAnchor === rec.slot) hideTooltip(); try { rec.slot.remove(); } catch {} }
        const slot = mkOwned(doc, 'span', 'ag-br-status-slot', { 'data-testid': 'borealis-status-badge', 'data-state': 'idle', 'aria-hidden': 'true' });
        rec = { host, slot, state: 'idle', startedAt: Date.now() };
        statusSlots.set(tid, rec); slotToTid.set(slot, tid); eng.registerThread(tid, slot, 'idle');
      }
      if (spinner && spinner.parentNode) {
        spinner.setAttribute(REPLACED_SP, '1');
        try { spinner.style?.setProperty?.('display', 'none', 'important'); } catch {}
        replacedSpinners.add(spinner);
        hideSpinners(host, spinner);
        if (rec.slot.parentNode !== spinner.parentNode) spinner.parentNode.insertBefore(rec.slot, spinner);
      } else {
        hideSpinners(host, null);
        const last = host.lastElementChild;
        const target = host.querySelector?.('.ag-prism-part-conv-meta') || (last && String(last.className || '').includes('shrink-0') ? last : host);
        if (rec.slot.parentNode !== target) target.appendChild(rec.slot);
      }
      return rec;
    }

    function applyRowStatus(tid, row, spinner, eng, flags) {
      const prev = eng.getThreadState(tid), desired = inferState(row, spinner, prev, flags);
      if (desired === 'idle') {
        if (statusSlots.has(tid) || eng.entries?.has?.(tid)) unregisterStatusThread(eng, tid, statusSlots.get(tid));
        syncRowActiveAttr(row, 'idle'); return;
      }
      const rec = ensureSlot(tid, row, spinner, eng);
      let finalSt = prev;
      if (desired === 'begin-settle') { eng.beginSettle(tid, prev === 'task' ? 'task' : 'thinking'); finalSt = 'settling'; }
      else if (desired !== 'keep-settling' && desired !== prev) {
        eng.setThreadState(tid, desired); finalSt = desired;
        if (desired === 'thinking' || desired === 'task') rec.startedAt = Date.now();
      }
      rec.state = finalSt;
      syncRowActiveAttr(row, finalSt);
    }

    function syncSidebarStatuses() {
      const eng = ensureStatusEngine();
      if (!eng || !doc?.querySelectorAll) return;
      const alive = new Set();

      const scanRows = (sel, prefix, spSel, flagFn) => {
        const list = doc.querySelectorAll(sel);
        for (let i = 0; i < list.length; i += 1) {
          const r = list[i], tid = getRowTid(r, prefix);
          alive.add(tid);
          applyRowStatus(tid, r, r.querySelector?.(spSel) || null, eng, flagFn ? flagFn(r) : null);
        }
      };
      scanRows('[data-testid="conversation-row-sidebar"]', 'sb', NATIVE_SP_SEL, null);
      scanRows('.ag-prism-part-conv-row', 'pp', '.ag-prism-part-spinner', (r) => ({ unread: Boolean(r.querySelector?.('.ag-pp-ud')) }));
      scanRows('.ag-prism-sb-row', 'st', '.ag-prism-sb-spin', (r) => ({ amber: Boolean(r.querySelector?.('.ag-prism-sb-amber')) }));

      const ovSpinners = doc.querySelectorAll(`[data-testid="overview-panel"] :is(${NATIVE_SP_SEL})`);
      for (let i = 0; i < ovSpinners.length; i += 1) {
        const sp = ovSpinners[i];
        if (!sp || sp.closest?.('[data-testid="conversation-row-sidebar"]')) continue;
        const host = sp.closest?.('[data-testid="subagent-node"], [data-testid="running-row"], [data-testid="background-task-row"]') || sp.parentElement;
        if (!host) continue;
        const tid = getRowTid(host, 'ov');
        alive.add(tid);
        const rec = ensureSlot(tid, host, sp, eng);
        const kind = host.getAttribute?.('data-testid') === 'background-task-row' || sp.getAttribute?.('data-testid') === 'status-task-running' ? 'task' : 'thinking';
        if (eng.getThreadState(tid) !== kind) { eng.setThreadState(tid, kind); rec.startedAt = Date.now(); }
        rec.state = kind;
      }

      for (const [tid, rec] of Array.from(statusSlots.entries())) {
        if (!alive.has(tid) || !rec.host || rec.host.isConnected === false || !rec.slot || rec.slot.isConnected === false) unregisterStatusThread(eng, tid, rec);
      }
      if (eng.entries?.entries) {
        for (const [tid, e] of Array.from(eng.entries.entries())) {
          if (!statusSlots.has(tid) || !e?.slotEl || e.slotEl.isConnected === false) unregisterStatusThread(eng, tid, statusSlots.get(tid) || null);
        }
      }
    }

    function stopTipTimer() { if (tipTimer) { root.clearInterval?.(tipTimer); tipTimer = 0; } }
    function hideTooltip() { stopTipTimer(); tipAnchor = null; if (tipEl) tipEl.setAttribute('data-visible', '0'); }

    function updateTooltip() {
      if (!tipEl || !tipAnchor || tipAnchor.isConnected === false) { hideTooltip(); return; }
      const tid = slotToTid.get(tipAnchor);
      const rec = tid ? statusSlots.get(tid) : null;
      const st = rec?.state || tipAnchor.getAttribute?.('data-state') || 'idle';
      const lbl = st && st !== 'idle' ? formatStatusLabel(st, Date.now() - (rec?.startedAt || Date.now()), isZhLocale(doc)) : '';
      if (!lbl) { hideTooltip(); return; }
      tipEl.setAttribute('data-state', st);
      if (tipText) tipText.textContent = lbl;
    }

    function showTooltip(slot) {
      if (destroyed || !slot?.getBoundingClientRect || slot.getAttribute?.('data-state') === 'idle' || !doc?.body) return;
      if (!tipEl || !tipEl.isConnected) {
        tipEl = mkOwned(doc, 'div', 'ag-br-status-tooltip', { role: 'tooltip', 'data-visible': '0' });
        const dot = doc.createElement('span'); dot.className = 'ag-br-status-tooltip-dot';
        tipText = doc.createElement('span');
        tipEl.appendChild(dot); tipEl.appendChild(tipText);
        doc.body.appendChild(tipEl);
      }
      tipAnchor = slot;
      updateTooltip();
      const r = slot.getBoundingClientRect();
      const tw = tipEl.offsetWidth || 128, th = tipEl.offsetHeight || 26;
      const vw = root.innerWidth || 1280, vh = root.innerHeight || 800;
      let left = r.right + 10;
      if (left + tw + 10 > vw) left = Math.max(8, r.left - tw - 10);
      tipEl.style.left = `${Math.round(left)}px`;
      tipEl.style.top = `${Math.round(Math.max(8, Math.min(vh - th - 8, r.top + r.height / 2 - th / 2)))}px`;
      tipEl.setAttribute('data-visible', '1');
      stopTipTimer();
      const st = slot.getAttribute?.('data-state');
      if ((st === 'thinking' || st === 'task') && typeof root.setInterval === 'function' && !isMotionReduced()) {
        tipTimer = root.setInterval(updateTooltip, 200);
      }
    }

    function observeListResize(list) {
      if (typeof root.ResizeObserver !== 'function' || list === obsList) return;
      try { listRo?.disconnect?.(); } catch {}
      listRo = null; obsList = list;
      if (!list) return;
      try { listRo = new root.ResizeObserver(() => { if (!destroyed) syncMercuryPill(true); }); listRo.observe(list); } catch { listRo = null; }
    }

    function syncMercuryPill(forceInstant) {
      if (destroyed || !doc) return;
      const list = doc.querySelector?.(LIST_SEL);
      if (!list?.getBoundingClientRect) {
        if (mercuryList) { try { mercuryList.removeAttribute(MERCURY_READY); } catch {} mercuryList = null; }
        return;
      }
      if (mercuryList !== list) {
        if (mercuryList) try { mercuryList.removeAttribute(MERCURY_READY); } catch {}
        if (mercuryPill && mercuryPill.parentNode !== list) { try { mercuryPill.remove(); } catch {} mercuryPill = null; }
        mercuryList = list;
        observeListResize(list);
      }
      if (!mercuryPill || mercuryPill.parentNode !== list) {
        mercuryPill = mkOwned(doc, 'div', 'ag-br-side-pill-indicator', { 'aria-hidden': 'true', 'data-visible': '0' });
        if (list.firstChild) list.insertBefore(mercuryPill, list.firstChild);
        else list.appendChild(mercuryPill);
      }
      const row = isCollapsed ? null : list.querySelector?.(ACTIVE_ROW_SEL);
      if (!row?.getBoundingClientRect) {
        mercuryPill.setAttribute('data-visible', '0'); list.removeAttribute(MERCURY_READY); lastActiveRow = null; return;
      }
      const lr = list.getBoundingClientRect(), rr = row.getBoundingClientRect();
      if (rr.width < 8 || rr.height < 8 || lr.width < 20) {
        mercuryPill.setAttribute('data-visible', '0'); list.removeAttribute(MERCURY_READY); return;
      }
      const snap = Boolean(forceInstant || !lastActiveRow || lastActiveRow === row || isMotionReduced());
      if (snap) mercuryPill.setAttribute('data-instant', '1'); else mercuryPill.removeAttribute('data-instant');
      mercuryPill.style.width = `${Math.round(rr.width)}px`;
      mercuryPill.style.height = `${Math.round(rr.height)}px`;
      mercuryPill.style.transform = `translate3d(${Math.round(rr.left - lr.left + (list.scrollLeft || 0))}px, ${Math.round(rr.top - lr.top + (list.scrollTop || 0))}px, 0)`;
      mercuryPill.setAttribute('data-visible', '1');
      list.setAttribute(MERCURY_READY, '1');
      lastActiveRow = row;
      if (snap && typeof root.requestAnimationFrame === 'function') {
        if (mercuryRaf) root.cancelAnimationFrame?.(mercuryRaf);
        mercuryRaf = root.requestAnimationFrame(() => { mercuryRaf = 0; if (!destroyed && mercuryPill) mercuryPill.removeAttribute('data-instant'); });
      }
    }

    const WS_ID_ATTRS = ['data-project-id', 'data-sidebar-section-drop-id', 'data-sidebar-section-id', 'data-workspace-id', 'data-path'];
    const cleanWsId = (raw) => { const s = String(raw || '').trim(); return !s || s === 'main-section-header' || s === 'standalone' ? '' : s; };
    const readWsName = (hdr) => String((hdr?.querySelector?.('[data-testid="project-header-label"], .ag-prism-part-proj-name') || hdr)?.textContent || '').trim().replace(/\s+/g, ' ');
    function readWsId(hdr) {
      let cur = hdr;
      for (let d = 0; d < 7 && cur; d += 1) {
        for (let i = 0; i < WS_ID_ATTRS.length; i += 1) { const v = cleanWsId(cur.getAttribute?.(WS_ID_ATTRS[i])); if (v) return v; }
        if (cur.getAttribute?.('data-testid') === 'conversation-list-sidebar') break;
        cur = cur.parentElement || cur.parentNode;
      }
      return '';
    }

    function isHeaderHidden(hdr, list) {
      if (!hdr || hdr.isConnected === false) return true;
      const gcs = typeof root.getComputedStyle === 'function' ? root.getComputedStyle : null;
      const collapsedGrid = hdr.classList?.contains?.('ag-prism-part-proj-btn')
        ? (hdr.closest?.('.ag-prism-part-grid[data-collapsed="1"]') || (hdr.closest?.('.ag-prism-part-section[data-collapsed="true"]') ? hdr.closest?.('.ag-prism-part-grid') : null))
        : null;
      let inCollapsedGrid = Boolean(collapsedGrid), cur = hdr;
      while (cur && cur !== list && cur !== doc && cur !== doc?.documentElement) {
        if (cur.hidden === true || cur.getAttribute?.('aria-hidden') === 'true') return true;
        const st = cur.style;
        if (st?.display === 'none' || (!inCollapsedGrid && (st?.visibility === 'hidden' || st?.pointerEvents === 'none'))) return true;
        const parent = cur.parentElement || cur.parentNode;
        const isShell = parent === list || Boolean(cur.classList?.contains?.('ag-prism-partitions-root'));
        if (gcs) {
          try {
            const cs = gcs(cur);
            if (cs && ((!inCollapsedGrid && (cs.visibility === 'hidden' || cs.pointerEvents === 'none')) || ((!isCollapsed || !isShell) && cs.display === 'none'))) return true;
          } catch {}
        }
        if (cur === collapsedGrid) inCollapsedGrid = false;
        cur = parent;
      }
      return false;
    }

    function listWorkspaceHeaders(list) {
      if (!list?.querySelectorAll) return [];
      const all = Array.from(list.querySelectorAll('.ag-prism-part-proj-btn')).concat(Array.from(list.querySelectorAll('[data-testid="project-header"]')));
      return all.filter((h) => !isHeaderHidden(h, list));
    }

    function collectRailWorkspaces(list) {
      const out = [], seenIds = new Set(), seenNames = new Set(), hdrs = listWorkspaceHeaders(list);
      for (let i = 0; i < hdrs.length && out.length < 14; i += 1) {
        const hdr = hdrs[i], name = readWsName(hdr), id = readWsId(hdr), normName = name.toLowerCase();
        if (!name || (id ? seenIds.has(id) : seenNames.has(normName))) continue;
        if (id) seenIds.add(id);
        seenNames.add(normName);
        const grp = hdr.closest?.('.ag-prism-part-project') || hdr.closest?.('[data-sidebar-section-drop-id], [data-sidebar-section-id]') || hdr.closest?.('[data-testid="project-header-container"]')?.parentElement || hdr.parentElement?.parentElement;
        let active = false, tier = 'none';
        const rows = grp?.querySelectorAll?.('[data-testid="conversation-row-sidebar"], .ag-prism-part-conv-row') || [];
        for (let r = 0; r < rows.length; r += 1) {
          if (isRowSelected(rows[r])) active = true;
          const st = rows[r].querySelector?.('.ag-br-status-slot')?.getAttribute?.('data-state') || (rows[r].getAttribute?.('data-ag-cs-row-running') === '1' ? 'thinking' : 'idle');
          const t = stateToTier(st);
          if (TIER_RANK[t] > TIER_RANK[tier]) tier = t;
        }
        out.push({ id, name, normName, active, tier });
      }
      return out;
    }

    function findLiveWorkspaceHeader(id, normName) {
      const hdrs = listWorkspaceHeaders(doc?.querySelector?.(LIST_SEL));
      if (id) { for (let i = 0; i < hdrs.length; i += 1) if (readWsId(hdrs[i]) === id) return hdrs[i]; }
      for (let i = 0; i < hdrs.length; i += 1) if (readWsName(hdrs[i]).toLowerCase() === normName) return hdrs[i];
      return null;
    }

    function expandFocusWs(id, normName) {
      const html = doc?.documentElement;
      if (html?.getAttribute?.('data-ag-cs-sidebar-collapsed') === '1') html.removeAttribute('data-ag-cs-sidebar-collapsed');
      const tb = doc?.querySelector?.(TOGGLE_SEL);
      if (tb?.getAttribute?.('aria-expanded') === 'false') try { tb.click(); } catch {}
      scheduleLocalSync(20);
      const focusNow = () => {
        if (destroyed) return;
        const liveHdr = findLiveWorkspaceHeader(id, normName);
        if (!liveHdr || liveHdr.isConnected === false) return;
        const partSec = liveHdr.closest?.('.ag-prism-part-section[data-collapsed="true"]');
        if (partSec) try { partSec.querySelector?.('.ag-prism-part-sec-toggle')?.click?.(); } catch {}
        if (liveHdr.getAttribute?.('aria-expanded') === 'false') try { liveHdr.click(); } catch {}
        try { liveHdr.scrollIntoView?.({ block: 'nearest', behavior: isMotionReduced() ? 'auto' : 'smooth' }); } catch {}
        if (wsHiliteEl && wsHiliteEl !== liveHdr) try { wsHiliteEl.removeAttribute(WS_HILITE_ATTR); } catch {}
        wsHiliteEl = liveHdr; try { liveHdr.setAttribute(WS_HILITE_ATTR, '1'); } catch {}
        if (wsHiliteTimer) root.clearTimeout?.(wsHiliteTimer);
        if (typeof root.setTimeout === 'function') {
          wsHiliteTimer = root.setTimeout(() => { wsHiliteTimer = 0; if (wsHiliteEl) try { wsHiliteEl.removeAttribute(WS_HILITE_ATTR); } catch {} wsHiliteEl = null; }, 700);
        }
      };
      if (typeof root.setTimeout === 'function') { if (expandTimer) root.clearTimeout?.(expandTimer); expandTimer = root.setTimeout(() => { expandTimer = 0; focusNow(); }, 95); }
      else focusNow();
    }

    function syncCollapsedRail() {
      const html = doc?.documentElement;
      if (!html) return;
      const next = html.getAttribute?.('data-ag-cs-sidebar-collapsed') === '1' || doc.querySelector?.(TOGGLE_SEL)?.getAttribute?.('aria-expanded') === 'false';
      const changed = next !== isCollapsed;
      isCollapsed = next;
      if (next) html.setAttribute(COLLAPSED_ATTR, '1'); else html.removeAttribute(COLLAPSED_ATTR);

      if (changed) {
        hideTooltip();
        try {
          if (typeof root.CustomEvent === 'function' && typeof root.dispatchEvent === 'function') {
            root.dispatchEvent(new root.CustomEvent('ag-borealis-sidebar-toggle', { detail: { expanded: !next, collapsed: next } }));
          }
          root.__agPrismBorealis?.onSidebarToggle?.({ expanded: !next, collapsed: next });
        } catch {}
      }

      const list = doc.querySelector?.(LIST_SEL);
      if (!list) return;
      if (!railBox || railBox.parentNode !== list) {
        if (railBox) try { railBox.remove(); } catch {}
        railBox = mkOwned(doc, 'div', 'ag-br-rail-monograms', { role: 'list' });
        list.appendChild(railBox);
        railSig = '';
      }
      if (!next) return;

      const wsList = collectRailWorkspaces(list);
      const sig = wsList.map((w) => `${w.id || w.normName}:${w.name}:${w.active ? 1 : 0}:${w.tier}`).join('|');
      if (sig === railSig) return;
      railSig = sig;
      while (railBox.firstChild) railBox.removeChild(railBox.firstChild);
      if (!wsList.length) return;

      const div = doc.createElement('div'); div.className = 'ag-br-rail-divider'; div.setAttribute('aria-hidden', 'true');
      railBox.appendChild(div);
      const kit = getKit();
      for (let i = 0; i < wsList.length; i += 1) {
        const ws = wsList[i], wsId = ws.id, wsNorm = ws.normName;
        const btn = doc.createElement('button');
        btn.type = 'button'; btn.className = 'ag-br-rail-mono-btn';
        btn.setAttribute('role', 'listitem'); btn.setAttribute('title', ws.name); btn.setAttribute('aria-label', ws.name);
        if (wsId) btn.setAttribute('data-project-id', wsId);
        if (ws.active) btn.setAttribute('data-active', '1');
        const folder = typeof kit?.iconWorkspaceFolder === 'function' ? kit.iconWorkspaceFolder(16) : null;
        if (folder) { tagKitSvgs(folder); btn.appendChild(folder); } else btn.textContent = ws.name.slice(0, 1).toUpperCase();
        if (ws.tier !== 'none') {
          const dot = doc.createElement('span'); dot.className = 'ag-br-rail-status-dot';
          dot.setAttribute('data-tier', ws.tier); dot.setAttribute('aria-hidden', 'true');
          btn.appendChild(dot);
        }
        btn.addEventListener('click', () => expandFocusWs(wsId, wsNorm));
        railBox.appendChild(btn);
      }
    }

    function scheduleLocalSync(ms) {
      if (destroyed || localTimer) return;
      if (typeof root.setTimeout !== 'function') { syncCollapsedRail(); syncMercuryPill(false); return; }
      localTimer = root.setTimeout(() => { localTimer = 0; if (!destroyed) { syncCollapsedRail(); syncMercuryPill(false); } }, ms || 16);
    }

    function setupWatchers() {
      if (listeners.length === 0 && doc?.addEventListener) {
        const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); listeners.push([t, ev, fn, cap]); } };
        addL(doc, 'pointerover', (e) => { const s = e.target?.closest?.('.ag-br-status-slot'); if (s && s !== tipAnchor) showTooltip(s); }, true);
        addL(doc, 'pointerout', (e) => { if (tipAnchor && (!e.relatedTarget || !tipAnchor.contains?.(e.relatedTarget)) && e.target?.closest?.('.ag-br-status-slot') === tipAnchor) hideTooltip(); }, true);
        addL(doc, 'click', (e) => { if (e.target?.closest?.(`${TOGGLE_SEL}, [data-testid="conversation-row-sidebar"], .ag-prism-part-conv-row, [data-testid="project-header"], .ag-prism-part-proj-btn`)) scheduleLocalSync(18); }, true);
        addL(root, 'blur', () => hideTooltip(), false);
        addL(root, 'resize', () => { hideTooltip(); if (!destroyed) syncMercuryPill(true); }, false);
      }
      if (!htmlObs && typeof root.MutationObserver === 'function' && doc?.documentElement) {
        try { htmlObs = new root.MutationObserver(() => scheduleLocalSync(0)); htmlObs.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-ag-cs-sidebar-collapsed', 'data-ag-cs-resizing'] }); } catch { htmlObs = null; }
      }
      if (typeof root.MutationObserver === 'function') {
        const tb = doc?.querySelector?.(TOGGLE_SEL) || null;
        if (tb !== obsToggle) {
          try { toggleObs?.disconnect?.(); } catch {}
          toggleObs = null; obsToggle = tb;
          if (tb) try { toggleObs = new root.MutationObserver(() => scheduleLocalSync(0)); toggleObs.observe(tb, { attributes: true, attributeFilter: ['aria-expanded'] }); } catch { toggleObs = null; }
        }
      }
    }

    function sync(nextPolarity, nextSuspended) {
      if (destroyed) return;
      const norm = nextPolarity === 'light' ? 'light' : 'dark';
      const polChanged = norm !== polarity;
      polarity = norm;
      if (typeof nextSuspended === 'boolean') suspended = nextSuspended;
      setupWatchers();
      pruneEphemeralRefs();
      syncBrandMarks();
      syncNavigationIcons();
      syncSidebarStatuses();
      syncCollapsedRail();
      syncMercuryPill(false);
      if (statusEngine) { if (polChanged) statusEngine.setTheme(polarity); statusEngine.refreshReducedMotion(); }
    }

    function setSuspended(flag) {
      const next = Boolean(flag);
      if (next === suspended) return;
      suspended = next;
      if (next) hideTooltip();
      statusEngine?.refreshReducedMotion?.();
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true; hideTooltip();
      for (const t of [localTimer, expandTimer, wsHiliteTimer]) if (t) root.clearTimeout?.(t);
      localTimer = expandTimer = wsHiliteTimer = 0;
      if (mercuryRaf) { root.cancelAnimationFrame?.(mercuryRaf); mercuryRaf = 0; }
      if (wsHiliteEl) { try { wsHiliteEl.removeAttribute(WS_HILITE_ATTR); } catch {} wsHiliteEl = null; }
      for (const o of [htmlObs, toggleObs, listRo]) try { o?.disconnect?.(); } catch {}
      htmlObs = toggleObs = listRo = obsToggle = obsList = null;
      for (const [t, ev, fn, cap] of listeners) try { t.removeEventListener?.(ev, fn, cap); } catch {}
      listeners.length = 0;
      try { statusEngine?.destroy?.(); } catch {}
      statusEngine = null;
      try { doc?.documentElement?.removeAttribute?.(COLLAPSED_ATTR); mercuryList?.removeAttribute?.(MERCURY_READY); } catch {}
      for (const n of [mercuryPill, railBox, tipEl]) try { n?.remove?.(); } catch {}
      mercuryList = mercuryPill = railBox = tipEl = tipText = lastActiveRow = null;
      const clearMap = (map, attr, fn) => { for (const [k, v] of map.entries()) { if (attr) try { k?.removeAttribute?.(attr); } catch {} try { (fn ? fn(v) : v)?.remove?.(); } catch {} } map.clear(); };
      const clearSet = (set, attr, props) => { for (const el of set) { try { el?.removeAttribute?.(attr); } catch {} if (props) for (const p of props) try { el?.style?.removeProperty?.(p); } catch {} } set.clear(); };
      clearMap(mountedBrands, BRAND_SWAPPED, (v) => v.wrap); clearMap(mountedIcons, SWAPPED); clearMap(mountedCarets, null); clearMap(statusSlots, null, (v) => v.slot);
      clearSet(markedNavs, NAV_BTN); clearSet(markedRows, ROW_ACTIVE); clearSet(markedTimes, ROW_TIME);
      clearSet(hiddenSvgs, HIDDEN_SVG, ['display', 'visibility']); clearSet(replacedSpinners, REPLACED_SP, ['display']);
    }

    return {
      sync,
      setSuspended,
      destroy,
      getDebugState: () => ({
        polarity, suspended, isCollapsed,
        mountedBrandCount: mountedBrands.size,
        mountedIconCount: mountedIcons.size,
        statusSlotCount: statusSlots.size,
        engineEntryCount: statusEngine?.entries?.size ?? 0,
        mercuryReady: Boolean(mercuryList?.getAttribute?.(MERCURY_READY) === '1'),
        rafActive: Boolean(statusEngine?.isRafActive?.()),
      }),
    };
  }

  mods.createIconsStatusController = createIconsStatusController;
})(typeof window !== 'undefined' ? window : globalThis);
