(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg';
const DOT_MIN_DIST = 36, DOT_MAX_PTS = 1800, DOT_PAD = 18, DOT_R_FAR = 360, DOT_PUSH_MAX = 14, DOT_FAR_R = 0.95;
const DOT_TAU_RING = 0.045, DOT_TAU_SCALE = 0.065, DOT_TAU_PUSH = 0.075, DOT_PARALLAX = 0.25, MAG_SIGMA = 42, MAG_RESET_MS = 220;
const WAVE_W = 1200, WAVE_H = 104, WAVE_PTS = 11, WAVE_DX = WAVE_W / (WAVE_PTS - 1);
const WAVE_IDLE_MS = 83, WAVE_RUN_MS = 30, WAVE_TAU_UP = 0.18, WAVE_TAU_DN = 0.30;
const MOTIONS = new Set(['off', 'subtle', 'standard', 'ultra']);
const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);

// 4-depth x 16-hue preformatted RGB LUTs (smooth neutral far dot -> softened OAuth 3-stop palette; 0 per-frame alloc)
function mkDotLut(farRgb, c0, c1, c2, h) {
  const out = new Array(64), mixLv = [0.28, 0.54, 0.78, 1];
  for (let lv = 0; lv < 4; lv += 1) {
    const m = mixLv[lv];
    for (let i = 0; i < 16; i += 1) {
      const t = i / 15, a = t < h ? c0 : c1, b = t < h ? c1 : c2, f = t < h ? (t / h) : ((t - h) / (1 - h));
      const nr = a[0] + (b[0] - a[0]) * f, ng = a[1] + (b[1] - a[1]) * f, nb = a[2] + (b[2] - a[2]) * f;
      const r = Math.round(farRgb[0] + (nr - farRgb[0]) * m);
      const g = Math.round(farRgb[1] + (ng - farRgb[1]) * m);
      const bl = Math.round(farRgb[2] + (nb - farRgb[2]) * m);
      out[(lv << 4) | i] = `rgb(${r},${g},${bl})`;
    }
  }
  return Object.freeze(out);
}
const DOT_LUT = Object.freeze({
  light: mkDotLut([60, 70, 90], [75, 126, 232], [220, 108, 108], [216, 175, 58], 0.56),
  dark: mkDotLut([186, 200, 224], [132, 152, 248], [77, 138, 245], [100, 188, 238], 0.54),
});
const DOT_FAR_STYLE = Object.freeze({ dark: 'rgba(186,200,224,0.085)', light: 'rgba(60,70,90,0.095)' });
const smoothstep = (a, b, x) => { const u = (x - a) / (b - a); return u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u); };
function hash2(ix, iy) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) ^ 0x5bf03635;
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}
function vNoise2(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function buildPoissonField(w, h) {
  const pad = DOT_PAD, minD = DOT_MIN_DIST, minD2 = minD * minD, x0 = -pad, y0 = -pad, sw = w + pad * 2, sh = h + pad * 2, cs = minD / Math.SQRT2;
  const cols = Math.max(1, Math.ceil(sw / cs)), rows = Math.max(1, Math.ceil(sh / cs));
  const grid = new Int32Array(cols * rows).fill(-1), xs = new Float32Array(DOT_MAX_PTS), ys = new Float32Array(DOT_MAX_PTS), active = new Int32Array(DOT_MAX_PTS);
  let seed = 0x9e3779b9 ^ (Math.round(w) << 16) ^ Math.round(h), n = 0, actN = 0;
  const rnd = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const addPt = (x, y) => {
    const gx = Math.floor((x - x0) / cs), gy = Math.floor((y - y0) / cs);
    if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) return false;
    xs[n] = x; ys[n] = y; grid[gy * cols + gx] = n; active[actN++] = n; n += 1; return true;
  };
  addPt(w * 0.5, h * 0.5);
  while (actN > 0 && n < DOT_MAX_PTS) {
    const ai = (rnd() * actN) | 0, pi = active[ai], bx = xs[pi], by = ys[pi];
    let ok = false;
    for (let k = 0; k < 14; k += 1) {
      const ang = rnd() * TWO_PI, rad = minD * (1 + rnd()), cx = bx + Math.cos(ang) * rad, cy = by + Math.sin(ang) * rad;
      if (cx < x0 || cy < y0 || cx >= x0 + sw || cy >= y0 + sh) continue;
      const gx = Math.floor((cx - x0) / cs), gy = Math.floor((cy - y0) / cs);
      const r0 = gy > 1 ? gy - 2 : 0, r1 = gy + 2 < rows ? gy + 2 : rows - 1, c0 = gx > 1 ? gx - 2 : 0, c1 = gx + 2 < cols ? gx + 2 : cols - 1;
      let hit = false;
      for (let rr = r0; rr <= r1 && !hit; rr += 1) {
        const ro = rr * cols;
        for (let cc = c0; cc <= c1; cc += 1) {
          const gi = grid[ro + cc];
          if (gi >= 0) { const dx = xs[gi] - cx, dy = ys[gi] - cy; if (dx * dx + dy * dy < minD2) { hit = true; break; } }
        }
      }
      if (!hit) { addPt(cx, cy); ok = true; break; }
    }
    if (!ok) active[ai] = active[--actN];
  }
  const px = xs.subarray(0, n), py = ys.subarray(0, n), pj = new Float32Array(n), pOrg = new Float32Array(n), pc = new Uint8Array(n);
  const ps = new Float32Array(n), pox = new Float32Array(n), poy = new Float32Array(n);
  const nearIdx = new Int32Array(n), nearSy = new Float32Array(n);
  for (let i = 0; i < n; i += 1) {
    pj[i] = rnd() * 2 - 1;
    pOrg[i] = Math.sin(px[i] * 0.021 + py[i] * 0.017);
    const nv = 0.72 * vNoise2(px[i] / 250, py[i] / 250) + 0.28 * vNoise2(px[i] / 115 + 17.3, py[i] / 115 + 31.7);
    pc[i] = Math.round(smoothstep(0, 0.78, nv * nv) * 15);
  }
  return { n, px, py, pj, pOrg, pc, ps, pox, poy, nearIdx, nearSy };
}

// 4x2 Pixel Tonal seed palette: solid matte color-mix against --b-cv (dark terracotta #FF8D7E, deep_night #58C0F8).
const WAVE_PALETTE = Object.freeze({
  light: Object.freeze({
    terracotta: Object.freeze({ hex: '#D97543' }),
    porcelain: Object.freeze({ hex: '#2CA486' }),
    lilac_mint: Object.freeze({ hex: '#7E5CE0' }),
    deep_night: Object.freeze({ hex: '#3B8BD6' }),
  }),
  dark: Object.freeze({
    terracotta: Object.freeze({ hex: '#FF8D7E' }),
    porcelain: Object.freeze({ hex: '#5CE0B8' }),
    lilac_mint: Object.freeze({ hex: '#BA98FA' }),
    deep_night: Object.freeze({ hex: '#58C0F8' }),
  }),
});

const TWO_PI = Math.PI * 2;
const clampY = (y) => (y < 6 ? 6 : y > 98 ? 98 : y);
function sampleFluidYs(buf, phase, energy, isFront) {
  const baseH = isFront ? (23 + 21 * energy) : (38 + 26 * energy);
  const baseY = WAVE_H - baseH;
  const amp = isFront ? (7.2 + 7.2 * energy) : (9.8 + 9.8 * energy);
  for (let i = 0; i < WAVE_PTS; i += 1) {
    const u = i / (WAVE_PTS - 1);
    let s;
    if (isFront) {
      s = 0.52 * Math.sin(u * TWO_PI * 0.89 - phase * 0.61 + 3.22) * (0.68 + 0.32 * Math.cos(phase * 0.33 + u * 1.5))
        + 0.26 * Math.cos(u * TWO_PI * 0.67 + phase * 0.41 + 4.52)
        + 0.15 * Math.sin(u * TWO_PI * 1.39 - phase * 0.83 + 1.2)
        + 0.07 * Math.cos(u * TWO_PI * 1.67 + phase * 0.67 + 4.3);
    } else {
      s = 0.52 * Math.sin(u * TWO_PI * 0.78 + phase * 0.53 + 0.55) * (0.68 + 0.32 * Math.cos(phase * 0.29 - u * 1.3))
        + 0.26 * Math.cos(u * TWO_PI * 0.63 - phase * 0.37 + 1.85)
        + 0.15 * Math.sin(u * TWO_PI * 1.43 + phase * 0.79 + 3.1)
        + 0.07 * Math.cos(u * TWO_PI * 1.71 - phase * 0.61 + 0.9);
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
function mkSvgWave(doc, cls, d) {
  if (typeof doc.createElementNS !== 'function') return null;
  const svg = doc.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('class', cls);
  svg.setAttribute('viewBox', `0 0 ${WAVE_W} ${WAVE_H}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const p = doc.createElementNS(SVG_NS, 'path');
  p.setAttribute('d', d);
  p.setAttribute('fill', 'currentColor');
  p.setAttribute('fill-opacity', '1');
  svg.appendChild(p);
  return { svg, path: p };
}

function create(ctx = {}) {
  const doc = ctx.doc || root.document, rHost = ctx.root || root;
  const raf = (fn) => (typeof rHost.requestAnimationFrame === 'function' ? rHost.requestAnimationFrame(fn) : 0);
  const caf = (id) => { if (id && typeof rHost.cancelAnimationFrame === 'function') rHost.cancelAnimationFrame(id); };
  const setT = (fn, ms) => (typeof rHost.setTimeout === 'function' ? rHost.setTimeout(fn, ms) : 0);
  const clrT = (id) => { if (id && typeof rHost.clearTimeout === 'function') rHost.clearTimeout(id); };

  let dead = false, cvEl = null, vpEl = null, hostEl = null, dotsCanvas = null, dotCtx = null, waveWrap = null, backPathEl = null, frontPathEl = null, cvPtrBound = false;
  let motionLevel = 'ultra', preset = 'terracotta', polarity = 'light';
  let running = false, vtPaused = false, localBlur = false, browserHole = false, active = false, scrolling = false, dragging = false;
  let dotRaf = 0, dotResumeTmr = 0, dotResizeTmr = 0, scrollTmr = 0;
  let dotHovering = false, dotActive = false, dotTracking = false, dotInitDrawn = false, dotNeedsRedraw = false, dotPendingResume = false;
  let dotPresence = 0, lastDotTick = 0, scrollParallaxY = 0, targetParallaxY = 0, lastAttrPar = '0';
  let targetX = 0, targetY = 0, ringX = 0, ringY = 0, pendX = -9999, pendY = -9999, pendDirty = false;
  let dotW = 0, dotH = 0, dotDpr = 1, dotCw = 0, dotCh = 0, dotsDirty = false, dotField = null;
  let lastDotsDrawn = 0, lastAttrDrawn = 0, lastAttrAt = 0, inDotStep = false;
  let waveRaf = 0, wavePaceTmr = 0, waveResumeTmr = 0, waveEnergy = 0, wavePhase = 0.65, lastWaveTick = 0, lastWaveDraw = 0, inWaveStep = false;
  const backYs = new Float64Array(WAVE_PTS), frontYs = new Float64Array(WAVE_PTS);
  let cvRectCache = null, rectCacheAt = 0;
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
        wavePaceTmr = setT(() => { wavePaceTmr = 0; syncWaveLoop(); }, WAVE_IDLE_MS);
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
    }
  }

  function setDotAttrs(act, drawn, force = false, now = 0) {
    if (!dotsCanvas) return;
    if (act !== dotActive || force) sa(dotsCanvas, 'data-dot-active', act ? '1' : '0');
    if (force || act !== dotActive || (lastAttrDrawn === 0 && drawn > 0) || (now - lastAttrAt >= 240 && Math.abs(drawn - lastAttrDrawn) >= 4)) {
      sa(dotsCanvas, 'data-dot-drawn', String(drawn)); lastAttrDrawn = drawn; lastAttrAt = now;
    }
    const ps2 = String(Math.round(scrollParallaxY * 10) / 10);
    if (force || ps2 !== lastAttrPar) { sa(dotsCanvas, 'data-dot-parallax', ps2); lastAttrPar = ps2; }
  }
  function clearDotCanvas() {
    if (dotCtx && dotCw > 0 && dotCh > 0) { try { dotCtx.setTransform(1, 0, 0, 1, 0, 0); dotCtx.clearRect(0, 0, dotCw, dotCh); } catch {} }
  }
  function pauseDots() {
    const wasRunning = Boolean(dotRaf || dotActive);
    if (dotRaf) { caf(dotRaf); dotRaf = 0; }
    clrT(dotResumeTmr); dotResumeTmr = 0;
    lastDotTick = 0;
    if (wasRunning) dotPendingResume = true;
    const wasAct = dotActive; dotActive = false;
    if (wasAct) setDotAttrs(false, lastDotsDrawn, true, 0);
  }
  function stopDots(clear = true) {
    if (dotRaf) { caf(dotRaf); dotRaf = 0; }
    clrT(dotResumeTmr); dotResumeTmr = 0;
    dotHovering = false; dotTracking = false; dotPresence = 0; lastDotTick = 0; lastDotsDrawn = 0; pendDirty = false;
    dotPendingResume = false;
    if (dotField) { dotField.ps.fill(0); dotField.pox.fill(0); dotField.poy.fill(0); }
    if (clear) { clearDotCanvas(); dotInitDrawn = false; }
    const wasAct = dotActive; dotActive = false;
    if (wasAct || clear) setDotAttrs(false, 0, true, 0);
  }
  function ensureDotField(w, h) {
    if (!dotsCanvas || w <= 0 || h <= 0) return false;
    if (!dotCtx) dotCtx = dotsCanvas.getContext?.('2d') || null;
    if (!dotCtx) return false;
    const dpr = Math.min(Number(rHost.devicePixelRatio) || 1, 1.5);
    const cw = Math.max(1, Math.round(w * dpr)), ch = Math.max(1, Math.round(h * dpr));
    if (cw !== dotCw || ch !== dotCh) { dotsCanvas.width = cw; dotsCanvas.height = ch; dotCw = cw; dotCh = ch; dotDpr = dpr; }
    if (!dotField || dotsDirty || Math.abs(w - dotW) >= 8 || Math.abs(h - dotH) >= 8) {
      dotW = w; dotH = h; dotsDirty = false; dotField = buildPoissonField(w, h);
    }
    return true;
  }
  const canRunDots = () => !dead && active && Boolean(dotsCanvas) && tierOf() === 'ultra' && !blurred() && !dragging && !doc?.hidden && !vtPaused;
  function ensureDotsScheduled() {
    if (!canRunDots()) return;
    if (isBusGuarded()) {
      dotPendingResume = true;
      if (!dotResumeTmr) dotResumeTmr = setT(() => { dotResumeTmr = 0; if (canRunDots() && (dotPendingResume || !dotInitDrawn || dotNeedsRedraw)) ensureDotsScheduled(); }, 180);
      return;
    }
    if (!dotRaf) dotRaf = raf(stepDots);
  }
  function stepDots(ts) {
    if (inDotStep) return;
    inDotStep = true; dotRaf = 0;
    try {
      if (!canRunDots()) {
        if (tierOf() !== 'ultra' || dead || !dotsCanvas) stopDots(true);
        else pauseDots();
        return;
      }
      if (isBusGuarded()) {
        lastDotTick = 0; dotPendingResume = true;
        if (dotActive) { dotActive = false; setDotAttrs(false, lastDotsDrawn, true, 0); }
        if (!dotResumeTmr) dotResumeTmr = setT(() => { dotResumeTmr = 0; ensureDotsScheduled(); }, 180);
        return;
      }
      const now = typeof ts === 'number' && ts > 0 ? ts : nowMs();
      if (!cvRectCache || dotsDirty || now - rectCacheAt > 1200) { cvRectCache = cvEl?.getBoundingClientRect?.() || null; rectCacheAt = now; }
      if (!cvRectCache || cvRectCache.width <= 0 || cvRectCache.height <= 0) return;
      if (pendDirty) { targetX = pendX - cvRectCache.left; targetY = pendY - cvRectCache.top; pendDirty = false; }
      if (!ensureDotField(cvRectCache.width, cvRectCache.height)) return;
      const dt = lastDotTick > 0 ? Math.min(0.05, Math.max(0.004, (now - lastDotTick) / 1000)) : 0.0167;
      lastDotTick = now;

      // Direct 0.25x vertical scroll parallax (synced 1:1 with host scroll inertia; 0 rubbery after-drift)
      scrollParallaxY = targetParallaxY;

      // Presence & responsive ring follow (tauRing = 45ms, <50ms lag)
      const targetP = dotHovering ? 1 : 0;
      if (dotHovering && !dotTracking) {
        ringX = targetX; ringY = targetY; dotTracking = true;
        if (dotPresence < 0.25) dotPresence = 0.25;
      }
      const pDiff = targetP - dotPresence;
      if (Math.abs(pDiff) < 0.005) dotPresence = targetP;
      else dotPresence += pDiff * (1 - Math.exp(-dt / (dotHovering ? 0.055 : 0.14)));

      if (dotTracking) {
        const rLag = 1 - Math.exp(-dt / DOT_TAU_RING);
        const rxDiff = targetX - ringX, ryDiff = targetY - ringY;
        ringX = Math.abs(rxDiff) < 0.35 ? targetX : ringX + rxDiff * rLag;
        ringY = Math.abs(ryDiff) < 0.35 ? targetY : ringY + ryDiff * rLag;
      }

      const sLerp = 1 - Math.exp(-dt / DOT_TAU_SCALE), pLerp = 1 - Math.exp(-dt / DOT_TAU_PUSH);
      const f = dotField, { n, px, py, pj, pOrg, pc, ps, pox, poy, nearIdx, nearSy } = f;
      const wrapH = dotH + DOT_PAD * 2, rFar2 = DOT_R_FAR * DOT_R_FAR;
      const hasField = dotTracking && dotPresence > 0.001;
      const ctx2 = dotCtx, isDark = polarity === 'dark';
      const farStyle = isDark ? DOT_FAR_STYLE.dark : DOT_FAR_STYLE.light;
      const farA = isDark ? 0.085 : 0.095, nearA = isDark ? 0.40 : 0.38;
      const lut = isDark ? DOT_LUT.dark : DOT_LUT.light;

      ctx2.setTransform(dotDpr, 0, 0, dotDpr, 0, 0);
      ctx2.clearRect(0, 0, dotW, dotH);
      ctx2.fillStyle = farStyle;
      ctx2.globalAlpha = 1;
      ctx2.beginPath();
      const useArc = typeof ctx2.arc === 'function';

      let nearN = 0, maxDelta = 0;
      for (let i = 0; i < n; i += 1) {
        let sy = py[i] - scrollParallaxY + DOT_PAD;
        sy = sy - Math.floor(sy / wrapH) * wrapH - DOT_PAD;
        const prevS = ps[i], prevOx = pox[i], prevOy = poy[i];
        let tgtD = 0, tox = 0, toy = 0;
        if (hasField) {
          const dx = px[i] - ringX, dy = sy - ringY, d2 = dx * dx + dy * dy;
          if (d2 < rFar2) {
            const dist = Math.sqrt(d2), u = 1 - dist / DOT_R_FAR;
            const baseD = u * u * (3 - 2 * u);
            const dr = dist - 155, ringB = Math.exp(-(dr * dr) / 6272);
            const cSoft = 0.62 + 0.38 * smoothstep(10, 62, dist);
            const rawD = Math.min(1, (baseD * 0.78 + ringB * 0.38) * (0.92 + 0.08 * pOrg[i])) * cSoft;
            tgtD = rawD * dotPresence;
            if (dist > 1) {
              const push = DOT_PUSH_MAX * (ringB * 0.72 + baseD * 0.28) * cSoft * dotPresence / dist;
              tox = dx * push; toy = dy * push;
            }
          }
        }
        let ns = prevS, nox = prevOx, noy = prevOy;
        if (tgtD > 0 || prevS > 0 || prevOx !== 0 || prevOy !== 0) {
          ns = prevS + (tgtD - prevS) * sLerp;
          nox = prevOx + (tox - prevOx) * pLerp;
          noy = prevOy + (toy - prevOy) * pLerp;
          if (tgtD === 0 && ns < 0.002) ns = 0;
          if (tox === 0 && Math.abs(nox) < 0.04) nox = 0;
          if (toy === 0 && Math.abs(noy) < 0.04) noy = 0;
          ps[i] = ns; pox[i] = nox; poy[i] = noy;
          const ds = Math.abs(ns - prevS), dox = Math.abs(nox - prevOx) * 0.02, doy = Math.abs(noy - prevOy) * 0.02;
          const dm = ds > dox ? (ds > doy ? ds : doy) : (dox > doy ? dox : doy);
          if (dm > maxDelta) maxDelta = dm;
        }
        if (ns < 0.04) {
          const fx = px[i] + nox, fy = sy + noy;
          if (useArc) { ctx2.moveTo(fx + DOT_FAR_R, fy); ctx2.arc(fx, fy, DOT_FAR_R, 0, TWO_PI); }
          else if (ctx2.fillRect) { ctx2.fillRect(fx - DOT_FAR_R, fy - DOT_FAR_R, DOT_FAR_R * 2, DOT_FAR_R * 2); }
        } else {
          nearIdx[nearN] = i; nearSy[nearN] = sy; nearN += 1;
        }
      }
      if (useArc && typeof ctx2.fill === 'function') ctx2.fill();

      // Pass 2: wide continuous far-to-near radial short capsules
      if (nearN > 0) {
        ctx2.lineCap = 'round';
        for (let k = 0; k < nearN; k += 1) {
          const i = nearIdx[k], d = ps[i];
          const thick = 1.15 + 0.60 * d, segLen = 3.05 * Math.pow(d, 1.1), half = segLen * 0.5;
          const fx = px[i] + pox[i], fy = nearSy[k] + poy[i];
          const ang = Math.atan2(fy - ringY, fx - ringX) + pj[i] * 0.22;
          const ca = Math.cos(ang) * half, sa2 = Math.sin(ang) * half;
          const lv = d < 0.25 ? 0 : d < 0.52 ? 1 : d < 0.78 ? 2 : 3;
          ctx2.globalAlpha = farA + (nearA - farA) * Math.pow(d, 0.92);
          ctx2.strokeStyle = lut[(lv << 4) | pc[i]];
          ctx2.lineWidth = thick;
          ctx2.beginPath();
          ctx2.moveTo(fx - ca, fy - sa2);
          ctx2.lineTo(fx + ca, fy + sa2);
          ctx2.stroke();
        }
        ctx2.globalAlpha = 1;
      }

      dotInitDrawn = true; dotNeedsRedraw = false; dotPendingResume = false;
      lastDotsDrawn = nearN;
      const ringSettled = !dotTracking || (Math.abs(targetX - ringX) < 0.35 && Math.abs(targetY - ringY) < 0.35);
      const presSettled = Math.abs(targetP - dotPresence) < 0.005;
      if (ringSettled && presSettled && maxDelta < 0.0025) {
        if (!dotHovering && dotPresence === 0) dotTracking = false;
        lastDotTick = 0;
        dotActive = false;
        setDotAttrs(false, nearN, true, now);
        return;
      }
      setDotAttrs(true, nearN, false, now);
      dotActive = true;
      dotRaf = raf(stepDots);
    } finally { inDotStep = false; }
  }

  const onCvMove = (ev) => {
    if (!canRunDots()) return;
    pendX = ev.clientX; pendY = ev.clientY; pendDirty = true; dotHovering = true;
    ensureDotsScheduled();
  };
  const onCvLeave = () => {
    dotHovering = false;
    if (dotPresence > 0 || dotTracking) ensureDotsScheduled();
  };
  const onVpScroll = () => {
    if (dead || !active) return;
    if (vpEl) {
      const st = Number(vpEl.scrollTop);
      if (Number.isFinite(st)) targetParallaxY = st * DOT_PARALLAX;
    }
    ensureDotsScheduled();
    scrolling = true; stopWave();
    clrT(scrollTmr); scrollTmr = setT(() => { scrollTmr = 0; scrolling = false; cvRectCache = null; syncWaveLoop(); }, 160);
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
        if (vp) {
          vpEl = vp;
          const st = Number(vp.scrollTop);
          if (Number.isFinite(st)) targetParallaxY = scrollParallaxY = st * DOT_PARALLAX;
          try { vp.addEventListener('scroll', onVpScroll, { passive: true }); } catch {}
        }
      }
    } else if (cvPtrBound || vpEl) {
      if (cvPtrBound) {
        try { cvEl.removeEventListener('pointermove', onCvMove); cvEl.removeEventListener('pointerleave', onCvLeave); } catch {}
        cvPtrBound = false;
      }
      if (vpEl) { try { vpEl.removeEventListener('scroll', onVpScroll); } catch {} vpEl = null; }
      stopDots(true);
    }
  }
  function bindCv(cv) {
    unbindCv();
    cvEl = cv;
    syncCvListeners();
  }
  function park() {
    stopDots(true);
    stopWave();
    clrT(scrollTmr); scrollTmr = 0; scrolling = false;
    clrT(dotResizeTmr); dotResizeTmr = 0;
    unbindCv();
    if (hostEl) { if (hostEl.style) hostEl.style.display = 'none'; try { hostEl.remove(); } catch {} }
    active = false;
  }
  function unmount() {
    park();
    hostEl = null; dotsCanvas = null; dotCtx = null; dotField = null; dotW = 0; dotH = 0; dotCw = 0; dotCh = 0;
    waveWrap = null; backPathEl = null; frontPathEl = null;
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
      dotsCanvas = doc.createElement('canvas');
      dotsCanvas.className = 'ag-br-ambient-dots-canvas';
      sa(dotsCanvas, 'aria-hidden', 'true');
      sa(dotsCanvas, 'data-dot-active', '0');
      sa(dotsCanvas, 'data-dot-drawn', '0');
      sa(dotsCanvas, 'data-dot-parallax', '0');
      waveWrap = doc.createElement('div');
      waveWrap.className = 'ag-br-ambient-wave-stage';
      sa(waveWrap, 'aria-hidden', 'true');
      const initBack = buildFluidPath(sampleFluidYs(backYs, wavePhase, 0, false));
      const initFront = buildFluidPath(sampleFluidYs(frontYs, wavePhase, 0, true));
      const back = mkSvgWave(doc, 'ag-br-ambient-wave is-back', initBack);
      const front = mkSvgWave(doc, 'ag-br-ambient-wave is-front', initFront);
      if (back) { backPathEl = back.path; waveWrap.appendChild(back.svg); }
      if (front) { frontPathEl = front.path; waveWrap.appendChild(front.svg); }
      hostEl.appendChild(dotsCanvas);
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
    active = !doc.hidden && !vtPaused;
    if (tierOf() !== 'ultra') {
      stopDots(true);
    } else if (!active || blurred()) {
      pauseDots();
    } else if (!dotInitDrawn || dotNeedsRedraw || dotPendingResume) {
      ensureDotsScheduled();
    }
    syncWaveLoop();
  }

  function sync(next = {}) {
    if (dead) return;
    const prevPol = polarity;
    if (typeof next.motionLevel === 'string') motionLevel = normM(next.motionLevel);
    else if (next.reduced === true) motionLevel = 'off';
    else motionLevel = readDomMotion(doc);
    if (next.preset) preset = normP(next.preset);
    if (next.polarity) polarity = normPol(next.polarity);
    else polarity = readDomPol(doc);
    if (polarity !== prevPol && dotInitDrawn) dotNeedsRedraw = true;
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
      dotEngine: '2d-capsule-field',
      ambientCanvasCount: dotsCanvas && dotsCanvas.isConnected !== false ? 1 : 0,
      webgl2CanvasCount: 0,
      preset,
      polarity,
      motionLevel,
      dotsActive: dotActive,
      glowActive: dotActive,
      dotsRafActive: Boolean(dotRaf),
      glowRafActive: Boolean(dotRaf),
      dotsDrawn: lastDotsDrawn,
      dotsCount: dotField ? dotField.n : 0,
      dotParallaxY: Number(scrollParallaxY.toFixed(1)),
      waveRafActive: Boolean(waveRaf || wavePaceTmr),
      waveEnergy: Number(waveEnergy.toFixed(3)),
      magActive,
      browserHole,
      vtPaused,
      blurred: blurred(),
    };
  }

  listen(doc, 'visibilitychange', () => { if (doc.hidden) { pauseDots(); stopWave(); } reconcile(); });
  listen(rHost, 'blur', () => { localBlur = true; pauseDots(); stopWave(); });
  listen(rHost, 'focus', () => { localBlur = false; reconcile(); });
  listen(rHost, 'resize', () => {
    cvRectCache = null;
    clrT(dotResizeTmr);
    dotResizeTmr = setT(() => { dotResizeTmr = 0; dotsDirty = true; dotNeedsRedraw = true; ensureDotsScheduled(); }, 180);
  }, { passive: true });
  listen(rHost, 'ag-br:vt-pause', () => { vtPaused = true; pauseDots(); stopWave(); });
  listen(rHost, 'ag-br:vt-resume', () => { vtPaused = false; reconcile(); });
  listen(rHost, 'ag-br:drag-start', () => { scrolling = true; dragging = true; pauseDots(); stopWave(); });
  listen(rHost, 'ag-br:drag-end', () => { scrolling = false; dragging = false; cvRectCache = null; ensureDotsScheduled(); syncWaveLoop(); });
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
