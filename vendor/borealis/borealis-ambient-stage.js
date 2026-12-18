(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const TAU = Math.PI * 2, FLUID_H = 152, DOT_GAP = 26, DOT_RAD = 1.1, DOT_INFL = 185;
const DOT_SLEEP_MS = 1200, DOT_FADE_MS = 860, EBB_SEC = 0.5, RISE_SEC = 0.65, MAG_SIGMA = 42, MAG_RESET_MS = 220;
const MOTIONS = new Set(['off', 'subtle', 'standard', 'ultra']);
const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
const FLUID_PALETTE = {
  light: { terracotta: { hex: '#F4B28C', alpha: 0.34 }, porcelain: { hex: '#8FE0C4', alpha: 0.32 }, lilac_mint: { hex: '#C7B0F7', alpha: 0.32 }, deep_night: { hex: '#9ACDF5', alpha: 0.32 } },
  dark: { terracotta: { hex: '#FF8D7E', alpha: 0.21 }, porcelain: { hex: '#5CE0B8', alpha: 0.18 }, lilac_mint: { hex: '#BA98FA', alpha: 0.19 }, deep_night: { hex: '#58C0F8', alpha: 0.19 } },
};
const DOT_PALETTE = { light: { rgb: [45, 41, 38], base: 0.085, max: 0.24 }, dark: { rgb: [203, 208, 216], base: 0.065, max: 0.24 } };
const DROPS = [[0.092, 0.14, 0.13, 13.0], [0.108, 0.44, 0.25, 9.2], [0.082, 0.62, 0.48, 12.2], [0.098, 0.28, 0.75, 13.6], [0.086, 0.02, 0.87, 10.6]];
const VS = '#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}';
const FS = '#version 300 es\nprecision highp float;\nuniform vec2 uRes;uniform float uDpr,uTime,uRise,uAlpha;uniform vec3 uCol;out vec4 O;\nconst float PI=3.14159265;\n' +
  'float h1(float n){return fract(sin(n*127.1+311.7)*43758.5453);}\n' +
  'float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}\n' +
  'float surfY(float x,float t,float rE,float w){float env=.76+.24*sin(clamp(x/max(w,1.),0.,1.)*PI);return mix(-34.,60.,rE)+(sin(x*.0054+t*.64)*16.5+sin(x*.0102-t*.46+1.8)*10.5+cos(x*.0168+t*.9+3.2)*5.5)*env*rE;}\n' +
  'void main(){\nfloat rE=smoothstep(0.,1.,clamp(uRise,0.,1.));if(rE<=.0005){O=vec4(0.);return;}\n' +
  'float dpr=max(uDpr,1.);vec2 p=gl_FragCoord.xy/dpr;float d=p.y-surfY(p.x,uTime,rE,uRes.x);\n' +
  'const float sp[5]=float[5](.092,.108,.082,.098,.086),ph[5]=float[5](.14,.44,.62,.28,.02),an[5]=float[5](.13,.25,.48,.75,.87),rd[5]=float[5](13.,9.2,12.2,13.6,10.6);\n' +
  'for(int i=0;i<5;i++){\nfloat cy=uTime*sp[i]+ph[i],u=fract(cy),id=floor(cy)+float(i)*19.3;\n' +
  'float bx=clamp(an[i]*uRes.x+(h1(id)-.5)*.08*uRes.x+sin(u*6.2831853*1.2+id*2.7)*13.,26.,max(uRes.x-26.,26.));\n' +
  'float sb=surfY(bx,uTime,rE,uRes.x),by=mix(sb-10.,124.+h1(id+7.1)*14.,pow(smoothstep(0.,.92,u),.92)),rad=rd[i]*smoothstep(0.,.12,u)*smoothstep(1.,.78,u)*rE;\n' +
  'if(rad>.15){vec2 dp=p-vec2(bx,by);dp.y/=1.+.26*sin(clamp(u/.30,0.,1.)*PI);d=smin(d,length(dp)-rad,max(mix(24.,5.,smoothstep(.15,.35,u))*rE,.001));}\n}\n' +
  'float aa=.75/dpr,a=(1.-smoothstep(-aa,aa,d))*(1.-smoothstep(uRes.y-4.,uRes.y,p.y))*uAlpha*clamp(rE*1.25,0.,1.);O=vec4(uCol*a,a);\n}';

const nowMs = () => (typeof root.performance?.now === 'function' ? root.performance.now() : Date.now());
const qs = (r, s) => r?.querySelector?.(s) || null;
const qsa = (r, s) => r?.querySelectorAll?.(s) || [];
const ga = (e, k) => e?.getAttribute?.(k) ?? null;
const sa = (e, k, v) => { try { e?.setAttribute?.(k, String(v)); } catch {} };
const ra = (e, k) => { try { e?.removeAttribute?.(k); } catch {} };
const de = (doc) => doc?.documentElement || null;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
// Match the four-decimal CSS alpha and its 8-bit conversion without parsing a color per dot.
const dotAlpha = (a) => Math.round(Math.round(a * 10000) * 255 / 10000) / 255;
const ss = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1); return t * t * (3 - 2 * t); };
const hexRgb = (hex) => { const v = parseInt(String(hex || '#888888').replace('#', ''), 16) || 0; return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255]; };
const normM = (v) => { const s = String(v || '').trim().toLowerCase(); return s === 'full' ? 'ultra' : s === 'reduced' ? 'subtle' : (MOTIONS.has(s) ? s : 'ultra'); };
const normP = (v) => { const s = String(v || '').trim().toLowerCase(); return PRESETS.has(s) ? s : 'terracotta'; };
const normPol = (v) => (String(v || '').trim().toLowerCase() === 'dark' ? 'dark' : 'light');
const hash1 = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const surfYJs = (x, t, rE, w) => (-34 + 94 * rE) + (Math.sin(x * 0.0054 + t * 0.64) * 16.5 + Math.sin(x * 0.0102 - t * 0.46 + 1.8) * 10.5 + Math.cos(x * 0.0168 + t * 0.9 + 3.2) * 5.5) * (0.76 + 0.24 * Math.sin(clamp(x / Math.max(w, 1), 0, 1) * Math.PI)) * rE;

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
function initGl(cv) {
  if (!cv || typeof cv.getContext !== 'function') return null;
  let gl = null;
  try { gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'low-power' }); } catch { return null; }
  if (!gl) return null;
  const mk = (tp, s) => { const sh = gl.createShader(tp); if (!sh) return null; gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; } return sh; };
  const vs = mk(gl.VERTEX_SHADER, VS), fs = mk(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) { if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); return null; }
  const prog = gl.createProgram();
  if (!prog) { gl.deleteShader(vs); gl.deleteShader(fs); return null; }
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl.deleteProgram(prog); return null; }
  gl.disable(gl.BLEND);
  const u = (n) => gl.getUniformLocation(prog, n);
  return { gl, prog, vao: gl.createVertexArray?.() || null, lost: false, uRes: u('uRes'), uDpr: u('uDpr'), uTime: u('uTime'), uRise: u('uRise'), uAlpha: u('uAlpha'), uCol: u('uCol') };
}

function create(ctx = {}) {
  const doc = ctx.doc || root.document, rHost = ctx.root || root;
  const raf = (fn) => (typeof rHost.requestAnimationFrame === 'function' ? rHost.requestAnimationFrame(fn) : 0);
  const caf = (id) => { if (id && typeof rHost.cancelAnimationFrame === 'function') rHost.cancelAnimationFrame(id); };
  const setT = (fn, ms) => (typeof rHost.setTimeout === 'function' ? rHost.setTimeout(fn, ms) : 0);
  const clrT = (id) => { if (id && typeof rHost.clearTimeout === 'function') rHost.clearTimeout(id); };

  let dead = false, cvEl = null, hostEl = null, dotCv = null, dotCtx = null, dotBase = null, dotKey = '', dotTile = null, dotPat = null, tileKey = '';
  let flCv = null, flGl = null, fl2d = null, flEng = 'none', ro = null, rzTmr = 0, pendSz = null;
  let hostW = 0, hostH = 0, dpr = 1, motionLevel = 'ultra', preset = 'terracotta', polarity = 'light';
  let running = false, vtPaused = false, localBlur = false, browserHole = false, active = false;
  let dotDirty = null, fluidPainted = false, pointer = null;
  let flRise = 0, flTime = 1.6, flRaf = 0, flLast = 0;
  let dotRaf = 0, dotLast = 0, dotSleeping = true, ptrIn = false, ptrTx = -9999, ptrTy = -9999, ptrMx = -9999, ptrMy = -9999, dotE = 0, lastMv = 0;
  let navEl = null, magActive = false, magRaf = 0, magTmr = 0, magY = 0, magX = 0, magItems = [], magYs = [], magCx = 0;
  const cleanups = [];
  const listen = (t, ev, fn, o) => { if (t?.addEventListener) { t.addEventListener(ev, fn, o); cleanups.push(() => { try { t.removeEventListener(ev, fn, o); } catch {} }); } };
  const fSpec = () => (FLUID_PALETTE[polarity] || FLUID_PALETTE.light)[preset] || FLUID_PALETTE.light.terracotta;
  const dSpec = () => DOT_PALETTE[polarity] || DOT_PALETTE.light;
  const mOk = () => {
    if (motionLevel !== 'ultra' && motionLevel !== 'standard') return false;
    const h = de(doc), pm = ga(h, 'data-ag-cs-perf-mode'), cm = ga(h, 'data-ag-cs-motion'), bm = ga(h, 'data-ag-borealis-motion');
    return pm !== 'performance' && cm !== 'off' && bm !== 'off' && bm !== 'reduced';
  };
  const blurred = () => localBlur || ga(de(doc), 'data-ag-cs-win-blur') === '1';
  const stopDot = () => { if (dotRaf) { caf(dotRaf); dotRaf = 0; } dotSleeping = true; dotLast = 0; };
  const stopFl = () => { if (flRaf) { caf(flRaf); flRaf = 0; } flLast = 0; };
  const dotGeo = () => ({ cx: hostW * 0.5, cy: hostH * 0.48, rx: Math.max(hostW * 0.56, 1), ry: Math.max(hostH * 0.56, 1), ox: ((hostW % DOT_GAP) * 0.5) + DOT_GAP * 0.5, oy: ((hostH % DOT_GAP) * 0.5) + DOT_GAP * 0.5 });

  function clearFl() {
    if (!fluidPainted) return;
    fluidPainted = false;
    if (flEng === 'webgl2' && flGl && !flGl.lost) { try { const { gl } = flGl; gl.viewport(0, 0, flCv.width, flCv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); } catch {} }
    else if (fl2d && flCv) { try { fl2d.clearRect(0, 0, flCv.width, flCv.height); } catch {} }
  }

  function drawDotField() {
    const sp = dSpec(), [r, g, b] = sp.rgb, { cx, cy, rx, ry, ox, oy } = dotGeo();
    dotCtx.clearRect(0, 0, dotCv.width, dotCv.height);
    if (typeof dotCtx.createPattern === 'function' && typeof dotCtx.createRadialGradient === 'function') {
      const tk = `${dpr}:${polarity}`;
      if (tk !== tileKey || !dotPat) {
        dotTile ??= doc.createElement('canvas');
        const sz = Math.max(2, Math.round(DOT_GAP * dpr));
        if (dotTile.width !== sz) dotTile.width = sz;
        if (dotTile.height !== sz) dotTile.height = sz;
        const tc = dotTile.getContext?.('2d');
        if (tc) {
          tc.clearRect(0, 0, sz, sz);
          tc.save(); tc.setTransform(dpr, 0, 0, dpr, 0, 0);
          tc.fillStyle = `rgb(${r},${g},${b})`;
          tc.globalAlpha = dotAlpha(sp.base);
          tc.beginPath(); tc.arc(DOT_GAP * 0.5, DOT_GAP * 0.5, DOT_RAD, 0, TAU); tc.fill();
          tc.restore();
          dotPat = dotCtx.createPattern(dotTile, 'repeat');
          tileKey = tk;
        }
      }
      if (dotPat) {
        dotCtx.save();
        dotCtx.setTransform(1, 0, 0, 1, Math.round((ox - DOT_GAP * 0.5) * dpr), Math.round((oy - DOT_GAP * 0.5) * dpr));
        dotCtx.fillStyle = dotPat;
        dotCtx.fillRect(-Math.ceil(DOT_GAP * dpr), -Math.ceil(DOT_GAP * dpr), dotCv.width + Math.ceil(DOT_GAP * 2 * dpr), dotCv.height + Math.ceil(DOT_GAP * 2 * dpr));
        dotCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
        dotCtx.globalCompositeOperation = 'destination-in';
        const rad = Math.max(rx, ry, 1), grd = dotCtx.createRadialGradient(cx, cy, rad * 0.28, cx, cy, rad * 1.05);
        grd.addColorStop(0, 'rgba(0,0,0,1)');
        grd.addColorStop(1, 'rgba(0,0,0,0.14)');
        dotCtx.fillStyle = grd;
        dotCtx.fillRect(0, 0, hostW, hostH);
        dotCtx.restore();
        return;
      }
    }
    dotCtx.save();
    dotCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dotCtx.fillStyle = `rgb(${r},${g},${b})`;
    for (let y = oy; y < hostH - 6; y += DOT_GAP) {
      const dy = (y - cy) / ry;
      for (let x = ox; x < hostW - 6; x += DOT_GAP) {
        const a = sp.base * (0.14 + 0.86 * (1 - ss(0.28, 1.05, Math.hypot((x - cx) / rx, dy))));
        if (a <= 0.004) continue;
        dotCtx.globalAlpha = dotAlpha(a);
        dotCtx.beginPath(); dotCtx.arc(x, y, DOT_RAD, 0, TAU); dotCtx.fill();
      }
    }
    dotCtx.restore();
  }

  function paintDots(glow) {
    if (!dotCv || !dotCtx || hostW <= 0 || hostH <= 0) return;
    const key = `${hostW}x${hostH}@${dpr}:${polarity}`;
    if (key !== dotKey) {
      drawDotField();
      dotKey = key;
      dotDirty = null;
    } else if (dotDirty) {
      const [x, y, w, h] = dotDirty;
      dotCtx.clearRect(x, y, w, h);
      dotCtx.drawImage(dotBase, x, y, w, h, x, y, w, h);
    }
    // Idle resizes only paint the visible canvas. Cache a clean, pixel-aligned
    // copy once per pointer run so the moving glow only restores its own patch.
    if (!glow || dotE <= 0.004) { dotDirty = null; return; }
    if (!dotDirty) {
      dotBase ??= doc.createElement('canvas');
      resizeBuffer(dotBase, hostW, hostH);
      const base = dotBase.getContext('2d');
      if (!base) return;
      base.clearRect(0, 0, dotBase.width, dotBase.height);
      base.drawImage(dotCv, 0, 0);
    }
    const sp = dSpec(), [r, g, b] = sp.rgb, lim = DOT_INFL + 6, { cx, cy, rx, ry, ox, oy } = dotGeo();
    const radius = Math.ceil(lim * dpr) + 2;
    dotDirty = [Math.floor(ptrMx * dpr) - radius, Math.floor(ptrMy * dpr) - radius, radius * 2, radius * 2];
    dotCtx.save(); dotCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dotCtx.beginPath(); dotCtx.arc(ptrMx, ptrMy, lim, 0, TAU); dotCtx.clip();
    dotCtx.clearRect(ptrMx - lim - 2, ptrMy - lim - 2, (lim + 2) * 2, (lim + 2) * 2);
    dotCtx.fillStyle = `rgb(${r},${g},${b})`;
    const minX = Math.max(ox, ox + Math.floor((ptrMx - lim - ox) / DOT_GAP) * DOT_GAP), maxX = Math.min(hostW - 6, ptrMx + lim);
    const minY = Math.max(oy, oy + Math.floor((ptrMy - lim - oy) / DOT_GAP) * DOT_GAP), maxY = Math.min(hostH - 6, ptrMy + lim);
    for (let y = minY; y <= maxY; y += DOT_GAP) {
      const dvy = (y - cy) / ry;
      for (let x = minX; x <= maxX; x += DOT_GAP) {
        const dx = x - ptrMx, dy = y - ptrMy, dist = Math.hypot(dx, dy);
        if (dist > lim) continue;
        const baseA = sp.base * (0.14 + 0.86 * (1 - ss(0.28, 1.05, Math.hypot((x - cx) / rx, dvy))));
        const w = (1 - ss(0, DOT_INFL, dist)) * dotE, a = Math.min(sp.max, baseA + (sp.max - baseA) * w), inv = dist > 0.5 ? (w * (1 - w) * 5.2) / dist : 0;
        dotCtx.globalAlpha = dotAlpha(a);
        dotCtx.beginPath(); dotCtx.arc(x + dx * inv, y + dy * inv, DOT_RAD + 0.35 * w, 0, TAU); dotCtx.fill();
      }
    }
    dotCtx.restore();
  }

  function stepDots(ts) {
    dotRaf = 0;
    if (dead || !active || !hostEl || hostW <= 0 || hostH <= 0) { dotSleeping = true; return; }
    const now = typeof ts === 'number' ? ts : nowMs(), dt = dotLast ? clamp((now - dotLast) / 1000, 0.004, 0.05) : 0.016;
    dotLast = now;
    if (pointer) {
      const rect = cvEl?.getBoundingClientRect?.();
      if (rect?.width > 0) { ptrTx = pointer.x - rect.left; ptrTy = pointer.y - rect.top; }
      else ptrIn = false;
      pointer = null;
    }
    const idle = now - lastMv, want = ptrIn && idle < DOT_FADE_MS, kp = 1 - Math.exp(-dt * 14), ke = 1 - Math.exp(-dt * (want ? 10 : 8.5));
    if (ptrMx < -1000) { ptrMx = ptrTx; ptrMy = ptrTy; } else { ptrMx += (ptrTx - ptrMx) * kp; ptrMy += (ptrTy - ptrMy) * kp; }
    dotE += ((want ? 1 : 0) - dotE) * ke;
    if (!want && idle >= DOT_SLEEP_MS && dotE < 0.006) { dotE = 0; paintDots(false); dotSleeping = true; dotLast = 0; return; }
    paintDots(true); dotSleeping = false; dotRaf = raf(stepDots);
  }
  const wakeDots = () => { if (dead || !active || hostW <= 0 || hostH <= 0) return; dotSleeping = false; if (!dotRaf) { dotLast = 0; dotRaf = raf(stepDots); } };

  function paintFl2d(rE) {
    if (!fl2d || !flCv || hostW <= 0) return;
    const h = FLUID_H, sp = fSpec(), [r0, g0, b0] = hexRgb(sp.hex);
    fl2d.setTransform(dpr, 0, 0, dpr, 0, 0); fl2d.clearRect(0, 0, hostW, h);
    if (rE <= 0.001) return;
    fl2d.fillStyle = `rgba(${Math.round(r0 * 255)},${Math.round(g0 * 255)},${Math.round(b0 * 255)},${(sp.alpha * clamp(rE * 1.25, 0, 1)).toFixed(4)})`;
    fl2d.beginPath(); fl2d.moveTo(0, h);
    const step = Math.max(12, Math.round(hostW / 48));
    for (let x = 0; x <= hostW + step; x += step) { const cx = Math.min(x, hostW); fl2d.lineTo(cx, h - surfYJs(cx, flTime, rE, hostW)); }
    fl2d.lineTo(hostW, h); fl2d.closePath(); fl2d.fill();
    for (let i = 0; i < 5; i += 1) {
      const [spd, ph, anc, r0d] = DROPS[i], cy = flTime * spd + ph, u = cy - Math.floor(cy), id = Math.floor(cy) + i * 19.3;
      const bx = clamp(anc * hostW + (hash1(id) - 0.5) * 0.08 * hostW + Math.sin(u * TAU * 1.2 + id * 2.7) * 13, 26, Math.max(hostW - 26, 26));
      const sb = surfYJs(bx, flTime, rE, hostW), by = sb - 10 + (124 + hash1(id + 7.1) * 14 - (sb - 10)) * Math.pow(ss(0, 0.92, u), 0.92);
      const rad = r0d * ss(0, 0.12, u) * ss(1, 0.78, u) * rE;
      if (rad <= 0.4) continue;
      const dy = h - by, sy = h - sb;
      if (by > sb - 4 && by < sb + 26) {
        const nw = rad * 0.56 * (1 - clamp((by - sb) / 26, 0, 1));
        fl2d.beginPath(); fl2d.moveTo(bx - nw * 1.5, sy + 4); fl2d.quadraticCurveTo(bx - nw * 0.35, (sy + dy) * 0.5, bx - rad * 0.6, dy);
        fl2d.lineTo(bx + rad * 0.6, dy); fl2d.quadraticCurveTo(bx + nw * 0.35, (sy + dy) * 0.5, bx + nw * 1.5, sy + 4); fl2d.closePath(); fl2d.fill();
      }
      fl2d.beginPath(); fl2d.ellipse(bx, dy, rad, rad * (1 + 0.22 * Math.sin(clamp(u / 0.34, 0, 1) * Math.PI)), 0, 0, TAU); fl2d.fill();
    }
  }

  // Most conversations open idle. Compile only for a drawable, rising wave.
  function prepareFluid() {
    if (!flCv || flEng !== 'none') return;
    flGl = initGl(flCv);
    if (flGl) {
      flEng = 'webgl2';
      flCv.addEventListener?.('webglcontextlost', onFluidLost);
      flCv.addEventListener?.('webglcontextrestored', onFluidRestored);
    } else {
      fl2d = flCv.getContext?.('2d') || null;
      flEng = fl2d ? 'canvas2d' : 'unavailable';
    }
  }

  function onFluidLost(event) {
    if (dead || event.target !== flCv) return;
    event.preventDefault();
    stopFl();
    fluidPainted = false;
    flGl = null;
    flEng = 'lost';
  }

  function onFluidRestored(event) {
    if (dead || event.target !== flCv) return;
    flEng = 'none';
    ensureFl();
  }

  function paintFl() {
    const rE = ss(0, 1, clamp(flRise, 0, 1));
    if (rE <= 0.001) { clearFl(); return; }
    fluidPainted = true;
    if (flEng === 'webgl2' && flGl && !flGl.lost) {
      const { gl, prog, vao, uRes, uDpr, uTime, uRise, uAlpha, uCol } = flGl, sp = fSpec(), rgb = hexRgb(sp.hex);
      try {
        gl.viewport(0, 0, flCv.width, flCv.height); gl.useProgram(prog);
        if (vao) gl.bindVertexArray(vao);
        gl.uniform2f(uRes, flCv.width / dpr, flCv.height / dpr); gl.uniform1f(uDpr, dpr);
        gl.uniform1f(uTime, flTime); gl.uniform1f(uRise, flRise); gl.uniform1f(uAlpha, sp.alpha); gl.uniform3f(uCol, rgb[0], rgb[1], rgb[2]);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      } catch { flGl.lost = true; }
      return;
    }
    if (flEng === 'canvas2d') paintFl2d(rE);
  }

  function stepFl(ts) {
    flRaf = 0;
    if (dead || !active || !hostEl || hostW <= 0 || hostH <= 0) return;
    const now = typeof ts === 'number' ? ts : nowMs(), dt = flLast ? clamp((now - flLast) / 1000, 0.004, 0.05) : 0.016;
    flLast = now; flTime += dt;
    flRise = running ? Math.min(1, flRise + dt / RISE_SEC) : Math.max(0, flRise - dt / EBB_SEC);
    paintFl();
    if (!running && flRise <= 0.001) { flRise = 0; clearFl(); flLast = 0; return; }
    flRaf = raf(stepFl);
  }

  function ensureFl() {
    if (dead || !active || !hostEl || hostW <= 0 || hostH <= 0) { stopFl(); if (!active) { flRise = 0; clearFl(); } return; }
    if (running || flRise > 0.001) {
      prepareFluid();
      if (!flRaf && (flGl || fl2d)) { flLast = 0; flRaf = raf(stepFl); }
    }
    else { stopFl(); clearFl(); }
  }

  // Setting even an unchanged canvas dimension discards the backing store.
  function resizeBuffer(canvas, w, h) {
    const width = Math.max(1, Math.round(w * dpr)), height = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
  }

  function sizeCv(box) {
    if (!cvEl || !hostEl) return;
    const r = box || cvEl.getBoundingClientRect?.();
    const w = Math.max(0, Math.round(r?.inlineSize ?? r?.width ?? cvEl.clientWidth ?? 0));
    const h = Math.max(0, Math.round(r?.blockSize ?? r?.height ?? cvEl.clientHeight ?? 0));
    const nd = Math.min(Number(rHost.devicePixelRatio) || 1, 1.5);
    const chg = w !== hostW || h !== hostH || nd !== dpr;
    hostW = w; hostH = h; dpr = nd;
    if (!chg || w <= 0 || h <= 0) return false;
    if (dotCv) { resizeBuffer(dotCv, w, h); dotKey = ''; }
    if (flCv) resizeBuffer(flCv, w, FLUID_H);
    if (active) {
      paintDots(!dotSleeping && dotE > 0.004);
      if (flRise > 0.001) paintFl();
      if (!flRaf) ensureFl();
    }
    return true;
  }

  const onCvMove = (ev) => {
    if (dead || !active || !cvEl) return;
    pointer = { x: ev.clientX, y: ev.clientY };
    ptrIn = true; lastMv = nowMs(); wakeDots();
  };
  const onCvLeave = () => { ptrIn = false; if (!dead && active && dotE > 0.004) wakeDots(); };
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
    magRaf = 0; if (dead || !active || !navEl) return;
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
  const onNavEv = (ev, recache) => { if (dead || !active || !navEl) return; clrT(magTmr); magTmr = 0; if (recache || !magItems.length) cacheNav(); magY = ev.clientY; magX = ev.clientX; if (!magRaf) magRaf = raf(applyNav); };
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

  function park() {
    stopDot(); stopFl();
    clrT(rzTmr); rzTmr = 0; pendSz = null;
    if (ro) { try { ro.disconnect(); } catch {} ro = null; }
    if (cvEl) { try { cvEl.removeEventListener('pointermove', onCvMove); cvEl.removeEventListener('pointerleave', onCvLeave); } catch {} cvEl = null; }
    if (hostEl) { if (hostEl.style) hostEl.style.display = 'none'; try { hostEl.remove(); } catch {} }
    active = ptrIn = false; pointer = null; dotE = lastMv = 0; ptrMx = ptrMy = -9999;
  }

  function unmount() {
    park();
    flCv?.removeEventListener?.('webglcontextlost', onFluidLost);
    flCv?.removeEventListener?.('webglcontextrestored', onFluidRestored);
    if (flGl) { try { const { gl, prog, vao } = flGl; if (vao) gl.deleteVertexArray?.(vao); if (prog) gl.deleteProgram(prog); gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {} flGl = null; }
    fl2d = null; flEng = 'none'; dotCtx = null; dotBase = null; dotTile = null; dotPat = null; dotKey = ''; tileKey = '';
    hostEl = null; dotCv = null; flCv = null; hostW = 0; hostH = 0; flRise = 0;
    dotDirty = null; fluidPainted = false;
  }

  function bindCv(cv) {
    cvEl = cv;
    try { cv.addEventListener('pointermove', onCvMove, { passive: true }); cv.addEventListener('pointerleave', onCvLeave, { passive: true }); } catch {}
    if (typeof rHost.ResizeObserver === 'function') {
      ro = new rHost.ResizeObserver(([entry]) => {
        if (dead || entry?.target !== cvEl) return;
        const sz = entry.borderBoxSize?.[0];
        if (!hostW || !hostH || typeof rHost.setTimeout !== 'function') { sizeCv(sz); return; }
        pendSz = sz; clrT(rzTmr);
        rzTmr = setT(() => { rzTmr = 0; if (!dead && pendSz) { const b = pendSz; pendSz = null; sizeCv(b); } }, 120);
      });
      try { ro.observe(cv, { box: 'border-box' }); } catch { ro.disconnect(); ro = null; }
    }
    if (!ro) sizeCv();
  }

  function ensureHost() {
    const cv = qs(doc, '[data-testid="conversation-view"]');
    if (!cv || cv.isConnected === false) { if (hostEl) park(); return false; }
    if (cvEl === cv && hostEl && hostEl.isConnected !== false) { if (hostEl.parentNode !== cv || cv.firstChild !== hostEl) { try { cv.insertBefore(hostEl, cv.firstChild); } catch {} } return true; }
    if (hostEl) {
      park();
      cv.insertBefore(hostEl, cv.firstChild);
      bindCv(cv);
      return true;
    }
    hostEl = doc.createElement('div'); hostEl.className = 'ag-br-ambient-host';
    sa(hostEl, 'data-testid', 'borealis-ambient-stage'); sa(hostEl, 'data-ag-prism-theme-pack-owned', '1'); sa(hostEl, 'aria-hidden', 'true');
    if (hostEl.style) Object.assign(hostEl.style, { position: 'absolute', inset: '0', pointerEvents: 'none', overflow: 'hidden', zIndex: '0' });
    dotCv = doc.createElement('canvas'); dotCv.className = 'ag-br-ambient-dots'; sa(dotCv, 'data-testid', 'borealis-ambient-dots');
    if (dotCv.style) Object.assign(dotCv.style, { position: 'absolute', inset: '0', width: '100%', height: '100%', display: 'block', pointerEvents: 'none', zIndex: '1' });
    dotCtx = dotCv.getContext?.('2d') || null;
    flCv = doc.createElement('canvas'); flCv.className = 'ag-br-ambient-fluid'; sa(flCv, 'data-testid', 'borealis-ambient-fluid');
    if (flCv.style) Object.assign(flCv.style, { position: 'absolute', left: '0', right: '0', bottom: '0', width: '100%', height: `${FLUID_H}px`, display: 'block', pointerEvents: 'none', zIndex: '2' });
    hostEl.appendChild(dotCv); hostEl.appendChild(flCv); cv.insertBefore(hostEl, cv.firstChild);
    bindCv(cv);
    return true;
  }

  function applyVis() {
    browserHole = hasHole(doc, cvEl);
    const ok = mOk(), was = active;
    active = Boolean(hostEl && hostEl.isConnected !== false && ok && !browserHole && !vtPaused && !doc?.hidden && !blurred());
    if (hostEl) {
      sa(hostEl, 'data-preset', preset); sa(hostEl, 'data-polarity', polarity);
      sa(hostEl, 'data-running', running ? 'true' : 'false'); sa(hostEl, 'data-active', ok && !browserHole ? 'true' : 'false');
      if (hostEl.style) hostEl.style.display = ok && !browserHole ? '' : 'none';
    }
    if (!active) { stopDot(); stopFl(); if (!ok || browserHole) { flRise = 0; clearFl(); clearNav(true); } return; }
    const painted = (!ro || dpr !== Math.min(Number(rHost.devicePixelRatio) || 1, 1.5)) && sizeCv();
    const wantKey = `${hostW}x${hostH}@${dpr}:${polarity}`;
    if (!was && !painted && dotKey !== wantKey) paintDots(false);
    ensureFl();
  }

  function sync(cfg) {
    if (dead) return;
    const pPol = polarity, pPre = preset;
    motionLevel = cfg?.performanceMode === 'performance' ? 'off' : (cfg?.motionLevel ? normM(cfg.motionLevel) : (ctx.getMotionLevel?.() ? normM(ctx.getMotionLevel()) : readDomMotion(doc)));
    preset = (cfg?.preset || cfg?.borealisHomePreset) ? normP(cfg.preset || cfg.borealisHomePreset) : (ctx.getPreset?.() ? normP(ctx.getPreset()) : normP(ga(de(doc), 'data-ag-borealis-preset')));
    polarity = cfg?.polarity ? normPol(cfg.polarity) : (ctx.getPolarity?.() ? normPol(ctx.getPolarity()) : readDomPol(doc));
    ensureHost(); bindNav();
    if (pPol !== polarity) dotKey = '';
    applyVis();
    if (active && (pPol !== polarity || pPre !== preset)) { paintDots(!dotSleeping && dotE > 0.004); if (flRise > 0.001) paintFl(); }
  }

  function setRunning(flag) {
    if (dead) return;
    const nx = Boolean(flag);
    if (nx === running && hostEl) { if (nx && active && !flRaf) ensureFl(); return; }
    running = nx;
    if (hostEl) sa(hostEl, 'data-running', running ? 'true' : 'false');
    if (!hostEl) ensureHost();
    applyVis();
  }

  function getState() {
    const sp = fSpec();
    return {
      mounted: Boolean(hostEl && hostEl.isConnected !== false), active, motionLevel, preset, polarity, running,
      fluidRise: Number(flRise.toFixed(3)), fluidActive: Boolean(flRaf), fluidEngine: flEng, fluidColor: sp.hex, fluidAlpha: sp.alpha,
      dotSleeping, dotActive: Boolean(dotRaf), magBound: Boolean(navEl && navEl.isConnected !== false), magActive,
      browserHole, vtPaused, docHidden: Boolean(doc?.hidden), winBlurred: blurred(), width: hostW, height: hostH,
    };
  }

  function destroy() {
    if (dead) return;
    dead = true; unbindNav(); unmount();
    for (let i = cleanups.length - 1; i >= 0; i -= 1) cleanups[i]();
    cleanups.length = 0;
  }

  listen(rHost, 'ag-br:vt-pause', () => { if (!dead) { vtPaused = true; applyVis(); } }, false);
  listen(rHost, 'ag-br:vt-resume', () => { if (!dead) { vtPaused = false; sync(); } }, false);
  listen(rHost, 'ag-br:motion-change', (ev) => { if (!dead) sync(ev?.detail?.motionLevel ? { motionLevel: ev.detail.motionLevel } : undefined); }, false);
  listen(doc, 'visibilitychange', () => { if (!dead) { if (!doc?.hidden) localBlur = false; applyVis(); } }, false);
  listen(rHost, 'blur', () => { if (!dead) { localBlur = true; applyVis(); } }, false);
  listen(rHost, 'focus', () => { if (!dead) { localBlur = false; sync(); } }, false);
  sync();
  return { sync, setRunning, destroy, getState };
}

mods.ambientStage = { create, FLUID_PALETTE, DOT_PALETTE };
})(typeof window !== 'undefined' ? window : globalThis);
