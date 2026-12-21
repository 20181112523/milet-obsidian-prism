// Obsidian Prism -- Sidebar Machine Label Controller (src/runtime/sidebar-machine-label.js)
// Modes: 'full' (default, 0 B CSS / 0 observer), 'icon' (4-state icons + hover tooltip), 'hide' (hide local only).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const STYLE_ID = 'ag-prism-sb-mach-css';
  const NO_TR = [
    ['translate', 'no'], ['data-no-translate', 'true'], ['data-ag-localization-skip', 'true'],
    ['data-agy-no-translate', 'true'], ['data-antigravity-zh-skip', '1'],
    ['data-ag-no-i18n', '1'], ['data-agi18n-ignore', 'true'], ['data-ag-owned', '1'],
  ];

  const LOCAL_MACHINE_LABELS = new Set([
    'this computer', '此计算机', '这台电脑', '本机', '這台電腦', '這部電腦',
    'このパソコン', 'このコンピュータ', '이 컴퓨터', 'cet ordinateur',
    'dieser computer', 'este ordenador', 'este equipo', 'este computador',
    'этот компьютер', 'máy tính này', 'bu bilgisayar', 'คอมพิวเตอร์เครื่องนี้',
  ]);
  const CLOUD_MACHINE_RE = /^(?:remote|cloud|远程|遠端|リモート|원격|remoto|distant|uzak|từ xa)$/i;

  const isFn = (v) => typeof v === 'function';
  const ga = (e, k) => e?.getAttribute?.(k);
  const sa = (e, k, v) => { if (e?.setAttribute && ga(e, k) !== String(v)) e.setAttribute(k, String(v)); };
  const ra = (e, k) => { if (e?.hasAttribute?.(k)) e.removeAttribute(k); };
  const qa = (e, s) => (isFn(e?.querySelectorAll) ? e.querySelectorAll(s) : []);
  const qs = (e, s) => (isFn(e?.querySelector) ? e.querySelector(s) : null);

  const cleanMachineText = (raw) => String(raw || '').replace(/^[\s·•|/-]+/, '').trim();
  const normMode = (raw) => {
    const s = String(raw || '').trim().toLowerCase();
    return s === 'icon' || s === 'hide' ? s : 'full';
  };

  function isLocalMachineLabel(raw) {
    const clean = cleanMachineText(raw).toLowerCase();
    if (!clean) return false;
    if (LOCAL_MACHINE_LABELS.has(clean)) return true;
    try {
      const hostLocal = String(G.chrome?.i18n?.getMessage?.('7003307161657259458') || '').trim().toLowerCase();
      if (hostLocal && clean === hostLocal) return true;
    } catch {}
    return false;
  }

  function classifyHeaderMachine(hdr, machEl) {
    const locId = String(ga(hdr, 'data-location-id') || '').trim().toLowerCase();
    const projIcon = String(ga(hdr, 'data-project-icon') || '').trim().toLowerCase();
    const clean = cleanMachineText(machEl?.textContent);
    if (locId === 'local' || (!locId && isLocalMachineLabel(clean))) return { kind: 'local', text: clean };
    if (projIcon === 'cloud' || locId.includes('cloud') || locId.includes('remote') || CLOUD_MACHINE_RE.test(clean)) {
      return { kind: 'cloud', text: clean };
    }
    return { kind: 'ssh', text: clean };
  }

  const SIDEBAR_MACHINE_CSS = [
    'html[data-ag-cs-sidebar-machine="hide"] [data-testid="project-header"][data-location-id="local"] [data-testid="project-header-machine"],',
    'html[data-ag-cs-sidebar-machine="hide"] [data-testid="project-header"][data-ag-sb-mach-local="1"] [data-testid="project-header-machine"]{display:none!important}',
    'html[data-ag-cs-sidebar-machine="hide"] [data-testid="project-header"][data-location-id="local"] [data-testid="project-header-name"],',
    'html[data-ag-cs-sidebar-machine="hide"] [data-testid="project-header"][data-ag-sb-mach-local="1"] [data-testid="project-header-name"]{max-width:none!important;flex-shrink:1!important}',
    'html[data-ag-cs-sidebar-machine="hide"] [data-testid="conversation-row-sidebar"][data-ag-sb-sub-local="only"]{align-items:center!important}',
    'html[data-ag-cs-sidebar-machine="hide"] [data-testid="conversation-row-sidebar"][data-ag-sb-sub-local="only"] [data-ag-sb-sub-hide="1"],',
    'html[data-ag-cs-sidebar-machine="hide"] [data-testid="conversation-row-sidebar"][data-ag-sb-sub-local="tail"] [data-ag-sb-sub-hide="1"]{display:none!important}',
    'html[data-ag-cs-sidebar-machine="icon"]{',
    '--ag-sb-ic-local:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23000\' stroke-width=\'1.85\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Crect x=\'3.5\' y=\'4.5\' width=\'17\' height=\'11.5\' rx=\'2\'/%3E%3Cpath d=\'M2 19.5h20\'/%3E%3C/svg%3E");',
    '--ag-sb-ic-cloud:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23000\' stroke-width=\'1.85\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M17.5 19H9a5 5 0 0 1-.8-9.93A6 6 0 0 1 19.6 10.6 4.2 4.2 0 0 1 17.5 19Z\'/%3E%3C/svg%3E");',
    '--ag-sb-ic-ssh:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23000\' stroke-width=\'1.85\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Crect x=\'3\' y=\'4\' width=\'18\' height=\'16\' rx=\'2\'/%3E%3Cpath d=\'m7 10 3 2-3 2M12 14h4\'/%3E%3C/svg%3E");',
    '--ag-sb-ic-offline:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23000\' stroke-width=\'1.85\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M3.5 8v8h10.5M9.5 4.5h9a2 2 0 0 1 2 2v8.5M2 19.5h15.5M2.5 2.5l19 19\'/%3E%3C/svg%3E");',
    '}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] [data-testid="project-header-name"]{max-width:none!important;flex-shrink:1!important}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] :is([data-testid="project-header-machine"],[data-testid="project-header-offline"]){position:relative!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;width:auto!important;max-width:none!important;height:16px!important;margin-left:0!important;overflow:visible!important;font-size:0!important;line-height:0!important;color:transparent!important;flex-shrink:0!important;--ag-sb-mach-ic:var(--ag-sb-ic-ssh)}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] :is([data-testid="project-header-machine"],[data-testid="project-header-offline"])>span{display:none!important}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] :is([data-testid="project-header-machine"],[data-testid="project-header-offline"])::before{content:"\\00b7"!important;display:inline-block!important;font-size:12px!important;font-weight:600!important;line-height:1!important;color:var(--muted-foreground)!important;opacity:.55!important;margin:0 5px!important;flex-shrink:0!important}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] :is([data-testid="project-header-machine"],[data-testid="project-header-offline"])::after{content:""!important;display:block!important;width:15px!important;height:15px!important;flex-shrink:0!important;background:var(--muted-foreground)!important;opacity:.84!important;-webkit-mask:var(--ag-sb-mach-ic) center/contain no-repeat!important;mask:var(--ag-sb-mach-ic) center/contain no-repeat!important}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"]:hover :is([data-testid="project-header-machine"],[data-testid="project-header-offline"])::after{opacity:1!important}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"][data-location-id="local"] [data-testid="project-header-machine"],',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] [data-ag-sb-mach-kind="local"]{--ag-sb-mach-ic:var(--ag-sb-ic-local)}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"][data-project-icon="cloud"] [data-testid="project-header-machine"],',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"][data-location-id*="cloud" i] [data-testid="project-header-machine"],',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"][data-location-id*="remote" i] [data-testid="project-header-machine"],',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] [data-ag-sb-mach-kind="cloud"]{--ag-sb-mach-ic:var(--ag-sb-ic-cloud)}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] [data-ag-sb-mach-kind="ssh"]{--ag-sb-mach-ic:var(--ag-sb-ic-ssh)}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] [data-testid="project-header-offline"],',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] [data-ag-sb-mach-kind="offline"]{--ag-sb-mach-ic:var(--ag-sb-ic-offline)}',
    'html[data-ag-cs-sidebar-machine="icon"] [data-testid="project-header"] :is([data-testid="project-header-offline"],[data-ag-sb-mach-kind="offline"])::after{opacity:.72!important}',
  ].join('');

  function createSidebarMachineLabelController(opts = {}) {
    const win = opts.win || opts.window || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || opts.document || win?.document || (typeof document !== 'undefined' ? document : null);
    let mode = normMode(opts.sidebarMachineLabel);
    let dead = false;
    let styleEl = null;
    let observer = null;
    let rafId = 0;

    function markOwned(el) {
      if (isFn(el?.setAttribute)) for (let i = 0; i < NO_TR.length; i++) el.setAttribute(NO_TR[i][0], NO_TR[i][1]);
      return el;
    }

    function clearIconMeta() {
      for (const el of qa(doc, '[data-ag-sb-mach-kind]')) ra(el, 'data-ag-sb-mach-kind');
      for (const el of qa(doc, '[data-ag-sb-mach-tip="1"]')) {
        ra(el, 'title');
        ra(el, 'data-ag-sb-mach-tip');
      }
    }

    function clearHideMeta() {
      for (const el of qa(doc, '[data-ag-sb-mach-local]')) ra(el, 'data-ag-sb-mach-local');
      for (const el of qa(doc, '[data-ag-sb-sub-local]')) ra(el, 'data-ag-sb-sub-local');
      for (const el of qa(doc, '[data-ag-sb-sub-hide]')) ra(el, 'data-ag-sb-sub-hide');
    }

    function mountStyle() {
      if (dead || !doc?.createElement) return;
      let st = isFn(doc.getElementById) ? doc.getElementById(STYLE_ID) : null;
      if (!st) {
        st = markOwned(doc.createElement('style'));
        st.id = STYLE_ID;
        st.textContent = SIDEBAR_MACHINE_CSS;
        (doc.head || doc.documentElement || doc.body)?.appendChild?.(st);
      } else if (st.textContent !== SIDEBAR_MACHINE_CSS) {
        st.textContent = SIDEBAR_MACHINE_CSS;
      }
      styleEl = st;
    }

    function unmountStyle() {
      try { (isFn(doc?.getElementById) ? doc.getElementById(STYLE_ID) : styleEl)?.remove?.(); } catch {}
      styleEl = null;
    }

    function stopObserver() {
      if (rafId && isFn(win?.cancelAnimationFrame)) {
        try { win.cancelAnimationFrame(rafId); } catch {}
      }
      rafId = 0;
      if (observer) {
        try { observer.disconnect(); } catch {}
        observer = null;
      }
    }

    function scanDom() {
      if (dead || !doc?.querySelectorAll) return;
      if (mode === 'full') {
        clearIconMeta();
        clearHideMeta();
        return;
      }
      if (mode === 'icon') {
        clearHideMeta();
        for (const hdr of qa(doc, '[data-testid="project-header"]')) {
          const machEl = qs(hdr, '[data-testid="project-header-machine"]');
          const offEl = qs(hdr, '[data-testid="project-header-offline"]');
          if (machEl) {
            const info = classifyHeaderMachine(hdr, machEl);
            sa(machEl, 'data-ag-sb-mach-kind', info.kind);
            if (info.text) {
              sa(machEl, 'title', info.text);
              sa(machEl, 'data-ag-sb-mach-tip', '1');
            }
          }
          if (offEl) {
            const text = cleanMachineText(offEl.textContent);
            sa(offEl, 'data-ag-sb-mach-kind', 'offline');
            if (text) {
              sa(offEl, 'title', text);
              sa(offEl, 'data-ag-sb-mach-tip', '1');
            }
          }
        }
        return;
      }
      // mode === 'hide': hide local machine suffixes only; keep Remote / SSH / Offline visible
      clearIconMeta();
      for (const hdr of qa(doc, '[data-testid="project-header"]')) {
        const machEl = qs(hdr, '[data-testid="project-header-machine"]');
        const locId = String(ga(hdr, 'data-location-id') || '').trim().toLowerCase();
        const isLocal = Boolean(machEl && (locId === 'local' || (!locId && isLocalMachineLabel(machEl.textContent))));
        if (isLocal) sa(hdr, 'data-ag-sb-mach-local', '1');
        else ra(hdr, 'data-ag-sb-mach-local');
      }
      for (const row of qa(doc, '[data-testid="conversation-row-sidebar"][data-subtext]')) {
        const sub = String(ga(row, 'data-subtext') || '').trim();
        let flag = '';
        if (sub) {
          if (isLocalMachineLabel(sub)) flag = 'only';
          else {
            const slashIdx = sub.lastIndexOf(' / ');
            if (slashIdx > 0 && isLocalMachineLabel(sub.slice(slashIdx + 3))) flag = 'tail';
          }
        }
        for (const prev of qa(row, '[data-ag-sb-sub-hide]')) ra(prev, 'data-ag-sb-sub-hide');
        if (!flag) {
          ra(row, 'data-ag-sb-sub-local');
          continue;
        }
        sa(row, 'data-ag-sb-sub-local', flag);
        const subWrap = qs(row, 'span.text-muted-foreground.select-none');
        if (subWrap) {
          const spans = qa(subWrap, 'span.truncate');
          if (flag === 'only' && spans.length === 1) sa(subWrap, 'data-ag-sb-sub-hide', '1');
          else if (flag === 'tail' && spans.length > 0) sa(spans[spans.length - 1], 'data-ag-sb-sub-hide', '1');
        }
      }
    }

    function scheduleScan() {
      if (dead || mode === 'full' || rafId) return;
      if (isFn(win?.requestAnimationFrame)) {
        rafId = win.requestAnimationFrame(() => {
          rafId = 0;
          scanDom();
        });
      } else {
        scanDom();
      }
    }

    function ensureObserver() {
      if (dead || observer || typeof MutationObserver !== 'function') return;
      const target = qs(doc, '[data-testid="sidebar-split"]') || doc?.body || doc?.documentElement;
      if (!target) return;
      observer = new MutationObserver((records) => {
        for (let i = 0; i < records.length; i++) {
          if (records[i].addedNodes && records[i].addedNodes.length > 0) {
            scheduleScan();
            return;
          }
        }
      });
      try { observer.observe(target, { childList: true, subtree: true }); } catch { observer = null; }
    }

    function sync(nextCfg) {
      if (dead) return;
      if (nextCfg && typeof nextCfg === 'object' && 'sidebarMachineLabel' in nextCfg) {
        mode = normMode(nextCfg.sidebarMachineLabel);
      }
      const de = doc?.documentElement;
      if (de && isFn(de.setAttribute)) sa(de, 'data-ag-cs-sidebar-machine', mode);
      if (mode === 'full') {
        stopObserver();
        unmountStyle();
        scanDom();
        return;
      }
      mountStyle();
      scanDom();
      ensureObserver();
    }

    function destroy() {
      if (dead) return;
      dead = true;
      mode = 'full';
      stopObserver();
      unmountStyle();
      clearIconMeta();
      clearHideMeta();
    }

    if (doc && mode !== 'full') sync({ sidebarMachineLabel: mode });
    return {
      sync,
      scanDom,
      destroy,
      getMode: () => mode,
      isMounted: () => Boolean(styleEl && styleEl.isConnected !== false),
    };
  }

  const api = {
    STYLE_ID,
    SIDEBAR_MACHINE_CSS,
    LOCAL_MACHINE_LABELS,
    cleanMachineText,
    isLocalMachineLabel,
    classifyHeaderMachine,
    createSidebarMachineLabelController,
  };
  G.__agPrismSidebarMachineLabel = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismSidebarMachineLabel = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
