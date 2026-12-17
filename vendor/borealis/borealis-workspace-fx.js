(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OW = 'data-ag-prism-theme-pack-owned';
  const SPR = 'cubic-bezier(0.22, 1.04, 0.36, 1)', FST = 'cubic-bezier(0.31, 0.94, 0.34, 1)';
  const FB_SPIN = '[data-testid="status-loading-spinner"],[data-testid="status-task-running"],[data-testid="task-running-spinner"],.animate-spin';
  const SH_SEL = '[data-ag-br-status-replaced="1"],[data-ag-br-swarm-hidden-native="1"],[data-ag-br-orig-icon-hidden="1"]';
  const sa = (e, a) => { for (const k in a) e.setAttribute(k, String(a[k])); return e; };
  const sn = (d, t, a) => sa(d.createElementNS(SVG_NS, t), a);
  const mk = (d, t, c, a, x) => { const e = d.createElement(t); if (c) e.className = c; if (a) sa(e, a); if (x != null) e.textContent = x; return e; };

  function waveSvg(d) {
    const s = sn(d, 'svg', { class: 'ag-br-swarm-wave-svg', viewBox: '0 0 44 9', fill: 'none', 'aria-hidden': 'true' });
    s.appendChild(sn(d, 'path', { d: 'M0 4.5 Q2.75 1.1 5.5 4.5 T11 4.5 T16.5 4.5 T22 4.5 T27.5 4.5 T33 4.5 T38.5 4.5 T44 4.5', stroke: 'currentColor', 'stroke-width': '1.6', 'stroke-linecap': 'round' }));
    return s;
  }

  function createWorkspaceFxController(hooks = {}) {
    const doc = root.document;
    const isSusp = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
    const onRet = typeof hooks.onHomeReturn === 'function' ? hooks.onHomeReturn : null;
    const tms = new Set(), ripSc = new WeakSet();
    let dead = false, lKey = '', lHome = false, lSend = 0, lBloom = 0;
    let tCnt = 0, lMode = 'none', sPill = null, sLbl = null;
    let dDep = 0, aVeil = null, toast = null, tHide = 0, tMorph = 0;

    function dropSvg() {
      const s = sn(doc, 'svg', { width: 15, height: 15, viewBox: '0 0 16 16', fill: 'none', 'aria-hidden': 'true' });
      s.appendChild(sn(doc, 'path', { d: 'M8 10.5V3M8 3L5.2 5.8M8 3L10.8 5.8', stroke: 'currentColor', 'stroke-width': 1.45, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      s.appendChild(sn(doc, 'path', { d: 'M3 10.5V12a1.2 1.2 0 0 0 1.2 1.2h7.6A1.2 1.2 0 0 0 13 12v-1.5', stroke: 'currentColor', 'stroke-width': 1.45, 'stroke-linecap': 'round' }));
      return s;
    }

    function ensureRip() {
      if (dead || !doc?.querySelectorAll) return;
      const scs = doc.querySelectorAll('[data-testid="agent-input-box"] .surface-composer'), need = [];
      for (let i = 0; i < scs.length; i += 1) {
        const sc = scs[i];
        if (ripSc.has(sc) && sc.firstChild?.classList?.contains?.('ag-br-composer-ripple')) continue;
        need.push([sc, !sc.querySelector('.ag-br-composer-ripple'), !sc.querySelector('.ag-br-drop-overlay')]);
      }
      for (let i = 0; i < need.length; i += 1) {
        const [sc, aR, aO] = need[i];
        if (aR) sc.insertBefore(mk(doc, 'span', 'ag-br-composer-ripple', { [OW]: '1', 'aria-hidden': 'true' }), sc.firstChild);
        if (aO) {
          const ov = mk(doc, 'div', 'ag-br-drop-overlay', { [OW]: '1', 'data-testid': 'borealis-drop-hint', 'aria-hidden': 'true' });
          const pl = mk(doc, 'span', 'ag-br-drop-pill');
          pl.appendChild(dropSvg()); pl.appendChild(mk(doc, 'span', '', null, '\u677e\u624b\u6302\u8f7d\u4e3a\u4e0a\u4e0b\u6587\u82af\u7247'));
          ov.appendChild(pl); sc.appendChild(ov);
        }
        ripSc.add(sc);
      }
    }

    function veil(kind, ms) {
      if (dead || isSusp() || !doc?.body) return;
      try { aVeil?.remove?.(); } catch {}
      const v = mk(doc, 'div', 'ag-br-trans-veil', { [OW]: '1', 'data-kind': kind, 'aria-hidden': 'true' });
      doc.body.appendChild(v); aVeil = v;
      const tid = setTimeout(() => { tms.delete(tid); if (aVeil === v) aVeil = null; try { v.remove(); } catch {} }, ms);
      tms.add(tid);
    }

    function showBorealisToast(opts = {}) {
      if (dead || !doc?.body) return;
      const tone = opts.tone === 'success' || opts.tone === 'warn' ? opts.tone : 'info', msg = String(opts.message || '').trim();
      if (!msg) return;
      if (tHide) { clearTimeout(tHide); tms.delete(tHide); tHide = 0; }
      if (tMorph) { clearTimeout(tMorph); tms.delete(tMorph); tMorph = 0; }
      const shown = Boolean(toast && toast.isConnected);
      if (!toast) {
        toast = mk(doc, 'div', 'ag-br-toast', { [OW]: '1', 'data-testid': 'borealis-toast', role: 'status', 'aria-live': 'polite' });
        toast.appendChild(mk(doc, 'span', 'ag-br-toast-stamp', { 'aria-hidden': 'true' }));
        toast.appendChild(mk(doc, 'span', 'ag-br-toast-msg'));
        doc.body.appendChild(toast);
      }
      toast.setAttribute('data-tone', tone);
      const te = toast.querySelector('.ag-br-toast-msg');
      if (te) te.textContent = msg;
      toast.setAttribute('data-phase', shown ? 'morphing' : 'entering');
      if (!isSusp()) {
        tMorph = setTimeout(() => { tms.delete(tMorph); tMorph = 0; if (toast && !dead) toast.setAttribute('data-phase', 'shown'); }, shown ? 180 : 220);
        tms.add(tMorph);
      } else toast.setAttribute('data-phase', 'shown');
      tHide = setTimeout(() => {
        tms.delete(tHide); tHide = 0;
        if (!toast || dead) return;
        toast.setAttribute('data-phase', 'exiting');
        const oid = setTimeout(() => { tms.delete(oid); if (toast && toast.getAttribute('data-phase') === 'exiting') { try { toast.remove(); } catch {} toast = null; } }, isSusp() ? 0 : 180);
        tms.add(oid);
      }, Math.max(1200, Number(opts.durationMs) || 2400));
      tms.add(tHide);
    }
    mods.showBorealisToast = showBorealisToast;

    function fireBloom() {
      if (dead || isSusp()) return;
      const now = Date.now();
      if (now - lBloom < 350) return;
      lBloom = now;
      try { mods.homeSurge?.playReturnBloom?.(doc?.documentElement?.getAttribute?.('data-ag-borealis-preset') || 'terracotta'); } catch {}
    }

    function isSubRun(n) {
      if (!n || n.isConnected === false) return false;
      if (n.getAttribute?.('data-ag-sub-running') === '1' || n.getAttribute?.('aria-busy') === 'true' || n.getAttribute?.('data-running') === 'true' || n.getAttribute?.('data-state') === 'running') return true;
      if (n.querySelector?.('.ag-br-status-slot[data-state="thinking"],.ag-br-status-slot[data-state="task"],.ag-br-status-slot[data-state="tool"],[data-ag-br-status="thinking"],[data-ag-br-status="task"],[data-ag-br-status="tool"]')) return true;
      if (mods.swarmGlyphs?.hasLiveNativeSpinner) return mods.swarmGlyphs.hasLiveNativeSpinner(n);
      if (typeof n.querySelector === 'function' && !n.querySelector(FB_SPIN)) return false;
      return Array.from(n.querySelectorAll?.(FB_SPIN) || []).some((sp) => sp && sp.isConnected !== false && !sp.hidden && !sp.closest?.(`[${OW}="1"]`) && (sp.style?.display !== 'none' || sp.matches?.(SH_SEL) || sp.closest?.(SH_SEL)));
    }

    function swarmStats(cEl) {
      if (!doc?.querySelectorAll) return { v: false, a: 0, t: 0 };
      const ns = doc.querySelectorAll('[data-testid="subagent-node"], [data-ag-br-swarm-glyph="1"]'), seen = new Set();
      let a = 0;
      for (let i = 0; i < ns.length; i += 1) {
        const n = ns[i];
        if (!n || seen.has(n)) continue;
        seen.add(n);
        if (isSubRun(n)) a += 1;
      }
      const sc = cEl || doc.querySelector?.('[data-testid="conversation-view"]');
      const idle = sc?.querySelector?.('[data-testid="idle-status-text"]') || null;
      const m = idle ? String(idle.textContent || '').match(/(\d+)\s+subagents?\s+running|(\d+)\s*\u4e2a\u5b50(?:\u4ee3\u7406|\u667a\u80fd\u4f53)/i) : null;
      const fa = m ? Number(m[1] || m[2]) || 0 : 0;
      if (fa > a) a = fa;
      const trg = sc?.querySelector?.('button[aria-label*="Swarm" i], a[href*="swarm"]') || null;
      return { v: seen.size > 0 || a > 0 || Boolean(trg), a, t: seen.size };
    }

    function syncTopbarSwarmPill(hEl, cEl) {
      if (dead || !doc?.querySelector) return;
      const h = hEl === undefined ? doc.querySelector('.agy-home') : hEl;
      const c = cEl === undefined ? (h ? null : doc.querySelector('[data-testid="conversation-view"]')) : cEl;
      const tb = !h && c ? doc.querySelector('[data-testid="pane-titlebar-toolbar"]') : null;
      const st = tb ? swarmStats(c) : { v: false, a: 0, t: 0 };
      if (!tb || !st.v) { if (sPill && sPill.parentNode) sPill.remove(); return; }
      if (!sPill) {
        const b = mk(doc, 'button', 'ag-br-swarm-pill', { type: 'button', [OW]: '1', 'data-testid': 'borealis-topbar-swarm-pill', 'aria-label': 'Swarm live status', title: 'Swarm live status' });
        const ww = mk(doc, 'span', 'ag-br-swarm-wave-wrap', { 'aria-hidden': 'true' });
        ww.appendChild(waveSvg(doc));
        sLbl = mk(doc, 'span', 'ag-br-swarm-label');
        b.appendChild(mk(doc, 'span', 'ag-br-swarm-dot', { 'aria-hidden': 'true' })); b.appendChild(sLbl); b.appendChild(ww);
        b.addEventListener('click', (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          const ds = doc.querySelector('[data-testid="conversation-view"] button[aria-label*="Swarm" i], [data-testid="conversation-view"] a[href*="swarm"]');
          if (ds) { ds.click(); return; }
          const foc = () => {
            if (dead) return false;
            const tg = doc.querySelector('[data-testid="overview-panel"] [data-testid="subagent-node"][data-ag-sub-running="1"]')
              || doc.querySelector('[data-testid="overview-panel"] [data-testid="subagent-node"]') || doc.querySelector('[data-testid="subagent-node"]');
            tg?.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' }); return Boolean(tg);
          };
          if (doc.querySelector('[data-testid="overview-panel"]') && foc()) return;
          const ax = doc.querySelector('[data-testid="toggle-aux-sidebar"]');
          if (ax) { ax.click(); const tid = setTimeout(() => { tms.delete(tid); foc(); }, 120); tms.add(tid); }
        });
        sPill = b;
      }
      const sb = st.a === 0, sv = sb ? 'true' : 'false';
      if (sPill.getAttribute('data-standby') !== sv) sPill.setAttribute('data-standby', sv);
      const cnt = sb ? st.t : st.a, nl = cnt > 0 ? `Swarm \u00b7 ${cnt}` : 'Swarm';
      if (sLbl.textContent !== nl) sLbl.textContent = nl;
      if (sPill.parentNode !== tb) { if (tb.firstChild) tb.insertBefore(sPill, tb.firstChild); else tb.appendChild(sPill); }
    }
    mods.syncTopbarSwarmPill = syncTopbarSwarmPill;

    function activeView(hEl, cEl) {
      if (!doc?.querySelector) return { k: '', el: null, vp: null, h: false };
      const h = hEl === undefined ? doc.querySelector('.agy-home') : hEl;
      if (h) return { k: 'home', el: h, vp: null, h: true };
      const c = cEl === undefined ? doc.querySelector('[data-testid="conversation-view"]') : cEl;
      if (!c) return { k: '', el: null, vp: null, h: false };
      const cid = c.getAttribute?.('data-cascade-id') || c.closest?.('[data-cascade-id]')?.getAttribute?.('data-cascade-id')
        || doc.querySelector('[data-testid="conversation-row-sidebar"][data-selected="true"]')?.getAttribute?.('data-cascade-id') || 'active';
      return { k: `conv:${cid}`, el: c.closest?.('div.agy-sheet[data-sheet-inset]') || c, vp: c.querySelector?.('[data-testid="autoscroll-viewport"]') || c, h: false };
    }

    const anim = (el, tf, opt, cnt) => {
      if (typeof el?.animate !== 'function') return;
      try { el.animate([{ opacity: 0.01, transform: tf }, { opacity: 1, transform: 'translate3d(0, 0, 0) scale(1)' }], opt); if (cnt) tCnt += 1; } catch {}
    };

    function syncTrans(hEl, cEl) {
      if (dead) return;
      const v = activeView(hEl, cEl), ht = doc?.documentElement;
      if (ht) {
        const nx = v.h ? 'home' : (v.k ? 'workspace' : '');
        if (nx) { if (ht.getAttribute('data-ag-br-view') !== nx) ht.setAttribute('data-ag-br-view', nx); }
        else if (ht.hasAttribute?.('data-ag-br-view')) ht.removeAttribute('data-ag-br-view');
      }
      if (!v.k || !v.el) return;
      if (!lKey) { lKey = v.k; lHome = v.h; return; }
      if (v.k === lKey) return;
      const fromH = lHome; lKey = v.k; lHome = v.h;
      if (isSusp()) return;
      if (v.h) {
        lMode = 'return-home'; fireBloom(); veil('return-home', 260);
        try { onRet?.(); } catch {}
        anim(v.el, 'translate3d(0, 10px, 0) scale(0.985)', { duration: 320, delay: 40, easing: SPR, fill: 'backwards' }, true);
        return;
      }
      const ls = Math.max(lSend, Number(root.__agPrismBorealisLastHomeSendAt) || 0);
      if (fromH && Date.now() - ls < 1800) {
        lMode = 'breakthrough'; veil('breakthrough', 580);
        anim(v.el, 'translate3d(0, 14px, 0) scale(0.955)', { duration: 340, delay: 70, easing: SPR, fill: 'backwards' }, true);
        anim(v.el.querySelector?.('[data-testid="borealis-session-masthead"]'), 'translate3d(0, 10px, 0)', { duration: 280, delay: 140, easing: SPR, fill: 'backwards' });
        if (v.vp && v.vp !== v.el) anim(v.vp, 'translate3d(0, 12px, 0)', { duration: 320, delay: 220, easing: SPR, fill: 'backwards' });
        return;
      }
      if (fromH) {
        lMode = 'thread-enter'; veil('thread-enter', 280);
        anim(v.el, 'translate3d(34px, 0, 0) scale(0.972)', { duration: 300, delay: 30, easing: SPR, fill: 'backwards' }, true);
        anim(v.el.querySelector?.('[data-testid="borealis-session-masthead"]'), 'translate3d(12px, 0, 0)', { duration: 260, delay: 90, easing: SPR, fill: 'backwards' });
        return;
      }
      lMode = 'thread-swap';
      anim(v.vp || v.el, 'translate3d(0, 8px, 0)', { duration: 180, easing: FST }, true);
    }

    function triggerSendRipple(box) {
      if (dead || !box) return;
      if (box.closest?.('.agy-home')) lSend = Date.now();
      const sc = box.querySelector?.('.surface-composer');
      if (!sc) return;
      ensureRip(); sc.classList.remove('is-br-send-ripple'); void sc.offsetWidth; sc.classList.add('is-br-send-ripple');
      const tid = setTimeout(() => { tms.delete(tid); sc.classList.remove('is-br-send-ripple'); }, 460);
      tms.add(tid);
    }

    const boxOf = (ev) => (typeof ev?.target?.closest === 'function' ? ev.target.closest('[data-testid="agent-input-box"]') : null);
    const onFi = (ev) => { const b = boxOf(ev); if (b) b.setAttribute('data-ag-borealis-focused', '1'); };
    const onFo = (ev) => { const b = boxOf(ev); if (!b || (ev.relatedTarget && b.contains(ev.relatedTarget))) return; b.removeAttribute('data-ag-borealis-focused'); };
    const hasFiles = (ev) => {
      const ts = ev?.dataTransfer?.types;
      if (!ts) return false;
      if (typeof ts.includes === 'function') return ts.includes('Files');
      for (let i = 0; i < ts.length; i += 1) if (ts[i] === 'Files') return true;
      return false;
    };
    const clrDrag = () => { dDep = 0; doc?.querySelectorAll?.('[data-ag-br-drag-over]').forEach((n) => n.removeAttribute('data-ag-br-drag-over')); };
    const onDe = (ev) => { if (!hasFiles(ev)) return; const b = boxOf(ev); if (!b) return; ensureRip(); dDep += 1; b.setAttribute('data-ag-br-drag-over', '1'); };
    const onDo = (ev) => { if (!hasFiles(ev)) return; const b = boxOf(ev); if (b && b.getAttribute('data-ag-br-drag-over') !== '1') { ensureRip(); b.setAttribute('data-ag-br-drag-over', '1'); } };
    const onDl = (ev) => { if (dDep === 0) return; const b = boxOf(ev); if (!b) return; dDep = Math.max(0, dDep - 1); if (dDep === 0) b.removeAttribute('data-ag-br-drag-over'); };
    const onHs = (ev) => { if (dead) return; lSend = Math.max(lSend, Number(ev?.detail?.at) || Date.now()); if (ev?.detail?.box) triggerSendRipple(ev.detail.box); };
    const onNav = (ev) => {
      if (dead || isSusp()) return;
      const t = typeof ev?.target?.closest === 'function' ? ev.target : ev?.target?.parentNode;
      if (!t?.closest?.('[data-testid="new-conversation-button"], [data-testid="home-button"], [aria-label="New conversation"], [aria-label*="\u65b0\u5efa\u5bf9\u8bdd"]')) return;
      if (!doc?.querySelector?.('.agy-home') && doc?.querySelector?.('[data-testid="conversation-view"]')) fireBloom();
    };

    const evs = [['focusin', onFi], ['focusout', onFo], ['dragenter', onDe], ['dragover', onDo], ['dragleave', onDl], ['drop', clrDrag], ['dragend', clrDrag], ['click', onNav]];
    for (let i = 0; i < evs.length; i += 1) doc?.addEventListener?.(evs[i][0], evs[i][1], true);
    root.addEventListener?.('dragend', clrDrag, true); root.addEventListener?.('blur', clrDrag); root.addEventListener?.('ag-borealis-home-send', onHs);

    return {
      sync() {
        const h = doc?.querySelector?.('.agy-home') || null, c = h ? null : (doc?.querySelector?.('[data-testid="conversation-view"]') || null);
        ensureRip(); syncTopbarSwarmPill(h, c); syncTrans(h, c);
      },
      triggerSendRipple, showToast: showBorealisToast,
      getDebugState: () => ({ lastViewKey: lKey, lastTransitionMode: lMode, transitionCount: tCnt, swarmPillMounted: Boolean(sPill && sPill.isConnected) }),
      destroy() {
        dead = true;
        for (let i = 0; i < evs.length; i += 1) doc?.removeEventListener?.(evs[i][0], evs[i][1], true);
        root.removeEventListener?.('dragend', clrDrag, true); root.removeEventListener?.('blur', clrDrag); root.removeEventListener?.('ag-borealis-home-send', onHs);
        for (const tid of tms) clearTimeout(tid);
        tms.clear();
        try { aVeil?.remove?.(); toast?.remove?.(); sPill?.remove?.(); } catch {}
        aVeil = null; toast = null; sPill = null; sLbl = null;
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
