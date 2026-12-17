(function (root) {
  'use strict';
  if (!root) return;

  const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
  const LP = new Set(['terracotta', 'porcelain', 'lilac_mint']);
  const P_POL = Object.freeze({ terracotta: 'light', porcelain: 'light', lilac_mint: 'light', deep_night: 'dark' });
  const LL_KEY = 'ag_br_last_light_preset_v1';
  const Z_HOME = 1, Z_SB = 2, Z_CV = 4, Z_CP = 8, Z_OV = 16, Z_ST = 32, Z_PL = 64, Z_ALL = 127;
  let status = 'idle', destroyed = false, config = null, preset = 'terracotta', lastLight = 'terracotta', polarity = 'dark';
  let motionOff = false, suspended = false, supUntil = 0, animUntil = 0, polLock = null, pendingPreset = null, pendingTimer = 0;
  let rTimer = 0, pMask = 0, pScope, fPend = false, fFace = null, fLoad = false, fDone = false, hadBind = false, missBind = 0, wdTimer = 0;
  const rafs = new Set(), obs = new Set(), lsns = [], fScopes = new Set(), rt = { fullScans: 0, zonedScans: 0, fastFlushes: 0 };
  let actionOrb = null, modelPicker = null, quickSettings = null, sessionMasthead = null, workspaceFx = null, homeStage = null;
  let prismCompat = null, iconKit = null, iconsStatus = null, accountHero = null, composerAttachments = null, conversationFx = null;

  function getPol(doc, cfg) {
    if (polLock && now() < polLock.until && (polLock.pol === 'light' || polLock.pol === 'dark')) return polLock.pol;
    const h = de(doc), b = doc?.body;
    const o = h?.getAttribute?.('data-ag-cs-theme-override'); if (o === 'light' || o === 'dark') return o;
    const c = h?.getAttribute?.('data-ag-cs-theme'); if (c === 'light' || c === 'dark') return c;
    const cl = `${String(h?.className || '')} ${String(b?.className || '')}`;
    if (/(?:^|\s)(?:theme-light|light-theme|light|vs)(?:\s|$)/.test(cl)) return 'light';
    if (/(?:^|\s)(?:theme-dark|dark-theme|dark|vs-dark)(?:\s|$)/.test(cl)) return 'dark';
    const ah = h?.getAttribute?.('data-agy-theme'); if (ah === 'light' || ah === 'dark') return ah;
    const ab = b?.getAttribute?.('data-agy-theme'); if (ab === 'light' || ab === 'dark') return ab;
    try {
      if (typeof root.getComputedStyle === 'function' && h) {
        const cs = String(root.getComputedStyle(h)?.colorScheme || '').toLowerCase();
        if (cs.includes('light') && !cs.includes('dark')) return 'light';
        if (cs.includes('dark') && !cs.includes('light')) return 'dark';
      }
    } catch {}
    return cfg?.themeOverride === 'light' || cfg?.themeOverride === 'dark' ? cfg.themeOverride : 'dark';
  }

  const isSusp = (doc) => motionOff || Boolean(doc?.hidden) || de(doc)?.getAttribute?.('data-ag-cs-win-blur') === '1';
  function setPause(doc) {
    const nx = isSusp(doc);
    suspended = nx;
    if (nx) actionOrb?.pause?.(); else actionOrb?.resume?.();
    for (const c of [homeStage, prismCompat, iconKit, iconsStatus, accountHero, conversationFx]) c?.setSuspended?.(nx);
  }

  const sa = (e, k, v) => e?.setAttribute?.(k, String(v)), de = (d) => d?.documentElement, clOf = (e, s) => e?.closest?.(s), mtOf = (e, s) => e?.matches?.(s), qsOf = (e, s) => e?.querySelector?.(s), now = () => Date.now(), ct = (t) => t && root.clearTimeout?.(t);
  const OV_OPT = { glyphsOnly: true }, syncSw = () => root.__agPrismBorealisModules?.syncTopbarSwarmPill?.();
  const syncMh = (o) => { if (sessionMasthead?.sync?.(polarity, suspended, o)?.swarmChanged) syncSw(); };

  const syncHomeStudio = (tp, pr) => {
    if (!homeStage) return;
    if (tp === 'dark') { homeStage.setPreset?.(pr); homeStage.setPolarity?.(tp); }
    else { homeStage.setPolarity?.(tp); homeStage.setPreset?.(pr); }
  };

  function scan(doc, mask = Z_ALL, sc = null) {
    if (destroyed || !doc) return;
    if (mask & Z_PL) {
      const np = getPol(doc, config);
      if (np !== polarity) {
        polarity = np; sa(de(doc), 'data-ag-borealis-polarity', np);
        mask = Z_ALL; sc = null;
      } else if (mask !== Z_ALL) {
        mask &= ~Z_PL;
      }
      modelPicker?.refreshPolarity?.(polarity); quickSettings?.sync?.(polarity); setPause(doc);
    }
    if (!mask) return;
    if (mask === Z_ALL) rt.fullScans += 1; else rt.zonedScans += 1;
    if (mask & (Z_PL | Z_CP | Z_ST)) prismCompat?.sync?.(polarity, suspended);
    const homeLeave = Boolean((mask & Z_CV) && (de(doc)?.getAttribute?.('data-ag-borealis-home-active') === '1' || homeStage?.getDebugState?.()?.homeVisible || now() - (Number(root.__agPrismBorealisLastHomeActiveAt) || 0) < 2500));
    if ((mask & (Z_PL | Z_HOME | Z_SB)) || homeLeave) { homeStage?.setPolarity?.(polarity); homeStage?.syncVisibility?.(); }
    if (mask & (Z_PL | Z_SB | Z_OV | Z_CV | Z_CP | Z_ST)) iconKit?.sync?.(polarity, mask === Z_ALL ? null : (sc && sc.isConnected !== false ? sc : null));
    if (mask & (Z_PL | Z_SB | Z_OV)) iconsStatus?.sync?.(polarity, suspended);
    if (mask & (Z_PL | Z_ST)) accountHero?.sync?.(polarity, suspended);
    if ((mask & (Z_PL | Z_CP | Z_HOME)) || ((mask & Z_CV) && actionOrb?.hasActive?.())) actionOrb?.syncDom?.();
    if (mask & (Z_PL | Z_CP)) composerAttachments?.sync?.();
    if (mask & (Z_PL | Z_CV)) { workspaceFx?.sync?.(); conversationFx?.sync?.(polarity, suspended); }
    if (mask & (Z_PL | Z_OV | Z_CV)) syncMh(!(mask & (Z_PL | Z_CV)) ? OV_OPT : undefined);
    if (mask === Z_ALL) setPause(doc);
  }

  function flushFast(doc) {
    fPend = false;
    if (destroyed || !doc) { fScopes.clear(); return; }
    rt.fastFlushes += 1;
    const scs = Array.from(fScopes); fScopes.clear();
    let m = 0;
    for (let i = 0; i < scs.length; i += 1) {
      const sc = scs[i]; if (!sc || sc.isConnected === false) continue;
      iconKit?.sync?.(polarity, sc);
      if (clOf(sc, S_OV) || clOf(sc, '[data-testid="aux-pane-split"]')) {
        m |= Z_OV;
        if (mtOf(sc, S_CP) || qsOf(sc, '#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox')) m |= Z_CP;
      } else if (!clOf(sc, S_MENU) && clOf(sc, S_SB)) m |= Z_SB;
    }
    if (m & Z_CP) { prismCompat?.sync?.(polarity, suspended); actionOrb?.syncDom?.(); }
    if (m & Z_OV) syncMh(OV_OPT);
    if (m & Z_SB) iconsStatus?.sync?.(polarity, suspended);
  }

  function schedFast(doc, sc) {
    if (destroyed || !sc) return;
    fScopes.add(sc);
    if (fPend) return;
    fPend = true;
    const fn = () => flushFast(doc);
    if (typeof root.queueMicrotask === 'function') root.queueMicrotask(fn);
    else if (typeof Promise === 'function') Promise.resolve().then(fn);
    else if (typeof root.requestAnimationFrame === 'function') { const id = root.requestAnimationFrame(() => { rafs.delete(id); fn(); }); rafs.add(id); }
    else fn();
  }

  const S_ST = '[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[role="dialog"],[role="alertdialog"]';
  const S_OV = '[data-testid="overview-panel"],[data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-side-panel-body]';
  const S_MENU = '[data-base-ui-portal],[role="menu"],[data-radix-menu-content],[data-testid*="context-menu"],.ag-cs-ctx-menu,.ag-prism-part-popup';
  const S_SB = '[data-testid="sidebar-split"]>div:first-child,[data-testid="conversation-list-sidebar"],[data-testid="title-menu-bar"],.ag-prism-partitions-root,[data-hover-card-popup],[data-radix-popper-content-wrapper]';
  const S_CP = '[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox,.surface-composer,[data-testid="model-selector-trigger"],[data-ag-prism-pulse-bar],#ag-prism-pulse-bar';
  const S_CV = '[data-testid="conversation-view"],[data-testid="autoscroll-viewport"],[data-testid="subagent-tab-conversation"]';
  const SC_SEL = '[data-testid="overview-panel"],[data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-side-panel-body],[data-testid="sidebar-split"]>div:first-child,[data-testid="conversation-list-sidebar"],[data-testid="title-menu-bar"],.ag-prism-partitions-root,[data-hover-card-popup],[data-radix-popper-content-wrapper],[data-testid="conversation-view"],[data-testid="autoscroll-viewport"],[data-testid="subagent-tab-conversation"],[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox,.surface-composer,[data-testid="model-selector-trigger"],[data-ag-prism-pulse-bar],#ag-prism-pulse-bar,[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[role="dialog"],[role="alertdialog"]';
  function zoneOf(el, doc) {
    if (!el || el.nodeType !== 1) return 0;
    if (el === de(doc)) return Z_PL | Z_HOME | Z_ST;
    if (el === doc?.body) return 0;
    const cl = typeof el.closest === 'function' ? el.closest.bind(el) : null;
    if (!cl) return Z_ALL;
    if (cl(S_ST)) return Z_ST;
    if (cl(S_CP)) return Z_CP;
    if (cl('.agy-home')) return Z_HOME | Z_CP;
    if (cl(S_CV)) return Z_CV;
    if (cl(S_OV)) return Z_OV;
    if (cl(S_SB)) return Z_SB;
    if (cl('[data-testid="aux-pane-split"]')) return Z_OV;
    return cl('[data-testid="sidebar-split"]') ? Z_SB : 0;
  }

  function schedScan(doc, mask = Z_ALL, sc = null) {
    if (destroyed) return;
    pMask |= (mask || Z_ALL);
    if (mask === Z_ALL || !sc) pScope = null;
    else if (pScope === undefined) pScope = sc;
    else if (pScope !== sc) pScope = null;
    if (rTimer) return;
    const run = () => { rTimer = 0; const m = pMask || Z_ALL, sr = pScope || null; pMask = 0; pScope = undefined; scan(doc, m, sr); };
    if (typeof root.setTimeout !== 'function') { run(); return; }
    const remAnim = animUntil ? animUntil - now() : 0;
    const delay = remAnim > 0 && !(pMask & (Z_PL | Z_HOME)) ? Math.min(260, remAnim + 16) : 80;
    rTimer = root.setTimeout(run, delay);
  }

  const readLL = () => {
    if (LP.has(lastLight)) return lastLight;
    try { const sv = root.localStorage?.getItem?.(LL_KEY); if (LP.has(sv)) { lastLight = sv; return sv; } } catch {}
    return 'terracotta';
  };
  const saveLL = (p) => { if (!LP.has(p)) return; lastLight = p; try { root.localStorage?.setItem?.(LL_KEY, p); } catch {} };
  const patchSet = (entries) => {
    if (typeof root.__agPrismSetting !== 'function') return false;
    try { root.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries })); return true; } catch { return false; }
  };

  function loadFont() {
    if (destroyed || fDone || fLoad) return;
    const br = root.__agPrismBorealisAssetBridge, FC = root.FontFace, fs = root.document?.fonts;
    if (typeof br?.loadAssetObjectUrl !== 'function' || typeof FC !== 'function' || !fs?.add) return;
    fLoad = true;
    Promise.resolve(br.loadAssetObjectUrl('google-sans-flex-latin-full-normal.woff2', 'borealis')).then((u) => {
      if (!u || destroyed) return null;
      return new FC('Google Sans Flex', `url("${u}")`, { weight: '100 1000', style: 'normal', display: 'swap' }).load().then((ld) => {
        if (destroyed) return;
        fs.add(ld); fFace = ld; fDone = true;
      });
    }).catch(() => {}).finally(() => { fLoad = false; });
  }

  function commitPresetVisuals(doc, np, tp, sp) {
    if (destroyed) return;
    preset = np; polarity = tp;
    if (config && typeof config === 'object') config = { ...config, borealisHomePreset: np, ...(sp ? { themeOverride: tp } : {}) };
    const h = doc?.documentElement;
    sa(h, 'data-ag-borealis-preset', np);
    if (sp) sa(h, 'data-ag-borealis-polarity', tp);
    syncHomeStudio(tp, np);
    prismCompat?.sync?.(tp, suspended); iconKit?.sync?.(tp); iconsStatus?.sync?.(tp, suspended);
    accountHero?.sync?.(tp, suspended); conversationFx?.sync?.(tp, suspended);
    quickSettings?.sync?.(tp); sessionMasthead?.sync?.(tp, suspended);
    modelPicker?.refreshPolarity?.(tp); actionOrb?.syncDom?.();
  }

  function applyPreset(doc, np, meta = null) {
    if (destroyed || !PRESETS.has(np)) return false;
    saveLL(np);
    const sp = meta?.syncPolarity !== false, tp = sp ? (P_POL[np] || polarity) : polarity;
    if (pendingTimer) { ct(pendingTimer); pendingTimer = 0; }
    pendingPreset = null;
    if (sp) {
      polLock = { pol: tp, preset: np, until: now() + 1400 };
      supUntil = now() + 700;
      patchSet({ borealisHomePreset: np, themeOverride: tp });
      if (typeof root.__agPrismToggleTheme === 'function') {
        const hasVt = typeof doc?.startViewTransition === 'function';
        if (hasVt) {
          pendingPreset = { np, tp };
          if (typeof root.setTimeout === 'function') {
            pendingTimer = root.setTimeout(() => {
              pendingTimer = 0;
              if (!destroyed && pendingPreset) { const pp = pendingPreset; pendingPreset = null; commitPresetVisuals(doc, pp.np, pp.tp, true); }
            }, 60);
          }
          try { root.__agPrismToggleTheme(tp, meta?.originX, meta?.originY); } catch {}
          return true;
        }
        commitPresetVisuals(doc, np, tp, true);
        try { root.__agPrismToggleTheme(tp, meta?.originX, meta?.originY); } catch {}
        return true;
      }
      commitPresetVisuals(doc, np, tp, true);
      return true;
    }
    commitPresetVisuals(doc, np, tp, false);
    patchSet({ borealisHomePreset: np });
    return true;
  }

  function initSubs(doc) {
    const m = root.__agPrismBorealisModules;
    if (!m || !doc?.body) return;
    const isS = () => suspended || motionOff, gp = () => polarity;
    if (!prismCompat && typeof m.createPrismCompatController === 'function') prismCompat = m.createPrismCompatController(doc);
    if (!iconKit && typeof m.createIconKitController === 'function') iconKit = m.createIconKitController(doc);
    if (!iconsStatus && typeof m.createIconsStatusController === 'function') iconsStatus = m.createIconsStatusController(doc, { isSuspended: isS });
    if (!accountHero && typeof m.createAccountHeroController === 'function') accountHero = m.createAccountHeroController(doc, { getPolarity: gp, isSuspended: isS });
    if (!workspaceFx && typeof m.createWorkspaceFxController === 'function') workspaceFx = m.createWorkspaceFxController({ isSuspended: isS, onHomeReturn: () => homeStage?.playReturnBloom?.() });
    if (!composerAttachments && typeof m.createComposerAttachmentsController === 'function') composerAttachments = m.createComposerAttachmentsController(doc, { isSuspended: isS });
    if (!conversationFx && typeof m.createConversationFxController === 'function') conversationFx = m.createConversationFxController(doc, { isSuspended: isS });
    if (!actionOrb && typeof m.createActionOrbController === 'function') actionOrb = m.createActionOrbController({ isReducedMotion: () => motionOff, isSuspended: () => suspended, getPreset: () => preset, getPolarity: gp, triggerSendRipple: (b) => workspaceFx?.triggerSendRipple?.(b) });
    if (!modelPicker && typeof m.createModelPickerController === 'function') modelPicker = m.createModelPickerController();
    if (!homeStage && m.homeStage?.createHomeStageController) homeStage = m.homeStage.createHomeStageController(doc, { onPresetSelected: (np, mt) => applyPreset(doc, np, mt) });
    if (!quickSettings && typeof m.createQuickSettingsController === 'function') quickSettings = m.createQuickSettingsController(doc, { persistSettingBatch: patchSet, toggleTheme: (p, x, y) => { supUntil = Date.now() + 360; if (typeof root.__agPrismToggleTheme === 'function') { try { root.__agPrismToggleTheme(p, x, y); } catch {} } }, getPolarity: gp });
    if (!sessionMasthead && typeof m.createSessionMastheadController === 'function') sessionMasthead = m.createSessionMastheadController(doc, { isSuspended: isS, getPolarity: gp, onSwarmCountChange: syncSw });

    if (obs.size === 0 && typeof root.MutationObserver === 'function') {
      const isIgn = (n) => !n || n.nodeType !== 1 || mtOf(n, '[data-ag-prism-theme-pack-owned="1"],[data-testid*="overlay-scrollbar"]');
      const isMenuN = (n) => !!(n && !(mtOf(n, S_ST) || qsOf(n, '[role="dialog"],[role="alertdialog"],[data-testid="settings-main-scroller"]')) && (mtOf(n, S_MENU) || qsOf(n, '[role="menu"],[data-testid*="context-menu"],.ag-cs-ctx-menu,.ag-prism-part-popup')));
      const routeNode = (an) => {
        if (isIgn(an)) return 0;
        if (mtOf(an, '.agy-home')) return Z_HOME | Z_CP | Z_SB;
        if (mtOf(an, '[data-testid="conversation-view"]')) return Z_CV | Z_CP | Z_OV;
        if (mtOf(an, S_ST) || qsOf(an, '[data-testid="settings-main-scroller"]')) return Z_ST;
        if (mtOf(an, S_OV) || qsOf(an, '[data-testid="overview-panel"],[data-side-panel-body]')) {
          let m = Z_OV;
          if (mtOf(an, S_CP) || qsOf(an, '#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox')) m |= Z_CP;
          if (mtOf(an, S_CV) || qsOf(an, '[data-testid="subagent-tab-conversation"],[data-testid="conversation-view"]')) m |= Z_CV;
          return m;
        }
        if (mtOf(an, S_SB) || qsOf(an, '[data-hover-card-popup],[data-radix-popper-content-wrapper]')) return Z_SB;
        return zoneOf(an, doc);
      };
      const mountHomeNow = (node) => {
        if (!node || isIgn(node)) return false;
        if (!mtOf(node, '.agy-home') && !qsOf(node, '.agy-home')) return false;
        if (typeof root.queueMicrotask === 'function') {
          root.queueMicrotask(() => { if (!destroyed && homeStage) { homeStage.setPolarity?.(polarity); homeStage.syncVisibility?.(); } });
        }
        return true;
      };
      const leaveHomeNow = (nodes) => {
        if (!nodes?.length || !homeStage) return false;
        for (let j = 0; j < nodes.length; j += 1) {
          const rn = nodes[j];
          if (!rn || rn.nodeType !== 1 || isIgn(rn)) continue;
          if (mtOf(rn, '.agy-home') || qsOf(rn, '.agy-home')) {
            try { homeStage.syncVisibility?.(); } catch {}
            return true;
          }
        }
        return false;
      };
      const o = new root.MutationObserver((muts) => {
        let mk = 0, sc = undefined;
        const addSc = (n) => {
          const r = clOf(n, SC_SEL) || null;
          if (!r) { sc = null; return; }
          if (sc === undefined) sc = r; else if (sc !== r) sc = null;
        };
        for (let i = 0; i < muts.length; i += 1) {
          const mt = muts[i], t = mt.target, adds = mt.addedNodes, rems = mt.removedNodes;
          if (!t || t.nodeType !== 1 || clOf(t, '[data-ag-prism-theme-pack-owned="1"],[data-testid*="overlay-scrollbar"]')) continue;
          if (t === de(doc)) {
            if (mt.attributeName === 'data-ag-cs-win-blur') { setPause(doc); continue; }
            if (mt.attributeName === 'data-has-browser-hole') { mk |= Z_HOME; continue; }
            mk |= Z_PL; sc = null; continue;
          }
          if (t === doc.body) {
            if (mt.type === 'attributes') {
              if (mt.attributeName === 'data-has-browser-hole' || mt.attributeName === 'data-has-drawer-browser-hole') mk |= Z_HOME;
              else if (mt.attributeName === 'data-agy-theme' || mt.attributeName === 'class') { mk |= Z_PL; sc = null; }
              continue;
            }
            const ns = adds?.length ? adds : rems;
            let bz = 0;
            if (ns?.length) {
              for (let j = 0; j < ns.length && j < 4; j += 1) {
                const an = ns[j];
                if (adds?.length && !isIgn(an) && isMenuN(an)) { schedFast(doc, an); continue; }
                const nz = routeNode(an);
                if (nz) {
                  bz |= nz; addSc(an);
                  if (adds?.length && (nz & Z_HOME)) mountHomeNow(an);
                  if (adds?.length && (nz & (Z_OV | Z_SB))) schedFast(doc, an);
                }
              }
            }
            if (rems?.length && leaveHomeNow(rems)) bz |= Z_HOME;
            if (bz) mk |= bz;
            continue;
          }
          if (mt.type === 'attributes' && (mt.attributeName === 'class' || mt.attributeName === 'style') && clOf(t, '[data-testid="conversation-list-sidebar"]') && !mtOf(t, 'button,a,[role="button"],[data-testid*="conversation-row"],[data-testid*="project-header"],.ag-prism-part-conv-row')) continue;
          if (mt.type === 'childList' && (adds?.length || rems?.length)) {
            let real = false;
            if (adds?.length) { for (let j = 0; j < adds.length && j < 8; j += 1) if (!isIgn(adds[j])) { real = true; break; } }
            if (!real && rems?.length) { for (let j = 0; j < rems.length && j < 8; j += 1) if (!isIgn(rems[j])) { real = true; break; } }
            if (!real) continue;
          }
          if (clOf(t, S_MENU) && !clOf(t, S_ST)) { if (mt.type === 'childList' && adds?.length) schedFast(doc, t); continue; }
          let z = zoneOf(t, doc);
          if (mt.type === 'childList' && rems?.length && leaveHomeNow(rems)) z |= Z_HOME;
          if (!z && mt.type === 'childList' && adds?.length) {
            for (let j = 0; j < adds.length && j < 4; j += 1) {
              const an = adds[j];
              if (!isIgn(an) && isMenuN(an)) schedFast(doc, an);
              else { const rz = routeNode(an); z |= rz; if (rz & Z_HOME) mountHomeNow(an); }
            }
          }
          if (!z) { if (mt.attributeName === 'disabled') z = Z_CP; else continue; }
          if (mt.type === 'childList') {
            const inSb = z === Z_SB ? clOf(t, '[data-testid="conversation-list-sidebar"]') : null;
            if (inSb) {
              if (adds?.length) {
                for (let j = 0; j < adds.length && j < 6; j += 1) {
                  if (!isIgn(adds[j])) schedFast(doc, adds[j]);
                }
              }
              continue;
            }
            if (adds?.length && (z & (Z_OV | Z_SB))) schedFast(doc, t);
          }
          addSc(t);
          mk |= z;
        }
        if (mk) schedScan(doc, mk, sc || null);
      });
      try {
        o.observe(de(doc), { attributes: true, attributeFilter: ['data-ag-cs-theme', 'data-ag-cs-theme-override', 'data-ag-cs-win-blur', 'data-agy-theme', 'data-has-browser-hole', 'class'] });
        o.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-agy-theme', 'data-has-browser-hole', 'data-has-drawer-browser-hole', 'disabled', 'data-selected', 'data-ag-cs-row-running', 'data-ag-sub-running', 'data-state', 'data-status', 'aria-expanded', 'hidden'] });
        obs.add(o);
      } catch {}
    }
    if (lsns.length === 0) {
      const onP = () => setPause(doc);
      const onTog = (ev) => {
        if (destroyed) return;
        if (clOf(ev?.target, '[data-testid="sidebar-toggle"],[data-testid="toggle-sidebar-button"],[data-testid="toggle-aux-sidebar"],[data-testid="toggle-overview-panel"]')) animUntil = now() + 240;
      };
      const onSw = (ev) => {
        if (destroyed) return;
        const rt0 = ev?.detail?.resolvedTheme || ev?.detail?.theme, np = rt0 === 'light' || rt0 === 'dark' ? rt0 : getPol(doc, config);
        polLock = { pol: np, preset: '', until: now() + 1400 };
        if (pendingPreset) {
          const pp = pendingPreset; pendingPreset = null;
          ct(pendingTimer); pendingTimer = 0;
          polLock.preset = pp.np;
          commitPresetVisuals(doc, pp.np, pp.tp, true);
          return;
        }
        if (now() < supUntil) {
          polarity = np;
          sa(de(doc), 'data-ag-borealis-polarity', np);
          return;
        }
        let pr = '';
        if (np === 'dark' && preset !== 'deep_night') { saveLL(preset); pr = 'deep_night'; }
        else if (np === 'light' && preset === 'deep_night') pr = readLL();
        const tp = pr || preset;
        polLock.preset = tp;
        commitPresetVisuals(doc, tp, np, true);
        if (pr) patchSet({ borealisHomePreset: pr });
      };
      const addL = (tg, nm, fn, cap) => { if (typeof tg?.addEventListener === 'function') { tg.addEventListener(nm, fn, cap); lsns.push([tg, nm, fn, cap]); } };
      addL(doc, 'visibilitychange', onP); addL(doc, 'click', onTog, true);
      addL(root, 'blur', onP); addL(root, 'focus', onP); addL(root, 'ag-prism-theme-switch', onSw);
    }
    const hasBind = () => typeof root.__agPrismThemeAssetCall === 'function' || typeof root.__agPrismSetting === 'function';
    if (hasBind()) hadBind = true;
    if (hadBind && !wdTimer && typeof root.setInterval === 'function') {
      missBind = 0;
      wdTimer = root.setInterval(() => {
        if (destroyed) { root.clearInterval?.(wdTimer); wdTimer = 0; return; }
        if (hasBind()) { missBind = 0; return; }
        missBind += 1;
        if (missBind >= 2) {
          root.clearInterval?.(wdTimer); wdTimer = 0;
          try { root.__agPrismThemePack?.destroy?.(); } catch {}
        }
      }, 2500);
      wdTimer?.unref?.();
    }
  }

  function sync(cfg = {}) {
    if (destroyed) return { ok: false, status: 'destroyed' };
    const doc = root.document, h = de(doc);
    if (polLock && (now() >= polLock.until || (cfg.themeOverride && cfg.themeOverride === polLock.pol))) polLock = null;
    let pr = PRESETS.has(cfg.borealisHomePreset) ? cfg.borealisHomePreset : preset || 'terracotta';
    if (polLock && now() < polLock.until && polLock.preset && cfg.themeOverride && cfg.themeOverride !== polLock.pol) pr = polLock.preset;
    saveLL(pr); preset = pr;
    motionOff = cfg.motionLevel === 'off' || cfg.performanceMode === true || cfg.performanceMode === 'performance';
    config = { ...cfg, borealisHomePreset: pr };
    if (!h) return { ok: false, status: 'no-document' };
    let st = doc.getElementById?.('ag-prism-theme-pack-css');
    if (!st) { st = doc.createElement('style'); st.id = 'ag-prism-theme-pack-css'; sa(st, 'data-ag-prism-theme-pack-owned', '1'); (doc.head || h).appendChild(st); }
    const css = typeof cfg.cssText === 'string' ? cfg.cssText : (typeof root.__agPrismBorealisCss === 'string' ? root.__agPrismBorealisCss : st.textContent);
    if (typeof css === 'string') st.textContent = css;
    polarity = getPol(doc, config);
    sa(h, 'data-ag-theme-id', 'borealis'); sa(h, 'data-ag-borealis-preset', pr);
    sa(h, 'data-ag-borealis-polarity', polarity); sa(h, 'data-ag-borealis-motion', motionOff ? 'off' : 'full');
    loadFont(); initSubs(doc);
    syncHomeStudio(polarity, pr); homeStage?.setReducedMotion?.(motionOff);
    scan(doc); status = 'mounted';
    return { ok: true, status, preset: pr, polarity };
  }

  const gd = (x) => x?.getDebugState?.() || null;
  const getDebugState = () => ({
    destroyed, status, preset, polarity, suspended,
    pendingFrames: rafs.size, activeObservers: obs.size, activeListeners: lsns.length,
    routeTelemetry: { ...rt }, assets: root.__agPrismBorealisAssetBridge?.getStats?.() || { cached: 0, pending: 0 },
    actionOrb: actionOrb?.getStateSummary?.() || null, modelPicker: gd(modelPicker),
    home: gd(homeStage), prismCompat: gd(prismCompat), iconKit: gd(iconKit), iconsStatus: gd(iconsStatus),
    accountHero: gd(accountHero), quickSettings: gd(quickSettings), sessionMasthead: gd(sessionMasthead),
    composerAttachments: gd(composerAttachments), workspaceFx: gd(workspaceFx), conversationFx: gd(conversationFx),
  });

  function destroy() {
    if (destroyed) return;
    destroyed = true; status = 'destroyed';
    ct(rTimer); rTimer = 0; ct(pendingTimer); pendingTimer = 0;
    pendingPreset = null; polLock = null;
    if (wdTimer) { root.clearInterval?.(wdTimer); wdTimer = 0; }
    pMask = 0; pScope = undefined; fPend = false; fScopes.clear();
    for (const id of rafs) root.cancelAnimationFrame?.(id); rafs.clear();
    for (const o of obs) o.disconnect?.(); obs.clear();
    for (const [tg, nm, fn, op] of lsns) tg.removeEventListener?.(nm, fn, op); lsns.length = 0;
    for (const c of [actionOrb, modelPicker, workspaceFx, composerAttachments, conversationFx, homeStage, iconsStatus, iconKit, accountHero, prismCompat, quickSettings, sessionMasthead]) { try { c?.destroy?.(); } catch {} }
    actionOrb = modelPicker = workspaceFx = composerAttachments = conversationFx = homeStage = iconsStatus = iconKit = accountHero = prismCompat = quickSettings = sessionMasthead = null;
    if (fFace && root.document?.fonts?.delete) { try { root.document.fonts.delete(fFace); } catch {} }
    fFace = null; fDone = false; fLoad = false;
    root.__agPrismBorealisAssetBridge?.revokeAll?.();
    const doc = root.document; doc?.getElementById?.('ag-prism-theme-pack-css')?.remove?.();
    try { const ow = doc?.querySelectorAll?.('[data-ag-prism-theme-pack-owned="1"]'); if (ow) for (let i = 0; i < ow.length; i += 1) ow[i].remove?.(); } catch {}
    const h = de(doc); h?.removeAttribute?.('data-ag-theme-id');
    if (h?.attributes) for (const a of Array.from(h.attributes)) if (a.name.startsWith('data-ag-borealis-')) h.removeAttribute(a.name);
    try { delete root.__agPrismBorealisModules; } catch {}
  }

  const api = {
    init: sync, sync, syncConfig: sync, getStatus: () => ({ status: destroyed ? 'destroyed' : status }), getDebugState,
    setHomePreset: (p, m = null) => applyPreset(root.document, p, m || { syncPolarity: false }),
    setOrbSkin: (id, o) => homeStage?.setOrbSkin?.(id, o) || false,
    pokeHomeOrb: () => homeStage?.pokeOrb?.(),
    triggerHomeOrbAction: (n) => homeStage?.triggerOrbAction?.(n) || false,
    triggerHomePropSpin: (i) => homeStage?.triggerPropSpin?.(i) || null,
    rescan: () => scan(root.document),
    loadAssetObjectUrl: (p) => root.__agPrismBorealisAssetBridge?.loadAssetObjectUrl?.(p, 'borealis'),
    destroy,
  };
  root.__agPrismThemePack = api;
  root.__agPrismBorealis = api;
})(typeof window !== 'undefined' ? window : globalThis);
