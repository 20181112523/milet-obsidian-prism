// Obsidian Prism Stats Dashboard -- Pure DOM/SVG Charts & Formatters (0 innerHTML)
(function (G) {
  'use strict';
  if (!G) return;

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PALETTE = ['#4f8bff', '#f59e0b', '#34d399', '#a78bfa', '#ec4899', '#22d3ee', '#fb923c', '#84cc16'];

  function mk(doc, tag, opts, kids) {
    const el = doc.createElement(tag);
    if (opts) {
      if (opts.cls) el.className = opts.cls;
      if (opts.text !== undefined) el.textContent = String(opts.text);
      if (opts.title) el.title = String(opts.title);
      if (opts.attrs) for (const [k, v] of Object.entries(opts.attrs)) if (v !== undefined && v !== null) el.setAttribute(k, String(v));
      if (opts.style) Object.assign(el.style, opts.style);
      if (opts.on) for (const [ev, fn] of Object.entries(opts.on)) if (typeof fn === 'function') el.addEventListener(ev, fn);
    }
    if (Array.isArray(kids)) for (const c of kids) if (c) el.appendChild(c);
    return el;
  }

  function mkSvg(doc, tag, attrs, kids) {
    const el = typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) el.setAttribute(k, String(v));
    if (Array.isArray(kids)) for (const c of kids) if (c) el.appendChild(c);
    return el;
  }

  function fmtTokens(n) {
    const v = Number(n) || 0;
    if (v >= 1e9) return (v / 1e9).toFixed(2) + 'B';
    if (v >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(1) + 'K';
    return String(Math.round(v));
  }

  function fmtCount(n) {
    const v = Number(n) || 0;
    if (v >= 1e6) return (v / 1e6).toFixed(2) + 'M';
    if (v >= 1e3) return (v / 1e3).toFixed(2) + 'K';
    return String(Math.round(v));
  }

  function fmtCost(usd, prefs) {
    const isCny = prefs?.currency === 'CNY';
    const rate = isCny ? (Number(prefs?.cnyRate) || 7.25) : 1;
    const sym = isCny ? '¥' : '$';
    const val = (Number(usd) || 0) * rate;
    if (val >= 100) return `${sym}${val.toFixed(2)}`;
    if (val >= 1) return `${sym}${val.toFixed(2)}`;
    if (val >= 0.01) return `${sym}${val.toFixed(2)}`;
    if (val > 0) return `${sym}${val.toFixed(4)}`;
    return `${sym}0.00`;
  }

  function fmtPct(ratio) {
    const v = (Number(ratio) || 0) * 100;
    return v >= 99.95 ? '100%' : v >= 10 ? v.toFixed(1) + '%' : v.toFixed(1) + '%';
  }

  function fmtShortDate(msOrStr) {
    const ms = typeof msOrStr === 'number' ? msOrStr : Date.parse(String(msOrStr || ''));
    if (!Number.isFinite(ms) || ms <= 0) return '--';
    const d = new Date(ms);
    const p = (x) => (x < 10 ? '0' + x : String(x));
    return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function fmtFullDate(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return '--';
    const d = new Date(ms);
    const p = (x) => (x < 10 ? '0' + x : String(x));
    return `${d.getFullYear()}/${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  function renderSparkline(doc, values, color = '#4f8bff') {
    const w = 240, h = 34;
    const pts = Array.isArray(values) && values.length ? values.map((v) => Math.max(0, Number(v) || 0)) : [0, 0];
    const safePts = pts.length === 1 ? [0, pts[0]] : pts;
    const maxV = Math.max(1, ...safePts);
    const stepX = w / Math.max(1, safePts.length - 1);
    const coords = safePts.map((v, i) => [+(i * stepX).toFixed(1), +(h - 3 - (v / maxV) * (h - 7)).toFixed(1)]);
    const lineD = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x},${y}`).join(' ');
    const areaD = `${lineD} L${w},${h} L0,${h} Z`;
    return mkSvg(doc, 'svg', { class: 'st-kpi-spark', viewBox: `0 0 ${w} ${h}`, preserveAspectRatio: 'none' }, [
      mkSvg(doc, 'path', { d: areaD, fill: color, 'fill-opacity': '0.12' }),
      mkSvg(doc, 'path', { d: lineD, fill: 'none', stroke: color, 'stroke-width': '1.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }),
    ]);
  }

  function renderDonut(doc, items, { centerMain, centerSub, valueFormatter }) {
    const total = items.reduce((s, it) => s + (Number(it.value) || 0), 0);
    const r = 48, cx = 64, cy = 64, circ = 2 * Math.PI * r;
    const svg = mkSvg(doc, 'svg', { viewBox: '0 0 128 128', width: 128, height: 128 });
    svg.appendChild(mkSvg(doc, 'circle', { cx, cy, r, fill: 'none', stroke: 'var(--st-elev)', 'stroke-width': '14' }));

    let offset = 0;
    const topItems = items.slice(0, 6);
    topItems.forEach((it, idx) => {
      const val = Number(it.value) || 0;
      if (val <= 0 || total <= 0) return;
      const frac = val / total;
      const dash = Math.max(1.5, frac * circ - 1.5);
      const col = it.color || PALETTE[idx % PALETTE.length];
      svg.appendChild(mkSvg(doc, 'circle', {
        cx, cy, r, fill: 'none', stroke: col, 'stroke-width': '14',
        'stroke-dasharray': `${dash.toFixed(2)} ${circ.toFixed(2)}`,
        'stroke-dashoffset': (-offset).toFixed(2),
        transform: `rotate(-90 ${cx} ${cy})`,
      }));
      offset += frac * circ;
    });

    const wrap = mk(doc, 'div', { cls: 'st-donut-svg-wrap' }, [
      svg,
      mk(doc, 'div', { cls: 'st-donut-center' }, [
        mk(doc, 'strong', { text: centerMain }),
        mk(doc, 'span', { text: centerSub }),
      ]),
    ]);

    const legend = mk(doc, 'div', { cls: 'st-legend' });
    for (let i = 0; i < topItems.length; i++) {
      const it = topItems[i];
      const col = it.color || PALETTE[i % PALETTE.length];
      const pct = total > 0 ? fmtPct((Number(it.value) || 0) / total) : '0.0%';
      legend.appendChild(mk(doc, 'div', { cls: 'st-leg-row' }, [
        mk(doc, 'span', { cls: 'st-dot', style: { background: col } }),
        mk(doc, 'span', { cls: 'st-leg-name', text: it.label, title: it.label }),
        mk(doc, 'span', { cls: 'st-leg-val', text: valueFormatter(it.value) }),
        mk(doc, 'span', { cls: 'st-leg-pct', text: pct }),
      ]));
    }
    return mk(doc, 'div', { cls: 'st-donut-body' }, [wrap, legend]);
  }

  function renderHeatmap(doc, heatmap, metric, prefs) {
    const days = Array.isArray(heatmap?.days) ? heatmap.days : [];
    const cells = Array.isArray(heatmap?.cells) ? heatmap.cells : [];
    if (!days.length) return mk(doc, 'div', { cls: 'st-empty', text: '--' });

    const pickVal = (c) => (metric === 'calls' ? Number(c?.calls || 0) : metric === 'cost' ? Number(c?.costUsd || 0) : Number(c?.tokens || 0));
    let maxVal = 0;
    for (const dayRow of cells) for (const c of dayRow) { const v = pickVal(c); if (v > maxVal) maxVal = v; }

    // Single-day (Today): render crisp 24-hour horizontal strip (00:00 -> 23:00)
    if (days.length === 1) {
      const dayRow = cells[0] || [];
      const grid = mk(doc, 'div', { cls: 'st-hm-grid is-single-day' });
      for (let hour = 0; hour < 24; hour++) {
        const cell = dayRow[hour] || {};
        const v = pickVal(cell);
        const lv = v <= 0 || maxVal <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((v / maxVal) * 4)));
        const valStr = metric === 'calls' ? `${v}` : metric === 'cost' ? fmtCost(v, prefs) : fmtTokens(v);
        const hh = hour < 10 ? '0' + hour : String(hour);
        grid.appendChild(mk(doc, 'div', { cls: 'st-hm-cell', attrs: { 'data-lv': lv }, title: `${days[0]} ${hh}:00 — ${valStr}` }));
      }
      const axis = mk(doc, 'div', { cls: 'st-hm-axis' }, ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:00'].map((t) => mk(doc, 'span', { text: t })));
      return mk(doc, 'div', { cls: 'st-hm-wrap' }, [grid, axis]);
    }

    const cols = days.length * 4;
    const rows = 6;
    const grid = mk(doc, 'div', {
      cls: 'st-hm-grid',
      style: { gridTemplateColumns: `repeat(${cols}, minmax(10px, 18px))` },
    });

    for (let r = 0; r < rows; r++) {
      for (let dIdx = 0; dIdx < days.length; dIdx++) {
        const dayRow = cells[dIdx] || [];
        for (let b = 0; b < 4; b++) {
          const hour = b * 6 + r;
          const cell = dayRow[hour] || {};
          const v = pickVal(cell);
          const lv = v <= 0 || maxVal <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((v / maxVal) * 4)));
          const valStr = metric === 'calls' ? `${v}` : metric === 'cost' ? fmtCost(v, prefs) : fmtTokens(v);
          const title = `${days[dIdx]} ${hour < 10 ? '0' : ''}${hour}:00 — ${valStr}`;
          grid.appendChild(mk(doc, 'div', { cls: 'st-hm-cell', attrs: { 'data-lv': lv }, title }));
        }
      }
    }

    const axis = mk(doc, 'div', { cls: 'st-hm-axis' });
    const step = Math.max(1, Math.floor(days.length / 6));
    for (let i = 0; i < days.length; i += step) {
      axis.appendChild(mk(doc, 'span', { text: days[i].slice(5).replace('-', '/') }));
    }
    if (days.length > 1 && (days.length - 1) % step !== 0) {
      axis.appendChild(mk(doc, 'span', { text: days[days.length - 1].slice(5).replace('-', '/') }));
    }

    return mk(doc, 'div', { cls: 'st-hm-wrap' }, [grid, axis]);
  }

  function renderHealthTimeline(doc, modelHealth) {
    const list = Array.isArray(modelHealth) ? modelHealth : [];
    if (!list.length) return mk(doc, 'div', { cls: 'st-empty', text: '--' });
    const wrap = mk(doc, 'div', { cls: 'st-hl-list' });
    for (const m of list) {
      const slots = Array.isArray(m.slots) ? m.slots : [];
      const blocks = mk(doc, 'div', {
        cls: 'st-hl-blocks',
        style: { gridTemplateColumns: `repeat(${Math.max(1, slots.length)}, minmax(8px, 1fr))` },
      });
      for (const s of slots) {
        const cls = s.calls > 0 ? (s.okRate >= 0.95 ? 'st-hl-blk is-ok' : s.okRate >= 0.7 ? 'st-hl-blk is-warn' : 'st-hl-blk is-err') : 'st-hl-blk';
        blocks.appendChild(mk(doc, 'div', { cls, title: `${s.day}: ${s.calls} req` }));
      }
      wrap.appendChild(mk(doc, 'div', { cls: 'st-hl-row' }, [
        mk(doc, 'span', { cls: 'st-hl-name', text: m.model, title: m.model }),
        blocks,
        mk(doc, 'span', { cls: 'st-hl-pct', text: fmtPct(m.okRate ?? 1) }),
      ]));
    }
    return wrap;
  }

  const api = Object.freeze({
    PALETTE, mk, mkSvg, fmtTokens, fmtCount, fmtCost, fmtPct, fmtShortDate, fmtFullDate,
    renderSparkline, renderDonut, renderHeatmap, renderHealthTimeline,
  });
  G.__agPrismStatsCharts = api;
  if (typeof window !== 'undefined' && window !== G) window.__agPrismStatsCharts = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
