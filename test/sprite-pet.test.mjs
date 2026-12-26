import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import {
  normalizeSpritePetAssetPath,
  resolveSpritePetDir,
  readSpritePetManifest,
  ensureSpritePetAssetServer,
  stopSpritePetAssetServer,
} from '../src/daemon/sprite-pet-rpc.mjs';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(import.meta.dirname, '..');
const cdp = require(path.join(ROOT, 'cdp.js'));

test('Ch31 spritePet channel: registered, 0 B when off, within budget when gemini', () => {
  const ch = cdp.findChannel('spritePet');
  assert.ok(ch, 'spritePet channel must be registered in CHANNEL_REGISTRY');
  assert.equal(ch.channelNumber, 31);
  assert.equal(ch.shouldEnable({ ...cdp.DEFAULT_CONFIG, spritePet: 'off' }), false);
  assert.equal(ch.build({ ...cdp.DEFAULT_CONFIG, spritePet: 'off' }, { noDiskCache: true }), '');

  const onCfg = { ...cdp.DEFAULT_CONFIG, spritePet: 'gemini' };
  assert.equal(ch.shouldEnable(onCfg), true);
  const expr = ch.build(onCfg, { noDiskCache: true });
  const bytes = Buffer.byteLength(expr, 'utf8');
  assert.ok(bytes > 0 && bytes <= ch.budgetBytes, `spritePet payload ${bytes} B out of budget ${ch.budgetBytes} B`);
  assert.ok(ch.teardown.includes('__agPrismSpritePet'), 'teardown must clean up __agPrismSpritePet');
});

test('sprite-pet-rpc: flat webp path normalization rejects traversal and non-webp files', () => {
  assert.equal(normalizeSpritePetAssetPath('idle.webp'), 'idle.webp');
  assert.equal(normalizeSpritePetAssetPath('greet_morning.webp'), 'greet_morning.webp');
  assert.equal(normalizeSpritePetAssetPath('idle-2.webp'), 'idle-2.webp');
  assert.equal(normalizeSpritePetAssetPath('../secret.webp'), '');
  assert.equal(normalizeSpritePetAssetPath('sub/idle.webp'), '');
  assert.equal(normalizeSpritePetAssetPath('evil.js'), '');
  assert.equal(normalizeSpritePetAssetPath('C:/idle.webp'), '');
});

test('sprite-pet-rpc: resolves CrossPet Gemini directory and streams animated WebP over 127.0.0.1 HTTP', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-crosspet-gemini-'));
  try {
    const petDir = path.join(tmp, 'assets', 'pets', 'gemini');
    fs.mkdirSync(petDir, { recursive: true });
    fs.writeFileSync(
      path.join(petDir, 'character.json'),
      JSON.stringify({ name: 'Gemini', accent: '#7b5cd6', greeting: 'Hi Gemini', lines: { idle: ['hello'] } }),
    );
    fs.writeFileSync(path.join(petDir, 'idle.webp'), Buffer.from('RIFF_ANIM_WEBP'));
    fs.writeFileSync(path.join(petDir, 'pat.webp'), Buffer.from('RIFF_PAT_WEBP'));

    const found = resolveSpritePetDir({ rootDir: tmp });
    assert.ok(found && found.sourceKind === 'bundled');

    const manifestRes = readSpritePetManifest({ rootDir: tmp });
    assert.equal(manifestRes.ok, true);
    assert.equal(manifestRes.character.name, 'Gemini');
    assert.ok(manifestRes.states.includes('idle') && manifestRes.states.includes('pat'));

    const srv = await ensureSpritePetAssetServer(petDir);
    assert.ok(srv.assetBaseUrl.startsWith('http://127.0.0.1:'));

    const bad = await fetch(`${srv.assetBaseUrl}?path=idle.webp&token=wrong`);
    assert.equal(bad.status, 403);

    const ok = await fetch(`${srv.assetBaseUrl}?path=idle.webp&token=${encodeURIComponent(srv.token)}`);
    assert.equal(ok.status, 200);
    assert.equal(ok.headers.get('content-type'), 'image/webp');
    assert.equal(await ok.text(), 'RIFF_ANIM_WEBP');
  } finally {
    stopSpritePetAssetServer();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
