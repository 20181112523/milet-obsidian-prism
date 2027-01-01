// Composer Top Git Branch Bar (Ch6 inlineDiff, 0 DOM/CSS/RPC when 'off').
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const H = G.__agPrismComposerGitBarHelpers || (typeof require === 'function' ? require('./composer-git-bar-helpers.js') : null);
  if (!H) return;
  const {
    SID, BAR_ATTR, POP_ID, RESCUE_TAG, I18N, CSS,
    formatBranchLabel, statusCodeLabel, pickDefaultTargetBranch, getDefaultQuickPrompts, parseCustomPrompts, normPathKey, pathToFileUri, resolveLocale, mkIcon,
    buildCommitPrompt, buildMergePrompt, buildRescuePrompt,
  } = H;

  const B = `[${BAR_ATTR}="1"]`;
  const NATIVE_HDR_SEL = '[data-testid="new-chat-header"],[data-testid="new-conversation-header"],[data-testid="composer-context-bar"],[data-testid="workspace-selector-trigger"],[data-testid="branch-selector-trigger"]';
  const STREAM_STOP_SEL = '[data-testid="stop-button"],[data-testid="cancel-button"],button[aria-label*="Stop generating" i],button[aria-label*="Stop response" i]';
  const isFn = (v) => typeof v === 'function';

  async function copyText(doc, win, str) {
    if (!str) return false;
    try { if (win?.navigator?.clipboard?.writeText) { await win.navigator.clipboard.writeText(str); return true; } } catch {}
    try {
      const ta = doc.createElement('textarea'); ta.value = str; ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      doc.body.appendChild(ta); ta.select(); const ok = doc.execCommand?.('copy'); ta.remove(); return Boolean(ok);
    } catch { return false; }
  }

  function getComposerEditor(doc) {
    return doc?.querySelector?.('[data-testid="agent-input-box"] [contenteditable="true"]') || doc?.querySelector?.('[aria-label="Message input"]');
  }

  function insertComposerPrompt(doc, win, text) {
    const ed = getComposerEditor(doc);
    if (!ed || !text) return false;
    try { (win?.__agPrismStrictInputFocus || G.__agPrismStrictInputFocus)?.allowReturnFocus?.(doc, ed, 320); } catch {}
    try { ed.focus(); } catch {}
    const EvC = win?.Event || G.Event;
    try {
      const sel = doc?.getSelection?.() || win?.getSelection?.();
      if (sel && isFn(doc?.createRange)) {
        const r = doc.createRange();
        r.selectNodeContents(ed);
        r.collapse(false);
        sel.removeAllRanges();
        sel.addRange(r);
        if (isFn(EvC)) doc.dispatchEvent(new EvC('selectionchange'));
      }
    } catch {}
    const cur = String(ed.textContent || '');
    const payload = (cur.trim() ? (/\n$/.test(cur) ? '' : '\n') : '') + text;
    try {
      const DT = win?.DataTransfer || G.DataTransfer, CEv = win?.ClipboardEvent || G.ClipboardEvent;
      if (isFn(DT) && isFn(CEv)) {
        const dt = new DT();
        if (isFn(dt.setData)) dt.setData('text/plain', payload);
        const ev = new CEv('paste', { bubbles: true, cancelable: true, clipboardData: dt });
        if (ev.clipboardData !== dt) { try { Object.defineProperty(ev, 'clipboardData', { value: dt, configurable: true }); } catch {} }
        ed.dispatchEvent(ev);
        if (ev.defaultPrevented) return true;
      }
    } catch {}
    try {
      if (isFn(doc?.execCommand)) {
        const lines = payload.split('\n');
        let ok = true;
        for (let i = 0; i < lines.length; i++) {
          if (i > 0 && !doc.execCommand('insertLineBreak', false, '')) { ok = false; break; }
          if (lines[i] && !doc.execCommand('insertText', false, lines[i])) { ok = false; break; }
        }
        if (ok) return true;
      }
    } catch {}
    try { const EV = win?.InputEvent || G.InputEvent; if (isFn(EV)) ed.dispatchEvent(new EV('beforeinput', { inputType: 'insertText', data: payload, bubbles: true, cancelable: true })); return true; } catch { return false; }
  }

  function isConversationStreaming(doc) {
    if (!doc?.querySelector) return false;
    const stopBtn = doc.querySelector(STREAM_STOP_SEL);
    return Boolean(stopBtn && !stopBtn.disabled && !stopBtn.hidden);
  }

  function extractWorkspaceUris(box) {
    if (!box) return [];
    const fk = Object.keys(box).find((k) => k.startsWith('__reactFiber$'));
    for (let f = fk ? box[fk] : null, d = 0; d < 45 && f; d++, f = f.return) {
      const info = f.memoizedProps?.workspaceInfo;
      if (Array.isArray(info?.workspaceUris) && info.workspaceUris.length) return info.workspaceUris.filter((u) => typeof u === 'string' && u.trim());
      if (Array.isArray(info?.workspaceFolders) && info.workspaceFolders.length) return info.workspaceFolders.map((x) => (typeof x === 'string' ? x : (x?.uri || x?.path || ''))).filter(Boolean);
    }
    return [];
  }

  function probeHostServices(doc) {
    const rootEl = doc?.getElementById?.('root') || doc?.body?.firstElementChild;
    if (!rootEl) return { pms: null, router: null, store: null, client: null };
    const fk = Object.keys(rootEl).find((k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$'));
    const raw = fk ? rootEl[fk] : null;
    const start = raw?.current || raw?.stateNode?.current || raw;
    if (!start) return { pms: null, router: null, store: null, client: null };
    let pms = null, router = null, store = null, client = null;
    const seen = new Set(), q = [start];
    for (let i = 0; i < q.length && i < 9000; i++) {
      const f = q[i];
      if (!f || typeof f !== 'object' || seen.has(f)) continue;
      seen.add(f);
      const mp = f.memoizedProps, v = mp?.value;
      if (!store && isFn(v?.store?.getState)) store = v.store;
      if (!pms && v?.core?.projectManagementService) pms = v.core.projectManagementService;
      if (!router && isFn(v?.navigate) && v?.state?.location) router = v;
      if (!router && isFn(mp?.router?.navigate)) router = mp.router;
      if (!client && isFn(v?.deleteCascadeTrajectory)) client = v;
      if (pms && router && store && client) break;
      if (f.child) q.push(f.child);
      if (f.sibling) q.push(f.sibling);
    }
    return { pms, router, store, client };
  }

  function isVisibleEl(el, win) {
    if (!el || el.hidden || el.getAttribute?.('aria-hidden') === 'true') return false;
    try {
      const s = win?.getComputedStyle?.(el);
      if (s && (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0')) return false;
    } catch {}
    return true;
  }

  function hasNativeHeader(card, win) {
    const pane = card?.closest?.('[data-testid="conversation-view"],main,section') || card?.parentElement?.parentElement;
    if (!pane?.querySelectorAll) return false;
    for (const el of pane.querySelectorAll(NATIVE_HDR_SEL)) {
      if (el.closest?.(B) || !isVisibleEl(el, win)) continue;
      return true;
    }
    return false;
  }

  function resolveActiveCascadeId(box, doc, win) {
    if (!box) return '';
    if (box.closest?.('.agy-home')) return '';
    const pane = box.closest?.('[data-tiling-pane],[data-testid="conversation-view"],main,section') || box.parentElement?.parentElement;
    const homeMarker = pane?.querySelector?.('[data-testid="home-greeting"], .agy-home');
    if (homeMarker && isVisibleEl(homeMarker, win)) return '';
    const cv = box.closest?.('[data-cascade-id], [data-testid="conversation-view"]');
    const directId = String(cv?.getAttribute?.('data-cascade-id') || '').trim();
    if (directId && directId !== 'conversation') return directId;
    const tilingPane = box.closest?.('[data-tiling-pane]');
    if (tilingPane) {
      const paneId = String(tilingPane.querySelector?.('[data-cascade-id]')?.getAttribute?.('data-cascade-id') || '').trim();
      if (paneId && paneId !== 'conversation') return paneId;
      return '';
    }
    const pathMatch = String(win?.location?.pathname || '').match(/\/c\/([0-9a-zA-Z_-]{8,64})/);
    if (pathMatch && pathMatch[1]) return pathMatch[1];
    const ls = win?.__agPrismHostLsBridge || G.__agPrismHostLsBridge;
    const lsCid = isFn(ls?.readCascadeId) ? String(ls.readCascadeId(box) || '').trim() : '';
    if (lsCid && lsCid !== 'conversation') return lsCid;
    return '';
  }

  function createComposerGitBarController(opts = {}) {
    const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
    const win = opts.win || (typeof window !== 'undefined' ? window : null);
    let enabled = opts.composerGitBar === 'on' || opts.composerGitBar === true;
    let lang = opts.language || 'auto';
    let rawPrompts = opts.composerGitPrompts;
    let customPrompts = parseCustomPrompts(rawPrompts, resolveLocale(lang, win));
    let dead = false, ac = null, mo = null, tm = 0;
    let lastKey = '', lastAt = 0, lastRenderSig = '', inflight = null, state = null, statusState = null;
    let popEl = null, popTrigger = null, popKind = '', rescueState = null;
    const originCache = new Map();
    const popCache = new Map();
    const getPopCache = (k, ttlMs = 15000) => { const e = popCache.get(k); return e && Date.now() - e.at < ttlMs ? e.val : null; };
    const setPopCache = (k, val) => { popCache.set(k, { at: Date.now(), val }); };
    const mkSkel = (n = 3) => {
      const box = mk('div'); box.style.cssText = 'display:flex;flex-direction:column;gap:8px;padding:6px 2px';
      for (let i = 0; i < n; i++) { const s = mk('div', 'gp-skel'); s.style.width = `${i === 0 ? 85 : i === 1 ? 68 : 54}%`; box.appendChild(s); }
      return box;
    };

    const loc = () => resolveLocale(lang, win);
    const txt = (i) => (I18N[loc()] || I18N.en).split('|')[i] || '';
    const mk = (tag, cls, text) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };
    const callRpc = (action, payload) => {
      const br = opts.callDock || win?.__agPrismDockBridges?.callDock || G.__agPrismDockBridges?.callDock;
      return isFn(br) ? br(action, payload, win) : Promise.resolve({ ok: false, error: 'Bridge unavailable' });
    };

    function isRescuingActive(git) {
      if (!git?.operation) { rescueState = null; return false; }
      if (String(getComposerEditor(doc)?.textContent || '').includes(RESCUE_TAG)) return true;
      if (!rescueState || rescueState.op !== git.operation || normPathKey(rescueState.root) !== normPathKey(git.gitRootPath || git.path)) return false;
      if (isConversationStreaming(doc) || Date.now() - rescueState.at < 8000) return true;
      rescueState = null;
      return false;
    }

    async function fetchOriginBranch() {
      const ls = win?.__agPrismHostLsBridge || G.__agPrismHostLsBridge;
      const cid = ls?.readCascadeId?.() || (String(win?.location?.pathname || '').match(/^\/c\/([0-9a-zA-Z_-]{8,64})/) || [])[1] || '';
      if (!cid) return '';
      if (originCache.has(cid)) return originCache.get(cid);
      if (!isFn(ls?.callLs)) return '';
      try {
        const res = await ls.callLs('getCascadeTrajectory', { cascadeId: cid });
        const ws = res?.trajectory?.metadata?.workspaces || res?.metadata?.workspaces || [];
        const b = String(ws.find((w) => w?.branchName)?.branchName || '').trim();
        if (originCache.size >= 32) originCache.delete(originCache.keys().next().value);
        originCache.set(cid, b); return b;
      } catch { return ''; }
    }

    const ensureStyle = () => { if (doc?.head && !doc.getElementById(SID)) { const s = mk('style', '', CSS); s.id = SID; doc.head.appendChild(s); } };
    const closePopover = () => {
      if (popEl) { try { popEl.remove(); } catch {} popEl = null; }
      if (popTrigger) { try { popTrigger.setAttribute('aria-expanded', 'false'); } catch {} popTrigger = null; }
      popKind = '';
    };

    function openCard(anchor, kind, iconName, titleText, extraRight) {
      if (popEl && popKind === kind) { closePopover(); return null; }
      closePopover();
      popTrigger = anchor; popKind = kind; anchor.setAttribute('aria-expanded', 'true');
      const pop = mk('div'); pop.id = POP_ID; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', titleText);
      const hd = mk('div', 'gp-hd'), ht = mk('span', 'gp-ht'), hr = mk('span', 'gp-hr'), badge = mk('span', 'gp-st', '');
      ht.append(mkIcon(doc, iconName, 15), mk('span', '', titleText)); badge.style.display = 'none';
      hr.appendChild(badge); if (extraRight) hr.appendChild(extraRight);
      hd.append(ht, hr);
      const card = mk('div', 'gp-card'); card.appendChild(mkSkel(3));
      pop.append(hd, card); doc.body.appendChild(pop);
      if (win) {
        const r = anchor.getBoundingClientRect(), cardEl = anchor.closest?.('.surface-composer') || anchor.closest?.('.surface-composer-card');
        const topEdge = cardEl ? Math.min(r.top, cardEl.getBoundingClientRect().top) : r.top;
        const vw = win.innerWidth || 1280, vh = win.innerHeight || 800, pw = Math.min(380, vw - 24);
        pop.style.left = `${Math.round(Math.max(12, Math.min(r.left + r.width / 2 - pw / 2, vw - pw - 12)))}px`;
        pop.style.bottom = `${Math.round(Math.max(12, vh - topEdge + 12))}px`;
      }
      popEl = pop; return { pop, card, badge };
    }

    function openDirtyPopover(anchor, git) {
      const refBtn = mk('button', 'gp-btn', txt(7)); refBtn.type = 'button';
      const ui = openCard(anchor, 'd', 'files', txt(16), refBtn);
      if (!ui) return;
      const draw = (res) => {
        if (popEl !== ui.pop) return;
        ui.card.textContent = '';
        if (res?.ok) { statusState = res; syncDirtyBadgeInPlace(); }
        const files = res?.ok && Array.isArray(res.files) ? res.files : [];
        const parts = [];
        if (res?.conflicted) parts.push(`${txt(45)}:${res.conflicted}`);
        if (res?.staged) parts.push(`+${res.staged}`);
        if (res?.modified) parts.push(`${txt(40)}:${res.modified}`);
        if (res?.untracked) parts.push(`${txt(41)}:${res.untracked}`);
        if (parts.length) { ui.badge.textContent = parts.join(' '); if (res.conflicted) ui.badge.setAttribute('data-diff', '1'); else ui.badge.removeAttribute('data-diff'); ui.badge.style.display = ''; }
        else ui.badge.style.display = 'none';
        if (!files.length) { ui.card.appendChild(mk('div', 'gp-empty', txt(17))); return; }
        const repoRoot = String(git.gitRootPath || git.path || '').replace(/[\\/]+$/, '');
        const omni = win?.__agPrismOmni || G.__agPrismOmni;
        const openInPreview = (relPath) => {
          const absPath = repoRoot ? `${repoRoot}/${String(relPath || '').replace(/^[\\/]+/, '')}` : relPath;
          if (isFn(omni?.openFile)) {
            closePopover();
            void omni.openFile(absPath, { mode: 'workbench', rawUri: pathToFileUri(absPath) });
            return true;
          }
          return false;
        };
        for (const f of files) {
          const row = mk('div', 'gp-fr');
          const c = f.code || 'M';
          const code = mk('span', 'gp-fc', statusCodeLabel(c, txt));
          code.setAttribute('data-c', c); code.title = `${statusCodeLabel(c, txt)} (${f.status || c})`;
          const fp = mk('button', 'gp-fp', f.path); fp.type = 'button'; fp.title = f.path;
          fp.addEventListener('click', () => {
            if (c !== 'D' && openInPreview(f.path)) return;
            void copyText(doc, win, f.path).then((ok) => {
              if (ok) { fp.textContent = `${txt(9)}: ${f.path}`; setTimeout(() => { if (popEl === ui.pop) fp.textContent = f.path; }, 900); }
            });
          });
          const viewBtn = mk('button', 'gp-btn', txt(18)); viewBtn.type = 'button';
          viewBtn.setAttribute('data-testid', 'ag-prism-git-file-view-btn');
          if (c === 'D' || !isFn(omni?.openFile)) viewBtn.disabled = true;
          viewBtn.addEventListener('click', (e) => { e.stopPropagation(); openInPreview(f.path); });
          const diffBtn = mk('button', 'gp-btn', 'Diff'); diffBtn.type = 'button';
          diffBtn.setAttribute('data-testid', 'ag-prism-git-file-diff-btn');
          if (!isFn(omni?.openGitDiff) || !repoRoot) diffBtn.disabled = true;
          diffBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            closePopover();
            void omni.openGitDiff(repoRoot, f.path, { untracked: Boolean(f.untracked) });
          });
          row.append(code, fp, viewBtn, diffBtn); ui.card.appendChild(row);
        }
      };
      const load = (force) => {
        if (!force && statusState?.ok) draw(statusState);
        else { ui.card.textContent = ''; ui.card.appendChild(mkSkel(3)); }
        void callRpc('git-status', { workspacePath: git.path, force }).then(draw).catch(() => { if (popEl === ui.pop) { ui.card.textContent = ''; ui.card.appendChild(mk('div', 'gp-empty', txt(17))); } });
      };
      refBtn.addEventListener('click', () => { void refreshContext(true); load(true); });
      load(false);
    }

    function openOriginPopover(anchor, git) {
      const ui = openCard(anchor, 'o', 'history', txt(1));
      if (!ui) return;
      void fetchOriginBranch().then((originBr) => {
        if (popEl !== ui.pop) return;
        ui.card.textContent = '';
        const liveBr = formatBranchLabel(git), same = Boolean(originBr && liveBr && originBr === liveBr);
        if (originBr) { ui.badge.textContent = same ? txt(4) : txt(5); if (!same) ui.badge.setAttribute('data-diff', '1'); ui.badge.style.display = ''; }
        const addKv = (k, v, canCopy) => {
          const row = mk('div', 'gp-kv'), val = mk('button', 'gp-v', v);
          val.type = 'button'; val.title = canCopy ? `${v} (${txt(8)})` : v;
          if (canCopy) val.addEventListener('click', () => { void copyText(doc, win, v).then((ok) => { if (ok) { val.textContent = txt(9); setTimeout(() => { if (popEl === ui.pop) val.textContent = v; }, 900); } }); });
          row.append(mk('span', 'gp-k', k), val); ui.card.appendChild(row);
        };
        addKv(txt(2), originBr || txt(6), Boolean(originBr));
        addKv(txt(3), liveBr || '-', Boolean(liveBr));
      });
    }

    function openLogPopover(anchor, git) {
      const ui = openCard(anchor, 'l', 'commit', txt(10));
      if (!ui) return;
      const br = formatBranchLabel(git), cKey = `log:${git.path}`;
      if (br) { ui.badge.textContent = br; ui.badge.style.display = ''; }
      const draw = (res) => {
        if (popEl !== ui.pop) return;
        ui.card.textContent = '';
        const list = res?.ok && Array.isArray(res.commits) ? res.commits : [];
        if (!list.length) { ui.card.appendChild(mk('div', 'gp-empty', txt(11))); return; }
        for (const c of list) {
          const row = mk('button', 'gp-cm'), shaEl = mk('span', 'gp-sha', c.sha);
          row.type = 'button'; row.title = `${c.sha} ${c.subject}`;
          row.append(shaEl, mk('span', 'gp-sub', c.subject), mk('span', 'gp-tm', c.relTime));
          row.addEventListener('click', () => { void copyText(doc, win, c.sha).then((ok) => { if (ok) { shaEl.textContent = txt(9); setTimeout(() => { if (popEl === ui.pop) shaEl.textContent = c.sha; }, 900); } }); });
          ui.card.appendChild(row);
        }
      };
      const cached = getPopCache(cKey);
      if (cached) draw(cached);
      void callRpc('git-log', { workspacePath: git.path, limit: 8 }).then((res) => { if (res?.ok) setPopCache(cKey, res); draw(res); })
        .catch(() => { if (!cached && popEl === ui.pop) { ui.card.textContent = ''; ui.card.appendChild(mk('div', 'gp-empty', txt(11))); } });
    }

    function openMergePopover(anchor, git) {
      const ui = openCard(anchor, 'm', 'merge', txt(12));
      if (!ui) return;
      const curBr = formatBranchLabel(git), cKey = `br:${git.path}`;
      const renderMerge = (res) => {
        if (popEl !== ui.pop) return;
        ui.card.textContent = '';
        const rawList = res?.ok && Array.isArray(res.branches) ? res.branches : [];
        const byName = new Map(rawList.map((b) => [b.name, b]));
        if (curBr && !byName.has(curBr)) byName.set(curBr, { name: curBr, isCurrent: true, worktreePath: git.gitRootPath || git.path, isOtherWorktree: false });
        const branches = [...byName.values()];

        let srcVal = curBr || branches[0]?.name || '';
        let tgtVal = pickDefaultTargetBranch(branches, srcVal);
        let pickingSlot = ''; // '' | 's' | 't'

        const stage = mk('div', 'gp-mg-stage');
        ui.card.appendChild(stage);

        const drawStage = () => {
          stage.textContent = '';
          if (pickingSlot) {
            const top = mk('div', 'gp-mg-lbl');
            const backBtn = mk('button', 'gp-btn', `← ${pickingSlot === 's' ? txt(13) : txt(14)}`); backBtn.type = 'button';
            backBtn.addEventListener('click', () => { pickingSlot = ''; drawStage(); });
            top.append(backBtn, mk('span', '', String(branches.length)));
            const inp = mk('input', 'gp-br-in'); inp.type = 'text'; inp.placeholder = txt(34);
            const listEl = mk('div', 'gp-br-list');
            const drawList = () => {
              listEl.textContent = '';
              const q = inp.value.trim().toLowerCase(), cur = pickingSlot === 's' ? srcVal : tgtVal;
              for (const b of branches) {
                if (q && !b.name.toLowerCase().includes(q)) continue;
                const opt = mk('button', 'gp-br-opt' + (b.name === cur ? ' is-cur' : '')); opt.type = 'button';
                opt.appendChild(mk('span', 'gp-sub', b.name));
                if (b.isOtherWorktree) opt.appendChild(mk('span', 'gp-wt-pill', `WT:${b.worktreeName || 'wt'}`));
                opt.addEventListener('click', () => {
                  if (pickingSlot === 's') srcVal = b.name; else tgtVal = b.name;
                  pickingSlot = ''; drawStage();
                });
                listEl.appendChild(opt);
              }
            };
            inp.addEventListener('input', drawList);
            drawList();
            stage.append(top, inp, listEl);
            setTimeout(() => { try { inp.focus(); } catch {} }, 10);
            return;
          }

          const sb = byName.get(srcVal), tb = byName.get(tgtVal);
          const mkSlotCard = (slot, labelText, val, bInfo, testId) => {
            const box = mk('div', 'gp-mg-box');
            const lbl = mk('div', 'gp-mg-lbl'); lbl.appendChild(mk('span', '', labelText));
            if (bInfo?.isOtherWorktree) lbl.appendChild(mk('span', 'gp-wt-pill', `WT: ${bInfo.worktreeName || 'wt'}`));
            const btn = mk('button', 'gp-br-btn'); btn.type = 'button'; btn.setAttribute('data-testid', testId);
            const chev = mk('span', '', '▾'); chev.style.opacity = '.6';
            btn.append(mk('span', 'gp-br-val', val || '-'), chev);
            btn.addEventListener('click', () => { pickingSlot = slot; drawStage(); });
            box.append(lbl, btn);
            return box;
          };

          const mid = mk('div', 'gp-br-mid');
          const swapBtn = mk('button', 'gp-btn'); swapBtn.type = 'button'; swapBtn.style.cssText = 'display:inline-flex;align-items:center;gap:4px';
          swapBtn.append(mkIcon(doc, 'swap', 13), mk('span', '', txt(32)));
          swapBtn.addEventListener('click', () => { const tmp = srcVal; srcVal = tgtVal; tgtVal = tmp; drawStage(); });
          mid.appendChild(swapBtn);

          const warnEl = mk('div', 'gp-warn');
          const same = !srcVal || !tgtVal || srcVal === tgtVal;
          if (same) warnEl.textContent = txt(20);
          else if (sb?.isOtherWorktree || tb?.isOtherWorktree) warnEl.textContent = txt(21);
          else warnEl.style.display = 'none';

          const runBtn = mk('button', 'gp-btn-pri', txt(19)); runBtn.type = 'button'; runBtn.setAttribute('data-testid', 'ag-prism-git-merge-confirm');
          runBtn.disabled = same;
          runBtn.addEventListener('click', () => {
            if (same) return;
            closePopover();
            insertComposerPrompt(doc, win, buildMergePrompt({
              source: srcVal, target: tgtVal, sourceWt: sb?.worktreePath || '', targetWt: tb?.worktreePath || '',
              currentRoot: git.gitRootPath || git.path || '', isZh: loc().startsWith('zh'),
            }));
          });

          stage.append(
            mkSlotCard('s', txt(13), srcVal, sb, 'ag-prism-git-merge-source'),
            mid,
            mkSlotCard('t', txt(14), tgtVal, tb, 'ag-prism-git-merge-target'),
            warnEl,
            runBtn
          );
        };
        drawStage();
      };

      const cached = getPopCache(cKey);
      if (cached) renderMerge(cached);
      void callRpc('git-branches', { workspacePath: git.path }).then((res) => {
        if (res?.ok) setPopCache(cKey, res);
        if (!cached) renderMerge(res);
      }).catch(() => { if (!cached && popEl === ui.pop) { ui.card.textContent = ''; ui.card.appendChild(mk('div', 'gp-empty', txt(11))); } });
    }

    async function startNewChatForWorktree(wt, currentGit) {
      const { pms, router } = probeHostServices(doc);
      const wtUri = pathToFileUri(wt.path);
      let projectId = '';
      try { projectId = new URLSearchParams(win?.location?.search || '').get('project') || ''; } catch {}
      if (!projectId && pms?.projectsStateProvider?.getState) {
        const curKey = normPathKey(currentGit?.gitRootPath || currentGit?.path || ''), wtKey = normPathKey(wt.path);
        for (const entry of pms.projectsStateProvider.getState() || []) {
          const res = entry?.project?.projectResources?.resources || [];
          const hit = res.some((r) => {
            const u = r?.type?.case === 'folderUri' ? r.type.value : r?.type?.case === 'gitFolder' ? r.type.value?.folderUri : r?.folderUri || r?.uri || '';
            const k = normPathKey(u); return k && (k === curKey || k === wtKey);
          });
          if (hit && entry?.project?.id) { projectId = entry.project.id; break; }
        }
      }
      closePopover();
      if (isFn(router?.navigate)) {
        try {
          await router.navigate({
            to: '/',
            search: (prev) => {
              const next = { ...(prev && typeof prev === 'object' ? prev : {}) };
              delete next.cascadeId; delete next.focused; delete next.tab; delete next.q;
              if (projectId) next.project = projectId;
              if (wtUri) next.ws = wtUri;
              return next;
            },
          });
          return;
        } catch {}
      }
      const btn = doc?.querySelector?.('[data-testid="new-conversation-button"]');
      if (btn && isFn(btn.click)) btn.click();
    }

    function openWorktreesPopover(anchor, git) {
      const ui = openCard(anchor, 'w', 'worktree', txt(24));
      if (!ui) return;
      const ls = win?.__agPrismHostLsBridge || G.__agPrismHostLsBridge;
      const loadWts = () => {
        ui.card.textContent = ''; ui.card.appendChild(mk('div', 'gp-empty', txt(0)));
        const { router, store, client } = probeHostServices(doc);
        const stSnap = (() => { try { return store?.getState?.(); } catch { return null; } })();
        const storeSums = stSnap?.trajectorySummaries?.summaries || stSnap?.conversation?.summaries || null;
        const trajP = storeSums ? Promise.resolve({ trajectorySummaries: storeSums })
          : (isFn(ls?.callLs) ? ls.callLs('getAllCascadeTrajectories', {}).catch(() => null) : Promise.resolve(null));
        void Promise.all([callRpc('git-worktrees', { workspacePath: git.path }), trajP]).then(([wtRes, trajRes]) => {
          if (popEl !== ui.pop) return;
          ui.card.textContent = '';
          const allWts = wtRes?.ok && Array.isArray(wtRes.worktrees) ? wtRes.worktrees : [];
          const mainRootKey = normPathKey(allWts.find((w) => w.isMain)?.path || git.gitRootPath || git.path);
          const wts = allWts.filter((w) => !w.isMain);
          if (!wts.length) { ui.badge.style.display = 'none'; ui.card.appendChild(mk('div', 'gp-empty', txt(25))); return; }
          ui.badge.textContent = String(wts.length); ui.badge.style.display = '';

          const wtKeySet = new Set(wts.map((w) => normPathKey(w.path)));
          const wtKeyByBranch = new Map();
          for (const w of wts) { if (w.branch) wtKeyByBranch.set(w.branch, normPathKey(w.path)); }

          const tasksByWt = new Map();
          const addTask = (wtKey, task) => {
            if (!wtKey) return;
            let list = tasksByWt.get(wtKey);
            if (!list) { list = []; tasksByWt.set(wtKey, list); }
            if (!list.some((x) => x.id === task.id)) list.push(task);
          };
          const rawMap = trajRes?.trajectorySummaries;
          const entries = Array.isArray(rawMap) ? rawMap.map((s) => [s?.cascadeId || s?.id || '', s]) : (rawMap && typeof rawMap === 'object' ? Object.entries(rawMap) : []);
          for (const [cid, sum] of entries) {
            if (!cid || !sum || typeof sum !== 'object' || sum.deleted) continue;
            const wsList = sum.workspaces || sum.trajectoryMetadata?.workspaces || [];
            const st = String(sum.status || sum.runState || '');
            const title = String(sum.annotations?.title || sum.summary || sum.title || cid.slice(0, 8));
            const task = { id: cid, title, running: /RUNNING|PENDING|IN_PROGRESS/i.test(st), waiting: /WAITING/i.test(st), steps: Number(sum.stepCount || 0) || 0, mod: String(sum.lastModifiedTime || sum.updateTime || '') };
            let matchedPath = false;
            const singleUris = [sum.workspaceUri, sum.workspacePath, sum.worktreePath, sum.trajectoryMetadata?.workspaceUri];
            for (const u of singleUris) {
              const k = normPathKey(u);
              if (k && wtKeySet.has(k)) { addTask(k, task); matchedPath = true; }
            }
            for (const w of Array.isArray(wsList) ? wsList : []) {
              const uris = typeof w === 'string' ? [w] : [w?.workspaceFolderAbsoluteUri, w?.gitRootAbsoluteUri, w?.worktreePath, w?.gitWorktreeUri, w?.uri, w?.path];
              for (const u of uris) {
                const k = normPathKey(u);
                if (k && wtKeySet.has(k)) { addTask(k, task); matchedPath = true; }
              }
              if (!matchedPath && w && typeof w === 'object' && w.branchName && wtKeyByBranch.has(w.branchName)) {
                const belongsRepo = uris.some((u) => { const k = normPathKey(u); return k && (k === mainRootKey || wtKeySet.has(k)); });
                if (belongsRepo) addTask(wtKeyByBranch.get(w.branchName), task);
              }
            }
          }

          for (const wt of wts) {
            const box = mk('div', 'gp-wt'), top = mk('div', 'gp-wt-top');
            const label = wt.branch || (wt.head ? `detached @${wt.head}` : wt.name);
            const nameEl = mk('span', 'gp-wt-n', `${wt.name} · ${label}`); nameEl.title = wt.path;
            const newBtn = mk('button', 'gp-btn', `+ ${txt(26)}`); newBtn.type = 'button';
            newBtn.setAttribute('data-testid', 'ag-prism-git-wt-new-chat');
            newBtn.addEventListener('click', () => { void startNewChatForWorktree(wt, git); });

            const tasks = (tasksByWt.get(normPathKey(wt.path)) || []).sort((a, b) => (b.running ? 1 : 0) - (a.running ? 1 : 0) || b.mod.localeCompare(a.mod));
            const delBtn = mk('button', 'gp-btn-danger', txt(35)); delBtn.type = 'button';
            delBtn.setAttribute('data-testid', 'ag-prism-git-wt-del-btn');
            if (wt.isCurrent) { delBtn.disabled = true; delBtn.title = txt(36); }
            let cfmEl = null;
            delBtn.addEventListener('click', () => {
              if (wt.isCurrent || cfmEl) return;
              cfmEl = mk('div', 'gp-wt-cfm');
              const msg = mk('span', '', txt(46).replace('{n}', String(tasks.length)));
              const btns = mk('span', 'gp-hr');
              const noB = mk('button', 'gp-btn', txt(48)); noB.type = 'button';
              const yesB = mk('button', 'gp-btn-danger', txt(47)); yesB.type = 'button';
              noB.addEventListener('click', () => { if (cfmEl) { cfmEl.remove(); cfmEl = null; } });
              yesB.addEventListener('click', async () => {
                yesB.disabled = true; noB.disabled = true;
                if (tasks.length) {
                  await Promise.all(tasks.map((tk) => (
                    isFn(client?.deleteCascadeTrajectory) ? Promise.resolve(client.deleteCascadeTrajectory(tk.id)).catch(() => null)
                      : (isFn(ls?.callLs) ? ls.callLs('deleteCascadeTrajectory', { cascadeId: tk.id }).catch(() => null) : Promise.resolve(null))
                  )));
                }
                const rmRes = await callRpc('git-worktree-remove', { workspacePath: git.path, worktreePath: wt.path, force: true });
                if (popEl !== ui.pop) return;
                if (rmRes?.ok) { loadWts(); }
                else { yesB.disabled = false; noB.disabled = false; msg.textContent = rmRes?.error || rmRes?.code || 'Failed'; }
              });
              btns.append(noB, yesB); cfmEl.append(msg, btns); box.appendChild(cfmEl);
            });

            top.append(nameEl, newBtn, delBtn); box.appendChild(top);

            const runCnt = tasks.filter((t) => t.running || t.waiting).length, doneCnt = tasks.length - runCnt;
            const metaLine = mk('div', 'gp-kv'); metaLine.style.padding = '0';
            metaLine.append(mk('span', 'gp-k', tasks.length ? `${txt(27)} ${runCnt} · ${txt(28)} ${doneCnt}` : txt(29)), mk('span', 'gp-k', wt.dirtyCount > 0 ? `${wt.dirtyCount}Δ` : ''));
            box.appendChild(metaLine);

            if (tasks.length) {
              const bar = mk('div', 'gp-wt-bar'), fill = mk('div', 'gp-wt-fill');
              fill.style.width = `${Math.round((doneCnt / tasks.length) * 100)}%`; bar.appendChild(fill); box.appendChild(bar);
              for (const tk of tasks.slice(0, 3)) {
                const tr = mk('button', 'gp-tk'); tr.type = 'button';
                const dot = mk('span', 'gb-dot'); dot.style.background = tk.running ? '#60a5fa' : tk.waiting ? '#f59e0b' : '#4ade80';
                tr.append(dot, mk('span', 'gp-sub', tk.title), mk('span', 'gp-tm', tk.steps ? `${tk.steps}s` : ''));
                tr.addEventListener('click', () => {
                  closePopover();
                  if (isFn(router?.navigate)) { try { router.navigate({ to: `/c/${tk.id}` }); return; } catch {} }
                  if (win?.location) win.location.pathname = `/c/${tk.id}`;
                });
                box.appendChild(tr);
              }
            }
            ui.card.appendChild(box);
          }
        }).catch(() => { if (popEl === ui.pop) { ui.card.textContent = ''; ui.card.appendChild(mk('div', 'gp-empty', txt(25))); } });
      };
      loadWts();
    }

    function openPromptsPopover(anchor, git) {
      const ui = openCard(anchor, 'p', 'spark', txt(30));
      if (!ui) return;
      ui.card.textContent = '';
      if (customPrompts.length) { ui.badge.textContent = `${customPrompts.length}/16`; ui.badge.style.display = ''; }
      if (!customPrompts.length) {
        const emp = mk('div', 'gp-empty');
        emp.appendChild(mk('span', '', txt(31)));
        const goBtn = mk('button', 'gp-btn-pri', txt(33)); goBtn.type = 'button'; goBtn.style.width = 'auto'; goBtn.style.padding = '5px 14px';
        goBtn.setAttribute('data-testid', 'ag-prism-git-prompts-go-cfg');
        goBtn.addEventListener('click', () => {
          closePopover();
          const shuttle = win?.__agPrismDockShuttle || G.__agPrismDockShuttle;
          if (isFn(shuttle?.open)) {
            shuttle.open({ tab: 'workspace', subTab: 'models', fieldId: 'composerGitPrompts' });
            setTimeout(() => {
              try {
                const host = doc?.querySelector?.('[data-testid="ag-prism-dock-host"]');
                const fold = host?.shadowRoot?.querySelector?.('[data-prism-key="composerGitPrompts"]');
                if (fold && fold.tagName === 'DETAILS') fold.open = true;
              } catch {}
            }, 180);
          } else {
            (win?.__agPrismDock || G.__agPrismDock)?.open?.({ tab: 'workspace', subtab: 'models' });
          }
        });
        emp.appendChild(goBtn); ui.card.appendChild(emp);
        return;
      }
      const brLabel = git ? formatBranchLabel(git) : '';
      const rootPath = git ? (git.gitRootPath || git.path || '') : '';
      for (const item of customPrompts) {
        const row = mk('button', 'gp-pr'); row.type = 'button'; row.title = item.content.slice(0, 200);
        row.append(mk('span', 'gp-sub', item.title), mkIcon(doc, 'spark', 13));
        row.addEventListener('click', () => {
          closePopover();
          insertComposerPrompt(doc, win, item.content.replace(/\{\{branch\}\}/g, brLabel).replace(/\{\{path\}\}/g, rootPath));
        });
        ui.card.appendChild(row);
      }
    }

    function syncDirtyBadgeInPlace() {
      const db = doc?.querySelector?.('[data-testid="ag-prism-git-dirty-btn"]');
      if (!db) { renderBar(); return; }
      if (db.disabled) return;
      const total = Number(statusState?.total || 0) || 0, err = Number(statusState?.conflicted || 0) > 0;
      if (total <= 0) db.setAttribute('data-zero', '1'); else db.removeAttribute('data-zero');
      if (err) db.setAttribute('data-err', '1'); else db.removeAttribute('data-err');
      const numEl = db.querySelector('.gb-dirty-n');
      if (numEl) numEl.textContent = String(total);
    }

    function clearGitState() {
      state = null; statusState = null; lastKey = ''; lastAt = 0; inflight = null;
      if (popKind && popKind !== 'p') closePopover();
    }

    function renderBar() {
      if (!doc || !enabled) return;
      const box = doc.querySelector('[data-testid="agent-input-box"]');
      const card = box?.querySelector?.('.surface-composer-card') || box?.closest?.('.surface-composer-card');
      const existing = doc.querySelector(B);
      if (!card || hasNativeHeader(card, win)) {
        if (existing) { try { existing.remove(); } catch {} }
        if (popEl) closePopover();
        lastRenderSig = ''; return;
      }
      const uris = extractWorkspaceUris(box);
      const git = state?.git, brLabel = formatBranchLabel(git);
      const hasGit = Boolean(uris.length && git && brLabel && git.available);
      if (!hasGit && popKind && popKind !== 'p') closePopover();

      const rescuing = hasGit ? isRescuingActive(git) : false;
      const dirtyTotal = hasGit ? (Number(statusState?.total || 0) || 0) : 0;
      const dirtyErr = hasGit && Number(statusState?.conflicted || 0) > 0 ? 1 : 0;
      const nextSig = `${hasGit ? brLabel : '__none__'}|${hasGit ? (git.operation || '') : ''}|${rescuing ? 1 : 0}|${customPrompts.length}|${loc()}`;
      if (existing && existing.parentElement === card && lastRenderSig === nextSig) { syncDirtyBadgeInPlace(); return; }
      if (popEl && existing && existing.parentElement === card) { syncDirtyBadgeInPlace(); return; }
      lastRenderSig = nextSig;

      ensureStyle();
      const bar = existing && existing.parentElement === card ? existing : mk('div');
      bar.setAttribute(BAR_ATTR, '1'); bar.setAttribute('data-testid', 'ag-prism-composer-git-bar'); bar.textContent = '';

      const cp = mk('button', 'gb-cp'); cp.type = 'button'; cp.setAttribute('data-testid', 'ag-prism-git-branch-label');
      if (hasGit) {
        cp.append(mkIcon(doc, 'branch', 15, 'ic-b'), mkIcon(doc, 'copy', 15, 'ic-c'), mkIcon(doc, 'check', 15, 'ic-ok'), mk('span', 'gb-t', brLabel));
        let cpTm = 0;
        cp.addEventListener('click', (e) => {
          e.stopPropagation();
          void copyText(doc, win, brLabel).then((ok) => { if (!ok) return; cp.classList.add('is-ok'); if (cpTm) clearTimeout(cpTm); cpTm = setTimeout(() => { cpTm = 0; cp.classList.remove('is-ok'); }, 1200); });
        });
      } else {
        cp.disabled = true;
        cp.setAttribute('data-empty', '1');
        cp.append(mkIcon(doc, 'branch', 15, 'ic-b'), mk('span', 'gb-t', 'No Branch'));
      }
      bar.appendChild(cp);

      const db = mk('button', 'gb-dirty'); db.type = 'button'; db.setAttribute('data-testid', 'ag-prism-git-dirty-btn');
      db.setAttribute('aria-expanded', 'false'); db.title = txt(16);
      if (dirtyTotal <= 0) db.setAttribute('data-zero', '1');
      if (dirtyErr) db.setAttribute('data-err', '1');
      db.append(mk('span', 'gb-dot'), mk('span', 'gb-dirty-n', String(dirtyTotal)));
      if (hasGit) {
        db.addEventListener('click', (e) => { e.stopPropagation(); openDirtyPopover(db, git); });
      } else {
        db.disabled = true;
      }
      bar.appendChild(db);

      if (hasGit && git.operation) {
        const opBtn = mk('button', 'gb-tag'); opBtn.type = 'button'; opBtn.setAttribute('data-testid', 'ag-prism-git-rescue-btn');
        opBtn.title = rescuing ? txt(23) : txt(22);
        if (rescuing) { opBtn.disabled = true; opBtn.setAttribute('aria-busy', 'true'); opBtn.append(mk('span', 'gb-dot'), mk('span', '', `${git.operation} · ${txt(23)}`)); }
        else opBtn.textContent = git.operation;
        opBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (isRescuingActive(git)) { renderBar(); return; }
          rescueState = { op: git.operation, root: git.gitRootPath || git.path || '', at: Date.now() };
          closePopover();
          insertComposerPrompt(doc, win, buildRescuePrompt(git.operation, brLabel, loc().startsWith('zh')));
          renderBar();
        });
        bar.appendChild(opBtn);
      }

      const acts = mk('div', 'gb-acts');
      const addIc = (tid, ic, title, fn, opts2 = {}) => {
        const b = mk('button', 'gb-ic'); b.type = 'button'; b.setAttribute('data-testid', tid); b.title = title; b.setAttribute('aria-label', title);
        if (opts2.exp) b.setAttribute('aria-expanded', 'false');
        if (opts2.disabled) b.disabled = true;
        b.appendChild(mkIcon(doc, ic, 15));
        if (!opts2.disabled) b.addEventListener('click', (e) => { e.stopPropagation(); fn(b); });
        acts.appendChild(b);
      };
      addIc('ag-prism-git-origin-btn', 'history', txt(1), (b) => openOriginPopover(b, git), { exp: 1, disabled: !hasGit });
      addIc('ag-prism-git-log-btn', 'commit', txt(10), (b) => openLogPopover(b, git), { exp: 1, disabled: !hasGit });
      addIc('ag-prism-git-commit-btn', 'upload', txt(15), () => { closePopover(); insertComposerPrompt(doc, win, buildCommitPrompt(brLabel, loc().startsWith('zh'))); }, { disabled: !hasGit });
      addIc('ag-prism-git-merge-btn', 'merge', txt(12), (b) => openMergePopover(b, git), { exp: 1, disabled: !hasGit });
      addIc('ag-prism-git-worktree-btn', 'worktree', txt(24), (b) => openWorktreesPopover(b, git), { exp: 1, disabled: !hasGit });
      addIc('ag-prism-git-prompts-btn', 'spark', txt(30), (b) => openPromptsPopover(b, hasGit ? git : null), { exp: 1, disabled: false });
      bar.appendChild(acts);

      if (bar.parentElement !== card) card.insertBefore(bar, card.firstChild);
    }

    async function refreshStatus(gitPath, force = false) {
      if (!enabled || dead || !gitPath) return;
      try {
        const res = await callRpc('git-status', { workspacePath: gitPath, force });
        if (!enabled || dead || !res?.ok) return;
        statusState = res; syncDirtyBadgeInPlace();
      } catch {}
    }

    async function refreshContext(force = false) {
      if (!enabled || dead || !doc) return;
      const box = doc.querySelector('[data-testid="agent-input-box"]');
      const uris = extractWorkspaceUris(box);
      if (!uris.length) {
        clearGitState();
        renderBar();
        return;
      }
      const key = uris.join('|'), now = Date.now();
      if (!force && key === lastKey && now - lastAt < 12000 && state) { renderBar(); return; }
      if (!force && inflight && key === lastKey) return inflight;
      if (key !== lastKey) {
        state = null; statusState = null; lastAt = 0;
        closePopover();
        renderBar();
      }
      lastKey = key;
      const p = callRpc('git-context', { workspacePaths: uris, force }).then((res) => {
        if (!enabled || dead || lastKey !== key || !res?.ok) return;
        state = { git: res.git || null, folders: Array.isArray(res.folders) ? res.folders : [], gitSig: res.gitSig || '' };
        lastAt = Date.now(); renderBar();
        if (res.git?.available && res.git?.path) void refreshStatus(res.git.path, force);
      }).catch(() => {}).finally(() => { if (inflight === p) inflight = null; });
      inflight = p; return p;
    }

    const sched = () => { if (!tm && enabled && !dead) tm = setTimeout(() => { tm = 0; renderBar(); void refreshContext(false); }, 120); };

    function start() {
      if (!doc || ac) return;
      ensureStyle();
      const AC = win?.AbortController || G.AbortController;
      if (isFn(AC)) {
        ac = new AC(); const s = ac.signal;
        doc.addEventListener('pointerdown', (e) => { if (popEl && !popEl.contains(e.target) && (!popTrigger || !popTrigger.contains(e.target))) closePopover(); }, { capture: true, signal: s });
        doc.addEventListener('keydown', (e) => { if (e.key === 'Escape' && popEl) closePopover(); }, { signal: s });
        win?.addEventListener?.('focus', () => { void refreshContext(true); }, { signal: s });
        win?.addEventListener?.('popstate', () => { void refreshContext(false); }, { signal: s });
      }
      const MO = win?.MutationObserver || G.MutationObserver;
      if (isFn(MO) && doc.body) {
        mo = new MO((rs) => {
          for (const r of rs) {
            for (const n of r.addedNodes || []) {
              if (n.nodeType === 1 && !n.hasAttribute?.(BAR_ATTR) && n.id !== POP_ID) {
                const box = doc.querySelector?.('[data-testid="agent-input-box"]');
                const card = box?.querySelector?.('.surface-composer-card') || box?.closest?.('.surface-composer-card');
                if (card && !card.querySelector?.(B)) renderBar();
                sched();
                return;
              }
            }
          }
        });
        mo.observe(doc.body, { childList: true, subtree: true });
      }
      void refreshContext(true);
    }

    function stop() {
      if (tm) { clearTimeout(tm); tm = 0; }
      if (ac) { try { ac.abort(); } catch {} ac = null; }
      if (mo) { try { mo.disconnect(); } catch {} mo = null; }
      lastRenderSig = ''; rescueState = null; statusState = null; closePopover();
      try { for (const n of doc?.querySelectorAll?.(B) || []) n.remove(); } catch {}
      try { doc?.getElementById?.(SID)?.remove?.(); } catch {}
    }

    function sync(c) {
      if (dead) return;
      if (c && typeof c === 'object') {
        if ('composerGitBar' in c) enabled = c.composerGitBar === 'on' || c.composerGitBar === true;
        if ('language' in c || 'lang' in c) lang = c.language || c.lang || 'auto';
        if ('composerGitPrompts' in c) rawPrompts = c.composerGitPrompts;
        customPrompts = parseCustomPrompts(rawPrompts, loc());
      }
      if (enabled) { start(); renderBar(); void refreshContext(false); } else stop();
    }

    function destroy() { if (!dead) { dead = true; enabled = false; stop(); } }
    if (enabled && doc) start();
    return { sync, destroy, refresh: () => refreshContext(true), isEnabled: () => !dead && enabled };
  }

  try { G.__agPrismComposerGitBar?.destroy?.(); } catch {}
  let inst = null;
  if (typeof document !== 'undefined') {
    const liveCfg = (G.__agPrism || G.__agClaudeStyle)?.getState?.()?.cfg || {};
    inst = createComposerGitBarController({ composerGitBar: liveCfg.composerGitBar, composerGitPrompts: liveCfg.composerGitPrompts, language: liveCfg.language || liveCfg.lang || 'auto' });
  }
  const api = inst
    ? Object.assign(inst, { createComposerGitBarController, resolveActiveCascadeId, formatBranchLabel, statusCodeLabel, pickDefaultTargetBranch, getDefaultQuickPrompts, parseCustomPrompts, buildCommitPrompt, buildMergePrompt, buildRescuePrompt })
    : { createComposerGitBarController, resolveActiveCascadeId, formatBranchLabel, statusCodeLabel, pickDefaultTargetBranch, getDefaultQuickPrompts, parseCustomPrompts, buildCommitPrompt, buildMergePrompt, buildRescuePrompt };
  G.__agPrismComposerGitBar = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismComposerGitBar = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
