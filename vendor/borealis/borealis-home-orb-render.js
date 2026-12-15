(function (root) {
  'use strict';
  if (!root) return;
  const mods = root.__agPrismBorealisModules || (root.__agPrismBorealisModules = {});
  if (mods.homeOrbRender) return;

  function parseHexVec3(hex) {
    const clean = String(hex || '#f6efe7').replace(/^#/, '');
    if (clean.length < 6) return [0.965, 0.937, 0.906];
    return [
      (parseInt(clean.slice(0, 2), 16) || 0) / 255,
      (parseInt(clean.slice(2, 4), 16) || 0) / 255,
      (parseInt(clean.slice(4, 6), 16) || 0) / 255,
    ];
  }

  function compileShader(gl, type, src) {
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

  function createProgram(gl, vsSrc, fsSrc) {
    const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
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
    return prog;
  }

  function createPlaceholderTex(gl, r, g, b) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([r, g, b, 255]));
    return tex;
  }

  function loadImageFromBridge(relPath) {
    const bridge = root.__agPrismBorealisAssetBridge;
    if (!bridge || typeof bridge.loadAssetObjectUrl !== 'function') {
      return Promise.reject(new Error('no_asset_bridge'));
    }
    return bridge.loadAssetObjectUrl(relPath, 'borealis').then((url) => new Promise((resolve, reject) => {
      const ImgCtor = root.Image;
      if (typeof ImgCtor !== 'function') {
        reject(new Error('no_image_ctor'));
        return;
      }
      const img = new ImgCtor();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('image_decode_failed'));
      img.src = url;
    }));
  }

  function createHomeOrbHost({ wrapEl, orbCanvas, whipCanvas, initialBgHex, onSkinChange }) {
    const shaders = mods.homeOrbShaders;
    const simMod = mods.homeOrbSim;
    if (!shaders || !simMod || !orbCanvas) return null;

    const sim = simMod.createOrbSim();
    let bgVec = parseHexVec3(initialBgHex);
    let suspended = false;
    let reducedMotion = false;
    let destroyed = false;
    let rafId = 0;
    let lastTs = 0;
    let drawCount = 0;
    let lastGlError = 0;
    let pileLoaded = false;
    let normalLoaded = false;
    let pileDims = [0, 0];
    let normalDims = [0, 0];

    let gl = null;
    let prog = null;
    let vao = null;
    let loc = null;
    let pileTex = null;
    let normalTex = null;
    let c2d = null;
    let whipCtx = null;

    try {
      gl = orbCanvas.getContext?.('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true });
    } catch {
      gl = null;
    }

    if (gl) {
      prog = createProgram(gl, shaders.VS_SOURCE, shaders.FS_SOURCE);
      if (prog) {
        vao = gl.createVertexArray();
        pileTex = createPlaceholderTex(gl, 128, 128, 128);
        normalTex = createPlaceholderTex(gl, 128, 128, 255);
        loc = {
          uTime: gl.getUniformLocation(prog, 'uTime'),
          uQuat: gl.getUniformLocation(prog, 'uQuat'),
          uScaleXYZ: gl.getUniformLocation(prog, 'uScaleXYZ'),
          uBg: gl.getUniformLocation(prog, 'uBg'),
          uEyeGaze: gl.getUniformLocation(prog, 'uEyeGaze'),
          uBlink: gl.getUniformLocation(prog, 'uBlink'),
          uSkinFrom: gl.getUniformLocation(prog, 'uSkinFrom'),
          uSkinTo: gl.getUniformLocation(prog, 'uSkinTo'),
          uSkinProg: gl.getUniformLocation(prog, 'uSkinProg'),
          uHit: gl.getUniformLocation(prog, 'uHit'),
          uHas2k: gl.getUniformLocation(prog, 'uHas2k'),
          uPileMap: gl.getUniformLocation(prog, 'uPileMap'),
          uNormalMap: gl.getUniformLocation(prog, 'uNormalMap'),
        };
      } else {
        gl = null;
      }
    }

    if (!gl) {
      try { c2d = orbCanvas.getContext?.('2d'); } catch { c2d = null; }
    }
    try { whipCtx = whipCanvas?.getContext?.('2d') || null; } catch { whipCtx = null; }

    function uploadTexture(tex, img) {
      if (!gl || !tex || destroyed) return;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      const err = gl.getError();
      if (err) lastGlError = err;
    }

    function load2kVelvetMaps() {
      if (!gl) return;
      loadImageFromBridge('velvet_micro_pile_2k.webp').then((img) => {
        if (destroyed || !gl) return;
        uploadTexture(pileTex, img);
        pileLoaded = true;
        pileDims = [img.naturalWidth || img.width || 0, img.naturalHeight || img.height || 0];
      }).catch(() => {});

      loadImageFromBridge('velvet_micro_normal_2k.webp').then((img) => {
        if (destroyed || !gl) return;
        uploadTexture(normalTex, img);
        normalLoaded = true;
        normalDims = [img.naturalWidth || img.width || 0, img.naturalHeight || img.height || 0];
      }).catch(() => {});
    }

    function resizeCanvases() {
      const dpr = Math.min(root.devicePixelRatio || 1, 2);
      const orbRect = orbCanvas.getBoundingClientRect?.();
      const ow = Math.max(96, Math.round((orbRect?.width || 210) * dpr));
      const oh = Math.max(96, Math.round((orbRect?.height || 210) * dpr));
      if (orbCanvas.width !== ow || orbCanvas.height !== oh) {
        orbCanvas.width = ow;
        orbCanvas.height = oh;
      }
      if (whipCanvas) {
        const wRect = whipCanvas.getBoundingClientRect?.();
        const ww = Math.max(140, Math.round((wRect?.width || 300) * dpr));
        const wh = Math.max(140, Math.round((wRect?.height || 300) * dpr));
        if (whipCanvas.width !== ww || whipCanvas.height !== wh) {
          whipCanvas.width = ww;
          whipCanvas.height = wh;
        }
      }
    }

    function renderFallback2D(snap) {
      if (!c2d) return;
      const w = orbCanvas.width;
      const h = orbCanvas.height;
      const r = Math.min(w, h) * 0.39;
      c2d.clearRect(0, 0, w, h);
      const grad = c2d.createRadialGradient(w * 0.42, h * 0.36, r * 0.1, w * 0.5, h * 0.5, r);
      grad.addColorStop(0, '#c2b6ff');
      grad.addColorStop(0.55, '#4c6ef5');
      grad.addColorStop(1, '#1a2768');
      c2d.beginPath();
      c2d.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2);
      c2d.fillStyle = grad;
      c2d.fill();
      c2d.fillStyle = '#ffffff';
      const ey = h * 0.49 + snap.gaze[1] * r * 0.1;
      const ex = w * 0.5 + snap.gaze[0] * r * 0.14;
      const eh = Math.max(2, r * 0.22 * (1 - snap.blink * 0.88));
      c2d.beginPath();
      c2d.ellipse(ex - r * 0.16, ey, r * 0.055, eh * 0.5, 0, 0, Math.PI * 2);
      c2d.ellipse(ex + r * 0.16, ey, r * 0.055, eh * 0.5, 0, 0, Math.PI * 2);
      c2d.fill();
    }

    function paintFrame(dt) {
      if (destroyed) return;
      resizeCanvases();
      const snap = sim.step(dt, reducedMotion);

      if (gl && prog) {
        gl.viewport(0, 0, orbCanvas.width, orbCanvas.height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, pileTex);
        gl.uniform1i(loc.uPileMap, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, normalTex);
        gl.uniform1i(loc.uNormalMap, 1);

        gl.uniform1f(loc.uTime, snap.time);
        gl.uniform4f(loc.uQuat, snap.quat[0], snap.quat[1], snap.quat[2], snap.quat[3]);
        gl.uniform3f(loc.uScaleXYZ, snap.scaleXYZ[0], snap.scaleXYZ[1], snap.scaleXYZ[2]);
        gl.uniform3f(loc.uBg, bgVec[0], bgVec[1], bgVec[2]);
        gl.uniform2f(loc.uEyeGaze, snap.gaze[0], snap.gaze[1]);
        gl.uniform1f(loc.uBlink, snap.blink);
        gl.uniform1i(loc.uSkinFrom, snap.skinFromIdx);
        gl.uniform1i(loc.uSkinTo, snap.skinToIdx);
        gl.uniform1f(loc.uSkinProg, snap.skinProg);
        gl.uniform4f(loc.uHit, snap.hit[0], snap.hit[1], snap.hit[2], snap.hit[3]);
        gl.uniform1f(loc.uHas2k, pileLoaded && normalLoaded ? 1.0 : 0.0);

        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const err = gl.getError();
        if (err) lastGlError = err;
      } else {
        renderFallback2D(snap);
      }

      if (whipCtx && whipCanvas) {
        const skinSpec = shaders.SKINS[snap.skinId] || shaders.SKINS.classic;
        sim.drawWhips(whipCtx, whipCanvas.width, whipCanvas.height, skinSpec.whipTint);
      }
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

    let dragging = false;
    let movedDist = 0;
    let lastPx = 0;
    let lastPy = 0;

    function onPointerDown(event) {
      if (destroyed || event.button !== 0) return;
      dragging = true;
      movedDist = 0;
      lastPx = event.clientX;
      lastPy = event.clientY;
      sim.beginDrag();
      try { wrapEl?.setPointerCapture?.(event.pointerId); } catch {}
    }

    function onPointerMove(event) {
      if (destroyed) return;
      const rect = wrapEl?.getBoundingClientRect?.();
      if (rect && rect.width > 0) {
        const cx = rect.left + rect.width * 0.5;
        const cy = rect.top + rect.height * 0.5;
        sim.setPointerLook((event.clientX - cx) / 260, -(event.clientY - cy) / 220);
      }
      if (!dragging) return;
      const dx = event.clientX - lastPx;
      const dy = event.clientY - lastPy;
      lastPx = event.clientX;
      lastPy = event.clientY;
      movedDist += Math.hypot(dx, dy);
      sim.dragDelta(dx, dy, rect ? rect.width * 0.5 : 85);
    }

    function onPointerUp(event) {
      if (!dragging) return;
      dragging = false;
      sim.endDrag();
      try { wrapEl?.releasePointerCapture?.(event.pointerId); } catch {}
      if (movedDist < 7 && wrapEl) {
        const rect = wrapEl.getBoundingClientRect();
        const nx = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
        const ny = -(((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);
        sim.poke(nx, ny);
      }
    }

    function onContextLost(event) {
      event.preventDefault?.();
    }

    wrapEl?.addEventListener?.('pointerdown', onPointerDown);
    root.addEventListener?.('pointermove', onPointerMove, { passive: true });
    root.addEventListener?.('pointerup', onPointerUp, { passive: true });
    orbCanvas.addEventListener?.('webglcontextlost', onContextLost);

    load2kVelvetMaps();
    paintFrame(0.016);
    start();

    return {
      setBgHex(hex) {
        bgVec = parseHexVec3(hex);
      },
      setSkin(id, opts) {
        const ok = sim.setSkin(id, opts);
        if (ok && typeof onSkinChange === 'function') onSkinChange(id);
        return ok;
      },
      getSkinId() {
        return sim.getSkinId();
      },
      poke(nx = 0.2, ny = 0.2) {
        sim.poke(nx, ny);
      },
      dragBy(dx, dy) {
        sim.beginDrag();
        sim.dragDelta(dx, dy, 85);
        sim.endDrag();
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
        return {
          webgl2: Boolean(gl),
          glError: lastGlError,
          drawCount,
          suspended,
          skinId: sim.getSkinId(),
          velvet2kLoaded: Boolean(pileLoaded && normalLoaded),
          pileLoaded,
          normalLoaded,
          pileDims,
          normalDims,
        };
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        if (rafId) {
          root.cancelAnimationFrame?.(rafId);
          rafId = 0;
        }
        wrapEl?.removeEventListener?.('pointerdown', onPointerDown);
        root.removeEventListener?.('pointermove', onPointerMove);
        root.removeEventListener?.('pointerup', onPointerUp);
        orbCanvas.removeEventListener?.('webglcontextlost', onContextLost);
        if (gl) {
          try {
            if (pileTex) gl.deleteTexture(pileTex);
            if (normalTex) gl.deleteTexture(normalTex);
            if (vao) gl.deleteVertexArray(vao);
            if (prog) gl.deleteProgram(prog);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
          } catch {}
        }
        gl = null;
        prog = null;
        vao = null;
        pileTex = null;
        normalTex = null;
      },
    };
  }

  mods.homeOrbRender = { createHomeOrbHost };
})(typeof window !== 'undefined' ? window : globalThis);
