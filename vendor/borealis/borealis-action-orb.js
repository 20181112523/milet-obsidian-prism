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

  const mkT = (aspectX, scale, wobble, speed, chroma, inner, rim, spec, aberr, shift, dormant) => (
    { aspectX, scale, wobble, speed, chroma, inner, rim, spec, aberr, shift, dormant }
  );
  const TARGETS = {
    idle: mkT(1, 0.94, 0, 0.05, 0.3, 0, 0, 0, 0, 0, 1),
    ready: mkT(1, 1.04, 0.2, 0.8, 1.24, 0.44, 1.26, 0.4, 0.72, 0.08, 0),
    voice: mkT(1, 1.04, 0.44, 1.25, 1.26, 0.46, 1.24, 0.38, 0.76, 0.16, 0),
    running: mkT(1, 1, 0.72, 1.45, 1.24, 0.42, 1.2, 0.36, 0.78, 0.22, 0),
    steer: mkT(1.38, 1.02, 0.54, 1.85, 1.28, 0.44, 1.18, 0.38, 0.85, 0.34, 0),
    waiting: mkT(1, 0.96, 0.05, 0.22, 0.64, 0.16, 0.38, 0.1, 0.16, 0.05, 0.34),
    settling: mkT(1, 0.92, 0, 0.08, 0.35, 0.02, 0.05, 0, 0.02, 0, 0.96),
  };
  const PALETTES = { light: ['#246BFD', '#FF3D7F', '#FFBD14', '#00DC9C'], dark: ['#3B8BFF', '#FF5495', '#FFD22E', '#19F0B2'] };
  const DORMANT_WS = { light: ['#DFE3EC', '#CED4E0'], dark: ['#3A3D47', '#4A4E5B'] };
  const DORMANT_HOME = {
    light: { terracotta: ['#ECDAD0', '#DFC7B8'], porcelain: ['#D7E2F4', '#C4D4EE'], lilac_mint: ['#E0D7FA', '#CBE5DC'], deep_night: ['#2E3B61', '#3D4F80'] },
    dark: { terracotta: ['#3E312D', '#4E3E38'], porcelain: ['#2A344B', '#374461'], lilac_mint: ['#332C4A', '#42395E'], deep_night: ['#2E3B61', '#3D4F80'] },
  };

  const VS = '#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}';
  const FS = `#version 300 es
precision highp float;precision highp int;
uniform vec2 uRes,uReach;uniform vec3 uLab[4],uDormantLab[2];
uniform float uPhase,uDormant,uScale,uAspectX,uWobble,uChroma,uShift,uInner,uRim,uSpec,uAberr,uGlow,uSquashY,uRippleR,uRippleAlpha;
out vec4 fragColor;
const float TAU=6.2831853,RAD=${RAD.toFixed(4)},RMAX=${RMAX.toFixed(5)};
uint hU(uint x){x^=x>>16;x*=0x85EBCA6Bu;x^=x>>13;x*=0xC2B2AE35u;return x^(x>>16);}
float r2(ivec2 p){return float(hU(uint(p.x+4096)*0x9E3779B9u^uint(p.y+4096))>>8)/16777216.;}
float vn(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p),u=f*f*(3.-2.*f);return mix(mix(r2(i),r2(i+ivec2(1,0)),u.x),mix(r2(i+ivec2(0,1)),r2(i+ivec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int k=0;k<3;k++){s+=a*vn(p);p*=2.03;a*=.5;}return s/.875;}
vec2 ff(vec2 p){float ang=TAU*vn(p+11.3)+uPhase,mag=.35+.65*vn(p+27.9);return vec2(cos(ang),sin(ang))*mag;}
vec3 labRamp(float x){float xx=clamp(x,0.,1.)*3.;return mix(mix(mix(uLab[0],uLab[1],clamp(xx,0.,1.)),uLab[2],clamp(xx-1.,0.,1.)),uLab[3],clamp(xx-2.,0.,1.));}
vec3 palLab(float t){vec3 lab=labRamp(abs(fract(t)-.5)*2.);float ang=TAU*(t*2.+.123);lab.yz+=.17*uChroma*length(lab.yz)*vec2(sin(ang),cos(ang*1.37+1.1));float ch=length(lab.yz);if(ch>.34)lab.yz*=.34/ch;return lab;}
vec3 ok2lin(vec3 c){float l_=c.x+.3963378*c.y+.2158038*c.z,m_=c.x-.1055613*c.y-.0638542*c.z,s_=c.x-.0894842*c.y-1.2914855*c.z;return mat3(4.0767417,-1.2684380,-.0041961,-3.3077116,2.6097574,-.7034186,.2309699,-.3413194,1.7076147)*vec3(l_*l_*l_,m_*m_*m_,s_*s_*s_);}
vec3 lin2srgb(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}
void main(){
vec2 uv=(gl_FragCoord.xy*2.-uRes)/min(uRes.x,uRes.y)/RAD,uvC=uv;
float sq=max(uSquashY,.2);uv.y/=sq;uv.x*=sqrt(sq);
float hs=max(0.,uAspectX-1.);vec2 q=vec2(uv.x-clamp(uv.x,-hs,hs),uv.y);float rb=length(q),th=atan(q.y,q.x+1e-6);
float r=rb*(1.-uWobble*.058*(.55*sin(3.*th+uPhase)+.35*sin(5.*th-2.*uPhase)+.2*sin(7.*th+3.*uPhase))*smoothstep(0.,.48,rb))*uScale;
float rl=length(uReach);if(rl>1e-5)r*=1.-rl*pow(max(0.,dot(normalize(q+1e-5),uReach/rl)),2.2)*smoothstep(.15,.85,rb);
vec2 pd=q/max(rb,1.);vec3 n=vec3(pd,sqrt(max(1.-dot(pd,pd),0.)));
vec2 p0=(pd-n.xy*.25)*.58,p1=p0+.62*ff(p0),p2=p1+.42*ff(p1*1.7+5.2);
float t=mix(.5,fbm(p2+3.7),1.95)+uShift,awake=clamp(1.-uDormant,0.,1.);
vec3 dormCol=mix(uDormantLab[0],uDormantLab[1],clamp(.5+.5*sin(t*TAU*.8+pd.x*1.4-pd.y*1.1),0.,1.)),bLab=mix(dormCol,palLab(t),awake),base;
if(uAberr>.001){float d=uAberr*.05*r*r;base=vec3(ok2lin(mix(dormCol,palLab(t-d),awake)).r,ok2lin(bLab).g,ok2lin(mix(dormCol,palLab(t+d),awake)).b);}else base=ok2lin(bLab);
base=max(base,0.);vec3 L=normalize(vec3(-.6,-1.,.65)),H=normalize(L+vec3(0.,0.,1.));
vec2 op=pd+L.xy*.45;vec3 col=mix(base,vec3(clamp(dot(n,L),0.,1.)),.05*awake)+uInner*awake*exp(-dot(op,op)*2.2)*base+(pow(1.-n.z,7.)*uRim+pow(max(dot(n,H),0.),24.3)*uSpec)*awake;
float w=max(.005,1.5*fwidth(r)),body=1.-smoothstep(1.-w,1.,r),edge=max(abs(uvC.x),abs(uvC.y))/RMAX;
float aB=clamp(body+uGlow*awake*exp(-max(r-1.,0.)*20.)*(1.-smoothstep(.45,1.,edge))*(1.-body),0.,1.);
vec3 outC=clamp(mix(lin2srgb(base),lin2srgb(col),body),0.,1.);
float rr=length(uvC),rip=0.;if(uRippleAlpha>.0005){float rd=(rr-uRippleR)/max(.019,.75*fwidth(rr));rip=clamp(exp(-.5*rd*rd)*(1.-smoothstep(.955,.995,edge))*uRippleAlpha,0.,1.);}
fragColor=vec4(outC*aB*(1.-rip)+vec3(.38,.68,1.)*rip,aB*(1.-rip)+rip);
}`;

  function hexToOklab(hex) {
    const v = parseInt(String(hex || '#888888').slice(1), 16) || 0;
    const ch = [(v >> 16) & 255, (v >> 8) & 255, v & 255].map((c8) => (c8 / 255 <= 0.04045 ? c8 / 255 / 12.92 : Math.pow((c8 / 255 + 0.055) / 1.055, 2.4)));
    const l = Math.cbrt(0.4122214708 * ch[0] + 0.5363325363 * ch[1] + 0.0514459929 * ch[2]);
    const m = Math.cbrt(0.2119034982 * ch[0] + 0.6806995451 * ch[1] + 0.1073969566 * ch[2]);
    const s = Math.cbrt(0.0883024619 * ch[0] + 0.2817188376 * ch[1] + 0.6299787005 * ch[2]);
    return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s];
  }
  function packHexes(list) {
    const arr = new Float32Array(list.length * 3);
    for (let i = 0; i < list.length; i += 1) { const lab = hexToOklab(list[i]); arr[i * 3] = lab[0]; arr[i * 3 + 1] = lab[1]; arr[i * 3 + 2] = lab[2]; }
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
      'uRes,uPhase,uLab,uDormantLab,uDormant,uScale,uAspectX,uWobble,uChroma,uShift,uInner,uRim,uSpec,uAberr,uGlow,uSquashY,uReach,uRippleR,uRippleAlpha'.split(',').forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
      sharedGl = {
        canvas: c, gl, prog, U, lost: false,
        labByTheme: { light: packHexes(PALETTES.light), dark: packHexes(PALETTES.dark) },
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
  const LIVE_STREAM_SEL = '[data-ag-br-thinking-live="1"],[data-ag-cs-thought-streaming="1"],[data-op-thought-state="streaming"],[data-ag-cs-spark-streaming="1"],[data-testid="running-row"],[data-testid="step-plan"][data-ag-sp-running="1"],[data-testid="step-plan-card"][data-ag-sp-running="1"],[data-testid="step-plan-item"][data-status="in_progress"],[data-testid="tool-call-row"][aria-busy="true"]';
  const NATIVE_SPIN_SEL = '[data-testid="status-loading-spinner"],[data-testid="status-task-running"],[data-testid="task-running-spinner"],.animate-spin';
  const SELF_HIDE_SEL = '[data-ag-br-status-replaced="1"],[data-ag-br-swarm-hidden-native="1"],[data-ag-br-orig-icon-hidden="1"]';
  const isSpinnerRunning = (sp) => mods.swarmGlyphs?.isNativeSpinnerAlive ? mods.swarmGlyphs.isNativeSpinnerAlive(sp)
    : Boolean(sp && sp.isConnected !== false && !sp.hidden && !sp.closest?.('[data-ag-prism-theme-pack-owned="1"]') && (sp.style?.display !== 'none' || sp.matches?.(SELF_HIDE_SEL) || sp.closest?.(SELF_HIDE_SEL)));
  const sa = (el, m) => { for (const k in m) el.setAttribute(k, String(m[k])); return el; };

  function isConversationStreaming(box, doc) {
    const cancel = box?.querySelector?.(CANCEL_BTN_SEL);
    if (cancel && !cancel.hidden) return true;
    const scope = box?.closest?.('[data-tiling-pane], [data-pane-id], [data-testid="conversation-view"]');
    if (scope) {
      const liveEl = scope.querySelector?.(LIVE_STREAM_SEL);
      if (liveEl && !liveEl.closest?.('[data-testid="overview-panel"]')) return true;
      const fSp = scope.querySelector?.(NATIVE_SPIN_SEL);
      if (fSp) {
        if (isSpinnerRunning(fSp) && !fSp.closest?.('[data-testid="overview-panel"]')) return true;
        const sps = scope.querySelectorAll?.(NATIVE_SPIN_SEL);
        if (sps) for (let i = 0; i < sps.length; i += 1) if (sps[i] !== fSp && isSpinnerRunning(sps[i]) && !sps[i].closest?.('[data-testid="overview-panel"]')) return true;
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
    if (phase !== 'idle') { if (pill.getAttribute?.('data-ag-br-voice-phase') !== phase) pill.setAttribute('data-ag-br-voice-phase', phase); }
    else if (pill.hasAttribute?.('data-ag-br-voice-phase')) pill.removeAttribute('data-ag-br-voice-phase');
    return phase;
  }

  function getComposerText(box) {
    const ed = box.querySelector?.('[contenteditable="true"], textarea');
    if (!ed) return '';
    return String(ed.value !== undefined ? ed.value : (ed.textContent || '')).trim();
  }

  function createActionOrbController(ctx) {
    const doc = root.document, insts = new Map(), tms = new Set();
    let rafId = 0, lastMs = 0, drawCount = 0, dead = false;

    function launchOut(s) {
      if (!s || !s.sl) return;
      s.sl.setAttribute('data-launch-out', 'true');
      const tid = root.setTimeout?.(() => { tms.delete(tid); s.sl?.removeAttribute?.('data-launch-out'); }, 280);
      if (tid) tms.add(tid);
    }

    function mkSlot(box) {
      const sl = sa(doc.createElement('div'), { class: 'ag-br-orb-slot', 'data-ag-prism-theme-pack-owned': 1, 'data-ag-br-orb-slot': 1, 'data-orb-state': 'idle', 'data-hovered': 'false', 'data-pressed': 'false' });
      const btn = sa(doc.createElement('button'), { type: 'button', class: 'ag-br-orb-btn', 'data-testid': 'borealis-action-orb', 'aria-label': 'Send', title: 'Send (Enter)' });
      const cv = sa(doc.createElement('canvas'), { class: 'ag-br-orb-canvas' });
      const c2 = typeof cv.getContext === 'function' ? cv.getContext('2d') : null;
      btn.appendChild(cv); btn.appendChild(buildGlyphLayer(doc)); sl.appendChild(btn);

      const s = {
        box, sl, btn, cv, c2, st: 'idle', sr: 'done', saT: 0, pAt: -9999, ph: 4.3,
        cur: { ...TARGETS.idle }, isH: Boolean(box.closest?.('.agy-home')), nb: null, hv: [],
        hov: false, prs: false, rx: 0, ry: 0, tx: 0, ty: 0,
        tk: null, tAt: -9999, tCr: false, pa: null, sTm: 0, pKey: '',
      };

      const onEn = () => { s.hov = true; sl.setAttribute('data-hovered', 'true'); eLp(); };
      const onMv = (ev) => {
        if (s.st === 'idle' || ctx.isReducedMotion()) { s.tx = 0; s.ty = 0; return; }
        const r = btn.getBoundingClientRect?.();
        if (!r || !r.width || !r.height) return;
        s.tx = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / r.width) * 2 - 1)) * 0.16;
        s.ty = Math.max(-1, Math.min(1, ((ev.clientY - r.top) / r.height) * 2 - 1)) * 0.16;
        eLp();
      };
      const onLv = () => { s.hov = false; s.prs = false; s.tx = 0; s.ty = 0; sl.setAttribute('data-hovered', 'false'); sl.setAttribute('data-pressed', 'false'); eLp(); };
      const onDn = () => { if (s.st === 'idle') return; s.prs = true; sl.setAttribute('data-pressed', 'true'); };
      const onUp = () => { s.prs = false; sl.setAttribute('data-pressed', 'false'); };
      const onCk = (ev) => {
        ev.preventDefault(); ev.stopPropagation();
        if (s.st === 'idle') { box.querySelector?.('[contenteditable="true"], textarea')?.focus?.(); return; }
        if (s.st === 'waiting') {
          const cd = (s.pa && s.pa.isConnected !== false && !s.pa.hidden) ? s.pa : findPendingApprovalCard(box, doc);
          if (cd) {
            cd.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
            (cd.matches?.('button, [tabindex]') ? cd : cd.querySelector?.('button:not([disabled]), [tabindex]'))?.focus?.();
          }
          return;
        }
        s.pAt = nowMs();
        if (s.st === 'voice') {
          const pl = box.querySelector?.('[data-testid="voice-live-pill"]');
          const sb = pl?.querySelector?.('[data-action="stop"], button[aria-label*="stop" i], button[aria-label*="\u505c\u6b62"], button[aria-label*="\u5b8c\u6210"], button:last-of-type') || pl;
          if (isBtnClickable(sb)) { sb.click(); ctx.triggerSendRipple?.(box); }
          return;
        }
        if (s.st === 'running') {
          const cb = box.querySelector?.(CANCEL_BTN_SEL);
          if (!isBtnClickable(cb)) return;
          s.sr = 'abort'; cb.click(); setSt(s, 'settling', 'abort'); return;
        }
        if (s.st === 'ready' || s.st === 'steer') {
          const sb = box.querySelector?.('[data-testid="send-button"]');
          if (sb && !isBtnClickable(sb)) return;
          ctx.triggerSendRipple?.(box);
          if (sb) sb.click();
          else {
            const ed = box.querySelector?.('[contenteditable="true"], textarea');
            if (ed && typeof KeyboardEvent === 'function') ed.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
          }
          if (s.st === 'steer') {
            const ed = box.querySelector?.('[contenteditable="true"], textarea');
            if (ed) { if (ed.value !== undefined) ed.value = ''; else ed.textContent = ''; }
            setSt(s, 'running');
          }
        }
      };

      const evs = [['pointerenter', onEn], ['pointermove', onMv, { passive: true }], ['pointerleave', onLv], ['pointerdown', onDn], ['pointerup', onUp], ['click', onCk]];
      for (let i = 0; i < evs.length; i += 1) btn.addEventListener(evs[i][0], evs[i][1], evs[i][2]);
      s.cleanup = () => {
        if (s.sTm) { root.clearTimeout?.(s.sTm); tms.delete(s.sTm); s.sTm = 0; }
        for (let i = 0; i < evs.length; i += 1) btn.removeEventListener(evs[i][0], evs[i][1]);
        if (s.nb) { s.nb.removeAttribute(HIDE_ATTR); s.nb.hidden = false; }
        for (let i = 0; i < s.hv.length; i += 1) s.hv[i]?.removeAttribute?.(HIDE_ATTR);
        s.hv = []; sl.remove();
      };
      return s;
    }

    function setSt(s, nx, rsn) {
      if (rsn) s.sr = rsn;
      const pv = s.st;
      if (pv === nx) return;
      s.pKey = '';
      const now = nowMs(), tk = transKindFor(pv, nx);
      if (tk) { s.tk = tk; s.tAt = now; s.tCr = now - s.pAt < 450; }
      s.st = nx;
      if ((pv === 'ready' || pv === 'voice') && nx === 'running') launchOut(s);
      else if (nx !== 'running') s.sl.removeAttribute('data-launch-out');
      if (s.sTm) { root.clearTimeout?.(s.sTm); tms.delete(s.sTm); s.sTm = 0; }
      if (nx === 'settling') {
        s.saT = now; s.sl.removeAttribute('data-settle-anim');
        s.sl.setAttribute('data-settle-reason', s.sr); s.sl.setAttribute('data-settle-anim', s.sr);
        const id = root.setTimeout?.(() => {
          tms.delete(id); if (s.sTm === id) s.sTm = 0;
          if (!dead && s.st === 'settling') { setSt(s, 'idle'); detSt(s); }
        }, SETTLE_MS + 20);
        if (id) { s.sTm = id; tms.add(id); }
      } else { s.sl.removeAttribute('data-settle-anim'); s.sl.removeAttribute('data-settle-reason'); }
      s.sl.setAttribute('data-orb-state', nx);
      const ts = {
        idle: 'Type a message to send', ready: 'Send message (Enter)', voice: 'Stop voice recording and send',
        running: 'Stop generation', steer: 'Steer / queue follow-up (Enter)', waiting: 'Pending approval card',
        settling: s.sr === 'abort' ? 'Stopped' : 'Completed',
      };
      const nt = ts[nx] || 'Send';
      if (s.btn.title !== nt) { s.btn.title = nt; s.btn.setAttribute('aria-label', nt); }
    }

    function detSt(s, vpA) {
      const b = s.box, ce = b.querySelector?.(CANCEL_BTN_SEL), hc = Boolean(ce && !ce.hidden);
      const hd = getComposerText(b).length > 0 || hasComposerAttachments(b), vp = vpA !== undefined ? vpA : detectVoicePhase(b);
      s.isH = Boolean(b.closest?.('.agy-home')); s.pa = null;
      const str = hc || (!s.isH && isConversationStreaming(b, doc));
      if (hc) { setSt(s, hd ? 'steer' : 'running'); return; }
      if (str && hd) { setSt(s, 'steer'); return; }
      if (str) {
        const blk = findPendingApprovalCard(b, doc);
        if (blk && blk.matches?.(BLOCKING_APPROVAL_SEL)) { s.pa = blk; setSt(s, 'waiting'); return; }
        setSt(s, 'running'); return;
      }
      if (s.st === 'running' || s.st === 'steer') { setSt(s, 'settling', 'done'); return; }
      if (vp === 'recording' || vp === 'paused' || vp === 'transcribing') { setSt(s, 'voice'); return; }
      if (hd) { setSt(s, 'ready'); return; }
      const ac = !s.isH ? findPendingApprovalCard(b, doc) : null;
      if (ac) { s.pa = ac; setSt(s, 'waiting'); return; }
      if (s.st === 'settling') return;
      setSt(s, 'idle');
    }

    function syncDom() {
      if (dead || !doc?.querySelectorAll) return;
      const bxs = Array.from(doc.querySelectorAll('[data-testid="agent-input-box"]')), al = new Set(bxs);
      for (const [b, s] of insts) if (!al.has(b) || !b.isConnected) { s.cleanup(); insts.delete(b); }
      for (const b of bxs) {
        const nb = b.querySelector?.('[data-testid="input-cancel-button"], [data-testid="stop-button"], [data-testid="send-button"]');
        const vp = b.querySelector?.('[data-testid="voice-live-pill"]'), vs = b.querySelector?.('[data-testid="voice-start-button"]');
        const anc = nb || vp || vs;
        if (!anc || !anc.parentElement) continue;
        let s = insts.get(b);
        if (!s) { s = mkSlot(b); insts.set(b, s); }
        if (s.nb && s.nb !== nb) { if (s.nb.hasAttribute?.(HIDE_ATTR)) s.nb.removeAttribute(HIDE_ATTR); if (s.nb.hidden) s.nb.hidden = false; }
        s.nb = nb || null;
        if (nb) { if (nb.getAttribute?.(HIDE_ATTR) !== '1') nb.setAttribute(HIDE_ATTR, '1'); if (!nb.hidden) nb.hidden = true; }
        const vPh = detectVoicePhase(b), wh = vPh === 'idle' ? [vp, vs].filter(Boolean) : [];
        for (let i = 0; i < s.hv.length; i += 1) { const pe = s.hv[i]; if (pe && !wh.includes(pe) && pe.hasAttribute?.(HIDE_ATTR)) pe.removeAttribute(HIDE_ATTR); }
        for (let i = 0; i < wh.length; i += 1) if (wh[i].getAttribute?.(HIDE_ATTR) !== '1') wh[i].setAttribute(HIDE_ATTR, '1');
        s.hv = wh;
        if (s.sl.parentElement !== anc.parentElement) anc.parentElement.appendChild(s.sl);
        detSt(s, vPh);
      }
      renderOnce(nowMs(), 0); eLp();
    }

    function drawS(s, now, dt, red) {
      if (s.st === 'settling' && now - s.saT >= SETTLE_MS) { setSt(s, 'idle'); detSt(s); }
      const tgt = TARGETS[s.st] || TARGETS.idle, al = red || dt <= 0 ? 1 : 1 - Math.exp(-dt / 160), c = s.cur;
      for (const k of Object.keys(tgt)) c[k] += (tgt[k] - c[k]) * al;
      if (!red) s.ph = (s.ph + (dt / 7200) * TAU * c.speed) % TAU;
      const tr = red ? sampleTransient(null, 0, false) : sampleTransient(s.tk, now - s.tAt, s.tCr);
      let pls = 0;
      const pAge = now - s.pAt;
      if (!red && !tr.active && pAge >= 0 && pAge < 280) { const u = pAge / 280; pls = -0.16 * Math.sin(u * Math.PI) * (1 - u * 0.35); }
      const br = !red && s.st === 'waiting' ? 0.028 * Math.sin(now * 0.0022) : (!red && s.st === 'voice' ? 0.022 * Math.sin(now * 0.0068) : 0);
      const eSc = Math.max(0.2, c.scale + tr.scaleOffset + pls + br), eAx = Math.max(0.8, c.aspectX + tr.aspectOffset), eSq = Math.max(0.7, tr.squashY);
      const isW = s.st === 'steer' || eAx > 1.04, wv = isW ? '1' : '0';
      if (s.sl.getAttribute?.('data-orb-wide') !== wv) s.sl.setAttribute('data-orb-wide', wv);
      const cw = isW ? 54 : 38, ch = 38, pr = ctx.getPreset(), pol = s.isH && pr === 'deep_night' ? 'dark' : ctx.getPolarity();
      const hm = DORMANT_HOME[pol] || DORMANT_HOME.dark, dp = s.isH ? (hm[pr] || hm.terracotta) : (DORMANT_WS[pol] || DORMANT_WS.dark);
      const rA = red || dt <= 0 ? 1 : 1 - Math.exp(-dt / 110);
      s.rx += (s.tx - s.rx) * rA; s.ry += (s.ty - s.ry) * rA;
      const dpr = Math.min(Number(root.devicePixelRatio) || 1, 2);
      const stIdl = s.st === 'idle' && !tr.active && !(pAge >= 0 && pAge < 360)
        && Math.abs(c.dormant - 1) <= 0.005 && Math.abs(c.aspectX - 1) <= 0.005
        && Math.abs(s.rx) <= 0.002 && Math.abs(s.ry) <= 0.002 && Math.abs(s.tx) <= 0.002 && Math.abs(s.ty) <= 0.002;
      const ik = stIdl ? `${pol}:${pr}:${s.isH ? 1 : 0}:${wv}:${dpr}` : '';
      if (ik && s.pKey === ik) return;

      const sr = getSharedGl(doc);
      if (!sr || !s.c2) {
        if (s.c2) {
          if (s.cv.width !== cw || s.cv.height !== ch) { s.cv.width = cw; s.cv.height = ch; }
          s.c2.clearRect(0, 0, cw, ch); s.c2.fillStyle = c.dormant > 0.7 ? dp[0] : '#246BFD';
          s.c2.beginPath(); s.c2.ellipse(cw / 2, ch / 2, 14.5 * c.aspectX * eSc, 14.5 * eSc, 0, 0, TAU); s.c2.fill();
          s.pKey = ik; drawCount += 1;
        }
        return;
      }
      const w = Math.max(2, Math.round(cw * dpr)), h = Math.max(2, Math.round(ch * dpr)), gl = sr.gl;
      if (sr.canvas.width < w || sr.canvas.height < h) { sr.canvas.width = Math.max(sr.canvas.width, w); sr.canvas.height = Math.max(sr.canvas.height, h); }
      const U = sr.U, u1 = (k, v) => gl.uniform1f(U[k], v);
      gl.useProgram(sr.prog); gl.viewport(0, 0, w, h); gl.uniform2f(U.uRes, w, h);
      gl.uniform3fv(U.uLab, sr.labByTheme[pol]); gl.uniform3fv(U.uDormantLab, packHexes(dp));
      u1('uGlow', pol === 'dark' ? 0.18 : 0.12); u1('uDormant', c.dormant); u1('uScale', 1 / eSc); u1('uPhase', s.ph);
      u1('uAspectX', eAx); u1('uWobble', red ? 0 : c.wobble); u1('uChroma', c.chroma); u1('uShift', c.shift);
      u1('uInner', c.inner); u1('uRim', c.rim); u1('uSpec', c.spec); u1('uAberr', c.aberr); u1('uSquashY', eSq);
      gl.uniform2f(U.uReach, red ? 0 : (s.rx + tr.reachX), red ? 0 : (s.ry + tr.reachY));
      const rip = !red && (tr.rippleAlpha > 0.001 || (pAge >= 0 && pAge < 360));
      u1('uRippleR', tr.rippleAlpha > 0.001 ? tr.rippleR : (rip ? 1.02 + 0.42 * (pAge / 360) : 0));
      u1('uRippleAlpha', tr.rippleAlpha > 0.001 ? tr.rippleAlpha : (rip ? 0.34 * Math.sin((pAge / 360) * Math.PI) : 0));
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h; }
      s.c2.clearRect(0, 0, w, h); s.c2.drawImage(sr.canvas, 0, sr.canvas.height - h, w, h, 0, 0, w, h);
      s.pKey = ik; drawCount += 1;
    }

    function renderOnce(now, dt) { const red = ctx.isReducedMotion(); for (const s of insts.values()) drawS(s, now, dt, red); }
    function needsAnim() {
      if (dead || ctx.isSuspended() || insts.size === 0) return false;
      const now = nowMs();
      for (const s of insts.values()) {
        const td = s.tk ? (ORB_TRANSIENT_MS[s.tk] || 0) : 0;
        if (s.st !== 'idle' || Math.abs(s.cur.dormant - 1) > 0.01 || Math.abs(s.cur.aspectX - 1) > 0.01 || (td > 0 && now - s.tAt < td) || Math.abs(s.rx - s.tx) > 0.002 || Math.abs(s.ry - s.ty) > 0.002) return true;
      }
      return false;
    }
    function tick(now) {
      rafId = 0; if (dead || ctx.isSuspended()) return;
      const dt = lastMs ? Math.min(100, Math.max(0, now - lastMs)) : 16; lastMs = now;
      renderOnce(now, dt);
      if (needsAnim() && typeof root.requestAnimationFrame === 'function') rafId = root.requestAnimationFrame(tick);
    }
    function eLp() { if (rafId || !needsAnim() || typeof root.requestAnimationFrame !== 'function') return; lastMs = nowMs(); rafId = root.requestAnimationFrame(tick); }
    function pause() { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } }

    const onIn = () => syncDom();
    const onVk = (ev) => {
      if (dead || ev.isComposing || ev.keyCode === 229 || ev.defaultPrevented) return;
      if (ev.key === 'Escape' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
        for (const [b, s] of insts) {
          if (s.st !== 'voice') continue;
          const pl = b.querySelector?.('[data-testid="voice-live-pill"]');
          const cb = pl?.querySelector?.('[data-action="cancel"], button[aria-label*="cancel" i], button[aria-label*="\u53d6\u6d88"], button[aria-label*="\u5173\u95ed"]');
          if (isBtnClickable(cb)) { ev.preventDefault?.(); ev.stopPropagation?.(); cb.click(); syncDom(); return; }
        }
        return;
      }
      if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && String(ev.key || '').toLowerCase() === 'm') {
        const tb = ev.target?.closest?.('[data-testid="agent-input-box"]') || doc.activeElement?.closest?.('[data-testid="agent-input-box"]') || insts.keys().next().value;
        if (!tb) return;
        const s = insts.get(tb), pl = tb.querySelector?.('[data-testid="voice-live-pill"]');
        const ab = s?.st === 'voice'
          ? (pl?.querySelector?.('[data-action="pause"], [data-action="resume"], button[aria-label*="pause" i], button[aria-label*="resume" i], button[aria-label*="\u6682\u505c"], button[aria-label*="\u7ee7\u7eed"], button') || pl)
          : (tb.querySelector?.('[data-testid="voice-start-button"]') || pl);
        if (isBtnClickable(ab)) { ev.preventDefault?.(); ev.stopPropagation?.(); pl?.removeAttribute?.(HIDE_ATTR); ab.removeAttribute?.(HIDE_ATTR); ab.click(); syncDom(); }
      }
    };
    doc?.addEventListener?.('input', onIn, true); doc?.addEventListener?.('keyup', onIn, true);
    doc?.addEventListener?.('ag-borealis-draft-change', onIn, true); doc?.addEventListener?.('keydown', onVk, true);

    return {
      syncDom, pause, resume: () => { syncDom(); eLp(); },
      getStateSummary() {
        const states = [];
        for (const s of insts.values()) states.push(s.st);
        return { count: insts.size, states, drawCount, rafActive: rafId !== 0, glError: sharedGl?.gl ? sharedGl.gl.getError() : 0 };
      },
      destroy() {
        dead = true; pause();
        for (const tid of tms) root.clearTimeout?.(tid);
        tms.clear();
        doc?.removeEventListener?.('input', onIn, true); doc?.removeEventListener?.('keyup', onIn, true);
        doc?.removeEventListener?.('ag-borealis-draft-change', onIn, true); doc?.removeEventListener?.('keydown', onVk, true);
        for (const s of insts.values()) s.cleanup();
        insts.clear(); destroySharedGl();
      },
    };
  }

  mods.createActionOrbController = createActionOrbController;
})(typeof window !== 'undefined' ? window : globalThis);
