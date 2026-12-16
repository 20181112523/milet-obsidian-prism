(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned';
  const STYLE_ID = 'ag-br-qs-css', POPOVER_ID = 'ag-br-qs-popover';
  const SETTINGS_OPEN = 'data-ag-br-settings-open', SCALE_ATTR = 'data-ag-borealis-reading-scale';
  const SCALE_KEY = 'borealis:v4:reading-scale', LAST_LIGHT_KEY = 'ag_br_last_light_preset_v1';
  const TRIGGER_SEL = '[data-testid="settings-button"],[data-testid="open-settings-button"]';
  const SETTINGS_DLG_SEL = '[data-ag-cs-settings-dlg="1"],div[role="dialog"][aria-label*="Settings" i],div[role="dialog"][aria-label*="设置"]';
  const FIBER_ANCHOR_SEL = '[data-testid="conversation-view"],[data-testid="agent-input-box"],[data-testid="conversation-list-sidebar"],[data-testid="new-conversation-button"],[data-testid="home-greeting"],[data-testid="settings-button"]';
  const ACCOUNT_NAV_SEL = '[data-testid="settings-nav-item-Account"],[data-testid="settings-nav-item-account"],[data-testid*="settings-nav"][data-testid*="account" i]';
  const ACCOUNT_LABEL_RE = /\baccount\b|账户|帳戶|账号|帳號|アカウント|계정|cuenta|compte|konto|hesap|tài khoản|conta/i;
  const HIDE_PRIVACY_RE = /hide\s+name\s+and\s+email|隐藏姓名|隱藏姓名|隐藏名称|隱藏名稱/i;
  const AVATAR_COLORS = ['#4285F4', '#0F9D58', '#DB4437', '#F4B400', '#AB47BC', '#00ACC1'];
  const SCALES = [90, 100, 110, 120], LIGHT_PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint']);

  const QS_CSS = `html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_){
#ag-br-qs-popover.ag-br-qs-popover{
--q0:#1e1e22;--qs-on:#f2f3f5;--qs-oi:#18191c;--q3:rgba(24,25,28,0.68);--q4:#27282e;--q5:#31333b;--q6:#f2f3f5;--q7:#a0a3ac;--q8:rgba(242,243,245,0.42);
--sp:var(--sb-spring,cubic-bezier(0.34,1.3,0.64,1));--ez:cubic-bezier(0.31,0.94,0.34,1);--tc:background 180ms ease,color 180ms ease;
position:fixed!important;left:10px;bottom:54px;width:min(296px,calc(100vw - 20px))!important;max-height:min(calc(100vh - 70px),520px)!important;z-index:95!important;
display:flex!important;flex-direction:column!important;gap:3px!important;background:transparent!important;border:0!important;outline:0!important;border-radius:0!important;box-shadow:none!important;
visibility:hidden;pointer-events:none;font-family:var(--ag-borealis-sans)!important;transition:visibility 0ms linear 140ms;box-sizing:border-box;
*{box-sizing:border-box}
&[data-open="true"]{visibility:visible;pointer-events:auto;transition:visibility 0ms linear 0ms}
:is(.ag-br-qs-sheet-top,.ag-br-qs-sheet-mid,.ag-br-qs-sheet-bot){background:var(--q0)!important;border:0!important;outline:0!important;box-shadow:var(--ag-borealis-shadow-e2)!important;transform-origin:14% 100%;opacity:0;transition:opacity 110ms var(--ez),transform 120ms var(--ez),background 150ms var(--ez)}
.ag-br-qs-sheet-top{width:100%;border-radius:20px 20px 6px 6px!important;padding:11px 12px!important;display:flex;align-items:center;gap:10px;text-align:left;color:var(--q6)!important;flex:0 0 auto;transform:translate3d(0,10px,0) scale(0.95);&:hover{background:var(--q4)!important}&:active{transform:scale(0.985);transition-duration:75ms}}
.ag-br-qs-sheet-mid{border-radius:6px!important;padding:12px!important;display:flex;flex-direction:column;gap:11px;flex:0 1 auto;min-height:0;overflow-y:auto;transform:translate3d(0,11px,0) scale(0.95)}
.ag-br-qs-sheet-bot{border-radius:6px 6px 20px 20px!important;padding:4px!important;display:flex;align-items:stretch;flex:0 0 auto;transform:translate3d(0,12px,0) scale(0.95)}
&[data-open="true"] :is(.ag-br-qs-sheet-top,.ag-br-qs-sheet-mid,.ag-br-qs-sheet-bot){opacity:1;transform:translate3d(0,0,0) scale(1)}
&[data-open="true"] .ag-br-qs-sheet-top{transition:opacity 100ms var(--ez),transform 380ms var(--sp),background 150ms var(--ez)}
&[data-open="true"] .ag-br-qs-sheet-mid{transition:opacity 100ms var(--ez) 18ms,transform 380ms var(--sp) 28ms}
&[data-open="true"] .ag-br-qs-sheet-bot{transition:opacity 100ms var(--ez) 38ms,transform 380ms var(--sp) 56ms}
:is(.ag-br-qs-sheet-top,.ag-br-qs-stop,.ag-br-qs-tile,.qs-fu){appearance:none;cursor:pointer;font-family:inherit}
:is(.ag-br-qs-stop,.ag-br-qs-slider,.ag-br-qs-tile,.qs-fu,.qs-kb){border:0!important;outline:0!important;box-shadow:none!important}
:is(.ag-br-qs-sheet-top,.ag-br-qs-stop,.ag-br-qs-tile,.qs-fu):focus-visible{box-shadow:inset 0 0 0 1.5px var(--ag-borealis-accent)!important}
:is(.qs-av,.qs-avc,.qs-aa,.qs-ic,.qs-ch){display:inline-flex;align-items:center;justify-content:center}
:is(.qs-an,.qs-as,.qs-tt,.qs-su){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
:is(.qs-av,.qs-av-img,.qs-avc,.qs-bd,.ag-br-qs-slider,.qs-th,.qs-dt){border-radius:999px}
:is(.qs-av,.qs-bd,.qs-sts,.qs-aa,.qs-ic){flex:none}
.qs-av{position:relative;width:34px;height:34px;padding:2px;background:var(--q4);overflow:hidden}
.qs-av-img{width:100%;height:100%;object-fit:cover;display:none}
.qs-av[data-has-img="1"] .qs-av-img{display:block}
.qs-av[data-has-img="1"] .qs-avc{display:none}
.qs-avc{width:100%;height:100%;background:var(--qs-av-bg,var(--qs-on));color:var(--qs-av-fg,var(--qs-oi));font-size:11.5px;font-weight:640;letter-spacing:0.02em}
:is(.qs-ai,.qs-tx){flex:1;min-width:0;display:flex;flex-direction:column;gap:1.5px}
.qs-an{font-size:13px;font-weight:600;line-height:1.25;color:var(--q6)}
.qs-as{font-size:11px;line-height:1.25;color:var(--q7)}
.qs-bd{display:inline-flex;align-items:center;gap:3px;font-size:11px;font-weight:520;line-height:1;padding:4px 7px 4px 8px;background:var(--q4);color:var(--q7);white-space:nowrap}
:is(.qs-sb,.qs-gr){display:flex;flex-direction:column;gap:7px}
.qs-sh{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 1px;user-select:none}
.qs-sl{display:inline-flex;align-items:baseline;gap:4px;font-size:11.5px;line-height:1.2;color:var(--q7);white-space:nowrap}
.qs-sp{color:var(--q7);opacity:0.65}
.qs-lv{color:var(--q6);font-weight:580;font-variant-numeric:tabular-nums}
.qs-sts{display:inline-flex;align-items:center}
.ag-br-qs-stop{background:transparent!important;font-size:10.5px;line-height:1;padding:3px;border-radius:5px;color:var(--q7)!important;font-weight:480;font-variant-numeric:tabular-nums;transition:color 140ms var(--ez),background 140ms var(--ez);&:hover{color:var(--q6)!important;background:var(--q4)!important}&[aria-current="true"]{color:var(--q6)!important;font-weight:620}}
.qs-sep{font-size:9.5px;color:var(--q7);opacity:0.35;user-select:none;pointer-events:none}
.ag-br-qs-slider{--r:var(--qs-ratio,0.3333);position:relative;width:100%;height:28px;touch-action:none;user-select:none;cursor:pointer;background:transparent!important;&:focus-visible{box-shadow:0 0 0 2px var(--ag-borealis-accent)!important}&[data-dragging="true"] .qs-fl{transition:var(--tc)}&[data-dragging="true"] .qs-th{width:2.6px;height:32px;transition:width 110ms var(--ez),height 110ms var(--ez),background 180ms ease}&[data-dragging="true"] .qs-rs{transition:opacity 110ms var(--ez),background 180ms ease}&[data-at-max="true"] .qs-rs{opacity:0}&[data-at-max="true"] .qs-dt{opacity:0;transform:translate3d(0,-50%,0) scale(0.4)}}
:is(.qs-fl,.qs-th,.qs-rs,.qs-dt){position:absolute;top:50%;pointer-events:none}
.qs-fl{left:0;transform:translateY(-50%);height:22px;width:calc(28px + var(--r) * (100% - 36px));border-radius:999px 6px 6px 999px;background:var(--qs-on)!important;color:var(--qs-oi)!important;display:flex;align-items:center;overflow:hidden;transition:width 380ms var(--sp),var(--tc)}
.qs-aa{position:absolute;left:6px;top:50%;transform:translateY(-50%);width:16px;height:12px;color:var(--qs-oi)!important}
.qs-th{left:calc(34px + var(--r) * (100% - 36px));width:4px;height:28px;background:var(--qs-on)!important;transform:translate3d(-50%,-50%,0);transition:left 380ms var(--sp),width 280ms var(--sp),height 280ms var(--sp),background 180ms ease}
.qs-rs{right:0;transform:translateY(-50%);height:10px;width:max(0px,calc((1 - var(--r)) * (100% - 36px) - 4px));border-radius:4px 999px 999px 4px;background:var(--q4)!important;opacity:1;transition:width 380ms var(--sp),opacity 150ms var(--ez),background 180ms ease}
.qs-dt{right:4px;width:4px;height:4px;background:var(--q8)!important;opacity:1;transform:translate3d(0,-50%,0) scale(1);transition:opacity 180ms var(--ez),transform 260ms var(--sp)}
.qs-rw{display:flex;align-items:stretch;gap:7px}
.ag-br-qs-tile{position:relative;height:52px;min-width:0;padding:0 13px;display:flex;align-items:center;gap:9px;overflow:hidden;text-align:left;border-radius:14px!important;background:var(--q4)!important;color:var(--q6)!important;flex:1 1 0px;transition:flex 380ms var(--sp),border-radius 380ms var(--sp),transform 380ms var(--sp),var(--tc);&[data-flex="wide"]{flex:1.24 1 0px}&[data-flex="narrow"]{flex:0.88 1 0px}&[data-flex="equal"]{flex:1 1 0px}&[aria-pressed="false"]:hover{background:var(--q5)!important;color:var(--q6)!important}&[aria-pressed="true"]{border-radius:999px!important;background:var(--qs-on)!important;color:var(--qs-oi)!important;&:hover{opacity:0.94}}&:active{transform:scale(0.96);border-radius:18px!important;transition-duration:75ms}}
.qs-ic{position:relative;width:18px;height:18px;color:inherit}
.qs-il{position:absolute;inset:0;width:100%;height:100%;display:block;transition:opacity 180ms ease,transform 320ms var(--sp);&.is-o{opacity:1;transform:scale(1)}&.is-f{opacity:0;transform:scale(0.84)}}
.ag-br-qs-tile[aria-pressed="true"] .qs-il.is-o{opacity:0;transform:scale(0.84)}
.ag-br-qs-tile[aria-pressed="true"] .qs-il.is-f{opacity:1;transform:scale(1)}
.qs-tt{font-size:12px;line-height:1.25;font-weight:500;font-variation-settings:"wght" 500,"wdth" 100;color:var(--q6)!important;transition:font-variation-settings 320ms var(--sp)}
.ag-br-qs-tile[aria-pressed="true"] .qs-tt{font-weight:610;font-variation-settings:"wght" 610,"wdth" 102;color:var(--qs-oi)!important}
.qs-su{font-size:10.5px;line-height:1.2;color:var(--q7)!important;transition:color 180ms ease}
.ag-br-qs-tile[aria-pressed="true"] .qs-su{color:var(--q3)!important}
.qs-fu{width:100%;height:38px;padding:0 10px;border-radius:4px 4px 16px 16px!important;background:transparent!important;display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--q6)!important;font-size:12.5px;font-weight:500;transition:background 150ms var(--ez),transform 380ms var(--sp);&:hover{background:var(--q4)!important}&:active{transform:scale(0.985);transition-duration:75ms}}
.qs-flx{display:inline-flex;align-items:center;gap:8px;color:var(--q6)!important}
.qs-frx{display:inline-flex;align-items:center;gap:6px;color:var(--q7)!important}
.qs-kb{font-family:var(--ag-borealis-mono)!important;font-size:10.5px;line-height:1;height:auto!important;min-width:0!important;padding:3px 6px!important;border-radius:6px!important;background:var(--q4)!important;color:var(--q7)!important}
.qs-ch{color:var(--q7)!important}
}
&:is([data-ag-borealis-polarity="light"],[data-ag-cs-theme="light"],.theme-light) #ag-br-qs-popover.ag-br-qs-popover{--q0:#fff;--qs-on:#18191c;--qs-oi:#fff;--q3:rgba(255,255,255,0.76);--q4:#f1f2f5;--q5:#e7e9ef;--q6:#18191c;--q7:#5a5e69;--q8:rgba(24,25,28,0.34)}
&:is([data-ag-cs-win-blur="1"],[data-ag-borealis-motion="off"]) :is(#ag-br-qs-popover,#ag-br-qs-popover *){transition:none!important;animation:none!important}
}
@media (prefers-reduced-motion:reduce){html[data-ag-theme-id="borealis"] :is(#ag-br-qs-popover,#ag-br-qs-popover *){transition:none!important;animation:none!important}}`;

  const clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v));
  const ga = (n, k) => n?.getAttribute?.(k) ?? null;
  const sa = (n, k, v) => { try { n?.setAttribute?.(k, String(v)); } catch {} };
  const ra = (n, k) => { try { n?.removeAttribute?.(k); } catch {} };
  const qs = (n, s) => { try { return n?.querySelector?.(s) || null; } catch { return null; } };
  const qsa = (n, s) => { try { return n?.querySelectorAll?.(s) || []; } catch { return []; } };
  const cl = (n, s) => { try { return n?.closest?.(s) || null; } catch { return null; } };
  const rm = (n) => { try { n?.remove?.(); } catch {} };
  const app = (p, ...cs) => { for (const c of cs) if (c) p?.appendChild?.(c); return p; };

  let svgSeq = 0;
  const mk = (doc, tag, cls, txt, attrs) => {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    if (attrs) for (const [k, v] of Object.entries(attrs)) { if (k === 'id') n.id = v; else if (k === 'type') n.type = v; else sa(n, k, v); }
    return n;
  };
  const mkSvg = (doc, tag, attrs) => {
    const n = typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) sa(n, k, v);
    return n;
  };
  const baseSvg = (doc, sz, vb, sw) => mkSvg(doc, 'svg', { width: sz, height: sz, viewBox: vb || '0 0 20 20', fill: 'none', stroke: 'currentColor', 'stroke-width': sw || 1.55, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });

  const isZh = (doc) => {
    const l = String(ga(doc?.documentElement, 'data-ag-cs-lang') || doc?.documentElement?.lang || '').toLowerCase();
    return l.startsWith('zh') || /[\u4e00-\u9fff]/.test(String(qs(doc, '[data-testid="new-conversation-button"]')?.textContent || ''));
  };
  const safeAvatarUrl = (raw) => (/^(?:https?:\/\/|data:image\/)/i.test(String(raw || '').trim()) ? String(raw).trim() : '');
  const pickAvatarColor = (seed) => {
    let h = 0;
    for (let i = 0, s = String(seed || ''); i < s.length; i += 1) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
    return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
  };
  const pickInitials = (name, email) => {
    const raw = String(name || '').trim();
    if (raw) {
      if (/[\u4e00-\u9fff]/.test(raw)) return raw.slice(0, 1);
      const parts = raw.split(/\s+/).filter(Boolean);
      if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
      return raw.replace(/[^a-zA-Z0-9]/g, '').slice(0, 2).toUpperCase() || raw.slice(0, 1).toUpperCase();
    }
    const em = String(email || '').trim();
    return em ? em.slice(0, 1).toUpperCase() : 'AG';
  };
  const storeFromFiber = (f) => {
    const p = f?.memoizedProps;
    if (typeof p?.store?.getState === 'function') return p.store;
    if (typeof p?.value?.store?.getState === 'function') return p.value.store;
    for (let dep = f?.dependencies?.firstContext; dep; dep = dep.next) {
      const s = dep.memoizedValue?.store;
      if (typeof s?.getState === 'function') return s;
    }
    return null;
  };
  const fiberKey = (el) => {
    try { return Object.keys(el).find((s) => s.startsWith('__reactFiber$') || s.startsWith('__reactContainer$')) || ''; } catch { return ''; }
  };

  function createTileIcon(doc, key) {
    const wrap = mk(doc, 'span', 'qs-ic', null, { 'aria-hidden': 'true' });
    const o = baseSvg(doc, 18), f = baseSvg(doc, 18), F = { fill: 'currentColor', stroke: 'none' };
    sa(o, 'class', 'qs-il is-o'); sa(f, 'class', 'qs-il is-f');
    const s = (t, a) => mkSvg(doc, t, a);
    const p = (d, a) => s('path', { d, ...a });
    const r = (x, y, width, height, rx, a) => s('rect', { x, y, width, height, rx, ...a });
    const l = (x1, y1, x2, y2, a) => s('line', { x1, y1, x2, y2, ...a });
    const maskDef = (pfx, ...kids) => {
      const id = `ag-br-qs-${pfx}-${++svgSeq}`;
      return [id, app(s('defs'), app(s('mask', { id }), r(0, 0, 20, 20, 0, { fill: '#fff', stroke: 'none' }), ...kids))];
    };
    if (key === 'themeDark') {
      app(o, s('circle', { cx: 10, cy: 10, r: 3.3 }));
      for (const c of [[10, 2.4, 10, 4.1], [10, 15.9, 10, 17.6], [2.4, 10, 4.1, 10], [15.9, 10, 17.6, 10], [4.65, 4.65, 5.85, 5.85], [14.15, 14.15, 15.35, 15.35], [15.35, 4.65, 14.15, 5.85], [5.85, 14.15, 4.65, 15.35]]) app(o, l(...c));
      app(f, p('M15.85 12.25A6.1 6.1 0 0 1 7.75 4.15A6.55 6.55 0 1 0 15.85 12.25Z', F));
    } else if (key === 'compact') {
      for (const [y, wo, wf] of [[3.6, 13.8, 14.4], [8.45, 13.8, 14.4], [13.3, 10.2, 10.8]]) {
        app(o, r(3.1, y, wo, 3.1, 1.4));
        app(f, r(2.8, y, wf, 3.1, 1.55, F));
      }
    } else if (key === 'silentPower') {
      app(o, r(2.4, 5.3, 13.4, 9.4, 2.4), l(17.7, 8.35, 17.7, 11.65), p('M6.5 11.75C6.5 9.15 8.65 7.95 11.55 8.15C11.3 10.85 9.65 12.1 6.5 11.75Z', { 'stroke-width': 1.35 }));
      const [id, df] = maskDef('e', p('M6.1 12.15C6.1 9.05 8.55 7.6 12 7.85C11.75 11.05 9.75 12.55 6.1 12.15Z', { fill: '#000', stroke: 'none' }), p('M5.4 12.6L8.7 9.9', { fill: 'none', stroke: '#000', 'stroke-width': 1.35 }));
      app(f, df, r(2, 4.9, 14.2, 10.2, 2.8, { ...F, mask: `url(#${id})` }), r(16.9, 7.9, 1.75, 4.2, 0.85, F));
    } else {
      app(o, r(2.5, 3.6, 15, 10.6, 2.4), p('M4.8 9H7.2L8.7 6.5L10.7 11.7L12.2 9H15.2'), l(7.2, 16.6, 12.8, 16.6));
      const [id, df] = maskDef('t', p('M4.8 9H7.2L8.7 6.4L10.7 11.8L12.2 9H15.2', { fill: 'none', stroke: '#000', 'stroke-width': 1.65 }));
      app(f, df, r(2.1, 3.2, 15.8, 11.4, 2.8, { ...F, mask: `url(#${id})` }), l(7.1, 16.8, 12.9, 16.8, { 'stroke-width': 1.85 }));
    }
    return app(wrap, o, f);
  }

  const createAaSvg = (doc) => app(
    mkSvg(doc, 'svg', { width: 16, height: 12, viewBox: '0 0 20 14', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }),
    mkSvg(doc, 'path', { d: 'M2.3 11.5L5.9 2.5L9.5 11.5' }), mkSvg(doc, 'line', { x1: 3.55, y1: 8.65, x2: 8.25, y2: 8.65 }),
    mkSvg(doc, 'path', { d: 'M12.35 6.35C13 5.45 14.15 5.15 15.25 5.45C16.25 5.72 16.85 6.45 16.85 7.5V11.5' }),
    mkSvg(doc, 'path', { d: 'M16.85 8.45C15.9 7.95 14.15 7.95 13.05 8.48C12.05 8.95 11.85 10.2 12.55 10.98C13.25 11.75 15.2 11.72 16.85 10.35' })
  );

  const createGearSvg = (doc) => {
    const kit = root.__agPrismBorealisKitEngine;
    if (typeof kit?.iconSettings === 'function') { try { const s = kit.iconSettings(15); if (s) return s; } catch {} }
    return app(baseSvg(doc, 15, '0 0 24 24', 1.7), mkSvg(doc, 'circle', { cx: 12, cy: 12, r: 3.2 }), mkSvg(doc, 'circle', { cx: 12, cy: 12, r: 8.5, 'stroke-dasharray': '3.5 3.2' }));
  };

  const readSavedScale = () => { try { const n = Number(root.localStorage?.getItem?.(SCALE_KEY)); if (SCALES.includes(n)) return n; } catch {} return 100; };
  const readSavedLightPreset = () => { try { const v = root.localStorage?.getItem?.(LAST_LIGHT_KEY); if (LIGHT_PRESETS.has(v)) return v; } catch {} return 'terracotta'; };

  function createQuickSettingsController(doc, opts) {
    let destroyed = false, isOpen = false, dragging = false, activePtr = null;
    let passNativeClick = false, polarity = opts?.getPolarity?.() || 'dark';
    let readingScale = readSavedScale(), telOvr = null, telOvrUntil = 0;
    let cachedStore = null, cachedDomAvatar = '', cachedPrivacy = null;
    let styleEl = null, popEl = null, anchorEl = null;
    let accAv = null, accImg = null, accCore = null, accName = null, accSub = null, accBadgeTxt = null;
    let sliderEl = null, sliderLvl = null, fullLabel = null, sliderLabelText = null;
    const stopBtns = new Map(), tileRefs = new Map(), listeners = [], navTimers = new Set();

    const persist = (entries) => {
      if (typeof opts?.persistSettingBatch === 'function') return opts.persistSettingBatch(entries);
      if (typeof root.__agPrismSetting === 'function') { try { root.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries })); return true; } catch {} }
      return false;
    };
    const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); listeners.push([t, ev, fn, cap]); } };
    const clearNavTimers = () => { for (const id of navTimers) try { root.clearTimeout?.(id); } catch {} navTimers.clear(); };

    function probeReduxStore() {
      if (typeof cachedStore?.getState === 'function') return cachedStore;
      for (const el of qsa(doc, FIBER_ANCHOR_SEL)) {
        const k = el ? fiberKey(el) : '';
        for (let f = k ? el[k] : null, d = 0; f && d < 80; f = f.return, d += 1) {
          const st = storeFromFiber(f);
          if (st) return (cachedStore = st);
        }
      }
      const rootEl = doc?.getElementById?.('root') || doc?.body?.firstElementChild || null;
      const rk = rootEl ? fiberKey(rootEl) : '', start = rk ? rootEl[rk] : null;
      if (start && typeof start === 'object') {
        const q = [start];
        for (let i = 0; i < q.length && i < 2400; i += 1) {
          const cur = q[i];
          if (!cur || typeof cur !== 'object') continue;
          const st = storeFromFiber(cur);
          if (st) return (cachedStore = st);
          if (cur.child) q.push(cur.child);
          if (cur.sibling) q.push(cur.sibling);
        }
      }
      return null;
    }

    function probeLiveDomAccount() {
      for (const img of qsa(doc, '[data-testid="settings-sidebar"] img,[data-ag-cs-settings-nav="1"] img,[data-testid="settings-main-scroller"] img,[data-testid*="account"] img,[data-testid*="avatar"] img')) {
        const src = safeAvatarUrl(ga(img, 'src') || img?.src);
        if (src) { cachedDomAvatar = src; break; }
      }
      const dlg = qs(doc, `${SETTINGS_DLG_SEL},[data-testid="settings-main-scroller"]`);
      if (!dlg) return;
      for (const sw of qsa(dlg, '[role="switch"],input[type="checkbox"],[role="checkbox"]')) {
        const box = cl(sw, 'div,label,section,li') || sw.parentElement;
        if (HIDE_PRIVACY_RE.test(`${ga(sw, 'aria-label') || ''} ${String(box?.textContent || '').slice(0, 120)}`)) {
          cachedPrivacy = ga(sw, 'aria-checked') === 'true' || ga(sw, 'data-state') === 'checked' || Boolean(sw.checked);
          break;
        }
      }
    }

    function readProfileInfo(zh) {
      probeLiveDomAccount();
      let st = null;
      try { st = probeReduxStore()?.getState?.() || null; } catch {}
      const us = st?.userStatus || st?.account || st?.auth?.user || null;
      let name = String(us?.name || us?.displayName || us?.user?.name || '').trim();
      const email = String(us?.email || us?.userEmail || us?.user?.email || '').trim();
      const avatarUrl = safeAvatarUrl(us?.avatarUrl || us?.photoUrl || us?.picture || us?.profilePicture || us?.imageUrl || us?.user?.avatarUrl || us?.user?.photoUrl || cachedDomAvatar);
      const hidden = cachedPrivacy !== null ? cachedPrivacy : [st?.settings, st?.preferences, st?.userPreferences, st?.appSettings, st?.ui, us].some((o) => Boolean(o?.hideNameAndEmail));
      if (!name && !hidden) {
        try { const m = String(qs(doc, '[data-testid="home-greeting"]:not(.ag-prism-hero-h1)')?.textContent || '').trim().match(/[，,]\s*([^\s？?!！。]{1,32})[？?!！。]?$/); if (m?.[1]) name = m[1]; } catch {}
      }
      if (hidden) return { name: zh ? '已隐藏账户' : 'Hidden account', sub: zh ? '已开启隐私隐藏' : 'Name & email hidden', avatarUrl: '', initials: 'AG', bg: '' };
      const hasReal = Boolean(name || email), preset = ga(doc?.documentElement, 'data-ag-borealis-preset') || 'terracotta';
      const pm = zh ? { terracotta: '暖陶画室', porcelain: '薄荷画室', lilac_mint: '丁香画室', deep_night: '深海夜' } : { terracotta: 'Terracotta', porcelain: 'Mint Studio', lilac_mint: 'Lilac Studio', deep_night: 'Deep Night' };
      return { name: name || (email ? email.split('@')[0] : 'Antigravity'), sub: email || (pm[preset] ? `Borealis · ${pm[preset]}` : 'Borealis'), avatarUrl, initials: pickInitials(name, email), bg: hasReal ? pickAvatarColor(email || name) : '' };
    }

    const applyScaleToRoot = (sc) => {
      const html = doc?.documentElement;
      if (!html) return;
      try { html.style?.setProperty?.('--v4-reading-scale', String(sc / 100)); } catch {}
      sa(html, SCALE_ATTR, sc);
    };
    const setReadingScale = (next) => {
      readingScale = SCALES.includes(Number(next)) ? Number(next) : 100;
      applyScaleToRoot(readingScale);
      try { root.localStorage?.setItem?.(SCALE_KEY, String(readingScale)); } catch {}
      renderState();
    };
    const readLiveFlags = () => {
      const html = doc?.documentElement;
      let telemetry = telOvr !== null ? telOvr : true;
      if (telOvr !== null && Date.now() < telOvrUntil) telemetry = telOvr;
      else if (qs(doc, '#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-ag-pulse-bar="true"]')) telemetry = true;
      else if ('__agPrismTelemetry' in root) telemetry = Boolean(root.__agPrismTelemetry);
      return { themeDark: polarity === 'dark', compact: ga(html, 'data-ag-cs-sidebar-compact') === 'on', silentPower: ga(html, 'data-ag-borealis-motion') === 'off', telemetry };
    };
    const ensureStyle = () => {
      if (destroyed || !doc) return;
      if (!styleEl || styleEl.isConnected === false) {
        styleEl = doc.getElementById?.(STYLE_ID) || mk(doc, 'style', '', null, { id: STYLE_ID, [OWNED]: '1' });
        styleEl.textContent = QS_CSS;
        if (styleEl.isConnected === false) (doc.head || doc.documentElement)?.appendChild?.(styleEl);
      }
    };
    const applySliderVisual = (ratio, idx) => {
      if (!sliderEl) return;
      const c = clamp(0, ratio, 1), val = SCALES[clamp(0, idx, 3)];
      try { sliderEl.style?.setProperty?.('--qs-ratio', c.toFixed(4)); } catch {}
      sa(sliderEl, 'data-at-max', c >= 0.96 ? 'true' : 'false');
      sa(sliderEl, 'aria-valuenow', val); sa(sliderEl, 'aria-valuetext', `${val}%`);
      if (sliderLvl) sliderLvl.textContent = `${val}%`;
      for (const s of SCALES) sa(stopBtns.get(s), 'aria-current', s === val ? 'true' : 'false');
    };
    const ratioFromX = (x) => {
      const r = sliderEl?.getBoundingClientRect?.();
      return !r || r.width <= 36 ? 1 / 3 : clamp(0, (x - r.left - 34) / (r.width - 36), 1);
    };

    function findAccountNavItem() {
      const direct = qs(doc, ACCOUNT_NAV_SEL);
      if (direct) return direct;
      const scope = qs(doc, '[data-testid="settings-sidebar"],[data-ag-cs-settings-nav="1"],div[role="dialog"]');
      if (!scope) return null;
      for (const el of qsa(scope, 'button,[role="tab"],a')) {
        if (ACCOUNT_LABEL_RE.test(`${ga(el, 'data-testid') || ''} ${ga(el, 'aria-label') || ''} ${String(el.textContent || '').trim()}`)) return el;
      }
      return null;
    }

    function triggerNativeSettings(targetBtn, targetTab) {
      const btn = targetBtn || anchorEl || qs(doc, TRIGGER_SEL);
      close(); clearNavTimers();
      if (!qs(doc, SETTINGS_DLG_SEL) && typeof btn?.click === 'function') {
        passNativeClick = true;
        try { btn.click(); } finally { passNativeClick = false; }
      }
      if (targetTab !== 'Account') return;
      const trySelect = () => {
        if (destroyed) return true;
        const nav = findAccountNavItem();
        if (typeof nav?.click !== 'function') return false;
        try { nav.click(); } catch {}
        clearNavTimers();
        return true;
      };
      if (trySelect() || typeof root.setTimeout !== 'function') return;
      for (const ms of [30, 90, 180, 320, 500]) {
        const id = root.setTimeout(() => { navTimers.delete(id); trySelect(); }, ms);
        navTimers.add(id);
      }
    }

    function handleTileClick(key, tileBtn) {
      if (key === 'themeDark') {
        const nextPol = polarity === 'dark' ? 'light' : 'dark';
        const targetPreset = nextPol === 'dark' ? 'deep_night' : readSavedLightPreset();
        const r = tileBtn?.getBoundingClientRect?.();
        const cx = r ? Math.round(r.left + r.width / 2) : undefined, cy = r ? Math.round(r.top + r.height / 2) : undefined;
        polarity = nextPol; sa(doc?.documentElement, 'data-ag-borealis-polarity', nextPol);
        if (typeof root.__agPrismBorealis?.setHomePreset === 'function') root.__agPrismBorealis.setHomePreset(targetPreset, { originX: cx, originY: cy, syncPolarity: true });
        else { opts?.toggleTheme?.(nextPol, cx, cy); persist({ themeOverride: nextPol, borealisHomePreset: targetPreset }); }
        return renderState();
      }
      const next = !readLiveFlags()[key], html = doc?.documentElement;
      if (key === 'compact') { sa(html, 'data-ag-cs-sidebar-compact', next ? 'on' : 'off'); persist({ sidebarCompact: next }); }
      else if (key === 'silentPower') { sa(html, 'data-ag-borealis-motion', next ? 'off' : 'full'); persist({ motionLevel: next ? 'off' : 'standard' }); }
      else if (key === 'telemetry') { telOvr = next; telOvrUntil = Date.now() + 1800; persist({ telemetryModule: next ? 'auto' : 'off' }); }
      renderState();
    }

    function ensureDom() {
      if (destroyed || !doc?.body) return;
      ensureStyle();
      if (popEl && popEl.isConnected !== false) return;
      const zh = isZh(doc), hid = { 'aria-hidden': 'true' };
      const el = (t, c, x, a) => mk(doc, t, c, x, a);
      const on = (n, e, f) => n.addEventListener(e, f);
      const chev = (sz, sw) => app(el('span', 'qs-ch', null, hid), app(baseSvg(doc, sz, '0 0 24 24', sw), mkSvg(doc, 'path', { d: 'M9 6l6 6-6 6' })));

      popEl = el('section', 'ag-br-qs-popover', null, { id: POPOVER_ID, [OWNED]: '1', 'data-testid': 'borealis-quick-settings', role: 'dialog', 'data-open': 'false', 'aria-hidden': 'true' });

      const top = el('button', 'ag-br-qs-sheet-top', null, { type: 'button', 'data-testid': 'borealis-qs-account-card' });
      accAv = el('span', 'qs-av', null, hid);
      accImg = el('img', 'qs-av-img', null, { alt: '', referrerpolicy: 'no-referrer' });
      accImg.addEventListener?.('error', () => ra(accAv, 'data-has-img'));
      accCore = el('span', 'qs-avc', 'AG');
      accName = el('span', 'qs-an', 'Antigravity'); accSub = el('span', 'qs-as', '');
      accBadgeTxt = el('span', '', zh ? '账户' : 'Account');
      app(top, app(accAv, accImg, accCore), app(el('span', 'qs-ai'), accName, accSub), app(el('span', 'qs-bd'), accBadgeTxt, chev(11, 2)));
      on(top, 'click', () => triggerNativeSettings(anchorEl, 'Account'));

      const mid = el('div', 'ag-br-qs-sheet-mid');
      sliderLabelText = el('span', '', zh ? '阅读缩放' : 'Reading scale');
      sliderLvl = el('span', 'qs-lv', `${readingScale}%`);
      const sLbl = app(el('span', 'qs-sl'), sliderLabelText, el('span', 'qs-sp', '·', hid), sliderLvl);
      const stops = el('div', 'qs-sts'); stopBtns.clear();
      SCALES.forEach((sc, idx) => {
        if (idx > 0) stops.appendChild(el('span', 'qs-sep', '/', hid));
        const b = el('button', 'ag-br-qs-stop', `${sc}%`, { type: 'button', 'data-scale': sc, 'aria-label': `${zh ? '阅读缩放' : 'Reading scale'} ${sc}%` });
        on(b, 'click', () => setReadingScale(sc));
        stopBtns.set(sc, b); stops.appendChild(b);
      });

      sliderEl = el('div', 'ag-br-qs-slider', null, { role: 'slider', tabindex: '0', 'aria-valuemin': '90', 'aria-valuemax': '120', 'data-dragging': 'false' });
      app(sliderEl, app(el('div', 'qs-fl'), app(el('span', 'qs-aa', null, hid), createAaSvg(doc))), el('div', 'qs-th', null, hid), el('div', 'qs-rs', null, hid), el('span', 'qs-dt', null, hid));
      const trackDrag = (ev) => { const r = ratioFromX(ev.clientX); applySliderVisual(r, clamp(0, Math.round(r * 3), 3)); };
      on(sliderEl, 'pointerdown', (ev) => {
        if (ev.button !== 0 && ev.pointerType === 'mouse') return;
        ev.preventDefault?.(); sliderEl.focus?.(); dragging = true; activePtr = ev.pointerId ?? 1;
        sa(sliderEl, 'data-dragging', 'true'); try { sliderEl.setPointerCapture?.(activePtr); } catch {}
        trackDrag(ev);
      });
      on(sliderEl, 'pointermove', (ev) => { if (dragging && (activePtr === null || ev.pointerId === undefined || activePtr === ev.pointerId)) trackDrag(ev); });
      const endDrag = (ev) => {
        if (!dragging || (activePtr !== null && ev.pointerId !== undefined && activePtr !== ev.pointerId)) return;
        dragging = false; try { if (sliderEl.hasPointerCapture?.(activePtr)) sliderEl.releasePointerCapture?.(activePtr); } catch {}
        activePtr = null; sa(sliderEl, 'data-dragging', 'false');
        setReadingScale(SCALES[clamp(0, Math.round(ratioFromX(ev.clientX) * 3), 3)]);
      };
      on(sliderEl, 'pointerup', endDrag); on(sliderEl, 'pointercancel', endDrag);
      on(sliderEl, 'keydown', (ev) => {
        const cur = Math.max(0, SCALES.indexOf(readingScale));
        const nxt = ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? clamp(0, cur - 1, 3) : ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? clamp(0, cur + 1, 3) : ev.key === 'Home' ? 0 : ev.key === 'End' ? 3 : null;
        if (nxt !== null) { ev.preventDefault?.(); setReadingScale(SCALES[nxt]); }
      });

      const grid = el('div', 'qs-gr'); tileRefs.clear();
      for (const pair of [['themeDark', 'compact'], ['silentPower', 'telemetry']]) {
        const rowEl = el('div', 'qs-rw');
        for (const key of pair) {
          const b = el('button', 'ag-br-qs-tile', null, { type: 'button', 'data-qs-key': key, 'aria-pressed': 'false', 'data-flex': 'equal' });
          const tEl = el('span', 'qs-tt', ''), sEl = el('span', 'qs-su', '');
          app(b, createTileIcon(doc, key), app(el('span', 'qs-tx'), tEl, sEl));
          on(b, 'click', () => handleTileClick(key, b));
          tileRefs.set(key, { btn: b, tEl, sEl }); rowEl.appendChild(b);
        }
        grid.appendChild(rowEl);
      }
      app(mid, app(el('div', 'qs-sb'), app(el('div', 'qs-sh'), sLbl, stops), sliderEl), grid);

      const fullBtn = el('button', 'qs-fu', null, { type: 'button', 'data-testid': 'borealis-open-full-settings' });
      fullLabel = el('span', '', zh ? '打开完整设置…' : 'All settings...');
      const kbd = el('kbd', 'qs-kb', /mac/i.test(String(root.navigator?.platform || '')) ? '⌘,' : 'Ctrl+,');
      app(fullBtn, app(el('span', 'qs-flx'), createGearSvg(doc), fullLabel), app(el('span', 'qs-frx'), kbd, chev(13, 1.8)));
      on(fullBtn, 'click', () => triggerNativeSettings(anchorEl, null));

      app(popEl, top, mid, app(el('div', 'ag-br-qs-sheet-bot'), fullBtn));
      doc.body.appendChild(popEl);
    }

    function renderState() {
      if (!popEl || destroyed) return;
      const zh = isZh(doc), prof = readProfileInfo(zh);
      if (accCore) {
        accCore.textContent = prof.initials;
        try {
          if (prof.bg) { accCore.style?.setProperty?.('--qs-av-bg', prof.bg); accCore.style?.setProperty?.('--qs-av-fg', '#ffffff'); }
          else { accCore.style?.removeProperty?.('--qs-av-bg'); accCore.style?.removeProperty?.('--qs-av-fg'); }
        } catch {}
      }
      if (accAv && accImg) {
        if (prof.avatarUrl) { if (ga(accImg, 'src') !== prof.avatarUrl) sa(accImg, 'src', prof.avatarUrl); sa(accAv, 'data-has-img', '1'); }
        else { ra(accAv, 'data-has-img'); ra(accImg, 'src'); }
      }
      if (accName) accName.textContent = prof.name;
      if (accSub) accSub.textContent = prof.sub;
      if (accBadgeTxt) accBadgeTxt.textContent = zh ? '账户' : 'Account';
      if (sliderLabelText) sliderLabelText.textContent = zh ? '阅读缩放' : 'Reading scale';
      if (fullLabel) fullLabel.textContent = zh ? '打开完整设置…' : 'All settings...';
      sa(popEl, 'aria-label', zh ? '快捷设置' : 'Quick settings');
      sa(sliderEl, 'aria-label', zh ? '阅读缩放' : 'Reading scale');
      sa(popEl, 'data-open', isOpen ? 'true' : 'false'); sa(popEl, 'aria-hidden', isOpen ? 'false' : 'true');
      if (!dragging) { const i = Math.max(0, SCALES.indexOf(readingScale)); applySliderVisual(i / 3, i); }

      const flags = readLiveFlags();
      const dict = zh
        ? { themeDark: ['外观主题', '纯净石墨', '清透净瓷'], compact: ['紧凑排布', '紧凑', '舒展'], silentPower: ['静默省电', '已开启', '关闭'], telemetry: ['遥测水位', '显示', '隐藏'] }
        : { themeDark: ['Appearance', 'Graphite', 'Porcelain'], compact: ['Density', 'Compact', 'Roomy'], silentPower: ['Silent power', 'On', 'Off'], telemetry: ['Telemetry', 'Shown', 'Hidden'] };
      for (const [k, ref] of tileRefs.entries()) {
        const on = Boolean(flags[k]);
        sa(ref.btn, 'aria-pressed', on ? 'true' : 'false');
        ref.tEl.textContent = dict[k][0]; ref.sEl.textContent = on ? dict[k][1] : dict[k][2];
      }
      for (const [lk, rk] of [['themeDark', 'compact'], ['silentPower', 'telemetry']]) {
        const lOn = Boolean(flags[lk]), rOn = Boolean(flags[rk]), lR = tileRefs.get(lk), rR = tileRefs.get(rk);
        if (!lR || !rR) continue;
        sa(lR.btn, 'data-flex', lOn === rOn ? 'equal' : (lOn ? 'wide' : 'narrow'));
        sa(rR.btn, 'data-flex', lOn === rOn ? 'equal' : (rOn ? 'wide' : 'narrow'));
      }
    }

    function reposition() {
      if (!popEl || destroyed) return;
      const vw = root.innerWidth || 1280, vh = root.innerHeight || 800;
      const pw = Math.min(296, Math.max(200, vw - 20)), ph = Math.min(popEl.offsetHeight || 296, Math.max(140, vh - 20));
      const anc = anchorEl && anchorEl.isConnected !== false ? anchorEl : qs(doc, TRIGGER_SEL);
      const r = anc?.getBoundingClientRect?.();
      const vis = Boolean(r && r.width > 0 && r.height > 0 && r.right > 0 && r.left < vw && r.bottom > 0 && r.top < vh);
      const left = clamp(10, vis ? Math.max(10, r.left) : 14, Math.max(10, vw - pw - 10));
      let bottom = vis ? Math.max(10, vh - r.top + 10) : Math.min(54, Math.max(10, vh - ph - 10));
      if (vis && vh - bottom - ph < 10) bottom = Math.max(10, vh - ph - 10);
      popEl.style.left = `${Math.round(left)}px`; popEl.style.bottom = `${Math.round(bottom)}px`;
    }

    const syncTriggerAttr = () => {
      const btn = anchorEl && anchorEl.isConnected !== false ? anchorEl : qs(doc, TRIGGER_SEL);
      if (btn) { if (isOpen) sa(btn, SETTINGS_OPEN, '1'); else ra(btn, SETTINGS_OPEN); }
    };
    const open = (trigger) => { if (!destroyed) { if (trigger) anchorEl = trigger; ensureDom(); isOpen = true; renderState(); reposition(); syncTriggerAttr(); } };
    const close = () => {
      if (!isOpen && !popEl) return;
      isOpen = false; dragging = false; activePtr = null;
      if (popEl) { sa(popEl, 'data-open', 'false'); sa(popEl, 'aria-hidden', 'true'); }
      syncTriggerAttr();
    };
    const toggle = (trigger) => { if (isOpen) close(); else open(trigger); };

    function setupListeners() {
      if (listeners.length > 0 || !doc?.addEventListener) return;
      addL(doc, 'click', (ev) => {
        if (destroyed || passNativeClick) return;
        const btn = cl(ev.target, TRIGGER_SEL);
        if (!btn || ev.shiftKey || ev.ctrlKey || ev.metaKey || ev.altKey) return;
        ev.preventDefault?.(); ev.stopPropagation?.(); ev.stopImmediatePropagation?.();
        toggle(btn);
      }, true);
      addL(doc, 'pointerdown', (ev) => { if (isOpen && popEl && !popEl.contains?.(ev.target) && !cl(ev.target, TRIGGER_SEL)) close(); }, true);
      addL(doc, 'keydown', (ev) => {
        if (!isOpen || ev.key !== 'Escape') return;
        ev.preventDefault?.(); ev.stopPropagation?.();
        const ret = anchorEl; close(); try { ret?.focus?.(); } catch {}
      }, true);
      addL(root, 'resize', () => { if (isOpen) reposition(); }, false);
      addL(root, 'ag-borealis-sidebar-toggle', () => { if (isOpen) reposition(); }, false);
    }

    function sync(nextPolarity) {
      if (destroyed) return;
      polarity = nextPolarity === 'light' ? 'light' : (nextPolarity === 'dark' ? 'dark' : (opts?.getPolarity?.() || polarity));
      applyScaleToRoot(readingScale); setupListeners(); ensureStyle(); probeLiveDomAccount();
      if (popEl) { renderState(); if (isOpen) reposition(); }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true; close(); clearNavTimers();
      for (const [t, ev, fn, cap] of listeners) try { t.removeEventListener?.(ev, fn, cap); } catch {}
      listeners.length = 0; rm(popEl); rm(styleEl);
      popEl = styleEl = anchorEl = cachedStore = accAv = accImg = accCore = accName = accSub = accBadgeTxt = sliderEl = sliderLvl = fullLabel = sliderLabelText = null;
      stopBtns.clear(); tileRefs.clear();
      try { doc?.documentElement?.style?.removeProperty?.('--v4-reading-scale'); } catch {}
      ra(doc?.documentElement, SCALE_ATTR);
    }

    applyScaleToRoot(readingScale); setupListeners(); ensureStyle();
    return { sync, toggle, open, close, reposition, setReadingScale, destroy, getDebugState: () => ({ open: isOpen, polarity, readingScale, ...readLiveFlags() }) };
  }

  mods.createQuickSettingsController = createQuickSettingsController;
})(typeof window !== 'undefined' ? window : globalThis);
