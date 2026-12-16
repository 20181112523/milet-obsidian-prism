(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeStage) return;

  const addAll = (p, kids) => { for (const k of kids) p.appendChild(k); return p; };

  function createHomeStageController(doc, { onPresetSelected } = {}) {
    const hh = mods.homeHelpers || {}, ht = mods.homeTheater || {};
    const PRESET_IDS = hh.PRESET_IDS || ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'], PRESET_SPECS = hh.PRESET_SPECS || {};
    const normalizePresetId = hh.normalizePresetId || ((id) => (PRESET_SPECS[id] ? id : 'terracotta')), resolveStudio = hh.resolveStudio;
    const T = (s) => `[data-testid="${s}"]`, qs = (n, s) => n?.querySelector?.(s) || null, sa = (n, k, v) => n?.setAttribute?.(k, String(v)), ga = (n, k) => n?.getAttribute?.(k) || '', ra = (n, k) => n?.removeAttribute?.(k), rect = (n) => n?.getBoundingClientRect?.() || null;
      const mk = (t, c, a, txt) => { const n = doc.createElement(t); if (c) n.className = c; sa(n, 'data-ag-prism-theme-pack-owned', '1'); if (a) for (const [k, v] of Object.entries(a)) sa(n, k, v); if (txt != null) n.textContent = txt; return n; };

    const ui = {}, eng = { fluid: null, orb: null, props: null, popovers: null, piano: null, clock: null, theater: null, assets: null, intro: null, inspire: null, jelly: null, gaze: null };
    const st = {
      presetId: 'terracotta', polarity: 'light', skinId: ht.readSavedSkin?.() || 'classic', whipTintRgb: [0.32, 0.59, 1.0],
      susp: false, extSusp: false, visSusp: false, red: false, extRed: false, pageHidden: Boolean(doc?.hidden), dead: false,
      composerFocused: false, companionFocused: false, navigatingOut: false, introComposerReady: false,
      mountGen: 0, homeW: 0, usageReqAt: 0, lastSendAt: 0, cachedUsageSig: '', subIdle: 0, subSwap: 0,
      resizeObs: null, lastTrackX: -999, lastTrackY: -999, velvetReq: { pile: false, normal: false },
    };
    let presetBtns = [], skinBtns = [], mountListeners = [];
    const activeTimers = new Set();

    const after = (fn, ms) => { if (typeof root.setTimeout !== 'function') return 0; const id = root.setTimeout(() => { activeTimers.delete(id); if (!st.dead) fn(); }, ms); activeTimers.add(id); return id; };
    const clearTimer = (id) => { if (id) { activeTimers.delete(id); root.clearTimeout?.(id); } };
    const listen = (t, ev, fn, o) => { if (t?.addEventListener) { t.addEventListener(ev, fn, o); mountListeners.push([t, ev, fn, o]); } };
    const getRail = () => qs(doc, `${T('sidebar-split')} > div:first-child`), getInputBox = () => qs(ui.hostHome, T('agent-input-box'));
    const isRailExpanded = () => (rect(getRail())?.width || 0) > 120, currentStudio = () => (resolveStudio ? resolveStudio(st.presetId) : null);
    const resolveReduced = () => { const h = doc?.documentElement; return Boolean(st.extRed || (h && (ga(h, 'data-ag-borealis-motion') === 'off' || ga(h, 'data-ag-cs-motion') === 'off' || ga(h, 'data-ag-cs-perf-mode') === 'performance'))); };
    const pushReducedMotion = () => { st.red = resolveReduced(); eng.fluid?.setReducedMotion?.(st.red); eng.orb?.setReducedMotion?.(st.red); eng.props?.setReducedMotion?.(st.red); };
    const syncStageAttrs = (s) => { if (!s) return; const h = doc?.documentElement; if (h && ga(h, 'data-ag-borealis-preset') !== st.presetId) sa(h, 'data-ag-borealis-preset', st.presetId); if (ui.stage) { sa(ui.stage, 'data-env', s.studioId); sa(ui.stage, 'data-drawer', isRailExpanded() ? 'open' : 'closed'); } };
    function syncNativeWhipTint() {
      const pol = currentStudio()?.polarity || st.polarity;
      st.whipTintRgb = ht.resolveWhipTintRgb ? ht.resolveWhipTintRgb(pol, st.skinId) : (pol === 'dark' ? [1, 1, 1] : [0.32, 0.59, 1.0]);
      if (ui.whipCanvas?.style) ui.whipCanvas.style.filter = 'none';
      eng.orb?.setWhipTintRgb?.(st.whipTintRgb);
    }
    const paintOnce = (h) => { if (!h || st.dead || doc?.hidden) return; try { if (h.isSuspended?.()) { h.setSuspended?.(false); h.setSuspended?.(true); } else h.paintNow?.(); } catch {} };
    const snapFrames = () => { if (st.dead || doc?.hidden) return; const s = currentStudio(); if (s) eng.fluid?.setPalette?.(s.fluid, true); paintOnce(eng.orb); paintOnce(eng.props); };
    function setSubtitle(text, holdMs = 3400) {
      if (!ui.subWrap || !ui.sub || st.dead) return;
      clearTimer(st.subIdle); clearTimer(st.subSwap); st.subIdle = st.subSwap = 0;
      if (!text) return sa(ui.subWrap, 'data-idle', 'true');
      sa(ui.subWrap, 'data-idle', 'false');
      if (ui.sub.textContent && ui.sub.textContent !== text && !st.red && !st.susp) {
        sa(ui.sub, 'data-swapping', 'true');
        st.subSwap = after(() => { st.subSwap = 0; if (!ui.sub) return; ui.sub.textContent = text; ra(ui.sub, 'data-swapping'); }, 120);
      } else { ra(ui.sub, 'data-swapping'); ui.sub.textContent = text; }
      if (holdMs > 0) st.subIdle = after(() => { st.subIdle = 0; sa(ui.subWrap, 'data-idle', 'true'); }, holdMs);
    }
    const restoreIdleSubtitle = () => { if (st.composerFocused && ht.FOCUS_SUBTITLE) setSubtitle(ht.FOCUS_SUBTITLE, 0); else if (ht.DEFAULT_SUBTITLE) setSubtitle(ht.DEFAULT_SUBTITLE, 3400); };
    const getOrbCircle = () => { const r = rect(ui.orbSlot); if (r && r.width > 10) return { cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5, r: r.width * 0.5 }; const sr = rect(ui.stage); return { cx: (sr?.left || 0) + (sr?.width || 1180) * 0.62, cy: (sr?.top || 0) + (sr?.height || 860) * 0.34, r: 68 }; };
    const syncExclusionZone = () => { if (!eng.fluid?.setExclusionZone || !ui.orbCanvas) return; const r = rect(ui.orbCanvas); if (r && r.width > 0 && r.height > 0) eng.fluid.setExclusionZone({ cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5, halfW: r.width * 0.5, halfH: r.height * 0.5 }); };
    const syncInspire = () => { if (!eng.inspire || !ui.stage) return; const b = getInputBox(); eng.inspire.syncPosition(ui.stage, b, ui.bar); eng.inspire.syncBloom({ introReady: st.introComposerReady, islandOpen: Boolean(eng.popovers?.getActive?.()), hasPayload: ht.hasComposerPayload ? ht.hasComposerPayload(b) : false, focused: st.composerFocused }); };
    const getPodiumAnchor = () => { const sr = rect(ui.stage); if (!sr || sr.width < 10) return null; const o = getOrbCircle(), b = rect(getInputBox()); return { cx: o.cx - sr.left, cy: o.cy - sr.top, diameter: Math.max(220, Math.min(sr.width < 820 ? 256 : 392, o.r * 2 * 2.86)), composerX: b ? (b.left + b.width * 0.5) - sr.left : sr.width * 0.5, composerY: b ? (b.top + b.height * 0.5) - sr.top : sr.height * 0.78 }; };
    const triggerJelly = (btn) => { if (!btn || st.red || st.susp) return; ra(btn, 'data-jelly'); void btn.offsetWidth; sa(btn, 'data-jelly', 'true'); after(() => ra(btn, 'data-jelly'), 380); };
    function updateDockStates() {
      for (const b of presetBtns) sa(b, 'aria-pressed', ga(b, 'data-preset') === st.presetId);
      st.skinId = eng.orb?.getSkin?.() || st.skinId || 'classic';
      for (const b of skinBtns) sa(b, 'aria-pressed', ga(b, 'data-skin') === st.skinId);
      const ap = eng.popovers?.getActive?.() || null;
      sa(ui.qBtn, 'data-expanded', ap === 'quotas'); sa(ui.oBtn, 'data-expanded', ap === 'overview'); sa(ui.hostHome, 'data-island-open', Boolean(ap));
      eng.fluid?.setForegroundFocus?.(Boolean(ap)); syncInspire();
      if (ap) {
        eng.theater?.yieldActivity?.();
        const fA = () => { if (st.dead || eng.popovers?.getActive?.() !== ap) return; const a = eng.popovers?.getTopCenterAnchor?.(); if (a) eng.gaze?.setSource?.('popover', a.x, a.y); };
        if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(fA); else fA();
      } else eng.gaze?.setSource?.('popover', null, null);
    }

    const pushRailWave = (exp) => {
      const x = Boolean(exp);
      if (ui.stage) sa(ui.stage, 'data-drawer', x ? 'open' : 'closed');
      eng.jelly?.trigger?.(x); eng.fluid?.triggerRailPushWave?.(x); eng.props?.triggerRailTideWave?.(x); eng.piano?.invalidateLayout?.();
      if (!st.red && !st.susp && !st.navigatingOut) eng.gaze?.triggerRailGlance?.(x, getOrbCircle());
    };
    function refreshLiveStats() {
      if (st.dead || !ui.qBtn || !ui.oBtn) return false;
      const pc = mods.prismCompat, snap = pc?.readHomeTelemetry?.() || { quotas: {}, usage: null }, qI = [], oI = [];
      if (snap.quotas?.gemini) qI.push({ dot: 'is-cobalt', label: 'Gemini', value: `${snap.quotas.gemini.pct}%` });
      if (snap.quotas?.partner) qI.push({ dot: 'is-sage', label: 'Claude', value: `${snap.quotas.partner.pct}%`, sepBefore: qI.length > 0 });
      const qCh = ht.fillRuler?.(doc, ui.qBtn, qI, '配额池'), live = snap.usage || pc?.readRealUsageBreakdown?.() || null;
      const lS = Number(live?.sessions) || 0, lT = Number(live?.totalTokens ?? live?.tokens ?? live?.total) || 0, hasLive = lS > 0 || lT > 0;
      if (lS > 0 && lT > 0 && ht.writeCachedUsage) st.cachedUsageSig = ht.writeCachedUsage(lS, lT, st.cachedUsageSig);
      const src = hasLive ? { sessions: lS, totalTokens: lT } : (ht.readCachedUsage?.() || null), tok = src && src.totalTokens > 0 ? (pc?.formatCompactTokens?.(src.totalTokens) || '') : '';
      if (src && src.sessions > 0) oI.push({ dot: '', value: String(src.sessions), label: '会话', valFirst: true });
      if (tok) oI.push({ dot: '', value: tok, label: '', sepBefore: oI.length > 0 });
      const oCh = ht.fillRuler?.(doc, ui.oBtn, oI, '本地脉搏');
      if (qCh !== false || oCh !== false || eng.popovers?.getActive?.()) eng.popovers?.refresh?.();
      if (!hasLive) {
        const b = root.__agPrismUsageBridge;
        if (b?.listSummaries && (typeof b.isOnline !== 'function' || b.isOnline()) && Date.now() - st.usageReqAt > 1200) {
          st.usageReqAt = Date.now(); const g = st.mountGen;
          pc?.requestUsageSummary?.(() => { if (!st.dead && st.mountGen === g) refreshLiveStats(); });
        }
      }
      return hasLive;
    }

    const bindMag = (node, maxPx = 6) => ht.attachMagnetic6px?.(node, { maxPx, isDisabled: () => st.red || st.susp, listen });

    function buildBottomBar() {
      const bar = mk('div', 'ag-br-home-bar', { 'data-testid': 'borealis-home-dock' });
      const mkRulerBtn = (p) => { const b = mk('button', 'ag-br-ruler-btn', { type: 'button', 'data-panel': p, 'data-testid': `borealis-home-${p}-btn`, 'data-expanded': 'false' }); b.addEventListener('click', (ev) => { ev.stopPropagation(); triggerJelly(b); eng.popovers?.open?.(p); }); bindMag(b, 6); return b; };
      ui.qBtn = mkRulerBtn('quotas'); ui.oBtn = mkRulerBtn('overview');
      const controls = mk('div', 'ag-br-ruler-controls'), presetGroup = mk('div', 'ag-br-home-dock-group');
      for (const pid of PRESET_IDS) {
        const spec = PRESET_SPECS[pid]; if (!spec) continue;
        const btn = mk('button', 'ag-br-swatch-btn', { type: 'button', 'data-preset': pid, 'aria-label': `Studio preset ${spec.label}`, title: spec.label });
        btn.style.background = spec.swatch; bindMag(btn, 4);
        btn.addEventListener('click', () => { const r = rect(btn); setPreset(pid); setSubtitle(`已切换至「${spec.label}」画室`); onPresetSelected?.(pid, { originX: r ? Math.round(r.left + r.width * 0.5) : undefined, originY: r ? Math.round(r.top + r.height * 0.5) : undefined, syncPolarity: true }); });
        presetBtns.push(btn); presetGroup.appendChild(btn);
      }
      const skinGroup = mk('div', 'ag-br-home-dock-group'), orbEng = root.__agPrismBorealisOrbEngine;
      const skins = orbEng?.SKINS || {}, skinOrder = orbEng?.SKIN_IDS || ['classic', 'aurora', 'mint_sky', 'amber_gold'], swMap = ht.SKIN_SW || {};
      for (const sid of skinOrder) {
        const sSpec = skins[sid], btn = mk('button', 'ag-br-swatch-btn is-pearl', { type: 'button', 'data-skin': sid, 'aria-label': `Orb skin ${sSpec?.en || sid}`, title: sSpec?.name || sid });
        btn.style.background = sid === 'amber_gold' ? '#f7e86d' : (sSpec?.swatch || swMap[sid] || '#456bd1'); bindMag(btn, 4);
        btn.addEventListener('click', () => {
          st.skinId = sid; ht.writeSavedSkin?.(sid); eng.orb?.setSkin?.(sid, { persist: true, instant: st.susp || st.red, fx: !st.susp && !st.red });
          syncNativeWhipTint(); if (st.susp) paintOnce(eng.orb); const o = getOrbCircle(); eng.fluid?.triggerRadialPulse?.(o.cx, o.cy, 0.78);
          setSubtitle(`极光球已换装「${sSpec?.name || sid}」丝绒皮肤`); updateDockStates();
        });
        skinBtns.push(btn); skinGroup.appendChild(btn);
      }
      addAll(controls, [presetGroup, mk('span', 'ag-br-group-sep'), skinGroup]);
      addAll(bar, [ui.qBtn, mk('span', 'ag-br-ruler-divider'), ui.oBtn, mk('span', 'ag-br-ruler-divider'), controls]);
      ui.bar = bar; refreshLiveStats(); return bar;
    }

    function unmount() {
      st.mountGen += 1; st.composerFocused = st.companionFocused = st.navigatingOut = st.introComposerReady = false;
      ra(doc?.documentElement, 'data-ag-borealis-home-active');
      for (const id of activeTimers) root.clearTimeout?.(id); activeTimers.clear(); st.subIdle = st.subSwap = 0;
      for (const [t, ev, fn, o] of mountListeners) { try { t?.removeEventListener?.(ev, fn, o); } catch {} } mountListeners = [];
      if (st.resizeObs) { try { st.resizeObs.disconnect(); } catch {} st.resizeObs = null; }
      try { eng.gaze?.clearAll?.(); } catch {} eng.gaze = null;
      for (const k of ['intro', 'jelly', 'inspire', 'theater', 'clock', 'piano', 'popovers', 'fluid', 'orb', 'props']) { try { eng[k]?.destroy?.(); } catch {} eng[k] = null; }
      try { eng.assets?.revokeFallbacks?.(); } catch {} eng.assets = null;
      ui.stage?.remove?.(); ht.clearHomeAuxDom?.(ui);
      if (ui.hostHome) for (const a of ['data-ag-br-home-ready', 'data-island-open', 'data-retreating', 'data-prop-hover', 'data-prop-dragging']) ra(ui.hostHome, a);
      for (const k of Object.keys(ui)) ui[k] = null; presetBtns = []; skinBtns = [];
    }
    const syncFocusAttr = (box, on) => { const c = qs(box, '.surface-composer-card') || qs(ui.hostHome, '.surface-composer-card'); for (const el of [box, c]) if (el) { if (on) sa(el, 'data-ag-borealis-focused', '1'); else ra(el, 'data-ag-borealis-focused'); } };

    function mount(homeEl) {
      if (st.dead || !homeEl || !resolveStudio || (ui.hostHome === homeEl && ui.stage?.isConnected)) return;
      unmount();
      const gen = ++st.mountGen, spec = currentStudio(), railOpen = isRailExpanded();
      st.pageHidden = Boolean(doc?.hidden); st.polarity = spec.polarity; st.red = resolveReduced(); ui.hostHome = homeEl;
      sa(homeEl, 'data-ag-br-home-ready', '1'); sa(doc?.documentElement, 'data-ag-borealis-home-active', '1'); sa(doc?.documentElement, 'data-ag-borealis-preset', st.presetId);
      ui.stage = mk('section', 'ag-br-home-stage-layer', { 'data-testid': 'borealis-home-stage', 'data-env': spec.studioId, 'data-drawer': railOpen ? 'open' : 'closed' });
      ui.bgCanvas = mk('canvas', 'ag-br-home-bg-canvas', { id: 'fluidBgCanvas' });
      ui.surgeCanvas = mk('canvas', 'ag-br-home-surge-canvas'); ui.propsCanvas = mk('canvas', 'ag-br-home-props-canvas');
      addAll(ui.stage, [ui.bgCanvas, ui.surgeCanvas, ui.propsCanvas]);
      eng.jelly = ht.createHomeRailJellyController?.(doc, { getStage: () => ui.stage, isReduced: () => st.red, isSuspended: () => st.susp, onStep() { syncExclusionZone(); eng.popovers?.syncPosition?.(); syncInspire(); } }) || null;
      if (eng.jelly?.el) ui.stage.appendChild(eng.jelly.el);
      eng.gaze = ht.createOrbGazeController?.({ applyTarget: (x, y) => eng.orb?.setExternalLookTarget?.(x, y) }) || null;
      const titleEl = mk('h1', 'ag-br-home-title', { 'aria-label': 'Make it real' });
      if (typeof hh.createWingPianoController === 'function') eng.piano = hh.createWingPianoController(doc, titleEl, { getSpec: () => currentStudio(), isSuspended: () => st.susp, isReduced: () => st.red });
      ui.orbSlot = mk('span', 'ag-br-home-orb-slot', { 'data-testid': 'borealis-home-orb' });
      ui.orbCanvas = mk('canvas', 'ag-br-home-orb-canvas', { id: 'orb', 'aria-label': 'Borealis 3D Velvet Orb' });
      ui.whipCanvas = mk('canvas', 'ag-br-home-whip-canvas');
      ui.orbReset = mk('button', 'ag-br-orb-reset-btn', { type: 'button', 'data-visible': 'false', 'aria-label': 'Reset orb orientation' }, '↺ 回正');
      bindMag(ui.orbReset, 5);
      ui.orbReset.addEventListener('click', (ev) => { ev.stopPropagation(); eng.orb?.resetOrientation?.(); if (st.susp) paintOnce(eng.orb); sa(ui.orbReset, 'data-visible', 'false'); setSubtitle('3D 丝绒极光球已轻盈回正'); });
      ui.orbDrop = addAll(mk('span', 'ag-br-orb-drop'), [addAll(mk('span', 'ag-br-orb-anchor'), [ui.orbCanvas, ui.whipCanvas]), ui.orbReset]);
      ui.orbSlot.appendChild(ui.orbDrop);
      const heroRow = addAll(mk('div', 'ag-br-home-hero'), [titleEl, ui.orbSlot]);
      ui.sub = mk('p', 'ag-br-home-subtitle'); ui.subWrap = addAll(mk('div', 'ag-br-home-subtitle-wrap', { 'data-idle': 'true' }), [ui.sub]);
      eng.clock = ht.createClockController?.(doc, { isReduced: () => st.red, isSuspended: () => st.susp, after, onInteract(r, m, msg) { eng.theater?.yieldActivity?.(); if (r) { eng.fluid?.triggerRadialPulse?.(r.left + r.width * 0.5, r.top + r.height * 0.5, m ? 0.85 : 0.65); if (m) eng.fluid?.pulseTypingBeat?.(0.5); } if (m) eng.props?.gentleLiftAll?.(0.7); setSubtitle(msg); } }) || null;
      eng.clock?.syncPresetDefault?.(spec.defaultClockShape, true);
      eng.inspire = ht.createInspirationRowController?.(doc, {
        isDisabled: () => st.red || st.susp, listen,
        onSelect(def) {
          const box = getInputBox(); eng.theater?.yieldActivity?.();
          if (box && ht.writeComposerDraft?.(doc, box, def.promptSeed)) { st.composerFocused = true; syncFocusAttr(box, true); eng.fluid?.setComposerActive?.(true); eng.gaze?.guideComposer?.(box); }
          eng.props?.gentleLiftAll?.(1.4); eng.orb?.triggerWhip?.('poke_snap', { p: [0.15, -0.25, 0.94], strength: 1.05 }); eng.fluid?.pulseTypingBeat?.(0.85); eng.piano?.triggerKey?.(1.0);
          setSubtitle('已填入起步灵感，可直接补充细节或回车发送', 3600); syncInspire();
        },
      }) || null;
      addAll(ui.stage, [heroRow, ui.subWrap, eng.clock?.el, eng.inspire?.el, buildBottomBar()].filter(Boolean));
      homeEl.insertBefore(ui.stage, homeEl.firstChild || null); ht.tagHomeAuxDom?.(doc, homeEl, ui);

      if (typeof mods.createHomeStatsPopoversController === 'function') {
        try { eng.popovers = mods.createHomeStatsPopoversController(doc, { hostEl: ui.stage, getStageCenterX: () => { const sr = rect(ui.stage); return sr && sr.width > 10 ? sr.left + sr.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5; }, isReducedMotion: () => st.red || st.susp, onStateChange: updateDockStates }); }
        catch { eng.popovers = null; }
      }
      const kickUsage = () => { if (!st.dead && st.mountGen === gen && !refreshLiveStats()) mods.prismCompat?.requestUsageSummary?.(() => { if (!st.dead && st.mountGen === gen) refreshLiveStats(); }); };
      kickUsage(); for (const ms of [220, 620, 1400, 2600, 4200]) after(kickUsage, ms);
      listen(root, 'ag-prism-usage-updated', kickUsage, false);
      listen(root, 'storage', (ev) => { if (!ev?.key || String(ev.key).includes('usage')) kickUsage(); }, false);

      const fluidEng = root.__agPrismBorealisFluidEngine;
      if (fluidEng?.createFluidBackdrop) {
        try { eng.fluid = fluidEng.createFluidBackdrop(ui.bgCanvas, ui.surgeCanvas, spec.fluid, false, railOpen, st.susp); eng.fluid?.setPodiumAnchorProvider?.(getPodiumAnchor); eng.fluid?.setPalette?.(spec.fluid, true); eng.fluid?.setReducedMotion?.(st.red); eng.fluid?.setSuspended?.(st.susp); syncExclusionZone(); }
        catch { eng.fluid = null; }
      }
      const alive = () => !st.dead && st.mountGen === gen && Boolean(ui.stage);
      eng.assets = ht.createVelvetAssetLoader?.({ isAlive: alive, after, markReq(rel) { if (String(rel).includes('pile')) st.velvetReq.pile = true; if (String(rel).includes('normal')) st.velvetReq.normal = true; } }) || null;

      const orbEng = root.__agPrismBorealisOrbEngine;
      if (orbEng?.createBorealisOrbHost) {
        try {
          eng.orb = orbEng.createBorealisOrbHost({
            orbCanvas: ui.orbCanvas, whipCanvas: ui.whipCanvas, initialBgHex: spec.baseBg, initialRimTint: spec.rimTint, initialRimStrength: spec.rimStrength, initialSuspended: st.susp,
            loadAssetUrl: (rel) => eng.assets ? eng.assets.loadAssetUrl(rel) : Promise.reject(new Error('no_asset_loader')),
            onReady() {
              if (st.dead || st.mountGen !== gen || !eng.orb) return; const cur = currentStudio();
              st.red = resolveReduced(); eng.orb.setReducedMotion?.(st.red);
              if (st.skinId) eng.orb.setSkin?.(st.skinId, { instant: true, persist: false, fx: false });
              eng.orb.setBgHex?.(cur.baseBg, true, false); eng.orb.setRimTint?.(cur.rimTint, cur.rimStrength, true);
              syncNativeWhipTint(); if (st.susp && !doc?.hidden) paintOnce(eng.orb); updateDockStates();
            },
            onSkinChange: () => { syncNativeWhipTint(); updateDockStates(); },
            onTiltChange: (tilted) => sa(ui.orbReset, 'data-visible', Boolean(tilted)),
            onRetreatChange: (retreating) => sa(ui.hostHome, 'data-retreating', Boolean(retreating)),
          });
          eng.orb?.setReducedMotion?.(st.red);
        } catch { eng.orb = null; }
      }
      const propsEng = root.__agPrismBorealisProps3DEngine, hints = ht.PROP_HINTS || {};
      if (propsEng?.createProps3DStage) {
        try {
          eng.props = propsEng.createProps3DStage({
            canvas: ui.propsCanvas, stageEl: homeEl, initialEnv: spec.propsEnv, getOrbCircle, initialSuspended: st.susp,
            interactiveUiSelector: 'button, a, input, select, [role="combobox"], [contenteditable="true"], .ag-br-home-bar, .ag-br-clock, .ag-br-home-orb-slot, .ag-br-inspire-row, .hv4-island-stack, .surface-composer, [data-testid="agent-input-box"], [data-ag-br-home-ws-bar="1"]',
            onDragLook(cx, cy, sp) { eng.gaze?.setSource?.('drag', cx, cy); eng.fluid?.setSculptureProximity?.(cx, cy); if (cx != null && sp) setSubtitle(`极光球正盯着手中 360° 翻滚的「${sp.label || '陶瓷雕塑'}」，松手感受失重流体阻尼！`, 0); else restoreIdleSubtitle(); },
            onSculptureHover(sp) {
              sa(ui.hostHome, 'data-prop-hover', Boolean(sp));
              if (sp) { setSubtitle(`${sp.label || '陶瓷雕塑'} · ${hints[sp.id] || sp.hint || '轻弹失重自转 · 按住 360° 悬浮翻滚把玩'}`, 0); if (Number.isFinite(sp.screenX) && Number.isFinite(sp.screenY)) eng.gaze?.setSource?.('hover', sp.screenX, sp.screenY); }
              else { eng.gaze?.setSource?.('hover', null, null); eng.fluid?.setSculptureProximity?.(null, null); restoreIdleSubtitle(); }
            },
            onSculptureTap(sp, x, y) { eng.theater?.yieldActivity?.(); eng.orb?.glanceAt?.(x, y, 760); eng.fluid?.triggerRadialPulse?.(x, y, 0.55); setSubtitle(`「${sp?.label || '陶瓷雕塑'}」在失重空间里轻盈旋身，极光球正好奇地瞥向它`, 3200); },
            onOrbGraze(cx, cy, sp) { eng.orb?.triggerPropBump?.(cx, cy); setSubtitle(`${sp?.label || '陶瓷雕塑'} 轻掠极光球安全圈，激起一缕清透张力丝带`, 3400); },
          });
          eng.props?.setReducedMotion?.(st.red); eng.props?.setSafeLeftInset?.(0, true); if (st.susp) paintOnce(eng.props);
        } catch { eng.props = null; }
      }
      eng.theater = ht.createIdleTheaterController?.(doc, {
        isSuspended: () => st.susp, isReduced: () => st.red, isBusy: () => Boolean(st.composerFocused || eng.popovers?.getActive?.() || st.navigatingOut),
        spinSculpture: (idx) => eng.props?.triggerShowcaseSpin?.(idx) || null, orbLookAt: (x, y) => eng.gaze?.setSource?.('idle', x, y),
        orbHappy: () => eng.orb?.setExpression?.('happy', false), sweepTitle: (amp, dur) => eng.piano?.triggerSweep?.(amp, dur),
        orbRibbonFlourish: () => { eng.orb?.triggerWhip?.('pet_ribbon', false); eng.orb?.triggerWhip?.('eye_sweep', 1); },
      }) || null;

      const fireSend = (boxEl) => {
        const now = Date.now(); if (now - st.lastSendAt < 350) return;
        st.lastSendAt = now; const box = boxEl || getInputBox(); root.__agPrismBorealisLastHomeSendAt = now;
        try { if (typeof root.CustomEvent === 'function' && typeof root.dispatchEvent === 'function') root.dispatchEvent(new root.CustomEvent('ag-borealis-home-send', { detail: { at: now, box } })); } catch {}
        eng.popovers?.close?.(); eng.theater?.yieldActivity?.(); st.navigatingOut = true; eng.gaze?.setLocked?.(true);
        after(() => { st.navigatingOut = false; eng.gaze?.setLocked?.(false); }, 900);
        if (st.red || st.susp) return;
        eng.orb?.setAiMode?.('thinking'); eng.orb?.triggerWhip?.('centrifugal_fling', { w: [2.2, 4.4, 3.4], strength: 2.1 }); eng.orb?.triggerWhip?.('eye_sweep', 1);
        eng.piano?.triggerSweep?.(0.92, 0.72); eng.props?.gentleLiftAll?.(1.6); eng.fluid?.triggerSendMorph?.();
        const orb = getOrbCircle();
        if (mods.homeSurge?.triggerSendBreakthrough) mods.homeSurge.triggerSendBreakthrough(orb.cx, orb.cy, st.presetId);
        else if (eng.fluid?.triggerSendBreakthrough) eng.fluid.triggerSendBreakthrough((currentStudio()?.polarity || st.polarity) === 'dark' ? '#1a1a1d' : '#fafafc', orb.cx, orb.cy, () => { eng.fluid?.clearSurge?.(); }, 430);
      };
      const fireRail = (exp) => {
        pushRailWave(exp);
        if (ui.hostHome) { ht.tagHomeAuxDom?.(doc, ui.hostHome, ui); after(() => { if (!st.dead && ui.hostHome && !st.visSusp) { ht.tagHomeAuxDom?.(doc, ui.hostHome, ui); eng.piano?.invalidateLayout?.(); } }, 400); }
      };

      listen(homeEl, 'pointermove', (ev) => {
        if (st.dead || st.susp) return;
        eng.piano?.setPointer?.(ev.clientX, ev.clientY); eng.fluid?.setPointer?.(ev.clientX, ev.clientY);
        if (Math.hypot(ev.clientX - st.lastTrackX, ev.clientY - st.lastTrackY) > 6) { st.lastTrackX = ev.clientX; st.lastTrackY = ev.clientY; eng.theater?.yieldActivity?.(); }
      }, { passive: true });
      listen(homeEl, 'pointerdown', () => { if (!st.dead && !st.susp) eng.theater?.yieldActivity?.(); }, { passive: true });
      listen(homeEl, 'pointerleave', () => { eng.piano?.setPointer?.(null, null); eng.fluid?.setPointer?.(null, null); }, { passive: true });
      listen(homeEl, 'input', (ev) => { const b = ev?.target?.closest?.(T('agent-input-box')); if (st.dead || !b) return; syncInspire(); if (st.susp) return; eng.theater?.yieldActivity?.(); eng.fluid?.pulseTypingBeat?.(0.9); eng.piano?.triggerKey?.(1.0); eng.gaze?.guideComposer?.(b); }, true);
      listen(homeEl, 'compositionend', (ev) => { const b = ev?.target?.closest?.(T('agent-input-box')); if (!st.dead && b) { syncInspire(); if (!st.susp) eng.gaze?.guideComposer?.(b); } }, true);
      listen(homeEl, 'focusin', (ev) => {
        const b = ev?.target?.closest?.(T('agent-input-box')); if (!b) return;
        st.composerFocused = true; eng.theater?.yieldActivity?.(); syncFocusAttr(b, true); eng.fluid?.setComposerActive?.(true);
        if (ht.FOCUS_SUBTITLE) setSubtitle(ht.FOCUS_SUBTITLE, 0);
        if (!st.companionFocused && !st.susp && !st.navigatingOut) { st.companionFocused = true; if (eng.orb?.getSnapshot?.()?.aiMode === 'idle') eng.orb?.setAiMode?.('wake'); }
        if (!st.susp) eng.gaze?.guideComposer?.(b); syncInspire();
      }, true);
      listen(homeEl, 'focusout', (ev) => {
        const b = ev?.target?.closest?.(T('agent-input-box')); if (!b || (ev.relatedTarget && b.contains?.(ev.relatedTarget))) return;
        st.composerFocused = st.companionFocused = false; syncFocusAttr(b, false);
        eng.fluid?.setComposerActive?.(false); eng.gaze?.setSource?.('typing', null, null);
        if (!st.navigatingOut) { eng.orb?.setAiMode?.('idle'); if (ht.DEFAULT_SUBTITLE) setSubtitle(ht.DEFAULT_SUBTITLE, 3400); }
        syncInspire();
      }, true);
      listen(homeEl, 'keydown', (ev) => {
        if (st.dead || st.susp) return; eng.theater?.yieldActivity?.();
        const b = ev?.target?.closest?.(T('agent-input-box')); if (!b || !ht.isValidHomeEnter?.(doc, b, ev)) return;
        if (!ht.hasComposerPayload?.(b)) { eng.orb?.triggerWhip?.('eye_sweep', 1); return; }
        fireSend(b);
      }, true);
      listen(homeEl, 'click', (ev) => {
        if (st.dead || st.susp) return;
        const btn = ev?.target?.closest?.(`${T('send-button')},${T('input-send-button')},${T('borealis-action-orb')},.ag-br-orb-btn,.ag-br-action-orb-btn`);
        if (!btn || btn.disabled || ga(btn, 'aria-disabled') === 'true') return;
        const oSt = ga(btn.closest?.('[data-orb-state]'), 'data-orb-state');
        if (oSt === 'idle' || oSt === 'running' || oSt === 'waiting' || oSt === 'settling') return;
        const b = btn.closest?.(T('agent-input-box')) || getInputBox();
        if (b && (oSt === 'voice' || ht.hasComposerPayload?.(b))) fireSend(b);
      }, true);
      listen(doc, 'click', (ev) => { const tb = !st.dead && !st.susp && ev?.target?.closest?.(`${T('sidebar-toggle')},${T('toggle-sidebar-button')}`); if (tb) fireRail(ga(tb, 'aria-expanded') !== 'true'); }, true);
      listen(root, 'ag-borealis-sidebar-toggle', (ev) => { if (!st.dead && !st.susp) fireRail(Boolean(ev?.detail?.expanded)); }, false);
      listen(doc, 'pointerdown', (ev) => { const t = ev?.target; if (eng.popovers?.getActive?.() && !eng.popovers.contains(t) && !ui.qBtn?.contains?.(t) && !ui.oBtn?.contains?.(t)) eng.popovers.close(); }, true);
      listen(doc, 'keydown', (ev) => { if (ev?.key === 'Escape' && eng.popovers?.getActive?.()) eng.popovers.close(); }, true);

      const onReveal = () => {
        if (st.dead || st.mountGen !== gen) return;
        st.pageHidden = Boolean(doc?.hidden);
        if (st.pageHidden) { eng.intro?.finish?.(); eng.jelly?.stop?.(); return; }
        eng.clock?.sync?.(false); refreshLiveStats(); syncExclusionZone(); syncInspire(); if (st.susp) snapFrames();
      };
      listen(doc, 'visibilitychange', onReveal, false); listen(root, 'focus', onReveal, false);

      if (typeof root.ResizeObserver === 'function') {
        const rail = getRail(); ui.obsRail = rail; st.homeW = rect(homeEl)?.width || 0;
        st.resizeObs = new root.ResizeObserver((entries) => {
          if (st.dead || st.mountGen !== gen) return;
          let visCh = false, railOnly = entries.length > 0;
          for (const e of entries) {
            if (e.target === ui.obsRail) { if (!st.visSusp) ht.syncRailWidth?.(doc, ui, e.contentRect?.width ?? rect(ui.obsRail)?.width ?? 0); continue; }
            railOnly = false;
            if (e.target === homeEl) {
              const w = e.contentRect?.width || 0, h = e.contentRect?.height || 0;
              if (w <= 0 || h <= 0 || st.visSusp) { visCh = true; continue; }
              if (!st.susp && w > 20 && st.homeW > 20 && Math.abs(w - st.homeW) >= 28) fireRail(w < st.homeW);
              if (w > 20) st.homeW = w;
            }
          }
          if (visCh) { syncVisibility(); if (st.visSusp) return; }
          eng.piano?.invalidateLayout?.(); if (!st.visSusp && !railOnly) ht.tagHomeAuxDom?.(doc, homeEl, ui);
          syncExclusionZone(); syncInspire(); if (st.susp) snapFrames(); eng.popovers?.syncPosition?.();
        });
        try { st.resizeObs.observe(homeEl); const ib = getInputBox(); if (ib) st.resizeObs.observe(ib); if (rail) st.resizeObs.observe(rail); } catch {}
      }

      pushReducedMotion(); eng.piano?.snapRest?.(); updateDockStates();

      /* B-P0-03: 4323 800ms layered Home intro choreography */
      eng.intro = ht.createHomeIntroController?.(doc, {
        getStage: () => ui.stage, getOrbDrop: () => ui.orbDrop, setFluidIntro: (s) => eng.fluid?.setIntroState?.(s),
        setPianoIntro: (t, ease) => eng.piano?.setIntroAt?.(t, ease), clearPianoIntro: () => eng.piano?.clearIntro?.(),
        getComposerEls: () => [getInputBox(), ui.wsBar, ui.subWrap].filter(Boolean),
        getChromeEls: () => [ui.bar, eng.clock?.el].filter(Boolean),
        isReduced: () => st.red, isSuspended: () => st.susp,
        onComposerReady: () => { st.introComposerReady = true; syncInspire(); },
        onDone: () => { st.introComposerReady = true; eng.piano?.invalidateLayout?.(); syncExclusionZone(); syncInspire(); },
      }) || null;
      if (eng.intro) eng.intro.start(); else { st.introComposerReady = true; syncInspire(); }
      if (!st.susp && ht.DEFAULT_SUBTITLE) setSubtitle(ht.DEFAULT_SUBTITLE, 5200);
      after(() => { if (st.dead || st.mountGen !== gen || !ui.stage || st.visSusp) return; ht.tagHomeAuxDom?.(doc, homeEl, ui); eng.piano?.invalidateLayout?.(); syncExclusionZone(); syncInspire(); eng.props?.syncLayout?.(); if (st.susp) snapFrames(); eng.popovers?.syncPosition?.(); }, 160);
    }

    function applyStudio(instant, changed) {
      const s = currentStudio(); if (!s) return;
      syncStageAttrs(s); const snap = Boolean(instant || st.susp || st.red);
      eng.orb?.setBgHex?.(s.baseBg, snap, !snap); eng.orb?.setRimTint?.(s.rimTint, s.rimStrength, snap); syncNativeWhipTint();
      if (eng.props?.setStudioEnv) eng.props.setStudioEnv(s.propsEnv, snap); else eng.props?.setEnv?.(s.propsEnv, snap);
      if (snap) { eng.fluid?.setPalette?.(s.fluid, true); syncExclusionZone(); if (st.susp) { paintOnce(eng.orb); paintOnce(eng.props); } }
      else { if (changed) eng.props?.gentleLiftAll?.(1.25); eng.fluid?.transitionToStudio?.(s.fluid, false, syncExclusionZone); }
      eng.piano?.snapRest?.(); if (!snap) eng.piano?.triggerSweep?.(0.72, 0.85); updateDockStates();
    }
    function setPreset(nextId) {
      const pid = normalizePresetId(nextId); if (!PRESET_SPECS[pid]) return;
      const ch = pid !== st.presetId; if (!ch && ui.stage) return;
      const had = Boolean(ui.stage); st.presetId = pid; const s = currentStudio(); st.polarity = s.polarity;
      if (ch && s.defaultSkin && (had || !ht.readSavedSkin?.())) { st.skinId = s.defaultSkin; if (had) ht.writeSavedSkin?.(st.skinId); eng.orb?.setSkin?.(st.skinId, { instant: Boolean(!had || st.susp || st.red), persist: had, fx: false }); }
      eng.clock?.syncPresetDefault?.(s.defaultClockShape, !had); applyStudio(!had, ch);
    }
    function setPolarity(p) { st.polarity = p === 'light' ? 'light' : 'dark'; if (ui.stage) syncNativeWhipTint(); }
    function isHomeVisible(el) {
      if (!el || el.isConnected === false || el.hidden || el.style?.display === 'none' || el.style?.visibility === 'hidden' || ga(el, 'aria-hidden') === 'true') return false;
      const r = rect(el); if (r && (r.width <= 0 || r.height <= 0)) return false;
      const cs = typeof root.getComputedStyle === 'function' ? root.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
      if ('offsetParent' in el && el.offsetParent === null && (!cs || cs.position !== 'fixed')) return false;
      return true;
    }
    function applySuspended(clearSurge) {
      const next = Boolean(st.extSusp || st.visSusp), wasH = st.pageHidden; st.pageHidden = Boolean(doc?.hidden);
      if (next === st.susp) { if (next && !st.visSusp && !st.pageHidden && (wasH || eng.orb?.getDrawCount?.() === 0 || eng.props?.getDrawCount?.() === 0)) snapFrames(); return; }
      st.susp = next; eng.orb?.setSuspended?.(st.susp); eng.props?.setSuspended?.(st.susp); eng.fluid?.setSuspended?.(st.susp);
      if (st.susp) { eng.intro?.finish?.(); eng.jelly?.stop?.(); eng.piano?.stop?.(); eng.clock?.stopRaf?.(); if (clearSurge) mods.homeSurge?.clear?.(); }
      else pushReducedMotion();
    }
    function syncVisibility() {
      if (st.dead) return;
      const html = doc.documentElement, hasHole = ga(html, 'data-has-browser-hole') === 'true' || Boolean(qs(doc, '[data-has-browser-hole="true"]')), homeEl = qs(doc, '.agy-home');
      if (!homeEl || hasHole) { st.visSusp = false; if (ui.stage) unmount(); applySuspended(false); return; }
      if (!isHomeVisible(homeEl)) { st.visSusp = true; ra(html, 'data-ag-borealis-home-active'); ht.clearHomeAuxDom?.(ui); applySuspended(false); return; }
      const wasV = st.visSusp; st.visSusp = false;
      if (ui.hostHome !== homeEl || !ui.stage) { applySuspended(false); mount(homeEl); }
      else {
        if (ga(html, 'data-ag-borealis-home-active') !== '1') sa(html, 'data-ag-borealis-home-active', '1');
        pushReducedMotion();
        const r = getRail(); if (r && r !== ui.obsRail && st.resizeObs) { try { st.resizeObs.observe(r); ui.obsRail = r; } catch {} }
        if (wasV) { applySuspended(false); eng.clock?.sync?.(false); eng.piano?.invalidateLayout?.(); syncExclusionZone(); eng.props?.syncLayout?.(); }
        ht.tagHomeAuxDom?.(doc, homeEl, ui); refreshLiveStats(); syncInspire();
      }
    }
    function setReducedMotion(f) { st.extRed = Boolean(f); pushReducedMotion(); if (st.red) { eng.intro?.finish?.(); eng.jelly?.stop?.(); eng.piano?.snapRest?.(); mods.homeSurge?.clear?.(); } }
    function setSuspended(f) { st.extSusp = Boolean(f); applySuspended(Boolean(f)); }

    return {
      syncVisibility, setPreset, setPolarity, setReducedMotion, setSuspended,
      setOrbSkin: (sid, opts) => { st.skinId = sid || 'classic'; ht.writeSavedSkin?.(st.skinId); const res = eng.orb?.setSkin?.(st.skinId, opts) || st.skinId; syncNativeWhipTint(); if (st.susp) paintOnce(eng.orb); updateDockStates(); return res; },
      pokeOrb: () => eng.orb?.triggerWhip?.('poke_snap'),
      triggerOrbAction: (name) => eng.orb?.playAction?.(name) || false,
      triggerPropSpin: (idx) => eng.props?.triggerShowcaseSpin?.(idx) || null,
      triggerIdleBeat: (beatIdx) => eng.theater?.triggerIdleBeat?.(beatIdx) || null,
      triggerPianoKeyRipple: (amp) => eng.piano?.triggerKey?.(amp),
      playIntro: () => eng.intro?.start?.(),
      triggerRailPushWave: pushRailWave,
      playReturnBloom() {
        if (st.dead || st.susp || st.red) return;
        st.navigatingOut = false; eng.gaze?.setLocked?.(false);
        if (ht.DEFAULT_SUBTITLE) setSubtitle(ht.DEFAULT_SUBTITLE, 4200);
        eng.orb?.setAiMode?.('wake'); eng.orb?.setExpression?.('happy', false);
        eng.fluid?.playReturnBloom?.(370); eng.props?.playReturnBloom?.();
        eng.piano?.triggerSweep?.(0.7, 0.74); eng.fluid?.pulseTypingBeat?.(0.5); syncInspire();
      },
      openStatsPopover: (kind) => eng.popovers?.open?.(kind),
      getDebugState() {
        const os = eng.orb?.getSnapshot?.() || null, spec = currentStudio(), th = eng.theater?.getStats?.() || { beatCount: 0, lastLabel: null }, cs = eng.clock?.getState?.() || { shape: 'Cookie7Sided', analog: false };
        return {
          mounted: Boolean(ui.stage && ui.stage.isConnected), homeVisible: Boolean(ui.hostHome && !st.visSusp), presetId: st.presetId, studioEnv: spec?.studioId || null, polarity: spec?.polarity || st.polarity, suspended: st.susp, reducedMotion: st.red,
          backdropEngine: eng.fluid ? 'fluid-1d-verbatim' : 'none', backdropDraws: eng.fluid?.getDrawCount?.() ?? 0, wingCharCount: eng.piano?.getCount?.() ?? 0,
          activeStatsPopover: eng.popovers?.getActive?.() || null, clockShape: cs.shape, clockAnalog: cs.analog,
          intro: eng.intro?.getState?.() || { done: true, active: false, durationMs: 800 },
          inspireCount: eng.inspire?.getCount?.() ?? 0, inspireVisible: Boolean(eng.inspire?.isVisible?.()),
          gazeSource: eng.gaze?.getActiveSource?.() || null, railJelly: eng.jelly?.getStats?.() || null, idleTheater: th, whipTintRgb: st.whipTintRgb,
          homeSurge: mods.homeSurge?.getDebugState?.() || null,
          orb: eng.orb ? { engine: 'v7-verbatim', ready: Boolean(eng.orb.isReady?.()), skinId: eng.orb.getSkin?.() || st.skinId, glError: os ? os.glError : 0, drawCount: eng.orb.getDrawCount?.() ?? 0, suspended: Boolean(eng.orb.isSuspended?.()), velvetAssetsRequested: { ...st.velvetReq }, snapshot: os } : null,
          props: eng.props ? { engine: 'r21-three-verbatim', webgl2: true, glError: eng.props.getGlError?.() ?? 0, drawCount: eng.props.getDrawCount?.() ?? 0, suspended: Boolean(eng.props.isSuspended?.()), sculptures: eng.props.getSnapshots?.() || [] } : null,
        };
      },
      destroy() { if (st.dead) return; st.dead = true; unmount(); mods.homeSurge?.destroy?.(); },
    };
  }

  mods.homeStage = { createHomeStageController, PRESET_IDS: mods.homeHelpers?.PRESET_IDS || ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'] };
})(typeof window !== 'undefined' ? window : globalThis);
