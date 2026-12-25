// Obsidian Prism — Dynamic MCP & Skill lifecycle sync for Direct-API External Subagent (L3 daemon)
// When externalSubagents is OFF: zero mcp_config.json entry, zero SKILL.md, zero host overhead.
// When externalSubagents is ON: registers prism_subagent MCP server + opt-in SKILL.md in pluginDir.
import fs from 'node:fs';
import path from 'node:path';
import { assertNoSymlink, atomicWriteFileExclusiveSync } from '../security/net-guard.mjs';

export const MCP_SERVER_KEY = 'prism_subagent';
export const SKILL_DIR_REL = path.join('skills', 'prism-subagent');
export const SKILL_FILE_REL = path.join(SKILL_DIR_REL, 'SKILL.md');
export const SUBAGENT_PREFS_FILENAME = 'obsidian-prism-subagent.json';
const VALID_PERMS = new Set(['read-only', 'workspace-write', 'workspace-exec']);
const VALID_EFFORTS = new Set(['', 'none', 'low', 'medium', 'high', 'xhigh']);

export function normalizeSubagentPrefs(raw = {}) {
  const c = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  const permission = VALID_PERMS.has(String(c.permission || '')) ? String(c.permission) : 'workspace-write';
  const allowOverride = Boolean(c.allowOverride === true || c.allowOverride === 'on');
  const rawEff = String(c.effort || '').trim().toLowerCase();
  const effort = VALID_EFFORTS.has(rawEff) ? rawEff : '';
  return { permission, allowOverride, effort };
}

export function readSubagentPrefs(configDir = '') {
  const dir = typeof configDir === 'string' && configDir.trim() ? path.resolve(configDir.trim()) : '';
  if (!dir) return normalizeSubagentPrefs({});
  return normalizeSubagentPrefs(readJsonSafe(path.join(dir, SUBAGENT_PREFS_FILENAME)) || {});
}

export function saveSubagentPrefs(configDir = '', patch = {}) {
  const dir = typeof configDir === 'string' && configDir.trim() ? path.resolve(configDir.trim()) : '';
  if (!dir) return { ok: false, code: 'invalid_config_dir' };
  const filePath = path.join(dir, SUBAGENT_PREFS_FILENAME);
  const next = normalizeSubagentPrefs({ ...readSubagentPrefs(dir), ...(patch && typeof patch === 'object' ? patch : {}) });
  try {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    atomicWriteFileExclusiveSync(filePath, `${JSON.stringify(next, null, 2)}\n`, 0o600);
    return { ok: true, ...next };
  } catch (err) {
    return { ok: false, code: 'config_write_failed', error: String(err?.message || err) };
  }
}

export function buildSubagentMcpEntry(configDir = '') {
  const env = { NODE_USE_ENV_PROXY: '0' };
  const cleanCfg = typeof configDir === 'string' ? configDir.trim() : '';
  if (cleanCfg) env.PRISM_CONFIG_DIR = cleanCfg;
  return {
    command: 'node',
    args: ['./src/daemon/subagent-mcp.mjs'],
    env,
  };
}

export function buildSubagentSkillMarkdown() {
  return [
    '---',
    'name: prism-subagent',
    'description: Delegate local-codebase coding, refactoring, debugging, or second-opinion review to the user-configured Direct-API LLM profile via Obsidian Prism MCP server (prism_subagent). Strictly opt-in when enabled in Dock > AI Settings.',
    '---',
    '',
    '# Obsidian Prism External Subagent (Direct-API)',
    '',
    'Use this skill only when the user asks to delegate a subtask or second opinion to an external Direct-API model configured in Obsidian Prism Dock > AI.',
    '',
    '## Available MCP Tools (`prism_subagent`)',
    '',
    '1. `subagent_list_workers` — Check whether external subagents are enabled (`enabled: true/false`), view the configured default profile/model, permission ceiling, override lock, and active/recent sessions.',
    '2. `subagent_ask` — Fast single-turn question or second-opinion call (`{ prompt, systemPrompt?, target?, reasoningEffort?, timeoutMs? }`). Omit `target` and `reasoningEffort` by default so Dock settings apply.',
    '3. `subagent_run` — Autonomous workspace subagent with local tools (`list_dir`, `glob_files`, `search_files`, `read_file`, and `edit_file`/`write_file`/`run_command` within the configured permission ceiling). Pass `{ prompt, cwd, role?, permission?, sessionId?, maxSteps?, waitMs?, async? }`. For continuing to wait on a running session, pass `{ sessionId, waitOnly: true }`.',
    '4. `subagent_wait` — Inspect or wait for one or more background sessions (`{ sessionIds, until?: "all"|"any", waitMs? }`).',
    '',
    '## Rules',
    '',
    '- If `subagent_list_workers` returns `enabled: false` or any tool returns `code: "disabled"`, stop calling subagent tools and proceed normally without retrying.',
    '- Omit `target` and `reasoningEffort` unless the user explicitly requests a different model and enabled model override in Dock > AI.',
    '- Request the minimum `permission` needed (`read-only`, `workspace-write`, or `workspace-exec`).',
    '',
  ].join('\n');
}

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    assertNoSymlink(filePath);
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function removeEmptyDirSafe(dirPath) {
  try {
    if (!fs.existsSync(dirPath)) return;
    const st = fs.lstatSync(dirPath);
    if (st.isSymbolicLink() || !st.isDirectory()) return;
    if (fs.readdirSync(dirPath).length === 0) fs.rmdirSync(dirPath);
  } catch {}
}

export function syncSubagentPluginFiles({ pluginDir, configDir = '', enabled = false } = {}) {
  const root = typeof pluginDir === 'string' && pluginDir.trim() ? path.resolve(pluginDir.trim()) : '';
  if (!root || !fs.existsSync(root)) return { ok: false, code: 'plugin_dir_missing', enabled: Boolean(enabled) };
  try {
    const st = fs.lstatSync(root);
    if (st.isSymbolicLink() || !st.isDirectory()) return { ok: false, code: 'plugin_dir_invalid', enabled: Boolean(enabled) };
  } catch {
    return { ok: false, code: 'plugin_dir_invalid', enabled: Boolean(enabled) };
  }

  const mcpPath = path.join(root, 'mcp_config.json');
  const skillDir = path.join(root, SKILL_DIR_REL);
  const skillPath = path.join(root, SKILL_FILE_REL);
  const skillsRoot = path.join(root, 'skills');

  try {
    if (enabled) {
      const existing = readJsonSafe(mcpPath) || {};
      const servers = existing.mcpServers && typeof existing.mcpServers === 'object' && !Array.isArray(existing.mcpServers)
        ? { ...existing.mcpServers }
        : {};
      servers[MCP_SERVER_KEY] = buildSubagentMcpEntry(configDir);
      const nextMcp = { ...existing, mcpServers: servers };
      atomicWriteFileExclusiveSync(mcpPath, `${JSON.stringify(nextMcp, null, 2)}\n`, 0o644);

      fs.mkdirSync(skillDir, { recursive: true, mode: 0o755 });
      if (fs.lstatSync(skillsRoot).isSymbolicLink() || fs.lstatSync(skillDir).isSymbolicLink()) {
        throw new Error('Refusing symlinked skills directory');
      }
      atomicWriteFileExclusiveSync(skillPath, buildSubagentSkillMarkdown(), 0o644);
      return { ok: true, enabled: true, mcpPath, skillPath };
    }

    // Disabled: cleanly remove prism_subagent entry and SKILL.md so disabled state has 0 footprint
    const existing = readJsonSafe(mcpPath);
    if (existing && existing.mcpServers && typeof existing.mcpServers === 'object' && Object.hasOwn(existing.mcpServers, MCP_SERVER_KEY)) {
      const servers = { ...existing.mcpServers };
      delete servers[MCP_SERVER_KEY];
      const otherTopKeys = Object.keys(existing).filter((k) => k !== 'mcpServers');
      if (Object.keys(servers).length === 0 && otherTopKeys.length === 0) {
        try { fs.unlinkSync(mcpPath); } catch {}
      } else {
        atomicWriteFileExclusiveSync(mcpPath, `${JSON.stringify({ ...existing, mcpServers: servers }, null, 2)}\n`, 0o644);
      }
    }
    try {
      if (fs.existsSync(skillPath)) {
        assertNoSymlink(skillPath);
        fs.unlinkSync(skillPath);
      }
    } catch {}
    removeEmptyDirSafe(skillDir);
    removeEmptyDirSafe(skillsRoot);
    return { ok: true, enabled: false, mcpPath, skillPath };
  } catch (err) {
    return { ok: false, code: 'subagent_sync_failed', error: String(err?.message || err), enabled: Boolean(enabled) };
  }
}
