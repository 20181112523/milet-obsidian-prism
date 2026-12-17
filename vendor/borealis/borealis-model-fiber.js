(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const EFFORT_ORDER = ['low', 'medium', 'high', 'xhigh'];
  const EFFORT_LABELS = { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'XHigh' };
  const POOL_TITLES = {
    gemini: { title: 'Gemini 池', tone: 'cobalt' },
    partner: { title: 'Claude / GPT 池', tone: 'sage' },
    other: { title: '其他模型', tone: 'cobalt' },
  };
  const POOL_ORDER = { gemini: 0, partner: 1, other: 2 };
  const lc = (s) => String(s || '').toLowerCase();
  const tr = (s) => String(s || '').trim();
  const cl = (s) => String(s || '').replace(/\s+/g, ' ').trim();
  const isFn = (v) => typeof v === 'function';
  const isObj = (v) => Boolean(v && typeof v === 'object');
  const isArr = Array.isArray;
  const isMap = (v) => Boolean(isObj(v) && !isArr(v) && isFn(v.get) && isFn(v.forEach));
  const pickFn = (o, k) => (o && isFn(o[k]) ? o[k] : null);
  const slugId = (s, fb) => lc(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || fb;

  function classifyModelMeta(name, isOrch) {
    const s = lc(name);
    if (isOrch || s.includes('orchestrator')) return { pool: 'gemini', icon: 'orch' };
    if (/claude|anthropic|opus|sonnet|haiku/.test(s)) return { pool: 'partner', icon: 'claude' };
    if (/gpt|codex|openai/.test(s)) return { pool: 'partner', icon: 'gpt' };
    if (/gemini|neon|hydrogen|argon|flash|carbon/.test(s)) return { pool: 'gemini', icon: 'gemini' };
    return { pool: 'other', icon: 'gemini' };
  }

  function normEf(raw) {
    const s = tr(raw).toLowerCase();
    if (!s) return '';
    if (/^(?:xhigh|extra(?:[\s_]?high)?|max)$/.test(s)) return 'xhigh';
    if (s === 'high') return 'high';
    if (/^(?:medium|med|normal|standard)$/.test(s)) return 'medium';
    if (/^(?:low|min(?:imal)?)$/.test(s)) return 'low';
    return '';
  }

  function parseEf(label, exp) {
    const d = normEf(exp);
    if (d) return d;
    const raw = String(label || ''), m = raw.match(/\(([^)]+)\)\s*$/);
    if (m) { const k = normEf(m[1].toLowerCase().replace(/\s+thinking$/i, '').trim()); if (k) return k; }
    const t = raw.match(/\s+(extra\s+high|xhigh|extra|max|high|medium|med|low|minimal)(?:\s+thinking)?\s*$/i);
    return t ? normEf(t[1]) : '';
  }

  const stripEf = (label) => cl(String(label || '')
    .replace(/\s*\((?:low|minimal|medium|med|high|extra|extra\s+high|xhigh|max)(?:\s+thinking)?\)\s*$/i, '')
    .replace(/\s+(?:extra\s+high|xhigh|high|medium|low|minimal)(?:\s+thinking)?\s*$/i, ''));

  const isOrchOpt = (o) => {
    if (!o) return false;
    if (typeof o === 'string') return /\borchestrator\b|编排|调度器/i.test(o);
    return Boolean(o.isOrchestrator) || /\borchestrator\b|编排|调度器/i.test(String(o.label || '')) || /orchestrator/i.test(String(o.modelId || o.model || ''));
  };

  const isHid = (o) => !isObj(o) || Boolean(o.hidden || o.isHidden || o.isDeprecated || o.deprecated);

  function normIdx(rawIdx, list) {
    const out = new Map();
    const add = (base, ek, o) => { let b = out.get(base); if (!b) { b = new Map(); out.set(base, b); } if (!b.has(ek)) b.set(ek, o); };
    if (isArr(list)) {
      for (let i = 0; i < list.length; i += 1) {
        const o = list[i];
        if (!o || o.isCustom || typeof o.label !== 'string' || isOrchOpt(o)) continue;
        const ef = parseEf(o.label, o.effort), base = ef && stripEf(o.label);
        if (base) add(base, ef, o);
      }
    }
    if (!isMap(rawIdx)) return out;
    rawIdx.forEach((inner, rawKey) => {
      let derived = '';
      const entries = [];
      const visit = (o, ek) => {
        if (!isObj(o)) return;
        if (!derived && typeof o.label === 'string') derived = stripEf(o.label);
        const nk = normEf(ek) || parseEf(o.label, o.effort);
        if (nk) entries.push([nk, o]);
      };
      if (isMap(inner)) inner.forEach(visit);
      else if (isArr(inner)) for (let i = 0; i < inner.length; i += 1) visit(inner[i]);
      const key = derived || tr(rawKey);
      if (key) for (let i = 0; i < entries.length; i += 1) add(key, entries[i][0], entries[i][1]);
    });
    return out;
  }

  function colEntry(entry) {
    if (isArr(entry)) return entry;
    if (!isMap(entry)) return [];
    const out = [];
    entry.forEach((o, ek) => { if (isObj(o) && o.label) out.push(o.effort ? o : { ...o, effort: ek }); });
    return out;
  }

  /* Alternate-safe React Fiber traversal matching upstream-client.js:836-870 */
  function getFiber(el) {
    if (!isObj(el)) return null;
    let raw = null, isR = false;
    const keys = Object.keys(el);
    for (let i = 0; i < keys.length; i += 1) {
      const k = keys[i];
      if (k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$')) { raw = el[k]; isR = k === '__reactFiber$replica'; break; }
    }
    if (!raw) return null;
    if (raw.alternate) {
      let rf = raw;
      for (let g = 0; rf.return && g < 80; g += 1) rf = rf.return;
      if (rf?.stateNode?.current && rf.stateNode.current !== rf) return { f: raw.alternate, r: isR };
    }
    return { f: raw, r: isR };
  }

  function readFiberCtx(el) {
    const found = getFiber(el);
    if (!found) return null;
    let sc = null, ip = null, op = null, cid, hasC = false, gc = null, oPref = null, cur = found.f;
    for (let step = 0; cur && step < 500; step += 1, cur = cur.return) {
      const p = cur.memoizedProps;
      if (!isObj(p)) continue;
      const v = p.value;
      if (!sc && isObj(v) && isMap(v.effortIndex) && isArr(v.modelOptions)) sc = v;
      if (isFn(p.setIsOpen) && isFn(p.setSelectedModel) && isArr(p.modelOptions)) { if (!ip) ip = p; op = p; }
      if (!hasC && 'conversationId' in p && 'placement' in p) { hasC = true; cid = p.conversationId; }
      if (!gc && isObj(v) && isFn(v.setModelConfigByLabelForConversation)) gc = v;
      if (!oPref && isObj(v)) {
        try { oPref = v.getPrefValue?.('orchestratorModel') || v.getState?.()?.getPrefValue?.('orchestratorModel') || null; } catch {}
      }
      if (sc && op && hasC && gc && (oPref || !sc.orchestratorPlanners?.length)) break;
    }
    if (!sc && !ip && !op && !gc) return null;
    const opts = op?.modelOptions || ip?.modelOptions || sc?.modelOptions || gc?.visibleModelConfigs || [];
    const sel = op?.selectedModel || ip?.selectedModel || sc?.selectedModel
      || (gc ? (hasC && isFn(gc.getModelConfigForConversation) ? gc.getModelConfigForConversation(cid) : gc.currentModelConfig) : null);
    const pls = isArr(sc?.orchestratorPlanners) ? sc.orchestratorPlanners : [];
    const pk = (k) => pickFn(op, k) || pickFn(ip, k) || pickFn(sc, k);
    return {
      isR: found.r,
      disabled: Boolean(op?.disabled || ip?.disabled || sc?.disabled || op?.isDisabled || ip?.isDisabled || sc?.isDisabled || op?.locked || sc?.locked),
      grps: isArr(sc?.groups) ? sc.groups : [],
      efIdx: normIdx(sc?.effortIndex, opts),
      opts: isArr(opts) ? opts : [],
      selectedModel: sel || null,
      oPl: pls,
      oPlIdx: normIdx(sc?.orchestratorPlannerIndex, pls),
      oDef: sc?.orchestratorDefaultPlanner || null,
      oPref: oPref || null,
      oPick: isObj(sc?.orchestratorPick) ? sc.orchestratorPick : null,
      cid,
      setConv: pickFn(gc, 'setModelConfigByLabelForConversation'),
      setCur: pickFn(gc, 'setCurrentModelConfigByLabel'),
      setSel: pk('setSelectedModel'),
      setIsOpen: pk('setIsOpen'),
    };
  }

  function readRealHostModelContext(trigger, doc) {
    const f = readFiberCtx(trigger);
    if (f) return f;
    const p = doc?.querySelector?.('[data-testid="model-selector-panel"]');
    return p ? readFiberCtx(p) : null;
  }

  function lookupGrp(map, label, base) {
    if (!isMap(map)) return [];
    const d = colEntry(map.get(base));
    if (d.length) return d;
    const b = colEntry(map.get(label));
    if (b.length) return b;
    const slug = (s) => lc(s).replace(/[^a-z0-9]+/g, ''), tgt = slug(base);
    if (!tgt) return [];
    let hit = [];
    map.forEach((v, k) => { if (!hit.length && slug(k) === tgt) hit = colEntry(v); });
    return hit;
  }

  function extractEf(list) {
    const optionsByEffort = {}, efforts = [];
    for (let i = 0; i < list.length; i += 1) {
      const o = list[i];
      if (!isObj(o) || !o.label) continue;
      const ef = parseEf(o.label, o.effort);
      if (ef && !optionsByEffort[ef]) {
        optionsByEffort[ef] = o;
        if (EFFORT_ORDER.includes(ef)) efforts.push(ef);
      }
    }
    efforts.sort((a, b) => EFFORT_ORDER.indexOf(a) - EFFORT_ORDER.indexOf(b));
    return { optionsByEffort, efforts: efforts.length > 1 ? efforts : [] };
  }

  function collectVis(ctx) {
    const grps = isArr(ctx?.grps) ? ctx.grps : [], out = [];
    for (let i = 0; i < grps.length; i += 1) {
      const os = grps[i]?.options;
      if (!isArr(os)) continue;
      for (let j = 0; j < os.length; j += 1) if (isObj(os[j]) && os[j].label && !isHid(os[j])) out.push(os[j]);
    }
    if (out.length) return { os: out, fg: true };
    const raw = isArr(ctx?.opts) ? ctx.opts : [];
    return { os: raw.filter((o) => isObj(o) && o.label && !isHid(o)), fg: false };
  }

  function buildPlanners(ctx) {
    const fams = [], seen = new Set(), grp = new Map(), raw = isArr(ctx?.oPl) ? ctx.oPl : [];
    for (let i = 0; i < raw.length; i += 1) {
      const o = raw[i];
      if (!isObj(o) || !o.label || isHid(o)) continue;
      const base = stripEf(o.label) || tr(o.label);
      if (!grp.has(base)) grp.set(base, []);
      grp.get(base).push(o);
    }
    const push = (base, list) => {
      const clean = tr(base);
      if (!clean || !isArr(list) || !list.length) return;
      const k = lc(clean);
      if (seen.has(k)) return;
      seen.add(k);
      const { optionsByEffort, efforts } = extractEf(list), meta = classifyModelMeta(clean, false);
      fams.push({ id: `planner-${slugId(clean, String(fams.length))}`, name: clean, icon: meta.icon, pool: meta.pool, efforts, optionsByEffort, defaultOption: list[0], rawOptions: list });
    };
    grp.forEach((fl, base) => {
      const il = lookupGrp(ctx?.oPlIdx, fl[0].label, base);
      push(base, il.length >= fl.length ? il : fl);
    });
    if (isMap(ctx?.oPlIdx)) {
      ctx.oPlIdx.forEach((v, k) => {
        const list = colEntry(v).filter((o) => !isHid(o));
        if (list.length) push(stripEf(list[0].label) || tr(k), list);
      });
    }
    return fams;
  }

  function buildCatalogFromFiber(ctx) {
    if (!ctx) return { models: [], plannerFamilies: [] };
    const models = [], seen = new Set(), plannerFamilies = buildPlanners(ctx), { os: vis, fg } = collectVis(ctx);

    const oC = vis.filter(isOrchOpt);
    if (oC.length) {
      let pO = oC[0];
      if (!fg && oC.length > 1) {
        pO = oC.find((o) => /neon/i.test(`${o.label} ${o.modelId || ''}`))
          || oC.find((o) => !/argon/i.test(`${o.label} ${o.modelId || ''}`)) || oC[0];
      }
      const dId = lc(tr(pO.modelId ?? pO.value ?? pO.model ?? ''));
      models.push({
        id: slugId(`orchestrator-${dId}`, 'orchestrator'), pool: 'gemini', icon: 'orch', name: 'Orchestrator',
        rawOrchLabel: cl(pO.label), isOrchEntry: true, orchOption: pO, tag: '', efforts: [], optionsByEffort: {}, defaultOption: pO, order: 0,
      });
    }

    const pushStd = (name, list) => {
      const cn = tr(name);
      if (!cn || !isArr(list) || !list.length) return;
      const dk = `std:${lc(cn)}`;
      if (seen.has(dk)) return;
      seen.add(dk);
      const { optionsByEffort, efforts } = extractEf(list), meta = classifyModelMeta(cn, false);
      models.push({
        id: slugId(cn, `m-${models.length}`), pool: meta.pool, icon: meta.icon, name: cn,
        isOrchEntry: false, orchOption: null, tag: efforts.length <= 1 ? '标准' : '',
        efforts, optionsByEffort, defaultOption: list[0], order: models.length,
      });
    };

    const sGrp = new Map();
    for (let i = 0; i < vis.length; i += 1) {
      const o = vis[i];
      if (!isObj(o) || !o.label || isOrchOpt(o)) continue;
      const base = stripEf(o.label) || tr(o.label);
      if (!sGrp.has(base)) sGrp.set(base, []);
      sGrp.get(base).push(o);
    }
    sGrp.forEach((fl, base) => {
      const il = lookupGrp(ctx.efIdx, fl[0].label, base).filter((o) => !isHid(o));
      pushStd(base, il.length >= fl.length ? il : fl);
    });
    if (!models.length && isMap(ctx.efIdx)) {
      ctx.efIdx.forEach((v, k) => {
        const list = colEntry(v).filter((o) => !isHid(o));
        if (!list.length) return;
        const base = stripEf(list[0].label) || tr(k);
        if (!isOrchOpt(base)) pushStd(base, list);
      });
    }

    models.sort((a, b) => {
      const pa = POOL_ORDER[a.pool] ?? 9, pb = POOL_ORDER[b.pool] ?? 9;
      return pa !== pb ? pa - pb : a.order - b.order;
    });
    return { models, plannerFamilies };
  }

  function matchPlanner(ctx, fams) {
    if (!fams.length) return { pIdx: 0, eff: 'high' };
    const cands = [ctx?.oPick?.model, ctx?.oPref, ctx?.oDef];
    for (let c = 0; c < cands.length; c += 1) {
      const ref = cands[c];
      if (!ref) continue;
      for (let i = 0; i < fams.length; i += 1) {
        const fam = fams[i], raw = fam.rawOptions || [];
        for (let j = 0; j < raw.length; j += 1) {
          const o = raw[j];
          const hit = isObj(ref) ? (o === ref || (ref.value !== undefined && o.value === ref.value) || (ref.label && o.label === ref.label))
            : (o.value === ref || o.modelId === ref || o.label === ref);
          if (hit) return { pIdx: i, eff: parseEf(o.label, o.effort) || fam.efforts[fam.efforts.length - 1] || 'high' };
        }
      }
    }
    const f0 = fams[0];
    return { pIdx: 0, eff: f0.efforts[f0.efforts.length - 1] || 'high' };
  }

  function matchActiveState(ctx, trigger, models, plannerFamilies) {
    const selLabel = cl(ctx?.selectedModel?.label || trigger?.textContent || ''), selLow = lc(selLabel);
    const selVal = ctx?.selectedModel?.value, selMid = ctx?.selectedModel?.modelId;
    let idx = -1, eff = parseEf(selLabel, ctx?.selectedModel?.effort) || 'high';

    for (let i = 0; i < models.length; i += 1) {
      const m = models[i];
      if (m.isOrchEntry && m.orchOption) {
        const oo = m.orchOption;
        if ((selVal !== undefined && oo.value === selVal) || (selMid && oo.modelId === selMid) || (oo.label && lc(oo.label) === selLow) || isOrchOpt(ctx?.selectedModel) || isOrchOpt(selLabel)) {
          idx = i; break;
        }
      }
      const byEf = m.optionsByEffort || {};
      for (const ef in byEf) {
        if (byEf[ef]?.label && lc(byEf[ef].label) === selLow) { idx = i; eff = ef; break; }
      }
      if (idx >= 0) break;
      if (m.defaultOption?.label && lc(m.defaultOption.label) === selLow) { idx = i; break; }
    }
    if (idx < 0) {
      let best = -1;
      for (let i = 0; i < models.length; i += 1) {
        const nm = lc(models[i].name);
        if (nm && selLow.includes(nm) && nm.length > best) { best = nm.length; idx = i; }
      }
    }
    if (idx < 0) idx = 0;
    const pm = matchPlanner(ctx, plannerFamilies), cur = models[idx];
    if (cur?.isOrchEntry && plannerFamilies.length) eff = pm.eff;
    else if (cur && cur.efforts.length && !cur.efforts.includes(eff)) eff = cur.efforts[cur.efforts.length - 1];
    return { idx, pIdx: pm.pIdx, eff };
  }

  function commitStandardOption(ctx, opt, trig) {
    if (!ctx || !opt || !opt.label) return false;
    const done = () => { ctx.selectedModel = opt; try { ctx.setIsOpen?.(false); } catch {} return true; };
    try {
      if (ctx.isR && isFn(ctx.setSel)) { ctx.setSel(opt); ctx.selectedModel = opt; return true; }
      if (isFn(ctx.setConv)) { ctx.setConv(opt.label, ctx.cid, false); return done(); }
      if (isFn(ctx.setSel)) {
        const d = trig?.ownerDocument || root.document;
        const sc = trig?.closest?.('[data-testid="agent-input-box"],[data-testid="conversation-view"]');
        const ed = sc?.querySelector?.('[contenteditable="true"]') || d?.querySelector?.('[contenteditable="true"]');
        const pf = d?.activeElement;
        const onF = (ev) => { ev?.stopPropagation?.(); try { ed?.blur?.(); } catch {} };
        ed?.addEventListener?.('focus', onF, true);
        try {
          ctx.setSel(opt);
          if (ed && d?.activeElement === ed) {
            try { ed.blur?.(); } catch {}
            if (pf && pf !== ed) { try { pf.focus?.(); } catch {} }
          }
        } finally { ed?.removeEventListener?.('focus', onF, true); }
        return done();
      }
      if (isFn(ctx.setCur)) { ctx.setCur(opt.label); return done(); }
    } catch {}
    return false;
  }

  function commitOrchestratorPlanner(ctx, orchModel, pOpt, trig) {
    if (!ctx || !pOpt) return false;
    try {
      if (orchModel?.orchOption && (!ctx.selectedModel || ctx.selectedModel.label !== orchModel.orchOption.label)) {
        commitStandardOption(ctx, orchModel.orchOption, trig);
      }
      if (isFn(ctx.oPick?.select) && pOpt.value !== undefined) {
        ctx.oPick.select(pOpt.value);
        try { ctx.setIsOpen?.(false); } catch {}
        return true;
      }
      if (pOpt.label) return commitStandardOption(ctx, pOpt, trig);
    } catch {}
    return false;
  }

  mods.modelFiber = {
    EFFORT_ORDER, EFFORT_LABELS, POOL_TITLES, classifyModelMeta,
    readRealHostModelContext, buildCatalogFromFiber, matchActiveState,
    commitStandardOption, commitOrchestratorPlanner,
  };
})(typeof window !== 'undefined' ? window : globalThis);
