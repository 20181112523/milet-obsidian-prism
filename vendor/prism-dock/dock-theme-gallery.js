// Obsidian Prism Dock — On-Demand Multi-Theme DLC Gallery & Sandbox Slot Mount
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;
  const A = Array.isArray, S = String, Fn = (v) => typeof v === 'function', O = (v) => Boolean(v && typeof v === 'object' && !A(v));
  const POLL_MS = 250;
  const _st = (fn, ms) => (G.setTimeout || setTimeout)(fn, ms), _ct = (id) => { try { (G.clearTimeout || clearTimeout)(id); } catch {} };

  const KEYS = 'secTitle|classicName|classicDesc|activeBadge|builtinBadge|installedBadge|corruptedBadge|downloadEnable|enableBtn|importZip|zipPh|zipApply|uninstallBtn|repairBtn|forceUninst|uninstTitle|uninstActiveHint|confirmUninst|errTitle|retryBtn|phaseConn|phaseDown|phaseVer|phaseExt|offlineOnlyHint'.split('|');
  const ROWS = {
    'zh-CN': '主题扩展商店|Classic Obsidian|内置轻量黑曜石经典主题（不可卸载）|已启用|内置|已安装|已损坏|下载并启用|启用|离线导入 ZIP|输入主题 DLC ZIP 路径…|导入启用|卸载主题|修复重装|强制卸载|卸载主题扩展包|将先自动切回 Classic Obsidian，再清理缓存与 DLC 文件（{size}）。|确认卸载|主题包安装失败|重试|正在连接…|正在下载… {info}|正在校验签名…|正在解压启用…|已关闭在线下载，可从本地导入官方签名主题 ZIP。',
    'zh-TW': '主題擴充商店|Classic Obsidian|內建輕量黑曜石經典主題（不可移除）|已啟用|內建|已安裝|已損壞|下載並啟用|啟用|離線匯入 ZIP|輸入主題 DLC ZIP 路徑…|匯入啟用|移除主題|修復重裝|強制移除|移除主題擴充包|將先自動切回 Classic Obsidian，再清理快取與 DLC 檔案（{size}）。|確認移除|主題包安裝失敗|重試|正在連線…|正在下載… {info}|正在驗證簽章…|正在解壓啟用…|已關閉線上下載，可從本機匯入官方簽章主題 ZIP。',
    en: 'Theme Store|Classic Obsidian|Built-in lightweight obsidian classic theme (non-removable)|Active|Built-in|Installed|Corrupted|Download & Enable|Enable|Import ZIP|Enter theme DLC ZIP path...|Import|Uninstall|Repair|Force Uninstall|Uninstall Theme Pack|Will switch back to Classic Obsidian first, then clear cache & DLC files ({size}).|Uninstall|Theme install failed|Retry|Connecting...|Downloading... {info}|Verifying signature...|Extracting...|Downloads disabled; import an official signed theme ZIP offline.',
    ja: 'テーマストア|Classic Obsidian|組み込みの軽量クラシックテーマ（削除不可）|有効|内蔵|導入済み|破損|導入して有効化|有効化|ZIP を読み込む|テーマ ZIP パスを入力…|読み込む|削除|修復|強制削除|テーマパックを削除|Classic Obsidian へ自動で戻してからキャッシュと DLC を削除します（{size}）。|削除する|テーマ導入失敗|再試行|接続中…|ダウンロード中… {info}|署名を検証中…|展開中…|オンライン取得が無効です。署名済み ZIP を直接読み込めます。',
    ko: '테마 스토어|Classic Obsidian|내장 경량 클래식 테마(제거 불가)|활성|내장|설치됨|손상됨|다운로드 및 활성화|활성화|ZIP 가져오기|테마 DLC ZIP 경로 입력…|가져오기|제거|복구|강제 제거|테마 팩 제거|먼저 Classic Obsidian으로 전환한 뒤 캐시와 DLC 파일을 삭제합니다({size}).|제거|테마 설치 실패|다시 시도|연결 중…|다운로드 중… {info}|서명 검증 중…|압축 해제 중…|온라인 다운로드가 꺼져 있습니다. 공식 서명된 ZIP을 가져오세요.',
    es: 'Tienda de temas|Classic Obsidian|Tema clásico ligero integrado (no eliminable)|Activo|Integrado|Instalado|Dañado|Descargar y activar|Activar|Importar ZIP|Ruta del ZIP del tema...|Importar|Desinstalar|Reparar|Forzar eliminación|Desinstalar paquete de tema|Volverá a Classic Obsidian primero y luego limpiará caché y DLC ({size}).|Desinstalar|Error al instalar|Reintentar|Conectando...|Descargando... {info}|Verificando firma...|Extrayendo...|Descargas desactivadas; importa un ZIP firmado sin conexión.',
    fr: 'Boutique de thèmes|Classic Obsidian|Thème classique léger intégré (non supprimable)|Actif|Intégré|Installé|Corrompu|Télécharger et activer|Activer|Importer ZIP|Chemin du ZIP du thème...|Importer|Désinstaller|Réparer|Forcer suppression|Désinstaller le thème|Reviendra sur Classic Obsidian puis supprimera le cache et le DLC ({size}).|Désinstaller|Échec d\'installation|Réessayer|Connexion...|Téléchargement... {info}|Vérification...|Extraction...|Téléchargements désactivés ; importez un ZIP signé local.',
    de: 'Theme-Store|Classic Obsidian|Integriertes leichtes Klassik-Theme (nicht entfernbar)|Aktiv|Integriert|Installiert|Beschädigt|Laden & aktivieren|Aktivieren|ZIP importieren|Pfad zur Theme-ZIP...|Importieren|Entfernen|Reparieren|Erzwingen|Theme-Paket entfernen|Wechselt zuerst zurück zu Classic Obsidian und löscht Cache & DLC ({size}).|Entfernen|Installation fehlgeschlagen|Erneut|Verbinde...|Lade... {info}|Signatur prüfen...|Entpacke...|Downloads deaktiviert; signiertes Theme-ZIP lokal importieren.',
    tr: 'Tema Mağazası|Classic Obsidian|Yerleşik hafif klasik tema (kaldırılamaz)|Etkin|Yerleşik|Kurulu|Bozuk|İndir ve Etkinleştir|Etkinleştir|ZIP İçe Aktar|Tema DLC ZIP yolu...|İçe Aktar|Kaldır|Onar|Zorla Kaldır|Tema Paketini Kaldır|Önce Classic Obsidian\'a döner, ardından önbellek ve DLC dosyalarını temizler ({size}).|Kaldır|Tema kurulumu başarısız|Tekrar Dene|Bağlanılıyor...|İndiriliyor... {info}|İmza doğrulanıyor...|Çıkarılıyor...|İndirmeler kapalı; imzalı tema ZIP dosyasını yerel yükleyin.',
    vi: 'Kho giao diện|Classic Obsidian|Giao diện cổ điển nhẹ tích hợp sẵn (không thể gỡ)|Đang bật|Tích hợp|Đã cài|Bị lỗi|Tải & Bật|Bật|Nhập ZIP|Nhập đường dẫn ZIP giao diện...|Nhập|Gỡ cài đặt|Sửa chữa|Gỡ bắt buộc|Gỡ gói giao diện|Sẽ tự động chuyển về Classic Obsidian trước rồi mới xóa bộ nhớ đệm và tệp DLC ({size}).|Gỡ cài đặt|Cài giao diện thất bại|Thử lại|Đang kết nối...|Đang tải... {info}|Đang xác minh chữ ký...|Đang giải nén...|Đã tắt tải trực tuyến; hãy nhập tệp ZIP đã ký ngoại tuyến.',
    'pt-BR': 'Loja de temas|Classic Obsidian|Tema clássico leve integrado (não removível)|Ativo|Integrado|Instalado|Corrompido|Baixar e ativar|Ativar|Importar ZIP|Caminho do ZIP do tema...|Importar|Desinstalar|Reparar|Forçar remoção|Desinstalar pacote de tema|Voltará para Classic Obsidian primeiro e depois limpará cache e DLC ({size}).|Desinstalar|Falha na instalação|Tentar novamente|Conectando...|Baixando... {info}|Verificando assinatura...|Extraindo...|Downloads desativados; importe um ZIP assinado localmente.',
  };
  const DICT = Object.freeze(Object.fromEntries(Object.entries(ROWS).map(([l, row]) => {
    const vals = row.split('|'), map = {};
    for (let i = 0; i < KEYS.length; i += 1) map[KEYS[i]] = vals[i] || '';
    return [l, Object.freeze(map)];
  })));
  const normLang = (raw) => {
    const s = S(raw || 'en').trim().toLowerCase();
    return /^zh-(tw|hk)|hant/.test(s) ? 'zh-TW' : s.startsWith('zh') ? 'zh-CN' : s.startsWith('pt') ? 'pt-BR' : (['ja', 'ko', 'es', 'fr', 'de', 'tr', 'vi'].find((k) => s.startsWith(k)) || 'en');
  };
  const lt = (ctx, key, vars) => {
    const l = normLang(ctx?.state?.lang || ctx?.state?.config?.language);
    let txt = (DICT[l] || DICT.en)[key] || DICT.en[key] || key;
    if (vars) txt = txt.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? S(vars[k]) : ''));
    return txt;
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
    const el = elFactory(ctx), win = ctx.win || G.window || G, uiState = helpers.uiState || (helpers.uiState = {});
    uiState.busyMap = uiState.busyMap || {};
    uiState.uninstallingMap = uiState.uninstallingMap || {};
    uiState.progressMap = uiState.progressMap || {};
    uiState.errorMap = uiState.errorMap || {};
    uiState.zipOpenMap = uiState.zipOpenMap || {};
    uiState.zipValueMap = uiState.zipValueMap || {};
    const pollTimers = new Map();
    let destroyed = false, activeSlotEl = null, activeSlotApi = null, slotReadyBound = false;

    const cleanupSlot = () => {
      if (activeSlotApi && Fn(activeSlotApi.unmount) && activeSlotEl) {
        try { activeSlotApi.unmount(activeSlotEl); } catch {}
      }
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
    const mountThemeSlot = (themeId, slotEl) => {
      const reg = (win?.__agPrismThemeDockSlots || G.__agPrismThemeDockSlots || null);
      const api = reg?.[themeId];
      if (!api || !Fn(api.mount) || !slotEl) return false;
      if (activeSlotApi === api && activeSlotEl === slotEl) return true;
      cleanupSlot();
      activeSlotEl = slotEl; activeSlotApi = api;
      try { api.mount(slotEl, { ...ctx, themeId, onSlotUnmount: cleanupSlot }); } catch {}
      return true;
    };
    const onSlotReady = (ev) => {
      if (destroyed || !activeSlotEl) return;
      const tid = S(ev?.detail?.themeId || ctx.state?.config?.themeId || '').trim();
      if (tid && tid !== 'classic' && activeSlotEl.getAttribute('data-theme-slot-id') === tid) mountThemeSlot(tid, activeSlotEl);
    };
    if (Fn(win?.addEventListener) && !slotReadyBound) {
      win.addEventListener('ag-prism-theme-slot-ready', onSlotReady);
      slotReadyBound = true;
    }
    if (Fn(ctx.onCleanup)) ctx.onCleanup(unmountAll);

    const dlcState = helpers.dlcState || ctx.state?.dlcState || {};
    const cfg = ctx.state?.config || {};
    const curTheme = S(cfg.themeId || 'classic').trim() || 'classic';
    const showDownload = cfg.showDownloadableContent !== false && dlcState.showDownloadableContent !== false;
    const rawList = [...(A(dlcState.packs) ? dlcState.packs : []), ...(A(dlcState.installed) ? dlcState.installed : [])];
    const themeMap = new Map();
    for (const p of rawList) {
      if (!O(p) || p.kind !== 'theme' || !p.id || p.id === 'classic') continue;
      const prev = themeMap.get(p.id);
      themeMap.set(p.id, prev ? { ...prev, ...p } : p);
    }

    const switchTheme = async (nextThemeId) => {
      if (!Fn(ctx.patchConfig)) return;
      await Promise.resolve(ctx.patchConfig({ themeId: nextThemeId }));
      if (Fn(ctx.callDock)) {
        try {
          const r = await ctx.callDock('dlc-theme-manifest', { themeId: nextThemeId });
          if (r?.ok && r.manifest && ctx.state) ctx.state.themeManifest = r.manifest;
        } catch {}
      }
      ctx.refresh?.();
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
        if (isCur) cleanupSlot();
        uiState.busyMap[pid] = true;
        uiState.uninstallingMap[pid] = true;
        redraw();
        try {
          const r = await ctx.callDock('dlc-uninstall', { id: pid, packId: pid });
          if (r?.ok !== false) {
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

    const renderInto = (container) => {
      cleanupSlot();
      while (container.firstChild) container.removeChild(container.firstChild);
      const wrap = el('div', { class: 'pd-theme-gallery', 'data-testid': 'dock-theme-gallery' });
      wrap.appendChild(el('div', { class: 'wp-subhead' }, el('h4', { class: 'wp-subhead-title', text: lt(ctx, 'secTitle') })));

      const cActive = curTheme === 'classic';
      const cCard = el('div', { class: `dock-dlc-node${cActive ? ' is-active' : ''}`, 'data-theme-id': 'classic' },
        el('div', { class: 'we-dlc-banner-head' },
          el('strong', { text: lt(ctx, 'classicName') }),
          el('span', { class: cActive ? 'micro-badge is-ok' : 'micro-badge', text: lt(ctx, cActive ? 'activeBadge' : 'builtinBadge') })
        ),
        el('p', { class: 'ctrl-desc', text: lt(ctx, 'classicDesc') }),
        !cActive ? el('div', { class: 'dock-btn-row' }, el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'enableBtn'), onClick: () => void switchTheme('classic') })) : null
      );
      wrap.appendChild(cCard);

      for (const pack of themeMap.values()) {
        const pid = pack.id, tid = resolveThemeId(pack);
        const installed = pack.installed === true, corrupted = Boolean(pack.corrupted || pack.status === 'corrupted');
        const active = installed && !corrupted && !uiState.uninstallingMap[pid] && (curTheme === tid || curTheme === pid);
        const busy = Boolean(uiState.busyMap[pid]);
        const szText = fmtSize(ctx, pack.sizeBytes || pack.estimatedBytes || 0);
        const swatches = (A(pack.preview) && pack.preview.length ? pack.preview : ['#D46B43', '#23344D', '#D9CCE8', '#0D131D'])
          .map((hex) => el('span', { class: 'pd-theme-swatch', style: { display: 'inline-block', width: '14px', height: '14px', borderRadius: '4px', marginRight: '4px', backgroundColor: S(hex) } }));

        const bCls = active ? 'micro-badge is-ok' : corrupted ? 'micro-badge is-danger' : installed ? 'micro-badge' : 'micro-badge is-warn';
        const bTxt = active ? lt(ctx, 'activeBadge') : corrupted ? lt(ctx, 'corruptedBadge') : installed ? lt(ctx, 'installedBadge') : szText;
        const card = el('div', { class: `dock-dlc-node${active ? ' is-active' : ''}`, 'data-pack-id': pid, 'data-theme-id': tid },
          el('div', { class: 'we-dlc-banner-head' },
            el('div', { class: 'pd-theme-title-row' }, el('strong', { text: pack.name || pid }), el('span', { class: 'micro-badge', text: `v${pack.version || '1.0.0'} · ${szText}` })),
            el('span', { class: bCls, text: bTxt })
          ),
          el('div', { class: 'pd-theme-swatches', style: { margin: '4px 0' } }, ...swatches),
          pack.description ? el('p', { class: 'ctrl-desc', text: S(pack.description) }) : null
        );

        if (busy && uiState.progressMap[pid]) {
          const st = uiState.progressMap[pid];
          card.appendChild(el('div', { class: 'dock-dlc-progress', 'data-pack-progress': pid, 'data-phase': S(st.phase || 'connecting') },
            el('div', { class: 'telemetry-bar-track' }, el('div', { class: 'telemetry-bar-fill we-prog-fill', style: { width: `${progPct(st)}%` } })),
            el('div', { class: 'ctrl-desc', 'data-pack-progress-text': pid, text: progText(ctx, st) })
          ));
        }

        const err = uiState.errorMap[pid];
        if (err) {
          const msg = O(err) ? [err.what, err.why, err.action].filter(Boolean).join(' ') : S(err);
          card.appendChild(el('div', { class: 'dock-dlc-error', role: 'alert', 'data-pack-error': pid },
            el('div', { class: 'err-what', text: `${lt(ctx, 'errTitle')}: ${msg}` })
          ));
        }

        const btns = [];
        const dis = busy ? { disabled: true } : null;
        if (!installed) {
          if (showDownload) btns.push(el('button', { type: 'button', class: busy ? 'btn-primary is-loading' : 'btn-primary', text: lt(ctx, err ? 'retryBtn' : 'downloadEnable'), ...dis, 'data-theme-action': 'download', onClick: () => void startInstall(pack, 'remote') }));
          else card.appendChild(el('p', { class: 'ctrl-desc', text: lt(ctx, 'offlineOnlyHint') }));
          btns.push(el('button', { type: 'button', class: 'btn-subtle', text: lt(ctx, 'importZip'), ...dis, 'data-theme-action': 'zip-toggle', onClick: () => { uiState.zipOpenMap[pid] = !uiState.zipOpenMap[pid]; redraw(); } }));
        } else if (corrupted) {
          if (showDownload) btns.push(el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'repairBtn'), ...dis, 'data-theme-action': 'repair', onClick: () => void startInstall(pack, 'repair') }));
          btns.push(el('button', { type: 'button', class: 'btn-danger-quiet', text: lt(ctx, 'forceUninst'), ...dis, 'data-theme-action': 'uninstall', onClick: () => void runUninstall(pack) }));
        } else {
          if (!active) btns.push(el('button', { type: 'button', class: 'btn-primary', text: lt(ctx, 'enableBtn'), ...dis, 'data-theme-action': 'enable', onClick: () => void switchTheme(tid) }));
          btns.push(el('button', { type: 'button', class: 'btn-danger-quiet', text: lt(ctx, 'uninstallBtn'), ...dis, 'data-theme-action': 'uninstall', onClick: () => void runUninstall(pack) }));
        }
        if (btns.length) card.appendChild(el('div', { class: 'dock-btn-row' }, ...btns));

        if (!installed && uiState.zipOpenMap[pid] && !busy) {
          const inp = el('input', { type: 'text', class: 'prism-input is-full', value: uiState.zipValueMap[pid] || '', placeholder: lt(ctx, 'zipPh'), 'data-theme-zip-input': pid, onInput: (e) => { uiState.zipValueMap[pid] = S(e?.target?.value || ''); } });
          card.appendChild(el('div', { class: 'wp-dlc-zip-row' }, inp, el('button', { type: 'button', class: 'btn-subtle', text: lt(ctx, 'zipApply'), 'data-theme-action': 'zip-apply', onClick: () => void startInstall(pack, 'zip', inp.value) })));
        }

        if (active) {
          const slotEl = el('div', { class: 'pd-theme-ext-slot', 'data-theme-slot-id': tid });
          card.appendChild(slotEl);
          activeSlotEl = slotEl;
          mountThemeSlot(tid, slotEl);
        }
        wrap.appendChild(card);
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
