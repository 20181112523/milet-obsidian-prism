'use strict';

const { defineSpec, resolveChannelLocaleSig } = require('./channel-spec.cjs');

const THEME_PACK_SPECS = Object.freeze([
  defineSpec({
    id: 'themePack',
    channelNumber: 30,
    order: 300,
    tier: 'addon',
    topLevelPack: false,
    label: 'Theme Pack Engine (Borealis & Declarative Themes)',
    configKeys: ['themeId', 'borealisHomePreset', 'themeOverride', 'language', 'motionLevel', 'performanceMode'],
    files: [
      'vendor/borealis/borealis-styles-tokens.css',
      'vendor/borealis/borealis-styles-host-native.css',
      'vendor/borealis/borealis-styles-workspace.css',
      'vendor/borealis/borealis-styles-composer.css',
      'vendor/borealis/borealis-styles-sidebar.css',
      'vendor/borealis/borealis-styles-home.css',
      'vendor/borealis/borealis-styles-islands.css',
      'vendor/borealis/borealis-styles-prism-addons.css',
      'vendor/borealis/borealis-styles-motion.css',
      'vendor/borealis/borealis-styles-living.css',
      'vendor/borealis/borealis-asset-bridge.js',
      'vendor/borealis/engines/borealis-orb-v7.bundle.js',
      'vendor/borealis/engines/borealis-props-3d.bundle.js',
      'vendor/borealis/engines/borealis-kit-status.bundle.js',
      'vendor/borealis/engines/borealis-fluid-stage.bundle.js',
      'vendor/borealis/borealis-prism-compat.js',
      'vendor/borealis/borealis-bus-router.js',
      'vendor/borealis/borealis-ceramic-audio.js',
      'vendor/borealis/borealis-user-profile.js',
      'vendor/borealis/borealis-icon-kit.js',
      'vendor/borealis/borealis-icons-status.js',
      'vendor/borealis/borealis-action-orb.js',
      'vendor/borealis/borealis-model-fiber.js',
      'vendor/borealis/borealis-model-picker.js',
      'vendor/borealis/borealis-workspace-fx.js',
      'vendor/borealis/borealis-composer-attachments.js',
      'vendor/borealis/borealis-conversation-fx.js',
      'vendor/borealis/borealis-home-popovers.js',
      'vendor/borealis/borealis-home-theater.js',
      'vendor/borealis/borealis-home-living.js',
      'vendor/borealis/borealis-home-stage.js',
      'vendor/borealis/borealis-quick-settings.js',
      'vendor/borealis/borealis-swarm-glyphs.js',
      'vendor/borealis/borealis-session-masthead.js',
      'vendor/borealis/borealis-account-hero.js',
      'vendor/borealis/borealis-dock-themes-slot.js',
      'vendor/borealis/borealis-ambient-stage.js',
      'vendor/borealis/borealis-celebrate-fx.js',
      'vendor/borealis/borealis-client.js',
    ],
    mountGlobal: '__agPrismThemePack',
    bindingConst: 'THEME_ASSET_BINDING',
    respectSkippedByLiveCfg: true,
    tracksSkippedNonHost: true,
    budgetBytes: 1920 * 1024,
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
