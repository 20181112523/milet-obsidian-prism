(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  function createWorkspaceFxController() {
    const doc = root.document;
    const timers = new Set();
    let destroyed = false;

    function ensureRipples() {
      if (destroyed || !doc?.querySelectorAll) return;
      doc.querySelectorAll('[data-testid="agent-input-box"] .surface-composer').forEach((sc) => {
        if (!sc.querySelector('.ag-br-composer-ripple')) {
          const rip = doc.createElement('span');
          rip.className = 'ag-br-composer-ripple';
          rip.setAttribute('data-ag-prism-theme-pack-owned', '1');
          rip.setAttribute('aria-hidden', 'true');
          sc.insertBefore(rip, sc.firstChild);
        }
      });
    }

    function syncThinkingAndSidebar() {
      if (destroyed || !doc?.querySelectorAll) return;
      const streaming = Boolean(doc.querySelector('[data-testid="input-cancel-button"]'));
      const headers = doc.querySelectorAll('[data-testid="worked-for-collapsible"]');
      headers.forEach((h, idx) => {
        if (streaming && idx === headers.length - 1) h.setAttribute('data-ag-br-thinking-live', '1');
        else h.removeAttribute('data-ag-br-thinking-live');
      });
    }

    function triggerSendRipple(box) {
      if (destroyed || !box) return;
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

    doc?.addEventListener?.('focusin', onFocusIn, true);
    doc?.addEventListener?.('focusout', onFocusOut, true);

    return {
      sync() {
        ensureRipples();
        syncThinkingAndSidebar();
      },
      triggerSendRipple,
      destroy() {
        destroyed = true;
        doc?.removeEventListener?.('focusin', onFocusIn, true);
        doc?.removeEventListener?.('focusout', onFocusOut, true);
        for (const tid of timers) clearTimeout(tid);
        timers.clear();
        doc?.querySelectorAll?.('[data-ag-borealis-focused]').forEach((n) => n.removeAttribute('data-ag-borealis-focused'));
        doc?.querySelectorAll?.('[data-ag-br-thinking-live]').forEach((n) => n.removeAttribute('data-ag-br-thinking-live'));
        doc?.querySelectorAll?.('.surface-composer').forEach((n) => {
          n.classList?.remove?.('is-br-send-ripple', 'is-fluid-send');
        });
      },
    };
  }

  mods.createWorkspaceFxController = createWorkspaceFxController;
})(typeof window !== 'undefined' ? window : globalThis);
