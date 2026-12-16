(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const TWO_PI = Math.PI * 2;
  const SQRT3 = Math.sqrt(3);
  const FLOW_PERIOD_SEC = 1.8;
  const EXACT_ROLES = new Set(['research', 'browser', 'coder', 'review', 'image', 'self']);

  const PALETTE = Object.freeze({
    dark: Object.freeze({
      cobalt: '#5B9BFF', cobaltRgb: [91, 155, 255], cobaltSoft: 'rgba(91,155,255,0.44)', cobaltSoftA: 0.44,
      cobaltMuted: 'rgba(91,155,255,0.26)', cobaltMutedA: 0.26, coreInk: '#F2F3F5',
      dormantInk: 'rgba(200,204,214,0.54)', standbyBead: 'rgba(200,204,214,0.34)',
      hexHairline: 'rgba(255,255,255,0.06)', hexDormant: 'rgba(200,204,214,0.24)', sage: '#52C48A',
    }),
    light: Object.freeze({
      cobalt: '#2563EB', cobaltRgb: [37, 99, 235], cobaltSoft: 'rgba(37,99,235,0.36)', cobaltSoftA: 0.36,
      cobaltMuted: 'rgba(37,99,235,0.22)', cobaltMutedA: 0.22, coreInk: '#18191C',
      dormantInk: 'rgba(43,46,54,0.48)', standbyBead: 'rgba(43,46,54,0.28)',
      hexHairline: 'rgba(24,25,28,0.06)', hexDormant: 'rgba(43,46,54,0.20)', sage: '#249A64',
    }),
  });

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smoothstep(e0, e1, x) {
    if (e1 === e0) return x < e0 ? 0 : 1;
    const t = clamp01((x - e0) / (e1 - e0));
    return t * t * (3 - 2 * t);
  }
  function cobaltRgba(pal, a) {
    const [r, g, b] = pal.cobaltRgb;
    return `rgba(${r},${g},${b},${clamp01(a).toFixed(3)})`;
  }
  function computeFlow(tSec, reduced) {
    const s = reduced ? 0.45 : tSec;
    const ph = (TWO_PI * s) / FLOW_PERIOD_SEC;
    return { thetaDeg: 200 * s + 28 * Math.sin(ph), breath: 0.5 - 0.5 * Math.cos(ph) };
  }

  function resolveSubagentRole(roleOrType) {
    const norm = String(roleOrType || '').trim().toLowerCase();
    if (EXACT_ROLES.has(norm)) return norm;
    if (/research|scout|explore|search|\bread|grep|find|investigat|\u8c03\u7814|\u63a2\u7d22|\u641c\u7d22|\u4fa6\u5bdf|\u68c0\u7d22|\u53ea\u8bfb/.test(norm)) return 'research';
    if (/browser|\bweb\b|playwright|chrome|\bdom\b|\bpage\b|crawl|\bcdp\b|\u6d4f\u89c8\u5668|\u7f51\u9875|\u622a\u56fe/.test(norm)) return 'browser';
    if (/coder|\bcode|build|impl|\bdev\b|\beng\b|edit|refactor|write|patch|craft|\u7f16\u7801|\u65bd\u5de5|\u5b9e\u73b0|\u91cd\u6784|\u4fee\u590d/.test(norm)) return 'coder';
    if (/review|\bqa\b|audit|verify|check|\btest|shield|guard|lint|monitor|\u5ba1\u67e5|\u590d\u5ba1|\u9a8c\u6536|\u6d4b\u8bd5|\u5b88\u536b|\u95e8\u7981/.test(norm)) return 'review';
    if (/image|\bimg\b|\bart\b|design|visual|render|photo|draw|figma|imagen|\u89c6\u89c9|\u751f\u56fe|\u8bbe\u8ba1|\u6d77\u62a5|\u6e32\u67d3/.test(norm)) return 'image';
    return 'self';
  }

  const EXPAND_MORE_RE = /^(?:show\s+\d+\s+more|see\s+all|view\s+all|load\s+more|\+\s*\d+\s+more|\u67e5\u770b\u5168\u90e8|\u5c55\u5f00\u66f4\u591a|\u663e\u793a\u66f4\u591a|\u663e\u793a\u5176\u4f59)/i;
  const LAUNCH_START_RE = /^(?:started|launched|invoked|spawning|delegated|running\s+subagent|subagent)\b|^(?:\u5df2\u542f\u52a8|\u542f\u52a8\u4e86|\u542f\u52a8\s*\d*\s*\u4e2a?\u5b50|\u8c03\u7528\u5b50|\u8fd0\u884c\u5b50|\u6d3e\u53d1\u5b50)/i;
  const LAUNCH_NON_SUB_RE = /^started\s+(?:terminal|command|shell|server|build|dev\s+server|background\s+command)\b/i;
  const SUBAGENT_SUMMARY_RE = /^\s*\d+\s+subagents?\s+running\b|^\s*\d+\s*\u4e2a\u5b50(?:\u4ee3\u7406|\u667a\u80fd\u4f53)/i;

  function isExpandMoreButton(txt) {
    return EXPAND_MORE_RE.test(String(txt || '').replace(/\s+/g, ' ').trim());
  }

  function isSubagentLaunchRow(el) {
    if (!el || el.nodeType === 3) return false;
    const txt = String(el.textContent || '').replace(/\s+/g, ' ').trim();
    if (isExpandMoreButton(txt)) return false;
    const tid = String(el.getAttribute?.('data-testid') || '').toLowerCase();
    if (tid === 'subagent-node' || tid === 'subagent-row' || tid === 'subagent-call-row') return true;
    if (tid === 'worked-for-collapsible' || tid === 'thinking-collapsible-trigger' || tid === 'step-plan-item') return false;
    if (tid.includes('subagent')) return true;
    if (txt.length < 4 || txt.length > 180 || SUBAGENT_SUMMARY_RE.test(txt)) return false;
    if (LAUNCH_START_RE.test(txt) && !LAUNCH_NON_SUB_RE.test(txt)) return true;
    return /\bsubagent\b|\u5b50\u4ee3\u7406|\u5b50\u667a\u80fd\u4f53/i.test(txt) && Boolean(el.querySelector?.('[data-testid="status-loading-spinner"]'));
  }

  function classifyMemberKind(node) {
    const explicit = String(node?.getAttribute?.('data-member-kind') || '').toLowerCase();
    if (explicit === 'coordinator' || explicit === 'worker' || explicit === 'subagent') return explicit;
    const txt = String(node?.textContent || '').replace(/\s+/g, ' ').trim();
    if (LAUNCH_START_RE.test(txt) && !node?.closest?.('[data-testid="overview-panel"]')) return 'subagent';
    const full = `${txt} ${node?.getAttribute?.('aria-label') || ''}`.toLowerCase();
    if (/\b(coordinator|orchestrator)\b|\u534f\u8c03|\u603b\u63a7/.test(full)) return 'coordinator';
    if (/\b(swarm|worker|craft|eng-[a-z]|ws-|home-|sidebar-|native-|monitor)\b|\u5e2d\u4f4d/.test(full)) return 'worker';
    return 'subagent';
  }

  function drawPill(ctx, x1, y1, x2, y2, r, color) {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    if (dist < 0.08) {
      ctx.beginPath(); ctx.arc(x1, y1, r, 0, TWO_PI); ctx.fillStyle = color; ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
      ctx.strokeStyle = color; ctx.lineWidth = r * 2; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  }

  function traceCapsule(ctx, x1, y1, x2, y2, r) {
    const dx = x2 - x1, dy = y2 - y1, dist = Math.hypot(dx, dy);
    if (dist < 0.04) { ctx.moveTo(x1 + r, y1); ctx.arc(x1, y1, r, 0, TWO_PI, false); ctx.closePath(); return; }
    const ang = Math.atan2(dy, dx), px = -Math.sin(ang) * r, py = Math.cos(ang) * r;
    ctx.moveTo(x1 - px, y1 - py); ctx.lineTo(x2 - px, y2 - py);
    ctx.arc(x2, y2, r, ang - Math.PI / 2, ang + Math.PI / 2, false);
    ctx.lineTo(x1 + px, y1 + py);
    ctx.arc(x1, y1, r, ang + Math.PI / 2, ang - Math.PI / 2, false);
    ctx.closePath();
  }

  const T1_PTS = [{ x: 3.65, y: 3.65 }, { x: 9.35, y: 3.65 }, { x: 9.35, y: 9.35 }, { x: 3.65, y: 9.35 }];
  const T1_EDGES = [[T1_PTS[0], T1_PTS[1]], [T1_PTS[1], T1_PTS[2]], [T1_PTS[2], T1_PTS[3]], [T1_PTS[3], T1_PTS[0]]];
  function drawT1Matrix(ctx, activeCount, tSec, pal, reduced) {
    if (activeCount <= 0) {
      for (let i = 0; i < 4; i += 1) drawPill(ctx, T1_PTS[i].x, T1_PTS[i].y, T1_PTS[i].x, T1_PTS[i].y, 1.85, pal.standbyBead);
      return;
    }
    if (activeCount === 1) {
      if (reduced) {
        drawPill(ctx, T1_PTS[2].x, T1_PTS[2].y, T1_PTS[2].x, T1_PTS[2].y, 2.0, pal.cobaltMuted);
        drawPill(ctx, T1_PTS[3].x, T1_PTS[3].y, T1_PTS[3].x, T1_PTS[3].y, 2.0, pal.cobaltMuted);
        drawPill(ctx, T1_PTS[0].x, T1_PTS[0].y, T1_PTS[1].x, T1_PTS[1].y, 2.0, pal.cobalt);
        return;
      }
      const edgeF = (tSec / FLOW_PERIOD_SEC) * 4, idx = ((Math.floor(edgeF) % 4) + 4) % 4, f = edgeF - Math.floor(edgeF);
      const head = smoothstep(0, 0.55, f), tail = smoothstep(0.45, 1, f), [a, b] = T1_EDGES[idx];
      const f1 = T1_PTS[(idx + 2) % 4], f2 = T1_PTS[(idx + 3) % 4];
      drawPill(ctx, f1.x, f1.y, f1.x, f1.y, 2.0, pal.cobaltMuted);
      drawPill(ctx, f2.x, f2.y, f2.x, f2.y, 2.0, pal.cobaltMuted);
      const aA = smoothstep(0.58, 0.96, f) * pal.cobaltMutedA;
      if (aA > 0.01) drawPill(ctx, a.x, a.y, a.x, a.y, 2.0, cobaltRgba(pal, aA));
      const aB = (1 - smoothstep(0.04, 0.42, f)) * pal.cobaltMutedA;
      if (aB > 0.01) drawPill(ctx, b.x, b.y, b.x, b.y, 2.0, cobaltRgba(pal, aB));
      drawPill(ctx, a.x + (b.x - a.x) * tail, a.y + (b.y - a.y) * tail, a.x + (b.x - a.x) * head, a.y + (b.y - a.y) * head, 2.0, pal.cobalt);
      return;
    }
    const u = reduced ? 0.25 : (tSec / FLOW_PERIOD_SEC + 0.25) % 1, isH = u < 0.5, lu = isH ? u : u - 0.5;
    const sv = Math.sin(lu * TWO_PI), ext = sv * sv, hl = 2.85 * ext;
    const cm = smoothstep(-0.12, 0.12, isH ? ext : -ext);
    const p1A = pal.cobaltSoftA + (1 - pal.cobaltSoftA) * cm, p3A = 1 + (pal.cobaltSoftA - 1) * cm;
    const [p0, p1, p2, p3] = T1_PTS;
    if (isH) {
      if (ext < 0.12) {
        drawPill(ctx, p3.x, p3.y, p3.x + hl, p3.y, 2.0, cobaltRgba(pal, p3A));
        drawPill(ctx, p2.x, p2.y, p2.x - hl, p2.y, 2.0, pal.cobaltSoft);
        drawPill(ctx, p0.x, p0.y, p0.x + hl, p0.y, 2.0, pal.cobalt);
        drawPill(ctx, p1.x, p1.y, p1.x - hl, p1.y, 2.0, cobaltRgba(pal, p1A));
      } else {
        ctx.save(); ctx.beginPath(); traceCapsule(ctx, p3.x, p3.y, p3.x + hl, p3.y, 2.0);
        traceCapsule(ctx, p2.x - hl, p2.y, p2.x, p2.y, 2.0); ctx.fillStyle = pal.cobaltSoft; ctx.fill('nonzero'); ctx.restore();
        drawPill(ctx, p0.x, p0.y, p0.x + hl, p0.y, 2.0, pal.cobalt);
        drawPill(ctx, p1.x, p1.y, p1.x - hl, p1.y, 2.0, pal.cobalt);
      }
    } else if (ext < 0.12) {
      drawPill(ctx, p1.x, p1.y, p1.x, p1.y + hl, 2.0, cobaltRgba(pal, p1A));
      drawPill(ctx, p2.x, p2.y, p2.x, p2.y - hl, 2.0, pal.cobaltSoft);
      drawPill(ctx, p0.x, p0.y, p0.x, p0.y + hl, 2.0, pal.cobalt);
      drawPill(ctx, p3.x, p3.y, p3.x, p3.y - hl, 2.0, cobaltRgba(pal, p3A));
    } else {
      ctx.save(); ctx.beginPath(); traceCapsule(ctx, p1.x, p1.y, p1.x, p1.y + hl, 2.0);
      traceCapsule(ctx, p2.x, p2.y - hl, p2.x, p2.y, 2.0); ctx.fillStyle = pal.cobaltSoft; ctx.fill('nonzero'); ctx.restore();
      drawPill(ctx, p0.x, p0.y, p0.x, p0.y + hl, 2.0, pal.cobalt);
      drawPill(ctx, p3.x, p3.y, p3.x, p3.y - hl, 2.0, pal.cobalt);
    }
  }

  function fillFourPointStar(ctx, r, color) {
    const a = r * 0.195;
    ctx.beginPath(); ctx.moveTo(0, -r);
    ctx.bezierCurveTo(0, -a, a, 0, r, 0); ctx.bezierCurveTo(a, 0, 0, a, 0, r);
    ctx.bezierCurveTo(0, a, -a, 0, -r, 0); ctx.bezierCurveTo(-a, 0, 0, -a, 0, -r);
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }

  function buildHexGeo(size) {
    const sc = size / 20, cx = size * 0.5, cy = size * 0.5, r = 8.45 * sc, cr = 1.65 * sc;
    const dc = r - (cr * 2) / SQRT3, al = cr * (Math.PI / 3), sl = al + dc;
    const centers = [], vAngs = [];
    for (let k = 0; k < 6; k += 1) {
      const a = -Math.PI / 2 + k * (Math.PI / 3);
      vAngs.push(a); centers.push({ x: cx + dc * Math.cos(a), y: cy + dc * Math.sin(a) });
    }
    return { cr, dc, al, sl, perim: 6 * sl, centers, vAngs };
  }
  const HEX_20 = buildHexGeo(20);

  function sampleHexPt(geo, sNorm) {
    let d = (((sNorm % 1) + 1) % 1) * geo.perim + geo.al * 0.5;
    if (d >= geo.perim) d -= geo.perim;
    const k = Math.min(5, Math.floor(d / geo.sl)), loc = d - k * geo.sl, c0 = geo.centers[k], va = geo.vAngs[k];
    if (loc <= geo.al) {
      const a = va - Math.PI / 6 + (loc / geo.al) * (Math.PI / 3);
      return { x: c0.x + geo.cr * Math.cos(a), y: c0.y + geo.cr * Math.sin(a) };
    }
    const c1 = geo.centers[(k + 1) % 6], na = va + Math.PI / 6, u = (loc - geo.al) / geo.dc;
    return { x: c0.x + (c1.x - c0.x) * u + Math.cos(na) * geo.cr, y: c0.y + (c1.y - c0.y) * u + Math.sin(na) * geo.cr };
  }

  function strokeHex(ctx, geo, lw, color) {
    ctx.save(); ctx.beginPath();
    for (let k = 0; k < 6; k += 1) ctx.arc(geo.centers[k].x, geo.centers[k].y, geo.cr, geo.vAngs[k] - Math.PI / 6, geo.vAngs[k] + Math.PI / 6, false);
    ctx.closePath(); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.strokeStyle = color; ctx.stroke(); ctx.restore();
  }

  function drawSwarmMember(ctx, size, kind, working, tSec, pal, reduced) {
    const geo = size === 20 ? HEX_20 : buildHexGeo(size);
    const { thetaDeg, breath } = computeFlow(tSec, reduced);
    if (working) {
      strokeHex(ctx, geo, 0.9, pal.hexHairline);
      const span = 56 + 70 * breath;
      ctx.save(); ctx.lineWidth = 1.48; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = pal.cobalt;
      for (let a = 0; a < 2; a += 1) {
        const s0 = (thetaDeg + a * 180 - span * 0.5) / 360, sp = span / 360;
        ctx.beginPath();
        for (let i = 0; i <= 24; i += 1) {
          const pt = sampleHexPt(geo, s0 + (i / 24) * sp);
          if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
      ctx.restore();
    } else {
      strokeHex(ctx, geo, 1.0, pal.hexDormant);
    }

    const ink = working ? pal.coreInk : pal.dormantInk;
    const sc = size / 20;
    ctx.save(); ctx.translate(size * 0.5, size * 0.5); ctx.scale(sc, sc);
    if (kind === 'coordinator') {
      const pulse = working && !reduced ? 1 + 0.05 * Math.sin((TWO_PI * tSec) / 2.0) : 1;
      ctx.scale(pulse, pulse);
      if (working && !reduced) ctx.rotate((tSec * 15 * Math.PI) / 180);
      fillFourPointStar(ctx, 4.45, ink);
    } else {
      const glide = working && !reduced ? 0.28 * Math.sin((TWO_PI * tSec) / 1.5) : 0;
      const flutter = working && !reduced ? 6 * Math.sin((TWO_PI * tSec) / 0.75) : 0;
      ctx.scale(1.08, 1.08); ctx.rotate(-Math.PI / 4);
      if (glide) ctx.translate(glide, 0);
      ctx.save(); ctx.translate(1.2, -1.45); ctx.rotate(((working ? -24 : -7) + flutter) * Math.PI / 180);
      ctx.globalAlpha = working ? 0.86 : 0.72;
      ctx.beginPath(); ctx.moveTo(0.25, 0.05);
      ctx.bezierCurveTo(0.45, -1.15, -1.25, -2.55, -2.85, -2.05);
      ctx.bezierCurveTo(-3.95, -1.7, -3.55, -0.35, -1.95, 0.12);
      ctx.bezierCurveTo(-0.95, 0.4, 0.08, 0.35, 0.25, 0.05);
      ctx.closePath(); ctx.fillStyle = ink; ctx.fill(); ctx.restore();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.moveTo(1.35, -1.72); ctx.bezierCurveTo(2.75, -1.82, 4.1, -1.08, 4.1, 0); ctx.bezierCurveTo(4.1, 1.08, 2.75, 1.82, 1.35, 1.72); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-0.82, -1.66); ctx.quadraticCurveTo(-0.22, -1.86, 0.36, -1.78); ctx.lineTo(0.36, 1.78); ctx.quadraticCurveTo(-0.22, 1.86, -0.82, 1.66); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-1.82, -1.46); ctx.bezierCurveTo(-2.78, -1.18, -3.72, -0.46, -4.12, -0.1); ctx.quadraticCurveTo(-4.24, 0, -4.12, 0.1); ctx.bezierCurveTo(-3.72, 0.46, -2.78, 1.18, -1.82, 1.46); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  function drawSubagentRoleCore(ctx, size, role, running, tSec, pal, reduced) {
    const sc = size / 18, anim = running && !reduced;
    const col = running ? pal.coreInk : pal.dormantInk;
    ctx.save(); ctx.translate(size * 0.5, size * 0.5); ctx.scale(sc, sc);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    if (role === 'research') {
      if (anim) ctx.translate(0.42 * Math.cos((TWO_PI * tSec) / 3.0), 0.42 * Math.sin((TWO_PI * tSec) / 3.0));
      ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.arc(-0.65, -0.65, 2.55, 0, TWO_PI); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1.18, 1.18); ctx.lineTo(2.9, 2.9); ctx.stroke();
    } else if (role === 'browser') {
      const r = 3.85;
      ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.clip();
      ctx.lineWidth = 1.05;
      ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.stroke();
      const step = Math.PI / 3, ph = anim ? ((tSec / 3.0) * step) % step : 0.36;
      for (let m = 0; m < 3; m += 1) {
        const sLon = Math.sin(-Math.PI / 2 + ph + m * step);
        ctx.beginPath();
        for (let i = 0; i <= 18; i += 1) {
          const lat = -Math.PI / 2 + (i / 18) * Math.PI;
          const x = r * sLon * Math.cos(lat), y = r * Math.sin(lat);
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
      ctx.lineWidth = 1.22; ctx.beginPath(); ctx.arc(0, 0, r, 0, TWO_PI); ctx.stroke();
    } else if (role === 'coder') {
      const wave = anim ? Math.sin((TWO_PI * tSec) / 2.0) : 0, dx = 0.42 * wave;
      ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.moveTo(-1.65 - dx, -2.05); ctx.lineTo(-3.65 - dx, 0); ctx.lineTo(-1.65 - dx, 2.05); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(1.65 + dx, -2.05); ctx.lineTo(3.65 + dx, 0); ctx.lineTo(1.65 + dx, 2.05); ctx.stroke();
      ctx.save(); ctx.globalAlpha = anim ? 0.84 + 0.16 * (0.5 + 0.5 * wave) : 1;
      ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(0.85, -2.6); ctx.lineTo(-0.85, 2.6); ctx.stroke(); ctx.restore();
    } else if (role === 'review') {
      ctx.lineWidth = 1.22;
      ctx.beginPath(); ctx.moveTo(0, -3.7); ctx.lineTo(3.25, -2.42); ctx.lineTo(3.25, 0.25);
      ctx.bezierCurveTo(3.25, 2.22, 1.85, 3.35, 0, 4.02); ctx.bezierCurveTo(-1.85, 3.35, -3.25, 2.22, -3.25, 0.25);
      ctx.lineTo(-3.25, -2.42); ctx.closePath(); ctx.stroke();
      const s = anim ? 0.5 + 0.5 * Math.sin((TWO_PI * tSec) / 2.0) : 0.7;
      ctx.save(); ctx.globalAlpha = anim ? 0.78 + 0.22 * s : 1;
      ctx.translate(0, 0.25); const cs = anim ? 0.97 + 0.08 * s : 1; ctx.scale(cs, cs);
      ctx.lineWidth = 1.24; ctx.beginPath(); ctx.moveTo(-1.45, 0.05); ctx.lineTo(-0.32, 1.18); ctx.lineTo(1.68, -1.12); ctx.stroke();
      ctx.restore();
    } else if (role === 'image') {
      const h = 3.55, r = 1.25;
      ctx.lineWidth = 1.22;
      ctx.beginPath(); ctx.moveTo(0.25, -h); ctx.lineTo(-h + r, -h); ctx.arcTo(-h, -h, -h, -h + r, r);
      ctx.lineTo(-h, h - r); ctx.arcTo(-h, h, -h + r, h, r); ctx.lineTo(h - r, h); ctx.arcTo(h, h, h, h - r, r);
      ctx.lineTo(h, -0.25); ctx.stroke();
      ctx.save(); ctx.translate(2.15, -2.15);
      if (anim) { ctx.rotate((tSec * 15 * Math.PI) / 180); const p = 1 + 0.08 * Math.sin((TWO_PI * tSec) / 2.0); ctx.scale(p, p); }
      fillFourPointStar(ctx, 1.95, col); ctx.restore();
    } else {
      const inS = anim ? 1 + 0.11 * Math.sin((TWO_PI * tSec) / 2.0) : 1;
      const outS = anim ? 1 + 0.04 * Math.sin((TWO_PI * tSec) / 2.0 - Math.PI / 2) : 1;
      ctx.lineWidth = 1.22; ctx.beginPath(); ctx.arc(0, 0, 3.45 * outS, 0, TWO_PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 1.45 * inS, 0, TWO_PI); ctx.fill();
    }
    ctx.restore();
  }

  function drawSubagentGlyph(ctx, size, role, running, tSec, pal, reduced) {
    if (running) {
      const { thetaDeg, breath } = computeFlow(tSec, reduced);
      const cx = size * 0.5, cy = size * 0.5, r = size * 0.415;
      const half = (((58 + 76 * breath) * Math.PI) / 180) * 0.5;
      ctx.save(); ctx.lineWidth = 1.42; ctx.lineCap = 'round'; ctx.strokeStyle = pal.cobalt;
      for (let i = 0; i < 2; i += 1) {
        const c = ((thetaDeg - 90 + i * 180) * Math.PI) / 180;
        ctx.beginPath(); ctx.arc(cx, cy, r, c - half, c + half, false); ctx.stroke();
      }
      ctx.restore();
      drawSubagentRoleCore(ctx, size, role, true, tSec, pal, reduced);
      return;
    }
    drawSubagentRoleCore(ctx, size, role, false, 0, pal, true);
    const sc = size / 18;
    ctx.save(); ctx.scale(sc, sc); ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(13.65, 13.65, 3.3, 0, TWO_PI); ctx.fillStyle = '#000000'; ctx.fill(); ctx.restore();
    ctx.save(); ctx.scale(sc, sc);
    ctx.beginPath(); ctx.moveTo(11.65, 13.75); ctx.lineTo(13.15, 15.25); ctx.lineTo(15.95, 12.05);
    ctx.lineWidth = 1.45; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = pal.sage; ctx.stroke(); ctx.restore();
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';
  let staticMaskSeq = 0;

  function buildStarSvgPath(r) {
    const a = (r * 0.195).toFixed(3), R = r.toFixed(3);
    return `M0 ${-R}C0 ${-a} ${a} 0 ${R} 0C${a} 0 0 ${a} 0 ${R}C0 ${a} ${-a} 0 ${-R} 0C${-a} 0 0 ${-a} 0 ${-R}Z`;
  }
  const STAR_COORD_D = buildStarSvgPath(4.45);
  const STAR_IMG_D = buildStarSvgPath(1.95);
  const HEX20_SVG_D = (() => {
    let d = '';
    const cr = HEX_20.cr.toFixed(2);
    for (let k = 0; k < 6; k += 1) {
      const c = HEX_20.centers[k], va = HEX_20.vAngs[k];
      const a0 = va - Math.PI / 6, a1 = va + Math.PI / 6;
      const x0 = (c.x + HEX_20.cr * Math.cos(a0)).toFixed(2), y0 = (c.y + HEX_20.cr * Math.sin(a0)).toFixed(2);
      const x1 = (c.x + HEX_20.cr * Math.cos(a1)).toFixed(2), y1 = (c.y + HEX_20.cr * Math.sin(a1)).toFixed(2);
      d += `${k === 0 ? 'M' : 'L'}${x0} ${y0}A${cr} ${cr} 0 0 1 ${x1} ${y1}`;
    }
    return `${d}Z`;
  })();

  function mkSvg(doc, tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    }
    return el;
  }

  /* V3-01 P0-3: Zero-Canvas pure static SVG builder for completed/dormant subagent & swarm rows */
  function createStaticSubagentSvg(doc, kind, role, size, pal) {
    const p = pal || PALETTE.dark;
    const isSub = kind === 'subagent';
    const vb = isSub ? '0 0 18 18' : '0 0 20 20';
    const svg = mkSvg(doc, 'svg', {
      class: 'ag-br-swarm-glyph-svg', width: size, height: size, viewBox: vb, fill: 'none',
      'aria-hidden': 'true', 'data-ag-prism-theme-pack-owned': '1',
    });
    if (isSub) {
      staticMaskSeq += 1;
      const maskId = `ag-br-sgm-${staticMaskSeq}`;
      const defs = mkSvg(doc, 'defs');
      const mask = mkSvg(doc, 'mask', { id: maskId });
      mask.appendChild(mkSvg(doc, 'rect', { width: '18', height: '18', fill: '#ffffff' }));
      mask.appendChild(mkSvg(doc, 'circle', { cx: '13.65', cy: '13.65', r: '3.3', fill: '#000000' }));
      defs.appendChild(mask);
      svg.appendChild(defs);

      const g = mkSvg(doc, 'g', {
        mask: `url(#${maskId})`, transform: 'translate(9 9)',
        stroke: p.dormantInk, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      });
      if (role === 'research') {
        g.appendChild(mkSvg(doc, 'circle', { cx: '-0.65', cy: '-0.65', r: '2.55', 'stroke-width': '1.25' }));
        g.appendChild(mkSvg(doc, 'path', { d: 'M1.18 1.18L2.9 2.9', 'stroke-width': '1.25' }));
      } else if (role === 'browser') {
        g.appendChild(mkSvg(doc, 'circle', { cx: '0', cy: '0', r: '3.85', 'stroke-width': '1.22' }));
        g.appendChild(mkSvg(doc, 'path', { d: 'M-3.85 0H3.85', 'stroke-width': '1.05' }));
        g.appendChild(mkSvg(doc, 'ellipse', { cx: '0', cy: '0', rx: '1.85', ry: '3.85', 'stroke-width': '1.05' }));
      } else if (role === 'coder') {
        g.appendChild(mkSvg(doc, 'path', { d: 'M-1.65 -2.05L-3.65 0L-1.65 2.05M1.65 -2.05L3.65 0L1.65 2.05', 'stroke-width': '1.25' }));
        g.appendChild(mkSvg(doc, 'path', { d: 'M0.85 -2.6L-0.85 2.6', 'stroke-width': '1.2' }));
      } else if (role === 'review') {
        g.appendChild(mkSvg(doc, 'path', { d: 'M0 -3.7L3.25 -2.42V0.25C3.25 2.22 1.85 3.35 0 4.02C-1.85 3.35 -3.25 2.22 -3.25 0.25V-2.42Z', 'stroke-width': '1.22' }));
        g.appendChild(mkSvg(doc, 'path', { d: 'M-1.45 0.3L-0.32 1.43L1.68 -0.87', 'stroke-width': '1.24' }));
      } else if (role === 'image') {
        g.appendChild(mkSvg(doc, 'path', { d: 'M0.25 -3.55H-2.3A1.25 1.25 0 0 0 -3.55 -2.3V2.3A1.25 1.25 0 0 0 -2.3 3.55H2.3A1.25 1.25 0 0 0 3.55 2.3V-0.25', 'stroke-width': '1.22' }));
        g.appendChild(mkSvg(doc, 'path', { transform: 'translate(2.15 -2.15)', d: STAR_IMG_D, fill: p.dormantInk, stroke: 'none' }));
      } else {
        g.appendChild(mkSvg(doc, 'circle', { cx: '0', cy: '0', r: '3.45', 'stroke-width': '1.22' }));
        g.appendChild(mkSvg(doc, 'circle', { cx: '0', cy: '0', r: '1.45', fill: p.dormantInk, stroke: 'none' }));
      }
      svg.appendChild(g);
      svg.appendChild(mkSvg(doc, 'path', {
        d: 'M11.65 13.75L13.15 15.25L15.95 12.05',
        stroke: p.sage, 'stroke-width': '1.45', 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }));
      return svg;
    }

    svg.appendChild(mkSvg(doc, 'path', { d: HEX20_SVG_D, stroke: p.hexDormant, 'stroke-width': '1', 'stroke-linejoin': 'round' }));
    if (kind === 'coordinator') {
      svg.appendChild(mkSvg(doc, 'path', { transform: 'translate(10 10)', d: STAR_COORD_D, fill: p.dormantInk }));
    } else {
      const bg = mkSvg(doc, 'g', { transform: 'translate(10 10) scale(1.08) rotate(-45)', fill: p.dormantInk });
      bg.appendChild(mkSvg(doc, 'path', {
        transform: 'translate(1.2 -1.45) rotate(-7)', opacity: '0.72',
        d: 'M0.25 0.05C0.45 -1.15 -1.25 -2.55 -2.85 -2.05C-3.95 -1.7 -3.55 -0.35 -1.95 0.12C-0.95 0.4 0.08 0.35 0.25 0.05Z',
      }));
      bg.appendChild(mkSvg(doc, 'path', { d: 'M1.35 -1.72C2.75 -1.82 4.1 -1.08 4.1 0C4.1 1.08 2.75 1.82 1.35 1.72Z' }));
      bg.appendChild(mkSvg(doc, 'path', { d: 'M-0.82 -1.66Q-0.22 -1.86 0.36 -1.78V1.78Q-0.22 1.86 -0.82 1.66Z' }));
      bg.appendChild(mkSvg(doc, 'path', { d: 'M-1.82 -1.46C-2.78 -1.18 -3.72 -0.46 -4.12 -0.1Q-4.24 0 -4.12 0.1C-3.72 0.46 -2.78 1.18 -1.82 1.46Z' }));
      svg.appendChild(bg);
    }
    return svg;
  }

  mods.swarmGlyphs = {
    PALETTE,
    resolveSubagentRole,
    classifyMemberKind,
    isExpandMoreButton,
    isSubagentLaunchRow,
    createStaticSubagentSvg,
    drawT1Matrix,
    drawSwarmMember,
    drawSubagentGlyph,
  };
})(typeof window !== 'undefined' ? window : globalThis);
