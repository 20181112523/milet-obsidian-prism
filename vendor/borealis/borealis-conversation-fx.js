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
    if (kind === 'terminal-run') {
      svg.appendChild(svgNode(doc, 'rect', { x: '2', y: '2.8', width: '12', height: '10.4', rx: '2.4' }));
      svg.appendChild(svgNode(doc, 'path', { d: 'M5 6.4 L7 8.1 L5 9.8 M8.4 9.8 H11' }));
    } else if (kind === 'web-research') {
      svg.appendChild(svgNode(doc, 'circle', { cx: '7.2', cy: '7.2', r: '4.2' }));
      svg.appendChild(svgNode(doc, 'path', { d: 'M10.4 10.4 L13.4 13.4' }));
    } else if (kind === 'code-edit') {
      svg.appendChild(svgNode(doc, 'path', { d: 'M4.2 2.4 H9.2 L12.2 5.4 V13.6 H4.2 Z' }));
      svg.appendChild(svgNode(doc, 'path', { d: 'M9 2.5 V5.5 H12 M6.2 8.4 H10 M6.2 10.8 H8.8' }));
    } else if (kind === 'approval-confirmed') {
      svg.appendChild(svgNode(doc, 'circle', { cx: '8', cy: '8', r: '5.5' }));
      svg.appendChild(svgNode(doc, 'path', { d: 'M5.6 8.1 L7.3 9.8 L10.6 6.3' }));
    } else {
      /* Generic delicate fine-stroke utility glyph for unmatched rows (wait/cron/swarm/step) */
      svg.appendChild(svgNode(doc, 'rect', { x: '2.6', y: '3.2', width: '10.8', height: '9.6', rx: '2.4' }));
      svg.appendChild(svgNode(doc, 'path', { d: 'M5.4 6.6 H10.6 M5.4 9.4 H8.6' }));
    }
    return svg;
  }

  const THINK_SEL = [
    '[data-testid="conversation-view"] [data-testid="worked-for-collapsible"]',
    '[data-testid="conversation-view"] [data-testid="thinking-collapsible-trigger"]',
  ].join(', ');

  /* Real Antigravity 2.41.1 + offline replica tool call / command / task rows */
  const TOOL_SEL = [
    '[data-testid="conversation-view"] [data-testid="tool-call-row"]',
    '[data-testid="conversation-view"] [data-testid="tool-group-collapsible"]',
    '[data-testid="conversation-view"] [data-testid="running-row"]',
    '[data-testid="conversation-view"] [data-testid="background-task-row"]',
    '[data-testid="conversation-view"] [data-testid="step-plan-item"]',
    '[data-testid="conversation-view"] [data-testid="tool-group-collapsible"] + div > div[aria-expanded]',
    '[data-testid="conversation-view"] [data-testid="tool-group-collapsible"] + div button[aria-expanded]:not([data-testid])',
    '[data-testid="conversation-view"] [data-testid="worked-for-collapsible"] + div button[aria-expanded]:not([data-testid])',
  ].join(', ');

  const DONE_THINK_TEXT_RE = /^(?:worked|thought)\s+for\s+\d|^(?:已思考|已工作|已探索|已检查|已读取)\s*\d*/i;
  const LIVE_THINK_TEXT_RE = /\b(?:thinking|working|exploring|searching|analyzing|planning|running)\b|正在思考|思考中|正在探索|运行中/i;
  const CHEVRON_CLASS_RE = /chevron|caret|arrow-down|arrow-right/i;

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
    /* Check if SVG sits after the primary text node (trailing disclosure chevron) */
    if (container && typeof container.compareDocumentPosition === 'function' && container.firstChild) {
      const text = String(container.textContent || '').trim();
      if (text.length > 0 && svg === container.lastElementChild) return true;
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
    const hiddenSvgs = new Set();
    const markedFooters = new Set();
    let textObs = null;
    let textObsRoot = null;
    let textSyncTimer = 0;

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
      for (const el of Array.from(markedFooters)) {
        if (!el || el.isConnected === false) markedFooters.delete(el);
      }
      for (const svg of Array.from(hiddenSvgs)) {
        if (!svg || svg.isConnected === false) hiddenSvgs.delete(svg);
      }
    }

    function hideLeadingNativeSvg(container) {
      if (!container || typeof container.querySelectorAll !== 'function') return;
      const all = container.querySelectorAll('svg');
      const nativeSvgs = [];
      for (let i = 0; i < all.length; i += 1) {
        const s = all[i];
        if (s.getAttribute(KIT_SVG_ATTR) === '1') continue;
        if (s.closest && s.closest(`[${OWNED_ATTR}="1"]`)) continue;
        nativeSvgs.push(s);
      }
      if (nativeSvgs.length === 0) return;

      /* Preserve trailing disclosure chevron; hide any leading/spark/cog non-chevron icon */
      const last = nativeSvgs[nativeSvgs.length - 1];
      const keepLast = isLikelyChevronSvg(last, container);
      if (nativeSvgs.length === 1 && keepLast) return;
      const limit = keepLast ? nativeSvgs.length - 1 : nativeSvgs.length;
      for (let i = 0; i < limit; i += 1) {
        const svg = nativeSvgs[i];
        if (isLikelyChevronSvg(svg, container)) continue;
        if (svg.getAttribute(HIDDEN_ICON_ATTR) !== '1') svg.setAttribute(HIDDEN_ICON_ATTR, '1');
        try {
          svg.style?.setProperty?.('display', 'none', 'important');
          svg.style?.setProperty?.('visibility', 'hidden', 'important');
        } catch {}
        hiddenSvgs.add(svg);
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
        const ph = rec.theater.getPhase?.();
        if (ph === 'thinking' || ph === 'settling') return true;
      }
      return false;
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
        for (const rec of theaters.values()) {
          const ph = rec.theater.getPhase?.();
          if (ph === 'thinking' || ph === 'settling') {
            try { rec.theater.tick(ts, dt, false); } catch {}
            const nextPh = rec.theater.getPhase?.() || 'done';
            rec.prefixWrap.setAttribute('data-phase', nextPh);
            if (rec.wavyRail) rec.wavyRail.setAttribute('data-active', nextPh === 'done' ? 'false' : 'true');
            if (nextPh === 'thinking' || nextPh === 'settling') stillRunning = true;
          }
        }
        if (stillRunning) rafId = root.requestAnimationFrame(step);
        else lastTickMs = 0;
      };
      rafId = root.requestAnimationFrame(step);
    }

    function unmountTheater(hostEl) {
      const rec = theaters.get(hostEl);
      if (!rec) return;
      try { hostEl.removeAttribute?.('data-ag-br-thinking-live'); } catch {}
      try { rec.theater?.destroy?.(); } catch {}
      try { rec.prefixWrap?.remove?.(); } catch {}
      try { rec.wavyRail?.remove?.(); } catch {}
      theaters.delete(hostEl);
    }

    function syncThinkingTheaters() {
      const fluidEng = root.__agPrismBorealisFluidEngine;
      if (!fluidEng || typeof fluidEng.createThinkingTheater !== 'function' || !doc?.querySelectorAll) return;

      const streaming = Boolean(doc.querySelector('[data-testid="input-cancel-button"]'));
      const rawNodes = Array.from(doc.querySelectorAll(THINK_SEL));
      const targets = [];
      for (let i = 0; i < rawNodes.length; i += 1) {
        const el = rawNodes[i];
        if (!el || el.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        if (el.getAttribute?.('data-testid') === 'worked-for-collapsible' &&
            el.querySelector?.('[data-testid="thinking-collapsible-trigger"]')) {
          continue;
        }
        targets.push(el);
      }

      const alive = new Set(targets);
      for (const hostEl of Array.from(theaters.keys())) {
        if (!alive.has(hostEl) || hostEl.isConnected === false) unmountTheater(hostEl);
      }

      for (let i = 0; i < targets.length; i += 1) {
        const hostEl = targets[i];
        const isLive = resolveThinkingLiveState(hostEl, i, targets.length, streaming);
        if (isLive) hostEl.setAttribute('data-ag-br-thinking-live', '1');
        else hostEl.removeAttribute('data-ag-br-thinking-live');

        let rec = theaters.get(hostEl);
        if (!rec) {
          let theater;
          try {
            theater = fluidEng.createThinkingTheater({
              theme: polarity,
              initialPhase: isLive ? 'thinking' : 'done',
              showReplayButton: false,
              expandable: false,
              demoLocked: false,
              thinkingDurationMs: 600000,
              getDoneLabel: () => ({ primary: '' }),
            });
          } catch {
            continue;
          }
          const prefixSlot = theater.headRow?.querySelector?.('.v4-thinking-prefix');
          if (!prefixSlot) {
            try { theater.destroy?.(); } catch {}
            continue;
          }
          const doneLayer = prefixSlot.querySelector?.('.v4-done-mark-layer');
          if (doneLayer) {
            const starFlower = buildDoneStarFlowerSvg(doc);
            if (typeof doneLayer.replaceChildren === 'function') doneLayer.replaceChildren(starFlower);
            else {
              while (doneLayer.firstChild) doneLayer.removeChild(doneLayer.firstChild);
              doneLayer.appendChild(starFlower);
            }
          }
          const prefixWrap = doc.createElement('span');
          prefixWrap.className = 'ag-br-think-prefix-wrap';
          prefixWrap.setAttribute(OWNED_ATTR, '1');
          prefixWrap.setAttribute('data-testid', 'borealis-thinking-core');
          prefixWrap.setAttribute('data-phase', isLive ? 'thinking' : 'done');
          prefixWrap.setAttribute('aria-hidden', 'true');
          tagKitSvgs(prefixSlot);
          prefixWrap.appendChild(prefixSlot);

          const wavyRail = theater.wavyRail;
          if (wavyRail) {
            wavyRail.setAttribute(OWNED_ATTR, '1');
            wavyRail.setAttribute('data-testid', 'borealis-thinking-wavy');
            wavyRail.setAttribute('data-active', isLive ? 'true' : 'false');
            tagKitSvgs(wavyRail);
          }

          hideLeadingNativeSvg(hostEl);
          /* Always prepend to leading edge so core never jumps right of label */
          if (hostEl.firstChild) hostEl.insertBefore(prefixWrap, hostEl.firstChild);
          else hostEl.appendChild(prefixWrap);

          if (wavyRail && hostEl.parentNode) {
            hostEl.parentNode.insertBefore(wavyRail, hostEl.nextSibling || null);
          }

          rec = { theater, prefixWrap, wavyRail, wasLive: isLive };
          theaters.set(hostEl, rec);
        } else {
          hideLeadingNativeSvg(hostEl);
          if (rec.prefixWrap.parentNode === hostEl && hostEl.firstChild !== rec.prefixWrap) {
            hostEl.insertBefore(rec.prefixWrap, hostEl.firstChild);
          }
          const curPh = rec.theater.getPhase?.() || 'done';
          if (isLive && !rec.wasLive) {
            try { rec.theater.replay?.(600000); } catch {}
          } else if (!isLive && (rec.wasLive || curPh === 'thinking')) {
            try { rec.theater.finishNow?.(); } catch {}
          }
          rec.wasLive = isLive;
          const nowPh = rec.theater.getPhase?.() || 'done';
          rec.prefixWrap.setAttribute('data-phase', nowPh);
          if (rec.wavyRail) rec.wavyRail.setAttribute('data-active', nowPh === 'done' ? 'false' : 'true');
        }
      }

      if (hasActiveTheater()) { ensureSharedRaf(); ensureTextObs(); }
      else { stopRaf(); disconnectTextObs(); }
    }

    function unmountToolIcon(row) {
      const rec = toolIcons.get(row);
      if (!rec) return;
      try { row.removeAttribute?.(TOOL_CAP_ATTR); } catch {}
      try { rec.wrap?.remove?.(); } catch {}
      toolIcons.delete(row);
    }

    function syncToolIcons(forceRebuild) {
      if (!doc?.querySelectorAll) return;

      const rawRows = Array.from(doc.querySelectorAll(TOOL_SEL));
      const rows = [];
      const seen = new Set();
      for (let i = 0; i < rawRows.length; i += 1) {
        const r = rawRows[i];
        if (!r || seen.has(r) || r.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        if (r.closest?.('[data-testid="overview-panel"]')) continue;
        if (r.matches?.('[data-testid="worked-for-collapsible"], [data-testid="thinking-collapsible-trigger"]')) continue;
        seen.add(r);
        rows.push(r);
      }

      const alive = new Set(rows);
      for (const row of Array.from(toolIcons.keys())) {
        if (!alive.has(row) || row.isConnected === false || forceRebuild) unmountToolIcon(row);
      }

      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        row.setAttribute(TOOL_CAP_ATTR, '1');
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
    }

    function syncMessageFooters() {
      if (!doc?.querySelectorAll) return;
      const responses = doc.querySelectorAll('[data-testid="conversation-view"] :is([data-testid="planner-response-text"], [data-testid="agent-response"])');
      for (let i = 0; i < responses.length; i += 1) {
        const sib = responses[i]?.nextElementSibling;
        if (!sib || sib.getAttribute?.(MSG_FOOTER_ATTR) === '1') continue;
        if (sib.matches?.('[data-testid="user-input-step"], [data-testid="agent-input-box"]')) continue;
        const btns = sib.querySelectorAll?.('button');
        if (btns && btns.length >= 1 && btns.length <= 6 && String(sib.textContent || '').trim().length < 48) {
          sib.setAttribute(MSG_FOOTER_ATTR, '1');
          markedFooters.add(sib);
        }
      }
    }

    function sync(nextPolarity, nextSuspended) {
      if (destroyed) return;
      const norm = nextPolarity === 'light' ? 'light' : 'dark';
      const polChanged = norm !== polarity;
      polarity = norm;
      if (typeof nextSuspended === 'boolean') suspended = nextSuspended;

      if (polChanged) {
        for (const rec of theaters.values()) {
          try { rec.theater.setTheme?.(polarity); } catch {}
        }
      }
      pruneDisconnected();
      syncThinkingTheaters();
      syncToolIcons(polChanged);
      syncMessageFooters();
      if (suspended || isSuspendedFn()) stopRaf();
    }

    function setSuspended(flag) {
      const next = Boolean(flag);
      if (next === suspended) return;
      suspended = next;
      if (suspended) stopRaf();
      else ensureSharedRaf();
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      stopRaf();
      disconnectTextObs();
      for (const hostEl of Array.from(theaters.keys())) unmountTheater(hostEl);
      for (const row of Array.from(toolIcons.keys())) unmountToolIcon(row);
      for (const el of markedFooters) {
        try { el?.removeAttribute?.(MSG_FOOTER_ATTR); } catch {}
      }
      markedFooters.clear();
      for (const svg of hiddenSvgs) {
        try {
          svg?.removeAttribute?.(HIDDEN_ICON_ATTR);
          svg?.style?.removeProperty?.('display');
          svg?.style?.removeProperty?.('visibility');
        } catch {}
      }
      hiddenSvgs.clear();
    }

    return {
      sync,
      setSuspended,
      destroy,
      getDebugState: () => ({
        polarity,
        suspended,
        thinkingTheaterCount: theaters.size,
        toolIconCount: toolIcons.size,
        rafActive: Boolean(rafId),
      }),
    };
  }

  mods.createConversationFxController = createConversationFxController;
})(typeof window !== 'undefined' ? window : globalThis);
