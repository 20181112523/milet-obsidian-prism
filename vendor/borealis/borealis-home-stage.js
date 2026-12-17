(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeStage) return;

  const isFn = (f) => typeof f === 'function';

  function createHomeStageController(doc, { onPresetSelected } = {}) {
    const hh = mods.homeHelpers || {}, ht = mods.homeTheater || {}, u = hh.u || {};
    const PRESET_IDS = hh.PRESET_IDS || ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'], PRESET_SPECS = hh.PRESET_SPECS || {};
    const normPreset = hh.normalizePresetId || ((id) => (PRESET_SPECS[id] ? id : 'terracotta')), resolveStudio = hh.resolveStudio;
    const { T, qs, sa, ga, ra, rect, addAll, hasHole, isMOff, bindTpSurge } = u;
    const mk = (t, c, a, txt) => u.mkNode(doc, t, c, a, txt), vw = () => Number(root.innerWidth) || 1280;

    const ui = {}, e = { f: null, o: null, p: null, pop: null, pi: null, cl: null, th: null, as: null, it: null, is: null, jl: null, gz: null };
    const st = {
      presetId: 'terracotta', appPr: '', polarity: ga(doc?.documentElement, 'data-ag-borealis-polarity') === 'dark' ? 'dark' : 'light', skinId: ht.readSavedSkin?.() || 'classic', whip: [0.32, 0.59, 1.0],
      susp: false, extSusp: false, visSusp: false, red: false, extRed: false, pHid: !!doc?.hidden, dead: false,
      cFoc: false, compF: false, navOut: false, cRdy: false, wasAct: false, lOrb: null, lConv: false, lSbClick: 0,
      gen: 0, homeW: 0, uReqAt: 0, sAt: 0, uSig: '', subIdle: 0, subSwap: 0,
      ro: null, tx: -999, ty: -999, vReq: { pile: false, normal: false },
    };
    let pBtns = [], sBtns = [], lsns = [];
    const tmrs = new Set();

    const after = (fn, ms) => { if (!isFn(root.setTimeout)) return 0; const id = root.setTimeout(() => { tmrs.delete(id); if (!st.dead) fn(); }, ms); tmrs.add(id); return id; };
    const clrT = (id) => { if (id) { tmrs.delete(id); root.clearTimeout?.(id); } };
    const listen = (t, ev, fn, o) => { if (t?.addEventListener) { t.addEventListener(ev, fn, o); lsns.push([t, ev, fn, o]); } };
    const getRail = () => qs(doc, `${T('sidebar-split')} > div:first-child`), getIB = () => qs(ui.hh, T('agent-input-box'));
    const isRailExp = () => (rect(getRail())?.width || 0) > 120, effPreset = () => (st.polarity === 'dark' ? 'deep_night' : st.presetId), curStudio = () => (resolveStudio ? resolveStudio(effPreset()) : null);
    const isRed = () => !!(st.extRed || isMOff(doc));
    const pushRed = () => { st.red = isRed(); e.f?.setReducedMotion?.(st.red); e.o?.setReducedMotion?.(st.red); e.p?.setReducedMotion?.(st.red); };
    const stopAnims = () => { e.it?.finish?.(); e.jl?.stop?.(); };
    const syncAttrs = (s) => { if (!s) return; const h = doc?.documentElement; if (h && ga(h, 'data-ag-borealis-preset') !== st.presetId) sa(h, 'data-ag-borealis-preset', st.presetId); if (ui.stage) { sa(ui.stage, 'data-env', s.studioId); sa(ui.stage, 'data-drawer', isRailExp() ? 'open' : 'closed'); } };
    function syncWhip() {
      const pol = curStudio()?.polarity || st.polarity;
      st.whip = ht.resolveWhipTintRgb ? ht.resolveWhipTintRgb(pol, st.skinId) : (pol === 'dark' ? [1, 1, 1] : [0.32, 0.59, 1.0]);
      if (ui.wc?.style) ui.wc.style.filter = 'none';
      e.o?.setWhipTintRgb?.(st.whip);
    }
    const paintOnce = (h) => { if (!h || st.dead || doc?.hidden) return; try { if (h.isSuspended?.()) { h.setSuspended?.(false); h.setSuspended?.(true); } else h.paintNow?.(); } catch {} };
    const snapFrames = () => { if (st.dead || doc?.hidden) return; const s = curStudio(); if (s) e.f?.setPalette?.(s.fluid, true); paintOnce(e.o); paintOnce(e.p); };
    function setSub(text, holdMs = 3400) {
      if (!ui.sw || !ui.sb || st.dead) return;
      clrT(st.subIdle); clrT(st.subSwap); st.subIdle = st.subSwap = 0;
      if (!text) return sa(ui.sw, 'data-idle', 'true');
      sa(ui.sw, 'data-idle', 'false');
      if (ui.sb.textContent && ui.sb.textContent !== text && !st.red && !st.susp) {
        sa(ui.sb, 'data-swapping', 'true');
        st.subSwap = after(() => { st.subSwap = 0; if (!ui.sb) return; ui.sb.textContent = text; ra(ui.sb, 'data-swapping'); }, 120);
      } else { ra(ui.sb, 'data-swapping'); ui.sb.textContent = text; }
      if (holdMs > 0) st.subIdle = after(() => { st.subIdle = 0; sa(ui.sw, 'data-idle', 'true'); }, holdMs);
    }
    const restSub = () => { if (st.cFoc && ht.FOCUS_SUBTITLE) setSub(ht.FOCUS_SUBTITLE, 0); else if (ht.DEFAULT_SUBTITLE) setSub(ht.DEFAULT_SUBTITLE, 3400); };
    const getOrbC = () => { const r = rect(ui.os); if (r && r.width > 10) return (st.lOrb = { cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5, r: r.width * 0.5 }); const sr = rect(ui.stage); return (st.lOrb = { cx: (sr?.left || 0) + (sr?.width || 1180) * 0.62, cy: (sr?.top || 0) + (sr?.height || 860) * 0.34, r: 68 }); };
    const syncExcl = () => { if (!e.f?.setExclusionZone || !ui.oc) return; const r = rect(ui.oc); if (r && r.width > 0 && r.height > 0) e.f.setExclusionZone({ cx: r.left + r.width * 0.5, cy: r.top + r.height * 0.5, halfW: r.width * 0.5, halfH: r.height * 0.5 }); };
    const syncInsp = () => { if (!e.is || !ui.stage) return; const b = getIB(); e.is.syncPosition(ui.stage, b, ui.br); e.is.syncBloom({ introReady: st.cRdy, islandOpen: !!e.pop?.getActive?.(), hasPayload: ht.hasComposerPayload ? ht.hasComposerPayload(b) : false, focused: st.cFoc }); };
    const syncLay = () => { e.pi?.invalidateLayout?.(); syncExcl(); syncInsp(); };
    const getPodium = () => { const sr = rect(ui.stage); if (!sr || sr.width < 10) return null; const o = getOrbC(), b = rect(getIB()); return { cx: o.cx - sr.left, cy: o.cy - sr.top, diameter: Math.max(220, Math.min(sr.width < 820 ? 256 : 392, o.r * 2 * 2.86)), composerX: b ? (b.left + b.width * 0.5) - sr.left : sr.width * 0.5, composerY: b ? (b.top + b.height * 0.5) - sr.top : sr.height * 0.78 }; };
    const trigJelly = (btn) => { if (!btn || st.red || st.susp) return; ra(btn, 'data-jelly'); void btn.offsetWidth; sa(btn, 'data-jelly', 'true'); after(() => ra(btn, 'data-jelly'), 380); };
    function syncDock() {
      const eff = effPreset();
      for (const b of pBtns) sa(b, 'aria-pressed', ga(b, 'data-preset') === eff);
      st.skinId = e.o?.getSkin?.() || st.skinId || 'classic';
      for (const b of sBtns) sa(b, 'aria-pressed', ga(b, 'data-skin') === st.skinId);
      const ap = e.pop?.getActive?.() || null;
      sa(ui.qb, 'data-expanded', ap === 'quotas'); sa(ui.ob, 'data-expanded', ap === 'overview'); sa(ui.hh, 'data-island-open', !!ap);
      e.f?.setForegroundFocus?.(!!ap); syncInsp();
      if (ap) {
        e.th?.yieldActivity?.();
        const fA = () => { if (st.dead || e.pop?.getActive?.() !== ap) return; const a = e.pop?.getTopCenterAnchor?.(); if (a) e.gz?.setSource?.('popover', a.x, a.y); };
        if (isFn(root.requestAnimationFrame)) root.requestAnimationFrame(fA); else fA();
      } else e.gz?.setSource?.('popover', null, null);
    }

    const pushRailWave = (exp) => {
      const x = !!exp;
      if (ui.stage) sa(ui.stage, 'data-drawer', x ? 'open' : 'closed');
      e.jl?.trigger?.(x); e.f?.triggerRailPushWave?.(x); e.p?.triggerRailTideWave?.(x); e.pi?.invalidateLayout?.();
      if (!st.red && !st.susp && !st.navOut) e.gz?.triggerRailGlance?.(x, getOrbC());
    };
    function refreshStats() {
      if (st.dead || !ui.qb || !ui.ob) return false;
      const pc = mods.prismCompat, snap = pc?.readHomeTelemetry?.() || { quotas: {}, usage: null }, qI = [], oI = [];
      if (snap.quotas?.gemini) qI.push({ dot: 'is-cobalt', label: 'Gemini', value: `${snap.quotas.gemini.pct}%` });
      if (snap.quotas?.partner) qI.push({ dot: 'is-sage', label: 'Claude', value: `${snap.quotas.partner.pct}%`, sepBefore: qI.length > 0 });
      const qCh = ht.fillRuler?.(doc, ui.qb, qI, '配额池'), live = snap.usage || pc?.readRealUsageBreakdown?.() || null;
      const lS = Number(live?.sessions) || 0, lT = Number(live?.totalTokens ?? live?.tokens ?? live?.total) || 0, hasLive = lS > 0 || lT > 0;
      if (lS > 0 && lT > 0 && ht.writeCachedUsage) st.uSig = ht.writeCachedUsage(lS, lT, st.uSig);
      const src = hasLive ? { sessions: lS, totalTokens: lT } : (ht.readCachedUsage?.() || null), tok = src && src.totalTokens > 0 ? (pc?.formatCompactTokens?.(src.totalTokens) || '') : '';
      if (src && src.sessions > 0) oI.push({ dot: '', value: String(src.sessions), label: '会话', valFirst: true });
      if (tok) oI.push({ dot: '', value: tok, label: '', sepBefore: oI.length > 0 });
      const oCh = ht.fillRuler?.(doc, ui.ob, oI, '本地脉搏');
      if (qCh !== false || oCh !== false || e.pop?.getActive?.()) e.pop?.refresh?.();
      if (!hasLive) {
        const b = root.__agPrismUsageBridge;
        if (b?.listSummaries && (!isFn(b.isOnline) || b.isOnline()) && Date.now() - st.uReqAt > 1200) {
          st.uReqAt = Date.now(); const g = st.gen;
          pc?.requestUsageSummary?.(() => { if (!st.dead && st.gen === g) refreshStats(); });
        }
      }
      return hasLive;
    }

    const bindMag = (node, maxPx = 6) => ht.attachMagnetic6px?.(node, { maxPx, isDisabled: () => st.red || st.susp, listen });

    function buildBar() {
      const bar = mk('div', 'ag-br-home-bar', { 'data-testid': 'borealis-home-dock' });
      const mkBtn = (p) => { const b = mk('button', 'ag-br-ruler-btn', { type: 'button', 'data-panel': p, 'data-testid': `borealis-home-${p}-btn`, 'data-expanded': 'false' }); b.addEventListener('click', (ev) => { ev.stopPropagation(); trigJelly(b); e.pop?.open?.(p); }); bindMag(b, 6); return b; };
      ui.qb = mkBtn('quotas'); ui.ob = mkBtn('overview');
      const controls = mk('div', 'ag-br-ruler-controls'), pGrp = mk('div', 'ag-br-home-dock-group');
      for (const pid of PRESET_IDS) {
        const spec = PRESET_SPECS[pid]; if (!spec) continue;
        const btn = mk('button', 'ag-br-swatch-btn', { type: 'button', 'data-preset': pid, 'aria-label': `Studio preset ${spec.label}`, title: spec.label });
        btn.style.background = spec.swatch; bindMag(btn, 4);
        btn.addEventListener('click', () => { const r = rect(btn); st.polarity = spec.polarity; setPreset(pid); setSub(`已切换至「${spec.label}」画室`); onPresetSelected?.(pid, { originX: r ? Math.round(r.left + r.width * 0.5) : undefined, originY: r ? Math.round(r.top + r.height * 0.5) : undefined, syncPolarity: true }); });
        pBtns.push(btn); pGrp.appendChild(btn);
      }
      const sGrp = mk('div', 'ag-br-home-dock-group'), orbEng = root.__agPrismBorealisOrbEngine;
      const skins = orbEng?.SKINS || {}, skinOrder = orbEng?.SKIN_IDS || ['classic', 'aurora', 'mint_sky', 'amber_gold'], swMap = ht.SKIN_SW || {};
      for (const sid of skinOrder) {
        const sSpec = skins[sid], btn = mk('button', 'ag-br-swatch-btn is-pearl', { type: 'button', 'data-skin': sid, 'aria-label': `Orb skin ${sSpec?.en || sid}`, title: sSpec?.name || sid });
        btn.style.background = sid === 'amber_gold' ? '#f7e86d' : (sSpec?.swatch || swMap[sid] || '#456bd1'); bindMag(btn, 4);
        btn.addEventListener('click', () => {
          st.skinId = sid; ht.writeSavedSkin?.(sid); e.o?.setSkin?.(sid, { persist: true, instant: st.susp || st.red, fx: !st.susp && !st.red });
          syncWhip(); if (st.susp) paintOnce(e.o); const o = getOrbC(); e.f?.triggerRadialPulse?.(o.cx, o.cy, 0.78);
          setSub(`极光球已换装「${sSpec?.name || sid}」丝绒皮肤`); syncDock();
        });
        sBtns.push(btn); sGrp.appendChild(btn);
      }
      addAll(controls, [pGrp, mk('span', 'ag-br-group-sep'), sGrp]);
      addAll(bar, [ui.qb, mk('span', 'ag-br-ruler-divider'), ui.ob, mk('span', 'ag-br-ruler-divider'), controls]);
      ui.br = bar; refreshStats(); return bar;
    }

    function unmount() {
      st.gen += 1; st.cFoc = st.compF = st.navOut = st.cRdy = false; st.appPr = '';
      ra(doc?.documentElement, 'data-ag-borealis-home-active');
      for (const id of tmrs) root.clearTimeout?.(id); tmrs.clear(); st.subIdle = st.subSwap = 0;
      for (const [t, ev, fn, o] of lsns) { try { t?.removeEventListener?.(ev, fn, o); } catch {} } lsns = [];
      if (st.ro) { try { st.ro.disconnect(); } catch {} st.ro = null; }
      try { e.gz?.clearAll?.(); } catch {} e.gz = null;
      for (const k of ['it', 'jl', 'is', 'th', 'cl', 'pi', 'pop', 'f', 'o', 'p']) { try { e[k]?.destroy?.(); } catch {} e[k] = null; }
      try { e.as?.revokeFallbacks?.(); } catch {} e.as = null;
      ui.stage?.remove?.(); ht.clearHomeAuxDom?.(ui);
      if (ui.hh) for (const a of ['data-ag-br-home-ready', 'data-island-open', 'data-retreating', 'data-prop-hover', 'data-prop-dragging']) ra(ui.hh, a);
      for (const k of Object.keys(ui)) ui[k] = null; pBtns = []; sBtns = [];
    }
    const syncFoc = (box, on) => { const c = qs(box, '.surface-composer-card') || qs(ui.hh, '.surface-composer-card'); for (const el of [box, c]) if (el) { if (on) sa(el, 'data-ag-borealis-focused', '1'); else ra(el, 'data-ag-borealis-focused'); } };

    function mount(homeEl) {
      if (st.dead || !homeEl || !resolveStudio || (ui.hh === homeEl && ui.stage?.isConnected)) return;
      unmount();
      const pa = ga(doc?.documentElement, 'data-ag-borealis-polarity'); if (pa === 'dark' || pa === 'light') st.polarity = pa;
      const gen = ++st.gen, spec = curStudio(), railOpen = isRailExp();
      st.appPr = effPreset(); st.pHid = !!doc?.hidden; st.red = isRed(); ui.hh = homeEl;
      bindTpSurge?.(effPreset);
      sa(homeEl, 'data-ag-br-home-ready', '1'); sa(doc?.documentElement, 'data-ag-borealis-home-active', '1'); sa(doc?.documentElement, 'data-ag-borealis-preset', st.presetId);
      ui.stage = mk('section', 'ag-br-home-stage-layer', { 'data-testid': 'borealis-home-stage', 'data-env': spec.studioId, 'data-drawer': railOpen ? 'open' : 'closed' });
      ui.bg = mk('canvas', 'ag-br-home-bg-canvas', { id: 'fluidBgCanvas' });
      ui.sg = mk('canvas', 'ag-br-home-surge-canvas'); ui.pr = mk('canvas', 'ag-br-home-props-canvas');
      addAll(ui.stage, [ui.bg, ui.sg, ui.pr]);
      e.jl = ht.createHomeRailJellyController?.(doc, { getStage: () => ui.stage, isReduced: () => st.red, isSuspended: () => st.susp, onStep() { syncExcl(); e.pop?.syncPosition?.(); syncInsp(); } }) || null;
      if (e.jl?.el) ui.stage.appendChild(e.jl.el);
      e.gz = ht.createOrbGazeController?.({ applyTarget: (x, y) => e.o?.setExternalLookTarget?.(x, y) }) || null;
      const titleEl = mk('h1', 'ag-br-home-title', { 'aria-label': 'Make it real' });
      if (isFn(hh.createWingPianoController)) e.pi = hh.createWingPianoController(doc, titleEl, { getSpec: curStudio, isSuspended: () => st.susp, isReduced: () => st.red });
      ui.os = mk('span', 'ag-br-home-orb-slot', { 'data-testid': 'borealis-home-orb' });
      ui.oc = mk('canvas', 'ag-br-home-orb-canvas', { id: 'orb', 'aria-label': 'Borealis 3D Velvet Orb' });
      ui.wc = mk('canvas', 'ag-br-home-whip-canvas');
      ui.or = mk('button', 'ag-br-orb-reset-btn', { type: 'button', 'data-visible': 'false', 'aria-label': 'Reset orb orientation' }, '↺ 回正');
      bindMag(ui.or, 5);
      ui.or.addEventListener('click', (ev) => { ev.stopPropagation(); e.o?.resetOrientation?.(); if (st.susp) paintOnce(e.o); sa(ui.or, 'data-visible', 'false'); setSub('3D 丝绒极光球已轻盈回正'); });
      ui.od = addAll(mk('span', 'ag-br-orb-drop'), [addAll(mk('span', 'ag-br-orb-anchor'), [ui.oc, ui.wc]), ui.or]);
      ui.os.appendChild(ui.od);
      const heroRow = addAll(mk('div', 'ag-br-home-hero'), [titleEl, ui.os]);
      ui.sb = mk('p', 'ag-br-home-subtitle'); ui.sw = addAll(mk('div', 'ag-br-home-subtitle-wrap', { 'data-idle': 'true' }), [ui.sb]);
      e.cl = ht.createClockController?.(doc, { isReduced: () => st.red, isSuspended: () => st.susp, after, onInteract(r, m, msg) { e.th?.yieldActivity?.(); if (r) { e.f?.triggerRadialPulse?.(r.left + r.width * 0.5, r.top + r.height * 0.5, m ? 0.85 : 0.65); if (m) e.f?.pulseTypingBeat?.(0.5); } if (m) e.p?.gentleLiftAll?.(0.7); setSub(msg); } }) || null;
      e.cl?.syncPresetDefault?.(spec.defaultClockShape, true);
      e.is = ht.createInspirationRowController?.(doc, {
        isDisabled: () => st.red || st.susp, listen,
        onSelect(def) {
          const box = getIB(); e.th?.yieldActivity?.();
          if (box && ht.writeComposerDraft?.(doc, box, def.promptSeed)) { st.cFoc = true; syncFoc(box, true); e.f?.setComposerActive?.(true); e.gz?.guideComposer?.(box); }
          e.p?.gentleLiftAll?.(1.4); e.o?.triggerWhip?.('poke_snap', { p: [0.15, -0.25, 0.94], strength: 1.05 }); e.f?.pulseTypingBeat?.(0.85); e.pi?.triggerKey?.(1.0);
          setSub('已填入起步灵感，可直接补充细节或回车发送', 3600); syncInsp();
        },
      }) || null;
      addAll(ui.stage, [heroRow, ui.sw, e.cl?.el, e.is?.el, buildBar()].filter(Boolean));
      homeEl.insertBefore(ui.stage, homeEl.firstChild || null); ht.tagHomeAuxDom?.(doc, homeEl, ui);

      if (isFn(mods.createHomeStatsPopoversController)) {
        try { e.pop = mods.createHomeStatsPopoversController(doc, { hostEl: ui.stage, getStageCenterX: () => { const sr = rect(ui.stage); return sr && sr.width > 10 ? sr.left + sr.width * 0.5 : vw() * 0.5; }, isReducedMotion: () => st.red || st.susp, onStateChange: syncDock }); }
        catch { e.pop = null; }
      }
      const kickUsage = () => { if (!st.dead && st.gen === gen && !refreshStats()) mods.prismCompat?.requestUsageSummary?.(() => { if (!st.dead && st.gen === gen) refreshStats(); }); };
      kickUsage(); for (const ms of [220, 620, 1400, 2600, 4200]) after(kickUsage, ms);
      listen(root, 'ag-prism-usage-updated', kickUsage, false);
      listen(root, 'storage', (ev) => { if (!ev?.key || String(ev.key).includes('usage')) kickUsage(); }, false);

      const fluidEng = root.__agPrismBorealisFluidEngine;
      if (fluidEng?.createFluidBackdrop) {
        try { e.f = fluidEng.createFluidBackdrop(ui.bg, ui.sg, spec.fluid, false, railOpen, st.susp); e.f?.setPodiumAnchorProvider?.(getPodium); e.f?.setPalette?.(spec.fluid, true); e.f?.setReducedMotion?.(st.red); e.f?.setSuspended?.(st.susp); syncExcl(); }
        catch { e.f = null; }
      }
      const alive = () => !st.dead && st.gen === gen && !!ui.stage;
      e.as = ht.createVelvetAssetLoader?.({ isAlive: alive, after, markReq(rel) { const s = String(rel); if (s.includes('pile')) st.vReq.pile = true; if (s.includes('normal')) st.vReq.normal = true; } }) || null;

      const orbEng = root.__agPrismBorealisOrbEngine;
      if (orbEng?.createBorealisOrbHost) {
        try {
          e.o = orbEng.createBorealisOrbHost({
            orbCanvas: ui.oc, whipCanvas: ui.wc, initialBgHex: spec.baseBg, initialRimTint: spec.rimTint, initialRimStrength: spec.rimStrength, initialSuspended: st.susp,
            loadAssetUrl: (rel) => e.as ? e.as.loadAssetUrl(rel) : Promise.reject(new Error('no_asset_loader')),
            onReady() {
              if (st.dead || st.gen !== gen || !e.o) return; const cur = curStudio();
              st.red = isRed(); e.o.setReducedMotion?.(st.red);
              if (st.skinId) e.o.setSkin?.(st.skinId, { instant: true, persist: false, fx: false });
              e.o.setBgHex?.(cur.baseBg, true, false); e.o.setRimTint?.(cur.rimTint, cur.rimStrength, true);
              syncWhip(); if (st.susp && !doc?.hidden) paintOnce(e.o); syncDock();
            },
            onSkinChange: () => { syncWhip(); syncDock(); },
            onTiltChange: (tilted) => sa(ui.or, 'data-visible', !!tilted),
            onRetreatChange: (retreating) => sa(ui.hh, 'data-retreating', !!retreating),
          });
          e.o?.setReducedMotion?.(st.red);
        } catch { e.o = null; }
      }
      const propsEng = root.__agPrismBorealisProps3DEngine, hints = ht.PROP_HINTS || {};
      if (propsEng?.createProps3DStage) {
        try {
          e.p = propsEng.createProps3DStage({
            canvas: ui.pr, stageEl: homeEl, initialEnv: spec.propsEnv, getOrbCircle: getOrbC, initialSuspended: st.susp,
            interactiveUiSelector: 'button, a, input, select, [role="combobox"], [contenteditable="true"], .ag-br-home-bar, .ag-br-clock, .ag-br-home-orb-slot, .ag-br-inspire-row, .hv4-island-stack, .surface-composer, [data-testid="agent-input-box"], [data-ag-br-home-ws-bar="1"]',
            onDragLook(cx, cy, sp) { e.gz?.setSource?.('drag', cx, cy); e.f?.setSculptureProximity?.(cx, cy); if (cx != null && sp) setSub(`极光球正盯着手中 360° 翻滚的「${sp.label || '陶瓷雕塑'}」，松手感受失重流体阻尼！`, 0); else restSub(); },
            onSculptureHover(sp) {
              sa(ui.hh, 'data-prop-hover', !!sp);
              if (sp) { setSub(`${sp.label || '陶瓷雕塑'} · ${hints[sp.id] || sp.hint || '轻弹失重自转 · 按住 360° 悬浮翻滚把玩'}`, 0); if (u.fin(sp.screenX) && u.fin(sp.screenY)) e.gz?.setSource?.('hover', sp.screenX, sp.screenY); }
              else { e.gz?.setSource?.('hover', null, null); e.f?.setSculptureProximity?.(null, null); restSub(); }
            },
            onSculptureTap(sp, x, y) { e.th?.yieldActivity?.(); e.o?.glanceAt?.(x, y, 760); e.f?.triggerRadialPulse?.(x, y, 0.55); setSub(`「${sp?.label || '陶瓷雕塑'}」在失重空间里轻盈旋身，极光球正好奇地瞥向它`, 3200); },
            onOrbGraze(cx, cy, sp) { e.o?.triggerPropBump?.(cx, cy); setSub(`${sp?.label || '陶瓷雕塑'} 轻掠极光球安全圈，激起一缕清透张力丝带`, 3400); },
          });
          e.p?.setReducedMotion?.(st.red); e.p?.setSafeLeftInset?.(0, true); if (st.susp) paintOnce(e.p);
        } catch { e.p = null; }
      }
      e.th = ht.createIdleTheaterController?.(doc, {
        isSuspended: () => st.susp, isReduced: () => st.red, isBusy: () => !!(st.cFoc || e.pop?.getActive?.() || st.navOut),
        spinSculpture: (idx) => e.p?.triggerShowcaseSpin?.(idx) || null, orbLookAt: (x, y) => e.gz?.setSource?.('idle', x, y),
        orbHappy: () => e.o?.setExpression?.('happy', false), sweepTitle: (amp, dur) => e.pi?.triggerSweep?.(amp, dur),
        orbRibbonFlourish: () => { e.o?.triggerWhip?.('pet_ribbon', false); e.o?.triggerWhip?.('eye_sweep', 1); },
      }) || null;

      const fireSend = (boxEl) => {
        const now = Date.now(); if (now - st.sAt < 350) return;
        st.sAt = now; const box = boxEl || getIB(); root.__agPrismBorealisLastHomeSendAt = now;
        try { if (isFn(root.CustomEvent) && isFn(root.dispatchEvent)) root.dispatchEvent(new root.CustomEvent('ag-borealis-home-send', { detail: { at: now, box } })); } catch {}
        e.pop?.close?.(); e.th?.yieldActivity?.(); st.navOut = true; e.gz?.setLocked?.(true);
        after(() => { st.navOut = false; e.gz?.setLocked?.(false); }, 900);
        if (st.red || st.susp) return;
        e.o?.setAiMode?.('thinking'); e.o?.triggerWhip?.('centrifugal_fling', { w: [2.2, 4.4, 3.4], strength: 2.1 }); e.o?.triggerWhip?.('eye_sweep', 1);
        e.pi?.triggerSweep?.(0.92, 0.72); e.p?.gentleLiftAll?.(1.6); e.f?.triggerSendMorph?.();
        const orb = getOrbC();
        if (mods.homeSurge?.triggerSendBreakthrough) mods.homeSurge.triggerSendBreakthrough(orb.cx, orb.cy, effPreset());
        else if (e.f?.triggerSendBreakthrough) e.f.triggerSendBreakthrough((curStudio()?.polarity || st.polarity) === 'dark' ? '#0e111a' : '#faf9f7', orb.cx, orb.cy, () => { e.f?.clearSurge?.(); }, 580);
      };
      const fireRail = (exp) => {
        pushRailWave(exp);
        if (ui.hh) { ht.tagHomeAuxDom?.(doc, ui.hh, ui); after(() => { if (!st.dead && ui.hh && !st.visSusp) { ht.tagHomeAuxDom?.(doc, ui.hh, ui); e.pi?.invalidateLayout?.(); } }, 400); }
      };

      listen(homeEl, 'pointermove', (ev) => {
        if (st.dead || st.susp) return;
        e.pi?.setPointer?.(ev.clientX, ev.clientY); e.f?.setPointer?.(ev.clientX, ev.clientY);
        if (Math.hypot(ev.clientX - st.tx, ev.clientY - st.ty) > 6) { st.tx = ev.clientX; st.ty = ev.clientY; e.th?.yieldActivity?.(); }
      }, { passive: true });
      listen(homeEl, 'pointerdown', () => { if (!st.dead && !st.susp) e.th?.yieldActivity?.(); }, { passive: true });
      listen(homeEl, 'pointerleave', () => { e.pi?.setPointer?.(null, null); e.f?.setPointer?.(null, null); }, { passive: true });
      listen(homeEl, 'input', (ev) => { const b = ev?.target?.closest?.(T('agent-input-box')); if (st.dead || !b) return; syncInsp(); if (st.susp) return; e.th?.yieldActivity?.(); e.f?.pulseTypingBeat?.(0.9); e.pi?.triggerKey?.(1.0); e.gz?.guideComposer?.(b); }, true);
      listen(homeEl, 'compositionend', (ev) => { const b = ev?.target?.closest?.(T('agent-input-box')); if (!st.dead && b) { syncInsp(); if (!st.susp) e.gz?.guideComposer?.(b); } }, true);
      listen(homeEl, 'focusin', (ev) => {
        const b = ev?.target?.closest?.(T('agent-input-box')); if (!b) return;
        st.cFoc = true; e.th?.yieldActivity?.(); syncFoc(b, true); e.f?.setComposerActive?.(true);
        if (ht.FOCUS_SUBTITLE) setSub(ht.FOCUS_SUBTITLE, 0);
        if (!st.compF && !st.susp && !st.navOut) { st.compF = true; if (e.o?.getSnapshot?.()?.aiMode === 'idle') e.o?.setAiMode?.('wake'); }
        if (!st.susp) e.gz?.guideComposer?.(b); syncInsp();
      }, true);
      listen(homeEl, 'focusout', (ev) => {
        const b = ev?.target?.closest?.(T('agent-input-box')); if (!b || (ev.relatedTarget && b.contains?.(ev.relatedTarget))) return;
        st.cFoc = st.compF = false; syncFoc(b, false);
        e.f?.setComposerActive?.(false); e.gz?.setSource?.('typing', null, null);
        if (!st.navOut) { e.o?.setAiMode?.('idle'); if (ht.DEFAULT_SUBTITLE) setSub(ht.DEFAULT_SUBTITLE, 3400); }
        syncInsp();
      }, true);
      const onEnter = (ev) => {
        if (st.dead || st.susp || !ui.hh || !ui.hh.isConnected) return;
        const t = ev?.target; if (!t || (t !== ui.hh && !ui.hh.contains?.(t))) return;
        e.th?.yieldActivity?.();
        const b = t.closest?.(T('agent-input-box')) || getIB(); if (!b || !ht.isValidHomeEnter?.(doc, b, ev)) return;
        if (!ht.hasComposerPayload?.(b)) return void e.o?.triggerWhip?.('eye_sweep', 1);
        fireSend(b);
      };
      const SEND_SEL = `${T('send-button')},${T('input-send-button')},${T('borealis-action-orb')},.ag-br-orb-btn,.ag-br-action-orb-btn,button[type="submit"]`;
      const QUICK_SEL = '[data-testid*="prompt-card"],[data-testid*="starter"],[data-testid*="quick-start"],[data-testid*="suggestion-card"],[data-testid*="example-prompt"],[data-testid*="template-card"]';
      const onHomeClick = (ev) => {
        if (st.dead || st.susp || !ui.hh || !ui.hh.isConnected) return;
        const t = ev?.target; if (!t || !ui.hh.contains?.(t)) return;
        const btn = t.closest?.(SEND_SEL);
        if (btn) {
          if (btn.disabled || ga(btn, 'aria-disabled') === 'true') return;
          const oSt = ga(btn.closest?.('[data-orb-state]'), 'data-orb-state');
          if (oSt === 'idle' || oSt === 'running' || oSt === 'waiting' || oSt === 'settling') return;
          const b = btn.closest?.(T('agent-input-box')) || getIB();
          if (b && (oSt === 'voice' || ht.hasComposerPayload?.(b))) fireSend(b);
          return;
        }
        const qk = t.closest?.(QUICK_SEL);
        if (qk && !qk.closest?.('.ag-br-home-stage-layer')) fireSend(getIB());
      };
      const addTop = (ev, fn) => { listen(root, ev, fn, true); listen(doc, ev, fn, true); };
      addTop('keydown', (ev) => { if (!ev._agBrHkd) { ev._agBrHkd = 1; onEnter(ev); } });
      addTop('click', (ev) => { if (!ev._agBrHcl) { ev._agBrHcl = 1; onHomeClick(ev); } });
      listen(doc, 'click', (ev) => {
        if (st.dead || st.susp) return;
        const t = ev?.target;
        if (t?.closest?.(T('conversation-row-sidebar'))) { st.lSbClick = Date.now(); return; }
        const tb = t?.closest?.(`${T('sidebar-toggle')},${T('toggle-sidebar-button')}`); if (tb) fireRail(ga(tb, 'aria-expanded') !== 'true');
      }, true);
      listen(root, 'ag-borealis-sidebar-toggle', (ev) => { if (!st.dead && !st.susp) fireRail(!!ev?.detail?.expanded); }, false);
      listen(doc, 'pointerdown', (ev) => { const t = ev?.target; if (e.pop?.getActive?.() && !e.pop.contains(t) && !ui.qb?.contains?.(t) && !ui.ob?.contains?.(t)) e.pop.close(); }, true);
      listen(doc, 'keydown', (ev) => { if (ev?.key === 'Escape' && e.pop?.getActive?.()) e.pop.close(); }, true);

      const onReveal = () => {
        if (st.dead || st.gen !== gen) return;
        st.pHid = !!doc?.hidden;
        if (st.pHid) return stopAnims();
        e.cl?.sync?.(false); refreshStats(); syncExcl(); syncInsp(); if (st.susp) snapFrames();
      };
      listen(doc, 'visibilitychange', onReveal, false); listen(root, 'focus', onReveal, false);

      if (isFn(root.ResizeObserver)) {
        const rail = getRail(); ui.rr = rail; st.homeW = rect(homeEl)?.width || 0;
        st.ro = new root.ResizeObserver((entries) => {
          if (st.dead || st.gen !== gen) return;
          let visCh = false, railOnly = entries.length > 0;
          for (const en of entries) {
            if (en.target === ui.rr) { if (!st.visSusp) ht.syncRailWidth?.(doc, ui, en.contentRect?.width ?? rect(ui.rr)?.width ?? 0); continue; }
            railOnly = false;
            if (en.target === homeEl) {
              const w = en.contentRect?.width || 0, h = en.contentRect?.height || 0;
              if (w <= 0 || h <= 0 || st.visSusp) { visCh = true; continue; }
              if (!st.susp && w > 20 && st.homeW > 20 && Math.abs(w - st.homeW) >= 28) fireRail(w < st.homeW);
              if (w > 20) st.homeW = w;
            }
          }
          if (visCh) { syncVisibility(); if (st.visSusp) return; }
          if (!st.visSusp && !railOnly) ht.tagHomeAuxDom?.(doc, homeEl, ui);
          syncLay(); if (st.susp) snapFrames(); e.pop?.syncPosition?.();
        });
        try { st.ro.observe(homeEl); const ib = getIB(); if (ib) st.ro.observe(ib); if (rail) st.ro.observe(rail); } catch {}
      }

      pushRed(); e.pi?.snapRest?.(); syncDock();

      e.it = ht.createHomeIntroController?.(doc, {
        getStage: () => ui.stage, getOrbDrop: () => ui.od, setFluidIntro: (s) => e.f?.setIntroState?.(s),
        setPianoIntro: (t, ease) => e.pi?.setIntroAt?.(t, ease), clearPianoIntro: () => e.pi?.clearIntro?.(),
        getComposerEls: () => [getIB(), ui.wsBar, ui.sw].filter(Boolean),
        getChromeEls: () => [ui.br, e.cl?.el].filter(Boolean),
        isReduced: () => st.red, isSuspended: () => st.susp,
        onComposerReady: () => { st.cRdy = true; syncInsp(); },
        onDone: () => { st.cRdy = true; syncLay(); },
      }) || null;
      if (e.it) e.it.start(); else { st.cRdy = true; syncInsp(); }
      if (!st.susp && ht.DEFAULT_SUBTITLE) setSub(ht.DEFAULT_SUBTITLE, 5200);
      after(() => { if (st.dead || st.gen !== gen || !ui.stage || st.visSusp) return; ht.tagHomeAuxDom?.(doc, homeEl, ui); syncLay(); e.p?.syncLayout?.(); if (st.susp) snapFrames(); e.pop?.syncPosition?.(); }, 160);
    }

    function applyStudio(instant, changed) {
      const s = curStudio(); if (!s) return;
      st.appPr = effPreset(); syncAttrs(s); const snap = !!(instant || st.susp || st.red);
      e.o?.setBgHex?.(s.baseBg, snap, !snap); e.o?.setRimTint?.(s.rimTint, s.rimStrength, snap); syncWhip();
      if (e.p?.setStudioEnv) e.p.setStudioEnv(s.propsEnv, snap); else e.p?.setEnv?.(s.propsEnv, snap);
      if (snap) { e.f?.setPalette?.(s.fluid, true); syncExcl(); if (st.susp) { paintOnce(e.o); paintOnce(e.p); } }
      else { if (changed) e.p?.gentleLiftAll?.(1.25); e.f?.transitionToStudio?.(s.fluid, false, syncExcl); }
      e.pi?.snapRest?.(); if (!snap) e.pi?.triggerSweep?.(0.72, 0.85); syncDock();
    }
    function setPreset(nextId) {
      const pid = normPreset(nextId); if (!PRESET_SPECS[pid]) return;
      const prev = st.appPr || effPreset(), had = !!ui.stage;
      st.presetId = pid; const eff = effPreset(), ch = eff !== prev;
      if (!ch && had) { syncAttrs(curStudio()); syncDock(); return; }
      const s = curStudio();
      if (ch && s.defaultSkin && (had || !ht.readSavedSkin?.())) { st.skinId = s.defaultSkin; if (had) ht.writeSavedSkin?.(st.skinId); e.o?.setSkin?.(st.skinId, { instant: !!(!had || st.susp || st.red), persist: had, fx: false }); }
      e.cl?.syncPresetDefault?.(s.defaultClockShape, !had); applyStudio(!had, ch);
    }
    function setPolarity(p) {
      const np = p === 'light' ? 'light' : 'dark', prev = st.appPr || effPreset();
      if (np === st.polarity && (!ui.stage || st.appPr === effPreset())) return;
      st.polarity = np; if (!ui.stage) return;
      if (effPreset() !== prev) { e.cl?.syncPresetDefault?.(curStudio().defaultClockShape, false); applyStudio(false, true); }
      else syncWhip();
    }
    function isHomeVis(el) {
      if (!el || el.isConnected === false || el.hidden || el.style?.display === 'none' || el.style?.visibility === 'hidden' || ga(el, 'aria-hidden') === 'true') return false;
      const r = rect(el); if (r && (r.width <= 0 || r.height <= 0)) return false;
      const cs = isFn(root.getComputedStyle) ? root.getComputedStyle(el) : null;
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
      return !('offsetParent' in el && el.offsetParent === null && (!cs || cs.position !== 'fixed'));
    }
    function applySusp(clearSurge) {
      const next = !!(st.extSusp || st.visSusp), wasH = st.pHid; st.pHid = !!doc?.hidden;
      if (next === st.susp) { if (next && !st.visSusp && !st.pHid && (wasH || e.o?.getDrawCount?.() === 0 || e.p?.getDrawCount?.() === 0)) snapFrames(); return; }
      st.susp = next; e.o?.setSuspended?.(st.susp); e.p?.setSuspended?.(st.susp); e.f?.setSuspended?.(st.susp);
      if (st.susp) { stopAnims(); e.pi?.stop?.(); e.cl?.stopRaf?.(); if (clearSurge) mods.homeSurge?.clear?.(); }
      else pushRed();
    }
    function fireLeaveFallback() {
      const now = Date.now(), hasCv = !!qs(doc, T('conversation-view'));
      if (!st.wasAct || !hasCv || st.red || st.extSusp || now - st.sAt < 1800 || now - st.lSbClick < 1500 || mods.homeSurge?.isActive?.()) return;
      st.sAt = now; root.__agPrismBorealisLastHomeSendAt = now;
      const o = st.lOrb || getOrbC();
      mods.homeSurge?.triggerSendBreakthrough?.(o.cx, o.cy, effPreset());
    }
    const maybeBloom = (fromConv) => {
      if (fromConv && !st.red && !st.susp && !mods.homeSurge?.isActive?.()) { const o = getOrbC(); mods.homeSurge?.playReturnBloom?.(effPreset(), { x: o.cx, y: o.cy }); }
    };
    function syncVisibility() {
      if (st.dead) return;
      bindTpSurge?.(effPreset);
      const html = doc.documentElement, homeEl = qs(doc, '.agy-home');
      if (!homeEl) {
        fireLeaveFallback(); st.wasAct = false; st.lConv = !!qs(doc, T('conversation-view'));
        if (!ui.stage && !st.visSusp) return;
        st.visSusp = false; if (ui.stage) unmount(); applySusp(false); return;
      }
      if (hasHole(doc)) { st.wasAct = false; st.visSusp = false; if (ui.stage) unmount(); applySusp(false); return; }
      if (!isHomeVis(homeEl)) {
        fireLeaveFallback(); st.wasAct = false; st.lConv = !!qs(doc, T('conversation-view'));
        if (!st.visSusp || ga(html, 'data-ag-borealis-home-active') === '1') { st.visSusp = true; ra(html, 'data-ag-borealis-home-active'); ht.clearHomeAuxDom?.(ui); }
        applySusp(false); return;
      }
      const wasV = st.visSusp, fromConv = st.lConv; st.visSusp = false; st.lConv = false;
      if (ui.hh !== homeEl || !ui.stage) { applySusp(false); mount(homeEl); maybeBloom(fromConv); }
      else {
        if (ga(html, 'data-ag-borealis-home-active') !== '1') sa(html, 'data-ag-borealis-home-active', '1');
        pushRed();
        const r = getRail(); if (r && r !== ui.rr && st.ro) { try { st.ro.observe(r); ui.rr = r; } catch {} }
        if (wasV) { applySusp(false); e.cl?.sync?.(false); syncLay(); e.p?.syncLayout?.(); maybeBloom(fromConv); }
        ht.tagHomeAuxDom?.(doc, homeEl, ui); refreshStats(); syncInsp();
      }
      st.wasAct = true; root.__agPrismBorealisLastHomeActiveAt = Date.now(); getOrbC();
    }
    function setReducedMotion(f) { st.extRed = !!f; pushRed(); if (st.red) { stopAnims(); e.pi?.snapRest?.(); mods.homeSurge?.clear?.(); } }
    function setSuspended(f) { st.extSusp = !!f; applySusp(!!f); }

    return {
      syncVisibility, setPreset, setPolarity, setReducedMotion, setSuspended,
      setOrbSkin: (sid, opts) => { st.skinId = sid || 'classic'; ht.writeSavedSkin?.(st.skinId); const res = e.o?.setSkin?.(st.skinId, opts) || st.skinId; syncWhip(); if (st.susp) paintOnce(e.o); syncDock(); return res; },
      pokeOrb: () => e.o?.triggerWhip?.('poke_snap'),
      triggerOrbAction: (name) => e.o?.playAction?.(name) || false,
      triggerPropSpin: (idx) => e.p?.triggerShowcaseSpin?.(idx) || null,
      triggerIdleBeat: (beatIdx) => e.th?.triggerIdleBeat?.(beatIdx) || null,
      triggerPianoKeyRipple: (amp) => e.pi?.triggerKey?.(amp),
      playIntro: () => e.it?.start?.(),
      triggerRailPushWave: pushRailWave,
      playReturnBloom() {
        if (st.dead || st.susp || st.red) return;
        st.navOut = false; e.gz?.setLocked?.(false);
        if (ht.DEFAULT_SUBTITLE) setSub(ht.DEFAULT_SUBTITLE, 4200);
        e.o?.setAiMode?.('wake'); e.o?.setExpression?.('happy', false);
        e.f?.playReturnBloom?.(370); e.p?.playReturnBloom?.();
        e.pi?.triggerSweep?.(0.7, 0.74); e.f?.pulseTypingBeat?.(0.5); syncInsp();
      },
      openStatsPopover: (kind) => e.pop?.open?.(kind),
      getDebugState() {
        const os = e.o?.getSnapshot?.() || null, spec = curStudio(), th = e.th?.getStats?.() || { beatCount: 0, lastLabel: null }, cs = e.cl?.getState?.() || { shape: 'Cookie7Sided', analog: false };
        return {
          mounted: !!(ui.stage && ui.stage.isConnected), homeVisible: !!(ui.hh && !st.visSusp), presetId: effPreset(), studioEnv: spec?.studioId || null, polarity: spec?.polarity || st.polarity, suspended: st.susp, reducedMotion: st.red,
          backdropEngine: e.f ? 'fluid-1d-verbatim' : 'none', backdropDraws: e.f?.getDrawCount?.() ?? 0, wingCharCount: e.pi?.getCount?.() ?? 0,
          activeStatsPopover: e.pop?.getActive?.() || null, clockShape: cs.shape, clockAnalog: cs.analog,
          intro: e.it?.getState?.() || { done: true, active: false, durationMs: 800 },
          inspireCount: e.is?.getCount?.() ?? 0, inspireVisible: !!e.is?.isVisible?.(),
          gazeSource: e.gz?.getActiveSource?.() || null, railJelly: e.jl?.getStats?.() || null, idleTheater: th, whipTintRgb: st.whip,
          homeSurge: mods.homeSurge?.getDebugState?.() || null,
          orb: e.o ? { engine: 'v7-verbatim', ready: !!e.o.isReady?.(), skinId: e.o.getSkin?.() || st.skinId, glError: os ? os.glError : 0, drawCount: e.o.getDrawCount?.() ?? 0, suspended: !!e.o.isSuspended?.(), velvetAssetsRequested: { ...st.vReq }, snapshot: os } : null,
          props: e.p ? { engine: 'r21-three-verbatim', webgl2: true, glError: e.p.getGlError?.() ?? 0, drawCount: e.p.getDrawCount?.() ?? 0, suspended: !!e.p.isSuspended?.(), sculptures: e.p.getSnapshots?.() || [] } : null,
        };
      },
      destroy() { if (st.dead) return; st.dead = true; unmount(); mods.homeSurge?.destroy?.(); try { delete root.__agPrismBorealisHomeSurge; delete root.__agPrismBorealisLastHomeActiveAt; } catch {} },
    };
  }

  mods.homeStage = { createHomeStageController, PRESET_IDS: mods.homeHelpers?.PRESET_IDS || ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'] };
})(typeof window !== 'undefined' ? window : globalThis);
