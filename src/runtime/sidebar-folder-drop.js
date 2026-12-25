// Obsidian Prism -- Sidebar Folder Drag-and-Drop Project Creator (src/runtime/sidebar-folder-drop.js)
// Drag local folders from OS file manager onto the left sidebar to create (or locate) Antigravity projects.
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const STYLE_ID = 'ag-prism-sb-drop-css';
  const OVERLAY_TESTID = 'ag-prism-sb-drop-overlay';
  const TOAST_ID = 'ag-prism-sb-drop-toast';
  const HIGHLIGHT_ATTR = 'data-ag-sb-drop-hi';
  const NO_TR = [
    ['translate', 'no'], ['data-no-translate', 'true'], ['data-ag-localization-skip', 'true'],
    ['data-agy-no-translate', 'true'], ['data-antigravity-zh-skip', '1'],
    ['data-ag-no-i18n', '1'], ['data-agi18n-ignore', 'true'], ['data-ag-owned', '1'],
  ];

  const I18N = {
    'zh-CN': ['松开以创建项目', '已创建项目', '已创建 {n} 个项目', '项目已存在，已为你定位', '仅支持拖入文件夹创建项目', '创建项目失败'],
    'zh-TW': ['放開以建立專案', '已建立專案', '已建立 {n} 個專案', '專案已存在，已為你定位', '僅支援拖入資料夾建立專案', '建立專案失敗'],
    en: ['Drop folder to create project', 'Project created', 'Created {n} projects', 'Project already exists', 'Drop a folder to create a project', 'Failed to create project'],
    ja: ['ドロップしてプロジェクト作成', 'プロジェクトを作成しました', '{n} 件のプロジェクトを作成しました', '既存のプロジェクトへ移動しました', 'フォルダをドロップして作成してください', 'プロジェクトの作成に失敗しました'],
    ko: ['놓아서 프로젝트 생성', '프로젝트를 생성했습니다', '프로젝트 {n}개를 생성했습니다', '이미 존재하는 프로젝트입니다', '폴더를 드롭하여 프로젝트를 만드세요', '프로젝트 생성 실패'],
    es: ['Suelta la carpeta para crear proyecto', 'Proyecto creado', '{n} proyectos creados', 'El proyecto ya existe', 'Suelta una carpeta para crear un proyecto', 'Error al crear el proyecto'],
    fr: ['Déposez un dossier pour créer un projet', 'Projet créé', '{n} projets créés', 'Le projet existe déjà', 'Déposez un dossier pour créer un projet', 'Échec de création du projet'],
    de: ['Ordner ablegen zum Erstellen', 'Projekt erstellt', '{n} Projekte erstellt', 'Projekt existiert bereits', 'Ordner ablegen, um ein Projekt zu erstellen', 'Projekterstellung fehlgeschlagen'],
    tr: ['Proje oluşturmak için klasörü bırakın', 'Proje oluşturuldu', '{n} proje oluşturuldu', 'Proje zaten mevcut', 'Proje oluşturmak için bir klasör bırakın', 'Proje oluşturulamadı'],
    vi: ['Thả thư mục để tạo dự án', 'Đã tạo dự án', 'Đã tạo {n} dự án', 'Dự án đã tồn tại', 'Hãy thả thư mục để tạo dự án', 'Tạo dự án thất bại'],
    'pt-BR': ['Solte a pasta para criar projeto', 'Projeto criado', '{n} projetos criados', 'O projeto já existe', 'Solte uma pasta para criar um projeto', 'Falha ao criar projeto'],
  };

  const DROP_CSS = [
    `[${HIGHLIGHT_ATTR}="1"]{outline:1.5px solid var(--ag-cs-accent,var(--primary,#3b82f6))!important;outline-offset:-1px!important;background:color-mix(in srgb,var(--ag-cs-accent,var(--primary,#3b82f6)) 14%,transparent)!important;transition:background .25s ease,outline-color .25s ease!important}`,
    `#${TOAST_ID}{position:fixed;right:18px;bottom:20px;z-index:9600;max-width:340px;padding:10px 14px;border-radius:10px;border:1px solid color-mix(in srgb,var(--foreground,#fff) 14%,transparent);background:color-mix(in srgb,var(--card,#181b22) 92%,transparent);backdrop-filter:blur(12px);color:var(--foreground,#f1f5f9);box-shadow:0 10px 30px rgba(0,0,0,.32);font-size:12.5px;line-height:1.4;pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .18s ease,transform .18s ease}`,
    `#${TOAST_ID}[data-show="1"]{opacity:1;transform:translateY(0)}`,
    `#${TOAST_ID} .ag-sbd-t{font-weight:600;margin-bottom:2px}`,
    `#${TOAST_ID} .ag-sbd-m{color:var(--muted-foreground,#94a3b8);word-break:break-word}`,
  ].join('');

  const isFn = (v) => typeof v === 'function';
  const isObj = (v) => Boolean(v && typeof v === 'object');
  const markOwned = (el) => {
    if (isFn(el?.setAttribute)) for (let i = 0; i < NO_TR.length; i++) el.setAttribute(NO_TR[i][0], NO_TR[i][1]);
    return el;
  };

  function decodeSafe(v) {
    try { return decodeURIComponent(v); } catch { return v; }
  }

  function parseFileUri(uri) {
    const clean = String(uri || '').trim().split('#')[0].split('?')[0];
    if (!/^file:\/\//i.test(clean)) return null;
    try {
      const u = new URL(clean);
      let host = (u.hostname || '').toLowerCase();
      if (host === 'localhost') host = '';
      const decodedPath = decodeSafe(u.pathname || '/').replace(/^\/([A-Za-z]):(?=\/|$)/, (_, d) => `/${d.toLowerCase()}:`);
      return { host, decodedPath };
    } catch {
      return null;
    }
  }

  function normalizeFolderUri(uri) {
    const parsed = parseFileUri(uri);
    if (!parsed) return '';
    const rawSegs = parsed.decodedPath.split('/').filter(Boolean);
    if (!rawSegs.length) return parsed.host ? `file://${encodeURIComponent(parsed.host)}/` : 'file:///';
    if (/^[a-z]:$/i.test(rawSegs[0])) {
      const drive = rawSegs[0][0].toLowerCase();
      const rest = rawSegs.slice(1).map(encodeURIComponent);
      return rest.length ? `file:///${drive}%3A/${rest.join('/')}` : `file:///${drive}%3A/`;
    }
    const encodedSegs = rawSegs.map(encodeURIComponent);
    const hostPart = parsed.host ? encodeURIComponent(parsed.host) : '';
    return `file://${hostPart}/${encodedSegs.join('/')}`;
  }

  function localPathToFileUri(rawPath) {
    const input = String(rawPath || '').trim();
    if (!input || /[\x00-\x1f\x7f]/.test(input) || /^(?:\\\\|\/\/)[?.][\\/]/.test(input)) return '';
    if (/^file:\/\//i.test(input)) return normalizeFolderUri(input);
    if (/^(?:\\\\|\/\/)[^\\/]+[\\/][^\\/]+/.test(input)) {
      const norm = input.replace(/\\/g, '/').replace(/^\/+/, '');
      const slash = norm.indexOf('/');
      const host = slash === -1 ? norm : norm.slice(0, slash);
      const rest = slash === -1 ? '' : norm.slice(slash + 1);
      const segs = rest.split('/').filter(Boolean).map(encodeURIComponent);
      return `file://${encodeURIComponent(host.toLowerCase())}/${segs.join('/')}`;
    }
    if (input.startsWith('//')) return '';
    const winDrive = /^([A-Za-z]):[\\/](.*)$/.exec(input);
    if (winDrive) {
      const drive = winDrive[1].toLowerCase();
      const segs = String(winDrive[2] || '').replace(/\\/g, '/').split('/').filter(Boolean).map(encodeURIComponent);
      return segs.length ? `file:///${drive}%3A/${segs.join('/')}` : `file:///${drive}%3A/`;
    }
    if (input.startsWith('/')) {
      const segs = input.split('/').filter(Boolean).map(encodeURIComponent);
      return segs.length ? `file:///${segs.join('/')}` : 'file:///';
    }
    return '';
  }

  function folderBaseName(uri) {
    const parsed = parseFileUri(normalizeFolderUri(uri) || uri);
    if (!parsed) return 'workspace';
    const segs = parsed.decodedPath.split('/').filter(Boolean);
    if (!segs.length) return 'workspace';
    const last = segs[segs.length - 1];
    if (segs.length === 1 && /^[a-z]:$/i.test(last)) return last[0].toUpperCase();
    return last || 'workspace';
  }

  function uniqueProjectName(uri, existingProjects = []) {
    const taken = new Set(
      (existingProjects || [])
        .map((e) => String(e?.project?.name || e?.name || '').trim().toLowerCase())
        .filter(Boolean)
    );
    const base = folderBaseName(uri) || 'workspace';
    if (!taken.has(base.toLowerCase())) return base;
    const parsed = parseFileUri(normalizeFolderUri(uri) || uri);
    const segs = parsed
      ? parsed.decodedPath.split('/').filter(Boolean).filter((s, idx) => !(idx === 0 && /^[a-z]:$/i.test(s)))
      : [];
    for (let i = segs.length - 2; i >= 0; i--) {
      const cand = segs.slice(i).join('/');
      if (cand && !taken.has(cand.toLowerCase())) return cand;
    }
    let n = 2;
    while (taken.has(`${base} (${n})`.toLowerCase())) n++;
    return `${base} (${n})`;
  }

  function findExistingLocalProject(uri, existingProjects = []) {
    const target = normalizeFolderUri(uri);
    if (!target) return null;
    let archivedMatch = null;
    for (const entry of existingProjects || []) {
      const project = entry?.project;
      if (!project || project.backendType === 2 || project.backendType === 3 || entry?.isCloud) continue;
      const resources = project.projectResources?.resources;
      if (!Array.isArray(resources) || resources.length !== 1) continue;
      const res = resources[0];
      const resUri =
        res?.type?.case === 'folderUri'
          ? res.type.value
          : res?.type?.case === 'gitFolder'
            ? res.type.value?.folderUri
            : res?.folderUri || res?.uri || '';
      if (normalizeFolderUri(resUri) !== target) continue;
      if (!project.archived) return entry;
      if (!archivedMatch) archivedMatch = entry;
    }
    return archivedMatch;
  }

  function isExternalFileDrag(dt, internalDrag) {
    if (!dt || internalDrag) return false;
    const types = dt.types;
    if (!types) return false;
    if (isFn(types.contains)) return types.contains('Files');
    try { return Array.from(types).includes('Files'); } catch { return false; }
  }

  function extractDroppedEntries(dt, getPathForFile) {
    if (!dt) return [];
    const files = Array.from(dt.files || []);
    const fileItems = Array.from(dt.items || []).filter((it) => !it?.kind || it.kind === 'file');
    const count = Math.max(files.length, fileItems.length);
    const out = [];
    const seen = new Set();
    for (let i = 0; i < count; i++) {
      const item = fileItems[i] || null;
      let file = files[i] || null;
      if (!file && isFn(item?.getAsFile)) {
        try { file = item.getAsFile() || null; } catch {}
      }
      let rawPath = '';
      if (file && isFn(getPathForFile)) {
        try { rawPath = String(getPathForFile(file) || ''); } catch {}
      }
      if (!rawPath && typeof file?.path === 'string') rawPath = file.path;
      const dedupKey = rawPath ? normalizeFolderUri(localPathToFileUri(rawPath)) || rawPath : '';
      if (dedupKey && seen.has(dedupKey)) continue;
      if (dedupKey) seen.add(dedupKey);
      let entry = null;
      if (isFn(item?.webkitGetAsEntry)) {
        try { entry = item.webkitGetAsEntry() || null; } catch {}
      }
      out.push({
        path: rawPath,
        name: String(file?.name || entry?.name || '').trim(),
        entryIsDir: entry ? Boolean(entry.isDirectory) : null,
        entryIsFile: entry ? Boolean(entry.isFile) : null,
      });
    }
    return out;
  }

  function resolveHostLang(doc, win) {
    const raw = String(doc?.documentElement?.getAttribute?.('data-ag-cs-lang') || win?.navigator?.language || 'en').trim().toLowerCase().replace(/_/g, '-');
    if (/^zh-(tw|hant|hk|mo)/.test(raw)) return 'zh-TW';
    if (/^zh/.test(raw)) return 'zh-CN';
    if (/^ja/.test(raw)) return 'ja';
    if (/^ko/.test(raw)) return 'ko';
    if (/^es/.test(raw)) return 'es';
    if (/^fr/.test(raw)) return 'fr';
    if (/^de/.test(raw)) return 'de';
    if (/^tr/.test(raw)) return 'tr';
    if (/^vi/.test(raw)) return 'vi';
    if (/^pt/.test(raw)) return 'pt-BR';
    return 'en';
  }

  function probeHostServices(doc) {
    const rootEl = doc?.getElementById?.('root') || doc?.body?.firstElementChild;
    if (!rootEl) return { pms: null, router: null };
    const fk = Object.keys(rootEl).find((k) => k.startsWith('__reactContainer$') || k.startsWith('__reactFiber$'));
    const raw = fk ? rootEl[fk] : null;
    const start = raw?.current || raw?.stateNode?.current || raw;
    if (!start) return { pms: null, router: null };
    let pms = null;
    let router = null;
    const seen = new Set();
    const q = [start];
    for (let i = 0; i < q.length && i < 9000; i++) {
      const f = q[i];
      if (!isObj(f) || seen.has(f)) continue;
      seen.add(f);
      const mp = f.memoizedProps;
      const v = mp?.value;
      if (!pms && v?.core?.projectManagementService) pms = v.core.projectManagementService;
      if (!router && isFn(v?.navigate) && v?.state?.location) router = v;
      if (!router && isFn(mp?.router?.navigate)) router = mp.router;
      if (pms && router) break;
      if (f.child) q.push(f.child);
      if (f.sibling) q.push(f.sibling);
    }
    return { pms, router };
  }

  function findSidebarEl(doc, target, event) {
    const SIDEBAR_SEL = '[role="navigation"][aria-label="Sidebar"], [data-testid="conversation-list-sidebar"]';
    const direct =
      target?.closest?.(SIDEBAR_SEL) ||
      target?.closest?.('[data-testid="sidebar-split"] > div:first-child') ||
      target?.closest?.('[data-testid="sidebar-navigation-items"]')?.closest?.('[role="navigation"], .bg-sidebar');
    if (direct) return direct;
    const sidebar =
      doc?.querySelector?.('[data-testid="sidebar-split"] > div:first-child') ||
      doc?.querySelector?.(SIDEBAR_SEL) ||
      null;
    if (!sidebar || !event || !Number.isFinite(event.clientX) || !Number.isFinite(event.clientY)) return null;
    const rect = sidebar.getBoundingClientRect?.();
    if (rect && rect.width > 0 && rect.height > 0 && event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom) {
      return sidebar;
    }
    return null;
  }

  async function createProjectsFromDroppedEntries(entries, { pms, router } = {}) {
    if (!pms || !isFn(pms.createProject)) throw new Error('Antigravity project service is unavailable');
    const statUriFn = isFn(pms.lsClient?.statUri) ? (uri) => pms.lsClient.statUri({ uri }) : null;
    const known = [...(pms.projectsStateProvider?.getState?.() || [])];
    const created = [];
    const existing = [];
    let skippedFiles = 0;

    for (const entry of entries || []) {
      const rawPath = String(entry?.path || '');
      if (!rawPath) continue;
      const uri = localPathToFileUri(rawPath);
      if (!uri) continue;
      if (entry.entryIsFile === true) { skippedFiles++; continue; }

      let isDir = false;
      if (statUriFn) {
        const st = await statUriFn(uri).catch(() => null);
        if (st?.fileType === 2) isDir = true;
        else if (st?.fileType === 3 && isFn(pms.resolveFolderOrThrow)) {
          isDir = await pms.resolveFolderOrThrow(uri).then(() => true, () => false);
        }
      } else if (isFn(pms.statFolder)) {
        isDir = Boolean(await pms.statFolder(uri).catch(() => false));
      } else if (entry.entryIsDir === true) {
        isDir = true;
      }
      if (!isDir) { skippedFiles++; continue; }

      const match = findExistingLocalProject(uri, known);
      if (match?.project?.id) {
        if (match.project.archived && isFn(pms.updateProject)) {
          const restored = Object.assign(Object.create(Object.getPrototypeOf(match.project)), match.project, { archived: false });
          await pms.updateProject(restored);
        }
        existing.push({ id: match.project.id, name: match.project.name || folderBaseName(uri), uri });
        continue;
      }

      const resolved = isFn(pms.resolveFolder) ? await pms.resolveFolder(uri).catch(() => ({ type: 0, uri })) : { type: 0, uri };
      let resource;
      if (resolved?.type === 1) {
        let defaultBranch = '';
        if (isFn(pms.getRepoInfos)) {
          try {
            const repos = await pms.getRepoInfos([uri]);
            const branches = Array.isArray(repos?.[0]?.branches) ? repos[0].branches.map((b) => b?.name).filter(Boolean) : [];
            defaultBranch = branches.includes('main') ? 'main' : branches.includes('master') ? 'master' : '';
          } catch {}
        }
        resource = {
          $typeName: 'exa.project_pb.Resource',
          type: { case: 'gitFolder', value: { $typeName: 'exa.project_pb.GitFolder', folderUri: uri, defaultBranch, allowWrite: false } },
        };
      } else {
        resource = {
          $typeName: 'exa.project_pb.Resource',
          type: { case: 'folderUri', value: uri },
        };
      }

      const id =
        typeof crypto !== 'undefined' && isFn(crypto.randomUUID)
          ? crypto.randomUUID()
          : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}`;
      const name = uniqueProjectName(uri, known);
      const project = {
        $typeName: 'exa.project_pb.Project',
        id,
        name,
        backendType: 0,
        projectResources: { $typeName: 'exa.project_pb.Resources', resources: [resource] },
        isWorkspaceOnly: false,
        settings: {
          $typeName: 'exa.project_pb.ProjectSettings',
          fileAccessPolicy: 0,
          internetPolicy: 0,
          autoExecutionPolicy: 0,
          artifactReviewMode: 0,
          enablePermissionedGithub: false,
          permissionPreset: 0,
          securityPlugins: {},
        },
      };

      await pms.createProject(project);
      if (!pms.projectsStateProvider?.getState?.()?.some((p) => p?.project?.id === id)) {
        try { pms.addPlaceholderProject?.(project); } catch {}
      }
      known.push({ project });
      created.push({ id, name, uri });
    }

    const target = created[created.length - 1] || existing[existing.length - 1] || null;
    if (target?.id && isFn(router?.navigate)) {
      try {
        await router.navigate({
          to: '/',
          search: (prev) => {
            const next = { ...(isObj(prev) ? prev : {}) };
            delete next.cascadeId;
            delete next.focused;
            delete next.tab;
            delete next.q;
            delete next.ws;
            next.project = target.id;
            return next;
          },
        });
      } catch {}
    }
    return { created, existing, skippedFiles, target };
  }

  function createSidebarFolderDropController(opts = {}) {
    const win = opts.win || opts.window || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || opts.document || win?.document || (typeof document !== 'undefined' ? document : null);
    const getPathForFile = opts.getPathForFile || ((f) => win?.electronNative?.getPathForFile?.(f) || G.electronNative?.getPathForFile?.(f) || f?.path || '');
    const customCreate = isFn(opts.createProjects) ? opts.createProjects : null;
    let enabled = opts.sidebarFolderDrop !== 'off' && opts.sidebarFolderDrop !== false;
    let dead = false;
    let ac = null;
    let styleEl = null;
    let overlay = null;
    let badge = null;
    let toastEl = null;
    let toastTimer = 0;
    let hiTimer = 0;
    let activeSidebar = null;
    let internalDrag = false;
    let dropping = false;
    let cachedServices = null;

    const isRemoteWindow = () => Boolean(G.sshRemote?.kind === 'ssh' || /\(SSH:\s*[^)]+\)/i.test(String(doc?.title || '')));
    const isSupported = () => !isRemoteWindow() && (isFn(opts.getPathForFile) || isFn(win?.electronNative?.getPathForFile) || isFn(G.electronNative?.getPathForFile));
    const L = (idx, vars) => {
      const pack = I18N[resolveHostLang(doc, win)] || I18N.en;
      let s = pack[idx] || I18N.en[idx] || '';
      if (vars && typeof vars.n !== 'undefined') s = s.replace('{n}', String(vars.n));
      return s;
    };

    function ensureStyle() {
      if (dead || !doc?.createElement) return;
      let st = isFn(doc.getElementById) ? doc.getElementById(STYLE_ID) : null;
      if (!st) {
        st = markOwned(doc.createElement('style'));
        st.id = STYLE_ID;
        st.textContent = DROP_CSS;
        (doc.head || doc.documentElement || doc.body)?.appendChild?.(st);
      }
      styleEl = st;
    }

    function removeStyle() {
      try { (isFn(doc?.getElementById) ? doc.getElementById(STYLE_ID) : styleEl)?.remove?.(); } catch {}
      styleEl = null;
    }

    function hideOverlay() {
      activeSidebar = null;
      if (overlay) {
        try { overlay.remove(); } catch {}
        overlay = null;
        badge = null;
      }
    }

    function showOverlay(sidebar) {
      activeSidebar = sidebar;
      const rect = sidebar?.getBoundingClientRect?.();
      if (!rect || rect.width <= 0 || rect.height <= 0 || !doc?.body) return;
      if (!overlay) {
        overlay = markOwned(doc.createElement('div'));
        overlay.setAttribute('data-testid', OVERLAY_TESTID);
        Object.assign(overlay.style, {
          position: 'fixed', pointerEvents: 'none', zIndex: '9500', boxSizing: 'border-box',
          border: '2px dashed var(--ag-cs-accent, var(--primary, #3b82f6))', borderRadius: '10px',
          background: 'color-mix(in srgb, var(--ag-cs-accent, var(--primary, #3b82f6)) 10%, transparent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px',
        });
        badge = markOwned(doc.createElement('div'));
        Object.assign(badge.style, {
          padding: '8px 14px', borderRadius: '9999px',
          border: '1px solid color-mix(in srgb, var(--ag-cs-accent, var(--primary, #3b82f6)) 45%, var(--border, rgba(128,128,128,.25)))',
          background: 'var(--card, var(--background, #181b22))', color: 'var(--foreground, #f8fafc)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, .24)', fontSize: '12.5px', fontWeight: '500', lineHeight: '1.3', textAlign: 'center', maxWidth: '100%',
        });
        overlay.appendChild(badge);
        doc.body.appendChild(overlay);
      }
      if (badge) badge.textContent = L(0);
      Object.assign(overlay.style, {
        left: `${Math.round(rect.left)}px`, top: `${Math.round(rect.top)}px`,
        width: `${Math.round(rect.width)}px`, height: `${Math.round(rect.height)}px`,
      });
    }

    function showToast(title, message) {
      if (dead || !doc?.body) return;
      ensureStyle();
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
      if (!toastEl || toastEl.isConnected === false) {
        toastEl = markOwned(doc.createElement('div'));
        toastEl.id = TOAST_ID;
        doc.body.appendChild(toastEl);
      }
      while (toastEl.firstChild) toastEl.removeChild(toastEl.firstChild);
      const tEl = doc.createElement('div');
      tEl.className = 'ag-sbd-t';
      tEl.textContent = String(title || '');
      toastEl.appendChild(tEl);
      if (message) {
        const mEl = doc.createElement('div');
        mEl.className = 'ag-sbd-m';
        mEl.textContent = String(message);
        toastEl.appendChild(mEl);
      }
      toastEl.setAttribute('data-show', '1');
      toastTimer = setTimeout(() => {
        toastTimer = 0;
        if (toastEl) {
          toastEl.removeAttribute('data-show');
          setTimeout(() => { if (!toastTimer && toastEl) { try { toastEl.remove(); } catch {} toastEl = null; } }, 220);
        }
      }, 2800);
    }

    function clearHighlights() {
      if (hiTimer) { clearTimeout(hiTimer); hiTimer = 0; }
      if (!doc?.querySelectorAll) return;
      for (const el of doc.querySelectorAll(`[${HIGHLIGHT_ATTR}]`)) el.removeAttribute(HIGHLIGHT_ATTR);
    }

    function highlightByNames(names) {
      if (dead || !doc?.querySelectorAll || !names.length) return;
      ensureStyle();
      clearHighlights();
      const targetSet = new Set(names.filter(Boolean));
      const tryHighlight = (triesLeft) => {
        if (dead) return;
        const hits = [];
        for (const btn of doc.querySelectorAll('[data-testid="project-header"]')) {
          const lbl = btn.getAttribute('data-project-label') || '';
          if (targetSet.has(lbl)) {
            btn.setAttribute(HIGHLIGHT_ATTR, '1');
            hits.push(btn);
          }
        }
        if (hits.length) {
          try { hits[hits.length - 1].scrollIntoView?.({ behavior: 'smooth', block: 'center' }); } catch {}
          hiTimer = setTimeout(clearHighlights, 2400);
        } else if (triesLeft > 0) {
          hiTimer = setTimeout(() => tryHighlight(triesLeft - 1), 120);
        }
      };
      tryHighlight(15);
    }

    function bindListeners() {
      if (dead || ac || !doc?.addEventListener) return;
      ac = typeof AbortController === 'function' ? new AbortController() : null;
      const sig = ac?.signal;
      const onDragStart = () => { internalDrag = true; hideOverlay(); };
      const onDragEnd = () => { internalDrag = false; hideOverlay(); };
      const onDragOver = (ev) => {
        if (!enabled || !isSupported() || !isExternalFileDrag(ev?.dataTransfer, internalDrag)) {
          if (overlay) hideOverlay();
          return;
        }
        const sidebar = findSidebarEl(doc, ev.target, ev);
        if (!sidebar) {
          if (overlay) hideOverlay();
          return;
        }
        ev.preventDefault?.();
        ev.stopPropagation?.();
        if (ev.dataTransfer) ev.dataTransfer.dropEffect = 'copy';
        showOverlay(sidebar);
      };
      const onDragLeave = (ev) => {
        if (!activeSidebar) return;
        if (ev.relatedTarget == null || !activeSidebar.contains?.(ev.relatedTarget)) hideOverlay();
      };
      const onKeyDown = (ev) => { if (ev?.key === 'Escape') hideOverlay(); };
      const onDrop = async (ev) => {
        const wasInternal = internalDrag;
        internalDrag = false;
        hideOverlay();
        if (!enabled || !isSupported() || !isExternalFileDrag(ev?.dataTransfer, wasInternal)) return;
        const sidebar = findSidebarEl(doc, ev.target, ev);
        if (!sidebar) return;
        ev.preventDefault?.();
        ev.stopPropagation?.();
        if (dropping) return;
        const entries = extractDroppedEntries(ev.dataTransfer, getPathForFile);
        dropping = true;
        try {
          let result;
          if (customCreate) {
            result = await customCreate(entries);
          } else {
            if (!cachedServices?.pms) cachedServices = probeHostServices(doc);
            result = await createProjectsFromDroppedEntries(entries, cachedServices);
          }
          if (dead || !enabled) return;
          const created = Array.isArray(result?.created) ? result.created : [];
          const existing = Array.isArray(result?.existing) ? result.existing : [];
          const names = [...created, ...existing].map((x) => x.name).filter(Boolean);
          if (names.length) highlightByNames(names);
          if (created.length === 1) showToast(L(1), created[0].name);
          else if (created.length > 1) showToast(L(2, { n: created.length }), created.map((x) => x.name).join(', '));
          else if (existing.length >= 1) showToast(L(3), existing.map((x) => x.name).join(', '));
          else showToast(L(4), '');
        } catch (err) {
          if (!dead) showToast(L(5), String(err?.message || ''));
        } finally {
          dropping = false;
        }
      };

      const capOpt = sig ? { capture: true, signal: sig } : true;
      doc.addEventListener('dragstart', onDragStart, capOpt);
      doc.addEventListener('dragenter', onDragOver, capOpt);
      doc.addEventListener('dragover', onDragOver, capOpt);
      doc.addEventListener('dragleave', onDragLeave, capOpt);
      doc.addEventListener('drop', onDrop, capOpt);
      doc.addEventListener('dragend', onDragEnd, capOpt);
      doc.addEventListener('keydown', onKeyDown, capOpt);
      if (sig) win?.addEventListener?.('blur', onDragEnd, { signal: sig });
      else win?.addEventListener?.('blur', onDragEnd);

      if (!ac) {
        ac = {
          abort() {
            doc.removeEventListener('dragstart', onDragStart, true);
            doc.removeEventListener('dragenter', onDragOver, true);
            doc.removeEventListener('dragover', onDragOver, true);
            doc.removeEventListener('dragleave', onDragLeave, true);
            doc.removeEventListener('drop', onDrop, true);
            doc.removeEventListener('dragend', onDragEnd, true);
            doc.removeEventListener('keydown', onKeyDown, true);
            win?.removeEventListener?.('blur', onDragEnd);
          },
        };
      }
    }

    function unbindListeners() {
      if (ac) {
        try { ac.abort(); } catch {}
        ac = null;
      }
      hideOverlay();
      clearHighlights();
      if (toastTimer) { clearTimeout(toastTimer); toastTimer = 0; }
      if (toastEl) { try { toastEl.remove(); } catch {} toastEl = null; }
      removeStyle();
    }

    function sync(nextCfg) {
      if (dead) return;
      if (isObj(nextCfg) && 'sidebarFolderDrop' in nextCfg) {
        enabled = nextCfg.sidebarFolderDrop !== 'off' && nextCfg.sidebarFolderDrop !== false;
      }
      if (enabled) bindListeners();
      else unbindListeners();
    }

    function destroy() {
      if (dead) return;
      dead = true;
      enabled = false;
      unbindListeners();
      cachedServices = null;
    }

    if (doc && enabled) bindListeners();
    return {
      sync,
      destroy,
      isEnabled: () => !dead && enabled,
      isBound: () => !dead && Boolean(ac),
    };
  }

  const api = {
    STYLE_ID,
    OVERLAY_TESTID,
    localPathToFileUri,
    normalizeFolderUri,
    folderBaseName,
    uniqueProjectName,
    findExistingLocalProject,
    isExternalFileDrag,
    extractDroppedEntries,
    createProjectsFromDroppedEntries,
    createSidebarFolderDropController,
  };
  G.__agPrismSidebarFolderDrop = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismSidebarFolderDrop = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
