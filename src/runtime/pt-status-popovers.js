// Milet Obsidian Prism -- PowerTools-parity Popover Renderers (src/runtime/pt-status-popovers.js)
// Companion to pt-status-bar.js: 0 innerHTML, 11 locales (0 CJK in non-CJK locales).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const LOC_KEYS = 'zh-CN|zh-TW|en|ja|ko|es|fr|de|tr|vi|pt-BR'.split('|');
  const LK = 'ctxH|stH|qtH|used|msg|sys|stool|skill|rule|sub|plug|mcp|free|cReuse|cNew|cmp|compN|rndSt|aMod|tot|cost|avgS|pkS|latS|cHit|more|inp|cRead|out|think|reqs|tools|mTime|tTime|ttft|spT|spC|spL|spV|spH|strm|subH|subCtx|subT|combT|rqTl|subCh|subCs|combCs|orchH|plan|exec|cur|ref|ak|w5|wW|dayN|cySt|surp|fast|stdy|dBud|finD|lastR|estD|noQ|totS|cacS|nearP|nearS|viewDet|hideDet|loading'.split('|');
  // 11 locales (0 CJK in non-CJK locales)
  const I18N = (
    '上下文窗口|会话统计|账号额度|已使用|消息|系统提示|系统工具|技能|规则|子智能体|插件|MCP 工具|剩余空间|缓存复用上下文|本步新增输入|压缩|已压缩|轮次 / 步数|实际模型|累计 Token|API 参考费用|平均速度|峰值速度|最近速度|缓存命中|更多统计|输入|缓存读取|输出|思考 Token|请求次数|工具调用|模型用时|工具用时|首 Token 延迟|近期吞吐趋势|近期吞吐与缓存|均值|速度 (tok/s)|缓存命中率 (%)|流式|子智能体汇总|子智能体上下文|子智能体 Token|含子智能体总计|请求 / 工具调用|子智能体缓存命中|子智能体参考费用|含子智能体总费用|Orchestrator 上下文|规划|执行|当前|刷新额度|使用本地 Gemini API Key|5h|周|第|周期刚开始|结余|超前|节奏平稳|后续日均|最后一天剩余|预计可撑至重置|预计可撑|暂无可用额度数据|总|缓存|近|次 均值|查看详情|收起|加载中…\n' +
    '上下文視窗|會話統計|帳號額度|已使用|訊息|系統提示|系統工具|技能|規則|子代理|外掛|MCP 工具|剩餘空間|快取復用上下文|本步新增輸入|壓縮|已壓縮|輪次 / 步數|實際模型|累計 Token|API 參考費用|平均速度|峰值速度|最近速度|快取命中|更多統計|輸入|快取讀取|輸出|思考 Token|請求次數|工具呼叫|模型用時|工具用時|首 Token 延遲|近期吞吐趨勢|近期吞吐與快取|均值|速度 (tok/s)|快取命中率 (%)|串流|子代理彙總|子代理上下文|子代理 Token|含子代理總計|請求 / 工具呼叫|子代理快取命中|子代理參考費用|含子代理總費用|Orchestrator 上下文|規劃|執行|目前|重新整理額度|使用本機 Gemini API Key|5h|週|第|週期剛開始|結餘|超前|節奏平穩|後續日均|最後一天剩餘|預計可撐至重置|預計可撐|暫無可用額度資料|總|快取|近|次 均值|查看詳情|收合|載入中…\n' +
    'Context Window|Session Stats|Account Quota|used|Messages|System prompt|System tools|Skills|Rules|Subagents|Plugins|MCP tools|Free|Cached context|New input|Compact|Compacted|Turns / steps|Actual model|Total tokens|API est. cost|Avg speed|Peak speed|Latest speed|Cache hit|More statistics|Input|Cache read|Output|Thinking tokens|Requests|Tool calls|Model time|Tool time|TTFT|Recent throughput|Throughput & cache|avg|Speed (tok/s)|Cache hit rate (%)|Stream|Subagent rollup|Subagent context|Subagent tokens|Combined total|Requests / tools|Subagent cache|Subagent cost|Combined cost|Orchestrator context|Plan|Exec|Active|Refresh quota|Using local Gemini API Key|5h|Weekly|Day|Cycle started|surplus|over pace|Steady pace|Avg|Final day|Lasts until reset|Est.|No quota data|Total|Cache|Last|avg|View details|Collapse|Loading…\n' +
    'コンテキスト|セッション統計|アカウント枠|使用|会話履歴|システム指示|システムツール|スキル|ルール|サブ|プラグイン|MCP ツール|空き|キャッシュ再利用|新規入力|圧縮|圧縮済|ラウンド / ステップ|実モデル|累計 Token|API 参考費用|平均速度|ピーク速度|最新速度|キャッシュ命中|詳細統計|入力|キャッシュ読込|出力|思考 Token|リクエスト|ツール呼出|モデル時間|ツール時間|初回遅延|直近スループット|スループットとキャッシュ|平均|速度 (tok/s)|キャッシュ率 (%)|ストリーム|サブ集計|サブコンテキスト|サブ Token|合計 Token|要求 / ツール|サブキャッシュ|サブ費用|合計費用|Orchestrator コンテキスト|計画|実行|現在|枠を更新|ローカル Gemini API Key 使用中|5h|週|日|開始直後|余裕|超過|安定|今後日平均|最終日残り|リセットまで持続|見込|枠データなし|合計|キャッシュ|直近|回 平均|詳細を見る|閉じる|読込中…\n' +
    '컨텍스트 창|세션 통계|계정 할당량|사용|대화 기록|시스템 프롬프트|시스템 도구|스킬|규칙|서브|플러그인|MCP 도구|여유|캐시 재사용|신규 입력|압축|압축됨|턴 / 스텝|실제 모델|누적 Token|API 참고 비용|평균 속도|최고 속도|최근 속도|캐시 적중|더 많은 통계|입력|캐시 읽기|출력|사고 Token|요청 횟수|도구 호출|모델 시간|도구 시간|TTFT|최근 처리량|처리량 및 캐시|평균|속도 (tok/s)|캐시 적중률 (%)|스트림|서브 요약|서브 컨텍스트|서브 Token|합산 총계|요청 / 도구|서브 캐시|서브 비용|합산 비용|Orchestrator 컨텍스트|계획|실행|현재|할당 새로고침|로컬 Gemini API Key 사용 중|5h|주|일|주기 시작|여유|초과|안정적|이후 일평균|마지막 날 잔여|리셋까지 유지|예상|할당 데이터 없음|총|캐시|최근|회 평균|상세 보기|접기|불러오는 중…\n' +
    'Ventana ctx|Estadísticas|Cuota cuenta|usado|Mensajes|Prompt sist.|Herr. sist.|Habil.|Reglas|Subagentes|Plugins|Herr. MCP|Libre|Contexto caché|Entrada nueva|Compactar|Compactado|Turnos / pasos|Modelo real|Tokens totales|Costo est. API|Vel. prom.|Vel. pico|Vel. rec.|Caché|Más estadísticas|Entrada|Lectura caché|Salida|Tokens pensam.|Peticiones|Herramientas|Tiempo modelo|Tiempo herr.|TTFT|Rendimiento rec.|Rendimiento y caché|prom.|Vel. (tok/s)|Caché (%)|Stream|Resumen sub.|Ctx subagentes|Tokens sub.|Total comb.|Peticiones / herr.|Caché sub.|Costo sub.|Costo comb.|Ctx Orchestrator|Plan|Ejec.|Actual|Actualizar cuota|API Key local Gemini|5h|Sem.|Día|Inicio ciclo|excedente|adelantado|Ritmo estable|Prom.|Último día|Dura hasta reinicio|Est.|Sin datos de cuota|Total|Caché|Últ.|prom.|Ver detalles|Ocultar|Cargando…\n' +
    'Fenêtre ctx|Stats session|Quota compte|utilisé|Messages|Prompt syst.|Outils syst.|Compét.|Règles|Sous-agents|Plugins|Outils MCP|Libre|Contexte caché|Nouvelle entrée|Compacter|Compacté|Tours / étapes|Modèle réel|Tokens totaux|Coût est. API|Débit moy.|Débit max|Débit réc.|Cache|Plus de stats|Entrée|Lecture cache|Sortie|Tokens réflex.|Requêtes|Appels outils|Temps modèle|Temps outils|TTFT|Débit récent|Débit et cache|moy.|Débit (tok/s)|Cache (%)|Stream|Bilan sous-ag.|Ctx sous-agents|Tokens sous.|Total comb.|Req. / outils|Cache sous.|Coût sous.|Coût comb.|Ctx Orchestrator|Plan|Exéc.|Actuel|Actualiser quota|Clé API Gemini locale|5h|Heb.|Jour|Début cycle|surplus|en avance|Rythme stable|Moy.|Dernier jour|Tient jusqu’au reset|Est.|Aucune donnée|Total|Cache|Dern.|moy.|Voir détails|Masquer|Chargement…\n' +
    'Kontextfenster|Sitzungsstats|Kontokontingent|belegt|Nachrichten|System-Prompt|System-Tools|Skills|Regeln|Subagenten|Plugins|MCP-Tools|Frei|Gecacht|Neue Eingabe|Komprim.|Komprimiert|Runden / Schritte|Echtes Modell|Tokens ges.|API-Kosten ca.|Ø Tempo|Spitzentempo|Akt. Tempo|Cache|Weitere Stats|Eingabe|Cache-Lesen|Ausgabe|Denk-Tokens|Anfragen|Tool-Aufrufe|Modellzeit|Tool-Zeit|TTFT|Durchsatz zuletzt|Durchsatz & Cache|Ø|Tempo (tok/s)|Cache (%)|Stream|Sub-Übersicht|Sub-Kontext|Sub-Tokens|Gesamt inkl. Sub|Anfr. / Tools|Sub-Cache|Sub-Kosten|Gesamtkosten|Orchestrator-Ctx|Plan|Ausf.|Aktuell|Kontingent aktual.|Lokaler Gemini-API-Key|5h|Woche|Tag|Zyklusstart|Überschuss|voraus|Stabil|Ø|Letzter Tag|Reicht bis Reset|ca.|Keine Daten|Ges.|Cache|Letzte|Ø|Details|Einklappen|Wird geladen…\n' +
    'Bağlam|Oturum Özeti|Hesap Kotası|dolu|Mesajlar|Sistem istemi|Sistem araç.|Beceriler|Kurallar|Alt ajan|Eklentiler|MCP araç.|Boş|Önbellek bağlam|Yeni girdi|Sıkıştır|Sıkıştırıldı|Tur / adım|Gerçek model|Toplam token|API tahm. maliy.|Ort. hız|Tepe hız|Son hız|Önbellek|Diğer istatistikler|Girdi|Önbellek okuma|Çıktı|Düşünme token|İstek|Araç çağrısı|Model süresi|Araç süresi|TTFT|Son verim|Verim ve önbellek|ort.|Hız (tok/s)|Önbellek (%)|Akış|Alt ajan özeti|Alt ajan bağl.|Alt ajan token|Birleşik toplam|İstek / araç|Alt ajan önb.|Alt ajan maliy.|Toplam maliyet|Orchestrator bağl.|Plan|Uyg.|Aktif|Kotayı yenile|Yerel Gemini API Key|5s|Hft|Gün|Döngü başladı|fazla|önde|Dengeli|Ort.|Son gün|Sıfırlamaya yeter|Tahm.|Kota verisi yok|Top.|Önb.|Son|ort.|Detaylar|Gizle|Yükleniyor…\n' +
    'Ngữ cảnh|Thống kê phiên|Hạn mức tài khoản|đã dùng|Tin nhắn|Prompt HT|Công cụ HT|Kỹ năng|Quy tắc|Phụ|Plugin|Công cụ MCP|Trống|Ngữ cảnh cache|Đầu vào mới|Nén|Đã nén|Lượt / bước|Mô hình thực|Tổng token|Chi phí API|Tốc độ TB|Tốc độ đỉnh|Tốc độ mới|Cache|Thêm thống kê|Đầu vào|Đọc cache|Đầu ra|Token suy luận|Yêu cầu|Lượt gọi công cụ|TG mô hình|TG công cụ|TTFT|Lưu lượng gần đây|Lưu lượng & cache|TB|Tốc độ (tok/s)|Cache (%)|Luồng|Tóm tắt phụ|Ngữ cảnh phụ|Token phụ|Tổng gộp|YC / công cụ|Cache phụ|Chi phí phụ|Tổng chi phí|Ngữ cảnh Orchestrator|KH|TT|Hiện tại|Làm mới quota|Gemini API Key cục bộ|5h|Tuần|Ngày|Đầu chu kỳ|dư|vượt nhịp|Ổn định|TB|Ngày cuối|Đủ đến reset|Dự kiến|Không có dữ liệu|Tổng|Cache|Gần|TB|Xem chi tiết|Thu gọn|Đang tải…\n' +
    'Janela ctx|Estatísticas|Cota da conta|usado|Mensagens|Prompt sist.|Ferr. sist.|Habil.|Regras|Subagentes|Plugins|Ferr. MCP|Livre|Contexto cache|Nova entrada|Compactar|Compactado|Turnos / passos|Modelo real|Tokens totais|Custo est. API|Vel. méd.|Vel. pico|Vel. rec.|Cache|Mais estatísticas|Entrada|Leitura cache|Saída|Tokens pensam.|Requisições|Ferramentas|Tempo modelo|Tempo ferr.|TTFT|Vazão recente|Vazão e cache|méd.|Vel. (tok/s)|Cache (%)|Stream|Resumo sub.|Ctx subagentes|Tokens sub.|Total comb.|Req. / ferr.|Cache sub.|Custo sub.|Custo comb.|Ctx Orchestrator|Plan|Exec.|Atual|Atualizar cota|API Key local Gemini|5h|Sem.|Dia|Início ciclo|sobra|acima|Ritmo estável|Méd.|Último dia|Dura até reset|Est.|Sem dados de cota|Total|Cache|Últ.|méd.|Ver detalhes|Recolher|Carregando…'
  ).split('\n');

  const mx = Math.max, mn = Math.min, rd = Math.round, ab = Math.abs, cp = (v, a, b) => mx(a, mn(b, v));
  const isN = (v) => typeof v === 'number' && Number.isFinite(v);
  const normLoc = (raw) => {
    const s = String(raw || '').trim().toLowerCase().replace(/_/g, '-');
    if (!s || s === 'auto') return 'zh-CN';
    if (/^zh-(tw|hk|mo|hant)/.test(s)) return 'zh-TW';
    if (s.startsWith('zh')) return 'zh-CN';
    if (s.startsWith('pt')) return 'pt-BR';
    const b = s.split('-')[0];
    return LOC_KEYS.includes(b) ? b : 'en';
  };
  let _dk = '', _dv = null;
  const dictOf = (raw) => {
    const lk = normLoc(raw);
    if (_dv && _dk === lk) return _dv;
    const idx = LOC_KEYS.indexOf(lk), arr = I18N[idx >= 0 ? idx : 2].split('|'), o = { __lk: lk };
    for (let i = 0; i < LK.length; i++) o[LK[i]] = arr[i];
    _dk = lk;
    return (_dv = o);
  };
  const fmtTok = (n) => (!isN(n) || n < 0 ? '-' : n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(rd(n)));
  const fmtTps = (v) => (!isN(v) || v <= 0 ? '-' : `${v >= 100 ? rd(v) : v.toFixed(1)} tok/s`);
  const fmtUsd = (v) => (!isN(v) || v < 0 ? '-' : v < 0.01 && v > 0 ? '<$0.01' : `$${v.toFixed(2)}`);
  const isZh = (lk) => lk === 'zh-CN' || lk === 'zh-TW';
  const fmtSec = (s, lk) => (!isN(s) || s < 0 ? '-' : s < 1 ? `${rd(s * 1000)}ms` : isZh(lk) ? `${s < 10 ? s.toFixed(1) : rd(s)}秒` : `${s.toFixed(s < 10 ? 2 : 1)}s`);
  const fmtDur = (s, lk) => {
    if (!isN(s) || s <= 0) return '-';
    if (s < 1) return `${rd(s * 1000)}ms`;
    if (s < 60) return isZh(lk) ? `${rd(s)}秒` : `${s.toFixed(1)}s`;
    const m = Math.floor(s / 60), r = rd(s % 60);
    return isZh(lk) ? (r > 0 ? `${m}分${r}秒` : `${m}分`) : (r > 0 ? `${m}m ${r}s` : `${m}m`);
  };
  const qRt = (r) => { const ms = typeof r === 'number' ? (r > 1e11 ? r : r * 1e3) : Date.parse(r || ''); return isN(ms) ? ms : NaN; };
  const fmtCompactReset = (ms, lang) => {
    if (!isN(ms)) return '';
    const dMs = ms - Date.now();
    if (dMs <= 0) return '';
    const totM = mx(1, Math.ceil(dMs / 60000)), d = Math.floor(totM / 1440), h = Math.floor((totM % 1440) / 60), m = totM % 60;
    const lk = normLoc(lang), [dU, hU, mU, suf] = lk === 'zh-CN' ? ['天', '小时', '分', '后'] : lk === 'zh-TW' ? ['天', '小時', '分', '後'] : lk === 'tr' ? ['g', 'sa', 'dk', ''] : ['d', 'h', 'm', ''];
    const sep = lk[0] === 'z' ? '' : ' ';
    return (d > 0 ? (h > 0 ? `${d}${dU}${sep}${h}${hU}` : `${d}${dU}`) : h > 0 ? (m > 0 ? `${h}${hU}${sep}${m}${mU}` : `${h}${hU}`) : `${m}${mU}`) + suf;
  };
  const readWeeklyPace = (w, now = Date.now()) => {
    if (!w || !isN(w.r)) return null;
    const resetMs = qRt(w.t);
    if (!isN(resetMs) || resetMs <= now) return null;
    const DAY = 864e5, WK = 7 * DAY, EARLY = 6 * 36e5, elapsed = cp(now - (resetMs - WK), 0, WK), remMs = mx(0, resetMs - now);
    const n = mx(1, mn(7, Math.floor(elapsed / DAY) + 1)), ef = mx(0, mn(1, remMs / WK)), df = w.r - ef, remDays = remMs / DAY, fd = remMs <= DAY;
    if (w.r >= 1 && elapsed < EARLY) return { n, ef, df, st: 'untouched', db: 0, fd, pd: null, lr: true };
    const st = elapsed < EARLY ? 'early' : df >= 0.05 ? 'surplus' : df <= -0.05 ? 'fast' : 'steady';
    const db = remDays > 0 ? w.r / mx(remDays, 1) : w.r, burn = elapsed >= EARLY ? mx(0, mn(1, 1 - w.r)) / mx(elapsed / DAY, 0.25) : 0;
    const pd = burn > 1e-4 ? w.r / burn : null;
    return { n, ef, df, st, db, fd, pd, lr: pd == null ? true : pd >= remDays };
  };
  const mkH = (E) => {
    const D = (c, k, a) => E('div', { cls: c, ...a }, k), T = (c, text, a) => E('span', { cls: c, text, ...a });
    return { D, T, kv: (p, k, v, w) => p.appendChild(D('pt-kv', [T('', k), E('strong', { text: v, 'data-w': w || null })])) };
  };
  const CAT_COL = { msg: '#2563eb', sys: '#ea580c', stool: '#0d9488', skill: '#78716c', rule: '#94a3b8', sub: '#6366f1', plug: '#8b5cf6', mcp: '#64748b' };
  const cR = (u, m, sp) => {
    const t = cp(+u || 0, 0, 1);
    if (!t) return [];
    const s = mn(t * 0.34, cp(14e3 / (m > 0 ? m : 512e3), 0.02, 0.12)), r = t - s, ms = +sp?.modelSeconds || 0, ws = +sp?.toolSeconds || 0;
    const tl = r * (ms + ws > 0.05 ? cp(ws / (ms + ws), 0.16, 0.42) : 0.24), bm = m || 512e3;
    return [['msg', r - tl], ['sys', s], ['stool', tl]].map(([k, f]) => ({ k, tokens: rd(f * bm), pct: f * 100 }));
  };
  const bez = (ps, xk, yk) => {
    let d = `M${ps[0][xk].toFixed(1)},${ps[0][yk].toFixed(1)}`;
    for (let i = 0; i < ps.length - 1; i++) { const a = ps[i], b = ps[i + 1], cx = ((a[xk] + b[xk]) / 2).toFixed(1); d += ` C${cx},${a[yk].toFixed(1)} ${cx},${b[yk].toFixed(1)} ${b[xk].toFixed(1)},${b[yk].toFixed(1)}`; }
    return d;
  };
  const chevSvg = (S) => S('svg', { width: 12, height: 12, viewBox: '0 0 12 12', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.75, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [S('path', { d: 'M4.25 2.5L7.75 6L4.25 9.5' })]);
  const robotSvg = (S) => S('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' }, [S('rect', { x: 5, y: 7, width: 14, height: 12, rx: 3 }), S('path', { d: 'M12 7V4M9 4h6M2 12h3M19 12h3' }), S('circle', { cx: 9.5, cy: 12.5, r: 1, fill: 'currentColor', stroke: 'none' }), S('circle', { cx: 14.5, cy: 12.5, r: 1, fill: 'currentColor', stroke: 'none' }), S('path', { d: 'M9 16h6' })]);
  const subHdr = (D, T, S, lb, cnt, tid) => D('sub-hd', [robotSvg(S), T('', lb), cnt > 0 ? T('cnt', String(cnt)) : null], tid ? { 'data-testid': tid } : null);
  const shortSubModel = (m) => {
    const raw = String(m || '').replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
    if (!raw) return '';
    const g4 = raw.match(/^gemini[\s-]+(?:4[\s-]+)?(neon|carbon|argon|hydrogen|helium)\b/i);
    if (g4) return g4[1][0].toUpperCase() + g4[1].slice(1).toLowerCase();
    return raw.replace(/^Gemini\s+/i, '').slice(0, 18);
  };
  const shortGrpName = (g) => {
    const n = String(g?.displayName || g?.name || g?.id || '');
    return /argon/i.test(n) ? 'Argon' : /claude|gpt|openai|\b3p\b/i.test(n) ? 'Claude / GPT' : /gemini|google/i.test(n) ? 'Gemini' : (n || 'Quota');
  };

  function paintContextPopover(pop, d, tr, h) {
    const { E, S, clr, on, sa, inst, toneColor, runCompact, repaint, loadCatDetails } = h, { D, T } = mkH(E);
    clr(pop);
    const dm = d.mm && d.rm ? `${d.sm && d.sm !== d.rm ? `${d.sm} -> ` : ''}${d.rm}` : d.md;
    const hr = d.cm > 0 ? T('bdg', `${tr.compN} ${d.cm}x`) : (dm ? T('bdg', (d.mm ? '\u26a1 ' : '') + dm, { 'data-mm': d.mm ? '1' : '0' }) : null);
    pop.appendChild(D('hd', [T('hdt', tr.ctxH), hr]));
    const pv = d.uf != null ? `${(d.uf * 100).toFixed(1)}%` : null;
    pop.appendChild(D('hv', [E('strong', { text: pv ? `${tr.used} ${pv}` : fmtTok(d.uT), style: toneColor('ctx', d.pc) ? { color: toneColor('ctx', d.pc) } : null }), T('', d.mT ? `${fmtTok(d.uT)} / ${fmtTok(d.mT)}` : fmtTok(d.uT))]));
    const cats = Array.isArray(d.cats) && d.cats.length ? d.cats : cR(d.uf, d.mT, d.sp), segs = [], rows = [];
    const anyHasKids = cats.some((c) => Array.isArray(c.children) && c.children.length > 0);
    const LAZY_CATS = new Set(['msg', 'sys', 'stool', 'skill', 'rule', 'sub', 'plug', 'mcp']);
    const expSet = inst?.expCats instanceof Set ? inst.expCats : null;
    const hov = (idx) => { [segs, rows].forEach((a) => a.forEach((n, i) => { sa(n, 'data-act', idx === i ? '1' : '0'); sa(n, 'data-dim', idx >= 0 && idx !== i ? '1' : '0'); })); };
    const bar = D('sbar', null, { role: d.pc == null ? 'img' : 'meter', 'aria-label': tr.ctxH }), list = D('rows');
    const addR = (sc, bg, lb, tok, pc, tid, kids, catKey) => {
      const hasK = Array.isArray(kids) && kids.length > 0;
      const isLazy = !hasK && !anyHasKids && !d.catChecked && LAZY_CATS.has(catKey) && typeof loadCatDetails === 'function';
      const canExp = hasK || isLazy;
      const isExp = canExp && expSet ? expSet.has(tid) : false;
      const lblNode = canExp
        ? E('span', { cls: 'rl' }, [E('i', { cls: sc, style: bg ? { background: bg } : null }), T('', lb), E('span', { cls: 'chv', 'aria-hidden': 'true' }, [chevSvg(S)])])
        : E('span', { cls: 'rl' }, [E('i', { cls: sc, style: bg ? { background: bg } : null }), T('', lb)]);
      const r = E(canExp ? 'button' : 'div', { cls: canExp ? 'rw rw-exp' : 'rw', ...(canExp ? { type: 'button', 'aria-expanded': isExp ? 'true' : 'false' } : null), ...(tid ? { 'data-testid': tid } : null) }, [lblNode, E('span', { cls: 'rr' }, [T('tk', tok), E('small', { cls: 'pcc', text: `${pc.toFixed(1)}%` })])]);
      if (canExp) on(r, 'click', (e) => {
        e?.stopPropagation?.();
        if (hasK) { if (expSet) { expSet.has(tid) ? expSet.delete(tid) : expSet.add(tid); repaint?.(); } }
        else if (isLazy) { if (isExp && expSet) { expSet.delete(tid); repaint?.(); } else loadCatDetails(catKey); }
      });
      list.appendChild(r);
      if (isExp && hasK) {
        const kBox = D('ctx-kids', null, { 'data-testid': `${tid}-kids` });
        for (const ch of kids) {
          kBox.appendChild(D('ctx-kid', [E('span', { cls: 'rl', title: ch.label }, [T('', ch.label)]), E('span', { cls: 'rr' }, [T('tk', fmtTok(ch.tokens)), E('small', { cls: 'pcc', text: `${(ch.pct || 0).toFixed(1)}%` })])]));
        }
        list.appendChild(kBox);
      } else if (isExp && inst?.catLoading === catKey) {
        list.appendChild(D('ctx-kids', [D('ctx-kid', [T('', tr.loading)])], { 'data-testid': `${tid}-loading` }));
      }
      return r;
    };
    cats.forEach((c, i) => {
      const col = CAT_COL[c.k] || '#94a3b8', wp = cp(c.pct || 0, 0, 100), s = E('i', { cls: 'sg', style: { width: `${wp > 0 ? mx(0.4, wp).toFixed(1) : '0'}%`, background: col } });
      const rawKids = Array.isArray(c.children) ? c.children.filter((ch) => ch && ch.label && ch.tokens > 0) : [];
      const pNorm = String(c.label || tr[c.k] || c.k).trim().toLowerCase();
      const kids = rawKids.length === 1 && String(rawKids[0].label).trim().toLowerCase() === pNorm ? [] : rawKids;
      const r = addR('pt-sw', col, tr[c.k] || c.k, fmtTok(c.tokens), wp, `milet-pt-ctx-row-${c.k}`, kids, c.k);
      [s, r].forEach((n) => { on(n, 'pointerenter', () => hov(i)); on(n, 'pointerleave', () => hov(-1)); });
      segs.push(s); rows.push(r); bar.appendChild(s);
    });
    addR('pt-sw swf', '', tr.free, d.mT && d.uT != null ? fmtTok(mx(0, d.mT - d.uT)) : '-', cp((1 - (d.uf || 0)) * 100, 0, 100), 'milet-pt-ctx-row-free', null, 'free');
    pop.appendChild(bar); pop.appendChild(list);
    const scR = isN(d.sC) ? d.sC : null, scN = isN(d.sN) ? d.sN : null, scTot = (scR || 0) + (scN || 0);
    if (scTot > 0 && !(d.postCmp && d.uT > 0 && scTot > d.uT * 1.5)) {
      const cP = cp((scR || 0) / scTot * 100, 0, 100), nP = mx(0, 100 - cP);
      pop.appendChild(D('dv'));
      pop.appendChild(D('cbar', [cP > 0 ? E('i', { style: { width: `${cP.toFixed(1)}%`, background: 'var(--ac)' } }) : null, nP > 0 ? E('i', { style: { width: `${nP.toFixed(1)}%`, background: 'var(--wn)' } }) : null], { 'data-testid': 'milet-pt-step-cache-bar' }));
      for (const [bg, lb, tok, pc] of [['var(--ac)', tr.cReuse, scR, cP], ['var(--wn)', tr.cNew, scN, nP]]) pop.appendChild(D('rw', [E('span', { cls: 'rl' }, [E('i', { cls: 'dt', style: { background: bg } }), T('', lb)]), E('span', { cls: 'rr' }, [T('tk', fmtTok(tok)), E('small', { cls: 'pcc', text: `${pc.toFixed(1)}%` })])]));
    } else if ((d.lc ?? d.ac) != null) {
      const cp0 = cp((d.lc ?? d.ac) * 100, 0, 100);
      pop.appendChild(D('dv')); pop.appendChild(D('pt-kv', [T('', tr.cHit), E('strong', { text: `${cp0.toFixed(1)}%`, 'data-w': d.cw || null })])); pop.appendChild(D('cbar', [E('i', { style: { width: `${cp0.toFixed(1)}%`, background: 'var(--ac)' } })]));
    }
    if (Array.isArray(d.mods) && d.mods.length > 1) {
      pop.appendChild(D('dv'));
      const box = D('sec', [T('hdt', tr.orchH)], { 'data-testid': 'milet-pt-orch-ctx' });
      for (const m of d.mods) {
        const bp = cp(m.usedPct || 0, 0, 100), bc = bp >= 95 ? 'var(--er)' : bp >= 80 ? 'var(--wn)' : m.isCurrent ? 'var(--ac)' : 'color-mix(in srgb,var(--ac) 60%,transparent)';
        box.appendChild(D('mi', [
          D('mr', [E('span', { cls: 'rl' }, [E('i', { cls: 'dt2', style: m.isCurrent ? { background: 'var(--ac)', width: '7px', height: '7px' } : { border: '1.5px solid var(--mu)', width: '7px', height: '7px', boxSizing: 'border-box' } }), m.role ? T('pill-sq', m.role === 'planner' ? tr.plan : tr.exec) : null, T('', m.name, { style: { fontWeight: m.isCurrent ? '600' : '400' } }), m.isCurrent ? T('pill-sq p-ac', tr.cur) : null, m.compactions > 0 ? T('pill', String(m.compactions)) : null]), E('strong', { text: m.usedPct != null ? `${m.usedPct.toFixed(1)}%` : '-' })]),
          D('mb', [D('tr', [D('fi', null, { style: { width: `${bp}%`, background: bc } })]), T('tk', m.maxTokens ? `${fmtTok(m.usedTokens)} / ${fmtTok(m.maxTokens)}` : fmtTok(m.usedTokens))]),
        ], m.fullName || m.name ? { title: m.fullName || m.name } : null));
      }
      pop.appendChild(box);
    }
    if ((Array.isArray(d.subs) && d.subs.length) || d.sb > 0) {
      pop.appendChild(D('dv'));
      const subOpen = Boolean(inst?.subOpen);
      const tgl = E('button', { type: 'button', cls: 'sub-tgl', 'aria-expanded': subOpen ? 'true' : 'false', 'data-testid': 'milet-pt-sub-toggle' }, [T('', subOpen ? tr.hideDet : tr.viewDet), E('span', { cls: 'chv', 'aria-hidden': 'true' }, [chevSvg(S)])]);
      on(tgl, 'click', (e) => {
        e?.stopPropagation?.();
        if (inst) {
          inst.subOpen = !inst.subOpen;
          if (inst.subOpen && !d.subs?.length && d.sb > 0) try { h.win?.__agPrismTelemetry?.refresh?.({ poll: true }); } catch {}
        }
        repaint?.();
      });
      const box = D('sec', [D('sub-hd-row', [subHdr(D, T, S, tr.subCtx, d.subs?.length || d.sb, 'milet-pt-sub-ctx-hdr'), tgl])], { 'data-testid': 'milet-pt-sub-ctx' });
      if (subOpen) {
        const sList = D('sub-list', null, { 'data-testid': 'milet-pt-sub-list' });
        let scTm = 0;
        on(sList, 'scroll', () => { sa(sList, 'data-scrolling', '1'); if (scTm) clearTimeout(scTm); scTm = setTimeout(() => { scTm = 0; sa(sList, 'data-scrolling', '0'); }, 700); }, { passive: true });
        for (const s of (d.subs || [])) {
          const bp = cp(s.usedPct || 0, 0, 100), bc = bp >= 95 ? 'var(--er)' : bp >= 80 ? 'var(--wn)' : 'var(--ac)', dc = s.status === 'running' ? 'var(--ac)' : 'var(--ok)';
          const smName = shortSubModel(s.model), rt = s.routingBadge || (/tiered/i.test(String(s.model || '')) ? 'tiered' : '');
          const mPill = smName ? E('span', { cls: 'pill-sq' }, [T('', smName), rt ? T('sub-rt', rt) : null]) : null;
          const metaNodes = [
            s.totalTokens > 0 ? T('', `${tr.totS} ${fmtTok(s.totalTokens)}`) : null,
            s.cacheRate != null ? T('', `${tr.cacS} ${s.cacheRate}%`) : null,
            s.tps != null ? T('', fmtTps(s.tps)) : null,
            s.costUsd > 0 ? T('', fmtUsd(s.costUsd)) : null,
          ].filter(Boolean);
          sList.appendChild(E('button', { type: 'button', cls: 'sub-btn', 'data-testid': `milet-pt-sub-ctx-item-${s.id}`, title: `${s.title || s.id}${s.model ? ` (${s.model})` : ''}` }, [
            D('mr', [E('span', { cls: 'rl' }, [E('i', { cls: 'dt2', style: { background: dc } }), E('span', { text: s.title || s.id.slice(0, 8), style: { fontWeight: '600' } }), mPill, s.compactions > 0 ? T('pill', String(s.compactions)) : null]), E('strong', { text: s.usedPct != null ? `${s.usedPct.toFixed(1)}%` : '-' })]),
            D('mb', [D('tr', [D('fi', null, { style: { width: `${bp}%`, background: bc } })]), T('tk', s.maxTokens ? `${fmtTok(s.usedTokens)} / ${fmtTok(s.maxTokens)}` : fmtTok(s.usedTokens))]),
            metaNodes.length ? D('sub-meta', metaNodes) : null,
          ]));
        }
        box.appendChild(sList);
        if (!d.subs?.length && d.sT > 0) box.appendChild(D('pt-kv', [T('', `${tr.sub} (${d.sb})`), E('strong', { text: fmtTok(d.sT) })]));
      }
      pop.appendChild(box);
    }
    if (d.uf != null && d.uf >= 0.75) {
      pop.appendChild(D('dv'));
      const cb = E('button', { type: 'button', cls: 'bsm', text: `${tr.cmp} /compact`, 'data-testid': 'milet-pt-compact-btn' });
      on(cb, 'click', (e) => { e?.stopPropagation?.(); runCompact(); });
      pop.appendChild(cb);
    }
  }

  function paintStatsPopover(pop, d, tr, h) {
    const { E, S, clr, on, sa, inst, lang } = h, { D, T, kv } = mkH(E), lk = normLoc(lang);
    clr(pop);
    pop.appendChild(D('hd', [T('hdt', tr.stH)]));
    kv(pop, tr.rndSt, `${d.rn || 0} / ${d.sn || 0}`);
    if (d.rm || d.md) kv(pop, tr.aMod, d.rm || d.md, d.mm ? 1 : 0);
    kv(pop, tr.tot, d.tT != null ? fmtTok(d.tT) : '-');
    if (d.cost != null) pop.appendChild(D('pt-kv', [T('', tr.cost), E('strong', { text: fmtUsd(d.cost) })], { 'data-testid': 'milet-pt-cost-row' }));
    kv(pop, tr.avgS, fmtTps(d.aP)); kv(pop, tr.pkS, fmtTps(d.pk)); kv(pop, tr.latS, fmtTps(d.lP));
    const ss = d.sr || [];
    if (ss.length >= 2) {
      const vals = ss.map((x) => x.v), hasC = ss.some((x) => isN(x.cr));
      const avg = d.aP ?? (vals.reduce((s, v) => s + v, 0) / vals.length), W = 244, H = 52, pX = 4, pT = 6, pB = 4;
      const hi = mx(...vals, avg, 1) * 1.08, lo = mx(0, mn(...vals, avg) * 0.72), sp = mx(1, hi - lo);
      const pts = ss.map((s, i) => { const x = pX + (i / (ss.length - 1)) * (W - pX * 2); return { ...s, x, y: H - pB - ((s.v - lo) / sp) * (H - pT - pB), cy: isN(s.cr) ? H - pB - (cp(s.cr, 0, 100) / 100) * (H - pT - pB) : null }; });
      const lD = bez(pts, 'x', 'y'), aY = H - pB - ((avg - lo) / sp) * (H - pT - pB), ls = pts[pts.length - 1], cPts = pts.filter((p) => p.cy != null);
      const tEl = T('', hasC ? tr.spC : tr.spT), detL = D('sp-dl', [ls.out > 0 ? T('', `${tr.out} ${fmtTok(ls.out)}`) : null, ls.ttft != null ? T('', `TTFT ${fmtSec(ls.ttft, lk)}`) : null]);
      const kids = [
        S('defs', null, [S('linearGradient', { id: 'milet-pt-sg', x1: '0', y1: '0', x2: '0', y2: '1' }, [S('stop', { offset: '0%', 'stop-color': 'var(--ac)', 'stop-opacity': 0.28 }), S('stop', { offset: '100%', 'stop-color': 'var(--ac)', 'stop-opacity': 0 })])]),
        S('line', { x1: pX, y1: aY.toFixed(1), x2: W - pX, y2: aY.toFixed(1), stroke: 'var(--mu)', 'stroke-dasharray': '3 3', 'stroke-opacity': 0.55, 'stroke-width': 1 }),
        S('path', { d: `${lD} L${ls.x.toFixed(1)},${H - 1} L${pts[0].x.toFixed(1)},${H - 1} Z`, fill: 'url(#milet-pt-sg)' }),
        S('path', { d: lD, fill: 'none', stroke: 'var(--ac)', 'stroke-width': 1.8, 'stroke-linecap': 'round' }),
        hasC && cPts.length >= 2 ? S('path', { d: bez(cPts, 'x', 'cy'), fill: 'none', stroke: 'var(--ok)', 'stroke-width': 1.5, 'stroke-linecap': 'round', 'data-testid': 'milet-pt-cache-line' }) : null,
        S('circle', { cx: ls.x.toFixed(1), cy: ls.y.toFixed(1), r: 3.5, fill: 'var(--ac)', opacity: 0.28 }),
        S('circle', { cx: ls.x.toFixed(1), cy: ls.y.toFixed(1), r: 2.2, fill: 'var(--ac)' }),
        hasC && ls.cy != null ? S('circle', { cx: ls.x.toFixed(1), cy: ls.cy.toFixed(1), r: 2.2, fill: 'var(--ok)' }) : null,
      ];
      const svg = S('svg', { viewBox: `0 0 ${W} ${H}`, width: '100%', height: H, 'data-testid': 'milet-pt-sparkline', 'aria-hidden': 'true', style: 'cursor:crosshair' }, kids);
      const setDet = (p) => { clr(detL); if (p.out > 0) detL.appendChild(T('', `${tr.out} ${fmtTok(p.out)}`)); if (p.ttft != null) detL.appendChild(T('', `TTFT ${fmtSec(p.ttft, lk)}`)); };
      on(svg, 'pointermove', (ev) => { const r = svg.getBoundingClientRect?.(); if (!r?.width) return; const rx = cp(((ev.clientX || 0) - r.left) / r.width, 0, 1) * W; let b = 0, bd = 1e9; for (let i = 0; i < pts.length; i++) { const dist = ab(pts[i].x - rx); if (dist < bd) { bd = dist; b = i; } } const p = pts[b]; tEl.textContent = `#${b + 1} ${fmtTps(p.v)}${isN(p.cr) ? ` · ${p.cr}%` : ''}`; setDet(p); });
      on(svg, 'pointerleave', () => { tEl.textContent = hasC ? tr.spC : tr.spT; setDet(ls); });
      pop.appendChild(D('spc', [
        D('sph', [tEl, T('', `${tr.nearP} ${ss.length} ${tr.nearS} ${fmtTps(avg)}`)]),
        svg,
        hasC ? D('lgd', [E('span', { cls: 'rl' }, [E('i', { cls: 'ln', style: { background: 'var(--ac)' } }), T('', tr.spV)]), E('span', { cls: 'rl' }, [E('i', { cls: 'ln', style: { background: 'var(--ok)' } }), T('', tr.spH)])]) : null,
        D('sp-det', [detL, T('sp-tag', tr.strm)]),
      ]));
    }
    const cPct = d.ac ?? d.lc;
    kv(pop, tr.cHit, cPct != null ? `${(cPct * 100).toFixed(1)}%` : '-', d.cw);
    const mo = !!inst.moreOpen, mb = D('mbd', null, { hidden: !mo, 'data-testid': 'milet-pt-more-stats' });
    kv(mb, tr.inp, fmtTok(d.ut ?? d.it)); kv(mb, tr.cRead, fmtTok(d.ct)); kv(mb, tr.out, fmtTok(d.ot));
    kv(mb, tr.think, d.th > 0 && d.ot > 0 ? `${fmtTok(d.th)} (${mn(100, rd(d.th / d.ot * 100))}%)` : fmtTok(d.th));
    kv(mb, tr.reqs, isN(d.rq) ? String(d.rq) : '-');
    if (d.tc != null) kv(mb, tr.tools, String(d.tc));
    const mBtn = E('button', { type: 'button', cls: 'mbtn', 'aria-expanded': mo ? 'true' : 'false', 'data-testid': 'milet-pt-more-toggle' }, [T('', tr.more), E('span', { cls: 'chv' }, [chevSvg(S)])]);
    on(mBtn, 'click', (e) => { e?.stopPropagation?.(); inst.moreOpen = !inst.moreOpen; mb.hidden = !inst.moreOpen; sa(mBtn, 'aria-expanded', inst.moreOpen ? 'true' : 'false'); });
    pop.appendChild(mBtn); pop.appendChild(mb); pop.appendChild(D('dv'));
    kv(pop, tr.mTime, fmtDur(d.ms, lk)); kv(pop, tr.tTime, fmtDur(d.ts, lk)); kv(pop, tr.ttft, fmtSec(d.aF ?? d.tt, lk));
    if (d.sb > 0) {
      pop.appendChild(D('dv'));
      const box = D('sec', [subHdr(D, T, S, tr.subH, d.sb, 'milet-pt-sub-rollup-hdr')], { 'data-testid': 'milet-pt-sub-rollup' });
      const sReqs = (d.subs || []).reduce((a, x) => a + (x.requests || 0), 0), sTools = (d.subs || []).reduce((a, x) => a + (x.toolCalls || 0), 0);
      const sCost = (d.subs || []).reduce((a, x) => a + (isN(x.costUsd) ? x.costUsd : 0), 0), hasSC = (d.subs || []).some((x) => isN(x.costUsd));
      kv(box, tr.subT, d.sT > 0 ? fmtTok(d.sT) : '-');
      kv(box, tr.combT, d.tT != null ? fmtTok(d.tT + (d.sT || 0)) : '-');
      if (sReqs || sTools) kv(box, tr.rqTl, `${sReqs} / ${sTools}`);
      if (d.sCh != null) kv(box, tr.subCh, `${(d.sCh * 100).toFixed(1)}%`);
      if (hasSC) kv(box, tr.subCs, fmtUsd(sCost));
      if (hasSC && d.cost != null) kv(box, tr.combCs, fmtUsd(d.cost + sCost));
      pop.appendChild(box);
    }
  }

  function paintQuotaPopover(pop, d, tr, h) {
    const { E, S, clr, on, win, qWin, lang } = h, { D, T } = mkH(E);
    clr(pop);
    const rb = E('button', { type: 'button', cls: 'ib', title: tr.ref, 'aria-label': tr.ref, 'data-testid': 'milet-pt-quota-refresh' }, [
      S('svg', { width: 13, height: 13, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, [S('path', { d: 'M21 12a9 9 0 1 1-2.64-6.36' }), S('path', { d: 'M21 3v6h-6' })]),
    ]);
    on(rb, 'click', (e) => { e?.stopPropagation?.(); try { win?.__agPrismTelemetry?.refresh?.({ force: true }); } catch {} });
    pop.appendChild(D('hd', [T('hdt', tr.qtH), rb]));
    let rendered = 0;
    for (const grp of d.gs) {
      const w5 = qWin(grp?.windows?.['5h'] || grp?.fiveHour, d.sk), wW = qWin(grp?.windows?.weekly || grp?.weekly, d.sk);
      if (!w5 && !wW) continue;
      rendered++;
      const isCur = grp === d.ag;
      const bx = D('qg', [D('qgh', [E('i', { cls: 'dt2', style: { background: isCur ? 'var(--ac)' : 'color-mix(in srgb,var(--mu) 45%,transparent)' } }), T('', shortGrpName(grp), { style: { fontWeight: '600' } })])], { 'data-active': isCur ? '1' : '0' });
      for (const [isWk, lb, w] of [[0, tr.w5, w5], [1, tr.wW, wW]]) {
        if (!w) continue;
        const p = rd(w.r * 100), rt = fmtCompactReset(qRt(w.t), lang);
        const pCol = p < 10 ? 'var(--er)' : p < 25 ? 'var(--wn)' : (isCur ? 'var(--fg)' : 'color-mix(in srgb,var(--fg) 84%,transparent)');
        const bCol = p < 10 ? 'var(--er)' : p < 25 ? 'var(--wn)' : (isCur ? 'var(--ac)' : 'color-mix(in srgb,var(--ac) 52%,var(--mu))');
        const pace = isWk ? readWeeklyPace(w) : null, ap = pace && pace.st !== 'untouched' ? pace : null;
        const tick = ap ? cp(ap.ef * 100, 2, 98).toFixed(2) : null, dp = ap ? rd(ab(ap.df) * 100) : 0, daily = ap ? ap.db * 100 : 0;
        bx.appendChild(D('qr', [
          D('qm', [T('', lb), E('span', { cls: 'qmr' }, [rt ? T('qrs', rt) : null, E('strong', { text: `${p}%`, style: { color: pCol } })])]),
          D('qtr', [p > 0 ? D('qf', null, { style: { width: `${p}%`, minWidth: '4px', background: bCol } }) : null, tick ? T('qtk', '', { 'data-testid': 'milet-pt-pace-tick', style: { left: `${tick}%` } }) : null], { style: { overflow: tick ? 'visible' : 'hidden' } }),
          ap ? D('pc2', [
            D('pr', [T('', `${tr.dayN} ${ap.n} / 7`), E('strong', { text: ap.st === 'early' ? tr.cySt : ap.st === 'surplus' ? `${tr.surp} +${dp}%` : ap.st === 'fast' ? `${tr.fast} ${dp}%` : tr.stdy, style: { color: ap.st === 'surplus' ? 'var(--ok)' : ap.st === 'fast' ? 'var(--wn)' : 'var(--mu)' } })]),
            ap.st !== 'early' ? D('pr', [T('', ap.fd ? `${tr.finD} ${p}%` : `${tr.dBud} ${daily > 0 && daily < 1 ? '<1' : rd(daily)}%`), ap.pd != null ? T('', ap.lr ? tr.lastR : `${tr.estD} ${ap.pd.toFixed(1)}d`) : null]) : null,
          ], { 'data-testid': 'milet-pt-pace-info' }) : null,
        ]));
      }
      pop.appendChild(bx);
    }
    if (!rendered) pop.appendChild(D('qg mu', null, { text: tr.noQ }));
    if (d.ak) pop.appendChild(D('ft', null, { text: tr.ak }));
  }

  const SCROLL_CSS = '.pp,.sub-list{scrollbar-width:thin;scrollbar-color:transparent transparent}.pp:hover,.pp[data-scrolling="1"],.sub-list:hover,.sub-list[data-scrolling="1"]{scrollbar-color:color-mix(in srgb,var(--fg) 26%,transparent) transparent}.pp::-webkit-scrollbar,.sub-list::-webkit-scrollbar{width:5px;height:5px}.pp::-webkit-scrollbar-button,.sub-list::-webkit-scrollbar-button{display:none;width:0;height:0}.pp::-webkit-scrollbar-track,.sub-list::-webkit-scrollbar-track{background:transparent}.pp::-webkit-scrollbar-thumb,.sub-list::-webkit-scrollbar-thumb{background:transparent;border-radius:999px}.pp:hover::-webkit-scrollbar-thumb,.pp[data-scrolling="1"]::-webkit-scrollbar-thumb,.sub-list:hover::-webkit-scrollbar-thumb,.sub-list[data-scrolling="1"]::-webkit-scrollbar-thumb{background:color-mix(in srgb,var(--fg) 26%,transparent)}.pp:hover::-webkit-scrollbar-thumb:hover,.sub-list:hover::-webkit-scrollbar-thumb:hover{background:color-mix(in srgb,var(--fg) 42%,transparent)}';
  const api = { SCROLL_CSS, dictOf, fmtTok, fmtTps, fmtSec, fmtDur, fmtUsd, fmtCompactReset, readWeeklyPace, qRt, paintContextPopover, paintStatsPopover, paintQuotaPopover };
  G.__agPrismPtStatusPopovers = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismPtStatusPopovers = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
