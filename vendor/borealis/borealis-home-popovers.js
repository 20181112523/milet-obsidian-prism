(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const PERIOD_DAYS = { '7d': 7, '30d': 30, '26w': 182 };
  const PERIOD_LABELS = { '7d': '近 7 天', '30d': '近 30 天', '26w': '近 26 周' };

  function isoDateOffset(daysAgo) {
    const d = new Date(Date.now() - daysAgo * 86400000);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return { iso: `${y}-${m}-${dd}`, label: `${d.getMonth() + 1}月${d.getDate()}日` };
  }

  function formatTok(n) {
    const fn = mods.prismCompat?.formatCompactTokens;
    if (typeof fn === 'function') return fn(n) || '0';
    if (!Number.isFinite(n) || n <= 0) return '0';
    if (n >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`;
    if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
    return String(Math.round(n));
  }

  function poolStatusLabel(pct) {
    if (pct == null) return '等待同步';
    if (pct >= 50) return '充裕';
    if (pct >= 20) return '适中';
    return '偏紧';
  }

  function readPoolModelsFallback(poolKey) {
    return poolKey === 'gemini'
      ? ['Gemini 4', 'Orchestrator']
      : ['Claude / GPT'];
  }

  function createHomeStatsPopoversController(doc, opts = {}) {
    const eng = root.__agPrismBorealisFluidEngine;
    if (!eng || typeof eng.createHomeV4StatsPopovers !== 'function' || !opts.hostEl) return null;

    let destroyed = false;
    let activeKind = null;
    const listeners = [];
    const timers = new Set();

    function addTrackedListener(target, type, fn, capture) {
      if (!target || typeof target.addEventListener !== 'function') return;
      target.addEventListener(type, fn, capture);
      listeners.push([target, type, fn, capture]);
    }

    function scheduleTimer(fn, ms) {
      if (typeof root.setTimeout !== 'function') return;
      const id = root.setTimeout(() => {
        timers.delete(id);
        if (!destroyed) fn();
      }, ms);
      timers.add(id);
    }

    /* Pass isCaptureMode: () => true so internal hardcoded 78%/91% count-up timers NEVER overwrite real data */
    const raw = eng.createHomeV4StatsPopovers({
      hostEl: opts.hostEl,
      getStageCenterX: typeof opts.getStageCenterX === 'function' ? opts.getStageCenterX : () => (Number(root.innerWidth) || 1280) * 0.5,
      isReducedMotion: typeof opts.isReducedMotion === 'function' ? opts.isReducedMotion : () => false,
      isCaptureMode: () => true,
      onRequestClose() {
        close();
        opts.onStateChange?.(null);
      },
    });

    const quotasDock = opts.hostEl.querySelector?.('.hv4-island-stack.is-quotas') || null;
    const overviewDock = opts.hostEl.querySelector?.('.hv4-island-stack.is-overview') || null;
    const tooltipEl = opts.hostEl.querySelector?.('.hv4-island-tooltip') || null;
    const tooltipTitle = tooltipEl?.querySelector?.('.hv4-island-tooltip-title') || null;
    const tooltipSub = tooltipEl?.querySelector?.('.hv4-island-tooltip-sub') || null;
    for (const node of [quotasDock, overviewDock, tooltipEl]) {
      node?.setAttribute?.('data-ag-prism-theme-pack-owned', '1');
    }

    function showRealTooltip(title, sub, clientX, clientY) {
      if (!tooltipEl || destroyed) return;
      if (tooltipTitle) tooltipTitle.textContent = title || '';
      if (tooltipSub) tooltipSub.textContent = sub || '';
      tooltipEl.setAttribute('data-visible', 'true');
      const vw = Number(root.innerWidth) || 1280;
      const estW = Math.max(Number(tooltipEl.offsetWidth) || 168, 148);
      const estH = Number(tooltipEl.offsetHeight) || 42;
      const clampedX = Math.max(estW * 0.5 + 12, Math.min(vw - estW * 0.5 - 12, clientX));
      const clampedY = Math.max(estH + 14, clientY - 12);
      tooltipEl.style.left = `${clampedX.toFixed(1)}px`;
      tooltipEl.style.top = `${clampedY.toFixed(1)}px`;
    }

    function hideRealTooltip() {
      tooltipEl?.setAttribute?.('data-visible', 'false');
    }

    /* Capture-phase interceptor: 100% blocks concept-site hardcoded tooltip closures on wavy bars & heatmap dots */
    function bindRealTooltipIntercept(dockEl) {
      if (!dockEl) return;
      const findTipHost = (target) => {
        if (!target || typeof target.closest !== 'function') return null;
        return target.closest('.hv4-m3e-wavy-bar, .hv4-pixel-dot');
      };
      const showForEvent = (ev, isClick) => {
        const el = findTipHost(ev?.target);
        if (!el) return;
        ev.stopImmediatePropagation?.();
        ev.stopPropagation?.();
        const title = el.getAttribute('data-real-tip-title') || '';
        const sub = el.getAttribute('data-real-tip-sub') || '';
        if (!title && !sub) {
          hideRealTooltip();
          return;
        }
        const rect = el.getBoundingClientRect?.();
        const cx = ev && typeof ev.clientX === 'number' && ev.clientX > 0
          ? ev.clientX
          : (rect ? rect.left + rect.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5);
        const cy = rect ? rect.top : (ev?.clientY || 200);
        showRealTooltip(title, sub, cx, cy);
        if (isClick && el.classList?.contains?.('hv4-m3e-wavy-bar')) {
          el.setAttribute('data-tapped', 'true');
          scheduleTimer(() => el.removeAttribute('data-tapped'), 240);
        }
      };
      const onLeave = (ev) => {
        const el = findTipHost(ev?.target);
        if (!el) return;
        ev.stopImmediatePropagation?.();
        ev.stopPropagation?.();
        hideRealTooltip();
      };
      addTrackedListener(dockEl, 'pointerenter', (ev) => showForEvent(ev, false), true);
      addTrackedListener(dockEl, 'pointerover', (ev) => showForEvent(ev, false), true);
      addTrackedListener(dockEl, 'pointermove', (ev) => showForEvent(ev, false), true);
      addTrackedListener(dockEl, 'focus', (ev) => showForEvent(ev, false), true);
      addTrackedListener(dockEl, 'focusin', (ev) => showForEvent(ev, false), true);
      addTrackedListener(dockEl, 'click', (ev) => showForEvent(ev, true), true);
      addTrackedListener(dockEl, 'pointerleave', onLeave, true);
      addTrackedListener(dockEl, 'pointerout', onLeave, true);
      addTrackedListener(dockEl, 'blur', onLeave, true);
      addTrackedListener(dockEl, 'focusout', onLeave, true);
    }

    bindRealTooltipIntercept(quotasDock);
    bindRealTooltipIntercept(overviewDock);

    function syncIslandGeometry() {
      if (destroyed) return;
      raw.syncPosition?.();
      const stageRect = opts.hostEl?.getBoundingClientRect?.();
      if (!stageRect || stageRect.width < 120) return;
      const cx = stageRect.left + stageRect.width * 0.5;
      const safeW = Math.min(692, Math.max(280, Math.floor(stageRect.width - 28)));
      for (const dock of [quotasDock, overviewDock]) {
        if (!dock) continue;
        dock.style.left = `${cx.toFixed(1)}px`;
        dock.style.width = `${safeW}px`;
      }
    }

    function hydrateQuotas() {
      if (!quotasDock || destroyed) return;
      const quotas = mods.prismCompat?.readLiveQuotas?.(null) || { gemini: null, partner: null };
      const hasAny = Boolean(quotas.gemini || quotas.partner);
      const liveMeta = quotasDock.querySelector?.('.hv4-island-live-meta span:last-child');
      if (liveMeta) liveMeta.textContent = hasAny ? '5h / 周双窗 · 实时同步' : '5h / 周双窗 · 等待配额快照';
      const cards = quotasDock.querySelectorAll?.('.hv4-island-card.is-pool') || [];
      const specs = [
        { key: 'gemini', title: 'Gemini 共享池', data: quotas.gemini },
        { key: 'partner', title: 'Claude / GPT 共享池', data: quotas.partner },
      ];
      for (let i = 0; i < cards.length && i < specs.length; i += 1) {
        const card = cards[i];
        const sp = specs[i];
        const q = sp.data;
        const nameEl = card.querySelector?.('.hv4-pool-name');
        if (nameEl) nameEl.textContent = sp.title;
        const h5Val = q ? (q.pct5h != null ? q.pct5h : q.pct) : null;
        const wVal = q && q.pctWeek != null ? q.pctWeek : null;
        const statusTxt = card.querySelector?.('.hv4-pool-status span:last-child');
        if (statusTxt) statusTxt.textContent = poolStatusLabel(h5Val);
        const resetShort = card.querySelector?.('.hv4-pool-reset-short');
        if (resetShort) resetShort.textContent = q ? (q.eta5h ? `${q.eta5h} 后重置` : '窗口活跃') : '—';
        const ringFill = card.querySelector?.('.hv4-ring-fill');
        const ringHand = card.querySelector?.('.hv4-ring-hand');
        const ratio = h5Val != null ? Math.max(0, Math.min(1, h5Val / 100)) : 0;
        if (ringFill) { const c = 2 * Math.PI * 8.5; ringFill.setAttribute('stroke-dasharray', `${(c * ratio).toFixed(2)} ${c.toFixed(2)}`); }
        if (ringHand) ringHand.setAttribute('transform', `rotate(${(ratio * 360).toFixed(1)} 11 11)`);
        const pctEl = card.querySelector?.('.hv4-pool-hero-pct');
        if (pctEl) { const txt = h5Val != null ? `${h5Val}%` : '—'; pctEl.textContent = txt; if (pctEl.dataset) pctEl.dataset.rollVal = txt; }
        const primaryFill = card.querySelector?.('.hv4-wavy-fill');
        if (primaryFill) primaryFill.style.setProperty('--pct', `${h5Val != null ? Math.max(4, Math.min(100, h5Val)) : 0}%`);
        const barBtn = card.querySelector?.('.hv4-m3e-wavy-bar');
        if (barBtn) {
          const tipParts = [];
          if (h5Val != null) tipParts.push(`5h 剩余 ${h5Val}%`);
          if (q?.eta5h) tipParts.push(`${q.eta5h} 后重置`);
          if (wVal != null) tipParts.push(`周余量 ${wVal}%`);
          const tipSub = tipParts.length > 0 ? tipParts.join(' · ') : '等待 Antigravity 实时配额同步';
          barBtn.setAttribute('aria-label', `${sp.title} ${tipSub}`);
          barBtn.setAttribute('data-real-tip-title', sp.title);
          barBtn.setAttribute('data-real-tip-sub', tipSub);
        }
        const weekLabel = card.querySelector?.('.hv4-pool-week-label');
        if (weekLabel) weekLabel.textContent = q && q.etaWeek ? `周累计窗 · ${q.etaWeek} 后重置` : '周累计窗';
        const weekPctEl = card.querySelector?.('.hv4-pool-week-pct');
        if (weekPctEl) weekPctEl.textContent = wVal != null ? `${wVal}%` : '—';
        const weekFill = card.querySelector?.('.hv4-week-fill');
        if (weekFill) weekFill.style.setProperty('--pct', `${wVal != null ? Math.max(4, Math.min(100, wVal)) : 0}%`);
        const modelsRow = card.querySelector?.('.hv4-pool-models');
        if (modelsRow) {
          const pills = modelsRow.querySelectorAll?.('.hv4-pool-model-pill') || [];
          const names = readPoolModelsFallback(sp.key);
          for (let m = 0; m < pills.length; m += 1) {
            const labelSpan = pills[m].querySelector?.('span:last-child');
            pills[m].hidden = m >= names.length;
            if (m < names.length && labelSpan) labelSpan.textContent = names[m];
          }
        }
      }
    }

    function hydrateOverview() {
      if (!overviewDock || destroyed) return;
      const period = raw.getOverviewPeriod?.() || '30d';
      const daysCount = PERIOD_DAYS[period] || 30;
      const periodLabel = PERIOD_LABELS[period] || '近 30 天';
      const usage = mods.prismCompat?.readRealUsageBreakdown?.() || null;

      let winTokens = 0;
      let winInput = 0;
      let winCacheRead = 0;
      let sumDailySessions = 0;
      const winSessionSet = new Set();
      let hasSessionIds = false;
      const periodModelMap = new Map();
      const dayEntries = [];
      let maxDayTok = 0;

      const readNum = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
      const readModelTok = (val) => (typeof val === 'number'
        ? readNum(val)
        : readNum(val?.total ?? val?.totalTokens ?? val?.tokens) || (readNum(val?.input ?? val?.inputTokens) + readNum(val?.output ?? val?.outputTokens) + readNum(val?.cacheRead ?? val?.cacheReadTokens) + readNum(val?.cacheWrite ?? val?.cacheWriteTokens)));

      if (usage && usage.dailyMap && typeof usage.dailyMap.get === 'function') {
        for (let d = daysCount - 1; d >= 0; d -= 1) {
          const info = isoDateOffset(d);
          const rec = usage.dailyMap.get(info.iso) || null;
          const inp = rec ? readNum(rec.input ?? rec.inputTokens) : 0;
          const out = rec ? readNum(rec.output ?? rec.outputTokens) : 0;
          const cr = rec ? readNum(rec.cacheRead ?? rec.cacheReadTokens) : 0;
          const cw = rec ? readNum(rec.cacheWrite ?? rec.cacheWriteTokens) : 0;
          const tok = rec ? (readNum(rec.total ?? rec.tokens ?? rec.totalTokens) || (inp + out + cr + cw)) : 0;
          let ses = rec ? readNum(rec.sessions) : 0;
          if (rec && rec.sessionIds) {
            hasSessionIds = true;
            const ids = Array.isArray(rec.sessionIds) ? rec.sessionIds : (typeof rec.sessionIds[Symbol.iterator] === 'function' ? [...rec.sessionIds] : []);
            if (ids.length > 0) ses = ids.length;
            for (let s = 0; s < ids.length; s += 1) winSessionSet.add(String(ids[s]));
          }
          if (rec && rec.models && typeof rec.models === 'object') {
            const entries = rec.models instanceof Map ? [...rec.models.entries()] : Object.entries(rec.models);
            for (let m = 0; m < entries.length; m += 1) {
              const nm = String(entries[m][0] || '').trim();
              const mt = readModelTok(entries[m][1]);
              if (nm && mt > 0) periodModelMap.set(nm, (periodModelMap.get(nm) || 0) + mt);
            }
          }
          if (tok > maxDayTok) maxDayTok = tok;
          sumDailySessions += ses;
          winTokens += tok;
          winInput += inp;
          winCacheRead += cr;
          dayEntries.push({ label: info.label, sessions: ses, tokens: tok });
        }
      }

      const rawUniqueSessions = readNum(usage?.sessions);
      const winSessions = hasSessionIds
        ? winSessionSet.size
        : (rawUniqueSessions > 0 ? Math.min(sumDailySessions, rawUniqueSessions) : sumDailySessions);
      const hasDayData = winSessions > 0 || winTokens > 0;
      const displaySessions = hasDayData ? winSessions : rawUniqueSessions;
      const displayTokens = hasDayData ? winTokens : readNum(usage?.totalTokens ?? usage?.tokens ?? usage?.total);
      const cacheDenom = winInput + winCacheRead;
      const displayCachePct = cacheDenom > 0
        ? Math.round((winCacheRead / cacheDenom) * 100)
        : (usage?.cachePct ?? null);

      const kpiVals = overviewDock.querySelectorAll?.('.hv4-kpi-val') || [];
      const kpiDeltas = overviewDock.querySelectorAll?.('.hv4-kpi-delta') || [];
      const kpiOut = [
        { val: displaySessions > 0 ? String(displaySessions) : '—', delta: hasDayData ? periodLabel : (displaySessions > 0 ? '累计' : '暂无') },
        { val: displayTokens > 0 ? formatTok(displayTokens) : '—', delta: hasDayData ? periodLabel : (displayTokens > 0 ? '累计' : '暂无') },
        { val: displayCachePct != null ? `${displayCachePct}%` : '—', delta: displayCachePct != null ? '实测命中' : '暂无' },
      ];
      for (let i = 0; i < kpiVals.length && i < kpiOut.length; i += 1) {
        kpiVals[i].textContent = kpiOut[i].val;
        if (kpiVals[i].dataset) kpiVals[i].dataset.rollVal = kpiOut[i].val;
        if (kpiDeltas[i]) kpiDeltas[i].textContent = kpiOut[i].delta;
      }

      const heatTitle = overviewDock.querySelector?.('.is-heatmap .hv4-subcard-title');
      const heatSub = overviewDock.querySelector?.('.is-heatmap .hv4-subcard-sub');
      if (heatTitle) heatTitle.textContent = `${periodLabel}活跃脉搏`;
      if (heatSub) {
        const activeDays = dayEntries.filter((e) => e.tokens > 0 || e.sessions > 0).length;
        heatSub.textContent = activeDays > 0
          ? `活跃 ${activeDays} 天 · 共 ${formatTok(winTokens)} tokens`
          : '等待本地用量同步';
      }

      const dots = overviewDock.querySelectorAll?.('.hv4-pixel-dot') || [];
      const totalDots = dots.length;
      for (let i = 0; i < totalDots; i += 1) {
        const dot = dots[i];
        let lv = 0;
        let tipTitle = '本地脉搏';
        let tipSub = '暂无本地记录';
        if (dayEntries.length > 0) {
          const srcIdx = Math.min(dayEntries.length - 1, Math.floor((i / Math.max(1, totalDots)) * dayEntries.length));
          const de = dayEntries[srcIdx];
          if (de) {
            tipTitle = de.label;
            if (de.tokens > 0 && maxDayTok > 0) {
              const ratio = de.tokens / maxDayTok;
              lv = ratio > 0.75 ? 4 : ratio > 0.45 ? 3 : ratio > 0.2 ? 2 : 1;
              tipSub = `${de.sessions} 次会话 · ${formatTok(de.tokens)} tokens`;
            } else {
              tipSub = '0 次本地会话';
            }
          }
        }
        dot.setAttribute('data-lv', String(lv));
        dot.setAttribute('aria-label', `${tipTitle}：${tipSub}`);
        dot.setAttribute('data-real-tip-title', tipTitle);
        dot.setAttribute('data-real-tip-sub', tipSub);
      }

      const modelsTag = overviewDock.querySelector?.('.hv4-subcard-pill');
      if (modelsTag) modelsTag.textContent = periodLabel;
      const rows = overviewDock.querySelectorAll?.('.hv4-model-bar-row') || [];
      const fallbackModels = Array.isArray(usage?.models)
        ? usage.models.map((m) => ({ name: String(m?.name || m?.id || '').trim(), tokens: readModelTok(m) })).filter((m) => m.name && m.tokens > 0)
        : [];
      const realModels = periodModelMap.size > 0
        ? [...periodModelMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([name, tokens]) => ({ name, tokens }))
        : fallbackModels;
      const modelSum = realModels.reduce((acc, m) => acc + (m.tokens || 0), 0);
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        const nameEl = row.querySelector?.('.hv4-model-bar-name');
        const pctEl = row.querySelector?.('.hv4-model-bar-pct');
        const fillEl = row.querySelector?.('.hv4-model-bar-fill');
        const item = realModels[i] || null;
        if (item && modelSum > 0) {
          row.hidden = false;
          const pct = Math.max(1, Math.round((item.tokens / modelSum) * 100));
          if (nameEl) nameEl.textContent = item.name;
          if (pctEl) {
            pctEl.textContent = `${pct}%`;
            if (pctEl.dataset) pctEl.dataset.rollVal = `${pct}%`;
          }
          if (fillEl) fillEl.style.setProperty('--pct', `${pct}%`);
        } else if (i === 0 && realModels.length === 0) {
          row.hidden = false;
          if (nameEl) nameEl.textContent = '暂无模型用量记录';
          if (pctEl) {
            pctEl.textContent = '—';
            if (pctEl.dataset) pctEl.dataset.rollVal = '—';
          }
          if (fillEl) fillEl.style.setProperty('--pct', '0%');
        } else {
          row.hidden = true;
        }
      }
    }

    function hydrateAll() {
      hydrateQuotas();
      hydrateOverview();
    }

    if (overviewDock) {
      addTrackedListener(overviewDock, 'click', (ev) => {
        const btn = ev?.target?.closest?.('.hv4-period-btn');
        if (!btn) return;
        hydrateOverview();
        if (typeof root.requestAnimationFrame === 'function') {
          root.requestAnimationFrame(() => hydrateOverview());
        }
      }, false);
    }

    function open(kind) {
      if (destroyed) return;
      const next = kind === activeKind ? null : kind;
      activeKind = next;
      hideRealTooltip();
      raw.open(next);
      hydrateAll();
      syncIslandGeometry();
      if (next === 'overview') {
        mods.prismCompat?.requestUsageSummary?.(() => hydrateOverview());
      }
      opts.onStateChange?.(activeKind);
    }

    function close() {
      if (destroyed || activeKind === null) return;
      activeKind = null;
      hideRealTooltip();
      raw.open(null);
      opts.onStateChange?.(null);
    }

    hydrateAll();
    syncIslandGeometry();

    return {
      open,
      close,
      getActive: () => activeKind,
      refresh() {
        if (destroyed) return;
        hydrateAll();
        syncIslandGeometry();
      },
      syncPosition: syncIslandGeometry,
      contains(target) {
        if (!target) return false;
        return Boolean(quotasDock?.contains?.(target) || overviewDock?.contains?.(target));
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        activeKind = null;
        hideRealTooltip();
        for (const id of timers) root.clearTimeout?.(id);
        timers.clear();
        for (const [el, evt, fn, cap] of listeners) {
          try { el?.removeEventListener?.(evt, fn, cap); } catch {}
        }
        listeners.length = 0;
        try { raw.destroy?.(); } catch {}
      },
    };
  }

  const PRESET_IDS = ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'];
  const PRESET_ALIASES = { terracotta: 'terracotta', porcelain: 'porcelain', mint: 'porcelain', mint_frost: 'porcelain', lilac_mint: 'lilac_mint', lilac: 'lilac_mint', lilac_mist: 'lilac_mint', deep_night: 'deep_night', midnight: 'deep_night' };
  const CLOCK_SHAPES = ['Cookie7Sided', 'Clover4Leaf', 'Square'];
  const CLOCK_SHAPE_LABELS = {
    Cookie7Sided: '7 瓣曲奇',
    Clover4Leaf: '四叶瓣',
    Square: '柔方圆',
  };
  const SKIN_LIGHT_WHIP_RGB = {
    classic: [0.32, 0.59, 1.0],
    aurora: [0.56, 0.45, 1.0],
    mint_sky: [0.15, 0.82, 0.71],
    amber_gold: [1.0, 0.66, 0.21],
  };
  const WING_CHAR_DEFS = [
    { ch: 'M', gapBefore: false }, { ch: 'a', gapBefore: false }, { ch: 'k', gapBefore: false }, { ch: 'e', gapBefore: false },
    { ch: 'i', gapBefore: true }, { ch: 't', gapBefore: false },
    { ch: 'r', gapBefore: true }, { ch: 'e', gapBefore: false }, { ch: 'a', gapBefore: false }, { ch: 'l', gapBefore: false },
  ];

  function normalizePresetId(id) {
    return PRESET_ALIASES[String(id || '').trim()] || 'terracotta';
  }

  /* Strict 1-to-1 4-Studio 4323 Specs (terracotta/lilac_mint/porcelain = light, deep_night = dark) */
  const PRESET_SPECS = {
    terracotta: {
      label: '暖陶阳光', swatch: '#ee9b6b', polarity: 'light', defaultSkin: 'classic',
      defaultClockShape: 0, studioId: 'terracotta', propsEnv: 'terracotta', leftArchRotDeg: 22,
      baseBg: '#f6efe7', leftArch: '#efd7b2', podiumColor: '#ee9b6b',
      surgeM3E: ['#ee9b6b', '#3a6fe6', '#efd7b2'], surgeRim: 'rgba(255, 251, 245, 0.72)',
      rimTint: [0.96, 0.72, 0.56], rimStrength: 0.36,
      wingRestRgba: [34, 26, 23, 0.98], wingDyeRgb: [58, 111, 230],
    },
    lilac_mint: {
      label: '晴空丁香', swatch: '#b399f4', polarity: 'light', defaultSkin: 'mint_sky',
      defaultClockShape: 1, studioId: 'lilac', propsEnv: 'lilac', leftArchRotDeg: 24,
      baseBg: '#f3eefa', leftArch: '#ecc8dd', podiumColor: '#b399f4',
      surgeM3E: ['#b399f4', '#1da9a0', '#ecc8dd'], surgeRim: 'rgba(255, 255, 255, 0.72)',
      rimTint: [0.72, 0.66, 0.98], rimStrength: 0.34,
      wingRestRgba: [30, 23, 51, 0.98], wingDyeRgb: [29, 169, 160],
    },
    porcelain: {
      label: '冰霜薄荷', swatch: '#6acbae', polarity: 'light', defaultSkin: 'classic',
      defaultClockShape: 2, studioId: 'mint', propsEnv: 'mint', leftArchRotDeg: 22,
      baseBg: '#ecf7f2', leftArch: '#eccdb8', podiumColor: '#6acbae',
      surgeM3E: ['#6acbae', '#3e78ea', '#eccdb8'], surgeRim: 'rgba(255, 255, 255, 0.72)',
      rimTint: [0.52, 0.86, 0.84], rimStrength: 0.34,
      wingRestRgba: [19, 43, 37, 0.98], wingDyeRgb: [62, 120, 234],
    },
    deep_night: {
      label: '深海极光夜', swatch: '#2654f0', polarity: 'dark', defaultSkin: 'mint_sky',
      defaultClockShape: 0, studioId: 'midnight', propsEnv: 'midnight', leftArchRotDeg: 22,
      baseBg: '#060810', leftArch: '#113250', podiumColor: '#2654f0',
      surgeM3E: ['#2654f0', '#1ec2d6', '#705cf2'], surgeRim: 'rgba(190, 238, 255, 0.36)',
      rimTint: [0.22, 0.54, 0.92], rimStrength: 0.26,
      wingRestRgba: [244, 247, 255, 0.98], wingDyeRgb: [30, 194, 214],
    },
  };

  function resolveStudio(id) {
    const key = normalizePresetId(id);
    const spec = PRESET_SPECS[key] || PRESET_SPECS.terracotta;
    return {
      id: key,
      label: spec.label,
      polarity: spec.polarity,
      defaultSkin: spec.defaultSkin,
      studioId: spec.studioId,
      baseBg: spec.baseBg,
      rimTint: spec.rimTint,
      rimStrength: spec.rimStrength,
      propsEnv: spec.propsEnv,
      defaultClockShape: spec.defaultClockShape,
      wingRestRgba: spec.wingRestRgba,
      wingDyeRgb: spec.wingDyeRgb,
      fluid: {
        studioId: spec.studioId,
        baseBg: spec.baseBg,
        polarity: spec.polarity,
        leftArch: spec.leftArch,
        leftArchRotDeg: spec.leftArchRotDeg,
        podiumColor: spec.podiumColor,
        surgeM3E: spec.surgeM3E,
        surgeRim: spec.surgeRim,
      },
    };
  }

  function normalizeClockShape(shapeName) {
    if (shapeName === 'Cookie7Sided' || shapeName === 'cookie7') return 'Cookie7Sided';
    if (shapeName === 'Clover4Leaf' || shapeName === 'clover4') return 'Clover4Leaf';
    return 'Square';
  }

  function sampleClockRadiusFallback(shapeName, angle) {
    const s = normalizeClockShape(shapeName);
    if (s === 'Cookie7Sided') return (0.89 + 0.095 * Math.cos(7 * angle)) * 44;
    if (s === 'Clover4Leaf') return (0.82 + 0.175 * Math.cos(4 * angle)) * 44;
    const c = Math.abs(Math.cos(angle));
    const sn = Math.abs(Math.sin(angle));
    return (0.92 / Math.pow(Math.pow(c, 3.6) + Math.pow(sn, 3.6), 1 / 3.6)) * 44;
  }

  function buildClockPath(shapeName) {
    const s = normalizeClockShape(shapeName);
    const kit = root.__agPrismBorealisKitEngine;
    if (typeof kit?.getStaticShapePathD === 'function') {
      try { const d = kit.getStaticShapePathD(s, 100); if (d) return d; } catch {}
    }
    return interpolateClockPath(s, s, 1);
  }

  function interpolateClockPath(fromShape, toShape, t) {
    const aName = normalizeClockShape(fromShape);
    const bName = normalizeClockShape(toShape);
    const p = Math.max(0, Math.min(1, t));
    const kit = root.__agPrismBorealisKitEngine;
    if (typeof kit?.getMorphPathD === 'function') {
      try { const d = kit.getMorphPathD(aName, bName, p, 100); if (d) return d; } catch {}
    }
    const samples = 72;
    const pts = [];
    for (let i = 0; i < samples; i += 1) {
      const a = (i / samples) * Math.PI * 2 - Math.PI * 0.5;
      const r0 = sampleClockRadiusFallback(aName, a);
      const r1 = sampleClockRadiusFallback(bName, a);
      const r = r0 + (r1 - r0) * p;
      pts.push(`${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`);
    }
    return `M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;
  }

  function computeAnalogDotAvoidDeg(hDeg, mDeg) {
    const a = ((hDeg % 360) + 360) % 360;
    const b = ((mDeg % 360) + 360) % 360;
    const cwDiff = (b - a + 360) % 360;
    return cwDiff >= 180 ? (a + cwDiff * 0.5) % 360 : (b + (360 - cwDiff) * 0.5) % 360;
  }

  /* 10-letter 6-axis Variable Font Piano Key Ripple Engine (auto-sleeps to 0fps when settled) */
  function createWingPianoController(doc, titleEl, hooks) {
    const wingChars = [];
    const activeKeyRipples = [];
    let wingPtrX = null;
    let wingPtrY = null;
    let typingCursor = 0;
    let sweepStartMs = -99999;
    let sweepAmp = 0;
    let sweepDurSec = 0.95;
    let rafId = 0;
    let prevMs = 0;
    let destroyed = false;

    for (let i = 0; i < WING_CHAR_DEFS.length; i += 1) {
      const def = WING_CHAR_DEFS[i];
      if (def.gapBefore) {
        const gap = doc.createElement('span');
        gap.className = 'ag-br-word-gap';
        gap.setAttribute('data-ag-prism-theme-pack-owned', '1');
        gap.setAttribute('aria-hidden', 'true');
        titleEl.appendChild(gap);
      }
      const chEl = doc.createElement('span');
      chEl.className = i === WING_CHAR_DEFS.length - 1 ? 'ag-br-wing-char is-tail' : 'ag-br-wing-char';
      chEl.setAttribute('data-ag-prism-theme-pack-owned', '1');
      chEl.textContent = def.ch;
      titleEl.appendChild(chEl);
      wingChars.push({ el: chEl, idx: i, act: 0, slntSign: -1 });
    }

    function stop() {
      if (rafId) {
        root.cancelAnimationFrame?.(rafId);
        rafId = 0;
      }
      prevMs = 0;
    }

    function step(nowMs, snap) {
      if (destroyed || wingChars.length === 0) return false;
      const dt = prevMs ? Math.max(0.001, Math.min(0.05, (nowMs - prevMs) / 1000)) : 0.016;
      prevMs = nowMs;
      const spec = hooks.getSpec();
      const reduced = hooks.isReduced();
      const [rr, rg, rb, ra] = spec.wingRestRgba;
      const [dr, dg, db] = spec.wingDyeRgb;
      const sigma = (Number(root.innerWidth) || 1280) <= 820 ? 58 : 86;
      const twoSigma2 = 2 * sigma * sigma;

      for (let i = activeKeyRipples.length - 1; i >= 0; i -= 1) {
        if ((nowMs - activeKeyRipples[i].startMs) / 1000 > activeKeyRipples[i].durSec) {
          activeKeyRipples.splice(i, 1);
        }
      }

      const sweepElapsed = (nowMs - sweepStartMs) / 1000;
      const sweepActive = !reduced && sweepElapsed >= 0 && sweepElapsed < sweepDurSec;
      const sweepFront = (sweepElapsed / sweepDurSec) * 9.6 - 0.8;
      let stillActive = activeKeyRipples.length > 0 || sweepActive || (wingPtrX !== null && !reduced);

      for (let i = 0; i < wingChars.length; i += 1) {
        const item = wingChars[i];
        let target = 0;
        let slntSign = -1;
        if (!snap && !reduced && wingPtrX !== null && wingPtrY !== null && typeof item.el.getBoundingClientRect === 'function') {
          const r = item.el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const dx = wingPtrX - (r.left + r.width * 0.5);
            const dy = (wingPtrY - (r.top + r.height * 0.5)) * 1.15;
            const g = Math.exp(-(dx * dx + dy * dy) / twoSigma2);
            if (g > target) { target = g; slntSign = dx >= 0 ? -1 : -0.82; }
          }
        }
        if (!snap && !reduced) {
          for (let k = 0; k < activeKeyRipples.length; k += 1) {
            const rp = activeKeyRipples[k];
            const elSec = (nowMs - rp.startMs) / 1000;
            if (elSec < 0 || elSec > rp.durSec) continue;
            const p = elSec / rp.durSec;
            const env = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.35);
            const spread = 0.72 + p * 0.95;
            const dIdx = item.idx - rp.centerIdx;
            const gKey = Math.exp(-(dIdx * dIdx) / (2 * spread * spread)) * rp.amp * env;
            if (gKey > target) { target = gKey; slntSign = dIdx >= 0 ? -1 : -0.78; }
          }
          if (sweepActive) {
            const dIdx = item.idx - sweepFront;
            const envS = Math.sin((sweepElapsed / sweepDurSec) * Math.PI);
            const gSweep = Math.exp(-(dIdx * dIdx) / 1.55) * sweepAmp * (0.35 + 0.65 * envS);
            if (gSweep > target) target = gSweep;
          }
        }
        const blend = snap ? 1 : Math.min(1, dt * (target > item.act ? 16 : 7.5));
        item.act += (target - item.act) * blend;
        item.slntSign += (slntSign - item.slntSign) * Math.min(1, dt * 10);
        if (item.act > 0.004) stillActive = true;

        const a = Math.max(0, Math.min(1, item.act));
        const dye = Math.pow(a, 0.85);
        const cr = Math.round(rr + (dr - rr) * dye);
        const cg = Math.round(rg + (dg - rg) * dye);
        const cb = Math.round(rb + (db - rb) * dye);
        item.el.style.fontVariationSettings = `"wght" ${(620 + a * 52).toFixed(1)}, "ROND" ${(20 + a * 76).toFixed(1)}, "slnt" ${(a * 6 * item.slntSign).toFixed(2)}, "wdth" 99, "GRAD" ${(a * 128).toFixed(1)}, "opsz" 144`;
        item.el.style.transform = `translate3d(0, ${(-a * 6.0).toFixed(2)}px, 0)`;
        item.el.style.color = `rgba(${cr}, ${cg}, ${cb}, ${(ra + (1 - ra) * dye).toFixed(3)})`;
      }
      return stillActive;
    }

    function ensureLoop() {
      if (destroyed || hooks.isSuspended() || hooks.isReduced() || rafId) return;
      if (typeof root.requestAnimationFrame !== 'function') { step(Date.now(), false); return; }
      const tick = (ts) => {
        rafId = 0;
        if (destroyed || hooks.isSuspended() || hooks.isReduced()) return;
        if (step(ts, false)) rafId = root.requestAnimationFrame(tick);
        else prevMs = 0;
      };
      rafId = root.requestAnimationFrame(tick);
    }

    return {
      getCount: () => wingChars.length,
      setPointer(x, y) { wingPtrX = x; wingPtrY = y; if (x !== null) ensureLoop(); },
      triggerKey(amp = 1.0) {
        if (destroyed || hooks.isSuspended() || hooks.isReduced()) return;
        const now = root.performance?.now?.() ?? Date.now();
        activeKeyRipples.push({ centerIdx: typingCursor, startMs: now, amp, durSec: 0.62 });
        typingCursor = (typingCursor + 1) % wingChars.length;
        while (activeKeyRipples.length > 6) activeKeyRipples.shift();
        ensureLoop();
      },
      triggerSweep(amp = 0.85, durSec = 0.95) {
        if (destroyed || hooks.isSuspended() || hooks.isReduced()) return;
        sweepStartMs = root.performance?.now?.() ?? Date.now();
        sweepAmp = Math.max(sweepAmp, amp);
        sweepDurSec = durSec;
        ensureLoop();
      },
      snapRest() { stop(); step(root.performance?.now?.() ?? Date.now(), true); },
      stop,
      destroy() { destroyed = true; stop(); activeKeyRipples.length = 0; wingChars.length = 0; },
    };
  }

  mods.homeHelpers = {
    PRESET_IDS,
    PRESET_SPECS,
    CLOCK_SHAPES,
    CLOCK_SHAPE_LABELS,
    SKIN_LIGHT_WHIP_RGB,
    normalizePresetId,
    normalizeClockShape,
    resolveStudio,
    buildClockPath,
    interpolateClockPath,
    computeAnalogDotAvoidDeg,
    createWingPianoController,
  };
  mods.createHomeStatsPopoversController = createHomeStatsPopoversController;
})(typeof window !== 'undefined' ? window : globalThis);
