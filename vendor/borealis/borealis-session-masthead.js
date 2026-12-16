(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const OWNED_ATTR = 'data-ag-prism-theme-pack-owned';
  const HIDDEN_ATTR = 'data-ag-br-swarm-hidden-native';
  const GLYPH_CLAIM_ATTR = 'data-ag-br-swarm-glyph';
  const SKIP_TEXT_SEL = 'kbd, .agy-row-shortcut-badge, .ag-br-status-slot, [data-ag-prism-theme-pack-owned="1"], [aria-hidden="true"], [class*="shortcut"], [class*="keycap"]';

  function extractCleanLabel(el) {
    if (!el) return '';
    let out = '';
    const walk = (n) => {
      if (!n) return;
      if (n.nodeType === 3) { out += String(n.nodeValue || ''); return; }
      if (n !== el && typeof n.matches === 'function' && n.matches(SKIP_TEXT_SEL)) return;
      const kids = n.childNodes && n.childNodes.length ? n.childNodes : n.children;
      if (kids && kids.length) {
        for (let i = 0; i < kids.length; i += 1) walk(kids[i]);
      } else if (typeof n._text === 'string' && n._text) {
        out += n._text;
      } else if (n === el && typeof n.textContent === 'string') {
        out += n.textContent;
      }
    };
    walk(el);
    return out
      .replace(/(?:\s*(?:Ctrl|Cmd|Alt|Shift|\u2318|\u2325|\u21e7)\s*\+\s*[A-Z0-9]+)+\s*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  const CLOCK_MODE_KEY = 'ag_br_masthead_clock_mode_v1';
  const WEEKDAYS_ZH = ['\u65e5', '\u4e00', '\u4e8c', '\u4e09', '\u56db', '\u4e94', '\u516d'];
  const TWO_PI = Math.PI * 2;
  const CHEVRON_CLS_RE = /chevron|caret|arrow-down|arrow-right/i;

  const STARTER_PILLS = [
    { id: 'review-diff', shape: 'Clover4Leaf', label: '\u5ba1\u67e5\u5f53\u524d\u53d8\u66f4', prompt: '\u8bf7\u5ba1\u67e5\u5f53\u524d\u5de5\u4f5c\u533a\u5c1a\u672a\u63d0\u4ea4\u7684 Diff \u53d8\u66f4\uff0c\u6309\u98ce\u9669\u7ea7\u522b\u5217\u51fa\u6f5c\u5728\u56de\u5f52\u4e0e\u4f18\u5316\u5efa\u8bae\u3002' },
    { id: 'module-arch', shape: 'Cookie7Sided', label: '\u62c6\u89e3\u6a21\u5757\u67b6\u6784', prompt: '\u8bf7\u68b3\u7406\u5f53\u524d\u4ed3\u5e93\u7684\u6838\u5fc3\u6a21\u5757\u5206\u5c42\u4e0e\u6570\u636e\u6d41\u8c03\u7528\u94fe\uff0c\u6807\u51fa\u9ad8\u8026\u5408\u70b9\u3002' },
    { id: 'launch-swarm', shape: 'SoftBurst', label: '\u62c9\u8d77 Swarm \u534f\u540c', prompt: '\u8bf7\u6309\u53ea\u8bfb\u8c03\u7814 + \u5e76\u884c\u65bd\u5de5 + \u72ec\u7acb\u89c6\u89c9\u590d\u5ba1\u62c6\u89e3\u4efb\u52a1\uff0c\u5e76\u89c4\u5212\u591a\u4ee3\u7406\u5206\u5de5\u8fb9\u754c\u3002' },
  ];

  function mkEl(doc, tag, cls, text, attrs) {
    const el = doc.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    }
    return el;
  }

  function svgEl(doc, tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    }
    return el;
  }

  function buildScallopFallbackPath(petals, rOuter, rInner) {
    const pts = [];
    const steps = petals * 2;
    for (let i = 0; i < steps; i += 1) {
      const a = -Math.PI / 2 + (i * TWO_PI) / steps;
      const r = i % 2 === 0 ? rOuter : rInner;
      pts.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
    }
    let d = '';
    for (let i = 0; i < steps; i += 1) {
      const p0 = pts[(i - 1 + steps) % steps], p1 = pts[i], p2 = pts[(i + 1) % steps];
      const m1x = (p0[0] + p1[0]) * 0.5, m1y = (p0[1] + p1[1]) * 0.5;
      const m2x = (p1[0] + p2[0]) * 0.5, m2y = (p1[1] + p2[1]) * 0.5;
      if (i === 0) d += `M${m1x.toFixed(2)},${m1y.toFixed(2)}`;
      d += ` Q${p1[0].toFixed(2)},${p1[1].toFixed(2)} ${m2x.toFixed(2)},${m2y.toFixed(2)}`;
    }
    return `${d} Z`;
  }

  const shapeCache = new Map();
  function getInsetShapePath(name, inset) {
    const key = `${name}:${inset}`;
    if (shapeCache.has(key)) return shapeCache.get(key);
    let pathD = '';
    const ke = root.__agPrismBorealisKitEngine;
    if (ke && typeof ke.getStaticShapePathD === 'function') {
      try {
        const scale = 100 * (1 - 2 * inset);
        const raw = ke.getStaticShapePathD(name, scale);
        if (typeof raw === 'string' && raw.length > 8) {
          const off = 100 * inset;
          pathD = raw.replace(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/g, (_m, x, y) => `${(Number(x) + off).toFixed(2)},${(Number(y) + off).toFixed(2)}`);
        }
      } catch {}
    }
    if (!pathD) {
      if (name === 'Cookie12Sided') pathD = buildScallopFallbackPath(12, 47.5, 42.5);
      else if (name === 'Clover4Leaf') pathD = buildScallopFallbackPath(4, 46, 31);
      else if (name === 'Cookie7Sided') pathD = buildScallopFallbackPath(7, 46, 38);
      else pathD = buildScallopFallbackPath(10, 46, 36);
    }
    shapeCache.set(key, pathD);
    return pathD;
  }

  function computeSmartDotDeg(hourDeg, minuteDeg) {
    const a = Math.min(hourDeg, minuteDeg), b = Math.max(hourDeg, minuteDeg);
    const s1 = b - a, s2 = 360 - s1;
    return Number((s1 >= s2 ? a + s1 * 0.5 : (b + s2 * 0.5) % 360).toFixed(2));
  }

  function formatDateZh(d) {
    return `${d.getMonth() + 1}\u6708${d.getDate()}\u65e5 \u5468${WEEKDAYS_ZH[d.getDay()]}`;
  }

  const FALLBACK_SPIN_SEL = '[data-testid="status-loading-spinner"], [data-testid="status-task-running"], [data-testid="task-running-spinner"], .animate-spin';
  const SELF_HIDE_SEL = '[data-ag-br-status-replaced="1"], [data-ag-br-swarm-hidden-native="1"], [data-ag-br-orig-icon-hidden="1"]';

  function hasLiveSpinner(node) {
    if (typeof mods.swarmGlyphs?.hasLiveNativeSpinner === 'function') return mods.swarmGlyphs.hasLiveNativeSpinner(node);
    const list = node.querySelectorAll?.(FALLBACK_SPIN_SEL);
    if (!list) return false;
    for (let i = 0; i < list.length; i += 1) {
      const sp = list[i];
      if (!sp || sp.isConnected === false || sp.hidden || sp.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
      if (sp.getAttribute?.('aria-hidden') === 'true' && String(sp.tagName || '').toLowerCase() !== 'svg') continue;
      const selfHidden = Boolean(sp.matches?.(SELF_HIDE_SEL) || sp.closest?.(SELF_HIDE_SEL));
      if (sp.style?.display === 'none' && !selfHidden) continue;
      return true;
    }
    return false;
  }

  function isSubagentRunning(node) {
    if (!node || node.isConnected === false) return false;
    if (node.getAttribute?.('data-ag-sub-running') === '1' || node.getAttribute?.('aria-busy') === 'true') return true;
    if (node.getAttribute?.('data-running') === 'true' || node.getAttribute?.('data-state') === 'running') return true;
    if (node.querySelector?.('.ag-br-status-slot[data-state="thinking"], .ag-br-status-slot[data-state="task"], .ag-br-status-slot[data-state="tool"], [data-ag-br-status="thinking"], [data-ag-br-status="task"], [data-ag-br-status="tool"]')) return true;
    return hasLiveSpinner(node);
  }

  function isTrailingChevron(svg, container) {
    if (!svg) return false;
    if (CHEVRON_CLS_RE.test(String(svg.getAttribute?.('class') || ''))) return true;
    return Boolean(container && String(container.textContent || '').trim() && svg === container.lastElementChild);
  }

  const CONV_SUBAGENT_CAND_SEL = [
    '[data-testid="conversation-view"] [data-testid="subagent-node"]',
    '[data-testid="conversation-view"] [data-testid*="subagent"]',
    '[data-testid="conversation-view"] [data-testid="tool-call-row"]',
    '[data-testid="conversation-view"] [data-testid="running-row"]',
    '[data-testid="conversation-view"] [data-testid="background-task-row"]',
    '[data-testid="conversation-view"] button[aria-expanded]',
    '[data-testid="conversation-view"] div[aria-expanded]',
    '[data-testid="conversation-view"] [data-testid="tool-group-collapsible"] + div button',
    '[data-testid="conversation-view"] [data-testid="tool-group-collapsible"] + div div[role="button"]',
    '[data-testid="conversation-view"] [data-testid="worked-for-collapsible"] + div button',
    '[data-testid="conversation-view"] [data-testid="worked-for-collapsible"] + div div[role="button"]',
  ].join(', ');

  function insertTextIntoComposer(doc, prompt, scope) {
    const box = scope?.querySelector?.('[data-testid="agent-input-box"]') || doc.querySelector?.('[data-testid="agent-input-box"]');
    const ed = box?.querySelector?.('[contenteditable="true"], textarea');
    if (!ed) return false;
    try { ed.focus?.(); } catch {}
    if (ed.tagName === 'TEXTAREA') {
      try {
        const desc = Object.getOwnPropertyDescriptor(root.HTMLTextAreaElement?.prototype || {}, 'value');
        if (desc?.set) desc.set.call(ed, prompt); else ed.value = prompt;
        ed.dispatchEvent?.(new (root.InputEvent || root.Event)('input', { bubbles: true }));
        return true;
      } catch {}
    }
    try {
      if (typeof doc.execCommand === 'function' && doc.execCommand('insertText', false, prompt)) return true;
    } catch {}
    try {
      ed.textContent = prompt;
      ed.dispatchEvent?.(new (root.InputEvent || root.Event)('input', { bubbles: true, inputType: 'insertText', data: prompt }));
      return true;
    } catch {}
    return false;
  }

  function createSessionMastheadController(doc, hooks = {}) {
    const isSuspendedFn = typeof hooks.isSuspended === 'function' ? hooks.isSuspended : () => false;
    const getPolarityFn = typeof hooks.getPolarity === 'function' ? hooks.getPolarity : () => 'dark';
    let polarity = getPolarityFn() === 'light' ? 'light' : 'dark';
    let suspended = false, destroyed = false;
    let clockMode = 'analog', clockTimer = 0, rafId = 0;
    const views = new Map();
    const glyphs = new Map();
    const hiddenNatives = new Set();
    let t1Entry = null;

    try {
      if (root.localStorage?.getItem?.(CLOCK_MODE_KEY) === 'stacked') clockMode = 'stacked';
    } catch {}

    function buildDialSvg() {
      const svg = svgEl(doc, 'svg', { class: 'v4-masthead-dial-svg', width: 72, height: 72, viewBox: '0 0 100 100', 'aria-hidden': 'true' });
      const shellG = svgEl(doc, 'g', { class: 'v4-masthead-dial-shell' });
      shellG.appendChild(svgEl(doc, 'path', { class: 'v4-masthead-dial-shell-path', d: getInsetShapePath('Cookie12Sided', 0.025) }));
      const analogG = svgEl(doc, 'g', { class: 'v4-masthead-analog-layer' });
      const hourG = svgEl(doc, 'g', { class: 'v4-masthead-hand-hour', transform: 'rotate(0 50 50)' });
      hourG.appendChild(svgEl(doc, 'rect', { class: 'v4-masthead-hand-hour-rect', x: 46.375, y: 25.625, width: 7.25, height: 28, rx: 3.625, ry: 3.625 }));
      const minG = svgEl(doc, 'g', { class: 'v4-masthead-hand-minute', transform: 'rotate(0 50 50)' });
      minG.appendChild(svgEl(doc, 'rect', { class: 'v4-masthead-hand-minute-rect', x: 46.375, y: 18.625, width: 7.25, height: 35, rx: 3.625, ry: 3.625 }));
      const dotHov = svgEl(doc, 'g', { class: 'v4-masthead-dot-hover' }), dotPos = svgEl(doc, 'g', { class: 'v4-masthead-dot-pos', transform: 'rotate(180 50 50)' });
      dotPos.appendChild(svgEl(doc, 'circle', { class: 'v4-masthead-dot', cx: 50, cy: 16.5, r: 4.25 }));
      dotHov.appendChild(dotPos); analogG.appendChild(hourG); analogG.appendChild(minG); analogG.appendChild(dotHov);
      svg.appendChild(shellG); svg.appendChild(analogG);
      return { svg, hourG, minG, dotPos };
    }

    function createViewEntry(cv) {
      const el = mkEl(doc, 'header', 'v4-session-masthead', null, { [OWNED_ATTR]: '1', 'data-testid': 'borealis-session-masthead', 'aria-label': '\u4f1a\u8bdd\u5f00\u7bc7\u6249\u9875' });
      const dialBtn = mkEl(doc, 'button', 'v4-masthead-dial', null, { type: 'button', 'data-mode': clockMode, 'aria-pressed': String(clockMode === 'stacked'), title: '\u70b9\u51fb\u5207\u6362\u6a21\u62df\u8868\u76d8 / \u53e0\u5b57\u6570\u5b57\u949f' });
      const dial = buildDialSvg(), stacked = mkEl(doc, 'span', 'v4-masthead-stacked', null, { 'aria-hidden': 'true' });
      const hhEl = mkEl(doc, 'span', 'v4-masthead-stacked-hh', '00'), mmEl = mkEl(doc, 'span', 'v4-masthead-stacked-mm', '00');
      stacked.appendChild(hhEl); stacked.appendChild(mmEl); dialBtn.appendChild(dial.svg); dialBtn.appendChild(stacked);
      dialBtn.addEventListener('click', (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        clockMode = clockMode === 'analog' ? 'stacked' : 'analog';
        for (const rec of views.values()) { rec.dialBtn.setAttribute('data-mode', clockMode); rec.dialBtn.setAttribute('aria-pressed', String(clockMode === 'stacked')); }
        try { root.localStorage?.setItem?.(CLOCK_MODE_KEY, clockMode); } catch {}
      });
      const info = mkEl(doc, 'div', 'v4-masthead-info'), metaEl = mkEl(doc, 'div', 'v4-masthead-meta');
      const titleEl = mkEl(doc, 'h1', 'v4-masthead-title'), beans = mkEl(doc, 'div', 'v4-masthead-beans');
      const diffBtn = mkEl(doc, 'button', 'v4-masthead-bean is-diff', null, { type: 'button', 'data-has-diff': 'false' });
      const pmSvg = svgEl(doc, 'svg', { class: 'v4-masthead-bean-icon', width: 12, height: 12, viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.45, 'stroke-linecap': 'round', 'aria-hidden': 'true' });
      pmSvg.appendChild(svgEl(doc, 'path', { d: 'M8 2.8V9.2M4.8 6H11.2M4.8 12.4H11.2' }));
      const diffTxt = mkEl(doc, 'span', 'v4-masthead-bean-text', '\u5de5\u4f5c\u533a\u51c0\u7a7a');
      diffBtn.appendChild(pmSvg); diffBtn.appendChild(diffTxt);
      diffBtn.addEventListener('click', (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        const pane = cv.closest?.('[data-tiling-pane], [data-pane-id]') || cv;
        const card = pane.querySelector?.('[data-testid="changed-files-card"]') || doc.querySelector?.('[data-testid="changed-files-card"]');
        if (card) { card.scrollIntoView?.({ behavior: 'smooth', block: 'center' }); return; }
        doc.querySelector?.('[data-testid="toggle-aux-sidebar"]')?.click?.();
      });
      const swarmBtn = mkEl(doc, 'button', 'v4-masthead-bean is-swarm', null, { type: 'button', 'data-active': 'false' });
      swarmBtn.appendChild(mkEl(doc, 'span', 'v4-masthead-bean-dot', null, { 'aria-hidden': 'true' }));
      const swarmTxt = mkEl(doc, 'span', 'v4-masthead-bean-text', 'Swarm \u5f85\u547d');
      swarmBtn.appendChild(swarmTxt);
      swarmBtn.addEventListener('click', (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        const pane = cv.closest?.('[data-tiling-pane], [data-pane-id]') || doc;
        const pill = pane.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]') || doc.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]');
        if (pill) { pill.click(); return; }
        doc.querySelector?.('[data-testid="toggle-aux-sidebar"]')?.click?.();
      });
      beans.appendChild(diffBtn); beans.appendChild(swarmBtn);
      info.appendChild(metaEl); info.appendChild(titleEl); info.appendChild(beans);
      el.appendChild(dialBtn); el.appendChild(info);

      const starterDock = mkEl(doc, 'div', 'v4-starter-dock', null, { [OWNED_ATTR]: '1', 'data-testid': 'borealis-starter-dock', 'data-visible': 'false' });
      const sList = mkEl(doc, 'div', 'v4-starter-list', null, { role: 'group', 'aria-label': '\u7a7a\u4f1a\u8bdd\u5feb\u6377\u8d77\u6b65\u63d0\u793a' });
      for (let i = 0; i < STARTER_PILLS.length; i += 1) {
        const sp = STARTER_PILLS[i], b = mkEl(doc, 'button', 'v4-starter-pill', null, { type: 'button', 'data-starter-id': sp.id, title: sp.prompt });
        const gw = mkEl(doc, 'span', 'v4-starter-glyph', null, { 'aria-hidden': 'true' });
        const s = svgEl(doc, 'svg', { class: 'v4-starter-glyph-svg', width: 18, height: 18, viewBox: '0 0 100 100', 'aria-hidden': 'true' });
        s.appendChild(svgEl(doc, 'path', { class: 'v4-starter-glyph-path', d: getInsetShapePath(sp.shape, 0.04) }));
        gw.appendChild(s); b.appendChild(gw); b.appendChild(mkEl(doc, 'span', 'v4-starter-label', sp.label));
        b.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); insertTextIntoComposer(doc, sp.prompt, cv.closest?.('[data-tiling-pane], [data-pane-id]') || cv); });
        sList.appendChild(b);
      }
      starterDock.appendChild(sList);
      const entry = { el, starterDock, dialBtn, dial, hhEl, mmEl, metaEl, titleEl, diffBtn, diffTxt, swarmBtn, swarmTxt, repoName: '' };
      views.set(cv, entry);
      if (!clockTimer) scheduleClockTick();
      return entry;
    }

    function updateClock() {
      if (views.size === 0 || destroyed) return;
      const now = new Date(), h = now.getHours(), m = now.getMinutes();
      const hh = String(h).padStart(2, '0'), mm = String(m).padStart(2, '0');
      const hDeg = Number((((h % 12) * 30 + m * 0.5) % 360).toFixed(2));
      const mDeg = Number(((m * 6) % 360).toFixed(2));
      const dDeg = computeSmartDotDeg(hDeg, mDeg);
      const dateStr = formatDateZh(now);
      for (const mh of views.values()) {
        mh.dial.hourG.setAttribute('transform', `rotate(${hDeg} 50 50)`);
        mh.dial.minG.setAttribute('transform', `rotate(${mDeg} 50 50)`);
        mh.dial.dotPos.setAttribute('transform', `rotate(${dDeg} 50 50)`);
        if (mh.hhEl.textContent !== hh) mh.hhEl.textContent = hh;
        if (mh.mmEl.textContent !== mm) mh.mmEl.textContent = mm;
        const nextMeta = mh.repoName ? `${dateStr} \u00b7 ${mh.repoName}` : dateStr;
        if (mh.metaEl.textContent !== nextMeta) mh.metaEl.textContent = nextMeta;
      }
    }

    function clearClockTimer() { if (clockTimer) { root.clearTimeout?.(clockTimer); clockTimer = 0; } }
    function scheduleClockTick() {
      clearClockTimer();
      if (destroyed || doc?.hidden || views.size === 0) return;
      const now = new Date();
      const ms = Math.max(200, (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 40);
      clockTimer = root.setTimeout?.(() => { clockTimer = 0; if (!destroyed && !doc?.hidden) { updateClock(); scheduleClockTick(); } }, ms) || 0;
    }

    function readLiveSessionMeta(cv, isMultiPane) {
      const pane = cv.closest?.('[data-tiling-pane], [data-pane-id]') || null;
      const scope = pane || cv;
      const segSource = pane || (!isMultiPane ? doc : cv);
      const crumbs = Array.from(segSource.querySelectorAll?.('nav[aria-label="Breadcrumb"] [data-testid="breadcrumb-segment"]') || []);
      const curCrumb = crumbs.find((c) => c.getAttribute?.('aria-current') === 'page') || (crumbs.length > 0 ? crumbs[crumbs.length - 1] : null);
      const barTitle = scope.querySelector?.('[data-testid="pane-titlebar"] [data-testid="conversation-title"], [data-testid="pane-titlebar"] h1')
        || (!isMultiPane ? doc.querySelector?.('[data-testid="title-menu-bar"] [data-testid="breadcrumb-title"], [data-testid="pane-titlebar"] [data-testid="conversation-title"]') : null);
      const selRow = !isMultiPane ? doc.querySelector?.('[data-testid="conversation-row-sidebar"][data-selected="true"]') : null;
      const rawTitle = extractCleanLabel(curCrumb) || extractCleanLabel(barTitle) || extractCleanLabel(selRow);
      const title = rawTitle ? rawTitle.slice(0, 72) : '\u5f53\u524d\u4f1a\u8bdd';

      const prevCrumb = crumbs.length >= 2 ? crumbs[crumbs.length - 2] : null;
      const wsEl = scope.querySelector?.('[data-testid="breadcrumb-workspace"], [data-testid="workspace-title"]')
        || (!isMultiPane ? doc.querySelector?.('[data-testid="breadcrumb-workspace"], [data-testid="workspace-title"]') : null);
      const repo = (extractCleanLabel(prevCrumb) || extractCleanLabel(wsEl)).slice(0, 36);

      const diffBtns = scope.querySelectorAll?.('[data-testid="changed-files-card"] button[data-diff-action="accept"], [data-testid="changed-files-card"] [data-testid="changed-file-row"]');
      const subSel = '[data-testid="subagent-node"], [data-ag-br-swarm-glyph="1"]';
      const subSource = pane ? pane.querySelectorAll?.(subSel) : doc.querySelectorAll?.(subSel);
      const subNodes = subSource && subSource.length ? subSource : (!isMultiPane ? (doc.querySelectorAll?.(subSel) || []) : []);
      let activeSwarm = 0;
      const subSeen = new Set();
      for (let i = 0; i < subNodes.length; i += 1) {
        const sn = subNodes[i];
        if (!sn || subSeen.has(sn)) continue;
        subSeen.add(sn);
        if (isSubagentRunning(sn)) activeSwarm += 1;
      }
      const hasMsgs = Boolean(cv.querySelector?.('[data-testid="user-input-step"], [data-testid="planner-response-text"], [data-testid="agent-response"]'));
      return { title, repo, pendingDiff: diffBtns ? diffBtns.length : 0, activeSwarm, isEmpty: !hasMsgs };
    }

    function unmountViewEntry(cv) {
      const rec = views.get(cv);
      if (!rec) return;
      try { rec.el?.remove?.(); } catch {}
      try { rec.starterDock?.remove?.(); } catch {}
      views.delete(cv);
    }

    function syncMastheadDom() {
      const cvs = doc.querySelector?.('.agy-home') ? [] : Array.from(doc.querySelectorAll?.('[data-testid="conversation-view"]') || []);
      const alive = new Set(cvs);
      for (const cv of Array.from(views.keys())) if (!alive.has(cv) || cv.isConnected === false) unmountViewEntry(cv);
      if (cvs.length === 0) { clearClockTimer(); return; }
      const isMulti = cvs.length > 1;
      for (let i = 0; i < cvs.length; i += 1) {
        const cv = cvs[i], vp = cv.querySelector?.('[data-testid="autoscroll-viewport"]');
        const inner = (vp && Array.from(vp.children || []).find((c) => c.tagName === 'DIV')) || vp;
        if (!inner) continue;
        const mh = views.get(cv) || createViewEntry(cv), meta = readLiveSessionMeta(cv, isMulti);
        mh.repoName = meta.repo;
        if (mh.titleEl.textContent !== meta.title) mh.titleEl.textContent = meta.title;
        setAttr(mh.diffBtn, 'data-has-diff', meta.pendingDiff > 0 ? 'true' : 'false');
        const dLbl = meta.pendingDiff > 0 ? `${meta.pendingDiff} \u5904\u5f85\u5ba1` : '\u5de5\u4f5c\u533a\u51c0\u7a7a';
        if (mh.diffTxt.textContent !== dLbl) mh.diffTxt.textContent = dLbl;
        setAttr(mh.swarmBtn, 'data-active', meta.activeSwarm > 0 ? 'true' : 'false');
        const sLbl = meta.activeSwarm > 0 ? `Swarm \u00b7 ${meta.activeSwarm} \u6d3b\u8dc3` : 'Swarm \u5f85\u547d';
        if (mh.swarmTxt.textContent !== sLbl) mh.swarmTxt.textContent = sLbl;
        if (mh.el.parentNode !== inner) { if (inner.firstChild) inner.insertBefore(mh.el, inner.firstChild); else inner.appendChild(mh.el); }
        setAttr(mh.starterDock, 'data-visible', meta.isEmpty ? 'true' : 'false');
        mh.starterDock.hidden = !meta.isEmpty;
        if (meta.isEmpty) { if (mh.starterDock.parentNode !== inner) inner.appendChild(mh.starterDock); }
        else if (mh.starterDock.parentNode) mh.starterDock.remove();
      }
      updateClock();
    }

    function sizeCanvas(cv, size) {
      const dpr = Math.min(2, Number(root.devicePixelRatio) || 1);
      const px = Math.round(size * dpr);
      if (cv.width !== px) cv.width = px;
      if (cv.height !== px) cv.height = px;
      const cssPx = `${size}px`;
      if (cv.style.width !== cssPx) cv.style.width = cssPx;
      if (cv.style.height !== cssPx) cv.style.height = cssPx;
      return dpr;
    }

    function hideNodeNativeVisuals(node) {
      const mark = (el) => {
        if (el.style?.display === 'none' && !el.matches?.(SELF_HIDE_SEL)) return;
        if (el.getAttribute(HIDDEN_ATTR) !== '1') { el.setAttribute(HIDDEN_ATTR, '1'); hiddenNatives.add(el); }
      };
      const hideTargets = node.querySelectorAll?.('.ag-br-status-slot, .ag-br-tool-icon, [data-testid="status-loading-spinner"], [data-testid="status-task-running"], [data-testid="task-running-spinner"], .animate-spin');
      if (hideTargets) for (let i = 0; i < hideTargets.length; i += 1) if (!hideTargets[i].closest?.('.ag-br-swarm-glyph-slot')) mark(hideTargets[i]);
      const svgs = node.querySelectorAll?.('svg:not([data-ag-prism-theme-pack-owned="1"])');
      if (svgs) for (let i = 0; i < svgs.length; i += 1) if (!svgs[i].closest?.(`[${OWNED_ATTR}="1"]`) && !isTrailingChevron(svgs[i], node)) mark(svgs[i]);
    }

    const AUX_SUBAGENT_TXT_RE = /\b(swarm|worker|coordinator|orchestrator|subagent|explore|research|browser|coder|review|agent|eng-|ws-|home-|sidebar-|native-|craft)\b|\u5b50\u4ee3\u7406|\u5b50\u667a\u80fd\u4f53|\u5e2d\u4f4d/i;

    function collectSubagentGlyphTargets(sg) {
      const directNodes = Array.from(doc.querySelectorAll?.('[data-testid="subagent-node"], [data-side-panel-body] [data-testid*="subagent"], [data-testid="aux-pane-split"] [data-testid*="subagent"]') || []);
      const convCands = Array.from(doc.querySelectorAll?.(CONV_SUBAGENT_CAND_SEL) || []);
      const auxSpinners = Array.from(doc.querySelectorAll?.('[data-side-panel-body] [data-testid="status-loading-spinner"], [data-side-panel-body] [data-testid="status-task-running"], [data-testid="aux-pane-split"] [data-testid="status-loading-spinner"], [data-testid="aux-pane-split"] [data-testid="status-task-running"]') || []);
      const matched = [];
      const seen = new Set();
      const skipRow = (n) => {
        const tid = String(n?.getAttribute?.('data-testid') || '').toLowerCase();
        if (tid === 'subagent-stop' || tid === 'subagent-group-collapsible') return true;
        return Boolean(sg?.isExpandMoreButton?.(extractCleanLabel(n)));
      };
      for (let i = 0; i < directNodes.length; i += 1) {
        const n = directNodes[i];
        if (!n || seen.has(n) || skipRow(n) || n.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        seen.add(n);
        matched.push(n);
      }
      /* Defect 5: Expanded aux-pane / side-panel-body Subagents rows (even when lacking subagent-node testid) */
      for (let i = 0; i < auxSpinners.length; i += 1) {
        const sp = auxSpinners[i];
        if (!sp || sp.closest?.('[data-testid="conversation-view"], [data-testid="background-task-row"], [data-testid="step-plan"]')) continue;
        const row = sp.closest?.('[data-testid="subagent-node"], [data-testid*="subagent"], button, [role="button"], [role="listitem"], li, a') || sp.parentElement;
        if (!row || seen.has(row) || skipRow(row) || row.closest?.(`[${OWNED_ATTR}="1"]`)) continue;
        const txt = extractCleanLabel(row);
        if (txt.length >= 2 && txt.length <= 160 && (AUX_SUBAGENT_TXT_RE.test(txt) || row.getAttribute?.('data-testid')?.includes?.('subagent'))) {
          seen.add(row);
          matched.push(row);
        }
      }
      const convMatches = [];
      for (let i = 0; i < convCands.length; i += 1) {
        const n = convCands[i];
        if (!n || seen.has(n) || skipRow(n) || n.closest?.(`[${OWNED_ATTR}="1"]`) || n.closest?.('[data-testid="overview-panel"], [data-side-panel-body]')) continue;
        if (sg ? sg.isSubagentLaunchRow(n) : n.getAttribute?.('data-testid') === 'subagent-node') convMatches.push(n);
      }
      /* Keep innermost matching row so an outer container never steals glyph from its child row */
      for (let i = 0; i < convMatches.length; i += 1) {
        const n = convMatches[i];
        let hasInner = false;
        for (let j = 0; j < convMatches.length; j += 1) {
          if (i !== j && n.contains?.(convMatches[j])) { hasInner = true; break; }
        }
        if (!hasInner && !seen.has(n)) { seen.add(n); matched.push(n); }
      }
      return matched;
    }

    function setAttr(el, k, v) {
      if (v == null) { if (el.hasAttribute?.(k)) el.removeAttribute(k); }
      else if (el.getAttribute?.(k) !== v) el.setAttribute(k, v);
    }

    function syncOverviewSwarmGlyphs() {
      const sg = mods.swarmGlyphs;
      const nodes = collectSubagentGlyphTargets(sg);
      const alive = new Set(nodes);
      for (const [n, rec] of Array.from(glyphs.entries())) {
        if (!alive.has(n) || n.isConnected === false) {
          try { rec.wrap?.remove?.(); n?.removeAttribute?.(GLYPH_CLAIM_ATTR); n?.removeAttribute?.('data-ag-br-member-kind'); n?.removeAttribute?.('data-ag-br-subagent-role'); } catch {}
          glyphs.delete(n);
        }
      }
      let activeGlyphCount = 0;
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i], kind = sg ? sg.classifyMemberKind(node) : 'subagent';
        const role = kind === 'subagent' ? (sg ? sg.resolveSubagentRole(node.getAttribute?.('data-subagent-role') || `${extractCleanLabel(node)} ${node.getAttribute?.('aria-label') || ''}`) : 'self') : '';
        const running = isSubagentRunning(node), size = kind === 'subagent' ? 18 : 20;
        if (running) activeGlyphCount += 1;
        const wantMode = running || typeof sg?.createStaticSubagentSvg !== 'function' ? 'canvas' : 'svg';
        setAttr(node, 'data-ag-br-member-kind', kind); setAttr(node, 'data-ag-br-subagent-role', role || null); setAttr(node, GLYPH_CLAIM_ATTR, '1');
        hideNodeNativeVisuals(node);

        let rec = glyphs.get(node);
        if (!rec) {
          const wrapAttrs = { [OWNED_ATTR]: '1', 'data-testid': 'borealis-swarm-glyph', 'data-member-kind': kind, 'aria-hidden': 'true' };
          if (role) wrapAttrs['data-subagent-role'] = role;
          const wrap = mkEl(doc, 'span', 'ag-br-swarm-glyph-slot ag-br-swarm-glyph', null, wrapAttrs);
          if (node.firstChild) node.insertBefore(wrap, node.firstChild); else node.appendChild(wrap);
          rec = { wrap, mode: '', canvas: null, ctx: null, svg: null, svgKey: '', kind, role, running, size };
          glyphs.set(node, rec);
        } else {
          rec.kind = kind; rec.role = role; rec.running = running; rec.size = size;
          setAttr(rec.wrap, 'data-member-kind', kind); setAttr(rec.wrap, 'data-subagent-role', role || null);
          if (rec.wrap.parentNode === node && node.firstChild !== rec.wrap) node.insertBefore(rec.wrap, node.firstChild);
        }
        if (wantMode === 'svg') {
          const nextKey = `${kind}:${role}:${size}:${polarity}`;
          if (rec.mode !== 'svg' || rec.svgKey !== nextKey) {
            if (rec.canvas) { try { rec.canvas.remove(); } catch {} rec.canvas = null; rec.ctx = null; }
            if (rec.svg) { try { rec.svg.remove(); } catch {} rec.svg = null; }
            const svg = sg.createStaticSubagentSvg(doc, kind, role || 'self', size, sg.PALETTE[polarity] || sg.PALETTE.dark);
            rec.wrap.appendChild(svg); rec.svg = svg; rec.svgKey = nextKey; rec.mode = 'svg';
          }
        } else if (rec.mode !== 'canvas') {
          if (rec.svg) { try { rec.svg.remove(); } catch {} rec.svg = null; rec.svgKey = ''; }
          const canvas = mkEl(doc, 'canvas', 'ag-br-swarm-glyph-cv');
          rec.wrap.appendChild(canvas); rec.canvas = canvas;
          rec.ctx = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null; rec.mode = 'canvas';
        }
      }

      let pill = doc.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]');
      if (activeGlyphCount > 0 && (!pill || pill.getAttribute('data-standby') === 'true')) {
        try { mods.syncTopbarSwarmPill?.(); } catch {}
        pill = doc.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]');
      }
      if (pill) {
        const dot = pill.querySelector?.('.ag-br-swarm-dot');
        if (dot) {
          let cv = dot.querySelector?.('canvas.ag-br-t1-cv');
          if (!cv) { cv = mkEl(doc, 'canvas', 'ag-br-t1-cv', null, { [OWNED_ATTR]: '1', 'aria-hidden': 'true' }); dot.appendChild(cv); dot.setAttribute('data-t1', '1'); }
          const m = String(pill.textContent || '').match(/(\d+)/);
          const active = pill.getAttribute('data-standby') === 'true' ? 0 : (m ? Number(m[1]) : 1);
          const prevKey = t1Entry && t1Entry.canvas === cv ? t1Entry.staticKey : '';
          t1Entry = { canvas: cv, ctx: typeof cv.getContext === 'function' ? cv.getContext('2d') : null, active, staticKey: active > 0 ? '' : prevKey };
        }
      } else { t1Entry = null; }
    }

    function paintGlyphs(nowMs) {
      const sg = mods.swarmGlyphs;
      if (!sg) return;
      const pal = sg.PALETTE[polarity] || sg.PALETTE.dark;
      const reduced = Boolean(suspended || isSuspendedFn());
      const tSec = nowMs * 0.001;
      for (const rec of glyphs.values()) {
        if (rec.mode !== 'canvas' || !rec.ctx) continue;
        const dpr = sizeCanvas(rec.canvas, rec.size);
        rec.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rec.ctx.clearRect(0, 0, rec.size, rec.size);
        if (rec.kind === 'subagent') sg.drawSubagentGlyph(rec.ctx, rec.size, rec.role || 'self', rec.running, tSec, pal, reduced);
        else sg.drawSwarmMember(rec.ctx, rec.size, rec.kind, rec.running, tSec, pal, reduced);
      }
      if (t1Entry?.ctx && t1Entry.canvas?.isConnected !== false) {
        const stKey = t1Entry.active <= 0 ? `${polarity}:0` : '';
        if (stKey && t1Entry.staticKey === stKey) return;
        const dpr = sizeCanvas(t1Entry.canvas, 13);
        t1Entry.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        t1Entry.ctx.clearRect(0, 0, 13, 13);
        sg.drawT1Matrix(t1Entry.ctx, t1Entry.active, tSec, pal, reduced);
        t1Entry.staticKey = stKey;
      }
    }

    function hasActiveGlyphs() {
      if (t1Entry && t1Entry.active > 0) return true;
      for (const rec of glyphs.values()) if (rec.running) return true;
      return false;
    }

    function stopRaf() { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } }
    function tickRaf(now) {
      rafId = 0;
      if (destroyed || suspended || isSuspendedFn() || doc?.hidden || !hasActiveGlyphs()) return;
      paintGlyphs(now);
      if (typeof root.requestAnimationFrame === 'function') rafId = root.requestAnimationFrame(tickRaf);
    }
    function ensureRaf() {
      paintGlyphs(typeof root.performance?.now === 'function' ? root.performance.now() : Date.now());
      if (destroyed || suspended || isSuspendedFn() || doc?.hidden || !hasActiveGlyphs()) { stopRaf(); return; }
      if (rafId) return;
      if (typeof root.requestAnimationFrame === 'function') rafId = root.requestAnimationFrame(tickRaf);
    }

    const onVis = () => {
      if (destroyed) return;
      if (doc?.hidden) { clearClockTimer(); stopRaf(); }
      else { updateClock(); scheduleClockTick(); ensureRaf(); }
    };
    doc?.addEventListener?.('visibilitychange', onVis);

    return {
      sync(nextPol, nextSusp, opts) {
        if (destroyed) return;
        polarity = nextPol === 'light' ? 'light' : 'dark';
        if (typeof nextSusp === 'boolean') suspended = nextSusp;
        if (!opts || !opts.glyphsOnly) syncMastheadDom();
        syncOverviewSwarmGlyphs();
        if (suspended || isSuspendedFn()) { stopRaf(); paintGlyphs(0); }
        else ensureRaf();
      },
      setSuspended(flag) {
        suspended = Boolean(flag);
        if (suspended) stopRaf();
        else ensureRaf();
      },
      getDebugState: () => {
        let canvasGlyphCount = 0, svgGlyphCount = 0;
        for (const rec of glyphs.values()) {
          if (rec.mode === 'canvas') canvasGlyphCount += 1;
          else if (rec.mode === 'svg') svgGlyphCount += 1;
        }
        return {
          mounted: views.size > 0,
          viewCount: views.size,
          clockMode,
          starterVisible: Array.from(views.values()).some((v) => v.starterDock && !v.starterDock.hidden),
          glyphCount: glyphs.size,
          canvasGlyphCount,
          svgGlyphCount,
          rafActive: Boolean(rafId),
        };
      },
      destroy() {
        destroyed = true; clearClockTimer(); stopRaf();
        doc?.removeEventListener?.('visibilitychange', onVis);
        for (const cv of Array.from(views.keys())) unmountViewEntry(cv);
        for (const [n, rec] of Array.from(glyphs.entries())) {
          try { rec.wrap?.remove?.(); n?.removeAttribute?.(GLYPH_CLAIM_ATTR); n?.removeAttribute?.('data-ag-br-member-kind'); n?.removeAttribute?.('data-ag-br-subagent-role'); } catch {}
        }
        glyphs.clear();
        if (t1Entry?.canvas) try { t1Entry.canvas.parentNode?.removeAttribute?.('data-t1'); t1Entry.canvas.remove(); } catch {}
        t1Entry = null;
        for (const n of hiddenNatives) try { n?.removeAttribute?.(HIDDEN_ATTR); } catch {}
        hiddenNatives.clear();
      },
    };
  }

  mods.createSessionMastheadController = createSessionMastheadController;
})(typeof window !== 'undefined' ? window : globalThis);
