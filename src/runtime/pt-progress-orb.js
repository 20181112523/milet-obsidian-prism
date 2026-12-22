// Milet Obsidian Prism -- Ported 3D Progress Morph Orb (src/runtime/pt-progress-orb.js)
// Pure vanilla Canvas 2D 128-particle morph orb (0 React deps). Default off (0 B DOM / 0 rAF).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const ORB_ATTR = 'data-milet-pt-orb';
  const STYLE_ID = 'milet-pt-orb-css';
  const ORB_N = 128;
  const CARD_ORB_SIZE = 40;
  const FLOAT_ORB_SIZE = 38;
  const NO_TR = [
    ['translate', 'no'], ['data-no-translate', 'true'], ['data-ag-localization-skip', 'true'],
    ['data-agy-no-translate', 'true'], ['data-antigravity-zh-skip', '1'],
    ['data-ag-no-i18n', '1'], ['data-agi18n-ignore', 'true'], ['data-ag-owned', '1'],
  ];

  const ORB_CSS = `
[${ORB_ATTR}="card"]{display:flex;align-items:center;gap:10px;width:calc(100% - 16px);margin:8px 8px 6px;padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.1);background:rgba(255,255,255,.04);color:inherit;box-sizing:border-box;flex:none;cursor:default}
html[data-ag-cs-theme="light"] [${ORB_ATTR}="card"]{border-color:rgba(15,23,42,.1);background:rgba(15,23,42,.03)}
[${ORB_ATTR}="card"] canvas{width:${CARD_ORB_SIZE}px;height:${CARD_ORB_SIZE}px;display:block;flex:none}
.milet-pt-orb-meta{display:flex;flex-direction:column;gap:2px;min-width:0}
.milet-pt-orb-title{font-size:12px;font-weight:600;line-height:1.2;opacity:.92}
.milet-pt-orb-mode{font-size:11px;line-height:1.2;opacity:.68;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
[${ORB_ATTR}="float"]{position:fixed;right:18px;top:54px;z-index:42;display:inline-flex;align-items:center;justify-content:center;width:${FLOAT_ORB_SIZE + 8}px;height:${FLOAT_ORB_SIZE + 8}px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:rgba(18,22,30,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 6px 20px rgba(0,0,0,.28);cursor:pointer;padding:0;transition:border-color .16s ease,box-shadow .16s ease,transform .16s ease}
html[data-ag-cs-theme="light"] [${ORB_ATTR}="float"]{border-color:rgba(15,23,42,.12);background:rgba(255,255,255,.82);box-shadow:0 6px 18px rgba(15,23,42,.12)}
[${ORB_ATTR}="float"]:hover{border-color:rgba(96,165,250,.55);box-shadow:0 8px 24px rgba(0,0,0,.34)}
[${ORB_ATTR}="float"] canvas{width:${FLOAT_ORB_SIZE}px;height:${FLOAT_ORB_SIZE}px;display:block}
[${ORB_ATTR}="float"] .milet-pt-orb-pill{position:absolute;right:calc(100% + 8px);top:50%;transform:translateY(-50%) translateX(4px);padding:3px 8px;border-radius:6px;border:1px solid rgba(255,255,255,.14);background:rgba(18,22,30,.88);color:#f4f4f6;font-size:11px;line-height:1.2;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s ease,transform .15s ease}
html[data-ag-cs-theme="light"] [${ORB_ATTR}="float"] .milet-pt-orb-pill{border-color:rgba(15,23,42,.12);background:rgba(255,255,255,.94);color:#18181b}
[${ORB_ATTR}="float"]:hover .milet-pt-orb-pill{opacity:1;transform:translateY(-50%) translateX(0)}
`;

  const SEEDS = (() => {
    const out = [], ga = Math.PI * (3 - Math.sqrt(5)), rings = 8, perRing = 16;
    for (let i = 0; i < ORB_N; i++) {
      const fy = 1 - ((i + 0.5) / ORB_N) * 2, fr = Math.sqrt(Math.max(0, 1 - fy * fy)), fth = ga * i;
      const row = Math.floor(i / perRing), col = i % perRing;
      const h1 = ((i * 37 + 13) % 97) / 97, h2 = ((i * 53 + 29) % 89) / 89, h3 = ((i * 71 + 7) % 83) / 83;
      out.push({
        fx: Math.cos(fth) * fr, fy, fz: Math.sin(fth) * fr, fth, row, col,
        latPhi: ((row + 0.8) / (rings + 0.6)) * Math.PI, latTh: (col / perRing) * Math.PI * 2,
        h1, h2, h3, nodePhi: Math.acos(1 - (2 * ((i % 26) + 0.5)) / 26), nodeTh: Math.PI * (1 + Math.sqrt(5)) * (i % 26),
      });
    }
    return out;
  })();

  const rot3 = (x, y, z, ax, ay) => {
    const ca = Math.cos(ay), sa = Math.sin(ay), x1 = x * ca + z * sa, z1 = -x * sa + z * ca;
    const cb = Math.cos(ax), sb = Math.sin(ax);
    return [x1, y * cb - z1 * sb, y * sb + z1 * cb];
  };

  function targetOf(mode, i, t) {
    const s = SEEDS[i];
    if (mode === 'idle') {
      const a = (i / ORB_N) * Math.PI * 2;
      return { x: Math.cos(a) * 0.94, y: Math.sin(a) * 0.94, z: 0, a: i % 4 === 0 ? 0.68 : 0, r: 0.85 };
    }
    if (mode === 'breathing') {
      const b = Math.sin(t * 1.9), outer = i < 84, idx = outer ? i : i - 84, cnt = outer ? 84 : 44;
      const a = (idx / cnt) * Math.PI * 2 + (outer ? t * 0.22 : -t * 0.3), rad = outer ? 0.98 + b * 0.07 : 0.66 - b * 0.05;
      const [x, y, z] = rot3(Math.cos(a) * rad, Math.sin(a) * rad, Math.sin(a * 2) * 0.06, 0.12, Math.sin(t * 0.5) * 0.12);
      return { x, y, z, a: idx % 2 === 0 ? (outer ? 0.84 : 0.44) : 0, r: outer ? 0.78 : 0.64 };
    }
    if (mode === 'solving') {
      const d = s.row % 2 === 0 ? 1 : -1, th = s.latTh + t * 0.42 * d + Math.max(0, Math.sin(t * 0.85)) * 0.55 * d;
      const sp = Math.sin(s.latPhi), cp = Math.cos(s.latPhi);
      const [x, y, z] = rot3(sp * Math.cos(th), cp, sp * Math.sin(th), 0.32, t * 0.38);
      return { x, y, z, a: 0.86, r: 0.74 };
    }
    if (mode === 'searching') {
      const [x, y, z] = rot3(s.fx, s.fy, s.fz, 0.26, t * 0.52);
      const scan = (t * 2.1) % (Math.PI * 2), ang = (Math.atan2(x, z) + Math.PI * 2) % (Math.PI * 2);
      let diff = Math.abs(ang - scan); if (diff > Math.PI) diff = Math.PI * 2 - diff;
      const beam = Math.max(0, 1 - diff / 0.52);
      return { x, y, z, a: 0.36 + beam * 0.64, r: 0.64 + beam * 0.46 };
    }
    if (mode === 'composing') {
      const u = (s.col / 16) * Math.PI * 2 + t * 0.42, v = ((s.row + 0.6) / 8.2) * Math.PI;
      const sp = Math.sin(v), cp = Math.cos(v), rad = 0.98 + Math.sin(u * 2 - t * 2.8 + s.row * 0.65) * 0.11 * sp;
      const [x, y, z] = rot3(sp * Math.cos(u) * rad, cp * rad, sp * Math.sin(u) * rad, 0.26, t * 0.32);
      const crest = 0.5 + 0.5 * Math.sin(u * 2 - t * 2.8 + s.row * 0.65);
      return { x, y, z, a: 0.34 + crest * 0.64, r: 0.64 + crest * 0.32 };
    }
    if (mode === 'working') {
      const phi0 = Math.acos(Math.max(-1, Math.min(1, s.fy))), th = s.fth + t * (0.9 + 0.55 * Math.sin(phi0 * 2 - t * 1.2));
      const phi = Math.max(0.14, Math.min(Math.PI - 0.14, phi0 + Math.sin(t * 1.7 + s.h1 * 6.283) * 0.16));
      const sp = Math.sin(phi), cp = Math.cos(phi), rad = 0.96 + 0.06 * Math.sin(t * 2.4 + s.h2 * 6.283);
      const [x, y, z] = rot3(sp * Math.cos(th) * rad, cp * rad, sp * Math.sin(th) * rad, 0.24, t * 0.45);
      const pulse = 0.5 + 0.5 * Math.sin(t * 3.2 + s.h3 * 6.283);
      return { x, y, z, a: 0.34 + pulse * 0.62, r: 0.62 + pulse * 0.34 };
    }
    if (i < 26) {
      const phi = s.nodePhi + Math.sin(t * (0.24 + s.h1 * 0.3) + s.h2 * 6.283) * 0.22, th = s.nodeTh + t * (0.28 + s.h3 * 0.26);
      const [x, y, z] = rot3(Math.sin(phi) * Math.cos(th), Math.cos(phi), Math.sin(phi) * Math.sin(th), 0.22, t * 0.22);
      return { x, y, z, a: 0.94, r: 0.88 };
    }
    const [x, y, z] = rot3(s.fx * 0.96, s.fy * 0.96, s.fz * 0.96, 0.22, t * 0.26);
    return { x, y, z, a: 0.24, r: 0.54 };
  }

  function drawOrb(ctx, size, parts, edgeAlpha, t, dark, tiltX, tiltY) {
    const cx = size / 2, cy = size / 2, R = size * 0.39, fov = 3.4, unit = size / 44;
    const mono = dark ? [244, 244, 246] : [24, 24, 27];
    const rgba = (a) => `rgba(${mono[0]},${mono[1]},${mono[2]},${Math.max(0, Math.min(1, a)).toFixed(3)})`;
    ctx.clearRect(0, 0, size, size);
    const proj = new Array(parts.length);
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const [rx, ry, rz] = tiltX || tiltY ? rot3(p.x, p.y, p.z, tiltX, tiltY) : [p.x, p.y, p.z];
      const s = fov / (fov - rz);
      proj[i] = { sx: cx + rx * R * s, sy: cy + ry * R * s, z: rz, s, d: (rz + 1) * 0.5, a: p.a, r: p.r };
    }
    if (edgeAlpha > 0.01) {
      ctx.lineWidth = Math.max(0.55, unit * 0.6);
      const n = Math.min(26, parts.length);
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dist = Math.hypot(parts[i].x - parts[j].x, parts[i].y - parts[j].y, parts[i].z - parts[j].z);
        if (dist < 0.95) {
          ctx.strokeStyle = rgba((1 - dist / 0.95) * (0.2 + 0.8 * ((proj[i].d + proj[j].d) * 0.5)) * edgeAlpha * (dark ? 0.46 : 0.36));
          ctx.beginPath(); ctx.moveTo(proj[i].sx, proj[i].sy); ctx.lineTo(proj[j].sx, proj[j].sy); ctx.stroke();
        }
      }
    }
    proj.sort((a, b) => a.z - b.z);
    for (let i = 0; i < proj.length; i++) {
      const p = proj[i]; if (p.a < 0.015) continue;
      ctx.fillStyle = rgba(p.a * (0.16 + 0.84 * Math.pow(p.d, 1.15)) * (dark ? 0.98 : 0.9));
      ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(0.45, p.r * unit * p.s), 0, Math.PI * 2); ctx.fill();
    }
  }

  const MODE_TIP = { idle: '空闲待命', breathing: '等待确认', solving: '思考推演', searching: '检索查阅', working: '工具执行', composing: '生成回复', connecting: '协作连接' };
  const isOn = (v) => v === 'on' || v === true;
  const isFn = (v) => typeof v === 'function';
  const markOwned = (el) => { if (el?.setAttribute) for (let i = 0; i < NO_TR.length; i++) el.setAttribute(NO_TR[i][0], NO_TR[i][1]); return el; };

  function detectMode(doc) {
    if (!doc?.querySelector) return 'idle';
    if (doc.querySelector('[data-testid="inline-permission-card"], [data-testid="computer-confirmation-card"], [data-testid="interaction-takeover-card"]')) return 'breathing';
    const running = Boolean(doc.querySelector('[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-testid="status-task-running"]'));
    if (!running) return 'idle';
    const act = doc.querySelector('[data-testid*="tool-step"][data-status="running"], [data-testid*="activity-item"] .animate-spin');
    if (act) {
      const txt = String(act.textContent || '');
      if (/subagent|swarm|mcp|connect|fetch|web/i.test(txt)) return 'connecting';
      if (/search|read|grep|find|list|inspect|view|glob/i.test(txt)) return 'searching';
      return 'working';
    }
    if (doc.querySelector('[data-testid*="thinking"] .animate-spin, [data-testid="thinking-indicator"]')) return 'solving';
    return 'composing';
  }

  function resolveOverviewContentHost(win, doc) {
    const panel = doc?.querySelector?.('[data-testid="overview-panel"]');
    if (!panel || panel.isConnected === false) return null;
    const rect = panel.getBoundingClientRect?.();
    if (!rect || rect.width <= 60 || rect.height <= 60) return null;
    const trigger = panel.querySelector?.('[data-testid="overview-panel-customize-trigger"]');
    const rows = [...(panel.querySelectorAll?.('[data-testid^="overview-panel-row-"], [data-testid="subagent-group-collapsible"]') || [])];
    const handleSel = '[role="separator"], [data-testid*="sash"], [data-testid*="resize-handle"], [data-testid*="drag-handle"]';
    const isScroll = (node) => {
      if (!node || (trigger && node.contains?.(trigger)) || node.querySelector?.(handleSel)) return false;
      const oy = win.getComputedStyle?.(node)?.overflowY || '';
      return /^(auto|scroll|overlay)$/.test(oy) || /(?:^|\s)overflow(?:-y)?-(?:auto|scroll)(?:\s|$)/.test(String(node.className || ''));
    };
    let contentHost = panel;
    if (rows.length) {
      for (let node = rows[0].parentElement; node && node !== panel; node = node.parentElement) {
        if (rows.every((item) => node.contains?.(item)) && isScroll(node)) contentHost = node;
      }
    } else {
      const findBody = (node) => {
        if (!node || node.matches?.(handleSel) || node === trigger || node.hasAttribute?.(ORB_ATTR)) return null;
        if (isScroll(node)) return node;
        for (const ch of node.children || []) { const b = findBody(ch); if (b) return b; }
        return null;
      };
      for (const ch of panel.children || []) { const b = findBody(ch); if (b) { contentHost = b; break; } }
    }
    return contentHost;
  }

  function createPtProgressOrbController(opts = {}) {
    const win = opts.win || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || win?.document || (typeof document !== 'undefined' ? document : null);
    let enabled = isOn(opts.ptProgressOrb);
    let dead = false, wrap = null, wrapKind = '', canvas = null, ctx = null, modeEl = null, curSize = CARD_ORB_SIZE;
    let mo = null, raf = 0, timer = 0, lastTs = 0, t = 1.2, mode = 'idle', edge = 0, tiltX = 0, tiltY = 0, targetX = 0, targetY = 0, hovered = false;
    const parts = Array.from({ length: ORB_N }, (_, i) => targetOf('idle', i, 1.2));

    const isDark = () => {
      const de = doc?.documentElement;
      if (de?.getAttribute?.('data-ag-cs-theme') === 'light') return false;
      if (de?.getAttribute?.('data-ag-cs-theme') === 'dark') return true;
      return Boolean(de?.classList?.contains?.('dark'));
    };

    const ensureStyle = () => {
      if (!doc?.createElement || doc.getElementById?.(STYLE_ID)) return;
      const st = markOwned(doc.createElement('style')); st.id = STYLE_ID; st.textContent = ORB_CSS;
      (doc.head || doc.documentElement)?.appendChild?.(st);
    };

    const unmount = () => {
      if (raf) { try { win.cancelAnimationFrame?.(raf); } catch {} raf = 0; }
      lastTs = 0; hovered = false;
      try { wrap?.remove?.(); } catch {} wrap = null; wrapKind = ''; canvas = null; ctx = null; modeEl = null;
    };

    const stopObs = () => {
      if (timer) { try { clearTimeout(timer); } catch {} timer = 0; }
      if (mo) { try { mo.disconnect(); } catch {} mo = null; }
      win?.removeEventListener?.('focus', wake);
      win?.removeEventListener?.('blur', wake);
      win?.removeEventListener?.('resize', scheduleScan);
      doc?.removeEventListener?.('visibilitychange', wake);
    };

    const mount = (kind, host) => {
      if (wrap && wrap.isConnected && wrapKind === kind && wrap.parentElement === host) return;
      unmount();
      if (!host || !doc?.createElement) return;
      ensureStyle();
      wrapKind = kind;
      curSize = kind === 'card' ? CARD_ORB_SIZE : FLOAT_ORB_SIZE;
      wrap = markOwned(doc.createElement(kind === 'float' ? 'button' : 'div'));
      if (kind === 'float') wrap.type = 'button';
      wrap.setAttribute(ORB_ATTR, kind);
      wrap.title = MODE_TIP[mode] || '';
      if (kind === 'float') {
        wrap.setAttribute('aria-label', '任务进度粒子球');
        wrap.addEventListener?.('click', () => {
          doc?.querySelector?.('[data-testid="toggle-overview-panel"]')?.click?.();
        });
      }
      wrap.addEventListener?.('pointermove', (e) => {
        hovered = true;
        const r = wrap.getBoundingClientRect?.(); if (!r || !r.width) return;
        targetY = ((e.clientX - r.left) / r.width - 0.5) * 0.7;
        targetX = -((e.clientY - r.top) / r.height - 0.5) * 0.7;
        wake();
      });
      wrap.addEventListener?.('pointerleave', () => { hovered = false; targetX = 0; targetY = 0; });
      canvas = doc.createElement('canvas');
      const dpr = Math.min(3, Math.max(2, Number(win.devicePixelRatio) || 2));
      canvas.width = Math.round(curSize * dpr);
      canvas.height = Math.round(curSize * dpr);
      ctx = canvas.getContext?.('2d') || null;
      if (ctx?.setTransform) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      wrap.appendChild(canvas);
      if (kind === 'card') {
        const meta = doc.createElement('div'); meta.className = 'milet-pt-orb-meta';
        const title = doc.createElement('div'); title.className = 'milet-pt-orb-title'; title.textContent = '任务进度';
        modeEl = doc.createElement('div'); modeEl.className = 'milet-pt-orb-mode'; modeEl.textContent = MODE_TIP[mode] || '';
        meta.appendChild(title); meta.appendChild(modeEl); wrap.appendChild(meta);
        if (host.firstChild) host.insertBefore(wrap, host.firstChild);
        else host.appendChild(wrap);
      } else {
        modeEl = doc.createElement('span'); modeEl.className = 'milet-pt-orb-pill'; modeEl.textContent = MODE_TIP[mode] || '';
        wrap.appendChild(modeEl);
        host.appendChild(wrap);
      }
      if (ctx) drawOrb(ctx, curSize, parts, edge, t, isDark(), tiltX, tiltY);
    };

    const frame = (now) => {
      raf = 0;
      if (dead || !enabled || !wrap || !ctx || doc?.hidden || win.document?.hasFocus?.() === false) { lastTs = 0; return; }
      const dt = lastTs ? Math.min(0.08, Math.max(0.004, (now - lastTs) / 1000)) : 0.016;
      lastTs = now; t += dt;
      const k = 1 - Math.exp(-dt * 8.5);
      tiltX += (targetX - tiltX) * k; tiltY += (targetY - tiltY) * k;
      edge += ((mode === 'connecting' ? 1 : 0) - edge) * k;
      for (let i = 0; i < ORB_N; i++) {
        const tg = targetOf(mode, i, t), p = parts[i];
        p.x += (tg.x - p.x) * k; p.y += (tg.y - p.y) * k; p.z += (tg.z - p.z) * k; p.a += (tg.a - p.a) * k; p.r += (tg.r - p.r) * k;
      }
      drawOrb(ctx, curSize, parts, edge, t, isDark(), tiltX, tiltY);
      const animated = mode !== 'idle' || hovered || Math.abs(targetX - tiltX) > 0.01 || Math.abs(targetY - tiltY) > 0.01;
      if (animated) raf = win.requestAnimationFrame(frame);
      else lastTs = 0;
    };

    const wake = () => {
      if (dead || !enabled || !wrap || !ctx || doc?.hidden || win.document?.hasFocus?.() === false) {
        if (raf) { try { win.cancelAnimationFrame?.(raf); } catch {} raf = 0; }
        lastTs = 0; return;
      }
      if (!raf && isFn(win.requestAnimationFrame)) raf = win.requestAnimationFrame(frame);
    };

    const scan = () => {
      if (dead || !enabled || !doc) return;
      const ovHost = resolveOverviewContentHost(win, doc);
      if (ovHost) mount('card', ovHost);
      else if (doc.body) mount('float', doc.body);
      else { unmount(); return; }
      const next = detectMode(doc);
      if (next !== mode) {
        mode = next;
        const tip = MODE_TIP[mode] || '';
        if (wrap) wrap.title = tip;
        if (modeEl) modeEl.textContent = tip;
      }
      wake();
    };

    const scheduleScan = () => {
      if (dead || !enabled || timer) return;
      timer = setTimeout(() => { timer = 0; scan(); }, 200);
    };

    const startObs = () => {
      if (mo || !doc?.body || typeof win.MutationObserver !== 'function') return;
      mo = new win.MutationObserver(scheduleScan);
      try { mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-testid', 'data-status', 'class'] }); } catch {}
      win?.addEventListener?.('focus', wake);
      win?.addEventListener?.('blur', wake);
      win?.addEventListener?.('resize', scheduleScan);
      doc?.addEventListener?.('visibilitychange', wake);
    };

    function sync(cfg) {
      if (dead) return;
      if (cfg && typeof cfg === 'object' && 'ptProgressOrb' in cfg) enabled = isOn(cfg.ptProgressOrb);
      if (!enabled) { stopObs(); unmount(); try { doc?.getElementById?.(STYLE_ID)?.remove?.(); } catch {} return; }
      ensureStyle(); startObs(); scan();
    }

    function destroy() {
      if (dead) return;
      dead = true; enabled = false; stopObs(); unmount();
      try { doc?.getElementById?.(STYLE_ID)?.remove?.(); } catch {}
      try { doc?.querySelectorAll?.(`[${ORB_ATTR}]`)?.forEach?.((n) => n.remove?.()); } catch {}
    }

    if (doc && enabled) { ensureStyle(); startObs(); scan(); }
    return {
      sync, destroy,
      isEnabled: () => !dead && enabled,
      getDebugState: () => ({ destroyed: dead, enabled, mode, kind: wrapKind, mounted: Boolean(wrap && wrap.isConnected) }),
    };
  }

  try { G.__agPrismPtProgressOrb?.destroy?.(); } catch {}
  const api = { createPtProgressOrbController };
  G.__agPrismPtProgressOrb = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismPtProgressOrb = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
