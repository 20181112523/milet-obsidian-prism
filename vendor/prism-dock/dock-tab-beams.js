// Milet Obsidian Prism Dock -- Beams & 3D Orb Tab (isolated from native Appearance glow)
(function (G) {
  'use strict';
  if (!G) return;
  const W0 = typeof window !== 'undefined' ? window : G;
  const gR = (x, c, g) => x?.[c] || G[g] || W0[g] || null;
  const gB = (x) => gR(x, 'bridges', '__agPrismDockBridges');
  const gC = (x) => (gB(x)?.gCfg ? gB(x).gCfg(x) : (x?.state?.config || x?.state || {}));
  const isZh = (x) => {
    const l = String(x?.state?.lang || gC(x)?.language || 'zh-CN').toLowerCase();
    return l.startsWith('zh') || l === 'auto';
  };
  const tr = (x, zh, en) => (isZh(x) ? zh : en);
  const isOn = (v) => v === 'on' || v === true;
  const sCol = (el, h) => {
    if (!el) return;
    el.setAttribute('data-collapsed', h ? '1' : '0');
    if (h) { el.setAttribute('aria-hidden', 'true'); el.setAttribute('inert', ''); }
    else { el.removeAttribute('aria-hidden'); el.removeAttribute('inert'); }
  };
  const pt = (x, o) => {
    if (typeof x?.patchConfig === 'function') {
      return Promise.resolve(x.patchConfig(o)).catch((e) => {
        x.showHumanError?.(e || { code: 'config_write_failed' });
        return null;
      });
    }
    return Promise.resolve(null);
  };

  const PAL_GRAD = {
    gemini: 'linear-gradient(90deg,#4285F4,#9B72CB,#EB4335,#FA8C33,#FABC05,#34A853)',
    aurora: 'linear-gradient(90deg,#29E09E,#26BDFA,#7561FA,#DB70FA)',
    colorful: 'linear-gradient(90deg,#33D170,#2E94F2,#AD57F2,#FA57A3,#FA9E38)',
    neon: 'linear-gradient(90deg,#00D6FA,#4766FF,#D133FA,#FA3394)',
    accent: 'linear-gradient(90deg,var(--primary,#4285F4),color-mix(in srgb,var(--primary,#4285F4) 70%,white),var(--primary,#4285F4))',
  };
  const gradOf = (id, composerId) => PAL_GRAD[id === 'sync' ? composerId : id] || PAL_GRAD.gemini;

  function paletteRow(K, x, o) {
    const M = K.mk;
    let cur = String(o.value || o.defaultValue || 'gemini');
    const preview = M(x, 'span', {
      attrs: { 'aria-hidden': 'true', 'data-palette-preview': o.key },
      style: `display:inline-block;width:48px;height:8px;border-radius:999px;flex:none;border:1px solid rgba(255,255,255,.16);background:${o.resolveGrad(cur)}`,
    });
    const btns = [];
    const swatches = new Map();
    const applyBtnStyle = (btn, active) => {
      if (!btn?.style) return;
      btn.style.borderColor = active ? 'var(--accent,var(--primary,#60a5fa))' : 'var(--hairline,rgba(255,255,255,.14))';
      btn.style.background = active ? 'var(--seg-active-bg,rgba(255,255,255,.12))' : 'var(--recessed,rgba(255,255,255,.04))';
      btn.style.color = active ? 'var(--ink-primary,inherit)' : 'var(--ink-secondary,inherit)';
      btn.style.boxShadow = active ? '0 0 0 1px color-mix(in srgb,var(--accent,var(--primary,#60a5fa)) 45%,transparent)' : 'none';
    };
    const updateActive = (v) => {
      cur = String(v);
      preview.style.background = o.resolveGrad(cur);
      for (const b of btns) {
        const on = b.getAttribute?.('data-value') === cur;
        b.classList?.toggle?.('is-active', on);
        b.setAttribute?.('aria-checked', on ? 'true' : 'false');
        if (on) b.setAttribute?.('data-active', '1');
        else b.removeAttribute?.('data-active');
        applyBtnStyle(b, on);
      }
    };
    const grid = M(x, 'div', {
      attrs: { role: 'radiogroup', 'aria-label': o.title },
      style: 'display:flex;flex-wrap:wrap;gap:6px;width:100%',
    }, o.options.map(([val, label]) => {
      const on = val === cur;
      const sw = M(x, 'span', {
        attrs: { 'aria-hidden': 'true', 'data-swatch': val },
        style: `display:inline-block;width:18px;height:10px;border-radius:999px;flex:none;border:1px solid rgba(255,255,255,.18);background:${o.resolveGrad(val)}`,
      });
      swatches.set(val, sw);
      const b = M(x, 'button', {
        type: 'button',
        class: on ? 'seg-btn is-active' : 'seg-btn',
        attrs: {
          role: 'radio', 'data-value': val, 'aria-checked': on ? 'true' : 'false',
          ...(on ? { 'data-active': '1' } : null),
          'data-testid': `prism-dock-${o.key}-${val}`,
        },
        style: 'display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:8px;border:1px solid transparent;font-size:12px;line-height:1.2;cursor:pointer;flex:none;width:auto',
        on: {
          click(ev) {
            ev?.stopPropagation?.();
            updateActive(val);
            o.onChange?.(val);
          },
        },
      }, [sw, M(x, 'span', { text: label })]);
      applyBtnStyle(b, on);
      btns.push(b);
      return b;
    }));
    const row = M(x, 'div', {
      class: 'ctrl-row is-stacked',
      attrs: { 'data-prism-control': o.key, 'data-prism-key': o.key, 'data-field-id': o.key, 'data-testid': `prism-dock-ctrl-${o.key}` },
    }, [
      M(x, 'div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%' }, [
        M(x, 'span', { class: 'ctrl-label', text: o.title }),
        preview,
      ]),
      grid,
    ]);
    row.refreshSwatches = () => {
      preview.style.background = o.resolveGrad(cur);
      for (const [val, sw] of swatches) sw.style.background = o.resolveGrad(val);
    };
    return row;
  }

  function render(ct, x) {
    const K = gR(x, 'uiKit', '__agPrismDockUiKit');
    if (!ct || !x || !K) return;
    K.clr(ct);
    const M = K.mk, cfg = gC(x);
    const cOn = isOn(cfg.ptComposerBeam);
    const sOn = isOn(cfg.ptSidebarBeam);
    const oOn = isOn(cfg.ptProgressOrb);
    let curComposerPal = String(cfg.ptComposerBeamPalette || 'gemini');

    const sub = (id, col, items) => {
      const w = M(x, 'div', { class: 'ws-subparams', 'data-beams-subparams': id }, [
        M(x, 'div', { class: 'ws-subparams-inner' }, items.filter(Boolean)),
      ]);
      sCol(w, col);
      return w;
    };

    const palOpts = [
      ['gemini', 'Gemini'],
      ['aurora', tr(x, '极光', 'Aurora')],
      ['colorful', tr(x, '炫彩', 'Colorful')],
      ['neon', tr(x, '霓虹', 'Neon')],
      ['accent', tr(x, '主题色', 'Accent')],
    ];
    const sbPalOpts = [['sync', tr(x, '跟随输入框', 'Sync')], ...palOpts];
    const sbStyleOpts = [
      ['sweep', tr(x, '底部扫光', 'Sweep')],
      ['pulse-inner', tr(x, '内发光脉冲', 'Inner Pulse')],
      ['pulse-outside', tr(x, '外光晕脉冲', 'Outer Pulse')],
    ];
    const pctStep = (v) => String(Math.max(25, Math.min(200, Math.round(Number(v) / 25) * 25)));
    const dial = (key, title, curVal) => {
      let row = null;
      const fmt = (v) => `${v}%`;
      const syncPct = (el, v) => el?.style?.setProperty?.('--range-pct', `${(((Math.max(25, Math.min(200, Number(v) || 100)) - 25) / 175) * 100).toFixed(1)}%`);
      const initVal = Number(curVal) || 100;
      row = K.sliderRow(x, {
        key, title, min: 25, max: 200, step: 25, value: initVal, defaultValue: 100,
        format: fmt, rowClass: 'ctrl-row prism-slider-row',
        onInput: (v, re) => syncPct(re, v),
        onCommit: (v, re) => { syncPct(re, v); void pt(x, { [key]: pctStep(v) }); },
        onReset: (dv) => {
          const re = row?.querySelector?.('.prism-range'), ve = row?.querySelector?.('.prism-slider-val');
          if (re) { re.value = String(dv); syncPct(re, dv); }
          if (ve) ve.textContent = fmt(dv);
          void pt(x, { [key]: pctStep(dv) });
        },
      });
      syncPct(row?.querySelector?.('.prism-range'), initVal);
      return row;
    };

    let sbPalRow = null;
    const cPalRow = paletteRow(K, x, {
      key: 'ptComposerBeamPalette', title: tr(x, '流光配色', 'Beam palette'),
      value: curComposerPal, defaultValue: 'gemini', options: palOpts,
      resolveGrad: (v) => gradOf(v, curComposerPal),
      onChange: (v) => {
        curComposerPal = v;
        sbPalRow?.refreshSwatches?.();
        void pt(x, { ptComposerBeamPalette: v });
      },
    });

    const cSub = sub('composer', !cOn, [
      cPalRow,
      dial('ptComposerBeamSpeed', tr(x, '旋转速度', 'Speed'), cfg.ptComposerBeamSpeed),
      dial('ptComposerBeamThickness', tr(x, '流光粗细', 'Thickness'), cfg.ptComposerBeamThickness),
    ]);

    const cCard = K.section(x, {
      id: 'beams-composer',
      className: 'dock-group is-spacious',
      title: '01 / ' + tr(x, '工作时输入框流光（WebGL）', 'Composer Working Beam (WebGL)'),
      notice: tr(x, '独立图层渲染，与「外观 → 环境氛围光浓度」互不影响，即使原生设为 0% 也可单独亮起。', 'Rendered on an independent layer; works even when native Ambient Glow is 0%.'),
      children: [
        K.toggleRow(x, {
          key: 'ptComposerBeam', title: tr(x, '启用输入框工作流光', 'Enable composer working beam'),
          desc: tr(x, 'Agent 执行任务时沿输入框边框旋转发光，空闲自动淡出并停止渲染。', 'Orbits the composer border while the agent works; fades out and stops when idle.'),
          checked: cOn, onChange: (n) => { sCol(cSub, !n); void pt(x, { ptComposerBeam: n ? 'on' : 'off' }); },
        }),
        cSub,
      ],
    });

    sbPalRow = paletteRow(K, x, {
      key: 'ptSidebarBeamPalette', title: tr(x, '流光配色', 'Beam palette'),
      value: String(cfg.ptSidebarBeamPalette || 'sync'), defaultValue: 'sync', options: sbPalOpts,
      resolveGrad: (v) => gradOf(v, curComposerPal),
      onChange: (v) => void pt(x, { ptSidebarBeamPalette: v }),
    });

    const sSub = sub('sidebar', !sOn, [
      K.segmentRow(x, {
        key: 'ptSidebarBeamStyle', title: tr(x, '流光样式', 'Beam style'),
        value: String(cfg.ptSidebarBeamStyle || 'sweep'), defaultValue: 'sweep',
        options: sbStyleOpts, onChange: (v) => void pt(x, { ptSidebarBeamStyle: v }),
      }),
      sbPalRow,
      dial('ptSidebarBeamSpeed', tr(x, '动画速度', 'Speed'), cfg.ptSidebarBeamSpeed),
      K.toggleRow(x, {
        key: 'ptSidebarHideSpinner', title: tr(x, '隐藏原生转圈图标', 'Hide native spinner'),
        desc: tr(x, '运行中会话亮起流光时隐藏原本的转圈图标，避免视觉重复。', 'Hides the native loading spinner on rows that already show the beam.'),
        checked: isOn(cfg.ptSidebarHideSpinner), onChange: (n) => void pt(x, { ptSidebarHideSpinner: n ? 'on' : 'off' }),
      }),
    ]);

    const sCard = K.section(x, {
      id: 'beams-sidebar',
      className: 'dock-group is-spacious',
      title: '02 / ' + tr(x, '侧栏运行中会话流光', 'Sidebar Running Beam'),
      children: [
        K.toggleRow(x, {
          key: 'ptSidebarBeam', title: tr(x, '启用侧栏运行流光', 'Enable sidebar running beam'),
          desc: tr(x, '左侧栏正在运行的会话显示流光边框，等待审批时切换琥珀色，空闲自动熄灭。', 'Highlights active sidebar conversations with a beam; turns amber while waiting for approval.'),
          checked: sOn, onChange: (n) => { sCol(sSub, !n); void pt(x, { ptSidebarBeam: n ? 'on' : 'off' }); },
        }),
        sSub,
      ],
    });

    const oCard = K.section(x, {
      id: 'beams-orb',
      className: 'dock-group is-spacious',
      title: '03 / ' + tr(x, '右侧 3D 任务进度粒子球', '3D Progress Particle Orb'),
      children: [
        K.toggleRow(x, {
          key: 'ptProgressOrb', title: tr(x, '启用 3D 任务进度粒子球', 'Enable 3D progress orb'),
          desc: tr(x, '在右侧辅助/概览面板顶部按阶段呈现 128 粒子 3D 变形（思考/检索/工具/生成/等待），收起或失焦自动休眠。', 'Shows a 128-particle morphing 3D orb in the right panel header; pauses when hidden or unfocused.'),
          checked: oOn, onChange: (n) => void pt(x, { ptProgressOrb: n ? 'on' : 'off' }),
        }),
      ],
    });

    ct.appendChild(cCard);
    ct.appendChild(sCard);
    ct.appendChild(oCard);
  }

  function getSearchItems(x) {
    const sLabel = tr(x, '流光与粒子', 'Beams & Orb');
    const items = [
      ['ptComposerBeam', 'beams-composer', tr(x, '工作时输入框流光', 'Composer working beam'), ['beam', 'webgl', 'composer', '流光', '输入框']],
      ['ptComposerBeamPalette', 'beams-composer', tr(x, '输入框流光配色', 'Composer beam palette'), ['beam', 'palette', 'color', '配色']],
      ['ptComposerBeamSpeed', 'beams-composer', tr(x, '输入框流光速度', 'Composer beam speed'), ['beam', 'speed', '速度']],
      ['ptComposerBeamThickness', 'beams-composer', tr(x, '输入框流光粗细', 'Composer beam thickness'), ['beam', 'thickness', '粗细']],
      ['ptSidebarBeam', 'beams-sidebar', tr(x, '侧栏运行中会话流光', 'Sidebar running beam'), ['sidebar', 'beam', '侧栏', '流光']],
      ['ptSidebarBeamStyle', 'beams-sidebar', tr(x, '侧栏流光样式', 'Sidebar beam style'), ['sweep', 'pulse', '样式']],
      ['ptSidebarBeamPalette', 'beams-sidebar', tr(x, '侧栏流光配色', 'Sidebar beam palette'), ['sidebar', 'palette', '配色']],
      ['ptSidebarBeamSpeed', 'beams-sidebar', tr(x, '侧栏流光速度', 'Sidebar beam speed'), ['sidebar', 'speed', '速度']],
      ['ptSidebarHideSpinner', 'beams-sidebar', tr(x, '隐藏原生转圈图标', 'Hide native spinner'), ['spinner', '转圈']],
      ['ptProgressOrb', 'beams-orb', tr(x, '3D 任务进度粒子球', '3D progress particle orb'), ['orb', '3d', 'particle', '粒子球']],
    ];
    return items.map(([k, sec, label, kw]) => ({
      id: 'beams:' + k, key: k, fieldId: k, tab: 'beams', sectionId: sec, section: sec,
      sectionLabel: sLabel, title: label, label, collapsed: false, keywords: kw,
    }));
  }

  const mod = { render, getSearchItems };
  (G.__agPrismDockModules = G.__agPrismDockModules || {}).beams = mod;
  if (typeof module === 'object' && module && module.exports) module.exports = mod;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
