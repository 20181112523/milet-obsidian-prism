(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeStage) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const WEEKDAYS_ZH = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  const PROP_HINTS = {
    star: '拖拽四芒陶瓷雕塑轻掠极光球，或双击任意雕塑触发旋舞',
    braces: '双花括号陶瓷雕塑 · 可自由拖拽抛掷与碰撞',
    double_ring: '双色陶瓷双环 · 轻掠极光球安全圈可激起张力丝带',
    glass_keycap: '柔光玻璃键帽 · 轻点让极光球转眸致意',
  };
  const SKIN_SW = {
    classic: 'linear-gradient(135deg, #456bd1 0%, #bba9f6 54%, #a0edf2 100%)',
    aurora: 'linear-gradient(135deg, #6254df 0%, #ca89ff 54%, #a8b4ff 100%)',
    mint_sky: 'linear-gradient(135deg, #15aab7 0%, #94dce5 54%, #fff9e9 100%)',
    amber_gold: '#f7e86d',
  };

  function el(doc, tag, cls, attrs, text) {
    const n = doc.createElement(tag);
    if (cls) n.className = cls;
    n.setAttribute('data-ag-prism-theme-pack-owned', '1');
    if (attrs) for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    if (text != null) n.textContent = text;
    return n;
  }

  function svgEl(doc, tag, attrs) {
    const n = doc.createElementNS(SVG_NS, tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  }

  function addAll(parent, kids) {
    for (let i = 0; i < kids.length; i += 1) parent.appendChild(kids[i]);
    return parent;
  }

  function createHomeStageController(doc, { onPresetSelected } = {}) {
    const hh = mods.homeHelpers;
    const PRESET_IDS = hh?.PRESET_IDS || ['terracotta', 'porcelain', 'lilac_mint', 'deep_night'];
    const PRESET_SPECS = hh?.PRESET_SPECS || {};
    const CLOCK_SHAPES = hh?.CLOCK_SHAPES || ['cookie7', 'clover4', 'softSquare', 'circle'];
    const CLOCK_LABELS = hh?.CLOCK_SHAPE_LABELS || {};
    const resolveStudio = hh?.resolveStudio;
    const buildClockPath = hh?.buildClockPath;
    const interpolateClockPath = hh?.interpolateClockPath;
    const computeAnalogDotAvoidDeg = hh?.computeAnalogDotAvoidDeg;

    const ui = {};
    const eng = { fluid: null, orb: null, props: null, popovers: null, piano: null };
    const st = {
      presetId: 'terracotta', polarity: 'dark', clockShapeIdx: 0, clockAnalog: false,
      suspended: false, reducedMotion: false, pageHidden: Boolean(doc?.hidden), destroyed: false,
      mountGen: 0, lastHomeWidth: 0, lastUsageReqAt: 0,
      clockTimer: 0, clockMorphRaf: 0, clockMorphDir: 1, pendingDblOriginIdx: null, pendingDblOriginAt: 0,
      subtitleIdleTimer: 0, subtitleSwapTimer: 0, resizeObs: null,
      velvetReq: { pile: false, normal: false },
    };
    let presetBtns = [];
    let skinBtns = [];
    let mountListeners = [];
    const activeTimers = new Set();

    function after(fn, ms) {
      if (typeof root.setTimeout !== 'function') return 0;
      const id = root.setTimeout(() => { activeTimers.delete(id); if (!st.destroyed) fn(); }, ms);
      activeTimers.add(id);
      return id;
    }

    function clearTimer(id) {
      if (!id) return;
      activeTimers.delete(id);
      root.clearTimeout?.(id);
    }

    function listen(target, type, fn, opts) {
      if (!target || typeof target.addEventListener !== 'function') return;
      target.addEventListener(type, fn, opts);
      mountListeners.push([target, type, fn, opts]);
    }

    function syncPolarityFromDom() {
      const html = doc?.documentElement;
      const p1 = html?.getAttribute?.('data-ag-borealis-polarity');
      const p2 = html?.getAttribute?.('data-ag-cs-theme');
      if (p1 === 'light' || p1 === 'dark') st.polarity = p1;
      else if (p2 === 'light' || p2 === 'dark') st.polarity = p2;
      return st.polarity;
    }

    function paintOnce(host) {
      if (!host || st.destroyed || doc?.hidden) return;
      try { if (host.isSuspended?.()) { host.setSuspended?.(false); host.setSuspended?.(true); } else host.paintNow?.(); } catch {}
    }
    function snapFrames() {
      if (st.destroyed || doc?.hidden) return;
      eng.fluid?.setPalette?.(resolveStudio(st.presetId, st.polarity).fluid, true);
      paintOnce(eng.orb);
      paintOnce(eng.props);
    }

    function setSubtitle(text, holdMs = 3400) {
      if (!ui.subtitleWrap || !ui.subtitle || st.destroyed) return;
      clearTimer(st.subtitleIdleTimer);
      clearTimer(st.subtitleSwapTimer);
      st.subtitleIdleTimer = 0;
      st.subtitleSwapTimer = 0;
      if (!text) { ui.subtitleWrap.setAttribute('data-idle', 'true'); return; }
      ui.subtitleWrap.setAttribute('data-idle', 'false');
      if (ui.subtitle.textContent && ui.subtitle.textContent !== text && !st.reducedMotion && !st.suspended) {
        ui.subtitle.setAttribute('data-swapping', 'true');
        st.subtitleSwapTimer = after(() => {
          st.subtitleSwapTimer = 0;
          if (!ui.subtitle) return;
          ui.subtitle.textContent = text;
          ui.subtitle.removeAttribute('data-swapping');
        }, 120);
      } else {
        ui.subtitle.removeAttribute('data-swapping');
        ui.subtitle.textContent = text;
      }
      if (holdMs > 0) {
        st.subtitleIdleTimer = after(() => {
          st.subtitleIdleTimer = 0;
          ui.subtitleWrap?.setAttribute?.('data-idle', 'true');
        }, holdMs);
      }
    }

    function rollClockDigits(hostEl, nextText, forceRoll) {
      if (!hostEl) return;
      const prev = hostEl.getAttribute('data-val') || hostEl.textContent || '';
      if (prev === nextText && !forceRoll) return;
      hostEl.setAttribute('data-val', nextText);
      if (st.reducedMotion || st.suspended || (!prev && !forceRoll)) { hostEl.textContent = nextText; return; }
      hostEl.replaceChildren();
      const slot = el(doc, 'span', 'hv4-roll-slot');
      slot.appendChild(el(doc, 'span', 'hv4-roll-out', null, prev || nextText));
      slot.appendChild(el(doc, 'span', 'hv4-roll-in', null, nextText));
      hostEl.appendChild(slot);
      after(() => { if (hostEl.getAttribute('data-val') === nextText) hostEl.textContent = nextText; }, 340);
    }

    function syncClock(forceRoll) {
      if (!ui.clockBtn) return;
      const now = new Date();
      const h = now.getHours();
      const m = now.getMinutes();
      rollClockDigits(ui.clockHH, String(h).padStart(2, '0'), Boolean(forceRoll));
      rollClockDigits(ui.clockMM, String(m).padStart(2, '0'), Boolean(forceRoll));
      if (ui.clockDay) ui.clockDay.textContent = WEEKDAYS_ZH[now.getDay()];
      const hDeg = ((h % 12) + m / 60) * 30;
      const mDeg = (m + now.getSeconds() / 60) * 6;
      const dotDeg = typeof computeAnalogDotAvoidDeg === 'function' ? computeAnalogDotAvoidDeg(hDeg, mDeg) : (mDeg + 180) % 360;
      ui.clockHourG?.setAttribute?.('transform', `rotate(${hDeg.toFixed(2)} 50 50)`);
      ui.clockMinG?.setAttribute?.('transform', `rotate(${mDeg.toFixed(2)} 50 50)`);
      ui.clockDotG?.setAttribute?.('transform', `rotate(${dotDeg.toFixed(2)} 50 50)`);
      ui.clockBtn.setAttribute('data-clock-shape', CLOCK_SHAPES[st.clockShapeIdx]);
      ui.clockBtn.setAttribute('data-clock-mode', st.clockAnalog ? 'analog' : 'digital');
    }

    function morphClockToIndex(targetIdx, instant) {
      const safeIdx = ((targetIdx % CLOCK_SHAPES.length) + CLOCK_SHAPES.length) % CLOCK_SHAPES.length;
      const fromShape = CLOCK_SHAPES[st.clockShapeIdx];
      st.clockShapeIdx = safeIdx;
      const toShape = CLOCK_SHAPES[st.clockShapeIdx];
      ui.clockBtn?.setAttribute?.('data-clock-shape', toShape);
      if (st.clockMorphRaf) { root.cancelAnimationFrame?.(st.clockMorphRaf); st.clockMorphRaf = 0; }
      if (!ui.clockPath || !buildClockPath) return toShape;
      if (instant || fromShape === toShape || st.reducedMotion || st.suspended || typeof interpolateClockPath !== 'function' || typeof root.requestAnimationFrame !== 'function') {
        ui.clockPath.setAttribute('d', buildClockPath(toShape));
        if (ui.clockSvg) ui.clockSvg.style.transform = '';
        return toShape;
      }
      const startMs = root.performance?.now?.() ?? Date.now();
      st.clockMorphDir = -st.clockMorphDir;
      const spinSign = st.clockMorphDir;
      const step = (nowMs) => {
        if (st.destroyed || !ui.clockPath) { st.clockMorphRaf = 0; return; }
        const raw = Math.max(0, Math.min(1, (nowMs - startMs) / 440));
        ui.clockPath.setAttribute('d', interpolateClockPath(fromShape, toShape, 1 - Math.pow(1 - raw, 3)));
        const bounce = Math.sin(raw * Math.PI) * Math.exp(-raw * 1.65);
        const rot = Math.sin(raw * Math.PI) * 18 * spinSign * (1 - raw * 0.42);
        if (ui.clockSvg) ui.clockSvg.style.transform = `scale(${(1 + bounce * 0.12).toFixed(4)}) rotate(${rot.toFixed(2)}deg)`;
        if (raw < 1) st.clockMorphRaf = root.requestAnimationFrame(step);
        else { st.clockMorphRaf = 0; ui.clockPath.setAttribute('d', buildClockPath(toShape)); if (ui.clockSvg) ui.clockSvg.style.transform = ''; }
      };
      st.clockMorphRaf = root.requestAnimationFrame(step);
      return toShape;
    }

    function getOrbCircle() {
      const rect = ui.orbSlot?.getBoundingClientRect?.();
      if (rect && rect.width > 10) return { cx: rect.left + rect.width * 0.5, cy: rect.top + rect.height * 0.5, r: rect.width * 0.5 };
      const sr = ui.stage?.getBoundingClientRect?.();
      return { cx: (sr?.left || 0) + (sr?.width || 1180) * 0.62, cy: (sr?.top || 0) + (sr?.height || 860) * 0.34, r: 68 };
    }

    function getPodiumAnchor() {
      const sr = ui.stage?.getBoundingClientRect?.();
      if (!sr || sr.width < 10) return null;
      const orb = getOrbCircle();
      const box = ui.hostHome?.querySelector?.('[data-testid="agent-input-box"]')?.getBoundingClientRect?.();
      return {
        cx: orb.cx - sr.left, cy: orb.cy - sr.top,
        diameter: Math.max(220, Math.min(sr.width < 820 ? 256 : 392, orb.r * 2 * 2.86)),
        composerX: box ? (box.left + box.width * 0.5) - sr.left : sr.width * 0.5,
        composerY: box ? (box.top + box.height * 0.5) - sr.top : sr.height * 0.78,
      };
    }

    function triggerJelly(btn) {
      if (!btn || st.reducedMotion || st.suspended) return;
      btn.removeAttribute('data-jelly');
      void btn.offsetWidth;
      btn.setAttribute('data-jelly', 'true');
      after(() => btn.removeAttribute('data-jelly'), 380);
    }

    function updateDockStates() {
      for (let i = 0; i < presetBtns.length; i += 1) {
        presetBtns[i].setAttribute('aria-pressed', presetBtns[i].getAttribute('data-preset') === st.presetId ? 'true' : 'false');
      }
      const activeSkin = eng.orb?.getSkin?.() || 'classic';
      for (let i = 0; i < skinBtns.length; i += 1) {
        skinBtns[i].setAttribute('aria-pressed', skinBtns[i].getAttribute('data-skin') === activeSkin ? 'true' : 'false');
      }
      const activePop = eng.popovers?.getActive?.() || null;
      ui.quotasBtn?.setAttribute?.('data-expanded', String(activePop === 'quotas'));
      ui.overviewBtn?.setAttribute?.('data-expanded', String(activePop === 'overview'));
      ui.hostHome?.setAttribute?.('data-island-open', activePop ? 'true' : 'false');
      eng.fluid?.setForegroundFocus?.(Boolean(activePop));
    }

    function fillRuler(btn, items, fallbackLabel) {
      if (!btn) return;
      btn.replaceChildren();
      if (items.length === 0) {
        btn.appendChild(el(doc, 'span', 'ag-br-home-stat-lbl', null, fallbackLabel));
      } else {
        for (let i = 0; i < items.length; i += 1) {
          const it = items[i];
          if (i > 0 && it.sepBefore) btn.appendChild(el(doc, 'span', 'ag-br-ruler-sep', null, '·'));
          const seg = el(doc, 'span', 'ag-br-home-stat-seg');
          if (it.dot) seg.appendChild(el(doc, 'span', `ag-br-home-stat-dot ${it.dot}`));
          if (it.valFirst) {
            if (it.value) seg.appendChild(el(doc, 'strong', 'ag-br-home-stat-val', null, it.value));
            if (it.label) seg.appendChild(el(doc, 'span', 'ag-br-home-stat-lbl', null, it.label));
          } else {
            if (it.label) seg.appendChild(el(doc, 'span', 'ag-br-home-stat-lbl', null, it.label));
            if (it.value) seg.appendChild(el(doc, 'strong', 'ag-br-home-stat-val', null, it.value));
          }
          btn.appendChild(seg);
        }
      }
      btn.appendChild(el(doc, 'span', 'ag-br-ruler-chev', null, '›'));
    }

    function refreshLiveStats() {
      if (st.destroyed || !ui.quotasBtn || !ui.overviewBtn) return false;
      const snap = mods.prismCompat?.readHomeTelemetry?.() || { quotas: { gemini: null, partner: null }, usage: null };
      const qItems = [];
      if (snap.quotas?.gemini) qItems.push({ dot: 'is-cobalt', label: 'Gemini', value: `${snap.quotas.gemini.pct}%` });
      if (snap.quotas?.partner) qItems.push({ dot: 'is-sage', label: 'Claude', value: `${snap.quotas.partner.pct}%`, sepBefore: qItems.length > 0 });
      fillRuler(ui.quotasBtn, qItems, '配额池');

      const oItems = [];
      const u = snap.usage || mods.prismCompat?.readRealUsageBreakdown?.() || null;
      const totTok = Number(u?.totalTokens ?? u?.tokens ?? u?.total) || 0;
      const tok = totTok > 0 ? (mods.prismCompat?.formatCompactTokens?.(totTok) || '') : '';
      if (u && u.sessions > 0) oItems.push({ dot: '', value: String(u.sessions), label: '会话', valFirst: true });
      if (tok) oItems.push({ dot: '', value: tok, label: '', sepBefore: oItems.length > 0 });
      fillRuler(ui.overviewBtn, oItems, '本地脉搏');
      eng.popovers?.refresh?.();
      if (oItems.length === 0) {
        const b = root.__agPrismUsageBridge;
        if (b && typeof b.listSummaries === 'function' && (typeof b.isOnline !== 'function' || b.isOnline()) && Date.now() - st.lastUsageReqAt > 1200) {
          st.lastUsageReqAt = Date.now();
          const g = st.mountGen;
          mods.prismCompat?.requestUsageSummary?.(() => { if (!st.destroyed && st.mountGen === g) refreshLiveStats(); });
        }
      }
      return oItems.length > 0;
    }

    function buildBottomBar() {
      const bar = el(doc, 'div', 'ag-br-home-bar', { 'data-testid': 'borealis-home-dock' });
      ui.quotasBtn = el(doc, 'button', 'ag-br-ruler-btn', { type: 'button', 'data-panel': 'quotas', 'data-testid': 'borealis-home-quotas-btn', 'data-expanded': 'false' });
      ui.quotasBtn.addEventListener('click', (ev) => { ev.stopPropagation(); triggerJelly(ui.quotasBtn); eng.popovers?.open?.('quotas'); });

      ui.overviewBtn = el(doc, 'button', 'ag-br-ruler-btn', { type: 'button', 'data-panel': 'overview', 'data-testid': 'borealis-home-overview-btn', 'data-expanded': 'false' });
      ui.overviewBtn.addEventListener('click', (ev) => { ev.stopPropagation(); triggerJelly(ui.overviewBtn); eng.popovers?.open?.('overview'); });

      const controls = el(doc, 'div', 'ag-br-ruler-controls');
      const presetGroup = el(doc, 'div', 'ag-br-home-dock-group');
      for (let i = 0; i < PRESET_IDS.length; i += 1) {
        const pid = PRESET_IDS[i];
        const spec = PRESET_SPECS[pid];
        if (!spec) continue;
        const btn = el(doc, 'button', 'ag-br-swatch-btn', { type: 'button', 'data-preset': pid, 'aria-label': `Studio preset ${spec.label}`, title: spec.label });
        btn.style.background = spec.swatch;
        btn.addEventListener('click', () => {
          setPreset(pid);
          setSubtitle(`已切换至「${spec.label}」画室`);
          if (typeof onPresetSelected === 'function') onPresetSelected(pid);
        });
        presetBtns.push(btn);
        presetGroup.appendChild(btn);
      }

      const skinGroup = el(doc, 'div', 'ag-br-home-dock-group');
      const orbEng = root.__agPrismBorealisOrbEngine;
      const skins = orbEng?.SKINS || {};
      const skinOrder = orbEng?.SKIN_IDS || ['classic', 'aurora', 'mint_sky', 'amber_gold'];
      for (let i = 0; i < skinOrder.length; i += 1) {
        const sid = skinOrder[i];
        const sSpec = skins[sid];
        const btn = el(doc, 'button', 'ag-br-swatch-btn is-pearl', { type: 'button', 'data-skin': sid, 'aria-label': `Orb skin ${sSpec?.en || sid}`, title: sSpec?.name || sid });
        btn.style.background = sid === 'amber_gold' ? '#f7e86d' : (sSpec?.swatch || SKIN_SW[sid] || '#456bd1');
        btn.addEventListener('click', () => {
          eng.orb?.setSkin?.(sid, { persist: true, instant: st.suspended || st.reducedMotion });
          if (st.suspended) paintOnce(eng.orb);
          const orb = getOrbCircle();
          eng.fluid?.triggerRadialPulse?.(orb.cx, orb.cy, 0.55);
          setSubtitle(`极光球已换装「${sSpec?.name || sid}」丝绒皮肤`);
          updateDockStates();
        });
        skinBtns.push(btn);
        skinGroup.appendChild(btn);
      }

      addAll(controls, [presetGroup, el(doc, 'span', 'ag-br-group-sep'), skinGroup]);
      addAll(bar, [ui.quotasBtn, el(doc, 'span', 'ag-br-ruler-divider'), ui.overviewBtn, el(doc, 'span', 'ag-br-ruler-divider'), controls]);
      refreshLiveStats();
      return bar;
    }

    function buildClockElement() {
      ui.clockBtn = el(doc, 'button', 'ag-br-clock', {
        type: 'button', 'data-testid': 'borealis-living-clock',
        'aria-label': 'Living M3E clock', title: '单击弹性形变 · 双击切换模拟双针',
      });
      ui.clockSvg = svgEl(doc, 'svg', { class: 'ag-br-clock-svg', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
      const spinG = svgEl(doc, 'g', { class: 'ag-br-clock-spin' });
      ui.clockPath = svgEl(doc, 'path', { class: 'ag-br-clock-body', d: buildClockPath(CLOCK_SHAPES[st.clockShapeIdx]) });
      addAll(spinG, [ui.clockPath]);
      addAll(ui.clockSvg, [spinG]);

      const face = el(doc, 'div', 'ag-br-clock-face');
      const timeRow = el(doc, 'div', 'ag-br-clock-time');
      ui.clockHH = el(doc, 'span', 'hv4-roll-num');
      ui.clockMM = el(doc, 'span', 'hv4-roll-num');
      addAll(timeRow, [ui.clockHH, el(doc, 'span', 'ag-br-clock-colon', null, ':'), ui.clockMM]);
      ui.clockDay = el(doc, 'span', 'ag-br-clock-day');
      addAll(face, [timeRow, ui.clockDay]);

      const analogSvg = svgEl(doc, 'svg', { class: 'ag-br-clock-analog', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
      ui.clockDotG = addAll(svgEl(doc, 'g', { transform: 'rotate(180 50 50)' }), [svgEl(doc, 'circle', { class: 'ag-br-clock-analog-dot', cx: '50', cy: '20.5', r: '3.8' })]);
      ui.clockHourG = addAll(svgEl(doc, 'g', { transform: 'rotate(0 50 50)' }), [svgEl(doc, 'rect', { class: 'ag-br-clock-analog-hour-rect', x: '46.2', y: '28.8', width: '7.6', height: '25.0', rx: '3.8', ry: '3.8' })]);
      ui.clockMinG = addAll(svgEl(doc, 'g', { transform: 'rotate(0 50 50)' }), [svgEl(doc, 'rect', { class: 'ag-br-clock-analog-minute-rect', x: '47.3', y: '17.5', width: '5.4', height: '35.2', rx: '2.7', ry: '2.7' })]);
      addAll(analogSvg, [ui.clockDotG, ui.clockHourG, ui.clockMinG, svgEl(doc, 'circle', { class: 'ag-br-clock-analog-pivot', cx: '50', cy: '50', r: '3.1' })]);
      addAll(ui.clockBtn, [ui.clockSvg, face, analogSvg]);

      ui.clockBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const nowMs = root.performance?.now?.() ?? Date.now();
        if (ev.detail >= 2 && st.pendingDblOriginIdx !== null && nowMs - st.pendingDblOriginAt < 650) return;
        st.pendingDblOriginIdx = st.clockShapeIdx;
        st.pendingDblOriginAt = nowMs;
        const nextShape = morphClockToIndex(st.clockShapeIdx + 1, false);
        syncClock(!st.clockAnalog);
        const r = ui.clockBtn.getBoundingClientRect?.();
        if (r) { eng.fluid?.triggerRadialPulse?.(r.left + r.width * 0.5, r.top + r.height * 0.5, 0.85); eng.fluid?.pulseTypingBeat?.(0.5); }
        eng.props?.gentleLiftAll?.(0.7);
        setSubtitle(`Pixel M3E 时钟已弹性形变为「${CLOCK_LABELS[nextShape] || nextShape}」`);
      });

      ui.clockBtn.addEventListener('dblclick', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        const nowMs = root.performance?.now?.() ?? Date.now();
        if (st.pendingDblOriginIdx !== null && nowMs - st.pendingDblOriginAt < 650 && st.clockShapeIdx !== st.pendingDblOriginIdx) {
          morphClockToIndex(st.pendingDblOriginIdx, false);
        }
        st.pendingDblOriginIdx = null;
        st.clockAnalog = !st.clockAnalog;
        syncClock(false);
        const r = ui.clockBtn.getBoundingClientRect?.();
        if (r) eng.fluid?.triggerRadialPulse?.(r.left + r.width * 0.5, r.top + r.height * 0.5, 0.65);
        setSubtitle(st.clockAnalog ? 'Pixel M3E 时钟已切换为「极简模拟双针」表盘' : 'Pixel M3E 时钟已切换为「数字钟」表盘');
      });

      return ui.clockBtn;
    }

    function unmount() {
      st.mountGen += 1;
      doc?.documentElement?.removeAttribute?.('data-ag-borealis-home-active');
      if (st.clockMorphRaf) { root.cancelAnimationFrame?.(st.clockMorphRaf); st.clockMorphRaf = 0; }
      for (const id of activeTimers) root.clearTimeout?.(id);
      activeTimers.clear();
      st.subtitleIdleTimer = 0;
      st.subtitleSwapTimer = 0;
      for (const [t, ev, fn, o] of mountListeners) { try { t?.removeEventListener?.(ev, fn, o); } catch {} }
      mountListeners = [];
      if (st.resizeObs) { try { st.resizeObs.disconnect(); } catch {} st.resizeObs = null; }
      if (st.clockTimer) { root.clearInterval?.(st.clockTimer); st.clockTimer = 0; }
      for (const k of ['piano', 'popovers', 'fluid', 'orb', 'props']) {
        try { eng[k]?.destroy?.(); } catch {}
        eng[k] = null;
      }
      ui.stage?.remove?.();
      ui.greetingWrap?.removeAttribute?.('data-ag-br-home-greeting-wrap');
      ui.wsBar?.removeAttribute?.('data-ag-br-home-ws-bar');
      if (ui.hostHome) {
        for (const a of ['data-ag-br-home-ready', 'data-island-open', 'data-retreating', 'data-prop-hover', 'data-prop-dragging']) {
          ui.hostHome.removeAttribute?.(a);
        }
      }
      for (const k of Object.keys(ui)) ui[k] = null;
      presetBtns = [];
      skinBtns = [];
    }

    function tagAux(homeEl) {
      const inputBox = homeEl.querySelector?.('[data-testid="agent-input-box"]');
      const greeting = homeEl.querySelector?.('[data-testid="home-greeting"]');
      if (greeting && inputBox) {
        let wrap = greeting;
        while (wrap.parentElement && wrap.parentElement !== homeEl && !wrap.parentElement.contains(inputBox)) wrap = wrap.parentElement;
        wrap.setAttribute('data-ag-br-home-greeting-wrap', '1');
        ui.greetingWrap = wrap;
      }
      let cur = inputBox;
      for (let depth = 0; cur && cur !== homeEl && depth < 4; depth += 1) {
        const prev = cur.previousElementSibling;
        if (prev && prev !== ui.stage && prev !== ui.greetingWrap && !prev.classList?.contains?.('ag-cs-home-panel-seat')
          && !prev.querySelector?.('[data-testid="home-greeting"]') && prev.querySelector?.('button, [role="combobox"], select')) {
          prev.setAttribute('data-ag-br-home-ws-bar', '1');
          ui.wsBar = prev;
          break;
        }
        cur = cur.parentElement;
      }
      /* Also tag inline workspace/branch context pill row inside .surface-composer-card above editor */
      if (!ui.wsBar && inputBox) {
        const card = inputBox.querySelector?.('.surface-composer-card');
        const kids = card?.children || [];
        for (let i = 0; i < kids.length; i += 1) {
          const k = kids[i];
          if (k.querySelector?.('[data-lexical-editor="true"], [contenteditable="true"], textarea')) break;
          if (!k.classList?.contains?.('agy-composer-footer') && k.querySelector?.('button, [role="combobox"]')) {
            k.setAttribute('data-ag-br-home-ws-bar', '1');
            ui.wsBar = k;
            break;
          }
        }
      }
    }

    function mount(homeEl) {
      if (st.destroyed || !homeEl || !resolveStudio || !buildClockPath) return;
      if (ui.hostHome === homeEl && ui.stage && ui.stage.isConnected) return;
      unmount();
      const gen = ++st.mountGen;
      st.pageHidden = Boolean(doc?.hidden);

      syncPolarityFromDom();
      ui.hostHome = homeEl;
      homeEl.setAttribute('data-ag-br-home-ready', '1');
      doc?.documentElement?.setAttribute?.('data-ag-borealis-home-active', '1');

      ui.stage = el(doc, 'section', 'ag-br-home-stage-layer', { 'data-testid': 'borealis-home-stage' });
      ui.bgCanvas = el(doc, 'canvas', 'ag-br-home-bg-canvas');
      ui.surgeCanvas = el(doc, 'canvas', 'ag-br-home-surge-canvas');
      ui.propsCanvas = el(doc, 'canvas', 'ag-br-home-props-canvas');
      addAll(ui.stage, [ui.bgCanvas, ui.surgeCanvas, ui.propsCanvas]);

      const heroRow = el(doc, 'div', 'ag-br-home-hero');
      const titleEl = el(doc, 'h1', 'ag-br-home-title', { 'aria-label': 'Make it real' });
      if (typeof hh?.createWingPianoController === 'function') {
        eng.piano = hh.createWingPianoController(doc, titleEl, {
          getSpec: () => resolveStudio(st.presetId, st.polarity),
          isSuspended: () => st.suspended,
          isReduced: () => st.reducedMotion,
        });
      }
      ui.orbSlot = el(doc, 'span', 'ag-br-home-orb-slot', { 'data-testid': 'borealis-home-orb' });
      ui.orbCanvas = el(doc, 'canvas', 'ag-br-home-orb-canvas', { 'aria-label': 'Borealis 3D Velvet Orb' });
      ui.whipCanvas = el(doc, 'canvas', 'ag-br-home-whip-canvas');
      ui.orbResetBtn = el(doc, 'button', 'ag-br-orb-reset-btn', { type: 'button', 'data-visible': 'false', 'aria-label': 'Reset orb orientation' }, '↺ 回正');
      ui.orbResetBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        eng.orb?.resetOrientation?.();
        if (st.suspended) paintOnce(eng.orb);
        ui.orbResetBtn?.setAttribute?.('data-visible', 'false');
        setSubtitle('3D 丝绒极光球已轻盈回正');
      });
      addAll(ui.orbSlot, [addAll(el(doc, 'span', 'ag-br-orb-anchor'), [ui.orbCanvas, ui.whipCanvas]), ui.orbResetBtn]);
      addAll(heroRow, [titleEl, ui.orbSlot]);

      ui.subtitleWrap = el(doc, 'div', 'ag-br-home-subtitle-wrap', { 'data-idle': 'true' });
      ui.subtitle = el(doc, 'p', 'ag-br-home-subtitle');
      addAll(ui.subtitleWrap, [ui.subtitle]);
      addAll(ui.stage, [heroRow, ui.subtitleWrap, buildClockElement(), buildBottomBar()]);
      syncClock(false);
      if (typeof root.setInterval === 'function') st.clockTimer = root.setInterval(() => { if (!doc?.hidden && !st.destroyed && st.mountGen === gen) syncClock(false); }, 15000);
      homeEl.insertBefore(ui.stage, homeEl.firstChild || null);
      tagAux(homeEl);

      if (typeof mods.createHomeStatsPopoversController === 'function') {
        try {
          eng.popovers = mods.createHomeStatsPopoversController(doc, {
            hostEl: ui.stage,
            getStageCenterX: () => {
              const sr = ui.stage?.getBoundingClientRect?.();
              return sr && sr.width > 10 ? sr.left + sr.width * 0.5 : (Number(root.innerWidth) || 1280) * 0.5;
            },
            isReducedMotion: () => st.reducedMotion || st.suspended,
            onStateChange: () => updateDockStates(),
          });
        } catch { eng.popovers = null; }
      }
      const kickUsage = () => {
        if (st.destroyed || st.mountGen !== gen) return;
        if (!refreshLiveStats()) mods.prismCompat?.requestUsageSummary?.(() => { if (!st.destroyed && st.mountGen === gen) refreshLiveStats(); });
      };
      kickUsage();
      for (const ms of [220, 620, 1400, 2600, 4200]) after(kickUsage, ms);
      listen(root, 'ag-prism-usage-updated', kickUsage, false);
      listen(root, 'storage', (ev) => { if (!ev?.key || String(ev.key).includes('usage')) kickUsage(); }, false);

      const spec = resolveStudio(st.presetId, st.polarity);
      const fluidEng = root.__agPrismBorealisFluidEngine;
      if (fluidEng && typeof fluidEng.createFluidBackdrop === 'function') {
        try {
          eng.fluid = fluidEng.createFluidBackdrop(ui.bgCanvas, ui.surgeCanvas, spec.fluid, { reducedMotion: st.reducedMotion });
          eng.fluid?.setPodiumAnchorProvider?.(getPodiumAnchor);
          eng.fluid?.setPalette?.(spec.fluid, true);
          eng.fluid?.setSuspended?.(st.suspended);
        } catch { eng.fluid = null; }
      }

      const orbEng = root.__agPrismBorealisOrbEngine;
      if (orbEng?.createBorealisOrbHost) {
        try {
          eng.orb = orbEng.createBorealisOrbHost({
            orbCanvas: ui.orbCanvas, whipCanvas: ui.whipCanvas,
            initialBgHex: spec.baseBg, initialRimTint: spec.rimTint, initialSuspended: st.suspended,
            loadAssetUrl(rel) {
              if (st.destroyed || st.mountGen !== gen) return Promise.reject(new Error('stale_home_mount'));
              if (String(rel).includes('pile')) st.velvetReq.pile = true;
              if (String(rel).includes('normal')) st.velvetReq.normal = true;
              const b = root.__agPrismBorealisAssetBridge;
              if (!b?.loadAssetObjectUrl) return Promise.reject(new Error('no_asset_bridge'));
              return Promise.resolve(b.loadAssetObjectUrl(rel, 'borealis')).then((url) => {
                if (st.destroyed || st.mountGen !== gen) throw new Error('stale_home_mount');
                return url;
              });
            },
            onReady() {
              if (st.destroyed || st.mountGen !== gen || !eng.orb) return;
              const cur = resolveStudio(st.presetId, st.polarity);
              eng.orb.setBgHex?.(cur.baseBg, true, false);
              eng.orb.setRimTint?.(cur.rimTint, cur.rimStrength, true);
              if (st.suspended && !doc?.hidden) paintOnce(eng.orb);
            },
            onSkinChange: () => updateDockStates(),
            onTiltChange: (tilted) => ui.orbResetBtn?.setAttribute?.('data-visible', tilted ? 'true' : 'false'),
            onRetreatChange: (retreating) => ui.hostHome?.setAttribute?.('data-retreating', retreating ? 'true' : 'false'),
          });
        } catch { eng.orb = null; }
      }

      const propsEng = root.__agPrismBorealisProps3DEngine;
      if (propsEng?.createProps3DStage) {
        try {
          eng.props = propsEng.createProps3DStage({
            canvas: ui.propsCanvas, stageEl: homeEl, initialEnv: spec.propsEnv, getOrbCircle, initialSuspended: st.suspended,
            interactiveUiSelector: 'button, a, input, select, [role="combobox"], [contenteditable="true"], .ag-br-home-bar, .ag-br-clock, .ag-br-home-orb-slot, .hv4-island-stack, .surface-composer, [data-testid="agent-input-box"], [data-ag-br-home-ws-bar="1"]',
            onDragLook(cx, cy) { eng.orb?.setExternalLookTarget?.(cx, cy); eng.fluid?.setSculptureProximity?.(cx, cy); },
            onSculptureHover(sp) {
              ui.hostHome?.setAttribute?.('data-prop-hover', sp ? 'true' : 'false');
              if (!sp) eng.fluid?.setSculptureProximity?.(null, null);
            },
            onSculptureTap(sp, x, y) {
              eng.orb?.glanceAt?.(x, y, 760);
              eng.fluid?.triggerRadialPulse?.(x, y, 0.5);
              if (sp?.id && PROP_HINTS[sp.id]) setSubtitle(PROP_HINTS[sp.id], 3200);
            },
            onOrbGraze(cx, cy, sp) {
              eng.orb?.triggerPropBump?.(cx, cy);
              setSubtitle(`${sp?.name || '陶瓷雕塑'} 轻掠极光球安全圈，激起一缕清透张力丝带`, 3400);
            },
          });
          if (st.suspended) paintOnce(eng.props);
        } catch { eng.props = null; }
      }

      const fireSend = () => { eng.fluid?.triggerSendMorph?.(); eng.props?.gentleLiftAll?.(1.0); };
      const fireRail = (exp) => { eng.fluid?.triggerRailPushWave?.(exp); eng.props?.triggerRailTideWave?.(exp); };
      listen(homeEl, 'pointermove', (ev) => { if (!st.destroyed && !st.suspended) { eng.piano?.setPointer?.(ev.clientX, ev.clientY); eng.fluid?.setPointer?.(ev.clientX, ev.clientY); } }, { passive: true });
      listen(homeEl, 'pointerleave', () => { eng.piano?.setPointer?.(null, null); eng.fluid?.setPointer?.(null, null); }, { passive: true });
      listen(homeEl, 'input', (ev) => { if (!st.destroyed && !st.suspended && ev?.target?.closest?.('[data-testid="agent-input-box"]')) { eng.fluid?.pulseTypingBeat?.(0.9); eng.piano?.triggerKey?.(1.0); } }, true);
      listen(homeEl, 'focusin', (ev) => { const b = ev?.target?.closest?.('[data-testid="agent-input-box"]'); if (b) { b.setAttribute('data-ag-borealis-focused', '1'); eng.fluid?.setComposerActive?.(true); } }, true);
      listen(homeEl, 'focusout', (ev) => { const b = ev?.target?.closest?.('[data-testid="agent-input-box"]'); if (b && !(ev.relatedTarget && b.contains?.(ev.relatedTarget))) { b.removeAttribute('data-ag-borealis-focused'); eng.fluid?.setComposerActive?.(false); } }, true);
      listen(homeEl, 'keydown', (ev) => { if (!st.destroyed && !st.suspended && !ev.isComposing && ev.key === 'Enter' && !ev.shiftKey && ev?.target?.closest?.('[data-testid="agent-input-box"]')) fireSend(); }, true);
      listen(homeEl, 'click', (ev) => { if (!st.destroyed && !st.suspended && ev?.target?.closest?.('[data-testid="send-button"], [data-testid="input-send-button"]')) fireSend(); }, true);
      listen(doc, 'click', (ev) => { const tb = !st.destroyed && !st.suspended && ev?.target?.closest?.('[data-testid="sidebar-toggle"], [data-testid="toggle-sidebar-button"]'); if (tb) fireRail(tb.getAttribute('aria-expanded') !== 'true'); }, true);
      listen(root, 'ag-borealis-sidebar-toggle', (ev) => { if (!st.destroyed && !st.suspended) fireRail(Boolean(ev?.detail?.expanded)); }, false);
      listen(doc, 'pointerdown', (ev) => { const t = ev?.target; if (eng.popovers?.getActive?.() && !eng.popovers.contains(t) && !ui.quotasBtn?.contains?.(t) && !ui.overviewBtn?.contains?.(t)) eng.popovers.close(); }, true);
      listen(doc, 'keydown', (ev) => { if (ev?.key === 'Escape' && eng.popovers?.getActive?.()) eng.popovers.close(); }, true);
      const onReveal = () => {
        if (st.destroyed || st.mountGen !== gen) return;
        st.pageHidden = Boolean(doc?.hidden);
        if (st.pageHidden) return;
        syncClock(false);
        refreshLiveStats();
        if (st.suspended) snapFrames();
      };
      listen(doc, 'visibilitychange', onReveal, false);
      listen(root, 'focus', onReveal, false);

      if (typeof root.ResizeObserver === 'function') {
        st.lastHomeWidth = homeEl.getBoundingClientRect?.()?.width || 0;
        st.resizeObs = new root.ResizeObserver((entries) => {
          if (st.destroyed || st.mountGen !== gen) return;
          const w = entries[0]?.contentRect?.width || 0;
          if (!st.suspended && w > 20 && st.lastHomeWidth > 20 && Math.abs(w - st.lastHomeWidth) >= 28) fireRail(w < st.lastHomeWidth);
          if (w > 20) st.lastHomeWidth = w;
          if (st.suspended) snapFrames();
          eng.popovers?.syncPosition?.();
        });
        try { st.resizeObs.observe(homeEl); } catch {}
      }

      eng.orb?.setReducedMotion?.(st.reducedMotion);
      eng.props?.setReducedMotion?.(st.reducedMotion);
      eng.fluid?.setReducedMotion?.(st.reducedMotion);
      eng.piano?.snapRest?.();
      updateDockStates();
      after(() => {
        if (st.destroyed || st.mountGen !== gen || !ui.stage) return;
        tagAux(homeEl);
        if (st.suspended) snapFrames();
        eng.popovers?.syncPosition?.();
      }, 160);
    }

    function applyStudio(instant) {
      if (!resolveStudio) return;
      const spec = resolveStudio(st.presetId, st.polarity);
      const shouldSnap = Boolean(instant || st.suspended || st.reducedMotion);
      eng.orb?.setBgHex?.(spec.baseBg, shouldSnap, !shouldSnap);
      eng.orb?.setRimTint?.(spec.rimTint, spec.rimStrength, shouldSnap);
      eng.props?.setEnv?.(spec.propsEnv, shouldSnap);
      if (shouldSnap) {
        eng.fluid?.setPalette?.(spec.fluid, true);
        if (st.suspended) { paintOnce(eng.orb); paintOnce(eng.props); }
      } else {
        eng.fluid?.transitionToStudio?.(spec.fluid, false);
      }
      eng.piano?.snapRest?.();
      if (!shouldSnap) eng.piano?.triggerSweep?.(0.75, 0.85);
      updateDockStates();
    }

    function setPreset(nextId) {
      if (!PRESET_SPECS[nextId]) return;
      st.presetId = nextId;
      const spec = PRESET_SPECS[nextId];
      if (!st.clockAnalog && ui.clockPath && typeof spec.defaultClockShape === 'number') {
        morphClockToIndex(spec.defaultClockShape, !ui.stage);
        syncClock(false);
      }
      applyStudio(!ui.stage);
    }

    function setPolarity(nextPol) {
      const normalized = nextPol === 'light' ? 'light' : 'dark';
      if (normalized === st.polarity) return;
      st.polarity = normalized;
      applyStudio(false);
    }

    function syncVisibility() {
      if (st.destroyed) return;
      const html = doc.documentElement;
      const hasHole = html?.getAttribute?.('data-has-browser-hole') === 'true' || Boolean(doc.querySelector?.('[data-has-browser-hole="true"]'));
      const homeEl = doc.querySelector?.('.agy-home');
      if (!homeEl || hasHole) { if (ui.stage) unmount(); return; }
      const prevPol = st.polarity;
      const domPol = syncPolarityFromDom();
      if (ui.hostHome !== homeEl || !ui.stage) mount(homeEl);
      else {
        tagAux(homeEl);
        if (domPol !== prevPol) applyStudio(true);
        refreshLiveStats();
      }
    }

    function setReducedMotion(flag) {
      st.reducedMotion = Boolean(flag);
      eng.orb?.setReducedMotion?.(st.reducedMotion);
      eng.props?.setReducedMotion?.(st.reducedMotion);
      eng.fluid?.setReducedMotion?.(st.reducedMotion);
      if (st.reducedMotion) eng.piano?.snapRest?.();
    }

    function setSuspended(flag) {
      const next = Boolean(flag);
      const wasHidden = st.pageHidden;
      st.pageHidden = Boolean(doc?.hidden);
      if (next === st.suspended) {
        if (next && !st.pageHidden && (wasHidden || eng.orb?.getDrawCount?.() === 0 || eng.props?.getDrawCount?.() === 0)) snapFrames();
        return;
      }
      st.suspended = next;
      eng.orb?.setSuspended?.(st.suspended);
      eng.props?.setSuspended?.(st.suspended);
      eng.fluid?.setSuspended?.(st.suspended);
      if (st.suspended) {
        eng.piano?.stop?.();
        if (st.clockMorphRaf) { root.cancelAnimationFrame?.(st.clockMorphRaf); st.clockMorphRaf = 0; }
      }
    }

    return {
      syncVisibility, setPreset, setPolarity, setReducedMotion, setSuspended,
      setOrbSkin: (sid, opts) => { const res = eng.orb?.setSkin?.(sid, opts) || 'classic'; if (st.suspended) paintOnce(eng.orb); return res; },
      pokeOrb: () => eng.orb?.triggerWhip?.('poke_snap'),
      triggerOrbAction: (name) => eng.orb?.playAction?.(name) || false,
      triggerPropSpin: (idx) => eng.props?.triggerShowcaseSpin?.(idx) || null,
      triggerPianoKeyRipple: (amp) => eng.piano?.triggerKey?.(amp),
      triggerRailPushWave: (expanding) => { eng.fluid?.triggerRailPushWave?.(Boolean(expanding)); eng.props?.triggerRailTideWave?.(Boolean(expanding)); },
      playReturnBloom() {
        if (st.destroyed || st.suspended || st.reducedMotion) return;
        eng.fluid?.playReturnBloom?.(560);
        eng.props?.playReturnBloom?.();
        eng.piano?.triggerSweep?.(0.82, 0.9);
      },
      openStatsPopover: (kind) => eng.popovers?.open?.(kind),
      getDebugState() {
        const os = eng.orb?.getSnapshot?.() || null;
        return {
          mounted: Boolean(ui.stage && ui.stage.isConnected), presetId: st.presetId, polarity: st.polarity, suspended: st.suspended,
          backdropEngine: eng.fluid ? 'fluid-1d-verbatim' : 'none', backdropDraws: eng.fluid?.getDrawCount?.() ?? 0,
          wingCharCount: eng.piano?.getCount?.() ?? 0, activeStatsPopover: eng.popovers?.getActive?.() || null,
          clockShape: CLOCK_SHAPES[st.clockShapeIdx], clockAnalog: st.clockAnalog,
          orb: eng.orb ? { engine: 'v7-verbatim', ready: Boolean(eng.orb.isReady?.()), skinId: eng.orb.getSkin?.() || 'classic', glError: os ? os.glError : 0, drawCount: eng.orb.getDrawCount?.() ?? 0, suspended: Boolean(eng.orb.isSuspended?.()), velvetAssetsRequested: { ...st.velvetReq }, snapshot: os } : null,
          props: eng.props ? { engine: 'r21-three-verbatim', webgl2: true, glError: eng.props.getGlError?.() ?? 0, drawCount: eng.props.getDrawCount?.() ?? 0, suspended: Boolean(eng.props.isSuspended?.()), sculptures: eng.props.getSnapshots?.() || [] } : null,
        };
      },
      destroy() { if (st.destroyed) return; st.destroyed = true; unmount(); },
    };
  }

  mods.homeStage = { createHomeStageController, PRESET_IDS: mods.homeHelpers?.PRESET_IDS || ['terracotta', 'porcelain', 'lilac_mint', 'deep_night'] };
})(typeof window !== 'undefined' ? window : globalThis);
