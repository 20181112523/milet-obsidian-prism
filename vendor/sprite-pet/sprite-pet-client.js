// Ch31 (Gemini Pet) CrossPet-style native animated WebP runtime engine
// Uses native <img> animated WebP (~100 KB each, ~1-2 MB RAM, 0 Canvas decoding, 0 rAF loop),
// Shadow DOM isolation, 0 innerHTML, rich speech bubbles, edge peeking, shake/pat reactions & AI state sync.
(function (root) {
  'use strict';
  if (!root) return;

  const HOST_ID = 'ag-prism-sprite-pet-root';
  const POS_STORAGE_KEY = 'ag-prism:crosspet-gemini-pos-v1';
  const SCALE_SIZES = Object.freeze({ sm: 120, md: 168, lg: 228, xl: 300 });
  const normPetId = (v) => (v === 'hakimi-hd' ? 'hakimi-hd' : (v === 'hakimi' ? 'hakimi' : 'gemini'));
  const getHakimiApi = () => (typeof window !== 'undefined' ? window.__agPrismHakimiSheetEngine : null) || root.__agPrismHakimiSheetEngine || null;
  const IDLE_POSES = Object.freeze(['idle', 'idle-2', 'idle-3']);
  const IDLE_VARIETY = Object.freeze(['float', 'hum', 'stretch', 'yawn', 'drink', 'drawing']);
  const WORK_STATES = Object.freeze(['thinking', 'writing', 'reading', 'running', 'searching']);
  const STATE_MOTION = Object.freeze({
    idle: 'm-bob', 'idle-2': 'm-bob', 'idle-3': 'm-bob', reading: 'm-bob', listening: 'm-bob', drink: 'm-bob',
    float: 'm-float',
    happy: 'm-jump', proud: 'm-jump', reset: 'm-jump',
    greet_morning: 'm-jump', greet_noon: 'm-jump', greet_afternoon: 'm-jump', greet_evening: 'm-jump', greet_night: 'm-jump', greet_dawn: 'm-bob',
    pat: 'm-squish', coaxed: 'm-squish', forgiven: 'm-squish', stretch: 'm-squish', yawn: 'm-squish',
    thinking: 'm-rock', writing: 'm-rock', drawing: 'm-rock', searching: 'm-rock', hum: 'm-rock', delegating: 'm-rock', compact: 'm-squish',
    running: 'm-bob-big', busy_left: 'm-bob-big', busy_right: 'm-bob-big', swamped_left: 'm-bob-big', swamped_right: 'm-bob-big',
    surprised: 'm-jolt', oops: 'm-jolt', asking: 'm-bob',
    annoyed: 'm-angry', puffed: 'm-angry', redhot: 'm-angry',
    dizzy: 'm-dizzy',
    sleeping: 'm-bob-tiny', tired: 'm-bob-tiny', sulk: 'm-bob-tiny',
    edge_left: 'm-bob-tiny', edge_right: 'm-bob-tiny', edge_left_peek: 'm-bob', edge_right_peek: 'm-bob',
  });

  const pickMenuText = (lang, petId) => getHakimiApi()?.pickMenuText?.(lang, petId) || { chat: 'Chat', chatPh: 'Say hi...', chatNeedAi: 'Enable AI chat first', chatNoProfile: 'Add an LLM profile first', chatBusy: 'Thinking...', pat: 'Pat Head', play: 'Random Action', float: 'Float', quota: 'Quota', sleep: 'Sleep / Wake', hide: 'Hide', missing: 'Assets not found' };

  function pickTimeGreetingState() {
    const h = new Date().getHours();
    return h >= 5 && h < 12 ? 'greet_morning' : h < 14 ? 'greet_noon' : h < 18 ? 'greet_afternoon' : h < 22 ? 'greet_evening' : (h >= 22 || h < 2) ? 'greet_night' : 'greet_dawn';
  }

  function createSpritePet({ window: win, document: doc, config: initCfg } = {}) {
    const W = win || (typeof window !== 'undefined' ? window : root);
    const D = doc || (typeof document !== 'undefined' ? document : null);
    if (!D || !D.documentElement) return null;

    let destroyed = false, character = null, availableStates = new Set(), assetBaseUrl = '', assetToken = '';
    let cfg = Object.assign({ spritePet: 'gemini', spritePetScale: 'md', spritePetAudio: 'off', language: 'auto', motionLevel: 'standard' }, initCfg || {});
    let activePetId = normPetId(cfg.spritePet);
    let renderMode = 'webp';
    let sheetEngine = null;
    let walkTimer = 0;
    let currentState = 'boot', isEdgeSnapped = '', isSulking = false, wasHostWorking = false;
    let revertTimer = 0, idleTimer = 0, poseTimer = 0, hostPollTimer = 0, proactiveTimer = 0, bubbleTimer = 0;
    let posX = 0;
    let posY = 0;
    let dragState = null;
    let chatBusy = false;
    const chatHistory = [];

    // Tiny manifest-only RPC bridge
    let nextReqId = 0;
    const pendingRpc = new Map();
    const resolveRpc = (reqId, res) => {
      const waiter = pendingRpc.get(reqId);
      if (!waiter) return;
      pendingRpc.delete(reqId);
      waiter.resolve(res);
    };
    try { W.__agPrismSpritePetResolve = resolveRpc; } catch {}
    try { root.__agPrismSpritePetResolve = resolveRpc; } catch {}

    function callRpc(payload, timeoutMs = 6000) {
      if (destroyed) return Promise.resolve({ ok: false, error: 'destroyed' });
      const fn = W.__agPrismSpritePetCall || root.__agPrismSpritePetCall;
      if (typeof fn !== 'function') return Promise.resolve({ ok: false, error: 'rpc_unavailable' });
      const reqId = ++nextReqId;
      return new Promise((resolve) => {
        const timer = setTimeout(() => {
          pendingRpc.delete(reqId);
          resolve({ ok: false, error: 'rpc_timeout' });
        }, timeoutMs);
        pendingRpc.set(reqId, {
          resolve(val) { clearTimeout(timer); resolve(val); },
        });
        try {
          fn(JSON.stringify(Object.assign({ reqId }, payload)));
        } catch {
          pendingRpc.delete(reqId);
          clearTimeout(timer);
          resolve({ ok: false, error: 'rpc_send_failed' });
        }
      });
    }

    function assetUrl(relOrState) {
      if (!assetBaseUrl || !assetToken || !relOrState) return '';
      const rel = relOrState.includes('/') || /\.(?:webp|png|wav)$/i.test(relOrState) ? relOrState : `${relOrState}.webp`;
      return `${assetBaseUrl}?path=${encodeURIComponent(rel)}&token=${encodeURIComponent(assetToken)}&pet=${encodeURIComponent(activePetId)}`;
    }

    // Shadow DOM host & elements (0 innerHTML)
    const oldHost = D.getElementById(HOST_ID);
    if (oldHost) try { oldHost.remove(); } catch {}
    const hostEl = D.createElement('div');
    hostEl.id = HOST_ID;
    hostEl.setAttribute('data-ag-prism-sprite-pet-owned', '1');
    Object.assign(hostEl.style, {
      position: 'fixed',
      inset: '0',
      zIndex: '2147483000',
      pointerEvents: 'none',
      overflow: 'hidden',
    });
    const shadow = hostEl.attachShadow ? hostEl.attachShadow({ mode: 'open' }) : hostEl;

    const styleEl = D.createElement('style');
    styleEl.textContent = [
      ':host{all:initial;position:fixed;inset:0;pointer-events:none;z-index:2147483000;font-family:system-ui,-apple-system,sans-serif}',
      '.pet-wrap{position:fixed;left:0;top:0;pointer-events:auto;user-select:none;-webkit-user-select:none;cursor:grab;will-change:transform;touch-action:none;transition:opacity .2s ease}',
      '.pet-wrap.is-dragging{cursor:grabbing}',
      '.pet-stage{position:relative;width:100%;height:100%;transform-origin:50% 85%}',
      '.pet-shadow{position:absolute;left:50%;bottom:4px;width:54%;height:12px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse at center,rgba(15,23,42,.38) 0%,rgba(15,23,42,0) 72%);pointer-events:none;animation:pet-shadow-pulse 2.8s ease-in-out infinite}',
      '.pet-img{display:block;width:100%;height:100%;object-fit:contain;pointer-events:none;-webkit-user-drag:none;filter:drop-shadow(0 6px 14px rgba(0,0,0,.28));transform-origin:50% 85%}',
      '.pet-canvas{display:none;width:100%;height:100%;pointer-events:none;filter:drop-shadow(0 6px 14px rgba(0,0,0,.28))}',
      '.pet-wrap.is-sheet .pet-img{display:none}',
      '.pet-wrap.is-sheet .pet-canvas{display:block}',
      '.pet-wrap.is-sheet .pet-shadow{bottom:2px;width:48%;height:9px}',
      '.pet-stage.m-bob .pet-img{animation:pet-bob 2.6s ease-in-out infinite}',
      '.pet-stage.m-bob-big .pet-img{animation:pet-bob-big .72s ease-in-out infinite}',
      '.pet-stage.m-bob-tiny .pet-img{animation:pet-bob-tiny 3.6s ease-in-out infinite}',
      '.pet-stage.m-float .pet-img{animation:pet-float 2.4s ease-in-out infinite}',
      '.pet-stage.m-jump .pet-img{animation:pet-jump .82s ease-in-out infinite}',
      '.pet-stage.m-rock .pet-img{animation:pet-rock 1.65s ease-in-out infinite}',
      '.pet-stage.m-squish .pet-img{animation:pet-squish 1.35s ease-in-out infinite}',
      '.pet-stage.m-jolt .pet-img{animation:pet-jolt .55s cubic-bezier(.3,1.6,.5,1) 1,pet-bob 2.6s ease-in-out .55s infinite}',
      '.pet-stage.m-angry .pet-img{animation:pet-angry .32s linear infinite}',
      '.pet-stage.m-dizzy .pet-img{animation:pet-dizzy .68s ease-in-out infinite}',
      '.pet-wrap.is-still .pet-img,.pet-wrap.is-still .pet-shadow{animation:none!important}',
      '@keyframes pet-bob{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-3.2%) scale(.99,1.015)}}',
      '@keyframes pet-bob-big{0%,100%{transform:translateY(0) scale(1.02,.98)}50%{transform:translateY(-6%) scale(.98,1.02)}}',
      '@keyframes pet-bob-tiny{0%,100%{transform:translateY(0) scale(1,1)}50%{transform:translateY(-1.2%) scale(1.01,1.015)}}',
      '@keyframes pet-float{0%,100%{transform:translateY(-3%) rotate(-2deg)}50%{transform:translateY(-11%) rotate(2deg)}}',
      '@keyframes pet-jump{0%,100%{transform:translateY(0) scale(1.03,.97)}50%{transform:translateY(-9%) scale(.97,1.03)}}',
      '@keyframes pet-rock{0%,100%{transform:rotate(-3deg) translateY(0)}50%{transform:rotate(3deg) translateY(-2%)}}',
      '@keyframes pet-squish{0%,100%{transform:scale(1,1)}50%{transform:scale(.95,1.06) translateY(-2%)}}',
      '@keyframes pet-jolt{0%{transform:translate(0,0) rotate(0)}25%{transform:translate(-3%,-5%) rotate(-4deg) scale(.96,1.05)}60%{transform:translate(1.5%,0) rotate(2deg)}100%{transform:none}}',
      '@keyframes pet-angry{0%,100%{transform:translate(0,0)}25%{transform:translate(-1.8%,.6%)}50%{transform:translate(1.8%,-.6%)}75%{transform:translate(-1.2%,-.4%)}}',
      '@keyframes pet-dizzy{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}',
      '@keyframes pet-shadow-pulse{0%,100%{transform:translateX(-50%) scale(1);opacity:.85}50%{transform:translateX(-50%) scale(.88);opacity:.55}}',
      '.pet-bubble{position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%) translateY(4px);width:max-content;min-width:96px;max-width:228px;padding:6px 11px;border-radius:12px;font-size:12px;line-height:1.45;text-align:center;color:#f1f5f9;background:rgba(15,23,42,.9);border:1px solid rgba(123,92,214,.52);box-shadow:0 8px 24px rgba(0,0,0,.34);backdrop-filter:blur(10px);pointer-events:none;opacity:0;transition:opacity .18s ease,transform .18s ease;white-space:normal;word-break:break-word}',
      '.pet-bubble.is-show{opacity:1;transform:translateX(-50%) translateY(0)}',
      '.pet-menu{position:fixed;min-width:148px;padding:5px;border-radius:11px;background:rgba(15,23,42,.94);border:1px solid rgba(148,163,184,.28);box-shadow:0 12px 32px rgba(0,0,0,.42);backdrop-filter:blur(12px);pointer-events:auto;display:none;flex-direction:column;gap:2px;z-index:2}',
      '.pet-menu.is-open{display:flex}',
      '.pet-menu-btn{appearance:none;border:0;background:transparent;color:#e2e8f0;font-size:12px;text-align:left;padding:6px 10px;border-radius:7px;cursor:pointer;line-height:1.35}',
      '.pet-menu-btn:hover{background:rgba(123,92,214,.32);color:#fff}',
      '.pet-chat{position:fixed;width:236px;padding:6px;border-radius:12px;background:rgba(15,23,42,.94);border:1px solid rgba(123,92,214,.5);box-shadow:0 12px 32px rgba(0,0,0,.44);backdrop-filter:blur(12px);pointer-events:auto;display:none;gap:5px;align-items:center;z-index:3}',
      '.pet-chat.is-open{display:flex}',
      '.pet-chat-inp{flex:1;min-width:0;border:1px solid rgba(148,163,184,.28);border-radius:8px;background:rgba(30,41,59,.72);color:#f1f5f9;font-size:12px;padding:6px 8px;outline:none}',
      '.pet-chat-inp:focus{border-color:#9b6bff}',
      '.pet-chat-send{appearance:none;border:0;border-radius:8px;background:#7b5cd6;color:#fff;font-size:12px;padding:6px 10px;cursor:pointer;flex-shrink:0}',
      '.pet-chat-send:disabled{opacity:.5;cursor:default}',
    ].join('\n');
    shadow.appendChild(styleEl);

    const wrapEl = D.createElement('div');
    wrapEl.className = 'pet-wrap';
    const stageEl = D.createElement('div');
    stageEl.className = 'pet-stage m-bob';
    const shadowEl = D.createElement('div');
    shadowEl.className = 'pet-shadow';
    const imgEl = D.createElement('img');
    imgEl.className = 'pet-img';
    imgEl.alt = 'Gemini';
    imgEl.draggable = false;
    const canvasEl = D.createElement('canvas');
    canvasEl.className = 'pet-canvas';
    stageEl.appendChild(shadowEl);
    stageEl.appendChild(imgEl);
    stageEl.appendChild(canvasEl);
    const bubbleEl = D.createElement('div');
    bubbleEl.className = 'pet-bubble';
    wrapEl.appendChild(stageEl);
    wrapEl.appendChild(bubbleEl);

    const menuEl = D.createElement('div');
    menuEl.className = 'pet-menu';
    const chatEl = D.createElement('div');
    chatEl.className = 'pet-chat';
    const chatInp = D.createElement('input');
    chatInp.type = 'text';
    chatInp.className = 'pet-chat-inp';
    chatInp.maxLength = 300;
    const chatSend = D.createElement('button');
    chatSend.type = 'button';
    chatSend.className = 'pet-chat-send';
    chatSend.textContent = '↵';
    chatEl.appendChild(chatInp);
    chatEl.appendChild(chatSend);
    shadow.appendChild(wrapEl);
    shadow.appendChild(menuEl);
    shadow.appendChild(chatEl);
    (D.body || D.documentElement).appendChild(hostEl);

    function getDims() {
      if (renderMode === 'sheet') {
        const hs = getHakimiApi()?.SIZES || { sm: { w: 168, h: 112 }, md: { w: 228, h: 152 }, lg: { w: 300, h: 200 }, xl: { w: 420, h: 280 } };
        return hs[cfg.spritePetScale] || hs.md;
      }
      const sz = SCALE_SIZES[cfg.spritePetScale] || SCALE_SIZES.md;
      return { w: sz, h: sz };
    }

    function clampPosition(x, y) {
      const { w, h } = getDims();
      const vw = Math.max(320, Number(W.innerWidth) || 1280);
      const vh = Math.max(240, Number(W.innerHeight) || 800);
      return {
        x: Math.max(0, Math.min(vw - w, Math.round(x))),
        y: Math.max(24, Math.min(vh - h - 4, Math.round(y))),
      };
    }

    function applyTransform() {
      const { w, h } = getDims();
      wrapEl.style.width = `${w}px`;
      wrapEl.style.height = `${h}px`;
      wrapEl.style.transform = `translate3d(${Math.round(posX)}px, ${Math.round(posY)}px, 0)`;
      if (sheetEngine) sheetEngine.resize(w, h);
    }

    function initPosition() {
      const { w, h } = getDims();
      const vw = Math.max(320, Number(W.innerWidth) || 1280);
      const vh = Math.max(240, Number(W.innerHeight) || 800);
      let x = vw - w - 24;
      let y = vh - h - 24;
      try {
        const saved = JSON.parse(W.localStorage?.getItem?.(POS_STORAGE_KEY) || 'null');
        if (saved && Number.isFinite(saved.x) && Number.isFinite(saved.y)) {
          x = saved.x;
          y = saved.y;
        }
      } catch {}
      const c = clampPosition(x, y);
      posX = c.x;
      posY = c.y;
      applyTransform();
    }

    function savePosition() {
      try {
        W.localStorage?.setItem?.(POS_STORAGE_KEY, JSON.stringify({ x: Math.round(posX), y: Math.round(posY) }));
      } catch {}
    }

    function pickLine(stateName) {
      const lines = character?.lines?.[stateName];
      if (Array.isArray(lines) && lines.length > 0) {
        return String(lines[Math.floor(Math.random() * lines.length)] || '');
      }
      return '';
    }

    function showBubble(text, ms = 3200) {
      clearTimeout(bubbleTimer);
      if (!text) {
        bubbleEl.classList.remove('is-show');
        return;
      }
      bubbleEl.textContent = text;
      bubbleEl.classList.add('is-show');
      if (ms > 0) {
        bubbleTimer = setTimeout(() => bubbleEl.classList.remove('is-show'), ms);
      }
    }

    function stopWalk() { clearInterval(walkTimer); walkTimer = 0; }
    function startHakimiStroll(clipName, durationMs = 4600) {
      stopWalk();
      const hk = getHakimiApi();
      if (destroyed || renderMode !== 'sheet' || dragState || cfg.motionLevel === 'off' || !hk?.startStroll) return;
      walkTimer = hk.startStroll({ W, D, clipName, durationMs, getPosX: () => posX, setPosX: (v) => { posX = v; }, getW: () => getDims().w, getCurrentState: () => currentState, isStopped: () => destroyed || Boolean(dragState), sheetEngine, setState, applyTransform });
    }
    function resolveState(wanted) {
      if (renderMode === 'sheet') return getHakimiApi()?.resolveState?.(wanted, availableStates) || 'idle';
      if (availableStates.has(wanted)) return wanted;
      return availableStates.has('idle') ? 'idle' : (Array.from(availableStates)[0] || '');
    }

    function scheduleIdlePoseCycle() {
      clearTimeout(poseTimer);
      if (destroyed || renderMode === 'sheet' || !IDLE_POSES.includes(currentState) || isEdgeSnapped) return;
      const delay = 4200 + Math.floor(Math.random() * 3400);
      poseTimer = setTimeout(() => {
        if (destroyed || !IDLE_POSES.includes(currentState) || isEdgeSnapped || D.hidden || cfg.motionLevel === 'off') {
          scheduleIdlePoseCycle();
          return;
        }
        const poses = IDLE_POSES.filter((p) => availableStates.has(p) && p !== currentState);
        if (poses.length > 0) {
          const nextPose = poses[Math.floor(Math.random() * poses.length)];
          currentState = nextPose;
          imgEl.src = assetUrl(nextPose);
        }
        scheduleIdlePoseCycle();
      }, delay);
    }

    function scheduleNextIdle() {
      clearTimeout(idleTimer);
      if (destroyed || isEdgeSnapped) return;
      if (renderMode === 'sheet') {
        if (currentState !== 'idle' && currentState !== 'rest') return;
        idleTimer = setTimeout(() => {
          if (destroyed || dragState || wasHostWorking || D.hidden || cfg.motionLevel === 'off') { scheduleNextIdle(); return; }
          const roll = Math.random();
          if (roll < 0.32) setState('rest', { showLine: false });
          else if (roll < 0.5) setState('drowsy', { durationMs: 6000, showLine: true });
          else {
            const pool = (getHakimiApi()?.IDLE_ACTIONS || []).filter((s) => availableStates.has(s));
            const pick = pool[Math.floor(Math.random() * pool.length)] || 'idle';
            if (pick.startsWith('move_')) startHakimiStroll(pick, 4400);
            else setState(pick, { durationMs: 4600, showLine: true, sound: pick === 'eat_token' ? 'nom' : '' });
          }
        }, 14000 + Math.floor(Math.random() * 10000));
        return;
      }
      if (!IDLE_POSES.includes(currentState)) return;
      const delay = 11000 + Math.floor(Math.random() * 8000);
      idleTimer = setTimeout(() => {
        if (destroyed || !IDLE_POSES.includes(currentState) || isEdgeSnapped || D.hidden || cfg.motionLevel === 'off') {
          scheduleNextIdle();
          return;
        }
        const pool = IDLE_VARIETY.filter((s) => availableStates.has(s));
        if (pool.length === 0) return;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        setState(pick, { durationMs: 5200, showLine: true });
      }, delay);
    }

    function setState(wanted, { durationMs = 0, showLine = false, customLine = '', sound = '' } = {}) {
      if (destroyed) return;
      const resolved = resolveState(wanted);
      if (!resolved) return;
      clearTimeout(revertTimer);
      clearTimeout(idleTimer);
      clearTimeout(poseTimer);
      if (!resolved.startsWith('move_')) stopWalk();
      currentState = resolved;
      wrapEl.classList.toggle('is-still', cfg.motionLevel === 'off');
      if (renderMode === 'sheet' && sheetEngine) {
        stageEl.className = 'pet-stage';
        if (resolved === 'rest' || resolved === 'drowsy' || resolved === 'sleep' || cfg.motionLevel === 'off') {
          sheetEngine.setStatic(resolved === 'sleep' ? 'sleep' : resolved === 'drowsy' ? 'drowsy' : 'rest');
        } else {
          sheetEngine.playClip(resolved, { loop: true });
        }
        if (sound) sheetEngine.playSound(sound);
      } else {
        const motionCls = STATE_MOTION[resolved] || 'm-bob';
        stageEl.className = `pet-stage ${motionCls}`;
        const nextUrl = assetUrl(resolved);
        if (nextUrl && imgEl.src !== nextUrl) {
          imgEl.src = nextUrl;
        }
      }
      const line = customLine || (showLine ? pickLine(resolved) : '');
      if (line) showBubble(line, Math.max(2600, durationMs || 3200));
      if (durationMs > 0) {
        revertTimer = setTimeout(() => {
          if (destroyed) return;
          if (isEdgeSnapped && renderMode !== 'sheet') {
            setState(isEdgeSnapped === 'left' ? 'edge_left' : 'edge_right');
          } else {
            setState(renderMode === 'sheet' ? 'idle' : 'idle');
          }
        }, durationMs);
      } else if (IDLE_POSES.includes(resolved) || resolved === 'rest') {
        scheduleIdlePoseCycle();
        scheduleNextIdle();
      }
    }

    function detectHostWorking() {
      try {
        const stopBtn = D.querySelector?.('button[aria-label*="Stop" i], button[data-testid*="stop" i]');
        if (stopBtn && stopBtn.offsetParent !== null) return true;
      } catch {}
      return false;
    }

    function pollHostState() {
      if (destroyed || dragState || currentState === 'boot' || currentState === 'sleeping' || currentState === 'sleep') return;
      const working = detectHostWorking();
      if (working && !wasHostWorking) {
        wasHostWorking = true;
        isEdgeSnapped = '';
        const basePool = renderMode === 'sheet' ? (getHakimiApi()?.WORK_CLIPS || WORK_STATES) : WORK_STATES;
        const pool = basePool.filter((s) => availableStates.has(s));
        const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'thinking';
        setState(pick, { showLine: true });
      } else if (!working && wasHostWorking) {
        wasHostWorking = false;
        const winState = renderMode === 'sheet'
          ? (availableStates.has('work_success') ? 'work_success' : 'work_result')
          : (availableStates.has('proud') ? 'proud' : 'happy');
        setState(winState, { durationMs: 4200, showLine: true, sound: renderMode === 'sheet' ? 'nya' : '' });
      }
    }

    function triggerQuotaReaction() {
      let pct = 0.8;
      try {
        const tApi = W.__agPrismTelemetry || root.__agPrismTelemetry;
        const st = tApi?.getStatus?.() || tApi?.getDebugState?.();
        const rem = Number(st?.quotaRemaining ?? st?.remainingRatio);
        if (Number.isFinite(rem)) pct = Math.max(0, Math.min(1, rem > 1 ? rem / 100 : rem));
      } catch {}
      if (pct <= 0.25) setState('tired', { durationMs: 4500, showLine: true, sound: renderMode === 'sheet' ? 'alert' : '' });
      else if (pct >= 0.9) setState('reset', { durationMs: 4500, showLine: true, sound: renderMode === 'sheet' ? 'nom' : '' });
      else setState('happy', { durationMs: 4000, showLine: true, sound: renderMode === 'sheet' ? 'nya' : '' });
    }

    function handleClick(ev) {
      if (isEdgeSnapped) {
        isEdgeSnapped = '';
        setState('surprised', { durationMs: 2800, showLine: true, sound: renderMode === 'sheet' ? 'nya' : '' });
        return;
      }
      if (isSulking) {
        isSulking = false;
        setState('forgiven', { durationMs: 3600, showLine: true, sound: renderMode === 'sheet' ? 'nya' : '' });
        return;
      }
      if (currentState === 'sleeping' || currentState === 'sleep' || currentState === 'drowsy') {
        setState('stretch', { durationMs: 3400, showLine: true, sound: renderMode === 'sheet' ? 'nya' : '' });
        return;
      }
      if (renderMode === 'sheet') {
        const hit = getHakimiApi()?.resolveClick?.(wrapEl.getBoundingClientRect?.(), ev) || { state: 'click_happy', sound: 'nya' };
        setState(hit.state, { durationMs: 3600, showLine: true, sound: hit.sound });
        return;
      }
      setState('pat', { durationMs: 3400, showLine: true });
    }

    function closeMenu() {
      menuEl.classList.remove('is-open');
    }

    function closeChat() {
      chatEl.classList.remove('is-open');
    }

    function openChat() {
      closeMenu();
      const t = pickMenuText(cfg.language || cfg.lang, activePetId);
      if (!(cfg.spritePetAi === 'on' || cfg.spritePetAi === true)) {
        showBubble(t.chatNeedAi, 3600);
        return;
      }
      chatInp.placeholder = t.chatPh;
      const vw = Math.max(320, Number(W.innerWidth) || 1280);
      const vh = Math.max(240, Number(W.innerHeight) || 800);
      const { w } = getDims();
      const left = Math.max(8, Math.min(vw - 248, Math.round(posX + w / 2 - 118)));
      const top = Math.max(8, Math.min(vh - 54, Math.round(posY - 48)));
      chatEl.style.left = `${left}px`;
      chatEl.style.top = `${top}px`;
      chatEl.classList.add('is-open');
      setTimeout(() => { try { chatInp.focus(); } catch {} }, 20);
    }

    async function sendChatMessage() {
      if (destroyed || chatBusy) return;
      const text = String(chatInp.value || '').trim();
      if (!text) return;
      const t = pickMenuText(cfg.language || cfg.lang, activePetId);
      chatInp.value = '';
      closeChat();
      chatBusy = true;
      chatSend.disabled = true;
      isEdgeSnapped = '';
      setState('thinking', { showLine: false, customLine: t.chatBusy });
      const res = await callRpc({ action: 'chat', petId: activePetId, message: text, history: chatHistory.slice(-6) }, 35000);
      chatBusy = false;
      chatSend.disabled = false;
      if (destroyed) return;
      if (res?.ok && res.reply) {
        chatHistory.push({ role: 'user', content: text }, { role: 'assistant', content: res.reply });
        if (chatHistory.length > 10) chatHistory.splice(0, chatHistory.length - 10);
        setState('happy', { durationMs: 6500, showLine: false, customLine: res.reply, sound: renderMode === 'sheet' ? 'nya' : '' });
      } else {
        const errCode = res?.error || '';
        const msg = errCode === 'no_llm_profile' || errCode === 'no_llm_model' ? t.chatNoProfile : (errCode === 'ai_module_disabled' || errCode === 'pet_ai_disabled' ? t.chatNeedAi : `喵呜…(${errCode || 'timeout'})`);
        setState('oops', { durationMs: 4000, showLine: false, customLine: msg, sound: renderMode === 'sheet' ? 'alert' : '' });
      }
    }

    function openMenu(clientX, clientY) {
      closeChat();
      while (menuEl.firstChild) menuEl.firstChild.remove();
      const t = pickMenuText(cfg.language || cfg.lang, activePetId);
      const items = [
        [t.chat, () => openChat()],
        [t.pat, () => handleClick()],
        [t.play, () => {
          isEdgeSnapped = '';
          if (renderMode === 'sheet') {
            const pool = (getHakimiApi()?.IDLE_ACTIONS || []).filter((s) => availableStates.has(s));
            const pick = pool[Math.floor(Math.random() * pool.length)] || 'move_step';
            if (pick.startsWith('move_')) startHakimiStroll(pick, 5000);
            else setState(pick, { durationMs: 5000, showLine: true, sound: pick === 'eat_token' ? 'nom' : 'nya' });
          } else {
            const pool = IDLE_VARIETY.filter((s) => availableStates.has(s));
            const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : 'float';
            setState(pick, { durationMs: 5500, showLine: true });
          }
        }],
        [t.float, () => {
          isEdgeSnapped = '';
          if (renderMode === 'sheet') setState('eat_token', { durationMs: 4800, showLine: true, sound: 'nom' });
          else setState('float', { durationMs: 5500, showLine: true });
        }],
        [t.quota, () => {
          isEdgeSnapped = '';
          triggerQuotaReaction();
        }],
        [t.sleep, () => {
          isEdgeSnapped = '';
          if (currentState === 'sleeping' || currentState === 'sleep') setState('stretch', { durationMs: 3200, showLine: true, sound: renderMode === 'sheet' ? 'nya' : '' });
          else setState('sleeping', { showLine: true });
        }],
        [t.hide, () => {
          try {
            const fn = W.__agPrismSetting || root.__agPrismSetting;
            if (typeof fn === 'function') fn(JSON.stringify({ key: 'spritePet', value: 'off' }));
          } catch {}
          api.destroy();
        }],
      ];
      for (const [label, fn] of items) {
        const btn = D.createElement('button');
        btn.type = 'button';
        btn.className = 'pet-menu-btn';
        btn.textContent = label;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          closeMenu();
          fn();
        });
        menuEl.appendChild(btn);
      }
      const vw = Math.max(320, Number(W.innerWidth) || 1280);
      const vh = Math.max(240, Number(W.innerHeight) || 800);
      menuEl.style.left = `${Math.max(8, Math.min(vw - 168, Math.round(clientX)))}px`;
      menuEl.style.top = `${Math.max(8, Math.min(vh - 210, Math.round(clientY)))}px`;
      menuEl.classList.add('is-open');
    }

    const onPointerDown = (ev) => {
      if (ev.button !== 0) return;
      closeMenu();
      dragState = { id: ev.pointerId, startX: ev.clientX, startY: ev.clientY, origX: posX, origY: posY, lastX: ev.clientX, dir: 0, flips: 0, moved: false };
      try { wrapEl.setPointerCapture?.(ev.pointerId); } catch {}
    };

    const onPointerMove = (ev) => {
      if (!dragState || ev.pointerId !== dragState.id) return;
      const dx = ev.clientX - dragState.startX, dy = ev.clientY - dragState.startY;
      if (!dragState.moved && Math.hypot(dx, dy) > 6) { dragState.moved = true; isEdgeSnapped = ''; wrapEl.classList.add('is-dragging'); setState('float'); }
      if (dragState.moved) {
        const stepX = ev.clientX - dragState.lastX;
        if (Math.abs(stepX) > 10) { const d = stepX > 0 ? 1 : -1; if (dragState.dir && d !== dragState.dir) dragState.flips += 1; dragState.dir = d; dragState.lastX = ev.clientX; }
        const c = clampPosition(dragState.origX + dx, dragState.origY + dy);
        posX = c.x; posY = c.y; applyTransform();
      }
    };

    const onPointerUp = (ev) => {
      if (!dragState || ev.pointerId !== dragState.id) return;
      const ds = dragState; dragState = null;
      wrapEl.classList.remove('is-dragging');
      try { wrapEl.releasePointerCapture?.(ev.pointerId); } catch {}
      if (!ds.moved) { handleClick(ev); return; }
      savePosition();
      const vw = Math.max(320, Number(W.innerWidth) || 1280), { w } = getDims();
      if (ds.flips >= 5) { isSulking = true; setState(availableStates.has('dizzy') ? 'dizzy' : 'annoyed', { durationMs: 4200, showLine: true, sound: renderMode === 'sheet' ? 'hiss' : '' }); }
      else if (renderMode !== 'sheet' && posX <= 6 && availableStates.has('edge_left')) { isEdgeSnapped = 'left'; setState('edge_left'); }
      else if (renderMode !== 'sheet' && posX >= vw - w - 6 && availableStates.has('edge_right')) { isEdgeSnapped = 'right'; setState('edge_right'); }
      else setState('idle', { sound: renderMode === 'sheet' ? 'land' : '' });
    };

    const onPointerEnter = () => { if (!dragState) { if (isEdgeSnapped === 'left' && availableStates.has('edge_left_peek')) setState('edge_left_peek'); else if (isEdgeSnapped === 'right' && availableStates.has('edge_right_peek')) setState('edge_right_peek'); } };
    const onPointerLeave = () => { if (!dragState) { if (isEdgeSnapped === 'left' && availableStates.has('edge_left')) setState('edge_left'); else if (isEdgeSnapped === 'right' && availableStates.has('edge_right')) setState('edge_right'); } };
    const onContextMenu = (ev) => { ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation?.(); openMenu(ev.clientX, ev.clientY); };
    const onMenuPointerDown = (ev) => ev.stopPropagation();
    const onChatKeyDown = (ev) => { ev.stopPropagation(); if (ev.key === 'Enter') { ev.preventDefault(); void sendChatMessage(); } else if (ev.key === 'Escape') closeChat(); };
    const onChatSendClick = (ev) => { ev.stopPropagation(); void sendChatMessage(); };
    const onDblClick = (ev) => { ev.stopPropagation(); openChat(); };
    const onDocPointerDown = (ev) => {
      const path = typeof ev.composedPath === 'function' ? ev.composedPath() : [];
      if (menuEl.classList.contains('is-open') && !path.includes(menuEl) && !menuEl.contains(ev.target)) closeMenu();
      if (chatEl.classList.contains('is-open') && !path.includes(chatEl) && !chatEl.contains(ev.target)) closeChat();
    };

    const onResize = () => { const c = clampPosition(posX, posY); posX = c.x; posY = c.y; applyTransform(); };
    let lastRebindTs = 0;
    const onImgError = async () => {
      if (destroyed) return;
      const now = Date.now();
      if (now - lastRebindTs < 2500) return;
      lastRebindTs = now;
      const res = await callRpc({ action: 'get-manifest', petId: activePetId });
      if (destroyed || !res?.ok || !res.assetBaseUrl || !res.token) return;
      assetBaseUrl = res.assetBaseUrl; assetToken = res.token;
      if (Array.isArray(res.states)) availableStates = new Set(res.states);
      const st = resolveState(currentState === 'boot' ? 'idle' : currentState);
      if (st && renderMode !== 'sheet') imgEl.src = assetUrl(st);
    };
    const bindEv = (on) => {
      const m = on ? 'addEventListener' : 'removeEventListener';
      wrapEl[m]('pointerdown', onPointerDown); imgEl[m]('error', onImgError);
      wrapEl[m]('pointermove', onPointerMove); wrapEl[m]('pointerup', onPointerUp); wrapEl[m]('pointercancel', onPointerUp);
      wrapEl[m]('pointerenter', onPointerEnter); wrapEl[m]('pointerleave', onPointerLeave);
      wrapEl[m]('contextmenu', onContextMenu, true); wrapEl[m]('dblclick', onDblClick);
      menuEl[m]('pointerdown', onMenuPointerDown); chatEl[m]('pointerdown', onMenuPointerDown);
      chatInp[m]('keydown', onChatKeyDown); chatSend[m]('click', onChatSendClick);
      D[m]('pointerdown', onDocPointerDown); W[m]('resize', onResize);
    };
    bindEv(true);

    function scheduleProactiveChat() {
      clearTimeout(proactiveTimer);
      proactiveTimer = 0;
      if (destroyed) return;
      const aiOn = cfg.spritePetAi === 'on' || cfg.spritePetAi === true;
      const mins = Number(cfg.spritePetAiInterval);
      if (!aiOn || !Number.isFinite(mins) || mins <= 0) return;
      proactiveTimer = setTimeout(async () => {
        proactiveTimer = 0;
        if (destroyed) return;
        const stillOn = cfg.spritePetAi === 'on' || cfg.spritePetAi === true;
        if (!stillOn) return;
        if (D.hidden || chatBusy || dragState || wasHostWorking || currentState === 'sleeping') {
          scheduleProactiveChat();
          return;
        }
        chatBusy = true;
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const res = await callRpc({ action: 'chat', proactive: true, localTime: `${hh}:${mm}`, history: chatHistory.slice(-4) }, 35000);
        chatBusy = false;
        if (destroyed) return;
        if (res?.ok && res.reply) {
          chatHistory.push({ role: 'assistant', content: res.reply });
          if (chatHistory.length > 10) chatHistory.splice(0, chatHistory.length - 10);
          isEdgeSnapped = '';
          const reactPool = ['happy', 'hum', 'float', 'pat'].filter((s) => availableStates.has(s));
          const st = reactPool.length ? reactPool[Math.floor(Math.random() * reactPool.length)] : 'happy';
          setState(st, { durationMs: 7500, showLine: false, customLine: res.reply });
        }
        scheduleProactiveChat();
      }, mins * 60 * 1000);
    }

    async function boot() {
      stopWalk();
      if (sheetEngine) {
        try { sheetEngine.destroy(); } catch {}
        sheetEngine = null;
      }
      activePetId = normPetId(cfg.spritePet);
      initPosition();
      const res = await callRpc({ action: 'get-manifest', petId: activePetId });
      if (destroyed) return;
      if (!res?.ok || !res.character || !res.assetBaseUrl || !res.token) {
        currentState = 'error';
        showBubble(pickMenuText(cfg.language || cfg.lang, activePetId).missing, 6000);
        return;
      }
      character = res.character;
      assetBaseUrl = res.assetBaseUrl;
      assetToken = res.token;
      availableStates = new Set(Array.isArray(res.states) ? res.states : ['idle']);
      renderMode = res.renderMode === 'sheet' && res.sheetManifest ? 'sheet' : 'webp';
      wrapEl.classList.toggle('is-sheet', renderMode === 'sheet');
      if (renderMode === 'sheet') {
        const mkSheet = W.__agPrismHakimiSheetEngine || root.__agPrismHakimiSheetEngine;
        if (typeof mkSheet === 'function') {
          sheetEngine = mkSheet({
            window: W,
            document: D,
            canvas: canvasEl,
            assetUrl,
            sheetManifest: res.sheetManifest,
            getAudioEnabled: () => cfg.spritePetAudio === 'on' || cfg.spritePetAudio === true,
          });
        }
      }
      const clamped = clampPosition(posX, posY);
      posX = clamped.x;
      posY = clamped.y;
      applyTransform();
      const greetState = pickTimeGreetingState();
      setState(greetState, { durationMs: 4800, showLine: true, customLine: pickLine(greetState) || character.greeting, sound: renderMode === 'sheet' ? 'nya' : '' });
      if (!destroyed && !hostPollTimer) hostPollTimer = setInterval(pollHostState, 2000);
      scheduleProactiveChat();
    }

    void boot();

    const api = {
      sync(nextCfg) {
        if (destroyed || !nextCfg || typeof nextCfg !== 'object') return;
        if (nextCfg.spritePet && nextCfg.spritePet !== 'gemini' && nextCfg.spritePet !== 'hakimi' && nextCfg.spritePet !== 'hakimi-hd') {
          api.destroy();
          return;
        }
        const prevPet = activePetId;
        const prevScale = cfg.spritePetScale;
        const prevAi = cfg.spritePetAi;
        const prevInt = cfg.spritePetAiInterval;
        cfg = Object.assign({}, cfg, nextCfg);
        const nextPet = normPetId(cfg.spritePet);
        wrapEl.classList.toggle('is-still', cfg.motionLevel === 'off');
        if (nextPet !== prevPet) {
          void boot();
          return;
        }
        if (prevScale !== cfg.spritePetScale) {
          const c = clampPosition(posX, posY);
          posX = c.x;
          posY = c.y;
          applyTransform();
        }
        if (prevAi !== cfg.spritePetAi || prevInt !== cfg.spritePetAiInterval) {
          scheduleProactiveChat();
        }
      },
      setState(name, opts) {
        setState(name, opts);
      },
      getStatus() {
        return {
          status: destroyed ? 'destroyed' : currentState,
          petId: activePetId,
          renderMode,
          stateCount: availableStates.size,
        };
      },
      getDebugState() {
        return { destroyed, petId: activePetId, renderMode, currentState, isEdgeSnapped, posX, posY };
      },
      destroy() {
        if (destroyed) return;
        destroyed = true;
        stopWalk();
        if (sheetEngine) {
          try { sheetEngine.destroy(); } catch {}
          sheetEngine = null;
        }
        clearTimeout(revertTimer);
        clearTimeout(idleTimer);
        clearTimeout(poseTimer);
        clearTimeout(proactiveTimer);
        clearTimeout(bubbleTimer);
        clearInterval(hostPollTimer);
        for (const [, waiter] of pendingRpc.entries()) {
          try { waiter.resolve({ ok: false, error: 'destroyed' }); } catch {}
        }
        pendingRpc.clear();
        bindEv(false);
        try { hostEl.remove(); } catch {}
      },
    };
    return api;
  }

  root.__agPrismSpritePetFactory = createSpritePet;
  if (typeof window !== 'undefined' && window && window !== root) {
    window.__agPrismSpritePetFactory = createSpritePet;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = { createSpritePet, IDLE_VARIETY, WORK_STATES };
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this));
