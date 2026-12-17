(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned', AH = 'ag-br-ah-';
const STYLE_ID = 'ag-br-account-hero-css', HERO_ID = 'ag-br-account-hero', QUOTA_ID = 'ag-br-account-quota';
const SO_A = 'data-ag-br-signout', CD_A = 'data-ag-br-account-card', PR_A = 'data-ag-br-settings-profile', SP_A = 'data-ag-br-sp-orig', HD_A = 'data-ag-br-ah-hide-hd', HS_A = 'data-ag-br-ah-host';
const TW_A = 'data-ag-br-tile-wrap', TG_A = 'data-ag-br-tile-group', NM_A = 'data-ag-br-nav-mercury', PA_A = 'data-ag-br-pane-anim';
const SHORTCUT_RE = /(?:shortcut|keybind|hotkey|快捷键|快捷鍵)/i;
const NAV_ACT_SEL = 'button:not([data-ag-br-settings-profile="1"]):is(.bg-sidebar-secondary,.bg-secondary,.bg-accent,[aria-current="page"],[aria-current="true"],[aria-selected="true"],[data-state="active"],[data-active="true"],[data-selected="true"],.is-active,.active,[data-ag-cs-nav-active="1"]),a:is([aria-current="page"],[aria-selected="true"],[data-ag-cs-nav-active="1"]),[role="tab"]:is([aria-selected="true"],[data-state="active"],[data-ag-cs-nav-active="1"])';
const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const ACC_RE = /^\s*(?:account|账户|账号|帳戶|帳號|帐户|アカウント|계정|cuenta|compte|konto|hesap|tài\s+khoản|conta)\s*$/i;
const PAD_CLS_RE = /\b(?:p-[5-8]|pt-[5-8]|py-[5-8])\b/;
const DOC_TRIG_SEL = '[data-testid="settings-button"],[data-testid="open-settings-button"],[data-testid="borealis-qs-account-card"],[data-testid="borealis-open-full-settings"],[data-testid^="settings-nav-item-"],[data-ag-br-settings-profile="1"],[data-testid="settings-sidebar"] button';
const SO_RE = /^\s*(sign\s*out|log\s*out|退出登录|退出账号|登出|注销)\s*$/i;
const PRIV_RE = /(hide\s+name|hide\s+email|name\s+and\s+email|隐藏姓名|隐藏名称|隐藏邮箱|隐私模式)/i;
const PLAN_RE = /(google\s+ai\s+(?:ultra|pro|standard|enterprise)|google\s+one\s+ai\s+premium|ai\s+ultra|ai\s+pro|team\s+(?:standard|premium)|enterprise|free\s+plan)/i;
const PLINE_RE = /(?:your\s+plan|current\s+plan|当前方案|订阅方案|我的方案)\s*[:：]\s*([^\n\r]+)/i;
const PROW_RE = /(your\s+plan|current\s+plan|subscription|当前方案|订阅方案|我的方案|套餐|email|电子邮箱|邮箱)/i;
const IMG_RE = /^(?:https?:|data:image\/|blob:)/i;
const TONES = Object.freeze(['#1a73e8', '#0b8043', '#d93025', '#f29900', '#8e24aa', '#00897b']);
const ID = `#${HERO_ID}`;
const safe = (f) => { try { return f(); } catch {} };
const ga = (n, k) => safe(() => n?.getAttribute?.(k)) ?? '';
const sa = (n, k, v) => safe(() => n?.setAttribute?.(k, String(v)));
const ra = (n, k) => safe(() => n?.removeAttribute?.(k));
const qs = (n, s) => safe(() => n?.querySelector?.(s)) || null;
const qsa = (n, s) => { const r = safe(() => n?.querySelectorAll?.(s)); return r ? Array.from(r) : []; };
const mk = (d, t, c, x) => { const e = d.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const mkS = (d, t, a) => {
const n = typeof d.createElementNS === 'function' ? d.createElementNS(SVG_NS, t) : d.createElement(t);
if (a) for (const [k, v] of Object.entries(a)) sa(n, k, v);
return n;
};
const isZh = (d) => {
const l = String(ga(d?.documentElement, 'data-ag-cs-lang') || d?.documentElement?.lang || '').toLowerCase();
return l.startsWith('zh') || /[\u4e00-\u9fff]/.test(String(qs(d, '[data-testid="settings-sidebar"], [data-ag-cs-settings-nav="1"]')?.textContent || ''));
};
const toneOf = (seed) => {
let h = 0; const s = String(seed || 'U').toLowerCase();
for (let i = 0; i < s.length; i += 1) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
return TONES[h % TONES.length];
};
const initOf = (nm, em) => { const c = Array.from(String(nm || em || 'U').trim())[0] || 'U'; return /[a-z]/i.test(c) ? c.toUpperCase() : c; };
const planScore = (p) => {
const s = String(p || '').trim();
if (!s) return 0;
if (/google\s+ai\s+ultra/i.test(s)) return 100;
if (/google\s+(?:ai|one)\s+(?:pro|premium|standard|enterprise)/i.test(s)) return 90;
if (/(?:ai\s+ultra|team\s+premium|enterprise)/i.test(s)) return 80;
if (/(?:ai\s+pro|team\s+standard)/i.test(s)) return 70;
if (/ultra/i.test(s)) return 65;
return /^(?:pro|standard|free|plus|basic)$/i.test(s) ? 25 : 45;
};
const bestPlan = (dp, rp) => {
const c = dp ? [{ t: dp, s: planScore(dp) + 15 }] : [];
for (const p of (rp || [])) c.push({ t: p, s: planScore(p) });
c.sort((a, b) => b.s - a.s);
return c[0]?.t || '';
};
const isOn = (e) => Boolean(e && (e.checked === true || ga(e, 'aria-checked') === 'true' || ga(e, 'data-state') === 'checked' || (typeof e.hasAttribute === 'function' && e.hasAttribute('data-checked') && ga(e, 'data-checked') !== 'false')));
const findPriv = (sc) => {
if (!sc) return { found: false, checked: false, el: null };
for (const sw of qsa(sc, '[role="switch"], input[type="checkbox"]')) {
const t = [ga(sw, 'aria-label'), ga(sw, 'title'), sw.parentElement?.textContent, sw.parentElement?.parentElement?.textContent].filter(Boolean).join(' ');
if (PRIV_RE.test(t)) return { found: true, checked: isOn(sw), el: sw };
}
return { found: false, checked: false, el: null };
};
const findHost = (d) => {
const sc = qs(d, '[data-testid="settings-main-scroller"]');
const sb = qs(d, '[data-testid="settings-sidebar"], div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"]');
const dl = sc?.closest?.('[role="dialog"]') || sb?.closest?.('[role="dialog"]') || qs(d, 'div[role="dialog"][data-ag-cs-settings-dlg="1"]');
return { dl, sb, mn: sc || (dl ? (qs(dl, '[data-testid="settings-main-scroller"]') || qs(dl, 'main') || qs(dl, 'div.p-6') || (sb ? null : dl)) : null) };
};
const isVis = (el) => {
if (!el || el.nodeType !== 1 || el.isConnected === false) return false;
if (el.closest?.(`[${HD_A}="1"]`)) return true;
if (el.hidden || el.closest?.('[hidden], [aria-hidden="true"]')) return false;
if (typeof root.getComputedStyle === 'function') {
const cs = safe(() => root.getComputedStyle(el));
if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
}
return true;
};
const findSo = (sc) => (sc ? qsa(sc, 'button').find((b) => !b.closest?.(ID) && isVis(b) && SO_RE.test(String(b.textContent || ga(b, 'aria-label') || '').trim())) || null : null);
const headText = (el) => {
if (!el) return '';
let t = '';
for (const n of Array.from(el.childNodes || [])) {
if (n.nodeType === 3) t += n.nodeValue || '';
else if (n.nodeType === 1 && n.tagName !== 'BUTTON' && n.tagName !== 'SVG') t += n.textContent || '';
}
return (t || String(el.textContent || '')).replace(/\s+/g, ' ').trim();
};
const findPageHead = (mn) => {
if (!mn) return null;
const ok = (h) => !h.closest?.(ID) && !h.closest?.('.agy-card') && isVis(h);
const h1 = qsa(mn, 'h1').find(ok);
if (h1) return h1;
return qsa(mn, 'h2, [role="heading"]').find(ok) || null;
};
function isAccTab(_sb, mn) {
if (!mn) return false;
const ph = findPageHead(mn), pt = headText(ph);
const hasBody = Boolean(findSo(mn) && (findPriv(mn).found || PROW_RE.test(String(mn.textContent || ''))));
if (ph && pt) {
if (ACC_RE.test(pt)) return hasBody || Boolean(findSo(mn) || findPriv(mn).found || PROW_RE.test(String(mn.textContent || '')));
return false;
}
return hasBody;
}
function domPlan(mn) {
if (!mn) return '';
for (const el of qsa(mn, 'div, span, p, h3, h4')) {
if (el.closest?.(ID) || el.children?.length > 2) continue;
const t = String(el.textContent || '').trim();
if (!t || t.length > 96) continue;
const lm = PLINE_RE.exec(t);
if (lm) {
const cl = lm[1].replace(/\s*(?:manage|upgrade|管理|升级).*$/i, '').replace(/\s+/g, ' ').trim();
if (cl) { const ex = PLAN_RE.exec(cl); return ex ? ex[0].replace(/\s+/g, ' ').trim() : cl.slice(0, 40); }
}
}
const pm = PLAN_RE.exec(String(mn.textContent || ''));
return pm ? pm[0].replace(/\s+/g, ' ').trim() : '';
}
function readDom(mn, sb) {
let email = '', name = '', av = '', plan = domPlan(mn);
for (const sc of [mn, sb].filter(Boolean)) {
if (!av) {
const im = qsa(sc, 'img').find((n) => !n.closest?.(ID) && !n.closest?.('.ag-br-sp-av') && IMG_RE.test(String(n.getAttribute?.('src') || n.src || '')));
if (im) av = String(im.getAttribute?.('src') || im.src || '').trim();
}
const raw = String(sc.textContent || '');
if (!email) { const em = EMAIL_RE.exec(raw); if (em) email = em[0]; }
if (!plan) { const pm = PLAN_RE.exec(raw); if (pm) plan = pm[0].replace(/\s+/g, ' ').trim(); }
}
if (!name && email) {
for (const el of (sb ? qsa(sb, 'span, div, p') : [])) {
if (el.children?.length) continue;
const t = String(el.textContent || '').trim();
if (t && t !== email && !EMAIL_RE.test(t) && t.length <= 40 && el.parentElement?.textContent?.includes(email)) { name = t; break; }
}
if (!name) name = email.split('@')[0];
}
return { name, email, av, plan };
}
const mkIcon = (d, cls, vb, items) => {
const s = mkS(d, 'svg', { class: cls, viewBox: vb, 'aria-hidden': 'true' });
for (const [t, a] of items) s.appendChild(mkS(d, t, a));
return s;
};
const geoSvg = (d) => {
const s = mkS(d, 'svg', { class: `${AH}geo`, viewBox: '0 0 320 112', 'aria-hidden': 'true' });
const sh = [
['g1', 'rect', { class: `${AH}s1`, x: 32, y: 26, width: 26, height: 11, rx: 5.5 }],
['g2', 'path', { class: `${AH}s2`, d: 'M74 62 C75.5 67.2 78.3 70 83.5 71.5 C78.3 73 75.5 75.8 74 81 C72.5 75.8 69.7 73 64.5 71.5 C69.7 70 72.5 67.2 74 62 Z' }],
['g3', 'circle', { class: `${AH}s3`, cx: 92, cy: 25, r: 5.5 }],
['g4', 'path', { class: `${AH}s4`, d: 'M242 18 C245.5 18 247.2 21.4 250 22.6 C252.8 23.8 256.2 23.2 257.4 26.6 C258.6 30 255.8 32.2 255.8 35.6 C255.8 39 258.6 41.2 257.4 44.6 C256.2 48 252.8 47.4 250 48.6 C247.2 49.8 245.5 53.2 242 53.2 C238.5 53.2 236.8 49.8 234 48.6 C231.2 47.4 227.8 48 226.6 44.6 C225.4 41.2 228.2 39 228.2 35.6 C228.2 32.2 225.4 30 226.6 26.6 C227.8 23.2 231.2 23.8 234 22.6 C236.8 21.4 238.5 18 242 18 Z' }],
['g5', 'rect', { class: `${AH}s5`, x: 262, y: 66, width: 22, height: 9.5, rx: 4.75 }],
['g6', 'path', { class: `${AH}s6`, d: 'M224 72 C225 75.6 226.9 77.5 230.5 78.5 C226.9 79.5 225 81.4 224 85 C223 81.4 221.1 79.5 217.5 78.5 C221.1 77.5 223 75.6 224 72 Z' }],
];
for (const [gc, t, a] of sh) { const g = mkS(d, 'g', { class: `${AH}g ${AH}${gc}` }); g.appendChild(mkS(d, t, a)); s.appendChild(g); }
return s;
};
const maskSvg = (d, c) => mkIcon(d, c || `${AH}mask-ic`, '0 0 24 24', [
['path', { d: 'M12 3.5L5.5 6.2V11.4C5.5 15.6 8.3 19.2 12 20.5C15.7 19.2 18.5 15.6 18.5 11.4V6.2L12 3.5Z' }],
['circle', { cx: 12, cy: 10.2, r: 2.1 }], ['path', { d: 'M8.8 15.4C9.5 14 10.7 13.3 12 13.3C13.3 13.3 14.5 14 15.2 15.4' }],
]);
const starSvg = (d) => mkIcon(d, `${AH}pstar`, '0 0 16 16', [['path', { d: 'M8 1.5C8.7 5.2 10.8 7.3 14.5 8C10.8 8.7 8.7 10.8 8 14.5C7.3 10.8 5.2 8.7 1.5 8C5.2 7.3 7.3 5.2 8 1.5Z' }]]);
const boxOf = (mn) => {
if (!mn) return mn;
const hA = findPageHead(mn), bA = qs(mn, '.agy-card') || findSo(mn);
if (hA && bA) {
let cur = mn;
for (let d = 0; d < 8 && cur; d += 1) {
const nxt = Array.from(cur.children || []).find((c) => c && c.nodeType === 1 && c.id !== HERO_ID && c.id !== QUOTA_ID
&& c.tagName === 'DIV' && !/\b(?:agy-card|bg-card)\b/.test(String(c.className || ''))
&& typeof c.contains === 'function' && c.contains(hA) && c.contains(bA));
if (!nxt) break;
cur = nxt;
}
if (cur && cur !== mn) return cur;
}
let cur = mn;
for (let d = 0; d < 6 && cur; d += 1) {
const kids = Array.from(cur.children || []).filter((c) => c && c.id !== HERO_ID && c.id !== QUOTA_ID && c.nodeType === 1 && c.tagName !== 'BUTTON');
if (kids.length === 1 && kids[0].tagName === 'DIV' && kids[0].children?.length > 0 && !/\b(?:agy-card|bg-card)\b/.test(String(kids[0].className || ''))) {
cur = kids[0];
continue;
}
break;
}
return cur || mn;
};
const fmtEta = (ms, zh) => {
const n = Number(ms);
if (!Number.isFinite(n) || n <= 0) return '';
const mins = Math.max(1, Math.round(n / 60000));
if (mins < 60) return zh ? `${mins} 分钟后刷新` : `Resets in ${mins}m`;
const hrs = Math.floor(mins / 60), rm = mins % 60;
if (hrs < 24) return zh ? `${hrs}h ${rm}m 后刷新` : `Resets in ${hrs}h ${rm}m`;
const days = Math.floor(hrs / 24), rh = hrs % 24;
return zh ? `${days}d ${rh}h 后刷新` : `Resets in ${days}d ${rh}h`;
};
const clampPct = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : null; };
const normPool = (p, zh) => {
if (!p || typeof p !== 'object') return null;
const p5 = clampPct(p.pct5h ?? p.fiveHourPct ?? p.pct ?? p.remainingPct);
const pW = clampPct(p.pctWeek ?? p.weeklyPct);
if (p5 === null && pW === null) return null;
const e5 = String(p.eta5h || p.fiveHourReset || '').trim() || fmtEta(p.resetMs5h ?? p.resetMs, zh);
const eW = String(p.etaWeek || p.weeklyReset || '').trim() || fmtEta(p.resetMsWeek, zh);
return { pct5h: p5 ?? pW, eta5h: e5, pctWeek: pW, etaWeek: eW };
};
function readStoreQuotas(doc, zh) {
const st = safe(() => mods.userProfile?.getCachedStore?.(doc)?.getState?.());
const us = st?.userStatus;
if (!us || typeof us !== 'object') return { gemini: null, partner: null, creditsText: '' };
const cfgs = us.cascadeModelConfigData?.clientModelConfigs || us.clientModelConfigs || [];
const buckets = { gemini: [], partner: [] };
const now = Date.now();
for (const c of Array.isArray(cfgs) ? cfgs : []) {
const qi = c?.quotaInfo;
if (!qi || !Number.isFinite(Number(qi.remainingFraction))) continue;
const nm = String(c.label || c.modelOrAlias?.model || c.model || '');
const frac = Math.max(0, Math.min(1, Number(qi.remainingFraction)));
const ms = qi.resetTime ? (Date.parse(qi.resetTime) - now) : 0;
if (/gemini/i.test(nm)) buckets.gemini.push({ pct: Math.round(frac * 100), ms });
else if (/(?:claude|sonnet|opus|haiku|gpt|oss)/i.test(nm)) buckets.partner.push({ pct: Math.round(frac * 100), ms });
}
const pick = (arr) => {
if (!arr.length) return null;
arr.sort((a, b) => a.pct - b.pct);
const best = arr[0];
return { pct5h: best.pct, eta5h: fmtEta(best.ms, zh), pctWeek: null, etaWeek: '' };
};
const ps = us.planStatus;
const avail = Number(ps?.availablePromptCredits), total = Number(ps?.planInfo?.monthlyPromptCredits);
const creditsText = Number.isFinite(avail) && Number.isFinite(total) && total > 0
? (zh ? `可用额度 ${Math.round(avail)} / ${Math.round(total)}` : `Credits ${Math.round(avail)} / ${Math.round(total)}`) : '';
return { gemini: pick(buckets.gemini), partner: pick(buckets.partner), creditsText };
}
function readQuotaData(doc, zh) {
const snap = root.__agBrQuotaSnapshot;
const sObj = (snap && typeof snap === 'object') ? (snap.quotas || snap) : null;
const pc = safe(() => mods.prismCompat?.readHomeTelemetry?.()?.quotas) || null;
const stQ = readStoreQuotas(doc, zh);
const gemini = normPool(sObj?.gemini, zh) || normPool(pc?.gemini, zh) || stQ.gemini;
const partner = normPool(sObj?.partner || sObj?.claude, zh) || normPool(pc?.partner, zh) || stQ.partner;
return { gemini, partner, creditsText: stQ.creditsText };
}
const isShortcutZone = (el) => {
if (!el || el.nodeType !== 1) return false;
for (let c = el, hop = 0; c && hop < 4; c = c.parentElement, hop += 1) {
if (SHORTCUT_RE.test(`${ga(c, 'data-testid')} ${ga(c, 'aria-label')}`)) return true;
}
const h = el.previousElementSibling;
if (h && /^H[1-4]$/.test(h.tagName) && SHORTCUT_RE.test(String(h.textContent || ''))) return true;
return false;
};
const padHostOf = (mn, bx) => {
for (let cur = bx; cur && cur !== mn; cur = cur.parentElement) {
if (PAD_CLS_RE.test(String(cur.className || ''))) return cur;
}
return null;
};
function createAccountHeroController(doc, opts = {}) {
let dead = false, stEl = null, hEl = null, qEl = null, qTitle = null, qBadge = null, qSub = null, qBody = null;
let avBox = null, nmEl = null, emEl = null, mtEl = null, plEl = null, plTxt = null;
let badUrl = '', lKey = '', lQKey = '', lSp = '', lPol = 'dark', susp = false, obs = null, oRoot = null, moT = 0, dfT = 0, dfT2 = 0, paT = 0, spAv = null, spOg = null;
let navPill = null, navHost = null, pillVis = false, lastNavKey = '', lastNavTop = 0, paEl = null;
const tSo = new Set(), tCd = new Set(), tPr = new Set(), tHd = new Set(), tHs = new Set(), tTw = new Set(), tTg = new Set(), lsns = [], gLsns = [], gTs = new Set();
const dbg = { active: false, mounted: false, quotaMounted: false, mercuryActive: false, tileGroups: 0, lastPaneDir: '', hiddenPrivacy: false, hasAvatarImg: false, nameMasked: false, planLabel: '', signOutTagged: false, profileCardTagged: false, observerActive: false };
const syncT = (set, attr, nodes) => {
const nx = new Set(nodes);
for (const o of Array.from(set)) if (!nx.has(o) || o.isConnected === false) { ra(o, attr); set.delete(o); }
for (const n of nx) { if (ga(n, attr) !== '1') sa(n, attr, '1'); set.add(n); }
};
const hid = (e, h) => { if (!e) return; e.hidden = Boolean(h); if (h) sa(e, 'hidden', ''); else ra(e, 'hidden'); };
const paused = () => {
if (susp || doc?.hidden || opts.isSuspended?.() === true) return true;
const h = doc?.documentElement;
const m = ga(h, 'data-ag-borealis-motion');
return ga(h, 'data-ag-cs-win-blur') === '1' || m === 'off' || m === 'reduced' || ga(h, 'data-ag-cs-motion') === 'off' || ga(h, 'data-ag-cs-perf-mode') === 'performance';
};
function ensStyle() {
const old = doc?.getElementById?.(STYLE_ID);
if (old) safe(() => old.remove());
}
const mkA = (t, c) => mk(doc, t, AH + c);
function ensHero() {
if (hEl) return hEl;
hEl = mk(doc, 'section', 'ag-br-account-hero'); hEl.id = HERO_ID; sa(hEl, OWNED, '1'); sa(hEl, 'data-testid', 'borealis-account-hero');
const st = mkA('div', 'stage'), rg = mkA('div', 'ring');
avBox = mkA('div', 'av');
rg.appendChild(avBox); st.appendChild(geoSvg(doc)); st.appendChild(rg);
nmEl = mkA('div', 'name'); emEl = mkA('div', 'email'); mtEl = mkA('div', 'meta');
plEl = mkA('div', 'plan'); plTxt = mkA('span', 'plan-txt');
plEl.appendChild(starSvg(doc)); plEl.appendChild(plTxt); hid(plEl, true);
mtEl.appendChild(plEl); hid(mtEl, true);
hEl.appendChild(st); hEl.appendChild(nmEl); hEl.appendChild(emEl); hEl.appendChild(mtEl);
return hEl;
}
const clrGT = () => { for (const id of gTs) safe(() => root.clearTimeout?.(id)); gTs.clear(); };
const schedG = (ms) => {
if (dead || typeof root.setTimeout !== 'function') return;
const id = root.setTimeout(() => { gTs.delete(id); if (!dead) sync(lPol, susp); }, ms);
safe(() => id?.unref?.());
gTs.add(id);
};
function ensGlobal() {
if (dead || gLsns.length || typeof doc?.addEventListener !== 'function') return;
const onClk = (ev) => {
if (dead) return;
const t = ev?.target;
if (!t || typeof t.closest !== 'function') return;
if (t.closest(DOC_TRIG_SEL) || (oRoot && t.closest('[role="dialog"]') === oRoot)) {
schedG(24); schedG(120); schedG(320);
}
};
const onKey = (ev) => {
if (dead) return;
if ((ev?.ctrlKey || ev?.metaKey) && ev?.key === ',') { schedG(80); schedG(260); }
else if (oRoot && ev?.key === 'Escape') { schedG(60); schedG(220); }
};
doc.addEventListener('click', onClk, true); gLsns.push([doc, 'click', onClk, true]);
doc.addEventListener('keydown', onKey, true); gLsns.push([doc, 'keydown', onKey, true]);
}
function ensQuota() {
if (qEl) return qEl;
qEl = mk(doc, 'section', 'ag-br-account-quota'); qEl.id = QUOTA_ID; sa(qEl, OWNED, '1'); sa(qEl, 'data-testid', 'borealis-account-quota');
const hd = mk(doc, 'div', 'ag-br-aq-head'), tw = mk(doc, 'div', 'ag-br-aq-title-wrap');
tw.appendChild(mk(doc, 'span', 'ag-br-aq-dot'));
qTitle = mk(doc, 'span', 'ag-br-aq-title'); tw.appendChild(qTitle);
qBadge = mk(doc, 'span', 'ag-br-aq-badge');
hd.appendChild(tw); hd.appendChild(qBadge);
qSub = mk(doc, 'p', 'ag-br-aq-sub');
qBody = mk(doc, 'div', 'ag-br-aq-grid');
qEl.appendChild(hd); qEl.appendChild(qSub); qEl.appendChild(qBody);
return qEl;
}
function mkQBar(lbl, pct, eta, win) {
const row = mk(doc, 'div', 'ag-br-aq-row'); if (win) sa(row, 'data-win', win);
const top = mk(doc, 'div', 'ag-br-aq-rtop'), lw = mk(doc, 'span', 'ag-br-aq-rlbl');
lw.appendChild(mk(doc, 'span', '', lbl));
lw.appendChild(mk(doc, 'span', 'ag-br-aq-rpct', `${pct}%`));
top.appendChild(lw);
if (eta) top.appendChild(mk(doc, 'span', 'ag-br-aq-reta', eta));
const tr = mk(doc, 'div', 'ag-br-aq-track'), fl = mk(doc, 'span', 'ag-br-aq-fill');
fl.style.width = `${pct}%`; tr.appendChild(fl);
row.appendChild(top); row.appendChild(tr);
return row;
}
function drawQuota(pf, qd) {
if (!qEl) return;
const zh = isZh(doc), g = qd.gemini, p = qd.partner, hasPools = Boolean(g || p);
const title = zh ? '共享配额实况' : 'Shared Quota Live';
const badge = pf.plan || (hasPools ? (zh ? '实时同步' : 'Live Sync') : (zh ? '账户概览' : 'Plan Status'));
const sub = qd.creditsText || (zh ? '与 Home 配额浮岛同源的 5h 滑动窗口与周期余量' : 'Live 5h rolling window & weekly allowance synced with Home');
const sig = `${zh ? 1 : 0}|${badge}|${sub}|${g ? `${g.pct5h},${g.eta5h},${g.pctWeek ?? ''},${g.etaWeek}` : ''}|${p ? `${p.pct5h},${p.eta5h},${p.pctWeek ?? ''},${p.etaWeek}` : ''}`;
if (sig === lQKey) return;
lQKey = sig;
qTitle.textContent = title; qBadge.textContent = badge; qSub.textContent = sub;
while (qBody.firstChild) safe(() => (qBody.firstChild.remove ? qBody.firstChild.remove() : qBody.removeChild(qBody.firstChild)));
if (!hasPools) {
qBody.className = 'ag-br-aq-empty';
qBody.appendChild(mk(doc, 'span', '', zh ? '已接入宿主配额通道，等待实时额度回包…' : 'Host quota channel connected, waiting for live snapshot…'));
return;
}
qBody.className = 'ag-br-aq-grid';
const list = [
g && { name: zh ? 'Gemini 共享池' : 'Gemini Pool', tone: 'accent', d: g },
p && { name: zh ? 'Claude / 合作模型' : 'Claude / Partner', tone: 'sage', d: p },
].filter(Boolean);
for (const item of list) {
const bx = mk(doc, 'div', 'ag-br-aq-pool'); sa(bx, 'data-tone', item.tone);
const ph = mk(doc, 'div', 'ag-br-aq-phead'), nw = mk(doc, 'span', 'ag-br-aq-pname-wrap');
nw.appendChild(mk(doc, 'span', 'ag-br-aq-pdot'));
nw.appendChild(mk(doc, 'span', 'ag-br-aq-pname', item.name));
const sum = item.d.pctWeek !== null ? `5h ${item.d.pct5h}% · ${zh ? '周' : 'Wk'} ${item.d.pctWeek}%` : `5h ${item.d.pct5h}%`;
ph.appendChild(nw); ph.appendChild(mk(doc, 'span', 'ag-br-aq-psum', sum));
bx.appendChild(ph);
bx.appendChild(mkQBar(zh ? '5h 窗口' : '5h window', item.d.pct5h, item.d.eta5h, '5h'));
if (item.d.pctWeek !== null) bx.appendChild(mkQBar(zh ? '周配额' : 'Weekly', item.d.pctWeek, item.d.etaWeek, 'week'));
qBody.appendChild(bx);
}
}
const clrPaneAnim = () => {
if (paT) { safe(() => root.clearTimeout?.(paT)); paT = 0; }
if (paEl) { ra(paEl, PA_A); paEl = null; }
};
function triggerPaneSlide(mn, dir) {
const tg = boxOf(mn) || mn;
if (!tg) return;
clrPaneAnim();
if (paused()) return;
paEl = tg; dbg.lastPaneDir = dir;
sa(tg, PA_A, dir);
void tg.offsetWidth;
if (typeof root.setTimeout === 'function') {
paT = root.setTimeout(() => { paT = 0; if (paEl === tg) { ra(tg, PA_A); paEl = null; } }, 280);
safe(() => paT?.unref?.());
}
}
const clrNavPill = (full) => {
if (navHost) ra(navHost, NM_A);
if (navPill) {
sa(navPill, 'data-visible', 'false');
if (full) { safe(() => navPill.remove()); navPill = null; }
}
if (full) { navHost = null; lastNavKey = ''; lastNavTop = 0; }
pillVis = false; dbg.mercuryActive = false;
};
function syncMercuryNav(sb, mn) {
if (!sb) { clrNavPill(true); return; }
const srch = qs(sb, 'input[type="search"], input[type="text"], [role="searchbox"]');
if (srch && String(srch.value || '').trim()) { clrNavPill(false); return; }
const act = qsa(sb, NAV_ACT_SEL).find((el) => isVis(el)) || null;
if (!act || typeof act.getBoundingClientRect !== 'function') {
clrNavPill(false);
if (mn && isAccTab(sb, mn)) {
const pr = qs(sb, `[${PR_A}="1"]`);
const sbR = safe(() => sb.getBoundingClientRect()), prR = safe(() => pr?.getBoundingClientRect?.());
const pTop = (prR && sbR) ? Math.round((prR.top - sbR.top + (sb.scrollTop || 0)) * 10) / 10 : 9999;
if (lastNavKey && lastNavKey !== '__account__') triggerPaneSlide(mn, pTop >= lastNavTop ? 'down' : 'up');
lastNavKey = '__account__'; lastNavTop = pTop;
}
return;
}
let host = sb;
if (typeof root.getComputedStyle === 'function') {
for (let c = act.parentElement; c && c !== sb; c = c.parentElement) {
const oy = safe(() => root.getComputedStyle(c)?.overflowY);
if (oy === 'auto' || oy === 'scroll') { host = c; break; }
}
}
if (typeof host.getBoundingClientRect !== 'function') { clrNavPill(false); return; }
const ar = safe(() => act.getBoundingClientRect()), hr = safe(() => host.getBoundingClientRect());
if (!ar || !hr || ar.height < 4 || ar.width < 16 || hr.height < 4) { clrNavPill(false); return; }
if (navHost && navHost !== host) { ra(navHost, NM_A); pillVis = false; }
navHost = host;
if (ga(host, NM_A) !== '1') sa(host, NM_A, '1');
if (!navPill) {
navPill = mk(doc, 'span', 'ag-br-sm-nav-pill');
sa(navPill, OWNED, '1'); sa(navPill, 'aria-hidden', 'true'); sa(navPill, 'data-testid', 'borealis-settings-nav-pill');
}
if (navPill.parentNode !== host) safe(() => host.appendChild(navPill));
const top = Math.round((ar.top - hr.top + (host.scrollTop || 0)) * 10) / 10;
const left = Math.round((ar.left - hr.left + (host.scrollLeft || 0)) * 10) / 10;
const w = Math.round(ar.width * 10) / 10, h = Math.round(ar.height * 10) / 10;
const key = `${ga(act, 'data-testid') || ''}|${headText(act)}`;
const changed = Boolean(lastNavKey && key && key !== lastNavKey);
const useInst = !pillVis || paused();
if (useInst) sa(navPill, 'data-instant', 'true'); else ra(navPill, 'data-instant');
navPill.style.transform = `translate3d(${left}px,${top}px,0)`;
navPill.style.width = `${w}px`; navPill.style.height = `${h}px`;
sa(navPill, 'data-visible', 'true');
if (useInst) { void navPill.offsetHeight; ra(navPill, 'data-instant'); }
if (changed && mn) triggerPaneSlide(mn, top >= lastNavTop ? 'down' : 'up');
lastNavKey = key; lastNavTop = top; pillVis = true; dbg.mercuryActive = true;
}
function syncTileGroups(mn) {
if (!mn) { syncT(tTw, TW_A, []); syncT(tTg, TG_A, []); dbg.tileGroups = 0; return; }
const wraps = [], groups = [];
const isVert = (el) => {
if (typeof root.getComputedStyle !== 'function') return true;
const cs = safe(() => root.getComputedStyle(el));
if (!cs) return true;
if (cs.display === 'grid' && /\s/.test(String(cs.gridTemplateColumns || '').trim())) return false;
if (cs.display === 'flex' && cs.flexDirection !== 'column') return false;
return true;
};
for (const dv of qsa(mn, '.divide-y')) {
if (dv.closest?.(ID) || dv.closest?.(`#${QUOTA_ID}`) || isShortcutZone(dv) || !isVert(dv)) continue;
const p = dv.parentElement;
if (p && p !== mn && /\b(?:rounded-xl|rounded-lg|bg-card|agy-card)\b/.test(String(p.className || ''))) {
const visKids = Array.from(p.children || []).filter((c) => c.nodeType === 1 && !c.hidden);
if (visKids.length === 1 && visKids[0] === dv) wraps.push(p);
}
}
for (const cd of qsa(mn, '.agy-card, [data-testid^="settings-"][data-testid$="-card"]')) {
if (cd.closest?.(ID) || cd.closest?.(`#${QUOTA_ID}`) || cd.classList?.contains?.('divide-y') || qs(cd, '.divide-y') || isShortcutZone(cd) || !isVert(cd)) continue;
const rows = Array.from(cd.children || []).filter((c) => c && c.nodeType === 1 && c.tagName === 'DIV' && !c.hidden && c.id !== HERO_ID && c.id !== QUOTA_ID);
if (rows.length >= 2 && rows.every((r) => qs(r, '[role="switch"], select, [role="combobox"], input, button') && !isShortcutZone(r))) groups.push(cd);
}
syncT(tTw, TW_A, wraps); syncT(tTg, TG_A, groups);
dbg.tileGroups = qsa(mn, '.divide-y').filter((d) => !isShortcutZone(d)).length + groups.length;
}
const unmount = () => {
if (hEl?.parentNode) safe(() => hEl.remove());
if (qEl?.parentNode) safe(() => qEl.remove());
dbg.active = false; dbg.mounted = false; dbg.quotaMounted = false;
};
const unbind = () => {
if (moT) { safe(() => root.clearTimeout?.(moT)); moT = 0; }
if (dfT) { safe(() => root.clearTimeout?.(dfT)); dfT = 0; }
if (dfT2) { safe(() => root.clearTimeout?.(dfT2)); dfT2 = 0; }
if (obs) { safe(() => obs.disconnect()); obs = null; }
oRoot = null;
while (lsns.length) { const [t, ev, fn, c] = lsns.pop(); safe(() => t.removeEventListener(ev, fn, c)); }
dbg.observerActive = false;
};
const clrSp = () => { if (spAv?.parentNode) safe(() => spAv.remove()); if (spOg) ra(spOg, SP_A); spAv = null; spOg = null; lSp = ''; };
function putAv(bx, pf, priv, iCls, mCls) {
bx.textContent = '';
while (bx.firstChild) safe(() => (bx.firstChild.remove ? bx.firstChild.remove() : bx.removeChild(bx.firstChild)));
if (priv) { sa(bx, 'data-privacy', '1'); bx.style.background = ''; bx.appendChild(maskSvg(doc, mCls)); return false; }
ra(bx, 'data-privacy');
const u = pf.eff;
if (u && u !== badUrl) {
bx.style.background = 'var(--ag-borealis-well)';
const im = mk(doc, 'img', iCls); im.alt = pf.name || 'Avatar'; im.src = u;
im.addEventListener?.('error', () => { badUrl = u; lKey = ''; lSp = ''; if (!dead) sync(lPol, susp); });
bx.appendChild(im);
return true;
}
bx.style.background = pf.tone; bx.textContent = pf.ini;
return false;
}
function safeLeaf(el, sb) {
if (!el || el === sb || el.nodeType !== 1 || el.tagName === 'NAV') return false;
if (qsa(el, 'nav, input, [role="searchbox"], [data-testid^="settings-nav-item-"]').length > 0) return false;
if (qsa(el, 'button, a, [role="tab"]').length > 1) return false;
if (typeof el.getBoundingClientRect === 'function') { const r = safe(() => el.getBoundingClientRect()); if (r && Number.isFinite(r.height) && r.height > 76) return false; }
return true;
}
function findLeaf(sb) {
if (!sb) return null;
const dir = qs(sb, '[data-testid="settings-nav-item-Account"], [data-testid="settings-account-button"], [data-testid="settings-profile-card"]');
if (dir && safeLeaf(dir, sb)) return dir;
const all = qsa(sb, 'button, a, div');
const pk = (fn) => { for (let i = all.length - 1; i >= 0; i -= 1) if (safeLeaf(all[i], sb) && fn(all[i])) return all[i]; return null; };
return pk((e) => EMAIL_RE.test(String(e.textContent || '')) && qs(e, 'img, [class*="rounded-full"]'))
|| pk((e) => EMAIL_RE.test(String(e.textContent || '')))
|| pk((e) => String(e.textContent || '').trim() && qs(e, 'img, [class*="rounded-full"]'));
}
function syncSp(sb, pf, priv) {
const bot = findLeaf(sb);
if (sb) {
if (ga(sb, PR_A)) ra(sb, PR_A);
for (const s of qsa(sb, `[${PR_A}]`)) if (s !== bot) ra(s, PR_A);
}
syncT(tPr, PR_A, bot ? [bot] : []);
dbg.profileCardTagged = Boolean(bot);
if (!bot) { clrSp(); return; }
const og = qsa(bot, 'img, [class*="rounded-full"]').find((n) => !n.closest?.('.ag-br-sp-av') && n !== bot) || null;
if (spOg && spOg !== og) { ra(spOg, SP_A); spOg = null; }
if (!og) { clrSp(); return; }
spOg = og;
if (ga(og, SP_A) !== '1') sa(og, SP_A, '1');
if (!spAv) { spAv = mk(doc, 'span', 'ag-br-sp-av'); sa(spAv, OWNED, '1'); sa(spAv, 'aria-hidden', 'true'); sa(spAv, 'data-testid', 'borealis-settings-profile-avatar'); }
const pr = og.parentNode;
if (pr && spAv.parentNode !== pr) safe(() => pr.insertBefore(spAv, og));
const u = !priv && pf.eff && pf.eff !== badUrl ? pf.eff : '';
const k = `${priv ? 1 : 0}|${pf.tone}|${pf.ini}|${u}`;
if (k !== lSp) { lSp = k; putAv(spAv, pf, priv, '', ''); }
}
function findNativeHeaders(mn, bx) {
const nh = [], ph = findPageHead(mn);
if (ph && ACC_RE.test(headText(ph))) {
const isH2Sec = ph.tagName !== 'H1' && Boolean(ph.nextElementSibling && (/\bagy-card\b/.test(String(ph.nextElementSibling.className || '')) || qs(ph.nextElementSibling, '.agy-card')));
if (!isH2Sec) {
let hd = ph;
for (let hop = 0; hop < 4; hop += 1) {
const p = hd.parentElement;
if (!p || p === mn || p === bx || p.tagName === 'MAIN' || p.tagName === 'SECTION') break;
if (hEl && typeof p.contains === 'function' && p.contains(hEl)) break;
if (qsa(p, 'h1, h2, h3').some((x) => x !== ph)) break;
if (qs(p, '.agy-card, .bg-card, [role="switch"], input, textarea, select, [data-testid*="close" i], [aria-label*="close" i], [aria-label*="关闭"], [aria-label*="關閉"]') || findSo(p)) break;
if (qsa(p, 'button').length > 1) break;
if (String(p.textContent || '').trim().length > 160) break;
hd = p;
}
nh.push(hd);
const nx = hd.nextElementSibling;
if (nx && nx.nodeType === 1 && nx.id !== HERO_ID && (nx.tagName === 'P' || nx.tagName === 'DIV')
&& !/\b(?:agy-card|bg-card)\b/.test(String(nx.className || ''))
&& !qs(nx, 'h1, h2, h3, .agy-card, .bg-card, button, [role="switch"], input, a')
&& String(nx.textContent || '').trim().length > 0 && String(nx.textContent || '').trim().length <= 140) {
nh.push(nx);
}
}
}
return nh;
}
function alignHero(h, mn, bx) {
if (!h || !mn || !bx) return;
const card = qs(mn, '.agy-card');
if (!card || typeof card.getBoundingClientRect !== 'function' || typeof bx.getBoundingClientRect !== 'function') {
h.style.maxWidth = ''; h.style.marginLeft = ''; h.style.marginRight = '';
return;
}
const cr = safe(() => card.getBoundingClientRect()), br = safe(() => bx.getBoundingClientRect());
const cs = typeof root.getComputedStyle === 'function' ? safe(() => root.getComputedStyle(bx)) : null;
const pl = parseFloat(cs?.paddingLeft || '0') || 0, pr = parseFloat(cs?.paddingRight || '0') || 0;
const bw = br ? br.width - pl - pr : 0;
if (cr && cr.width >= 300 && bw - cr.width > 4) {
const lOff = Math.round(cr.left - (br.left + pl)), rOff = Math.round((br.right - pr) - cr.right);
h.style.maxWidth = `${Math.round(cr.width)}px`;
if (Math.abs(lOff - rOff) <= 8) { h.style.marginLeft = 'auto'; h.style.marginRight = 'auto'; }
else { h.style.marginLeft = `${Math.max(0, lOff)}px`; h.style.marginRight = ''; }
} else {
h.style.maxWidth = ''; h.style.marginLeft = ''; h.style.marginRight = '';
}
}
function tagCtrl(mn, bx) {
const so = findSo(mn);
syncT(tSo, SO_A, so ? [so] : []); dbg.signOutTagged = Boolean(so);
const nh = findNativeHeaders(mn, bx), nhSet = new Set(nh), nc = [];
if (bx) {
for (const ch of Array.from(bx.children || [])) {
if (!ch || ch.id === HERO_ID || ch.id === QUOTA_ID || ch.nodeType !== 1 || nhSet.has(ch)) continue;
if (['H1', 'H2', 'H3', 'HEADER'].includes(ch.tagName)) continue;
if (/\b(?:agy-card|bg-card|border)\b/.test(String(ch.className || ''))) continue;
if (qs(ch, '.agy-card, .bg-card, h1, h2, h3')) continue;
const txt = String(ch.textContent || '').trim();
if (txt.length <= 260 && (PROW_RE.test(txt) || findSo(ch) || findPriv(ch).found)) nc.push(ch);
}
}
syncT(tHd, HD_A, nh);
syncT(tCd, CD_A, nc);
const phost = padHostOf(mn, bx);
syncT(tHs, HS_A, phost ? [phost] : []);
}
function unify(mn, sb) {
const up = safe(() => mods.userProfile?.getProfile?.(doc)) || null, dm = readDom(mn, sb), dp = findPriv(mn);
const priv = dp.found ? dp.checked : Boolean(up?.privacyHidden);
const name = up?.name || dm.name || '', email = up?.email || dm.email || '';
const eff = priv ? '' : (up?.effectiveAvatarUrl || up?.avatarUrl || dm.av || '');
const ini = (up && (up.name || up.email)) ? up.initial1 : initOf(name, email);
const tone = (up && (up.name || up.email)) ? up.tone : toneOf(email || name || ini);
return { name, email, ini, tone, eff, plan: bestPlan(dm.plan, up?.plans), priv };
}
function drawHero(pf) {
const zh = isZh(doc), priv = pf.priv;
const dn = priv ? (zh ? '已隐藏姓名' : 'Name hidden') : (pf.name || (zh ? 'Google 账户' : 'Google Account'));
const de = priv ? '••••••@••••' : (pf.email || ''), pl = pf.plan || '';
const useI = !priv && Boolean(pf.eff) && pf.eff !== badUrl;
const k = `${zh ? 1 : 0}|${priv ? 1 : 0}|${dn}|${de}|${pl}|${pf.tone}|${pf.ini}|${useI ? pf.eff : ''}`;
sa(hEl, 'data-suspended', paused() ? '1' : '0');
dbg.hiddenPrivacy = priv; dbg.nameMasked = priv; dbg.hasAvatarImg = useI; dbg.planLabel = pl;
if (k === lKey) return;
lKey = k;
putAv(avBox, pf, priv, `${AH}img`, `${AH}mask-ic`);
nmEl.textContent = dn; emEl.textContent = de; hid(emEl, !de);
plTxt.textContent = pl; hid(plEl, !pl); hid(mtEl, !pl);
}
function watch(tg) {
if (!tg || oRoot === tg) return;
unbind(); oRoot = tg;
const imm = () => {
if (dead) return;
sync(lPol, susp);
if (typeof root.setTimeout === 'function') {
if (!dfT) { dfT = root.setTimeout(() => { dfT = 0; if (!dead) sync(lPol, susp); }, 24); safe(() => dfT?.unref?.()); }
if (!dfT2) { dfT2 = root.setTimeout(() => { dfT2 = 0; if (!dead) sync(lPol, susp); }, 140); safe(() => dfT2?.unref?.()); }
}
};
if (typeof tg.addEventListener === 'function') {
tg.addEventListener('click', imm, true); lsns.push([tg, 'click', imm, true]);
tg.addEventListener('change', imm, false); lsns.push([tg, 'change', imm, false]);
}
if (typeof root.addEventListener === 'function') {
const onQ = () => { if (!dead && dbg.mounted) sync(lPol, susp); };
root.addEventListener('ag-prism-usage-updated', onQ, false); lsns.push([root, 'ag-prism-usage-updated', onQ, false]);
root.addEventListener('ag-br:quota-snapshot', onQ, false); lsns.push([root, 'ag-br:quota-snapshot', onQ, false]);
root.addEventListener('ag-br-quota-updated', onQ, false); lsns.push([root, 'ag-br-quota-updated', onQ, false]);
}
if (typeof root.MutationObserver === 'function') {
let busy = false;
const isOwnN = (n) => Boolean(n && n.nodeType === 1 && (n.id === HERO_ID || n.id === QUOTA_ID || n.className === 'ag-br-sp-av' || n.className === 'ag-br-sm-nav-pill' || ga(n, OWNED) === '1'));
const isExtM = (m) => {
if (m.target?.closest?.(ID) || m.target?.closest?.(`#${QUOTA_ID}`) || m.target?.closest?.('.ag-br-sp-av') || m.target?.className === 'ag-br-sm-nav-pill') return false;
if (m.type === 'childList') {
const ns = [...Array.from(m.addedNodes || []), ...Array.from(m.removedNodes || [])];
if (ns.length && ns.every(isOwnN)) return false;
}
return true;
};
const fl = () => { moT = 0; if (dead || busy) return; busy = true; try { sync(lPol, susp); } finally { busy = false; } };
obs = new root.MutationObserver((ms) => {
if (dead || busy || !ms.some(isExtM)) return;
if (typeof root.setTimeout !== 'function') { fl(); return; }
if (moT) safe(() => root.clearTimeout?.(moT));
moT = root.setTimeout(fl, 40); safe(() => moT?.unref?.());
});
safe(() => { obs.observe(tg, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'data-state', 'data-checked', 'aria-current', 'aria-selected', 'data-active', 'class'] }); dbg.observerActive = true; });
}
}
function setSuspended(nx) { susp = Boolean(nx); if (hEl) sa(hEl, 'data-suspended', paused() ? '1' : '0'); }
function sync(pol, nxS) {
if (dead || !doc?.body) return;
ensGlobal();
if (pol === 'light' || pol === 'dark') lPol = pol;
else if (typeof opts.getPolarity === 'function') lPol = opts.getPolarity() === 'light' ? 'light' : 'dark';
if (typeof nxS === 'boolean') susp = nxS;
const { dl, sb, mn } = findHost(doc);
if (!dl && !sb && !mn) {
unbind(); clrSp(); clrNavPill(true); clrPaneAnim();
syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); syncT(tPr, PR_A, []); syncT(tHd, HD_A, []); syncT(tHs, HS_A, []); syncT(tTw, TW_A, []); syncT(tTg, TG_A, []);
dbg.signOutTagged = false; dbg.profileCardTagged = false; dbg.tileGroups = 0; unmount();
return;
}
ensStyle();
watch(dl || mn);
const pf = unify(mn, sb);
syncSp(sb, pf, pf.priv);
syncMercuryNav(sb, mn);
syncTileGroups(mn);
if (!mn || !isAccTab(sb, mn)) {
syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); syncT(tHd, HD_A, []); syncT(tHs, HS_A, []); dbg.signOutTagged = false; unmount();
return;
}
const h = ensHero(), q = ensQuota(), bx = boxOf(mn);
if (bx && h.parentNode !== bx) { if (bx.firstChild) bx.insertBefore(h, bx.firstChild); else bx.appendChild(h); }
if (bx && q.parentNode !== bx) { if (h.nextSibling) bx.insertBefore(q, h.nextSibling); else bx.appendChild(q); }
drawHero(pf); drawQuota(pf, readQuotaData(doc, isZh(doc))); tagCtrl(mn, bx); alignHero(h, mn, bx); alignHero(q, mn, bx);
dbg.active = true; dbg.mounted = Boolean(h.parentNode); dbg.quotaMounted = Boolean(q.parentNode);
}
function destroy() {
if (dead) return;
dead = true;
clrGT();
while (gLsns.length) { const [t, ev, fn, c] = gLsns.pop(); safe(() => t.removeEventListener(ev, fn, c)); }
unbind(); clrSp(); clrNavPill(true); clrPaneAnim();
syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); syncT(tPr, PR_A, []); syncT(tHd, HD_A, []); syncT(tHs, HS_A, []); syncT(tTw, TW_A, []); syncT(tTg, TG_A, []);
dbg.signOutTagged = false; dbg.profileCardTagged = false; dbg.tileGroups = 0; unmount();
const oldSt = doc?.getElementById?.(STYLE_ID);
if (oldSt) safe(() => oldSt.remove());
if (stEl) { safe(() => stEl.remove()); stEl = null; }
hEl = qEl = qTitle = qBadge = qSub = qBody = avBox = nmEl = emEl = mtEl = plEl = plTxt = null; lKey = lQKey = '';
}
return { sync, setSuspended, destroy, getDebugState: () => ({ polarity: lPol, suspended: paused(), hiddenNativeHeaders: tHd.size, ...dbg }) };
}
mods.createAccountHeroController = createAccountHeroController;
})(typeof window !== 'undefined' ? window : globalThis);
