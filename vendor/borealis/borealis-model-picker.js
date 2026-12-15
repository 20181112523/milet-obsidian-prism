(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TRIGGER_SEL = '[data-testid="model-selector-trigger"]';
  const EFFORT_ORDER = ['low', 'medium', 'high', 'xhigh'];
  const EFFORT_LABELS = { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra' };
  const POOL_TITLES = {
    gemini: { title: 'Gemini 池', tone: 'cobalt' },
    partner: { title: 'Claude / GPT 池', tone: 'sage' },
    other: { title: '其他模型', tone: 'cobalt' },
  };
  const POOL_ORDER = { gemini: 0, partner: 1, other: 2 };

  function classifyModelMeta(name, isOrch) {
    const low = String(name || '').toLowerCase();
    if (isOrch || low.includes('orchestrator')) return { pool: 'gemini', icon: 'orch' };
    if (low.includes('claude') || low.includes('anthropic') || low.includes('opus') || low.includes('sonnet') || low.includes('haiku')) {
      return { pool: 'partner', icon: 'claude' };
    }
    if (low.includes('gpt') || low.includes('codex') || low.includes('openai')) {
      return { pool: 'partner', icon: 'gpt' };
    }
    if (low.includes('gemini') || low.includes('neon') || low.includes('hydrogen') || low.includes('argon') || low.includes('flash')) {
      return { pool: 'gemini', icon: 'gemini' };
    }
    return { pool: 'other', icon: 'gemini' };
  }

  function normalizeEffortKey(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return '';
    if (s === 'xhigh' || s === 'extra' || s === 'extra high' || s === 'extra_high' || s === 'max') return 'xhigh';
    if (s === 'high') return 'high';
    if (s === 'medium' || s === 'med' || s === 'normal' || s === 'standard') return 'medium';
    if (s === 'low' || s === 'minimal' || s === 'min') return 'low';
    return '';
  }

  function parseEffortFromLabel(label, explicitEffort) {
    const direct = normalizeEffortKey(explicitEffort);
    if (direct) return direct;
    const raw = String(label || '');
    const m = raw.match(/\(([^)]+)\)\s*$/);
    if (m) {
      const inner = m[1].toLowerCase().replace(/\s+thinking$/i, '').trim();
      if (inner === 'xhigh' || inner === 'extra' || inner === 'extra high' || inner === 'max') return 'xhigh';
      if (inner === 'high') return 'high';
      if (inner === 'medium' || inner === 'med') return 'medium';
      if (inner === 'low' || inner === 'minimal') return 'low';
    }
    return '';
  }

  function stripEffortSuffix(label) {
    return String(label || '')
      .replace(/\s*\((?:low|minimal|medium|med|high|extra|extra\s+high|xhigh|max)(?:\s+thinking)?\)\s*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isOrchestratorOpt(opt) {
    if (!opt) return false;
    if (typeof opt === 'string') return /\borchestrator\b|编排|调度器/i.test(opt);
    return Boolean(opt.isOrchestrator) ||
      /\borchestrator\b|编排|调度器/i.test(String(opt.label || '')) ||
      /orchestrator/i.test(String(opt.modelId || opt.model || ''));
  }

  function isMapLike(val) {
    return Boolean(val && typeof val === 'object' && !Array.isArray(val) && typeof val.get === 'function' && typeof val.forEach === 'function');
  }

  function collectOptionsFromIndexEntry(entry) {
    if (Array.isArray(entry)) return entry;
    if (isMapLike(entry)) {
      const out = [];
      entry.forEach((opt, efKey) => {
        if (opt && typeof opt === 'object' && opt.label) {
          out.push(opt.effort ? opt : { ...opt, effort: efKey });
        }
      });
      return out;
    }
    return [];
  }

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

  /* Alternate-safe React Fiber traversal matching host-bridge.js:746-877 */
  function getReactFiber(el) {
    if (!el || typeof el !== 'object') return null;
    let raw = null;
    let isReplica = false;
    const keys = Object.keys(el);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')) {
        raw = el[k];
        isReplica = k === '__reactFiber$replica';
        break;
      }
    }
    if (!raw) return null;
    if (raw.alternate) {
      let rootFiber = raw;
      for (let guard = 0; rootFiber.return && guard < 80; guard += 1) rootFiber = rootFiber.return;
      if (rootFiber?.stateNode?.current && rootFiber.stateNode.current !== rootFiber) {
        return { fiber: raw.alternate, isReplica };
      }
    }
    return { fiber: raw, isReplica };
  }

  function readFiberContextFromElement(el) {
    const found = getReactFiber(el);
    if (!found) return null;
    let selectorCtx = null;
    let innerPopover = null;
    let outerPopover = null;
    let conversationId;
    let hasConvSelector = false;
    let globalModelCtx = null;
    let cur = found.fiber;

    for (let step = 0; cur && step < 500; step += 1, cur = cur.return) {
      const props = cur.memoizedProps;
      if (!props || typeof props !== 'object') continue;
      if (!selectorCtx && props.value && typeof props.value === 'object') {
        const val = props.value;
        if (isMapLike(val.effortIndex) && Array.isArray(val.modelOptions)) selectorCtx = val;
      }
      if (typeof props.setIsOpen === 'function' && typeof props.setSelectedModel === 'function' && Array.isArray(props.modelOptions)) {
        if (!innerPopover) innerPopover = props;
        outerPopover = props;
      }
      if (!hasConvSelector && 'conversationId' in props && 'placement' in props) {
        hasConvSelector = true;
        conversationId = props.conversationId;
      }
      if (!globalModelCtx && props.value && typeof props.value === 'object' && typeof props.value.setModelConfigByLabelForConversation === 'function') {
        globalModelCtx = props.value;
      }
      if (selectorCtx && outerPopover && hasConvSelector && globalModelCtx) break;
    }

    if (!selectorCtx && !innerPopover && !outerPopover && !globalModelCtx) return null;
    const pickFn = (obj, k) => (obj && typeof obj[k] === 'function' ? obj[k] : null);
    const modelOptions = outerPopover?.modelOptions || innerPopover?.modelOptions || selectorCtx?.modelOptions || globalModelCtx?.visibleModelConfigs || [];
    const selectedModel = outerPopover?.selectedModel || innerPopover?.selectedModel || selectorCtx?.selectedModel ||
      (globalModelCtx ? (hasConvSelector && typeof globalModelCtx.getModelConfigForConversation === 'function'
        ? globalModelCtx.getModelConfigForConversation(conversationId) : globalModelCtx.currentModelConfig) : null);

    return {
      isReplicaFiber: found.isReplica,
      effortIndex: isMapLike(selectorCtx?.effortIndex) ? selectorCtx.effortIndex : null,
      modelOptions: Array.isArray(modelOptions) ? modelOptions : [],
      selectedModel: selectedModel || null,
      orchestratorPlanners: Array.isArray(selectorCtx?.orchestratorPlanners) ? selectorCtx.orchestratorPlanners : null,
      orchestratorPlannerIndex: isMapLike(selectorCtx?.orchestratorPlannerIndex) ? selectorCtx.orchestratorPlannerIndex : null,
      orchestratorPick: selectorCtx?.orchestratorPick && typeof selectorCtx.orchestratorPick === 'object' ? selectorCtx.orchestratorPick : null,
      conversationId,
      setModelConfigByLabelForConversation: pickFn(globalModelCtx, 'setModelConfigByLabelForConversation'),
      setCurrentModelConfigByLabel: pickFn(globalModelCtx, 'setCurrentModelConfigByLabel'),
      unwrappedSetSelectedModel: pickFn(outerPopover, 'setSelectedModel') || pickFn(innerPopover, 'setSelectedModel') || pickFn(selectorCtx, 'setSelectedModel'),
      setIsOpen: pickFn(outerPopover, 'setIsOpen') || pickFn(innerPopover, 'setIsOpen') || pickFn(selectorCtx, 'setIsOpen'),
    };
  }

  function readRealHostModelContext(trigger, doc) {
    const fromTrigger = readFiberContextFromElement(trigger);
    if (fromTrigger) return fromTrigger;
    const panel = doc?.querySelector?.('[data-testid="model-selector-panel"]');
    return panel ? readFiberContextFromElement(panel) : null;
  }

  function buildCatalogFromFiber(ctx) {
    if (!ctx) return [];
    const items = [];
    const seenKeys = new Set();

    const lookupGroup = (map, label, base) => {
      if (!isMapLike(map)) return [];
      const direct = collectOptionsFromIndexEntry(map.get(base)) || [];
      if (direct.length > 0) return direct;
      const byLbl = collectOptionsFromIndexEntry(map.get(label));
      if (byLbl.length > 0) return byLbl;
      const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
      const target = slug(base);
      if (!target) return [];
      let hit = [];
      map.forEach((val, k) => {
        if (hit.length === 0 && slug(k) === target) hit = collectOptionsFromIndexEntry(val);
      });
      return hit;
    };

    const pushEntry = (displayName, optionList, isOrchPlan, orchSwitchOpt) => {
      const cleanName = String(displayName || '').trim();
      if (!cleanName || !Array.isArray(optionList) || optionList.length === 0) return;
      const dedupeKey = `${isOrchPlan ? 'orch:' : 'std:'}${cleanName.toLowerCase()}`;
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);

      const optionsByEffort = {};
      const efforts = [];
      for (let i = 0; i < optionList.length; i += 1) {
        const opt = optionList[i];
        if (!opt || typeof opt !== 'object' || !opt.label) continue;
        const ef = parseEffortFromLabel(opt.label, opt.effort);
        if (ef && !optionsByEffort[ef]) {
          optionsByEffort[ef] = opt;
          if (EFFORT_ORDER.includes(ef)) efforts.push(ef);
        }
      }
      efforts.sort((a, b) => EFFORT_ORDER.indexOf(a) - EFFORT_ORDER.indexOf(b));
      const meta = classifyModelMeta(cleanName, isOrchPlan);
      items.push({
        id: cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-') || `m-${items.length}`,
        pool: meta.pool,
        icon: meta.icon,
        name: cleanName,
        isOrchPlan: Boolean(isOrchPlan),
        orchSwitchOpt: orchSwitchOpt || null,
        tag: isOrchPlan ? '自动调度' : (efforts.length <= 1 ? '标准' : ''),
        efforts: efforts.length > 1 ? efforts : [],
        optionsByEffort,
        defaultOption: optionList[0],
        order: items.length,
      });
    };

    const orchModelOpt = ctx.modelOptions.find((o) => isOrchestratorOpt(o)) || null;
    if (orchModelOpt) {
      let plannerList = [];
      if (isMapLike(ctx.orchestratorPlannerIndex) && ctx.orchestratorPlannerIndex.size > 0) {
        const activePlan = ctx.orchestratorPick?.model || ctx.orchestratorPlanners?.[0];
        const planLabel = typeof activePlan === 'object' ? activePlan?.label : '';
        const planBase = stripEffortSuffix(planLabel);
        if (planBase) plannerList = lookupGroup(ctx.orchestratorPlannerIndex, planLabel, planBase);
        if (plannerList.length === 0) {
          ctx.orchestratorPlannerIndex.forEach((val) => {
            if (plannerList.length === 0) plannerList = collectOptionsFromIndexEntry(val);
          });
        }
      } else if (Array.isArray(ctx.orchestratorPlanners) && ctx.orchestratorPlanners.length > 0) {
        plannerList = ctx.orchestratorPlanners;
      }
      pushEntry(
        stripEffortSuffix(orchModelOpt.label) || 'Orchestrator',
        plannerList.length > 0 ? plannerList : [orchModelOpt],
        true,
        orchModelOpt
      );
    }

    /* Group flat modelOptions by base name (preserves real 2.41.1 ordering + effortIndex nested Maps) */
    const stdGrouped = new Map();
    for (let i = 0; i < ctx.modelOptions.length; i += 1) {
      const opt = ctx.modelOptions[i];
      if (!opt || typeof opt !== 'object' || !opt.label || isOrchestratorOpt(opt)) continue;
      const base = stripEffortSuffix(opt.label) || String(opt.label).trim();
      if (!stdGrouped.has(base)) stdGrouped.set(base, []);
      stdGrouped.get(base).push(opt);
    }
    stdGrouped.forEach((flatList, base) => {
      const idxList = lookupGroup(ctx.effortIndex, flatList[0].label, base);
      const merged = idxList.length >= flatList.length ? idxList : flatList;
      pushEntry(base, merged, false, null);
    });

    if (items.length === 0 && isMapLike(ctx.effortIndex)) {
      ctx.effortIndex.forEach((val, key) => {
        const list = collectOptionsFromIndexEntry(val);
        if (list.length === 0) return;
        const base = stripEffortSuffix(list[0].label) || String(key || '').trim();
        pushEntry(base, list, isOrchestratorOpt(base), null);
      });
    }

    items.sort((a, b) => {
      const pa = POOL_ORDER[a.pool] ?? 9;
      const pb = POOL_ORDER[b.pool] ?? 9;
      return pa !== pb ? pa - pb : a.order - b.order;
    });
    return items;
  }

  /* Exact _commitAgOpt priority from vendor/effort-slider/upstream-client.js:918-958 */
  function commitSelectionToHost(ctx, model, effort, triggerEl) {
    if (!ctx || !model) return false;
    const targetOption = (model.optionsByEffort && model.optionsByEffort[effort]) || model.defaultOption;
    if (!targetOption || !targetOption.label) return false;

    try {
      if (ctx.isReplicaFiber && typeof ctx.unwrappedSetSelectedModel === 'function') {
        ctx.unwrappedSetSelectedModel(targetOption);
        return true;
      }
      if (model.isOrchPlan) {
        if (model.orchSwitchOpt && !isOrchestratorOpt(ctx.selectedModel) && typeof ctx.setModelConfigByLabelForConversation === 'function') {
          ctx.setModelConfigByLabelForConversation(model.orchSwitchOpt.label, ctx.conversationId, false);
        }
        if (typeof ctx.orchestratorPick?.select === 'function' && targetOption.value !== undefined) {
          ctx.orchestratorPick.select(targetOption.value);
          try { ctx.setIsOpen?.(false); } catch {}
          return true;
        }
      }
      if (typeof ctx.setModelConfigByLabelForConversation === 'function') {
        ctx.setModelConfigByLabelForConversation(targetOption.label, ctx.conversationId, false);
        try { ctx.setIsOpen?.(false); } catch {}
        return true;
      }
      if (typeof ctx.unwrappedSetSelectedModel === 'function') {
        const d = triggerEl?.ownerDocument || root.document;
        const scope = triggerEl?.closest?.('[data-testid="agent-input-box"],[data-testid="conversation-view"]');
        const ed = scope?.querySelector?.('[contenteditable="true"]') || d?.querySelector?.('[contenteditable="true"]');
        const prevFocus = d?.activeElement;
        const onFocus = (ev) => { ev?.stopPropagation?.(); try { ed?.blur?.(); } catch {} };
        ed?.addEventListener?.('focus', onFocus, true);
        try {
          ctx.unwrappedSetSelectedModel(targetOption);
          if (ed && d?.activeElement === ed) {
            try { ed.blur?.(); } catch {}
            if (prevFocus && prevFocus !== ed) { try { prevFocus.focus?.(); } catch {} }
          }
        } finally {
          ed?.removeEventListener?.('focus', onFocus, true);
        }
        try { ctx.setIsOpen?.(false); } catch {}
        return true;
      }
      if (typeof ctx.setCurrentModelConfigByLabel === 'function') {
        ctx.setCurrentModelConfigByLabel(targetOption.label);
        try { ctx.setIsOpen?.(false); } catch {}
        return true;
      }
    } catch {}
    return false;
  }

  function closeCompetingPopups(ctx) {
    try { delete root.__agPeriodicPendingOpen; } catch {}
    try { ctx?.setIsOpen?.(false); } catch {}
    try { root.__agPrismPeriodicPicker?.close?.(); } catch {}
  }

  function createModelPickerController() {
    const doc = root.document;
    const captureHost = typeof root.addEventListener === 'function' ? root : doc;
    let portal = null;
    let activeTrigger = null;
    let hostCtx = null;
    let open = false;
    let catalog = [];
    let selectedModelIdx = 0;
    let selectedEffort = 'high';
    let kbdFocusIdx = -1;
    let passthroughOnce = false;
    let suppressClickUntil = 0;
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
      if (!portal) return;
      const mercury = portal.querySelector('.ag-br-mp-mercury');
      const target = portal.querySelector('.ag-br-mp-row[aria-selected="true"]');
      if (!mercury || !target) return;
      const topOffset = target.offsetTop || 8;
      const h = target.offsetHeight || 34;
      mercury.style.transform = `translateY(${Math.max(0, topOffset - 8)}px)`;
      mercury.style.height = `${h}px`;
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

    function selectModelIndex(idx) {
      selectedModelIdx = idx;
      kbdFocusIdx = idx;
      const nextModel = catalog[selectedModelIdx];
      if (!nextModel) return;
      if (nextModel.efforts.length > 0 && !nextModel.efforts.includes(selectedEffort)) {
        selectedEffort = nextModel.efforts[nextModel.efforts.length - 1];
      }
      commitSelectionToHost(hostCtx, nextModel, selectedEffort, activeTrigger);
      renderPortal();
    }

    function renderPortal() {
      if (!portal || catalog.length === 0) return;
      portal.replaceChildren();
      const topSheet = doc.createElement('div');
      topSheet.className = 'ag-br-mp-sheet-top';
      topSheet.setAttribute('role', 'listbox');
      topSheet.setAttribute('aria-label', 'Borealis Model Picker');
      const mercury = doc.createElement('div');
      mercury.className = 'ag-br-mp-mercury';
      topSheet.appendChild(mercury);

      const liveQuotas = mods.prismCompat?.readLiveQuotas?.(activeTrigger) || { gemini: null, partner: null };
      let lastPool = '';
      catalog.forEach((m, idx) => {
        const poolKey = m.pool || 'gemini';
        if (poolKey !== lastPool) { appendPoolHeader(topSheet, poolKey, lastPool !== '', liveQuotas); lastPool = poolKey; }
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
        const rightSpan = doc.createElement('span');
        rightSpan.className = idx === selectedModelIdx ? 'ag-br-mp-check' : 'ag-br-mp-tag';
        rightSpan.textContent = idx === selectedModelIdx ? '✓' : (m.tag || '');
        row.appendChild(leftWrap);
        row.appendChild(rightSpan);
        row.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); selectModelIndex(idx); });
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
              ev.preventDefault(); ev.stopPropagation(); clearNeighborPush();
              selectedEffort = ef;
              commitSelectionToHost(hostCtx, curModel, selectedEffort, activeTrigger);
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
      if (typeof root.requestAnimationFrame === 'function') root.requestAnimationFrame(syncMercuryPill);
      else syncMercuryPill();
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
      hostCtx = null;
    }

    function matchActiveModel(ctx, trigger, list) {
      const selLabel = String(ctx?.selectedModel?.label || trigger?.textContent || '').replace(/\s+/g, ' ').trim();
      const selLow = selLabel.toLowerCase();
      let idx = -1;
      let eff = parseEffortFromLabel(selLabel, ctx?.selectedModel?.effort) || 'high';
      for (let i = 0; i < list.length; i += 1) {
        const m = list[i];
        const byEf = m.optionsByEffort || {};
        for (const [ef, opt] of Object.entries(byEf)) {
          if (opt?.label && String(opt.label).toLowerCase() === selLow) {
            idx = i;
            eff = ef;
            break;
          }
        }
        if (idx >= 0) break;
        if (m.defaultOption?.label && String(m.defaultOption.label).toLowerCase() === selLow) {
          idx = i;
          break;
        }
      }
      if (idx < 0) {
        idx = list.findIndex((m) => selLow.includes(m.name.toLowerCase()));
      }
      if (idx < 0) idx = 0;
      const cur = list[idx];
      if (cur && cur.efforts.length > 0 && !cur.efforts.includes(eff)) {
        eff = cur.efforts[cur.efforts.length - 1];
      }
      return { idx, eff };
    }

    function tryOpenOrPassthrough(trigger) {
      const ctx = readRealHostModelContext(trigger, doc);
      const list = buildCatalogFromFiber(ctx);
      if (!ctx || list.length === 0) {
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
      catalog = list;
      const matched = matchActiveModel(ctx, trigger, catalog);
      selectedModelIdx = matched.idx;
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
      renderPortal();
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
        renderPortal();
        portal?.querySelector?.('[data-kbd-focus="true"]')?.scrollIntoView?.({ block: 'nearest' });
        return;
      }
      if (ev.key === 'Enter' || ev.key === ' ') {
        if (kbdFocusIdx >= 0 && kbdFocusIdx < catalog.length) { stopEvent(ev); selectModelIndex(kbdFocusIdx); }
        return;
      }
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'Tab') {
        const m = catalog[selectedModelIdx];
        if (!m || m.efforts.length <= 1) return;
        stopEvent(ev);
        const dir = (ev.key === 'ArrowLeft' || (ev.key === 'Tab' && ev.shiftKey)) ? -1 : 1;
        const curIdx = Math.max(0, m.efforts.indexOf(selectedEffort));
        selectedEffort = m.efforts[(curIdx + dir + m.efforts.length) % m.efforts.length];
        commitSelectionToHost(hostCtx, m, selectedEffort, activeTrigger);
        renderPortal();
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
      getDebugState: () => ({ open, catalogCount: catalog.length, selectedModelIdx, selectedEffort, kbdFocusIdx }),
      close,
      destroy() {
        destroyed = true;
        close(false);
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
