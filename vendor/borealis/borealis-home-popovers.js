(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const qs = (n, s) => n?.querySelector?.(s) || null;
  const qsa = (n, s) => n?.querySelectorAll?.(s) || [];
  const sa = (n, k, v) => n?.setAttribute?.(k, String(v));
  const ga = (n, k) => n?.getAttribute?.(k) || '';
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const PERIOD_LABELS = { '7d': '近 7 天', '30d': '近 30 天', '26w': '近 26 周' };
  const WEEKDAY_SHORT = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const WINDOW_5H_MS = 5 * 3600 * 1000;
  const Q_CLAUDE_RE = /claude|anthropic|gpt|openai/i;
  const Q_GEMINI_RE = /gemini|google|neon|carbon|hydrogen|argon|orchestrator|wtu/i;

  function isoDateOffset(daysAgo, baseMs) {
    const d = new Date((baseMs ?? Date.now()) - daysAgo * 86400000);
    return { iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, label: `${d.getMonth() + 1}月${d.getDate()}日`, dowMon0: (d.getDay() + 6) % 7 };
  }
  function formatTok(n) {
    const fn = mods.prismCompat?.formatCompactTokens;
    if (typeof fn === 'function') return fn(n) || '0';
    if (!Number.isFinite(n) || n <= 0) return '0';
    return n >= 1e6 ? `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(Math.round(n));
  }
  const poolStatusLabel = (pct) => (pct == null ? '等待同步' : pct >= 50 ? '充裕' : pct >= 20 ? '适中' : '偏紧');
  const readPoolModelsFallback = (k) => (k === 'gemini' ? ['Gemini 4', 'Orchestrator'] : ['Claude / GPT']);
  const parseResetMsRaw = (raw) => (typeof raw === 'number' && Number.isFinite(raw) ? (raw > 1e11 ? raw : raw * 1e3) : typeof raw === 'string' && raw.trim() ? (Number.isFinite(Date.parse(raw)) ? Date.parse(raw) : NaN) : NaN);
  function parseEtaMs(etaText) {
    const s = String(etaText || '').trim(); if (!s) return NaN;
    let total = 0, hit = false;
    for (const [re, mul] of [[/(\d+)\s*d/i, 86400000], [/(\d+)\s*h/i, 3600000], [/(\d+)\s*m/i, 60000]]) {
      const m = re.exec(s); if (m) { total += Number(m[1]) * mul; hit = true; }
    }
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
      if ((Q_CLAUDE_RE.test(text) ? 'partner' : Q_GEMINI_RE.test(text) ? 'gemini' : 'other') !== poolKey) continue;
      const b5 = g.windows?.['5h'] || g.fiveHour;
      return !b5 || b5.available === false || b5.disabled ? NaN : parseResetMsRaw(b5.resetAt ?? b5.resetTime);
    }
    return NaN;
  }
  function resolve5hCountdownRatio(poolKey, q, h5Val) {
    if (!q || h5Val == null) return { ratio: 0, hasTime: false };
    const direct = parseResetMsRaw(q.resetAt5h ?? q.resetMs5h ?? q.resetAt);
    const rawReset = Number.isFinite(direct) ? direct : findRawPoolReset5hMs(poolKey);
    const remMs = Number.isFinite(rawReset) ? Math.max(0, rawReset - Date.now()) : parseEtaMs(q.eta5h);
    return Number.isFinite(remMs) ? { ratio: clamp(remMs / WINDOW_5H_MS, 0, 1), hasTime: true } : { ratio: 0, hasTime: false };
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
      for (let row = 0; row < 7; row += 1) for (let col = 0; col < 26; col += 1) {
        const dAgo = (25 - col) * 7 + (today.dowMon0 - row);
        if (dAgo < 0) cells.push({ col, row, daysAgo: dAgo, iso: '', label: WEEKDAY_SHORT[row], future: true });
        else { const info = isoDateOffset(dAgo, nowMs); cells.push({ col, row, daysAgo: dAgo, iso: info.iso, label: `${info.label} · ${WEEKDAY_SHORT[row]}`, future: false }); }
      }
      return { cols: 26, rows: 7, cells };
    }
    for (let row = 0; row < 3; row += 1) for (let col = 0; col < 10; col += 1) {
      const dAgo = 29 - (col * 3 + row), info = isoDateOffset(dAgo, nowMs);
      cells.push({ col, row, daysAgo: dAgo, iso: info.iso, label: info.label, future: false });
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

    const qDock = qs(opts.hostEl, '.hv4-island-stack.is-quotas'), oDock = qs(opts.hostEl, '.hv4-island-stack.is-overview');
    const tipEl = qs(opts.hostEl, '.hv4-island-tooltip'), tipT = qs(tipEl, '.hv4-island-tooltip-title'), tipS = qs(tipEl, '.hv4-island-tooltip-sub');
    for (const n of [qDock, oDock, tipEl]) sa(n, 'data-ag-prism-theme-pack-owned', '1');

    function showTip(title, sub, x, y) {
      if (!tipEl || destroyed) return;
      if (tipT) tipT.textContent = title || ''; if (tipS) tipS.textContent = sub || '';
      sa(tipEl, 'data-visible', 'true');
      const vw = Number(root.innerWidth) || 1280, ew = Math.max(Number(tipEl.offsetWidth) || 168, 148), eh = Number(tipEl.offsetHeight) || 42;
      tipEl.style.left = `${clamp(x, ew * 0.5 + 12, vw - ew * 0.5 - 12).toFixed(1)}px`;
      tipEl.style.top = `${Math.max(eh + 14, y - 12).toFixed(1)}px`;
    }
    const hideTip = () => sa(tipEl, 'data-visible', 'false');

    function bindTip(dockEl) {
      if (!dockEl) return;
      const hit = (t) => t?.closest?.('.hv4-m3e-wavy-bar, .hv4-pixel-dot') || null;
      const onShow = (ev, click) => {
        const el = hit(ev?.target); if (!el) return;
        ev.stopImmediatePropagation?.(); ev.stopPropagation?.();
        const title = ga(el, 'data-real-tip-title'), sub = ga(el, 'data-real-tip-sub');
        if (!title && !sub) { hideTip(); return; }
        const r = el.getBoundingClientRect?.();
        const cx = ev && typeof ev.clientX === 'number' && ev.clientX > 0 ? ev.clientX : (r ? r.left + r.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5);
        showTip(title, sub, cx, r ? r.top : (ev?.clientY || 200));
        if (click && el.classList?.contains?.('hv4-m3e-wavy-bar')) { sa(el, 'data-tapped', 'true'); later(() => el.removeAttribute('data-tapped'), 240); }
      };
      const onOut = (ev) => { if (!hit(ev?.target)) return; ev.stopImmediatePropagation?.(); ev.stopPropagation?.(); hideTip(); };
      for (const e of ['pointerenter', 'pointerover', 'pointermove', 'focus', 'focusin']) addL(dockEl, e, (ev) => onShow(ev, false), true);
      addL(dockEl, 'click', (ev) => onShow(ev, true), true);
      for (const e of ['pointerleave', 'pointerout', 'blur', 'focusout']) addL(dockEl, e, onOut, true);
    }
    bindTip(qDock); bindTip(oDock);

    function syncGeom() {
      if (destroyed) return;
      raw.syncPosition?.();
      const sr = opts.hostEl?.getBoundingClientRect?.(); if (!sr || sr.width < 120) return;
      const cx = `${(sr.left + sr.width * 0.5).toFixed(1)}px`, w = `${Math.min(692, Math.max(280, Math.floor(sr.width - 28)))}px`;
      for (const d of [qDock, oDock]) if (d) { d.style.left = cx; d.style.width = w; }
    }
    const toPct = (v) => (v != null && Number.isFinite(Number(v)) ? `${clamp(Number(v), 0, 100)}%` : '0%');

    function hydrateQuotas() {
      if (!qDock || destroyed) return;
      const quotas = mods.prismCompat?.readLiveQuotas?.(null) || { gemini: null, partner: null };
      const lm = qs(qDock, '.hv4-island-live-meta span:last-child');
      if (lm) lm.textContent = (quotas.gemini || quotas.partner) ? '5h / 周双窗 · 实时同步' : '5h / 周双窗 · 等待配额快照';
      const cards = qsa(qDock, '.hv4-island-card.is-pool');
      const specs = [{ key: 'gemini', title: 'Gemini 共享池', data: quotas.gemini }, { key: 'partner', title: 'Claude / GPT 共享池', data: quotas.partner }];
      for (let i = 0; i < cards.length && i < specs.length; i += 1) {
        const card = cards[i], sp = specs[i], q = sp.data;
        const h5 = q && q.pct5h != null ? clamp(Number(q.pct5h), 0, 100) : null, wk = q && q.pctWeek != null ? clamp(Number(q.pctWeek), 0, 100) : null;
        const setT = (sel, txt) => { const n = qs(card, sel); if (n) n.textContent = txt; return n; };
        setT('.hv4-pool-name', sp.title);
        setT('.hv4-pool-status span:last-child', poolStatusLabel(h5 != null ? h5 : wk));
        setT('.hv4-pool-reset-short', h5 != null ? (q.eta5h ? `${q.eta5h} 后重置` : '5h 窗口活跃') : (wk != null ? '仅周窗可用' : '—'));
        setT('.hv4-pool-win-tag', h5 != null ? '5h 滑动窗剩余' : (wk != null ? '5h 窗暂不可用' : '5h 滑动窗剩余'));
        const rf = qs(card, '.hv4-ring-fill'), rh = qs(card, '.hv4-ring-hand');
        const r = Number(ga(rf, 'r')) || 10.5, cx = Number(ga(rf, 'cx')) || 14, cy = Number(ga(rf, 'cy')) || 14, circ = 2 * Math.PI * r, cd = resolve5hCountdownRatio(sp.key, q, h5);
        if (rf) { sa(rf, 'stroke-dasharray', circ.toFixed(2)); sa(rf, 'stroke-dashoffset', (circ * (1 - cd.ratio)).toFixed(2)); }
        if (rh) sa(rh, 'transform', `rotate(${(cd.hasTime ? (1 - cd.ratio) * 360 : 0).toFixed(1)} ${cx} ${cy})`);
        const pctTxt = h5 != null ? `${h5}%` : '—', pctEl = setT('.hv4-pool-hero-pct', pctTxt);
        if (pctEl?.dataset) pctEl.dataset.rollVal = pctTxt;
        qs(card, '.hv4-wavy-fill')?.style?.setProperty?.('--pct', toPct(h5));
        const bar = qs(card, '.hv4-m3e-wavy-bar');
        if (bar) {
          const tips = [];
          if (h5 != null) { tips.push(`5h 剩余 ${h5}%`); if (q?.eta5h) tips.push(`${q.eta5h} 后重置`); } else if (wk != null) tips.push('5h 滑动窗暂不可用');
          if (wk != null) tips.push(`周余量 ${wk}%${q?.etaWeek ? ` (${q.etaWeek} 后重置)` : ''}`);
          const ts = tips.length ? tips.join(' · ') : '等待 Antigravity 实时配额同步';
          sa(bar, 'aria-label', `${sp.title} ${ts}`); sa(bar, 'data-real-tip-title', sp.title); sa(bar, 'data-real-tip-sub', ts);
        }
        setT('.hv4-pool-week-label', q && q.etaWeek ? `周累计窗 · ${q.etaWeek} 后重置` : '周累计窗');
        setT('.hv4-pool-week-pct', wk != null ? `${wk}%` : '—');
        qs(card, '.hv4-week-fill')?.style?.setProperty?.('--pct', toPct(wk));
        const pills = qsa(card, '.hv4-pool-models .hv4-pool-model-pill'), names = readPoolModelsFallback(sp.key);
        for (let m = 0; m < pills.length; m += 1) { pills[m].hidden = m >= names.length; const l = qs(pills[m], 'span:last-child'); if (m < names.length && l) l.textContent = names[m]; }
      }
    }

    function hydrateOverview() {
      if (!oDock || destroyed) return;
      const period = raw.getOverviewPeriod?.() || '30d', pLbl = PERIOD_LABELS[period] || '近 30 天';
      const usage = mods.prismCompat?.readRealUsageBreakdown?.() || null, gSpec = buildHeatmapSpecs(period, Date.now());
      const rn = (v) => (Number.isFinite(Number(v)) ? Math.max(0, Number(v)) : 0);
      const rmt = (v) => (typeof v === 'number' ? rn(v) : rn(v?.total ?? v?.totalTokens ?? v?.tokens) || (rn(v?.input ?? v?.inputTokens) + rn(v?.output ?? v?.outputTokens) + rn(v?.cacheRead ?? v?.cacheReadTokens) + rn(v?.cacheWrite ?? v?.cacheWriteTokens)));
      let wTok = 0, wIn = 0, wCr = 0, sumSes = 0, maxTok = 0, actDays = 0, hasIds = false;
      const sesSet = new Set(), mMap = new Map(), cData = [];
      const hasDaily = Boolean(usage?.dailyMap && typeof usage.dailyMap.get === 'function' && usage.dailyMap.size > 0);
      for (const spec of gSpec.cells) {
        const rec = (!spec.future && hasDaily) ? (usage.dailyMap.get(spec.iso) || null) : null;
        const inp = rec ? rn(rec.input ?? rec.inputTokens) : 0, out = rec ? rn(rec.output ?? rec.outputTokens) : 0, cr = rec ? rn(rec.cacheRead ?? rec.cacheReadTokens) : 0, cw = rec ? rn(rec.cacheWrite ?? rec.cacheWriteTokens) : 0;
        const tok = rec ? (rn(rec.total ?? rec.tokens ?? rec.totalTokens) || (inp + out + cr + cw)) : 0;
        let ses = rec ? rn(rec.sessions) : 0;
        if (rec?.sessionIds) {
          hasIds = true; const ids = Array.isArray(rec.sessionIds) ? rec.sessionIds : (typeof rec.sessionIds[Symbol.iterator] === 'function' ? [...rec.sessionIds] : []);
          if (ids.length) ses = ids.length; for (const id of ids) sesSet.add(String(id));
        }
        if (rec?.models && typeof rec.models === 'object') {
          for (const [k, v] of (rec.models instanceof Map ? [...rec.models.entries()] : Object.entries(rec.models))) { const nm = String(k || '').trim(), mt = rmt(v); if (nm && mt > 0) mMap.set(nm, (mMap.get(nm) || 0) + mt); }
        }
        if (tok > maxTok) maxTok = tok; if (tok > 0 || ses > 0) actDays += 1;
        sumSes += ses; wTok += tok; wIn += inp; wCr += cr; cData.push({ spec, sessions: ses, tokens: tok });
      }
      const cumS = rn(usage?.sessions), cumT = rn(usage?.totalTokens ?? usage?.tokens ?? usage?.total), hasCum = cumS > 0 || cumT > 0;
      const wSes = hasIds ? sesSet.size : (cumS > 0 ? Math.min(sumSes, cumS) : sumSes), hasPer = wSes > 0 || wTok > 0;
      const cDen = wIn + wCr, pCache = cDen > 0 ? Math.round((wCr / cDen) * 100) : null;

      let kpi, hSub, mTag, mItems = [], empLbl = `${pLbl}暂无模型用量`, empPct = '0%';
      if (!usage) {
        kpi = [['—', '等待同步'], ['—', '等待同步'], ['—', '等待同步']]; hSub = '等待本地用量同步'; mTag = '等待同步'; empLbl = '等待本地用量同步'; empPct = '—';
      } else if (hasPer) {
        kpi = [[String(wSes), pLbl], [formatTok(wTok), pLbl], [pCache != null ? `${pCache}%` : '—', pCache != null ? '实测命中' : '暂无']];
        hSub = `活跃 ${actDays} 天 · 共 ${formatTok(wTok)} tokens`;
        if (mMap.size > 0) { mTag = pLbl; mItems = [...mMap.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, tokens]) => ({ name, tokens })); }
        else { mTag = `${pLbl} · 无明细`; empLbl = '当前周期无分模型明细'; empPct = '—'; }
      } else if (hasDaily) {
        kpi = [['0', `${pLbl} · 零活动`], ['0', `${pLbl} · 零活动`], ['—', '零活动']];
        hSub = hasCum ? `${pLbl}无活跃记录 · 累计 ${cumS} 次会话` : `${pLbl}无活跃记录`; mTag = `${pLbl} · 零活动`;
      } else if (hasCum) {
        kpi = [[cumS > 0 ? String(cumS) : '—', '全部累计'], [cumT > 0 ? formatTok(cumT) : '—', '全部累计'], [usage.cachePct != null ? `${usage.cachePct}%` : '—', usage.cachePct != null ? '累计命中' : '暂无']];
        hSub = '暂无按日明细 · 仅汇总累计';
        mItems = Array.isArray(usage.models) ? usage.models.map((m) => ({ name: String(m?.name || m?.id || '').trim(), tokens: rmt(m) })).filter((m) => m.name && m.tokens > 0).slice(0, 4) : [];
        mTag = mItems.length ? '全部累计' : '全部累计 · 无明细'; empLbl = '暂无分模型明细'; empPct = '—';
      } else { kpi = [['0', pLbl], ['0', pLbl], ['—', '暂无']]; hSub = `${pLbl}无活跃记录`; mTag = `${pLbl} · 零活动`; }

      const kV = qsa(oDock, '.hv4-kpi-val'), kD = qsa(oDock, '.hv4-kpi-delta');
      for (let i = 0; i < kV.length && i < kpi.length; i += 1) { kV[i].textContent = kpi[i][0]; if (kV[i].dataset) kV[i].dataset.rollVal = kpi[i][0]; if (kD[i]) kD[i].textContent = kpi[i][1]; }
      const ht = qs(oDock, '.is-heatmap .hv4-subcard-title'), hs = qs(oDock, '.is-heatmap .hv4-subcard-sub');
      if (ht) ht.textContent = `${pLbl}活跃脉搏`; if (hs) hs.textContent = hSub;

      const grid = qs(oDock, '.hv4-pixel-heat-grid');
      if (grid && typeof doc?.createElement === 'function') {
        sa(grid, 'data-period', period); grid.style?.setProperty?.('--heat-cols', String(gSpec.cols)); grid.style?.setProperty?.('--heat-rows', String(gSpec.rows));
        const frag = typeof doc.createDocumentFragment === 'function' ? doc.createDocumentFragment() : null, out = [];
        for (const cd of cData) {
          const sp = cd.spec, dot = doc.createElement('button');
          dot.type = 'button'; dot.className = 'hv4-pixel-dot'; sa(dot, 'data-ag-prism-theme-pack-owned', '1'); sa(dot, 'data-col', sp.col); sa(dot, 'data-row', sp.row);
          if (sp.iso) sa(dot, 'data-date', sp.iso);
          let lv = 0, ts = '0 次本地会话';
          if (sp.future) { sa(dot, 'data-future', 'true'); ts = '未来日期'; }
          else if (!usage) ts = '等待本地用量同步'; else if (!hasDaily) ts = '暂无按日明细';
          else if (cd.tokens > 0 && maxTok > 0) { const rt = cd.tokens / maxTok; lv = rt > 0.75 ? 4 : rt > 0.45 ? 3 : rt > 0.2 ? 2 : 1; ts = `${cd.sessions} 次会话 · ${formatTok(cd.tokens)} tokens`; }
          else if (cd.sessions > 0) { lv = 1; ts = `${cd.sessions} 次会话`; }
          sa(dot, 'data-lv', lv); sa(dot, 'aria-label', `${sp.label}：${ts}`); sa(dot, 'data-real-tip-title', sp.label); sa(dot, 'data-real-tip-sub', ts);
          if (frag) frag.appendChild(dot); else out.push(dot);
        }
        if (frag && typeof grid.replaceChildren === 'function') grid.replaceChildren(frag); else grid.replaceChildren?.(...out);
      }

      const mtEl = qs(oDock, '.hv4-subcard-pill'); if (mtEl) mtEl.textContent = mTag;
      const rows = qsa(oDock, '.hv4-model-bar-row'), mSum = mItems.reduce((a, m) => a + (m.tokens || 0), 0);
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i], nEl = qs(row, '.hv4-model-bar-name'), pEl = qs(row, '.hv4-model-bar-pct'), fEl = qs(row, '.hv4-model-bar-fill'), it = mItems[i] || null;
        if (it && mSum > 0) {
          row.hidden = false; const pct = Math.max(1, Math.round((it.tokens / mSum) * 100));
          if (nEl) nEl.textContent = it.name; if (pEl) { pEl.textContent = `${pct}%`; if (pEl.dataset) pEl.dataset.rollVal = `${pct}%`; } fEl?.style?.setProperty?.('--pct', `${pct}%`);
        } else if (i === 0 && mItems.length === 0) {
          row.hidden = false; if (nEl) nEl.textContent = empLbl; if (pEl) { pEl.textContent = empPct; if (pEl.dataset) pEl.dataset.rollVal = empPct; } fEl?.style?.setProperty?.('--pct', '0%');
        } else {
          row.hidden = true; if (nEl) nEl.textContent = ''; if (pEl) { pEl.textContent = ''; if (pEl.dataset) pEl.dataset.rollVal = ''; } fEl?.style?.setProperty?.('--pct', '0%');
        }
      }
    }

    const hydrateAll = () => { hydrateQuotas(); hydrateOverview(); };
    if (oDock) addL(oDock, 'click', (ev) => { if (!ev?.target?.closest?.('.hv4-period-btn')) return; hydrateOverview(); root.requestAnimationFrame?.(() => hydrateOverview()); }, false);
    function open(kind) {
      if (destroyed) return;
      activeKind = kind === activeKind ? null : kind;
      hideTip(); raw.open(activeKind); hydrateAll(); syncGeom();
      if (activeKind === 'overview') mods.prismCompat?.requestUsageSummary?.(() => hydrateOverview());
      opts.onStateChange?.(activeKind);
    }
    function close() { if (destroyed || activeKind === null) return; activeKind = null; hideTip(); raw.open(null); opts.onStateChange?.(null); }

    hydrateAll(); syncGeom();
    return {
      open, close, getActive: () => activeKind, getTopCenterAnchor: () => raw.getTopCenterAnchor?.() || null,
      refresh() { if (!destroyed) { hydrateAll(); syncGeom(); } }, syncPosition: syncGeom,
      contains: (t) => Boolean(t && (qDock?.contains?.(t) || oDock?.contains?.(t))),
      destroy() {
        if (destroyed) return; destroyed = true; activeKind = null; hideTip();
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
    let wingPtrX = null, wingPtrY = null, typingCursor = 0, sweepStartMs = -99999, sweepAmp = 0, sweepDurSec = 0.95, rafId = 0, prevMs = 0, destroyed = false, coordsDirty = true;
    for (let i = 0; i < WING_CHAR_DEFS.length; i += 1) {
      const def = WING_CHAR_DEFS[i];
      if (def.gapBefore) { const g = doc.createElement('span'); g.className = 'ag-br-word-gap'; g.setAttribute('data-ag-prism-theme-pack-owned', '1'); g.setAttribute('aria-hidden', 'true'); titleEl.appendChild(g); }
      const ch = doc.createElement('span'); ch.className = i === WING_CHAR_DEFS.length - 1 ? 'ag-br-wing-char is-tail' : 'ag-br-wing-char';
      ch.setAttribute('data-ag-prism-theme-pack-owned', '1'); ch.textContent = def.ch; titleEl.appendChild(ch);
      wingChars.push({ el: ch, idx: i, act: 0, slntSign: -1, introOpacity: 1, introLiftY: 0, cx: 0, cy: 0, hasRect: false, settled: false });
    }
    const stop = () => { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } prevMs = 0; };
    function measureCoords() {
      coordsDirty = false;
      for (const item of wingChars) {
        if (typeof item.el.getBoundingClientRect !== 'function') { item.hasRect = false; continue; }
        const r = item.el.getBoundingClientRect();
        if (r && r.width > 0 && r.height > 0) { item.cx = r.left + r.width * 0.5; item.cy = r.top + r.height * 0.5 + item.act * 6.0 - item.introLiftY; item.hasRect = true; }
        else item.hasRect = false;
      }
    }
    function step(nowMs, snap) {
      if (destroyed || !wingChars.length) return false;
      const dt = prevMs ? Math.max(0.001, Math.min(0.05, (nowMs - prevMs) / 1000)) : 0.016; prevMs = nowMs;
      const spec = hooks.getSpec(), reduced = hooks.isReduced(), [rr, rg, rb, ra] = spec.wingRestRgba, [dr, dg, db] = spec.wingDyeRgb;
      const sigma = (Number(root.innerWidth) || 1280) <= 820 ? 58 : 86, twoSigma2 = 2 * sigma * sigma;
      for (let i = activeKeyRipples.length - 1; i >= 0; i -= 1) if ((nowMs - activeKeyRipples[i].startMs) / 1000 > activeKeyRipples[i].durSec) activeKeyRipples.splice(i, 1);
      const swEl = (nowMs - sweepStartMs) / 1000, swOn = !reduced && swEl >= 0 && swEl < sweepDurSec, swFront = (swEl / sweepDurSec) * 9.6 - 0.8;
      if (!snap && !reduced && wingPtrX !== null && wingPtrY !== null && coordsDirty) measureCoords();
      let stillActive = activeKeyRipples.length > 0 || swOn || (wingPtrX !== null && !reduced);
      for (const item of wingChars) {
        let target = 0, slntSign = -1;
        if (!snap && !reduced && wingPtrX !== null && wingPtrY !== null && item.hasRect) {
          const dx = wingPtrX - item.cx, dy = (wingPtrY - item.cy) * 1.15, g = Math.exp(-(dx * dx + dy * dy) / twoSigma2);
          if (g > target) { target = g; slntSign = dx >= 0 ? -1 : -0.82; }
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
        const atRest = item.act <= 0.004 && target === 0 && item.introOpacity >= 0.999 && Math.abs(item.introLiftY) < 0.01;
        if (!atRest) stillActive = true;
        if (atRest && item.settled && !snap) continue;
        item.settled = atRest;
        const a = atRest ? 0 : Math.max(0, Math.min(1, item.act)), dye = Math.pow(a, 0.85);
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
      invalidateLayout() { coordsDirty = true; },
      setPointer(x, y) { wingPtrX = x; wingPtrY = y; if (x !== null) ensureLoop(); },
      setIntroAt(elapsedMs, easeFn) {
        if (destroyed) return;
        const ease = typeof easeFn === 'function' ? easeFn : (u) => 1 - Math.pow(1 - u, 3);
        for (const item of wingChars) { const eCh = ease(Math.max(0, Math.min(1, (elapsedMs - (280 + item.idx * 22)) / 220))); item.introOpacity = eCh; item.introLiftY = 24 * (1 - eCh); item.settled = false; }
        step(root.performance?.now?.() ?? Date.now(), false);
      },
      clearIntro() { coordsDirty = true; for (const item of wingChars) { item.introOpacity = 1; item.introLiftY = 0; item.settled = false; item.el.style.opacity = ''; } step(root.performance?.now?.() ?? Date.now(), true); },
      triggerKey(amp = 1.0) { if (destroyed || hooks.isSuspended() || hooks.isReduced()) return; activeKeyRipples.push({ centerIdx: typingCursor, startMs: root.performance?.now?.() ?? Date.now(), amp, durSec: 0.62 }); typingCursor = (typingCursor + 1) % wingChars.length; while (activeKeyRipples.length > 6) activeKeyRipples.shift(); ensureLoop(); },
      triggerSweep(amp = 0.85, durSec = 0.95) { if (destroyed || hooks.isSuspended() || hooks.isReduced()) return; sweepStartMs = root.performance?.now?.() ?? Date.now(); sweepAmp = Math.max(sweepAmp, amp); sweepDurSec = durSec; ensureLoop(); },
      snapRest() { stop(); coordsDirty = true; for (const item of wingChars) item.settled = false; step(root.performance?.now?.() ?? Date.now(), true); },
      stop,
      destroy() { destroyed = true; stop(); activeKeyRipples.length = 0; wingChars.length = 0; },
    };
  }

  /* T-02: Persistent document.body Fullscreen M3E 3-Layer Giant Petals Surge (0fps idle, survives .agy-home unmount) */
  function createHomeSurgeController(getDoc) {
    const docRef = () => (typeof getDoc === 'function' ? getDoc() : root.document);
    const LY = [[0, 8, 0.095, 0.2], [0.14, 6, 0.088, 1.1], [0.28, 10, 0.072, 2.0]];
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    const c01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
    let cv = null, ctx = null, raf = 0, anim = null, lastPreset = 'terracotta', lastOrigin = null, triggers = 0;

    function blocked(d) {
      if (!d?.body || d.hidden) return true;
      const h = d.documentElement;
      return h?.getAttribute?.('data-ag-borealis-motion') === 'off' || h?.getAttribute?.('data-ag-cs-motion') === 'off'
        || h?.getAttribute?.('data-has-browser-hole') === 'true' || Boolean(d.querySelector?.('[data-has-browser-hole="true"]'));
    }
    function prep(d) {
      if (!d?.body) return null;
      if (!cv || cv.ownerDocument !== d) {
        cv?.remove?.(); cv = d.createElement('canvas'); cv.id = 'ag-br-home-surge-canvas'; cv.className = 'ag-br-home-surge-global';
        cv.setAttribute('data-ag-prism-theme-pack-owned', '1'); cv.setAttribute('aria-hidden', 'true');
        cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147482920;display:none;';
        ctx = cv.getContext?.('2d', { alpha: true }) || null;
      }
      if (!cv.isConnected) d.body.appendChild(cv);
      const vw = Math.max(320, Number(root.innerWidth) || 1280), vh = Math.max(240, Number(root.innerHeight) || 800), dpr = Math.min(Number(root.devicePixelRatio) || 1, 2);
      const pw = Math.round(vw * dpr), ph = Math.round(vh * dpr);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      return { vw, vh, dpr };
    }
    function paintPetals(c, u, cols, cx, cy, vw, vh, rev) {
      const maxR = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) + 160;
      for (let li = 0; li < 3; li += 1) {
        const [dl, pet, amp, rot] = LY[li], raw = c01((u - dl) / (1 - dl)), lu = rev ? 1 - raw : raw;
        if (lu <= 0.005) continue;
        const rad = (rev ? 0.14 + 0.86 * ease(lu) : ease(lu)) * maxR, aS = (1 - lu * 0.62) * amp, pts = [];
        for (let i = 0; i < 48; i += 1) {
          const a = (i / 48) * Math.PI * 2, pw = Math.pow(Math.abs(Math.cos(a * pet * 0.5 + rot + (rev ? -raw * 1.2 : lu * 1.4))), 0.65);
          const r = rad * (1 - aS * 0.55 + aS * 1.25 * pw);
          pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        c.fillStyle = cols[li] || cols[0]; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 0; i < 48; i += 1) {
          const p0 = pts[(i + 47) % 48], p1 = pts[i], p2 = pts[(i + 1) % 48], p3 = pts[(i + 2) % 48];
          c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
        }
        c.closePath(); c.fill();
      }
    }
    function clear() {
      if (raf) { root.cancelAnimationFrame?.(raf); raf = 0; }
      anim = null;
      if (ctx && cv) { try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); } catch {} }
      if (cv?.style) cv.style.display = 'none';
    }
    function draw(nowMs, forceU) {
      if (!anim) return false;
      const d = docRef();
      if (blocked(d)) { const cb = anim.cb; clear(); cb?.(); return false; }
      const dim = prep(d); if (!dim) { clear(); return false; }
      const u = typeof forceU === 'number' ? forceU : c01((nowMs - anim.t0) / anim.dur);
      if (ctx) {
        ctx.save(); ctx.setTransform(dim.dpr, 0, 0, dim.dpr, 0, 0); ctx.clearRect(0, 0, dim.vw, dim.vh);
        if (anim.rev) { ctx.globalAlpha = (1 - ease(u)) * 0.92; paintPetals(ctx, u, anim.cols, anim.ox, anim.oy, dim.vw, dim.vh, true); }
        else if (u < 0.54) { ctx.globalAlpha = 1; paintPetals(ctx, c01(u / 0.54), anim.cols, anim.ox, anim.oy, dim.vw, dim.vh, false); }
        else { ctx.globalAlpha = 1 - ease(c01((u - 0.54) / 0.46)); paintPetals(ctx, 1, anim.cols, anim.ox, anim.oy, dim.vw, dim.vh, false); }
        ctx.restore();
      }
      if (u >= 1) { const cb = anim.cb; clear(); cb?.(); return false; }
      return true;
    }
    function kick(rev, ox, oy, preset, opts) {
      const o = preset && typeof preset === 'object' ? preset : (opts || {}), pIn = typeof preset === 'string' ? preset : o.preset;
      const d = docRef(), pid = normalizePresetId(pIn || d?.documentElement?.getAttribute?.('data-ag-borealis-preset') || lastPreset);
      lastPreset = pid;
      if (blocked(d)) { o.onComplete?.(); return false; }
      const dim = prep(d); if (!dim) { o.onComplete?.(); return false; }
      const s = resolveStudio(pid), cx = Number.isFinite(ox) ? ox : (Number.isFinite(o.x) ? o.x : dim.vw * 0.6), cy = Number.isFinite(oy) ? oy : (Number.isFinite(o.y) ? o.y : dim.vh * 0.34);
      lastOrigin = { x: Math.round(cx), y: Math.round(cy) }; triggers += 1;
      if (raf) { root.cancelAnimationFrame?.(raf); raf = 0; }
      cv.style.display = 'block';
      anim = { rev, ox: cx, oy: cy, t0: root.performance?.now?.() ?? Date.now(), dur: Math.max(200, Number(o.durationMs) || (rev ? 420 : 540)), cols: rev ? [s.fluid.leftArch, s.fluid.podiumColor, s.fluid.baseBg] : s.fluid.surgeM3E, cb: typeof o.onComplete === 'function' ? o.onComplete : null };
      draw(anim.t0, rev ? 0.02 : 0.06);
      if (typeof root.requestAnimationFrame === 'function') { const tick = (ts) => { raf = 0; if (draw(ts)) raf = root.requestAnimationFrame(tick); }; raf = root.requestAnimationFrame(tick); }
      else { clear(); o.onComplete?.(); }
      return true;
    }
    return {
      triggerSendBreakthrough: (x, y, preset, opts) => kick(false, x, y, preset, opts),
      playReturnBloom: (preset, opts) => kick(true, opts?.x, opts?.y, preset, opts),
      clear, isActive: () => Boolean(anim),
      getDebugState: () => ({ active: Boolean(anim), mode: anim ? (anim.rev ? 'return' : 'send') : null, lastPreset, lastOrigin, triggerCount: triggers, canvasMounted: Boolean(cv && cv.isConnected) }),
      destroy() { clear(); cv?.remove?.(); cv = null; ctx = null; },
    };
  }

  mods.homeHelpers = { PRESET_IDS, PRESET_SPECS, CLOCK_SHAPES, CLOCK_SHAPE_LABELS, SKIN_LIGHT_WHIP_RGB, normalizePresetId, normalizeClockShape, resolveStudio, buildClockPath, interpolateClockPath, computeAnalogDotAvoidDeg, createWingPianoController, createHomeSurgeController };
  mods.homeSurge = mods.homeSurge || createHomeSurgeController();
  mods.createHomeStatsPopoversController = createHomeStatsPopoversController;
})(typeof window !== 'undefined' ? window : globalThis);
