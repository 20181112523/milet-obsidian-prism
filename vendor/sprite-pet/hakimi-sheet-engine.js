// Ch31 companion: Hakimi 360x240 sprite-sheet Canvas + Web Worker ImageBitmap + WebAudio SFX engine
// Lean memory: MAX_LRU_SHEETS=1 (~16.6 MB active, freed to ~0.3 MB in rest/sleep), 0 rAF when resting/hidden.
(function (root) {
  'use strict';
  if (!root) return;

  const MAX_LRU_SHEETS = 1;
  const MAX_CACHED_BLOBS = 3;
  const HAKIMI_SIZES = Object.freeze({
    sm: Object.freeze({ w: 168, h: 112 }),
    md: Object.freeze({ w: 228, h: 152 }),
    lg: Object.freeze({ w: 300, h: 200 }),
    xl: Object.freeze({ w: 420, h: 280 }),
  });
  const HAKIMI_STATE_MAP = Object.freeze({
    idle: 'idle', 'idle-2': 'idle', 'idle-3': 'idle',
    pat: 'click_happy', happy: 'click_happy', proud: 'work_success',
    forgiven: 'click_shy', coaxed: 'click_shy', surprised: 'click_wave',
    greet_morning: 'click_wave', greet_noon: 'click_wave', greet_afternoon: 'click_wave',
    greet_evening: 'click_wave', greet_night: 'click_wave', greet_dawn: 'click_wave',
    float: 'drag', drag: 'drag',
    dizzy: 'click_tsundere', annoyed: 'click_tsundere', puffed: 'click_tsundere', redhot: 'click_tsundere',
    thinking: 'work_think', writing: 'work_tool', reading: 'work_think', running: 'work_tool', searching: 'work_wait', delegating: 'work_wait',
    oops: 'work_error', tired: 'drowsy', reset: 'eat_token', eat_token: 'eat_token',
    sleeping: 'sleep', sleep: 'sleep', drowsy: 'drowsy', rest: 'rest',
    stretch: 'click_wave', yawn: 'drowsy', drink: 'eat_token', hum: 'idle', drawing: 'work_tool',
  });
  const HAKIMI_IDLE_ACTIONS = Object.freeze(['move_step', 'move_run', 'move_crab', 'eat_token', 'click_wave']);
  const HAKIMI_WORK_CLIPS = Object.freeze(['work_think', 'work_tool', 'work_wait']);

  function createHakimiSheetEngine({ window: win, document: doc, canvas, assetUrl, sheetManifest, getAudioEnabled }) {
    const W = win || (typeof window !== 'undefined' ? window : root);
    const D = doc || (typeof document !== 'undefined' ? document : null);
    const ctx = canvas?.getContext?.('2d');
    if (!ctx || !sheetManifest) return null;

    const cols = Number(sheetManifest.cols) || 8;
    const rows = Number(sheetManifest.rows) || 6;
    const framesPerSheet = Number(sheetManifest.framesPerSheet) || cols * rows;
    const totalFrames = Number(sheetManifest.frames) || framesPerSheet * 2;
    const frameW = Number(sheetManifest.frameW) || 360;
    const frameH = Number(sheetManifest.frameH) || 240;
    const clips = sheetManifest.clips && typeof sheetManifest.clips === 'object' ? sheetManifest.clips : {};

    let destroyed = false;
    let rafId = 0;
    let mode = 'rest'; // 'rest' | 'drowsy' | 'sleep' | 'clip'
    let activeClip = '';
    let activeLoop = true;
    let flipX = false;
    let clipStartTs = 0;
    let lastDrawnKey = '';
    let worker = null;
    let workerUrl = '';
    let nextDecodeId = 0;
    const pendingDecodes = new Map();
    const sheetBitmaps = new Map(); // key -> { bitmap, lastUsed }
    const sheetBlobs = new Map(); // key -> Blob
    const sheetInflight = new Map(); // key -> Promise
    const staticBitmaps = new Map(); // 'rest.png' | 'drowsy.png' | 'sleep.png' -> ImageBitmap | HTMLImageElement

    // Off-thread Web Worker decoder (0ms main-thread stall)
    if (typeof W.Worker === 'function' && typeof W.Blob === 'function' && typeof W.URL?.createObjectURL === 'function' && typeof W.createImageBitmap === 'function') {
      try {
        const src = 'self.onmessage=async(e)=>{const{id,blob}=e.data;try{const bmp=await createImageBitmap(blob);self.postMessage({id,bmp},[bmp]);}catch{self.postMessage({id,bmp:null});}};';
        workerUrl = W.URL.createObjectURL(new W.Blob([src], { type: 'application/javascript' }));
        worker = new W.Worker(workerUrl);
        worker.onmessage = (ev) => {
          const { id, bmp } = ev.data || {};
          const fn = pendingDecodes.get(id);
          if (!fn) { try { bmp?.close?.(); } catch {} return; }
          pendingDecodes.delete(id);
          fn(bmp || null);
        };
        worker.onerror = () => {
          try { worker?.terminate?.(); } catch {}
          worker = null;
        };
      } catch {
        worker = null;
      }
    }

    function decodeBlob(blob) {
      if (destroyed || !blob) return Promise.resolve(null);
      if (worker) {
        return new Promise((resolve) => {
          const id = ++nextDecodeId;
          pendingDecodes.set(id, resolve);
          try {
            worker.postMessage({ id, blob });
          } catch {
            pendingDecodes.delete(id);
            resolve(null);
          }
        });
      }
      if (typeof W.createImageBitmap === 'function') {
        return W.createImageBitmap(blob).catch(() => null);
      }
      return Promise.resolve(null);
    }

    function evictBitmaps(keepKey = '') {
      if (sheetBitmaps.size <= MAX_LRU_SHEETS) return;
      const entries = Array.from(sheetBitmaps.entries())
        .filter(([k]) => k !== keepKey)
        .sort((a, b) => a[1].lastUsed - b[1].lastUsed);
      while (sheetBitmaps.size > MAX_LRU_SHEETS && entries.length > 0) {
        const [k, rec] = entries.shift();
        sheetBitmaps.delete(k);
        try { rec.bitmap?.close?.(); } catch {}
      }
    }

    function freeAllSheetBitmaps() {
      for (const [, rec] of sheetBitmaps.entries()) {
        try { rec.bitmap?.close?.(); } catch {}
      }
      sheetBitmaps.clear();
    }

    function cacheBlob(key, blob) {
      sheetBlobs.delete(key);
      sheetBlobs.set(key, blob);
      while (sheetBlobs.size > MAX_CACHED_BLOBS) {
        const oldest = sheetBlobs.keys().next().value;
        sheetBlobs.delete(oldest);
      }
    }

    function loadStatic(fileName) {
      if (!fileName || staticBitmaps.has(fileName)) return Promise.resolve(staticBitmaps.get(fileName) || null);
      const url = assetUrl(`sheets/${fileName}`);
      if (!url) return Promise.resolve(null);
      return fetch(url)
        .then((r) => (r.ok ? r.blob() : null))
        .then((b) => decodeBlob(b))
        .then((bmp) => {
          if (destroyed) { try { bmp?.close?.(); } catch {} return null; }
          if (bmp) staticBitmaps.set(fileName, bmp);
          return bmp;
        })
        .catch(() => null);
    }

    function ensureSheet(clipName, sheetIdx) {
      const meta = clips[clipName];
      const fileName = meta?.files?.[sheetIdx];
      if (!fileName) return Promise.resolve(null);
      const key = `${clipName}:${sheetIdx}`;
      const hit = sheetBitmaps.get(key);
      if (hit) {
        hit.lastUsed = Date.now();
        return Promise.resolve(hit.bitmap);
      }
      if (sheetInflight.has(key)) return sheetInflight.get(key);
      const cachedBlob = sheetBlobs.get(key);
      const blobP = cachedBlob
        ? Promise.resolve(cachedBlob)
        : fetch(assetUrl(`sheets/${fileName}`))
            .then((r) => (r.ok ? r.blob() : null))
            .then((b) => { if (b && !destroyed) cacheBlob(key, b); return b; })
            .catch(() => null);
      const p = blobP
        .then((b) => decodeBlob(b))
        .then((bmp) => {
          sheetInflight.delete(key);
          if (destroyed || !bmp) { try { bmp?.close?.(); } catch {} return null; }
          sheetBitmaps.set(key, { bitmap: bmp, lastUsed: Date.now() });
          evictBitmaps(key);
          return bmp;
        });
      sheetInflight.set(key, p);
      return p;
    }

    function resizeCanvas(cssW, cssH) {
      const dpr = Math.min(2, Number(W.devicePixelRatio) || 1);
      const pw = Math.max(1, Math.round(cssW * dpr));
      const ph = Math.max(1, Math.round(cssH * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        lastDrawnKey = '';
      }
    }

    function drawSource(src, sx, sy, sw, sh, drawKey) {
      if (!src || destroyed) return;
      if (drawKey && drawKey === lastDrawnKey) return;
      lastDrawnKey = drawKey || '';
      const cw = canvas.width;
      const ch = canvas.height;
      ctx.save();
      ctx.clearRect(0, 0, cw, ch);
      if (flipX) {
        ctx.translate(cw, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(src, sx, sy, sw, sh, 0, 0, cw, ch);
      ctx.restore();
    }

    function drawStatic(kind) {
      const fileName = kind === 'sleep' ? (sheetManifest.sleepFile || 'sleep.png')
        : kind === 'drowsy' ? (sheetManifest.drowsyFile || 'drowsy.png')
        : (sheetManifest.restFile || 'rest.png');
      const cached = staticBitmaps.get(fileName);
      if (cached) {
        drawSource(cached, 0, 0, cached.width || frameW, cached.height || frameH, `static:${fileName}:${flipX ? 1 : 0}`);
      } else {
        void loadStatic(fileName).then((bmp) => {
          if (!destroyed && mode === kind && bmp) {
            drawSource(bmp, 0, 0, bmp.width || frameW, bmp.height || frameH, `static:${fileName}:${flipX ? 1 : 0}`);
          }
        });
      }
    }

    function stopLoop() {
      if (rafId) {
        try { W.cancelAnimationFrame?.(rafId); } catch {}
        rafId = 0;
      }
    }

    function tick(ts) {
      rafId = 0;
      if (destroyed || mode !== 'clip') return;
      if (D?.hidden) {
        rafId = W.requestAnimationFrame?.(tick) || 0;
        return;
      }
      const meta = clips[activeClip];
      if (!meta || !Array.isArray(meta.files) || meta.files.length === 0) {
        setStatic('rest');
        return;
      }
      const fps = Number(meta.fps) || 12;
      const clipTotal = Math.min(totalFrames, meta.files.length * framesPerSheet);
      const elapsedSec = Math.max(0, (ts - clipStartTs) / 1000);
      const rawIdx = Math.floor(elapsedSec * fps);
      const frameIdx = activeLoop ? (rawIdx % clipTotal) : Math.min(clipTotal - 1, rawIdx);
      const sheetIdx = Math.min(meta.files.length - 1, Math.floor(frameIdx / framesPerSheet));
      const localIdx = frameIdx % framesPerSheet;
      const key = `${activeClip}:${sheetIdx}`;
      const hit = sheetBitmaps.get(key);
      if (hit?.bitmap) {
        hit.lastUsed = Date.now();
        const col = localIdx % cols;
        const row = Math.floor(localIdx / cols);
        drawSource(hit.bitmap, col * frameW, row * frameH, frameW, frameH, `${key}:${localIdx}:${flipX ? 1 : 0}`);
        // Prefetch next sheet when 70% through current sheet
        if (meta.files.length > 1 && localIdx >= Math.floor(framesPerSheet * 0.7)) {
          const nextSheetIdx = (sheetIdx + 1) % meta.files.length;
          if (!sheetBitmaps.has(`${activeClip}:${nextSheetIdx}`) && !sheetInflight.has(`${activeClip}:${nextSheetIdx}`)) {
            void ensureSheet(activeClip, nextSheetIdx);
          }
        }
      } else {
        void ensureSheet(activeClip, sheetIdx);
      }
      rafId = W.requestAnimationFrame?.(tick) || 0;
    }

    function setStatic(kind) {
      stopLoop();
      mode = kind === 'sleep' ? 'sleep' : kind === 'drowsy' ? 'drowsy' : 'rest';
      activeClip = '';
      freeAllSheetBitmaps();
      drawStatic(mode);
    }

    function playClip(clipName, { loop = true } = {}) {
      if (destroyed) return;
      if (!clips[clipName]) {
        setStatic('rest');
        return;
      }
      mode = 'clip';
      if (activeClip !== clipName) {
        activeClip = clipName;
        clipStartTs = typeof W.performance?.now === 'function' ? W.performance.now() : Date.now();
      }
      activeLoop = loop !== false;
      void ensureSheet(clipName, 0);
      if (!rafId && typeof W.requestAnimationFrame === 'function') {
        rafId = W.requestAnimationFrame(tick);
      }
    }

    function setFlipX(v) {
      const next = Boolean(v);
      if (next !== flipX) {
        flipX = next;
        lastDrawnKey = '';
        if (mode !== 'clip') drawStatic(mode);
      }
    }

    // Lightweight WebAudio SFX player (7 WAV files, lazy-decoded, gated by spritePetAudio)
    let audioCtx = null;
    const soundBuffers = new Map();
    function playSound(name) {
      if (destroyed || !name || (typeof getAudioEnabled === 'function' && !getAudioEnabled())) return;
      const AC = W.AudioContext || W.webkitAudioContext;
      if (typeof AC !== 'function') return;
      try {
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') void audioCtx.resume().catch(() => {});
      } catch {
        return;
      }
      const playBuf = (buf) => {
        if (destroyed || !audioCtx || !buf) return;
        try {
          const src = audioCtx.createBufferSource();
          const gain = audioCtx.createGain();
          gain.gain.value = 0.65;
          src.buffer = buf;
          src.connect(gain);
          gain.connect(audioCtx.destination);
          src.start(0);
        } catch {}
      };
      if (soundBuffers.has(name)) {
        playBuf(soundBuffers.get(name));
        return;
      }
      const url = assetUrl(`sounds/${name}.wav`);
      if (!url) return;
      fetch(url)
        .then((r) => (r.ok ? r.arrayBuffer() : null))
        .then((ab) => (ab && audioCtx && !destroyed ? audioCtx.decodeAudioData(ab) : null))
        .then((buf) => {
          if (buf && !destroyed) {
            soundBuffers.set(name, buf);
            playBuf(buf);
          }
        })
        .catch(() => {});
    }

    // Preload static rest/drowsy/sleep frames (tiny ~15-30 KB each)
    void loadStatic(sheetManifest.restFile || 'rest.png').then(() => {
      if (!destroyed && mode === 'rest') drawStatic('rest');
    });
    void loadStatic(sheetManifest.drowsyFile || 'drowsy.png');
    void loadStatic(sheetManifest.sleepFile || 'sleep.png');

    return {
      resize: resizeCanvas,
      playClip,
      setStatic,
      setFlipX,
      playSound,
      hasClip: (name) => Boolean(clips[name]),
      getMode: () => mode,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        stopLoop();
        freeAllSheetBitmaps();
        sheetBlobs.clear();
        sheetInflight.clear();
        for (const [, bmp] of staticBitmaps.entries()) {
          try { bmp?.close?.(); } catch {}
        }
        staticBitmaps.clear();
        pendingDecodes.clear();
        if (worker) {
          try { worker.terminate(); } catch {}
          worker = null;
        }
        if (workerUrl) {
          try { W.URL?.revokeObjectURL?.(workerUrl); } catch {}
          workerUrl = '';
        }
        if (audioCtx) {
          try { void audioCtx.close?.(); } catch {}
          audioCtx = null;
        }
        soundBuffers.clear();
      },
    };
  }

  function resolveHakimiClick(rect, ev) {
    const relY = rect && rect.height > 0 && ev ? (ev.clientY - rect.top) / rect.height : 0.35;
    const relX = rect && rect.width > 0 && ev ? (ev.clientX - rect.left) / rect.width : 0.5;
    if (relY < 0.38) return { state: 'click_happy', sound: 'nya' };
    if (relY > 0.66) return { state: 'click_tickle', sound: 'nya' };
    if (relX < 0.34 || relX > 0.66) return { state: 'click_shy', sound: 'palm' };
    return { state: Math.random() < 0.3 ? 'click_tsundere' : 'click_wave', sound: 'nya' };
  }

  function resolveHakimiState(wanted, availableStates) {
    if (wanted === 'rest' || wanted === 'drowsy' || wanted === 'sleep') return wanted;
    if (availableStates.has(wanted)) return wanted;
    const mapped = HAKIMI_STATE_MAP[wanted];
    if (mapped && (mapped === 'rest' || mapped === 'drowsy' || mapped === 'sleep' || availableStates.has(mapped))) return mapped;
    return availableStates.has('idle') ? 'idle' : 'rest';
  }

  function startHakimiStrollLoop({ W, D, clipName, durationMs, getPosX, setPosX, getW, getCurrentState, isStopped, sheetEngine, setState, applyTransform }) {
    const vw = Math.max(320, Number(W.innerWidth) || 1280);
    const w = getW();
    const x0 = getPosX();
    let dir = x0 > vw * 0.65 ? -1 : x0 < vw * 0.35 ? 1 : (Math.random() < 0.5 ? -1 : 1);
    const speed = clipName === 'move_run' ? 2.4 : clipName === 'move_crab' ? 1.5 : 1.1;
    sheetEngine?.setFlipX?.(dir < 0);
    setState(clipName, { durationMs: durationMs || 4600, showLine: true });
    const id = setInterval(() => {
      if (isStopped() || D.hidden || getCurrentState() !== clipName) {
        clearInterval(id);
        return;
      }
      const nextX = getPosX() + dir * speed * 3;
      if (nextX <= 12) { dir = 1; sheetEngine?.setFlipX?.(false); }
      else if (nextX >= vw - w - 12) { dir = -1; sheetEngine?.setFlipX?.(true); }
      else setPosX(nextX);
      applyTransform();
    }, 48);
    return id;
  }

  function pickPetMenuText(lang, petId) {
    const isHakimi = petId === 'hakimi' || petId === 'hakimi-hd';
    const name = isHakimi ? 'Hakimi' : 'Gemini';
    if (typeof lang === 'string' && lang.toLowerCase().startsWith('zh')) {
      const zhName = isHakimi ? '哈基米' : 'Gemini';
      return { chat: `和${zhName}聊天`, chatPh: `对${zhName}说点什么… (回车发送)`, chatNeedAi: `请先在右侧「桌宠 → ${zhName}」开启 AI 对话喵～`, chatNoProfile: '请先在「AI」页签添加模型账号喵～', chatBusy: '正在想怎么回你喵…', pat: '摸摸头', play: isHakimi ? '自由散步 / 互动' : '随机摸鱼动作', float: isHakimi ? '投喂 Token' : '反重力漂浮', quota: '看看额度反应', sleep: '小憩 / 唤醒', hide: `关闭${zhName}`, missing: isHakimi ? '未安装哈基米 DLC 扩展包' : '未找到 CrossPet Gemini 资源' };
    }
    return { chat: `Chat with ${name}`, chatPh: `Say hi to ${name}... (Enter)`, chatNeedAi: `Enable AI chat in Mascot -> ${name} first!`, chatNoProfile: 'Add an LLM profile in the AI tab first!', chatBusy: 'Thinking...', pat: 'Pat Head', play: isHakimi ? 'Stroll / Random Action' : 'Random Idle Action', float: isHakimi ? 'Feed Token' : 'Anti-Gravity Float', quota: 'Quota Reaction', sleep: 'Sleep / Wake', hide: `Hide ${name}`, missing: isHakimi ? 'Hakimi DLC pack not installed' : 'CrossPet Gemini assets not found' };
  }

  createHakimiSheetEngine.SIZES = HAKIMI_SIZES;
  createHakimiSheetEngine.STATE_MAP = HAKIMI_STATE_MAP;
  createHakimiSheetEngine.IDLE_ACTIONS = HAKIMI_IDLE_ACTIONS;
  createHakimiSheetEngine.WORK_CLIPS = HAKIMI_WORK_CLIPS;
  createHakimiSheetEngine.resolveClick = resolveHakimiClick;
  createHakimiSheetEngine.resolveState = resolveHakimiState;
  createHakimiSheetEngine.startStroll = startHakimiStrollLoop;
  createHakimiSheetEngine.pickMenuText = pickPetMenuText;

  root.__agPrismHakimiSheetEngine = createHakimiSheetEngine;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismHakimiSheetEngine = createHakimiSheetEngine;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = { createHakimiSheetEngine, HAKIMI_SIZES, HAKIMI_STATE_MAP, HAKIMI_IDLE_ACTIONS, HAKIMI_WORK_CLIPS };
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
