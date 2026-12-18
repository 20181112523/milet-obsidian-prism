(function (root) {
'use strict';
if (!root) return;
const PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint', 'deep_night']);
const P_POL = Object.freeze({ terracotta: 'light', porcelain: 'light', lilac_mint: 'light', deep_night: 'dark' });
const MOTIONS = new Set(['off', 'subtle', 'standard', 'ultra']);
const TF_FONT = "'Google Sans Code', 'JetBrains Mono', 'Cascadia Code', Consolas, 'Microsoft YaHei UI', monospace";
const TF_LH = 1.32, TF_PUB = ['__agTerminal', 'terminal', '__xterm', '_xterm', 'xterm'];
const PR_KEY = 'ag_br_preset_v1';
const Z_HOME = 1, Z_SB = 2, Z_CV = 4, Z_CP = 8, Z_OV = 16, Z_ST = 32, Z_PL = 64, Z_ALL = 127;
let status = 'idle', destroyed = false, config = null, preset = 'terracotta', polarity = 'dark';
let motionTier = 'ultra', motionOff = false, suspended = false, supUntil = 0, animUntil = 0, polLock = null, pendingPreset = null, pendingTimer = 0;
let rTimer = 0, pMask = 0, pScope, fPend = false, fFace = null, fLoad = false, fDone = false, hadBind = false, missBind = 0, wdTimer = 0, tfTimer = 0, tfHook = false, thSwTimer = 0;
const obs = new Set(), lsns = [], fScopes = new Set(), rt = { fullScans: 0, zonedScans: 0, fastFlushes: 0 };
const tfOrig = new WeakMap(), tfApplied = new WeakMap(), tfSet = new Set(), tfNudging = new WeakSet(), tfNudges = new Set();
let actionOrb = null, modelPicker = null, quickSettings = null, sessionMasthead = null, workspaceFx = null, homeStage = null;
let prismCompat = null, iconKit = null, iconsStatus = null, accountHero = null, composerAttachments = null, conversationFx = null, ceramicAudio = null, ambientStage = null, celebrateFx = null, dbgRun = null, lastRun = false;
let vtInFlight = false, vtSafetyTimer = 0;
const isF = (v) => typeof v === 'function', ga = (e, k) => e?.getAttribute?.(k), sa = (e, k, v) => ga(e, k) !== String(v) && e?.setAttribute?.(k, String(v)), de = (d) => d?.documentElement;
const clOf = (e, s) => e?.closest?.(s), mtOf = (e, s) => e?.matches?.(s), qsOf = (e, s) => e?.querySelector?.(s), now = () => Date.now(), ct = (t) => t && root.clearTimeout?.(t);
const emitEv = (doc, n, d) => { if (!isF(root.CustomEvent)) return; const o = d !== undefined ? { detail: d } : undefined; for (const t of [root, doc]) try { t?.dispatchEvent?.(new root.CustomEvent(n, o)); } catch {} };
function getPol(doc, cfg) {
if (polLock && now() < polLock.until && (polLock.pol === 'light' || polLock.pol === 'dark')) return polLock.pol;
const h = de(doc), b = doc?.body;
const o = ga(h, 'data-ag-cs-theme-override'); if (o === 'light' || o === 'dark') return o;
const c = ga(h, 'data-ag-cs-theme'); if (c === 'light' || c === 'dark') return c;
const cl = `${String(h?.className || '')} ${String(b?.className || '')}`;
if (/(?:^|\s)(?:theme-light|light-theme|light|vs)(?:\s|$)/.test(cl)) return 'light';
if (/(?:^|\s)(?:theme-dark|dark-theme|dark|vs-dark)(?:\s|$)/.test(cl)) return 'dark';
const ah = ga(h, 'data-agy-theme'), ab = ga(b, 'data-agy-theme');
if (ah === 'light' || ah === 'dark') return ah;
if (ab === 'light' || ab === 'dark') return ab;
try {
if (isF(root.getComputedStyle) && h) {
const cs = String(root.getComputedStyle(h)?.colorScheme || '').toLowerCase();
if (cs.includes('light') && !cs.includes('dark')) return 'light';
if (cs.includes('dark') && !cs.includes('light')) return 'dark';
}
} catch {}
return cfg?.themeOverride === 'light' || cfg?.themeOverride === 'dark' ? cfg.themeOverride : 'dark';
}
const isMotionAttrOff = (doc) => { const h = de(doc); if (!h) return false; const bm = ga(h, 'data-ag-borealis-motion'), cm = ga(h, 'data-ag-cs-motion'), pm = ga(h, 'data-ag-cs-perf-mode'); return bm === 'off' || bm === 'reduced' || cm === 'off' || pm === 'performance'; };
const nmT = (v) => (v === 'full' ? 'ultra' : v === 'reduced' ? 'subtle' : v);
const normMotion = (raw, perf, doc) => {
if (perf === true || perf === 'performance') return 'off';
const s = nmT(String(raw || '').trim().toLowerCase());
if (MOTIONS.has(s)) return s;
const h = de(doc);
if (ga(h, 'data-ag-cs-perf-mode') === 'performance') return 'off';
const cm = String(ga(h, 'data-ag-cs-motion') || '').trim().toLowerCase();
if (MOTIONS.has(cm)) return cm;
const bm = nmT(String(ga(h, 'data-ag-borealis-motion') || '').trim().toLowerCase());
return MOTIONS.has(bm) ? bm : 'ultra';
};
const emitMotionEv = (doc, tier) => emitEv(doc, 'ag-br:motion-change', { motionLevel: tier, effectiveMotion: tier, off: tier === 'off' });
const isRed = () => suspended || motionOff;
const isSusp = (doc) => motionOff || isMotionAttrOff(doc) || Boolean(doc?.hidden) || ga(de(doc), 'data-ag-cs-win-blur') === '1';
const LIVE_RUN_SEL = '[data-ag-br-thinking-live="1"],[data-ag-cs-thought-streaming="1"],[data-op-thought-state="streaming"],[data-ag-cs-spark-streaming="1"],[data-testid="input-cancel-button"],[data-streaming="true"],[data-testid="running-row"],[data-ag-br-status="running"]';
const isLiveRun = (doc) => Boolean(actionOrb?.hasActive?.() || qsOf(doc, LIVE_RUN_SEL) || root.__agPrismBorealisModules?.userProfile?.getSwarmLiveStats?.(doc)?.hasRunning);
const effRun = (doc) => (dbgRun !== null ? dbgRun : isLiveRun(doc));
const syncLivingRun = (doc, force) => {
if (destroyed || !doc) return false;
const r = effRun(doc);
if (force || r !== lastRun) { lastRun = r; try { ambientStage?.setRunning?.(r); } catch {} }
return r;
};
const syncLiving = (doc) => {
if (destroyed || !doc) return;
const r = effRun(doc); lastRun = r;
const c = { ...(config || {}), preset, polarity, motionLevel: motionTier, reduced: isRed(), running: r };
try { ambientStage?.sync?.(c); } catch {}
try { ambientStage?.setRunning?.(r); } catch {}
try { celebrateFx?.sync?.(c); } catch {}
};
function setPause(doc) {
const nx = isSusp(doc);
suspended = nx;
if (nx) actionOrb?.pause?.(); else actionOrb?.resume?.();
homeStage?.setReducedMotion?.(nx);
ceramicAudio?.sync?.();
for (const c of [homeStage, prismCompat, iconKit, iconsStatus, accountHero, conversationFx]) c?.setSuspended?.(nx);
syncLiving(doc);
}
const emitVtEv = (doc, n) => emitEv(doc, n);
function pulseThSw(doc) {
if (destroyed || vtInFlight || !doc) return;
const h = de(doc);
if (!h?.classList || (h.classList.contains('ag-th-sw') && !thSwTimer)) return;
ct(thSwTimer); thSwTimer = 0;
try { h.classList.add('ag-th-sw'); } catch { return; }
const clear = () => { thSwTimer = 0; if (!vtInFlight) try { de(doc)?.classList?.remove?.('ag-th-sw'); } catch {} };
if (isF(root.setTimeout)) {
thSwTimer = root.setTimeout(clear, 64);
try { thSwTimer?.unref?.(); } catch {}
} else {
clear();
}
}
function anchorReveal(origin, applyFn) {
const doc = root.document, h = de(doc);
let applied = false;
const runApply = () => {
if (applied) return undefined; applied = true;
const origSvt = doc && isF(doc.startViewTransition) ? doc.startViewTransition : null;
if (origSvt) { try { doc.startViewTransition = (cb) => { let p; try { p = Promise.resolve(isF(cb) ? cb() : undefined); } catch (e) { p = Promise.reject(e).catch(() => {}); } return { updateCallbackDone: p, finished: p, skipTransition() {} }; }; } catch {} }
try { return isF(applyFn) ? applyFn() : undefined; } catch { return undefined; } finally { if (origSvt) try { doc.startViewTransition = origSvt; } catch {} }
};
if (destroyed || !h || vtInFlight || isSusp(doc) || !isF(doc.startViewTransition)) return runApply();
const vw = Math.max(1, Number(root.innerWidth) || 1280), vh = Math.max(1, Number(root.innerHeight) || 800);
let x = vw * 0.5, y = vh * 0.5;
try {
if (origin && typeof origin.clientX === 'number' && typeof origin.clientY === 'number' && (origin.clientX || origin.clientY)) { x = origin.clientX; y = origin.clientY; }
else {
const el = origin?.currentTarget || origin?.target || (isF(origin?.getBoundingClientRect) ? origin : null);
if (el && isF(el.getBoundingClientRect)) { const r = el.getBoundingClientRect(); if (r && (r.width > 0 || r.height > 0)) { x = r.left + r.width * 0.5; y = r.top + r.height * 0.5; } }
else if (origin && typeof origin.x === 'number' && typeof origin.y === 'number') { x = origin.x; y = origin.y; }
}
} catch {}
const maxR = Math.ceil(Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)));

vtInFlight = true; emitVtEv(doc, 'ag-br:vt-pause');
try { h.classList?.add?.('ag-th-sw'); } catch {}
const cleanup = () => { ct(vtSafetyTimer); vtSafetyTimer = 0; if (!applied) runApply(); try { h.classList?.remove?.('ag-th-sw'); } catch {} if (vtInFlight) { vtInFlight = false; emitVtEv(doc, 'ag-br:vt-resume'); } };
if (isF(root.setTimeout)) vtSafetyTimer = root.setTimeout(cleanup, 2200);
try {
const vt = doc.startViewTransition(() => new Promise((resolve) => {
try { h.style?.setProperty?.('--vt-x', `${Math.round(x)}px`); h.style?.setProperty?.('--vt-y', `${Math.round(y)}px`); h.style?.setProperty?.('--vt-r', `${maxR}px`); } catch {}
let done = false, mObs = null, hardT = 0;
const finish = () => { if (done) return; done = true; ct(hardT); try { mObs?.disconnect?.(); } catch {} mObs = null; if (isF(root.requestAnimationFrame)) root.requestAnimationFrame(() => resolve()); else resolve(); };
if (isF(root.setTimeout)) hardT = root.setTimeout(finish, 150);
const snap = () => `${ga(h, 'data-ag-borealis-polarity')}|${ga(h, 'data-ag-borealis-preset')}|${ga(h, 'data-ag-cs-theme')}|${h.className || ''}`, before = snap();
if (isF(root.MutationObserver)) {
try {
mObs = new root.MutationObserver(() => { if (snap() !== before) finish(); });
mObs.observe(h, { attributes: true, attributeFilter: ['data-ag-borealis-polarity', 'data-ag-borealis-preset', 'data-ag-cs-theme', 'data-ag-cs-theme-override', 'class'] });
if (doc.body) mObs.observe(doc.body, { attributes: true, attributeFilter: ['class', 'data-agy-theme'] });
} catch {}
}
Promise.resolve(runApply()).then(() => { if (snap() !== before) finish(); else if (isF(root.setTimeout)) root.setTimeout(finish, 32); else finish(); }).catch(() => finish());
}));
Promise.resolve(vt?.finished).finally(cleanup);
} catch { runApply(); cleanup(); }
}
const OV_OPT = { glyphsOnly: true }, syncSw = () => root.__agPrismBorealisModules?.syncTopbarSwarmPill?.();
const syncMh = (o) => { if (sessionMasthead?.sync?.(polarity, suspended, o)?.swarmChanged) syncSw(); };
const syncHomeStudio = (tp, pr) => {
if (!homeStage) return;
if (homeStage.syncStudio) return homeStage.syncStudio(tp, pr);
if (tp === 'dark') { homeStage.setPreset?.(pr); homeStage.setPolarity?.(tp); }
else { homeStage.setPolarity?.(tp); homeStage.setPreset?.(pr); }
};
function scan(doc, mask = Z_ALL, sc = null) {
if (destroyed || !doc) return;
if (mask & Z_PL) {
const np = getPol(doc, config);
if (np !== polarity) {
polarity = np; sa(de(doc), 'data-ag-borealis-polarity', np);
mask = Z_ALL; sc = null;
} else if (mask !== Z_ALL) mask &= ~Z_PL;
if (mask & Z_PL) { modelPicker?.refreshPolarity?.(polarity); quickSettings?.sync?.(polarity); setPause(doc); }
}
if (!mask) return;
if (mask === Z_ALL) rt.fullScans += 1; else rt.zonedScans += 1;
if (mask & (Z_PL | Z_CP | Z_ST)) prismCompat?.sync?.(polarity, suspended);
const homeLeave = (mask & Z_CV) && (ga(de(doc),'data-ag-borealis-home-active') === '1' || homeStage?.isHomeVisible?.() || now() - root.__agPrismBorealisLastHomeActiveAt < 2500);
if ((mask & (Z_PL | Z_HOME | Z_SB)) || homeLeave) { homeStage?.setPolarity?.(polarity); homeStage?.syncVisibility?.(); }
if (mask & (Z_PL | Z_SB | Z_OV | Z_CV | Z_CP | Z_ST)) iconKit?.sync?.(polarity, mask === Z_ALL ? null : (sc && sc.isConnected !== false ? sc : null));
if (mask & (Z_PL | Z_SB | Z_OV)) iconsStatus?.sync?.(polarity, suspended, mask === Z_OV);
if (mask & (Z_PL | Z_ST)) accountHero?.sync?.(polarity, suspended);
if ((mask & (Z_PL | Z_CP | Z_HOME)) || ((mask & Z_CV) && actionOrb?.hasActive?.())) actionOrb?.syncDom?.();
if (mask & (Z_PL | Z_CP)) composerAttachments?.sync?.();
if (mask & (Z_PL | Z_CV)) { workspaceFx?.sync?.(); conversationFx?.sync?.(polarity, suspended); if (!(mask & Z_PL)) syncLiving(doc); }
else if (mask & (Z_CP | Z_OV)) syncLivingRun(doc);
if (mask & (Z_PL | Z_OV | Z_CV)) syncMh(!(mask & (Z_PL | Z_CV)) ? OV_OPT : undefined);
if (mask === Z_ALL) syncTermFont(doc);
}
function flushFast(doc) {
fPend = false;
if (destroyed || !doc) { fScopes.clear(); return; }
rt.fastFlushes += 1;
const scs = new Set(fScopes); fScopes.clear();
let m = 0;
for (const sc of scs) {
if (!sc || sc.isConnected === false) continue;
let parent = sc.parentElement;
while (parent && !scs.has(parent)) parent = parent.parentElement;
if (!parent) iconKit?.sync?.(polarity, sc);
if (clOf(sc, S_OV) || clOf(sc, '[data-testid="aux-pane-split"]')) {
m |= Z_OV;
if (mtOf(sc, S_CP) || qsOf(sc, CP_IN)) m |= Z_CP;
} else if (!clOf(sc, S_MENU) && clOf(sc, S_SB)) m |= Z_SB;
}
if (m & Z_CP) { prismCompat?.sync?.(polarity, suspended); actionOrb?.syncDom?.(); }
if (m & Z_OV) syncMh(OV_OPT);
if (m & (Z_OV | Z_CP)) syncLivingRun(doc);
if (m & Z_SB) iconsStatus?.sync?.(polarity, suspended);
}
function schedFast(doc, sc) {
if (destroyed || !sc) return;
fScopes.add(sc);
if (fPend) return;
fPend = true;
const fn = () => flushFast(doc);
Promise.resolve().then(fn);
}
const S_CList = '[data-testid="conversation-list-sidebar"]';
const S_ST = '[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[role="dialog"],[role="alertdialog"]';
const S_OV = '[data-testid="overview-panel"],[data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-side-panel-body]';
const S_MENU = '[data-base-ui-portal],[role="menu"],[data-radix-menu-content],[data-testid*="context-menu"],.ag-cs-ctx-menu,.ag-prism-part-popup';
const S_SB = `[data-testid="sidebar-split"]>div:first-child,${S_CList},[data-testid="title-menu-bar"],.ag-prism-partitions-root,[data-hover-card-popup],[data-radix-popper-content-wrapper]`;
const CP_IN = '#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox';
const S_CP = `[data-testid="agent-input-box"],.surface-composer,[data-testid="model-selector-trigger"],${CP_IN}`;
const S_CV = '[data-testid="conversation-view"],[data-testid="autoscroll-viewport"],[data-testid="subagent-tab-conversation"]';
const IGN_SEL = '[data-ag-prism-theme-pack-owned="1"],[data-testid*="overlay-scrollbar"]';
const SC_SEL = `${S_OV},${S_SB},${S_CV},${S_CP},${S_ST}`;
function zoneOf(el, doc) {
if (!el || el.nodeType !== 1) return 0;
if (el === de(doc)) return Z_PL | Z_HOME | Z_ST;
if (el === doc?.body) return 0;
const cl = typeof el.closest === 'function' ? el.closest.bind(el) : null;
if (!cl) return Z_ALL;
if (cl(S_ST)) return Z_ST;
if (cl(S_CP)) return Z_CP;
if (cl('.agy-home')) return Z_HOME | Z_CP;
if (cl(S_CV)) return Z_CV;
if (cl(S_OV)) return Z_OV;
if (cl(S_SB)) return Z_SB;
if (cl('[data-testid="aux-pane-split"]')) return Z_OV;
return cl('[data-testid="sidebar-split"]') ? Z_SB : 0;
}
function schedScan(doc, mask = Z_ALL, sc = null) {
if (destroyed) return;
pMask |= (mask || Z_ALL);
if (mask === Z_ALL || !sc) pScope = null;
else if (pScope === undefined) pScope = sc;
else if (pScope !== sc) pScope = null;
if (rTimer) return;
const run = () => { rTimer = 0; const m = pMask || Z_ALL, sr = pScope || null; pMask = 0; pScope = undefined; scan(doc, m, sr); };
if (typeof root.setTimeout !== 'function') { run(); return; }
const remAnim = animUntil - now();
const delay = remAnim > 0 && !(pMask & (Z_PL | Z_HOME)) ? Math.min(260, remAnim + 16) : 80;
rTimer = root.setTimeout(run, delay);
}
const readPr = () => {
try { const sv = root.localStorage?.getItem?.(PR_KEY); if (PRESETS.has(sv)) return sv; } catch {}
return '';
};
const savePr = (p) => { if (!PRESETS.has(p)) return; try { root.localStorage?.setItem?.(PR_KEY, p); } catch {} };
const patchSet = (entries) => {
if (typeof root.__agPrismSetting !== 'function') return false;
try { root.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries })); return true; } catch { return false; }
};
function loadFont() {
if (destroyed || fDone || fLoad) return;
const br = root.__agPrismBorealisAssetBridge, FC = root.FontFace, fs = root.document?.fonts;
if (typeof br?.loadAssetObjectUrl !== 'function' || typeof FC !== 'function' || !fs?.add) return;
fLoad = true;
Promise.resolve(br.loadAssetObjectUrl('google-sans-flex-latin-full-normal.woff2', 'borealis')).then((u) => (!u || destroyed ? null : new FC('Google Sans Flex', `url("${u}")`, { weight: '100 1000', style: 'normal', display: 'swap' }).load().then((ld) => { if (!destroyed) { fs.add(ld); fFace = ld; fDone = true; } }))).catch(() => {}).finally(() => { fLoad = false; });
}
function commitPresetVisuals(doc, np, tp, sp) {
if (destroyed) return;
preset = np; polarity = tp;
if (config && typeof config === 'object') config = { ...config, borealisHomePreset: np, ...(sp ? { themeOverride: tp } : {}) };
const h = doc?.documentElement;
sa(h, 'data-ag-borealis-preset', np);
if (sp) sa(h, 'data-ag-borealis-polarity', tp);
syncHomeStudio(tp, np);
prismCompat?.sync?.(tp, suspended); iconKit?.sync?.(tp); iconsStatus?.sync?.(tp, suspended);
accountHero?.sync?.(tp, suspended); conversationFx?.sync?.(tp, suspended);
quickSettings?.sync?.(tp); sessionMasthead?.sync?.(tp, suspended);
modelPicker?.refreshPolarity?.(tp); actionOrb?.syncDom?.(); syncLiving(doc);
}
function applyPreset(doc, np, meta = null) {
if (destroyed || !PRESETS.has(np)) return false;
savePr(np);
const sp = meta?.syncPolarity === true, tp = sp ? (P_POL[np] || polarity) : polarity;
if (pendingTimer) { ct(pendingTimer); pendingTimer = 0; }
pendingPreset = null;
if (sp) {
polLock = { pol: tp, preset: np, until: now() + 1400 };
supUntil = now() + 700;
patchSet({ borealisHomePreset: np, themeOverride: tp });
if (typeof root.__agPrismToggleTheme === 'function') {
const hasVt = typeof doc?.startViewTransition === 'function';
if (hasVt) {
pendingPreset = { np, tp };
if (typeof root.setTimeout === 'function') {
pendingTimer = root.setTimeout(() => {
pendingTimer = 0;
if (!destroyed && pendingPreset) { const pp = pendingPreset; pendingPreset = null; commitPresetVisuals(doc, pp.np, pp.tp, true); }
}, 60);
}
try { root.__agPrismToggleTheme(tp, meta?.originX, meta?.originY); } catch {}
return true;
}
commitPresetVisuals(doc, np, tp, true);
try { root.__agPrismToggleTheme(tp, meta?.originX, meta?.originY); } catch {}
return true;
}
commitPresetVisuals(doc, np, tp, true);
return true;
}
commitPresetVisuals(doc, np, tp, false);
patchSet({ borealisHomePreset: np });
return true;
}
const useTermFont = (cfg) => { const v = String(cfg?.terminalFont || 'default').trim().toLowerCase(); return !v || v === 'default'; };
const isXtermObj = (o, xEl) => {
if (!o || typeof o !== 'object') return false;
try { return Boolean(o.options && typeof o.resize === 'function' && typeof o.refresh === 'function' && o.element && (!xEl || o.element === xEl)); } catch { return false; }
};
const findXtermForEl = (xEl) => {
let cur = xEl;
for (let u = 0; cur && u < 5; u += 1, cur = cur.parentElement) for (let p = 0; p < TF_PUB.length; p += 1) {
let c = null; try { c = cur[TF_PUB[p]]; } catch { continue; }
if (isXtermObj(c, xEl)) return c;
if (c && typeof c === 'object') { try { if (isXtermObj(c.current, xEl)) return c.current; } catch {} }
}
for (let el = xEl, u = 0; el && u < 4; u += 1, el = el.parentElement) {
let fb = null;
try { const ks = Object.keys(el); for (let i = 0; i < ks.length; i += 1) if (ks[i].startsWith('__reactFiber$') || ks[i].startsWith('__reactInternalInstance$')) { fb = el[ks[i]]; break; } } catch {}
for (let d = 0; fb && d < 12; d += 1) {
try {
if (isXtermObj(fb.stateNode, xEl)) return fb.stateNode;
if (fb.ref && typeof fb.ref === 'object' && isXtermObj(fb.ref.current, xEl)) return fb.ref.current;
for (let hk = fb.memoizedState, s = 0; hk && s < 12; s += 1, hk = hk.next) {
const mv = hk.memoizedState;
if (isXtermObj(mv, xEl)) return mv;
if (mv && typeof mv === 'object' && isXtermObj(mv.current, xEl)) return mv.current;
}
const mp = fb.memoizedProps;
if (mp && typeof mp === 'object') { if (isXtermObj(mp.terminal, xEl)) return mp.terminal; if (isXtermObj(mp.xterm, xEl)) return mp.xterm; }
fb = fb.return;
} catch { break; }
}
}
return null;
};
const settleTfNudge = (ent, res) => {
if (!ent || ent.done) return; ent.done = true; tfNudges.delete(ent);
if (ent.id && typeof root.cancelAnimationFrame === 'function') { try { root.cancelAnimationFrame(ent.id); } catch {} }
if (ent.tid && typeof root.clearTimeout === 'function') { try { root.clearTimeout(ent.tid); } catch {} }
if (ent.host) { if (res && ent.mod) { try { if (ent.host.style?.width === 'calc(100% - 1px)') ent.host.style.width = ent.pw; } catch {} } tfNudging.delete(ent.host); }
};
const nudgeTermResize = (term) => {
const host = term?.element?.parentElement;
if (!host?.style || tfNudging.has(host) || typeof root.requestAnimationFrame !== 'function') return;
tfNudging.add(host);
const ent = { id: 0, tid: 0, host, pw: host.style.width || '', mod: false, done: false };
tfNudges.add(ent);
if (typeof root.setTimeout === 'function') { ent.tid = root.setTimeout(() => { ent.tid = 0; settleTfNudge(ent, true); }, 120); ent.tid?.unref?.(); }
try {
ent.id = root.requestAnimationFrame(() => {
if (ent.done) return;
try { host.style.width = 'calc(100% - 1px)'; ent.mod = true; } catch { settleTfNudge(ent, false); return; }
try { ent.id = root.requestAnimationFrame(() => settleTfNudge(ent, true)); } catch { settleTfNudge(ent, true); }
});
} catch { settleTfNudge(ent, false); }
};
function collectXterms(doc) {
const out = [], seen = new Set(), add = (t) => { if (isXtermObj(t) && t.element?.isConnected !== false && !seen.has(t)) { seen.add(t); out.push(t); } };
try { const reg = root.__agXtermInstances; if (reg) { const arr = Array.isArray(reg) ? reg : Array.from(reg); for (let i = 0; i < arr.length; i += 1) add(arr[i]); } } catch {}
const els = doc?.querySelectorAll?.('.xterm');
if (els) for (let i = 0; i < els.length; i += 1) add(findXtermForEl(els[i]));
for (const t of Array.from(tfSet)) if (t.element?.isConnected === false) { tfSet.delete(t); tfOrig.delete(t); tfApplied.delete(t); }
return out;
}
function restoreTermFonts() {
tfTimer = ct(tfTimer) || 0;
for (const term of Array.from(tfSet)) {
const orig = tfOrig.get(term), ap = tfApplied.get(term);
tfSet.delete(term); tfOrig.delete(term); tfApplied.delete(term);
if (!orig || !term?.options || term.element?.isConnected === false) continue;
try {
let chg = false;
if ((!ap || term.options.fontFamily === ap.fontFamily) && term.options.fontFamily !== orig.fontFamily) { term.options.fontFamily = orig.fontFamily; chg = true; }
if (!ap || term.options.lineHeight === ap.lineHeight) {
if (orig.lineHeight === undefined) { if (term.options.lineHeight !== undefined) { delete term.options.lineHeight; chg = true; } }
else if (term.options.lineHeight !== orig.lineHeight) { term.options.lineHeight = orig.lineHeight; chg = true; }
}
if (chg) nudgeTermResize(term);
} catch {}
}
}
function syncTermFont(doc) {
if (destroyed || !doc) return;
if (!useTermFont(config)) { restoreTermFonts(); return; }
if (!tfHook && doc.fonts?.ready?.then) { tfHook = true; Promise.resolve(doc.fonts.ready).then(() => { if (!destroyed && useTermFont(config)) syncTermFont(doc); }).catch(() => {}); }
const ts = collectXterms(doc);
for (let i = 0; i < ts.length; i += 1) {
const term = ts[i];
if (!tfOrig.has(term)) {
let ff = 'monospace', lh; try { ff = typeof term.options.fontFamily === 'string' && term.options.fontFamily ? term.options.fontFamily : 'monospace'; lh = term.options.lineHeight; } catch {}
tfOrig.set(term, { fontFamily: ff, lineHeight: lh });
}
tfSet.add(term);
try {
const prev = tfApplied.get(term);
if (prev && term.options.fontFamily === TF_FONT && term.options.lineHeight === TF_LH) continue;
term.options.fontFamily = TF_FONT; term.options.lineHeight = TF_LH;
tfApplied.set(term, { fontFamily: TF_FONT, lineHeight: TF_LH }); nudgeTermResize(term);
} catch {}
}
}
function schedTf(doc) {
if (destroyed || tfTimer || !doc) return;
if (typeof root.setTimeout !== 'function') { syncTermFont(doc); return; }
tfTimer = root.setTimeout(() => { tfTimer = 0; if (!destroyed) syncTermFont(doc); }, 50);
tfTimer?.unref?.();
}
function initSubs(doc) {
const m = root.__agPrismBorealisModules;
if (!m || !doc?.body) return;
const isS = isRed, gp = () => polarity, mkC = (cur, fn, ...a) => cur || (isF(fn) ? fn(...a) : null);
prismCompat = mkC(prismCompat, m.createPrismCompatController, doc);
iconKit = mkC(iconKit, m.createIconKitController, doc);
iconsStatus = mkC(iconsStatus, m.createIconsStatusController, doc, { isSuspended: isS });
accountHero = mkC(accountHero, m.createAccountHeroController, doc, { getPolarity: gp, isSuspended: isS });
workspaceFx = mkC(workspaceFx, m.createWorkspaceFxController, { isSuspended: isS, onHomeReturn: () => homeStage?.playReturnBloom?.() });
composerAttachments = mkC(composerAttachments, m.createComposerAttachmentsController, doc, { isSuspended: isS });
conversationFx = mkC(conversationFx, m.createConversationFxController, doc, { isSuspended: isS });
actionOrb = mkC(actionOrb, m.createActionOrbController, { isReducedMotion: () => motionOff, isSuspended: () => suspended, getPreset: () => preset, getPolarity: gp, triggerSendRipple: (b) => workspaceFx?.triggerSendRipple?.(b) });
modelPicker = mkC(modelPicker, m.createModelPickerController);
homeStage = mkC(homeStage, m.homeStage?.createHomeStageController, doc, { onPresetSelected: (np, mt) => applyPreset(doc, np, mt) });
quickSettings = mkC(quickSettings, m.createQuickSettingsController, doc, { persistSettingBatch: patchSet, toggleTheme: (p, x, y) => { supUntil = Date.now() + 360; if (isF(root.__agPrismToggleTheme)) try { root.__agPrismToggleTheme(p, x, y); } catch {} }, getPolarity: gp });
sessionMasthead = mkC(sessionMasthead, m.createSessionMastheadController, doc, { isSuspended: isS, getPolarity: gp, onSwarmCountChange: syncSw });
ceramicAudio = mkC(ceramicAudio, m.createCeramicAudioController, { isSuspended: () => suspended, isReducedMotion: () => motionOff || isMotionAttrOff(doc) });
const lctx = { doc, root, mods: m, getMotionLevel: () => motionTier, getPreset: () => preset, getPolarity: gp, isReduced: isRed };
ambientStage = mkC(ambientStage, m.ambientStage?.create, lctx);
celebrateFx = mkC(celebrateFx, m.celebrateFx?.create, lctx);
root.__agBrLiving = {
getAmbientState: () => ambientStage?.getState?.() || null, getCelebrateState: () => celebrateFx?.getState?.() || null,
triggerMoment: (k, el) => celebrateFx?.triggerMoment?.(k, el) ?? false,
setDebugRunning: (v) => { dbgRun = v == null ? null : Boolean(v); return syncLivingRun(doc, true); },
};
if (obs.size === 0 && typeof root.MutationObserver === 'function') {
const hit = (n, s) => mtOf(n, s) || qsOf(n, s);
const isIgn = (n) => !n || n.nodeType !== 1 || mtOf(n, IGN_SEL);
const isMenuN = (n) => !!(n && !hit(n, S_ST) && hit(n, S_MENU));
const routeNode = (an) => {
if (isIgn(an)) return 0;
if (mtOf(an, '.agy-home')) return Z_HOME | Z_CP | Z_SB;
if (mtOf(an, '[data-testid="conversation-view"]')) return Z_CV | Z_CP | Z_OV;
if (hit(an, S_ST)) return Z_ST;
if (hit(an, S_OV)) {
let m = Z_OV;
if (mtOf(an, S_CP) || qsOf(an, CP_IN)) m |= Z_CP;
if (hit(an, S_CV)) m |= Z_CV;
return m;
}
if (hit(an, S_SB)) return Z_SB;
return zoneOf(an, doc);
};
let homeQueued = false;
const mountHomeNow = (node) => {
if (!node || isIgn(node) || !hit(node, '.agy-home')) return false;
if (!homeQueued && isF(root.queueMicrotask)) {
homeQueued = true;
root.queueMicrotask(() => { homeQueued = false; if (!destroyed) homeStage?.syncVisibility?.(); });
}
return true;
};
const leaveHomeNow = (nodes) => {
if (!nodes?.length || !homeStage) return false;
for (let j = 0; j < nodes.length; j += 1) {
const rn = nodes[j];
if (!rn || rn.nodeType !== 1 || isIgn(rn)) continue;
if (hit(rn, '.agy-home')) {
try { homeStage.syncVisibility?.(); } catch {}
return true;
}
}
return false;
};
const o = new root.MutationObserver((muts) => {
let mk = 0, sc = undefined;
const addSc = (n) => {
const r = clOf(n, SC_SEL) || null;
if (!r) { sc = null; return; }
if (sc === undefined) sc = r; else if (sc !== r) sc = null;
};
for (let i = 0; i < muts.length; i += 1) {
const mt = muts[i], t = mt.target, adds = mt.addedNodes, rems = mt.removedNodes;
if (!t || t.nodeType !== 1 || clOf(t, IGN_SEL)) continue;
if (t === de(doc)) {
if (mt.attributeName === 'data-ag-cs-win-blur' || mt.attributeName === 'data-ag-borealis-motion' || mt.attributeName === 'data-ag-cs-motion' || mt.attributeName === 'data-ag-cs-perf-mode') {
if (mt.attributeName !== 'data-ag-cs-win-blur') {
const prevTier = motionTier, hEl = de(doc);
if (mt.attributeName === 'data-ag-borealis-motion') {
const bm = String(ga(hEl, 'data-ag-borealis-motion') || '').trim().toLowerCase();
motionTier = normMotion(bm, ga(hEl, 'data-ag-cs-perf-mode'), doc);
if (bm === 'full') sa(hEl, 'data-ag-borealis-motion', motionTier);
} else {
const pm = ga(hEl, 'data-ag-cs-perf-mode'), cm = String(ga(hEl, 'data-ag-cs-motion') || '').trim().toLowerCase();
motionTier = pm === 'performance' ? 'off' : (MOTIONS.has(cm) ? cm : normMotion(config?.motionLevel, config?.performanceMode, doc));
if (ga(hEl, 'data-ag-borealis-motion') !== motionTier) sa(hEl, 'data-ag-borealis-motion', motionTier);
}
motionOff = motionTier === 'off' || isMotionAttrOff(doc);
if (config && typeof config === 'object') config.motionLevel = motionTier;
if (motionTier !== prevTier) emitMotionEv(doc, motionTier);
}
  setPause(doc);
  continue;
}
if (mt.attributeName === 'data-has-browser-hole') { mk |= Z_HOME; continue; }
if (mt.attributeName === 'class' && getPol(doc, config) === polarity) continue;
if ((mt.attributeName === 'data-ag-cs-theme-override' || mt.attributeName === 'data-ag-cs-theme') && polLock && now() >= supUntil) {
const hv = ga(de(doc), mt.attributeName);
if ((hv === 'light' || hv === 'dark') && hv !== polLock.pol) polLock = null;
}
mk |= Z_PL; sc = null; continue;
}
if (t === doc.body) {
if (mt.type === 'attributes') {
if (mt.attributeName === 'data-has-browser-hole' || mt.attributeName === 'data-has-drawer-browser-hole') mk |= Z_HOME;
else if ((mt.attributeName === 'data-agy-theme' || mt.attributeName === 'class') && getPol(doc, config) !== polarity) { mk |= Z_PL; sc = null; }
continue;
}
const ns = adds?.length ? adds : rems;
let bz = 0;
if (ns?.length) {
for (let j = 0; j < ns.length && j < 4; j += 1) {
const an = ns[j];
if (adds?.length && !isIgn(an) && isMenuN(an)) { schedFast(doc, an); continue; }
const nz = routeNode(an);
if (nz) {
bz |= nz; addSc(an);
if (adds?.length && (nz & Z_HOME)) mountHomeNow(an);
if (adds?.length && (nz & (Z_OV | Z_SB))) schedFast(doc, an);
}
}
}
if (rems?.length && leaveHomeNow(rems)) bz |= Z_HOME;
if (bz) mk |= bz;
continue;
}
if (mt.type === 'attributes' && (mt.attributeName === 'class' || mt.attributeName === 'style') && clOf(t, S_CList) && !mtOf(t, 'button,a,[role="button"],[data-testid*="conversation-row"],[data-testid*="project-header"],.ag-prism-part-conv-row')) continue;
if (mt.type === 'childList' && (adds?.length || rems?.length)) {
let real = false;
for (const lst of [adds, rems]) if (!real && lst?.length) for (let j = 0; j < lst.length && j < 8; j += 1) if (!isIgn(lst[j])) { real = true; break; }
if (!real) continue;
if (adds?.length && useTermFont(config)) for (let j = 0; j < adds.length && j < 6; j += 1) { const an = adds[j]; if (an?.nodeType === 1 && !isIgn(an) && (mtOf(an, '.xterm') || qsOf(an, '.xterm'))) { schedTf(doc); break; } }
}
if (clOf(t, S_MENU) && !clOf(t, S_ST)) { if (mt.type === 'childList' && adds?.length) schedFast(doc, t); continue; }
let z = zoneOf(t, doc);
if (mt.type === 'childList' && rems?.length && leaveHomeNow(rems)) z |= Z_HOME;
if (!z && mt.type === 'childList' && adds?.length) {
for (let j = 0; j < adds.length && j < 4; j += 1) {
const an = adds[j];
if (!isIgn(an) && isMenuN(an)) schedFast(doc, an);
else { const rz = routeNode(an); z |= rz; if (rz & Z_HOME) mountHomeNow(an); }
}
}
if (!z) { if (mt.attributeName === 'disabled') z = Z_CP; else continue; }
if (mt.type === 'childList') {
const inSb = z === Z_SB ? clOf(t, S_CList) : null;
if (inSb) {
if (adds?.length) {
for (let j = 0; j < adds.length && j < 6; j += 1) {
if (!isIgn(adds[j])) schedFast(doc, adds[j]);
}
}
continue;
}
if (adds?.length && (z & (Z_OV | Z_SB))) schedFast(doc, t);
}
addSc(t);
mk |= z;
}
if (mk) {
if ((mk & Z_PL) && getPol(doc, config) !== polarity) {
ct(rTimer); rTimer = 0;
pMask = 0; pScope = undefined;
pulseThSw(doc);
scan(doc);
return;
}
schedScan(doc, mk, sc || null);
}
});
try {
o.observe(de(doc), { attributes: true, attributeFilter: ['data-ag-cs-theme', 'data-ag-cs-theme-override', 'data-ag-cs-win-blur', 'data-ag-borealis-motion', 'data-ag-cs-motion', 'data-ag-cs-perf-mode', 'data-agy-theme', 'data-has-browser-hole', 'class'] });
o.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-agy-theme', 'data-has-browser-hole', 'data-has-drawer-browser-hole', 'disabled', 'data-selected', 'data-ag-cs-row-running', 'data-ag-sub-running', 'data-ag-br-thinking-live', 'data-streaming', 'data-state', 'data-status', 'aria-expanded', 'hidden'] });
obs.add(o);
} catch {}
}
if (lsns.length === 0) {
const onP = () => setPause(doc), onTog = (ev) => {
if (!destroyed && clOf(ev?.target, '[data-testid="sidebar-toggle"],[data-testid="toggle-sidebar-button"],[data-testid="toggle-aux-sidebar"],[data-testid="toggle-overview-panel"]')) animUntil = now() + 240;
}, onSw = (ev) => {
if (destroyed) return;
const rt0 = ev?.detail?.resolvedTheme || ev?.detail?.theme, np = rt0 === 'light' || rt0 === 'dark' ? rt0 : getPol(doc, config);
polLock = { pol: np, preset: '', until: now() + 1400 };
if (pendingPreset) { const pp = pendingPreset; pendingPreset = null; ct(pendingTimer); pendingTimer = 0; polLock.preset = pp.np; commitPresetVisuals(doc, pp.np, pp.tp, true); return; }
if (now() < supUntil) { polarity = np; sa(de(doc), 'data-ag-borealis-polarity', np); return; }
const tp = preset || readPr() || (np === 'dark' ? 'deep_night' : 'terracotta');
polLock.preset = tp; commitPresetVisuals(doc, tp, np, true);
}, addL = (tg, nm, fn, cap) => { if (typeof tg?.addEventListener === 'function') { tg.addEventListener(nm, fn, cap); lsns.push([tg, nm, fn, cap]); } };
addL(doc, 'visibilitychange', onP); addL(doc, 'click', onTog, true);
addL(root, 'blur', onP); addL(root, 'focus', onP); addL(root, 'ag-prism-theme-switch', onSw);
}
const hasBind = () => typeof root.__agPrismThemeAssetCall === 'function' || typeof root.__agPrismSetting === 'function';
if (hasBind()) hadBind = true;
if (hadBind && !wdTimer && typeof root.setInterval === 'function') {
missBind = 0;
wdTimer = root.setInterval(() => {
if (destroyed) { root.clearInterval?.(wdTimer); wdTimer = 0; return; }
if (hasBind()) { missBind = 0; return; }
missBind += 1; if (missBind >= 2) { root.clearInterval?.(wdTimer); wdTimer = 0; try { root.__agPrismThemePack?.destroy?.(); } catch {} }
}, 2500);
wdTimer?.unref?.();
}
}
function sync(cfg = {}) {
if (destroyed) return { ok: false, status: 'destroyed' };
const doc = root.document, h = de(doc);
if (polLock && (now() >= polLock.until || (cfg.themeOverride && (cfg.themeOverride === polLock.pol || (now() >= supUntil && (cfg.themeOverride === 'light' || cfg.themeOverride === 'dark')))))) polLock = null;
const initPol = getPol(doc, cfg);
let pr = PRESETS.has(cfg.borealisHomePreset) ? cfg.borealisHomePreset : (readPr() || preset || (initPol === 'dark' ? 'deep_night' : 'terracotta'));
if (polLock && now() < polLock.until && polLock.preset && cfg.themeOverride && cfg.themeOverride !== polLock.pol) pr = polLock.preset;
if (!h) return { ok: false, status: 'no-document' };
let st = doc.getElementById?.('ag-prism-theme-pack-css');
const prevTier = motionTier, firstMount = status === 'idle';
const tier = normMotion(cfg.motionLevel, cfg.performanceMode, doc);
// Ch30 repeats boot and echoes local theme commits. Only skip an intact mount.
if (!firstMount && cfg.cssText && cfg.cssText === st?.textContent &&
pr === preset && initPol === polarity && tier === motionTier && suspended === isSusp(doc) &&
ga(h,'data-ag-theme-id') === 'borealis' && ga(h,'data-ag-borealis-polarity') === polarity &&
ga(h,'data-ag-borealis-preset') === pr && ga(h,'data-ag-borealis-motion') === tier &&
['themeOverride','language','performanceMode','terminalFont'].every(k => cfg[k] === config[k]))
return { ok: true, status, preset, polarity, motionLevel: tier };
if (firstMount || pr !== preset) savePr(pr);
preset = pr; motionTier = tier; motionOff = tier === 'off';
config = { ...cfg, borealisHomePreset: pr, motionLevel: tier };
if (!st) { st = doc.createElement('style'); st.id = 'ag-prism-theme-pack-css'; sa(st, 'data-ag-prism-theme-pack-owned', '1'); (doc.head || h).appendChild(st); }
const css = cfg.cssText ?? root.__agPrismBorealisCss;
if (typeof css === 'string' && css !== st.textContent) st.textContent = css;
const prevPol = polarity;
polarity = initPol;
if (!firstMount && polarity !== prevPol) pulseThSw(doc);
sa(h, 'data-ag-theme-id', 'borealis'); sa(h, 'data-ag-borealis-preset', pr);
sa(h, 'data-ag-borealis-polarity', polarity); sa(h, 'data-ag-borealis-motion', motionTier);
if (!firstMount && motionTier !== prevTier) emitMotionEv(doc, motionTier);
root.__agBrAnchorReveal = anchorReveal;
loadFont(); initSubs(doc);
syncHomeStudio(polarity, pr); scan(doc); status = 'mounted';
return { ok: true, status, preset: pr, polarity, motionLevel: motionTier };
}
const gd = (x) => x?.getDebugState?.() || null;
const getDebugState = () => ({
destroyed, status, preset, polarity, motionLevel: motionTier, suspended,
pendingFrames: Number(fPend), activeObservers: obs.size, activeListeners: lsns.length,
routeTelemetry: { ...rt }, assets: root.__agPrismBorealisAssetBridge?.getStats?.() || { cached: 0, pending: 0 },
actionOrb: actionOrb?.getStateSummary?.() || null, modelPicker: gd(modelPicker),
home: gd(homeStage), prismCompat: gd(prismCompat), iconKit: gd(iconKit), iconsStatus: gd(iconsStatus),
accountHero: gd(accountHero), quickSettings: gd(quickSettings), sessionMasthead: gd(sessionMasthead),
composerAttachments: gd(composerAttachments), workspaceFx: gd(workspaceFx), conversationFx: gd(conversationFx), ceramicAudio: gd(ceramicAudio),
ambientStage: ambientStage?.getState?.() || null, celebrateFx: celebrateFx?.getState?.() || null,
});
function destroy() {
if (destroyed) return;
destroyed = true; status = 'destroyed'; dbgRun = null; lastRun = false;
ct(rTimer); rTimer = 0; ct(pendingTimer); pendingTimer = 0; ct(vtSafetyTimer); vtSafetyTimer = 0; ct(thSwTimer); thSwTimer = 0; vtInFlight = false;
ct(tfTimer); tfTimer = 0; restoreTermFonts(); tfHook = false;
pendingPreset = null; polLock = null;
if (wdTimer) { root.clearInterval?.(wdTimer); wdTimer = 0; }
pMask = 0; pScope = undefined; fPend = false; fScopes.clear();
for (const o of obs) o.disconnect?.(); obs.clear();
for (const [tg, nm, fn, op] of lsns) tg.removeEventListener?.(nm, fn, op); lsns.length = 0;
for (const c of [actionOrb, modelPicker, workspaceFx, composerAttachments, conversationFx, homeStage, iconsStatus, iconKit, accountHero, prismCompat, quickSettings, sessionMasthead, ceramicAudio, ambientStage, celebrateFx]) try { c?.destroy?.(); } catch {}
actionOrb = modelPicker = workspaceFx = composerAttachments = conversationFx = homeStage = iconsStatus = iconKit = accountHero = prismCompat = quickSettings = sessionMasthead = ceramicAudio = ambientStage = celebrateFx = null;
if (fFace && root.document?.fonts?.delete) try { root.document.fonts.delete(fFace); } catch {}
fFace = null; fDone = false; fLoad = false; root.__agPrismBorealisAssetBridge?.revokeAll?.();
const doc = root.document; doc?.getElementById?.('ag-prism-theme-pack-css')?.remove?.();
try { const ow = doc?.querySelectorAll?.('[data-ag-prism-theme-pack-owned="1"]'); if (ow) for (let i = 0; i < ow.length; i += 1) ow[i].remove?.(); } catch {}
const h = de(doc); h?.removeAttribute?.('data-ag-theme-id');
try { h?.classList?.remove?.('ag-th-sw'); for (const p of ['--vt-x', '--vt-y', '--vt-r']) h?.style?.removeProperty?.(p); } catch {}
if (h?.attributes) for (const a of Array.from(h.attributes)) if (a.name.startsWith('data-ag-borealis-') || a.name.startsWith('data-ag-br-')) h.removeAttribute(a.name);
for (const k of ['__agBrAnchorReveal', '__agBrLiving', '__agPrismBorealisModules']) try { delete root[k]; } catch {}
}
const api = {
init: sync, sync, syncConfig: sync, getStatus: () => ({ status: destroyed ? 'destroyed' : status }), getDebugState,
setHomePreset: (p, m = null) => applyPreset(root.document, p, m || { syncPolarity: false }),
setOrbSkin: (id, o) => homeStage?.setOrbSkin?.(id, o) || false,
pokeHomeOrb: () => homeStage?.pokeOrb?.(),
triggerHomeOrbAction: (n) => homeStage?.triggerOrbAction?.(n) || false,
triggerHomePropSpin: (i) => homeStage?.triggerPropSpin?.(i) || null,
rescan: () => scan(root.document),
loadAssetObjectUrl: (p) => root.__agPrismBorealisAssetBridge?.loadAssetObjectUrl?.(p, 'borealis'),
destroy,
};
root.__agPrismThemePack = api;
root.__agPrismBorealis = api;
})(typeof window !== 'undefined' ? window : globalThis);
