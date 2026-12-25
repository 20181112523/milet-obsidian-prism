// Milet Obsidian Prism -- PowerTools-style Bottom Status Bar (src/runtime/pt-status-bar.js)
// Default off (0 B DOM / 0 observers / 0 timers). Isolated data-milet-pt-bar attrs. Popovers in pt-status-popovers.js.
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const BAR_ATTR = 'data-milet-pt-bar', PORTAL_ATTR = 'data-milet-pt-portal', CID_A = 'data-cascade-id';
  const FT_SEL = '.agy-composer-footer,[data-testid="input-box-bottom-toolbar"]';
  const MS_SEL = '[data-testid="model-selector-trigger"]', IB_SEL = '[data-testid="agent-input-box"]', CV_SEL = '[data-testid="conversation-view"]';
  const HA_SEL = '.agy-home,aside,[data-testid="conversation-list-sidebar"],[data-testid="conversation-row-sidebar"],[hidden],[inert]';
  const ED_SEL = '[data-lexical-editor="true"],[contenteditable="true"],textarea';
  const NO_TR = 'translate:no|data-no-translate:true|data-ag-localization-skip:true|data-agy-no-translate:true|data-antigravity-zh-skip:1|data-ag-no-i18n:1|data-agi18n-ignore:true|data-ag-owned:1'.split('|').map((s) => s.split(':'));

  const CSS_VARS = '--fg:var(--foreground,#eef1f7);--mu:var(--muted-foreground,#94a0b6);--bg:var(--popover,var(--card,#18181b));--s:var(--secondary,#94a3b824);--b:var(--border,#27272a);--ac:var(--primary,#3186ff);--ok:var(--success,#10b981);--wn:var(--warning,#f59e0b);--er:var(--error,#ef4444);font-family:var(--font-sans,Inter,system-ui,-apple-system,"Segoe UI",sans-serif);font-size:var(--text-sm,14px);line-height:var(--text-sm--line-height,1.4);color:var(--fg);user-select:none';
  const CSS_LIGHT = ':host([data-pt-light="1"]){--fg:var(--foreground,#0f172a);--bg:var(--popover,var(--card,#ffffff));--b:var(--border,#e4e4e7)}';
  const CSS = `:host{all:initial;position:relative;display:inline-flex;align-items:center;flex:0 0 auto;min-width:0;margin-left:2px;margin-right:0;overflow:visible;${CSS_VARS};z-index:36}:host([hidden]),.pt-t[hidden]{display:none!important}${CSS_LIGHT}.pb{display:inline-flex;align-items:center;gap:2px;font-variant-numeric:tabular-nums}.pt-t{appearance:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;height:28px;padding:0 7px;border:0;border-radius:7px;background:0;color:var(--mu);font:inherit;cursor:pointer;white-space:nowrap;transition:background-color .14s,color .14s}.pt-t:hover,.pt-t[aria-expanded="true"]{background:color-mix(in srgb,var(--fg) 7%,transparent);color:var(--fg)}.pt-t[data-compact="1"]{width:28px;min-width:28px;padding:0;gap:0}.pt-t svg{display:block;flex:0 0 auto}.pt-lbl{white-space:nowrap;font-variant-numeric:tabular-nums}.ps{opacity:.5;font-size:.85em;margin:0 2px}.pt-nd{transform-origin:12px 12.2px;transition:transform 220ms ease-out}`;
  const PORTAL_CSS = `:host{all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483000;${CSS_VARS}}.pp[hidden],.mbd[hidden]{display:none!important}${CSS_LIGHT}.pp{position:fixed;left:0;bottom:52px;pointer-events:auto;width:min(320px,calc(100vw - 24px));max-height:80vh;overflow-y:auto;padding:10px 12px;border-radius:12px;border:1px solid var(--b);background:var(--bg);color:var(--fg);box-shadow:0 12px 32px rgba(0,0,0,.45);font-size:12.5px;line-height:1.4;box-sizing:border-box;font-variant-numeric:tabular-nums}:host([data-pt-light="1"]) .pp{box-shadow:0 12px 28px rgba(15,23,42,.18)}.pps{width:min(288px,calc(100vw - 24px))}.ppq{width:min(268px,calc(100vw - 24px));padding:0}.ppq>.hd{padding:10px 12px 8px;margin:0}.hd{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;font-size:12px;color:var(--mu)}.hdt{font-weight:500;white-space:nowrap}.bdg,.pill,.pill-sq{display:inline-flex;align-items:center;background:var(--s);color:var(--fg);font-size:10.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.bdg,.pill{padding:1px 6px;border-radius:999px}.bdg{max-width:176px}.bdg[data-mm="1"]{color:var(--wn);background:#f59e0b26}.pill-sq{padding:0 4px;border-radius:4px;color:var(--mu);line-height:1.45;flex:0 0 auto}.p-ac{background:color-mix(in srgb,var(--ac) 16%,transparent);color:var(--ac)}.pill-sq.p-ac{padding:0 5px}.hv{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:8px}.hv strong{font-size:14px;font-weight:500}.hv span{font-size:12px;color:var(--mu);white-space:nowrap}.sbar,.cbar{display:flex;gap:1px;border-radius:999px;overflow:hidden;background:var(--s)}.sbar{height:7px;margin-bottom:8px}.cbar{height:6px;gap:2px;margin:2px 0 6px}.sg{height:100%;transition:opacity .14s,filter .14s;cursor:pointer;min-width:0}.sg[data-act="1"]{filter:brightness(1.14)}.sg[data-dim="1"]{opacity:.32}.rows,.sec,.mi{display:flex;flex-direction:column}.rows{gap:1px}.sec{gap:6px}.mi{gap:3px}.rw{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:3.5px 6px;margin:0 -6px;border-radius:6px;transition:background-color .12s,opacity .14s;font-size:12px}.rw:hover,.rw[data-act="1"]{background:color-mix(in srgb,var(--fg) 6%,transparent)}.rw[data-dim="1"]{opacity:.46}.rw-exp{appearance:none;width:calc(100% + 12px);border:0;background:0;color:inherit;font:inherit;font-size:12px;text-align:left;cursor:pointer}.rw-exp .chv{width:12px;height:12px;color:var(--mu);opacity:.72;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto;transition:transform 140ms ease,opacity 140ms ease}.rw-exp:hover .chv,.rw-exp[aria-expanded="true"] .chv{opacity:1;color:var(--fg)}.rw-exp[aria-expanded="true"] .chv{transform:rotate(90deg)}.ctx-kids{display:flex;flex-direction:column;gap:2px;margin:1px 0 4px 4px;padding-left:14px;border-left:1px solid color-mix(in srgb,var(--b) 85%,transparent)}.ctx-kid{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:2px 0;font-size:11.5px;color:var(--mu)}.ctx-kid .rl{color:var(--mu);flex:1;min-width:0}.mr{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12px}.mb{display:flex;align-items:center;gap:8px}.tr{flex:1;height:4px;border-radius:999px;background:var(--s);overflow:hidden}.fi{height:100%;border-radius:999px}.rl{display:inline-flex;align-items:center;gap:7px;min-width:0;color:var(--fg)}.rl span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pt-sw{width:10px;height:10px;border-radius:2.5px;flex:0 0 auto}.swf{background:var(--s);box-shadow:inset 0 0 0 1px var(--b)}.dt,.dt2{border-radius:999px;flex:0 0 auto}.dt{width:8px;height:8px}.dt2{width:6px;height:6px}.ln{width:10px;height:2px;border-radius:2px;flex:0 0 auto}.rr{display:inline-flex;align-items:baseline;gap:8px;white-space:nowrap}.tk{color:var(--mu);font-size:11.5px}.pcc{color:var(--fg);font-size:11.5px;min-width:3.4em;text-align:right}.dv{height:1px;background:var(--b);margin:7px 0}.spc{margin:6px 0;padding:8px 10px 7px;border-radius:8px;border:1px solid var(--b);background:color-mix(in srgb,var(--s) 45%,transparent);display:flex;flex-direction:column;gap:4px}.sph,.lgd{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--mu)}.sp-det{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:18px;padding-top:4px;margin-top:2px;border-top:1px solid color-mix(in srgb,var(--b) 75%,transparent);font-size:11px;color:var(--mu)}.sp-dl{display:inline-flex;align-items:center;gap:8px;min-width:0;overflow:hidden}.sp-tag{display:inline-flex;align-items:center;padding:0 4px;border-radius:4px;background:color-mix(in srgb,var(--fg) 7%,transparent);color:var(--fg);font-size:11px;white-space:nowrap}.pt-kv{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:3px 2px;font-size:12px}.pt-kv span{color:var(--mu)}.pt-kv strong{font-weight:500;color:var(--fg);white-space:nowrap}.pt-kv strong[data-w="1"]{color:var(--wn)}.pt-kv strong[data-w="2"]{color:var(--er)}.mbtn{appearance:none;width:100%;display:flex;align-items:center;justify-content:flex-start;gap:4px;padding:5px 2px 3px;border:0;background:0;color:var(--fg);font:inherit;font-size:12.5px;font-weight:500;cursor:pointer}.mbtn:hover{opacity:.88}.chv{display:inline-flex;transition:transform 140ms ease}.mbtn[aria-expanded="true"] .chv{transform:rotate(90deg)}.mbd{padding-left:6px}.sub-hd-row{display:flex;align-items:center;justify-content:space-between;gap:8px}.sub-hd{display:flex;align-items:center;gap:6px;height:18px;font-size:12px;color:var(--mu);line-height:1}.sub-hd svg{flex:0 0 auto;opacity:.85}.sub-hd .cnt{display:inline-flex;align-items:center;justify-content:center;min-width:16px;height:16px;padding:0 4px;border-radius:999px;background:var(--s);color:var(--fg);font-size:10.5px;line-height:1}.sub-tgl{appearance:none;display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border:0;border-radius:5px;background:0;color:var(--mu);font:inherit;font-size:11.5px;cursor:pointer;white-space:nowrap;transition:background-color .12s,color .12s}.sub-tgl:hover{background:color-mix(in srgb,var(--fg) 7%,transparent);color:var(--fg)}.sub-tgl .chv{width:11px;height:11px;display:inline-flex;align-items:center;justify-content:center;transition:transform 140ms ease}.sub-tgl[aria-expanded="true"] .chv{transform:rotate(90deg)}.sub-list{display:flex;flex-direction:column;gap:8px;max-height:192px;overflow-y:auto;padding-right:2px}.sub-btn{appearance:none;width:100%;display:flex;flex-direction:column;gap:4px;padding:4px 6px;margin:0;border:0;border-radius:6px;background:0;color:inherit;font:inherit;text-align:left;cursor:pointer;transition:background-color .12s;box-sizing:border-box}.sub-btn:hover{background:color-mix(in srgb,var(--s) 70%,transparent)}.sub-rt{margin-left:4px;padding-left:4px;border-left:1px solid color-mix(in srgb,currentColor 22%,transparent);font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:9.5px;opacity:.78}.sub-meta{display:flex;align-items:center;flex-wrap:wrap;gap:2px 10px;font-size:11px;color:var(--mu)}.bsm{appearance:none;display:inline-flex;align-items:center;height:24px;padding:0 9px;border-radius:6px;border:1px solid var(--b);background:var(--s);color:inherit;font:inherit;font-size:12px;cursor:pointer}.bsm:hover{background:color-mix(in srgb,var(--ac) 18%,transparent)}.ib{appearance:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:5px;background:0;color:var(--mu);cursor:pointer}.ib:hover{background:color-mix(in srgb,var(--fg) 8%,transparent);color:var(--fg)}.qg{border-top:1px solid color-mix(in srgb,var(--b) 65%,transparent);padding:10px 12px;display:flex;flex-direction:column;gap:8px}.qgh{display:flex;align-items:center;gap:6px;font-size:13px}.qr{display:flex;flex-direction:column;gap:4px}.qm{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:var(--mu)}.qmr{display:inline-flex;align-items:center;gap:8px}.qrs{font-size:11px;opacity:.86}.qm strong{font-size:12px;font-weight:600;min-width:2.6em;text-align:right}.qtr{position:relative;width:100%;height:6px;border-radius:999px;background:color-mix(in srgb,var(--fg) 11%,transparent)}.qf{height:100%;border-radius:999px;transition:width .2s ease}.qtk{position:absolute;top:-1.5px;bottom:-1.5px;width:1.5px;border-radius:1px;transform:translateX(-50%);background:color-mix(in srgb,var(--fg) 55%,transparent)}.pc2{display:flex;flex-direction:column;gap:2px;padding-top:2px;font-size:11px;color:var(--mu)}.pr{display:flex;align-items:center;justify-content:space-between;gap:8px}.mu{color:var(--mu);font-size:12px}.ft{border-top:1px solid color-mix(in srgb,var(--b) 65%,transparent);padding:8px 12px;font-size:11px;color:var(--mu)}`;

  const isFn = (v) => typeof v === 'function', isN = (v) => typeof v === 'number' && Number.isFinite(v);
  const mx = Math.max, mn = Math.min, rd = Math.round, cp = (v, a, b) => mx(a, mn(b, v));
  const ga = (e, k) => e?.getAttribute?.(k), sa = (e, k, v) => e?.setAttribute?.(k, String(v)), ra = (e, k) => e?.removeAttribute?.(k);
  const on = (e, t, f, o) => { e?.addEventListener?.(t, f, o); return () => e?.removeEventListener?.(t, f, o); };
  const isOn = (v, d = false) => (v === true || v === 'on' || v === 'true' ? true : v === false || v === 'off' || v === 'false' ? false : d);
  const markOwned = (el) => { if (isFn(el?.setAttribute)) for (const [k, v] of NO_TR) el.setAttribute(k, v); return el; };
  const clr = (el) => { while (el?.firstChild) el.firstChild.remove(); };
  const getPopMod = () => G.__agPrismPtStatusPopovers || (typeof window !== 'undefined' ? window.__agPrismPtStatusPopovers : null) || (typeof require === 'function' ? require('./pt-status-popovers.js') : null);
  const qWin = (b, skin) => (skin?.qWin ? skin.qWin(b) : (!b || typeof b !== 'object' || b.available === false || b.disabled ? null : (() => { const t = b.resetAt ?? b.resetTime, ms = typeof t === 'number' ? (t > 1e11 ? t : t * 1e3) : Date.parse(t || ''); if (b.expired || (isN(ms) && ms <= Date.now())) return { r: 1, t }; const n = +(b.remaining ?? b.remainingFraction); return isN(n) ? { r: cp(n, 0, 1), t } : null; })()));
  const mk = (d, t, a, k) => {
    const n = d.createElement(t);
    if (a) for (const p in a) { const v = a[p]; if (v != null) { if (p === 'text') n.textContent = '' + v; else if (p === 'cls') n.className = '' + v; else if (p === 'hidden') n.hidden = !!v; else if (p === 'style' && typeof v === 'object') Object.assign(n.style, v); else sa(n, p, v); } }
    if (k) for (const c of k) if (c) n.appendChild(c);
    return n;
  };
  const mkS = (d, t, a, k) => {
    const n = isFn(d.createElementNS) ? d.createElementNS('http://www.w3.org/2000/svg', t) : d.createElement(t);
    if (a) for (const p in a) if (a[p] != null) sa(n, p === 'cls' ? 'class' : p, a[p]);
    if (k) for (const c of k) if (c) n.appendChild(c);
    return n;
  };

  let activeCtl = null;

  function createPtStatusBarController(opts = {}) {
    const win = opts.win || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || win?.document || (typeof document !== 'undefined' ? document : null);
    let enabled = opts.telemetryModule !== 'off' && opts.telemetryModule !== false && opts.telemetryBarStyle === 'powertools';
    let showCtx = isOn(opts.ptBarContextRing, true), showSpd = isOn(opts.ptBarSpeedStats, true), showQta = isOn(opts.ptBarQuotaRing, true);
    let muted = opts.ptBarIndicatorTone === 'muted', compact = isOn(opts.ptBarCompact, false), lang = opts.language || opts.lang || 'auto';
    let dead = false, mo = null, docClickOff = null, scanTm = 0, lastSnap = null, portalHost = null, portalSr = null;
    const bars = new Map(), tpsHistory = new Map(), catDetailCache = new Map();
    const saveCatCache = (cid, uT, cats) => {
      if (!cid || !Array.isArray(cats) || !cats.some((c) => c?.children?.length)) return;
      catDetailCache.delete(cid); catDetailCache.set(cid, { usedTokens: uT, cats });
      if (catDetailCache.size > 32) catDetailCache.delete(catDetailCache.keys().next().value);
    };
    const ensurePortal = () => {
      if (portalHost && portalHost.isConnected !== false && portalSr) return portalSr;
      if (!doc?.body || !isFn(doc.createElement)) return null;
      const h = markOwned(mk(doc, 'div', { [PORTAL_ATTR]: '1' }));
      if (!isFn(h.attachShadow)) return null;
      const sr = h.attachShadow({ mode: 'open' });
      sr.appendChild(mk(doc, 'style', { text: PORTAL_CSS + (getPopMod()?.SCROLL_CSS || '') }));
      doc.body.appendChild(h);
      portalHost = h; portalSr = sr;
      return sr;
    };
    const removePortal = () => {
      try { portalHost?.remove?.(); } catch {}
      try { doc?.querySelectorAll?.(`[${PORTAL_ATTR}]`)?.forEach?.((n) => n.remove?.()); } catch {}
      portalHost = null; portalSr = null;
    };
    const positionPop = (inst, key) => {
      const pop = inst?.pops?.[key], trg = inst?.trgs?.[key];
      if (!pop || !trg?.getBoundingClientRect) return;
      const vw = win?.innerWidth || 1280, vh = win?.innerHeight || 720;
      const br = trg.getBoundingClientRect(), pr = pop.getBoundingClientRect?.();
      const pw = (pr && pr.width > 0 ? pr.width : (key === 'spd' ? 288 : key === 'qta' ? 268 : 320));
      pop.style.bottom = `${mx(8, rd(vh - (br.top ?? vh - 42) + 10))}px`;
      pop.style.left = `${rd(cp(br.left ?? 8, 8, mx(8, vw - pw - 8)))}px`;
    };

    const getLang = () => { const a = ga(doc?.documentElement, 'data-ag-cs-lang'); return a && a !== 'auto' ? a : (lang && lang !== 'auto' ? lang : (win?.navigator?.language || 'zh-CN')); };
    const skinOf = () => win?.__agPrismCapsuleSkin || G.__agPrismCapsuleSkin || null;
    const isVis = (n) => {
      if (!n || n.isConnected === false || n.hidden || n.closest?.(HA_SEL)) return false;
      for (let x = n, i = 0; x && i < 12; x = x.parentElement, i++) if (x.style?.display === 'none' || x.style?.visibility === 'hidden' || ga(x, 'aria-hidden') === 'true') return false;
      return true;
    };
    const findAnchors = () => {
      if (!doc || !isFn(doc.querySelectorAll)) return [];
      const out = [], seen = new Set(), bm = new Map();
      for (const ms of doc.querySelectorAll(MS_SEL)) {
        if (!isVis(ms)) continue;
        let a = ms;
        if (isFn(win?.getComputedStyle)) while (a.parentElement && !/flex/.test(win.getComputedStyle(a.parentElement)?.display || '')) a = a.parentElement;
        const p = a.parentElement;
        if (!p || seen.has(p)) continue;
        const bx = ms.closest?.(IB_SEL);
        if (bx) { if (bm.has(bx)) continue; bm.set(bx, p); }
        seen.add(p); out.push({ key: p, parent: p, after: a, ft: ms.closest?.(FT_SEL) || p });
      }
      if (!out.length) {
        for (const ft of doc.querySelectorAll(FT_SEL)) {
          if (seen.has(ft) || !isVis(ft)) continue;
          const bx = ft.closest?.(IB_SEL);
          if (bx) { if (bm.has(bx)) continue; bm.set(bx, ft); }
          seen.add(ft); out.push({ key: ft, parent: ft, after: null, ft });
        }
      }
      return out;
    };
    const insertBar = (spec, host) => {
      const p = spec.parent;
      if (spec.after && isFn(p.insertBefore)) {
        const nx = spec.after.nextSibling || null;
        if (nx !== host) p.insertBefore(host, nx);
        return;
      }
      const k = p.children || [];
      if (/\bagy-composer-footer\b/.test(String(p.className || '')) && k.length >= 2 && isFn(p.insertBefore) && k[k.length - 1] !== host) p.insertBefore(host, k[k.length - 1]);
      else p.appendChild(host);
    };
    const toneColor = (t, v) => muted || v == null ? '' : t === 'ctx' ? (v >= 95 ? 'var(--er)' : v >= 80 ? 'var(--wn)' : '') : t === 'spd' ? (v >= 60 ? 'var(--ok)' : v < 25 ? 'var(--wn)' : '') : (v < 20 ? 'var(--er)' : v < 50 ? 'var(--wn)' : 'var(--ok)');
    const clrTm = (inst) => { if (inst.hvO) { clearTimeout(inst.hvO); inst.hvO = 0; } if (inst.hvC) { clearTimeout(inst.hvC); inst.hvC = 0; } };
    const closePop = (inst) => {
      if (!inst) return;
      clrTm(inst); inst.openKey = ''; inst.pinned = false; inst.subOpen = false; inst.catLoading = '';
      inst.expCats?.clear?.();
      for (const p of Object.values(inst.pops)) p.hidden = true;
      for (const b of Object.values(inst.trgs)) sa(b, 'aria-expanded', 'false');
    };
    const openPop = (inst, key, pin) => {
      if (!inst?.pops[key]) return;
      for (const o of bars.values()) if (o !== inst) closePop(o);
      clrTm(inst);
      ga(doc?.documentElement, 'data-ag-cs-theme') === 'light' ? sa(portalHost, 'data-pt-light', '1') : ra(portalHost, 'data-pt-light');
      for (const [k, p] of Object.entries(inst.pops)) p.hidden = k !== key;
      for (const [k, b] of Object.entries(inst.trgs)) sa(b, 'aria-expanded', k === key ? 'true' : 'false');
      inst.openKey = key; inst.pinned = !!pin; paintPop(inst, key);
      if (!inst.snap && !lastSnap) try { win?.__agPrismTelemetry?.refresh?.({ poll: true }); } catch {}
      positionPop(inst, key);
    };
    const runCompact = () => {
      const ed = doc?.querySelector?.(ED_SEL);
      if (ed) try { ed.focus?.(); if (/TEXT|INP/.test(ed.tagName)) { ed.value = '/compact'; ed.dispatchEvent?.(new (win.Event || Event)('input', { bubbles: true })); } else doc.execCommand?.('insertText', false, '/compact'); } catch {}
      try { win.navigator?.clipboard?.writeText?.('/compact'); } catch {}
    };

    const resolveData = (inst) => {
      const sn = inst.snap || lastSnap || win?.__agPrismTelemetry?.getLatestSnapshot?.() || {}, sp = sn.speed || {}, ctx = sp.context || {}, ca = sp.cache || {}, tk = sp.tokens || {}, tu = sp.taskUsage || {};
      const nN = (v) => (isN(v) ? v : null), nP = (v) => (isN(v) && v > 0 ? v : null), okS = (v) => (typeof v === 'string' && (v = v.trim()) && v !== '—' ? v : '');
      const mT = nP(ctx.maxTokens), usedT = nN(ctx.usedTokens), uf = isN(ctx.usedFraction) ? cp(ctx.usedFraction, 0, 1) : (usedT != null && mT ? cp(usedT / mT, 0, 1) : null);
      const uT = usedT ?? (uf != null && mT ? rd(uf * mT) : null), pc = uf != null ? rd(uf * 100) : null;
      const lP = nP(sp.latestTps), aP = nP(sp.tps) ?? nP(sp.sessionTps), pk = nP(sp.peakTps), lv = lP ?? aP;
      const tt = nN(sp.latestTtftSeconds) ?? nN(sp.ttftSeconds), aF = nN(sp.sessionTtftSeconds) ?? tt;
      const lc = nN(sp.latestCacheRate) ?? nN(ca.latestHitRate), ac = nN(sp.avgCacheRate) ?? nN(ca.hitRate) ?? nN(sp.cacheHitRate);
      const cw = ca.latestBreak ? ((lc ?? ac) != null && (lc ?? ac) < 0.45 ? 2 : 1) : 0;
      const tT = tk.totalTokens ?? tu.tokens?.totalTokens ?? ca.totalTokens ?? sp.totalTokens ?? uT;
      const sb = +(tu.subagents || (Array.isArray(sp.subagentItems) ? sp.subagentItems.length : 0)), sT = +(tu.subagentTokens || tu.delegated?.totalTokens || 0);
      const rm = okS(ctx.routedModel) || okS(sp.routedModel), sm = okS(ctx.selectedModel) || okS(sp.selectedModel), me = okS(ctx.modelEnum) || okS(sp.modelEnum);
      const mm = ctx.routeMismatch === true || sp.routeMismatch === true, md = okS(ctx.model) || okS(sp.model) || rm || sm || '';
      const sk = skinOf(), gs = Array.isArray(sn.groups) ? sn.groups : [], ag = sk?.resolveQuotaGroup ? sk.resolveQuotaGroup(gs, md, win) : (gs[0] || null);
      const w5 = qWin(ag?.windows?.['5h'] || ag?.fiveHour, sk), wW = qWin(ag?.windows?.weekly || ag?.weekly, sk);
      const rn = nP(sp.rounds) || 0, snN = nP(sp.steps) || 0, rq = nN(sp.requests);
      const tc = sp.counts && typeof sp.counts === 'object' ? (nN(sp.counts.toolCalls) ?? nN(sp.counts.tools)) : null;
      const cm = nN(ctx.compactedCount) ?? nN(ctx.compactions) ?? (ctx.compacted ? 1 : 0);
      const sC = nN(ca.latestCachedTokens), sN = isN(ca.latestInputTokens) ? mx(0, ca.latestInputTokens - (sC || 0) - (nN(ca.latestCacheWriteTokens) || 0)) : null;
      const hk = inst.cid || sp.conversationId || '__default__', mk0 = ctx.sampledAt || sp.savedAt || (rn ? `r${rn}` : '');
      let sr = [];
      if (Array.isArray(sp.recentSamples) && sp.recentSamples.length >= 2) sr = sp.recentSamples.map((s) => ({ v: +s.tps || 0, cr: nN(s.cr), out: nN(s.out), ttft: nN(s.ttft) })).filter((x) => x.v > 0).slice(-14);
      else if (Array.isArray(sp.recentTps) && sp.recentTps.length >= 2) sr = sp.recentTps.map((v) => ({ v: isN(v) ? v : +v?.tps || 0, cr: null })).filter((x) => x.v > 0).slice(-14);
      else {
        sr = tpsHistory.get(hk) || [];
        if (nP(lv)) {
          if (!tpsHistory.has(hk)) tpsHistory.set(hk, sr = []);
          const last = sr[sr.length - 1];
          if (!last || (mk0 && last.m !== mk0) || (!mk0 && Math.abs(last.v - lv) > 0.05)) { sr.push({ v: lv, cr: lc != null ? rd(lc * 1000) / 10 : null, m: mk0 }); if (sr.length > 14) sr.shift(); }
        }
      }
      const rawSubs = Array.isArray(sp.subagentItems) ? sp.subagentItems : [];
      const domTitles = (() => {
        const map = new Map();
        const needsDom = rawSubs.some((s) => s && (!s.title || s.title === 'Subagent' || (s.id && s.title.toLowerCase() === String(s.id).slice(0, 8).toLowerCase())));
        if (!needsDom || !isFn(doc?.querySelectorAll)) return map;
        try {
          for (const nd of doc.querySelectorAll('[data-testid="subagent-node"][data-cascade-id]')) {
            const cid = String(ga(nd, CID_A) || '').trim().toLowerCase();
            const line = String(nd.textContent || '').split(/\r?\n/).map((x) => x.trim()).find(Boolean) || '';
            if (cid && line && !map.has(cid)) map.set(cid, line.slice(0, 64));
          }
        } catch {}
        return map;
      })();
      const subs = domTitles.size ? rawSubs.map((s) => {
        if (!s || !s.id) return s;
        const stale = !s.title || s.title === 'Subagent' || s.title.toLowerCase() === String(s.id).slice(0, 8).toLowerCase();
        const dt = stale ? domTitles.get(String(s.id).toLowerCase()) : '';
        return dt ? { ...s, title: dt } : s;
      }) : rawSubs;
      const rawCats = Array.isArray(ctx.categories) ? ctx.categories : null, catCid = inst.cid || sp.conversationId || '', hasAnyKids = !!rawCats?.some((c) => c?.children?.length);
      if (hasAnyKids && catCid) saveCatCache(catCid, uT, rawCats);
      let cats = rawCats;
      if (!hasAnyKids && catCid && catDetailCache.has(catCid)) {
        const cached = catDetailCache.get(catCid);
        if (cached?.cats?.length && (cached.usedTokens === uT || !rawCats)) { const byK = new Map(cached.cats.map((c) => [c.k, c.children])); cats = rawCats ? rawCats.map((c) => (byK.get(c.k)?.length ? { ...c, children: byK.get(c.k) } : c)) : cached.cats; }
      }
      return {
        sp, mT, uT, uf, pc, lP, aP, pk, lv, tt, aF, lc, ac, cw, tT, sb, sT, sCh: nN(tu.cache?.hitRate), cost: nN(sp.costUsd),
        it: nN(tk.inputTokens), ut: nN(tk.uncachedTokens), ct: nN(tk.cachedTokens), ot: nN(tk.outputTokens), th: nN(tk.thinkingTokens) ?? nN(sp.counts?.thinkingOutput),
        sC, sN, ms: nN(sp.modelSeconds), ts: nN(sp.toolSeconds), rn, sn: snN, rq, tc, cm, rm, sm, me, mm, md,
        cats, catChecked: !hasAnyKids && !!inst.catCheckedSig && inst.catCheckedSig === `${catCid}|${uT ?? ''}`, postCmp: ctx.estimatedAfterCompaction === true, mods: Array.isArray(ctx.models) ? ctx.models : null,
        subs, gs, ag, w5, wW, sr, ak: sn.isUsingLocalGeminiApiKey === true, sk,
      };
    };

    const cS = (cx, cy, r, s, o, sw, ex) => mkS(doc, 'circle', { cx, cy, r, fill: 'none', stroke: s || 'currentColor', 'stroke-opacity': o, 'stroke-width': sw, ...ex });
    const arc = (r, p, col, sw, o, ex) => { const d = +(2 * Math.PI * r).toFixed(2); return cS(9, 9, r, col, o, sw, { 'stroke-linecap': 'round', 'stroke-dasharray': d, 'stroke-dashoffset': (d * (1 - cp(p || 0, 0, 100) / 100)).toFixed(2), transform: 'rotate(-90 9 9)', ...ex }); };
    const ringSvg = (pct, col, bolt) => mkS(doc, 'svg', { width: 16, height: 16, viewBox: '0 0 18 18', 'aria-hidden': 'true' }, [
      cS(9, 9, 6.5, col, 0.2, bolt ? 1.9 : 2), arc(6.5, pct, col, bolt ? 1.9 : 2, 1),
      bolt ? mkS(doc, 'path', { d: 'M9.6 5.5L7.1 9.4H9.1L8.4 12.5L10.9 8.6H8.9Z', fill: 'currentColor' }) : null,
    ]);
    const spdSvg = (tps) => {
      const deg = tps == null ? -80 : rd(cp(-105 + (Math.log1p(mx(0, tps) / 15) / Math.log1p(240 / 15)) * 210, -105, 105));
      return mkS(doc, 'svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [
        cS(12, 12, 9.1, '', 1, 2.15), mkS(doc, 'path', { d: 'M7.7 16.3a6.1 6.1 0 1 1 8.6 0', 'stroke-width': 1.55, 'stroke-opacity': 0.35 }),
        mkS(doc, 'line', { x1: 12, y1: 12.2, x2: 12, y2: 6.4, 'stroke-width': 2, cls: 'pt-nd', transform: `rotate(${deg} 12 12.2)` }),
        mkS(doc, 'circle', { cx: 12, cy: 12.2, r: 1.5, fill: 'currentColor', stroke: 'none' }),
      ]);
    };
    const dualSvg = (p5, pW, c5, cW) => mkS(doc, 'svg', { width: 17, height: 17, viewBox: '0 0 18 18', 'data-testid': 'milet-pt-dual-quota-ring', 'aria-hidden': 'true' }, [
      cS(9, 9, 7.4, c5, 0.2, 2), p5 > 0 ? arc(7.4, p5, c5, 2, 1, { 'data-ring': '5h' }) : null,
      cS(9, 9, 4.1, cW, muted ? 0.16 : 0.22, 2), pW > 0 ? arc(4.1, pW, cW, 2, muted ? 0.72 : 1, { 'data-ring': 'weekly' }) : null,
    ]);

    const paintTrg = (btn, key, d, tr, pm) => {
      clr(btn);
      btn.hidden = !(key === 'ctx' ? showCtx : key === 'spd' ? showSpd : showQta) || (key === 'qta' && !d.w5 && !d.wW);
      if (btn.hidden) return;
      const sp = (a, k) => mk(doc, 'span', a, k);
      sa(btn, 'data-tone', muted ? 'muted' : 'semantic'); sa(btn, 'data-compact', compact ? '1' : '0');
      if (key === 'ctx') {
        const col = toneColor('ctx', d.pc), lbl = d.uf != null ? (d.uf > 0 ? `${(d.uf * 100).toFixed(1).replace(/\.0$/, '')}%` : d.uT > 0 ? '<0.1%' : '0%') : d.uT > 0 ? pm.fmtTok(d.uT) : '-';
        btn.style.color = col || ''; sa(btn, 'aria-label', `${tr.ctxH} ${lbl}`); btn.appendChild(ringSvg(d.pc, col, 0)); if (!compact) btn.appendChild(sp({ cls: 'pt-lbl', text: lbl }));
      } else if (key === 'spd') {
        const col = toneColor('spd', d.lv), lbl = pm.fmtTps(d.lv);
        btn.style.color = col || ''; sa(btn, 'aria-label', `${tr.stH} ${lbl}`); btn.appendChild(spdSvg(d.lv)); if (!compact) btn.appendChild(sp({ cls: 'pt-lbl', text: lbl }));
      } else if (d.w5 && d.wW) {
        const p5 = rd(d.w5.r * 100), pW = rd(d.wW.r * 100), c5 = toneColor('qta', p5), cW = toneColor('qta', pW);
        btn.style.color = ''; sa(btn, 'data-window', 'both'); sa(btn, 'aria-label', `${tr.w5} ${p5}%, ${tr.wW} ${pW}%`); btn.appendChild(dualSvg(p5, pW, c5, cW));
        if (!compact) btn.appendChild(sp({ cls: 'pt-lbl' }, [sp({ text: `${p5}%`, style: c5 ? { color: c5 } : null }), sp({ cls: 'ps', text: '/', 'aria-hidden': 'true' }), sp({ text: `${pW}%`, style: cW ? { color: cW } : null })]));
      } else {
        const w = d.w5 || d.wW, p = rd(w.r * 100), c = toneColor('qta', p);
        btn.style.color = c || ''; sa(btn, 'data-window', d.w5 ? '5h' : 'weekly'); sa(btn, 'aria-label', `${tr.qtH} ${p}%`); btn.appendChild(ringSvg(p, c, 1)); if (!compact) btn.appendChild(sp({ cls: 'pt-lbl', text: `${p}%` }));
      }
    };

    const hasKidsOf = (cs) => !!cs?.some((c) => c?.children?.length);
    const loadCatDetails = (inst, catKey) => {
      if (!inst || dead) return false;
      const d = resolveData(inst), tid = `milet-pt-ctx-row-${catKey}`;
      if (hasKidsOf(d.cats)) { inst.catLoading = ''; inst.expCats?.add?.(tid); paintPop(inst, 'ctx'); return true; }
      if (inst.catLoading === catKey) return false;
      inst.catLoading = catKey; inst.expCats?.add?.(tid); paintPop(inst, 'ctx');
      const tok = (inst.catReqTok = (inst.catReqTok || 0) + 1);
      let p; try { p = win?.__agPrismTelemetry?.refresh?.({ poll: true, force: true, freshContext: true }); } catch {}
      if (isFn(p?.then)) p.finally(() => { if (!dead && inst.catReqTok === tok && inst.catLoading) { inst.catLoading = ''; const sc = (inst.snap || lastSnap)?.speed?.context; if (!hasKidsOf(sc?.categories)) inst.catCheckedSig = `${inst.cid || ''}|${sc?.usedTokens ?? ''}`; paintBar(inst, true); } });
      else inst.catReqTok = 0;
      return true;
    };
    const paintPop = (inst, key) => {
      const pm = getPopMod(); if (!pm) return;
      const d = resolveData(inst), lng = getLang(), tr = pm.dictOf(lng);
      const h = { E: (t, a, k) => mk(doc, t, a, k), S: (t, a, k) => mkS(doc, t, a, k), clr, on, sa, win, qWin, lang: lng, inst, toneColor, runCompact, repaint: () => paintPop(inst, key), loadCatDetails: (ck) => loadCatDetails(inst, ck) };
      if (key === 'ctx') pm.paintContextPopover(inst.pops.ctx, d, tr, h);
      else if (key === 'spd') pm.paintStatsPopover(inst.pops.spd, d, tr, h);
      else pm.paintQuotaPopover(inst.pops.qta, d, tr, h);
    };

    const syDocFlag = () => { const de = doc?.documentElement; if (de) enabled && bars.size ? sa(de, 'data-milet-pt-bar-on', '1') : ra(de, 'data-milet-pt-bar-on'); };
    const paintBar = (inst, force) => {
      const pm = getPopMod(); if (!inst || dead || !pm) return;
      const d = resolveData(inst), lng = getLang(), th = ga(doc?.documentElement, 'data-ag-cs-theme') === 'light' ? '1' : '0';
      const subSig = (d.subs || []).map((s) => `${s.id}:${s.usedPct ?? ''}:${s.totalTokens ?? ''}`).join(',');
      const kidsCnt = (d.cats || []).reduce((a, c) => a + (Array.isArray(c?.children) ? c.children.length : 0), 0);
      const sig = `${th}|${lng}|${+showCtx}${+showSpd}${+showQta}${+muted}${+compact}|${d.uf ?? ''}|${d.uT ?? ''}|${d.lv ?? ''}|${d.w5?.r ?? ''}|${d.wW?.r ?? ''}|${inst.openKey}|${inst.snap === lastSnap ? 1 : 0}|${d.cats?.length || 0}:${kidsCnt}:${inst.catLoading || ''}|${subSig}|${d.mods?.length || 0}|${d.sr.length}|${d.cost ?? ''}`;
      if (!force && sig === inst.sig) return;
      inst.sig = sig;
      const tr = pm.dictOf(lng);
      th === '1' ? sa(inst.host, 'data-pt-light', '1') : ra(inst.host, 'data-pt-light');
      if (portalHost) th === '1' ? sa(portalHost, 'data-pt-light', '1') : ra(portalHost, 'data-pt-light');
      for (const k of ['ctx', 'spd', 'qta']) paintTrg(inst.trgs[k], k, d, tr, pm);
      inst.host.hidden = inst.trgs.ctx.hidden && inst.trgs.spd.hidden && inst.trgs.qta.hidden;
      if (inst.openKey) paintPop(inst, inst.openKey);
    };

    const mountBar = (spec) => {
      const anc = spec.parent;
      const host = doc?.createElement ? markOwned(mk(doc, 'div', { [BAR_ATTR]: '1' })) : null;
      if (!host || !isFn(host.attachShadow)) return null;
      const sr = host.attachShadow({ mode: 'open' });
      sr.appendChild(mk(doc, 'style', { text: CSS }));
      const mkT = (tid) => mk(doc, 'button', { type: 'button', cls: 'pt-t', 'data-testid': tid, 'aria-expanded': 'false' });
      const trgs = { ctx: mkT('milet-pt-context-trigger'), spd: mkT('milet-pt-speed-trigger'), qta: mkT('milet-pt-quota-trigger') };
      const pops = {
        ctx: mk(doc, 'section', { cls: 'pp', role: 'dialog', 'data-testid': 'milet-pt-context-popover', hidden: true }),
        spd: mk(doc, 'section', { cls: 'pp pps', role: 'dialog', 'data-testid': 'milet-pt-stats-popover', hidden: true }),
        qta: mk(doc, 'section', { cls: 'pp ppq', role: 'dialog', 'data-testid': 'milet-pt-quota-popover', hidden: true }),
      };
      const pSr = ensurePortal();
      sr.appendChild(mk(doc, 'div', { cls: 'pb' }, [trgs.ctx, trgs.spd, trgs.qta]));
      Object.values(pops).forEach((p) => (pSr || sr).appendChild(p));
      const cv = anc.closest?.(CV_SEL), inst = { anc, ft: spec.ft, host, sr, trgs, pops, cid: ga(cv, CID_A) || ga(anc.closest?.(`[${CID_A}]`), CID_A) || '', snap: null, openKey: '', pinned: false, moreOpen: false, subOpen: false, catLoading: '', expCats: new Set(), hvO: 0, hvC: 0, offs: [] };
      const armClose = () => { if (!inst.pinned && !inst.hvC) inst.hvC = setTimeout(() => { inst.hvC = 0; if (!dead && !inst.pinned) closePop(inst); }, 220); };
      for (const [k, b] of Object.entries(trgs)) {
        inst.offs.push(on(b, 'click', (e) => { e?.stopPropagation?.(); inst.openKey === k && inst.pinned ? closePop(inst) : openPop(inst, k, true); }));
        inst.offs.push(on(b, 'pointerenter', () => { if (inst.hvC) { clearTimeout(inst.hvC); inst.hvC = 0; } if (!inst.pinned && inst.openKey !== k) { if (inst.hvO) clearTimeout(inst.hvO); inst.hvO = setTimeout(() => { inst.hvO = 0; if (!dead && !inst.pinned) openPop(inst, k, false); }, 160); } }));
        inst.offs.push(on(b, 'pointerleave', () => { if (inst.hvO) { clearTimeout(inst.hvO); inst.hvO = 0; } if (inst.openKey === k) armClose(); }));
      }
      for (const p of Object.values(pops)) {
        inst.offs.push(on(p, 'pointerenter', () => { if (inst.hvC) { clearTimeout(inst.hvC); inst.hvC = 0; } }));
        inst.offs.push(on(p, 'pointerleave', armClose));
        inst.offs.push(on(p, 'pointerdown', () => { if (inst.openKey && !inst.pinned) { clrTm(inst); inst.pinned = true; } }));
      }
      insertBar(spec, host); bars.set(spec.key, inst); paintBar(inst); return inst;
    };

    const unmountBar = (anc, inst) => { closePop(inst); for (const f of inst.offs) try { f(); } catch {} for (const p of Object.values(inst.pops || {})) try { p?.remove?.(); } catch {} try { inst.host?.remove?.(); } catch {} bars.delete(anc); };
    const clearAll = () => { for (const [a, i] of [...bars]) unmountBar(a, i); try { doc?.querySelectorAll?.(`[${BAR_ATTR}]`)?.forEach?.((n) => n.remove?.()); } catch {} removePortal(); syDocFlag(); };
    const stopObs = () => { if (scanTm) { clearTimeout(scanTm); scanTm = 0; } try { mo?.disconnect?.(); } catch {} mo = null; try { docClickOff?.(); } catch {} docClickOff = null; };
    const scan = () => {
      if (dead || !enabled || !doc) return;
      const specs = findAnchors(), keep = new Set(specs.map((s) => s.key));
      for (const [k, i] of [...bars]) if (!keep.has(k) || k.isConnected === false) unmountBar(k, i);
      for (const sp of specs) {
        const ex = bars.get(sp.key);
        if (ex) {
          ex.ft = sp.ft;
          if (ex.host.isConnected === false || ex.host.parentElement !== sp.parent || (sp.after && sp.after.nextSibling !== ex.host)) insertBar(sp, ex.host);
          paintBar(ex);
        } else mountBar(sp);
      }
      syDocFlag();
    };
    const startObs = () => {
      if (mo || !doc?.body) return;
      if (isFn(win.MutationObserver)) { mo = new win.MutationObserver(() => { if (!dead && enabled && !scanTm) scanTm = setTimeout(() => { scanTm = 0; scan(); }, 180); }); try { mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: [CID_A, 'hidden'] }); } catch {} }
      docClickOff = on(doc, 'click', (e) => { for (const i of bars.values()) if (i.openKey && e?.target !== i.host && !i.host.contains?.(e?.target) && e?.target !== portalHost && !portalHost?.contains?.(e?.target)) closePop(i); });
    };
    const onSnapshot = (p) => {
      if (dead || !enabled || !p) return;
      if (!p.clear && p.snap) lastSnap = p.snap;
      if (!bars.size) { scan(); return; }
      let hit = p.anc && bars.get(p.anc);
      if (!hit && p.anc) for (const i of bars.values()) if (i.ft === p.anc || i.host.parentElement === p.anc) { hit = i; break; }
      if (!hit) for (const i of bars.values()) if (p.cid && i.cid === p.cid) { hit = i; break; }
      if (!hit && bars.size === 1) hit = bars.values().next().value;
      if (hit) {
        if (p.cid) hit.cid = p.cid;
        const sc = p.snap?.speed?.context, hasKids = hasKidsOf(sc?.categories), wasLoad = !!hit.catLoading;
        hit.snap = p.clear ? null : p.snap;
        if (hasKids || !hit.catReqTok) { hit.catLoading = ''; if (wasLoad && !hasKids) hit.catCheckedSig = `${hit.cid || ''}|${sc?.usedTokens ?? ''}`; }
        paintBar(hit, true);
      }
    };
    const sync = (cfg) => {
      if (dead) return;
      if (cfg && typeof cfg === 'object') {
        const modOn = cfg.telemetryModule !== 'off' && cfg.telemetryModule !== false;
        const st = 'telemetryBarStyle' in cfg ? cfg.telemetryBarStyle : (enabled ? 'powertools' : 'prism');
        if ('telemetryModule' in cfg || 'telemetryBarStyle' in cfg) enabled = modOn && st === 'powertools';
        if ('ptBarContextRing' in cfg) showCtx = isOn(cfg.ptBarContextRing, true);
        if ('ptBarSpeedStats' in cfg) showSpd = isOn(cfg.ptBarSpeedStats, true);
        if ('ptBarQuotaRing' in cfg) showQta = isOn(cfg.ptBarQuotaRing, true);
        if ('ptBarIndicatorTone' in cfg) muted = cfg.ptBarIndicatorTone === 'muted';
        if ('ptBarCompact' in cfg) compact = isOn(cfg.ptBarCompact, false);
        if ('language' in cfg || 'lang' in cfg) lang = cfg.language || cfg.lang || 'auto';
      }
      if (!enabled) { stopObs(); clearAll(); return; }
      if (!lastSnap) try { lastSnap = win?.__agPrismTelemetry?.getLatestSnapshot?.() || null; } catch {}
      startObs(); scan();
      if (!lastSnap) try { win?.__agPrismTelemetry?.refresh?.(); } catch {}
    };
    const ctl = { sync, destroy: null, onSnapshot, isEnabled: () => !dead && enabled, getDebugState: () => ({ destroyed: dead, enabled, barCount: bars.size, showCtx, showSpd, showQta, muted, compact }) };
    ctl.destroy = () => { if (dead) return; dead = true; enabled = false; stopObs(); clearAll(); tpsHistory.clear(); catDetailCache.clear(); lastSnap = null; if (activeCtl === ctl) activeCtl = null; };
    activeCtl = ctl;
    if (doc && enabled) { if (!lastSnap) try { lastSnap = win?.__agPrismTelemetry?.getLatestSnapshot?.() || null; } catch {} startObs(); scan(); }
    return ctl;
  }

  try { G.__agPrismPtStatusBar?.destroy?.(); } catch {}
  const api = { createPtStatusBarController, onSnapshot: (p) => activeCtl?.onSnapshot?.(p) };
  G.__agPrismPtStatusBar = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismPtStatusBar = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
