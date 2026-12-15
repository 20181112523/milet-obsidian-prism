(function (root) {
  'use strict';
  if (!root) return;
  const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
  const state = {
    status: 'idle',
    destroyed: false,
    config: null,
    rafIds: new Set(),
    observers: new Set(),
    listeners: [],
  };

  function sync(config = {}) {
    if (state.destroyed) return { ok: false, status: 'destroyed' };
    const preset = PRESETS.has(config.borealisHomePreset) ? config.borealisHomePreset : 'terracotta';
    state.config = { ...config, borealisHomePreset: preset };
    const html = root.document?.documentElement;
    if (!html) return { ok: false, status: 'no-document' };
    let style = root.document.getElementById?.('ag-prism-theme-pack-css');
    if (!style) {
      style = root.document.createElement('style');
      style.id = 'ag-prism-theme-pack-css';
      style.setAttribute('data-ag-prism-theme-pack-owned', '1');
      (root.document.head || html).appendChild(style);
    }
    const cssText = typeof config.cssText === 'string'
      ? config.cssText
      : (typeof root.__agPrismBorealisCss === 'string' ? root.__agPrismBorealisCss : style.textContent);
    if (typeof cssText === 'string') style.textContent = cssText;
    html?.setAttribute('data-ag-theme-id', 'borealis');
    html?.setAttribute('data-ag-borealis-preset', preset);
    state.status = 'mounted';
    return { ok: true, status: state.status, preset };
  }

  function getDebugState() {
    return {
      destroyed: state.destroyed,
      status: state.status,
      preset: state.config?.borealisHomePreset || 'terracotta',
      pendingFrames: state.rafIds.size,
      activeObservers: state.observers.size,
      activeListeners: state.listeners.length,
    };
  }

  function destroy() {
    if (state.destroyed) return;
    state.destroyed = true;
    state.status = 'destroyed';
    for (const id of state.rafIds) root.cancelAnimationFrame?.(id);
    state.rafIds.clear();
    for (const observer of state.observers) observer.disconnect?.();
    state.observers.clear();
    for (const [target, eventName, handler, options] of state.listeners) {
      target.removeEventListener?.(eventName, handler, options);
    }
    state.listeners.length = 0;
    root.__agPrismBorealisAssetBridge?.revokeAll?.();
    root.document?.getElementById?.('ag-prism-theme-pack-css')?.remove?.();
    const html = root.document?.documentElement;
    html?.removeAttribute('data-ag-theme-id');
    if (html?.attributes) {
      for (const attr of Array.from(html.attributes)) {
        if (attr.name.startsWith('data-ag-borealis-')) html.removeAttribute(attr.name);
      }
    }
  }

  const api = {
    init: sync,
    sync,
    getStatus: () => ({ status: state.destroyed ? 'destroyed' : state.status }),
    getDebugState,
    loadAssetObjectUrl: (assetPath) => root.__agPrismBorealisAssetBridge?.loadAssetObjectUrl?.(assetPath, 'borealis'),
    destroy,
  };
  root.__agPrismThemePack = api;
  root.__agPrismBorealis = api;
})(typeof window !== 'undefined' ? window : globalThis);
