(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const PERIOD_LABELS = { '7d': '近 7 天', '30d': '近 30 天', '26w': '近 26 周' };
  const WEEKDAY_SHORT = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const WINDOW_5H_MS = 5 * 3600 * 1000;
  const Q_CLAUDE_RE = /claude|anthropic|gpt|openai/i;
  const Q_GEMINI_RE = /gemini|google|neon|carbon|hydrogen|argon|orchestrator|wtu/i;

  function isoDateOffset(daysAgo, baseMs) {
    const d = new Date((baseMs ?? Date.now()) - daysAgo * 86400000);
    return {
      iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
      label: `${d.getMonth() + 1}月${d.getDate()}日`,
      dowMon0: (d.getDay() + 6) % 7,
    };
  }
  function formatTok(n) {
    const fn = mods.prismCompat?.formatCompactTokens;
    if (typeof fn === 'function') return fn(n) || '0';
    if (!Number.isFinite(n) || n <= 0) return '0';
    if (n >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`;
    return n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(Math.round(n));
  }
  const poolStatusLabel = (pct) => (pct == null ? '等待同步' : pct >= 50 ? '充裕' : pct >= 20 ? '适中' : '偏紧');
  const readPoolModelsFallback = (k) => (k === 'gemini' ? ['Gemini 4', 'Orchestrator'] : ['Claude / GPT']);
  function parseResetMsRaw(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw > 1e11 ? raw : raw * 1e3;
    if (typeof raw === 'string' && raw.trim()) { const p = Date.parse(raw); return Number.isFinite(p) ? p : NaN; }
    return NaN;
  }
  function parseEtaMs(etaText) {
    const s = String(etaText || '').trim();
    if (!s) return NaN;
    let total = 0, hit = false;
    const dm = /(\d+)\s*d/i.exec(s); if (dm) { total += Number(dm[1]) * 86400000; hit = true; }
    const hm = /(\d+)\s*h/i.exec(s); if (hm) { total += Number(hm[1]) * 3600000; hit = true; }
    const mm = /(\d+)\s*m/i.exec(s); if (mm) { total += Number(mm[1]) * 60000; hit = true; }
    return hit ? total : NaN;
  }
  function findRawPoolReset5hMs(poolKey) {
    let snap = null;
    try { snap = root.__agPrismTelemetry?.getLatestSnapshot?.() || null; } catch {}
    if ((!snap || !Array.isArray(snap.groups)) && root.__agPrismMetricsLast?.values) {
      let bestAt = -1;
      try {
        for (const e of root.__agPrismMetricsLast.values()) {
          const s = e && typeof e === 'object' ? (e.snap || e) : null;
          if (!s || !Array.isArray(s.groups) || !s.groups.length) continue;
          const at = Number(e.at || s.at || 0);
          if (at >= bestAt) { bestAt = at; snap = s; }
        }
      } catch {}
    }
    if (!snap || !Array.isArray(snap.groups)) return NaN;
    for (const g of snap.groups) {
      if (!g || typeof g !== 'object') continue;
      const text = [g.id, g.groupId, g.name, g.label, g.displayName, g.description, g.windows?.['5h']?.id, g.fiveHour?.id].filter(Boolean).join(' ');
      const kind = Q_CLAUDE_RE.test(text) ? 'partner' : (Q_GEMINI_RE.test(text) ? 'gemini' : 'other');
      if (kind !== poolKey) continue;
      const b5 = g.windows?.['5h'] || g.fiveHour;
      return !b5 || b5.available === false || b5.disabled ? NaN : parseResetMsRaw(b5.resetAt ?? b5.resetTime);
    }
    return NaN;
  }
  function resolve5hCountdownRatio(poolKey, q, h5Val) {
    if (!q || h5Val == null) return { ratio: 0, hasTime: false };
    const direct = parseResetMsRaw(q.resetAt5h ?? q.resetMs5h ?? q.resetAt);
    const rawReset = Number.isFinite(direct) ? direct : findRawPoolReset5hMs(poolKey);
    let remMs = Number.isFinite(rawReset) ? Math.max(0, rawReset - Date.now()) : NaN;
    if (!Number.isFinite(remMs)) remMs = parseEtaMs(q.eta5h);
    return Number.isFinite(remMs) ? { ratio: Math.max(0, Math.min(1, remMs / WINDOW_5H_MS)), hasTime: true } : { ratio: 0, hasTime: false };
  }
  function buildHeatmapSpecs(period, nowMs) {
    const today = isoDateOffset(0, nowMs), cells = [];
    if (period === '7d') {
      for (let col = 0; col < 7; col += 1) {
        const dAgo = 6 - col, info = isoDateOffset(dAgo, nowMs);
        cells.push({ col, row: 0, daysAgo: dAgo, iso: info.iso, label: `${info.label} · ${WEEKDAY_SHORT[info.dowMon0]}`, future: false });
      }
      return { cols: 7, rows: 1, cells };
    }
    if (period === '26w') {
      for (let row = 0; row < 7; row += 1) {
        for (let col = 0; col < 26; col += 1) {
          const dAgo = (25 - col) * 7 + (today.dowMon0 - row);
          if (dAgo < 0) cells.push({ col, row, daysAgo: dAgo, iso: '', label: WEEKDAY_SHORT[row], future: true });
          else { const info = isoDateOffset(dAgo, nowMs); cells.push({ col, row, daysAgo: dAgo, iso: info.iso, label: `${info.label} · ${WEEKDAY_SHORT[row]}`, future: false }); }
        }
      }
      return { cols: 26, rows: 7, cells };
    }
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 10; col += 1) {
        const dAgo = 29 - (col * 3 + row), info = isoDateOffset(dAgo, nowMs);
        cells.push({ col, row, daysAgo: dAgo, iso: info.iso, label: info.label, future: false });
      }
    }
    return { cols: 10, rows: 3, cells };
  }

  function createHomeStatsPopoversController(doc, opts = {}) {
    const eng = root.__agPrismBorealisFluidEngine;
    if (!eng || typeof eng.createHomeV4StatsPopovers !== 'function' || !opts.hostEl) return null;

    let destroyed = false, activeKind = null;
    const listeners = [], timers = new Set();
    const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); listeners.push([t, ev, fn, cap]); } };
    const later = (fn, ms) => { if (typeof root.setTimeout !== 'function') return; const id = root.setTimeout(() => { timers.delete(id); if (!destroyed) fn(); }, ms); timers.add(id); };

    /* Pass isCaptureMode: () => true so internal hardcoded count-up timers NEVER overwrite real data */
    const raw = eng.createHomeV4StatsPopovers({
      hostEl: opts.hostEl,
      getStageCenterX: typeof opts.getStageCenterX === 'function' ? opts.getStageCenterX : () => (Number(root.innerWidth) || 1280) * 0.5,
      isReducedMotion: typeof opts.isReducedMotion === 'function' ? opts.isReducedMotion : () => false,
      isCaptureMode: () => true,
      onRequestClose() { close(); opts.onStateChange?.(null); },
    });

    const quotasDock = opts.hostEl.querySelector?.('.hv4-island-stack.is-quotas') || null;
    const overviewDock = opts.hostEl.querySelector?.('.hv4-island-stack.is-overview') || null;
    const tooltipEl = opts.hostEl.querySelector?.('.hv4-island-tooltip') || null;
    const tooltipTitle = tooltipEl?.querySelector?.('.hv4-island-tooltip-title') || null;
    const tooltipSub = tooltipEl?.querySelector?.('.hv4-island-tooltip-sub') || null;
    for (const node of [quotasDock, overviewDock, tooltipEl]) node?.setAttribute?.('data-ag-prism-theme-pack-owned', '1');

    function showRealTooltip(title, sub, clientX, clientY) {
      if (!tooltipEl || destroyed) return;
      if (tooltipTitle) tooltipTitle.textContent = title || '';
      if (tooltipSub) tooltipSub.textContent = sub || '';
      tooltipEl.setAttribute('data-visible', 'true');
      const vw = Number(root.innerWidth) || 1280, estW = Math.max(Number(tooltipEl.offsetWidth) || 168, 148), estH = Number(tooltipEl.offsetHeight) || 42;
      tooltipEl.style.left = `${Math.max(estW * 0.5 + 12, Math.min(vw - estW * 0.5 - 12, clientX)).toFixed(1)}px`;
      tooltipEl.style.top = `${Math.max(estH + 14, clientY - 12).toFixed(1)}px`;
    }
    const hideRealTooltip = () => tooltipEl?.setAttribute?.('data-visible', 'false');

    function bindRealTooltipIntercept(dockEl) {
      if (!dockEl) return;
      const findHost = (t) => (t?.closest ? t.closest('.hv4-m3e-wavy-bar, .hv4-pixel-dot') : null);
      const showFor = (ev, isClick) => {
        const el = findHost(ev?.target); if (!el) return;
        ev.stopImmediatePropagation?.(); ev.stopPropagation?.();
        const title = el.getAttribute('data-real-tip-title') || '', sub = el.getAttribute('data-real-tip-sub') || '';
        if (!title && !sub) { hideRealTooltip(); return; }
        const r = el.getBoundingClientRect?.();
        const cx = ev && typeof ev.clientX === 'number' && ev.clientX > 0 ? ev.clientX : (r ? r.left + r.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5);
        showRealTooltip(title, sub, cx, r ? r.top : (ev?.clientY || 200));
        if (isClick && el.classList?.contains?.('hv4-m3e-wavy-bar')) { el.setAttribute('data-tapped', 'true'); later(() => el.removeAttribute('data-tapped'), 240); }
      };
      const onLeave = (ev) => { const el = findHost(ev?.target); if (!el) return; ev.stopImmediatePropagation?.(); ev.stopPropagation?.(); hideRealTooltip(); };
      for (const evt of ['pointerenter', 'pointerover', 'pointermove', 'focus', 'focusin']) addL(dockEl, evt, (ev) => showFor(ev, false), true);
      addL(dockEl, 'click', (ev) => showFor(ev, true), true);
      for (const evt of ['pointerleave', 'pointerout', 'blur', 'focusout']) addL(dockEl, evt, onLeave, true);
    }
    bindRealTooltipIntercept(quotasDock);
    bindRealTooltipIntercept(overviewDock);

    function syncIslandGeometry() {
      if (destroyed) return;
      raw.syncPosition?.();
      const sr = opts.hostEl?.getBoundingClientRect?.();
      if (!sr || sr.width < 120) return;
      const cx = `${(sr.left + sr.width * 0.5).toFixed(1)}px`, w = `${Math.min(692, Math.max(280, Math.floor(sr.width - 28)))}px`;
      for (const d of [quotasDock, overviewDock]) if (d) { d.style.left = cx; d.style.width = w; }
    }
    const toPctCss = (v) => (v != null && Number.isFinite(Number(v)) ? `${Math.max(0, Math.min(100, Number(v)))}%` : '0%');

    /* B-P1-09 / B-P1-10 / B-P1-11: Strict pct5h vs pctWeek, exact SVG (14,14) r=10.5 reset ring, true 0% width */
    function hydrateQuotas() {
      if (!quotasDock || destroyed) return;
      const quotas = mods.prismCompat?.readLiveQuotas?.(null) || { gemini: null, partner: null };
      const liveMeta = quotasDock.querySelector?.('.hv4-island-live-meta span:last-child');
      if (liveMeta) liveMeta.textContent = (quotas.gemini || quotas.partner) ? '5h / 周双窗 · 实时同步' : '5h / 周双窗 · 等待配额快照';
      const cards = quotasDock.querySelectorAll?.('.hv4-island-card.is-pool') || [];
      const specs = [{ key: 'gemini', title: 'Gemini 共享池', data: quotas.gemini }, { key: 'partner', title: 'Claude / GPT 共享池', data: quotas.partner }];
      for (let i = 0; i < cards.length && i < specs.length; i += 1) {
        const card = cards[i], sp = specs[i], q = sp.data;
        const h5Val = q && q.pct5h != null ? Math.max(0, Math.min(100, Number(q.pct5h))) : null;
        const wVal = q && q.pctWeek != null ? Math.max(0, Math.min(100, Number(q.pctWeek))) : null;
        const setText = (sel, txt) => { const n = card.querySelector?.(sel); if (n) n.textContent = txt; return n; };
        setText('.hv4-pool-name', sp.title);
        setText('.hv4-pool-status span:last-child', poolStatusLabel(h5Val != null ? h5Val : wVal));
        setText('.hv4-pool-reset-short', h5Val != null ? (q.eta5h ? `${q.eta5h} 后重置` : '5h 窗口活跃') : (wVal != null ? '仅周窗可用' : '—'));
        setText('.hv4-pool-win-tag', h5Val != null ? '5h 滑动窗剩余' : (wVal != null ? '5h 窗暂不可用' : '5h 滑动窗剩余'));
        const ringFill = card.querySelector?.('.hv4-ring-fill'), ringHand = card.querySelector?.('.hv4-ring-hand');
        const r = Number(ringFill?.getAttribute?.('r')) || 10.5, cx = Number(ringFill?.getAttribute?.('cx')) || 14, cy = Number(ringFill?.getAttribute?.('cy')) || 14;
        const circ = 2 * Math.PI * r, cd = resolve5hCountdownRatio(sp.key, q, h5Val);
        if (ringFill) { ringFill.setAttribute('stroke-dasharray', circ.toFixed(2)); ringFill.setAttribute('stroke-dashoffset', (circ * (1 - cd.ratio)).toFixed(2)); }
        if (ringHand) ringHand.setAttribute('transform', `rotate(${(cd.hasTime ? (1 - cd.ratio) * 360 : 0).toFixed(1)} ${cx} ${cy})`);
        const pctTxt = h5Val != null ? `${h5Val}%` : '—', pctEl = setText('.hv4-pool-hero-pct', pctTxt);
        if (pctEl?.dataset) pctEl.dataset.rollVal = pctTxt;
        card.querySelector?.('.hv4-wavy-fill')?.style?.setProperty?.('--pct', toPctCss(h5Val));
        const barBtn = card.querySelector?.('.hv4-m3e-wavy-bar');
        if (barBtn) {
          const tips = [];
          if (h5Val != null) { tips.push(`5h 剩余 ${h5Val}%`); if (q?.eta5h) tips.push(`${q.eta5h} 后重置`); }
          else if (wVal != null) tips.push('5h 滑动窗暂不可用');
          if (wVal != null) tips.push(`周余量 ${wVal}%${q?.etaWeek ? ` (${q.etaWeek} 后重置)` : ''}`);
          const tipSub = tips.length ? tips.join(' · ') : '等待 Antigravity 实时配额同步';
          barBtn.setAttribute('aria-label', `${sp.title} ${tipSub}`); barBtn.setAttribute('data-real-tip-title', sp.title); barBtn.setAttribute('data-real-tip-sub', tipSub);
        }
        setText('.hv4-pool-week-label', q && q.etaWeek ? `周累计窗 · ${q.etaWeek} 后重置` : '周累计窗');
        setText('.hv4-pool-week-pct', wVal != null ? `${wVal}%` : '—');
        card.querySelector?.('.hv4-week-fill')?.style?.setProperty?.('--pct', toPctCss(wVal));
        const pills = card.querySelectorAll?.('.hv4-pool-models .hv4-pool-model-pill') || [], names = readPoolModelsFallback(sp.key);
        for (let m = 0; m < pills.length; m += 1) {
          pills[m].hidden = m >= names.length;
          const lbl = pills[m].querySelector?.('span:last-child');
          if (m < names.length && lbl) lbl.textContent = names[m];
        }
      }
    }

    /* B-P1-07 / B-P1-08 / B-P1-12: Exact calendar heatmap grid + 4-state period fidelity + clean hidden rows */
    function hydrateOverview() {
      if (!overviewDock || destroyed) return;
      const period = raw.getOverviewPeriod?.() || '30d', periodLabel = PERIOD_LABELS[period] || '近 30 天';
      const usage = mods.prismCompat?.readRealUsageBreakdown?.() || null;
      const gridSpec = buildHeatmapSpecs(period, Date.now());
      const readNum = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
      const readModelTok = (val) => (typeof val === 'number' ? readNum(val) : readNum(val?.total ?? val?.totalTokens ?? val?.tokens)
        || (readNum(val?.input ?? val?.inputTokens) + readNum(val?.output ?? val?.outputTokens) + readNum(val?.cacheRead ?? val?.cacheReadTokens) + readNum(val?.cacheWrite ?? val?.cacheWriteTokens)));

      let winTokens = 0, winInput = 0, winCacheRead = 0, sumDailySessions = 0, maxDayTok = 0, activeDays = 0, hasSessionIds = false;
      const winSessionSet = new Set(), periodModelMap = new Map(), cellData = [];
      const hasDailyMap = Boolean(usage?.dailyMap && typeof usage.dailyMap.get === 'function' && usage.dailyMap.size > 0);

      for (const spec of gridSpec.cells) {
        const rec = (!spec.future && hasDailyMap) ? (usage.dailyMap.get(spec.iso) || null) : null;
        const inp = rec ? readNum(rec.input ?? rec.inputTokens) : 0, out = rec ? readNum(rec.output ?? rec.outputTokens) : 0;
        const cr = rec ? readNum(rec.cacheRead ?? rec.cacheReadTokens) : 0, cw = rec ? readNum(rec.cacheWrite ?? rec.cacheWriteTokens) : 0;
        const tok = rec ? (readNum(rec.total ?? rec.tokens ?? rec.totalTokens) || (inp + out + cr + cw)) : 0;
        let ses = rec ? readNum(rec.sessions) : 0;
        if (rec?.sessionIds) {
          hasSessionIds = true;
          const ids = Array.isArray(rec.sessionIds) ? rec.sessionIds : (typeof rec.sessionIds[Symbol.iterator] === 'function' ? [...rec.sessionIds] : []);
          if (ids.length) ses = ids.length;
          for (const id of ids) winSessionSet.add(String(id));
        }
        if (rec?.models && typeof rec.models === 'object') {
          const entries = rec.models instanceof Map ? [...rec.models.entries()] : Object.entries(rec.models);
          for (const [k, v] of entries) { const nm = String(k || '').trim(), mt = readModelTok(v); if (nm && mt > 0) periodModelMap.set(nm, (periodModelMap.get(nm) || 0) + mt); }
        }
        if (tok > maxDayTok) maxDayTok = tok;
        if (tok > 0 || ses > 0) activeDays += 1;
        sumDailySessions += ses; winTokens += tok; winInput += inp; winCacheRead += cr;
        cellData.push({ spec, sessions: ses, tokens: tok });
      }

      const cumSessions = readNum(usage?.sessions), cumTokens = readNum(usage?.totalTokens ?? usage?.tokens ?? usage?.total);
      const hasCumulative = cumSessions > 0 || cumTokens > 0;
      const winSessions = hasSessionIds ? winSessionSet.size : (cumSessions > 0 ? Math.min(sumDailySessions, cumSessions) : sumDailySessions);
      const hasPeriodData = winSessions > 0 || winTokens > 0;
      const cacheDenom = winInput + winCacheRead, periodCachePct = cacheDenom > 0 ? Math.round((winCacheRead / cacheDenom) * 100) : null;

      let kpiOut, heatSubText, modelsTagText, modelItems = [], emptyModelLabel = `${periodLabel}暂无模型用量`, emptyModelPct = '0%';
      if (!usage) {
        kpiOut = [{ val: '—', delta: '等待同步' }, { val: '—', delta: '等待同步' }, { val: '—', delta: '等待同步' }];
        heatSubText = '等待本地用量同步'; modelsTagText = '等待同步'; emptyModelLabel = '等待本地用量同步'; emptyModelPct = '—';
      } else if (hasPeriodData) {
        kpiOut = [{ val: String(winSessions), delta: periodLabel }, { val: formatTok(winTokens), delta: periodLabel }, { val: periodCachePct != null ? `${periodCachePct}%` : '—', delta: periodCachePct != null ? '实测命中' : '暂无' }];
        heatSubText = `活跃 ${activeDays} 天 · 共 ${formatTok(winTokens)} tokens`;
        if (periodModelMap.size > 0) {
          modelsTagText = periodLabel;
          modelItems = [...periodModelMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, tokens]) => ({ name, tokens }));
        } else { modelsTagText = `${periodLabel} · 无明细`; emptyModelLabel = '当前周期无分模型明细'; emptyModelPct = '—'; }
      } else if (hasDailyMap) {
        kpiOut = [{ val: '0', delta: `${periodLabel} · 零活动` }, { val: '0', delta: `${periodLabel} · 零活动` }, { val: '—', delta: '零活动' }];
        heatSubText = hasCumulative ? `${periodLabel}无活跃记录 · 累计 ${cumSessions} 次会话` : `${periodLabel}无活跃记录`;
        modelsTagText = `${periodLabel} · 零活动`;
      } else if (hasCumulative) {
        kpiOut = [{ val: cumSessions > 0 ? String(cumSessions) : '—', delta: '全部累计' }, { val: cumTokens > 0 ? formatTok(cumTokens) : '—', delta: '全部累计' }, { val: usage.cachePct != null ? `${usage.cachePct}%` : '—', delta: usage.cachePct != null ? '累计命中' : '暂无' }];
        heatSubText = '暂无按日明细 · 仅汇总累计';
        modelItems = Array.isArray(usage.models) ? usage.models.map((m) => ({ name: String(m?.name || m?.id || '').trim(), tokens: readModelTok(m) })).filter((m) => m.name && m.tokens > 0).slice(0, 4) : [];
        modelsTagText = modelItems.length ? '全部累计' : '全部累计 · 无明细'; emptyModelLabel = '暂无分模型明细'; emptyModelPct = '—';
      } else {
        kpiOut = [{ val: '0', delta: periodLabel }, { val: '0', delta: periodLabel }, { val: '—', delta: '暂无' }];
        heatSubText = `${periodLabel}无活跃记录`; modelsTagText = `${periodLabel} · 零活动`;
      }

      const kpiVals = overviewDock.querySelectorAll?.('.hv4-kpi-val') || [], kpiDeltas = overviewDock.querySelectorAll?.('.hv4-kpi-delta') || [];
      for (let i = 0; i < kpiVals.length && i < kpiOut.length; i += 1) {
        kpiVals[i].textContent = kpiOut[i].val; if (kpiVals[i].dataset) kpiVals[i].dataset.rollVal = kpiOut[i].val;
        if (kpiDeltas[i]) kpiDeltas[i].textContent = kpiOut[i].delta;
      }
      const heatTitle = overviewDock.querySelector?.('.is-heatmap .hv4-subcard-title'), heatSub = overviewDock.querySelector?.('.is-heatmap .hv4-subcard-sub');
      if (heatTitle) heatTitle.textContent = `${periodLabel}活跃脉搏`;
      if (heatSub) heatSub.textContent = heatSubText;

      const heatGrid = overviewDock.querySelector?.('.hv4-pixel-heat-grid');
      if (heatGrid && typeof doc?.createElement === 'function') {
        heatGrid.setAttribute('data-period', period);
        heatGrid.style?.setProperty?.('--heat-cols', String(gridSpec.cols));
        heatGrid.style?.setProperty?.('--heat-rows', String(gridSpec.rows));
        const frag = typeof doc.createDocumentFragment === 'function' ? doc.createDocumentFragment() : null, dotsOut = [];
        for (const cd of cellData) {
          const sp = cd.spec, dot = doc.createElement('button');
          dot.type = 'button'; dot.className = 'hv4-pixel-dot'; dot.setAttribute('data-ag-prism-theme-pack-owned', '1');
          dot.setAttribute('data-col', String(sp.col)); dot.setAttribute('data-row', String(sp.row));
          if (sp.iso) dot.setAttribute('data-date', sp.iso);
          let lv = 0, tipSub = '0 次本地会话';
          if (sp.future) { dot.setAttribute('data-future', 'true'); tipSub = '未来日期'; }
          else if (!usage) tipSub = '等待本地用量同步';
          else if (!hasDailyMap) tipSub = '暂无按日明细';
          else if (cd.tokens > 0 && maxDayTok > 0) { const ratio = cd.tokens / maxDayTok; lv = ratio > 0.75 ? 4 : ratio > 0.45 ? 3 : ratio > 0.2 ? 2 : 1; tipSub = `${cd.sessions} 次会话 · ${formatTok(cd.tokens)} tokens`; }
          else if (cd.sessions > 0) { lv = 1; tipSub = `${cd.sessions} 次会话`; }
          dot.setAttribute('data-lv', String(lv)); dot.setAttribute('aria-label', `${sp.label}：${tipSub}`);
          dot.setAttribute('data-real-tip-title', sp.label); dot.setAttribute('data-real-tip-sub', tipSub);
          if (frag) frag.appendChild(dot); else dotsOut.push(dot);
        }
        if (frag && typeof heatGrid.replaceChildren === 'function') heatGrid.replaceChildren(frag);
        else if (typeof heatGrid.replaceChildren === 'function') heatGrid.replaceChildren(...dotsOut);
      }

      const modelsTag = overviewDock.querySelector?.('.hv4-subcard-pill'); if (modelsTag) modelsTag.textContent = modelsTagText;
      const rows = overviewDock.querySelectorAll?.('.hv4-model-bar-row') || [], modelSum = modelItems.reduce((a, m) => a + (m.tokens || 0), 0);
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i], nameEl = row.querySelector?.('.hv4-model-bar-name'), pctEl = row.querySelector?.('.hv4-model-bar-pct'), fillEl = row.querySelector?.('.hv4-model-bar-fill'), item = modelItems[i] || null;
        if (item && modelSum > 0) {
          row.hidden = false; const pct = Math.max(1, Math.round((item.tokens / modelSum) * 100));
          if (nameEl) nameEl.textContent = item.name;
          if (pctEl) { pctEl.textContent = `${pct}%`; if (pctEl.dataset) pctEl.dataset.rollVal = `${pct}%`; }
          fillEl?.style?.setProperty?.('--pct', `${pct}%`);
        } else if (i === 0 && modelItems.length === 0) {
          row.hidden = false;
          if (nameEl) nameEl.textContent = emptyModelLabel;
          if (pctEl) { pctEl.textContent = emptyModelPct; if (pctEl.dataset) pctEl.dataset.rollVal = emptyModelPct; }
          fillEl?.style?.setProperty?.('--pct', '0%');
        } else {
          row.hidden = true;
          if (nameEl) nameEl.textContent = '';
          if (pctEl) { pctEl.textContent = ''; if (pctEl.dataset) pctEl.dataset.rollVal = ''; }
          fillEl?.style?.setProperty?.('--pct', '0%');
        }
      }
    }

    const hydrateAll = () => { hydrateQuotas(); hydrateOverview(); };
    if (overviewDock) addL(overviewDock, 'click', (ev) => { if (!ev?.target?.closest?.('.hv4-period-btn')) return; hydrateOverview(); root.requestAnimationFrame?.(() => hydrateOverview()); }, false);
    function open(kind) {
      if (destroyed) return;
      activeKind = kind === activeKind ? null : kind;
      hideRealTooltip(); raw.open(activeKind); hydrateAll(); syncIslandGeometry();
      if (activeKind === 'overview') mods.prismCompat?.requestUsageSummary?.(() => hydrateOverview());
      opts.onStateChange?.(activeKind);
    }
    function close() { if (destroyed || activeKind === null) return; activeKind = null; hideRealTooltip(); raw.open(null); opts.onStateChange?.(null); }

    hydrateAll(); syncIslandGeometry();
    return {
      open, close, getActive: () => activeKind, getTopCenterAnchor: () => raw.getTopCenterAnchor?.() || null,
      refresh() { if (!destroyed) { hydrateAll(); syncIslandGeometry(); } }, syncPosition: syncIslandGeometry,
      contains: (t) => Boolean(t && (quotasDock?.contains?.(t) || overviewDock?.contains?.(t))),
      destroy() {
        if (destroyed) return; destroyed = true; activeKind = null; hideRealTooltip();
        for (const id of timers) root.clearTimeout?.(id); timers.clear();
        for (const [el, evt, fn, cap] of listeners) { try { el?.removeEventListener?.(evt, fn, cap); } catch {} }
        listeners.length = 0; try { raw.destroy?.(); } catch {}
      },
    };
  }

  const PRESET_IDS = ['terracotta', 'lilac_mint', 'porcelain', 'deep_night'];
  const PRESET_ALIASES = { terracotta: 'terracotta', porcelain: 'porcelain', mint: 'porcelain', mint_frost: 'porcelain', lilac_mint: 'lilac_mint', lilac: 'lilac_mint', lilac_mist: 'lilac_mint', deep_night: 'deep_night', midnight: 'deep_night' };
  const CLOCK_SHAPES = ['Cookie7Sided', 'Clover4Leaf', 'Square'];
  const CLOCK_SHAPE_LABELS = { Cookie7Sided: '7 瓣曲奇', Clover4Leaf: '四叶瓣', Square: '柔方圆' };
  const SKIN_LIGHT_WHIP_RGB = { classic: [0.32, 0.59, 1.0], aurora: [0.56, 0.45, 1.0], mint_sky: [0.15, 0.82, 0.71], amber_gold: [1.0, 0.66, 0.21] };
  const WING_CHAR_DEFS = [
    { ch: 'M', gapBefore: false }, { ch: 'a', gapBefore: false }, { ch: 'k', gapBefore: false }, { ch: 'e', gapBefore: false },
    { ch: 'i', gapBefore: true }, { ch: 't', gapBefore: false }, { ch: 'r', gapBefore: true }, { ch: 'e', gapBefore: false }, { ch: 'a', gapBefore: false }, { ch: 'l', gapBefore: false },
  ];
  const normalizePresetId = (id) => PRESET_ALIASES[String(id || '').trim()] || 'terracotta';
  const PRESET_SPECS = {
    terracotta: { label: '暖陶阳光', swatch: '#ee9b6b', polarity: 'light', defaultSkin: 'classic', defaultClockShape: 0, studioId: 'terracotta', propsEnv: 'terracotta', leftArchRotDeg: 22, baseBg: '#f6efe7', leftArch: '#efd7b2', podiumColor: '#ee9b6b', surgeM3E: ['#ee9b6b', '#3a6fe6', '#efd7b2'], surgeRim: 'rgba(255, 251, 245, 0.72)', rimTint: [0.96, 0.72, 0.56], rimStrength: 0.36, wingRestRgba: [34, 26, 23, 0.98], wingDyeRgb: [58, 111, 230] },
    lilac_mint: { label: '晴空丁香', swatch: '#b399f4', polarity: 'light', defaultSkin: 'mint_sky', defaultClockShape: 1, studioId: 'lilac', propsEnv: 'lilac', leftArchRotDeg: 24, baseBg: '#f3eefa', leftArch: '#ecc8dd', podiumColor: '#b399f4', surgeM3E: ['#b399f4', '#1da9a0', '#ecc8dd'], surgeRim: 'rgba(255, 255, 255, 0.72)', rimTint: [0.72, 0.66, 0.98], rimStrength: 0.34, wingRestRgba: [30, 23, 51, 0.98], wingDyeRgb: [29, 169, 160] },
    porcelain: { label: '冰霜薄荷', swatch: '#6acbae', polarity: 'light', defaultSkin: 'classic', defaultClockShape: 2, studioId: 'mint', propsEnv: 'mint', leftArchRotDeg: 22, baseBg: '#ecf7f2', leftArch: '#eccdb8', podiumColor: '#6acbae', surgeM3E: ['#6acbae', '#3e78ea', '#eccdb8'], surgeRim: 'rgba(255, 255, 255, 0.72)', rimTint: [0.52, 0.86, 0.84], rimStrength: 0.34, wingRestRgba: [19, 43, 37, 0.98], wingDyeRgb: [62, 120, 234] },
    deep_night: { label: '深海极光夜', swatch: '#2654f0', polarity: 'dark', defaultSkin: 'mint_sky', defaultClockShape: 0, studioId: 'midnight', propsEnv: 'midnight', leftArchRotDeg: 22, baseBg: '#060810', leftArch: '#113250', podiumColor: '#2654f0', surgeM3E: ['#2654f0', '#1ec2d6', '#705cf2'], surgeRim: 'rgba(190, 238, 255, 0.36)', rimTint: [0.22, 0.54, 0.92], rimStrength: 0.26, wingRestRgba: [244, 247, 255, 0.98], wingDyeRgb: [30, 194, 214] },
  };
  function resolveStudio(id) {
    const key = normalizePresetId(id), s = PRESET_SPECS[key] || PRESET_SPECS.terracotta;
    return { id: key, label: s.label, polarity: s.polarity, defaultSkin: s.defaultSkin, studioId: s.studioId, baseBg: s.baseBg, rimTint: s.rimTint, rimStrength: s.rimStrength, propsEnv: s.propsEnv, defaultClockShape: s.defaultClockShape, wingRestRgba: s.wingRestRgba, wingDyeRgb: s.wingDyeRgb, fluid: { studioId: s.studioId, baseBg: s.baseBg, polarity: s.polarity, leftArch: s.leftArch, leftArchRotDeg: s.leftArchRotDeg, podiumColor: s.podiumColor, surgeM3E: s.surgeM3E, surgeRim: s.surgeRim } };
  }
  const normalizeClockShape = (n) => (n === 'Cookie7Sided' || n === 'cookie7' ? 'Cookie7Sided' : n === 'Clover4Leaf' || n === 'clover4' ? 'Clover4Leaf' : 'Square');
  function sampleClockRadiusFallback(shapeName, angle) {
    const s = normalizeClockShape(shapeName);
    if (s === 'Cookie7Sided') return (0.89 + 0.095 * Math.cos(7 * angle)) * 44;
    if (s === 'Clover4Leaf') return (0.82 + 0.175 * Math.cos(4 * angle)) * 44;
    return (0.92 / Math.pow(Math.pow(Math.abs(Math.cos(angle)), 3.6) + Math.pow(Math.abs(Math.sin(angle)), 3.6), 1 / 3.6)) * 44;
  }
  function buildClockPath(shapeName) {
    const s = normalizeClockShape(shapeName), kit = root.__agPrismBorealisKitEngine;
    if (typeof kit?.getStaticShapePathD === 'function') { try { const d = kit.getStaticShapePathD(s, 100); if (d) return d; } catch {} }
    return interpolateClockPath(s, s, 1);
  }
  function interpolateClockPath(fromShape, toShape, t) {
    const aN = normalizeClockShape(fromShape), bN = normalizeClockShape(toShape), p = Math.max(0, Math.min(1, t)), kit = root.__agPrismBorealisKitEngine;
    if (typeof kit?.getMorphPathD === 'function') { try { const d = kit.getMorphPathD(aN, bN, p, 100); if (d) return d; } catch {} }
    const pts = [];
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2 - Math.PI * 0.5;
      const r = sampleClockRadiusFallback(aN, a) + (sampleClockRadiusFallback(bN, a) - sampleClockRadiusFallback(aN, a)) * p;
      pts.push(`${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`);
    }
    return `M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;
  }
  function computeAnalogDotAvoidDeg(hDeg, mDeg) {
    const a = ((hDeg % 360) + 360) % 360, b = ((mDeg % 360) + 360) % 360, cw = (b - a + 360) % 360;
    return cw >= 180 ? (a + cw * 0.5) % 360 : (b + (360 - cw) * 0.5) % 360;
  }

  function createWingPianoController(doc, titleEl, hooks) {
    const wingChars = [], activeKeyRipples = [];
    let wingPtrX = null, wingPtrY = null, typingCursor = 0, sweepStartMs = -99999, sweepAmp = 0, sweepDurSec = 0.95, rafId = 0, prevMs = 0, destroyed = false;
    for (let i = 0; i < WING_CHAR_DEFS.length; i += 1) {
      const def = WING_CHAR_DEFS[i];
      if (def.gapBefore) { const g = doc.createElement('span'); g.className = 'ag-br-word-gap'; g.setAttribute('data-ag-prism-theme-pack-owned', '1'); g.setAttribute('aria-hidden', 'true'); titleEl.appendChild(g); }
      const ch = doc.createElement('span'); ch.className = i === WING_CHAR_DEFS.length - 1 ? 'ag-br-wing-char is-tail' : 'ag-br-wing-char';
      ch.setAttribute('data-ag-prism-theme-pack-owned', '1'); ch.textContent = def.ch; titleEl.appendChild(ch);
      wingChars.push({ el: ch, idx: i, act: 0, slntSign: -1, introOpacity: 1, introLiftY: 0 });
    }
    const stop = () => { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } prevMs = 0; };
    function step(nowMs, snap) {
      if (destroyed || !wingChars.length) return false;
      const dt = prevMs ? Math.max(0.001, Math.min(0.05, (nowMs - prevMs) / 1000)) : 0.016; prevMs = nowMs;
      const spec = hooks.getSpec(), reduced = hooks.isReduced(), [rr, rg, rb, ra] = spec.wingRestRgba, [dr, dg, db] = spec.wingDyeRgb;
      const sigma = (Number(root.innerWidth) || 1280) <= 820 ? 58 : 86, twoSigma2 = 2 * sigma * sigma;
      for (let i = activeKeyRipples.length - 1; i >= 0; i -= 1) if ((nowMs - activeKeyRipples[i].startMs) / 1000 > activeKeyRipples[i].durSec) activeKeyRipples.splice(i, 1);
      const swEl = (nowMs - sweepStartMs) / 1000, swOn = !reduced && swEl >= 0 && swEl < sweepDurSec, swFront = (swEl / sweepDurSec) * 9.6 - 0.8;
      let stillActive = activeKeyRipples.length > 0 || swOn || (wingPtrX !== null && !reduced);
      for (const item of wingChars) {
        let target = 0, slntSign = -1;
        if (!snap && !reduced && wingPtrX !== null && wingPtrY !== null && typeof item.el.getBoundingClientRect === 'function') {
          const r = item.el.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) {
            const dx = wingPtrX - (r.left + r.width * 0.5), dy = (wingPtrY - (r.top + r.height * 0.5)) * 1.15, g = Math.exp(-(dx * dx + dy * dy) / twoSigma2);
            if (g > target) { target = g; slntSign = dx >= 0 ? -1 : -0.82; }
          }
        }
        if (!snap && !reduced) {
          for (const rp of activeKeyRipples) {
            const elSec = (nowMs - rp.startMs) / 1000; if (elSec < 0 || elSec > rp.durSec) continue;
            const p = elSec / rp.durSec, env = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.35), sp = 0.72 + p * 0.95, dI = item.idx - rp.centerIdx;
            const gk = Math.exp(-(dI * dI) / (2 * sp * sp)) * rp.amp * env;
            if (gk > target) { target = gk; slntSign = dI >= 0 ? -1 : -0.78; }
          }
          if (swOn) { const dI = item.idx - swFront, gs = Math.exp(-(dI * dI) / 1.55) * sweepAmp * (0.35 + 0.65 * Math.sin((swEl / sweepDurSec) * Math.PI)); if (gs > target) target = gs; }
        }
        item.act += (target - item.act) * (snap ? 1 : Math.min(1, dt * (target > item.act ? 16 : 7.5)));
        item.slntSign += (slntSign - item.slntSign) * Math.min(1, dt * 10);
        if (item.act > 0.004) stillActive = true;
        const a = Math.max(0, Math.min(1, item.act)), dye = Math.pow(a, 0.85);
        item.el.style.fontVariationSettings = `"wght" ${(620 + a * 52).toFixed(1)}, "ROND" ${(20 + a * 76).toFixed(1)}, "slnt" ${(a * 6 * item.slntSign).toFixed(2)}, "wdth" 99, "GRAD" ${(a * 128).toFixed(1)}, "opsz" 144`;
        item.el.style.transform = `translate3d(0,${(-a * 6.0 + item.introLiftY).toFixed(2)}px,0)`;
        item.el.style.color = `rgba(${Math.round(rr + (dr - rr) * dye)},${Math.round(rg + (dg - rg) * dye)},${Math.round(rb + (db - rb) * dye)},${(ra + (1 - ra) * dye).toFixed(3)})`;
        if (item.introOpacity < 0.999) item.el.style.opacity = item.introOpacity.toFixed(3);
        else if (item.el.style.opacity) item.el.style.opacity = '';
      }
      return stillActive;
    }
    function ensureLoop() {
      if (destroyed || hooks.isSuspended() || hooks.isReduced() || rafId) return;
      if (typeof root.requestAnimationFrame !== 'function') { step(Date.now(), false); return; }
      const tick = (ts) => { rafId = 0; if (destroyed || hooks.isSuspended() || hooks.isReduced()) return; if (step(ts, false)) rafId = root.requestAnimationFrame(tick); else prevMs = 0; };
      rafId = root.requestAnimationFrame(tick);
    }
    return {
      getCount: () => wingChars.length,
      setPointer(x, y) { wingPtrX = x; wingPtrY = y; if (x !== null) ensureLoop(); },
      setIntroAt(elapsedMs, easeFn) {
        if (destroyed) return;
        const ease = typeof easeFn === 'function' ? easeFn : (u) => 1 - Math.pow(1 - u, 3);
        for (const item of wingChars) { const eCh = ease(Math.max(0, Math.min(1, (elapsedMs - (280 + item.idx * 22)) / 220))); item.introOpacity = eCh; item.introLiftY = 24 * (1 - eCh); }
        step(root.performance?.now?.() ?? Date.now(), false);
      },
      clearIntro() { for (const item of wingChars) { item.introOpacity = 1; item.introLiftY = 0; item.el.style.opacity = ''; } step(root.performance?.now?.() ?? Date.now(), true); },
      triggerKey(amp = 1.0) { if (destroyed || hooks.isSuspended() || hooks.isReduced()) return; activeKeyRipples.push({ centerIdx: typingCursor, startMs: root.performance?.now?.() ?? Date.now(), amp, durSec: 0.62 }); typingCursor = (typingCursor + 1) % wingChars.length; while (activeKeyRipples.length > 6) activeKeyRipples.shift(); ensureLoop(); },
      triggerSweep(amp = 0.85, durSec = 0.95) { if (destroyed || hooks.isSuspended() || hooks.isReduced()) return; sweepStartMs = root.performance?.now?.() ?? Date.now(); sweepAmp = Math.max(sweepAmp, amp); sweepDurSec = durSec; ensureLoop(); },
      snapRest() { stop(); step(root.performance?.now?.() ?? Date.now(), true); },
      stop,
      destroy() { destroyed = true; stop(); activeKeyRipples.length = 0; wingChars.length = 0; },
    };
  }

  mods.homeHelpers = { PRESET_IDS, PRESET_SPECS, CLOCK_SHAPES, CLOCK_SHAPE_LABELS, SKIN_LIGHT_WHIP_RGB, normalizePresetId, normalizeClockShape, resolveStudio, buildClockPath, interpolateClockPath, computeAnalogDotAvoidDeg, createWingPianoController };
  mods.createHomeStatsPopoversController = createHomeStatsPopoversController;
})(typeof window !== 'undefined' ? window : globalThis);
