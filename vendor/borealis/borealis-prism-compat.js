(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned';
  const P_ID = 'ag-br-pulse-ceramic-css', E_ID = 'ag-br-pe-ceramic-css', D_ID = 'ag-br-dock-ceramic-css';
  const TL = 'data-br-top-last', HB = 'data-br-has-bot', BM = 'data-br-managed';
  const PC = 'data-br-primary-chip', CL = 'data-br-ctx-level', PP = 'data-br-pe-paused', PO = 'data-ag-br-pe-orig';
  const Q_CL = /claude|anthropic|gpt|openai/i, Q_GM = /gemini|google|neon|carbon|hydrogen|argon|orchestrator|wtu/i;
  const run = (f) => { try { return f(); } catch {} };
  const pos = (a, b) => { const n = Number(a ?? b); return Number.isFinite(n) && n > 0 ? n : 0; };
  const sumP = (o) => pos(o?.input, o?.inputTokens) + pos(o?.output, o?.outputTokens) + pos(o?.cacheRead, o?.cacheReadTokens) + pos(o?.cacheWrite, o?.cacheWriteTokens);

  const pMs = (r) => {
    if (typeof r === 'number' && Number.isFinite(r)) return r > 1e11 ? r : r * 1e3;
    if (typeof r === 'string' && r.trim()) { const m = Date.parse(r); return Number.isFinite(m) ? m : NaN; }
    return NaN;
  };
  const fmtEta = (r) => {
    const ms = pMs(r), df = Number.isFinite(ms) ? ms - Date.now() : 0;
    if (df <= 0) return '';
    const sc = Math.max(1, Math.round(df / 1e3)), d = Math.floor(sc / 86400), h = Math.floor((sc % 86400) / 3600), m = Math.floor((sc % 3600) / 60);
    return d > 0 ? `${d}d${h}h` : h > 0 ? `${h}h${m}m` : `${Math.max(1, m)}m`;
  };
  const pWin = (b) => {
    if (!b || typeof b !== 'object' || b.available === false || b.disabled) return null;
    const raw = b.resetAt ?? b.resetTime, rm = pMs(raw);
    if (b.expired || (Number.isFinite(rm) && rm <= Date.now())) return { pct: 100, eta: '', resetMs: null };
    const rf = Number(b.remaining ?? b.remainingFraction);
    if (!Number.isFinite(rf)) return null;
    const f = Math.max(0, Math.min(1, rf > 1 && rf <= 100 ? rf / 100 : rf));
    return { pct: Math.round(f * 100), eta: fmtEta(raw), resetMs: Number.isFinite(rm) ? rm : null };
  };
  const clsGrp = (g) => {
    if (!g || typeof g !== 'object') return 'other';
    const k = String(run(() => root.__agCsUsageCore?.quotaGroupKind?.(g)) || '').toLowerCase();
    if (k === 'claude' || k === 'partner' || k === 'gpt') return 'partner';
    if (k === 'gemini') return 'gemini';
    const w = g.windows, t = [g.id, g.groupId, g.name, g.label, g.displayName, g.description, w?.['5h']?.id || g.fiveHour?.id, w?.weekly?.id || g.weekly?.id].filter(Boolean).join(' ');
    return Q_CL.test(t) ? 'partner' : Q_GM.test(t) ? 'gemini' : 'other';
  };
  const findSnap = (anc) => {
    const tel = root.__agPrismTelemetry;
    if (tel && typeof tel === 'object') {
      const a = anc && run(() => tel.getSnapshotForBar?.(tel.getBarForView?.(anc) || anc));
      if (a?.groups?.length) return a;
      const b = run(() => tel.getLatestSnapshot?.());
      if (b?.groups?.length) return b;
    }
    const lm = root.__agPrismMetricsLast;
    if (typeof lm?.values === 'function') {
      let best = null, at0 = -1;
      run(() => {
        for (const e of lm.values()) {
          const s = e && typeof e === 'object' ? (e.snap || e) : null;
          if (!s?.groups?.length) continue;
          const at = Number(e.at || s.at || 0);
          if (at >= at0) { at0 = at; best = s; }
        }
      });
      if (best) return best;
    }
    return null;
  };
  const sumPool = (g) => {
    if (!g) return null;
    const w5 = pWin(g.windows?.['5h'] || g.fiveHour), wW = pWin(g.windows?.weekly || g.weekly);
    if (!w5 && !wW) return null;
    const pt = [];
    if (w5) pt.push(`5h ${w5.pct}%${w5.eta ? ` (${w5.eta})` : ''}`);
    if (wW) pt.push(`周 ${wW.pct}%`);
    return { pct: w5 ? w5.pct : wW.pct, pct5h: w5 ? w5.pct : null, eta5h: w5 ? w5.eta : '', resetMs5h: w5 ? w5.resetMs : null, pctWeek: wW ? wW.pct : null, etaWeek: wW ? wW.eta : '', resetMsWeek: wW ? wW.resetMs : null, text: pt.join(' · ') };
  };
  const readLiveQuotas = (anc) => {
    const sn = findSnap(anc);
    if (!Array.isArray(sn?.groups)) return { gemini: null, partner: null };
    let gm = null, pt = null;
    for (const g of sn.groups) { const k = clsGrp(g); if (k === 'gemini' && !gm) gm = g; else if (k === 'partner' && !pt) pt = g; }
    return { gemini: sumPool(gm), partner: sumPool(pt) };
  };
  const formatCompactTokens = (n) => {
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n >= 1e9) return `${(n / 1e9).toFixed(2).replace(/\.?0+$/, '')}B`;
    if (n >= 1e6) return `${(n / 1e6).toFixed(2).replace(/\.?0+$/, '')}M`;
    return n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(Math.round(n));
  };
  const addMod = (ms, mp) => {
    if (!ms || typeof ms !== 'object') return false;
    let ok = false;
    for (const [nm, v] of Object.entries(ms)) {
      const c = String(nm || '').trim();
      if (!c) continue;
      const tk = typeof v === 'number' ? pos(v, 0) : (pos(v?.total, v?.totalTokens) || sumP(v));
      if (tk > 0) { mp.set(c, (mp.get(c) || 0) + tk); ok = true; }
    }
    return ok;
  };
  const sumRec = (r) => {
    if (!r || typeof r !== 'object') return 0;
    const d = pos(r.total, r.totalTokens) || pos(r.totals?.total, r.totals?.totalTokens);
    if (d > 0) return d;
    if (!r.days || typeof r.days !== 'object') return 0;
    let s = 0;
    for (const dy of Object.values(r.days)) if (dy && typeof dy === 'object') s += pos(dy.total, dy.totalTokens) || sumP(dy);
    return s;
  };
  const accRec = (raw, dm, mm, ix) => {
    const rc = raw?.record || raw;
    if (!rc || typeof rc !== 'object') return { tokens: 0, input: 0, cacheRead: 0, id: '' };
    const sid = String(rc.cascadeId || raw?.cascadeId || raw?.id || `r:${ix}`).trim();
    let tk = 0, ip = 0, cr = 0, hm = false;
    const ds = [];
    if (rc.days && typeof rc.days === 'object') {
      for (const [dk, dy] of Object.entries(rc.days)) {
        if (!dy || typeof dy !== 'object') continue;
        const i0 = pos(dy.input, dy.inputTokens), c0 = pos(dy.cacheRead, dy.cacheReadTokens), dt = pos(dy.total, dy.totalTokens) || sumP(dy);
        tk += dt; ip += i0; cr += c0;
        if (dy.models && addMod(dy.models, mm)) hm = true;
        if (/^\d{4}-\d{2}-\d{2}/.test(dk) && (dt > 0 || pos(dy.calls, 0) > 0)) {
          const k = dk.slice(0, 10), cur = dm.get(k) || { sessions: 0, primarySessions: 0, sessionIds: new Set(), models: new Map(), tokens: 0, input: 0, cacheRead: 0 };
          if (!cur.sessionIds.has(sid)) { cur.sessionIds.add(sid); cur.sessions = cur.sessionIds.size; }
          if (dy.models) addMod(dy.models, cur.models);
          cur.tokens += dt; cur.input += i0; cur.cacheRead += c0;
          dm.set(k, cur); ds.push(k);
        }
      }
      if (ds.length) { ds.sort(); const l = dm.get(ds[ds.length - 1]); if (l) l.primarySessions += 1; }
    } else {
      tk = sumRec(rc); ip = pos(rc.totals?.input ?? rc.input, rc.totals?.inputTokens ?? rc.inputTokens); cr = pos(rc.totals?.cacheRead ?? rc.cacheRead, rc.totals?.cacheReadTokens ?? rc.cacheReadTokens);
    }
    if (!hm && !addMod(rc.models || rc.byModel || rc.totals?.models, mm) && tk > 0) {
      const m = String(rc.model || rc.lastModel || raw?.model || '').trim();
      if (m) mm.set(m, (mm.get(m) || 0) + tk);
    }
    return { tokens: tk, input: ip, cacheRead: cr, id: sid };
  };

  let uCache = null, uAt = 0, uBusy = false, dead = false;
  function requestUsageSummary(onR) {
    if (dead || uBusy || (uCache && Date.now() - uAt < 6e4)) return;
    const br = root.__agPrismUsageBridge;
    if (typeof br?.listSummaries !== 'function' || (typeof br.isOnline === 'function' && !br.isOnline())) return;
    uBusy = true;
    try {
      Promise.resolve(br.listSummaries(1e4)).then((res) => {
        uBusy = false;
        if (dead || !res || res.ok === false || res.offline || res.timeout || res.disposed) return;
        const rcs = Array.isArray(res.records) ? res.records : [], sms = Array.isArray(res.summaries) ? res.summaries : [];
        const dm = new Map(), mm = new Map(), uq = new Set();
        let tot = 0, ipS = 0, crS = 0;
        for (let i = 0; i < rcs.length; i += 1) { const p = accRec(rcs[i], dm, mm, i); tot += p.tokens; ipS += p.input; crS += p.cacheRead; if (p.id) uq.add(p.id); }
        for (const s of sms) { const id = String(s?.cascadeId || s?.id || '').trim(); if (id) uq.add(id); }
        const ses = uq.size || Math.max(sms.length, rcs.length), den = ipS + crS;
        const models = Array.from(mm.entries()).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([name, tokens]) => ({ name, tokens }));
        if (ses > 0 || tot > 0) { uCache = { sessions: ses, totalTokens: tot, cachePct: den > 0 ? Math.round((crS / den) * 100) : null, dailyMap: dm, models }; uAt = Date.now(); run(() => onR?.(uCache)); }
      }).catch(() => { uBusy = false; });
    } catch { uBusy = false; }
  }
  const readRealUsageBreakdown = () => uCache;
  function readHomeTelemetry() {
    const q = readLiveQuotas(null), segs = [];
    if (q.gemini) segs.push({ dot: 'is-cobalt', label: 'Gemini', value: `${q.gemini.pct}%` });
    if (q.partner) segs.push({ dot: 'is-sage', label: 'Claude/GPT', value: `${q.partner.pct}%` });
    if (uCache && (uCache.sessions > 0 || uCache.totalTokens > 0)) {
      if (segs.length) segs.push({ sep: true });
      const tk = formatCompactTokens(uCache.totalTokens);
      if (uCache.sessions > 0 && tk) segs.push({ dot: '', label: `${uCache.sessions} 会话`, value: tk });
      else if (uCache.sessions > 0) segs.push({ dot: '', label: '会话', value: String(uCache.sessions) });
      else if (tk) segs.push({ dot: '', label: 'Tokens', value: tk });
    }
    return { quotas: q, usage: uCache, segments: segs };
  }

  /* 100% Pure-ASCII Shadow DOM CSS Builders */
  const pal = (L) => {
    const g = (a) => L ? `rgba(22,26,36,${a})` : `rgba(0,0,0,${a})`;
    const v = L
      ? ['#eff0f3', '#fafafc', '#fff', '#f1f3f7', '#eff1f5', '#e5e8ef', '#888a9218', '#fff', '#fff', '#18191c', '#5a5e69', '#8c919e', '#246bfd', '#249a64', '#2b7a56', '#d98218', '#d982181f', '#d93846', '#d938461a', '#5a5e69', '#18191c1f', '#18191c', '#6d727e', '#aeb3bf', '#18191c16', '#3b78f6', '#7caeff', '#ebf1ff', '#246bfd', '#12162057', '#246bfd1a', '#249a641c', '#249a6416', '#246bfd1c', '#246bfd26']
      : ['#131315', '#1a1a1d', '#222328', '#17181c', '#2c2e36', '#292b32', '#ffffff11', '#2c2e36', '#24252b', '#f2f3f5', '#a0a3ac', '#6c707a', '#5b9bff', '#52c48a', '#7cc9a0', '#e3a74f', '#e3a74f26', '#ec8a94', '#ec8a9424', '#a0a3ac', '#f2f3f526', '#e4e6ec', '#979ca8', '#5d616c', '#ffffff17', '#5b9bff', '#8ec0ff', '#232c42', '#84b6ff', '#08090c9e', '#5b9bff29', '#52c48a24', '#52c48a1a', '#5b9bff24', '#5b9bff33'];
    const ks = 'sh,cv,sf,wl,hi,hv,hf,pk,sa,i1,i2,i3,ac,sg,oki,am,ms,cr,cs,ri,rt,bf,s1,s2,bt,q1,q2,pb,pi,sc,as,ss,okb,qt,pa'.split(','), o = {};
    for (let i = 0; i < ks.length; i += 1) o[ks[i]] = v[i];
    const r = (a) => L ? `,0 0 0 1px ${g(a)}` : '';
    return Object.assign(o, {
      is: L ? '0 2px 12px -4px #18191c11,0 1px 3px #18191c09' : '0 2px 10px #0000003d,0 1px 2px #00000029',
      e1: L ? '0 4px 14px -4px #161a2418,0 1px 3px #161a240e' : '0 6px 18px -6px #0000006b,0 2px 5px -1px #0000003d',
      e2: `0 14px 36px -10px ${g(L ? .145 : .52)},0 3px 10px -2px ${g(L ? .075 : .28)}${r(.035)}`,
      e3: `0 22px 50px -12px ${g(L ? .195 : .64)},0 5px 14px -2px ${g(L ? .095 : .34)}${r(.045)}`,
      dd: `drop-shadow(0 ${L ? 16 : 18}px ${L ? 28 : 30}px ${g(L ? .16 : .58)}) drop-shadow(0 ${L ? 3 : 4}px ${L ? 8 : 10}px ${g(L ? .08 : .34)})`,
    });
  };
  const M = {
    '!': '!important', d: 'border:0!important;', n: 'box-shadow:none!important;', f: 'backdrop-filter:none!important;',
    q: 'border-radius:999px!important;', z: 'border-radius:10px!important;', y: 'border-radius:16px!important;',
    v: 'background:transparent!important;', x: '.pvl-blk[data-pvl-blk="', l: 'cubic-bezier(0.22,1,0.36,1)',
    j: 'font-weight:', a: 'animation:', g: 'ease-in-out infinite', b: 'background:', r: 'border-radius:',
    s: 'box-shadow:', c: 'color:', t: 'transparent', p: 'padding:', m: 'margin:', o: 'opacity:',
    w: 'width:', h: 'height:', k: 'transition:', e: 'transform:', N: 'display:none!important',
    D: '.dock-', P: '.prism-', S: '.swiss-', E: '.ag-pe-', V: '.pvl-', Q: '.pv-', G: '.ag-pcg-',
  };
  const imp = (a) => a.join('').replace(/\$([!a-zA-Z])/g, (_, k) => M[k]);
  const vars = (p, s, pr = '--') => s.split('|').map((e) => { const i = e.indexOf(':'), k = e.slice(0, i), v = e.slice(i + 1); return `${pr}${k}:${p[v] ?? v}$!;`; }).join('');

  function mkPulse(L) {
    const p = pal(L), C = '#context-card[data-pvl="1"]', CC = '#context-card#context-card', B = '.bar>[data-card="context"]';
    const Q = '#context-card $Qqrow', L2 = '$Vleg-dots $Vld:nth-child(3) i', CM = ':host([data-ag-chat-minimal="1"])', A = 'var(--used-angle,var(--capsule-fill,12%))';
    const CP = `:is([data-card="context"],.chip[${PC}="1"])`;
    return imp([
      `:host,:host([data-pv-light="1"]){${vars(p, 'ch:i2|mu:i3|f:i1|lb:i2|card:sf|bg:sf|ct:wl|b:$t|d:$t|ac:bf|em:s1|pv-tint:bf|g0:bf')}font-family:"Google Sans Flex","Google Sans","Inter",sans-serif$!}`,
      `:host([${CL}="warn"]){--pv-tint:${p.am}$!;--g0:${p.am}$!}:host([${CL}="crit"]){--pv-tint:${p.cr}$!;--g0:${p.cr}$!}`,
      `.bar[${BM}="1"]>.chip:not([${PC}="1"]),.bar>.dot,:host $Qrail,:host #context-card $Qrail,$Qbtn,:is(.card,#context-card,${C})[hidden],${C} $xquota"][hidden]{$N}`,
      `.bar>${CP}::before{content:none$!;$N}.bar>${CP}{margin-left:0$!;$h28px$!;$p0 9px$!;gap:6px$!;$d$q$v$c${p.i2}$!;$j560$!;$n}`,
      `:host([data-t]) .bar>.chip[${PC}="1"]:not([data-card="context"]){max-width:168px$!;$o1$!;pointer-events:auto$!;$p0 9px$!;margin-left:0$!;$enone$!}:host([data-t~="5"]) ${B}{$p0$!;$d$v$n}`,
      `.bar>${CP}:is(:hover,[aria-expanded="true"]),:host([data-t~="5"]) ${B}:is(:hover,[aria-expanded="true"]){$b${p.hv}$!;$c${p.i1}$!;$n}`,
      `:host([${CL}="warn"]) ${B}{$c${p.am}$!}:host([${CL}="crit"]) ${B}{$b${p.cs}$!;$c${p.cr}$!;$d$n}`,
      `${B} #context-ring{display:inline-block$!;position:relative$!;$w14px$!;$h14px$!;flex:none$!;$r50%$!;overflow:hidden$!;$n$anone$!;$bconic-gradient(${p.ri} ${A},${p.rt} 0)$!}`,
      `:host([${CL}="warn"]) ${B} #context-ring{$bconic-gradient(${p.am} ${A},${p.rt} 0)$!}:host([${CL}="crit"]) ${B} #context-ring{$bconic-gradient(${p.cr} ${A},${p.rt} 0)$!}`,
      `${B} #context-ring::after{content:""$!;position:absolute$!;inset:2.6px$!;$wauto$!;$hauto$!;$r50%$!;$b${p.sf}$!;$n}`,
      `${B}:is(:hover,[aria-expanded="true"]) #context-ring::after{$b${p.hv}$!}:host([${CL}="crit"]) ${B} #context-ring::after{$b${p.cs}$!}`,
      `:host :is(.card,#usage-dashboard,.ud-card,$Vleg-tip):not(#_):not(#_),:host ${CC}:not([data-pvl="1"]):not([hidden]),${CM} .card:not(#_):not(#_):not([hidden]),${CM} ${CC}:not([data-pvl="1"]):not([hidden]){$b${p.sf}$!;$f$doutline:0$!;$r20px$!;$s${p.e3}$!;$c${p.i1}$!}`,
      `:host ${CC}:not([data-pvl="1"]):not([hidden]),${CM} ${CC}:not([data-pvl="1"]):not([hidden]){$p13px 15px$!;$wmin(300px,calc(100vw - 24px))$!;min-width:0$!;min-height:0$!}`,
      `:host ${CC}[data-pvl="1"]:not([hidden]),:host ${CC}[data-pvl="1"][data-ag-pulse-vial-mode="vial"]:not([hidden]),:host ${CC}[data-pvl="1"][data-ag-pulse-vial-mode="bar"]:not([hidden]),${CM} ${CC}[data-pvl="1"]:not([hidden]){display:flex$!;flex-direction:column$!;gap:0$!;$wmin(300px,calc(100vw - 24px))$!;min-width:0$!;max-width:calc(100vw - 24px)$!;min-height:0$!;$p0$!;$v$doutline:0$!;$r20px$!;$n$ffilter:${p.dd}$!;$c${p.i1}$!}`,
      `${C} $Vdeck{display:contents$!}${C} .heading{order:1$!;$m0$!;$p12px 14px 8px$!;$b${p.sf}$!;$r20px 20px 0 0$!;$c${p.i1}$!}`,
      `${C} :is($xperf"],$xctx"]){$m0$!;$p0 14px 10px$!;$b${p.sf}$!;$r0$!}${C} $xperf"]{order:2$!}${C} $xctx"]{order:3$!}`,
      `${C} $Gsec{order:4$!;$m0$!;$p2px 14px 10px$!;$b${p.sf}$!;$d$r0$!;$c${p.i2}$!}${C} #context-note{order:5$!;$m0$!;$p0 14px 10px$!;$b${p.sf}$!;$r0$!;$c${p.i3}$!}`,
      `${C}[${HB}="1"] [${TL}="1"]{$r0 0 10px 10px$!;padding-bottom:13px$!}${C}:not([${HB}="1"]) [${TL}="1"]{$r0 0 20px 20px$!;padding-bottom:14px$!}${C} $xquota"]{order:10$!;$m5px 0 0$!;$p12px 14px 13px$!;$b${p.sf}$!;$r10px 10px 20px 20px$!}`,
      `$Vkpis,$Qwell,.ud-kpi,$Qqsw,$Qqtask{$b${p.wl}$!;$d$r12px$!;$n}$Vkpi~$Vkpi,$Vblk[data-sep="1"],$Qqt{$dborder-color:$t$!}`,
      `:is($Vgear-btn,$Qqbtn,$Qcmp,.ud-tab){$b${p.wl}$!;$d$r9px$!;$c${p.i2}$!;$n}:is($Vgear-btn,$Qqbtn,$Qcmp,.ud-tab):hover,.ud-tab[aria-selected="true"]{$b${p.hv}$!;$c${p.i1}$!}`,
      `$Qqtabs{$b${p.wl}$!;$d$q$p2px$!;$n}$Qqtabs :is(button,$Qqtab){$d$q$v$c${p.i2}$!;$n}`,
      `$Qqbtn:is([aria-pressed="true"],[aria-selected="true"],[data-active="1"]),$Qqtabs :is(button,$Qqtab):is([aria-pressed="true"],[aria-selected="true"],[data-active="1"],.is-active),$Gseg [aria-pressed="true"]{$b${p.pk}$!;$c${p.i1}$!;$d$s${p.e1}$!;$j600$!}`,
      `$Vblk[data-pvl-drag="1"]{$b${p.sf}$!;$d$s${p.e3}$!;$r14px$!}.track,$Qtrk,$Qcb{$b${p.bt}$!;$d$qoverflow:hidden$!;$n}`,
      `$Qqbar{$h7px$!;$b${p.qt}$!;$d$qoverflow:hidden$!;$n}${Q}[data-warn="1"] $Qqbar{$b${p.ms}$!}${Q}[data-warn="2"] $Qqbar{$b${p.cs}$!}$Qth{$b${p.rt}$!}$Vmdot{$b${p.i2}$!}$Vmodel[data-mismatch="1"] $Vmdot{$b${p.am}$!}`,
      `$Qseg[data-layer-slice="0"],$Vleg-dots $Vld:nth-child(1) i{$b${p.bf}$!;$n}$Qseg[data-layer-slice="1"],$Vleg-dots $Vld:nth-child(2) i{$b${p.s1}$!;$n}$Qseg[data-layer-slice="2"],${L2}{$b${p.s2}$!;$n}`,
      `:host([${CL}="warn"]) :is($Qseg[data-layer-slice="2"],${L2}),$Qbw[data-warn="1"] $Qseg[data-layer-slice="2"]{$b${p.am}$!}:host([${CL}="crit"]) :is($Qseg[data-layer-slice="2"],${L2}),$Qbw[data-warn="2"] $Qseg[data-layer-slice="2"]{$b${p.cr}$!}`,
      `${Q} $Qqbar $Qqs{$h100%$!;$blinear-gradient(90deg,${p.q1},${p.q2})$!;$q$n$kwidth .32s $l$!}${Q}[data-warn="1"] $Qqbar $Qqs{$b${p.am}$!}${Q}[data-warn="2"] $Qqbar $Qqs{$b${p.cr}$!}$Qcb>i,.track>i{$blinear-gradient(90deg,${p.bf},${p.s1})$!;$q$n}`,
      `$Qpace{$d$q$b${p.wl}$!;$c${p.i2}$!;$n}$Qpace[data-pace="ok"],$Gst[data-tone="ok"]{$b${p.okb}$!;$c${p.oki}$!}$Qpace[data-pace="tight"],$Gst[data-tone="warn"]{$b${p.ms}$!;$c${p.am}$!}$Qpace[data-pace="low"],$Gst[data-tone="err"]{$b${p.cs}$!;$c${p.cr}$!}`,
      `$Glbl{$c${p.i1}$!;$j600$!}$Gst{$b${p.wl}$!;$c${p.i2}$!;$d$r7px$!}$Gseg{$b${p.wl}$!;$d$q$p3px$!;gap:2px$!}$Gbtn{$d$q$c${p.i2}$!}$Gbtn:hover{$b${p.hv}$!;$c${p.i1}$!}$Gact-btn{$b${p.wl}$!;$c${p.i1}$!;$d$q$j550$!}$Gact-btn:hover:not(:disabled){$b${p.hv}$!}`,
    ]);
  }

  function mkPe(L) {
    const p = pal(L), E = '$Eear', Z = `:is(${E},.ag-br-pe-star,.ag-br-pe-s1,.ag-br-pe-s2)`;
    const R = (s) => `:host([data-pe-dock="right"]) ${s},$Eroot[data-pe-dock="right"] ${s}`, T = (s) => `:host([data-pe-dock="top"]) ${s},$Eroot[data-pe-dock="top"] ${s}`;
    const ps = [`:host([${PP}="1"])`, ...['data-ag-cs-win-blur="1"', 'data-ag-borealis-motion="off"', 'data-ag-cs-motion="off"', 'data-ag-cs-perf-mode="performance"'].map((a) => `:host-context(html[${a}])`), `$Eroot[${PP}="1"]`].map((x) => `${x} ${Z},${x} ${E}::before`).join(',');
    const rm = ':host-context(html:not([data-ag-cs-ignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([data-ag-cs-motion="standard"]):not([data-ag-cs-motion="ultra"]))';
    return imp([
      '@keyframes agBrPeBreath{0%,100%{$escale(1);$r999px}50%{$escale(1.045);$r14px}}@keyframes agBrPeMorph{0%,100%{$r17px 14px 17px 14px;$escale(1)}50%{$r12px 17px 12px 17px;$escale(1.07)}}@keyframes agBrPeRing{0%,100%{$escale(.96);$o.48}50%{$escale(1.16);$o.9}}@keyframes agBrPeSpin{0%{$erotate(0deg) scale(1)}50%{$erotate(180deg) scale(.92)}100%{$erotate(360deg) scale(1)}}@keyframes agBrPeTwinkle{0%,100%{$o.45;$escale(.84)}50%{$o1;$escale(1.22)}}',
      `:host,:host([data-pe-theme]),$Eroot,$Eroot[data-pe-theme]{${vars(p, 'bg:sf|bg2:hi|sfc:sf|sheen:none|hov:hv|sel:wl|bdr:$t|bds:$t|bdh:$t|crs:$t|shd:e2|csh:e1|txt:i1|sec:i2|mut:i3', '--ag-prism-pe-')}}`,
      `${R(`${E}-wrap`)}{left:calc(100% + 6px)$!;bottom:14px$!;$p0$!;gap:6px$!}${R('$Emenu')}{left:calc(100% + 46px)}`,
      `${R(E)}{position:relative$!;overflow:visible$!;$w34px$!;$h34px$!;min-height:34px$!;$p0$!;$d$q$b${p.sf}$!;$s${p.is}$!;$c${p.i3}$!;$o.84$!;$ktransform .28s $l,border-radius .28s $l,background-color .18s,color .18s,box-shadow .22s,opacity .18s$!}`,
      `${E}::before{content:""$!;position:absolute$!;inset:-2px$!;$rinherit$!;$b${p.pa}$!;$o0$!;pointer-events:none$!;z-index:-1$!;$escale(.86);$kopacity .2s,transform .28s $l$!}`,
      `${R(`${E}[data-pe-has-draft="1"][data-pe-state="idle"]`)}{$o1$!;$b${p.pb}$!;$c${p.pi}$!;$s${p.e1}$!;$aagBrPeBreath 3.6s $g$!}`,
      `${R(`${E}:is(:hover,:focus-visible,[aria-expanded="true"])`)}{$o1$!;$b${p.pb}$!;$c${p.pi}$!;$r13px$!;$s${p.e2}$!;$etranslate3d(2px,-1px,0) scale(1.07)$!;$anone$!}`,
      `${E}:is(:hover,:focus-visible,[aria-expanded="true"])::before{$o.72$!;$escale(1.04)$!}`,
      `${R(`${E}:active`)}{$etranslate3d(1px,0,0) scale(.94)$!;$r16px$!;transition-duration:80ms$!}${R(`${E}[data-pe-state="running"]`)}{$o1$!;$b${p.pb}$!;$c${p.pi}$!;$s${p.e2}$!;$aagBrPeMorph 1.8s $g$!}`,
      `${E}[data-pe-state="running"]::before{$o.78$!;$aagBrPeRing 1.8s $g$!}${T(E)}{position:relative$!;$h28px$!;$p0 11px$!;$d$q$b${p.sf}$!;$s${p.e1}$!;$c${p.i2}$!;$o.94$!}`,
      `${T(`${E}:is(:hover,[data-pe-has-draft="1"],[data-pe-state="running"])`)}{$b${p.pb}$!;$c${p.pi}$!;$o1$!}$Eundo{$d$q$b${p.sf}$!;$s${p.e1}$!;$c${p.i2}$!}`,
      '.ag-br-pe-star{$w17px$!;$h17px$!;fill:currentColor$!;stroke:none$!;display:block$!;flex:none$!;overflow:visible$!;$anone$!}.ag-br-pe-s1{transform-origin:10px 10px;$ktransform .3s $l}.ag-br-pe-s2{transform-origin:15.8px 4.6px;$o.58;$ktransform .34s $l,opacity .2s}',
      `${E}:hover .ag-br-pe-s1{$erotate(14deg) scale(1.06)}${E}:hover .ag-br-pe-s2{$escale(1.24) rotate(-18deg);$o1}${E}[data-pe-state="running"] .ag-br-pe-s1{$aagBrPeSpin 2.2s cubic-bezier(.45,0,.55,1) infinite$!}${E}[data-pe-state="running"] .ag-br-pe-s2{$aagBrPeTwinkle 1.1s $g$!;$o1$!}`,
      `$Emenu,$Epanel,$Etoast{$doutline:0$!;$b${p.sf}$!;$f$s${p.e2}$!;$c${p.i1}$!}$Emenu,$Epanel{$y}$Emi{$z$d}$Esep{$o.12$!}`,
      `$Esw{$d$b${p.hi}$!}$Esw::after{$b${p.sf}$!;$s0 1px 2px #00000038$!}$Emi[data-on="1"] $Esw{$b${p.i1}$!}$Emi[data-on="1"] $Esw::after{$b${p.cv}$!}`,
      `$Epreview,$Ebtn,$Enotice{$d$b${p.wl}$!;$z$c${p.i1}$!}$Eerr{$d$b${p.cs}$!;$c${p.cr}$!;$z}$Epri{$d$q$b${p.i1}$!;$c${p.sf}$!;$j600$!}`,
      `@media (max-width:1080px){${R(`${E}-wrap`)}{left:auto$!;right:10px$!;top:-38px$!;bottom:auto$!}${R('$Emenu')}{left:auto$!;right:0$!;bottom:calc(100% + 44px)$!}${R('$Eundo')}{left:auto$!;right:calc(100% + 6px)$!;top:5px$!}}`,
      `${ps}{$anone$!;$knone$!}@media (prefers-reduced-motion:reduce){${rm} ${Z},${rm} ${E}::before{$anone$!;$knone$!}}`,
    ]);
  }

  function mkDock(L) {
    const p = pal(L), F = '$Pfold$Sdrawer', LT = ':host([data-theme="light"])';
    const h = ':host,:host([data-theme]),:host([data-dark-tone]),:host([data-theme][data-dark-tone]),:host(:not([data-theme="light"])[data-dark-tone])';
    const vs = '--font-sans:"Google Sans Flex","Google Sans","Inter","Noto Sans SC","PingFang SC","Microsoft YaHei UI",sans-serif$!;--font-mono:"Google Sans Code","JetBrains Mono",ui-monospace,monospace$!;'
      + vars(p, 'shell:sh|canvas:cv|stage:wl|stage-inner:sf|stage-bar:sh|notice:sf|seam:$t|baseline:#80869638|tick:#80869647|tick-major:#80869685|cursor:i1|qpill:hv|qpill-hover:hf|signal-off:i3', '--swiss-')
      + vars(p, 'surf:sf|surf-bd:$t|surf-in:wl|sep:#8086961c|trk:wl|trk-bd:$t|thmb:pk|thmb-bd:$t|thmb-sh:e1|seg-ink:i2', '--sw-')
      + vars(p, 'rail-bg:sh|dock-bg:cv|dock-solid:cv|group-bg:sf|group-hover:hv|recessed:wl|recessed-focus:hi|mod-card-bg:sf|ink-primary:i1|ink-secondary:i2|ink-muted:i3|seg-active-bg:pk|seg-active-ink:i1|seg-active-shadow:e1|switch-track:hi|switch-track-on:i1|switch-thumb:sf|switch-thumb-on:cv|btn-primary-bg:i1|btn-primary-bg-hover:i2|btn-primary-border:$t|btn-primary-ink:sf|rail-active-bg:sa|rail-blade:i1|accent:ac|accent-soft:as|accent-edge:$t|ok:sg|ok-soft:ss|warn:am|warn-soft:ms|hairline:$t|hairline-strong:$t|sheen-opacity:0|prism-top-sheen:none|dock-blur:none|dock-shadow:e3|radius-group:16px|radius-control:10px');
    return imp([
      `${h}{color-scheme:${L ? 'light' : 'dark'}$!;${vs}}$Pdock{$b${p.cv}$!;$f-webkit-backdrop-filter:none$!;$dborder-top-left-radius:20px$!;$s${p.e3}$!}`,
      '$Pdock::before,.rail-btn.is-active::before,$Srail-needle-fly,$Dsubtab-btn.is-active::after,$Sflip-line{$N}',
      `$Dhead{$b${p.sh}$!;$d$p12px 16px 10px$!}.head-btn{$r9px$!;$c${p.i2}$!}$Dsearch-wrap{$h30px$!;$p0 10px$!;$d$z$b${p.sf}$!;$s${p.is}$!}`,
      `$Drail{$b${p.sh}$!;$d$p12px 6px 10px$!}.rail-btn{$w36px$!;$h36px$!;$r11px$!;$m0 auto$!;$c${p.i2}$!}:is(.head-btn,.rail-btn,${F}>$Pfold-summary):hover{$b${p.hv}$!;$c${p.i1}$!}.rail-btn.is-active,${LT} .rail-btn.is-active{$b${p.sa}$!;$c${p.i1}$!;$s${p.is}$!}`,
      `$Dmain{$b${p.cv}$!;scrollbar-width:thin$!;scrollbar-color:${p.rt} $t$!}$Dmain::-webkit-scrollbar{$w5px$!;$h5px$!}$Dmain::-webkit-scrollbar-track{$v}$Dmain::-webkit-scrollbar-thumb{$b${p.rt}$!;$q}$Dmain::-webkit-scrollbar-thumb:hover{$b${p.i3}$!}button:focus:not(:focus-visible),summary:focus:not(:focus-visible){outline:0$!}`,
      `:is($Dgroup,$Pgroup,$Dcard,$Pcard,$Dprofile-card,$Dprofile-item,$Dmod-card,$Dguide-card,$Dshortcut-row,$Dmodal,$Dmodal-card,$Dtoast,$Dsearch-card,$Dmodified-row,$Dbridge-migrated,$Dbridge-ready,$Dbridge-fallback,$Dtab-ai $Dsubblock,${F}>$Pfold-body){$b${p.sf}$!;$d$y$s${p.is}$!}`,
      '$Dtab-ai $Dcard,$Dtab-system :is([data-dock-section="modules-standalone"],[data-dock-section="modules-beta"],[data-dock-section="dlc-extras"]){$v$d$n}',
      `${F},$Dgroup+${F}{$dmargin-top:8px$!}${F}>$Pfold-body{$m8px 16px 6px$!}${F}>$Pfold-summary{$m0 16px$!;$p11px 14px$!;$r12px$!;$b${p.sf}$!;$s${p.is}$!;$c${p.i2}$!}`,
      `$Dsubtabs{$d$p8px 16px 4px$!;gap:4px$!}$Dsubtab-btn{$q$p6px 10px$!;$c${p.i2}$!}$Dsubtab-btn.is-active,${LT} $Dsubtab-btn.is-active{$b${p.pk}$!;$c${p.i1}$!;$s${p.e1}$!}`,
      `:is(.seg-group,$Pseg,$Dsegment,$Dzoom-bar){$b${p.wl}$!;$d$q$p3px$!;$n}:is(.seg-btn,$Pseg-btn,$Dseg-btn,$Dzoom-btn){$d$q}`,
      `:is(.seg-btn.is-active,$Pseg-btn.is-active,$Pseg-btn[data-active="1"],$Pseg-btn[aria-pressed="true"],$Dseg-btn.is-active,$Dzoom-val,$Sflip-thumb){$b${p.pk}$!;$d$q$s${p.e1}$!;$c${p.i1}$!}`,
      `:is($Pselect,$Pinput,$Dinput,$Dtextarea){background-color:${p.wl}$!;$d$z$n$c${p.i1}$!}:is(.btn-subtle,$Dbtn,$Pbtn-ghost,$Ddlc-node,.micro-badge,$Dbadge,$Dbadge-subtle,$Dbadge-key){$b${p.wl}$!;$d$q$n$c${p.i1}$!}`,
      `:is(.btn-primary,$Dbtn-primary,$Pbtn-accent){$b${p.i1}$!;$c${p.sf}$!;$d$q$n}:is($Pswitch,$Dswitch){$d$n$q}:is($Sspecimen,$Stype-plate,.wp-current-strip$Sviewfinder){$b${p.wl}$!;$d$y$n}$Sspec-ide{$b${p.sf}$!;$d$z$s${p.e1}$!}`,
      `$Sspec-side,$Sspec-comp,$Sspec-user,$Sstatus-bar,$Dfooter-note,$Dfooter-quiet,$Pquiet-strip,$Dmod-dlc-tree{$d}.wp-strip-meta$Svf-hud,${LT} .wp-strip-meta$Svf-hud,:host([data-theme="light"][data-dark-tone="host"]) .wp-strip-meta$Svf-hud{left:8px$!;right:8px$!;bottom:8px$!;$d$z$b${p.sf}$!;$f$s${p.e1}$!}.rail-tooltip{$b${p.sf}$!;$d$z$s${p.e2}$!;$c${p.i1}$!}$Dmodal-backdrop{$b${p.sc}$!;$f}`,
    ]);
  }

  const cCache = { light: null, dark: null };
  const getCss = (L) => { const k = L ? 'light' : 'dark'; return cCache[k] || (cCache[k] = { pulse: mkPulse(L), pe: mkPe(L), dock: mkDock(L) }); };
  const setA = (el, k, v) => { if (!el || typeof el.getAttribute !== 'function') return; if (v) { if (el.getAttribute(k) !== v) el.setAttribute(k, v); } else if (el.getAttribute(k) !== null) el.removeAttribute(k); };
  const isV = (e) => !(!e || e.hidden || e.getAttribute?.('hidden') !== null) && !(e.id === 'context-note' && !String(e.textContent || '').trim());
  const starSvg = (doc) => (typeof doc?.createElementNS !== 'function' ? null : run(() => {
    const s = doc.createElementNS(SVG_NS, 'svg');
    s.setAttribute('class', 'ag-br-pe-star'); s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('aria-hidden', 'true'); s.setAttribute(OWNED, '1');
    for (const [c, d] of [['ag-br-pe-s1', 'M10 1.8 C10.9 6.6 13.4 9.1 18.2 10 C13.4 10.9 10.9 13.4 10 18.2 C9.1 13.4 6.6 10.9 1.8 10 C6.6 9.1 9.1 6.6 10 1.8 Z'], ['ag-br-pe-s2', 'M15.8 2.4 C16.05 3.65 16.75 4.35 18 4.6 C16.75 4.85 16.05 5.55 15.8 6.8 C15.55 5.55 14.85 4.85 13.6 4.6 C14.85 4.35 15.55 3.65 15.8 2.4 Z']]) {
      const p = doc.createElementNS(SVG_NS, 'path'); p.setAttribute('class', c); p.setAttribute('d', d); s.appendChild(p);
    }
    return s;
  }) || null);

  function syncDual(h, sr) {
    if (!sr) return;
    const bar = sr.querySelector?.('.bar');
    if (typeof bar?.querySelectorAll === 'function') {
      const cs = Array.from(bar.querySelectorAll('button.chip[data-card], .chip[data-card]')), vis = (c) => !c.hidden && c.getAttribute?.('hidden') === null;
      const pri = cs.find((c) => c.getAttribute?.('data-card') === 'context' && vis(c)) || cs.find(vis) || null;
      setA(bar, BM, pri ? '1' : ''); for (const c of cs) setA(c, PC, c === pri ? '1' : '');
    }
    if (h) {
      const pct = parseFloat(String((sr.getElementById?.('context-percent') || sr.querySelector?.('#context-percent'))?.textContent || '').replace(/[^\d.]/g, ''));
      const crit = h.getAttribute?.('data-pv-crit') === '1' || Boolean(sr.querySelector?.('.pv-bw[data-warn="2"]')) || (Number.isFinite(pct) && pct >= 85);
      const warn = !crit && (Boolean(sr.querySelector?.('.pv-bw[data-warn="1"]')) || (Number.isFinite(pct) && pct >= 70));
      setA(h, CL, crit ? 'crit' : warn ? 'warn' : '');
    }
    const card = sr.getElementById?.('context-card') || sr.querySelector?.('#context-card');
    if (!card) return;
    setA(card, HB, isV(card.querySelector?.('.pvl-blk[data-pvl-blk="quota"]')) ? '1' : '');
    const cands = ['#context-note', '.ag-pcg-sec', '.pvl-blk[data-pvl-blk="ctx"]', '.pvl-blk[data-pvl-blk="perf"]', '.heading'].map((s) => card.querySelector?.(s)).filter(Boolean);
    const last = cands.find(isV) || null;
    for (const n of cands) setA(n, TL, n === last ? '1' : '');
  }
  const clrDual = (h, sr) => run(() => {
    h?.removeAttribute?.(CL); sr?.querySelector?.('.bar')?.removeAttribute?.(BM);
    sr?.querySelectorAll?.(`[${PC}]`)?.forEach?.((n) => n.removeAttribute(PC));
    (sr?.getElementById?.('context-card') || sr?.querySelector?.('#context-card'))?.removeAttribute?.(HB);
    sr?.querySelectorAll?.(`[${TL}]`)?.forEach?.((n) => n.removeAttribute(TL));
  });
  const pePaused = (doc, f) => {
    if (f === true || doc?.hidden) return true;
    const h = doc?.documentElement;
    return typeof h?.getAttribute === 'function' && (h.getAttribute('data-ag-cs-win-blur') === '1' || h.getAttribute('data-ag-borealis-motion') === 'off' || h.getAttribute('data-ag-cs-motion') === 'off' || h.getAttribute('data-ag-cs-perf-mode') === 'performance');
  };

  function createPrismCompatController(doc) {
    dead = false;
    const sts = new Set(), pObs = new Map(), pTm = new Map(), rts = new Map(), peR = new Map();
    let lPol = '', susp = false, pN = 0, eN = 0, dN = 0;
    const clrT = (h) => { const t = pTm.get(h); if (t) { run(() => root.clearTimeout?.(t)); pTm.delete(h); } };
    function prune() {
      for (const [h, o] of Array.from(pObs.entries())) if (!h || h.isConnected === false) { run(() => o.disconnect()); pObs.delete(h); clrT(h); }
      for (const [h, sr] of Array.from(rts.entries())) if (!h || h.isConnected === false || h.shadowRoot !== sr) rts.delete(h);
      for (const [h, r] of Array.from(peR.entries())) if (!h || h.isConnected === false) { run(() => r.star?.remove?.()); peR.delete(h); }
      for (const s of Array.from(sts)) if (!s || s.isConnected === false) sts.delete(s);
    }
    function upsert(bx, id, css) {
      if (!bx || typeof doc?.createElement !== 'function') return;
      let s = bx.getElementById?.(id) || bx.querySelector?.(`#${id}`);
      if (!s) { s = doc.createElement('style'); s.id = id; s.setAttribute(OWNED, '1'); bx.appendChild(s); }
      else if (bx.lastChild !== s) bx.appendChild(s);
      if (s.__agCssRef !== css) { if (s.textContent !== css) s.textContent = css; s.__agCssRef = css; }
      sts.add(s);
    }
    function upPe(h, tg) {
      const btn = tg?.querySelector?.('.ag-pe-ear');
      if (!btn) return;
      const cur = btn.querySelector?.('.ag-br-pe-star');
      if (cur) { const r = peR.get(h); if (r) r.star = cur; return; }
      const og = btn.querySelector?.('svg:not(.ag-br-pe-star)'), st = starSvg(doc);
      if (!st) return;
      if (og) { og.setAttribute(PO, '1'); if (og.style) og.style.display = 'none'; }
      run(() => { if (btn.firstChild) btn.insertBefore(st, btn.firstChild); else btn.appendChild(st); peR.set(h, { star: st, orig: og }); });
    }
    function watchP(h, sr) {
      if (!sr || pObs.has(h) || typeof root.MutationObserver !== 'function') return;
      let b = false;
      const fl = () => { pTm.delete(h); if (dead || b || h.isConnected === false) return; b = true; try { syncDual(h, sr); } finally { b = false; } };
      const o = new root.MutationObserver(() => {
        if (dead || b) return;
        if (typeof root.setTimeout !== 'function') { fl(); return; }
        clrT(h); const t = root.setTimeout(fl, 80); run(() => t?.unref?.()); pTm.set(h, t);
      });
      run(() => { o.observe(sr, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'data-pvl', 'data-ag-pulse-vial-mode', 'data-warn'] }); if (h) o.observe(h, { attributes: true, attributeFilter: ['data-pv-crit'] }); pObs.set(h, o); });
    }
    function setSuspended(nx) { susp = Boolean(nx); const p = pePaused(doc, susp); for (const h of peR.keys()) setA(h, PP, p ? '1' : ''); }
    function sync(pol, nxS) {
      if (dead || typeof doc?.querySelectorAll !== 'function') return;
      if (typeof nxS === 'boolean') susp = nxS;
      prune();
      const L = pol === 'light'; lPol = L ? 'light' : 'dark';
      const css = getCss(L);
      pN = 0;
      for (const h of doc.querySelectorAll('#ag-prism-pulse-bar, [data-ag-prism-pulse-bar], [data-ag-pulse-bar="true"]')) {
        const sr = h?.shadowRoot; if (!sr || h.isConnected === false) continue;
        upsert(sr, P_ID, css.pulse); syncDual(h, sr); watchP(h, sr); rts.set(h, sr); pN += 1;
      }
      const pP = pePaused(doc, susp); eN = 0;
      for (const h of doc.querySelectorAll('[data-testid="prism-prompt-enhancer-suite"]')) {
        const tg = h?.shadowRoot || h; if (!tg || h?.isConnected === false) continue;
        setA(h, PP, pP ? '1' : ''); upsert(tg, E_ID, css.pe); upPe(h, tg); eN += 1;
      }
      dN = 0;
      for (const h of doc.querySelectorAll('[data-testid="ag-prism-dock-host"]')) {
        const sr = h?.shadowRoot; if (!sr || h.isConnected === false) continue;
        upsert(sr, D_ID, css.dock); dN += 1;
      }
      prune();
    }
    function destroy() {
      dead = true; uBusy = false;
      for (const t of pTm.values()) run(() => root.clearTimeout?.(t)); pTm.clear();
      for (const o of pObs.values()) run(() => o.disconnect()); pObs.clear();
      for (const [h, sr] of rts.entries()) clrDual(h, sr); rts.clear();
      for (const [h, r] of peR.entries()) {
        run(() => h?.removeAttribute?.(PP)); run(() => r.star?.remove?.());
        run(() => { if (r.orig) { r.orig.removeAttribute?.(PO); if (r.orig.style) r.orig.style.display = ''; } });
      }
      peR.clear();
      for (const s of sts) run(() => s?.remove?.()); sts.clear();
      pN = 0; eN = 0; dN = 0;
    }
    return {
      sync, setSuspended, destroy,
      getDebugState: () => ({ polarity: lPol, suspended: susp, pulseHostsStyled: pN, promptEnhancerStyled: eN, dockHostsStyled: dN, injectedStyleCount: sts.size, pulseObservers: pObs.size, touchedRoots: rts.size, peIconsUpgraded: peR.size, cachedPolarities: (cCache.light ? 1 : 0) + (cCache.dark ? 1 : 0) }),
    };
  }

  mods.prismCompat = { readLiveQuotas, readHomeTelemetry, readRealUsageBreakdown, formatCompactTokens, requestUsageSummary };
  mods.createPrismCompatController = createPrismCompatController;
})(typeof window !== 'undefined' ? window : globalThis);
