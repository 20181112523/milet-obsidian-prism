(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';
  const PULSE_STYLE_ID = 'ag-br-pulse-ceramic-css';
  const PE_STYLE_ID = 'ag-br-pe-ceramic-css';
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
        let totalTokens = 0;
        for (let i = 0; i < records.length; i += 1) {
          totalTokens += sumRecordTokens(records[i]?.record || records[i]);
        }
        const sessions = summaries.length > 0 ? summaries.length : records.length;
        if (sessions > 0 || totalTokens > 0) {
          usageCache = { sessions, totalTokens };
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

  /* 100% Pure-ASCII Shadow DOM CSS Builders (No :has, No 1px gray lines, Zero backdrop-filter) */
  function buildPulseCeramicCss(isLight) {
    const surface = isLight ? '#ffffff' : '#222328';
    const well = isLight ? '#f1f3f7' : '#1e2028';
    const high = isLight ? '#eef0f5' : '#2c2e36';
    const hover = isLight ? '#e5e8ef' : '#292b32';
    const ink1 = isLight ? '#18191c' : '#f2f3f5';
    const ink2 = isLight ? '#5a5e69' : '#a0a3ac';
    const ink3 = isLight ? '#838896' : '#717580';
    const accent = isLight ? '#246bfd' : '#5b9bff';
    const shadowE3 = isLight
      ? '0 22px 48px -12px rgba(22,26,36,0.17),0 5px 14px -2px rgba(22,26,36,0.075)'
      : '0 22px 50px -12px rgba(0,0,0,0.64),0 5px 14px -2px rgba(0,0,0,0.34)';
    return [
      `:host{--ch:${ink2}!important;--mu:${ink3}!important;--f:${ink1}!important;--lb:${ink2}!important;--card:${surface}!important;--bg:${surface}!important;--ct:${well}!important;--b:transparent!important;--d:transparent!important;--ac:${accent}!important;--pv-tint:${accent}!important;--g0:${accent}!important;font-family:"Google Sans Flex","Google Sans","Inter",sans-serif!important}`,
      '.bar>:is([data-card="five"],[data-card="week"],[data-card="cache"],[data-card="speed"],[data-card="ttft"],.dot){display:none!important}',
      '.bar>[data-card="context"]::before{content:none!important;display:none!important}',
      `.bar>[data-card="context"]{margin-left:0!important;height:26px!important;padding:0 9px!important;gap:6px!important;border:0!important;border-radius:999px!important;background:transparent!important;color:${ink2}!important;font-weight:550!important;box-shadow:none!important}`,
      `.bar>[data-card="context"]:is(:hover,[aria-expanded="true"]){background:${hover}!important;color:${ink1}!important}`,
      `:host([data-t~="5"]) [data-card="context"]{background:${well}!important;border:0!important;box-shadow:none!important}`,
      `.context-ring::after{background:${surface}!important}`,
      `.card,#context-card,#context-card[data-pvl="1"]{background:${surface}!important;background-color:${surface}!important;background-image:none!important;backdrop-filter:none!important;border:0!important;outline:0!important;border-radius:20px!important;box-shadow:${shadowE3}!important;color:${ink1}!important}`,
      `.pvl-kpis,.pv-well{background:${well}!important;border:0!important;border-radius:12px!important;box-shadow:none!important}`,
      '.pvl-kpi~.pvl-kpi,.pvl-blk[data-sep="1"]{border:0!important;border-color:transparent!important}',
      `.pvl-gear-btn,.pv-btn,.pv-qbtn,.pv-cmp{background:${well}!important;border:0!important;border-radius:8px!important;color:${ink2}!important;box-shadow:none!important}`,
      `.pvl-gear-btn:hover,.pv-btn:hover,.pv-qbtn:hover{background:${hover}!important;color:${ink1}!important}`,
      `.pvl-blk[data-pvl-drag="1"]{background:${surface}!important;border:0!important;box-shadow:${shadowE3}!important}`,
      `.track{background:${high}!important;border:0!important}`,
    ].join('');
  }

  function buildPromptEnhancerCeramicCss(isLight) {
    const surface = isLight ? '#ffffff' : '#222328';
    const well = isLight ? '#f1f3f7' : '#1e2028';
    const high = isLight ? '#eef0f5' : '#2c2e36';
    const hover = isLight ? '#e5e8ef' : '#292b32';
    const ink1 = isLight ? '#18191c' : '#f2f3f5';
    const ink2 = isLight ? '#5a5e69' : '#a0a3ac';
    const ink3 = isLight ? '#838896' : '#717580';
    const shadowE1 = isLight
      ? '0 6px 16px -6px rgba(22,26,36,0.09),0 1px 4px rgba(22,26,36,0.04)'
      : '0 6px 18px -6px rgba(0,0,0,0.42),0 2px 5px -1px rgba(0,0,0,0.24)';
    const shadowE2 = isLight
      ? '0 14px 34px -10px rgba(22,26,36,0.12),0 3px 10px -2px rgba(22,26,36,0.055)'
      : '0 14px 36px -10px rgba(0,0,0,0.52),0 3px 10px -2px rgba(0,0,0,0.28)';
    return [
      `:host,.ag-pe-root{--ag-prism-pe-bg:${surface}!important;--ag-prism-pe-bg2:${high}!important;--ag-prism-pe-sfc:${surface}!important;--ag-prism-pe-sheen:none!important;--ag-prism-pe-hov:${hover}!important;--ag-prism-pe-sel:${well}!important;--ag-prism-pe-bdr:transparent!important;--ag-prism-pe-bds:transparent!important;--ag-prism-pe-bdh:transparent!important;--ag-prism-pe-crs:transparent!important;--ag-prism-pe-shd:${shadowE2}!important;--ag-prism-pe-csh:${shadowE1}!important;--ag-prism-pe-txt:${ink1}!important;--ag-prism-pe-sec:${ink2}!important;--ag-prism-pe-mut:${ink3}!important}`,
      `:host([data-pe-dock="right"]) .ag-pe-ear,.ag-pe-root[data-pe-dock="right"] .ag-pe-ear{border:0!important;border-radius:0 11px 11px 0!important;background:${surface}!important;box-shadow:${shadowE1}!important;color:${ink2}!important}`,
      `:host([data-pe-dock="right"]) .ag-pe-ear:hover,.ag-pe-root[data-pe-dock="right"] .ag-pe-ear:hover{background:${high}!important;color:${ink1}!important;border:0!important}`,
      `:host([data-pe-dock="top"]) .ag-pe-ear,.ag-pe-root[data-pe-dock="top"] .ag-pe-ear,.ag-pe-undo{border:0!important;background:${surface}!important;box-shadow:${shadowE1}!important}`,
      `.ag-pe-menu,.ag-pe-panel,.ag-pe-toast{border:0!important;outline:0!important;background-color:${surface}!important;background-image:none!important;backdrop-filter:none!important;box-shadow:${shadowE2}!important}`,
      '.ag-pe-menu,.ag-pe-panel{border-radius:16px!important}',
      `.ag-pe-preview,.ag-pe-btn{border:0!important;background:${well}!important;border-radius:10px!important}`,
      '.ag-pe-sep{opacity:0.14}',
    ].join('');
  }

  function createPrismCompatController(doc) {
    compatDestroyed = false;
    const injectedStyles = new Set();
    let lastPolarity = '';
    let pulseCount = 0;
    let peCount = 0;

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

    function sync(polarity) {
      if (compatDestroyed || !doc || typeof doc.querySelectorAll !== 'function') return;
      const isLight = polarity === 'light';
      lastPolarity = isLight ? 'light' : 'dark';

      const pulseCss = buildPulseCeramicCss(isLight);
      const pulseHosts = doc.querySelectorAll('#ag-prism-pulse-bar, [data-ag-prism-pulse-bar], [data-ag-pulse-bar="true"]');
      pulseCount = 0;
      for (let i = 0; i < pulseHosts.length; i += 1) {
        const sr = pulseHosts[i]?.shadowRoot;
        if (!sr) continue;
        upsertShadowStyle(sr, PULSE_STYLE_ID, pulseCss);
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

      for (const s of Array.from(injectedStyles)) {
        if (!s || s.isConnected === false) injectedStyles.delete(s);
      }
    }

    function destroy() {
      compatDestroyed = true;
      usageInFlight = false;
      for (const s of injectedStyles) {
        try { s?.remove?.(); } catch {}
      }
      injectedStyles.clear();
      pulseCount = 0;
      peCount = 0;
    }

    return {
      sync,
      destroy,
      getDebugState: () => ({
        polarity: lastPolarity,
        pulseHostsStyled: pulseCount,
        promptEnhancerStyled: peCount,
        injectedStyleCount: injectedStyles.size,
      }),
    };
  }

  mods.prismCompat = {
    readLiveQuotas,
    readHomeTelemetry,
    requestUsageSummary,
  };
  mods.createPrismCompatController = createPrismCompatController;
})(typeof window !== 'undefined' ? window : globalThis);
