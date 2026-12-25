// Obsidian Prism — Direct-API External Subagent Workspace Tools (L3 daemon, 0 external deps)
// Provides permission-gated local workspace tools with realpath containment and scrubbed exec env.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

export const PERMISSION_LEVELS = Object.freeze(['read-only', 'workspace-write', 'workspace-exec']);
const PERM_RANK = Object.freeze({ 'read-only': 0, 'workspace-write': 1, 'workspace-exec': 2 });
const MAX_READ_BYTES = 128 * 1024;
const MAX_OUTPUT_CHARS = 32 * 1024;
const MAX_SEARCH_MATCHES = 120;
const MAX_GLOB_RESULTS = 200;
const MAX_DIR_ENTRIES = 200;
const DEFAULT_EXEC_TIMEOUT_MS = 30_000;
const MAX_EXEC_TIMEOUT_MS = 60_000;
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', '.next', '.nuxt', 'target', 'build', '.venv', '__pycache__']);
const SECRET_ENV_RE = /(?:API_KEY|SECRET|TOKEN|PASSWORD|PASSWD|PRIVATE_KEY|CREDENTIAL|AUTH|COOKIE)/i;
const DESTRUCTIVE_CMD_RE = /(?:^|\s|;|&|\|)(?:rm\s+-[a-z]*r[a-z]*f\s+(?:\/|~|\*|\.\.)|mkfs\b|format\s+[a-z]:|diskpart\b|shutdown\b|reboot\b|dd\s+if=)/i;

export function normalizePermission(raw, fallback = 'workspace-write') {
  const s = String(raw || '').trim().toLowerCase();
  return Object.hasOwn(PERM_RANK, s) ? s : fallback;
}

export function resolveEffectivePermission(requested, ceiling = 'workspace-write') {
  const cap = normalizePermission(ceiling, 'workspace-write');
  if (!requested) return cap;
  const req = normalizePermission(requested, cap);
  return PERM_RANK[req] <= PERM_RANK[cap] ? req : cap;
}

function isInsideRoot(realRoot, targetPath) {
  const rel = path.relative(realRoot, targetPath);
  if (!rel) return true;
  return !rel.startsWith('..') && !path.isAbsolute(rel);
}

export function resolveSafeWorkspacePath(workspaceRoot, rawTarget = '.') {
  const rootAbs = path.resolve(String(workspaceRoot || ''));
  if (!rootAbs || !fs.existsSync(rootAbs)) throw new Error('Workspace directory does not exist');
  const realRoot = fs.realpathSync(rootAbs);
  const relOrAbs = String(rawTarget ?? '.').trim() || '.';
  if (relOrAbs.includes('\0')) throw new Error('Path contains null byte');
  const candidate = path.isAbsolute(relOrAbs) ? path.resolve(relOrAbs) : path.resolve(realRoot, relOrAbs);

  // Resolve realpath for existing path or nearest existing ancestor to block symlink escapes
  let probe = candidate;
  const tail = [];
  while (!fs.existsSync(probe)) {
    const parent = path.dirname(probe);
    if (parent === probe) break;
    tail.unshift(path.basename(probe));
    probe = parent;
  }
  const realBase = fs.existsSync(probe) ? fs.realpathSync(probe) : probe;
  const finalPath = tail.length ? path.join(realBase, ...tail) : realBase;
  if (!isInsideRoot(realRoot, finalPath)) {
    throw new Error(`Path escapes workspace root: ${relOrAbs}`);
  }
  const relPath = path.relative(realRoot, finalPath).replace(/\\/g, '/') || '.';
  return { realRoot, absPath: finalPath, relPath };
}

function isBlockedWriteRel(relPath) {
  const norm = String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
  return norm === '.git' || norm.startsWith('.git/');
}

function isBinaryBuffer(buf) {
  const len = Math.min(buf.length, 4096);
  for (let i = 0; i < len; i++) {
    if (buf[i] === 0) return true;
  }
  return false;
}

function globToRegExp(pattern) {
  const norm = String(pattern || '*').replace(/\\/g, '/').replace(/^\.\//, '');
  let out = '^';
  for (let i = 0; i < norm.length; i++) {
    const ch = norm[i];
    if (ch === '*') {
      if (norm[i + 1] === '*') {
        if (norm[i + 2] === '/') { out += '(?:.*/)?'; i += 2; }
        else { out += '.*'; i += 1; }
      } else {
        out += '[^/]*';
      }
    } else if (ch === '?') {
      out += '[^/]';
    } else if (/[.+^${}()|[\]\\]/.test(ch)) {
      out += `\\${ch}`;
    } else {
      out += ch;
    }
  }
  return new RegExp(`${out}$`, process.platform === 'win32' ? 'i' : '');
}

function walkWorkspaceFiles(realRoot, startAbs, maxDepth = 12) {
  const results = [];
  const stack = [{ dir: startAbs, depth: 0 }];
  while (stack.length > 0 && results.length < 4000) {
    const { dir, depth } = stack.pop();
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
    for (const ent of entries) {
      if (ent.isSymbolicLink()) continue;
      if (ent.isDirectory()) {
        if (SKIP_DIRS.has(ent.name) || depth >= maxDepth) continue;
        stack.push({ dir: path.join(dir, ent.name), depth: depth + 1 });
      } else if (ent.isFile()) {
        const abs = path.join(dir, ent.name);
        results.push({ abs, rel: path.relative(realRoot, abs).replace(/\\/g, '/') });
      }
    }
  }
  return results;
}

function buildScrubbedEnv(baseEnv = process.env) {
  const env = {};
  for (const [k, v] of Object.entries(baseEnv || {})) {
    if (typeof v !== 'string') continue;
    if (SECRET_ENV_RE.test(k)) continue;
    env[k] = v;
  }
  return env;
}

function computeLineDiffStats(beforeText = '', afterText = '') {
  const a = String(beforeText).split(/\r?\n/);
  const b = String(afterText).split(/\r?\n/);
  let prefix = 0;
  while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) prefix++;
  let suffix = 0;
  while (
    suffix < a.length - prefix &&
    suffix < b.length - prefix &&
    a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
  ) suffix++;
  return {
    removedLines: Math.max(0, a.length - prefix - suffix),
    addedLines: Math.max(0, b.length - prefix - suffix),
  };
}

function runSandboxedCommand({ workspaceRoot, command, cwd = '.', timeoutMs = DEFAULT_EXEC_TIMEOUT_MS, signal }) {
  const cmdText = String(command || '').trim();
  if (!cmdText) return Promise.resolve({ ok: false, error: 'command is required' });
  if (DESTRUCTIVE_CMD_RE.test(cmdText)) {
    return Promise.resolve({ ok: false, error: 'Blocked potentially destructive command' });
  }
  const { absPath: safeCwd } = resolveSafeWorkspacePath(workspaceRoot, cwd);
  const clampedMs = Math.max(1000, Math.min(MAX_EXEC_TIMEOUT_MS, Number(timeoutMs) || DEFAULT_EXEC_TIMEOUT_MS));
  const shellExe = process.platform === 'win32' ? (process.env.ComSpec || 'cmd.exe') : '/bin/sh';
  const shellArgs = process.platform === 'win32' ? ['/d', '/s', '/c', cmdText] : ['-c', cmdText];

  return new Promise((resolvePromise) => {
    let stdout = '';
    let stderr = '';
    let settled = false;
    const child = spawn(shellExe, shellArgs, {
      cwd: safeCwd,
      env: buildScrubbedEnv(),
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    const finish = (res) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener?.('abort', onAbort);
      resolvePromise(res);
    };
    const killTree = () => { try { child.kill('SIGKILL'); } catch {} };
    const onAbort = () => { killTree(); finish({ ok: false, error: 'Command aborted', exitCode: -1, stdout, stderr }); };
    const timer = setTimeout(() => { killTree(); finish({ ok: false, error: `Command timed out after ${clampedMs}ms`, exitCode: -1, stdout, stderr }); }, clampedMs);
    timer.unref?.();
    if (signal?.aborted) return onAbort();
    signal?.addEventListener?.('abort', onAbort, { once: true });

    child.stdout?.on('data', (d) => { if (stdout.length < MAX_OUTPUT_CHARS) stdout += d.toString('utf8').slice(0, MAX_OUTPUT_CHARS - stdout.length); });
    child.stderr?.on('data', (d) => { if (stderr.length < MAX_OUTPUT_CHARS) stderr += d.toString('utf8').slice(0, MAX_OUTPUT_CHARS - stderr.length); });
    child.on('error', (err) => finish({ ok: false, error: String(err?.message || err), exitCode: -1, stdout, stderr }));
    child.on('close', (code) => finish({ ok: code === 0, exitCode: code ?? -1, stdout, stderr }));
  });
}

export function getWorkspaceToolDefinitions(permission = 'read-only') {
  const rank = PERM_RANK[normalizePermission(permission, 'read-only')];
  const tools = [
    {
      name: 'list_dir',
      description: 'List files and subdirectories in a workspace directory.',
      parameters: { type: 'object', properties: { path: { type: 'string', description: 'Relative path (default ".")' } } },
    },
    {
      name: 'glob_files',
      description: 'Find workspace files matching a glob pattern (e.g. "src/**/*.mjs").',
      parameters: { type: 'object', properties: { pattern: { type: 'string' }, path: { type: 'string' } }, required: ['pattern'] },
    },
    {
      name: 'search_files',
      description: 'Search text or regex across workspace files.',
      parameters: { type: 'object', properties: { query: { type: 'string' }, path: { type: 'string' }, regex: { type: 'boolean' } }, required: ['query'] },
    },
    {
      name: 'read_file',
      description: 'Read a text file with optional 1-indexed startLine and endLine.',
      parameters: {
        type: 'object',
        properties: { path: { type: 'string' }, startLine: { type: 'integer' }, endLine: { type: 'integer' } },
        required: ['path'],
      },
    },
  ];
  if (rank >= 1) {
    tools.push(
      {
        name: 'edit_file',
        description: 'Replace an exact target snippet in an existing file.',
        parameters: {
          type: 'object',
          properties: { path: { type: 'string' }, target: { type: 'string' }, replacement: { type: 'string' } },
          required: ['path', 'target', 'replacement'],
        },
      },
      {
        name: 'write_file',
        description: 'Create or overwrite a file in the workspace.',
        parameters: {
          type: 'object',
          properties: { path: { type: 'string' }, content: { type: 'string' } },
          required: ['path', 'content'],
        },
      }
    );
  }
  if (rank >= 2) {
    tools.push({
      name: 'run_command',
      description: 'Run a non-interactive shell command inside the workspace.',
      parameters: {
        type: 'object',
        properties: { command: { type: 'string' }, cwd: { type: 'string' }, timeoutMs: { type: 'integer' } },
        required: ['command'],
      },
    });
  }
  return tools;
}

export async function executeWorkspaceTool({ name, args = {}, workspaceRoot, permission = 'read-only', touchedFiles = null, signal } = {}) {
  const rank = PERM_RANK[normalizePermission(permission, 'read-only')];
  const a = args && typeof args === 'object' ? args : {};
  try {
    if (name === 'list_dir') {
      const { absPath } = resolveSafeWorkspacePath(workspaceRoot, a.path || '.');
      const items = fs.readdirSync(absPath, { withFileTypes: true })
        .slice(0, MAX_DIR_ENTRIES)
        .map((e) => ({ name: e.name, type: e.isDirectory() ? 'dir' : e.isFile() ? 'file' : 'other' }));
      return { ok: true, entries: items };
    }
    if (name === 'glob_files') {
      const { realRoot, absPath } = resolveSafeWorkspacePath(workspaceRoot, a.path || '.');
      const re = globToRegExp(a.pattern || '*');
      const matches = walkWorkspaceFiles(realRoot, absPath).filter((f) => re.test(f.rel)).slice(0, MAX_GLOB_RESULTS).map((f) => f.rel);
      return { ok: true, files: matches };
    }
    if (name === 'search_files') {
      const q = String(a.query || '');
      if (!q) return { ok: false, error: 'query is required' };
      const { realRoot, absPath } = resolveSafeWorkspacePath(workspaceRoot, a.path || '.');
      const re = a.regex ? new RegExp(q, 'i') : null;
      const needle = q.toLowerCase();
      const hits = [];
      for (const f of walkWorkspaceFiles(realRoot, absPath)) {
        if (hits.length >= MAX_SEARCH_MATCHES) break;
        let st;
        try { st = fs.statSync(f.abs); } catch { continue; }
        if (st.size > MAX_READ_BYTES) continue;
        let buf;
        try { buf = fs.readFileSync(f.abs); } catch { continue; }
        if (isBinaryBuffer(buf)) continue;
        const lines = buf.toString('utf8').split(/\r?\n/);
        for (let i = 0; i < lines.length && hits.length < MAX_SEARCH_MATCHES; i++) {
          const line = lines[i];
          if (re ? re.test(line) : line.toLowerCase().includes(needle)) {
            hits.push({ file: f.rel, line: i + 1, text: line.slice(0, 240) });
          }
        }
      }
      return { ok: true, matches: hits };
    }
    if (name === 'read_file') {
      const { absPath, relPath } = resolveSafeWorkspacePath(workspaceRoot, a.path);
      const buf = fs.readFileSync(absPath);
      if (isBinaryBuffer(buf)) return { ok: false, error: `Binary file not supported: ${relPath}` };
      const allLines = buf.slice(0, MAX_READ_BYTES).toString('utf8').split(/\r?\n/);
      const s = Math.max(1, Number(a.startLine) || 1);
      const e = Math.min(allLines.length, Number(a.endLine) || Math.min(allLines.length, s + 399));
      const slice = allLines.slice(s - 1, e).map((l, idx) => `${s + idx}: ${l}`).join('\n');
      return { ok: true, path: relPath, startLine: s, endLine: e, totalLines: allLines.length, content: slice.slice(0, MAX_OUTPUT_CHARS) };
    }
    if (name === 'edit_file') {
      if (rank < 1) return { ok: false, error: 'Permission denied: edit_file requires workspace-write or higher' };
      const { absPath, relPath } = resolveSafeWorkspacePath(workspaceRoot, a.path);
      if (isBlockedWriteRel(relPath)) return { ok: false, error: `Write blocked for protected path: ${relPath}` };
      const target = String(a.target ?? '');
      const replacement = String(a.replacement ?? '');
      if (!target) return { ok: false, error: 'target must be non-empty' };
      const before = fs.readFileSync(absPath, 'utf8');
      const idx = before.indexOf(target);
      if (idx === -1) return { ok: false, error: 'target snippet not found in file' };
      const after = before.slice(0, idx) + replacement + before.slice(idx + target.length);
      fs.writeFileSync(absPath, after, 'utf8');
      const diff = computeLineDiffStats(before, after);
      if (touchedFiles instanceof Map) {
        const prev = touchedFiles.get(relPath) || { path: relPath, addedLines: 0, removedLines: 0 };
        touchedFiles.set(relPath, { path: relPath, addedLines: prev.addedLines + diff.addedLines, removedLines: prev.removedLines + diff.removedLines });
      }
      return { ok: true, path: relPath, ...diff };
    }
    if (name === 'write_file') {
      if (rank < 1) return { ok: false, error: 'Permission denied: write_file requires workspace-write or higher' };
      const { absPath, relPath } = resolveSafeWorkspacePath(workspaceRoot, a.path);
      if (isBlockedWriteRel(relPath)) return { ok: false, error: `Write blocked for protected path: ${relPath}` };
      const before = fs.existsSync(absPath) ? fs.readFileSync(absPath, 'utf8') : '';
      const after = String(a.content ?? '');
      fs.mkdirSync(path.dirname(absPath), { recursive: true });
      fs.writeFileSync(absPath, after, 'utf8');
      const diff = computeLineDiffStats(before, after);
      if (touchedFiles instanceof Map) {
        const prev = touchedFiles.get(relPath) || { path: relPath, addedLines: 0, removedLines: 0 };
        touchedFiles.set(relPath, { path: relPath, addedLines: prev.addedLines + diff.addedLines, removedLines: prev.removedLines + diff.removedLines });
      }
      return { ok: true, path: relPath, ...diff };
    }
    if (name === 'run_command') {
      if (rank < 2) return { ok: false, error: 'Permission denied: run_command requires workspace-exec' };
      return await runSandboxedCommand({ workspaceRoot, command: a.command, cwd: a.cwd || '.', timeoutMs: a.timeoutMs, signal });
    }
    return { ok: false, error: `Unknown tool: ${name}` };
  } catch (err) {
    return { ok: false, error: String(err?.message || err) };
  }
}
