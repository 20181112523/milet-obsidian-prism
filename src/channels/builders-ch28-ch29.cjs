// Ch28 (sideStage 全屏舞台) & Ch29 (nativeSkin 原生区换肤) 独立通道编译器：关闭态严格 0 编译 / 0 注入 / 0 常驻内存
'use strict';

const path = require('path');
const vm = require('vm');
const { serializeJsonForEval } = require('../utils/fs-safe.cjs');
const { DEFAULT_CONFIG, reconcileConfigAliases } = require('../config/schema.cjs');
const { readCompiledChannelAssets, unwrapConfigAndOpts, minifyFiles } = require('./channel-assets.cjs');
const { tokenizeJs } = require('../compiler/js-tokenizer.cjs');
const { mangleSafeLocals } = require('../compiler/js-mangler.cjs');
const { minifyEmbeddedCssTemplate, serializeTokens, decodeSimpleJsString } = require('../compiler/js-serializer.cjs');
const { minifyEmbeddedGlslTemplates, desugarInterpolatedTemplateTokens, foldStaticCssConstTokens } = require('../compiler/part-preprocess.cjs');
const { minifyJs, minifySingleSource, scanModulePoolCandidates, applyModulePoolReplacements } = require('../compiler/js-string-pool.cjs');
const { packDeflateBase91Expr } = require('../compiler/pack-deflate-b91.cjs');
const { CHANNEL_MAIN_FRAME_HOST_GUARD } = require('./host-guard.cjs');
const { tagChannelExpressionHash } = require('./channel-spec.cjs');

function compilePackedChannelBody(sources) {
  const baseline = minifyFiles(sources);
  try {
    const normG = (s) => s
      .replace(/typeof\s+globalThis\s*!==\s*['"]undefined['"]\s*\?\s*globalThis\s*:\s*(?:typeof\s+window\s*!==\s*['"]undefined['"]\s*\?\s*window\s*:\s*(?:this|null|\{\}))/g, 'globalThis')
      .replace(/typeof\s+window\s*!==\s*['"]undefined['"]\s*\?\s*window\s*:\s*null/g, 'window')
      .replace(/typeof\s+document\s*!==\s*['"]undefined['"]\s*\?\s*document\s*:\s*null/g, 'document')
      .replace(/typeof\s+document\s*<\s*['"]u['"]\s*\?\s*document\s*:\s*null/g, 'document')
      .replace(/typeof\s+window\s*<\s*['"]u['"]\s*\?\s*window\s*:\s*null/g, 'window');
    // Note: keep I18N strings intact as literals inside pool (0.35x deflate)
    const bodies = sources.map((s) => minifyJs(normG(minifyEmbeddedCssTemplate(minifyEmbeddedGlslTemplates(s))))).filter(Boolean);
    if (!bodies.length) return baseline;
    const mangled = serializeTokens(mangleSafeLocals(foldStaticCssConstTokens(tokenizeJs(`(()=>{${bodies.join(';')}})()`))));
    const toks = tokenizeJs(serializeTokens(desugarInterpolatedTemplateTokens(foldStaticCssConstTokens(tokenizeJs(mangled)))));
    let prevSig = null;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t.type === 'ws' || t.type === 'nl') continue;
      let nx = null;
      for (let j = i + 1; j < toks.length; j++) if (toks[j].type !== 'ws' && toks[j].type !== 'nl') { nx = toks[j]; break; }
      if (t.type === 'id' && t.val === 'globalThis' && (!prevSig || (prevSig.val !== '.' && prevSig.val !== '?.' && prevSig.val !== 'typeof')) && (!nx || (nx.val !== ':' && nx.val !== '='))) t.val = '_G';
      if (t.type === 'id' && (t.val === 'window' || t.val === 'document') && (!prevSig || (prevSig.val !== '.' && prevSig.val !== '?.' && prevSig.val !== 'typeof' && prevSig.val !== 'let' && prevSig.val !== 'const' && prevSig.val !== 'var' && prevSig.val !== 'function' && prevSig.val !== '{' && prevSig.val !== ',')) && nx && (nx.val === '.' || nx.val === '?.')) t.val = t.val === 'window' ? '_W' : '_D';
      prevSig = t;
    }
    const occ = scanModulePoolCandidates(toks, true);
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      if (t.type !== 'lit' || (t.val[0] !== "'" && t.val[0] !== '"')) continue;
      const nx = toks[i + 1], p = toks[i - 1];
      if (nx?.val === ':' || (p && (p.val === 'case' || p.val === 'import' || p.val === 'export' || p.val === 'from'))) continue;
      const s = decodeSimpleJsString(t.val);
      if (!s || s.includes('\x7f') || Buffer.byteLength(s, 'utf8') < 8) continue;
      if (!occ.has(s)) occ.set(s, []);
      if (!occ.get(s).some((x) => x.startIdx === i)) occ.get(s).push({ kind: 'str', startIdx: i, endIdx: i, origBytes: Buffer.byteLength(t.val, 'utf8') });
    }
    const sel = [];
    for (const [strVal, list] of occ.entries()) {
      const vb = Buffer.byteLength(strVal, 'utf8');
      const tot = list.reduce((a, x) => a + x.origBytes, 0);
      const rep = list.reduce((a, x) => a + (x.kind === 'str' ? 2 : 4), 0);
      if ((list.length >= 2 && tot - rep > vb * 0.72 + 3) || (list.some((x) => x.kind === 'str') && vb >= 8)) {
        sel.push({ strVal, list, totalOrig: tot });
      }
    }
    if (!sel.length) return baseline;
    sel.sort((a, b) => (a.strVal < b.strVal ? -1 : a.strVal > b.strVal ? 1 : 0));
    const packed = minifyJs(applyModulePoolReplacements(toks, sel, (items, body) => {
      const vars = items.map((x) => x.varName).join(',');
      const pe = packDeflateBase91Expr(items.map((x) => x.strVal).join('\x7f'), { lzThreshold: 760, sharedGlobal: true, vmTimeoutMs: 6000 });
      return `(()=>{const _G=globalThis,_W=typeof window<'u'?window:_G,_D=typeof document<'u'?document:null,[${vars}]=${pe}.split("\\x7f");${body}})()`;
    }));
    if (packed && Buffer.byteLength(packed, 'utf8') + 20 < Buffer.byteLength(baseline, 'utf8')) {
      new vm.Script(packed, { filename: 'native-skin-channel-bundle.js' });
      return packed;
    }
  } catch {}
  return baseline;
}

const DEFAULT_ROOT_DIR = path.resolve(__dirname, '..', '..');
const STANDALONE_MEM_CACHE = new Map();
const MAX_STANDALONE_CACHE_ENTRIES = 16;

const SIDE_STAGE_CLEANUP_SNIPPET = `
      try { ((typeof window !== 'undefined' && window.__agPrismSideStagePending) || globalThis.__agPrismSideStagePending)?.(); } catch {}
      try { ((typeof window !== 'undefined' && window.__agPrismSideStage) || globalThis.__agPrismSideStage)?.destroy?.(); } catch {}
      try { document.getElementById?.('ag-prism-side-stage-css')?.remove?.(); } catch {}
      try { document.querySelectorAll?.('[data-ag-prism-side-stage-owned="1"],[data-ag-ss-dock-slot="1"],[data-ag-ss-hole-slot="1"],[data-ag-ss-pod="1"],[data-ag-ss-cap-overlay="1"],.ag-ss-main-tab,.ag-ss-native-tab,.ag-ss-icon-btn,.ag-ss-actions,.ag-ss-cap-layer')?.forEach?.((n) => n.remove?.()); } catch {}
      try {
        document.querySelectorAll?.('.agy-sheet,[data-ag-prism-main-tab],[data-ag-prism-browser-hole]')?.forEach?.((n) => {
          n.removeAttribute?.('data-ag-prism-main-tab');
          n.removeAttribute?.('data-ag-prism-browser-hole');
        });
      } catch {}
      try { document.documentElement?.removeAttribute?.('data-ag-prism-side-stage'); } catch {}
      for (const k of ['__agPrismSideStage', '__agPrismSideStageFactory', '__agPrismSideStagePending', '__agPrismSideStageI18n', '__agPrismSideStageStyles', '__agPrismSideStageCapture']) {
        try { if (typeof window !== 'undefined') delete window[k]; } catch {}
        try { delete globalThis[k]; } catch {}
      }`;

const NATIVE_SKIN_CLEANUP_SNIPPET = `
      const _w = typeof window !== 'undefined' ? window : null;
      const _nsKeys = ['__agPrismNativeSkin', '__agPrismNativeSkinFactory', '__agPrismNativeSkinPending', '__agPrismNativeSkinStyles', '__agPrismNativeSkinCss', '__agPrismPtWorkingBeam', '__agPrismPtSidebarBeam', '__agPrismPtProgressOrb', '__agPrismPtStatusPopovers', '__agPrismPtStatusBar'];
      try { ((_w && _w.__agPrismNativeSkinPending) || globalThis.__agPrismNativeSkinPending)?.(); } catch {}
      for (const k of ['__agPrismNativeSkin', '__agPrismPtWorkingBeam', '__agPrismPtSidebarBeam', '__agPrismPtProgressOrb', '__agPrismPtStatusBar']) try { ((_w && _w[k]) || globalThis[k])?.destroy?.(); } catch {}
      for (const id of ['ag-prism-native-skin-css', 'ag-prism-native-skin-style', 'milet-pt-working-beam-css', 'milet-pt-sidebar-beam-css', 'milet-pt-orb-css']) try { document.getElementById?.(id)?.remove?.(); } catch {}
      try { document.querySelectorAll?.('[data-ag-prism-native-skin-owned="1"],[data-milet-pt-beam],[data-milet-sb-layer],[data-milet-pt-orb],[data-milet-pt-bar]')?.forEach?.((n) => n.remove?.()); } catch {}
      try {
        const de = document.documentElement;
        if (de) for (const a of ['data-ag-prism-native-skin', 'data-ag-ns-palette', 'data-ag-ns-accent', 'data-ag-ns-corner', 'data-milet-sb-style', 'data-milet-sb-palette', 'data-milet-sb-hide-spinner', 'data-milet-pt-bar-on']) de.removeAttribute?.(a);
        de?.style?.removeProperty?.('--milet-sb-beam-speed');
      } catch {}
      for (const k of _nsKeys) {
        try { if (_w) delete _w[k]; } catch {}
        try { delete globalThis[k]; } catch {}
      }`;

const SIDE_STAGE_REMOVE_EXPRESSION = `(() => {${SIDE_STAGE_CLEANUP_SNIPPET}
  return { ok: true, status: 'off' };
})()`;

const NATIVE_SKIN_REMOVE_EXPRESSION = `(() => {${NATIVE_SKIN_CLEANUP_SNIPPET}
  return { ok: true, status: 'off' };
})()`;

const CHANNEL_DEFS = Object.freeze({
  sideStage: Object.freeze({
    id: 'sideStage',
    enableKey: 'sideStage',
    globalKey: '__agPrismSideStage',
    factoryKey: '__agPrismSideStageFactory',
    pendingKey: '__agPrismSideStagePending',
    files: Object.freeze([
      'src/runtime/host-ls-bridge.js',
      'src/runtime/annotation-basket.js',
      'vendor/side-stage/side-stage-i18n.js',
      'vendor/side-stage/side-stage-styles.js',
      'vendor/side-stage/side-stage-capture.js',
      'vendor/side-stage/side-stage-client.js',
    ]),
    configKeys: Object.freeze(['sideStage', 'sideStageMiniPod', 'language', 'lang', 'motionLevel', 'performanceMode']),
    cleanupSnippet: SIDE_STAGE_CLEANUP_SNIPPET,
    pickCfg: (cfg) => ({
      sideStage: cfg.sideStage === 'off' || cfg.sideStage === false ? 'off' : 'on',
      sideStageMiniPod: cfg.sideStageMiniPod === 'on' || cfg.sideStageMiniPod === true ? 'on' : 'off',
      language: cfg.language || cfg.lang || 'auto',
      lang: cfg.language || cfg.lang || 'auto',
      motionLevel: String(cfg.motionLevel || 'ultra'),
      performanceMode: String(cfg.performanceMode || 'balanced'),
    }),
  }),
  nativeSkin: Object.freeze({
    id: 'nativeSkin',
    enableKey: 'nativeSkin',
    globalKey: '__agPrismNativeSkin',
    factoryKey: '__agPrismNativeSkinFactory',
    pendingKey: '__agPrismNativeSkinPending',
    files: Object.freeze([
      'src/runtime/sidebar-machine-label.js',
      'src/runtime/sidebar-folder-drop.js',
      'src/runtime/composer-paste-collapse.js',
      'src/runtime/pt-working-beam.js',
      'src/runtime/pt-sidebar-beam.js',
      'src/runtime/pt-progress-orb.js',
      'src/runtime/pt-status-popovers.js',
      'src/runtime/pt-status-bar.js',
      'vendor/native-skin/native-skin-styles.js',
      'vendor/native-skin/native-skin-client.js',
    ]),
    packBody: true,
    selectFiles: (cfg) => {
      const b0 = cfg.ptComposerBeam === 'on' || cfg.ptComposerBeam === true;
      const b1 = cfg.ptSidebarBeam === 'on' || cfg.ptSidebarBeam === true;
      const b2 = cfg.ptProgressOrb === 'on' || cfg.ptProgressOrb === true;
      const b3 = cfg.telemetryBarStyle === 'powertools' && cfg.telemetryModule !== 'off' && cfg.telemetryModule !== false;
      const mask = (b0 ? 1 : 0) | (b1 ? 2 : 0) | (b2 ? 4 : 0) | (b3 ? 8 : 0);
      const relFiles = [
        'src/runtime/sidebar-machine-label.js',
        'src/runtime/sidebar-folder-drop.js',
        'src/runtime/composer-paste-collapse.js',
        ...(b0 ? ['src/runtime/pt-working-beam.js'] : []),
        ...(b1 ? ['src/runtime/pt-sidebar-beam.js'] : []),
        ...(b2 ? ['src/runtime/pt-progress-orb.js'] : []),
        ...(b3 ? ['src/runtime/pt-status-popovers.js', 'src/runtime/pt-status-bar.js'] : []),
        'vendor/native-skin/native-skin-styles.js',
        'vendor/native-skin/native-skin-client.js',
      ];
      return { relFiles, cacheSuffix: `m${mask}` };
    },
    configKeys: Object.freeze(['nativeSkin', 'palette', 'themeOverride', 'lightPreset', 'accentTone', 'cornerStyle', 'sidebarMachineLabel', 'sidebarFolderDrop', 'composerPasteCollapse', 'ptComposerBeam', 'ptComposerBeamPalette', 'ptComposerBeamSpeed', 'ptComposerBeamThickness', 'ptSidebarBeam', 'ptSidebarBeamStyle', 'ptSidebarBeamPalette', 'ptSidebarBeamSpeed', 'ptSidebarHideSpinner', 'ptProgressOrb', 'telemetryModule', 'telemetryBarStyle', 'ptBarContextRing', 'ptBarSpeedStats', 'ptBarQuotaRing', 'ptBarIndicatorTone', 'ptBarCompact', 'language']),
    cleanupSnippet: NATIVE_SKIN_CLEANUP_SNIPPET,
    pickCfg: (cfg) => ({
      nativeSkin: cfg.nativeSkin === 'off' || cfg.nativeSkin === false ? 'off' : 'on',
      palette: String(cfg.palette || 'obsidian'),
      themeOverride: String(cfg.themeOverride || 'auto'),
      lightPreset: String(cfg.lightPreset || 'crystal'),
      accentTone: String(cfg.accentTone || 'follow'),
      cornerStyle: String(cfg.cornerStyle || 'balanced'),
      sidebarMachineLabel: cfg.sidebarMachineLabel === 'icon' || cfg.sidebarMachineLabel === 'hide' ? cfg.sidebarMachineLabel : 'full',
      sidebarFolderDrop: cfg.sidebarFolderDrop === 'off' || cfg.sidebarFolderDrop === false ? 'off' : 'on',
      composerPasteCollapse: /^(300|500|1000|2000|5000)$/.test(cfg.composerPasteCollapse) ? cfg.composerPasteCollapse : 'off',
      ptComposerBeam: cfg.ptComposerBeam === 'on' || cfg.ptComposerBeam === true ? 'on' : 'off',
      ptComposerBeamPalette: String(cfg.ptComposerBeamPalette || 'gemini'),
      ptComposerBeamSpeed: String(cfg.ptComposerBeamSpeed || '100'),
      ptComposerBeamThickness: String(cfg.ptComposerBeamThickness || '100'),
      ptSidebarBeam: cfg.ptSidebarBeam === 'on' || cfg.ptSidebarBeam === true ? 'on' : 'off',
      ptSidebarBeamStyle: String(cfg.ptSidebarBeamStyle || 'sweep'),
      ptSidebarBeamPalette: String(cfg.ptSidebarBeamPalette || 'sync'),
      ptSidebarBeamSpeed: String(cfg.ptSidebarBeamSpeed || '100'),
      ptSidebarHideSpinner: cfg.ptSidebarHideSpinner === 'on' || cfg.ptSidebarHideSpinner === true ? 'on' : 'off',
      ptProgressOrb: cfg.ptProgressOrb === 'on' || cfg.ptProgressOrb === true ? 'on' : 'off',
      telemetryModule: cfg.telemetryModule === 'off' || cfg.telemetryModule === false ? 'off' : String(cfg.telemetryModule || 'auto'),
      telemetryBarStyle: cfg.telemetryBarStyle === 'powertools' ? 'powertools' : 'prism',
      ptBarContextRing: cfg.ptBarContextRing === 'off' || cfg.ptBarContextRing === false ? 'off' : 'on',
      ptBarSpeedStats: cfg.ptBarSpeedStats === 'off' || cfg.ptBarSpeedStats === false ? 'off' : 'on',
      ptBarQuotaRing: cfg.ptBarQuotaRing === 'off' || cfg.ptBarQuotaRing === false ? 'off' : 'on',
      ptBarIndicatorTone: cfg.ptBarIndicatorTone === 'muted' ? 'muted' : 'semantic',
      ptBarCompact: cfg.ptBarCompact === 'on' || cfg.ptBarCompact === true ? 'on' : 'off',
      language: cfg.language || cfg.lang || 'auto',
    }),
  }),
});

const wrapCache = new Map();

function shouldEnableKey(cfg, key) {
  if (!cfg || typeof cfg !== 'object') return true;
  if (key === 'nativeSkin' && (cfg.sidebarMachineLabel === 'icon' || cfg.sidebarMachineLabel === 'hide' || (cfg.sidebarFolderDrop !== 'off' && cfg.sidebarFolderDrop !== false) || /^(300|500|1000|2000|5000)$/.test(cfg.composerPasteCollapse) || cfg.ptComposerBeam === 'on' || cfg.ptComposerBeam === true || cfg.ptSidebarBeam === 'on' || cfg.ptSidebarBeam === true || cfg.ptProgressOrb === 'on' || cfg.ptProgressOrb === true || (cfg.telemetryBarStyle === 'powertools' && cfg.telemetryModule !== 'off' && cfg.telemetryModule !== false))) return true;
  return cfg[key] !== 'off' && cfg[key] !== false;
}

function getMinifiedWrapper(def) {
  const hit = wrapCache.get(def.id);
  if (hit) return hit;
  const tpl = `(() => {
  try {
${CHANNEL_MAIN_FRAME_HOST_GUARD}
    const isChannelOn = (c) => { const _t = (v) => v === 'on' || v === true; return !c || (c[${JSON.stringify(def.enableKey)}] !== 'off' && c[${JSON.stringify(def.enableKey)}] !== false) || (${JSON.stringify(def.id)} === 'nativeSkin' && (c.sidebarMachineLabel === 'icon' || c.sidebarMachineLabel === 'hide' || (c.sidebarFolderDrop !== 'off' && c.sidebarFolderDrop !== false) || /^(300|500|1000|2000|5000)$/.test(c.composerPasteCollapse) || _t(c.ptComposerBeam) || _t(c.ptSidebarBeam) || _t(c.ptProgressOrb) || (c.telemetryBarStyle === 'powertools' && c.telemetryModule !== 'off' && c.telemetryModule !== false))); };
    const cleanupChannel = () => {${def.cleanupSnippet}};
    const getLiveCfg = () => {
      try {
        const api = (typeof window !== 'undefined' && (window.__agPrism || window.__agClaudeStyle)) || globalThis.__agPrism || globalThis.__agClaudeStyle;
        const st = api?.getState?.();
        return st && st.cfg && typeof st.cfg === 'object' ? st.cfg : null;
      } catch { return null; }
    };
    const bootCfg = __BC__;
    const targetHash = __TH__;
    const GKEY = ${JSON.stringify(def.globalKey)};
    const FKEY = ${JSON.stringify(def.factoryKey)};
    const PKEY = ${JSON.stringify(def.pendingKey)};
    const mountOrReuse = () => {
      if (needDomMarkerOnReady && !hasDomMarker() && (isPlainHttpLocalhost || !/\\bantigravity\\b/i.test(String(document.title || '')))) {
        return { ok: false, status: 'skipped-non-host' };
      }
      const liveCfg = getLiveCfg();
      const effectiveCfg = liveCfg ? Object.assign({}, bootCfg, liveCfg) : bootCfg;
      if (liveCfg && !isChannelOn(effectiveCfg)) {
        cleanupChannel();
        return { ok: true, status: 'off', skippedByLiveCfg: true };
      }
      const resolvedLang = effectiveCfg.language || effectiveCfg.lang || 'auto';
      const syncOpts = Object.assign({}, effectiveCfg, { enabled: true, lang: resolvedLang, language: resolvedLang });
      const existing = (typeof window !== 'undefined' && window[GKEY]) || globalThis[GKEY];
      if (existing && !existing.getDebugState?.()?.destroyed && existing.getStatus?.()?.status !== 'destroyed' && existing.__prismCodeHash === targetHash) {
        try { existing.sync?.(syncOpts); } catch { return { ok: false, status: 'reuse-sync-failed', codeHash: targetHash }; }
        return { ok: true, reused: true, codeHash: targetHash };
      }
      cleanupChannel();
      __RAW_BODY__;
      let mounted = (typeof window !== 'undefined' && window[GKEY]) || globalThis[GKEY];
      const factory = (typeof window !== 'undefined' && window[FKEY]) || globalThis[FKEY];
      if (!mounted && typeof factory === 'function') {
        const rootWin = typeof window !== 'undefined' ? window : globalThis;
        mounted = factory(Object.assign({}, syncOpts, { window: rootWin, document, root: rootWin, doc: document, win: rootWin, config: syncOpts, syncOpts }));
      }
      if (!mounted || typeof mounted !== 'object') {
        cleanupChannel();
        return { ok: false, status: 'mount-failed', codeHash: targetHash };
      }
      mounted.__prismCodeHash = targetHash;
      try { if (typeof window !== 'undefined') window[GKEY] = mounted; } catch {}
      try { globalThis[GKEY] = mounted; } catch {}
      mounted.sync?.(syncOpts);
      return { ok: true, status: 'mounted', codeHash: targetHash };
    };
    if ((needDomMarkerOnReady || !document.documentElement) && typeof document.addEventListener === 'function') {
      let cancelled = false;
      const cancelPending = () => {
        cancelled = true;
        try { document.removeEventListener?.('DOMContentLoaded', onReady); } catch {}
        try { if (typeof window !== 'undefined' && window[PKEY] === cancelPending) delete window[PKEY]; } catch {}
        try { if (globalThis[PKEY] === cancelPending) delete globalThis[PKEY]; } catch {}
      };
      const onReady = () => { if (cancelled) return; cancelPending(); try { mountOrReuse(); } catch {} };
      try { ((typeof window !== 'undefined' && window[PKEY]) || globalThis[PKEY])?.(); } catch {}
      try { if (typeof window !== 'undefined') window[PKEY] = cancelPending; } catch {}
      try { globalThis[PKEY] = cancelPending; } catch {}
      document.addEventListener('DOMContentLoaded', onReady, { once: true });
      return { ok: true, status: 'deferred', codeHash: targetHash };
    }
    return mountOrReuse();
  } catch (err) {
    return __ERR_BND__(err);
  }
})()`;
  const min = minifySingleSource(tpl, { allowMemberProps: false })
    .replace(/__ERR_BND__\(([^)]+)\)/, (_, v) => `{ ok: false, status: 'error', channel: '${def.id}', error: String(${v} && ${v}.message || ${v}).slice(0, 300), stack: String(${v} && ${v}.stack || '').slice(0, 600) }`);
  wrapCache.set(def.id, min);
  return min;
}

function createCh28Ch29Builders({ rootDir = DEFAULT_ROOT_DIR, readConfig = null, bundleCache = null } = {}) {
  const resolveCfg = (rawConfig) => {
    if (rawConfig && typeof rawConfig === 'object') return reconcileConfigAliases(rawConfig);
    if (typeof readConfig === 'function') return reconcileConfigAliases(readConfig());
    return reconcileConfigAliases(DEFAULT_CONFIG);
  };

  const makeForDef = (def) => ({
    shouldEnable(config = null) {
      return shouldEnableKey(resolveCfg(config), def.enableKey);
    },
    build(config = null, opts = null) {
      const { resolvedCfg, resolvedOpts } = unwrapConfigAndOpts(config, opts, def.configKeys);
      const cfg = resolveCfg(resolvedCfg);
      if (!shouldEnableKey(cfg, def.enableKey)) return '';
      const { relFiles, cacheSuffix } = typeof def.selectFiles === 'function' ? def.selectFiles(cfg) : { relFiles: def.files, cacheSuffix: '' };
      const channelName = cacheSuffix ? `${def.id}_${cacheSuffix}` : def.id;
      const { minRuntime, codeHash } = readCompiledChannelAssets({
        standalone: STANDALONE_MEM_CACHE, limit: MAX_STANDALONE_CACHE_ENTRIES,
        channelName, relFiles, baseRootDir: rootDir, bundleCache, opts: resolvedOpts,
        compile: sources => getMinifiedWrapper(def).replace('__RAW_BODY__', () => (def.packBody ? compilePackedChannelBody(sources) : minifyFiles(sources))),
      });
      if (!minRuntime || !codeHash) return '';
      const bootCfgJson = serializeJsonForEval(def.pickCfg(cfg));
      const hashJson = serializeJsonForEval(codeHash);
      return tagChannelExpressionHash(
        minRuntime.replace('__BC__', () => bootCfgJson).replace('__TH__', () => hashJson),
        codeHash
      );
    },
    clearMemCache() {
      for (const k of STANDALONE_MEM_CACHE.keys()) {
        if (k.startsWith(`${def.id}:`) || k.startsWith(`${def.id}_`)) STANDALONE_MEM_CACHE.delete(k);
      }
      try { bundleCache?.setChannelMemCache?.(def.id, null); } catch {}
    },
  });

  const ss = makeForDef(CHANNEL_DEFS.sideStage);
  const ns = makeForDef(CHANNEL_DEFS.nativeSkin);

  return {
    shouldEnableSideStage: ss.shouldEnable,
    buildSideStageChannel: ss.build,
    clearSideStageMemCache: ss.clearMemCache,
    SIDE_STAGE_REMOVE_EXPRESSION,
    shouldEnableNativeSkin: ns.shouldEnable,
    buildNativeSkinChannel: ns.build,
    clearNativeSkinMemCache: ns.clearMemCache,
    NATIVE_SKIN_REMOVE_EXPRESSION,
  };
}

const standalone = createCh28Ch29Builders();

module.exports = {
  createCh28Ch29Builders,
  shouldEnableSideStage: standalone.shouldEnableSideStage,
  buildSideStageChannel: standalone.buildSideStageChannel,
  clearSideStageMemCache: standalone.clearSideStageMemCache,
  SIDE_STAGE_REMOVE_EXPRESSION,
  shouldEnableNativeSkin: standalone.shouldEnableNativeSkin,
  buildNativeSkinChannel: standalone.buildNativeSkinChannel,
  clearNativeSkinMemCache: standalone.clearNativeSkinMemCache,
  NATIVE_SKIN_REMOVE_EXPRESSION,
};
