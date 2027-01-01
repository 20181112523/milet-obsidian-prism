// Obsidian Prism Main-Screen Stats Dashboard Controller (PowerTools-style, 5 tabs, Shadow DOM, 0 innerHTML)
(function (G) {
  'use strict';
  if (!G) return;

  const WIN = typeof window !== 'undefined' ? window : G;
  const DOC = typeof document !== 'undefined' ? document : WIN?.document || null;
  const HOST_ATTR = 'data-ag-prism-stats-stage';
  const TABS = Object.freeze(['overview', 'requests', 'quota', 'archived', 'pricing', 'settings']);
  const NO_TR = [
    ['translate', 'no'], ['data-no-translate', 'true'], ['data-ag-localization-skip', 'true'],
    ['data-agy-no-translate', 'true'], ['data-antigravity-zh-skip', '1'],
    ['data-ag-no-i18n', '1'], ['data-agi18n-ignore', 'true'], ['data-ag-owned', '1'],
  ];

  const getCharts = () => WIN?.__agPrismStatsCharts || G.__agPrismStatsCharts || null;
  const getTabsMod = () => WIN?.__agPrismStatsTabs || G.__agPrismStatsTabs || null;
  const getArchivedTabMod = () => WIN?.__agPrismStatsArchivedTab || G.__agPrismStatsArchivedTab || null;
  const getCss = () => String(WIN?.__agPrismStatsCss || G.__agPrismStatsCss || '');

  function createStatsDashboardController() {
    let host = null, sr = null, scrollEl = null, wrapEl = null, navBtns = new Map(), refreshBtn = null, toastEl = null, toastTimer = 0;
    let openState = false, loading = false, resizeBound = false, keyBound = false, sidebarClickBound = false, activeModalCloser = null;
    const state = {
      tab: 'overview',
      range: '',
      heatmapMetric: 'tokens',
      projectMetric: 'tokens',
      reqQuery: '',
      reqModel: '',
      reqProject: '',
      snapshot: null,
      error: '',
    };

    const getLang = () => {
      const attr = DOC?.documentElement?.getAttribute?.('data-ag-cs-lang') || '';
      if (attr && attr !== 'auto') return attr;
      return WIN?.__agPrismDock?.getState?.()?.lang || WIN?.navigator?.language || 'zh-CN';
    };
    const isZh = () => /^zh/i.test(String(getLang() || ''));
    const tr = (zh, en) => (isZh() ? zh : en);

    const resolveTheme = () => {
      const h = DOC?.documentElement;
      const t = h?.getAttribute?.('data-ag-cs-theme');
      if (t === 'light' || t === 'dark') return t;
      return WIN?.__agPrismDock?.getState?.()?.theme === 'light' ? 'light' : 'dark';
    };

    const callDock = (action, payload = {}) => {
      const b = WIN?.__agPrismDockBridges || G.__agPrismDockBridges;
      if (b && typeof b.callDock === 'function') return b.callDock(action, payload, WIN);
      return Promise.resolve({ ok: false, error: 'bridge_offline' });
    };

    const showToast = (msg) => {
      if (!sr || !DOC) return;
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
      if (!toastEl) {
        toastEl = DOC.createElement('div');
        toastEl.className = 'st-toast';
        sr.appendChild(toastEl);
      }
      toastEl.textContent = String(msg || '');
      toastEl.hidden = false;
      toastTimer = setTimeout(() => { if (toastEl) toastEl.hidden = true; toastTimer = 0; }, 2200);
    };

    const syncStageGeometry = () => {
      if (!host || !DOC) return;
      let leftPx = 0;
      const sb = DOC.querySelector?.('aside, [data-testid="conversation-list-sidebar"], [data-testid="sidebar"]');
      if (sb && typeof sb.getBoundingClientRect === 'function') {
        const r = sb.getBoundingClientRect();
        if (r && r.width > 40 && r.left <= 8 && r.right < (WIN?.innerWidth || 1280) - 240) {
          leftPx = Math.round(r.right);
        }
      }
      let topPx = 0;
      const tb = DOC.querySelector?.('[data-testid="title-menu-bar"], [data-testid="custom-window-controls"]');
      if (tb && typeof tb.getBoundingClientRect === 'function') {
        const r = tb.getBoundingClientRect();
        if (r && r.height >= 24 && r.height <= 64) topPx = Math.round(r.bottom);
      }
      let rightPx = 0;
      const dockHost = DOC.querySelector?.('[data-testid="ag-prism-dock-host"]');
      if (dockHost && dockHost.getAttribute?.('data-dock-open') === '1' && dockHost.getAttribute?.('data-dock-layout') === 'pinned') {
        const r = dockHost.getBoundingClientRect?.();
        if (r && r.width > 200) rightPx = Math.round(r.width);
      }
      host.style.setProperty('--st-left', `${leftPx}px`);
      host.style.setProperty('--st-top', `${topPx}px`);
      host.style.setProperty('--st-right', `${rightPx}px`);
      host.setAttribute('data-theme', resolveTheme());
    };

    const emitState = () => {
      try {
        const CE = WIN?.CustomEvent;
        if (typeof CE === 'function') {
          WIN.dispatchEvent(new CE('ag-prism-stats-state', { detail: { open: openState, tab: state.tab } }));
        }
      } catch {}
    };

    const onKeyDown = (e) => {
      if (openState && (e.key === 'Escape' || e.code === 'Escape')) {
        e.preventDefault?.();
        if (typeof activeModalCloser === 'function') { activeModalCloser(); return; }
        close();
      }
    };
    const onResize = () => { if (openState) syncStageGeometry(); };
    const onSidebarClick = (e) => {
      if (!openState || !DOC) return;
      const sb = DOC.querySelector?.('aside, [data-testid="conversation-list-sidebar"], [data-testid="sidebar"]');
      if (sb && sb.contains(e.target) && e.target?.closest?.('a, button, [role="button"], [data-testid*="conversation"]')) {
        close();
      }
    };

    const ensureHost = () => {
      if (host && host.isConnected && sr) return true;
      if (!DOC?.body) return false;
      const C = getCharts();
      if (!C) return false;
      const { mk, mkSvg } = C;

      host = DOC.createElement('div');
      host.setAttribute(HOST_ATTR, '1');
      for (const [k, v] of NO_TR) host.setAttribute(k, v);
      host.hidden = true;
      sr = host.attachShadow({ mode: 'open' });
      sr.appendChild(mk(DOC, 'style', { text: getCss() }));

      const brandIco = mk(DOC, 'span', { cls: 'st-brand-ico' }, [
        mkSvg(DOC, 'svg', { viewBox: '0 0 24 24', width: 15, height: 15, fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
          mkSvg(DOC, 'path', { d: 'M18 20V10' }),
          mkSvg(DOC, 'path', { d: 'M12 20V4' }),
          mkSvg(DOC, 'path', { d: 'M6 20v-6' }),
        ]),
      ]);
      const brand = mk(DOC, 'div', { cls: 'st-brand' }, [
        brandIco,
        mk(DOC, 'span', { text: tr('统计面板', 'PowerStats') }),
      ]);

      const nav = mk(DOC, 'nav', { cls: 'st-nav', attrs: { role: 'tablist' } });
      navBtns.clear();
      const tabLabels = {
        overview: tr('概览', 'Overview'),
        requests: tr('请求事件', 'Requests'),
        quota: tr('额度', 'Quota'),
        archived: tr('已归档', 'Archived'),
        pricing: tr('价格', 'Pricing'),
        settings: tr('设置', 'Settings'),
      };
      for (const id of TABS) {
        const b = mk(DOC, 'button', {
          cls: 'st-tab',
          text: tabLabels[id],
          attrs: { type: 'button', role: 'tab', 'data-tab': id },
          on: { click: () => { state.tab = id; render(); emitState(); } },
        });
        navBtns.set(id, b);
        nav.appendChild(b);
      }

      refreshBtn = mk(DOC, 'button', {
        cls: 'st-icon-btn',
        title: tr('刷新数据', 'Refresh'),
        attrs: { type: 'button', 'aria-label': tr('刷新数据', 'Refresh') },
        on: {
          click: () => {
            if (state.tab === 'archived' && wrapEl?.firstChild?.__reloadArchived) {
              void wrapEl.firstChild.__reloadArchived();
            } else {
              void fetchSnapshot(true);
            }
          },
        },
      }, [
        mkSvg(DOC, 'svg', { viewBox: '0 0 24 24', width: 15, height: 15, fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
          mkSvg(DOC, 'path', { d: 'M21 12a9 9 0 1 1-2.64-6.36L21 8' }),
          mkSvg(DOC, 'path', { d: 'M21 3v5h-5' }),
        ]),
      ]);

      const closeBtn = mk(DOC, 'button', {
        cls: 'st-icon-btn',
        title: tr('关闭统计面板 (Esc)', 'Close (Esc)'),
        attrs: { type: 'button', 'aria-label': tr('关闭', 'Close') },
        on: { click: () => close() },
      }, [
        mkSvg(DOC, 'svg', { viewBox: '0 0 24 24', width: 15, height: 15, fill: 'none', stroke: 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [
          mkSvg(DOC, 'path', { d: 'M18 6L6 18' }),
          mkSvg(DOC, 'path', { d: 'M6 6l12 12' }),
        ]),
      ]);

      nav.appendChild(refreshBtn);
      nav.appendChild(closeBtn);

      const head = mk(DOC, 'header', { cls: 'st-head' }, [
        mk(DOC, 'div', { cls: 'st-head-inner' }, [brand, nav]),
      ]);
      wrapEl = mk(DOC, 'div', { cls: 'st-wrap' });
      scrollEl = mk(DOC, 'main', { cls: 'st-scroll' }, [wrapEl]);
      sr.appendChild(mk(DOC, 'div', { cls: 'st-shell' }, [head, scrollEl]));

      const portal = DOC.getElementById?.('ag-prism-overlay-portal') || DOC.body;
      portal.appendChild(host);
      if (!resizeBound && WIN?.addEventListener) { WIN.addEventListener('resize', onResize); resizeBound = true; }
      if (!keyBound && WIN?.addEventListener) { WIN.addEventListener('keydown', onKeyDown); keyBound = true; }
      if (!sidebarClickBound && DOC?.addEventListener) { DOC.addEventListener('click', onSidebarClick, true); sidebarClickBound = true; }
      return true;
    };

    const renderSeg = (C, active, opts, onPick) => C.mk(DOC, 'div', { cls: 'st-seg' },
      opts.map(([val, lbl]) => C.mk(DOC, 'button', {
        cls: val === active ? 'st-seg-btn is-active' : 'st-seg-btn',
        text: lbl,
        attrs: { type: 'button' },
        on: { click: () => onPick(val) },
      }))
    );

    const renderOverview = (C, snap) => {
      const { mk, mkSvg, fmtTokens, fmtCount, fmtCost, fmtPct, fmtShortDate, fmtFullDate, renderSparkline, renderDonut, renderHeatmap, renderHealthTimeline, PALETTE } = C;
      const frag = DOC.createDocumentFragment();

      // Period bar
      const rangeSel = mk(DOC, 'select', { cls: 'st-select' }, [
        ['cycle', tr('本轮周限额内用量', 'Current Weekly Cycle')],
        ['today', tr('今日用量', 'Today')],
        ['7d', tr('近 7 天', 'Last 7 Days')],
        ['30d', tr('近 30 天', 'Last 30 Days')],
        ['all', tr('全部记录', 'All Time')],
      ].map(([v, l]) => mk(DOC, 'option', { text: l, attrs: { value: v, ...(snap.range === v ? { selected: '' } : null) } })));
      rangeSel.addEventListener('change', () => { state.range = rangeSel.value; void fetchSnapshot(false); });

      const cw = snap.cycleWindow || {};
      const resetParts = (cw.resets || []).map((r) => `${r.label} ${fmtShortDate(r.resetAtMs)}`).join(' / ');
      const periodMeta = snap.range === 'cycle' && cw.startMs
        ? `${fmtFullDate(cw.startMs)} - ${tr('现在', 'Now')}${resetParts ? ` (${resetParts} ${tr('重置', 'resets')})` : ''}`
        : `${tr('更新于', 'Updated')} ${fmtShortDate(snap.generatedAt)}`;
      frag.appendChild(mk(DOC, 'div', { cls: 'st-period' }, [rangeSel, mk(DOC, 'span', { cls: 'st-period-meta', text: periodMeta })]));

      // 3 KPI Cards
      const k = snap.kpis || {};
      const sp = Array.isArray(snap.sparkline) ? snap.sparkline : [];
      const kpiGrid = mk(DOC, 'div', { cls: 'st-kpi-grid' }, [
        mk(DOC, 'div', { cls: 'st-kpi' }, [
          mk(DOC, 'div', { cls: 'st-kpi-top' }, [
            mk(DOC, 'span', { text: tr('请求次数', 'Requests') }),
            mk(DOC, 'span', { cls: 'st-kpi-ico' }, [mkSvg(DOC, 'svg', { viewBox: '0 0 24 24', width: 13, height: 13, fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [mkSvg(DOC, 'path', { d: 'M13 2L3 14h9l-1 8 10-12h-9l1-8z' })])]),
          ]),
          mk(DOC, 'div', { cls: 'st-kpi-val', text: fmtCount(k.calls) }),
          mk(DOC, 'div', { cls: 'st-kpi-sub' }, [
            mk(DOC, 'span', { cls: 'st-kpi-ok', text: `● ${k.successCalls || 0} ${tr('成功', 'OK')}` }),
          ]),
          renderSparkline(DOC, sp.map((d) => d.calls), '#4f8bff'),
        ]),
        mk(DOC, 'div', { cls: 'st-kpi' }, [
          mk(DOC, 'div', { cls: 'st-kpi-top' }, [
            mk(DOC, 'span', { text: tr('累计 Token', 'Total Tokens') }),
            mk(DOC, 'span', { cls: 'st-kpi-ico' }, [mkSvg(DOC, 'svg', { viewBox: '0 0 24 24', width: 13, height: 13, fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [mkSvg(DOC, 'path', { d: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5' })])]),
          ]),
          mk(DOC, 'div', { cls: 'st-kpi-val', text: fmtTokens(k.totalTokens) }),
          mk(DOC, 'div', { cls: 'st-kpi-sub' }, [
            mk(DOC, 'span', { text: `${fmtTokens(k.inputTokens)} ${tr('输入', 'In')} / ${fmtTokens(k.outputTokens)} ${tr('输出', 'Out')}` }),
            mk(DOC, 'span', { cls: 'st-kpi-ok', text: `${tr('缓存命中', 'Cache')} ${fmtPct(k.cacheHitRate)} (${fmtTokens(k.cacheReadTokens)})` }),
          ]),
          renderSparkline(DOC, sp.map((d) => d.tokens), '#4f8bff'),
        ]),
        mk(DOC, 'div', { cls: 'st-kpi' }, [
          mk(DOC, 'div', { cls: 'st-kpi-top' }, [
            mk(DOC, 'span', { text: tr('费用', 'Estimated Cost') }),
            mk(DOC, 'span', { cls: 'st-kpi-ico' }, [mkSvg(DOC, 'svg', { viewBox: '0 0 24 24', width: 13, height: 13, fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [mkSvg(DOC, 'path', { d: 'M12 1v22M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6' })])]),
          ]),
          mk(DOC, 'div', { cls: 'st-kpi-val', text: fmtCost(k.costUsd, snap.prefs) }),
          mk(DOC, 'div', { cls: 'st-kpi-sub' }, [
            mk(DOC, 'span', { text: `${tr('单次均价', 'Avg / req')} ${fmtCost(k.avgCostUsd, snap.prefs)}` }),
          ]),
          renderSparkline(DOC, sp.map((d) => d.costUsd), '#4f8bff'),
        ]),
      ]);
      frag.appendChild(kpiGrid);

      // Heatmap
      frag.appendChild(mk(DOC, 'div', { cls: 'st-card' }, [
        mk(DOC, 'div', { cls: 'st-card-hd' }, [
          mk(DOC, 'span', { cls: 'st-card-title', text: tr('用量热力图', 'Usage Heatmap') }),
          renderSeg(C, state.heatmapMetric, [['tokens', 'Token'], ['calls', tr('请求', 'Req')], ['cost', tr('费用', 'Cost')]], (m) => { state.heatmapMetric = m; render(); }),
        ]),
        renderHeatmap(DOC, snap.heatmap, state.heatmapMetric, snap.prefs),
      ]));

      // Model Health Timeline
      frag.appendChild(mk(DOC, 'div', { cls: 'st-card' }, [
        mk(DOC, 'div', { cls: 'st-card-hd' }, [
          mk(DOC, 'span', { cls: 'st-card-title', text: tr('模型健康时间线', 'Model Health Timeline') }),
          mk(DOC, 'span', { cls: 'st-card-sub', text: `100% ${tr('成功', 'Success')}` }),
        ]),
        renderHealthTimeline(DOC, snap.modelHealth),
      ]));

      // Two Donuts: Token Distribution & Cost Distribution
      const models = Array.isArray(snap.models) ? snap.models : [];
      frag.appendChild(mk(DOC, 'div', { cls: 'st-donut-grid' }, [
        mk(DOC, 'div', { cls: 'st-card' }, [
          mk(DOC, 'div', { cls: 'st-card-title', text: tr('Token 分布', 'Token Distribution') }),
          renderDonut(DOC, models.map((m, i) => ({ label: m.model, value: m.tokens, color: PALETTE[i % PALETTE.length] })), {
            centerMain: fmtTokens(k.totalTokens),
            centerSub: 'Token',
            valueFormatter: fmtTokens,
          }),
        ]),
        mk(DOC, 'div', { cls: 'st-card' }, [
          mk(DOC, 'div', { cls: 'st-card-title', text: tr('费用分布', 'Cost Distribution') }),
          renderDonut(DOC, [...models].sort((a, b) => b.costUsd - a.costUsd).map((m, i) => ({ label: m.model, value: m.costUsd, color: PALETTE[i % PALETTE.length] })), {
            centerMain: fmtCost(k.costUsd, snap.prefs),
            centerSub: snap.prefs?.currency === 'CNY' ? tr('费用 (CNY)', 'Cost (CNY)') : tr('费用 (USD)', 'Cost (USD)'),
            valueFormatter: (v) => fmtCost(v, snap.prefs),
          }),
        ]),
      ]));

      // Project Usage Stats
      const projects = Array.isArray(snap.projects) ? snap.projects : [];
      const pickProjVal = (p) => (state.projectMetric === 'calls' ? p.calls : state.projectMetric === 'cost' ? p.costUsd : p.tokens);
      const sortedProjs = [...projects].sort((a, b) => pickProjVal(b) - pickProjVal(a));
      const projTotal = sortedProjs.reduce((s, p) => s + (Number(pickProjVal(p)) || 0), 0);
      const projList = mk(DOC, 'div', { cls: 'st-proj-list' });
      for (let i = 0; i < Math.min(8, sortedProjs.length); i++) {
        const p = sortedProjs[i];
        const col = PALETTE[i % PALETTE.length];
        const val = pickProjVal(p);
        const valStr = state.projectMetric === 'calls' ? fmtCount(val) : state.projectMetric === 'cost' ? fmtCost(val, snap.prefs) : fmtTokens(val);
        const share = projTotal > 0 ? fmtPct(val / projTotal) : '0.0%';
        const act = Array.isArray(p.activity) ? p.activity : [];
        const maxAct = Math.max(1, ...act);
        const bars = mk(DOC, 'div', { cls: 'st-proj-bars', style: { gridTemplateColumns: `repeat(${Math.max(1, act.length)}, 1fr)` } });
        for (const v of act) {
          const lv = v <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((v / maxAct) * 4)));
          bars.appendChild(mk(DOC, 'div', { cls: 'st-proj-bar', attrs: { 'data-lv': lv } }));
        }
        projList.appendChild(mk(DOC, 'div', { cls: 'st-proj-item' }, [
          mk(DOC, 'div', { cls: 'st-proj-top' }, [
            mk(DOC, 'div', { cls: 'st-proj-left' }, [
              mk(DOC, 'span', { cls: 'st-dot', style: { background: col } }),
              mk(DOC, 'span', { cls: 'st-proj-name', text: p.project === 'Unassigned' ? tr('未归属项目', 'Unassigned') : p.project }),
              mk(DOC, 'span', { cls: 'st-proj-share', text: share }),
            ]),
            mk(DOC, 'div', { cls: 'st-proj-right' }, [
              mk(DOC, 'strong', { text: valStr }),
              mk(DOC, 'span', { text: `${fmtCount(p.calls)} ${tr('次', 'req')}` }),
            ]),
          ]),
          bars,
        ]));
      }

      const projDonut = renderDonut(DOC, sortedProjs.slice(0, 6).map((p, i) => ({
        label: p.project === 'Unassigned' ? tr('未归属项目', 'Unassigned') : p.project,
        value: pickProjVal(p),
        color: PALETTE[i % PALETTE.length],
      })), {
        centerMain: state.projectMetric === 'calls' ? fmtCount(projTotal) : state.projectMetric === 'cost' ? fmtCost(projTotal, snap.prefs) : fmtTokens(projTotal),
        centerSub: state.projectMetric === 'calls' ? tr('请求', 'Requests') : state.projectMetric === 'cost' ? tr('费用', 'Cost') : 'Token',
        valueFormatter: (v) => (state.projectMetric === 'calls' ? fmtCount(v) : state.projectMetric === 'cost' ? fmtCost(v, snap.prefs) : fmtTokens(v)),
      });
      // In project card we show only the donut SVG on the left and rich project rows on the right
      const projSvgOnly = projDonut.firstChild;

      frag.appendChild(mk(DOC, 'div', { cls: 'st-card' }, [
        mk(DOC, 'div', { cls: 'st-card-hd' }, [
          mk(DOC, 'span', { cls: 'st-card-title', text: tr('项目用量统计', 'Project Usage Statistics') }),
          renderSeg(C, state.projectMetric, [['tokens', 'Token'], ['calls', tr('请求', 'Req')], ['cost', tr('费用', 'Cost')]], (m) => { state.projectMetric = m; render(); }),
        ]),
        sortedProjs.length
          ? mk(DOC, 'div', { cls: 'st-proj-body' }, [projSvgOnly, projList])
          : mk(DOC, 'div', { cls: 'st-empty', text: tr('暂无项目用量数据', 'No project usage data') }),
      ]));

      return frag;
    };

    const render = () => {
      if (!wrapEl || !DOC) return;
      const C = getCharts(), T = getTabsMod();
      if (!C || !T) return;
      for (const [id, b] of navBtns.entries()) {
        const active = state.tab === id;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      }
      if (refreshBtn) refreshBtn.classList.toggle('is-spin', loading);
      while (wrapEl.firstChild) wrapEl.firstChild.remove();

      if (state.tab === 'archived') {
        const A = getArchivedTabMod();
        if (A && typeof A.renderArchivedTab === 'function') {
          wrapEl.appendChild(A.renderArchivedTab(DOC, state, C, tr, {
            win: WIN,
            showToast,
            modalHost: sr,
            onOpenModal: (closer) => { activeModalCloser = closer; },
            onCloseModal: () => { activeModalCloser = null; },
          }));
        } else {
          wrapEl.appendChild(C.mk(DOC, 'div', { cls: 'st-empty', text: tr('已归档模块未加载', 'Archived sessions module unavailable') }));
        }
        return;
      }

      if (loading && !state.snapshot) {
        wrapEl.appendChild(C.mk(DOC, 'div', { cls: 'st-empty', text: tr('正在加载统计数据...', 'Loading telemetry statistics...') }));
        return;
      }
      if (state.error && !state.snapshot) {
        wrapEl.appendChild(C.mk(DOC, 'div', { cls: 'st-empty', text: `${tr('加载失败', 'Failed to load')}: ${state.error}` }));
        return;
      }
      const snap = state.snapshot;
      if (!snap) return;

      if (state.tab === 'overview') {
        wrapEl.appendChild(renderOverview(C, snap));
      } else if (state.tab === 'requests') {
        wrapEl.appendChild(T.renderRequestsTab(DOC, snap, state, C, tr));
      } else if (state.tab === 'quota') {
        wrapEl.appendChild(T.renderQuotaTab(DOC, snap, C, tr, () => void fetchSnapshot(true)));
      } else if (state.tab === 'pricing') {
        wrapEl.appendChild(T.renderPricingTab(DOC, snap, C, tr, {
          onRefreshPricing: async () => {
            const res = await callDock('stats-pricing-refresh', {});
            if (res?.ok) {
              showToast(tr(`已拉取官方最新价格（${res.liveCount || 0} 项）`, `Fetched official pricing (${res.liveCount || 0} models)`));
              await fetchSnapshot(false);
            } else {
              showToast(tr(`拉取失败，保留基线快照 (${res?.error || 'network'})`, `Fetch failed, kept baseline (${res?.error || 'network'})`));
            }
          },
          onSavePricing: async (edits) => {
            if (!edits || !Object.keys(edits).length) { showToast(tr('未检测到价格改动', 'No pricing changes')); return; }
            const res = await callDock('stats-prefs-save', { customPricing: edits });
            if (res?.ok) { showToast(tr('价格已保存', 'Pricing saved')); await fetchSnapshot(false); }
            else showToast(tr('保存失败', 'Save failed'));
          },
          onResetPricing: async () => {
            const res = await callDock('stats-pricing-reset', {});
            if (res?.ok) { showToast(tr('已恢复官方价格', 'Reset to official pricing')); await fetchSnapshot(false); }
          },
        }));
      } else if (state.tab === 'settings') {
        wrapEl.appendChild(T.renderSettingsTab(DOC, snap, C, tr, {
          onSavePrefs: async (patch) => {
            const res = await callDock('stats-prefs-save', patch);
            if (res?.ok) {
              if (patch.defaultRange) state.range = patch.defaultRange;
              showToast(tr('设置已保存', 'Settings saved'));
              await fetchSnapshot(false);
            }
          },
          onForceRefresh: () => void fetchSnapshot(true),
        }));
      }
    };

    const fetchSnapshot = async (force = false) => {
      loading = true;
      render();
      try {
        const res = await callDock('stats-snapshot', { range: state.range || undefined, force });
        if (res?.ok && res.snapshot) {
          state.snapshot = res.snapshot;
          state.range = res.snapshot.range || state.range;
          state.error = '';
        } else {
          state.error = String(res?.error || 'unavailable');
        }
      } catch (e) {
        state.error = String(e?.message || e);
      } finally {
        loading = false;
        render();
      }
    };

    const open = (opts = {}) => {
      if (!ensureHost()) return false;
      if (opts?.tab && TABS.includes(opts.tab)) state.tab = opts.tab;
      openState = true;
      host.hidden = false;
      syncStageGeometry();
      render();
      emitState();
      void fetchSnapshot(Boolean(opts?.force));
      return true;
    };

    const close = () => {
      if (!openState) return false;
      openState = false;
      if (host) host.hidden = true;
      emitState();
      return true;
    };

    const toggle = (opts = {}) => (openState ? close() : open(opts));
    const isOpen = () => openState;
    const getState = () => ({ open: openState, tab: state.tab, range: state.range, snapshot: state.snapshot });

    const destroy = () => {
      close();
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
      if (resizeBound && WIN?.removeEventListener) { WIN.removeEventListener('resize', onResize); resizeBound = false; }
      if (keyBound && WIN?.removeEventListener) { WIN.removeEventListener('keydown', onKeyDown); keyBound = false; }
      if (sidebarClickBound && DOC?.removeEventListener) { DOC.removeEventListener('click', onSidebarClick, true); sidebarClickBound = false; }
      try { host?.remove?.(); } catch {}
      host = sr = scrollEl = wrapEl = refreshBtn = toastEl = null;
    };

    return { open, close, toggle, isOpen, getState, refresh: () => fetchSnapshot(true), syncGeometry: syncStageGeometry, destroy };
  }

  const prev = G.__agPrismStatsDashboard || (WIN && WIN.__agPrismStatsDashboard);
  if (prev && typeof prev.destroy === 'function') { try { prev.destroy(); } catch {} }
  const ctl = createStatsDashboardController();
  G.__agPrismStatsDashboard = ctl;
  if (WIN && WIN !== G) WIN.__agPrismStatsDashboard = ctl;
  if (typeof module === 'object' && module.exports) module.exports = { createStatsDashboardController };
})(typeof globalThis !== 'undefined' ? globalThis : window);
