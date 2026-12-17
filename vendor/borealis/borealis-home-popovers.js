(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const OWNED = 'data-ag-prism-theme-pack-owned', HOLE_SEL = '[data-has-browser-hole="true"],[data-has-drawer-browser-hole="true"]', MAIN_HOLE_SEL = '[data-has-browser-hole="true"]', fin = Number.isFinite;
  const T = (s) => `[data-testid="${s}"]`, qs = (n, s) => n?.querySelector?.(s) || null, qsa = (n, s) => n?.querySelectorAll?.(s) || [];
  const sa = (n, k, v) => n?.setAttribute?.(k, String(v)), ga = (n, k) => n?.getAttribute?.(k) || '', ra = (n, k) => n?.removeAttribute?.(k);
  const sp = (n, k, v) => n?.style?.setProperty?.(k, String(v)), rect = (n) => n?.getBoundingClientRect?.() || null;
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v), pnow = () => root.performance?.now?.() ?? Date.now();
  const addAll = (p, ks) => { for (const k of ks) p.appendChild(k); return p; };
  const mkNode = (doc, t, c, a, txt) => { const n = doc.createElement(t); if (c) n.className = c; sa(n, OWNED, '1'); if (a) for (const [k, v] of Object.entries(a)) sa(n, k, v); if (txt != null) n.textContent = txt; return n; };
  const hasH = (n) => ga(n, 'data-has-browser-hole') === 'true' || ga(n, 'data-has-drawer-browser-hole') === 'true';
  const hasHole = (d) => Boolean(d && (hasH(d.documentElement) || hasH(d.body) || qs(d, HOLE_SEL)));
  const hasMainHole = (d) => Boolean(d && (ga(d.documentElement, 'data-has-browser-hole') === 'true' || ga(d.body, 'data-has-browser-hole') === 'true' || qs(d, MAIN_HOLE_SEL)));
  const isMOff = (d) => { const h = d?.documentElement; return Boolean(h && (ga(h, 'data-ag-borealis-motion') === 'off' || ga(h, 'data-ag-cs-motion') === 'off' || ga(h, 'data-ag-cs-perf-mode') === 'performance')); };
  const bindTpSurge = (getP) => {
    const tp = root.__agPrismThemePack;
    if (tp && !tp.getHomeSurgeState) {
      tp.getHomeSurgeState = () => mods.homeSurge?.getDebugState?.() || null;
      tp.triggerHomeSurge = (m, x, y, p, o) => { const pr = p || getP?.(); return m === 'return' ? mods.homeSurge?.playReturnBloom?.(pr, { x, y, ...(o || {}) }) : mods.homeSurge?.triggerSendBreakthrough?.(x, y, pr, o); };
    }
  };
  const u = { OWNED, fin, T, qs, qsa, sa, ga, ra, sp, rect, clamp, pnow, addAll, mkNode, hasH, hasHole, hasMainHole, isMOff, bindTpSurge };

  const PERIOD_LABELS = { '7d': '近 7 天', '30d': '近 30 天', '26w': '近 26 周' }, WEEKDAY_SHORT = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const WINDOW_5H_MS = 18e6, Q_CLAUDE_RE = /claude|anthropic|gpt|openai/i, Q_GEMINI_RE = /gemini|google|neon|carbon|hydrogen|argon|orchestrator|wtu/i;
  const isoDateOffset = (daysAgo, baseMs) => { const d = new Date((baseMs ?? Date.now()) - daysAgo * 864e5); return { iso: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, label: `${d.getMonth() + 1}月${d.getDate()}日`, dowMon0: (d.getDay() + 6) % 7 }; };
  const formatTok = (n) => { const fn = mods.prismCompat?.formatCompactTokens; if (typeof fn === 'function') return fn(n) || '0'; return !fin(n) || n <= 0 ? '0' : n >= 1e6 ? `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(Math.round(n)); };
  const poolStatusLabel = (p) => (p == null ? '等待同步' : p >= 50 ? '充裕' : p >= 20 ? '适中' : '偏紧');
  const parseResetMsRaw = (raw) => (typeof raw === 'number' && fin(raw) ? (raw > 1e11 ? raw : raw * 1e3) : typeof raw === 'string' && raw.trim() ? (fin(Date.parse(raw)) ? Date.parse(raw) : NaN) : NaN);
  function parseEtaMs(etaText) {
    const s = String(etaText || '').trim(); if (!s) return NaN;
    let total = 0, hit = false;
    for (const [re, mul] of [[/(\d+)\s*d/i, 864e5], [/(\d+)\s*h/i, 36e5], [/(\d+)\s*m/i, 6e4]]) { const m = re.exec(s); if (m) { total += Number(m[1]) * mul; hit = true; } }
    return hit ? total : NaN;
  }
  function findRawPoolReset5hMs(poolKey) {
    let snap = null; try { snap = root.__agPrismTelemetry?.getLatestSnapshot?.() || null; } catch {}
    if ((!snap || !Array.isArray(snap.groups)) && root.__agPrismMetricsLast?.values) {
      let bestAt = -1;
      try { for (const e of root.__agPrismMetricsLast.values()) { const s = e && typeof e === 'object' ? (e.snap || e) : null; if (!s || !Array.isArray(s.groups) || !s.groups.length) continue; const at = Number(e.at || s.at || 0); if (at >= bestAt) { bestAt = at; snap = s; } } } catch {}
    }
    if (!snap || !Array.isArray(snap.groups)) return NaN;
    for (const g of snap.groups) {
      if (!g || typeof g !== 'object') continue;
      const txt = [g.id, g.groupId, g.name, g.label, g.displayName, g.description, g.windows?.['5h']?.id, g.fiveHour?.id].filter(Boolean).join(' ');
      if ((Q_CLAUDE_RE.test(txt) ? 'partner' : Q_GEMINI_RE.test(txt) ? 'gemini' : 'other') !== poolKey) continue;
      const b5 = g.windows?.['5h'] || g.fiveHour;
      return !b5 || b5.available === false || b5.disabled ? NaN : parseResetMsRaw(b5.resetAt ?? b5.resetTime);
    }
    return NaN;
  }
  function resolve5hCountdownRatio(poolKey, q, h5Val) {
    if (!q || h5Val == null) return { r: 0, ok: false };
    const direct = parseResetMsRaw(q.resetAt5h ?? q.resetMs5h ?? q.resetAt), rawReset = fin(direct) ? direct : findRawPoolReset5hMs(poolKey);
    const remMs = fin(rawReset) ? Math.max(0, rawReset - Date.now()) : parseEtaMs(q.eta5h);
    return fin(remMs) ? { r: clamp(remMs / WINDOW_5H_MS, 0, 1), ok: true } : { r: 0, ok: false };
  }
  function buildHeatmapSpecs(period, nowMs) {
    const today = isoDateOffset(0, nowMs), cells = [];
    const push = (col, row, d, wd) => {
      if (d < 0) return cells.push({ col, row, iso: '', lbl: WEEKDAY_SHORT[row], fut: true });
      const i = isoDateOffset(d, nowMs);
      cells.push({ col, row, iso: i.iso, lbl: wd ? `${i.label} · ${WEEKDAY_SHORT[wd === 1 ? i.dowMon0 : row]}` : i.label, fut: false });
    };
    if (period === '7d') { for (let c = 0; c < 7; c += 1) push(c, 0, 6 - c, 1); return { cols: 7, rows: 1, cells }; }
    if (period === '26w') { for (let r = 0; r < 7; r += 1) for (let c = 0; c < 26; c += 1) push(c, r, (25 - c) * 7 + (today.dowMon0 - r), 2); return { cols: 26, rows: 7, cells }; }
    for (let r = 0; r < 3; r += 1) for (let c = 0; c < 10; c += 1) push(c, r, 29 - (c * 3 + r), 0);
    return { cols: 10, rows: 3, cells };
  }

  function createHomeStatsPopoversController(doc, opts = {}) {
    const eng = root.__agPrismBorealisFluidEngine;
    if (!eng || typeof eng.createHomeV4StatsPopovers !== 'function' || !opts.hostEl) return null;

    let destroyed = false, activeKind = null;
    const listeners = [], timers = new Set(), vw = () => Number(root.innerWidth) || 1280;
    const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); listeners.push([t, ev, fn, cap]); } };
    const later = (fn, ms) => { if (typeof root.setTimeout !== 'function') return; const id = root.setTimeout(() => { timers.delete(id); if (!destroyed) fn(); }, ms); timers.add(id); };

    /* Pass isCaptureMode: () => true so internal hardcoded count-up timers NEVER overwrite real data */
    const raw = eng.createHomeV4StatsPopovers({
      hostEl: opts.hostEl,
      getStageCenterX: typeof opts.getStageCenterX === 'function' ? opts.getStageCenterX : () => vw() * 0.5,
      isReducedMotion: typeof opts.isReducedMotion === 'function' ? opts.isReducedMotion : () => false,
      isCaptureMode: () => true,
      onRequestClose() { close(); opts.onStateChange?.(null); },
    });

    const qDock = qs(opts.hostEl, '.hv4-island-stack.is-quotas'), oDock = qs(opts.hostEl, '.hv4-island-stack.is-overview');
    const tipEl = qs(opts.hostEl, '.hv4-island-tooltip'), tipT = qs(tipEl, '.hv4-island-tooltip-title'), tipS = qs(tipEl, '.hv4-island-tooltip-sub');
    for (const n of [qDock, oDock, tipEl]) sa(n, OWNED, '1');

    function showTip(title, sub, x, y) {
      if (!tipEl || destroyed) return;
      if (tipT) tipT.textContent = title || ''; if (tipS) tipS.textContent = sub || '';
      sa(tipEl, 'data-visible', 'true');
      const ew = Math.max(Number(tipEl.offsetWidth) || 168, 148), eh = Number(tipEl.offsetHeight) || 42;
      tipEl.style.left = `${clamp(x, ew * 0.5 + 12, vw() - ew * 0.5 - 12).toFixed(1)}px`;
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
        if (!title && !sub) return hideTip();
        const r = rect(el), cx = ev && typeof ev.clientX === 'number' && ev.clientX > 0 ? ev.clientX : (r ? r.left + r.width * 0.5 : vw() * 0.5);
        showTip(title, sub, cx, r ? r.top : (ev?.clientY || 200));
        if (click && el.classList?.contains?.('hv4-m3e-wavy-bar')) { sa(el, 'data-tapped', 'true'); later(() => ra(el, 'data-tapped'), 240); }
      };
      const onOut = (ev) => { if (!hit(ev?.target)) return; ev.stopImmediatePropagation?.(); ev.stopPropagation?.(); hideTip(); };
      for (const e of 'pointerenter pointerover pointermove focus focusin'.split(' ')) addL(dockEl, e, (ev) => onShow(ev, false), true);
      addL(dockEl, 'click', (ev) => onShow(ev, true), true);
      for (const e of 'pointerleave pointerout blur focusout'.split(' ')) addL(dockEl, e, onOut, true);
    }
    bindTip(qDock); bindTip(oDock);

    function syncGeom() {
      if (destroyed) return;
      raw.syncPosition?.();
      const sr = rect(opts.hostEl); if (!sr || sr.width < 120) return;
      const cx = `${(sr.left + sr.width * 0.5).toFixed(1)}px`, w = `${Math.min(692, Math.max(280, Math.floor(sr.width - 28)))}px`;
      for (const d of [qDock, oDock]) if (d) { d.style.left = cx; d.style.width = w; }
    }
    const toPct = (v) => (v != null && fin(Number(v)) ? `${clamp(Number(v), 0, 100)}%` : '0%');

    function hydrateQuotas() {
      if (!qDock || destroyed) return;
      const quotas = mods.prismCompat?.readLiveQuotas?.(null) || { gemini: null, partner: null };
      const lm = qs(qDock, '.hv4-island-live-meta span:last-child');
      if (lm) lm.textContent = (quotas.gemini || quotas.partner) ? '5h / 周双窗 · 实时同步' : '5h / 周双窗 · 等待配额快照';
      const cards = qsa(qDock, '.hv4-island-card.is-pool');
      const specs = [['gemini', 'Gemini 共享池', quotas.gemini, ['Gemini 4', 'Orchestrator']], ['partner', 'Claude / GPT 共享池', quotas.partner, ['Claude / GPT']]];
      for (let i = 0; i < cards.length && i < specs.length; i += 1) {
        const card = cards[i], [key, title, q, names] = specs[i];
        const h5 = q && q.pct5h != null ? clamp(Number(q.pct5h), 0, 100) : null, wk = q && q.pctWeek != null ? clamp(Number(q.pctWeek), 0, 100) : null;
        const setT = (sel, txt) => { const n = qs(card, sel); if (n) n.textContent = txt; return n; };
        setT('.hv4-pool-name', title);
        setT('.hv4-pool-status span:last-child', poolStatusLabel(h5 != null ? h5 : wk));
        setT('.hv4-pool-reset-short', h5 != null ? (q.eta5h ? `${q.eta5h} 后重置` : '5h 窗口活跃') : (wk != null ? '仅周窗可用' : '—'));
        setT('.hv4-pool-win-tag', h5 != null ? '5h 滑动窗剩余' : (wk != null ? '5h 窗暂不可用' : '5h 滑动窗剩余'));
        const rf = qs(card, '.hv4-ring-fill'), rh = qs(card, '.hv4-ring-hand');
        const r = Number(ga(rf, 'r')) || 10.5, cx = Number(ga(rf, 'cx')) || 14, cy = Number(ga(rf, 'cy')) || 14, circ = 2 * Math.PI * r, cd = resolve5hCountdownRatio(key, q, h5);
        if (rf) { sa(rf, 'stroke-dasharray', circ.toFixed(2)); sa(rf, 'stroke-dashoffset', (circ * (1 - cd.r)).toFixed(2)); }
        if (rh) sa(rh, 'transform', `rotate(${(cd.ok ? (1 - cd.r) * 360 : 0).toFixed(1)} ${cx} ${cy})`);
        const pctTxt = h5 != null ? `${h5}%` : '—', pctEl = setT('.hv4-pool-hero-pct', pctTxt);
        if (pctEl?.dataset) pctEl.dataset.rollVal = pctTxt;
        sp(qs(card, '.hv4-wavy-fill'), '--pct', toPct(h5));
        const bar = qs(card, '.hv4-m3e-wavy-bar');
        if (bar) {
          const tips = [];
          if (h5 != null) { tips.push(`5h 剩余 ${h5}%`); if (q?.eta5h) tips.push(`${q.eta5h} 后重置`); } else if (wk != null) tips.push('5h 滑动窗暂不可用');
          if (wk != null) tips.push(`周余量 ${wk}%${q?.etaWeek ? ` (${q.etaWeek} 后重置)` : ''}`);
          const ts = tips.length ? tips.join(' · ') : '等待 Antigravity 实时配额同步';
          sa(bar, 'aria-label', `${title} ${ts}`); sa(bar, 'data-real-tip-title', title); sa(bar, 'data-real-tip-sub', ts);
        }
        setT('.hv4-pool-week-label', q?.etaWeek ? `周累计窗 · ${q.etaWeek} 后重置` : '周累计窗');
        setT('.hv4-pool-week-pct', wk != null ? `${wk}%` : '—');
        sp(qs(card, '.hv4-week-fill'), '--pct', toPct(wk));
        const pills = qsa(card, '.hv4-pool-models .hv4-pool-model-pill');
        for (let m = 0; m < pills.length; m += 1) { pills[m].hidden = m >= names.length; const l = qs(pills[m], 'span:last-child'); if (m < names.length && l) l.textContent = names[m]; }
      }
    }

    function hydrateOverview() {
      if (!oDock || destroyed) return;
      const period = raw.getOverviewPeriod?.() || '30d', pLbl = PERIOD_LABELS[period] || '近 30 天';
      const usage = mods.prismCompat?.readRealUsageBreakdown?.() || null, gSpec = buildHeatmapSpecs(period, Date.now());
      const rn = (v) => (fin(Number(v)) ? Math.max(0, Number(v)) : 0);
      const pick = (o, a, b, c) => rn(o?.[a] ?? o?.[b] ?? o?.[c]);
      const rmt = (v) => (typeof v === 'number' ? rn(v) : pick(v, 'total', 'totalTokens', 'tokens') || (pick(v, 'input', 'inputTokens') + pick(v, 'output', 'outputTokens') + pick(v, 'cacheRead', 'cacheReadTokens') + pick(v, 'cacheWrite', 'cacheWriteTokens')));
      let wTok = 0, wIn = 0, wCr = 0, sumSes = 0, maxTok = 0, actDays = 0, hasIds = false;
      const sesSet = new Set(), mMap = new Map(), cData = [];
      const hasDaily = Boolean(usage?.dailyMap && typeof usage.dailyMap.get === 'function' && usage.dailyMap.size > 0);
      for (const spec of gSpec.cells) {
        const rec = (!spec.fut && hasDaily) ? (usage.dailyMap.get(spec.iso) || null) : null;
        const inp = pick(rec, 'input', 'inputTokens'), out = pick(rec, 'output', 'outputTokens'), cr = pick(rec, 'cacheRead', 'cacheReadTokens'), cw = pick(rec, 'cacheWrite', 'cacheWriteTokens');
        const tok = rec ? (pick(rec, 'total', 'tokens', 'totalTokens') || (inp + out + cr + cw)) : 0;
        let ses = rn(rec?.sessions);
        if (rec?.sessionIds) {
          hasIds = true; const ids = Array.isArray(rec.sessionIds) ? rec.sessionIds : (typeof rec.sessionIds[Symbol.iterator] === 'function' ? [...rec.sessionIds] : []);
          if (ids.length) ses = ids.length; for (const id of ids) sesSet.add(String(id));
        }
        if (rec?.models && typeof rec.models === 'object') {
          for (const [k, v] of (rec.models instanceof Map ? [...rec.models.entries()] : Object.entries(rec.models))) { const nm = String(k || '').trim(), mt = rmt(v); if (nm && mt > 0) mMap.set(nm, (mMap.get(nm) || 0) + mt); }
        }
        if (tok > maxTok) maxTok = tok; if (tok > 0 || ses > 0) actDays += 1;
        sumSes += ses; wTok += tok; wIn += inp; wCr += cr; cData.push({ sp: spec, s: ses, t: tok });
      }
      const cumS = rn(usage?.sessions), cumT = pick(usage, 'totalTokens', 'tokens', 'total'), hasCum = cumS > 0 || cumT > 0;
      const wSes = hasIds ? sesSet.size : (cumS > 0 ? Math.min(sumSes, cumS) : sumSes), hasPer = wSes > 0 || wTok > 0;
      const cDen = wIn + wCr, pCache = cDen > 0 ? Math.round((wCr / cDen) * 100) : null;

      let kpi, hSub, mTag, mItems = [], empLbl = `${pLbl}暂无模型用量`, empPct = '0%';
      if (!usage) {
        kpi = [['—', '等待同步'], ['—', '等待同步'], ['—', '等待同步']]; hSub = empLbl = '等待本地用量同步'; mTag = '等待同步'; empPct = '—';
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
        sa(grid, 'data-period', period); sp(grid, '--heat-cols', gSpec.cols); sp(grid, '--heat-rows', gSpec.rows);
        const frag = typeof doc.createDocumentFragment === 'function' ? doc.createDocumentFragment() : null, out = [];
        for (const cd of cData) {
          const spc = cd.sp, dot = mkNode(doc, 'button', 'hv4-pixel-dot', { type: 'button', 'data-col': spc.col, 'data-row': spc.row });
          if (spc.iso) sa(dot, 'data-date', spc.iso);
          let lv = 0, ts = '0 次本地会话';
          if (spc.fut) { sa(dot, 'data-future', 'true'); ts = '未来日期'; }
          else if (!usage) ts = '等待本地用量同步'; else if (!hasDaily) ts = '暂无按日明细';
          else if (cd.t > 0 && maxTok > 0) { const rt = cd.t / maxTok; lv = rt > 0.75 ? 4 : rt > 0.45 ? 3 : rt > 0.2 ? 2 : 1; ts = `${cd.s} 次会话 · ${formatTok(cd.t)} tokens`; }
          else if (cd.s > 0) { lv = 1; ts = `${cd.s} 次会话`; }
          sa(dot, 'data-lv', lv); sa(dot, 'aria-label', `${spc.lbl}：${ts}`); sa(dot, 'data-real-tip-title', spc.lbl); sa(dot, 'data-real-tip-sub', ts);
          if (frag) frag.appendChild(dot); else out.push(dot);
        }
        if (frag && typeof grid.replaceChildren === 'function') grid.replaceChildren(frag); else grid.replaceChildren?.(...out);
      }

      const mtEl = qs(oDock, '.hv4-subcard-pill'); if (mtEl) mtEl.textContent = mTag;
      const rows = qsa(oDock, '.hv4-model-bar-row'), mSum = mItems.reduce((a, m) => a + (m.tokens || 0), 0);
      const setRow = (row, hid, nm, pct, w) => {
        row.hidden = hid;
        const nEl = qs(row, '.hv4-model-bar-name'), pEl = qs(row, '.hv4-model-bar-pct');
        if (nEl) nEl.textContent = nm; if (pEl) { pEl.textContent = pct; if (pEl.dataset) pEl.dataset.rollVal = pct; }
        sp(qs(row, '.hv4-model-bar-fill'), '--pct', w);
      };
      for (let i = 0; i < rows.length; i += 1) {
        const it = mItems[i] || null;
        if (it && mSum > 0) { const p = `${Math.max(1, Math.round((it.tokens / mSum) * 100))}%`; setRow(rows[i], false, it.name, p, p); }
        else if (i === 0 && !mItems.length) setRow(rows[i], false, empLbl, empPct, '0%');
        else setRow(rows[i], true, '', '', '0%');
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
  const CLOCK_SHAPES = ['Cookie7Sided', 'Clover4Leaf', 'Square'], CLOCK_SHAPE_LABELS = { Cookie7Sided: '7 瓣曲奇', Clover4Leaf: '四叶瓣', Square: '柔方圆' };
  const SKIN_LIGHT_WHIP_RGB = { classic: [0.32, 0.59, 1.0], aurora: [0.56, 0.45, 1.0], mint_sky: [0.15, 0.82, 0.71], amber_gold: [1.0, 0.66, 0.21] };
  const normalizePresetId = (id) => PRESET_ALIASES[String(id || '').trim()] || 'terracotta';
  const mkPreset = (id, label, swatch, dSkin, dClk, sid, bg, lArch, sMid, rimTint, rimStrength, wRest, wDye, s3, sRim, rot = 22) => {
    const polarity = id === 'deep_night' ? 'dark' : 'light', surgeM3E = [swatch, sMid, s3 || lArch], surgeRim = sRim || 'rgba(255, 255, 255, 0.72)';
    const fluid = { studioId: sid, baseBg: bg, polarity, leftArch: lArch, leftArchRotDeg: rot, podiumColor: swatch, surgeM3E, surgeRim };
    return { id, label, swatch, polarity, defaultSkin: dSkin, defaultClockShape: dClk, studioId: sid, propsEnv: sid, leftArchRotDeg: rot, baseBg: bg, leftArch: lArch, podiumColor: swatch, surgeM3E, surgeRim, rimTint, rimStrength, wingRestRgba: wRest, wingDyeRgb: wDye, fluid };
  };
  const PRESET_SPECS = {
    terracotta: mkPreset('terracotta', '暖陶阳光', '#ee9b6b', 'classic', 0, 'terracotta', '#f6efe7', '#efd7b2', '#3a6fe6', [0.96, 0.72, 0.56], 0.36, [34, 26, 23, 0.98], [58, 111, 230], 0, 'rgba(255, 251, 245, 0.72)'),
    lilac_mint: mkPreset('lilac_mint', '晴空丁香', '#b399f4', 'mint_sky', 1, 'lilac', '#f3eefa', '#ecc8dd', '#1da9a0', [0.72, 0.66, 0.98], 0.34, [30, 23, 51, 0.98], [29, 169, 160], 0, 0, 24),
    porcelain: mkPreset('porcelain', '冰霜薄荷', '#6acbae', 'classic', 2, 'mint', '#ecf7f2', '#eccdb8', '#3e78ea', [0.52, 0.86, 0.84], 0.34, [19, 43, 37, 0.98], [62, 120, 234]),
    deep_night: mkPreset('deep_night', '深海极光夜', '#2654f0', 'mint_sky', 0, 'midnight', '#060810', '#113250', '#1ec2d6', [0.22, 0.54, 0.92], 0.26, [244, 247, 255, 0.98], [30, 194, 214], '#705cf2', 'rgba(190, 238, 255, 0.36)'),
  };
  const resolveStudio = (id) => PRESET_SPECS[normalizePresetId(id)] || PRESET_SPECS.terracotta;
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
    const aN = normalizeClockShape(fromShape), bN = normalizeClockShape(toShape), p = clamp(t, 0, 1), kit = root.__agPrismBorealisKitEngine;
    if (typeof kit?.getMorphPathD === 'function') { try { const d = kit.getMorphPathD(aN, bN, p, 100); if (d) return d; } catch {} }
    const pts = [];
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2 - Math.PI * 0.5, ra0 = sampleClockRadiusFallback(aN, a), r = ra0 + (sampleClockRadiusFallback(bN, a) - ra0) * p;
      pts.push(`${(50 + Math.cos(a) * r).toFixed(2)},${(50 + Math.sin(a) * r).toFixed(2)}`);
    }
    return `M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;
  }
  function computeAnalogDotAvoidDeg(hDeg, mDeg) {
    const a = ((hDeg % 360) + 360) % 360, b = ((mDeg % 360) + 360) % 360, cw = (b - a + 360) % 360;
    return cw >= 180 ? (a + cw * 0.5) % 360 : (b + (360 - cw) * 0.5) % 360;
  }

  function createWingPianoController(doc, titleEl, hooks) {
    const cs = [], rps = [];
    let px = null, py = null, cur = 0, sw0 = -99999, swA = 0, swD = 0.95, raf = 0, pMs = 0, dead = false, dirty = true;
    const txt = 'Make it real';
    for (let i = 0; i < txt.length; i += 1) {
      if (txt[i] === ' ') { titleEl.appendChild(mkNode(doc, 'span', 'ag-br-word-gap', { 'aria-hidden': 'true' })); continue; }
      const ch = mkNode(doc, 'span', i === txt.length - 1 ? 'ag-br-wing-char is-tail' : 'ag-br-wing-char', null, txt[i]);
      titleEl.appendChild(ch);
      cs.push({ el: ch, i: cs.length, a: 0, sl: -1, op: 1, ly: 0, cx: 0, cy: 0, hr: false, st: false });
    }
    const stop = () => { if (raf) { root.cancelAnimationFrame?.(raf); raf = 0; } pMs = 0; };
    function measure() {
      dirty = false;
      for (const c of cs) {
        const r = rect(c.el);
        if (r && r.width > 0 && r.height > 0) { c.cx = r.left + r.width * 0.5; c.cy = r.top + r.height * 0.5 + c.a * 6 - c.ly; c.hr = true; }
        else c.hr = false;
      }
    }
    function step(now, snap) {
      if (dead || !cs.length) return false;
      const dt = pMs ? clamp((now - pMs) / 1000, 0.001, 0.05) : 0.016; pMs = now;
      const spc = hooks.getSpec(), red = hooks.isReduced(), [rr, rg, rb, ra0] = spc.wingRestRgba, [dr, dg, db] = spc.wingDyeRgb;
      const sig = (Number(root.innerWidth) || 1280) <= 820 ? 58 : 86, ts2 = 2 * sig * sig;
      for (let i = rps.length - 1; i >= 0; i -= 1) if ((now - rps[i].t0) / 1000 > rps[i].d) rps.splice(i, 1);
      const swE = (now - sw0) / 1000, swOn = !red && swE >= 0 && swE < swD, swF = (swE / swD) * 9.6 - 0.8;
      if (!snap && !red && px !== null && py !== null && dirty) measure();
      let live = rps.length > 0 || swOn || (px !== null && !red);
      for (const c of cs) {
        let tg = 0, sl = -1;
        if (!snap && !red && px !== null && py !== null && c.hr) {
          const dx = px - c.cx, dy = (py - c.cy) * 1.15, g = Math.exp(-(dx * dx + dy * dy) / ts2);
          if (g > tg) { tg = g; sl = dx >= 0 ? -1 : -0.82; }
        }
        if (!snap && !red) {
          for (const rp of rps) {
            const el = (now - rp.t0) / 1000; if (el < 0 || el > rp.d) continue;
            const p = el / rp.d, env = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.35), w = 0.72 + p * 0.95, dI = c.i - rp.c;
            const gk = Math.exp(-(dI * dI) / (2 * w * w)) * rp.a * env;
            if (gk > tg) { tg = gk; sl = dI >= 0 ? -1 : -0.78; }
          }
          if (swOn) { const dI = c.i - swF, gs = Math.exp(-(dI * dI) / 1.55) * swA * (0.35 + 0.65 * Math.sin((swE / swD) * Math.PI)); if (gs > tg) tg = gs; }
        }
        c.a += (tg - c.a) * (snap ? 1 : Math.min(1, dt * (tg > c.a ? 16 : 7.5)));
        c.sl += (sl - c.sl) * Math.min(1, dt * 10);
        const rest = c.a <= 0.004 && tg === 0 && c.op >= 0.999 && Math.abs(c.ly) < 0.01;
        if (!rest) live = true;
        if (rest && c.st && !snap) continue;
        c.st = rest;
        const a = rest ? 0 : clamp(c.a, 0, 1), dye = Math.pow(a, 0.85), s = c.el.style;
        s.fontVariationSettings = `"wght" ${(620 + a * 52).toFixed(1)}, "ROND" ${(20 + a * 76).toFixed(1)}, "slnt" ${(a * 6 * c.sl).toFixed(2)}, "wdth" 99, "GRAD" ${(a * 128).toFixed(1)}, "opsz" 144`;
        s.transform = `translate3d(0,${(-a * 6 + c.ly).toFixed(2)}px,0)`;
        s.color = `rgba(${Math.round(rr + (dr - rr) * dye)},${Math.round(rg + (dg - rg) * dye)},${Math.round(rb + (db - rb) * dye)},${(ra0 + (1 - ra0) * dye).toFixed(3)})`;
        if (c.op < 0.999) s.opacity = c.op.toFixed(3); else if (s.opacity) s.opacity = '';
      }
      return live;
    }
    function loop() {
      if (dead || hooks.isSuspended() || hooks.isReduced() || raf) return;
      if (typeof root.requestAnimationFrame !== 'function') return void step(Date.now(), false);
      const tick = (ts) => { raf = 0; if (dead || hooks.isSuspended() || hooks.isReduced()) return; if (step(ts, false)) raf = root.requestAnimationFrame(tick); else pMs = 0; };
      raf = root.requestAnimationFrame(tick);
    }
    return {
      getCount: () => cs.length,
      invalidateLayout() { dirty = true; },
      setPointer(x, y) { px = x; py = y; if (x !== null) loop(); },
      setIntroAt(ms, easeFn) {
        if (dead) return;
        const ease = typeof easeFn === 'function' ? easeFn : (v) => 1 - Math.pow(1 - v, 3);
        for (const c of cs) { const e = ease(clamp((ms - (280 + c.i * 22)) / 220, 0, 1)); c.op = e; c.ly = 24 * (1 - e); c.st = false; }
        step(pnow(), false);
      },
      clearIntro() { dirty = true; for (const c of cs) { c.op = 1; c.ly = 0; c.st = false; c.el.style.opacity = ''; } step(pnow(), true); },
      triggerKey(a = 1) { if (dead || hooks.isSuspended() || hooks.isReduced()) return; rps.push({ c: cur, t0: pnow(), a, d: 0.62 }); cur = (cur + 1) % cs.length; if (rps.length > 6) rps.shift(); loop(); },
      triggerSweep(a = 0.85, d = 0.95) { if (dead || hooks.isSuspended() || hooks.isReduced()) return; sw0 = pnow(); swA = Math.max(swA, a); swD = d; loop(); },
      snapRest() { stop(); dirty = true; for (const c of cs) c.st = false; step(pnow(), true); },
      stop, destroy() { dead = true; stop(); rps.length = 0; cs.length = 0; },
    };
  }

  /* T-02 / F-18: Persistent document.body Right-Stage M3E 3-Layer Giant Petals + finalBg Breakthrough & Return Surge */
  function createHomeSurgeController(getDoc) {
    const docRef = () => (typeof getDoc === 'function' ? getDoc() : root.document);
    const LY = [[0, 8, 0.095, 0.2], [0.14, 6, 0.088, 1.1], [0.28, 10, 0.072, 2.0]];
    const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
    let cv = null, ctx = null, raf = 0, anim = null, lastPreset = 'terracotta', lastOrigin = null, triggers = 0, lastSurgeAt = 0, lastClip = null;

    const blocked = (d) => !d?.body || d.hidden || isMOff(d) || hasMainHole(d);
    function stageClip(d, vw, vh) {
      let lx = 0, ty = 46;
      const sr = rect(qs(d, `${T('sidebar-split')} > div:first-child`));
      if (sr && sr.width > 12 && sr.width < vw * 0.6) lx = Math.max(0, Math.round(sr.right > 0 ? sr.right : sr.width));
      const tr = rect(qs(d, `${T('sidebar-split')} > div:last-child div.shrink-0[style*="height: 46px"]`) || qs(d, T('pane-titlebar-toolbar')) || qs(d, T('title-menu-bar')));
      if (tr && tr.height >= 24 && tr.height <= 64) ty = Math.round(tr.bottom > 0 ? tr.bottom : tr.height);
      const hr = rect(qs(d, '.agy-home') || qs(d, T('conversation-view')));
      if (hr && hr.width > 160 && hr.height > 160) {
        if (!lx && hr.left > 12 && hr.left < vw * 0.6) lx = Math.round(hr.left);
        if (hr.top >= 24 && hr.top <= 64) ty = Math.round(hr.top);
      }
      if (vw <= 820 && lx > 72) lx = 0;
      return { x: lx, y: ty, w: Math.max(120, vw - lx), h: Math.max(120, vh - ty) };
    }
    function prep(d) {
      if (!d?.body) return null;
      if (!cv || cv.ownerDocument !== d) {
        cv?.remove?.(); cv = mkNode(d, 'canvas', 'ag-br-home-surge-global', { id: 'ag-br-home-surge-canvas', 'aria-hidden': 'true' });
        cv.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:2147482920;display:none;';
        ctx = cv.getContext?.('2d', { alpha: true }) || null;
      }
      if (!cv.isConnected) d.body.appendChild(cv);
      const vw = Math.max(320, Number(root.innerWidth) || 1280), vh = Math.max(240, Number(root.innerHeight) || 800), dpr = Math.min(Number(root.devicePixelRatio) || 1, 2);
      const pw = Math.round(vw * dpr), ph = Math.round(vh * dpr);
      if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
      return { vw, vh, dpr, clip: stageClip(d, vw, vh) };
    }
    function paintPetals(c, t, cols, finalBg, cx, cy, cl, rev) {
      const maxR = Math.hypot(Math.max(cx - cl.x, cl.x + cl.w - cx), Math.max(cy - cl.y, cl.y + cl.h - cy)) + 160;
      const lys = rev ? LY : [...LY, [0.42, 8, 0.052, 2.9]];
      for (let li = 0; li < lys.length; li += 1) {
        const [dl, pet, amp, rot] = lys[li], raw = clamp((t - dl) / (1 - dl), 0, 1), lu = rev ? 1 - raw : raw;
        if (lu <= 0.005) continue;
        const rad = (rev ? 0.14 + 0.86 * ease(lu) : ease(lu)) * maxR, aS = (1 - lu * 0.62) * amp, ph = rev ? -raw * 1.2 : lu * 1.4, pts = [];
        for (let i = 0; i < 48; i += 1) {
          const a = (i / 48) * Math.PI * 2, pw = Math.pow(Math.abs(Math.cos(a * pet * 0.5 + rot + ph)), 0.65);
          const r = rad * (1 - aS * 0.55 + aS * 1.25 * pw);
          pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
        }
        c.fillStyle = li < 3 ? (cols[li] || cols[0]) : finalBg; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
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
      const d = docRef(); if (d?.documentElement) ra(d.documentElement, 'data-ag-br-surge');
    }
    const finish = () => { const cb = anim?.cb; clear(); cb?.(); return false; };
    function draw(nowMs, forceU) {
      if (!anim) return false;
      const d = docRef(); if (blocked(d)) return finish();
      const dim = prep(d); if (!dim) { clear(); return false; }
      const t = typeof forceU === 'number' ? forceU : clamp((nowMs - anim.t0) / anim.dur, 0, 1), cl = (lastClip = dim.clip);
      if (ctx) {
        ctx.save(); ctx.setTransform(dim.dpr, 0, 0, dim.dpr, 0, 0); ctx.clearRect(0, 0, dim.vw, dim.vh);
        if (ctx.rect && ctx.clip) { ctx.beginPath(); ctx.rect(cl.x, cl.y, cl.w, cl.h); ctx.clip(); }
        if (anim.rev) {
          ctx.globalAlpha = (1 - ease(t)) * 0.94;
          paintPetals(ctx, t, anim.cols, anim.finalBg, anim.ox, anim.oy, cl, true);
        } else if (t < 0.58) {
          const bU = clamp(t / 0.58, 0, 1);
          if (bU > 0.25) { ctx.globalAlpha = clamp((bU - 0.25) / 0.45, 0, 1) * 0.96; ctx.fillStyle = anim.finalBg; ctx.fillRect?.(cl.x, cl.y, cl.w, cl.h); }
          ctx.globalAlpha = 1; paintPetals(ctx, bU, anim.cols, anim.finalBg, anim.ox, anim.oy, cl, false);
        } else {
          ctx.globalAlpha = 1 - ease(clamp((t - 0.58) / 0.42, 0, 1));
          ctx.fillStyle = anim.finalBg; ctx.fillRect?.(cl.x, cl.y, cl.w, cl.h);
          paintPetals(ctx, 1, anim.cols, anim.finalBg, anim.ox, anim.oy, cl, false);
        }
        ctx.restore();
      }
      return t >= 1 ? finish() : true;
    }
    function kick(rev, ox, oy, preset, opts) {
      const o = preset && typeof preset === 'object' ? preset : (opts || {}), pIn = typeof preset === 'string' ? preset : o.preset;
      const d = docRef(), isDark = ga(d?.documentElement, 'data-ag-borealis-polarity') === 'dark';
      const pid = isDark ? 'deep_night' : normalizePresetId(pIn || ga(d?.documentElement, 'data-ag-borealis-preset') || lastPreset);
      lastPreset = pid;
      if (blocked(d)) { o.onComplete?.(); return false; }
      const dim = prep(d); if (!dim) { o.onComplete?.(); return false; }
      const cl = (lastClip = dim.clip), s = resolveStudio(pid);
      const cx = fin(ox) ? ox : (fin(o.x) ? o.x : cl.x + cl.w * 0.56), cy = fin(oy) ? oy : (fin(o.y) ? o.y : cl.y + cl.h * 0.34);
      lastOrigin = { x: Math.round(cx), y: Math.round(cy) }; triggers += 1; lastSurgeAt = Date.now();
      if (raf) { root.cancelAnimationFrame?.(raf); raf = 0; }
      cv.style.display = 'block'; sa(d?.documentElement, 'data-ag-br-surge', rev ? 'return' : 'send');
      const finalBg = o.finalBg || (isDark || pid === 'deep_night' ? '#0e111a' : '#faf9f7');
      anim = { rev, ox: cx, oy: cy, t0: pnow(), dur: Math.max(200, Number(o.durationMs) || (rev ? 440 : 580)), cols: rev ? [s.fluid.leftArch, s.fluid.podiumColor, s.fluid.baseBg] : s.fluid.surgeM3E, finalBg, cb: typeof o.onComplete === 'function' ? o.onComplete : null };
      draw(anim.t0, rev ? 0.02 : 0.08);
      if (typeof root.requestAnimationFrame === 'function') { const tick = (ts) => { raf = 0; if (draw(ts)) raf = root.requestAnimationFrame(tick); }; raf = root.requestAnimationFrame(tick); }
      else { clear(); o.onComplete?.(); }
      return true;
    }
    return {
      triggerSendBreakthrough: (x, y, preset, opts) => kick(false, x, y, preset, opts),
      playReturnBloom: (preset, opts) => kick(true, opts?.x, opts?.y, preset, opts),
      clear, isActive: () => Boolean(anim),
      getDebugState: () => ({ active: Boolean(anim), mode: anim ? (anim.rev ? 'return' : 'send') : null, lastPreset, lastOrigin, lastClip, triggerCount: triggers, surgeCount: triggers, lastSurgeAt, canvasMounted: Boolean(cv && cv.isConnected) }),
      destroy() { clear(); cv?.remove?.(); cv = null; ctx = null; },
    };
  }

  mods.homeHelpers = { u, PRESET_IDS, PRESET_SPECS, CLOCK_SHAPES, CLOCK_SHAPE_LABELS, SKIN_LIGHT_WHIP_RGB, normalizePresetId, normalizeClockShape, resolveStudio, buildClockPath, interpolateClockPath, computeAnalogDotAvoidDeg, createWingPianoController, createHomeSurgeController };
  mods.homeSurge = mods.homeSurge || createHomeSurgeController();
  mods.createHomeStatsPopoversController = createHomeStatsPopoversController;
  root.__agPrismBorealisHomeSurge = mods.homeSurge;
  bindTpSurge();
})(typeof window !== 'undefined' ? window : globalThis);
