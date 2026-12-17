(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const TWO_PI = Math.PI * 2, SQRT3 = Math.sqrt(3), FLOW_PERIOD_SEC = 1.8;
  const EXACT_ROLES = new Set(['research', 'browser', 'coder', 'review', 'image', 'self']);
  const ga = (e, k) => e?.getAttribute?.(k);
  const ap = (p, ...cs) => { for (let i = 0; i < cs.length; i += 1) if (cs[i]) p.appendChild(cs[i]); return p; };
  const bz = (c, a, b, e, f, g, h) => c.bezierCurveTo(a, b, e, f, g, h);

  const mkPal = (cobalt, rgb, sa, ma, core, dm, da, ba, hh, hd, sage) => Object.freeze({
    cobalt, cobaltRgb: rgb, cobaltSoft: `rgba(${rgb},${sa})`, cobaltSoftA: sa, cobaltMuted: `rgba(${rgb},${ma})`, cobaltMutedA: ma,
    coreInk: core, dormantInk: `rgba(${dm},${da})`, standbyBead: `rgba(${dm},${ba})`, hexHairline: hh, hexDormant: `rgba(${dm},${hd})`, sage,
  });
  const PRESET_ACCENT = { 'dark:deep_night': '#4FC3E8', 'dark:terracotta': '#E6915C', 'dark:porcelain': '#5EC4A6', 'dark:lilac_mint': '#A98EF5', 'light:terracotta': '#C25E28', 'light:porcelain': '#1D836B', 'light:lilac_mint': '#7350C4', 'light:deep_night': '#2B76A8' };
  const palCache = new Map();
  const resolvePal = (pol, pr) => {
    const isD = pol === 'dark', d = isD ? 'dark' : 'light', fb = isD ? 'deep_night' : 'terracotta', cur = pr || root?.document?.documentElement?.getAttribute?.('data-ag-borealis-preset') || fb;
    const key = PRESET_ACCENT[`${d}:${cur}`] ? `${d}:${cur}` : `${d}:${fb}`;
    if (palCache.has(key)) return palCache.get(key);
    const hx = PRESET_ACCENT[key], n = parseInt(hx.slice(1), 16), rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    const p = isD ? mkPal(hx, rgb, 0.44, 0.26, '#F2F3F5', '200,204,214', 0.54, 0.34, 'rgba(255,255,255,0.06)', 0.24, '#52C48A') : mkPal(hx, rgb, 0.36, 0.22, '#18191C', '43,46,54', 0.48, 0.28, 'rgba(24,25,28,0.06)', 0.20, '#249A64');
    palCache.set(key, p); return p;
  };
  const PALETTE = Object.freeze({ get dark() { return resolvePal('dark'); }, get light() { return resolvePal('light'); } });

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smoothstep = (e0, e1, x) => { if (e1 === e0) return x < e0 ? 0 : 1; const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
  const cobaltRgba = (p, a) => `rgba(${p.cobaltRgb},${clamp01(a).toFixed(3)})`;
  const computeFlow = (tSec, red) => { const s = red ? 0.45 : tSec, ph = (TWO_PI * s) / FLOW_PERIOD_SEC; return { thetaDeg: 200 * s + 28 * Math.sin(ph), breath: 0.5 - 0.5 * Math.cos(ph) }; };

  function resolveSubagentRole(roleOrType) {
    const n = String(roleOrType || '').trim().toLowerCase();
    if (EXACT_ROLES.has(n)) return n;
    if (/research|scout|explore|search|\bread|grep|find|investigat|\u8c03\u7814|\u63a2\u7d22|\u641c\u7d22|\u4fa6\u5bdf|\u68c0\u7d22|\u53ea\u8bfb/.test(n)) return 'research';
    if (/browser|\bweb\b|playwright|chrome|\bdom\b|\bpage\b|crawl|\bcdp\b|\u6d4f\u89c8\u5668|\u7f51\u9875|\u622a\u56fe/.test(n)) return 'browser';
    if (/coder|\bcode|build|impl|\bdev\b|\beng\b|edit|refactor|write|patch|craft|\u7f16\u7801|\u65bd\u5de5|\u5b9e\u73b0|\u91cd\u6784|\u4fee\u590d/.test(n)) return 'coder';
    if (/review|\bqa\b|audit|verify|check|\btest|shield|guard|lint|monitor|\u5ba1\u67e5|\u590d\u5ba1|\u9a8c\u6536|\u6d4b\u8bd5|\u5b88\u536b|\u95e8\u7981/.test(n)) return 'review';
    if (/image|\bimg\b|\bart\b|design|visual|render|photo|draw|figma|imagen|\u89c6\u89c9|\u751f\u56fe|\u8bbe\u8ba1|\u6d77\u62a5|\u6e32\u67d3/.test(n)) return 'image';
    return 'self';
  }

  const EXPAND_MORE_RE = /^(?:show\s+\d+\s+more|see\s+all|view\s+all|load\s+more|\+\s*\d+\s+more|\u67e5\u770b\u5168\u90e8|\u5c55\u5f00\u66f4\u591a|\u663e\u793a\u66f4\u591a|\u663e\u793a\u5176\u4f59)/i;
  const LAUNCH_START_RE = /^(?:started|launched|invoked|spawning|delegated|running\s+subagent|subagent)\b|^(?:\u5df2\u542f\u52a8|\u542f\u52a8\u4e86|\u542f\u52a8\s*\d*\s*\u4e2a?\u5b50|\u8c03\u7528\u5b50|\u8fd0\u884c\u5b50|\u6d3e\u53d1\u5b50)/i;
  const LAUNCH_NON_SUB_RE = /^started\s+(?:terminal|command|shell|server|build|dev\s+server|background\s+command)\b/i;
  const SUBAGENT_SUMMARY_RE = /^\s*\d+\s+subagents?\s+running\b|^\s*\d+\s*\u4e2a\u5b50(?:\u4ee3\u7406|\u667a\u80fd\u4f53)/i;
  const NATIVE_SPIN_SEL = '[data-testid="status-loading-spinner"], [data-testid="status-task-running"], [data-testid="task-running-spinner"], .animate-spin';
  const SELF_HIDE_SEL = '[data-ag-br-status-replaced="1"], [data-ag-br-swarm-hidden-native="1"], [data-ag-br-orig-icon-hidden="1"]';

  const isNativeSpinnerAlive = (sp) => Boolean(sp && sp.isConnected !== false && !sp.hidden && !sp.closest?.('[data-ag-prism-theme-pack-owned="1"]')
    && (sp.style?.display !== 'none' || sp.matches?.(SELF_HIDE_SEL) || sp.closest?.(SELF_HIDE_SEL)));

  function hasLiveNativeSpinner(node) {
    if (!node) return false;
    if (typeof node.querySelector === 'function') {
      const f = node.querySelector(NATIVE_SPIN_SEL);
      if (!f) return false;
      if (isNativeSpinnerAlive(f)) return true;
    }
    if (typeof node.querySelectorAll !== 'function') return false;
    const list = node.querySelectorAll(NATIVE_SPIN_SEL);
    for (let i = 0; i < list.length; i += 1) if (isNativeSpinnerAlive(list[i])) return true;
    return false;
  }

  const isExpandMoreButton = (txt) => EXPAND_MORE_RE.test(String(txt || '').replace(/\s+/g, ' ').trim());

  const SKIP_TID = new Set(['worked-for-collapsible', 'thinking-collapsible-trigger', 'step-plan-item', 'subagent-stop', 'subagent-group-collapsible']);
  function isSubagentLaunchRow(el) {
    if (!el || el.nodeType === 3) return false;
    const tid = String(ga(el, 'data-testid') || '').toLowerCase();
    if (SKIP_TID.has(tid)) return false;
    const txt = String(el.textContent || '').replace(/\s+/g, ' ').trim();
    if (isExpandMoreButton(txt)) return false;
    if (tid === 'subagent-node' || tid === 'subagent-row' || tid === 'subagent-call-row' || tid.includes('subagent')) return true;
    if (txt.length < 4 || txt.length > 180 || SUBAGENT_SUMMARY_RE.test(txt)) return false;
    if (LAUNCH_START_RE.test(txt) && !LAUNCH_NON_SUB_RE.test(txt)) return true;
    return /\bsubagent\b|\u5b50\u4ee3\u7406|\u5b50\u667a\u80fd\u4f53/i.test(txt) && hasLiveNativeSpinner(el);
  }

  function classifyMemberKind(node) {
    const exp = String(ga(node, 'data-member-kind') || '').toLowerCase();
    if (exp === 'coordinator' || exp === 'worker' || exp === 'subagent') return exp;
    const txt = String(node?.textContent || '').replace(/\s+/g, ' ').trim();
    if (LAUNCH_START_RE.test(txt) && !node?.closest?.('[data-testid="overview-panel"]')) return 'subagent';
    const full = `${txt} ${ga(node, 'aria-label') || ''}`.toLowerCase();
    if (/\b(coordinator|orchestrator)\b|\u534f\u8c03|\u603b\u63a7/.test(full)) return 'coordinator';
    if (/\b(swarm|worker|craft|eng-[a-z]|ws-|home-|sidebar-|native-|monitor)\b|\u5e2d\u4f4d/.test(full)) return 'worker';
    return 'subagent';
  }

  function drawPill(c, x1, y1, x2, y2, r, col) {
    c.save(); c.beginPath();
    if (Math.hypot(x2 - x1, y2 - y1) < 0.08) { c.arc(x1, y1, r, 0, TWO_PI); c.fillStyle = col; c.fill(); }
    else { c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = r * 2; c.lineCap = 'round'; c.stroke(); }
    c.restore();
  }

  function traceCap(c, x1, y1, x2, y2, r) {
    const dx = x2 - x1, dy = y2 - y1;
    if (Math.hypot(dx, dy) < 0.04) { c.moveTo(x1 + r, y1); c.arc(x1, y1, r, 0, TWO_PI, false); c.closePath(); return; }
    const a = Math.atan2(dy, dx), px = -Math.sin(a) * r, py = Math.cos(a) * r;
    c.moveTo(x1 - px, y1 - py); c.lineTo(x2 - px, y2 - py); c.arc(x2, y2, r, a - Math.PI / 2, a + Math.PI / 2, false);
    c.lineTo(x1 + px, y1 + py); c.arc(x1, y1, r, a + Math.PI / 2, a - Math.PI / 2, false); c.closePath();
  }

  const dot = (c, p, r, col) => drawPill(c, p.x, p.y, p.x, p.y, r, col);
  const T1_PTS = [{ x: 3.65, y: 3.65 }, { x: 9.35, y: 3.65 }, { x: 9.35, y: 9.35 }, { x: 3.65, y: 9.35 }];
  const T1_EDGES = [[T1_PTS[0], T1_PTS[1]], [T1_PTS[1], T1_PTS[2]], [T1_PTS[2], T1_PTS[3]], [T1_PTS[3], T1_PTS[0]]];
  function drawT1Matrix(c, activeCount, tSec, pal, reduced) {
    const [p0, p1, p2, p3] = T1_PTS;
    if (activeCount <= 0) { for (let i = 0; i < 4; i += 1) dot(c, T1_PTS[i], 1.85, pal.standbyBead); return; }
    if (activeCount === 1) {
      if (reduced) {
        dot(c, p2, 2, pal.cobaltMuted); dot(c, p3, 2, pal.cobaltMuted);
        drawPill(c, p0.x, p0.y, p1.x, p1.y, 2, pal.cobalt);
        return;
      }
      const ef = (tSec / FLOW_PERIOD_SEC) * 4, idx = ((Math.floor(ef) % 4) + 4) % 4, f = ef - Math.floor(ef);
      const hd = smoothstep(0, 0.55, f), tl = smoothstep(0.45, 1, f), [a, b] = T1_EDGES[idx];
      dot(c, T1_PTS[(idx + 2) % 4], 2, pal.cobaltMuted); dot(c, T1_PTS[(idx + 3) % 4], 2, pal.cobaltMuted);
      const aA = smoothstep(0.58, 0.96, f) * pal.cobaltMutedA, aB = (1 - smoothstep(0.04, 0.42, f)) * pal.cobaltMutedA;
      if (aA > 0.01) dot(c, a, 2, cobaltRgba(pal, aA));
      if (aB > 0.01) dot(c, b, 2, cobaltRgba(pal, aB));
      drawPill(c, a.x + (b.x - a.x) * tl, a.y + (b.y - a.y) * tl, a.x + (b.x - a.x) * hd, a.y + (b.y - a.y) * hd, 2, pal.cobalt);
      return;
    }
    const u = reduced ? 0.25 : (tSec / FLOW_PERIOD_SEC + 0.25) % 1, isH = u < 0.5, sv = Math.sin((isH ? u : u - 0.5) * TWO_PI), ext = sv * sv, hl = 2.85 * ext;
    const cm = smoothstep(-0.12, 0.12, isH ? ext : -ext), p1A = pal.cobaltSoftA + (1 - pal.cobaltSoftA) * cm, p3A = 1 + (pal.cobaltSoftA - 1) * cm;
    const dx = isH ? hl : 0, dy = isH ? 0 : hl;
    const qA = isH ? p3 : p1, qB = isH ? p1 : p3, aA = isH ? p3A : p1A, aB = isH ? p1A : p3A;
    if (ext < 0.12) {
      drawPill(c, qA.x, qA.y, qA.x + dx, qA.y + dy, 2, cobaltRgba(pal, aA));
      drawPill(c, p2.x, p2.y, p2.x - dx, p2.y - dy, 2, pal.cobaltSoft);
      drawPill(c, p0.x, p0.y, p0.x + dx, p0.y + dy, 2, pal.cobalt);
      drawPill(c, qB.x, qB.y, qB.x - dx, qB.y - dy, 2, cobaltRgba(pal, aB));
    } else {
      c.save(); c.beginPath(); traceCap(c, qA.x, qA.y, qA.x + dx, qA.y + dy, 2); traceCap(c, p2.x - dx, p2.y - dy, p2.x, p2.y, 2);
      c.fillStyle = pal.cobaltSoft; c.fill('nonzero'); c.restore();
      drawPill(c, p0.x, p0.y, p0.x + dx, p0.y + dy, 2, pal.cobalt);
      drawPill(c, qB.x, qB.y, qB.x - dx, qB.y - dy, 2, pal.cobalt);
    }
  }

  function fillStar(c, r, col) {
    const a = r * 0.195;
    c.beginPath(); c.moveTo(0, -r);
    bz(c, 0, -a, a, 0, r, 0); bz(c, a, 0, 0, a, 0, r); bz(c, 0, a, -a, 0, -r, 0); bz(c, -a, 0, 0, -a, 0, -r);
    c.closePath(); c.fillStyle = col; c.fill();
  }

  function buildHex(sz) {
    const sc = sz / 20, cx = sz * 0.5, cy = sz * 0.5, cr = 1.65 * sc, dc = 8.45 * sc - (cr * 2) / SQRT3, al = cr * (Math.PI / 3), sl = al + dc;
    const cs = [], va = [];
    for (let k = 0; k < 6; k += 1) { const a = -Math.PI / 2 + k * (Math.PI / 3); va.push(a); cs.push({ x: cx + dc * Math.cos(a), y: cy + dc * Math.sin(a) }); }
    return { cr, dc, al, sl, per: 6 * sl, cs, va };
  }
  const HEX_20 = buildHex(20);

  function sampleHex(g, sn) {
    let d = (((sn % 1) + 1) % 1) * g.per + g.al * 0.5;
    if (d >= g.per) d -= g.per;
    const k = Math.min(5, Math.floor(d / g.sl)), loc = d - k * g.sl, c0 = g.cs[k], va = g.va[k];
    if (loc <= g.al) { const a = va - Math.PI / 6 + (loc / g.al) * (Math.PI / 3); return { x: c0.x + g.cr * Math.cos(a), y: c0.y + g.cr * Math.sin(a) }; }
    const c1 = g.cs[(k + 1) % 6], na = va + Math.PI / 6, u = (loc - g.al) / g.dc;
    return { x: c0.x + (c1.x - c0.x) * u + Math.cos(na) * g.cr, y: c0.y + (c1.y - c0.y) * u + Math.sin(na) * g.cr };
  }

  function strokeHex(c, g, lw, col) {
    c.save(); c.beginPath();
    for (let k = 0; k < 6; k += 1) c.arc(g.cs[k].x, g.cs[k].y, g.cr, g.va[k] - Math.PI / 6, g.va[k] + Math.PI / 6, false);
    c.closePath(); c.lineWidth = lw; c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); c.restore();
  }

  function drawSwarmMember(c, sz, kind, working, tSec, pal, red) {
    const g = sz === 20 ? HEX_20 : buildHex(sz), { thetaDeg, breath } = computeFlow(tSec, red);
    if (working) {
      strokeHex(c, g, 0.9, pal.hexHairline);
      const spn = 56 + 70 * breath;
      c.save(); c.lineWidth = 1.48; c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = pal.cobalt;
      for (let a = 0; a < 2; a += 1) {
        const s0 = (thetaDeg + a * 180 - spn * 0.5) / 360, sp = spn / 360;
        c.beginPath();
        for (let i = 0; i <= 24; i += 1) { const pt = sampleHex(g, s0 + (i / 24) * sp); if (!i) c.moveTo(pt.x, pt.y); else c.lineTo(pt.x, pt.y); }
        c.stroke();
      }
      c.restore();
    } else strokeHex(c, g, 1, pal.hexDormant);

    const ink = working ? pal.coreInk : pal.dormantInk, sc = sz / 20;
    c.save(); c.translate(sz * 0.5, sz * 0.5); c.scale(sc, sc);
    if (kind === 'coordinator') {
      const pu = working && !red ? 1 + 0.05 * Math.sin((TWO_PI * tSec) / 2) : 1;
      c.scale(pu, pu);
      if (working && !red) c.rotate((tSec * 15 * Math.PI) / 180);
      fillStar(c, 4.45, ink);
    } else {
      const gl = working && !red ? 0.28 * Math.sin((TWO_PI * tSec) / 1.5) : 0, fl = working && !red ? 6 * Math.sin((TWO_PI * tSec) / 0.75) : 0;
      c.scale(1.08, 1.08); c.rotate(-Math.PI / 4);
      if (gl) c.translate(gl, 0);
      c.save(); c.translate(1.2, -1.45); c.rotate(((working ? -24 : -7) + fl) * Math.PI / 180);
      c.globalAlpha = working ? 0.86 : 0.72;
      c.beginPath(); c.moveTo(0.25, 0.05);
      bz(c, 0.45, -1.15, -1.25, -2.55, -2.85, -2.05); bz(c, -3.95, -1.7, -3.55, -0.35, -1.95, 0.12); bz(c, -0.95, 0.4, 0.08, 0.35, 0.25, 0.05);
      c.closePath(); c.fillStyle = ink; c.fill(); c.restore();
      c.fillStyle = ink;
      c.beginPath(); c.moveTo(1.35, -1.72); bz(c, 2.75, -1.82, 4.1, -1.08, 4.1, 0); bz(c, 4.1, 1.08, 2.75, 1.82, 1.35, 1.72); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-0.82, -1.66); c.quadraticCurveTo(-0.22, -1.86, 0.36, -1.78); c.lineTo(0.36, 1.78); c.quadraticCurveTo(-0.22, 1.86, -0.82, 1.66); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(-1.82, -1.46); bz(c, -2.78, -1.18, -3.72, -0.46, -4.12, -0.1); c.quadraticCurveTo(-4.24, 0, -4.12, 0.1); bz(c, -3.72, 0.46, -2.78, 1.18, -1.82, 1.46); c.closePath(); c.fill();
    }
    c.restore();
  }

  const ln = (c, pts, cl) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); if (cl) c.closePath(); c.stroke(); };
  const circ = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TWO_PI); if (f) c.fill(); else c.stroke(); };

  function drawRoleCore(c, sz, role, run, tSec, pal, red) {
    const sc = sz / 18, anim = run && !red, col = run ? pal.coreInk : pal.dormantInk;
    c.save(); c.translate(sz * 0.5, sz * 0.5); c.scale(sc, sc);
    c.strokeStyle = c.fillStyle = col; c.lineCap = c.lineJoin = 'round';
    if (role === 'research') {
      if (anim) c.translate(0.42 * Math.cos((TWO_PI * tSec) / 3), 0.42 * Math.sin((TWO_PI * tSec) / 3));
      c.lineWidth = 1.25; circ(c, -0.65, -0.65, 2.55); ln(c, [1.18, 1.18, 2.9, 2.9]);
    } else if (role === 'browser') {
      const r = 3.85, step = Math.PI / 3, ph = anim ? ((tSec / 3) * step) % step : 0.36;
      c.save(); c.beginPath(); c.arc(0, 0, r, 0, TWO_PI); c.clip(); c.lineWidth = 1.05; ln(c, [-r, 0, r, 0]);
      for (let m = 0; m < 3; m += 1) {
        const sLon = Math.sin(-Math.PI / 2 + ph + m * step);
        c.beginPath();
        for (let i = 0; i <= 18; i += 1) {
          const lat = -Math.PI / 2 + (i / 18) * Math.PI, x = r * sLon * Math.cos(lat), y = r * Math.sin(lat);
          if (!i) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.stroke();
      }
      c.restore(); c.lineWidth = 1.22; circ(c, 0, 0, r);
    } else if (role === 'coder') {
      const w = anim ? Math.sin((TWO_PI * tSec) / 2) : 0, dx = 0.42 * w;
      c.lineWidth = 1.25; ln(c, [-1.65 - dx, -2.05, -3.65 - dx, 0, -1.65 - dx, 2.05]); ln(c, [1.65 + dx, -2.05, 3.65 + dx, 0, 1.65 + dx, 2.05]);
      c.save(); c.globalAlpha = anim ? 0.84 + 0.16 * (0.5 + 0.5 * w) : 1; c.lineWidth = 1.2; ln(c, [0.85, -2.6, -0.85, 2.6]); c.restore();
    } else if (role === 'review') {
      c.lineWidth = 1.22; c.beginPath(); c.moveTo(0, -3.7); c.lineTo(3.25, -2.42); c.lineTo(3.25, 0.25);
      bz(c, 3.25, 2.22, 1.85, 3.35, 0, 4.02); bz(c, -1.85, 3.35, -3.25, 2.22, -3.25, 0.25); c.lineTo(-3.25, -2.42); c.closePath(); c.stroke();
      const s = anim ? 0.5 + 0.5 * Math.sin((TWO_PI * tSec) / 2) : 0.7, cs = anim ? 0.97 + 0.08 * s : 1;
      c.save(); c.globalAlpha = anim ? 0.78 + 0.22 * s : 1; c.translate(0, 0.25); c.scale(cs, cs);
      c.lineWidth = 1.24; ln(c, [-1.45, 0.05, -0.32, 1.18, 1.68, -1.12]); c.restore();
    } else if (role === 'image') {
      const h = 3.55, r = 1.25;
      c.lineWidth = 1.22; c.beginPath(); c.moveTo(0.25, -h); c.lineTo(-h + r, -h); c.arcTo(-h, -h, -h, -h + r, r);
      c.lineTo(-h, h - r); c.arcTo(-h, h, -h + r, h, r); c.lineTo(h - r, h); c.arcTo(h, h, h, h - r, r); c.lineTo(h, -0.25); c.stroke();
      c.save(); c.translate(2.15, -2.15);
      if (anim) { c.rotate((tSec * 15 * Math.PI) / 180); const p = 1 + 0.08 * Math.sin((TWO_PI * tSec) / 2); c.scale(p, p); }
      fillStar(c, 1.95, col); c.restore();
    } else {
      const inS = anim ? 1 + 0.11 * Math.sin((TWO_PI * tSec) / 2) : 1, outS = anim ? 1 + 0.04 * Math.sin((TWO_PI * tSec) / 2 - Math.PI / 2) : 1;
      c.lineWidth = 1.22; circ(c, 0, 0, 3.45 * outS); circ(c, 0, 0, 1.45 * inS, 1);
    }
    c.restore();
  }

  function drawSubagentGlyph(c, sz, role, run, tSec, pal, red) {
    if (run) {
      const { thetaDeg, breath } = computeFlow(tSec, red), cx = sz * 0.5, cy = sz * 0.5, r = sz * 0.415, half = (((58 + 76 * breath) * Math.PI) / 180) * 0.5;
      c.save(); c.lineWidth = 1.42; c.lineCap = 'round'; c.strokeStyle = pal.cobalt;
      for (let i = 0; i < 2; i += 1) { const ang = ((thetaDeg - 90 + i * 180) * Math.PI) / 180; c.beginPath(); c.arc(cx, cy, r, ang - half, ang + half, false); c.stroke(); }
      c.restore(); drawRoleCore(c, sz, role, true, tSec, pal, red); return;
    }
    const sc = sz / 18;
    c.save(); c.scale(sc, sc);
    c.beginPath(); c.arc(9, 9, 6.75, 0, TWO_PI);
    c.globalAlpha = 0.14; c.fillStyle = pal.sage; c.fill();
    c.globalAlpha = 0.38; c.lineWidth = 1.3; c.strokeStyle = pal.sage; c.stroke();
    c.globalAlpha = 1; c.beginPath(); c.moveTo(5.65, 9.25); c.lineTo(7.95, 11.55); c.lineTo(12.55, 6.45);
    c.lineWidth = 1.7; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = pal.sage; c.stroke();
    c.restore();
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';
  let staticMaskSeq = 0;
  const starD = (r) => { const a = (r * 0.195).toFixed(3), R = r.toFixed(3); return `M0 ${-R}C0 ${-a} ${a} 0 ${R} 0C${a} 0 0 ${a} 0 ${R}C0 ${a} ${-a} 0 ${-R} 0C${-a} 0 0 ${-a} 0 ${-R}Z`; };
  const STAR_COORD_D = starD(4.45), STAR_IMG_D = starD(1.95);
  const HEX20_SVG_D = (() => {
    let d = '';
    const cr = HEX_20.cr.toFixed(2);
    for (let k = 0; k < 6; k += 1) {
      const c = HEX_20.cs[k], va = HEX_20.va[k], a0 = va - Math.PI / 6, a1 = va + Math.PI / 6;
      d += `${k ? 'L' : 'M'}${(c.x + HEX_20.cr * Math.cos(a0)).toFixed(2)} ${(c.y + HEX_20.cr * Math.sin(a0)).toFixed(2)}A${cr} ${cr} 0 0 1 ${(c.x + HEX_20.cr * Math.cos(a1)).toFixed(2)} ${(c.y + HEX_20.cr * Math.sin(a1)).toFixed(2)}`;
    }
    return `${d}Z`;
  })();

  const sv = (d, t, a) => { const e = d.createElementNS(SVG_NS, t); if (a) for (const k in a) e.setAttribute(k, String(a[k])); return e; };
  const STATIC_ROLE_NODES = {
    research: [['circle', { cx: -0.65, cy: -0.65, r: 2.55, 'stroke-width': 1.25 }], ['path', { d: 'M1.18 1.18L2.9 2.9', 'stroke-width': 1.25 }]],
    browser: [['circle', { cx: 0, cy: 0, r: 3.85, 'stroke-width': 1.22 }], ['path', { d: 'M-3.85 0H3.85', 'stroke-width': 1.05 }], ['ellipse', { cx: 0, cy: 0, rx: 1.85, ry: 3.85, 'stroke-width': 1.05 }]],
    coder: [['path', { d: 'M-1.65 -2.05L-3.65 0L-1.65 2.05M1.65 -2.05L3.65 0L1.65 2.05', 'stroke-width': 1.25 }], ['path', { d: 'M0.85 -2.6L-0.85 2.6', 'stroke-width': 1.2 }]],
    review: [['path', { d: 'M0 -3.7L3.25 -2.42V0.25C3.25 2.22 1.85 3.35 0 4.02C-1.85 3.35 -3.25 2.22 -3.25 0.25V-2.42Z', 'stroke-width': 1.22 }], ['path', { d: 'M-1.45 0.3L-0.32 1.43L1.68 -0.87', 'stroke-width': 1.24 }]],
    image: [['path', { d: 'M0.25 -3.55H-2.3A1.25 1.25 0 0 0 -3.55 -2.3V2.3A1.25 1.25 0 0 0 -2.3 3.55H2.3A1.25 1.25 0 0 0 3.55 2.3V-0.25', 'stroke-width': 1.22 }], ['path', { transform: 'translate(2.15 -2.15)', d: STAR_IMG_D, fill: '$', stroke: 'none' }]],
    self: [['circle', { cx: 0, cy: 0, r: 3.45, 'stroke-width': 1.22 }], ['circle', { cx: 0, cy: 0, r: 1.45, fill: '$', stroke: 'none' }]],
  };
  const BEE_PATHS = [
    { transform: 'translate(1.2 -1.45) rotate(-7)', opacity: '0.72', d: 'M0.25 0.05C0.45 -1.15 -1.25 -2.55 -2.85 -2.05C-3.95 -1.7 -3.55 -0.35 -1.95 0.12C-0.95 0.4 0.08 0.35 0.25 0.05Z' },
    { d: 'M1.35 -1.72C2.75 -1.82 4.1 -1.08 4.1 0C4.1 1.08 2.75 1.82 1.35 1.72Z' },
    { d: 'M-0.82 -1.66Q-0.22 -1.86 0.36 -1.78V1.78Q-0.22 1.86 -0.82 1.66Z' },
    { d: 'M-1.82 -1.46C-2.78 -1.18 -3.72 -0.46 -4.12 -0.1Q-4.24 0 -4.12 0.1C-3.72 0.46 -2.78 1.18 -1.82 1.46Z' },
  ];

  function createStaticSubagentSvg(doc, kind, role, sz, pal) {
    const p = pal || PALETTE.dark, isSub = kind === 'subagent';
    const svg = sv(doc, 'svg', { class: 'ag-br-swarm-glyph-svg', width: sz, height: sz, viewBox: isSub ? '0 0 18 18' : '0 0 20 20', fill: 'none', 'aria-hidden': 'true', 'data-ag-prism-theme-pack-owned': '1' });
    if (isSub) {
      return ap(svg,
        sv(doc, 'circle', { cx: 9, cy: 9, r: 6.75, fill: p.sage, 'fill-opacity': 0.14, stroke: p.sage, 'stroke-opacity': 0.38, 'stroke-width': 1.3 }),
        sv(doc, 'path', { d: 'M5.65 9.25L7.95 11.55L12.55 6.45', stroke: p.sage, 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    }
    ap(svg, sv(doc, 'path', { d: HEX20_SVG_D, stroke: p.hexDormant, 'stroke-width': 1, 'stroke-linejoin': 'round' }));
    if (kind === 'coordinator') return ap(svg, sv(doc, 'path', { transform: 'translate(10 10)', d: STAR_COORD_D, fill: p.dormantInk }));
    const bg = sv(doc, 'g', { transform: 'translate(10 10) scale(1.08) rotate(-45)', fill: p.dormantInk });
    for (let i = 0; i < BEE_PATHS.length; i += 1) ap(bg, sv(doc, 'path', BEE_PATHS[i]));
    return ap(svg, bg);
  }

  mods.swarmGlyphs = {
    PALETTE, NATIVE_SPIN_SEL, isNativeSpinnerAlive, hasLiveNativeSpinner,
    resolveSubagentRole, classifyMemberKind, isExpandMoreButton, isSubagentLaunchRow,
    createStaticSubagentSvg, drawT1Matrix, drawSwarmMember, drawSubagentGlyph,
  };
})(typeof window !== 'undefined' ? window : globalThis);
