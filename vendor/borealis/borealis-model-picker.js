(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const EFFORT_ORDER = ['low', 'medium', 'high', 'xhigh'];
  const EFFORT_LABELS = { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra' };

  const POOL_META = {
    gemini: { title: 'Gemini 池', quota: '5h 78% · 周 92%', pct: 78, tone: 'cobalt' },
    partner: { title: 'Claude / GPT 池', quota: '5h 91%', pct: 91, tone: 'sage' },
  };

  const FALLBACK_CATALOG = [
    { id: 'orchestrator', pool: 'gemini', icon: 'orch', name: 'Orchestrator', tag: '自动调度', efforts: ['low', 'medium', 'high'], labels: { low: 'Orchestrator (Gemini 4 Neon Low)', medium: 'Orchestrator (Gemini 4 Neon Medium)', high: 'Orchestrator (Gemini 4 Neon High)' } },
    { id: 'gemini-4-neon', pool: 'gemini', icon: 'gemini', name: 'Gemini 4 Neon', efforts: ['low', 'medium', 'high', 'xhigh'], labels: { low: 'Gemini 4 Neon (Low)', medium: 'Gemini 4 Neon (Medium)', high: 'Gemini 4 Neon (High)', xhigh: 'Gemini 4 Neon (Extra)' } },
    { id: 'gemini-4-hydrogen', pool: 'gemini', icon: 'gemini', name: 'Gemini 4 Hydrogen', efforts: ['low', 'medium', 'high', 'xhigh'], labels: { low: 'Gemini 4 Hydrogen (Low)', medium: 'Gemini 4 Hydrogen (Medium)', high: 'Gemini 4 Hydrogen (High)', xhigh: 'Gemini 4 Hydrogen (Extra)' } },
    { id: 'gemini-4-carbon', pool: 'gemini', icon: 'gemini', name: 'Gemini 4 Carbon', efforts: ['low', 'medium', 'high'], labels: { low: 'Gemini 4 Carbon (Low)', medium: 'Gemini 4 Carbon (Medium)', high: 'Gemini 4 Carbon (High)' } },
    { id: 'gemini-3-8-flash', pool: 'gemini', icon: 'gemini', name: 'Gemini 3.8 Flash', efforts: ['low', 'medium', 'high'], labels: { low: 'Gemini 3.8 Flash (Low)', medium: 'Gemini 3.8 Flash (Medium)', high: 'Gemini 3.8 Flash (High)' } },
    { id: 'claude-opus-4-6', pool: 'partner', icon: 'claude', name: 'Claude Opus 4.6', efforts: ['medium', 'high'], labels: { medium: 'Claude Opus 4.6 (Medium)', high: 'Claude Opus 4.6 (High)' } },
    { id: 'gpt-oss-120b', pool: 'partner', icon: 'gpt', name: 'GPT-OSS 120B', tag: '标准', efforts: [], fixedLabel: 'GPT-OSS 120B (Medium)', labels: { medium: 'GPT-OSS 120B (Medium)' } },
  ];

  function classifyModelMeta(name, isOrch) {
    const low = String(name || '').toLowerCase();
    if (isOrch || low.includes('orchestrator')) return { pool: 'gemini', icon: 'orch' };
    if (low.includes('claude')) return { pool: 'partner', icon: 'claude' };
    if (low.includes('gpt') || low.includes('codex')) return { pool: 'partner', icon: 'gpt' };
    return { pool: 'gemini', icon: 'gemini' };
  }

  function svgEl(doc, tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  function buildModelIcon(doc, kind) {
    const svg = svgEl(doc, 'svg', {
      class: 'ag-br-mp-icon',
      viewBox: '0 0 16 16',
      width: '14',
      height: '14',
      fill: 'none',
      'aria-hidden': 'true',
    });
    if (kind === 'orch') {
      const pts = [[4.5, 4.5], [11.5, 4.5], [4.5, 11.5], [11.5, 11.5]];
      for (const [cx, cy] of pts) {
        svg.appendChild(svgEl(doc, 'circle', { cx, cy, r: '1.9', stroke: 'currentColor', 'stroke-width': '1.3' }));
      }
    } else if (kind === 'claude') {
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 4;
        const dx = Math.cos(a) * 5.2;
        const dy = Math.sin(a) * 5.2;
        svg.appendChild(svgEl(doc, 'line', {
          x1: (8 - dx).toFixed(1), y1: (8 - dy).toFixed(1),
          x2: (8 + dx).toFixed(1), y2: (8 + dy).toFixed(1),
          stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round',
        }));
      }
    } else if (kind === 'gpt') {
      svg.appendChild(svgEl(doc, 'circle', { cx: '8', cy: '8', r: '5.2', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-dasharray': '2.6 1.5' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: '8', cy: '8', r: '2.1', stroke: 'currentColor', 'stroke-width': '1.3' }));
    } else {
      svg.appendChild(svgEl(doc, 'path', {
        d: 'M8 1.6L9.7 6.3L14.4 8L9.7 9.7L8 14.4L6.3 9.7L1.6 8L6.3 6.3Z',
        fill: 'currentColor',
      }));
    }
    return svg;
  }

  function buildLockIcon(doc) {
    const svg = svgEl(doc, 'svg', { viewBox: '0 0 16 16', width: '12', height: '12', fill: 'none', 'aria-hidden': 'true' });
    svg.appendChild(svgEl(doc, 'rect', { x: '3.2', y: '7', width: '9.6', height: '6.8', rx: '2', stroke: 'currentColor', 'stroke-width': '1.35' }));
    svg.appendChild(svgEl(doc, 'path', { d: 'M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7', stroke: 'currentColor', 'stroke-width': '1.35', 'stroke-linecap': 'round' }));
    return svg;
  }

  function findFiber(node) {
    if (!node || typeof node !== 'object') return null;
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i += 1) {
      if (keys[i].startsWith('__reactFiber$') || keys[i].startsWith('__reactProps$')) return node[keys[i]];
    }
    return null;
  }

  function probeHostModelBridge(doc) {
    const panel = doc.querySelector?.('[data-testid="model-selector-panel"]');
    let fiber = findFiber(panel);
    let foundSet = null;
    let foundIndex = null;
    let foundOrch = null;
    let convId = '';
    for (let depth = 0; fiber && depth < 14; depth += 1) {
      const props = fiber.memoizedProps || {};
      const val = props.value || {};
      if (!convId && props.conversationId) convId = String(props.conversationId);
      if (!foundSet && typeof val.setModelConfigByLabelForConversation === 'function') {
        foundSet = (lbl) => val.setModelConfigByLabelForConversation(convId, lbl);
      }
      if (!foundSet && typeof props.setSelectedModel === 'function') {
        foundSet = (lbl) => props.setSelectedModel(lbl);
      }
      if (!foundIndex && val.effortIndex && typeof val.effortIndex.forEach === 'function') foundIndex = val.effortIndex;
      if (!foundOrch && val.orchestratorPlannerIndex && typeof val.orchestratorPlannerIndex.forEach === 'function') foundOrch = val.orchestratorPlannerIndex;
      fiber = fiber.return || null;
    }
    if (!foundSet && !foundIndex) return null;

    const catalog = [];
    const seen = new Set();
    const pushGroup = (name, arr, isOrch) => {
      if (!Array.isArray(arr) || arr.length === 0) return;
      const key = String(name || '').trim();
      if (!key || seen.has(key)) return;
      seen.add(key);
      const labels = {};
      const efforts = [];
      for (const opt of arr) {
        const ef = String(opt?.effort || '').toLowerCase();
        if (ef && opt?.label && !labels[ef]) {
          labels[ef] = String(opt.label);
          if (EFFORT_ORDER.includes(ef)) efforts.push(ef);
        }
      }
      const meta = classifyModelMeta(key, isOrch);
      catalog.push({
        id: key.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        pool: meta.pool,
        icon: meta.icon,
        name: key,
        tag: isOrch ? '自动调度' : (efforts.length <= 1 ? '标准' : ''),
        efforts: efforts.length > 1 ? efforts : [],
        fixedLabel: arr[0]?.label ? String(arr[0].label) : key,
        labels,
      });
    };
    if (foundOrch) foundOrch.forEach((arr, k) => { if (!String(k).includes('(')) pushGroup(k, arr, true); });
    if (foundIndex) foundIndex.forEach((arr, k) => { if (!String(k).includes('(')) pushGroup(k, arr, false); });
    return { setLabel: foundSet, catalog: catalog.length > 0 ? catalog : null };
  }

  function parseTriggerText(trigger) {
    const raw = String(trigger?.textContent || '').replace(/\s+/g, ' ').trim();
    const m = raw.match(/\(([^)]+)\)/);
    let effort = 'high';
    if (m) {
      const low = m[1].toLowerCase();
      if (low.includes('xhigh') || low.includes('extra')) effort = 'xhigh';
      else if (low.includes('high')) effort = 'high';
      else if (low.includes('medium')) effort = 'medium';
      else if (low.includes('low')) effort = 'low';
    }
    return { raw, effort };
  }

  function createModelPickerController() {
    const doc = root.document;
    let portal = null;
    let activeTrigger = null;
    let open = false;
    let catalog = FALLBACK_CATALOG;
    let selectedModelIdx = 0;
    let selectedEffort = 'high';
    let kbdFocusIdx = -1;
    let hostSetter = null;
    let passthroughOnce = false;
    let destroyed = false;

    function clearNeighborPush() {
      if (!portal) return;
      portal.querySelectorAll('.ag-br-mp-effort-seg').forEach((seg) => {
        seg.removeAttribute('data-push');
        seg.removeAttribute('data-pressing');
      });
    }

    function applyNeighborPush(idx) {
      if (!portal) return;
      const segs = Array.from(portal.querySelectorAll('.ag-br-mp-effort-seg'));
      segs.forEach((seg, i) => {
        seg.removeAttribute('data-push');
        seg.removeAttribute('data-pressing');
        if (i === idx) seg.setAttribute('data-pressing', 'true');
        else if (i === idx - 1) seg.setAttribute('data-push', 'left');
        else if (i === idx + 1) seg.setAttribute('data-push', 'right');
      });
    }

    function writeBackToHost(model, effort) {
      const label = (model.labels && model.labels[effort]) || model.fixedLabel || model.name;
      try {
        if (typeof hostSetter === 'function') {
          hostSetter(label);
        } else {
          const nativePick = doc.querySelector?.(`[data-model-pick="${label.replace(/"/g, '\\"')}"]`);
          if (nativePick) nativePick.click();
        }
      } catch {}
      if (activeTrigger) {
        const lblSpan = activeTrigger.querySelector?.('#ag-model-trigger-label') || activeTrigger.querySelector?.('span');
        if (lblSpan) lblSpan.textContent = label;
      }
    }

    function positionPortal() {
      if (!portal || !activeTrigger) return;
      const r = activeTrigger.getBoundingClientRect();
      const composerHost = activeTrigger.closest?.('.surface-composer-card, .surface-composer, [data-testid="agent-input-box"]');
      const anchorTop = composerHost ? composerHost.getBoundingClientRect().top : r.top;
      const vw = Number(root.innerWidth) || 1280;
      const vh = Number(root.innerHeight) || 720;
      const pw = Math.min(326, vw - 24);
      const left = Math.max(12, Math.min(vw - pw - 12, r.left));
      const bottom = Math.max(16, vh - anchorTop + 8);
      portal.style.left = `${Math.round(left)}px`;
      portal.style.bottom = `${Math.round(bottom)}px`;
    }

    /* V6.13 HoverSteady=true: Mercury slider stays rock-steady on selectedModelIdx ONLY */
    function syncMercuryPill() {
      if (!portal) return;
      const mercury = portal.querySelector('.ag-br-mp-mercury');
      const target = portal.querySelector('.ag-br-mp-row[aria-selected="true"]');
      if (!mercury || !target) return;
      const topOffset = target.offsetTop || 8;
      const h = target.offsetHeight || 34;
      mercury.style.transform = `translateY(${Math.max(0, topOffset - 8)}px)`;
      mercury.style.height = `${h}px`;
    }

    function appendPoolHeader(parent, poolKey, addSpacer) {
      const meta = POOL_META[poolKey] || POOL_META.gemini;
      const head = doc.createElement('div');
      head.className = addSpacer ? 'ag-br-mp-pool-head is-spaced' : 'ag-br-mp-pool-head';
      const title = doc.createElement('span');
      title.className = 'ag-br-mp-pool-title';
      title.textContent = meta.title;
      const right = doc.createElement('span');
      right.className = 'ag-br-mp-pool-quota';
      const qTxt = doc.createElement('span');
      qTxt.textContent = meta.quota;
      const track = doc.createElement('span');
      track.className = 'ag-br-mp-pool-bar';
      const fill = doc.createElement('span');
      fill.className = `ag-br-mp-pool-fill is-${meta.tone}`;
      fill.style.width = `${meta.pct}%`;
      track.appendChild(fill);
      right.appendChild(qTxt);
      right.appendChild(track);
      head.appendChild(title);
      head.appendChild(right);
      parent.appendChild(head);
    }

    function renderPortal() {
      if (!portal) return;
      portal.replaceChildren();
      const topSheet = doc.createElement('div');
      topSheet.className = 'ag-br-mp-sheet-top';
      topSheet.setAttribute('role', 'listbox');
      topSheet.setAttribute('aria-label', 'Borealis Model Picker');

      const mercury = doc.createElement('div');
      mercury.className = 'ag-br-mp-mercury';
      topSheet.appendChild(mercury);

      let lastPool = '';
      catalog.forEach((m, idx) => {
        const poolKey = m.pool || 'gemini';
        if (poolKey !== lastPool) {
          appendPoolHeader(topSheet, poolKey, lastPool !== '');
          lastPool = poolKey;
        }
        const row = doc.createElement('button');
        row.type = 'button';
        row.className = 'ag-br-mp-row';
        row.setAttribute('role', 'option');
        row.setAttribute('data-model-id', m.id);
        row.setAttribute('aria-selected', String(idx === selectedModelIdx));
        if (idx === kbdFocusIdx && kbdFocusIdx !== selectedModelIdx) row.setAttribute('data-kbd-focus', 'true');

        const leftWrap = doc.createElement('span');
        leftWrap.className = 'ag-br-mp-row-left';
        leftWrap.appendChild(buildModelIcon(doc, m.icon || 'gemini'));
        const nameSpan = doc.createElement('span');
        nameSpan.textContent = m.name;
        leftWrap.appendChild(nameSpan);
        row.appendChild(leftWrap);

        const rightSpan = doc.createElement('span');
        rightSpan.className = idx === selectedModelIdx ? 'ag-br-mp-check' : 'ag-br-mp-tag';
        rightSpan.textContent = idx === selectedModelIdx ? '✓' : (m.tag || '');
        row.appendChild(rightSpan);

        row.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          selectedModelIdx = idx;
          kbdFocusIdx = idx;
          const nextModel = catalog[selectedModelIdx];
          if (nextModel.efforts.length > 0 && !nextModel.efforts.includes(selectedEffort)) {
            selectedEffort = nextModel.efforts[nextModel.efforts.length - 1];
          }
          writeBackToHost(nextModel, selectedEffort);
          renderPortal();
        });
        topSheet.appendChild(row);
      });

      const botSheet = doc.createElement('div');
      botSheet.className = 'ag-br-mp-sheet-bot';

      const curModel = catalog[selectedModelIdx] || catalog[0];
      const head = doc.createElement('div');
      head.className = 'ag-br-mp-effort-head';
      const title = doc.createElement('span');
      title.textContent = '推理深度';
      const hint = doc.createElement('span');
      hint.textContent = curModel.efforts.length > 0 ? '← → / Tab' : '单档锁定';
      head.appendChild(title);
      head.appendChild(hint);
      botSheet.appendChild(head);

      if (curModel.efforts.length === 0) {
        const lock = doc.createElement('div');
        lock.className = 'ag-br-mp-effort-lock';
        lock.appendChild(buildLockIcon(doc));
        const lockTxt = doc.createElement('span');
        lockTxt.textContent = '固定标准推理 · 无需切档';
        lock.appendChild(lockTxt);
        botSheet.appendChild(lock);
      } else {
        const track = doc.createElement('div');
        track.className = 'ag-br-mp-effort-track';
        EFFORT_ORDER.forEach((ef, segIdx) => {
          const supported = curModel.efforts.includes(ef);
          const seg = doc.createElement('button');
          seg.type = 'button';
          seg.className = 'ag-br-mp-effort-seg';
          seg.setAttribute('data-effort', ef);
          seg.setAttribute('aria-pressed', String(supported && selectedEffort === ef));
          if (!supported) seg.disabled = true;
          seg.textContent = EFFORT_LABELS[ef];
          if (supported) {
            seg.addEventListener('pointerdown', () => applyNeighborPush(segIdx));
            seg.addEventListener('pointerleave', clearNeighborPush);
            seg.addEventListener('click', (ev) => {
              ev.preventDefault();
              ev.stopPropagation();
              clearNeighborPush();
              selectedEffort = ef;
              writeBackToHost(curModel, selectedEffort);
              renderPortal();
            });
          }
          track.appendChild(seg);
        });
        botSheet.appendChild(track);
      }

      portal.appendChild(topSheet);
      portal.appendChild(botSheet);
      positionPortal();
      if (typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(syncMercuryPill);
      } else {
        syncMercuryPill();
      }
    }

    function close(focusTrigger) {
      if (!open) return;
      open = false;
      kbdFocusIdx = -1;
      clearNeighborPush();
      portal?.remove();
      portal = null;
      if (activeTrigger) {
        activeTrigger.setAttribute('aria-expanded', 'false');
        if (focusTrigger) activeTrigger.focus?.();
      }
      activeTrigger = null;
    }

    function openForTrigger(trigger) {
      activeTrigger = trigger;
      const probed = probeHostModelBridge(doc);
      if (probed) {
        hostSetter = probed.setLabel;
        if (probed.catalog) catalog = probed.catalog;
      } else {
        hostSetter = null;
        catalog = FALLBACK_CATALOG;
      }
      const parsed = parseTriggerText(trigger);
      selectedEffort = parsed.effort;
      const lowRaw = parsed.raw.toLowerCase();
      const matched = catalog.findIndex((m) => lowRaw.includes(m.name.toLowerCase()));
      selectedModelIdx = matched >= 0 ? matched : 0;
      const cur = catalog[selectedModelIdx];
      if (cur.efforts.length > 0 && !cur.efforts.includes(selectedEffort)) {
        selectedEffort = cur.efforts[cur.efforts.length - 1];
      }
      kbdFocusIdx = selectedModelIdx;
      open = true;
      trigger.setAttribute('aria-expanded', 'true');

      portal = doc.createElement('div');
      portal.className = 'ag-br-mp-portal';
      portal.setAttribute('data-ag-prism-theme-pack-owned', '1');
      portal.setAttribute('data-testid', 'borealis-model-picker');
      portal.setAttribute('data-open', '1');
      (doc.body || doc.documentElement).appendChild(portal);
      renderPortal();
    }

    const onCaptureClick = (ev) => {
      if (destroyed) return;
      const t = ev.target;
      const trigger = t && typeof t.closest === 'function' ? t.closest('[data-testid="model-selector-trigger"]') : null;
      if (trigger) {
        if (passthroughOnce || ev.altKey || ev.shiftKey) {
          passthroughOnce = false;
          close(false);
          return;
        }
        ev.preventDefault();
        ev.stopPropagation();
        if (typeof ev.stopImmediatePropagation === 'function') ev.stopImmediatePropagation();
        if (open && activeTrigger === trigger) {
          close(false);
          return;
        }
        try {
          openForTrigger(trigger);
        } catch {
          close(false);
          passthroughOnce = true;
          trigger.click();
        }
        return;
      }
      if (open && portal && t && !portal.contains(t)) {
        close(false);
      }
    };

    const onKeyDown = (ev) => {
      if (!open || destroyed) return;
      if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        close(true);
        return;
      }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        ev.preventDefault();
        ev.stopPropagation();
        const dir = ev.key === 'ArrowDown' ? 1 : -1;
        kbdFocusIdx = (kbdFocusIdx + dir + catalog.length) % catalog.length;
        renderPortal();
        const focused = portal?.querySelector?.('[data-kbd-focus="true"]');
        focused?.scrollIntoView?.({ block: 'nearest' });
        return;
      }
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (kbdFocusIdx >= 0 && kbdFocusIdx < catalog.length) {
          ev.preventDefault();
          ev.stopPropagation();
          selectedModelIdx = kbdFocusIdx;
          const m = catalog[selectedModelIdx];
          if (m.efforts.length > 0 && !m.efforts.includes(selectedEffort)) {
            selectedEffort = m.efforts[m.efforts.length - 1];
          }
          writeBackToHost(m, selectedEffort);
          renderPortal();
        }
        return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Tab') {
        const m = catalog[selectedModelIdx];
        if (!m || m.efforts.length <= 1) return;
        ev.preventDefault();
        ev.stopPropagation();
        const dir = (ev.key === 'ArrowLeft' || (ev.key === 'Tab' && ev.shiftKey)) ? -1 : 1;
        const curIdx = Math.max(0, m.efforts.indexOf(selectedEffort));
        selectedEffort = m.efforts[(curIdx + dir + m.efforts.length) % m.efforts.length];
        writeBackToHost(m, selectedEffort);
        renderPortal();
      }
    };

    const onPointerUp = () => clearNeighborPush();
    const onResize = () => { if (open) positionPortal(); };

    doc?.addEventListener?.('click', onCaptureClick, true);
    root.addEventListener?.('keydown', onKeyDown, true);
    root.addEventListener?.('pointerup', onPointerUp);
    root.addEventListener?.('resize', onResize, { passive: true });

    return {
      isOpen: () => open,
      getDebugState: () => ({ open, selectedModelIdx, selectedEffort, kbdFocusIdx }),
      close,
      destroy() {
        destroyed = true;
        close(false);
        doc?.removeEventListener?.('click', onCaptureClick, true);
        root.removeEventListener?.('keydown', onKeyDown, true);
        root.removeEventListener?.('pointerup', onPointerUp);
        root.removeEventListener?.('resize', onResize);
      },
    };
  }

  mods.createModelPickerController = createModelPickerController;
})(typeof window !== 'undefined' ? window : globalThis);
