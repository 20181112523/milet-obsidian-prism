// Composer Top Git Branch Bar (Ch6 inlineDiff, 0 DOM/CSS/RPC when 'off').
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const SID = 'ag-prism-git-bar-css', BAR_ATTR = 'data-ag-prism-git-bar', POP_ID = 'ag-prism-git-popover', SVG_NS = 'http://www.w3.org/2000/svg';
  const NATIVE_HDR_SEL = '[data-testid="new-chat-header"],[data-testid="new-conversation-header"],[data-testid="composer-context-bar"],[data-testid="workspace-selector-trigger"],[data-testid="branch-selector-trigger"]';

  // 0:loading|1:originTitle|2:originBranch|3:liveBranch|4:same|5:diff|6:noOrigin|7:refresh|8:copy|9:copied|10:logTitle|11:noCommits|12:mergeTip|13:onTest|14:commitTip
  const I18N = {
    'zh-CN': '读取中…|创建会话时的分支|创建时分支|当前实时分支|一致|已变更|未记录|刷新分支|复制|已复制|最新提交记录|暂无提交|合并到 test (AI)|已在 test|提交当前工作区改动 (AI)',
    'zh-TW': '讀取中…|建立會話時的分支|建立時分支|目前即時分支|一致|已變更|未記錄|重新整理|複製|已複製|最新提交記錄|暫無提交|合併到 test (AI)|已在 test|提交目前工作區變更 (AI)',
    en: 'Loading...|Initial Branch|Initial|Live|Same|Changed|None|Refresh|Copy|Copied|Recent Commits|No commits|Merge to test (AI)|On test|Commit changes (AI)',
    ja: '読込中…|作成時ブランチ|作成時|現在|一致|変更|なし|更新|コピー|済|最新コミット|なし|test へマージ|test 中|変更をコミット (AI)',
    ko: '로딩…|생성 시 브랜치|생성 시|현재|일치|변경|없음|새로고침|복사|복사됨|최근 커밋|없음|test로 병합|test 중|변경 커밋 (AI)',
    es: 'Cargando...|Rama inicial|Inicial|Actual|Igual|Cambiada|Sin datos|Actualizar|Copiar|Copiado|Commits|Sin commits|Fusionar a test|En test|Commit (IA)',
    fr: 'Chargement...|Branche initiale|Initiale|Actuelle|Identique|Modifiée|Aucun|Actualiser|Copier|Copié|Commits|Aucun|Fusionner test|Sur test|Commit (IA)',
    de: 'Lade...|Start-Branch|Start|Aktuell|Gleich|Geändert|Keine|Aktualisieren|Kopieren|Kopiert|Commits|Keine|In test mergen|Auf test|Commit (KI)',
    tr: 'Yükleniyor...|Başlangıç dalı|Başlangıç|Anlık|Aynı|Değişti|Yok|Yenile|Kopyala|Kopyalandı|Commitler|Yok|test birleştir|test dalında|Commit (AI)',
    vi: 'Đang tải...|Nhánh lúc tạo|Lúc tạo|Hiện tại|Giống|Đã đổi|Không|Làm mới|Chép|Đã chép|Commit mới|Trống|Gộp vào test|Ở test|Commit (AI)',
    'pt-BR': 'Carregando...|Branch inicial|Inicial|Atual|Igual|Alterada|Nenhum|Atualizar|Copiar|Copiado|Commits|Nenhum|Mesclar test|Em test|Commit (IA)',
  };

  const B = `[${BAR_ATTR}="1"]`, P = `#${POP_ID}`, ELP = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', MF = 'var(--muted-foreground,#9ca3af)';
  const CSS =
    `@keyframes ag-gb-spin{to{transform:rotate(360deg)}}` +
    `.surface-composer-card:has(>${B}):not(.agy-floating-composer-pill>*){--_gx:4px;padding-top:0!important}` +
    `html[data-ag-cs-style] .surface-composer-card:has(>${B}){--_gx:8px}` +
    `${B}{display:flex;align-items:center;gap:4px;width:calc(100% + var(--_gx,4px)*2);margin:0 calc(var(--_gx,4px)*-1);box-sizing:border-box;padding:5px 10px 4px;border-bottom:1px solid color-mix(in srgb,var(--border,var(--ag-cs-border-2,#8884)) 88%,transparent);font-size:13px;color:${MF}}` +
    `${B} .gb-cp{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:calc(100% - 168px);height:28px;padding:0 10px 0 8px;border:0;border-radius:999px;background:0 0;color:inherit;font:inherit;cursor:pointer;transition:background .14s,color .14s}` +
    `${B} .gb-cp:hover,${B} .gb-ic:hover:not(:disabled),${B} .gb-ic[aria-expanded="true"]{background:var(--secondary,#8883);color:var(--foreground,#f4f4f5)}` +
    `${B} .ic-c,${B} .ic-ok,${B} .gb-cp:hover:not(.is-ok) .ic-b,${B} .gb-cp.is-ok .ic-b,${B} .gb-cp.is-ok .ic-c{display:none}` +
    `${B} .gb-cp:hover:not(.is-ok) .ic-c,${B} .gb-cp.is-ok .ic-ok{display:inline-flex}${B} .gb-cp.is-ok .ic-ok{color:#4ade80}` +
    `${B} .gb-ic{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:7px;background:0 0;color:inherit;cursor:pointer;flex-shrink:0;transition:background .14s,color .14s}` +
    `${B} .gb-ic:disabled{opacity:.38;cursor:not-allowed}${B} .gb-ic.is-spin svg{animation:ag-gb-spin .48s linear}` +
    `${B} .gb-t{max-width:260px}${B} .gb-tag{padding:0 6px;height:18px;line-height:18px;border-radius:999px;font-size:11px;background:rgba(245,158,11,.18);color:#f59e0b}` +
    `${B} .gb-t,${P} .gp-v,${P} .gp-st,${P} .gp-sub{${ELP}}` +
    `${P}{position:fixed;z-index:2147482900;width:336px;max-width:calc(100vw - 24px);border-radius:12px;overflow:hidden;background:var(--popover,var(--background,#18181b));color:var(--foreground,#f4f4f5);border:1px solid var(--border,#fff2);box-shadow:0 14px 36px rgba(0,0,0,.44);backdrop-filter:blur(14px)}` +
    `${P} .gp-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px 8px;border-bottom:1px solid var(--border,#ffffff14);font-size:12px;font-weight:600}` +
    `${P} .gp-ht{display:inline-flex;align-items:center;gap:6px;min-width:0}${P} .gp-card{padding:8px 10px 10px;display:flex;flex-direction:column;gap:4px;max-height:260px;overflow-y:auto;font-size:12.5px}` +
    `${P} .gp-kv{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:3px 4px;border-radius:7px}${P} .gp-k{color:${MF};flex-shrink:0;font-size:12px}` +
    `${P} .gp-v{font-weight:500;background:0 0;border:0;color:inherit;font:inherit;padding:2px 6px;border-radius:6px;cursor:pointer;max-width:215px}` +
    `${P} .gp-v:hover,${P} .gp-cm:hover{background:var(--secondary,#8883)}` +
    `${P} .gp-st{padding:1px 7px;border-radius:999px;font-size:11px;font-weight:500;background:rgba(74,222,128,.14);color:#4ade80;max-width:130px}` +
    `${P} .gp-st[data-diff="1"]{background:rgba(245,158,11,.16);color:#f59e0b}${P} .gp-empty{padding:10px 4px;text-align:center;font-size:12.5px;color:${MF}}` +
    `${P} .gp-cm{display:flex;align-items:baseline;gap:8px;width:100%;padding:5px 7px;border:0;border-radius:7px;background:0 0;color:inherit;font:inherit;text-align:left;cursor:pointer}` +
    `${P} .gp-sha{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:var(--primary,#818cf8);flex-shrink:0}${P} .gp-sub{flex:1;min-width:0}${P} .gp-tm{font-size:11px;color:${MF};flex-shrink:0}`;

  const ICON_PATHS = {
    branch: ['M5 5.5v5m6-4.5v1a2 2 0 0 1-2 2H5', 'M5 2.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm0 8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm6-7.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z'],
    copy: ['M5.5 5.5h6.75A1.25 1.25 0 0 1 13.5 6.75v6.5a1.25 1.25 0 0 1-1.25 1.25H6.75A1.25 1.25 0 0 1 5.5 13.25V5.5Z', 'M3.75 10.5H3.5A1.25 1.25 0 0 1 2.25 9.25v-6A1.25 1.25 0 0 1 3.5 2h6a1.25 1.25 0 0 1 1.25 1.25v.25'],
    check: ['M3.5 8.5 6.5 11.5 12.75 4.75'],
    history: ['M3.2 5.2A5.5 5.5 0 1 1 2.7 9.5', 'M3 2.75v2.75h2.75', 'M8 5.2v3l2 1.2'],
    refresh: ['M13.2 8a5.2 5.2 0 1 1-1.4-3.55L13.5 6', 'M13.5 2.8V6h-3.2'],
    commit: ['M8 5.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z', 'M2 8h3.6M10.4 8H14'],
    upload: ['M8 11V3.2M5 6.2 8 3.2l3 3', 'M3 10.5v1.8A1.2 1.2 0 0 0 4.2 13.5h7.6a1.2 1.2 0 0 0 1.2-1.2v-1.8'],
    merge: ['M4.5 5.5v5M4.5 5.5a3.5 3.5 0 0 0 3.5 3.5h1.5', 'M4.5 2.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm0 8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm7-3a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z'],
  };

  const isFn = (v) => typeof v === 'function';
  const formatBranchLabel = (g) => (!g || typeof g !== 'object' ? '' : (g.detached ? (g.headSha ? `detached @${g.headSha}` : 'detached') : (g.branch || '')));

  function resolveLocale(raw, win) {
    if (raw && raw !== 'auto' && I18N[raw]) return raw;
    const nav = String(win?.navigator?.language || '').toLowerCase();
    for (const [k, v] of [['zh-tw', 'zh-TW'], ['zh-hk', 'zh-TW'], ['zh', 'zh-CN'], ['ja', 'ja'], ['ko', 'ko'], ['es', 'es'], ['fr', 'fr'], ['de', 'de'], ['tr', 'tr'], ['vi', 'vi'], ['pt', 'pt-BR']]) {
      if (nav.startsWith(k)) return v;
    }
    return 'en';
  }

  function mkIcon(doc, kind, sz, cls) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['width', sz], ['height', sz], ['viewBox', '0 0 16 16'], ['fill', 'none'], ['aria-hidden', 'true'], ['data-ag-icon-fallback', '1']]) svg.setAttribute(k, String(v));
    if (cls) svg.setAttribute('class', cls);
    for (const d of ICON_PATHS[kind] || []) {
      const p = doc.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.5'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    }
    return svg;
  }

  async function copyText(doc, win, str) {
    if (!str) return false;
    try { if (win?.navigator?.clipboard?.writeText) { await win.navigator.clipboard.writeText(str); return true; } } catch {}
    try {
      const ta = doc.createElement('textarea'); ta.value = str; ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
      doc.body.appendChild(ta); ta.select(); const ok = doc.execCommand?.('copy'); ta.remove(); return Boolean(ok);
    } catch { return false; }
  }

  function insertComposerPrompt(doc, win, text) {
    const ed = doc?.querySelector?.('[data-testid="agent-input-box"] [contenteditable="true"]') || doc?.querySelector?.('[aria-label="Message input"]');
    if (!ed) return false;
    ed.focus();
    try {
      const sel = win?.getSelection?.();
      if (sel) { const r = doc.createRange(); r.selectNodeContents(ed); r.collapse(false); sel.removeAllRanges(); sel.addRange(r); }
    } catch {}
    const payload = ((ed.textContent || '').trim() ? '\n' : '') + text;
    try { if (doc.execCommand?.('insertText', false, payload)) return true; } catch {}
    try { const EV = win?.InputEvent || G.InputEvent; if (isFn(EV)) ed.dispatchEvent(new EV('beforeinput', { inputType: 'insertText', data: payload, bubbles: true, cancelable: true })); return true; } catch { return false; }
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

  function hasNativeHeader(card, win) {
    const pane = card?.closest?.('[data-testid="conversation-view"],main,section') || card?.parentElement?.parentElement;
    if (!pane?.querySelectorAll) return false;
    for (const el of pane.querySelectorAll(NATIVE_HDR_SEL)) {
      if (el.closest?.(B) || el.hidden || el.getAttribute?.('aria-hidden') === 'true') continue;
      try { const s = win?.getComputedStyle?.(el); if (s && (s.display === 'none' || s.visibility === 'hidden' || s.opacity === '0')) continue; } catch {}
      return true;
    }
    return false;
  }

  function createComposerGitBarController(opts = {}) {
    const doc = opts.doc || (typeof document !== 'undefined' ? document : null);
    const win = opts.win || (typeof window !== 'undefined' ? window : null);
    let enabled = opts.composerGitBar === 'on' || opts.composerGitBar === true;
    let lang = opts.language || 'auto';
    let dead = false, ac = null, mo = null, tm = 0;
    let lastKey = '', lastAt = 0, lastRenderSig = '', inflight = null, state = null;
    let popEl = null, popTrigger = null, popKind = '';
    const originCache = new Map();

    const loc = () => resolveLocale(lang, win);
    const txt = (i) => (I18N[loc()] || I18N.en).split('|')[i] || '';
    const mk = (tag, cls, text) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };
    const callRpc = (action, payload) => {
      const br = opts.callDock || win?.__agPrismDockBridges?.callDock || G.__agPrismDockBridges?.callDock;
      return isFn(br) ? br(action, payload, win) : Promise.resolve({ ok: false, error: 'Bridge unavailable' });
    };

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

    function openCard(anchor, kind, iconName, titleText) {
      if (popEl && popKind === kind) { closePopover(); return null; }
      closePopover();
      popTrigger = anchor; popKind = kind; anchor.setAttribute('aria-expanded', 'true');
      const pop = mk('div'); pop.id = POP_ID; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', titleText);
      const hd = mk('div', 'gp-hd'), ht = mk('span', 'gp-ht'), badge = mk('span', 'gp-st', '');
      ht.append(mkIcon(doc, iconName, 15), mk('span', '', titleText)); badge.style.display = 'none';
      hd.append(ht, badge);
      const card = mk('div', 'gp-card'); card.appendChild(mk('div', 'gp-empty', txt(0)));
      pop.append(hd, card); doc.body.appendChild(pop);
      if (win) {
        const r = anchor.getBoundingClientRect(), cardEl = anchor.closest?.('.surface-composer') || anchor.closest?.('.surface-composer-card');
        const topEdge = cardEl ? Math.min(r.top, cardEl.getBoundingClientRect().top) : r.top;
        const vw = win.innerWidth || 1280, vh = win.innerHeight || 800, pw = Math.min(336, vw - 24);
        pop.style.left = `${Math.round(Math.max(12, Math.min(r.left + r.width / 2 - pw / 2, vw - pw - 12)))}px`;
        pop.style.bottom = `${Math.round(Math.max(12, vh - topEdge + 12))}px`;
      }
      popEl = pop; return { pop, card, badge };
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
      const br = formatBranchLabel(git);
      if (br) { ui.badge.textContent = br; ui.badge.style.display = ''; }
      void callRpc('git-log', { workspacePath: git.path, limit: 8 }).then((res) => {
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
      }).catch(() => { if (popEl === ui.pop) { ui.card.textContent = ''; ui.card.appendChild(mk('div', 'gp-empty', txt(11))); } });
    }

    function renderBar() {
      if (!doc || !enabled) return;
      const box = doc.querySelector('[data-testid="agent-input-box"]');
      const card = box?.querySelector?.('.surface-composer-card') || box?.closest?.('.surface-composer-card');
      const existing = doc.querySelector(B);
      const git = state?.git, brLabel = formatBranchLabel(git);
      if (!card || !git || !brLabel || !git.available || hasNativeHeader(card, win)) {
        if (existing) { try { existing.remove(); } catch {} }
        lastRenderSig = ''; return;
      }
      const nextSig = `${brLabel}|${git.operation || ''}|${loc()}`;
      if (existing && existing.parentElement === card && lastRenderSig === nextSig) return;
      lastRenderSig = nextSig;

      ensureStyle();
      const bar = existing && existing.parentElement === card ? existing : mk('div');
      bar.setAttribute(BAR_ATTR, '1'); bar.setAttribute('data-testid', 'ag-prism-composer-git-bar'); bar.textContent = '';

      const cp = mk('button', 'gb-cp'); cp.type = 'button'; cp.setAttribute('data-testid', 'ag-prism-git-branch-label'); cp.title = `${brLabel} (${txt(8)})`;
      cp.append(mkIcon(doc, 'branch', 15, 'ic-b'), mkIcon(doc, 'copy', 15, 'ic-c'), mkIcon(doc, 'check', 15, 'ic-ok'), mk('span', 'gb-t', brLabel));
      if (git.operation) cp.appendChild(mk('span', 'gb-tag', git.operation));
      let cpTm = 0;
      cp.addEventListener('click', (e) => {
        e.stopPropagation();
        void copyText(doc, win, brLabel).then((ok) => { if (!ok) return; cp.classList.add('is-ok'); if (cpTm) clearTimeout(cpTm); cpTm = setTimeout(() => { cpTm = 0; cp.classList.remove('is-ok'); }, 1200); });
      });
      bar.appendChild(cp);

      const addIc = (tid, ic, title, fn, opts2 = {}) => {
        const b = mk('button', 'gb-ic'); b.type = 'button'; b.setAttribute('data-testid', tid); b.title = title; b.setAttribute('aria-label', title);
        if (opts2.exp) b.setAttribute('aria-expanded', 'false');
        if (opts2.dis) b.disabled = true;
        b.appendChild(mkIcon(doc, ic, 15));
        b.addEventListener('click', (e) => { e.stopPropagation(); fn(b); });
        bar.appendChild(b);
      };
      addIc('ag-prism-git-origin-btn', 'history', txt(1), (b) => openOriginPopover(b, git), { exp: 1 });
      addIc('ag-prism-git-refresh-btn', 'refresh', txt(7), (b) => { b.classList.remove('is-spin'); void b.offsetWidth; b.classList.add('is-spin'); setTimeout(() => b.classList.remove('is-spin'), 500); void refreshContext(true); });
      addIc('ag-prism-git-log-btn', 'commit', txt(10), (b) => openLogPopover(b, git), { exp: 1 });
      addIc('ag-prism-git-commit-btn', 'upload', txt(14), () => {
        closePopover();
        const msg = loc().startsWith('zh')
          ? `请检查当前分支 \`${brLabel}\` 的改动（git status/diff），过滤临时或无关文件，不确定先问我确认；确认后按 Conventional Commits（如 feat(scope): / fix(scope): / refactor(scope):）提交。`
          : `Check \`${brLabel}\` (git status/diff), skip temp/unrelated files, ask if unsure, then commit using Conventional Commits (feat/fix/refactor(scope): summary).`;
        insertComposerPrompt(doc, win, msg);
      });
      const onTest = brLabel === 'test';
      addIc('ag-prism-git-merge-test-btn', 'merge', onTest ? txt(13) : txt(12), () => {
        if (onTest) return;
        closePopover();
        const isZh = loc().startsWith('zh');
        const msg = isZh
          ? `请帮我将当前分支 \`${brLabel}\` 合并到 \`test\` 分支：先检查工作区状态，如有冲突请结合上下文分析并安全解决冲突，合并完成后验证并汇报结果。`
          : `Please merge branch \`${brLabel}\` into \`test\`: check working tree status first, resolve any conflicts safely with context, and verify and report the result.`;
        insertComposerPrompt(doc, win, msg);
      }, { dis: onTest });

      if (bar.parentElement !== card) card.insertBefore(bar, card.firstChild);
    }

    async function refreshContext(force = false) {
      if (!enabled || dead || !doc) return;
      const uris = extractWorkspaceUris(doc.querySelector('[data-testid="agent-input-box"]'));
      if (!uris.length) return;
      const key = uris.join('|'), now = Date.now();
      if (!force && key === lastKey && now - lastAt < 12000 && state) { renderBar(); return; }
      if (!force && inflight && key === lastKey) return inflight;
      lastKey = key;
      const p = callRpc('git-context', { workspacePaths: uris, force }).then((res) => {
        if (!enabled || dead || !res?.ok) return;
        state = { git: res.git || null, folders: Array.isArray(res.folders) ? res.folders : [], gitSig: res.gitSig || '' };
        lastAt = Date.now(); renderBar();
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
        mo = new MO((rs) => { for (const r of rs) for (const n of r.addedNodes || []) if (n.nodeType === 1 && !n.hasAttribute?.(BAR_ATTR) && n.id !== POP_ID) { sched(); return; } });
        mo.observe(doc.body, { childList: true, subtree: true });
      }
      void refreshContext(true);
    }

    function stop() {
      if (tm) { clearTimeout(tm); tm = 0; }
      if (ac) { try { ac.abort(); } catch {} ac = null; }
      if (mo) { try { mo.disconnect(); } catch {} mo = null; }
      lastRenderSig = ''; closePopover();
      try { for (const n of doc?.querySelectorAll?.(B) || []) n.remove(); } catch {}
      try { doc?.getElementById?.(SID)?.remove?.(); } catch {}
    }

    function sync(c) {
      if (dead) return;
      if (c && typeof c === 'object') {
        if ('composerGitBar' in c) enabled = c.composerGitBar === 'on' || c.composerGitBar === true;
        if ('language' in c || 'lang' in c) lang = c.language || c.lang || 'auto';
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
    inst = createComposerGitBarController({ composerGitBar: liveCfg.composerGitBar, language: liveCfg.language || liveCfg.lang || 'auto' });
  }
  const api = inst ? Object.assign(inst, { createComposerGitBarController, formatBranchLabel }) : { createComposerGitBarController, formatBranchLabel };
  G.__agPrismComposerGitBar = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismComposerGitBar = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
