(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const OWNED = 'data-ag-prism-theme-pack-owned';
  const STYLE_ID = 'ag-br-qs-css', POPOVER_ID = 'ag-br-qs-popover';
  const SETTINGS_OPEN = 'data-ag-br-settings-open', SCALE_ATTR = 'data-ag-borealis-reading-scale';
  const SCALE_KEY = 'borealis:v4:reading-scale', LAST_LIGHT_KEY = 'ag_br_last_light_preset_v1';
  const TRIGGER_SEL = '[data-testid="settings-button"],[data-testid="open-settings-button"]';
  const SCALES = [90, 100, 110, 120];
  const LIGHT_PRESETS = new Set(['terracotta', 'porcelain', 'lilac_mint']);

  const QS_CSS = [
    'html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) {',
    '  & #ag-br-qs-popover.ag-br-qs-popover {',
    '    --qs-sh:#1e1e22;--qs-on:#f2f3f5;--qs-oi:#18191c;--qs-os:rgba(24,25,28,0.68);--qs-off:#27282e;--qs-hov:#31333b;--qs-ink:#f2f3f5;--qs-sub:#a0a3ac;--qs-dot:rgba(242,243,245,0.42);',
    '    --qs-sp:var(--sb-spring,linear(0,0.0553,0.1888,0.3594,0.5365,0.6995,0.8366,0.9427,1.0176,1.0645,1.0884,1.0948,1.0892,1.0763,1.0601,1.0433,1.0279,1.015,1.0051,0.9981,0.9938,0.9916,0.991,0.9916,0.9928,0.9944,0.996,0.9974,0.9986,0.9995,1));',
    '    --qs-ez:cubic-bezier(0.31,0.94,0.34,1);',
    '    position:fixed!important;left:10px;bottom:54px;width:min(296px,calc(100vw - 20px))!important;max-height:min(calc(100vh - 70px),520px)!important;z-index:95!important;',
    '    display:flex!important;flex-direction:column!important;gap:3px!important;background:transparent!important;border:0!important;outline:0!important;border-radius:0!important;box-shadow:none!important;',
    '    visibility:hidden;pointer-events:none;font-family:var(--ag-borealis-sans)!important;transition:visibility 0ms linear 140ms;box-sizing:border-box;',
    '    & * { box-sizing:border-box; }',
    '    &[data-open="true"] { visibility:visible;pointer-events:auto;transition:visibility 0ms linear 0ms; }',
    '    & :is(.ag-br-qs-sheet-top,.ag-br-qs-sheet-mid,.ag-br-qs-sheet-bot) { background:var(--qs-sh)!important;border:0!important;outline:0!important;box-shadow:var(--ag-borealis-shadow-e2)!important;transform-origin:14% 100%;opacity:0;transition:opacity 110ms var(--qs-ez),transform 120ms var(--qs-ez),background-color 150ms var(--qs-ez); }',
    '    & .ag-br-qs-sheet-top { appearance:none;width:100%;border-radius:20px 20px 6px 6px!important;padding:11px 12px!important;display:flex;align-items:center;gap:10px;text-align:left;color:var(--qs-ink)!important;cursor:pointer;flex:0 0 auto;transform:translate3d(0,10px,0) scale(0.95); &:hover { background:var(--qs-off)!important; } &:active { transform:scale(0.985);transition-duration:75ms; } &:focus-visible { box-shadow:var(--ag-borealis-shadow-e2),inset 0 0 0 1.5px var(--ag-borealis-accent)!important; } }',
    '    & .ag-br-qs-sheet-mid { border-radius:6px!important;padding:12px!important;display:flex;flex-direction:column;gap:11px;flex:0 1 auto;min-height:0;overflow-y:auto;transform:translate3d(0,11px,0) scale(0.95); }',
    '    & .ag-br-qs-sheet-bot { border-radius:6px 6px 20px 20px!important;padding:4px!important;display:flex;align-items:stretch;flex:0 0 auto;transform:translate3d(0,12px,0) scale(0.95); }',
    '    &[data-open="true"] .ag-br-qs-sheet-top { opacity:1;transform:translate3d(0,0,0) scale(1);transition:opacity 100ms var(--qs-ez) 0ms,transform 380ms var(--qs-sp) 0ms,background-color 150ms var(--qs-ez); }',
    '    &[data-open="true"] .ag-br-qs-sheet-mid { opacity:1;transform:translate3d(0,0,0) scale(1);transition:opacity 100ms var(--qs-ez) 18ms,transform 380ms var(--qs-sp) 28ms; }',
    '    &[data-open="true"] .ag-br-qs-sheet-bot { opacity:1;transform:translate3d(0,0,0) scale(1);transition:opacity 100ms var(--qs-ez) 38ms,transform 380ms var(--qs-sp) 56ms; }',
    '    & .qs-av { width:34px;height:34px;padding:2px;border-radius:999px;background:var(--qs-off);display:inline-flex;align-items:center;justify-content:center;flex:none; }',
    '    & .qs-avc { width:100%;height:100%;border-radius:999px;background:var(--qs-on);color:var(--qs-oi);font-size:11px;font-weight:640;letter-spacing:0.02em;display:inline-flex;align-items:center;justify-content:center; }',
    '    & .qs-ai { flex:1;min-width:0;display:flex;flex-direction:column;gap:1.5px; }',
    '    & .qs-an { font-size:13px;font-weight:600;line-height:1.25;color:var(--qs-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }',
    '    & .qs-as { font-size:11px;line-height:1.25;color:var(--qs-sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis; }',
    '    & .qs-bd { flex:none;font-size:10.5px;font-weight:540;line-height:1;padding:4px 8px;border-radius:999px;background:var(--qs-off);color:var(--qs-sub);white-space:nowrap; }',
    '    & .qs-sb { display:flex;flex-direction:column;gap:7px; }',
    '    & .qs-sh { display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 1px;user-select:none; }',
    '    & .qs-sl { display:inline-flex;align-items:baseline;gap:4px;font-size:11.5px;line-height:1.2;color:var(--qs-sub);white-space:nowrap; }',
    '    & .qs-sp { color:var(--qs-sub);opacity:0.65; }',
    '    & .qs-lv { color:var(--qs-ink);font-weight:580;font-variant-numeric:tabular-nums; }',
    '    & .qs-sts { display:inline-flex;align-items:center;flex:none; }',
    '    & .ag-br-qs-stop { appearance:none;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;font-family:inherit;font-size:10.5px;line-height:1;padding:3px;border-radius:5px;color:var(--qs-sub)!important;font-weight:480;font-variant-numeric:tabular-nums;cursor:pointer;transition:color 140ms var(--qs-ez),background-color 140ms var(--qs-ez); &:hover { color:var(--qs-ink)!important;background:var(--qs-off)!important; } &[aria-current="true"] { color:var(--qs-ink)!important;font-weight:620; } &:focus-visible { box-shadow:inset 0 0 0 1.5px var(--ag-borealis-accent)!important; } }',
    '    & .qs-sep { font-size:9.5px;color:var(--qs-sub);opacity:0.35;user-select:none;pointer-events:none; }',
    '    & .ag-br-qs-slider { position:relative;width:100%;height:28px;touch-action:none;user-select:none;cursor:pointer;background:transparent!important;border:0!important;outline:0!important;box-shadow:none!important;border-radius:999px; &:focus-visible { box-shadow:0 0 0 2px var(--ag-borealis-accent)!important; } &[data-dragging="true"] .qs-fl { transition:background-color 180ms ease,color 180ms ease; } &[data-dragging="true"] .qs-th { width:2.6px;height:32px;transition:width 110ms var(--qs-ez),height 110ms var(--qs-ez),background-color 180ms ease; } &[data-dragging="true"] .qs-rs { transition:opacity 110ms var(--qs-ez),background-color 180ms ease; } &[data-at-max="true"] .qs-rs { opacity:0; } &[data-at-max="true"] .qs-dt { opacity:0;transform:translate3d(0,-50%,0) scale(0.4); } }',
    '    & .qs-fl { position:absolute;left:0;top:50%;transform:translateY(-50%);height:22px;width:calc(28px + var(--qs-ratio,0.3333) * (100% - 36px));border-radius:999px 6px 6px 999px;background:var(--qs-on)!important;color:var(--qs-oi)!important;display:flex;align-items:center;overflow:hidden;pointer-events:none;transition:width 380ms var(--qs-sp),background-color 180ms ease,color 180ms ease; }',
    '    & .qs-aa { position:absolute;left:6px;top:50%;transform:translateY(-50%);width:16px;height:12px;display:inline-flex;align-items:center;justify-content:center;flex:none;color:var(--qs-oi)!important; }',
    '    & .qs-th { position:absolute;top:50%;left:calc(34px + var(--qs-ratio,0.3333) * (100% - 36px));width:4px;height:28px;border-radius:999px;background:var(--qs-on)!important;transform:translate3d(-50%,-50%,0);pointer-events:none;transition:left 380ms var(--qs-sp),width 280ms var(--qs-sp),height 280ms var(--qs-sp),background-color 180ms ease; }',
    '    & .qs-rs { position:absolute;right:0;top:50%;transform:translateY(-50%);height:10px;width:max(0px,calc((1 - var(--qs-ratio,0.3333)) * (100% - 36px) - 4px));border-radius:4px 999px 999px 4px;background:var(--qs-off)!important;pointer-events:none;opacity:1;transition:width 380ms var(--qs-sp),opacity 150ms var(--qs-ez),background-color 180ms ease; }',
    '    & .qs-dt { position:absolute;right:4px;top:50%;width:4px;height:4px;border-radius:999px;background:var(--qs-dot)!important;pointer-events:none;opacity:1;transform:translate3d(0,-50%,0) scale(1);transition:opacity 180ms var(--qs-ez),transform 260ms var(--qs-sp); }',
    '    & .qs-gr { display:flex;flex-direction:column;gap:7px; }',
    '    & .qs-rw { display:flex;align-items:stretch;gap:7px; }',
    '    & .ag-br-qs-tile { appearance:none;position:relative;height:52px;min-width:0;padding:0 13px;border:0!important;outline:0!important;box-shadow:none!important;display:flex;align-items:center;gap:9px;overflow:hidden;text-align:left;border-radius:14px!important;background:var(--qs-off)!important;color:var(--qs-ink)!important;flex:1 1 0px;cursor:pointer;font-family:inherit;transition:flex 380ms var(--qs-sp),border-radius 380ms var(--qs-sp),transform 380ms var(--qs-sp),background-color 180ms ease,color 180ms ease; &[data-flex="wide"] { flex:1.24 1 0px; } &[data-flex="narrow"] { flex:0.88 1 0px; } &[data-flex="equal"] { flex:1 1 0px; } &[aria-pressed="false"]:hover { background:var(--qs-hov)!important;color:var(--qs-ink)!important; } &[aria-pressed="true"] { border-radius:999px!important;background:var(--qs-on)!important;color:var(--qs-oi)!important;box-shadow:none!important; &:hover { opacity:0.94; } } &:active { transform:scale(0.96);border-radius:18px!important;transition-duration:75ms; } &:focus-visible { box-shadow:inset 0 0 0 1.5px var(--ag-borealis-accent)!important; } }',
    '    & .qs-ic { position:relative;width:18px;height:18px;flex:none;display:inline-flex;align-items:center;justify-content:center;color:inherit; }',
    '    & .qs-il { position:absolute;inset:0;width:100%;height:100%;display:block;transition:opacity 180ms ease,transform 320ms var(--qs-sp); &.is-o { opacity:1;transform:scale(1); } &.is-f { opacity:0;transform:scale(0.84); } }',
    '    & .ag-br-qs-tile[aria-pressed="true"] .qs-il.is-o { opacity:0;transform:scale(0.84); }',
    '    & .ag-br-qs-tile[aria-pressed="true"] .qs-il.is-f { opacity:1;transform:scale(1); }',
    '    & .qs-tx { min-width:0;flex:1;display:flex;flex-direction:column;gap:1.5px; }',
    '    & .qs-tt { font-size:12px;line-height:1.25;font-weight:500;font-variation-settings:"wght" 500,"wdth" 100;color:var(--qs-ink)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:font-variation-settings 320ms var(--qs-sp); }',
    '    & .ag-br-qs-tile[aria-pressed="true"] .qs-tt { font-weight:610;font-variation-settings:"wght" 610,"wdth" 102;color:var(--qs-oi)!important; }',
    '    & .qs-su { font-size:10.5px;line-height:1.2;color:var(--qs-sub)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:color 180ms ease; }',
    '    & .ag-br-qs-tile[aria-pressed="true"] .qs-su { color:var(--qs-os)!important; }',
    '    & .qs-fu { appearance:none;width:100%;height:38px;padding:0 10px;border:0!important;outline:0!important;box-shadow:none!important;border-radius:4px 4px 16px 16px!important;background:transparent!important;display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--qs-ink)!important;font-family:inherit;font-size:12.5px;font-weight:500;cursor:pointer;transition:background-color 150ms var(--qs-ez),transform 380ms var(--qs-sp); &:hover { background:var(--qs-off)!important; } &:active { transform:scale(0.985);transition-duration:75ms; } &:focus-visible { box-shadow:inset 0 0 0 1.5px var(--ag-borealis-accent)!important; } }',
    '    & .qs-flx { display:inline-flex;align-items:center;gap:8px;color:var(--qs-ink)!important; }',
    '    & .qs-frx { display:inline-flex;align-items:center;gap:6px;color:var(--qs-sub)!important; }',
    '    & .qs-kb { font-family:var(--ag-borealis-mono)!important;font-size:10.5px;line-height:1;height:auto!important;min-width:0!important;padding:3px 6px!important;border:0!important;box-shadow:none!important;border-radius:6px!important;background:var(--qs-off)!important;color:var(--qs-sub)!important; }',
    '    & .qs-ch { display:inline-flex;align-items:center;justify-content:center;color:var(--qs-sub)!important; }',
    '  }',
    '  &:is([data-ag-borealis-polarity="light"],[data-ag-cs-theme="light"],.theme-light) #ag-br-qs-popover.ag-br-qs-popover { --qs-sh:#fff;--qs-on:#18191c;--qs-oi:#fff;--qs-os:rgba(255,255,255,0.76);--qs-off:#f1f2f5;--qs-hov:#e7e9ef;--qs-ink:#18191c;--qs-sub:#5a5e69;--qs-dot:rgba(24,25,28,0.34); }',
    '  &:is([data-ag-cs-win-blur="1"],[data-ag-borealis-motion="off"]) :is(#ag-br-qs-popover,#ag-br-qs-popover *) { transition:none!important;animation:none!important; }',
    '}',
    '@media (prefers-reduced-motion:reduce) { html[data-ag-theme-id="borealis"] :is(#ag-br-qs-popover,#ag-br-qs-popover *) { transition:none!important;animation:none!important; } }',
  ].join('\n');

  const clamp = (lo, v, hi) => Math.max(lo, Math.min(hi, v));
  const ga = (n, k) => n?.getAttribute?.(k) ?? null;
  const sa = (n, k, v) => { try { n?.setAttribute?.(k, String(v)); } catch {} };
  const ra = (n, k) => { try { n?.removeAttribute?.(k); } catch {} };
  const qs = (n, s) => { try { return n?.querySelector?.(s) || null; } catch { return null; } };
  const cl = (n, s) => { try { return n?.closest?.(s) || null; } catch { return null; } };
  const rm = (n) => { try { n?.remove?.(); } catch {} };
  const app = (p, ...cs) => { for (const c of cs) if (c) p?.appendChild?.(c); return p; };

  let svgSeq = 0;
  const mk = (doc, tag, cls, txt) => {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    if (txt !== undefined) n.textContent = txt;
    return n;
  };
  const mkSvg = (doc, tag, attrs) => {
    const n = typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) sa(n, k, v);
    return n;
  };
  const baseSvg = (doc, sz, vb, sw) => mkSvg(doc, 'svg', { width: sz, height: sz, viewBox: vb || '0 0 20 20', fill: 'none', stroke: 'currentColor', 'stroke-width': sw || 1.55, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });

  function isZh(doc) {
    const l = String(ga(doc?.documentElement, 'data-ag-cs-lang') || doc?.documentElement?.lang || '').toLowerCase();
    return l.startsWith('zh') || /[\u4e00-\u9fff]/.test(String(qs(doc, '[data-testid="new-conversation-button"]')?.textContent || ''));
  }

  function createTileIcon(doc, key) {
    const wrap = mk(doc, 'span', 'qs-ic'); sa(wrap, 'aria-hidden', 'true');
    const o = baseSvg(doc, 18, '0 0 20 20', 1.55), f = baseSvg(doc, 18, '0 0 20 20', 1.55);
    sa(o, 'class', 'qs-il is-o'); sa(f, 'class', 'qs-il is-f');
    const s = (t, a) => mkSvg(doc, t, a);
    if (key === 'themeDark') {
      app(o, s('circle', { cx: 10, cy: 10, r: 3.3 }));
      for (const [x1, y1, x2, y2] of [[10, 2.4, 10, 4.1], [10, 15.9, 10, 17.6], [2.4, 10, 4.1, 10], [15.9, 10, 17.6, 10], [4.65, 4.65, 5.85, 5.85], [14.15, 14.15, 15.35, 15.35], [15.35, 4.65, 14.15, 5.85], [5.85, 14.15, 4.65, 15.35]]) app(o, s('line', { x1, y1, x2, y2 }));
      app(f, s('path', { d: 'M15.85 12.25A6.1 6.1 0 0 1 7.75 4.15A6.55 6.55 0 1 0 15.85 12.25Z', fill: 'currentColor', stroke: 'none' }));
    } else if (key === 'compact') {
      for (const [y, wo, wf] of [[3.6, 13.8, 14.4], [8.45, 13.8, 14.4], [13.3, 10.2, 10.8]]) {
        app(o, s('rect', { x: 3.1, y, width: wo, height: 3.1, rx: 1.4 }));
        app(f, s('rect', { x: 2.8, y, width: wf, height: 3.1, rx: 1.55, fill: 'currentColor', stroke: 'none' }));
      }
    } else if (key === 'silentPower') {
      app(o, s('rect', { x: 2.4, y: 5.3, width: 13.4, height: 9.4, rx: 2.4 }), s('line', { x1: 17.7, y1: 8.35, x2: 17.7, y2: 11.65 }), s('path', { d: 'M6.5 11.75C6.5 9.15 8.65 7.95 11.55 8.15C11.3 10.85 9.65 12.1 6.5 11.75Z', 'stroke-width': 1.35 }));
      const mid = `ag-br-qs-e-${++svgSeq}`, defs = s('defs'), mask = s('mask', { id: mid });
      app(mask, s('rect', { x: 0, y: 0, width: 20, height: 20, fill: '#fff', stroke: 'none' }), s('path', { d: 'M6.1 12.15C6.1 9.05 8.55 7.6 12 7.85C11.75 11.05 9.75 12.55 6.1 12.15Z', fill: '#000', stroke: 'none' }), s('path', { d: 'M5.4 12.6L8.7 9.9', fill: 'none', stroke: '#000', 'stroke-width': 1.35, 'stroke-linecap': 'round' }));
      app(f, app(defs, mask), s('rect', { x: 2, y: 4.9, width: 14.2, height: 10.2, rx: 2.8, fill: 'currentColor', stroke: 'none', mask: `url(#${mid})` }), s('rect', { x: 16.9, y: 7.9, width: 1.75, height: 4.2, rx: 0.85, fill: 'currentColor', stroke: 'none' }));
    } else {
      app(o, s('rect', { x: 2.5, y: 3.6, width: 15, height: 10.6, rx: 2.4 }), s('path', { d: 'M4.8 9H7.2L8.7 6.5L10.7 11.7L12.2 9H15.2' }), s('line', { x1: 7.2, y1: 16.6, x2: 12.8, y2: 16.6 }));
      const mid = `ag-br-qs-t-${++svgSeq}`, defs = s('defs'), mask = s('mask', { id: mid });
      app(mask, s('rect', { x: 0, y: 0, width: 20, height: 20, fill: '#fff', stroke: 'none' }), s('path', { d: 'M4.8 9H7.2L8.7 6.4L10.7 11.8L12.2 9H15.2', fill: 'none', stroke: '#000', 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      app(f, app(defs, mask), s('rect', { x: 2.1, y: 3.2, width: 15.8, height: 11.4, rx: 2.8, fill: 'currentColor', stroke: 'none', mask: `url(#${mid})` }), s('line', { x1: 7.1, y1: 16.8, x2: 12.9, y2: 16.8, 'stroke-width': 1.85 }));
    }
    return app(wrap, o, f);
  }

  function createAaSvg(doc) {
    const svg = mkSvg(doc, 'svg', { width: 16, height: 12, viewBox: '0 0 20 14', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.65, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
    return app(svg, mkSvg(doc, 'path', { d: 'M2.3 11.5L5.9 2.5L9.5 11.5' }), mkSvg(doc, 'line', { x1: 3.55, y1: 8.65, x2: 8.25, y2: 8.65 }), mkSvg(doc, 'path', { d: 'M12.35 6.35C13 5.45 14.15 5.15 15.25 5.45C16.25 5.72 16.85 6.45 16.85 7.5V11.5' }), mkSvg(doc, 'path', { d: 'M16.85 8.45C15.9 7.95 14.15 7.95 13.05 8.48C12.05 8.95 11.85 10.2 12.55 10.98C13.25 11.75 15.2 11.72 16.85 10.35' }));
  }

  function createGearSvg(doc) {
    const kit = root.__agPrismBorealisKitEngine;
    if (typeof kit?.iconSettings === 'function') { try { const s = kit.iconSettings(15); if (s) return s; } catch {} }
    const svg = baseSvg(doc, 15, '0 0 24 24', 1.7);
    return app(svg, mkSvg(doc, 'circle', { cx: 12, cy: 12, r: 3.2 }), mkSvg(doc, 'circle', { cx: 12, cy: 12, r: 8.5, 'stroke-dasharray': '3.5 3.2' }));
  }

  function readSavedScale() {
    try { const n = Number(root.localStorage?.getItem?.(SCALE_KEY)); if (SCALES.includes(n)) return n; } catch {}
    return 100;
  }

  function readSavedLightPreset() {
    try { const v = root.localStorage?.getItem?.(LAST_LIGHT_KEY); if (LIGHT_PRESETS.has(v)) return v; } catch {}
    return 'terracotta';
  }

  function readProfileInfo(doc, zh) {
    let name = '';
    try {
      const m = String(qs(doc, '[data-testid="home-greeting"]:not(.ag-prism-hero-h1)')?.textContent || '').trim().match(/[，,]\s*([^\s？?!！。]{1,32})[？?!！。]?$/);
      if (m && m[1]) name = m[1];
    } catch {}
    const preset = ga(doc?.documentElement, 'data-ag-borealis-preset') || 'terracotta';
    const pm = zh ? { terracotta: '暖陶画室', porcelain: '薄荷画室', lilac_mint: '丁香画室', deep_night: '深海夜' } : { terracotta: 'Terracotta', porcelain: 'Mint Studio', lilac_mint: 'Lilac Studio', deep_night: 'Deep Night' };
    const clean = name || 'Antigravity';
    return { name: clean, sub: zh ? 'Borealis · 快捷工作台控制' : 'Borealis · Quick controls', badge: pm[preset] || 'Borealis', initials: (clean.replace(/[^a-zA-Z0-9\u4e00-\u9fff]/g, '').slice(0, 2) || 'AG').toUpperCase() };
  }

  function createQuickSettingsController(doc, opts) {
    let destroyed = false, isOpen = false, dragging = false, activePtr = null;
    let passNativeClick = false, polarity = opts?.getPolarity?.() || 'dark';
    let readingScale = readSavedScale(), telOvr = null, telOvrUntil = 0;
    let styleEl = null, popEl = null, anchorEl = null;
    let accCore = null, accName = null, accSub = null, accBadge = null;
    let sliderEl = null, sliderLvl = null, fullLabel = null, sliderLabelText = null;
    const stopBtns = new Map(), tileRefs = new Map(), listeners = [];

    const persist = (entries) => {
      if (typeof opts?.persistSettingBatch === 'function') return opts.persistSettingBatch(entries);
      if (typeof root.__agPrismSetting === 'function') { try { root.__agPrismSetting(JSON.stringify({ action: 'patch-batch', entries })); return true; } catch {} }
      return false;
    };
    const addL = (t, ev, fn, cap) => { if (t?.addEventListener) { t.addEventListener(ev, fn, cap); listeners.push([t, ev, fn, cap]); } };

    function applyScaleToRoot(sc) {
      const html = doc?.documentElement;
      if (!html) return;
      try { html.style?.setProperty?.('--v4-reading-scale', String(sc / 100)); } catch {}
      sa(html, SCALE_ATTR, sc);
    }

    function setReadingScale(next) {
      readingScale = SCALES.includes(Number(next)) ? Number(next) : 100;
      applyScaleToRoot(readingScale);
      try { root.localStorage?.setItem?.(SCALE_KEY, String(readingScale)); } catch {}
      renderState();
    }

    function readLiveFlags() {
      const html = doc?.documentElement;
      let telemetry;
      if (telOvr !== null && Date.now() < telOvrUntil) telemetry = telOvr;
      else if (qs(doc, '#ag-prism-pulse-bar,[data-ag-prism-pulse-bar],[data-ag-pulse-bar="true"]')) telemetry = true;
      else if ('__agPrismTelemetry' in root) telemetry = Boolean(root.__agPrismTelemetry);
      else telemetry = telOvr !== null ? telOvr : true;
      return { themeDark: polarity === 'dark', compact: ga(html, 'data-ag-cs-sidebar-compact') === 'on', silentPower: ga(html, 'data-ag-borealis-motion') === 'off', telemetry };
    }

    function ensureStyle() {
      if (destroyed || !doc) return;
      if (!styleEl || styleEl.isConnected === false) {
        styleEl = doc.getElementById?.(STYLE_ID) || mk(doc, 'style');
        styleEl.id = STYLE_ID; sa(styleEl, OWNED, '1'); styleEl.textContent = QS_CSS;
        if (styleEl.isConnected === false) (doc.head || doc.documentElement)?.appendChild?.(styleEl);
      }
    }

    function applySliderVisual(ratio, idx) {
      if (!sliderEl) return;
      const c = clamp(0, ratio, 1), val = SCALES[clamp(0, idx, 3)];
      try { sliderEl.style?.setProperty?.('--qs-ratio', c.toFixed(4)); } catch {}
      sa(sliderEl, 'data-at-max', c >= 0.96 ? 'true' : 'false');
      sa(sliderEl, 'aria-valuenow', val); sa(sliderEl, 'aria-valuetext', `${val}%`);
      if (sliderLvl) sliderLvl.textContent = `${val}%`;
      for (const s of SCALES) sa(stopBtns.get(s), 'aria-current', s === val ? 'true' : 'false');
    }

    function ratioFromX(clientX) {
      const r = sliderEl?.getBoundingClientRect?.();
      return !r || r.width <= 36 ? 1 / 3 : clamp(0, (clientX - r.left - 34) / (r.width - 36), 1);
    }

    function triggerNativeSettings(targetBtn) {
      const btn = targetBtn || anchorEl || qs(doc, TRIGGER_SEL);
      close();
      if (!btn || typeof btn.click !== 'function') return;
      passNativeClick = true;
      try { btn.click(); } finally { passNativeClick = false; }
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
        renderState();
        return;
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
      const zh = isZh(doc);
      popEl = mk(doc, 'section', 'ag-br-qs-popover'); popEl.id = POPOVER_ID;
      sa(popEl, OWNED, '1'); sa(popEl, 'data-testid', 'borealis-quick-settings');
      sa(popEl, 'role', 'dialog'); sa(popEl, 'data-open', 'false'); sa(popEl, 'aria-hidden', 'true');

      const top = mk(doc, 'button', 'ag-br-qs-sheet-top'); top.type = 'button';
      const av = mk(doc, 'span', 'qs-av'); sa(av, 'aria-hidden', 'true');
      accCore = mk(doc, 'span', 'qs-avc', 'AG'); av.appendChild(accCore);
      const info = mk(doc, 'span', 'qs-ai');
      accName = mk(doc, 'span', 'qs-an', 'Antigravity'); accSub = mk(doc, 'span', 'qs-as', '');
      app(info, accName, accSub);
      accBadge = mk(doc, 'span', 'qs-bd', 'Borealis');
      app(top, av, info, accBadge);
      top.addEventListener('click', () => triggerNativeSettings(anchorEl));

      const mid = mk(doc, 'div', 'ag-br-qs-sheet-mid');
      const sBlk = mk(doc, 'div', 'qs-sb'), sHd = mk(doc, 'div', 'qs-sh'), sLbl = mk(doc, 'span', 'qs-sl');
      sliderLabelText = mk(doc, 'span', '', zh ? '阅读缩放' : 'Reading scale');
      const sSep = mk(doc, 'span', 'qs-sp', '·'); sa(sSep, 'aria-hidden', 'true');
      sliderLvl = mk(doc, 'span', 'qs-lv', `${readingScale}%`);
      app(sLbl, sliderLabelText, sSep, sliderLvl);

      const stops = mk(doc, 'div', 'qs-sts'); stopBtns.clear();
      SCALES.forEach((sc, idx) => {
        if (idx > 0) { const sp = mk(doc, 'span', 'qs-sep', '/'); sa(sp, 'aria-hidden', 'true'); stops.appendChild(sp); }
        const b = mk(doc, 'button', 'ag-br-qs-stop', `${sc}%`); b.type = 'button';
        sa(b, 'data-scale', sc); sa(b, 'aria-label', `${zh ? '阅读缩放' : 'Reading scale'} ${sc}%`);
        b.addEventListener('click', () => setReadingScale(sc));
        stopBtns.set(sc, b); stops.appendChild(b);
      });
      app(sHd, sLbl, stops);

      sliderEl = mk(doc, 'div', 'ag-br-qs-slider');
      sa(sliderEl, 'role', 'slider'); sa(sliderEl, 'tabindex', '0'); sa(sliderEl, 'aria-valuemin', '90'); sa(sliderEl, 'aria-valuemax', '120'); sa(sliderEl, 'data-dragging', 'false');
      const fill = mk(doc, 'div', 'qs-fl'), aa = mk(doc, 'span', 'qs-aa'); sa(aa, 'aria-hidden', 'true'); aa.appendChild(createAaSvg(doc)); fill.appendChild(aa);
      const th = mk(doc, 'div', 'qs-th'), rs = mk(doc, 'div', 'qs-rs'), dt = mk(doc, 'span', 'qs-dt');
      for (const n of [th, rs, dt]) sa(n, 'aria-hidden', 'true');
      app(sliderEl, fill, th, rs, dt);

      sliderEl.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0 && ev.pointerType === 'mouse') return;
        ev.preventDefault?.(); sliderEl.focus?.(); dragging = true; activePtr = ev.pointerId ?? 1;
        sa(sliderEl, 'data-dragging', 'true'); try { sliderEl.setPointerCapture?.(activePtr); } catch {}
        const r = ratioFromX(ev.clientX); applySliderVisual(r, clamp(0, Math.round(r * 3), 3));
      });
      sliderEl.addEventListener('pointermove', (ev) => {
        if (!dragging || (activePtr !== null && ev.pointerId !== undefined && activePtr !== ev.pointerId)) return;
        const r = ratioFromX(ev.clientX); applySliderVisual(r, clamp(0, Math.round(r * 3), 3));
      });
      const endDrag = (ev) => {
        if (!dragging || (activePtr !== null && ev.pointerId !== undefined && activePtr !== ev.pointerId)) return;
        dragging = false; try { if (sliderEl.hasPointerCapture?.(activePtr)) sliderEl.releasePointerCapture?.(activePtr); } catch {}
        activePtr = null; sa(sliderEl, 'data-dragging', 'false');
        setReadingScale(SCALES[clamp(0, Math.round(ratioFromX(ev.clientX) * 3), 3)]);
      };
      sliderEl.addEventListener('pointerup', endDrag); sliderEl.addEventListener('pointercancel', endDrag);
      sliderEl.addEventListener('keydown', (ev) => {
        const cur = Math.max(0, SCALES.indexOf(readingScale));
        const nxt = ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' ? clamp(0, cur - 1, 3) : ev.key === 'ArrowRight' || ev.key === 'ArrowUp' ? clamp(0, cur + 1, 3) : ev.key === 'Home' ? 0 : ev.key === 'End' ? 3 : null;
        if (nxt === null) return;
        ev.preventDefault?.(); setReadingScale(SCALES[nxt]);
      });
      app(sBlk, sHd, sliderEl);

      const grid = mk(doc, 'div', 'qs-gr'); tileRefs.clear();
      for (const pair of [['themeDark', 'compact'], ['silentPower', 'telemetry']]) {
        const rowEl = mk(doc, 'div', 'qs-rw');
        for (const key of pair) {
          const b = mk(doc, 'button', 'ag-br-qs-tile'); b.type = 'button';
          sa(b, 'data-qs-key', key); sa(b, 'aria-pressed', 'false'); sa(b, 'data-flex', 'equal');
          const txt = mk(doc, 'span', 'qs-tx'), tEl = mk(doc, 'span', 'qs-tt', ''), sEl = mk(doc, 'span', 'qs-su', '');
          app(txt, tEl, sEl); app(b, createTileIcon(doc, key), txt);
          b.addEventListener('click', () => handleTileClick(key, b));
          tileRefs.set(key, { btn: b, tEl, sEl }); rowEl.appendChild(b);
        }
        grid.appendChild(rowEl);
      }
      app(mid, sBlk, grid);

      const bot = mk(doc, 'div', 'ag-br-qs-sheet-bot'), fullBtn = mk(doc, 'button', 'qs-fu'); fullBtn.type = 'button';
      sa(fullBtn, 'data-testid', 'borealis-open-full-settings');
      const fl = mk(doc, 'span', 'qs-flx'); fullLabel = mk(doc, 'span', '', zh ? '打开完整设置…' : 'All settings...');
      app(fl, createGearSvg(doc), fullLabel);
      const fr = mk(doc, 'span', 'qs-frx');
      const kbd = mk(doc, 'kbd', 'qs-kb', /mac/i.test(String(root.navigator?.platform || '')) ? '⌘,' : 'Ctrl+,');
      const chv = mk(doc, 'span', 'qs-ch'); sa(chv, 'aria-hidden', 'true');
      app(chv, app(baseSvg(doc, 13, '0 0 24 24', 1.8), mkSvg(doc, 'path', { d: 'M9 6l6 6-6 6' })));
      app(fr, kbd, chv); app(fullBtn, fl, fr);
      fullBtn.addEventListener('click', () => triggerNativeSettings(anchorEl));
      bot.appendChild(fullBtn);

      app(popEl, top, mid, bot);
      doc.body.appendChild(popEl);
    }

    function renderState() {
      if (!popEl || destroyed) return;
      const zh = isZh(doc), prof = readProfileInfo(doc, zh);
      if (accCore) accCore.textContent = prof.initials;
      if (accName) accName.textContent = prof.name;
      if (accSub) accSub.textContent = prof.sub;
      if (accBadge) accBadge.textContent = prof.badge;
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

    function syncTriggerAttr() {
      const btn = anchorEl && anchorEl.isConnected !== false ? anchorEl : qs(doc, TRIGGER_SEL);
      if (btn) { if (isOpen) sa(btn, SETTINGS_OPEN, '1'); else ra(btn, SETTINGS_OPEN); }
    }

    function open(trigger) {
      if (destroyed) return;
      if (trigger) anchorEl = trigger;
      ensureDom(); isOpen = true; renderState(); reposition(); syncTriggerAttr();
    }

    function close() {
      if (!isOpen && !popEl) return;
      isOpen = false; dragging = false; activePtr = null;
      if (popEl) { sa(popEl, 'data-open', 'false'); sa(popEl, 'aria-hidden', 'true'); }
      syncTriggerAttr();
    }

    function toggle(trigger) { if (isOpen) close(); else open(trigger); }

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
      applyScaleToRoot(readingScale); setupListeners(); ensureStyle();
      if (popEl) { renderState(); if (isOpen) reposition(); }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true; close();
      for (const [t, ev, fn, cap] of listeners) try { t.removeEventListener?.(ev, fn, cap); } catch {}
      listeners.length = 0; rm(popEl); rm(styleEl);
      popEl = styleEl = anchorEl = accCore = accName = accSub = accBadge = sliderEl = sliderLvl = fullLabel = sliderLabelText = null;
      stopBtns.clear(); tileRefs.clear();
      try { doc?.documentElement?.style?.removeProperty?.('--v4-reading-scale'); } catch {}
      ra(doc?.documentElement, SCALE_ATTR);
    }

    applyScaleToRoot(readingScale); setupListeners(); ensureStyle();
    return { sync, toggle, open, close, reposition, setReadingScale, destroy, getDebugState: () => ({ open: isOpen, polarity, readingScale, ...readLiveFlags() }) };
  }

  mods.createQuickSettingsController = createQuickSettingsController;
})(typeof window !== 'undefined' ? window : globalThis);
