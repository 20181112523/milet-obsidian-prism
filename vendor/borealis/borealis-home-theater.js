(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned', fin = Number.isFinite;
  const T = (s) => `[data-testid="${s}"]`, qs = (n, s) => n?.querySelector?.(s) || null, qsa = (n, s) => n?.querySelectorAll?.(s) || [];
  const sa = (n, k, v) => n?.setAttribute?.(k, String(v)), ga = (n, k) => n?.getAttribute?.(k) || '', ra = (n, k) => n?.removeAttribute?.(k);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v), sp = (n, k, v) => n?.style?.setProperty?.(k, String(v));
  const rect = (n) => n?.getBoundingClientRect?.() || null, pnow = () => root.performance?.now?.() ?? Date.now();
  const rAF = (fn) => (typeof root.requestAnimationFrame === 'function' ? root.requestAnimationFrame(fn) : 0), cAF = (id) => { if (id) root.cancelAnimationFrame?.(id); };
  const isOff = (h) => Boolean(h?.isReduced?.() || h?.isSuspended?.());
  const mkNode = (doc, t, c, a, txt) => { const n = doc.createElement(t); if (c) n.className = c; sa(n, OWNED, '1'); if (a) for (const [k, v] of Object.entries(a)) sa(n, k, v); if (txt != null) n.textContent = txt; return n; };
  const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const DEFAULT_SUBTITLE = '把想法丢给我，一起造出来';
  const FOCUS_SUBTITLE = '键入 / 唤起技能、@ 引用文件，或直接回车跃入工作台';
  const CLOCK_SHAPE_KEY = 'borealis:v4:home-clock-shape', CLOCK_MODE_KEY = 'borealis:v4:home-clock-mode', SKIN_STORAGE_KEY = 'borealis:v4:skin', USAGE_CACHE_KEY = 'ag_br_last_real_usage_v1';
  const ORB_RETRY_MS = [160, 420, 950];
  const VELVET_FALLBACK_B64 = { pile: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaGj4DwAFhAKAjM1mJgAAAABJRU5ErkJggg==', normal: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaPj/HwAGggL/s75RMwAAAABJRU5ErkJggg==' };
  const PROP_HINTS = { prism_star: '缎面陶瓷四芒星 · 轻弹失重自转 · 按住 360° 悬浮翻滚把玩', brace_sculpture: '陶瓷花括号 · 轻弹失重自转 · 按住 360° 悬浮翻滚把玩', torus_pair: '双色陶瓷双环 · 轻掠极光球安全圈可激起张力丝带', glass_keycap: '陶瓷指令键帽 · 轻点让极光球转眸致意' };
  const INSPIRATION_BUBBLES = [
    { id: 'insp-3d-concept', label: '搭建 3D 交互概念页', bead: '#cc8a64', promptSeed: '帮我设计一个融合建筑丝绸大波面与真 3D 物理雕塑的产品概念页' },
    { id: 'insp-arch-audit', label: '体检仓库架构与性能', bead: '#5b75b8', promptSeed: '对当前仓库进行模块依赖与渲染帧率全面体检并给出优化清单' },
    { id: 'insp-m3e-motion', label: '生成 M3E 动效规范', bead: '#6aa89a', promptSeed: '梳理一套 M3E 弹簧动效与零边框柔瓷色阶设计令牌文档' },
    { id: 'insp-release-check', label: '梳理发版核对清单', bead: '#957fd4', promptSeed: '汇总本次版本改动并生成五防发版核对单与真机验收步骤' },
  ];
  const CHIP_SEL = `${T('attached-context-pill')},${T('input-attachment')},${T('user-message-document-chip')},${T('quote-scope-pill')},[data-ag-attachment-chip="1"]`;
  const MENU_SEL = `${T('slash-command-menu')},${T('mention-menu')},${T('at-mention-menu')},${T('borealis-model-picker-popover')}[data-open="true"],[role="listbox"]:not([hidden])`;
  const ED_SEL = '[data-lexical-editor="true"],[contenteditable="true"],textarea,input';
  const SKIN_SW = { classic: 'linear-gradient(135deg,#456bd1 0%,#bba9f6 54%,#a0edf2 100%)', aurora: 'linear-gradient(135deg,#6254df 0%,#ca89ff 54%,#a8b4ff 100%)', mint_sky: 'linear-gradient(135deg,#15aab7 0%,#94dce5 54%,#fff9e9 100%)', amber_gold: '#f7e86d' };
  const LIGHT_WHIP_RGB = { classic: [0.32, 0.59, 1.0], aurora: [0.56, 0.45, 1.0], mint_sky: [0.15, 0.82, 0.71], amber_gold: [1.0, 0.66, 0.21] };

  const resolveWhipTintRgb = (pol, sid) => (pol === 'dark' ? [1, 1, 1] : ((mods.homeHelpers?.SKIN_LIGHT_WHIP_RGB || LIGHT_WHIP_RGB)[sid] || LIGHT_WHIP_RGB.classic));
  const readSt = (k) => { try { return root.localStorage?.getItem?.(k) || null; } catch { return null; } };
  const writeSt = (k, v) => { try { root.localStorage?.setItem?.(k, String(v)); } catch {} };
  const readClockPrefs = (shapes) => {
    const ls = Array.isArray(shapes) && shapes.length ? shapes : ['Cookie7Sided', 'Clover4Leaf', 'Square'], raw = readSt(CLOCK_SHAPE_KEY);
    const idx = raw ? ls.indexOf(mods.homeHelpers?.normalizeClockShape ? mods.homeHelpers.normalizeClockShape(raw) : raw) : -1;
    return { shapeIdx: idx >= 0 ? idx : null, analog: readSt(CLOCK_MODE_KEY) === 'analog' };
  };
  const writeClockShape = (s) => { if (s) writeSt(CLOCK_SHAPE_KEY, s); };
  const writeClockMode = (a) => writeSt(CLOCK_MODE_KEY, a ? 'analog' : 'digital');
  const readSavedSkin = () => { const v = readSt(SKIN_STORAGE_KEY); return v && Object.prototype.hasOwnProperty.call(SKIN_SW, v) ? v : null; };
  const writeSavedSkin = (s) => { if (s) writeSt(SKIN_STORAGE_KEY, s); };
  function readCachedUsage() {
    try { const d = JSON.parse(readSt(USAGE_CACHE_KEY) || 'null'), s = +d?.sessions, t = +d?.totalTokens, ts = +d?.ts; return fin(s) && s > 0 && fin(t) && t > 0 && fin(ts) && ts > 0 ? { sessions: Math.round(s), totalTokens: Math.round(t), ts } : null; }
    catch { return null; }
  }
  function writeCachedUsage(ses, tok, prev) {
    const s = Math.round(+ses), t = Math.round(+tok); if (!fin(s) || s <= 0 || !fin(t) || t <= 0) return prev || '';
    const sig = `${s}:${t}`; if (prev !== sig) writeSt(USAGE_CACHE_KEY, JSON.stringify({ sessions: s, totalTokens: t, ts: Date.now() })); return sig;
  }
  const findComposerEditor = (box) => qs(box, ED_SEL);
  function readComposerText(box) {
    const ed = findComposerEditor(box); if (!ed) return '';
    let raw = '';
    try { const h = root.__agPrismComposerDraftsDom; raw = typeof h?.readEditorPlainText === 'function' ? h.readEditorPlainText(ed) : (typeof ed.value === 'string' ? ed.value : String(ed.innerText ?? ed.textContent ?? '')); }
    catch { raw = String(ed.textContent || ''); }
    return String(raw || '').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').trim();
  }
  const hasComposerPayload = (box) => Boolean(box && (readComposerText(box).length > 0 || qs(box, CHIP_SEL)));
  function isCandidateMenuOpen(doc) {
    for (const m of qsa(doc, MENU_SEL)) { if (!m || m.hidden || m.isConnected === false || m.style?.display === 'none' || m.style?.visibility === 'hidden') continue; const rs = m.getClientRects?.(); if (!rs || rs.length > 0) return true; }
    return false;
  }
  const isValidHomeEnter = (doc, box, ev) => Boolean(ev && box && ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.altKey && !ev.metaKey && !ev.isComposing && ev.keyCode !== 229 && !ev.defaultPrevented && !isCandidateMenuOpen(doc) && ev.target?.closest?.(ED_SEL));
  function writeComposerDraft(doc, box, text) {
    const ed = findComposerEditor(box); if (!ed || typeof text !== 'string' || !text) return false;
    const foc = () => { try { ed.focus?.({ preventScroll: true }); } catch { try { ed.focus?.(); } catch {} } };
    const sel = (end) => { if (!doc?.createRange || !doc?.getSelection) return; try { const s = doc.getSelection(), r = doc.createRange(); r.selectNodeContents(ed); if (end) r.collapse(false); s.removeAllRanges(); s.addRange(r); } catch {} };
    foc();
    try { const h = root.__agPrismComposerDraftsDom; if (typeof h?.writeEditorPlainText === 'function' && h.writeEditorPlainText(root, doc, ed, text)) { foc(); sel(true); return true; } } catch {}
    try {
      const Ev = root.InputEvent || root.Event;
      if (typeof ed.value === 'string') {
        const pr = ed.tagName === 'TEXTAREA' ? root.HTMLTextAreaElement?.prototype : root.HTMLInputElement?.prototype, sv = pr ? Object.getOwnPropertyDescriptor(pr, 'value')?.set : null;
        if (sv) sv.call(ed, text); else ed.value = text;
        if (Ev) ed.dispatchEvent?.(new Ev('input', { bubbles: true, data: text, inputType: 'insertText' })); return true;
      }
      let ok = false; sel(false);
      try {
        const DT = root.DataTransfer, CEv = root.ClipboardEvent;
        if (DT && CEv && typeof ed.dispatchEvent === 'function') {
          const dt = new DT(); dt.setData?.('text/plain', text);
          const ev = new CEv('paste', { bubbles: true, cancelable: true, clipboardData: dt }); ed.dispatchEvent(ev);
          if (readComposerText(box).includes(text.trim()) || ev.defaultPrevented) ok = true;
        }
      } catch {}
      if (!ok && typeof doc?.execCommand === 'function') { try { sel(false); ok = Boolean(doc.execCommand('insertText', false, text)); } catch {} }
      if (!ok) { ed.textContent = text; if (Ev) ed.dispatchEvent?.(new Ev('input', { bubbles: true, data: text, inputType: 'insertReplacementText' })); }
      sel(true); return true;
    } catch { return false; }
  }

  function attachMagnetic6px(node, opts = {}) {
    if (!node || typeof node.addEventListener !== 'function') return;
    const mx = Number(opts.maxPx) > 0 ? Number(opts.maxPx) : 6, dis = typeof opts.isDisabled === 'function' ? opts.isDisabled : () => false;
    const addL = typeof opts.listen === 'function' ? opts.listen : (t, ev, fn, o) => t.addEventListener(ev, fn, o);
    addL(node, 'pointermove', (ev) => {
      if (dis()) return; const r = rect(node); if (!r || !r.width || !r.height) return;
      sp(node, '--mag-x', `${clamp(((ev.clientX - (r.left + r.width * 0.5)) / (r.width * 0.5)) * mx, -mx, mx).toFixed(1)}px`);
      sp(node, '--mag-y', `${clamp(((ev.clientY - (r.top + r.height * 0.5)) / (r.height * 0.5)) * mx, -mx, mx).toFixed(1)}px`);
    }, { passive: true });
    addL(node, 'pointerleave', () => { sp(node, '--mag-x', '0px'); sp(node, '--mag-y', '0px'); }, { passive: true });
  }

  function createInspirationRowController(doc, hooks = {}) {
    const row = mkNode(doc, 'div', 'hv4-inspire-row ag-br-inspire-row', { 'data-testid': 'borealis-home-inspire-row', 'data-bloom': 'false' }), btns = [];
    for (let i = 0; i < INSPIRATION_BUBBLES.length; i += 1) {
      const d = INSPIRATION_BUBBLES[i], b = mkNode(doc, 'button', 'hv4-inspire-bubble ag-br-inspire-bubble', { type: 'button', 'data-inspire-id': d.id });
      sp(b, '--idx', i); const dot = mkNode(doc, 'span', 'ag-br-inspire-bead', { 'aria-hidden': 'true' }); dot.style.background = d.bead;
      b.appendChild(dot); b.appendChild(mkNode(doc, 'span', '', null, d.label));
      attachMagnetic6px(b, { maxPx: 6, isDisabled: hooks.isDisabled, listen: hooks.listen });
      b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); });
      b.addEventListener('click', (ev) => { ev.stopPropagation(); hooks.onSelect?.(d); });
      btns.push(b); row.appendChild(b);
    }
    return {
      el: row, getCount: () => btns.length, isVisible: () => ga(row, 'data-bloom') === 'true',
      syncPosition(stg, box, bar) {
        if (!stg || !row.isConnected) return; const sr = rect(stg); if (!sr || sr.height < 120) return;
        const br = rect(box), bR = rect(bar), maxT = bR && bR.top > sr.top ? Math.max(24, bR.top - sr.top - 42) : Math.max(24, sr.height - 96);
        if (br && br.height > 10) { row.style.top = `${Math.min(br.bottom - sr.top + 10, maxT).toFixed(1)}px`; row.style.left = `${(br.left + br.width * 0.5 - sr.left).toFixed(1)}px`; row.style.width = `${Math.min(692, Math.max(260, Math.round(br.width)))}px`; }
        else { row.style.top = `${maxT.toFixed(1)}px`; row.style.left = '50%'; row.style.width = 'min(692px, calc(100% - 48px))'; }
      },
      syncBloom({ introReady, islandOpen, hasPayload, focused } = {}) { sa(row, 'data-bloom', Boolean(introReady && !islandOpen && !hasPayload)); sa(row, 'data-composer-focused', Boolean(focused)); },
      destroy() { row.remove?.(); },
    };
  }

  function createHomeIntroController(doc, h = {}) {
    const DUR = 800; let raf = 0, t0 = 0, done = false, cRdy = false, dead = false;
    const eCub = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3), eBack = (t, ov = 1.45) => { const c = clamp(t, 0, 1); return 1 + (ov + 1) * Math.pow(c - 1, 3) + ov * Math.pow(c - 1, 2); };
    const stop = () => { cAF(raf); raf = 0; };
    function clear() {
      sa(h.getStage?.(), 'data-intro', 'done'); h.setFluidIntro?.({ archScale: 1, podiumScale: 1, podiumRotDeg: 0 });
      const od = h.getOrbDrop?.(); if (od?.style) { od.style.opacity = ''; od.style.transform = ''; }
      for (const el of h.getComposerEls?.() || []) if (el?.style) { el.style.opacity = ''; el.style.transform = ''; }
      for (const el of h.getChromeEls?.() || []) if (el?.style) el.style.opacity = '';
      h.clearPianoIntro?.();
    }
    const finish = () => { stop(); done = true; clear(); if (!cRdy) { cRdy = true; h.onComposerReady?.(); } h.onDone?.(); };
    function applyAt(ms) {
      if (dead) return; if (ms >= DUR) { finish(); return; }
      sa(h.getStage?.(), 'data-intro', 'active'); const t = Math.max(0, ms), uF = clamp(t / 340, 0, 1);
      h.setFluidIntro?.({ archScale: 0.56 + 0.44 * eCub(uF), podiumScale: 0.08 + 0.92 * eBack(uF, 1.35), podiumRotDeg: -14 * (1 - eCub(uF)) });
      const od = h.getOrbDrop?.();
      if (od?.style) {
        const uO = clamp((t - 150) / 380, 0, 1);
        if (uO <= 0) { od.style.opacity = '0'; od.style.transform = 'translate3d(0,-84px,0) scale(0.72)'; }
        else { const oe = eBack(uO, 1.55); od.style.opacity = Math.min(1, uO / 0.24).toFixed(3); od.style.transform = `translate3d(0,${(-84 * (1 - oe)).toFixed(2)}px,0) scale(${(0.72 + 0.28 * oe).toFixed(4)})`; }
      }
      h.setPianoIntro?.(t, eCub); const eC = eCub((t - 420) / 340);
      for (const el of h.getComposerEls?.() || []) if (el?.style) { el.style.opacity = eC.toFixed(3); el.style.transform = `translate3d(0,${(18 * (1 - eC)).toFixed(2)}px,0)`; }
      if (!cRdy && t >= 480) { cRdy = true; h.onComposerReady?.(); }
      const cOp = eCub((t - 480) / 320).toFixed(3); for (const el of h.getChromeEls?.() || []) if (el?.style) el.style.opacity = cOp;
    }
    function start() {
      if (dead) return; stop(); done = cRdy = false;
      if (isOff(h) || doc?.hidden || typeof root.requestAnimationFrame !== 'function') { finish(); return; }
      t0 = pnow(); applyAt(0);
      const tick = (now) => { raf = 0; if (dead) return; if (doc?.hidden || isOff(h)) { finish(); return; } applyAt(now - t0); if (!done) raf = rAF(tick); };
      raf = rAF(tick);
    }
    return { start, finish, applyAt, isDone: () => done, getState: () => ({ done, active: Boolean(raf), durationMs: DUR }), destroy() { dead = true; stop(); clear(); } };
  }

  function createHomeRailJellyController(doc, h = {}) {
    const svg = doc.createElementNS(SVG_NS, 'svg'), pe = doc.createElementNS(SVG_NS, 'path'), f2 = (n) => n.toFixed(2);
    sa(svg, 'class', 'ag-br-rail-jelly-svg'); sa(svg, OWNED, '1'); sa(svg, 'aria-hidden', 'true'); sa(pe, 'class', 'ag-br-rail-jelly-path'); svg.appendChild(pe);
    const ms = (p, w, z) => ({ p, v: 0, t: p, w, z }), tS = ms(56, 11.4, 0.64), mS = ms(56, 15, 0.61), bS = ms(56, 10.6, 0.66), rS = ms(24, 12.6, 0.7), sS = ms(0, 9.8, 0.68), cS = ms(0, 14.2, 0.68);
    let raf = 0, pMs = 0, t0 = 0, exp = false, dead = false, sbEl = null, lB = 0, mEB = 0, mCB = 0, mBr = 1;
    const st = (s, dt) => { s.v += (-s.w * s.w * (s.p - s.t) - 2 * s.z * s.w * s.v) * dt; s.p += s.v * dt; if (Math.abs(s.p - s.t) < 0.32 && Math.abs(s.v) < 0.85) { s.p = s.t; s.v = 0; return 0; } return 1; };
    function mkP(xt, xm, xb, rad, ht) {
      const xT = Math.max(44, xt), xM = Math.max(36, xm), xB = Math.max(44, xb), H = Math.max(120, ht), r = Math.max(10, Math.min(rad, xT * 0.49, xB * 0.49, H * 0.25)), yM = H * 0.43, u = Math.max(12, yM - r), d = Math.max(12, H - r - yM);
      return `M 0,${f2(r)} Q 0,0 ${f2(r)},0 L ${f2(xT - r)},0 Q ${f2(xT)},0 ${f2(xT)},${f2(r)} C ${f2(xT)},${f2(r + u * 0.48)} ${f2(xM)},${f2(yM - u * 0.48)} ${f2(xM)},${f2(yM)} C ${f2(xM)},${f2(yM + d * 0.48)} ${f2(xB)},${f2(H - r - d * 0.48)} ${f2(xB)},${f2(H - r)} Q ${f2(xB)},${f2(H)} ${f2(xB - r)},${f2(H)} L ${f2(r)},${f2(H)} Q 0,${f2(H)} 0,${f2(H - r)} Z`;
    }
    function clr() { if (sbEl?.style) { try { sbEl.style.clipPath = ''; } catch {} } sbEl = null; sa(svg, 'data-active', 'false'); const stg = h.getStage?.(); sp(stg, '--ag-br-stage-x', '0px'); sp(stg, '--ag-br-stage-scale', '1'); sp(stg, '--ag-br-clock-x', '0px'); }
    const stop = () => { cAF(raf); raf = 0; clr(); };
    function trigger(nx) {
      if (dead || isOff(h) || doc?.hidden || (Number(root.innerWidth) || 1280) <= 820) { stop(); return; }
      const stg = h.getStage?.(); if (!stg) return;
      const sb = qs(doc, `${T('sidebar-split')} > div:first-child`), sbW = rect(sb)?.width || 0; exp = Boolean(nx);
      const sW = sbW > 20 ? sbW : (exp ? 56 : 252), tW = exp ? Math.max(236, sbW > 180 ? sbW : 252) : 56;
      for (const s of [tS, mS, bS]) { s.p = sW; s.v = 0; s.t = tW; }
      rS.p = exp ? 24 : 22; rS.v = 0; rS.t = exp ? 22 : 24;
      mS.w = exp ? 15 : 14.4; mS.z = exp ? 0.61 : 0.64; tS.w = exp ? 11.4 : 11.8; tS.z = exp ? 0.64 : 0.66; bS.w = exp ? 10.6 : 11.2; bS.z = exp ? 0.66 : 0.67;
      sS.p = exp ? -16 : 16; sS.v = exp ? 190 : -190; sS.t = 0; cS.p = exp ? -20 : 20; cS.v = exp ? 220 : -220; cS.t = 0;
      mBr = 1; t0 = pMs = pnow(); sbEl = sb; if (typeof root.requestAnimationFrame !== 'function') { stop(); return; } cAF(raf);
      const tick = (now) => {
        raf = 0; if (dead || doc?.hidden || isOff(h) || now - t0 > 860) { stop(); return; }
        const dt = clamp((now - pMs) / 1000, 0.001, 0.04); pMs = now;
        let mv = st(tS, dt) | st(mS, dt) | st(bS, dt) | st(rS, dt);
        if (now - t0 >= 14) mv |= st(cS, dt); if (now - t0 >= 38) mv |= st(sS, dt);
        lB = mS.p - 0.5 * (tS.p + bS.p); if (lB > mEB) mEB = lB; if (lB < mCB) mCB = lB;
        const sr = rect(stg), sbr = rect(sbEl), ht = Math.max(160, sbr?.height || ((sr?.height || 720) - 14)), d = mkP(tS.p, mS.p, bS.p, rS.p, ht);
        sa(svg, 'viewBox', `0 0 360 ${Math.round(ht)}`); sa(pe, 'd', d);
        if (sr && sbr) { svg.style.left = `${(sbr.left - sr.left).toFixed(1)}px`; svg.style.top = `${(sbr.top - sr.top).toFixed(1)}px`; svg.style.height = `${ht.toFixed(1)}px`; }
        sa(svg, 'data-active', exp); if (sbEl?.style) { try { sbEl.style.clipPath = exp ? '' : `path("${d}")`; } catch {} }
        const br = 1 - 0.008 * Math.min(1, Math.abs(sS.v) / 360); if (br < mBr) mBr = br;
        sp(stg, '--ag-br-stage-x', `${f2(sS.p)}px`); sp(stg, '--ag-br-stage-scale', br.toFixed(5)); sp(stg, '--ag-br-clock-x', `${f2(cS.p)}px`);
        h.onStep?.(); if (mv) raf = rAF(tick); else clr();
      };
      raf = rAF(tick);
    }
    return { el: svg, trigger, stop, getStats: () => ({ active: Boolean(raf), lastBulgePx: Number(f2(lB)), maxExpandBulgePx: Number(f2(mEB)), minCollapseBulgePx: Number(f2(mCB)), minBreathScale: Number(mBr.toFixed(5)) }), destroy() { dead = true; stop(); svg.remove?.(); } };
  }

  const clearT = (id) => { if (id) root.clearTimeout?.(id); return 0; };
  function createOrbGazeController(hooks = {}) {
    const ORDER = ['drag', 'popover', 'typing', 'hover', 'rail', 'idle'], slots = Object.create(null);
    let rTmr = 0, locked = false, active = null, lx = null, ly = null;
    function flush() {
      let ns = null, nx = null, ny = null;
      if (!locked) for (const k of ORDER) { const e = slots[k]; if (e && fin(e.x) && fin(e.y)) { ns = k; nx = e.x; ny = e.y; break; } }
      active = ns; if (nx === lx && ny === ly) return; lx = nx; ly = ny; hooks.applyTarget?.(nx, ny, ns);
    }
    const setSource = (s, x, y) => { if (x == null || y == null || !fin(x) || !fin(y)) delete slots[s]; else slots[s] = { x, y }; flush(); };
    return {
      setSource,
      guideComposer(box) { if (!box) return setSource('typing', null, null); const r = rect(findComposerEditor(box) || box); if (r && r.width > 0 && r.height > 0) setSource('typing', r.left + r.width * Math.min(0.84, 0.16 + Math.min(readComposerText(box).length, 42) * 0.016), r.top + Math.min(r.height * 0.52, 26)); },
      triggerRailGlance(open, o) { rTmr = clearT(rTmr); if (!o || !fin(o.cx) || !fin(o.cy)) return; setSource('rail', o.cx + (open ? 245 : -245), o.cy - 14); if (typeof root.setTimeout === 'function') rTmr = root.setTimeout(() => { rTmr = 0; setSource('rail', null, null); }, 400); },
      setLocked(f) { locked = Boolean(f); flush(); }, getActiveSource: () => active,
      clearAll() { rTmr = clearT(rTmr); for (const k of ORDER) delete slots[k]; locked = false; flush(); },
    };
  }
  function createVelvetAssetLoader({ isAlive, after, markReq } = {}) {
    let urls = [];
    function fb(rel) {
      const b64 = String(rel).includes('normal') ? VELVET_FALLBACK_B64.normal : VELVET_FALLBACK_B64.pile;
      try { if (typeof root.atob === 'function' && typeof root.Blob === 'function' && typeof root.URL?.createObjectURL === 'function') { const bin = root.atob(b64), bs = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i += 1) bs[i] = bin.charCodeAt(i); const u = root.URL.createObjectURL(new root.Blob([bs], { type: 'image/png' })); urls.push(u); return u; } } catch {}
      return `data:image/png;base64,${b64}`;
    }
    return {
      loadAssetUrl(rel) {
        const alive = typeof isAlive === 'function' ? isAlive : () => true; if (!alive()) return new Promise(() => {});
        markReq?.(rel);
        return new Promise((res) => {
          const run = (n) => {
            if (!alive()) return;
            const rty = () => { if (!alive()) return; if (n < ORB_RETRY_MS.length && typeof after === 'function') return after(() => run(n + 1), ORB_RETRY_MS[n]); res(fb(rel)); };
            const b = root.__agPrismBorealisAssetBridge; if (!b?.loadAssetObjectUrl) return rty();
            Promise.resolve().then(() => b.loadAssetObjectUrl(rel, 'borealis')).then((u) => { if (alive()) { if (u) res(u); else rty(); } }, rty);
          };
          run(0);
        });
      },
      revokeFallbacks() { for (const u of urls) { try { root.URL?.revokeObjectURL?.(u); } catch {} } urls = []; },
    };
  }
  function createIdleTheaterController(doc, hooks = {}) {
    let dead = false, bCur = 0, sCur = 0, beats = 0, last = null, gOn = false, gT = 0, iv = 0, lU = pnow(), lB = lU - 4000;
    function yieldActivity() { lU = pnow(); if (gOn) { gOn = false; gT = clearT(gT); hooks.orbLookAt?.(null, null); } }
    function triggerIdleBeat(exp) {
      if (dead || isOff(hooks) || doc?.hidden) return null;
      const b = typeof exp === 'number' ? ((exp % 3) + 3) % 3 : (bCur % 3); bCur = (b + 1) % 3; lB = pnow(); beats += 1;
      if (b === 0) {
        const t = hooks.spinSculpture?.(sCur); sCur = (sCur + 1) % 4;
        if (t && fin(t.screenX) && fin(t.screenY)) {
          gOn = true; hooks.orbLookAt?.(t.screenX, t.screenY); hooks.orbHappy?.(); gT = clearT(gT);
          if (typeof root.setTimeout === 'function') gT = root.setTimeout(() => { gT = 0; if (gOn) { gOn = false; if (!dead) hooks.orbLookAt?.(null, null); } }, 1850);
          return (last = `sculpture_glance:${t.id || 'prop'}`);
        }
      }
      if (b === 1) { hooks.sweepTitle?.(0.92, 1.15); return (last = 'sunlit_wing_sweep'); }
      hooks.orbRibbonFlourish?.(); return (last = 'orb_ribbon_flourish');
    }
    if (typeof root.setInterval === 'function') iv = root.setInterval(() => { if (!dead && !doc?.hidden && !isOff(hooks) && !hooks.isBusy?.()) { const t = pnow(); if (t - lU >= 8500 && t - lB >= 8500) triggerIdleBeat(); } }, 900);
    return { yieldActivity, triggerIdleBeat, getStats: () => ({ beatCount: beats, lastLabel: last }), destroy() { if (dead) return; dead = true; gT = clearT(gT); if (iv) { root.clearInterval?.(iv); iv = 0; } } };
  }

  function fillRuler(doc, btn, items, fb) {
    if (!btn) return false;
    const sig = items.length ? items.map((it) => `${it.dot || ''}|${it.valFirst ? 1 : 0}|${it.sepBefore ? 1 : 0}|${it.label || ''}|${it.value || ''}`).join(';') : `~${fb || ''}`;
    if (btn._agBrRulerSig === sig) return false;
    btn._agBrRulerSig = sig;
    const mk = (t, c, txt) => mkNode(doc, t, c, null, txt); btn.replaceChildren();
    if (!items.length) btn.appendChild(mk('span', 'ag-br-home-stat-lbl', fb));
    else for (let i = 0; i < items.length; i += 1) {
      const it = items[i]; if (i > 0 && it.sepBefore) btn.appendChild(mk('span', 'ag-br-ruler-sep', '·'));
      const seg = mk('span', 'ag-br-home-stat-seg'); if (it.dot) seg.appendChild(mk('span', `ag-br-home-stat-dot ${it.dot}`));
      if (it.valFirst) { if (it.value) seg.appendChild(mk('strong', 'ag-br-home-stat-val', it.value)); if (it.label) seg.appendChild(mk('span', 'ag-br-home-stat-lbl', it.label)); }
      else { if (it.label) seg.appendChild(mk('span', 'ag-br-home-stat-lbl', it.label)); if (it.value) seg.appendChild(mk('strong', 'ag-br-home-stat-val', it.value)); }
      btn.appendChild(seg);
    }
    btn.appendChild(mk('span', 'ag-br-ruler-chev', '›')); return true;
  }

  function createClockController(doc, h = {}) {
    const hh = mods.homeHelpers || {}, sh = hh.CLOCK_SHAPES || ['Cookie7Sided', 'Clover4Leaf', 'Square'], lbs = hh.CLOCK_SHAPE_LABELS || {};
    const { buildClockPath, interpolateClockPath, computeAnalogDotAvoidDeg } = hh, saved = readClockPrefs(sh);
    let idx = saved.shapeIdx !== null ? saved.shapeIdx : 0, pin = saved.shapeIdx !== null, an = Boolean(saved.analog), raf = 0, dir = 1, dIdx = null, dAt = 0, tmr = 0, dead = false;
    const mk = (t, c, a, txt) => mkNode(doc, t, c, a, txt), add = (p, ks) => { for (const k of ks) p.appendChild(k); return p; };
    const ms = (t, a) => { const n = doc.createElementNS(SVG_NS, t); if (a) for (const [k, v] of Object.entries(a)) sa(n, k, v); return n; };
    const btn = mk('button', 'ag-br-clock', { type: 'button', 'data-testid': 'borealis-living-clock', 'aria-label': 'Living M3E clock', title: '单击切换 M3E 形状（7瓣曲奇 · 四叶瓣 · 柔方圆）· 双击切换模拟双针' });
    const pEl = ms('path', { class: 'ag-br-clock-body', d: buildClockPath ? buildClockPath(sh[idx]) : '' });
    const sEl = add(ms('svg', { class: 'ag-br-clock-svg', viewBox: '0 0 100 100', 'aria-hidden': 'true' }), [add(ms('g', { class: 'ag-br-clock-spin' }), [pEl])]);
    const hhEl = mk('span', 'hv4-roll-num'), mmEl = mk('span', 'hv4-roll-num'), dayEl = mk('span', 'ag-br-clock-day');
    const face = add(mk('div', 'ag-br-clock-face'), [add(mk('div', 'ag-br-clock-time'), [hhEl, mk('span', 'ag-br-clock-colon', null, ':'), mmEl]), dayEl]);
    const dG = add(ms('g', { transform: 'rotate(180 50 50)' }), [ms('circle', { class: 'ag-br-clock-analog-dot', cx: 50, cy: 20.5, r: 3.8 })]);
    const hG = add(ms('g', { transform: 'rotate(0 50 50)' }), [ms('rect', { class: 'ag-br-clock-analog-hour-rect', x: 46.2, y: 28.8, width: 7.6, height: 25, rx: 3.8, ry: 3.8 })]);
    const mG = add(ms('g', { transform: 'rotate(0 50 50)' }), [ms('rect', { class: 'ag-br-clock-analog-minute-rect', x: 47.3, y: 17.5, width: 5.4, height: 35.2, rx: 2.7, ry: 2.7 })]);
    add(btn, [sEl, face, add(ms('svg', { class: 'ag-br-clock-analog', viewBox: '0 0 100 100', 'aria-hidden': 'true' }), [dG, hG, mG, ms('circle', { class: 'ag-br-clock-analog-pivot', cx: 50, cy: 50, r: 3.1 })])]);
    const pad2 = (n) => String(n).padStart(2, '0'), r50 = (el, deg) => sa(el, 'transform', `rotate(${deg.toFixed(2)} 50 50)`);
    function roll(el, txt, force) {
      if (!el) return; const prev = ga(el, 'data-val') || el.textContent || ''; if (prev === txt && !force) return; sa(el, 'data-val', txt);
      if (isOff(h) || (!prev && !force)) { el.textContent = txt; return; }
      el.replaceChildren(); el.appendChild(add(mk('span', 'hv4-roll-slot'), [mk('span', 'hv4-roll-out', null, prev || txt), mk('span', 'hv4-roll-in', null, txt)]));
      h.after?.(() => { if (ga(el, 'data-val') === txt) el.textContent = txt; }, 340);
    }
    function sync(force) {
      if (dead) return; const now = new Date(), hr = now.getHours(), mn = now.getMinutes();
      roll(hhEl, pad2(hr), Boolean(force)); roll(mmEl, pad2(mn), Boolean(force)); dayEl.textContent = WEEKDAYS_ZH[now.getDay()];
      const hD = ((hr % 12) + mn / 60) * 30, mD = (mn + now.getSeconds() / 60) * 6, dD = typeof computeAnalogDotAvoidDeg === 'function' ? computeAnalogDotAvoidDeg(hD, mD) : (mD + 180) % 360;
      r50(hG, hD); r50(mG, mD); r50(dG, dD); sa(btn, 'data-clock-shape', sh[idx]); sa(btn, 'data-clock-mode', an ? 'analog' : 'digital');
    }
    const stopRaf = () => { cAF(raf); raf = 0; };
    function morphTo(ti, inst) {
      const from = sh[idx]; idx = ((ti % sh.length) + sh.length) % sh.length; const to = sh[idx];
      sa(btn, 'data-clock-shape', to); stopRaf(); if (!buildClockPath) return to;
      if (inst || from === to || isOff(h) || typeof interpolateClockPath !== 'function' || typeof root.requestAnimationFrame !== 'function') { sa(pEl, 'd', buildClockPath(to)); sEl.style.transform = ''; return to; }
      const t0 = pnow(); dir = -dir; const sgn = dir;
      const step = (now) => {
        if (dead) { raf = 0; return; } const u = clamp((now - t0) / 440, 0, 1);
        sa(pEl, 'd', interpolateClockPath(from, to, 1 - Math.pow(1 - u, 3)));
        const b = Math.sin(u * Math.PI) * Math.exp(-u * 1.65), rot = Math.sin(u * Math.PI) * 18 * sgn * (1 - u * 0.42);
        sEl.style.transform = `scale(${(1 + b * 0.12).toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
        if (u < 1) raf = rAF(step); else { raf = 0; sa(pEl, 'd', buildClockPath(to)); sEl.style.transform = ''; }
      };
      raf = rAF(step); return to;
    }
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation(); const now = pnow(); if (ev.detail >= 2 && dIdx !== null && now - dAt < 650) return;
      dIdx = idx; dAt = now; pin = true; const ns = morphTo(idx + 1, false); writeClockShape(ns); sync(!an);
      h.onInteract?.(rect(btn), true, `Pixel M3E 时钟已弹性形变为「${lbs[ns] || ns}」`);
    });
    btn.addEventListener('dblclick', (ev) => {
      ev.preventDefault(); ev.stopPropagation(); const now = pnow();
      if (dIdx !== null && now - dAt < 650 && idx !== dIdx) writeClockShape(morphTo(dIdx, false));
      dIdx = null; an = !an; writeClockMode(an); sync(false);
      h.onInteract?.(rect(btn), false, an ? 'Pixel M3E 时钟已切换为「极简模拟双针」表盘' : 'Pixel M3E 时钟已切换为「数字钟」表盘');
    });
    sync(false); if (typeof root.setInterval === 'function') tmr = root.setInterval(() => { if (!doc?.hidden && !dead && !h.isSuspended?.()) sync(false); }, 15000);
    return { el: btn, sync, stopRaf, syncPresetDefault(di, inst) { if (!an && !pin && typeof di === 'number') { morphTo(di, inst); sync(false); } }, getState: () => ({ shape: sh[idx], analog: an }), destroy() { dead = true; stopRaf(); if (tmr) { root.clearInterval?.(tmr); tmr = 0; } } };
  }

  const WS_TRIG_SEL = `${T('project-selector-trigger')},[data-testid*="project-selector"],[data-testid*="workspace-selector"],[data-testid*="branch-selector"]`;
  const WS_ITEM_SEL = `button,[role="combobox"],select,${WS_TRIG_SEL},[data-testid*="workspace"],[data-testid*="branch"]`;
  const RAIL_KEEP_SEL = `${T('app-logo-menu-trigger')},${T('app-icon-new-conversation-button')},${T('sidebar-toggle')},${T('toggle-sidebar-button')}`;
  const RAIL_HIDE_SEL = `[data-ag-br-nav-btn="1"],${T('nav-back-button')},${T('nav-forward-button')},${T('sidebar-search-button')},${T('conversation-filter-button')}`;
  const RIGHT_GUARD_SEL = `${T('toggle-aux-sidebar')},${T('ag-prism-dock-trigger')},${T('titlebar-more-actions')},${T('toggle-overview-panel')},${T('toggle-maximize-pane')},${T('side-question-toolbar-button')},#ag-prism-theme-toggle,${T('conversation-list-sidebar')},${T('new-conversation-button')}`;
  const TOP_CHROME_SEL = `${T('title-menu-bar')},${T('pane-titlebar-toolbar')},.agy-titlebar,div.shrink-0[style*="height: 46px"],${T('sidebar-split')} > div:first-child`;
  const RAIL_HIDE_LBL = /^(?:后退|前进|返回|back|forward|search|搜索|查找|筛选)/i;

  const CROWN_VARS = ['--ag-br-home-rail-w', '--ag-br-home-crown-x', '--ag-br-home-crown-y'];
  const rmCrownVars = (el) => { for (const k of CROWN_VARS) el?.style?.removeProperty?.(k); };
  const clearCrown = (el) => { if (el) { ra(el, 'data-ag-br-home-rail-top'); rmCrownVars(el); } };
  const setIf = (el, a, v = '1') => { if (el && ga(el, a) !== v) sa(el, a, v); };
  function syncAttrSet(prev, nextSet, attr) {
    for (const n of prev || []) if (!nextSet.has(n)) ra(n, attr);
    for (const n of nextSet) setIf(n, attr);
    return Array.from(nextSet);
  }
  function clearHomeAuxDom(ui) {
    if (!ui) return;
    ra(ui.greetWrap, 'data-ag-br-home-greeting-wrap'); ra(ui.wsBar, 'data-ag-br-home-ws-bar'); clearCrown(ui.railTop);
    for (const n of ui.shells || []) ra(n, 'data-ag-br-home-composer-shell');
    for (const n of ui.homeHidden || []) ra(n, 'data-ag-br-home-hide');
    ui.shells = []; ui.homeHidden = []; ui.railTop = null; ui.crownW = null; ui.crownX = ui.crownY = 0;
  }

  function tagHomeAuxDom(doc, homeEl, ui) {
    if (!homeEl || !ui) return;
    const nSh = new Set(), nHd = new Set(), ib = qs(homeEl, T('agent-input-box'));
    const card = qs(homeEl, '.surface-composer-card') || qs(ib, '.surface-composer-card'), anc = card || ib, gr = qs(homeEl, T('home-greeting'));
    if (gr && anc) {
      let w = gr; while (w.parentElement && w.parentElement !== homeEl && !w.parentElement.contains(anc)) w = w.parentElement;
      if (ui.greetWrap && ui.greetWrap !== w) ra(ui.greetWrap, 'data-ag-br-home-greeting-wrap');
      setIf(w, 'data-ag-br-home-greeting-wrap'); ui.greetWrap = w;
    }
    let wsBar = null, cur = anc;
    for (let d = 0; cur && cur !== homeEl && d < 8; d += 1) {
      if (cur !== card && cur !== ui.stage && cur.parentElement !== homeEl) nSh.add(cur);
      if (!wsBar) for (let s = cur.previousElementSibling; s; s = s.previousElementSibling) {
        if (s === ui.stage || s === ui.greetWrap || s.classList?.contains?.('ag-cs-home-panel-seat') || qs(s, `${T('home-greeting')},${T('agent-input-box')},.surface-composer-card`)) continue;
        if (s.matches?.(WS_ITEM_SEL) || qs(s, WS_ITEM_SEL)) { wsBar = s; break; }
      }
      cur = cur.parentElement;
    }
    if (!wsBar) {
      const tr = qs(homeEl, WS_TRIG_SEL);
      if (tr && !tr.closest?.(`.agy-composer-footer,${T('input-box-bottom-toolbar')}`)) {
        let row = tr.parentElement || tr;
        for (let h = 0, p; h < 3 && (p = row?.parentElement) && p !== homeEl && p !== card && p !== ib && p.parentElement !== homeEl && !qs(p, ED_SEL); h += 1) row = p;
        if (row && row !== homeEl && row !== card && !qs(row, ED_SEL)) wsBar = row;
      }
    }
    if (!wsBar) for (const host of [card, ib]) {
      for (const k of host?.children || []) {
        if (k === card || qs(k, ED_SEL)) break;
        if (!k.classList?.contains?.('agy-composer-footer') && ga(k, 'data-testid') !== 'input-box-bottom-toolbar' && (k.matches?.(WS_ITEM_SEL) || qs(k, WS_ITEM_SEL))) { wsBar = k; break; }
      }
      if (wsBar) break;
    }
    if (ui.wsBar && ui.wsBar !== wsBar) ra(ui.wsBar, 'data-ag-br-home-ws-bar');
    if (wsBar) { nSh.delete(wsBar); setIf(wsBar, 'data-ag-br-home-ws-bar'); ui.wsBar = wsBar; } else ui.wsBar = null;
    ui.shells = syncAttrSet(ui.shells, nSh, 'data-ag-br-home-composer-shell');

    const rail = qs(doc, `${T('sidebar-split')} > div:first-child`), sr = rect(rail), rw = sr?.width || 0;
    const list = qs(doc, T('conversation-list-sidebar')), nav = qs(doc, T('sidebar-navigation-items'));
    const skip = (el) => !el || el.matches?.(RAIL_KEEP_SEL) || el.matches?.(RIGHT_GUARD_SEL) || list?.contains?.(el) || nav?.contains?.(el) || homeEl.contains?.(el);
    const addH = (el) => { if (el && !el.matches?.(RAIL_KEEP_SEL) && !el.matches?.(RIGHT_GUARD_SEL)) nHd.add(el); };
    const brand = qs(doc, `${T('app-logo-menu-trigger')},${T('app-icon-new-conversation-button')}`), toggle = qs(doc, `${T('sidebar-toggle')},${T('toggle-sidebar-button')}`);
    let topRow = null, lca = (toggle || brand)?.parentElement || null;
    if (brand && toggle) while (lca && lca !== doc.body && lca !== doc.documentElement && !lca.contains?.(brand)) lca = lca.parentElement;
    if (lca && lca !== doc.body && lca !== doc.documentElement) {
      if (!qs(lca, RIGHT_GUARD_SEL) && !lca.matches?.(`${T('sidebar-split')},.agy-home`)) {
        let cl = lca;
        for (let h = 0, p; h < 3 && (p = cl.parentElement) && p !== doc.body && p !== rail; h += 1) {
          if (qs(p, RIGHT_GUARD_SEL) || p.matches?.(`${T('sidebar-split')},.agy-home`) || qsa(p, 'button').length > 8) break; cl = p;
        }
        for (const b of qsa(cl, 'button,a,[role="button"]')) if (b !== brand && b !== toggle && !skip(b) && !b.contains?.(brand) && !b.contains?.(toggle) && !brand?.contains?.(b) && !toggle?.contains?.(b)) addH(b);
        for (const h of cl === lca ? [lca] : [lca, cl]) for (const ch of h.children || []) {
          if (ch === brand || ch === toggle || ch === lca || ch.contains?.(brand) || ch.contains?.(toggle)) continue;
          const bs = Array.from(qsa(ch, 'button,a,[role="button"]')); if (bs.length && bs.every((x) => nHd.has(x))) addH(ch);
        }
        topRow = lca;
      } else {
        const maxL = Math.max(320, rw > 140 ? rw + 64 : 320);
        for (const b of qsa(lca, 'button')) if (b !== brand && b !== toggle && !skip(b)) {
          const r = rect(b); if (b.matches?.(RAIL_HIDE_SEL) || RAIL_HIDE_LBL.test(`${ga(b, 'aria-label')} ${ga(b, 'title')}`.trim()) || (r && r.width > 0 && r.left < maxL)) addH(b);
        }
      }
    }
    for (const el of qsa(doc, RAIL_HIDE_SEL)) if (!skip(el)) addH(el);
    for (const bar of qsa(doc, TOP_CHROME_SEL)) for (const b of qsa(bar, 'button')) if (b !== brand && b !== toggle && !skip(b) && (b.matches?.(RAIL_HIDE_SEL) || RAIL_HIDE_LBL.test(`${ga(b, 'aria-label')} ${ga(b, 'title')}`.trim()))) addH(b);
    ui.homeHidden = syncAttrSet(ui.homeHidden, nHd, 'data-ag-br-home-hide');

    if (ui.railTop && ui.railTop !== topRow) { clearCrown(ui.railTop); ui.crownW = null; ui.crownX = ui.crownY = 0; }
    if (topRow) {
      if (sr && rw >= 40) {
        setIf(topRow, 'data-ag-br-home-rail-top');
        const nw = Math.round(rw); if (ui.crownW !== nw) { sp(topRow, CROWN_VARS[0], `${nw}px`); ui.crownW = nw; }
        const tr = rect(topRow);
        if (tr && tr.width > 0 && tr.height > 0 && sr.top > 0) {
          const nx = clamp(Math.round(sr.left - (tr.left - (ui.crownX || 0))), -24, 32), ny = clamp(Math.round(sr.top - (tr.bottom - (ui.crownY || 0))) + 1, -12, 16);
          if (ui.crownX !== nx || !topRow.style?.getPropertyValue?.(CROWN_VARS[1])) { sp(topRow, CROWN_VARS[1], `${nx}px`); ui.crownX = nx; }
          if (ui.crownY !== ny || !topRow.style?.getPropertyValue?.(CROWN_VARS[2])) { sp(topRow, CROWN_VARS[2], `${ny}px`); ui.crownY = ny; }
        }
      } else {
        setIf(topRow, 'data-ag-br-home-rail-top', 'pill');
        if (ui.crownW !== null || ui.crownX || ui.crownY) { rmCrownVars(topRow); ui.crownW = null; ui.crownX = ui.crownY = 0; }
      }
    }
    ui.railTop = topRow;
  }

  mods.homeTheater = {
    DEFAULT_SUBTITLE, FOCUS_SUBTITLE, USAGE_CACHE_KEY, ORB_RETRY_MS, PROP_HINTS, INSPIRATION_BUBBLES, SKIN_SW,
    resolveWhipTintRgb, readClockPrefs, writeClockShape, writeClockMode, readSavedSkin, writeSavedSkin,
    readCachedUsage, writeCachedUsage, findComposerEditor, readComposerText, hasComposerPayload,
    isCandidateMenuOpen, isValidHomeEnter, writeComposerDraft, attachMagnetic6px, fillRuler,
    tagHomeAuxDom, clearHomeAuxDom,
    createInspirationRowController, createHomeIntroController, createHomeRailJellyController,
    createOrbGazeController, createClockController, createVelvetAssetLoader, createIdleTheaterController,
  };
})(typeof window !== 'undefined' ? window : globalThis);
