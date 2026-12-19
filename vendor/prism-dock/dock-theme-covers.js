// Obsidian Prism Dock -- Living Miniature Theme Covers & Classic Obsidian Detail Studio (On-Demand)
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;
  const NS = 'http://www.w3.org/2000/svg';
  const Fn = (v) => typeof v === 'function', S = String, A = Array.isArray;
  const ACCENT_DOTS = Object.freeze({
    follow: 'linear-gradient(135deg,#60a5fa,#a78bfa,#38bdf8)',
    cobalt: '#60a5fa',
    iris: '#a78bfa',
    amber: '#f2b84b',
    mono: '#94a3b8',
  });
  const ACCENT_HEX = Object.freeze({ follow: '#7aa7f8', cobalt: '#4f8ef7', iris: '#a78bfa', amber: '#f2b84b', mono: '#cbd5e1' });
  const BR_PALS = Object.freeze({
    dark: {
      terracotta: { sh: '#151211', cv: '#1c1816', sf: '#26211e', wl: '#191513', bu: '#302723', sa: '#3a271d', ac: '#e6915c', o1: '#fbe0c8', o3: '#9a4f26', i1: '#f5efea', i2: '#aea29a' },
      porcelain: { sh: '#101514', cv: '#161d1b', sf: '#202a27', wl: '#131a18', bu: '#24312d', sa: '#1a322c', ac: '#5ec4a6', o1: '#cbf7ea', o3: '#1d7a62', i1: '#edf5f2', i2: '#9cb0a9' },
      lilac_mint: { sh: '#131118', cv: '#1a1721', sf: '#24202e', wl: '#17141d', bu: '#2a2437', sa: '#2e2345', ac: '#a98ef5', o1: '#7aece0', o3: '#6a4ec4', i1: '#f2eff9', i2: '#a49cb7' },
      deep_night: { sh: '#101318', cv: '#171b22', sf: '#212733', wl: '#141820', bu: '#252e3c', sa: '#1c2f42', ac: '#4fc3e8', o1: '#aef0ff', o3: '#1c6e9e', i1: '#f0f4f8', i2: '#9ba8b8' },
    },
    light: {
      terracotta: { sh: '#efe9e2', cv: '#f8f5f0', sf: '#ffffff', wl: '#ede7de', bu: '#ece3d9', sa: '#f4e1d0', ac: '#c25e28', o1: '#f7c89e', o3: '#8a4319', i1: '#241d19', i2: '#6b5e54' },
      porcelain: { sh: '#e8f0ed', cv: '#f4f8f6', sf: '#ffffff', wl: '#e4eeea', bu: '#dde9e4', sa: '#d5efe6', ac: '#1d836b', o1: '#9ae3cd', o3: '#115e4b', i1: '#162420', i2: '#4d645d' },
      lilac_mint: { sh: '#ede9f5', cv: '#f7f5fb', sf: '#ffffff', wl: '#eae5f4', bu: '#e4ddf2', sa: '#e6dcf9', ac: '#7350c4', o1: '#68dfd4', o3: '#4a2d8f', i1: '#201a2e', i2: '#5d5274' },
      deep_night: { sh: '#e9eef4', cv: '#f4f7fa', sf: '#ffffff', wl: '#e4ecf3', bu: '#dde6f0', sa: '#d8e8f6', ac: '#2b76a8', o1: '#9ecbe8', o3: '#1a5276', i1: '#15202b', i2: '#4e6175' },
    },
  });

  let gidSeq = 0;
  const uid = (p) => `${p}-${++gidSeq}`;
  const mks = (doc, tag, attrs = null, kids = null) => {
    const n = Fn(doc?.createElementNS) ? doc.createElementNS(NS, tag) : doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v != null && v !== false) n.setAttribute?.(k, S(v));
      }
    }
    if (A(kids)) for (const c of kids) if (c) n.appendChild(c);
    return n;
  };
  const stop = (doc, off, col, op = 1) => mks(doc, 'stop', { offset: off, 'stop-color': col, 'stop-opacity': op });
  const isHex = (v) => typeof v === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());

  function buildClassicCover(doc, opts = {}) {
    const isL = opts.isDark === false;
    const pal = S(opts.palette || 'obsidian');
    const glowStyle = S(opts.darkAuraStyle || 'prism');
    const acc = ACCENT_HEX[S(opts.accentTone || 'follow')] || ACCENT_HEX.follow;
    const warmDark = !isL && pal === 'warm';
    const alab = isL && opts.lightPreset === 'alabaster';
    const bg0 = isL ? (alab ? '#f4f0e8' : '#f1f5fb') : (warmDark ? '#181412' : '#0e1118');
    const bg1 = isL ? (alab ? '#ece6dc' : '#e7eef8') : (warmDark ? '#221c19' : '#151a26');
    const side = isL ? (alab ? '#e9e3d9' : '#e5ebf4') : (warmDark ? '#14100e' : '#0b0e14');
    const card = isL ? (alab ? '#fcfaf6' : '#ffffff') : (warmDark ? '#241e1b' : '#19202e');
    const compBg = isL ? (alab ? '#f4efe7' : '#f3f6fb') : '#0e121b';
    const codeBg = isL ? (alab ? '#eee8de' : '#eef2f8') : '#0b0e14';
    const strk = isL ? '#0f172a' : '#ffffff';
    const strkOp = isL ? '0.09' : '0.08';
    const ink1 = isL ? (alab ? '#29231d' : '#1e293b') : '#f1f5f9';
    const ink2 = isL ? (alab ? '#6e6459' : '#64748b') : '#94a3b8';
    const rimA = glowStyle === 'neon' ? '#38bdf8' : (warmDark ? '#e08a58' : '#4f8ef7');
    const rimB = glowStyle === 'neon' ? '#a855f7' : (warmDark ? '#eab34d' : '#8b5cf6');
    const rimC = glowStyle === 'neon' ? '#f472b6' : (warmDark ? '#d97757' : '#0ea5e9');
    const idBg = uid('pd-cl-bg'), idAmb = uid('pd-cl-amb'), idRim = uid('pd-cl-rim');

    const defs = mks(doc, 'defs', null, [
      mks(doc, 'linearGradient', { id: idBg, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
        stop(doc, '0%', bg0, 1), stop(doc, '100%', bg1, 1),
      ]),
      mks(doc, 'radialGradient', { id: idAmb, cx: '62%', cy: '14%', r: '62%' }, [
        stop(doc, '0%', rimB, isL ? 0.14 : 0.30), stop(doc, '48%', rimA, isL ? 0.06 : 0.12), stop(doc, '100%', rimA, 0),
      ]),
      mks(doc, 'linearGradient', { id: idRim, x1: '0%', y1: '0%', x2: '100%', y2: '0%' }, [
        stop(doc, '0%', rimA, 0), stop(doc, '22%', rimA, 0.92), stop(doc, '52%', rimB, 1), stop(doc, '80%', rimC, 0.92), stop(doc, '100%', rimC, 0),
      ]),
    ]);

    return mks(doc, 'svg', { class: 'pd-cover-svg pd-cover-classic', viewBox: '0 0 332 124', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, [
      defs,
      mks(doc, 'rect', { x: 0, y: 0, width: 332, height: 124, fill: `url(#${idBg})` }),
      mks(doc, 'rect', { class: 'pd-cov-breath-wash', x: 0, y: 0, width: 332, height: 124, fill: `url(#${idAmb})` }),
      // Left obsidian/paper sidebar
      mks(doc, 'rect', { x: 10, y: 10, width: 68, height: 104, rx: 8, fill: side, stroke: strk, 'stroke-opacity': strkOp, 'stroke-width': '0.8' }),
      mks(doc, 'circle', { cx: 20, cy: 20, r: 2.1, fill: ink2, opacity: '0.45' }),
      mks(doc, 'circle', { cx: 27, cy: 20, r: 2.1, fill: ink2, opacity: '0.35' }),
      mks(doc, 'circle', { cx: 34, cy: 20, r: 2.1, fill: ink2, opacity: '0.26' }),
      mks(doc, 'rect', { x: 16, y: 31, width: 56, height: 14, rx: 5, fill: isL ? card : '#ffffff', opacity: isL ? '0.92' : '0.08' }),
      mks(doc, 'rect', { x: 16, y: 34, width: 2.2, height: 8, rx: 1.1, fill: acc, opacity: '0.92' }),
      mks(doc, 'rect', { x: 23, y: 36.5, width: 34, height: 3, rx: 1.5, fill: ink1, opacity: '0.82' }),
      mks(doc, 'rect', { x: 20, y: 52, width: 42, height: 3, rx: 1.5, fill: ink2, opacity: '0.36' }),
      mks(doc, 'rect', { x: 20, y: 63, width: 36, height: 3, rx: 1.5, fill: ink2, opacity: '0.28' }),
      mks(doc, 'rect', { x: 20, y: 74, width: 44, height: 3, rx: 1.5, fill: ink2, opacity: '0.22' }),
      mks(doc, 'circle', { cx: 22, cy: 102, r: 4.5, fill: isL ? '#94a3b8' : '#334155', opacity: '0.72' }),
      mks(doc, 'rect', { x: 31, y: 100.5, width: 28, height: 3, rx: 1.5, fill: ink2, opacity: '0.36' }),
      // Main obsidian/paper workspace pane
      mks(doc, 'rect', { x: 86, y: 10, width: 236, height: 104, rx: 9, fill: card, 'fill-opacity': isL ? '0.94' : '0.68', stroke: strk, 'stroke-opacity': strkOp, 'stroke-width': '0.8' }),
      mks(doc, 'rect', { x: 98, y: 18, width: 64, height: 3.5, rx: 1.75, fill: ink2, opacity: '0.42' }),
      mks(doc, 'rect', { x: 280, y: 16, width: 30, height: 7.5, rx: 3.75, fill: acc, opacity: isL ? '0.16' : '0.20' }),
      // User bubble
      mks(doc, 'rect', { x: 206, y: 31, width: 104, height: 16, rx: 7, fill: acc, opacity: isL ? '0.16' : '0.22' }),
      mks(doc, 'rect', { x: 215, y: 36.5, width: 72, height: 3, rx: 1.5, fill: ink1, opacity: '0.78' }),
      mks(doc, 'rect', { x: 215, y: 41.5, width: 44, height: 2.5, rx: 1.25, fill: ink2, opacity: '0.50' }),
      // Assistant stream + code snippet card
      mks(doc, 'circle', { cx: 103, cy: 58, r: 3.8, fill: rimB, opacity: '0.84' }),
      mks(doc, 'rect', { x: 113, y: 55, width: 112, height: 3.2, rx: 1.6, fill: ink1, opacity: '0.68' }),
      mks(doc, 'rect', { x: 113, y: 61.5, width: 84, height: 2.8, rx: 1.4, fill: ink2, opacity: '0.42' }),
      mks(doc, 'rect', { x: 113, y: 68, width: 140, height: 11, rx: 4, fill: codeBg, opacity: isL ? '0.95' : '0.58', stroke: strk, 'stroke-opacity': strkOp, 'stroke-width': '0.7' }),
      mks(doc, 'rect', { x: 119, y: 72, width: 36, height: 2.6, rx: 1.3, fill: rimA, opacity: '0.82' }),
      mks(doc, 'rect', { x: 160, y: 72, width: 52, height: 2.6, rx: 1.3, fill: ink2, opacity: '0.42' }),
      // Composer pill + breathing prism bottom rim
      mks(doc, 'rect', { x: 98, y: 86, width: 212, height: 20, rx: 10, fill: compBg, stroke: strk, 'stroke-opacity': isL ? '0.12' : '0.11', 'stroke-width': '0.8' }),
      mks(doc, 'rect', { x: 107, y: 92, width: 32, height: 8, rx: 4, fill: isL ? card : '#ffffff', opacity: isL ? '0.95' : '0.09' }),
      mks(doc, 'rect', { x: 145, y: 94.5, width: 64, height: 3, rx: 1.5, fill: ink2, opacity: '0.38' }),
      mks(doc, 'circle', { cx: 299, cy: 96, r: 5.5, fill: acc, opacity: '0.92' }),
      // Breathing optical prism sheen band along composer bottom edge
      mks(doc, 'rect', { class: 'pd-cov-breath-rim', x: 112, y: 104.2, width: 184, height: 2.4, rx: 1.2, fill: `url(#${idRim})` }),
      mks(doc, 'ellipse', { class: 'pd-cov-breath-rim', cx: 204, cy: 106, rx: 86, ry: 4.5, fill: `url(#${idRim})`, opacity: isL ? '0.22' : '0.28' }),
    ]);
  }

  function buildBorealisCover(doc, opts = {}) {
    const isL = opts.isDark === false;
    const presetKey = BR_PALS.dark[opts.borealisHomePreset] ? opts.borealisHomePreset : 'terracotta';
    const p = (isL ? BR_PALS.light : BR_PALS.dark)[presetKey];
    const idHalo = uid('pd-br-halo'), idOrb = uid('pd-br-orb'), idGlow = uid('pd-br-glow');

    const defs = mks(doc, 'defs', null, [
      mks(doc, 'radialGradient', { id: idGlow, cx: '84%', cy: '80%', r: '62%' }, [
        stop(doc, '0%', p.ac, isL ? 0.24 : 0.34), stop(doc, '55%', p.o1, isL ? 0.08 : 0.10), stop(doc, '100%', p.ac, 0),
      ]),
      mks(doc, 'radialGradient', { id: idHalo, cx: '50%', cy: '50%', r: '50%' }, [
        stop(doc, '0%', p.o1, 0.72), stop(doc, '48%', p.ac, 0.38), stop(doc, '100%', p.ac, 0),
      ]),
      mks(doc, 'radialGradient', { id: idOrb, cx: '34%', cy: '30%', r: '68%' }, [
        stop(doc, '0%', p.o1, 1), stop(doc, '58%', p.ac, 1), stop(doc, '100%', p.o3, 1),
      ]),
    ]);

    return mks(doc, 'svg', { class: 'pd-cover-svg pd-cover-borealis', viewBox: '0 0 332 124', preserveAspectRatio: 'xMidYMid slice', 'data-preset': presetKey, 'aria-hidden': 'true' }, [
      defs,
      mks(doc, 'rect', { x: 0, y: 0, width: 332, height: 124, fill: p.cv }),
      mks(doc, 'rect', { class: 'pd-cov-breath-wash', x: 0, y: 0, width: 332, height: 124, fill: `url(#${idGlow})` }),
      // Ceramic layered left rail
      mks(doc, 'rect', { x: 10, y: 10, width: 66, height: 104, rx: 11, fill: p.sh }),
      mks(doc, 'rect', { x: 17, y: 18, width: 16, height: 4.5, rx: 2.25, fill: p.i2, opacity: '0.45' }),
      mks(doc, 'rect', { x: 61, y: 17.5, width: 7, height: 6, rx: 3, fill: p.wl }),
      mks(doc, 'rect', { x: 16, y: 30, width: 54, height: 15, rx: 7.5, fill: p.sa }),
      mks(doc, 'circle', { cx: 23, cy: 37.5, r: 2.4, fill: p.ac }),
      mks(doc, 'rect', { x: 29, y: 36, width: 32, height: 3, rx: 1.5, fill: p.i1, opacity: '0.84' }),
      mks(doc, 'rect', { x: 20, y: 52, width: 40, height: 3, rx: 1.5, fill: p.i2, opacity: '0.34' }),
      mks(doc, 'rect', { x: 20, y: 63, width: 34, height: 3, rx: 1.5, fill: p.i2, opacity: '0.26' }),
      mks(doc, 'rect', { x: 20, y: 74, width: 42, height: 3, rx: 1.5, fill: p.i2, opacity: '0.22' }),
      mks(doc, 'circle', { cx: 22, cy: 101, r: 5, fill: p.ac, opacity: '0.88' }),
      mks(doc, 'rect', { x: 31, y: 99.5, width: 28, height: 3, rx: 1.5, fill: p.i2, opacity: '0.38' }),
      // Elevated ceramic studio canvas
      mks(doc, 'rect', { x: 84, y: 10, width: 238, height: 104, rx: 12, fill: p.sf }),
      mks(doc, 'rect', { x: 96, y: 18, width: 58, height: 4, rx: 2, fill: p.i2, opacity: '0.40' }),
      mks(doc, 'rect', { x: 274, y: 15.5, width: 36, height: 10, rx: 5, fill: p.sa }),
      mks(doc, 'circle', { cx: 282, cy: 20.5, r: 2.2, fill: p.ac }),
      mks(doc, 'rect', { x: 287, y: 19, width: 17, height: 3, rx: 1.5, fill: p.i1, opacity: '0.72' }),
      // Ceramic user message bubble
      mks(doc, 'rect', { x: 202, y: 32, width: 108, height: 17, rx: 9, fill: p.bu }),
      mks(doc, 'rect', { x: 212, y: 37.5, width: 72, height: 3, rx: 1.5, fill: p.i1, opacity: '0.68' }),
      mks(doc, 'rect', { x: 212, y: 42.5, width: 46, height: 2.6, rx: 1.3, fill: p.i2, opacity: '0.42' }),
      // Assistant ceramic sparkle + lines + tonal chip
      mks(doc, 'path', { d: 'M102 52C102.7 55.6 104.4 57.3 108 58C104.4 58.7 102.7 60.4 102 64C101.3 60.4 99.6 58.7 96 58C99.6 57.3 101.3 55.6 102 52Z', fill: p.ac }),
      mks(doc, 'rect', { x: 114, y: 55.5, width: 116, height: 3.2, rx: 1.6, fill: p.i1, opacity: '0.66' }),
      mks(doc, 'rect', { x: 114, y: 62, width: 82, height: 2.8, rx: 1.4, fill: p.i2, opacity: '0.38' }),
      mks(doc, 'rect', { x: 114, y: 69, width: 48, height: 9.5, rx: 4.75, fill: p.sa }),
      mks(doc, 'circle', { cx: 120.5, cy: 73.75, r: 2, fill: p.ac }),
      mks(doc, 'rect', { x: 126, y: 72.3, width: 28, height: 2.8, rx: 1.4, fill: p.i1, opacity: '0.72' }),
      // Floating ceramic composer capsule
      mks(doc, 'rect', { x: 96, y: 85, width: 214, height: 22, rx: 11, fill: p.wl }),
      mks(doc, 'rect', { x: 105, y: 91, width: 34, height: 10, rx: 5, fill: p.sf }),
      mks(doc, 'rect', { x: 146, y: 94.5, width: 72, height: 3, rx: 1.5, fill: p.i2, opacity: '0.38' }),
      // Breathing miniature Aurora Orb in lower-right composer corner
      mks(doc, 'g', { class: 'pd-cov-orb-wrap' }, [
        mks(doc, 'circle', { class: 'pd-cov-orb-halo', cx: 298, cy: 96, r: 15, fill: `url(#${idHalo})` }),
        mks(doc, 'circle', { cx: 298, cy: 96, r: 7.4, fill: `url(#${idOrb})` }),
        mks(doc, 'circle', { cx: 295.6, cy: 93.4, r: 1.8, fill: '#ffffff', opacity: '0.62' }),
      ]),
    ]);
  }

  function buildExternalCover(doc, opts = {}) {
    const isL = opts.isDark === false;
    const pv = A(opts.preview) ? opts.preview.filter(isHex) : [];
    const c0 = pv[0] || '#60a5fa', c1 = pv[1] || '#a78bfa', c2 = pv[2] || c0;
    const bg = isL ? '#f3f5f8' : '#131720', rail = isL ? '#e8ecf2' : '#0d1017', sf = isL ? '#ffffff' : '#1b2130';
    const ink = isL ? '#1e293b' : '#e2e8f0', mut = isL ? '#64748b' : '#94a3b8';
    const idWash = uid('pd-ex-wash'), idDot = uid('pd-ex-dot');
    const defs = mks(doc, 'defs', null, [
      mks(doc, 'radialGradient', { id: idWash, cx: '78%', cy: '24%', r: '68%' }, [
        stop(doc, '0%', c0, isL ? 0.24 : 0.30), stop(doc, '55%', c1, isL ? 0.10 : 0.14), stop(doc, '100%', c2, 0),
      ]),
      mks(doc, 'linearGradient', { id: idDot, x1: '0%', y1: '0%', x2: '100%', y2: '100%' }, [
        stop(doc, '0%', c0, 1), stop(doc, '100%', c1, 1),
      ]),
    ]);
    return mks(doc, 'svg', { class: 'pd-cover-svg pd-cover-ext', viewBox: '0 0 332 124', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' }, [
      defs,
      mks(doc, 'rect', { x: 0, y: 0, width: 332, height: 124, fill: bg }),
      mks(doc, 'rect', { class: 'pd-cov-breath-wash', x: 0, y: 0, width: 332, height: 124, fill: `url(#${idWash})` }),
      mks(doc, 'rect', { x: 10, y: 10, width: 66, height: 104, rx: 9, fill: rail }),
      mks(doc, 'rect', { x: 16, y: 28, width: 54, height: 14, rx: 6, fill: c0, opacity: isL ? '0.18' : '0.22' }),
      mks(doc, 'rect', { x: 22, y: 33.5, width: 34, height: 3, rx: 1.5, fill: ink, opacity: '0.78' }),
      mks(doc, 'rect', { x: 20, y: 50, width: 40, height: 3, rx: 1.5, fill: mut, opacity: '0.36' }),
      mks(doc, 'rect', { x: 20, y: 61, width: 34, height: 3, rx: 1.5, fill: mut, opacity: '0.28' }),
      mks(doc, 'rect', { x: 84, y: 10, width: 238, height: 104, rx: 10, fill: sf }),
      mks(doc, 'rect', { x: 204, y: 28, width: 104, height: 16, rx: 8, fill: c0, opacity: isL ? '0.16' : '0.24' }),
      mks(doc, 'rect', { x: 214, y: 34.5, width: 64, height: 3, rx: 1.5, fill: ink, opacity: '0.72' }),
      mks(doc, 'rect', { x: 100, y: 54, width: 122, height: 3.2, rx: 1.6, fill: ink, opacity: '0.62' }),
      mks(doc, 'rect', { x: 100, y: 61, width: 88, height: 2.8, rx: 1.4, fill: mut, opacity: '0.38' }),
      mks(doc, 'rect', { x: 96, y: 85, width: 214, height: 21, rx: 10.5, fill: rail }),
      mks(doc, 'rect', { x: 108, y: 94, width: 78, height: 3, rx: 1.5, fill: mut, opacity: '0.38' }),
      mks(doc, 'circle', { class: 'pd-cov-orb-halo', cx: 298, cy: 95.5, r: 11, fill: c1, opacity: '0.26' }),
      mks(doc, 'circle', { cx: 298, cy: 95.5, r: 6.2, fill: `url(#${idDot})` }),
    ]);
  }

  function renderThemeCover(doc, opts = {}) {
    if (!doc) return null;
    const tid = S(opts.themeId || 'classic').trim().toLowerCase();
    if (tid === 'classic') return buildClassicCover(doc, opts);
    if (tid === 'borealis') return buildBorealisCover(doc, opts);
    return buildExternalCover(doc, opts);
  }

  function renderClassicDetail(host, ctx, helpers = {}) {
    const K = ctx?.uiKit || G.__agPrismDockUiKit || (typeof window !== 'undefined' ? window.__agPrismDockUiKit : null);
    if (!host || !ctx || !K) return null;
    const M = K.mk;
    const sp = ctx?.specimen || G.__agPrismDockSpecimen || (typeof window !== 'undefined' ? window.__agPrismDockSpecimen : null);
    const st = ctx.store || G.__agPrismDockStore || (typeof window !== 'undefined' ? window.__agPrismDockStore : null);
    const br = ctx.bridges || G.__agPrismDockBridges || (typeof window !== 'undefined' ? window.__agPrismDockBridges : null);
    const df = {
      palette: 'obsidian', lightPreset: 'crystal', darkAuraStyle: 'prism', darkAura: 'subtle',
      accentTone: 'follow', cornerStyle: 'balanced', logoInk: 'accent', ambientIntensity: '100',
      userBubbleStyle: 'classic', permissionIconTone: 'off',
      ...(st?.DEFAULT_CONFIG || null),
    };
    const cfg = ctx.state?.config || ctx.config || {};
    const vO = (k) => {
      const r = cfg[k];
      if (r == null) return df[k];
      const s = S(r);
      return k === 'palette' && s === 'claude' ? 'warm' : s;
    };
    const tx = (k, fb) => (Fn(br?.tx) ? br.tx(ctx, k, fb) : (Fn(ctx.t) ? ctx.t(k, fb) : fb || k));
    const o = (k) => tx('ao.' + k, k);
    const isDark = helpers.isDark !== false;
    const rT = isDark ? 'dark' : 'light';
    const isWp = Boolean(helpers.isWallpaperOn);
    const wH = isWp && rT === 'dark' ? tx('ovWp', '') : '';
    const apply = (entries) => {
      if (Fn(helpers.patchForTheme)) return helpers.patchForTheme('classic', entries);
      return Fn(ctx.patchConfig) ? Promise.resolve(ctx.patchConfig(entries)) : Promise.resolve(null);
    };
    const at = (k) => ({ 'data-testid': `prism-dock-ctrl-${k}` });
    const sR = (k, lk, spec, oh = '', segClass = '') => K.segmentRow(ctx, {
      key: k,
      title: tx(lk),
      overrideHint: oh,
      value: vO(k),
      defaultValue: df[k],
      ...(segClass ? { segClass } : null),
      attrs: at(k),
      options: spec.split(' ').map((p) => {
        const [v, a] = p.split(':');
        return [v, a ? (a[0] === '@' ? a.slice(1) : o(a)) : o(v)];
      }),
      onChange: (v) => void apply({ [k]: v }),
      onReset: () => void apply({ [k]: df[k] }),
    });

    const wrap = M(ctx, 'div', { class: 'pd-classic-detail', 'data-testid': 'prism-classic-detail-body' });
    const vaOn = vO('userBubbleStyle') !== 'classic' || vO('permissionIconTone') !== 'off';
    const heroSpec = sp?.renderAppearanceSpecimen ? sp.renderAppearanceSpecimen(ctx, {
      resolvedTheme: rT,
      palette: vO('palette'),
      lightPreset: vO('lightPreset'),
      glowStyle: vO('darkAuraStyle'),
      glowStrength: vO('darkAura'),
      accentTone: vO('accentTone'),
      ambientIntensity: vO('ambientIntensity'),
      cornerStyle: vO('cornerStyle'),
      visualAccents: vaOn,
    }) : null;
    if (heroSpec) wrap.appendChild(heroSpec);

    const palCtrl = sR('palette', 'appPalette', 'host obsidian:obs warm', wH);
    const palHint = vO('palette') !== 'host'
      ? M(ctx, 'div', { class: 'dock-notice-soft', text: tx('appPaletteHostHint'), 'data-testid': 'prism-palette-host-hint' })
      : null;
    const acRow = sR('accentTone', 'appAccentTone', 'follow cobalt iris amber mono', '', 'seg-group is-row-5');
    for (const btn of Array.from(acRow?.querySelectorAll?.('.seg-btn') || [])) {
      const dv = btn.getAttribute?.('data-value'), col = ACCENT_DOTS[dv];
      if (col && btn.insertBefore) {
        const dot = M(ctx, 'span', { class: 'accent-dot', style: { background: col }, 'aria-hidden': 'true' });
        if (dot) btn.insertBefore(dot, btn.firstChild);
      }
    }

    const colorItems = [palCtrl, palHint];
    if (rT === 'dark') {
      colorItems.push(sR('darkAuraStyle', 'appDarkAuraStyle', 'prism neon', wH), sR('darkAura', 'appDarkAura', 'subtle balanced:bal vivid', wH));
    } else {
      colorItems.push(sR('lightPreset', 'appLightPreset', 'crystal:crys alabaster:alab'));
    }
    colorItems.push(acRow);
    const sec1 = K.section(ctx, {
      id: 'classic-colors',
      className: 'dock-group is-spacious',
      title: `01 / ${helpers.colorsTitle || tx('swSecCoreApp', 'Colors & Optics')}`,
      children: colorItems.filter(Boolean),
    });
    const sec2 = K.section(ctx, {
      id: 'classic-shape',
      className: 'dock-group',
      title: `02 / ${helpers.shapeTitle || tx('swSecOpticsFine', 'Geometry & Mark')}`,
      children: [
        sR('cornerStyle', 'appCornerStyle', 'sharp balanced:bal soft'),
        sR('logoInk', 'appLogoInk', 'accent foreground:fg'),
      ],
    });
    wrap.appendChild(sec1);
    wrap.appendChild(sec2);
    host.appendChild(wrap);
    return wrap;
  }

  const GAL_CSS = '@keyframes pdThemePushIn{from{opacity:0;transform:translate3d(20px,0,0)}to{opacity:1;transform:none}}'
    + '@keyframes pdThemePopIn{from{opacity:0;transform:translate3d(-16px,0,0)}to{opacity:1;transform:none}}'
    + '@keyframes pdCovWash{0%,100%{opacity:.52}50%{opacity:.95}}'
    + '@keyframes pdCovRim{0%,100%{opacity:.42;transform:scaleX(.94)}50%{opacity:.96;transform:scaleX(1.03)}}'
    + '@keyframes pdCovOrb{0%,100%{opacity:.56;transform:scale(.93)}50%{opacity:1;transform:scale(1.08)}}'
    + '.pd-theme-gallery{display:flex;flex-direction:column;gap:12px;padding:12px 16px 16px}'
    + '.pd-theme-gallery.is-push{animation:pdThemePushIn 220ms cubic-bezier(.22,1,.36,1) both}'
    + '.pd-theme-gallery.is-pop{animation:pdThemePopIn 200ms cubic-bezier(.22,1,.36,1) both}'
    + '.pd-theme-sec-head{display:flex;align-items:center;justify-content:space-between;padding:0 2px;min-height:18px}'
    + '.pd-theme-sec-title{margin:0;font-size:11.5px;font-weight:600;letter-spacing:.03em;line-height:1.4;color:var(--ink-muted)}'
    + '.pd-theme-card{display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:var(--group-bg);box-shadow:inset 0 0 0 1px var(--hairline),var(--br-is,0 0 0 transparent);transition:transform 180ms cubic-bezier(.22,1,.36,1),box-shadow 180ms ease,background 160ms ease}'
    + '.pd-theme-card.is-clickable{cursor:pointer}'
    + '.pd-theme-card.is-clickable:hover{transform:translate3d(0,-2px,0);box-shadow:inset 0 0 0 1px var(--hairline-strong),var(--br-e1,0 10px 24px -12px rgba(0,0,0,.46))}'
    + ':host([data-theme="light"]) .pd-theme-card.is-clickable:hover{box-shadow:inset 0 0 0 1px var(--hairline-strong),var(--br-e1,0 10px 24px -12px rgba(15,23,42,.18))}'
    + '.pd-theme-card.is-active{box-shadow:inset 0 0 0 1.5px var(--ink-primary),var(--br-e1,0 8px 22px -14px rgba(0,0,0,.42))}'
    + ':host([data-theme="light"]) .pd-theme-card.is-active{box-shadow:inset 0 0 0 1.5px var(--ink-primary),var(--br-e1,0 8px 20px -12px rgba(15,23,42,.16))}'
    + '.pd-theme-card:focus-visible{outline:2px solid var(--ink-primary);outline-offset:2px}'
    + '.pd-theme-cover{position:relative;width:100%;height:122px;overflow:hidden;background:var(--recessed);border-bottom:1px solid var(--hairline)}'
    + '.pd-cover-svg{display:block;width:100%;height:100%}'
    + '.pd-cov-breath-wash{animation:pdCovWash 5.8s ease-in-out infinite}'
    + '.pd-cov-breath-rim{transform-box:fill-box;transform-origin:center;animation:pdCovRim 5.6s ease-in-out infinite}'
    + '.pd-cov-orb-halo{transform-box:fill-box;transform-origin:center;animation:pdCovOrb 5.8s ease-in-out infinite}'
    + '.pd-cover-badges{position:absolute;top:9px;right:9px;display:inline-flex;align-items:center;gap:5px;z-index:2;pointer-events:none}'
    + '.pd-cover-pill{display:inline-flex;align-items:center;gap:4px;height:20px;padding:0 8px;border-radius:999px;font-size:10.5px;font-weight:560;letter-spacing:.01em;background:rgba(15,18,24,.72);color:#eef2f6;border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);white-space:nowrap}'
    + ':host([data-theme="light"]) .pd-cover-pill{background:rgba(255,255,255,.84);color:#18202c;border-color:rgba(15,23,42,.10)}'
    + '.pd-cover-pill.is-ok{background:rgba(16,38,28,.82);color:#86efac;border-color:rgba(134,239,172,.28)}'
    + ':host([data-theme="light"]) .pd-cover-pill.is-ok{background:rgba(232,248,239,.92);color:#146c43;border-color:rgba(20,108,67,.20)}'
    + '.pd-cover-pill.is-danger{background:rgba(68,18,22,.84);color:#fda4af;border-color:rgba(253,164,175,.30)}'
    + '.pd-theme-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 13px;min-width:0}'
    + '.pd-theme-meta{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}'
    + '.pd-theme-title-row{display:flex;align-items:baseline;gap:6px;min-width:0}'
    + '.pd-theme-name{font-size:13.5px;font-weight:620;line-height:1.3;color:var(--ink-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.pd-theme-ver{font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);flex:none}'
    + '.pd-theme-tagline{margin:0;font-size:11.5px;line-height:1.4;color:var(--ink-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.pd-theme-act{display:inline-flex;align-items:center;gap:6px;flex:none}'
    + '.pd-theme-act>button{height:28px;padding:0 12px;border-radius:999px;font-size:11.5px;white-space:nowrap}'
    + '.pd-theme-active-chip{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 11px;border-radius:999px;font-size:11.5px;font-weight:580;background:var(--ok-soft);color:var(--ok);white-space:nowrap}'
    + '.pd-theme-active-chev{font-size:13px;line-height:1;opacity:.68;transition:transform 160ms ease}'
    + '.pd-theme-card.is-clickable:hover .pd-theme-active-chev{transform:translateX(2px);opacity:1}'
    + '.pd-theme-card-extra{display:flex;flex-direction:column;gap:8px;padding:0 13px 12px}'
    + '.pd-detail-bar{display:flex;flex-direction:column;gap:8px;padding:2px 0 6px;border-bottom:1px solid var(--hairline)}'
    + '.pd-detail-nav{display:flex;align-items:center;justify-content:space-between;gap:8px;min-width:0}'
    + '.pd-detail-back{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 10px 0 8px;border-radius:999px;background:var(--group-bg);border:1px solid var(--hairline);box-shadow:var(--br-is,none);color:var(--ink-primary);font-size:12px;font-weight:550;cursor:pointer;white-space:nowrap;transition:background 140ms ease,border-color 140ms ease}'
    + '.pd-detail-back:hover{background:var(--group-hover);border-color:var(--hairline-strong)}'
    + '.pd-detail-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 2px;min-width:0}'
    + '.pd-detail-title-wrap{display:flex;align-items:center;gap:7px;min-width:0;flex:1 1 auto}'
    + '.pd-detail-title{margin:0;font-size:15px;font-weight:640;line-height:1.25;color:var(--ink-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.pd-detail-actions{display:inline-flex;align-items:center;gap:6px;flex:none}'
    + '.pd-detail-actions>button{height:28px;padding:0 12px;border-radius:999px;font-size:11.5px;white-space:nowrap}'
    + '.pd-detail-body{display:flex;flex-direction:column;gap:12px;min-width:0}'
    + '.pd-classic-detail{display:flex;flex-direction:column;gap:12px;min-width:0}'
    + '.pd-classic-detail .swiss-hero-band{padding:0!important;margin:0!important;border:0!important}'
    + '.pd-classic-detail .dock-group{margin:0!important}'
    + '.pd-theme-ext-slot{display:flex;flex-direction:column;min-width:0}'
    + '.pd-theme-ext-slot.is-detail{margin:0;padding:0;border:0}'
    + '.pd-detail-loading{padding:18px 14px;border-radius:14px;background:var(--group-bg);color:var(--ink-muted);font-size:12px;text-align:center}'
    + ':host([data-motion="off"]) .pd-theme-gallery,:host([data-motion="off"]) .pd-theme-gallery *,:host([data-dock-open="0"]) .pd-theme-gallery *,:host-context(html.ag-th-sw) .pd-theme-gallery,:host-context(html.ag-th-sw) .pd-theme-gallery *{animation:none!important;transition:none!important}'
    + '@media (prefers-reduced-motion:reduce){.pd-theme-gallery,.pd-theme-gallery *{animation:none!important;transition:none!important}}';

  const KEYS = 'secTitle|classicName|classicTag|borealisTag|extTag|activeBadge|builtinBadge|installedBadge|corruptedBadge|devLocalBadge|previewBadge|downloadEnable|enableBtn|enableThisBtn|backAll|importZip|zipPh|zipApply|uninstallBtn|repairBtn|forceUninst|uninstTitle|uninstActiveHint|confirmUninst|errTitle|retryBtn|phaseConn|phaseDown|phaseVer|phaseExt|offlineOnlyHint|loadingStudio|colorsSec|shapeSec'.split('|');
  const ROWS = {
    'zh-CN': '主题画廊|Classic Obsidian|黑曜石光学与棱镜微光|温润陶瓷画室与四季极光|外部扩展主题包|已启用|内置|已安装|已损坏|本地开发|预览中|下载|启用|启用此主题|所有主题|离线 ZIP|输入主题 DLC ZIP 路径…|导入|卸载主题|修复|强制卸载|卸载主题扩展包|将先自动切回 Classic Obsidian，再清理缓存与 DLC 文件（{size}）。|确认卸载|主题包安装失败|重试|正在连接…|正在下载… {info}|正在校验签名…|正在解压启用…|已关闭在线下载，可从本地导入官方签名主题 ZIP。|正在加载主题专属画室…|色彩与光晕|形态与徽标',
    'zh-TW': '主題畫廊|Classic Obsidian|黑曜石光學與稜鏡微光|溫潤陶瓷畫室與四季極光|外部擴充主題包|已啟用|內建|已安裝|已損壞|本機開發|預覽中|下載|啟用|啟用此主題|所有主題|離線 ZIP|輸入主題 DLC ZIP 路徑…|匯入|移除主題|修復|強制移除|移除主題擴充包|將先自動切回 Classic Obsidian，再清理快取與 DLC 檔案（{size}）。|確認移除|主題包安裝失敗|重試|正在連線…|正在下載… {info}|正在驗證簽章…|正在解壓啟用…|已關閉線上下載，可從本機匯入官方簽章主題 ZIP。|正在載入主題專屬畫室…|色彩與光暈|形態與標誌',
    en: 'Theme Gallery|Classic Obsidian|Obsidian optics & subtle prism sheen|Warm ceramic studios & seasonal aurora|External theme pack|Active|Built-in|Installed|Corrupted|Dev Local|Preview|Download|Enable|Enable Theme|All Themes|Import ZIP|Enter theme DLC ZIP path...|Import|Uninstall|Repair|Force Uninstall|Uninstall Theme Pack|Will switch back to Classic Obsidian first, then clear cache & DLC files ({size}).|Uninstall|Theme install failed|Retry|Connecting...|Downloading... {info}|Verifying signature...|Extracting...|Downloads disabled; import an official signed theme ZIP offline.|Loading theme studio...|Colors & Optics|Geometry & Mark',
    ja: 'テーマギャラリー|Classic Obsidian|黒曜石の光学と繊細なプリズム光沢|温かなセラミック空間と四季のオーロラ|外部テーマパック|有効|内蔵|導入済み|破損|ローカル開発|プレビュー|取得|有効化|このテーマを有効化|すべてのテーマ|ZIP 読込|テーマ ZIP パスを入力…|読込|削除|修復|強制削除|テーマパックを削除|Classic Obsidian へ戻してからキャッシュと DLC を削除します（{size}）。|削除する|テーマ導入失敗|再試行|接続中…|ダウンロード中… {info}|署名を検証中…|展開中…|オンライン取得が無効です。署名済み ZIP を直接読み込めます。|テーマ設定を読み込み中…|色彩と光彩|造形とロゴ',
    ko: '테마 갤러리|Classic Obsidian|흑요석 광학과 은은한 프리즘 광채|따뜻한 세라믹 스튜디오와 사계 오로라|외부 테마 팩|활성|내장|설치됨|손상됨|로컬 개발|미리보기|다운로드|활성화|이 테마 활성화|모든 테마|ZIP 가져오기|테마 DLC ZIP 경로 입력…|가져오기|제거|복구|강제 제거|테마 팩 제거|먼저 Classic Obsidian으로 전환한 뒤 캐시와 DLC를 삭제합니다({size}).|제거|테마 설치 실패|다시 시도|연결 중…|다운로드 중… {info}|서명 검증 중…|압축 해제 중…|온라인 다운로드가 꺼져 있습니다. 공식 서명된 ZIP을 가져오세요.|테마 스튜디오 불러오는 중…|색상 및 광학|형태 및 로고',
    es: 'Galería de temas|Classic Obsidian|Óptica obsidiana y sutil brillo prismático|Estudios cerámicos cálidos y aurora estacional|Paquete de tema externo|Activo|Integrado|Instalado|Dañado|Dev local|Vista previa|Descargar|Activar|Activar tema|Todos los temas|ZIP local|Ruta del ZIP del tema...|Importar|Desinstalar|Reparar|Forzar eliminación|Desinstalar paquete de tema|Volverá a Classic Obsidian y limpiará caché y DLC ({size}).|Desinstalar|Error al instalar|Reintentar|Conectando...|Descargando... {info}|Verificando firma...|Extrayendo...|Descargas desactivadas; importa un ZIP firmado sin conexión.|Cargando estudio del tema...|Colores y óptica|Geometría y marca',
    fr: 'Galerie de thèmes|Classic Obsidian|Optique obsidienne et éclat prismatique|Ateliers céramiques chauds et aurores|Pack de thème externe|Actif|Intégré|Installé|Corrompu|Dev local|Aperçu|Télécharger|Activer|Activer ce thème|Tous les thèmes|ZIP local|Chemin du ZIP du thème...|Importer|Désinstaller|Réparer|Forcer suppression|Désinstaller le thème|Reviendra sur Classic Obsidian puis supprimera cache et DLC ({size}).|Désinstaller|Échec d\'installation|Réessayer|Connexion...|Téléchargement... {info}|Vérification...|Extraction...|Téléchargements désactivés ; importez un ZIP signé local.|Chargement du studio...|Couleurs et optique|Forme et icône',
    de: 'Theme-Galerie|Classic Obsidian|Obsidian-Optik & feiner Prismen-Schimmer|Warme Keramik-Studios & Polarlicht|Externes Theme-Paket|Aktiv|Integriert|Installiert|Beschädigt|Lokal-Dev|Vorschau|Laden|Aktivieren|Theme aktivieren|Alle Themes|ZIP-Import|Pfad zur Theme-ZIP...|Importieren|Entfernen|Reparieren|Erzwingen|Theme-Paket entfernen|Wechselt zurück zu Classic Obsidian und löscht Cache & DLC ({size}).|Entfernen|Installation fehlgeschlagen|Erneut|Verbinde...|Lade... {info}|Signatur prüfen...|Entpacke...|Downloads deaktiviert; signiertes Theme-ZIP lokal importieren.|Theme-Studio wird geladen...|Farben & Optik|Form & Logo',
    tr: 'Tema Galerisi|Classic Obsidian|Obsidyen optiği ve zarif prizma parıltısı|Sıcak seramik stüdyolar ve mevsimsel aurora|Harici tema paketi|Etkin|Yerleşik|Kurulu|Bozuk|Yerel Gel.|Önizleme|İndir|Etkinleştir|Temayı Etkinleştir|Tüm Temalar|ZIP İçe Aktar|Tema DLC ZIP yolu...|İçe Aktar|Kaldır|Onar|Zorla Kaldır|Tema Paketini Kaldır|Önce Classic Obsidian\'a döner, sonra önbellek ve DLC\'yi temizler ({size}).|Kaldır|Tema kurulumu başarısız|Tekrar Dene|Bağlanılıyor...|İndiriliyor... {info}|İmza doğrulanıyor...|Çıkarılıyor...|İndirmeler kapalı; imzalı tema ZIP dosyasını yerel yükleyin.|Tema stüdyosu yükleniyor...|Renkler ve Optik|Geometri ve Simge',
    vi: 'Thư viện giao diện|Classic Obsidian|Quang học hắc diện thạch và ánh lăng kính|Xưởng gốm ấm áp và cực quang bốn mùa|Gói giao diện mở rộng|Đang bật|Tích hợp|Đã cài|Bị lỗi|Dev nội bộ|Xem trước|Tải về|Bật|Bật giao diện này|Tất cả giao diện|Nhập ZIP|Nhập đường dẫn ZIP giao diện...|Nhập|Gỡ cài đặt|Sửa chữa|Gỡ bắt buộc|Gỡ gói giao diện|Sẽ chuyển về Classic Obsidian rồi xóa bộ nhớ đệm và DLC ({size}).|Gỡ cài đặt|Cài giao diện thất bại|Thử lại|Đang kết nối...|Đang tải... {info}|Đang xác minh chữ ký...|Đang giải nén...|Đã tắt tải trực tuyến; hãy nhập tệp ZIP đã ký ngoại tuyến.|Đang tải không gian giao diện...|Màu sắc & Quang học|Hình khối & Biểu trưng',
    'pt-BR': 'Galeria de temas|Classic Obsidian|Óptica obsidiana e brilho prismático sutil|Estúdios cerâmicos quentes e aurora sazonal|Pacote de tema externo|Ativo|Integrado|Instalado|Corrompido|Dev local|Prévia|Baixar|Ativar|Ativar tema|Todos os temas|ZIP local|Caminho do ZIP do tema...|Importar|Desinstalar|Reparar|Forçar remoção|Desinstalar pacote de tema|Voltará para Classic Obsidian e limpará cache e DLC ({size}).|Desinstalar|Falha na instalação|Tentar novamente|Conectando...|Baixando... {info}|Verificando assinatura...|Extraindo...|Downloads desativados; importe um ZIP assinado localmente.|Carregando estúdio do tema...|Cores e Óptica|Geometria e Marca',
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
  const lt = (ctx, key, vars) => {
    const l = normLang(ctx?.state?.lang || ctx?.state?.config?.language);
    let txt = (DICT[l] || DICT.en)[key] || DICT.en[key] || key;
    if (vars) txt = txt.replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? S(vars[k]) : ''));
    return txt;
  };

  const api = Object.freeze({ renderThemeCover, renderClassicDetail, BR_PALS, GAL_CSS, DICT, lt, normLang });
  if (typeof module === 'object' && module.exports) module.exports = api;
  G.__agPrismThemeCovers = api;
  if (typeof window !== 'undefined' && window) window.__agPrismThemeCovers = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
