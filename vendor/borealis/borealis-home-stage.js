(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeStage) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PRESET_IDS = ['terracotta', 'porcelain', 'lilac_mint', 'deep_night'];
  const CLOCK_SHAPES = ['cookie7', 'clover4', 'softSquare', 'circle'];
  const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

  const PRESET_SPECS = {
    terracotta: {
      label: 'Terracotta', swatch: '#ee9b6b', podiumShape: 'cookie12', podiumRot: 0, defaultClockShape: 0,
      light: { baseBg: '#f6efe7', leftArch: '#ead6c2', podiumColor: '#ee9b6b', rimTint: [0.98, 0.66, 0.48], propsEnv: 'terracotta' },
      dark: { baseBg: '#171312', leftArch: '#2b201b', podiumColor: '#b9653f', rimTint: [0.78, 0.46, 0.34], propsEnv: 'midnight' },
    },
    porcelain: {
      label: 'Porcelain', swatch: '#8fb9fa', podiumShape: 'softSquare', podiumRot: -8, defaultClockShape: 2,
      light: { baseBg: '#f3f6fb', leftArch: '#dce8fc', podiumColor: '#8fb9fa', rimTint: [0.62, 0.80, 0.92], propsEnv: 'mint' },
      dark: { baseBg: '#13161e', leftArch: '#1e2638', podiumColor: '#3b64b8', rimTint: [0.36, 0.56, 0.90], propsEnv: 'midnight' },
    },
    lilac_mint: {
      label: 'Lilac Mint', swatch: '#b399f4', podiumShape: 'clover4', podiumRot: 14, defaultClockShape: 1,
      light: { baseBg: '#f3eefa', leftArch: '#cbeee4', podiumColor: '#b399f4', rimTint: [0.72, 0.66, 0.98], propsEnv: 'lilac' },
      dark: { baseBg: '#15121d', leftArch: '#193131', podiumColor: '#6f55b8', rimTint: [0.56, 0.46, 0.90], propsEnv: 'midnight' },
    },
    deep_night: {
      label: 'Deep Night', swatch: '#2654f0', podiumShape: 'flower8', podiumRot: 14, defaultClockShape: 0,
      light: { baseBg: '#060810', leftArch: '#142654', podiumColor: '#2654f0', rimTint: [0.22, 0.50, 0.94], propsEnv: 'midnight' },
      dark: { baseBg: '#060810', leftArch: '#142654', podiumColor: '#2654f0', rimTint: [0.22, 0.50, 0.94], propsEnv: 'midnight' },
    },
  };

  function resolveStudio(id, pol) {
    const spec = PRESET_SPECS[id] || PRESET_SPECS.terracotta;
    const tone = pol === 'light' ? spec.light : spec.dark;
    return {
      baseBg: tone.baseBg,
      leftArch: tone.leftArch,
      podiumColor: tone.podiumColor,
      rimTint: tone.rimTint,
      propsEnv: tone.propsEnv,
      podiumShape: spec.podiumShape,
      podiumRot: spec.podiumRot,
      defaultClockShape: spec.defaultClockShape,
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
    if (kind === 'cookie12') return 0.91 + 0.082 * Math.cos(12 * theta);
    if (kind === 'cookie7') return 0.89 + 0.095 * Math.cos(7 * theta);
    if (kind === 'clover4') return 0.82 + 0.175 * Math.cos(4 * theta);
    if (kind === 'flower8') return 0.85 + 0.140 * Math.cos(8 * theta);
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
    let orbSlotEl = null;
    let orbCanvas = null;
    let whipCanvas = null;
    let orbHost = null;
    let propsHost = null;
    let clockBtn = null;
    let clockPathEl = null;
    let clockFaceEl = null;
    let clockTimer = 0;
    let statsPillEl = null;
    let taggedGreetingWrap = null;
    let taggedWsBar = null;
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
    let velvetAssetsRequested = { pile: false, normal: false };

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
        dSpan.textContent = WEEKDAYS_ZH[now.getDay()];
        clockFaceEl.appendChild(tSpan);
        clockFaceEl.appendChild(dSpan);
      } else {
        /* 1:1 Pixel M3E chunky rounded analog hands + floating orbiting second dot */
        const dial = createSvgEl(doc, 'svg', { viewBox: '0 0 82 82', width: '82', height: '82' });
        const hDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
        const mDeg = (now.getMinutes() + now.getSeconds() / 60) * 6;
        const sDeg = now.getSeconds() * 6;
        const rad = (deg) => ((deg - 90) * Math.PI) / 180;
        const hRad = rad(hDeg);
        const mRad = rad(mDeg);
        const sRad = rad(sDeg);
        dial.appendChild(createSvgEl(doc, 'line', {
          x1: '41', y1: '41',
          x2: (41 + Math.cos(hRad) * 14).toFixed(1),
          y2: (41 + Math.sin(hRad) * 14).toFixed(1),
          stroke: 'currentColor', 'stroke-width': '5.4', 'stroke-linecap': 'round',
        }));
        dial.appendChild(createSvgEl(doc, 'line', {
          x1: '41', y1: '41',
          x2: (41 + Math.cos(mRad) * 21).toFixed(1),
          y2: (41 + Math.sin(mRad) * 21).toFixed(1),
          stroke: 'currentColor', 'stroke-width': '4.0', 'stroke-linecap': 'round',
          opacity: '0.86',
        }));
        dial.appendChild(createSvgEl(doc, 'circle', {
          cx: (41 + Math.cos(sRad) * 25.5).toFixed(1),
          cy: (41 + Math.sin(sRad) * 25.5).toFixed(1),
          r: '3.2',
          fill: 'var(--ag-borealis-home-clock-accent)',
        }));
        dial.appendChild(createSvgEl(doc, 'circle', {
          cx: '41', cy: '41', r: '3.2', fill: 'currentColor',
        }));
        clockFaceEl.appendChild(dial);
      }
      if (clockBtn) {
        clockBtn.setAttribute('data-clock-shape', CLOCK_SHAPES[clockShapeIdx]);
        clockBtn.setAttribute('data-clock-mode', clockAnalog ? 'analog' : 'digital');
      }
    }

    function getOrbCircle() {
      const rect = orbSlotEl?.getBoundingClientRect?.();
      if (rect && rect.width > 10) {
        return {
          cx: rect.left + rect.width * 0.5,
          cy: rect.top + rect.height * 0.5,
          r: rect.width * 0.5,
        };
      }
      const sr = stageEl?.getBoundingClientRect?.();
      const w = sr?.width || 1180;
      const h = sr?.height || 860;
      return { cx: (sr?.left || 0) + w * 0.62, cy: (sr?.top || 0) + h * 0.36, r: 68 };
    }

    function paintBackdrop(dt) {
      if (!bgCtx || !bgCanvas || destroyed) return;
      const dpr = Math.min(root.devicePixelRatio || 1, 2);
      const rect = bgCanvas.getBoundingClientRect?.();
      const w = Math.max(320, rect?.width || 1100);
      const h = Math.max(240, rect?.height || 760);
      const pw = Math.round(w * dpr);
      const ph = Math.round(h * dpr);
      if (bgCanvas.width !== pw || bgCanvas.height !== ph) {
        bgCanvas.width = pw;
        bgCanvas.height = ph;
      }

      const d = Math.min(0.05, Math.max(0.001, dt || 0.016));
      timeSec += reducedMotion ? d * 0.2 : d;
      if (morphProg < 1) morphProg = reducedMotion ? 1 : Math.min(1, morphProg + d / 0.52);

      const fromSpec = resolveStudio(prevPresetId, polarity);
      const toSpec = resolveStudio(presetId, polarity);
      const t = morphProg < 0.5 ? 4 * morphProg * morphProg * morphProg : 1 - Math.pow(-2 * morphProg + 2, 3) / 2;

      bgCtx.save();
      bgCtx.scale(dpr, dpr);
      bgCtx.fillStyle = mixHex(fromSpec.baseBg, toSpec.baseBg, t);
      bgCtx.fillRect(0, 0, w, h);

      /* Bottom-left diagonal pure-flat M3E Arch accent field */
      const archR = Math.min(w, h) * 0.32;
      const archX = w * 0.055;
      const archY = h * 0.96;
      const sway = reducedMotion ? 0 : Math.sin(timeSec * 0.85) * 4.5;
      bgCtx.save();
      bgCtx.translate(archX + sway, archY);
      bgCtx.rotate(0.38);
      bgCtx.fillStyle = mixHex(fromSpec.leftArch, toSpec.leftArch, t);
      bgCtx.beginPath();
      bgCtx.moveTo(-archR * 0.72, archR * 0.55);
      bgCtx.lineTo(-archR * 0.72, -archR * 0.14);
      bgCtx.arc(0, -archR * 0.14, archR * 0.72, Math.PI, 0, false);
      bgCtx.lineTo(archR * 0.72, archR * 0.55);
      bgCtx.closePath();
      bgCtx.fill();
      bgCtx.restore();

      /* Giant behind-orb M3E morphing podium anchored dynamically to the real 7.0 Orb center */
      let podiumCx = w * 0.62;
      let podiumCy = h * 0.36;
      let podiumR = Math.min(w, h) * (w < 820 ? 0.20 : 0.235);
      const orbRect = orbSlotEl?.getBoundingClientRect?.();
      if (rect && orbRect && orbRect.width > 20) {
        podiumCx = (orbRect.left + orbRect.width * 0.5) - rect.left;
        podiumCy = (orbRect.top + orbRect.height * 0.5) - rect.top;
        podiumR = Math.max(116, Math.min(206, orbRect.width * 1.48));
      }

      const rotDeg = fromSpec.podiumRot + (toSpec.podiumRot - fromSpec.podiumRot) * t +
        (reducedMotion ? 0 : Math.sin(timeSec * 0.42) * 1.8);
      const breath = 1 + (reducedMotion ? 0 : Math.sin(timeSec * 1.05) * 0.01);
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
      const activeSkin = orbHost?.getSkin?.() || 'classic';
      for (let i = 0; i < skinBtns.length; i += 1) {
        const btn = skinBtns[i];
        btn.setAttribute('aria-pressed', btn.getAttribute('data-skin') === activeSkin ? 'true' : 'false');
      }
    }

    function refreshLiveStats() {
      if (!statsPillEl || destroyed) return;
      const compat = mods.prismCompat;
      const snap = compat && typeof compat.readHomeTelemetry === 'function' ? compat.readHomeTelemetry() : null;
      const segs = snap && Array.isArray(snap.segments) ? snap.segments : [];
      statsPillEl.replaceChildren();
      if (segs.length === 0) {
        statsPillEl.hidden = true;
        return;
      }
      for (let i = 0; i < segs.length; i += 1) {
        const item = segs[i];
        if (item.sep) {
          const div = doc.createElement('span');
          div.className = 'ag-br-home-dock-sep';
          statsPillEl.appendChild(div);
          continue;
        }
        const seg = doc.createElement('span');
        seg.className = 'ag-br-home-stat-seg';
        if (item.dot) {
          const dot = doc.createElement('span');
          dot.className = `ag-br-home-stat-dot ${item.dot}`;
          seg.appendChild(dot);
        }
        if (item.label) {
          const lbl = doc.createElement('span');
          lbl.className = 'ag-br-home-stat-lbl';
          lbl.textContent = item.label;
          seg.appendChild(lbl);
        }
        const vEl = doc.createElement('strong');
        vEl.className = 'ag-br-home-stat-val';
        vEl.textContent = item.value;
        seg.appendChild(vEl);
        statsPillEl.appendChild(seg);
      }
      statsPillEl.hidden = false;
    }

    function buildBottomBar() {
      const bar = createEl(doc, 'div', 'ag-br-home-bar');
      bar.setAttribute('data-testid', 'borealis-home-dock');

      /* Left live telemetry capsule: 100% real data only, hidden when offline/unavailable */
      statsPillEl = createEl(doc, 'div', 'ag-br-home-stat-pill');
      statsPillEl.hidden = true;
      bar.appendChild(statsPillEl);
      refreshLiveStats();

      /* Right Studio Preset + Velvet Skin switcher capsule */
      const dock = createEl(doc, 'div', 'ag-br-home-dock');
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
      const orbEng = root.__agPrismBorealisOrbEngine;
      const skins = orbEng?.SKINS || {};
      const skinOrder = orbEng?.SKIN_IDS || ['classic', 'aurora', 'mint_sky', 'amber_gold'];
      const fallbackSwatch = {
        classic: 'linear-gradient(135deg, #456bd1 0%, #bba9f6 54%, #a0edf2 100%)',
        aurora: 'linear-gradient(135deg, #6254df 0%, #ca89ff 54%, #a8b4ff 100%)',
        mint_sky: 'linear-gradient(135deg, #15aab7 0%, #94dce5 54%, #fff9e9 100%)',
        amber_gold: 'linear-gradient(135deg, #d88123 0%, #f6cc84 56%, #fff6dc 100%)',
      };
      for (let i = 0; i < skinOrder.length; i += 1) {
        const sid = skinOrder[i];
        const sSpec = skins[sid];
        const btn = createEl(doc, 'button', 'ag-br-swatch-btn');
        btn.type = 'button';
        btn.setAttribute('data-skin', sid);
        btn.setAttribute('aria-label', `Orb skin ${sSpec?.en || sid}`);
        btn.setAttribute('title', sSpec?.name || sid);
        btn.style.background = sSpec?.swatch || fallbackSwatch[sid] || '#456bd1';
        btn.addEventListener('click', () => {
          orbHost?.setSkin?.(sid, { persist: true });
          updateDockStates();
        });
        skinBtns.push(btn);
        skinGroup.appendChild(btn);
      }
      dock.appendChild(presetGroup);
      dock.appendChild(sep);
      dock.appendChild(skinGroup);
      bar.appendChild(dock);
      return bar;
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
      try { orbHost?.destroy?.(); } catch {}
      orbHost = null;
      try { propsHost?.destroy?.(); } catch {}
      propsHost = null;
      if (stageEl) {
        stageEl.remove?.();
        stageEl = null;
      }
      if (taggedGreetingWrap) {
        taggedGreetingWrap.removeAttribute?.('data-ag-br-home-greeting-wrap');
        taggedGreetingWrap = null;
      }
      if (taggedWsBar) {
        taggedWsBar.removeAttribute?.('data-ag-br-home-ws-bar');
        taggedWsBar = null;
      }
      if (hostHome) {
        hostHome.removeAttribute?.('data-ag-br-home-ready');
        hostHome = null;
      }
      bgCanvas = null;
      bgCtx = null;
      propsCanvas = null;
      orbSlotEl = null;
      orbCanvas = null;
      whipCanvas = null;
      clockBtn = null;
      clockPathEl = null;
      clockFaceEl = null;
      statsPillEl = null;
      presetBtns = [];
      skinBtns = [];
    }

    function tagHomeAuxiliaryNodes(homeEl) {
      const inputBox = homeEl.querySelector?.('[data-testid="agent-input-box"]');
      const greeting = homeEl.querySelector?.('[data-testid="home-greeting"]');
      if (greeting && inputBox) {
        let wrap = greeting;
        while (wrap.parentElement && wrap.parentElement !== homeEl && !wrap.parentElement.contains(inputBox)) {
          wrap = wrap.parentElement;
        }
        wrap.setAttribute('data-ag-br-home-greeting-wrap', '1');
        taggedGreetingWrap = wrap;
      }
      const boxParent = inputBox?.parentElement;
      if (boxParent && boxParent !== homeEl) {
        const prev = inputBox.previousElementSibling;
        if (prev && prev !== stageEl && prev !== taggedGreetingWrap && !prev.classList?.contains('ag-cs-home-panel-seat')) {
          prev.setAttribute('data-ag-br-home-ws-bar', '1');
          taggedWsBar = prev;
        }
      }
    }

    function mount(homeEl) {
      if (destroyed || !homeEl) return;
      if (hostHome === homeEl && stageEl && stageEl.isConnected) return;
      unmount();

      hostHome = homeEl;
      hostHome.setAttribute('data-ag-br-home-ready', '1');

      stageEl = createEl(doc, 'section', 'ag-br-home-stage-layer');
      stageEl.setAttribute('data-testid', 'borealis-home-stage');

      bgCanvas = createEl(doc, 'canvas', 'ag-br-home-bg-canvas');
      stageEl.appendChild(bgCanvas);
      try { bgCtx = bgCanvas.getContext?.('2d') || null; } catch { bgCtx = null; }

      propsCanvas = createEl(doc, 'canvas', 'ag-br-home-props-canvas');
      stageEl.appendChild(propsCanvas);

      /* Centerpiece Hero Poster Lockup: Ultra-bold "Make it real" + Verbatim 7.0 Orb baseline period */
      const heroRow = createEl(doc, 'div', 'ag-br-home-hero');
      const titleEl = createEl(doc, 'h1', 'ag-br-home-title');
      titleEl.textContent = 'Make it real';
      orbSlotEl = createEl(doc, 'span', 'ag-br-home-orb-slot');
      orbSlotEl.setAttribute('data-testid', 'borealis-home-orb');
      const orbAnchor = createEl(doc, 'span', 'ag-br-orb-anchor');
      orbCanvas = createEl(doc, 'canvas', 'ag-br-home-orb-canvas');
      orbCanvas.setAttribute('aria-label', 'Borealis 3D Velvet Orb');
      whipCanvas = createEl(doc, 'canvas', 'ag-br-home-whip-canvas');
      orbAnchor.appendChild(orbCanvas);
      orbAnchor.appendChild(whipCanvas);
      orbSlotEl.appendChild(orbAnchor);
      heroRow.appendChild(titleEl);
      heroRow.appendChild(orbSlotEl);
      stageEl.appendChild(heroRow);

      /* Top-Left 82x82px High-Contrast Pixel M3E Living Clock */
      clockBtn = createEl(doc, 'button', 'ag-br-clock');
      clockBtn.type = 'button';
      clockBtn.setAttribute('data-testid', 'borealis-living-clock');
      clockBtn.setAttribute('aria-label', 'Living M3E clock');
      clockBtn.setAttribute('title', '单击切形变 · 双击切模拟双针');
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

      /* Bottom Delicate Micro-Dock (Stats Capsule + 4 Presets + 4 Velvet Skins) */
      stageEl.appendChild(buildBottomBar());

      homeEl.insertBefore(stageEl, homeEl.firstChild || null);
      tagHomeAuxiliaryNodes(homeEl);
      mods.prismCompat?.requestUsageSummary?.(() => refreshLiveStats());

      /* Boot 100% Verbatim 7.0 Borealis Orb Engine & R21 Three.js 4-Sculpture Engine */
      const activeSpec = resolveStudio(presetId, polarity);
      const orbEng = root.__agPrismBorealisOrbEngine;
      if (orbEng && typeof orbEng.createBorealisOrbHost === 'function') {
        try {
          orbHost = orbEng.createBorealisOrbHost({
            orbCanvas,
            whipCanvas,
            initialBgHex: activeSpec.baseBg,
            initialRimTint: activeSpec.rimTint,
            initialSuspended: suspended,
            loadAssetUrl(rel) {
              if (String(rel).includes('pile')) velvetAssetsRequested.pile = true;
              if (String(rel).includes('normal')) velvetAssetsRequested.normal = true;
              const bridge = root.__agPrismBorealisAssetBridge;
              if (bridge && typeof bridge.loadAssetObjectUrl === 'function') {
                return bridge.loadAssetObjectUrl(rel, 'borealis');
              }
              return Promise.reject(new Error('no_asset_bridge'));
            },
            onSkinChange: () => updateDockStates(),
          });
        } catch {
          orbHost = null;
        }
      }

      const propsEng = root.__agPrismBorealisProps3DEngine;
      if (propsEng && typeof propsEng.createProps3DStage === 'function') {
        try {
          propsHost = propsEng.createProps3DStage({
            canvas: propsCanvas,
            stageEl: homeEl,
            initialEnv: activeSpec.propsEnv,
            getOrbCircle,
            initialSuspended: suspended,
            interactiveUiSelector: 'button, a, input, select, [role="combobox"], [contenteditable="true"], .ag-br-home-bar, .ag-br-clock, .ag-br-home-orb-slot, .surface-composer, [data-testid="agent-input-box"]',
            onDragLook(cx, cy) {
              orbHost?.setExternalLookTarget?.(cx, cy);
            },
            onSculptureHover() {},
            onSculptureTap(_spec, x, y) {
              orbHost?.glanceAt?.(x, y, 760);
            },
            onOrbGraze(cx, cy) {
              orbHost?.triggerPropBump?.(cx, cy);
            },
          });
        } catch {
          propsHost = null;
        }
      }

      orbHost?.setReducedMotion?.(reducedMotion);
      propsHost?.setReducedMotion?.(reducedMotion);
      updateDockStates();
      paintBackdrop(0.016);
      startBgLoop();
    }

    function applyStudioVisuals(instant) {
      const spec = resolveStudio(presetId, polarity);
      orbHost?.setThemeBg?.(spec.baseBg, Boolean(instant));
      orbHost?.setRimTint?.(spec.rimTint, 0.36, Boolean(instant));
      propsHost?.setEnv?.(spec.propsEnv, Boolean(instant));
      updateDockStates();
      paintBackdrop(0.016);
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
      const spec = PRESET_SPECS[presetId];
      if (!clockAnalog && clockPathEl && typeof spec.defaultClockShape === 'number') {
        clockShapeIdx = spec.defaultClockShape;
        clockPathEl.setAttribute('d', buildClockPath(CLOCK_SHAPES[clockShapeIdx]));
        renderClockFace();
      }
      applyStudioVisuals(!stageEl);
    }

    function setPolarity(nextPol) {
      const normalized = nextPol === 'light' ? 'light' : 'dark';
      if (normalized === polarity) return;
      polarity = normalized;
      applyStudioVisuals(false);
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
      } else {
        refreshLiveStats();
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
      setOrbSkin: (sid, opts) => orbHost?.setSkin?.(sid, opts) || 'classic',
      pokeOrb: () => orbHost?.triggerWhip?.('poke_snap'),
      triggerOrbAction: (name) => orbHost?.playAction?.(name) || false,
      triggerPropSpin: (idx) => propsHost?.triggerShowcaseSpin?.(idx) || null,
      setReducedMotion,
      setSuspended,
      getDebugState() {
        const orbSnap = orbHost?.getSnapshot?.() || null;
        return {
          mounted: Boolean(stageEl && stageEl.isConnected),
          presetId,
          polarity,
          suspended,
          backdropDraws: drawCount,
          clockShape: CLOCK_SHAPES[clockShapeIdx],
          clockAnalog,
          orb: orbHost ? {
            engine: 'v7-verbatim',
            ready: Boolean(orbHost.isReady?.()),
            skinId: orbHost.getSkin?.() || 'classic',
            glError: orbSnap ? orbSnap.glError : 0,
            drawCount: orbHost.getDrawCount?.() ?? 0,
            suspended: Boolean(orbHost.isSuspended?.()),
            velvetAssetsRequested: { ...velvetAssetsRequested },
            snapshot: orbSnap,
          } : null,
          props: propsHost ? {
            engine: 'r21-three-verbatim',
            webgl2: true,
            glError: propsHost.getGlError?.() ?? 0,
            drawCount: propsHost.getDrawCount?.() ?? 0,
            suspended: Boolean(propsHost.isSuspended?.()),
            sculptures: propsHost.getSnapshots?.() || [],
          } : null,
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
