(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg';
const DOT_SLEEP_MS = 1200, GLOW_HALF = 130, GLOW_THROTTLE_MS = 32, MAG_SIGMA = 42, MAG_RESET_MS = 220;
const MOTIONS = new Set(['off', 'subtle', 'standard', 'ultra']);
const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);

// 4x2 palette lock: dark terracotta stays coral-pink #FF8D7E (never muddy brown), deep_night #58C0F8.
const WAVE_PALETTE = Object.freeze({
  light: Object.freeze({
    terracotta: Object.freeze({ hex: '#F4B28C', a1: 0.28, a2: 0.16 }),
    porcelain: Object.freeze({ hex: '#8FE0C4', a1: 0.26, a2: 0.15 }),
    lilac_mint: Object.freeze({ hex: '#C7B0F7', a1: 0.26, a2: 0.15 }),
    deep_night: Object.freeze({ hex: '#9ACDF5', a1: 0.26, a2: 0.15 }),
  }),
  dark: Object.freeze({
    terracotta: Object.freeze({ hex: '#FF8D7E', a1: 0.19, a2: 0.11 }),
    porcelain: Object.freeze({ hex: '#5CE0B8', a1: 0.16, a2: 0.095 }),
    lilac_mint: Object.freeze({ hex: '#BA98FA', a1: 0.17, a2: 0.10 }),
    deep_night: Object.freeze({ hex: '#58C0F8', a1: 0.17, a2: 0.10 }),
  }),
});

const WAVE_PATH_BACK = 'M0,180 L0,92 C210,58 430,118 650,86 C870,54 1030,104 1200,92 C1410,58 1630,118 1850,86 C2070,54 2230,104 2400,92 L2400,180 Z';
const WAVE_PATH_FRONT = 'M0,180 L0,116 C180,140 390,82 610,110 C830,138 1020,86 1200,116 C1380,140 1590,82 1810,110 C2030,138 2220,86 2400,116 L2400,180 Z';

const nowMs = () => (typeof root.performance?.now === 'function' ? root.performance.now() : Date.now());
const qs = (r, s) => r?.querySelector?.(s) || null;
const qsa = (r, s) => r?.querySelectorAll?.(s) || [];
const ga = (e, k) => e?.getAttribute?.(k) ?? null;
const sa = (e, k, v) => { try { e?.setAttribute?.(k, String(v)); } catch {} };
const ra = (e, k) => { try { e?.removeAttribute?.(k); } catch {} };
const de = (doc) => doc?.documentElement || null;
const normM = (v) => { const s = String(v || '').trim().toLowerCase(); return s === 'full' ? 'ultra' : s === 'reduced' ? 'subtle' : (MOTIONS.has(s) ? s : 'ultra'); };
const normP = (v) => { const s = String(v || '').trim().toLowerCase(); return PRESETS.has(s) ? s : 'terracotta'; };
const normPol = (v) => (String(v || '').trim().toLowerCase() === 'dark' ? 'dark' : 'light');

function readDomMotion(doc) {
  const h = de(doc);
  if (ga(h, 'data-ag-cs-perf-mode') === 'performance') return 'off';
  const m = ga(h, 'data-ag-cs-motion') || ga(h, 'data-ag-borealis-motion');
  return m ? normM(m) : 'ultra';
}
function readDomPol(doc) {
  const h = de(doc), b = doc?.body, p = ga(h, 'data-ag-borealis-polarity') || ga(h, 'data-ag-cs-theme');
  return (p === 'dark' || p === 'light') ? p : ((h?.classList?.contains?.('theme-light') || b?.classList?.contains?.('theme-light')) ? 'light' : 'dark');
}
function hasHole(doc, cv) {
  const chk = (el) => ga(el, 'data-has-browser-hole') === 'true' || ga(el, 'data-has-drawer-browser-hole') === 'true';
  if (chk(de(doc)) || chk(doc?.body) || chk(cv)) return true;
  try { return Boolean(cv?.closest?.('[data-has-browser-hole="true"],[data-has-drawer-browser-hole="true"]')); } catch { return false; }
}
function mkSvgWave(doc, cls, d) {
  if (typeof doc.createElementNS !== 'function') return null;
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('viewBox', '0 0 2400 180');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const p = doc.createElementNS(SVG_NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', 'currentColor');
  svg.appendChild(p);
  return svg;
}

function create(ctx = {}) {
  const doc = ctx.doc || root.document, rHost = ctx.root || root;
  const raf = (fn) => (typeof rHost.requestAnimationFrame === 'function' ? rHost.requestAnimationFrame(fn) : 0);
  const caf = (id) => { if (id && typeof rHost.cancelAnimationFrame === 'function') rHost.cancelAnimationFrame(id); };
  const setT = (fn, ms) => (typeof rHost.setTimeout === 'function' ? rHost.setTimeout(fn, ms) : 0);
  const clrT = (id) => { if (id && typeof rHost.clearTimeout === 'function') rHost.clearTimeout(id); };

  let dead = false, cvEl = null, vpEl = null, hostEl = null, dotsEl = null, glowEl = null, waveWrap = null, cvPtrBound = false;
  let motionLevel = 'ultra', preset = 'terracotta', polarity = 'light';
  let running = false, vtPaused = false, localBlur = false, browserHole = false, active = false, scrolling = false;
  let glowRaf = 0, glowDelayTmr = 0, glowSleepTmr = 0, scrollTmr = 0, lastPaintAt = -GLOW_THROTTLE_MS, glowActive = false;
  let pendX = -9999, pendY = -9999, cvRectCache = null, rectCacheAt = 0;
  let navEl = null, magActive = false, magRaf = 0, magTmr = 0, magY = 0, magX = 0, magItems = [], magYs = [], magCx = 0;
  const cleanups = [];
  const listen = (t, ev, fn, o) => { if (t?.addEventListener) { t.addEventListener(ev, fn, o); cleanups.push(() => { try { t.removeEventListener(ev, fn, o); } catch {} }); } };

  const tierOf = () => {
    const h = de(doc), pm = ga(h, 'data-ag-cs-perf-mode'), cm = ga(h, 'data-ag-cs-motion'), bm = ga(h, 'data-ag-borealis-motion');
    if (pm === 'performance' || cm === 'off' || bm === 'off' || bm === 'reduced' || motionLevel === 'off') return 'performance';
    if (motionLevel === 'subtle' || motionLevel === 'standard') return 'standard';
    return 'ultra';
  };
  const blurred = () => localBlur || ga(de(doc), 'data-ag-cs-win-blur') === '1';
  const wSpec = () => (WAVE_PALETTE[polarity] || WAVE_PALETTE.light)[preset] || WAVE_PALETTE.light.terracotta;

  function applyPalette() {
    if (!hostEl) return;
    const sp = wSpec();
    const t = tierOf();
    sa(hostEl, 'data-tier', t);
    sa(hostEl, 'data-preset', preset);
    sa(hostEl, 'data-polarity', polarity);
    sa(hostEl, 'data-running', running && t === 'ultra' ? '1' : '0');
    if (hostEl.style?.setProperty) {
      hostEl.style.setProperty('--ag-br-wave-col', sp.hex);
      hostEl.style.setProperty('--ag-br-wave-a1', String(sp.a1));
      hostEl.style.setProperty('--ag-br-wave-a2', String(sp.a2));
    }
  }

  function stopGlow(fade = true) {
    if (glowRaf) { caf(glowRaf); glowRaf = 0; }
    clrT(glowDelayTmr); glowDelayTmr = 0;
    clrT(glowSleepTmr); glowSleepTmr = 0;
    glowActive = false;
    if (glowEl?.style && fade) glowEl.style.opacity = '0';
  }

  function armGlowSleep() {
    clrT(glowSleepTmr);
    glowSleepTmr = setT(() => {
      glowSleepTmr = 0;
      if (!dead) stopGlow(true);
    }, DOT_SLEEP_MS);
  }

  function flushGlow() {
    glowRaf = 0;
    if (dead || !active || !glowEl || tierOf() !== 'ultra' || blurred() || scrolling || doc?.hidden) return;
    const now = nowMs();
    const wait = GLOW_THROTTLE_MS - (now - lastPaintAt);
    if (wait > 0) {
      if (!glowDelayTmr) glowDelayTmr = setT(() => { glowDelayTmr = 0; if (!dead && !glowRaf && active) glowRaf = raf(flushGlow); }, Math.ceil(wait));
      return;
    }
    lastPaintAt = now;
    if (!cvRectCache || now - rectCacheAt > 1200) {
      cvRectCache = cvEl?.getBoundingClientRect?.() || null;
      rectCacheAt = now;
    }
    if (!cvRectCache || cvRectCache.width <= 0) return;
    const lx = Math.round(pendX - cvRectCache.left - GLOW_HALF);
    const ly = Math.round(pendY - cvRectCache.top - GLOW_HALF);
    if (glowEl.style) {
      glowEl.style.transform = `translate3d(${lx}px,${ly}px,0)`;
      if (glowEl.style.opacity !== '1') glowEl.style.opacity = '1';
    }
    glowActive = true;
    armGlowSleep();
  }

  const onCvMove = (ev) => {
    if (dead || !active || !glowEl || tierOf() !== 'ultra' || blurred() || scrolling) return;
    pendX = ev.clientX;
    pendY = ev.clientY;
    if (!glowRaf) glowRaf = raf(flushGlow);
  };
  const onCvLeave = () => {
    if (glowActive) armGlowSleep();
    else stopGlow(true);
  };
  const onVpScroll = () => {
    if (dead || !active) return;
    scrolling = true;
    if (glowActive) stopGlow(true);
    clrT(scrollTmr);
    scrollTmr = setT(() => { scrollTmr = 0; scrolling = false; cvRectCache = null; }, 160);
  };

  const navItems = (el) => { if (!el) return []; const a = qsa(el, '[data-testid="conversation-navigator-turn"],[data-testid="conversation-navigator-group"]'); if (a.length) return Array.from(a); const b = qsa(el, 'button,a,[role="button"]'); return b.length ? Array.from(b) : Array.from(qsa(el, 'li')); };
  function cacheNav() {
    if (!navEl) { magItems = []; magYs = []; return; }
    magItems = navItems(navEl);
    const nr = navEl.getBoundingClientRect?.(); magCx = nr ? (nr.left + nr.width * 0.5) : 0;
    magYs = magItems.map((it) => { const r = it.getBoundingClientRect?.(); return r ? (r.top + r.height * 0.5) : 0; });
  }
  function clearNav(imm) {
    clrT(magTmr); magTmr = 0; if (magRaf) { caf(magRaf); magRaf = 0; }
    const its = magItems.length ? magItems : navItems(navEl);
    const drop = () => { for (const it of its) { it?.style?.removeProperty?.('--ag-br-mag-scale'); it?.style?.removeProperty?.('--ag-br-mag-tx'); } if (navEl) ra(navEl, 'data-ag-br-nav-mag'); magActive = false; };
    if (imm) { drop(); magItems = []; magYs = []; return; }
    for (const it of its) { it?.style?.setProperty?.('--ag-br-mag-scale', '1'); it?.style?.setProperty?.('--ag-br-mag-tx', '0px'); }
    if (navEl) sa(navEl, 'data-ag-br-nav-mag', 'reset');
    magTmr = setT(() => { magTmr = 0; drop(); }, MAG_RESET_MS);
  }
  function applyNav() {
    magRaf = 0; if (dead || !active || !navEl || tierOf() === 'performance') return;
    if (!magItems.length) cacheNav();
    const dir = magX >= magCx ? 1 : -1, den = 2 * MAG_SIGMA * MAG_SIGMA;
    for (let i = 0; i < magItems.length; i += 1) {
      const it = magItems[i]; if (!it || it.isConnected === false) continue;
      const dy = magY - magYs[i], g = Math.exp(-(dy * dy) / den);
      it.style?.setProperty?.('--ag-br-mag-scale', (1 + 0.62 * g).toFixed(3));
      it.style?.setProperty?.('--ag-br-mag-tx', `${(dir * 2.5 * g).toFixed(2)}px`);
    }
    sa(navEl, 'data-ag-br-nav-mag', 'active'); magActive = true;
  }
  const onNavEv = (ev, recache) => { if (dead || !active || !navEl || tierOf() === 'performance') return; clrT(magTmr); magTmr = 0; if (recache || !magItems.length) cacheNav(); magY = ev.clientY; magX = ev.clientX; if (!magRaf) magRaf = raf(applyNav); };
  const onNavEnter = (ev) => onNavEv(ev, true), onNavMove = (ev) => onNavEv(ev, false), onNavLeave = () => { if (navEl) clearNav(!active); };
  function unbindNav() {
    if (!navEl) return;
    clearNav(true);
    try { navEl.removeEventListener('pointerenter', onNavEnter); navEl.removeEventListener('pointermove', onNavMove); navEl.removeEventListener('pointerleave', onNavLeave); } catch {}
    navEl = null;
  }
  function bindNav() {
    const nx = qs(doc, '[data-testid="conversation-navigator"]');
    if (nx === navEl) return;
    unbindNav(); if (!nx) return;
    navEl = nx;
    try { navEl.addEventListener('pointerenter', onNavEnter, { passive: true }); navEl.addEventListener('pointermove', onNavMove, { passive: true }); navEl.addEventListener('pointerleave', onNavLeave, { passive: true }); } catch {}
  }

  function unbindCv() {
    if (cvEl && cvPtrBound) { try { cvEl.removeEventListener('pointermove', onCvMove); cvEl.removeEventListener('pointerleave', onCvLeave); } catch {} }
    cvPtrBound = false;
    cvEl = null;
    if (vpEl) { try { vpEl.removeEventListener('scroll', onVpScroll); } catch {} vpEl = null; }
    cvRectCache = null;
  }
  function syncCvListeners() {
    if (!cvEl) return;
    const want = tierOf() === 'ultra';
    if (want) {
      if (!cvPtrBound) {
        try { cvEl.addEventListener('pointermove', onCvMove, { passive: true }); cvEl.addEventListener('pointerleave', onCvLeave, { passive: true }); cvPtrBound = true; } catch {}
      }
      if (!vpEl) {
        const vp = qs(cvEl, '[data-testid="autoscroll-viewport"]');
        if (vp) { vpEl = vp; try { vp.addEventListener('scroll', onVpScroll, { passive: true }); } catch {} }
      }
    } else if (cvPtrBound || vpEl) {
      if (cvPtrBound) {
        try { cvEl.removeEventListener('pointermove', onCvMove); cvEl.removeEventListener('pointerleave', onCvLeave); } catch {}
        cvPtrBound = false;
      }
      if (vpEl) { try { vpEl.removeEventListener('scroll', onVpScroll); } catch {} vpEl = null; }
      stopGlow(true);
    }
  }
  function bindCv(cv) {
    unbindCv();
    cvEl = cv;
    syncCvListeners();
  }
  function park() {
    stopGlow(true);
    clrT(scrollTmr); scrollTmr = 0; scrolling = false;
    unbindCv();
    if (hostEl) { if (hostEl.style) hostEl.style.display = 'none'; try { hostEl.remove(); } catch {} }
    active = false;
  }
  function unmount() {
    park();
    hostEl = null; dotsEl = null; glowEl = null; waveWrap = null;
  }
  function ensureHost() {
    const cv = qs(doc, '[data-testid="conversation-view"]');
    if (!cv || cv.isConnected === false) { if (hostEl) park(); return false; }
    if (cvEl === cv && hostEl && hostEl.isConnected !== false) {
      if (hostEl.parentNode !== cv || cv.firstChild !== hostEl) { try { cv.insertBefore(hostEl, cv.firstChild); } catch {} }
      return true;
    }
    if (!hostEl) {
      hostEl = doc.createElement('div');
      hostEl.className = 'ag-br-ambient-host';
      sa(hostEl, 'data-ag-prism-theme-pack-owned', '1');
      sa(hostEl, 'aria-hidden', 'true');
      dotsEl = doc.createElement('div');
      dotsEl.className = 'ag-br-ambient-dots-layer';
      sa(dotsEl, 'aria-hidden', 'true');
      glowEl = doc.createElement('div');
      glowEl.className = 'ag-br-ambient-glow-layer';
      sa(glowEl, 'aria-hidden', 'true');
      if (glowEl.style) glowEl.style.opacity = '0';
      waveWrap = doc.createElement('div');
      waveWrap.className = 'ag-br-ambient-wave-stage';
      sa(waveWrap, 'aria-hidden', 'true');
      const back = mkSvgWave(doc, 'ag-br-ambient-wave is-back', WAVE_PATH_BACK);
      const front = mkSvgWave(doc, 'ag-br-ambient-wave is-front', WAVE_PATH_FRONT);
      if (back) waveWrap.appendChild(back);
      if (front) waveWrap.appendChild(front);
      hostEl.appendChild(dotsEl);
      hostEl.appendChild(glowEl);
      hostEl.appendChild(waveWrap);
    }
    if (hostEl.style) hostEl.style.display = '';
    try { cv.insertBefore(hostEl, cv.firstChild); } catch {}
    bindCv(cv);
    return true;
  }

  function reconcile() {
    if (dead || !doc?.body) return;
    if (qs(doc, '.agy-home')) { park(); unbindNav(); return; }
    browserHole = hasHole(doc, qs(doc, '[data-testid="conversation-view"]'));
    if (browserHole) { park(); unbindNav(); return; }
    if (!ensureHost()) { unbindNav(); return; }
    bindNav();
    applyPalette();
    syncCvListeners();
    if (doc.hidden || vtPaused || blurred() || tierOf() !== 'ultra') {
      stopGlow(true);
    }
    active = !doc.hidden && !vtPaused;
    if (!active) stopGlow(true);
  }

  function sync(next = {}) {
    if (dead) return;
    if (typeof next.motionLevel === 'string') motionLevel = normM(next.motionLevel);
    else if (next.reduced === true) motionLevel = 'off';
    else motionLevel = readDomMotion(doc);
    if (next.preset) preset = normP(next.preset);
    if (next.polarity) polarity = normPol(next.polarity);
    else polarity = readDomPol(doc);
    if (typeof next.running === 'boolean') running = next.running;
    reconcile();
  }
  function setRunning(on) {
    if (dead) return;
    const nx = Boolean(on);
    if (nx === running) return;
    running = nx;
    applyPalette();
  }
  function getState() {
    return {
      mounted: Boolean(hostEl && hostEl.isConnected !== false),
      active,
      running,
      tier: tierOf(),
      engine: 'svg-css-gpu',
      fluidEngine: 'svg-css-gpu',
      ambientCanvasCount: 0,
      webgl2CanvasCount: 0,
      preset,
      polarity,
      motionLevel,
      glowActive,
      glowRafActive: Boolean(glowRaf),
      magActive,
      browserHole,
      vtPaused,
      blurred: blurred(),
    };
  }

  listen(doc, 'visibilitychange', () => { if (doc.hidden) stopGlow(true); reconcile(); });
  listen(rHost, 'blur', () => { localBlur = true; stopGlow(true); });
  listen(rHost, 'focus', () => { localBlur = false; reconcile(); });
  listen(rHost, 'resize', () => { cvRectCache = null; }, { passive: true });
  listen(rHost, 'ag-br:vt-pause', () => { vtPaused = true; stopGlow(true); });
  listen(rHost, 'ag-br:vt-resume', () => { vtPaused = false; reconcile(); });
  listen(rHost, 'ag-br:drag-start', () => { scrolling = true; stopGlow(true); });
  listen(rHost, 'ag-br:drag-end', () => { scrolling = false; cvRectCache = null; });
  listen(rHost, 'ag-br:motion-change', (ev) => {
    const ml = ev?.detail?.motionLevel;
    if (typeof ml === 'string') motionLevel = normM(ml);
    reconcile();
  });

  if (ctx.preset) preset = normP(ctx.preset);
  if (ctx.polarity) polarity = normPol(ctx.polarity);
  else polarity = readDomPol(doc);
  motionLevel = ctx.motionLevel ? normM(ctx.motionLevel) : readDomMotion(doc);

  return { sync, setRunning, getState, destroy() { if (dead) return; dead = true; unbindNav(); unmount(); for (const fn of cleanups) fn(); cleanups.length = 0; } };
}

mods.ambientStage = { create, WAVE_PALETTE };
})(typeof window !== 'undefined' ? window : globalThis);
