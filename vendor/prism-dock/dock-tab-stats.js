// Obsidian Prism Dock -- Stats Dashboard Launcher Tab (Ch20, lightweight; full UI lazy-loaded into main screen)
(function (G) {
  'use strict';
  if (!G) return;
  const W0 = typeof window !== 'undefined' ? window : G;
  const gR = (x, c, g) => x?.[c] || G[g] || W0[g] || null;
  const isZh = (x) => /^zh/i.test(String(x?.state?.lang || x?.state?.config?.language || 'zh-CN'));
  const tr = (x, zh, en) => (isZh(x) ? zh : en);
  const getCtl = (w) => (w || W0)?.__agPrismStatsDashboard || G.__agPrismStatsDashboard || null;

  async function ensureAndOpen(x, tabId = 'overview') {
    const w = x?.win || W0;
    let ctl = getCtl(w);
    if (!ctl || typeof ctl.open !== 'function') {
      const res = await x.callDock('stats-dashboard-open', {});
      if (!res || res.ok === false) {
        x.toast?.(tr(x, '统计面板加载失败', 'Failed to load Stats Dashboard'), 'error');
        return false;
      }
      ctl = getCtl(w);
    }
    if (!ctl || typeof ctl.open !== 'function') return false;
    ctl.open({ tab: tabId });
    const isOverlay = x?.state?.layout !== 'pinned';
    const autoClose = ctl.getState?.()?.snapshot?.prefs?.autoCloseOverlayDock === true;
    if (isOverlay && autoClose) {
      try { (w?.__agPrismDock || G.__agPrismDock)?.close?.({ restoreFocus: false }); } catch {}
    }
    return true;
  }

  function render(container, x) {
    const D = x?.doc || (typeof document !== 'undefined' ? document : null);
    const W = x?.win || W0;
    const K = gR(x, 'uiKit', '__agPrismDockUiKit');
    if (!D || !container) return;

    const ctl = getCtl(W);
    const opened = Boolean(ctl?.isOpen?.());
    const mk = (tag, cls, txt) => {
      const n = D.createElement(tag);
      if (cls) n.className = cls;
      if (txt !== undefined) n.textContent = String(txt);
      return n;
    };

    const badge = mk('span', opened ? 'micro-badge is-ok' : 'micro-badge', opened ? tr(x, '已展开', 'Open') : tr(x, '已收起', 'Closed'));
    const toggleBtn = mk('button', 'dock-btn is-primary', opened ? tr(x, '收起主画面统计', 'Hide Stats Panel') : tr(x, '在主画面展开统计', 'Open in Main Screen'));
    toggleBtn.type = 'button';
    toggleBtn.addEventListener('click', async () => {
      const cur = getCtl(W);
      if (cur?.isOpen?.()) {
        cur.close();
        badge.textContent = tr(x, '已收起', 'Closed');
        badge.className = 'micro-badge';
        toggleBtn.textContent = tr(x, '在主画面展开统计', 'Open in Main Screen');
      } else {
        await ensureAndOpen(x, 'overview');
      }
    });

    const row = mk('div', 'ctrl-row');
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.justifyContent = 'space-between';
    row.style.gap = '10px';
    const left = mk('div', 'ctrl-meta');
    left.style.display = 'flex';
    left.style.alignItems = 'center';
    left.style.gap = '8px';
    left.appendChild(mk('span', 'ctrl-title', tr(x, '面板状态', 'Panel Status')));
    left.appendChild(badge);
    row.appendChild(left);
    row.appendChild(toggleBtn);

    if (K && typeof K.section === 'function') {
      const card = K.section(x, {
        id: 'stats-main',
        className: 'dock-group is-spacious',
        title: '01 / ' + tr(x, '主画面统计面板', 'Main-Screen Stats Panel'),
        notice: tr(
          x,
          '在主画面展示用量统计（概览、请求事件、额度、价格、设置），支持按周期筛选与自定义模型单价。',
          'Displays telemetry statistics in the main pane (Overview, Requests, Quota, Pricing, Settings).'
        ),
        children: [row],
      });
      container.appendChild(card);
    } else {
      const wrap = mk('div', 'dock-group is-spacious');
      wrap.style.padding = '16px 20px';
      wrap.appendChild(row);
      container.appendChild(wrap);
    }

    const onState = (ev) => {
      const isNowOpen = Boolean(ev?.detail?.open);
      badge.textContent = isNowOpen ? tr(x, '已展开', 'Open') : tr(x, '已收起', 'Closed');
      badge.className = isNowOpen ? 'micro-badge is-ok' : 'micro-badge';
      toggleBtn.textContent = isNowOpen ? tr(x, '收起主画面统计', 'Hide Stats Panel') : tr(x, '在主画面展开统计', 'Open in Main Screen');
    };
    W?.addEventListener?.('ag-prism-stats-state', onState);
    x?.onTabCleanup?.(() => W?.removeEventListener?.('ag-prism-stats-state', onState));

    if (!opened) {
      void ensureAndOpen(x, 'overview');
    } else {
      ctl?.syncGeometry?.();
    }
  }

  const mods = (G.__agPrismDockModules = G.__agPrismDockModules || {});
  mods.stats = { id: 'stats', render };
  if (W0 && W0 !== G) {
    W0.__agPrismDockModules = W0.__agPrismDockModules || mods;
    W0.__agPrismDockModules.stats = mods.stats;
  }
  if (typeof module === 'object' && module.exports) module.exports = { render };
})(typeof globalThis !== 'undefined' ? globalThis : window);
