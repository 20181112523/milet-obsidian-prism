// Obsidian Prism -- Omni Viewer On-Demand Read-Only Git Diff Page Renderer (vendor/omni-viewer/omni-git-diff.mjs)
// Zero external deps; strictly read-only git diff / bounded file read; zero background polling; CSS-only Unified/Split toggle.
import { execFile } from 'node:child_process';
import * as fsp from 'node:fs/promises';
import path from 'node:path';

const MAX_DIFF_BYTES = 200_000;
const MAX_NEW_FILE_BYTES = 128 * 1024;
const MAX_LINES = 2000;

const escHtml = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function sanitizeRelPath(raw = '') {
  const s = String(raw || '').replace(/\\/g, '/').trim();
  if (!s || s.length > 512 || s.includes('\0') || s.startsWith('/') || /^[a-zA-Z]:/.test(s)) return '';
  if (s.split('/').some((seg) => seg === '..')) return '';
  return s;
}

function runGit(cwd, args, execGit) {
  if (typeof execGit === 'function') return execGit(cwd, args);
  return new Promise((done) => {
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
}

export async function loadGitFileDiff({ repoRoot, relPath, untracked = false, isSensitiveFilePath, execGit } = {}) {
  const root = String(repoRoot || '').trim();
  const rel = sanitizeRelPath(relPath);
  if (!root || !rel) return { ok: false, code: 'INVALID_PATH', error: 'Invalid repository or file path' };
  const abs = path.resolve(root, rel);
  const norm = (p) => (process.platform === 'win32' ? p.replace(/\\/g, '/').toLowerCase() : p.replace(/\\/g, '/'));
  if (!norm(abs).startsWith(`${norm(path.resolve(root)).replace(/\/+$/, '')}/`)) {
    return { ok: false, code: 'INVALID_PATH', error: 'Path escapes repository root' };
  }
  if (typeof isSensitiveFilePath === 'function' && isSensitiveFilePath(abs)) {
    return { ok: false, code: 'SENSITIVE_FILE', error: 'Sensitive file diff preview is blocked' };
  }

  if (untracked) {
    let fh;
    try {
      fh = await fsp.open(abs, 'r');
      const buf = Buffer.allocUnsafe(MAX_NEW_FILE_BYTES);
      const { bytesRead } = await fh.read(buf, 0, MAX_NEW_FILE_BYTES, 0);
      const slice = buf.subarray(0, bytesRead);
      const isBinary = slice.includes(0);
      return { ok: true, filePath: rel, isNewFile: true, isBinary, content: isBinary ? '' : slice.toString('utf8'), diff: '' };
    } catch {
      return { ok: false, code: 'FILE_READ_FAILED', error: 'Unable to read untracked file' };
    } finally {
      if (fh) { try { await fh.close(); } catch {} }
    }
  }

  let res = await runGit(root, ['-c', 'core.quotepath=false', 'diff', '--no-color', '-U3', 'HEAD', '--', rel], execGit);
  if (!res.ok || !res.stdout.trim()) {
    const staged = await runGit(root, ['-c', 'core.quotepath=false', 'diff', '--no-color', '-U3', '--cached', '--', rel], execGit);
    if (staged.ok && staged.stdout.trim()) res = staged;
    else {
      const unstaged = await runGit(root, ['-c', 'core.quotepath=false', 'diff', '--no-color', '-U3', '--', rel], execGit);
      if (unstaged.ok && unstaged.stdout.trim()) res = unstaged;
    }
  }
  if (!res.ok) return { ok: false, code: 'GIT_DIFF_FAILED', error: res.stderr.trim().slice(0, 160) || 'git diff failed' };
  const diff = String(res.stdout || '').slice(0, MAX_DIFF_BYTES);
  const isBinary = /Binary files .+ differ/.test(diff);
  return { ok: true, filePath: rel, isNewFile: false, isBinary, diff, content: '' };
}

export function parseUnifiedToRows(rawText, isNewFile = false) {
  const lines = String(rawText || '').replace(/\r\n/g, '\n').split('\n');
  const unified = [];
  let add = 0, del = 0, o = 1, n = 1;
  if (isNewFile) {
    for (let i = 0; i < lines.length && unified.length < MAX_LINES; i++) {
      add++; unified.push({ kind: 'add', o: '', n: String(i + 1), s: '+', t: lines[i] });
    }
  } else {
    for (let i = 0; i < lines.length && unified.length < MAX_LINES; i++) {
      const l = lines[i];
      if (/^(?:diff --git|index |--- |\+\+\+ |\\ No newline)/.test(l)) continue;
      const hm = l.match(/^@@\s+-(\d+)(?:,\d+)?\s+\+(\d+)(?:,\d+)?\s+@@(.*)$/);
      if (hm) { o = Number(hm[1]) || 1; n = Number(hm[2]) || 1; unified.push({ kind: 'hunk', t: l }); continue; }
      if (l[0] === '+') { add++; unified.push({ kind: 'add', o: '', n: String(n++), s: '+', t: l.slice(1) }); }
      else if (l[0] === '-') { del++; unified.push({ kind: 'del', o: String(o++), n: '', s: '-', t: l.slice(1) }); }
      else if (l.length || unified.length) { unified.push({ kind: 'ctx', o: String(o++), n: String(n++), s: ' ', t: l[0] === ' ' ? l.slice(1) : l }); }
    }
  }

  // Pair adjacent del/add blocks for Split side-by-side view
  const split = [];
  for (let i = 0; i < unified.length; ) {
    const r = unified[i];
    if (r.kind === 'hunk') { split.push({ kind: 'hunk', t: r.t }); i++; continue; }
    if (r.kind === 'ctx') { split.push({ kind: 'pair', lo: r.o, lt: r.t, lk: 'ctx', rn: r.n, rt: r.t, rk: 'ctx' }); i++; continue; }
    const dels = [], adds = [];
    while (i < unified.length && (unified[i].kind === 'del' || unified[i].kind === 'add')) {
      if (unified[i].kind === 'del') dels.push(unified[i]); else adds.push(unified[i]);
      i++;
    }
    const maxLen = Math.max(dels.length, adds.length);
    for (let k = 0; k < maxLen; k++) {
      const d = dels[k], a = adds[k];
      split.push({
        kind: 'pair',
        lo: d ? d.o : '', lt: d ? d.t : '', lk: d ? 'del' : 'empty',
        rn: a ? a.n : '', rt: a ? a.t : '', rk: a ? 'add' : 'empty',
      });
    }
  }
  return { unified, split, add, del, truncated: lines.length > MAX_LINES };
}

export function renderGitDiffHtml({ filePath = '', data = {}, theme = 'dark', lang = 'en' } = {}) {
  const isLight = String(theme).toLowerCase() === 'light';
  const isZh = String(lang || '').toLowerCase().startsWith('zh');
  const L = isZh
    ? { unified: '合并视图', split: '左右对比', refresh: '刷新', empty: '无文本差异', binary: '二进制文件无法预览差异', newFile: '新文件' }
    : { unified: 'Unified', split: 'Split', refresh: 'Refresh', empty: 'No text diff', binary: 'Binary file cannot preview diff', newFile: 'New File' };

  const rawText = data.isNewFile ? String(data.content || '') : String(data.diff || '');
  const hasErr = !data.ok;
  const parsed = !hasErr && !data.isBinary && rawText.trim() ? parseUnifiedToRows(rawText, Boolean(data.isNewFile)) : null;

  let uniHtml = '', splHtml = '';
  if (parsed) {
    uniHtml = parsed.unified.map((r) => r.kind === 'hunk'
      ? `<div class="u-hunk">${escHtml(r.t)}</div>`
      : `<div class="u-row is-${r.kind}"><span class="ln">${escHtml(r.o)}</span><span class="ln">${escHtml(r.n)}</span><span class="sg">${escHtml(r.s)}</span><span class="cd">${escHtml(r.t || ' ')}</span></div>`
    ).join('');
    splHtml = parsed.split.map((r) => r.kind === 'hunk'
      ? `<div class="u-hunk">${escHtml(r.t)}</div>`
      : `<div class="s-row"><div class="s-cell is-${r.lk}"><span class="ln">${escHtml(r.lo)}</span><span class="cd">${escHtml(r.lt || ' ')}</span></div><div class="s-cell is-${r.rk}"><span class="ln">${escHtml(r.rn)}</span><span class="cd">${escHtml(r.rt || ' ')}</span></div></div>`
    ).join('');
  }

  const bodyHtml = hasErr
    ? `<div class="empty">${escHtml(data.error || L.empty)}</div>`
    : data.isBinary
      ? `<div class="empty">${escHtml(L.binary)}</div>`
      : !parsed
        ? `<div class="empty">${escHtml(L.empty)}</div>`
        : `<div class="v-uni">${uniHtml}</div><div class="v-spl">${splHtml}</div>`;

  const bg = isLight ? '#f8fafc' : '#12151d';
  const hdBg = isLight ? '#ffffff' : '#181c26';
  const fg = isLight ? '#0f172a' : '#e5e7eb';
  const muted = isLight ? '#64748b' : '#94a3b8';
  const bd = isLight ? 'rgba(15,23,42,.12)' : 'rgba(255,255,255,.1)';
  const addBg = isLight ? 'rgba(34,197,94,.16)' : 'rgba(34,197,94,.15)';
  const delBg = isLight ? 'rgba(239,68,68,.15)' : 'rgba(239,68,68,.16)';
  const hunkBg = isLight ? 'rgba(99,102,241,.12)' : 'rgba(99,102,241,.18)';
  const hunkFg = isLight ? '#4338ca' : '#c7d2fe';
  const empBg = isLight ? 'rgba(148,163,184,.08)' : 'rgba(148,163,184,.05)';

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escHtml(filePath)}</title><style>
*{box-sizing:border-box}html,body{margin:0;padding:0;height:100%;background:${bg};color:${fg};font:12.5px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
body{display:flex;flex-direction:column;overflow:hidden}
.hd{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 12px;background:${hdBg};border-bottom:1px solid ${bd};flex-shrink:0}
.fp{font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.hr{display:flex;align-items:center;gap:6px;flex-shrink:0}
.st{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;display:inline-flex;gap:6px;margin-right:4px}
.st .a{color:#22c55e;font-weight:600}.st .d{color:#ef4444;font-weight:600}
.seg{display:inline-flex;border:1px solid ${bd};border-radius:7px;overflow:hidden}
.btn{border:0;background:transparent;color:${muted};font:11.5px/1 inherit;padding:5px 9px;cursor:pointer}
.btn:hover{color:${fg}}.btn.on{background:${hunkBg};color:${hunkFg};font-weight:600}
.rbtn{border:1px solid ${bd};border-radius:7px;background:transparent;color:${fg};font:11.5px/1 inherit;padding:5px 9px;cursor:pointer}
.main{flex:1;overflow:auto;font-family:ui-monospace,Consolas,monospace;font-size:12px;line-height:1.55;padding:4px 0}
body[data-view="unified"] .v-spl,body[data-view="split"] .v-uni{display:none}
.u-hunk{padding:4px 12px;margin:2px 0;background:${hunkBg};color:${hunkFg};font-weight:500}
.u-row{display:grid;grid-template-columns:42px 42px 16px 1fr;padding:0 10px}
.u-row.is-add,.s-cell.is-add{background:${addBg}}.u-row.is-del,.s-cell.is-del{background:${delBg}}.s-cell.is-empty{background:${empBg}}
.s-row{display:grid;grid-template-columns:1fr 1fr;border-bottom:1px solid transparent}
.s-cell{display:grid;grid-template-columns:40px 1fr;padding:0 8px;min-width:0;border-right:1px solid ${bd}}
.s-cell:last-child{border-right:0}
.ln{color:${muted};text-align:right;padding-right:8px;user-select:none;font-size:11px}
.sg{text-align:center;user-select:none;font-weight:700}
.cd{white-space:pre-wrap;word-break:break-word}
.empty{padding:36px 16px;text-align:center;color:${muted}}
</style></head><body data-view="unified">
<div class="hd"><span class="fp" title="${escHtml(filePath)}">${escHtml(filePath)}${data.isNewFile ? ` · ${escHtml(L.newFile)}` : ''}</span><div class="hr">${parsed ? `<span class="st"><span class="a">+${parsed.add}</span><span class="d">-${parsed.del}</span></span><span class="seg"><button type="button" class="btn on" id="bu">${escHtml(L.unified)}</button><button type="button" class="btn" id="bs">${escHtml(L.split)}</button></span>` : ''}<button type="button" class="rbtn" id="br">${escHtml(L.refresh)}</button></div></div>
<div class="main">${bodyHtml}</div>
<script>(function(){var u=document.getElementById('bu'),s=document.getElementById('bs'),r=document.getElementById('br');function set(v){document.body.setAttribute('data-view',v);if(u)u.className=v==='unified'?'btn on':'btn';if(s)s.className=v==='split'?'btn on':'btn';}if(u)u.onclick=function(){set('unified');};if(s)s.onclick=function(){set('split');};if(r)r.onclick=function(){location.reload();};})();</script>
</body></html>`;
}
