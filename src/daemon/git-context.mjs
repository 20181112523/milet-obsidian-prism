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
const STATUS_CACHE_TTL_MS = 6_000;

const gitCache = new Map();
const statusCache = new Map();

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
  statusCache.clear();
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

function runGitReadOnly(cwd, args, { timeout = 4000, execGit } = {}) {
  if (typeof execGit === 'function') return execGit(cwd, args);
  return new Promise((done) => {
    execFile('git', args, {
      cwd,
      windowsHide: true,
      timeout,
      maxBuffer: 512 * 1024,
      env: { ...process.env, GIT_TERMINAL_PROMPT: '0', LC_ALL: 'C' },
    }, (err, stdout = '', stderr = '') => {
      done(err ? { ok: false, stdout: '', stderr: String(stderr || err.message || '') } : { ok: true, stdout: String(stdout), stderr: '' });
    });
  });
}

/** Read-only git log for the latest commits on the current HEAD (zero write ops). */
export async function listRecentCommits(rawPath = '', { limit = 8, execGit } = {}) {
  const git = await inspectWorkspaceGit(rawPath, { force: false });
  if (!git?.available || !git?.gitRootPath) {
    return { ok: false, code: 'NOT_A_GIT_REPO', commits: [] };
  }
  const n = Math.max(1, Math.min(20, Number(limit) || 8));
  const res = await runGitReadOnly(git.gitRootPath, ['-c', 'core.quotepath=false', 'log', `-n${n}`, '--pretty=format:%h\x1f%s\x1f%cr'], { execGit });
  if (!res.ok) return { ok: false, code: 'GIT_LOG_FAILED', error: res.stderr.trim().slice(0, 160), commits: [] };
  const commits = String(res.stdout || '').split(/\r?\n/).filter(Boolean).map((line) => {
    const [sha = '', subject = '', relTime = ''] = line.split('\x1f');
    return { sha: sha.trim(), subject: subject.trim(), relTime: relTime.trim() };
  }).filter((c) => c.sha);
  return { ok: true, branch: git.branch || (git.headSha ? `detached @${git.headSha}` : ''), commits };
}

const CONFLICT_CODES = new Set(['UU', 'AA', 'DD', 'AU', 'UA', 'DU', 'UD']);

export function parsePorcelainStatus(stdout = '', maxFiles = 200) {
  const files = [];
  let staged = 0, modified = 0, untracked = 0, conflicted = 0, total = 0;
  for (const rawLine of String(stdout || '').split(/\r?\n/)) {
    if (!rawLine || rawLine.length < 4) continue;
    const xy = rawLine.slice(0, 2);
    if (xy === '!!') continue;
    let filePath = rawLine.slice(3).trim();
    if (!filePath) continue;
    const arrow = filePath.indexOf(' -> ');
    if (arrow >= 0) filePath = filePath.slice(arrow + 4).trim();
    if (filePath.startsWith('"') && filePath.endsWith('"')) filePath = filePath.slice(1, -1);
    const isConflicted = CONFLICT_CODES.has(xy);
    const isUntracked = xy === '??';
    const isStaged = !isConflicted && !isUntracked && xy[0] !== ' ';
    const isUnstaged = !isConflicted && !isUntracked && xy[1] !== ' ';
    if (isConflicted) conflicted += 1;
    else if (isUntracked) untracked += 1;
    else {
      if (isStaged) staged += 1;
      if (isUnstaged) modified += 1;
    }
    total += 1;
    if (files.length < maxFiles) {
      const code = isConflicted ? 'U' : isUntracked ? '?' : (xy[0] !== ' ' ? xy[0] : xy[1]);
      files.push({ path: filePath, status: xy, code, staged: isStaged, unstaged: isUnstaged, untracked: isUntracked, conflicted: isConflicted });
    }
  }
  return { staged, modified, untracked, conflicted, total, truncated: total > files.length, files };
}

/** Read-only git status for dirty badge & changed files list (zero write ops). */
export async function inspectGitStatus(rawPath = '', { force = false, execGit, now = Date.now() } = {}) {
  const git = await inspectWorkspaceGit(rawPath, { force: false });
  if (!git?.available || !git?.gitRootPath) {
    return { ok: false, code: 'NOT_A_GIT_REPO', staged: 0, modified: 0, untracked: 0, conflicted: 0, total: 0, truncated: false, files: [] };
  }
  const key = normKey(git.gitRootPath);
  if (!force && typeof execGit !== 'function') {
    const cached = statusCache.get(key);
    if (cached && now - cached.atMs < STATUS_CACHE_TTL_MS) return { ...cached.value, files: cached.value.files.map((f) => ({ ...f })) };
  }
  const res = await runGitReadOnly(git.gitRootPath, ['-c', 'core.quotepath=false', 'status', '--porcelain=v1'], { execGit });
  if (!res.ok) {
    return { ok: false, code: 'GIT_STATUS_FAILED', error: res.stderr.trim().slice(0, 160), staged: 0, modified: 0, untracked: 0, conflicted: 0, total: 0, truncated: false, files: [] };
  }
  const parsed = parsePorcelainStatus(res.stdout);
  const out = { ok: true, branch: git.branch || (git.headSha ? `detached @${git.headSha}` : ''), ...parsed };
  if (typeof execGit !== 'function') {
    statusCache.delete(key);
    if (statusCache.size >= GIT_CACHE_LIMIT) statusCache.delete(statusCache.keys().next().value);
    statusCache.set(key, { atMs: now, value: out });
  }
  return out;
}

export function parseWorktreePorcelain(stdout = '', currentRootPath = '') {
  const curKey = normKey(currentRootPath);
  const blocks = String(stdout || '').trim().split(/\r?\n\r?\n+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    let wtPath = '', head = '', branch = '', detached = false, bare = false, locked = false, prunable = false;
    for (const line of blocks[i].split(/\r?\n/)) {
      if (line.startsWith('worktree ')) wtPath = line.slice(9).trim();
      else if (line.startsWith('HEAD ')) head = line.slice(5).trim().slice(0, 7);
      else if (line.startsWith('branch ')) {
        const ref = line.slice(7).trim();
        branch = ref.startsWith('refs/heads/') ? ref.slice(11) : ref.replace(/^refs\//, '');
      } else if (line === 'detached') detached = true;
      else if (line === 'bare') bare = true;
      else if (line === 'locked' || line.startsWith('locked ')) locked = true;
      else if (line === 'prunable' || line.startsWith('prunable ')) prunable = true;
    }
    if (!wtPath) continue;
    const isCurrent = Boolean(curKey && normKey(wtPath) === curKey);
    out.push({ path: wtPath, name: inferName(wtPath), head, branch, detached, bare, locked, prunable, isMain: i === 0, isCurrent });
  }
  return out;
}

/** Read-only local branches & worktree mapping (for merge selector and worktree viewer). */
export async function listGitBranchesAndWorktrees(rawPath = '', { execGit } = {}) {
  const git = await inspectWorkspaceGit(rawPath, { force: false });
  if (!git?.available || !git?.gitRootPath) {
    return { ok: false, code: 'NOT_A_GIT_REPO', currentBranch: '', currentPath: '', branches: [], worktrees: [] };
  }
  const [brRes, wtRes] = await Promise.all([
    runGitReadOnly(git.gitRootPath, ['-c', 'core.quotepath=false', 'for-each-ref', '--sort=-committerdate', '--format=%(refname:short)\x1f%(HEAD)\x1f%(worktreepath)', 'refs/heads'], { execGit }),
    runGitReadOnly(git.gitRootPath, ['-c', 'core.quotepath=false', 'worktree', 'list', '--porcelain'], { execGit }),
  ]);
  const worktrees = wtRes.ok ? parseWorktreePorcelain(wtRes.stdout, git.gitRootPath) : [];
  const wtByBranch = new Map();
  for (const wt of worktrees) {
    if (wt.branch && !wtByBranch.has(wt.branch)) wtByBranch.set(wt.branch, wt.path);
  }
  const branches = [];
  if (brRes.ok) {
    for (const line of String(brRes.stdout || '').split(/\r?\n/).filter(Boolean)) {
      const [name = '', headMark = '', wtPath = ''] = line.split('\x1f');
      const cleanName = name.trim();
      if (!cleanName) continue;
      const resolvedWt = wtPath.trim() || wtByBranch.get(cleanName) || '';
      branches.push({
        name: cleanName,
        isCurrent: headMark.trim() === '*' || cleanName === git.branch,
        worktreePath: resolvedWt,
        worktreeName: resolvedWt ? inferName(resolvedWt) : '',
        isOtherWorktree: Boolean(resolvedWt && normKey(resolvedWt) !== normKey(git.gitRootPath)),
      });
    }
  }
  return {
    ok: true,
    currentBranch: git.branch || (git.headSha ? `detached @${git.headSha}` : ''),
    currentPath: git.gitRootPath,
    branches,
    worktrees,
  };
}

/** Read-only worktree list enriched with dirty/conflict counts per worktree. */
export async function inspectWorktreesSummary(rawPath = '', { execGit } = {}) {
  const base = await listGitBranchesAndWorktrees(rawPath, { execGit });
  if (!base.ok) return { ok: false, code: base.code, currentPath: '', worktrees: [] };
  const active = base.worktrees.slice(0, 8);
  const enriched = await Promise.all(active.map(async (wt) => {
    if (wt.bare || wt.prunable) return { ...wt, dirtyCount: 0, conflictedCount: 0 };
    const st = await runGitReadOnly(wt.path, ['-c', 'core.quotepath=false', 'status', '--porcelain=v1'], { timeout: 2500, execGit });
    const parsed = st.ok ? parsePorcelainStatus(st.stdout, 1) : { total: 0, conflicted: 0 };
    return { ...wt, dirtyCount: parsed.total, conflictedCount: parsed.conflicted };
  }));
  return { ok: true, currentPath: base.currentPath, worktrees: enriched };
}

const PROTECTED_BRANCHES = new Set(['main', 'master', 'test', 'dev', 'develop']);

/** Safely remove a linked (non-main, non-current) git worktree and its non-protected branch. */
export async function removeGitWorktree(rawWorkspacePath = '', rawWorktreePath = '', { force = true, deleteBranch = true, execGit } = {}) {
  const base = await listGitBranchesAndWorktrees(rawWorkspacePath, { execGit });
  if (!base.ok || !base.currentPath) return { ok: false, code: 'NOT_A_GIT_REPO' };
  const targetKey = normKey(normalizeWorkspacePath(rawWorktreePath));
  if (!targetKey) return { ok: false, code: 'INVALID_WORKTREE_PATH' };
  const target = base.worktrees.find((w) => normKey(w.path) === targetKey);
  if (!target || target.isMain) return { ok: false, code: 'WORKTREE_NOT_FOUND' };
  if (target.isCurrent || normKey(target.path) === normKey(base.currentPath)) {
    return { ok: false, code: 'CANNOT_REMOVE_CURRENT_WORKTREE' };
  }
  const args = ['worktree', 'remove', ...(force ? ['--force'] : []), target.path];
  const res = await runGitReadOnly(base.currentPath, args, { timeout: 10000, execGit });
  if (!res.ok) return { ok: false, code: 'GIT_WORKTREE_REMOVE_FAILED', error: res.stderr.trim().slice(0, 180) };
  await runGitReadOnly(base.currentPath, ['worktree', 'prune'], { timeout: 4000, execGit });
  let deletedBranch = '';
  if (deleteBranch && target.branch && !target.detached && !PROTECTED_BRANCHES.has(target.branch.toLowerCase())) {
    const brRes = await runGitReadOnly(base.currentPath, ['branch', '-D', target.branch], { timeout: 4000, execGit });
    if (brRes.ok) deletedBranch = target.branch;
  }
  clearGitContextCache();
  return { ok: true, removedPath: target.path, deletedBranch };
}
