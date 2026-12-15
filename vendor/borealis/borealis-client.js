(function (root) {
  'use strict';
  if (!root) return;

  const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
  const state = {
    status: 'idle',
    destroyed: false,
    config: null,
    preset: 'terracotta',
    polarity: 'dark',
    motionOff: false,
    suspended: false,
    rafIds: new Set(),
    observers: new Set(),
    listeners: [],
    rescanTimer: 0,
    actionOrb: null,
    modelPicker: null,
    workspaceFx: null,
    homeStage: null,
    prismCompat: null,
  };

  function resolvePolarity(doc, config) {
    const html = doc?.documentElement;
    const body = doc?.body;
    const override = config?.themeOverride;
    if (override === 'light' || override === 'dark') return override;
    if (html?.getAttribute?.('data-ag-cs-theme') === 'light') return 'light';
    if (html?.getAttribute?.('data-agy-theme') === 'light') return 'light';
    if (body?.classList?.contains?.('light')) return 'light';
    if (body?.getAttribute?.('data-agy-theme') === 'light') return 'light';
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
  }

  function runSubmoduleScan(doc) {
    if (state.destroyed || !doc) return;
    const html = doc.documentElement;
    const nextPolarity = resolvePolarity(doc, state.config);
    if (nextPolarity !== state.polarity) {
      state.polarity = nextPolarity;
      html?.setAttribute?.('data-ag-borealis-polarity', nextPolarity);
    }
    state.prismCompat?.sync?.(state.polarity);
    state.homeStage?.setPolarity?.(state.polarity);
    state.homeStage?.syncVisibility?.();
    state.actionOrb?.syncDom?.();
    state.workspaceFx?.sync?.();
    applyPauseState(doc);
  }

  function scheduleScan(doc) {
    if (state.destroyed || state.rescanTimer) return;
    if (typeof root.setTimeout !== 'function') {
      runSubmoduleScan(doc);
      return;
    }
    state.rescanTimer = root.setTimeout(() => {
      state.rescanTimer = 0;
      runSubmoduleScan(doc);
    }, 80);
  }

  function ensureSubmodules(doc) {
    const mods = root.__agPrismBorealisModules;
    if (!mods || !doc?.body) return;
    if (!state.prismCompat && typeof mods.createPrismCompatController === 'function') {
      state.prismCompat = mods.createPrismCompatController(doc);
    }
    if (!state.workspaceFx && typeof mods.createWorkspaceFxController === 'function') {
      state.workspaceFx = mods.createWorkspaceFxController();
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
        onPresetSelected(nextPreset) {
          state.preset = nextPreset;
          doc.documentElement?.setAttribute?.('data-ag-borealis-preset', nextPreset);
          state.actionOrb?.syncDom?.();
          if (typeof root.__agPrismConfigWrite === 'function') {
            try { root.__agPrismConfigWrite({ borealisHomePreset: nextPreset }); } catch {}
          }
        },
      });
    }
    if (state.observers.size === 0 && typeof root.MutationObserver === 'function') {
      const obs = new root.MutationObserver((mutations) => {
        for (let i = 0; i < mutations.length; i += 1) {
          const t = mutations[i].target;
          if (t && t.closest && t.closest('[data-ag-prism-theme-pack-owned="1"]')) continue;
          scheduleScan(doc);
          return;
        }
      });
      try {
        obs.observe(doc.documentElement, {
          attributes: true,
          attributeFilter: ['data-ag-cs-theme', 'data-ag-cs-win-blur', 'data-agy-theme', 'data-has-browser-hole', 'class'],
        });
        obs.observe(doc.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['class', 'data-agy-theme', 'data-has-browser-hole', 'disabled'],
        });
        state.observers.add(obs);
      } catch {}
    }
    if (state.listeners.length === 0) {
      const onVis = () => applyPauseState(doc);
      const onBlur = () => applyPauseState(doc);
      const onFocus = () => applyPauseState(doc);
      const addL = (target, name, fn) => {
        if (!target || typeof target.addEventListener !== 'function') return;
        target.addEventListener(name, fn);
        state.listeners.push([target, name, fn, undefined]);
      };
      addL(doc, 'visibilitychange', onVis);
      addL(root, 'blur', onBlur);
      addL(root, 'focus', onFocus);
    }
  }

  function sync(config = {}) {
    if (state.destroyed) return { ok: false, status: 'destroyed' };
    const preset = PRESETS.has(config.borealisHomePreset) ? config.borealisHomePreset : state.preset || 'terracotta';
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
      assets: assetStats,
      actionOrb: actionOrbStats,
      modelPicker: pickerStats,
      home: homeStats,
      prismCompat: state.prismCompat?.getDebugState?.() || null,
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
    try { state.homeStage?.destroy?.(); } catch {}
    try { state.prismCompat?.destroy?.(); } catch {}
    state.actionOrb = null;
    state.modelPicker = null;
    state.workspaceFx = null;
    state.homeStage = null;
    state.prismCompat = null;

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
    getStatus: () => ({ status: state.destroyed ? 'destroyed' : state.status }),
    getDebugState,
    setHomePreset: (preset) => {
      if (state.destroyed || !PRESETS.has(preset)) return false;
      state.preset = preset;
      root.document?.documentElement?.setAttribute?.('data-ag-borealis-preset', preset);
      state.homeStage?.setPreset?.(preset);
      state.actionOrb?.syncDom?.();
      return true;
    },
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
