'use strict';

const { defineSpec, resolveChannelLocaleSig } = require('./channel-spec.cjs');
const { stdProbe } = require('./channel-specs-assets.cjs');

const CH28_CH29_SPECS = Object.freeze([
  defineSpec({
    id: 'sideStage', channelNumber: 28, order: 280, tier: 'runtime', topLevelPack: true,
    label: 'Side Stage Fullscreen', configKeys: ['sideStage', 'sideStageMiniPod', 'language', 'motionLevel', 'performanceMode'],
    files: ['src/runtime/host-ls-bridge.js', 'src/runtime/annotation-basket.js', 'vendor/side-stage/side-stage-i18n.js', 'vendor/side-stage/side-stage-styles.js', 'vendor/side-stage/side-stage-capture.js', 'vendor/side-stage/side-stage-client.js'],
    mountGlobal: '__agPrismSideStage', bindingConst: 'VISUAL_CAPTURE_BINDING', respectSkippedByLiveCfg: true, tracksSkippedNonHost: true, budgetBytes: 80 * 1024,
    probeLines: stdProbe('hasSideStage', 'sideStageCodeHash', '__agPrismSideStage', "!$g.getDebugState?.()?.destroyed && $g.getStatus?.()?.status !== 'destroyed'"),
    fieldOverrides: { skippedField: 'sideStageSkipped', bindingAddedField: 'sideStageBindingAdded', cdpShouldFn: 'shouldEnableSideStage', cdpBuildFn: 'buildSideStageChannel', cdpRemoveConst: 'SIDE_STAGE_REMOVE_EXPRESSION' },
    defaultShouldEnable: (c) => c?.sideStage !== 'off' && c?.sideStage !== false,
    cfgSig: (c) => (c?.sideStage === 'off' || c?.sideStage === false ? 'off' : `on:${c?.sideStageMiniPod === 'on' || c?.sideStageMiniPod === true ? 1 : 0}:${resolveChannelLocaleSig(c)}:${c?.motionLevel || 'ultra'}`),
  }),
  defineSpec({
    id: 'nativeSkin', channelNumber: 29, order: 290, tier: 'runtime', topLevelPack: true,
    label: 'Native Zone Theme Skin', configKeys: ['nativeSkin', 'palette', 'themeOverride', 'lightPreset', 'accentTone', 'cornerStyle', 'sidebarMachineLabel', 'sidebarFolderDrop', 'composerPasteCollapse', 'ptComposerBeam', 'ptComposerBeamPalette', 'ptComposerBeamSpeed', 'ptComposerBeamThickness', 'ptSidebarBeam', 'ptSidebarBeamStyle', 'ptSidebarBeamPalette', 'ptSidebarBeamSpeed', 'ptSidebarHideSpinner', 'ptProgressOrb'],
    files: ['src/runtime/sidebar-machine-label.js', 'src/runtime/sidebar-folder-drop.js', 'src/runtime/composer-paste-collapse.js', 'src/runtime/pt-working-beam.js', 'src/runtime/pt-sidebar-beam.js', 'src/runtime/pt-progress-orb.js', 'vendor/native-skin/native-skin-styles.js', 'vendor/native-skin/native-skin-client.js'],
    mountGlobal: '__agPrismNativeSkin', respectSkippedByLiveCfg: true, tracksSkippedNonHost: true, budgetBytes: 96 * 1024,
    probeLines: stdProbe('hasNativeSkin', 'nativeSkinCodeHash', '__agPrismNativeSkin', "!$g.getDebugState?.()?.destroyed && $g.getStatus?.()?.status !== 'destroyed'"),
    fieldOverrides: { skippedField: 'nativeSkinSkipped', cdpShouldFn: 'shouldEnableNativeSkin', cdpBuildFn: 'buildNativeSkinChannel', cdpRemoveConst: 'NATIVE_SKIN_REMOVE_EXPRESSION' },
    defaultShouldEnable: (c) => (c?.nativeSkin !== 'off' && c?.nativeSkin !== false) || /^(icon|hide)$/.test(c?.sidebarMachineLabel) || (c?.sidebarFolderDrop !== 'off' && c?.sidebarFolderDrop !== false) || /^(300|500|1000|2000|5000)$/.test(c?.composerPasteCollapse) || c?.ptComposerBeam === 'on' || c?.ptComposerBeam === true || c?.ptSidebarBeam === 'on' || c?.ptSidebarBeam === true || c?.ptProgressOrb === 'on' || c?.ptProgressOrb === true,
    cfgSig: (c) => {
      const m = /^(icon|hide)$/.test(c?.sidebarMachineLabel) ? c.sidebarMachineLabel : 'full', d = c?.sidebarFolderDrop === 'off' || c?.sidebarFolderDrop === false ? 'off' : 'on', p = /^(300|500|1000|2000|5000)$/.test(c?.composerPasteCollapse) ? c.composerPasteCollapse : 'off', n = c?.nativeSkin !== 'off' && c?.nativeSkin !== false;
      const pt = `${c?.ptComposerBeam === 'on' || c?.ptComposerBeam === true ? 1 : 0}:${c?.ptComposerBeamPalette || 'gemini'}:${c?.ptComposerBeamSpeed || '100'}:${c?.ptComposerBeamThickness || '100'}:${c?.ptSidebarBeam === 'on' || c?.ptSidebarBeam === true ? 1 : 0}:${c?.ptSidebarBeamStyle || 'sweep'}:${c?.ptSidebarBeamPalette || 'sync'}:${c?.ptSidebarBeamSpeed || '100'}:${c?.ptSidebarHideSpinner === 'on' || c?.ptSidebarHideSpinner === true ? 1 : 0}:${c?.ptProgressOrb === 'on' || c?.ptProgressOrb === true ? 1 : 0}`;
      const ptOn = c?.ptComposerBeam === 'on' || c?.ptComposerBeam === true || c?.ptSidebarBeam === 'on' || c?.ptSidebarBeam === true || c?.ptProgressOrb === 'on' || c?.ptProgressOrb === true;
      return !n && m === 'full' && d === 'off' && p === 'off' && !ptOn ? 'off' : `${n ? 'on' : 'off'}:${m}:${d}:${p}:${pt}:${c?.palette || 'obsidian'}:${c?.themeOverride || 'auto'}:${c?.lightPreset || 'crystal'}:${c?.accentTone || 'follow'}:${c?.cornerStyle || 'balanced'}`;
    },
  }),
]);

module.exports = { CH28_CH29_SPECS };
