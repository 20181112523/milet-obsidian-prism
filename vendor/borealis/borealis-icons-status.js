(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';
  const HIDDEN_ICON_ATTR = 'data-ag-br-orig-icon-hidden';
  const SWAPPED_BTN_ATTR = 'data-ag-br-icon-swapped';
  const KIT_SVG_ATTR = 'data-ag-br-kit-svg';
  const REPLACED_SPINNER_ATTR = 'data-ag-br-status-replaced';

  const ICON_SPECS = [
    { sel: '[data-testid="new-conversation-button"]', kind: 'micro', id: 'new-chat', size: 16 },
    { sel: '[data-testid="automations-button"]', kind: 'fn', fn: 'iconBolt', size: 16 },
    { sel: '[data-testid="plugins-button"]', kind: 'fn', fn: 'iconPlugins', size: 16 },
    { sel: '[data-testid="settings-button"]', kind: 'fn', fn: 'iconSettings', size: 16 },
    { sel: '[data-testid="sidebar-search-button"]', kind: 'fn', fn: 'iconSearch', size: 16 },
    { sel: '[data-testid="sidebar-toggle"], [data-testid="toggle-sidebar-button"]', kind: 'micro', id: 'sidebar', size: 16 },
    { sel: '[data-testid="toggle-aux-sidebar"]', kind: 'fn', fn: 'iconRightDrawer', size: 16 },
    { sel: '[data-testid="customize-sidebar-button"]', kind: 'fn', fn: 'iconMoreHorizontal', size: 16 },
    { sel: '[data-testid="add-context-button"]', kind: 'micro', id: 'attach', size: 16 },
    { sel: '[data-testid="ag-prism-dock-trigger"]', kind: 'micro', id: 'prism-dock', size: 17 },
  ];

  function createIconsStatusController(doc, opts) {
    const isSuspendedFn = typeof opts?.isSuspended === 'function' ? opts.isSuspended : () => false;
    let destroyed = false;
    let polarity = 'dark';
    let suspended = false;
    let statusEngine = null;
    let nextWeakId = 1;

    const mountedIcons = new Map();
    const hiddenOrigIcons = new Set();
    const replacedSpinners = new Set();
    const rowWeakIds = new WeakMap();
    const statusSlots = new Map();

    function getKit() {
      return root.__agPrismBorealisKitEngine || null;
    }

    function canBuildMicroIcon() {
      return typeof root.DOMParser === 'function' && typeof doc?.importNode === 'function';
    }

    function buildKitNode(kit, spec) {
      if (!kit) return null;
      try {
        if (spec.kind === 'micro' && canBuildMicroIcon() && typeof kit.createMicroIconDual === 'function') {
          return kit.createMicroIconDual(spec.id, spec.size || 16);
        }
        if (spec.kind === 'fn' && typeof kit[spec.fn] === 'function') {
          return kit[spec.fn](spec.size || 16);
        }
      } catch {}
      return null;
    }

    function tagKitSvgs(node) {
      if (!node) return;
      if (String(node.tagName || '').toLowerCase() === 'svg') {
        node.setAttribute(KIT_SVG_ATTR, '1');
      }
      if (typeof node.querySelectorAll === 'function') {
        const list = node.querySelectorAll('svg');
        for (let i = 0; i < list.length; i += 1) list[i].setAttribute(KIT_SVG_ATTR, '1');
      }
    }

    function hideOriginalSvgsInButton(btn) {
      if (!btn || typeof btn.querySelectorAll !== 'function') return null;
      const svgs = btn.querySelectorAll('svg');
      let firstHidden = null;
      for (let i = 0; i < svgs.length; i += 1) {
        const svg = svgs[i];
        if (svg.getAttribute(KIT_SVG_ATTR) === '1') continue;
        if (svg.closest && svg.closest('.ag-br-kit-icon, [data-ag-prism-theme-pack-owned="1"]')) continue;
        if (svg.getAttribute(HIDDEN_ICON_ATTR) !== '1') {
          svg.setAttribute(HIDDEN_ICON_ATTR, '1');
        }
        try {
          svg.style?.setProperty?.('display', 'none', 'important');
          svg.style?.setProperty?.('visibility', 'hidden', 'important');
        } catch {}
        hiddenOrigIcons.add(svg);
        if (!firstHidden && svg.parentNode === btn) firstHidden = svg;
      }
      return firstHidden;
    }

    function restoreKitWrapVisibility(wrap) {
      if (!wrap) return;
      try { wrap.querySelectorAll?.('.ag-anim-icon')?.forEach?.((n) => n.remove?.()); } catch {}
      try {
        wrap.querySelectorAll?.(`[${KIT_SVG_ATTR}="1"]`)?.forEach?.((svg) => {
          svg.removeAttribute('data-ag-cs-orig-svg');
          svg.removeAttribute('hidden');
          try { svg.hidden = false; } catch {}
          try { svg.style?.removeProperty?.('display'); } catch {}
        });
      } catch {}
    }

    function syncNavigationIcons() {
      const kit = getKit();
      if (!kit || !doc || typeof doc.querySelectorAll !== 'function') return;

      for (const [btn, wrap] of Array.from(mountedIcons.entries())) {
        if (!btn || btn.isConnected === false || !wrap || wrap.isConnected === false) {
          try { wrap?.remove?.(); } catch {}
          mountedIcons.delete(btn);
        }
      }

      for (let s = 0; s < ICON_SPECS.length; s += 1) {
        const spec = ICON_SPECS[s];
        let nodes;
        try { nodes = doc.querySelectorAll(spec.sel); } catch { continue; }
        for (let i = 0; i < nodes.length; i += 1) {
          const rawBtn = nodes[i];
          if (!rawBtn || (rawBtn.closest && rawBtn.closest('[data-testid="app-logo-menu-trigger"], [' + OWNED_ATTR + '="1"]'))) continue;
          /* Avoid double-mounting when a wrapper container and its inner <button> both match */
          const btn = String(rawBtn.tagName || '').toUpperCase() !== 'BUTTON' && rawBtn.querySelector?.('button')
            ? rawBtn.querySelector('button')
            : rawBtn;
          if (!btn) continue;
          const existing = mountedIcons.get(btn);
          if (existing && existing.parentNode === btn) {
            btn.setAttribute(SWAPPED_BTN_ATTR, '1');
            restoreKitWrapVisibility(existing);
            hideOriginalSvgsInButton(btn);
            continue;
          }
          if (btn.closest?.(`[${SWAPPED_BTN_ATTR}="1"]`) || btn.querySelector?.(`[${SWAPPED_BTN_ATTR}="1"], .ag-br-kit-icon`)) {
            hideOriginalSvgsInButton(btn);
            continue;
          }

          const iconNode = buildKitNode(kit, spec);
          if (!iconNode) continue;
          tagKitSvgs(iconNode);
          const firstHidden = hideOriginalSvgsInButton(btn);
          btn.setAttribute(SWAPPED_BTN_ATTR, '1');
          const wrap = doc.createElement('span');
          wrap.className = 'ag-br-kit-icon';
          wrap.setAttribute(OWNED_ATTR, '1');
          wrap.setAttribute('aria-hidden', 'true');
          wrap.appendChild(iconNode);
          if (firstHidden && firstHidden.parentNode === btn) {
            btn.insertBefore(wrap, firstHidden);
          } else if (btn.firstChild) {
            btn.insertBefore(wrap, btn.firstChild);
          } else {
            btn.appendChild(wrap);
          }
          mountedIcons.set(btn, wrap);
        }
      }
    }

    function getRowThreadId(el, prefix) {
      const cid = el.getAttribute?.('data-cascade-id') || el.getAttribute?.('data-conversation-id');
      if (cid) return `${prefix}:${cid}`;
      let id = rowWeakIds.get(el);
      if (!id) {
        id = `${prefix}:w${nextWeakId++}`;
        rowWeakIds.set(el, id);
      }
      return id;
    }

    function ensureStatusEngine() {
      if (statusEngine || destroyed) return statusEngine;
      const kit = getKit();
      if (!kit || typeof kit.SidebarStatusEngine !== 'function') return null;
      try {
        statusEngine = new kit.SidebarStatusEngine({
          theme: polarity,
          isReducedMotion: () => destroyed || suspended || isSuspendedFn(),
          onSettleComplete(threadId) {
            if (destroyed || !statusEngine) return;
            const rec = statusSlots.get(threadId);
            if (!rec || !rec.host || rec.host.isConnected === false) {
              statusEngine.setThreadState(threadId, 'idle');
              return;
            }
            const isSelected = rec.host.getAttribute?.('data-selected') === 'true';
            statusEngine.setThreadState(threadId, isSelected ? 'idle' : 'done-unread');
          },
        });
      } catch {
        statusEngine = null;
      }
      return statusEngine;
    }

    function inferSidebarRowState(row, spinner, prevEngineState) {
      if (row.getAttribute?.('data-ag-cs-row-error') === '1' ||
          row.querySelector?.('[data-agent-state="error"], [data-status="error"]')) {
        return 'error';
      }
      if (row.querySelector?.('[data-agent-state="waiting"], [data-status="approval"], [aria-label*="approval" i]')) {
        return 'approval';
      }
      if (row.querySelector?.('[data-status="question"], [aria-label*="question" i]')) {
        return 'question';
      }
      const isRunning = row.getAttribute?.('data-ag-cs-row-running') === '1' || Boolean(spinner);
      if (isRunning) {
        if (row.getAttribute?.('data-ag-sub-running') === '1' ||
            row.querySelector?.('[data-ag-sub-running="1"], [data-testid="background-task-row"]')) {
          return 'task';
        }
        return 'thinking';
      }
      if (prevEngineState === 'thinking' || prevEngineState === 'task') return 'begin-settle';
      if (prevEngineState === 'settling') return 'keep-settling';
      if (prevEngineState === 'done-unread') {
        return row.getAttribute?.('data-selected') === 'true' ? 'idle' : 'done-unread';
      }
      return 'idle';
    }

    function ensureSlotMounted(threadId, hostEl, spinnerEl, eng) {
      let rec = statusSlots.get(threadId);
      if (!rec || !rec.slot || rec.host !== hostEl) {
        if (rec?.slot) { try { rec.slot.remove(); } catch {} }
        const slot = doc.createElement('span');
        slot.className = 'ag-br-status-slot';
        slot.setAttribute(OWNED_ATTR, '1');
        slot.setAttribute('data-testid', 'borealis-status-badge');
        slot.setAttribute('data-state', 'idle');
        slot.setAttribute('aria-hidden', 'true');
        rec = { host: hostEl, slot };
        statusSlots.set(threadId, rec);
        eng.registerThread(threadId, slot, 'idle');
      }
      if (spinnerEl && spinnerEl.parentNode) {
        if (spinnerEl.getAttribute(REPLACED_SPINNER_ATTR) !== '1') {
          spinnerEl.setAttribute(REPLACED_SPINNER_ATTR, '1');
        }
        try { spinnerEl.style?.setProperty?.('display', 'none', 'important'); } catch {}
        replacedSpinners.add(spinnerEl);
        if (rec.slot.parentNode !== spinnerEl.parentNode) {
          spinnerEl.parentNode.insertBefore(rec.slot, spinnerEl);
        }
      } else if (!rec.slot.parentNode || rec.slot.parentNode !== hostEl) {
        hostEl.appendChild(rec.slot);
      }
      return rec;
    }

    function syncSidebarStatuses() {
      const eng = ensureStatusEngine();
      if (!eng || !doc || typeof doc.querySelectorAll !== 'function') return;

      const aliveIds = new Set();
      const rows = doc.querySelectorAll('[data-testid="conversation-row-sidebar"]');
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        const threadId = getRowThreadId(row, 'sb');
        aliveIds.add(threadId);
        const spinner = row.querySelector?.('[data-testid="status-loading-spinner"]') || null;
        const prevState = eng.getThreadState(threadId);
        const desired = inferSidebarRowState(row, spinner, prevState);

        if (desired === 'idle' && !statusSlots.has(threadId)) continue;
        ensureSlotMounted(threadId, row, spinner, eng);

        if (desired === 'begin-settle') {
          eng.beginSettle(threadId, prevState === 'task' ? 'task' : 'thinking');
        } else if (desired !== 'keep-settling' && desired !== prevState) {
          eng.setThreadState(threadId, desired);
        }
      }

      /* Also replace standalone running spinners inside Overview / subagent rows */
      const extraSpinners = doc.querySelectorAll('[data-testid="overview-panel"] [data-testid="status-loading-spinner"]');
      for (let i = 0; i < extraSpinners.length; i += 1) {
        const sp = extraSpinners[i];
        if (!sp || (sp.closest && sp.closest('[data-testid="conversation-row-sidebar"]'))) continue;
        const host = sp.closest?.('[data-testid="subagent-node"], [data-testid="running-row"], [data-testid="background-task-row"]') || sp.parentElement;
        if (!host) continue;
        const tid = getRowThreadId(host, 'ov');
        aliveIds.add(tid);
        ensureSlotMounted(tid, host, sp, eng);
        const nextKind = host.getAttribute?.('data-testid') === 'background-task-row' ? 'task' : 'thinking';
        if (eng.getThreadState(tid) !== nextKind) eng.setThreadState(tid, nextKind);
      }

      for (const [tid, rec] of Array.from(statusSlots.entries())) {
        if (!aliveIds.has(tid) || !rec.host || rec.host.isConnected === false) {
          try { eng.setThreadState(tid, 'idle'); } catch {}
          try { rec.slot?.remove?.(); } catch {}
          statusSlots.delete(tid);
        }
      }
    }

    function sync(nextPolarity, nextSuspended) {
      if (destroyed) return;
      const normPol = nextPolarity === 'light' ? 'light' : 'dark';
      const polChanged = normPol !== polarity;
      polarity = normPol;
      if (typeof nextSuspended === 'boolean') suspended = nextSuspended;

      syncNavigationIcons();
      syncSidebarStatuses();
      if (statusEngine) {
        if (polChanged) statusEngine.setTheme(polarity);
        statusEngine.refreshReducedMotion();
      }
    }

    function setSuspended(flag) {
      const next = Boolean(flag);
      if (next === suspended) return;
      suspended = next;
      statusEngine?.refreshReducedMotion?.();
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      try { statusEngine?.destroy?.(); } catch {}
      statusEngine = null;

      for (const [btn, wrap] of mountedIcons.entries()) {
        try { btn?.removeAttribute?.(SWAPPED_BTN_ATTR); } catch {}
        try { wrap?.remove?.(); } catch {}
      }
      mountedIcons.clear();

      for (const svg of hiddenOrigIcons) {
        try {
          svg?.removeAttribute?.(HIDDEN_ICON_ATTR);
          svg?.style?.removeProperty?.('display');
          svg?.style?.removeProperty?.('visibility');
        } catch {}
      }
      hiddenOrigIcons.clear();

      for (const rec of statusSlots.values()) {
        try { rec.slot?.remove?.(); } catch {}
      }
      statusSlots.clear();

      for (const sp of replacedSpinners) {
        try {
          sp?.removeAttribute?.(REPLACED_SPINNER_ATTR);
          sp?.style?.removeProperty?.('display');
        } catch {}
      }
      replacedSpinners.clear();
    }

    return {
      sync,
      setSuspended,
      destroy,
      getDebugState: () => ({
        polarity,
        suspended,
        mountedIconCount: mountedIcons.size,
        statusSlotCount: statusSlots.size,
        rafActive: Boolean(statusEngine?.isRafActive?.()),
      }),
    };
  }

  mods.createIconsStatusController = createIconsStatusController;
})(typeof window !== 'undefined' ? window : globalThis);
