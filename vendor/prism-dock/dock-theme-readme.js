// Obsidian Prism Dock -- On-Demand Theme README Highlights Card & 11-Locale Copy
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;
  const S = String, A = Array.isArray;
  const DEFAULT_BOREALIS_REPO = 'https://github.com/RMvdesi/prism-borealis-console';
  const SAFE_REPO_RE = /^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/.*)?$/;

  const sanitizeRepoUrl = (raw, fallback = '') => {
    const u = S(raw || '').trim();
    if (SAFE_REPO_RE.test(u)) return u;
    return SAFE_REPO_RE.test(fallback) ? fallback : '';
  };

  const KEYS = 'readmeTitle|signedBadge|repoBtn|brLead|brH1|brH2|brH3|brH4'.split('|');
  const ROWS = {
    'zh-CN': '主题简介|官方主题|GitHub 仓库|面向 Antigravity 打造的温润陶瓷画室体系与 3D 极光灵球官方主题。|四季陶瓷画室::陶土暖阳、清透净瓷、丁香薄荷、深海夜，深浅双极柔和分层，告别生硬边框。|3D 极光灵球::磨砂玻璃质感流体灵球与细腻交互，静置自动休眠零耗电。|光学可变排印::Google Sans Flex 排印与轻柔弹簧控件，长时间阅读舒适耐看。|轻柔陶瓷声学::可选清脆陶瓷微音效，原生兼容 Antigravity 并自动识别独立版主题。',
    'zh-TW': '主題簡介|官方主題|GitHub 倉庫|專為 Antigravity 打造的溫潤陶瓷畫室體系與 3D 極光靈球官方主題。|四季陶瓷畫室::陶土暖陽、清透淨瓷、丁香薄荷、深海夜，深淺雙極柔和分層，告別生硬邊框。|3D 極光靈球::磨砂玻璃質感流體靈球與細膩互動，靜置自動休眠零耗電。|光學可變排印::Google Sans Flex 排印與輕柔彈簧控制項，長時間閱讀舒適耐看。|輕柔陶瓷聲學::可選清脆陶瓷微音效，原生相容 Antigravity 並自動辨識獨立版主題。',
    en: 'Theme Overview|Official Theme|GitHub Repository|Warm tactile ceramic studio palette and living 3D Aurora Orb crafted for Antigravity.|Seasonal Ceramic Studios::Terracotta, Porcelain, Lilac Mint and Deep Night across light & dark soft elevation.|Living 3D Aurora Orb::Frosted glass aurora sphere with responsive tactile motion and zero-idle sleep.|Optical Typography::Google Sans Flex editorial typography with spring-damped controls for long-form comfort.|Ceramic Acoustics::Optional soft ceramic chimes, native Antigravity fit & automatic standalone detection.',
    ja: 'テーマ概要|公式テーマ|GitHub リポジトリ|Antigravity 向けの温かなセラミック空間と 3D オーロラオーブ公式テーマ。|四季のセラミック空間::テラコッタ、磁器、ライラックミント、深海夜の明暗 8 種を柔らかな階層で表現。|3D オーロラオーブ::すりガラス質感の流体オーブと省電力の待機休止設計。|快適な可変書体::Google Sans Flex と自然なスプリング操作で長時間の作業も快適。|繊細なセラミック音響::軽やかな陶器サウンドに対応し、独立版テーマも自動で認識。',
    ko: '테마 소개|공식 테마|GitHub 저장소|Antigravity를 위한 따뜻한 세라믹 스튜디오와 3D 오로라 오브 공식 테마.|사계절 세라믹 스튜디오::테라코타, 포슬린, 라일락 민트, 딥 나이트의 밝음·어두움 8종 레이어.|3D 오로라 오브::서리 유리 질감의 입체 유체 오브와 절전 자동 휴면.|편안한 광학 타이포::Google Sans Flex 서체와 부드러운 탄성 컨트롤로 눈이 편안한 화면.|세라믹 사운드::선택형 세라믹 효과음과 Antigravity 호환 및 독립판 자동 인식.',
    es: 'Resumen del tema|Tema oficial|Repositorio GitHub|Estudio cerámico cálido y orbe aurora 3D diseñado para Antigravity.|Estudios cerámicos::Terracotta, Porcelain, Lilac Mint y Deep Night en modo claro y oscuro sin bordes duros.|Orbe aurora 3D::Esfera de cristal esmerilado con movimiento fluido y reposo automático de consumo cero.|Tipografía óptica::Google Sans Flex y controles suaves pensados para leer durante horas sin fatiga.|Acústica cerámica::Tonos cerámicos opcionales, ajuste nativo en Antigravity y detección automática.',
    fr: 'Présentation du thème|Thème officiel|Dépôt GitHub|Atelier céramique chaleureux et orbe aurore 3D conçu pour Antigravity.|Ateliers céramiques::Terracotta, Porcelain, Lilac Mint et Deep Night en clair et sombre tout en douceur.|Orbe aurore 3D::Sphère en verre dépoli fluide avec mise en veille automatique sans consommation.|Typographie optique::Google Sans Flex et contrôles souples pensés pour le confort de lecture prolongé.|Acoustique céramique::Sons céramiques optionnels, intégration native Antigravity et mode autonome détecté.',
    de: 'Theme-Überblick|Offizielles Theme|GitHub-Repository|Warmes Keramik-Designstudio und lebendiger 3D-Polarlicht-Orb für Antigravity.|Keramik-Studios::Terracotta, Porcelain, Lilac Mint und Deep Night in sanften hellen und dunklen Ebenen.|Lebendiger 3D-Orb::Mattierte Glaskugel mit geschmeidiger Bewegung und stromsparendem Ruhezustand.|Optische Typografie::Google Sans Flex mit sanft federnden Elementen für ermüdungsfreies Lesen.|Keramik-Akustik::Optionale feine Keramik-Klänge, native Antigravity-Passung & automatische Erkennung.',
    tr: 'Tema Özeti|Resmi Tema|GitHub Deposu|Antigravity için sıcak seramik tasarım stüdyosu ve 3D Aurora Küresi.|Seramik Stüdyolar::Açık ve koyu katmanlarda Terracotta, Porcelain, Lilac Mint ve Deep Night uyumu.|3D Aurora Küresi::Buzlu cam akışkan küre, akıcı etkileşim ve boşta sıfır tüketimli uyku.|Optik Tipografi::Google Sans Flex yazı tipi ve yumuşak kontrollerle uzun saatler göz yormayan konfor.|Seramik Akustik::İsteğe bağlı hafif seramik sesler, doğal Antigravity uyumu ve otomatik algılama.',
    vi: 'Giới thiệu giao diện|Chủ đề chính thức|Kho GitHub|Không gian xưởng gốm ấm áp và quả cầu cực quang 3D dành riêng cho Antigravity.|Xưởng gốm bốn mùa::Terracotta, Porcelain, Lilac Mint và Deep Night sáng tối phân tầng êm dịu.|Quả cầu cực quang 3D::Cầu kính mờ chuyển động mượt mà và tự động nghỉ tiết kiệm năng lượng.|Chữ quang học::Google Sans Flex kết hợp điều khiển đàn hồi nhẹ nhàng giúp đọc lâu không mỏi mắt.|Âm thanh gốm nhẹ::Hiệu ứng âm gốm tùy chọn, tương thích tự nhiên với Antigravity và bản độc lập.',
    'pt-BR': 'Visão geral do tema|Tema oficial|Repositório GitHub|Estúdio cerâmico acolhedor e orbe aurora 3D criado para o Antigravity.|Estúdios cerâmicos::Terracotta, Porcelain, Lilac Mint e Deep Night em camadas suaves claras e escuras.|Orbe aurora 3D::Esfera de vidro fosco fluida com repouso automático sem consumo ocioso.|Tipografia óptica::Google Sans Flex e controles suaves feitos para leitura longa sem cansaço visual.|Acústica cerâmica::Toques cerâmicos opcionais, encaixe nativo no Antigravity e detecção automática.',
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
  const rt = (ctx, key) => {
    const l = normLang(ctx?.state?.lang || ctx?.state?.config?.language);
    return (DICT[l] || DICT.en)[key] || DICT.en[key] || key;
  };

  function renderThemeReadmeCard(el, ctx, opts = {}) {
    const tid = S(opts.themeId || '').trim().toLowerCase();
    const pack = opts.pack || null;
    const isBr = tid === 'borealis';
    const repoUrl = sanitizeRepoUrl(pack?.repoUrl || pack?.repository || pack?.homepage, isBr ? DEFAULT_BOREALIS_REPO : '');
    const repoSlug = repoUrl ? repoUrl.replace(/^https:\/\/github\.com\//i, '').replace(/\/+$/, '') : '';
    const lead = isBr ? rt(ctx, 'brLead') : S(pack?.description || opts.fallbackDesc || '');

    const items = [];
    if (isBr) {
      for (const k of ['brH1', 'brH2', 'brH3', 'brH4']) {
        const parts = rt(ctx, k).split('::');
        if (parts[0]) items.push([parts[0], parts[1] || '']);
      }
    } else if (A(pack?.highlights)) {
      for (const h of pack.highlights.slice(0, 4)) {
        if (typeof h === 'string' && h.trim()) items.push([h.trim(), '']);
        else if (h && typeof h === 'object' && h.title) items.push([S(h.title), S(h.desc || '')]);
      }
    }

    const head = el('div', { class: 'pd-readme-head' },
      el('h4', { class: 'pd-readme-title', text: rt(ctx, 'readmeTitle') }),
      isBr ? el('span', { class: 'micro-badge is-ok', text: rt(ctx, 'signedBadge') }) : null
    );
    const children = [head, lead ? el('p', { class: 'pd-readme-lead', text: lead }) : null];
    if (items.length) {
      children.push(el('ul', { class: 'pd-readme-list' }, ...items.map(([title, desc]) =>
        el('li', { class: 'pd-readme-item' },
          el('span', { class: 'pd-readme-dot', 'aria-hidden': 'true' }),
          el('div', { class: 'pd-readme-copy' },
            el('strong', { class: 'pd-readme-h', text: title }),
            desc ? el('span', { class: 'pd-readme-d', text: desc }) : null
          )
        )
      )));
    }
    if (repoUrl) {
      const link = el('a', {
        class: 'pd-repo-link',
        href: repoUrl,
        target: '_blank',
        rel: 'noopener noreferrer',
        'data-testid': `pd-theme-repo-link-${tid || 'ext'}`,
      },
        el('span', { class: 'pd-repo-label', text: rt(ctx, 'repoBtn') }),
        el('span', { class: 'pd-repo-slug', text: `${repoSlug} \u2197` })
      );
      children.push(el('div', { class: 'pd-readme-foot' }, link));
    }
    return el('section', { class: 'pd-readme-card', 'data-testid': `pd-theme-readme-${tid || 'ext'}` }, ...children);
  }

  const api = Object.freeze({ renderThemeReadmeCard, sanitizeRepoUrl, DEFAULT_BOREALIS_REPO, DICT, rt });
  if (typeof module === 'object' && module.exports) module.exports = api;
  G.__agPrismThemeReadme = api;
  if (typeof window !== 'undefined' && window) window.__agPrismThemeReadme = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
