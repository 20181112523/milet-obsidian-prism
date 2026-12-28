import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const prismDataPaths = require('../src/utils/prism-data-paths.cjs');
const removeMod = require('../remove.js');
const {
  resolveStorageGuardStatePath,
  resolveUsageCachePath,
} = await import('../src/daemon/constants.mjs');
const { resolveComposerDraftsStorePath } = await import('../src/daemon/composer-drafts-store.mjs');
const { resolveMascotBondFilePath } = await import('../src/daemon/mascot-bond-store.mjs');
const { resolveNetworkProxyPaths } = await import('../src/daemon/network-proxy-store.mjs');
const { resolveWePropsStorePath } = await import('../src/daemon/wallpaper-we-props-store.mjs');
const { resolveWallpaperConfigPath } = await import('../vendor/wallpaper/media-security.mjs');
const { writePrismMasterSignal, readActivePrismMasterSignal, clearPrismMasterSignal } = await import('../src/daemon/theme-interop.mjs');

test('prism-data-paths resolves all default config/state/cache files under ~/.gemini/config/milet-obsidian-prism', () => {
  const prevCfg = process.env.AG_PRISM_GEMINI_CONFIG_DIR;
  const prevData = process.env.AG_PRISM_DATA_DIR;
  const prevSg = process.env.PRISM_STORAGE_GUARD_STATE_PATH;
  const prevUc = process.env.PRISM_USAGE_CACHE_PATH;
  const prevWp = process.env.PRISM_WALLPAPER_CONFIG_PATH;
  try {
    delete process.env.AG_PRISM_GEMINI_CONFIG_DIR;
    delete process.env.AG_PRISM_DATA_DIR;
    delete process.env.PRISM_STORAGE_GUARD_STATE_PATH;
    delete process.env.PRISM_USAGE_CACHE_PATH;
    delete process.env.PRISM_WALLPAPER_CONFIG_PATH;

    const expectedDir = path.join(os.homedir(), '.gemini', 'config', 'milet-obsidian-prism');
    assert.equal(prismDataPaths.PRISM_DATA_SUBDIR, 'milet-obsidian-prism');
    assert.equal(prismDataPaths.resolvePrismDataDir(), expectedDir);
    assert.equal(resolveStorageGuardStatePath(), path.join(expectedDir, 'obsidian-prism-storage-guard-state.json'));
    assert.equal(resolveUsageCachePath(), path.join(expectedDir, 'obsidian-prism-usage-rollup-cache.json'));
    assert.equal(resolveComposerDraftsStorePath(), path.join(expectedDir, 'obsidian-prism-drafts.json'));
    assert.equal(resolveMascotBondFilePath(), path.join(expectedDir, 'obsidian-prism-mascot-bond.json'));
    assert.equal(resolveNetworkProxyPaths().proxyFile, path.join(expectedDir, 'obsidian-prism-proxy.json'));
    assert.equal(resolveWallpaperConfigPath(), path.join(expectedDir, 'obsidian-prism-wallpaper.json'));
    assert.equal(resolveWePropsStorePath(), path.join(expectedDir, 'obsidian-prism-we-props.json'));
  } finally {
    if (prevCfg !== undefined) process.env.AG_PRISM_GEMINI_CONFIG_DIR = prevCfg;
    if (prevData !== undefined) process.env.AG_PRISM_DATA_DIR = prevData;
    if (prevSg !== undefined) process.env.PRISM_STORAGE_GUARD_STATE_PATH = prevSg;
    if (prevUc !== undefined) process.env.PRISM_USAGE_CACHE_PATH = prevUc;
    if (prevWp !== undefined) process.env.PRISM_WALLPAPER_CONFIG_PATH = prevWp;
  }
});

test('theme-interop stores .obsidian-prism-master.json inside milet-obsidian-prism subdirectory', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-master-subdir-'));
  try {
    const hostCfg = path.join(tmp, '.gemini', 'config');
    fs.mkdirSync(hostCfg, { recursive: true });
    const w = writePrismMasterSignal({ geminiConfigDir: hostCfg, instanceId: 'inst-1', themeId: 'classic' });
    assert.equal(w.ok, true);
    assert.equal(w.path, path.join(hostCfg, 'milet-obsidian-prism', '.obsidian-prism-master.json'));
    assert.equal(fs.existsSync(path.join(hostCfg, '.obsidian-prism-master.json')), false);
    assert.equal(readActivePrismMasterSignal({ geminiConfigDir: hostCfg })?.instanceId, 'inst-1');
    const c = clearPrismMasterSignal({ geminiConfigDir: hostCfg, instanceId: 'inst-1' });
    assert.equal(c.ok, true);
    assert.equal(c.removed, true);
    assert.equal(fs.existsSync(w.path), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('remove.js purgeUserPluginData cleans both milet-obsidian-prism/ and legacy root while preserving host config and redline dirs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-purge-subdir-'));
  try {
    const hostCfg = path.join(tmp, '.gemini', 'config');
    const dataDir = path.join(hostCfg, 'milet-obsidian-prism');
    const redlineDir = path.join(tmp, '.gemini', 'antigravity', 'prism-knowledge-space');
    fs.mkdirSync(dataDir, { recursive: true });
    fs.mkdirSync(redlineDir, { recursive: true });

    const hostConfigJson = path.join(hostCfg, 'config.json');
    fs.writeFileSync(hostConfigJson, '{"plugins":{}}\n');
    const redlineFile = path.join(redlineDir, 'note.md');
    fs.writeFileSync(redlineFile, 'keep');

    fs.writeFileSync(path.join(dataDir, 'obsidian-prism-thought.json'), '{}');
    fs.writeFileSync(path.join(dataDir, '.obsidian-prism-master.json'), '{}');
    fs.writeFileSync(path.join(dataDir, 'obsidian-prism-sidebar.json.v1.bak'), '{}');
    fs.writeFileSync(path.join(hostCfg, 'obsidian-prism-wallpaper.json'), '{}');

    const purged = removeMod.purgeUserPluginData({ hostConfigDir: hostCfg });
    assert.equal(purged.includes(path.join(dataDir, 'obsidian-prism-thought.json')), true);
    assert.equal(purged.includes(path.join(dataDir, '.obsidian-prism-master.json')), true);
    assert.equal(purged.includes(path.join(dataDir, 'obsidian-prism-sidebar.json.v1.bak')), true);
    assert.equal(purged.includes(path.join(hostCfg, 'obsidian-prism-wallpaper.json')), true);
    assert.equal(fs.existsSync(dataDir), false, 'empty milet-obsidian-prism dir should be removed');
    assert.equal(fs.existsSync(hostConfigJson), true, 'host config.json must never be deleted');
    assert.equal(fs.existsSync(redlineFile), true, 'redline knowledge space must never be deleted');
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
