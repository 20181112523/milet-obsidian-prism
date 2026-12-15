'use strict';

const { defineSpec, resolveChannelLocaleSig } = require('./channel-spec.cjs');

const THEME_PACK_SPECS = Object.freeze([
  defineSpec({
    id: 'themePack',
    channelNumber: 30,
    order: 300,
    tier: 'addon',
    topLevelPack: true,
    label: 'Theme Pack Engine (Borealis & Declarative Themes)',
    configKeys: ['themeId', 'borealisHomePreset', 'themeOverride', 'language', 'motionLevel', 'performanceMode'],
    files: [
      'vendor/borealis/borealis-styles-tokens.css',
      'vendor/borealis/borealis-styles-workspace.css',
      'vendor/borealis/borealis-styles-home.css',
      'vendor/borealis/borealis-asset-bridge.js',
      'vendor/borealis/engines/borealis-orb-v7.bundle.js',
      'vendor/borealis/engines/borealis-props-3d.bundle.js',
      'vendor/borealis/borealis-action-orb.js',
      'vendor/borealis/borealis-model-picker.js',
      'vendor/borealis/borealis-workspace-fx.js',
      'vendor/borealis/borealis-home-orb-shaders.js',
      'vendor/borealis/borealis-home-orb-sim.js',
      'vendor/borealis/borealis-home-orb-render.js',
      'vendor/borealis/borealis-home-props-gl.js',
      'vendor/borealis/borealis-home-stage.js',
      'vendor/borealis/borealis-client.js',
    ],
    mountGlobal: '__agPrismThemePack',
    bindingConst: 'THEME_ASSET_BINDING',
    respectSkippedByLiveCfg: true,
    tracksSkippedNonHost: true,
    budgetBytes: 1456 * 1024,
    probeLines: [
      'hasThemePack: Boolean(window.__agPrismThemePack && window.__agPrismThemePack.getStatus?.()?.status !== \'destroyed\')',
      "themePackCodeHash: String((window.__agPrismThemePack || globalThis.__agPrismThemePack)?.__prismCodeHash || '')",
    ],
    fieldOverrides: {
      skippedField: 'themePackSkipped',
      bindingAddedField: 'themePackBindingAdded',
      cdpShouldFn: 'shouldEnableThemePack',
      cdpBuildFn: 'buildThemePackChannel',
      cdpRemoveConst: 'THEME_PACK_REMOVE_EXPRESSION',
    },
    defaultShouldEnable: (cfg) => Boolean(cfg?.themeId && cfg.themeId !== 'classic'),
    cfgSig: (cfg) => {
      const id = typeof cfg?.themeId === 'string' ? cfg.themeId : '';
      if (!id || id === 'classic') return 'classic';
      return `${id}:${String(cfg?.borealisHomePreset || '')}:${String(cfg?.themeOverride || '')}:${resolveChannelLocaleSig(cfg)}:${String(cfg?.motionLevel || '')}:${String(cfg?.performanceMode || '')}`;
    },
  }),
]);

module.exports = { THEME_PACK_SPECS };
