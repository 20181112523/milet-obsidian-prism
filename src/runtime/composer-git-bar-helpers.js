// Composer Top Git Branch Bar — Pure Helpers, 11-Locale I18N, Icons & Prompt Builders (Ch6 inlineDiff).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const SID = 'ag-prism-git-bar-css', BAR_ATTR = 'data-ag-prism-git-bar', POP_ID = 'ag-prism-git-popover', SVG_NS = 'http://www.w3.org/2000/svg';
  const RESCUE_TAG = '[git-rescue]';

  // 0:loading|1:originTitle|2:originBranch|3:liveBranch|4:same|5:diff|6:noOrigin|7:refresh|8:copy|9:copied|10:logTitle|11:noCommits|12:mergeTitle|13:sourceBr|14:targetBr|15:commitTip|16:dirtyTitle|17:cleanTree|18:diffBtn|19:mergeRun|20:sameBrWarn|21:wtWarn|22:rescueTip|23:rescuing|24:wtTitle|25:wtEmpty|26:wtNewChat|27:wtRunning|28:wtDone|29:wtNoTask|30:promptsTitle|31:promptsEmpty|32:swapBr|33:goConfig|34:searchBr|35:wtDel|36:wtDelCurTip|37:close|38:binaryFile|39:noDiff|40:stMod|41:stNew|42:stAdd|43:stDel|44:stRen|45:stConf|46:wtDelConfirm|47:confirmDel|48:cancel|49:tabCustom|50:tabBuiltin|51:readonlyTag|52:prevPage|53:nextPage
  const I18N = {
    'zh-CN': '读取中…|创建会话时的分支|创建时分支|当前实时分支|一致|已变更|未记录|刷新|复制|已复制|最新提交记录|暂无提交|合并分支 (AI)|源分支|目标分支|提交当前工作区改动 (AI)|工作区改动文件|工作区干净|查看|发起合并 (AI)|源分支与目标分支相同|所选分支已在其他工作树检出，合并将针对对应工作树执行|点击启动 AI 冲突救援 (/resolve-merge-conflicts)|救援中…|工作树与会话进度|暂无额外工作树|新会话|运行中|已完成|暂无关联会话|快捷提示词|暂无自定义提示词|交换分支|前往配置 →|搜索分支…|删除|当前正处于此工作树，无法删除|关闭|二进制文件无法预览差异|无文本差异|修改|未跟踪|新增|删除|重命名|冲突|确认删除工作树及关联的 {n} 个会话？|确认删除|取消|自定义|内置|只读|上一页|下一页',
    'zh-TW': '讀取中…|建立會話時的分支|建立時分支|目前即時分支|一致|已變更|未記錄|重新整理|複製|已複製|最新提交記錄|暫無提交|合併分支 (AI)|來源分支|目標分支|提交目前工作區變更 (AI)|工作區變更檔案|工作區乾淨|檢視|發起合併 (AI)|來源與目標分支相同|所選分支已在其他工作樹檢出，合併將針對對應工作樹執行|點擊啟動 AI 衝突救援 (/resolve-merge-conflicts)|救援中…|工作樹與會話進度|暫無額外工作樹|新會話|執行中|已完成|暫無關聯會話|快捷提示詞|暫無自訂提示詞|交換分支|前往設定 →|搜尋分支…|刪除|目前正處於此工作樹，無法刪除|關閉|二進位檔案無法預覽差異|無文字差異|修改|未追蹤|新增|刪除|重新命名|衝突|確定刪除此工作樹及關聯的 {n} 個會話？|確認刪除|取消|自訂|內建|唯讀|上一頁|下一頁',
    en: 'Loading...|Initial Branch|Initial|Live|Same|Changed|None|Refresh|Copy|Copied|Recent Commits|No commits|Merge Branches (AI)|Source|Target|Commit changes (AI)|Changed Files|Workspace is clean|View|Start Merge (AI)|Source and target are identical|Branch is checked out in another worktree; merge will target that worktree|Click to start AI conflict rescue (/resolve-merge-conflicts)|Rescuing...|Worktrees & Sessions|No linked worktrees|New Chat|Running|Done|No sessions yet|Quick Prompts|No custom prompts yet|Swap|Configure ->|Filter branches...|Delete|Cannot delete active worktree|Close|Binary file cannot preview diff|No text diff|Mod|New|Add|Del|Ren|Conf|Delete worktree & {n} linked session(s)?|Confirm Delete|Cancel|Custom|Built-in|Read-only|Prev|Next',
    ja: '読込中…|作成時ブランチ|作成時|現在|一致|変更|なし|更新|コピー|済|最新コミット|なし|ブランチ統合 (AI)|マージ元|マージ先|変更をコミット (AI)|変更ファイル|変更なし|表示|マージ実行 (AI)|元と先が同じブランチです|他ワークツリーでチェックアウト中のため対象ワークツリーで処理します|クリックで AI 競合レスキュー (/resolve-merge-conflicts)|レスキュー中…|ワークツリーと進捗|追加ワークツリーなし|新規チャット|実行中|完了|関連セッションなし|クイックプロンプト|カスタムプロンプトなし|入替|設定へ →|ブランチ検索…|削除|現在のワークツリーは削除できません|閉じる|バイナリファイルは差分表示不可|差分なし|変更|未追跡|追加|削除|改名|競合|ワークツリーと関連 {n} 件の会話を削除しますか？|削除する|キャンセル|カスタム|内蔵|読取専用|前へ|次へ',
    ko: '로딩…|생성 시 브랜치|생성 시|현재|일치|변경|없음|새로고침|복사|복사됨|최근 커밋|없음|브랜치 병합 (AI)|소스|대상|변경 커밋 (AI)|변경된 파일|변경 없음|보기|병합 시작 (AI)|소스와 대상이 같습니다|다른 워크트리에 체크아웃되어 있어 해당 워크트리에서 처리합니다|클릭하여 AI 충돌 복구 (/resolve-merge-conflicts)|복구 중…|워크트리 및 세션|추가 워크트리 없음|새 대화|실행 중|완료|연결된 세션 없음|빠른 프롬프트|사용자 지정 프롬프트 없음|교체|설정 이동 →|브랜치 검색…|삭제|현재 워크트리는 삭제할 수 없습니다|닫기|바이너리 파일은 차이를 표시할 수 없음|차이 없음|수정|미추적|추가|삭제|이름변경|충돌|워크트리와 연결된 {n}개 세션을 삭제할까요?|삭제 확인|취소|사용자 지정|기본 제공|읽기 전용|이전|다음',
    es: 'Cargando...|Rama inicial|Inicial|Actual|Igual|Cambiada|Sin datos|Actualizar|Copiar|Copiado|Commits|Sin commits|Fusionar ramas (IA)|Origen|Destino|Commit (IA)|Archivos modificados|Limpio|Ver|Iniciar fusión (IA)|Origen y destino son iguales|Rama abierta en otro worktree; se gestionará en ese worktree|Clic para rescate de conflictos IA (/resolve-merge-conflicts)|Rescatando...|Worktrees y sesiones|Sin worktrees adicionales|Nuevo chat|Activo|Listo|Sin sesiones|Prompts rápidos|Sin prompts personalizados|Cambiar|Configurar ->|Filtrar ramas...|Eliminar|No se puede eliminar el worktree activo|Cerrar|Archivo binario sin vista diff|Sin diff|Mod|Nuevo|Añad|Elim|Ren|Conf|¿Eliminar worktree y {n} sesión(es)?|Eliminar|Cancelar|Personalizados|Integrados|Solo lectura|Ant.|Sig.',
    fr: 'Chargement...|Branche initiale|Initiale|Actuelle|Identique|Modifiée|Aucun|Actualiser|Copier|Copié|Commits|Aucun|Fusionner branches (IA)|Source|Cible|Commit (IA)|Fichiers modifiés|Propre|Voir|Lancer fusion (IA)|Source et cible identiques|Branche active dans un autre worktree ; fusion ciblée sur ce worktree|Cliquer pour secours conflits IA (/resolve-merge-conflicts)|Secours...|Worktrees et sessions|Aucun worktree lié|Nouveau chat|En cours|Terminé|Aucune session|Prompts rapides|Aucun prompt personnalisé|Inverser|Configurer ->|Filtrer branches...|Supprimer|Impossible de supprimer le worktree actif|Fermer|Fichier binaire sans aperçu diff|Aucun diff|Mod|Nouv|Ajout|Suppr|Ren|Conf|Supprimer worktree et {n} session(s) ?|Supprimer|Annuler|Personnalisés|Intégrés|Lecture seule|Préc.|Suiv.',
    de: 'Lade...|Start-Branch|Start|Aktuell|Gleich|Geändert|Keine|Aktualisieren|Kopieren|Kopiert|Commits|Keine|Branches mergen (KI)|Quelle|Ziel|Commit (KI)|Geänderte Dateien|Sauber|Ansehen|Merge starten (KI)|Quelle und Ziel sind gleich|Branch in anderem Worktree aktiv; Merge zielt auf dieses Worktree|Klicken für KI-Konfliktrettung (/resolve-merge-conflicts)|Rettung...|Worktrees & Sitzungen|Keine weiteren Worktrees|Neuer Chat|Aktiv|Fertig|Keine Sitzungen|Schnell-Prompts|Keine eigenen Prompts|Tauschen|Konfigurieren ->|Branches filtern...|Löschen|Aktives Worktree kann nicht gelöscht werden|Schließen|Binärdatei ohne Diff-Vorschau|Kein Diff|Geänd|Neu|Hinz|Entf|Umben|Konfl|Worktree & {n} Sitzung(en) löschen?|Löschen|Abbrechen|Eigene|Integriert|Nur Lesen|Zurück|Weiter',
    tr: 'Yükleniyor...|Başlangıç dalı|Başlangıç|Anlık|Aynı|Değişti|Yok|Yenile|Kopyala|Kopyalandı|Commitler|Yok|Dal Birleştir (AI)|Kaynak|Hedef|Commit (AI)|Değişen Dosyalar|Temiz|Görüntüle|Birleştir (AI)|Kaynak ve hedef aynı|Dal başka bir worktree içinde açık; işlem o worktree üzerinde yapılacak|AI çakışma kurtarma için tıkla (/resolve-merge-conflicts)|Kurtarılıyor...|Worktree ve Oturumlar|Ek worktree yok|Yeni Sohbet|Çalışıyor|Bitti|Henüz oturum yok|Hızlı İstemler|Henüz özel istem yok|Değiştir|Ayarlara Git ->|Dal ara...|Sil|Aktif worktree silinemez|Kapat|İkili dosya diff önizlenemez|Diff yok|Değ|Yeni|Ekl|Sil|Ad|Çakış|Worktree ve {n} oturum silinsin mi?|Sil|İptal|Özel|Yerleşik|Salt okunur|Önceki|Sonraki',
    vi: 'Đang tải...|Nhánh lúc tạo|Lúc tạo|Hiện tại|Giống|Đã đổi|Không|Làm mới|Chép|Đã chép|Commit mới|Trống|Gộp nhánh (AI)|Nguồn|Đích|Commit (AI)|Tệp thay đổi|Sạch|Xem|Bắt đầu gộp (AI)|Nhánh nguồn và đích trùng nhau|Nhánh đang mở ở worktree khác; thao tác sẽ nhắm vào worktree đó|Nhấn để AI cứu xung đột (/resolve-merge-conflicts)|Đang cứu...|Worktree & Phiên|Không có worktree phụ|Chat mới|Đang chạy|Xong|Chưa có phiên|Prompt nhanh|Chưa có prompt tùy chỉnh|Đổi|Cấu hình ->|Lọc nhánh...|Xóa|Không thể xóa worktree đang mở|Đóng|Tệp nhị phân không thể xem diff|Không có diff|Sửa|Mới|Thêm|Xóa|Đổi|Xung|Xóa worktree và {n} phiên liên kết?|Xóa|Hủy|Tùy chỉnh|Tích hợp|Chỉ đọc|Trước|Sau',
    'pt-BR': 'Carregando...|Branch inicial|Inicial|Atual|Igual|Alterada|Nenhum|Atualizar|Copiar|Copiado|Commits|Nenhum|Mesclar branches (IA)|Origem|Destino|Commit (IA)|Arquivos alterados|Limpo|Ver|Iniciar merge (IA)|Origem e destino iguais|Branch ativa em outro worktree; o merge usará esse worktree|Clique para resgate de conflitos IA (/resolve-merge-conflicts)|Resgatando...|Worktrees e sessões|Sem worktrees extras|Novo chat|Ativo|Concluído|Sem sessões|Prompts rápidos|Sem prompts personalizados|Trocar|Configurar ->|Filtrar branches...|Excluir|Não é possível excluir o worktree ativo|Fechar|Arquivo binário sem diff|Sem diff|Mod|Novo|Add|Del|Ren|Conf|Excluir worktree e {n} sessão(ões)?|Excluir|Cancelar|Personalizados|Integrados|Somente leitura|Ant.|Próx.',
  };

  const B = `[${BAR_ATTR}="1"]`, P = `#${POP_ID}`, ELP = 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;', MF = 'var(--muted-foreground,#9ca3af)';
  const CSS =
    `@keyframes ag-gb-pulse{0%,100%{opacity:1}50%{opacity:.45}}@keyframes ag-gb-pop-in{from{opacity:0;transform:translateY(5px) scale(.985)}to{opacity:1;transform:translateY(0) scale(1)}}@keyframes ag-gb-shimmer{0%,100%{opacity:.32}50%{opacity:.62}}` +
    `.surface-composer-card:has(>${B}):not(.agy-floating-composer-pill>*){--_gx:4px;padding-top:0!important}` +
    `html[data-ag-cs-style] .surface-composer-card:has(>${B}){--_gx:8px}` +
    `${B}{display:flex;align-items:center;gap:4px;width:calc(100% + var(--_gx,4px)*2);margin:0 calc(var(--_gx,4px)*-1);box-sizing:border-box;padding:5px 10px 4px;border-bottom:1px solid color-mix(in srgb,var(--border,var(--ag-cs-border-2,#8884)) 88%,transparent);font-size:13px;color:${MF}}` +
    `${B} .gb-cp{display:inline-flex;align-items:center;gap:6px;min-width:0;max-width:240px;height:28px;padding:0 9px 0 8px;border:0;border-radius:999px;background:0 0;color:inherit;font:inherit;cursor:pointer;flex-shrink:1;transition:background .14s,color .14s}` +
    `${B} .gb-cp:disabled,${B} .gb-dirty:disabled{opacity:.48;cursor:not-allowed}` +
    `${B} .gb-cp svg{width:15px;height:15px;flex-shrink:0}` +
    `${B} .gb-cp:hover:not(:disabled),${B} .gb-ic:hover:not(:disabled),${B} .gb-ic[aria-expanded="true"],${B} .gb-dirty:hover:not(:disabled),${B} .gb-dirty[aria-expanded="true"]{background:var(--secondary,#8883);color:var(--foreground,#f4f4f5)}` +
    `${B} .ic-c,${B} .ic-ok,${B} .gb-cp:hover:not(:disabled):not(.is-ok) .ic-b,${B} .gb-cp.is-ok .ic-b,${B} .gb-cp.is-ok .ic-c{display:none}` +
    `${B} .gb-cp:hover:not(:disabled):not(.is-ok) .ic-c,${B} .gb-cp.is-ok .ic-ok{display:inline-flex}${B} .gb-cp.is-ok .ic-ok{color:#4ade80}` +
    `${B} .gb-acts{display:inline-flex;align-items:center;gap:2px;flex-shrink:0}` +
    `${B} .gb-ic{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:7px;background:0 0;color:inherit;cursor:pointer;flex-shrink:0;transform:none!important;transition:background .14s,color .14s}` +
    `${B} .gb-ic:disabled{opacity:.38;cursor:not-allowed}` +
    `${B} .gb-t,${P} .gp-v,${P} .gp-st,${P} .gp-sub,${P} .gp-fp,${P} .gp-wt-n,${P} .gp-br-val{${ELP}}` +
    `${B} .gb-dirty{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-width:36px;height:22px;padding:0 7px;border:0;border-radius:999px;background:rgba(245,158,11,.15);color:#f59e0b;font-size:11.5px;font-weight:600;font-variant-numeric:tabular-nums;cursor:pointer;flex-shrink:0;transform:none!important;transition:background .14s}` +
    `${B} .gb-dirty[data-zero="1"]{background:rgba(148,163,184,.14);color:${MF}}` +
    `${B} .gb-dirty[data-err="1"]{background:rgba(239,68,68,.18);color:#f87171}` +
    `${B} .gb-dot{width:6px;height:6px;border-radius:50%;background:currentColor;flex-shrink:0}` +
    `${B} .gb-tag{display:inline-flex;align-items:center;gap:4px;padding:0 8px;height:22px;border:0;border-radius:999px;font-size:11px;font-weight:600;background:rgba(245,158,11,.2);color:#f59e0b;cursor:pointer;flex-shrink:0;transition:background .14s}` +
    `${B} .gb-tag:hover:not(:disabled){background:rgba(245,158,11,.32)}` +
    `${B} .gb-tag:disabled{cursor:wait;opacity:.85;background:rgba(59,130,246,.2);color:#60a5fa}` +
    `${B} .gb-tag:disabled .gb-dot{animation:ag-gb-pulse 1.1s ease-in-out infinite}` +
    `${P}{position:fixed;z-index:2147482900;width:380px;max-width:calc(100vw - 24px);border-radius:12px;overflow:hidden;background:var(--popover,var(--background,#18181b));color:var(--foreground,#f4f4f5);border:1px solid var(--border,#fff2);box-shadow:0 14px 36px rgba(0,0,0,.44);backdrop-filter:blur(14px);transform-origin:bottom center;animation:ag-gb-pop-in .14s cubic-bezier(.16,1,.3,1) both;will-change:transform,opacity}` +
    `${P} .gp-skel{height:14px;border-radius:6px;background:rgba(148,163,184,.18);animation:ag-gb-shimmer 1.1s ease-in-out infinite}` +
    `${P} .gp-mg-stage{height:218px;display:flex;flex-direction:column;justify-content:space-between;gap:6px}` +
    `${P} .gp-br-list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:2px}` +
    `${P} .gp-hd{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px 8px;border-bottom:1px solid var(--border,#ffffff14);font-size:12px;font-weight:600}` +
    `${P} .gp-ht{display:inline-flex;align-items:center;gap:6px;min-width:0}${P} .gp-hr{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}` +
    `${P} .gp-card{padding:8px 10px 10px;display:flex;flex-direction:column;gap:6px;max-height:340px;overflow-y:auto;font-size:12.5px}` +
    `${P} .gp-kv{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:3px 4px;border-radius:7px}${P} .gp-k{color:${MF};flex-shrink:0;font-size:12px}` +
    `${P} .gp-v{font-weight:500;background:0 0;border:0;color:inherit;font:inherit;padding:2px 6px;border-radius:6px;cursor:pointer;max-width:225px}` +
    `${P} .gp-v:hover,${P} .gp-cm:hover,${P} .gp-pr:hover,${P} .gp-br-opt:hover{background:var(--secondary,#8883)}` +
    `${P} .gp-st{padding:1px 7px;border-radius:999px;font-size:11px;font-weight:500;background:rgba(74,222,128,.14);color:#4ade80;max-width:150px}` +
    `${P} .gp-st[data-diff="1"]{background:rgba(245,158,11,.16);color:#f59e0b}${P} .gp-empty{padding:12px 6px;text-align:center;font-size:12px;color:${MF};line-height:1.5;display:flex;flex-direction:column;align-items:center;gap:8px}` +
    `${P} .gp-cm{display:flex;align-items:baseline;gap:8px;width:100%;padding:5px 7px;border:0;border-radius:7px;background:0 0;color:inherit;font:inherit;text-align:left;cursor:pointer}` +
    `${P} .gp-sha{font-family:ui-monospace,Consolas,monospace;font-size:11.5px;color:var(--primary,#818cf8);flex-shrink:0}${P} .gp-sub{flex:1;min-width:0}${P} .gp-tm{font-size:11px;color:${MF};flex-shrink:0}` +
    `${P} .gp-fr{display:flex;align-items:center;gap:6px;padding:3px 5px;border-radius:7px}${P} .gp-fr:hover{background:var(--secondary,#8882)}` +
    `${P} .gp-fc{min-width:40px;text-align:center;font-size:10.5px;font-weight:600;border-radius:5px;padding:2px 5px;flex-shrink:0;background:rgba(245,158,11,.16);color:#f59e0b}` +
    `${P} .gp-fc[data-c="A"]{background:rgba(74,222,128,.16);color:#4ade80}${P} .gp-fc[data-c="U"]{background:rgba(239,68,68,.2);color:#f87171}${P} .gp-fc[data-c="D"]{background:rgba(239,68,68,.16);color:#fb7185}${P} .gp-fc[data-c="?"]{background:rgba(148,163,184,.18);color:#94a3b8}` +
    `${P} .gp-fp{flex:1;min-width:0;text-align:left;border:0;background:0 0;color:inherit;font:inherit;font-size:12px;padding:2px 3px;cursor:pointer}` +
    `${P} .gp-btn{border:1px solid var(--border,#fff2);background:var(--secondary,#8882);color:inherit;font-size:11px;padding:3px 8px;border-radius:6px;cursor:pointer;flex-shrink:0}` +
    `${P} .gp-btn:hover:not(:disabled){background:var(--accent,#8884)}${P} .gp-btn:disabled{opacity:.38;cursor:not-allowed}` +
    `${P} .gp-btn-danger{border:1px solid rgba(239,68,68,.42);background:rgba(239,68,68,.16);color:#f87171;font-size:11px;padding:3px 8px;border-radius:6px;cursor:pointer;flex-shrink:0}` +
    `${P} .gp-btn-danger:hover:not(:disabled){background:rgba(239,68,68,.28)}${P} .gp-btn-danger:disabled{opacity:.35;cursor:not-allowed}` +
    `${P} .gp-btn-pri{border:0;background:var(--primary,#6366f1);color:#fff;font-size:12px;font-weight:600;padding:7px 12px;border-radius:8px;cursor:pointer;width:100%}` +
    `${P} .gp-btn-pri:disabled{opacity:.42;cursor:not-allowed}` +
    `${P} .gp-mg-box{display:flex;flex-direction:column;gap:4px;padding:8px 10px;border-radius:9px;border:1px solid var(--border,#ffffff16);background:rgba(128,128,128,.05)}` +
    `${P} .gp-mg-lbl{font-size:11px;color:${MF};display:flex;align-items:center;justify-content:space-between}` +
    `${P} .gp-br-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:6px 8px;border-radius:7px;border:1px solid var(--border,#ffffff18);background:var(--background,#12141a);color:inherit;font:inherit;font-size:12.5px;cursor:pointer;text-align:left}` +
    `${P} .gp-br-btn:hover{border-color:var(--primary,#818cf8)}` +
    `${P} .gp-br-mid{display:flex;align-items:center;justify-content:center;gap:8px;margin:-2px 0}` +
    `${P} .gp-br-drop{display:flex;flex-direction:column;gap:4px;margin-top:4px;padding-top:6px;border-top:1px solid var(--border,#ffffff14)}` +
    `${P} .gp-br-in{width:100%;box-sizing:border-box;padding:5px 8px;border-radius:6px;border:1px solid var(--border,#ffffff20);background:var(--background,#0e1015);color:inherit;font-size:12px;outline:0}` +
    `${P} .gp-br-opt{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;padding:5px 7px;border:0;border-radius:6px;background:0 0;color:inherit;font-size:12px;text-align:left;cursor:pointer}` +
    `${P} .gp-br-opt.is-cur{background:rgba(99,102,241,.18);color:var(--primary,#a5b4fc);font-weight:600}` +
    `${P} .gp-wt-pill{font-size:10px;padding:1px 5px;border-radius:999px;background:rgba(245,158,11,.16);color:#f59e0b;flex-shrink:0}` +
    `${P} .gp-warn{padding:6px 8px;border-radius:7px;font-size:11.5px;line-height:1.4;background:rgba(245,158,11,.14);color:#f59e0b}` +
    `${P} .gp-wt{padding:7px 8px;border:1px solid var(--border,#ffffff14);border-radius:9px;display:flex;flex-direction:column;gap:5px;background:rgba(128,128,128,.05)}` +
    `${P} .gp-wt-top{display:flex;align-items:center;gap:5px;min-width:0}${P} .gp-wt-n{font-weight:600;font-size:12px;flex:1;min-width:0}` +
    `${P} .gp-wt-bar{height:4px;border-radius:99px;background:rgba(148,163,184,.2);overflow:hidden}${P} .gp-wt-fill{height:100%;background:#4ade80;transition:width .2s}` +
    `${P} .gp-wt-cfm{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:5px 7px;border-radius:7px;background:rgba(239,68,68,.12);border:1px solid rgba(239,68,68,.3);font-size:11.5px;color:#fca5a5}` +
    `${P} .gp-tk{display:flex;align-items:center;gap:6px;width:100%;padding:3px 5px;border:0;border-radius:6px;background:0 0;color:inherit;font-size:11.5px;text-align:left;cursor:pointer}` +
    `${P} .gp-tk:hover{background:var(--secondary,#8883)}` +
    `${P} .gp-pr{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:7px 9px;border:0;border-radius:8px;background:0 0;color:inherit;font:inherit;text-align:left;cursor:pointer}` +
    `${P} .gp-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:3px;border-radius:9px;background:rgba(128,128,128,.1)}` +
    `${P} .gp-tab{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:5px 8px;border:0;border-radius:7px;background:0 0;color:${MF};font:inherit;font-size:12px;font-weight:500;cursor:pointer;transition:background .14s,color .14s}` +
    `${P} .gp-tab.is-act{background:var(--background,#18181b);color:var(--foreground,#f4f4f5);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.22)}` +
    `${P} .gp-pr-stage{min-height:272px;display:flex;flex-direction:column;justify-content:space-between;gap:6px}` +
    `${P} .gp-pr-list{display:flex;flex-direction:column;gap:2px}` +
    `${P} .gp-pr-r{display:inline-flex;align-items:center;gap:6px;flex-shrink:0}` +
    `${P} .gp-bi-tag{font-size:10px;font-weight:600;padding:1px 6px;border-radius:999px;background:rgba(99,102,241,.16);color:var(--primary,#a5b4fc);letter-spacing:.01em}` +
    `${P} .gp-pg{display:flex;align-items:center;justify-content:space-between;gap:8px;padding-top:6px;border-top:1px solid var(--border,#ffffff14);font-size:11.5px;color:${MF}}`;

  const ICON_PATHS = {
    branch: ['M5 5.5v5m6-4.5v1a2 2 0 0 1-2 2H5', 'M5 2.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm0 8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm6-7.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z'],
    copy: ['M5.5 5.5h6.75A1.25 1.25 0 0 1 13.5 6.75v6.5a1.25 1.25 0 0 1-1.25 1.25H6.75A1.25 1.25 0 0 1 5.5 13.25V5.5Z', 'M3.75 10.5H3.5A1.25 1.25 0 0 1 2.25 9.25v-6A1.25 1.25 0 0 1 3.5 2h6a1.25 1.25 0 0 1 1.25 1.25v.25'],
    check: ['M3.5 8.5 6.5 11.5 12.75 4.75'],
    history: ['M3.2 5.2A5.5 5.5 0 1 1 2.7 9.5', 'M3 2.75v2.75h2.75', 'M8 5.2v3l2 1.2'],
    commit: ['M8 5.6a2.4 2.4 0 1 0 0 4.8 2.4 2.4 0 0 0 0-4.8Z', 'M2 8h3.6M10.4 8H14'],
    upload: ['M8 11V3.2M5 6.2 8 3.2l3 3', 'M3 10.5v1.8A1.2 1.2 0 0 0 4.2 13.5h7.6a1.2 1.2 0 0 0 1.2-1.2v-1.8'],
    merge: ['M4.5 5.5v5M4.5 5.5a3.5 3.5 0 0 0 3.5 3.5h1.5', 'M4.5 2.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm0 8a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm7-3a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z'],
    worktree: ['M3 3.5h4.2v3.8H3zM8.8 3.5H13v3.8H8.8zM5.1 7.3v2.4h5.8V7.3M8 9.7v3'],
    spark: ['M8 2.2 9.4 6.2 13.4 7.6 9.4 9 8 13 6.6 9 2.6 7.6 6.6 6.2Z'],
    files: ['M4 2.5h5.2L12.5 5.8v7.7H4z', 'M9.2 2.5v3.3h3.3'],
    swap: ['M3.5 6h9m0 0-2.3-2.3M12.5 6l-2.3 2.3M12.5 10.5h-9m0 0 2.3-2.3M3.5 10.5l2.3 2.3'],
  };

  const formatBranchLabel = (g) => (!g || typeof g !== 'object' ? '' : (g.detached ? (g.headSha ? `detached @${g.headSha}` : 'detached') : (g.branch || '')));

  function statusCodeLabel(code, txtFn) {
    if (code === '?') return txtFn(41);
    if (code === 'A') return txtFn(42);
    if (code === 'D') return txtFn(43);
    if (code === 'R') return txtFn(44);
    if (code === 'U') return txtFn(45);
    return txtFn(40);
  }

  const DEF_PROMPTS_ZH = Object.freeze([
    'Markdown 输出|请使用 Markdown 格式输出。',
    'HTML 输出|请使用 HTML 格式输出。',
    '代码块输出|请使用代码块输出，并标注对应的语言类型。',
    'Mermaid 流程图|请使用 Mermaid 绘制流程图。',
    '简洁回答|请用简洁语言回答，避免冗长解释。',
    '快速实现（免测试）|请快速实现，以编译或构建通过为准，测试由我自行执行。',
    '精简业务注释|不要添加补丁式、过程式注释，只保留必要的业务逻辑注释，避免代码中积累无意义的历史修改痕迹。',
    '克制稳定 UI|编写前端或 UI 页面时，不要擅自添加解释性、说明式组件，严格围绕实际需求设计。弹窗、Popover 等浮层组件应尽量保持尺寸稳定，避免因内容或状态变化导致宽高频繁变化，减少布局抖动和视觉不适。',
  ]);
  const DEF_PROMPTS_EN = Object.freeze([
    'Markdown Output|Please output in Markdown format.',
    'HTML Output|Please output in HTML format.',
    'Code Block Output|Please output using fenced code blocks with the language specified.',
    'Mermaid Flowchart|Please draw a flowchart using Mermaid.',
    'Concise Reply|Please answer concisely and avoid verbose explanations.',
    'Fast Impl (No Tests)|Please implement quickly; passing build/compile is sufficient, I will run tests myself.',
    'Minimal Business Comments|Avoid patch-style or procedural comments; keep only essential business-logic comments without historical edit noise.',
    'Restrained Stable UI|Do not add unsolicited explanatory UI elements; design strictly for the actual requirements. Keep modals and popovers stable in size across content or state changes to avoid layout jitter.',
  ]);

  function getDefaultQuickPrompts(locale) {
    const isZh = typeof locale === 'boolean' ? locale : String(locale || '').trim().toLowerCase().startsWith('zh');
    const pack = isZh ? DEF_PROMPTS_ZH : DEF_PROMPTS_EN;
    return pack.map((s) => {
      const idx = s.indexOf('|');
      return { title: s.slice(0, idx), content: s.slice(idx + 1), builtin: true };
    });
  }

  function parseCustomPrompts(raw) {
    if (raw === undefined || raw === null || (typeof raw === 'string' && !raw.trim())) return [];
    let arr = null;
    if (Array.isArray(raw)) arr = raw;
    else if (typeof raw === 'string') { try { arr = JSON.parse(raw); } catch { arr = null; } }
    if (!Array.isArray(arr)) return [];
    const out = [];
    for (const it of arr) {
      if (out.length >= 16) break;
      if (!it || typeof it !== 'object') continue;
      const title = String(it.title || '').replace(/[\0\r\n]/g, '').trim().slice(0, 32);
      const content = String(it.content || '').replace(/\0/g, '').trim().slice(0, 1000);
      if (title && content) out.push({ title, content });
    }
    return out;
  }

  function normPathKey(raw) {
    let s = String(raw || '').trim();
    if (!s) return '';
    if (/^file:\/\//i.test(s)) { try { s = decodeURIComponent(new URL(s).pathname || ''); } catch {} }
    s = s.replace(/\\/g, '/').replace(/^\/([a-zA-Z]:\/)/, '$1').replace(/\/+$/, '');
    return /^[a-zA-Z]:\//.test(s) ? s.toLowerCase() : s;
  }

  function pathToFileUri(rawPath) {
    const s = String(rawPath || '').trim();
    if (!s) return '';
    if (/^file:\/\//i.test(s)) return s;
    const norm = s.replace(/\\/g, '/');
    const m = /^([a-zA-Z]):\/(.*)$/.exec(norm);
    if (m) return `file:///${m[1].toLowerCase()}%3A/${m[2].split('/').filter(Boolean).map(encodeURIComponent).join('/')}`;
    if (norm.startsWith('/')) return `file:///${norm.split('/').filter(Boolean).map(encodeURIComponent).join('/')}`;
    return '';
  }

  function resolveLocale(raw, win) {
    if (raw && raw !== 'auto' && I18N[raw]) return raw;
    const attrLang = String(win?.document?.documentElement?.getAttribute?.('data-ag-cs-lang') || '').trim();
    if (attrLang && I18N[attrLang]) return attrLang;
    const nav = String(attrLang || win?.navigator?.language || '').toLowerCase();
    for (const [k, v] of [['zh-tw', 'zh-TW'], ['zh-hk', 'zh-TW'], ['zh', 'zh-CN'], ['ja', 'ja'], ['ko', 'ko'], ['es', 'es'], ['fr', 'fr'], ['de', 'de'], ['tr', 'tr'], ['vi', 'vi'], ['pt', 'pt-BR']]) {
      if (nav.startsWith(k)) return v;
    }
    return 'en';
  }

  function mkIcon(doc, kind, sz, cls) {
    const svg = doc.createElementNS(SVG_NS, 'svg');
    for (const [k, v] of [['width', sz], ['height', sz], ['viewBox', '0 0 16 16'], ['fill', 'none'], ['aria-hidden', 'true'], ['data-ag-icon-fallback', '1']]) svg.setAttribute(k, String(v));
    if (cls) svg.setAttribute('class', cls);
    for (const d of ICON_PATHS[kind] || []) {
      const p = doc.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', d); p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.5'); p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    }
    return svg;
  }

  function buildCommitPrompt(brLabel, isZh) {
    return isZh
      ? `请检查当前分支 \`${brLabel}\` 的改动（git status -sb / git diff --stat），过滤临时、敏感或无关文件，不确定先问我确认；确认后显式 git add 相关文件并按 Conventional Commits（如 feat(scope): / fix(scope): / refactor(scope):）提交。`
      : `Check \`${brLabel}\` (git status -sb / git diff --stat), filter temp/secret/unrelated files, ask if unsure, then explicitly git add relevant files and commit using Conventional Commits (feat/fix/refactor(scope): summary).`;
  }

  function buildMergePrompt({ source, target, sourceWt, targetWt, currentRoot, isZh }) {
    const wtHints = [];
    if (targetWt && normPathKey(targetWt) !== normPathKey(currentRoot)) {
      wtHints.push(isZh
        ? `注意：目标分支 \`${target}\` 当前检出在工作树 \`${targetWt}\`，请在该工作树目录执行合并（避免 already checked out 报错）。`
        : `Note: target branch \`${target}\` is checked out in worktree \`${targetWt}\`; execute the merge in that worktree directory.`);
    }
    if (sourceWt && normPathKey(sourceWt) !== normPathKey(currentRoot)) {
      wtHints.push(isZh
        ? `注意：源分支 \`${source}\` 对应工作树 \`${sourceWt}\`，请先确认其无未提交改动。`
        : `Note: source branch \`${source}\` is checked out in worktree \`${sourceWt}\`; ensure it has no uncommitted changes.`);
    }
    const wtNote = wtHints.length ? `\n${wtHints.join('\n')}` : '';
    return isZh
      ? `请将分支 \`${source}\` 合并到 \`${target}\`，如遇冲突请严格按 /resolve-merge-conflicts 流程处理：${wtNote}\n1. 先检查 \`git status -sb\` 确认工作区安全，执行合并；\n2. 若有冲突，先追溯双方近期提交意图（\`git log --oneline -n 5\` / \`git show\`），禁止盲目 \`--ours\`/\`--theirs\` 或 \`--abort\`；\n3. 逐块融合双方有效改动并保留安全不变量，业务逻辑冲突先暂停向我确认，解决后显式 \`git add\`；\n4. 检查零冲突标记（\`git diff --check\`）并运行受影响模块的编译/测试验证，最后完成提交并汇报结果。`
      : `Merge branch \`${source}\` into \`${target}\`, following /resolve-merge-conflicts for any conflicts:${wtNote}\n1. Check \`git status -sb\` first and start the merge;\n2. On conflicts, trace both sides' commit intent (\`git log --oneline -n 5\` / \`git show\`)—never blind \`--ours\`/\`--theirs\` or \`--abort\`;\n3. Reconcile hunk-by-hunk preserving invariants, ask on contradictory business logic, and \`git add\` each resolved file;\n4. Verify zero conflict markers (\`git diff --check\`) and run targeted build/tests, then finish commit and report.`;
  }

  function buildRescuePrompt(op, brLabel, isZh) {
    const finishCmd = op === 'rebase' ? 'git rebase --continue' : op === 'cherry-pick' ? 'git cherry-pick --continue' : op === 'revert' ? 'git revert --continue' : 'git commit';
    return isZh
      ? `${RESCUE_TAG} 当前分支 \`${brLabel}\` 正处于 \`${op}\` 进行中状态，请严格按 /resolve-merge-conflicts 技能执行冲突救援：\n1. 执行 \`git status -sb\` 与 \`git diff --name-only --diff-filter=U\` 确认全部冲突文件；\n2. 追溯双方提交意图（ours 与 incoming ref 的 \`git log --oneline -n 5\` / \`git show\`），严禁盲目 \`--ours\`/\`--theirs\` 或 \`--abort\`；\n3. 逐块融合有效改动并保留校验/锁/权限等安全不变量，业务逻辑冲突先向我确认，解决后显式 \`git add <file>\`；\n4. 确认零残留冲突标记（\`git diff --check\`）并运行受影响模块的构建/单测；\n5. 执行 \`${finishCmd}\` 完成当前步骤并汇报每个冲突文件的处理方案与验证结果。`
      : `${RESCUE_TAG} Branch \`${brLabel}\` has an in-progress \`${op}\`. Rescue it strictly following /resolve-merge-conflicts:\n1. Run \`git status -sb\` and \`git diff --name-only --diff-filter=U\` to list all conflicted paths;\n2. Trace both sides' commit intent (\`git log --oneline -n 5\` / \`git show\`)—never blind \`--ours\`/\`--theirs\` or \`--abort\`;\n3. Reconcile hunk-by-hunk preserving safety invariants, ask on contradictory logic, and \`git add <file>\`;\n4. Verify zero conflict markers (\`git diff --check\`) and run narrow build/tests;\n5. Finish with \`${finishCmd}\` and concisely report each resolved file and check result.`;
  }

  function pickDefaultTargetBranch(branches, sourceBranch) {
    const names = (Array.isArray(branches) ? branches : []).map((b) => (typeof b === 'string' ? b : b?.name)).filter(Boolean);
    for (const pref of ['test', 'main', 'master']) {
      if (names.includes(pref)) return pref;
    }
    return names.find((n) => n !== sourceBranch) || sourceBranch || names[0] || '';
  }

  function renderPromptsCard({ doc, ui, customPrompts, loc, txt, onInsert, onOpenConfig }) {
    const PAGE_SIZE = 8;
    const mk = (tag, cls, text) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };
    let tab = 'builtin';
    let page = 0;
    const draw = () => {
      ui.card.textContent = '';
      const builtins = getDefaultQuickPrompts(loc().startsWith('zh'));
      ui.badge.textContent = tab === 'custom' ? `${customPrompts.length}/16` : `${builtins.length}`;
      ui.badge.style.display = '';
      const tabs = mk('div', 'gp-tabs'); tabs.setAttribute('role', 'tablist');
      for (const [id, lbl] of [['builtin', `${txt(50)} (${builtins.length})`], ['custom', `${txt(49)} (${customPrompts.length})`]]) {
        const tb = mk('button', `gp-tab${tab === id ? ' is-act' : ''}`, lbl);
        tb.type = 'button'; tb.setAttribute('role', 'tab'); tb.setAttribute('aria-selected', tab === id ? 'true' : 'false');
        tb.setAttribute('data-testid', `ag-prism-git-prompts-tab-${id}`);
        tb.addEventListener('click', (e) => { e?.stopPropagation?.(); if (tab !== id) { tab = id; page = 0; draw(); } });
        tabs.appendChild(tb);
      }
      ui.card.appendChild(tabs);
      const stage = mk('div', 'gp-pr-stage');
      const listEl = mk('div', 'gp-pr-list');
      if (tab === 'custom') {
        if (!customPrompts.length) {
          const emp = mk('div', 'gp-empty');
          emp.appendChild(mk('span', '', txt(31)));
          const goBtn = mk('button', 'gp-btn-pri', txt(33)); goBtn.type = 'button'; goBtn.style.width = 'auto'; goBtn.style.padding = '5px 14px';
          goBtn.setAttribute('data-testid', 'ag-prism-git-prompts-go-cfg');
          goBtn.addEventListener('click', onOpenConfig);
          emp.appendChild(goBtn);
          listEl.appendChild(emp);
        } else {
          const totalPages = Math.max(1, Math.ceil(customPrompts.length / PAGE_SIZE));
          if (page >= totalPages) page = totalPages - 1;
          for (const item of customPrompts.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE)) {
            const row = mk('button', 'gp-pr'); row.type = 'button'; row.title = item.content.slice(0, 200);
            row.append(mk('span', 'gp-sub', item.title), mkIcon(doc, 'spark', 13));
            row.addEventListener('click', () => onInsert(item));
            listEl.appendChild(row);
          }
          stage.appendChild(listEl);
          if (totalPages > 1) {
            const pg = mk('div', 'gp-pg');
            const prev = mk('button', 'gp-btn', `‹ ${txt(52)}`); prev.type = 'button'; prev.disabled = page <= 0;
            prev.setAttribute('data-testid', 'ag-prism-git-prompts-prev');
            prev.addEventListener('click', (e) => { e?.stopPropagation?.(); if (page > 0) { page -= 1; draw(); } });
            const next = mk('button', 'gp-btn', `${txt(53)} ›`); next.type = 'button'; next.disabled = page >= totalPages - 1;
            next.setAttribute('data-testid', 'ag-prism-git-prompts-next');
            next.addEventListener('click', (e) => { e?.stopPropagation?.(); if (page < totalPages - 1) { page += 1; draw(); } });
            pg.append(prev, mk('span', '', `${page + 1} / ${totalPages}`), next);
            stage.appendChild(pg);
          }
          ui.card.appendChild(stage);
          return;
        }
      } else {
        for (const item of builtins) {
          const row = mk('button', 'gp-pr'); row.type = 'button'; row.title = item.content.slice(0, 200);
          row.setAttribute('data-builtin', '1');
          const right = mk('span', 'gp-pr-r');
          const tag = mk('span', 'gp-bi-tag', txt(50)); tag.title = txt(51);
          right.append(tag, mkIcon(doc, 'spark', 13));
          row.append(mk('span', 'gp-sub', item.title), right);
          row.addEventListener('click', () => onInsert(item));
          listEl.appendChild(row);
        }
      }
      stage.appendChild(listEl);
      ui.card.appendChild(stage);
    };
    draw();
  }

  const helpers = Object.freeze({
    SID, BAR_ATTR, POP_ID, RESCUE_TAG, I18N, CSS,
    formatBranchLabel, statusCodeLabel, pickDefaultTargetBranch, getDefaultQuickPrompts, parseCustomPrompts, renderPromptsCard, normPathKey, pathToFileUri, resolveLocale, mkIcon,
    buildCommitPrompt, buildMergePrompt, buildRescuePrompt,
  });
  G.__agPrismComposerGitBarHelpers = helpers;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismComposerGitBarHelpers = helpers;
  if (typeof module === 'object' && module.exports) module.exports = helpers;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
