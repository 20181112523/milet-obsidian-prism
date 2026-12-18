(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SAFE_IMG_RE = /^(?:https?:\/\/|data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);(?:base64|utf8),|blob:)/i;
const PRIVACY_RE = /(?:hide\s+name\s+and\s+email|隐藏姓名和邮箱|隱藏姓名與電子郵件|名前とメールを非表示|이름\s*및\s*이메일\s*숨기기)/i;
const AVATAR_TONES = Object.freeze(['#1a73e8', '#0b8043', '#d93025', '#f29900', '#8e24aa', '#00897b']);
let cachedStore = null;
const safe = (fn) => { try { return fn(); } catch { return null; } };
function pickTone(s) {
let h = 0;
const str = String(s || 'U').toLowerCase();
for (let i = 0; i < str.length; i += 1) h = ((h * 31) + str.charCodeAt(i)) >>> 0;
return AVATAR_TONES[h % AVATAR_TONES.length];
}
function computeInitials(n, e) {
const c = String(n || '').trim(), p = c.split(/\s+/).filter(Boolean);
const ch = Array.from(c || String(e || 'U').trim())[0] || 'U';
const initial1 = /[a-z]/i.test(ch) ? ch.toUpperCase() : ch;
let initials = initial1;
if (p.length >= 2) { const a = Array.from(p[0])[0] || '', b = Array.from(p[p.length - 1])[0] || ''; if (a && b) initials = `${a}${b}`.toUpperCase(); }
else if (c.length >= 2 && /^[a-z0-9]/i.test(c)) initials = c.slice(0, 2).toUpperCase();
return { initials, initial1 };
}
function getCachedStore(doc) {
if (cachedStore && typeof cachedStore.getState === 'function') return cachedStore;
cachedStore = null;
if (!doc) return null;
const anchors = [];
const sels = ['[data-testid="settings-main-scroller"]', '[data-testid="settings-sidebar"]', '[role="dialog"]', '[data-testid="conversation-view"]', '[data-testid="agent-input-box"]', '[data-testid="new-conversation-button"]', '.agy-home', '#root'];
for (let i = 0; i < sels.length; i += 1) {
const list = safe(() => doc.querySelectorAll?.(sels[i]));
if (list) for (let j = 0; j < list.length && anchors.length < 16; j += 1) anchors.push(list[j]);
}
if (doc.body?.firstElementChild) anchors.push(doc.body.firstElementChild);
for (let i = 0; i < anchors.length; i += 1) {
const el = anchors[i];
if (!el) continue;
const fk = (safe(() => Object.keys(el)) || []).find((s) => s.startsWith('__reactFiber$') || s.startsWith('__reactContainer$'));
let f = fk ? el[fk] : null;
if (fk && fk.startsWith('__reactContainer$') && f?.stateNode?.current) f = f.stateNode.current;
for (let d = 0; f && d < 80; f = f.return, d += 1) {
const st = f.memoizedProps?.store || f.memoizedProps?.value?.store;
if (typeof st?.getState === 'function') { cachedStore = st; return cachedStore; }
for (let dep = f.dependencies?.firstContext; dep; dep = dep.next) {
const dst = dep.memoizedValue?.store;
if (typeof dst?.getState === 'function') { cachedStore = dst; return cachedStore; }
}
}
if (el.id === 'root' && fk && el[fk]) {
const q = [el[fk]];
for (let v = 0; q.length && v < 120; v += 1) {
const n = q.shift();
if (!n) continue;
const st = n.memoizedProps?.store || n.memoizedProps?.value?.store;
if (typeof st?.getState === 'function') { cachedStore = st; return cachedStore; }
if (n.child) q.push(n.child);
if (n.sibling) q.push(n.sibling);
}
}
}
return null;
}
function detectDomPrivacy(doc) {
const scope = doc?.querySelector?.('[data-testid="settings-main-scroller"], div[role="dialog"][data-ag-cs-settings-dlg="1"]');
if (!scope) return null;
const sws = scope.querySelectorAll('[role="switch"], input[type="checkbox"]');
for (let i = 0; i < sws.length; i += 1) {
const sw = sws[i], ga = (k) => sw.getAttribute?.(k);
const txt = [ga('aria-label'), ga('title'), sw.parentElement?.textContent, sw.parentElement?.parentElement?.textContent].filter(Boolean).join(' ');
if (!PRIVACY_RE.test(txt)) continue;
return Boolean(sw.checked === true || ga('aria-checked') === 'true' || ga('data-state') === 'checked' || (sw.hasAttribute?.('data-checked') && ga('data-checked') !== 'false'));
}
return null;
}
function getProfile(doc) {
const d = doc || root.document;
const store = getCachedStore(d);
const st = safe(() => store?.getState?.());
const us = (st && typeof st.userStatus === 'object' && st.userStatus) || {};
const rawAv = String(us.avatarUrl || us.photoUrl || us.picture || us.pictureUrl || us.profilePictureUrl || us.profileImageUrl || '').trim();
const avatarUrl = SAFE_IMG_RE.test(rawAv) ? rawAv : '';
const domPriv = detectDomPrivacy(d);
const privacyHidden = Boolean(domPriv || us.hideNameAndEmail || us.privacyMode || st?.settings?.hideNameAndEmail || st?.preferences?.hideNameAndEmail);
let name = String(us.name || us.displayName || us.fullName || '').trim();
let email = String(us.email || us.userEmail || '').trim();
if (!name && d?.querySelector) {
const m = safe(() => String(d.querySelector('[data-testid="home-greeting"]:not(.ag-prism-hero-h1)')?.textContent || '').trim().match(/[，,]\s*([^\s？?!！。]{1,32})[？?!！。]?$/));
if (m?.[1]) name = m[1];
}
const plans = [us.userTier?.name, us.userTier?.displayName, us.planStatus?.planInfo?.displayName, us.planInfo?.displayName, us.subscriptionDisplayName, us.planStatus?.planInfo?.planName, us.planInfo?.planName, us.planName, us.tierName, us.subscriptionTier].map((v) => String(v || '').trim()).filter(Boolean);
if (privacyHidden) return { name: '', email: '', initials: 'U', initial1: 'U', tone: pickTone('U'), avatarUrl: '', effectiveAvatarUrl: '', plans, privacyHidden };
const { initials, initial1 } = computeInitials(name, email);
const tone = pickTone(email || name || initial1);
const effectiveAvatarUrl = avatarUrl;
return { name, email, initials, initial1, tone, avatarUrl, effectiveAvatarUrl, plans, privacyHidden };
}
function isBgSummary(sum) {
if (!sum || typeof sum !== 'object') return false;
if (sum.isBackgroundTask === true || sum.kind === 'background_task') return true;
const tt = String(sum.trajectoryType || sum.trajectoryMetadata?.trajectoryType || '');
return /background.?task/i.test(tt);
}
function isBgOnlySummary(sum) {
if (!sum || typeof sum !== 'object') return false;
const waitCnt = Array.isArray(sum.waitingSteps) ? sum.waitingSteps.length : (Number(sum.waitingSteps) || 0);
return (Number(sum.backgroundTaskCount) || 0) > 0 && sum.status !== 2 && waitCnt === 0 && !sum.hasRunningSubagents && !sum.hasActiveChildren;
}
function isSubSummaryRunning(sum, actMap, id) {
if (isBgSummary(sum)) return false;
if (sum && typeof sum === 'object') {
if (sum.killed === true || isBgOnlySummary(sum)) return false;
const waitCnt = Array.isArray(sum.waitingSteps) ? sum.waitingSteps.length : (Number(sum.waitingSteps) || 0);
if (sum.status === 2 || waitCnt > 0 || sum.hasRunningSubagents || sum.hasActiveChildren || sum.notFullyIdle === true) return true;
return Boolean(actMap && actMap[id]);
}
return Boolean(actMap && actMap[id]);
}
function getSwarmLiveStats(doc) {
const d = doc || root.document;
const store = getCachedStore(d);
const st = safe(() => store?.getState?.());
if (!st || typeof st !== 'object') return { cascadeId: '', activeCount: 0, totalCount: 0, hasRunning: false, activeIds: [], hasStore: false };
const cid = String(st.conversation?.convoState?.cascadeId || st.conversation?.cascadeId || '').trim();
const ts = st.trajectorySummaries && typeof st.trajectorySummaries === 'object' ? st.trajectorySummaries : {};
const idx = ts.indexes && typeof ts.indexes === 'object' ? ts.indexes : {};
const sums = ts.summaries && typeof ts.summaries === 'object' ? ts.summaries : {};
const actMap = idx.active && typeof idx.active === 'object' ? idx.active : {};
const byParentAll = idx.byParent && typeof idx.byParent === 'object' ? idx.byParent : {};
const actByParentAll = idx.activeSubagentsByParent && typeof idx.activeSubagentsByParent === 'object' ? idx.activeSubagentsByParent : {};
const actSet = new Set(), totSet = new Set();
const collectFromParent = (pId) => {
const actMapP = actByParentAll[pId], allMapP = byParentAll[pId];
if (actMapP && typeof actMapP === 'object') {
for (const [id, v] of Object.entries(actMapP)) {
if (!v || !id || id === pId || isBgSummary(sums[id])) continue;
totSet.add(id);
if (!sums[id]?.killed && !isBgOnlySummary(sums[id])) actSet.add(id);
}
}
if (allMapP && typeof allMapP === 'object') {
for (const [id, v] of Object.entries(allMapP)) {
if (!v || !id || id === pId || isBgSummary(sums[id])) continue;
totSet.add(id);
if (isSubSummaryRunning(sums[id], actMap, id)) actSet.add(id);
}
}
};
if (cid) collectFromParent(cid);
else {
for (const pId of Object.keys(actByParentAll)) collectFromParent(pId);
}
const pSum = cid && sums[cid] && typeof sums[cid] === 'object' ? sums[cid] : null;
const curKids = cid && byParentAll[cid] && typeof byParentAll[cid] === 'object' ? Object.keys(byParentAll[cid]) : [];
const allKidsKnown = curKids.length > 0 && curKids.every((k) => Boolean(sums[k]));
const pRun = Boolean(pSum && (pSum.hasRunningSubagents || (!allKidsKnown && pSum.hasActiveChildren)));
const activeCount = Math.max(actSet.size, pRun ? 1 : 0);
const totalCount = Math.max(totSet.size, activeCount);
return { cascadeId: cid, activeCount, totalCount, hasRunning: activeCount > 0 || pRun, activeIds: Array.from(actSet), hasStore: true };
}
mods.userProfile = { getProfile, getCachedStore, getSwarmLiveStats, isBgOnlySummary };
})(typeof window !== 'undefined' ? window : globalThis);
