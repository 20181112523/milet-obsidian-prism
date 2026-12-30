// Obsidian Prism — Zero-innerHTML Office (.xlsx / .docx) Read-Only Preview Stage (<= 500 lines)
export function createWorkbenchOfficeStage({ el, tr, copyPlainText, showToast, formatBytes, buildApiUrl, onOpenExternal }) {
  const SAFE_DATA_IMG_RE = /^data:image\/(?:png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ICONS = {
    external: ['M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6', 'M15 3h6v6', 'M10 14L21 3'],
    copy: ['M9 9h11v11H9z', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'],
    toc: ['M4 6.5h16', 'M4 12h11.5', 'M4 17.5h8'],
    width: ['M7.5 7.5L3 12l4.5 4.5', 'M16.5 7.5L21 12l-4.5 4.5', 'M3 12h18'],
    widthIn: ['M2 12h7', 'M6.5 7.5L10.5 12l-4 4.5', 'M22 12h-7', 'M17.5 7.5L13.5 12l4 4.5'],
  };

  function mkSvg(iconName, sz = 16) {
    if (typeof document === 'undefined' || typeof document.createElementNS !== 'function') return el('span', '', '•');
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'wb-btn-svg');
    for (const [k, v] of [
      ['width', String(sz)],
      ['height', String(sz)],
      ['viewBox', '0 0 24 24'],
      ['fill', 'none'],
      ['stroke', 'currentColor'],
      ['stroke-width', '1.8'],
      ['stroke-linecap', 'round'],
      ['stroke-linejoin', 'round'],
      ['aria-hidden', 'true'],
    ]) {
      svg.setAttribute(k, v);
    }
    for (const d of ICONS[iconName] || []) {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    }
    return svg;
  }

  function mkExternalBtn() {
    const btn = el('button', 'wb-btn wb-office-open-ext');
    btn.type = 'button';
    btn.title = tr('openExternal');
    btn.setAttribute('aria-label', tr('openExternal'));
    btn.setAttribute('data-testid', 'wb-office-open-external');
    btn.append(mkSvg('external', 14), el('span', '', tr('openExternal')));
    btn.onclick = () => {
      if (typeof onOpenExternal === 'function') onOpenExternal();
    };
    return btn;
  }

  function appendDocxRuns(parent, runs) {
    if (!Array.isArray(runs)) return;
    for (const r of runs) {
      if (!r || typeof r !== 'object') continue;
      if (r.type === 'br') {
        parent.appendChild(document.createElement('br'));
        continue;
      }
      if (r.type === 'image') {
        const src = String(r.src || '');
        if (SAFE_DATA_IMG_RE.test(src)) {
          const img = el('img', 'wb-md-img');
          img.src = src;
          img.alt = String(r.alt || '');
          img.loading = 'lazy';
          parent.appendChild(img);
        }
        continue;
      }
      if (r.type === 'text') {
        const txt = String(r.text ?? '');
        if (!txt) continue;
        let node = document.createTextNode(txt);
        if (r.code) {
          const codeEl = el('code', 'wb-md-inline-code');
          codeEl.appendChild(node);
          node = codeEl;
        }
        if (r.underline) {
          const uEl = el('span', 'wb-office-u');
          uEl.appendChild(node);
          node = uEl;
        }
        if (r.strike) {
          const delEl = el('del', 'wb-md-del');
          delEl.appendChild(node);
          node = delEl;
        }
        if (r.italic) {
          const emEl = el('em', 'wb-md-em');
          emEl.appendChild(node);
          node = emEl;
        }
        if (r.bold) {
          const strongEl = el('strong', 'wb-md-strong');
          strongEl.appendChild(node);
          node = strongEl;
        }
        parent.appendChild(node);
      }
    }
  }

  function extractDocxPlainText(blocks) {
    const lines = [];
    const runsToText = (runs) =>
      (Array.isArray(runs) ? runs : [])
        .map((r) => (r?.type === 'text' ? r.text : r?.type === 'br' ? '\n' : ''))
        .join('');
    for (const b of Array.isArray(blocks) ? blocks : []) {
      if (b.type === 'heading' || b.type === 'paragraph') {
        lines.push(runsToText(b.runs));
      } else if (b.type === 'list') {
        (b.items || []).forEach((item, idx) => {
          const prefix = b.ordered ? `${idx + 1}. ` : '- ';
          lines.push(`${'  '.repeat(item.level || 0)}${prefix}${runsToText(item.runs)}`);
        });
      } else if (b.type === 'table') {
        for (const row of b.rows || []) {
          lines.push((row.cells || []).map((c) => runsToText(c.runs).replace(/\s+/g, ' ').trim()).join('\t'));
        }
      }
    }
    return lines.join('\n\n');
  }

  // ── Excel (.xlsx) Stage ──────────────────────────────────────────────────
  function mountXlsxStage({ state, toolsEl, stageEl, setMetaPills }) {
    toolsEl.replaceChildren();
    stageEl.replaceChildren();

    let activeSheet = 0;
    let currentPage = 1;
    let pageSize = 200;
    let searchQuery = '';
    let reqSeq = 0;
    let debounceTimer = 0;
    let disposed = false;
    let selectedCell = { ref: '', text: '' };
    let selectedTdEl = null;

    const btnOpenExt = mkExternalBtn();
    toolsEl.appendChild(btnOpenExt);

    const tableBar = el('div', 'wb-table-bar');
    const searchInput = el('input', 'wb-input');
    searchInput.type = 'search';
    searchInput.placeholder = tr('filterPh');
    searchInput.style.minWidth = '200px';

    const rightControls = el('div', 'wb-top-right');
    const countPill = el('span', 'wb-pill', '');
    const btnPrev = el('button', 'wb-btn', tr('prevPage'));
    const pageInfo = el('span', 'wb-mono-readout', '1 / 1');
    const btnNext = el('button', 'wb-btn', tr('nextPage'));
    btnPrev.type = btnNext.type = 'button';
    btnPrev.disabled = btnNext.disabled = true;
    rightControls.append(countPill, btnPrev, pageInfo, btnNext);
    tableBar.append(searchInput, rightControls);

    const cellBar = el('div', 'wb-office-cellbar');
    const cellRefTag = el('span', 'wb-office-cell-ref', '—');
    const cellValSpan = el('span', 'wb-office-cell-val', tr('officeReadOnlyHint'));
    const btnCopyCell = el('button', 'wb-btn wb-md-mini-btn', tr('copyCell'));
    btnCopyCell.type = 'button';
    btnCopyCell.disabled = true;
    btnCopyCell.onclick = () => {
      if (selectedCell.text !== '') void copyPlainText(selectedCell.text);
    };
    cellBar.append(cellRefTag, cellValSpan, btnCopyCell);

    const tabsBar = el('div', 'wb-office-tabs');
    tabsBar.setAttribute('role', 'tablist');

    const scrollWrap = el('div', 'wb-table-scroll');
    const tableEl = el('table', 'wb-table');

    stageEl.append(tableBar, tabsBar, cellBar, scrollWrap);

    function selectCell(td, ref, val) {
      if (selectedTdEl && selectedTdEl !== td) {
        selectedTdEl.removeAttribute('data-selected');
      }
      selectedTdEl = td;
      if (td) td.setAttribute('data-selected', '1');
      selectedCell = { ref, text: val };
      cellRefTag.textContent = ref || '—';
      cellValSpan.textContent = val || '';
      cellValSpan.title = val || '';
      btnCopyCell.disabled = val === '';
    }

    function renderSheetTabs(sheets, activeIdx) {
      tabsBar.replaceChildren();
      if (!Array.isArray(sheets) || sheets.length === 0) {
        tabsBar.hidden = true;
        return;
      }
      tabsBar.hidden = false;
      for (const sh of sheets) {
        const btn = el('button', 'wb-office-tab', sh.name);
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('data-active', sh.index === activeIdx ? '1' : '0');
        btn.onclick = () => {
          if (sh.index === activeSheet) return;
          activeSheet = sh.index;
          currentPage = 1;
          selectCell(null, '', '');
          void loadSheetData();
        };
        tabsBar.appendChild(btn);
      }
    }

    function buildMergeMaps(merges, pageRowNumbers) {
      const topLeft = new Map();
      const covered = new Set();
      if (!Array.isArray(merges) || merges.length === 0 || !pageRowNumbers.length) {
        return { topLeft, covered };
      }
      const rowPosByNum = new Map();
      pageRowNumbers.forEach((rn, idx) => rowPosByNum.set(rn, idx));

      for (const m of merges) {
        const startIdx = rowPosByNum.get(m.startRow);
        if (startIdx === undefined) continue;
        let spanRows = 1;
        for (let r = m.startRow + 1; r <= m.endRow; r += 1) {
          if (rowPosByNum.has(r)) spanRows += 1;
          else break;
        }
        const spanCols = Math.max(1, m.endCol - m.startCol + 1);
        if (spanRows === 1 && spanCols === 1) continue;
        topLeft.set(`${m.startRow}:${m.startCol}`, { rowSpan: spanRows, colSpan: spanCols });
        for (let r = m.startRow; r < m.startRow + spanRows; r += 1) {
          for (let c = m.startCol; c <= m.endCol; c += 1) {
            if (r === m.startRow && c === m.startCol) continue;
            covered.add(`${r}:${c}`);
          }
        }
      }
      return { topLeft, covered };
    }

    function renderSheetPayload(data) {
      activeSheet = data.activeSheetIndex || 0;
      currentPage = data.page || 1;
      const totalPages = data.totalPages || 1;
      const sheets = Array.isArray(data.sheets) ? data.sheets : [];
      renderSheetTabs(sheets, activeSheet);

      const rowLabel = data.query
        ? `${data.filteredRows} / ${data.totalRows} ${tr('rowsUnit')}`
        : `${data.totalRows} ${tr('rowsUnit')}`;
      const colLabel = `${data.totalCols} ${tr('colsUnit')}`;
      countPill.textContent = `${rowLabel} · ${colLabel}`;
      const pills = [
        sheets.length > 1 ? `${sheets.length} ${tr('sheetsUnit')}` : data.activeSheetName || 'XLSX',
        `${data.totalRows} ${tr('rowsUnit')}`,
        colLabel,
      ];
      if (data.colsTruncated) pills.push(tr('officeColsTruncated'));
      if (state.meta?.size) pills.push(formatBytes(state.meta.size));
      setMetaPills(pills);

      pageInfo.textContent = `${currentPage} / ${totalPages}`;
      btnPrev.disabled = currentPage <= 1;
      btnNext.disabled = currentPage >= totalPages;

      tableEl.replaceChildren();
      const colHeaders = Array.isArray(data.colHeaders) ? data.colHeaders : [];
      const rows = Array.isArray(data.rows) ? data.rows : [];
      if (colHeaders.length === 0 || rows.length === 0) {
        scrollWrap.replaceChildren(el('div', 'wb-empty', tr('emptyData')));
        return;
      }
      if (!scrollWrap.contains(tableEl)) scrollWrap.replaceChildren(tableEl);

      const thead = document.createElement('thead');
      const headTr = document.createElement('tr');
      headTr.appendChild(el('th', 'wb-col-idx', '#'));
      for (const h of colHeaders) {
        headTr.appendChild(el('th', '', h));
      }
      thead.appendChild(headTr);

      const { topLeft, covered } = buildMergeMaps(data.merges, rows.map((r) => r.rowNumber));
      const tbody = document.createElement('tbody');
      for (const row of rows) {
        const trEl = document.createElement('tr');
        trEl.appendChild(el('td', 'wb-col-idx', String(row.rowNumber)));
        const cells = Array.isArray(row.cells) ? row.cells : [];
        for (let c = 0; c < colHeaders.length; c += 1) {
          const key = `${row.rowNumber}:${c}`;
          if (covered.has(key)) continue;
          const val = cells[c] !== undefined ? String(cells[c]) : '';
          const td = el('td', '', val);
          const span = topLeft.get(key);
          if (span) {
            if (span.colSpan > 1) td.colSpan = span.colSpan;
            if (span.rowSpan > 1) td.rowSpan = span.rowSpan;
          }
          if (val.length > 36) td.title = val;
          const cellRef = `${colHeaders[c]}${row.rowNumber}`;
          td.onclick = () => selectCell(td, cellRef, val);
          td.ondblclick = () => {
            selectCell(td, cellRef, val);
            if (val !== '') void copyPlainText(val);
          };
          trEl.appendChild(td);
        }
        tbody.appendChild(trEl);
      }
      tableEl.append(thead, tbody);
    }

    async function loadSheetData() {
      const seq = ++reqSeq;
      scrollWrap.replaceChildren(el('div', 'wb-empty', tr('loading')));
      try {
        const url = buildApiUrl('/office/xlsx', {
          sheet: activeSheet,
          page: currentPage,
          pageSize,
          q: searchQuery,
        });
        const res = await fetch(url);
        const data = await res.json();
        if (disposed || seq !== reqSeq) return;
        if (!res.ok || data?.ok === false) {
          scrollWrap.replaceChildren(el('div', 'wb-empty', `${tr('loadError')}${data?.error ? ': ' + data.error : ''}`));
          return;
        }
        renderSheetPayload(data);
      } catch {
        if (!disposed && seq === reqSeq) {
          scrollWrap.replaceChildren(el('div', 'wb-empty', tr('loadError')));
        }
      }
    }

    searchInput.oninput = () => {
      searchQuery = searchInput.value || '';
      currentPage = 1;
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (!disposed) void loadSheetData();
      }, 180);
    };
    btnPrev.onclick = () => {
      if (currentPage > 1) {
        currentPage -= 1;
        void loadSheetData();
      }
    };
    btnNext.onclick = () => {
      currentPage += 1;
      void loadSheetData();
    };

    if (state.initialOfficeData && state.initialOfficeData.kind === 'xlsx') {
      const initData = state.initialOfficeData;
      state.initialOfficeData = null;
      if (initData.ok === false) {
        scrollWrap.replaceChildren(el('div', 'wb-empty', `${tr('loadError')}${initData.error ? ': ' + initData.error : ''}`));
      } else {
        renderSheetPayload(initData);
      }
    } else if (state.initialOfficeData && state.initialOfficeData.ok === false) {
      const initErr = state.initialOfficeData;
      state.initialOfficeData = null;
      scrollWrap.replaceChildren(el('div', 'wb-empty', `${tr('loadError')}${initErr.error ? ': ' + initErr.error : ''}`));
    } else {
      void loadSheetData();
    }

    const cleanup = () => {
      disposed = true;
      if (debounceTimer) clearTimeout(debounceTimer);
      searchInput.oninput = null;
    };
    cleanup.reload = () => void loadSheetData();
    cleanup.getState = () => ({ mode: 'table', canAnnotate: false });
    return cleanup;
  }

  // ── Word (.docx) Stage ───────────────────────────────────────────────────
  function mountDocxStage({ state, toolsEl, stageEl, setMetaPills }) {
    toolsEl.replaceChildren();
    stageEl.replaceChildren();

    let disposed = false;
    let tocOpen = false;
    let widthMode = 'centered';
    let plainTextCache = '';

    const shell = el('div', 'wb-md-shell');
    const scroll = el('div', 'wb-md-scroll');
    const canvas = el('div', 'wb-md-canvas');
    canvas.setAttribute('data-width', widthMode);
    const article = el('article', 'wb-md-article');
    canvas.appendChild(article);
    scroll.appendChild(canvas);
    shell.appendChild(scroll);
    stageEl.appendChild(shell);

    let tocPop = null;
    let btnToc = null;

    const setTocOpen = (open) => {
      tocOpen = Boolean(open && tocPop);
      if (tocPop) {
        tocPop.hidden = !tocOpen;
        tocPop.setAttribute('data-open', tocOpen ? '1' : '0');
      }
      if (btnToc) btnToc.setAttribute('data-active', tocOpen ? '1' : '0');
    };

    const btnWidth = el('button', 'wb-btn wb-icon-btn');
    btnWidth.type = 'button';
    btnWidth.title = tr('fullWidth');
    btnWidth.setAttribute('aria-label', tr('fullWidth'));
    btnWidth.appendChild(mkSvg('width', 16));
    btnWidth.onclick = () => {
      widthMode = widthMode === 'full' ? 'centered' : 'full';
      canvas.setAttribute('data-width', widthMode);
      const lbl = widthMode === 'full' ? tr('narrowWidth') : tr('fullWidth');
      btnWidth.title = lbl;
      btnWidth.setAttribute('aria-label', lbl);
      btnWidth.setAttribute('data-active', widthMode === 'full' ? '1' : '0');
      btnWidth.replaceChildren(mkSvg(widthMode === 'full' ? 'widthIn' : 'width', 16));
    };

    const btnCopy = el('button', 'wb-btn wb-icon-btn');
    btnCopy.type = 'button';
    btnCopy.title = tr('copyText');
    btnCopy.setAttribute('aria-label', tr('copyText'));
    btnCopy.appendChild(mkSvg('copy', 16));
    btnCopy.onclick = () => void copyPlainText(plainTextCache);

    const btnOpenExt = mkExternalBtn();
    toolsEl.append(btnWidth, btnCopy, btnOpenExt);

    const onDocClick = (ev) => {
      if (tocOpen && tocPop && !tocPop.contains?.(ev?.target) && !btnToc?.contains?.(ev?.target)) {
        setTocOpen(false);
      }
    };
    const onKeyDown = (ev) => {
      if (tocOpen && ev?.key === 'Escape') setTocOpen(false);
    };
    document.addEventListener?.('click', onDocClick);
    document.addEventListener?.('keydown', onKeyDown);

    function renderDocxPayload(data) {
      article.replaceChildren();
      const blocks = Array.isArray(data.blocks) ? data.blocks : [];
      const outline = Array.isArray(data.outline) ? data.outline : [];
      plainTextCache = extractDocxPlainText(blocks);

      const headingEls = new Map();
      for (const b of blocks) {
        if (b.type === 'heading') {
          const lvl = Math.min(Math.max(1, Number(b.level) || 1), 6);
          const hEl = el(`h${lvl}`, `wb-md-h wb-md-h${lvl}`);
          if (b.id) {
            hEl.id = String(b.id);
            headingEls.set(hEl.id, hEl);
          }
          appendDocxRuns(hEl, b.runs);
          article.appendChild(hEl);
        } else if (b.type === 'paragraph') {
          const pEl = el('p', 'wb-md-p');
          appendDocxRuns(pEl, b.runs);
          article.appendChild(pEl);
        } else if (b.type === 'list') {
          const listEl = el(b.ordered ? 'ol' : 'ul', 'wb-md-list');
          for (const item of b.items || []) {
            const li = el('li', 'wb-md-li');
            if (item.level > 0) li.style.marginLeft = `${Math.min(item.level, 5) * 16}px`;
            appendDocxRuns(li, item.runs);
            listEl.appendChild(li);
          }
          article.appendChild(listEl);
        } else if (b.type === 'table') {
          const wrap = el('div', 'wb-md-table-scroll');
          const tbl = el('table', 'wb-md-table');
          const tbody = document.createElement('tbody');
          let thead = null;
          (b.rows || []).forEach((row, rIdx) => {
            const trEl = document.createElement('tr');
            const useTh = Boolean(row.isHeader) || (rIdx === 0 && (b.rows || []).length > 1);
            for (const cell of row.cells || []) {
              const td = el(useTh ? 'th' : 'td');
              if (cell.colSpan && cell.colSpan > 1) td.colSpan = cell.colSpan;
              appendDocxRuns(td, cell.runs);
              trEl.appendChild(td);
            }
            if (useTh && rIdx === 0) {
              thead = document.createElement('thead');
              thead.appendChild(trEl);
            } else {
              tbody.appendChild(trEl);
            }
          });
          if (thead) tbl.appendChild(thead);
          tbl.appendChild(tbody);
          wrap.appendChild(tbl);
          article.appendChild(wrap);
        }
      }

      if (!article.children.length) {
        article.appendChild(el('div', 'wb-empty', tr('emptyData')));
      }

      if (outline.length >= 1) {
        btnToc = el('button', 'wb-btn wb-icon-btn wb-md-toc-btn');
        btnToc.type = 'button';
        btnToc.title = tr('mdToc');
        btnToc.setAttribute('aria-label', tr('mdToc'));
        btnToc.appendChild(mkSvg('toc', 16));
        btnToc.onclick = (e) => {
          e?.stopPropagation?.();
          setTocOpen(!tocOpen);
        };
        toolsEl.insertBefore(btnToc, toolsEl.firstChild);

        tocPop = el('nav', 'wb-md-toc-pop');
        tocPop.hidden = true;
        tocPop.setAttribute('data-open', '0');
        for (const item of outline) {
          const lv = Math.min(Math.max(1, Number(item.level) || 1), 4);
          const btn = el('button', `wb-md-toc-item wb-md-toc-lv${lv}`, item.text);
          btn.type = 'button';
          btn.title = item.text;
          btn.onclick = () => {
            const target = headingEls.get(item.id);
            target?.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
            setTocOpen(false);
          };
          tocPop.appendChild(btn);
        }
        shell.appendChild(tocPop);
      }

      const pills = ['DOCX', tr('officeReadOnlyHint')];
      if (state.meta?.size) pills.push(formatBytes(state.meta.size));
      setMetaPills(pills);
    }

    async function loadDocx() {
      try {
        const res = await fetch(buildApiUrl('/office/docx'));
        const data = await res.json();
        if (disposed) return;
        if (!res.ok || data?.ok === false) {
          article.replaceChildren(el('div', 'wb-empty', `${tr('loadError')}${data?.error ? ': ' + data.error : ''}`));
          return;
        }
        renderDocxPayload(data);
      } catch {
        if (!disposed) {
          article.replaceChildren(el('div', 'wb-empty', tr('loadError')));
        }
      }
    }

    if (state.initialOfficeData && state.initialOfficeData.kind === 'docx') {
      const initData = state.initialOfficeData;
      state.initialOfficeData = null;
      if (initData.ok === false) {
        article.replaceChildren(el('div', 'wb-empty', `${tr('loadError')}${initData.error ? ': ' + initData.error : ''}`));
      } else {
        renderDocxPayload(initData);
      }
    } else if (state.initialOfficeData && state.initialOfficeData.ok === false) {
      const initErr = state.initialOfficeData;
      state.initialOfficeData = null;
      article.replaceChildren(el('div', 'wb-empty', `${tr('loadError')}${initErr.error ? ': ' + initErr.error : ''}`));
    } else {
      article.appendChild(el('div', 'wb-empty', tr('loading')));
      void loadDocx();
    }

    const cleanup = () => {
      disposed = true;
      document.removeEventListener?.('click', onDocClick);
      document.removeEventListener?.('keydown', onKeyDown);
    };
    cleanup.toggleToc = () => setTocOpen(!tocOpen);
    cleanup.reload = () => void loadDocx();
    cleanup.getState = () => ({ mode: 'read', canAnnotate: false, rawText: plainTextCache });
    return cleanup;
  }

  return { mountXlsxStage, mountDocxStage };
}
