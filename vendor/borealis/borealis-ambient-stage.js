(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg';
const DOT_SLEEP_MS = 1200, GLOW_HALF = 120, DOT_PITCH = 26, GLOW_THROTTLE_MS = 32, MAG_SIGMA = 42, MAG_RESET_MS = 220;
const WAVE_W = 1200, WAVE_H = 120, WAVE_PTS = 11, WAVE_DX = WAVE_W / (WAVE_PTS - 1);
const WAVE_IDLE_MS = 83, WAVE_RUN_MS = 30, WAVE_TAU_UP = 0.18, WAVE_TAU_DN = 0.32;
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

const TWO_PI = Math.PI * 2;
const clampY = (y) => (y < 8 ? 8 : y > 114 ? 114 : y);
function sampleFluidYs(buf, phase, energy, isFront) {
  const baseH = isFront ? (34 + 34 * energy) : (38 + 40 * energy);
  const baseY = WAVE_H - baseH;
  const amp = isFront ? (5.4 + 12.2 * energy) : (4.6 + 11.4 * energy);
  for (let i = 0; i < WAVE_PTS; i += 1) {
    const u = i / (WAVE_PTS - 1);
    let s;
    if (isFront) {
      s = 0.42 * Math.sin(u * TWO_PI * 1.07 - phase * 0.83 + 2.1) * Math.cos(phase * 0.41 + u * 1.7)
        + 0.28 * Math.sin(u * TWO_PI * 1.73 + phase * 0.67 + 0.7)
        + 0.18 * Math.sin(u * TWO_PI * 2.41 - phase * 1.27 + 4.1)
        + 0.12 * Math.cos(u * TWO_PI * 0.63 + phase * 0.47 + 2.6);
    } else {
      s = 0.42 * Math.sin(u * TWO_PI * 0.91 + phase * 0.71 + 0.4) * Math.cos(phase * 0.37 - u * 1.9)
        + 0.28 * Math.sin(u * TWO_PI * 1.53 - phase * 0.59 + 1.9)
        + 0.18 * Math.sin(u * TWO_PI * 2.27 + phase * 1.13 + 3.2)
        + 0.12 * Math.cos(u * TWO_PI * 0.57 - phase * 0.43 + 1.1);
    }
    buf[i] = clampY(baseY + amp * s);
  }
  return buf;
}
function buildFluidPath(ys) {
  let d = `M0,${WAVE_H} L0,${ys[0].toFixed(1)}`;
  const d3 = WAVE_DX / 3;
  for (let i = 0; i < WAVE_PTS - 1; i += 1) {
    const y0 = ys[i > 0 ? i - 1 : 0];
    const y1 = ys[i];
    const y2 = ys[i + 1];
    const y3 = ys[i + 2 < WAVE_PTS ? i + 2 : WAVE_PTS - 1];
    const x1 = i * WAVE_DX;
    const x2 = x1 + WAVE_DX;
    const c1x = x1 + d3;
    const c1y = clampY(y1 + (y2 - y0) / 6);
    const c2x = x2 - d3;
    const c2y = clampY(y2 - (y3 - y1) / 6);
    d += ` C${c1x.toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${x2},${y2.toFixed(1)}`;
  }
  return `${d} L${WAVE_W},${WAVE_H} Z`;
}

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
function mkSvgWave(doc, cls, gradId, d) {
  if (typeof doc.createElementNS !== 'function') return null;
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('viewBox', `0 0 ${WAVE_W} ${WAVE_H}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const defs = doc.createElementNS(SVG_NS, 'defs');
  const lg = doc.createElementNS(SVG_NS, 'linearGradient');
  lg.setAttribute('id', gradId);
  lg.setAttribute('x1', '0');
  lg.setAttribute('y1', '0');
  lg.setAttribute('x2', '0');
  lg.setAttribute('y2', '1');
  for (const [off, op] of [['0%', '0'], ['28%', '0.72'], ['100%', '1']]) {
    const st = doc.createElementNS(SVG_NS, 'stop');
    st.setAttribute('offset', off);
    st.setAttribute('stop-color', 'currentColor');
    st.setAttribute('stop-opacity', op);
    lg.appendChild(st);
  }
  defs.appendChild(lg);
  svg.appendChild(defs);
  const p = doc.createElementNS(SVG_NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', `url(#${gradId})`);
  svg.appendChild(p);
  return { svg, path: p };
}

function create(ctx = {}) {
  const doc = ctx.doc || root.document, rHost = ctx.root || root;
  const raf = (fn) => (typeof rHost.requestAnimationFrame === 'function' ? rHost.requestAnimationFrame(fn) : 0);
  const caf = (id) => { if (id && typeof rHost.cancelAnimationFrame === 'function') rHost.cancelAnimationFrame(id); };
  const setT = (fn, ms) => (typeof rHost.setTimeout === 'function' ? rHost.setTimeout(fn, ms) : 0);
  const clrT = (id) => { if (id && typeof rHost.clearTimeout === 'function') rHost.clearTimeout(id); };

  let dead = false, cvEl = null, vpEl = null, hostEl = null, dotsEl = null, glowEl = null, glowDotsEl = null, waveWrap = null, backPathEl = null, frontPathEl = null, cvPtrBound = false;
  let motionLevel = 'ultra', preset = 'terracotta', polarity = 'light';
  let running = false, vtPaused = false, localBlur = false, browserHole = false, active = false, scrolling = false;
  let glowRaf = 0, glowDelayTmr = 0, glowSleepTmr = 0, scrollTmr = 0, lastPaintAt = -GLOW_THROTTLE_MS, glowActive = false;
  let waveRaf = 0, wavePaceTmr = 0, waveResumeTmr = 0, waveEnergy = 0, wavePhase = 0.65, lastWaveTick = 0, lastWaveDraw = 0, inWaveStep = false;
  const backYs = new Float64Array(WAVE_PTS), frontYs = new Float64Array(WAVE_PTS);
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
  const isBusGuarded = () => Boolean(rHost?.__agPrismDomBus?.isTransitionGuarded?.() || root?.__agPrismDomBus?.isTransitionGuarded?.());
  const wSpec = () => (WAVE_PALETTE[polarity] || WAVE_PALETTE.light)[preset] || WAVE_PALETTE.light.terracotta;

  function renderFluid(phase, energy, backOnly = false) {
    if (backPathEl) backPathEl.setAttribute('d', buildFluidPath(sampleFluidYs(backYs, phase, energy, false)));
    if (!backOnly && frontPathEl) frontPathEl.setAttribute('d', buildFluidPath(sampleFluidYs(frontYs, phase, energy, true)));
  }
  function stopWave() {
    if (waveRaf) { caf(waveRaf); waveRaf = 0; }
    clrT(wavePaceTmr); wavePaceTmr = 0;
    clrT(waveResumeTmr); waveResumeTmr = 0;
    lastWaveTick = 0;
  }
  function canRunWave() {
    return !dead && active && Boolean(backPathEl || frontPathEl) && tierOf() === 'ultra' && !blurred() && !scrolling && !doc?.hidden && !vtPaused;
  }
  function stepWave(ts) {
    if (inWaveStep) return;
    inWaveStep = true;
    waveRaf = 0;
    try {
      if (!canRunWave()) { lastWaveTick = 0; return; }
      if (isBusGuarded()) {
        lastWaveTick = 0;
        if (!waveResumeTmr) waveResumeTmr = setT(() => { waveResumeTmr = 0; syncWaveLoop(); }, 180);
        return;
      }
      const now = typeof ts === 'number' && ts > 0 ? ts : nowMs();
      const dt = lastWaveTick > 0 ? Math.min(0.1, Math.max(0.001, (now - lastWaveTick) / 1000)) : 0.016;
      lastWaveTick = now;
      const target = running ? 1 : 0;
      const prevE = waveEnergy;
      const tau = target > waveEnergy ? WAVE_TAU_UP : WAVE_TAU_DN;
      waveEnergy += (target - waveEnergy) * (1 - Math.exp(-dt / tau));
      if (Math.abs(target - waveEnergy) < 0.015) waveEnergy = target;
      const speed = 0.28 + (1.45 - 0.28) * waveEnergy;
      wavePhase += dt * speed * 0.95;
      const busy = waveEnergy > 0 || target > 0;
      const minMs = busy ? WAVE_RUN_MS : 68;
      if (!lastWaveDraw || (prevE > 0 && waveEnergy === 0) || now - lastWaveDraw >= minMs) {
        lastWaveDraw = now;
        renderFluid(wavePhase, waveEnergy, false);
      }
      if (busy) {
        waveRaf = raf(stepWave);
      } else {
        clrT(wavePaceTmr);
        wavePaceTmr = setT(() => { wavePaceTmr = 0; if (canRunWave() && !waveRaf) waveRaf = raf(stepWave); }, WAVE_IDLE_MS);
      }
    } finally {
      inWaveStep = false;
    }
  }
  function syncWaveLoop() {
    if (tierOf() !== 'ultra') {
      stopWave();
      waveEnergy = 0;
      renderFluid(0.65, 0, true);
      return;
    }
    if (!canRunWave()) { stopWave(); return; }
    if (isBusGuarded()) {
      if (waveRaf) { caf(waveRaf); waveRaf = 0; }
      clrT(wavePaceTmr); wavePaceTmr = 0;
      lastWaveTick = 0;
      if (!waveResumeTmr) waveResumeTmr = setT(() => { waveResumeTmr = 0; syncWaveLoop(); }, 180);
      return;
    }
    if (running && wavePaceTmr) { clrT(wavePaceTmr); wavePaceTmr = 0; }
    if (!waveRaf && !wavePaceTmr) {
      lastWaveTick = 0;
      waveRaf = raf(stepWave);
    }
  }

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
    if (dead || !active || !glowEl || tierOf() !== 'ultra' || blurred() || scrolling || doc?.hidden || vtPaused) return;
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
    const gx = Math.round(pendX - cvRectCache.left - GLOW_HALF);
    const gy = Math.round(pendY - cvRectCache.top - GLOW_HALF);
    const ox = -(((gx % DOT_PITCH) + DOT_PITCH) % DOT_PITCH) || 0;
    const oy = -(((gy % DOT_PITCH) + DOT_PITCH) % DOT_PITCH) || 0;
    if (glowEl.style) {
      glowEl.style.transform = `translate3d(${gx}px,${gy}px,0)`;
      if (glowEl.style.opacity !== '1') glowEl.style.opacity = '1';
    }
    if (glowDotsEl?.style) {
      glowDotsEl.style.transform = `translate3d(${ox}px,${oy}px,0)`;
    }
    glowActive = true;
    armGlowSleep();
  }

  const onCvMove = (ev) => {
    if (dead || !active || !glowEl || tierOf() !== 'ultra' || blurred() || scrolling || vtPaused) return;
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
    stopWave();
    clrT(scrollTmr);
    scrollTmr = setT(() => { scrollTmr = 0; scrolling = false; cvRectCache = null; syncWaveLoop(); }, 160);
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
    stopWave();
    clrT(scrollTmr); scrollTmr = 0; scrolling = false;
    unbindCv();
    if (hostEl) { if (hostEl.style) hostEl.style.display = 'none'; try { hostEl.remove(); } catch {} }
    active = false;
  }
  function unmount() {
    park();
    hostEl = null; dotsEl = null; glowEl = null; glowDotsEl = null; waveWrap = null; backPathEl = null; frontPathEl = null;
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
      glowDotsEl = doc.createElement('div');
      glowDotsEl.className = 'ag-br-ambient-glow-dots';
      sa(glowDotsEl, 'aria-hidden', 'true');
      glowEl.appendChild(glowDotsEl);
      waveWrap = doc.createElement('div');
      waveWrap.className = 'ag-br-ambient-wave-stage';
      sa(waveWrap, 'aria-hidden', 'true');
      const initBack = buildFluidPath(sampleFluidYs(backYs, wavePhase, 0, false));
      const initFront = buildFluidPath(sampleFluidYs(frontYs, wavePhase, 0, true));
      const back = mkSvgWave(doc, 'ag-br-ambient-wave is-back', 'ag-br-wf-g1', initBack);
      const front = mkSvgWave(doc, 'ag-br-ambient-wave is-front', 'ag-br-wf-g2', initFront);
      if (back) { backPathEl = back.path; waveWrap.appendChild(back.svg); }
      if (front) { frontPathEl = front.path; waveWrap.appendChild(front.svg); }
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
    syncWaveLoop();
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
    syncWaveLoop();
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
      waveRafActive: Boolean(waveRaf || wavePaceTmr),
      waveEnergy: Number(waveEnergy.toFixed(3)),
      magActive,
      browserHole,
      vtPaused,
      blurred: blurred(),
    };
  }

  listen(doc, 'visibilitychange', () => { if (doc.hidden) { stopGlow(true); stopWave(); } reconcile(); });
  listen(rHost, 'blur', () => { localBlur = true; stopGlow(true); stopWave(); });
  listen(rHost, 'focus', () => { localBlur = false; reconcile(); });
  listen(rHost, 'resize', () => { cvRectCache = null; }, { passive: true });
  listen(rHost, 'ag-br:vt-pause', () => { vtPaused = true; stopGlow(true); stopWave(); });
  listen(rHost, 'ag-br:vt-resume', () => { vtPaused = false; reconcile(); });
  listen(rHost, 'ag-br:drag-start', () => { scrolling = true; stopGlow(true); stopWave(); });
  listen(rHost, 'ag-br:drag-end', () => { scrolling = false; cvRectCache = null; syncWaveLoop(); });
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
