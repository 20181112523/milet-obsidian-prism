'use strict';

const { defineSpec, resolveChannelLocaleSig } = require('./channel-spec.cjs');
const { stdProbe } = require('./channel-specs-assets.cjs');

const SPRITE_PET_SPECS = Object.freeze([
  defineSpec({
    id: 'spritePet',
    channelNumber: 31,
    order: 310,
    tier: 'addon',
    topLevelPack: true,
    label: 'Gemini Sprite Pet Companion',
    configKeys: ['spritePet', 'spritePetScale', 'spritePetAudio', 'spritePetDir', 'spritePetAi', 'spritePetAiProfile', 'spritePetAiModel', 'spritePetAiInterval', 'language', 'motionLevel', 'performanceMode'],
    files: [
      'vendor/sprite-pet/hakimi-sheet-engine.js',
      'vendor/sprite-pet/sprite-pet-client.js',
    ],
    mountGlobal: '__agPrismSpritePet',
    bindingConst: 'SPRITE_PET_BINDING',
    respectSkippedByLiveCfg: true,
    tracksSkippedNonHost: true,
    budgetBytes: 48 * 1024,
    probeLines: stdProbe('hasSpritePet', 'spritePetCodeHash', '__agPrismSpritePet', "!$g.getDebugState?.()?.destroyed && $g.getStatus?.()?.status !== 'destroyed'"),
    fieldOverrides: {
      skippedField: 'spritePetSkipped',
      bindingAddedField: 'spritePetBindingAdded',
      cdpShouldFn: 'shouldEnableSpritePet',
      cdpBuildFn: 'buildSpritePetChannel',
      cdpRemoveConst: 'SPRITE_PET_REMOVE_EXPRESSION',
    },
    defaultShouldEnable: (cfg) => cfg?.features?.mascot !== false && (cfg?.spritePet === 'gemini' || cfg?.spritePet === 'hakimi' || cfg?.spritePet === 'hakimi-hd'),
    cfgSig: (cfg) => {
      if (cfg?.features?.mascot === false) return 'off';
      const pet = typeof cfg?.spritePet === 'string' ? cfg.spritePet : 'off';
      if (pet !== 'gemini' && pet !== 'hakimi' && pet !== 'hakimi-hd') return 'off';
      return `${pet}:${String(cfg?.spritePetScale || 'md')}:${cfg?.spritePetAudio === 'on' || cfg?.spritePetAudio === true ? 'on' : 'off'}:${String(cfg?.spritePetDir || '')}:${cfg?.spritePetAi === 'on' || cfg?.spritePetAi === true ? 'on' : 'off'}:${String(cfg?.spritePetAiInterval || 'off')}:${String(cfg?.spritePetAiProfile || '')}:${String(cfg?.spritePetAiModel || '')}:${resolveChannelLocaleSig(cfg)}:${String(cfg?.motionLevel || 'standard')}:${String(cfg?.performanceMode || 'balanced')}`;
    },
  }),
]);

module.exports = { SPRITE_PET_SPECS };
