(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';
  const HIDDEN_ICON_ATTR = 'data-ag-br-orig-icon-hidden';
  const KIT_SVG_ATTR = 'data-ag-br-kit-svg';
  const TOOL_CAP_ATTR = 'data-ag-br-tool-capsule';
  const MSG_FOOTER_ATTR = 'data-ag-br-msg-footer';

  function svgNode(doc, tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  /* Calm 15px 4323 Star-Flower outline for completed thinking/worked rows (replaces gear silhouette) */
  function buildDoneStarFlowerSvg(doc) {
    const svg = svgNode(doc, 'svg', {
      class: 'v4-done-flower-svg', viewBox: '0 0 16 16', width: '15', height: '15',
      fill: 'none', stroke: 'currentColor', 'stroke-width': '1.25',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
    });
    svg.appendChild(svgNode(doc, 'path', {
      d: 'M8 1.8 C8.75 5.25 10.75 7.25 14.2 8 C10.75 8.75 8.75 10.75 8 14.2 C7.25 10.75 5.25 8.75 1.8 8 C5.25 7.25 7.25 5.25 8 1.8 Z',
    }));
    svg.appendChild(svgNode(doc, 'path', {
      d: 'M4.2 4.2 L5.55 5.55 M11.8 4.2 L10.45 5.55 M4.2 11.8 L5.55 10.45 M11.8 11.8 L10.45 10.45',
      opacity: '0.48', 'stroke-width': '1.1',
    }));
    return svg;
  }

  /* Refined 14px minimalist fine-stroke outline tool row icons (zero heavy filled black circles/blocks) */
  function buildFineToolIconSvg(doc, kind) {
    const svg = svgNode(doc, 'svg', {
      class: 'v4-tool-icon-svg', viewBox: '0 0 16 16', width: '14', height: '14',
      fill: 'none', stroke: 'currentColor', 'stroke-width': '1.35',
      'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true',
    });
    const specs = {
      'terminal-run': [['rect', { x: '2', y: '2.8', width: '12', height: '10.4', rx: '2.4' }], ['path', { d: 'M5 6.4 L7 8.1 L5 9.8 M8.4 9.8 H11' }]],
      'web-research': [['circle', { cx: '7.2', cy: '7.2', r: '4.2' }], ['path', { d: 'M10.4 10.4 L13.4 13.4' }]],
      'code-edit': [['path', { d: 'M4.2 2.4 H9.2 L12.2 5.4 V13.6 H4.2 Z' }], ['path', { d: 'M9 2.5 V5.5 H12 M6.2 8.4 H10 M6.2 10.8 H8.8' }]],
      'approval-confirmed': [['circle', { cx: '8', cy: '8', r: '5.5' }], ['path', { d: 'M5.6 8.1 L7.3 9.8 L10.6 6.3' }]],
      generic: [['rect', { x: '2.6', y: '3.2', width: '10.8', height: '9.6', rx: '2.4' }], ['path', { d: 'M5.4 6.6 H10.6 M5.4 9.4 H8.6' }]],
    };
    const items = specs[kind] || specs.generic;
    for (let i = 0; i < items.length; i += 1) svg.appendChild(svgNode(doc, items[i][0], items[i][1]));
    return svg;
  }

  const THINK_SEL = [
    '[data-testid="conversation-view"] [data-testid="worked-for-collapsible"]',
    '[data-testid="conversation-view"] [data-testid="thinking-collapsible-trigger"]',
  ].join(', ');

  /* Real Antigravity 2.41.1 + offline replica tool call / command / task rows (T-17: step-plan-item excluded) */
  const TOOL_SEL = [
    '[data-testid="conversation-view"] [data-testid="tool-call-row"]',
    '[data-testid="conversation-view"] [data-testid="tool-group-collapsible"]',
    '[data-testid="conversation-view"] [data-testid="running-row"]',
    '[data-testid="conversation-view"] [data-testid="background-task-row"]',
    '[data-testid="conversation-view"] [data-testid="tool-group-collapsible"] + div > div[aria-expanded]',
    '[data-testid="conversation-view"] [data-testid="tool-group-collapsible"] + div button[aria-expanded]:not([data-testid])',
    '[data-testid="conversation-view"] [data-testid="worked-for-collapsible"] + div button[aria-expanded]:not([data-testid])',
  ].join(', ');

  const DONE_THINK_TEXT_RE = /^(?:worked|thought)\s+for\s+\d|^(?:\u5df2\u601d\u8003|\u5df2\u5de5\u4f5c|\u5df2\u63a2\u7d22|\u5df2\u68c0\u67e5|\u5df2\u8bfb\u53d6)\s*\d*/i;
  const LIVE_THINK_TEXT_RE = /\b(?:thinking|working|exploring|searching|analyzing|planning|running)\b|\u6b63\u5728\u601d\u8003|\u601d\u8003\u4e2d|\u6b63\u5728\u63a2\u7d22|\u8fd0\u884c\u4e2d/i;
  const CHEVRON_CLASS_RE = /chevron|caret|arrow-down|arrow-right/i;
  const SUBAGENT_BAR_RE = /\b\d+\s+subagents?\s+running\b|\d+\s*\u4e2a\u5b50(?:\u4ee3\u7406|\u667a\u80fd\u4f53)/i;
  const STREAM_ANY_SEL = '[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-ag-cs-thought-streaming="1"], [data-op-thought-state="streaming"]';

  function tagKitSvgs(node) {
    if (!node) return;
    if (String(node.tagName || '').toLowerCase() === 'svg') node.setAttribute(KIT_SVG_ATTR, '1');
    if (typeof node.querySelectorAll === 'function') {
      const svgs = node.querySelectorAll('svg');
      for (let i = 0; i < svgs.length; i += 1) svgs[i].setAttribute(KIT_SVG_ATTR, '1');
    }
  }

  function isLikelyChevronSvg(svg, container) {
    if (!svg) return false;
    const cls = String(svg.getAttribute?.('class') || '');
    if (CHEVRON_CLASS_RE.test(cls)) return true;
    /* Check if SVG sits as the last non-owned child after primary text (trailing disclosure chevron) */
    if (container && container.firstChild) {
      const text = String(container.textContent || '').trim();
      if (text.length > 0) {
        const kids = container.children || [];
        let lastNative = null;
        for (let k = kids.length - 1; k >= 0; k -= 1) {
          if (kids[k].getAttribute?.(OWNED_ATTR) !== '1') { lastNative = kids[k]; break; }
        }
        if (svg === lastNative) return true;
      }
    }
    const paths = svg.querySelectorAll?.('path, polyline');
    if (paths && paths.length === 1) {
      const d = String(paths[0].getAttribute?.('d') || paths[0].getAttribute?.('points') || '');
      if (/[mM]\s*[0-9.\s,-]+(?:[lL]|(?:\s+[0-9.-]+){3,})/.test(d) && d.length < 36) {
        /* Small single-stroke V/chevron path */
        if (/6\s*9|9\s*18|6\s*15|15\s*18|8\s*6/.test(d)) return true;
      }
    }
    return false;
  }

  function classifyToolKind(row) {
    const raw = [
      row.getAttribute?.('data-tool-name'),
      row.getAttribute?.('data-tool-kind'),
      row.getAttribute?.('data-testid'),
      row.getAttribute?.('aria-label'),
      String(row.textContent || '').slice(0, 140),
    ].filter(Boolean).join(' ').toLowerCase();
    if (/terminal|command|shell|bash|powershell|cmd|exec|background-task|\brun\b|npm |git |运行命令|终端/.test(raw)) return 'terminal-run';
    if (/search|web|browser|fetch|url|grep|find|read_file|list_dir|view_file|explor|inspect|搜索|探索|检查|读取|查看|扫描/.test(raw)) return 'web-research';
    if (/edit_file|write_file|patch|diff|replace|modify|编辑|修改|写入|代码|补丁/.test(raw)) return 'code-edit';
    if (/approv|confirm|accept|verified|passed|已确认|通过/.test(raw)) return 'approval-confirmed';
    return 'generic';
  }

  function hasFollowingAssistantProse(hostEl) {
    let cur = hostEl;
    for (let depth = 0; depth < 4 && cur; depth += 1) {
      let sib = cur.nextElementSibling;
      while (sib) {
        if (sib.matches?.('[data-testid="planner-response-text"], [data-testid="agent-response"]') ||
            sib.querySelector?.('[data-testid="planner-response-text"], [data-testid="agent-response"]')) {
          return true;
        }
        sib = sib.nextElementSibling;
      }
      cur = cur.parentElement;
    }
    return false;
  }

  function hasVisibleInnerTriggers(workedEl) {
    if (!workedEl || workedEl.getAttribute?.('aria-expanded') === 'false') return false;
    if (workedEl.querySelector?.('[data-testid="thinking-collapsible-trigger"]')) return true;
    const sib = workedEl.nextElementSibling;
    if (sib && !sib.hidden && sib.style?.display !== 'none') {
      const inner = sib.querySelectorAll?.('[data-testid="thinking-collapsible-trigger"]');
      if (inner && inner.length > 0) return true;
    }
    return false;
  }

  function isInsideCollapsedWorked(el) {
    let cur = el?.parentElement;
    for (let d = 0; d < 4 && cur; d += 1) {
      if (cur.hidden || cur.style?.display === 'none') return true;
      const prev = cur.previousElementSibling;
      if (prev && prev.getAttribute?.('data-testid') === 'worked-for-collapsible' && prev.getAttribute?.('aria-expanded') === 'false') return true;
      cur = cur.parentElement;
    }
    return false;
  }

  function resolveThinkingLiveState(hostEl, idx, total, streaming) {
    if (hostEl.getAttribute?.('data-op-thought-state') === 'streaming') return true;
    if (hostEl.getAttribute?.('data-ag-cs-spark-streaming') === '1') return true;
    if (hostEl.getAttribute?.('data-ag-cs-thought-streaming') === '1') return true;
    if (hostEl.getAttribute?.('data-streaming') === 'true') return true;

    const txt = String(hostEl.textContent || '').replace(/\s+/g, ' ').trim();
    const looksDone = DONE_THINK_TEXT_RE.test(txt);
    const looksLive = LIVE_THINK_TEXT_RE.test(txt);

    if (!streaming) return false;
    if (idx !== total - 1) return false;
    if (looksLive && !looksDone) return true;
    if (looksDone && hasFollowingAssistantProse(hostEl)) return false;
    if (looksDone) return false;
    return !hasFollowingAssistantProse(hostEl);
  }

  function createConversationFxController(doc, opts = {}) {
    const isSuspendedFn = typeof opts.isSuspended === 'function' ? opts.isSuspended : () => false;
    let destroyed = false;
    let polarity = 'dark';
    let suspended = false;
    let rafId = 0;
    let lastTickMs = 0;

    const theaters = new Map();
    const toolIcons = new Map();
    const completionBadges = new Map();
    const selLabels = new Set();
    const hiddenSvgs = new Set();
    const markedFooters = new Set();
    const timers = new Set();
    let textObs = null;
    let textObsRoot = null;
    let textSyncTimer = 0;
    let prevOrbSig = '';

    function disconnectTextObs() {
      if (textSyncTimer) { root.clearTimeout?.(textSyncTimer); textSyncTimer = 0; }
      try { textObs?.disconnect?.(); } catch {}
      textObs = null;
      textObsRoot = null;
    }

    function ensureTextObs() {
      if (destroyed || !hasActiveTheater() || typeof root.MutationObserver !== 'function') {
        disconnectTextObs();
        return;
      }
      const cv = doc?.querySelector?.('[data-testid="conversation-view"]');
      if (!cv) { disconnectTextObs(); return; }
      if (textObs && textObsRoot === cv) return;
      disconnectTextObs();
      textObs = new root.MutationObserver(() => {
        if (destroyed || textSyncTimer) return;
        textSyncTimer = root.setTimeout?.(() => {
          textSyncTimer = 0;
          if (!destroyed) syncThinkingTheaters();
        }, 80) || 0;
      });
      try {
        textObs.observe(cv, { characterData: true, subtree: true });
        textObsRoot = cv;
      } catch { disconnectTextObs(); }
    }

    function pruneDisconnected() {
      for (const el of Array.from(markedFooters)) if (!el || el.isConnected === false) markedFooters.delete(el);
      for (const svg of Array.from(hiddenSvgs)) if (!svg || svg.isConnected === false) hiddenSvgs.delete(svg);
    }

    function hideEmptyIconWrapper(el, container) {
      const p = el?.parentElement;
      if (!p || p === container || p.closest?.(`[${OWNED_ATTR}="1"]`) || p.querySelector?.(`[${OWNED_ATTR}="1"]`)) return;
      if ((p.tagName === 'SPAN' || p.tagName === 'DIV') && String(p.textContent || '').trim() === '' && (p.children?.length || 0) <= 1) {
        if (p.getAttribute(HIDDEN_ICON_ATTR) !== '1') p.setAttribute(HIDDEN_ICON_ATTR, '1');
        hiddenSvgs.add(p);
      }
    }

    function hideLeadingNativeSvg(container) {
      if (!container || typeof container.querySelectorAll !== 'function') return;
      /* T-12 & Defect 6: Hide native spinners & Prism thinking-spark wrappers so zero empty gap remains */
      const natSlots = container.querySelectorAll('[data-testid="status-loading-spinner"], .ag-cs-thinking-spark');
      for (let i = 0; i < natSlots.length; i += 1) {
        const el = natSlots[i];
        if (el.closest && el.closest(`[${OWNED_ATTR}="1"]`)) continue;
        if (el.getAttribute(HIDDEN_ICON_ATTR) !== '1') el.setAttribute(HIDDEN_ICON_ATTR, '1');
        hiddenSvgs.add(el);
        hideEmptyIconWrapper(el, container);
      }
      const all = container.querySelectorAll('svg');
      const nativeSvgs = [];
      for (let i = 0; i < all.length; i += 1) {
        const s = all[i];
        if (s.getAttribute(KIT_SVG_ATTR) === '1' || s.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        nativeSvgs.push(s);
      }
      if (nativeSvgs.length === 0) return;

      const last = nativeSvgs[nativeSvgs.length - 1];
      const keepLast = isLikelyChevronSvg(last, container);
      if (nativeSvgs.length === 1 && keepLast) return;
      const limit = keepLast ? nativeSvgs.length - 1 : nativeSvgs.length;
      for (let i = 0; i < limit; i += 1) {
        const svg = nativeSvgs[i];
        if (isLikelyChevronSvg(svg, container)) continue;
        if (svg.getAttribute(HIDDEN_ICON_ATTR) !== '1') svg.setAttribute(HIDDEN_ICON_ATTR, '1');
        try { svg.style?.setProperty?.('display', 'none', 'important'); svg.style?.setProperty?.('visibility', 'hidden', 'important'); } catch {}
        hiddenSvgs.add(svg);
        hideEmptyIconWrapper(svg, container);
      }
    }

    function stopRaf() {
      if (rafId) {
        root.cancelAnimationFrame?.(rafId);
        rafId = 0;
      }
      lastTickMs = 0;
    }

    function hasActiveTheater() {
      for (const rec of theaters.values()) {
        if (!rec.theater) continue;
        const ph = rec.theater.getPhase?.();
        if (ph === 'thinking' || ph === 'settling') return true;
      }
      return false;
    }

    function makePrefixWrap(phase) {
      const wrap = doc.createElement('span');
      wrap.className = 'ag-br-think-prefix-wrap';
      wrap.setAttribute(OWNED_ATTR, '1');
      wrap.setAttribute('data-testid', 'borealis-thinking-core');
      wrap.setAttribute('data-phase', phase);
      wrap.setAttribute('aria-hidden', 'true');
      return wrap;
    }

    function mountStaticDonePrefix(hostEl) {
      const prefixWrap = makePrefixWrap('done');
      const doneLayer = doc.createElement('span');
      doneLayer.className = 'v4-done-mark-layer';
      const star = buildDoneStarFlowerSvg(doc);
      tagKitSvgs(star); doneLayer.appendChild(star); prefixWrap.appendChild(doneLayer);
      hideLeadingNativeSvg(hostEl);
      if (hostEl.firstChild) hostEl.insertBefore(prefixWrap, hostEl.firstChild);
      else hostEl.appendChild(prefixWrap);
      return { theater: null, prefixWrap, wavyRail: null, wasLive: false, lightweight: true };
    }

    function downgradeToStaticDone(hostEl, rec) {
      try { rec.theater?.destroy?.(); } catch {}
      try { rec.prefixWrap?.remove?.(); rec.wavyRail?.remove?.(); } catch {}
      const next = mountStaticDonePrefix(hostEl);
      theaters.set(hostEl, next);
      return next;
    }

    function mountLiveTheater(hostEl, fluidEng) {
      if (!fluidEng || typeof fluidEng.createThinkingTheater !== 'function') return null;
      let theater;
      try {
        theater = fluidEng.createThinkingTheater({
          theme: polarity, initialPhase: 'thinking', showReplayButton: false, expandable: false,
          demoLocked: true, thinkingDurationMs: 12000, getDoneLabel: () => ({ primary: '' }),
        });
      } catch { return null; }
      const prefixSlot = theater.headRow?.querySelector?.('.v4-thinking-prefix');
      if (!prefixSlot) { try { theater.destroy?.(); } catch {} return null; }
      const doneLayer = prefixSlot.querySelector?.('.v4-done-mark-layer');
      if (doneLayer) {
        const star = buildDoneStarFlowerSvg(doc);
        if (typeof doneLayer.replaceChildren === 'function') doneLayer.replaceChildren(star);
        else { while (doneLayer.firstChild) doneLayer.removeChild(doneLayer.firstChild); doneLayer.appendChild(star); }
      }
      const prefixWrap = makePrefixWrap('thinking');
      tagKitSvgs(prefixSlot); prefixWrap.appendChild(prefixSlot);
      const wavyRail = theater.wavyRail || null;
      if (wavyRail) {
        wavyRail.setAttribute(OWNED_ATTR, '1'); wavyRail.setAttribute('data-testid', 'borealis-thinking-wavy');
        wavyRail.setAttribute('data-active', 'true'); tagKitSvgs(wavyRail);
      }
      hideLeadingNativeSvg(hostEl);
      if (hostEl.firstChild) hostEl.insertBefore(prefixWrap, hostEl.firstChild);
      else hostEl.appendChild(prefixWrap);
      if (wavyRail) hostEl.appendChild(wavyRail);
      return { theater, prefixWrap, wavyRail, wasLive: true, lightweight: false };
    }

    function ensureSharedRaf() {
      if (destroyed || suspended || isSuspendedFn() || rafId || !hasActiveTheater()) return;
      if (typeof root.requestAnimationFrame !== 'function') return;
      const step = (ts) => {
        rafId = 0;
        if (destroyed || suspended || isSuspendedFn()) return;
        const dt = lastTickMs ? Math.max(1, Math.min(50, ts - lastTickMs)) : 16;
        lastTickMs = ts;
        let stillRunning = false;
        for (const [hostEl, rec] of Array.from(theaters.entries())) {
          if (!rec.theater) continue;
          const ph = rec.theater.getPhase?.();
          if (ph === 'thinking' || ph === 'settling') {
            try { rec.theater.tick(ts, dt, false); } catch {}
            const nextPh = rec.theater.getPhase?.() || 'done';
            if (nextPh === 'done') {
              downgradeToStaticDone(hostEl, rec);
            } else {
              rec.prefixWrap.setAttribute('data-phase', nextPh);
              if (rec.wavyRail) rec.wavyRail.setAttribute('data-active', 'true');
              stillRunning = true;
            }
          }
        }
        if (stillRunning) rafId = root.requestAnimationFrame(step);
        else { lastTickMs = 0; disconnectTextObs(); }
      };
      rafId = root.requestAnimationFrame(step);
    }

    function unmountTheater(hostEl) {
      const rec = theaters.get(hostEl);
      if (!rec) return;
      try { hostEl.removeAttribute?.('data-ag-br-thinking-live'); rec.theater?.destroy?.(); rec.prefixWrap?.remove?.(); rec.wavyRail?.remove?.(); } catch {}
      theaters.delete(hostEl);
    }

    function syncThinkingTheaters() {
      if (!doc?.querySelectorAll) return;
      const fluidEng = root.__agPrismBorealisFluidEngine;
      const streaming = Boolean(doc.querySelector(STREAM_ANY_SEL));
      const rawNodes = Array.from(doc.querySelectorAll(THINK_SEL));
      const targets = [];
      for (let i = 0; i < rawNodes.length; i += 1) {
        const el = rawNodes[i];
        if (!el || el.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        targets.push(el);
      }

      const alive = new Set(targets);
      for (const hostEl of Array.from(theaters.keys())) {
        if (!alive.has(hostEl) || hostEl.isConnected === false) unmountTheater(hostEl);
      }

      /* T-13 (A3): Strictly <= 1 live wavy rail per conversation-view; V3-01 P1: done rows use lightweight static SVG */
      const byConv = new Map();
      for (let i = 0; i < targets.length; i += 1) {
        const cv = targets[i].closest?.('[data-testid="conversation-view"]') || doc.body;
        if (!byConv.has(cv)) byConv.set(cv, []);
        byConv.get(cv).push(targets[i]);
      }
      const liveSet = new Set();
      for (const convList of byConv.values()) {
        const eligible = [];
        for (let i = 0; i < convList.length; i += 1) {
          const el = convList[i];
          const isWorked = el.getAttribute?.('data-testid') === 'worked-for-collapsible';
          if (isWorked && hasVisibleInnerTriggers(el)) continue;
          if (!isWorked && isInsideCollapsedWorked(el)) continue;
          eligible.push(el);
        }
        let chosen = null;
        for (let i = 0; i < eligible.length; i += 1) {
          if (resolveThinkingLiveState(eligible[i], i, eligible.length, streaming)) chosen = eligible[i];
        }
        if (chosen) liveSet.add(chosen);
      }

      for (let i = 0; i < targets.length; i += 1) {
        const hostEl = targets[i];
        const isLive = liveSet.has(hostEl);
        if (isLive) { if (hostEl.getAttribute?.('data-ag-br-thinking-live') !== '1') hostEl.setAttribute('data-ag-br-thinking-live', '1'); }
        else if (hostEl.hasAttribute?.('data-ag-br-thinking-live')) hostEl.removeAttribute('data-ag-br-thinking-live');

        let rec = theaters.get(hostEl);
        if (!rec) {
          if (isLive) {
            const liveRec = mountLiveTheater(hostEl, fluidEng);
            theaters.set(hostEl, liveRec || mountStaticDonePrefix(hostEl));
          } else {
            theaters.set(hostEl, mountStaticDonePrefix(hostEl));
          }
        } else if (rec.lightweight) {
          if (isLive) {
            const liveRec = mountLiveTheater(hostEl, fluidEng);
            if (liveRec) { try { rec.prefixWrap?.remove?.(); } catch {} theaters.set(hostEl, liveRec); continue; }
          }
          hideLeadingNativeSvg(hostEl);
          if (rec.prefixWrap.parentNode === hostEl && hostEl.firstChild !== rec.prefixWrap) hostEl.insertBefore(rec.prefixWrap, hostEl.firstChild);
        } else {
          hideLeadingNativeSvg(hostEl);
          if (rec.prefixWrap.parentNode === hostEl && hostEl.firstChild !== rec.prefixWrap) hostEl.insertBefore(rec.prefixWrap, hostEl.firstChild);
          if (rec.wavyRail && rec.wavyRail.parentNode !== hostEl) hostEl.appendChild(rec.wavyRail);
          const curPh = rec.theater?.getPhase?.() || 'done';
          if (isLive && !rec.wasLive) {
            try { rec.theater.replay?.(12000); rec.theater.setDemoLocked?.(true); } catch {}
          } else if (isLive && curPh === 'thinking') {
            try { rec.theater.setDemoLocked?.(true); } catch {}
          } else if (!isLive && (rec.wasLive || curPh === 'thinking')) {
            try { rec.theater.setDemoLocked?.(false); rec.theater.finishNow?.(); } catch {}
          }
          rec.wasLive = isLive;
          const nowPh = rec.theater?.getPhase?.() || 'done';
          if (!isLive && nowPh === 'done') {
            downgradeToStaticDone(hostEl, rec);
          } else {
            rec.prefixWrap.setAttribute('data-phase', nowPh);
            if (rec.wavyRail) rec.wavyRail.setAttribute('data-active', nowPh === 'done' ? 'false' : 'true');
          }
        }
      }

      if (hasActiveTheater()) { ensureSharedRaf(); ensureTextObs(); }
      else { stopRaf(); disconnectTextObs(); }

      const orbSig = `${hasActiveTheater() ? 1 : 0}:${doc.querySelector?.('[data-testid="interaction-takeover-card"], [data-testid="side-question-panel"], [data-testid="ask-question-option"], [data-testid="changed-files-card"] button[data-diff-action="accept"]') ? 1 : 0}`;
      if (prevOrbSig && orbSig !== prevOrbSig && typeof root.CustomEvent === 'function') {
        try { doc.dispatchEvent?.(new root.CustomEvent('ag-borealis-draft-change', { bubbles: true })); } catch {}
      }
      prevOrbSig = orbSig;
    }

    function unmountToolIcon(row) {
      const rec = toolIcons.get(row);
      if (!rec) return;
      try {
        row.removeAttribute?.(TOOL_CAP_ATTR); row.removeAttribute?.('data-ag-br-step-state');
        row.removeAttribute?.('data-ag-br-step-pos'); row.style?.removeProperty?.('--ag-br-trace-idx');
        rec.wrap?.remove?.();
      } catch {}
      toolIcons.delete(row);
    }

    function isToolRowActive(row, isLastInStreaming) {
      if (row.getAttribute?.('aria-busy') === 'true' || row.getAttribute?.('data-running') === 'true') return true;
      const sp = row.querySelector?.('[data-testid="status-loading-spinner"], .animate-spin');
      if (sp && sp.isConnected !== false && !sp.hidden && sp.style?.display !== 'none') return true;
      const txt = String(row.textContent || '');
      if (/\b(?:running|searching|reading|editing|executing)\b|\u6b63\u5728|\u6267\u884c\u4e2d|\u641c\u7d22\u4e2d/i.test(txt) && isLastInStreaming) return true;
      return false;
    }

    function syncToolIcons(forceRebuild) {
      if (!doc?.querySelectorAll) return;
      const streaming = Boolean(doc.querySelector?.(STREAM_ANY_SEL));

      const rawRows = Array.from(doc.querySelectorAll(TOOL_SEL));
      const rows = [];
      const seen = new Set();
      for (let i = 0; i < rawRows.length; i += 1) {
        const r = rawRows[i];
        if (!r || seen.has(r) || r.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        if (r.closest?.('[data-testid="overview-panel"], [data-testid="step-plan"]')) continue;
        if (r.matches?.('[data-testid="worked-for-collapsible"], [data-testid="thinking-collapsible-trigger"], [data-testid="step-plan-item"], [data-testid="subagent-node"]')) continue;
        if (r.getAttribute?.('data-ag-br-swarm-glyph') === '1' || mods.swarmGlyphs?.isSubagentLaunchRow?.(r)) continue;
        seen.add(r);
        rows.push(r);
      }

      const alive = new Set(rows);
      for (const row of Array.from(toolIcons.keys())) {
        if (!alive.has(row) || row.isConnected === false || forceRebuild) unmountToolIcon(row);
      }

      const byGroup = new Map();
      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        if (row.getAttribute?.(TOOL_CAP_ATTR) !== '1') row.setAttribute(TOOL_CAP_ATTR, '1');
        const grpKey = row.parentNode?.parentNode || row.parentNode || doc.body;
        if (!byGroup.has(grpKey)) byGroup.set(grpKey, []);
        byGroup.get(grpKey).push(row);

        if (toolIcons.has(row)) {
          hideLeadingNativeSvg(row);
          const rec = toolIcons.get(row);
          if (rec?.wrap && rec.wrap.parentNode === row && row.firstChild !== rec.wrap) {
            row.insertBefore(rec.wrap, row.firstChild);
          }
          continue;
        }
        const kind = classifyToolKind(row);
        const iconEl = buildFineToolIconSvg(doc, kind);
        tagKitSvgs(iconEl);
        hideLeadingNativeSvg(row);
        const wrap = doc.createElement('span');
        wrap.className = 'ag-br-tool-icon';
        wrap.setAttribute(OWNED_ATTR, '1');
        wrap.setAttribute('data-tool-kind', kind);
        wrap.setAttribute('aria-hidden', 'true');
        wrap.appendChild(iconEl);
        if (row.firstChild) row.insertBefore(wrap, row.firstChild);
        else row.appendChild(wrap);
        toolIcons.set(row, { wrap, kind });
      }

      /* B-P1-19: Multi-step timeline spine state (active/pending/done) + idempotent 35ms/row stagger */
      for (const list of byGroup.values()) {
        if (list.length < 2) {
          const single = list[0];
          if (single) {
            if (single.hasAttribute?.('data-ag-br-step-pos')) single.removeAttribute('data-ag-br-step-pos');
            const st = isToolRowActive(single, streaming) ? 'active' : 'done';
            if (single.getAttribute?.('data-ag-br-step-state') !== st) single.setAttribute('data-ag-br-step-state', st);
          }
          continue;
        }
        let activeIdx = -1;
        for (let i = 0; i < list.length; i += 1) {
          if (isToolRowActive(list[i], streaming && i === list.length - 1)) activeIdx = i;
        }
        for (let i = 0; i < list.length; i += 1) {
          const r = list[i];
          const pos = i === 0 ? 'first' : (i === list.length - 1 ? 'last' : 'mid');
          const st = activeIdx < 0 ? 'done' : (i === activeIdx ? 'active' : (i < activeIdx ? 'done' : 'pending'));
          if (r.getAttribute?.('data-ag-br-step-pos') !== pos) r.setAttribute('data-ag-br-step-pos', pos);
          if (r.getAttribute?.('data-ag-br-step-state') !== st) r.setAttribute('data-ag-br-step-state', st);
          const nextIdx = String(Math.min(i, 12));
          if (r.style?.getPropertyValue?.('--ag-br-trace-idx') !== nextIdx) r.style?.setProperty?.('--ag-br-trace-idx', nextIdx);
        }
      }
    }

    function buildCompletionStampSvg(variant) {
      const svg = svgNode(doc, 'svg', { class: 'ag-br-comp-stamp-svg', width: '15', height: '15', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
      const ke = root.__agPrismBorealisKitEngine;
      let cloverD = '';
      if (ke && typeof ke.getStaticShapePathD === 'function') {
        try { cloverD = ke.getStaticShapePathD('Clover4Leaf', 92); } catch {}
      }
      if (!cloverD) cloverD = 'M50,6 C68,6 72,28 50,50 C72,28 94,32 94,50 C94,68 72,72 50,50 C72,72 68,94 50,94 C32,94 28,72 50,50 C28,72 6,68 6,50 C6,32 28,28 50,50 C28,28 32,6 50,6 Z';
      const bgAttrs = { class: 'ag-br-comp-stamp-bg', d: cloverD };
      if (ke && cloverD) bgAttrs.transform = 'translate(4 4)';
      svg.appendChild(svgNode(doc, 'path', bgAttrs));
      if (variant === 'files') {
        svg.appendChild(svgNode(doc, 'path', { class: 'ag-br-comp-stamp-check', d: 'M32 52L45 64L70 37', fill: 'none', 'stroke-width': '10', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      } else {
        svg.appendChild(svgNode(doc, 'path', { class: 'ag-br-comp-stamp-star', d: 'M50 24 C50 43 57 50 76 50 C57 50 50 57 50 76 C50 57 43 50 24 50 C43 50 50 43 50 24 Z' }));
      }
      tagKitSvgs(svg);
      return svg;
    }

    function extractTurnCompletionInfo(respEl) {
      const turn = respEl?.closest?.('[data-testid="assistant-message"], [data-testid="turn-container"]') || respEl?.parentNode;
      const turnText = String(turn?.textContent || '');
      const secM = turnText.match(/(?:Thought|Worked)\s+for\s+([0-9]+(?:\.[0-9]+)?)\s*(s|m)/i) || turnText.match(/(?:\u601d\u8003|\u5de5\u4f5c)\u4e86?\s*([0-9]+(?:\.[0-9]+)?)\s*(?:\u79d2|s)/i);
      const elapsed = secM ? `${secM[1]}${secM[2] === 'm' ? 'm' : 's'}` : '';
      const diffCard = turn?.querySelector?.('[data-testid="changed-files-card"]');
      if (diffCard) {
        const rows = diffCard.querySelectorAll?.('[data-testid="changed-file-row"], button[data-diff-action="accept"]');
        const txt = String(diffCard.textContent || '');
        const addM = txt.match(/\+(\d+)/), delM = txt.match(/(?:^|\s)-(\d+)/);
        return { variant: 'files', elapsed, fileCount: rows?.length || 1, added: addM ? Number(addM[1]) : 0, removed: delM ? Number(delM[1]) : 0, card: diffCard };
      }
      const modelTrig = doc.querySelector?.('[data-testid="model-selector-trigger"]');
      const modelName = String(modelTrig?.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 26);
      return { variant: 'plain', elapsed, modelName };
    }

    function findResponseFooter(resp) {
      let cur = resp?.nextElementSibling;
      for (let hops = 0; hops < 2 && cur; hops += 1) {
        if (cur.matches?.('[data-testid="user-input-step"], [data-testid="agent-input-box"]')) return null;
        const txt = String(cur.textContent || '').trim();
        if (SUBAGENT_BAR_RE.test(txt) && !cur.matches?.('[data-testid="cascade-system-message-toolbar"]')) {
          cur.setAttribute('data-ag-br-subagent-bar', '1');
          cur = cur.nextElementSibling;
          continue;
        }
        const btns = cur.querySelectorAll?.('button:not([data-ag-prism-theme-pack-owned="1"])');
        if (btns && btns.length >= 1 && btns.length <= 7) {
          if (cur.getAttribute?.(MSG_FOOTER_ATTR) === '1' || cur.matches?.('[data-testid="cascade-system-message-toolbar"]') || txt.length < 64) {
            return cur;
          }
        }
        cur = cur.nextElementSibling;
      }
      return null;
    }

    function syncMessageFooters() {
      if (!doc?.querySelectorAll) return;
      const streaming = Boolean(doc.querySelector?.(STREAM_ANY_SEL));
      const responses = Array.from(doc.querySelectorAll('[data-testid="conversation-view"] [data-testid="planner-response-text"], [data-testid="conversation-view"] [data-testid="agent-response"]'));
      for (const [sib, badge] of Array.from(completionBadges.entries())) {
        if (!sib || sib.isConnected === false) {
          try { badge?.remove?.(); } catch {}
          completionBadges.delete(sib);
        }
      }
      for (let i = 0; i < responses.length; i += 1) {
        const resp = responses[i];
        const sib = findResponseFooter(resp);
        if (!sib) continue;
        if (sib.getAttribute?.(MSG_FOOTER_ATTR) !== '1') {
          sib.setAttribute(MSG_FOOTER_ATTR, '1');
          markedFooters.add(sib);
        }
        const kids = sib.children || [];
        for (let k = 0; k < kids.length; k += 1) {
          const ch = kids[k];
          if (ch.getAttribute?.(OWNED_ATTR) === '1') continue;
          if (SUBAGENT_BAR_RE.test(String(ch.textContent || ''))) ch.setAttribute('data-ag-br-subagent-bar', '1');
        }
        if (streaming && i === responses.length - 1) continue;
        if (completionBadges.has(sib)) continue;

        const info = extractTurnCompletionInfo(resp);
        const isFiles = info.variant === 'files';
        const badge = doc.createElement(isFiles ? 'button' : 'div');
        if (isFiles) badge.type = 'button';
        badge.className = 'ag-br-completion-badge';
        badge.setAttribute(OWNED_ATTR, '1'); badge.setAttribute('data-testid', 'borealis-completion-badge'); badge.setAttribute('data-variant', info.variant);
        const stamp = doc.createElement('span'); stamp.className = 'ag-br-comp-stamp'; stamp.setAttribute('aria-hidden', 'true');
        stamp.appendChild(buildCompletionStampSvg(info.variant)); badge.appendChild(stamp);
        const meta = doc.createElement('span'); meta.className = 'ag-br-comp-meta';
        if (isFiles) {
          meta.textContent = info.elapsed ? `${info.elapsed} \u00b7 ${info.fileCount} \u6587\u4ef6` : `${info.fileCount} \u6587\u4ef6\u53d8\u66f4`;
          badge.appendChild(meta);
          if (info.added > 0 || info.removed > 0) {
            const diffWrap = doc.createElement('span'); diffWrap.className = 'ag-br-comp-diff';
            const addEl = doc.createElement('span'); addEl.className = 'is-add'; addEl.textContent = `+${info.added}`;
            const delEl = doc.createElement('span'); delEl.className = 'is-del'; delEl.textContent = `-${info.removed}`;
            diffWrap.appendChild(addEl); diffWrap.appendChild(delEl); badge.appendChild(diffWrap);
          }
          const chev = doc.createElement('span'); chev.className = 'ag-br-comp-chev'; chev.setAttribute('aria-hidden', 'true'); chev.textContent = '\u203a';
          badge.appendChild(chev);
          badge.addEventListener('click', (ev) => {
            ev.preventDefault(); ev.stopPropagation();
            if (info.card && info.card.isConnected !== false) info.card.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
            else doc.querySelector?.('[data-testid="toggle-aux-sidebar"]')?.click?.();
          });
        } else {
          const parts = [info.elapsed, info.modelName].filter(Boolean);
          meta.textContent = parts.length > 0 ? parts.join(' \u00b7 ') : '\u5df2\u5b8c\u6210';
          badge.appendChild(meta);
        }
        if (!isSuspendedFn()) {
          badge.classList.add('is-entering');
          const tid = root.setTimeout?.(() => { timers.delete(tid); badge.classList.remove('is-entering'); }, 260);
          if (tid) timers.add(tid);
        }
        if (sib.firstChild) sib.insertBefore(badge, sib.firstChild); else sib.appendChild(badge);
        completionBadges.set(sib, badge);
      }
    }

    function syncFloatingToolbar() {
      if (!doc?.querySelectorAll) return;
      for (const el of Array.from(selLabels)) if (!el || el.isConnected === false) selLabels.delete(el);
      const btns = doc.querySelectorAll('[data-testid="selection-toolbar"] button, .agy-selection-toolbar button');
      for (let i = 0; i < btns.length; i += 1) {
        const b = btns[i];
        if (!b || b.querySelector?.('.ag-br-sel-label-wrap')) continue;
        const lbl = String(b.getAttribute?.('aria-label') || b.getAttribute?.('title') || '').trim();
        if (!lbl || lbl.length > 16 || String(b.textContent || '').trim().length > 0) continue;
        const wrap = doc.createElement('span'); wrap.className = 'ag-br-sel-label-wrap'; wrap.setAttribute(OWNED_ATTR, '1'); wrap.setAttribute('aria-hidden', 'true');
        const inner = doc.createElement('span'); inner.className = 'ag-br-sel-label'; inner.textContent = lbl;
        wrap.appendChild(inner); b.appendChild(wrap); selLabels.add(wrap);
      }
    }

    function sync(nextPolarity, nextSuspended) {
      if (destroyed) return;
      const norm = nextPolarity === 'light' ? 'light' : 'dark';
      const polChanged = norm !== polarity;
      polarity = norm;
      if (typeof nextSuspended === 'boolean') suspended = nextSuspended;
      if (polChanged) for (const rec of theaters.values()) if (rec.theater) try { rec.theater.setTheme?.(polarity); } catch {}
      pruneDisconnected(); syncThinkingTheaters(); syncToolIcons(polChanged); syncMessageFooters(); syncFloatingToolbar();
      if (suspended || isSuspendedFn()) stopRaf();
    }

    function setSuspended(flag) {
      const next = Boolean(flag);
      if (next === suspended) return;
      suspended = next;
      if (suspended) stopRaf(); else { syncThinkingTheaters(); syncMessageFooters(); ensureSharedRaf(); }
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true; stopRaf(); disconnectTextObs();
      for (const tid of timers) root.clearTimeout?.(tid);
      timers.clear();
      for (const hostEl of Array.from(theaters.keys())) unmountTheater(hostEl);
      for (const row of Array.from(toolIcons.keys())) unmountToolIcon(row);
      for (const badge of completionBadges.values()) { try { badge?.remove?.(); } catch {} }
      completionBadges.clear();
      for (const wrap of selLabels) { try { wrap?.remove?.(); } catch {} }
      selLabels.clear();
      for (const el of markedFooters) { try { el?.removeAttribute?.(MSG_FOOTER_ATTR); } catch {} }
      markedFooters.clear();
      doc?.querySelectorAll?.('[data-ag-br-subagent-bar="1"]')?.forEach?.((n) => { try { n.removeAttribute('data-ag-br-subagent-bar'); } catch {} });
      for (const svg of hiddenSvgs) { try { svg?.removeAttribute?.(HIDDEN_ICON_ATTR); svg?.style?.removeProperty?.('display'); svg?.style?.removeProperty?.('visibility'); } catch {} }
      hiddenSvgs.clear();
    }

    return {
      sync,
      setSuspended,
      destroy,
      getDebugState: () => {
        let liveTheaterCount = 0;
        for (const rec of theaters.values()) if (rec.theater) liveTheaterCount += 1;
        return { polarity, suspended, thinkingTheaterCount: theaters.size, liveTheaterCount, toolIconCount: toolIcons.size, rafActive: Boolean(rafId) };
      },
    };
  }

  mods.createConversationFxController = createConversationFxController;
})(typeof window !== 'undefined' ? window : globalThis);
