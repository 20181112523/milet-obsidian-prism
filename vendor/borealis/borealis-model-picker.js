(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TRIGGER_SEL = '[data-testid="model-selector-trigger"]';
  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';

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
      svg.appendChild(svgEl(doc, 'path', { d: 'M8 1.6L9.7 6.3L14.4 8L9.7 9.7L8 14.4L6.3 9.7L1.6 8L6.3 6.3Z', stroke: 'currentColor', 'stroke-width': '1.3', 'stroke-linejoin': 'round' }));
    }
    return svg;
  }

  function buildCheckIcon(doc) {
    const wrap = doc.createElement('span');
    wrap.className = 'ag-br-mp-check';
    wrap.setAttribute('aria-hidden', 'true');
    const svg = svgEl(doc, 'svg', { viewBox: '0 0 14 14', width: '13', height: '13', fill: 'none' });
    svg.appendChild(svgEl(doc, 'path', {
      d: 'M2.6 7.3L5.6 10.3L11.5 4.1',
      stroke: 'currentColor', 'stroke-width': '1.75', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
    }));
    wrap.appendChild(svg);
    return wrap;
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
    const triggerIcons = new Map();
    const hiddenTrigIcons = new Set();
    const closingPortals = new Set();
    let portal = null;
    let dom = null;
    let activeTrigger = null;
    let prevAriaExpanded = null;
    let hadAriaExpanded = false;
    let hostCtx = null;
    let open = false;
    let closeTimer = 0;
    let catalog = [];
    let plannerFamilies = [];
    let selectedModelIdx = 0;
    let selectedPlannerIdx = 0;
    let selectedEffort = 'high';
    let kbdFocusIdx = -1;
    let passthroughOnce = false;
    let suppressClickUntil = 0;
    let destroyed = false;

    function isHostTriggerLocked(trigger, ctx) {
      if (!trigger || trigger.isConnected === false) return true;
      if (trigger.disabled === true) return true;
      if (trigger.getAttribute?.('aria-disabled') === 'true') return true;
      if (trigger.getAttribute?.('data-disabled') === 'true' || trigger.hasAttribute?.('disabled')) return true;
      if (ctx?.disabled === true) return true;
      return false;
    }

    function pruneHiddenTriggerIcons() {
      for (const orig of Array.from(hiddenTrigIcons)) {
        if (!orig || orig.isConnected === false) hiddenTrigIcons.delete(orig);
      }
    }

    function syncTriggerIcons() {
      if (destroyed || !doc?.querySelectorAll) return;
      pruneHiddenTriggerIcons();
      const triggers = doc.querySelectorAll(TRIGGER_SEL);
      for (let i = 0; i < triggers.length; i += 1) {
        const trig = triggers[i];
        const text = String(trig.textContent || '');
        const meta = mf?.classifyModelMeta ? mf.classifyModelMeta(text, /orchestrator|编排/i.test(text)) : { icon: 'gemini' };
        const kind = meta.icon || 'gemini';

        const orig = trig.querySelector?.('[data-testid="model-selector-icon"], img, svg:not(.ag-br-mp-trig-icon):not(.lucide-chevron-down):not(.lucide-chevron-up)');
        if (orig && !orig.closest?.(`[${OWNED_ATTR}="1"]`)) {
          if (orig.getAttribute('data-ag-br-orig-trig-icon') !== '1') {
            orig.setAttribute('data-ag-br-orig-trig-icon', '1');
            hiddenTrigIcons.add(orig);
          }
        }
        trig.setAttribute('data-ag-br-trig-icon', '1');
        const prev = triggerIcons.get(trig);
        if (prev && prev.kind === kind && prev.el.parentNode === trig) continue;
        if (prev?.el) { try { prev.el.remove(); } catch {} }
        const wrap = doc.createElement('span');
        wrap.className = 'ag-br-mp-trig-icon';
        wrap.setAttribute(OWNED_ATTR, '1');
        wrap.setAttribute('aria-hidden', 'true');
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
      const pw = Math.min(328, vw - 24);
      const left = Math.max(12, Math.min(vw - pw - 12, r.left));
      const bottom = Math.max(16, vh - anchorTop + 10);
      portal.style.left = `${Math.round(left)}px`;
      portal.style.bottom = `${Math.round(bottom)}px`;
    }

    function syncMercuryPill(instant) {
      if (!dom?.mercury || !dom?.rows) return;
      const target = dom.rows[selectedModelIdx]?.btn;
      if (!target) return;
      if (instant) dom.mercury.setAttribute('data-instant', 'true');
      else dom.mercury.removeAttribute('data-instant');
      const y = target.offsetTop || 9;
      const h = target.offsetHeight || 32;
      dom.mercury.style.transform = `translate3d(0, ${y}px, 0)`;
      dom.mercury.style.height = `${h}px`;
      dom.mercury.setAttribute('data-ready', 'true');
      if (instant) {
        void dom.mercury.offsetWidth;
        dom.mercury.removeAttribute('data-instant');
      }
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

    function syncPortalInPlace(instantMercury) {
      if (!dom || !portal || catalog.length === 0) return;
      const curModel = catalog[selectedModelIdx] || catalog[0];
      const activePool = curModel?.pool || 'gemini';

      if (dom.poolHeads) {
        for (const [pk, headEl] of dom.poolHeads.entries()) {
          headEl.setAttribute('data-active-pool', pk === activePool ? 'true' : 'false');
        }
      }

      for (let i = 0; i < dom.rows.length; i += 1) {
        const entry = dom.rows[i];
        const m = catalog[i];
        const isSel = i === selectedModelIdx;
        entry.btn.setAttribute('aria-selected', String(isSel));
        if (i === kbdFocusIdx && kbdFocusIdx !== selectedModelIdx) entry.btn.setAttribute('data-kbd-focus', 'true');
        else entry.btn.removeAttribute('data-kbd-focus');
        entry.tagSpan.textContent = m.tag || '';
        entry.tagSpan.hidden = !m.tag;
      }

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
      if (typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(() => syncMercuryPill(Boolean(instantMercury)));
      } else {
        syncMercuryPill(Boolean(instantMercury));
      }
    }

    function selectModelIndex(idx) {
      if (idx < 0 || idx >= catalog.length) return;
      if (isHostTriggerLocked(activeTrigger, hostCtx)) { close(false); return; }
      const nextModel = catalog[idx];
      const nextOwner = (nextModel.isOrchEntry && plannerFamilies.length > 0)
        ? (plannerFamilies[selectedPlannerIdx] || plannerFamilies[0])
        : nextModel;
      const nextEffort = pickEffortForOwner(nextOwner);
      const targetOpt = nextModel.isOrchEntry
        ? (nextModel.orchOption || nextModel.defaultOption)
        : ((nextModel.optionsByEffort && nextModel.optionsByEffort[nextEffort]) || nextModel.defaultOption);

      const committed = Boolean(mf?.commitStandardOption?.(hostCtx, targetOpt, activeTrigger));
      if (!committed) return;

      selectedModelIdx = idx;
      kbdFocusIdx = idx;
      selectedEffort = nextEffort;
      if (nextOwner && nextOwner.efforts.length > 1) rememberedEffort.set(nextOwner.id, selectedEffort);
      closeCompetingPopups(hostCtx);
      syncPortalInPlace(false);
      syncTriggerIcons();
    }

    function selectPlannerIndex(pIdx) {
      if (pIdx < 0 || pIdx >= plannerFamilies.length) return;
      if (isHostTriggerLocked(activeTrigger, hostCtx)) { close(false); return; }
      const fam = plannerFamilies[pIdx];
      const nextEffort = pickEffortForOwner(fam);
      const opt = (fam.optionsByEffort && fam.optionsByEffort[nextEffort]) || fam.defaultOption;
      const committed = Boolean(mf?.commitOrchestratorPlanner?.(hostCtx, catalog[selectedModelIdx], opt, activeTrigger));
      if (!committed) return;

      selectedPlannerIdx = pIdx;
      selectedEffort = nextEffort;
      if (fam.efforts.length > 1) rememberedEffort.set(fam.id, selectedEffort);
      closeCompetingPopups(hostCtx);
      syncPortalInPlace(false);
    }

    function selectEffortKey(ef) {
      if (isHostTriggerLocked(activeTrigger, hostCtx)) { close(false); return; }
      const owner = getActiveEffortOwner();
      if (!owner || !owner.efforts || !owner.efforts.includes(ef)) return;
      const curModel = catalog[selectedModelIdx];
      const opt = (owner.optionsByEffort && owner.optionsByEffort[ef]) || owner.defaultOption;
      const committed = curModel?.isOrchEntry && plannerFamilies.length > 0
        ? Boolean(mf?.commitOrchestratorPlanner?.(hostCtx, curModel, opt, activeTrigger))
        : Boolean(mf?.commitStandardOption?.(hostCtx, opt, activeTrigger));
      if (!committed) return;

      selectedEffort = ef;
      rememberedEffort.set(owner.id, ef);
      closeCompetingPopups(hostCtx);
      syncPortalInPlace(false);
    }

    function appendPoolHeader(parent, poolKey, addSpacer, liveQuotas) {
      const meta = POOL_TITLES[poolKey] || POOL_TITLES.other;
      const head = doc.createElement('div');
      head.className = addSpacer ? 'ag-br-mp-pool-head is-spaced' : 'ag-br-mp-pool-head';
      head.setAttribute('data-pool', poolKey);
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
        fill.className = 'ag-br-mp-pool-fill';
        fill.style.width = `${Math.max(0, Math.min(100, qInfo.pct))}%`;
        track.appendChild(fill);
        right.appendChild(qTxt);
        right.appendChild(track);
        head.appendChild(right);
      }
      parent.appendChild(head);
      return head;
    }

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
      const poolHeads = new Map();
      let lastPool = '';
      for (let idx = 0; idx < catalog.length; idx += 1) {
        const m = catalog[idx];
        const poolKey = m.pool || 'gemini';
        if (poolKey !== lastPool) {
          const headEl = appendPoolHeader(topSheet, poolKey, lastPool !== '', liveQuotas);
          poolHeads.set(poolKey, headEl);
          lastPool = poolKey;
        }
        const row = doc.createElement('button');
        row.type = 'button';
        row.className = 'ag-br-mp-row';
        row.setAttribute('role', 'option');
        row.setAttribute('data-model-id', m.id);

        const leftWrap = doc.createElement('span');
        leftWrap.className = 'ag-br-mp-row-left';
        leftWrap.appendChild(buildModelIcon(doc, m.icon || 'gemini', 'ag-br-mp-icon'));
        const nameSpan = doc.createElement('span');
        nameSpan.className = 'ag-br-mp-row-name';
        nameSpan.textContent = m.name;
        leftWrap.appendChild(nameSpan);

        const rightWrap = doc.createElement('span');
        rightWrap.className = 'ag-br-mp-row-right';
        const tagSpan = doc.createElement('span');
        tagSpan.className = 'ag-br-mp-tag';
        rightWrap.appendChild(tagSpan);
        rightWrap.appendChild(buildCheckIcon(doc));

        row.appendChild(leftWrap);
        row.appendChild(rightWrap);
        row.addEventListener('click', (ev) => {
          ev.preventDefault();
          ev.stopPropagation();
          selectModelIndex(idx);
        });
        topSheet.appendChild(row);
        rows.push({ btn: row, tagSpan });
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
      dom = { topSheet, botSheet, mercury, rows, poolHeads, plannerWrap, plannerPills, effortHint, effortStage, effortSegs };
    }

    function teardownPortalImmediate() {
      if (closeTimer) {
        root.clearTimeout?.(closeTimer);
        closeTimer = 0;
      }
      for (const dead of Array.from(closingPortals)) {
        try { dead?.remove?.(); } catch {}
      }
      closingPortals.clear();
      portal?.remove();
      portal = null;
      dom = null;
    }

    function close(focusTrigger) {
      if (!open && !portal && !activeTrigger) return;
      open = false;
      kbdFocusIdx = -1;
      clearNeighborPush();
      doc?.documentElement?.removeAttribute?.('data-ag-br-mp-open');
      if (activeTrigger) {
        try {
          if (hadAriaExpanded && prevAriaExpanded !== null) {
            activeTrigger.setAttribute('aria-expanded', prevAriaExpanded);
          } else {
            activeTrigger.removeAttribute('aria-expanded');
          }
        } catch {}
        if (focusTrigger) activeTrigger.focus?.();
      }
      activeTrigger = null;
      prevAriaExpanded = null;
      hadAriaExpanded = false;
      hostCtx = null;
      if (portal) {
        const deadPortal = portal;
        deadPortal.setAttribute('data-open', '0');
        portal = null;
        dom = null;
        if (typeof root.setTimeout === 'function') {
          closingPortals.add(deadPortal);
          if (closeTimer) { root.clearTimeout?.(closeTimer); closeTimer = 0; }
          closeTimer = root.setTimeout(() => {
            closeTimer = 0;
            for (const dead of Array.from(closingPortals)) {
              try { dead?.remove?.(); } catch {}
            }
            closingPortals.clear();
          }, 150);
        } else {
          deadPortal.remove();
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
        if (typeof root.setTimeout === 'function') {
          root.setTimeout(() => { try { trigger.click(); } catch {} }, 0);
        } else {
          try { trigger.click(); } catch {}
        }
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
      selectedModelIdx = matched.idx;
      selectedPlannerIdx = matched.pIdx;
      selectedEffort = matched.eff;
      kbdFocusIdx = selectedModelIdx;
      open = true;
      trigger.setAttribute('aria-expanded', 'true');

      portal = doc.createElement('div');
      portal.className = 'ag-br-mp-portal';
      portal.setAttribute(OWNED_ATTR, '1');
      portal.setAttribute('data-testid', 'borealis-model-picker');
      portal.setAttribute('data-open', '0');
      (doc.body || doc.documentElement).appendChild(portal);
      buildPortalShell();
      syncPortalInPlace(true);
      if (typeof root.requestAnimationFrame === 'function') {
        root.requestAnimationFrame(() => {
          if (portal && open) portal.setAttribute('data-open', '1');
        });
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
        if (isHostTriggerLocked(trigger, null)) { close(false); return; }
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
      const trigger = findTrigger(ev);
      if (!trigger || isHostTriggerLocked(trigger, null) || passthroughOnce || hasBypassMod(ev)) return;
      stopEvent(ev);
    };

    const onKeyDown = (ev) => {
      if (destroyed) return;
      if (!open) {
        if (ev.isComposing || hasBypassMod(ev)) return;
        if (ev.key !== 'Enter' && ev.key !== ' ' && ev.key !== 'ArrowDown') return;
        const trigger = findTrigger(ev);
        if (!trigger || isHostTriggerLocked(trigger, null)) return;
        stopEvent(ev);
        tryOpenOrPassthrough(trigger);
        return;
      }
      if (ev.key === 'Escape') { stopEvent(ev); close(true); return; }
      if (isHostTriggerLocked(activeTrigger, hostCtx)) { close(false); return; }
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        stopEvent(ev);
        kbdFocusIdx = (kbdFocusIdx + (ev.key === 'ArrowDown' ? 1 : -1) + catalog.length) % catalog.length;
        syncPortalInPlace(false);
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
    syncTriggerIcons();

    return {
      isOpen: () => open,
      refreshPolarity() {
        syncTriggerIcons();
        if (open) {
          if (isHostTriggerLocked(activeTrigger, hostCtx)) close(false);
          else syncPortalInPlace(false);
        }
      },
      getDebugState: () => ({
        open,
        catalogCount: catalog.length,
        plannerCount: plannerFamilies.length,
        selectedModelIdx,
        selectedPlannerIdx,
        selectedEffort,
        kbdFocusIdx,
        styledTriggers: triggerIcons.size,
      }),
      close,
      destroy() {
        destroyed = true;
        close(false);
        teardownPortalImmediate();
        doc?.documentElement?.removeAttribute?.('data-ag-br-mp-open');
        open = false;
        rememberedEffort.clear();
        for (const [trig, rec] of triggerIcons.entries()) {
          try { trig?.removeAttribute?.('data-ag-br-trig-icon'); } catch {}
          try { rec.el?.remove?.(); } catch {}
        }
        triggerIcons.clear();
        for (const orig of hiddenTrigIcons) {
          try { orig?.removeAttribute?.('data-ag-br-orig-trig-icon'); } catch {}
        }
        hiddenTrigIcons.clear();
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
