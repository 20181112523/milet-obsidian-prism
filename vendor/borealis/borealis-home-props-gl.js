(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homePropsGl) return;

  const SCULPTURES = [
    { id: 'prism_star', ax: 0.135, ay: 0.25, nx: 0.13, ny: 0.16, rPx: 76, rest: [0.32, -0.44, -0.18], period: 4.9, phase: 0.3 },
    { id: 'brace_sculpture', ax: 0.125, ay: 0.74, nx: 0.12, ny: 0.78, rPx: 78, rest: [0.22, 0.40, 0.12], period: 5.4, phase: 2.0 },
    { id: 'torus_pair', ax: 0.845, ay: 0.26, nx: 0.86, ny: 0.20, rPx: 88, rest: [0.36, 0.46, -0.16], period: 6.0, phase: 4.3 },
    { id: 'glass_keycap', ax: 0.875, ay: 0.74, nx: 0.87, ny: 0.78, rPx: 78, rest: [0.28, -0.34, 0.08], period: 5.6, phase: 5.5 },
  ];

  const PRESET_LIGHT = {
    terracotta: {
      key: [1.0, 0.96, 0.92],
      rim: [0.85, 0.91, 1.0],
      hemi: [0.95, 0.80, 0.70],
      dark: 0.0,
      body: [[0.94, 0.54, 0.36], [0.91, 0.50, 0.33], [0.18, 0.43, 0.92], [0.96, 0.64, 0.42]],
      comp: [0.55, 0.77, 1.0],
      shadow: [[0.82, 0.66, 0.54, 0.28], [0.76, 0.59, 0.42, 0.28], [0.74, 0.38, 0.21, 0.30], [0.84, 0.68, 0.56, 0.27]],
    },
    porcelain: {
      key: [0.98, 0.99, 1.0],
      rim: [0.86, 0.92, 1.0],
      hemi: [0.85, 0.91, 0.98],
      dark: 0.0,
      body: [[0.56, 0.77, 0.88], [0.93, 0.64, 0.50], [0.16, 0.43, 0.98], [0.51, 0.80, 0.71]],
      comp: [0.56, 0.79, 1.0],
      shadow: [[0.73, 0.81, 0.89, 0.22], [0.76, 0.65, 0.58, 0.22], [0.22, 0.44, 0.82, 0.24], [0.68, 0.82, 0.78, 0.22]],
    },
    lilac_mint: {
      key: [0.99, 0.98, 1.0],
      rim: [0.84, 0.95, 0.94],
      hemi: [0.89, 0.85, 0.98],
      dark: 0.0,
      body: [[0.69, 0.56, 0.91], [0.67, 0.55, 0.87], [0.14, 0.61, 0.67], [0.61, 0.80, 0.82]],
      comp: [0.62, 0.91, 0.89],
      shadow: [[0.78, 0.73, 0.89, 0.23], [0.77, 0.57, 0.69, 0.24], [0.43, 0.33, 0.79, 0.26], [0.74, 0.78, 0.88, 0.23]],
    },
    deep_night: {
      key: [0.86, 0.93, 1.0],
      rim: [0.22, 0.80, 0.88],
      hemi: [0.16, 0.28, 0.56],
      dark: 1.0,
      body: [[0.52, 0.36, 0.97], [0.13, 0.67, 0.85], [0.59, 0.32, 0.96], [0.22, 0.42, 0.96]],
      comp: [0.73, 0.64, 1.0],
      shadow: [[0.02, 0.04, 0.12, 0.45], [0.03, 0.10, 0.18, 0.44], [0.06, 0.16, 0.54, 0.48], [0.02, 0.05, 0.14, 0.45]],
    },
  };

  const VS = [
    '#version 300 es',
    'precision highp float;',
    'const vec2 P[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));',
    'out vec2 vUv;',
    'void main() {',
    '  vec2 p = P[gl_VertexID];',
    '  vUv = p * 0.5 + 0.5;',
    '  gl_Position = vec4(p, 0.0, 1.0);',
    '}',
  ].join('\n');

  const FS = [
    '#version 300 es',
    'precision highp float;',
    'precision highp int;',
    'in vec2 vUv;',
    'out vec4 outColor;',
    'uniform vec2 uRes;',
    'uniform vec4 uRects[4];',
    'uniform vec3 uEulers[4];',
    'uniform vec3 uBodies[4];',
    'uniform vec4 uShadows[4];',
    'uniform vec3 uComp;',
    'uniform vec3 uKeyCol;',
    'uniform vec3 uRimCol;',
    'uniform vec3 uHemiCol;',
    'uniform float uDark;',
    'const vec3 LKEY = normalize(vec3(-0.58, 0.74, 0.62));',
    'const vec3 LRIM = normalize(vec3(0.68, -0.35, -0.64));',
    'mat3 rotXYZ(vec3 e) {',
    '  float cx = cos(e.x), sx = sin(e.x);',
    '  float cy = cos(e.y), sy = sin(e.y);',
    '  float cz = cos(e.z), sz = sin(e.z);',
    '  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cx, -sx, 0.0, sx, cx);',
    '  mat3 ry = mat3(cy, 0.0, sy, 0.0, 1.0, 0.0, -sy, 0.0, cy);',
    '  mat3 rz = mat3(cz, -sz, 0.0, sz, cz, 0.0, 0.0, 0.0, 1.0);',
    '  return rz * ry * rx;',
    '}',
    'float smin(float a, float b, float k) {',
    '  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);',
    '  return mix(b, a, h) - k * h * (1.0 - h);',
    '}',
    'float smax(float a, float b, float k) {',
    '  return -smin(-a, -b, k);',
    '}',
    'float sdCapsule(vec3 p, vec3 a, vec3 b, float r) {',
    '  vec3 pa = p - a, ba = b - a;',
    '  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);',
    '  return length(pa - ba * h) - r;',
    '}',
    'float sdRoundBox(vec3 p, vec3 b, float r) {',
    '  vec3 q = abs(p) - b;',
    '  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;',
    '}',
    'float sdTorus(vec3 p, vec2 t) {',
    '  vec2 q = vec2(length(p.xy) - t.x, p.z);',
    '  return length(q) - t.y;',
    '}',
    'vec2 mapSculpture(int id, vec3 p) {',
    '  if (id == 0) {',
    '    vec3 q = vec3(p.x, p.y, p.z * 1.35);',
    '    float rX = mix(0.24, 0.075, clamp(abs(q.x) / 0.58, 0.0, 1.0));',
    '    float rY = mix(0.24, 0.075, clamp(abs(q.y) / 0.58, 0.0, 1.0));',
    '    float cx = sdCapsule(q, vec3(-0.56, 0.0, 0.0), vec3(0.56, 0.0, 0.0), rX);',
    '    float cy = sdCapsule(q, vec3(0.0, -0.56, 0.0), vec3(0.0, 0.56, 0.0), rY);',
    '    return vec2(smin(cx, cy, 0.14) * 0.74, 0.0);',
    '  }',
    '  if (id == 1) {',
    '    float d = sdCapsule(p, vec3(0.20, 0.52, 0.0), vec3(-0.02, 0.42, 0.0), 0.11);',
    '    d = smin(d, sdCapsule(p, vec3(-0.02, 0.42, 0.0), vec3(-0.04, 0.14, 0.0), 0.11), 0.07);',
    '    d = smin(d, sdCapsule(p, vec3(-0.04, 0.14, 0.0), vec3(-0.28, 0.0, 0.0), 0.10), 0.06);',
    '    d = smin(d, sdCapsule(p, vec3(-0.28, 0.0, 0.0), vec3(-0.04, -0.14, 0.0), 0.10), 0.06);',
    '    d = smin(d, sdCapsule(p, vec3(-0.04, -0.14, 0.0), vec3(-0.02, -0.42, 0.0), 0.11), 0.07);',
    '    d = smin(d, sdCapsule(p, vec3(-0.02, -0.42, 0.0), vec3(0.20, -0.52, 0.0), 0.11), 0.07);',
    '    return vec2(d, 0.0);',
    '  }',
    '  if (id == 2) {',
    '    float dA = sdTorus(p - vec3(-0.19, 0.05, 0.0), vec2(0.36, 0.115));',
    '    vec3 p2 = vec3(p.x - 0.19, p.z, -(p.y + 0.05));',
    '    float dB = sdTorus(p2, vec2(0.34, 0.105));',
    '    return dA < dB ? vec2(dA, 0.0) : vec2(dB, 1.0);',
    '  }',
    '  vec3 q = p;',
    '  float taper = 1.0 + 0.14 * clamp(q.z, -0.3, 0.3);',
    '  float box = sdRoundBox(vec3(q.x * taper, q.y * taper, q.z), vec3(0.40, 0.40, 0.17), 0.11) * 0.88;',
    '  float dish = -(length(q - vec3(0.0, 0.0, 0.92)) - 0.77);',
    '  float cap = smax(box, dish, 0.05);',
    '  float rim = sdRoundBox(vec3(q.xy, q.z - 0.15), vec3(0.16, 0.16, 0.018), 0.035);',
    '  return rim < cap + 0.015 ? vec2(min(cap, rim), 1.0) : vec2(cap, 0.0);',
    '}',
    'vec3 calcNormal(int id, vec3 p) {',
    '  const float e = 0.0025;',
    '  vec2 h = vec2(1.0, -1.0) * 0.5773 * e;',
    '  return normalize(',
    '    h.xyy * mapSculpture(id, p + h.xyy).x +',
    '    h.yyx * mapSculpture(id, p + h.yyx).x +',
    '    h.yxy * mapSculpture(id, p + h.yxy).x +',
    '    h.xxx * mapSculpture(id, p + h.xxx).x',
    '  );',
    '}',
    'vec3 shadeCeramic(vec3 n, vec3 v, vec3 baseCol, float matId) {',
    '  float ndl = clamp(dot(n, LKEY), 0.0, 1.0);',
    '  float wrapDiff = clamp((dot(n, LKEY) + 0.38) / 1.38, 0.0, 1.0);',
    '  float hemi = n.y * 0.5 + 0.5;',
    '  vec3 hKey = normalize(LKEY + v);',
    '  float specBroad = pow(max(0.0, dot(n, hKey)), 22.0) * 0.32;',
    '  float specCoat = pow(max(0.0, dot(n, hKey)), 96.0) * 0.62;',
    '  float fresnel = pow(1.0 - max(0.0, dot(n, v)), 3.2);',
    '  float rim = pow(clamp(dot(n, LRIM) * 0.5 + 0.5, 0.0, 1.0), 3.0) * fresnel;',
    '  vec3 diff = baseCol * (uKeyCol * (0.68 * wrapDiff + 0.22 * ndl) + mix(uHemiCol, uKeyCol, hemi) * (0.48 - 0.16 * uDark));',
    '  vec3 col = diff + uKeyCol * (specBroad + specCoat) + uRimCol * (rim * (0.46 + 0.34 * uDark) + fresnel * 0.16);',
    '  if (matId > 0.5 && uDark > 0.5) col += baseCol * 0.18;',
    '  return pow(clamp(col / (col + vec3(0.85)) * 1.48, 0.0, 1.0), vec3(1.0 / 2.2));',
    '}',
    'void main() {',
    '  vec2 frag = vec2(vUv.x * uRes.x, (1.0 - vUv.y) * uRes.y);',
    '  vec4 acc = vec4(0.0);',
    '  for (int i = 0; i < 4; i++) {',
    '    vec4 rect = uRects[i];',
    '    if (rect.z <= 1.0) continue;',
    '    vec2 rel = (frag - rect.xy) / rect.z;',
    '    vec2 shRel = (rel - vec2(0.18, 0.28)) * vec2(0.84, 1.02);',
    '    float shR = length(shRel);',
    '    if (shR < 1.2) {',
    '      float shA = exp(-shR * shR * 3.4) * uShadows[i].a * rect.w;',
    '      vec3 shRgb = uShadows[i].rgb;',
    '      acc.rgb = mix(acc.rgb, shRgb, shA * (1.0 - acc.a));',
    '      acc.a = clamp(acc.a + shA * (1.0 - acc.a), 0.0, 1.0);',
    '    }',
    '    if (dot(rel, rel) > 1.35) continue;',
    '    mat3 rot = rotXYZ(uEulers[i]);',
    '    mat3 invRot = transpose(rot);',
    '    vec3 ro = vec3(rel.x * 0.95, -rel.y * 0.95, 2.35);',
    '    vec3 rd = normalize(vec3(rel.x * 0.16, -rel.y * 0.16, -1.0));',
    '    vec3 lro = invRot * ro;',
    '    vec3 lrd = invRot * rd;',
    '    float t = 1.0;',
    '    float hit = -1.0;',
    '    float matId = 0.0;',
    '    float minD = 9.0;',
    '    for (int s = 0; s < 42; s++) {',
    '      vec3 p = lro + lrd * t;',
    '      vec2 m = mapSculpture(i, p);',
    '      minD = min(minD, m.x);',
    '      if (m.x < 0.0022) { hit = t; matId = m.y; break; }',
    '      t += m.x;',
    '      if (t > 3.8) break;',
    '    }',
    '    if (hit > 0.0) {',
    '      vec3 lp = lro + lrd * hit;',
    '      vec3 ln = calcNormal(i, lp);',
    '      vec3 wn = normalize(rot * ln);',
    '      vec3 baseCol = (i == 2 && matId > 0.5) ? uComp : (i == 3 && matId > 0.5) ? mix(uBodies[i], vec3(1.0), 0.42) : uBodies[i];',
    '      vec3 rgb = shadeCeramic(wn, -rd, baseCol, matId);',
    '      float cov = rect.w * smoothstep(1.16, 1.02, length(rel));',
    '      acc = vec4(mix(acc.rgb, rgb, cov), max(acc.a, cov));',
    '    }',
    '  }',
    '  outColor = vec4(acc.rgb * acc.a, acc.a);',
    '}',
  ].join('\n');

  function compile(gl, type, src) {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function createPropsGlStage({ canvas, initialPreset, initialPolarity, onSculptureTap }) {
    if (!canvas) return null;
    let gl = null;
    try {
      gl = canvas.getContext?.('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    } catch {
      gl = null;
    }
    if (!gl) {
      return {
        setPreset() {},
        setReducedMotion() {},
        setSuspended() {},
        pulseAll() {},
        getStats: () => ({ webgl2: false, glError: 0, drawCount: 0 }),
        destroy() {},
      };
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VS);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return null;
    }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      return null;
    }

    const vao = gl.createVertexArray();
    const loc = {
      uRes: gl.getUniformLocation(prog, 'uRes'),
      uRects: gl.getUniformLocation(prog, 'uRects'),
      uEulers: gl.getUniformLocation(prog, 'uEulers'),
      uBodies: gl.getUniformLocation(prog, 'uBodies'),
      uShadows: gl.getUniformLocation(prog, 'uShadows'),
      uComp: gl.getUniformLocation(prog, 'uComp'),
      uKeyCol: gl.getUniformLocation(prog, 'uKeyCol'),
      uRimCol: gl.getUniformLocation(prog, 'uRimCol'),
      uHemiCol: gl.getUniformLocation(prog, 'uHemiCol'),
      uDark: gl.getUniformLocation(prog, 'uDark'),
    };

    let preset = PRESET_LIGHT[initialPreset] ? initialPreset : 'terracotta';
    let polarity = initialPolarity === 'light' ? 'light' : 'dark';
    let suspended = false;
    let reducedMotion = false;
    let destroyed = false;
    let rafId = 0;
    let timeSec = 0;
    let lastTs = 0;
    let drawCount = 0;
    let lastGlError = 0;
    let pointerNx = 0;
    let pointerNy = 0;
    let dragIdx = -1;
    let dragDist = 0;
    let lastPx = 0;
    let lastPy = 0;

    const bodies = SCULPTURES.map((spec) => ({
      spec,
      rx: spec.rest[0],
      ry: spec.rest[1],
      rz: spec.rest[2],
      vx: 0,
      vy: 0,
      bounce: 0,
      bounceVel: 0,
      cx: 0,
      cy: 0,
      r: spec.rPx,
    }));

    function computeLayout(cssW, cssH) {
      const narrow = cssW < 820;
      const scale = Math.min(1.06, Math.max(0.68, cssW / 1280));
      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        const s = b.spec;
        const floatY = reducedMotion ? 0 : Math.sin((timeSec / s.period) * Math.PI * 2 + s.phase) * 9.5;
        const driftX = reducedMotion ? 0 : Math.cos((timeSec / (s.period * 1.18)) * Math.PI * 2 + s.phase) * 3.5;
        b.cx = cssW * (narrow ? s.nx : s.ax) + driftX + pointerNx * (i < 2 ? 7 : -7);
        b.cy = cssH * (narrow ? s.ny : s.ay) + floatY + pointerNy * 5 - b.bounce * 16;
        b.r = s.rPx * (narrow ? 0.62 : scale) * (1 + b.bounce * 0.14);
      }
    }

    function hitTest(clientX, clientY) {
      const rect = canvas.getBoundingClientRect?.();
      if (!rect) return -1;
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      for (let i = bodies.length - 1; i >= 0; i -= 1) {
        const b = bodies[i];
        if (Math.hypot(x - b.cx, y - b.cy) <= b.r * 0.92) return i;
      }
      return -1;
    }

    function paintFrame(dt) {
      if (destroyed || !gl) return;
      const dpr = Math.min(root.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect?.();
      const cssW = Math.max(320, rect?.width || 1000);
      const cssH = Math.max(240, rect?.height || 700);
      const pw = Math.round(cssW * dpr);
      const ph = Math.round(cssH * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }

      const d = Math.min(0.05, Math.max(0.001, dt || 0.016));
      timeSec += reducedMotion ? d * 0.2 : d;

      for (let i = 0; i < bodies.length; i += 1) {
        const b = bodies[i];
        const s = b.spec;
        if (dragIdx !== i) {
          b.rx += b.vx * d;
          b.ry += b.vy * d;
          const damp = Math.exp(-3.6 * d);
          b.vx *= damp;
          b.vy *= damp;
          const idleTiltX = s.rest[0] + (reducedMotion ? 0 : Math.sin(timeSec * 0.8 + s.phase) * 0.08) + pointerNy * 0.14;
          const idleTiltY = s.rest[1] + (reducedMotion ? 0 : Math.cos(timeSec * 0.65 + s.phase) * 0.12) + pointerNx * 0.18;
          if (Math.abs(b.vx) < 0.25 && Math.abs(b.vy) < 0.25) {
            const pull = 1 - Math.exp(-2.2 * d);
            b.rx += (idleTiltX - b.rx) * pull;
            b.ry += (idleTiltY - b.ry) * pull;
          }
        }
        b.bounceVel += (-140 * b.bounce - 13 * b.bounceVel) * d;
        b.bounce += b.bounceVel * d;
      }

      computeLayout(cssW, cssH);

      const light = PRESET_LIGHT[preset] || PRESET_LIGHT.terracotta;
      const darkStudio = polarity === 'dark' || preset === 'deep_night';
      const darkFactor = darkStudio ? 1.0 : 0.0;
      const keyCol = darkStudio && preset !== 'deep_night' ? [0.92, 0.94, 0.98] : light.key;
      const hemiCol = darkStudio && preset !== 'deep_night' ? [0.22, 0.24, 0.34] : light.hemi;
      const rectArr = new Float32Array(16);
      const eulerArr = new Float32Array(12);
      const bodyArr = new Float32Array(12);
      const shadowArr = new Float32Array(16);

      for (let i = 0; i < 4; i += 1) {
        const b = bodies[i];
        rectArr[i * 4] = b.cx * dpr;
        rectArr[i * 4 + 1] = b.cy * dpr;
        rectArr[i * 4 + 2] = b.r * dpr;
        rectArr[i * 4 + 3] = 1.0;
        eulerArr[i * 3] = b.rx;
        eulerArr[i * 3 + 1] = b.ry;
        eulerArr[i * 3 + 2] = b.rz;
        bodyArr[i * 3] = light.body[i][0];
        bodyArr[i * 3 + 1] = light.body[i][1];
        bodyArr[i * 3 + 2] = light.body[i][2];
        shadowArr[i * 4] = darkStudio && preset !== 'deep_night' ? 0.03 : light.shadow[i][0];
        shadowArr[i * 4 + 1] = darkStudio && preset !== 'deep_night' ? 0.03 : light.shadow[i][1];
        shadowArr[i * 4 + 2] = darkStudio && preset !== 'deep_night' ? 0.06 : light.shadow[i][2];
        shadowArr[i * 4 + 3] = darkStudio && preset !== 'deep_night' ? 0.42 : light.shadow[i][3];
      }

      gl.viewport(0, 0, pw, ph);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(loc.uRes, pw, ph);
      gl.uniform4fv(loc.uRects, rectArr);
      gl.uniform3fv(loc.uEulers, eulerArr);
      gl.uniform3fv(loc.uBodies, bodyArr);
      gl.uniform4fv(loc.uShadows, shadowArr);
      gl.uniform3fv(loc.uComp, light.comp);
      gl.uniform3fv(loc.uKeyCol, keyCol);
      gl.uniform3fv(loc.uRimCol, light.rim);
      gl.uniform3fv(loc.uHemiCol, hemiCol);
      gl.uniform1f(loc.uDark, darkFactor);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const err = gl.getError();
      if (err) lastGlError = err;
      drawCount += 1;
    }

    function loop(ts) {
      if (destroyed || suspended) {
        rafId = 0;
        return;
      }
      const dt = lastTs ? (ts - lastTs) * 0.001 : 0.016;
      lastTs = ts;
      paintFrame(dt);
      if (typeof root.requestAnimationFrame === 'function') {
        rafId = root.requestAnimationFrame(loop);
      }
    }

    function start() {
      if (destroyed || suspended || rafId) return;
      lastTs = 0;
      if (typeof root.requestAnimationFrame === 'function') {
        rafId = root.requestAnimationFrame(loop);
      }
    }

    function onPointerMove(event) {
      if (destroyed) return;
      const rect = canvas.getBoundingClientRect?.();
      if (rect && rect.width > 0) {
        pointerNx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        pointerNy = ((event.clientY - rect.top) / rect.height) * 2 - 1;
      }
      if (dragIdx >= 0) {
        const dx = event.clientX - lastPx;
        const dy = event.clientY - lastPy;
        lastPx = event.clientX;
        lastPy = event.clientY;
        dragDist += Math.hypot(dx, dy);
        const b = bodies[dragIdx];
        b.ry += dx * 0.018;
        b.rx += dy * 0.018;
        b.vy = dx * 0.36;
        b.vx = dy * 0.36;
      } else {
        const hit = hitTest(event.clientX, event.clientY);
        canvas.style.cursor = hit >= 0 ? 'grab' : 'default';
      }
    }

    function onPointerDown(event) {
      if (destroyed || event.button !== 0) return;
      const hit = hitTest(event.clientX, event.clientY);
      if (hit < 0) return;
      dragIdx = hit;
      dragDist = 0;
      lastPx = event.clientX;
      lastPy = event.clientY;
      canvas.style.cursor = 'grabbing';
      try { canvas.setPointerCapture?.(event.pointerId); } catch {}
    }

    function onPointerUp(event) {
      if (dragIdx < 0) return;
      const idx = dragIdx;
      dragIdx = -1;
      canvas.style.cursor = 'default';
      try { canvas.releasePointerCapture?.(event.pointerId); } catch {}
      if (dragDist < 7) {
        const b = bodies[idx];
        b.bounceVel += 4.6;
        b.vy += 8.4;
        b.vx -= 2.2;
        if (typeof onSculptureTap === 'function') onSculptureTap(b.spec.id);
      }
    }

    canvas.addEventListener?.('pointerdown', onPointerDown);
    root.addEventListener?.('pointermove', onPointerMove, { passive: true });
    root.addEventListener?.('pointerup', onPointerUp, { passive: true });

    paintFrame(0.016);
    start();

    return {
      setPreset(nextPreset, nextPolarity) {
        if (PRESET_LIGHT[nextPreset]) preset = nextPreset;
        if (nextPolarity === 'light' || nextPolarity === 'dark') polarity = nextPolarity;
      },
      pulseAll() {
        for (let i = 0; i < bodies.length; i += 1) {
          bodies[i].bounceVel += 2.6 + i * 0.4;
          bodies[i].vy += (i % 2 === 0 ? 4.2 : -4.2);
        }
      },
      setReducedMotion(flag) {
        reducedMotion = Boolean(flag);
      },
      setSuspended(flag) {
        const next = Boolean(flag);
        if (next === suspended) return;
        suspended = next;
        if (suspended) {
          if (rafId) {
            root.cancelAnimationFrame?.(rafId);
            rafId = 0;
          }
        } else {
          start();
        }
      },
      getStats() {
        return { webgl2: true, glError: lastGlError, drawCount, suspended, preset };
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (rafId) {
          root.cancelAnimationFrame?.(rafId);
          rafId = 0;
        }
        canvas.removeEventListener?.('pointerdown', onPointerDown);
        root.removeEventListener?.('pointermove', onPointerMove);
        root.removeEventListener?.('pointerup', onPointerUp);
        if (gl) {
          try {
            gl.deleteVertexArray(vao);
            gl.deleteProgram(prog);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
          } catch {}
        }
        gl = null;
      },
    };
  }

  mods.homePropsGl = { createPropsGlStage };
})(typeof window !== 'undefined' ? window : globalThis);
