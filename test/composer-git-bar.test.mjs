import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import {
  normalizeWorkspacePath,
  parseHeadContent,
  inspectWorkspaceGit,
  inspectWorkspacesGit,
  listRecentCommits,
  parsePorcelainStatus,
  inspectGitStatus,
  parseWorktreePorcelain,
  listGitBranchesAndWorktrees,
  inspectWorktreesSummary,
  removeGitWorktree,
  clearGitContextCache,
} from '../src/daemon/git-context.mjs';
import { loadGitFileDiff, parseUnifiedToRows, renderGitDiffHtml } from '../vendor/omni-viewer/omni-git-diff.mjs';

const require = createRequire(import.meta.url);
const {
  createComposerGitBarController,
  formatBranchLabel,
  pickDefaultTargetBranch,
  getDefaultQuickPrompts,
  parseCustomPrompts,
  buildCommitPrompt,
  buildMergePrompt,
  buildRescuePrompt,
} = require('../src/runtime/composer-git-bar.js');
const { validateConfigEntry, reconcileConfigAliases } = require('../src/config/schema.cjs');

function mkTmpRepo() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-git-test-'));
  fs.mkdirSync(path.join(dir, '.git'), { recursive: true });
  fs.writeFileSync(path.join(dir, '.git', 'HEAD'), 'ref: refs/heads/feature/demo\n');
  return dir;
}

test('normalizeWorkspacePath decodes file:// URI and rejects control/empty paths', () => {
  assert.equal(normalizeWorkspacePath(''), '');
  assert.equal(normalizeWorkspacePath('a\0b'), '');
  const u = normalizeWorkspacePath('file:///c%3A/Dev/WorkSpace/demo');
  assert.match(u.replace(/\\/g, '/'), /c:\/Dev\/WorkSpace\/demo$/i);
});

test('parseHeadContent handles symbolic ref and detached SHA', () => {
  assert.deepEqual(parseHeadContent('ref: refs/heads/main\n'), { branch: 'main', detached: false, headSha: '' });
  assert.deepEqual(parseHeadContent('a1b2c3d4e5f67890\n'), { branch: '', detached: true, headSha: 'a1b2c3d' });
  assert.deepEqual(parseHeadContent(''), { branch: '', detached: false, headSha: '' });
});

test('inspectWorkspaceGit reads .git/HEAD and detects active git operations', async () => {
  clearGitContextCache();
  const repo = mkTmpRepo();
  try {
    const info = await inspectWorkspaceGit(repo, { force: true });
    assert.equal(info.available, true);
    assert.equal(info.branch, 'feature/demo');
    assert.equal(info.detached, false);
    assert.equal(info.operation, '');

    fs.writeFileSync(path.join(repo, '.git', 'MERGE_HEAD'), 'deadbeef\n');
    const opInfo = await inspectWorkspaceGit(repo, { force: true });
    assert.equal(opInfo.operation, 'merge');

    const multi = await inspectWorkspacesGit([repo], { force: true });
    assert.equal(multi.ok, true);
    assert.equal(multi.folders.length, 1);
    assert.equal(multi.git.branch, 'feature/demo');
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('listRecentCommits parses git log output cleanly', async () => {
  clearGitContextCache();
  const repo = mkTmpRepo();
  try {
    const mockExec = async () => ({
      ok: true,
      stdout: 'a5b0f57\x1ffeat: add export\x1f2 hours ago\ndb607bd\x1ffix: sidebar\x1f1 day ago\n',
      stderr: '',
    });
    const res = await listRecentCommits(repo, { limit: 5, execGit: mockExec });
    assert.equal(res.ok, true);
    assert.equal(res.branch, 'feature/demo');
    assert.equal(res.commits.length, 2);
    assert.deepEqual(res.commits[0], { sha: 'a5b0f57', subject: 'feat: add export', relTime: '2 hours ago' });
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('composerGitBar controller respects off default and formatBranchLabel', () => {
  assert.equal(formatBranchLabel({ branch: 'main', detached: false }), 'main');
  assert.equal(formatBranchLabel({ detached: true, headSha: 'abc1234' }), 'detached @abc1234');
  const ctl = createComposerGitBarController({ composerGitBar: 'off', doc: null, win: null });
  assert.equal(ctl.isEnabled(), false);
  ctl.sync({ composerGitBar: 'on' });
  assert.equal(ctl.isEnabled(), true);
  ctl.destroy();
  assert.equal(ctl.isEnabled(), false);
});

test('parsePorcelainStatus & inspectGitStatus classify staged, modified, untracked, and conflicted files', async () => {
  clearGitContextCache();
  const parsed = parsePorcelainStatus('M  src/a.js\n M src/b.js\n?? notes.txt\nUU src/conflict.js\nR  old.js -> new.js\n');
  assert.equal(parsed.staged, 2);
  assert.equal(parsed.modified, 1);
  assert.equal(parsed.untracked, 1);
  assert.equal(parsed.conflicted, 1);
  assert.equal(parsed.total, 5);
  assert.equal(parsed.files[4].path, 'new.js');

  const repo = mkTmpRepo();
  try {
    const res = await inspectGitStatus(repo, {
      execGit: async () => ({ ok: true, stdout: ' M a.js\n?? b.js\n', stderr: '' }),
    });
    assert.equal(res.ok, true);
    assert.equal(res.total, 2);
    assert.equal(res.modified, 1);
    assert.equal(res.untracked, 1);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('parseWorktreePorcelain, listGitBranchesAndWorktrees, and inspectWorktreesSummary map worktrees accurately', async () => {
  clearGitContextCache();
  const repo = mkTmpRepo();
  try {
    const wtOut = `worktree ${repo}\nHEAD a1b2c3d4e5f6\nbranch refs/heads/feature/demo\n\nworktree ${repo}-test\nHEAD 9876543210ab\nbranch refs/heads/test\n`;
    const parsed = parseWorktreePorcelain(wtOut, repo);
    assert.equal(parsed.length, 2);
    assert.equal(parsed[0].isCurrent, true);
    assert.equal(parsed[1].branch, 'test');

    const mockExec = async (_cwd, args) => {
      if (args.includes('for-each-ref')) {
        return { ok: true, stdout: `feature/demo\x1f*\x1f${repo}\ntest\x1f \x1f${repo}-test\nmain\x1f \x1f\n`, stderr: '' };
      }
      if (args.includes('worktree')) return { ok: true, stdout: wtOut, stderr: '' };
      return { ok: true, stdout: ' M foo.js\n', stderr: '' };
    };
    const bw = await listGitBranchesAndWorktrees(repo, { execGit: mockExec });
    assert.equal(bw.ok, true);
    assert.equal(bw.branches.find((b) => b.name === 'test')?.isOtherWorktree, true);
    assert.equal(bw.branches.find((b) => b.name === 'main')?.isOtherWorktree, false);

    const summary = await inspectWorktreesSummary(repo, { execGit: mockExec });
    assert.equal(summary.ok, true);
    assert.equal(summary.worktrees.length, 2);
    assert.equal(summary.worktrees[0].dirtyCount, 1);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('prompt builders & composerGitPrompts schema enforce caps and skill alignment', () => {
  const defaults = parseCustomPrompts('', 'zh-CN');
  assert.equal(defaults.length, 8);
  assert.equal(parseCustomPrompts('[]', 'zh-CN').length, 0);
  const nonCjk = ['en', 'es', 'fr', 'de', 'tr', 'vi', 'pt-BR'];
  for (const loc of ['zh-CN', 'zh-TW', 'ja', 'ko', ...nonCjk]) {
    const list = getDefaultQuickPrompts(loc);
    assert.equal(list.length, 8);
    if (nonCjk.includes(loc)) {
      for (const item of list) {
        assert.doesNotMatch(`${item.title}${item.content}`, /[\u4e00-\u9fff]/, `CJK leak in ${loc}`);
      }
    }
  }

  const twenty = Array.from({ length: 20 }, (_, i) => ({ title: `T${i}`, content: `Body ${i}` }));
  const parsed = parseCustomPrompts(twenty);
  assert.equal(parsed.length, 16);

  assert.equal(validateConfigEntry('composerGitPrompts', JSON.stringify(twenty)), true);
  const reconciled = reconcileConfigAliases({ composerGitPrompts: JSON.stringify(twenty) });
  assert.equal(JSON.parse(reconciled.composerGitPrompts).length, 16);

  const commitP = buildCommitPrompt('feat/x', true);
  assert.match(commitP, /Conventional Commits/);
  assert.match(commitP, /git status -sb/);

  const mergeP = buildMergePrompt({ source: 'feat/x', target: 'test', sourceWt: '', targetWt: '/repo-test', currentRoot: '/repo', isZh: true });
  assert.match(mergeP, /\/resolve-merge-conflicts/);
  assert.match(mergeP, /\/repo-test/);

  const rescueP = buildRescuePrompt('rebase', 'feat/x', true);
  assert.match(rescueP, /\[git-rescue\]/);
  assert.match(rescueP, /git rebase --continue/);

  assert.equal(pickDefaultTargetBranch(['feat/x', 'main', 'master', 'test'], 'feat/x'), 'test');
  assert.equal(pickDefaultTargetBranch(['feat/x', 'main', 'master'], 'feat/x'), 'main');
  assert.equal(pickDefaultTargetBranch(['feat/x', 'master'], 'feat/x'), 'master');
  assert.equal(pickDefaultTargetBranch(['feat/x', 'dev'], 'feat/x'), 'dev');
});

test('removeGitWorktree enforces non-main and non-current safety guards', async () => {
  clearGitContextCache();
  const repo = mkTmpRepo();
  try {
    const wtOut = `worktree ${repo}\nHEAD a1b2c3d\nbranch refs/heads/feature/demo\n\nworktree ${repo}-wt2\nHEAD 9876543\nbranch refs/heads/test\n`;
    const mockExec = async (_cwd, args) => {
      if (args.includes('for-each-ref')) return { ok: true, stdout: `feature/demo\x1f*\x1f${repo}\ntest\x1f \x1f${repo}-wt2\n`, stderr: '' };
      if (args.includes('list')) return { ok: true, stdout: wtOut, stderr: '' };
      return { ok: true, stdout: '', stderr: '' };
    };
    const rejectMain = await removeGitWorktree(repo, repo, { execGit: mockExec });
    assert.equal(rejectMain.ok, false);
    const okRm = await removeGitWorktree(repo, `${repo}-wt2`, { execGit: mockExec });
    assert.equal(okRm.ok, true);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('omni-git-diff enforces path safety and renders unified + split HTML cleanly', async () => {
  const repo = mkTmpRepo();
  try {
    const bad = await loadGitFileDiff({ repoRoot: repo, relPath: '../escape.txt' });
    assert.equal(bad.ok, false);
    assert.equal(bad.code, 'INVALID_PATH');

    const res = await loadGitFileDiff({
      repoRoot: repo,
      relPath: 'src/demo.js',
      execGit: async () => ({ ok: true, stdout: '@@ -1,2 +1,2 @@\n const a = 1;\n-const b = 2;\n+const b = 3;\n', stderr: '' }),
    });
    assert.equal(res.ok, true);
    const rows = parseUnifiedToRows(res.diff, false);
    assert.equal(rows.add, 1);
    assert.equal(rows.del, 1);
    assert.ok(rows.split.some((r) => r.kind === 'pair' && r.lk === 'del' && r.rk === 'add'));

    const html = renderGitDiffHtml({ filePath: 'src/demo.js', data: res, theme: 'dark', lang: 'zh-CN' });
    assert.match(html, /合并视图/);
    assert.match(html, /左右对比/);
    assert.match(html, /data-view="unified"/);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});
