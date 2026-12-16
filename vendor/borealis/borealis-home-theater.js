(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const OWNED = 'data-ag-prism-theme-pack-owned';
  const qs = (n, s) => n?.querySelector?.(s) || null;
  const qsa = (n, s) => n?.querySelectorAll?.(s) || [];
  const sa = (n, k, v) => n?.setAttribute?.(k, String(v));
  const ga = (n, k) => n?.getAttribute?.(k) || '';
  const ra = (n, k) => n?.removeAttribute?.(k);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const mkNode = (doc, tag, cls, attrs, text) => {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    sa(n, OWNED, '1');
    if (attrs) for (const [k, v] of Object.entries(attrs)) sa(n, k, v);
    if (text != null) n.textContent = text;
    return n;
  };
  const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const DEFAULT_SUBTITLE = '把想法丢给我，一起造出来';
  const FOCUS_SUBTITLE = '键入 / 唤起技能、@ 引用文件，或直接回车跃入工作台';
  const CLOCK_SHAPE_KEY = 'borealis:v4:home-clock-shape';
  const CLOCK_MODE_KEY = 'borealis:v4:home-clock-mode';
  const SKIN_STORAGE_KEY = 'borealis:v4:skin';
  const USAGE_CACHE_KEY = 'ag_br_last_real_usage_v1';
  const ORB_RETRY_MS = [160, 420, 950];
  const VELVET_FALLBACK_B64 = {
    pile: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaGj4DwAFhAKAjM1mJgAAAABJRU5ErkJggg==',
    normal: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaPj/HwAGggL/s75RMwAAAABJRU5ErkJggg==',
  };
  const PROP_HINTS = {
    prism_star: '缎面陶瓷四芒星 · 轻弹失重自转 · 按住 360° 悬浮翻滚把玩',
    brace_sculpture: '陶瓷花括号 · 轻弹失重自转 · 按住 360° 悬浮翻滚把玩',
    torus_pair: '双色陶瓷双环 · 轻掠极光球安全圈可激起张力丝带',
    glass_keycap: '陶瓷指令键帽 · 轻点让极光球转眸致意',
  };
  const INSPIRATION_BUBBLES = [
    { id: 'insp-3d-concept', label: '搭建 3D 交互概念页', bead: '#cc8a64', promptSeed: '帮我设计一个融合建筑丝绸大波面与真 3D 物理雕塑的产品概念页' },
    { id: 'insp-arch-audit', label: '体检仓库架构与性能', bead: '#5b75b8', promptSeed: '对当前仓库进行模块依赖与渲染帧率全面体检并给出优化清单' },
    { id: 'insp-m3e-motion', label: '生成 M3E 动效规范', bead: '#6aa89a', promptSeed: '梳理一套 M3E 弹簧动效与零边框柔瓷色阶设计令牌文档' },
    { id: 'insp-release-check', label: '梳理发版核对清单', bead: '#957fd4', promptSeed: '汇总本次版本改动并生成五防发版核对单与真机验收步骤' },
  ];
  const CHIP_SEL = '[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-testid="user-message-document-chip"],[data-testid="quote-scope-pill"],[data-ag-attachment-chip="1"]';
  const MENU_SEL = '[data-testid="slash-command-menu"],[data-testid="mention-menu"],[data-testid="at-mention-menu"],[data-testid="borealis-model-picker-popover"][data-open="true"],[role="listbox"]:not([hidden])';
  const ED_SEL = '[data-lexical-editor="true"],[contenteditable="true"],textarea,input';
  const SKIN_SW = {
    classic: 'linear-gradient(135deg,#456bd1 0%,#bba9f6 54%,#a0edf2 100%)',
    aurora: 'linear-gradient(135deg,#6254df 0%,#ca89ff 54%,#a8b4ff 100%)',
    mint_sky: 'linear-gradient(135deg,#15aab7 0%,#94dce5 54%,#fff9e9 100%)',
    amber_gold: '#f7e86d',
  };
  const LIGHT_WHIP_RGB = { classic: [0.32, 0.59, 1.0], aurora: [0.56, 0.45, 1.0], mint_sky: [0.15, 0.82, 0.71], amber_gold: [1.0, 0.66, 0.21] };

  const resolveWhipTintRgb = (pol, sid) => (pol === 'dark' ? [1, 1, 1] : ((mods.homeHelpers?.SKIN_LIGHT_WHIP_RGB || LIGHT_WHIP_RGB)[sid] || LIGHT_WHIP_RGB.classic));
  const readStorage = (k) => { try { return root.localStorage?.getItem?.(k) || null; } catch { return null; } };
  const writeStorage = (k, v) => { try { root.localStorage?.setItem?.(k, String(v)); } catch {} };
  const readClockPrefs = (shapes) => {
    const list = Array.isArray(shapes) && shapes.length ? shapes : ['Cookie7Sided', 'Clover4Leaf', 'Square'];
    const raw = readStorage(CLOCK_SHAPE_KEY);
    const norm = mods.homeHelpers?.normalizeClockShape ? mods.homeHelpers.normalizeClockShape(raw) : raw;
    const idx = raw ? list.indexOf(norm) : -1;
    return { shapeIdx: idx >= 0 ? idx : null, analog: readStorage(CLOCK_MODE_KEY) === 'analog' };
  };
  const writeClockShape = (s) => { if (s) writeStorage(CLOCK_SHAPE_KEY, s); };
  const writeClockMode = (a) => writeStorage(CLOCK_MODE_KEY, a ? 'analog' : 'digital');
  const readSavedSkin = () => { const v = readStorage(SKIN_STORAGE_KEY); return v && Object.prototype.hasOwnProperty.call(SKIN_SW, v) ? v : null; };
  const writeSavedSkin = (s) => { if (s) writeStorage(SKIN_STORAGE_KEY, s); };

  function readCachedUsage() {
    try {
      const raw = readStorage(USAGE_CACHE_KEY);
      if (!raw) return null;
      const d = JSON.parse(raw), s = Number(d?.sessions), t = Number(d?.totalTokens), ts = Number(d?.ts);
      return Number.isFinite(s) && s > 0 && Number.isFinite(t) && t > 0 && Number.isFinite(ts) && ts > 0
        ? { sessions: Math.round(s), totalTokens: Math.round(t), ts } : null;
    } catch { return null; }
  }
  function writeCachedUsage(sessions, totalTokens, prevSig) {
    const s = Math.round(Number(sessions)), t = Math.round(Number(totalTokens));
    if (!Number.isFinite(s) || s <= 0 || !Number.isFinite(t) || t <= 0) return prevSig || '';
    const sig = `${s}:${t}`;
    if (prevSig !== sig) writeStorage(USAGE_CACHE_KEY, JSON.stringify({ sessions: s, totalTokens: t, ts: Date.now() }));
    return sig;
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
    for (const m of qsa(doc, MENU_SEL)) {
      if (!m || m.hidden || m.isConnected === false || m.style?.display === 'none' || m.style?.visibility === 'hidden') continue;
      const rects = m.getClientRects?.(); if (!rects || rects.length > 0) return true;
    }
    return false;
  }
  const isValidHomeEnter = (doc, box, ev) => Boolean(ev && box && ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.altKey && !ev.metaKey && !ev.isComposing && ev.keyCode !== 229 && !ev.defaultPrevented && !isCandidateMenuOpen(doc) && ev.target?.closest?.(ED_SEL));

  function writeComposerDraft(doc, box, text) {
    const ed = findComposerEditor(box); if (!ed || typeof text !== 'string' || !text) return false;
    const focusEd = () => { try { ed.focus?.({ preventScroll: true }); } catch { try { ed.focus?.(); } catch {} } };
    const selAll = (end) => {
      if (!doc?.createRange || !doc?.getSelection) return;
      try { const sel = doc.getSelection(), rng = doc.createRange(); rng.selectNodeContents(ed); if (end) rng.collapse(false); sel.removeAllRanges(); sel.addRange(rng); } catch {}
    };
    focusEd();
    try { const h = root.__agPrismComposerDraftsDom; if (typeof h?.writeEditorPlainText === 'function' && h.writeEditorPlainText(root, doc, ed, text)) { focusEd(); selAll(true); return true; } } catch {}
    try {
      const Ev = root.InputEvent || root.Event;
      if (typeof ed.value === 'string') {
        const proto = ed.tagName === 'TEXTAREA' ? root.HTMLTextAreaElement?.prototype : root.HTMLInputElement?.prototype;
        const setV = proto ? Object.getOwnPropertyDescriptor(proto, 'value')?.set : null;
        if (setV) setV.call(ed, text); else ed.value = text;
        if (Ev) ed.dispatchEvent?.(new Ev('input', { bubbles: true, data: text, inputType: 'insertText' }));
        return true;
      }
      let ok = false; selAll(false);
      try {
        const DT = root.DataTransfer, CEv = root.ClipboardEvent;
        if (DT && CEv && typeof ed.dispatchEvent === 'function') {
          const dt = new DT(); dt.setData?.('text/plain', text);
          const ev = new CEv('paste', { bubbles: true, cancelable: true, clipboardData: dt });
          ed.dispatchEvent(ev); if (readComposerText(box).includes(text.trim()) || ev.defaultPrevented) ok = true;
        }
      } catch {}
      if (!ok && typeof doc?.execCommand === 'function') { try { selAll(false); ok = Boolean(doc.execCommand('insertText', false, text)); } catch {} }
      if (!ok) { ed.textContent = text; if (Ev) ed.dispatchEvent?.(new Ev('input', { bubbles: true, data: text, inputType: 'insertReplacementText' })); }
      selAll(true); return true;
    } catch { return false; }
  }

  function attachMagnetic6px(node, opts = {}) {
    if (!node || typeof node.addEventListener !== 'function') return;
    const maxPx = Number(opts.maxPx) > 0 ? Number(opts.maxPx) : 6, dis = typeof opts.isDisabled === 'function' ? opts.isDisabled : () => false;
    const addL = typeof opts.listen === 'function' ? opts.listen : (t, ev, fn, o) => t.addEventListener(ev, fn, o);
    addL(node, 'pointermove', (ev) => {
      if (dis()) return; const r = node.getBoundingClientRect?.(); if (!r || !r.width || !r.height) return;
      node.style?.setProperty?.('--mag-x', `${clamp(((ev.clientX - (r.left + r.width * 0.5)) / (r.width * 0.5)) * maxPx, -maxPx, maxPx).toFixed(1)}px`);
      node.style?.setProperty?.('--mag-y', `${clamp(((ev.clientY - (r.top + r.height * 0.5)) / (r.height * 0.5)) * maxPx, -maxPx, maxPx).toFixed(1)}px`);
    }, { passive: true });
    addL(node, 'pointerleave', () => { node.style?.setProperty?.('--mag-x', '0px'); node.style?.setProperty?.('--mag-y', '0px'); }, { passive: true });
  }

  function createInspirationRowController(doc, hooks = {}) {
    const row = mkNode(doc, 'div', 'hv4-inspire-row ag-br-inspire-row', { 'data-testid': 'borealis-home-inspire-row', 'data-bloom': 'false' });
    const buttons = [];
    for (let i = 0; i < INSPIRATION_BUBBLES.length; i += 1) {
      const def = INSPIRATION_BUBBLES[i], btn = mkNode(doc, 'button', 'hv4-inspire-bubble ag-br-inspire-bubble', { type: 'button', 'data-inspire-id': def.id });
      btn.style.setProperty('--idx', String(i));
      const dot = mkNode(doc, 'span', 'ag-br-inspire-bead', { 'aria-hidden': 'true' }); dot.style.background = def.bead;
      btn.appendChild(dot); btn.appendChild(mkNode(doc, 'span', '', null, def.label));
      attachMagnetic6px(btn, { maxPx: 6, isDisabled: hooks.isDisabled, listen: hooks.listen });
      btn.addEventListener('pointerdown', (ev) => { ev.preventDefault(); });
      btn.addEventListener('click', (ev) => { ev.stopPropagation(); hooks.onSelect?.(def); });
      buttons.push(btn); row.appendChild(btn);
    }
    return {
      el: row, getCount: () => buttons.length, isVisible: () => ga(row, 'data-bloom') === 'true',
      syncPosition(stageEl, boxEl, barEl) {
        if (!stageEl || !row.isConnected) return;
        const sr = stageEl.getBoundingClientRect?.(); if (!sr || sr.height < 120) return;
        const br = boxEl?.getBoundingClientRect?.(), barR = barEl?.getBoundingClientRect?.();
        const maxTop = barR && barR.top > sr.top ? Math.max(24, (barR.top - sr.top) - 42) : Math.max(24, sr.height - 96);
        if (br && br.height > 10) {
          row.style.top = `${Math.min((br.bottom - sr.top) + 10, maxTop).toFixed(1)}px`;
          row.style.left = `${((br.left + br.width * 0.5) - sr.left).toFixed(1)}px`;
          row.style.width = `${Math.min(692, Math.max(260, Math.round(br.width)))}px`;
        } else { row.style.top = `${maxTop.toFixed(1)}px`; row.style.left = '50%'; row.style.width = 'min(692px, calc(100% - 48px))'; }
      },
      syncBloom({ introReady, islandOpen, hasPayload, focused } = {}) {
        sa(row, 'data-bloom', Boolean(introReady && !islandOpen && !hasPayload));
        sa(row, 'data-composer-focused', Boolean(focused));
      },
      destroy() { row.remove?.(); },
    };
  }

  function createHomeIntroController(doc, hooks = {}) {
    const DUR = 800; let raf = 0, t0 = 0, done = false, compReady = false, dead = false;
    const eCub = (t) => { const c = clamp(t, 0, 1); return 1 - Math.pow(1 - c, 3); };
    const eBack = (t, ov = 1.45) => { const c = clamp(t, 0, 1); return 1 + (ov + 1) * Math.pow(c - 1, 3) + ov * Math.pow(c - 1, 2); };
    const stop = () => { if (raf) { root.cancelAnimationFrame?.(raf); raf = 0; } };
    function clear() {
      sa(hooks.getStage?.(), 'data-intro', 'done');
      hooks.setFluidIntro?.({ archScale: 1, podiumScale: 1, podiumRotDeg: 0 });
      const od = hooks.getOrbDrop?.(); if (od?.style) { od.style.opacity = ''; od.style.transform = ''; }
      for (const el of hooks.getComposerEls?.() || []) if (el?.style) { el.style.opacity = ''; el.style.transform = ''; }
      for (const el of hooks.getChromeEls?.() || []) if (el?.style) el.style.opacity = '';
      hooks.clearPianoIntro?.();
    }
    function finish() { stop(); done = true; clear(); if (!compReady) { compReady = true; hooks.onComposerReady?.(); } hooks.onDone?.(); }
    function applyAt(ms) {
      if (dead) return; if (ms >= DUR) { finish(); return; }
      sa(hooks.getStage?.(), 'data-intro', 'active');
      const t = Math.max(0, ms), uF = clamp(t / 340, 0, 1);
      hooks.setFluidIntro?.({ archScale: 0.56 + 0.44 * eCub(uF), podiumScale: 0.08 + 0.92 * eBack(uF, 1.35), podiumRotDeg: -14 * (1 - eCub(uF)) });
      const od = hooks.getOrbDrop?.();
      if (od?.style) {
        const uO = clamp((t - 150) / 380, 0, 1);
        if (uO <= 0) { od.style.opacity = '0'; od.style.transform = 'translate3d(0,-84px,0) scale(0.72)'; }
        else { const oe = eBack(uO, 1.55); od.style.opacity = Math.min(1, uO / 0.24).toFixed(3); od.style.transform = `translate3d(0,${(-84 * (1 - oe)).toFixed(2)}px,0) scale(${(0.72 + 0.28 * oe).toFixed(4)})`; }
      }
      hooks.setPianoIntro?.(t, eCub);
      const eC = eCub(clamp((t - 420) / 340, 0, 1));
      for (const el of hooks.getComposerEls?.() || []) if (el?.style) { el.style.opacity = eC.toFixed(3); el.style.transform = `translate3d(0,${(18 * (1 - eC)).toFixed(2)}px,0)`; }
      if (!compReady && t >= 480) { compReady = true; hooks.onComposerReady?.(); }
      const cOp = eCub(clamp((t - 480) / 320, 0, 1)).toFixed(3);
      for (const el of hooks.getChromeEls?.() || []) if (el?.style) el.style.opacity = cOp;
    }
    function start() {
      if (dead) return; stop(); done = false; compReady = false;
      if (hooks.isReduced?.() || hooks.isSuspended?.() || doc?.hidden || typeof root.requestAnimationFrame !== 'function') { finish(); return; }
      t0 = root.performance?.now?.() ?? Date.now(); applyAt(0);
      const tick = (nowMs) => { raf = 0; if (dead) return; if (doc?.hidden || hooks.isReduced?.() || hooks.isSuspended?.()) { finish(); return; } applyAt(nowMs - t0); if (!done) raf = root.requestAnimationFrame(tick); };
      raf = root.requestAnimationFrame(tick);
    }
    return { start, finish, applyAt, isDone: () => done, getState: () => ({ done, active: Boolean(raf), durationMs: DUR }), destroy() { dead = true; stop(); clear(); } };
  }

  function createHomeRailJellyController(doc, hooks = {}) {
    const svg = doc.createElementNS(SVG_NS, 'svg'), pathEl = doc.createElementNS(SVG_NS, 'path');
    sa(svg, 'class', 'ag-br-rail-jelly-svg'); sa(svg, OWNED, '1'); sa(svg, 'aria-hidden', 'true');
    sa(pathEl, 'class', 'ag-br-rail-jelly-path'); svg.appendChild(pathEl);
    const mkSp = (pos, w, z) => ({ pos, vel: 0, target: pos, w, z });
    const topSp = mkSp(56, 11.4, 0.64), midSp = mkSp(56, 15.0, 0.61), botSp = mkSp(56, 10.6, 0.66);
    const radSp = mkSp(24, 12.6, 0.70), stgSp = mkSp(0, 9.8, 0.68), clkSp = mkSp(0, 14.2, 0.68);
    let raf = 0, prevMs = 0, t0 = 0, exp = false, dead = false, sbEl = null, lastB = 0, maxEB = 0, minCB = 0, minBr = 1;
    const step = (sp, dt) => { sp.vel += (-sp.w * sp.w * (sp.pos - sp.target) - 2 * sp.z * sp.w * sp.vel) * dt; sp.pos += sp.vel * dt; if (Math.abs(sp.pos - sp.target) < 0.32 && Math.abs(sp.vel) < 0.85) { sp.pos = sp.target; sp.vel = 0; return false; } return true; };
    function mkPath(xt, xm, xb, rad, h) {
      const xT = Math.max(44, xt), xM = Math.max(36, xm), xB = Math.max(44, xb), H = Math.max(120, h);
      const r = Math.max(10, Math.min(rad, xT * 0.49, xB * 0.49, H * 0.25)), yM = H * 0.43, u = Math.max(12, yM - r), d = Math.max(12, H - r - yM);
      return `M 0,${r.toFixed(2)} Q 0,0 ${r.toFixed(2)},0 L ${(xT - r).toFixed(2)},0 Q ${xT.toFixed(2)},0 ${xT.toFixed(2)},${r.toFixed(2)} C ${xT.toFixed(2)},${(r + u * 0.48).toFixed(2)} ${xM.toFixed(2)},${(yM - u * 0.48).toFixed(2)} ${xM.toFixed(2)},${yM.toFixed(2)} C ${xM.toFixed(2)},${(yM + d * 0.48).toFixed(2)} ${xB.toFixed(2)},${(H - r - d * 0.48).toFixed(2)} ${xB.toFixed(2)},${(H - r).toFixed(2)} Q ${xB.toFixed(2)},${H.toFixed(2)} ${(xB - r).toFixed(2)},${H.toFixed(2)} L ${r.toFixed(2)},${H.toFixed(2)} Q 0,${H.toFixed(2)} 0,${(H - r).toFixed(2)} Z`;
    }
    function clear() {
      if (sbEl?.style) { try { sbEl.style.clipPath = ''; } catch {} }
      sbEl = null; sa(svg, 'data-active', 'false');
      const stg = hooks.getStage?.();
      if (stg?.style) { stg.style.setProperty('--ag-br-stage-x', '0px'); stg.style.setProperty('--ag-br-stage-scale', '1'); stg.style.setProperty('--ag-br-clock-x', '0px'); }
    }
    const stop = () => { if (raf) { root.cancelAnimationFrame?.(raf); raf = 0; } clear(); };
    function trigger(nextExp) {
      if (dead || hooks.isReduced?.() || hooks.isSuspended?.() || doc?.hidden || (Number(root.innerWidth) || 1280) <= 820) { stop(); return; }
      const stg = hooks.getStage?.(); if (!stg) return;
      const sb = qs(doc, '[data-testid="sidebar-split"] > div:first-child'), sbW = sb?.getBoundingClientRect?.()?.width || 0;
      exp = Boolean(nextExp);
      const sW = sbW > 20 ? sbW : (exp ? 56 : 252), tW = exp ? Math.max(236, sbW > 180 ? sbW : 252) : 56;
      topSp.pos = midSp.pos = botSp.pos = sW; topSp.vel = midSp.vel = botSp.vel = 0; topSp.target = midSp.target = botSp.target = tW;
      radSp.pos = exp ? 24 : 22; radSp.vel = 0; radSp.target = exp ? 22 : 24;
      midSp.w = exp ? 15.0 : 14.4; midSp.z = exp ? 0.61 : 0.64; topSp.w = exp ? 11.4 : 11.8; topSp.z = exp ? 0.64 : 0.66; botSp.w = exp ? 10.6 : 11.2; botSp.z = exp ? 0.66 : 0.67;
      stgSp.pos = exp ? -16 : 16; stgSp.vel = exp ? 190 : -190; stgSp.target = 0;
      clkSp.pos = exp ? -20 : 20; clkSp.vel = exp ? 220 : -220; clkSp.target = 0;
      minBr = 1; t0 = prevMs = root.performance?.now?.() ?? Date.now(); sbEl = sb;
      if (typeof root.requestAnimationFrame !== 'function') { stop(); return; }
      if (raf) root.cancelAnimationFrame?.(raf);
      const tick = (now) => {
        raf = 0; if (dead || doc?.hidden || hooks.isReduced?.() || hooks.isSuspended?.() || now - t0 > 860) { stop(); return; }
        const dt = clamp((now - prevMs) / 1000, 0.001, 0.04); prevMs = now;
        let mv = step(topSp, dt); mv = step(midSp, dt) || mv; mv = step(botSp, dt) || mv; mv = step(radSp, dt) || mv;
        if (now - t0 >= 14) mv = step(clkSp, dt) || mv;
        if (now - t0 >= 38) mv = step(stgSp, dt) || mv;
        lastB = midSp.pos - 0.5 * (topSp.pos + botSp.pos);
        if (lastB > maxEB) maxEB = lastB; if (lastB < minCB) minCB = lastB;
        const sr = stg.getBoundingClientRect?.(), sbr = sbEl?.getBoundingClientRect?.(), h = Math.max(160, sbr?.height || ((sr?.height || 720) - 26));
        const d = mkPath(topSp.pos, midSp.pos, botSp.pos, radSp.pos, h);
        sa(svg, 'viewBox', `0 0 360 ${Math.round(h)}`); sa(pathEl, 'd', d);
        if (sr && sbr) { svg.style.left = `${(sbr.left - sr.left).toFixed(1)}px`; svg.style.top = `${(sbr.top - sr.top).toFixed(1)}px`; svg.style.height = `${h.toFixed(1)}px`; }
        sa(svg, 'data-active', exp);
        if (sbEl?.style) { try { sbEl.style.clipPath = exp ? '' : `path("${d}")`; } catch {} }
        const br = 1 - 0.008 * Math.min(1, Math.abs(stgSp.vel) / 360); if (br < minBr) minBr = br;
        stg.style.setProperty('--ag-br-stage-x', `${stgSp.pos.toFixed(2)}px`); stg.style.setProperty('--ag-br-stage-scale', br.toFixed(5)); stg.style.setProperty('--ag-br-clock-x', `${clkSp.pos.toFixed(2)}px`);
        hooks.onStep?.();
        if (mv) raf = root.requestAnimationFrame(tick); else clear();
      };
      raf = root.requestAnimationFrame(tick);
    }
    return {
      el: svg, trigger, stop,
      getStats: () => ({ active: Boolean(raf), lastBulgePx: Number(lastB.toFixed(2)), maxExpandBulgePx: Number(maxEB.toFixed(2)), minCollapseBulgePx: Number(minCB.toFixed(2)), minBreathScale: Number(minBr.toFixed(5)) }),
      destroy() { dead = true; stop(); svg.remove?.(); },
    };
  }

  function createOrbGazeController(hooks = {}) {
    const ORDER = ['drag', 'popover', 'typing', 'hover', 'rail', 'idle'], slots = Object.create(null);
    let rTmr = 0, locked = false, active = null, lx = null, ly = null;
    function flush() {
      let ns = null, nx = null, ny = null;
      if (!locked) for (const k of ORDER) { const e = slots[k]; if (e && Number.isFinite(e.x) && Number.isFinite(e.y)) { ns = k; nx = e.x; ny = e.y; break; } }
      active = ns; if (nx === lx && ny === ly) return; lx = nx; ly = ny; hooks.applyTarget?.(nx, ny, ns);
    }
    function setSource(slot, x, y) { if (x == null || y == null || !Number.isFinite(x) || !Number.isFinite(y)) delete slots[slot]; else slots[slot] = { x, y }; flush(); }
    return {
      setSource,
      guideComposer(box) {
        if (!box) { setSource('typing', null, null); return; }
        const r = (findComposerEditor(box) || box).getBoundingClientRect?.(); if (!r || r.width <= 0 || r.height <= 0) return;
        setSource('typing', r.left + r.width * Math.min(0.84, 0.16 + Math.min(readComposerText(box).length, 42) * 0.016), r.top + Math.min(r.height * 0.52, 26));
      },
      triggerRailGlance(open, orb) {
        if (rTmr) { root.clearTimeout?.(rTmr); rTmr = 0; }
        if (!orb || !Number.isFinite(orb.cx) || !Number.isFinite(orb.cy)) return;
        setSource('rail', orb.cx + (open ? 245 : -245), orb.cy - 14);
        if (typeof root.setTimeout === 'function') rTmr = root.setTimeout(() => { rTmr = 0; setSource('rail', null, null); }, 400);
      },
      setLocked(flag) { locked = Boolean(flag); flush(); }, getActiveSource: () => active,
      clearAll() { if (rTmr) { root.clearTimeout?.(rTmr); rTmr = 0; } for (const k of ORDER) delete slots[k]; locked = false; flush(); },
    };
  }

  function createVelvetAssetLoader({ isAlive, after, markReq } = {}) {
    let urls = [];
    function fb(rel) {
      const b64 = String(rel).includes('normal') ? VELVET_FALLBACK_B64.normal : VELVET_FALLBACK_B64.pile;
      try {
        if (typeof root.atob === 'function' && typeof root.Blob === 'function' && typeof root.URL?.createObjectURL === 'function') {
          const bin = root.atob(b64), bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
          const u = root.URL.createObjectURL(new root.Blob([bytes], { type: 'image/png' })); urls.push(u); return u;
        }
      } catch {}
      return `data:image/png;base64,${b64}`;
    }
    return {
      loadAssetUrl(rel) {
        const alive = typeof isAlive === 'function' ? isAlive : () => true;
        if (!alive()) return new Promise(() => {});
        markReq?.(rel);
        return new Promise((res) => {
          const run = (n) => {
            if (!alive()) return;
            const retry = () => { if (!alive()) return; if (n < ORB_RETRY_MS.length && typeof after === 'function') { after(() => run(n + 1), ORB_RETRY_MS[n]); return; } res(fb(rel)); };
            const b = root.__agPrismBorealisAssetBridge; if (!b?.loadAssetObjectUrl) { retry(); return; }
            Promise.resolve().then(() => b.loadAssetObjectUrl(rel, 'borealis')).then((u) => { if (alive()) { if (u) res(u); else retry(); } }, retry);
          };
          run(0);
        });
      },
      revokeFallbacks() { for (const u of urls) { try { root.URL?.revokeObjectURL?.(u); } catch {} } urls = []; },
    };
  }

  function createIdleTheaterController(doc, hooks = {}) {
    let dead = false, bCur = 0, sCur = 0, beats = 0, last = null, gazeOn = false, gTmr = 0, ivId = 0;
    const now = () => root.performance?.now?.() ?? Date.now();
    let lastUser = now(), lastBeat = lastUser - 4000;
    const clrG = () => { if (gTmr) { root.clearTimeout?.(gTmr); gTmr = 0; } };
    function yieldActivity() { lastUser = now(); if (gazeOn) { gazeOn = false; clrG(); hooks.orbLookAt?.(null, null); } }
    function triggerIdleBeat(expBeat) {
      if (dead || hooks.isReduced?.() || hooks.isSuspended?.() || doc?.hidden) return null;
      const b = typeof expBeat === 'number' ? ((expBeat % 3) + 3) % 3 : (bCur % 3);
      bCur = (b + 1) % 3; lastBeat = now(); beats += 1;
      if (b === 0) {
        const t = hooks.spinSculpture?.(sCur); sCur = (sCur + 1) % 4;
        if (t && Number.isFinite(t.screenX) && Number.isFinite(t.screenY)) {
          gazeOn = true; hooks.orbLookAt?.(t.screenX, t.screenY); hooks.orbHappy?.(); clrG();
          if (typeof root.setTimeout === 'function') gTmr = root.setTimeout(() => { gTmr = 0; if (gazeOn) { gazeOn = false; if (!dead) hooks.orbLookAt?.(null, null); } }, 1850);
          return (last = `sculpture_glance:${t.id || 'prop'}`);
        }
      }
      if (b === 1) { hooks.sweepTitle?.(0.92, 1.15); return (last = 'sunlit_wing_sweep'); }
      hooks.orbRibbonFlourish?.(); return (last = 'orb_ribbon_flourish');
    }
    if (typeof root.setInterval === 'function') ivId = root.setInterval(() => { if (!dead && !doc?.hidden && !hooks.isSuspended?.() && !hooks.isReduced?.() && !hooks.isBusy?.()) { const t = now(); if (t - lastUser >= 8500 && t - lastBeat >= 8500) triggerIdleBeat(); } }, 900);
    return { yieldActivity, triggerIdleBeat, getStats: () => ({ beatCount: beats, lastLabel: last }), destroy() { if (dead) return; dead = true; clrG(); if (ivId) { root.clearInterval?.(ivId); ivId = 0; } } };
  }

  function fillRuler(doc, btn, items, fallbackLabel) {
    if (!btn) return;
    const mk = (t, c, txt) => mkNode(doc, t, c, null, txt);
    btn.replaceChildren();
    if (!items.length) btn.appendChild(mk('span', 'ag-br-home-stat-lbl', fallbackLabel));
    else for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      if (i > 0 && it.sepBefore) btn.appendChild(mk('span', 'ag-br-ruler-sep', '·'));
      const seg = mk('span', 'ag-br-home-stat-seg');
      if (it.dot) seg.appendChild(mk('span', `ag-br-home-stat-dot ${it.dot}`));
      if (it.valFirst) { if (it.value) seg.appendChild(mk('strong', 'ag-br-home-stat-val', it.value)); if (it.label) seg.appendChild(mk('span', 'ag-br-home-stat-lbl', it.label)); }
      else { if (it.label) seg.appendChild(mk('span', 'ag-br-home-stat-lbl', it.label)); if (it.value) seg.appendChild(mk('strong', 'ag-br-home-stat-val', it.value)); }
      btn.appendChild(seg);
    }
    btn.appendChild(mk('span', 'ag-br-ruler-chev', '›'));
  }

  function createClockController(doc, hooks = {}) {
    const hh = mods.homeHelpers || {}, shapes = hh.CLOCK_SHAPES || ['Cookie7Sided', 'Clover4Leaf', 'Square'], labels = hh.CLOCK_SHAPE_LABELS || {};
    const { buildClockPath, interpolateClockPath, computeAnalogDotAvoidDeg } = hh, saved = readClockPrefs(shapes);
    let idx = saved.shapeIdx !== null ? saved.shapeIdx : 0, userPinned = saved.shapeIdx !== null;
    let analog = Boolean(saved.analog), morphRaf = 0, morphDir = 1, dblIdx = null, dblAt = 0, timerId = 0, dead = false;
    const mk = (t, c, a, txt) => mkNode(doc, t, c, a, txt);
    const mkSvg = (t, a) => { const n = doc.createElementNS(SVG_NS, t); if (a) for (const [k, v] of Object.entries(a)) sa(n, k, v); return n; };
    const add = (p, kids) => { for (const k of kids) p.appendChild(k); return p; };

    const btn = mk('button', 'ag-br-clock', { type: 'button', 'data-testid': 'borealis-living-clock', 'aria-label': 'Living M3E clock', title: '单击切换 M3E 形状（7瓣曲奇 · 四叶瓣 · 柔方圆）· 双击切换模拟双针' });
    const pathEl = mkSvg('path', { class: 'ag-br-clock-body', d: buildClockPath ? buildClockPath(shapes[idx]) : '' });
    const svgEl = add(mkSvg('svg', { class: 'ag-br-clock-svg', viewBox: '0 0 100 100', 'aria-hidden': 'true' }), [add(mkSvg('g', { class: 'ag-br-clock-spin' }), [pathEl])]);
    const hhEl = mk('span', 'hv4-roll-num'), mmEl = mk('span', 'hv4-roll-num'), dayEl = mk('span', 'ag-br-clock-day');
    const face = add(mk('div', 'ag-br-clock-face'), [add(mk('div', 'ag-br-clock-time'), [hhEl, mk('span', 'ag-br-clock-colon', null, ':'), mmEl]), dayEl]);
    const dotG = add(mkSvg('g', { transform: 'rotate(180 50 50)' }), [mkSvg('circle', { class: 'ag-br-clock-analog-dot', cx: '50', cy: '20.5', r: '3.8' })]);
    const hrG = add(mkSvg('g', { transform: 'rotate(0 50 50)' }), [mkSvg('rect', { class: 'ag-br-clock-analog-hour-rect', x: '46.2', y: '28.8', width: '7.6', height: '25.0', rx: '3.8', ry: '3.8' })]);
    const minG = add(mkSvg('g', { transform: 'rotate(0 50 50)' }), [mkSvg('rect', { class: 'ag-br-clock-analog-minute-rect', x: '47.3', y: '17.5', width: '5.4', height: '35.2', rx: '2.7', ry: '2.7' })]);
    const analogSvg = add(mkSvg('svg', { class: 'ag-br-clock-analog', viewBox: '0 0 100 100', 'aria-hidden': 'true' }), [dotG, hrG, minG, mkSvg('circle', { class: 'ag-br-clock-analog-pivot', cx: '50', cy: '50', r: '3.1' })]);
    add(btn, [svgEl, face, analogSvg]);

    function rollDigits(hostEl, nextText, forceRoll) {
      if (!hostEl) return;
      const prev = hostEl.getAttribute('data-val') || hostEl.textContent || '';
      if (prev === nextText && !forceRoll) return;
      sa(hostEl, 'data-val', nextText);
      if (hooks.isReduced?.() || hooks.isSuspended?.() || (!prev && !forceRoll)) { hostEl.textContent = nextText; return; }
      hostEl.replaceChildren();
      hostEl.appendChild(add(mk('span', 'hv4-roll-slot'), [mk('span', 'hv4-roll-out', null, prev || nextText), mk('span', 'hv4-roll-in', null, nextText)]));
      hooks.after?.(() => { if (hostEl.getAttribute('data-val') === nextText) hostEl.textContent = nextText; }, 340);
    }
    function sync(forceRoll) {
      if (dead) return;
      const now = new Date(), h = now.getHours(), m = now.getMinutes();
      rollDigits(hhEl, String(h).padStart(2, '0'), Boolean(forceRoll));
      rollDigits(mmEl, String(m).padStart(2, '0'), Boolean(forceRoll));
      dayEl.textContent = WEEKDAYS_ZH[now.getDay()];
      const hDeg = ((h % 12) + m / 60) * 30, mDeg = (m + now.getSeconds() / 60) * 6;
      const dotDeg = typeof computeAnalogDotAvoidDeg === 'function' ? computeAnalogDotAvoidDeg(hDeg, mDeg) : (mDeg + 180) % 360;
      sa(hrG, 'transform', `rotate(${hDeg.toFixed(2)} 50 50)`); sa(minG, 'transform', `rotate(${mDeg.toFixed(2)} 50 50)`);
      sa(dotG, 'transform', `rotate(${dotDeg.toFixed(2)} 50 50)`); sa(btn, 'data-clock-shape', shapes[idx]); sa(btn, 'data-clock-mode', analog ? 'analog' : 'digital');
    }
    const stopRaf = () => { if (morphRaf) { root.cancelAnimationFrame?.(morphRaf); morphRaf = 0; } };
    function morphTo(targetIdx, instant) {
      const fromShape = shapes[idx]; idx = ((targetIdx % shapes.length) + shapes.length) % shapes.length; const toShape = shapes[idx];
      sa(btn, 'data-clock-shape', toShape); stopRaf();
      if (!buildClockPath) return toShape;
      if (instant || fromShape === toShape || hooks.isReduced?.() || hooks.isSuspended?.() || typeof interpolateClockPath !== 'function' || typeof root.requestAnimationFrame !== 'function') {
        sa(pathEl, 'd', buildClockPath(toShape)); svgEl.style.transform = ''; return toShape;
      }
      const startMs = root.performance?.now?.() ?? Date.now(); morphDir = -morphDir; const spinSign = morphDir;
      const step = (nowMs) => {
        if (dead) { morphRaf = 0; return; }
        const raw = Math.max(0, Math.min(1, (nowMs - startMs) / 440));
        sa(pathEl, 'd', interpolateClockPath(fromShape, toShape, 1 - Math.pow(1 - raw, 3)));
        const bounce = Math.sin(raw * Math.PI) * Math.exp(-raw * 1.65), rot = Math.sin(raw * Math.PI) * 18 * spinSign * (1 - raw * 0.42);
        svgEl.style.transform = `scale(${(1 + bounce * 0.12).toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
        if (raw < 1) morphRaf = root.requestAnimationFrame(step); else { morphRaf = 0; sa(pathEl, 'd', buildClockPath(toShape)); svgEl.style.transform = ''; }
      };
      morphRaf = root.requestAnimationFrame(step);
      return toShape;
    }
    btn.addEventListener('click', (ev) => {
      ev.stopPropagation(); const nowMs = root.performance?.now?.() ?? Date.now();
      if (ev.detail >= 2 && dblIdx !== null && nowMs - dblAt < 650) return;
      dblIdx = idx; dblAt = nowMs; userPinned = true;
      const nextShape = morphTo(idx + 1, false); writeClockShape(nextShape); sync(!analog);
      hooks.onInteract?.(btn.getBoundingClientRect?.(), true, `Pixel M3E 时钟已弹性形变为「${labels[nextShape] || nextShape}」`);
    });
    btn.addEventListener('dblclick', (ev) => {
      ev.preventDefault(); ev.stopPropagation(); const nowMs = root.performance?.now?.() ?? Date.now();
      if (dblIdx !== null && nowMs - dblAt < 650 && idx !== dblIdx) writeClockShape(morphTo(dblIdx, false));
      dblIdx = null; analog = !analog; writeClockMode(analog); sync(false);
      hooks.onInteract?.(btn.getBoundingClientRect?.(), false, analog ? 'Pixel M3E 时钟已切换为「极简模拟双针」表盘' : 'Pixel M3E 时钟已切换为「数字钟」表盘');
    });
    sync(false);
    if (typeof root.setInterval === 'function') timerId = root.setInterval(() => { if (!doc?.hidden && !dead) sync(false); }, 15000);
    return {
      el: btn, sync, stopRaf,
      syncPresetDefault(defaultIdx, instant) { if (!analog && !userPinned && typeof defaultIdx === 'number') { morphTo(defaultIdx, instant); sync(false); } },
      getState: () => ({ shape: shapes[idx], analog }),
      destroy() { dead = true; stopRaf(); if (timerId) { root.clearInterval?.(timerId); timerId = 0; } },
    };
  }

  const WS_TRIG_SEL = '[data-testid="project-selector-trigger"],[data-testid*="project-selector"],[data-testid*="workspace-selector"],[data-testid*="branch-selector"]';
  const WS_ITEM_SEL = `button,[role="combobox"],select,${WS_TRIG_SEL},[data-testid*="workspace"],[data-testid*="branch"]`;
  const RAIL_KEEP_SEL = '[data-testid="app-logo-menu-trigger"],[data-testid="app-icon-new-conversation-button"],[data-testid="sidebar-toggle"],[data-testid="toggle-sidebar-button"]';
  const RAIL_HIDE_SEL = '[data-ag-br-nav-btn="1"],[data-testid="nav-back-button"],[data-testid="nav-forward-button"],[data-testid="sidebar-search-button"],[data-testid="conversation-filter-button"]';
  const RAIL_HIDE_LBL = /^(?:后退|前进|返回|back|forward|search|搜索|查找|筛选)/i;

  function clearHomeAuxDom(ui) {
    if (!ui) return;
    ra(ui.greetWrap, 'data-ag-br-home-greeting-wrap'); ra(ui.wsBar, 'data-ag-br-home-ws-bar'); ra(ui.railTop, 'data-ag-br-home-rail-top');
    for (const n of ui.shells || []) ra(n, 'data-ag-br-home-composer-shell');
    for (const n of ui.homeHidden || []) ra(n, 'data-ag-br-home-hide');
    ui.shells = []; ui.homeHidden = []; ui.railTop = null;
  }

  function tagHomeAuxDom(doc, homeEl, ui) {
    if (!homeEl || !ui) return;
    for (const n of ui.shells || []) ra(n, 'data-ag-br-home-composer-shell');
    for (const n of ui.homeHidden || []) ra(n, 'data-ag-br-home-hide');
    ra(ui.railTop, 'data-ag-br-home-rail-top');
    const shells = [], homeHidden = [], inputBox = qs(homeEl, '[data-testid="agent-input-box"]');
    const card = qs(homeEl, '.surface-composer-card') || qs(inputBox, '.surface-composer-card');
    const anchor = card || inputBox, greeting = qs(homeEl, '[data-testid="home-greeting"]');
    if (greeting && anchor) {
      let w = greeting;
      while (w.parentElement && w.parentElement !== homeEl && !w.parentElement.contains(anchor)) w = w.parentElement;
      if (ui.greetWrap && ui.greetWrap !== w) ra(ui.greetWrap, 'data-ag-br-home-greeting-wrap');
      sa(w, 'data-ag-br-home-greeting-wrap', '1'); ui.greetWrap = w;
    }
    let wsBar = null, cur = anchor;
    for (let d = 0; cur && cur !== homeEl && d < 8; d += 1) {
      if (cur !== card && cur !== ui.stage && cur.parentElement !== homeEl) { sa(cur, 'data-ag-br-home-composer-shell', '1'); shells.push(cur); }
      if (!wsBar) {
        for (let sib = cur.previousElementSibling; sib; sib = sib.previousElementSibling) {
          if (sib === ui.stage || sib === ui.greetWrap || sib.classList?.contains?.('ag-cs-home-panel-seat')) continue;
          if (qs(sib, '[data-testid="home-greeting"],[data-testid="agent-input-box"],.surface-composer-card')) continue;
          if (sib.matches?.(WS_ITEM_SEL) || qs(sib, WS_ITEM_SEL)) { wsBar = sib; break; }
        }
      }
      cur = cur.parentElement;
    }
    if (!wsBar) {
      const trig = qs(homeEl, WS_TRIG_SEL);
      if (trig && !trig.closest?.('.agy-composer-footer,[data-testid="input-box-bottom-toolbar"]')) {
        let row = trig.parentElement || trig;
        for (let h = 0; h < 3 && row?.parentElement && row.parentElement !== homeEl && row.parentElement !== card && row.parentElement !== inputBox && row.parentElement.parentElement !== homeEl && !qs(row.parentElement, ED_SEL); h += 1) row = row.parentElement;
        if (row && row !== homeEl && row !== card && !qs(row, ED_SEL)) wsBar = row;
      }
    }
    if (!wsBar) {
      for (const host of [card, inputBox]) {
        for (const k of host?.children || []) {
          if (k === card || qs(k, ED_SEL)) break;
          if (k.classList?.contains?.('agy-composer-footer') || ga(k, 'data-testid') === 'input-box-bottom-toolbar') continue;
          if (k.matches?.(WS_ITEM_SEL) || qs(k, WS_ITEM_SEL)) { wsBar = k; break; }
        }
        if (wsBar) break;
      }
    }
    if (ui.wsBar && ui.wsBar !== wsBar) ra(ui.wsBar, 'data-ag-br-home-ws-bar');
    if (wsBar) { ra(wsBar, 'data-ag-br-home-composer-shell'); sa(wsBar, 'data-ag-br-home-ws-bar', '1'); ui.wsBar = wsBar; } else ui.wsBar = null;

    const rail = qs(doc, '[data-testid="sidebar-split"] > div:first-child');
    if (rail) {
      const list = qs(rail, '[data-testid="conversation-list-sidebar"]'), nav = qs(rail, '[data-testid="sidebar-navigation-items"]');
      const markHide = (el) => { if (!el || ga(el, 'data-ag-br-home-hide') === '1') return; sa(el, 'data-ag-br-home-hide', '1'); homeHidden.push(el); };
      for (const b of qsa(rail, 'button')) {
        if (b.matches?.(RAIL_KEEP_SEL) || list?.contains?.(b) || nav?.contains?.(b)) continue;
        const lbl = `${ga(b, 'aria-label')} ${ga(b, 'title')}`.trim();
        if (b.matches?.(RAIL_HIDE_SEL) || RAIL_HIDE_LBL.test(lbl)) markHide(b);
      }
      const brand = qs(rail, '[data-testid="app-logo-menu-trigger"],[data-testid="app-icon-new-conversation-button"]');
      const toggle = qs(rail, '[data-testid="sidebar-toggle"],[data-testid="toggle-sidebar-button"]');
      if (brand && toggle) {
        let p = brand.parentElement;
        while (p && p !== rail && !p.contains?.(toggle)) p = p.parentElement;
        if (p && p !== rail) {
          sa(p, 'data-ag-br-home-rail-top', '1'); ui.railTop = p;
          for (const ch of p.children || []) {
            if (ch === brand || ch === toggle || ch.contains?.(brand) || ch.contains?.(toggle)) continue;
            const btns = Array.from(qsa(ch, 'button,a,[role="button"]'));
            if (btns.length && btns.every((x) => ga(x, 'data-ag-br-home-hide') === '1')) markHide(ch);
          }
        }
      }
    }
    ui.shells = shells; ui.homeHidden = homeHidden;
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
