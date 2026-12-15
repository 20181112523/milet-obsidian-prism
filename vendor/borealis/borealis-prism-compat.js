(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';
  const PULSE_STYLE_ID = 'ag-br-pulse-ceramic-css';
  const PE_STYLE_ID = 'ag-br-pe-ceramic-css';
  const DOCK_STYLE_ID = 'ag-br-dock-ceramic-css';
  const TOP_LAST_ATTR = 'data-br-top-last';
  const HAS_BOT_ATTR = 'data-br-has-bot';
  const Q_CLAUDE_RE = /claude|anthropic|gpt|openai/i;
  const Q_GEMINI_RE = /gemini|google|neon|carbon|hydrogen|argon|orchestrator|wtu/i;

  function parseResetMs(raw) {
    if (typeof raw === 'number' && Number.isFinite(raw)) return raw > 1e11 ? raw : raw * 1e3;
    if (typeof raw === 'string' && raw.trim()) {
      const parsed = Date.parse(raw);
      return Number.isFinite(parsed) ? parsed : NaN;
    }
    return NaN;
  }

  function formatEta(raw) {
    const ms = parseResetMs(raw);
    if (!Number.isFinite(ms)) return '';
    const diff = ms - Date.now();
    if (diff <= 0) return '';
    const sec = Math.max(1, Math.round(diff / 1000));
    const days = Math.floor(sec / 86400);
    const hrs = Math.floor((sec % 86400) / 3600);
    const mins = Math.max(1, Math.floor((sec % 3600) / 60));
    if (days > 0) return `${days}d${hrs}h`;
    if (hrs > 0) return `${hrs}h${Math.floor((sec % 3600) / 60)}m`;
    return `${mins}m`;
  }

  function parseQuotaWindow(bucket) {
    if (!bucket || typeof bucket !== 'object' || bucket.available === false || bucket.disabled) return null;
    const resetRaw = bucket.resetAt ?? bucket.resetTime;
    const resetMs = parseResetMs(resetRaw);
    if (bucket.expired || (Number.isFinite(resetMs) && resetMs <= Date.now())) {
      return { pct: 100, eta: '' };
    }
    const rawFrac = Number(bucket.remaining ?? bucket.remainingFraction);
    if (!Number.isFinite(rawFrac)) return null;
    const frac = Math.max(0, Math.min(1, rawFrac > 1 && rawFrac <= 100 ? rawFrac / 100 : rawFrac));
    return { pct: Math.round(frac * 100), eta: formatEta(resetRaw) };
  }

  function classifyQuotaGroup(group) {
    if (!group || typeof group !== 'object') return 'other';
    const uc = root.__agCsUsageCore;
    if (uc && typeof uc.quotaGroupKind === 'function') {
      try {
        const k = String(uc.quotaGroupKind(group) || '').toLowerCase();
        if (k === 'claude' || k === 'partner' || k === 'gpt') return 'partner';
        if (k === 'gemini') return 'gemini';
      } catch {}
    }
    const w = group.windows;
    const text = [
      group.id, group.groupId, group.name, group.label, group.displayName,
      group.description, w?.['5h']?.id || group.fiveHour?.id, w?.weekly?.id || group.weekly?.id,
    ].filter(Boolean).join(' ');
    if (Q_CLAUDE_RE.test(text)) return 'partner';
    if (Q_GEMINI_RE.test(text)) return 'gemini';
    return 'other';
  }

  function findLatestTelemetrySnapshot(anchor) {
    const tel = root.__agPrismTelemetry;
    if (tel && typeof tel === 'object') {
      try {
        if (anchor && typeof tel.getBarForView === 'function' && typeof tel.getSnapshotForBar === 'function') {
          const bar = tel.getBarForView(anchor);
          const snap = tel.getSnapshotForBar(bar || anchor);
          if (snap && Array.isArray(snap.groups) && snap.groups.length > 0) return snap;
        }
      } catch {}
      try {
        if (typeof tel.getLatestSnapshot === 'function') {
          const snap = tel.getLatestSnapshot();
          if (snap && Array.isArray(snap.groups) && snap.groups.length > 0) return snap;
        }
      } catch {}
    }
    const lastMap = root.__agPrismMetricsLast;
    if (lastMap && typeof lastMap.values === 'function') {
      let bestSnap = null;
      let bestAt = -1;
      try {
        for (const entry of lastMap.values()) {
          const snap = entry && typeof entry === 'object' ? (entry.snap || entry) : null;
          if (!snap || !Array.isArray(snap.groups) || snap.groups.length === 0) continue;
          const at = Number(entry.at || snap.at || 0);
          if (at >= bestAt) {
            bestAt = at;
            bestSnap = snap;
          }
        }
      } catch {}
      if (bestSnap) return bestSnap;
    }
    return null;
  }

  function summarizePool(group) {
    if (!group) return null;
    const w5 = parseQuotaWindow(group.windows?.['5h'] || group.fiveHour);
    const wW = parseQuotaWindow(group.windows?.weekly || group.weekly);
    if (!w5 && !wW) return null;
    const parts = [];
    if (w5) parts.push(`5h ${w5.pct}%${w5.eta ? ` (${w5.eta})` : ''}`);
    if (wW) parts.push(`周 ${wW.pct}%`);
    const primaryPct = w5 ? w5.pct : wW.pct;
    return {
      pct: primaryPct,
      pct5h: w5 ? w5.pct : null,
      eta5h: w5 ? w5.eta : '',
      pctWeek: wW ? wW.pct : null,
      etaWeek: wW ? wW.eta : '',
      text: parts.join(' · '),
    };
  }

  function readLiveQuotas(anchor) {
    const snap = findLatestTelemetrySnapshot(anchor);
    if (!snap || !Array.isArray(snap.groups)) return { gemini: null, partner: null };
    let geminiGroup = null;
    let partnerGroup = null;
    for (let i = 0; i < snap.groups.length; i += 1) {
      const g = snap.groups[i];
      const kind = classifyQuotaGroup(g);
      if (kind === 'gemini' && !geminiGroup) geminiGroup = g;
      else if (kind === 'partner' && !partnerGroup) partnerGroup = g;
    }
    return {
      gemini: summarizePool(geminiGroup),
      partner: summarizePool(partnerGroup),
    };
  }

  function formatCompactTokens(n) {
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace(/\.?0+$/, '')}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`;
    if (n >= 1e3) return `${Math.round(n / 1e3)}K`;
    return String(Math.round(n));
  }

  function sumRecordTokens(record) {
    if (!record || typeof record !== 'object') return 0;
    if (Number.isFinite(record.totalTokens) && record.totalTokens > 0) return record.totalTokens;
    if (record.totals && Number.isFinite(record.totals.totalTokens) && record.totals.totalTokens > 0) {
      return record.totals.totalTokens;
    }
    const days = record.days;
    if (!days || typeof days !== 'object') return 0;
    let sum = 0;
    for (const day of Object.values(days)) {
      if (!day || typeof day !== 'object') continue;
      if (Number.isFinite(day.totalTokens)) {
        sum += Math.max(0, day.totalTokens);
      } else {
        sum += Math.max(0, Number(day.inputTokens) || 0)
          + Math.max(0, Number(day.outputTokens) || 0)
          + Math.max(0, Number(day.cacheReadTokens) || 0)
          + Math.max(0, Number(day.cacheWriteTokens) || 0);
      }
    }
    return sum;
  }

  function accumulateRecordBreakdown(rawItem, dailyMap, modelMap) {
    const record = rawItem?.record || rawItem;
    if (!record || typeof record !== 'object') return { tokens: 0, input: 0, cacheRead: 0 };
    let tokens = 0;
    let input = 0;
    let cacheRead = 0;
    const days = record.days;
    if (days && typeof days === 'object') {
      for (const [dayKey, day] of Object.entries(days)) {
        if (!day || typeof day !== 'object') continue;
        const inp = Math.max(0, Number(day.inputTokens) || 0);
        const out = Math.max(0, Number(day.outputTokens) || 0);
        const cr = Math.max(0, Number(day.cacheReadTokens) || 0);
        const cw = Math.max(0, Number(day.cacheWriteTokens) || 0);
        const dTok = Number.isFinite(day.totalTokens) ? Math.max(0, day.totalTokens) : (inp + out + cr + cw);
        tokens += dTok;
        input += inp;
        cacheRead += cr;
        if (/^\d{4}-\d{2}-\d{2}/.test(dayKey)) {
          const k = dayKey.slice(0, 10);
          const cur = dailyMap.get(k) || { sessions: 0, tokens: 0, input: 0, cacheRead: 0 };
          cur.sessions += 1;
          cur.tokens += dTok;
          cur.input += inp;
          cur.cacheRead += cr;
          dailyMap.set(k, cur);
        }
      }
    } else {
      tokens = sumRecordTokens(record);
      input = Math.max(0, Number(record.totals?.inputTokens ?? record.inputTokens) || 0);
      cacheRead = Math.max(0, Number(record.totals?.cacheReadTokens ?? record.cacheReadTokens) || 0);
    }
    const models = record.models || record.byModel || record.totals?.models;
    if (models && typeof models === 'object') {
      for (const [mName, mVal] of Object.entries(models)) {
        const clean = String(mName || '').trim();
        if (!clean) continue;
        const mTok = typeof mVal === 'number'
          ? Math.max(0, mVal)
          : Math.max(0, Number(mVal?.totalTokens) || ((Number(mVal?.inputTokens) || 0) + (Number(mVal?.outputTokens) || 0) + (Number(mVal?.cacheReadTokens) || 0)));
        if (mTok > 0) modelMap.set(clean, (modelMap.get(clean) || 0) + mTok);
      }
    } else if (tokens > 0) {
      const mName = String(record.model || record.lastModel || rawItem?.model || '').trim();
      if (mName) modelMap.set(mName, (modelMap.get(mName) || 0) + tokens);
    }
    return { tokens, input, cacheRead };
  }

  let usageCache = null;
  let usageFetchedAt = 0;
  let usageInFlight = false;
  let compatDestroyed = false;

  function requestUsageSummary(onReady) {
    if (compatDestroyed || usageInFlight) return;
    const now = Date.now();
    if (usageCache && now - usageFetchedAt < 60000) return;
    const bridge = root.__agPrismUsageBridge;
    if (!bridge || typeof bridge.listSummaries !== 'function') return;
    if (typeof bridge.isOnline === 'function' && !bridge.isOnline()) return;
    usageInFlight = true;
    try {
      Promise.resolve(bridge.listSummaries(10000)).then((res) => {
        usageInFlight = false;
        if (compatDestroyed || !res || res.ok === false || res.offline || res.timeout || res.disposed) return;
        const records = Array.isArray(res.records) ? res.records : [];
        const summaries = Array.isArray(res.summaries) ? res.summaries : [];
        const dailyMap = new Map();
        const modelMap = new Map();
        let totalTokens = 0;
        let totalInput = 0;
        let totalCacheRead = 0;
        for (let i = 0; i < records.length; i += 1) {
          const part = accumulateRecordBreakdown(records[i], dailyMap, modelMap);
          totalTokens += part.tokens;
          totalInput += part.input;
          totalCacheRead += part.cacheRead;
        }
        const sessions = summaries.length > 0 ? summaries.length : records.length;
        const cacheDenom = totalInput + totalCacheRead;
        const cachePct = cacheDenom > 0 ? Math.round((totalCacheRead / cacheDenom) * 100) : null;
        const models = Array.from(modelMap.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([name, tok]) => ({ name, tokens: tok }));
        if (sessions > 0 || totalTokens > 0) {
          usageCache = { sessions, totalTokens, cachePct, dailyMap, models };
          usageFetchedAt = Date.now();
          if (typeof onReady === 'function') {
            try { onReady(usageCache); } catch {}
          }
        }
      }).catch(() => {
        usageInFlight = false;
      });
    } catch {
      usageInFlight = false;
    }
  }

  function readRealUsageBreakdown() {
    return usageCache;
  }

  function readHomeTelemetry() {
    const quotas = readLiveQuotas(null);
    const segments = [];
    if (quotas.gemini) {
      segments.push({ dot: 'is-cobalt', label: 'Gemini', value: `${quotas.gemini.pct}%` });
    }
    if (quotas.partner) {
      segments.push({ dot: 'is-sage', label: 'Claude/GPT', value: `${quotas.partner.pct}%` });
    }
    if (usageCache && (usageCache.sessions > 0 || usageCache.totalTokens > 0)) {
      if (segments.length > 0) segments.push({ sep: true });
      const tok = formatCompactTokens(usageCache.totalTokens);
      if (usageCache.sessions > 0 && tok) {
        segments.push({ dot: '', label: `${usageCache.sessions} 会话`, value: tok });
      } else if (usageCache.sessions > 0) {
        segments.push({ dot: '', label: '会话', value: String(usageCache.sessions) });
      } else if (tok) {
        segments.push({ dot: '', label: 'Tokens', value: tok });
      }
    }
    return { quotas, usage: usageCache, segments };
  }

  /* 100% Pure-ASCII Shadow DOM CSS Builders (0 :has, 0 1px borders, 0 backdrop-filter) */
  function pal(L) {
    return L
      ? {
        sh: '#eff0f3', cv: '#fafafc', sf: '#ffffff', wl: '#f1f3f7', hi: '#eff1f5', hv: '#e5e8ef',
        hf: 'rgba(136,138,146,0.095)', pk: '#ffffff', sa: '#ffffff',
        i1: '#18191c', i2: '#5a5e69', i3: '#8c919e',
        ac: '#246bfd', as: 'rgba(36,107,253,0.10)', sg: '#249a64', ss: 'rgba(36,154,100,0.11)',
        am: '#d98218', ms: 'rgba(217,130,24,0.12)', cr: '#d93846', cs: 'rgba(217,56,70,0.10)',
        ri: '#5a5e69', rt: 'rgba(24,25,28,0.12)', bf: '#18191c', bt: 'rgba(24,25,28,0.085)',
        ht: 'repeating-linear-gradient(-45deg,rgba(255,255,255,0.26) 0 3px,transparent 3px 6px)',
        is: '0 2px 12px -4px rgba(24,25,28,0.065),0 1px 3px rgba(24,25,28,0.035)',
        e1: '0 4px 14px -4px rgba(22,26,36,0.095),0 1px 3px rgba(22,26,36,0.055)',
        e2: '0 14px 36px -10px rgba(22,26,36,0.145),0 3px 10px -2px rgba(22,26,36,0.075),0 0 0 1px rgba(22,26,36,0.035)',
        e3: '0 22px 50px -12px rgba(22,26,36,0.195),0 5px 14px -2px rgba(22,26,36,0.095),0 0 0 1px rgba(22,26,36,0.045)',
        dd: 'drop-shadow(0 16px 28px rgba(22,26,36,0.16)) drop-shadow(0 3px 8px rgba(22,26,36,0.08))',
        sc: 'rgba(18,22,32,0.34)',
      }
      : {
        sh: '#131315', cv: '#1a1a1d', sf: '#222328', wl: '#17181c', hi: '#2c2e36', hv: '#292b32',
        hf: 'rgba(255,255,255,0.065)', pk: '#2c2e36', sa: '#24252b',
        i1: '#f2f3f5', i2: '#a0a3ac', i3: '#6c707a',
        ac: '#5b9bff', as: 'rgba(91,155,255,0.16)', sg: '#52c48a', ss: 'rgba(82,196,138,0.14)',
        am: '#e3a74f', ms: 'rgba(227,167,79,0.15)', cr: '#ec8a94', cs: 'rgba(236,138,148,0.14)',
        ri: '#a0a3ac', rt: 'rgba(242,243,245,0.15)', bf: '#e4e6ec', bt: 'rgba(255,255,255,0.09)',
        ht: 'repeating-linear-gradient(-45deg,rgba(24,25,28,0.24) 0 3px,transparent 3px 6px)',
        is: '0 2px 10px rgba(0,0,0,0.24),0 1px 2px rgba(0,0,0,0.16)',
        e1: '0 6px 18px -6px rgba(0,0,0,0.42),0 2px 5px -1px rgba(0,0,0,0.24)',
        e2: '0 14px 36px -10px rgba(0,0,0,0.52),0 3px 10px -2px rgba(0,0,0,0.28)',
        e3: '0 22px 50px -12px rgba(0,0,0,0.64),0 5px 14px -2px rgba(0,0,0,0.34)',
        dd: 'drop-shadow(0 18px 30px rgba(0,0,0,0.58)) drop-shadow(0 4px 10px rgba(0,0,0,0.34))',
        sc: 'rgba(8,9,12,0.62)',
      };
  }

  function buildPulseCeramicCss(isLight) {
    const p = pal(isLight);
    return [
      `:host{--ch:${p.i2}!important;--mu:${p.i3}!important;--f:${p.i1}!important;--lb:${p.i2}!important;--card:${p.sf}!important;--bg:${p.sf}!important;--ct:${p.wl}!important;--b:transparent!important;--d:transparent!important;--ac:${p.bf}!important;--pv-tint:${p.bf}!important;--g0:${p.bf}!important;font-family:"Google Sans Flex","Google Sans","Inter",sans-serif!important}`,
      `:host([data-t~="4"]){--pv-tint:${p.am}!important;--g0:${p.am}!important}`,
      `:host([data-t~="5"]){--pv-tint:${p.cr}!important;--g0:${p.cr}!important}`,
      '.bar>:is([data-card="five"],[data-card="week"],[data-card="cache"],[data-card="speed"],[data-card="ttft"],.dot),.pv-rail,.pv-btn,:is(.card,#context-card,#context-card[data-pvl="1"])[hidden],#context-card[data-pvl="1"] .pvl-blk[data-pvl-blk="quota"][hidden]{display:none!important}',
      '.bar>[data-card="context"]::before{content:none!important;display:none!important}',
      `.bar>[data-card="context"]{margin-left:0!important;height:28px!important;padding:0 9px!important;gap:6px!important;border:0!important;border-radius:999px!important;background:transparent!important;color:${p.i2}!important;font-weight:560!important;box-shadow:none!important}`,
      `.bar>[data-card="context"]:is(:hover,[aria-expanded="true"]){background:${p.hv}!important;color:${p.i1}!important}`,
      `:host([data-t~="5"]) [data-card="context"]{background:${p.cs}!important;color:${p.cr}!important;border:0!important;box-shadow:none!important}`,
      `.bar>[data-card="context"] #context-ring{display:inline-block!important;position:relative!important;width:14px!important;height:14px!important;flex:none!important;border-radius:50%!important;overflow:hidden!important;box-shadow:none!important;animation:none!important;background:conic-gradient(${p.ri} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)!important}`,
      `:host([data-t~="4"]) .bar>[data-card="context"] #context-ring{background:conic-gradient(${p.am} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)!important}`,
      `:host([data-t~="5"]) .bar>[data-card="context"] #context-ring{background:conic-gradient(${p.cr} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)!important}`,
      `.bar>[data-card="context"] #context-ring::after{content:""!important;position:absolute!important;inset:2.6px!important;width:auto!important;height:auto!important;border-radius:50%!important;background:${p.sf}!important;box-shadow:none!important}`,
      `.bar>[data-card="context"]:is(:hover,[aria-expanded="true"]) #context-ring::after{background:${p.hv}!important}`,
      `:host([data-t~="5"]) .bar>[data-card="context"] #context-ring::after{background:${p.cs}!important}`,
      `.card,#context-card:not([data-pvl="1"]),#usage-dashboard,.ud-card,.pvl-leg-tip{background:${p.sf}!important;backdrop-filter:none!important;border:0!important;outline:0!important;border-radius:20px!important;box-shadow:${p.e3}!important;color:${p.i1}!important}`,
      '#context-card:not([data-pvl="1"]){padding:13px 15px!important;width:min(296px,calc(100vw - 24px))!important;min-height:0!important}',
      `:is(#context-card[data-pvl="1"],#context-card[data-pvl="1"][data-ag-pulse-vial-mode="vial"],#context-card[data-pvl="1"][data-ag-pulse-vial-mode="bar"]):not([hidden]){display:flex!important;flex-direction:column!important;gap:0!important;width:min(296px,calc(100vw - 24px))!important;min-height:0!important;padding:0!important;background:transparent!important;border:0!important;outline:0!important;border-radius:20px!important;box-shadow:none!important;backdrop-filter:none!important;filter:${p.dd}!important;color:${p.i1}!important}`,
      '#context-card[data-pvl="1"] .pvl-deck{display:contents!important}',
      `#context-card[data-pvl="1"] .heading{order:1!important;margin:0!important;padding:12px 14px 8px!important;background:${p.sf}!important;border-radius:20px 20px 0 0!important;color:${p.i1}!important}`,
      `#context-card[data-pvl="1"] :is(.pvl-blk[data-pvl-blk="perf"],.pvl-blk[data-pvl-blk="ctx"]){margin:0!important;padding:0 14px 10px!important;background:${p.sf}!important;border-radius:0!important}`,
      '#context-card[data-pvl="1"] .pvl-blk[data-pvl-blk="perf"]{order:2!important}#context-card[data-pvl="1"] .pvl-blk[data-pvl-blk="ctx"]{order:3!important}',
      `#context-card[data-pvl="1"] .ag-pcg-sec{order:4!important;margin:0!important;padding:2px 14px 10px!important;background:${p.sf}!important;border:0!important;border-radius:0!important;color:${p.i2}!important}`,
      `#context-card[data-pvl="1"] #context-note{order:5!important;margin:0!important;padding:0 14px 10px!important;background:${p.sf}!important;border-radius:0!important;color:${p.i3}!important}`,
      `#context-card[data-pvl="1"][${HAS_BOT_ATTR}="1"] [${TOP_LAST_ATTR}="1"]{border-radius:0 0 10px 10px!important;padding-bottom:13px!important}`,
      `#context-card[data-pvl="1"]:not([${HAS_BOT_ATTR}="1"]) [${TOP_LAST_ATTR}="1"]{border-radius:0 0 20px 20px!important;padding-bottom:14px!important}`,
      `#context-card[data-pvl="1"] .pvl-blk[data-pvl-blk="quota"]{order:10!important;margin:5px 0 0!important;padding:12px 14px 13px!important;background:${p.sf}!important;border-radius:10px 10px 20px 20px!important}`,
      `.pvl-kpis,.pv-well,.ud-kpi,.pv-qsw{background:${p.wl}!important;border:0!important;border-radius:12px!important;box-shadow:none!important}`,
      '.pvl-kpi~.pvl-kpi,.pvl-blk[data-sep="1"],.pv-qt{border:0!important;border-color:transparent!important}',
      `.pvl-gear-btn,.pv-qbtn,.pv-cmp,.ud-tab{background:${p.wl}!important;border:0!important;border-radius:9px!important;color:${p.i2}!important;box-shadow:none!important}`,
      `.pvl-gear-btn:hover,.pv-qbtn:hover,.pv-cmp:hover,.ud-tab:hover,.ud-tab[aria-selected="true"]{background:${p.hv}!important;color:${p.i1}!important}`,
      `.pv-qbtn:is([aria-pressed="true"],[aria-selected="true"],[data-active="1"]),.ag-pcg-seg [aria-pressed="true"]{background:${p.pk}!important;color:${p.i1}!important;border:0!important;box-shadow:${p.e1}!important;font-weight:600!important}`,
      `.pvl-blk[data-pvl-drag="1"]{background:${p.sf}!important;border:0!important;box-shadow:${p.e3}!important;border-radius:14px!important}`,
      `.track,.pv-trk,.pv-cb{background:${p.bt}!important;border:0!important;border-radius:999px!important;overflow:hidden!important}`,
      `.pv-cb>i,.track>i{background:${p.ht},linear-gradient(90deg,var(--g0,${p.bf}),var(--pv-tint,${p.bf}))!important;border-radius:999px!important}`,
      `.ag-pcg-lbl{color:${p.i1}!important;font-weight:600!important}`,
      `.ag-pcg-st{background:${p.wl}!important;color:${p.i2}!important;border:0!important;border-radius:7px!important}`,
      `.ag-pcg-st[data-tone="ok"]{background:${p.ss}!important;color:${p.sg}!important}.ag-pcg-st[data-tone="warn"]{background:${p.ms}!important;color:${p.am}!important}.ag-pcg-st[data-tone="err"]{background:${p.cs}!important;color:${p.cr}!important}`,
      `.ag-pcg-seg{background:${p.wl}!important;border:0!important;border-radius:999px!important;padding:3px!important;gap:2px!important}`,
      `.ag-pcg-btn{border:0!important;border-radius:999px!important;color:${p.i2}!important}.ag-pcg-btn:hover{background:${p.hv}!important;color:${p.i1}!important}`,
      `.ag-pcg-act-btn{background:${p.wl}!important;color:${p.i1}!important;border:0!important;border-radius:999px!important;font-weight:550!important}.ag-pcg-act-btn:hover:not(:disabled){background:${p.hv}!important}`,
    ].join('');
  }

  function buildPromptEnhancerCeramicCss(isLight) {
    const p = pal(isLight);
    return [
      `:host,:host([data-pe-theme]),.ag-pe-root,.ag-pe-root[data-pe-theme]{--ag-prism-pe-bg:${p.sf}!important;--ag-prism-pe-bg2:${p.hi}!important;--ag-prism-pe-sfc:${p.sf}!important;--ag-prism-pe-sheen:none!important;--ag-prism-pe-hov:${p.hv}!important;--ag-prism-pe-sel:${p.wl}!important;--ag-prism-pe-bdr:transparent!important;--ag-prism-pe-bds:transparent!important;--ag-prism-pe-bdh:transparent!important;--ag-prism-pe-crs:transparent!important;--ag-prism-pe-shd:${p.e2}!important;--ag-prism-pe-csh:${p.e1}!important;--ag-prism-pe-txt:${p.i1}!important;--ag-prism-pe-sec:${p.i2}!important;--ag-prism-pe-mut:${p.i3}!important}`,
      `:host([data-pe-dock="right"]) .ag-pe-ear,.ag-pe-root[data-pe-dock="right"] .ag-pe-ear{width:22px!important;min-height:32px!important;border:0!important;border-radius:0 10px 10px 0!important;background:${p.wl}!important;box-shadow:none!important;color:${p.i3}!important;opacity:0.54!important;transition:opacity 160ms ease,background-color 160ms ease,color 160ms ease,box-shadow 180ms ease!important}`,
      `:host([data-pe-dock="right"]) .ag-pe-ear:is(:hover,:focus-visible,[aria-expanded="true"],[data-pe-has-draft="1"]),.ag-pe-root[data-pe-dock="right"] .ag-pe-ear:is(:hover,:focus-visible,[aria-expanded="true"],[data-pe-has-draft="1"]){opacity:0.96!important;background:${p.hv}!important;color:${p.i1}!important;box-shadow:${p.e1}!important;border:0!important}`,
      `:host([data-pe-dock="top"]) .ag-pe-ear,.ag-pe-root[data-pe-dock="top"] .ag-pe-ear,.ag-pe-undo{border:0!important;border-radius:999px!important;background:${p.sf}!important;box-shadow:${p.e1}!important;color:${p.i2}!important}`,
      `.ag-pe-menu,.ag-pe-panel,.ag-pe-toast{border:0!important;outline:0!important;background:${p.sf}!important;backdrop-filter:none!important;box-shadow:${p.e2}!important;color:${p.i1}!important}`,
      '.ag-pe-menu,.ag-pe-panel{border-radius:16px!important}.ag-pe-mi{border-radius:10px!important;border:0!important}.ag-pe-sep{opacity:0.12!important}',
      `.ag-pe-sw{border:0!important;background:${p.hi}!important}.ag-pe-sw::after{background:${p.sf}!important;box-shadow:0 1px 2px rgba(0,0,0,0.22)!important}`,
      `.ag-pe-mi[data-on="1"] .ag-pe-sw{background:${p.i1}!important}.ag-pe-mi[data-on="1"] .ag-pe-sw::after{background:${p.cv}!important}`,
      `.ag-pe-preview,.ag-pe-btn,.ag-pe-notice{border:0!important;background:${p.wl}!important;border-radius:10px!important;color:${p.i1}!important}`,
      `.ag-pe-err{border:0!important;background:${p.cs}!important;color:${p.cr}!important;border-radius:10px!important}`,
      `.ag-pe-pri{border:0!important;border-radius:999px!important;background:${p.i1}!important;color:${p.sf}!important;font-weight:600!important}`,
    ].join('');
  }

  function buildDockCeramicCss(isLight) {
    const p = pal(isLight);
    const h = ':host,:host([data-theme]),:host([data-dark-tone]),:host([data-theme][data-dark-tone]),:host(:not([data-theme="light"])[data-dark-tone])';
    return [
      `${h}{color-scheme:${isLight ? 'light' : 'dark'}!important;--font-sans:"Google Sans Flex","Google Sans","Inter","Noto Sans SC","PingFang SC","Microsoft YaHei UI",sans-serif!important;--font-mono:"Google Sans Code","JetBrains Mono",ui-monospace,monospace!important;--swiss-shell:${p.sh}!important;--swiss-canvas:${p.cv}!important;--swiss-stage:${p.wl}!important;--swiss-stage-inner:${p.sf}!important;--swiss-stage-bar:${p.sh}!important;--swiss-notice:${p.sf}!important;--sw-surf:${p.sf}!important;--sw-surf-bd:transparent!important;--sw-surf-in:${p.wl}!important;--sw-sep:rgba(128,134,150,0.11)!important;--sw-trk:${p.wl}!important;--sw-trk-bd:transparent!important;--sw-thmb:${p.pk}!important;--sw-thmb-bd:transparent!important;--sw-thmb-sh:${p.e1}!important;--sw-seg-ink:${p.i2}!important;--swiss-seam:transparent!important;--swiss-baseline:rgba(128,134,150,0.22)!important;--swiss-tick:rgba(128,134,150,0.28)!important;--swiss-tick-major:rgba(128,134,150,0.52)!important;--swiss-cursor:${p.i1}!important;--swiss-qpill:${p.hv}!important;--swiss-qpill-hover:${p.hf}!important;--swiss-signal-off:${p.i3}!important;--rail-bg:${p.sh}!important;--dock-bg:${p.cv}!important;--dock-solid:${p.cv}!important;--group-bg:${p.sf}!important;--group-hover:${p.hv}!important;--recessed:${p.wl}!important;--recessed-focus:${p.hi}!important;--mod-card-bg:${p.sf}!important;--ink-primary:${p.i1}!important;--ink-secondary:${p.i2}!important;--ink-muted:${p.i3}!important;--seg-active-bg:${p.pk}!important;--seg-active-ink:${p.i1}!important;--seg-active-shadow:${p.e1}!important;--switch-track:${p.hi}!important;--switch-track-on:${p.i1}!important;--switch-thumb:${p.sf}!important;--switch-thumb-on:${p.cv}!important;--btn-primary-bg:${p.i1}!important;--btn-primary-bg-hover:${p.i2}!important;--btn-primary-border:transparent!important;--btn-primary-ink:${p.sf}!important;--rail-active-bg:${p.sa}!important;--rail-blade:${p.i1}!important;--accent:${p.ac}!important;--accent-soft:${p.as}!important;--accent-edge:transparent!important;--ok:${p.sg}!important;--ok-soft:${p.ss}!important;--warn:${p.am}!important;--warn-soft:${p.ms}!important;--hairline:transparent!important;--hairline-strong:transparent!important;--sheen-opacity:0!important;--prism-top-sheen:none!important;--dock-blur:none!important;--dock-shadow:${p.e3}!important;--radius-group:16px!important;--radius-control:10px!important}`,
      `.prism-dock{background:${p.cv}!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;border:0!important;border-top-left-radius:20px!important;box-shadow:${p.e3}!important}`,
      '.prism-dock::before,.rail-btn.is-active::before,.swiss-rail-needle-fly,.dock-subtab-btn.is-active::after,.swiss-flip-line{display:none!important}',
      `.dock-head{background:${p.sh}!important;border:0!important;padding:12px 16px 10px!important}.head-btn{border-radius:9px!important;color:${p.i2}!important}.head-btn:hover{background:${p.hv}!important;color:${p.i1}!important}`,
      `.dock-search-wrap{height:30px!important;padding:0 10px!important;border:0!important;border-radius:10px!important;background:${p.sf}!important;box-shadow:${p.is}!important}`,
      `.dock-rail{background:${p.sh}!important;border:0!important;padding:12px 6px 10px!important}.rail-btn{width:36px!important;height:36px!important;border-radius:11px!important;margin:0 auto!important;color:${p.i2}!important}.rail-btn:hover{background:${p.hv}!important;color:${p.i1}!important}`,
      `.rail-btn.is-active,:host([data-theme="light"]) .rail-btn.is-active{background:${p.sa}!important;color:${p.i1}!important;box-shadow:${p.is}!important}`,
      `.dock-main{background:${p.cv}!important}`,
      `:is(.dock-group,.prism-group,.dock-card,.prism-card,.dock-profile-card,.dock-profile-item,.dock-mod-card,.dock-guide-card,.dock-shortcut-row,.dock-modal,.dock-modal-card,.dock-toast,.dock-search-card,.dock-modified-row,.dock-bridge-migrated,.dock-bridge-ready,.dock-bridge-fallback,.dock-tab-ai .dock-subblock,.prism-fold.swiss-drawer>.prism-fold-body){background:${p.sf}!important;border:0!important;border-radius:16px!important;box-shadow:${p.is}!important}`,
      '.dock-tab-ai .dock-card,.dock-tab-system :is([data-dock-section="modules-standalone"],[data-dock-section="modules-beta"],[data-dock-section="dlc-extras"]){background:transparent!important;border:0!important;box-shadow:none!important}',
      '.prism-fold.swiss-drawer,.dock-group+.prism-fold.swiss-drawer{border:0!important;margin-top:8px!important}.prism-fold.swiss-drawer>.prism-fold-body{margin:8px 16px 6px!important}',
      `.prism-fold.swiss-drawer>.prism-fold-summary{margin:0 16px!important;padding:11px 14px!important;border-radius:12px!important;background:${p.sf}!important;box-shadow:${p.is}!important;color:${p.i2}!important}.prism-fold.swiss-drawer>.prism-fold-summary:hover{background:${p.hv}!important;color:${p.i1}!important}`,
      `.dock-subtabs{border:0!important;padding:8px 16px 4px!important;gap:4px!important}.dock-subtab-btn{border-radius:999px!important;padding:6px 10px!important;color:${p.i2}!important}.dock-subtab-btn.is-active,:host([data-theme="light"]) .dock-subtab-btn.is-active{background:${p.pk}!important;color:${p.i1}!important;box-shadow:${p.e1}!important}`,
      `:is(.seg-group,.prism-seg,.dock-segment,.dock-zoom-bar){background:${p.wl}!important;border:0!important;border-radius:999px!important;padding:3px!important;box-shadow:none!important}:is(.seg-btn,.prism-seg-btn,.dock-seg-btn,.dock-zoom-btn){border:0!important;border-radius:999px!important}`,
      `:is(.seg-btn.is-active,.prism-seg-btn.is-active,.prism-seg-btn[data-active="1"],.prism-seg-btn[aria-pressed="true"],.dock-seg-btn.is-active,.dock-zoom-val,.swiss-flip-thumb){background:${p.pk}!important;border:0!important;border-radius:999px!important;box-shadow:${p.e1}!important;color:${p.i1}!important}`,
      `:is(.prism-select,.prism-input,.dock-input,.dock-textarea){background-color:${p.wl}!important;border:0!important;border-radius:10px!important;box-shadow:none!important;color:${p.i1}!important}`,
      `:is(.btn-subtle,.dock-btn,.prism-btn-ghost,.dock-dlc-node,.micro-badge,.dock-badge,.dock-badge-subtle,.dock-badge-key){background:${p.wl}!important;border:0!important;border-radius:999px!important;box-shadow:none!important;color:${p.i1}!important}`,
      `:is(.btn-primary,.dock-btn-primary,.prism-btn-accent){background:${p.i1}!important;color:${p.sf}!important;border:0!important;border-radius:999px!important;box-shadow:none!important}`,
      ':is(.prism-switch,.dock-switch){border:0!important;box-shadow:none!important;border-radius:999px!important}',
      `:is(.swiss-specimen,.swiss-type-plate,.wp-current-strip.swiss-viewfinder){background:${p.wl}!important;border:0!important;border-radius:16px!important;box-shadow:none!important}.swiss-spec-ide{background:${p.sf}!important;border:0!important;border-radius:10px!important;box-shadow:${p.e1}!important}`,
      '.swiss-spec-side,.swiss-spec-comp,.swiss-spec-user,.swiss-status-bar,.dock-footer-note,.dock-footer-quiet,.prism-quiet-strip,.dock-mod-dlc-tree{border:0!important}',
      `.wp-strip-meta.swiss-vf-hud,:host([data-theme="light"]) .wp-strip-meta.swiss-vf-hud,:host([data-theme="light"][data-dark-tone="host"]) .wp-strip-meta.swiss-vf-hud{left:8px!important;right:8px!important;bottom:8px!important;border:0!important;border-radius:10px!important;background:${p.sf}!important;backdrop-filter:none!important;box-shadow:${p.e1}!important}`,
      `.rail-tooltip{background:${p.sf}!important;border:0!important;border-radius:10px!important;box-shadow:${p.e2}!important;color:${p.i1}!important}.dock-modal-backdrop{background:${p.sc}!important;backdrop-filter:none!important}`,
    ].join('');
  }

  function isElementVisible(el) {
    if (!el || el.hidden || el.getAttribute?.('hidden') !== null) return false;
    if (el.id === 'context-note' && !String(el.textContent || '').trim()) return false;
    return true;
  }

  function syncDualSheetAttrs(sr) {
    const card = sr?.getElementById?.('context-card') || sr?.querySelector?.('#context-card');
    if (!card) return;
    const quotaBlk = card.querySelector?.('.pvl-blk[data-pvl-blk="quota"]');
    const hasBot = Boolean(quotaBlk && isElementVisible(quotaBlk));
    if (hasBot) {
      if (card.getAttribute(HAS_BOT_ATTR) !== '1') card.setAttribute(HAS_BOT_ATTR, '1');
    } else if (card.getAttribute(HAS_BOT_ATTR) !== null) {
      card.removeAttribute(HAS_BOT_ATTR);
    }

    /* Ordered bottom-to-top inside Top Sheet: #context-note -> .ag-pcg-sec -> ctx -> perf -> .heading */
    const candidates = [
      card.querySelector?.('#context-note'),
      card.querySelector?.('.ag-pcg-sec'),
      card.querySelector?.('.pvl-blk[data-pvl-blk="ctx"]'),
      card.querySelector?.('.pvl-blk[data-pvl-blk="perf"]'),
      card.querySelector?.('.heading'),
    ].filter(Boolean);

    let lastVisible = null;
    for (let i = 0; i < candidates.length; i += 1) {
      if (!lastVisible && isElementVisible(candidates[i])) lastVisible = candidates[i];
    }
    for (let i = 0; i < candidates.length; i += 1) {
      const el = candidates[i];
      if (el === lastVisible) {
        if (el.getAttribute(TOP_LAST_ATTR) !== '1') el.setAttribute(TOP_LAST_ATTR, '1');
      } else if (el.getAttribute(TOP_LAST_ATTR) !== null) {
        el.removeAttribute(TOP_LAST_ATTR);
      }
    }
  }

  function clearDualSheetAttrs(sr) {
    try {
      const card = sr?.getElementById?.('context-card') || sr?.querySelector?.('#context-card');
      card?.removeAttribute?.(HAS_BOT_ATTR);
      sr?.querySelectorAll?.(`[${TOP_LAST_ATTR}]`)?.forEach?.((n) => n.removeAttribute(TOP_LAST_ATTR));
    } catch {}
  }

  function createPrismCompatController(doc) {
    compatDestroyed = false;
    const injectedStyles = new Set();
    const pulseObservers = new Map();
    const touchedRoots = new Set();
    let lastPolarity = '';
    let pulseCount = 0;
    let peCount = 0;
    let dockCount = 0;

    function upsertShadowStyle(container, styleId, cssText) {
      if (!container || !doc || typeof doc.createElement !== 'function') return;
      let style = typeof container.getElementById === 'function'
        ? container.getElementById(styleId)
        : (typeof container.querySelector === 'function' ? container.querySelector(`#${styleId}`) : null);
      if (!style) {
        style = doc.createElement('style');
        style.id = styleId;
        style.setAttribute(OWNED_ATTR, '1');
        container.appendChild(style);
      } else if (container.lastChild !== style) {
        container.appendChild(style);
      }
      if (style.textContent !== cssText) style.textContent = cssText;
      injectedStyles.add(style);
    }

    function ensurePulseObserver(host, sr) {
      if (!sr || pulseObservers.has(host) || typeof root.MutationObserver !== 'function') return;
      const card = sr.getElementById?.('context-card') || sr.querySelector?.('#context-card');
      if (!card) return;
      const obs = new root.MutationObserver(() => {
        if (!compatDestroyed) syncDualSheetAttrs(sr);
      });
      try {
        obs.observe(card, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['hidden', 'data-pvl', 'data-ag-pulse-vial-mode'],
        });
        pulseObservers.set(host, obs);
      } catch {}
    }

    function sync(polarity) {
      if (compatDestroyed || !doc || typeof doc.querySelectorAll !== 'function') return;
      const isLight = polarity === 'light';
      lastPolarity = isLight ? 'light' : 'dark';

      const pulseCss = buildPulseCeramicCss(isLight);
      const pulseHosts = doc.querySelectorAll('#ag-prism-pulse-bar, [data-ag-prism-pulse-bar], [data-ag-pulse-bar="true"]');
      pulseCount = 0;
      for (let i = 0; i < pulseHosts.length; i += 1) {
        const host = pulseHosts[i];
        const sr = host?.shadowRoot;
        if (!sr) continue;
        upsertShadowStyle(sr, PULSE_STYLE_ID, pulseCss);
        syncDualSheetAttrs(sr);
        ensurePulseObserver(host, sr);
        touchedRoots.add(sr);
        pulseCount += 1;
      }

      const peCss = buildPromptEnhancerCeramicCss(isLight);
      const peHosts = doc.querySelectorAll('[data-testid="prism-prompt-enhancer-suite"]');
      peCount = 0;
      for (let i = 0; i < peHosts.length; i += 1) {
        const target = peHosts[i]?.shadowRoot || peHosts[i];
        if (!target) continue;
        upsertShadowStyle(target, PE_STYLE_ID, peCss);
        peCount += 1;
      }

      const dockCss = buildDockCeramicCss(isLight);
      const dockHosts = doc.querySelectorAll('[data-testid="ag-prism-dock-host"]');
      dockCount = 0;
      for (let i = 0; i < dockHosts.length; i += 1) {
        const sr = dockHosts[i]?.shadowRoot;
        if (!sr) continue;
        upsertShadowStyle(sr, DOCK_STYLE_ID, dockCss);
        dockCount += 1;
      }

      for (const [host, obs] of Array.from(pulseObservers.entries())) {
        if (!host || host.isConnected === false) {
          try { obs.disconnect(); } catch {}
          pulseObservers.delete(host);
        }
      }
      for (const s of Array.from(injectedStyles)) {
        if (!s || s.isConnected === false) injectedStyles.delete(s);
      }
    }

    function destroy() {
      compatDestroyed = true;
      usageInFlight = false;
      for (const obs of pulseObservers.values()) {
        try { obs.disconnect(); } catch {}
      }
      pulseObservers.clear();
      for (const sr of touchedRoots) clearDualSheetAttrs(sr);
      touchedRoots.clear();
      for (const s of injectedStyles) {
        try { s?.remove?.(); } catch {}
      }
      injectedStyles.clear();
      pulseCount = 0;
      peCount = 0;
      dockCount = 0;
    }

    return {
      sync,
      destroy,
      getDebugState: () => ({
        polarity: lastPolarity,
        pulseHostsStyled: pulseCount,
        promptEnhancerStyled: peCount,
        dockHostsStyled: dockCount,
        injectedStyleCount: injectedStyles.size,
        pulseObservers: pulseObservers.size,
      }),
    };
  }

  mods.prismCompat = {
    readLiveQuotas,
    readHomeTelemetry,
    readRealUsageBreakdown,
    formatCompactTokens,
    requestUsageSummary,
  };
  mods.createPrismCompatController = createPrismCompatController;
})(typeof window !== 'undefined' ? window : globalThis);
