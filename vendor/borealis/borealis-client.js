(function (root) {
  'use strict';
  if (!root) return;

  const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
  const LP = new Set(['terracotta', 'porcelain', 'lilac_mint']);
  const P_POL = Object.freeze({ terracotta: 'light', porcelain: 'light', lilac_mint: 'light', deep_night: 'dark' });
  const LL_KEY = 'ag_br_last_light_preset_v1';
  const Z_HOME = 1, Z_SB = 2, Z_CV = 4, Z_CP = 8, Z_OV = 16, Z_ST = 32, Z_PL = 64, Z_ALL = 127;
  const SUBS = ['actionOrb', 'modelPicker', 'workspaceFx', 'composerAttachments', 'conversationFx', 'homeStage', 'iconsStatus', 'iconKit', 'accountHero', 'prismCompat', 'quickSettings', 'sessionMasthead'];
  const SUSPS = ['homeStage', 'prismCompat', 'iconKit', 'iconsStatus', 'accountHero', 'conversationFx'];
  const S = {
    status: 'idle', destroyed: false, config: null, preset: 'terracotta', lastLight: 'terracotta', polarity: 'dark',
    motionOff: false, suspended: false, supUntil: 0, rafs: new Set(), obs: new Set(), lsns: [], rTimer: 0, pMask: 0, pScope: undefined,
    fPend: false, fScopes: new Set(), routeTelemetry: { fullScans: 0, zonedScans: 0, fastFlushes: 0 },
    fFace: null, fLoad: false, fDone: false,
    actionOrb: null, modelPicker: null, quickSettings: null, sessionMasthead: null, workspaceFx: null, homeStage: null,
    prismCompat: null, iconKit: null, iconsStatus: null, accountHero: null, composerAttachments: null, conversationFx: null,
  };

  function getPol(doc, cfg) {
    const h = doc?.documentElement, b = doc?.body;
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

  const isSusp = (doc) => S.motionOff || Boolean(doc?.hidden) || doc?.documentElement?.getAttribute?.('data-ag-cs-win-blur') === '1';
  function setPause(doc) {
    const nx = isSusp(doc);
    S.suspended = nx;
    if (nx) S.actionOrb?.pause?.(); else S.actionOrb?.resume?.();
    for (let i = 0; i < SUSPS.length; i += 1) S[SUSPS[i]]?.setSuspended?.(nx);
  }

  const OV_OPT = { glyphsOnly: true }, syncSw = () => root.__agPrismBorealisModules?.syncTopbarSwarmPill?.();
  const syncMh = (o) => { if (S.sessionMasthead?.sync?.(S.polarity, S.suspended, o)?.swarmChanged) syncSw(); };

  function scan(doc, mask = Z_ALL, sc = null) {
    if (S.destroyed || !doc) return;
    if (mask & Z_PL) {
      const np = getPol(doc, S.config);
      if (np !== S.polarity) {
        S.polarity = np; doc.documentElement?.setAttribute?.('data-ag-borealis-polarity', np);
        mask = Z_ALL; sc = null;
      } else if (mask !== Z_ALL) {
        mask &= ~Z_PL;
      }
      S.modelPicker?.refreshPolarity?.(S.polarity); S.quickSettings?.sync?.(S.polarity); setPause(doc);
    }
    if (!mask) return;
    if (mask === Z_ALL) S.routeTelemetry.fullScans += 1; else S.routeTelemetry.zonedScans += 1;
    if (mask & (Z_PL | Z_CP | Z_ST)) S.prismCompat?.sync?.(S.polarity, S.suspended);
    if (mask & (Z_PL | Z_HOME | Z_SB)) { S.homeStage?.setPolarity?.(S.polarity); S.homeStage?.syncVisibility?.(); }
    if (mask & (Z_PL | Z_SB | Z_OV | Z_CV | Z_CP | Z_ST)) S.iconKit?.sync?.(S.polarity, mask === Z_ALL ? null : (sc && sc.isConnected !== false ? sc : null));
    if (mask & (Z_PL | Z_SB | Z_OV)) S.iconsStatus?.sync?.(S.polarity, S.suspended);
    if (mask & (Z_PL | Z_ST)) S.accountHero?.sync?.(S.polarity, S.suspended);
    if (mask & (Z_PL | Z_CP | Z_HOME)) S.actionOrb?.syncDom?.();
    if (mask & (Z_PL | Z_CP)) S.composerAttachments?.sync?.();
    if (mask & (Z_PL | Z_CV)) { S.workspaceFx?.sync?.(); S.conversationFx?.sync?.(S.polarity, S.suspended); }
    if (mask & (Z_PL | Z_OV | Z_CV)) syncMh(!(mask & (Z_PL | Z_CV)) ? OV_OPT : undefined);
    if (mask === Z_ALL) setPause(doc);
  }

  function flushFast(doc) {
    S.fPend = false;
    if (S.destroyed || !doc) { S.fScopes.clear(); return; }
    S.routeTelemetry.fastFlushes += 1;
    const scs = Array.from(S.fScopes); S.fScopes.clear();
    let m = 0;
    for (let i = 0; i < scs.length; i += 1) {
      const sc = scs[i]; if (!sc || sc.isConnected === false) continue;
      S.iconKit?.sync?.(S.polarity, sc);
      if (sc.closest?.(S_OV) || sc.closest?.('[data-testid="aux-pane-split"]')) {
        m |= Z_OV;
        if (sc.matches?.(S_CP) || sc.querySelector?.('#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox')) m |= Z_CP;
      } else if (!sc.closest?.(S_MENU) && sc.closest?.(S_SB)) m |= Z_SB;
    }
    if (m & Z_CP) { S.prismCompat?.sync?.(S.polarity, S.suspended); S.actionOrb?.syncDom?.(); }
    if (m & Z_OV) syncMh(OV_OPT);
    if (m & Z_SB) S.iconsStatus?.sync?.(S.polarity, S.suspended);
  }

  function schedFast(doc, sc) {
    if (S.destroyed || !sc) return;
    S.fScopes.add(sc);
    if (S.fPend) return;
    S.fPend = true;
    const fn = () => flushFast(doc);
    if (typeof root.queueMicrotask === 'function') root.queueMicrotask(fn);
    else if (typeof Promise === 'function') Promise.resolve().then(fn);
    else if (typeof root.requestAnimationFrame === 'function') { const id = root.requestAnimationFrame(() => { S.rafs.delete(id); fn(); }); S.rafs.add(id); }
    else fn();
  }

  const S_ST = '[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[role="dialog"],[role="alertdialog"]';
  const S_OV = '[data-testid="overview-panel"],[data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-side-panel-body]';
  const S_MENU = '[data-base-ui-portal],[role="menu"],[data-radix-menu-content],[data-testid*="context-menu"],.ag-cs-ctx-menu,.ag-prism-part-popup';
  const S_SB = '[data-testid="sidebar-split"]>div:first-child,[data-testid="conversation-list-sidebar"],[data-testid="title-menu-bar"],.ag-prism-partitions-root,[data-hover-card-popup],[data-radix-popper-content-wrapper]';
  const S_CP = '[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox,.surface-composer,[data-testid="model-selector-trigger"],[data-ag-prism-pulse-bar],#ag-prism-pulse-bar';
  const S_CV = '[data-testid="conversation-view"],[data-testid="autoscroll-viewport"],[data-testid="subagent-tab-conversation"]';
  const SC_SEL = `${S_OV},${S_SB},${S_CV},${S_CP},${S_ST}`;
  function zoneOf(el, doc) {
    if (!el || el.nodeType !== 1) return 0;
    if (el === doc?.documentElement) return Z_PL | Z_HOME | Z_ST;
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
    if (S.destroyed) return;
    S.pMask |= (mask || Z_ALL);
    if (mask === Z_ALL || !sc) S.pScope = null;
    else if (S.pScope === undefined) S.pScope = sc;
    else if (S.pScope !== sc) S.pScope = null;
    if (S.rTimer) return;
    const run = () => { S.rTimer = 0; const m = S.pMask || Z_ALL, sr = S.pScope || null; S.pMask = 0; S.pScope = undefined; scan(doc, m, sr); };
    if (typeof root.setTimeout !== 'function') { run(); return; }
    S.rTimer = root.setTimeout(run, 80);
  }

  const readLL = () => {
    if (LP.has(S.lastLight)) return S.lastLight;
    try { const sv = root.localStorage?.getItem?.(LL_KEY); if (LP.has(sv)) { S.lastLight = sv; return sv; } } catch {}
    return 'terracotta';
  };
  const saveLL = (p) => { if (!LP.has(p)) return; S.lastLight = p; try { root.localStorage?.setItem?.(LL_KEY, p); } catch {} };
  const patchSet = (entries) => {
    if (typeof root.__agPrismSetting !== 'function') return false;
    try { root.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries })); return true; } catch { return false; }
  };

  function loadFont() {
    if (S.destroyed || S.fDone || S.fLoad) return;
    const br = root.__agPrismBorealisAssetBridge, FC = root.FontFace, fs = root.document?.fonts;
    if (typeof br?.loadAssetObjectUrl !== 'function' || typeof FC !== 'function' || !fs?.add) return;
    S.fLoad = true;
    Promise.resolve(br.loadAssetObjectUrl('google-sans-flex-latin-full-normal.woff2', 'borealis')).then((u) => {
      if (!u || S.destroyed) return null;
      return new FC('Google Sans Flex', `url("${u}")`, { weight: '100 1000', style: 'normal', display: 'swap' }).load().then((ld) => {
        if (S.destroyed) return;
        fs.add(ld); S.fFace = ld; S.fDone = true;
      });
    }).catch(() => {}).finally(() => { S.fLoad = false; });
  }

  function applyPreset(doc, np, meta = null) {
    if (S.destroyed || !PRESETS.has(np)) return false;
    saveLL(np);
    const sp = meta?.syncPolarity !== false, tp = sp ? (P_POL[np] || S.polarity) : S.polarity;
    S.preset = np; S.polarity = tp;
    if (S.config && typeof S.config === 'object') S.config = { ...S.config, borealisHomePreset: np, ...(sp ? { themeOverride: tp } : {}) };
    const h = doc?.documentElement;
    h?.setAttribute?.('data-ag-borealis-preset', np);
    if (sp) h?.setAttribute?.('data-ag-borealis-polarity', tp);
    S.homeStage?.setPolarity?.(tp); S.homeStage?.setPreset?.(np);
    S.prismCompat?.sync?.(tp, S.suspended); S.iconKit?.sync?.(tp); S.iconsStatus?.sync?.(tp, S.suspended);
    S.accountHero?.sync?.(tp, S.suspended); S.conversationFx?.sync?.(tp, S.suspended);
    S.quickSettings?.sync?.(tp); S.sessionMasthead?.sync?.(tp, S.suspended);
    S.modelPicker?.refreshPolarity?.(tp); S.actionOrb?.syncDom?.();
    if (sp) {
      S.supUntil = Date.now() + 360;
      if (typeof root.__agPrismToggleTheme === 'function') { try { root.__agPrismToggleTheme(tp, meta?.originX, meta?.originY); } catch {} }
      patchSet({ borealisHomePreset: np, themeOverride: tp });
    } else patchSet({ borealisHomePreset: np });
    return true;
  }

  function initSubs(doc) {
    const m = root.__agPrismBorealisModules;
    if (!m || !doc?.body) return;
    const isS = () => S.suspended || S.motionOff, gp = () => S.polarity;
    if (!S.prismCompat && typeof m.createPrismCompatController === 'function') S.prismCompat = m.createPrismCompatController(doc);
    if (!S.iconKit && typeof m.createIconKitController === 'function') S.iconKit = m.createIconKitController(doc);
    if (!S.iconsStatus && typeof m.createIconsStatusController === 'function') S.iconsStatus = m.createIconsStatusController(doc, { isSuspended: isS });
    if (!S.accountHero && typeof m.createAccountHeroController === 'function') S.accountHero = m.createAccountHeroController(doc, { getPolarity: gp, isSuspended: isS });
    if (!S.workspaceFx && typeof m.createWorkspaceFxController === 'function') S.workspaceFx = m.createWorkspaceFxController({ isSuspended: isS, onHomeReturn: () => S.homeStage?.playReturnBloom?.() });
    if (!S.composerAttachments && typeof m.createComposerAttachmentsController === 'function') S.composerAttachments = m.createComposerAttachmentsController(doc, { isSuspended: isS });
    if (!S.conversationFx && typeof m.createConversationFxController === 'function') S.conversationFx = m.createConversationFxController(doc, { isSuspended: isS });
    if (!S.actionOrb && typeof m.createActionOrbController === 'function') S.actionOrb = m.createActionOrbController({ isReducedMotion: () => S.motionOff, isSuspended: () => S.suspended, getPreset: () => S.preset, getPolarity: gp, triggerSendRipple: (b) => S.workspaceFx?.triggerSendRipple?.(b) });
    if (!S.modelPicker && typeof m.createModelPickerController === 'function') S.modelPicker = m.createModelPickerController();
    if (!S.homeStage && m.homeStage?.createHomeStageController) S.homeStage = m.homeStage.createHomeStageController(doc, { onPresetSelected: (np, mt) => applyPreset(doc, np, mt) });
    if (!S.quickSettings && typeof m.createQuickSettingsController === 'function') S.quickSettings = m.createQuickSettingsController(doc, { persistSettingBatch: patchSet, toggleTheme: (p, x, y) => { S.supUntil = Date.now() + 360; if (typeof root.__agPrismToggleTheme === 'function') { try { root.__agPrismToggleTheme(p, x, y); } catch {} } }, getPolarity: gp });
    if (!S.sessionMasthead && typeof m.createSessionMastheadController === 'function') S.sessionMasthead = m.createSessionMastheadController(doc, { isSuspended: isS, getPolarity: gp, onSwarmCountChange: syncSw });

    if (S.obs.size === 0 && typeof root.MutationObserver === 'function') {
      const isIgn = (n) => !n || n.nodeType !== 1 || n.matches?.('[data-ag-prism-theme-pack-owned="1"],[data-testid*="overlay-scrollbar"]');
      const isMenuN = (n) => !!(n && !(n.matches?.(S_ST) || n.querySelector?.('[role="dialog"],[role="alertdialog"],[data-testid="settings-main-scroller"]')) && (n.matches?.(S_MENU) || n.querySelector?.('[role="menu"],[data-testid*="context-menu"],.ag-cs-ctx-menu,.ag-prism-part-popup')));
      const routeNode = (an) => {
        if (isIgn(an)) return 0;
        if (an.matches?.('.agy-home')) return Z_HOME | Z_CP | Z_SB;
        if (an.matches?.('[data-testid="conversation-view"]')) return Z_CV | Z_CP | Z_OV;
        if (an.matches?.(S_ST) || an.querySelector?.('[data-testid="settings-main-scroller"]')) return Z_ST;
        if (an.matches?.(S_OV) || an.querySelector?.('[data-testid="overview-panel"],[data-side-panel-body]')) {
          let m = Z_OV;
          if (an.matches?.(S_CP) || an.querySelector?.('#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox')) m |= Z_CP;
          if (an.matches?.(S_CV) || an.querySelector?.('[data-testid="subagent-tab-conversation"],[data-testid="conversation-view"]')) m |= Z_CV;
          return m;
        }
        if (an.matches?.(S_SB) || an.querySelector?.('[data-hover-card-popup],[data-radix-popper-content-wrapper]')) return Z_SB;
        return zoneOf(an, doc);
      };
      const o = new root.MutationObserver((muts) => {
        let mk = 0, sc = undefined;
        const addSc = (n) => {
          const r = n?.closest?.(SC_SEL) || null;
          if (!r) { sc = null; return; }
          if (sc === undefined) sc = r; else if (sc !== r) sc = null;
        };
        for (let i = 0; i < muts.length; i += 1) {
          const mt = muts[i], t = mt.target;
          if (!t || t.nodeType !== 1 || t.closest?.('[data-ag-prism-theme-pack-owned="1"],[data-testid*="overlay-scrollbar"]')) continue;
          if (t === doc.documentElement) {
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
            const ns = mt.addedNodes?.length ? mt.addedNodes : mt.removedNodes;
            let bz = 0;
            if (ns?.length) {
              for (let j = 0; j < ns.length && j < 4; j += 1) {
                const an = ns[j];
                if (mt.addedNodes?.length && !isIgn(an) && isMenuN(an)) { schedFast(doc, an); continue; }
                const nz = routeNode(an);
                if (nz) {
                  bz |= nz; addSc(an);
                  if (mt.addedNodes?.length && (nz & (Z_OV | Z_SB))) schedFast(doc, an);
                }
              }
            }
            if (bz) mk |= bz;
            continue;
          }
          if (mt.type === 'attributes' && (mt.attributeName === 'class' || mt.attributeName === 'style') && t.closest?.('[data-testid="conversation-list-sidebar"]') && !t.matches?.('button,a,[role="button"],[data-testid*="conversation-row"],[data-testid*="project-header"],.ag-prism-part-conv-row')) continue;
          if (mt.type === 'childList' && (mt.addedNodes?.length || mt.removedNodes?.length)) {
            let real = false;
            if (mt.addedNodes?.length) { for (let j = 0; j < mt.addedNodes.length && j < 8; j += 1) if (!isIgn(mt.addedNodes[j])) { real = true; break; } }
            if (!real && mt.removedNodes?.length) { for (let j = 0; j < mt.removedNodes.length && j < 8; j += 1) if (!isIgn(mt.removedNodes[j])) { real = true; break; } }
            if (!real) continue;
          }
          if (t.closest?.(S_MENU) && !t.closest?.(S_ST)) { if (mt.type === 'childList' && mt.addedNodes?.length) schedFast(doc, t); continue; }
          let z = zoneOf(t, doc);
          if (!z && mt.type === 'childList' && mt.addedNodes?.length) {
            for (let j = 0; j < mt.addedNodes.length && j < 4; j += 1) {
              const an = mt.addedNodes[j];
              if (!isIgn(an) && isMenuN(an)) schedFast(doc, an);
              else z |= routeNode(an);
            }
          }
          if (!z) { if (mt.attributeName === 'disabled') z = Z_CP; else continue; }
          if (mt.type === 'childList') {
            const inSb = z === Z_SB ? t.closest?.('[data-testid="conversation-list-sidebar"]') : null;
            if (inSb) {
              if (mt.addedNodes?.length) {
                for (let j = 0; j < mt.addedNodes.length && j < 6; j += 1) {
                  if (!isIgn(mt.addedNodes[j])) schedFast(doc, mt.addedNodes[j]);
                }
              }
              continue;
            }
            if (mt.addedNodes?.length && (z & (Z_OV | Z_SB))) schedFast(doc, t);
          }
          addSc(t);
          mk |= z;
        }
        if (mk) schedScan(doc, mk, sc || null);
      });
      try {
        o.observe(doc.documentElement, { attributes: true, attributeFilter: ['data-ag-cs-theme', 'data-ag-cs-theme-override', 'data-ag-cs-win-blur', 'data-agy-theme', 'data-has-browser-hole', 'class'] });
        o.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-agy-theme', 'data-has-browser-hole', 'data-has-drawer-browser-hole', 'disabled', 'data-selected', 'data-ag-cs-row-running', 'data-ag-sub-running', 'data-state', 'aria-expanded', 'hidden'] });
        S.obs.add(o);
      } catch {}
    }
    if (S.lsns.length === 0) {
      const onP = () => setPause(doc);
      const onSw = (ev) => {
        if (S.destroyed || Date.now() < S.supUntil) return;
        const rt = ev?.detail?.theme, np = rt === 'light' || rt === 'dark' ? rt : getPol(doc, S.config);
        let pr = '';
        if (np === 'dark' && S.preset !== 'deep_night') { saveLL(S.preset); pr = 'deep_night'; }
        else if (np === 'light' && S.preset === 'deep_night') pr = readLL();
        if (!pr) return;
        S.preset = pr; S.polarity = np;
        doc.documentElement?.setAttribute?.('data-ag-borealis-preset', pr);
        doc.documentElement?.setAttribute?.('data-ag-borealis-polarity', np);
        S.homeStage?.setPolarity?.(np); S.homeStage?.setPreset?.(pr); S.actionOrb?.syncDom?.();
        patchSet({ borealisHomePreset: pr });
      };
      const addL = (tg, nm, fn) => { if (typeof tg?.addEventListener === 'function') { tg.addEventListener(nm, fn); S.lsns.push([tg, nm, fn, undefined]); } };
      addL(doc, 'visibilitychange', onP); addL(root, 'blur', onP); addL(root, 'focus', onP); addL(root, 'ag-prism-theme-switch', onSw);
    }
    const hasBind = () => typeof root.__agPrismThemeAssetCall === 'function' || typeof root.__agPrismSetting === 'function';
    if (hasBind()) S.hadBind = true;
    if (S.hadBind && !S.wdTimer && typeof root.setInterval === 'function') {
      S.missBind = 0;
      S.wdTimer = root.setInterval(() => {
        if (S.destroyed) { root.clearInterval?.(S.wdTimer); S.wdTimer = 0; return; }
        if (hasBind()) { S.missBind = 0; return; }
        S.missBind = (S.missBind || 0) + 1;
        if (S.missBind >= 2) {
          root.clearInterval?.(S.wdTimer); S.wdTimer = 0;
          try { root.__agPrismThemePack?.destroy?.(); } catch {}
        }
      }, 2500);
      S.wdTimer?.unref?.();
    }
  }

  function sync(cfg = {}) {
    if (S.destroyed) return { ok: false, status: 'destroyed' };
    const pr = PRESETS.has(cfg.borealisHomePreset) ? cfg.borealisHomePreset : S.preset || 'terracotta';
    saveLL(pr); S.preset = pr;
    S.motionOff = cfg.motionLevel === 'off' || cfg.performanceMode === true || cfg.performanceMode === 'performance';
    S.config = { ...cfg, borealisHomePreset: pr };
    const doc = root.document, h = doc?.documentElement;
    if (!h) return { ok: false, status: 'no-document' };
    let st = doc.getElementById?.('ag-prism-theme-pack-css');
    if (!st) { st = doc.createElement('style'); st.id = 'ag-prism-theme-pack-css'; st.setAttribute('data-ag-prism-theme-pack-owned', '1'); (doc.head || h).appendChild(st); }
    const css = typeof cfg.cssText === 'string' ? cfg.cssText : (typeof root.__agPrismBorealisCss === 'string' ? root.__agPrismBorealisCss : st.textContent);
    if (typeof css === 'string') st.textContent = css;
    S.polarity = getPol(doc, S.config);
    h.setAttribute('data-ag-theme-id', 'borealis'); h.setAttribute('data-ag-borealis-preset', pr);
    h.setAttribute('data-ag-borealis-polarity', S.polarity); h.setAttribute('data-ag-borealis-motion', S.motionOff ? 'off' : 'full');
    loadFont(); initSubs(doc);
    S.homeStage?.setPolarity?.(S.polarity); S.homeStage?.setPreset?.(pr); S.homeStage?.setReducedMotion?.(S.motionOff);
    scan(doc); S.status = 'mounted';
    return { ok: true, status: S.status, preset: pr, polarity: S.polarity };
  }

  const getDebugState = () => ({
    destroyed: S.destroyed, status: S.status, preset: S.preset, polarity: S.polarity, suspended: S.suspended,
    pendingFrames: S.rafs.size, activeObservers: S.obs.size, activeListeners: S.lsns.length,
    routeTelemetry: { ...S.routeTelemetry }, assets: root.__agPrismBorealisAssetBridge?.getStats?.() || { cached: 0, pending: 0 },
    actionOrb: S.actionOrb?.getStateSummary?.() || null, modelPicker: S.modelPicker?.getDebugState?.() || null,
    home: S.homeStage?.getDebugState?.() || null, prismCompat: S.prismCompat?.getDebugState?.() || null,
    iconKit: S.iconKit?.getDebugState?.() || null, iconsStatus: S.iconsStatus?.getDebugState?.() || null,
    accountHero: S.accountHero?.getDebugState?.() || null, quickSettings: S.quickSettings?.getDebugState?.() || null,
    sessionMasthead: S.sessionMasthead?.getDebugState?.() || null, composerAttachments: S.composerAttachments?.getDebugState?.() || null,
    workspaceFx: S.workspaceFx?.getDebugState?.() || null, conversationFx: S.conversationFx?.getDebugState?.() || null,
  });

  function destroy() {
    if (S.destroyed) return;
    S.destroyed = true; S.status = 'destroyed';
    if (S.rTimer) { root.clearTimeout?.(S.rTimer); S.rTimer = 0; }
    if (S.wdTimer) { root.clearInterval?.(S.wdTimer); S.wdTimer = 0; }
    S.pMask = 0; S.pScope = undefined; S.fPend = false; S.fScopes.clear();
    for (const id of S.rafs) root.cancelAnimationFrame?.(id); S.rafs.clear();
    for (const o of S.obs) o.disconnect?.(); S.obs.clear();
    for (const [tg, nm, fn, op] of S.lsns) tg.removeEventListener?.(nm, fn, op); S.lsns.length = 0;
    for (let i = 0; i < SUBS.length; i += 1) { const k = SUBS[i]; try { S[k]?.destroy?.(); } catch {} S[k] = null; }
    if (S.fFace && root.document?.fonts?.delete) { try { root.document.fonts.delete(S.fFace); } catch {} }
    S.fFace = null; S.fDone = false; S.fLoad = false;
    root.__agPrismBorealisAssetBridge?.revokeAll?.();
    const doc = root.document; doc?.getElementById?.('ag-prism-theme-pack-css')?.remove?.();
    try { const ow = doc?.querySelectorAll?.('[data-ag-prism-theme-pack-owned="1"]'); if (ow) for (let i = 0; i < ow.length; i += 1) ow[i].remove?.(); } catch {}
    const h = doc?.documentElement; h?.removeAttribute?.('data-ag-theme-id');
    if (h?.attributes) for (const a of Array.from(h.attributes)) if (a.name.startsWith('data-ag-borealis-')) h.removeAttribute(a.name);
    try { delete root.__agPrismBorealisModules; } catch {}
  }

  const api = {
    init: sync, sync, syncConfig: sync, getStatus: () => ({ status: S.destroyed ? 'destroyed' : S.status }), getDebugState,
    setHomePreset: (p, m = null) => applyPreset(root.document, p, m || { syncPolarity: false }),
    setOrbSkin: (id, o) => S.homeStage?.setOrbSkin?.(id, o) || false,
    pokeHomeOrb: () => S.homeStage?.pokeOrb?.(),
    triggerHomeOrbAction: (n) => S.homeStage?.triggerOrbAction?.(n) || false,
    triggerHomePropSpin: (i) => S.homeStage?.triggerPropSpin?.(i) || null,
    rescan: () => scan(root.document),
    loadAssetObjectUrl: (p) => root.__agPrismBorealisAssetBridge?.loadAssetObjectUrl?.(p, 'borealis'),
    destroy,
  };
  root.__agPrismThemePack = api;
  root.__agPrismBorealis = api;
})(typeof window !== 'undefined' ? window : globalThis);
