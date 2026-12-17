(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const STORE_KEY = 'ag-br-ceramic-audio';
const AUDIO_ATTR = 'data-ag-br-audio';
const TOY_HZ = [1760, 1976, 2217, 2637, 2960, 3322];

function createCeramicAudioController(hooks = {}) {
  const doc = root.document;
  const isSuspHook = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
  const isRedHook = typeof hooks.isReducedMotion === 'function' ? hooks.isReducedMotion : () => false;
  let dead = false;
  let enabled = false;
  let ctx = null;
  let hpFilter = null;
  let toyIdx = 0;
  const lastAt = Object.create(null);

  const readStored = () => {
    try {
      return root.localStorage?.getItem?.(STORE_KEY) === 'on';
    } catch {
      return false;
    }
  };
  const writeStored = (on) => {
    try {
      root.localStorage?.setItem?.(STORE_KEY, on ? 'on' : 'off');
    } catch {}
  };
  const syncAttr = () => {
    const h = doc?.documentElement;
    if (!h || dead) return;
    const v = enabled ? 'on' : 'off';
    if (h.getAttribute?.(AUDIO_ATTR) !== v) {
      try { h.setAttribute(AUDIO_ATTR, v); } catch {}
    }
  };
  const isSilenced = () => {
    if (dead || !enabled || isSuspHook() || isRedHook() || doc?.hidden) return true;
    const h = doc?.documentElement;
    if (!h) return true;
    const bm = h.getAttribute?.('data-ag-borealis-motion');
    const cm = h.getAttribute?.('data-ag-cs-motion');
    const pm = h.getAttribute?.('data-ag-cs-perf-mode');
    if (bm === 'off' || bm === 'reduced' || cm === 'off' || pm === 'performance') return true;
    if (h.getAttribute?.('data-ag-cs-win-blur') === '1') return true;
    return false;
  };
  const ensureCtx = () => {
    if (dead || ctx) return ctx;
    const AC = root.AudioContext || root.webkitAudioContext;
    if (typeof AC !== 'function') return null;
    try {
      const c = new AC();
      const hp = c.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 240;
      hp.Q.value = 0.72;
      hp.connect(c.destination);
      ctx = c;
      hpFilter = hp;
      return ctx;
    } catch {
      return null;
    }
  };
  const strike = (c, f0, f1, durSec, peakGain, wave = 'sine', delaySec = 0) => {
    if (!c || !hpFilter) return;
    const t0 = c.currentTime + delaySec;
    const osc = c.createOscillator();
    const g = c.createGain();
    const jitter = 1 + (Math.random() * 2 - 1) * 0.03;
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.min(3600, Math.max(1400, f0 * jitter)), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.min(3600, Math.max(1300, f1 * jitter)), t0 + durSec);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.min(0.38, Math.max(0.10, peakGain)), t0 + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
    osc.connect(g);
    g.connect(hpFilter);
    osc.start(t0);
    osc.stop(t0 + durSec + 0.002);
  };
  const play = (kind = 'tap', opts = null) => {
    if (isSilenced()) return false;
    const now = Date.now();
    const prev = lastAt[kind] || 0;
    if (now - prev < 20) return false;
    lastAt[kind] = now;
    let pitchMul = 1;
    if (opts && typeof opts === 'object') {
      const p = Number(opts.pitch);
      if (Number.isFinite(p) && p > 0) pitchMul = Math.min(1.45, Math.max(0.75, p));
    }
    const c = ensureCtx();
    if (!c) return false;
    if (c.state === 'suspended' && typeof c.resume === 'function') {
      try { c.resume().catch(() => {}); } catch {}
    }
    try {
      if (kind === 'toggle_on') {
        strike(c, 1720, 2860, 0.016, 0.22, 'sine', 0);
        strike(c, 2680, 3240, 0.012, 0.12, 'triangle', 0.008);
      } else if (kind === 'toggle_off') {
        strike(c, 2320, 1540, 0.014, 0.16, 'triangle', 0);
      } else if (kind === 'complete') {
        strike(c, 1980, 2640, 0.015, 0.22, 'sine', 0);
        strike(c, 2970, 3360, 0.016, 0.18, 'sine', 0.028);
      } else if (kind === 'toy') {
        const base = TOY_HZ[toyIdx % TOY_HZ.length] * pitchMul;
        toyIdx += 1;
        strike(c, base, base * 0.86, 0.017, 0.26, 'sine', 0);
        strike(c, Math.min(3500, base * 1.25), base, 0.010, 0.11, 'triangle', 0);
      } else {
        strike(c, 2260 * pitchMul, 1520 * pitchMul, 0.012, 0.17, 'triangle', 0);
      }
      return true;
    } catch {
      return false;
    }
  };
  const setEnabled = (next) => {
    if (dead) return false;
    const on = Boolean(next);
    enabled = on;
    writeStored(on);
    syncAttr();
    if (!on && ctx && typeof ctx.suspend === 'function') {
      try { ctx.suspend().catch(() => {}); } catch {}
    }
    return enabled;
  };
  const isEnabled = () => !dead && enabled;

  enabled = readStored();
  syncAttr();
  const api = { isEnabled, setEnabled, play };
  root.__agBrAudio = api;

  return {
    sync() {
      if (dead) return;
      enabled = readStored();
      syncAttr();
    },
    isEnabled,
    setEnabled,
    play,
    getDebugState: () => ({ dead, enabled, hasAudioCtx: Boolean(ctx), ctxState: ctx?.state || 'none' }),
    destroy() {
      if (dead) return;
      dead = true;
      if (ctx) {
        try { ctx.close?.().catch?.(() => {}); } catch {}
      }
      ctx = null;
      hpFilter = null;
      try { doc?.documentElement?.removeAttribute?.(AUDIO_ATTR); } catch {}
      if (root.__agBrAudio === api) {
        try { delete root.__agBrAudio; } catch { root.__agBrAudio = null; }
      }
    },
  };
}

mods.createCeramicAudioController = createCeramicAudioController;
})(typeof window !== 'undefined' ? window : globalThis);
