(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned';
const P_ID = 'ag-br-pulse-ceramic-css', E_ID = 'ag-br-pe-ceramic-css', D_ID = 'ag-br-dock-ceramic-css';
const TL = 'data-br-top-last', HB = 'data-br-has-bot', BM = 'data-br-managed';
const PC = 'data-br-primary-chip', CL = 'data-br-ctx-level', PP = 'data-br-pe-paused', PO = 'data-ag-br-pe-orig';
const Q_CL = /claude|anthropic|gpt|openai/i, Q_GM = /gemini|google|neon|carbon|hydrogen|argon|helium|flash|orchestrator|wtu/i;
const run = (f) => { try { return f(); } catch {} }, fin = Number.isFinite, now = () => Date.now();
const pos = (a, b) => { const n = Number(a ?? b); return fin(n) && n > 0 ? n : 0; };
const sumP = (o) => pos(o?.input, o?.inputTokens) + pos(o?.output, o?.outputTokens) + pos(o?.cacheRead, o?.cacheReadTokens) + pos(o?.cacheWrite, o?.cacheWriteTokens);
const pMs = (r) => {
if (typeof r === 'number' && fin(r)) return r > 1e11 ? r : r * 1e3;
if (typeof r === 'string' && r.trim()) { const m = Date.parse(r); return fin(m) ? m : NaN; }
return NaN;
};
const fmtEta = (r) => {
const ms = pMs(r), df = fin(ms) ? ms - now() : 0;
if (df <= 0) return '';
const sc = Math.max(1, Math.round(df / 1e3)), d = Math.floor(sc / 86400), h = Math.floor((sc % 86400) / 3600), m = Math.floor((sc % 3600) / 60);
return d > 0 ? `${d}d${h}h` : h > 0 ? `${h}h${m}m` : `${Math.max(1, m)}m`;
};
const pWin = (b) => {
if (!b || typeof b !== 'object' || b.available === false || b.disabled) return null;
const raw = b.resetAt ?? b.resetTime, rm = pMs(raw);
if (b.expired || (fin(rm) && rm <= now())) return { pct: 100, eta: '', resetMs: null };
const rf = Number(b.remaining ?? b.remainingFraction);
if (!fin(rf)) return null;
const f = Math.max(0, Math.min(1, rf > 1 && rf <= 100 ? rf / 100 : rf));
return { pct: Math.round(f * 100), eta: fmtEta(raw), resetMs: fin(rm) ? rm : null };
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
if (!fin(n) || n <= 0) return '';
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
let qPend = null, qManAt = 0, qCool = 0, qCtx = '';
const isPassQ = () => {
try {
const c1 = (root.__agPrism || root.__agClaudeStyle)?.getState?.()?.cfg;
if (typeof c1?.telemetryPassiveQuotaOnly === 'boolean') return c1.telemetryPassiveQuotaOnly;
return Boolean(root.__agPrismDockStore?.getState?.()?.config?.telemetryPassiveQuotaOnly);
} catch { return false; }
};
const qCoolMs = (t = now()) => Math.max(0, qCool - t, qManAt ? Math.max(0, 5e3 - (t - qManAt)) : 0);
const getQuotaRefreshState = (t = now()) => ({ pending: Boolean(qPend), passive: isPassQ(), cooldownMs: qCoolMs(t) });
function forceRefreshQuotas(opts = {}) {
const t0 = now();
if (opts?.passiveOnly === true || isPassQ()) return Promise.resolve({ ok: false, reason: 'passive', cooldownMs: 0 });
if (qPend) return qPend;
const cd = qCoolMs(t0);
if (cd > 0) return Promise.resolve({ ok: false, reason: 'cooldown', cooldownMs: cd });
const h = root.agPulseHost, br = root.__agPrismMetricsBridge;
const fn = typeof h?.getMetrics === 'function' ? (r) => h.getMetrics(r) : (typeof br?.getMetrics === 'function' ? (r) => br.getMetrics(r) : null);
if (!fn) return Promise.resolve({ ok: false, reason: 'offline', cooldownMs: 0 });
qManAt = t0;
const req = { conversationId: null, force: true, quotaRefresh: true, manualQuotaForceRefresh: true, selectLatest: false };
qPend = Promise.resolve().then(() => fn(req)).then((sn) => {
const t = now(), nk = String(sn?.quotaContextKey || '');
if (qCtx && nk && nk !== qCtx) qCool = 0;
if (nk) qCtx = nk;
const hasQ = Boolean(sn?.groups?.length || sn?.models?.length), deg = Boolean(sn?.quotaDegraded || sn?.degraded);
if (Number(sn?.quotaCooldownMs) > 0) qCool = t + Number(sn.quotaCooldownMs);
else if (hasQ && !deg) qCool = t + 6e4;
else if (deg) qManAt = 0;
if (sn && root.__agPrismTelemetry?.updateSnapshot) run(() => root.__agPrismTelemetry.updateSnapshot(sn));
return { ok: Boolean(sn && (hasQ || sn.isUsingLocalGeminiApiKey === true)), snap: sn || null, reason: sn ? (deg ? 'degraded' : 'ok') : 'empty', cooldownMs: qCoolMs() };
}).catch(() => ({ ok: false, reason: 'error', cooldownMs: 0 })).finally(() => { qPend = null; });
return qPend;
}
function mountQuotaRefreshBtn(doc, qDock, o = {}) {
const qHd = qDock?.querySelector?.('.hv4-island-head'), clB = qHd?.querySelector?.('.hv4-island-close'), nop = { sync() {}, destroy() {} };
if (!doc || !qHd || !clB || typeof doc.createElement !== 'function') return nop;
let btn = qHd.querySelector?.('.hv4-island-refresh'), note = '', iv = 0, tm = 0, off = false;
const clrT = () => { if (tm) { run(() => root.clearTimeout?.(tm)); tm = 0; } }, clrI = () => { if (iv) { run(() => root.clearInterval?.(iv)); iv = 0; } };
const flash = (msg, ms) => { note = msg; sync(); clrT(); tm = root.setTimeout?.(() => { tm = 0; note = ''; if (!off && o.isVisible?.()) o.onHydrate?.(); }, ms) || 0; };
const P_M = '被动模式 · 仅跟随宿主同步', R_L = '刷新实时配额';
const sync = () => {
if (off || !btn) return;
const st = getQuotaRefreshState(), sec = Math.ceil(st.cooldownMs / 1e3);
btn.disabled = Boolean(st.pending || st.passive || sec > 0);
btn.setAttribute?.('data-loading', st.pending ? '1' : '0');
btn.setAttribute?.('title', st.passive ? P_M : st.pending ? '正在刷新实时配额…' : sec > 0 ? `冷却中 · ${sec}s 后可强刷` : R_L);
const lm = o.isVisible?.() && qDock.querySelector?.('.hv4-island-live-meta span:last-child');
if (lm && (st.pending || note || sec > 0)) lm.textContent = st.pending ? '正在同步实时配额…' : note || `5h / 周双窗 · 冷却 ${sec}s`;
if (sec > 0 && !iv && typeof root.setInterval === 'function') iv = root.setInterval(() => { if (off || !o.isVisible?.() || qCoolMs() <= 0) { clrI(); note = ''; if (!off && o.isVisible?.()) o.onHydrate?.(); } else sync(); }, 1e3);
};
const onClk = (ev) => {
ev?.stopPropagation?.();
if (ev?.isTrusted === false || off) return;
o.onAudio?.();
const st = getQuotaRefreshState();
if (st.passive) return flash(P_M, 2400);
if (st.cooldownMs > 0) return sync();
note = ''; sync();
void Promise.resolve(forceRefreshQuotas()).then((r) => {
if (off) return;
o.onHydrate?.(); sync();
if (r?.reason === 'passive') flash(P_M, 2400);
else if (!r?.ok && r?.reason !== 'cooldown') flash('暂未获取新快照 · 稍后再试', 2600);
});
sync();
};
if (!btn) {
btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'hv4-island-refresh';
for (const [k, v] of [[OWNED, '1'], ['data-testid', 'borealis-quota-refresh-btn'], ['aria-label', R_L], ['title', R_L]]) btn.setAttribute(k, v);
if (typeof doc.createElementNS === 'function') {
const sv = doc.createElementNS(SVG_NS, 'svg'), pt = doc.createElementNS(SVG_NS, 'path');
for (const [k, v] of [['viewBox', '0 0 24 24'], ['width', '14'], ['height', '14'], ['fill', 'none'], ['stroke', 'currentColor'], ['stroke-width', '2'], ['stroke-linecap', 'round'], ['stroke-linejoin', 'round']]) sv.setAttribute(k, v);
pt.setAttribute('d', 'M21 12a9 9 0 1 1-2.64-6.36L21 8M21 3v5h-5'); sv.appendChild(pt); btn.appendChild(sv);
}
const acts = doc.createElement('div'), p = clB.parentNode; acts.className = 'hv4-island-head-right'; acts.setAttribute(OWNED, '1');
if (p?.insertBefore) p.insertBefore(acts, clB); else p?.appendChild?.(acts); acts.appendChild(btn); acts.appendChild(clB); btn.addEventListener?.('click', onClk);
}
return { sync, destroy() { off = true; clrI(); clrT(); run(() => btn?.removeEventListener?.('click', onClk)); } };
}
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
const { k: PK_S, l: PL_S, d: PD_S, o: OV_K_S, m: OV_M } = JSON.parse('{"k":"sh,cv,sf,wl,hi,hv,hf,pk,sa,i1,i2,i3,ac,sg,oi,am,ms,cr,cs,ri,rt,bf,s1,s2,bt,q1,q2,pb,pi,sc,as,ss,ob,qt,pa","l":"f1ece6 f8f5f0 fff eee8e0 ebe4dc e6ddd3 888a9218 fff f3e2d3 241d19 584c44 786b61 c25e28 249a64 2b7a56 d98218 d982181f d93846 d938461a 5a5e69 18191c1f 18191c 6d727e aeb3bf 18191c16 c25e28 e08b58 f4e7da 8a4319 12162057 c25e281c 249a641c 249a6416 c25e281f c25e2829","d":"101318 171b22 1f242e 141820 282f3c 252c38 ffffff11 282f3c 1c2d3d f0f4f8 9ba8b8 7b8899 4fc3e8 52c48a 7cc9a0 e3a74f e3a74f26 ec8a94 ec8a9424 a0a3ac f2f3f526 e4e6ec 979ca8 5d616c ffffff17 4fc3e8 8adcf5 1b2a38 9ee0f8 08090c9e 4fc3e826 52c48a24 52c48a1a 4fc3e824 4fc3e833","o":"sh,cv,sf,wl,hi,hv,sa,i1,i2,i3,ac,pb,pi","m":{"1p":"eaf1ee f4f8f6 fff e6efeb e1ebe7 dbe7e2 d9efe7 162420 465b54 657a72 1d836b dff2eb 115e4b","1l":"efecf6 f7f5fb fff ece7f5 e7e2f2 e2dbf0 e8dff9 201a2e 534968 736889 7350c4 ede5fa 58369e","1d":"ebf0f5 f4f7fa fff e6edf4 e1e9f2 dbe5f0 dceaf6 15202b 47586b 66788c 2b76a8 e2eef8 1a5276","0t":"151211 1c1816 25201d 191513 302925 2c2522 35251c f5efea aea29a 8a7e76 e6915c 31231b f5b88f","0p":"101514 161d1b 1e2724 131a18 27332f 242f2b 1a302a edf5f2 9cb0a9 788e86 5ec4a6 192c27 9be2cd","0l":"131118 1a1721 231f2c 17141d 2e293a 2a2535 2b2240 f2eff9 a49cb7 827a96 a98ef5 27203a cbb8ff"}}');
const PK = PK_S.split(','), PL = PL_S.split(' '), PD = PD_S.split(' '), OV_K = OV_K_S.split(','), MK = { porcelain: 'p', lilac_mint: 'l', deep_night: 'd', terracotta: 't' };
const pal = (L, pr) => {
const g = (a) => L ? `rgba(22,26,36,${a})` : `rgba(0,0,0,${a})`, v = L ? PL : PD, o = {};
for (let i = 0; i < PK.length; i += 1) o[PK[i]] = `#${v[i]}`;
const ov = OV_M[`${L ? 1 : 0}${MK[pr] || ''}`];
if (ov) { const vs = ov.split(' '); for (let i = 0; i < OV_K.length; i += 1) o[OV_K[i]] = `#${vs[i]}`; o.q1 = o.ac; o.q2 = o.pi; o.as = o.ac + (L ? '1c' : '26'); o.qt = o.ac + (L ? '1f' : '24'); o.pa = o.ac + (L ? '29' : '33'); if (!L) o.pk = o.hi; }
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
H: ':not([hidden])', K: '#context-card', U: 'data-pvl="1"', X: '[aria-expanded="true"]',
Y: '[aria-pressed="true"]', Z: '[aria-selected="true"]', R: 'data-pe-state="running"',
A: 'ag-br-pe-', C: 'data-ag-cs-', L: 'data-theme="light"', F: 'position:relative!important;',
O: 'overflow:hidden!important;', I: 'data-layer-slice="', J: '[data-warn="', T: 'is-active',
u: '.bar>[data-card="context"]', i: '#context-card[data-pvl="1"]', B: '#context-card#context-card',
M: '#context-card .pv-qrow', W: ':host([data-ag-chat-minimal="1"])',
0: BM, 1: PC, 2: CL, 3: HB, 4: TL, 5: ':is([data-card="context"],.chip[data-br-primary-chip="1"])',
6: 'var(--used-angle,var(--capsule-fill,12%))', 7: '.pvl-leg-dots .pvl-ld:nth-child(3) i',
8: '.prism-fold.swiss-drawer', 9: ':host([data-theme="light"])',
};
const imp = (p, s) => s.replace(/\$([!a-zA-Z0-9])|\^([a-z0-9]{2})|\?([a-z0-9]{2})/g, (_, a, b, c) => (a ? M[a] : (b ? `${p[b]}!important` : p[c])));
const vars = (p, s, pr = '--') => s.split('|').map((e) => { const i = e.indexOf(':'), k = e.slice(0, i), v = e.slice(i + 1); return `${pr}${k}:${p[v] ?? v}$!;`; }).join('');
function mkPulse(L, pr) {
const p = pal(L, pr);
return imp(p,
':host,:host([data-pv-light="1"]){' + vars(p, 'ch:i2|mu:i3|f:i1|lb:i2|card:sf|bg:sf|ct:wl|b:$t|d:$t|ac:bf|em:s1|pv-tint:bf|g0:bf') + 'font-family:"Google Sans Flex","Google Sans","Inter",sans-serif$!}' +
':host([data-br-ctx-level="warn"]){--pv-tint:^am;--g0:^am}:host([data-br-ctx-level="crit"]){--pv-tint:^cr;--g0:^cr}' +
'.bar[$0="1"]>.chip:not([$1="1"]),.bar>.dot,:host $Qrail,:host $K $Qrail,.pv-btn,:is(.card,$K,$i)[hidden],$i $xquota"][hidden]{$N}' +
'.bar>$5::before{content:none$!;$N}.bar>$5{margin-left:0$!;$h28px$!;$p0 9px$!;gap:6px$!;$d$q$v$c^i2;$j560$!;$n}' +
':host([data-t]) .bar>.chip[$1="1"]:not([data-card="context"]){max-width:168px$!;$o1$!;pointer-events:auto$!;$p0 9px$!;margin-left:0$!;$enone$!}:host([data-t~="5"]) $u{$p0$!;$d$v$n}' +
'.bar>$5:is(:hover,$X),:host([data-t~="5"]) $u:is(:hover,$X){$b^hv;$c^i1;$n}' +
':host([$2="warn"]) $u{$c^am}:host([$2="crit"]) $u{$b^cs;$c^cr;$d$n}' +
'$u #context-ring{display:inline-block$!;$F$w14px$!;$h14px$!;flex:none$!;$r50%$!;$O$n$anone$!;$bconic-gradient(?ri $6,?rt 0)$!}' +
':host([$2="warn"]) $u #context-ring{$bconic-gradient(?am $6,?rt 0)$!}:host([$2="crit"]) $u #context-ring{$bconic-gradient(?cr $6,?rt 0)$!}' +
'$u #context-ring::after{content:""$!;position:absolute$!;inset:2.6px$!;$wauto$!;$hauto$!;$r50%$!;$b^sf;$n}' +
'$u:is(:hover,$X) #context-ring::after{$b^hv}:host([$2="crit"]) $u #context-ring::after{$b^cs}' +
':host :is(.card,#usage-dashboard,.ud-card,$Vleg-tip):not(#_):not(#_),:host $B:not([$U]),$W .card:not(#_):not(#_),$W $B:not([$U]){$b^sf;$f$doutline:0$!;$r20px$!;$s^e3;$c^i1}' +
':host $B:not([$U]),$W $B:not([$U]){$p13px 15px$!;$wmin(300px,calc(100vw - 24px))$!;min-width:0$!;min-height:0$!;transition:opacity .12s ease,transform .12s ease$!}' +
':host $B[$U],:host $B[$U][data-ag-pulse-vial-mode="vial"],:host $B[$U][data-ag-pulse-vial-mode="bar"],$W $B[$U]{display:flex$!;flex-direction:column$!;gap:0$!;$wmin(300px,calc(100vw - 24px))$!;min-width:0$!;max-width:calc(100vw - 24px)$!;min-height:0$!;$p0$!;$v$doutline:0$!;$r20px$!;$n$ffilter:^dd;$c^i1;transition:opacity .12s ease,transform .12s ease$!}' +
':host $B[hidden],:host $B[$U][hidden]{$N}' +
'$i $Vdeck{display:contents$!}$i .heading{order:1$!;$m0$!;$p12px 14px 8px$!;$b^sf;$r20px 20px 0 0$!;$c^i1}' +
'$i :is($xperf"],$xctx"]){$m0$!;$p0 14px 10px$!;$b^sf;$r0$!}$i $xperf"]{order:2$!}$i $xctx"]{order:3$!}' +
'$i $Gsec{order:4$!;$m0$!;$p2px 14px 10px$!;$b^sf;$d$r0$!;$c^i2}$i #context-note{order:5$!;$m0$!;$p0 14px 10px$!;$b^sf;$r0$!;$c^i3}' +
'$i[$3="1"] [$4="1"]{$r0 0 10px 10px$!;padding-bottom:13px$!}$i:not([$3="1"]) [$4="1"]{$r0 0 20px 20px$!;padding-bottom:14px$!}$i $xquota"]{order:10$!;$m5px 0 0$!;$p12px 14px 13px$!;$b^sf;$r10px 10px 20px 20px$!}' +
'$Vkpis,$Qwell,.ud-kpi,$Qqsw,$Qqtask{$b^wl;$d$r12px$!;$n}$Vkpi~$Vkpi,$Vblk[data-sep="1"],$Qqt{$dborder-color:$t$!}' +
':is($Vgear-btn,$Qqbtn,$Qcmp,.ud-tab){$b^wl;$d$r9px$!;$c^i2;$n}:is($Vgear-btn,$Qqbtn,$Qcmp,.ud-tab):hover,.ud-tab$Z{$b^hv;$c^i1}' +
'$Qqtabs{$b^wl;$d$q$p2px$!;$n}$Qqtabs :is(button,$Qqtab){$d$q$v$c^i2;$n}' +
'$Qqbtn:is($Y,$Z,[data-active="1"]),$Qqtabs :is(button,$Qqtab):is($Y,$Z,[data-active="1"],.$T),$Gseg $Y{$b^pk;$c^i1;$d$s^e1;$j600$!}' +
'$Vblk[data-pvl-drag="1"]{$b^sf;$d$s^e3;$r14px$!}.track,$Qtrk,$Qcb{$b^bt;$d$q$O$n}' +
'$Qqbar{$h7px$!;$b^qt;$d$q$O$n}$M$J1"] $Qqbar{$b^ms}$M$J2"] $Qqbar{$b^cs}$Qth{$b^rt}$Vmdot{$b^i2}$Vmodel[data-mismatch="1"] $Vmdot{$b^am}' +
'$Qseg[$I0"],$7{$b^bf;$n}$Qseg[$I1"],$Vleg-dots $Vld:nth-child(2) i{$b^s1;$n}$Qseg[$I2"],$7{$b^s2;$n}' +
':host([$2="warn"]) :is($Qseg[$I2"],$7),$Qbw$J1"] $Qseg[$I2"]{$b^am}:host([$2="crit"]) :is($Qseg[$I2"],$7),$Qbw$J2"] $Qseg[$I2"]{$b^cr}' +
'$M $Qqbar $Qqs{$h100%$!;$blinear-gradient(90deg,?q1,?q2)$!;$q$n$kwidth .32s $l$!}$M$J1"] $Qqbar $Qqs{$b^am}$M$J2"] $Qqbar $Qqs{$b^cr}$Qcb>i,.track>i{$blinear-gradient(90deg,?bf,?s1)$!;$q$n}' +
'$Qpace{$d$q$b^wl;$c^i2;$n}$Qpace[data-pace="ok"],$Gst[data-tone="ok"]{$b^ob;$c^oi}$Qpace[data-pace="tight"],$Gst[data-tone="warn"]{$b^ms;$c^am}$Qpace[data-pace="low"],$Gst[data-tone="err"]{$b^cs;$c^cr}' +
'$Glbl{$c^i1;$j600$!}$Gst{$b^wl;$c^i2;$d$r7px$!}$Gseg{$b^wl;$d$q$p3px$!;gap:2px$!}$Gbtn{$d$q$c^i2}$Gbtn:hover{$b^hv;$c^i1}$Gact-btn{$b^wl;$c^i1;$d$q$j550$!}$Gact-btn:hover:not(:disabled){$b^hv}'
);
}
function mkPe(L, pr) {
const p = pal(L, pr), Z = ':is($Eear,.$Astar,.$As1,.$As2)';
const pOff = ['data-ag-borealis-motion="off"', '$Cmotion="off"', '$Cperf-mode="performance"'].map((a) => ':host-context(html[' + a + '])').map((x) => `${x} ${Z},${x} $Eear::before`).join(',');
const pPau = [':host([' + PP + '="1"])', ':host-context(html[$Cwin-blur="1"])', '$Eroot[' + PP + '="1"]'].map((x) => `${x} ${Z},${x} $Eear::before`).join(',');
const rm = ':host-context(html:not([$Cignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([$Cmotion="standard"]):not([$Cmotion="ultra"]))';
return imp(p,
'@keyframes agBrPeBreath{0%,100%{$escale(1);$r999px}50%{$escale(1.045);$r14px}}@keyframes agBrPeMorph{0%,100%{$r17px 14px 17px 14px;$escale(1)}50%{$r12px 17px 12px 17px;$escale(1.07)}}@keyframes agBrPeRing{0%,100%{$escale(.96);$o.48}50%{$escale(1.16);$o.9}}@keyframes agBrPeSpin{0%{$erotate(0deg) scale(1)}50%{$erotate(180deg) scale(.92)}100%{$erotate(360deg) scale(1)}}@keyframes agBrPeTwinkle{0%,100%{$o.45;$escale(.84)}50%{$o1;$escale(1.22)}}' +
':host,:host([data-pe-theme]),$Eroot,$Eroot[data-pe-theme]{' + vars(p, 'bg:sf|bg2:hi|sfc:sf|sheen:none|hov:hv|sel:wl|bdr:$t|bds:$t|bdh:$t|crs:$t|shd:e2|csh:e1|txt:i1|sec:i2|mut:i3', '--ag-prism-pe-') + '}' +
':host([data-pe-dock="right"]) $Eear-wrap,$Eroot[data-pe-dock="right"] $Eear-wrap{left:calc(100% + 6px)$!;bottom:14px$!;$p0$!;gap:6px$!}:host([data-pe-dock="right"]) $Emenu,$Eroot[data-pe-dock="right"] $Emenu{left:calc(100% + 46px)}' +
':host([data-pe-dock="right"]) $Eear,$Eroot[data-pe-dock="right"] $Eear{$Foverflow:visible$!;$w34px$!;$h34px$!;min-height:34px$!;$p0$!;$d$q$b^sf;$s^is;$c^i3;$o.84$!;$ktransform .28s $l,border-radius .28s $l,background-color .18s,color .18s,box-shadow .22s,opacity .18s$!}' +
'$Eear::before{content:""$!;position:absolute$!;inset:-2px$!;$rinherit$!;$b^pa;$o0$!;pointer-events:none$!;z-index:-1$!;$escale(.86);$kopacity .2s,transform .28s $l$!}' +
':host([data-pe-dock="right"]) $Eear[data-pe-has-draft="1"][data-pe-state="idle"],$Eroot[data-pe-dock="right"] $Eear[data-pe-has-draft="1"][data-pe-state="idle"]{$o1$!;$b^pb;$c^pi;$s^e1;$aagBrPeBreath 3.6s $g$!}' +
':host([data-pe-dock="right"]) $Eear:is(:hover,:focus-visible,$X),$Eroot[data-pe-dock="right"] $Eear:is(:hover,:focus-visible,$X){$o1$!;$b^pb;$c^pi;$r13px$!;$s^e2;$etranslate3d(2px,-1px,0) scale(1.07)$!;$anone$!}' +
'$Eear:is(:hover,:focus-visible,$X)::before{$o.72$!;$escale(1.04)$!}' +
':host([data-pe-dock="right"]) $Eear:active,$Eroot[data-pe-dock="right"] $Eear:active{$etranslate3d(1px,0,0) scale(.94)$!;$r16px$!;transition-duration:80ms$!}:host([data-pe-dock="right"]) $Eear[$R],$Eroot[data-pe-dock="right"] $Eear[$R]{$o1$!;$b^pb;$c^pi;$s^e2;$aagBrPeMorph 1.8s $g$!}' +
'$Eear[$R]::before{$o.78$!;$aagBrPeRing 1.8s $g$!}:host([data-pe-dock="top"]) $Eear,$Eroot[data-pe-dock="top"] $Eear{$F$h28px$!;$p0 11px$!;$d$q$b^sf;$s^e1;$c^i2;$o.94$!}' +
':host([data-pe-dock="top"]) $Eear:is(:hover,[data-pe-has-draft="1"],[$R]),$Eroot[data-pe-dock="top"] $Eear:is(:hover,[data-pe-has-draft="1"],[$R]){$b^pb;$c^pi;$o1$!}$Eundo{$d$q$b^sf;$s^e1;$c^i2}' +
'.$Astar{$w17px$!;$h17px$!;fill:currentColor$!;stroke:none$!;display:block$!;flex:none$!;overflow:visible$!;$anone$!}.$As1{transform-origin:10px 10px;$ktransform .3s $l}.$As2{transform-origin:15.8px 4.6px;$o.58;$ktransform .34s $l,opacity .2s}' +
'$Eear:hover .$As1{$erotate(14deg) scale(1.06)}$Eear:hover .$As2{$escale(1.24) rotate(-18deg);$o1}$Eear[$R] .$As1{$aagBrPeSpin 2.2s cubic-bezier(.45,0,.55,1) infinite$!}$Eear[$R] .$As2{$aagBrPeTwinkle 1.1s $g$!;$o1$!}' +
'$Emenu,$Epanel,$Etoast{$doutline:0$!;$b^sf;$f$s^e2;$c^i1}$Emenu,$Epanel{$y}$Emi{$z$d}$Esep{$o.12$!}' +
'$Esw{$d$b^hi}$Esw::after{$b^sf;$s0 1px 2px #00000038$!}$Emi[data-on="1"] $Esw{$b^i1}$Emi[data-on="1"] $Esw::after{$b^cv}' +
'$Epreview,$Ebtn,$Enotice{$d$b^wl;$z$c^i1}$Eerr{$d$b^cs;$c^cr;$z}$Epri{$d$q$b^i1;$c^sf;$j600$!}' +
'@media (max-width:1080px){:host([data-pe-dock="right"]) $Eear-wrap,$Eroot[data-pe-dock="right"] $Eear-wrap{left:auto$!;right:10px$!;top:-38px$!;bottom:auto$!}:host([data-pe-dock="right"]) $Emenu,$Eroot[data-pe-dock="right"] $Emenu{left:auto$!;right:0$!;bottom:calc(100% + 44px)$!}:host([data-pe-dock="right"]) $Eundo,$Eroot[data-pe-dock="right"] $Eundo{left:auto$!;right:calc(100% + 6px)$!;top:5px$!}}' +
pPau + '{animation-play-state:paused$!}' + pOff + '{$anone$!;$knone$!}@media (prefers-reduced-motion:reduce){' + rm + ' ' + Z + ',' + rm + ' $Eear::before{$anone$!;$knone$!}}'
);
}
const DK_V = 'sh,cv,sf,wl,hi,hv,hf,pk,sa,i1,i2,i3,ac,as,sg,ss,am,ms,rt,sc,is,e1,e2,e3'.split(',');
const DK_R = Object.fromEntries(DK_V.map((k) => [k, `var(--br-${k})`]));
const defBr = (p) => DK_V.map((k) => `--br-${k}:${p[k]};`).join('');
function mkDock(L, pr) {
const pD = pal(false, pr), pL = pal(true, pr), v = DK_R;
const vs = '--font-sans:"Google Sans Flex","Google Sans","Inter","Noto Sans SC","PingFang SC","Microsoft YaHei UI",sans-serif$!;--font-mono:"Google Sans Code","JetBrains Mono","Cascadia Code",ui-monospace,SFMono-Regular,"PingFang SC","Microsoft YaHei UI","Noto Sans SC",monospace$!;'
+ vars(v, 'shell:sh|canvas:cv|stage:wl|stage-inner:sf|stage-bar:sh|notice:sf|seam:$t|baseline:#80869638|tick:#80869647|tick-major:#80869685|cursor:i1|qpill:hv|qpill-hover:hf|signal-off:i3', '--swiss-')
+ vars(v, 'surf:sf|surf-bd:$t|surf-in:wl|sep:#8086961c|trk:wl|trk-bd:$t|thmb:pk|thmb-bd:$t|thmb-sh:e1|seg-ink:i2', '--sw-')
+ vars(v, 'rail-bg:sh|dock-bg:cv|dock-solid:cv|group-bg:sf|group-hover:hv|recessed:wl|recessed-focus:hi|mod-card-bg:sf|ink-primary:i1|ink-secondary:i2|ink-muted:i3|seg-active-bg:pk|seg-active-ink:i1|seg-active-shadow:e1|switch-track:hi|switch-track-on:i1|switch-thumb:sf|switch-thumb-on:cv|btn-primary-bg:i1|btn-primary-bg-hover:i2|btn-primary-border:$t|btn-primary-ink:sf|rail-active-bg:sa|rail-blade:i1|accent:ac|accent-soft:as|accent-edge:$t|ok:sg|ok-soft:ss|warn:am|warn-soft:ms|hairline:$t|hairline-strong:$t|sheen-opacity:0|prism-top-sheen:none|dock-blur:none|dock-shadow:e3|radius-group:16px|radius-control:10px');
const DS = (s) => `[data-dock-section="${s}"]`, B0 = '.is-ok,.is-warn,.is-danger', MB = `:where(:not(${B0}))`, EX = `${DS('dlc-extras')}>$Ddlc-node`;
return `:host,:host([data-dark-tone]){color-scheme:${L ? 'light' : 'dark'}!important;${defBr(L ? pL : pD)}${imp(v, vs)}}`
+ `:host([data-theme="dark"]),:host([data-theme="dark"][data-dark-tone]){color-scheme:dark!important;${defBr(pD)}}`
+ `:host([data-theme="light"]),:host([data-theme="light"][data-dark-tone]){color-scheme:light!important;${defBr(pL)}}`
+ imp(v,
':host-context(html.ag-th-sw) :is($Pdock,$Dmain,$Dhead,$Drail,$Dsearch-wrap,$Dgroup,$Dcard,$Ddlc-node,.pd-theme-ext-slot,.btn-primary,.btn-subtle,.rail-btn,.head-btn){$knone$!}' +
'$Pdock{$b^cv;$f-webkit-backdrop-filter:none$!;$dborder-top-left-radius:20px$!;$s^e3}' +
'$Pdock::before,.rail-btn.$T::before,$Srail-needle-fly,$Dsubtab-btn.$T::after,$Sflip-line{$N}' +
'$Dhead{$b^sh;$d$p12px 16px 10px$!}.head-btn{$r9px$!;$c^i2}$Dsearch-wrap{$h30px$!;$p0 10px$!;$d$z$b^sf;$s^is}' +
'$Drail{$b^sh;$d$p12px 6px 10px$!}.rail-btn{$w36px$!;$h36px$!;$r11px$!;$m0 auto$!;$c^i2}:is(.head-btn,.rail-btn,$8>$Pfold-summary):hover{$b^hv;$c^i1}.rail-btn.$T,$9 .rail-btn.$T{$b^sa;$c^i1;$s^is}' +
'$Dmain{$b^cv;scrollbar-width:thin$!;scrollbar-color:?rt $t$!}$Dmain::-webkit-scrollbar{$w5px$!;$h5px$!}$Dmain::-webkit-scrollbar-track{$v}$Dmain::-webkit-scrollbar-thumb{$b^rt;$q}$Dmain::-webkit-scrollbar-thumb:hover{$b^i3}button:focus:not(:focus-visible),summary:focus:not(:focus-visible){outline:0$!}' +
':is($Dgroup,$Pgroup,$Dcard,$Pcard,$Dprofile-card,$Dprofile-item,$Dmod-card,$Dguide-card,$Dshortcut-row,$Dmodal,$Dmodal-card,$Dtoast,$Dsearch-card,$Dmodified-row,$Dbridge-migrated,$Dbridge-ready,$Dbridge-fallback),$Dtab-ai $Dsubblock{$b^sf;$d$y$s^is}' +
'$Dtab-ai $Dcard,$Dtab-system :is(' + 'modules-standalone,modules-suite,modules-beta,dlc-extras'.split(',').map(DS).join(',') + '){$v$d$n$r0$!}' +
'$8,$Dgroup+$8{$dmargin-top:8px$!}$8>$Pfold-body{$m8px 16px 6px$!;$b^sf;$d$y$s^is}$8>$Pfold-summary{$m0 16px$!;$p11px 14px$!;$r12px$!;$b^sf;$s^is;$c^i2}' +
'$Dsubtabs{$d$p8px 16px 4px$!;gap:4px$!}$Dsubtab-btn{$q$p6px 10px$!;$c^i2}$Dsubtab-btn.$T,$9 $Dsubtab-btn.$T{$b^pk;$c^i1;$s^e1}' +
':is(.seg-group,$Pseg,$Dsegment,$Dzoom-bar){$b^wl;$d$q$p3px$!;$n}:is(.seg-btn,$Pseg-btn,$Dseg-btn,$Dzoom-btn){$d$q}' +
':is(.seg-btn.$T,$Pseg-btn.$T,$Pseg-btn[data-active="1"],$Pseg-btn$Y,$Dseg-btn.$T,$Dzoom-val,$Sflip-thumb){$b^pk;$d$q$s^e1;$c^i1}' +
':is($Pselect,$Pinput,$Dinput,$Dtextarea){background-color:^wl;$d$z$n$c^i1}:is(.btn-subtle,$Dbtn,$Pbtn-ghost,$Dbadge-subtle,$Dbadge-key),$Dbadge' + MB + ',.micro-badge:where(:not(' + B0 + ',$Dtag-medium,$Dtag-light)){$b^wl;$d$q$n$c^i1}:is(.micro-badge,$Dbadge):is(' + B0 + ',$Dtag-medium,$Dtag-light){$d$q$n}' +
'$Ddlc-node{$b^wl;$d$r12px$!;$n$c^i1}$Ddlc-node .btn-subtle{$b^sf;$s^is}$Ddlc-node .btn-subtle:hover{$b^hv}$Ddlc-node .btn-danger-quiet{$d$q$n}$Ddlc-node .micro-badge' + MB + '{$b^sf;$c^i2}' + EX + '{$b^sf;$y$s^is}' + EX + ' :is(.btn-subtle,.micro-badge' + MB + '){$b^wl;$n}' + EX + ' .btn-subtle:hover{$b^hv}' +
':is(.btn-primary,$Dbtn-primary,$Pbtn-accent){$b^i1;$c^sf;$d$q$n}:is($Pswitch,$Dswitch){$d$n$q}:is($Sspecimen,$Stype-plate,.wp-current-strip$Sviewfinder){$b^wl;$d$y$n}$Sspec-ide{$b^sf;$d$z$s^e1}' +
'$Sspec-side,$Sspec-comp,$Sspec-user,$Sstatus-bar,$Dfooter-note,$Dfooter-quiet,$Pquiet-strip{$d}$Dmod-dlc-tree{$dmargin-left:0$!;padding-left:0$!}.wp-strip-meta$Svf-hud,$9 .wp-strip-meta$Svf-hud,:host([$L][data-dark-tone="host"]) .wp-strip-meta$Svf-hud{left:8px$!;right:8px$!;bottom:8px$!;$d$z$b^sf;$f$s^e1}.rail-tooltip{$b^sf;$d$z$s^e2;$c^i1}$Dmodal-backdrop{$b^sc;$f}'
);
}
const cCache = {};
const getCss = (L, pr) => { const p = pr === 'terracotta' || pr === 'porcelain' || pr === 'lilac_mint' || pr === 'deep_night' ? pr : (L ? 'terracotta' : 'deep_night'), k = `${L ? 'light' : 'dark'}:${p}`; return cCache[k] || (cCache[k] = { pulse: mkPulse(L, p), pe: mkPe(L, p), dock: mkDock(L, p) }); };
const qs = (e, s) => e?.querySelector?.(s) || null, qa = (e, s) => e?.querySelectorAll?.(s) || [];
const ga = (e, k) => e?.getAttribute?.(k), rmA = (e, k) => e?.removeAttribute?.(k), sa = (e, k, v) => e?.setAttribute?.(k, v);
const byId = (sr, id) => sr?.getElementById?.(id) || qs(sr, `#${id}`);
const deadN = (e) => !e || e.isConnected === false;
const setA = (el, k, v) => { if (!el || typeof el.getAttribute !== 'function') return; if (v) { if (ga(el, k) !== v) sa(el, k, v); } else if (ga(el, k) !== null) rmA(el, k); };
const isV = (e) => !(!e || e.hidden || ga(e, 'hidden') !== null) && !(e.id === 'context-note' && !String(e.textContent || '').trim());
const starSvg = (doc) => (typeof doc?.createElementNS !== 'function' ? null : run(() => {
const s = doc.createElementNS(SVG_NS, 'svg');
sa(s, 'class', 'ag-br-pe-star'); sa(s, 'viewBox', '0 0 20 20'); sa(s, 'aria-hidden', 'true'); sa(s, OWNED, '1');
for (const [c, d] of [['ag-br-pe-s1', 'M10 1.8 C10.9 6.6 13.4 9.1 18.2 10 C13.4 10.9 10.9 13.4 10 18.2 C9.1 13.4 6.6 10.9 1.8 10 C6.6 9.1 9.1 6.6 10 1.8 Z'], ['ag-br-pe-s2', 'M15.8 2.4 C16.05 3.65 16.75 4.35 18 4.6 C16.75 4.85 16.05 5.55 15.8 6.8 C15.55 5.55 14.85 4.85 13.6 4.6 C14.85 4.35 15.55 3.65 15.8 2.4 Z']]) {
const p = doc.createElementNS(SVG_NS, 'path'); sa(p, 'class', c); sa(p, 'd', d); s.appendChild(p);
}
return s;
}) || null);
function syncDual(h, sr) {
if (!sr) return;
const bar = qs(sr, '.bar');
if (typeof bar?.querySelectorAll === 'function') {
const cs = Array.from(qa(bar, 'button.chip[data-card], .chip[data-card]')), vis = (c) => !c.hidden && ga(c, 'hidden') === null;
const pri = cs.find((c) => ga(c, 'data-card') === 'context' && vis(c)) || cs.find(vis) || null;
setA(bar, BM, pri ? '1' : ''); for (const c of cs) setA(c, PC, c === pri ? '1' : '');
}
if (h) {
const pct = parseFloat(String(byId(sr, 'context-percent')?.textContent || '').replace(/[^\d.]/g, ''));
const crit = ga(h, 'data-pv-crit') === '1' || Boolean(qs(sr, '.pv-bw[data-warn="2"]')) || (fin(pct) && pct >= 85);
const warn = !crit && (Boolean(qs(sr, '.pv-bw[data-warn="1"]')) || (fin(pct) && pct >= 70));
setA(h, CL, crit ? 'crit' : warn ? 'warn' : '');
}
const card = byId(sr, 'context-card');
if (!card) return;
setA(card, HB, isV(qs(card, '.pvl-blk[data-pvl-blk="quota"]')) ? '1' : '');
const cands = ['#context-note', '.ag-pcg-sec', '.pvl-blk[data-pvl-blk="ctx"]', '.pvl-blk[data-pvl-blk="perf"]', '.heading'].map((s) => qs(card, s)).filter(Boolean);
const last = cands.find(isV) || null;
for (const n of cands) setA(n, TL, n === last ? '1' : '');
}
const clrDual = (h, sr) => run(() => {
rmA(h, CL); rmA(qs(sr, '.bar'), BM);
qa(sr, '[data-br-primary-chip]')?.forEach?.((n) => rmA(n, PC));
rmA(byId(sr, 'context-card'), HB);
qa(sr, '[data-br-top-last]')?.forEach?.((n) => rmA(n, TL));
});
const pePaused = (doc, f) => {
if (f === true || doc?.hidden) return true;
const h = doc?.documentElement;
return typeof h?.getAttribute === 'function' && (ga(h, 'data-ag-cs-win-blur') === '1' || ga(h, 'data-ag-borealis-motion') === 'off' || ga(h, 'data-ag-cs-motion') === 'off' || ga(h, 'data-ag-cs-perf-mode') === 'performance');
};
function createPrismCompatController(doc) {
dead = false;
const sts = new Set(), pObs = new Map(), pTm = new Map(), rts = new Map(), peR = new Map();
let lPol = '', lPr = '', susp = false, pN = 0, eN = 0, dN = 0;
const clrT = (h) => { const t = pTm.get(h); if (t) { run(() => root.clearTimeout?.(t)); pTm.delete(h); } };
function prune() {
for (const [h, o] of pObs) if (deadN(h)) { run(() => o.disconnect()); pObs.delete(h); clrT(h); }
for (const [h, sr] of rts) if (deadN(h) || h.shadowRoot !== sr) rts.delete(h);
for (const [h, r] of peR) if (deadN(h)) { run(() => r.star?.remove?.()); peR.delete(h); }
for (const s of sts) if (deadN(s)) sts.delete(s);
}
function upsert(bx, id, css) {
if (!bx || typeof doc?.createElement !== 'function') return;
let s = byId(bx, id);
if (!s) { s = doc.createElement('style'); s.id = id; sa(s, OWNED, '1'); bx.appendChild(s); }
else if (bx.lastChild !== s) bx.appendChild(s);
if (s.__agCssRef !== css) { if (s.textContent !== css) s.textContent = css; s.__agCssRef = css; }
sts.add(s);
}
function upPe(h, tg) {
const btn = qs(tg, '.ag-pe-ear');
if (!btn) return;
const cur = qs(btn, '.ag-br-pe-star');
if (cur) { const r = peR.get(h); if (r) r.star = cur; return; }
const og = qs(btn, 'svg:not(.ag-br-pe-star)'), st = starSvg(doc);
if (!st) return;
if (og) { sa(og, PO, '1'); if (og.style) og.style.display = 'none'; }
run(() => { if (btn.firstChild) btn.insertBefore(st, btn.firstChild); else btn.appendChild(st); peR.set(h, { star: st, orig: og }); });
}
function watchP(h, sr) {
if (!sr || pObs.has(h) || typeof root.MutationObserver !== 'function') return;
let b = false;
const fl = () => { pTm.delete(h); if (dead || b || deadN(h)) return; b = true; try { syncDual(h, sr); } finally { b = false; } };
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
const L = pol === 'light'; lPol = L ? 'light' : 'dark'; lPr = ga(doc?.documentElement, 'data-ag-borealis-preset') || (L ? 'terracotta' : 'deep_night');
const css = getCss(L, lPr);
pN = 0;
for (const h of qa(doc, '#ag-prism-pulse-bar, [data-ag-prism-pulse-bar], [data-ag-pulse-bar="true"]')) {
const sr = h?.shadowRoot; if (!sr || deadN(h)) continue;
upsert(sr, P_ID, css.pulse); syncDual(h, sr); watchP(h, sr); rts.set(h, sr); pN += 1;
}
const pP = pePaused(doc, susp); eN = 0;
for (const h of qa(doc, '[data-testid="prism-prompt-enhancer-suite"]')) {
const tg = h?.shadowRoot || h; if (!tg || deadN(h)) continue;
setA(h, PP, pP ? '1' : ''); upsert(tg, E_ID, css.pe); upPe(h, tg); eN += 1;
}
dN = 0;
for (const h of qa(doc, '[data-testid="ag-prism-dock-host"]')) {
const sr = h?.shadowRoot; if (!sr || deadN(h)) continue;
upsert(sr, D_ID, css.dock); dN += 1;
}
prune();
}
function destroy() {
dead = true; uBusy = false;
for (const t of pTm.values()) run(() => root.clearTimeout?.(t)); pTm.clear();
for (const o of pObs.values()) run(() => o.disconnect()); pObs.clear();
for (const [h, sr] of rts) clrDual(h, sr); rts.clear();
for (const [h, r] of peR) {
run(() => rmA(h, PP)); run(() => r.star?.remove?.());
run(() => { if (r.orig) { rmA(r.orig, PO); if (r.orig.style) r.orig.style.display = ''; } });
}
peR.clear();
for (const s of sts) run(() => s?.remove?.()); sts.clear();
pN = 0; eN = 0; dN = 0;
}
return {
sync, setSuspended, destroy,
getDebugState: () => ({ polarity: lPol, preset: lPr, suspended: susp, pulseHostsStyled: pN, promptEnhancerStyled: eN, dockHostsStyled: dN, injectedStyleCount: sts.size, pulseObservers: pObs.size, touchedRoots: rts.size, peIconsUpgraded: peR.size, cachedPolarities: Object.keys(cCache).length }),
};
}
mods.prismCompat = { readLiveQuotas, readHomeTelemetry, readRealUsageBreakdown, formatCompactTokens, requestUsageSummary, forceRefreshQuotas, getQuotaRefreshState, mountQuotaRefreshBtn };
mods.createPrismCompatController = createPrismCompatController;
})(typeof window !== 'undefined' ? window : globalThis);
