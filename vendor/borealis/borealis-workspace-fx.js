(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';
  const SPRING_DEFAULT = 'cubic-bezier(0.22, 1.04, 0.36, 1)';
  const EFFECTS_FAST = 'cubic-bezier(0.31, 0.94, 0.34, 1)';

  function buildSwarmWaveSvg(doc) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'ag-br-swarm-wave-svg');
    svg.setAttribute('viewBox', '0 0 44 9');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');
    const path = doc.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M0 4.5 Q2.75 1.2 5.5 4.5 T11 4.5 T16.5 4.5 T22 4.5 T27.5 4.5 T33 4.5 T38.5 4.5 T44 4.5');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.45');
    path.setAttribute('stroke-linecap', 'round');
    svg.appendChild(path);
    return svg;
  }

  function createWorkspaceFxController(hooks = {}) {
    const doc = root.document;
    const isSuspended = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
    const onHomeReturn = typeof hooks.onHomeReturn === 'function' ? hooks.onHomeReturn : null;
    const timers = new Set();
    let destroyed = false;
    let lastViewKey = '';
    let lastViewWasHome = false;
    let lastHomeSendAt = 0;
    let lastReturnBloomAt = 0;
    let transitionCount = 0;
    let lastTransitionMode = 'none';
    let swarmPill = null;
    let swarmLabelEl = null;
    let dragDepth = 0;
    let activeVeil = null;
    let toastEl = null;
    let toastHideTimer = 0;
    let toastMorphTimer = 0;

    function buildDropIconSvg() {
      const svg = doc.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('width', '15'); svg.setAttribute('height', '15'); svg.setAttribute('viewBox', '0 0 16 16'); svg.setAttribute('fill', 'none'); svg.setAttribute('aria-hidden', 'true');
      const p1 = doc.createElementNS(SVG_NS, 'path');
      p1.setAttribute('d', 'M8 10.5V3M8 3L5.2 5.8M8 3L10.8 5.8'); p1.setAttribute('stroke', 'currentColor'); p1.setAttribute('stroke-width', '1.45'); p1.setAttribute('stroke-linecap', 'round'); p1.setAttribute('stroke-linejoin', 'round');
      const p2 = doc.createElementNS(SVG_NS, 'path');
      p2.setAttribute('d', 'M3 10.5V12a1.2 1.2 0 0 0 1.2 1.2h7.6A1.2 1.2 0 0 0 13 12v-1.5'); p2.setAttribute('stroke', 'currentColor'); p2.setAttribute('stroke-width', '1.45'); p2.setAttribute('stroke-linecap', 'round');
      svg.appendChild(p1); svg.appendChild(p2);
      return svg;
    }

    function ensureRipples() {
      if (destroyed || !doc?.querySelectorAll) return;
      doc.querySelectorAll('[data-testid="agent-input-box"] .surface-composer').forEach((sc) => {
        if (!sc.querySelector('.ag-br-composer-ripple')) {
          const rip = doc.createElement('span');
          rip.className = 'ag-br-composer-ripple';
          rip.setAttribute(OWNED_ATTR, '1');
          rip.setAttribute('aria-hidden', 'true');
          sc.insertBefore(rip, sc.firstChild);
        }
        if (!sc.querySelector('.ag-br-drop-overlay')) {
          const ov = doc.createElement('div');
          ov.className = 'ag-br-drop-overlay';
          ov.setAttribute(OWNED_ATTR, '1');
          ov.setAttribute('data-testid', 'borealis-drop-hint');
          ov.setAttribute('aria-hidden', 'true');
          const pill = doc.createElement('span');
          pill.className = 'ag-br-drop-pill';
          pill.appendChild(buildDropIconSvg());
          const txt = doc.createElement('span');
          txt.textContent = '\u677e\u624b\u6302\u8f7d\u4e3a\u4e0a\u4e0b\u6587\u82af\u7247';
          pill.appendChild(txt);
          ov.appendChild(pill);
          sc.appendChild(ov);
        }
      });
    }

    function spawnDepartureVeil(kind, durationMs) {
      if (destroyed || isSuspended() || !doc?.body) return;
      try { activeVeil?.remove?.(); } catch {}
      const veil = doc.createElement('div');
      veil.className = 'ag-br-trans-veil';
      veil.setAttribute(OWNED_ATTR, '1');
      veil.setAttribute('data-kind', kind);
      veil.setAttribute('aria-hidden', 'true');
      doc.body.appendChild(veil);
      activeVeil = veil;
      const tid = setTimeout(() => {
        timers.delete(tid);
        if (activeVeil === veil) activeVeil = null;
        try { veil.remove(); } catch {}
      }, durationMs);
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
        toastEl = doc.createElement('div');
        toastEl.className = 'ag-br-toast';
        toastEl.setAttribute(OWNED_ATTR, '1');
        toastEl.setAttribute('data-testid', 'borealis-toast');
        toastEl.setAttribute('role', 'status');
        toastEl.setAttribute('aria-live', 'polite');
        const dot = doc.createElement('span'); dot.className = 'ag-br-toast-stamp'; dot.setAttribute('aria-hidden', 'true');
        const txt = doc.createElement('span'); txt.className = 'ag-br-toast-msg';
        toastEl.appendChild(dot); toastEl.appendChild(txt);
        doc.body.appendChild(toastEl);
      }
      toastEl.setAttribute('data-tone', tone);
      const txtEl = toastEl.querySelector('.ag-br-toast-msg');
      if (txtEl) txtEl.textContent = msg;
      toastEl.setAttribute('data-phase', alreadyShown ? 'morphing' : 'entering');
      if (!isSuspended()) {
        toastMorphTimer = setTimeout(() => {
          timers.delete(toastMorphTimer); toastMorphTimer = 0;
          if (toastEl && !destroyed) toastEl.setAttribute('data-phase', 'shown');
        }, alreadyShown ? 180 : 220);
        timers.add(toastMorphTimer);
      } else {
        toastEl.setAttribute('data-phase', 'shown');
      }
      const holdMs = Math.max(1200, Number(opts.durationMs) || 2400);
      toastHideTimer = setTimeout(() => {
        timers.delete(toastHideTimer); toastHideTimer = 0;
        if (!toastEl || destroyed) return;
        toastEl.setAttribute('data-phase', 'exiting');
        const outId = setTimeout(() => {
          timers.delete(outId);
          if (toastEl && toastEl.getAttribute('data-phase') === 'exiting') {
            try { toastEl.remove(); } catch {}
            toastEl = null;
          }
        }, isSuspended() ? 0 : 180);
        timers.add(outId);
      }, holdMs);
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

    function isSubagentNodeRunning(node) {
      if (!node || node.isConnected === false) return false;
      if (node.getAttribute?.('data-ag-sub-running') === '1') return true;
      if (node.getAttribute?.('aria-busy') === 'true') return true;
      if (node.getAttribute?.('data-running') === 'true' || node.getAttribute?.('data-state') === 'running') return true;
      if (node.querySelector?.('.ag-br-status-slot[data-state="thinking"], .ag-br-status-slot[data-state="task"], .ag-br-status-slot[data-state="tool"], [data-ag-br-status="thinking"], [data-ag-br-status="task"], [data-ag-br-status="tool"]')) return true;
      const spinner = node.querySelector?.('[data-testid="status-loading-spinner"], .animate-spin');
      if (spinner && spinner.isConnected !== false && !spinner.hidden && spinner.style?.display !== 'none') return true;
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
      const swarmTrigger = doc.querySelector('[data-testid="conversation-view"] button[aria-label*="Swarm" i], [data-testid="conversation-view"] a[href*="swarm"]');
      const hasAny = total > 0 || Boolean(swarmTrigger);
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
        const btn = doc.createElement('button');
        btn.type = 'button';
        btn.className = 'ag-br-swarm-pill';
        btn.setAttribute(OWNED_ATTR, '1');
        btn.setAttribute('data-testid', 'borealis-topbar-swarm-pill');
        btn.setAttribute('aria-label', 'Swarm live status');
        btn.title = 'Swarm live status';

        const dot = doc.createElement('span');
        dot.className = 'ag-br-swarm-dot';
        dot.setAttribute('aria-hidden', 'true');

        const label = doc.createElement('span');
        label.className = 'ag-br-swarm-label';

        const waveWrap = doc.createElement('span');
        waveWrap.className = 'ag-br-swarm-wave-wrap';
        waveWrap.setAttribute('aria-hidden', 'true');
        waveWrap.appendChild(buildSwarmWaveSvg(doc));

        btn.appendChild(dot);
        btn.appendChild(label);
        btn.appendChild(waveWrap);
        btn.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          const directSwarm = doc.querySelector('[data-testid="conversation-view"] button[aria-label*="Swarm" i], [data-testid="conversation-view"] a[href*="swarm"]');
          if (directSwarm) { directSwarm.click(); return; }
          const focusSubagent = () => {
            if (destroyed) return false;
            const target =
              doc.querySelector('[data-testid="overview-panel"] [data-testid="subagent-node"][data-ag-sub-running="1"]') ||
              doc.querySelector('[data-testid="overview-panel"] [data-testid="subagent-node"]') ||
              doc.querySelector('[data-testid="subagent-node"]');
            target?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
            return Boolean(target);
          };
          const ovOpen = Boolean(doc.querySelector('[data-testid="overview-panel"]'));
          if (ovOpen && focusSubagent()) return;
          const auxBtn = doc.querySelector('[data-testid="toggle-aux-sidebar"]');
          if (auxBtn) {
            auxBtn.click();
            const tid = setTimeout(() => { timers.delete(tid); focusSubagent(); }, 120);
            timers.add(tid);
          }
        });
        swarmPill = btn;
        swarmLabelEl = label;
      }
      const isStandby = stats.active === 0;
      swarmPill.setAttribute('data-standby', isStandby ? 'true' : 'false');
      const count = isStandby ? stats.total : stats.active;
      swarmLabelEl.textContent = count > 0 ? `Swarm \u00b7 ${count}` : 'Swarm';
      if (swarmPill.parentNode !== toolbar) {
        if (toolbar.firstChild) toolbar.insertBefore(swarmPill, toolbar.firstChild);
        else toolbar.appendChild(swarmPill);
      }
    }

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

    /* 4-Path GPU Transform + Opacity WAAPI Transitions (Zero Document.startViewTransition) */
    function syncViewTransitions() {
      if (destroyed) return;
      const view = resolveActiveView();
      syncViewRootAttr(view);
      if (!view.key || !view.el) return;
      if (!lastViewKey) {
        lastViewKey = view.key;
        lastViewWasHome = view.isHome;
        return;
      }
      if (view.key === lastViewKey) return;

      const cameFromHome = lastViewWasHome;
      lastViewKey = view.key;
      lastViewWasHome = view.isHome;

      if (isSuspended()) return;

      /* Path 4: Workspace -> Return Home (micro-shrink departure veil + layered surge return bloom) */
      if (view.isHome) {
        lastTransitionMode = 'return-home';
        fireHomeReturnBloom();
        spawnDepartureVeil('return-home', 260);
        try { onHomeReturn?.(); } catch {}
        if (typeof view.el.animate === 'function') {
          try {
            view.el.animate(
              [
                { opacity: 0.01, transform: 'translate3d(0, 10px, 0) scale(0.985)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              { duration: 320, delay: 40, easing: SPRING_DEFAULT, fill: 'backwards' }
            );
            transitionCount += 1;
          } catch {}
        }
        return;
      }

      /* Path 1: Home Prompt Submit -> Workspace Breakthrough (70/320/580ms staged choreography) */
      const latestSendAt = Math.max(lastHomeSendAt, Number(root.__agPrismBorealisLastHomeSendAt) || 0);
      const isBreakthrough = cameFromHome && (Date.now() - latestSendAt < 1800);
      if (isBreakthrough) {
        lastTransitionMode = 'breakthrough';
        spawnDepartureVeil('breakthrough', 580);
        if (typeof view.el.animate === 'function') {
          try {
            view.el.animate(
              [
                { opacity: 0.01, transform: 'translate3d(0, 14px, 0) scale(0.955)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              { duration: 340, delay: 70, easing: SPRING_DEFAULT, fill: 'backwards' }
            );
            transitionCount += 1;
          } catch {}
        }
        const mh = view.el.querySelector?.('[data-testid="borealis-session-masthead"]');
        if (mh && typeof mh.animate === 'function') {
          try {
            mh.animate([{ opacity: 0.01, transform: 'translate3d(0, 10px, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
              { duration: 280, delay: 140, easing: SPRING_DEFAULT, fill: 'backwards' });
          } catch {}
        }
        if (view.viewport && view.viewport !== view.el && typeof view.viewport.animate === 'function') {
          try {
            view.viewport.animate(
              [
                { opacity: 0.01, transform: 'translate3d(0, 12px, 0)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0)' },
              ],
              { duration: 320, delay: 220, easing: SPRING_DEFAULT, fill: 'backwards' }
            );
          } catch {}
        }
        return;
      }

      /* Path 2: Home Thread Click -> Workspace Small Slide-In (departure fade + 300ms spring) */
      if (cameFromHome) {
        lastTransitionMode = 'thread-enter';
        spawnDepartureVeil('thread-enter', 280);
        if (typeof view.el.animate === 'function') {
          try {
            view.el.animate(
              [
                { opacity: 0.01, transform: 'translate3d(34px, 0, 0) scale(0.972)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              { duration: 300, delay: 30, easing: SPRING_DEFAULT, fill: 'backwards' }
            );
            transitionCount += 1;
          } catch {}
        }
        const mh = view.el.querySelector?.('[data-testid="borealis-session-masthead"]');
        if (mh && typeof mh.animate === 'function') {
          try {
            mh.animate([{ opacity: 0.01, transform: 'translate3d(12px, 0, 0)' }, { opacity: 1, transform: 'translate3d(0, 0, 0)' }],
              { duration: 260, delay: 90, easing: SPRING_DEFAULT, fill: 'backwards' });
          } catch {}
        }
        return;
      }

      /* Path 3: Workspace Thread A <-> B Micro Swap (Island steady, viewport 180ms gentle 8px rise) */
      lastTransitionMode = 'thread-swap';
      const swapTarget = view.viewport || view.el;
      if (typeof swapTarget.animate === 'function') {
        try {
          swapTarget.animate(
            [
              { opacity: 0.01, transform: 'translate3d(0, 8px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: 180, easing: EFFECTS_FAST }
          );
          transitionCount += 1;
        } catch {}
      }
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

    const onFocusIn = (ev) => {
      const box = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null;
      if (box) box.setAttribute('data-ag-borealis-focused', '1');
    };

    const onFocusOut = (ev) => {
      const box = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null;
      if (!box) return;
      const rel = ev.relatedTarget;
      if (rel && box.contains(rel)) return;
      box.removeAttribute('data-ag-borealis-focused');
    };

    function hasFileDrag(ev) {
      const dt = ev?.dataTransfer;
      if (!dt) return false;
      const types = dt.types;
      if (!types) return false;
      if (typeof types.includes === 'function') return types.includes('Files');
      for (let i = 0; i < types.length; i += 1) if (types[i] === 'Files') return true;
      return false;
    }

    function clearDragState() {
      dragDepth = 0;
      doc?.querySelectorAll?.('[data-ag-br-drag-over]').forEach((n) => n.removeAttribute('data-ag-br-drag-over'));
    }

    const onDragEnter = (ev) => {
      if (!hasFileDrag(ev)) return;
      const box = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null;
      if (!box) return;
      ensureRipples();
      dragDepth += 1;
      box.setAttribute('data-ag-br-drag-over', '1');
    };

    const onDragOver = (ev) => {
      if (!hasFileDrag(ev)) return;
      const box = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null;
      if (box && box.getAttribute('data-ag-br-drag-over') !== '1') {
        ensureRipples();
        box.setAttribute('data-ag-br-drag-over', '1');
      }
    };

    const onDragLeave = (ev) => {
      if (dragDepth === 0) return;
      const box = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null;
      if (!box) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) box.removeAttribute('data-ag-br-drag-over');
    };

    const onDrop = () => clearDragState();
    const onDragEnd = () => clearDragState();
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

    doc?.addEventListener?.('focusin', onFocusIn, true);
    doc?.addEventListener?.('focusout', onFocusOut, true);
    doc?.addEventListener?.('dragenter', onDragEnter, true);
    doc?.addEventListener?.('dragover', onDragOver, true);
    doc?.addEventListener?.('dragleave', onDragLeave, true);
    doc?.addEventListener?.('drop', onDrop, true);
    doc?.addEventListener?.('dragend', onDragEnd, true);
    doc?.addEventListener?.('click', onNavClickCapture, true);
    root.addEventListener?.('dragend', onDragEnd, true);
    root.addEventListener?.('blur', onDragEnd);
    root.addEventListener?.('ag-borealis-home-send', onHomeSendEv);

    return {
      sync() {
        ensureRipples();
        syncTopbarSwarmPill();
        syncViewTransitions();
      },
      triggerSendRipple,
      showToast: showBorealisToast,
      getDebugState: () => ({
        lastViewKey,
        lastTransitionMode,
        transitionCount,
        swarmPillMounted: Boolean(swarmPill && swarmPill.isConnected),
      }),
      destroy() {
        destroyed = true;
        doc?.removeEventListener?.('focusin', onFocusIn, true);
        doc?.removeEventListener?.('focusout', onFocusOut, true);
        doc?.removeEventListener?.('dragenter', onDragEnter, true);
        doc?.removeEventListener?.('dragover', onDragOver, true);
        doc?.removeEventListener?.('dragleave', onDragLeave, true);
        doc?.removeEventListener?.('drop', onDrop, true);
        doc?.removeEventListener?.('dragend', onDragEnd, true);
        doc?.removeEventListener?.('click', onNavClickCapture, true);
        root.removeEventListener?.('dragend', onDragEnd, true);
        root.removeEventListener?.('blur', onDragEnd);
        root.removeEventListener?.('ag-borealis-home-send', onHomeSendEv);
        for (const tid of timers) clearTimeout(tid);
        timers.clear();
        try { activeVeil?.remove?.(); } catch {}
        activeVeil = null;
        try { toastEl?.remove?.(); } catch {}
        toastEl = null;
        if (mods.showBorealisToast === showBorealisToast) delete mods.showBorealisToast;
        swarmPill?.remove?.();
        swarmPill = null;
        swarmLabelEl = null;
        doc?.querySelectorAll?.('.ag-br-drop-overlay').forEach((n) => { try { n.remove(); } catch {} });
        doc?.documentElement?.removeAttribute?.('data-ag-br-view');
        doc?.querySelectorAll?.('[data-ag-borealis-focused]').forEach((n) => n.removeAttribute('data-ag-borealis-focused'));
        doc?.querySelectorAll?.('[data-ag-br-drag-over]').forEach((n) => n.removeAttribute('data-ag-br-drag-over'));
        doc?.querySelectorAll?.('.surface-composer').forEach((n) => {
          n.classList?.remove?.('is-br-send-ripple', 'is-fluid-send');
        });
      },
    };
  }

  mods.createWorkspaceFxController = createWorkspaceFxController;
})(typeof window !== 'undefined' ? window : globalThis);
