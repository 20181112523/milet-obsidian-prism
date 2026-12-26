// Ch31 (Gemini Sprite Pet Companion) on-demand channel compiler
// Triple-zero off-state: 0 compile / 0 inject / 0 resident memory when spritePet !== 'gemini'.
'use strict';

const path = require('node:path');
const { serializeJsonForEval } = require('../utils/fs-safe.cjs');
const { DEFAULT_CONFIG, reconcileConfigAliases } = require('../config/schema.cjs');
const { readCompiledChannelAssets, unwrapConfigAndOpts, buildBootConfigSlice } = require('./channel-assets.cjs');
const { minifySingleSource } = require('../compiler/js-string-pool.cjs');
const { CHANNEL_MAIN_FRAME_HOST_GUARD } = require('./host-guard.cjs');
const { tagChannelExpressionHash } = require('./channel-spec.cjs');

const DEFAULT_ROOT_DIR = path.resolve(__dirname, '..', '..');
const STANDALONE_MEM_CACHE = new Map();
const MAX_STANDALONE_CACHE_ENTRIES = 16;

const CH31_FILES = Object.freeze([
  'vendor/sprite-pet/hakimi-sheet-engine.js',
  'vendor/sprite-pet/sprite-pet-client.js',
]);

const CH31_CONFIG_KEYS = Object.freeze([
  'spritePet',
  'spritePetScale',
  'spritePetAudio',
  'spritePetDir',
  'spritePetAi',
  'spritePetAiProfile',
  'spritePetAiModel',
  'spritePetAiPrompt',
  'spritePetAiInterval',
  'language',
  'lang',
  'motionLevel',
  'performanceMode',
]);

const SPRITE_PET_CLEANUP_SNIPPET = `
      const host = typeof window !== 'undefined' ? window : globalThis;
      try { (host.__agPrismSpritePetPending || globalThis.__agPrismSpritePetPending)?.(); } catch {}
      try { (host.__agPrismSpritePet || globalThis.__agPrismSpritePet)?.destroy?.(); } catch {}
      try { document.getElementById?.('ag-prism-sprite-pet-root')?.remove?.(); } catch {}
      for (const suffix of ['', 'Factory', 'Resolve', 'Pending']) {
        const key = '__agPrismSpritePet' + suffix;
        try { delete host[key]; } catch {}
        try { delete globalThis[key]; } catch {}
      }
      try { delete host.__agPrismHakimiSheetEngine; } catch {}
      try { delete globalThis.__agPrismHakimiSheetEngine; } catch {}`;

const SPRITE_PET_REMOVE_EXPRESSION = `(() => {${SPRITE_PET_CLEANUP_SNIPPET}
  return { ok: true, status: 'off' };
})()`;

function shouldEnableSpritePet(cfg) {
  if (!cfg || typeof cfg !== 'object') return false;
  return cfg.features?.mascot !== false && (cfg.spritePet === 'gemini' || cfg.spritePet === 'hakimi' || cfg.spritePet === 'hakimi-hd');
}

let cachedWrapper = '';

function getMinifiedCh31Wrapper() {
  if (cachedWrapper) return cachedWrapper;
  const tpl = `(() => {
  try {
${CHANNEL_MAIN_FRAME_HOST_GUARD}
    const rootWin = typeof window !== 'undefined' ? window : globalThis;
    const isChannelOn = (c) => Boolean(c && c.features?.mascot !== false && (c.spritePet === 'gemini' || c.spritePet === 'hakimi' || c.spritePet === 'hakimi-hd'));
    const cleanupChannel = () => {${SPRITE_PET_CLEANUP_SNIPPET}};
    const getLiveCfg = () => {
      try {
        const api = rootWin.__agPrism || rootWin.__agClaudeStyle || globalThis.__agPrism || globalThis.__agClaudeStyle;
        const st = api?.getState?.();
        return st && st.cfg && typeof st.cfg === 'object' ? st.cfg : null;
      } catch {
        return null;
      }
    };
    const bootCfg = __BC__;
    const targetHash = __TH__;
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
      const existing = rootWin.__agPrismSpritePet || globalThis.__agPrismSpritePet;
      if (existing && !existing.getDebugState?.()?.destroyed && existing.getStatus?.()?.status !== 'destroyed' && existing.__prismCodeHash === targetHash) {
        try { existing.sync?.(syncOpts); } catch { return { ok: false, status: 'reuse-sync-failed', codeHash: targetHash }; }
        return { ok: true, reused: true, codeHash: targetHash };
      }
      cleanupChannel();
      __RAW_BODY__;
      let mounted = rootWin.__agPrismSpritePet || globalThis.__agPrismSpritePet;
      const factory = rootWin.__agPrismSpritePetFactory || globalThis.__agPrismSpritePetFactory;
      if (!mounted && typeof factory === 'function') {
        try {
          mounted = factory({ window: rootWin, document, config: syncOpts });
        } catch {
          mounted = null;
        }
      }
      if (!mounted || typeof mounted !== 'object') {
        cleanupChannel();
        return { ok: false, status: 'mount-failed', codeHash: targetHash };
      }
      mounted.__prismCodeHash = targetHash;
      try { rootWin.__agPrismSpritePet = mounted; } catch {}
      try { globalThis.__agPrismSpritePet = mounted; } catch {}
      try { mounted.sync?.(syncOpts); } catch {
        cleanupChannel();
        return { ok: false, status: 'sync-failed', codeHash: targetHash };
      }
      return { ok: true, status: 'mounted', codeHash: targetHash };
    };
    if ((needDomMarkerOnReady || !document.documentElement) && typeof document.addEventListener === 'function') {
      let cancelled = false;
      const cancelPending = () => {
        cancelled = true;
        try { document.removeEventListener?.('DOMContentLoaded', onReady); } catch {}
        try { if (rootWin.__agPrismSpritePetPending === cancelPending) delete rootWin.__agPrismSpritePetPending; } catch {}
        try { if (globalThis.__agPrismSpritePetPending === cancelPending) delete globalThis.__agPrismSpritePetPending; } catch {}
      };
      const onReady = () => {
        if (cancelled) return;
        cancelPending();
        try { mountOrReuse(); } catch {}
      };
      try { (rootWin.__agPrismSpritePetPending || globalThis.__agPrismSpritePetPending)?.(); } catch {}
      try { rootWin.__agPrismSpritePetPending = cancelPending; } catch {}
      try { globalThis.__agPrismSpritePetPending = cancelPending; } catch {}
      document.addEventListener('DOMContentLoaded', onReady, { once: true });
      return { ok: true, status: 'deferred', codeHash: targetHash };
    }
    return mountOrReuse();
  } catch (err) {
    return { ok: false, status: 'error', error: String(err?.message || err || 'unknown') };
  }
})()`;
  cachedWrapper = minifySingleSource(tpl, { allowMemberProps: false });
  return cachedWrapper;
}

function createCh31Builders({
  rootDir = DEFAULT_ROOT_DIR,
  readConfig = () => ({ ...DEFAULT_CONFIG }),
  bundleCache = null,
} = {}) {
  function buildSpritePetChannel(config = null, opts = null) {
    const { resolvedCfg, resolvedOpts } = unwrapConfigAndOpts(config, opts, CH31_CONFIG_KEYS);
    const rawConfig = resolvedCfg && typeof resolvedCfg === 'object' ? resolvedCfg : readConfig();
    if (!shouldEnableSpritePet(rawConfig)) return '';
    const compiled = readCompiledChannelAssets({
      channelName: 'spritePet',
      relFiles: CH31_FILES,
      baseRootDir: rootDir,
      bundleCache,
      opts: resolvedOpts || {},
      standalone: STANDALONE_MEM_CACHE,
      limit: MAX_STANDALONE_CACHE_ENTRIES,
    });
    if (!compiled || !compiled.minRuntime) return '';
    const effective = reconcileConfigAliases(rawConfig);
    const bootSlice = buildBootConfigSlice(effective, 'spritePet', {
      language: effective.language || effective.lang || 'auto',
      lang: effective.lang || effective.language || 'auto',
      motionLevel: effective.motionLevel || 'standard',
      performanceMode: effective.performanceMode || 'balanced',
    });
    const tpl = getMinifiedCh31Wrapper();
    const expr = tpl
      .replace('__BC__', () => serializeJsonForEval(bootSlice))
      .replace('__TH__', () => serializeJsonForEval(compiled.codeHash))
      .replace('__RAW_BODY__', () => compiled.minRuntime);
    return tagChannelExpressionHash(expr, compiled.codeHash);
  }

  return {
    shouldEnableSpritePet,
    buildSpritePetChannel,
    SPRITE_PET_REMOVE_EXPRESSION,
  };
}

const defaultCh31 = createCh31Builders();

module.exports = {
  CH31_FILES,
  CH31_CONFIG_KEYS,
  SPRITE_PET_REMOVE_EXPRESSION,
  shouldEnableSpritePet,
  buildSpritePetChannel: defaultCh31.buildSpritePetChannel,
  createCh31Builders,
};
