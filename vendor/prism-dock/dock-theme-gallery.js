// Obsidian Prism Dock -- On-Demand Multi-Theme Living Cover Gallery & Push/Slide Detail Space
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;
  const A = Array.isArray, S = String, Fn = (v) => typeof v === 'function', O = (v) => Boolean(v && typeof v === 'object' && !A(v));
  const POLL_MS = 250, STYLE_ID = 'ag-prism-theme-gallery-css';
  const _st = (fn, ms) => (G.setTimeout || setTimeout)(fn, ms), _ct = (id) => { try { (G.clearTimeout || clearTimeout)(id); } catch {} };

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
    uiState.busyMap = uiState.busyMap || {};
    uiState.uninstallingMap = uiState.uninstallingMap || {};
    uiState.progressMap = uiState.progressMap || {};
    uiState.errorMap = uiState.errorMap || {};
    uiState.zipOpenMap = uiState.zipOpenMap || {};
    uiState.zipValueMap = uiState.zipValueMap || {};
    uiState.slotReqMap = uiState.slotReqMap || {};
    uiState.slotErrMap = uiState.slotErrMap || {};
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
    const isDark = resolveDark(ctx, cfg);
    const showDownload = cfg.showDownloadableContent !== false && dlcState.showDownloadableContent !== false;
    const rawList = [...(A(dlcState.packs) ? dlcState.packs : []), ...(A(dlcState.installed) ? dlcState.installed : [])];
    const themeMap = new Map();
    for (const p of rawList) {
      if (!O(p) || p.kind !== 'theme' || !p.id || p.id === 'classic') continue;
      const prev = themeMap.get(p.id);
      themeMap.set(p.id, prev ? { ...prev, ...p } : p);
    }
    if (themeMap.size === 0 && (curTheme === 'borealis' || win?.__agPrismThemeDockSlots?.borealis)) {
      themeMap.set('theme-borealis', {
        id: 'theme-borealis', kind: 'theme', themeId: 'borealis', name: 'Borealis', version: '1.1.0',
        installed: true, source: 'dev-local', preview: ['#E6915C', '#5EC4A6', '#A98EF5', '#4FC3E8'],
      });
    }
    const findPackByThemeId = (tid) => {
      for (const p of themeMap.values()) {
        if (resolveThemeId(p) === tid || p.id === tid) return p;
      }
      return null;
    };

    const reqSub = S(ctx.state?.activeSubtab || helpers.detailThemeId || '').trim().toLowerCase();
    if (reqSub) {
      const targetPack = reqSub === 'classic' ? { installed: true } : findPackByThemeId(reqSub);
      if (reqSub === 'classic' || (targetPack && targetPack.installed === true && !targetPack.corrupted)) {
        uiState.detailThemeId = reqSub;
      }
    } else if (uiState.detailThemeId) {
      const targetPack = uiState.detailThemeId === 'classic' ? { installed: true } : findPackByThemeId(uiState.detailThemeId);
      if (uiState.detailThemeId !== 'classic' && (!targetPack || targetPack.installed !== true || targetPack.corrupted)) {
        uiState.detailThemeId = '';
      }
    }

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
    const mkCoverBox = (tid, coverOpts, pills) => {
      const box = el('div', { class: 'pd-theme-cover', 'data-testid': `pd-theme-cover-${tid}` });
      const svg = covers?.renderThemeCover?.(doc, { themeId: tid, isDark, ...coverOpts }) || null;
      if (svg) box.appendChild(svg);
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

    const renderListView = (wrap) => {
      wrap.appendChild(el('div', { class: 'pd-theme-sec-head' }, el('h4', { class: 'pd-theme-sec-title', text: `01 / ${lt(ctx, 'secTitle')}` })));

      // 1) Classic Obsidian cover frame card
      const cActive = curTheme === 'classic';
      const cPills = [el('span', { class: 'pd-cover-pill', text: lt(ctx, 'builtinBadge') })];
      const cRight = cActive
        ? el('span', { class: 'pd-theme-active-chip', 'data-testid': 'pd-theme-active-classic' }, lt(ctx, 'activeBadge'), el('span', { class: 'pd-theme-active-chev', text: '\u203a', 'aria-hidden': 'true' }))
        : el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'enableBtn'), 'data-theme-action': 'enable-classic', onClick: (ev) => { stopEv(ev); void switchTheme('classic'); } });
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

      // 2) Borealis & external theme cover frame cards
      for (const pack of themeMap.values()) {
        const pid = pack.id, tid = resolveThemeId(pack), isDevLocal = pack.source === 'dev-local', canUninst = !isDevLocal && pack.removable !== false;
        const installed = pack.installed === true, corrupted = Boolean(pack.corrupted || pack.status === 'corrupted');
        const active = installed && !corrupted && !uiState.uninstallingMap[pid] && (curTheme === tid || curTheme === pid);
        const busy = Boolean(uiState.busyMap[pid]);
        const szBytes = pack.sizeBytes || pack.estimatedBytes || 0;
        const szText = fmtSize(ctx, szBytes);
        const canOpen = installed && !corrupted && !busy;

        const pills = [];
        if (isDevLocal) pills.push(el('span', { class: 'pd-cover-pill', 'data-testid': 'pd-theme-dev-local-badge', text: lt(ctx, 'devLocalBadge') }));
        if (corrupted) pills.push(el('span', { class: 'pd-cover-pill is-danger', text: lt(ctx, 'corruptedBadge') }));
        else if (!installed && szBytes > 0) pills.push(el('span', { class: 'pd-cover-pill', text: szText }));
        else if (installed && !active && !isDevLocal) pills.push(el('span', { class: 'pd-cover-pill', text: szBytes > 0 ? `${lt(ctx, 'installedBadge')} · ${szText}` : lt(ctx, 'installedBadge') }));

        const tagText = tid === 'borealis' ? lt(ctx, 'borealisTag') : (pack.tagline || lt(ctx, 'extTag'));
        const actNodes = [];
        const dis = busy ? { disabled: true } : null;
        if (!installed) {
          if (showDownload) actNodes.push(el('button', { type: 'button', class: busy ? 'btn-primary is-loading' : 'btn-primary', text: lt(ctx, errOrNull(uiState.errorMap[pid]) ? 'retryBtn' : 'downloadEnable'), ...dis, 'data-theme-action': 'download', onClick: (ev) => { stopEv(ev); void startInstall(pack, 'remote'); } }));
          actNodes.push(el('button', { type: 'button', class: 'btn-subtle', text: lt(ctx, 'importZip'), ...dis, 'data-theme-action': 'zip-toggle', onClick: (ev) => { stopEv(ev); uiState.zipOpenMap[pid] = !uiState.zipOpenMap[pid]; redraw(); } }));
        } else if (corrupted) {
          if (showDownload) actNodes.push(el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'repairBtn'), ...dis, 'data-theme-action': 'repair', onClick: (ev) => { stopEv(ev); void startInstall(pack, 'repair'); } }));
          if (canUninst) actNodes.push(el('button', { type: 'button', class: 'btn-danger-quiet', text: lt(ctx, 'forceUninst'), ...dis, 'data-theme-action': 'uninstall', onClick: (ev) => { stopEv(ev); void runUninstall(pack); } }));
        } else if (active) {
          actNodes.push(el('span', { class: 'pd-theme-active-chip', 'data-testid': `pd-theme-active-${tid}` }, lt(ctx, 'activeBadge'), el('span', { class: 'pd-theme-active-chev', text: '\u203a', 'aria-hidden': 'true' })));
        } else {
          actNodes.push(el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'enableBtn'), ...dis, 'data-theme-action': 'enable', onClick: (ev) => { stopEv(ev); void switchTheme(tid); } }));
        }

        const extraNodes = [];
        if (!installed && !showDownload) extraNodes.push(el('p', { class: 'ctrl-desc', text: lt(ctx, 'offlineOnlyHint') }));
        if (busy && uiState.progressMap[pid]) {
          const st = uiState.progressMap[pid];
          extraNodes.push(el('div', { class: 'dock-dlc-progress', 'data-pack-progress': pid, 'data-phase': S(st.phase || 'connecting') },
            el('div', { class: 'telemetry-bar-track' }, el('div', { class: 'telemetry-bar-fill we-prog-fill', style: { width: `${progPct(st)}%` } })),
            el('div', { class: 'ctrl-desc', 'data-pack-progress-text': pid, text: progText(ctx, st) })
          ));
        }
        const err = uiState.errorMap[pid];
        if (err) {
          const msg = O(err) ? [err.what, err.why, err.action].filter(Boolean).join(' ') : S(err);
          extraNodes.push(el('div', { class: 'dock-dlc-error', role: 'alert', 'data-pack-error': pid },
            el('div', { class: 'err-what', text: `${lt(ctx, 'errTitle')}: ${msg}` })
          ));
        }
        if (!installed && uiState.zipOpenMap[pid] && !busy) {
          const inp = el('input', { type: 'text', class: 'prism-input is-full', value: uiState.zipValueMap[pid] || '', placeholder: lt(ctx, 'zipPh'), 'data-theme-zip-input': pid, onClick: stopEv, onInput: (e) => { uiState.zipValueMap[pid] = S(e?.target?.value || ''); } });
          extraNodes.push(el('div', { class: 'wp-dlc-zip-row', onClick: stopEv }, inp, el('button', { type: 'button', class: 'btn-subtle', text: lt(ctx, 'zipApply'), 'data-theme-action': 'zip-apply', onClick: (ev) => { stopEv(ev); void startInstall(pack, 'zip', inp.value); } })));
        }

        const card = el('div', {
          class: `pd-theme-card${canOpen ? ' is-clickable' : ''}${active ? ' is-active' : ''}`,
          'data-pack-id': pid,
          'data-theme-id': tid,
          'data-testid': `pd-theme-card-${tid}`,
          ...(isDevLocal ? { 'data-theme-source': 'dev-local' } : null),
        },
          mkCoverBox(tid, { borealisHomePreset: cfg.borealisHomePreset, preview: pack.preview }, pills),
          el('div', { class: 'pd-theme-foot' },
            el('div', { class: 'pd-theme-meta' },
              el('div', { class: 'pd-theme-title-row' },
                el('strong', { class: 'pd-theme-name', text: pack.name || pid }),
                pack.version ? el('span', { class: 'pd-theme-ver', text: `v${pack.version}` }) : null
              ),
              el('p', { class: 'pd-theme-tagline', text: tagText })
            ),
            el('div', { class: 'pd-theme-act' }, ...actNodes)
          ),
          extraNodes.length ? el('div', { class: 'pd-theme-card-extra' }, ...extraNodes) : null
        );
        if (canOpen) bindCardNav(card, tid);
        wrap.appendChild(card);
      }
    };

    const renderDetailView = (wrap, tid) => {
      const isClassic = tid === 'classic';
      const pack = isClassic ? null : findPackByThemeId(tid);
      const isActive = isClassic ? curTheme === 'classic' : Boolean(pack && (curTheme === tid || curTheme === pack.id));
      const isDevLocal = Boolean(pack && pack.source === 'dev-local');
      const canUninst = Boolean(pack && !isDevLocal && pack.removable !== false);
      const titleText = isClassic ? lt(ctx, 'classicName') : (pack?.name || tid);

      const actBtns = [];
      if (!isActive) {
        actBtns.push(el('button', {
          type: 'button',
          class: 'btn-primary',
          text: lt(ctx, 'enableThisBtn'),
          'data-theme-action': isClassic ? 'enable-classic' : 'enable',
          'data-testid': 'pd-theme-detail-enable',
          onClick: () => void switchTheme(tid),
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
            el('span', { class: isActive ? 'micro-badge is-ok' : 'micro-badge', text: lt(ctx, isActive ? 'activeBadge' : 'previewBadge'), 'data-testid': 'pd-theme-detail-status' })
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
      } else {
        const isUninst = Boolean(pack && uiState.uninstallingMap[pack.id]);
        const slotEl = el('div', { class: 'pd-theme-ext-slot is-detail', 'data-theme-slot-id': tid, 'data-field-id': tid === 'borealis' ? 'borealisHomePreset' : tid, 'data-testid': `pd-theme-detail-slot-${tid}` });
        body.appendChild(slotEl);
        if (isUninst) {
          slotEl.appendChild(el('div', { class: 'pd-detail-loading', text: `${lt(ctx, 'uninstallBtn')}…` }));
        } else {
          activeSlotEl = slotEl;
          const mountedNow = ensureSlotLoaded(tid, slotEl);
          if (!mountedNow) {
            if ((tid === 'borealis' && !uiState.slotErrMap[tid]) || uiState.slotReqMap[tid]) {
              slotEl.appendChild(el('div', { class: 'pd-detail-loading', text: lt(ctx, 'loadingStudio') }));
            } else if (pack) {
              const hero = mkCoverBox(tid, { borealisHomePreset: cfg.borealisHomePreset, preview: pack.preview }, pack.version ? [el('span', { class: 'pd-cover-pill', text: `v${pack.version}` })] : []);
              slotEl.appendChild(el('div', { class: 'pd-theme-card' }, hero, pack.description ? el('div', { class: 'pd-theme-foot' }, el('p', { class: 'ctrl-desc', text: S(pack.description) })) : null));
            }
          }
        }
      }
      wrap.appendChild(body);
    };

    const renderInto = (container) => {
      cleanupSlot();
      while (container.firstChild) container.removeChild(container.firstChild);
      const tr = uiState.lastTransition || '';
      uiState.lastTransition = '';
      const cls = `pd-theme-gallery${tr === 'push' ? ' is-push' : tr === 'pop' ? ' is-pop' : ''}`;
      const wrap = el('div', { class: cls, 'data-testid': 'dock-theme-gallery', 'data-theme-view': uiState.detailThemeId ? 'detail' : 'list' });
      if (uiState.detailThemeId) renderDetailView(wrap, uiState.detailThemeId);
      else renderListView(wrap);
      container.appendChild(wrap);
    };

    const errOrNull = (v) => Boolean(v);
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
