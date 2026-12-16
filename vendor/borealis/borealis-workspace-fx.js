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
    let transitionCount = 0;
    let lastTransitionMode = 'none';
    let swarmPill = null;
    let swarmLabelEl = null;
    let dragDepth = 0;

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
      });
    }

    function isSubagentNodeRunning(node) {
      if (!node || node.isConnected === false) return false;
      if (node.getAttribute?.('data-ag-sub-running') === '1') return true;
      if (node.getAttribute?.('aria-busy') === 'true') return true;
      if (node.getAttribute?.('data-running') === 'true' || node.getAttribute?.('data-state') === 'running') return true;
      if (node.querySelector?.('.ag-br-status-slot[data-state="thinking"], .ag-br-status-slot[data-state="task"], .ag-br-status-slot[data-state="tool"], [data-ag-br-status="thinking"], [data-ag-br-status="task"], [data-ag-br-status="tool"]')) return true;
      const spinner = node.querySelector?.('[data-testid="status-loading-spinner"]');
      if (spinner && spinner.getAttribute?.('data-ag-br-hidden-native') !== '1' && spinner.style?.display !== 'none') return true;
      return false;
    }

    function detectSwarmStats() {
      if (!doc?.querySelectorAll) return { visible: false, active: 0, total: 0 };
      const subNodes = doc.querySelectorAll('[data-testid="subagent-node"]');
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

      /* Path 4: Workspace -> Return Home */
      if (view.isHome) {
        lastTransitionMode = 'return-home';
        try { onHomeReturn?.(); } catch {}
        if (typeof view.el.animate === 'function') {
          try {
            view.el.animate(
              [
                { opacity: 0.01, transform: 'translate3d(0, 10px, 0) scale(0.985)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              { duration: 320, easing: SPRING_DEFAULT }
            );
            transitionCount += 1;
          } catch {}
        }
        return;
      }

      /* Path 1: Home Prompt Submit -> Workspace Breakthrough (~340ms spring emerge + message stagger) */
      const isBreakthrough = cameFromHome && (Date.now() - lastHomeSendAt < 1800);
      if (isBreakthrough) {
        lastTransitionMode = 'breakthrough';
        if (typeof view.el.animate === 'function') {
          try {
            view.el.animate(
              [
                { opacity: 0.01, transform: 'translate3d(0, 14px, 0) scale(0.955)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              { duration: 340, easing: SPRING_DEFAULT }
            );
            transitionCount += 1;
          } catch {}
        }
        if (view.viewport && view.viewport !== view.el && typeof view.viewport.animate === 'function') {
          try {
            view.viewport.animate(
              [
                { opacity: 0.01, transform: 'translate3d(0, 10px, 0)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0)' },
              ],
              { duration: 280, delay: 50, easing: SPRING_DEFAULT, fill: 'backwards' }
            );
          } catch {}
        }
        return;
      }

      /* Path 2: Home Thread Click -> Workspace Small Slide-In (300ms spring from right) */
      if (cameFromHome) {
        lastTransitionMode = 'thread-enter';
        if (typeof view.el.animate === 'function') {
          try {
            view.el.animate(
              [
                { opacity: 0.01, transform: 'translate3d(34px, 0, 0) scale(0.972)' },
                { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' },
              ],
              { duration: 300, easing: SPRING_DEFAULT }
            );
            transitionCount += 1;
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

    const onDragEnter = (ev) => {
      const box = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null;
      if (!box) return;
      dragDepth += 1;
      box.setAttribute('data-ag-br-drag-over', '1');
    };

    const onDragLeave = (ev) => {
      const box = ev.target && typeof ev.target.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null;
      if (!box) return;
      dragDepth = Math.max(0, dragDepth - 1);
      if (dragDepth === 0) box.removeAttribute('data-ag-br-drag-over');
    };

    const onDrop = () => {
      dragDepth = 0;
      doc?.querySelectorAll?.('[data-ag-br-drag-over]').forEach((n) => n.removeAttribute('data-ag-br-drag-over'));
    };

    doc?.addEventListener?.('focusin', onFocusIn, true);
    doc?.addEventListener?.('focusout', onFocusOut, true);
    doc?.addEventListener?.('dragenter', onDragEnter, true);
    doc?.addEventListener?.('dragleave', onDragLeave, true);
    doc?.addEventListener?.('drop', onDrop, true);

    return {
      sync() {
        ensureRipples();
        syncTopbarSwarmPill();
        syncViewTransitions();
      },
      triggerSendRipple,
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
        doc?.removeEventListener?.('dragleave', onDragLeave, true);
        doc?.removeEventListener?.('drop', onDrop, true);
        for (const tid of timers) clearTimeout(tid);
        timers.clear();
        swarmPill?.remove?.();
        swarmPill = null;
        swarmLabelEl = null;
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
