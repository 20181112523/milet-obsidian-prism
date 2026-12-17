(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
  const BOX_SEL = '[data-testid="agent-input-box"]';
  const CHIP_SEL = '[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-testid="user-message-document-chip"],[data-testid="quote-scope-pill"],[data-ag-attachment-chip="1"]';
  const KIND_A = 'data-ag-br-chip-kind', ENTER_A = 'data-ag-br-chip-enter', ARM_A = 'data-ag-br-chip-armed';
  const FLIP_E = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const qs = (r, s) => r?.querySelector?.(s) || null;
  const qa = (r, s) => r?.querySelectorAll?.(s) || [];
  const ga = (e, k) => e?.getAttribute?.(k);
  const sa = (e, k, v) => e?.setAttribute?.(k, String(v));
  const ra = (e, k) => { try { e?.removeAttribute?.(k); } catch {} };
  const sameChips = (a, b) => Boolean(a && b && a.length === b.length && a.every((x, i) => x === b[i]));

  function classifyChip(c) {
    if (!c) return 'code';
    const tid = String(ga(c, 'data-testid') || ''), txt = String(c.textContent || '').trim(), low = txt.toLowerCase();
    if (tid === 'quote-scope-pill' || /quote|\u5f15\u7528|\u6458\u5f55/.test(low)) return 'quote';
    if (qs(c, 'img,canvas,video') || /\.(?:png|jpe?g|webp|gif|svg|avif|bmp)\b/i.test(low)) return 'image';
    if (/^\/[a-z0-9_-]+/i.test(txt) || /\bskill\b|\u6280\u80fd|workflow/i.test(low)) return 'skill';
    if (tid === 'user-message-document-chip' || /\.(?:md|txt|pdf|docx?|rtf|org)\b|readme|charter|spec|doc/i.test(low)) return 'doc';
    return 'code';
  }

  function queryChips(box) {
    if (!box || typeof box.querySelectorAll !== 'function') return [];
    const raw = qa(box, CHIP_SEL), out = [];
    for (let i = 0; i < raw.length; i += 1) if (raw[i] && ga(raw[i], 'data-ag-prism-theme-pack-owned') !== '1') out.push(raw[i]);
    return out;
  }

  function snapRects(chips) {
    const m = new Map();
    for (let i = 0; i < chips.length; i += 1) {
      const c = chips[i];
      if (typeof c.getBoundingClientRect !== 'function') continue;
      try { const r = c.getBoundingClientRect(); if (r && Number.isFinite(r.left) && Number.isFinite(r.top)) m.set(c, { l: r.left, t: r.top }); } catch {}
    }
    return m;
  }

  function atStart(ed) {
    if (!ed) return false;
    if (typeof ed.selectionStart === 'number' && typeof ed.selectionEnd === 'number') return !ed.selectionStart && !ed.selectionEnd;
    const sel = root.getSelection?.();
    if (!sel || !sel.isCollapsed || !sel.rangeCount) return false;
    const r = sel.getRangeAt(0);
    if (!ed.contains(r.startContainer) || r.startOffset !== 0) return false;
    try { const p = r.cloneRange(); p.selectNodeContents(ed); p.setEnd(r.startContainer, r.startOffset); return !p.toString().length; }
    catch { return !String(ed.textContent || '').length; }
  }

  function createComposerAttachmentsController(doc, hooks = {}) {
    const isSusp = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
    const boxes = new Map(), timers = new Set(), surfs = new Set(), tagged = new Set();
    let armed = null, dead = false, attachPulseCount = 0, flipCount = 0;
    const disarm = () => { if (armed) { ra(armed, ARM_A); armed = null; } };
    const prune = () => {
      if (armed && armed.isConnected === false) disarm();
      for (const c of Array.from(tagged)) if (!c || c.isConnected === false) tagged.delete(c);
      for (const s of Array.from(surfs)) if (!s || s.isConnected === false) surfs.delete(s);
    };

    function tagChips(chips, added, allowEnter) {
      for (let i = 0; i < chips.length; i += 1) {
        const c = chips[i], kind = classifyChip(c);
        if (ga(c, KIND_A) !== kind) sa(c, KIND_A, kind);
        tagged.add(c);
        if (allowEnter && added?.has(c) && !isSusp()) {
          sa(c, ENTER_A, '1');
          const tid = root.setTimeout?.(() => { timers.delete(tid); ra(c, ENTER_A); }, 320);
          if (tid) timers.add(tid);
        }
      }
    }

    function catchPulse(box) {
      if (dead || isSusp() || !box) return;
      const sc = qs(box, '.surface-composer') || box;
      if (!sc?.classList) return;
      sc.classList.remove('is-fluid-attach'); void sc.offsetWidth; sc.classList.add('is-fluid-attach');
      surfs.add(sc); attachPulseCount += 1;
      const tid = root.setTimeout?.(() => { timers.delete(tid); sc.classList?.remove?.('is-fluid-attach'); surfs.delete(sc); }, 320);
      if (tid) timers.add(tid);
    }

    function runFlip(chips, prevR, nowR) {
      if (dead || isSusp() || !prevR?.size) return;
      const rs = nowR || snapRects(chips);
      for (let i = 0; i < chips.length; i += 1) {
        const c = chips[i], p = prevR.get(c), n = rs.get(c);
        if (!p || !n || typeof c.animate !== 'function') continue;
        try {
          const dx = p.l - n.l, dy = p.t - n.t;
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
          c.animate([{ transform: `translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0)` }, { transform: 'translate3d(0,0,0)' }], { duration: 220, easing: FLIP_E });
          flipCount += 1;
        } catch {}
      }
    }

    function reconcile(box, fx) {
      const e = boxes.get(box);
      if (!e) return;
      const nowC = queryChips(box), prevC = e.c;
      if (sameChips(prevC, nowC)) return;
      const pSet = new Set(prevC), nSet = new Set(nowC), added = new Set();
      for (let i = 0; i < nowC.length; i += 1) if (!pSet.has(nowC[i])) added.add(nowC[i]);
      const rem = prevC.some((c) => !nSet.has(c)), nowR = nowC.length ? snapRects(nowC) : new Map();
      if (armed && !nSet.has(armed)) disarm();
      prune(); tagChips(nowC, added, fx);
      if (fx && (nowC.length || prevC.length)) {
        if (added.size) catchPulse(box);
        if (rem && nowC.length) runFlip(nowC, e.r, nowR);
      }
      e.c = nowC; e.r = nowR;
      if ((added.size || rem) && typeof root.CustomEvent === 'function' && typeof box.dispatchEvent === 'function') {
        try { box.dispatchEvent(new root.CustomEvent('ag-borealis-draft-change', { bubbles: true, detail: { count: nowC.length } })); } catch {}
      }
    }

    function attach(box) {
      if (!box || boxes.has(box)) return;
      const c = queryChips(box), r = c.length ? snapRects(c) : new Map();
      tagChips(c, null, false);
      const e = { c, r, obs: null, tm: 0 };
      if (typeof root.MutationObserver === 'function') {
        const obs = new root.MutationObserver((ms) => {
          if (dead) return;
          for (let i = 0; i < ms.length; i += 1) {
            if (ms[i]?.target?.closest?.('[data-ag-prism-theme-pack-owned="1"],[contenteditable="true"]')) continue;
            if (typeof root.setTimeout === 'function') { if (!e.tm) e.tm = root.setTimeout(() => { e.tm = 0; if (!dead && boxes.has(box)) reconcile(box, true); }, 60); }
            else reconcile(box, true);
            return;
          }
        });
        try { obs.observe(box, { childList: true, subtree: true }); e.obs = obs; } catch {}
      }
      boxes.set(box, e);
    }

    function detach(box) {
      const e = boxes.get(box);
      if (!e) return;
      if (e.tm) { root.clearTimeout?.(e.tm); e.tm = 0; }
      try { e.obs?.disconnect?.(); } catch {}
      for (let i = 0; i < e.c.length; i += 1) if (e.c[i]?.isConnected === false) tagged.delete(e.c[i]);
      e.c = []; e.r?.clear?.(); boxes.delete(box); prune();
    }

    function sync() {
      if (dead || !doc?.querySelectorAll) return;
      prune();
      const found = qa(doc, BOX_SEL), live = new Set();
      for (let i = 0; i < found.length; i += 1) {
        const b = found[i]; live.add(b);
        if (!boxes.has(b)) attach(b);
        else {
          const e = boxes.get(b), nc = queryChips(b);
          if (!sameChips(e.c, nc)) { const nr = nc.length ? snapRects(nc) : new Map(); e.c = nc; tagChips(nc, null, false); e.r = nr; }
        }
      }
      for (const b of Array.from(boxes.keys())) if (!live.has(b) || b.isConnected === false) detach(b);
    }

    const onPd = (ev) => {
      if (dead) return;
      disarm();
      const b = ev?.target?.closest?.(BOX_SEL);
      if (!b) return;
      if (!boxes.has(b)) attach(b);
      const e = boxes.get(b);
      if (!e) return;
      e.c = queryChips(b);
      if (e.c.length) e.r = snapRects(e.c); else e.r?.clear?.();
    };

    const onKd = (ev) => {
      if (dead || ev.isComposing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const b = ev?.target?.closest?.(BOX_SEL);
      if (!b || ev.key !== 'Backspace') { disarm(); return; }
      const ed = qs(b, '[contenteditable="true"],textarea');
      if (!ed || !atStart(ed)) { disarm(); return; }
      const cs = queryChips(b);
      if (!cs.length) { disarm(); return; }
      const last = cs[cs.length - 1];
      if (armed === last) {
        disarm();
        const e = boxes.get(b);
        if (e) { e.c = cs; e.r = snapRects(cs); }
        const rmB = qs(last, 'button');
        if (rmB) { ev.preventDefault?.(); ev.stopPropagation?.(); rmB.click(); }
        return;
      }
      disarm(); armed = last; sa(last, ARM_A, '1');
      ev.preventDefault?.(); ev.stopPropagation?.();
    };

    doc?.addEventListener?.('pointerdown', onPd, true);
    doc?.addEventListener?.('keydown', onKd, true);

    return {
      sync,
      reconcileNow(b) {
        if (dead) return;
        if (b) { if (!boxes.has(b)) attach(b); reconcile(b, true); return; }
        for (const k of boxes.keys()) reconcile(k, true);
      },
      getDebugState: () => ({ observedBoxes: boxes.size, attachPulseCount, flipCount, armed: Boolean(armed) }),
      destroy() {
        dead = true; disarm();
        doc?.removeEventListener?.('pointerdown', onPd, true);
        doc?.removeEventListener?.('keydown', onKd, true);
        for (const tid of timers) root.clearTimeout?.(tid);
        timers.clear();
        for (const sc of surfs) sc.classList?.remove?.('is-fluid-attach');
        surfs.clear();
        for (const c of tagged) { ra(c, KIND_A); ra(c, ENTER_A); ra(c, ARM_A); }
        tagged.clear();
        for (const b of Array.from(boxes.keys())) detach(b);
      },
    };
  }

  mods.countComposerAttachments = queryChips;
  mods.createComposerAttachmentsController = createComposerAttachmentsController;
})(typeof window !== 'undefined' ? window : globalThis);
