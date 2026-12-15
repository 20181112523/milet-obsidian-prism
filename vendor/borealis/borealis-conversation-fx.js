(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';
  const HIDDEN_ICON_ATTR = 'data-ag-br-orig-icon-hidden';
  const KIT_SVG_ATTR = 'data-ag-br-kit-svg';
  const THINK_SEL = '[data-testid="conversation-view"] [data-testid="worked-for-collapsible"], [data-testid="conversation-view"] [data-testid="thinking-collapsible-trigger"]';
  const TOOL_SEL = '[data-testid="conversation-view"] [data-testid="tool-call-row"]';

  function tagKitSvgs(node) {
    if (!node) return;
    if (String(node.tagName || '').toLowerCase() === 'svg') node.setAttribute(KIT_SVG_ATTR, '1');
    if (typeof node.querySelectorAll === 'function') {
      const svgs = node.querySelectorAll('svg');
      for (let i = 0; i < svgs.length; i += 1) svgs[i].setAttribute(KIT_SVG_ATTR, '1');
    }
  }

  function classifyToolKind(row) {
    const raw = [
      row.getAttribute?.('data-tool-name'),
      row.getAttribute?.('data-tool-kind'),
      row.getAttribute?.('aria-label'),
      String(row.textContent || '').slice(0, 120),
    ].filter(Boolean).join(' ').toLowerCase();
    if (/terminal|command|shell|bash|powershell|cmd|exec|\brun\b|npm |git /.test(raw)) return 'terminal-run';
    if (/search|web|browser|fetch|url|grep|find|read_file|list_dir|view_file/.test(raw)) return 'web-research';
    if (/approv|confirm|accept|verified|passed|complete/.test(raw)) return 'approval-confirmed';
    return 'code-edit';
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

    function hideLeadingNativeSvg(container, keepTrailingChevron) {
      if (!container || typeof container.querySelectorAll !== 'function') return null;
      const all = container.querySelectorAll('svg');
      const nativeSvgs = [];
      for (let i = 0; i < all.length; i += 1) {
        const s = all[i];
        if (s.getAttribute(KIT_SVG_ATTR) === '1') continue;
        if (s.closest && s.closest(`[${OWNED_ATTR}="1"]`)) continue;
        nativeSvgs.push(s);
      }
      if (nativeSvgs.length === 0) return null;
      const limit = keepTrailingChevron && nativeSvgs.length >= 2 ? nativeSvgs.length - 1 : 1;
      for (let i = 0; i < limit; i += 1) {
        const svg = nativeSvgs[i];
        if (svg.getAttribute(HIDDEN_ICON_ATTR) !== '1') svg.setAttribute(HIDDEN_ICON_ATTR, '1');
        try {
          svg.style?.setProperty?.('display', 'none', 'important');
          svg.style?.setProperty?.('visibility', 'hidden', 'important');
        } catch {}
        hiddenSvgs.add(svg);
      }
      return nativeSvgs[0];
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
      /* Deduplicate when worked-for-collapsible wraps thinking-collapsible-trigger */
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
        const isLive = Boolean(
          (streaming && i === targets.length - 1) ||
          hostEl.getAttribute?.('data-ag-br-thinking-live') === '1' ||
          hostEl.getAttribute?.('data-ag-cs-thought-streaming') === '1' ||
          hostEl.getAttribute?.('data-streaming') === 'true'
        );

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
            tagKitSvgs(wavyRail);
          }

          const firstHidden = hideLeadingNativeSvg(hostEl, true);
          if (firstHidden && firstHidden.parentNode === hostEl) {
            hostEl.insertBefore(prefixWrap, firstHidden);
          } else if (hostEl.firstChild) {
            hostEl.insertBefore(prefixWrap, hostEl.firstChild);
          } else {
            hostEl.appendChild(prefixWrap);
          }

          if (wavyRail && hostEl.parentNode) {
            hostEl.parentNode.insertBefore(wavyRail, hostEl.nextSibling || null);
          }

          rec = { theater, prefixWrap, wavyRail, wasLive: isLive };
          theaters.set(hostEl, rec);
        } else {
          hideLeadingNativeSvg(hostEl, true);
          const curPh = rec.theater.getPhase?.() || 'done';
          if (isLive && !rec.wasLive) {
            try { rec.theater.replay?.(600000); } catch {}
          } else if (!isLive && rec.wasLive && curPh === 'thinking') {
            try { rec.theater.finishNow?.(); } catch {}
          }
          rec.wasLive = isLive;
          rec.prefixWrap.setAttribute('data-phase', rec.theater.getPhase?.() || 'done');
        }
      }

      if (hasActiveTheater()) ensureSharedRaf();
      else stopRaf();
    }

    function unmountToolIcon(row) {
      const rec = toolIcons.get(row);
      if (!rec) return;
      try { rec.wrap?.remove?.(); } catch {}
      toolIcons.delete(row);
    }

    function syncToolIcons(forceRebuild) {
      const kit = root.__agPrismBorealisKitEngine;
      if (!kit || typeof kit.createToolIconEl !== 'function' || !doc?.querySelectorAll) return;
      if (typeof root.DOMParser !== 'function' || typeof doc.importNode !== 'function') return;

      const rows = Array.from(doc.querySelectorAll(TOOL_SEL));
      const alive = new Set(rows);
      for (const row of Array.from(toolIcons.keys())) {
        if (!alive.has(row) || row.isConnected === false || forceRebuild) unmountToolIcon(row);
      }

      for (let i = 0; i < rows.length; i += 1) {
        const row = rows[i];
        if (!row || row.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        if (toolIcons.has(row)) {
          hideLeadingNativeSvg(row, true);
          continue;
        }
        const kind = classifyToolKind(row);
        let iconEl = null;
        try {
          iconEl = kit.createToolIconEl(kind, polarity, 18, 'mono');
        } catch {
          iconEl = null;
        }
        if (!iconEl) continue;
        tagKitSvgs(iconEl);
        const firstHidden = hideLeadingNativeSvg(row, true);
        const wrap = doc.createElement('span');
        wrap.className = 'ag-br-tool-icon';
        wrap.setAttribute(OWNED_ATTR, '1');
        wrap.setAttribute('data-tool-kind', kind);
        wrap.setAttribute('aria-hidden', 'true');
        wrap.appendChild(iconEl);
        if (firstHidden && firstHidden.parentNode === row) {
          row.insertBefore(wrap, firstHidden);
        } else if (row.firstChild) {
          row.insertBefore(wrap, row.firstChild);
        } else {
          row.appendChild(wrap);
        }
        toolIcons.set(row, { wrap, kind });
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
      syncThinkingTheaters();
      syncToolIcons(polChanged);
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
      for (const hostEl of Array.from(theaters.keys())) unmountTheater(hostEl);
      for (const row of Array.from(toolIcons.keys())) unmountToolIcon(row);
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
