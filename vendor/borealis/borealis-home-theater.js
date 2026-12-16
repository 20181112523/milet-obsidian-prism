(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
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

  const findComposerEditor = (box) => box?.querySelector?.(ED_SEL) || null;
  function readComposerText(box) {
    const ed = findComposerEditor(box);
    if (!ed) return '';
    let raw = '';
    try {
      const h = root.__agPrismComposerDraftsDom;
      raw = typeof h?.readEditorPlainText === 'function' ? h.readEditorPlainText(ed) : (typeof ed.value === 'string' ? ed.value : String(ed.innerText ?? ed.textContent ?? ''));
    } catch { raw = String(ed.textContent || ''); }
    return String(raw || '').replace(/[\u200B-\u200D\u2060\uFEFF]/g, '').trim();
  }
  const hasComposerPayload = (box) => Boolean(box && (readComposerText(box).length > 0 || box.querySelector?.(CHIP_SEL)));
  function isCandidateMenuOpen(doc) {
    if (!doc?.querySelectorAll) return false;
    const menus = doc.querySelectorAll(MENU_SEL);
    for (let i = 0; i < menus.length; i += 1) {
      const m = menus[i];
      if (!m || m.hidden || m.isConnected === false || m.style?.display === 'none' || m.style?.visibility === 'hidden') continue;
      const rects = m.getClientRects?.();
      if (!rects || rects.length > 0) return true;
    }
    return false;
  }
  function isValidHomeEnter(doc, box, ev) {
    return Boolean(ev && box && ev.key === 'Enter' && !ev.shiftKey && !ev.ctrlKey && !ev.altKey && !ev.metaKey
      && !ev.isComposing && ev.keyCode !== 229 && !ev.defaultPrevented && !isCandidateMenuOpen(doc) && ev.target?.closest?.(ED_SEL));
  }

  function writeComposerDraft(doc, box, text) {
    const ed = findComposerEditor(box);
    if (!ed || typeof text !== 'string' || !text) return false;
    const focusEd = () => { try { ed.focus?.({ preventScroll: true }); } catch { try { ed.focus?.(); } catch {} } };
    const selAll = (end) => {
      if (!doc?.createRange || !doc?.getSelection) return;
      try {
        const sel = doc.getSelection(), rng = doc.createRange();
        rng.selectNodeContents(ed); if (end) rng.collapse(false);
        sel.removeAllRanges(); sel.addRange(rng);
      } catch {}
    };
    focusEd();
    try {
      const h = root.__agPrismComposerDraftsDom;
      if (typeof h?.writeEditorPlainText === 'function' && h.writeEditorPlainText(root, doc, ed, text)) { focusEd(); selAll(true); return true; }
    } catch {}
    try {
      const EvCtor = root.InputEvent || root.Event;
      if (typeof ed.value === 'string') {
        const proto = ed.tagName === 'TEXTAREA' ? root.HTMLTextAreaElement?.prototype : root.HTMLInputElement?.prototype;
        const setter = proto ? Object.getOwnPropertyDescriptor(proto, 'value')?.set : null;
        if (setter) setter.call(ed, text); else ed.value = text;
        if (EvCtor) ed.dispatchEvent?.(new EvCtor('input', { bubbles: true, data: text, inputType: 'insertText' }));
        return true;
      }
      let ok = false;
      selAll(false);
      try {
        const DT = root.DataTransfer, CEv = root.ClipboardEvent;
        if (DT && CEv && typeof ed.dispatchEvent === 'function') {
          const dt = new DT(); dt.setData?.('text/plain', text);
          const ev = new CEv('paste', { bubbles: true, cancelable: true, clipboardData: dt });
          ed.dispatchEvent(ev);
          if (readComposerText(box).includes(text.trim()) || ev.defaultPrevented) ok = true;
        }
      } catch {}
      if (!ok && typeof doc?.execCommand === 'function') { try { selAll(false); ok = Boolean(doc.execCommand('insertText', false, text)); } catch {} }
      if (!ok) {
        ed.textContent = text;
        if (EvCtor) ed.dispatchEvent?.(new EvCtor('input', { bubbles: true, data: text, inputType: 'insertReplacementText' }));
      }
      selAll(true);
      return true;
    } catch { return false; }
  }

  function attachMagnetic6px(node, opts = {}) {
    if (!node || typeof node.addEventListener !== 'function') return;
    const maxPx = Number(opts.maxPx) > 0 ? Number(opts.maxPx) : 6;
    const isDisabled = typeof opts.isDisabled === 'function' ? opts.isDisabled : () => false;
    const addL = typeof opts.listen === 'function' ? opts.listen : (t, ev, fn, o) => t.addEventListener(ev, fn, o);
    addL(node, 'pointermove', (ev) => {
      if (isDisabled()) return;
      const r = node.getBoundingClientRect?.();
      if (!r || !r.width || !r.height) return;
      const nx = ((ev.clientX - (r.left + r.width * 0.5)) / (r.width * 0.5)) * maxPx;
      const ny = ((ev.clientY - (r.top + r.height * 0.5)) / (r.height * 0.5)) * maxPx;
      node.style?.setProperty?.('--mag-x', `${Math.max(-maxPx, Math.min(maxPx, nx)).toFixed(1)}px`);
      node.style?.setProperty?.('--mag-y', `${Math.max(-maxPx, Math.min(maxPx, ny)).toFixed(1)}px`);
    }, { passive: true });
    addL(node, 'pointerleave', () => { node.style?.setProperty?.('--mag-x', '0px'); node.style?.setProperty?.('--mag-y', '0px'); }, { passive: true });
  }

  /* B-P0-04: 4323 4 Inspiration Quick-Start Capsules */
  function createInspirationRowController(doc, hooks = {}) {
    const row = doc.createElement('div');
    row.className = 'hv4-inspire-row ag-br-inspire-row';
    row.setAttribute('data-ag-prism-theme-pack-owned', '1');
    row.setAttribute('data-testid', 'borealis-home-inspire-row');
    row.setAttribute('data-bloom', 'false');
    const buttons = [];
    for (let i = 0; i < INSPIRATION_BUBBLES.length; i += 1) {
      const def = INSPIRATION_BUBBLES[i], btn = doc.createElement('button');
      btn.type = 'button'; btn.className = 'hv4-inspire-bubble ag-br-inspire-bubble';
      btn.setAttribute('data-ag-prism-theme-pack-owned', '1');
      btn.setAttribute('data-inspire-id', def.id);
      btn.style.setProperty('--idx', String(i));
      const dot = doc.createElement('span'); dot.className = 'ag-br-inspire-bead';
      dot.setAttribute('data-ag-prism-theme-pack-owned', '1'); dot.setAttribute('aria-hidden', 'true'); dot.style.background = def.bead;
      const lbl = doc.createElement('span'); lbl.setAttribute('data-ag-prism-theme-pack-owned', '1'); lbl.textContent = def.label;
      btn.appendChild(dot); btn.appendChild(lbl);
      attachMagnetic6px(btn, { maxPx: 6, isDisabled: hooks.isDisabled, listen: hooks.listen });
      btn.addEventListener('pointerdown', (ev) => { ev.preventDefault(); });
      btn.addEventListener('click', (ev) => { ev.stopPropagation(); hooks.onSelect?.(def); });
      buttons.push(btn); row.appendChild(btn);
    }
    return {
      el: row,
      getCount: () => buttons.length,
      isVisible: () => row.getAttribute('data-bloom') === 'true',
      syncPosition(stageEl, boxEl, barEl) {
        if (!stageEl || !row.isConnected) return;
        const sr = stageEl.getBoundingClientRect?.();
        if (!sr || sr.height < 120) return;
        const br = boxEl?.getBoundingClientRect?.(), barR = barEl?.getBoundingClientRect?.();
        const maxTop = barR && barR.top > sr.top ? Math.max(24, (barR.top - sr.top) - 42) : Math.max(24, sr.height - 96);
        if (br && br.height > 10) {
          row.style.top = `${Math.min((br.bottom - sr.top) + 10, maxTop).toFixed(1)}px`;
          row.style.left = `${((br.left + br.width * 0.5) - sr.left).toFixed(1)}px`;
          row.style.width = `${Math.min(692, Math.max(260, Math.round(br.width)))}px`;
        } else {
          row.style.top = `${maxTop.toFixed(1)}px`; row.style.left = '50%'; row.style.width = 'min(692px, calc(100% - 48px))';
        }
      },
      syncBloom({ introReady, islandOpen, hasPayload, focused } = {}) {
        row.setAttribute('data-bloom', Boolean(introReady && !islandOpen && !hasPayload) ? 'true' : 'false');
        row.setAttribute('data-composer-focused', focused ? 'true' : 'false');
      },
      destroy() { row.remove?.(); },
    };
  }

  /* B-P0-03: 4323 800ms Layered Home Intro Choreography (single-shot rAF -> 0fps) */
  function createHomeIntroController(doc, hooks = {}) {
    const DURATION_MS = 800;
    let rafId = 0, startMs = 0, done = false, compReady = false, dead = false;
    const easeCubic = (t) => { const c = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - c, 3); };
    const easeBack = (t, ov = 1.45) => { const c = Math.max(0, Math.min(1, t)); return 1 + (ov + 1) * Math.pow(c - 1, 3) + ov * Math.pow(c - 1, 2); };
    const stopRaf = () => { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } };
    function clearStyles() {
      hooks.getStage?.()?.setAttribute?.('data-intro', 'done');
      hooks.setFluidIntro?.({ archScale: 1, podiumScale: 1, podiumRotDeg: 0 });
      const od = hooks.getOrbDrop?.(); if (od?.style) { od.style.opacity = ''; od.style.transform = ''; }
      for (const el of hooks.getComposerEls?.() || []) if (el?.style) { el.style.opacity = ''; el.style.transform = ''; }
      for (const el of hooks.getChromeEls?.() || []) if (el?.style) el.style.opacity = '';
      hooks.clearPianoIntro?.();
    }
    function finish() {
      stopRaf(); done = true; clearStyles();
      if (!compReady) { compReady = true; hooks.onComposerReady?.(); }
      hooks.onDone?.();
    }
    function applyAt(elapsedMs) {
      if (dead) return;
      if (elapsedMs >= DURATION_MS) { finish(); return; }
      hooks.getStage?.()?.setAttribute?.('data-intro', 'active');
      const t = Math.max(0, elapsedMs), uField = Math.max(0, Math.min(1, t / 340));
      hooks.setFluidIntro?.({ archScale: 0.56 + 0.44 * easeCubic(uField), podiumScale: 0.08 + 0.92 * easeBack(uField, 1.35), podiumRotDeg: -14 * (1 - easeCubic(uField)) });
      const od = hooks.getOrbDrop?.();
      if (od?.style) {
        const uOrb = Math.max(0, Math.min(1, (t - 150) / 380));
        if (uOrb <= 0) { od.style.opacity = '0'; od.style.transform = 'translate3d(0,-84px,0) scale(0.72)'; }
        else { const oe = easeBack(uOrb, 1.55); od.style.opacity = Math.min(1, uOrb / 0.24).toFixed(3); od.style.transform = `translate3d(0,${(-84 * (1 - oe)).toFixed(2)}px,0) scale(${(0.72 + 0.28 * oe).toFixed(4)})`; }
      }
      hooks.setPianoIntro?.(t, easeCubic);
      const eComp = easeCubic(Math.max(0, Math.min(1, (t - 420) / 340)));
      for (const el of hooks.getComposerEls?.() || []) if (el?.style) { el.style.opacity = eComp.toFixed(3); el.style.transform = `translate3d(0,${(18 * (1 - eComp)).toFixed(2)}px,0)`; }
      if (!compReady && t >= 480) { compReady = true; hooks.onComposerReady?.(); }
      const cOp = easeCubic(Math.max(0, Math.min(1, (t - 480) / 320))).toFixed(3);
      for (const el of hooks.getChromeEls?.() || []) if (el?.style) el.style.opacity = cOp;
    }
    function start() {
      if (dead) return;
      stopRaf(); done = false; compReady = false;
      if (hooks.isReduced?.() || hooks.isSuspended?.() || doc?.hidden || typeof root.requestAnimationFrame !== 'function') { finish(); return; }
      startMs = root.performance?.now?.() ?? Date.now();
      applyAt(0);
      const tick = (nowMs) => {
        rafId = 0;
        if (dead) return;
        if (doc?.hidden || hooks.isReduced?.() || hooks.isSuspended?.()) { finish(); return; }
        applyAt(nowMs - startMs);
        if (!done) rafId = root.requestAnimationFrame(tick);
      };
      rafId = root.requestAnimationFrame(tick);
    }
    return { start, finish, applyAt, isDone: () => done, getState: () => ({ done, active: Boolean(rafId), durationMs: DURATION_MS }), destroy() { dead = true; stopRaf(); clearStyles(); } };
  }

  /* B-P1-04: Short-Lived Home 3-Point Spring Sidebar Jelly Contour + 0.992->1.0 Stage Breathing */
  function createHomeRailJellyController(doc, hooks = {}) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', 'ag-br-rail-jelly-svg'); svg.setAttribute('data-ag-prism-theme-pack-owned', '1'); svg.setAttribute('aria-hidden', 'true');
    const pathEl = doc.createElementNS(SVG_NS, 'path'); pathEl.setAttribute('class', 'ag-br-rail-jelly-path'); svg.appendChild(pathEl);
    const mkSp = (pos, omega, zeta) => ({ pos, vel: 0, target: pos, omega, zeta });
    const topSp = mkSp(56, 11.4, 0.64), midSp = mkSp(56, 15.0, 0.61), botSp = mkSp(56, 10.6, 0.66);
    const radSp = mkSp(24, 12.6, 0.70), stageSp = mkSp(0, 9.8, 0.68), clockSp = mkSp(0, 14.2, 0.68);
    let rafId = 0, prevMs = 0, startMs = 0, expanding = false, dead = false, clippedSb = null;
    let lastBulgePx = 0, maxExpandBulgePx = 0, minCollapseBulgePx = 0, minBreathScale = 1;

    function stepSp(sp, dt) {
      sp.vel += (-sp.omega * sp.omega * (sp.pos - sp.target) - 2 * sp.zeta * sp.omega * sp.vel) * dt;
      sp.pos += sp.vel * dt;
      if (Math.abs(sp.pos - sp.target) < 0.32 && Math.abs(sp.vel) < 0.85) { sp.pos = sp.target; sp.vel = 0; return false; }
      return true;
    }
    function buildPath(xt, xm, xb, rad, h) {
      const xTop = Math.max(44, xt), xMid = Math.max(36, xm), xBot = Math.max(44, xb), totalH = Math.max(120, h);
      const r = Math.max(10, Math.min(rad, xTop * 0.49, xBot * 0.49, totalH * 0.25)), yMid = totalH * 0.43;
      const up = Math.max(12, yMid - r), dn = Math.max(12, (totalH - r) - yMid);
      return `M 0,${r.toFixed(2)} Q 0,0 ${r.toFixed(2)},0 L ${(xTop - r).toFixed(2)},0 Q ${xTop.toFixed(2)},0 ${xTop.toFixed(2)},${r.toFixed(2)} C ${xTop.toFixed(2)},${(r + up * 0.48).toFixed(2)} ${xMid.toFixed(2)},${(yMid - up * 0.48).toFixed(2)} ${xMid.toFixed(2)},${yMid.toFixed(2)} C ${xMid.toFixed(2)},${(yMid + dn * 0.48).toFixed(2)} ${xBot.toFixed(2)},${(totalH - r - dn * 0.48).toFixed(2)} ${xBot.toFixed(2)},${(totalH - r).toFixed(2)} Q ${xBot.toFixed(2)},${totalH.toFixed(2)} ${(xBot - r).toFixed(2)},${totalH.toFixed(2)} L ${r.toFixed(2)},${totalH.toFixed(2)} Q 0,${totalH.toFixed(2)} 0,${(totalH - r).toFixed(2)} Z`;
    }
    function clearVisuals() {
      if (clippedSb?.style) { try { clippedSb.style.clipPath = ''; } catch {} }
      clippedSb = null; svg.setAttribute('data-active', 'false');
      const stg = hooks.getStage?.();
      if (stg?.style) { stg.style.setProperty('--ag-br-stage-x', '0px'); stg.style.setProperty('--ag-br-stage-scale', '1'); stg.style.setProperty('--ag-br-clock-x', '0px'); }
    }
    function stop() { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } clearVisuals(); }
    function trigger(nextExpanded) {
      if (dead || hooks.isReduced?.() || hooks.isSuspended?.() || doc?.hidden || (Number(root.innerWidth) || 1280) <= 820) { stop(); return; }
      const stg = hooks.getStage?.(); if (!stg) return;
      const sb = doc.querySelector?.('[data-testid="sidebar-split"] > div:first-child') || null;
      const sbW = sb?.getBoundingClientRect?.()?.width || 0;
      expanding = Boolean(nextExpanded);
      const startW = sbW > 20 ? sbW : (expanding ? 56 : 252), targetW = expanding ? Math.max(236, sbW > 180 ? sbW : 252) : 56;
      topSp.pos = midSp.pos = botSp.pos = startW; topSp.vel = midSp.vel = botSp.vel = 0; topSp.target = midSp.target = botSp.target = targetW;
      radSp.pos = expanding ? 24 : 16; radSp.vel = 0; radSp.target = expanding ? 16 : 24;
      midSp.omega = expanding ? 15.0 : 14.4; midSp.zeta = expanding ? 0.61 : 0.64;
      topSp.omega = expanding ? 11.4 : 11.8; topSp.zeta = expanding ? 0.64 : 0.66;
      botSp.omega = expanding ? 10.6 : 11.2; botSp.zeta = expanding ? 0.66 : 0.67;
      stageSp.pos = expanding ? -16 : 16; stageSp.vel = expanding ? 190 : -190; stageSp.target = 0;
      clockSp.pos = expanding ? -20 : 20; clockSp.vel = expanding ? 220 : -220; clockSp.target = 0;
      minBreathScale = 1; startMs = prevMs = root.performance?.now?.() ?? Date.now(); clippedSb = sb;
      if (typeof root.requestAnimationFrame !== 'function') { stop(); return; }
      if (rafId) root.cancelAnimationFrame?.(rafId);
      const tick = (nowMs) => {
        rafId = 0;
        if (dead || doc?.hidden || hooks.isReduced?.() || hooks.isSuspended?.() || nowMs - startMs > 860) { stop(); return; }
        const dt = Math.max(0.001, Math.min(0.04, (nowMs - prevMs) / 1000)); prevMs = nowMs;
        let moving = stepSp(topSp, dt);
        moving = stepSp(midSp, dt) || moving; moving = stepSp(botSp, dt) || moving; moving = stepSp(radSp, dt) || moving;
        if (nowMs - startMs >= 14) moving = stepSp(clockSp, dt) || moving;
        if (nowMs - startMs >= 38) moving = stepSp(stageSp, dt) || moving;
        lastBulgePx = midSp.pos - 0.5 * (topSp.pos + botSp.pos);
        if (lastBulgePx > maxExpandBulgePx) maxExpandBulgePx = lastBulgePx;
        if (lastBulgePx < minCollapseBulgePx) minCollapseBulgePx = lastBulgePx;
        const sr = stg.getBoundingClientRect?.(), sbr = clippedSb?.getBoundingClientRect?.();
        const h = Math.max(160, sbr?.height || ((sr?.height || 720) - 18));
        const d = buildPath(topSp.pos, midSp.pos, botSp.pos, radSp.pos, h);
        svg.setAttribute('viewBox', `0 0 360 ${Math.round(h)}`); pathEl.setAttribute('d', d);
        if (sr && sbr) { svg.style.left = `${(sbr.left - sr.left).toFixed(1)}px`; svg.style.top = `${(sbr.top - sr.top).toFixed(1)}px`; svg.style.height = `${h.toFixed(1)}px`; }
        svg.setAttribute('data-active', expanding ? 'true' : 'false');
        if (clippedSb?.style) { try { clippedSb.style.clipPath = expanding ? '' : `path("${d}")`; } catch {} }
        const breath = 1 - 0.008 * Math.min(1, Math.abs(stageSp.vel) / 360);
        if (breath < minBreathScale) minBreathScale = breath;
        stg.style.setProperty('--ag-br-stage-x', `${stageSp.pos.toFixed(2)}px`);
        stg.style.setProperty('--ag-br-stage-scale', breath.toFixed(5));
        stg.style.setProperty('--ag-br-clock-x', `${clockSp.pos.toFixed(2)}px`);
        hooks.onStep?.();
        if (moving) rafId = root.requestAnimationFrame(tick); else clearVisuals();
      };
      rafId = root.requestAnimationFrame(tick);
    }
    return {
      el: svg, trigger, stop,
      getStats: () => ({ active: Boolean(rafId), lastBulgePx: Number(lastBulgePx.toFixed(2)), maxExpandBulgePx: Number(maxExpandBulgePx.toFixed(2)), minCollapseBulgePx: Number(minCollapseBulgePx.toFixed(2)), minBreathScale: Number(minBreathScale.toFixed(5)) }),
      destroy() { dead = true; stop(); svg.remove?.(); },
    };
  }

  /* B-P1-05: Unified Orb Gaze Priority Controller (drag > popover > typing > hover > rail > idle) */
  function createOrbGazeController(hooks = {}) {
    const ORDER = ['drag', 'popover', 'typing', 'hover', 'rail', 'idle'];
    const slots = Object.create(null);
    let railTimer = 0, locked = false, activeSlot = null, lastX = null, lastY = null;
    function flush() {
      let nextSlot = null, nx = null, ny = null;
      if (!locked) {
        for (let i = 0; i < ORDER.length; i += 1) {
          const e = slots[ORDER[i]];
          if (e && Number.isFinite(e.x) && Number.isFinite(e.y)) { nextSlot = ORDER[i]; nx = e.x; ny = e.y; break; }
        }
      }
      activeSlot = nextSlot;
      if (nx === lastX && ny === lastY) return;
      lastX = nx; lastY = ny;
      hooks.applyTarget?.(nx, ny, nextSlot);
    }
    function setSource(slot, x, y) {
      if (x == null || y == null || !Number.isFinite(x) || !Number.isFinite(y)) delete slots[slot];
      else slots[slot] = { x, y };
      flush();
    }
    return {
      setSource,
      guideComposer(box) {
        if (!box) { setSource('typing', null, null); return; }
        const r = (findComposerEditor(box) || box).getBoundingClientRect?.();
        if (!r || r.width <= 0 || r.height <= 0) return;
        const xFrac = Math.min(0.84, 0.16 + Math.min(readComposerText(box).length, 42) * 0.016);
        setSource('typing', r.left + r.width * xFrac, r.top + Math.min(r.height * 0.52, 26));
      },
      triggerRailGlance(open, orbCircle) {
        if (railTimer) { root.clearTimeout?.(railTimer); railTimer = 0; }
        if (!orbCircle || !Number.isFinite(orbCircle.cx) || !Number.isFinite(orbCircle.cy)) return;
        setSource('rail', orbCircle.cx + (open ? 245 : -245), orbCircle.cy - 14);
        if (typeof root.setTimeout === 'function') railTimer = root.setTimeout(() => { railTimer = 0; setSource('rail', null, null); }, 400);
      },
      setLocked(flag) { locked = Boolean(flag); flush(); },
      getActiveSource: () => activeSlot,
      clearAll() { if (railTimer) { root.clearTimeout?.(railTimer); railTimer = 0; } for (const k of ORDER) delete slots[k]; locked = false; flush(); },
    };
  }

  function createVelvetAssetLoader({ isAlive, after, markReq } = {}) {
    let fallbackUrls = [];
    function makeFallback(rel) {
      const b64 = String(rel).includes('normal') ? VELVET_FALLBACK_B64.normal : VELVET_FALLBACK_B64.pile;
      try {
        if (typeof root.atob === 'function' && typeof root.Blob === 'function' && typeof root.URL?.createObjectURL === 'function') {
          const bin = root.atob(b64), bytes = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
          const url = root.URL.createObjectURL(new root.Blob([bytes], { type: 'image/png' }));
          fallbackUrls.push(url); return url;
        }
      } catch {}
      return `data:image/png;base64,${b64}`;
    }
    return {
      loadAssetUrl(rel) {
        const alive = typeof isAlive === 'function' ? isAlive : () => true;
        if (!alive()) return new Promise(() => {});
        markReq?.(rel);
        return new Promise((resolve) => {
          const run = (n) => {
            if (!alive()) return;
            const retry = () => { if (!alive()) return; if (n < ORB_RETRY_MS.length && typeof after === 'function') { after(() => run(n + 1), ORB_RETRY_MS[n]); return; } resolve(makeFallback(rel)); };
            const b = root.__agPrismBorealisAssetBridge;
            if (!b?.loadAssetObjectUrl) { retry(); return; }
            Promise.resolve().then(() => b.loadAssetObjectUrl(rel, 'borealis')).then((u) => { if (!alive()) return; if (u) resolve(u); else retry(); }, retry);
          };
          run(0);
        });
      },
      revokeFallbacks() { for (const u of fallbackUrls) { try { root.URL?.revokeObjectURL?.(u); } catch {} } fallbackUrls = []; },
    };
  }

  function createIdleTheaterController(doc, hooks = {}) {
    let destroyed = false, beatCursor = 0, sculptureCursor = 0, beatCount = 0, lastLabel = null, gazeActive = false, gazeTimer = 0, intervalId = 0;
    const nowMs = () => root.performance?.now?.() ?? Date.now();
    let lastUserMs = nowMs(), lastBeatMs = lastUserMs - 4000;
    const clearGaze = () => { if (gazeTimer) { root.clearTimeout?.(gazeTimer); gazeTimer = 0; } };
    function yieldActivity() {
      lastUserMs = nowMs();
      if (gazeActive) { gazeActive = false; clearGaze(); hooks.orbLookAt?.(null, null); }
    }
    function triggerIdleBeat(explicitBeat) {
      if (destroyed || hooks.isReduced?.() || hooks.isSuspended?.() || doc?.hidden) return null;
      const beat = typeof explicitBeat === 'number' ? ((explicitBeat % 3) + 3) % 3 : (beatCursor % 3);
      beatCursor = (beat + 1) % 3; lastBeatMs = nowMs(); beatCount += 1;
      if (beat === 0) {
        const target = hooks.spinSculpture?.(sculptureCursor); sculptureCursor = (sculptureCursor + 1) % 4;
        if (target && Number.isFinite(target.screenX) && Number.isFinite(target.screenY)) {
          gazeActive = true; hooks.orbLookAt?.(target.screenX, target.screenY); hooks.orbHappy?.(); clearGaze();
          if (typeof root.setTimeout === 'function') gazeTimer = root.setTimeout(() => { gazeTimer = 0; if (gazeActive) { gazeActive = false; if (!destroyed) hooks.orbLookAt?.(null, null); } }, 1850);
          return (lastLabel = `sculpture_glance:${target.id || 'prop'}`);
        }
      }
      if (beat === 1) { hooks.sweepTitle?.(0.92, 1.15); return (lastLabel = 'sunlit_wing_sweep'); }
      hooks.orbRibbonFlourish?.();
      return (lastLabel = 'orb_ribbon_flourish');
    }
    if (typeof root.setInterval === 'function') {
      intervalId = root.setInterval(() => {
        if (destroyed || doc?.hidden || hooks.isSuspended?.() || hooks.isReduced?.() || hooks.isBusy?.()) return;
        const t = nowMs(); if (t - lastUserMs >= 8500 && t - lastBeatMs >= 8500) triggerIdleBeat();
      }, 900);
    }
    return {
      yieldActivity, triggerIdleBeat, getStats: () => ({ beatCount, lastLabel }),
      destroy() { if (destroyed) return; destroyed = true; clearGaze(); if (intervalId) { root.clearInterval?.(intervalId); intervalId = 0; } },
    };
  }

  function fillRuler(doc, btn, items, fallbackLabel) {
    if (!btn) return;
    const mk = (tag, cls, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; n.setAttribute('data-ag-prism-theme-pack-owned', '1'); if (text != null) n.textContent = text; return n; };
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
    const { buildClockPath, interpolateClockPath, computeAnalogDotAvoidDeg } = hh;
    const saved = readClockPrefs(shapes);
    let idx = saved.shapeIdx !== null ? saved.shapeIdx : 0, userPinned = saved.shapeIdx !== null;
    let analog = Boolean(saved.analog), morphRaf = 0, morphDir = 1, dblIdx = null, dblAt = 0, timerId = 0, dead = false;
    const mk = (tag, cls, attrs, text) => { const n = doc.createElement(tag); if (cls) n.className = cls; n.setAttribute('data-ag-prism-theme-pack-owned', '1'); if (attrs) for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v)); if (text != null) n.textContent = text; return n; };
    const mkSvg = (tag, attrs) => { const n = doc.createElementNS(SVG_NS, tag); if (attrs) for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v)); return n; };
    const add = (p, kids) => { for (const k of kids) p.appendChild(k); return p; };
    const sa = (n, k, v) => n?.setAttribute?.(k, String(v));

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

  mods.homeTheater = {
    DEFAULT_SUBTITLE, FOCUS_SUBTITLE, USAGE_CACHE_KEY, ORB_RETRY_MS, PROP_HINTS, INSPIRATION_BUBBLES, SKIN_SW,
    resolveWhipTintRgb, readClockPrefs, writeClockShape, writeClockMode, readSavedSkin, writeSavedSkin,
    readCachedUsage, writeCachedUsage, findComposerEditor, readComposerText, hasComposerPayload,
    isCandidateMenuOpen, isValidHomeEnter, writeComposerDraft, attachMagnetic6px, fillRuler,
    createInspirationRowController, createHomeIntroController, createHomeRailJellyController,
    createOrbGazeController, createClockController, createVelvetAssetLoader, createIdleTheaterController,
  };
})(typeof window !== 'undefined' ? window : globalThis);
