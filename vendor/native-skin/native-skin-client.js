// Obsidian Prism -- Ch29 Native Surfaces Skin Controller (vendor/native-skin/native-skin-client.js)
// Lightweight idempotent style & attribute lifecycle controller (0 polling, 0 style.css bloat, clean destroy).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const DEFAULT_STYLE_ID = 'ag-prism-native-skin-css';
  const LEGACY_STYLE_ID = 'ag-prism-native-skin-style';
  const ATTR_GATE = 'data-ag-prism-native-skin';
  const ATTR_PALETTE = 'data-ag-ns-palette';
  const ATTR_ACCENT = 'data-ag-ns-accent';
  const ATTR_CORNER = 'data-ag-ns-corner';
  const NO_TR = [
    ['translate', 'no'], ['data-no-translate', 'true'], ['data-ag-localization-skip', 'true'],
    ['data-agy-no-translate', 'true'], ['data-antigravity-zh-skip', '1'],
    ['data-ag-no-i18n', '1'], ['data-agi18n-ignore', 'true'], ['data-ag-owned', '1'],
  ];

  const isFn = (v) => typeof v === 'function';
  const isObj = (v) => Boolean(v && typeof v === 'object');
  const markOwned = (el) => { if (isFn(el?.setAttribute)) for (let i = 0; i < NO_TR.length; i++) el.setAttribute(NO_TR[i][0], NO_TR[i][1]); return el; };

  const normPalette = (raw) => {
    const s = String(raw || '').trim().toLowerCase();
    if (s === 'claude' || s === 'warm') return 'warm';
    if (s === 'host') return 'host';
    return 'obsidian';
  };
  const normAccent = (raw) => (String(raw || '').trim().toLowerCase() === 'mono' ? 'mono' : 'follow');
  const normCorner = (raw) => {
    const s = String(raw || '').trim().toLowerCase();
    if (s === 'sharp' || s === 'soft') return s;
    return 'default';
  };

  function createNativeSkinController(opts = {}) {
    const win = opts.win || opts.window || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || opts.document || win?.document || (typeof document !== 'undefined' ? document : null);
    let enabled = opts.enabled !== false && opts.nativeSkin !== 'off' && opts.nativeSkin !== false;
    let palette = normPalette(opts.palette);
    let accent = normAccent(opts.accentTone);
    let corner = normCorner(opts.cornerStyle);
    let dead = false;
    let styleEl = null;
    const sbMachMod = win?.__agPrismSidebarMachineLabel || G.__agPrismSidebarMachineLabel || null;
    const sbMachCtl = isFn(sbMachMod?.createSidebarMachineLabelController)
      ? sbMachMod.createSidebarMachineLabelController({ win, doc, sidebarMachineLabel: opts.sidebarMachineLabel })
      : null;
    const sbDropMod = win?.__agPrismSidebarFolderDrop || G.__agPrismSidebarFolderDrop || null;
    const sbDropCtl = isFn(sbDropMod?.createSidebarFolderDropController)
      ? sbDropMod.createSidebarFolderDropController({ win, doc, sidebarFolderDrop: opts.sidebarFolderDrop })
      : null;
    const pasteColMod = win?.__agPrismComposerPasteCollapse || G.__agPrismComposerPasteCollapse || null;
    const pasteColCtl = isFn(pasteColMod?.createComposerPasteCollapseController)
      ? pasteColMod.createComposerPasteCollapseController({ win, doc, composerPasteCollapse: opts.composerPasteCollapse })
      : null;
    const ptBeamMod = win?.__agPrismPtWorkingBeam || G.__agPrismPtWorkingBeam || null;
    const ptBeamCtl = isFn(ptBeamMod?.createPtWorkingBeamController)
      ? ptBeamMod.createPtWorkingBeamController({ win, doc, ptComposerBeam: opts.ptComposerBeam, ptComposerBeamPalette: opts.ptComposerBeamPalette, ptComposerBeamSpeed: opts.ptComposerBeamSpeed, ptComposerBeamThickness: opts.ptComposerBeamThickness })
      : null;
    const ptSbBeamMod = win?.__agPrismPtSidebarBeam || G.__agPrismPtSidebarBeam || null;
    const ptSbBeamCtl = isFn(ptSbBeamMod?.createPtSidebarBeamController)
      ? ptSbBeamMod.createPtSidebarBeamController({ win, doc, ptSidebarBeam: opts.ptSidebarBeam, ptSidebarBeamStyle: opts.ptSidebarBeamStyle, ptSidebarBeamPalette: opts.ptSidebarBeamPalette, ptComposerBeamPalette: opts.ptComposerBeamPalette, ptSidebarBeamSpeed: opts.ptSidebarBeamSpeed, ptSidebarHideSpinner: opts.ptSidebarHideSpinner })
      : null;
    const ptOrbMod = win?.__agPrismPtProgressOrb || G.__agPrismPtProgressOrb || null;
    const ptOrbCtl = isFn(ptOrbMod?.createPtProgressOrbController)
      ? ptOrbMod.createPtProgressOrbController({ win, doc, ptProgressOrb: opts.ptProgressOrb })
      : null;
    const ptBarMod = win?.__agPrismPtStatusBar || G.__agPrismPtStatusBar || null;
    const ptBarCtl = isFn(ptBarMod?.createPtStatusBarController)
      ? ptBarMod.createPtStatusBarController({ win, doc, telemetryModule: opts.telemetryModule, telemetryBarStyle: opts.telemetryBarStyle, ptBarContextRing: opts.ptBarContextRing, ptBarSpeedStats: opts.ptBarSpeedStats, ptBarQuotaRing: opts.ptBarQuotaRing, ptBarIndicatorTone: opts.ptBarIndicatorTone, ptBarCompact: opts.ptBarCompact, language: opts.language || opts.lang })
      : null;

    const getStyleId = () => opts.styleId || win?.__agPrismNativeSkinStyleId || G.__agPrismNativeSkinStyleId || DEFAULT_STYLE_ID;
    const getCss = () => opts.css || win?.__agPrismNativeSkinCss || G.__agPrismNativeSkinCss || '';

    function applyAttrs() {
      const de = doc?.documentElement;
      if (!de || !isFn(de.setAttribute)) return;
      try {
        de.setAttribute(ATTR_GATE, '1');
        de.setAttribute(ATTR_PALETTE, palette);
        de.setAttribute(ATTR_ACCENT, accent);
        de.setAttribute(ATTR_CORNER, corner);
      } catch {}
    }

    function clearAttrs() {
      const de = doc?.documentElement;
      if (!de || !isFn(de.removeAttribute)) return;
      for (const a of [ATTR_GATE, ATTR_PALETTE, ATTR_ACCENT, ATTR_CORNER]) {
        try { de.removeAttribute(a); } catch {}
      }
    }

    function mountStyle() {
      if (dead || !enabled || !doc?.createElement) return null;
      const css = getCss();
      if (!css) return null;
      const sid = getStyleId();
      let st = isFn(doc.getElementById) ? doc.getElementById(sid) : null;
      if (!st) {
        st = markOwned(doc.createElement('style'));
        st.id = sid;
        st.textContent = css;
        (doc.head || doc.documentElement || doc.body)?.appendChild?.(st);
      } else if (st.textContent !== css) {
        st.textContent = css;
      }
      styleEl = st;
      applyAttrs();
      return st;
    }

    function unmountStyle() {
      const sid = getStyleId();
      try { (isFn(doc?.getElementById) ? doc.getElementById(sid) : styleEl)?.remove?.(); } catch {}
      if (sid !== LEGACY_STYLE_ID) {
        try { doc?.getElementById?.(LEGACY_STYLE_ID)?.remove?.(); } catch {}
      }
      styleEl = null;
      clearAttrs();
    }

    function sync(nextCfg) {
      if (dead) return;
      if (isObj(nextCfg)) {
        if ('nativeSkin' in nextCfg) enabled = nextCfg.nativeSkin !== 'off' && nextCfg.nativeSkin !== false;
        if ('enabled' in nextCfg) enabled = nextCfg.enabled !== false && nextCfg.enabled !== 'off';
        if ('palette' in nextCfg) palette = normPalette(nextCfg.palette);
        if ('accentTone' in nextCfg) accent = normAccent(nextCfg.accentTone);
        if ('cornerStyle' in nextCfg) corner = normCorner(nextCfg.cornerStyle);
      }
      if (enabled) mountStyle();
      else unmountStyle();
      try { sbMachCtl?.sync?.(nextCfg); } catch {}
      try { sbDropCtl?.sync?.(nextCfg); } catch {}
      try { pasteColCtl?.sync?.(nextCfg); } catch {}
      try { ptBeamCtl?.sync?.(nextCfg); } catch {}
      try { ptSbBeamCtl?.sync?.(nextCfg); } catch {}
      try { ptOrbCtl?.sync?.(nextCfg); } catch {}
      try { ptBarCtl?.sync?.(nextCfg); } catch {}
    }

    function destroy() {
      if (dead) return;
      dead = true;
      enabled = false;
      unmountStyle();
      try { sbMachCtl?.destroy?.(); } catch {}
      try { sbDropCtl?.destroy?.(); } catch {}
      try { pasteColCtl?.destroy?.(); } catch {}
      try { ptBeamCtl?.destroy?.(); } catch {}
      try { ptSbBeamCtl?.destroy?.(); } catch {}
      try { ptOrbCtl?.destroy?.(); } catch {}
      try { ptBarCtl?.destroy?.(); } catch {}
    }

    if (doc && enabled) mountStyle();
    return {
      sync,
      destroy,
      isEnabled: () => !dead && enabled,
      isMounted: () => Boolean(styleEl && styleEl.isConnected !== false),
      getDebugState: () => ({
        destroyed: dead,
        enabled,
        mounted: Boolean(styleEl && styleEl.isConnected !== false),
        palette,
        accent,
        corner,
      }),
    };
  }

  try { G.__agPrismNativeSkin?.destroy?.(); } catch {}
  const inst = typeof document !== 'undefined' ? createNativeSkinController() : null;
  const api = inst ? Object.assign(inst, { createNativeSkinController }) : { createNativeSkinController };
  G.__agPrismNativeSkin = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismNativeSkin = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
