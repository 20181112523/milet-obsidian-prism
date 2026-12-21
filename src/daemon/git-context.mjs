// Obsidian Prism — Daemon Read-Only Git Context Inspector (src/daemon/git-context.mjs)
// Zero external dependencies; zero child_process spawns; pure bounded .git/HEAD file reads.
import { execFile } from 'node:child_process';
import * as fsp from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DEFAULT_GIT_CACHE_TTL_MS = 12_000;
export const MAX_GIT_FILE_BYTES = 4096;
export const MAX_PARENT_DEPTH = 12;
const GIT_CACHE_LIMIT = 128;

const gitCache = new Map();

const OPERATION_MARKERS = [
  ['rebase-merge', 'rebase'],
  ['rebase-apply', 'rebase'],
  ['MERGE_HEAD', 'merge'],
  ['CHERRY_PICK_HEAD', 'cherry-pick'],
  ['REVERT_HEAD', 'revert'],
  ['BISECT_LOG', 'bisect'],
];

const normSlash = (v = '') => String(v || '').replace(/\\/g, '/');
const normKey = (v = '') => {
  const c = normSlash(v).replace(/\/+$/, '');
  return process.platform === 'win32' ? c.toLowerCase() : c;
};
const inferName = (p = '') => {
  const c = normSlash(p).replace(/\/+$/, '');
  return c ? basename(c) : '';
};

/** Normalize a file:// URI or local path string into an OS filesystem path (empty if invalid). */
export function normalizeWorkspacePath(raw = '') {
  const s = typeof raw === 'string' ? raw.trim() : '';
  if (!s || s.length > 1024 || s.includes('\0')) return '';
  if (/^file:\/\//i.test(s)) {
    try { return fileURLToPath(s); } catch { return ''; }
  }
  if (/^\/[a-zA-Z]:\//.test(s) && process.platform === 'win32') return s.slice(1);
  return s;
}

async function pathExists(p) {
  try { await fsp.lstat(p); return true; } catch { return false; }
}

export async function readBoundedText(filePath, maxBytes = MAX_GIT_FILE_BYTES) {
  const cap = Number.isFinite(maxBytes) && maxBytes > 0
    ? Math.min(Math.floor(maxBytes), MAX_GIT_FILE_BYTES)
    : MAX_GIT_FILE_BYTES;
  let fh;
  try {
    fh = await fsp.open(filePath, 'r');
    const buf = Buffer.allocUnsafe(cap);
    const { bytesRead } = await fh.read(buf, 0, cap, 0);
    return bytesRead > 0 ? buf.toString('utf8', 0, bytesRead) : '';
  } catch {
    return '';
  } finally {
    if (fh) { try { await fh.close(); } catch {} }
  }
}

async function findNearestGitEntry(startPath) {
  let cur = resolve(startPath);
  for (let d = 0; d < MAX_PARENT_DEPTH; d++) {
    const candidate = join(cur, '.git');
    try {
      const st = await fsp.lstat(candidate);
      if (st.isDirectory() || st.isFile()) {
        return { dotGit: candidate, gitRootPath: cur, isFile: st.isFile() };
      }
    } catch {}
    const parent = dirname(cur);
    if (!parent || parent === cur) break;
    cur = parent;
  }
  return null;
}

async function detectOperation(gitDir) {
  for (const [marker, op] of OPERATION_MARKERS) {
    if (await pathExists(join(gitDir, marker))) return op;
  }
  return '';
}

export function parseHeadContent(rawHead = '') {
  const line = String(rawHead || '').split(/\r?\n/)[0]?.trim() || '';
  if (!line) return { branch: '', detached: false, headSha: '' };
  const m = line.match(/^ref:\s*(.+)$/i);
  if (m) {
    const ref = m[1].trim();
    const branch = ref.startsWith('refs/heads/') ? ref.slice(11) : ref.replace(/^refs\//, '');
    return { branch, detached: false, headSha: '' };
  }
  if (/^[0-9a-f]{7,64}$/i.test(line)) {
    return { branch: '', detached: true, headSha: line.slice(0, 7) };
  }
  return { branch: line, detached: false, headSha: '' };
}

export function clearGitContextCache() {
  gitCache.clear();
}

export function gitContextSignature(git) {
  if (!git || typeof git !== 'object') return '';
  return [
    git.available ? 1 : 0, git.missing ? 1 : 0, git.isWorktree ? 1 : 0,
    git.worktreeName || '', git.repoName || '', git.folderName || '',
    git.branch || '', git.detached ? 1 : 0, git.headSha || '',
    git.operation || '', git.path || '',
  ].join(':');
}

export async function inspectWorkspaceGit(rawPath = '', {
  force = false,
  ttlMs = DEFAULT_GIT_CACHE_TTL_MS,
  now = Date.now(),
} = {}) {
  const startPath = normalizeWorkspacePath(rawPath);
  if (!startPath) return null;

  const effectiveTtl = Number.isFinite(ttlMs) && ttlMs >= 0 ? ttlMs : DEFAULT_GIT_CACHE_TTL_MS;
  const ts = Number.isFinite(now) ? now : Date.now();
  const key = normKey(startPath);

  if (!force && effectiveTtl > 0) {
    const cached = gitCache.get(key);
    if (cached && ts - cached.atMs < effectiveTtl) {
      gitCache.delete(key);
      gitCache.set(key, cached);
      return cached.value ? { ...cached.value } : null;
    }
  }

  const store = (val) => {
    if (effectiveTtl > 0) {
      gitCache.delete(key);
      if (gitCache.size >= GIT_CACHE_LIMIT) gitCache.delete(gitCache.keys().next().value);
      gitCache.set(key, { atMs: ts, value: val });
    }
    return val ? { ...val } : null;
  };

  if (!(await pathExists(startPath))) {
    const folderName = inferName(startPath);
    return store({
      available: false, missing: true, isWorktree: false, worktreeName: '',
      repoName: folderName, folderName, branch: '', detached: false,
      headSha: '', operation: '', path: startPath, gitRootPath: '',
    });
  }

  const found = await findNearestGitEntry(startPath);
  if (!found) {
    const folderName = inferName(startPath);
    return store({
      available: false, missing: false, isWorktree: false, worktreeName: '',
      repoName: folderName, folderName, branch: '', detached: false,
      headSha: '', operation: '', path: startPath, gitRootPath: '',
    });
  }

  let gitDir = found.dotGit;
  let isWorktree = false;
  let repoName = basename(found.gitRootPath);

  if (found.isFile) {
    const rawDotGit = await readBoundedText(found.dotGit, 2048);
    const m = rawDotGit.match(/^gitdir:\s*(.+)$/im);
    if (!m) {
      const folderName = inferName(startPath);
      return store({
        available: false, missing: false, isWorktree: false, worktreeName: '',
        repoName, folderName, branch: '', detached: false,
        headSha: '', operation: '', path: startPath, gitRootPath: found.gitRootPath,
      });
    }
    gitDir = resolve(dirname(found.dotGit), m[1].trim());
    const normDir = normSlash(gitDir);
    const isSubmodule = /\/\.git\/modules(?:\/|$)/i.test(normDir);
    const isWtDir = /\/\.git\/worktrees\/([^/]+)\/?$/i.test(normDir);
    const hasCommondir = await pathExists(join(gitDir, 'commondir'));
    isWorktree = !isSubmodule && (isWtDir || hasCommondir);
    if (isWorktree && hasCommondir) {
      const commonRel = (await readBoundedText(join(gitDir, 'commondir'), 1024)).split(/\r?\n/)[0]?.trim() || '';
      if (commonRel) {
        const commonDir = resolve(gitDir, commonRel);
        const commonParent = basename(commonDir) === '.git' ? dirname(commonDir) : commonDir;
        const inferred = basename(commonParent);
        if (inferred) repoName = inferred;
      }
    }
  }

  const [rawHead, operation] = await Promise.all([
    readBoundedText(join(gitDir, 'HEAD'), 1024),
    detectOperation(gitDir),
  ]);
  const head = parseHeadContent(rawHead);
  const folderName = inferName(startPath);
  const worktreeName = isWorktree ? (inferName(found.gitRootPath) || folderName || basename(gitDir)) : '';

  return store({
    available: Boolean(head.branch || head.headSha),
    missing: false, isWorktree, worktreeName, repoName, folderName,
    branch: head.branch, detached: head.detached, headSha: head.headSha,
    operation, path: startPath, gitRootPath: found.gitRootPath,
  });
}

export async function inspectWorkspacesGit(rawPaths = [], opts = {}) {
  const list = (Array.isArray(rawPaths) ? rawPaths : [rawPaths])
    .map((p) => normalizeWorkspacePath(p))
    .filter(Boolean)
    .slice(0, 12);
  if (!list.length) return { ok: true, git: null, folders: [], gitSig: '' };
  const folders = [];
  let primary = null;
  for (const p of list) {
    const git = await inspectWorkspaceGit(p, opts);
    if (git) {
      if (!primary) primary = git;
      folders.push({ name: git.folderName || git.repoName || '', path: git.path, git });
    }
  }
  const gitSig = folders.map((f) => `${f.name}:${gitContextSignature(f.git)}`).join('|');
  return { ok: true, git: primary, folders, gitSig };
}

/** Read-only git log for the latest commits on the current HEAD (zero write ops). */
export async function listRecentCommits(rawPath = '', { limit = 8, execGit } = {}) {
  const git = await inspectWorkspaceGit(rawPath, { force: false });
  if (!git?.available || !git?.gitRootPath) {
    return { ok: false, code: 'NOT_A_GIT_REPO', commits: [] };
  }
  const n = Math.max(1, Math.min(20, Number(limit) || 8));
  const run = typeof execGit === 'function' ? execGit : (cwd, args) => new Promise((done) => {
    execFile('git', args, {
      cwd,
      windowsHide: true,
      timeout: 4000,
      maxBuffer: 512 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' },
    }, (err, stdout = '', stderr = '') => {
      done(err ? { ok: false, stdout: '', stderr: String(stderr || err.message || '') } : { ok: true, stdout: String(stdout), stderr: '' });
    });
  });
  const res = await run(git.gitRootPath, ['-c', 'core.quotepath=false', 'log', `-n${n}`, '--pretty=format:%h\x1f%s\x1f%cr']);
  if (!res.ok) return { ok: false, code: 'GIT_LOG_FAILED', error: res.stderr.trim().slice(0, 160), commits: [] };
  const commits = String(res.stdout || '').split(/\r?\n/).filter(Boolean).map((line) => {
    const [sha = '', subject = '', relTime = ''] = line.split('\x1f');
    return { sha: sha.trim(), subject: subject.trim(), relTime: relTime.trim() };
  }).filter((c) => c.sha);
  return { ok: true, branch: git.branch || (git.headSha ? `detached @${git.headSha}` : ''), commits };
}
