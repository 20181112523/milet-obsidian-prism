// Obsidian Prism Stats Dashboard -- Archived Sessions Tab (project grouping, multi-filter, unarchive, batch delete; 0 innerHTML)
(function (G) {
  'use strict';
  if (!G) return;

  const UNASSIGNED_ID = '__unassigned__';
  const BATCH_CONCURRENCY = 4;
  const isFn = (v) => typeof v === 'function';
  const isObj = (v) => Boolean(v && typeof v === 'object');
  const isArr = Array.isArray;
  const isStr = (v) => typeof v === 'string';
  const safe = (fn) => { try { return fn(); } catch { return undefined; } };

  function normalizeUriKey(raw) {
    if (!isStr(raw)) return '';
    let s = raw.trim();
    if (!s) return '';
    if (/^file:\/\//i.test(s)) {
      s = s.replace(/^file:\/\//i, '');
      try { s = decodeURIComponent(s); } catch {}
      if (/^\/[a-zA-Z]:/.test(s)) s = s.slice(1);
    }
    if (s.startsWith('\\\\?\\')) s = s.slice(4);
    const wsl = s.match(/^\/mnt\/([a-zA-Z])(?:\/(.*))?$/);
    if (wsl) {
      const rest = String(wsl[2] || '').replace(/\/+/g, '/').replace(/^\/+|\/+$/g, '');
      return rest ? `${wsl[1].toLowerCase()}:/${rest.toLowerCase()}` : `${wsl[1].toLowerCase()}:/`;
    }
    s = s.replace(/\\/g, '/').replace(/\/+/g, '/').replace(/\/+$/g, '');
    if (/^[a-zA-Z]:$/.test(s)) return `${s.toLowerCase()}/`;
    if (/^[a-zA-Z]:\//.test(s)) return s.toLowerCase();
    return s || '/';
  }

  function basenameFromUri(raw) {
    if (!isStr(raw)) return '';
    let s = raw.trim();
    if (!s) return '';
    if (/^file:\/\//i.test(s)) {
      s = s.replace(/^file:\/\//i, '');
      try { s = decodeURIComponent(s); } catch {}
      if (/^\/[a-zA-Z]:/.test(s)) s = s.slice(1);
    }
    s = s.replace(/\\/g, '/').replace(/\/+$/, '');
    if (!s || s === '/') return '';
    const idx = s.lastIndexOf('/');
    return idx >= 0 ? s.slice(idx + 1) : s;
  }

  function parseTsMs(raw) {
    if (raw == null || raw === '') return 0;
    if (typeof raw === 'bigint' || typeof raw === 'number') {
      const n = Number(raw);
      return !Number.isFinite(n) || n <= 0 ? 0 : n < 1e11 ? Math.floor(n * 1000) : Math.floor(n);
    }
    if (isStr(raw)) {
      const s = raw.trim();
      if (!s) return 0;
      if (/^\d+(?:\.\d+)?$/.test(s)) return parseTsMs(Number(s));
      const p = Date.parse(s);
      return Number.isFinite(p) && p > 0 ? p : 0;
    }
    if (isObj(raw)) {
      const sec = Number(raw.seconds ?? raw.sec);
      if (Number.isFinite(sec) && sec > 0) {
        const nanos = Number(raw.nanos || 0);
        return Math.floor(sec * 1000 + (Number.isFinite(nanos) ? nanos / 1e6 : 0));
      }
    }
    return 0;
  }

  function isArchivedUserConversation(s) {
    if (!isObj(s)) return false;
    const ann = s.annotations;
    if (!(s.archived || ann?.archived)) return false;
    if (s.killed || s.deleted || s.forkParentConversationId) return false;
    const meta = s.trajectoryMetadata || {};
    if (meta.parentConversationId || meta.isBattleModeFork || meta.sourceMetadata?.hideFromConversationList) return false;
    const tt = s.trajectoryType;
    return tt !== 'SIDE_QUESTION' && tt !== 'COMMIT_MESSAGE_GENERATION' && tt !== 2 && tt !== 3;
  }

  function extractProjectsFromCatalog(rawList) {
    const out = [], seen = new Set();
    for (const entry of isArr(rawList) ? rawList : []) {
      if (!isObj(entry)) continue;
      const proj = isObj(entry.project) ? entry.project : entry;
      const id = isStr(proj.id) && proj.id.trim() ? proj.id.trim() : '';
      if (!id || seen.has(id) || id === 'outside-of-project' || isObj(proj.sidecar)) continue;
      seen.add(id);
      const pathKeys = [];
      const addKey = (rawUri) => {
        const k = rawUri ? normalizeUriKey(rawUri) : '';
        if (k && !pathKeys.includes(k)) pathKeys.push(k);
      };
      addKey(proj.path || proj.rootPath || proj.uri?.fsPath || '');
      const resources = proj?.projectResources?.resources;
      if (isArr(resources)) {
        for (const res of resources) {
          const v = res?.type?.value;
          addKey(isStr(v) ? v : v?.folderUri || v?.uri || v?.path || '');
        }
      }
      out.push({ id, name: String(proj.name || proj.label || id).trim(), pathKeys });
    }
    return out;
  }

  function collectArchivedByProject({ projects = [], summaries = null, untitledLabel = 'Untitled', unassignedLabel = 'Unassigned' } = {}) {
    const projById = new Map();
    const pathToProjId = new Map();
    for (const p of isArr(projects) ? projects : []) {
      if (!p?.id) continue;
      projById.set(p.id, { id: p.id, name: p.name || p.id });
      for (const k of isArr(p.pathKeys) ? p.pathKeys : []) {
        if (k && !pathToProjId.has(k)) pathToProjId.set(k, p.id);
      }
    }

    const entries = isArr(summaries)
      ? summaries.map((s) => [String(s?.cascadeId || s?.id || ''), s])
      : isObj(summaries) ? Object.entries(summaries) : [];

    const groupMap = new Map();
    const allItems = [];
    const ensureGroup = (id, name) => {
      let g = groupMap.get(id);
      if (!g) { g = { id, name, items: [] }; groupMap.set(id, g); }
      return g;
    };

    for (const [cid, s] of entries) {
      if (!cid || !isArchivedUserConversation(s)) continue;
      const tm = s.trajectoryMetadata || {};
      const ann = s.annotations || {};
      let pid = '';
      let pname = '';

      const directPid = String(s.projectId || s.workspaceId || tm.projectId || tm.workspaceId || '').trim();
      if (directPid && projById.has(directPid)) {
        pid = directPid;
        pname = projById.get(directPid).name;
      }

      const candidateUris = [];
      for (const u of [s.workspaceUri, s.workspacePath, tm.workspaceUri]) {
        if (isStr(u) && u.trim()) candidateUris.push(u.trim());
      }
      const wsList = isArr(s.workspaces) ? s.workspaces : isArr(tm.workspaces) ? tm.workspaces : [];
      for (const ws of wsList) {
        if (isStr(ws)) { if (ws.trim()) candidateUris.push(ws.trim()); }
        else if (isObj(ws)) {
          for (const u of [ws.workspaceFolderAbsoluteUri, ws.gitRootAbsoluteUri, ws.uri, ws.path]) {
            if (isStr(u) && u.trim()) candidateUris.push(u.trim());
          }
        }
      }

      if (!pid) {
        for (const rawUri of candidateUris) {
          const hit = pathToProjId.get(normalizeUriKey(rawUri));
          if (hit && projById.has(hit)) { pid = hit; pname = projById.get(hit).name; break; }
        }
      }
      if (!pid && candidateUris.length) {
        const k = normalizeUriKey(candidateUris[0]);
        const base = basenameFromUri(candidateUris[0]);
        if (k && base) { pid = `ws:${k}`; pname = base; }
      }
      if (!pid) { pid = UNASSIGNED_ID; pname = unassignedLabel; }

      const item = {
        cascadeId: cid,
        title: String(ann.title || s.summary || s.title || '').trim() || untitledLabel,
        projectId: pid,
        projectName: pname,
        updatedAt: parseTsMs(s.lastModifiedTime) || parseTsMs(s.updatedAt) || parseTsMs(s.createdTime) || 0,
        stepCount: Number(s.stepCount || 0) || 0,
      };
      ensureGroup(pid, pname).items.push(item);
      allItems.push(item);
    }

    const groups = [...groupMap.values()];
    for (const g of groups) g.items.sort((a, b) => b.updatedAt - a.updatedAt || a.title.localeCompare(b.title));
    groups.sort((a, b) => {
      if (a.id === UNASSIGNED_ID && b.id !== UNASSIGNED_ID) return 1;
      if (b.id === UNASSIGNED_ID && a.id !== UNASSIGNED_ID) return -1;
      return b.items.length - a.items.length || a.name.localeCompare(b.name);
    });
    allItems.sort((a, b) => b.updatedAt - a.updatedAt);
    return { groups, allItems };
  }

  function probeHostServices(doc) {
    const rootEl = doc?.getElementById?.('root') || doc?.body?.firstElementChild;
    if (!rootEl) return { store: null, pms: null, client: null };
    const fk = Object.keys(rootEl).find((k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$'));
    const raw = fk ? rootEl[fk] : null;
    const start = raw?.current || raw?.stateNode?.current || raw;
    if (!start) return { store: null, pms: null, client: null };
    let store = null, pms = null, client = null;
    const seen = new Set(), q = [start];
    for (let i = 0; i < q.length && i < 9000; i++) {
      const f = q[i];
      if (!isObj(f) || seen.has(f)) continue;
      seen.add(f);
      const v = f.memoizedProps?.value;
      if (!store && isFn(v?.store?.getState)) store = v.store;
      if (!pms && v?.core?.projectManagementService) pms = v.core.projectManagementService;
      if (!client && isFn(v?.updateConversationAnnotations) && isFn(v?.deleteCascadeTrajectory)) client = v;
      if (store && pms && client) break;
      if (f.child) q.push(f.child);
      if (f.sibling) q.push(f.sibling);
    }
    return { store, pms, client };
  }

  function createHostArchivedBridge(doc, win) {
    const getLsBridge = () => win?.__agPrismHostLsBridge || G.__agPrismHostLsBridge || null;

    async function loadArchived({ untitledLabel, unassignedLabel }) {
      const { store, pms } = probeHostServices(doc);
      const rawProjects = safe(() => pms?.projectsStateProvider?.getState?.()) || [];
      const projects = extractProjectsFromCatalog(rawProjects);
      const st = safe(() => store?.getState?.());
      let summaries = st?.trajectorySummaries?.summaries || st?.conversation?.summaries || null;
      if (!summaries || (isObj(summaries) && !Object.keys(summaries).length)) {
        const ls = getLsBridge();
        if (isFn(ls?.callLs)) {
          const res = await ls.callLs('getAllCascadeTrajectories', {}).catch(() => null);
          summaries = res?.trajectorySummaries || summaries;
        }
      }
      return collectArchivedByProject({ projects, summaries, untitledLabel, unassignedLabel });
    }

    async function unarchive(cid) {
      if (!cid) return { ok: false, error: 'missing_id' };
      const { client } = probeHostServices(doc);
      if (isFn(client?.updateConversationAnnotations)) {
        try {
          await client.updateConversationAnnotations(cid, { archived: false }, true);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: String(err?.message || err) };
        }
      }
      const ls = getLsBridge();
      if (isFn(ls?.callLs)) {
        const res = await ls.callLs('updateConversationAnnotations', {
          cascadeIds: [cid],
          annotations: { archived: false },
          mergeAnnotations: true,
        });
        if (res !== null) return { ok: true };
      }
      return { ok: false, error: 'host_api_unavailable' };
    }

    async function remove(cid) {
      if (!cid) return { ok: false, error: 'missing_id' };
      const { client } = probeHostServices(doc);
      if (isFn(client?.deleteCascadeTrajectory)) {
        try {
          await client.deleteCascadeTrajectory(cid);
          return { ok: true };
        } catch (err) {
          return { ok: false, error: String(err?.message || err) };
        }
      }
      const ls = getLsBridge();
      if (isFn(ls?.callLs)) {
        const res = await ls.callLs('deleteCascadeTrajectory', { cascadeId: cid });
        if (res !== null) return { ok: true };
      }
      return { ok: false, error: 'host_api_unavailable' };
    }

    return { loadArchived, unarchive, remove };
  }

  async function runWithConcurrency(items, concurrency, worker, onProgress) {
    const list = isArr(items) ? items : [];
    const total = list.length;
    if (!total) return { succeeded: [], failed: [] };
    const limit = Math.max(1, Math.min(concurrency || BATCH_CONCURRENCY, total));
    let cursor = 0, done = 0;
    const succeeded = [], failed = [];
    const next = async () => {
      while (cursor < total) {
        const item = list[cursor++];
        let ok = false;
        try {
          const r = await worker(item);
          ok = Boolean(r?.ok !== false);
        } catch { ok = false; }
        if (ok) succeeded.push(item); else failed.push(item);
        done += 1;
        onProgress?.(done, total);
      }
    };
    await Promise.all(Array.from({ length: limit }, () => next()));
    return { succeeded, failed };
  }

  function renderArchivedTab(doc, state, C, tr, hooks = {}) {
    const { mk, fmtShortDate } = C;
    const { showToast, onOpenModal, onCloseModal, bridge: customBridge } = hooks;
    const win = hooks.win || (typeof window !== 'undefined' ? window : G);
    const bridge = customBridge || createHostArchivedBridge(doc, win);

    if (!(state.archSelectedProjects instanceof Set)) state.archSelectedProjects = new Set();
    if (!(state.archSelectedIds instanceof Set)) state.archSelectedIds = new Set();
    if (!(state.archCollapsed instanceof Set)) state.archCollapsed = new Set();
    if (typeof state.archQuery !== 'string') state.archQuery = '';

    const root = mk(doc, 'div', { cls: 'st-arch-root' });
    const headerCard = mk(doc, 'div', { cls: 'st-card' });
    const listWrap = mk(doc, 'div', { cls: 'st-arch-list' });
    root.append(headerCard, listWrap);

    let lastClickedId = '';
    let busy = false;

    const getGroups = () => (isArr(state.archGroups) ? state.archGroups : []);

    const getFilteredGroups = () => {
      const q = state.archQuery.trim().toLowerCase();
      const projFilter = state.archSelectedProjects;
      const out = [];
      for (const g of getGroups()) {
        if (projFilter.size > 0 && !projFilter.has(g.id)) continue;
        const items = q
          ? g.items.filter((it) => `${it.title} ${g.name}`.toLowerCase().includes(q))
          : g.items;
        if (items.length) out.push({ ...g, items });
      }
      return out;
    };

    const pruneDeletedIds = (removedSet) => {
      if (!removedSet || !removedSet.size) return;
      const nextGroups = [];
      for (const g of getGroups()) {
        const items = g.items.filter((it) => !removedSet.has(it.cascadeId));
        if (items.length) nextGroups.push({ ...g, items });
      }
      state.archGroups = nextGroups;
      for (const cid of removedSet) state.archSelectedIds.delete(cid);
      const validPids = new Set(nextGroups.map((g) => g.id));
      for (const pid of [...state.archSelectedProjects]) {
        if (!validPids.has(pid)) state.archSelectedProjects.delete(pid);
      }
    };

    const openDeleteConfirm = (itemsToDelete) => {
      if (!itemsToDelete.length || busy) return;
      const isBatch = itemsToDelete.length > 1;
      const backdrop = mk(doc, 'div', { cls: 'st-modal-backdrop', attrs: { role: 'dialog', 'aria-modal': 'true' } });
      const titleText = isBatch
        ? tr(`确认批量删除 ${itemsToDelete.length} 个会话`, `Delete ${itemsToDelete.length} Archived Sessions`)
        : tr('确认删除会话', 'Delete Archived Session');
      const descText = tr(
        '此操作将永久删除所选已归档会话及其记录与产物，无法撤销。',
        'This permanently deletes the selected archived session(s), transcripts, and artifacts. This cannot be undone.'
      );

      const previewList = mk(doc, 'ul', { cls: 'st-modal-list' });
      const shown = itemsToDelete.slice(0, 5);
      for (const it of shown) {
        previewList.appendChild(mk(doc, 'li', null, [
          mk(doc, 'span', { cls: 'st-modal-item-title', text: it.title }),
          mk(doc, 'span', { cls: 'st-badge', text: it.projectName }),
        ]));
      }
      if (itemsToDelete.length > shown.length) {
        previewList.appendChild(mk(doc, 'li', {
          cls: 'st-modal-more',
          text: tr(`以及其余 ${itemsToDelete.length - shown.length} 个会话…`, `and ${itemsToDelete.length - shown.length} more...`),
        }));
      }

      let deleting = false;
      const closeModal = () => {
        if (deleting) return;
        backdrop.remove();
        onCloseModal?.();
      };

      const cancelBtn = mk(doc, 'button', {
        cls: 'st-btn',
        text: tr('取消', 'Cancel'),
        attrs: { type: 'button', 'data-testid': 'st-arch-confirm-cancel' },
        on: { click: closeModal },
      });
      const confirmBtn = mk(doc, 'button', {
        cls: 'st-btn is-danger',
        text: isBatch ? tr(`确认删除 (${itemsToDelete.length})`, `Delete (${itemsToDelete.length})`) : tr('确认删除', 'Delete'),
        attrs: { type: 'button', 'data-testid': 'st-arch-confirm-ok' },
      });

      confirmBtn.addEventListener('click', async () => {
        if (deleting) return;
        deleting = true;
        busy = true;
        cancelBtn.disabled = true;
        confirmBtn.disabled = true;
        confirmBtn.textContent = tr(`删除中 0/${itemsToDelete.length}...`, `Deleting 0/${itemsToDelete.length}...`);
        const { succeeded, failed } = await runWithConcurrency(
          itemsToDelete,
          BATCH_CONCURRENCY,
          (it) => bridge.remove(it.cascadeId),
          (done, total) => {
            confirmBtn.textContent = tr(`删除中 ${done}/${total}...`, `Deleting ${done}/${total}...`);
          }
        );
        deleting = false;
        busy = false;
        backdrop.remove();
        onCloseModal?.();

        if (succeeded.length) pruneDeletedIds(new Set(succeeded.map((x) => x.cascadeId)));
        if (failed.length === 0) {
          showToast?.(tr(`已删除 ${succeeded.length} 个已归档会话`, `Deleted ${succeeded.length} archived session(s)`));
        } else if (succeeded.length > 0) {
          showToast?.(tr(`已删除 ${succeeded.length} 个，${failed.length} 个删除失败`, `Deleted ${succeeded.length}, ${failed.length} failed`));
        } else {
          showToast?.(tr('删除失败，请确认宿主连接正常', 'Delete failed; host client unavailable'));
        }
        draw();
      });

      backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });
      const modal = mk(doc, 'div', { cls: 'st-modal' }, [
        mk(doc, 'div', { cls: 'st-modal-title', text: titleText }),
        mk(doc, 'div', { cls: 'st-modal-desc', text: descText }),
        previewList,
        mk(doc, 'div', { cls: 'st-modal-foot' }, [cancelBtn, confirmBtn]),
      ]);
      backdrop.appendChild(modal);

      const mountTarget = hooks.modalHost || root;
      mountTarget.appendChild(backdrop);
      onOpenModal?.(closeModal);
    };

    const handleUnarchive = async (item, btn) => {
      if (busy) return;
      btn.disabled = true;
      btn.textContent = tr('恢复中...', 'Restoring...');
      const res = await bridge.unarchive(item.cascadeId);
      if (res?.ok) {
        pruneDeletedIds(new Set([item.cascadeId]));
        showToast?.(tr(`已解除归档：${item.title}`, `Unarchived: ${item.title}`));
        draw();
      } else {
        btn.disabled = false;
        btn.textContent = tr('解除归档', 'Unarchive');
        showToast?.(tr('解除归档失败', 'Failed to unarchive'));
      }
    };

    const draw = () => {
      while (headerCard.firstChild) headerCard.firstChild.remove();
      while (listWrap.firstChild) listWrap.firstChild.remove();

      const groups = getGroups();
      const totalCount = groups.reduce((s, g) => s + g.items.length, 0);
      const filteredGroups = getFilteredGroups();
      const visibleItems = filteredGroups.flatMap((g) => g.items);
      const visibleIds = visibleItems.map((it) => it.cascadeId);
      const selectedVisibleCount = visibleIds.filter((id) => state.archSelectedIds.has(id)).length;
      const totalSelectedCount = state.archSelectedIds.size;

      // Card header
      const refreshBtn = mk(doc, 'button', {
        cls: 'st-btn',
        text: state.archLoading ? tr('加载中...', 'Loading...') : tr('刷新列表', 'Refresh'),
        attrs: { type: 'button', ...(state.archLoading ? { disabled: '' } : null) },
        on: { click: () => void reload() },
      });
      headerCard.appendChild(mk(doc, 'div', { cls: 'st-card-hd' }, [
        mk(doc, 'div', null, [
          mk(doc, 'div', { cls: 'st-card-title', text: tr('已归档会话管理', 'Archived Sessions') }),
          mk(doc, 'div', {
            cls: 'st-card-sub',
            text: tr(
              `共 ${totalCount} 个已归档会话 · 当前显示 ${visibleItems.length} 个`,
              `${totalCount} archived total · ${visibleItems.length} shown`
            ),
          }),
        ]),
        refreshBtn,
      ]));

      // Project multi-select filter chips
      if (groups.length > 0) {
        const chipsRow = mk(doc, 'div', { cls: 'st-chip-row', attrs: { 'data-testid': 'st-arch-project-filters' } });
        const allChip = mk(doc, 'button', {
          cls: state.archSelectedProjects.size === 0 ? 'st-chip is-active' : 'st-chip',
          attrs: { type: 'button', 'data-proj-id': '__all__' },
          on: {
            click: () => {
              state.archSelectedProjects.clear();
              draw();
            },
          },
        }, [
          mk(doc, 'span', { text: tr('全部项目', 'All Projects') }),
          mk(doc, 'span', { cls: 'st-chip-cnt', text: String(totalCount) }),
        ]);
        chipsRow.appendChild(allChip);

        for (const g of groups) {
          const active = state.archSelectedProjects.has(g.id);
          const chip = mk(doc, 'button', {
            cls: active ? 'st-chip is-active' : 'st-chip',
            attrs: { type: 'button', 'data-proj-id': g.id, 'aria-pressed': active ? 'true' : 'false' },
            on: {
              click: () => {
                if (state.archSelectedProjects.has(g.id)) state.archSelectedProjects.delete(g.id);
                else state.archSelectedProjects.add(g.id);
                draw();
              },
            },
          }, [
            mk(doc, 'span', { text: g.name }),
            mk(doc, 'span', { cls: 'st-chip-cnt', text: String(g.items.length) }),
          ]);
          chipsRow.appendChild(chip);
        }
        headerCard.appendChild(chipsRow);
      }

      // Search & batch toolbar
      const searchInp = mk(doc, 'input', {
        cls: 'st-input',
        attrs: {
          type: 'search',
          placeholder: tr('搜索已归档会话标题或项目...', 'Filter archived sessions...'),
          value: state.archQuery,
        },
      });
      searchInp.addEventListener('input', (e) => {
        state.archQuery = e.target.value;
        draw();
        // Keep focus on search input after redraw
        const nextInp = headerCard.querySelector('input[type="search"]');
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); } catch {}
        }
      });

      const selectAllCb = mk(doc, 'input', {
        cls: 'st-cb',
        attrs: { type: 'checkbox', 'data-testid': 'st-arch-select-all' },
      });
      selectAllCb.checked = visibleIds.length > 0 && selectedVisibleCount === visibleIds.length;
      selectAllCb.indeterminate = selectedVisibleCount > 0 && selectedVisibleCount < visibleIds.length;
      selectAllCb.disabled = visibleIds.length === 0;
      selectAllCb.addEventListener('change', () => {
        if (selectAllCb.checked) {
          for (const id of visibleIds) state.archSelectedIds.add(id);
        } else {
          for (const id of visibleIds) state.archSelectedIds.delete(id);
        }
        draw();
      });

      const selectAllLbl = mk(doc, 'label', { cls: 'st-cb-lbl' }, [
        selectAllCb,
        mk(doc, 'span', { text: tr(`全选当前 (${visibleIds.length})`, `Select Shown (${visibleIds.length})`) }),
      ]);

      const rightActs = mk(doc, 'div', { cls: 'st-arch-acts' });
      if (totalSelectedCount > 0) {
        rightActs.appendChild(mk(doc, 'span', {
          cls: 'st-card-sub',
          text: tr(`已选 ${totalSelectedCount} 项`, `${totalSelectedCount} selected`),
        }));
        rightActs.appendChild(mk(doc, 'button', {
          cls: 'st-btn',
          text: tr('清空选择', 'Clear'),
          attrs: { type: 'button' },
          on: { click: () => { state.archSelectedIds.clear(); draw(); } },
        }));
      }
      const batchDelBtn = mk(doc, 'button', {
        cls: 'st-btn is-danger',
        text: totalSelectedCount > 0
          ? tr(`批量删除 (${totalSelectedCount})`, `Delete Selected (${totalSelectedCount})`)
          : tr('批量删除', 'Batch Delete'),
        attrs: {
          type: 'button',
          'data-testid': 'st-arch-batch-delete',
          ...(totalSelectedCount === 0 ? { disabled: '' } : null),
        },
        on: {
          click: () => {
            const byId = new Map();
            for (const g of groups) for (const it of g.items) byId.set(it.cascadeId, it);
            const picked = [...state.archSelectedIds].map((id) => byId.get(id)).filter(Boolean);
            openDeleteConfirm(picked);
          },
        },
      });
      rightActs.appendChild(batchDelBtn);

      headerCard.appendChild(mk(doc, 'div', { cls: 'st-toolbar' }, [
        mk(doc, 'div', { style: { display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' } }, [searchInp, selectAllLbl]),
        rightActs,
      ]));

      // Body: loading / empty / grouped list
      if (state.archLoading && !state.archLoaded) {
        listWrap.appendChild(mk(doc, 'div', { cls: 'st-card' }, [
          mk(doc, 'div', { cls: 'st-empty', text: tr('正在读取已归档会话...', 'Loading archived sessions...') }),
        ]));
        return;
      }
      if (!filteredGroups.length) {
        listWrap.appendChild(mk(doc, 'div', { cls: 'st-card' }, [
          mk(doc, 'div', {
            cls: 'st-empty',
            text: totalCount === 0
              ? tr('暂无已归档会话', 'No archived sessions')
              : tr('当前筛选条件下无匹配的已归档会话', 'No archived sessions match the current filters'),
          }),
        ]));
        return;
      }

      for (const g of filteredGroups) {
        const collapsed = state.archCollapsed.has(g.id);
        const gIds = g.items.map((it) => it.cascadeId);
        const gSelCnt = gIds.filter((id) => state.archSelectedIds.has(id)).length;

        const grpCb = mk(doc, 'input', { cls: 'st-cb', attrs: { type: 'checkbox' } });
        grpCb.checked = gIds.length > 0 && gSelCnt === gIds.length;
        grpCb.indeterminate = gSelCnt > 0 && gSelCnt < gIds.length;
        grpCb.addEventListener('change', (e) => {
          e.stopPropagation();
          if (grpCb.checked) { for (const id of gIds) state.archSelectedIds.add(id); }
          else { for (const id of gIds) state.archSelectedIds.delete(id); }
          draw();
        });

        const toggleBtn = mk(doc, 'button', {
          cls: 'st-arch-grp-toggle',
          attrs: { type: 'button', 'aria-expanded': collapsed ? 'false' : 'true' },
          on: {
            click: () => {
              if (state.archCollapsed.has(g.id)) state.archCollapsed.delete(g.id);
              else state.archCollapsed.add(g.id);
              draw();
            },
          },
        }, [
          mk(doc, 'span', { cls: 'st-arch-chev', text: collapsed ? '▸' : '▾' }),
          mk(doc, 'span', { cls: 'st-arch-grp-name', text: g.name }),
          mk(doc, 'span', { cls: 'st-badge', text: tr(`${g.items.length} 个会话`, `${g.items.length}`) }),
        ]);

        const grpHead = mk(doc, 'div', { cls: 'st-arch-grp-hd' }, [grpCb, toggleBtn]);
        const grpCard = mk(doc, 'div', { cls: 'st-card st-arch-group', attrs: { 'data-group-id': g.id } }, [grpHead]);

        if (!collapsed) {
          const rowsEl = mk(doc, 'div', { cls: 'st-arch-rows' });
          for (const it of g.items) {
            const checked = state.archSelectedIds.has(it.cascadeId);
            const rowCb = mk(doc, 'input', {
              cls: 'st-cb',
              attrs: { type: 'checkbox', ...(checked ? { checked: '' } : null) },
            });
            rowCb.checked = checked;
            const toggleRow = (shiftKey) => {
              if (shiftKey && lastClickedId && visibleIds.includes(lastClickedId)) {
                const a = visibleIds.indexOf(lastClickedId);
                const b = visibleIds.indexOf(it.cascadeId);
                const [lo, hi] = a < b ? [a, b] : [b, a];
                const want = !checked;
                for (let idx = lo; idx <= hi; idx++) {
                  if (want) state.archSelectedIds.add(visibleIds[idx]);
                  else state.archSelectedIds.delete(visibleIds[idx]);
                }
              } else {
                if (state.archSelectedIds.has(it.cascadeId)) state.archSelectedIds.delete(it.cascadeId);
                else state.archSelectedIds.add(it.cascadeId);
              }
              lastClickedId = it.cascadeId;
              draw();
            };
            rowCb.addEventListener('click', (e) => { e.stopPropagation(); toggleRow(Boolean(e.shiftKey)); });

            const metaParts = [];
            if (it.updatedAt) metaParts.push(fmtShortDate(it.updatedAt));
            if (it.stepCount > 0) metaParts.push(tr(`${it.stepCount} 步`, `${it.stepCount} steps`));

            const unarchBtn = mk(doc, 'button', {
              cls: 'st-btn st-btn-sm',
              text: tr('解除归档', 'Unarchive'),
              attrs: { type: 'button', 'data-testid': 'st-arch-unarchive-btn' },
            });
            unarchBtn.addEventListener('click', (e) => {
              e.stopPropagation();
              void handleUnarchive(it, unarchBtn);
            });

            const delBtn = mk(doc, 'button', {
              cls: 'st-btn st-btn-sm is-danger-ghost',
              text: tr('删除', 'Delete'),
              attrs: { type: 'button', 'data-testid': 'st-arch-delete-btn' },
              on: { click: (e) => { e.stopPropagation(); openDeleteConfirm([it]); } },
            });

            const row = mk(doc, 'div', {
              cls: checked ? 'st-arch-row is-selected' : 'st-arch-row',
              attrs: { 'data-cascade-id': it.cascadeId },
            }, [
              rowCb,
              mk(doc, 'div', { cls: 'st-arch-info' }, [
                mk(doc, 'div', { cls: 'st-arch-title', text: it.title, title: it.title }),
                metaParts.length ? mk(doc, 'div', { cls: 'st-arch-meta', text: metaParts.join(' · ') }) : null,
              ]),
              mk(doc, 'div', { cls: 'st-arch-row-acts' }, [unarchBtn, delBtn]),
            ]);
            rowsEl.appendChild(row);
          }
          grpCard.appendChild(rowsEl);
        }
        listWrap.appendChild(grpCard);
      }
    };

    const reload = async () => {
      state.archLoading = true;
      draw();
      try {
        const res = await bridge.loadArchived({
          untitledLabel: tr('未命名会话', 'Untitled'),
          unassignedLabel: tr('未归属项目', 'Unassigned'),
        });
        state.archGroups = res.groups || [];
        state.archLoaded = true;
        // Prune stale selections
        const validIds = new Set((res.allItems || []).map((x) => x.cascadeId));
        for (const cid of [...state.archSelectedIds]) if (!validIds.has(cid)) state.archSelectedIds.delete(cid);
        const validPids = new Set(state.archGroups.map((g) => g.id));
        for (const pid of [...state.archSelectedProjects]) if (!validPids.has(pid)) state.archSelectedProjects.delete(pid);
      } finally {
        state.archLoading = false;
        draw();
      }
    };

    draw();
    if (!state.archLoaded && !state.archLoading) void reload();
    root.__reloadArchived = reload;
    return root;
  }

  const api = Object.freeze({
    UNASSIGNED_ID,
    normalizeUriKey,
    parseTsMs,
    isArchivedUserConversation,
    extractProjectsFromCatalog,
    collectArchivedByProject,
    runWithConcurrency,
    renderArchivedTab,
  });
  G.__agPrismStatsArchivedTab = api;
  if (typeof window !== 'undefined' && window !== G) window.__agPrismStatsArchivedTab = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
