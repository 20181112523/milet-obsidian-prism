// Obsidian Prism -- Conversation Markdown Export UI (src/runtime/conversation-export.js)
// Mounted in Ch28 sideStage: 0 DOM / 0 listeners / 0 CSS when 'off'. Zero innerHTML.
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const SID = 'ag-prism-conv-export-css';
  const BID = 'ag-prism-conv-export-btn';
  const MID = 'ag-prism-conv-export-modal';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CONV_RE = /^\/c\/([0-9a-zA-Z_-]{8,64})/;

  const I18N = {
    'zh-CN': '导出 Markdown|含工具与统计|含思考过程|复制|下载 .md|导出中…|已复制|已下载|暂无内容|导出失败',
    'zh-TW': '匯出 Markdown|含工具與統計|含思考過程|複製|下載 .md|匯出中…|已複製|已下載|暫無內容|匯出失敗',
    en: 'Export Markdown|Tools & stats|Thinking|Copy|Download .md|Exporting...|Copied|Saved|Nothing to export|Export failed',
    ja: 'Markdown 出力|ツール・統計|思考過程|コピー|.md 保存|出力中…|コピー済|保存済|内容なし|出力失敗',
    ko: 'Markdown 내보내기|도구·통계|사고 과정|복사|.md 저장|처리 중…|복사됨|저장됨|내용 없음|실패',
    es: 'Exportar Markdown|Herramientas|Pensamiento|Copiar|Bajar .md|Exportando...|Copiado|Guardado|Sin contenido|Error',
    fr: 'Exporter Markdown|Outils & stats|Réflexion|Copier|Télécharger .md|Export...|Copié|Enregistré|Rien à exporter|Échec',
    de: 'Markdown exportieren|Tools & Statistik|Denkprozess|Kopieren|.md laden|Export...|Kopiert|Geladen|Kein Inhalt|Fehler',
    tr: 'Markdown Dışa Aktar|Araçlar|Düşünme|Kopyala|.md İndir|Aktarılıyor...|Kopyalandı|İndirildi|İçerik yok|Hata',
    vi: 'Xuất Markdown|Công cụ|Suy luận|Sao chép|Tải .md|Đang xuất...|Đã chép|Đã lưu|Không có nội dung|Lỗi',
    'pt-BR': 'Exportar Markdown|Ferramentas|Pensamento|Copiar|Baixar .md|Exportando...|Copiado|Salvo|Sem conteúdo|Erro',
  };

  const CSS =
    `#${BID}{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:0;border-radius:8px;background:transparent;color:var(--secondary-foreground,inherit);cursor:pointer;padding:0;flex-shrink:0;-webkit-app-region:no-drag;app-region:no-drag}` +
    `#${BID}:hover{background:var(--secondary,rgba(128,128,128,.16));color:var(--foreground,inherit)}` +
    `#${MID}{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(0,0,0,.46);backdrop-filter:blur(6px)}` +
    `#${MID} .c{width:350px;max-width:calc(100vw - 32px);border-radius:14px;padding:18px 20px;background:var(--popover,var(--background,#18181b));color:var(--foreground,#f4f4f5);border:1px solid var(--border,rgba(255,255,255,.12));box-shadow:0 20px 48px rgba(0,0,0,.38)}` +
    `#${MID} .h{display:flex;justify-content:space-between;gap:10px;margin-bottom:14px}` +
    `#${MID} .t{font-size:15px;font-weight:600}` +
    `#${MID} .s{font-size:12px;color:var(--muted-foreground,#a1a1aa);margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:270px}` +
    `#${MID} .x{width:26px;height:26px;border:0;border-radius:7px;background:transparent;color:var(--muted-foreground,#a1a1aa);cursor:pointer;font-size:16px}` +
    `#${MID} .x:hover{background:var(--secondary,rgba(128,128,128,.18));color:var(--foreground,#fff)}` +
    `#${MID} .o{display:flex;flex-direction:column;gap:10px;margin-bottom:14px}` +
    `#${MID} .k{display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;user-select:none}` +
    `#${MID} .e{font-size:12px;color:#f87171;margin-bottom:10px}` +
    `#${MID} .a{display:flex;justify-content:flex-end;gap:8px}` +
    `#${MID} .b{height:32px;padding:0 13px;border-radius:8px;font-size:12.5px;font-weight:500;cursor:pointer;border:1px solid var(--border,rgba(255,255,255,.14));background:var(--secondary,rgba(128,128,128,.14));color:var(--foreground,inherit)}` +
    `#${MID} .b:disabled{opacity:.55;cursor:wait}` +
    `#${MID} .b.p{background:var(--primary,#6366f1);color:var(--primary-foreground,#fff);border-color:transparent}` +
    `[data-ag-conv-export-item="1"]{display:flex;align-items:center;gap:8px;width:100%;padding:6px 10px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:13px;cursor:pointer;text-align:left}` +
    `[data-ag-conv-export-item="1"]:hover{background:var(--accent,var(--secondary,rgba(128,128,128,.16)))}`;

  const isFn = (v) => typeof v === 'function';
  const extractConvIdFromPath = (p) => (CONV_RE.exec(String(p || '')) || [])[1] || '';

  function resolveLocale(raw, win) {
    if (raw && raw !== 'auto' && I18N[raw]) return raw;
    const nav = String(win?.navigator?.language || '').toLowerCase();
    for (const [k, v] of [['zh-tw', 'zh-TW'], ['zh-hk', 'zh-TW'], ['zh', 'zh-CN'], ['ja', 'ja'], ['ko', 'ko'], ['es', 'es'], ['fr', 'fr'], ['de', 'de'], ['tr', 'tr'], ['vi', 'vi'], ['pt', 'pt-BR']]) {
      if (nav.startsWith(k)) return v;
    }
    return 'en';
  }

  function mkSvg(doc, sz) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['width', sz], ['height', sz], ['viewBox', '0 0 24 24'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '1.85'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) {
      svg.setAttribute(k, String(v));
    }
    for (const d of ['M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4', 'M7 10l5 5 5-5', 'M12 15V3']) {
      const p = doc.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  }

  function downloadMd(doc, win, name, md) {
    const B = win?.Blob || G.Blob;
    const U = win?.URL || G.URL;
    const ok = isFn(B) && isFn(U?.createObjectURL);
    const url = ok ? U.createObjectURL(new B([md], { type: 'text/markdown;charset=utf-8' })) : `data:text/markdown;charset=utf-8,${encodeURIComponent(md)}`;
    const a = doc.createElement('a');
    a.href = url;
    a.download = (typeof name === 'string' && name.trim()) || 'conversation.md';
    if (a.style) a.style.display = 'none';
    doc.body?.appendChild?.(a);
    a.click?.();
    a.remove?.();
    if (ok) setTimeout(() => { try { U.revokeObjectURL(url); } catch {} }, 1500);
  }

  async function copyMd(doc, win, txt) {
    const clip = win?.navigator?.clipboard || G.navigator?.clipboard;
    if (isFn(clip?.writeText)) { await clip.writeText(txt); return; }
    const ta = doc.createElement('textarea');
    ta.value = txt;
    if (ta.style) { ta.style.position = 'fixed'; ta.style.opacity = '0'; }
    doc.body.appendChild(ta);
    try { ta.select?.(); if (!doc.execCommand?.('copy')) throw new Error('copy failed'); } finally { ta.remove?.(); }
  }

  function createConversationExportController(opts = {}) {
    const win = opts.win || opts.window || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || opts.document || win?.document || (typeof document !== 'undefined' ? document : null);
    let enabled = opts.conversationExport !== 'off' && opts.conversationExport !== false;
    let lang = opts.language || opts.lang || 'auto';
    let dead = false, ac = null, mo = null, tm = 0, rowCtx = null, modalEl = null;

    const L = () => (I18N[resolveLocale(lang, win)] || I18N.en).split('|');
    const el = (tag, cls, txt) => {
      const n = doc.createElement(tag);
      if (cls) n.className = cls;
      if (txt != null) n.textContent = txt;
      return n;
    };
    const callExp = (p) => {
      if (isFn(opts.callExport)) return opts.callExport(p);
      const b = win?.__agPrismDockBridges || G.__agPrismDockBridges;
      return isFn(b?.callDock) ? b.callDock('export-markdown', p, win) : Promise.resolve({ ok: false });
    };
    const closeModal = () => { if (modalEl) { try { modalEl.remove(); } catch {} modalEl = null; } };

    function getTitle(cid) {
      const row = cid && doc?.querySelector?.(`[data-testid="conversation-row-sidebar"][data-cascade-id="${cid}"]`);
      const txt = row ? String((row.querySelector?.('span.truncate,span') || row).textContent || '').trim() : '';
      return txt ? txt.slice(0, 120) : String(doc?.title || '').replace(/\s*-\s*Antigravity\s*$/i, '').trim();
    }

    function openModal(cidRaw, titleRaw) {
      if (dead || !doc?.body) return;
      closeModal();
      const t = L();
      const cid = String(cidRaw || extractConvIdFromPath(win?.location?.pathname)).trim();
      const convTitle = String(titleRaw || getTitle(cid) || '').trim();
      const bd = el('div'); bd.id = MID; bd.setAttribute('data-ag-owned', '1'); bd.setAttribute('translate', 'no');
      bd.addEventListener('click', (e) => { if (e.target === bd) closeModal(); });
      const card = el('div', 'c'); card.setAttribute('role', 'dialog');
      const hd = el('div', 'h'), hdT = el('div');
      hdT.appendChild(el('div', 't', t[0]));
      if (convTitle) hdT.appendChild(el('div', 's', convTitle));
      const xb = el('button', 'x', '\u00d7'); xb.type = 'button'; xb.addEventListener('click', closeModal);
      hd.append(hdT, xb);

      const ow = el('div', 'o');
      const mkChk = (lbl) => { const l = el('label', 'k'), i = el('input'); i.type = 'checkbox'; l.append(i, el('span', '', lbl)); return { l, i }; };
      const tC = mkChk(t[1]), kC = mkChk(t[2]);
      ow.append(tC.l, kC.l);
      const errEl = el('div', 'e'); errEl.style.display = 'none';
      const acts = el('div', 'a');
      const cpB = el('button', 'b', t[3]); cpB.type = 'button';
      const dlB = el('button', 'b p', t[4]); dlB.type = 'button';
      acts.append(cpB, dlB);

      let busy = false;
      const run = async (m) => {
        if (busy) return;
        if (!cid) { errEl.textContent = t[8]; errEl.style.display = ''; return; }
        busy = true; errEl.style.display = 'none'; cpB.disabled = dlB.disabled = true;
        const b = m === 'copy' ? cpB : dlB; b.textContent = t[5];
        try {
          const r = await callExp({ conversationId: cid, includeTools: tC.i.checked, includeThinking: kC.i.checked, title: convTitle });
          if (!r || r.ok === false || !r.markdown) throw Object.assign(new Error(), { code: r?.code || 'EMPTY_CONVERSATION' });
          if (m === 'copy') { await copyMd(doc, win, r.markdown); b.textContent = t[6]; }
          else { downloadMd(doc, win, r.filename, r.markdown); b.textContent = t[7]; }
          setTimeout(closeModal, 450);
        } catch (err) {
          errEl.textContent = err?.code === 'EMPTY_CONVERSATION' ? t[8] : t[9];
          errEl.style.display = ''; cpB.textContent = t[3]; dlB.textContent = t[4];
        } finally { busy = false; cpB.disabled = dlB.disabled = false; }
      };
      cpB.addEventListener('click', () => { void run('copy'); });
      dlB.addEventListener('click', () => { void run('download'); });
      card.append(hd, ow, errEl, acts); bd.appendChild(card); doc.body.appendChild(bd); modalEl = bd;
    }

    function syncBtn() {
      if (dead || !enabled || !doc) return;
      const cid = extractConvIdFromPath(win?.location?.pathname);
      const ex = doc.getElementById?.(BID);
      if (!cid) { if (ex) ex.style.display = 'none'; return; }
      const tb = doc.querySelector?.('[data-testid="pane-titlebar-toolbar"]');
      if (!tb) return;
      const lbl = L()[0];
      if (ex && ex.parentNode === tb) { ex.style.display = ''; ex.setAttribute('title', lbl); return; }
      if (ex) try { ex.remove(); } catch {}
      const btn = el('button'); btn.id = BID; btn.type = 'button';
      btn.setAttribute('data-ag-owned', '1'); btn.setAttribute('translate', 'no');
      btn.setAttribute('title', lbl); btn.setAttribute('aria-label', lbl);
      btn.appendChild(mkSvg(doc, 16));
      btn.addEventListener('click', (e) => { e.stopPropagation(); openModal(extractConvIdFromPath(win?.location?.pathname), ''); });
      const more = tb.querySelector?.('[data-testid="titlebar-more-actions"]');
      tb.insertBefore(btn, more && more.parentNode === tb ? more : tb.firstChild);
    }

    function tryMenu(menuEl) {
      if (!enabled || !menuEl || !rowCtx || Date.now() - rowCtx.ts > 2000 || menuEl.querySelector?.('[data-ag-conv-export-item="1"]')) return;
      if (!menuEl.querySelector?.('[data-testid="conversation-archive-menu-item"],[data-testid="conversation-delete-menu-item"],[data-testid="conversation-rename-menu-item"]')) return;
      const ctx = rowCtx, item = el('div', 'agy-overlay-item');
      item.setAttribute('role', 'menuitem'); item.setAttribute('tabindex', '-1');
      item.setAttribute('data-ag-conv-export-item', '1');
      item.setAttribute('data-ag-owned', '1'); item.setAttribute('translate', 'no');
      item.append(mkSvg(doc, 15), el('span', 'truncate', L()[0]));
      const trigger = (e) => {
        e.stopPropagation(); e.preventDefault();
        try { doc.dispatchEvent?.(new (win?.KeyboardEvent || G.KeyboardEvent)('keydown', { key: 'Escape', bubbles: true })); } catch {}
        openModal(ctx.id, ctx.title);
      };
      item.addEventListener('pointerdown', (e) => e.stopPropagation());
      item.addEventListener('click', trigger);
      const anchor = menuEl.querySelector?.('[data-testid="conversation-archive-menu-item"],[data-testid="conversation-delete-menu-item"]');
      if (anchor && anchor.parentNode === menuEl) menuEl.insertBefore(item, anchor);
      else menuEl.appendChild(item);
    }

    const sched = () => { if (!tm && !dead && enabled) tm = setTimeout(() => { tm = 0; syncBtn(); }, 120); };
    const onRow = (e) => {
      const row = e?.target?.closest?.('[data-testid="conversation-row-sidebar"][data-cascade-id]');
      if (!row) return;
      if (e.type !== 'contextmenu' && !e.target.closest?.('[data-testid="conversation-kebab"]')) return;
      const id = String(row.getAttribute?.('data-cascade-id') || '').trim();
      if (id) rowCtx = { id, title: String((row.querySelector?.('span.truncate,span') || row).textContent || '').trim().slice(0, 120), ts: Date.now() };
    };

    function start() {
      if (dead || !doc || ac) return;
      if (doc.createElement && !doc.getElementById?.(SID)) {
        const st = el('style', '', CSS); st.id = SID; st.setAttribute('data-ag-owned', '1');
        (doc.head || doc.documentElement)?.appendChild?.(st);
      }
      const AC = win?.AbortController || G.AbortController;
      if (isFn(AC)) {
        ac = new AC(); const s = ac.signal;
        doc.addEventListener?.('contextmenu', onRow, { capture: true, signal: s });
        doc.addEventListener?.('pointerdown', onRow, { capture: true, signal: s });
        doc.addEventListener?.('mousedown', onRow, { capture: true, signal: s });
        doc.addEventListener?.('click', onRow, { capture: true, signal: s });
        doc.addEventListener?.('keydown', (e) => { if (e.key === 'Escape' && modalEl) closeModal(); }, { signal: s });
        win?.addEventListener?.('popstate', sched, { signal: s });
      }
      const MO = win?.MutationObserver || G.MutationObserver;
      if (isFn(MO) && doc.body) {
        mo = new MO((rs) => {
          let d = false;
          for (const r of rs) for (const n of r.addedNodes || []) {
            if (n.nodeType !== 1) continue;
            d = true;
            const m = n.getAttribute?.('role') === 'menu' ? n : n.querySelector?.('[role="menu"]');
            if (m) tryMenu(m);
          }
          if (d) sched();
        });
        mo.observe(doc.body, { childList: true, subtree: true });
      }
      syncBtn();
    }

    function stop() {
      if (tm) { clearTimeout(tm); tm = 0; }
      if (ac) { try { ac.abort(); } catch {} ac = null; }
      if (mo) { try { mo.disconnect(); } catch {} mo = null; }
      closeModal();
      try { doc?.getElementById?.(BID)?.remove?.(); } catch {}
      try { doc?.getElementById?.(SID)?.remove?.(); } catch {}
    }

    function sync(c) {
      if (dead) return;
      if (c && typeof c === 'object') {
        if ('conversationExport' in c) enabled = c.conversationExport !== 'off' && c.conversationExport !== false;
        if ('language' in c || 'lang' in c) lang = c.language || c.lang || 'auto';
      }
      if (enabled) { start(); syncBtn(); } else stop();
    }

    function destroy() { if (!dead) { dead = true; enabled = false; stop(); } }
    if (enabled && doc) start();
    return { sync, destroy, openModal, closeModal, isEnabled: () => !dead && enabled };
  }

  try { G.__agPrismConversationExport?.destroy?.(); } catch {}
  let inst = null;
  if (typeof document !== 'undefined') {
    const liveCfg = (G.__agPrism || G.__agClaudeStyle)?.getState?.()?.cfg || {};
    inst = createConversationExportController({
      conversationExport: liveCfg.conversationExport,
      language: liveCfg.language || liveCfg.lang || 'auto',
    });
  }
  const api = inst ? Object.assign(inst, { createConversationExportController, extractConvIdFromPath }) : { createConversationExportController, extractConvIdFromPath };
  G.__agPrismConversationExport = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismConversationExport = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
