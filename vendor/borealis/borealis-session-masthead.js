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
  const SQRT3 = Math.sqrt(3);
  const FLOW_PERIOD_SEC = 1.8;

  const STARTER_PILLS = [
    { id: 'review-diff', shape: 'Clover4Leaf', label: '\u5ba1\u67e5\u5f53\u524d\u53d8\u66f4', prompt: '\u8bf7\u5ba1\u67e5\u5f53\u524d\u5de5\u4f5c\u533a\u5c1a\u672a\u63d0\u4ea4\u7684 Diff \u53d8\u66f4\uff0c\u6309\u98ce\u9669\u7ea7\u522b\u5217\u51fa\u6f5c\u5728\u56de\u5f52\u4e0e\u4f18\u5316\u5efa\u8bae\u3002' },
    { id: 'module-arch', shape: 'Cookie7Sided', label: '\u62c6\u89e3\u6a21\u5757\u67b6\u6784', prompt: '\u8bf7\u68b3\u7406\u5f53\u524d\u4ed3\u5e93\u7684\u6838\u5fc3\u6a21\u5757\u5206\u5c42\u4e0e\u6570\u636e\u6d41\u8c03\u7528\u94fe\uff0c\u6807\u51fa\u9ad8\u8026\u5408\u70b9\u3002' },
    { id: 'launch-swarm', shape: 'SoftBurst', label: '\u62c9\u8d77 Swarm \u534f\u540c', prompt: '\u8bf7\u6309\u53ea\u8bfb\u8c03\u7814 + \u5e76\u884c\u65bd\u5de5 + \u72ec\u7acb\u89c6\u89c9\u590d\u5ba1\u62c6\u89e3\u4efb\u52a1\uff0c\u5e76\u89c4\u5212\u591a\u4ee3\u7406\u5206\u5de5\u8fb9\u754c\u3002' },
  ];

  const PALETTE = {
    dark: {
      cobalt: '#5B9BFF', cobaltRgb: [91, 155, 255], cobaltSoft: 'rgba(91,155,255,0.44)', cobaltSoftA: 0.44,
      cobaltMuted: 'rgba(91,155,255,0.26)', cobaltMutedA: 0.26, coreInk: '#F2F3F5',
      dormantInk: 'rgba(200,204,214,0.54)', standbyBead: 'rgba(200,204,214,0.34)',
      hexHairline: 'rgba(255,255,255,0.06)', hexDormant: 'rgba(200,204,214,0.24)', sage: '#52C48A',
    },
    light: {
      cobalt: '#2563EB', cobaltRgb: [37, 99, 235], cobaltSoft: 'rgba(37,99,235,0.36)', cobaltSoftA: 0.36,
      cobaltMuted: 'rgba(37,99,235,0.22)', cobaltMutedA: 0.22, coreInk: '#18191C',
      dormantInk: 'rgba(43,46,54,0.48)', standbyBead: 'rgba(43,46,54,0.28)',
      hexHairline: 'rgba(24,25,28,0.06)', hexDormant: 'rgba(43,46,54,0.20)', sage: '#249A64',
    },
  };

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

  function drawSwarmMember(ctx, kind, working, tSec, pal, reduced) {
    const s = reduced ? 0.45 : tSec, phase = (TWO_PI * s) / FLOW_PERIOD_SEC;
    const thetaDeg = 200 * s + 28 * Math.sin(phase), breath = 0.5 - 0.5 * Math.cos(phase);
    if (working) {
      strokeHex(ctx, HEX_20, 0.9, pal.hexHairline);
      const span = 56 + 70 * breath;
      ctx.save(); ctx.lineWidth = 1.48; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = pal.cobalt;
      for (let a = 0; a < 2; a += 1) {
        const s0 = (thetaDeg + a * 180 - span * 0.5) / 360, sp = span / 360;
        ctx.beginPath();
        for (let i = 0; i <= 24; i += 1) {
          const pt = sampleHexPt(HEX_20, s0 + (i / 24) * sp);
          if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
      }
      ctx.restore();
    } else {
      strokeHex(ctx, HEX_20, 1.0, pal.hexDormant);
    }

    const ink = working ? pal.coreInk : pal.dormantInk;
    ctx.save(); ctx.translate(10, 10);
    if (kind === 'coordinator') {
      const pulse = working && !reduced ? 1 + 0.05 * Math.sin((TWO_PI * tSec) / 2.0) : 1;
      ctx.scale(pulse, pulse);
      if (working && !reduced) ctx.rotate((tSec * 15 * Math.PI) / 180);
      const r = 4.45, a = r * 0.195;
      ctx.beginPath(); ctx.moveTo(0, -r);
      ctx.bezierCurveTo(0, -a, a, 0, r, 0); ctx.bezierCurveTo(a, 0, 0, a, 0, r);
      ctx.bezierCurveTo(0, a, -a, 0, -r, 0); ctx.bezierCurveTo(-a, 0, 0, -a, 0, -r);
      ctx.closePath(); ctx.fillStyle = ink; ctx.fill();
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

  function drawSubagentGlyph(ctx, running, tSec, pal, reduced) {
    const cx = 9, cy = 9, r = 7.4;
    if (running) {
      const s = reduced ? 0.45 : tSec, phase = (TWO_PI * s) / FLOW_PERIOD_SEC;
      const th = ((200 * s + 28 * Math.sin(phase)) * Math.PI) / 180;
      const sp = ((56 + 70 * (0.5 - 0.5 * Math.cos(phase))) * Math.PI) / 180;
      ctx.save(); ctx.strokeStyle = pal.cobalt; ctx.lineWidth = 1.45; ctx.lineCap = 'round';
      for (let a = 0; a < 2; a += 1) {
        const c = th + a * Math.PI;
        ctx.beginPath(); ctx.arc(cx, cy, r, c - sp * 0.5, c + sp * 0.5); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy, 2.2, 0, TWO_PI); ctx.fillStyle = pal.coreInk; ctx.fill();
      ctx.restore();
    } else {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r - 0.3, 0, TWO_PI);
      ctx.strokeStyle = pal.hexDormant; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(5.6, 9.2); ctx.lineTo(8.1, 11.7); ctx.lineTo(12.6, 6.6);
      ctx.strokeStyle = pal.sage; ctx.lineWidth = 1.6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();
    }
  }

  function isSubagentRunning(node) {
    if (!node || node.isConnected === false) return false;
    if (node.getAttribute?.('data-ag-sub-running') === '1' || node.getAttribute?.('aria-busy') === 'true') return true;
    if (node.getAttribute?.('data-running') === 'true' || node.getAttribute?.('data-state') === 'running') return true;
    if (node.querySelector?.('.ag-br-status-slot[data-state="thinking"], .ag-br-status-slot[data-state="task"], .ag-br-status-slot[data-state="tool"]')) return true;
    const sp = node.querySelector?.('[data-testid="status-loading-spinner"]');
    return Boolean(sp && sp.getAttribute?.('data-ag-br-hidden-native') !== '1' && sp.getAttribute?.(HIDDEN_ATTR) !== '1' && sp.style?.display !== 'none');
  }

  function classifyMemberKind(node) {
    const t = `${node.textContent || ''} ${node.getAttribute?.('aria-label') || ''}`.toLowerCase();
    if (/\b(coordinator|orchestrator)\b|\u534f\u8c03|\u603b\u63a7/.test(t)) return 'coordinator';
    if (/\b(swarm|worker|craft|scout|eng-|ws-|home-|sidebar-|native-|monitor)\b|\u5e2d\u4f4d/.test(t)) return 'worker';
    return 'subagent';
  }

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
      const svg = svgEl(doc, 'svg', { class: 'v4-masthead-dial-svg', width: '72', height: '72', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
      const shellG = svgEl(doc, 'g', { class: 'v4-masthead-dial-shell' });
      shellG.appendChild(svgEl(doc, 'path', { class: 'v4-masthead-dial-shell-path', d: getInsetShapePath('Cookie12Sided', 0.025) }));
      const analogG = svgEl(doc, 'g', { class: 'v4-masthead-analog-layer' });
      const hourG = svgEl(doc, 'g', { class: 'v4-masthead-hand-hour', transform: 'rotate(0 50 50)' });
      hourG.appendChild(svgEl(doc, 'rect', { class: 'v4-masthead-hand-hour-rect', x: '46.375', y: '25.625', width: '7.25', height: '28', rx: '3.625', ry: '3.625' }));
      const minG = svgEl(doc, 'g', { class: 'v4-masthead-hand-minute', transform: 'rotate(0 50 50)' });
      minG.appendChild(svgEl(doc, 'rect', { class: 'v4-masthead-hand-minute-rect', x: '46.375', y: '18.625', width: '7.25', height: '35', rx: '3.625', ry: '3.625' }));
      const dotHov = svgEl(doc, 'g', { class: 'v4-masthead-dot-hover' });
      const dotPos = svgEl(doc, 'g', { class: 'v4-masthead-dot-pos', transform: 'rotate(180 50 50)' });
      dotPos.appendChild(svgEl(doc, 'circle', { class: 'v4-masthead-dot', cx: '50', cy: '16.5', r: '4.25' }));
      dotHov.appendChild(dotPos);
      analogG.appendChild(hourG); analogG.appendChild(minG); analogG.appendChild(dotHov);
      svg.appendChild(shellG); svg.appendChild(analogG);
      return { svg, hourG, minG, dotPos };
    }

    function createViewEntry(cv) {
      const el = mkEl(doc, 'header', 'v4-session-masthead', null, { [OWNED_ATTR]: '1', 'data-testid': 'borealis-session-masthead', 'aria-label': '\u4f1a\u8bdd\u5f00\u7bc7\u6249\u9875' });
      const dialBtn = mkEl(doc, 'button', 'v4-masthead-dial', null, { type: 'button', 'data-mode': clockMode, 'aria-pressed': String(clockMode === 'stacked'), title: '\u70b9\u51fb\u5207\u6362\u6a21\u62df\u8868\u76d8 / \u53e0\u5b57\u6570\u5b57\u949f' });
      const dial = buildDialSvg();
      const stacked = mkEl(doc, 'span', 'v4-masthead-stacked', null, { 'aria-hidden': 'true' });
      const hhEl = mkEl(doc, 'span', 'v4-masthead-stacked-hh', '00');
      const mmEl = mkEl(doc, 'span', 'v4-masthead-stacked-mm', '00');
      stacked.appendChild(hhEl); stacked.appendChild(mmEl);
      dialBtn.appendChild(dial.svg); dialBtn.appendChild(stacked);
      dialBtn.addEventListener('click', (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        clockMode = clockMode === 'analog' ? 'stacked' : 'analog';
        for (const rec of views.values()) {
          rec.dialBtn.setAttribute('data-mode', clockMode);
          rec.dialBtn.setAttribute('aria-pressed', String(clockMode === 'stacked'));
        }
        try { root.localStorage?.setItem?.(CLOCK_MODE_KEY, clockMode); } catch {}
      });

      const info = mkEl(doc, 'div', 'v4-masthead-info');
      const metaEl = mkEl(doc, 'div', 'v4-masthead-meta');
      const titleEl = mkEl(doc, 'h1', 'v4-masthead-title');
      const beans = mkEl(doc, 'div', 'v4-masthead-beans');

      const diffBtn = mkEl(doc, 'button', 'v4-masthead-bean is-diff', null, { type: 'button', 'data-has-diff': 'false' });
      const pmSvg = svgEl(doc, 'svg', { class: 'v4-masthead-bean-icon', width: '12', height: '12', viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.45', 'stroke-linecap': 'round', 'aria-hidden': 'true' });
      pmSvg.appendChild(svgEl(doc, 'path', { d: 'M8 2.8V9.2' })); pmSvg.appendChild(svgEl(doc, 'path', { d: 'M4.8 6H11.2' })); pmSvg.appendChild(svgEl(doc, 'path', { d: 'M4.8 12.4H11.2' }));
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
        const sp = STARTER_PILLS[i];
        const b = mkEl(doc, 'button', 'v4-starter-pill', null, { type: 'button', 'data-starter-id': sp.id, title: sp.prompt });
        const gw = mkEl(doc, 'span', 'v4-starter-glyph', null, { 'aria-hidden': 'true' });
        const s = svgEl(doc, 'svg', { class: 'v4-starter-glyph-svg', width: '18', height: '18', viewBox: '0 0 100 100', 'aria-hidden': 'true' });
        s.appendChild(svgEl(doc, 'path', { class: 'v4-starter-glyph-path', d: getInsetShapePath(sp.shape, 0.04) }));
        gw.appendChild(s); b.appendChild(gw); b.appendChild(mkEl(doc, 'span', 'v4-starter-label', sp.label));
        b.addEventListener('click', (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          insertTextIntoComposer(doc, sp.prompt, cv.closest?.('[data-tiling-pane], [data-pane-id]') || cv);
        });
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
      const subSource = pane ? pane.querySelectorAll?.('[data-testid="subagent-node"]') : doc.querySelectorAll?.('[data-testid="subagent-node"]');
      const subNodes = subSource && subSource.length ? subSource : (!isMultiPane ? (doc.querySelectorAll?.('[data-testid="subagent-node"]') || []) : []);
      let activeSwarm = 0;
      for (let i = 0; i < subNodes.length; i += 1) if (isSubagentRunning(subNodes[i])) activeSwarm += 1;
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
      const isHome = Boolean(doc.querySelector?.('.agy-home'));
      const cvs = isHome ? [] : Array.from(doc.querySelectorAll?.('[data-testid="conversation-view"]') || []);
      const alive = new Set(cvs);
      for (const cv of Array.from(views.keys())) {
        if (!alive.has(cv) || cv.isConnected === false) unmountViewEntry(cv);
      }
      if (cvs.length === 0) { clearClockTimer(); return; }
      const isMulti = cvs.length > 1;
      for (let i = 0; i < cvs.length; i += 1) {
        const cv = cvs[i];
        const vp = cv.querySelector?.('[data-testid="autoscroll-viewport"]');
        const inner = (vp && Array.from(vp.children || []).find((c) => c.tagName === 'DIV')) || vp;
        if (!inner) continue;
        const mh = views.get(cv) || createViewEntry(cv);
        const meta = readLiveSessionMeta(cv, isMulti);
        mh.repoName = meta.repo;
        if (mh.titleEl.textContent !== meta.title) mh.titleEl.textContent = meta.title;
        mh.diffBtn.setAttribute('data-has-diff', meta.pendingDiff > 0 ? 'true' : 'false');
        const dLbl = meta.pendingDiff > 0 ? `${meta.pendingDiff} \u5904\u5f85\u5ba1` : '\u5de5\u4f5c\u533a\u51c0\u7a7a';
        if (mh.diffTxt.textContent !== dLbl) mh.diffTxt.textContent = dLbl;
        mh.swarmBtn.setAttribute('data-active', meta.activeSwarm > 0 ? 'true' : 'false');
        const sLbl = meta.activeSwarm > 0 ? `Swarm \u00b7 ${meta.activeSwarm} \u6d3b\u8dc3` : 'Swarm \u5f85\u547d';
        if (mh.swarmTxt.textContent !== sLbl) mh.swarmTxt.textContent = sLbl;
        if (mh.el.parentNode !== inner) {
          if (inner.firstChild) inner.insertBefore(mh.el, inner.firstChild);
          else inner.appendChild(mh.el);
        }
        mh.starterDock.setAttribute('data-visible', meta.isEmpty ? 'true' : 'false');
        mh.starterDock.hidden = !meta.isEmpty;
        if (meta.isEmpty) {
          if (mh.starterDock.parentNode !== inner) inner.appendChild(mh.starterDock);
        } else if (mh.starterDock.parentNode) {
          mh.starterDock.remove();
        }
      }
      updateClock();
    }

    function sizeCanvas(cv, size) {
      const dpr = Math.min(2, Number(root.devicePixelRatio) || 1);
      const px = Math.round(size * dpr);
      if (cv.width !== px) cv.width = px;
      if (cv.height !== px) cv.height = px;
      cv.style.width = `${size}px`;
      cv.style.height = `${size}px`;
      return dpr;
    }

    function syncOverviewSwarmGlyphs() {
      const nodes = Array.from(doc.querySelectorAll?.('[data-testid="overview-panel"] [data-testid="subagent-node"], [data-testid="conversation-view"] [data-testid="subagent-node"]') || []);
      const alive = new Set(nodes);
      for (const [n, rec] of Array.from(glyphs.entries())) {
        if (!alive.has(n) || n.isConnected === false) {
          try { rec.wrap?.remove?.(); n?.removeAttribute?.(GLYPH_CLAIM_ATTR); n?.removeAttribute?.('data-ag-br-member-kind'); } catch {}
          glyphs.delete(n);
        }
      }
      for (let i = 0; i < nodes.length; i += 1) {
        const node = nodes[i], kind = classifyMemberKind(node), running = isSubagentRunning(node);
        const size = kind === 'subagent' ? 18 : 20;
        node.setAttribute('data-ag-br-member-kind', kind);
        node.setAttribute(GLYPH_CLAIM_ATTR, '1');
        const oldSlot = node.querySelector?.('.ag-br-status-slot');
        if (oldSlot && oldSlot.getAttribute(HIDDEN_ATTR) !== '1') {
          oldSlot.setAttribute(HIDDEN_ATTR, '1');
          hiddenNatives.add(oldSlot);
        }
        const nat = node.querySelector?.('[data-testid="status-loading-spinner"], svg:not([data-ag-prism-theme-pack-owned="1"])');
        if (nat && !nat.closest?.(`[${OWNED_ATTR}="1"]`) && nat.getAttribute(HIDDEN_ATTR) !== '1') {
          nat.setAttribute(HIDDEN_ATTR, '1');
          hiddenNatives.add(nat);
        }
        let rec = glyphs.get(node);
        if (!rec) {
          const wrap = mkEl(doc, 'span', 'ag-br-swarm-glyph-slot ag-br-swarm-glyph', null, { [OWNED_ATTR]: '1', 'data-testid': 'borealis-swarm-glyph', 'data-member-kind': kind, 'aria-hidden': 'true' });
          const canvas = mkEl(doc, 'canvas', 'ag-br-swarm-glyph-cv');
          wrap.appendChild(canvas);
          if (node.firstChild) node.insertBefore(wrap, node.firstChild);
          else node.appendChild(wrap);
          rec = { wrap, canvas, ctx: typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null, kind, running, size };
          glyphs.set(node, rec);
        } else {
          rec.kind = kind; rec.running = running; rec.size = size;
          rec.wrap.setAttribute('data-member-kind', kind);
        }
      }

      /* Also empower topbar Swarm pill with 13x13px T1 2x2 liquid cobalt matrix */
      const pill = doc.querySelector?.('[data-testid="borealis-topbar-swarm-pill"]');
      if (pill) {
        const dot = pill.querySelector?.('.ag-br-swarm-dot');
        if (dot) {
          let cv = dot.querySelector?.('canvas.ag-br-t1-cv');
          if (!cv) {
            cv = mkEl(doc, 'canvas', 'ag-br-t1-cv', null, { [OWNED_ATTR]: '1', 'aria-hidden': 'true' });
            dot.appendChild(cv);
            dot.setAttribute('data-t1', '1');
          }
          const lbl = String(pill.textContent || '');
          const m = lbl.match(/(\d+)/);
          const active = pill.getAttribute('data-standby') === 'true' ? 0 : (m ? Number(m[1]) : 1);
          t1Entry = { canvas: cv, ctx: typeof cv.getContext === 'function' ? cv.getContext('2d') : null, active };
        }
      } else {
        t1Entry = null;
      }
    }

    function paintGlyphs(nowMs) {
      const pal = PALETTE[polarity] || PALETTE.dark;
      const reduced = Boolean(suspended || isSuspendedFn());
      const tSec = nowMs * 0.001;
      for (const rec of glyphs.values()) {
        if (!rec.ctx) continue;
        const dpr = sizeCanvas(rec.canvas, rec.size);
        rec.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        rec.ctx.clearRect(0, 0, rec.size, rec.size);
        if (rec.kind === 'subagent') drawSubagentGlyph(rec.ctx, rec.running, tSec, pal, reduced);
        else drawSwarmMember(rec.ctx, rec.kind, rec.running, tSec, pal, reduced);
      }
      if (t1Entry?.ctx && t1Entry.canvas?.isConnected !== false) {
        const dpr = sizeCanvas(t1Entry.canvas, 13);
        t1Entry.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        t1Entry.ctx.clearRect(0, 0, 13, 13);
        drawT1Matrix(t1Entry.ctx, t1Entry.active, tSec, pal, reduced);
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
      if (rafId || destroyed || suspended || isSuspendedFn() || doc?.hidden || !hasActiveGlyphs()) return;
      if (typeof root.requestAnimationFrame === 'function') rafId = root.requestAnimationFrame(tickRaf);
    }

    const onVis = () => {
      if (destroyed) return;
      if (doc?.hidden) { clearClockTimer(); stopRaf(); }
      else { updateClock(); scheduleClockTick(); ensureRaf(); }
    };
    doc?.addEventListener?.('visibilitychange', onVis);

    return {
      sync(nextPol, nextSusp) {
        if (destroyed) return;
        polarity = nextPol === 'light' ? 'light' : 'dark';
        if (typeof nextSusp === 'boolean') suspended = nextSusp;
        syncMastheadDom();
        syncOverviewSwarmGlyphs();
        if (suspended || isSuspendedFn()) { stopRaf(); paintGlyphs(0); }
        else ensureRaf();
      },
      setSuspended(flag) {
        suspended = Boolean(flag);
        if (suspended) stopRaf();
        else ensureRaf();
      },
      getDebugState: () => ({
        mounted: views.size > 0,
        viewCount: views.size,
        clockMode,
        starterVisible: Array.from(views.values()).some((v) => v.starterDock && !v.starterDock.hidden),
        glyphCount: glyphs.size,
        rafActive: Boolean(rafId),
      }),
      destroy() {
        destroyed = true;
        clearClockTimer();
        stopRaf();
        doc?.removeEventListener?.('visibilitychange', onVis);
        for (const cv of Array.from(views.keys())) unmountViewEntry(cv);
        for (const [n, rec] of Array.from(glyphs.entries())) {
          try { rec.wrap?.remove?.(); n?.removeAttribute?.(GLYPH_CLAIM_ATTR); n?.removeAttribute?.('data-ag-br-member-kind'); } catch {}
        }
        glyphs.clear();
        if (t1Entry?.canvas) {
          try { t1Entry.canvas.parentNode?.removeAttribute?.('data-t1'); t1Entry.canvas.remove(); } catch {}
        }
        t1Entry = null;
        for (const n of hiddenNatives) { try { n?.removeAttribute?.(HIDDEN_ATTR); } catch {} }
        hiddenNatives.clear();
      },
    };
  }

  mods.createSessionMastheadController = createSessionMastheadController;
})(typeof window !== 'undefined' ? window : globalThis);
