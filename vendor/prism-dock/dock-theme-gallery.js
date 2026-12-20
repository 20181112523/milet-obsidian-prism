// Obsidian Prism Dock -- On-Demand Multi-Theme Studio Poster Gallery & Push/Slide Detail Space
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;
  const A = Array.isArray, S = String, Fn = (v) => typeof v === 'function', O = (v) => Boolean(v && typeof v === 'object' && !A(v));
  const POLL_MS = 250, STYLE_ID = 'ag-prism-theme-gallery-css';
  const _st = (fn, ms) => (G.setTimeout || setTimeout)(fn, ms), _ct = (id) => { try { (G.clearTimeout || clearTimeout)(id); } catch {} };
  const hasAstra = (ctx) => { try { const s = ctx?.state; return Boolean((ctx?.doc || G.document)?.documentElement?.hasAttribute?.('data-astra-engine') || s?.dlcState?.astraInstalled || s?.dlc?.astraInstalled || s?.config?.__astraInstalled); } catch { return false; } };
  const keepBasePalette = (p) => (/^(obsidian|warm|claude)$/.test(S(p || '')) ? S(p) : 'obsidian');
  const getRm = (win) => {
    const r = win?.__agPrismThemeReadme || G.__agPrismThemeReadme || null;
    if (r && Fn(r.renderAstraCard)) return r;
    if (typeof require === 'function') { try { return require('./dock-theme-readme.js'); } catch {} }
    return null;
  };
  const getCovers = (win) => {
    const c = win?.__agPrismThemeCovers || G.__agPrismThemeCovers || null;
    if (c && Fn(c.renderThemeCover)) return c;
    if (typeof require === 'function') {
      try { const r = require('./dock-theme-covers.js'); if (r && Fn(r.renderThemeCover)) return r; } catch {}
    }
    return null;
  };
  const lt = (ctx, key, vars) => {
    const c = getCovers(ctx?.win || G.window || G);
    if (Fn(c?.lt)) return c.lt(ctx, key, vars);
    return S(key || '');
  };
  const fmtMb = (b) => `${(Math.max(0, Number(b) || 0) / 1048576).toFixed(1)} MB`;
  const fmtSize = (ctx, bytes) => {
    const fn = ctx?.formatBytes || G.__agPrismDockUiKit?.formatBytes;
    return Fn(fn) ? fn(bytes) : fmtMb(bytes);
  };
  const resolveThemeId = (pack) => {
    const explicit = typeof pack?.themeId === 'string' ? pack.themeId.trim() : '';
    if (explicit) return explicit;
    const id = S(pack?.id || '').trim();
    return id.startsWith('theme-') && id.length > 6 ? id.slice(6) : id;
  };
  const resolveDark = (ctx, cfg) => {
    if (Fn(ctx?.isDark)) { try { const v = ctx.isDark(); if (typeof v === 'boolean') return v; } catch {} }
    const o = S(cfg?.themeOverride || '').trim();
    if (o === 'dark' || o === 'light') return o === 'dark';
    const st = ctx?.state || {}, cd = st.resolvedTheme || st.effectiveTheme || st.hostTheme || st.activeTheme || st.theme;
    if (cd === 'light' || cd === 'dark') return cd === 'dark';
    try { const a = (ctx?.doc || G.document)?.documentElement?.getAttribute?.('data-ag-cs-theme'); if (a === 'light' || a === 'dark') return a === 'dark'; } catch {}
    return true;
  };
  const isWallpaperOn = (ctx) => {
    const st = ctx?.state || {}, sw = (ctx?.store || G.__agPrismDockStore)?.getState?.()?.wallpaper;
    if (st.wallpaper?.config?.enabled || st.wallpaper?.enabled || sw?.config?.enabled || sw?.enabled) return true;
    try {
      const h = (ctx?.doc || G.document)?.documentElement, l = h?.getAttribute?.('data-ag-wp-live');
      return h?.getAttribute?.('data-ag-prism-wallpaper') === 'on' || l === '1' || l === 'dark' || l === 'light';
    } catch { return false; }
  };
  const ensureGalleryStyle = (ctx, hostEl) => {
    try {
      const doc = ctx?.doc || hostEl?.ownerDocument || G.document;
      const css = getCovers(ctx?.win || G.window || G)?.GAL_CSS || '';
      if (!doc || !css || !Fn(doc.createElement)) return;
      const rn = Fn(hostEl?.getRootNode) ? hostEl.getRootNode() : null;
      const box = (rn && rn !== hostEl && (rn.host || rn.nodeType === 11)) ? rn : (ctx?.shadow && Fn(ctx.shadow.appendChild) ? ctx.shadow : doc.head);
      if (!box || !Fn(box.appendChild)) return;
      let s = (Fn(box.getElementById) ? box.getElementById(STYLE_ID) : null) || (Fn(box.querySelector) ? box.querySelector(`#${STYLE_ID}`) : null);
      if (!s) { s = doc.createElement('style'); s.id = STYLE_ID; s.setAttribute?.('data-ag-prism-owned', '1'); s.textContent = css; box.appendChild(s); }
      else if (s.textContent !== css) s.textContent = css;
    } catch {}
  };
  function elFactory(ctx) {
    const doc = ctx?.doc || G.document;
    return (tag, props = null, ...children) => {
      if (Fn(ctx?.el)) return ctx.el(tag, props, ...children);
      const node = doc.createElement(tag);
      if (props) {
        for (const [k, v] of Object.entries(props)) {
          if (v === undefined || v === null) continue;
          if (k === 'text') node.textContent = S(v);
          else if (k === 'class') node.className = S(v);
          else if (k === 'style' && O(v)) Object.assign(node.style, v);
          else if (k.startsWith('on') && Fn(v)) node.addEventListener(k.slice(2).toLowerCase(), v);
          else node.setAttribute(k, v === true ? '' : S(v));
        }
      }
      for (const ch of children.flat()) if (ch) node.appendChild(typeof ch === 'string' ? doc.createTextNode(ch) : ch);
      return node;
    };
  }
  function renderThemeGallery(ctx, hostEl, helpers = {}) {
    if (!ctx || !hostEl) return null;
    ensureGalleryStyle(ctx, hostEl);
    const el = elFactory(ctx), win = ctx.win || G.window || G, doc = ctx.doc || hostEl.ownerDocument || G.document;
    const covers = getCovers(win);
    const uiState = helpers.uiState || (helpers.uiState = {});
    for (const k of ['busy','uninstalling','progress','error','zipOpen','zipValue','slotReq','slotErr']) uiState[k + 'Map'] = uiState[k + 'Map'] || {};
    const coverLoader = Fn(covers?.createCoverLoader) ? covers.createCoverLoader(ctx, win) : null;
    const pollTimers = new Map();
    let destroyed = false, activeSlotEl = null, activeSlotApi = null, slotReadyBound = false;
    const cleanupSlot = () => {
      if (activeSlotApi && Fn(activeSlotApi.unmount) && activeSlotEl) {
        try { activeSlotApi.unmount(activeSlotEl); } catch {}
      }
      if (activeSlotEl) try { activeSlotEl.removeAttribute?.('data-slot-mounted'); } catch {}
      activeSlotApi = null; activeSlotEl = null;
    };
    const cleanupPolls = () => {
      for (const id of pollTimers.values()) _ct(id);
      pollTimers.clear();
    };
    const unmountAll = () => {
      destroyed = true; cleanupPolls(); cleanupSlot();
      try { coverLoader?.revokeAll?.(); } catch {}
      if (slotReadyBound && Fn(win?.removeEventListener)) {
        win.removeEventListener('ag-prism-theme-slot-ready', onSlotReady);
        slotReadyBound = false;
      }
    };
    const dlcState = helpers.dlcState || ctx.state?.dlcState || {};
    const ep = Number(ctx.state?.dlcEpoch || 0);
    if (uiState.dlcEpoch !== ep) { uiState.dlcEpoch = ep; uiState.dlcFetched = false; }
    if (!helpers.dlcState && !ctx.state?.dlcState && Fn(ctx.callDock) && !uiState.dlcFetched && !uiState.dlcPending) {
      uiState.dlcPending = true;
      const pendH = S(ctx.state?.highlightSection || '');
      void Promise.resolve(ctx.callDock('dlc-state', {})).then((r) => {
        uiState.dlcPending = false; uiState.dlcFetched = true;
        if (r?.ok) {
          if (ctx.state) { ctx.state.dlcState = r; if (pendH && !ctx.state.highlightSection) ctx.state.highlightSection = pendH; }
          if (!destroyed) { if (Fn(ctx.refresh)) ctx.refresh(); else redraw(); }
        }
      }, () => { uiState.dlcPending = false; });
    }
    const cfg = ctx.state?.config || ctx.config || {};
    const curTheme = S(cfg.themeId || 'classic').trim() || 'classic';
    let isDark = resolveDark(ctx, cfg);
    let polarity = isDark ? 'dark' : 'light';
    const showDownload = dlcState.showDownloadableContent !== false && cfg.showDownloadableContent !== false;
    const themeMap = new Map();
    const rawPacks = [...(A(dlcState.installed) ? dlcState.installed : []), ...(A(dlcState.packs) ? dlcState.packs : [])];
    for (const p of rawPacks) {
      if (!p || p.kind !== 'theme' || !p.id || p.id === 'lithos-demo') continue;
      themeMap.set(p.id, { ...(themeMap.get(p.id) || null), ...p });
    }
    if (!themeMap.has('theme-borealis')) themeMap.set('theme-borealis', { id: 'theme-borealis', kind: 'theme', themeId: 'borealis', name: 'Borealis', version: '0.1.0-beta.1', installed: false, sizeBytes: 0, estimatedBytes: 6300000, removable: true, repoUrl: covers?.DEFAULT_BOREALIS_REPO || 'https://github.com/RMvdesi/prism-borealis-console', preview: ['#D46B43', '#23344D', '#5EC4A6', '#A98EF5'] });
    const findPackByThemeId = (tid) => {
      for (const p of themeMap.values()) {
        if (resolveThemeId(p) === tid || p.id === tid) return p;
      }
      return null;
    };
    const reqDetail = S(helpers.detailThemeId || ctx.state?.activeSubtab || '').trim().toLowerCase();
    const astraOn = hasAstra(ctx);
    const isValidDetail = (tid) => tid === 'classic' || (tid === 'astra' && astraOn) || Boolean(findPackByThemeId(tid));
    if (reqDetail && isValidDetail(reqDetail)) {
      if (uiState.detailThemeId !== reqDetail) uiState.detailThemeId = reqDetail;
    } else if (reqDetail === '' && uiState.detailThemeId) {
      if (!isValidDetail(uiState.detailThemeId)) uiState.detailThemeId = '';
    }
    if (uiState.detailThemeId === 'astra' && !astraOn) uiState.detailThemeId = '';
    const isSynActive = (c = cfg) => astraOn && S(c?.themeId || 'classic').trim() === 'classic' && c?.palette === 'host';
    const exitAstraToClassic = () => switchTheme('classic', { palette: keepBasePalette(cfg.palette === 'host' ? cfg.preAstraPalette : cfg.palette), preAstraPalette: '' });
    const toggleAstraSynergy = async () => {
      if (!Fn(ctx.patchConfig)) return null;
      const curCfg = ctx.state?.config || ctx.config || {};
      const nextOn = !isSynActive(curCfg);
      const patch = nextOn
        ? { themeId: 'classic', preAstraPalette: keepBasePalette(curCfg.palette || curCfg.preAstraPalette), palette: 'host' }
        : { themeId: 'classic', palette: keepBasePalette(curCfg.preAstraPalette), preAstraPalette: '' };
      if (nextOn && curTheme !== 'classic') cleanupSlot();
      const res = await Promise.resolve(ctx.patchConfig(patch)).catch(() => null);
      if (res !== null) {
        if (ctx.state?.config) Object.assign(ctx.state.config, patch);
        if (nextOn && curTheme !== 'classic' && Fn(ctx.callDock)) {
          try { const r = await ctx.callDock('dlc-theme-manifest', { themeId: 'classic' }); if (r?.ok && r.manifest && ctx.state) ctx.state.themeManifest = r.manifest; } catch {}
        }
        ctx.toast?.(lt(ctx, nextOn ? 'astraEnabledToast' : 'astraDisabledToast'), 'ok');
        redraw();
      }
      return res;
    };
    const switchTheme = async (nextThemeId, extraEntries = null) => {
      if (!Fn(ctx.patchConfig)) return;
      const patch = extraEntries && O(extraEntries) ? { ...extraEntries, themeId: nextThemeId } : { themeId: nextThemeId };
      if (nextThemeId !== curTheme && uiState.detailThemeId !== nextThemeId) cleanupSlot();
      await Promise.resolve(ctx.patchConfig(patch));
      if (Fn(ctx.callDock)) {
        try {
          const r = await ctx.callDock('dlc-theme-manifest', { themeId: nextThemeId });
          if (r?.ok && r.manifest && ctx.state) ctx.state.themeManifest = r.manifest;
        } catch {}
      }
      ctx.refresh?.();
    };
    const patchForTheme = (targetThemeId, entries) => {
      if (!Fn(ctx.patchConfig) || !O(entries)) return Promise.resolve(null);
      if (curTheme !== targetThemeId) return switchTheme(targetThemeId, entries);
      return Promise.resolve(ctx.patchConfig(entries));
    };
    const buildSlotCtx = (themeId) => ({
      ...ctx,
      config: cfg,
      themeId,
      isPreview: curTheme !== themeId,
      getThemeId: () => themeId,
      getPreset: () => (Fn(ctx.getPreset) ? ctx.getPreset() : (S(cfg.borealisHomePreset || 'terracotta').trim() || 'terracotta')),
      setPreset: (p) => {
        if (Fn(ctx.setPreset) && curTheme === themeId) return ctx.setPreset(p);
        return patchForTheme(themeId, { borealisHomePreset: p });
      },
      isDark: () => resolveDark(ctx, cfg),
      closeDock: () => (Fn(ctx.closeDock) ? ctx.closeDock() : (Fn(ctx.close) ? ctx.close() : undefined)),
      onSlotUnmount: cleanupSlot,
    });
    const mountThemeSlot = (themeId, slotEl) => {
      const reg = (win?.__agPrismThemeDockSlots || G.__agPrismThemeDockSlots || null);
      const api = reg?.[themeId];
      if (!api || !Fn(api.mount) || !slotEl) return false;
      if (activeSlotApi === api && activeSlotEl === slotEl) return true;
      cleanupSlot();
      while (slotEl.firstChild) slotEl.removeChild(slotEl.firstChild);
      activeSlotEl = slotEl; activeSlotApi = api;
      try {
        const mounted = api.mount(slotEl, buildSlotCtx(themeId));
        if (mounted !== false) slotEl.setAttribute?.('data-slot-mounted', '1');
      } catch {}
      return true;
    };
    const ensureSlotLoaded = (themeId, slotEl) => {
      if (mountThemeSlot(themeId, slotEl)) return true;
      if (!Fn(ctx.callDock) || uiState.slotReqMap[themeId] || uiState.slotErrMap[themeId]) return false;
      uiState.slotReqMap[themeId] = true;
      void Promise.resolve(ctx.callDock('theme-slot-open', { themeId })).then((r) => {
        uiState.slotReqMap[themeId] = false;
        if (destroyed) return;
        if (r?.ok) {
          uiState.slotErrMap[themeId] = false;
          if (activeSlotEl && activeSlotEl.getAttribute?.('data-theme-slot-id') === themeId) {
            if (!mountThemeSlot(themeId, activeSlotEl)) redraw();
          }
        } else {
          uiState.slotErrMap[themeId] = true;
          redraw();
        }
      }, () => { uiState.slotReqMap[themeId] = false; uiState.slotErrMap[themeId] = true; if (!destroyed) redraw(); });
      return false;
    };
    const onSlotReady = (ev) => {
      if (destroyed || !activeSlotEl) return;
      const tid = S(ev?.detail?.themeId || uiState.detailThemeId || ctx.state?.config?.themeId || '').trim();
      if (tid && tid !== 'classic' && activeSlotEl.getAttribute?.('data-theme-slot-id') === tid) mountThemeSlot(tid, activeSlotEl);
    };
    if (Fn(win?.addEventListener) && !slotReadyBound) {
      win.addEventListener('ag-prism-theme-slot-ready', onSlotReady);
      slotReadyBound = true;
    }
    if (Fn(ctx.onCleanup)) ctx.onCleanup(unmountAll);
    else if (Fn(ctx.onTabCleanup)) ctx.onTabCleanup(unmountAll);
    const openDetail = (tid) => {
      uiState.detailThemeId = tid;
      uiState.slotErrMap[tid] = false;
      uiState.lastTransition = 'push';
      ctx.onSubtabChange?.(tid);
      redraw();
    };
    const closeDetail = () => {
      uiState.detailThemeId = '';
      uiState.lastTransition = 'pop';
      ctx.onSubtabChange?.('');
      redraw();
    };
    const startInstall = async (pack, mode = 'remote', zipPath = '') => {
      const pid = pack.id, tid = resolveThemeId(pack);
      if (uiState.busyMap[pid] || !Fn(ctx.callDock)) return;
      uiState.busyMap[pid] = true;
      uiState.errorMap[pid] = '';
      uiState.progressMap[pid] = { phase: mode === 'zip' ? 'extracting' : 'connecting', receivedBytes: 0, totalBytes: pack.sizeBytes || pack.estimatedBytes || 0, percent: 0 };
      redraw();
      let stop = false;
      if (mode !== 'zip') {
        const poll = async () => {
          if (stop || destroyed || !uiState.busyMap[pid]) return;
          try {
            const st = await ctx.callDock('dlc-install-status', { id: pid, packId: pid });
            if (!stop && !destroyed && st && st.ok !== false && st.phase && st.phase !== 'idle') {
              uiState.progressMap[pid] = st;
              updateProgBar(hostEl, ctx, pid, st);
            }
          } catch {}
          if (!stop && !destroyed && uiState.busyMap[pid]) pollTimers.set(pid, _st(poll, POLL_MS));
        };
        pollTimers.set(pid, _st(poll, POLL_MS));
      }
      let res;
      try {
        res = mode === 'zip'
          ? await ctx.callDock('dlc-import-zip', { zipPath: S(zipPath || '').trim() })
          : await ctx.callDock('dlc-install', { packId: pid, id: pid, ...(mode === 'repair' ? { repair: true, forceRemote: true } : null) });
      } catch (err) {
        res = { ok: false, error: S(err?.message || 'install_failed') };
      } finally {
        stop = true;
        if (pollTimers.has(pid)) { _ct(pollTimers.get(pid)); pollTimers.delete(pid); }
        uiState.busyMap[pid] = false;
      }
      if (res?.ok) {
        uiState.zipOpenMap[pid] = false;
        uiState.errorMap[pid] = '';
        uiState.dlcFetched = false;
        if (ctx.state) ctx.state.dlcState = null;
        await switchTheme(tid);
      } else {
        uiState.errorMap[pid] = res?.humanError || S(res?.error || res?.code || 'dlc_install_failed');
        redraw();
      }
    };
    const runUninstall = async (pack) => {
      const pid = pack.id, tid = resolveThemeId(pack);
      const isCur = curTheme === tid || curTheme === pid;
      const exec = async () => {
        if (isCur || uiState.detailThemeId === tid) cleanupSlot();
        uiState.busyMap[pid] = true;
        uiState.uninstallingMap[pid] = true;
        redraw();
        try {
          const r = await ctx.callDock('dlc-uninstall', { id: pid, packId: pid });
          if (r?.ok !== false) {
            if (uiState.detailThemeId === tid) { uiState.detailThemeId = ''; ctx.onSubtabChange?.(''); }
            if (ctx.state) { ctx.state.dlcState = null; if (isCur) ctx.state.themeManifest = null; }
            ctx.toast?.(ctx.t?.('dock.sys.dlcRemoved') || lt(ctx, 'uninstallBtn'), 'ok');
            ctx.refresh?.();
            return true;
          }
          uiState.errorMap[pid] = r?.humanError || S(r?.error || r?.code || 'dlc_uninstall_failed');
          return false;
        } finally {
          uiState.busyMap[pid] = false;
          uiState.uninstallingMap[pid] = false;
          if (!destroyed) redraw();
        }
      };
      if (Fn(ctx.openModal) && !helpers.skipModal) {
        const sizeTxt = fmtSize(ctx, pack.sizeBytes || pack.estimatedBytes || 0);
        ctx.openModal({
          title: `${lt(ctx, 'uninstTitle')}: ${pack.name || pid}`,
          body: lt(ctx, 'uninstActiveHint', { size: sizeTxt }),
          confirmText: lt(ctx, 'confirmUninst'),
          cancelText: ctx.t?.('confirmCancel') || 'Cancel',
          danger: true,
          onConfirm: exec,
        });
        return;
      }
      await exec();
    };
    const redraw = () => {
      if (destroyed) return;
      if (Fn(helpers.onRerender)) { helpers.onRerender(); return; }
      renderInto(hostEl);
    };
    const stopEv = (ev) => { ev?.stopPropagation?.(); };
    const hasStudioPoster = (tid, pack) => tid === 'classic' || tid === 'borealis' || tid === 'astra' || Boolean(pack?.covers || pack?.hasCover);
    const mkCoverBox = (tid, coverOpts, pills, pack = null) => {
      const tone = (tid === 'classic' || tid === 'borealis' || tid === 'astra') ? `${tid}-${polarity}` : '';
      const box = el('div', {
        class: 'pd-theme-cover',
        'data-testid': `pd-theme-cover-${tid}`,
        ...(tone ? { 'data-cover-tone': tone } : null),
      });
      const svg = covers?.renderThemeCover?.(doc, { themeId: tid, isDark, ...coverOpts }) || null;
      if (svg) box.appendChild(svg);
      if (coverLoader && hasStudioPoster(tid, pack)) {
        const img = el('img', {
          class: 'pd-cover-img',
          alt: '',
          decoding: 'async',
          draggable: 'false',
          'aria-hidden': 'true',
          'data-testid': `pd-theme-poster-${tid}`,
        });
        box.appendChild(img);
        coverLoader.bindImage(box, img, tid, polarity);
      }
      if (pills.length) box.appendChild(el('div', { class: 'pd-cover-badges' }, ...pills));
      return box;
    };
    const bindCardNav = (card, tid) => {
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      card.addEventListener('click', () => openDetail(tid));
      card.addEventListener('keydown', (ev) => {
        if (!ev || ev.isComposing || ev.keyCode === 229) return;
        if (ev.key === 'Enter' || ev.key === ' ' || ev.code === 'Space') { ev.preventDefault?.(); openDetail(tid); }
      });
    };
    const buildPackExtras = (pack, installed, busy) => {
      const pid = pack.id, extraNodes = [];
      if (!installed && !showDownload) extraNodes.push(el('p', { class: 'ctrl-desc', text: lt(ctx, 'offlineOnlyHint') }));
      if (busy && uiState.progressMap[pid]) {
        const st = uiState.progressMap[pid];
        extraNodes.push(el('div', { class: 'dock-dlc-progress', 'data-pack-progress': pid, 'data-phase': S(st.phase || 'connecting') },
          el('div', { class: 'telemetry-bar-track' }, el('div', { class: 'telemetry-bar-fill we-prog-fill', style: { width: `${progPct(st)}%` } })),
          el('div', { class: 'ctrl-desc', 'data-pack-progress-text': pid, text: progText(ctx, st) })
        ));
      }
      if (uiState.errorMap[pid]) {
        const err = uiState.errorMap[pid], msg = O(err) ? [err.what, err.why, err.action].filter(Boolean).join(' ') : S(err);
        extraNodes.push(el('div', { class: 'dock-dlc-error', role: 'alert', 'data-pack-error': pid }, el('div', { class: 'err-what', text: `${lt(ctx, 'errTitle')}: ${msg}` })));
      }
      if (!installed && uiState.zipOpenMap[pid] && !busy) {
        const inp = el('input', { type: 'text', class: 'prism-input is-full', value: uiState.zipValueMap[pid] || '', placeholder: lt(ctx, 'zipPh'), 'data-theme-zip-input': pid, onClick: stopEv, onInput: (e) => { uiState.zipValueMap[pid] = S(e?.target?.value || ''); } });
        extraNodes.push(el('div', { class: 'wp-dlc-zip-row', onClick: stopEv }, inp, el('button', { type: 'button', class: 'btn-subtle', text: lt(ctx, 'zipApply'), 'data-theme-action': 'zip-apply', onClick: (ev) => { stopEv(ev); void startInstall(pack, 'zip', inp.value); } })));
      }
      return extraNodes;
    };
    const fmtVer = (tid, ver) => (tid === 'borealis' || /-beta\b/i.test(S(ver || ''))) ? 'Beta' : (ver ? `v${ver}` : '');
    const mkVerBadge = (tid, ver) => {
      const txt = fmtVer(tid, ver);
      return txt ? el('span', { class: `pd-theme-ver${txt === 'Beta' ? ' is-beta' : ''}`, text: txt }) : null;
    };
    const renderListView = (wrap) => {
      wrap.appendChild(el('div', { class: 'pd-theme-sec-head' }, el('h4', { class: 'pd-theme-sec-title', text: `01 / ${lt(ctx, 'secTitle')}` })));
      const synOn = isSynActive(cfg), cActive = curTheme === 'classic' && !synOn;
      const cPills = [el('span', { class: 'pd-cover-pill', text: lt(ctx, 'builtinBadge') })];
      const cRight = cActive
        ? el('span', { class: 'pd-theme-active-chip', 'data-testid': 'pd-theme-active-classic' }, lt(ctx, 'activeBadge'), el('span', { class: 'pd-theme-active-chev', text: '\u203a', 'aria-hidden': 'true' }))
        : el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'enableBtn'), 'data-theme-action': 'enable-classic', onClick: (ev) => { stopEv(ev); void (synOn ? exitAstraToClassic() : switchTheme('classic')); } });
      const cCard = el('div', { class: `pd-theme-card is-clickable${cActive ? ' is-active' : ''}`, 'data-theme-id': 'classic', 'data-testid': 'pd-theme-card-classic' },
        mkCoverBox('classic', { palette: cfg.palette, lightPreset: cfg.lightPreset, darkAuraStyle: cfg.darkAuraStyle, accentTone: cfg.accentTone }, cPills),
        el('div', { class: 'pd-theme-foot' },
          el('div', { class: 'pd-theme-meta' },
            el('div', { class: 'pd-theme-title-row' }, el('strong', { class: 'pd-theme-name', text: lt(ctx, 'classicName') })),
            el('p', { class: 'pd-theme-tagline', text: lt(ctx, 'classicTag') })
          ),
          el('div', { class: 'pd-theme-act' }, cRight)
        )
      );
      bindCardNav(cCard, 'classic');
      wrap.appendChild(cCard);
      for (const pack of themeMap.values()) {
        const pid = pack.id, tid = resolveThemeId(pack), src = S(pack.source || '');
        const isDevLocal = src === 'dev-local', isStandalone = src === 'standalone', canUninst = !isDevLocal && !isStandalone && pack.removable !== false;
        const installed = pack.installed === true, corrupted = Boolean(pack.corrupted || pack.status === 'corrupted');
        const active = installed && !corrupted && !uiState.uninstallingMap[pid] && (curTheme === tid || curTheme === pid);
        const busy = Boolean(uiState.busyMap[pid]);
        const szBytes = pack.sizeBytes || pack.estimatedBytes || 0;
        const szText = fmtSize(ctx, szBytes);
        const pills = [];
        if (isStandalone) pills.push(el('span', { class: 'pd-cover-pill is-ok', 'data-testid': 'pd-theme-standalone-badge', text: lt(ctx, 'standaloneBadge') }));
        else if (isDevLocal) pills.push(el('span', { class: 'pd-cover-pill', 'data-testid': 'pd-theme-dev-local-badge', text: lt(ctx, 'devLocalBadge') }));
        if (corrupted) pills.push(el('span', { class: 'pd-cover-pill is-danger', text: lt(ctx, 'corruptedBadge') }));
        else if (!installed && szBytes > 0) pills.push(el('span', { class: 'pd-cover-pill', text: szText }));
        else if (installed && !active && !isDevLocal && !isStandalone) pills.push(el('span', { class: 'pd-cover-pill', text: szBytes > 0 ? `${lt(ctx, 'installedBadge')} · ${szText}` : lt(ctx, 'installedBadge') }));
        const tagText = tid === 'borealis' ? lt(ctx, 'borealisTag') : (pack.tagline || lt(ctx, 'extTag'));
        const actNodes = [];
        const dis = busy ? { disabled: true } : null;
        if (!installed) {
          if (showDownload) actNodes.push(el('button', { type: 'button', class: busy ? 'btn-primary is-loading' : 'btn-primary', text: lt(ctx, Boolean(uiState.errorMap[pid]) ? 'retryBtn' : 'downloadEnable'), ...dis, 'data-theme-action': 'download', onClick: (ev) => { stopEv(ev); void startInstall(pack, 'remote'); } }));
          else actNodes.push(el('button', { type: 'button', class: 'btn-subtle', text: lt(ctx, 'importZip'), ...dis, 'data-theme-action': 'zip-toggle', onClick: (ev) => { stopEv(ev); uiState.zipOpenMap[pid] = !uiState.zipOpenMap[pid]; redraw(); } }));
        } else if (corrupted) {
          if (showDownload) actNodes.push(el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'repairBtn'), ...dis, 'data-theme-action': 'repair', onClick: (ev) => { stopEv(ev); void startInstall(pack, 'repair'); } }));
          if (canUninst) actNodes.push(el('button', { type: 'button', class: 'btn-danger-quiet', text: lt(ctx, 'forceUninst'), ...dis, 'data-theme-action': 'uninstall', onClick: (ev) => { stopEv(ev); void runUninstall(pack); } }));
        } else if (active) {
          actNodes.push(el('span', { class: 'pd-theme-active-chip', 'data-testid': `pd-theme-active-${tid}` }, lt(ctx, 'activeBadge'), el('span', { class: 'pd-theme-active-chev', text: '\u203a', 'aria-hidden': 'true' })));
        } else {
          actNodes.push(el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'enableBtn'), ...dis, 'data-theme-action': 'enable', onClick: (ev) => { stopEv(ev); void switchTheme(tid); } }));
        }
        const extraNodes = buildPackExtras(pack, installed, busy);
        const card = el('div', {
          class: `pd-theme-card is-clickable${active ? ' is-active' : ''}`,
          'data-pack-id': pid,
          'data-theme-id': tid,
          'data-testid': `pd-theme-card-${tid}`,
          ...(src ? { 'data-theme-source': src } : null),
        },
          mkCoverBox(tid, { borealisHomePreset: cfg.borealisHomePreset, preview: pack.preview }, pills, pack),
          el('div', { class: 'pd-theme-foot' },
            el('div', { class: 'pd-theme-meta' },
              el('div', { class: 'pd-theme-title-row' },
                el('strong', { class: 'pd-theme-name', text: pack.name || pid }),
                mkVerBadge(tid, pack.version)
              ),
              el('p', { class: 'pd-theme-tagline', text: tagText })
            ),
            el('div', { class: 'pd-theme-act' }, ...actNodes)
          ),
          extraNodes.length ? el('div', { class: 'pd-theme-card-extra' }, ...extraNodes) : null
        );
        bindCardNav(card, tid);
        wrap.appendChild(card);
      }
      if (astraOn) {
        const aCard = getRm(win)?.renderAstraCard?.(el, ctx, { synOn, coverBox: mkCoverBox('astra', {}, [el('span', { class: 'pd-cover-pill is-ok', 'data-testid': 'prism-astra-badge', text: lt(ctx, 'astraExtBadge') })]), bindCardNav, lt, onToggle: () => void toggleAstraSynergy() });
        if (aCard) wrap.appendChild(aCard);
      }
    };
    const renderAutoUpdateSetting = () => {
      const K = ctx?.uiKit || G.__agPrismDockUiKit;
      const autoOn = cfg.themeAutoUpdate !== false;
      const card = el('section', { class: 'pd-theme-update-card', 'data-testid': 'pd-theme-auto-update-card' });
      if (Fn(K?.toggleRow)) {
        const row = K.toggleRow(ctx, {
          key: 'themeAutoUpdate',
          fieldId: 'themeAutoUpdate',
          title: lt(ctx, 'autoUpdateTitle'),
          desc: lt(ctx, 'autoUpdateDesc'),
          checked: autoOn,
          defaultValue: true,
          reset: false,
          testId: 'pd-theme-auto-update-switch',
          onChange: (nx) => void ctx.patchConfig?.({ themeAutoUpdate: Boolean(nx) }),
        });
        if (row) card.appendChild(row);
      } else {
        const sw = el('button', {
          type: 'button',
          role: 'switch',
          class: `dock-switch${autoOn ? ' is-on' : ''}`,
          'aria-checked': autoOn ? 'true' : 'false',
          'data-testid': 'pd-theme-auto-update-switch',
          onClick: () => void ctx.patchConfig?.({ themeAutoUpdate: !autoOn }),
        });
        card.appendChild(el('div', { class: 'ctrl-row' },
          el('div', { class: 'ctrl-info' }, el('span', { class: 'ctrl-label', text: lt(ctx, 'autoUpdateTitle') }), el('span', { class: 'ctrl-desc', text: lt(ctx, 'autoUpdateDesc') })),
          sw
        ));
      }
      return card;
    };
    const renderPackUpdate = (body, pack, isStandalone) => {
      if (isStandalone) {
        body.appendChild(el('p', { class: 'ctrl-desc', text: lt(ctx, 'standaloneHint'), 'data-testid': 'pd-theme-standalone-hint' }));
      } else if (showDownload && pack.updateAvailable && pack.latestVersion) {
        const ver = S(pack.latestVersion).replace(/^v/i, '');
        body.appendChild(el('div', { class: 'pd-theme-update-card' },
          el('div', { class: 'pd-theme-update-banner', 'data-testid': 'pd-theme-update-banner' },
            el('span', { class: 'ctrl-desc', text: lt(ctx, 'updateAvailHint', { ver }) }),
            el('button', {
              type: 'button',
              class: 'btn-primary',
              text: lt(ctx, 'updateNowBtn', { ver }),
              ...(uiState.busyMap[pack.id] ? { disabled: true } : null),
              'data-testid': 'pd-theme-update-now',
              onClick: () => void startInstall(pack, 'repair'),
            })
          )
        ));
      }
    };
    const renderDetailView = (wrap, tid) => {
      const isClassic = tid === 'classic';
      const isAstra = tid === 'astra' && astraOn;
      const pack = (isClassic || isAstra) ? null : findPackByThemeId(tid);
      const installed = isClassic || isAstra || Boolean(pack && pack.installed === true);
      const corrupted = Boolean(pack && (pack.corrupted || pack.status === 'corrupted'));
      const src = S(pack?.source || '');
      const isDevLocal = src === 'dev-local', isStandalone = src === 'standalone';
      const canUninst = Boolean(pack && installed && !isDevLocal && !isStandalone && pack.removable !== false);
      const synOn = isSynActive(cfg), isActive = isClassic ? (curTheme === 'classic' && !synOn) : isAstra ? synOn : Boolean(pack && installed && !corrupted && (curTheme === tid || curTheme === pack.id));
      const busy = Boolean(pack && uiState.busyMap[pack.id]);
      const titleText = isClassic ? lt(ctx, 'classicName') : isAstra ? 'Ad Astra' : (pack?.name || tid);
      const dis = busy ? { disabled: true } : null;
      const actBtns = [];
      if (isAstra) {
      } else if (!installed && pack) {
        if (showDownload) actBtns.push(el('button', { type: 'button', class: busy ? 'btn-primary is-loading' : 'btn-primary', text: lt(ctx, Boolean(uiState.errorMap[pack.id]) ? 'retryBtn' : 'downloadEnable'), ...dis, 'data-theme-action': 'download', 'data-testid': 'pd-theme-detail-download', onClick: () => void startInstall(pack, 'remote') }));
        actBtns.push(el('button', { type: 'button', class: 'btn-subtle', text: lt(ctx, 'importZip'), ...dis, 'data-theme-action': 'zip-toggle', 'data-testid': 'pd-theme-detail-zip', onClick: () => { uiState.zipOpenMap[pack.id] = !uiState.zipOpenMap[pack.id]; redraw(); } }));
      } else if (corrupted && pack) {
        if (showDownload) actBtns.push(el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'repairBtn'), ...dis, 'data-theme-action': 'repair', onClick: () => void startInstall(pack, 'repair') }));
        if (canUninst) actBtns.push(el('button', { type: 'button', class: 'btn-danger-quiet', text: lt(ctx, 'forceUninst'), ...dis, 'data-theme-action': 'uninstall', 'data-testid': 'pd-theme-detail-uninstall', onClick: () => void runUninstall(pack) }));
      } else {
        if (!isActive) {
          actBtns.push(el('button', {
            type: 'button',
            class: 'btn-primary',
            text: lt(ctx, 'enableThisBtn'),
            'data-theme-action': isClassic ? 'enable-classic' : 'enable',
            'data-testid': 'pd-theme-detail-enable',
            onClick: () => void (isClassic && synOn ? exitAstraToClassic() : switchTheme(tid)),
          }));
        }
        if (canUninst) {
          actBtns.push(el('button', {
            type: 'button',
            class: 'btn-danger-quiet',
            text: lt(ctx, 'uninstallBtn'),
            'data-theme-action': 'uninstall',
            'data-testid': 'pd-theme-detail-uninstall',
            onClick: () => void runUninstall(pack),
          }));
        }
      }
      const statusBadge = isAstra
        ? el('span', { class: `micro-badge${isActive ? ' is-ok' : ''}`, text: lt(ctx, isActive ? 'astraOnBtn' : 'astraExtBadge'), 'data-testid': 'pd-theme-detail-status' })
        : isActive
          ? el('span', { class: 'micro-badge is-ok', text: lt(ctx, 'activeBadge'), 'data-testid': 'pd-theme-detail-status' })
          : (!installed
            ? el('span', { class: 'micro-badge', text: lt(ctx, 'notInstalledBadge'), 'data-testid': 'pd-theme-detail-status' })
            : el('span', { class: 'micro-badge', text: lt(ctx, 'previewBadge'), 'data-testid': 'pd-theme-detail-status' }));
      const extraBadges = [];
      if (isStandalone) extraBadges.push(el('span', { class: 'micro-badge is-ok', text: lt(ctx, 'standaloneBadge'), 'data-testid': 'pd-theme-detail-standalone' }));
      if (!installed && pack && (pack.sizeBytes || pack.estimatedBytes)) {
        extraBadges.push(el('span', { class: 'micro-badge', text: fmtSize(ctx, pack.sizeBytes || pack.estimatedBytes) }));
      }
      const bar = el('div', { class: 'pd-detail-bar', 'data-testid': `pd-theme-detail-${tid}`, 'data-theme-detail-id': tid },
        el('div', { class: 'pd-detail-nav' },
          el('button', {
            type: 'button',
            class: 'pd-detail-back',
            'data-testid': 'pd-theme-detail-back',
            text: `\u2190 ${lt(ctx, 'backAll')}`,
            onClick: closeDetail,
          }),
          actBtns.length ? el('div', { class: 'pd-detail-actions' }, ...actBtns) : null
        ),
        el('div', { class: 'pd-detail-head' },
          el('div', { class: 'pd-detail-title-wrap' },
            el('h3', { class: 'pd-detail-title', text: titleText }),
            pack ? mkVerBadge(tid, pack.version) : null,
            statusBadge,
            ...extraBadges
          )
        )
      );
      wrap.appendChild(bar);
      const body = el('div', { class: 'pd-detail-body' });
      if (isClassic) {
        covers?.renderClassicDetail?.(body, ctx, {
          isDark,
          isWallpaperOn: isWallpaperOn(ctx),
          patchForTheme,
          colorsTitle: lt(ctx, 'colorsSec'),
          shapeTitle: lt(ctx, 'shapeSec'),
        });
      } else if (isAstra) {
        getRm(win)?.renderAstraDetail?.(body, el, ctx, { isActive, coverBox: mkCoverBox('astra', {}, []), lt, onToggle: () => void toggleAstraSynergy() });
      } else if (!installed && pack) {
        const extras = buildPackExtras(pack, false, busy);
        for (const n of extras) body.appendChild(n);
        const hero = el('div', { class: 'pd-detail-hero', 'data-testid': `pd-theme-detail-hero-${tid}` },
          mkCoverBox(tid, { borealisHomePreset: cfg.borealisHomePreset, preview: pack.preview }, [], pack)
        );
        body.appendChild(hero);
        const rmCard = Fn(covers?.renderThemeReadmeCard) ? covers.renderThemeReadmeCard(el, ctx, { themeId: tid, pack }) : null;
        if (rmCard) body.appendChild(rmCard);
      } else {
        const isUninst = Boolean(pack && uiState.uninstallingMap[pack.id]);
        const slotEl = el('div', { class: 'pd-theme-ext-slot is-detail', 'data-theme-slot-id': tid, 'data-field-id': tid === 'borealis' ? 'borealisHomePreset' : tid, 'data-testid': `pd-theme-detail-slot-${tid}` });
        body.appendChild(slotEl);
        if (isUninst) {
          slotEl.appendChild(el('div', { class: 'pd-detail-loading', text: `${lt(ctx, 'uninstallBtn')}…` }));
        } else if (!corrupted) {
          activeSlotEl = slotEl;
          const mountedNow = ensureSlotLoaded(tid, slotEl);
          if (!mountedNow) {
            if ((tid === 'borealis' && !uiState.slotErrMap[tid]) || uiState.slotReqMap[tid]) {
              slotEl.appendChild(el('div', { class: 'pd-detail-loading', text: lt(ctx, 'loadingStudio') }));
            } else if (pack) {
              slotEl.appendChild(el('div', { class: 'pd-detail-hero' },
                mkCoverBox(tid, { borealisHomePreset: cfg.borealisHomePreset, preview: pack.preview }, [], pack)
              ));
            }
          }
        }
        if (pack) {
          for (const n of buildPackExtras(pack, true, busy)) body.appendChild(n);
          renderPackUpdate(body, pack, isStandalone);
          const rmCard = Fn(covers?.renderThemeReadmeCard) ? covers.renderThemeReadmeCard(el, ctx, { themeId: tid, pack }) : null;
          if (rmCard) body.appendChild(rmCard);
        }
      }
      wrap.appendChild(body);
    };
    const renderInto = (container) => {
      isDark = resolveDark(ctx, cfg);
      polarity = isDark ? 'dark' : 'light';
      cleanupSlot();
      while (container.firstChild) container.removeChild(container.firstChild);
      const tr = uiState.lastTransition || '';
      uiState.lastTransition = '';
      const cls = `pd-theme-gallery${tr === 'push' ? ' is-push' : tr === 'pop' ? ' is-pop' : ''}`;
      const wrap = el('div', { class: cls, 'data-testid': 'dock-theme-gallery', 'data-theme-view': uiState.detailThemeId ? 'detail' : 'list' });
      if (uiState.detailThemeId) renderDetailView(wrap, uiState.detailThemeId);
      else {
        renderListView(wrap);
        wrap.appendChild(renderAutoUpdateSetting());
      }
      container.appendChild(wrap);
    };
    const progPct = (p) => (p?.phase === 'done' || p?.phase === 'verifying' || p?.phase === 'extracting' ? 100 : p?.phase === 'downloading' ? Math.max(0, Math.min(100, +p.percent || 0)) : 0);
    const progText = (c, p) => {
      const ph = p?.phase || 'connecting';
      if (ph === 'downloading') {
        const r = +p.receivedBytes || 0, t = +p.totalBytes || 0, pc = +p.percent || 0;
        return lt(c, 'phaseDown', { info: t > 0 ? `${fmtMb(r)} / ${fmtMb(t)} (${pc}%)` : `${pc}%` });
      }
      return lt(c, ph === 'verifying' ? 'phaseVer' : ph === 'extracting' ? 'phaseExt' : 'phaseConn');
    };
    const updateProgBar = (rootNode, c, pid, st) => {
      const box = rootNode?.querySelector?.(`[data-pack-progress="${pid}"]`);
      if (!box) return;
      box.setAttribute('data-phase', S(st.phase || 'connecting'));
      const fill = box.querySelector?.('.we-prog-fill'), txt = box.querySelector?.(`[data-pack-progress-text="${pid}"]`);
      if (fill?.style) fill.style.width = `${progPct(st)}%`;
      if (txt) txt.textContent = progText(c, st);
    };
    renderInto(hostEl);
    return { unmount: unmountAll, rerender: redraw };
  }
  const api = { renderThemeGallery, resolveThemeId };
  if (typeof module === 'object' && module.exports) module.exports = api;
  G.__agPrismThemeGallery = api;
  if (typeof window !== 'undefined' && window) window.__agPrismThemeGallery = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
