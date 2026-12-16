(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const HIDE_ATTR = 'data-ag-br-native-send-hidden';
  const TAU = Math.PI * 2;
  const RAD = 1 / 1.28;
  const RMAX = 1 / RAD;
  const SETTLE_MS = 420;
  const nowMs = () => (typeof root.performance?.now === 'function' ? root.performance.now() : Date.now());

  /* 7-State Fluid Targets aligned with .concept-site V6.14 Action Orb */
  const TARGETS = {
    idle: { aspectX: 1.0, scale: 0.94, wobble: 0.0, speed: 0.05, chroma: 0.3, inner: 0.0, rim: 0.0, spec: 0.0, aberr: 0.0, shift: 0.0, dormant: 1.0 },
    ready: { aspectX: 1.0, scale: 1.04, wobble: 0.2, speed: 0.8, chroma: 1.24, inner: 0.44, rim: 1.26, spec: 0.4, aberr: 0.72, shift: 0.08, dormant: 0.0 },
    voice: { aspectX: 1.0, scale: 1.04, wobble: 0.44, speed: 1.25, chroma: 1.26, inner: 0.46, rim: 1.24, spec: 0.38, aberr: 0.76, shift: 0.16, dormant: 0.0 },
    running: { aspectX: 1.0, scale: 1.0, wobble: 0.72, speed: 1.45, chroma: 1.24, inner: 0.42, rim: 1.2, spec: 0.36, aberr: 0.78, shift: 0.22, dormant: 0.0 },
    steer: { aspectX: 1.38, scale: 1.02, wobble: 0.54, speed: 1.85, chroma: 1.28, inner: 0.44, rim: 1.18, spec: 0.38, aberr: 0.85, shift: 0.34, dormant: 0.0 },
    waiting: { aspectX: 1.0, scale: 0.96, wobble: 0.05, speed: 0.22, chroma: 0.64, inner: 0.16, rim: 0.38, spec: 0.1, aberr: 0.16, shift: 0.05, dormant: 0.34 },
    settling: { aspectX: 1.0, scale: 0.92, wobble: 0.0, speed: 0.08, chroma: 0.35, inner: 0.02, rim: 0.05, spec: 0.0, aberr: 0.02, shift: 0.0, dormant: 0.96 },
  };
  const PALETTES = { light: ['#246BFD', '#FF3D7F', '#FFBD14', '#00DC9C'], dark: ['#3B8BFF', '#FF5495', '#FFD22E', '#19F0B2'] };
  const DORMANT_WS = { light: ['#DFE3EC', '#CED4E0'], dark: ['#3A3D47', '#4A4E5B'] };
  const DORMANT_HOME = {
    light: { terracotta: ['#ECDAD0', '#DFC7B8'], porcelain: ['#D7E2F4', '#C4D4EE'], lilac_mint: ['#E0D7FA', '#CBE5DC'], deep_night: ['#2E3B61', '#3D4F80'] },
    dark: { terracotta: ['#3E312D', '#4E3E38'], porcelain: ['#2A344B', '#374461'], lilac_mint: ['#332C4A', '#42395E'], deep_night: ['#2E3B61', '#3D4F80'] },
  };

  const VS = `#version 300 es
void main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}`;

  const FS = `#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes;uniform float uPhase;uniform vec3 uLab[4];uniform vec3 uDormantLab[2];
uniform float uDormant,uScale,uAspectX,uWobble,uChroma,uShift,uInner,uRim,uSpec,uAberr,uGlow;
uniform float uSquashY,uRippleR,uRippleAlpha;uniform vec2 uReach;
out vec4 fragColor;
const float TAU=6.2831853;const float RAD=${RAD.toFixed(4)};const float RMAX=${RMAX.toFixed(5)};
uint hU(uint x){x^=x>>16;x*=0x85EBCA6Bu;x^=x>>13;x*=0xC2B2AE35u;x^=x>>16;return x;}
float r2(ivec2 p){return float(hU(uint(p.x+4096)*0x9E3779B9u^uint(p.y+4096))>>8)/16777216.;}
float vn(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p),u=f*f*(3.-2.*f);return mix(mix(r2(i),r2(i+ivec2(1,0)),u.x),mix(r2(i+ivec2(0,1)),r2(i+ivec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int k=0;k<3;k++){s+=a*vn(p);p*=2.03;a*=.5;}return s/.875;}
vec2 ff(vec2 p){float ang=TAU*vn(p+11.3)+uPhase,mag=.35+.65*vn(p+27.9);return vec2(cos(ang),sin(ang))*mag;}
vec3 labRamp(float x){float xx=clamp(x,0.,1.)*3.;vec3 c=mix(uLab[0],uLab[1],clamp(xx,0.,1.));c=mix(c,uLab[2],clamp(xx-1.,0.,1.));return mix(c,uLab[3],clamp(xx-2.,0.,1.));}
vec3 palLab(float t){float x=abs(fract(t)-.5)*2.;vec3 lab=labRamp(x);float ang=TAU*(t*2.+.123);lab.yz+=.17*uChroma*length(lab.yz)*vec2(sin(ang),cos(ang*1.37+1.1));float ch=length(lab.yz);if(ch>.34)lab.yz*=.34/ch;return lab;}
vec3 ok2lin(vec3 c){float l_=c.x+.3963378*c.y+.2158038*c.z,m_=c.x-.1055613*c.y-.0638542*c.z,s_=c.x-.0894842*c.y-1.2914855*c.z;vec3 lms=vec3(l_*l_*l_,m_*m_*m_,s_*s_*s_);return mat3(4.0767417,-1.2684380,-.0041961,-3.3077116,2.6097574,-.7034186,.2309699,-.3413194,1.7076147)*lms;}
vec3 lin2srgb(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
  vec2 uv=(gl_FragCoord.xy*2.-uRes)/min(uRes.x,uRes.y);uv/=RAD;vec2 uvC=uv;
  float sq=max(uSquashY,.2);uv.y/=sq;uv.x*=sqrt(sq);
  float hs=max(0.,uAspectX-1.);vec2 q=vec2(uv.x-clamp(uv.x,-hs,hs),uv.y);float rb=length(q);
  float th=atan(q.y,q.x+1e-6);float wob=.55*sin(3.*th+uPhase)+.35*sin(5.*th-2.*uPhase)+.2*sin(7.*th+3.*uPhase);
  float r=rb*(1.-uWobble*.058*wob*smoothstep(0.,.48,rb))*uScale;
  float rl=length(uReach);if(rl>1e-5){vec2 dir=uReach/rl;r*=1.-rl*pow(max(0.,dot(normalize(q+1e-5),dir)),2.2)*smoothstep(.15,.85,rb);}
  vec2 pd=q/max(rb,1.);float z=sqrt(max(1.-dot(pd,pd),0.));vec3 n=vec3(pd,z);
  vec2 p0=(pd-n.xy*.25)*.58;vec2 p1=p0+.62*ff(p0);vec2 p2=p1+.42*ff(p1*1.7+5.2);
  float t=mix(.5,fbm(p2+3.7),1.95)+uShift;
  vec3 dormCol=mix(uDormantLab[0],uDormantLab[1],clamp(.5+.5*sin(t*TAU*.8+pd.x*1.4-pd.y*1.1),0.,1.));
  float awake=clamp(1.-uDormant,0.,1.);
  vec3 bLab=mix(dormCol,palLab(t),awake);vec3 base;
  if(uAberr>.001){float d=uAberr*.05*r*r;base=vec3(ok2lin(mix(dormCol,palLab(t-d),awake)).r,ok2lin(bLab).g,ok2lin(mix(dormCol,palLab(t+d),awake)).b);}else{base=ok2lin(bLab);}
  base=max(base,0.);vec3 L=normalize(vec3(-.6,-1.,.65));
  vec3 col=mix(base,vec3(clamp(dot(n,L),0.,1.)),.05*awake);
  vec2 op=pd+L.xy*.45;col+=uInner*awake*exp(-dot(op,op)*2.2)*base;
  vec3 H=normalize(L+vec3(0.,0.,1.));col+=(pow(1.-n.z,7.)*uRim+pow(max(dot(n,H),0.),24.3)*uSpec)*awake;
  float w=max(.005,1.5*fwidth(r));float body=1.-smoothstep(1.-w,1.,r);
  float edge=max(abs(uvC.x),abs(uvC.y))/RMAX;
  float glow=uGlow*awake*exp(-max(r-1.,0.)*20.)*(1.-smoothstep(.45,1.,edge));
  float aB=clamp(body+glow*(1.-body),0.,1.);
  vec3 outC=clamp(mix(lin2srgb(base),lin2srgb(col),body),0.,1.);
  float rr=length(uvC),rip=0.;vec3 ripC=vec3(.38,.68,1.);
  if(uRippleAlpha>.0005){float rd=(rr-uRippleR)/max(.019,.75*fwidth(rr));rip=clamp(exp(-.5*rd*rd)*(1.-smoothstep(.955,.995,edge))*uRippleAlpha,0.,1.);}
  fragColor=vec4(outC*aB*(1.-rip)+ripC*rip,aB*(1.-rip)+rip);
}`;

  function hexToOklab(hex) {
    const v = parseInt(String(hex || '#888888').slice(1), 16) || 0;
    const ch = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((c8) => {
      const u = c8 / 255;
      return u <= 0.04045 ? u / 12.92 : Math.pow((u + 0.055) / 1.055, 2.4);
    });
    const l = Math.cbrt(0.4122214708 * ch[0] + 0.5363325363 * ch[1] + 0.0514459929 * ch[2]);
    const m = Math.cbrt(0.2119034982 * ch[0] + 0.6806995451 * ch[1] + 0.1073969566 * ch[2]);
    const s = Math.cbrt(0.0883024619 * ch[0] + 0.2817188376 * ch[1] + 0.6299787005 * ch[2]);
    return [
      0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
      1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
      0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    ];
  }

  function packPair(pair) {
    const arr = new Float32Array(6);
    pair.forEach((h, i) => {
      const lab = hexToOklab(h);
      arr[i * 3] = lab[0]; arr[i * 3 + 1] = lab[1]; arr[i * 3 + 2] = lab[2];
    });
    return arr;
  }

  function packQuad(list) {
    const arr = new Float32Array(12);
    list.forEach((h, i) => {
      const lab = hexToOklab(h);
      arr[i * 3] = lab[0]; arr[i * 3 + 1] = lab[1]; arr[i * 3 + 2] = lab[2];
    });
    return arr;
  }

  let sharedGl = null;
  function getSharedGl(doc) {
    if (sharedGl) return sharedGl;
    if (!doc || typeof doc.createElement !== 'function') return null;
    try {
      const c = doc.createElement('canvas');
      c.width = 2; c.height = 2;
      const gl = typeof c.getContext === 'function' ? c.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power' }) : null;
      if (!gl) return null;
      const comp = (type, src) => {
        const s = gl.createShader(type);
        if (!s) return null;
        gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
        return s;
      };
      const vs = comp(gl.VERTEX_SHADER, VS);
      const fs = comp(gl.FRAGMENT_SHADER, FS);
      const prog = gl.createProgram();
      if (!vs || !fs || !prog) return null;
      gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
      gl.deleteShader(vs); gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl.deleteProgram(prog); return null; }
      gl.useProgram(prog);
      gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
      if (typeof gl.createVertexArray === 'function') gl.bindVertexArray(gl.createVertexArray());
      const U = {};
      ['uRes', 'uPhase', 'uLab', 'uDormantLab', 'uDormant', 'uScale', 'uAspectX', 'uWobble', 'uChroma', 'uShift', 'uInner', 'uRim', 'uSpec', 'uAberr', 'uGlow', 'uSquashY', 'uReach', 'uRippleR', 'uRippleAlpha'].forEach((n) => {
        U[n] = gl.getUniformLocation(prog, n);
      });
      sharedGl = {
        canvas: c, gl, prog, U, lost: false,
        labByTheme: { light: packQuad(PALETTES.light), dark: packQuad(PALETTES.dark) },
      };
      return sharedGl;
    } catch {
      return null;
    }
  }

  function destroySharedGl() {
    if (!sharedGl) return;
    try {
      sharedGl.gl.deleteProgram?.(sharedGl.prog);
      sharedGl.gl.getExtension?.('WEBGL_lose_context')?.loseContext?.();
    } catch {}
    sharedGl = null;
  }

  function svgEl(doc, tag, attrs) {
    if (typeof doc.createElementNS !== 'function') return doc.createElement('span');
    const n = doc.createElementNS(SVG_NS, tag);
    if (attrs) Object.keys(attrs).forEach((k) => n.setAttribute(k, String(attrs[k])));
    return n;
  }

  function buildGlyphLayer(doc) {
    const layer = doc.createElement('span');
    layer.className = 'ag-br-orb-glyph-layer';
    layer.setAttribute('aria-hidden', 'true');
    const scrim = doc.createElement('span');
    scrim.className = 'ag-br-orb-scrim';
    layer.appendChild(scrim);
    const addG = (cls, w, vb, nodes) => {
      const g = svgEl(doc, 'svg', { class: `ag-br-orb-glyph ${cls}`, width: w, height: 16, viewBox: vb, fill: 'none' });
      for (let i = 0; i < nodes.length; i += 1) g.appendChild(svgEl(doc, nodes[i][0], nodes[i][1]));
      layer.appendChild(g);
    };
    const st = (sw) => ({ stroke: '#ffffff', 'stroke-width': sw, 'stroke-linecap': 'round' });
    addG('ag-br-orb-g-arrow', 16, '0 0 18 18', [['path', { d: 'M9 13.75V4.45', ...st(2.15) }], ['path', { d: 'M5.15 8.15L9 4.2L12.85 8.15', ...st(2.15), 'stroke-linejoin': 'round' }]]);
    addG('ag-br-orb-g-voice', 16, '0 0 18 18', [
      ['rect', { class: 'ag-br-voice-bar ag-br-vb1', x: 3.35, y: 6.1, width: 2.35, height: 5.8, rx: 1.18, fill: '#ffffff' }],
      ['rect', { class: 'ag-br-voice-bar ag-br-vb2', x: 7.82, y: 3.6, width: 2.35, height: 10.8, rx: 1.18, fill: '#ffffff' }],
      ['rect', { class: 'ag-br-voice-bar ag-br-vb3', x: 12.3, y: 6.1, width: 2.35, height: 5.8, rx: 1.18, fill: '#ffffff' }],
    ]);
    addG('ag-br-orb-g-stop', 16, '0 0 18 18', [['rect', { x: 5, y: 5, width: 8, height: 8, rx: 2.15, fill: '#ffffff' }]]);
    addG('ag-br-orb-g-steer', 21, '0 0 22 18', [
      ['path', { d: 'M3.2 6.8H8.4', ...st(2.05) }], ['path', { d: 'M3.2 11.2H6.9', ...st(2.05) }],
      ['path', { d: 'M14.7 13.4V4.75', ...st(2.05) }], ['path', { d: 'M11.6 7.85L14.7 4.55L17.8 7.85', ...st(2.05), 'stroke-linejoin': 'round' }],
    ]);
    addG('ag-br-orb-g-waiting', 16, '0 0 18 18', [
      ['circle', { class: 'ag-br-wait-dot ag-br-wait-d1', cx: 4.5, cy: 9, r: 1.5, fill: '#ffffff' }],
      ['circle', { class: 'ag-br-wait-dot ag-br-wait-d2', cx: 9, cy: 9, r: 1.5, fill: '#ffffff' }],
      ['circle', { class: 'ag-br-wait-dot ag-br-wait-d3', cx: 13.5, cy: 9, r: 1.5, fill: '#ffffff' }],
    ]);
    addG('ag-br-orb-g-check', 16, '0 0 18 18', [['path', { d: 'M4.5 9.35L7.6 12.4L13.65 6.05', ...st(2.2), 'stroke-linejoin': 'round' }]]);
    return layer;
  }

  const ORB_TRANSIENT_MS = { wake: 360, press: 400, steer: 380, settle: 320 };
  const ORB_WAKE_DIR = [0.7071, -0.7071];
  const easeOutCubic = (u) => 1 - (1 - u) ** 3;
  const smoothTail = (u) => {
    const t = Math.min(1, Math.max(0, (u - 0.84) / 0.16));
    return 1 - t * t * (3 - 2 * t);
  };
  function transKindFor(prev, next) {
    if ((prev === 'idle' || prev === 'waiting') && (next === 'ready' || next === 'voice')) return 'wake';
    if ((prev === 'ready' || prev === 'voice') && next === 'running') return 'press';
    if (prev === 'running' && next === 'steer') return 'steer';
    if ((prev === 'running' || prev === 'steer' || prev === 'voice') && next === 'settling') return 'settle';
    return null;
  }
  const mkTr = (scaleOffset = 0, aspectOffset = 0, squashY = 1, reachX = 0, reachY = 0, rippleR = 0, rippleAlpha = 0, active = true) => ({
    scaleOffset, aspectOffset, squashY, reachX, reachY, rippleR, rippleAlpha, active,
  });
  function sampleTransient(kind, tMs, clickRipple) {
    const dur = kind ? ORB_TRANSIENT_MS[kind] : 0;
    if (!dur || !(tMs >= 0) || tMs >= dur) return mkTr(0, 0, 1, 0, 0, 0, 0, false);
    const u = tMs / dur;
    if (kind === 'wake') {
      if (tMs < 90) { const s = Math.sin((tMs / 90) * Math.PI); return mkTr(-0.09 * s, 0, 1 - 0.08 * s); }
      const u2 = (tMs - 90) / (dur - 90), rMag = 0.19 * Math.sin(u2 * Math.PI) * (1 - u2 * 0.25);
      return mkTr(0.1 * Math.sin(u2 * Math.PI) * Math.exp(-2.2 * u2), 0, 1, ORB_WAKE_DIR[0] * rMag, ORB_WAKE_DIR[1] * rMag);
    }
    if (kind === 'press') {
      if (tMs < 110) { const s = Math.sin((tMs / 110) * Math.PI); return mkTr(-0.18 * s, 0, 1 - 0.12 * s); }
      const u2 = (tMs - 110) / (dur - 110), tail = smoothTail(u);
      return mkTr(0.13 * Math.sin(u2 * Math.PI * 1.4) * Math.exp(-2.5 * u2) * tail, 0, 1 + 0.1 * Math.sin(u2 * Math.PI * 1.5) * Math.exp(-2.8 * u2) * tail, 0, 0, 1.02 + 0.44 * easeOutCubic(u2), 0.38 * Math.sin(u2 * Math.PI) * (1 - u2 * 0.3));
    }
    if (kind === 'steer') {
      const s = Math.sin(u * Math.PI), tail = smoothTail(u), rMag = 0.14 * s * Math.exp(-1.5 * u);
      return mkTr(0, 0.2 * Math.sin(u * Math.PI * 1.25) * Math.exp(-2.2 * u) * tail, 1 - 0.14 * s * Math.exp(-1.8 * u), -rMag, 0);
    }
    const s = Math.sin(u * Math.PI), k = 1 - u * 0.3;
    return mkTr(-0.11 * s * k, 0, 1, 0, 0, clickRipple ? 1.02 + 0.4 * easeOutCubic(u) : 0, clickRipple ? 0.24 * s * k : 0);
  }

  const APPROVAL_SEL = '[data-testid="interaction-takeover-card"], [data-testid="side-question-panel"], [data-testid="ask-question-option"], [data-testid="changed-files-card"] button[data-diff-action="accept"]';
  const BLOCKING_APPROVAL_SEL = '[data-testid="interaction-takeover-card"], [data-testid="side-question-panel"], [data-testid="ask-question-option"]';
  const ATTACHMENT_SEL = '[data-testid="attached-context-pill"], [data-testid="input-attachment"], [data-testid="user-message-document-chip"], [data-testid="quote-scope-pill"], [data-ag-attachment-chip="1"]';
  const CANCEL_BTN_SEL = '[data-testid="input-cancel-button"], [data-testid="stop-button"], button[aria-label*="Stop generating" i], button[aria-label*="Stop generation" i]';
  const LIVE_STREAM_SEL = '[data-ag-br-thinking-live="1"], [data-ag-cs-thought-streaming="1"], [data-op-thought-state="streaming"], [data-ag-cs-spark-streaming="1"], [data-testid="running-row"], [data-testid="step-plan"][data-ag-sp-running="1"], [data-testid="step-plan-item"][data-status="in_progress"], [data-testid="tool-call-row"][aria-busy="true"]';

  function isConversationStreaming(box, doc) {
    const cancel = box?.querySelector?.(CANCEL_BTN_SEL);
    if (cancel && !cancel.hidden) return true;
    const scope = box?.closest?.('[data-tiling-pane], [data-pane-id], [data-testid="conversation-view"]');
    if (scope) {
      const liveEl = scope.querySelector?.(LIVE_STREAM_SEL);
      if (liveEl && !liveEl.closest?.('[data-testid="overview-panel"]')) return true;
      const spinners = scope.querySelectorAll?.('[data-testid="status-loading-spinner"]');
      if (spinners) {
        for (let i = 0; i < spinners.length; i += 1) {
          const sp = spinners[i];
          if (!sp.hidden && sp.style?.display !== 'none' && !sp.closest?.('[data-testid="overview-panel"]')) return true;
        }
      }
    }
    const selRow = doc?.querySelector?.('[data-testid="conversation-row-sidebar"][data-selected="true"]');
    if (selRow?.getAttribute?.('data-ag-cs-row-running') === '1') {
      const cvs = doc?.querySelectorAll?.('[data-testid="conversation-view"]');
      if (!cvs || cvs.length <= 1) return true;
      const paneCid = scope?.getAttribute?.('data-cascade-id') || scope?.querySelector?.('[data-cascade-id]')?.getAttribute?.('data-cascade-id');
      const rowCid = selRow.getAttribute('data-cascade-id');
      if (paneCid && rowCid && paneCid === rowCid) return true;
    }
    return false;
  }

  function findPendingApprovalCard(box, doc) {
    const scope = box?.closest?.('[data-tiling-pane], [data-pane-id], [data-testid="conversation-view"]') || doc;
    const card = scope?.querySelector?.(APPROVAL_SEL);
    if (card && !card.hidden) return card;
    return null;
  }

  function hasComposerAttachments(box) {
    if (!box) return false;
    if (typeof mods.countComposerAttachments === 'function') return mods.countComposerAttachments(box).length > 0;
    const nodes = box.querySelectorAll?.(ATTACHMENT_SEL);
    if (!nodes || nodes.length === 0) return false;
    for (let i = 0; i < nodes.length; i += 1) {
      if (!nodes[i].hidden && nodes[i].getAttribute?.('aria-hidden') !== 'true') return true;
    }
    return false;
  }

  function isBtnClickable(btn) {
    if (!btn) return false;
    return btn.disabled !== true && btn.getAttribute?.('aria-disabled') !== 'true' && !btn.hasAttribute?.('disabled');
  }

  function detectVoicePhase(box) {
    const pill = box.querySelector?.('[data-testid="voice-live-pill"]');
    if (!pill) return 'idle';
    const raw = String(pill.getAttribute?.('data-phase') || '').toLowerCase();
    const txt = String(pill.textContent || '').toLowerCase();
    let phase = 'idle';
    if (raw === 'paused' || pill.getAttribute?.('data-paused') === 'true' || /\bpaused\b|\u5df2\u6682\u505c/.test(txt)) phase = 'paused';
    else if (raw === 'transcribing' || pill.getAttribute?.('data-transcribing') === 'true' || /transcrib|\u8f6c\u5199|\u8bc6\u522b\u4e2d/.test(txt)) phase = 'transcribing';
    else if (raw === 'recording' || pill.getAttribute?.('data-recording') === 'true' || pill.classList?.contains('bg-red-600')) phase = 'recording';
    if (phase !== 'idle') pill.setAttribute('data-ag-br-voice-phase', phase);
    else pill.removeAttribute('data-ag-br-voice-phase');
    return phase;
  }

  function getComposerText(box) {
    const ed = box.querySelector?.('[contenteditable="true"], textarea');
    if (!ed) return '';
    return String(ed.value !== undefined ? ed.value : (ed.textContent || '')).trim();
  }

  function createActionOrbController(ctx) {
    const doc = root.document;
    const instances = new Map();
    const timers = new Set();
    let rafId = 0;
    let lastMs = 0;
    let drawCount = 0;
    let destroyed = false;

    function triggerLaunchOut(inst) {
      if (!inst || !inst.slot) return;
      inst.slot.setAttribute('data-launch-out', 'true');
      const tid = root.setTimeout?.(() => {
        timers.delete(tid);
        inst.slot?.removeAttribute?.('data-launch-out');
      }, 280);
      if (tid) timers.add(tid);
    }

    function createSlot(box) {
      const slot = doc.createElement('div');
      slot.className = 'ag-br-orb-slot';
      slot.setAttribute('data-ag-prism-theme-pack-owned', '1');
      slot.setAttribute('data-ag-br-orb-slot', '1');
      slot.setAttribute('data-orb-state', 'idle');
      slot.setAttribute('data-hovered', 'false');
      slot.setAttribute('data-pressed', 'false');

      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.className = 'ag-br-orb-btn';
      btn.setAttribute('data-testid', 'borealis-action-orb');
      btn.setAttribute('aria-label', 'Send');
      btn.title = 'Send (Enter)';

      const canvas = doc.createElement('canvas');
      canvas.className = 'ag-br-orb-canvas';
      const ctx2d = typeof canvas.getContext === 'function' ? canvas.getContext('2d') : null;
      btn.appendChild(canvas);
      btn.appendChild(buildGlyphLayer(doc));
      slot.appendChild(btn);

      const inst = {
        box, slot, btn, canvas, ctx2d, state: 'idle', settleReason: 'done', settledAt: 0, pulseAt: -9999, phase: 4.3,
        cur: { ...TARGETS.idle }, isHome: Boolean(box.closest?.('.agy-home')), nativeBtn: null, hiddenVoiceEls: [],
        hovered: false, pressed: false, reachX: 0, reachY: 0, targetReachX: 0, targetReachY: 0,
        transKind: null, transStartAt: -9999, transClickRipple: false, pendingApprovalEl: null, settleTimer: 0,
        paintedIdleKey: '',
      };

      const onEnter = () => { inst.hovered = true; slot.setAttribute('data-hovered', 'true'); ensureLoop(); };
      const onMove = (ev) => {
        if (inst.state === 'idle' || ctx.isReducedMotion()) { inst.targetReachX = 0; inst.targetReachY = 0; return; }
        const r = btn.getBoundingClientRect?.();
        if (!r || !r.width || !r.height) return;
        const nx = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width) * 2 - 1));
        const ny = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height) * 2 - 1));
        inst.targetReachX = nx * 0.16;
        inst.targetReachY = ny * 0.16;
        ensureLoop();
      };
      const onLeave = () => {
        inst.hovered = false; inst.pressed = false;
        inst.targetReachX = 0; inst.targetReachY = 0;
        slot.setAttribute('data-hovered', 'false'); slot.setAttribute('data-pressed', 'false');
        ensureLoop();
      };
      const onDown = () => { if (inst.state === 'idle') return; inst.pressed = true; slot.setAttribute('data-pressed', 'true'); };
      const onUp = () => { inst.pressed = false; slot.setAttribute('data-pressed', 'false'); };
      const onClick = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (inst.state === 'idle') {
          const ed = box.querySelector?.('[contenteditable="true"], textarea');
          ed?.focus?.();
          return;
        }
        if (inst.state === 'waiting') {
          const card = (inst.pendingApprovalEl && inst.pendingApprovalEl.isConnected !== false && !inst.pendingApprovalEl.hidden)
            ? inst.pendingApprovalEl
            : findPendingApprovalCard(box, doc);
          if (card) {
            card.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
            const focusTarget = card.matches?.('button, [tabindex]') ? card : card.querySelector?.('button:not([disabled]), [tabindex]');
            focusTarget?.focus?.();
          }
          return;
        }
        inst.pulseAt = nowMs();
        if (inst.state === 'voice') {
          const pill = box.querySelector?.('[data-testid="voice-live-pill"]');
          const stopVoiceBtn = pill?.querySelector?.('[data-action="stop"], button[aria-label*="stop" i], button[aria-label*="\u505c\u6b62"], button[aria-label*="\u5b8c\u6210"], button:last-of-type') || pill;
          if (isBtnClickable(stopVoiceBtn)) { stopVoiceBtn.click(); ctx.triggerSendRipple?.(box); }
          return;
        }
        if (inst.state === 'running') {
          const cancelBtn = box.querySelector?.(CANCEL_BTN_SEL);
          if (!isBtnClickable(cancelBtn)) return;
          inst.settleReason = 'abort';
          cancelBtn.click();
          setInstState(inst, 'settling', 'abort');
          return;
        }
        if (inst.state === 'ready' || inst.state === 'steer') {
          const sendBtn = box.querySelector?.('[data-testid="send-button"]');
          if (sendBtn && !isBtnClickable(sendBtn)) return;
          ctx.triggerSendRipple?.(box);
          if (sendBtn) {
            sendBtn.click();
          } else {
            const ed = box.querySelector?.('[contenteditable="true"], textarea');
            if (ed && typeof KeyboardEvent === 'function') {
              ed.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
            }
          }
          if (inst.state === 'steer') {
            const ed = box.querySelector?.('[contenteditable="true"], textarea');
            if (ed) { if (ed.value !== undefined) ed.value = ''; else ed.textContent = ''; }
            setInstState(inst, 'running');
          }
        }
      };

      const evs = [['pointerenter', onEnter], ['pointermove', onMove, { passive: true }], ['pointerleave', onLeave], ['pointerdown', onDown], ['pointerup', onUp], ['click', onClick]];
      for (let i = 0; i < evs.length; i += 1) btn.addEventListener(evs[i][0], evs[i][1], evs[i][2]);
      inst.cleanup = () => {
        if (inst.settleTimer) { root.clearTimeout?.(inst.settleTimer); timers.delete(inst.settleTimer); inst.settleTimer = 0; }
        for (let i = 0; i < evs.length; i += 1) btn.removeEventListener(evs[i][0], evs[i][1]);
        if (inst.nativeBtn) { inst.nativeBtn.removeAttribute(HIDE_ATTR); inst.nativeBtn.hidden = false; }
        for (let i = 0; i < inst.hiddenVoiceEls.length; i += 1) inst.hiddenVoiceEls[i]?.removeAttribute?.(HIDE_ATTR);
        inst.hiddenVoiceEls = [];
        slot.remove();
      };
      return inst;
    }

    function setInstState(inst, next, reason) {
      if (reason) inst.settleReason = reason;
      const prev = inst.state;
      if (prev === next) return;
      inst.paintedIdleKey = '';
      const now = nowMs();
      const tk = transKindFor(prev, next);
      if (tk) {
        inst.transKind = tk;
        inst.transStartAt = now;
        inst.transClickRipple = now - inst.pulseAt < 450;
      }
      inst.state = next;
      if ((prev === 'ready' || prev === 'voice') && next === 'running') {
        triggerLaunchOut(inst);
      } else if (next !== 'running') {
        inst.slot.removeAttribute('data-launch-out');
      }
      if (inst.settleTimer) { root.clearTimeout?.(inst.settleTimer); timers.delete(inst.settleTimer); inst.settleTimer = 0; }
      if (next === 'settling') {
        inst.settledAt = now;
        inst.slot.removeAttribute('data-settle-anim');
        inst.slot.setAttribute('data-settle-reason', inst.settleReason);
        inst.slot.setAttribute('data-settle-anim', inst.settleReason);
        const stid = root.setTimeout?.(() => {
          timers.delete(stid);
          if (inst.settleTimer === stid) inst.settleTimer = 0;
          if (!destroyed && inst.state === 'settling') { setInstState(inst, 'idle'); detectInstState(inst); }
        }, SETTLE_MS + 20);
        if (stid) { inst.settleTimer = stid; timers.add(stid); }
      } else {
        inst.slot.removeAttribute('data-settle-anim');
        inst.slot.removeAttribute('data-settle-reason');
      }
      inst.slot.setAttribute('data-orb-state', next);
      const titles = {
        idle: 'Type a message to send', ready: 'Send message (Enter)', voice: 'Stop voice recording and send',
        running: 'Stop generation', steer: 'Steer / queue follow-up (Enter)', waiting: 'Pending approval card',
        settling: inst.settleReason === 'abort' ? 'Stopped' : 'Completed',
      };
      inst.btn.title = titles[next] || 'Send'; inst.btn.setAttribute('aria-label', inst.btn.title);
    }

    function detectInstState(inst) {
      const box = inst.box;
      const cancelEl = box.querySelector?.(CANCEL_BTN_SEL);
      const hasCancel = Boolean(cancelEl && !cancelEl.hidden);
      const text = getComposerText(box);
      const hasDraft = text.length > 0 || hasComposerAttachments(box);
      const voicePhase = detectVoicePhase(box);
      inst.isHome = Boolean(box.closest?.('.agy-home'));
      inst.pendingApprovalEl = null;
      const streaming = hasCancel || (!inst.isHome && isConversationStreaming(box, doc));

      if (hasCancel) { setInstState(inst, hasDraft ? 'steer' : 'running'); return; }
      if (streaming && hasDraft) { setInstState(inst, 'steer'); return; }
      if (streaming) {
        const blk = findPendingApprovalCard(box, doc);
        if (blk && blk.matches?.(BLOCKING_APPROVAL_SEL)) { inst.pendingApprovalEl = blk; setInstState(inst, 'waiting'); return; }
        setInstState(inst, 'running');
        return;
      }
      if (inst.state === 'running' || inst.state === 'steer') { setInstState(inst, 'settling', 'done'); return; }
      if (voicePhase === 'recording' || voicePhase === 'paused' || voicePhase === 'transcribing') { setInstState(inst, 'voice'); return; }
      if (hasDraft) { setInstState(inst, 'ready'); return; }
      const approvalCard = !inst.isHome ? findPendingApprovalCard(box, doc) : null;
      if (approvalCard) { inst.pendingApprovalEl = approvalCard; setInstState(inst, 'waiting'); return; }
      if (inst.state === 'settling') return;
      setInstState(inst, 'idle');
    }

    function syncDom() {
      if (destroyed || !doc?.querySelectorAll) return;
      const boxes = Array.from(doc.querySelectorAll('[data-testid="agent-input-box"]'));
      const alive = new Set(boxes);
      for (const [b, inst] of instances) {
        if (!alive.has(b) || !b.isConnected) {
          inst.cleanup();
          instances.delete(b);
        }
      }
      for (const box of boxes) {
        const nativeBtn = box.querySelector?.('[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-testid="send-button"]');
        const voicePill = box.querySelector?.('[data-testid="voice-live-pill"]');
        const voiceStart = box.querySelector?.('[data-testid="voice-start-button"]');
        const anchorEl = nativeBtn || voicePill || voiceStart;
        if (!anchorEl || !anchorEl.parentElement) continue;
        let inst = instances.get(box);
        if (!inst) { inst = createSlot(box); instances.set(box, inst); }
        if (inst.nativeBtn && inst.nativeBtn !== nativeBtn) {
          inst.nativeBtn.removeAttribute(HIDE_ATTR);
          inst.nativeBtn.hidden = false;
        }
        inst.nativeBtn = nativeBtn || null;
        if (nativeBtn) { nativeBtn.setAttribute(HIDE_ATTR, '1'); nativeBtn.hidden = true; }
        const hideIdleVoice = detectVoicePhase(box) === 'idle';
        for (let i = 0; i < inst.hiddenVoiceEls.length; i += 1) inst.hiddenVoiceEls[i]?.removeAttribute?.(HIDE_ATTR);
        inst.hiddenVoiceEls = [];
        if (hideIdleVoice) {
          if (voicePill) { voicePill.setAttribute(HIDE_ATTR, '1'); inst.hiddenVoiceEls.push(voicePill); }
          if (voiceStart) { voiceStart.setAttribute(HIDE_ATTR, '1'); inst.hiddenVoiceEls.push(voiceStart); }
        }
        if (inst.slot.parentElement !== anchorEl.parentElement) anchorEl.parentElement.appendChild(inst.slot);
        detectInstState(inst);
      }
      renderOnce(nowMs(), 0);
      ensureLoop();
    }

    function drawInst(inst, nowMs, dtMs, reduced) {
      if (inst.state === 'settling' && nowMs - inst.settledAt >= SETTLE_MS) {
        setInstState(inst, 'idle');
        detectInstState(inst);
      }
      const target = TARGETS[inst.state] || TARGETS.idle;
      const alpha = reduced || dtMs <= 0 ? 1 : 1 - Math.exp(-dtMs / 160);
      const cur = inst.cur;
      for (const k of Object.keys(target)) cur[k] += (target[k] - cur[k]) * alpha;
      if (!reduced) inst.phase = (inst.phase + (dtMs / 7200) * TAU * cur.speed) % TAU;

      const tr = reduced ? sampleTransient(null, 0, false) : sampleTransient(inst.transKind, nowMs - inst.transStartAt, inst.transClickRipple);
      let pulse = 0;
      const pAge = nowMs - inst.pulseAt;
      if (!reduced && !tr.active && pAge >= 0 && pAge < 280) {
        const u = pAge / 280;
        pulse = -0.16 * Math.sin(u * Math.PI) * (1 - u * 0.35);
      }
      const breath = !reduced && inst.state === 'waiting'
        ? 0.028 * Math.sin(nowMs * 0.0022)
        : (!reduced && inst.state === 'voice' ? 0.022 * Math.sin(nowMs * 0.0068) : 0);
      const effScale = Math.max(0.2, cur.scale + tr.scaleOffset + pulse + breath);
      const effAspectX = Math.max(0.8, cur.aspectX + tr.aspectOffset);
      const effSquashY = Math.max(0.7, tr.squashY);

      const isWide = inst.state === 'steer' || effAspectX > 1.04;
      const wideVal = isWide ? '1' : '0';
      if (inst.slot.getAttribute?.('data-orb-wide') !== wideVal) inst.slot.setAttribute('data-orb-wide', wideVal);
      const cssW = isWide ? 62 : 44;
      const cssH = 40;
      const preset = ctx.getPreset();
      const pol = inst.isHome && preset === 'deep_night' ? 'dark' : ctx.getPolarity();
      const homeMap = DORMANT_HOME[pol] || DORMANT_HOME.dark;
      const dormPair = inst.isHome ? (homeMap[preset] || homeMap.terracotta) : (DORMANT_WS[pol] || DORMANT_WS.dark);
      const rAlpha = reduced || dtMs <= 0 ? 1 : 1 - Math.exp(-dtMs / 110);
      inst.reachX += (inst.targetReachX - inst.reachX) * rAlpha; inst.reachY += (inst.targetReachY - inst.reachY) * rAlpha;
      const dpr = Math.min(Number(root.devicePixelRatio) || 1, 2);
      const isStaticIdle = inst.state === 'idle' && !tr.active && !(pAge >= 0 && pAge < 360)
        && Math.abs(cur.dormant - 1) <= 0.005 && Math.abs(cur.aspectX - 1) <= 0.005
        && Math.abs(inst.reachX) <= 0.002 && Math.abs(inst.reachY) <= 0.002
        && Math.abs(inst.targetReachX) <= 0.002 && Math.abs(inst.targetReachY) <= 0.002;
      const idleKey = isStaticIdle ? `${pol}:${preset}:${inst.isHome ? 1 : 0}:${wideVal}:${dpr}` : '';
      if (idleKey && inst.paintedIdleKey === idleKey) return;

      const sr = getSharedGl(doc);
      if (!sr || !inst.ctx2d) {
        if (inst.ctx2d) {
          if (inst.canvas.width !== cssW || inst.canvas.height !== cssH) {
            inst.canvas.width = cssW;
            inst.canvas.height = cssH;
          }
          inst.ctx2d.clearRect(0, 0, cssW, cssH);
          inst.ctx2d.fillStyle = cur.dormant > 0.7 ? dormPair[0] : '#246BFD';
          inst.ctx2d.beginPath();
          inst.ctx2d.ellipse(cssW / 2, cssH / 2, 14.5 * cur.aspectX * effScale, 14.5 * effScale, 0, 0, TAU);
          inst.ctx2d.fill();
          inst.paintedIdleKey = idleKey;
          drawCount += 1;
        }
        return;
      }

      const w = Math.max(2, Math.round(cssW * dpr));
      const h = Math.max(2, Math.round(cssH * dpr));
      const gl = sr.gl;
      if (sr.canvas.width < w || sr.canvas.height < h) {
        sr.canvas.width = Math.max(sr.canvas.width, w);
        sr.canvas.height = Math.max(sr.canvas.height, h);
      }
      const U = sr.U;
      gl.useProgram(sr.prog); gl.viewport(0, 0, w, h); gl.uniform2f(U.uRes, w, h);
      gl.uniform3fv(U.uLab, sr.labByTheme[pol]); gl.uniform3fv(U.uDormantLab, packPair(dormPair));
      gl.uniform1f(U.uGlow, pol === 'dark' ? 0.18 : 0.12); gl.uniform1f(U.uDormant, cur.dormant);
      gl.uniform1f(U.uScale, 1 / effScale); gl.uniform1f(U.uPhase, inst.phase);
      gl.uniform1f(U.uAspectX, effAspectX); gl.uniform1f(U.uWobble, reduced ? 0 : cur.wobble);
      gl.uniform1f(U.uChroma, cur.chroma); gl.uniform1f(U.uShift, cur.shift);
      gl.uniform1f(U.uInner, cur.inner); gl.uniform1f(U.uRim, cur.rim);
      gl.uniform1f(U.uSpec, cur.spec); gl.uniform1f(U.uAberr, cur.aberr);
      gl.uniform1f(U.uSquashY, effSquashY);
      gl.uniform2f(U.uReach, reduced ? 0 : (inst.reachX + tr.reachX), reduced ? 0 : (inst.reachY + tr.reachY));
      const ripActive = !reduced && (tr.rippleAlpha > 0.001 || (pAge >= 0 && pAge < 360));
      gl.uniform1f(U.uRippleR, tr.rippleAlpha > 0.001 ? tr.rippleR : (ripActive ? 1.02 + 0.42 * (pAge / 360) : 0));
      gl.uniform1f(U.uRippleAlpha, tr.rippleAlpha > 0.001 ? tr.rippleAlpha : (ripActive ? 0.34 * Math.sin((pAge / 360) * Math.PI) : 0));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (inst.canvas.width !== w || inst.canvas.height !== h) { inst.canvas.width = w; inst.canvas.height = h; }
      inst.ctx2d.clearRect(0, 0, w, h); inst.ctx2d.drawImage(sr.canvas, 0, sr.canvas.height - h, w, h, 0, 0, w, h);
      inst.paintedIdleKey = idleKey;
      drawCount += 1;
    }

    function renderOnce(nowMs, dtMs) {
      const reduced = ctx.isReducedMotion();
      for (const inst of instances.values()) {
        drawInst(inst, nowMs, dtMs, reduced);
      }
    }

    function needsAnimation() {
      if (destroyed || ctx.isSuspended() || instances.size === 0) return false;
      const now = nowMs();
      for (const inst of instances.values()) {
        const transDur = inst.transKind ? (ORB_TRANSIENT_MS[inst.transKind] || 0) : 0;
        if (inst.state !== 'idle' || Math.abs(inst.cur.dormant - 1) > 0.01 || Math.abs(inst.cur.aspectX - 1) > 0.01 ||
            (transDur > 0 && now - inst.transStartAt < transDur) ||
            Math.abs(inst.reachX - inst.targetReachX) > 0.002 || Math.abs(inst.reachY - inst.targetReachY) > 0.002) {
          return true;
        }
      }
      return false;
    }

    function tick(nowMs) {
      rafId = 0;
      if (destroyed || ctx.isSuspended()) return;
      const dt = lastMs ? Math.min(100, Math.max(0, nowMs - lastMs)) : 16;
      lastMs = nowMs;
      renderOnce(nowMs, dt);
      if (needsAnimation() && typeof root.requestAnimationFrame === 'function') {
        rafId = root.requestAnimationFrame(tick);
      }
    }

    function ensureLoop() {
      if (rafId || !needsAnimation() || typeof root.requestAnimationFrame !== 'function') return;
      lastMs = nowMs();
      rafId = root.requestAnimationFrame(tick);
    }

    function pause() { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } }

    const onInput = () => syncDom();
    const onVoiceKey = (ev) => {
      if (destroyed || ev.isComposing || ev.keyCode === 229 || ev.defaultPrevented) return;
      if (ev.key === 'Escape' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        for (const [box, inst] of instances) {
          if (inst.state !== 'voice') continue;
          const pill = box.querySelector?.('[data-testid="voice-live-pill"]');
          const cancelBtn = pill?.querySelector?.('[data-action="cancel"], button[aria-label*="cancel" i], button[aria-label*="\u53d6\u6d88"], button[aria-label*="\u5173\u95ed"]');
          if (isBtnClickable(cancelBtn)) { ev.preventDefault?.(); ev.stopPropagation?.(); cancelBtn.click(); syncDom(); return; }
        }
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && String(ev.key || '').toLowerCase() === 'm') {
        const tgtBox = ev.target?.closest?.('[data-testid="agent-input-box"]') || doc.activeElement?.closest?.('[data-testid="agent-input-box"]') || instances.keys().next().value;
        if (!tgtBox) return;
        const inst = instances.get(tgtBox);
        const pill = tgtBox.querySelector?.('[data-testid="voice-live-pill"]');
        const actBtn = inst?.state === 'voice'
          ? (pill?.querySelector?.('[data-action="pause"], [data-action="resume"], button[aria-label*="pause" i], button[aria-label*="resume" i], button[aria-label*="\u6682\u505c"], button[aria-label*="\u7ee7\u7eed"], button') || pill)
          : (tgtBox.querySelector?.('[data-testid="voice-start-button"]') || pill);
        if (isBtnClickable(actBtn)) {
          ev.preventDefault?.(); ev.stopPropagation?.();
          pill?.removeAttribute?.(HIDE_ATTR);
          actBtn.removeAttribute?.(HIDE_ATTR);
          actBtn.click(); syncDom();
        }
      }
    };
    doc?.addEventListener?.('input', onInput, true);
    doc?.addEventListener?.('keyup', onInput, true);
    doc?.addEventListener?.('ag-borealis-draft-change', onInput, true);
    doc?.addEventListener?.('keydown', onVoiceKey, true);

    return {
      syncDom,
      pause,
      resume: () => { syncDom(); ensureLoop(); },
      getStateSummary() {
        const states = [];
        for (const inst of instances.values()) states.push(inst.state);
        const glErr = sharedGl && sharedGl.gl ? sharedGl.gl.getError() : 0;
        return { count: instances.size, states, drawCount, rafActive: rafId !== 0, glError: glErr };
      },
      destroy() {
        destroyed = true; pause();
        for (const tid of timers) root.clearTimeout?.(tid);
        timers.clear();
        doc?.removeEventListener?.('input', onInput, true); doc?.removeEventListener?.('keyup', onInput, true);
        doc?.removeEventListener?.('ag-borealis-draft-change', onInput, true); doc?.removeEventListener?.('keydown', onVoiceKey, true);
        for (const inst of instances.values()) inst.cleanup();
        instances.clear(); destroySharedGl();
      },
    };
  }

  mods.createActionOrbController = createActionOrbController;
})(typeof window !== 'undefined' ? window : globalThis);
