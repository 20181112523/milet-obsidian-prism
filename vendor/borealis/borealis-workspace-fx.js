(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';
  const SPRING_DEFAULT = 'cubic-bezier(0.22, 1.04, 0.36, 1)';
  const EFFECTS_FAST = 'cubic-bezier(0.31, 0.94, 0.34, 1)';

  function svgEl(doc, tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    for (const k in attrs) el.setAttribute(k, String(attrs[k]));
    return el;
  }

  function mkEl(doc, tag, cls, attrs, text) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (attrs) for (const k in attrs) el.setAttribute(k, String(attrs[k]));
    if (text != null) el.textContent = text;
    return el;
  }

  function buildSwarmWaveSvg(doc) {
    const svg = svgEl(doc, 'svg', { class: 'ag-br-swarm-wave-svg', viewBox: '0 0 44 9', fill: 'none', 'aria-hidden': 'true' });
    svg.appendChild(svgEl(doc, 'path', { d: 'M0 4.5 Q2.75 1.1 5.5 4.5 T11 4.5 T16.5 4.5 T22 4.5 T27.5 4.5 T33 4.5 T38.5 4.5 T44 4.5', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
    return svg;
  }

  function createWorkspaceFxController(hooks = {}) {
    const doc = root.document;
    const isSuspended = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
    const onHomeReturn = typeof hooks.onHomeReturn === 'function' ? hooks.onHomeReturn : null;
    const timers = new Set();
    let destroyed = false, lastViewKey = '', lastViewWasHome = false, lastHomeSendAt = 0, lastReturnBloomAt = 0;
    let transitionCount = 0, lastTransitionMode = 'none', swarmPill = null, swarmLabelEl = null;
    let dragDepth = 0, activeVeil = null, toastEl = null, toastHideTimer = 0, toastMorphTimer = 0;

    function buildDropIconSvg() {
      const svg = svgEl(doc, 'svg', { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' });
      svg.appendChild(svgEl(doc, 'path', { d: 'M8 10.5V3M8 3L5.2 5.8M8 3L10.8 5.8', stroke: 'currentColor', 'stroke-width': 1.45, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      svg.appendChild(svgEl(doc, 'path', { d: 'M3 10.5V12a1.2 1.2 0 0 0 1.2 1.2h7.6A1.2 1.2 0 0 0 13 12v-1.5', stroke: 'currentColor', 'stroke-width': 1.45, 'stroke-linecap': 'round' }));
      return svg;
    }

    function ensureRipples() {
      if (destroyed || !doc?.querySelectorAll) return;
      doc.querySelectorAll('[data-testid="agent-input-box"] .surface-composer').forEach((sc) => {
        if (!sc.querySelector('.ag-br-composer-ripple')) {
          sc.insertBefore(mkEl(doc, 'span', 'ag-br-composer-ripple', { [OWNED_ATTR]: '1', 'aria-hidden': 'true' }), sc.firstChild);
        }
        if (!sc.querySelector('.ag-br-drop-overlay')) {
          const ov = mkEl(doc, 'div', 'ag-br-drop-overlay', { [OWNED_ATTR]: '1', 'data-testid': 'borealis-drop-hint', 'aria-hidden': 'true' });
          const pill = mkEl(doc, 'span', 'ag-br-drop-pill');
          pill.appendChild(buildDropIconSvg());
          pill.appendChild(mkEl(doc, 'span', '', null, '\u677e\u624b\u6302\u8f7d\u4e3a\u4e0a\u4e0b\u6587\u82af\u7247'));
          ov.appendChild(pill);
          sc.appendChild(ov);
        }
      });
    }

    function spawnDepartureVeil(kind, durationMs) {
      if (destroyed || isSuspended() || !doc?.body) return;
      try { activeVeil?.remove?.(); } catch {}
      const veil = mkEl(doc, 'div', 'ag-br-trans-veil', { [OWNED_ATTR]: '1', 'data-kind': kind, 'aria-hidden': 'true' });
      doc.body.appendChild(veil);
      activeVeil = veil;
      const tid = setTimeout(() => { timers.delete(tid); if (activeVeil === veil) activeVeil = null; try { veil.remove(); } catch {} }, durationMs);
      timers.add(tid);
    }

    function showBorealisToast(opts = {}) {
      if (destroyed || !doc?.body) return;
      const tone = opts.tone === 'success' || opts.tone === 'warn' ? opts.tone : 'info';
      const msg = String(opts.message || '').trim();
      if (!msg) return;
      if (toastHideTimer) { clearTimeout(toastHideTimer); timers.delete(toastHideTimer); toastHideTimer = 0; }
      if (toastMorphTimer) { clearTimeout(toastMorphTimer); timers.delete(toastMorphTimer); toastMorphTimer = 0; }
      const alreadyShown = Boolean(toastEl && toastEl.isConnected);
      if (!toastEl) {
        toastEl = mkEl(doc, 'div', 'ag-br-toast', { [OWNED_ATTR]: '1', 'data-testid': 'borealis-toast', role: 'status', 'aria-live': 'polite' });
        toastEl.appendChild(mkEl(doc, 'span', 'ag-br-toast-stamp', { 'aria-hidden': 'true' }));
        toastEl.appendChild(mkEl(doc, 'span', 'ag-br-toast-msg'));
        doc.body.appendChild(toastEl);
      }
      toastEl.setAttribute('data-tone', tone);
      const txtEl = toastEl.querySelector('.ag-br-toast-msg');
      if (txtEl) txtEl.textContent = msg;
      toastEl.setAttribute('data-phase', alreadyShown ? 'morphing' : 'entering');
      if (!isSuspended()) {
        toastMorphTimer = setTimeout(() => { timers.delete(toastMorphTimer); toastMorphTimer = 0; if (toastEl && !destroyed) toastEl.setAttribute('data-phase', 'shown'); }, alreadyShown ? 180 : 220);
        timers.add(toastMorphTimer);
      } else toastEl.setAttribute('data-phase', 'shown');
      toastHideTimer = setTimeout(() => {
        timers.delete(toastHideTimer); toastHideTimer = 0;
        if (!toastEl || destroyed) return;
        toastEl.setAttribute('data-phase', 'exiting');
        const outId = setTimeout(() => {
          timers.delete(outId);
          if (toastEl && toastEl.getAttribute('data-phase') === 'exiting') { try { toastEl.remove(); } catch {} toastEl = null; }
        }, isSuspended() ? 0 : 180);
        timers.add(outId);
      }, Math.max(1200, Number(opts.durationMs) || 2400));
      timers.add(toastHideTimer);
    }
    mods.showBorealisToast = showBorealisToast;

    function fireHomeReturnBloom() {
      if (destroyed || isSuspended()) return;
      const now = Date.now();
      if (now - lastReturnBloomAt < 350) return;
      lastReturnBloomAt = now;
      const preset = doc?.documentElement?.getAttribute?.('data-ag-borealis-preset') || 'terracotta';
      try { mods.homeSurge?.playReturnBloom?.(preset); } catch {}
    }

    const FALLBACK_SPIN_SEL = '[data-testid="status-loading-spinner"], [data-testid="status-task-running"], [data-testid="task-running-spinner"], .animate-spin';
    const SELF_HIDE_SEL = '[data-ag-br-status-replaced="1"], [data-ag-br-swarm-hidden-native="1"], [data-ag-br-orig-icon-hidden="1"]';

    function isSubagentNodeRunning(node) {
      if (!node || node.isConnected === false) return false;
      if (node.getAttribute?.('data-ag-sub-running') === '1' || node.getAttribute?.('aria-busy') === 'true') return true;
      if (node.getAttribute?.('data-running') === 'true' || node.getAttribute?.('data-state') === 'running') return true;
      if (node.querySelector?.('.ag-br-status-slot[data-state="thinking"], .ag-br-status-slot[data-state="task"], .ag-br-status-slot[data-state="tool"], [data-ag-br-status="thinking"], [data-ag-br-status="task"], [data-ag-br-status="tool"]')) return true;
      if (typeof mods.swarmGlyphs?.hasLiveNativeSpinner === 'function') return mods.swarmGlyphs.hasLiveNativeSpinner(node);
      const list = node.querySelectorAll?.(FALLBACK_SPIN_SEL);
      if (!list) return false;
      for (let i = 0; i < list.length; i += 1) {
        const sp = list[i];
        if (!sp || sp.isConnected === false || sp.hidden || sp.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        const selfHidden = Boolean(sp.matches?.(SELF_HIDE_SEL) || sp.closest?.(SELF_HIDE_SEL));
        if (sp.style?.display === 'none' && !selfHidden) continue;
        return true;
      }
      return false;
    }

    function detectSwarmStats() {
      if (!doc?.querySelectorAll) return { visible: false, active: 0, total: 0 };
      const subNodes = doc.querySelectorAll('[data-testid="subagent-node"], [data-ag-br-swarm-glyph="1"]');
      const seen = new Set();
      let active = 0;
      for (let i = 0; i < subNodes.length; i += 1) {
        const node = subNodes[i];
        if (!node || seen.has(node)) continue;
        seen.add(node);
        if (isSubagentNodeRunning(node)) active += 1;
      }
      const total = seen.size;
      const idleStatus = doc.querySelector('[data-testid="conversation-view"] [data-testid="idle-status-text"]');
      const mIdle = idleStatus ? String(idleStatus.textContent || '').match(/(\d+)\s+subagents?\s+running|(\d+)\s*\u4e2a\u5b50(?:\u4ee3\u7406|\u667a\u80fd\u4f53)/i) : null;
      const footerActive = mIdle ? Number(mIdle[1] || mIdle[2]) || 0 : 0;
      if (footerActive > active) active = footerActive;
      const swarmTrigger = doc.querySelector('[data-testid="conversation-view"] button[aria-label*="Swarm" i], [data-testid="conversation-view"] a[href*="swarm"]');
      const hasAny = total > 0 || active > 0 || Boolean(swarmTrigger);
      return { visible: hasAny, active, total };
    }

    function syncTopbarSwarmPill() {
      if (destroyed || !doc?.querySelector) return;
      const toolbar = doc.querySelector('[data-testid="pane-titlebar-toolbar"]');
      const isWorkspace = Boolean(doc.querySelector('[data-testid="conversation-view"]')) && !doc.querySelector('.agy-home');
      const stats = detectSwarmStats();
      if (!toolbar || !isWorkspace || !stats.visible) {
        if (swarmPill && swarmPill.parentNode) swarmPill.remove();
        return;
      }
      if (!swarmPill) {
        const btn = mkEl(doc, 'button', 'ag-br-swarm-pill', { type: 'button', [OWNED_ATTR]: '1', 'data-testid': 'borealis-topbar-swarm-pill', 'aria-label': 'Swarm live status', title: 'Swarm live status' });
        const dot = mkEl(doc, 'span', 'ag-br-swarm-dot', { 'aria-hidden': 'true' });
        const label = mkEl(doc, 'span', 'ag-br-swarm-label');
        const waveWrap = mkEl(doc, 'span', 'ag-br-swarm-wave-wrap', { 'aria-hidden': 'true' });
        waveWrap.appendChild(buildSwarmWaveSvg(doc));
        btn.appendChild(dot); btn.appendChild(label); btn.appendChild(waveWrap);
        btn.addEventListener('click', (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          const directSwarm = doc.querySelector('[data-testid="conversation-view"] button[aria-label*="Swarm" i], [data-testid="conversation-view"] a[href*="swarm"]');
          if (directSwarm) { directSwarm.click(); return; }
          const focusSubagent = () => {
            if (destroyed) return false;
            const target = doc.querySelector('[data-testid="overview-panel"] [data-testid="subagent-node"][data-ag-sub-running="1"]')
              || doc.querySelector('[data-testid="overview-panel"] [data-testid="subagent-node"]')
              || doc.querySelector('[data-testid="subagent-node"]');
            target?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
            return Boolean(target);
          };
          if (doc.querySelector('[data-testid="overview-panel"]') && focusSubagent()) return;
          const auxBtn = doc.querySelector('[data-testid="toggle-aux-sidebar"]');
          if (auxBtn) { auxBtn.click(); const tid = setTimeout(() => { timers.delete(tid); focusSubagent(); }, 120); timers.add(tid); }
        });
        swarmPill = btn; swarmLabelEl = label;
      }
      const isStandby = stats.active === 0;
      const stVal = isStandby ? 'true' : 'false';
      if (swarmPill.getAttribute('data-standby') !== stVal) swarmPill.setAttribute('data-standby', stVal);
      const count = isStandby ? stats.total : stats.active;
      const nextLbl = count > 0 ? `Swarm \u00b7 ${count}` : 'Swarm';
      if (swarmLabelEl.textContent !== nextLbl) swarmLabelEl.textContent = nextLbl;
      if (swarmPill.parentNode !== toolbar) {
        if (toolbar.firstChild) toolbar.insertBefore(swarmPill, toolbar.firstChild);
        else toolbar.appendChild(swarmPill);
      }
    }
    mods.syncTopbarSwarmPill = syncTopbarSwarmPill;

    function resolveActiveView() {
      if (!doc?.querySelector) return { key: '', el: null, viewport: null, isHome: false };
      const homeEl = doc.querySelector('.agy-home');
      if (homeEl) return { key: 'home', el: homeEl, viewport: null, isHome: true };
      const convEl = doc.querySelector('[data-testid="conversation-view"]');
      if (convEl) {
        const cid = convEl.getAttribute?.('data-cascade-id') ||
          convEl.closest?.('[data-cascade-id]')?.getAttribute?.('data-cascade-id') ||
          doc.querySelector('[data-testid="conversation-row-sidebar"][data-selected="true"]')?.getAttribute?.('data-cascade-id') ||
          'active';
        const islandEl = convEl.closest?.('div.agy-sheet[data-sheet-inset]') || convEl;
        const viewport = convEl.querySelector?.('[data-testid="autoscroll-viewport"]') || convEl;
        return { key: `conv:${cid}`, el: islandEl, viewport, isHome: false };
      }
      return { key: '', el: null, viewport: null, isHome: false };
    }

    function syncViewRootAttr(view) {
      const html = doc?.documentElement;
      if (!html) return;
      const next = view.isHome ? 'home' : (view.key ? 'workspace' : '');
      if (next) {
        if (html.getAttribute('data-ag-br-view') !== next) html.setAttribute('data-ag-br-view', next);
      } else {
        html.removeAttribute('data-ag-br-view');
      }
    }

    const anim = (el, fromTf, opt, countIt) => {
      if (typeof el?.animate !== 'function') return;
      try {
        el.animate([{ opacity: 0.01, transform: fromTf }, { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }], opt);
        if (countIt) transitionCount += 1;
      } catch {}
    };

    /* 4-Path GPU Transform + Opacity WAAPI Transitions (Zero Document.startViewTransition) */
    function syncViewTransitions() {
      if (destroyed) return;
      const view = resolveActiveView();
      syncViewRootAttr(view);
      if (!view.key || !view.el) return;
      if (!lastViewKey) { lastViewKey = view.key; lastViewWasHome = view.isHome; return; }
      if (view.key === lastViewKey) return;
      const cameFromHome = lastViewWasHome;
      lastViewKey = view.key; lastViewWasHome = view.isHome;
      if (isSuspended()) return;

      if (view.isHome) {
        lastTransitionMode = 'return-home'; fireHomeReturnBloom(); spawnDepartureVeil('return-home', 260);
        try { onHomeReturn?.(); } catch {}
        anim(view.el, 'translate3d(0, 10px, 0) scale(0.985)', { duration: 320, delay: 40, easing: SPRING_DEFAULT, fill: 'backwards' }, true);
        return;
      }
      const latestSendAt = Math.max(lastHomeSendAt, Number(root.__agPrismBorealisLastHomeSendAt) || 0);
      if (cameFromHome && Date.now() - latestSendAt < 1800) {
        lastTransitionMode = 'breakthrough'; spawnDepartureVeil('breakthrough', 580);
        anim(view.el, 'translate3d(0, 14px, 0) scale(0.955)', { duration: 340, delay: 70, easing: SPRING_DEFAULT, fill: 'backwards' }, true);
        anim(view.el.querySelector?.('[data-testid="borealis-session-masthead"]'), 'translate3d(0, 10px, 0)', { duration: 280, delay: 140, easing: SPRING_DEFAULT, fill: 'backwards' });
        if (view.viewport && view.viewport !== view.el) anim(view.viewport, 'translate3d(0, 12px, 0)', { duration: 320, delay: 220, easing: SPRING_DEFAULT, fill: 'backwards' });
        return;
      }
      if (cameFromHome) {
        lastTransitionMode = 'thread-enter'; spawnDepartureVeil('thread-enter', 280);
        anim(view.el, 'translate3d(34px, 0, 0) scale(0.972)', { duration: 300, delay: 30, easing: SPRING_DEFAULT, fill: 'backwards' }, true);
        anim(view.el.querySelector?.('[data-testid="borealis-session-masthead"]'), 'translate3d(12px, 0, 0)', { duration: 260, delay: 90, easing: SPRING_DEFAULT, fill: 'backwards' });
        return;
      }
      lastTransitionMode = 'thread-swap';
      anim(view.viewport || view.el, 'translate3d(0, 8px, 0)', { duration: 180, easing: EFFECTS_FAST }, true);
    }

    function triggerSendRipple(box) {
      if (destroyed || !box) return;
      if (box.closest?.('.agy-home')) lastHomeSendAt = Date.now();
      const sc = box.querySelector?.('.surface-composer');
      if (!sc) return;
      ensureRipples();
      sc.classList.remove('is-br-send-ripple');
      void sc.offsetWidth;
      sc.classList.add('is-br-send-ripple');
      const tid = setTimeout(() => {
        timers.delete(tid);
        sc.classList.remove('is-br-send-ripple');
      }, 460);
      timers.add(tid);
    }

    const boxOf = (ev) => (ev?.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null);
    const onFocusIn = (ev) => { const box = boxOf(ev); if (box) box.setAttribute('data-ag-borealis-focused', '1'); };
    const onFocusOut = (ev) => { const box = boxOf(ev); if (!box || (ev.relatedTarget && box.contains(ev.relatedTarget))) return; box.removeAttribute('data-ag-borealis-focused'); };
    function hasFileDrag(ev) {
      const types = ev?.dataTransfer?.types;
      if (!types) return false;
      if (typeof types.includes === 'function') return types.includes('Files');
      for (let i = 0; i < types.length; i += 1) if (types[i] === 'Files') return true;
      return false;
    }
    const clearDragState = () => { dragDepth = 0; doc?.querySelectorAll?.('[data-ag-br-drag-over]').forEach((n) => n.removeAttribute('data-ag-br-drag-over')); };
    const onDragEnter = (ev) => { if (!hasFileDrag(ev)) return; const box = boxOf(ev); if (!box) return; ensureRipples(); dragDepth += 1; box.setAttribute('data-ag-br-drag-over', '1'); };
    const onDragOver = (ev) => { if (!hasFileDrag(ev)) return; const box = boxOf(ev); if (box && box.getAttribute('data-ag-br-drag-over') !== '1') { ensureRipples(); box.setAttribute('data-ag-br-drag-over', '1'); } };
    const onDragLeave = (ev) => { if (dragDepth === 0) return; const box = boxOf(ev); if (!box) return; dragDepth = Math.max(0, dragDepth - 1); if (dragDepth === 0) box.removeAttribute('data-ag-br-drag-over'); };
    const onDrop = clearDragState, onDragEnd = clearDragState;
    const onHomeSendEv = (ev) => {
      if (destroyed) return;
      const at = Number(ev?.detail?.at) || Date.now();
      lastHomeSendAt = Math.max(lastHomeSendAt, at);
      if (ev?.detail?.box) triggerSendRipple(ev.detail.box);
    };
    const onNavClickCapture = (ev) => {
      if (destroyed || isSuspended()) return;
      const tgt = ev?.target && typeof ev.target.closest === 'function' ? ev.target : ev?.target?.parentNode;
      const navBtn = tgt?.closest?.('[data-testid="new-conversation-button"], [data-testid="home-button"], [aria-label="New conversation"], [aria-label*="\u65b0\u5efa\u5bf9\u8bdd"]');
      if (!navBtn) return;
      if (!doc?.querySelector?.('.agy-home') && doc?.querySelector?.('[data-testid="conversation-view"]')) {
        fireHomeReturnBloom();
      }
    };

    const docEvs = [
      ['focusin', onFocusIn], ['focusout', onFocusOut], ['dragenter', onDragEnter], ['dragover', onDragOver],
      ['dragleave', onDragLeave], ['drop', onDrop], ['dragend', onDragEnd], ['click', onNavClickCapture],
    ];
    for (let i = 0; i < docEvs.length; i += 1) doc?.addEventListener?.(docEvs[i][0], docEvs[i][1], true);
    root.addEventListener?.('dragend', onDragEnd, true);
    root.addEventListener?.('blur', onDragEnd);
    root.addEventListener?.('ag-borealis-home-send', onHomeSendEv);

    return {
      sync() { ensureRipples(); syncTopbarSwarmPill(); syncViewTransitions(); },
      triggerSendRipple,
      showToast: showBorealisToast,
      getDebugState: () => ({
        lastViewKey, lastTransitionMode, transitionCount,
        swarmPillMounted: Boolean(swarmPill && swarmPill.isConnected),
      }),
      destroy() {
        destroyed = true;
        for (let i = 0; i < docEvs.length; i += 1) doc?.removeEventListener?.(docEvs[i][0], docEvs[i][1], true);
        root.removeEventListener?.('dragend', onDragEnd, true);
        root.removeEventListener?.('blur', onDragEnd);
        root.removeEventListener?.('ag-borealis-home-send', onHomeSendEv);
        for (const tid of timers) clearTimeout(tid);
        timers.clear();
        try { activeVeil?.remove?.(); toastEl?.remove?.(); swarmPill?.remove?.(); } catch {}
        activeVeil = null; toastEl = null; swarmPill = null; swarmLabelEl = null;
        if (mods.showBorealisToast === showBorealisToast) delete mods.showBorealisToast;
        if (mods.syncTopbarSwarmPill === syncTopbarSwarmPill) delete mods.syncTopbarSwarmPill;
        doc?.querySelectorAll?.('.ag-br-drop-overlay').forEach((n) => { try { n.remove(); } catch {} });
        doc?.documentElement?.removeAttribute?.('data-ag-br-view');
        doc?.querySelectorAll?.('[data-ag-borealis-focused]').forEach((n) => n.removeAttribute('data-ag-borealis-focused'));
        doc?.querySelectorAll?.('[data-ag-br-drag-over]').forEach((n) => n.removeAttribute('data-ag-br-drag-over'));
        doc?.querySelectorAll?.('.surface-composer').forEach((n) => n.classList?.remove?.('is-br-send-ripple', 'is-fluid-send'));
      },
    };
  }

  mods.createWorkspaceFxController = createWorkspaceFxController;
})(typeof window !== 'undefined' ? window : globalThis);
