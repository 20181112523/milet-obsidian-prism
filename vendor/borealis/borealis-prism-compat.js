(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned';
  const PULSE_ID = 'ag-br-pulse-ceramic-css', PE_ID = 'ag-br-pe-ceramic-css', DOCK_ID = 'ag-br-dock-ceramic-css';
  const TOP_LAST = 'data-br-top-last', HAS_BOT = 'data-br-has-bot', BAR_MGD = 'data-br-managed';
  const PRI_CHIP = 'data-br-primary-chip', CTX_LVL = 'data-br-ctx-level', PE_PAUSE = 'data-br-pe-paused', PE_ORIG = 'data-ag-br-pe-orig';
  const Q_CLAUDE = /claude|anthropic|gpt|openai/i, Q_GEMINI = /gemini|google|neon|carbon|hydrogen|argon|orchestrator|wtu/i;
  const run = (f) => { try { return f(); } catch {} };
  const pos = (a, b) => { const n = Number(a ?? b); return Number.isFinite(n) && n > 0 ? n : 0; };
  const sumP = (o) => pos(o?.input, o?.inputTokens) + pos(o?.output, o?.outputTokens) + pos(o?.cacheRead, o?.cacheReadTokens) + pos(o?.cacheWrite, o?.cacheWriteTokens);

  function parseResetMs(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw > 1e11 ? raw : raw * 1e3;
    if (typeof raw === 'string' && raw.trim()) { const ms = Date.parse(raw); return Number.isFinite(ms) ? ms : NaN; }
    return NaN;
  }

  function formatEta(raw) {
    const ms = parseResetMs(raw);
    if (!Number.isFinite(ms)) return '';
    const diff = ms - Date.now();
    if (diff <= 0) return '';
    const sec = Math.max(1, Math.round(diff / 1000)), d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
    return d > 0 ? `${d}d${h}h` : h > 0 ? `${h}h${m}m` : `${Math.max(1, m)}m`;
  }

  function parseWin(b) {
    if (!b || typeof b !== 'object' || b.available === false || b.disabled) return null;
    const raw = b.resetAt ?? b.resetTime, resetMs = parseResetMs(raw);
    if (b.expired || (Number.isFinite(resetMs) && resetMs <= Date.now())) return { pct: 100, eta: '', resetMs: null };
    const rf = Number(b.remaining ?? b.remainingFraction);
    if (!Number.isFinite(rf)) return null;
    const f = Math.max(0, Math.min(1, rf > 1 && rf <= 100 ? rf / 100 : rf));
    return { pct: Math.round(f * 100), eta: formatEta(raw), resetMs: Number.isFinite(resetMs) ? resetMs : null };
  }

  function classifyGroup(g) {
    if (!g || typeof g !== 'object') return 'other';
    const k = String(run(() => root.__agCsUsageCore?.quotaGroupKind?.(g)) || '').toLowerCase();
    if (k === 'claude' || k === 'partner' || k === 'gpt') return 'partner';
    if (k === 'gemini') return 'gemini';
    const w = g.windows;
    const t = [g.id, g.groupId, g.name, g.label, g.displayName, g.description, w?.['5h']?.id || g.fiveHour?.id, w?.weekly?.id || g.weekly?.id].filter(Boolean).join(' ');
    return Q_CLAUDE.test(t) ? 'partner' : Q_GEMINI.test(t) ? 'gemini' : 'other';
  }

  function findSnap(anchor) {
    const tel = root.__agPrismTelemetry;
    if (tel && typeof tel === 'object') {
      const a = anchor && run(() => tel.getSnapshotForBar?.(tel.getBarForView?.(anchor) || anchor));
      if (a?.groups?.length) return a;
      const b = run(() => tel.getLatestSnapshot?.());
      if (b?.groups?.length) return b;
    }
    const lm = root.__agPrismMetricsLast;
    if (typeof lm?.values === 'function') {
      let best = null, bestAt = -1;
      run(() => {
        for (const e of lm.values()) {
          const s = e && typeof e === 'object' ? (e.snap || e) : null;
          if (!s?.groups?.length) continue;
          const at = Number(e.at || s.at || 0);
          if (at >= bestAt) { bestAt = at; best = s; }
        }
      });
      if (best) return best;
    }
    return null;
  }

  function summarizePool(g) {
    if (!g) return null;
    const w5 = parseWin(g.windows?.['5h'] || g.fiveHour), wW = parseWin(g.windows?.weekly || g.weekly);
    if (!w5 && !wW) return null;
    const parts = [];
    if (w5) parts.push(`5h ${w5.pct}%${w5.eta ? ` (${w5.eta})` : ''}`);
    if (wW) parts.push(`周 ${wW.pct}%`);
    return {
      pct: w5 ? w5.pct : wW.pct, pct5h: w5 ? w5.pct : null, eta5h: w5 ? w5.eta : '', resetMs5h: w5 ? w5.resetMs : null,
      pctWeek: wW ? wW.pct : null, etaWeek: wW ? wW.eta : '', resetMsWeek: wW ? wW.resetMs : null, text: parts.join(' · '),
    };
  }

  function readLiveQuotas(anchor) {
    const snap = findSnap(anchor);
    if (!Array.isArray(snap?.groups)) return { gemini: null, partner: null };
    let gem = null, part = null;
    for (const g of snap.groups) {
      const k = classifyGroup(g);
      if (k === 'gemini' && !gem) gem = g;
      else if (k === 'partner' && !part) part = g;
    }
    return { gemini: summarizePool(gem), partner: summarizePool(part) };
  }

  function formatCompactTokens(n) {
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace(/\.?0+$/, '')}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`;
    return n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(Math.round(n));
  }

  function addModelTokens(models, map) {
    if (!models || typeof models !== 'object') return false;
    let ok = false;
    for (const [name, val] of Object.entries(models)) {
      const c = String(name || '').trim();
      if (!c) continue;
      const tok = typeof val === 'number' ? pos(val, 0) : (pos(val?.total, val?.totalTokens) || sumP(val));
      if (tok > 0) { map.set(c, (map.get(c) || 0) + tok); ok = true; }
    }
    return ok;
  }

  function sumRecTokens(rec) {
    if (!rec || typeof rec !== 'object') return 0;
    const d = pos(rec.total, rec.totalTokens) || pos(rec.totals?.total, rec.totals?.totalTokens);
    if (d > 0) return d;
    if (!rec.days || typeof rec.days !== 'object') return 0;
    let s = 0;
    for (const day of Object.values(rec.days)) if (day && typeof day === 'object') s += pos(day.total, day.totalTokens) || sumP(day);
    return s;
  }

  function accRec(rawItem, dailyMap, modelMap, idx) {
    const rec = rawItem?.record || rawItem;
    if (!rec || typeof rec !== 'object') return { tokens: 0, input: 0, cacheRead: 0, id: '' };
    const sid = String(rec.cascadeId || rawItem?.cascadeId || rawItem?.id || `r:${idx}`).trim();
    let tokens = 0, input = 0, cacheRead = 0, hasM = false;
    const days = [];
    if (rec.days && typeof rec.days === 'object') {
      for (const [dk, day] of Object.entries(rec.days)) {
        if (!day || typeof day !== 'object') continue;
        const inp = pos(day.input, day.inputTokens), cr = pos(day.cacheRead, day.cacheReadTokens), dt = pos(day.total, day.totalTokens) || sumP(day);
        tokens += dt; input += inp; cacheRead += cr;
        if (day.models && addModelTokens(day.models, modelMap)) hasM = true;
        if (/^\d{4}-\d{2}-\d{2}/.test(dk) && (dt > 0 || pos(day.calls, 0) > 0)) {
          const k = dk.slice(0, 10);
          const cur = dailyMap.get(k) || { sessions: 0, primarySessions: 0, sessionIds: new Set(), models: new Map(), tokens: 0, input: 0, cacheRead: 0 };
          if (!cur.sessionIds.has(sid)) { cur.sessionIds.add(sid); cur.sessions = cur.sessionIds.size; }
          if (day.models) addModelTokens(day.models, cur.models);
          cur.tokens += dt; cur.input += inp; cur.cacheRead += cr;
          dailyMap.set(k, cur); days.push(k);
        }
      }
      if (days.length) { days.sort(); const l = dailyMap.get(days[days.length - 1]); if (l) l.primarySessions += 1; }
    } else {
      tokens = sumRecTokens(rec);
      input = pos(rec.totals?.input ?? rec.input, rec.totals?.inputTokens ?? rec.inputTokens);
      cacheRead = pos(rec.totals?.cacheRead ?? rec.cacheRead, rec.totals?.cacheReadTokens ?? rec.cacheReadTokens);
    }
    if (!hasM && !addModelTokens(rec.models || rec.byModel || rec.totals?.models, modelMap) && tokens > 0) {
      const m = String(rec.model || rec.lastModel || rawItem?.model || '').trim();
      if (m) modelMap.set(m, (modelMap.get(m) || 0) + tokens);
    }
    return { tokens, input, cacheRead, id: sid };
  }

  let usageCache = null, usageAt = 0, usageBusy = false, dead = false;

  function requestUsageSummary(onReady) {
    if (dead || usageBusy || (usageCache && Date.now() - usageAt < 60000)) return;
    const br = root.__agPrismUsageBridge;
    if (typeof br?.listSummaries !== 'function' || (typeof br.isOnline === 'function' && !br.isOnline())) return;
    usageBusy = true;
    try {
      Promise.resolve(br.listSummaries(10000)).then((res) => {
        usageBusy = false;
        if (dead || !res || res.ok === false || res.offline || res.timeout || res.disposed) return;
        const recs = Array.isArray(res.records) ? res.records : [], sums = Array.isArray(res.summaries) ? res.summaries : [];
        const dailyMap = new Map(), modelMap = new Map(), uniq = new Set();
        let tot = 0, inpSum = 0, crSum = 0;
        for (let i = 0; i < recs.length; i += 1) {
          const p = accRec(recs[i], dailyMap, modelMap, i);
          tot += p.tokens; inpSum += p.input; crSum += p.cacheRead;
          if (p.id) uniq.add(p.id);
        }
        for (const s of sums) { const id = String(s?.cascadeId || s?.id || '').trim(); if (id) uniq.add(id); }
        const sessions = uniq.size || Math.max(sums.length, recs.length), den = inpSum + crSum;
        const cachePct = den > 0 ? Math.round((crSum / den) * 100) : null;
        const models = Array.from(modelMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, tokens]) => ({ name, tokens }));
        if (sessions > 0 || tot > 0) {
          usageCache = { sessions, totalTokens: tot, cachePct, dailyMap, models };
          usageAt = Date.now();
          run(() => onReady?.(usageCache));
        }
      }).catch(() => { usageBusy = false; });
    } catch { usageBusy = false; }
  }

  const readRealUsageBreakdown = () => usageCache;

  function readHomeTelemetry() {
    const quotas = readLiveQuotas(null), segments = [];
    if (quotas.gemini) segments.push({ dot: 'is-cobalt', label: 'Gemini', value: `${quotas.gemini.pct}%` });
    if (quotas.partner) segments.push({ dot: 'is-sage', label: 'Claude/GPT', value: `${quotas.partner.pct}%` });
    if (usageCache && (usageCache.sessions > 0 || usageCache.totalTokens > 0)) {
      if (segments.length) segments.push({ sep: true });
      const tok = formatCompactTokens(usageCache.totalTokens);
      if (usageCache.sessions > 0 && tok) segments.push({ dot: '', label: `${usageCache.sessions} 会话`, value: tok });
      else if (usageCache.sessions > 0) segments.push({ dot: '', label: '会话', value: String(usageCache.sessions) });
      else if (tok) segments.push({ dot: '', label: 'Tokens', value: tok });
    }
    return { quotas, usage: usageCache, segments };
  }

  /* 100% Pure-ASCII Shadow DOM CSS Builders (cached per polarity: build at most once per light/dark) */
  const pal = (L) => {
    const g = (a) => L ? `rgba(22,26,36,${a})` : `rgba(0,0,0,${a})`;
    const b = (a) => L ? `rgba(36,107,253,${a})` : `rgba(91,155,255,${a})`;
    const u = (a) => L ? `rgba(36,154,100,${a})` : `rgba(82,196,138,${a})`;
    const v = L
      ? ['#eff0f3', '#fafafc', '#ffffff', '#f1f3f7', '#eff1f5', '#e5e8ef', 'rgba(136,138,146,0.095)', '#ffffff', '#ffffff', '#18191c', '#5a5e69', '#8c919e', '#246bfd', '#249a64', '#2b7a56', '#d98218', 'rgba(217,130,24,0.12)', '#d93846', 'rgba(217,56,70,0.10)', '#5a5e69', 'rgba(24,25,28,0.12)', '#18191c', '#6d727e', '#aeb3bf', 'rgba(24,25,28,0.085)', '#3b78f6', '#7caeff', '#ebf1ff', '#246bfd', 'rgba(18,22,32,0.34)']
      : ['#131315', '#1a1a1d', '#222328', '#17181c', '#2c2e36', '#292b32', 'rgba(255,255,255,0.065)', '#2c2e36', '#24252b', '#f2f3f5', '#a0a3ac', '#6c707a', '#5b9bff', '#52c48a', '#7cc9a0', '#e3a74f', 'rgba(227,167,79,0.15)', '#ec8a94', 'rgba(236,138,148,0.14)', '#a0a3ac', 'rgba(242,243,245,0.15)', '#e4e6ec', '#979ca8', '#5d616c', 'rgba(255,255,255,0.09)', '#5b9bff', '#8ec0ff', '#232c42', '#84b6ff', 'rgba(8,9,12,0.62)'];
    const ks = 'sh,cv,sf,wl,hi,hv,hf,pk,sa,i1,i2,i3,ac,sg,oki,am,ms,cr,cs,ri,rt,bf,s1,s2,bt,q1,q2,pb,pi,sc'.split(',');
    const o = {};
    for (let i = 0; i < ks.length; i += 1) o[ks[i]] = v[i];
    return Object.assign(o, {
      as: b(L ? 0.1 : 0.16), ss: u(L ? 0.11 : 0.14), okb: u(L ? 0.085 : 0.1), qt: b(L ? 0.11 : 0.14), pa: b(L ? 0.15 : 0.2),
      is: L ? '0 2px 12px -4px rgba(24,25,28,0.065),0 1px 3px rgba(24,25,28,0.035)' : `0 2px 10px ${g(0.24)},0 1px 2px ${g(0.16)}`,
      e1: L ? `0 4px 14px -4px ${g(0.095)},0 1px 3px ${g(0.055)}` : `0 6px 18px -6px ${g(0.42)},0 2px 5px -1px ${g(0.24)}`,
      e2: L ? `0 14px 36px -10px ${g(0.145)},0 3px 10px -2px ${g(0.075)},0 0 0 1px ${g(0.035)}` : `0 14px 36px -10px ${g(0.52)},0 3px 10px -2px ${g(0.28)}`,
      e3: L ? `0 22px 50px -12px ${g(0.195)},0 5px 14px -2px ${g(0.095)},0 0 0 1px ${g(0.045)}` : `0 22px 50px -12px ${g(0.64)},0 5px 14px -2px ${g(0.34)}`,
      dd: L ? `drop-shadow(0 16px 28px ${g(0.16)}) drop-shadow(0 3px 8px ${g(0.08)})` : `drop-shadow(0 18px 30px ${g(0.58)}) drop-shadow(0 4px 10px ${g(0.34)})`,
    });
  };

  const imp = (a) => a.join('')
    .replace(/\$!/g, '!important').replace(/\$d/g, 'border:0!important;').replace(/\$n/g, 'box-shadow:none!important;')
    .replace(/\$f/g, 'backdrop-filter:none!important;').replace(/\$q/g, 'border-radius:999px!important;')
    .replace(/\$a/g, 'animation:').replace(/\$g/g, 'ease-in-out infinite')
    .replace(/\$b/g, 'background:').replace(/\$r/g, 'border-radius:').replace(/\$s/g, 'box-shadow:')
    .replace(/\$c/g, 'color:').replace(/\$t/g, 'transparent').replace(/\$p/g, 'padding:')
    .replace(/\$m/g, 'margin:').replace(/\$o/g, 'opacity:').replace(/\$w/g, 'width:')
    .replace(/\$h/g, 'height:').replace(/\$k/g, 'transition:').replace(/\$e/g, 'transform:');

  function buildPulseCss(isLight) {
    const p = pal(isLight), C = '#context-card[data-pvl="1"]', CC = '#context-card#context-card', B = '.bar>[data-card="context"]';
    const Q = '#context-card .pv-qrow', L2 = '.pvl-leg-dots .pvl-ld:nth-child(3) i', CM = ':host([data-ag-chat-minimal="1"])';
    return imp([
      `:host,:host([data-pv-light="1"]){--ch:${p.i2}$!;--mu:${p.i3}$!;--f:${p.i1}$!;--lb:${p.i2}$!;--card:${p.sf}$!;--bg:${p.sf}$!;--ct:${p.wl}$!;--b:$t$!;--d:$t$!;--ac:${p.bf}$!;--em:${p.s1}$!;--pv-tint:${p.bf}$!;--g0:${p.bf}$!;font-family:"Google Sans Flex","Google Sans","Inter",sans-serif$!}`,
      `:host([${CTX_LVL}="warn"]){--pv-tint:${p.am}$!;--g0:${p.am}$!}:host([${CTX_LVL}="crit"]){--pv-tint:${p.cr}$!;--g0:${p.cr}$!}`,
      `.bar[${BAR_MGD}="1"]>.chip:not([${PRI_CHIP}="1"]),.bar>.dot,:host .pv-rail,:host #context-card .pv-rail,.pv-btn,:is(.card,#context-card,${C})[hidden],${C} .pvl-blk[data-pvl-blk="quota"][hidden]{display:none$!}`,
      `.bar>:is([data-card="context"],.chip[${PRI_CHIP}="1"])::before{content:none$!;display:none$!}`,
      `.bar>:is([data-card="context"],.chip[${PRI_CHIP}="1"]){margin-left:0$!;$h28px$!;$p0 9px$!;gap:6px$!;$d$q$b$t$!;$c${p.i2}$!;font-weight:560$!;$n}`,
      `:host([data-t]) .bar>.chip[${PRI_CHIP}="1"]:not([data-card="context"]){max-width:168px$!;$o1$!;pointer-events:auto$!;$p0 9px$!;margin-left:0$!;$enone$!}`,
      `:host([data-t~="5"]) ${B}{$p0$!;$d$b$t$!;$n}`,
      `.bar>:is([data-card="context"],.chip[${PRI_CHIP}="1"]):is(:hover,[aria-expanded="true"]),:host([data-t~="5"]) ${B}:is(:hover,[aria-expanded="true"]){$b${p.hv}$!;$c${p.i1}$!;$n}`,
      `:host([${CTX_LVL}="warn"]) ${B}{$c${p.am}$!}:host([${CTX_LVL}="crit"]) ${B}{$b${p.cs}$!;$c${p.cr}$!;$d$n}`,
      `${B} #context-ring{display:inline-block$!;position:relative$!;$w14px$!;$h14px$!;flex:none$!;$r50%$!;overflow:hidden$!;$nanimation:none$!;$bconic-gradient(${p.ri} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)$!}`,
      `:host([${CTX_LVL}="warn"]) ${B} #context-ring{$bconic-gradient(${p.am} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)$!}`,
      `:host([${CTX_LVL}="crit"]) ${B} #context-ring{$bconic-gradient(${p.cr} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)$!}`,
      `${B} #context-ring::after{content:""$!;position:absolute$!;inset:2.6px$!;$wauto$!;$hauto$!;$r50%$!;$b${p.sf}$!;$n}`,
      `${B}:is(:hover,[aria-expanded="true"]) #context-ring::after{$b${p.hv}$!}:host([${CTX_LVL}="crit"]) ${B} #context-ring::after{$b${p.cs}$!}`,
      `:host :is(.card,#usage-dashboard,.ud-card,.pvl-leg-tip):not(#_):not(#_),:host ${CC}:not([data-pvl="1"]):not([hidden]),${CM} .card:not(#_):not(#_):not([hidden]),${CM} ${CC}:not([data-pvl="1"]):not([hidden]){$b${p.sf}$!;$f$doutline:0$!;$r20px$!;$s${p.e3}$!;$c${p.i1}$!}`,
      `:host ${CC}:not([data-pvl="1"]):not([hidden]),${CM} ${CC}:not([data-pvl="1"]):not([hidden]){$p13px 15px$!;$wmin(300px,calc(100vw - 24px))$!;min-width:0$!;min-height:0$!}`,
      `:host ${CC}[data-pvl="1"]:not([hidden]),:host ${CC}[data-pvl="1"][data-ag-pulse-vial-mode="vial"]:not([hidden]),:host ${CC}[data-pvl="1"][data-ag-pulse-vial-mode="bar"]:not([hidden]),${CM} ${CC}[data-pvl="1"]:not([hidden]){display:flex$!;flex-direction:column$!;gap:0$!;$wmin(300px,calc(100vw - 24px))$!;min-width:0$!;max-width:calc(100vw - 24px)$!;min-height:0$!;$p0$!;padding-left:0$!;padding-right:0$!;$b$t$!;$doutline:0$!;$r20px$!;$n$ffilter:${p.dd}$!;$c${p.i1}$!}`,
      `${C} .pvl-deck{display:contents$!}${C} .heading{order:1$!;$m0$!;$p12px 14px 8px$!;$b${p.sf}$!;$r20px 20px 0 0$!;$c${p.i1}$!}`,
      `${C} :is(.pvl-blk[data-pvl-blk="perf"],.pvl-blk[data-pvl-blk="ctx"]){$m0$!;$p0 14px 10px$!;$b${p.sf}$!;$r0$!}`,
      `${C} .pvl-blk[data-pvl-blk="perf"]{order:2$!}${C} .pvl-blk[data-pvl-blk="ctx"]{order:3$!}`,
      `${C} .ag-pcg-sec{order:4$!;$m0$!;$p2px 14px 10px$!;$b${p.sf}$!;$d$r0$!;$c${p.i2}$!}${C} #context-note{order:5$!;$m0$!;$p0 14px 10px$!;$b${p.sf}$!;$r0$!;$c${p.i3}$!}`,
      `${C}[${HAS_BOT}="1"] [${TOP_LAST}="1"]{$r0 0 10px 10px$!;padding-bottom:13px$!}${C}:not([${HAS_BOT}="1"]) [${TOP_LAST}="1"]{$r0 0 20px 20px$!;padding-bottom:14px$!}`,
      `${C} .pvl-blk[data-pvl-blk="quota"]{order:10$!;$m5px 0 0$!;$p12px 14px 13px$!;$b${p.sf}$!;$r10px 10px 20px 20px$!}`,
      `.pvl-kpis,.pv-well,.ud-kpi,.pv-qsw,.pv-qtask{$b${p.wl}$!;$d$r12px$!;$n}.pvl-kpi~.pvl-kpi,.pvl-blk[data-sep="1"],.pv-qt{$dborder-color:$t$!}`,
      `.pvl-gear-btn,.pv-qbtn,.pv-cmp,.ud-tab{$b${p.wl}$!;$d$r9px$!;$c${p.i2}$!;$n}.pvl-gear-btn:hover,.pv-qbtn:hover,.pv-cmp:hover,.ud-tab:hover,.ud-tab[aria-selected="true"]{$b${p.hv}$!;$c${p.i1}$!}`,
      `.pv-qtabs{$b${p.wl}$!;$d$q$p2px$!;$n}.pv-qtabs :is(button,.pv-qtab){$d$q$b$t$!;$c${p.i2}$!;$n}`,
      `.pv-qbtn:is([aria-pressed="true"],[aria-selected="true"],[data-active="1"]),.pv-qtabs :is(button,.pv-qtab):is([aria-pressed="true"],[aria-selected="true"],[data-active="1"],.is-active),.ag-pcg-seg [aria-pressed="true"]{$b${p.pk}$!;$c${p.i1}$!;$d$s${p.e1}$!;font-weight:600$!}`,
      `.pvl-blk[data-pvl-drag="1"]{$b${p.sf}$!;$d$s${p.e3}$!;$r14px$!}.track,.pv-trk,.pv-cb{$b${p.bt}$!;$d$qoverflow:hidden$!;$n}`,
      `.pv-qbar{$h7px$!;$b${p.qt}$!;$d$qoverflow:hidden$!;$n}${Q}[data-warn="1"] .pv-qbar{$b${p.ms}$!}${Q}[data-warn="2"] .pv-qbar{$b${p.cs}$!}`,
      `.pv-th{$b${p.rt}$!}.pvl-mdot{$b${p.i2}$!}.pvl-model[data-mismatch="1"] .pvl-mdot{$b${p.am}$!}`,
      `.pv-seg[data-layer-slice="0"],.pvl-leg-dots .pvl-ld:nth-child(1) i{$b${p.bf}$!;$n}.pv-seg[data-layer-slice="1"],.pvl-leg-dots .pvl-ld:nth-child(2) i{$b${p.s1}$!;$n}.pv-seg[data-layer-slice="2"],${L2}{$b${p.s2}$!;$n}`,
      `:host([${CTX_LVL}="warn"]) :is(.pv-seg[data-layer-slice="2"],${L2}),.pv-bw[data-warn="1"] .pv-seg[data-layer-slice="2"]{$b${p.am}$!}`,
      `:host([${CTX_LVL}="crit"]) :is(.pv-seg[data-layer-slice="2"],${L2}),.pv-bw[data-warn="2"] .pv-seg[data-layer-slice="2"]{$b${p.cr}$!}`,
      `${Q} .pv-qbar .pv-qs{$h100%$!;$blinear-gradient(90deg,${p.q1},${p.q2})$!;$q$n$kwidth 320ms cubic-bezier(0.22,1,0.36,1)$!}`,
      `${Q}[data-warn="1"] .pv-qbar .pv-qs{$b${p.am}$!}${Q}[data-warn="2"] .pv-qbar .pv-qs{$b${p.cr}$!}.pv-cb>i,.track>i{$blinear-gradient(90deg,${p.bf},${p.s1})$!;$q$n}`,
      `.pv-pace{$d$q$b${p.wl}$!;$c${p.i2}$!;$n}.pv-pace[data-pace="ok"]{$b${p.okb}$!;$c${p.oki}$!}.pv-pace[data-pace="tight"]{$b${p.ms}$!;$c${p.am}$!}.pv-pace[data-pace="low"]{$b${p.cs}$!;$c${p.cr}$!}`,
      `.ag-pcg-lbl{$c${p.i1}$!;font-weight:600$!}.ag-pcg-st{$b${p.wl}$!;$c${p.i2}$!;$d$r7px$!}.ag-pcg-st[data-tone="ok"]{$b${p.okb}$!;$c${p.oki}$!}.ag-pcg-st[data-tone="warn"]{$b${p.ms}$!;$c${p.am}$!}.ag-pcg-st[data-tone="err"]{$b${p.cs}$!;$c${p.cr}$!}`,
      `.ag-pcg-seg{$b${p.wl}$!;$d$q$p3px$!;gap:2px$!}.ag-pcg-btn{$d$q$c${p.i2}$!}.ag-pcg-btn:hover{$b${p.hv}$!;$c${p.i1}$!}.ag-pcg-act-btn{$b${p.wl}$!;$c${p.i1}$!;$d$qfont-weight:550$!}.ag-pcg-act-btn:hover:not(:disabled){$b${p.hv}$!}`,
    ]);
  }

  function buildPeCss(isLight) {
    const p = pal(isLight), sp = 'cubic-bezier(0.22,1,0.36,1)', Z = ':is(.ag-pe-ear,.ag-br-pe-star,.ag-br-pe-s1,.ag-br-pe-s2)';
    const R = (s) => `:host([data-pe-dock="right"]) ${s},.ag-pe-root[data-pe-dock="right"] ${s}`;
    const T = (s) => `:host([data-pe-dock="top"]) ${s},.ag-pe-root[data-pe-dock="top"] ${s}`;
    const ps = [`:host([${PE_PAUSE}="1"])`, ':host-context(html[data-ag-cs-win-blur="1"])', ':host-context(html[data-ag-borealis-motion="off"])', ':host-context(html[data-ag-cs-motion="off"])', ':host-context(html[data-ag-cs-perf-mode="performance"])', `.ag-pe-root[${PE_PAUSE}="1"]`].map((x) => `${x} ${Z},${x} .ag-pe-ear::before`).join(',');
    return imp([
      '@keyframes agBrPeBreath{0%,100%{$escale(1);$r999px}50%{$escale(1.045);$r14px}}',
      '@keyframes agBrPeMorph{0%,100%{$r17px 14px 17px 14px;$escale(1)}50%{$r12px 17px 12px 17px;$escale(1.07)}}',
      '@keyframes agBrPeRing{0%,100%{$escale(0.96);$o0.48}50%{$escale(1.16);$o0.9}}',
      '@keyframes agBrPeSpin{0%{$erotate(0deg) scale(1)}50%{$erotate(180deg) scale(0.92)}100%{$erotate(360deg) scale(1)}}',
      '@keyframes agBrPeTwinkle{0%,100%{$o0.45;$escale(0.84)}50%{$o1;$escale(1.22)}}',
      `:host,:host([data-pe-theme]),.ag-pe-root,.ag-pe-root[data-pe-theme]{--ag-prism-pe-bg:${p.sf}$!;--ag-prism-pe-bg2:${p.hi}$!;--ag-prism-pe-sfc:${p.sf}$!;--ag-prism-pe-sheen:none$!;--ag-prism-pe-hov:${p.hv}$!;--ag-prism-pe-sel:${p.wl}$!;--ag-prism-pe-bdr:$t$!;--ag-prism-pe-bds:$t$!;--ag-prism-pe-bdh:$t$!;--ag-prism-pe-crs:$t$!;--ag-prism-pe-shd:${p.e2}$!;--ag-prism-pe-csh:${p.e1}$!;--ag-prism-pe-txt:${p.i1}$!;--ag-prism-pe-sec:${p.i2}$!;--ag-prism-pe-mut:${p.i3}$!}`,
      `${R('.ag-pe-ear-wrap')}{left:calc(100% + 8px)$!;bottom:14px$!;$p0$!;gap:6px$!}${R('.ag-pe-menu')}{left:calc(100% + 48px)}`,
      `${R('.ag-pe-ear')}{position:relative$!;overflow:visible$!;$w34px$!;$h34px$!;min-height:34px$!;$p0$!;$d$q$b${p.sf}$!;$s${p.is}$!;$c${p.i3}$!;$o0.84$!;$ktransform 280ms ${sp},border-radius 280ms ${sp},background-color 180ms,color 180ms,box-shadow 220ms,opacity 180ms$!}`,
      `.ag-pe-ear::before{content:""$!;position:absolute$!;inset:-4px$!;$rinherit$!;$b${p.pa}$!;$o0$!;pointer-events:none$!;z-index:-1$!;$escale(0.86);$kopacity 200ms,transform 280ms ${sp}$!}`,
      `${R('.ag-pe-ear[data-pe-has-draft="1"][data-pe-state="idle"]')}{$o1$!;$b${p.pb}$!;$c${p.pi}$!;$s${p.e1}$!;$aagBrPeBreath 3.6s $g$!}`,
      `${R('.ag-pe-ear:is(:hover,:focus-visible,[aria-expanded="true"])')}{$o1$!;$b${p.pb}$!;$c${p.pi}$!;$r13px$!;$s${p.e2}$!;$etranslate3d(2px,-1px,0) scale(1.07)$!;$anone$!}`,
      '.ag-pe-ear:is(:hover,:focus-visible,[aria-expanded="true"])::before{$o0.72$!;$escale(1.04)$!}',
      `${R('.ag-pe-ear:active')}{$etranslate3d(1px,0,0) scale(0.94)$!;$r16px$!;transition-duration:80ms$!}`,
      `${R('.ag-pe-ear[data-pe-state="running"]')}{$o1$!;$b${p.pb}$!;$c${p.pi}$!;$s${p.e2}$!;$aagBrPeMorph 1.8s $g$!}`,
      '.ag-pe-ear[data-pe-state="running"]::before{$o0.78$!;$aagBrPeRing 1.8s $g$!}',
      `${T('.ag-pe-ear')}{position:relative$!;$h28px$!;$p0 11px$!;$d$q$b${p.sf}$!;$s${p.e1}$!;$c${p.i2}$!;$o0.94$!}`,
      `${T('.ag-pe-ear:is(:hover,[data-pe-has-draft="1"],[data-pe-state="running"])')}{$b${p.pb}$!;$c${p.pi}$!;$o1$!}.ag-pe-undo{$d$q$b${p.sf}$!;$s${p.e1}$!;$c${p.i2}$!}`,
      '.ag-br-pe-star{$w17px$!;$h17px$!;fill:currentColor$!;stroke:none$!;display:block$!;flex:none$!;overflow:visible$!;$anone$!}',
      `.ag-br-pe-s1{transform-origin:10px 10px;$ktransform 300ms ${sp}}.ag-br-pe-s2{transform-origin:15.8px 4.6px;$o0.58;$ktransform 340ms ${sp},opacity 200ms}`,
      '.ag-pe-ear:hover .ag-br-pe-s1{$erotate(14deg) scale(1.06)}.ag-pe-ear:hover .ag-br-pe-s2{$escale(1.24) rotate(-18deg);$o1}',
      '.ag-pe-ear[data-pe-state="running"] .ag-br-pe-s1{$aagBrPeSpin 2.2s cubic-bezier(0.45,0,0.55,1) infinite$!}.ag-pe-ear[data-pe-state="running"] .ag-br-pe-s2{$aagBrPeTwinkle 1.1s $g$!;$o1$!}',
      `.ag-pe-menu,.ag-pe-panel,.ag-pe-toast{$doutline:0$!;$b${p.sf}$!;$f$s${p.e2}$!;$c${p.i1}$!}.ag-pe-menu,.ag-pe-panel{$r16px$!}.ag-pe-mi{$r10px$!;$d}.ag-pe-sep{$o0.12$!}`,
      `.ag-pe-sw{$d$b${p.hi}$!}.ag-pe-sw::after{$b${p.sf}$!;$s0 1px 2px rgba(0,0,0,0.22)$!}.ag-pe-mi[data-on="1"] .ag-pe-sw{$b${p.i1}$!}.ag-pe-mi[data-on="1"] .ag-pe-sw::after{$b${p.cv}$!}`,
      `.ag-pe-preview,.ag-pe-btn,.ag-pe-notice{$d$b${p.wl}$!;$r10px$!;$c${p.i1}$!}.ag-pe-err{$d$b${p.cs}$!;$c${p.cr}$!;$r10px$!}.ag-pe-pri{$d$q$b${p.i1}$!;$c${p.sf}$!;font-weight:600$!}`,
      `${ps}{$anone$!;$knone$!}@media (prefers-reduced-motion:reduce){${Z},.ag-pe-ear::before{$anone$!;$knone$!}}`,
    ]);
  }

  function buildDockCss(isLight) {
    const p = pal(isLight), F = '.prism-fold.swiss-drawer', LT = ':host([data-theme="light"])';
    const h = ':host,:host([data-theme]),:host([data-dark-tone]),:host([data-theme][data-dark-tone]),:host(:not([data-theme="light"])[data-dark-tone])';
    const m = (s) => s.split('|').map((e) => { const i = e.indexOf(':'); const k = e.slice(0, i), v = e.slice(i + 1); return `--${k}:${p[v] ?? v}$!;`; }).join('');
    const vs = '--font-sans:"Google Sans Flex","Google Sans","Inter","Noto Sans SC","PingFang SC","Microsoft YaHei UI",sans-serif$!;--font-mono:"Google Sans Code","JetBrains Mono",ui-monospace,monospace$!;'
      + m('swiss-shell:sh|swiss-canvas:cv|swiss-stage:wl|swiss-stage-inner:sf|swiss-stage-bar:sh|swiss-notice:sf|sw-surf:sf|sw-surf-bd:$t|sw-surf-in:wl|sw-sep:rgba(128,134,150,0.11)|sw-trk:wl|sw-trk-bd:$t|sw-thmb:pk|sw-thmb-bd:$t|sw-thmb-sh:e1|sw-seg-ink:i2|swiss-seam:$t|swiss-baseline:rgba(128,134,150,0.22)|swiss-tick:rgba(128,134,150,0.28)|swiss-tick-major:rgba(128,134,150,0.52)|swiss-cursor:i1|swiss-qpill:hv|swiss-qpill-hover:hf|swiss-signal-off:i3|rail-bg:sh|dock-bg:cv|dock-solid:cv|group-bg:sf|group-hover:hv|recessed:wl|recessed-focus:hi|mod-card-bg:sf|ink-primary:i1|ink-secondary:i2|ink-muted:i3|seg-active-bg:pk|seg-active-ink:i1|seg-active-shadow:e1|switch-track:hi|switch-track-on:i1|switch-thumb:sf|switch-thumb-on:cv|btn-primary-bg:i1|btn-primary-bg-hover:i2|btn-primary-border:$t|btn-primary-ink:sf|rail-active-bg:sa|rail-blade:i1|accent:ac|accent-soft:as|accent-edge:$t|ok:sg|ok-soft:ss|warn:am|warn-soft:ms|hairline:$t|hairline-strong:$t|sheen-opacity:0|prism-top-sheen:none|dock-blur:none|dock-shadow:e3|radius-group:16px|radius-control:10px');
    return imp([
      `${h}{color-scheme:${isLight ? 'light' : 'dark'}$!;${vs}}`,
      `.prism-dock{$b${p.cv}$!;$f-webkit-backdrop-filter:none$!;$dborder-top-left-radius:20px$!;$s${p.e3}$!}`,
      '.prism-dock::before,.rail-btn.is-active::before,.swiss-rail-needle-fly,.dock-subtab-btn.is-active::after,.swiss-flip-line{display:none$!}',
      `.dock-head{$b${p.sh}$!;$d$p12px 16px 10px$!}.head-btn{$r9px$!;$c${p.i2}$!}.head-btn:hover{$b${p.hv}$!;$c${p.i1}$!}`,
      `.dock-search-wrap{$h30px$!;$p0 10px$!;$d$r10px$!;$b${p.sf}$!;$s${p.is}$!}`,
      `.dock-rail{$b${p.sh}$!;$d$p12px 6px 10px$!}.rail-btn{$w36px$!;$h36px$!;$r11px$!;$m0 auto$!;$c${p.i2}$!}.rail-btn:hover{$b${p.hv}$!;$c${p.i1}$!}`,
      `.rail-btn.is-active,${LT} .rail-btn.is-active{$b${p.sa}$!;$c${p.i1}$!;$s${p.is}$!}`,
      `.dock-main{$b${p.cv}$!;scrollbar-width:thin$!;scrollbar-color:${p.rt} $t$!}.dock-main::-webkit-scrollbar{$w5px$!;$h5px$!}.dock-main::-webkit-scrollbar-track{$b$t$!}.dock-main::-webkit-scrollbar-thumb{$b${p.rt}$!;$q}.dock-main::-webkit-scrollbar-thumb:hover{$b${p.i3}$!}`,
      'button:focus:not(:focus-visible),summary:focus:not(:focus-visible){outline:0$!}',
      `:is(.dock-group,.prism-group,.dock-card,.prism-card,.dock-profile-card,.dock-profile-item,.dock-mod-card,.dock-guide-card,.dock-shortcut-row,.dock-modal,.dock-modal-card,.dock-toast,.dock-search-card,.dock-modified-row,.dock-bridge-migrated,.dock-bridge-ready,.dock-bridge-fallback,.dock-tab-ai .dock-subblock,${F}>.prism-fold-body){$b${p.sf}$!;$d$r16px$!;$s${p.is}$!}`,
      '.dock-tab-ai .dock-card,.dock-tab-system :is([data-dock-section="modules-standalone"],[data-dock-section="modules-beta"],[data-dock-section="dlc-extras"]){$b$t$!;$d$n}',
      `${F},.dock-group+${F}{$dmargin-top:8px$!}${F}>.prism-fold-body{$m8px 16px 6px$!}`,
      `${F}>.prism-fold-summary{$m0 16px$!;$p11px 14px$!;$r12px$!;$b${p.sf}$!;$s${p.is}$!;$c${p.i2}$!}${F}>.prism-fold-summary:hover{$b${p.hv}$!;$c${p.i1}$!}`,
      `.dock-subtabs{$d$p8px 16px 4px$!;gap:4px$!}.dock-subtab-btn{$q$p6px 10px$!;$c${p.i2}$!}.dock-subtab-btn.is-active,${LT} .dock-subtab-btn.is-active{$b${p.pk}$!;$c${p.i1}$!;$s${p.e1}$!}`,
      `:is(.seg-group,.prism-seg,.dock-segment,.dock-zoom-bar){$b${p.wl}$!;$d$q$p3px$!;$n}:is(.seg-btn,.prism-seg-btn,.dock-seg-btn,.dock-zoom-btn){$d$q}`,
      `:is(.seg-btn.is-active,.prism-seg-btn.is-active,.prism-seg-btn[data-active="1"],.prism-seg-btn[aria-pressed="true"],.dock-seg-btn.is-active,.dock-zoom-val,.swiss-flip-thumb){$b${p.pk}$!;$d$q$s${p.e1}$!;$c${p.i1}$!}`,
      `:is(.prism-select,.prism-input,.dock-input,.dock-textarea){background-color:${p.wl}$!;$d$r10px$!;$n$c${p.i1}$!}`,
      `:is(.btn-subtle,.dock-btn,.prism-btn-ghost,.dock-dlc-node,.micro-badge,.dock-badge,.dock-badge-subtle,.dock-badge-key){$b${p.wl}$!;$d$q$n$c${p.i1}$!}`,
      `:is(.btn-primary,.dock-btn-primary,.prism-btn-accent){$b${p.i1}$!;$c${p.sf}$!;$d$q$n}:is(.prism-switch,.dock-switch){$d$n$q}`,
      `:is(.swiss-specimen,.swiss-type-plate,.wp-current-strip.swiss-viewfinder){$b${p.wl}$!;$d$r16px$!;$n}.swiss-spec-ide{$b${p.sf}$!;$d$r10px$!;$s${p.e1}$!}`,
      '.swiss-spec-side,.swiss-spec-comp,.swiss-spec-user,.swiss-status-bar,.dock-footer-note,.dock-footer-quiet,.prism-quiet-strip,.dock-mod-dlc-tree{$d}',
      `.wp-strip-meta.swiss-vf-hud,${LT} .wp-strip-meta.swiss-vf-hud,:host([data-theme="light"][data-dark-tone="host"]) .wp-strip-meta.swiss-vf-hud{left:8px$!;right:8px$!;bottom:8px$!;$d$r10px$!;$b${p.sf}$!;$f$s${p.e1}$!}`,
      `.rail-tooltip{$b${p.sf}$!;$d$r10px$!;$s${p.e2}$!;$c${p.i1}$!}.dock-modal-backdrop{$b${p.sc}$!;$f}`,
    ]);
  }

  const cssCache = { light: null, dark: null };
  function getCssBundle(isLight) {
    const k = isLight ? 'light' : 'dark';
    if (!cssCache[k]) cssCache[k] = { pulse: buildPulseCss(isLight), pe: buildPeCss(isLight), dock: buildDockCss(isLight) };
    return cssCache[k];
  }

  function setAttr(el, k, v) {
    if (!el || typeof el.getAttribute !== 'function') return;
    if (v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); }
    else if (el.getAttribute(k) !== null) el.removeAttribute(k);
  }

  const isVis = (el) => !(!el || el.hidden || el.getAttribute?.('hidden') !== null) && !(el.id === 'context-note' && !String(el.textContent || '').trim());

  function buildPeStarSvg(doc) {
    if (typeof doc?.createElementNS !== 'function') return null;
    return run(() => {
      const svg = doc.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('class', 'ag-br-pe-star'); svg.setAttribute('viewBox', '0 0 20 20'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute(OWNED, '1');
      const mkP = (c, d) => { const el = doc.createElementNS(SVG_NS, 'path'); el.setAttribute('class', c); el.setAttribute('d', d); return el; };
      svg.appendChild(mkP('ag-br-pe-s1', 'M10 1.8 C10.9 6.6 13.4 9.1 18.2 10 C13.4 10.9 10.9 13.4 10 18.2 C9.1 13.4 6.6 10.9 1.8 10 C6.6 9.1 9.1 6.6 10 1.8 Z'));
      svg.appendChild(mkP('ag-br-pe-s2', 'M15.8 2.4 C16.05 3.65 16.75 4.35 18 4.6 C16.75 4.85 16.05 5.55 15.8 6.8 C15.55 5.55 14.85 4.85 13.6 4.6 C14.85 4.35 15.55 3.65 15.8 2.4 Z'));
      return svg;
    }) || null;
  }

  function syncBar(host, sr) {
    if (!sr) return;
    const bar = sr.querySelector?.('.bar');
    if (typeof bar?.querySelectorAll === 'function') {
      const chips = Array.from(bar.querySelectorAll('button.chip[data-card], .chip[data-card]'));
      const vis = (c) => !c.hidden && c.getAttribute?.('hidden') === null;
      const pri = chips.find((c) => c.getAttribute?.('data-card') === 'context' && vis(c)) || chips.find(vis) || null;
      setAttr(bar, BAR_MGD, pri ? '1' : '');
      for (const c of chips) setAttr(c, PRI_CHIP, c === pri ? '1' : '');
    }
    if (host) {
      const pctEl = sr.getElementById?.('context-percent') || sr.querySelector?.('#context-percent');
      const pct = parseFloat(String(pctEl?.textContent || '').replace(/[^\d.]/g, ''));
      const crit = host.getAttribute?.('data-pv-crit') === '1' || Boolean(sr.querySelector?.('.pv-bw[data-warn="2"]')) || (Number.isFinite(pct) && pct >= 85);
      const warn = !crit && (Boolean(sr.querySelector?.('.pv-bw[data-warn="1"]')) || (Number.isFinite(pct) && pct >= 70));
      setAttr(host, CTX_LVL, crit ? 'crit' : warn ? 'warn' : '');
    }
  }

  function syncDual(host, sr) {
    syncBar(host, sr);
    const card = sr?.getElementById?.('context-card') || sr?.querySelector?.('#context-card');
    if (!card) return;
    setAttr(card, HAS_BOT, isVis(card.querySelector?.('.pvl-blk[data-pvl-blk="quota"]')) ? '1' : '');
    const cands = ['#context-note', '.ag-pcg-sec', '.pvl-blk[data-pvl-blk="ctx"]', '.pvl-blk[data-pvl-blk="perf"]', '.heading'].map((s) => card.querySelector?.(s)).filter(Boolean);
    const last = cands.find(isVis) || null;
    for (const n of cands) setAttr(n, TOP_LAST, n === last ? '1' : '');
  }

  function clearDual(host, sr) {
    run(() => {
      host?.removeAttribute?.(CTX_LVL);
      sr?.querySelector?.('.bar')?.removeAttribute?.(BAR_MGD);
      sr?.querySelectorAll?.(`[${PRI_CHIP}]`)?.forEach?.((n) => n.removeAttribute(PRI_CHIP));
      (sr?.getElementById?.('context-card') || sr?.querySelector?.('#context-card'))?.removeAttribute?.(HAS_BOT);
      sr?.querySelectorAll?.(`[${TOP_LAST}]`)?.forEach?.((n) => n.removeAttribute(TOP_LAST));
    });
  }

  function computePePaused(doc, forced) {
    if (forced === true || doc?.hidden) return true;
    const h = doc?.documentElement;
    if (typeof h?.getAttribute !== 'function') return false;
    return h.getAttribute('data-ag-cs-win-blur') === '1' || h.getAttribute('data-ag-borealis-motion') === 'off'
      || h.getAttribute('data-ag-cs-motion') === 'off' || h.getAttribute('data-ag-cs-perf-mode') === 'performance';
  }

  function createPrismCompatController(doc) {
    dead = false;
    const styles = new Set(), pObs = new Map(), pTimers = new Map(), roots = new Map(), peRecs = new Map();
    let lastPol = '', suspended = false, pulseN = 0, peN = 0, dockN = 0;

    const clrT = (h) => { const t = pTimers.get(h); if (t) { run(() => root.clearTimeout?.(t)); pTimers.delete(h); } };

    function prune() {
      for (const [h, o] of Array.from(pObs.entries())) if (!h || h.isConnected === false) { run(() => o.disconnect()); pObs.delete(h); clrT(h); }
      for (const [h, sr] of Array.from(roots.entries())) if (!h || h.isConnected === false || h.shadowRoot !== sr) roots.delete(h);
      for (const [h, r] of Array.from(peRecs.entries())) if (!h || h.isConnected === false) { run(() => r.star?.remove?.()); peRecs.delete(h); }
      for (const s of Array.from(styles)) if (!s || s.isConnected === false) styles.delete(s);
    }

    function upsert(box, id, css) {
      if (!box || typeof doc?.createElement !== 'function') return;
      let s = box.getElementById?.(id) || box.querySelector?.(`#${id}`);
      if (!s) { s = doc.createElement('style'); s.id = id; s.setAttribute(OWNED, '1'); box.appendChild(s); }
      else if (box.lastChild !== s) box.appendChild(s);
      if (s.__agCssRef !== css) { if (s.textContent !== css) s.textContent = css; s.__agCssRef = css; }
      styles.add(s);
    }

    function upgradePeIcon(host, target) {
      const btn = target?.querySelector?.('.ag-pe-ear');
      if (!btn) return;
      const cur = btn.querySelector?.('.ag-br-pe-star');
      if (cur) { const r = peRecs.get(host); if (r) r.star = cur; return; }
      const orig = btn.querySelector?.('svg:not(.ag-br-pe-star)'), star = buildPeStarSvg(doc);
      if (!star) return;
      if (orig) { orig.setAttribute(PE_ORIG, '1'); if (orig.style) orig.style.display = 'none'; }
      run(() => { if (btn.firstChild) btn.insertBefore(star, btn.firstChild); else btn.appendChild(star); peRecs.set(host, { star, orig }); });
    }

    function watchPulse(host, sr) {
      if (!sr || pObs.has(host) || typeof root.MutationObserver !== 'function') return;
      let busy = false;
      const flush = () => { pTimers.delete(host); if (dead || busy || host.isConnected === false) return; busy = true; try { syncDual(host, sr); } finally { busy = false; } };
      const obs = new root.MutationObserver(() => {
        if (dead || busy) return;
        if (typeof root.setTimeout !== 'function') { flush(); return; }
        clrT(host);
        const t = root.setTimeout(flush, 80); run(() => t?.unref?.()); pTimers.set(host, t);
      });
      run(() => {
        obs.observe(sr, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'data-pvl', 'data-ag-pulse-vial-mode', 'data-warn'] });
        if (host) obs.observe(host, { attributes: true, attributeFilter: ['data-pv-crit'] });
        pObs.set(host, obs);
      });
    }

    function setSuspended(next) {
      suspended = Boolean(next);
      const paused = computePePaused(doc, suspended);
      for (const h of peRecs.keys()) setAttr(h, PE_PAUSE, paused ? '1' : '');
    }

    function sync(polarity, nextSusp) {
      if (dead || typeof doc?.querySelectorAll !== 'function') return;
      if (typeof nextSusp === 'boolean') suspended = nextSusp;
      prune();
      const isLight = polarity === 'light';
      lastPol = isLight ? 'light' : 'dark';
      const css = getCssBundle(isLight);

      pulseN = 0;
      for (const h of doc.querySelectorAll('#ag-prism-pulse-bar, [data-ag-prism-pulse-bar], [data-ag-pulse-bar="true"]')) {
        const sr = h?.shadowRoot;
        if (!sr || h.isConnected === false) continue;
        upsert(sr, PULSE_ID, css.pulse); syncDual(h, sr); watchPulse(h, sr); roots.set(h, sr); pulseN += 1;
      }

      const pePaused = computePePaused(doc, suspended);
      peN = 0;
      for (const h of doc.querySelectorAll('[data-testid="prism-prompt-enhancer-suite"]')) {
        const tg = h?.shadowRoot || h;
        if (!tg || h?.isConnected === false) continue;
        setAttr(h, PE_PAUSE, pePaused ? '1' : ''); upsert(tg, PE_ID, css.pe); upgradePeIcon(h, tg); peN += 1;
      }

      dockN = 0;
      for (const h of doc.querySelectorAll('[data-testid="ag-prism-dock-host"]')) {
        const sr = h?.shadowRoot;
        if (!sr || h.isConnected === false) continue;
        upsert(sr, DOCK_ID, css.dock); dockN += 1;
      }
      prune();
    }

    function destroy() {
      dead = true; usageBusy = false;
      for (const t of pTimers.values()) run(() => root.clearTimeout?.(t));
      pTimers.clear();
      for (const o of pObs.values()) run(() => o.disconnect());
      pObs.clear();
      for (const [h, sr] of roots.entries()) clearDual(h, sr);
      roots.clear();
      for (const [h, r] of peRecs.entries()) {
        run(() => h?.removeAttribute?.(PE_PAUSE));
        run(() => r.star?.remove?.());
        run(() => { if (r.orig) { r.orig.removeAttribute?.(PE_ORIG); if (r.orig.style) r.orig.style.display = ''; } });
      }
      peRecs.clear();
      for (const s of styles) run(() => s?.remove?.());
      styles.clear();
      pulseN = 0; peN = 0; dockN = 0;
    }

    return {
      sync, setSuspended, destroy,
      getDebugState: () => ({
        polarity: lastPol, suspended, pulseHostsStyled: pulseN, promptEnhancerStyled: peN,
        dockHostsStyled: dockN, injectedStyleCount: styles.size, pulseObservers: pObs.size,
        touchedRoots: roots.size, peIconsUpgraded: peRecs.size,
        cachedPolarities: (cssCache.light ? 1 : 0) + (cssCache.dark ? 1 : 0),
      }),
    };
  }

  mods.prismCompat = { readLiveQuotas, readHomeTelemetry, readRealUsageBreakdown, formatCompactTokens, requestUsageSummary };
  mods.createPrismCompatController = createPrismCompatController;
})(typeof window !== 'undefined' ? window : globalThis);
