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
  const KIND_ATTR = 'data-ag-br-chip-kind';
  const ENTER_ATTR = 'data-ag-br-chip-enter';
  const ARMED_ATTR = 'data-ag-br-chip-armed';
  const ATTACH_MS = 320;
  const ENTER_MS = 320;
  const FLIP_MS = 220;
  const MO_DEBOUNCE_MS = 60;
  const FLIP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

  function sameChips(a, b) {
    if (!a || !b || a.length !== b.length) return false;
    for (let i = 0; i < a.length; i += 1) if (a[i] !== b[i]) return false;
    return true;
  }

  function classifyChipKind(chip) {
    if (!chip) return 'code';
    const tid = String(chip.getAttribute?.('data-testid') || '');
    const txt = String(chip.textContent || '').trim();
    const low = txt.toLowerCase();
    if (tid === 'quote-scope-pill' || /quote|引用|摘录/.test(low)) return 'quote';
    if (chip.querySelector?.('img, canvas, video') || /\.(?:png|jpe?g|webp|gif|svg|avif|bmp)\b/i.test(low)) return 'image';
    if (/^\/[a-z0-9_-]+/i.test(txt) || /\bskill\b|技能|workflow/i.test(low)) return 'skill';
    if (tid === 'user-message-document-chip' || /\.(?:md|txt|pdf|docx?|rtf|org)\b|readme|charter|spec|doc/i.test(low)) return 'doc';
    return 'code';
  }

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

  function isCaretAtStart(ed) {
    if (!ed) return false;
    if (typeof ed.selectionStart === 'number' && typeof ed.selectionEnd === 'number') {
      return ed.selectionStart === 0 && ed.selectionEnd === 0;
    }
    const sel = root.getSelection?.();
    if (!sel || !sel.isCollapsed || sel.rangeCount === 0) return false;
    const range = sel.getRangeAt(0);
    if (!ed.contains(range.startContainer)) return false;
    if (range.startOffset !== 0) return false;
    try {
      const pre = range.cloneRange();
      pre.selectNodeContents(ed);
      pre.setEnd(range.startContainer, range.startOffset);
      return pre.toString().length === 0;
    } catch {
      return String(ed.textContent || '').length === 0;
    }
  }

  function createComposerAttachmentsController(doc, hooks = {}) {
    const isSuspended = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
    const boxes = new Map();
    const timers = new Set();
    const activeSurfaces = new Set();
    const taggedChips = new Set();
    let armedChip = null;
    let destroyed = false;
    let attachPulseCount = 0;
    let flipCount = 0;

    function disarm() {
      if (!armedChip) return;
      try { armedChip.removeAttribute(ARMED_ATTR); } catch {}
      armedChip = null;
    }

    function pruneDisconnected() {
      if (armedChip && armedChip.isConnected === false) disarm();
      for (const chip of Array.from(taggedChips)) {
        if (!chip || chip.isConnected === false) taggedChips.delete(chip);
      }
      for (const sc of Array.from(activeSurfaces)) {
        if (!sc || sc.isConnected === false) activeSurfaces.delete(sc);
      }
    }

    function tagChipShapes(chips, newSet, allowEnter) {
      for (let i = 0; i < chips.length; i += 1) {
        const chip = chips[i];
        const kind = classifyChipKind(chip);
        if (chip.getAttribute(KIND_ATTR) !== kind) chip.setAttribute(KIND_ATTR, kind);
        taggedChips.add(chip);
        if (allowEnter && newSet && newSet.has(chip) && !isSuspended()) {
          chip.setAttribute(ENTER_ATTR, '1');
          const tid = root.setTimeout?.(() => {
            timers.delete(tid);
            try { chip.removeAttribute(ENTER_ATTR); } catch {}
          }, ENTER_MS);
          if (tid) timers.add(tid);
        }
      }
    }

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
      if (sameChips(prevChips, nowChips)) return;
      const prevRects = entry.rects;

      const prevSet = new Set(prevChips);
      const nowSet = new Set(nowChips);
      const addedSet = new Set();
      let removed = false;
      for (let i = 0; i < nowChips.length; i += 1) {
        if (!prevSet.has(nowChips[i])) addedSet.add(nowChips[i]);
      }
      for (let i = 0; i < prevChips.length; i += 1) {
        if (!nowSet.has(prevChips[i])) { removed = true; break; }
      }

      if (armedChip && !nowSet.has(armedChip)) disarm();
      pruneDisconnected();
      tagChipShapes(nowChips, addedSet, allowEffects);

      if (allowEffects && (nowChips.length > 0 || prevChips.length > 0)) {
        if (addedSet.size > 0) triggerAttachCatch(box);
        if (removed && nowChips.length > 0) runSurvivorFlip(nowChips, prevRects);
      }

      entry.chips = nowChips;
      entry.rects = snapshotRects(nowChips);
      if (addedSet.size > 0 || removed) {
        try {
          if (typeof root.CustomEvent === 'function' && typeof box.dispatchEvent === 'function') {
            box.dispatchEvent(new root.CustomEvent('ag-borealis-draft-change', { bubbles: true, detail: { count: nowChips.length } }));
          }
        } catch {}
      }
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
      tagChipShapes(chips, null, false);
      const entry = { chips, rects: chips.length > 0 ? snapshotRects(chips) : new Map(), observer: null, moTimer: 0 };
      if (typeof root.MutationObserver === 'function') {
        const obs = new root.MutationObserver((mutations) => {
          if (destroyed) return;
          for (let i = 0; i < mutations.length; i += 1) {
            if (!isIgnoredMutation(mutations[i])) {
              if (typeof root.setTimeout === 'function') {
                if (!entry.moTimer) {
                  entry.moTimer = root.setTimeout(() => {
                    entry.moTimer = 0;
                    if (!destroyed && boxes.has(box)) reconcileBox(box, true);
                  }, MO_DEBOUNCE_MS);
                }
              } else {
                reconcileBox(box, true);
              }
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
      if (entry.moTimer) { root.clearTimeout?.(entry.moTimer); entry.moTimer = 0; }
      try { entry.observer?.disconnect?.(); } catch {}
      if (entry.chips) {
        for (let i = 0; i < entry.chips.length; i += 1) {
          const c = entry.chips[i];
          if (c && c.isConnected === false) taggedChips.delete(c);
        }
        entry.chips = [];
      }
      entry.rects?.clear?.();
      boxes.delete(box);
      pruneDisconnected();
    }

    function sync() {
      if (destroyed || !doc || typeof doc.querySelectorAll !== 'function') return;
      pruneDisconnected();
      const found = doc.querySelectorAll(BOX_SEL);
      const live = new Set();
      for (let i = 0; i < found.length; i += 1) {
        const box = found[i];
        live.add(box);
        if (!boxes.has(box)) attachBox(box);
        else {
          const entry = boxes.get(box);
          const nowChips = queryChips(box);
          if (!sameChips(entry.chips, nowChips)) {
            entry.chips = nowChips;
            tagChipShapes(nowChips, null, false);
            entry.rects = nowChips.length > 0 ? snapshotRects(nowChips) : new Map();
          }
        }
      }
      for (const box of Array.from(boxes.keys())) {
        if (!live.has(box) || box.isConnected === false) detachBox(box);
      }
    }

    /* Fresh pre-removal rect snapshot on pointerdown before React unmounts a chip */
    const onPointerDown = (ev) => {
      if (destroyed) return;
      disarm();
      const t = ev?.target;
      const box = t && typeof t.closest === 'function' ? t.closest(BOX_SEL) : null;
      if (!box) return;
      if (!boxes.has(box)) attachBox(box);
      const entry = boxes.get(box);
      if (!entry) return;
      const nowChips = queryChips(box);
      entry.chips = nowChips;
      if (nowChips.length > 0) entry.rects = snapshotRects(nowChips);
      else entry.rects?.clear?.();
    };

    /* 2-Stage Leading Backspace Arm -> Delete with High-Contrast Inversion */
    const onKeyDown = (ev) => {
      if (destroyed || ev.isComposing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const t = ev?.target;
      const box = t && typeof t.closest === 'function' ? t.closest(BOX_SEL) : null;
      if (!box) { disarm(); return; }
      if (ev.key !== 'Backspace') { disarm(); return; }
      const ed = box.querySelector?.('[contenteditable="true"], textarea');
      if (!ed || !isCaretAtStart(ed)) { disarm(); return; }
      const chips = queryChips(box);
      if (chips.length === 0) { disarm(); return; }
      const last = chips[chips.length - 1];
      if (armedChip === last) {
        disarm();
        const entry = boxes.get(box);
        if (entry) { entry.chips = chips; entry.rects = snapshotRects(chips); }
        const removeBtn = last.querySelector?.('button');
        if (removeBtn) {
          ev.preventDefault?.();
          ev.stopPropagation?.();
          removeBtn.click();
        }
        return;
      }
      disarm();
      armedChip = last;
      last.setAttribute(ARMED_ATTR, '1');
      ev.preventDefault?.();
      ev.stopPropagation?.();
    };

    doc?.addEventListener?.('pointerdown', onPointerDown, true);
    doc?.addEventListener?.('keydown', onKeyDown, true);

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
        armed: Boolean(armedChip),
      }),
      destroy() {
        destroyed = true;
        disarm();
        doc?.removeEventListener?.('pointerdown', onPointerDown, true);
        doc?.removeEventListener?.('keydown', onKeyDown, true);
        for (const tid of timers) root.clearTimeout?.(tid);
        timers.clear();
        for (const sc of activeSurfaces) sc.classList?.remove?.('is-fluid-attach');
        activeSurfaces.clear();
        for (const chip of taggedChips) {
          try {
            chip?.removeAttribute?.(KIND_ATTR);
            chip?.removeAttribute?.(ENTER_ATTR);
            chip?.removeAttribute?.(ARMED_ATTR);
          } catch {}
        }
        taggedChips.clear();
        for (const box of Array.from(boxes.keys())) detachBox(box);
      },
    };
  }

  mods.countComposerAttachments = queryChips;
  mods.createComposerAttachmentsController = createComposerAttachmentsController;
})(typeof window !== 'undefined' ? window : globalThis);
