(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

const SASH_SEL = '[data-testid="sidebar-sash"],[data-testid="side-panel-sash"],[data-panel-resize-handle-id]';
const ROUTE_TRIG_SEL = '[data-testid="sidebar-toggle"],[data-testid="toggle-sidebar-button"],[data-testid="toggle-aux-sidebar"],[data-testid="toggle-overview-panel"],[data-testid="new-conversation-button"],a[href^="/c/"],[data-testid="conversation-row-sidebar"],.ag-prism-part-conv-row';
const RESIZE_ATTR = 'data-ag-cs-resizing';
const isF = (v) => typeof v === 'function';
const clOf = (e, s) => { try { return e?.closest?.(s) || null; } catch { return null; } };
const nowMs = () => (isF(root.performance?.now) ? root.performance.now() : Date.now());
const getBus = () => root.__agPrismDomBus || root.__agDomBus || null;

function createBusRouter(doc, opts = {}) {
  let dead = false;
  let routeUntil = 0;
  let dragging = false;
  let dragTimer = 0;
  let dragEndRaf = 0;
  let streamTimer = 0;
  let streamUntil = 0;
  const lsns = [];

  const de = () => doc?.documentElement || null;
  const emit = (name, detail) => {
    if (!isF(root.CustomEvent)) return;
    try {
      const ev = new root.CustomEvent(name, detail !== undefined ? { detail } : undefined);
      root.dispatchEvent?.(ev);
      doc?.dispatchEvent?.(ev);
    } catch {}
  };
  const addL = (tg, nm, fn, cap) => {
    if (isF(tg?.addEventListener)) {
      tg.addEventListener(nm, fn, cap);
      lsns.push([tg, nm, fn, cap]);
    }
  };

  function beginRouteTransition(ms = 240) {
    const dur = Math.max(60, Math.min(800, Number(ms) || 240));
    const next = nowMs() + dur;
    if (next > routeUntil) routeUntil = next;
    try { getBus()?.beginRouteTransition?.(dur); } catch {}
    if (isF(opts.onRouteTransitionStart)) {
      try { opts.onRouteTransitionStart(dur); } catch {}
    }
  }

  function isRouteTransitioning() {
    if (routeUntil > nowMs()) return true;
    try { return Boolean(getBus()?.isRouteTransitioning?.()); } catch { return false; }
  }

  function setDragResizing(on) {
    const nx = Boolean(on);
    if (dragTimer) { root.clearTimeout?.(dragTimer); dragTimer = 0; }
    if (nx === dragging) {
      if (nx && isF(root.setTimeout)) dragTimer = root.setTimeout(() => setDragResizing(false), 5000);
      return;
    }
    dragging = nx;
    const h = de();
    try { getBus()?.setDragResizing?.(nx); } catch {}
    if (nx) {
      try { h?.setAttribute?.(RESIZE_ATTR, '1'); } catch {}
      if (isF(root.setTimeout)) dragTimer = root.setTimeout(() => setDragResizing(false), 5000);
      emit('ag-br:drag-start');
    } else {
      try { h?.removeAttribute?.(RESIZE_ATTR); } catch {}
      if (dragEndRaf && isF(root.cancelAnimationFrame)) {
        try { root.cancelAnimationFrame(dragEndRaf); } catch {}
        dragEndRaf = 0;
      }
      const fire = () => {
        dragEndRaf = 0;
        if (!dead) emit('ag-br:drag-end');
      };
      if (isF(root.requestAnimationFrame)) dragEndRaf = root.requestAnimationFrame(fire);
      else fire();
    }
  }

  function isDragResizing() {
    if (dragging) return true;
    const h = de();
    if (h?.getAttribute?.(RESIZE_ATTR) === '1') return true;
    try { return Boolean(getBus()?.isDragResizing?.()); } catch { return false; }
  }

  function isGuarded() {
    return isDragResizing() || isRouteTransitioning();
  }

  function isStreamBurst() {
    const h = de();
    if (h?.getAttribute?.('data-ag-cs-stream-active') === '1') return true;
    try { return Boolean(getBus()?.isStreaming?.()); } catch { return false; }
  }

  function scheduleStreamBatch(cb, ms = 160) {
    if (dead || !isF(cb)) return;
    const now = nowMs();
    if (now >= streamUntil && !streamTimer) {
      streamUntil = now + ms;
      cb();
      return;
    }
    if (streamTimer) return;
    const wait = Math.max(32, Math.min(240, streamUntil - now));
    if (!isF(root.setTimeout)) { cb(); return; }
    streamTimer = root.setTimeout(() => {
      streamTimer = 0;
      streamUntil = nowMs() + ms;
      if (!dead && !isGuarded()) cb();
      else if (!dead) scheduleStreamBatch(cb, 120);
    }, wait);
  }

  const onPtrDown = (ev) => {
    if (dead || (ev?.button !== undefined && ev.button !== 0)) return;
    const t = ev?.target;
    if (t && clOf(t, SASH_SEL)) setDragResizing(true);
  };
  const onPtrEnd = () => {
    if (!dead && dragging) setDragResizing(false);
  };
  const onClick = (ev) => {
    if (dead) return;
    const t = ev?.target;
    if (t && clOf(t, ROUTE_TRIG_SEL)) beginRouteTransition(240);
  };

  addL(doc, 'pointerdown', onPtrDown, true);
  addL(root, 'pointerup', onPtrEnd, true);
  addL(root, 'pointercancel', onPtrEnd, true);
  addL(root, 'blur', onPtrEnd, false);
  addL(doc, 'click', onClick, true);

  return {
    beginRouteTransition,
    isRouteTransitioning,
    setDragResizing,
    isDragResizing,
    isGuarded,
    isStreamBurst,
    scheduleStreamBatch,
    getState: () => ({
      dead,
      dragging,
      routeTransitioning: isRouteTransitioning(),
      guarded: isGuarded(),
      streamBurst: isStreamBurst(),
    }),
    destroy() {
      if (dead) return;
      dead = true;
      if (dragTimer) { root.clearTimeout?.(dragTimer); dragTimer = 0; }
      if (streamTimer) { root.clearTimeout?.(streamTimer); streamTimer = 0; }
      if (dragEndRaf && isF(root.cancelAnimationFrame)) { try { root.cancelAnimationFrame(dragEndRaf); } catch {} dragEndRaf = 0; }
      if (dragging) {
        dragging = false;
        try { getBus()?.setDragResizing?.(false); } catch {}
        try { de()?.removeAttribute?.(RESIZE_ATTR); } catch {}
      }
      for (const [tg, nm, fn, cap] of lsns) {
        try { tg?.removeEventListener?.(nm, fn, cap); } catch {}
      }
      lsns.length = 0;
    },
  };
}

mods.createBusRouter = createBusRouter;
})(typeof window !== 'undefined' ? window : globalThis);
