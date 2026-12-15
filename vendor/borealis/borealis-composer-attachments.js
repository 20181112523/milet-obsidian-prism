(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const BOX_SEL = '[data-testid="agent-input-box"]';
  const CHIP_SEL = [
    '[data-testid="attached-context-pill"]',
    '[data-testid="input-attachment"]',
    '[data-testid="user-message-document-chip"]',
    '[data-testid="quote-scope-pill"]',
    '[data-ag-attachment-chip="1"]',
  ].join(', ');
  const ATTACH_MS = 320;
  const FLIP_MS = 220;
  const FLIP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

  function queryChips(box) {
    if (!box || typeof box.querySelectorAll !== 'function') return [];
    const raw = box.querySelectorAll(CHIP_SEL);
    const out = [];
    for (let i = 0; i < raw.length; i += 1) {
      const el = raw[i];
      if (!el || el.getAttribute?.('data-ag-prism-theme-pack-owned') === '1') continue;
      out.push(el);
    }
    return out;
  }

  function snapshotRects(chips) {
    const map = new Map();
    for (let i = 0; i < chips.length; i += 1) {
      const chip = chips[i];
      if (typeof chip.getBoundingClientRect !== 'function') continue;
      try {
        const r = chip.getBoundingClientRect();
        if (r && Number.isFinite(r.left) && Number.isFinite(r.top)) {
          map.set(chip, { left: r.left, top: r.top });
        }
      } catch {}
    }
    return map;
  }

  function createComposerAttachmentsController(doc, hooks = {}) {
    const isSuspended = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
    const boxes = new Map();
    const timers = new Set();
    const activeSurfaces = new Set();
    let destroyed = false;
    let attachPulseCount = 0;
    let flipCount = 0;

    function triggerAttachCatch(box) {
      if (destroyed || isSuspended() || !box) return;
      const sc = box.querySelector?.('.surface-composer') || box;
      if (!sc || !sc.classList) return;
      sc.classList.remove('is-fluid-attach');
      void sc.offsetWidth;
      sc.classList.add('is-fluid-attach');
      activeSurfaces.add(sc);
      attachPulseCount += 1;
      const tid = root.setTimeout?.(() => {
        timers.delete(tid);
        sc.classList?.remove?.('is-fluid-attach');
        activeSurfaces.delete(sc);
      }, ATTACH_MS);
      if (tid) timers.add(tid);
    }

    function runSurvivorFlip(nowChips, prevRects) {
      if (destroyed || isSuspended() || !prevRects || prevRects.size === 0) return;
      for (let i = 0; i < nowChips.length; i += 1) {
        const chip = nowChips[i];
        const prev = prevRects.get(chip);
        if (!prev || typeof chip.getBoundingClientRect !== 'function' || typeof chip.animate !== 'function') continue;
        try {
          const next = chip.getBoundingClientRect();
          const dx = prev.left - next.left;
          const dy = prev.top - next.top;
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
          chip.animate(
            [
              { transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)` },
              { transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: FLIP_MS, easing: FLIP_EASING }
          );
          flipCount += 1;
        } catch {}
      }
    }

    function reconcileBox(box, allowEffects) {
      const entry = boxes.get(box);
      if (!entry) return;
      const nowChips = queryChips(box);
      const prevChips = entry.chips;
      const prevRects = entry.rects;

      if (allowEffects && (nowChips.length > 0 || prevChips.length > 0)) {
        const prevSet = new Set(prevChips);
        const nowSet = new Set(nowChips);
        let added = false;
        let removed = false;
        for (let i = 0; i < nowChips.length; i += 1) {
          if (!prevSet.has(nowChips[i])) { added = true; break; }
        }
        for (let i = 0; i < prevChips.length; i += 1) {
          if (!nowSet.has(prevChips[i])) { removed = true; break; }
        }
        if (added) triggerAttachCatch(box);
        if (removed && nowChips.length > 0) runSurvivorFlip(nowChips, prevRects);
      }

      entry.chips = nowChips;
      entry.rects = snapshotRects(nowChips);
    }

    function isIgnoredMutation(mutation) {
      const t = mutation?.target;
      if (!t || typeof t.closest !== 'function') return false;
      if (t.closest('[data-ag-prism-theme-pack-owned="1"]')) return true;
      if (t.closest('[contenteditable="true"]')) return true;
      return false;
    }

    function attachBox(box) {
      if (!box || boxes.has(box)) return;
      const chips = queryChips(box);
      const entry = { chips, rects: snapshotRects(chips), observer: null };
      if (typeof root.MutationObserver === 'function') {
        const obs = new root.MutationObserver((mutations) => {
          if (destroyed) return;
          for (let i = 0; i < mutations.length; i += 1) {
            if (!isIgnoredMutation(mutations[i])) {
              reconcileBox(box, true);
              return;
            }
          }
        });
        try {
          obs.observe(box, { childList: true, subtree: true });
          entry.observer = obs;
        } catch {}
      }
      boxes.set(box, entry);
    }

    function detachBox(box) {
      const entry = boxes.get(box);
      if (!entry) return;
      try { entry.observer?.disconnect?.(); } catch {}
      boxes.delete(box);
    }

    function sync() {
      if (destroyed || !doc || typeof doc.querySelectorAll !== 'function') return;
      const found = doc.querySelectorAll(BOX_SEL);
      const live = new Set();
      for (let i = 0; i < found.length; i += 1) {
        const box = found[i];
        live.add(box);
        if (!boxes.has(box)) attachBox(box);
        else {
          const entry = boxes.get(box);
          entry.chips = queryChips(box);
          entry.rects = snapshotRects(entry.chips);
        }
      }
      for (const box of Array.from(boxes.keys())) {
        if (!live.has(box) || box.isConnected === false) detachBox(box);
      }
    }

    /* Fresh pre-removal rect snapshot on pointerdown before React unmounts a chip */
    const onPointerDown = (ev) => {
      if (destroyed) return;
      const t = ev?.target;
      const box = t && typeof t.closest === 'function' ? t.closest(BOX_SEL) : null;
      if (!box) return;
      if (!boxes.has(box)) attachBox(box);
      const entry = boxes.get(box);
      if (!entry) return;
      entry.chips = queryChips(box);
      entry.rects = snapshotRects(entry.chips);
    };

    doc?.addEventListener?.('pointerdown', onPointerDown, true);

    return {
      sync,
      reconcileNow(box) {
        if (destroyed) return;
        if (box) {
          if (!boxes.has(box)) attachBox(box);
          reconcileBox(box, true);
          return;
        }
        for (const b of boxes.keys()) reconcileBox(b, true);
      },
      getDebugState: () => ({
        observedBoxes: boxes.size,
        attachPulseCount,
        flipCount,
      }),
      destroy() {
        destroyed = true;
        doc?.removeEventListener?.('pointerdown', onPointerDown, true);
        for (const tid of timers) root.clearTimeout?.(tid);
        timers.clear();
        for (const sc of activeSurfaces) sc.classList?.remove?.('is-fluid-attach');
        activeSurfaces.clear();
        for (const box of Array.from(boxes.keys())) detachBox(box);
      },
    };
  }

  mods.createComposerAttachmentsController = createComposerAttachmentsController;
})(typeof window !== 'undefined' ? window : globalThis);
