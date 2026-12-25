// Milet Obsidian Prism -- Ported WebGL Composer Working Border Beam (src/runtime/pt-working-beam.js)
// Independent of native Ambient Glow / Prism Rim. Default off (0 B DOM / 0 rAF / 0 observers).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const STYLE_ID = 'milet-pt-working-beam-css';
  const BEAM_ATTR = 'data-milet-pt-beam';
  const HOST_ATTR = 'data-milet-pt-beam-host';
  const NO_TR = [
    ['translate', 'no'], ['data-no-translate', 'true'], ['data-ag-localization-skip', 'true'],
    ['data-agy-no-translate', 'true'], ['data-antigravity-zh-skip', '1'],
    ['data-ag-no-i18n', '1'], ['data-agi18n-ignore', 'true'], ['data-ag-owned', '1'],
  ];

  const PALETTES = {
    gemini: [[0.26, 0.52, 0.96, 1], [0.61, 0.45, 0.80, 1], [0.92, 0.26, 0.21, 1], [0.98, 0.55, 0.20, 1], [0.98, 0.74, 0.02, 1], [0.20, 0.66, 0.33, 1]],
    aurora: [[0.16, 0.88, 0.62, 1], [0.15, 0.74, 0.98, 1], [0.46, 0.38, 0.98, 1], [0.86, 0.44, 0.98, 1]],
    colorful: [[0.20, 0.82, 0.44, 1], [0.18, 0.58, 0.95, 1], [0.68, 0.34, 0.95, 1], [0.98, 0.34, 0.64, 1], [0.98, 0.62, 0.22, 1]],
    neon: [[0.00, 0.84, 0.98, 1], [0.28, 0.40, 1.00, 1], [0.82, 0.20, 0.98, 1], [0.98, 0.20, 0.58, 1]],
  };

  const VERT_SRC = 'attribute vec2 a_pos;void main(){gl_Position=vec4(a_pos,0.0,1.0);}';
  const FRAG_SRC = `precision highp float;
const float PI=3.14159265359;
uniform vec2 u_res;uniform float u_dpr;uniform vec2 u_size;uniform float u_pad;uniform float u_radius;
uniform float u_phase;uniform float u_arc;uniform float u_glow;uniform float u_thickness;
uniform float u_intensity;uniform float u_fade;uniform float u_dark;uniform vec4 u_colors[8];uniform int u_count;
float sdBox(vec2 p,vec2 hs,float r){vec2 q=abs(p)-(hs-r);return length(max(q,vec2(0.0)))+min(max(q.x,q.y),0.0)-r;}
float pParam(vec2 p,vec2 hs,float r){
  vec2 ih=max(hs-r,vec2(0.0));float q=PI*r*0.5;float L=4.0*ih.x+4.0*ih.y+4.0*q;
  float bBL=ih.y+q+2.0*ih.x;float bL=bBL+q;float bTL=bL+2.0*ih.y;float bTR=bTL+q+2.0*ih.x;
  vec2 ap=abs(p);float s;
  if(ap.x>ih.x&&ap.y>ih.y){vec2 v=ap-ih;float a=atan(v.y,v.x);
    if(p.x>=0.0&&p.y>=0.0)s=ih.y+r*a;else if(p.x<0.0&&p.y>=0.0)s=bBL+r*(PI*0.5-a);
    else if(p.x<0.0)s=bTL+r*a;else s=bTR+r*(PI*0.5-a);
  }else if((hs.x-ap.x)<(hs.y-ap.y)){s=p.x>=0.0?(p.y>=0.0?p.y:L+p.y):(bL+(ih.y-p.y));}
  else{s=p.y>=0.0?(ih.y+q+(ih.x-p.x)):(bTL+q+(p.x+ih.x));}
  return fract(s/max(L,0.001));
}
vec4 gCol(int i){if(i<=0)return u_colors[0];if(i==1)return u_colors[1];if(i==2)return u_colors[2];if(i==3)return u_colors[3];if(i==4)return u_colors[4];if(i==5)return u_colors[5];if(i==6)return u_colors[6];return u_colors[7];}
vec4 sPal(float t){if(u_count<=1)return u_colors[0];float x=clamp(t,0.0,1.0)*float(u_count-1);int i=int(floor(x));if(i>u_count-2)i=u_count-2;return mix(gCol(i),gCol(i+1),x-float(i));}
vec2 bPt(float s,vec2 hs,float r){
  vec2 ih=max(hs-r,vec2(0.0));float q=PI*r*0.5;float L=4.0*ih.x+4.0*ih.y+4.0*q;float rr=max(r,0.001);
  s=s-L*floor(s/max(L,0.001));float l=ih.y;
  if(s<l)return vec2(hs.x,s);s-=l;l=q;if(s<l){float a=s/rr;return vec2(ih.x,ih.y)+r*vec2(cos(a),sin(a));}s-=l;
  l=2.0*ih.x;if(s<l)return vec2(ih.x-s,hs.y);s-=l;l=q;if(s<l){float a=PI*0.5+s/rr;return vec2(-ih.x,ih.y)+r*vec2(cos(a),sin(a));}s-=l;
  l=2.0*ih.y;if(s<l)return vec2(-hs.x,ih.y-s);s-=l;l=q;if(s<l){float a=PI+s/rr;return vec2(-ih.x,-ih.y)+r*vec2(cos(a),sin(a));}s-=l;
  l=2.0*ih.x;if(s<l)return vec2(-ih.x+s,-hs.y);s-=l;l=q;if(s<l){float a=PI*1.5+s/rr;return vec2(ih.x,-ih.y)+r*vec2(cos(a),sin(a));}s-=l;
  return vec2(hs.x,-ih.y+s);
}
vec4 glowBlobs(vec2 p,float absSd,vec2 hs,float r,float sig){
  vec2 ih=max(hs-r,vec2(0.0));float q=PI*r*0.5;float L=4.0*ih.x+4.0*ih.y+4.0*q;float delta=u_arc*L/40.0;
  float sN=max(sig,0.5);float sT=max(sN,0.72*delta);if(absSd>3.0*sN)return vec4(0.0);
  float iT=0.5/(sT*sT);float iN=0.5/(sN*sN);float nm=delta/(sT*2.50663);float st=1.0-u_arc;
  vec4 acc=vec4(0.0);float dn2=absSd*absSd;
  for(int k=0;k<40;k++){
    float t=(float(k)+0.5)/40.0;vec2 pt=bPt(fract(st+t*u_arc+u_phase)*L,hs,r);vec2 dv=p-pt;
    float d2=dot(dv,dv);float dt2=max(0.0,d2-dn2);float g=exp(-(dt2*iT+dn2*iN));if(g<0.004)continue;
    float v=g*nm*pow(sin(PI*t),1.6);vec4 c=sPal(t);v*=clamp(c.a,0.0,1.0);acc+=vec4(c.rgb*v,v);
  }return acc;
}
void main(){
  if(u_fade<=0.001){gl_FragColor=vec4(0.0);return;}
  vec2 pos=vec2(gl_FragCoord.x,u_res.y-gl_FragCoord.y)/u_dpr;vec2 hs=u_size*0.5;
  float r=min(u_radius,min(hs.x,hs.y));vec2 p=pos-(vec2(u_pad)+hs);float th=clamp(u_thickness,0.25,2.0);
  float sd=sdBox(p,hs,r);if(sd>u_pad){gl_FragColor=vec4(0.0);return;}
  float dIn=max(0.0,-sd);float oFade=min(max(u_pad-0.4,0.5),4.4*th);
  float oM=1.0-smoothstep(0.0,oFade,max(0.0,sd));float iM=smoothstep(min(u_pad,2.4*th),-0.4*th,sd);
  vec4 acc=vec4(0.0);float tt=(fract(pParam(p,hs,r)-u_phase)-(1.0-u_arc))/u_arc;
  if(tt>=0.0){
    float pf=pow(sin(PI*clamp(tt,0.0,1.0)),1.2);float ci=0.45*th;float co=max(ci+0.55,2.05*th);
    float cr=mix(1.12,1.0,u_dark)*(1.0-smoothstep(ci,co,abs(sd)))*smoothstep(max(0.75,2.1*th),-0.2*th,sd);
    float hl=mix(0.46,0.62,u_dark)*exp(-dIn/max(u_glow*0.14,0.25))*oM;
    vec4 c=sPal(tt);float w=(cr+hl)*pf*clamp(c.a,0.0,1.0);acc+=vec4(c.rgb*w,w);
  }
  acc+=mix(0.32,0.54,u_dark)*max(iM,0.24*oM)*glowBlobs(p,abs(sd),hs,r,max(u_glow,0.001)*0.72);
  if(acc.a<=0.0001){gl_FragColor=vec4(0.0);return;}
  float a=clamp(acc.a*u_intensity*u_fade,0.0,1.0);gl_FragColor=vec4((acc.rgb/acc.a)*a,a);
}`;

  const BEAM_CSS = `
[${HOST_ATTR}="1"]{position:relative!important}
.milet-pt-beam-canvas,.milet-pt-beam-svg{position:absolute;inset:-6px;width:calc(100% + 12px);height:calc(100% + 12px);pointer-events:none;z-index:4;border-radius:inherit}
.milet-pt-beam-svg{opacity:0;transition:opacity .32s ease}
.milet-pt-beam-svg[data-active="true"]{opacity:1}
@keyframes milet-pt-beam-dash{0%{stroke-dashoffset:100}100%{stroke-dashoffset:0}}
.milet-pt-beam-arc{animation:milet-pt-beam-dash calc(2.8s / var(--milet-beam-speed,1)) linear infinite}
.milet-pt-beam-svg[data-active="false"] .milet-pt-beam-arc{animation-play-state:paused}
`;

  const isFn = (v) => typeof v === 'function';
  const markOwned = (el) => { if (isFn(el?.setAttribute)) for (let i = 0; i < NO_TR.length; i++) el.setAttribute(NO_TR[i][0], NO_TR[i][1]); return el; };
  const clampPct = (v) => { const n = Number(v); return Number.isFinite(n) ? Math.max(25, Math.min(200, Math.round(n))) : 100; };
  const normPal = (v) => { const s = String(v || '').trim().toLowerCase(); return s === 'accent' || PALETTES[s] ? s : 'gemini'; };
  const isOn = (v) => v === 'on' || v === true;

  function resolveAccentRgb(doc) {
    try {
      const c = doc.createElement('canvas'); c.width = 1; c.height = 1;
      const ctx = c.getContext?.('2d', { willReadFrequently: true });
      if (ctx) {
        for (const el of [doc.body, doc.documentElement]) {
          const raw = (G.getComputedStyle?.(el)?.getPropertyValue?.('--primary') || G.getComputedStyle?.(el)?.getPropertyValue?.('--accent') || '').trim();
          if (!raw) continue;
          ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = 'rgba(0,0,0,0)'; ctx.fillStyle = raw; ctx.fillRect(0, 0, 1, 1);
          const d = ctx.getImageData(0, 0, 1, 1).data;
          if (d[3] > 0) return [d[0] / 255, d[1] / 255, d[2] / 255];
        }
      }
    } catch {}
    return [0.26, 0.52, 0.96];
  }

  function resolveColors(pal, doc) {
    if (pal === 'accent') {
      const [r, g, b] = resolveAccentRgb(doc);
      const hi = [Math.min(1, r * 1.18 + 0.12), Math.min(1, g * 1.18 + 0.12), Math.min(1, b * 1.18 + 0.12)];
      return [[r, g, b, 0.32], [r, g, b, 1], [hi[0], hi[1], hi[2], 1], [r, g, b, 0.32]];
    }
    return PALETTES[pal] || PALETTES.gemini;
  }

  function initGl(canvas) {
    const gl = canvas.getContext?.('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false, preserveDrawingBuffer: false })
      || canvas.getContext?.('experimental-webgl', { alpha: true, antialias: false, premultipliedAlpha: true, depth: false, stencil: false });
    if (!gl) return null;
    const comp = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) { gl.deleteShader(sh); return null; } return sh; };
    const vs = comp(gl.VERTEX_SHADER, VERT_SRC), fs = comp(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) { if (vs) gl.deleteShader(vs); if (fs) gl.deleteShader(fs); return null; }
    const prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    gl.deleteShader(vs); gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl.deleteProgram(prog); return null; }
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'a_pos'); gl.enableVertexAttribArray(aPos); gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.useProgram(prog);
    const u = (n) => gl.getUniformLocation(prog, n);
    return { gl, prog, buf, loc: { res: u('u_res'), dpr: u('u_dpr'), size: u('u_size'), pad: u('u_pad'), radius: u('u_radius'), phase: u('u_phase'), arc: u('u_arc'), glow: u('u_glow'), thickness: u('u_thickness'), intensity: u('u_intensity'), fade: u('u_fade'), dark: u('u_dark'), colors: u('u_colors[0]'), count: u('u_count') } };
  }

  const CV_SEL = '[data-testid="conversation-view"]';
  const SIDEBAR_SEL = 'aside, [data-testid="sidebar-split"] > div:first-child, [data-testid="conversation-row-sidebar"], .agy-sidebar-row';
  const SUBAGENT_SEL = '[data-testid="subagent-tab-conversation"], [data-testid="side-question-tab-content"], [data-testid="side-question-tab-conversation"]';
  const STOP_BTN_SEL = '[data-testid="input-cancel-button"], [data-testid="stop-button"], button[aria-label*="Stop" i], button[aria-label*="Cancel generation" i], button[aria-label*="停止"], button[aria-label*="取消生成"]';
  const RUN_IND_SEL = '[data-testid="status-task-running"], [data-testid="composer-loading-indicator"], [data-testid="agent-running-indicator"], [data-testid="thinking-collapsible-trigger"][data-op-thought-state="streaming"]';
  const HIDDEN_ANC_SEL = '[hidden], .hidden, [aria-hidden="true"], [data-ag-offscreen="1"]';

  function isVisibleEl(el) {
    if (!el || el.isConnected === false || el.hidden === true || el.getAttribute?.('aria-hidden') === 'true') return false;
    const st = el.style;
    if (st && (st.display === 'none' || st.visibility === 'hidden' || st.opacity === '0')) return false;
    if (el.closest?.(HIDDEN_ANC_SEL)) return false;
    const r = el.getBoundingClientRect?.();
    if (r && !(r.width > 0 && r.height > 0)) return false;
    return true;
  }

  function queryList(scope, sel) {
    if (!scope) return [];
    if (isFn(scope.querySelectorAll)) return Array.from(scope.querySelectorAll(sel) || []);
    const one = scope.querySelector?.(sel);
    return one ? [one] : [];
  }

  function isUsableComposer(el) {
    if (!el || el.closest?.(SUBAGENT_SEL) || el.closest?.('.agy-home') || !isVisibleEl(el)) return false;
    const r = el.getBoundingClientRect?.();
    return !r || r.height >= 32;
  }

  function findComposerFrame(doc) {
    if (!doc) return null;
    for (const trig of queryList(doc, '[data-testid="model-selector-trigger"]')) {
      const card = trig.closest?.('.surface-composer-card');
      if (isUsableComposer(card)) return card;
    }
    for (const card of queryList(doc, '.surface-composer-card')) {
      if (isUsableComposer(card)) return card;
    }
    for (const box of queryList(doc, '[data-testid="agent-input-box"], [data-testid="composer"], .agy-composer')) {
      if (!isUsableComposer(box)) continue;
      if (box.matches?.('[data-testid="agent-input-box"],[data-testid="composer"]')) {
        const inner = box.querySelector?.(':scope > .rounded-2xl, :scope > .rounded-xl, :scope > form');
        if (inner && isVisibleEl(inner) && (inner.getBoundingClientRect?.().height ?? 40) >= 40) return inner;
      }
      return box;
    }
    return null;
  }

  function isAgentWorking(doc, frame) {
    if (!frame || !isVisibleEl(frame)) return false;
    const composerScope = frame.closest?.('.surface-composer-card,[data-testid="agent-input-box"],[data-testid="composer"]') || frame;
    const convScope = frame.closest?.(CV_SEL) || null;
    for (const btn of queryList(composerScope, STOP_BTN_SEL)) {
      if (btn.disabled === true || btn.getAttribute?.('aria-disabled') === 'true') continue;
      if (btn.closest?.(SUBAGENT_SEL) || !isVisibleEl(btn)) continue;
      return true;
    }
    const runScope = convScope || composerScope;
    for (const ind of queryList(runScope, RUN_IND_SEL)) {
      if (ind.closest?.(SIDEBAR_SEL) || ind.closest?.(SUBAGENT_SEL) || !isVisibleEl(ind)) continue;
      return true;
    }
    return false;
  }

  function createPtWorkingBeamController(opts = {}) {
    const win = opts.win || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || win?.document || (typeof document !== 'undefined' ? document : null);
    let enabled = isOn(opts.ptComposerBeam);
    let palette = normPal(opts.ptComposerBeamPalette);
    let speed = clampPct(opts.ptComposerBeamSpeed);
    let thickness = clampPct(opts.ptComposerBeamThickness);
    let dead = false, hostEl = null, canvas = null, svgEl = null, glState = null, glFailed = false, ctxLost = false;
    let onCtxLost = null, onCtxRestored = null;
    let raf = 0, lastTs = 0, lastCheckAt = 0, fade = 0, phase = 0.62, active = false, inViewport = true;
    let box = { w: 0, h: 0, r: 16 }, mo = null, ro = null, io = null, scanTimer = 0, uploaded = null, flat = new Float32Array(32), palCount = 0, palDark = null, palAt = -Infinity, lastPal = '';

    const isDark = () => {
      const de = doc?.documentElement;
      if (de?.getAttribute?.('data-ag-cs-theme') === 'light') return false;
      if (de?.getAttribute?.('data-ag-cs-theme') === 'dark') return true;
      return Boolean(de?.classList?.contains?.('dark'));
    };

    const ensureStyle = () => {
      if (!doc?.createElement || doc.getElementById?.(STYLE_ID)) return;
      const st = markOwned(doc.createElement('style')); st.id = STYLE_ID; st.textContent = BEAM_CSS;
      (doc.head || doc.documentElement)?.appendChild?.(st);
    };

    const removeStyle = () => { try { doc?.getElementById?.(STYLE_ID)?.remove?.(); } catch {} };

    const disposeGl = () => {
      if (!glState) return;
      try { glState.gl.deleteBuffer(glState.buf); glState.gl.deleteProgram(glState.prog); glState.gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {}
      glState = null;
    };

    const unbindCanvasEvents = (cv) => {
      if (cv) {
        if (onCtxLost) try { cv.removeEventListener?.('webglcontextlost', onCtxLost, false); } catch {}
        if (onCtxRestored) try { cv.removeEventListener?.('webglcontextrestored', onCtxRestored, false); } catch {}
      }
      onCtxLost = null;
      onCtxRestored = null;
    };

    const clearOverlay = () => {
      if (raf) { try { win.cancelAnimationFrame?.(raf); } catch {} raf = 0; }
      lastTs = 0; lastCheckAt = 0; fade = 0; ctxLost = false;
      const oldCanvas = canvas;
      unbindCanvasEvents(oldCanvas);
      canvas = null;
      try { oldCanvas?.remove?.(); } catch {}
      try { svgEl?.remove?.(); } catch {} svgEl = null;
      disposeGl();
      if (ro) { try { ro.disconnect(); } catch {} ro = null; }
      if (io) { try { io.disconnect(); } catch {} io = null; }
      if (hostEl) { try { hostEl.removeAttribute?.(HOST_ATTR); } catch {} hostEl = null; }
      uploaded = null; palCount = 0;
    };

    const stopObservers = () => {
      if (scanTimer) { try { clearTimeout(scanTimer); } catch {} scanTimer = 0; }
      if (mo) { try { mo.disconnect(); } catch {} mo = null; }
      win?.removeEventListener?.('focus', wake);
      win?.removeEventListener?.('blur', wake);
      win?.removeEventListener?.('resize', onResize);
      doc?.removeEventListener?.('visibilitychange', wake);
    };

    const measure = () => {
      if (!hostEl || hostEl.isConnected === false) return false;
      const rect = hostEl.getBoundingClientRect?.();
      if (!rect || rect.width < 20 || rect.height < 20) return false;
      const r = parseFloat(win.getComputedStyle?.(hostEl)?.borderTopLeftRadius || '') || 16;
      const nw = Math.round(rect.width), nh = Math.round(rect.height), nr = Math.round(r);
      if (nw !== box.w || nh !== box.h || nr !== box.r) { box = { w: nw, h: nh, r: nr }; uploaded = null; }
      return true;
    };

    const updatePadStyle = (el, pad) => {
      if (!el?.style) return;
      el.style.inset = `-${pad}px`;
      el.style.width = `calc(100% + ${pad * 2}px)`;
      el.style.height = `calc(100% + ${pad * 2}px)`;
    };

    const mountSvgFallback = (pad, keepCanvas = false) => {
      if (!hostEl || !doc?.createElementNS) return;
      if (!keepCanvas) {
        unbindCanvasEvents(canvas);
        try { canvas?.remove?.(); } catch {} canvas = null;
      }
      try { svgEl?.remove?.(); } catch {} svgEl = null;
      const ns = 'http://www.w3.org/2000/svg';
      const sv = markOwned(doc.createElementNS(ns, 'svg'));
      sv.setAttribute('class', 'milet-pt-beam-svg');
      sv.setAttribute(BEAM_ATTR, 'composer');
      sv.setAttribute('aria-hidden', 'true');
      sv.setAttribute('fill', 'none');
      sv.setAttribute('preserveAspectRatio', 'none');
      const cols = resolveColors(palette, doc);
      const toHex = (c) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
      const defs = doc.createElementNS(ns, 'defs');
      const grad = doc.createElementNS(ns, 'linearGradient');
      grad.setAttribute('id', 'milet-pt-beam-fb-grad');
      grad.setAttribute('x1', '0%'); grad.setAttribute('y1', '0%'); grad.setAttribute('x2', '100%'); grad.setAttribute('y2', '100%');
      [0, Math.floor(cols.length / 2), cols.length - 1].forEach((ci, idx) => {
        const stop = doc.createElementNS(ns, 'stop');
        stop.setAttribute('offset', idx === 0 ? '0%' : idx === 1 ? '50%' : '100%');
        stop.setAttribute('stop-color', toHex(cols[ci]));
        grad.appendChild(stop);
      });
      defs.appendChild(grad);
      const flt = doc.createElementNS(ns, 'filter');
      flt.setAttribute('id', 'milet-pt-beam-fb-glow');
      flt.setAttribute('x', '-40%'); flt.setAttribute('y', '-40%'); flt.setAttribute('width', '180%'); flt.setAttribute('height', '180%');
      const blur = doc.createElementNS(ns, 'feGaussianBlur');
      blur.setAttribute('stdDeviation', '4');
      flt.appendChild(blur);
      defs.appendChild(flt);
      sv.appendChild(defs);
      const halo = doc.createElementNS(ns, 'path');
      halo.setAttribute('class', 'milet-pt-beam-arc milet-pt-beam-halo');
      halo.setAttribute('pathLength', '100');
      halo.setAttribute('stroke', 'url(#milet-pt-beam-fb-grad)');
      halo.setAttribute('stroke-linecap', 'round');
      halo.setAttribute('stroke-dasharray', '32 68');
      halo.setAttribute('opacity', '0.45');
      halo.setAttribute('filter', 'url(#milet-pt-beam-fb-glow)');
      sv.appendChild(halo);
      const path = doc.createElementNS(ns, 'path');
      path.setAttribute('class', 'milet-pt-beam-arc');
      path.setAttribute('pathLength', '100');
      path.setAttribute('stroke', 'url(#milet-pt-beam-fb-grad)');
      path.setAttribute('stroke-linecap', 'round');
      path.setAttribute('stroke-dasharray', '32 68');
      sv.appendChild(path);
      updatePadStyle(sv, pad);
      hostEl.appendChild(sv);
      svgEl = sv;
    };

    const syncSvg = () => {
      if (!svgEl || !box.w) return;
      const th = thickness / 100, pad = Math.max(6, Math.ceil(4.4 * th + 1.6)), inset = 0.5;
      const r = Math.max(4, Math.min(box.r, (box.w - 1) / 2, (box.h - 1) / 2));
      const l = pad + inset, t = pad + inset, ri = pad + box.w - inset, b = pad + box.h - inset;
      svgEl.setAttribute('viewBox', `0 0 ${(box.w + pad * 2).toFixed(1)} ${(box.h + pad * 2).toFixed(1)}`);
      svgEl.setAttribute('data-active', active ? 'true' : 'false');
      svgEl.style.setProperty('--milet-beam-speed', String(speed / 100));
      updatePadStyle(svgEl, pad);
      const d = `M ${l + r} ${t} H ${ri - r} A ${r} ${r} 0 0 1 ${ri} ${t + r} V ${b - r} A ${r} ${r} 0 0 1 ${ri - r} ${b} H ${l + r} A ${r} ${r} 0 0 1 ${l} ${b - r} V ${t + r} A ${r} ${r} 0 0 1 ${l + r} ${t} Z`;
      for (const p of queryList(svgEl, '.milet-pt-beam-arc')) {
        p.setAttribute('d', d);
        const isHalo = p.classList?.contains?.('milet-pt-beam-halo');
        p.setAttribute('stroke-width', String(Number(((isHalo ? 6 : 2) * th).toFixed(2))));
      }
    };

    const enterCtxLostFallback = () => {
      glState = null;
      ctxLost = true;
      if (canvas?.style) canvas.style.display = 'none';
      mountSvgFallback(Math.max(6, Math.ceil(4.4 * (thickness / 100) + 1.6)), true);
      syncSvg();
    };

    const attachHost = (el) => {
      if (hostEl === el && (canvas || svgEl)) return;
      clearOverlay();
      if (!el || !doc?.createElement) return;
      ensureStyle();
      hostEl = el;
      try { hostEl.setAttribute(HOST_ATTR, '1'); } catch {}
      measure();
      const th = thickness / 100, pad = Math.max(6, Math.ceil(4.4 * th + 1.6));
      if (!glFailed) {
        canvas = markOwned(doc.createElement('canvas'));
        canvas.className = 'milet-pt-beam-canvas';
        canvas.setAttribute(BEAM_ATTR, 'composer');
        canvas.setAttribute('aria-hidden', 'true');
        updatePadStyle(canvas, pad);
        hostEl.appendChild(canvas);
        const ownCanvas = canvas;
        onCtxLost = (e) => {
          if (dead || ownCanvas !== canvas) return;
          e?.preventDefault?.();
          enterCtxLostFallback();
        };
        onCtxRestored = () => {
          if (dead || ownCanvas !== canvas) return;
          ctxLost = false;
          uploaded = null;
          try { svgEl?.remove?.(); } catch {} svgEl = null;
          if (canvas?.style) canvas.style.display = '';
          wake();
        };
        canvas.addEventListener?.('webglcontextlost', onCtxLost, false);
        canvas.addEventListener?.('webglcontextrestored', onCtxRestored, false);
      } else {
        mountSvgFallback(pad);
      }
      if (typeof win.ResizeObserver === 'function') {
        ro = new win.ResizeObserver(() => { if (measure()) wake(); });
        try { ro.observe(hostEl); } catch {}
      }
      if (typeof win.IntersectionObserver === 'function') {
        io = new win.IntersectionObserver((es) => { const e = es[es.length - 1]; if (e) { inViewport = !!e.isIntersecting; wake(); } }, { threshold: 0 });
        try { io.observe(hostEl); } catch {}
      }
    };

    const drawFrame = (now) => {
      raf = 0;
      if (dead || !enabled || !hostEl || doc?.hidden || !inViewport || win.document?.hasFocus?.() === false) { lastTs = 0; return; }
      if (hostEl.isConnected === false || !isVisibleEl(hostEl)) { active = false; clearOverlay(); return; }
      if (active && (!lastCheckAt || now < lastCheckAt || now - lastCheckAt >= 450)) {
        lastCheckAt = now;
        const nextActive = isAgentWorking(doc, hostEl);
        if (nextActive !== active) {
          active = nextActive;
          if (canvas) canvas.setAttribute('data-active', active ? 'true' : 'false');
          if (svgEl) svgEl.setAttribute('data-active', active ? 'true' : 'false');
        }
      }
      const dt = lastTs ? Math.min(0.1, Math.max(0, (now - lastTs) / 1000)) : 0.016;
      lastTs = now;
      fade = active ? Math.min(1, fade + dt / 0.32) : Math.max(0, fade - dt / 0.55);
      phase = (phase + (dt * (speed / 100)) / 2.8) % 1;
      if (glFailed || ctxLost || !canvas) { syncSvg(); return; }
      if (!glState) {
        glState = initGl(canvas);
        if (!glState) { glFailed = true; mountSvgFallback(Math.max(6, Math.ceil(4.4 * (thickness / 100) + 1.6))); syncSvg(); return; }
      }
      const { gl, loc } = glState;
      if (gl.isContextLost?.()) { enterCtxLostFallback(); return; }
      const th = thickness / 100, pad = Math.max(6, Math.ceil(4.4 * th + 1.6));
      updatePadStyle(canvas, pad);
      const dpr = Math.min(2, Math.max(1, win.devicePixelRatio || 1));
      const pxW = Math.max(1, Math.round((box.w + pad * 2) * dpr)), pxH = Math.max(1, Math.round((box.h + pad * 2) * dpr));
      const resized = canvas.width !== pxW || canvas.height !== pxH;
      if (resized) { canvas.width = pxW; canvas.height = pxH; gl.viewport(0, 0, pxW, pxH); }
      if (fade <= 0.001) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); lastTs = 0; return; }
      const dk = isDark();
      let palChanged = lastPal !== palette;
      if (!palCount || palDark !== dk || palChanged || (palette === 'accent' && now - palAt >= 500)) {
        const cols = resolveColors(palette, doc);
        const cnt = Math.min(8, cols.length);
        palChanged = palChanged || cnt !== palCount;
        palCount = cnt; palDark = dk; lastPal = palette; palAt = now;
        for (let i = 0; i < cnt; i++) for (let c = 0; c < 4; c++) { const v = Math.fround(cols[i][c] ?? 1); const idx = i * 4 + c; if (flat[idx] !== v) { flat[idx] = v; palChanged = true; } }
      }
      gl.useProgram(glState.prog);
      if (!uploaded || resized || uploaded.dpr !== dpr || uploaded.w !== box.w || uploaded.h !== box.h || uploaded.r !== box.r || uploaded.pad !== pad || uploaded.dk !== dk || uploaded.th !== th || palChanged) {
        gl.uniform2f(loc.res, pxW, pxH); gl.uniform1f(loc.dpr, dpr); gl.uniform2f(loc.size, box.w, box.h);
        gl.uniform1f(loc.pad, pad); gl.uniform1f(loc.radius, Math.max(4, Math.min(box.r, box.w / 2, box.h / 2)));
        gl.uniform1f(loc.arc, 0.34); gl.uniform1f(loc.glow, (dk ? 12.5 : 9.0) * th);
        gl.uniform1f(loc.thickness, th); gl.uniform1f(loc.intensity, dk ? 0.96 : 0.90);
        gl.uniform1f(loc.dark, dk ? 1.0 : 0.0); gl.uniform4fv(loc.colors, flat); gl.uniform1i(loc.count, palCount);
        uploaded = { dpr, w: box.w, h: box.h, r: box.r, pad, dk, th };
      }
      const eased = fade * fade * (3 - 2 * fade);
      gl.uniform1f(loc.phase, phase); gl.uniform1f(loc.fade, eased);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (active || fade > 0.001) raf = win.requestAnimationFrame(drawFrame);
      else lastTs = 0;
    };

    const wake = () => {
      if (dead || !enabled || !hostEl || doc?.hidden || !inViewport || win.document?.hasFocus?.() === false) {
        if (raf) { try { win.cancelAnimationFrame?.(raf); } catch {} raf = 0; }
        lastTs = 0;
        return;
      }
      if (glFailed || ctxLost) { syncSvg(); return; }
      if ((active || fade > 0.001) && !raf && isFn(win.requestAnimationFrame)) raf = win.requestAnimationFrame(drawFrame);
    };

    const onResize = () => { if (measure()) wake(); };

    const scan = () => {
      if (dead || !enabled || !doc) return;
      const target = findComposerFrame(doc);
      if (target) {
        attachHost(target);
        active = isAgentWorking(doc, target);
        lastCheckAt = typeof performance !== 'undefined' && isFn(performance.now) ? performance.now() : Date.now();
        if (canvas) canvas.setAttribute('data-active', active ? 'true' : 'false');
        if (svgEl) svgEl.setAttribute('data-active', active ? 'true' : 'false');
        wake();
      } else if (hostEl) {
        active = false;
        clearOverlay();
      }
    };

    const scheduleScan = () => {
      if (dead || !enabled || scanTimer) return;
      scanTimer = setTimeout(() => { scanTimer = 0; scan(); }, 100);
    };

    const startObservers = () => {
      if (mo || !doc?.body || typeof win.MutationObserver !== 'function') return;
      mo = new win.MutationObserver(scheduleScan);
      try { mo.observe(doc.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-testid', 'aria-label', 'disabled', 'aria-disabled', 'class', 'style', 'hidden', 'aria-hidden', 'data-state', 'data-op-thought-state'] }); } catch {}
      win?.addEventListener?.('focus', wake);
      win?.addEventListener?.('blur', wake);
      win?.addEventListener?.('resize', onResize);
      doc?.addEventListener?.('visibilitychange', wake);
    };

    function sync(cfg) {
      if (dead) return;
      if (cfg && typeof cfg === 'object') {
        if ('ptComposerBeam' in cfg) enabled = isOn(cfg.ptComposerBeam);
        if ('ptComposerBeamPalette' in cfg) { palette = normPal(cfg.ptComposerBeamPalette); uploaded = null; }
        if ('ptComposerBeamSpeed' in cfg) speed = clampPct(cfg.ptComposerBeamSpeed);
        if ('ptComposerBeamThickness' in cfg) { thickness = clampPct(cfg.ptComposerBeamThickness); uploaded = null; }
      }
      if (!enabled) { stopObservers(); clearOverlay(); removeStyle(); return; }
      ensureStyle(); startObservers(); scan();
    }

    function destroy() {
      if (dead) return;
      dead = true; enabled = false; stopObservers(); clearOverlay(); removeStyle();
    }

    if (doc && enabled) { ensureStyle(); startObservers(); scan(); }
    return {
      sync, destroy,
      isEnabled: () => !dead && enabled,
      getDebugState: () => ({ destroyed: dead, enabled, active, palette, speed, thickness, hasHost: !!hostEl, glFailed, ctxLost }),
    };
  }

  try { G.__agPrismPtWorkingBeam?.destroy?.(); } catch {}
  const api = { createPtWorkingBeamController };
  G.__agPrismPtWorkingBeam = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismPtWorkingBeam = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
