(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
  const BOX_SEL = '[data-testid="agent-input-box"]';
  const CHIP_SEL = '[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-testid="user-message-document-chip"],[data-testid="quote-scope-pill"],[data-ag-attachment-chip="1"]';
  const KIND_ATTR = 'data-ag-br-chip-kind', ENTER_ATTR = 'data-ag-br-chip-enter', ARMED_ATTR = 'data-ag-br-chip-armed';
  const FLIP_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';

  const sameChips = (a, b) => Boolean(a && b && a.length === b.length && a.every((x, i) => x === b[i]));

  function classifyChipKind(c) {
    if (!c) return 'code';
    const tid = String(c.getAttribute?.('data-testid') || ''), txt = String(c.textContent || '').trim(), low = txt.toLowerCase();
    if (tid === 'quote-scope-pill' || /quote|\u5f15\u7528|\u6458\u5f55/.test(low)) return 'quote';
    if (c.querySelector?.('img,canvas,video') || /\.(?:png|jpe?g|webp|gif|svg|avif|bmp)\b/i.test(low)) return 'image';
    if (/^\/[a-z0-9_-]+/i.test(txt) || /\bskill\b|\u6280\u80fd|workflow/i.test(low)) return 'skill';
    if (tid === 'user-message-document-chip' || /\.(?:md|txt|pdf|docx?|rtf|org)\b|readme|charter|spec|doc/i.test(low)) return 'doc';
    return 'code';
  }

  function queryChips(box) {
    if (!box || typeof box.querySelectorAll !== 'function') return [];
    const raw = box.querySelectorAll(CHIP_SEL), out = [];
    for (let i = 0; i < raw.length; i += 1) if (raw[i] && raw[i].getAttribute?.('data-ag-prism-theme-pack-owned') !== '1') out.push(raw[i]);
    return out;
  }

  function snapshotRects(chips) {
    const m = new Map();
    for (let i = 0; i < chips.length; i += 1) {
      const c = chips[i];
      if (typeof c.getBoundingClientRect !== 'function') continue;
      try { const r = c.getBoundingClientRect(); if (r && Number.isFinite(r.left) && Number.isFinite(r.top)) m.set(c, { left: r.left, top: r.top }); } catch {}
    }
    return m;
  }

  function isCaretAtStart(ed) {
    if (!ed) return false;
    if (typeof ed.selectionStart === 'number' && typeof ed.selectionEnd === 'number') return ed.selectionStart === 0 && ed.selectionEnd === 0;
    const sel = root.getSelection?.();
    if (!sel || !sel.isCollapsed || sel.rangeCount === 0) return false;
    const r = sel.getRangeAt(0);
    if (!ed.contains(r.startContainer) || r.startOffset !== 0) return false;
    try { const p = r.cloneRange(); p.selectNodeContents(ed); p.setEnd(r.startContainer, r.startOffset); return p.toString().length === 0; }
    catch { return String(ed.textContent || '').length === 0; }
  }

  function createComposerAttachmentsController(doc, hooks = {}) {
    const isSusp = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
    const boxes = new Map(), timers = new Set(), activeSurfaces = new Set(), tagged = new Set();
    let armedChip = null, destroyed = false, attachPulseCount = 0, flipCount = 0;
    const disarm = () => { if (armedChip) { try { armedChip.removeAttribute(ARMED_ATTR); } catch {} armedChip = null; } };
    const prune = () => {
      if (armedChip && armedChip.isConnected === false) disarm();
      for (const c of Array.from(tagged)) if (!c || c.isConnected === false) tagged.delete(c);
      for (const s of Array.from(activeSurfaces)) if (!s || s.isConnected === false) activeSurfaces.delete(s);
    };

    function tagChipShapes(chips, newSet, allowEnter) {
      for (let i = 0; i < chips.length; i += 1) {
        const c = chips[i], kind = classifyChipKind(c);
        if (c.getAttribute(KIND_ATTR) !== kind) c.setAttribute(KIND_ATTR, kind);
        tagged.add(c);
        if (allowEnter && newSet?.has(c) && !isSusp()) {
          c.setAttribute(ENTER_ATTR, '1');
          const tid = root.setTimeout?.(() => { timers.delete(tid); try { c.removeAttribute(ENTER_ATTR); } catch {} }, 320);
          if (tid) timers.add(tid);
        }
      }
    }

    function triggerAttachCatch(box) {
      if (destroyed || isSusp() || !box) return;
      const sc = box.querySelector?.('.surface-composer') || box;
      if (!sc?.classList) return;
      sc.classList.remove('is-fluid-attach'); void sc.offsetWidth; sc.classList.add('is-fluid-attach');
      activeSurfaces.add(sc); attachPulseCount += 1;
      const tid = root.setTimeout?.(() => { timers.delete(tid); sc.classList?.remove?.('is-fluid-attach'); activeSurfaces.delete(sc); }, 320);
      if (tid) timers.add(tid);
    }

    function runSurvivorFlip(nowChips, prevRects, nowRects) {
      if (destroyed || isSusp() || !prevRects?.size) return;
      const rects = nowRects || snapshotRects(nowChips);
      for (let i = 0; i < nowChips.length; i += 1) {
        const c = nowChips[i], prev = prevRects.get(c), n = rects.get(c);
        if (!prev || !n || typeof c.animate !== 'function') continue;
        try {
          const dx = prev.left - n.left, dy = prev.top - n.top;
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
          c.animate([{ transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)` }, { transform: 'translate3d(0,0,0)' }], { duration: 220, easing: FLIP_EASING });
          flipCount += 1;
        } catch {}
      }
    }

    function reconcileBox(box, allowFx) {
      const e = boxes.get(box);
      if (!e) return;
      const nowChips = queryChips(box), prevChips = e.chips;
      if (sameChips(prevChips, nowChips)) return;
      const prevSet = new Set(prevChips), nowSet = new Set(nowChips), added = new Set();
      for (let i = 0; i < nowChips.length; i += 1) if (!prevSet.has(nowChips[i])) added.add(nowChips[i]);
      const removed = prevChips.some((c) => !nowSet.has(c));
      /* Read-Then-Write: capture post-mutation chip rects BEFORE writing shape/enter attributes */
      const nowRects = nowChips.length ? snapshotRects(nowChips) : new Map();
      if (armedChip && !nowSet.has(armedChip)) disarm();
      prune(); tagChipShapes(nowChips, added, allowFx);
      if (allowFx && (nowChips.length || prevChips.length)) {
        if (added.size) triggerAttachCatch(box);
        if (removed && nowChips.length) runSurvivorFlip(nowChips, e.rects, nowRects);
      }
      e.chips = nowChips; e.rects = nowRects;
      if ((added.size || removed) && typeof root.CustomEvent === 'function' && typeof box.dispatchEvent === 'function') {
        try { box.dispatchEvent(new root.CustomEvent('ag-borealis-draft-change', { bubbles: true, detail: { count: nowChips.length } })); } catch {}
      }
    }

    function attachBox(box) {
      if (!box || boxes.has(box)) return;
      const chips = queryChips(box);
      const rects = chips.length ? snapshotRects(chips) : new Map();
      tagChipShapes(chips, null, false);
      const e = { chips, rects, observer: null, moTimer: 0 };
      if (typeof root.MutationObserver === 'function') {
        const obs = new root.MutationObserver((muts) => {
          if (destroyed) return;
          for (let i = 0; i < muts.length; i += 1) {
            const t = muts[i]?.target;
            if (t?.closest?.('[data-ag-prism-theme-pack-owned="1"],[contenteditable="true"]')) continue;
            if (typeof root.setTimeout === 'function') {
              if (!e.moTimer) e.moTimer = root.setTimeout(() => { e.moTimer = 0; if (!destroyed && boxes.has(box)) reconcileBox(box, true); }, 60);
            } else reconcileBox(box, true);
            return;
          }
        });
        try { obs.observe(box, { childList: true, subtree: true }); e.observer = obs; } catch {}
      }
      boxes.set(box, e);
    }

    function detachBox(box) {
      const e = boxes.get(box);
      if (!e) return;
      if (e.moTimer) { root.clearTimeout?.(e.moTimer); e.moTimer = 0; }
      try { e.observer?.disconnect?.(); } catch {}
      if (e.chips) { for (let i = 0; i < e.chips.length; i += 1) if (e.chips[i]?.isConnected === false) tagged.delete(e.chips[i]); e.chips = []; }
      e.rects?.clear?.(); boxes.delete(box); prune();
    }

    function sync() {
      if (destroyed || !doc?.querySelectorAll) return;
      prune();
      const found = doc.querySelectorAll(BOX_SEL), live = new Set();
      for (let i = 0; i < found.length; i += 1) {
        const box = found[i]; live.add(box);
        if (!boxes.has(box)) attachBox(box);
        else {
          const e = boxes.get(box), nowChips = queryChips(box);
          if (!sameChips(e.chips, nowChips)) {
            const nextRects = nowChips.length ? snapshotRects(nowChips) : new Map();
            e.chips = nowChips; tagChipShapes(nowChips, null, false); e.rects = nextRects;
          }
        }
      }
      for (const box of Array.from(boxes.keys())) if (!live.has(box) || box.isConnected === false) detachBox(box);
    }

    const onPointerDown = (ev) => {
      if (destroyed) return;
      disarm();
      const box = ev?.target?.closest?.(BOX_SEL);
      if (!box) return;
      if (!boxes.has(box)) attachBox(box);
      const e = boxes.get(box);
      if (!e) return;
      const nowChips = queryChips(box);
      e.chips = nowChips;
      if (nowChips.length) e.rects = snapshotRects(nowChips); else e.rects?.clear?.();
    };

    const onKeyDown = (ev) => {
      if (destroyed || ev.isComposing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const box = ev?.target?.closest?.(BOX_SEL);
      if (!box || ev.key !== 'Backspace') { disarm(); return; }
      const ed = box.querySelector?.('[contenteditable="true"],textarea');
      if (!ed || !isCaretAtStart(ed)) { disarm(); return; }
      const chips = queryChips(box);
      if (!chips.length) { disarm(); return; }
      const last = chips[chips.length - 1];
      if (armedChip === last) {
        disarm();
        const e = boxes.get(box);
        if (e) { e.chips = chips; e.rects = snapshotRects(chips); }
        const rm = last.querySelector?.('button');
        if (rm) { ev.preventDefault?.(); ev.stopPropagation?.(); rm.click(); }
        return;
      }
      disarm(); armedChip = last; last.setAttribute(ARMED_ATTR, '1');
      ev.preventDefault?.(); ev.stopPropagation?.();
    };

    doc?.addEventListener?.('pointerdown', onPointerDown, true);
    doc?.addEventListener?.('keydown', onKeyDown, true);

    return {
      sync,
      reconcileNow(box) {
        if (destroyed) return;
        if (box) { if (!boxes.has(box)) attachBox(box); reconcileBox(box, true); return; }
        for (const b of boxes.keys()) reconcileBox(b, true);
      },
      getDebugState: () => ({ observedBoxes: boxes.size, attachPulseCount, flipCount, armed: Boolean(armedChip) }),
      destroy() {
        destroyed = true; disarm();
        doc?.removeEventListener?.('pointerdown', onPointerDown, true);
        doc?.removeEventListener?.('keydown', onKeyDown, true);
        for (const tid of timers) root.clearTimeout?.(tid);
        timers.clear();
        for (const sc of activeSurfaces) sc.classList?.remove?.('is-fluid-attach');
        activeSurfaces.clear();
        for (const c of tagged) { try { c?.removeAttribute?.(KIND_ATTR); c?.removeAttribute?.(ENTER_ATTR); c?.removeAttribute?.(ARMED_ATTR); } catch {} }
        tagged.clear();
        for (const box of Array.from(boxes.keys())) detachBox(box);
      },
    };
  }

  mods.countComposerAttachments = queryChips;
  mods.createComposerAttachmentsController = createComposerAttachmentsController;
})(typeof window !== 'undefined' ? window : globalThis);
