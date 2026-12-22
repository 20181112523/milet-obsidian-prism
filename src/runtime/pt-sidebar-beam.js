// Milet Obsidian Prism -- Ported Sidebar Running Conversation Beam (src/runtime/pt-sidebar-beam.js)
// Isolated CSS/attributes (data-milet-sb-*). Default off (0 B CSS / 0 observers).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const STYLE_ID = 'milet-pt-sidebar-beam-css';
  const LAYER_ATTR = 'data-milet-sb-layer';
  const RUN_ATTR = 'data-milet-sb-running';
  const STATE_ATTR = 'data-milet-sb-state';
  const SPIN_ATTR = 'data-milet-sb-spinner';
  const ROOT_STYLE = 'data-milet-sb-style';
  const ROOT_PAL = 'data-milet-sb-palette';
  const ROOT_HIDE = 'data-milet-sb-hide-spinner';
  const SPEED_VAR = '--milet-sb-beam-speed';
  const STYLES = new Set(['sweep', 'pulse-inner', 'pulse-outside']);
  const NO_TR = [
    ['translate', 'no'], ['data-no-translate', 'true'], ['data-ag-localization-skip', 'true'],
    ['data-agy-no-translate', 'true'], ['data-antigravity-zh-skip', '1'],
    ['data-ag-no-i18n', '1'], ['data-agi18n-ignore', 'true'], ['data-ag-owned', '1'],
  ];

  const PALETTE_DEFS = {
    gemini: ['#4285F4', '#9B72CB', '#EB4335', '#FA8C33', '#FABC05', '#34A853'],
    aurora: ['#29E09E', '#26BDFA', '#7561FA', '#DB70FA'],
    colorful: ['#33D170', '#2E94F2', '#AD57F2', '#FA57A3', '#FA9E38'],
    neon: ['#00D6FA', '#4766FF', '#D133FA', '#FA3394'],
    accent: ['var(--primary,#4285F4)', 'color-mix(in srgb,var(--primary,#4285F4) 72%,white)', 'var(--primary,#4285F4)'],
  };

  const expandStops = (colors) => {
    const list = Array.isArray(colors) && colors.length ? colors : PALETTE_DEFS.gemini;
    if (list.length === 1) return Array.from({ length: 6 }, () => list[0]);
    return Array.from({ length: 6 }, (_, i) => {
      const pos = (i * (list.length - 1)) / 5;
      const lo = Math.floor(pos), hi = Math.min(list.length - 1, lo + 1), frac = pos - lo;
      if (lo === hi || frac < 0.001) return list[lo];
      if (frac > 0.999) return list[hi];
      const p = Math.round(frac * 100);
      return `color-mix(in srgb,${list[lo]} ${100 - p}%,${list[hi]} ${p}%)`;
    });
  };

  const buildCss = () => {
    const palRules = Object.entries(PALETTE_DEFS).map(([k, cs]) =>
      `html[${ROOT_PAL}="${k}"] [${RUN_ATTR}="true"]{${expandStops(cs).map((c, i) => `--msb-s${i}:${c}`).join(';')}}`
    ).join('\n');
    return `${palRules}
html[${ROOT_PAL}] [${RUN_ATTR}="true"][${STATE_ATTR}="waiting"],[${STATE_ATTR}="waiting"]{--msb-s0:#D97706;--msb-s1:#F59E0B;--msb-s2:#FCD34D;--msb-s3:#FCD34D;--msb-s4:#F59E0B;--msb-s5:#D97706}
@keyframes msb-sweep{0%{transform:translate3d(-56%,0,0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translate3d(104%,0,0);opacity:0}}
@keyframes msb-hue{0%{filter:hue-rotate(0deg)}100%{filter:hue-rotate(360deg)}}
@keyframes msb-p1{0%{transform:translate3d(-36%,-44%,0) scale(.78,.86);opacity:.08}24%{transform:translate3d(-8%,-46%,0) scale(1.2,1.1);opacity:.94}52%{transform:translate3d(26%,-40%,0) scale(.96,.94);opacity:.44}74%{transform:translate3d(12%,42%,0) scale(.76,.85);opacity:.06}100%{transform:translate3d(-36%,-44%,0) scale(.78,.86);opacity:.08}}
@keyframes msb-p2{0%{transform:translate3d(38%,44%,0) scale(.76,.86);opacity:.07}28%{transform:translate3d(12%,46%,0) scale(1.22,1.12);opacity:.96}58%{transform:translate3d(-28%,42%,0) scale(1.02,.96);opacity:.48}80%{transform:translate3d(-12%,-42%,0) scale(.75,.85);opacity:.06}100%{transform:translate3d(38%,44%,0) scale(.76,.86);opacity:.07}}
@keyframes msb-p3{0%{transform:translate3d(44%,-26%,0) scale(.78,.88);opacity:.06}22%{transform:translate3d(32%,-44%,0) scale(1.16,1.08);opacity:.92}46%{transform:translate3d(42%,32%,0) scale(.88,.94);opacity:.22}68%{transform:translate3d(-34%,44%,0) scale(1.18,1.1);opacity:.88}88%{transform:translate3d(-44%,-22%,0) scale(.8,.86);opacity:.12}100%{transform:translate3d(44%,-26%,0) scale(.78,.88);opacity:.06}}
[${RUN_ATTR}="true"]{position:relative;isolation:isolate;border-radius:8px}
.msb-layer{position:absolute;inset:0;border-radius:inherit;pointer-events:none;overflow:hidden;z-index:20}
.msb-glow{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none}
.msb-border{position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;overflow:hidden;background:transparent;-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.msb-fade{position:absolute;inset:0;pointer-events:none;-webkit-mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.42) 5%,#000 13%,#000 87%,rgba(0,0,0,.42) 95%,transparent 100%);mask-image:linear-gradient(90deg,transparent 0%,rgba(0,0,0,.42) 5%,#000 13%,#000 87%,rgba(0,0,0,.42) 95%,transparent 100%)}
.msb-slide{position:absolute;inset:0;pointer-events:none;transform:translate3d(22%,0,0);opacity:.88;will-change:transform,opacity;animation:msb-sweep calc(2.8s / var(${SPEED_VAR},1)) linear infinite}
.msb-plume,.msb-edge{position:absolute;left:0;background:linear-gradient(90deg,transparent 0%,var(--msb-s0) 12%,var(--msb-s1) 28%,var(--msb-s2) 44%,var(--msb-s3) 60%,var(--msb-s4) 76%,var(--msb-s5) 88%,transparent 100%)}
.msb-plume{bottom:-9px;width:52%;min-width:96px;max-width:152px;height:18px;filter:blur(9px);opacity:.36}
.msb-edge{bottom:-1.5px;width:56%;min-width:104px;max-width:160px;height:4px;filter:blur(.45px);opacity:.95}
.msb-p1,.msb-p2,.msb-p3{display:none}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] .msb-slide,html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-slide{transform:none;opacity:1;animation:msb-hue calc(10s / var(${SPEED_VAR},1)) linear infinite;will-change:filter}
html[${ROOT_STYLE}="pulse-inner"][${ROOT_PAL}="accent"] [${RUN_ATTR}="true"] .msb-slide,html[${ROOT_STYLE}="pulse-outside"][${ROOT_PAL}="accent"] [${RUN_ATTR}="true"] .msb-slide,html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"][${STATE_ATTR}="waiting"] .msb-slide,html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"][${STATE_ATTR}="waiting"] .msb-slide{animation:none;filter:none}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] .msb-border .msb-fade,html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-border .msb-fade{-webkit-mask-image:none;mask-image:none}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] .msb-edge,html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-edge{inset:0;width:auto;min-width:0;max-width:none;height:auto;background:none;filter:saturate(1.3) brightness(1.08);opacity:.96}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] :is(.msb-p1,.msb-p2,.msb-p3),html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] :is(.msb-p1,.msb-p2,.msb-p3){display:block;position:absolute;inset:0;pointer-events:none;background:var(--msb-spot);will-change:transform,opacity}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] .msb-p1,html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-p1{--msb-spot:radial-gradient(ellipse 32% 64% at 50% 50%,var(--msb-s0) 0%,color-mix(in srgb,var(--msb-s1) 46%,transparent) 42%,transparent 74%);animation:msb-p1 calc(4.1s / var(${SPEED_VAR},1)) ease-in-out infinite}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] .msb-p2,html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-p2{--msb-spot:radial-gradient(ellipse 34% 64% at 50% 50%,var(--msb-s2) 0%,color-mix(in srgb,var(--msb-s3) 46%,transparent) 42%,transparent 74%);animation:msb-p2 calc(5.7s / var(${SPEED_VAR},1)) ease-in-out calc(-1.9s / var(${SPEED_VAR},1)) infinite}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] .msb-p3,html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-p3{--msb-spot:radial-gradient(ellipse 30% 66% at 50% 50%,var(--msb-s4) 0%,color-mix(in srgb,var(--msb-s5) 46%,transparent) 42%,transparent 74%);animation:msb-p3 calc(7.3s / var(${SPEED_VAR},1)) ease-in-out calc(-3.8s / var(${SPEED_VAR},1)) infinite}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] .msb-glow .msb-fade{-webkit-mask-image:linear-gradient(to bottom,#fff 0%,transparent 10px,transparent calc(100% - 10px),#fff 100%),linear-gradient(to right,#fff 0%,transparent 16px,transparent calc(100% - 16px),#fff 100%);mask-image:linear-gradient(to bottom,#fff 0%,transparent 10px,transparent calc(100% - 10px),#fff 100%),linear-gradient(to right,#fff 0%,transparent 16px,transparent calc(100% - 16px),#fff 100%);mask-composite:add}
html[${ROOT_STYLE}="pulse-inner"] [${RUN_ATTR}="true"] .msb-plume{inset:0;width:auto;min-width:0;max-width:none;height:auto;background:none;filter:blur(7px) saturate(1.25);opacity:.36}
html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"]{overflow:visible!important}
html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-layer{overflow:visible;z-index:auto}
html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-border{z-index:20}
html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-glow{inset:-4px -3px;padding:4px 3px;border-radius:11px/12px;overflow:visible;z-index:-1;-webkit-mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#fff 0 0) content-box,linear-gradient(#fff 0 0);mask-composite:exclude}
html[${ROOT_STYLE}="pulse-outside"] [${RUN_ATTR}="true"] .msb-plume{inset:4px 3px;width:auto;min-width:0;max-width:none;height:auto;background:none;overflow:visible;filter:blur(5px) saturate(1.25);opacity:.5}
html[${ROOT_HIDE}="true"] [${RUN_ATTR}="true"] [${SPIN_ATTR}="true"]{display:none!important}`;
  };

  const isOn = (v) => v === 'on' || v === true;
  const markOwned = (el) => { if (el?.setAttribute) for (let i = 0; i < NO_TR.length; i++) el.setAttribute(NO_TR[i][0], NO_TR[i][1]); return el; };
  const clampPct = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.max(25, Math.min(200, Math.round(n))) : 100; };
  const normStyle = (v) => { const s = String(v || '').trim().toLowerCase(); return STYLES.has(s) ? s : 'sweep'; };
  const normPal = (choice, composerPal) => {
    const s = String(choice || 'sync').trim().toLowerCase();
    if (s === 'sync') { const c = String(composerPal || 'gemini').trim().toLowerCase(); return PALETTE_DEFS[c] ? c : 'gemini'; }
    return PALETTE_DEFS[s] ? s : 'gemini';
  };

  function createPtSidebarBeamController(opts = {}) {
    const win = opts.win || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || win?.document || (typeof document !== 'undefined' ? document : null);
    let enabled = isOn(opts.ptSidebarBeam);
    let style = normStyle(opts.ptSidebarBeamStyle);
    let palChoice = String(opts.ptSidebarBeamPalette || 'sync');
    let composerPal = String(opts.ptComposerBeamPalette || 'gemini');
    let speed = clampPct(opts.ptSidebarBeamSpeed);
    let hideSpinner = isOn(opts.ptSidebarHideSpinner);
    let dead = false, mo = null, timer = 0;

    const ensureStyle = () => {
      if (!doc?.createElement || doc.getElementById?.(STYLE_ID)) return;
      const st = markOwned(doc.createElement('style')); st.id = STYLE_ID; st.textContent = buildCss();
      (doc.head || doc.documentElement)?.appendChild?.(st);
    };

    const applyRootAttrs = () => {
      const de = doc?.documentElement; if (!de?.setAttribute) return;
      de.setAttribute(ROOT_STYLE, style);
      de.setAttribute(ROOT_PAL, normPal(palChoice, composerPal));
      de.setAttribute(ROOT_HIDE, hideSpinner ? 'true' : 'false');
      de.style?.setProperty?.(SPEED_VAR, String(speed / 100));
    };

    const clearRootAttrs = () => {
      const de = doc?.documentElement; if (!de?.removeAttribute) return;
      for (const a of [ROOT_STYLE, ROOT_PAL, ROOT_HIDE]) de.removeAttribute(a);
      de.style?.removeProperty?.(SPEED_VAR);
    };

    const mountLayer = (row) => {
      if (row.querySelector?.(`[${LAYER_ATTR}="1"]`)) return;
      const layer = markOwned(doc.createElement('span'));
      layer.className = 'msb-layer';
      layer.setAttribute(LAYER_ATTR, '1');
      const mkPart = (wc, ic) => {
        const w = doc.createElement('span'); w.className = wc;
        const f = doc.createElement('span'); f.className = 'msb-fade';
        const s = doc.createElement('span'); s.className = 'msb-slide';
        const inner = doc.createElement('span'); inner.className = ic;
        for (const sc of ['msb-p1', 'msb-p2', 'msb-p3']) { const p = doc.createElement('span'); p.className = sc; inner.appendChild(p); }
        s.appendChild(inner); f.appendChild(s); w.appendChild(f); return w;
      };
      layer.appendChild(mkPart('msb-glow', 'msb-plume'));
      layer.appendChild(mkPart('msb-border', 'msb-edge'));
      row.appendChild(layer);
    };

    const clearRow = (row) => {
      row.removeAttribute?.(RUN_ATTR);
      row.removeAttribute?.(STATE_ATTR);
      row.querySelectorAll?.(`[${LAYER_ATTR}="1"]`)?.forEach?.((n) => n.remove?.());
      row.querySelectorAll?.(`[${SPIN_ATTR}]`)?.forEach?.((n) => n.removeAttribute?.(SPIN_ATTR));
    };

    const clearAll = () => {
      if (!doc?.querySelectorAll) return;
      doc.querySelectorAll(`[${RUN_ATTR}],[${LAYER_ATTR}]`)?.forEach?.((n) => {
        if (n.hasAttribute?.(LAYER_ATTR)) n.remove?.();
        else clearRow(n);
      });
      doc.querySelectorAll?.(`[${SPIN_ATTR}]`)?.forEach?.((n) => n.removeAttribute?.(SPIN_ATTR));
    };

    const scan = () => {
      if (dead || !enabled || !doc?.querySelectorAll) return;
      const rows = doc.querySelectorAll('.agy-sidebar-row, [data-testid^="conversation-row"], [data-testid^="sidebar-conversation"]');
      const activeSet = new Set();
      for (const row of rows) {
        const spinners = Array.from(row.querySelectorAll?.('.animate-spin, [data-testid="status-loading-spinner"], [data-testid="loading-spinner"], svg.animate-spin') || [])
          .filter((el) => { const near = el.closest?.('.agy-sidebar-row, [data-testid^="conversation-row"], [data-testid^="sidebar-conversation"]'); return !near || near === row; });
        const hasWait = Boolean(row.querySelector?.('[data-testid*="approval" i], [data-testid*="waiting" i], [aria-label*="approval" i], [aria-label*="确认"], [aria-label*="审批"]'));
        const isActive = spinners.length > 0 || hasWait || row.getAttribute?.('data-status') === 'running' || row.getAttribute?.('data-running') === 'true';
        if (!isActive) { if (row.hasAttribute?.(RUN_ATTR)) clearRow(row); continue; }
        activeSet.add(row);
        const state = hasWait ? 'waiting' : 'running';
        if (row.getAttribute?.(RUN_ATTR) !== 'true') row.setAttribute?.(RUN_ATTR, 'true');
        if (row.getAttribute?.(STATE_ATTR) !== state) row.setAttribute?.(STATE_ATTR, state);
        mountLayer(row);
        row.querySelectorAll?.(`[${SPIN_ATTR}]`)?.forEach?.((el) => { if (!spinners.includes(el)) el.removeAttribute?.(SPIN_ATTR); });
        if (hideSpinner) for (const sp of spinners) sp.setAttribute?.(SPIN_ATTR, 'true');
      }
      doc.querySelectorAll?.(`[${RUN_ATTR}="true"]`)?.forEach?.((row) => { if (!activeSet.has(row)) clearRow(row); });
    };

    const scheduleScan = () => {
      if (dead || !enabled || timer) return;
      timer = setTimeout(() => { timer = 0; scan(); }, 180);
    };

    const startObserver = () => {
      if (mo || !doc?.body || typeof win.MutationObserver !== 'function') return;
      mo = new win.MutationObserver(scheduleScan);
      try { mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'data-status', 'data-running'] }); } catch {}
    };

    const stopObserver = () => {
      if (timer) { try { clearTimeout(timer); } catch {} timer = 0; }
      if (mo) { try { mo.disconnect(); } catch {} mo = null; }
    };

    function sync(cfg) {
      if (dead) return;
      if (cfg && typeof cfg === 'object') {
        if ('ptSidebarBeam' in cfg) enabled = isOn(cfg.ptSidebarBeam);
        if ('ptSidebarBeamStyle' in cfg) style = normStyle(cfg.ptSidebarBeamStyle);
        if ('ptSidebarBeamPalette' in cfg) palChoice = String(cfg.ptSidebarBeamPalette || 'sync');
        if ('ptComposerBeamPalette' in cfg) composerPal = String(cfg.ptComposerBeamPalette || 'gemini');
        if ('ptSidebarBeamSpeed' in cfg) speed = clampPct(cfg.ptSidebarBeamSpeed);
        if ('ptSidebarHideSpinner' in cfg) hideSpinner = isOn(cfg.ptSidebarHideSpinner);
      }
      if (!enabled) { stopObserver(); clearAll(); clearRootAttrs(); try { doc?.getElementById?.(STYLE_ID)?.remove?.(); } catch {} return; }
      ensureStyle(); applyRootAttrs(); startObserver(); scan();
    }

    function destroy() {
      if (dead) return;
      dead = true; enabled = false; stopObserver(); clearAll(); clearRootAttrs();
      try { doc?.getElementById?.(STYLE_ID)?.remove?.(); } catch {}
    }

    if (doc && enabled) { ensureStyle(); applyRootAttrs(); startObserver(); scan(); }
    return {
      sync, destroy,
      isEnabled: () => !dead && enabled,
      getDebugState: () => ({ destroyed: dead, enabled, style, palette: normPal(palChoice, composerPal), speed, hideSpinner }),
    };
  }

  try { G.__agPrismPtSidebarBeam?.destroy?.(); } catch {}
  const api = { createPtSidebarBeamController };
  G.__agPrismPtSidebarBeam = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismPtSidebarBeam = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
