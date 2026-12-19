(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

const SASH_SEL = '[data-testid="sidebar-sash"],[data-testid="side-panel-sash"],[data-panel-resize-handle-id]';
const ROUTE_TRIG_SEL = '[data-testid="sidebar-toggle"],[data-testid="toggle-sidebar-button"],[data-testid="toggle-aux-sidebar"],[data-testid="toggle-overview-panel"],[data-testid="new-conversation-button"],a[href^="/c/"],[data-testid="conversation-row-sidebar"],.ag-prism-part-conv-row';
const SET_TRIG_SEL = '[data-testid="settings-button"],[data-testid="open-settings-button"],[data-testid="borealis-qs-account-card"],[data-testid="borealis-open-full-settings"]';
const POP_TRIG_SEL = '[data-testid="model-selector-trigger"],[data-testid="permissions-selector-trigger"],[data-testid="add-context-button"],[data-testid="ag-prism-dock-trigger"],[data-testid="titlebar-more-actions"],[data-testid="app-logo-menu-trigger"],[data-testid="title-menu-bar-item"],[data-testid="side-question-toolbar-button"],[data-testid="diff-view-mode-trigger"],[data-testid="overview-panel-customize-trigger"],[data-testid="customize-sidebar-button"],[data-testid="sidebar-search-button"],[data-testid="settings-button"],[data-testid="open-settings-button"]';
const AUX_TRIG_SEL = '[data-testid="toggle-aux-sidebar"],[data-testid="toggle-overview-panel"],[data-testid="toggle-maximize-pane"],[data-testid="changed-files-card-review"],[data-testid="artifact-card"],[data-testid="bubble-artifact-card"],[data-testid="terminal-tab"],[data-testid="plugins-button"],[data-testid="automations-button"]';
const RESIZE_ATTR = 'data-ag-cs-resizing';
const SB_RZ_ATTR = 'data-ag-br-sb-rz';
const SB_LIST_SEL = '[data-testid="conversation-list-sidebar"]';
const OWN = 'data-ag-prism-theme-pack-owned';

const SHEET_META = Object.freeze({
  home: { id: 'ag-prism-borealis-home-style', s: '/*@BR_HOME_S*/', e: '/*@BR_HOME_E*/' },
  ws: { id: 'ag-prism-borealis-ws-style', s: '/*@BR_WS_S*/', e: '/*@BR_WS_E*/' },
  set: { id: 'ag-prism-borealis-set-style', s: '/*@BR_SET_S*/', e: '/*@BR_SET_E*/' },
  aux: { id: 'ag-prism-borealis-aux-style', s: '/*@BR_AUX_S*/', e: '/*@BR_AUX_E*/' },
  pop: { id: 'ag-prism-borealis-pop-style', s: '/*@BR_POP_S*/', e: '/*@BR_POP_E*/' },
});
const SHEET_KEYS = ['home', 'ws', 'set', 'aux', 'pop'];

const AUX_LIVE_SEL = '[data-side-panel-body],[data-testid="overview-panel"],[data-ag-cs-overview-shell="1"],.animate-overview-panel,[data-testid="bottom-terminal-panel"]:not([data-state="closed"],[data-ending-style]),[data-testid="terminal-panel"]:not([data-state="closed"],[data-ending-style]),[data-testid="diff-view"],[data-testid="artifact-view"],[data-testid="artifact-content"],[data-testid="empty-file-view"],[data-testid="customizations-view"],[data-testid="customizations-detail"],[data-testid="sidecars-view"],[data-testid="tab-file-tree-sidebar"],[data-testid="subagent-tab-content"],[data-testid="subagent-conversation"],[data-ag-vtabs-strip="1"],.ag-omni-aux-overlay,[data-testid="omni-viewer-shell"],.aux-drawer-popup:not([data-state="closed"],[data-ending-style])';
const POP_LIVE_SEL = '#ag-br-qs-popover[data-open="true"],#ag-br-qs-popover[data-open="1"],.ag-br-mp-portal[data-open="1"],.ag-br-orch-subcard[data-open="1"],[role="menu"]:not([data-state="closed"],[data-closed],[data-ending-style],[hidden],[aria-hidden="true"]),[role="tooltip"]:not(.hv4-island-tooltip,[data-state="closed"],[data-closed],[data-ending-style],[hidden],[aria-hidden="true"]),.hv4-island-tooltip[data-visible="true"],[data-radix-menu-content]:not([data-state="closed"],[data-closed]),[data-base-ui-popup]:not([data-state="closed"],[data-closed],[data-ending-style],[hidden],[aria-hidden="true"]),[data-testid="context-menu-popup"]:not([data-state="closed"],[data-closed]),[data-testid="context-menu-submenu-popup"]:not([data-state="closed"],[data-closed]),[data-testid="slash-command-menu"]:not([data-state="closed"]),[data-testid="mention-menu"]:not([data-state="closed"]),[data-testid="attach-menu"]:not([data-state="closed"]),[data-testid="attachment-menu"]:not([data-state="closed"]),[data-testid="permissions-menu"]:not([data-state="closed"]),[data-testid="fastpick"],.agy-fastpick,.quick-input-widget,[data-hover-card-popup],[data-peek-surface],.floating-comment-card,.scrollbar-markers-popover,.ag-cs-ctx-menu,.ag-cs-ctx-submenu,.ag-cs-nav-outline-popover:not([hidden]),.ag-prism-part-popup,.ag-prism-part-submenu,.ag-prism-part-dialog,.ag-prism-modal,.ag-prism-share-dialog,.ag-btw-card,[data-testid="prism-btw-card"],[data-testid="ask-question-card"],[data-testid="interaction-takeover-card"],[data-testid="inline-permission-card"],[data-testid="computer-confirmation-card"],[data-testid="computer-permissions-card"],[data-testid="input-box-notification-card"],[data-testid="side-question-panel"],.agy-dialog:not([data-state="closed"],[data-ending-style]),[role="dialog"]:not(#ag-br-qs-popover,.animate-overview-panel,[data-state="closed"],[aria-hidden="true"]),[role="alertdialog"]:not([data-state="closed"],[aria-hidden="true"]),[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[data-ag-cs-settings-dlg="1"],.agy-toast,.toast-root,.ag-br-toast,.ag-br-toast-split';

// React-immune data-bh-* host attrs
const HOT_HOST_MAP = Object.freeze([
  ['bh-sb', '[data-testid="sidebar-split"]>div:first-child'],
  ['bh-cl', '[data-testid="conversation-list-sidebar"]'],
  ['bh-row', '[data-testid="conversation-row-sidebar"],.agy-sidebar-row,.ag-prism-part-conv-row,.ag-prism-sb-row'],
  ['bh-proj', '[data-testid="project-header"],.ag-prism-part-proj-btn'],
  ['bh-hdr', '[data-main-content-header="true"]'],
  ['bh-body', '[data-main-content-body]'],
  ['bh-cv', '[data-testid="conversation-view"]'],
  ['bh-vp', '[data-testid="autoscroll-viewport"]'],
  ['bh-turn', '[data-testid="turn-container"],[data-testid="assistant-message"],[data-testid="user-input-step"]'],
  ['bh-bub', '[data-testid="user-message-bubble"],.agy-user-bubble'],
  ['bh-tool', '[data-testid="tool-call-row"],[data-testid="tool-group-collapsible"],[data-testid="running-row"],[data-testid="background-task-row"]'],
  ['bh-cp', '[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox'],
  ['bh-tb', '[data-testid="pane-titlebar-toolbar"]'],
  ['bh-ft', '.agy-composer-footer,[data-testid="input-box-bottom-toolbar"]'],
  ['bh-ov', '[data-testid="overview-panel"]'],
  ['bh-ovh', '[data-testid="overview-panel-host"]'],
  ['bh-aux', '[data-testid="aux-pane-split"]'],
  ['bh-spb', '[data-side-panel-body]'],
  ['bh-term', '[data-testid="bottom-terminal-panel"],[data-testid="terminal-panel"]'],
  ['bh-dlg', '[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"]'],
]);
const HA=HOT_HOST_MAP.map((x)=>'data-'+x[0]),HOT_ROW_SEL=HOT_HOST_MAP[2][1],HOT_QUICK_SEL=HOT_HOST_MAP.map((x)=>x[1]).join(',');
const taggedHostSelector = HA.map(attr => '[' + attr + ']').join(',');
const hotTestIds = new Map();
const hotFallbacks = [];
for (const [i, [, selectors]] of HOT_HOST_MAP.entries()) {
  const fallback = [];
  for (const selector of selectors.split(',')) {
    const id = /^\[data-testid="([^"]+)"\]$/.exec(selector)?.[1];
    if (id) hotTestIds.set(id, HA[i]);
    else fallback.push(selector);
  }
  if (fallback.length) hotFallbacks.push([HA[i], fallback.join(',')]);
}

const isF = (v) => typeof v === 'function';
const clOf = (e, s) => { try { return e?.closest?.(s) || null; } catch { return null; } };
const mtOf = (e, s) => { try { return Boolean(e?.matches?.(s)); } catch { return false; } };
const qsOf = (e, s) => { try { return e?.querySelector?.(s) || null; } catch { return null; } };
const nowMs = () => (isF(root.performance?.now) ? root.performance.now() : Date.now());
const getBus = () => root.__agPrismDomBus || root.__agDomBus || null;

function pullSlice(src, sm, em) {
  let out = '';
  let rest = src;
  let pos = 0;
  let hit = false;
  for (;;) {
    const i0 = rest.indexOf(sm, pos);
    if (i0 < 0) break;
    const i1 = rest.indexOf(em, i0 + sm.length);
    if (i1 < 0) break;
    hit = true;
    const seg = rest.slice(i0 + sm.length, i1);
    if (seg) out += (out ? '\n' : '') + seg;
    rest = rest.slice(0, i0) + rest.slice(i1 + em.length);
    pos = i0;
  }
  return { hit, slice: out, rest };
}

function mountSubCss(doc, id, text) {
  let el = doc?.getElementById?.(id);
  if (!el && isF(doc?.createElement)) {
    el = doc.createElement('style');
    el.id = id;
    el.setAttribute?.(OWN, '1');
    (doc.head || doc.documentElement)?.appendChild?.(el);
  }
  if (!el) return false;
  if (el.textContent !== text) el.textContent = text;
  return true;
}

function isAuxPaneHidden(el) {
  let cur = el;
  for (let d = 0; cur && d < 8; d += 1, cur = cur.parentElement) {
    const st = cur.style;
    if (cur.hidden || st?.visibility === 'hidden' || st?.display === 'none' || st?.width === '0px') return true;
    const raw = cur.getAttribute?.('style') || '';
    if (/visibility\s*:\s*hidden|display\s*:\s*none|(?:^|;)\s*width\s*:\s*0(?:px)?\s*(?:;|$)/i.test(raw)) return true;
    if (d > 0 && cur.getAttribute?.('data-testid') === 'aux-pane-split') break;
  }
  return false;
}

function hasLiveAux(doc) {
  try {
    const els = doc?.querySelectorAll?.(AUX_LIVE_SEL);
    if (!els?.length) return false;
    for (let i = 0; i < els.length; i += 1) {
      const el = els[i];
      if (!el || el.isConnected === false) continue;
      if (!isAuxPaneHidden(el)) return true;
    }
  } catch {}
  return false;
}

function hasLiveListbox(doc) {
  try {
    const lbs = doc?.querySelectorAll?.('[role="listbox"]:not(.ag-br-mp-sheet-top,[data-state="closed"],[data-ending-style],[aria-hidden="true"],[hidden])');
    if (!lbs?.length) return false;
    for (let i = 0; i < lbs.length; i++) {
      const el = lbs[i];
      if (el && !el.hidden && (el.childElementCount > 0 || (el.getAttribute?.('data-state') === 'open'))) return true;
    }
  } catch {}
  return false;
}

function createBusRouter(doc, opts = {}) {
  let dead = false;
  let routeUntil = 0;
  let dragging = false;
  let dragTimer = 0;
  let dragEndRaf = 0;
  let streamTimer = 0;
  let streamUntil = 0;
  const lsns = [];
  const hasSheet = { home: false, ws: false, set: false, aux: false, pop: false };
  const keepUntil = { set: 0, aux: 0, pop: 0 };
  const rcT = { set: 0, aux: 0, pop: 0 };
  const pT = new Set();
  let tfT = 0;
  let lastAuxAt = 0;
  let lastAuxVal = false;
  let sheetSource, sheetParts, coreCss;

  const de = () => doc?.documentElement || null;
  const emit = (name, detail) => {
    if (!isF(root.CustomEvent)) return;
    try {
      const ev = new root.CustomEvent(name, detail !== undefined ? { detail } : undefined);
      root.dispatchEvent?.(ev);
      doc?.dispatchEvent?.(ev);
    } catch {}
  };
  const addL = (tg, nm, fn, cap) => {
    if (isF(tg?.addEventListener)) {
      tg.addEventListener(nm, fn, cap);
      lsns.push([tg, nm, fn, cap]);
    }
  };
  const clearReclaim = (k) => {
    if (rcT[k]) {
      root.clearTimeout?.(rcT[k]);
      rcT[k] = 0;
    }
  };
  const setSheetEnabled = (k, on) => {
    if (!hasSheet[k]) return;
    const el = doc?.getElementById?.(SHEET_META[k].id);
    if (el && el.disabled !== !on) el.disabled = !on;
  };
  const isSheetLive = (k) => {
    if (k === 'aux') {
      const t = nowMs();
      if (lastAuxAt > 0 && t - lastAuxAt < 200) return lastAuxVal;
      lastAuxVal = hasLiveAux(doc);
      lastAuxAt = t;
      return lastAuxVal;
    }
    if (k === 'pop') return Boolean(qsOf(doc, POP_LIVE_SEL) || hasLiveListbox(doc));
    if (k === 'set') return Boolean(qsOf(doc, '[data-testid="settings-main-scroller"],[data-testid="settings-sidebar"],[role="dialog"]:not(#ag-br-qs-popover,.animate-overview-panel,[data-state="closed"],[aria-hidden="true"]),[role="alertdialog"]:not([data-state="closed"],[aria-hidden="true"]),#ag-br-account-hero,[data-ag-cs-settings-dlg="1"]'));
    return false;
  };
  function scheduleReclaim(k, delayMs = 540, retries = 0) {
    if (dead || !SHEET_META[k] || k === 'home' || k === 'ws') return;
    clearReclaim(k);
    if (!isF(root.setTimeout)) return;
    const wait = Math.max(80, Math.min(590, Number(delayMs) || 540));
    rcT[k] = root.setTimeout(() => {
      rcT[k] = 0;
      if (dead) return;
      if (Date.now() < keepUntil[k]) {
        const rem = Math.max(40, Math.min(560, keepUntil[k] - Date.now() + 20));
        scheduleReclaim(k, rem, retries);
        return;
      }
      const live = isSheetLive(k);
      setSheetEnabled(k, live);
      if (live && retries > 0) scheduleReclaim(k, 420, retries - 1);
    }, wait);
  }
  function warmSheet(k, ms = 520, retries = 0) {
    if (dead || !hasSheet[k] || k === 'home' || k === 'ws') return;
    const dur = Math.max(120, Math.min(580, Number(ms) || 520));
    const until = Date.now() + dur;
    if (until > keepUntil[k]) keepUntil[k] = until;
    setSheetEnabled(k, true);
    scheduleReclaim(k, dur + 20, retries);
  }
  function applySheets(d, baseStyleEl, css) {
    if (!d || typeof css !== 'string') return null;
    if (css !== sheetSource) {
      let rest = css;
      sheetParts = {};
      for (const k of SHEET_KEYS) {
        const m = SHEET_META[k];
        const part = pullSlice(rest, m.s, m.e);
        sheetParts[k] = part.hit ? part.slice : null;
        rest = part.rest;
      }
      sheetSource = css;
      coreCss = rest;
    }
    let core = coreCss;
    for (const k of SHEET_KEYS) {
      const text = sheetParts[k];
      const id = SHEET_META[k].id;
      if (text !== null && mountSubCss(d, id, text)) hasSheet[k] = true;
      else {
        hasSheet[k] = false;
        if (text !== null) core += (core ? '\n' : '') + text;
        d.getElementById?.(id)?.remove?.();
      }
    }
    if (baseStyleEl && baseStyleEl.textContent !== core) baseStyleEl.textContent = core;
    return { ...hasSheet };
  }
  function syncRouteSheets(inHome, view, viewport) {
    setSheetEnabled('home', Boolean(inHome));
    setSheetEnabled('ws', !inHome);
    // Apply the shell markers before the first paint. Historical rows still
    // use the scheduled batch.
    if (view) tagOneHotEl(view);
    if (viewport) tagOneHotEl(viewport);
  }
  function syncSheets(d, inHome, hints = null) {
    if (!d) return;
    syncRouteSheets(inHome);
    const t = Date.now();
    for (const k of ['set', 'aux', 'pop']) {
      if (!hasSheet[k]) continue;
      const hint = hints && hints[k] === true;
      const on = hint || t < keepUntil[k] || isSheetLive(k);
      setSheetEnabled(k, on);
      if (on && !rcT[k] && t < keepUntil[k] && !isSheetLive(k)) {
        scheduleReclaim(k, Math.max(60, Math.min(560, keepUntil[k] - t + 20)));
      }
    }
  }
  function flushPendingTags() {
    tfT = 0;
    if (dead || !pT.size) { pT.clear(); return; }
    if (isGuarded()) {
      if (isF(root.setTimeout)) tfT = root.setTimeout(flushPendingTags, 160);
      return;
    }
    const batch = [...pT];
    for (const node of batch) {
      if (node.isConnected === false) continue;
      let parent = node.parentElement;
      while (parent && !pT.has(parent)) parent = parent.parentElement;
      if (!parent) tagHotHost(node);
    }
    pT.clear();
  }
  function queueTagHost(node) {
    if (dead || !node || pT.size >= 64) return;
    pT.add(node);
    if (tfT || !isF(root.setTimeout)) return;
    tfT = root.setTimeout(flushPendingTags, isGuarded() ? 220 : 80);
  }
  function syncOnAdded(node) {
    if (dead || !node || node.nodeType !== 1) return;
    const hasKids = Boolean(node.firstElementChild);
    const auxEl = hasSheet.aux ? doc?.getElementById?.(SHEET_META.aux.id) : null;
    const popEl = hasSheet.pop ? doc?.getElementById?.(SHEET_META.pop.id) : null;
    const inSbList = Boolean(clOf(node, SB_LIST_SEL));
    const isSbPop = !inSbList || node.hasAttribute?.('data-base-ui-portal') || node.hasAttribute?.('data-hover-card-popup') || mtOf(node, '[role="menu"],[role="tooltip"],.ag-prism-part-popup');
    const hitA = Boolean(!inSbList && auxEl && auxEl.disabled && ((mtOf(node, AUX_LIVE_SEL) && !isAuxPaneHidden(node)) || (hasKids && hasLiveAux(node))));
    const hitP = Boolean(isSbPop && popEl && popEl.disabled && (mtOf(node, POP_LIVE_SEL) || (hasKids && qsOf(node, POP_LIVE_SEL))));
    if (!inSbList) lastAuxAt = 0;
    if (hitA) { lastAuxVal = true; lastAuxAt = nowMs(); setSheetEnabled('aux', true); }
    if (hitP) setSheetEnabled('pop', true);
    if (isStreamBurst() && !hitA && !hitP) return;
    if (isGuarded()) {
      const r = mtOf(node, HOT_ROW_SEL) ? node : (inSbList && hasKids ? qsOf(node, HOT_ROW_SEL) : null);
      if (r && r.getAttribute?.(HA[2]) !== '1') try { r.setAttribute?.(HA[2], '1'); } catch {}
      if (hasKids || mtOf(node, HOT_QUICK_SEL)) queueTagHost(node);
      return;
    }
    if (hasKids || mtOf(node, HOT_QUICK_SEL)) tagHotHost(node);
  }
  function maybeReclaimForNode(node) {
    if (dead || !node || node.nodeType !== 1) return;
    const role = node.getAttribute?.('role') || '';
    const tid = node.getAttribute?.('data-testid') || '';
    const id = node.id || '';
    const hasKids = Boolean(node.firstElementChild);
    const popEl = doc?.getElementById?.(SHEET_META.pop.id);
    const auxEl = doc?.getElementById?.(SHEET_META.aux.id);
    const setEl = doc?.getElementById?.(SHEET_META.set.id);
    const checkPop = popEl && !popEl.disabled;
    const checkAux = auxEl && !auxEl.disabled;
    const checkSet = setEl && !setEl.disabled;
    if (!checkPop && !checkAux && !checkSet) return;
    if (checkPop && (role === 'tooltip' || role === 'menu' || role === 'dialog' || role === 'listbox' || id === 'ag-br-qs-popover' || tid.includes('menu') || tid.includes('tooltip') || node.hasAttribute?.('data-base-ui-portal') || hasKids)) {
      if (!rcT.pop) scheduleReclaim('pop', 180, 1);
    }
    if (checkAux && (tid.includes('overview') || tid.includes('diff') || tid.includes('artifact') || tid.includes('terminal') || tid.includes('customizations') || node.hasAttribute?.('data-side-panel-body') || hasKids)) {
      lastAuxAt = 0;
      if (!rcT.aux) scheduleReclaim('aux', 220, 2);
    }
    if (checkSet && (role === 'dialog' || role === 'alertdialog' || tid.includes('settings') || id === 'ag-br-account-hero' || hasKids)) {
      if (!rcT.set) scheduleReclaim('set', 180, 1);
    }
  }
  function stampHost(el, attr) {
    if (el.getAttribute?.(attr) !== '1') el.setAttribute?.(attr, '1');
  }
  function tagOneHotEl(el) {
    const testIdAttr = hotTestIds.get(el.getAttribute?.('data-testid'));
    if (testIdAttr) stampHost(el, testIdAttr);
    // A host element may also match an alias or a structural anchor.
    for (const [attr, selector] of hotFallbacks) {
      if (attr !== testIdAttr && mtOf(el, selector)) stampHost(el, attr);
    }
  }
  function tagHotHost(scope) {
    if (dead || !scope || (scope !== doc && scope.nodeType !== 1)) return;
    if (scope !== doc) tagOneHotEl(scope);
    for (const el of scope.querySelectorAll?.(HOT_QUICK_SEL) || []) tagOneHotEl(el);
  }
  function clearHotHost() {
    for (const el of doc?.querySelectorAll?.(taggedHostSelector) || []) {
      for (const attr of HA) if (el.hasAttribute?.(attr)) el.removeAttribute(attr);
    }
  }

  function beginRouteTransition(ms = 240) {
    const dur = Math.max(60, Math.min(800, Number(ms) || 240));
    const next = nowMs() + dur;
    if (next > routeUntil) routeUntil = next;
    try { getBus()?.beginRouteTransition?.(dur); } catch {}
    if (isF(opts.onRouteTransitionStart)) {
      try { opts.onRouteTransitionStart(dur); } catch {}
    }
  }
  function isRouteTransitioning() {
    if (routeUntil > nowMs()) return true;
    try { return Boolean(getBus()?.isRouteTransitioning?.()); } catch { return false; }
  }
  const sbSel='['+HA[0]+']';
  const setSbRz = (on) => {
    const sb = qsOf(doc, sbSel);
    if (!sb) return false;
    try { if (on) sb.setAttribute?.(SB_RZ_ATTR, '1'); else sb.removeAttribute?.(SB_RZ_ATTR); return true; } catch { return false; }
  };
  function setDragResizing(on) {
    const nx = Boolean(on);
    if (dragTimer) { root.clearTimeout?.(dragTimer); dragTimer = 0; }
    if (nx === dragging) {
      if (nx && isF(root.setTimeout)) dragTimer = root.setTimeout(() => setDragResizing(false), 5000);
      return;
    }
    dragging = nx;
    const h = de();
    const useHtmlAttr = h?.getAttribute?.('data-ag-cs-side-panel-vertical-tabs') === 'on' || !qsOf(doc, sbSel);
    try { getBus()?.setDragResizing?.(nx); } catch {}
    if (nx) {
      setSbRz(true);
      if (useHtmlAttr) try { h?.setAttribute?.(RESIZE_ATTR, '1'); } catch {}
      if (isF(root.setTimeout)) dragTimer = root.setTimeout(() => setDragResizing(false), 5000);
      emit('ag-br:drag-start');
    } else {
      setSbRz(false);
      try { h?.removeAttribute?.(RESIZE_ATTR); } catch {}
      if (dragEndRaf && isF(root.cancelAnimationFrame)) {
        try { root.cancelAnimationFrame(dragEndRaf); } catch {}
        dragEndRaf = 0;
      }
      const fire = () => {
        dragEndRaf = 0;
        if (!dead) emit('ag-br:drag-end');
      };
      if (isF(root.requestAnimationFrame)) dragEndRaf = root.requestAnimationFrame(fire);
      else fire();
    }
  }
  function isDragResizing() {
    if (dragging) return true;
    const h = de();
    if (h?.getAttribute?.(RESIZE_ATTR) === '1') return true;
    try { return Boolean(getBus()?.isDragResizing?.()); } catch { return false; }
  }
  function isGuarded() { return isDragResizing() || isRouteTransitioning(); }
  function isStreamBurst() {
    const h = de();
    if (h?.getAttribute?.('data-ag-cs-stream-active') === '1') return true;
    try { return Boolean(getBus()?.isStreaming?.()); } catch { return false; }
  }
  function scheduleStreamBatch(cb, ms = 160) {
    if (dead || !isF(cb)) return;
    const now = nowMs();
    if (now >= streamUntil && !streamTimer) {
      streamUntil = now + ms;
      cb();
      return;
    }
    if (streamTimer) return;
    const wait = Math.max(32, Math.min(240, streamUntil - now));
    if (!isF(root.setTimeout)) { cb(); return; }
    streamTimer = root.setTimeout(() => {
      streamTimer = 0;
      streamUntil = nowMs() + ms;
      if (!dead && !isGuarded()) cb();
      else if (!dead) scheduleStreamBatch(cb, 120);
    }, wait);
  }

  const warmByTarget = (t, ms) => {
    if (!t) return;
    if (clOf(t, SET_TRIG_SEL)) { warmSheet('set', 560); warmSheet('pop', 560); }
    else if (clOf(t, POP_TRIG_SEL)) warmSheet('pop', ms);
    if (clOf(t, AUX_TRIG_SEL)) warmSheet('aux', ms);
  };
  const onPtrEnter = (ev) => {
    if (dead) return;
    warmByTarget(ev?.target, 420);
  };
  const onPtrOut = () => {
    if (dead || !hasSheet.pop) return;
    const popEl = doc?.getElementById?.(SHEET_META.pop.id);
    if (!popEl || popEl.disabled || !qsOf(doc, '[role="tooltip"],.compact-tooltip')) return;
    const rem = keepUntil.pop - Date.now();
    if (rem > 0) scheduleReclaim('pop', Math.max(80, Math.min(580, rem + 80)), 3);
    else if (!rcT.pop) scheduleReclaim('pop', 260, 3);
  };
  const onPtrDown = (ev) => {
    if (dead) return;
    const t = ev?.target;
    if (t) warmByTarget(t, 560);
    if ((ev?.button === undefined || ev.button === 0) && t && clOf(t, SASH_SEL)) setDragResizing(true);
  };
  const onPtrEnd = () => { if (!dead && dragging) setDragResizing(false); };
  const onCtxMenu = () => { if (!dead) warmSheet('pop', 560); };
  const onKeyDown = (ev) => {
    if (dead || !ev) return;
    const k = String(ev.key || '').toLowerCase();
    const mod = ev.ctrlKey || ev.metaKey;
    if (k === 'escape') {
      scheduleReclaim('set', 420);
      scheduleReclaim('pop', 420);
      scheduleReclaim('aux', 420);
      return;
    }
    if (mod && (k === 'k' || k === 'p' || k === '.')) warmSheet('pop', 560);
    else if (mod && k === ',') { warmSheet('set', 560); warmSheet('pop', 560); }
    else if (mod && (k === '`' || k === 'j' || k === 'b')) warmSheet('aux', 560);
  };
  const onClick = (ev) => {
    if (dead) return;
    const t = ev?.target;
    if (clOf(t, SET_TRIG_SEL)) { warmSheet('set', 560); warmSheet('pop', 560); }
    if (t && clOf(t, ROUTE_TRIG_SEL)) { lastAuxAt = 0; beginRouteTransition(240); }
    if (t && clOf(t, AUX_TRIG_SEL)) { lastAuxAt = 0; warmSheet('aux', 540, 2); }
    scheduleReclaim('pop', 560, 1);
    scheduleReclaim('set', 560, 1);
  };

  addL(doc, 'pointerenter', onPtrEnter, true);
  addL(doc, 'pointerout', onPtrOut, true);
  addL(doc, 'pointerdown', onPtrDown, true);
  addL(doc, 'contextmenu', onCtxMenu, true);
  addL(doc, 'keydown', onKeyDown, true);
  addL(root, 'pointerup', onPtrEnd, true);
  addL(root, 'pointercancel', onPtrEnd, true);
  addL(root, 'blur', onPtrEnd, false);
  addL(doc, 'click', onClick, true);

  return {
    beginRouteTransition,
    isRouteTransitioning,
    setDragResizing,
    isDragResizing,
    isGuarded,
    isStreamBurst,
    scheduleStreamBatch,
    applySheets,
    syncSheets,
    syncRouteSheets,
    warmSheet,
    scheduleReclaim,
    syncOnAdded,
    syncOnRemoved: maybeReclaimForNode,
    tagHotHost,
    clearHotHost,
    getSheetStates: () => {
      const out = {};
      for (const k of SHEET_KEYS) {
        const el = doc?.getElementById?.(SHEET_META[k].id);
        out[k] = el ? { present: true, disabled: Boolean(el.disabled), len: String(el.textContent || '').length } : { present: false, disabled: null, len: 0 };
      }
      return out;
    },
    getState: () => ({
      dead,
      dragging,
      routeTransitioning: isRouteTransitioning(),
      guarded: isGuarded(),
      streamBurst: isStreamBurst(),
      hasSheet: { ...hasSheet },
    }),
    destroy() {
      if (dead) return;
      dead = true;
      if (dragTimer) { root.clearTimeout?.(dragTimer); dragTimer = 0; }
      if (streamTimer) { root.clearTimeout?.(streamTimer); streamTimer = 0; }
      if (tfT) { root.clearTimeout?.(tfT); tfT = 0; }
      pT.clear();
      sheetSource = sheetParts = coreCss = undefined;
      for (const k of ['set', 'aux', 'pop']) clearReclaim(k);
      if (dragEndRaf && isF(root.cancelAnimationFrame)) { try { root.cancelAnimationFrame(dragEndRaf); } catch {} dragEndRaf = 0; }
      if (dragging) {
        dragging = false;
        setSbRz(false);
        try { getBus()?.setDragResizing?.(false); } catch {}
        try { de()?.removeAttribute?.(RESIZE_ATTR); } catch {}
      } else {
        setSbRz(false);
      }
      for (const [tg, nm, fn, cap] of lsns) {
        try { tg?.removeEventListener?.(nm, fn, cap); } catch {}
      }
      lsns.length = 0;
      clearHotHost();
      for (const k of SHEET_KEYS) {
        hasSheet[k] = false;
        doc?.getElementById?.(SHEET_META[k].id)?.remove?.();
      }
    },
  };
}

mods.createBusRouter = createBusRouter;
mods.HOT_HOST_MAP = HOT_HOST_MAP;
mods.AUX_LIVE_SEL = AUX_LIVE_SEL;
mods.POP_LIVE_SEL = POP_LIVE_SEL;
})(typeof window !== 'undefined' ? window : globalThis);
