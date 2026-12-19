(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});
const SVG_NS = 'http://www.w3.org/2000/svg';
const HIDE_ATTR = 'data-ag-br-native-send-hidden';
const TAU = Math.PI * 2, RAD = 1 / 1.28, RMAX = 1 / RAD, SETTLE_MS = 420;
const nowMs = () => (typeof root.performance?.now === 'function' ? root.performance.now() : Date.now());
const qs = (r, s) => r?.querySelector?.(s) || null;
const qa = (r, s) => r?.querySelectorAll?.(s) || [];
const ga = (e, k) => e?.getAttribute?.(k);
const sa1 = (e, k, v) => e?.setAttribute?.(k, String(v));
const ra = (e, k) => e?.removeAttribute?.(k);
const ha = (e, k) => Boolean(e?.hasAttribute?.(k));
const ap = (p, ...cs) => { for (let i = 0; i < cs.length; i += 1) if (cs[i]) p.appendChild(cs[i]); return p; };
const sa = (e, m) => { if (m) for (const k in m) e.setAttribute(k, String(m[k])); return e; };
const ce = (d, t, m) => sa(d.createElement(t), m);
const TARGETS = JSON.parse('{"idle":{"ax":1,"sc":0.94,"wb":0,"sp":0.05,"ch":0.3,"inn":0,"rm":0,"sk":0,"ab":0,"sh":0,"dm":1,"strk":0,"pls":0},"voiceIdle":{"ax":1,"sc":0.96,"wb":0,"sp":0.08,"ch":0.32,"inn":0.06,"rm":0.14,"sk":0.1,"ab":0,"sh":0,"dm":1,"strk":0,"pls":0},"voiceHover":{"ax":1,"sc":1.03,"wb":0.24,"sp":0.92,"ch":1.15,"inn":0.42,"rm":1.12,"sk":0.38,"ab":0.56,"sh":0.1,"dm":0.25,"strk":0,"pls":0.12},"ready":{"ax":1,"sc":1.04,"wb":0.12,"sp":0.62,"ch":1.22,"inn":0.56,"rm":1.42,"sk":0.62,"ab":0.82,"sh":0.08,"dm":0,"strk":0,"pls":0},"readyLong":{"ax":1,"sc":1.06,"wb":0.18,"sp":0.88,"ch":1.34,"inn":0.74,"rm":1.72,"sk":0.86,"ab":0.92,"sh":0.12,"dm":0,"strk":0,"pls":0.22},"voice":{"ax":1,"sc":1.05,"wb":0.48,"sp":1.32,"ch":1.28,"inn":0.48,"rm":1.26,"sk":0.4,"ab":0.76,"sh":0.18,"dm":0,"strk":0,"pls":0.45},"running":{"ax":1,"sc":1,"wb":0.82,"sp":2.15,"ch":1.32,"inn":0.48,"rm":1.24,"sk":0.36,"ab":0.88,"sh":0.26,"dm":0,"strk":0,"pls":1},"steer":{"ax":1.38,"sc":1.02,"wb":0.46,"sp":2.35,"ch":1.3,"inn":0.46,"rm":1.22,"sk":0.42,"ab":0.92,"sh":0.34,"dm":0,"strk":1,"pls":0.45},"waiting":{"ax":1,"sc":0.96,"wb":0.05,"sp":0.22,"ch":0.64,"inn":0.16,"rm":0.38,"sk":0.1,"ab":0.16,"sh":0.05,"dm":0.34,"strk":0,"pls":0},"settling":{"ax":1,"sc":0.94,"wb":0,"sp":0.12,"ch":0.42,"inn":0.12,"rm":0.24,"sk":0.28,"ab":0.08,"sh":0,"dm":0.72,"strk":0,"pls":0}}');
const targetFor = (s) => (s.st === 'voice' ? (s.vp !== 'idle' ? TARGETS.voice : (s.hov ? TARGETS.voiceHover : TARGETS.voiceIdle)) : (s.st === 'ready' && s.ld ? TARGETS.readyLong : (TARGETS[s.st] || TARGETS.idle)));
const { P: PALETTES, W: DORMANT_WS, H: DORMANT_HOME } = JSON.parse('{"P":{"light":["#246BFD","#FF3D7F","#FFBD14","#00DC9C"],"dark":["#3B8BFF","#FF5495","#FFD22E","#19F0B2"]},"W":{"light":["#DFE3EC","#CED4E0"],"dark":["#3A3D47","#4A4E5B"]},"H":{"light":{"terracotta":["#ECDAD0","#DFC7B8"],"porcelain":["#D7E2F4","#C4D4EE"],"lilac_mint":["#E0D7FA","#CBE5DC"],"deep_night":["#2E3B61","#3D4F80"]},"dark":{"terracotta":["#3E312D","#4E3E38"],"porcelain":["#2A344B","#374461"],"lilac_mint":["#332C4A","#42395E"],"deep_night":["#2E3B61","#3D4F80"]}}}');
const VS = '#version 300 es\nvoid main(){vec2 p=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));gl_Position=vec4(p*2.-1.,0.,1.);}';
const FS = '#version 300 es\nprecision highp float;precision highp int;\nuniform vec2 uR,uRc;uniform vec3 uL[4],uDL[2];\nuniform float uP,uD,uS,uAX,uW,uC,uSh,uI,uRm,uSp,uAb,uG,uSq,uRR,uRA,uStrk,uPls,uFlsh;\nout vec4 O;\nconst float TAU=6.2831853,RAD=' + RAD.toFixed(4) + ',RMAX=' + RMAX.toFixed(5) + ';\n' +
'uint hU(uint x){x^=x>>16;x*=0x85EBCA6Bu;x^=x>>13;x*=0xC2B2AE35u;return x^(x>>16);}\n' +
'float r2(ivec2 p){return float(hU(uint(p.x+4096)*0x9E3779B9u^uint(p.y+4096))>>8)/16777216.;}\n' +
'float vn(vec2 p){ivec2 i=ivec2(floor(p));vec2 f=fract(p),u=f*f*(3.-2.*f);return mix(mix(r2(i),r2(i+ivec2(1,0)),u.x),mix(r2(i+ivec2(0,1)),r2(i+ivec2(1,1)),u.x),u.y);}\n' +
'float fbm(vec2 p){float s=0.,a=.5;for(int k=0;k<3;k++){s+=a*vn(p);p*=2.03;a*=.5;}return s/.875;}\n' +
'vec2 ff(vec2 p){float a=TAU*vn(p+11.3)+uP,m=.35+.65*vn(p+27.9);return vec2(cos(a),sin(a))*m;}\n' +
'vec3 lr(float x){float xx=clamp(x,0.,1.)*3.;return mix(mix(mix(uL[0],uL[1],clamp(xx,0.,1.)),uL[2],clamp(xx-1.,0.,1.)),uL[3],clamp(xx-2.,0.,1.));}\n' +
'vec3 pl(float t){vec3 b=lr(abs(fract(t)-.5)*2.);float a=TAU*(t*2.+.123);b.yz+=.17*uC*length(b.yz)*vec2(sin(a),cos(a*1.37+1.1));float c=length(b.yz);if(c>.34)b.yz*=.34/c;return b;}\n' +
'vec3 ol(vec3 c){float l=c.x+.3963378*c.y+.2158038*c.z,m=c.x-.1055613*c.y-.0638542*c.z,s=c.x-.0894842*c.y-1.2914855*c.z;return mat3(4.0767417,-1.2684380,-.0041961,-3.3077116,2.6097574,-.7034186,.2309699,-.3413194,1.7076147)*vec3(l*l*l,m*m*m,s*s*s);}\n' +
'vec3 ls(vec3 c){c=clamp(c,0.,1.);return mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));}\n' +
'void main(){\n' +
'vec2 uv=(gl_FragCoord.xy*2.-uR)/min(uR.x,uR.y)/RAD,uvC=uv;\n' +
'float sq=max(uSq,.2);uv.y/=sq;uv.x*=sqrt(sq);\n' +
'float hs=max(0.,uAX-1.);vec2 q=vec2(uv.x-clamp(uv.x,-hs,hs),uv.y);float rb=length(q),th=atan(q.y,q.x+1e-6);\n' +
'float pMod=1.-.044*uPls*(.65*sin(uP*2.4)+.35*sin(uP*3.8+1.2));\n' +
'float r=rb*(1.-uW*.058*(.55*sin(3.*th+uP)+.35*sin(5.*th-2.*uP)+.2*sin(7.*th+3.*uP))*smoothstep(0.,.48,rb))*pMod*uS;\n' +
'float rl=length(uRc);if(rl>1e-5)r*=1.-rl*pow(max(0.,dot(normalize(q+1e-5),uRc/rl)),2.2)*smoothstep(.15,.85,rb);\n' +
'vec2 pd=q/max(rb,1.);vec3 n=vec3(pd,sqrt(max(1.-dot(pd,pd),0.)));\n' +
'vec2 p0=(pd-n.xy*.25)*.58;\n' +
'if(uStrk>.001)p0=mix(p0,vec2(p0.x*.42-uP*.36,p0.y*2.15),uStrk*.72);\n' +
'vec2 p1=p0+.62*ff(p0),p2=p1+.42*ff(p1*1.7+5.2);\n' +
'float t=mix(.5,fbm(p2+3.7),1.95)+uSh,aw0=clamp(1.-uD,0.,1.),rk=aw0*1.48;\n' +
'float ink=1.-smoothstep(max(0.,rk-.34),max(.24,rk+.26),rb*.92);\n' +
'float aw=mix(aw0,aw0*ink,smoothstep(.02,.24,uD)*(1.-smoothstep(.64,.98,uD)));\n' +
'vec3 dc=mix(uDL[0],uDL[1],clamp(.5+.5*sin(t*TAU*.8+pd.x*1.4-pd.y*1.1),0.,1.)),bl=mix(dc,pl(t),aw),bs;\n' +
'if(uAb>.001){float d=uAb*.05*r*r;bs=vec3(ol(mix(dc,pl(t-d),aw)).r,ol(bl).g,ol(mix(dc,pl(t+d),aw)).b);}else bs=ol(bl);\n' +
'bs=max(bs,0.);vec3 L=normalize(vec3(-.6,-1.,.65)),H=normalize(L+vec3(0.,0.,1.)),H2=normalize(vec3(.55,.85,.45));\n' +
'vec2 op=pd+L.xy*.45;float pWave=uPls*(.5+.5*sin(uP*2.4-rb*2.8));\n' +
'float sBand=uStrk>.001?uStrk*aw*pow(.5+.5*sin(uv.y*8.5+fbm(vec2(uv.x*1.1-uP*.95,uv.y*2.2))*4.8),3.):0.;\n' +
'vec3 col=mix(bs,vec3(clamp(dot(n,L),0.,1.)),.05*aw)+(uI+pWave*.24)*aw*exp(-dot(op,op)*2.2)*bs+(pow(1.-n.z,7.)*uRm+(pow(max(dot(n,H),0.),26.)+pow(max(dot(n,H2),0.),14.)*.32)*uSp)*aw+sBand*.32*(.65+.35*bs);\n' +
'if(uFlsh>.001)col+=uFlsh*(.48*exp(-rb*rb*2.1)+.38*pow(1.-n.z,3.))*vec3(.92,.96,1.);\n' +
'float w=max(.005,1.5*fwidth(r)),bd=1.-smoothstep(1.-w,1.,r),eg=max(abs(uvC.x),abs(uvC.y))/RMAX;\n' +
'float aB=clamp(bd+uG*aw*exp(-max(r-1.,0.)*20.)*(1.-smoothstep(.45,1.,eg))*(1.-bd),0.,1.);\n' +
'vec3 oc=clamp(mix(ls(bs),ls(col),bd),0.,1.);\n' +
'float rr=length(uvC),rp=0.;if(uRA>.0005){float rd=(rr-uRR)/max(.019,.75*fwidth(rr));rp=clamp(exp(-.5*rd*rd)*(1.-smoothstep(.955,.995,eg))*uRA,0.,1.);}\n' +
'O=vec4(oc*aB*(1.-rp)+vec3(.38,.68,1.)*rp,aB*(1.-rp)+rp);\n}';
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
c.width = c.height = 2;
const gl = typeof c.getContext === 'function' ? c.getContext('webgl2', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power' }) : null;
if (!gl) return null;
const comp = (type, src) => {
const s = gl.createShader(type);
if (!s) return null;
gl.shaderSource(s, src); gl.compileShader(s);
if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { gl.deleteShader(s); return null; }
return s;
};
const vs = comp(gl.VERTEX_SHADER, VS), fs = comp(gl.FRAGMENT_SHADER, FS), prog = gl.createProgram();
if (!vs || !fs || !prog) return null;
gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
gl.deleteShader(vs); gl.deleteShader(fs);
if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { gl.deleteProgram(prog); return null; }
gl.useProgram(prog); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
if (typeof gl.createVertexArray === 'function') gl.bindVertexArray(gl.createVertexArray());
const U = {};
'uR,uP,uL,uDL,uD,uS,uAX,uW,uC,uSh,uI,uRm,uSp,uAb,uG,uSq,uRc,uRR,uRA,uStrk,uPls,uFlsh'.split(',').forEach((n) => { U[n] = gl.getUniformLocation(prog, n); });
sharedGl = { c, gl, p: prog, U, lb: { light: packHexes(PALETTES.light), dark: packHexes(PALETTES.dark) } };
return sharedGl;
} catch { return null; }
}
function destroySharedGl() {
if (!sharedGl) return;
try { sharedGl.gl.deleteProgram?.(sharedGl.p); sharedGl.gl.getExtension?.('WEBGL_lose_context')?.loseContext?.(); } catch {}
sharedGl = null;
}
const sv = (doc, tag, attrs) => (typeof doc.createElementNS !== 'function' ? doc.createElement('span') : sa(doc.createElementNS(SVG_NS, tag), attrs));
const GLYPH_SPECS = JSON.parse('[["arrow",16,0,[["path",{"d":"M9 13.75V4.45","stroke":"#fff","stroke-width":2.15,"stroke-linecap":"round"}],["path",{"d":"M5.15 8.15L9 4.2L12.85 8.15","stroke":"#fff","stroke-width":2.15,"stroke-linecap":"round","stroke-linejoin":"round"}]]],["voice",16,0,[["rect",{"class":"ag-br-voice-bar ag-br-vb1","x":3.35,"y":6.1,"width":2.35,"height":5.8,"rx":1.18,"fill":"#fff"}],["rect",{"class":"ag-br-voice-bar ag-br-vb2","x":7.82,"y":3.6,"width":2.35,"height":10.8,"rx":1.18,"fill":"#fff"}],["rect",{"class":"ag-br-voice-bar ag-br-vb3","x":12.3,"y":6.1,"width":2.35,"height":5.8,"rx":1.18,"fill":"#fff"}]]],["stop",16,0,[["rect",{"x":5,"y":5,"width":8,"height":8,"rx":2.15,"fill":"#fff"}]]],["steer",21,"0 0 22 18",[["path",{"d":"M3.2 6.8H8.4","stroke":"#fff","stroke-width":2.05,"stroke-linecap":"round"}],["path",{"d":"M3.2 11.2H6.9","stroke":"#fff","stroke-width":2.05,"stroke-linecap":"round"}],["path",{"d":"M14.7 13.4V4.75","stroke":"#fff","stroke-width":2.05,"stroke-linecap":"round"}],["path",{"d":"M11.6 7.85L14.7 4.55L17.8 7.85","stroke":"#fff","stroke-width":2.05,"stroke-linecap":"round","stroke-linejoin":"round"}]]],["waiting",16,0,[["circle",{"class":"ag-br-wait-dot ag-br-wait-d1","cx":4.5,"cy":9,"r":1.5,"fill":"#fff"}],["circle",{"class":"ag-br-wait-dot ag-br-wait-d2","cx":9,"cy":9,"r":1.5,"fill":"#fff"}],["circle",{"class":"ag-br-wait-dot ag-br-wait-d3","cx":13.5,"cy":9,"r":1.5,"fill":"#fff"}]]],["check",16,0,[["path",{"d":"M4.5 9.35L7.6 12.4L13.65 6.05","stroke":"#fff","stroke-width":2.2,"stroke-linecap":"round","stroke-linejoin":"round"}]]]]');
function buildGlyphLayer(doc) {
const layer = ap(ce(doc, 'span', { class: 'ag-br-orb-glyph-layer', 'aria-hidden': 'true' }), ce(doc, 'span', { class: 'ag-br-orb-scrim' }));
for (const [cls, w, vb, nodes] of GLYPH_SPECS) {
const g = sv(doc, 'svg', { class: `ag-br-orb-glyph ag-br-orb-g-${cls}`, width: w, height: 16, viewBox: vb || '0 0 18 18', fill: 'none' });
for (let i = 0; i < nodes.length; i += 1) ap(g, sv(doc, nodes[i][0], nodes[i][1]));
ap(layer, g);
}
return layer;
}
const ORB_TRANSIENT_MS = { wake: 360, press: 400, steer: 380, unsteer: 340, settle: 380 };
const easeOutCubic = (u) => 1 - (1 - u) ** 3;
const smoothTail = (u) => { const t = Math.min(1, Math.max(0, (u - 0.84) / 0.16)); return 1 - t * t * (3 - 2 * t); };
function transKindFor(p, n) {
if ((p === 'idle' || p === 'waiting') && (n === 'ready' || n === 'voice')) return 'wake';
if ((p === 'ready' || p === 'voice') && n === 'running') return 'press';
if (p === 'running' && n === 'steer') return 'steer';
if (p === 'steer' && n === 'running') return 'unsteer';
if (p === 'steer' && n !== 'steer' && n !== 'settling') return 'unsteer';
if ((p === 'running' || p === 'steer' || p === 'voice') && n === 'settling') return 'settle';
return null;
}
const mkTr = (so = 0, ao = 0, sq = 1, rx = 0, ry = 0, rr = 0, ra0 = 0, on = true, fl = 0) => ({ so, ao, sq, rx, ry, rr, ra: ra0, on, fl });
function sampleTransient(kind, tMs, clickRipple, isDone) {
const dur = kind ? ORB_TRANSIENT_MS[kind] : 0;
if (!dur || !(tMs >= 0) || tMs >= dur) return mkTr(0, 0, 1, 0, 0, 0, 0, false, 0);
const u = tMs / dur;
if (kind === 'wake') {
if (tMs < 90) { const s = Math.sin((tMs / 90) * Math.PI); return mkTr(-0.09 * s, 0, 1 - 0.08 * s); }
const u2 = (tMs - 90) / (dur - 90), rM = 0.19 * Math.sin(u2 * Math.PI) * (1 - u2 * 0.25);
return mkTr(0.1 * Math.sin(u2 * Math.PI) * Math.exp(-2.2 * u2), 0, 1, 0.7071 * rM, -0.7071 * rM);
}
if (kind === 'press') {
if (tMs < 110) { const s = Math.sin((tMs / 110) * Math.PI); return mkTr(-0.18 * s, 0, 1 - 0.12 * s); }
const u2 = (tMs - 110) / (dur - 110), tl = smoothTail(u);
return mkTr(0.13 * Math.sin(u2 * Math.PI * 1.4) * Math.exp(-2.5 * u2) * tl, 0, 1 + 0.1 * Math.sin(u2 * Math.PI * 1.5) * Math.exp(-2.8 * u2) * tl, 0, 0, 1.02 + 0.44 * easeOutCubic(u2), 0.38 * Math.sin(u2 * Math.PI) * (1 - u2 * 0.3));
}
if (kind === 'steer') {
const s = Math.sin(u * Math.PI), tl = smoothTail(u), rM = 0.14 * s * Math.exp(-1.5 * u);
return mkTr(0, 0.2 * Math.sin(u * Math.PI * 1.25) * Math.exp(-2.2 * u) * tl, 1 - 0.14 * s * Math.exp(-1.8 * u), -rM, 0);
}
if (kind === 'unsteer') {
const s = Math.sin(u * Math.PI), tl = smoothTail(u), rM = 0.1 * s * Math.exp(-1.9 * u);
return mkTr(0, -0.065 * Math.sin(u * Math.PI * 1.25) * Math.exp(-2.4 * u) * tl, 1 + 0.06 * s * Math.exp(-2.0 * u), rM, 0);
}
const s = Math.sin(u * Math.PI), k = 1 - u * 0.3, showRing = Boolean(clickRipple || isDone);
const fl = isDone && tMs < 150 ? Math.sin((tMs / 150) * Math.PI) * 0.92 : (isDone ? Math.max(0, (1 - (tMs - 150) / 140)) * 0.24 : 0);
const so = isDone && tMs < 110 ? 0.085 * Math.sin((tMs / 110) * Math.PI) : -0.095 * s * k;
return mkTr(so, 0, 1, 0, 0, showRing ? 0.92 + 0.48 * easeOutCubic(u) : 0, showRing ? (isDone ? 0.3 : 0.24) * s * k : 0, true, fl);
}
const BA_SEL = '[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"],[data-testid="ask-question-option"]';
const APPROVAL_SEL = '[data-testid="interaction-takeover-card"],[data-testid="side-question-panel"],[data-testid="ask-question-option"],[data-testid="changed-files-card"] button[data-diff-action="accept"]';
const ATTACHMENT_SEL = '[data-testid="attached-context-pill"],[data-testid="input-attachment"],[data-testid="user-message-document-chip"],[data-testid="quote-scope-pill"],[data-ag-attachment-chip="1"]';
const CANCEL_BTN_SEL = '[data-testid="input-cancel-button"],[data-testid="stop-button"],button[aria-label*="Stop generating" i]:not([data-testid="borealis-action-orb"]),button[aria-label*="Stop generation" i]:not([data-testid="borealis-action-orb"])';
const LIVE_STREAM_SEL = '[data-ag-br-thinking-live="1"],[data-ag-cs-thought-streaming="1"],[data-op-thought-state="streaming"],[data-ag-cs-spark-streaming="1"],[data-testid="running-row"],[data-testid="step-plan"][data-ag-sp-running="1"],[data-testid="step-plan-card"][data-ag-sp-running="1"],[data-testid="tool-call-row"][aria-busy="true"]';
const NATIVE_SPIN_SEL = '[data-testid="status-loading-spinner"],[data-testid="status-task-running"],[data-testid="task-running-spinner"],.animate-spin';
const SELF_HIDE_SEL = '[data-ag-br-status-replaced="1"],[data-ag-br-swarm-hidden-native="1"],[data-ag-br-orig-icon-hidden="1"]';
const SCOPE_SEL = '[data-tiling-pane],[data-pane-id],[data-testid="conversation-view"],[data-testid="subagent-tab-conversation"]';
const COMP_SEL = '[data-testid="agent-input-box"],[data-testid="subagent-tab-composer"],#antigravity\\.agentSidePanelInputBox';
const SEND_SEL = '[data-testid="send-button"],button[type="submit"]', ED_SEL = '[data-lexical-editor="true"],[contenteditable="true"],textarea';
const VOICE_PILL_SEL = '[data-testid="voice-live-pill"]', VOICE_START_SEL = '[data-testid="voice-start-button"]';
const HID_ANC_OFF = '[data-ag-offscreen="1"],[hidden],[aria-expanded="false"],[data-ag-prism-theme-pack-owned="1"],[data-testid="borealis-action-orb"]';
const HID_ANC_AR = '[aria-hidden="true"],[hidden],[aria-expanded="false"],[data-ag-prism-theme-pack-owned="1"],[data-testid="borealis-action-orb"]';
const isDead = (e) => !e || e.isConnected === false, clOf = (e, s) => e?.closest?.(s), raf = (fn) => root.requestAnimationFrame?.(fn) || 0, ct = (t) => t && root.clearTimeout?.(t);
const chkVis = (el) => typeof el.checkVisibility !== 'function' || el.checkVisibility({ checkOpacity: false, checkVisibilityCSS: true });
const isNodeVis = (el) => Boolean(!isDead(el) && !el.hidden && !ha(el, 'hidden') && el.style?.display !== 'none' && ga(el, 'aria-hidden') !== 'true' && !clOf(el, HID_ANC_OFF) && chkVis(el));
const isCancelLive = (el) => Boolean(!isDead(el) && !el.hidden && !ha(el, 'hidden') && el.style?.display !== 'none' && !clOf(el, HID_ANC_AR) && (ga(el, HIDE_ATTR) === '1' || chkVis(el)));
const isSpin = (sp) => Boolean(
isNodeVis(sp)
&& !sp.matches?.('[data-ag-offscreen="1"]')
&& !sp.matches?.(SELF_HIDE_SEL)
&& !sp.closest?.(SELF_HIDE_SEL)
&& (!mods.swarmGlyphs?.isNativeSpinnerAlive || mods.swarmGlyphs.isNativeSpinnerAlive(sp)),
);
function isStreaming(box, doc) {
const cancel = qs(box, CANCEL_BTN_SEL);
if (isCancelLive(cancel)) return true;
const sc = clOf(box, SCOPE_SEL);
if (sc) {
for (const lv of qa(sc, LIVE_STREAM_SEL)) if (!clOf(lv, '[data-testid="overview-panel"]') && isNodeVis(lv)) return true;
for (const sp of qa(sc, NATIVE_SPIN_SEL)) if (isSpin(sp) && !clOf(sp, '[data-testid="overview-panel"]')) return true;
}
return false;
}
function findApproval(box, doc) {
const cd = qs(clOf(box, SCOPE_SEL) || doc, APPROVAL_SEL);
return cd && !cd.hidden ? cd : null;
}
function hasAttach(box) {
if (!box) return false;
if (typeof mods.countComposerAttachments === 'function') return mods.countComposerAttachments(box).length > 0;
const ns = qa(box, ATTACHMENT_SEL);
for (let i = 0; i < ns.length; i += 1) if (!ns[i].hidden && ga(ns[i], 'aria-hidden') !== 'true') return true;
return false;
}
const canClick = (b) => Boolean(b && b.disabled !== true && ga(b, 'aria-disabled') !== 'true' && !ha(b, 'disabled'));
function detectVoice(box) {
const pl = qs(box, VOICE_PILL_SEL);
if (!pl) return 'idle';
const raw = String(ga(pl, 'data-phase') || '').toLowerCase(), txt = String(pl.textContent || '').toLowerCase();
let ph = 'idle';
if (raw === 'paused' || ga(pl, 'data-paused') === 'true' || /\bpaused\b|\u5df2\u6682\u505c/.test(txt)) ph = 'paused';
else if (raw === 'transcribing' || ga(pl, 'data-transcribing') === 'true' || /transcrib|\u8f6c\u5199|\u8bc6\u522b\u4e2d/.test(txt)) ph = 'transcribing';
else if (raw === 'recording' || ga(pl, 'data-recording') === 'true' || pl.classList?.contains('bg-red-600')) ph = 'recording';
if (ph !== 'idle') { if (ga(pl, 'data-ag-br-voice-phase') !== ph) sa1(pl, 'data-ag-br-voice-phase', ph); }
else if (ha(pl, 'data-ag-br-voice-phase')) ra(pl, 'data-ag-br-voice-phase');
return ph;
}
function getDraft(box) {
const ed = qs(box, ED_SEL);
return ed ? String(ed.value !== undefined ? ed.value : (ed.textContent || '')).trim() : '';
}
function createActionOrbController(ctx) {
const doc = root.document, insts = new Map(), tms = new Set();
let rafId = 0, lastMs = 0, drawCount = 0, dead = false, lastRunChk = 0, vtPaused = false;
const isRedNow = () => {
const m = ga(doc?.documentElement, 'data-ag-borealis-motion');
return Boolean(ctx.isReducedMotion?.() || m === 'off' || m === 'reduced');
};
function launchOut(s) {
if (!s?.sl) return;
sa1(s.sl, 'data-launch-out', 'true');
const tid = root.setTimeout?.(() => { tms.delete(tid); ra(s.sl, 'data-launch-out'); }, 280);
if (tid) tms.add(tid);
}
function mkSlot(box) {
const sl = ce(doc, 'div', { class: 'ag-br-orb-slot', 'data-ag-prism-theme-pack-owned': 1, 'data-ag-br-orb-slot': 1, 'data-orb-state': 'idle', 'data-hovered': 'false', 'data-pressed': 'false' });
const btn = ce(doc, 'button', { type: 'button', class: 'ag-br-orb-btn', 'data-testid': 'borealis-action-orb', 'aria-label': 'Send', title: 'Send (Enter)' });
const cv = ce(doc, 'canvas', { class: 'ag-br-orb-canvas' }), c2 = typeof cv.getContext === 'function' ? cv.getContext('2d') : null;
if (cv.style) { cv.style.width = '54px'; cv.style.height = '38px'; }
ap(sl, ap(btn, cv, buildGlyphLayer(doc)));
const s = {
box, sl, btn, cv, c2, st: 'idle', sr: 'done', saT: 0, pAt: -9999, ph: 4.3,
cur: { ...TARGETS.idle }, isH: Boolean(box.closest?.('.agy-home')), nb: null, hv: [],
hov: false, prs: false, ld: false, vp: 'idle', rx: 0, ry: 0, tx: 0, ty: 0,
rc: null, mx: 0, my: 0, mRaf: 0,
tk: null, tAt: -9999, tCr: false, pa: null, sTm: 0, pKey: '',
};
const onEn = () => { s.hov = true; s.pKey = ''; s.rc = btn.getBoundingClientRect?.() || null; sa1(sl, 'data-hovered', 'true'); eLp(); };
const applyMv = () => {
s.mRaf = 0;
if (dead || !s.hov || s.st === 'idle' || isRedNow()) { s.tx = s.ty = 0; return; }
const r = s.rc || (s.rc = btn.getBoundingClientRect?.() || null);
if (!r || !r.width || !r.height) return;
s.tx = Math.max(-1, Math.min(1, ((s.mx - r.left) / r.width) * 2 - 1)) * 0.16;
s.ty = Math.max(-1, Math.min(1, ((s.my - r.top) / r.height) * 2 - 1)) * 0.16;
eLp();
};
const onMv = (ev) => {
if (s.st === 'idle' || isRedNow()) { s.tx = s.ty = 0; return; }
s.mx = ev.clientX; s.my = ev.clientY;
if (typeof root.requestAnimationFrame === 'function') { if (!s.mRaf) s.mRaf = raf(applyMv); }
else applyMv();
};
const onLv = () => {
if (s.mRaf) { root.cancelAnimationFrame?.(s.mRaf); s.mRaf = 0; }
s.hov = s.prs = false; s.rc = null; s.tx = s.ty = 0; s.pKey = ''; sa1(sl, 'data-hovered', 'false'); sa1(sl, 'data-pressed', 'false'); eLp();
};
const onDn = () => { if (s.st !== 'idle') { s.prs = true; sa1(sl, 'data-pressed', 'true'); } };
const onUp = () => { s.prs = false; sa1(sl, 'data-pressed', 'false'); };
const onCk = (ev) => {
ev.preventDefault(); ev.stopPropagation();
const homeNow = Boolean(box.closest?.('.agy-home'));
s.isH = homeNow;
if (s.st === 'idle' || (s.st === 'voice' && detectVoice(box) === 'idle')) {
if (getDraft(box).length > 0 || hasAttach(box)) detSt(s);
}
if (s.st === 'idle') { qs(box, ED_SEL)?.focus?.(); return; }
if (s.st === 'waiting') {
const cd = (s.pa && s.pa.isConnected !== false && !s.pa.hidden) ? s.pa : findApproval(box, doc);
if (cd) { cd.scrollIntoView?.({ behavior: 'smooth', block: 'center' }); (cd.matches?.('button, [tabindex]') ? cd : qs(cd, 'button:not([disabled]), [tabindex]'))?.focus?.(); }
return;
}
s.pAt = nowMs();
if (s.st === 'voice') {
const vpNow = detectVoice(box), pl = qs(box, VOICE_PILL_SEL);
if (vpNow === 'idle') {
const vb = qs(box, VOICE_START_SEL) || pl;
if (vb && canClick(vb)) {
const hadH = ha(vb, HIDE_ATTR);
if (hadH) ra(vb, HIDE_ATTR);
try { vb.click(); } finally { if (hadH && detectVoice(box) === 'idle') sa1(vb, HIDE_ATTR, '1'); }
syncDom();
}
return;
}
const sb = qs(pl, '[data-action="stop"], button[aria-label*="stop" i], button[aria-label*="\u505c\u6b62"], button[aria-label*="\u5b8c\u6210"], button:last-of-type') || pl;
if (canClick(sb)) { sb.click(); ctx.triggerSendRipple?.(box); }
return;
}
if (s.st === 'running') {
const cb = qs(box, CANCEL_BTN_SEL);
if (!canClick(cb)) return;
s.sr = 'abort'; cb.click(); setSt(s, 'settling', 'abort'); return;
}
if (s.st === 'ready' || s.st === 'steer') {
const sb = qs(box, SEND_SEL);
if (sb && !canClick(sb)) return;
if (homeNow) try { root.__agBrTriggerHomeSend?.(box); } catch {}
ctx.triggerSendRipple?.(box);
if (sb) sb.click();
else { const ed = qs(box, ED_SEL); if (ed && typeof KeyboardEvent === 'function') ed.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); }
if (s.st === 'steer') {
const ed = qs(box, ED_SEL);
if (ed) { if (ed.value !== undefined) ed.value = ''; else ed.textContent = ''; }
setSt(s, 'running');
}
}
};
const evs = [['pointerenter', onEn], ['pointermove', onMv, { passive: true }], ['pointerleave', onLv], ['pointerdown', onDn], ['pointerup', onUp], ['click', onCk]];
for (let i = 0; i < evs.length; i += 1) btn.addEventListener(evs[i][0], evs[i][1], evs[i][2]);
s.cleanup = () => {
if (s.mRaf) { root.cancelAnimationFrame?.(s.mRaf); s.mRaf = 0; }
if (s.sTm) { ct(s.sTm); tms.delete(s.sTm); s.sTm = 0; }
for (let i = 0; i < evs.length; i += 1) btn.removeEventListener(evs[i][0], evs[i][1]);
if (s.nb) ra(s.nb, HIDE_ATTR);
for (let i = 0; i < s.hv.length; i += 1) ra(s.hv[i], HIDE_ATTR);
s.hv = []; sl.remove();
};
return s;
}
function setSt(s, nx, rsn, vPh) {
if (rsn) s.sr = rsn;
const pv = s.st;
if (pv !== nx) {
s.pKey = '';
const now = nowMs(), tk = transKindFor(pv, nx);
if (tk) { s.tk = tk; s.tAt = now; s.tCr = now - s.pAt < 450; }
s.st = nx;
if ((pv === 'ready' || (pv === 'voice' && vPh && vPh !== 'idle')) && nx === 'running') launchOut(s);
else if (nx !== 'running') ra(s.sl, 'data-launch-out');
if (s.sTm) { ct(s.sTm); tms.delete(s.sTm); s.sTm = 0; }
if (nx === 'settling') {
if (s.sr === 'done' && (pv === 'running' || pv === 'steer')) { try { root.__agBrAudio?.play?.('complete'); } catch {} }
s.saT = now; ra(s.sl, 'data-settle-anim'); sa1(s.sl, 'data-settle-reason', s.sr); sa1(s.sl, 'data-settle-anim', s.sr);
const id = root.setTimeout?.(() => { tms.delete(id); if (s.sTm === id) s.sTm = 0; if (!dead && s.st === 'settling') { setSt(s, 'idle'); detSt(s); } }, SETTLE_MS + 20);
if (id) { s.sTm = id; tms.add(id); }
} else { ra(s.sl, 'data-settle-anim'); ra(s.sl, 'data-settle-reason'); }
sa1(s.sl, 'data-orb-state', nx);
}
const vLbl = nx === 'voice' ? ((!vPh || vPh === 'idle') ? 'Start Voice mode' : 'Stop voice recording and send') : '';
const ts = { idle: 'Type a message to send', ready: 'Send message (Enter)', voice: vLbl, running: 'Stop generation', steer: 'Steer / queue follow-up (Enter)', waiting: 'Pending approval card', settling: s.sr === 'abort' ? 'Stopped' : 'Completed' };
const nt = ts[nx] || 'Send';
if (s.btn.title !== nt) { s.btn.title = nt; sa1(s.btn, 'aria-label', nt); }
if (nx === 'voice') {
const np = vPh || 'idle'; s.vp = np;
if (ga(s.sl, 'data-voice-phase') !== np) sa1(s.sl, 'data-voice-phase', np);
if (np !== 'idle') sa1(s.sl, 'data-voice-live', '1'); else ra(s.sl, 'data-voice-live');
} else { s.vp = 'idle'; ra(s.sl, 'data-voice-phase'); ra(s.sl, 'data-voice-live'); }
}
function detSt(s, vpA) {
const b = s.box, cancel = qs(b, CANCEL_BTN_SEL), hc = isCancelLive(cancel);
const dr = getDraft(b), hd = dr.length > 0 || hasAttach(b), ld = dr.length >= 150, vp = vpA !== undefined ? vpA : detectVoice(b);
if (s.ld !== ld) {
s.ld = ld; s.pKey = '';
if (ld) { sa1(s.sl, 'data-ag-br-long-draft', '1'); sa1(s.btn, 'data-ag-br-long-draft', '1'); }
else { ra(s.sl, 'data-ag-br-long-draft'); ra(s.btn, 'data-ag-br-long-draft'); }
}
s.isH = Boolean(b.closest?.('.agy-home')); s.pa = null;
const str = hc || (!s.isH && isStreaming(b, doc));
if (hc) { setSt(s, hd ? 'steer' : 'running'); return; }
if (str && hd) { setSt(s, 'steer'); return; }
if (str) {
const blk = findApproval(b, doc);
if (blk && blk.matches?.(BA_SEL)) { s.pa = blk; setSt(s, 'waiting'); return; }
setSt(s, 'running'); return;
}
if (s.st === 'running' || s.st === 'steer') { setSt(s, 'settling', 'done'); return; }
if (vp === 'recording' || vp === 'paused' || vp === 'transcribing') { setSt(s, 'voice', null, vp); return; }
if (hd) { setSt(s, 'ready'); return; }
const ac = !s.isH ? findApproval(b, doc) : null;
if (ac) { s.pa = ac; setSt(s, 'waiting'); return; }
const vs = qs(b, VOICE_START_SEL) || qs(b, VOICE_PILL_SEL);
if (vs && canClick(vs)) { setSt(s, 'voice', null, 'idle'); return; }
if (s.st !== 'settling') setSt(s, 'idle');
}
function syncDom() {
if (dead || !doc?.querySelectorAll) return;
const rawBxs = Array.from(qa(doc, COMP_SEL));
const bxs = rawBxs.filter((b, i) => !rawBxs.some((o, j) => j !== i && b.contains?.(o)));
const al = new Set(bxs);
for (const [b, s] of insts) if (!al.has(b) || !b.isConnected) { s.cleanup(); insts.delete(b); }
for (const b of bxs) {
const nb = qs(b, '[data-testid="input-cancel-button"],[data-testid="stop-button"],[data-testid="send-button"],button[type="submit"]');
const vp = qs(b, VOICE_PILL_SEL), vs = qs(b, VOICE_START_SEL), anc = nb || vp || vs;
if (!anc?.parentElement) continue;
let s = insts.get(b);
if (!s) { s = mkSlot(b); insts.set(b, s); }
if (s.nb && s.nb !== nb) ra(s.nb, HIDE_ATTR);
s.nb = nb || null;
if (nb && ga(nb, HIDE_ATTR) !== '1') sa1(nb, HIDE_ATTR, '1');
const vPh = detectVoice(b), wh = vPh === 'idle' ? [vp, vs].filter(Boolean) : [];
for (let i = 0; i < s.hv.length; i += 1) { const pe = s.hv[i]; if (pe && !wh.includes(pe) && ha(pe, HIDE_ATTR)) ra(pe, HIDE_ATTR); }
for (let i = 0; i < wh.length; i += 1) if (ga(wh[i], HIDE_ATTR) !== '1') sa1(wh[i], HIDE_ATTR, '1');
s.hv = wh;
if (s.sl.parentElement !== anc.parentElement) ap(anc.parentElement, s.sl);
detSt(s, vPh);
}
renderOnce(nowMs(), 0); eLp();
}
function drawS(s, now, dt, red) {
if (s.st === 'settling' && now - s.saT >= SETTLE_MS) { setSt(s, 'idle'); detSt(s); }
const tgt = targetFor(s), isVh = s.st === 'voice' && s.vp === 'idle';
const dmTau = isVh ? (s.hov ? 112 : 98) : 160;
const al = red || dt <= 0 ? 1 : 1 - Math.exp(-dt / 160), dmAl = red || dt <= 0 ? 1 : 1 - Math.exp(-dt / dmTau), axAl = red || dt <= 0 ? 1 : 1 - Math.exp(-dt / 115), c = s.cur;
for (const k in tgt) c[k] += (tgt[k] - c[k]) * (k === 'ax' ? axAl : (k === 'dm' ? dmAl : al));
if (!red) s.ph = (s.ph + (dt / 7200) * TAU * c.sp) % TAU;
const tr = red ? sampleTransient(null, 0, false, false) : sampleTransient(s.tk, now - s.tAt, s.tCr, s.sr === 'done');
let pls = 0;
const pAge = now - s.pAt;
if (!red && !tr.on && pAge >= 0 && pAge < 280) { const u = pAge / 280; pls = -0.16 * Math.sin(u * Math.PI) * (1 - u * 0.35); }
const voiceLive = s.st === 'voice' && (s.hov || s.vp !== 'idle');
const br = !red && s.st === 'running' ? 0.032 * Math.sin(now * 0.0052) : (!red && s.st === 'waiting' ? 0.028 * Math.sin(now * 0.0022) : (!red && voiceLive ? 0.022 * Math.sin(now * 0.0068) : 0));
const eSc = Math.max(0.2, c.sc + tr.so + pls + br), eAx = Math.max(0.94, c.ax + tr.ao), eSq = Math.max(0.7, tr.sq);
const dpr = Math.min(Number(root.devicePixelRatio) || 1, 2);
const wv = s.st === 'steer' ? '1' : '0';
if (ga(s.sl, 'data-orb-wide') !== wv) { sa1(s.sl, 'data-orb-wide', wv); s.rc = null; }
const cw = 54, ch = 38, pr = ctx.getPreset(), pol = s.isH && pr === 'deep_night' ? 'dark' : ctx.getPolarity();
const hm = DORMANT_HOME[pol] || DORMANT_HOME.dark, dp = s.isH ? (hm[pr] || hm.terracotta) : (DORMANT_WS[pol] || DORMANT_WS.dark);
const rA = red || dt <= 0 ? 1 : 1 - Math.exp(-dt / 110);
s.rx += (s.tx - s.rx) * rA; s.ry += (s.ty - s.ry) * rA;
const isDormant = s.st === 'idle' || (s.st === 'voice' && !voiceLive);
const stIdl = isDormant && !tr.on && !(pAge >= 0 && pAge < 360)
&& Math.abs(c.dm - tgt.dm) <= 0.005 && Math.abs(c.ax - tgt.ax) <= 0.005 && Math.abs(c.sc - tgt.sc) <= 0.005
&& Math.abs(c.strk - tgt.strk) <= 0.005 && Math.abs(c.pls - tgt.pls) <= 0.005
&& Math.abs(s.rx) <= 0.002 && Math.abs(s.ry) <= 0.002 && Math.abs(s.tx) <= 0.002 && Math.abs(s.ty) <= 0.002;
const ik = stIdl ? `${s.st}:${pol}:${pr}:${s.isH ? 1 : 0}:${wv}:${dpr}` : '';
if (ik && s.pKey === ik) return;
const sr = getSharedGl(doc);
if (!sr || !s.c2) {
if (s.c2) {
if (s.cv.width !== cw || s.cv.height !== ch) { s.cv.width = cw; s.cv.height = ch; }
s.c2.clearRect(0, 0, cw, ch); s.c2.fillStyle = c.dm > 0.7 ? dp[0] : '#246BFD';
s.c2.beginPath(); s.c2.ellipse(cw / 2, ch / 2, 14.5 * eAx * eSc, 14.5 * eSc, 0, 0, TAU); s.c2.fill();
s.pKey = ik; drawCount += 1;
}
return;
}
const w = Math.max(2, Math.round(cw * dpr)), h = Math.max(2, Math.round(ch * dpr)), gl = sr.gl;
if (sr.c.width < w || sr.c.height < h) { sr.c.width = Math.max(sr.c.width, w); sr.c.height = Math.max(sr.c.height, h); }
const U = sr.U, u1 = (k, v) => gl.uniform1f(U[k], v);
gl.useProgram(sr.p); gl.viewport(0, 0, w, h); gl.uniform2f(U.uR, w, h);
gl.uniform3fv(U.uL, sr.lb[pol]); gl.uniform3fv(U.uDL, packHexes(dp));
u1('uG', pol === 'dark' ? 0.18 : 0.12); u1('uD', c.dm); u1('uS', 1 / eSc); u1('uP', s.ph);
u1('uAX', eAx); u1('uW', red ? 0 : c.wb); u1('uC', c.ch); u1('uSh', c.sh);
u1('uI', c.inn); u1('uRm', c.rm); u1('uSp', c.sk); u1('uAb', c.ab); u1('uSq', eSq);
u1('uStrk', red ? 0 : c.strk); u1('uPls', red ? 0 : c.pls); u1('uFlsh', red ? 0 : tr.fl);
gl.uniform2f(U.uRc, red ? 0 : (s.rx + tr.rx), red ? 0 : (s.ry + tr.ry));
const rip = !red && (tr.ra > 0.001 || (pAge >= 0 && pAge < 360));
u1('uRR', tr.ra > 0.001 ? tr.rr : (rip ? 1.02 + 0.42 * (pAge / 360) : 0));
u1('uRA', tr.ra > 0.001 ? tr.ra : (rip ? 0.34 * Math.sin((pAge / 360) * Math.PI) : 0));
gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
if (s.cv.width !== w || s.cv.height !== h) { s.cv.width = w; s.cv.height = h; }
s.c2.clearRect(0, 0, w, h); s.c2.drawImage(sr.c, 0, sr.c.height - h, w, h, 0, 0, w, h);
s.pKey = ik; drawCount += 1;
}
function renderOnce(now, dt) { const red = isRedNow(); for (const s of insts.values()) drawS(s, now, dt, red); }
function needsAnim() {
if (dead || vtPaused || ctx.isSuspended() || isRedNow() || !insts.size) return false;
const now = nowMs();
for (const s of insts.values()) {
const td = s.tk ? (ORB_TRANSIENT_MS[s.tk] || 0) : 0, act = s.st !== 'idle' && (s.st !== 'voice' || s.hov || s.vp !== 'idle');
const tgt = targetFor(s);
if (act || Math.abs(s.cur.dm - tgt.dm) > 0.008 || Math.abs(s.cur.ax - tgt.ax) > 0.004 || Math.abs(s.cur.sc - tgt.sc) > 0.005 || Math.abs(s.cur.strk - tgt.strk) > 0.008 || Math.abs(s.cur.pls - tgt.pls) > 0.008 || (td > 0 && now - s.tAt < td) || Math.abs(s.rx - s.tx) > 0.002 || Math.abs(s.ry - s.ty) > 0.002) return true;
}
return false;
}
function tick(now) {
rafId = 0; if (dead || vtPaused || ctx.isSuspended() || isRedNow()) return;
const dt = lastMs ? Math.min(100, Math.max(0, now - lastMs)) : 16; lastMs = now;
if (now - lastRunChk >= 180) {
lastRunChk = now;
for (const s of insts.values()) if (s.st === 'running' || s.st === 'steer') detSt(s);
}
renderOnce(now, dt);
if (needsAnim() && typeof root.requestAnimationFrame === 'function') rafId = raf(tick);
}
function eLp() { if (rafId || !needsAnim() || typeof root.requestAnimationFrame !== 'function') return; lastMs = nowMs(); rafId = raf(tick); }
function pause() { if (rafId) { root.cancelAnimationFrame?.(rafId); rafId = 0; } }
const onIn = () => syncDom();
const onVk = (ev) => {
if (dead || ev.isComposing || ev.keyCode === 229 || ev.defaultPrevented) return;
if (ev.key === 'Escape' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
for (const [b, s] of insts) {
if (s.st !== 'voice') continue;
const cb = qs(qs(b, VOICE_PILL_SEL), '[data-action="cancel"], button[aria-label*="cancel" i], button[aria-label*="\u53d6\u6d88"], button[aria-label*="\u5173\u95ed"]');
if (canClick(cb)) { ev.preventDefault?.(); ev.stopPropagation?.(); cb.click(); syncDom(); return; }
}
return;
}
if ((ev.ctrlKey || ev.metaKey) && !ev.altKey && !ev.shiftKey && String(ev.key || '').toLowerCase() === 'm') {
const tb = clOf(ev.target, COMP_SEL) || clOf(doc.activeElement, COMP_SEL) || insts.keys().next().value;
if (!tb) return;
const s = insts.get(tb), pl = qs(tb, VOICE_PILL_SEL);
const ab = s?.st === 'voice'
? (qs(pl, '[data-action="pause"], [data-action="resume"], button[aria-label*="pause" i], button[aria-label*="resume" i], button[aria-label*="\u6682\u505c"], button[aria-label*="\u7ee7\u7eed"], button') || pl)
: (qs(tb, VOICE_START_SEL) || pl);
if (canClick(ab)) { ev.preventDefault?.(); ev.stopPropagation?.(); ra(pl, HIDE_ATTR); ra(ab, HIDE_ATTR); ab.click(); syncDom(); }
}
};
const onVtP = () => { vtPaused = true; pause(); };
const onVtR = () => { vtPaused = false; if (!dead && !isRedNow()) eLp(); };
const dEvs = [['input', onIn], ['ag-borealis-draft-change', onIn], ['keydown', onVk]];
for (let i = 0; i < dEvs.length; i += 1) doc?.addEventListener?.(dEvs[i][0], dEvs[i][1], true);
root.addEventListener?.('ag-br:vt-pause', onVtP);
root.addEventListener?.('ag-br:vt-resume', onVtR);
return {
syncDom, pause, resume: () => { syncDom(); eLp(); },
hasActive: () => { for (const s of insts.values()) if (s.st === 'running' || s.st === 'steer') return true; return false; },
getStateSummary() {
const states = [], fluid = [];
for (const s of insts.values()) { states.push(s.st); fluid.push({ st: s.st, hov: s.hov, ld: Boolean(s.ld), dm: +s.cur.dm.toFixed(3), strk: +s.cur.strk.toFixed(3), pls: +s.cur.pls.toFixed(3), sp: +s.cur.sp.toFixed(2) }); }
return { count: insts.size, states, fluid, drawCount, rafActive: rafId !== 0, vtPaused, glError: sharedGl?.gl ? sharedGl.gl.getError() : 0 };
},
destroy() {
dead = true; vtPaused = false; pause();
for (const tid of tms) ct(tid);
tms.clear();
for (let i = 0; i < dEvs.length; i += 1) doc?.removeEventListener?.(dEvs[i][0], dEvs[i][1], true);
root.removeEventListener?.('ag-br:vt-pause', onVtP);
root.removeEventListener?.('ag-br:vt-resume', onVtR);
for (const s of insts.values()) s.cleanup();
insts.clear(); destroySharedGl();
},
};
}
mods.createActionOrbController = createActionOrbController;
})(typeof window !== 'undefined' ? window : globalThis);
