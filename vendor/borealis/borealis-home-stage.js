(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeStage) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];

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
    const hh = mods.homeHelpers;
    const PRESET_IDS = hh?.PRESET_IDS || ['terracotta', 'porcelain', 'lilac_mint', 'deep_night'];
    const PRESET_SPECS = hh?.PRESET_SPECS || {};
    const CLOCK_SHAPES = hh?.CLOCK_SHAPES || ['cookie7', 'clover4', 'softSquare', 'circle'];
    const resolveStudio = hh?.resolveStudio;
    const buildClockPath = hh?.buildClockPath;

    let hostHome = null;
    let stageEl = null;
    let bgCanvas = null;
    let surgeCanvas = null;
    let propsCanvas = null;
    let orbSlotEl = null;
    let orbCanvas = null;
    let whipCanvas = null;
    let fluidHost = null;
    let orbHost = null;
    let propsHost = null;
    let statsPopovers = null;
    let wingPiano = null;
    let homeResizeObs = null;
    let lastHomeWidth = 0;
    let clockBtn = null;
    let clockPathEl = null;
    let clockFaceEl = null;
    let clockTimer = 0;
    let quotasBtn = null;
    let overviewBtn = null;
    let taggedGreetingWrap = null;
    let taggedWsBar = null;
    let presetBtns = [];
    let skinBtns = [];
    let mountListeners = [];

    let presetId = 'terracotta';
    let polarity = 'dark';
    let clockShapeIdx = 0;
    let clockAnalog = false;
    let suspended = false;
    let reducedMotion = false;
    let destroyed = false;
    let velvetAssetsRequested = { pile: false, normal: false };

    function addMountListener(target, type, fn, opts) {
      if (!target || typeof target.addEventListener !== 'function') return;
      target.addEventListener(type, fn, opts);
      mountListeners.push([target, type, fn, opts]);
    }

    function renderClockFace() {
      if (!clockFaceEl) return;
      const now = new Date();
      const hhStr = String(now.getHours()).padStart(2, '0');
      const mmStr = String(now.getMinutes()).padStart(2, '0');
      clockFaceEl.replaceChildren();
      if (!clockAnalog) {
        const tSpan = doc.createElement('span');
        tSpan.className = 'ag-br-clock-time';
        tSpan.textContent = `${hhStr}:${mmStr}`;
        const dSpan = doc.createElement('span');
        dSpan.className = 'ag-br-clock-day';
        dSpan.textContent = WEEKDAYS_ZH[now.getDay()];
        clockFaceEl.appendChild(tSpan);
        clockFaceEl.appendChild(dSpan);
      } else {
        const dial = createSvgEl(doc, 'svg', { viewBox: '0 0 82 82', width: '82', height: '82' });
        const rad = (deg) => ((deg - 90) * Math.PI) / 180;
        const hRad = rad(((now.getHours() % 12) + now.getMinutes() / 60) * 30);
        const mRad = rad((now.getMinutes() + now.getSeconds() / 60) * 6);
        const sRad = rad(now.getSeconds() * 6);
        dial.appendChild(createSvgEl(doc, 'line', {
          x1: '41', y1: '41', x2: (41 + Math.cos(hRad) * 14).toFixed(1), y2: (41 + Math.sin(hRad) * 14).toFixed(1),
          stroke: 'currentColor', 'stroke-width': '5.4', 'stroke-linecap': 'round',
        }));
        dial.appendChild(createSvgEl(doc, 'line', {
          x1: '41', y1: '41', x2: (41 + Math.cos(mRad) * 21).toFixed(1), y2: (41 + Math.sin(mRad) * 21).toFixed(1),
          stroke: 'currentColor', 'stroke-width': '4.0', 'stroke-linecap': 'round', opacity: '0.86',
        }));
        dial.appendChild(createSvgEl(doc, 'circle', {
          cx: (41 + Math.cos(sRad) * 25.5).toFixed(1), cy: (41 + Math.sin(sRad) * 25.5).toFixed(1),
          r: '3.2', fill: 'var(--ag-borealis-home-clock-accent)',
        }));
        dial.appendChild(createSvgEl(doc, 'circle', { cx: '41', cy: '41', r: '3.2', fill: 'currentColor' }));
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
        return { cx: rect.left + rect.width * 0.5, cy: rect.top + rect.height * 0.5, r: rect.width * 0.5 };
      }
      const sr = stageEl?.getBoundingClientRect?.();
      return { cx: (sr?.left || 0) + (sr?.width || 1180) * 0.62, cy: (sr?.top || 0) + (sr?.height || 860) * 0.36, r: 68 };
    }

    function getPodiumAnchor() {
      const sr = stageEl?.getBoundingClientRect?.();
      if (!sr || sr.width < 10) return null;
      const orb = getOrbCircle();
      const box = hostHome?.querySelector?.('[data-testid="agent-input-box"]')?.getBoundingClientRect?.();
      const vw = sr.width;
      const diameter = Math.max(220, Math.min(vw < 820 ? 256 : 392, orb.r * 2 * 2.86));
      return {
        cx: orb.cx - sr.left,
        cy: orb.cy - sr.top,
        diameter,
        composerX: box ? (box.left + box.width * 0.5) - sr.left : vw * 0.5,
        composerY: box ? (box.top + box.height * 0.5) - sr.top : sr.height * 0.78,
      };
    }

    function updateDockStates() {
      for (let i = 0; i < presetBtns.length; i += 1) {
        presetBtns[i].setAttribute('aria-pressed', presetBtns[i].getAttribute('data-preset') === presetId ? 'true' : 'false');
      }
      const activeSkin = orbHost?.getSkin?.() || 'classic';
      for (let i = 0; i < skinBtns.length; i += 1) {
        skinBtns[i].setAttribute('aria-pressed', skinBtns[i].getAttribute('data-skin') === activeSkin ? 'true' : 'false');
      }
      const activePop = statsPopovers?.getActive?.() || null;
      quotasBtn?.setAttribute?.('data-expanded', String(activePop === 'quotas'));
      overviewBtn?.setAttribute?.('data-expanded', String(activePop === 'overview'));
    }

    function populateRulerBtn(btn, items, fallbackLabel) {
      if (!btn) return;
      btn.replaceChildren();
      if (items.length === 0) {
        const lbl = doc.createElement('span');
        lbl.className = 'ag-br-home-stat-lbl';
        lbl.textContent = fallbackLabel;
        btn.appendChild(lbl);
      } else {
        for (let i = 0; i < items.length; i += 1) {
          const it = items[i];
          const seg = doc.createElement('span');
          seg.className = 'ag-br-home-stat-seg';
          if (it.dot) {
            const dot = doc.createElement('span');
            dot.className = `ag-br-home-stat-dot ${it.dot}`;
            seg.appendChild(dot);
          }
          if (it.label) {
            const lbl = doc.createElement('span');
            lbl.className = 'ag-br-home-stat-lbl';
            lbl.textContent = it.label;
            seg.appendChild(lbl);
          }
          const val = doc.createElement('strong');
          val.className = 'ag-br-home-stat-val';
          val.textContent = it.value;
          seg.appendChild(val);
          btn.appendChild(seg);
        }
      }
      const chev = doc.createElement('span');
      chev.className = 'ag-br-ruler-chev';
      chev.textContent = '⌃';
      btn.appendChild(chev);
    }

    function refreshLiveStats() {
      if (destroyed || !quotasBtn || !overviewBtn) return;
      const snap = mods.prismCompat?.readHomeTelemetry?.() || { quotas: { gemini: null, partner: null }, usage: null };
      const qItems = [];
      if (snap.quotas?.gemini) qItems.push({ dot: 'is-cobalt', label: 'Gemini', value: `${snap.quotas.gemini.pct}%` });
      if (snap.quotas?.partner) qItems.push({ dot: 'is-sage', label: 'Claude', value: `${snap.quotas.partner.pct}%` });
      populateRulerBtn(quotasBtn, qItems, '配额池');

      const oItems = [];
      const u = snap.usage;
      if (u && (u.sessions > 0 || u.totalTokens > 0)) {
        const tok = mods.prismCompat?.formatCompactTokens?.(u.totalTokens) || '';
        oItems.push({ dot: '', label: u.sessions > 0 ? `${u.sessions} 会话` : '用量', value: tok || String(u.sessions) });
      }
      populateRulerBtn(overviewBtn, oItems, '本地脉搏');
      statsPopovers?.refresh?.();
    }

    function buildBottomBar() {
      const bar = createEl(doc, 'div', 'ag-br-home-bar');
      bar.setAttribute('data-testid', 'borealis-home-dock');

      const ruler = createEl(doc, 'div', 'ag-br-home-stat-pill');
      quotasBtn = createEl(doc, 'button', 'ag-br-ruler-btn');
      quotasBtn.type = 'button';
      quotasBtn.setAttribute('data-testid', 'borealis-home-quotas-btn');
      quotasBtn.setAttribute('data-expanded', 'false');
      quotasBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        statsPopovers?.open?.('quotas');
      });

      const rSep = createEl(doc, 'span', 'ag-br-home-dock-sep');

      overviewBtn = createEl(doc, 'button', 'ag-br-ruler-btn');
      overviewBtn.type = 'button';
      overviewBtn.setAttribute('data-testid', 'borealis-home-overview-btn');
      overviewBtn.setAttribute('data-expanded', 'false');
      overviewBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        statsPopovers?.open?.('overview');
      });

      ruler.appendChild(quotasBtn);
      ruler.appendChild(rSep);
      ruler.appendChild(overviewBtn);
      bar.appendChild(ruler);

      const dock = createEl(doc, 'div', 'ag-br-home-dock');
      const presetGroup = createEl(doc, 'div', 'ag-br-home-dock-group');
      for (let i = 0; i < PRESET_IDS.length; i += 1) {
        const pid = PRESET_IDS[i];
        const spec = PRESET_SPECS[pid];
        if (!spec) continue;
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
          const orb = getOrbCircle();
          fluidHost?.triggerRadialPulse?.(orb.cx, orb.cy, 0.55);
          updateDockStates();
        });
        skinBtns.push(btn);
        skinGroup.appendChild(btn);
      }
      dock.appendChild(presetGroup);
      dock.appendChild(sep);
      dock.appendChild(skinGroup);
      bar.appendChild(dock);
      refreshLiveStats();
      return bar;
    }

    function unmount() {
      try { wingPiano?.destroy?.(); } catch {}
      wingPiano = null;
      for (const [t, ev, fn, o] of mountListeners) {
        try { t?.removeEventListener?.(ev, fn, o); } catch {}
      }
      mountListeners = [];
      if (homeResizeObs) {
        try { homeResizeObs.disconnect(); } catch {}
        homeResizeObs = null;
      }
      if (clockTimer) {
        root.clearInterval?.(clockTimer);
        clockTimer = 0;
      }
      try { statsPopovers?.destroy?.(); } catch {}
      statsPopovers = null;
      try { fluidHost?.destroy?.(); } catch {}
      fluidHost = null;
      try { orbHost?.destroy?.(); } catch {}
      orbHost = null;
      try { propsHost?.destroy?.(); } catch {}
      propsHost = null;
      stageEl?.remove?.();
      stageEl = null;
      taggedGreetingWrap?.removeAttribute?.('data-ag-br-home-greeting-wrap');
      taggedGreetingWrap = null;
      taggedWsBar?.removeAttribute?.('data-ag-br-home-ws-bar');
      taggedWsBar = null;
      hostHome?.removeAttribute?.('data-ag-br-home-ready');
      hostHome = null;
      bgCanvas = null;
      surgeCanvas = null;
      propsCanvas = null;
      orbSlotEl = null;
      orbCanvas = null;
      whipCanvas = null;
      clockBtn = null;
      clockPathEl = null;
      clockFaceEl = null;
      quotasBtn = null;
      overviewBtn = null;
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
      if (destroyed || !homeEl || !resolveStudio || !buildClockPath) return;
      if (hostHome === homeEl && stageEl && stageEl.isConnected) return;
      unmount();

      hostHome = homeEl;
      hostHome.setAttribute('data-ag-br-home-ready', '1');

      stageEl = createEl(doc, 'section', 'ag-br-home-stage-layer');
      stageEl.setAttribute('data-testid', 'borealis-home-stage');

      bgCanvas = createEl(doc, 'canvas', 'ag-br-home-bg-canvas');
      stageEl.appendChild(bgCanvas);
      surgeCanvas = createEl(doc, 'canvas', 'ag-br-home-surge-canvas');
      stageEl.appendChild(surgeCanvas);
      propsCanvas = createEl(doc, 'canvas', 'ag-br-home-props-canvas');
      stageEl.appendChild(propsCanvas);

      /* Centerpiece Hero Lockup: 10-letter 6-axis Piano Ripple "Make it real" + Verbatim 7.0 Orb */
      const heroRow = createEl(doc, 'div', 'ag-br-home-hero');
      const titleEl = createEl(doc, 'h1', 'ag-br-home-title');
      titleEl.setAttribute('aria-label', 'Make it real');
      if (typeof hh?.createWingPianoController === 'function') {
        wingPiano = hh.createWingPianoController(doc, titleEl, {
          getSpec: () => resolveStudio(presetId, polarity),
          isSuspended: () => suspended,
          isReduced: () => reducedMotion,
        });
      }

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
        const r = clockBtn.getBoundingClientRect?.();
        if (r) fluidHost?.triggerRadialPulse?.(r.left + r.width * 0.5, r.top + r.height * 0.5, 0.55);
      });
      clockBtn.addEventListener('dblclick', (event) => {
        event.preventDefault();
        clockAnalog = !clockAnalog;
        renderClockFace();
        const r = clockBtn.getBoundingClientRect?.();
        if (r) fluidHost?.triggerRadialPulse?.(r.left + r.width * 0.5, r.top + r.height * 0.5, 0.72);
      });
      stageEl.appendChild(clockBtn);
      renderClockFace();
      if (typeof root.setInterval === 'function') {
        clockTimer = root.setInterval(() => {
          if (!suspended && !destroyed) renderClockFace();
        }, 1000);
      }

      /* Bottom Delicate Micro-Dock + Real-Data Floating Dual Stats Islands */
      stageEl.appendChild(buildBottomBar());
      homeEl.insertBefore(stageEl, homeEl.firstChild || null);
      tagHomeAuxiliaryNodes(homeEl);

      if (typeof mods.createHomeStatsPopoversController === 'function') {
        try {
          statsPopovers = mods.createHomeStatsPopoversController(doc, {
            hostEl: stageEl,
            getStageCenterX: () => {
              const sr = stageEl?.getBoundingClientRect?.();
              return sr && sr.width > 10 ? sr.left + sr.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5;
            },
            isReducedMotion: () => reducedMotion || suspended,
            onStateChange: () => updateDockStates(),
          });
        } catch {
          statsPopovers = null;
        }
      }
      mods.prismCompat?.requestUsageSummary?.(() => refreshLiveStats());

      /* Boot Verbatim 1D Spring Flat Fluid Backdrop Engine */
      const activeSpec = resolveStudio(presetId, polarity);
      const fluidEng = root.__agPrismBorealisFluidEngine;
      if (fluidEng && typeof fluidEng.createFluidBackdrop === 'function') {
        try {
          fluidHost = fluidEng.createFluidBackdrop(bgCanvas, surgeCanvas, activeSpec.fluid, { reducedMotion });
          fluidHost?.setPodiumAnchorProvider?.(getPodiumAnchor);
          fluidHost?.setSuspended?.(suspended);
        } catch {
          fluidHost = null;
        }
      }

      /* Boot 100% Verbatim 7.0 Borealis Orb & R21 Three.js 4-Sculpture Engines */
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
              return bridge && typeof bridge.loadAssetObjectUrl === 'function'
                ? bridge.loadAssetObjectUrl(rel, 'borealis')
                : Promise.reject(new Error('no_asset_bridge'));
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
            interactiveUiSelector: 'button, a, input, select, [role="combobox"], [contenteditable="true"], .ag-br-home-bar, .ag-br-clock, .ag-br-home-orb-slot, .hv4-island-stack, .surface-composer, [data-testid="agent-input-box"]',
            onDragLook(cx, cy) { orbHost?.setExternalLookTarget?.(cx, cy); },
            onSculptureHover() {},
            onSculptureTap(_spec, x, y) {
              orbHost?.glanceAt?.(x, y, 760);
              fluidHost?.triggerRadialPulse?.(x, y, 0.5);
            },
            onOrbGraze(cx, cy) { orbHost?.triggerPropBump?.(cx, cy); },
          });
        } catch {
          propsHost = null;
        }
      }

      /* Interactive Listeners: Pointer Parallax, Typing Piano Ripple + Fluid Beat, Sidebar Push Wave & Popover Dismissal */
      addMountListener(homeEl, 'pointermove', (ev) => {
        if (destroyed || suspended) return;
        wingPiano?.setPointer?.(ev.clientX, ev.clientY);
        fluidHost?.setPointer?.(ev.clientX, ev.clientY);
      }, { passive: true });

      addMountListener(homeEl, 'pointerleave', () => {
        wingPiano?.setPointer?.(null, null);
        fluidHost?.setPointer?.(null, null);
      }, { passive: true });

      addMountListener(homeEl, 'input', (ev) => {
        if (destroyed || suspended) return;
        if (!ev?.target?.closest?.('[data-testid="agent-input-box"]')) return;
        fluidHost?.pulseTypingBeat?.(0.9);
        wingPiano?.triggerKey?.(1.0);
      }, true);

      addMountListener(doc, 'click', (ev) => {
        if (destroyed || suspended) return;
        const t = ev?.target;
        const toggleBtn = t && typeof t.closest === 'function'
          ? t.closest('[data-testid="sidebar-toggle"], [data-testid="toggle-sidebar-button"]')
          : null;
        if (toggleBtn) {
          const expandedNow = toggleBtn.getAttribute('aria-expanded') === 'true';
          fluidHost?.triggerRailPushWave?.(!expandedNow);
        }
      }, true);

      addMountListener(doc, 'pointerdown', (ev) => {
        if (!statsPopovers || !statsPopovers.getActive?.()) return;
        const t = ev?.target;
        if (statsPopovers.contains(t) || quotasBtn?.contains?.(t) || overviewBtn?.contains?.(t)) return;
        statsPopovers.close();
      }, true);

      addMountListener(doc, 'keydown', (ev) => {
        if (ev?.key === 'Escape' && statsPopovers?.getActive?.()) statsPopovers.close();
      }, true);

      if (typeof root.ResizeObserver === 'function') {
        lastHomeWidth = homeEl.getBoundingClientRect?.()?.width || 0;
        homeResizeObs = new root.ResizeObserver((entries) => {
          if (destroyed || suspended) return;
          const w = entries[0]?.contentRect?.width || 0;
          if (w > 20 && lastHomeWidth > 20 && Math.abs(w - lastHomeWidth) >= 28) {
            fluidHost?.triggerRailPushWave?.(w < lastHomeWidth);
          }
          if (w > 20) lastHomeWidth = w;
          statsPopovers?.syncPosition?.();
        });
        try { homeResizeObs.observe(homeEl); } catch {}
      }

      orbHost?.setReducedMotion?.(reducedMotion);
      propsHost?.setReducedMotion?.(reducedMotion);
      fluidHost?.setReducedMotion?.(reducedMotion);
      wingPiano?.snapRest?.();
      updateDockStates();
    }

    function applyStudioVisuals(instant) {
      if (!resolveStudio) return;
      const spec = resolveStudio(presetId, polarity);
      orbHost?.setThemeBg?.(spec.baseBg, Boolean(instant));
      orbHost?.setRimTint?.(spec.rimTint, 0.36, Boolean(instant));
      propsHost?.setEnv?.(spec.propsEnv, Boolean(instant));
      if (instant) fluidHost?.setPalette?.(spec.fluid, true);
      else fluidHost?.transitionToStudio?.(spec.fluid, false);
      wingPiano?.snapRest?.();
      if (!instant) wingPiano?.triggerSweep?.(0.75, 0.85);
      updateDockStates();
    }

    function setPreset(nextId) {
      if (!PRESET_SPECS[nextId]) return;
      presetId = nextId;
      const spec = PRESET_SPECS[presetId];
      if (!clockAnalog && clockPathEl && buildClockPath && typeof spec.defaultClockShape === 'number') {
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
      if (hostHome !== homeEl || !stageEl) mount(homeEl);
      else refreshLiveStats();
    }

    function setReducedMotion(flag) {
      reducedMotion = Boolean(flag);
      orbHost?.setReducedMotion?.(reducedMotion);
      propsHost?.setReducedMotion?.(reducedMotion);
      fluidHost?.setReducedMotion?.(reducedMotion);
      if (reducedMotion) wingPiano?.snapRest?.();
    }

    function setSuspended(flag) {
      const next = Boolean(flag);
      if (next === suspended) return;
      suspended = next;
      orbHost?.setSuspended?.(suspended);
      propsHost?.setSuspended?.(suspended);
      fluidHost?.setSuspended?.(suspended);
      if (suspended) wingPiano?.stop?.();
    }

    return {
      syncVisibility,
      setPreset,
      setPolarity,
      setOrbSkin: (sid, opts) => orbHost?.setSkin?.(sid, opts) || 'classic',
      pokeOrb: () => orbHost?.triggerWhip?.('poke_snap'),
      triggerOrbAction: (name) => orbHost?.playAction?.(name) || false,
      triggerPropSpin: (idx) => propsHost?.triggerShowcaseSpin?.(idx) || null,
      triggerPianoKeyRipple: (amp) => wingPiano?.triggerKey?.(amp),
      triggerRailPushWave: (expanding) => fluidHost?.triggerRailPushWave?.(Boolean(expanding)),
      playReturnBloom() {
        if (destroyed || suspended || reducedMotion) return;
        fluidHost?.playReturnBloom?.(560);
        wingPiano?.triggerSweep?.(0.82, 0.9);
      },
      openStatsPopover: (kind) => statsPopovers?.open?.(kind),
      setReducedMotion,
      setSuspended,
      getDebugState() {
        const orbSnap = orbHost?.getSnapshot?.() || null;
        return {
          mounted: Boolean(stageEl && stageEl.isConnected),
          presetId,
          polarity,
          suspended,
          backdropEngine: fluidHost ? 'fluid-1d-verbatim' : 'none',
          backdropDraws: fluidHost?.getDrawCount?.() ?? 0,
          wingCharCount: wingPiano?.getCount?.() ?? 0,
          activeStatsPopover: statsPopovers?.getActive?.() || null,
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

  mods.homeStage = { createHomeStageController, PRESET_IDS: mods.homeHelpers?.PRESET_IDS || ['terracotta', 'porcelain', 'lilac_mint', 'deep_night'] };
})(typeof window !== 'undefined' ? window : globalThis);
