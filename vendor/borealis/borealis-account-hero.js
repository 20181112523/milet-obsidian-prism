(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned';
  const STYLE_ID = 'ag-br-account-hero-css', HERO_ID = 'ag-br-account-hero';
  const SO_A = 'data-ag-br-signout', CD_A = 'data-ag-br-account-card', PR_A = 'data-ag-br-settings-profile', SP_A = 'data-ag-br-sp-orig';
  const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const ACC_RE = /^\s*(account|账户|账号|帳號|帐户)\s*$/i;
  const SO_RE = /^\s*(sign\s*out|log\s*out|退出登录|退出账号|登出|注销)\s*$/i;
  const PRIV_RE = /(hide\s+name|hide\s+email|name\s+and\s+email|隐藏姓名|隐藏名称|隐藏邮箱|隐私模式)/i;
  const PLAN_RE = /(google\s+ai\s+(?:ultra|pro|standard|enterprise)|google\s+one\s+ai\s+premium|ai\s+ultra|ai\s+pro|team\s+(?:standard|premium)|enterprise|free\s+plan)/i;
  const PLINE_RE = /(?:your\s+plan|current\s+plan|当前方案|订阅方案|我的方案)\s*[:：]\s*([^\n\r]+)/i;
  const PROW_RE = /(your\s+plan|current\s+plan|subscription|当前方案|订阅方案|我的方案|套餐|email|电子邮箱|邮箱)/i;
  const IMG_RE = /^(?:https?:|data:image\/|blob:)/i;
  const TONES = Object.freeze(['#1a73e8', '#0b8043', '#d93025', '#f29900', '#8e24aa', '#00897b']);

  const AN = ':is($pring,$pg,$ps1,$ps2,$ps3,$ps4,$ps5,$ps6,$pname,$pemail,$pmeta)';
  const H = 'html[data-ag-theme-id="borealis"]', B = `${H} #ag-br-account-hero`, HA = `${H}:not(#_) #ag-br-account-hero`, HF = `${H}:not(#_):not(#_):not(#_)`;
  const E = 'cubic-bezier(0.37,0,0.63,1)', CB = 'cubic-bezier(0.22,1.18,0.36,1)', CE = 'cubic-bezier(0.22,1,0.36,1)', SB = ':is([data-testid="settings-sidebar"],div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"])';
  const HERO_CSS = [
    '@keyframes agBrAhRingIn{0%{opacity:0;transform:scale(0.76)}100%{opacity:1;transform:scale(1)}}',
    '@keyframes agBrAhBloom{0%{opacity:0;$tvar(--bx,0px),var(--by,0px),0) scale(0.32) rotate(var(--br,-18deg))}100%{opacity:1;$t0,0,0) scale(1) rotate(0deg)}}',
    '@keyframes agBrAhRise{0%{opacity:0;$t0,10px,0)}100%{opacity:1;$t0,0,0)}}',
    '@keyframes agBrAhFloatA{0%,100%{$t0,0,0) rotate(-15deg)}50%{$t-4px,-11px,0) rotate(-3deg)}}',
    '@keyframes agBrAhFloatB{0%,100%{$t0,0,0) scale(0.95) rotate(0deg)}50%{$t5px,-10px,0) scale(1.1) rotate(16deg)}}',
    '@keyframes agBrAhFloatC{0%,100%{$t0,0,0) rotate(0deg)}50%{$t-5px,9px,0) rotate(22deg)}}',
    '@keyframes agBrAhFloatD{0%,100%{$t0,0,0) rotate(10deg)}50%{$t6px,-12px,0) rotate(22deg)}}',
    `${HF} #ag-br-account-hero.ag-br-account-hero{--ah-c1:#2b4470;--ah-c2:#5c4329;--ah-c3:#254d3d;--ah-c4:#413569;--ah-c5:#5e303b;--ah-c6:#2d4775;--ah-pb:rgba(91,155,255,0.16);--ah-pi:#9cc4ff;position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;margin:4px 0 18px;padding:30px 24px 26px;border:0$!;$r24px$!;$bsf)$!;box-shadow:var(--b-is)$!;color:var(--b-i1)$!;overflow:hidden;box-sizing:border-box;font-family:var(--b-fn)$!}`,
    `${HF}:is([data-ag-borealis-polarity="light"],[data-ag-cs-theme="light"],.theme-light) #ag-br-account-hero.ag-br-account-hero{--ah-c1:#c7dcff;--ah-c2:#f7d3ae;--ah-c3:#bce8ce;--ah-c4:#ddd2fb;--ah-c5:#f9ccd4;--ah-c6:#cfe2ff;--ah-pb:#e6efff;--ah-pi:#1e50d6}`,
    `${B} *{box-sizing:border-box}${B} $pstage{position:relative;width:320px;max-width:100%;height:112px;$f}`,
    `${HA} $pring{position:relative;z-index:2;width:88px;height:88px;padding:4px;$r999px;$bcv);box-shadow:var(--b-e1);$f;$aRingIn 460ms ${CB} both$!}`,
    `${B} $pav-btn{position:relative;width:80px;height:80px;padding:0;margin:0;border:0$!;$r999px;background:transparent$!;box-shadow:none$!;cursor:pointer;display:block;overflow:hidden;outline:0;transition:transform 220ms var(--b-sp)}`,
    `${B} $pav-btn:hover:not(:disabled){transform:scale(1.03)}${B} $pav-btn:active:not(:disabled){transform:scale(0.97)}${B} $pav-btn:focus-visible{box-shadow:0 0 0 2.5px var(--b-ac)$!}${B} $pav-btn:disabled{cursor:default}`,
    `${B} $pav{width:80px;height:80px;$r999px;overflow:hidden;$f;font-size:30px;font-weight:600;letter-spacing:-0.02em;color:#fff;user-select:none}`,
    `${B} $pav[data-privacy="1"]{$bwl)$!;color:var(--b-i2)$!}`,
    `${B} $pcam{position:absolute;inset:0;$r999px;background:rgba(16,18,24,0.48);color:#fff;$f;opacity:0;pointer-events:none;transition:opacity 180ms ease}`,
    `${B} $pav-btn:is(:hover,:focus-visible):not(:disabled) $pcam{opacity:1}${B} $pav-btn[data-privacy="1"] $pcam{display:none$!}`,
    `${B} :is($pcam-ic,$pmask-ic){fill:none;stroke:currentColor;stroke-linecap:round;stroke-linejoin:round;display:block}${B} $pcam-ic{width:22px;height:22px;stroke-width:1.8}${B} $pmask-ic{width:34px;height:34px;stroke-width:1.7}${B} $pimg{width:100%;height:100%;object-fit:cover;display:block;$r999px}${B} $pgeo{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;overflow:visible}`,
    `${HA} $pg{transform-box:fill-box;transform-origin:center;$aBloom 540ms ${CB} var(--bd,60ms) both$!;transition:translate 380ms ${CB},scale 380ms ${CB}}`,
    `${B} $pg1{--bx:88px;--by:22px;--br:-24deg;--bd:60ms;--hx:-9px;--hy:-6px}${B} $pg2{--bx:72px;--by:-16px;--br:22deg;--bd:110ms;--hx:-8px;--hy:5px}${B} $pg3{--bx:56px;--by:24px;--br:-18deg;--bd:160ms;--hx:-6px;--hy:-8px}`,
    `${B} $pg4{--bx:-76px;--by:18px;--br:26deg;--bd:85ms;--hx:9px;--hy:-6px}${B} $pg5{--bx:-90px;--by:-18px;--br:-22deg;--bd:145ms;--hx:8px;--hy:6px}${B} $pg6{--bx:-58px;--by:-22px;--br:18deg;--bd:205ms;--hx:7px;--hy:8px}`,
    `${B} $pstage:hover $pg{translate:var(--hx,0px) var(--hy,0px);scale:1.09}${HA} :is($ps1,$ps2,$ps3,$ps4,$ps5,$ps6){transform-box:fill-box;transform-origin:center}`,
    `${HA} $ps1{fill:var(--ah-c1);$aFloatA 3.4s ${E} 0s infinite both$!}${HA} $ps2{fill:var(--ah-c2);$aFloatB 3.1s ${E} 0.14s infinite both$!}`,
    `${HA} $ps3{fill:var(--ah-c3);$aFloatC 4.0s ${E} 0.24s infinite both$!}${HA} $ps4{fill:var(--ah-c4);$aFloatD 3.8s ${E} 0.08s infinite both$!}`,
    `${HA} $ps5{fill:var(--ah-c5);$aFloatA 3.5s ${E} 0.2s infinite both$!}${HA} $ps6{fill:var(--ah-c6);$aFloatB 3.2s ${E} 0.28s infinite both$!}`,
    `${HA} :is($pname,$pemail){max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}`,
    `${HA} $pname{margin-top:12px;font-size:21px;line-height:1.25;font-weight:600;letter-spacing:-0.02em;color:var(--b-i1);$aRise 420ms ${CE} 110ms both$!}`,
    `${HA} $pemail{margin-top:3px;font-size:13px;line-height:1.4;font-weight:450;color:var(--b-i2);$aRise 420ms ${CE} 165ms both$!}`,
    `${HA} $pmeta{margin-top:12px;$i;justify-content:center;flex-wrap:wrap;gap:8px;$aRise 440ms ${CE} 220ms both$!}`,
    `${B} $pplan{$i;gap:6px;padding:5px 13px;$r999px;background:var(--ah-pb);color:var(--ah-pi);font-size:12px;line-height:1.2;font-weight:580;letter-spacing:0.005em}`,
    `${B} $preset{$i;gap:4px;padding:5px 11px;border:0$!;$r999px$!;$bwl)$!;color:var(--b-i2)$!;box-shadow:none$!;font-size:11.5px;line-height:1.2;font-weight:540;cursor:pointer;transition:background-color 140ms ease,color 140ms ease}`,
    `${B} $preset:hover{$bhv)$!;color:var(--b-i1)$!}${B} :is($pplan,$preset,$pmeta)[hidden]{display:none$!}${B} $ppstar{width:12px;height:12px;fill:currentColor;display:block;flex:none}`,
    `${HF} #ag-br-account-hero[data-suspended="1"] ${AN},${HF}:is([data-ag-cs-win-blur="1"],[data-ag-borealis-motion="off"],[data-ag-cs-motion="off"],[data-ag-cs-perf-mode="performance"]) #ag-br-account-hero ${AN}{animation:none$!;transition:none$!}`,
    `${HF} [${CD_A}="1"]{$bsf)$!;border:0$!;$r16px$!;box-shadow:var(--b-is)$!;padding:14px 16px$!;color:var(--b-i1)$!}`,
    `${HF} button[${SO_A}="1"]{$bcs)$!;border:0$!;$r999px$!;box-shadow:none$!;color:var(--b-cr)$!;padding:7px 18px$!;font-weight:560$!;transition:background-color .15s,color .15s,transform .16s var(--b-sp)$!}`,
    `${HF} button[${SO_A}="1"]:hover{$bcr)$!;color:var(--b-sf)$!}${HF} button[${SO_A}="1"]:active{transform:scale(0.97)$!}`,
    `${HF} ${SB} [${PR_A}="1"]{$bsf)$!;border:0$!;$r14px$!;box-shadow:var(--b-is)$!;padding:8px 10px$!;margin:6px 0 2px$!;height:auto$!;min-height:46px$!;transition:background-color 140ms ease,box-shadow 160ms ease$!}`,
    `${HF} ${SB} [${PR_A}="1"]:hover{$bhv)$!}`,
    `${H} [${PR_A}="1"] .ag-br-kit-lead,${H} [${SP_A}="1"]{display:none$!}`,
    `${H} .ag-br-sp-av{width:30px;height:30px;min-width:30px;$r999px;overflow:hidden;$i;justify-content:center;flex:none;font-size:12.5px;font-weight:600;color:#fff;user-select:none}`,
    `${H} .ag-br-sp-av[data-privacy="1"]{$bwl)$!;color:var(--b-i2)$!}${H} .ag-br-sp-av img{width:100%;height:100%;object-fit:cover;display:block;$r999px}${H} .ag-br-sp-av svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block}`,
    `@media (prefers-reduced-motion:reduce){${HF}:not([data-ag-cs-ignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([data-ag-cs-motion="standard"]):not([data-ag-cs-motion="ultra"]) #ag-br-account-hero ${AN}{animation:none$!;transition:none$!}}`,
  ].join('\n').replace(/\$!/g, '!important').replace(/\$p/g, '.ag-br-ah-').replace(/\$t/g, 'transform:translate3d(')
    .replace(/\$a/g, 'animation:agBrAh').replace(/\$r/g, 'border-radius:')
    .replace(/\$f/g, 'display:flex;align-items:center;justify-content:center').replace(/\$b/g, 'background:var(--b-')
    .replace(/\$i/g, 'display:inline-flex;align-items:center');

  const safe = (f) => { try { return f(); } catch {} };
  const ga = (n, k) => safe(() => n?.getAttribute?.(k)) ?? '';
  const sa = (n, k, v) => safe(() => n?.setAttribute?.(k, String(v)));
  const ra = (n, k) => safe(() => n?.removeAttribute?.(k));
  const qs = (n, s) => safe(() => n?.querySelector?.(s)) || null;
  const qsa = (n, s) => { const r = safe(() => n?.querySelectorAll?.(s)); return r ? Array.from(r) : []; };
  const mk = (d, t, c, x) => { const e = d.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
  const mkS = (d, t, a) => {
    const n = typeof d.createElementNS === 'function' ? d.createElementNS(SVG_NS, t) : d.createElement(t);
    if (a) for (const [k, v] of Object.entries(a)) sa(n, k, v);
    return n;
  };
  const isZh = (d) => {
    const l = String(ga(d?.documentElement, 'data-ag-cs-lang') || d?.documentElement?.lang || '').toLowerCase();
    return l.startsWith('zh') || /[\u4e00-\u9fff]/.test(String(qs(d, '[data-testid="settings-sidebar"], [data-ag-cs-settings-nav="1"]')?.textContent || ''));
  };
  const toneOf = (seed) => {
    let h = 0; const s = String(seed || 'U').toLowerCase();
    for (let i = 0; i < s.length; i += 1) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    return TONES[h % TONES.length];
  };
  const initOf = (nm, em) => { const c = Array.from(String(nm || em || 'U').trim())[0] || 'U'; return /[a-z]/i.test(c) ? c.toUpperCase() : c; };
  const planScore = (p) => {
    const s = String(p || '').trim();
    if (!s) return 0;
    if (/google\s+ai\s+ultra/i.test(s)) return 100;
    if (/google\s+(?:ai|one)\s+(?:pro|premium|standard|enterprise)/i.test(s)) return 90;
    if (/(?:ai\s+ultra|team\s+premium|enterprise)/i.test(s)) return 80;
    if (/(?:ai\s+pro|team\s+standard)/i.test(s)) return 70;
    if (/ultra/i.test(s)) return 65;
    return /^(?:pro|standard|free|plus|basic)$/i.test(s) ? 25 : 45;
  };
  const bestPlan = (dp, rp) => {
    const c = dp ? [{ t: dp, s: planScore(dp) + 15 }] : [];
    for (const p of (rp || [])) c.push({ t: p, s: planScore(p) });
    c.sort((a, b) => b.s - a.s);
    return c[0]?.t || '';
  };
  const isOn = (e) => Boolean(e && (e.checked === true || ga(e, 'aria-checked') === 'true' || ga(e, 'data-state') === 'checked' || (typeof e.hasAttribute === 'function' && e.hasAttribute('data-checked') && ga(e, 'data-checked') !== 'false')));
  const findPriv = (sc) => {
    if (!sc) return { found: false, checked: false, el: null };
    for (const sw of qsa(sc, '[role="switch"], input[type="checkbox"]')) {
      const t = [ga(sw, 'aria-label'), ga(sw, 'title'), sw.parentElement?.textContent, sw.parentElement?.parentElement?.textContent].filter(Boolean).join(' ');
      if (PRIV_RE.test(t)) return { found: true, checked: isOn(sw), el: sw };
    }
    return { found: false, checked: false, el: null };
  };
  const findHost = (d) => {
    const sc = qs(d, '[data-testid="settings-main-scroller"]');
    const sb = qs(d, '[data-testid="settings-sidebar"], div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"]');
    const dl = sc?.closest?.('div[role="dialog"]') || sb?.closest?.('div[role="dialog"]') || qs(d, 'div[role="dialog"][data-ag-cs-settings-dlg="1"]');
    return { dl, sb, mn: sc || (dl ? (qs(dl, '[data-testid="settings-main-scroller"]') || dl) : null) };
  };
  const findSo = (sc) => (sc ? qsa(sc, 'button').find((b) => !b.closest?.(`#${HERO_ID}`) && SO_RE.test(String(b.textContent || ga(b, 'aria-label') || '').trim())) || null : null);

  function isAccTab(sb, mn) {
    if (!mn) return false;
    if (sb) {
      const ni = qsa(sb, '[data-testid^="settings-nav-item-"]'), its = ni.length ? ni : qsa(sb, 'nav button, nav a, [role="tab"]');
      let oth = false;
      for (const it of its) {
        const act = ['page', 'true'].includes(ga(it, 'aria-current')) || ga(it, 'aria-selected') === 'true'
          || ga(it, 'data-active') === 'true' || ga(it, 'data-selected') === 'true' || ga(it, 'data-state') === 'active'
          || ga(it, 'data-ag-cs-nav-active') === '1' || /\b(?:bg-sidebar-secondary|bg-secondary|bg-accent|is-active|active)\b/.test(String(it.className || ''));
        if (!act) continue;
        const tid = ga(it, 'data-testid'), txt = String(it.textContent || '').trim();
        if (/account/i.test(tid) || ACC_RE.test(txt)) return true;
        if (tid || txt) oth = true;
      }
      if (oth) return false;
    }
    if (qsa(mn, 'h1, h2').some((h) => !h.closest?.(`#${HERO_ID}`) && ACC_RE.test(String(h.textContent || '').trim()))) return true;
    return Boolean(findSo(mn) && (findPriv(mn).found || PROW_RE.test(String(mn.textContent || ''))));
  }

  function domPlan(mn) {
    if (!mn) return '';
    for (const el of qsa(mn, 'div, span, p, h3, h4')) {
      if (el.closest?.(`#${HERO_ID}`) || el.children?.length > 2) continue;
      const t = String(el.textContent || '').trim();
      if (!t || t.length > 96) continue;
      const lm = PLINE_RE.exec(t);
      if (lm) {
        const cl = lm[1].replace(/\s*(?:manage|upgrade|管理|升级).*$/i, '').replace(/\s+/g, ' ').trim();
        if (cl) { const ex = PLAN_RE.exec(cl); return ex ? ex[0].replace(/\s+/g, ' ').trim() : cl.slice(0, 40); }
      }
    }
    const pm = PLAN_RE.exec(String(mn.textContent || ''));
    return pm ? pm[0].replace(/\s+/g, ' ').trim() : '';
  }

  function readDom(mn, sb) {
    let email = '', name = '', av = '', plan = domPlan(mn);
    for (const sc of [mn, sb].filter(Boolean)) {
      if (!av) {
        const im = qsa(sc, 'img').find((n) => !n.closest?.(`#${HERO_ID}`) && !n.closest?.('.ag-br-sp-av') && IMG_RE.test(String(n.getAttribute?.('src') || n.src || '')));
        if (im) av = String(im.getAttribute?.('src') || im.src || '').trim();
      }
      const raw = String(sc.textContent || '');
      if (!email) { const em = EMAIL_RE.exec(raw); if (em) email = em[0]; }
      if (!plan) { const pm = PLAN_RE.exec(raw); if (pm) plan = pm[0].replace(/\s+/g, ' ').trim(); }
    }
    if (!name && email) {
      for (const el of (sb ? qsa(sb, 'span, div, p') : [])) {
        if (el.children?.length) continue;
        const t = String(el.textContent || '').trim();
        if (t && t !== email && !EMAIL_RE.test(t) && t.length <= 40 && el.parentElement?.textContent?.includes(email)) { name = t; break; }
      }
      if (!name) name = email.split('@')[0];
    }
    return { name, email, av, plan };
  }

  const mkIcon = (d, cls, vb, items) => {
    const s = mkS(d, 'svg', { class: cls, viewBox: vb, 'aria-hidden': 'true' });
    for (const [t, a] of items) s.appendChild(mkS(d, t, a));
    return s;
  };
  const geoSvg = (d) => {
    const s = mkS(d, 'svg', { class: 'ag-br-ah-geo', viewBox: '0 0 320 112', 'aria-hidden': 'true' });
    const sh = [
      ['g1', 'rect', { class: 'ag-br-ah-s1', x: 32, y: 26, width: 26, height: 11, rx: 5.5 }],
      ['g2', 'path', { class: 'ag-br-ah-s2', d: 'M74 62 C75.5 67.2 78.3 70 83.5 71.5 C78.3 73 75.5 75.8 74 81 C72.5 75.8 69.7 73 64.5 71.5 C69.7 70 72.5 67.2 74 62 Z' }],
      ['g3', 'circle', { class: 'ag-br-ah-s3', cx: 92, cy: 25, r: 5.5 }],
      ['g4', 'path', { class: 'ag-br-ah-s4', d: 'M242 18 C245.5 18 247.2 21.4 250 22.6 C252.8 23.8 256.2 23.2 257.4 26.6 C258.6 30 255.8 32.2 255.8 35.6 C255.8 39 258.6 41.2 257.4 44.6 C256.2 48 252.8 47.4 250 48.6 C247.2 49.8 245.5 53.2 242 53.2 C238.5 53.2 236.8 49.8 234 48.6 C231.2 47.4 227.8 48 226.6 44.6 C225.4 41.2 228.2 39 228.2 35.6 C228.2 32.2 225.4 30 226.6 26.6 C227.8 23.2 231.2 23.8 234 22.6 C236.8 21.4 238.5 18 242 18 Z' }],
      ['g5', 'rect', { class: 'ag-br-ah-s5', x: 262, y: 66, width: 22, height: 9.5, rx: 4.75 }],
      ['g6', 'path', { class: 'ag-br-ah-s6', d: 'M224 72 C225 75.6 226.9 77.5 230.5 78.5 C226.9 79.5 225 81.4 224 85 C223 81.4 221.1 79.5 217.5 78.5 C221.1 77.5 223 75.6 224 72 Z' }],
    ];
    for (const [gc, t, a] of sh) { const g = mkS(d, 'g', { class: `ag-br-ah-g ag-br-ah-${gc}` }); g.appendChild(mkS(d, t, a)); s.appendChild(g); }
    return s;
  };
  const maskSvg = (d, c) => mkIcon(d, c || 'ag-br-ah-mask-ic', '0 0 24 24', [
    ['path', { d: 'M12 3.5L5.5 6.2V11.4C5.5 15.6 8.3 19.2 12 20.5C15.7 19.2 18.5 15.6 18.5 11.4V6.2L12 3.5Z' }],
    ['circle', { cx: 12, cy: 10.2, r: 2.1 }], ['path', { d: 'M8.8 15.4C9.5 14 10.7 13.3 12 13.3C13.3 13.3 14.5 14 15.2 15.4' }],
  ]);
  const camSvg = (d) => mkIcon(d, 'ag-br-ah-cam-ic', '0 0 24 24', [
    ['path', { d: 'M4 8.5C4 7.4 4.9 6.5 6 6.5H8.1L9.4 4.8C9.8 4.3 10.4 4 11 4H13C13.6 4 14.2 4.3 14.6 4.8L15.9 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z' }],
    ['circle', { cx: 12, cy: 13, r: 3.3 }],
  ]);
  const starSvg = (d) => mkIcon(d, 'ag-br-ah-pstar', '0 0 16 16', [['path', { d: 'M8 1.5C8.7 5.2 10.8 7.3 14.5 8C10.8 8.7 8.7 10.8 8 14.5C7.3 10.8 5.2 8.7 1.5 8C5.2 7.3 7.3 5.2 8 1.5Z' }]]);
  const boxOf = (mn) => { const f = mn?.firstElementChild; return f && f.id !== HERO_ID && f.tagName === 'DIV' && f.children?.length > 0 ? f : mn; };

  function createAccountHeroController(doc, opts = {}) {
    let dead = false, stEl = null, hEl = null, avBtn = null, avBox = null, nmEl = null, emEl = null, mtEl = null, plEl = null, plTxt = null, rsBtn = null;
    let badUrl = '', lKey = '', lSp = '', lPol = 'dark', susp = false, obs = null, oRoot = null, moT = 0, dfT = 0, spAv = null, spOg = null, unsub = null, evFn = null;
    const tSo = new Set(), tCd = new Set(), tPr = new Set(), lsns = [];
    const dbg = { active: false, mounted: false, hiddenPrivacy: false, hasAvatarImg: false, hasCustomAvatar: false, nameMasked: false, planLabel: '', signOutTagged: false, profileCardTagged: false, observerActive: false };

    const syncT = (set, attr, nodes) => {
      const nx = new Set(nodes);
      for (const o of Array.from(set)) if (!nx.has(o) || o.isConnected === false) { ra(o, attr); set.delete(o); }
      for (const n of nx) { if (ga(n, attr) !== '1') sa(n, attr, '1'); set.add(n); }
    };
    const hid = (e, h) => { if (!e) return; e.hidden = Boolean(h); if (h) sa(e, 'hidden', ''); else ra(e, 'hidden'); };
    const paused = () => {
      if (susp || doc?.hidden || opts.isSuspended?.() === true) return true;
      const h = doc?.documentElement;
      return ga(h, 'data-ag-cs-win-blur') === '1' || ga(h, 'data-ag-borealis-motion') === 'off' || ga(h, 'data-ag-cs-motion') === 'off' || ga(h, 'data-ag-cs-perf-mode') === 'performance';
    };
    const onAv = () => { if (dead) return; badUrl = ''; lKey = ''; lSp = ''; sync(lPol, susp); };
    const subAv = () => { if (!unsub && typeof mods.userProfile?.onAvatarChange === 'function') unsub = mods.userProfile.onAvatarChange(onAv); };
    subAv();
    const evN = mods.userProfile?.EVENT_NAME || 'ag-br-avatar-change';
    if (typeof root.addEventListener === 'function') { evFn = onAv; safe(() => root.addEventListener(evN, evFn, false)); }

    function ensStyle() {
      if (dead || !doc?.head) return;
      if (!stEl || stEl.isConnected === false) {
        stEl = doc.getElementById?.(STYLE_ID) || mk(doc, 'style');
        if (!stEl.id) { stEl.id = STYLE_ID; sa(stEl, OWNED, '1'); }
        if (stEl.parentNode !== doc.head) doc.head.appendChild(stEl);
      }
      if (stEl.textContent !== HERO_CSS) stEl.textContent = HERO_CSS;
    }

    function ensHero() {
      if (hEl) return hEl;
      hEl = mk(doc, 'section', 'ag-br-account-hero'); hEl.id = HERO_ID; sa(hEl, OWNED, '1'); sa(hEl, 'data-testid', 'borealis-account-hero');
      const st = mk(doc, 'div', 'ag-br-ah-stage'), rg = mk(doc, 'div', 'ag-br-ah-ring');
      avBtn = mk(doc, 'button', 'ag-br-ah-av-btn'); avBtn.type = 'button'; sa(avBtn, 'data-testid', 'borealis-avatar-upload-btn');
      avBox = mk(doc, 'div', 'ag-br-ah-av');
      const cm = mk(doc, 'span', 'ag-br-ah-cam'); sa(cm, 'aria-hidden', 'true'); cm.appendChild(camSvg(doc));
      avBtn.appendChild(avBox); avBtn.appendChild(cm);
      avBtn.addEventListener?.('click', (e) => { safe(() => e?.stopPropagation?.()); if (!dead && !avBtn.disabled && !dbg.hiddenPrivacy) safe(() => mods.userProfile?.pickCustomAvatar?.(doc)); });
      rg.appendChild(avBtn); st.appendChild(geoSvg(doc)); st.appendChild(rg);
      nmEl = mk(doc, 'div', 'ag-br-ah-name'); emEl = mk(doc, 'div', 'ag-br-ah-email'); mtEl = mk(doc, 'div', 'ag-br-ah-meta');
      plEl = mk(doc, 'div', 'ag-br-ah-plan'); plTxt = mk(doc, 'span', 'ag-br-ah-plan-txt');
      plEl.appendChild(starSvg(doc)); plEl.appendChild(plTxt); hid(plEl, true);
      rsBtn = mk(doc, 'button', 'ag-br-ah-reset'); rsBtn.type = 'button'; sa(rsBtn, 'data-testid', 'borealis-avatar-reset-btn'); hid(rsBtn, true);
      rsBtn.addEventListener?.('click', (e) => { safe(() => e?.stopPropagation?.()); if (!dead) safe(() => mods.userProfile?.clearCustomAvatar?.(doc)); });
      mtEl.appendChild(plEl); mtEl.appendChild(rsBtn); hid(mtEl, true);
      hEl.appendChild(st); hEl.appendChild(nmEl); hEl.appendChild(emEl); hEl.appendChild(mtEl);
      return hEl;
    }

    const unmount = () => { if (hEl?.parentNode) safe(() => hEl.remove()); dbg.active = false; dbg.mounted = false; };
    const unbind = () => {
      if (moT) { safe(() => root.clearTimeout?.(moT)); moT = 0; }
      if (dfT) { safe(() => root.clearTimeout?.(dfT)); dfT = 0; }
      if (obs) { safe(() => obs.disconnect()); obs = null; }
      oRoot = null;
      while (lsns.length) { const [t, ev, fn, c] = lsns.pop(); safe(() => t.removeEventListener(ev, fn, c)); }
      dbg.observerActive = false;
    };
    const clrSp = () => { if (spAv?.parentNode) safe(() => spAv.remove()); if (spOg) ra(spOg, SP_A); spAv = null; spOg = null; lSp = ''; };

    function putAv(bx, pf, priv, iCls, mCls) {
      bx.textContent = '';
      while (bx.firstChild) safe(() => (bx.firstChild.remove ? bx.firstChild.remove() : bx.removeChild(bx.firstChild)));
      if (priv) { sa(bx, 'data-privacy', '1'); bx.style.background = ''; bx.appendChild(maskSvg(doc, mCls)); return false; }
      ra(bx, 'data-privacy');
      const u = pf.eff;
      if (u && u !== badUrl) {
        bx.style.background = 'var(--ag-borealis-well)';
        const im = mk(doc, 'img', iCls); im.alt = pf.name || 'Avatar'; im.src = u;
        im.addEventListener?.('error', () => { badUrl = u; lKey = ''; lSp = ''; if (!dead) sync(lPol, susp); });
        bx.appendChild(im);
        return true;
      }
      bx.style.background = pf.tone; bx.textContent = pf.ini;
      return false;
    }

    function safeLeaf(el, sb) {
      if (!el || el === sb || el.nodeType !== 1 || el.tagName === 'NAV') return false;
      if (qsa(el, 'nav, input, [role="searchbox"], [data-testid^="settings-nav-item-"]').length > 0) return false;
      if (qsa(el, 'button, a, [role="tab"]').length > 1) return false;
      if (typeof el.getBoundingClientRect === 'function') { const r = safe(() => el.getBoundingClientRect()); if (r && Number.isFinite(r.height) && r.height > 76) return false; }
      return true;
    }

    function findLeaf(sb) {
      if (!sb) return null;
      const dir = qs(sb, '[data-testid="settings-nav-item-Account"], [data-testid="settings-account-button"], [data-testid="settings-profile-card"]');
      if (dir && safeLeaf(dir, sb)) return dir;
      const all = qsa(sb, 'button, a, div');
      const pk = (fn) => { for (let i = all.length - 1; i >= 0; i -= 1) if (safeLeaf(all[i], sb) && fn(all[i])) return all[i]; return null; };
      return pk((e) => EMAIL_RE.test(String(e.textContent || '')) && qs(e, 'img, [class*="rounded-full"]'))
        || pk((e) => EMAIL_RE.test(String(e.textContent || '')))
        || pk((e) => String(e.textContent || '').trim() && qs(e, 'img, [class*="rounded-full"]'));
    }

    function syncSp(sb, pf, priv) {
      const bot = findLeaf(sb);
      if (sb) {
        if (ga(sb, PR_A)) ra(sb, PR_A);
        for (const s of qsa(sb, `[${PR_A}]`)) if (s !== bot) ra(s, PR_A);
      }
      syncT(tPr, PR_A, bot ? [bot] : []);
      dbg.profileCardTagged = Boolean(bot);
      if (!bot) { clrSp(); return; }
      const og = qsa(bot, 'img, [class*="rounded-full"]').find((n) => !n.closest?.('.ag-br-sp-av') && n !== bot) || null;
      if (spOg && spOg !== og) { ra(spOg, SP_A); spOg = null; }
      if (!og) { clrSp(); return; }
      spOg = og;
      if (ga(og, SP_A) !== '1') sa(og, SP_A, '1');
      if (!spAv) { spAv = mk(doc, 'span', 'ag-br-sp-av'); sa(spAv, OWNED, '1'); sa(spAv, 'aria-hidden', 'true'); sa(spAv, 'data-testid', 'borealis-settings-profile-avatar'); }
      const pr = og.parentNode;
      if (pr && spAv.parentNode !== pr) safe(() => pr.insertBefore(spAv, og));
      const u = !priv && pf.eff && pf.eff !== badUrl ? pf.eff : '';
      const k = `${priv ? 1 : 0}|${pf.tone}|${pf.ini}|${u}`;
      if (k !== lSp) { lSp = k; putAv(spAv, pf, priv, '', ''); }
    }

    function tagCtrl(mn) {
      const so = findSo(mn);
      syncT(tSo, SO_A, so ? [so] : []); dbg.signOutTagged = Boolean(so);
      const nc = [], bx = boxOf(mn);
      if (bx) {
        for (const ch of Array.from(bx.children || [])) {
          if (!ch || ch.id === HERO_ID || ch.nodeType !== 1 || ['H1', 'H2', 'HEADER'].includes(ch.tagName)) continue;
          if (!/\b(?:agy-card|bg-card|border)\b/.test(String(ch.className || '')) && (PROW_RE.test(String(ch.textContent || '')) || findSo(ch) || findPriv(ch).found)) nc.push(ch);
        }
      }
      syncT(tCd, CD_A, nc);
    }

    function unify(mn, sb) {
      const up = safe(() => mods.userProfile?.getProfile?.(doc)) || null, dm = readDom(mn, sb), dp = findPriv(mn);
      const priv = dp.found ? dp.checked : Boolean(up?.privacyHidden);
      const name = up?.name || dm.name || '', email = up?.email || dm.email || '', cust = up?.customAvatarUrl || '';
      const eff = priv ? '' : (cust || up?.avatarUrl || dm.av || '');
      const ini = (up && (up.name || up.email)) ? up.initial1 : initOf(name, email);
      const tone = (up && (up.name || up.email)) ? up.tone : toneOf(email || name || ini);
      return { name, email, ini, tone, cust, eff, plan: bestPlan(dm.plan, up?.plans), priv };
    }

    function drawHero(pf) {
      const zh = isZh(doc), priv = pf.priv;
      const dn = priv ? (zh ? '已隐藏姓名' : 'Name hidden') : (pf.name || (zh ? 'Google 账户' : 'Google Account'));
      const de = priv ? '••••••@••••' : (pf.email || ''), pl = pf.plan || '';
      const hasC = !priv && Boolean(pf.cust), useI = !priv && Boolean(pf.eff) && pf.eff !== badUrl;
      const k = `${zh ? 1 : 0}|${priv ? 1 : 0}|${dn}|${de}|${pl}|${hasC ? 1 : 0}|${pf.tone}|${pf.ini}|${useI ? pf.eff : ''}`;
      sa(hEl, 'data-suspended', paused() ? '1' : '0');
      dbg.hiddenPrivacy = priv; dbg.nameMasked = priv; dbg.hasAvatarImg = useI; dbg.hasCustomAvatar = hasC; dbg.planLabel = pl;
      if (k === lKey) return;
      lKey = k;
      avBtn.disabled = priv;
      if (priv) sa(avBtn, 'data-privacy', '1'); else ra(avBtn, 'data-privacy');
      sa(avBtn, 'aria-label', priv ? (zh ? '隐私模式已隐藏头像' : 'Avatar hidden in privacy mode') : (zh ? '点击上传自定义头像' : 'Click to upload custom avatar'));
      sa(avBtn, 'title', priv ? '' : (zh ? '点击更换自定义头像' : 'Click to change avatar'));
      putAv(avBox, pf, priv, 'ag-br-ah-img', 'ag-br-ah-mask-ic');
      nmEl.textContent = dn; emEl.textContent = de; hid(emEl, !de);
      plTxt.textContent = pl; hid(plEl, !pl);
      rsBtn.textContent = zh ? '恢复默认' : 'Reset photo'; hid(rsBtn, !hasC); hid(mtEl, !pl && !hasC);
    }

    function watch(tg) {
      if (!tg || oRoot === tg) return;
      unbind(); oRoot = tg;
      const imm = () => {
        if (dead) return;
        sync(lPol, susp);
        if (!dfT && typeof root.setTimeout === 'function') { dfT = root.setTimeout(() => { dfT = 0; if (!dead) sync(lPol, susp); }, 16); safe(() => dfT?.unref?.()); }
      };
      if (typeof tg.addEventListener === 'function') {
        for (const ev of ['click', 'change']) { tg.addEventListener(ev, imm, false); lsns.push([tg, ev, imm, false]); }
      }
      if (typeof root.MutationObserver === 'function') {
        let busy = false;
        const fl = () => { moT = 0; if (dead || busy) return; busy = true; try { sync(lPol, susp); } finally { busy = false; } };
        obs = new root.MutationObserver((ms) => {
          if (dead || busy || !ms.some((m) => !m.target?.closest?.(`#${HERO_ID}`) && !m.target?.closest?.('.ag-br-sp-av'))) return;
          if (typeof root.setTimeout !== 'function') { fl(); return; }
          if (moT) safe(() => root.clearTimeout?.(moT));
          moT = root.setTimeout(fl, 80); safe(() => moT?.unref?.());
        });
        safe(() => { obs.observe(tg, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'data-state', 'data-checked', 'aria-current', 'aria-selected', 'data-active', 'class'] }); dbg.observerActive = true; });
      }
    }

    function setSuspended(nx) { susp = Boolean(nx); if (hEl) sa(hEl, 'data-suspended', paused() ? '1' : '0'); }

    function sync(pol, nxS) {
      if (dead || !doc?.body) return;
      subAv();
      if (pol === 'light' || pol === 'dark') lPol = pol;
      else if (typeof opts.getPolarity === 'function') lPol = opts.getPolarity() === 'light' ? 'light' : 'dark';
      if (typeof nxS === 'boolean') susp = nxS;
      const { dl, sb, mn } = findHost(doc);
      if (!dl && !sb && !mn) {
        unbind(); clrSp(); syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); syncT(tPr, PR_A, []);
        dbg.signOutTagged = false; dbg.profileCardTagged = false; unmount();
        return;
      }
      ensStyle();
      const pf = unify(mn, sb);
      syncSp(sb, pf, pf.priv);
      if (!mn || !isAccTab(sb, mn)) {
        unbind(); syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); dbg.signOutTagged = false; unmount();
        return;
      }
      watch(dl || mn);
      const h = ensHero(), bx = boxOf(mn);
      if (bx && h.parentNode !== bx) { if (bx.firstChild) bx.insertBefore(h, bx.firstChild); else bx.appendChild(h); }
      drawHero(pf); tagCtrl(mn); dbg.active = true; dbg.mounted = Boolean(h.parentNode);
    }

    function destroy() {
      if (dead) return;
      dead = true;
      if (typeof unsub === 'function') { safe(() => unsub()); unsub = null; }
      if (evFn && typeof root.removeEventListener === 'function') { safe(() => root.removeEventListener(evN, evFn, false)); evFn = null; }
      unbind(); clrSp(); syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); syncT(tPr, PR_A, []);
      dbg.signOutTagged = false; dbg.profileCardTagged = false; unmount();
      if (stEl) { safe(() => stEl.remove()); stEl = null; }
      hEl = avBtn = avBox = nmEl = emEl = mtEl = plEl = plTxt = rsBtn = null; lKey = '';
    }

    return { sync, setSuspended, destroy, getDebugState: () => ({ polarity: lPol, suspended: paused(), ...dbg }) };
  }

  mods.createAccountHeroController = createAccountHeroController;
})(typeof window !== 'undefined' ? window : globalThis);
