(function (root) {
  'use strict';
  if (!root) return;

  const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
  const LIGHT_PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint']);
  const PRESET_POLARITY = Object.freeze({
    terracotta: 'light',
    porcelain: 'light',
    lilac_mint: 'light',
    deep_night: 'dark',
  });
  const LAST_LIGHT_KEY = 'ag_br_last_light_preset_v1';
  const Z_HOME = 1, Z_SIDEBAR = 2, Z_CONV = 4, Z_COMPOSER = 8, Z_OVERVIEW = 16, Z_SETTINGS = 32, Z_POLARITY = 64, Z_ALL = 127;
  const state = {
    status: 'idle',
    destroyed: false,
    config: null,
    preset: 'terracotta',
    lastLightPreset: 'terracotta',
    polarity: 'dark',
    motionOff: false,
    suspended: false,
    suppressSwitchUntil: 0,
    rafIds: new Set(),
    observers: new Set(),
    listeners: [],
    rescanTimer: 0,
    pendingMask: 0,
    fastMicroPending: false,
    fastScopes: new Set(),
    routeTelemetry: { fullScans: 0, zonedScans: 0, fastFlushes: 0 },
    fontFace: null,
    fontLoading: false,
    fontLoaded: false,
    actionOrb: null,
    modelPicker: null,
    quickSettings: null,
    sessionMasthead: null,
    workspaceFx: null,
    homeStage: null,
    prismCompat: null,
    iconKit: null,
    iconsStatus: null,
    accountHero: null,
    composerAttachments: null,
    conversationFx: null,
  };

  function resolvePolarity(doc, config) {
    const html = doc?.documentElement;
    const body = doc?.body;
    const domOverride = html?.getAttribute?.('data-ag-cs-theme-override');
    if (domOverride === 'light' || domOverride === 'dark') return domOverride;
    const csTheme = html?.getAttribute?.('data-ag-cs-theme');
    if (csTheme === 'light' || csTheme === 'dark') return csTheme;
    const cls = `${String(html?.className || '')} ${String(body?.className || '')}`;
    if (/(?:^|\s)(?:theme-light|light-theme|light|vs)(?:\s|$)/.test(cls)) return 'light';
    if (/(?:^|\s)(?:theme-dark|dark-theme|dark|vs-dark)(?:\s|$)/.test(cls)) return 'dark';
    const agyHtml = html?.getAttribute?.('data-agy-theme');
    if (agyHtml === 'light' || agyHtml === 'dark') return agyHtml;
    const agyBody = body?.getAttribute?.('data-agy-theme');
    if (agyBody === 'light' || agyBody === 'dark') return agyBody;
    try {
      const gcs = root.getComputedStyle;
      if (typeof gcs === 'function' && html) {
        const cs = String(gcs(html)?.colorScheme || '').toLowerCase();
        if (cs.includes('light') && !cs.includes('dark')) return 'light';
        if (cs.includes('dark') && !cs.includes('light')) return 'dark';
      }
    } catch {}
    const override = config?.themeOverride;
    if (override === 'light' || override === 'dark') return override;
    return 'dark';
  }

  function computeSuspended(doc) {
    if (state.motionOff) return true;
    if (doc?.hidden) return true;
    const html = doc?.documentElement;
    if (html?.getAttribute?.('data-ag-cs-win-blur') === '1') return true;
    return false;
  }

  function applyPauseState(doc) {
    const next = computeSuspended(doc);
    state.suspended = next;
    if (next) state.actionOrb?.pause?.();
    else state.actionOrb?.resume?.();
    state.homeStage?.setSuspended?.(next);
    state.prismCompat?.setSuspended?.(next);
    state.iconKit?.setSuspended?.(next);
    state.iconsStatus?.setSuspended?.(next);
    state.accountHero?.setSuspended?.(next);
    state.conversationFx?.setSuspended?.(next);
  }

  function runSubmoduleScan(doc, mask = Z_ALL, scopeEl = null) {
    if (state.destroyed || !doc) return;
    const html = doc.documentElement;
    if (mask === Z_ALL) state.routeTelemetry.fullScans += 1;
    else state.routeTelemetry.zonedScans += 1;

    if (mask & Z_POLARITY) {
      const nextPolarity = resolvePolarity(doc, state.config);
      if (nextPolarity !== state.polarity) {
        state.polarity = nextPolarity;
        html?.setAttribute?.('data-ag-borealis-polarity', nextPolarity);
      }
      state.modelPicker?.refreshPolarity?.(state.polarity);
      state.quickSettings?.sync?.(state.polarity);
      applyPauseState(doc);
    }
    if (mask & (Z_POLARITY | Z_COMPOSER | Z_SETTINGS)) {
      state.prismCompat?.sync?.(state.polarity, state.suspended);
    }
    if (mask & (Z_POLARITY | Z_HOME | Z_SIDEBAR)) {
      state.homeStage?.setPolarity?.(state.polarity);
      state.homeStage?.syncVisibility?.();
    }
    if (mask & (Z_POLARITY | Z_SIDEBAR | Z_OVERVIEW | Z_CONV | Z_COMPOSER | Z_SETTINGS)) {
      const ikScope = mask === Z_ALL ? null : scopeEl;
      state.iconKit?.sync?.(state.polarity, ikScope);
    }
    if (mask & (Z_POLARITY | Z_SIDEBAR | Z_OVERVIEW)) {
      state.iconsStatus?.sync?.(state.polarity, state.suspended);
    }
    if (mask & (Z_POLARITY | Z_SETTINGS)) {
      state.accountHero?.sync?.(state.polarity, state.suspended);
    }
    if (mask & (Z_POLARITY | Z_COMPOSER | Z_HOME)) {
      state.actionOrb?.syncDom?.();
    }
    if (mask & (Z_POLARITY | Z_COMPOSER)) {
      state.composerAttachments?.sync?.();
    }
    if (mask & (Z_POLARITY | Z_CONV)) {
      state.workspaceFx?.sync?.();
      state.conversationFx?.sync?.(state.polarity, state.suspended);
    }
    if (mask & (Z_POLARITY | Z_OVERVIEW | Z_CONV)) {
      state.sessionMasthead?.sync?.(state.polarity, state.suspended);
    }
    if (mask === Z_ALL) applyPauseState(doc);
  }

  function flushFastZone(doc) {
    state.fastMicroPending = false;
    if (state.destroyed || !doc) { state.fastScopes.clear(); return; }
    state.routeTelemetry.fastFlushes += 1;
    const scopes = Array.from(state.fastScopes);
    state.fastScopes.clear();
    let mask = 0;
    for (let i = 0; i < scopes.length; i += 1) {
      const sc = scopes[i];
      if (!sc || sc.isConnected === false) continue;
      state.iconKit?.sync?.(state.polarity, sc);
      if (sc.closest?.('[data-testid="overview-panel"], [data-side-panel-body], [data-testid="aux-pane-split"]')) mask |= Z_OVERVIEW;
      if (sc.closest?.('[data-testid="sidebar-split"] > div:first-child, [data-testid="conversation-list-sidebar"], .ag-prism-partitions-root')) mask |= Z_SIDEBAR;
    }
    if (mask & Z_OVERVIEW) state.sessionMasthead?.sync?.(state.polarity, state.suspended, { glyphsOnly: true });
    if (mask & Z_SIDEBAR) state.iconsStatus?.sync?.(state.polarity, state.suspended);
  }

  function scheduleFastZone(doc, scopeEl) {
    if (state.destroyed || !scopeEl) return;
    state.fastScopes.add(scopeEl);
    if (state.fastMicroPending) return;
    state.fastMicroPending = true;
    const run = () => flushFastZone(doc);
    if (typeof root.queueMicrotask === 'function') root.queueMicrotask(run);
    else if (typeof Promise === 'function') Promise.resolve().then(run);
    else if (typeof root.requestAnimationFrame === 'function') {
      const id = root.requestAnimationFrame(() => { state.rafIds.delete(id); run(); });
      state.rafIds.add(id);
    } else run();
  }

  function classifyNodeZone(el, doc) {
    if (!el || el.nodeType !== 1) return 0;
    if (el === doc?.documentElement) return Z_POLARITY | Z_HOME | Z_SETTINGS;
    if (el === doc?.body) return Z_ALL;
    const closest = typeof el.closest === 'function' ? el.closest.bind(el) : null;
    if (!closest) return Z_ALL;
    if (closest('[data-testid="settings-main-scroller"], [data-testid="settings-sidebar"], div[role="dialog"][data-ag-cs-settings-dlg="1"], [role="dialog"]')) return Z_SETTINGS;
    if (closest('[data-testid="overview-panel"], [data-side-panel-body], [data-testid="aux-pane-split"]')) return Z_OVERVIEW;
    if (closest('[data-testid="sidebar-split"] > div:first-child, [data-testid="conversation-list-sidebar"], [data-testid="title-menu-bar"], .ag-prism-partitions-root')) return Z_SIDEBAR;
    if (closest('[data-testid="agent-input-box"], .surface-composer, [data-testid="model-selector-trigger"], [data-ag-prism-pulse-bar], #ag-prism-pulse-bar')) return Z_COMPOSER;
    if (closest('.agy-home')) return Z_HOME | Z_COMPOSER;
    if (closest('[data-testid="conversation-view"], [data-testid="autoscroll-viewport"]')) return Z_CONV;
    return 0;
  }

  function scheduleScan(doc, mask = Z_ALL) {
    if (state.destroyed) return;
    state.pendingMask |= (mask || Z_ALL);
    if (state.rescanTimer) return;
    if (typeof root.setTimeout !== 'function') {
      const m = state.pendingMask || Z_ALL;
      state.pendingMask = 0;
      runSubmoduleScan(doc, m);
      return;
    }
    state.rescanTimer = root.setTimeout(() => {
      state.rescanTimer = 0;
      const m = state.pendingMask || Z_ALL;
      state.pendingMask = 0;
      runSubmoduleScan(doc, m);
    }, 80);
  }

  function readSavedLightPreset() {
    if (LIGHT_PRESETS.has(state.lastLightPreset)) return state.lastLightPreset;
    try {
      const saved = root.localStorage?.getItem?.(LAST_LIGHT_KEY);
      if (LIGHT_PRESETS.has(saved)) {
        state.lastLightPreset = saved;
        return saved;
      }
    } catch {}
    return 'terracotta';
  }

  function rememberLightPreset(preset) {
    if (!LIGHT_PRESETS.has(preset)) return;
    state.lastLightPreset = preset;
    try { root.localStorage?.setItem?.(LAST_LIGHT_KEY, preset); } catch {}
  }

  function persistSettingBatch(entries) {
    if (typeof root.__agPrismSetting !== 'function') return false;
    try {
      root.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries }));
      return true;
    } catch {
      return false;
    }
  }

  function ensureFlexFont() {
    if (state.destroyed || state.fontLoaded || state.fontLoading) return;
    const bridge = root.__agPrismBorealisAssetBridge;
    const FontCtor = root.FontFace;
    const fonts = root.document?.fonts;
    if (typeof bridge?.loadAssetObjectUrl !== 'function' || typeof FontCtor !== 'function' || !fonts?.add) return;
    state.fontLoading = true;
    Promise.resolve(bridge.loadAssetObjectUrl('google-sans-flex-latin-full-normal.woff2', 'borealis'))
      .then((url) => {
        if (!url || state.destroyed) return null;
        const face = new FontCtor('Google Sans Flex', `url("${url}")`, { weight: '100 1000', style: 'normal', display: 'swap' });
        return face.load().then((loaded) => {
          if (state.destroyed) return;
          fonts.add(loaded);
          state.fontFace = loaded;
          state.fontLoaded = true;
        });
      })
      .catch(() => {})
      .finally(() => {
        state.fontLoading = false;
      });
  }

  function applyHomePresetSelection(doc, nextPreset, meta = null) {
    if (state.destroyed || !PRESETS.has(nextPreset)) return false;
    rememberLightPreset(nextPreset);
    const shouldSyncPolarity = meta?.syncPolarity !== false;
    const targetPol = shouldSyncPolarity ? (PRESET_POLARITY[nextPreset] || state.polarity) : state.polarity;
    state.preset = nextPreset;
    state.polarity = targetPol;
    if (state.config && typeof state.config === 'object') {
      state.config = { ...state.config, borealisHomePreset: nextPreset, ...(shouldSyncPolarity ? { themeOverride: targetPol } : {}) };
    }
    const html = doc?.documentElement;
    html?.setAttribute?.('data-ag-borealis-preset', nextPreset);
    if (shouldSyncPolarity) html?.setAttribute?.('data-ag-borealis-polarity', targetPol);

    state.homeStage?.setPolarity?.(targetPol);
    state.homeStage?.setPreset?.(nextPreset);
    state.prismCompat?.sync?.(targetPol, state.suspended);
    state.iconKit?.sync?.(targetPol);
    state.iconsStatus?.sync?.(targetPol, state.suspended);
    state.accountHero?.sync?.(targetPol, state.suspended);
    state.conversationFx?.sync?.(targetPol, state.suspended);
    state.quickSettings?.sync?.(targetPol);
    state.sessionMasthead?.sync?.(targetPol, state.suspended);
    state.modelPicker?.refreshPolarity?.(targetPol);
    state.actionOrb?.syncDom?.();

    if (shouldSyncPolarity) {
      state.suppressSwitchUntil = Date.now() + 360;
      if (typeof root.__agPrismToggleTheme === 'function') {
        try { root.__agPrismToggleTheme(targetPol, meta?.originX, meta?.originY); } catch {}
      }
      persistSettingBatch({ borealisHomePreset: nextPreset, themeOverride: targetPol });
    } else {
      persistSettingBatch({ borealisHomePreset: nextPreset });
    }
    return true;
  }

  function ensureSubmodules(doc) {
    const mods = root.__agPrismBorealisModules;
    if (!mods || !doc?.body) return;
    if (!state.prismCompat && typeof mods.createPrismCompatController === 'function') {
      state.prismCompat = mods.createPrismCompatController(doc);
    }
    if (!state.iconKit && typeof mods.createIconKitController === 'function') {
      state.iconKit = mods.createIconKitController(doc);
    }
    if (!state.iconsStatus && typeof mods.createIconsStatusController === 'function') {
      state.iconsStatus = mods.createIconsStatusController(doc, {
        isSuspended: () => state.suspended || state.motionOff,
      });
    }
    if (!state.accountHero && typeof mods.createAccountHeroController === 'function') {
      state.accountHero = mods.createAccountHeroController(doc, {
        getPolarity: () => state.polarity,
        isSuspended: () => state.suspended || state.motionOff,
      });
    }
    if (!state.workspaceFx && typeof mods.createWorkspaceFxController === 'function') {
      state.workspaceFx = mods.createWorkspaceFxController({
        isSuspended: () => state.suspended || state.motionOff,
        onHomeReturn: () => state.homeStage?.playReturnBloom?.(),
      });
    }
    if (!state.composerAttachments && typeof mods.createComposerAttachmentsController === 'function') {
      state.composerAttachments = mods.createComposerAttachmentsController(doc, {
        isSuspended: () => state.suspended || state.motionOff,
      });
    }
    if (!state.conversationFx && typeof mods.createConversationFxController === 'function') {
      state.conversationFx = mods.createConversationFxController(doc, {
        isSuspended: () => state.suspended || state.motionOff,
      });
    }
    if (!state.actionOrb && typeof mods.createActionOrbController === 'function') {
      state.actionOrb = mods.createActionOrbController({
        isReducedMotion: () => state.motionOff,
        isSuspended: () => state.suspended,
        getPreset: () => state.preset,
        getPolarity: () => state.polarity,
        triggerSendRipple: (box) => state.workspaceFx?.triggerSendRipple?.(box),
      });
    }
    if (!state.modelPicker && typeof mods.createModelPickerController === 'function') {
      state.modelPicker = mods.createModelPickerController();
    }
    if (!state.homeStage && mods.homeStage?.createHomeStageController) {
      state.homeStage = mods.homeStage.createHomeStageController(doc, {
        onPresetSelected(nextPreset, meta) {
          applyHomePresetSelection(doc, nextPreset, meta);
        },
      });
    }
    if (!state.quickSettings && typeof mods.createQuickSettingsController === 'function') {
      state.quickSettings = mods.createQuickSettingsController(doc, {
        persistSettingBatch,
        toggleTheme: (pol, x, y) => {
          state.suppressSwitchUntil = Date.now() + 360;
          if (typeof root.__agPrismToggleTheme === 'function') {
            try { root.__agPrismToggleTheme(pol, x, y); } catch {}
          }
        },
        getPolarity: () => state.polarity,
      });
    }
    if (!state.sessionMasthead && typeof mods.createSessionMastheadController === 'function') {
      state.sessionMasthead = mods.createSessionMastheadController(doc, {
        isSuspended: () => state.suspended || state.motionOff,
        getPolarity: () => state.polarity,
      });
    }
    if (state.observers.size === 0 && typeof root.MutationObserver === 'function') {
      const obs = new root.MutationObserver((mutations) => {
        let mask = 0;
        for (let i = 0; i < mutations.length; i += 1) {
          const m = mutations[i];
          const t = m.target;
          if (!t || t.nodeType !== 1) continue;
          if (t.closest && t.closest('[data-ag-prism-theme-pack-owned="1"]')) continue;
          if (t === doc.documentElement) {
            if (m.attributeName === 'data-ag-cs-win-blur') { applyPauseState(doc); continue; }
            mask |= (m.attributeName === 'data-ag-cs-theme' || m.attributeName === 'data-ag-cs-theme-override' || m.attributeName === 'data-agy-theme')
              ? Z_ALL : (Z_POLARITY | Z_HOME);
            continue;
          }
          let z = classifyNodeZone(t, doc);
          if (!z && m.type === 'childList' && m.addedNodes?.length) {
            for (let j = 0; j < m.addedNodes.length && j < 4; j += 1) {
              const an = m.addedNodes[j];
              if (!an || an.nodeType !== 1) continue;
              if (an.matches?.('.agy-home, [data-testid="conversation-view"], [role="dialog"]')) { z = Z_ALL; break; }
              z |= classifyNodeZone(an, doc);
            }
          }
          if (!z) {
            if (m.attributeName === 'disabled') z = Z_COMPOSER;
            else continue;
          }
          if (m.type === 'childList' && m.addedNodes?.length && (z & (Z_OVERVIEW | Z_SIDEBAR))) {
            scheduleFastZone(doc, t);
          }
          mask |= z;
        }
        if (mask) scheduleScan(doc, mask);
      });
      try {
        obs.observe(doc.documentElement, {
          attributes: true,
          attributeFilter: ['data-ag-cs-theme', 'data-ag-cs-theme-override', 'data-ag-cs-win-blur', 'data-agy-theme', 'data-has-browser-hole', 'class', 'style'],
        });
        obs.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class', 'data-agy-theme', 'data-has-browser-hole', 'disabled', 'data-selected', 'data-ag-cs-row-running', 'data-ag-sub-running', 'data-state', 'aria-expanded', 'hidden'],
        });
        state.observers.add(obs);
      } catch {}
    }
    if (state.listeners.length === 0) {
      const onVis = () => applyPauseState(doc);
      const onBlur = () => applyPauseState(doc);
      const onFocus = () => applyPauseState(doc);
      const onThemeSwitch = (ev) => {
        if (state.destroyed || Date.now() < state.suppressSwitchUntil) return;
        const rawTheme = ev?.detail?.theme;
        const nextPol = rawTheme === 'light' || rawTheme === 'dark' ? rawTheme : resolvePolarity(doc, state.config);
        if (nextPol === 'dark' && state.preset !== 'deep_night') {
          rememberLightPreset(state.preset);
          state.preset = 'deep_night';
          state.polarity = 'dark';
          doc.documentElement?.setAttribute?.('data-ag-borealis-preset', 'deep_night');
          doc.documentElement?.setAttribute?.('data-ag-borealis-polarity', 'dark');
          state.homeStage?.setPolarity?.('dark');
          state.homeStage?.setPreset?.('deep_night');
          state.actionOrb?.syncDom?.();
          persistSettingBatch({ borealisHomePreset: 'deep_night' });
        } else if (nextPol === 'light' && state.preset === 'deep_night') {
          const targetLight = readSavedLightPreset();
          state.preset = targetLight;
          state.polarity = 'light';
          doc.documentElement?.setAttribute?.('data-ag-borealis-preset', targetLight);
          doc.documentElement?.setAttribute?.('data-ag-borealis-polarity', 'light');
          state.homeStage?.setPolarity?.('light');
          state.homeStage?.setPreset?.(targetLight);
          state.actionOrb?.syncDom?.();
          persistSettingBatch({ borealisHomePreset: targetLight });
        }
      };
      const addL = (target, name, fn) => {
        if (!target || typeof target.addEventListener !== 'function') return;
        target.addEventListener(name, fn);
        state.listeners.push([target, name, fn, undefined]);
      };
      addL(doc, 'visibilitychange', onVis);
      addL(root, 'blur', onBlur);
      addL(root, 'focus', onFocus);
      addL(root, 'ag-prism-theme-switch', onThemeSwitch);
    }
  }

  function sync(config = {}) {
    if (state.destroyed) return { ok: false, status: 'destroyed' };
    const preset = PRESETS.has(config.borealisHomePreset) ? config.borealisHomePreset : state.preset || 'terracotta';
    rememberLightPreset(preset);
    state.preset = preset;
    state.motionOff = config.motionLevel === 'off' || config.performanceMode === true;
    state.config = { ...config, borealisHomePreset: preset };

    const doc = root.document;
    const html = doc?.documentElement;
    if (!html) return { ok: false, status: 'no-document' };

    let style = doc.getElementById?.('ag-prism-theme-pack-css');
    if (!style) {
      style = doc.createElement('style');
      style.id = 'ag-prism-theme-pack-css';
      style.setAttribute('data-ag-prism-theme-pack-owned', '1');
      (doc.head || html).appendChild(style);
    }
    const cssText = typeof config.cssText === 'string'
      ? config.cssText
      : (typeof root.__agPrismBorealisCss === 'string' ? root.__agPrismBorealisCss : style.textContent);
    if (typeof cssText === 'string') style.textContent = cssText;

    state.polarity = resolvePolarity(doc, state.config);
    html.setAttribute('data-ag-theme-id', 'borealis');
    html.setAttribute('data-ag-borealis-preset', preset);
    html.setAttribute('data-ag-borealis-polarity', state.polarity);
    html.setAttribute('data-ag-borealis-motion', state.motionOff ? 'off' : 'full');

    ensureFlexFont();
    ensureSubmodules(doc);
    state.homeStage?.setPolarity?.(state.polarity);
    state.homeStage?.setPreset?.(preset);
    state.homeStage?.setReducedMotion?.(state.motionOff);
    runSubmoduleScan(doc);

    state.status = 'mounted';
    return { ok: true, status: state.status, preset, polarity: state.polarity };
  }

  function getDebugState() {
    const actionOrbStats = state.actionOrb?.getStateSummary?.() || null;
    const pickerStats = state.modelPicker?.getDebugState?.() || null;
    const homeStats = state.homeStage?.getDebugState?.() || null;
    const assetStats = root.__agPrismBorealisAssetBridge?.getStats?.() || { cached: 0, pending: 0 };
    return {
      destroyed: state.destroyed,
      status: state.status,
      preset: state.preset,
      polarity: state.polarity,
      suspended: state.suspended,
      pendingFrames: state.rafIds.size,
      activeObservers: state.observers.size,
      activeListeners: state.listeners.length,
      routeTelemetry: { ...state.routeTelemetry },
      assets: assetStats,
      actionOrb: actionOrbStats,
      modelPicker: pickerStats,
      home: homeStats,
      prismCompat: state.prismCompat?.getDebugState?.() || null,
      iconKit: state.iconKit?.getDebugState?.() || null,
      iconsStatus: state.iconsStatus?.getDebugState?.() || null,
      accountHero: state.accountHero?.getDebugState?.() || null,
      quickSettings: state.quickSettings?.getDebugState?.() || null,
      sessionMasthead: state.sessionMasthead?.getDebugState?.() || null,
      composerAttachments: state.composerAttachments?.getDebugState?.() || null,
      workspaceFx: state.workspaceFx?.getDebugState?.() || null,
      conversationFx: state.conversationFx?.getDebugState?.() || null,
    };
  }

  function destroy() {
    if (state.destroyed) return;
    state.destroyed = true;
    state.status = 'destroyed';

    if (state.rescanTimer) {
      root.clearTimeout?.(state.rescanTimer);
      state.rescanTimer = 0;
    }
    state.pendingMask = 0;
    state.fastMicroPending = false;
    state.fastScopes.clear();
    for (const id of state.rafIds) root.cancelAnimationFrame?.(id);
    state.rafIds.clear();
    for (const observer of state.observers) observer.disconnect?.();
    state.observers.clear();
    for (const [target, eventName, handler, options] of state.listeners) {
      target.removeEventListener?.(eventName, handler, options);
    }
    state.listeners.length = 0;

    try { state.actionOrb?.destroy?.(); } catch {}
    try { state.modelPicker?.destroy?.(); } catch {}
    try { state.workspaceFx?.destroy?.(); } catch {}
    try { state.composerAttachments?.destroy?.(); } catch {}
    try { state.conversationFx?.destroy?.(); } catch {}
    try { state.homeStage?.destroy?.(); } catch {}
    try { state.iconsStatus?.destroy?.(); } catch {}
    try { state.iconKit?.destroy?.(); } catch {}
    try { state.accountHero?.destroy?.(); } catch {}
    try { state.prismCompat?.destroy?.(); } catch {}
    try { state.quickSettings?.destroy?.(); } catch {}
    try { state.sessionMasthead?.destroy?.(); } catch {}
    if (state.fontFace && root.document?.fonts?.delete) {
      try { root.document.fonts.delete(state.fontFace); } catch {}
    }
    state.fontFace = null;
    state.fontLoaded = false;
    state.fontLoading = false;
    state.actionOrb = null;
    state.modelPicker = null;
    state.workspaceFx = null;
    state.composerAttachments = null;
    state.conversationFx = null;
    state.homeStage = null;
    state.iconsStatus = null;
    state.iconKit = null;
    state.accountHero = null;
    state.prismCompat = null;
    state.quickSettings = null;
    state.sessionMasthead = null;

    root.__agPrismBorealisAssetBridge?.revokeAll?.();
    const doc = root.document;
    doc?.getElementById?.('ag-prism-theme-pack-css')?.remove?.();
    try {
      const owned = doc?.querySelectorAll?.('[data-ag-prism-theme-pack-owned="1"]');
      if (owned) {
        for (let i = 0; i < owned.length; i += 1) owned[i].remove?.();
      }
    } catch {}

    const html = doc?.documentElement;
    html?.removeAttribute?.('data-ag-theme-id');
    if (html?.attributes) {
      for (const attr of Array.from(html.attributes)) {
        if (attr.name.startsWith('data-ag-borealis-')) html.removeAttribute(attr.name);
      }
    }
    try { delete root.__agPrismBorealisModules; } catch {}
  }

  const api = {
    init: sync,
    sync,
    syncConfig: sync,
    getStatus: () => ({ status: state.destroyed ? 'destroyed' : state.status }),
    getDebugState,
    setHomePreset: (preset, meta = null) => applyHomePresetSelection(root.document, preset, meta || { syncPolarity: false }),
    setOrbSkin: (skinId, opts) => state.homeStage?.setOrbSkin?.(skinId, opts) || false,
    pokeHomeOrb: () => state.homeStage?.pokeOrb?.(),
    triggerHomeOrbAction: (name) => state.homeStage?.triggerOrbAction?.(name) || false,
    triggerHomePropSpin: (idx) => state.homeStage?.triggerPropSpin?.(idx) || null,
    rescan: () => runSubmoduleScan(root.document),
    loadAssetObjectUrl: (assetPath) => root.__agPrismBorealisAssetBridge?.loadAssetObjectUrl?.(assetPath, 'borealis'),
    destroy,
  };
  root.__agPrismThemePack = api;
  root.__agPrismBorealis = api;
})(typeof window !== 'undefined' ? window : globalThis);
