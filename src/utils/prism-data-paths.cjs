// 统一 Obsidian Prism 用户数据与运行状态路径解析（L0 单一事实来源，零外部依赖）
// 默认收敛至 ~/.gemini/config/milet-obsidian-prism/，与宿主 ~/.gemini/config/ 及插件代码目录 plugins/obsidian-prism/ 分离。
'use strict';

const os = require('node:os');
const path = require('node:path');
const { resolveTrustedWindowsGeminiRootJunction } = require('./fs-safe.cjs');

const PRISM_DATA_SUBDIR = 'milet-obsidian-prism';

function trimNonEmpty(val) {
  return typeof val === 'string' && val.trim() ? val.trim() : '';
}

function resolveHomeDir(opts = {}) {
  return path.resolve(trimNonEmpty(opts?.homeDir) || os.homedir());
}

/**
 * 解析宿主 ~/.gemini/config 根目录（供宿主 config.json、borealis-config.json 及清理旧残留使用）。
 */
function resolveHostGeminiConfigDir(opts = {}) {
  const homeDir = resolveHomeDir(opts);
  const override = trimNonEmpty(opts?.hostConfigDir) || trimNonEmpty(process.env.AG_PRISM_GEMINI_CONFIG_DIR);
  const rawDir = override ? path.resolve(override) : path.join(homeDir, '.gemini', 'config');
  if (opts?.resolveJunction === false) return rawDir;
  return resolveTrustedWindowsGeminiRootJunction(rawDir, { homeDir }) || rawDir;
}

/**
 * 解析 Obsidian Prism 独立数据目录（默认 ~/.gemini/config/milet-obsidian-prism/）。
 * 支持 opts.dataDir > opts.configDir > env AG_PRISM_DATA_DIR > <hostGeminiConfigDir>/milet-obsidian-prism。
 */
function resolvePrismDataDir(opts = {}) {
  const homeDir = resolveHomeDir(opts);
  const explicit = trimNonEmpty(opts?.dataDir) || trimNonEmpty(opts?.configDir) || trimNonEmpty(process.env.AG_PRISM_DATA_DIR);
  if (explicit) {
    const abs = path.resolve(explicit);
    if (opts?.resolveJunction === false) return abs;
    return resolveTrustedPathUnderGeminiConfig(abs, { homeDir });
  }
  const hostDir = resolveHostGeminiConfigDir(opts);
  return path.join(hostDir, PRISM_DATA_SUBDIR);
}

/**
 * 若路径位于 Windows 可信 ~/.gemini/config junction 之下（含其子目录），将其前缀解析为真实路径。
 */
function resolveTrustedPathUnderGeminiConfig(targetPath, opts = {}) {
  const resolved = path.resolve(String(targetPath || ''));
  if (process.platform !== 'win32') return resolved;
  const homeDir = resolveHomeDir(opts);
  const geminiConfig = path.join(homeDir, '.gemini', 'config');
  const normTarget = resolved.toLowerCase();
  const normGeminiCfg = geminiConfig.toLowerCase();
  if (normTarget === normGeminiCfg) {
    return resolveTrustedWindowsGeminiRootJunction(geminiConfig, { homeDir }) || resolved;
  }
  const prefix = normGeminiCfg.endsWith(path.sep) ? normGeminiCfg : normGeminiCfg + path.sep;
  if (normTarget.startsWith(prefix)) {
    const realBase = resolveTrustedWindowsGeminiRootJunction(geminiConfig, { homeDir });
    if (realBase) {
      const rel = resolved.slice(geminiConfig.length).replace(/^[\\/]+/, '');
      return rel ? path.join(realBase, rel) : realBase;
    }
  }
  return resolved;
}

/**
 * 解析位于 Prism 独立数据目录下的指定文件名完整路径。
 */
function resolvePrismDataFile(filename, opts = {}) {
  const cleanName = trimNonEmpty(filename);
  if (!cleanName) throw new Error('filename must be a non-empty string');
  return path.join(resolvePrismDataDir(opts), cleanName);
}

module.exports = {
  PRISM_DATA_SUBDIR,
  resolveHostGeminiConfigDir,
  resolvePrismDataDir,
  resolvePrismDataFile,
  resolveTrustedPathUnderGeminiConfig,
};
