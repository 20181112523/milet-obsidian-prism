// Obsidian Prism Stats Dashboard -- Detail Tabs (Requests, Quota, Pricing, Settings; 0 innerHTML)
(function (G) {
  'use strict';
  if (!G) return;

  function renderRequestsTab(doc, snap, state, C, tr) {
    const { mk, fmtTokens, fmtCost, fmtPct, fmtShortDate } = C;
    const allEvents = Array.isArray(snap?.requestEvents) ? snap.requestEvents : [];
    const models = [...new Set(allEvents.map((e) => e.model).filter(Boolean))].sort();
    const projects = [...new Set(allEvents.map((e) => e.project).filter(Boolean))].sort();

    const card = mk(doc, 'div', { cls: 'st-card' });
    const searchInput = mk(doc, 'input', {
      cls: 'st-input',
      attrs: { type: 'search', placeholder: tr('搜索模型 / 项目 / 标题...', 'Filter model / project / title...'), value: state.reqQuery || '' },
    });
    const modelSel = mk(doc, 'select', { cls: 'st-select' }, [
      mk(doc, 'option', { text: tr('全部模型', 'All Models'), attrs: { value: '' } }),
      ...models.map((m) => mk(doc, 'option', { text: m, attrs: { value: m, ...(state.reqModel === m ? { selected: '' } : null) } })),
    ]);
    const projSel = mk(doc, 'select', { cls: 'st-select' }, [
      mk(doc, 'option', { text: tr('全部项目', 'All Projects'), attrs: { value: '' } }),
      ...projects.map((p) => mk(doc, 'option', { text: p, attrs: { value: p, ...(state.reqProject === p ? { selected: '' } : null) } })),
    ]);

    const countBadge = mk(doc, 'span', { cls: 'st-card-sub' });
    const tbody = mk(doc, 'tbody');

    const drawRows = () => {
      while (tbody.firstChild) tbody.firstChild.remove();
      const q = String(state.reqQuery || '').trim().toLowerCase();
      const mF = state.reqModel || '';
      const pF = state.reqProject || '';
      const filtered = allEvents.filter((ev) => {
        if (mF && ev.model !== mF) return false;
        if (pF && ev.project !== pF) return false;
        if (q && !`${ev.model} ${ev.project} ${ev.title || ''}`.toLowerCase().includes(q)) return false;
        return true;
      });
      const fmtEventTime = (ms) => {
        if (!ms) return '--';
        const d = new Date(ms);
        if (!Number.isFinite(d.getTime())) return fmtShortDate(ms);
        const p2 = (v) => (v < 10 ? `0${v}` : String(v));
        return `${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;
      };
      const srcTag = snap?.meta?.eventSource === 'transcript' || snap?.meta?.eventSource === 'ledger'
        ? tr('逐条明细', 'Per-request')
        : tr('按日汇总', 'Daily rollup');
      countBadge.textContent = tr(`${srcTag} · 共 ${filtered.length} 条`, `${srcTag} · ${filtered.length} events`);
      if (!filtered.length) {
        tbody.appendChild(mk(doc, 'tr', null, [
          mk(doc, 'td', { cls: 'st-empty', text: tr('暂无匹配的请求事件', 'No matching request events'), attrs: { colspan: 8 } }),
        ]));
        return;
      }
      for (const ev of filtered.slice(0, 200)) {
        const inTotal = (Number(ev.input) || 0) + (Number(ev.cacheRead) || 0) + (Number(ev.cacheWrite) || 0);
        const hitRate = inTotal > 0 ? (Number(ev.cacheRead) || 0) / inTotal : 0;
        tbody.appendChild(mk(doc, 'tr', null, [
          mk(doc, 'td', { text: ev.at ? fmtEventTime(ev.at) : (ev.dayKey || '--') }),
          mk(doc, 'td', null, [mk(doc, 'span', { cls: 'st-badge is-ac', text: ev.model || 'Unknown' })]),
          mk(doc, 'td', { text: ev.project || tr('未归属项目', 'Unassigned'), title: ev.title || ev.project || '' }),
          mk(doc, 'td', { cls: 'st-num', text: fmtTokens(inTotal) }),
          mk(doc, 'td', { cls: 'st-num', text: fmtTokens(ev.output) }),
          mk(doc, 'td', { cls: 'st-num', text: fmtPct(hitRate) }),
          mk(doc, 'td', { cls: 'st-num', text: fmtCost(ev.costUsd, snap?.prefs) }),
          mk(doc, 'td', null, [
            mk(doc, 'span', {
              cls: 'st-badge is-ok',
              text: ev.aggregated ? tr(`成功 · ${ev.calls}次`, `OK · ${ev.calls}x`) : tr('成功', 'OK'),
              title: ev.aggregated ? tr(`该会话当日该模型累计 ${ev.calls} 次成功请求（按会话日汇总）`, `${ev.calls} successful requests aggregated for this session/day`) : tr('单次请求成功', 'Single successful request'),
            }),
          ]),
        ]));
      }
    };

    searchInput.addEventListener('input', (e) => { state.reqQuery = e.target.value; drawRows(); });
    modelSel.addEventListener('change', (e) => { state.reqModel = e.target.value; drawRows(); });
    projSel.addEventListener('change', (e) => { state.reqProject = e.target.value; drawRows(); });

    const toolbar = mk(doc, 'div', { cls: 'st-toolbar' }, [
      mk(doc, 'div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' } }, [searchInput, modelSel, projSel]),
      countBadge,
    ]);

    const table = mk(doc, 'table', { cls: 'st-table' }, [
      mk(doc, 'thead', null, [
        mk(doc, 'tr', null, [
          mk(doc, 'th', { text: tr('时间', 'Time') }),
          mk(doc, 'th', { text: tr('模型', 'Model') }),
          mk(doc, 'th', { text: tr('项目', 'Project') }),
          mk(doc, 'th', { cls: 'st-num', text: tr('输入', 'Input') }),
          mk(doc, 'th', { cls: 'st-num', text: tr('输出', 'Output') }),
          mk(doc, 'th', { cls: 'st-num', text: tr('缓存命中', 'Cache') }),
          mk(doc, 'th', { cls: 'st-num', text: tr('费用', 'Cost') }),
          mk(doc, 'th', { text: tr('状态', 'Status') }),
        ]),
      ]),
      tbody,
    ]);

    drawRows();
    card.appendChild(toolbar);
    card.appendChild(mk(doc, 'div', { cls: 'st-table-wrap' }, [table]));
    return card;
  }

  function renderQuotaTab(doc, snap, C, tr, onForceRefresh) {
    const { mk, fmtPct, fmtShortDate } = C;
    const groups = Array.isArray(snap?.quota) ? snap.quota : [];
    const wrap = mk(doc, 'div', { style: { display: 'flex', flexDirection: 'column', gap: '12px' } });

    wrap.appendChild(mk(doc, 'div', { cls: 'st-card-hd' }, [
      mk(doc, 'div', null, [
        mk(doc, 'div', { cls: 'st-card-title', text: tr('实时模型额度池', 'Live Model Quota Pools') }),
        mk(doc, 'div', { cls: 'st-card-sub', text: tr('基于 Antigravity 本地遥测实时同步 5 小时与每周窗口', 'Synced from Antigravity local telemetry (5h & weekly windows)') }),
      ]),
      mk(doc, 'button', { cls: 'st-btn', text: tr('强制刷新额度', 'Force Refresh'), on: { click: () => onForceRefresh?.() } }),
    ]));

    if (!groups.length) {
      wrap.appendChild(mk(doc, 'div', { cls: 'st-card' }, [
        mk(doc, 'div', { cls: 'st-empty', text: tr('暂未读取到额度池数据（请确认遥测模块已开启且宿主已登录）', 'No quota pool data available (ensure telemetry is enabled and host is signed in)') }),
      ]));
      return wrap;
    }

    const grid = mk(doc, 'div', { cls: 'st-quota-grid' });
    const renderWin = (label, winObj) => {
      if (!winObj || winObj.available === false || winObj.disabled === true) return null;
      const rem = typeof winObj.forecast?.remaining === 'number' ? winObj.forecast.remaining : (typeof winObj.remaining === 'number' ? winObj.remaining : null);
      if (rem === null) return null;
      const pct = Math.max(0, Math.min(100, Math.round(rem * 100)));
      const st = winObj.forecast?.status || 'ok';
      // Color bar strictly by remaining quota percentage (never red at 75% just from short-window burst extrapolation)
      const fillCls = pct < 20 ? 'st-qbar-fill is-er' : pct < 50 ? 'st-qbar-fill is-wn' : 'st-qbar-fill is-ok';
      const resetTxt = winObj.resetAt || winObj.resetTime ? fmtShortDate(winObj.resetAt || winObj.resetTime) : '--';
      const statusLabel = pct < 20 ? tr('余量偏低', 'Low remaining') : st === 'exhaust' ? tr('当前瞬时速率较快', 'High burst pace') : st === 'tight' ? tr('配速偏紧', 'Burning fast') : tr('配额充裕', 'On track');
      return mk(doc, 'div', { style: { display: 'flex', flexDirection: 'column', gap: '5px' } }, [
        mk(doc, 'div', { style: { display: 'flex', justifyContent: 'space-between', fontSize: '12px' } }, [
          mk(doc, 'span', { text: label, style: { color: 'var(--st-mu)' } }),
          mk(doc, 'span', { text: `${tr('剩余', 'Left')} ${fmtPct(rem)} · ${tr('重置', 'Resets')} ${resetTxt}` }),
        ]),
        mk(doc, 'div', { cls: 'st-qbar-track' }, [
          mk(doc, 'div', { cls: fillCls, style: { width: `${pct}%` } }),
        ]),
        mk(doc, 'div', { style: { fontSize: '11px', color: 'var(--st-dim)' }, text: statusLabel }),
      ]);
    };

    for (const g of groups) {
      const card = mk(doc, 'div', { cls: 'st-card' }, [
        mk(doc, 'div', { cls: 'st-card-hd' }, [
          mk(doc, 'span', { cls: 'st-card-title', text: g.name || g.id }),
          mk(doc, 'span', { cls: 'st-badge is-ac', text: g.kind === 'claude' ? 'Claude / GPT' : g.kind === 'gemini' ? 'Gemini' : 'Pool' }),
        ]),
      ]);
      const w5 = renderWin(tr('5 小时窗口', '5-Hour Window'), g.fiveHour);
      const ww = renderWin(tr('每周限额窗口', 'Weekly Window'), g.weekly);
      if (w5) card.appendChild(w5);
      if (ww) card.appendChild(ww);
      if (!w5 && !ww) card.appendChild(mk(doc, 'div', { cls: 'st-card-sub', text: tr('无可用窗口数据', 'No active windows') }));
      grid.appendChild(card);
    }

    wrap.appendChild(grid);
    return wrap;
  }

  function renderPricingTab(doc, snap, C, tr, { onSavePricing, onResetPricing, onRefreshPricing }) {
    const { mk, fmtShortDate } = C;
    const rows = Array.isArray(snap?.pricing) ? snap.pricing : [];
    const meta = snap?.meta || {};
    const edits = {};
    let editMode = false;
    const card = mk(doc, 'div', { cls: 'st-card' });

    const refreshBtn = mk(doc, 'button', {
      cls: 'st-btn is-primary',
      text: tr('拉取官方最新价格', 'Fetch Official Pricing'),
      on: {
        click: async () => {
          refreshBtn.disabled = true;
          refreshBtn.textContent = tr('拉取中...', 'Fetching...');
          try { await onRefreshPricing?.(); } finally {
            refreshBtn.disabled = false;
            refreshBtn.textContent = tr('拉取官方最新价格', 'Fetch Official Pricing');
          }
        },
      },
    });
    const saveBtn = mk(doc, 'button', {
      cls: 'st-btn is-primary',
      text: tr('保存微调', 'Save Overrides'),
      style: { display: 'none' },
      on: { click: () => onSavePricing?.(edits) },
    });
    const resetBtn = mk(doc, 'button', {
      cls: 'st-btn',
      text: tr('清除自定义', 'Reset Overrides'),
      style: { display: 'none' },
      on: { click: () => onResetPricing?.() },
    });
    const toggleEditBtn = mk(doc, 'button', {
      cls: 'st-btn',
      text: tr('手动微调', 'Customize'),
      on: {
        click: () => {
          editMode = !editMode;
          toggleEditBtn.textContent = editMode ? tr('完成查看', 'Done') : tr('手动微调', 'Customize');
          saveBtn.style.display = editMode ? '' : 'none';
          resetBtn.style.display = editMode ? '' : 'none';
          drawRows();
        },
      },
    });

    const isLive = meta.pricingStatus === 'live';
    const checkedTxt = meta.pricingCheckedAt ? fmtShortDate(meta.pricingCheckedAt) : '--';
    const fxTxt = Number.isFinite(Number(meta.fxRate)) ? `1 USD = ¥${Number(meta.fxRate).toFixed(2)}` : '';
    const subParts = [
      isLive ? tr('已自动同步官方标准价', 'Synced live official pricing') : tr('当前使用内置官方基线快照', 'Using built-in official baseline'),
      `${tr('校验于', 'Checked')} ${checkedTxt}`,
      fxTxt,
    ].filter(Boolean);

    card.appendChild(mk(doc, 'div', { cls: 'st-card-hd' }, [
      mk(doc, 'div', null, [
        mk(doc, 'div', { style: { display: 'flex', alignItems: 'center', gap: '8px' } }, [
          mk(doc, 'span', { cls: 'st-card-title', text: tr('模型单价表（USD / 1M Tokens）', 'Model Pricing Table (USD / 1M Tokens)') }),
          mk(doc, 'span', { cls: isLive ? 'st-badge is-ok' : 'st-badge is-ac', text: isLive ? tr('官方实时', 'Live Official') : tr('官方快照', 'Official Snapshot') }),
        ]),
        mk(doc, 'div', { cls: 'st-card-sub', text: subParts.join(' · ') }),
      ]),
      mk(doc, 'div', { style: { display: 'flex', gap: '8px', flexWrap: 'wrap' } }, [refreshBtn, toggleEditBtn, resetBtn, saveBtn]),
    ]));

    const tbody = mk(doc, 'tbody');
    const fmtPrice = (v) => {
      const n = Number(v);
      return Number.isFinite(n) ? `$${n.toFixed(n > 0 && n < 0.1 ? 3 : 2)}` : '--';
    };
    const makeNumInput = (row, field) => {
      const inp = mk(doc, 'input', {
        cls: 'st-input st-num-input',
        attrs: { type: 'number', step: '0.01', min: '0', value: String(row[field] ?? 0) },
      });
      inp.addEventListener('input', () => {
        const cur = edits[row.id] || { input: row.input, cacheRead: row.cacheRead, cacheWrite: row.cacheWrite, output: row.output };
        const n = Number(inp.value);
        if (Number.isFinite(n) && n >= 0) cur[field] = n;
        edits[row.id] = cur;
      });
      return inp;
    };

    const drawRows = () => {
      while (tbody.firstChild) tbody.firstChild.remove();
      for (const row of rows) {
        const badgeCls = row.isCustom ? 'st-badge is-wn' : row.priceSource === 'official' ? 'st-badge is-ok' : 'st-badge';
        const badgeTxt = row.isCustom ? tr('自定义', 'Custom') : row.priceSource === 'official' ? tr('官方', 'Official') : tr('默认', 'Default');
        tbody.appendChild(mk(doc, 'tr', null, [
          mk(doc, 'td', null, [
            mk(doc, 'span', { text: row.label }),
            mk(doc, 'span', { cls: badgeCls, text: badgeTxt, style: { marginLeft: '6px' } }),
          ]),
          mk(doc, 'td', { cls: 'st-num', ...(editMode ? null : { text: fmtPrice(row.input) }) }, editMode ? [makeNumInput(row, 'input')] : null),
          mk(doc, 'td', { cls: 'st-num', ...(editMode ? null : { text: fmtPrice(row.cacheRead) }) }, editMode ? [makeNumInput(row, 'cacheRead')] : null),
          mk(doc, 'td', { cls: 'st-num', ...(editMode ? null : { text: fmtPrice(row.cacheWrite) }) }, editMode ? [makeNumInput(row, 'cacheWrite')] : null),
          mk(doc, 'td', { cls: 'st-num', ...(editMode ? null : { text: fmtPrice(row.output) }) }, editMode ? [makeNumInput(row, 'output')] : null),
        ]));
      }
    };
    drawRows();

    card.appendChild(mk(doc, 'div', { cls: 'st-table-wrap' }, [
      mk(doc, 'table', { cls: 'st-table' }, [
        mk(doc, 'thead', null, [
          mk(doc, 'tr', null, [
            mk(doc, 'th', { text: tr('模型 / 规则', 'Model / Rule') }),
            mk(doc, 'th', { cls: 'st-num', text: tr('输入 ($/1M)', 'Input ($/1M)') }),
            mk(doc, 'th', { cls: 'st-num', text: tr('缓存命中 ($/1M)', 'Cache Read ($/1M)') }),
            mk(doc, 'th', { cls: 'st-num', text: tr('缓存写入 ($/1M)', 'Cache Write ($/1M)') }),
            mk(doc, 'th', { cls: 'st-num', text: tr('输出 ($/1M)', 'Output ($/1M)') }),
          ]),
        ]),
        tbody,
      ]),
    ]));
    return card;
  }

  function renderSettingsTab(doc, snap, C, tr, { onSavePrefs, onForceRefresh }) {
    const { mk } = C;
    const prefs = snap?.prefs || {};
    const card = mk(doc, 'div', { cls: 'st-card' });

    card.appendChild(mk(doc, 'div', { cls: 'st-card-hd' }, [
      mk(doc, 'div', { cls: 'st-card-title', text: tr('统计面板设置', 'Stats Panel Settings') }),
      mk(doc, 'span', { cls: 'st-card-sub', text: tr(`数据源: ${snap?.meta?.recordCount || 0} 条会话账本`, `Source: ${snap?.meta?.recordCount || 0} conversation ledgers`) }),
    ]));

    const addRow = (title, desc, control) => {
      card.appendChild(mk(doc, 'div', { cls: 'st-set-row' }, [
        mk(doc, 'div', null, [
          mk(doc, 'div', { text: title, style: { fontWeight: '500' } }),
          desc ? mk(doc, 'div', { cls: 'st-set-desc', text: desc }) : null,
        ]),
        control,
      ]));
    };

    // Default period
    const rangeSel = mk(doc, 'select', { cls: 'st-select' }, [
      ['cycle', tr('本轮周限额内用量', 'Current Weekly Cycle')],
      ['today', tr('今日', 'Today')],
      ['7d', tr('近 7 天', 'Last 7 Days')],
      ['30d', tr('近 30 天', 'Last 30 Days')],
      ['all', tr('全部记录', 'All Time')],
    ].map(([v, l]) => mk(doc, 'option', { text: l, attrs: { value: v, ...(prefs.defaultRange === v ? { selected: '' } : null) } })));
    rangeSel.addEventListener('change', () => onSavePrefs?.({ defaultRange: rangeSel.value }));
    addRow(tr('默认统计周期', 'Default Period'), tr('打开统计面板时默认展示的时间范围', 'Initial range selected when opening the stats panel'), rangeSel);

    // Currency
    const curSel = mk(doc, 'select', { cls: 'st-select' }, [
      mk(doc, 'option', { text: 'USD ($)', attrs: { value: 'USD', ...(prefs.currency !== 'CNY' ? { selected: '' } : null) } }),
      mk(doc, 'option', { text: 'CNY (¥)', attrs: { value: 'CNY', ...(prefs.currency === 'CNY' ? { selected: '' } : null) } }),
    ]);
    curSel.addEventListener('change', () => onSavePrefs?.({ currency: curSel.value }));
    addRow(tr('费用货币单位', 'Display Currency'), tr('在概览、请求事件与项目中显示的货币', 'Currency shown in overview, requests, and project stats'), curSel);

    // CNY rate
    const rateInp = mk(doc, 'input', {
      cls: 'st-input st-num-input',
      attrs: { type: 'number', step: '0.05', min: '1', max: '30', value: String(prefs.cnyRate ?? 7.25) },
    });
    rateInp.addEventListener('change', () => {
      const n = Number(rateInp.value);
      if (Number.isFinite(n) && n >= 1 && n <= 30) onSavePrefs?.({ cnyRate: n });
    });
    addRow(tr('USD → CNY 汇率', 'USD → CNY Rate'), tr('选择人民币显示时的换算汇率', 'Exchange rate used when CNY display is active'), rateInp);

    const makeToggle = (checked, key) => {
      const btn = mk(doc, 'button', {
        cls: checked ? 'st-btn is-primary' : 'st-btn',
        text: checked ? tr('已开启', 'Enabled') : tr('已关闭', 'Disabled'),
        on: { click: () => onSavePrefs?.({ [key]: !checked }) },
      });
      return btn;
    };

    addRow(tr('统计子代理消耗', 'Include Subagent Usage'), tr('将 Subagent / Swarm 子代理的 Token 与请求计入统计', 'Include subagent and swarm token usage in totals'), makeToggle(prefs.includeSubagents !== false, 'includeSubagents'));
    addRow(tr('统计已归档会话', 'Include Archived Sessions'), tr('保留历史已归档会话的本地账本统计', 'Include archived local conversation ledgers'), makeToggle(prefs.includeArchived !== false, 'includeArchived'));
    addRow(tr('展开主画面时自动收起浮层控制台', 'Auto-close Overlay Dock'), tr('未固定右侧控制台时，打开统计主画面后自动收起浮层（默认关闭）', 'Automatically close unpinned overlay Dock when opening main stats (off by default)'), makeToggle(prefs.autoCloseOverlayDock === true, 'autoCloseOverlayDock'));
    addRow(tr('手动同步数据', 'Force Rescan Telemetry'), tr('立即重新拉取本地账本与实时模型额度', 'Re-fetch local usage ledger and live quota snapshot now'), mk(doc, 'button', { cls: 'st-btn', text: tr('立即刷新', 'Refresh Now'), on: { click: () => onForceRefresh?.() } }));

    return card;
  }

  const api = Object.freeze({ renderRequestsTab, renderQuotaTab, renderPricingTab, renderSettingsTab });
  G.__agPrismStatsTabs = api;
  if (typeof window !== 'undefined' && window !== G) window.__agPrismStatsTabs = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
