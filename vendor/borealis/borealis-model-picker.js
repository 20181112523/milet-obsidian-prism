(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TRIGGER_SEL = '[data-testid="model-selector-trigger"]';
  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';

  function mkEl(doc, tag, cls, text, attrs) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (attrs) for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }
  function svgEl(doc, tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    return el;
  }

  function buildModelIcon(doc, kind, cls) {
    const svg = svgEl(doc, 'svg', {
      class: cls || 'ag-br-mp-icon', viewBox: '0 0 16 16', width: '14', height: '14', fill: 'none', 'aria-hidden': 'true',
    });
    if (kind === 'orch') {
      for (const [cx, cy] of [[4.5, 4.5], [11.5, 4.5], [4.5, 11.5], [11.5, 11.5]]) {
        svg.appendChild(svgEl(doc, 'circle', { cx, cy, r: '1.9', stroke: 'currentColor', 'stroke-width': '1.3' }));
      }
    } else if (kind === 'claude') {
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 4, dx = Math.cos(a) * 5.2, dy = Math.sin(a) * 5.2;
        svg.appendChild(svgEl(doc, 'line', {
          x1: (8 - dx).toFixed(1), y1: (8 - dy).toFixed(1), x2: (8 + dx).toFixed(1), y2: (8 + dy).toFixed(1),
          stroke: 'currentColor', 'stroke-width': '1.4', 'stroke-linecap': 'round',
        }));
      }
    } else if (kind === 'gpt') {
      svg.appendChild(svgEl(doc, 'circle', { cx: '8', cy: '8', r: '5.2', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-dasharray': '2.6 1.5' }));
      svg.appendChild(svgEl(doc, 'circle', { cx: '8', cy: '8', r: '2.1', stroke: 'currentColor', 'stroke-width': '1.3' }));
    } else {
      svg.appendChild(svgEl(doc, 'path', { d: 'M8 1.6L9.7 6.3L14.4 8L9.7 9.7L8 14.4L6.3 9.7L1.6 8L6.3 6.3Z', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-linejoin': 'round' }));
    }
    return svg;
  }

  function buildPathBadge(doc, cls, size, d, sw) {
    const wrap = mkEl(doc, 'span', cls, null, { 'aria-hidden': 'true' });
    const svg = svgEl(doc, 'svg', { viewBox: '0 0 14 14', width: size, height: size, fill: 'none' });
    svg.appendChild(svgEl(doc, 'path', { d, stroke: 'currentColor', 'stroke-width': sw, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    wrap.appendChild(svg);
    return wrap;
  }

  function buildLockIcon(doc) {
    const svg = svgEl(doc, 'svg', { viewBox: '0 0 16 16', width: '12', height: '12', fill: 'none', 'aria-hidden': 'true' });
    svg.appendChild(svgEl(doc, 'rect', { x: '3.2', y: '7', width: '9.6', height: '6.8', rx: '2', stroke: 'currentColor', 'stroke-width': '1.35' }));
    svg.appendChild(svgEl(doc, 'path', { d: 'M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7', stroke: 'currentColor', 'stroke-width': '1.35', 'stroke-linecap': 'round' }));
    return svg;
  }

  function shortPlannerName(name) {
    return String(name || '').replace(/^Gemini\s+4\s+/i, '').replace(/^Claude\s+/i, '').trim() || String(name || '');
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
    const triggerIcons = new Map();
    const hiddenTrigIcons = new Set();
    const closingPortals = new Set();
    let portal = null, subcard = null, dom = null, activeTrigger = null, hostCtx = null;
    let prevAriaExpanded = null, hadAriaExpanded = false;
    let open = false, orchSubOpen = false, closeTimer = 0, posRaf = 0, triggerRo = null;
    let catalog = [], plannerFamilies = [];
    let selectedModelIdx = 0, selectedPlannerIdx = 0, selectedEffort = 'high', kbdFocusIdx = -1;
    let passthroughOnce = false, suppressClickUntil = 0, destroyed = false, holdState = null;

    function isHostTriggerLocked(trigger, ctx) {
      if (!trigger || trigger.isConnected === false) return true;
      if (trigger.disabled === true || trigger.hasAttribute?.('disabled')) return true;
      if (trigger.getAttribute?.('aria-disabled') === 'true' || trigger.getAttribute?.('data-disabled') === 'true') return true;
      return ctx?.disabled === true;
    }

    function syncTriggerIcons() {
      if (destroyed || !doc?.querySelectorAll) return;
      for (const orig of Array.from(hiddenTrigIcons)) {
        if (!orig || orig.isConnected === false) hiddenTrigIcons.delete(orig);
      }
      const triggers = doc.querySelectorAll(TRIGGER_SEL);
      for (let i = 0; i < triggers.length; i += 1) {
        const trig = triggers[i];
        const text = String(trig.textContent || '');
        const meta = mf?.classifyModelMeta ? mf.classifyModelMeta(text, /orchestrator|编排/i.test(text)) : { icon: 'gemini' };
        const kind = meta.icon || 'gemini';
        const orig = trig.querySelector?.('[data-testid="model-selector-icon"], img, svg:not(.ag-br-mp-trig-icon):not(.lucide-chevron-down):not(.lucide-chevron-up)');
        if (orig && !orig.closest?.(`[${OWNED_ATTR}="1"]`) && orig.getAttribute('data-ag-br-orig-trig-icon') !== '1') {
          orig.setAttribute('data-ag-br-orig-trig-icon', '1');
          hiddenTrigIcons.add(orig);
        }
        trig.setAttribute('data-ag-br-trig-icon', '1');
        const prev = triggerIcons.get(trig);
        if (prev && prev.kind === kind && prev.el.parentNode === trig) continue;
        if (prev?.el) { try { prev.el.remove(); } catch {} }
        const wrap = mkEl(doc, 'span', 'ag-br-mp-trig-icon', null, { [OWNED_ATTR]: '1', 'aria-hidden': 'true' });
        wrap.appendChild(buildModelIcon(doc, kind, 'ag-br-mp-trig-svg'));
        if (trig.firstChild) trig.insertBefore(wrap, trig.firstChild);
        else trig.appendChild(wrap);
        triggerIcons.set(trig, { el: wrap, kind });
      }
      for (const [trig, rec] of Array.from(triggerIcons.entries())) {
        if (!trig || trig.isConnected === false) {
          try { rec.el?.remove?.(); } catch {}
          triggerIcons.delete(trig);
        }
      }
    }

    function getActiveEffortOwner() {
      const cur = catalog[selectedModelIdx];
      if (!cur) return null;
      return cur.isOrchEntry && plannerFamilies.length > 0 ? (plannerFamilies[selectedPlannerIdx] || plannerFamilies[0]) : cur;
    }

    function pickEffortForOwner(owner) {
      if (!owner || !owner.efforts || owner.efforts.length === 0) return selectedEffort;
      const saved = rememberedEffort.get(owner.id);
      if (saved && owner.efforts.includes(saved)) return saved;
      if (owner.efforts.includes(selectedEffort)) return selectedEffort;
      return owner.efforts[owner.efforts.length - 1];
    }

    function clearNeighborPush(segs) {
      const lists = segs ? [segs] : [dom?.effortSegs, dom?.orchEffortSegs];
      for (let l = 0; l < lists.length; l += 1) {
        const arr = lists[l];
        if (!arr) continue;
        for (let i = 0; i < arr.length; i += 1) {
          arr[i].removeAttribute('data-push');
          arr[i].removeAttribute('data-pressing');
        }
      }
    }

    function applyNeighborPush(segs, pressedSeg) {
      if (!segs) return;
      clearNeighborPush(segs);
      const vis = segs.filter((s) => s.getAttribute('data-visible') !== 'false');
      const vIdx = vis.indexOf(pressedSeg);
      if (vIdx < 0) return;
      vis[vIdx].setAttribute('data-pressing', 'true');
      if (vIdx > 0) vis[vIdx - 1].setAttribute('data-push', 'left');
      if (vIdx + 1 < vis.length) vis[vIdx + 1].setAttribute('data-push', 'right');
    }

    function positionPortal() {
      if (!portal || !activeTrigger) return;
      const r = activeTrigger.getBoundingClientRect();
      const comp = activeTrigger.closest?.('.surface-composer-card, .surface-composer, [data-testid="agent-input-box"]');
      const anchorTop = comp ? comp.getBoundingClientRect().top : r.top;
      const vw = Number(root.innerWidth) || 1280;
      const vh = Number(root.innerHeight) || 720;
      const pw = Math.min(328, vw - 24);
      const left = Math.max(12, Math.min(vw - pw - 12, r.left));
      const bottom = Math.max(16, vh - anchorTop + 10);
      portal.style.left = `${Math.round(left)}px`;
      portal.style.bottom = `${Math.round(bottom)}px`;

      if (subcard) {
        const sw = Math.min(276, vw - 24);
        const gap = 6;
        const canRight = left + pw + gap + sw <= vw - 12;
        const canLeft = left - gap - sw >= 12;
        let subLeft = left + pw + gap;
        let side = 'right';
        if (!canRight && canLeft) { subLeft = left - sw - gap; side = 'left'; }
        else if (!canRight && !canLeft) {
          subLeft = Math.max(12, Math.min(vw - sw - 12, left + 24));
          side = subLeft < left ? 'left' : 'right';
        }
        subcard.setAttribute('data-side', side);
        subcard.style.left = `${Math.round(subLeft)}px`;
        subcard.style.bottom = `${Math.round(bottom)}px`;
      }
    }

    function schedulePosition() {
      if (!open || posRaf) return;
      if (typeof root.requestAnimationFrame === 'function') {
        posRaf = root.requestAnimationFrame(() => { posRaf = 0; if (open) positionPortal(); });
      } else {
        positionPortal();
      }
    }

    function moveMercury(mercuryEl, targetBtn, instant) {
      if (!mercuryEl || !targetBtn) return;
      if (instant) mercuryEl.setAttribute('data-instant', 'true');
      else mercuryEl.removeAttribute('data-instant');
      mercuryEl.style.transform = `translate3d(0, ${targetBtn.offsetTop || 0}px, 0)`;
      mercuryEl.style.height = `${targetBtn.offsetHeight || 32}px`;
      mercuryEl.setAttribute('data-ready', 'true');
      if (instant) {
        void mercuryEl.offsetWidth;
        mercuryEl.removeAttribute('data-instant');
      }
    }

    function syncEffortRail(stageEl, hintEl, segs, owner) {
      if (!stageEl || !segs) return;
      const efforts = owner?.efforts || [];
      const isLocked = efforts.length <= 1;
      stageEl.setAttribute('data-locked', isLocked ? 'true' : 'false');
      if (hintEl) hintEl.textContent = isLocked ? '固定单档' : '← → / Tab';
      if (isLocked) {
        for (let i = 0; i < segs.length; i += 1) {
          segs[i].tabIndex = -1;
          segs[i].setAttribute('aria-hidden', 'true');
        }
        return;
      }
      const firstVis = efforts[0], lastVis = efforts[efforts.length - 1];
      for (let i = 0; i < EFFORT_ORDER.length; i += 1) {
        const ef = EFFORT_ORDER[i], seg = segs[i], vis = efforts.includes(ef);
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

    function buildEffortRailGroup(onSelectEffort) {
      const stage = mkEl(doc, 'div', 'ag-br-mp-effort-stage', null, { 'data-locked': 'false' });
      const connected = mkEl(doc, 'div', 'ag-br-mp-effort-connected');
      const segs = [];
      for (let i = 0; i < EFFORT_ORDER.length; i += 1) {
        const ef = EFFORT_ORDER[i];
        const seg = mkEl(doc, 'button', 'ag-br-mp-effort-seg', EFFORT_LABELS[ef], { type: 'button', 'data-effort': ef, 'data-visible': 'true' });
        seg.addEventListener('pointerdown', () => { if (seg.getAttribute('data-visible') !== 'false') applyNeighborPush(segs, seg); });
        seg.addEventListener('pointerleave', () => clearNeighborPush(segs));
        seg.addEventListener('click', (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          clearNeighborPush(segs);
          if (seg.getAttribute('data-visible') !== 'false') onSelectEffort(ef);
        });
        connected.appendChild(seg);
        segs.push(seg);
      }
      const locked = mkEl(doc, 'div', 'ag-br-mp-effort-locked-overlay');
      locked.appendChild(buildLockIcon(doc));
      locked.appendChild(mkEl(doc, 'span', null, '固定标准推理 · 无需切档'));
      stage.appendChild(connected);
      stage.appendChild(locked);
      return { stage, segs };
    }

    function syncPortalInPlace(instantMercury) {
      if (!dom || !portal || catalog.length === 0) return;
      const curModel = catalog[selectedModelIdx] || catalog[0];
      const activePool = curModel?.pool || 'gemini';
      const activePlanner = plannerFamilies[selectedPlannerIdx] || plannerFamilies[0] || null;
      const efLabel = EFFORT_LABELS[selectedEffort] || '';

      if (dom.poolHeads) {
        for (const [pk, headEl] of dom.poolHeads.entries()) headEl.setAttribute('data-active-pool', pk === activePool ? 'true' : 'false');
      }
      for (let i = 0; i < dom.rows.length; i += 1) {
        const entry = dom.rows[i], m = catalog[i], isSel = i === selectedModelIdx;
        entry.btn.setAttribute('aria-selected', String(isSel));
        if (m.isOrchEntry) entry.btn.setAttribute('data-sub-open', orchSubOpen ? 'true' : 'false');
        if (i === kbdFocusIdx && kbdFocusIdx !== selectedModelIdx) entry.btn.setAttribute('data-kbd-focus', 'true');
        else entry.btn.removeAttribute('data-kbd-focus');
        if (m.isOrchEntry) {
          const pName = activePlanner ? shortPlannerName(activePlanner.name) : '编排';
          entry.tagSpan.textContent = isSel && efLabel ? `${pName} · ${efLabel}` : pName;
          entry.tagSpan.hidden = false;
        } else {
          entry.tagSpan.textContent = m.tag || '';
          entry.tagSpan.hidden = !m.tag;
        }
      }
      if (dom.effortTitle) {
        dom.effortTitle.textContent = curModel?.isOrchEntry && activePlanner ? `规划深度 · ${shortPlannerName(activePlanner.name)}` : '推理深度';
      }
      syncEffortRail(dom.effortStage, dom.effortHint, dom.effortSegs, getActiveEffortOwner());

      if (subcard && dom.orchRows) {
        subcard.setAttribute('data-open', Boolean(orchSubOpen && plannerFamilies.length > 0) ? '1' : '0');
        if (dom.orchSubBadge && activePlanner) {
          dom.orchSubBadge.textContent = efLabel ? `${shortPlannerName(activePlanner.name)} · ${efLabel}` : shortPlannerName(activePlanner.name);
        }
        for (let i = 0; i < dom.orchRows.length; i += 1) dom.orchRows[i].btn.setAttribute('aria-selected', String(i === selectedPlannerIdx));
        syncEffortRail(dom.orchEffortStage, dom.orchEffortHint, dom.orchEffortSegs, activePlanner);
      }

      positionPortal();
      const runMercury = () => {
        moveMercury(dom?.mercury, dom?.rows?.[selectedModelIdx]?.btn, Boolean(instantMercury));
        if (orchSubOpen && dom?.orchMercury && dom?.orchRows?.[selectedPlannerIdx]?.btn) {
          const firstSubSnap = dom.orchMercury.getAttribute('data-ready') !== 'true';
          moveMercury(dom.orchMercury, dom.orchRows[selectedPlannerIdx].btn, Boolean(instantMercury || firstSubSnap));
        }
      };
      if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(runMercury);
      else runMercury();
    }

    function finalizeSelection() {
      closeCompetingPopups(hostCtx);
      syncPortalInPlace(false);
      syncTriggerIcons();
    }

    function selectModelIndex(idx, fromOrchToggle) {
      if (idx < 0 || idx >= catalog.length) return;
      if (isHostTriggerLocked(activeTrigger, hostCtx)) { close(false); return; }
      const nextModel = catalog[idx];
      if (nextModel.isOrchEntry) {
        if (selectedModelIdx !== idx) {
          if (!mf?.commitStandardOption?.(hostCtx, nextModel.orchOption || nextModel.defaultOption, activeTrigger)) return;
          selectedModelIdx = idx;
          kbdFocusIdx = idx;
          const pOwner = plannerFamilies[selectedPlannerIdx] || plannerFamilies[0];
          selectedEffort = pickEffortForOwner(pOwner);
          if (pOwner && pOwner.efforts.length > 1) rememberedEffort.set(pOwner.id, selectedEffort);
          orchSubOpen = plannerFamilies.length > 0;
        } else {
          orchSubOpen = plannerFamilies.length > 0 ? (fromOrchToggle ? !orchSubOpen : true) : false;
        }
        finalizeSelection();
        return;
      }
      const nextEffort = pickEffortForOwner(nextModel);
      const targetOpt = (nextModel.optionsByEffort && nextModel.optionsByEffort[nextEffort]) || nextModel.defaultOption;
      if (!mf?.commitStandardOption?.(hostCtx, targetOpt, activeTrigger)) return;
      selectedModelIdx = idx;
      kbdFocusIdx = idx;
      selectedEffort = nextEffort;
      orchSubOpen = false;
      if (nextModel.efforts.length > 1) rememberedEffort.set(nextModel.id, selectedEffort);
      finalizeSelection();
    }

    function selectPlannerIndex(pIdx) {
      if (pIdx < 0 || pIdx >= plannerFamilies.length) return;
      if (isHostTriggerLocked(activeTrigger, hostCtx)) { close(false); return; }
      const orchIdx = catalog.findIndex((m) => m.isOrchEntry);
      const orchModel = orchIdx >= 0 ? catalog[orchIdx] : catalog[selectedModelIdx];
      const fam = plannerFamilies[pIdx];
      const nextEffort = pickEffortForOwner(fam);
      const opt = (fam.optionsByEffort && fam.optionsByEffort[nextEffort]) || fam.defaultOption;
      if (!mf?.commitOrchestratorPlanner?.(hostCtx, orchModel, opt, activeTrigger)) return;
      if (orchIdx >= 0) { selectedModelIdx = orchIdx; kbdFocusIdx = orchIdx; }
      selectedPlannerIdx = pIdx;
      selectedEffort = nextEffort;
      if (fam.efforts.length > 1) rememberedEffort.set(fam.id, selectedEffort);
      finalizeSelection();
    }

    function selectEffortKey(ef, forceOrch) {
      if (isHostTriggerLocked(activeTrigger, hostCtx)) { close(false); return; }
      const orchIdx = catalog.findIndex((m) => m.isOrchEntry);
      const useOrch = Boolean(forceOrch || catalog[selectedModelIdx]?.isOrchEntry) && plannerFamilies.length > 0;
      const owner = useOrch ? (plannerFamilies[selectedPlannerIdx] || plannerFamilies[0]) : getActiveEffortOwner();
      if (!owner || !owner.efforts || !owner.efforts.includes(ef)) return;
      const opt = (owner.optionsByEffort && owner.optionsByEffort[ef]) || owner.defaultOption;
      const committed = useOrch
        ? Boolean(mf?.commitOrchestratorPlanner?.(hostCtx, orchIdx >= 0 ? catalog[orchIdx] : catalog[selectedModelIdx], opt, activeTrigger))
        : Boolean(mf?.commitStandardOption?.(hostCtx, opt, activeTrigger));
      if (!committed) return;
      if (useOrch && orchIdx >= 0) { selectedModelIdx = orchIdx; kbdFocusIdx = orchIdx; }
      selectedEffort = ef;
      rememberedEffort.set(owner.id, ef);
      finalizeSelection();
    }

    function appendPoolHeader(parent, poolKey, addSpacer, liveQuotas) {
      const meta = POOL_TITLES[poolKey] || POOL_TITLES.other;
      const head = mkEl(doc, 'div', addSpacer ? 'ag-br-mp-pool-head is-spaced' : 'ag-br-mp-pool-head', null, { 'data-pool': poolKey });
      head.appendChild(mkEl(doc, 'span', 'ag-br-mp-pool-title', meta.title));
      const qInfo = liveQuotas && liveQuotas[poolKey];
      if (qInfo && qInfo.text) {
        const right = mkEl(doc, 'span', 'ag-br-mp-pool-quota');
        right.appendChild(mkEl(doc, 'span', null, qInfo.text));
        const track = mkEl(doc, 'span', 'ag-br-mp-pool-bar');
        const fill = mkEl(doc, 'span', 'ag-br-mp-pool-fill');
        fill.style.width = `${Math.max(0, Math.min(100, qInfo.pct))}%`;
        track.appendChild(fill);
        right.appendChild(track);
        head.appendChild(right);
      }
      parent.appendChild(head);
      return head;
    }

    function buildRowButton(cls, attrs, iconKind, label, tagText, withChevron, onClick) {
      const row = mkEl(doc, 'button', cls, null, { type: 'button', role: 'option', ...attrs });
      const left = mkEl(doc, 'span', 'ag-br-mp-row-left');
      left.appendChild(buildModelIcon(doc, iconKind || 'gemini', 'ag-br-mp-icon'));
      left.appendChild(mkEl(doc, 'span', 'ag-br-mp-row-name', label));
      const right = mkEl(doc, 'span', 'ag-br-mp-row-right');
      const tagSpan = mkEl(doc, 'span', 'ag-br-mp-tag', tagText || '');
      right.appendChild(tagSpan);
      if (withChevron) right.appendChild(buildPathBadge(doc, 'ag-br-mp-chevron', '12', 'M5.2 3.2L9 7L5.2 10.8', '1.5'));
      right.appendChild(buildPathBadge(doc, 'ag-br-mp-check', '13', 'M2.6 7.3L5.6 10.3L11.5 4.1', '1.75'));
      row.appendChild(left);
      row.appendChild(right);
      row.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); onClick(); });
      return { btn: row, tagSpan };
    }

    function buildOrchSubcard() {
      if (plannerFamilies.length === 0) return null;
      const card = mkEl(doc, 'div', 'ag-br-orch-subcard', null, {
        [OWNED_ATTR]: '1', 'data-testid': 'borealis-orchestrator-subcard', role: 'region',
        'aria-label': 'Orchestrator Planner Picker', 'data-open': '0',
      });
      const head = mkEl(doc, 'div', 'ag-br-orch-head');
      head.appendChild(mkEl(doc, 'span', 'ag-br-orch-title', '规划模型 · Planner'));
      const badge = mkEl(doc, 'span', 'ag-br-orch-badge');
      head.appendChild(badge);
      card.appendChild(head);

      const list = mkEl(doc, 'div', 'ag-br-orch-list ag-br-mp-list', null, { role: 'listbox' });
      const orchMercury = mkEl(doc, 'div', 'ag-br-orch-mercury');
      list.appendChild(orchMercury);
      const orchRows = [];
      for (let pIdx = 0; pIdx < plannerFamilies.length; pIdx += 1) {
        const fam = plannerFamilies[pIdx];
        const rec = buildRowButton('ag-br-mp-row ag-br-orch-row', { 'data-planner-id': fam.id }, fam.icon, fam.name,
          fam.efforts.length > 1 ? `${fam.efforts.length} 档` : '标准', false, () => selectPlannerIndex(pIdx));
        list.appendChild(rec.btn);
        orchRows.push(rec);
      }
      card.appendChild(list);

      const efWrap = mkEl(doc, 'div', 'ag-br-orch-effort-wrap');
      const efHead = mkEl(doc, 'div', 'ag-br-mp-effort-head');
      efHead.appendChild(mkEl(doc, 'span', null, '规划推理深度'));
      const efHint = mkEl(doc, 'span');
      efHead.appendChild(efHint);
      const { stage, segs } = buildEffortRailGroup((ef) => selectEffortKey(ef, true));
      efWrap.appendChild(efHead);
      efWrap.appendChild(stage);
      card.appendChild(efWrap);
      (doc.body || doc.documentElement).appendChild(card);
      return { card, badge, orchMercury, orchRows, orchEffortStage: stage, orchEffortHint: efHint, orchEffortSegs: segs };
    }

    function buildPortalShell() {
      if (!portal || catalog.length === 0) return;
      const topSheet = mkEl(doc, 'div', 'ag-br-mp-sheet-top', null, { role: 'listbox', 'aria-label': 'Borealis Model Picker' });
      const mercury = mkEl(doc, 'div', 'ag-br-mp-mercury');
      topSheet.appendChild(mercury);
      const liveQuotas = mods.prismCompat?.readLiveQuotas?.(activeTrigger) || { gemini: null, partner: null };
      const rows = [], poolHeads = new Map();
      let lastPool = '';
      for (let idx = 0; idx < catalog.length; idx += 1) {
        const m = catalog[idx], poolKey = m.pool || 'gemini';
        if (poolKey !== lastPool) {
          poolHeads.set(poolKey, appendPoolHeader(topSheet, poolKey, lastPool !== '', liveQuotas));
          lastPool = poolKey;
        }
        const rec = buildRowButton(m.isOrchEntry ? 'ag-br-mp-row is-orch-entry' : 'ag-br-mp-row', { 'data-model-id': m.id },
          m.icon, m.name, m.tag, Boolean(m.isOrchEntry && plannerFamilies.length > 0), () => selectModelIndex(idx, true));
        topSheet.appendChild(rec.btn);
        rows.push(rec);
      }

      const botSheet = mkEl(doc, 'div', 'ag-br-mp-sheet-bot');
      const effortHead = mkEl(doc, 'div', 'ag-br-mp-effort-head');
      const effortTitle = mkEl(doc, 'span', null, '推理深度');
      const effortHint = mkEl(doc, 'span');
      effortHead.appendChild(effortTitle);
      effortHead.appendChild(effortHint);
      botSheet.appendChild(effortHead);
      const { stage: effortStage, segs: effortSegs } = buildEffortRailGroup((ef) => selectEffortKey(ef, false));
      botSheet.appendChild(effortStage);
      portal.appendChild(topSheet);
      portal.appendChild(botSheet);

      const subParts = buildOrchSubcard();
      subcard = subParts?.card || null;
      dom = {
        topSheet, botSheet, mercury, rows, poolHeads, effortTitle, effortHint, effortStage, effortSegs,
        orchSubBadge: subParts?.badge || null, orchMercury: subParts?.orchMercury || null,
        orchRows: subParts?.orchRows || null, orchEffortStage: subParts?.orchEffortStage || null,
        orchEffortHint: subParts?.orchEffortHint || null, orchEffortSegs: subParts?.orchEffortSegs || null,
      };
    }

    function disconnectAnchorObs() {
      if (posRaf) { root.cancelAnimationFrame?.(posRaf); posRaf = 0; }
      try { triggerRo?.disconnect?.(); } catch {}
      triggerRo = null;
    }

    function teardownPortalImmediate() {
      disconnectAnchorObs();
      if (closeTimer) { root.clearTimeout?.(closeTimer); closeTimer = 0; }
      for (const dead of Array.from(closingPortals)) { try { dead?.remove?.(); } catch {} }
      closingPortals.clear();
      portal?.remove();
      subcard?.remove();
      portal = null; subcard = null; dom = null;
    }

    function close(focusTrigger) {
      if (!open && !portal && !subcard && !activeTrigger) return;
      open = false; orchSubOpen = false; kbdFocusIdx = -1;
      disconnectAnchorObs();
      clearNeighborPush();
      doc?.documentElement?.removeAttribute?.('data-ag-br-mp-open');
      if (activeTrigger) {
        try {
          if (hadAriaExpanded && prevAriaExpanded !== null) activeTrigger.setAttribute('aria-expanded', prevAriaExpanded);
          else activeTrigger.removeAttribute('aria-expanded');
        } catch {}
        if (focusTrigger) activeTrigger.focus?.();
      }
      activeTrigger = null; prevAriaExpanded = null; hadAriaExpanded = false; hostCtx = null;
      const deadList = [portal, subcard].filter(Boolean);
      portal = null; subcard = null; dom = null;
      if (deadList.length > 0) {
        for (let i = 0; i < deadList.length; i += 1) deadList[i].setAttribute('data-open', '0');
        if (typeof root.setTimeout === 'function') {
          for (let i = 0; i < deadList.length; i += 1) closingPortals.add(deadList[i]);
          if (closeTimer) { root.clearTimeout?.(closeTimer); closeTimer = 0; }
          closeTimer = root.setTimeout(() => {
            closeTimer = 0;
            for (const dead of Array.from(closingPortals)) { try { dead?.remove?.(); } catch {} }
            closingPortals.clear();
          }, 150);
        } else {
          for (let i = 0; i < deadList.length; i += 1) deadList[i].remove();
        }
      }
    }

    function tryOpenOrPassthrough(trigger) {
      if (isHostTriggerLocked(trigger, null)) { close(false); return false; }
      const ctx = mf?.readRealHostModelContext?.(trigger, doc) || null;
      if (isHostTriggerLocked(trigger, ctx)) { close(false); return false; }
      const built = mf?.buildCatalogFromFiber?.(ctx) || { models: [], plannerFamilies: [] };
      if (!ctx || built.models.length === 0) {
        close(false);
        passthroughOnce = true;
        if (typeof root.setTimeout === 'function') root.setTimeout(() => { try { trigger.click(); } catch {} }, 0);
        else { try { trigger.click(); } catch {} }
        return false;
      }

      if (activeTrigger) close(false);
      teardownPortalImmediate();
      closeCompetingPopups(ctx);
      doc?.documentElement?.setAttribute?.('data-ag-br-mp-open', '1');
      activeTrigger = trigger;
      hadAriaExpanded = Boolean(trigger.hasAttribute?.('aria-expanded'));
      prevAriaExpanded = hadAriaExpanded ? trigger.getAttribute('aria-expanded') : null;
      hostCtx = ctx;
      catalog = built.models;
      plannerFamilies = built.plannerFamilies;
      const matched = mf.matchActiveState(ctx, trigger, catalog, plannerFamilies);
      selectedModelIdx = matched.idx; selectedPlannerIdx = matched.pIdx; selectedEffort = matched.eff;
      kbdFocusIdx = selectedModelIdx; orchSubOpen = false; open = true;
      trigger.setAttribute('aria-expanded', 'true');

      portal = mkEl(doc, 'div', 'ag-br-mp-portal', null, { [OWNED_ATTR]: '1', 'data-testid': 'borealis-model-picker', 'data-open': '0' });
      (doc.body || doc.documentElement).appendChild(portal);
      buildPortalShell();
      syncPortalInPlace(true);

      if (typeof root.ResizeObserver === 'function') {
        try {
          triggerRo = new root.ResizeObserver(() => schedulePosition());
          triggerRo.observe(trigger.closest?.('.surface-composer, [data-testid="agent-input-box"]') || trigger);
        } catch {}
      }
      if (typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(() => { if (portal && open) portal.setAttribute('data-open', '1'); });
      } else {
        portal.setAttribute('data-open', '1');
      }
      return true;
    }

    function findTrigger(ev) {
      const t = ev?.target;
      const node = t && typeof t.closest === 'function' ? t : t?.parentNode;
      return node && typeof node.closest === 'function' ? node.closest(TRIGGER_SEL) : null;
    }

    const stopEvent = (ev) => { ev.preventDefault?.(); ev.stopPropagation?.(); ev.stopImmediatePropagation?.(); };
    const hasBypassMod = (ev) => Boolean(ev.altKey || ev.shiftKey || ev.ctrlKey || ev.metaKey);
    const isInsideOwnedPopup = (t) => Boolean(t && ((portal && portal.contains(t)) || (subcard && subcard.contains(t))));
    const isPeriodicEnabled = () => {
      const p = root.__agPrismPeriodicPicker;
      if (p && typeof p.open === 'function') return p.getStatus?.()?.mode !== 'off';
      const st = root.__agPrismPeriodicStub;
      return Boolean(st && st.getStatus?.()?.mode !== 'off');
    };
    function cancelHold() {
      if (!holdState) return;
      if (holdState.timer) root.clearTimeout?.(holdState.timer);
      holdState = null;
    }
    function openPeriodicForTrigger(trigger, downAt, pointerId) {
      close(false);
      suppressClickUntil = Date.now() + 500;
      const p = root.__agPrismPeriodicPicker;
      if (p && typeof p.open === 'function') { try { p.open(trigger); } catch {} return; }
      try {
        root.__agPeriodicPendingOpen = { trigger, pointerDownAt: downAt, pointerId: pointerId ?? 1, autoOpen: true };
        root.__agPrismSetting?.('{"action":"request-periodic-picker","reason":"pointerdown"}');
      } catch {}
    }

    function handleTriggerActivation(ev, isPointerDown) {
      if (destroyed || (isPointerDown && ev.button != null && ev.button !== 0)) return;
      const trigger = findTrigger(ev);
      if (trigger) {
        if (isHostTriggerLocked(trigger, null)) { cancelHold(); close(false); return; }
        if (passthroughOnce || hasBypassMod(ev)) { passthroughOnce = false; cancelHold(); close(false); return; }
        stopEvent(ev);
        if (isPointerDown) {
          suppressClickUntil = Date.now() + 550;
          if (isPeriodicEnabled() && typeof root.setTimeout === 'function') {
            cancelHold();
            const downAt = Date.now(), sx = Number(ev.clientX) || 0, sy = Number(ev.clientY) || 0, pid = ev.pointerId;
            const st = { trigger, downAt, sx, sy, pid, drifted: false, firedLong: false, timer: 0 };
            st.timer = root.setTimeout(() => {
              if (holdState !== st || destroyed || isHostTriggerLocked(trigger, null)) { cancelHold(); return; }
              st.timer = 0; st.firedLong = true; holdState = null;
              openPeriodicForTrigger(trigger, downAt, pid);
            }, 420);
            holdState = st;
            return;
          }
        } else if (Date.now() <= suppressClickUntil) return;
        if (open && activeTrigger === trigger) close(false);
        else tryOpenOrPassthrough(trigger);
        return;
      }
      if (open && ev.target && !isInsideOwnedPopup(ev.target)) close(false);
    }

    const onCapturePointerDown = (ev) => handleTriggerActivation(ev, true);
    const onCaptureClick = (ev) => handleTriggerActivation(ev, false);
    const onCapturePointerMove = (ev) => {
      if (!holdState || destroyed) return;
      const dx = (Number(ev.clientX) || 0) - holdState.sx, dy = (Number(ev.clientY) || 0) - holdState.sy;
      if (dx * dx + dy * dy >= 64) { holdState.drifted = true; cancelHold(); }
    };
    const onCapturePointerUp = (ev) => {
      clearNeighborPush();
      const st = holdState;
      if (!st || destroyed) return;
      cancelHold();
      if (st.firedLong || st.drifted || isHostTriggerLocked(st.trigger, null)) return;
      suppressClickUntil = Date.now() + 550;
      if (open && activeTrigger === st.trigger) close(false);
      else tryOpenOrPassthrough(st.trigger);
    };
    const onCapturePointerCancel = () => { clearNeighborPush(); cancelHold(); };
    const onCaptureMouseDown = (ev) => {
      if (destroyed || (ev.button != null && ev.button !== 0)) return;
      const trigger = findTrigger(ev);
      if (!trigger || isHostTriggerLocked(trigger, null) || passthroughOnce || hasBypassMod(ev)) return;
      stopEvent(ev);
    };

    const onKeyDown = (ev) => {
      if (destroyed || ev.defaultPrevented || ev.isComposing || ev.keyCode === 229) return;
      if (!open) {
        if (hasBypassMod(ev)) return;
        if (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'ArrowDown') return;
        const trigger = findTrigger(ev);
        if (!trigger || isHostTriggerLocked(trigger, null)) return;
        stopEvent(ev);
        tryOpenOrPassthrough(trigger);
        return;
      }
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (ev.key === 'Escape' && !ev.shiftKey) { stopEvent(ev); close(true); return; }
      if (isHostTriggerLocked(activeTrigger, hostCtx)) { close(false); return; }
      if ((ev.key === 'ArrowDown' || ev.key === 'ArrowUp') && !ev.shiftKey) {
        stopEvent(ev);
        kbdFocusIdx = (kbdFocusIdx + (ev.key === 'ArrowDown' ? 1 : -1) + catalog.length) % catalog.length;
        syncPortalInPlace(false);
        dom?.rows?.[kbdFocusIdx]?.btn?.scrollIntoView?.({ block: 'nearest' });
        return;
      }
      if ((ev.key === 'Enter' || ev.key === ' ') && !ev.shiftKey) {
        if (kbdFocusIdx >= 0 && kbdFocusIdx < catalog.length) { stopEvent(ev); selectModelIndex(kbdFocusIdx, true); }
        return;
      }
      if (ev.key === 'ArrowRight' && !ev.shiftKey && kbdFocusIdx >= 0 && catalog[kbdFocusIdx]?.isOrchEntry && plannerFamilies.length > 0 && !orchSubOpen) {
        stopEvent(ev);
        selectModelIndex(kbdFocusIdx, false);
        return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Tab') {
        if (ev.key !== 'Tab' && ev.shiftKey) return;
        const owner = getActiveEffortOwner();
        if (!owner || owner.efforts.length <= 1) return;
        stopEvent(ev);
        const dir = (ev.key === 'ArrowLeft' || (ev.key === 'Tab' && ev.shiftKey)) ? -1 : 1;
        const curIdx = Math.max(0, owner.efforts.indexOf(selectedEffort));
        selectEffortKey(owner.efforts[(curIdx + dir + owner.efforts.length) % owner.efforts.length], false);
      }
    };

    const onLayoutShift = () => schedulePosition();
    const onScrollShift = (ev) => {
      if (!open) return;
      if (ev?.target && isInsideOwnedPopup(ev.target)) return;
      schedulePosition();
    };

    const removeAllListeners = () => {
      const cap = [['pointerdown', onCapturePointerDown], ['pointermove', onCapturePointerMove], ['pointerup', onCapturePointerUp],
        ['pointercancel', onCapturePointerCancel], ['mousedown', onCaptureMouseDown], ['click', onCaptureClick], ['keydown', onKeyDown]];
      for (let i = 0; i < cap.length; i += 1) captureHost?.removeEventListener?.(cap[i][0], cap[i][1], true);
      doc?.removeEventListener?.('scroll', onScrollShift, true);
      root.removeEventListener?.('resize', onLayoutShift);
      root.removeEventListener?.('ag-borealis-sidebar-toggle', onLayoutShift);
    };
    const capBindings = [['pointerdown', onCapturePointerDown], ['pointermove', onCapturePointerMove], ['pointerup', onCapturePointerUp],
      ['pointercancel', onCapturePointerCancel], ['mousedown', onCaptureMouseDown], ['click', onCaptureClick], ['keydown', onKeyDown]];
    for (let i = 0; i < capBindings.length; i += 1) captureHost?.addEventListener?.(capBindings[i][0], capBindings[i][1], true);
    doc?.addEventListener?.('scroll', onScrollShift, true);
    root.addEventListener?.('resize', onLayoutShift, { passive: true });
    root.addEventListener?.('ag-borealis-sidebar-toggle', onLayoutShift);
    syncTriggerIcons();

    return {
      isOpen: () => open,
      refreshPolarity() { syncTriggerIcons(); if (open) { if (isHostTriggerLocked(activeTrigger, hostCtx)) close(false); else syncPortalInPlace(false); } },
      getDebugState: () => ({
        open, orchSubcardOpen: orchSubOpen, catalogCount: catalog.length, plannerCount: plannerFamilies.length,
        selectedModelIdx, selectedPlannerIdx, selectedEffort, kbdFocusIdx, styledTriggers: triggerIcons.size,
      }),
      close,
      destroy() {
        destroyed = true; cancelHold(); close(false); teardownPortalImmediate();
        doc?.documentElement?.removeAttribute?.('data-ag-br-mp-open');
        open = false; rememberedEffort.clear();
        for (const [trig, rec] of triggerIcons.entries()) { try { trig?.removeAttribute?.('data-ag-br-trig-icon'); rec.el?.remove?.(); } catch {} }
        triggerIcons.clear();
        for (const orig of hiddenTrigIcons) { try { orig?.removeAttribute?.('data-ag-br-orig-trig-icon'); } catch {} }
        hiddenTrigIcons.clear();
        removeAllListeners();
      },
    };
  }

  mods.createModelPickerController = createModelPickerController;
})(typeof window !== 'undefined' ? window : globalThis);
