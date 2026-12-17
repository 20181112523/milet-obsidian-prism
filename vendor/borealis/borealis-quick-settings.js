(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned';
const STYLE_ID = 'ag-br-qs-css', POPOVER_ID = 'ag-br-qs-popover', SETTINGS_OPEN = 'data-ag-br-settings-open', SCALE_ATTR = 'data-ag-borealis-reading-scale';
const SCALE_KEY = 'borealis:v4:reading-scale', MOTION_KEY = 'ag-br-last-motion';
const TRIGGER_SEL = '[data-testid="settings-button"],[data-testid="open-settings-button"]';
const SETTINGS_DLG_SEL = '[data-ag-cs-settings-dlg="1"],div[role="dialog"][aria-label*="Settings" i],div[role="dialog"][aria-label*="设置"]';
const ACCOUNT_NAV_SEL = '[data-testid="settings-nav-item-Account"],[data-testid="settings-nav-item-account"],[data-testid*="settings-nav"][data-testid*="account" i]';
const ACCOUNT_LABEL_RE = /\baccount\b|账户|帳戶|账号|帳號|アカウント|계정|cuenta|compte|konto|hesap|tài khoản|conta/i;
const SCALES = [90, 100, 110, 120];
const PRESETS = [['terracotta', '陶土暖阳', 'Terracotta'], ['porcelain', '清透净瓷', 'Porcelain'], ['lilac_mint', '丁香薄荷', 'Lilac Mint'], ['deep_night', '深海夜', 'Deep Night']];
const PRESET_SET = new Set(PRESETS.map((x) => x[0]));
const QS_CSS = 'html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_){.ag-br-qs-scrim{position:fixed!important;inset:0!important;z-index:2147482870!important;background:rgba(0,0,0,.32)!important;opacity:0;pointer-events:none;transition:opacity .16s var(--ag-borealis-ease-out)!important;&[data-open="true"]{opacity:1;pointer-events:auto}}&:is([data-ag-borealis-polarity="light"],[data-ag-cs-theme="light"],.theme-light) .ag-br-qs-scrim{background:rgba(24,25,28,.14)!important}#ag-br-qs-popover{--q0:#1e1e22;--qs-on:#f2f3f5;--qs-oi:#18191c;--q3:#18191cad;--q4:#27282e;--q5:#31333b;--q6:#f2f3f5;--q7:#a0a3ac;--q8:#f2f3f56b;--qsh:0 22px 54px -10px rgba(0,0,0,.72),0 8px 22px -4px rgba(0,0,0,.46),0 0 0 1px rgba(255,255,255,.11);--sp:var(--ag-borealis-spring-fast);--ez:var(--ag-borealis-ease-out);--tc:background .18s ease,color .18s ease;--qw:calc(100% - 36px);position:fixed!important;left:10px;bottom:54px;width:min(296px,calc(100vw - 20px));max-height:min(calc(100vh - 70px),520px);z-index:2147482875!important;display:flex;flex-direction:column;gap:3px;background:0 0!important;border:0!important;outline:0!important;box-shadow:none!important;visibility:hidden;pointer-events:none;font-family:var(--ag-borealis-sans);transition:visibility 0s .14s;box-sizing:border-box;*{box-sizing:border-box}&[data-open="true"]{visibility:visible;pointer-events:auto;transition:visibility 0s}.ag-br-qs-sheet-top,.ag-br-qs-sheet-mid,.ag-br-qs-sheet-bot{background:var(--q0)!important;border:0!important;outline:0;box-shadow:var(--qsh)!important;transform-origin:14% 100%;opacity:0;transition:opacity .11s var(--ez),transform .12s var(--ez),background .15s var(--ez)}.ag-br-qs-sheet-top{width:100%;border-radius:20px 20px 6px 6px;padding:11px 12px;display:flex;align-items:center;gap:10px;text-align:left;color:var(--q6)!important;flex:0 0 auto;cursor:pointer;transform:translate3d(0,10px,0) scale(.95);&:hover{background:var(--q4)!important}&:active{transform:scale(.985);transition-duration:75ms}}.ag-br-qs-sheet-mid{border-radius:6px;padding:12px;display:flex;flex-direction:column;gap:11px;flex:0 1 auto;min-height:0;overflow-y:auto;transform:translate3d(0,11px,0) scale(.95)}.ag-br-qs-sheet-bot{border-radius:6px 6px 20px 20px;padding:4px;display:flex;align-items:center;gap:4px;flex:0 0 auto;transform:translate3d(0,12px,0) scale(.95)}&[data-open="true"]{.ag-br-qs-sheet-top,.ag-br-qs-sheet-mid,.ag-br-qs-sheet-bot{opacity:1;transform:translate3d(0,0,0) scale(1)}.ag-br-qs-sheet-top{transition:opacity .1s var(--ez),transform .38s var(--sp),background .15s var(--ez)}.ag-br-qs-sheet-mid{transition:opacity .1s var(--ez) 18ms,transform .38s var(--sp) 28ms}.ag-br-qs-sheet-bot{transition:opacity .1s var(--ez) 38ms,transform .38s var(--sp) 56ms}}.ag-br-qs-stop,.ag-br-qs-tile,.qs-fu,.ag-br-qs-audio-btn{appearance:none;cursor:pointer;font-family:inherit}.ag-br-qs-stop,.ag-br-qs-slider,.ag-br-qs-tile,.qs-fu,.qs-kb,.ag-br-qs-audio-btn{border:0!important;outline:0!important;box-shadow:none!important}.ag-br-qs-sheet-top:focus-visible,.ag-br-qs-stop:focus-visible,.ag-br-qs-tile:focus-visible,.qs-fu:focus-visible,.ag-br-qs-audio-btn:focus-visible{box-shadow:inset 0 0 0 1.5px var(--ag-borealis-accent)!important}.qs-av,.qs-avc,.qs-aa,.qs-ic,.qs-ch{display:inline-flex;align-items:center;justify-content:center}.qs-an,.qs-as,.qs-tt,.qs-su{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qs-av,.qs-av-img,.qs-avc,.qs-bd,.ag-br-qs-slider,.qs-th,.qs-dt{border-radius:999px}.qs-av,.qs-bd,.qs-sts,.qs-aa,.qs-ic{flex:none}.qs-av{position:relative;width:36px;height:36px;padding:2px;background:var(--q4)!important;overflow:hidden;pointer-events:none;&[data-has-img="1"]{.qs-av-img{display:block}.qs-avc{display:none}}}.qs-av-img{width:100%;height:100%;object-fit:cover;display:none}.qs-avc{width:100%;height:100%;background:var(--qs-av-bg,var(--qs-on));color:var(--qs-av-fg,var(--qs-oi));font-size:13px;font-weight:640;letter-spacing:.01em}.qs-ai,.qs-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1.5px}.qs-an{font-size:13px;font-weight:600;line-height:1.25;color:var(--q6)}.qs-as{font-size:11px;line-height:1.25;color:var(--q7)}.qs-bd{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:520;line-height:1;padding:4px 7px 4px 8px;background:var(--q4);color:var(--q7);white-space:nowrap}.qs-sb,.qs-gr{display:flex;flex-direction:column;gap:7px}.qs-sh{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 1px;user-select:none}.qs-sl{display:inline-flex;align-items:baseline;gap:4px;font-size:11.5px;line-height:1.2;color:var(--q7);white-space:nowrap}.qs-sp{color:var(--q7);opacity:.65}.qs-lv{color:var(--q6);font-weight:580;font-variant-numeric:tabular-nums}.qs-sts{display:inline-flex;align-items:center}.ag-br-qs-stop{background:0 0!important;font-size:10.5px;line-height:1;padding:3px;border-radius:5px;color:var(--q7)!important;font-weight:480;font-variant-numeric:tabular-nums;transition:color .14s var(--ez),background .14s var(--ez);&:hover{color:var(--q6)!important;background:var(--q4)!important}&[aria-current="true"]{color:var(--q6)!important;font-weight:620}}.qs-sep{font-size:9.5px;color:var(--q7);opacity:.35;user-select:none;pointer-events:none}.ag-br-qs-slider{--r:var(--qs-ratio,.3333);position:relative;width:100%;height:28px;touch-action:none;user-select:none;cursor:pointer;background:0 0!important;&:focus-visible{box-shadow:0 0 0 2px var(--ag-borealis-accent)!important}&[data-dragging="true"]{.qs-fl{transition:var(--tc)}.qs-th{width:2.6px;height:32px;transition:width .11s var(--ez),height .11s var(--ez),background .18s ease}.qs-rs{transition:opacity .11s var(--ez),background .18s ease}}&[data-at-max="true"]{.qs-rs{opacity:0}.qs-dt{opacity:0;transform:translate3d(0,-50%,0) scale(.4)}}}.qs-fl,.qs-th,.qs-rs,.qs-dt{position:absolute;top:50%;pointer-events:none}.qs-fl{left:0;transform:translateY(-50%);height:22px;width:calc(28px + var(--r) * var(--qw));border-radius:999px 6px 6px 999px;background:var(--qs-on);color:var(--qs-oi);display:flex;align-items:center;overflow:hidden;transition:width .38s var(--sp),var(--tc)}.qs-aa{position:absolute;left:6px;top:50%;transform:translateY(-50%);width:16px;height:12px;color:var(--qs-oi)}.qs-th{left:calc(34px + var(--r) * var(--qw));width:4px;height:28px;background:var(--qs-on);transform:translate3d(-50%,-50%,0);transition:left .38s var(--sp),width .28s var(--sp),height .28s var(--sp),background .18s ease}.qs-rs{right:0;transform:translateY(-50%);height:10px;width:max(0px,calc((1 - var(--r)) * var(--qw) - 4px));border-radius:4px 999px 999px 4px;background:var(--q4);transition:width .38s var(--sp),opacity .15s var(--ez),background .18s ease}.qs-dt{right:4px;width:4px;height:4px;background:var(--q8);transform:translate3d(0,-50%,0) scale(1);transition:opacity .18s var(--ez),transform .26s var(--sp)}.qs-rw{display:flex;align-items:stretch;gap:7px}.ag-br-qs-tile{position:relative;height:52px;min-width:0;padding:0 13px;display:flex;align-items:center;gap:9px;overflow:hidden;text-align:left;border-radius:14px!important;background:var(--q4)!important;color:var(--q6)!important;flex:1 1 0;transition:flex .38s var(--sp),border-radius .34s var(--sp),transform .32s var(--sp),var(--tc);&[data-flex="wide"]{flex:1.24 1 0}&[data-flex="narrow"]{flex:.88 1 0}&[data-flex="equal"]{flex:1 1 0}&[aria-pressed="false"]:hover{background:var(--q5)!important;color:var(--q6)!important}&[aria-pressed="false"]:active{transform:scale(.96);border-radius:10px!important;transition-duration:75ms}&[aria-pressed="true"]{border-radius:999px!important;background:var(--qs-on)!important;color:var(--qs-oi)!important;&:hover{opacity:.94}&:active{transform:scale(.96);border-radius:14px!important;transition-duration:75ms}.qs-il.is-o{opacity:0;transform:scale(.84)}.qs-il.is-f{opacity:1;transform:scale(1)}.qs-tt{font-weight:610;font-variation-settings:"wght" 610,"wdth" 102;color:var(--qs-oi)!important}.qs-su{color:var(--q3)!important}}}.qs-ic{position:relative;width:18px;height:18px;color:inherit}.qs-il{position:absolute;inset:0;width:100%;height:100%;display:block;transition:opacity .18s ease,transform .32s var(--sp);&.is-o{opacity:1;transform:scale(1)}&.is-f{opacity:0;transform:scale(.84)}}.qs-tt{font-size:12px;line-height:1.25;font-weight:500;font-variation-settings:"wght" 500,"wdth" 100;color:var(--q6)!important;transition:font-variation-settings .32s var(--sp)}.qs-su{font-size:10.5px;line-height:1.2;color:var(--q7)!important;transition:color .18s ease}.qs-fu{flex:1 1 auto;min-width:0;height:38px;padding:0 10px;border-radius:6px 8px 8px 16px!important;background:0 0!important;display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--q6)!important;font-size:12.5px;font-weight:500;transition:background .15s var(--ez),border-radius .28s var(--sp),transform .32s var(--sp);&:hover{background:var(--q4)!important}&:active{transform:scale(.985);border-radius:10px!important;transition-duration:75ms}}.ag-br-qs-audio-btn{position:relative;width:38px;height:38px;flex:none;padding:0;border-radius:8px 6px 16px 8px!important;background:var(--q4)!important;color:var(--q7)!important;display:inline-flex;align-items:center;justify-content:center;transition:border-radius .34s var(--sp),transform .28s var(--sp),var(--tc);&:hover{background:var(--q5)!important;color:var(--q6)!important}&[aria-pressed="true"]{border-radius:999px!important;background:var(--b-sa,var(--qs-on))!important;color:var(--b-sai,var(--qs-oi))!important;.qs-il.is-o{opacity:0;transform:scale(.82)}.qs-il.is-f{opacity:1;transform:scale(1)}}&:active{transform:scale(.92);border-radius:12px!important;transition-duration:75ms}}.qs-flx,.qs-frx{display:inline-flex;align-items:center}.qs-flx{gap:8px;color:var(--q6)}.qs-frx{gap:6px;color:var(--q7)}.qs-kb{font-family:var(--ag-borealis-mono);font-size:10.5px;line-height:1;height:auto;min-width:0;padding:3px 6px;border-radius:6px;background:var(--q4)!important;color:var(--q7)!important}.qs-ch{color:var(--q7)}}&:is([data-ag-borealis-polarity="light"],[data-ag-cs-theme="light"],.theme-light) #ag-br-qs-popover{--q0:#fff;--qs-on:#1f1e1c;--qs-oi:#fff;--q3:#ffffffc2;--q4:#f0efe9;--q5:#e6e5de;--q6:#1f1e1c;--q7:#5c5953;--q8:#1f1e1c57;--qsh:0 20px 48px -10px rgba(24,25,28,.24),0 6px 18px -4px rgba(24,25,28,.13),0 0 0 1px rgba(24,25,28,.09)}&:is([data-ag-cs-win-blur="1"],[data-ag-borealis-motion="off"],[data-ag-borealis-motion="reduced"],[data-ag-cs-motion="off"]){.ag-br-qs-scrim,#ag-br-qs-popover,#ag-br-qs-popover *{transition-duration:.001ms!important;animation-duration:.001ms!important;animation-iteration-count:1!important}}}@media (prefers-reduced-motion:reduce){html[data-ag-theme-id="borealis"]:not([data-ag-cs-ignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([data-ag-borealis-motion="ultra"]):not([data-ag-borealis-motion="standard"]):not([data-ag-cs-motion="standard"]):not([data-ag-cs-motion="ultra"]){.ag-br-qs-scrim,#ag-br-qs-popover,#ag-br-qs-popover *{transition-duration:.001ms!important;animation-duration:.001ms!important;animation-iteration-count:1!important}}}';
const clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v)), isFn = (v) => typeof v === 'function', ok = (fn) => { try { return fn(); } catch { return null; } };
const ga = (n, k) => n?.getAttribute?.(k) ?? null, sa = (n, k, v) => ok(() => n?.setAttribute?.(k, String(v))), ra = (n, k) => ok(() => n?.removeAttribute?.(k));
const qs = (n, s) => ok(() => n?.querySelector?.(s)) || null, qsa = (n, s) => ok(() => n?.querySelectorAll?.(s)) || [];
const cl = (n, s) => ok(() => n?.closest?.(s)) || null, rm = (n) => ok(() => n?.remove?.()), app = (p, ...cs) => { for (const c of cs) if (c) p?.appendChild?.(c); return p; };
const sp = (n, k, v) => ok(() => (v == null ? n?.style?.removeProperty?.(k) : n?.style?.setProperty?.(k, v)));
let svgSeq = 0;
const mk = (doc, tag, cls, txt, attrs) => { const n = doc.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; if (attrs) for (const [k, v] of Object.entries(attrs)) { if (k === 'id') n.id = v; else if (k === 'type') n.type = v; else sa(n, k, v); } return n; };
const mkSvg = (doc, tag, attrs) => { const n = isFn(doc.createElementNS) ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag); if (attrs) for (const [k, v] of Object.entries(attrs)) sa(n, k, v); return n; };
const baseSvg = (doc, sz, vb, sw) => mkSvg(doc, 'svg', { width: sz, height: sz, viewBox: vb || '0 0 20 20', fill: 'none', stroke: 'currentColor', 'stroke-width': sw || 1.55, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
const de = (d) => d?.documentElement, txSet = (e, v) => { if (e) e.textContent = v; }, isDead = (e) => e?.isConnected === false;
const isZh = (doc) => String(ga(de(doc), 'data-ag-cs-lang') || de(doc)?.lang || '').toLowerCase().startsWith('zh') || /[\u4e00-\u9fff]/.test(String(qs(doc, '[data-testid="new-conversation-button"]')?.textContent || ''));
function createTileIcon(doc, key) {
const wrap = mk(doc, 'span', 'qs-ic', null, { 'aria-hidden': 'true' }), o = baseSvg(doc, 18), f = baseSvg(doc, 18), F = { fill: 'currentColor', stroke: 'none' }, B = { fill: '#000', stroke: 'none' };
sa(o, 'class', 'qs-il is-o'); sa(f, 'class', 'qs-il is-f');
const s = (t, a) => mkSvg(doc, t, a), p = (d, a) => s('path', { d, ...a }), r = (x, y, width, height, rx, a) => s('rect', { x, y, width, height, rx, ...a }), l = (x1, y1, x2, y2, a) => s('line', { x1, y1, x2, y2, ...a });
const maskDef = (pfx, ...kids) => { const id = `ag-br-qs-${pfx}-${++svgSeq}`; return [id, app(s('defs'), app(s('mask', { id }), r(0, 0, 20, 20, 0, { fill: '#fff', stroke: 'none' }), ...kids))]; };
if (key === 'themeDark') {
app(o, s('circle', { cx: 10, cy: 10, r: 3.3 }));
for (const c of [[10, 2.4, 10, 4.1], [10, 15.9, 10, 17.6], [2.4, 10, 4.1, 10], [15.9, 10, 17.6, 10], [4.65, 4.65, 5.85, 5.85], [14.15, 14.15, 15.35, 15.35], [15.35, 4.65, 14.15, 5.85], [5.85, 14.15, 4.65, 15.35]]) app(o, l(...c));
app(f, p('M15.85 12.25A6.1 6.1 0 0 1 7.75 4.15A6.55 6.55 0 1 0 15.85 12.25Z', F));
} else if (key === 'compact') {
for (const [y, wo, wf] of [[3.6, 13.8, 14.4], [8.45, 13.8, 14.4], [13.3, 10.2, 10.8]]) { app(o, r(3.1, y, wo, 3.1, 1.4)); app(f, r(2.8, y, wf, 3.1, 1.55, F)); }
} else if (key === 'silentPower') {
app(o, r(2.4, 5.3, 13.4, 9.4, 2.4), l(17.7, 8.35, 17.7, 11.65), p('M6.5 11.75C6.5 9.15 8.65 7.95 11.55 8.15C11.3 10.85 9.65 12.1 6.5 11.75Z', { 'stroke-width': 1.35 }));
const [id, df] = maskDef('e', p('M6.1 12.15C6.1 9.05 8.55 7.6 12 7.85C11.75 11.05 9.75 12.55 6.1 12.15Z', B), p('M5.4 12.6L8.7 9.9', { fill: 'none', stroke: '#000', 'stroke-width': 1.35 }));
app(f, df, r(2, 4.9, 14.2, 10.2, 2.8, { ...F, mask: `url(#${id})` }), r(16.9, 7.9, 1.75, 4.2, 0.85, F));
} else {
app(o, r(2.5, 3.6, 15, 10.6, 2.4), p('M4.8 9H7.2L8.7 6.5L10.7 11.7L12.2 9H15.2'), l(7.2, 16.6, 12.8, 16.6));
const [id, df] = maskDef('t', p('M4.8 9H7.2L8.7 6.4L10.7 11.8L12.2 9H15.2', { fill: 'none', stroke: '#000', 'stroke-width': 1.65 }));
app(f, df, r(2.1, 3.2, 15.8, 11.4, 2.8, { ...F, mask: `url(#${id})` }), l(7.1, 16.8, 12.9, 16.8, { 'stroke-width': 1.85 }));
}
return app(wrap, o, f);
}
const createAaSvg = (doc) => app(mkSvg(doc, 'svg', { width: 16, height: 12, viewBox: '0 0 20 14', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }), mkSvg(doc, 'path', { d: 'M2.3 11.5L5.9 2.5L9.5 11.5' }), mkSvg(doc, 'line', { x1: 3.55, y1: 8.65, x2: 8.25, y2: 8.65 }), mkSvg(doc, 'path', { d: 'M12.35 6.35C13 5.45 14.15 5.15 15.25 5.45C16.25 5.72 16.85 6.45 16.85 7.5V11.5' }), mkSvg(doc, 'path', { d: 'M16.85 8.45C15.9 7.95 14.15 7.95 13.05 8.48C12.05 8.95 11.85 10.2 12.55 10.98C13.25 11.75 15.2 11.72 16.85 10.35' }));
const createGearSvg = (doc) => ok(() => root.__agPrismBorealisKitEngine?.iconSettings?.(15)) || app(baseSvg(doc, 15, '0 0 24 24', 1.7), mkSvg(doc, 'circle', { cx: 12, cy: 12, r: 3.2 }), mkSvg(doc, 'circle', { cx: 12, cy: 12, r: 8.5, 'stroke-dasharray': '3.5 3.2' }));
function createAudioIcon(doc) {
const wrap = mk(doc, 'span', 'qs-ic', null, { 'aria-hidden': 'true' }), o = baseSvg(doc, 16, '0 0 20 20', 1.65), f = baseSvg(doc, 16, '0 0 20 20', 1.65);
sa(o, 'class', 'qs-il is-o'); sa(f, 'class', 'qs-il is-f');
const p = (d, a) => mkSvg(doc, 'path', { d, ...a }), l = (x1, y1, x2, y2) => mkSvg(doc, 'line', { x1, y1, x2, y2 });
app(o, p('M9.6 4.7L6.2 7.6H3.6a.9.9 0 0 0-.9.9v3a.9.9 0 0 0 .9.9h2.6l3.4 2.9a.7.7 0 0 0 1.15-.54V5.24a.7.7 0 0 0-1.15-.54Z'), l(13.2, 8, 17, 11.8), l(17, 8, 13.2, 11.8));
app(f, p('M9.6 4.7L6.2 7.6H3.6a.9.9 0 0 0-.9.9v3a.9.9 0 0 0 .9.9h2.6l3.4 2.9a.7.7 0 0 0 1.15-.54V5.24a.7.7 0 0 0-1.15-.54Z', { fill: 'currentColor', stroke: 'none' }), p('M13.2 7.5a3.7 3.7 0 0 1 0 5'), p('M15.4 5.4a6.6 6.6 0 0 1 0 9.2'));
return app(wrap, o, f);
}
const readSavedScale = () => { const n = Number(ok(() => root.localStorage?.getItem?.(SCALE_KEY))); return SCALES.includes(n) ? n : 100; };
const normMot = (v) => (v === 'off' || v === 'reduced' ? 'off' : v === 'subtle' ? 'subtle' : v === 'standard' ? 'standard' : v === 'ultra' || v === 'full' ? 'ultra' : '');
const remMot = (m) => { if (m === 'ultra' || m === 'standard' || m === 'subtle') { root.__agBrLastMotion = m; ok(() => root.localStorage?.setItem?.(MOTION_KEY, m)); } };
const recallMot = () => normMot(root.__agBrLastMotion) || normMot(ok(() => root.localStorage?.getItem?.(MOTION_KEY))) || 'ultra';
const emitMot = (m, prev) => isFn(root.dispatchEvent) && ok(() => { const E = root.CustomEvent || root.Event; if (isFn(E)) root.dispatchEvent(new E('ag-br:motion-change', { detail: { motionLevel: m, prevLevel: prev } })); });
function createQuickSettingsController(doc, opts) {
let dead = false, isOpen = false, drag = false, ptr = null, passClk = false, pol = opts?.getPolarity?.() || 'dark';
let scVal = readSavedScale(), telOvr = null, telUntil = 0, scrEl = null, scrT = 0, scrRaf = 0, motObs = null;
let stEl = null, popEl = null, ancEl = null, accAv = null, accImg = null, accCore = null, accName = null, accSub = null, accBd = null, slEl = null, slLvl = null, fullLbl = null, slLblT = null, palLbl = null, palName = null, audBtn = null;
const stopBtns = new Map(), tileRefs = new Map(), swRefs = new Map(), lsns = [], navT = new Set();
const curPreset = () => { const v = ga(de(doc), 'data-ag-borealis-preset'); return PRESET_SET.has(v) ? v : 'terracotta'; };
const isAudioOn = () => (isFn(root.__agBrAudio?.isEnabled) ? Boolean(ok(() => root.__agBrAudio.isEnabled())) : ga(de(doc), 'data-ag-br-audio') === 'on');
const playSfx = (kind) => ok(() => root.__agBrAudio?.play?.(kind));
const runReveal = (origin, fn) => { if (isFn(root.__agBrAnchorReveal)) ok(() => root.__agBrAnchorReveal(origin, fn)); else fn(); };
const persist = (entries) => (isFn(opts?.persistSettingBatch) ? opts.persistSettingBatch(entries) : (isFn(root.__agPrismSetting) ? !!ok(() => (root.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries })), 1)) : false));
const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); lsns.push([t, ev, fn, cap]); } };
const clrNav = () => { for (const id of navT) ok(() => root.clearTimeout?.(id)); navT.clear(); };
const clrScr = () => { if (scrT) { ok(() => root.clearTimeout?.(scrT)); scrT = 0; } if (scrRaf) { ok(() => root.cancelAnimationFrame?.(scrRaf)); scrRaf = 0; } };
const dropScrim = () => { clrScr(); if (scrEl) { rm(scrEl); scrEl = null; } };
const mountScrim = () => {
if (dead || !doc?.body) return;
clrScr();
if (!scrEl || isDead(scrEl)) {
scrEl = mk(doc, 'div', 'ag-br-qs-scrim', null, { [OWNED]: '1', 'data-testid': 'borealis-qs-scrim', 'data-open': 'false', 'aria-hidden': 'true' });
const onSc = (ev) => { ev.preventDefault?.(); ev.stopPropagation?.(); close(); };
scrEl.addEventListener?.('pointerdown', onSc); scrEl.addEventListener?.('click', onSc);
if (popEl && popEl.parentNode === doc.body) ok(() => doc.body.insertBefore(scrEl, popEl)); else app(doc.body, scrEl);
}
const h = de(doc), m = ga(h, 'data-ag-borealis-motion'), noAnim = m === 'off' || m === 'reduced' || ga(h, 'data-ag-cs-motion') === 'off' || !isFn(root.requestAnimationFrame);
if (noAnim) { sa(scrEl, 'data-open', 'true'); return; }
scrRaf = root.requestAnimationFrame(() => { scrRaf = 0; if (!dead && isOpen && scrEl && !isDead(scrEl)) sa(scrEl, 'data-open', 'true'); });
};
const unmountScrim = (imm) => {
if (!scrEl) return;
clrScr(); sa(scrEl, 'data-open', 'false');
const h = de(doc), m = ga(h, 'data-ag-borealis-motion'), noAnim = imm || !isFn(root.setTimeout) || m === 'off' || m === 'reduced' || ga(h, 'data-ag-cs-motion') === 'off';
if (noAnim) { dropScrim(); return; }
scrT = root.setTimeout(() => { scrT = 0; if (!isOpen) dropScrim(); }, 180);
ok(() => scrT?.unref?.());
};
const readProf = (zh) => {
const upA = mods.userProfile, pr = curPreset();
const row = PRESETS.find((x) => x[0] === pr);
const fbSub = row ? `Borealis · ${zh ? row[1] : row[2]}` : 'Borealis';
if (isFn(upA?.getProfile)) {
const up = upA.getProfile(doc) || {};
const stH = !!ok(() => { const s = upA.getCachedStore?.(doc)?.getState?.(); return s?.settings?.hideNameAndEmail || s?.preferences?.hideNameAndEmail; });
if (up.privacyHidden || stH) return { name: zh ? '已隐藏账户' : 'Hidden account', sub: zh ? '已开启隐私隐藏' : 'Name & email hidden', avatarUrl: '', initial: 'U', bg: '', hidden: true };
const real = !!(up.name || up.email);
return { name: up.name || (up.email ? up.email.split('@')[0] : 'Antigravity'), sub: up.email || fbSub, avatarUrl: up.effectiveAvatarUrl || up.avatarUrl || '', initial: up.initial1 || up.initials || 'A', bg: real ? (up.tone || '') : '', hidden: false };
}
const m = ok(() => String(qs(doc, '[data-testid="home-greeting"]:not(.ag-prism-hero-h1)')?.textContent || '').trim().match(/[，,]\s*([^\s？?!！。]{1,32})[？?!！。]?$/));
const name = m?.[1] || '';
return { name: name || 'Antigravity', sub: fbSub, avatarUrl: '', initial: (name || 'A').slice(0, 1).toUpperCase(), bg: '', hidden: false };
};
const applyScale = (sc) => { const h = de(doc); if (!h) return; sp(h, '--v4-reading-scale', String(sc / 100)); sa(h, SCALE_ATTR, sc); };
const setReadingScale = (nx) => { scVal = SCALES.includes(Number(nx)) ? Number(nx) : 100; applyScale(scVal); ok(() => root.localStorage?.setItem?.(SCALE_KEY, String(scVal))); renderState(); };
const readMot = () => {
const h = de(doc);
if (ga(h, 'data-ag-cs-perf-mode') === 'performance') return 'off';
return normMot(ga(h, 'data-ag-borealis-motion')) || normMot(ga(h, 'data-ag-cs-motion')) || 'ultra';
};
const readFlags = () => {
const h = de(doc);
let telemetry = telOvr !== null ? telOvr : true;
if (telOvr !== null && Date.now() < telUntil) telemetry = telOvr;
else if (qs(doc, '#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-ag-pulse-bar="true"]')) telemetry = true;
else if ('__agPrismTelemetry' in root) telemetry = !!root.__agPrismTelemetry;
const motionLevel = readMot();
return { themeDark: pol === 'dark', compact: ga(h, 'data-ag-cs-sidebar-compact') === 'on', silentPower: motionLevel === 'off', motionLevel, telemetry, audioEnabled: isAudioOn() };
};
const ensureStyle = () => {
if (dead || !doc) return;
if (!stEl || isDead(stEl)) {
stEl = doc.getElementById?.(STYLE_ID) || mk(doc, 'style', '', null, { id: STYLE_ID, [OWNED]: '1' });
txSet(stEl, QS_CSS);
if (isDead(stEl)) app(doc.head || de(doc), stEl);
}
};
const applySlider = (ratio, idx) => {
if (!slEl) return;
const c = clamp(0, ratio, 1), val = SCALES[clamp(0, idx, 3)];
sp(slEl, '--qs-ratio', c.toFixed(4));
sa(slEl, 'data-at-max', c >= 0.96 ? 'true' : 'false'); sa(slEl, 'aria-valuenow', val); sa(slEl, 'aria-valuetext', `${val}%`);
if (slLvl) slLvl.textContent = `${val}%`;
for (const s of SCALES) sa(stopBtns.get(s), 'aria-current', s === val ? 'true' : 'false');
};
const ratioFromX = (x) => { const r = slEl?.getBoundingClientRect?.(); return !r || r.width <= 36 ? 1 / 3 : clamp(0, (x - r.left - 34) / (r.width - 36), 1); };
const findAccNav = () => {
const direct = qs(doc, ACCOUNT_NAV_SEL); if (direct) return direct;
const scope = qs(doc, '[data-testid="settings-sidebar"],[data-ag-cs-settings-nav="1"],div[role="dialog"]'); if (!scope) return null;
for (const el of qsa(scope, 'button,[role="tab"],a')) if (ACCOUNT_LABEL_RE.test(`${ga(el, 'data-testid') || ''} ${ga(el, 'aria-label') || ''} ${String(el.textContent || '').trim()}`)) return el;
return null;
};
const openNative = (tBtn, tab) => {
const btn = tBtn || ancEl || qs(doc, TRIGGER_SEL);
close(true); clrNav();
if (!qs(doc, SETTINGS_DLG_SEL) && isFn(btn?.click)) { passClk = true; try { btn.click(); } finally { passClk = false; } }
if (tab !== 'Account') return;
const pick = () => { if (dead) return true; const nav = findAccNav(); if (!isFn(nav?.click)) return false; ok(() => nav.click()); clrNav(); return true; };
if (pick() || !isFn(root.setTimeout)) return;
for (const ms of [30, 90, 180, 320, 500]) { const id = root.setTimeout(() => { navT.delete(id); pick(); }, ms); navT.add(id); }
};
const onTile = (key, btn, ev) => {
if (key === 'themeDark') {
const np = pol === 'dark' ? 'light' : 'dark';
const r = btn?.getBoundingClientRect?.(), cx = r ? Math.round(r.left + r.width / 2) : undefined, cy = r ? Math.round(r.top + r.height / 2) : undefined;
playSfx(np === 'dark' ? 'toggle_on' : 'toggle_off');
runReveal(ev || btn, () => {
pol = np; sa(de(doc), 'data-ag-borealis-polarity', np);
if (isFn(root.__agPrismToggleTheme)) ok(() => root.__agPrismToggleTheme(np, cx, cy));
else if (isFn(opts?.toggleTheme)) opts.toggleTheme(np, cx, cy);
persist({ themeOverride: np });
renderState();
});
return;
}
const nx = !readFlags()[key], h = de(doc);
if (key === 'compact') { sa(h, 'data-ag-cs-sidebar-compact', nx ? 'on' : 'off'); persist({ sidebarCompact: nx }); }
else if (key === 'silentPower') {
const prev = readMot(), target = nx ? 'off' : recallMot();
if (nx) remMot(prev); else remMot(target);
sa(h, 'data-ag-borealis-motion', target); sa(h, 'data-ag-cs-motion', target);
persist({ motionLevel: target }); emitMot(target, prev);
}
else if (key === 'telemetry') { telOvr = nx; telUntil = Date.now() + 1800; persist({ telemetryModule: nx ? 'auto' : 'off' }); }
playSfx(nx ? 'toggle_on' : 'toggle_off');
renderState();
};
const p = (s) => 'ag-br-qs-' + s, b = (s) => 'borealis-qs-' + s;
const ensureDom = () => {
if (dead || !doc?.body) return;
ensureStyle(); if (popEl && !isDead(popEl)) return;
const zh = isZh(doc), tx = (a, c) => (zh ? a : c), hid = { 'aria-hidden': 'true' };
const el = (t, c, x, a) => mk(doc, t, c, x, a), on = (n, e, f) => n.addEventListener(e, f);
const chev = (sz, sw) => app(el('span', 'qs-ch', null, hid), app(baseSvg(doc, sz, '0 0 24 24', sw), mkSvg(doc, 'path', { d: 'M9 6l6 6-6 6' })));
popEl = el('section', p('popover'), null, { id: POPOVER_ID, [OWNED]: '1', 'data-testid': 'borealis-quick-settings', role: 'dialog', 'data-open': 'false', 'aria-hidden': 'true' });
const top = el('div', p('sheet-top'), null, { role: 'button', tabindex: '0', 'data-testid': b('account-card') });
accAv = el('span', 'qs-av', null, hid);
accImg = el('img', 'qs-av-img', null, { alt: '', referrerpolicy: 'no-referrer' });
accImg.addEventListener?.('error', () => ra(accAv, 'data-has-img'));
accCore = el('span', 'qs-avc', 'A');
app(accAv, accImg, accCore);
accName = el('span', 'qs-an', 'Antigravity'); accSub = el('span', 'qs-as', '');
accBd = el('span', '', '');
app(top, accAv, app(el('span', 'qs-ai'), accName, accSub), app(el('span', 'qs-bd'), accBd, chev(11, 2)));
on(top, 'click', () => openNative(ancEl, 'Account'));
on(top, 'keydown', (ev) => { if (ev.target === top && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault?.(); openNative(ancEl, 'Account'); } });
const mid = el('div', p('sheet-mid')), scLbl = tx('阅读缩放', 'Reading scale');
slLblT = el('span', '', scLbl); slLvl = el('span', 'qs-lv', `${scVal}%`);
const sLbl = app(el('span', 'qs-sl'), slLblT, el('span', 'qs-sp', '·', hid), slLvl), stops = el('div', 'qs-sts');
stopBtns.clear();
SCALES.forEach((sc, idx) => {
if (idx > 0) app(stops, el('span', 'qs-sep', '/', hid));
const sb = el('button', p('stop'), `${sc}%`, { type: 'button', 'data-scale': sc, 'aria-label': `${scLbl} ${sc}%` });
on(sb, 'click', () => { playSfx('tap'); setReadingScale(sc); }); stopBtns.set(sc, sb); app(stops, sb);
});
slEl = el('div', p('slider'), null, { role: 'slider', tabindex: '0', 'aria-valuemin': '90', 'aria-valuemax': '120', 'data-dragging': 'false' });
app(slEl, app(el('div', 'qs-fl'), app(el('span', 'qs-aa', null, hid), createAaSvg(doc))), el('div', 'qs-th', null, hid), el('div', 'qs-rs', null, hid), el('span', 'qs-dt', null, hid));
const track = (ev) => { const r = ratioFromX(ev.clientX); applySlider(r, clamp(0, Math.round(r * 3), 3)); };
on(slEl, 'pointerdown', (ev) => { if (ev.button !== 0 && ev.pointerType === 'mouse') return; ev.preventDefault?.(); slEl.focus?.(); drag = true; ptr = ev.pointerId ?? 1; sa(slEl, 'data-dragging', 'true'); ok(() => slEl.setPointerCapture?.(ptr)); track(ev); });
on(slEl, 'pointermove', (ev) => { if (drag && (ptr === null || ev.pointerId === undefined || ptr === ev.pointerId)) track(ev); });
const endD = (ev) => { if (!drag || (ptr !== null && ev.pointerId !== undefined && ptr !== ev.pointerId)) return; drag = false; ok(() => slEl.hasPointerCapture?.(ptr) && slEl.releasePointerCapture?.(ptr)); ptr = null; sa(slEl, 'data-dragging', 'false'); setReadingScale(SCALES[clamp(0, Math.round(ratioFromX(ev.clientX) * 3), 3)]); };
on(slEl, 'pointerup', endD); on(slEl, 'pointercancel', endD);
on(slEl, 'keydown', (ev) => { const cur = Math.max(0, SCALES.indexOf(scVal)), nxt = ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? clamp(0, cur - 1, 3) : ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? clamp(0, cur + 1, 3) : ev.key === 'Home' ? 0 : ev.key === 'End' ? 3 : null; if (nxt !== null) { ev.preventDefault?.(); setReadingScale(SCALES[nxt]); } });
const palRow = el('div', p('palette-row'));
palLbl = el('span', 'qs-sl', ''); palName = el('span', p('palette-name'), '');
const palSws = el('div', p('swatches'), null, { role: 'radiogroup', 'aria-label': tx('画室色调', 'Studio') });
swRefs.clear();
for (const [pid, zn, en] of PRESETS) {
const lb = tx(zn, en);
const sb = el('button', p('swatch'), null, { type: 'button', 'data-preset': pid, 'data-active': '0', 'aria-pressed': 'false', 'aria-label': lb, title: lb });
on(sb, 'click', (ev) => {
playSfx('tap');
runReveal(ev || sb, () => {
if (isFn(root.__agPrismBorealis?.setHomePreset)) root.__agPrismBorealis.setHomePreset(pid, { syncPolarity: false });
else { sa(de(doc), 'data-ag-borealis-preset', pid); persist({ borealisHomePreset: pid }); }
renderState();
});
});
swRefs.set(pid, [sb, zn, en]); app(palSws, sb);
}
app(palRow, app(el('div', p('palette-hd')), palLbl, palName), palSws);
const grid = el('div', 'qs-gr'); tileRefs.clear();
for (const pair of [['themeDark', 'compact'], ['silentPower', 'telemetry']]) {
const rowEl = el('div', 'qs-rw');
for (const key of pair) {
const tb = el('button', p('tile'), null, { type: 'button', 'data-qs-key': key, 'aria-pressed': 'false', 'data-flex': 'equal' });
const tEl = el('span', 'qs-tt', ''), sEl = el('span', 'qs-su', '');
app(tb, createTileIcon(doc, key), app(el('span', 'qs-tx'), tEl, sEl));
on(tb, 'click', (ev) => onTile(key, tb, ev)); tileRefs.set(key, { btn: tb, tEl, sEl }); app(rowEl, tb);
}
app(grid, rowEl);
}
app(mid, app(el('div', 'qs-sb'), app(el('div', 'qs-sh'), sLbl, stops), slEl), palRow, grid);
const fullBtn = el('button', 'qs-fu', null, { type: 'button', 'data-testid': 'borealis-open-full-settings' });
fullLbl = el('span', '', '');
const kbd = el('kbd', 'qs-kb', /mac/i.test(String(root.navigator?.platform || '')) ? '⌘,' : 'Ctrl+,');
app(fullBtn, app(el('span', 'qs-flx'), createGearSvg(doc), fullLbl), app(el('span', 'qs-frx'), kbd, chev(13, 1.8)));
on(fullBtn, 'click', () => openNative(ancEl, null));
audBtn = el('button', p('audio-btn'), null, { type: 'button', 'data-testid': b('audio-toggle'), 'aria-pressed': 'false', 'data-active': '0' });
app(audBtn, createAudioIcon(doc));
on(audBtn, 'click', () => {
const nx = !isAudioOn();
if (isFn(root.__agBrAudio?.setEnabled)) ok(() => root.__agBrAudio.setEnabled(nx));
else sa(de(doc), 'data-ag-br-audio', nx ? 'on' : 'off');
if (nx) playSfx('tap');
renderState();
});
app(popEl, top, mid, app(el('div', p('sheet-bot')), fullBtn, audBtn));
app(doc.body, popEl);
};
const renderState = () => {
if (!popEl || dead) return;
const zh = isZh(doc), tx = (a, c) => (zh ? a : c), prof = readProf(zh);
if (accCore) { txSet(accCore, prof.initial); sp(accCore, '--qs-av-bg', prof.bg || null); sp(accCore, '--qs-av-fg', prof.bg ? '#ffffff' : null); }
if (accAv && accImg) {
sa(accAv, 'data-priv', prof.hidden ? '1' : '0');
if (prof.avatarUrl) { if (ga(accImg, 'src') !== prof.avatarUrl) sa(accImg, 'src', prof.avatarUrl); sa(accAv, 'data-has-img', '1'); }
else { ra(accAv, 'data-has-img'); ra(accImg, 'src'); }
}
txSet(accName, prof.name); txSet(accSub, prof.sub); txSet(accBd, tx('账户', 'Account'));
txSet(slLblT, tx('阅读缩放', 'Reading scale')); txSet(fullLbl, tx('打开完整设置…', 'All settings...'));
sa(popEl, 'aria-label', tx('快捷设置', 'Quick settings')); sa(slEl, 'aria-label', tx('阅读缩放', 'Reading scale'));
sa(popEl, 'data-open', isOpen ? 'true' : 'false'); sa(popEl, 'aria-hidden', isOpen ? 'false' : 'true');
if (!drag) { const i = Math.max(0, SCALES.indexOf(scVal)); applySlider(i / 3, i); }
const flags = readFlags(), pr = curPreset();
txSet(palLbl, tx('画室色调', 'Studio'));
const prRec = PRESETS.find((x) => x[0] === pr);
txSet(palName, prRec ? tx(prRec[1], prRec[2]) : pr);
for (const [pid, [sb, zn, en]] of swRefs) {
const act = pid === pr, lb = tx(zn, en);
sa(sb, 'data-active', act ? '1' : '0'); sa(sb, 'aria-pressed', act ? 'true' : 'false'); sa(sb, 'aria-label', lb); sa(sb, 'title', lb);
}
if (audBtn) {
const aOn = !!flags.audioEnabled, aTip = aOn ? tx('陶瓷轻音：开（点击静音）', 'Ceramic sound: On (click to mute)') : tx('陶瓷轻音：关（点击开启）', 'Ceramic sound: Off (click to enable)');
sa(audBtn, 'aria-pressed', aOn ? 'true' : 'false'); sa(audBtn, 'data-active', aOn ? '1' : '0'); sa(audBtn, 'title', aTip); sa(audBtn, 'aria-label', aTip);
}
const mLbl = zh ? ({ ultra: '全开', standard: '标准', subtle: '精简' }[flags.motionLevel] || '全开') : ({ ultra: 'Full', standard: 'Std', subtle: 'Subtle' }[flags.motionLevel] || 'Full');
const dict = zh ? { themeDark: ['外观极性', '暗色模式', '亮色模式'], compact: ['紧凑排布', '紧凑', '舒展'], silentPower: ['静默省电', '已开启', mLbl], telemetry: ['遥测水位', '显示', '隐藏'] } : { themeDark: ['Appearance', 'Dark', 'Light'], compact: ['Density', 'Compact', 'Roomy'], silentPower: ['Silent power', 'On', mLbl], telemetry: ['Telemetry', 'Shown', 'Hidden'] };
for (const [k, ref] of tileRefs) { const on = !!flags[k]; sa(ref.btn, 'aria-pressed', on ? 'true' : 'false'); txSet(ref.tEl, dict[k][0]); txSet(ref.sEl, on ? dict[k][1] : dict[k][2]); }
for (const [lk, rk] of [['themeDark', 'compact'], ['silentPower', 'telemetry']]) {
const lOn = !!flags[lk], rOn = !!flags[rk], lR = tileRefs.get(lk), rR = tileRefs.get(rk);
if (!lR || !rR) continue;
sa(lR.btn, 'data-flex', lOn === rOn ? 'equal' : (lOn ? 'wide' : 'narrow'));
sa(rR.btn, 'data-flex', lOn === rOn ? 'equal' : (rOn ? 'wide' : 'narrow'));
}
};
const reposition = () => {
if (!popEl || dead) return;
const vw = root.innerWidth || 1280, vh = root.innerHeight || 800, pw = Math.min(296, Math.max(200, vw - 20)), ph = Math.min(popEl.offsetHeight || 296, Math.max(140, vh - 20));
const anc = ancEl && !isDead(ancEl) ? ancEl : qs(doc, TRIGGER_SEL), r = anc?.getBoundingClientRect?.();
const vis = !!(r && r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh);
const left = clamp(10, vis ? Math.max(10, r.left) : 14, Math.max(10, vw - pw - 10));
let bot = vis ? Math.max(10, vh - r.top + 10) : Math.min(54, Math.max(10, vh - ph - 10));
if (vis && vh - bot - ph < 10) bot = Math.max(10, vh - ph - 10);
popEl.style.left = `${Math.round(left)}px`; popEl.style.bottom = `${Math.round(bot)}px`;
};
const syncTrig = () => { const b = ancEl && !isDead(ancEl) ? ancEl : qs(doc, TRIGGER_SEL); if (b) { if (isOpen) sa(b, SETTINGS_OPEN, '1'); else ra(b, SETTINGS_OPEN); } };
const open = (tr) => { if (!dead) { if (tr) ancEl = tr; ensureDom(); isOpen = true; mountScrim(); renderState(); reposition(); syncTrig(); } };
const close = (imm) => { if (!isOpen && !popEl && !scrEl) return; isOpen = false; drag = false; ptr = null; if (popEl) { sa(popEl, 'data-open', 'false'); sa(popEl, 'aria-hidden', 'true'); } unmountScrim(Boolean(imm)); syncTrig(); };
const toggle = (tr) => { if (isOpen) close(); else open(tr); };
const setupListeners = () => {
if (lsns.length || !doc?.addEventListener) return;
addL(doc, 'click', (ev) => { if (dead || passClk) return; const btn = cl(ev.target, TRIGGER_SEL); if (!btn || ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey) return; ev.preventDefault?.(); ev.stopPropagation?.(); ev.stopImmediatePropagation?.(); toggle(btn); }, true);
addL(doc, 'pointerdown', (ev) => { if (isOpen && popEl && !popEl.contains?.(ev.target) && !cl(ev.target, TRIGGER_SEL)) close(); }, true);
addL(doc, 'keydown', (ev) => { if (!isOpen || ev.key !== 'Escape') return; ev.preventDefault?.(); ev.stopPropagation?.(); const ret = ancEl; close(); ok(() => ret?.focus?.()); }, true);
for (const ev of ['resize', 'ag-borealis-sidebar-toggle']) addL(root, ev, () => { if (isOpen) reposition(); }, false);
addL(root, 'ag-br:audio-change', () => { if (popEl) renderState(); }, false);
addL(root, 'ag-br:motion-change', (ev) => { const m = normMot(ev?.detail?.motionLevel) || readMot(); if (m !== 'off') remMot(m); if (popEl) renderState(); }, false);
if (!motObs && de(doc) && isFn(root.MutationObserver)) {
motObs = new root.MutationObserver(() => { const m = readMot(); if (m !== 'off') remMot(m); if (popEl) renderState(); });
ok(() => motObs.observe(de(doc), { attributes: true, attributeFilter: ['data-ag-borealis-motion', 'data-ag-cs-motion', 'data-ag-cs-perf-mode'] }));
}
const initM = readMot(); if (initM !== 'off') remMot(initM);
};
const sync = (np) => {
if (dead) return;
pol = np === 'light' ? 'light' : (np === 'dark' ? 'dark' : (opts?.getPolarity?.() || pol));
applyScale(scVal); setupListeners(); ensureStyle();
if (popEl) { renderState(); if (isOpen) reposition(); }
};
const destroy = () => {
if (dead) return;
dead = true; close(true); dropScrim(); clrNav();
for (const [t, ev, fn, cap] of lsns) ok(() => t.removeEventListener?.(ev, fn, cap));
lsns.length = 0; if (motObs) { ok(() => motObs.disconnect?.()); motObs = null; } rm(popEl); rm(stEl);
popEl = stEl = ancEl = accAv = accImg = accCore = accName = accSub = accBd = slEl = slLvl = fullLbl = slLblT = palLbl = palName = audBtn = null;
stopBtns.clear(); tileRefs.clear(); swRefs.clear();
sp(de(doc), '--v4-reading-scale', null); ra(de(doc), SCALE_ATTR);
};
applyScale(scVal); setupListeners(); ensureStyle();
return { sync, toggle, open, close, reposition, setReadingScale, destroy, getDebugState: () => ({ open: isOpen, scrimMounted: Boolean(scrEl && !isDead(scrEl)), polarity: pol, preset: curPreset(), readingScale: scVal, ...readFlags() }) };
}
mods.createQuickSettingsController = createQuickSettingsController;
})(typeof window !== 'undefined' ? window : globalThis);
