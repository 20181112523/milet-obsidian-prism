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
  resolveActiveCascadeId,
  formatBranchLabel,
  pickDefaultTargetBranch,
  getDefaultQuickPrompts,
  parseCustomPrompts,
  buildCommitPrompt,
  buildMergePrompt,
  buildRescuePrompt,
} = require('../src/runtime/composer-git-bar.js');
const { renderPromptsCard, I18N: GIT_BAR_I18N } = require('../src/runtime/composer-git-bar-helpers.js');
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
  // Custom prompts are strictly separated from built-ins and preserved verbatim
  assert.equal(parseCustomPrompts('').length, 0);
  assert.equal(parseCustomPrompts('[]').length, 0);
  const customVerbatim = parseCustomPrompts(JSON.stringify([{ title: 'My 混合 Prompt', content: 'Keep 中文 & EN as-is' }]));
  assert.deepEqual(customVerbatim, [{ title: 'My 混合 Prompt', content: 'Keep 中文 & EN as-is' }]);

  // Built-in quick prompts follow zh / en split (same as commit & merge) with builtin: true
  const zhBuiltins = getDefaultQuickPrompts('zh-CN');
  const twBuiltins = getDefaultQuickPrompts('zh-TW');
  assert.equal(zhBuiltins.length, 8);
  assert.deepEqual(twBuiltins, zhBuiltins);
  assert.ok(zhBuiltins.every((item) => item.builtin === true));
  assert.match(zhBuiltins[0].title, /Markdown 输出/);

  for (const loc of ['en', 'ja', 'ko', 'es', 'fr', 'de', 'tr', 'vi', 'pt-BR']) {
    const list = getDefaultQuickPrompts(loc);
    assert.equal(list.length, 8);
    assert.ok(list.every((item) => item.builtin === true));
    assert.equal(list[0].title, 'Markdown Output');
    for (const item of list) {
      assert.doesNotMatch(`${item.title}${item.content}`, /[\u4e00-\u9fff]/, `CJK leak in ${loc}`);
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

test('composerGitBar keeps stable bar with No Branch & only Quick Prompts enabled on new/projectless/non-git chats', async () => {
  const makeEl = (tag) => {
    const attrs = new Map();
    const children = [];
    let _text = '';
    const el = {
      tagName: tag.toUpperCase(),
      nodeType: 1,
      style: {},
      className: '',
      get textContent() { return _text; },
      set textContent(v) { _text = String(v ?? ''); if (_text === '') children.length = 0; },
      hidden: false,
      disabled: false,
      parentElement: null,
      children,
      classList: { add() {}, remove() {}, contains: () => false },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      hasAttribute(k) { return attrs.has(k); },
      removeAttribute(k) { attrs.delete(k); },
      addEventListener() {},
      remove() {
        if (this.parentElement) {
          const i = this.parentElement.children.indexOf(this);
          if (i >= 0) this.parentElement.children.splice(i, 1);
          this.parentElement = null;
        }
      },
      appendChild(c) { c.parentElement = this; children.push(c); return c; },
      append(...nodes) { for (const n of nodes) this.appendChild(n); },
      insertBefore(c, ref) {
        c.parentElement = this;
        const i = ref ? children.indexOf(ref) : -1;
        if (i >= 0) children.splice(i, 0, c); else children.push(c);
        return c;
      },
      get firstChild() { return children[0] || null; },
      querySelector(sel) {
        const mTid = sel.match(/^\[data-testid="([^"]+)"\]$/);
        for (const c of children) {
          if (sel === '.surface-composer-card' && c.className.includes('surface-composer-card')) return c;
          if (sel === '[data-ag-prism-git-bar="1"]' && c.getAttribute('data-ag-prism-git-bar') === '1') return c;
          if (mTid && c.getAttribute('data-testid') === mTid[1]) return c;
          if (sel === '.gb-t' && c.className.includes('gb-t')) return c;
          const nested = c.querySelector?.(sel);
          if (nested) return nested;
        }
        return null;
      },
      querySelectorAll() { return []; },
      closest() { return null; },
    };
    return el;
  };

  let curPath = '/';
  let curUris = ['file:///c%3A/Dev/WorkSpace/demo'];
  let inHome = true;

  const card = makeEl('div');
  card.className = 'surface-composer-card';
  const box = makeEl('div');
  box.setAttribute('data-testid', 'agent-input-box');
  box.appendChild(card);
  box.__reactFiber$test = { get memoizedProps() { return { workspaceInfo: { workspaceUris: curUris } }; }, return: null };
  box.closest = (sel) => (inHome && sel.includes('.agy-home') ? { hidden: false } : null);

  const head = makeEl('head');
  const body = makeEl('body');
  body.appendChild(box);
  const doc = {
    head, body,
    createElement: makeEl,
    createElementNS: (_ns, tag) => makeEl(tag),
    getElementById: () => null,
    addEventListener() {},
    querySelector(sel) {
      if (sel === '[data-testid="agent-input-box"]') return box;
      return card.querySelector(sel);
    },
    querySelectorAll(sel) {
      const hit = this.querySelector(sel);
      return hit ? [hit] : [];
    },
  };
  const win = {
    location: { get pathname() { return curPath; } },
    navigator: { language: 'zh-CN' },
    addEventListener() {},
  };

  const assertDisabledShell = () => {
    const bar = doc.querySelector('[data-ag-prism-git-bar="1"]');
    assert.ok(bar, 'Git bar should stay visible for stable composer height');
    const brBtn = bar.querySelector('[data-testid="ag-prism-git-branch-label"]');
    assert.equal(brBtn.disabled, true);
    assert.equal(brBtn.querySelector('.gb-t').textContent, 'No Branch');
    for (const tid of [
      'ag-prism-git-dirty-btn',
      'ag-prism-git-origin-btn',
      'ag-prism-git-log-btn',
      'ag-prism-git-commit-btn',
      'ag-prism-git-merge-btn',
      'ag-prism-git-worktree-btn',
    ]) {
      assert.equal(bar.querySelector(`[data-testid="${tid}"]`).disabled, true, `${tid} must be disabled`);
    }
    assert.equal(bar.querySelector('[data-testid="ag-prism-git-prompts-btn"]').disabled, false, 'Quick prompts button must remain enabled');
  };

  let rpcCalls = 0;
  const ctl = createComposerGitBarController({
    composerGitBar: 'on',
    doc,
    win,
    callDock: async (act) => {
      if (act === 'git-context') {
        rpcCalls += 1;
        return { ok: true, git: { available: true, branch: 'main', path: 'c:/Dev/WorkSpace/demo' }, folders: [] };
      }
      return { ok: true, total: 0, files: [] };
    },
  });

  // 1. Home with selected Git workspace: shows branch and full controls
  assert.equal(resolveActiveCascadeId(box, doc, win), '');
  await ctl.refresh();
  assert.ok(rpcCalls >= 1);
  const homeBar = doc.querySelector('[data-ag-prism-git-bar="1"]');
  assert.ok(homeBar);
  assert.equal(homeBar.querySelector('[data-testid="ag-prism-git-branch-label"]').disabled, false);
  assert.equal(homeBar.querySelector('.gb-t').textContent, 'main');
  assert.equal(homeBar.querySelector('[data-testid="ag-prism-git-commit-btn"]').disabled, false);

  // 2. Home without project (uris = []): shows stable disabled shell with "No Branch" & Quick Prompts enabled
  curUris = [];
  await ctl.refresh();
  assertDisabledShell();

  // 3. Active conversation with Git project: enables full bar with live branch name
  inHome = false;
  curPath = '/c/11111111-1111-1111-1111-111111111111';
  curUris = ['file:///c%3A/Dev/WorkSpace/demo'];
  const callsBeforeConv = rpcCalls;
  assert.equal(resolveActiveCascadeId(box, doc, win), '11111111-1111-1111-1111-111111111111');
  await ctl.refresh();
  assert.equal(rpcCalls, callsBeforeConv + 1);
  const liveBar = doc.querySelector('[data-ag-prism-git-bar="1"]');
  assert.equal(liveBar.querySelector('[data-testid="ag-prism-git-branch-label"]').disabled, false);
  assert.equal(liveBar.querySelector('.gb-t').textContent, 'main');

  // 4. Switch to projectless conversation (uris = []): keeps disabled shell with "No Branch" & Quick Prompts enabled
  curPath = '/c/22222222-2222-2222-2222-222222222222';
  curUris = [];
  await ctl.refresh();
  assertDisabledShell();

  ctl.destroy();
});

test('renderPromptsCard supports custom/builtin tabs, readonly builtin badge, and 8-per-page pagination', () => {
  const mkNode = (tag) => {
    const attrs = new Map();
    const listeners = new Map();
    const children = [];
    let _text = '';
    const el = {
      tagName: tag.toUpperCase(),
      style: {},
      className: '',
      disabled: false,
      children,
      get textContent() { return _text; },
      set textContent(v) { _text = String(v ?? ''); if (_text === '') children.length = 0; },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.has(k) ? attrs.get(k) : null; },
      addEventListener(ev, fn) { listeners.set(ev, fn); },
      click() { listeners.get('click')?.({ stopPropagation() {} }); },
      appendChild(c) { children.push(c); return c; },
      append(...ns) { for (const n of ns) children.push(n); },
      findAll(pred, out = []) {
        if (pred(el)) out.push(el);
        for (const c of children) c.findAll?.(pred, out);
        return out;
      },
      findOne(pred) { return this.findAll(pred)[0] || null; },
    };
    return el;
  };
  const doc = { createElement: mkNode, createElementNS: (_ns, t) => mkNode(t) };
  const makeUi = () => ({ card: mkNode('div'), badge: mkNode('span') });
  let curLang = 'zh-CN';
  const txt = (i) => (GIT_BAR_I18N[curLang] || GIT_BAR_I18N.en).split('|')[i] || '';
  const inserted = [];

  // 1. Empty custom list defaults to Built-in tab with 8 zh prompts marked data-builtin="1"
  const ui1 = makeUi();
  renderPromptsCard({ doc, ui: ui1, customPrompts: [], loc: () => curLang, txt, onInsert: (it) => inserted.push(it), onOpenConfig() {} });
  const tabIds = ui1.card.findAll((n) => n.getAttribute('role') === 'tab').map((n) => n.getAttribute('data-testid'));
  assert.deepEqual(tabIds, ['ag-prism-git-prompts-tab-builtin', 'ag-prism-git-prompts-tab-custom']);
  const biRows = ui1.card.findAll((n) => n.className === 'gp-pr');
  assert.equal(biRows.length, 8);
  assert.ok(biRows.every((r) => r.getAttribute('data-builtin') === '1'));
  assert.equal(biRows[0].findOne((n) => n.className === 'gp-sub').textContent, 'Markdown 输出');
  assert.equal(biRows[0].findOne((n) => n.className === 'gp-bi-tag').textContent, '内置');

  // 2. Even with 11 custom prompts, Built-in tab is active by default (en); switching to Custom shows 8 on page 1, 3 on page 2
  curLang = 'en';
  const eleven = Array.from({ length: 11 }, (_, i) => ({ title: `Custom #${i + 1}`, content: `Body ${i + 1}` }));
  const ui2 = makeUi();
  renderPromptsCard({ doc, ui: ui2, customPrompts: eleven, loc: () => curLang, txt, onInsert: (it) => inserted.push(it), onOpenConfig() {} });
  const enRows = ui2.card.findAll((n) => n.className === 'gp-pr');
  assert.equal(enRows.length, 8);
  assert.equal(enRows[0].findOne((n) => n.className === 'gp-sub').textContent, 'Markdown Output');
  assert.equal(enRows[0].findOne((n) => n.className === 'gp-bi-tag').textContent, 'Built-in');

  // Switch to Custom tab and verify 8-per-page pagination
  ui2.card.findOne((n) => n.getAttribute('data-testid') === 'ag-prism-git-prompts-tab-custom').click();
  assert.equal(ui2.badge.textContent, '11/16');
  const p1Rows = ui2.card.findAll((n) => n.className === 'gp-pr');
  assert.equal(p1Rows.length, 8);
  assert.equal(p1Rows[0].findOne((n) => n.className === 'gp-sub').textContent, 'Custom #1');
  const nextBtn = ui2.card.findOne((n) => n.getAttribute('data-testid') === 'ag-prism-git-prompts-next');
  assert.ok(nextBtn && !nextBtn.disabled);
  nextBtn.click();
  const p2Rows = ui2.card.findAll((n) => n.className === 'gp-pr');
  assert.equal(p2Rows.length, 3);
  assert.equal(p2Rows[0].findOne((n) => n.className === 'gp-sub').textContent, 'Custom #9');
  const prevBtn = ui2.card.findOne((n) => n.getAttribute('data-testid') === 'ag-prism-git-prompts-prev');
  assert.ok(prevBtn && !prevBtn.disabled);
  prevBtn.click();
  assert.equal(ui2.card.findAll((n) => n.className === 'gp-pr').length, 8);
});
