// Single-master Prism liveness signal & Borealis preset mirror for standalone coexistence
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { assertNotSymlinkSync, writeFileAtomicSync } from './fs-atomic.mjs';
import { PKG_VERSION } from './constants.mjs';

const VALID_BOREALIS_PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
const MASTER_SIGNAL_NAME = '.obsidian-prism-master.json';
const BOREALIS_CFG_NAME = 'borealis-config.json';

function resolveGeminiConfigDir(opts = {}) {
  if (typeof opts.geminiConfigDir === 'string' && opts.geminiConfigDir.trim()) {
    return path.resolve(opts.geminiConfigDir.trim());
  }
  const home = opts.homeDir || os.homedir();
  return path.join(path.resolve(home), '.gemini', 'config');
}

export function writePrismMasterSignal(opts = {}) {
  try {
    const dir = resolveGeminiConfigDir(opts);
    if (!fs.existsSync(dir)) return { ok: false, skipped: true };
    assertNotSymlinkSync(dir, 'gemini config dir');
    const target = path.join(dir, MASTER_SIGNAL_NAME);
    assertNotSymlinkSync(target, 'prism master signal');
    const payload = {
      master: 'obsidian-prism',
      active: opts.active !== false,
      pid: opts.pid ?? process.pid,
      version: opts.version || PKG_VERSION,
      themeId: typeof opts.themeId === 'string' ? opts.themeId : 'classic',
      updatedAt: new Date().toISOString(),
    };
    writeFileAtomicSync(target, `${JSON.stringify(payload, null, 2)}\n`, { mode: 0o600 });
    return { ok: true, path: target, payload };
  } catch {
    return { ok: false };
  }
}

export function clearPrismMasterSignal(opts = {}) {
  try {
    const dir = resolveGeminiConfigDir(opts);
    const target = path.join(dir, MASTER_SIGNAL_NAME);
    if (!fs.existsSync(target)) return { ok: true, removed: false };
    assertNotSymlinkSync(target, 'prism master signal');
    const st = fs.lstatSync(target);
    if (st.isSymbolicLink() || !st.isFile()) return { ok: false };
    fs.unlinkSync(target);
    return { ok: true, removed: true, path: target };
  } catch {
    return { ok: false };
  }
}

export function readSharedBorealisConfig(opts = {}) {
  try {
    const dir = resolveGeminiConfigDir(opts);
    const target = path.join(dir, BOREALIS_CFG_NAME);
    if (!fs.existsSync(target)) return null;
    assertNotSymlinkSync(target, 'borealis shared config');
    const st = fs.lstatSync(target);
    if (st.isSymbolicLink() || !st.isFile() || st.size > 65536) return null;
    const raw = JSON.parse(fs.readFileSync(target, 'utf8').replace(/^\uFEFF/, ''));
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const preset = typeof raw.homePreset === 'string' ? raw.homePreset.trim()
      : (typeof raw.borealisHomePreset === 'string' ? raw.borealisHomePreset.trim() : '');
    return {
      homePreset: VALID_BOREALIS_PRESETS.has(preset) ? preset : null,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : '',
      source: typeof raw.source === 'string' ? raw.source : '',
    };
  } catch {
    return null;
  }
}

export function writeSharedBorealisPreset(preset, opts = {}) {
  const clean = typeof preset === 'string' ? preset.trim() : '';
  if (!VALID_BOREALIS_PRESETS.has(clean)) return { ok: false, error: 'invalid_preset' };
  try {
    const dir = resolveGeminiConfigDir(opts);
    if (!fs.existsSync(dir)) return { ok: false, skipped: true };
    assertNotSymlinkSync(dir, 'gemini config dir');
    const target = path.join(dir, BOREALIS_CFG_NAME);
    assertNotSymlinkSync(target, 'borealis shared config');
    let prev = {};
    if (fs.existsSync(target)) {
      const st = fs.lstatSync(target);
      if (!st.isSymbolicLink() && st.isFile() && st.size <= 65536) {
        try {
          const parsed = JSON.parse(fs.readFileSync(target, 'utf8').replace(/^\uFEFF/, ''));
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) prev = parsed;
        } catch {}
      }
    }
    const next = {
      ...prev,
      homePreset: clean,
      borealisHomePreset: clean,
      source: 'obsidian-prism',
      updatedAt: new Date().toISOString(),
    };
    writeFileAtomicSync(target, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
    return { ok: true, path: target, homePreset: clean };
  } catch {
    return { ok: false };
  }
}
