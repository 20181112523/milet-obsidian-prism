(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeStage) return;

  const addAll = (p, kids) => { for (const k of kids) p.appendChild(k); return p; };

  function createHomeStageController(doc, { onPresetSelected } = {}) {
    const hh = mods.homeHelpers || {}, ht = mods.homeTheater || {};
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
    const eng = { fluid: null, orb: null, props: null, popovers: null, piano: null, clock: null, theater: null, assets: null, intro: null, inspire: null, jelly: null, gaze: null };
    const st = {
      presetId: 'terracotta', polarity: 'light', skinId: ht.readSavedSkin?.() || 'classic', whipTintRgb: [0.32, 0.59, 1.0],
      susp: false, red: false, pageHidden: Boolean(doc?.hidden), dead: false,
      composerFocused: false, companionFocused: false, navigatingOut: false, introComposerReady: false,
      mountGen: 0, homeW: 0, usageReqAt: 0, lastSendAt: 0, cachedUsageSig: '', subIdle: 0, subSwap: 0,
      resizeObs: null, lastTrackX: -999, lastTrackY: -999, velvetReq: { pile: false, normal: false },
    };
    let presetBtns = [], skinBtns = [], mountListeners = [];
    const activeTimers = new Set();

    function after(fn, ms) {
      if (typeof root.setTimeout !== 'function') return 0;
      const id = root.setTimeout(() => { activeTimers.delete(id); if (!st.dead) fn(); }, ms);
      activeTimers.add(id); return id;
    }
    const clearTimer = (id) => { if (id) { activeTimers.delete(id); root.clearTimeout?.(id); } };
    const listen = (t, ev, fn, o) => { if (t?.addEventListener) { t.addEventListener(ev, fn, o); mountListeners.push([t, ev, fn, o]); } };
    const getInputBox = () => ui.hostHome?.querySelector?.('[data-testid="agent-input-box"]') || null;
    const isRailExpanded = () => (doc?.querySelector?.('[data-testid="sidebar-split"] > div:first-child')?.getBoundingClientRect?.()?.width || 0) > 120;
    const currentStudio = () => (resolveStudio ? resolveStudio(st.presetId) : null);

    function syncStageAttrs(spec) {
      if (!spec) return;
      const html = doc?.documentElement;
      if (html && html.getAttribute?.('data-ag-borealis-preset') !== st.presetId) sa(html, 'data-ag-borealis-preset', st.presetId);
      if (ui.stage) { sa(ui.stage, 'data-env', spec.studioId); sa(ui.stage, 'data-drawer', isRailExpanded() ? 'open' : 'closed'); }
    }
    function syncNativeWhipTint() {
      const pol = currentStudio()?.polarity || st.polarity;
      st.whipTintRgb = ht.resolveWhipTintRgb ? ht.resolveWhipTintRgb(pol, st.skinId) : (pol === 'dark' ? [1, 1, 1] : [0.32, 0.59, 1.0]);
      if (ui.whipCanvas?.style) ui.whipCanvas.style.filter = 'none';
      eng.orb?.setWhipTintRgb?.(st.whipTintRgb);
    }
    function paintOnce(host) {
      if (!host || st.dead || doc?.hidden) return;
      try { if (host.isSuspended?.()) { host.setSuspended?.(false); host.setSuspended?.(true); } else host.paintNow?.(); } catch {}
    }
    function snapFrames() {
      if (st.dead || doc?.hidden) return;
      const spec = currentStudio(); if (spec) eng.fluid?.setPalette?.(spec.fluid, true);
      paintOnce(eng.orb); paintOnce(eng.props);
    }
    function setSubtitle(text, holdMs = 3400) {
      if (!ui.subWrap || !ui.sub || st.dead) return;
      clearTimer(st.subIdle); clearTimer(st.subSwap); st.subIdle = 0; st.subSwap = 0;
      if (!text) { sa(ui.subWrap, 'data-idle', 'true'); return; }
      sa(ui.subWrap, 'data-idle', 'false');
      if (ui.sub.textContent && ui.sub.textContent !== text && !st.red && !st.susp) {
        sa(ui.sub, 'data-swapping', 'true');
        st.subSwap = after(() => { st.subSwap = 0; if (!ui.sub) return; ui.sub.textContent = text; ui.sub.removeAttribute('data-swapping'); }, 120);
      } else { ui.sub.removeAttribute('data-swapping'); ui.sub.textContent = text; }
      if (holdMs > 0) st.subIdle = after(() => { st.subIdle = 0; sa(ui.subWrap, 'data-idle', 'true'); }, holdMs);
    }
    const restoreIdleSubtitle = () => { if (st.composerFocused && ht.FOCUS_SUBTITLE) setSubtitle(ht.FOCUS_SUBTITLE, 0); else if (ht.DEFAULT_SUBTITLE) setSubtitle(ht.DEFAULT_SUBTITLE, 3400); };

    function getOrbCircle() {
      const r = ui.orbSlot?.getBoundingClientRect?.();
      if (r && r.width > 10) return { cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5, r: r.width * 0.5 };
      const sr = ui.stage?.getBoundingClientRect?.();
      return { cx: (sr?.left || 0) + (sr?.width || 1180) * 0.62, cy: (sr?.top || 0) + (sr?.height || 860) * 0.34, r: 68 };
    }
    function syncExclusionZone() {
      if (!eng.fluid?.setExclusionZone || !ui.orbCanvas) return;
      const r = ui.orbCanvas.getBoundingClientRect?.();
      if (r && r.width > 0 && r.height > 0) eng.fluid.setExclusionZone({ cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5, halfW: r.width * 0.5, halfH: r.height * 0.5 });
    }
    function syncInspire() {
      if (!eng.inspire || !ui.stage) return;
      const box = getInputBox();
      eng.inspire.syncPosition(ui.stage, box, ui.bar);
      eng.inspire.syncBloom({ introReady: st.introComposerReady, islandOpen: Boolean(eng.popovers?.getActive?.()), hasPayload: ht.hasComposerPayload ? ht.hasComposerPayload(box) : false, focused: st.composerFocused });
    }
    function getPodiumAnchor() {
      const sr = ui.stage?.getBoundingClientRect?.(); if (!sr || sr.width < 10) return null;
      const orb = getOrbCircle(), box = getInputBox()?.getBoundingClientRect?.();
      return { cx: orb.cx - sr.left, cy: orb.cy - sr.top, diameter: Math.max(220, Math.min(sr.width < 820 ? 256 : 392, orb.r * 2 * 2.86)), composerX: box ? (box.left + box.width * 0.5) - sr.left : sr.width * 0.5, composerY: box ? (box.top + box.height * 0.5) - sr.top : sr.height * 0.78 };
    }
    function triggerJelly(btn) {
      if (!btn || st.red || st.susp) return;
      btn.removeAttribute('data-jelly'); void btn.offsetWidth; sa(btn, 'data-jelly', 'true');
      after(() => btn.removeAttribute('data-jelly'), 380);
    }
    function updateDockStates() {
      for (const b of presetBtns) sa(b, 'aria-pressed', b.getAttribute('data-preset') === st.presetId);
      st.skinId = eng.orb?.getSkin?.() || st.skinId || 'classic';
      for (const b of skinBtns) sa(b, 'aria-pressed', b.getAttribute('data-skin') === st.skinId);
      const activePop = eng.popovers?.getActive?.() || null;
      sa(ui.qBtn, 'data-expanded', activePop === 'quotas'); sa(ui.oBtn, 'data-expanded', activePop === 'overview');
      sa(ui.hostHome, 'data-island-open', Boolean(activePop));
      eng.fluid?.setForegroundFocus?.(Boolean(activePop));
      syncInspire();
      if (activePop) {
        eng.theater?.yieldActivity?.();
        const focusA = () => { if (st.dead || eng.popovers?.getActive?.() !== activePop) return; const a = eng.popovers?.getTopCenterAnchor?.(); if (a) eng.gaze?.setSource?.('popover', a.x, a.y); };
        if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(focusA); else focusA();
      } else eng.gaze?.setSource?.('popover', null, null);
    }

    function refreshLiveStats() {
      if (st.dead || !ui.qBtn || !ui.oBtn) return false;
      const pc = mods.prismCompat, snap = pc?.readHomeTelemetry?.() || { quotas: { gemini: null, partner: null }, usage: null };
      const qItems = [];
      if (snap.quotas?.gemini) qItems.push({ dot: 'is-cobalt', label: 'Gemini', value: `${snap.quotas.gemini.pct}%` });
      if (snap.quotas?.partner) qItems.push({ dot: 'is-sage', label: 'Claude', value: `${snap.quotas.partner.pct}%`, sepBefore: qItems.length > 0 });
      ht.fillRuler?.(doc, ui.qBtn, qItems, '配额池');

      const live = snap.usage || pc?.readRealUsageBreakdown?.() || null;
      const liveS = Number(live?.sessions) || 0, liveT = Number(live?.totalTokens ?? live?.tokens ?? live?.total) || 0, hasLive = liveS > 0 || liveT > 0;
      if (liveS > 0 && liveT > 0 && ht.writeCachedUsage) st.cachedUsageSig = ht.writeCachedUsage(liveS, liveT, st.cachedUsageSig);
      const src = hasLive ? { sessions: liveS, totalTokens: liveT } : (ht.readCachedUsage?.() || null);
      const oItems = [], tok = src && src.totalTokens > 0 ? (pc?.formatCompactTokens?.(src.totalTokens) || '') : '';
      if (src && src.sessions > 0) oItems.push({ dot: '', value: String(src.sessions), label: '会话', valFirst: true });
      if (tok) oItems.push({ dot: '', value: tok, label: '', sepBefore: oItems.length > 0 });
      ht.fillRuler?.(doc, ui.oBtn, oItems, '本地脉搏');
      eng.popovers?.refresh?.();
      if (!hasLive) {
        const b = root.__agPrismUsageBridge;
        if (b && typeof b.listSummaries === 'function' && (typeof b.isOnline !== 'function' || b.isOnline()) && Date.now() - st.usageReqAt > 1200) {
          st.usageReqAt = Date.now(); const g = st.mountGen;
          pc?.requestUsageSummary?.(() => { if (!st.dead && st.mountGen === g) refreshLiveStats(); });
        }
      }
      return hasLive;
    }

    const bindMag = (node, maxPx = 6) => ht.attachMagnetic6px?.(node, { maxPx, isDisabled: () => st.red || st.susp, listen });

    function buildBottomBar() {
      const bar = mk('div', 'ag-br-home-bar', { 'data-testid': 'borealis-home-dock' });
      ui.qBtn = mk('button', 'ag-br-ruler-btn', { type: 'button', 'data-panel': 'quotas', 'data-testid': 'borealis-home-quotas-btn', 'data-expanded': 'false' });
      ui.qBtn.addEventListener('click', (ev) => { ev.stopPropagation(); triggerJelly(ui.qBtn); eng.popovers?.open?.('quotas'); });
      bindMag(ui.qBtn, 6);
      ui.oBtn = mk('button', 'ag-br-ruler-btn', { type: 'button', 'data-panel': 'overview', 'data-testid': 'borealis-home-overview-btn', 'data-expanded': 'false' });
      ui.oBtn.addEventListener('click', (ev) => { ev.stopPropagation(); triggerJelly(ui.oBtn); eng.popovers?.open?.('overview'); });
      bindMag(ui.oBtn, 6);

      const controls = mk('div', 'ag-br-ruler-controls'), presetGroup = mk('div', 'ag-br-home-dock-group');
      for (const pid of PRESET_IDS) {
        const spec = PRESET_SPECS[pid]; if (!spec) continue;
        const btn = mk('button', 'ag-br-swatch-btn', { type: 'button', 'data-preset': pid, 'aria-label': `Studio preset ${spec.label}`, title: spec.label });
        btn.style.background = spec.swatch; bindMag(btn, 4);
        btn.addEventListener('click', () => {
          const r = btn.getBoundingClientRect?.();
          setPreset(pid); setSubtitle(`已切换至「${spec.label}」画室`);
          onPresetSelected?.(pid, { originX: r ? Math.round(r.left + r.width * 0.5) : undefined, originY: r ? Math.round(r.top + r.height * 0.5) : undefined, syncPolarity: true });
        });
        presetBtns.push(btn); presetGroup.appendChild(btn);
      }

      const skinGroup = mk('div', 'ag-br-home-dock-group'), orbEng = root.__agPrismBorealisOrbEngine;
      const skins = orbEng?.SKINS || {}, skinOrder = orbEng?.SKIN_IDS || ['classic', 'aurora', 'mint_sky', 'amber_gold'], swMap = ht.SKIN_SW || {};
      for (const sid of skinOrder) {
        const sSpec = skins[sid], btn = mk('button', 'ag-br-swatch-btn is-pearl', { type: 'button', 'data-skin': sid, 'aria-label': `Orb skin ${sSpec?.en || sid}`, title: sSpec?.name || sid });
        btn.style.background = sid === 'amber_gold' ? '#f7e86d' : (sSpec?.swatch || swMap[sid] || '#456bd1');
        bindMag(btn, 4);
        btn.addEventListener('click', () => {
          st.skinId = sid; ht.writeSavedSkin?.(sid);
          eng.orb?.setSkin?.(sid, { persist: true, instant: st.susp || st.red, fx: !st.susp && !st.red });
          syncNativeWhipTint(); if (st.susp) paintOnce(eng.orb);
          const orb = getOrbCircle(); eng.fluid?.triggerRadialPulse?.(orb.cx, orb.cy, 0.78);
          setSubtitle(`极光球已换装「${sSpec?.name || sid}」丝绒皮肤`); updateDockStates();
        });
        skinBtns.push(btn); skinGroup.appendChild(btn);
      }
      addAll(controls, [presetGroup, mk('span', 'ag-br-group-sep'), skinGroup]);
      addAll(bar, [ui.qBtn, mk('span', 'ag-br-ruler-divider'), ui.oBtn, mk('span', 'ag-br-ruler-divider'), controls]);
      ui.bar = bar; refreshLiveStats(); return bar;
    }

    function unmount() {
      st.mountGen += 1; st.composerFocused = false; st.companionFocused = false; st.navigatingOut = false; st.introComposerReady = false;
      doc?.documentElement?.removeAttribute?.('data-ag-borealis-home-active');
      for (const id of activeTimers) root.clearTimeout?.(id); activeTimers.clear(); st.subIdle = 0; st.subSwap = 0;
      for (const [t, ev, fn, o] of mountListeners) { try { t?.removeEventListener?.(ev, fn, o); } catch {} } mountListeners = [];
      if (st.resizeObs) { try { st.resizeObs.disconnect(); } catch {} st.resizeObs = null; }
      try { eng.gaze?.clearAll?.(); } catch {} eng.gaze = null;
      for (const k of ['intro', 'jelly', 'inspire', 'theater', 'clock', 'piano', 'popovers', 'fluid', 'orb', 'props']) { try { eng[k]?.destroy?.(); } catch {} eng[k] = null; }
      try { eng.assets?.revokeFallbacks?.(); } catch {} eng.assets = null;
      ui.stage?.remove?.(); ui.greetWrap?.removeAttribute?.('data-ag-br-home-greeting-wrap'); ui.wsBar?.removeAttribute?.('data-ag-br-home-ws-bar');
      if (ui.hostHome) for (const a of ['data-ag-br-home-ready', 'data-island-open', 'data-retreating', 'data-prop-hover', 'data-prop-dragging']) ui.hostHome.removeAttribute?.(a);
      for (const k of Object.keys(ui)) ui[k] = null;
      presetBtns = []; skinBtns = [];
    }

    function tagAux(homeEl) {
      const inputBox = homeEl.querySelector?.('[data-testid="agent-input-box"]'), greeting = homeEl.querySelector?.('[data-testid="home-greeting"]');
      if (greeting && inputBox) {
        let wrap = greeting;
        while (wrap.parentElement && wrap.parentElement !== homeEl && !wrap.parentElement.contains(inputBox)) wrap = wrap.parentElement;
        sa(wrap, 'data-ag-br-home-greeting-wrap', '1'); ui.greetWrap = wrap;
      }
      let cur = inputBox;
      for (let d = 0; cur && cur !== homeEl && d < 4; d += 1) {
        const prev = cur.previousElementSibling;
        if (prev && prev !== ui.stage && prev !== ui.greetWrap && !prev.classList?.contains?.('ag-cs-home-panel-seat') && !prev.querySelector?.('[data-testid="home-greeting"]') && prev.querySelector?.('button, [role="combobox"], select')) {
          sa(prev, 'data-ag-br-home-ws-bar', '1'); ui.wsBar = prev; break;
        }
        cur = cur.parentElement;
      }
      if (!ui.wsBar && inputBox) {
        for (const k of inputBox.querySelector?.('.surface-composer-card')?.children || []) {
          if (k.querySelector?.('[data-lexical-editor="true"], [contenteditable="true"], textarea')) break;
          if (!k.classList?.contains?.('agy-composer-footer') && k.querySelector?.('button, [role="combobox"]')) { sa(k, 'data-ag-br-home-ws-bar', '1'); ui.wsBar = k; break; }
        }
      }
    }

    function mount(homeEl) {
      if (st.dead || !homeEl || !resolveStudio) return;
      if (ui.hostHome === homeEl && ui.stage && ui.stage.isConnected) return;
      unmount();
      const gen = ++st.mountGen, spec = currentStudio(), railOpen = isRailExpanded();
      st.pageHidden = Boolean(doc?.hidden); st.polarity = spec.polarity; ui.hostHome = homeEl;
      sa(homeEl, 'data-ag-br-home-ready', '1'); sa(doc?.documentElement, 'data-ag-borealis-home-active', '1'); sa(doc?.documentElement, 'data-ag-borealis-preset', st.presetId);

      ui.stage = mk('section', 'ag-br-home-stage-layer', { 'data-testid': 'borealis-home-stage', 'data-env': spec.studioId, 'data-drawer': railOpen ? 'open' : 'closed' });
      ui.bgCanvas = mk('canvas', 'ag-br-home-bg-canvas', { id: 'fluidBgCanvas' });
      ui.surgeCanvas = mk('canvas', 'ag-br-home-surge-canvas');
      ui.propsCanvas = mk('canvas', 'ag-br-home-props-canvas');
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

      ui.sub = mk('p', 'ag-br-home-subtitle');
      ui.subWrap = addAll(mk('div', 'ag-br-home-subtitle-wrap', { 'data-idle': 'true' }), [ui.sub]);

      eng.clock = ht.createClockController?.(doc, {
        isReduced: () => st.red, isSuspended: () => st.susp, after,
        onInteract(r, isMorph, msg) {
          eng.theater?.yieldActivity?.();
          if (r) { eng.fluid?.triggerRadialPulse?.(r.left + r.width * 0.5, r.top + r.height * 0.5, isMorph ? 0.85 : 0.65); if (isMorph) eng.fluid?.pulseTypingBeat?.(0.5); }
          if (isMorph) eng.props?.gentleLiftAll?.(0.7);
          setSubtitle(msg);
        },
      }) || null;
      eng.clock?.syncPresetDefault?.(spec.defaultClockShape, true);

      eng.inspire = ht.createInspirationRowController?.(doc, {
        isDisabled: () => st.red || st.susp, listen,
        onSelect(def) {
          const box = getInputBox();
          eng.theater?.yieldActivity?.();
          if (box && ht.writeComposerDraft?.(doc, box, def.promptSeed)) {
            st.composerFocused = true; sa(box, 'data-ag-borealis-focused', '1');
            eng.fluid?.setComposerActive?.(true); eng.gaze?.guideComposer?.(box);
          }
          eng.props?.gentleLiftAll?.(1.4);
          eng.orb?.triggerWhip?.('poke_snap', { p: [0.15, -0.25, 0.94], strength: 1.05 });
          eng.fluid?.pulseTypingBeat?.(0.85); eng.piano?.triggerKey?.(1.0);
          setSubtitle('已填入起步灵感，可直接补充细节或回车发送', 3600);
          syncInspire();
        },
      }) || null;

      const stageKids = [heroRow, ui.subWrap];
      if (eng.clock?.el) stageKids.push(eng.clock.el);
      if (eng.inspire?.el) stageKids.push(eng.inspire.el);
      stageKids.push(buildBottomBar());
      addAll(ui.stage, stageKids);
      homeEl.insertBefore(ui.stage, homeEl.firstChild || null);
      tagAux(homeEl);

      if (typeof mods.createHomeStatsPopoversController === 'function') {
        try {
          eng.popovers = mods.createHomeStatsPopoversController(doc, {
            hostEl: ui.stage,
            getStageCenterX: () => { const sr = ui.stage?.getBoundingClientRect?.(); return sr && sr.width > 10 ? sr.left + sr.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5; },
            isReducedMotion: () => st.red || st.susp,
            onStateChange: () => updateDockStates(),
          });
        } catch { eng.popovers = null; }
      }
      const kickUsage = () => { if (!st.dead && st.mountGen === gen && !refreshLiveStats()) mods.prismCompat?.requestUsageSummary?.(() => { if (!st.dead && st.mountGen === gen) refreshLiveStats(); }); };
      kickUsage(); for (const ms of [220, 620, 1400, 2600, 4200]) after(kickUsage, ms);
      listen(root, 'ag-prism-usage-updated', kickUsage, false);
      listen(root, 'storage', (ev) => { if (!ev?.key || String(ev.key).includes('usage')) kickUsage(); }, false);

      const fluidEng = root.__agPrismBorealisFluidEngine;
      if (fluidEng?.createFluidBackdrop) {
        try {
          eng.fluid = fluidEng.createFluidBackdrop(ui.bgCanvas, ui.surgeCanvas, spec.fluid, false, railOpen, st.susp);
          eng.fluid?.setPodiumAnchorProvider?.(getPodiumAnchor); eng.fluid?.setPalette?.(spec.fluid, true);
          eng.fluid?.setReducedMotion?.(st.red); eng.fluid?.setSuspended?.(st.susp); syncExclusionZone();
        } catch { eng.fluid = null; }
      }

      const alive = () => !st.dead && st.mountGen === gen && Boolean(ui.stage);
      eng.assets = ht.createVelvetAssetLoader?.({ isAlive: alive, after, markReq(rel) { if (String(rel).includes('pile')) st.velvetReq.pile = true; if (String(rel).includes('normal')) st.velvetReq.normal = true; } }) || null;

      const orbEng = root.__agPrismBorealisOrbEngine;
      if (orbEng?.createBorealisOrbHost) {
        try {
          eng.orb = orbEng.createBorealisOrbHost({
            orbCanvas: ui.orbCanvas, whipCanvas: ui.whipCanvas, initialBgHex: spec.baseBg, initialRimTint: spec.rimTint, initialSuspended: st.susp,
            loadAssetUrl: (rel) => eng.assets ? eng.assets.loadAssetUrl(rel) : Promise.reject(new Error('no_asset_loader')),
            onReady() {
              if (st.dead || st.mountGen !== gen || !eng.orb) return;
              const cur = currentStudio();
              if (st.skinId) eng.orb.setSkin?.(st.skinId, { instant: true, persist: false, fx: false });
              eng.orb.setBgHex?.(cur.baseBg, true, false); eng.orb.setRimTint?.(cur.rimTint, cur.rimStrength, true);
              syncNativeWhipTint(); if (st.susp && !doc?.hidden) paintOnce(eng.orb); updateDockStates();
            },
            onSkinChange: () => { syncNativeWhipTint(); updateDockStates(); },
            onTiltChange: (tilted) => sa(ui.orbReset, 'data-visible', Boolean(tilted)),
            onRetreatChange: (retreating) => sa(ui.hostHome, 'data-retreating', Boolean(retreating)),
          });
        } catch { eng.orb = null; }
      }

      const propsEng = root.__agPrismBorealisProps3DEngine, hints = ht.PROP_HINTS || {};
      if (propsEng?.createProps3DStage) {
        try {
          eng.props = propsEng.createProps3DStage({
            canvas: ui.propsCanvas, stageEl: homeEl, initialEnv: spec.propsEnv, getOrbCircle, initialSuspended: st.susp,
            interactiveUiSelector: 'button, a, input, select, [role="combobox"], [contenteditable="true"], .ag-br-home-bar, .ag-br-clock, .ag-br-home-orb-slot, .ag-br-inspire-row, .hv4-island-stack, .surface-composer, [data-testid="agent-input-box"], [data-ag-br-home-ws-bar="1"]',
            onDragLook(cx, cy, sp) {
              eng.gaze?.setSource?.('drag', cx, cy); eng.fluid?.setSculptureProximity?.(cx, cy);
              if (cx != null && sp) setSubtitle(`极光球正盯着手中 360° 翻滚的「${sp.label || '陶瓷雕塑'}」，松手感受失重流体阻尼！`, 0);
              else restoreIdleSubtitle();
            },
            onSculptureHover(sp) {
              sa(ui.hostHome, 'data-prop-hover', Boolean(sp));
              if (sp) {
                setSubtitle(`${sp.label || '陶瓷雕塑'} · ${hints[sp.id] || sp.hint || '轻弹失重自转 · 按住 360° 悬浮翻滚把玩'}`, 0);
                if (Number.isFinite(sp.screenX) && Number.isFinite(sp.screenY)) eng.gaze?.setSource?.('hover', sp.screenX, sp.screenY);
              } else { eng.gaze?.setSource?.('hover', null, null); eng.fluid?.setSculptureProximity?.(null, null); restoreIdleSubtitle(); }
            },
            onSculptureTap(sp, x, y) { eng.theater?.yieldActivity?.(); eng.orb?.glanceAt?.(x, y, 760); eng.fluid?.triggerRadialPulse?.(x, y, 0.55); setSubtitle(`「${sp?.label || '陶瓷雕塑'}」在失重空间里轻盈旋身，极光球正好奇地瞥向它`, 3200); },
            onOrbGraze(cx, cy, sp) { eng.orb?.triggerPropBump?.(cx, cy); setSubtitle(`${sp?.label || '陶瓷雕塑'} 轻掠极光球安全圈，激起一缕清透张力丝带`, 3400); },
          });
          eng.props?.setSafeLeftInset?.(0, true); if (st.susp) paintOnce(eng.props);
        } catch { eng.props = null; }
      }

      eng.theater = ht.createIdleTheaterController?.(doc, {
        isSuspended: () => st.susp, isReduced: () => st.red, isBusy: () => Boolean(st.composerFocused || eng.popovers?.getActive?.() || st.navigatingOut),
        spinSculpture: (idx) => eng.props?.triggerShowcaseSpin?.(idx) || null, orbLookAt: (x, y) => eng.gaze?.setSource?.('idle', x, y),
        orbHappy: () => eng.orb?.setExpression?.('happy', false), sweepTitle: (amp, dur) => eng.piano?.triggerSweep?.(amp, dur),
        orbRibbonFlourish: () => { eng.orb?.triggerWhip?.('pet_ribbon', false); eng.orb?.triggerWhip?.('eye_sweep', 1); },
      }) || null;

      /* B-P1-01 & B-P1-02: Unified valid submit gate + Orb-center breakthrough + full 4323 choreography */
      const fireSend = (boxEl) => {
        const now = Date.now(); if (now - st.lastSendAt < 350) return;
        st.lastSendAt = now; const box = boxEl || getInputBox();
        root.__agPrismBorealisLastHomeSendAt = now;
        try { if (typeof root.CustomEvent === 'function' && typeof root.dispatchEvent === 'function') root.dispatchEvent(new root.CustomEvent('ag-borealis-home-send', { detail: { at: now, box } })); } catch {}
        eng.popovers?.close?.(); eng.theater?.yieldActivity?.();
        st.navigatingOut = true; eng.gaze?.setLocked?.(true);
        after(() => { st.navigatingOut = false; eng.gaze?.setLocked?.(false); }, 900);
        if (st.red || st.susp) return;
        eng.orb?.setAiMode?.('thinking');
        eng.orb?.triggerWhip?.('centrifugal_fling', { w: [2.2, 4.4, 3.4], strength: 2.1 });
        eng.orb?.triggerWhip?.('eye_sweep', 1);
        eng.piano?.triggerSweep?.(0.92, 0.72);
        eng.props?.gentleLiftAll?.(1.6);
        eng.fluid?.triggerSendMorph?.();
        if (eng.fluid?.triggerSendBreakthrough) {
          const orb = getOrbCircle(), targetBg = (currentStudio()?.polarity || st.polarity) === 'dark' ? '#1a1a1d' : '#fafafc';
          eng.fluid.triggerSendBreakthrough(targetBg, orb.cx, orb.cy, () => { eng.fluid?.clearSurge?.(); }, 430);
        }
      };
      const fireRail = (exp) => {
        if (ui.stage) sa(ui.stage, 'data-drawer', exp ? 'open' : 'closed');
        eng.jelly?.trigger?.(exp); eng.fluid?.triggerRailPushWave?.(exp); eng.props?.triggerRailTideWave?.(exp);
        if (!st.red && !st.susp && !st.navigatingOut) eng.gaze?.triggerRailGlance?.(exp, getOrbCircle());
      };

      listen(homeEl, 'pointermove', (ev) => {
        if (st.dead || st.susp) return;
        eng.piano?.setPointer?.(ev.clientX, ev.clientY); eng.fluid?.setPointer?.(ev.clientX, ev.clientY);
        if (Math.hypot(ev.clientX - st.lastTrackX, ev.clientY - st.lastTrackY) > 6) { st.lastTrackX = ev.clientX; st.lastTrackY = ev.clientY; eng.theater?.yieldActivity?.(); }
      }, { passive: true });
      listen(homeEl, 'pointerdown', () => { if (!st.dead && !st.susp) eng.theater?.yieldActivity?.(); }, { passive: true });
      listen(homeEl, 'pointerleave', () => { eng.piano?.setPointer?.(null, null); eng.fluid?.setPointer?.(null, null); }, { passive: true });
      listen(homeEl, 'input', (ev) => {
        const b = ev?.target?.closest?.('[data-testid="agent-input-box"]'); if (st.dead || !b) return;
        syncInspire(); if (st.susp) return;
        eng.theater?.yieldActivity?.(); eng.fluid?.pulseTypingBeat?.(0.9); eng.piano?.triggerKey?.(1.0); eng.gaze?.guideComposer?.(b);
      }, true);
      listen(homeEl, 'compositionend', (ev) => { const b = ev?.target?.closest?.('[data-testid="agent-input-box"]'); if (!st.dead && b) { syncInspire(); if (!st.susp) eng.gaze?.guideComposer?.(b); } }, true);
      listen(homeEl, 'focusin', (ev) => {
        const b = ev?.target?.closest?.('[data-testid="agent-input-box"]'); if (!b) return;
        st.composerFocused = true; eng.theater?.yieldActivity?.(); sa(b, 'data-ag-borealis-focused', '1'); eng.fluid?.setComposerActive?.(true);
        if (ht.FOCUS_SUBTITLE) setSubtitle(ht.FOCUS_SUBTITLE, 0);
        if (!st.companionFocused && !st.susp && !st.navigatingOut) { st.companionFocused = true; if (eng.orb?.getSnapshot?.()?.aiMode === 'idle') eng.orb?.setAiMode?.('wake'); }
        if (!st.susp) eng.gaze?.guideComposer?.(b);
        syncInspire();
      }, true);
      listen(homeEl, 'focusout', (ev) => {
        const b = ev?.target?.closest?.('[data-testid="agent-input-box"]');
        if (!b || (ev.relatedTarget && b.contains?.(ev.relatedTarget))) return;
        st.composerFocused = false; st.companionFocused = false; b.removeAttribute('data-ag-borealis-focused');
        eng.fluid?.setComposerActive?.(false); eng.gaze?.setSource?.('typing', null, null);
        if (!st.navigatingOut) { eng.orb?.setAiMode?.('idle'); if (ht.DEFAULT_SUBTITLE) setSubtitle(ht.DEFAULT_SUBTITLE, 3400); }
        syncInspire();
      }, true);
      listen(homeEl, 'keydown', (ev) => {
        if (st.dead || st.susp) return; eng.theater?.yieldActivity?.();
        const b = ev?.target?.closest?.('[data-testid="agent-input-box"]');
        if (!b || !ht.isValidHomeEnter?.(doc, b, ev)) return;
        if (!ht.hasComposerPayload?.(b)) { eng.orb?.triggerWhip?.('eye_sweep', 1); return; }
        fireSend(b);
      }, true);
      listen(homeEl, 'click', (ev) => {
        if (st.dead || st.susp) return;
        const btn = ev?.target?.closest?.('[data-testid="send-button"],[data-testid="input-send-button"],[data-testid="borealis-action-orb-btn"]');
        if (!btn || btn.disabled) return;
        const b = btn.closest?.('[data-testid="agent-input-box"]') || getInputBox();
        if (b && ht.hasComposerPayload?.(b)) fireSend(b);
      }, true);
      listen(doc, 'click', (ev) => { const tb = !st.dead && !st.susp && ev?.target?.closest?.('[data-testid="sidebar-toggle"],[data-testid="toggle-sidebar-button"]'); if (tb) fireRail(tb.getAttribute('aria-expanded') !== 'true'); }, true);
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
        st.homeW = homeEl.getBoundingClientRect?.()?.width || 0;
        st.resizeObs = new root.ResizeObserver((entries) => {
          if (st.dead || st.mountGen !== gen) return;
          for (const e of entries) if (e.target === homeEl) { const w = e.contentRect?.width || 0; if (!st.susp && w > 20 && st.homeW > 20 && Math.abs(w - st.homeW) >= 28) fireRail(w < st.homeW); if (w > 20) st.homeW = w; }
          syncExclusionZone(); syncInspire(); if (st.susp) snapFrames(); eng.popovers?.syncPosition?.();
        });
        try { st.resizeObs.observe(homeEl); const ib = getInputBox(); if (ib) st.resizeObs.observe(ib); } catch {}
      }

      eng.orb?.setReducedMotion?.(st.red); eng.props?.setReducedMotion?.(st.red); eng.fluid?.setReducedMotion?.(st.red);
      eng.piano?.snapRest?.(); updateDockStates();

      /* B-P0-03: 4323 800ms layered Home intro choreography */
      eng.intro = ht.createHomeIntroController?.(doc, {
        getStage: () => ui.stage, getOrbDrop: () => ui.orbDrop, setFluidIntro: (s) => eng.fluid?.setIntroState?.(s),
        setPianoIntro: (t, ease) => eng.piano?.setIntroAt?.(t, ease), clearPianoIntro: () => eng.piano?.clearIntro?.(),
        getComposerEls: () => [getInputBox(), ui.wsBar, ui.subWrap].filter(Boolean),
        getChromeEls: () => [ui.bar, eng.clock?.el].filter(Boolean),
        isReduced: () => st.red, isSuspended: () => st.susp,
        onComposerReady: () => { st.introComposerReady = true; syncInspire(); },
        onDone: () => { st.introComposerReady = true; syncExclusionZone(); syncInspire(); },
      }) || null;
      if (eng.intro) eng.intro.start(); else { st.introComposerReady = true; syncInspire(); }
      if (!st.susp && ht.DEFAULT_SUBTITLE) setSubtitle(ht.DEFAULT_SUBTITLE, 5200);
      after(() => { if (st.dead || st.mountGen !== gen || !ui.stage) return; tagAux(homeEl); syncExclusionZone(); syncInspire(); eng.props?.syncLayout?.(); if (st.susp) snapFrames(); eng.popovers?.syncPosition?.(); }, 160);
    }

    function applyStudio(instant, changed) {
      const spec = currentStudio(); if (!spec) return;
      syncStageAttrs(spec);
      const snap = Boolean(instant || st.susp || st.red);
      eng.orb?.setBgHex?.(spec.baseBg, snap, !snap); eng.orb?.setRimTint?.(spec.rimTint, spec.rimStrength, snap); syncNativeWhipTint();
      if (eng.props?.setStudioEnv) eng.props.setStudioEnv(spec.propsEnv, snap); else eng.props?.setEnv?.(spec.propsEnv, snap);
      if (snap) { eng.fluid?.setPalette?.(spec.fluid, true); syncExclusionZone(); if (st.susp) { paintOnce(eng.orb); paintOnce(eng.props); } }
      else { if (changed) eng.props?.gentleLiftAll?.(1.25); eng.fluid?.transitionToStudio?.(spec.fluid, false, syncExclusionZone); }
      eng.piano?.snapRest?.(); if (!snap) eng.piano?.triggerSweep?.(0.72, 0.85); updateDockStates();
    }
    function setPreset(nextId) {
      const pid = normalizePresetId(nextId); if (!PRESET_SPECS[pid]) return;
      const changed = pid !== st.presetId; if (!changed && ui.stage) return;
      const hadStage = Boolean(ui.stage); st.presetId = pid; const spec = currentStudio(); st.polarity = spec.polarity;
      if (changed && spec.defaultSkin && (hadStage || !ht.readSavedSkin?.())) {
        st.skinId = spec.defaultSkin; if (hadStage) ht.writeSavedSkin?.(st.skinId);
        eng.orb?.setSkin?.(st.skinId, { instant: Boolean(!hadStage || st.susp || st.red), persist: hadStage, fx: false });
      }
      eng.clock?.syncPresetDefault?.(spec.defaultClockShape, !hadStage); applyStudio(!hadStage, changed);
    }
    function setPolarity(nextPol) { st.polarity = nextPol === 'light' ? 'light' : 'dark'; if (ui.stage) syncNativeWhipTint(); }
    function syncVisibility() {
      if (st.dead) return;
      const html = doc.documentElement, hasHole = html?.getAttribute?.('data-has-browser-hole') === 'true' || Boolean(doc.querySelector?.('[data-has-browser-hole="true"]'));
      const homeEl = doc.querySelector?.('.agy-home');
      if (!homeEl || hasHole) { if (ui.stage) unmount(); return; }
      if (ui.hostHome !== homeEl || !ui.stage) mount(homeEl); else { tagAux(homeEl); refreshLiveStats(); syncInspire(); }
    }
    function setReducedMotion(flag) {
      st.red = Boolean(flag); eng.orb?.setReducedMotion?.(st.red); eng.props?.setReducedMotion?.(st.red); eng.fluid?.setReducedMotion?.(st.red);
      if (st.red) { eng.intro?.finish?.(); eng.jelly?.stop?.(); eng.piano?.snapRest?.(); }
    }
    function setSuspended(flag) {
      const next = Boolean(flag), wasHidden = st.pageHidden; st.pageHidden = Boolean(doc?.hidden);
      if (next === st.susp) { if (next && !st.pageHidden && (wasHidden || eng.orb?.getDrawCount?.() === 0 || eng.props?.getDrawCount?.() === 0)) snapFrames(); return; }
      st.susp = next; eng.orb?.setSuspended?.(st.susp); eng.props?.setSuspended?.(st.susp); eng.fluid?.setSuspended?.(st.susp);
      if (st.susp) { eng.intro?.finish?.(); eng.jelly?.stop?.(); eng.piano?.stop?.(); eng.clock?.stopRaf?.(); }
    }

    return {
      syncVisibility, setPreset, setPolarity, setReducedMotion, setSuspended,
      setOrbSkin: (sid, opts) => { st.skinId = sid || 'classic'; ht.writeSavedSkin?.(st.skinId); const res = eng.orb?.setSkin?.(st.skinId, opts) || st.skinId; syncNativeWhipTint(); if (st.susp) paintOnce(eng.orb); updateDockStates(); return res; },
      pokeOrb: () => eng.orb?.triggerWhip?.('poke_snap'),
      triggerOrbAction: (name) => eng.orb?.playAction?.(name) || false,
      triggerPropSpin: (idx) => eng.props?.triggerShowcaseSpin?.(idx) || null,
      triggerIdleBeat: (beatIdx) => eng.theater?.triggerIdleBeat?.(beatIdx) || null,
      triggerPianoKeyRipple: (amp) => eng.piano?.triggerKey?.(amp),
      playIntro: () => eng.intro?.start?.(),
      triggerRailPushWave: (expanding) => {
        if (ui.stage) sa(ui.stage, 'data-drawer', expanding ? 'open' : 'closed');
        eng.jelly?.trigger?.(Boolean(expanding)); eng.fluid?.triggerRailPushWave?.(Boolean(expanding)); eng.props?.triggerRailTideWave?.(Boolean(expanding));
        if (!st.red && !st.susp && !st.navigatingOut) eng.gaze?.triggerRailGlance?.(Boolean(expanding), getOrbCircle());
      },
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
          mounted: Boolean(ui.stage && ui.stage.isConnected), presetId: st.presetId, studioEnv: spec?.studioId || null, polarity: spec?.polarity || st.polarity, suspended: st.susp,
          backdropEngine: eng.fluid ? 'fluid-1d-verbatim' : 'none', backdropDraws: eng.fluid?.getDrawCount?.() ?? 0, wingCharCount: eng.piano?.getCount?.() ?? 0,
          activeStatsPopover: eng.popovers?.getActive?.() || null, clockShape: cs.shape, clockAnalog: cs.analog,
          intro: eng.intro?.getState?.() || { done: true, active: false, durationMs: 800 },
          inspireCount: eng.inspire?.getCount?.() ?? 0, inspireVisible: Boolean(eng.inspire?.isVisible?.()),
          gazeSource: eng.gaze?.getActiveSource?.() || null, railJelly: eng.jelly?.getStats?.() || null, idleTheater: th, whipTintRgb: st.whipTintRgb,
          orb: eng.orb ? { engine: 'v7-verbatim', ready: Boolean(eng.orb.isReady?.()), skinId: eng.orb.getSkin?.() || st.skinId, glError: os ? os.glError : 0, drawCount: eng.orb.getDrawCount?.() ?? 0, suspended: Boolean(eng.orb.isSuspended?.()), velvetAssetsRequested: { ...st.velvetReq }, snapshot: os } : null,
          props: eng.props ? { engine: 'r21-three-verbatim', webgl2: true, glError: eng.props.getGlError?.() ?? 0, drawCount: eng.props.getDrawCount?.() ?? 0, suspended: Boolean(eng.props.isSuspended?.()), sculptures: eng.props.getSnapshots?.() || [] } : null,
        };
      },
      destroy() { if (st.dead) return; st.dead = true; unmount(); },
    };
  }

  mods.homeStage = { createHomeStageController, PRESET_IDS: mods.homeHelpers?.PRESET_IDS || ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'] };
})(typeof window !== 'undefined' ? window : globalThis);
