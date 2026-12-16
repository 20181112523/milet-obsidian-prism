(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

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
    if (low.includes('gemini') || low.includes('neon') || low.includes('hydrogen') || low.includes('argon') || low.includes('flash') || low.includes('carbon')) {
      return { pool: 'gemini', icon: 'gemini' };
    }
    return { pool: 'other', icon: 'gemini' };
  }

  function normalizeEffortKey(raw) {
    const s = String(raw || '').trim().toLowerCase();
    if (!s) return '';
    if (s === 'xhigh' || s === 'extra' || s === 'extra high' || s === 'extra_high' || s === 'extrahigh' || s === 'max') return 'xhigh';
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
      const k = normalizeEffortKey(inner);
      if (k) return k;
    }
    const tail = raw.match(/\s+(extra\s+high|xhigh|extra|max|high|medium|med|low|minimal)(?:\s+thinking)?\s*$/i);
    if (tail) {
      const k2 = normalizeEffortKey(tail[1]);
      if (k2) return k2;
    }
    return '';
  }

  function stripEffortSuffix(label) {
    return String(label || '')
      .replace(/\s*\((?:low|minimal|medium|med|high|extra|extra\s+high|xhigh|max)(?:\s+thinking)?\)\s*$/i, '')
      .replace(/\s+(?:extra\s+high|xhigh|high|medium|low|minimal)(?:\s+thinking)?\s*$/i, '')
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

  function slugId(s, fallback) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || fallback;
  }

  /* Upstream-aligned effortIndex normalization (guarantees exact 3-tier Carbon / 4-tier Neon / locked tiers) */
  function normalizeEffortIndex(rawIndex, optionList) {
    const out = new Map();
    if (Array.isArray(optionList)) {
      for (let i = 0; i < optionList.length; i += 1) {
        const opt = optionList[i];
        if (!opt || opt.isCustom || typeof opt.label !== 'string' || isOrchestratorOpt(opt)) continue;
        const ef = parseEffortFromLabel(opt.label, opt.effort);
        if (!ef) continue;
        const base = stripEffortSuffix(opt.label);
        if (!base) continue;
        let bucket = out.get(base);
        if (!bucket) { bucket = new Map(); out.set(base, bucket); }
        if (!bucket.has(ef)) bucket.set(ef, opt);
      }
    }
    if (!isMapLike(rawIndex)) return out;
    rawIndex.forEach((inner, rawKey) => {
      let derivedBase = '';
      const entries = [];
      if (isMapLike(inner)) {
        inner.forEach((o, ek) => {
          if (!o || typeof o !== 'object') return;
          if (!derivedBase && typeof o.label === 'string') derivedBase = stripEffortSuffix(o.label);
          const nk = normalizeEffortKey(ek) || parseEffortFromLabel(o.label, o.effort);
          if (nk) entries.push([nk, o]);
        });
      } else if (Array.isArray(inner)) {
        for (let i = 0; i < inner.length; i += 1) {
          const o = inner[i];
          if (!o || typeof o !== 'object') continue;
          if (!derivedBase && typeof o.label === 'string') derivedBase = stripEffortSuffix(o.label);
          const nk = parseEffortFromLabel(o.label, o.effort);
          if (nk) entries.push([nk, o]);
        }
      }
      const key = derivedBase || String(rawKey || '').trim();
      if (!key || entries.length === 0) return;
      let merged = out.get(key);
      if (!merged) { merged = new Map(); out.set(key, merged); }
      for (let i = 0; i < entries.length; i += 1) {
        const [nk, opt] = entries[i];
        if (!merged.has(nk)) merged.set(nk, opt);
      }
    });
    return out;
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

  /* Alternate-safe React Fiber traversal matching upstream-client.js:836-870 */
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
    let orchPref = null;
    let cur = found.fiber;

    for (let step = 0; cur && step < 500; step += 1, cur = cur.return) {
      const props = cur.memoizedProps;
      if (!props || typeof props !== 'object') continue;
      const val = props.value;
      if (!selectorCtx && val && typeof val === 'object') {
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
      if (!globalModelCtx && val && typeof val === 'object' && typeof val.setModelConfigByLabelForConversation === 'function') {
        globalModelCtx = val;
      }
      if (!orchPref && val && typeof val === 'object') {
        try {
          orchPref = val.getPrefValue?.('orchestratorModel') || val.getState?.()?.getPrefValue?.('orchestratorModel') || null;
        } catch {}
      }
      if (selectorCtx && outerPopover && hasConvSelector && globalModelCtx && (orchPref || !selectorCtx.orchestratorPlanners?.length)) break;
    }

    if (!selectorCtx && !innerPopover && !outerPopover && !globalModelCtx) return null;
    const pickFn = (obj, k) => (obj && typeof obj[k] === 'function' ? obj[k] : null);
    const modelOptions = outerPopover?.modelOptions || innerPopover?.modelOptions || selectorCtx?.modelOptions || globalModelCtx?.visibleModelConfigs || [];
    const selectedModel = outerPopover?.selectedModel || innerPopover?.selectedModel || selectorCtx?.selectedModel ||
      (globalModelCtx ? (hasConvSelector && typeof globalModelCtx.getModelConfigForConversation === 'function'
        ? globalModelCtx.getModelConfigForConversation(conversationId) : globalModelCtx.currentModelConfig) : null);
    const planners = Array.isArray(selectorCtx?.orchestratorPlanners) ? selectorCtx.orchestratorPlanners : [];

    return {
      isReplicaFiber: found.isReplica,
      disabled: Boolean(
        outerPopover?.disabled || innerPopover?.disabled || selectorCtx?.disabled ||
        outerPopover?.isDisabled || innerPopover?.isDisabled || selectorCtx?.isDisabled ||
        outerPopover?.locked || selectorCtx?.locked
      ),
      groups: Array.isArray(selectorCtx?.groups) ? selectorCtx.groups : [],
      effortIndex: normalizeEffortIndex(selectorCtx?.effortIndex, modelOptions),
      modelOptions: Array.isArray(modelOptions) ? modelOptions : [],
      selectedModel: selectedModel || null,
      orchestratorPlanners: planners,
      orchestratorPlannerIndex: normalizeEffortIndex(selectorCtx?.orchestratorPlannerIndex, planners),
      orchestratorDefaultPlanner: selectorCtx?.orchestratorDefaultPlanner || null,
      orchestratorPref: orchPref || null,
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

  function lookupGroup(map, label, base) {
    if (!isMapLike(map)) return [];
    const direct = collectOptionsFromIndexEntry(map.get(base));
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
  }

  function extractEffortBucket(optionList) {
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
    return { optionsByEffort, efforts: efforts.length > 1 ? efforts : [] };
  }

  function isHiddenOrDeprecatedOpt(opt) {
    if (!opt || typeof opt !== 'object') return true;
    return Boolean(opt.hidden || opt.isHidden || opt.isDeprecated || opt.deprecated);
  }

  function collectVisibleHostOptions(ctx) {
    const groups = Array.isArray(ctx?.groups) ? ctx.groups : [];
    const grouped = [];
    for (let i = 0; i < groups.length; i += 1) {
      const opts = groups[i]?.options;
      if (!Array.isArray(opts)) continue;
      for (let j = 0; j < opts.length; j += 1) {
        const o = opts[j];
        if (o && typeof o === 'object' && o.label && !isHiddenOrDeprecatedOpt(o)) grouped.push(o);
      }
    }
    if (grouped.length > 0) return { options: grouped, fromGroups: true };
    const raw = Array.isArray(ctx?.modelOptions) ? ctx.modelOptions : [];
    return {
      options: raw.filter((o) => o && typeof o === 'object' && o.label && !isHiddenOrDeprecatedOpt(o)),
      fromGroups: false,
    };
  }

  function buildPlannerFamilies(ctx) {
    const families = [];
    const seen = new Set();
    const grouped = new Map();
    const rawPlanners = Array.isArray(ctx?.orchestratorPlanners) ? ctx.orchestratorPlanners : [];

    for (let i = 0; i < rawPlanners.length; i += 1) {
      const opt = rawPlanners[i];
      if (!opt || typeof opt !== 'object' || !opt.label || isHiddenOrDeprecatedOpt(opt)) continue;
      const base = stripEffortSuffix(opt.label) || String(opt.label).trim();
      if (!grouped.has(base)) grouped.set(base, []);
      grouped.get(base).push(opt);
    }

    const pushPlanner = (base, list) => {
      const clean = String(base || '').trim();
      if (!clean || !Array.isArray(list) || list.length === 0) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      const { optionsByEffort, efforts } = extractEffortBucket(list);
      const meta = classifyModelMeta(clean, false);
      families.push({
        id: `planner-${slugId(clean, String(families.length))}`,
        name: clean,
        icon: meta.icon,
        pool: meta.pool,
        efforts,
        optionsByEffort,
        defaultOption: list[0],
        rawOptions: list,
      });
    };

    grouped.forEach((flatList, base) => {
      const idxList = lookupGroup(ctx?.orchestratorPlannerIndex, flatList[0].label, base);
      pushPlanner(base, idxList.length >= flatList.length ? idxList : flatList);
    });

    if (isMapLike(ctx?.orchestratorPlannerIndex)) {
      ctx.orchestratorPlannerIndex.forEach((val, key) => {
        const list = collectOptionsFromIndexEntry(val).filter((o) => !isHiddenOrDeprecatedOpt(o));
        if (list.length === 0) return;
        pushPlanner(stripEffortSuffix(list[0].label) || String(key || '').trim(), list);
      });
    }
    return families;
  }

  function buildCatalogFromFiber(ctx) {
    if (!ctx) return { models: [], plannerFamilies: [] };
    const models = [];
    const seenKeys = new Set();
    const plannerFamilies = buildPlannerFamilies(ctx);
    const { options: visibleOptions, fromGroups } = collectVisibleHostOptions(ctx);

    /* 1. Single unified Orchestrator entry from native selectorCtx.groups (0 retired Argon / duplicate Carbon rows) */
    const orchCandidates = visibleOptions.filter((opt) => isOrchestratorOpt(opt));
    if (orchCandidates.length > 0) {
      let primaryOrch = orchCandidates[0];
      if (!fromGroups && orchCandidates.length > 1) {
        primaryOrch = orchCandidates.find((o) => /neon/i.test(`${o.label} ${o.modelId || ''}`)) ||
          orchCandidates.find((o) => !/argon/i.test(`${o.label} ${o.modelId || ''}`)) ||
          orchCandidates[0];
      }
      const distinctId = String(primaryOrch.modelId ?? primaryOrch.value ?? primaryOrch.model ?? '').trim().toLowerCase();
      models.push({
        id: slugId(`orchestrator-${distinctId}`, 'orchestrator'),
        pool: 'gemini',
        icon: 'orch',
        name: 'Orchestrator',
        rawOrchLabel: String(primaryOrch.label).replace(/\s+/g, ' ').trim(),
        isOrchEntry: true,
        orchOption: primaryOrch,
        tag: '',
        efforts: [],
        optionsByEffort: {},
        defaultOption: primaryOrch,
        order: 0,
      });
    }

    /* 2. Standard models from visible host groups (preserves exact host 4-tier Neon / 3-tier Carbon / Opus / Sonnet) */
    const pushStd = (displayName, optionList) => {
      const cleanName = String(displayName || '').trim();
      if (!cleanName || !Array.isArray(optionList) || optionList.length === 0) return;
      const dedupeKey = `std:${cleanName.toLowerCase()}`;
      if (seenKeys.has(dedupeKey)) return;
      seenKeys.add(dedupeKey);
      const { optionsByEffort, efforts } = extractEffortBucket(optionList);
      const meta = classifyModelMeta(cleanName, false);
      models.push({
        id: slugId(cleanName, `m-${models.length}`),
        pool: meta.pool,
        icon: meta.icon,
        name: cleanName,
        isOrchEntry: false,
        orchOption: null,
        tag: efforts.length <= 1 ? '标准' : '',
        efforts,
        optionsByEffort,
        defaultOption: optionList[0],
        order: models.length,
      });
    };

    const stdGrouped = new Map();
    for (let i = 0; i < visibleOptions.length; i += 1) {
      const opt = visibleOptions[i];
      if (!opt || typeof opt !== 'object' || !opt.label || isOrchestratorOpt(opt)) continue;
      const base = stripEffortSuffix(opt.label) || String(opt.label).trim();
      if (!stdGrouped.has(base)) stdGrouped.set(base, []);
      stdGrouped.get(base).push(opt);
    }
    stdGrouped.forEach((flatList, base) => {
      const idxList = lookupGroup(ctx.effortIndex, flatList[0].label, base).filter((o) => !isHiddenOrDeprecatedOpt(o));
      pushStd(base, idxList.length >= flatList.length ? idxList : flatList);
    });

    if (models.length === 0 && isMapLike(ctx.effortIndex)) {
      ctx.effortIndex.forEach((val, key) => {
        const list = collectOptionsFromIndexEntry(val).filter((o) => !isHiddenOrDeprecatedOpt(o));
        if (list.length === 0) return;
        const base = stripEffortSuffix(list[0].label) || String(key || '').trim();
        if (!isOrchestratorOpt(base)) pushStd(base, list);
      });
    }

    models.sort((a, b) => {
      const pa = POOL_ORDER[a.pool] ?? 9;
      const pb = POOL_ORDER[b.pool] ?? 9;
      return pa !== pb ? pa - pb : a.order - b.order;
    });
    return { models, plannerFamilies };
  }

  function matchPlannerIndex(ctx, plannerFamilies) {
    if (!plannerFamilies.length) return { pIdx: 0, eff: 'high' };
    const candidates = [ctx?.orchestratorPick?.model, ctx?.orchestratorPref, ctx?.orchestratorDefaultPlanner];
    for (let c = 0; c < candidates.length; c += 1) {
      const ref = candidates[c];
      if (!ref) continue;
      for (let i = 0; i < plannerFamilies.length; i += 1) {
        const fam = plannerFamilies[i];
        const rawOpts = fam.rawOptions || [];
        for (let j = 0; j < rawOpts.length; j += 1) {
          const o = rawOpts[j];
          const hit = typeof ref === 'object'
            ? (o === ref || (ref.value !== undefined && o.value === ref.value) || (ref.label && o.label === ref.label))
            : (o.value === ref || o.modelId === ref || o.label === ref);
          if (hit) {
            return { pIdx: i, eff: parseEffortFromLabel(o.label, o.effort) || fam.efforts[fam.efforts.length - 1] || 'high' };
          }
        }
      }
    }
    const first = plannerFamilies[0];
    return { pIdx: 0, eff: first.efforts[first.efforts.length - 1] || 'high' };
  }

  function matchActiveState(ctx, trigger, models, plannerFamilies) {
    const selLabel = String(ctx?.selectedModel?.label || trigger?.textContent || '').replace(/\s+/g, ' ').trim();
    const selLow = selLabel.toLowerCase();
    const selVal = ctx?.selectedModel?.value;
    const selMid = ctx?.selectedModel?.modelId;
    let idx = -1;
    let eff = parseEffortFromLabel(selLabel, ctx?.selectedModel?.effort) || 'high';

    for (let i = 0; i < models.length; i += 1) {
      const m = models[i];
      if (m.isOrchEntry && m.orchOption) {
        const sameVal = selVal !== undefined && m.orchOption.value === selVal;
        const sameMid = selMid && m.orchOption.modelId === selMid;
        const sameLbl = m.orchOption.label && String(m.orchOption.label).toLowerCase() === selLow;
        if (sameVal || sameMid || sameLbl || isOrchestratorOpt(ctx?.selectedModel) || isOrchestratorOpt(selLabel)) {
          idx = i;
          break;
        }
      }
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
      let bestLen = -1;
      for (let i = 0; i < models.length; i += 1) {
        const nm = models[i].name.toLowerCase();
        if (nm && selLow.includes(nm) && nm.length > bestLen) {
          bestLen = nm.length;
          idx = i;
        }
      }
    }
    if (idx < 0) idx = 0;

    const plannerMatch = matchPlannerIndex(ctx, plannerFamilies);
    const cur = models[idx];
    if (cur?.isOrchEntry && plannerFamilies.length > 0) eff = plannerMatch.eff;
    else if (cur && cur.efforts.length > 0 && !cur.efforts.includes(eff)) eff = cur.efforts[cur.efforts.length - 1];
    return { idx, pIdx: plannerMatch.pIdx, eff };
  }

  function commitStandardOption(ctx, targetOption, triggerEl) {
    if (!ctx || !targetOption || !targetOption.label) return false;
    try {
      if (ctx.isReplicaFiber && typeof ctx.unwrappedSetSelectedModel === 'function') {
        ctx.unwrappedSetSelectedModel(targetOption);
        ctx.selectedModel = targetOption;
        return true;
      }
      if (typeof ctx.setModelConfigByLabelForConversation === 'function') {
        ctx.setModelConfigByLabelForConversation(targetOption.label, ctx.conversationId, false);
        ctx.selectedModel = targetOption;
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
          ctx.selectedModel = targetOption;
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
        ctx.selectedModel = targetOption;
        try { ctx.setIsOpen?.(false); } catch {}
        return true;
      }
    } catch {}
    return false;
  }

  function commitOrchestratorPlanner(ctx, orchModel, plannerOpt, triggerEl) {
    if (!ctx || !plannerOpt) return false;
    try {
      if (orchModel?.orchOption && (!ctx.selectedModel || ctx.selectedModel.label !== orchModel.orchOption.label)) {
        commitStandardOption(ctx, orchModel.orchOption, triggerEl);
      }
      if (typeof ctx.orchestratorPick?.select === 'function' && plannerOpt.value !== undefined) {
        ctx.orchestratorPick.select(plannerOpt.value);
        try { ctx.setIsOpen?.(false); } catch {}
        return true;
      }
      if (plannerOpt.label) return commitStandardOption(ctx, plannerOpt, triggerEl);
    } catch {}
    return false;
  }

  mods.modelFiber = {
    EFFORT_ORDER,
    EFFORT_LABELS,
    POOL_TITLES,
    classifyModelMeta,
    readRealHostModelContext,
    buildCatalogFromFiber,
    matchActiveState,
    commitStandardOption,
    commitOrchestratorPlanner,
  };
})(typeof window !== 'undefined' ? window : globalThis);
