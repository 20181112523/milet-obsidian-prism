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

  function posNum(a, b) {
    const n = Number(a ?? b);
    return Number.isFinite(n) && n > 0 ? n : 0;
  }

  function addModelTokens(models, modelMap) {
    if (!models || typeof models !== 'object') return false;
    let added = false;
    for (const [mName, mVal] of Object.entries(models)) {
      const clean = String(mName || '').trim();
      if (!clean) continue;
      const mTok = typeof mVal === 'number'
        ? posNum(mVal, 0)
        : (posNum(mVal?.total, mVal?.totalTokens)
          || (posNum(mVal?.input, mVal?.inputTokens)
            + posNum(mVal?.output, mVal?.outputTokens)
            + posNum(mVal?.cacheRead, mVal?.cacheReadTokens)
            + posNum(mVal?.cacheWrite, mVal?.cacheWriteTokens)));
      if (mTok > 0) {
        modelMap.set(clean, (modelMap.get(clean) || 0) + mTok);
        added = true;
      }
    }
    return added;
  }

  function sumRecordTokens(record) {
    if (!record || typeof record !== 'object') return 0;
    const direct = posNum(record.total, record.totalTokens) || posNum(record.totals?.total, record.totals?.totalTokens);
    if (direct > 0) return direct;
    const days = record.days;
    if (!days || typeof days !== 'object') return 0;
    let sum = 0;
    for (const day of Object.values(days)) {
      if (!day || typeof day !== 'object') continue;
      const dt = posNum(day.total, day.totalTokens);
      sum += dt > 0 ? dt : (
        posNum(day.input, day.inputTokens)
        + posNum(day.output, day.outputTokens)
        + posNum(day.cacheRead, day.cacheReadTokens)
        + posNum(day.cacheWrite, day.cacheWriteTokens)
      );
    }
    return sum;
  }

  function accumulateRecordBreakdown(rawItem, dailyMap, modelMap, idx) {
    const record = rawItem?.record || rawItem;
    if (!record || typeof record !== 'object') return { tokens: 0, input: 0, cacheRead: 0, id: '' };
    const sid = String(record.cascadeId || rawItem?.cascadeId || rawItem?.id || `r:${idx}`).trim();
    let tokens = 0;
    let input = 0;
    let cacheRead = 0;
    let hasDayModels = false;
    const activeDays = [];
    const days = record.days;
    if (days && typeof days === 'object') {
      for (const [dayKey, day] of Object.entries(days)) {
        if (!day || typeof day !== 'object') continue;
        const inp = posNum(day.input, day.inputTokens);
        const out = posNum(day.output, day.outputTokens);
        const cr = posNum(day.cacheRead, day.cacheReadTokens);
        const cw = posNum(day.cacheWrite, day.cacheWriteTokens);
        const dTok = posNum(day.total, day.totalTokens) || (inp + out + cr + cw);
        tokens += dTok;
        input += inp;
        cacheRead += cr;
        if (day.models && addModelTokens(day.models, modelMap)) hasDayModels = true;
        if (/^\d{4}-\d{2}-\d{2}/.test(dayKey) && (dTok > 0 || posNum(day.calls, 0) > 0)) {
          const k = dayKey.slice(0, 10);
          const cur = dailyMap.get(k) || { sessions: 0, primarySessions: 0, sessionIds: new Set(), models: new Map(), tokens: 0, input: 0, cacheRead: 0 };
          if (!cur.sessionIds.has(sid)) {
            cur.sessionIds.add(sid);
            cur.sessions = cur.sessionIds.size;
          }
          if (day.models) addModelTokens(day.models, cur.models);
          cur.tokens += dTok;
          cur.input += inp;
          cur.cacheRead += cr;
          dailyMap.set(k, cur);
          activeDays.push(k);
        }
      }
      if (activeDays.length > 0) {
        activeDays.sort();
        const last = dailyMap.get(activeDays[activeDays.length - 1]);
        if (last) last.primarySessions += 1;
      }
    } else {
      tokens = sumRecordTokens(record);
      input = posNum(record.totals?.input ?? record.input, record.totals?.inputTokens ?? record.inputTokens);
      cacheRead = posNum(record.totals?.cacheRead ?? record.cacheRead, record.totals?.cacheReadTokens ?? record.cacheReadTokens);
    }
    if (!hasDayModels) {
      const topModels = record.models || record.byModel || record.totals?.models;
      if (!addModelTokens(topModels, modelMap) && tokens > 0) {
        const mName = String(record.model || record.lastModel || rawItem?.model || '').trim();
        if (mName) modelMap.set(mName, (modelMap.get(mName) || 0) + tokens);
      }
    }
    return { tokens, input, cacheRead, id: sid };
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
        const uniqSessions = new Set();
        let totalTokens = 0;
        let totalInput = 0;
        let totalCacheRead = 0;
        for (let i = 0; i < records.length; i += 1) {
          const part = accumulateRecordBreakdown(records[i], dailyMap, modelMap, i);
          totalTokens += part.tokens;
          totalInput += part.input;
          totalCacheRead += part.cacheRead;
          if (part.id) uniqSessions.add(part.id);
        }
        for (let i = 0; i < summaries.length; i += 1) {
          const id = String(summaries[i]?.cascadeId || summaries[i]?.id || '').trim();
          if (id) uniqSessions.add(id);
        }
        const sessions = uniqSessions.size || Math.max(summaries.length, records.length);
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
        okb: 'rgba(36,154,100,0.085)', oki: '#2b7a56',
        am: '#d98218', ms: 'rgba(217,130,24,0.12)', cr: '#d93846', cs: 'rgba(217,56,70,0.10)',
        ri: '#5a5e69', rt: 'rgba(24,25,28,0.12)', bf: '#18191c', s1: '#6d727e', s2: '#aeb3bf', bt: 'rgba(24,25,28,0.085)',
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
        okb: 'rgba(82,196,138,0.10)', oki: '#7cc9a0',
        am: '#e3a74f', ms: 'rgba(227,167,79,0.15)', cr: '#ec8a94', cs: 'rgba(236,138,148,0.14)',
        ri: '#a0a3ac', rt: 'rgba(242,243,245,0.15)', bf: '#e4e6ec', s1: '#979ca8', s2: '#5d616c', bt: 'rgba(255,255,255,0.09)',
        ht: 'repeating-linear-gradient(-45deg,rgba(24,25,28,0.24) 0 3px,transparent 3px 6px)',
        is: '0 2px 10px rgba(0,0,0,0.24),0 1px 2px rgba(0,0,0,0.16)',
        e1: '0 6px 18px -6px rgba(0,0,0,0.42),0 2px 5px -1px rgba(0,0,0,0.24)',
        e2: '0 14px 36px -10px rgba(0,0,0,0.52),0 3px 10px -2px rgba(0,0,0,0.28)',
        e3: '0 22px 50px -12px rgba(0,0,0,0.64),0 5px 14px -2px rgba(0,0,0,0.34)',
        dd: 'drop-shadow(0 18px 30px rgba(0,0,0,0.58)) drop-shadow(0 4px 10px rgba(0,0,0,0.34))',
        sc: 'rgba(8,9,12,0.62)',
      };
  }

  const imp = (a) => a.join('').replace(/\$!/g, '!important');

  function buildPulseCeramicCss(isLight) {
    const p = pal(isLight);
    return imp([
      `:host,:host([data-pv-light="1"]){--ch:${p.i2}$!;--mu:${p.i3}$!;--f:${p.i1}$!;--lb:${p.i2}$!;--card:${p.sf}$!;--bg:${p.sf}$!;--ct:${p.wl}$!;--b:transparent$!;--d:transparent$!;--ac:${p.bf}$!;--em:${p.s1}$!;--pv-tint:${p.bf}$!;--g0:${p.bf}$!;font-family:"Google Sans Flex","Google Sans","Inter",sans-serif$!}`,
      `:host([data-t~="4"]){--pv-tint:${p.am}$!;--g0:${p.am}$!}:host([data-t~="5"]){--pv-tint:${p.cr}$!;--g0:${p.cr}$!}`,
      '.bar>:is([data-card="five"],[data-card="week"],[data-card="cache"],[data-card="speed"],[data-card="ttft"],.dot),.pv-rail,.pv-btn,:is(.card,#context-card,#context-card[data-pvl="1"])[hidden],#context-card[data-pvl="1"] .pvl-blk[data-pvl-blk="quota"][hidden]{display:none$!}',
      '.bar>[data-card="context"]::before{content:none$!;display:none$!}',
      `.bar>[data-card="context"]{margin-left:0$!;height:28px$!;padding:0 9px$!;gap:6px$!;border:0$!;border-radius:999px$!;background:transparent$!;color:${p.i2}$!;font-weight:560$!;box-shadow:none$!}`,
      `.bar>[data-card="context"]:is(:hover,[aria-expanded="true"]){background:${p.hv}$!;color:${p.i1}$!}`,
      `:host([data-t~="5"]) [data-card="context"]{background:${p.cs}$!;color:${p.cr}$!;border:0$!;box-shadow:none$!}`,
      `.bar>[data-card="context"] #context-ring{display:inline-block$!;position:relative$!;width:14px$!;height:14px$!;flex:none$!;border-radius:50%$!;overflow:hidden$!;box-shadow:none$!;animation:none$!;background:conic-gradient(${p.ri} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)$!}`,
      `:host([data-t~="4"]) .bar>[data-card="context"] #context-ring{background:conic-gradient(${p.am} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)$!}`,
      `:host([data-t~="5"]) .bar>[data-card="context"] #context-ring{background:conic-gradient(${p.cr} var(--used-angle,var(--capsule-fill,12%)),${p.rt} 0)$!}`,
      `.bar>[data-card="context"] #context-ring::after{content:""$!;position:absolute$!;inset:2.6px$!;width:auto$!;height:auto$!;border-radius:50%$!;background:${p.sf}$!;box-shadow:none$!}`,
      `.bar>[data-card="context"]:is(:hover,[aria-expanded="true"]) #context-ring::after{background:${p.hv}$!}:host([data-t~="5"]) .bar>[data-card="context"] #context-ring::after{background:${p.cs}$!}`,
      `.card,#context-card:not([data-pvl="1"]),#usage-dashboard,.ud-card,.pvl-leg-tip{background:${p.sf}$!;backdrop-filter:none$!;border:0$!;outline:0$!;border-radius:20px$!;box-shadow:${p.e3}$!;color:${p.i1}$!}`,
      '#context-card:not([data-pvl="1"]){padding:13px 15px$!;width:min(296px,calc(100vw - 24px))$!;min-height:0$!}',
      `:is(#context-card[data-pvl="1"],#context-card[data-pvl="1"][data-ag-pulse-vial-mode="vial"],#context-card[data-pvl="1"][data-ag-pulse-vial-mode="bar"]):not([hidden]){display:flex$!;flex-direction:column$!;gap:0$!;width:min(296px,calc(100vw - 24px))$!;min-height:0$!;padding:0$!;background:transparent$!;border:0$!;outline:0$!;border-radius:20px$!;box-shadow:none$!;backdrop-filter:none$!;filter:${p.dd}$!;color:${p.i1}$!}`,
      '#context-card[data-pvl="1"] .pvl-deck{display:contents$!}',
      `#context-card[data-pvl="1"] .heading{order:1$!;margin:0$!;padding:12px 14px 8px$!;background:${p.sf}$!;border-radius:20px 20px 0 0$!;color:${p.i1}$!}`,
      `#context-card[data-pvl="1"] :is(.pvl-blk[data-pvl-blk="perf"],.pvl-blk[data-pvl-blk="ctx"]){margin:0$!;padding:0 14px 10px$!;background:${p.sf}$!;border-radius:0$!}`,
      '#context-card[data-pvl="1"] .pvl-blk[data-pvl-blk="perf"]{order:2$!}#context-card[data-pvl="1"] .pvl-blk[data-pvl-blk="ctx"]{order:3$!}',
      `#context-card[data-pvl="1"] .ag-pcg-sec{order:4$!;margin:0$!;padding:2px 14px 10px$!;background:${p.sf}$!;border:0$!;border-radius:0$!;color:${p.i2}$!}`,
      `#context-card[data-pvl="1"] #context-note{order:5$!;margin:0$!;padding:0 14px 10px$!;background:${p.sf}$!;border-radius:0$!;color:${p.i3}$!}`,
      `#context-card[data-pvl="1"][${HAS_BOT_ATTR}="1"] [${TOP_LAST_ATTR}="1"]{border-radius:0 0 10px 10px$!;padding-bottom:13px$!}`,
      `#context-card[data-pvl="1"]:not([${HAS_BOT_ATTR}="1"]) [${TOP_LAST_ATTR}="1"]{border-radius:0 0 20px 20px$!;padding-bottom:14px$!}`,
      `#context-card[data-pvl="1"] .pvl-blk[data-pvl-blk="quota"]{order:10$!;margin:5px 0 0$!;padding:12px 14px 13px$!;background:${p.sf}$!;border-radius:10px 10px 20px 20px$!}`,
      `.pvl-kpis,.pv-well,.ud-kpi,.pv-qsw,.pv-qtask{background:${p.wl}$!;border:0$!;border-radius:12px$!;box-shadow:none$!}`,
      '.pvl-kpi~.pvl-kpi,.pvl-blk[data-sep="1"],.pv-qt{border:0$!;border-color:transparent$!}',
      `.pvl-gear-btn,.pv-qbtn,.pv-cmp,.ud-tab{background:${p.wl}$!;border:0$!;border-radius:9px$!;color:${p.i2}$!;box-shadow:none$!}`,
      `.pvl-gear-btn:hover,.pv-qbtn:hover,.pv-cmp:hover,.ud-tab:hover,.ud-tab[aria-selected="true"]{background:${p.hv}$!;color:${p.i1}$!}`,
      `.pv-qtabs{background:${p.wl}$!;border:0$!;border-radius:999px$!;padding:2px$!;box-shadow:none$!}.pv-qtabs :is(button,.pv-qtab){border:0$!;border-radius:999px$!;background:transparent$!;color:${p.i2}$!;box-shadow:none$!}`,
      `.pv-qbtn:is([aria-pressed="true"],[aria-selected="true"],[data-active="1"]),.pv-qtabs :is(button,.pv-qtab):is([aria-pressed="true"],[aria-selected="true"],[data-active="1"],.is-active),.ag-pcg-seg [aria-pressed="true"]{background:${p.pk}$!;color:${p.i1}$!;border:0$!;box-shadow:${p.e1}$!;font-weight:600$!}`,
      `.pvl-blk[data-pvl-drag="1"]{background:${p.sf}$!;border:0$!;box-shadow:${p.e3}$!;border-radius:14px$!}`,
      `.track,.pv-trk,.pv-cb,.pv-qbar{background:${p.bt}$!;border:0$!;border-radius:999px$!;overflow:hidden$!;box-shadow:none$!}`,
      `.pv-th{background:${p.rt}$!}.pvl-mdot{background:${p.i2}$!}.pvl-model[data-mismatch="1"] .pvl-mdot{background:${p.am}$!}`,
      `.pv-seg[data-layer-slice="0"],.pvl-leg-dots .pvl-ld:nth-child(1) i{background:${p.bf}$!;box-shadow:none$!}`,
      `.pv-seg[data-layer-slice="1"],.pvl-leg-dots .pvl-ld:nth-child(2) i{background:${p.s1}$!;box-shadow:none$!}`,
      `.pv-seg[data-layer-slice="2"],.pvl-leg-dots .pvl-ld:nth-child(3) i{background:${p.s2}$!;box-shadow:none$!}`,
      `:host([data-t~="4"]) :is(.pv-seg[data-layer-slice="2"],.pvl-leg-dots .pvl-ld:nth-child(3) i),.pv-bw[data-warn="1"] .pv-seg[data-layer-slice="2"]{background:${p.am}$!}`,
      `:host([data-t~="5"]) :is(.pv-seg[data-layer-slice="2"],.pvl-leg-dots .pvl-ld:nth-child(3) i),.pv-bw[data-warn="2"] .pv-seg[data-layer-slice="2"]{background:${p.cr}$!}`,
      `#context-card .pv-qrow .pv-qbar .pv-qs,.pv-cb>i,.track>i{background:${p.ht},linear-gradient(90deg,${p.bf},${p.s1})$!;border-radius:999px$!;box-shadow:none$!}`,
      `#context-card .pv-qrow[data-warn="1"] .pv-qbar .pv-qs{background:${p.ht},linear-gradient(90deg,${p.am},${p.am})$!}#context-card .pv-qrow[data-warn="2"] .pv-qbar .pv-qs{background:${p.ht},linear-gradient(90deg,${p.cr},${p.cr})$!}`,
      `.pv-pace{border:0$!;border-radius:999px$!;background:${p.wl}$!;color:${p.i2}$!;box-shadow:none$!}.pv-pace[data-pace="ok"]{background:${p.okb}$!;color:${p.oki}$!}.pv-pace[data-pace="tight"]{background:${p.ms}$!;color:${p.am}$!}.pv-pace[data-pace="low"]{background:${p.cs}$!;color:${p.cr}$!}`,
      `.ag-pcg-lbl{color:${p.i1}$!;font-weight:600$!}.ag-pcg-st{background:${p.wl}$!;color:${p.i2}$!;border:0$!;border-radius:7px$!}`,
      `.ag-pcg-st[data-tone="ok"]{background:${p.okb}$!;color:${p.oki}$!}.ag-pcg-st[data-tone="warn"]{background:${p.ms}$!;color:${p.am}$!}.ag-pcg-st[data-tone="err"]{background:${p.cs}$!;color:${p.cr}$!}`,
      `.ag-pcg-seg{background:${p.wl}$!;border:0$!;border-radius:999px$!;padding:3px$!;gap:2px$!}`,
      `.ag-pcg-btn{border:0$!;border-radius:999px$!;color:${p.i2}$!}.ag-pcg-btn:hover{background:${p.hv}$!;color:${p.i1}$!}`,
      `.ag-pcg-act-btn{background:${p.wl}$!;color:${p.i1}$!;border:0$!;border-radius:999px$!;font-weight:550$!}.ag-pcg-act-btn:hover:not(:disabled){background:${p.hv}$!}`,
    ]);
  }

  function buildPromptEnhancerCeramicCss(isLight) {
    const p = pal(isLight);
    return imp([
      `:host,:host([data-pe-theme]),.ag-pe-root,.ag-pe-root[data-pe-theme]{--ag-prism-pe-bg:${p.sf}$!;--ag-prism-pe-bg2:${p.hi}$!;--ag-prism-pe-sfc:${p.sf}$!;--ag-prism-pe-sheen:none$!;--ag-prism-pe-hov:${p.hv}$!;--ag-prism-pe-sel:${p.wl}$!;--ag-prism-pe-bdr:transparent$!;--ag-prism-pe-bds:transparent$!;--ag-prism-pe-bdh:transparent$!;--ag-prism-pe-crs:transparent$!;--ag-prism-pe-shd:${p.e2}$!;--ag-prism-pe-csh:${p.e1}$!;--ag-prism-pe-txt:${p.i1}$!;--ag-prism-pe-sec:${p.i2}$!;--ag-prism-pe-mut:${p.i3}$!}`,
      `:host([data-pe-dock="right"]) .ag-pe-ear,.ag-pe-root[data-pe-dock="right"] .ag-pe-ear{width:22px$!;min-height:32px$!;border:0$!;border-radius:0 10px 10px 0$!;background:${p.wl}$!;box-shadow:none$!;color:${p.i3}$!;opacity:0.54$!;transition:opacity 160ms ease,background-color 160ms ease,color 160ms ease,box-shadow 180ms ease$!}`,
      `:host([data-pe-dock="right"]) .ag-pe-ear:is(:hover,:focus-visible,[aria-expanded="true"],[data-pe-has-draft="1"]),.ag-pe-root[data-pe-dock="right"] .ag-pe-ear:is(:hover,:focus-visible,[aria-expanded="true"],[data-pe-has-draft="1"]){opacity:0.96$!;background:${p.hv}$!;color:${p.i1}$!;box-shadow:${p.e1}$!;border:0$!}`,
      `:host([data-pe-dock="top"]) .ag-pe-ear,.ag-pe-root[data-pe-dock="top"] .ag-pe-ear,.ag-pe-undo{border:0$!;border-radius:999px$!;background:${p.sf}$!;box-shadow:${p.e1}$!;color:${p.i2}$!}`,
      `.ag-pe-menu,.ag-pe-panel,.ag-pe-toast{border:0$!;outline:0$!;background:${p.sf}$!;backdrop-filter:none$!;box-shadow:${p.e2}$!;color:${p.i1}$!}`,
      '.ag-pe-menu,.ag-pe-panel{border-radius:16px$!}.ag-pe-mi{border-radius:10px$!;border:0$!}.ag-pe-sep{opacity:0.12$!}',
      `.ag-pe-sw{border:0$!;background:${p.hi}$!}.ag-pe-sw::after{background:${p.sf}$!;box-shadow:0 1px 2px rgba(0,0,0,0.22)$!}`,
      `.ag-pe-mi[data-on="1"] .ag-pe-sw{background:${p.i1}$!}.ag-pe-mi[data-on="1"] .ag-pe-sw::after{background:${p.cv}$!}`,
      `.ag-pe-preview,.ag-pe-btn,.ag-pe-notice{border:0$!;background:${p.wl}$!;border-radius:10px$!;color:${p.i1}$!}`,
      `.ag-pe-err{border:0$!;background:${p.cs}$!;color:${p.cr}$!;border-radius:10px$!}`,
      `.ag-pe-pri{border:0$!;border-radius:999px$!;background:${p.i1}$!;color:${p.sf}$!;font-weight:600$!}`,
    ]);
  }

  function buildDockCeramicCss(isLight) {
    const p = pal(isLight);
    const h = ':host,:host([data-theme]),:host([data-dark-tone]),:host([data-theme][data-dark-tone]),:host(:not([data-theme="light"])[data-dark-tone])';
    return imp([
      `${h}{color-scheme:${isLight ? 'light' : 'dark'}$!;--font-sans:"Google Sans Flex","Google Sans","Inter","Noto Sans SC","PingFang SC","Microsoft YaHei UI",sans-serif$!;--font-mono:"Google Sans Code","JetBrains Mono",ui-monospace,monospace$!;--swiss-shell:${p.sh}$!;--swiss-canvas:${p.cv}$!;--swiss-stage:${p.wl}$!;--swiss-stage-inner:${p.sf}$!;--swiss-stage-bar:${p.sh}$!;--swiss-notice:${p.sf}$!;--sw-surf:${p.sf}$!;--sw-surf-bd:transparent$!;--sw-surf-in:${p.wl}$!;--sw-sep:rgba(128,134,150,0.11)$!;--sw-trk:${p.wl}$!;--sw-trk-bd:transparent$!;--sw-thmb:${p.pk}$!;--sw-thmb-bd:transparent$!;--sw-thmb-sh:${p.e1}$!;--sw-seg-ink:${p.i2}$!;--swiss-seam:transparent$!;--swiss-baseline:rgba(128,134,150,0.22)$!;--swiss-tick:rgba(128,134,150,0.28)$!;--swiss-tick-major:rgba(128,134,150,0.52)$!;--swiss-cursor:${p.i1}$!;--swiss-qpill:${p.hv}$!;--swiss-qpill-hover:${p.hf}$!;--swiss-signal-off:${p.i3}$!;--rail-bg:${p.sh}$!;--dock-bg:${p.cv}$!;--dock-solid:${p.cv}$!;--group-bg:${p.sf}$!;--group-hover:${p.hv}$!;--recessed:${p.wl}$!;--recessed-focus:${p.hi}$!;--mod-card-bg:${p.sf}$!;--ink-primary:${p.i1}$!;--ink-secondary:${p.i2}$!;--ink-muted:${p.i3}$!;--seg-active-bg:${p.pk}$!;--seg-active-ink:${p.i1}$!;--seg-active-shadow:${p.e1}$!;--switch-track:${p.hi}$!;--switch-track-on:${p.i1}$!;--switch-thumb:${p.sf}$!;--switch-thumb-on:${p.cv}$!;--btn-primary-bg:${p.i1}$!;--btn-primary-bg-hover:${p.i2}$!;--btn-primary-border:transparent$!;--btn-primary-ink:${p.sf}$!;--rail-active-bg:${p.sa}$!;--rail-blade:${p.i1}$!;--accent:${p.ac}$!;--accent-soft:${p.as}$!;--accent-edge:transparent$!;--ok:${p.sg}$!;--ok-soft:${p.ss}$!;--warn:${p.am}$!;--warn-soft:${p.ms}$!;--hairline:transparent$!;--hairline-strong:transparent$!;--sheen-opacity:0$!;--prism-top-sheen:none$!;--dock-blur:none$!;--dock-shadow:${p.e3}$!;--radius-group:16px$!;--radius-control:10px$!}`,
      `.prism-dock{background:${p.cv}$!;backdrop-filter:none$!;-webkit-backdrop-filter:none$!;border:0$!;border-top-left-radius:20px$!;box-shadow:${p.e3}$!}`,
      '.prism-dock::before,.rail-btn.is-active::before,.swiss-rail-needle-fly,.dock-subtab-btn.is-active::after,.swiss-flip-line{display:none$!}',
      `.dock-head{background:${p.sh}$!;border:0$!;padding:12px 16px 10px$!}.head-btn{border-radius:9px$!;color:${p.i2}$!}.head-btn:hover{background:${p.hv}$!;color:${p.i1}$!}`,
      `.dock-search-wrap{height:30px$!;padding:0 10px$!;border:0$!;border-radius:10px$!;background:${p.sf}$!;box-shadow:${p.is}$!}`,
      `.dock-rail{background:${p.sh}$!;border:0$!;padding:12px 6px 10px$!}.rail-btn{width:36px$!;height:36px$!;border-radius:11px$!;margin:0 auto$!;color:${p.i2}$!}.rail-btn:hover{background:${p.hv}$!;color:${p.i1}$!}`,
      `.rail-btn.is-active,:host([data-theme="light"]) .rail-btn.is-active{background:${p.sa}$!;color:${p.i1}$!;box-shadow:${p.is}$!}`,
      `.dock-main{background:${p.cv}$!;scrollbar-width:thin$!;scrollbar-color:${p.rt} transparent$!}.dock-main::-webkit-scrollbar{width:5px$!;height:5px$!}.dock-main::-webkit-scrollbar-track{background:transparent$!}.dock-main::-webkit-scrollbar-thumb{background:${p.rt}$!;border-radius:999px$!}.dock-main::-webkit-scrollbar-thumb:hover{background:${p.i3}$!}`,
      'button:focus:not(:focus-visible),summary:focus:not(:focus-visible){outline:0$!}',
      `:is(.dock-group,.prism-group,.dock-card,.prism-card,.dock-profile-card,.dock-profile-item,.dock-mod-card,.dock-guide-card,.dock-shortcut-row,.dock-modal,.dock-modal-card,.dock-toast,.dock-search-card,.dock-modified-row,.dock-bridge-migrated,.dock-bridge-ready,.dock-bridge-fallback,.dock-tab-ai .dock-subblock,.prism-fold.swiss-drawer>.prism-fold-body){background:${p.sf}$!;border:0$!;border-radius:16px$!;box-shadow:${p.is}$!}`,
      '.dock-tab-ai .dock-card,.dock-tab-system :is([data-dock-section="modules-standalone"],[data-dock-section="modules-beta"],[data-dock-section="dlc-extras"]){background:transparent$!;border:0$!;box-shadow:none$!}',
      '.prism-fold.swiss-drawer,.dock-group+.prism-fold.swiss-drawer{border:0$!;margin-top:8px$!}.prism-fold.swiss-drawer>.prism-fold-body{margin:8px 16px 6px$!}',
      `.prism-fold.swiss-drawer>.prism-fold-summary{margin:0 16px$!;padding:11px 14px$!;border-radius:12px$!;background:${p.sf}$!;box-shadow:${p.is}$!;color:${p.i2}$!}.prism-fold.swiss-drawer>.prism-fold-summary:hover{background:${p.hv}$!;color:${p.i1}$!}`,
      `.dock-subtabs{border:0$!;padding:8px 16px 4px$!;gap:4px$!}.dock-subtab-btn{border-radius:999px$!;padding:6px 10px$!;color:${p.i2}$!}.dock-subtab-btn.is-active,:host([data-theme="light"]) .dock-subtab-btn.is-active{background:${p.pk}$!;color:${p.i1}$!;box-shadow:${p.e1}$!}`,
      `:is(.seg-group,.prism-seg,.dock-segment,.dock-zoom-bar){background:${p.wl}$!;border:0$!;border-radius:999px$!;padding:3px$!;box-shadow:none$!}:is(.seg-btn,.prism-seg-btn,.dock-seg-btn,.dock-zoom-btn){border:0$!;border-radius:999px$!}`,
      `:is(.seg-btn.is-active,.prism-seg-btn.is-active,.prism-seg-btn[data-active="1"],.prism-seg-btn[aria-pressed="true"],.dock-seg-btn.is-active,.dock-zoom-val,.swiss-flip-thumb){background:${p.pk}$!;border:0$!;border-radius:999px$!;box-shadow:${p.e1}$!;color:${p.i1}$!}`,
      `:is(.prism-select,.prism-input,.dock-input,.dock-textarea){background-color:${p.wl}$!;border:0$!;border-radius:10px$!;box-shadow:none$!;color:${p.i1}$!}`,
      `:is(.btn-subtle,.dock-btn,.prism-btn-ghost,.dock-dlc-node,.micro-badge,.dock-badge,.dock-badge-subtle,.dock-badge-key){background:${p.wl}$!;border:0$!;border-radius:999px$!;box-shadow:none$!;color:${p.i1}$!}`,
      `:is(.btn-primary,.dock-btn-primary,.prism-btn-accent){background:${p.i1}$!;color:${p.sf}$!;border:0$!;border-radius:999px$!;box-shadow:none$!}`,
      ':is(.prism-switch,.dock-switch){border:0$!;box-shadow:none$!;border-radius:999px$!}',
      `:is(.swiss-specimen,.swiss-type-plate,.wp-current-strip.swiss-viewfinder){background:${p.wl}$!;border:0$!;border-radius:16px$!;box-shadow:none$!}.swiss-spec-ide{background:${p.sf}$!;border:0$!;border-radius:10px$!;box-shadow:${p.e1}$!}`,
      '.swiss-spec-side,.swiss-spec-comp,.swiss-spec-user,.swiss-status-bar,.dock-footer-note,.dock-footer-quiet,.prism-quiet-strip,.dock-mod-dlc-tree{border:0$!}',
      `.wp-strip-meta.swiss-vf-hud,:host([data-theme="light"]) .wp-strip-meta.swiss-vf-hud,:host([data-theme="light"][data-dark-tone="host"]) .wp-strip-meta.swiss-vf-hud{left:8px$!;right:8px$!;bottom:8px$!;border:0$!;border-radius:10px$!;background:${p.sf}$!;backdrop-filter:none$!;box-shadow:${p.e1}$!}`,
      `.rail-tooltip{background:${p.sf}$!;border:0$!;border-radius:10px$!;box-shadow:${p.e2}$!;color:${p.i1}$!}.dock-modal-backdrop{background:${p.sc}$!;backdrop-filter:none$!}`,
    ]);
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
    const touchedRoots = new Map();
    let lastPolarity = '';
    let pulseCount = 0;
    let peCount = 0;
    let dockCount = 0;

    function pruneDetached() {
      for (const [host, obs] of Array.from(pulseObservers.entries())) {
        if (!host || host.isConnected === false) {
          try { obs.disconnect(); } catch {}
          pulseObservers.delete(host);
        }
      }
      for (const [host, sr] of Array.from(touchedRoots.entries())) {
        if (!host || host.isConnected === false || host.shadowRoot !== sr) {
          touchedRoots.delete(host);
        }
      }
      for (const s of Array.from(injectedStyles)) {
        if (!s || s.isConnected === false) injectedStyles.delete(s);
      }
    }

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
      pruneDetached();
      const isLight = polarity === 'light';
      lastPolarity = isLight ? 'light' : 'dark';

      const pulseCss = buildPulseCeramicCss(isLight);
      const pulseHosts = doc.querySelectorAll('#ag-prism-pulse-bar, [data-ag-prism-pulse-bar], [data-ag-pulse-bar="true"]');
      pulseCount = 0;
      for (let i = 0; i < pulseHosts.length; i += 1) {
        const host = pulseHosts[i];
        const sr = host?.shadowRoot;
        if (!sr || host.isConnected === false) continue;
        upsertShadowStyle(sr, PULSE_STYLE_ID, pulseCss);
        syncDualSheetAttrs(sr);
        ensurePulseObserver(host, sr);
        touchedRoots.set(host, sr);
        pulseCount += 1;
      }

      const peCss = buildPromptEnhancerCeramicCss(isLight);
      const peHosts = doc.querySelectorAll('[data-testid="prism-prompt-enhancer-suite"]');
      peCount = 0;
      for (let i = 0; i < peHosts.length; i += 1) {
        const target = peHosts[i]?.shadowRoot || peHosts[i];
        if (!target || peHosts[i]?.isConnected === false) continue;
        upsertShadowStyle(target, PE_STYLE_ID, peCss);
        peCount += 1;
      }

      const dockCss = buildDockCeramicCss(isLight);
      const dockHosts = doc.querySelectorAll('[data-testid="ag-prism-dock-host"]');
      dockCount = 0;
      for (let i = 0; i < dockHosts.length; i += 1) {
        const sr = dockHosts[i]?.shadowRoot;
        if (!sr || dockHosts[i]?.isConnected === false) continue;
        upsertShadowStyle(sr, DOCK_STYLE_ID, dockCss);
        dockCount += 1;
      }
      pruneDetached();
    }

    function destroy() {
      compatDestroyed = true;
      usageInFlight = false;
      for (const obs of pulseObservers.values()) {
        try { obs.disconnect(); } catch {}
      }
      pulseObservers.clear();
      for (const sr of touchedRoots.values()) clearDualSheetAttrs(sr);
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
        touchedRoots: touchedRoots.size,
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
