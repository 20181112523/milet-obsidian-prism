(function (root) {
'use strict';
if (!root) return;
const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

const LIVING_TITLES = [
  'Make it real',
  'Shape the flow',
  'Craft in calm',
  'Build the night',
  'Spark an idea',
  'Ship with care',
];

const STUDIO_LINES = {
  terracotta: {
    morning: ['晨光刚落上桌角，把今天最想推进的一步写下来', '早间暖陶色刚好，先把今天最顺手的一段起个头'],
    afternoon: ['午后陶土色最衬慢工，先把最纠结的细节理顺', '午后节奏稳下来了，挑个核心模块从容打磨'],
    fri_eve: ['周五傍晚收个漂亮尾，给这周的改动留份清爽记录', '周五临近收工，把最后几处边角检完再安心合盖'],
    evening: ['灯下暖陶正好，适合把白天没写完的想法落成代码', '晚间安静下来了，把卡住的那段逻辑慢慢拆透'],
    late_night: ['夜深了，留一盏暖色工坊灯，轻手把最后一段收好', '深夜少打扰，把脑海里最后的念头先落成草稿'],
  },
  porcelain: {
    morning: ['早间空气清透，从最干净的接口边界开始搭骨架', '新的一天清透开局，先定清输入输出再落笔'],
    afternoon: ['午后净瓷底色安静耐看，适合逐行审阅与做减法', '午后净瓷最不费眼，正好给旧代码做次清爽体检'],
    fri_eve: ['周五傍晚把桌面清清爽爽收齐，下周回来零负担', '周五收尾不留债，跑一遍门禁和回归就轻松过周末'],
    evening: ['傍晚静下来了，挑一处卡顿或杂音做次外科精修', '晚间思路更清，适合收口边界条件与状态恢复'],
    late_night: ['深夜清瓷安静无扰，把脑子里的方案先记成草稿', '夜深静悄悄的，把关键结论落盘就早点休息'],
  },
  lilac_mint: {
    morning: ['早安，晴空丁香配清凉薄荷，很适合开一页新想法', '清晨色调轻盈，想到什么交互雏形都可以先试一版'],
    afternoon: ['午后有些轻快，试试把直觉里的交互雏形先拼出来', '午后薄荷刚好提神，挑件顺手的小改造立刻开干'],
    fri_eve: ['周五傍晚不必赶工，挑件有趣的小实验顺手玩一玩', '周五下班前给灵感留点空白，做个轻巧原型试试水'],
    evening: ['晚风和丁香色调刚好，适合给界面调一调呼吸感', '入夜色调柔和下来，细调动效节奏与过渡手感正好'],
    late_night: ['夜色轻缓，想到什么零星灵感，先丢进来存着', '深夜灵光偶尔冒头，先写下两行提纲留给明天'],
  },
  deep_night: {
    morning: ['在深海静谧底色里开工，心无旁骛只看代码本身', '清晨深海最沉静，把今天最硬的一块拆成小步'],
    afternoon: ['午后切进深海模式，把复杂链路拆开一段段推演', '午后在静谧暗底里排查根因，视野干净无杂音'],
    fri_eve: ['周五傍晚沉下心收拢分支，确认稳妥再合上电脑', '周五傍晚核完最后一份变更，干干净净收官这一周'],
    evening: ['入夜后深海画室最顺眼，适合一口气攻克硬骨头', '夜晚切回深海专注场，把关键链路一次理顺'],
    late_night: ['深夜深海很安静，做完手头这一步就早点休息', '夜很深了，这儿替你守着静谧画布，收完尾便歇'],
  },
};

const IDLE_WHISPERS = {
  terracotta: '安静呆了一会儿，想到什么随时扔过来就行',
  porcelain: '不急，好方案常常是在放空的那半分钟冒出来的',
  lilac_mint: '这儿一直替你留着位子，慢慢想就好',
  deep_night: '光标停了一阵，是在构思下一段架构吗',
};

const MOTIONS = new Set(['off', 'subtle', 'standard', 'ultra']);
const WHISPER_MS = 30000;
const CURSOR_THROTTLE_MS = 60;
const CURSOR_RELEASE_MS = 1600;
const isFn = (x) => typeof x === 'function';
const ga = (e, k) => e?.getAttribute?.(k) || '';
const sa = (e, k, v) => { try { e?.setAttribute?.(k, String(v)); } catch {} };
const ra = (e, k) => { try { e?.removeAttribute?.(k); } catch {} };
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const fx = (v, d = 2) => Number(v).toFixed(d);
const pnow = () => (isFn(root.performance?.now) ? root.performance.now() : Date.now());

function isRmWhitelisted(h) {
  if (!h) return false;
  if (ga(h, 'data-ag-cs-ignore-rm') === '1') return true;
  const bm = ga(h, 'data-ag-borealis-motion').trim().toLowerCase();
  if (bm === 'full' || bm === 'standard' || bm === 'ultra') return true;
  const cm = ga(h, 'data-ag-cs-motion').trim().toLowerCase();
  return cm === 'standard' || cm === 'ultra';
}

function getMotionTier(doc) {
  const h = doc?.documentElement;
  if (ga(h, 'data-ag-cs-perf-mode') === 'performance') return 'off';
  const raw = (ga(h, 'data-ag-cs-motion') || ga(h, 'data-ag-borealis-motion')).trim().toLowerCase();
  let tier = raw === 'full' ? 'ultra' : raw === 'reduced' ? 'subtle' : (MOTIONS.has(raw) ? raw : 'ultra');
  if (tier === 'off' || tier === 'subtle') return tier;
  if (!isRmWhitelisted(h)) {
    try {
      if (isFn(root.matchMedia) && root.matchMedia('(prefers-reduced-motion: reduce)')?.matches) return 'subtle';
    } catch {}
  }
  return tier;
}

function isLivingActive(doc, isReduced, isSuspended) {
  if (isReduced || isSuspended || doc?.hidden) return false;
  const h = doc?.documentElement;
  if (ga(h, 'data-ag-cs-win-blur') === '1') return false;
  const t = getMotionTier(doc);
  return t === 'ultra' || t === 'standard';
}

function resolveTimeSlot(now) {
  const d = now instanceof Date ? now : new Date();
  const hr = d.getHours(), dow = d.getDay();
  if (dow === 5 && hr >= 17 && hr < 21) return 'fri_eve';
  if (hr >= 5 && hr < 11) return 'morning';
  if (hr >= 11 && hr < 18) return 'afternoon';
  if (hr >= 18 && hr < 23) return 'evening';
  return 'late_night';
}

function readLiveSwarmCount(doc) {
  try {
    const rs = mods.userProfile?.getSwarmLiveStats?.(doc);
    if (!rs || typeof rs !== 'object') return 0;
    const ids = Array.isArray(rs.activeIds) ? rs.activeIds.length : 0;
    const cnt = Math.max(0, Number(rs.activeCount) || 0, ids);
    return cnt > 0 ? cnt : (rs.hasRunning ? 1 : 0);
  } catch {
    return 0;
  }
}

function readQuotaLevels() {
  let g = null, p = null;
  try {
    const snap = root.__agBrQuotaSnapshot;
    if (snap && typeof snap === 'object') {
      g = snap.gemini?.pct5h ?? snap.gemini?.pct ?? null;
      p = snap.partner?.pct5h ?? snap.partner?.pct ?? null;
    }
    if (g == null && p == null) {
      const live = mods.prismCompat?.readLiveQuotas?.(null);
      if (live) {
        g = live.gemini?.pct5h ?? live.gemini?.pct ?? null;
        p = live.partner?.pct5h ?? live.partner?.pct ?? null;
      }
    }
  } catch {}
  const num = (v) => (v != null && Number.isFinite(Number(v)) ? clamp(Number(v), 0, 100) : null);
  return { gemini: num(g), partner: num(p) };
}

function pickLivingSubtitle(doc, opts = {}) {
  const preset = STUDIO_LINES[opts.preset] ? opts.preset : 'terracotta';
  const slot = resolveTimeSlot(opts.now);
  const swarmN = readLiveSwarmCount(doc);
  if (swarmN > 1) {
    return { text: `后台正有 ${swarmN} 条协作分支推进中，这儿先替你留片安静画布`, source: 'swarm', slot, preset };
  }
  if (swarmN === 1) {
    return { text: '后台有 1 项任务正在推进，也可以先在这里起个新思路', source: 'swarm', slot, preset };
  }
  const q = readQuotaLevels();
  if (q.gemini != null && q.partner != null && q.gemini >= 90 && q.partner >= 90) {
    return { text: '双池配额都很充裕，挑件想做很久的事慢慢打磨吧', source: 'quota', slot, preset };
  }
  if (q.gemini != null && q.gemini < 20 && (q.partner == null || q.partner >= 30)) {
    return { text: 'Gemini 窗口余量偏紧，轻量梳理可以先切去备选池', source: 'quota', slot, preset };
  }
  if (q.partner != null && q.partner < 20 && (q.gemini == null || q.gemini >= 30)) {
    return { text: 'Claude / GPT 窗口余量偏紧，先留给最关键的一步', source: 'quota', slot, preset };
  }
  if ((q.gemini != null && q.gemini < 20) || (q.partner != null && q.partner < 20)) {
    return { text: '主配额窗口偏紧，先把最核心的问题收束清楚再动手', source: 'quota', slot, preset };
  }
  const pool = (STUDIO_LINES[preset] || STUDIO_LINES.terracotta)[slot] || STUDIO_LINES.terracotta.afternoon;
  const idx = Math.abs(Number(opts.variant) || 0) % pool.length;
  return { text: pool[idx], source: 'studio', slot, preset };
}

function pickIdleWhisper(preset) {
  return IDLE_WHISPERS[preset] || IDLE_WHISPERS.terracotta;
}

function createLivingTitleController(doc, titleEl, hooks = {}) {
  const hh = mods.homeHelpers || {}, u = hh.u || {};
  const rect = u.rect || ((n) => n?.getBoundingClientRect?.() || null);
  const rAF = u.rAF || ((fn) => (isFn(root.requestAnimationFrame) ? root.requestAnimationFrame(fn) : 0));
  const cAF = u.cAF || ((id) => { if (id) root.cancelAnimationFrame?.(id); });
  const mkNode = u.mkNode || ((d, t, c, a, txt) => {
    const n = d.createElement(t);
    if (c) n.className = c;
    if (a) for (const [k, v] of Object.entries(a)) sa(n, k, v);
    if (txt != null) n.textContent = txt;
    return n;
  });

  const cs = [], rps = [];
  let titleIdx = 0, curTxt = LIVING_TITLES[0];
  let px = null, py = null, cur = 0, sw0 = -99999, swA = 0, swD = 0.95, raf = 0, pMs = 0, dead = false, dirty = true;
  let flipActive = false, flipT0 = 0, flipStag = 8, flipDur = 245, flipDelay0 = 44, flipEnterPx = 60, flipEndMs = 0;
  let outEl = null, outTmr = 0, fadeTmr = 0, lockedW = 0, rszTmr = 0;
  const setT = (fn, ms) => (isFn(root.setTimeout) ? root.setTimeout(fn, ms) : 0);
  const clrT = (id) => { if (id) root.clearTimeout?.(id); return 0; };
  function measureLockedWidth() {
    if (dead || !titleEl?.style || !isFn(doc?.createElement)) return 0;
    const vw = Number(root.innerWidth) || 1280, cs0 = isFn(root.getComputedStyle) ? root.getComputedStyle(titleEl) : null;
    const fsVal = cs0?.fontSize || `${fx(vw <= 820 ? clamp(vw * 0.096, 41, 68) : clamp(vw * 0.0827, 68, 139), 2)}px`;
    const ffVal = cs0?.fontFamily || 'var(--ag-borealis-sans, sans-serif)', host = doc.body || titleEl.parentElement;
    let maxW = 0;
    if (host && isFn(host.appendChild)) {
      const probe = doc.createElement('span');
      probe.setAttribute?.('aria-hidden', 'true');
      if (probe.style) probe.style.cssText = `position:fixed;left:-9999px;top:-9999px;visibility:hidden;pointer-events:none;display:inline-flex;align-items:baseline;white-space:nowrap;font-family:${ffVal};font-size:${fsVal};font-weight:620;font-variation-settings:"wght" 620,"ROND" 20,"wdth" 99,"opsz" 144;letter-spacing:-0.028em;line-height:0.96;transform:none;`;
      host.appendChild(probe);
      for (let ti = 0; ti < LIVING_TITLES.length; ti += 1) {
        const phrase = LIVING_TITLES[ti], parts = [];
        for (let i = 0; i < phrase.length; i += 1) {
          const sp = doc.createElement('span');
          if (phrase[i] === ' ') sp.className = 'ag-br-word-gap';
          else { sp.className = i === phrase.length - 1 ? 'ag-br-wing-char is-tail' : 'ag-br-wing-char'; sp.textContent = phrase[i]; }
          parts.push(sp);
        }
        if (isFn(probe.replaceChildren)) probe.replaceChildren(...parts);
        else { while (probe.firstChild) probe.removeChild(probe.firstChild); for (const p of parts) probe.appendChild(p); }
        const r = rect(probe); if (r && r.width > maxW) maxW = r.width;
      }
      probe.remove?.();
    }
    if (maxW > 40) { lockedW = Math.ceil(maxW + 2); titleEl.style.width = `${lockedW}px`; titleEl.style.minWidth = `${lockedW}px`; }
    return lockedW;
  }
  const onRsz = () => {
    rszTmr = clrT(rszTmr);
    rszTmr = setT(() => { rszTmr = 0; if (!dead) { measureLockedWidth(); dirty = true; } }, 160);
  };
  const clearOut = () => {
    outTmr = clrT(outTmr);
    if (outEl) { try { outEl.remove?.(); } catch {} outEl = null; }
  };
  const clearFlip = () => {
    clearOut();
    fadeTmr = clrT(fadeTmr);
    flipActive = false;
    flipEndMs = 0;
    if (titleEl) {
      ra(titleEl, 'data-ag-br-flipping');
      ra(titleEl, 'data-ag-br-fade');
    }
  };
  const stop = () => { cAF(raf); raf = 0; pMs = 0; };

  function buildChars(text, captureOut = false) {
    let prevNodes = null;
    if (captureOut && titleEl && cs.length) {
      prevNodes = [];
      for (let node = titleEl.firstChild; node; node = node.nextSibling) {
        if (node === outEl || ga(node, 'data-ag-br-title-out') === '1') continue;
        prevNodes.push(node);
      }
    }
    cs.length = 0;
    rps.length = 0;
    cur = 0;
    dirty = true;
    curTxt = String(text || LIVING_TITLES[0]);
    if (!titleEl) return null;
    const nodes = [];
    for (let i = 0; i < curTxt.length; i += 1) {
      if (curTxt[i] === ' ') {
        nodes.push(mkNode(doc, 'span', 'ag-br-word-gap', { 'aria-hidden': 'true' }));
        continue;
      }
      const ch = mkNode(doc, 'span', i === curTxt.length - 1 ? 'ag-br-wing-char is-tail' : 'ag-br-wing-char', null, curTxt[i]);
      nodes.push(ch);
      cs.push({ el: ch, i: cs.length, a: 0, sl: -1, op: 1, ly: 0, cx: 0, cy: 0, hr: false, st: false });
    }
    if (isFn(titleEl.replaceChildren)) titleEl.replaceChildren(...nodes);
    else {
      while (titleEl.firstChild) titleEl.removeChild(titleEl.firstChild);
      for (const n of nodes) titleEl.appendChild(n);
    }
    sa(titleEl, 'aria-label', curTxt);
    sa(titleEl, 'data-ag-br-title-idx', titleIdx);
    return prevNodes;
  }

  function spawnOutLayer(prevNodes) {
    clearOut();
    if (!titleEl || !prevNodes || !prevNodes.length) return;
    const wrap = mkNode(doc, 'span', 'ag-br-title-out', { 'aria-hidden': 'true', 'data-ag-br-title-out': '1' });
    let ci = 0;
    for (const node of prevNodes) {
      const isGap = typeof node.className === 'string' && node.className.includes('ag-br-word-gap');
      if (!isGap) {
        node.className = typeof node.className === 'string' && node.className.includes('is-tail')
          ? 'ag-br-title-out-char is-tail'
          : 'ag-br-title-out-char';
        if (node.style) {
          node.style.transform = '';
          node.style.opacity = '';
          node.style.fontVariationSettings = '';
          node.style.color = '';
          node.style.setProperty?.('--co-d', `${Math.min(ci * 8, 96)}ms`);
        }
        ci += 1;
      }
      wrap.appendChild(node);
    }
    titleEl.appendChild(wrap);
    outEl = wrap;
    const maxStag = Math.min(Math.max(ci - 1, 0) * 8, 96);
    outTmr = setT(clearOut, 135 + maxStag);
  }

  function measure() {
    dirty = false;
    for (const c of cs) {
      const r = rect(c.el);
      if (r && r.width > 0 && r.height > 0) {
        c.cx = r.left + r.width * 0.5;
        c.cy = r.top + r.height * 0.5 + c.a * 6 - c.ly;
        c.hr = true;
      } else c.hr = false;
    }
  }

  function step(now, snap) {
    if (dead || !cs.length) return false;
    const dt = pMs ? clamp((now - pMs) / 1000, 0.001, 0.05) : 0.016;
    pMs = now;
    const spc = hooks.getSpec?.();
    if (!spc) return false;
    const red = Boolean(hooks.isReduced?.()), [rr, rg, rb, ra0] = spc.wingRestRgba, [dr, dg, db] = spc.wingDyeRgb;
    const sig = (Number(root.innerWidth) || 1280) <= 820 ? 58 : 86, ts2 = 2 * sig * sig;
    for (let i = rps.length - 1; i >= 0; i -= 1) if ((now - rps[i].t0) / 1000 > rps[i].d) rps.splice(i, 1);
    const swE = (now - sw0) / 1000, swOn = !red && swE >= 0 && swE < swD, swF = (swE / swD) * Math.max(cs.length, 8) - 0.8;
    if (flipActive && (snap || red || now >= flipEndMs)) {
      flipActive = false;
      flipEndMs = 0;
      dirty = true;
      if (titleEl) ra(titleEl, 'data-ag-br-flipping');
      for (const c of cs) { c.op = 1; c.ly = 0; c.st = false; }
    }
    const fOn = flipActive && !snap && !red;
    if (!snap && !red && !fOn && px !== null && py !== null && dirty) measure();
    let live = rps.length > 0 || swOn || flipActive;
    for (const c of cs) {
      let tg = 0, sl = -1;
      if (!snap && !red && !fOn && px !== null && py !== null && c.hr) {
        const dx = px - c.cx, dy = (py - c.cy) * 1.15, g = Math.exp(-(dx * dx + dy * dy) / ts2);
        if (g > tg) { tg = g; sl = dx >= 0 ? -1 : -0.82; }
      }
      if (!snap && !red) {
        for (const rp of rps) {
          const el = (now - rp.t0) / 1000;
          if (el < 0 || el > rp.d) continue;
          const p = el / rp.d, env = p < 0.14 ? p / 0.14 : Math.pow(1 - (p - 0.14) / 0.86, 1.35);
          const w = 0.72 + p * 0.95, dI = c.i - rp.c, gk = Math.exp(-(dI * dI) / (2 * w * w)) * rp.a * env;
          if (gk > tg) { tg = gk; sl = dI >= 0 ? -1 : -0.78; }
        }
        if (swOn) {
          const dI = c.i - swF, gs = Math.exp(-(dI * dI) / 1.55) * swA * (0.35 + 0.65 * Math.sin((swE / swD) * Math.PI));
          if (gs > tg) tg = gs;
        }
      }
      c.a += (tg - c.a) * (snap ? 1 : Math.min(1, dt * (tg > c.a ? 16 : 7.5)));
      c.sl += (sl - c.sl) * (snap ? 1 : Math.min(1, dt * 10));
      let fK = 0, fDye = 0;
      if (fOn) {
        const u = clamp((now - (flipT0 + flipDelay0 + c.i * flipStag)) / flipDur, 0, 1);
        if (u <= 0) {
          c.op = 0;
          c.ly = flipEnterPx;
          fK = 1;
        } else if (u >= 1) {
          c.op = 1;
          c.ly = 0;
          fK = 0;
        } else {
          const spr = 1 - Math.exp(-4.8 * u) * Math.cos(u * Math.PI * 1.62);
          fK = 1 - spr;
          c.ly = flipEnterPx * fK;
          c.op = clamp(u / 0.34, 0, 1);
          fDye = Math.sin(u * Math.PI) * 0.42;
        }
        c.st = false;
      }
      const settled = !fOn && Math.abs(c.a - tg) <= 0.004 && Math.abs(c.sl - sl) <= 0.01 && c.op >= 0.999 && Math.abs(c.ly) < 0.01;
      const rest = settled && tg === 0;
      if (!settled) live = true;
      if (rest && c.st && !snap) continue;
      c.st = rest;
      const a = rest ? 0 : clamp(c.a, 0, 1), baseDye = Math.pow(a, 0.85), dye = clamp(baseDye + fDye * (1 - baseDye), 0, 1), s = c.el.style;
      // Zero-reflow variable axes: keep wght=620 and wdth=99 strictly locked during flip.
      const rond = fOn ? clamp(20 + fK * 80 + a * 60, 20, 100) : clamp(20 + a * 76, 8, 100);
      const slnt = clamp(-fK * 3.5 + a * 5 * c.sl, -8, 2);
      const grad = fOn ? clamp(-75 * fK + (1 - Math.abs(fK - 0.18) * 3.2 > 0 ? 40 * (1 - Math.abs(fK - 0.18) * 3.2) : 0) + a * 100, -75, 140) : clamp(a * 128, -75, 140);
      const sy = fOn ? clamp(1 - Math.max(0, fK) * 0.14, 0.86, 1.04) : 1;
      s.fontVariationSettings = `"wght" 620, "ROND" ${fx(rond, 1)}, "slnt" ${fx(slnt)}, "wdth" 99, "GRAD" ${fx(grad, 1)}, "opsz" 144`;
      s.transform = sy !== 1 ? `translate3d(0,${fx(-a * 6 + c.ly)}px,0) scaleY(${fx(sy, 3)})` : `translate3d(0,${fx(-a * 6 + c.ly)}px,0)`;
      s.color = `rgba(${Math.round(rr + (dr - rr) * dye)},${Math.round(rg + (dg - rg) * dye)},${Math.round(rb + (db - rb) * dye)},${fx(ra0 + (1 - ra0) * dye, 3)})`;
      if (c.op < 0.999) s.opacity = fx(c.op, 3); else if (s.opacity) s.opacity = '';
    }
    return live;
  }

  function loop() {
    if (dead || hooks.isSuspended?.() || hooks.isReduced?.() || raf) return;
    if (!isFn(root.requestAnimationFrame)) return void step(Date.now(), false);
    const tick = (ts) => {
      raf = 0;
      if (dead || hooks.isSuspended?.() || hooks.isReduced?.()) return;
      if (step(ts, false)) raf = rAF(tick);
      else pMs = 0;
    };
    raf = rAF(tick);
  }

  function triggerSweep(a = 0.85, d = 0.95) {
    if (dead || hooks.isSuspended?.() || hooks.isReduced?.()) return;
    sw0 = pnow();
    swA = Math.max(swA, a);
    swD = d;
    loop();
  }

  function setTitle(nextText, opts = {}) {
    if (dead) return curTxt;
    const t = String(nextText || LIVING_TITLES[0]);
    const found = LIVING_TITLES.indexOf(t);
    if (found >= 0) titleIdx = found;
    if (t === curTxt && cs.length) return curTxt;
    const wantFlip = Boolean(opts.manual || opts.animate);
    const tier = getMotionTier(doc);
    const richOk = (tier === 'ultra' || tier === 'standard') && !hooks.isReduced?.() && !hooks.isSuspended?.();
    stop();
    clearFlip();
    const prevNodes = buildChars(t, wantFlip && richOk);
    if (wantFlip && richOk) {
      const vw = Number(root.innerWidth) || 1280;
      const fs = vw <= 820 ? clamp(vw * 0.096, 41, 68) : clamp(vw * 0.0827, 68, 139);
      flipEnterPx = Math.round(fs * 0.52);
      flipDelay0 = 44;
      flipDur = 240;
      flipStag = 8;
      flipT0 = pnow();
      flipEndMs = flipT0 + flipDelay0 + Math.max(cs.length - 1, 0) * flipStag + flipDur;
      flipActive = true;
      if (titleEl) sa(titleEl, 'data-ag-br-flipping', '1');
      spawnOutLayer(prevNodes);
      pMs = flipT0;
      step(flipT0, false);
      loop();
    } else {
      step(pnow(), true);
      if (wantFlip && titleEl && !hooks.isSuspended?.()) {
        sa(titleEl, 'data-ag-br-fade', '1');
        fadeTmr = setT(() => { fadeTmr = 0; if (!dead && titleEl) ra(titleEl, 'data-ag-br-fade'); }, 140);
      } else if (opts.sweep !== false && richOk) {
        triggerSweep(0.88, 0.72);
      }
    }
    hooks.onFlip?.(curTxt, titleIdx, Boolean(opts.manual));
    return curTxt;
  }

  function nextTitle(opts = {}) {
    titleIdx = (titleIdx + 1) % LIVING_TITLES.length;
    return setTitle(LIVING_TITLES[titleIdx], opts);
  }

  const onDbl = (ev) => {
    if (dead) return;
    ev?.preventDefault?.();
    ev?.stopPropagation?.();
    root.__agBrAudio?.play?.('tap');
    nextTitle({ manual: true, animate: true, sweep: false });
  };

  if (titleEl) {
    if (titleEl.style) {
      titleEl.style.pointerEvents = 'auto';
      titleEl.style.cursor = 'pointer';
      titleEl.style.userSelect = 'none';
    }
    sa(titleEl, 'title', '双击翻牌切换标题');
    titleEl.addEventListener?.('dblclick', onDbl, false);
  }

  buildChars(LIVING_TITLES[0]);
  measureLockedWidth();
  if (isFn(root.addEventListener)) root.addEventListener('resize', onRsz, { passive: true });
  if (doc?.fonts?.ready?.then) doc.fonts.ready.then(() => { if (!dead) { measureLockedWidth(); dirty = true; } }).catch?.(() => {});

  return {
    getCount: () => cs.length,
    getTitle: () => curTxt,
    getTitleIndex: () => titleIdx,
    getLockedWidth: () => lockedW,
    isFlipping: () => flipActive,
    isRafActive: () => Boolean(raf),
    setTitle,
    nextTitle,
    invalidateLayout() { dirty = true; },
    setPointer(x, y) {
      if (x === px && y === py) return;
      px = x;
      py = y;
      if (x !== null || cs.some((c) => !c.st)) loop();
    },
    setIntroAt(ms, easeFn) {
      if (dead) return;
      if (flipActive || outEl) clearFlip();
      const ease = isFn(easeFn) ? easeFn : (v) => 1 - Math.pow(1 - v, 3);
      for (const c of cs) {
        const e = ease(clamp((ms - (280 + c.i * 22)) / 220, 0, 1));
        c.op = e;
        c.ly = 24 * (1 - e);
        c.st = false;
      }
      step(pnow(), false);
    },
    clearIntro() {
      clearFlip();
      dirty = true;
      for (const c of cs) { c.op = 1; c.ly = 0; c.st = false; c.el.style.opacity = ''; }
      step(pnow(), true);
    },
    triggerKey(a = 1) {
      if (dead || hooks.isSuspended?.() || hooks.isReduced?.()) return;
      rps.push({ c: cur, t0: pnow(), a, d: 0.62 });
      cur = (cur + 1) % Math.max(cs.length, 1);
      if (rps.length > 6) rps.shift();
      loop();
    },
    triggerSweep,
    snapRest() { stop(); clearFlip(); dirty = true; for (const c of cs) { c.op = 1; c.ly = 0; c.st = false; } step(pnow(), true); },
    stop() { stop(); clearFlip(); },
    destroy() {
      dead = true;
      rszTmr = clrT(rszTmr);
      try { root.removeEventListener?.('resize', onRsz, { passive: true }); } catch {}
      stop();
      clearFlip();
      try { titleEl?.removeEventListener?.('dblclick', onDbl, false); } catch {}
      if (titleEl?.style) { titleEl.style.width = ''; titleEl.style.minWidth = ''; }
      rps.length = 0;
      cs.length = 0;
    },
  };
}

function createHomeLivingController(doc, hooks = {}) {
  const setT = (fn, ms) => (isFn(root.setTimeout) ? root.setTimeout(fn, ms) : 0);
  const clrT = (id) => { if (id) root.clearTimeout?.(id); return 0; };
  const SEND_HOVER_SEL = `${hooks.sendSel || '[data-testid="send-button"],[data-testid="borealis-action-orb"],.ag-br-orb-btn,button[type="submit"]'},[data-testid="voice-live-pill"],[data-testid="voice-start-button"]`;

  let dead = false;
  let visitCount = 0;
  let variantIdx = 0;
  let lastSource = 'studio';
  let whisperTmr = 0;
  let whisperedThisVisit = false;
  let cursorTmr = 0;
  let lastCursorMs = 0;
  let cursorActive = false;
  let sendHovered = false;
  let sendWokeOrb = false;
  let flipTmr = 0;
  let flipGaze = false;
  let flipWokeOrb = false;

  const canAnimate = () => !dead && isLivingActive(doc, hooks.isReduced?.(), hooks.isSuspended?.());

  function disarmWhisper() {
    whisperTmr = clrT(whisperTmr);
  }

  function releaseCursorGaze() {
    cursorTmr = clrT(cursorTmr);
    if (cursorActive) {
      cursorActive = false;
      hooks.setGaze?.('cursor', null, null);
    }
  }

  function releaseTitleFlip() {
    flipTmr = clrT(flipTmr);
    if (flipGaze) {
      flipGaze = false;
      hooks.setGaze?.('hover', null, null);
    }
    if (flipWokeOrb) {
      flipWokeOrb = false;
      if (!hooks.isFocused?.() && !sendHovered) hooks.getOrb?.()?.setAiMode?.('idle');
    }
  }

  function onTitleFlip() {
    if (!canAnimate()) return;
    const orb = hooks.getOrb?.();
    if (!orb) return;
    releaseTitleFlip();
    const o = hooks.getOrbC?.();
    if (o && Number.isFinite(o.cx) && Number.isFinite(o.cy)) {
      flipGaze = true;
      hooks.setGaze?.('hover', o.cx - Math.max(190, (o.r || 68) * 3), o.cy - 8);
    }
    orb.setExpression?.('happy', false);
    if (orb.getSnapshot?.()?.aiMode === 'idle') {
      orb.setAiMode?.('wake');
      flipWokeOrb = true;
    }
    flipTmr = setT(releaseTitleFlip, 650);
  }

  function releaseSendHover() {
    if (!sendHovered) return;
    sendHovered = false;
    hooks.setGaze?.('send', null, null);
    if (sendWokeOrb) {
      sendWokeOrb = false;
      if (!hooks.isFocused?.()) hooks.getOrb?.()?.setAiMode?.('idle');
    }
  }

  function armWhisper() {
    disarmWhisper();
    if (dead || whisperedThisVisit || !canAnimate()) return;
    whisperTmr = setT(() => {
      whisperTmr = 0;
      if (dead || whisperedThisVisit || !canAnimate() || hooks.isBusy?.()) return;
      if (isFn(doc?.hasFocus) && !doc.hasFocus()) return;
      whisperedThisVisit = true;
      lastSource = 'whisper';
      const orb = hooks.getOrb?.();
      if (orb) {
        const played = orb.playAction?.('look_sideback_peek');
        if (!played) orb.setExpression?.('happy', false);
      }
      hooks.setSub?.(pickIdleWhisper(hooks.getPreset?.() || 'terracotta'), 0);
    }, WHISPER_MS);
  }

  function getRestSubtitle(opts = {}) {
    const picked = pickLivingSubtitle(doc, {
      preset: opts.preset || hooks.getPreset?.() || 'terracotta',
      variant: opts.variant != null ? opts.variant : variantIdx,
      now: opts.now,
    });
    lastSource = picked.source;
    return picked.text;
  }

  function onHomeEnter(isReturn) {
    if (dead) return;
    visitCount += 1;
    whisperedThisVisit = false;
    releaseCursorGaze();
    releaseSendHover();
    const tc = hooks.getTitleCtrl?.();
    if (isReturn && visitCount > 1 && tc?.nextTitle) {
      variantIdx += 1;
      tc.nextTitle({ manual: false, sweep: false });
    } else if (visitCount === 1 && tc?.setTitle) {
      tc.setTitle(LIVING_TITLES[0], { manual: false, sweep: false });
    }
    armWhisper();
  }

  function onStudioSwitch() {
    if (dead) return;
    variantIdx += 1;
    whisperedThisVisit = false;
    hooks.getTitleCtrl?.()?.nextTitle?.({ manual: false, sweep: true });
    armWhisper();
  }

  function noteActivity() {
    if (dead) return;
    if (!whisperedThisVisit) armWhisper();
  }

  function onPointerMove(ev) {
    if (!canAnimate() || hooks.isBusy?.() || !ev) return;
    const now = pnow();
    if (now - lastCursorMs < CURSOR_THROTTLE_MS) return;
    lastCursorMs = now;
    const o = hooks.getOrbC?.();
    if (!o || !Number.isFinite(o.cx) || !Number.isFinite(o.cy)) return;
    const dx = clamp((ev.clientX - o.cx) * 0.42, -220, 220);
    const dy = clamp((ev.clientY - o.cy) * 0.42, -220, 220);
    cursorActive = true;
    hooks.setGaze?.('cursor', o.cx + dx, o.cy + dy);
    cursorTmr = clrT(cursorTmr);
    cursorTmr = setT(releaseCursorGaze, CURSOR_RELEASE_MS);
  }

  function onPointerLeave() {
    releaseCursorGaze();
    releaseSendHover();
  }

  function onPointerOver(ev) {
    if (!canAnimate()) return;
    const btn = ev?.target?.closest?.(SEND_HOVER_SEL);
    if (!btn || sendHovered) return;
    const r = btn.getBoundingClientRect?.();
    if (!r || r.width <= 0) return;
    sendHovered = true;
    hooks.setGaze?.('send', r.left + r.width * 0.5, r.top + r.height * 0.5);
    const orb = hooks.getOrb?.();
    if (orb) {
      orb.setExpression?.('happy', false);
      if (orb.getSnapshot?.()?.aiMode === 'idle') {
        orb.setAiMode?.('wake');
        sendWokeOrb = true;
      }
    }
  }

  function onPointerOut(ev) {
    if (!sendHovered) return;
    const curBtn = ev?.target?.closest?.(SEND_HOVER_SEL);
    if (!curBtn) return;
    if (ev.relatedTarget && curBtn.contains?.(ev.relatedTarget)) return;
    releaseSendHover();
  }

  function syncMotion() {
    if (!canAnimate()) {
      disarmWhisper();
      releaseCursorGaze();
      releaseSendHover();
      releaseTitleFlip();
    } else if (!whisperedThisVisit && !whisperTmr) {
      armWhisper();
    }
  }

  function disarm() {
    disarmWhisper();
    releaseCursorGaze();
    releaseSendHover();
    releaseTitleFlip();
  }

  function getState() {
    const tc = hooks.getTitleCtrl?.();
    return {
      title: tc?.getTitle?.() || LIVING_TITLES[0],
      titleIndex: tc?.getTitleIndex?.() ?? 0,
      subtitleSource: lastSource,
      visitCount,
      whisperArmed: Boolean(whisperTmr),
      whisperFired: whisperedThisVisit,
      cursorGaze: cursorActive,
      sendHover: sendHovered,
      motionTier: getMotionTier(doc),
      titleWidthPx: tc?.getLockedWidth?.() ?? 0,
      titleFlip: Boolean(tc?.isFlipping?.()),
      rafActive: Boolean(tc?.isRafActive?.()),
      eyeEngine: 'orb-v7-native-shader',
      nativeAutoBlink: true,
    };
  }

  function bindHost(homeEl, listen) {
    if (!homeEl || !isFn(listen)) return;
    const pas = { passive: true };
    listen(homeEl, 'pointerover', (ev) => { if (!dead && !hooks.isSuspended?.()) onPointerOver(ev); }, pas);
    listen(homeEl, 'pointerout', (ev) => { if (!dead) onPointerOut(ev); }, pas);
  }

  function destroy() {
    if (dead) return;
    dead = true;
    disarm();
  }

  return {
    getRestSubtitle,
    onHomeEnter,
    onStudioSwitch,
    onTitleFlip,
    noteActivity,
    bindHost,
    onPointerMove,
    onPointerLeave,
    onPointerOver,
    onPointerOut,
    syncMotion,
    disarm,
    getState,
    destroy,
  };
}

mods.homeLiving = {
  LIVING_TITLES,
  STUDIO_LINES,
  IDLE_WHISPERS,
  getMotionTier,
  isLivingActive,
  pickLivingSubtitle,
  pickIdleWhisper,
  createLivingTitleController,
  createHomeLivingController,
};
})(typeof window !== 'undefined' ? window : globalThis);
