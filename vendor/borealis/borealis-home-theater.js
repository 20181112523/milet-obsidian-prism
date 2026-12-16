(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const DEFAULT_SUBTITLE = '把想法丢给我，一起造出来';
  const CLOCK_SHAPE_KEY = 'borealis:v4:home-clock-shape';
  const CLOCK_MODE_KEY = 'borealis:v4:home-clock-mode';
  const SKIN_STORAGE_KEY = 'borealis:v4:skin';
  const USAGE_CACHE_KEY = 'ag_br_last_real_usage_v1';
  const ORB_RETRY_MS = [160, 420, 950];
  const VELVET_FALLBACK_B64 = {
    pile: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaGj4DwAFhAKAjM1mJgAAAABJRU5ErkJggg==',
    normal: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaPj/HwAGggL/s75RMwAAAABJRU5ErkJggg==',
  };
  const PROP_HINTS = {
    prism_star: '缎面陶瓷四芒星 · 轻弹失重自转 · 按住 360° 悬浮翻滚把玩',
    brace_sculpture: '陶瓷花括号 · 轻弹失重自转 · 按住 360° 悬浮翻滚把玩',
    torus_pair: '双色陶瓷双环 · 轻掠极光球安全圈可激起张力丝带',
    glass_keycap: '陶瓷指令键帽 · 轻点让极光球转眸致意',
  };
  const SKIN_SW = {
    classic: 'linear-gradient(135deg,#456bd1 0%,#bba9f6 54%,#a0edf2 100%)',
    aurora: 'linear-gradient(135deg,#6254df 0%,#ca89ff 54%,#a8b4ff 100%)',
    mint_sky: 'linear-gradient(135deg,#15aab7 0%,#94dce5 54%,#fff9e9 100%)',
    amber_gold: '#f7e86d',
  };
  const LIGHT_WHIP_RGB = {
    classic: [0.32, 0.59, 1.0],
    aurora: [0.56, 0.45, 1.0],
    mint_sky: [0.15, 0.82, 0.71],
    amber_gold: [1.0, 0.66, 0.21],
  };

  function resolveWhipTintRgb(polarity, skinId) {
    if (polarity === 'dark') return [1, 1, 1];
    const table = mods.homeHelpers?.SKIN_LIGHT_WHIP_RGB || LIGHT_WHIP_RGB;
    return table[skinId] || table.classic || [0.32, 0.59, 1.0];
  }

  function readStorage(key) {
    try { return root.localStorage?.getItem?.(key) || null; } catch { return null; }
  }

  function writeStorage(key, val) {
    try { root.localStorage?.setItem?.(key, String(val)); } catch {}
  }

  function readClockPrefs(shapes) {
    const list = Array.isArray(shapes) && shapes.length ? shapes : ['Cookie7Sided', 'Clover4Leaf', 'Square'];
    const rawShape = readStorage(CLOCK_SHAPE_KEY);
    const norm = mods.homeHelpers?.normalizeClockShape ? mods.homeHelpers.normalizeClockShape(rawShape) : rawShape;
    const savedIdx = rawShape ? list.indexOf(norm) : -1;
    const analog = readStorage(CLOCK_MODE_KEY) === 'analog';
    return { shapeIdx: savedIdx >= 0 ? savedIdx : null, analog };
  }

  function writeClockShape(shape) {
    if (shape) writeStorage(CLOCK_SHAPE_KEY, shape);
  }

  function writeClockMode(analog) {
    writeStorage(CLOCK_MODE_KEY, analog ? 'analog' : 'digital');
  }

  function readSavedSkin() {
    const v = readStorage(SKIN_STORAGE_KEY);
    return v && Object.prototype.hasOwnProperty.call(SKIN_SW, v) ? v : null;
  }

  function writeSavedSkin(skinId) {
    if (skinId) writeStorage(SKIN_STORAGE_KEY, skinId);
  }

  function readCachedUsage() {
    try {
      const raw = readStorage(USAGE_CACHE_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw);
      const s = Number(d?.sessions);
      const t = Number(d?.totalTokens);
      const ts = Number(d?.ts);
      if (!Number.isFinite(s) || s <= 0 || !Number.isFinite(t) || t <= 0 || !Number.isFinite(ts) || ts <= 0) return null;
      return { sessions: Math.round(s), totalTokens: Math.round(t), ts };
    } catch {
      return null;
    }
  }

  function writeCachedUsage(sessions, totalTokens, prevSig) {
    const s = Math.round(Number(sessions));
    const t = Math.round(Number(totalTokens));
    if (!Number.isFinite(s) || s <= 0 || !Number.isFinite(t) || t <= 0) return prevSig || '';
    const sig = `${s}:${t}`;
    if (prevSig === sig) return sig;
    writeStorage(USAGE_CACHE_KEY, JSON.stringify({ sessions: s, totalTokens: t, ts: Date.now() }));
    return sig;
  }

  function attachMagnetic6px(node, opts = {}) {
    if (!node || typeof node.addEventListener !== 'function') return;
    const maxPx = Number(opts.maxPx) > 0 ? Number(opts.maxPx) : 6;
    const isDisabled = typeof opts.isDisabled === 'function' ? opts.isDisabled : () => false;
    const addL = typeof opts.listen === 'function' ? opts.listen : (t, ev, fn, o) => t.addEventListener(ev, fn, o);
    addL(node, 'pointermove', (ev) => {
      if (isDisabled()) return;
      const r = node.getBoundingClientRect?.();
      if (!r || !r.width || !r.height) return;
      const nx = ((ev.clientX - (r.left + r.width * 0.5)) / (r.width * 0.5)) * maxPx;
      const ny = ((ev.clientY - (r.top + r.height * 0.5)) / (r.height * 0.5)) * maxPx;
      node.style?.setProperty?.('--mag-x', `${Math.max(-maxPx, Math.min(maxPx, nx)).toFixed(1)}px`);
      node.style?.setProperty?.('--mag-y', `${Math.max(-maxPx, Math.min(maxPx, ny)).toFixed(1)}px`);
    }, { passive: true });
    addL(node, 'pointerleave', () => {
      node.style?.setProperty?.('--mag-x', '0px');
      node.style?.setProperty?.('--mag-y', '0px');
    }, { passive: true });
  }

  function createVelvetAssetLoader({ isAlive, after, markReq } = {}) {
    let fallbackUrls = [];
    function makeFallbackAssetUrl(rel) {
      const b64 = String(rel).includes('normal') ? VELVET_FALLBACK_B64.normal : VELVET_FALLBACK_B64.pile;
      try {
        if (typeof root.atob === 'function' && typeof root.Blob === 'function' && typeof root.URL?.createObjectURL === 'function') {
          const bin = root.atob(b64);
          const bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
          const url = root.URL.createObjectURL(new root.Blob([bytes], { type: 'image/png' }));
          fallbackUrls.push(url);
          return url;
        }
      } catch {}
      return `data:image/png;base64,${b64}`;
    }

    function loadAssetUrl(rel) {
      const alive = typeof isAlive === 'function' ? isAlive : () => true;
      if (!alive()) return new Promise(() => {});
      markReq?.(rel);
      return new Promise((resolve) => {
        const run = (n) => {
          if (!alive()) return;
          const retry = () => {
            if (!alive()) return;
            if (n < ORB_RETRY_MS.length && typeof after === 'function') {
              after(() => run(n + 1), ORB_RETRY_MS[n]);
              return;
            }
            resolve(makeFallbackAssetUrl(rel));
          };
          const b = root.__agPrismBorealisAssetBridge;
          if (!b?.loadAssetObjectUrl) { retry(); return; }
          Promise.resolve().then(() => b.loadAssetObjectUrl(rel, 'borealis')).then((url) => {
            if (!alive()) return;
            if (url) resolve(url);
            else retry();
          }, retry);
        };
        run(0);
      });
    }

    function revokeFallbacks() {
      for (let i = 0; i < fallbackUrls.length; i += 1) {
        try { root.URL?.revokeObjectURL?.(fallbackUrls[i]); } catch {}
      }
      fallbackUrls = [];
    }

    return { loadAssetUrl, revokeFallbacks };
  }

  /* 4323 8.5s 3-Beat Autonomous Idle Theater (Beat 0 Sculpture Glance / Beat 1 Sunlit Sweep / Beat 2 Ribbon Flourish) */
  function createIdleTheaterController(doc, hooks = {}) {
    let destroyed = false;
    let beatCursor = 0;
    let sculptureCursor = 0;
    let beatCount = 0;
    let lastLabel = null;
    let gazeActive = false;
    let gazeTimer = 0;
    let intervalId = 0;
    const nowMs = () => root.performance?.now?.() ?? Date.now();
    let lastUserMs = nowMs();
    let lastBeatMs = lastUserMs - 4000;

    function clearGazeTimer() {
      if (gazeTimer) {
        root.clearTimeout?.(gazeTimer);
        gazeTimer = 0;
      }
    }

    function yieldActivity() {
      lastUserMs = nowMs();
      if (gazeActive) {
        gazeActive = false;
        clearGazeTimer();
        if (!hooks.isBusy?.()) hooks.orbLookAt?.(null, null);
      }
    }

    function triggerIdleBeat(explicitBeat) {
      if (destroyed || hooks.isReduced?.() || hooks.isSuspended?.() || doc?.hidden) return null;
      const beat = typeof explicitBeat === 'number' ? ((explicitBeat % 3) + 3) % 3 : (beatCursor % 3);
      beatCursor = (beat + 1) % 3;
      lastBeatMs = nowMs();
      beatCount += 1;

      if (beat === 0) {
        const target = hooks.spinSculpture?.(sculptureCursor);
        sculptureCursor = (sculptureCursor + 1) % 4;
        if (target && Number.isFinite(target.screenX) && Number.isFinite(target.screenY)) {
          gazeActive = true;
          hooks.orbLookAt?.(target.screenX, target.screenY);
          hooks.orbHappy?.();
          clearGazeTimer();
          if (typeof root.setTimeout === 'function') {
            gazeTimer = root.setTimeout(() => {
              gazeTimer = 0;
              if (gazeActive) {
                gazeActive = false;
                if (!destroyed && !hooks.isBusy?.()) hooks.orbLookAt?.(null, null);
              }
            }, 1850);
          }
          lastLabel = `sculpture_glance:${target.id || 'prop'}`;
          return lastLabel;
        }
      }

      if (beat === 1) {
        hooks.sweepTitle?.(0.92, 1.15);
        lastLabel = 'sunlit_wing_sweep';
        return lastLabel;
      }

      hooks.orbRibbonFlourish?.();
      lastLabel = 'orb_ribbon_flourish';
      return lastLabel;
    }

    if (typeof root.setInterval === 'function') {
      intervalId = root.setInterval(() => {
        if (destroyed || doc?.hidden || hooks.isSuspended?.() || hooks.isReduced?.() || hooks.isBusy?.()) return;
        const t = nowMs();
        if (t - lastUserMs >= 8500 && t - lastBeatMs >= 8500) triggerIdleBeat();
      }, 900);
    }

    return {
      yieldActivity,
      triggerIdleBeat,
      getStats: () => ({ beatCount, lastLabel }),
      destroy() {
        if (destroyed) return;
        destroyed = true;
        clearGazeTimer();
        if (intervalId) { root.clearInterval?.(intervalId); intervalId = 0; }
      },
    };
  }

  function fillRuler(doc, btn, items, fallbackLabel) {
    if (!btn) return;
    const mk = (tag, cls, text) => {
      const n = doc.createElement(tag);
      if (cls) n.className = cls;
      n.setAttribute('data-ag-prism-theme-pack-owned', '1');
      if (text != null) n.textContent = text;
      return n;
    };
    btn.replaceChildren();
    if (!items.length) btn.appendChild(mk('span', 'ag-br-home-stat-lbl', fallbackLabel));
    else {
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        if (i > 0 && it.sepBefore) btn.appendChild(mk('span', 'ag-br-ruler-sep', '·'));
        const seg = mk('span', 'ag-br-home-stat-seg');
        if (it.dot) seg.appendChild(mk('span', `ag-br-home-stat-dot ${it.dot}`));
        if (it.valFirst) {
          if (it.value) seg.appendChild(mk('strong', 'ag-br-home-stat-val', it.value));
          if (it.label) seg.appendChild(mk('span', 'ag-br-home-stat-lbl', it.label));
        } else {
          if (it.label) seg.appendChild(mk('span', 'ag-br-home-stat-lbl', it.label));
          if (it.value) seg.appendChild(mk('strong', 'ag-br-home-stat-val', it.value));
        }
        btn.appendChild(seg);
      }
    }
    btn.appendChild(mk('span', 'ag-br-ruler-chev', '›'));
  }

  /* 4323 Pixel M3E Living Clock (3 AOSP shapes + rolling digits + analog dual hands + persistence) */
  function createClockController(doc, hooks = {}) {
    const hh = mods.homeHelpers || {};
    const shapes = hh.CLOCK_SHAPES || ['Cookie7Sided', 'Clover4Leaf', 'Square'];
    const labels = hh.CLOCK_SHAPE_LABELS || {};
    const { buildClockPath, interpolateClockPath, computeAnalogDotAvoidDeg } = hh;
    const saved = readClockPrefs(shapes);
    let idx = saved.shapeIdx !== null ? saved.shapeIdx : 0;
    let userPinned = saved.shapeIdx !== null;
    let analog = Boolean(saved.analog);
    let morphRaf = 0;
    let morphDir = 1;
    let dblIdx = null;
    let dblAt = 0;
    let timerId = 0;
    let dead = false;

    const mk = (tag, cls, attrs, text) => {
      const n = doc.createElement(tag);
      if (cls) n.className = cls;
      n.setAttribute('data-ag-prism-theme-pack-owned', '1');
      if (attrs) for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      if (text != null) n.textContent = text;
      return n;
    };
    const mkSvg = (tag, attrs) => {
      const n = doc.createElementNS(SVG_NS, tag);
      if (attrs) for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      return n;
    };
    const add = (p, kids) => { for (let i = 0; i < kids.length; i += 1) p.appendChild(kids[i]); return p; };
    const sa = (n, k, v) => n?.setAttribute?.(k, String(v));

    const btn = mk('button', 'ag-br-clock', {
      type: 'button', 'data-testid': 'borealis-living-clock',
      'aria-label': 'Living M3E clock', title: '单击切换 M3E 形状（7瓣曲奇 · 四叶瓣 · 柔方圆）· 双击切换模拟双针',
    });
    const pathEl = mkSvg('path', { class: 'ag-br-clock-body', d: buildClockPath ? buildClockPath(shapes[idx]) : '' });
    const svgEl = add(mkSvg('svg', { class: 'ag-br-clock-svg', viewBox: '0 0 100 100', 'aria-hidden': 'true' }), [add(mkSvg('g', { class: 'ag-br-clock-spin' }), [pathEl])]);
    const hhEl = mk('span', 'hv4-roll-num');
    const mmEl = mk('span', 'hv4-roll-num');
    const dayEl = mk('span', 'ag-br-clock-day');
    const face = add(mk('div', 'ag-br-clock-face'), [add(mk('div', 'ag-br-clock-time'), [hhEl, mk('span', 'ag-br-clock-colon', null, ':'), mmEl]), dayEl]);
    const dotG = add(mkSvg('g', { transform: 'rotate(180 50 50)' }), [mkSvg('circle', { class: 'ag-br-clock-analog-dot', cx: '50', cy: '20.5', r: '3.8' })]);
    const hrG = add(mkSvg('g', { transform: 'rotate(0 50 50)' }), [mkSvg('rect', { class: 'ag-br-clock-analog-hour-rect', x: '46.2', y: '28.8', width: '7.6', height: '25.0', rx: '3.8', ry: '3.8' })]);
    const minG = add(mkSvg('g', { transform: 'rotate(0 50 50)' }), [mkSvg('rect', { class: 'ag-br-clock-analog-minute-rect', x: '47.3', y: '17.5', width: '5.4', height: '35.2', rx: '2.7', ry: '2.7' })]);
    const analogSvg = add(mkSvg('svg', { class: 'ag-br-clock-analog', viewBox: '0 0 100 100', 'aria-hidden': 'true' }), [dotG, hrG, minG, mkSvg('circle', { class: 'ag-br-clock-analog-pivot', cx: '50', cy: '50', r: '3.1' })]);
    add(btn, [svgEl, face, analogSvg]);

    function rollDigits(hostEl, nextText, forceRoll) {
      if (!hostEl) return;
      const prev = hostEl.getAttribute('data-val') || hostEl.textContent || '';
      if (prev === nextText && !forceRoll) return;
      sa(hostEl, 'data-val', nextText);
      if (hooks.isReduced?.() || hooks.isSuspended?.() || (!prev && !forceRoll)) { hostEl.textContent = nextText; return; }
      hostEl.replaceChildren();
      hostEl.appendChild(add(mk('span', 'hv4-roll-slot'), [mk('span', 'hv4-roll-out', null, prev || nextText), mk('span', 'hv4-roll-in', null, nextText)]));
      hooks.after?.(() => { if (hostEl.getAttribute('data-val') === nextText) hostEl.textContent = nextText; }, 340);
    }

    function sync(forceRoll) {
      if (dead) return;
      const now = new Date(), h = now.getHours(), m = now.getMinutes();
      rollDigits(hhEl, String(h).padStart(2, '0'), Boolean(forceRoll));
      rollDigits(mmEl, String(m).padStart(2, '0'), Boolean(forceRoll));
      dayEl.textContent = WEEKDAYS_ZH[now.getDay()];
      const hDeg = ((h % 12) + m / 60) * 30;
      const mDeg = (m + now.getSeconds() / 60) * 6;
      const dotDeg = typeof computeAnalogDotAvoidDeg === 'function' ? computeAnalogDotAvoidDeg(hDeg, mDeg) : (mDeg + 180) % 360;
      sa(hrG, 'transform', `rotate(${hDeg.toFixed(2)} 50 50)`);
      sa(minG, 'transform', `rotate(${mDeg.toFixed(2)} 50 50)`);
      sa(dotG, 'transform', `rotate(${dotDeg.toFixed(2)} 50 50)`);
      sa(btn, 'data-clock-shape', shapes[idx]);
      sa(btn, 'data-clock-mode', analog ? 'analog' : 'digital');
    }

    function stopRaf() {
      if (morphRaf) { root.cancelAnimationFrame?.(morphRaf); morphRaf = 0; }
    }

    function morphTo(targetIdx, instant) {
      const safeIdx = ((targetIdx % shapes.length) + shapes.length) % shapes.length;
      const fromShape = shapes[idx];
      idx = safeIdx;
      const toShape = shapes[idx];
      sa(btn, 'data-clock-shape', toShape);
      stopRaf();
      if (!buildClockPath) return toShape;
      if (instant || fromShape === toShape || hooks.isReduced?.() || hooks.isSuspended?.() || typeof interpolateClockPath !== 'function' || typeof root.requestAnimationFrame !== 'function') {
        sa(pathEl, 'd', buildClockPath(toShape));
        svgEl.style.transform = '';
        return toShape;
      }
      const startMs = root.performance?.now?.() ?? Date.now();
      morphDir = -morphDir;
      const spinSign = morphDir;
      const step = (nowMs) => {
        if (dead) { morphRaf = 0; return; }
        const raw = Math.max(0, Math.min(1, (nowMs - startMs) / 440));
        sa(pathEl, 'd', interpolateClockPath(fromShape, toShape, 1 - Math.pow(1 - raw, 3)));
        const bounce = Math.sin(raw * Math.PI) * Math.exp(-raw * 1.65);
        const rot = Math.sin(raw * Math.PI) * 18 * spinSign * (1 - raw * 0.42);
        svgEl.style.transform = `scale(${(1 + bounce * 0.12).toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
        if (raw < 1) morphRaf = root.requestAnimationFrame(step);
        else { morphRaf = 0; sa(pathEl, 'd', buildClockPath(toShape)); svgEl.style.transform = ''; }
      };
      morphRaf = root.requestAnimationFrame(step);
      return toShape;
    }

    btn.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const nowMs = root.performance?.now?.() ?? Date.now();
      if (ev.detail >= 2 && dblIdx !== null && nowMs - dblAt < 650) return;
      dblIdx = idx;
      dblAt = nowMs;
      userPinned = true;
      const nextShape = morphTo(idx + 1, false);
      writeClockShape(nextShape);
      sync(!analog);
      const r = btn.getBoundingClientRect?.();
      hooks.onInteract?.(r, true, `Pixel M3E 时钟已弹性形变为「${labels[nextShape] || nextShape}」`);
    });

    btn.addEventListener('dblclick', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      const nowMs = root.performance?.now?.() ?? Date.now();
      if (dblIdx !== null && nowMs - dblAt < 650 && idx !== dblIdx) writeClockShape(morphTo(dblIdx, false));
      dblIdx = null;
      analog = !analog;
      writeClockMode(analog);
      sync(false);
      const r = btn.getBoundingClientRect?.();
      hooks.onInteract?.(r, false, analog ? 'Pixel M3E 时钟已切换为「极简模拟双针」表盘' : 'Pixel M3E 时钟已切换为「数字钟」表盘');
    });

    sync(false);
    if (typeof root.setInterval === 'function') timerId = root.setInterval(() => { if (!doc?.hidden && !dead) sync(false); }, 15000);

    return {
      el: btn,
      sync,
      stopRaf,
      syncPresetDefault(defaultIdx, instant) {
        if (!analog && !userPinned && typeof defaultIdx === 'number') {
          morphTo(defaultIdx, instant);
          sync(false);
        }
      },
      getState: () => ({ shape: shapes[idx], analog }),
      destroy() {
        dead = true;
        stopRaf();
        if (timerId) { root.clearInterval?.(timerId); timerId = 0; }
      },
    };
  }

  mods.homeTheater = {
    DEFAULT_SUBTITLE,
    USAGE_CACHE_KEY,
    ORB_RETRY_MS,
    PROP_HINTS,
    SKIN_SW,
    resolveWhipTintRgb,
    readClockPrefs,
    writeClockShape,
    writeClockMode,
    readSavedSkin,
    writeSavedSkin,
    readCachedUsage,
    writeCachedUsage,
    attachMagnetic6px,
    fillRuler,
    createClockController,
    createVelvetAssetLoader,
    createIdleTheaterController,
  };
})(typeof window !== 'undefined' ? window : globalThis);
