(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeStage) return;

  function addAll(parent, kids) {
    for (let i = 0; i < kids.length; i += 1) parent.appendChild(kids[i]);
    return parent;
  }

  function createHomeStageController(doc, { onPresetSelected } = {}) {
    const hh = mods.homeHelpers || {};
    const ht = mods.homeTheater || {};
    const PRESET_IDS = hh.PRESET_IDS || ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'];
    const PRESET_SPECS = hh.PRESET_SPECS || {};
    const normalizePresetId = hh.normalizePresetId || ((id) => (PRESET_SPECS[id] ? id : 'terracotta'));
    const resolveStudio = hh.resolveStudio;

    const mk = (tag, cls, attrs, text) => {
      const n = doc.createElement(tag);
      if (cls) n.className = cls;
      n.setAttribute('data-ag-prism-theme-pack-owned', '1');
      if (attrs) for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      if (text != null) n.textContent = text;
      return n;
    };
    const sa = (n, k, v) => n?.setAttribute?.(k, String(v));

    const ui = {};
    const eng = { fluid: null, orb: null, props: null, popovers: null, piano: null, clock: null, theater: null, assets: null };
    const st = {
      presetId: 'terracotta', polarity: 'light', skinId: ht.readSavedSkin?.() || 'classic',
      whipTintRgb: [0.32, 0.59, 1.0],
      susp: false, red: false, pageHidden: Boolean(doc?.hidden), dead: false,
      composerFocused: false, mountGen: 0, homeW: 0, usageReqAt: 0, cachedUsageSig: '',
      subIdle: 0, subSwap: 0, resizeObs: null,
      lastTrackX: -999, lastTrackY: -999,
      velvetReq: { pile: false, normal: false },
    };
    let presetBtns = [];
    let skinBtns = [];
    let mountListeners = [];
    const activeTimers = new Set();

    function after(fn, ms) {
      if (typeof root.setTimeout !== 'function') return 0;
      const id = root.setTimeout(() => { activeTimers.delete(id); if (!st.dead) fn(); }, ms);
      activeTimers.add(id);
      return id;
    }

    function clearTimer(id) {
      if (!id) return;
      activeTimers.delete(id);
      root.clearTimeout?.(id);
    }

    function listen(target, type, fn, opts) {
      if (!target || typeof target.addEventListener !== 'function') return;
      target.addEventListener(type, fn, opts);
      mountListeners.push([target, type, fn, opts]);
    }

    function isRailExpanded() {
      const sb = doc?.querySelector?.('[data-testid="sidebar-split"] > div:first-child');
      return (sb?.getBoundingClientRect?.()?.width || 0) > 120;
    }

    function currentStudio() {
      return resolveStudio ? resolveStudio(st.presetId) : null;
    }

    function syncStageAttrs(spec) {
      if (!spec) return;
      const html = doc?.documentElement;
      if (html && html.getAttribute?.('data-ag-borealis-preset') !== st.presetId) sa(html, 'data-ag-borealis-preset', st.presetId);
      if (ui.stage) {
        sa(ui.stage, 'data-env', spec.studioId);
        sa(ui.stage, 'data-drawer', isRailExpanded() ? 'open' : 'closed');
      }
    }

    function syncNativeWhipTint() {
      const pol = currentStudio()?.polarity || st.polarity;
      const rgb = ht.resolveWhipTintRgb ? ht.resolveWhipTintRgb(pol, st.skinId) : (pol === 'dark' ? [1, 1, 1] : [0.32, 0.59, 1.0]);
      st.whipTintRgb = rgb;
      if (ui.whipCanvas?.style) ui.whipCanvas.style.filter = 'none';
      eng.orb?.setWhipTintRgb?.(rgb);
    }

    function paintOnce(host) {
      if (!host || st.dead || doc?.hidden) return;
      try { if (host.isSuspended?.()) { host.setSuspended?.(false); host.setSuspended?.(true); } else host.paintNow?.(); } catch {}
    }

    function snapFrames() {
      if (st.dead || doc?.hidden) return;
      const spec = currentStudio();
      if (spec) eng.fluid?.setPalette?.(spec.fluid, true);
      paintOnce(eng.orb);
      paintOnce(eng.props);
    }

    function setSubtitle(text, holdMs = 3400) {
      if (!ui.subWrap || !ui.sub || st.dead) return;
      clearTimer(st.subIdle);
      clearTimer(st.subSwap);
      st.subIdle = 0;
      st.subSwap = 0;
      if (!text) { sa(ui.subWrap, 'data-idle', 'true'); return; }
      sa(ui.subWrap, 'data-idle', 'false');
      if (ui.sub.textContent && ui.sub.textContent !== text && !st.red && !st.susp) {
        sa(ui.sub, 'data-swapping', 'true');
        st.subSwap = after(() => {
          st.subSwap = 0;
          if (!ui.sub) return;
          ui.sub.textContent = text;
          ui.sub.removeAttribute('data-swapping');
        }, 120);
      } else {
        ui.sub.removeAttribute('data-swapping');
        ui.sub.textContent = text;
      }
      if (holdMs > 0) st.subIdle = after(() => { st.subIdle = 0; sa(ui.subWrap, 'data-idle', 'true'); }, holdMs);
    }

    function getOrbCircle() {
      const rect = ui.orbSlot?.getBoundingClientRect?.();
      if (rect && rect.width > 10) return { cx: rect.left + rect.width * 0.5, cy: rect.top + rect.height * 0.5, r: rect.width * 0.5 };
      const sr = ui.stage?.getBoundingClientRect?.();
      return { cx: (sr?.left || 0) + (sr?.width || 1180) * 0.62, cy: (sr?.top || 0) + (sr?.height || 860) * 0.34, r: 68 };
    }

    function syncExclusionZone() {
      if (!eng.fluid?.setExclusionZone || !ui.orbCanvas) return;
      const r = ui.orbCanvas.getBoundingClientRect?.();
      if (r && r.width > 0 && r.height > 0) {
        eng.fluid.setExclusionZone({ cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5, halfW: r.width * 0.5, halfH: r.height * 0.5 });
      }
    }

    function getPodiumAnchor() {
      const sr = ui.stage?.getBoundingClientRect?.();
      if (!sr || sr.width < 10) return null;
      const orb = getOrbCircle();
      const box = ui.hostHome?.querySelector?.('[data-testid="agent-input-box"]')?.getBoundingClientRect?.();
      return {
        cx: orb.cx - sr.left, cy: orb.cy - sr.top,
        diameter: Math.max(220, Math.min(sr.width < 820 ? 256 : 392, orb.r * 2 * 2.86)),
        composerX: box ? (box.left + box.width * 0.5) - sr.left : sr.width * 0.5,
        composerY: box ? (box.top + box.height * 0.5) - sr.top : sr.height * 0.78,
      };
    }

    function triggerJelly(btn) {
      if (!btn || st.red || st.susp) return;
      btn.removeAttribute('data-jelly');
      void btn.offsetWidth;
      sa(btn, 'data-jelly', 'true');
      after(() => btn.removeAttribute('data-jelly'), 380);
    }

    function updateDockStates() {
      for (let i = 0; i < presetBtns.length; i += 1) sa(presetBtns[i], 'aria-pressed', presetBtns[i].getAttribute('data-preset') === st.presetId);
      const activeSkin = eng.orb?.getSkin?.() || st.skinId || 'classic';
      st.skinId = activeSkin;
      for (let i = 0; i < skinBtns.length; i += 1) sa(skinBtns[i], 'aria-pressed', skinBtns[i].getAttribute('data-skin') === activeSkin);
      const activePop = eng.popovers?.getActive?.() || null;
      sa(ui.qBtn, 'data-expanded', activePop === 'quotas');
      sa(ui.oBtn, 'data-expanded', activePop === 'overview');
      sa(ui.hostHome, 'data-island-open', Boolean(activePop));
      eng.fluid?.setForegroundFocus?.(Boolean(activePop));
      if (activePop) eng.theater?.yieldActivity?.();
    }

    function refreshLiveStats() {
      if (st.dead || !ui.qBtn || !ui.oBtn) return false;
      const pc = mods.prismCompat;
      const snap = pc?.readHomeTelemetry?.() || { quotas: { gemini: null, partner: null }, usage: null };
      const qItems = [];
      if (snap.quotas?.gemini) qItems.push({ dot: 'is-cobalt', label: 'Gemini', value: `${snap.quotas.gemini.pct}%` });
      if (snap.quotas?.partner) qItems.push({ dot: 'is-sage', label: 'Claude', value: `${snap.quotas.partner.pct}%`, sepBefore: qItems.length > 0 });
      ht.fillRuler?.(doc, ui.qBtn, qItems, '配额池');

      const live = snap.usage || pc?.readRealUsageBreakdown?.() || null;
      const liveS = Number(live?.sessions) || 0;
      const liveT = Number(live?.totalTokens ?? live?.tokens ?? live?.total) || 0;
      const hasLive = liveS > 0 || liveT > 0;
      if (liveS > 0 && liveT > 0 && ht.writeCachedUsage) st.cachedUsageSig = ht.writeCachedUsage(liveS, liveT, st.cachedUsageSig);
      const src = hasLive ? { sessions: liveS, totalTokens: liveT } : (ht.readCachedUsage?.() || null);
      const oItems = [];
      const tok = src && src.totalTokens > 0 ? (pc?.formatCompactTokens?.(src.totalTokens) || '') : '';
      if (src && src.sessions > 0) oItems.push({ dot: '', value: String(src.sessions), label: '会话', valFirst: true });
      if (tok) oItems.push({ dot: '', value: tok, label: '', sepBefore: oItems.length > 0 });
      ht.fillRuler?.(doc, ui.oBtn, oItems, '本地脉搏');
      eng.popovers?.refresh?.();
      if (!hasLive) {
        const b = root.__agPrismUsageBridge;
        if (b && typeof b.listSummaries === 'function' && (typeof b.isOnline !== 'function' || b.isOnline()) && Date.now() - st.usageReqAt > 1200) {
          st.usageReqAt = Date.now();
          const g = st.mountGen;
          pc?.requestUsageSummary?.(() => { if (!st.dead && st.mountGen === g) refreshLiveStats(); });
        }
      }
      return hasLive;
    }

    function bindMag(node, maxPx = 6) {
      ht.attachMagnetic6px?.(node, { maxPx, isDisabled: () => st.red || st.susp, listen });
    }

    function buildBottomBar() {
      const bar = mk('div', 'ag-br-home-bar', { 'data-testid': 'borealis-home-dock' });
      ui.qBtn = mk('button', 'ag-br-ruler-btn', { type: 'button', 'data-panel': 'quotas', 'data-testid': 'borealis-home-quotas-btn', 'data-expanded': 'false' });
      ui.qBtn.addEventListener('click', (ev) => { ev.stopPropagation(); triggerJelly(ui.qBtn); eng.popovers?.open?.('quotas'); });
      bindMag(ui.qBtn, 6);

      ui.oBtn = mk('button', 'ag-br-ruler-btn', { type: 'button', 'data-panel': 'overview', 'data-testid': 'borealis-home-overview-btn', 'data-expanded': 'false' });
      ui.oBtn.addEventListener('click', (ev) => { ev.stopPropagation(); triggerJelly(ui.oBtn); eng.popovers?.open?.('overview'); });
      bindMag(ui.oBtn, 6);

      const controls = mk('div', 'ag-br-ruler-controls');
      const presetGroup = mk('div', 'ag-br-home-dock-group');
      for (let i = 0; i < PRESET_IDS.length; i += 1) {
        const pid = PRESET_IDS[i], spec = PRESET_SPECS[pid];
        if (!spec) continue;
        const btn = mk('button', 'ag-br-swatch-btn', { type: 'button', 'data-preset': pid, 'aria-label': `Studio preset ${spec.label}`, title: spec.label });
        btn.style.background = spec.swatch;
        bindMag(btn, 4);
        btn.addEventListener('click', () => {
          const r = btn.getBoundingClientRect?.();
          const ox = r ? Math.round(r.left + r.width * 0.5) : undefined;
          const oy = r ? Math.round(r.top + r.height * 0.5) : undefined;
          setPreset(pid);
          setSubtitle(`已切换至「${spec.label}」画室`);
          onPresetSelected?.(pid, { originX: ox, originY: oy, syncPolarity: true });
        });
        presetBtns.push(btn);
        presetGroup.appendChild(btn);
      }

      const skinGroup = mk('div', 'ag-br-home-dock-group');
      const orbEng = root.__agPrismBorealisOrbEngine;
      const skins = orbEng?.SKINS || {};
      const skinOrder = orbEng?.SKIN_IDS || ['classic', 'aurora', 'mint_sky', 'amber_gold'];
      const swMap = ht.SKIN_SW || {};
      for (let i = 0; i < skinOrder.length; i += 1) {
        const sid = skinOrder[i], sSpec = skins[sid];
        const btn = mk('button', 'ag-br-swatch-btn is-pearl', { type: 'button', 'data-skin': sid, 'aria-label': `Orb skin ${sSpec?.en || sid}`, title: sSpec?.name || sid });
        btn.style.background = sid === 'amber_gold' ? '#f7e86d' : (sSpec?.swatch || swMap[sid] || '#456bd1');
        bindMag(btn, 4);
        btn.addEventListener('click', () => {
          st.skinId = sid;
          ht.writeSavedSkin?.(sid);
          eng.orb?.setSkin?.(sid, { persist: true, instant: st.susp || st.red, fx: !st.susp && !st.red });
          syncNativeWhipTint();
          if (st.susp) paintOnce(eng.orb);
          const orb = getOrbCircle();
          eng.fluid?.triggerRadialPulse?.(orb.cx, orb.cy, 0.78);
          setSubtitle(`极光球已换装「${sSpec?.name || sid}」丝绒皮肤`);
          updateDockStates();
        });
        skinBtns.push(btn);
        skinGroup.appendChild(btn);
      }

      addAll(controls, [presetGroup, mk('span', 'ag-br-group-sep'), skinGroup]);
      addAll(bar, [ui.qBtn, mk('span', 'ag-br-ruler-divider'), ui.oBtn, mk('span', 'ag-br-ruler-divider'), controls]);
      refreshLiveStats();
      return bar;
    }

    function unmount() {
      st.mountGen += 1;
      st.composerFocused = false;
      doc?.documentElement?.removeAttribute?.('data-ag-borealis-home-active');
      for (const id of activeTimers) root.clearTimeout?.(id);
      activeTimers.clear();
      st.subIdle = 0;
      st.subSwap = 0;
      for (const [t, ev, fn, o] of mountListeners) { try { t?.removeEventListener?.(ev, fn, o); } catch {} }
      mountListeners = [];
      if (st.resizeObs) { try { st.resizeObs.disconnect(); } catch {} st.resizeObs = null; }
      for (const k of ['theater', 'clock', 'piano', 'popovers', 'fluid', 'orb', 'props']) { try { eng[k]?.destroy?.(); } catch {} eng[k] = null; }
      try { eng.assets?.revokeFallbacks?.(); } catch {}
      eng.assets = null;
      ui.stage?.remove?.();
      ui.greetWrap?.removeAttribute?.('data-ag-br-home-greeting-wrap');
      ui.wsBar?.removeAttribute?.('data-ag-br-home-ws-bar');
      if (ui.hostHome) {
        for (const a of ['data-ag-br-home-ready', 'data-island-open', 'data-retreating', 'data-prop-hover', 'data-prop-dragging']) ui.hostHome.removeAttribute?.(a);
      }
      for (const k of Object.keys(ui)) ui[k] = null;
      presetBtns = [];
      skinBtns = [];
    }

    function tagAux(homeEl) {
      const inputBox = homeEl.querySelector?.('[data-testid="agent-input-box"]');
      const greeting = homeEl.querySelector?.('[data-testid="home-greeting"]');
      if (greeting && inputBox) {
        let wrap = greeting;
        while (wrap.parentElement && wrap.parentElement !== homeEl && !wrap.parentElement.contains(inputBox)) wrap = wrap.parentElement;
        sa(wrap, 'data-ag-br-home-greeting-wrap', '1');
        ui.greetWrap = wrap;
      }
      let cur = inputBox;
      for (let depth = 0; cur && cur !== homeEl && depth < 4; depth += 1) {
        const prev = cur.previousElementSibling;
        if (prev && prev !== ui.stage && prev !== ui.greetWrap && !prev.classList?.contains?.('ag-cs-home-panel-seat')
          && !prev.querySelector?.('[data-testid="home-greeting"]') && prev.querySelector?.('button, [role="combobox"], select')) {
          sa(prev, 'data-ag-br-home-ws-bar', '1');
          ui.wsBar = prev;
          break;
        }
        cur = cur.parentElement;
      }
      if (!ui.wsBar && inputBox) {
        const kids = inputBox.querySelector?.('.surface-composer-card')?.children || [];
        for (let i = 0; i < kids.length; i += 1) {
          const k = kids[i];
          if (k.querySelector?.('[data-lexical-editor="true"], [contenteditable="true"], textarea')) break;
          if (!k.classList?.contains?.('agy-composer-footer') && k.querySelector?.('button, [role="combobox"]')) {
            sa(k, 'data-ag-br-home-ws-bar', '1');
            ui.wsBar = k;
            break;
          }
        }
      }
    }

    function mount(homeEl) {
      if (st.dead || !homeEl || !resolveStudio) return;
      if (ui.hostHome === homeEl && ui.stage && ui.stage.isConnected) return;
      unmount();
      const gen = ++st.mountGen;
      st.pageHidden = Boolean(doc?.hidden);

      const spec = currentStudio();
      st.polarity = spec.polarity;
      ui.hostHome = homeEl;
      sa(homeEl, 'data-ag-br-home-ready', '1');
      sa(doc?.documentElement, 'data-ag-borealis-home-active', '1');
      sa(doc?.documentElement, 'data-ag-borealis-preset', st.presetId);

      const railOpen = isRailExpanded();
      ui.stage = mk('section', 'ag-br-home-stage-layer', {
        'data-testid': 'borealis-home-stage', 'data-env': spec.studioId, 'data-drawer': railOpen ? 'open' : 'closed',
      });
      ui.bgCanvas = mk('canvas', 'ag-br-home-bg-canvas', { id: 'fluidBgCanvas' });
      ui.surgeCanvas = mk('canvas', 'ag-br-home-surge-canvas');
      ui.propsCanvas = mk('canvas', 'ag-br-home-props-canvas');
      addAll(ui.stage, [ui.bgCanvas, ui.surgeCanvas, ui.propsCanvas]);

      const titleEl = mk('h1', 'ag-br-home-title', { 'aria-label': 'Make it real' });
      if (typeof hh.createWingPianoController === 'function') {
        eng.piano = hh.createWingPianoController(doc, titleEl, {
          getSpec: () => currentStudio(),
          isSuspended: () => st.susp,
          isReduced: () => st.red,
        });
      }
      ui.orbSlot = mk('span', 'ag-br-home-orb-slot', { 'data-testid': 'borealis-home-orb' });
      ui.orbCanvas = mk('canvas', 'ag-br-home-orb-canvas', { id: 'orb', 'aria-label': 'Borealis 3D Velvet Orb' });
      ui.whipCanvas = mk('canvas', 'ag-br-home-whip-canvas');
      ui.orbReset = mk('button', 'ag-br-orb-reset-btn', { type: 'button', 'data-visible': 'false', 'aria-label': 'Reset orb orientation' }, '↺ 回正');
      bindMag(ui.orbReset, 5);
      ui.orbReset.addEventListener('click', (ev) => {
        ev.stopPropagation();
        eng.orb?.resetOrientation?.();
        if (st.susp) paintOnce(eng.orb);
        sa(ui.orbReset, 'data-visible', 'false');
        setSubtitle('3D 丝绒极光球已轻盈回正');
      });
      addAll(ui.orbSlot, [addAll(mk('span', 'ag-br-orb-anchor'), [ui.orbCanvas, ui.whipCanvas]), ui.orbReset]);
      const heroRow = addAll(mk('div', 'ag-br-home-hero'), [titleEl, ui.orbSlot]);

      ui.sub = mk('p', 'ag-br-home-subtitle');
      ui.subWrap = addAll(mk('div', 'ag-br-home-subtitle-wrap', { 'data-idle': 'true' }), [ui.sub]);

      eng.clock = ht.createClockController ? ht.createClockController(doc, {
        isReduced: () => st.red,
        isSuspended: () => st.susp,
        after,
        onInteract(r, isMorph, msg) {
          eng.theater?.yieldActivity?.();
          if (r) {
            eng.fluid?.triggerRadialPulse?.(r.left + r.width * 0.5, r.top + r.height * 0.5, isMorph ? 0.85 : 0.65);
            if (isMorph) eng.fluid?.pulseTypingBeat?.(0.5);
          }
          if (isMorph) eng.props?.gentleLiftAll?.(0.7);
          setSubtitle(msg);
        },
      }) : null;
      eng.clock?.syncPresetDefault?.(spec.defaultClockShape, true);

      const stageKids = [heroRow, ui.subWrap];
      if (eng.clock?.el) stageKids.push(eng.clock.el);
      stageKids.push(buildBottomBar());
      addAll(ui.stage, stageKids);
      homeEl.insertBefore(ui.stage, homeEl.firstChild || null);
      tagAux(homeEl);

      if (typeof mods.createHomeStatsPopoversController === 'function') {
        try {
          eng.popovers = mods.createHomeStatsPopoversController(doc, {
            hostEl: ui.stage,
            getStageCenterX: () => {
              const sr = ui.stage?.getBoundingClientRect?.();
              return sr && sr.width > 10 ? sr.left + sr.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5;
            },
            isReducedMotion: () => st.red || st.susp,
            onStateChange: () => updateDockStates(),
          });
        } catch { eng.popovers = null; }
      }
      const kickUsage = () => {
        if (st.dead || st.mountGen !== gen) return;
        if (!refreshLiveStats()) mods.prismCompat?.requestUsageSummary?.(() => { if (!st.dead && st.mountGen === gen) refreshLiveStats(); });
      };
      kickUsage();
      for (const ms of [220, 620, 1400, 2600, 4200]) after(kickUsage, ms);
      listen(root, 'ag-prism-usage-updated', kickUsage, false);
      listen(root, 'storage', (ev) => { if (!ev?.key || String(ev.key).includes('usage')) kickUsage(); }, false);

      /* Unlock full 1D spring fluid motion: positional captureMode MUST be false! */
      const fluidEng = root.__agPrismBorealisFluidEngine;
      if (fluidEng?.createFluidBackdrop) {
        try {
          eng.fluid = fluidEng.createFluidBackdrop(ui.bgCanvas, ui.surgeCanvas, spec.fluid, false, railOpen, st.susp);
          eng.fluid?.setPodiumAnchorProvider?.(getPodiumAnchor);
          eng.fluid?.setPalette?.(spec.fluid, true);
          eng.fluid?.setReducedMotion?.(st.red);
          eng.fluid?.setSuspended?.(st.susp);
          syncExclusionZone();
        } catch { eng.fluid = null; }
      }

      const alive = () => !st.dead && st.mountGen === gen && Boolean(ui.stage);
      eng.assets = ht.createVelvetAssetLoader ? ht.createVelvetAssetLoader({
        isAlive: alive, after,
        markReq(rel) {
          if (String(rel).includes('pile')) st.velvetReq.pile = true;
          if (String(rel).includes('normal')) st.velvetReq.normal = true;
        },
      }) : null;

      const orbEng = root.__agPrismBorealisOrbEngine;
      if (orbEng?.createBorealisOrbHost) {
        try {
          eng.orb = orbEng.createBorealisOrbHost({
            orbCanvas: ui.orbCanvas, whipCanvas: ui.whipCanvas,
            initialBgHex: spec.baseBg, initialRimTint: spec.rimTint, initialSuspended: st.susp,
            loadAssetUrl: (rel) => eng.assets ? eng.assets.loadAssetUrl(rel) : Promise.reject(new Error('no_asset_loader')),
            onReady() {
              if (st.dead || st.mountGen !== gen || !eng.orb) return;
              const cur = currentStudio();
              if (st.skinId) eng.orb.setSkin?.(st.skinId, { instant: true, persist: false, fx: false });
              eng.orb.setBgHex?.(cur.baseBg, true, false);
              eng.orb.setRimTint?.(cur.rimTint, cur.rimStrength, true);
              syncNativeWhipTint();
              if (st.susp && !doc?.hidden) paintOnce(eng.orb);
              updateDockStates();
            },
            onSkinChange: () => { syncNativeWhipTint(); updateDockStates(); },
            onTiltChange: (tilted) => sa(ui.orbReset, 'data-visible', Boolean(tilted)),
            onRetreatChange: (retreating) => sa(ui.hostHome, 'data-retreating', Boolean(retreating)),
          });
        } catch { eng.orb = null; }
      }

      const propsEng = root.__agPrismBorealisProps3DEngine;
      const hints = ht.PROP_HINTS || {};
      if (propsEng?.createProps3DStage) {
        try {
          eng.props = propsEng.createProps3DStage({
            canvas: ui.propsCanvas, stageEl: homeEl, initialEnv: spec.propsEnv, getOrbCircle, initialSuspended: st.susp,
            interactiveUiSelector: 'button, a, input, select, [role="combobox"], [contenteditable="true"], .ag-br-home-bar, .ag-br-clock, .ag-br-home-orb-slot, .hv4-island-stack, .surface-composer, [data-testid="agent-input-box"], [data-ag-br-home-ws-bar="1"]',
            onDragLook(cx, cy) { eng.orb?.setExternalLookTarget?.(cx, cy); eng.fluid?.setSculptureProximity?.(cx, cy); },
            onSculptureHover(sp) { sa(ui.hostHome, 'data-prop-hover', Boolean(sp)); if (!sp) eng.fluid?.setSculptureProximity?.(null, null); },
            onSculptureTap(sp, x, y) {
              eng.theater?.yieldActivity?.();
              eng.orb?.glanceAt?.(x, y, 760);
              eng.fluid?.triggerRadialPulse?.(x, y, 0.55);
              if (sp?.id && hints[sp.id]) setSubtitle(hints[sp.id], 3200);
            },
            onOrbGraze(cx, cy, sp) {
              eng.orb?.triggerPropBump?.(cx, cy);
              setSubtitle(`${sp?.label || '陶瓷雕塑'} 轻掠极光球安全圈，激起一缕清透张力丝带`, 3400);
            },
          });
          eng.props?.setSafeLeftInset?.(0, true);
          if (st.susp) paintOnce(eng.props);
        } catch { eng.props = null; }
      }

      if (typeof ht.createIdleTheaterController === 'function') {
        eng.theater = ht.createIdleTheaterController(doc, {
          isSuspended: () => st.susp,
          isReduced: () => st.red,
          isBusy: () => Boolean(st.composerFocused || eng.popovers?.getActive?.()),
          spinSculpture: (idx) => eng.props?.triggerShowcaseSpin?.(idx) || null,
          orbLookAt: (x, y) => eng.orb?.setExternalLookTarget?.(x, y),
          orbHappy: () => eng.orb?.setExpression?.('happy', false),
          sweepTitle: (amp, dur) => eng.piano?.triggerSweep?.(amp, dur),
          orbRibbonFlourish: () => { eng.orb?.triggerWhip?.('pet_ribbon', false); eng.orb?.triggerWhip?.('eye_sweep', 1); },
        });
      }

      const fireSend = () => {
        eng.theater?.yieldActivity?.();
        eng.fluid?.triggerSendMorph?.();
        eng.props?.gentleLiftAll?.(1.0);
        if (!st.red && !st.susp && eng.fluid?.triggerSendBreakthrough) {
          const box = ui.hostHome?.querySelector?.('[data-testid="agent-input-box"]')?.getBoundingClientRect?.();
          const ox = box ? box.left + box.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5;
          const oy = box ? box.top + box.height * 0.5 : (Number(root.innerHeight) || 800) * 0.78;
          const targetBg = (currentStudio()?.polarity || st.polarity) === 'dark' ? '#1a1a1d' : '#fafafc';
          eng.fluid.triggerSendBreakthrough(targetBg, ox, oy, () => { eng.fluid?.clearSurge?.(); }, 460);
        }
      };
      const fireRail = (exp) => {
        if (ui.stage) sa(ui.stage, 'data-drawer', exp ? 'open' : 'closed');
        eng.fluid?.triggerRailPushWave?.(exp);
        eng.props?.triggerRailTideWave?.(exp);
      };

      listen(homeEl, 'pointermove', (ev) => {
        if (st.dead || st.susp) return;
        eng.piano?.setPointer?.(ev.clientX, ev.clientY);
        eng.fluid?.setPointer?.(ev.clientX, ev.clientY);
        if (Math.hypot(ev.clientX - st.lastTrackX, ev.clientY - st.lastTrackY) > 6) {
          st.lastTrackX = ev.clientX;
          st.lastTrackY = ev.clientY;
          eng.theater?.yieldActivity?.();
        }
      }, { passive: true });
      listen(homeEl, 'pointerdown', () => { if (!st.dead && !st.susp) eng.theater?.yieldActivity?.(); }, { passive: true });
      listen(homeEl, 'pointerleave', () => { eng.piano?.setPointer?.(null, null); eng.fluid?.setPointer?.(null, null); }, { passive: true });
      listen(homeEl, 'input', (ev) => { if (!st.dead && !st.susp && ev?.target?.closest?.('[data-testid="agent-input-box"]')) { eng.theater?.yieldActivity?.(); eng.fluid?.pulseTypingBeat?.(0.9); eng.piano?.triggerKey?.(1.0); } }, true);
      listen(homeEl, 'focusin', (ev) => { const b = ev?.target?.closest?.('[data-testid="agent-input-box"]'); if (b) { st.composerFocused = true; eng.theater?.yieldActivity?.(); sa(b, 'data-ag-borealis-focused', '1'); eng.fluid?.setComposerActive?.(true); } }, true);
      listen(homeEl, 'focusout', (ev) => { const b = ev?.target?.closest?.('[data-testid="agent-input-box"]'); if (b && !(ev.relatedTarget && b.contains?.(ev.relatedTarget))) { st.composerFocused = false; b.removeAttribute('data-ag-borealis-focused'); eng.fluid?.setComposerActive?.(false); } }, true);
      listen(homeEl, 'keydown', (ev) => {
        if (st.dead || st.susp) return;
        eng.theater?.yieldActivity?.();
        if (!ev.isComposing && ev.key === 'Enter' && !ev.shiftKey && ev?.target?.closest?.('[data-testid="agent-input-box"]')) fireSend();
      }, true);
      listen(homeEl, 'click', (ev) => { if (!st.dead && !st.susp && ev?.target?.closest?.('[data-testid="send-button"], [data-testid="input-send-button"]')) fireSend(); }, true);
      listen(doc, 'click', (ev) => { const tb = !st.dead && !st.susp && ev?.target?.closest?.('[data-testid="sidebar-toggle"], [data-testid="toggle-sidebar-button"]'); if (tb) fireRail(tb.getAttribute('aria-expanded') !== 'true'); }, true);
      listen(root, 'ag-borealis-sidebar-toggle', (ev) => { if (!st.dead && !st.susp) fireRail(Boolean(ev?.detail?.expanded)); }, false);
      listen(doc, 'pointerdown', (ev) => { const t = ev?.target; if (eng.popovers?.getActive?.() && !eng.popovers.contains(t) && !ui.qBtn?.contains?.(t) && !ui.oBtn?.contains?.(t)) eng.popovers.close(); }, true);
      listen(doc, 'keydown', (ev) => { if (ev?.key === 'Escape' && eng.popovers?.getActive?.()) eng.popovers.close(); }, true);
      const onReveal = () => {
        if (st.dead || st.mountGen !== gen) return;
        st.pageHidden = Boolean(doc?.hidden);
        if (st.pageHidden) return;
        eng.clock?.sync?.(false);
        refreshLiveStats();
        syncExclusionZone();
        if (st.susp) snapFrames();
      };
      listen(doc, 'visibilitychange', onReveal, false);
      listen(root, 'focus', onReveal, false);

      if (typeof root.ResizeObserver === 'function') {
        st.homeW = homeEl.getBoundingClientRect?.()?.width || 0;
        st.resizeObs = new root.ResizeObserver((entries) => {
          if (st.dead || st.mountGen !== gen) return;
          const w = entries[0]?.contentRect?.width || 0;
          if (!st.susp && w > 20 && st.homeW > 20 && Math.abs(w - st.homeW) >= 28) fireRail(w < st.homeW);
          if (w > 20) st.homeW = w;
          syncExclusionZone();
          if (st.susp) snapFrames();
          eng.popovers?.syncPosition?.();
        });
        try { st.resizeObs.observe(homeEl); } catch {}
      }

      eng.orb?.setReducedMotion?.(st.red);
      eng.props?.setReducedMotion?.(st.red);
      eng.fluid?.setReducedMotion?.(st.red);
      eng.piano?.snapRest?.();
      updateDockStates();
      if (!st.susp && ht.DEFAULT_SUBTITLE) setSubtitle(ht.DEFAULT_SUBTITLE, 5200);
      after(() => {
        if (st.dead || st.mountGen !== gen || !ui.stage) return;
        tagAux(homeEl);
        syncExclusionZone();
        eng.props?.syncLayout?.();
        if (st.susp) snapFrames();
        eng.popovers?.syncPosition?.();
      }, 160);
    }

    function applyStudio(instant, changed) {
      const spec = currentStudio();
      if (!spec) return;
      syncStageAttrs(spec);
      const snap = Boolean(instant || st.susp || st.red);
      eng.orb?.setBgHex?.(spec.baseBg, snap, !snap);
      eng.orb?.setRimTint?.(spec.rimTint, spec.rimStrength, snap);
      syncNativeWhipTint();
      if (eng.props?.setStudioEnv) eng.props.setStudioEnv(spec.propsEnv, snap);
      else eng.props?.setEnv?.(spec.propsEnv, snap);
      if (snap) {
        eng.fluid?.setPalette?.(spec.fluid, true);
        syncExclusionZone();
        if (st.susp) { paintOnce(eng.orb); paintOnce(eng.props); }
      } else {
        if (changed) eng.props?.gentleLiftAll?.(1.25);
        eng.fluid?.transitionToStudio?.(spec.fluid, false, syncExclusionZone);
      }
      eng.piano?.snapRest?.();
      if (!snap) eng.piano?.triggerSweep?.(0.72, 0.85);
      updateDockStates();
    }

    function setPreset(nextId) {
      const pid = normalizePresetId(nextId);
      if (!PRESET_SPECS[pid]) return;
      const changed = pid !== st.presetId;
      if (!changed && ui.stage) return;
      const hadStage = Boolean(ui.stage);
      st.presetId = pid;
      const spec = currentStudio();
      st.polarity = spec.polarity;
      if (changed && spec.defaultSkin && (hadStage || !ht.readSavedSkin?.())) {
        st.skinId = spec.defaultSkin;
        if (hadStage) ht.writeSavedSkin?.(st.skinId);
        eng.orb?.setSkin?.(st.skinId, { instant: Boolean(!hadStage || st.susp || st.red), persist: hadStage, fx: false });
      }
      eng.clock?.syncPresetDefault?.(spec.defaultClockShape, !hadStage);
      applyStudio(!hadStage, changed);
    }

    function setPolarity(nextPol) {
      const normalized = nextPol === 'light' ? 'light' : 'dark';
      st.polarity = normalized;
      if (ui.stage) syncNativeWhipTint();
    }

    function syncVisibility() {
      if (st.dead) return;
      const html = doc.documentElement;
      const hasHole = html?.getAttribute?.('data-has-browser-hole') === 'true' || Boolean(doc.querySelector?.('[data-has-browser-hole="true"]'));
      const homeEl = doc.querySelector?.('.agy-home');
      if (!homeEl || hasHole) { if (ui.stage) unmount(); return; }
      if (ui.hostHome !== homeEl || !ui.stage) mount(homeEl);
      else { tagAux(homeEl); refreshLiveStats(); }
    }

    function setReducedMotion(flag) {
      st.red = Boolean(flag);
      eng.orb?.setReducedMotion?.(st.red);
      eng.props?.setReducedMotion?.(st.red);
      eng.fluid?.setReducedMotion?.(st.red);
      if (st.red) eng.piano?.snapRest?.();
    }

    function setSuspended(flag) {
      const next = Boolean(flag), wasHidden = st.pageHidden;
      st.pageHidden = Boolean(doc?.hidden);
      if (next === st.susp) {
        if (next && !st.pageHidden && (wasHidden || eng.orb?.getDrawCount?.() === 0 || eng.props?.getDrawCount?.() === 0)) snapFrames();
        return;
      }
      st.susp = next;
      eng.orb?.setSuspended?.(st.susp);
      eng.props?.setSuspended?.(st.susp);
      eng.fluid?.setSuspended?.(st.susp);
      if (st.susp) {
        eng.piano?.stop?.();
        eng.clock?.stopRaf?.();
      }
    }

    return {
      syncVisibility, setPreset, setPolarity, setReducedMotion, setSuspended,
      setOrbSkin: (sid, opts) => {
        st.skinId = sid || 'classic';
        ht.writeSavedSkin?.(st.skinId);
        const res = eng.orb?.setSkin?.(st.skinId, opts) || st.skinId;
        syncNativeWhipTint();
        if (st.susp) paintOnce(eng.orb);
        updateDockStates();
        return res;
      },
      pokeOrb: () => eng.orb?.triggerWhip?.('poke_snap'),
      triggerOrbAction: (name) => eng.orb?.playAction?.(name) || false,
      triggerPropSpin: (idx) => eng.props?.triggerShowcaseSpin?.(idx) || null,
      triggerIdleBeat: (beatIdx) => eng.theater?.triggerIdleBeat?.(beatIdx) || null,
      triggerPianoKeyRipple: (amp) => eng.piano?.triggerKey?.(amp),
      triggerRailPushWave: (expanding) => {
        if (ui.stage) sa(ui.stage, 'data-drawer', expanding ? 'open' : 'closed');
        eng.fluid?.triggerRailPushWave?.(Boolean(expanding));
        eng.props?.triggerRailTideWave?.(Boolean(expanding));
      },
      playReturnBloom() {
        if (st.dead || st.susp || st.red) return;
        eng.fluid?.playReturnBloom?.(560);
        eng.props?.playReturnBloom?.();
        eng.piano?.triggerSweep?.(0.82, 0.9);
      },
      openStatsPopover: (kind) => eng.popovers?.open?.(kind),
      getDebugState() {
        const os = eng.orb?.getSnapshot?.() || null;
        const spec = currentStudio();
        const th = eng.theater?.getStats?.() || { beatCount: 0, lastLabel: null };
        const cs = eng.clock?.getState?.() || { shape: 'Cookie7Sided', analog: false };
        return {
          mounted: Boolean(ui.stage && ui.stage.isConnected), presetId: st.presetId, studioEnv: spec?.studioId || null,
          polarity: spec?.polarity || st.polarity, suspended: st.susp,
          backdropEngine: eng.fluid ? 'fluid-1d-verbatim' : 'none', backdropDraws: eng.fluid?.getDrawCount?.() ?? 0,
          wingCharCount: eng.piano?.getCount?.() ?? 0, activeStatsPopover: eng.popovers?.getActive?.() || null,
          clockShape: cs.shape, clockAnalog: cs.analog,
          idleTheater: th, whipTintRgb: st.whipTintRgb,
          orb: eng.orb ? { engine: 'v7-verbatim', ready: Boolean(eng.orb.isReady?.()), skinId: eng.orb.getSkin?.() || st.skinId, glError: os ? os.glError : 0, drawCount: eng.orb.getDrawCount?.() ?? 0, suspended: Boolean(eng.orb.isSuspended?.()), velvetAssetsRequested: { ...st.velvetReq }, snapshot: os } : null,
          props: eng.props ? { engine: 'r21-three-verbatim', webgl2: true, glError: eng.props.getGlError?.() ?? 0, drawCount: eng.props.getDrawCount?.() ?? 0, suspended: Boolean(eng.props.isSuspended?.()), sculptures: eng.props.getSnapshots?.() || [] } : null,
        };
      },
      destroy() { if (st.dead) return; st.dead = true; unmount(); },
    };
  }

  mods.homeStage = { createHomeStageController, PRESET_IDS: mods.homeHelpers?.PRESET_IDS || ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'] };
})(typeof window !== 'undefined' ? window : globalThis);
