(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeStage) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PRESET_IDS = ['terracotta', 'porcelain', 'lilac_mint', 'deep_night'];
  const CLOCK_SHAPES = ['cookie7', 'clover4', 'softSquare', 'circle'];
  const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const PRESET_SPECS = {
    terracotta: {
      label: 'Terracotta',
      swatch: '#ee9b6b',
      light: { baseBg: '#f6efe7', leftArch: '#ebd5c1', podiumColor: '#ee9b6b' },
      dark: { baseBg: '#171312', leftArch: '#2b201b', podiumColor: '#b9653f' },
      podiumShape: 'cookie12',
      podiumRot: 0,
      defaultSkin: 'classic',
    },
    porcelain: {
      label: 'Porcelain',
      swatch: '#8fb9fa',
      light: { baseBg: '#f3f6fb', leftArch: '#dce8fc', podiumColor: '#98bef8' },
      dark: { baseBg: '#13161e', leftArch: '#1e2638', podiumColor: '#3b64b8' },
      podiumShape: 'softSquare',
      podiumRot: -8,
      defaultSkin: 'classic',
    },
    lilac_mint: {
      label: 'Lilac Mint',
      swatch: '#b399f4',
      light: { baseBg: '#f3eefa', leftArch: '#cbeee4', podiumColor: '#b399f4' },
      dark: { baseBg: '#15121d', leftArch: '#193131', podiumColor: '#6f55b8' },
      podiumShape: 'clover4',
      podiumRot: 14,
      defaultSkin: 'aurora',
    },
    deep_night: {
      label: 'Deep Night',
      swatch: '#2654f0',
      light: { baseBg: '#060810', leftArch: '#142654', podiumColor: '#2654f0' },
      dark: { baseBg: '#060810', leftArch: '#142654', podiumColor: '#2654f0' },
      podiumShape: 'flower8',
      podiumRot: 14,
      defaultSkin: 'classic',
    },
  };

  function resolveStudioColors(id, pol) {
    const spec = PRESET_SPECS[id] || PRESET_SPECS.terracotta;
    const tone = pol === 'light' ? spec.light : spec.dark;
    return {
      baseBg: tone.baseBg,
      leftArch: tone.leftArch,
      podiumColor: tone.podiumColor,
      podiumShape: spec.podiumShape,
      podiumRot: spec.podiumRot,
    };
  }

  function parseHex(hex) {
    const c = String(hex || '#f6efe7').replace(/^#/, '');
    return [
      parseInt(c.slice(0, 2), 16) || 0,
      parseInt(c.slice(2, 4), 16) || 0,
      parseInt(c.slice(4, 6), 16) || 0,
    ];
  }

  function mixHex(a, b, t) {
    const ca = parseHex(a);
    const cb = parseHex(b);
    const r = Math.round(ca[0] + (cb[0] - ca[0]) * t);
    const g = Math.round(ca[1] + (cb[1] - ca[1]) * t);
    const bl = Math.round(ca[2] + (cb[2] - ca[2]) * t);
    return `rgb(${r},${g},${bl})`;
  }

  function shapeRadius(kind, theta) {
    if (kind === 'cookie12') return 0.90 + 0.088 * Math.cos(12 * theta);
    if (kind === 'cookie7') return 0.89 + 0.095 * Math.cos(7 * theta);
    if (kind === 'clover4') return 0.82 + 0.175 * Math.cos(4 * theta);
    if (kind === 'flower8') return 0.85 + 0.135 * Math.cos(8 * theta);
    if (kind === 'softSquare') {
      const c = Math.abs(Math.cos(theta));
      const s = Math.abs(Math.sin(theta));
      return 0.92 / Math.pow(Math.pow(c, 3.6) + Math.pow(s, 3.6), 1 / 3.6);
    }
    return 0.96;
  }

  function buildClockPath(shapeName) {
    const samples = 72;
    const pts = [];
    for (let i = 0; i < samples; i += 1) {
      const a = (i / samples) * Math.PI * 2 - Math.PI * 0.5;
      const r = shapeRadius(shapeName, a) * 44;
      pts.push(`${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`);
    }
    return `M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;
  }

  function createEl(doc, tag, cls) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    el.setAttribute('data-ag-prism-theme-pack-owned', '1');
    return el;
  }

  function createSvgEl(doc, tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    }
    return el;
  }

  function createHomeStageController(doc, { onPresetSelected } = {}) {
    let hostHome = null;
    let stageEl = null;
    let bgCanvas = null;
    let bgCtx = null;
    let propsCanvas = null;
    let orbHost = null;
    let propsHost = null;
    let clockBtn = null;
    let clockPathEl = null;
    let clockFaceEl = null;
    let clockTimer = 0;
    let presetBtns = [];
    let skinBtns = [];

    let presetId = 'terracotta';
    let prevPresetId = 'terracotta';
    let polarity = 'dark';
    let morphProg = 1;
    let clockShapeIdx = 0;
    let clockAnalog = false;
    let suspended = false;
    let reducedMotion = false;
    let destroyed = false;
    let rafId = 0;
    let lastTs = 0;
    let timeSec = 0;
    let drawCount = 0;
    let stickersLoaded = { banana: false, lab: false };

    function renderClockFace() {
      if (!clockFaceEl) return;
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      clockFaceEl.replaceChildren();
      if (!clockAnalog) {
        const tSpan = doc.createElement('span');
        tSpan.className = 'ag-br-clock-time';
        tSpan.textContent = `${hh}:${mm}`;
        const dSpan = doc.createElement('span');
        dSpan.className = 'ag-br-clock-day';
        dSpan.textContent = `${DAY_NAMES[now.getDay()]} ${now.getDate()}`;
        clockFaceEl.appendChild(tSpan);
        clockFaceEl.appendChild(dSpan);
      } else {
        const dial = createSvgEl(doc, 'svg', { viewBox: '0 0 64 64', width: '56', height: '56' });
        const hDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
        const mDeg = (now.getMinutes() + now.getSeconds() / 60) * 6;
        const sDeg = now.getSeconds() * 6;
        const hand = (deg, len, width, color) => {
          const rad = ((deg - 90) * Math.PI) / 180;
          return createSvgEl(doc, 'line', {
            x1: '32',
            y1: '32',
            x2: (32 + Math.cos(rad) * len).toFixed(1),
            y2: (32 + Math.sin(rad) * len).toFixed(1),
            stroke: color,
            'stroke-width': String(width),
            'stroke-linecap': 'round',
          });
        };
        dial.appendChild(hand(hDeg, 13, 3.2, 'currentColor'));
        dial.appendChild(hand(mDeg, 19, 2.2, 'currentColor'));
        dial.appendChild(hand(sDeg, 21, 1.3, 'var(--ag-borealis-home-clock-accent)'));
        dial.appendChild(createSvgEl(doc, 'circle', { cx: '32', cy: '32', r: '2.6', fill: 'currentColor' }));
        clockFaceEl.appendChild(dial);
      }
      if (clockBtn) {
        clockBtn.setAttribute('data-clock-shape', CLOCK_SHAPES[clockShapeIdx]);
        clockBtn.setAttribute('data-clock-mode', clockAnalog ? 'analog' : 'digital');
      }
    }

    function paintBackdrop(dt) {
      if (!bgCtx || !bgCanvas || destroyed) return;
      const dpr = Math.min(root.devicePixelRatio || 1, 2);
      const rect = bgCanvas.getBoundingClientRect?.();
      const w = Math.max(320, rect?.width || 1000);
      const h = Math.max(240, rect?.height || 700);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (bgCanvas.width !== pw || bgCanvas.height !== ph) {
        bgCanvas.width = pw;
        bgCanvas.height = ph;
      }

      const d = Math.min(0.05, Math.max(0.001, dt || 0.016));
      timeSec += reducedMotion ? d * 0.2 : d;
      if (morphProg < 1) morphProg = reducedMotion ? 1 : Math.min(1, morphProg + d / 0.52);

      const fromSpec = resolveStudioColors(prevPresetId, polarity);
      const toSpec = resolveStudioColors(presetId, polarity);
      const t = morphProg < 0.5 ? 4 * morphProg * morphProg * morphProg : 1 - Math.pow(-2 * morphProg + 2, 3) / 2;

      bgCtx.save();
      bgCtx.scale(dpr, dpr);
      bgCtx.fillStyle = mixHex(fromSpec.baseBg, toSpec.baseBg, t);
      bgCtx.fillRect(0, 0, w, h);

      /* Bottom-left pure-flat M3E Arch accent field */
      const archR = Math.min(w, h) * 0.34;
      const archX = w * 0.08;
      const archY = h * 0.94;
      const sway = reducedMotion ? 0 : Math.sin(timeSec * 0.9) * 6;
      bgCtx.save();
      bgCtx.translate(archX + sway, archY);
      bgCtx.rotate(0.36);
      bgCtx.fillStyle = mixHex(fromSpec.leftArch, toSpec.leftArch, t);
      bgCtx.beginPath();
      bgCtx.moveTo(-archR * 0.72, archR * 0.55);
      bgCtx.lineTo(-archR * 0.72, -archR * 0.12);
      bgCtx.arc(0, -archR * 0.12, archR * 0.72, Math.PI, 0, false);
      bgCtx.lineTo(archR * 0.72, archR * 0.55);
      bgCtx.closePath();
      bgCtx.fill();
      bgCtx.restore();

      /* Behind-orb giant M3E morphing podium (100% pure flat, 0 muddy glow) */
      const podiumCx = w * 0.5 + Math.min(190, w * 0.145);
      const podiumCy = h * 0.36;
      const podiumR = Math.min(w, h) * (w < 820 ? 0.21 : 0.255);
      const rotDeg = fromSpec.podiumRot + (toSpec.podiumRot - fromSpec.podiumRot) * t + (reducedMotion ? 0 : Math.sin(timeSec * 0.45) * 2.2);
      const breath = 1 + (reducedMotion ? 0 : Math.sin(timeSec * 1.1) * 0.012);
      const samples = 96;

      bgCtx.save();
      bgCtx.translate(podiumCx, podiumCy);
      bgCtx.rotate((rotDeg * Math.PI) / 180);
      bgCtx.fillStyle = mixHex(fromSpec.podiumColor, toSpec.podiumColor, t);
      bgCtx.beginPath();
      for (let i = 0; i <= samples; i += 1) {
        const theta = (i / samples) * Math.PI * 2;
        const rA = shapeRadius(fromSpec.podiumShape, theta);
        const rB = shapeRadius(toSpec.podiumShape, theta);
        const rr = (rA + (rB - rA) * t) * podiumR * breath;
        const px = Math.cos(theta) * rr;
        const py = Math.sin(theta) * rr;
        if (i === 0) bgCtx.moveTo(px, py);
        else bgCtx.lineTo(px, py);
      }
      bgCtx.closePath();
      bgCtx.fill();
      bgCtx.restore();

      bgCtx.restore();
      drawCount += 1;
    }

    function loop(ts) {
      if (destroyed || suspended || !stageEl) {
        rafId = 0;
        return;
      }
      const dt = lastTs ? (ts - lastTs) * 0.001 : 0.016;
      lastTs = ts;
      paintBackdrop(dt);
      if (typeof root.requestAnimationFrame === 'function') {
        rafId = root.requestAnimationFrame(loop);
      }
    }

    function startBgLoop() {
      if (destroyed || suspended || !stageEl || rafId) return;
      lastTs = 0;
      if (typeof root.requestAnimationFrame === 'function') {
        rafId = root.requestAnimationFrame(loop);
      }
    }

    function updateDockStates() {
      for (let i = 0; i < presetBtns.length; i += 1) {
        const btn = presetBtns[i];
        btn.setAttribute('aria-pressed', btn.getAttribute('data-preset') === presetId ? 'true' : 'false');
      }
      const activeSkin = orbHost?.getSkinId?.() || 'classic';
      for (let i = 0; i < skinBtns.length; i += 1) {
        const btn = skinBtns[i];
        btn.setAttribute('aria-pressed', btn.getAttribute('data-skin') === activeSkin ? 'true' : 'false');
      }
    }

    function loadStickerImg(imgEl, relPath, key) {
      const bridge = root.__agPrismBorealisAssetBridge;
      if (!bridge || typeof bridge.loadAssetObjectUrl !== 'function') return;
      bridge.loadAssetObjectUrl(relPath, 'borealis').then((url) => {
        if (destroyed || !imgEl.isConnected) return;
        imgEl.onload = () => {
          stickersLoaded[key] = true;
          imgEl.setAttribute('data-loaded', '1');
        };
        imgEl.src = url;
      }).catch(() => {});
    }

    function unmount() {
      if (rafId) {
        root.cancelAnimationFrame?.(rafId);
        rafId = 0;
      }
      if (clockTimer) {
        root.clearInterval?.(clockTimer);
        clockTimer = 0;
      }
      orbHost?.destroy?.();
      orbHost = null;
      propsHost?.destroy?.();
      propsHost = null;
      if (stageEl) {
        stageEl.remove?.();
        stageEl = null;
      }
      if (hostHome) {
        hostHome.removeAttribute?.('data-ag-br-home-ready');
        hostHome = null;
      }
      bgCanvas = null;
      bgCtx = null;
      propsCanvas = null;
      clockBtn = null;
      clockPathEl = null;
      clockFaceEl = null;
      presetBtns = [];
      skinBtns = [];
    }

    function mount(homeEl) {
      if (destroyed || !homeEl) return;
      if (hostHome === homeEl && stageEl && stageEl.isConnected) return;
      unmount();

      hostHome = homeEl;
      hostHome.setAttribute('data-ag-br-home-ready', '1');

      stageEl = createEl(doc, 'div', 'ag-br-home-stage-layer');
      stageEl.setAttribute('data-testid', 'borealis-home-stage');

      bgCanvas = createEl(doc, 'canvas', 'ag-br-home-bg-canvas');
      stageEl.appendChild(bgCanvas);
      try { bgCtx = bgCanvas.getContext?.('2d') || null; } catch { bgCtx = null; }

      propsCanvas = createEl(doc, 'canvas', 'ag-br-home-props-canvas');
      stageEl.appendChild(propsCanvas);

      /* Centerpiece Hero Row: "Make it real" + 3D Velvet Borealis Orb */
      const heroRow = createEl(doc, 'div', 'ag-br-home-hero');
      const titleEl = createEl(doc, 'h1', 'ag-br-home-title');
      titleEl.textContent = 'Make it real';
      const orbWrap = createEl(doc, 'div', 'ag-br-home-orb-wrap');
      orbWrap.setAttribute('data-testid', 'borealis-home-orb');
      orbWrap.setAttribute('title', 'Drag to spin 360 or tap Borealis');
      const orbCanvas = createEl(doc, 'canvas', 'ag-br-home-orb-canvas');
      const whipCanvas = createEl(doc, 'canvas', 'ag-br-home-whip-canvas');
      orbWrap.appendChild(orbCanvas);
      orbWrap.appendChild(whipCanvas);
      heroRow.appendChild(titleEl);
      heroRow.appendChild(orbWrap);
      stageEl.appendChild(heroRow);

      const subtitle = createEl(doc, 'div', 'ag-br-home-subtitle');
      subtitle.textContent = 'Drag Borealis or play with the 3D studio sculptures';
      stageEl.appendChild(subtitle);

      /* Living M3E Morphing Clock */
      clockBtn = createEl(doc, 'button', 'ag-br-clock');
      clockBtn.type = 'button';
      clockBtn.setAttribute('data-testid', 'borealis-living-clock');
      clockBtn.setAttribute('aria-label', 'Living M3E clock');
      clockBtn.setAttribute('title', 'Click to morph shape / Double-click for analog hands');
      const clockSvg = createSvgEl(doc, 'svg', { class: 'ag-br-clock-svg', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
      clockPathEl = createSvgEl(doc, 'path', { class: 'ag-br-clock-body', d: buildClockPath(CLOCK_SHAPES[clockShapeIdx]) });
      clockSvg.appendChild(clockPathEl);
      clockFaceEl = createEl(doc, 'div', 'ag-br-clock-face');
      clockBtn.appendChild(clockSvg);
      clockBtn.appendChild(clockFaceEl);
      clockBtn.addEventListener('click', () => {
        clockShapeIdx = (clockShapeIdx + 1) % CLOCK_SHAPES.length;
        clockPathEl.setAttribute('d', buildClockPath(CLOCK_SHAPES[clockShapeIdx]));
        renderClockFace();
      });
      clockBtn.addEventListener('dblclick', (event) => {
        event.preventDefault();
        clockAnalog = !clockAnalog;
        renderClockFace();
      });
      stageEl.appendChild(clockBtn);
      renderClockFace();
      if (typeof root.setInterval === 'function') {
        clockTimer = root.setInterval(() => {
          if (!suspended && !destroyed) renderClockFace();
        }, 1000);
      }

      /* Two Playful Stickers via Asset Bridge */
      const bananaImg = createEl(doc, 'img', 'ag-br-sticker ag-br-sticker-banana');
      bananaImg.alt = 'Nano Banana sticker';
      bananaImg.addEventListener('click', () => {
        orbHost?.poke?.(-0.4, -0.3);
        propsHost?.pulseAll?.();
      });
      const labImg = createEl(doc, 'img', 'ag-br-sticker ag-br-sticker-lab');
      labImg.alt = 'Borealis Lab sticker';
      labImg.addEventListener('click', () => {
        orbHost?.poke?.(0.4, 0.3);
        propsHost?.pulseAll?.();
      });
      stageEl.appendChild(bananaImg);
      stageEl.appendChild(labImg);

      /* Bottom Clean Micro-Capsule Dock (4 Studio Presets + 4 Velvet Skins) */
      const dock = createEl(doc, 'div', 'ag-br-home-dock');
      dock.setAttribute('data-testid', 'borealis-home-dock');
      const presetGroup = createEl(doc, 'div', 'ag-br-home-dock-group');
      for (let i = 0; i < PRESET_IDS.length; i += 1) {
        const pid = PRESET_IDS[i];
        const spec = PRESET_SPECS[pid];
        const btn = createEl(doc, 'button', 'ag-br-swatch-btn');
        btn.type = 'button';
        btn.setAttribute('data-preset', pid);
        btn.setAttribute('aria-label', `Studio preset ${spec.label}`);
        btn.setAttribute('title', spec.label);
        btn.style.background = spec.swatch;
        btn.addEventListener('click', () => {
          setPreset(pid);
          if (typeof onPresetSelected === 'function') onPresetSelected(pid);
        });
        presetBtns.push(btn);
        presetGroup.appendChild(btn);
      }
      const sep = createEl(doc, 'span', 'ag-br-home-dock-sep');
      const skinGroup = createEl(doc, 'div', 'ag-br-home-dock-group');
      const skins = mods.homeOrbShaders?.SKINS || {};
      const skinOrder = mods.homeOrbShaders?.SKIN_IDS || ['classic', 'aurora', 'mint_sky', 'amber_gold'];
      for (let i = 0; i < skinOrder.length; i += 1) {
        const sid = skinOrder[i];
        const sSpec = skins[sid];
        const btn = createEl(doc, 'button', 'ag-br-swatch-btn');
        btn.type = 'button';
        btn.setAttribute('data-skin', sid);
        btn.setAttribute('aria-label', `Orb skin ${sSpec?.label || sid}`);
        btn.setAttribute('title', sSpec?.label || sid);
        btn.style.background = sSpec?.swatch || '#456bd1';
        btn.addEventListener('click', () => {
          orbHost?.setSkin?.(sid);
          updateDockStates();
        });
        skinBtns.push(btn);
        skinGroup.appendChild(btn);
      }
      dock.appendChild(presetGroup);
      dock.appendChild(sep);
      dock.appendChild(skinGroup);
      stageEl.appendChild(dock);

      homeEl.insertBefore(stageEl, homeEl.firstChild || null);

      /* Boot 3D Velvet Orb & Native WebGL2 4-Sculpture Stage */
      const activeSpec = resolveStudioColors(presetId, polarity);
      if (mods.homeOrbRender) {
        orbHost = mods.homeOrbRender.createHomeOrbHost({
          wrapEl: orbWrap,
          orbCanvas,
          whipCanvas,
          initialBgHex: activeSpec.baseBg,
          onSkinChange: () => updateDockStates(),
        });
      }
      if (mods.homePropsGl) {
        propsHost = mods.homePropsGl.createPropsGlStage({
          canvas: propsCanvas,
          initialPreset: presetId,
          initialPolarity: polarity,
          onSculptureTap: () => orbHost?.poke?.(0.25, 0.15),
        });
      }

      loadStickerImg(bananaImg, 'sticker_banana.png', 'banana');
      loadStickerImg(labImg, 'sticker_lab_tag.png', 'lab');

      orbHost?.setReducedMotion?.(reducedMotion);
      propsHost?.setReducedMotion?.(reducedMotion);
      orbHost?.setSuspended?.(suspended);
      propsHost?.setSuspended?.(suspended);
      updateDockStates();
      paintBackdrop(0.016);
      startBgLoop();
    }

    function setPreset(nextId) {
      if (!PRESET_SPECS[nextId]) return;
      if (nextId !== presetId) {
        if (!stageEl) {
          prevPresetId = nextId;
          presetId = nextId;
          morphProg = 1;
        } else {
          prevPresetId = presetId;
          presetId = nextId;
          morphProg = 0;
        }
      }
      const spec = resolveStudioColors(presetId, polarity);
      orbHost?.setBgHex?.(spec.baseBg);
      propsHost?.setPreset?.(presetId, polarity);
      updateDockStates();
      paintBackdrop(0.016);
    }

    function setPolarity(nextPol) {
      const normalized = nextPol === 'light' ? 'light' : 'dark';
      if (normalized === polarity) return;
      polarity = normalized;
      const spec = resolveStudioColors(presetId, polarity);
      orbHost?.setBgHex?.(spec.baseBg);
      propsHost?.setPreset?.(presetId, polarity);
      paintBackdrop(0.016);
    }

    function syncVisibility() {
      if (destroyed) return;
      const html = doc.documentElement;
      const hasHole = html?.getAttribute?.('data-has-browser-hole') === 'true' ||
        Boolean(doc.querySelector?.('[data-has-browser-hole="true"]'));
      const homeEl = doc.querySelector?.('.agy-home');
      if (!homeEl || hasHole) {
        if (stageEl) unmount();
        return;
      }
      if (hostHome !== homeEl || !stageEl) {
        mount(homeEl);
      }
    }

    function setReducedMotion(flag) {
      reducedMotion = Boolean(flag);
      orbHost?.setReducedMotion?.(reducedMotion);
      propsHost?.setReducedMotion?.(reducedMotion);
    }

    function setSuspended(flag) {
      const next = Boolean(flag);
      if (next === suspended) return;
      suspended = next;
      orbHost?.setSuspended?.(suspended);
      propsHost?.setSuspended?.(suspended);
      if (suspended) {
        if (rafId) {
          root.cancelAnimationFrame?.(rafId);
          rafId = 0;
        }
      } else {
        startBgLoop();
      }
    }

    return {
      syncVisibility,
      setPreset,
      setPolarity,
      setOrbSkin: (sid) => orbHost?.setSkin?.(sid),
      pokeOrb: (nx, ny) => orbHost?.poke?.(nx, ny),
      dragOrb: (dx, dy) => orbHost?.dragBy?.(dx, dy),
      pulseProps: () => propsHost?.pulseAll?.(),
      setReducedMotion,
      setSuspended,
      getDebugState() {
        return {
          mounted: Boolean(stageEl && stageEl.isConnected),
          presetId,
          suspended,
          backdropDraws: drawCount,
          clockShape: CLOCK_SHAPES[clockShapeIdx],
          clockAnalog,
          stickersLoaded: { ...stickersLoaded },
          orb: orbHost?.getStats?.() || null,
          props: propsHost?.getStats?.() || null,
        };
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        unmount();
      },
    };
  }

  mods.homeStage = { createHomeStageController, PRESET_IDS };
})(typeof window !== 'undefined' ? window : globalThis);
