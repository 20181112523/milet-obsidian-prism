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
  clearGitContextCache,
} from '../src/daemon/git-context.mjs';

const require = createRequire(import.meta.url);
const { createComposerGitBarController, formatBranchLabel } = require('../src/runtime/composer-git-bar.js');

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
