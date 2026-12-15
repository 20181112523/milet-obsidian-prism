(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TRIGGER_SEL = '[data-testid="model-selector-trigger"]';

  function svgEl(doc, tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  function buildModelIcon(doc, kind) {
    const svg = svgEl(doc, 'svg', {
      class: 'ag-br-mp-icon', viewBox: '0 0 16 16', width: '14', height: '14', fill: 'none', 'aria-hidden': 'true',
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
      svg.appendChild(svgEl(doc, 'path', { d: 'M8 1.6L9.7 6.3L14.4 8L9.7 9.7L8 14.4L6.3 9.7L1.6 8L6.3 6.3Z', fill: 'currentColor' }));
    }
    return svg;
  }

  function buildLockIcon(doc) {
    const svg = svgEl(doc, 'svg', { viewBox: '0 0 16 16', width: '12', height: '12', fill: 'none', 'aria-hidden': 'true' });
    svg.appendChild(svgEl(doc, 'rect', { x: '3.2', y: '7', width: '9.6', height: '6.8', rx: '2', stroke: 'currentColor', 'stroke-width': '1.35' }));
    svg.appendChild(svgEl(doc, 'path', { d: 'M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7', stroke: 'currentColor', 'stroke-width': '1.35', 'stroke-linecap': 'round' }));
    return svg;
  }

  function closeCompetingPopups(ctx) {
    try { delete root.__agPeriodicPendingOpen; } catch {}
    try { ctx?.setIsOpen?.(false); } catch {}
    try { root.__agPrismPeriodicPicker?.close?.(); } catch {}
  }

  function createModelPickerController() {
    const doc = root.document;
    const captureHost = typeof root.addEventListener === 'function' ? root : doc;
    const mf = mods.modelFiber;
    const EFFORT_ORDER = mf?.EFFORT_ORDER || ['low', 'medium', 'high', 'xhigh'];
    const EFFORT_LABELS = mf?.EFFORT_LABELS || { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra' };
    const POOL_TITLES = mf?.POOL_TITLES || {
      gemini: { title: 'Gemini 池', tone: 'cobalt' },
      partner: { title: 'Claude / GPT 池', tone: 'sage' },
      other: { title: '其他模型', tone: 'cobalt' },
    };

    const rememberedEffort = new Map();
    let portal = null;
    let dom = null;
    let activeTrigger = null;
    let hostCtx = null;
    let open = false;
    let catalog = [];
    let plannerFamilies = [];
    let selectedModelIdx = 0;
    let selectedPlannerIdx = 0;
    let selectedEffort = 'high';
    let kbdFocusIdx = -1;
    let passthroughOnce = false;
    let suppressClickUntil = 0;
    let destroyed = false;

    function getActiveEffortOwner() {
      const cur = catalog[selectedModelIdx];
      if (!cur) return null;
      if (cur.isOrchEntry && plannerFamilies.length > 0) {
        return plannerFamilies[selectedPlannerIdx] || plannerFamilies[0];
      }
      return cur;
    }

    function pickEffortForOwner(owner) {
      if (!owner || !owner.efforts || owner.efforts.length === 0) return selectedEffort;
      const saved = rememberedEffort.get(owner.id);
      if (saved && owner.efforts.includes(saved)) return saved;
      if (owner.efforts.includes(selectedEffort)) return selectedEffort;
      return owner.efforts[owner.efforts.length - 1];
    }

    function clearNeighborPush() {
      if (!dom?.effortSegs) return;
      for (let i = 0; i < dom.effortSegs.length; i += 1) {
        dom.effortSegs[i].removeAttribute('data-push');
        dom.effortSegs[i].removeAttribute('data-pressing');
      }
    }

    function applyNeighborPush(pressedSeg) {
      if (!dom?.effortSegs) return;
      clearNeighborPush();
      const visibleSegs = dom.effortSegs.filter((seg) => seg.getAttribute('data-visible') !== 'false');
      const vIdx = visibleSegs.indexOf(pressedSeg);
      if (vIdx < 0) return;
      visibleSegs[vIdx].setAttribute('data-pressing', 'true');
      if (vIdx > 0) visibleSegs[vIdx - 1].setAttribute('data-push', 'left');
      if (vIdx + 1 < visibleSegs.length) visibleSegs[vIdx + 1].setAttribute('data-push', 'right');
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

    function syncMercuryPill() {
      if (!dom?.mercury || !dom?.rows) return;
      const target = dom.rows[selectedModelIdx]?.btn;
      if (!target) return;
      const topOffset = target.offsetTop || 8;
      const h = target.offsetHeight || 34;
      dom.mercury.style.transform = `translateY(${Math.max(0, topOffset - 8)}px)`;
      dom.mercury.style.height = `${h}px`;
    }

    function syncEffortControls(owner) {
      if (!dom?.effortStage || !dom?.effortSegs) return;
      const efforts = owner?.efforts || [];
      const isLocked = efforts.length <= 1;
      dom.effortStage.setAttribute('data-locked', isLocked ? 'true' : 'false');
      dom.effortHint.textContent = isLocked ? '固定单档' : '← → / Tab';

      if (isLocked) {
        for (let i = 0; i < dom.effortSegs.length; i += 1) {
          dom.effortSegs[i].tabIndex = -1;
          dom.effortSegs[i].setAttribute('aria-hidden', 'true');
        }
        return;
      }

      const firstVis = efforts[0];
      const lastVis = efforts[efforts.length - 1];
      for (let i = 0; i < EFFORT_ORDER.length; i += 1) {
        const ef = EFFORT_ORDER[i];
        const seg = dom.effortSegs[i];
        const vis = efforts.includes(ef);
        seg.setAttribute('data-visible', vis ? 'true' : 'false');
        if (vis && ef === firstVis) seg.setAttribute('data-is-first-visible', 'true');
        else seg.removeAttribute('data-is-first-visible');
        if (vis && ef === lastVis) seg.setAttribute('data-is-last-visible', 'true');
        else seg.removeAttribute('data-is-last-visible');
        seg.setAttribute('aria-pressed', String(vis && selectedEffort === ef));
        seg.tabIndex = vis ? 0 : -1;
        seg.setAttribute('aria-hidden', vis ? 'false' : 'true');
      }
    }

    function syncPortalInPlace() {
      if (!dom || !portal || catalog.length === 0) return;
      for (let i = 0; i < dom.rows.length; i += 1) {
        const entry = dom.rows[i];
        const m = catalog[i];
        const isSel = i === selectedModelIdx;
        entry.btn.setAttribute('aria-selected', String(isSel));
        if (i === kbdFocusIdx && kbdFocusIdx !== selectedModelIdx) entry.btn.setAttribute('data-kbd-focus', 'true');
        else entry.btn.removeAttribute('data-kbd-focus');
        entry.rightSpan.className = isSel ? 'ag-br-mp-check' : 'ag-br-mp-tag';
        entry.rightSpan.textContent = isSel ? '✓' : (m.tag || '');
      }

      const curModel = catalog[selectedModelIdx] || catalog[0];
      const showPlanners = Boolean(curModel?.isOrchEntry && plannerFamilies.length > 0);
      if (dom.plannerWrap) {
        dom.plannerWrap.setAttribute('data-open', showPlanners ? 'true' : 'false');
        for (let i = 0; i < dom.plannerPills.length; i += 1) {
          dom.plannerPills[i].setAttribute('aria-pressed', String(showPlanners && i === selectedPlannerIdx));
          dom.plannerPills[i].tabIndex = showPlanners ? 0 : -1;
        }
      }

      syncEffortControls(getActiveEffortOwner());
      positionPortal();
      if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(syncMercuryPill);
      else syncMercuryPill();
    }

    function selectModelIndex(idx) {
      if (idx < 0 || idx >= catalog.length) return;
      selectedModelIdx = idx;
      kbdFocusIdx = idx;
      const nextModel = catalog[selectedModelIdx];
      const owner = getActiveEffortOwner();
      selectedEffort = pickEffortForOwner(owner);
      if (owner && owner.efforts.length > 1) rememberedEffort.set(owner.id, selectedEffort);

      if (nextModel.isOrchEntry) {
        mf?.commitStandardOption?.(hostCtx, nextModel.orchOption || nextModel.defaultOption, activeTrigger);
      } else {
        const opt = (nextModel.optionsByEffort && nextModel.optionsByEffort[selectedEffort]) || nextModel.defaultOption;
        mf?.commitStandardOption?.(hostCtx, opt, activeTrigger);
      }
      syncPortalInPlace();
    }

    function selectPlannerIndex(pIdx) {
      if (pIdx < 0 || pIdx >= plannerFamilies.length) return;
      selectedPlannerIdx = pIdx;
      const fam = plannerFamilies[pIdx];
      selectedEffort = pickEffortForOwner(fam);
      if (fam.efforts.length > 1) rememberedEffort.set(fam.id, selectedEffort);
      const opt = (fam.optionsByEffort && fam.optionsByEffort[selectedEffort]) || fam.defaultOption;
      mf?.commitOrchestratorPlanner?.(hostCtx, catalog[selectedModelIdx], opt, activeTrigger);
      syncPortalInPlace();
    }

    function selectEffortKey(ef) {
      const owner = getActiveEffortOwner();
      if (!owner || !owner.efforts || !owner.efforts.includes(ef)) return;
      selectedEffort = ef;
      rememberedEffort.set(owner.id, ef);
      const curModel = catalog[selectedModelIdx];
      const opt = (owner.optionsByEffort && owner.optionsByEffort[ef]) || owner.defaultOption;
      if (curModel?.isOrchEntry && plannerFamilies.length > 0) {
        mf?.commitOrchestratorPlanner?.(hostCtx, curModel, opt, activeTrigger);
      } else {
        mf?.commitStandardOption?.(hostCtx, opt, activeTrigger);
      }
      syncPortalInPlace();
    }

    function appendPoolHeader(parent, poolKey, addSpacer, liveQuotas) {
      const meta = POOL_TITLES[poolKey] || POOL_TITLES.other;
      const head = doc.createElement('div');
      head.className = addSpacer ? 'ag-br-mp-pool-head is-spaced' : 'ag-br-mp-pool-head';
      const title = doc.createElement('span');
      title.className = 'ag-br-mp-pool-title';
      title.textContent = meta.title;
      head.appendChild(title);
      const qInfo = liveQuotas && liveQuotas[poolKey];
      if (qInfo && qInfo.text) {
        const right = doc.createElement('span');
        right.className = 'ag-br-mp-pool-quota';
        const qTxt = doc.createElement('span');
        qTxt.textContent = qInfo.text;
        const track = doc.createElement('span');
        track.className = 'ag-br-mp-pool-bar';
        const fill = doc.createElement('span');
        fill.className = `ag-br-mp-pool-fill is-${meta.tone}`;
        fill.style.width = `${Math.max(0, Math.min(100, qInfo.pct))}%`;
        track.appendChild(fill);
        right.appendChild(qTxt);
        right.appendChild(track);
        head.appendChild(right);
      }
      parent.appendChild(head);
    }

    /* Build DOM shell ONCE per open; all subsequent model/planner/effort clicks mutate attributes in place */
    function buildPortalShell() {
      if (!portal || catalog.length === 0) return;
      const topSheet = doc.createElement('div');
      topSheet.className = 'ag-br-mp-sheet-top';
      topSheet.setAttribute('role', 'listbox');
      topSheet.setAttribute('aria-label', 'Borealis Model Picker');
      const mercury = doc.createElement('div');
      mercury.className = 'ag-br-mp-mercury';
      topSheet.appendChild(mercury);

      const liveQuotas = mods.prismCompat?.readLiveQuotas?.(activeTrigger) || { gemini: null, partner: null };
      const rows = [];
      let lastPool = '';
      for (let idx = 0; idx < catalog.length; idx += 1) {
        const m = catalog[idx];
        const poolKey = m.pool || 'gemini';
        if (poolKey !== lastPool) {
          appendPoolHeader(topSheet, poolKey, lastPool !== '', liveQuotas);
          lastPool = poolKey;
        }
        const row = doc.createElement('button');
        row.type = 'button';
        row.className = 'ag-br-mp-row';
        row.setAttribute('role', 'option');
        row.setAttribute('data-model-id', m.id);
        const leftWrap = doc.createElement('span');
        leftWrap.className = 'ag-br-mp-row-left';
        leftWrap.appendChild(buildModelIcon(doc, m.icon || 'gemini'));
        const nameSpan = doc.createElement('span');
        nameSpan.textContent = m.name;
        leftWrap.appendChild(nameSpan);
        const rightSpan = doc.createElement('span');
        row.appendChild(leftWrap);
        row.appendChild(rightSpan);
        row.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          selectModelIndex(idx);
        });
        topSheet.appendChild(row);
        rows.push({ btn: row, rightSpan });
      }

      const botSheet = doc.createElement('div');
      botSheet.className = 'ag-br-mp-sheet-bot';

      let plannerWrap = null;
      const plannerPills = [];
      if (plannerFamilies.length > 0) {
        plannerWrap = doc.createElement('div');
        plannerWrap.className = 'ag-br-mp-planner-wrap';
        plannerWrap.setAttribute('data-open', 'false');
        const inner = doc.createElement('div');
        inner.className = 'ag-br-mp-planner-inner';
        const pHead = doc.createElement('div');
        pHead.className = 'ag-br-mp-planner-head';
        const pTitle = doc.createElement('span');
        pTitle.textContent = '编排规划底座';
        const pSub = doc.createElement('span');
        pSub.textContent = 'Planner';
        pHead.appendChild(pTitle);
        pHead.appendChild(pSub);
        inner.appendChild(pHead);
        const pillsRow = doc.createElement('div');
        pillsRow.className = 'ag-br-mp-planner-pills';
        for (let pIdx = 0; pIdx < plannerFamilies.length; pIdx += 1) {
          const fam = plannerFamilies[pIdx];
          const pill = doc.createElement('button');
          pill.type = 'button';
          pill.className = 'ag-br-mp-planner-pill';
          pill.setAttribute('data-planner-id', fam.id);
          pill.title = fam.name;
          pill.textContent = fam.name;
          pill.addEventListener('click', (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
            selectPlannerIndex(pIdx);
          });
          pillsRow.appendChild(pill);
          plannerPills.push(pill);
        }
        inner.appendChild(pillsRow);
        plannerWrap.appendChild(inner);
        botSheet.appendChild(plannerWrap);
      }

      const effortHead = doc.createElement('div');
      effortHead.className = 'ag-br-mp-effort-head';
      const title = doc.createElement('span');
      title.textContent = '推理深度';
      const effortHint = doc.createElement('span');
      effortHead.appendChild(title);
      effortHead.appendChild(effortHint);
      botSheet.appendChild(effortHead);

      const effortStage = doc.createElement('div');
      effortStage.className = 'ag-br-mp-effort-stage';
      effortStage.setAttribute('data-locked', 'false');
      const connected = doc.createElement('div');
      connected.className = 'ag-br-mp-effort-connected';
      const effortSegs = [];
      for (let i = 0; i < EFFORT_ORDER.length; i += 1) {
        const ef = EFFORT_ORDER[i];
        const seg = doc.createElement('button');
        seg.type = 'button';
        seg.className = 'ag-br-mp-effort-seg';
        seg.setAttribute('data-effort', ef);
        seg.setAttribute('data-visible', 'true');
        seg.textContent = EFFORT_LABELS[ef];
        seg.addEventListener('pointerdown', () => {
          if (seg.getAttribute('data-visible') !== 'false') applyNeighborPush(seg);
        });
        seg.addEventListener('pointerleave', clearNeighborPush);
        seg.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          clearNeighborPush();
          if (seg.getAttribute('data-visible') === 'false') return;
          selectEffortKey(ef);
        });
        connected.appendChild(seg);
        effortSegs.push(seg);
      }
      const lockedOverlay = doc.createElement('div');
      lockedOverlay.className = 'ag-br-mp-effort-locked-overlay';
      lockedOverlay.appendChild(buildLockIcon(doc));
      const lockTxt = doc.createElement('span');
      lockTxt.textContent = '固定标准推理 · 无需切档';
      lockedOverlay.appendChild(lockTxt);
      effortStage.appendChild(connected);
      effortStage.appendChild(lockedOverlay);
      botSheet.appendChild(effortStage);

      portal.appendChild(topSheet);
      portal.appendChild(botSheet);
      dom = { topSheet, botSheet, mercury, rows, plannerWrap, plannerPills, effortHint, effortStage, effortSegs };
    }

    function close(focusTrigger) {
      if (!open) return;
      open = false;
      kbdFocusIdx = -1;
      clearNeighborPush();
      portal?.remove();
      portal = null;
      dom = null;
      if (activeTrigger) {
        activeTrigger.setAttribute('aria-expanded', 'false');
        if (focusTrigger) activeTrigger.focus?.();
      }
      activeTrigger = null;
      hostCtx = null;
    }

    function tryOpenOrPassthrough(trigger) {
      const ctx = mf?.readRealHostModelContext?.(trigger, doc) || null;
      const built = mf?.buildCatalogFromFiber?.(ctx) || { models: [], plannerFamilies: [] };
      if (!ctx || built.models.length === 0) {
        close(false);
        passthroughOnce = true;
        if (typeof root.setTimeout === 'function') {
          root.setTimeout(() => { try { trigger.click(); } catch {} }, 0);
        } else {
          try { trigger.click(); } catch {}
        }
        return false;
      }

      closeCompetingPopups(ctx);
      activeTrigger = trigger;
      hostCtx = ctx;
      catalog = built.models;
      plannerFamilies = built.plannerFamilies;
      const matched = mf.matchActiveState(ctx, trigger, catalog, plannerFamilies);
      selectedModelIdx = matched.idx;
      selectedPlannerIdx = matched.pIdx;
      selectedEffort = matched.eff;
      kbdFocusIdx = selectedModelIdx;
      open = true;
      trigger.setAttribute('aria-expanded', 'true');

      portal = doc.createElement('div');
      portal.className = 'ag-br-mp-portal';
      portal.setAttribute('data-ag-prism-theme-pack-owned', '1');
      portal.setAttribute('data-testid', 'borealis-model-picker');
      portal.setAttribute('data-open', '1');
      (doc.body || doc.documentElement).appendChild(portal);
      buildPortalShell();
      syncPortalInPlace();
      return true;
    }

    function findTrigger(ev) {
      const t = ev?.target;
      const node = t && typeof t.closest === 'function' ? t : t?.parentNode;
      return node && typeof node.closest === 'function' ? node.closest(TRIGGER_SEL) : null;
    }

    function stopEvent(ev) {
      ev.preventDefault?.();
      ev.stopPropagation?.();
      ev.stopImmediatePropagation?.();
    }

    const hasBypassMod = (ev) => Boolean(ev.altKey || ev.shiftKey || ev.ctrlKey || ev.metaKey);

    function handleTriggerActivation(ev, isPointerDown) {
      if (destroyed || (isPointerDown && ev.button != null && ev.button !== 0)) return;
      const trigger = findTrigger(ev);
      if (trigger) {
        if (passthroughOnce || hasBypassMod(ev)) { passthroughOnce = false; close(false); return; }
        stopEvent(ev);
        if (isPointerDown) suppressClickUntil = Date.now() + 450;
        else if (Date.now() <= suppressClickUntil) return;
        if (open && activeTrigger === trigger) close(false);
        else tryOpenOrPassthrough(trigger);
        return;
      }
      if (open && portal && ev.target && !portal.contains(ev.target)) close(false);
    }

    const onCapturePointerDown = (ev) => handleTriggerActivation(ev, true);
    const onCaptureClick = (ev) => handleTriggerActivation(ev, false);
    const onCaptureMouseDown = (ev) => {
      if (destroyed || (ev.button != null && ev.button !== 0)) return;
      if (!findTrigger(ev) || passthroughOnce || hasBypassMod(ev)) return;
      stopEvent(ev);
    };

    const onKeyDown = (ev) => {
      if (destroyed) return;
      if (!open) {
        if (ev.isComposing || hasBypassMod(ev)) return;
        if (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'ArrowDown') return;
        const trigger = findTrigger(ev);
        if (!trigger) return;
        stopEvent(ev);
        tryOpenOrPassthrough(trigger);
        return;
      }
      if (ev.key === 'Escape') { stopEvent(ev); close(true); return; }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        stopEvent(ev);
        kbdFocusIdx = (kbdFocusIdx + (ev.key === 'ArrowDown' ? 1 : -1) + catalog.length) % catalog.length;
        syncPortalInPlace();
        dom?.rows?.[kbdFocusIdx]?.btn?.scrollIntoView?.({ block: 'nearest' });
        return;
      }
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (kbdFocusIdx >= 0 && kbdFocusIdx < catalog.length) { stopEvent(ev); selectModelIndex(kbdFocusIdx); }
        return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Tab') {
        const owner = getActiveEffortOwner();
        if (!owner || owner.efforts.length <= 1) return;
        stopEvent(ev);
        const dir = (ev.key === 'ArrowLeft' || (ev.key === 'Tab' && ev.shiftKey)) ? -1 : 1;
        const curIdx = Math.max(0, owner.efforts.indexOf(selectedEffort));
        const nextEf = owner.efforts[(curIdx + dir + owner.efforts.length) % owner.efforts.length];
        selectEffortKey(nextEf);
      }
    };

    const onPointerUp = () => clearNeighborPush();
    const onResize = () => { if (open) positionPortal(); };

    captureHost?.addEventListener?.('pointerdown', onCapturePointerDown, true);
    captureHost?.addEventListener?.('mousedown', onCaptureMouseDown, true);
    captureHost?.addEventListener?.('click', onCaptureClick, true);
    captureHost?.addEventListener?.('keydown', onKeyDown, true);
    root.addEventListener?.('pointerup', onPointerUp);
    root.addEventListener?.('resize', onResize, { passive: true });

    return {
      isOpen: () => open,
      getDebugState: () => ({
        open,
        catalogCount: catalog.length,
        plannerCount: plannerFamilies.length,
        selectedModelIdx,
        selectedPlannerIdx,
        selectedEffort,
        kbdFocusIdx,
      }),
      close,
      destroy() {
        destroyed = true;
        close(false);
        rememberedEffort.clear();
        captureHost?.removeEventListener?.('pointerdown', onCapturePointerDown, true);
        captureHost?.removeEventListener?.('mousedown', onCaptureMouseDown, true);
        captureHost?.removeEventListener?.('click', onCaptureClick, true);
        captureHost?.removeEventListener?.('keydown', onKeyDown, true);
        root.removeEventListener?.('pointerup', onPointerUp);
        root.removeEventListener?.('resize', onResize);
      },
    };
  }

  mods.createModelPickerController = createModelPickerController;
})(typeof window !== 'undefined' ? window : globalThis);
