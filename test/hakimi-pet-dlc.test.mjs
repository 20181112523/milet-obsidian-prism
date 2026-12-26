import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { createRequire } from 'node:module';

import { BUILTIN_DLC_CATALOG, DLC_MANIFEST_URL, getDefaultDlcBaseDir, isTrustedDlcUrl, parseSafeZipBuffer, validateDlcPackManifest } from '../src/dlc/dlc-manager.mjs';
import { DLC_PARADIGM_REGISTRY, OFFICIAL_PACK_KINDS } from '../src/dlc/dlc-paradigm.mjs';
import { revertDlcConfig } from '../src/dlc/dlc-config.mjs';
import { DLC_PARENTS } from '../src/daemon/module-catalog-defs.mjs';
import { normalizeSpritePetAssetPath, readSpritePetManifest } from '../src/daemon/sprite-pet-rpc.mjs';

const require = createRequire(import.meta.url);
const schema = require('../src/config/schema.cjs');
const ch31 = require('../src/channels/builders-ch31.cjs');

test('pet-hakimi and pet-hakimi-hd are registered across schema, Ch31, and DLC metadata', () => {
  assert.ok(schema.CONFIG_SCHEMA.spritePet.values.includes('hakimi'));
  assert.ok(schema.CONFIG_SCHEMA.spritePet.values.includes('hakimi-hd'));
  assert.ok(schema.CONFIG_SCHEMA.spritePetScale.values.includes('xl'));
  assert.equal(ch31.shouldEnableSpritePet({ spritePet: 'hakimi', features: { mascot: true } }), true);
  assert.equal(ch31.shouldEnableSpritePet({ spritePet: 'hakimi-hd', features: { mascot: true } }), true);
  assert.equal(ch31.shouldEnableSpritePet({ spritePet: 'gemini', features: { mascot: true } }), true);
  assert.equal(ch31.shouldEnableSpritePet({ spritePet: 'off', features: { mascot: true } }), false);
  assert.equal(OFFICIAL_PACK_KINDS['pet-hakimi']?.kind, 'ui-addon');
  assert.equal(OFFICIAL_PACK_KINDS['pet-hakimi']?.parentModule, 'mascot');
  assert.equal(OFFICIAL_PACK_KINDS['pet-hakimi-hd']?.kind, 'ui-addon');
  assert.equal(OFFICIAL_PACK_KINDS['pet-hakimi-hd']?.parentModule, 'mascot');
  assert.equal(DLC_PARENTS['pet-hakimi'], 'mascot');
  assert.equal(DLC_PARENTS['pet-hakimi-hd'], 'mascot');
  assert.ok(DLC_PARADIGM_REGISTRY['ui-addon'].allowedExtensions.includes('.wav'));
  assert.ok(BUILTIN_DLC_CATALOG.some((p) => p.id === 'pet-hakimi'));
  assert.ok(BUILTIN_DLC_CATALOG.some((p) => p.id === 'pet-hakimi-hd'));
  assert.ok(DLC_MANIFEST_URL.includes('/milet-obsidian-prism/dlc/manifest.json'));
  assert.equal(path.basename(getDefaultDlcBaseDir()), 'milet-obsidian-prism');
  assert.equal(isTrustedDlcUrl('https://github.com/20181112523/milet-obsidian-prism/releases/download/v1.1.0/pet-hakimi-v1.0.0.zip'), true);
  assert.equal(isTrustedDlcUrl('https://20181112523.github.io/milet-obsidian-prism/dlc/pet-hakimi-hd-v1.0.0.zip'), true);
  assert.equal(isTrustedDlcUrl('https://20181112523.github.io/milet-obsidian-prism/dlc/manifest.json'), true);
});

test('revertDlcConfig falls back spritePet from hakimi and hakimi-hd to gemini on uninstall', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-hakimi-revert-'));
  try {
    const cfgPath = path.join(tmp, 'config.json');
    fs.writeFileSync(cfgPath, JSON.stringify({ spritePet: 'hakimi', mascot: 'off' }), 'utf8');
    const res = revertDlcConfig('pet-hakimi', 'ui-addon', { configPath: cfgPath });
    assert.equal(res.reverted, true);
    assert.equal(res.key, 'spritePet');
    assert.equal(res.value, 'gemini');
    const saved = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    assert.equal(saved.spritePet, 'gemini');

    fs.writeFileSync(cfgPath, JSON.stringify({ spritePet: 'hakimi-hd', mascot: 'off' }), 'utf8');
    const resHd = revertDlcConfig('pet-hakimi-hd', 'ui-addon', { configPath: cfgPath });
    assert.equal(resHd.reverted, true);
    assert.equal(resHd.key, 'spritePet');
    assert.equal(resHd.value, 'gemini');
    const savedHd = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
    assert.equal(savedHd.spritePet, 'gemini');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('normalizeSpritePetAssetPath accepts Hakimi sheets/sounds and rejects traversal', () => {
  assert.equal(normalizeSpritePetAssetPath('idle.webp'), 'idle.webp');
  assert.equal(normalizeSpritePetAssetPath('sheets/idle_0.webp'), 'sheets/idle_0.webp');
  assert.equal(normalizeSpritePetAssetPath('sheets/rest.png'), 'sheets/rest.png');
  assert.equal(normalizeSpritePetAssetPath('sounds/nya.wav'), 'sounds/nya.wav');
  assert.equal(normalizeSpritePetAssetPath('../secrets.webp'), '');
  assert.equal(normalizeSpritePetAssetPath('sheets/../idle_0.webp'), '');
  assert.equal(normalizeSpritePetAssetPath('sounds/evil.exe'), '');
});

test('readSpritePetManifest loads Hakimi DLC manifest from dlcDir', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-hakimi-manifest-'));
  try {
    const packDir = path.join(tmp, 'pet-hakimi', 'sheets');
    fs.mkdirSync(packDir, { recursive: true });
    fs.writeFileSync(path.join(packDir, 'rest.png'), Buffer.from('png'));
    fs.writeFileSync(
      path.join(packDir, 'manifest.json'),
      JSON.stringify({
        cols: 8,
        rows: 6,
        framesPerSheet: 48,
        frames: 96,
        frameW: 360,
        frameH: 240,
        restFile: 'rest.png',
        clips: { idle: { files: ['idle_0.webp', 'idle_1.webp'], duration: 7.917, fps: 12 } },
      }),
      'utf8',
    );
    const res = readSpritePetManifest({ petId: 'hakimi', dlcDir: tmp });
    assert.equal(res.ok, true);
    assert.equal(res.petId, 'hakimi');
    assert.equal(res.renderMode, 'sheet');
    assert.equal(res.sheetManifest.frameW, 360);
    assert.equal(res.sheetManifest.frameH, 240);
    assert.deepEqual(res.states, ['idle']);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('built dist/dlc/pet-hakimi-v1.0.0.zip and pet-hakimi-hd-v1.0.0.zip (if present) pass DLC zip & manifest integrity checks', () => {
  for (const [packId, zipName] of [['pet-hakimi', 'pet-hakimi-v1.0.0.zip'], ['pet-hakimi-hd', 'pet-hakimi-hd-v1.0.0.zip']]) {
    const zipPath = path.resolve('dist', 'dlc', zipName);
    if (!fs.existsSync(zipPath)) continue;
    const buf = fs.readFileSync(zipPath);
    const parsed = parseSafeZipBuffer(buf, { kind: 'ui-addon' });
    assert.equal(parsed.ok, true, `${packId} parseSafeZipBuffer failed: ${parsed.error}`);
    const manifestEntry = parsed.entries.find((e) => e.path === 'dlc.manifest.json');
    assert.ok(manifestEntry, `${packId} dlc.manifest.json missing`);
    const manifest = JSON.parse(manifestEntry.data.toString('utf8'));
    const check = validateDlcPackManifest(manifest, {
      expectedPackId: packId,
      expectedKind: 'ui-addon',
      currentPrismVersion: '1.1.1',
    });
    assert.equal(check.ok, true, `${packId} validateDlcPackManifest failed: ${check.error}`);
  }
});
