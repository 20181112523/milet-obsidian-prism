(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned', AH = 'ag-br-ah-';
  const STYLE_ID = 'ag-br-account-hero-css', HERO_ID = 'ag-br-account-hero';
  const SO_A = 'data-ag-br-signout', CD_A = 'data-ag-br-account-card', PR_A = 'data-ag-br-settings-profile', SP_A = 'data-ag-br-sp-orig', HD_A = 'data-ag-br-ah-hide-hd', HS_A = 'data-ag-br-ah-host';
  const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const ACC_RE = /^\s*(?:account|账户|账号|帳戶|帳號|帐户|アカウント|계정|cuenta|compte|konto|hesap|tài\s+khoản|conta)\s*$/i;
  const PAD_CLS_RE = /\b(?:p-[5-8]|pt-[5-8]|py-[5-8])\b/;
  const DOC_TRIG_SEL = '[data-testid="settings-button"],[data-testid="open-settings-button"],[data-testid="borealis-qs-account-card"],[data-testid="borealis-open-full-settings"],[data-testid^="settings-nav-item-"],[data-ag-br-settings-profile="1"],[data-testid="settings-sidebar"] button';
  const SO_RE = /^\s*(sign\s*out|log\s*out|退出登录|退出账号|登出|注销)\s*$/i;
  const PRIV_RE = /(hide\s+name|hide\s+email|name\s+and\s+email|隐藏姓名|隐藏名称|隐藏邮箱|隐私模式)/i;
  const PLAN_RE = /(google\s+ai\s+(?:ultra|pro|standard|enterprise)|google\s+one\s+ai\s+premium|ai\s+ultra|ai\s+pro|team\s+(?:standard|premium)|enterprise|free\s+plan)/i;
  const PLINE_RE = /(?:your\s+plan|current\s+plan|当前方案|订阅方案|我的方案)\s*[:：]\s*([^\n\r]+)/i;
  const PROW_RE = /(your\s+plan|current\s+plan|subscription|当前方案|订阅方案|我的方案|套餐|email|电子邮箱|邮箱)/i;
  const IMG_RE = /^(?:https?:|data:image\/|blob:)/i;
  const TONES = Object.freeze(['#1a73e8', '#0b8043', '#d93025', '#f29900', '#8e24aa', '#00897b']);

  const AN = ':is($pring,$pg,$ps1,$ps2,$ps3,$ps4,$ps5,$ps6,$pname,$pemail,$pmeta)';
  const H = 'html[data-ag-theme-id="borealis"]', HF = `${H}:not(#_):not(#_):not(#_)`, ID = `#${HERO_ID}`;
  const HM = {
    '!': '!important', p: `.${AH}`, t: 'transform:translate3d(', a: 'animation:agBrAh', r: 'border-radius:',
    f: 'display:flex;align-items:center;justify-content:center', b: 'background:var(--b-', i: 'display:inline-flex;align-items:center',
    s: 'box-shadow:', c: 'color:var(--b-', d: 'border:0!important;', n: 'box-shadow:none!important;', q: 'border-radius:999px',
    B: `${H} ${ID} `, H: `${H}:not(#_) ${ID} `, F: HF, E: 'cubic-bezier(0.37,0,0.63,1)',
    C: 'cubic-bezier(0.22,1.18,0.36,1)', K: 'cubic-bezier(0.22,1,0.36,1)', I: 'infinite both!important',
    O: 'overflow:hidden;', R: 'position:relative;', D: 'display:block', W: 'width:100%;height:100%;object-fit:cover;display:block;',
    T: 'transform-box:fill-box;transform-origin:center', L: 'stroke-linecap:round;stroke-linejoin:round;',
    N: 'animation:none!important;transition:none!important', G: 'data-ag-cs-', M: 'data-ag-borealis-',
    S: ':is([data-testid="settings-sidebar"],div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"])',
    X: ID, U: H, V: 'var(--b-is)!important;',
  };
  const HERO_CSS = (
    '@keyframes agBrAhRingIn{0%{opacity:0;transform:scale(.76)}100%{opacity:1;transform:scale(1)}}' +
    '@keyframes agBrAhBloom{0%{opacity:0;$tvar(--bx,0px),var(--by,0px),0) scale(.32) rotate(var(--br,-18deg))}100%{opacity:1;$t0,0,0) scale(1) rotate(0deg)}}' +
    '@keyframes agBrAhRise{0%{opacity:0;$t0,10px,0)}100%{opacity:1;$t0,0,0)}}' +
    '@keyframes agBrAhFloatA{0%,100%{$t0,0,0) rotate(-15deg)}50%{$t-4px,-11px,0) rotate(-3deg)}}' +
    '@keyframes agBrAhFloatB{0%,100%{$t0,0,0) scale(.95) rotate(0deg)}50%{$t5px,-10px,0) scale(1.1) rotate(16deg)}}' +
    '@keyframes agBrAhFloatC{0%,100%{$t0,0,0) rotate(0deg)}50%{$t-5px,9px,0) rotate(22deg)}}' +
    '@keyframes agBrAhFloatD{0%,100%{$t0,0,0) rotate(10deg)}50%{$t6px,-12px,0) rotate(22deg)}}' +
    '$F $X.ag-br-account-hero{--ah-c1:#2b4470;--ah-c2:#5c4329;--ah-c3:#254d3d;--ah-c4:#413569;--ah-c5:#5e303b;--ah-c6:#2d4775;--ah-pb:#5b9bff29;--ah-pi:#9cc4ff;$Rdisplay:flex;flex-direction:column;align-items:center;text-align:center;width:100%;margin:0 0 12px$!;padding:18px 0 22px$!;$d$r0$!;background:transparent$!;$n$ci1)$!;$Obox-sizing:border-box;font-family:var(--b-fn)$!}' +
    '$F:is([$Mpolarity="light"],[$Gtheme="light"],.theme-light) $X.ag-br-account-hero{--ah-c1:#c7dcff;--ah-c2:#f7d3ae;--ah-c3:#bce8ce;--ah-c4:#ddd2fb;--ah-c5:#f9ccd4;--ah-c6:#cfe2ff;--ah-pb:#e6efff;--ah-pi:#1e50d6}' +
    '$B*{box-sizing:border-box}$B$pstage{$Rwidth:320px;max-width:100%;height:112px;$f}' +
    '$H$pring{$Rz-index:2;width:88px;height:88px;padding:4px;$q;$bsf);$svar(--b-e1);$f;$aRingIn 460ms $C both$!}' +
    '$B$pav{width:80px;height:80px;$q;$O$f;font-size:30px;font-weight:600;letter-spacing:-.02em;color:#fff;user-select:none}' +
    '$B$pav[data-privacy="1"]{$bwl)$!;$ci2)$!}' +
    '$B$pmask-ic{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.7;$L$D}$B$pimg{$W$q}$B$pgeo{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;overflow:visible}' +
    '$H$pg{$T;$aBloom 540ms $C var(--bd,60ms) both$!;transition:translate 380ms $C,scale 380ms $C}' +
    '$B$pg1{--bx:88px;--by:22px;--br:-24deg;--bd:60ms;--hx:-9px;--hy:-6px}$B$pg2{--bx:72px;--by:-16px;--br:22deg;--bd:110ms;--hx:-8px;--hy:5px}$B$pg3{--bx:56px;--by:24px;--br:-18deg;--bd:160ms;--hx:-6px;--hy:-8px}' +
    '$B$pg4{--bx:-76px;--by:18px;--br:26deg;--bd:85ms;--hx:9px;--hy:-6px}$B$pg5{--bx:-90px;--by:-18px;--br:-22deg;--bd:145ms;--hx:8px;--hy:6px}$B$pg6{--bx:-58px;--by:-22px;--br:18deg;--bd:205ms;--hx:7px;--hy:8px}' +
    '$B$pstage:hover $pg{translate:var(--hx,0px) var(--hy,0px);scale:1.09}$H:is($ps1,$ps2,$ps3,$ps4,$ps5,$ps6){$T}' +
    '$H$ps1{fill:var(--ah-c1);$aFloatA 3.4s $E 0s $I}$H$ps2{fill:var(--ah-c2);$aFloatB 3.1s $E .14s $I}' +
    '$H$ps3{fill:var(--ah-c3);$aFloatC 4s $E .24s $I}$H$ps4{fill:var(--ah-c4);$aFloatD 3.8s $E .08s $I}' +
    '$H$ps5{fill:var(--ah-c5);$aFloatA 3.5s $E .2s $I}$H$ps6{fill:var(--ah-c6);$aFloatB 3.2s $E .28s $I}' +
    '$H:is($pname,$pemail){max-width:100%;$Otext-overflow:ellipsis;white-space:nowrap}' +
    '$H$pname{margin-top:12px;font-size:21px;line-height:1.25;font-weight:600;letter-spacing:-.02em;$ci1);$aRise 420ms $K 110ms both$!}' +
    '$H$pemail{margin-top:3px;font-size:13px;line-height:1.4;font-weight:450;$ci2);$aRise 420ms $K 165ms both$!}' +
    '$H$pmeta{margin-top:12px;$i;justify-content:center;flex-wrap:wrap;gap:8px;$aRise 440ms $K 220ms both$!}' +
    '$B$pplan{$i;gap:6px;padding:5px 13px;$q;background:var(--ah-pb);color:var(--ah-pi);font-size:12px;line-height:1.2;font-weight:580;letter-spacing:.005em}' +
    '$B:is($pplan,$pmeta)[hidden]{display:none$!}$B$ppstar{width:12px;height:12px;fill:currentColor;$D;flex:none}' +
    `$F $X[data-suspended="1"] ${AN},$F:is([$Gwin-blur="1"],[$Mmotion="off"],[$Gmotion="off"],[$Gperf-mode="performance"]) $X ${AN}{$N}` +
    `$F [${CD_A}="1"]{$bsf)$!;$d$r16px$!;$s$Vpadding:14px 16px$!;$ci1)$!;box-sizing:border-box;width:100%}` +
    `$F [${HD_A}="1"]{display:none$!}$F [${HS_A}="1"]{padding-top:0$!}` +
    `$F button[${SO_A}="1"]{$bcs)$!;$d$q$!;$n$ccr)$!;padding:7px 18px$!;font-weight:560$!;transition:background .15s,color .15s,transform .16s var(--b-sp)$!}` +
    `$F button[${SO_A}="1"]:hover{$bcr)$!;$csf)$!}$F button[${SO_A}="1"]:active{transform:scale(.97)$!}` +
    `$F $S [${PR_A}="1"]{width:100%$!;max-width:100%$!;min-width:0$!;box-sizing:border-box$!;$Odisplay:flex;align-items:center;gap:10px;$bsf)$!;$d$r14px$!;$s$Vpadding:8px 10px$!;margin:4px 0 0$!;height:auto$!;min-height:46px$!;transition:background 140ms,box-shadow 160ms$!}` +
    `$F $S [${PR_A}="1"]>div,$F $S [${PR_A}="1"] span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}` +
    `$F $S [${PR_A}="1"]:hover{$bhv)$!}` +
    `$U [${PR_A}="1"] .ag-br-kit-lead,$U [${SP_A}="1"]{display:none$!}` +
    '$U .ag-br-sp-av{width:30px;height:30px;min-width:30px;$q;$O$i;justify-content:center;flex:none;font-size:12.5px;font-weight:600;color:#fff;user-select:none}' +
    '$U .ag-br-sp-av[data-privacy="1"]{$bwl)$!;$ci2)$!}$U .ag-br-sp-av img{$W$q}$U .ag-br-sp-av svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;$L$D}' +
    `@media (prefers-reduced-motion:reduce){$F:not([$Gignore-rm="1"]):not([$Mmotion="full"]):not([$Gmotion="standard"]):not([$Gmotion="ultra"]) $X ${AN}{$N}}`
  ).replace(/\$([!a-zA-Z])/g, (_, k) => HM[k]);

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
    const dl = sc?.closest?.('[role="dialog"]') || sb?.closest?.('[role="dialog"]') || qs(d, 'div[role="dialog"][data-ag-cs-settings-dlg="1"]');
    return { dl, sb, mn: sc || (dl ? (qs(dl, '[data-testid="settings-main-scroller"]') || qs(dl, 'main') || qs(dl, 'div.p-6') || (sb ? null : dl)) : null) };
  };
  const isVis = (el) => {
    if (!el || el.nodeType !== 1 || el.isConnected === false) return false;
    if (el.closest?.(`[${HD_A}="1"]`)) return true;
    if (el.hidden || el.closest?.('[hidden], [aria-hidden="true"]')) return false;
    if (typeof root.getComputedStyle === 'function') {
      const cs = safe(() => root.getComputedStyle(el));
      if (cs && (cs.display === 'none' || cs.visibility === 'hidden')) return false;
    }
    return true;
  };
  const findSo = (sc) => (sc ? qsa(sc, 'button').find((b) => !b.closest?.(ID) && isVis(b) && SO_RE.test(String(b.textContent || ga(b, 'aria-label') || '').trim())) || null : null);
  const headText = (el) => {
    if (!el) return '';
    let t = '';
    for (const n of Array.from(el.childNodes || [])) {
      if (n.nodeType === 3) t += n.nodeValue || '';
      else if (n.nodeType === 1 && n.tagName !== 'BUTTON' && n.tagName !== 'SVG') t += n.textContent || '';
    }
    return (t || String(el.textContent || '')).replace(/\s+/g, ' ').trim();
  };
  const findPageHead = (mn) => {
    if (!mn) return null;
    const ok = (h) => !h.closest?.(ID) && !h.closest?.('.agy-card') && isVis(h);
    const h1 = qsa(mn, 'h1').find(ok);
    if (h1) return h1;
    return qsa(mn, 'h2, [role="heading"]').find(ok) || null;
  };

  function isAccTab(_sb, mn) {
    if (!mn) return false;
    const ph = findPageHead(mn), pt = headText(ph);
    const hasBody = Boolean(findSo(mn) && (findPriv(mn).found || PROW_RE.test(String(mn.textContent || ''))));
    if (ph && pt) {
      if (ACC_RE.test(pt)) return hasBody || Boolean(findSo(mn) || findPriv(mn).found || PROW_RE.test(String(mn.textContent || '')));
      return false;
    }
    return hasBody;
  }

  function domPlan(mn) {
    if (!mn) return '';
    for (const el of qsa(mn, 'div, span, p, h3, h4')) {
      if (el.closest?.(ID) || el.children?.length > 2) continue;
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
        const im = qsa(sc, 'img').find((n) => !n.closest?.(ID) && !n.closest?.('.ag-br-sp-av') && IMG_RE.test(String(n.getAttribute?.('src') || n.src || '')));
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
    const s = mkS(d, 'svg', { class: `${AH}geo`, viewBox: '0 0 320 112', 'aria-hidden': 'true' });
    const sh = [
      ['g1', 'rect', { class: `${AH}s1`, x: 32, y: 26, width: 26, height: 11, rx: 5.5 }],
      ['g2', 'path', { class: `${AH}s2`, d: 'M74 62 C75.5 67.2 78.3 70 83.5 71.5 C78.3 73 75.5 75.8 74 81 C72.5 75.8 69.7 73 64.5 71.5 C69.7 70 72.5 67.2 74 62 Z' }],
      ['g3', 'circle', { class: `${AH}s3`, cx: 92, cy: 25, r: 5.5 }],
      ['g4', 'path', { class: `${AH}s4`, d: 'M242 18 C245.5 18 247.2 21.4 250 22.6 C252.8 23.8 256.2 23.2 257.4 26.6 C258.6 30 255.8 32.2 255.8 35.6 C255.8 39 258.6 41.2 257.4 44.6 C256.2 48 252.8 47.4 250 48.6 C247.2 49.8 245.5 53.2 242 53.2 C238.5 53.2 236.8 49.8 234 48.6 C231.2 47.4 227.8 48 226.6 44.6 C225.4 41.2 228.2 39 228.2 35.6 C228.2 32.2 225.4 30 226.6 26.6 C227.8 23.2 231.2 23.8 234 22.6 C236.8 21.4 238.5 18 242 18 Z' }],
      ['g5', 'rect', { class: `${AH}s5`, x: 262, y: 66, width: 22, height: 9.5, rx: 4.75 }],
      ['g6', 'path', { class: `${AH}s6`, d: 'M224 72 C225 75.6 226.9 77.5 230.5 78.5 C226.9 79.5 225 81.4 224 85 C223 81.4 221.1 79.5 217.5 78.5 C221.1 77.5 223 75.6 224 72 Z' }],
    ];
    for (const [gc, t, a] of sh) { const g = mkS(d, 'g', { class: `${AH}g ${AH}${gc}` }); g.appendChild(mkS(d, t, a)); s.appendChild(g); }
    return s;
  };
  const maskSvg = (d, c) => mkIcon(d, c || `${AH}mask-ic`, '0 0 24 24', [
    ['path', { d: 'M12 3.5L5.5 6.2V11.4C5.5 15.6 8.3 19.2 12 20.5C15.7 19.2 18.5 15.6 18.5 11.4V6.2L12 3.5Z' }],
    ['circle', { cx: 12, cy: 10.2, r: 2.1 }], ['path', { d: 'M8.8 15.4C9.5 14 10.7 13.3 12 13.3C13.3 13.3 14.5 14 15.2 15.4' }],
  ]);
  const starSvg = (d) => mkIcon(d, `${AH}pstar`, '0 0 16 16', [['path', { d: 'M8 1.5C8.7 5.2 10.8 7.3 14.5 8C10.8 8.7 8.7 10.8 8 14.5C7.3 10.8 5.2 8.7 1.5 8C5.2 7.3 7.3 5.2 8 1.5Z' }]]);
  const boxOf = (mn) => {
    if (!mn) return mn;
    const hA = findPageHead(mn), bA = qs(mn, '.agy-card') || findSo(mn);
    if (hA && bA) {
      let cur = mn;
      for (let d = 0; d < 8 && cur; d += 1) {
        const nxt = Array.from(cur.children || []).find((c) => c && c.nodeType === 1 && c.id !== HERO_ID
          && c.tagName === 'DIV' && !/\b(?:agy-card|bg-card)\b/.test(String(c.className || ''))
          && typeof c.contains === 'function' && c.contains(hA) && c.contains(bA));
        if (!nxt) break;
        cur = nxt;
      }
      if (cur && cur !== mn) return cur;
    }
    let cur = mn;
    for (let d = 0; d < 6 && cur; d += 1) {
      const kids = Array.from(cur.children || []).filter((c) => c && c.id !== HERO_ID && c.nodeType === 1 && c.tagName !== 'BUTTON');
      if (kids.length === 1 && kids[0].tagName === 'DIV' && kids[0].children?.length > 0 && !/\b(?:agy-card|bg-card)\b/.test(String(kids[0].className || ''))) {
        cur = kids[0];
        continue;
      }
      break;
    }
    return cur || mn;
  };
  const padHostOf = (mn, bx) => {
    for (let cur = bx; cur && cur !== mn; cur = cur.parentElement) {
      if (PAD_CLS_RE.test(String(cur.className || ''))) return cur;
    }
    return null;
  };

  function createAccountHeroController(doc, opts = {}) {
    let dead = false, stEl = null, hEl = null, avBox = null, nmEl = null, emEl = null, mtEl = null, plEl = null, plTxt = null;
    let badUrl = '', lKey = '', lSp = '', lPol = 'dark', susp = false, obs = null, oRoot = null, moT = 0, dfT = 0, dfT2 = 0, spAv = null, spOg = null;
    const tSo = new Set(), tCd = new Set(), tPr = new Set(), tHd = new Set(), tHs = new Set(), lsns = [], gLsns = [], gTs = new Set();
    const dbg = { active: false, mounted: false, hiddenPrivacy: false, hasAvatarImg: false, nameMasked: false, planLabel: '', signOutTagged: false, profileCardTagged: false, observerActive: false };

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

    function ensStyle() {
      if (dead || !doc?.head) return;
      if (!stEl || stEl.isConnected === false) {
        stEl = doc.getElementById?.(STYLE_ID) || mk(doc, 'style');
        if (!stEl.id) { stEl.id = STYLE_ID; sa(stEl, OWNED, '1'); }
        if (stEl.parentNode !== doc.head) doc.head.appendChild(stEl);
      }
      if (stEl.textContent !== HERO_CSS) stEl.textContent = HERO_CSS;
    }

    const mkA = (t, c) => mk(doc, t, AH + c);
    function ensHero() {
      if (hEl) return hEl;
      hEl = mk(doc, 'section', 'ag-br-account-hero'); hEl.id = HERO_ID; sa(hEl, OWNED, '1'); sa(hEl, 'data-testid', 'borealis-account-hero');
      const st = mkA('div', 'stage'), rg = mkA('div', 'ring');
      avBox = mkA('div', 'av');
      rg.appendChild(avBox); st.appendChild(geoSvg(doc)); st.appendChild(rg);
      nmEl = mkA('div', 'name'); emEl = mkA('div', 'email'); mtEl = mkA('div', 'meta');
      plEl = mkA('div', 'plan'); plTxt = mkA('span', 'plan-txt');
      plEl.appendChild(starSvg(doc)); plEl.appendChild(plTxt); hid(plEl, true);
      mtEl.appendChild(plEl); hid(mtEl, true);
      hEl.appendChild(st); hEl.appendChild(nmEl); hEl.appendChild(emEl); hEl.appendChild(mtEl);
      return hEl;
    }

    const clrGT = () => { for (const id of gTs) safe(() => root.clearTimeout?.(id)); gTs.clear(); };
    const schedG = (ms) => {
      if (dead || typeof root.setTimeout !== 'function') return;
      const id = root.setTimeout(() => { gTs.delete(id); if (!dead) sync(lPol, susp); }, ms);
      safe(() => id?.unref?.());
      gTs.add(id);
    };
    function ensGlobal() {
      if (dead || gLsns.length || typeof doc?.addEventListener !== 'function') return;
      const onClk = (ev) => {
        if (dead) return;
        const t = ev?.target;
        if (!t || typeof t.closest !== 'function') return;
        if (t.closest(DOC_TRIG_SEL) || (oRoot && t.closest('[role="dialog"]') === oRoot)) {
          schedG(24); schedG(120); schedG(320);
        }
      };
      const onKey = (ev) => {
        if (dead) return;
        if ((ev?.ctrlKey || ev?.metaKey) && ev?.key === ',') { schedG(80); schedG(260); }
        else if (oRoot && ev?.key === 'Escape') { schedG(60); schedG(220); }
      };
      doc.addEventListener('click', onClk, true); gLsns.push([doc, 'click', onClk, true]);
      doc.addEventListener('keydown', onKey, true); gLsns.push([doc, 'keydown', onKey, true]);
    }

    const unmount = () => { if (hEl?.parentNode) safe(() => hEl.remove()); dbg.active = false; dbg.mounted = false; };
    const unbind = () => {
      if (moT) { safe(() => root.clearTimeout?.(moT)); moT = 0; }
      if (dfT) { safe(() => root.clearTimeout?.(dfT)); dfT = 0; }
      if (dfT2) { safe(() => root.clearTimeout?.(dfT2)); dfT2 = 0; }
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

    function findNativeHeaders(mn, bx) {
      const nh = [], ph = findPageHead(mn);
      if (ph && ACC_RE.test(headText(ph))) {
        const isH2Sec = ph.tagName !== 'H1' && Boolean(ph.nextElementSibling && (/\bagy-card\b/.test(String(ph.nextElementSibling.className || '')) || qs(ph.nextElementSibling, '.agy-card')));
        if (!isH2Sec) {
          let hd = ph;
          for (let hop = 0; hop < 4; hop += 1) {
            const p = hd.parentElement;
            if (!p || p === mn || p === bx || p.tagName === 'MAIN' || p.tagName === 'SECTION') break;
            if (hEl && typeof p.contains === 'function' && p.contains(hEl)) break;
            if (qsa(p, 'h1, h2, h3').some((x) => x !== ph)) break;
            if (qs(p, '.agy-card, .bg-card, [role="switch"], input, textarea, select, [data-testid*="close" i], [aria-label*="close" i], [aria-label*="关闭"], [aria-label*="關閉"]') || findSo(p)) break;
            if (qsa(p, 'button').length > 1) break;
            if (String(p.textContent || '').trim().length > 160) break;
            hd = p;
          }
          nh.push(hd);
          const nx = hd.nextElementSibling;
          if (nx && nx.nodeType === 1 && nx.id !== HERO_ID && (nx.tagName === 'P' || nx.tagName === 'DIV')
            && !/\b(?:agy-card|bg-card)\b/.test(String(nx.className || ''))
            && !qs(nx, 'h1, h2, h3, .agy-card, .bg-card, button, [role="switch"], input, a')
            && String(nx.textContent || '').trim().length > 0 && String(nx.textContent || '').trim().length <= 140) {
            nh.push(nx);
          }
        }
      }
      return nh;
    }

    function alignHero(h, mn, bx) {
      if (!h || !mn || !bx) return;
      const card = qs(mn, '.agy-card');
      if (!card || typeof card.getBoundingClientRect !== 'function' || typeof bx.getBoundingClientRect !== 'function') {
        h.style.maxWidth = ''; h.style.marginLeft = ''; h.style.marginRight = '';
        return;
      }
      const cr = safe(() => card.getBoundingClientRect()), br = safe(() => bx.getBoundingClientRect());
      const cs = typeof root.getComputedStyle === 'function' ? safe(() => root.getComputedStyle(bx)) : null;
      const pl = parseFloat(cs?.paddingLeft || '0') || 0, pr = parseFloat(cs?.paddingRight || '0') || 0;
      const bw = br ? br.width - pl - pr : 0;
      if (cr && cr.width >= 300 && bw - cr.width > 4) {
        const lOff = Math.round(cr.left - (br.left + pl)), rOff = Math.round((br.right - pr) - cr.right);
        h.style.maxWidth = `${Math.round(cr.width)}px`;
        if (Math.abs(lOff - rOff) <= 8) { h.style.marginLeft = 'auto'; h.style.marginRight = 'auto'; }
        else { h.style.marginLeft = `${Math.max(0, lOff)}px`; h.style.marginRight = ''; }
      } else {
        h.style.maxWidth = ''; h.style.marginLeft = ''; h.style.marginRight = '';
      }
    }

    function tagCtrl(mn, bx) {
      const so = findSo(mn);
      syncT(tSo, SO_A, so ? [so] : []); dbg.signOutTagged = Boolean(so);
      const nh = findNativeHeaders(mn, bx), nhSet = new Set(nh), nc = [];
      if (bx) {
        for (const ch of Array.from(bx.children || [])) {
          if (!ch || ch.id === HERO_ID || ch.nodeType !== 1 || nhSet.has(ch)) continue;
          if (['H1', 'H2', 'H3', 'HEADER'].includes(ch.tagName)) continue;
          if (/\b(?:agy-card|bg-card|border)\b/.test(String(ch.className || ''))) continue;
          if (qs(ch, '.agy-card, .bg-card, h1, h2, h3')) continue;
          const txt = String(ch.textContent || '').trim();
          if (txt.length <= 260 && (PROW_RE.test(txt) || findSo(ch) || findPriv(ch).found)) nc.push(ch);
        }
      }
      syncT(tHd, HD_A, nh);
      syncT(tCd, CD_A, nc);
      const phost = padHostOf(mn, bx);
      syncT(tHs, HS_A, phost ? [phost] : []);
    }

    function unify(mn, sb) {
      const up = safe(() => mods.userProfile?.getProfile?.(doc)) || null, dm = readDom(mn, sb), dp = findPriv(mn);
      const priv = dp.found ? dp.checked : Boolean(up?.privacyHidden);
      const name = up?.name || dm.name || '', email = up?.email || dm.email || '';
      const eff = priv ? '' : (up?.effectiveAvatarUrl || up?.avatarUrl || dm.av || '');
      const ini = (up && (up.name || up.email)) ? up.initial1 : initOf(name, email);
      const tone = (up && (up.name || up.email)) ? up.tone : toneOf(email || name || ini);
      return { name, email, ini, tone, eff, plan: bestPlan(dm.plan, up?.plans), priv };
    }

    function drawHero(pf) {
      const zh = isZh(doc), priv = pf.priv;
      const dn = priv ? (zh ? '已隐藏姓名' : 'Name hidden') : (pf.name || (zh ? 'Google 账户' : 'Google Account'));
      const de = priv ? '••••••@••••' : (pf.email || ''), pl = pf.plan || '';
      const useI = !priv && Boolean(pf.eff) && pf.eff !== badUrl;
      const k = `${zh ? 1 : 0}|${priv ? 1 : 0}|${dn}|${de}|${pl}|${pf.tone}|${pf.ini}|${useI ? pf.eff : ''}`;
      sa(hEl, 'data-suspended', paused() ? '1' : '0');
      dbg.hiddenPrivacy = priv; dbg.nameMasked = priv; dbg.hasAvatarImg = useI; dbg.planLabel = pl;
      if (k === lKey) return;
      lKey = k;
      putAv(avBox, pf, priv, `${AH}img`, `${AH}mask-ic`);
      nmEl.textContent = dn; emEl.textContent = de; hid(emEl, !de);
      plTxt.textContent = pl; hid(plEl, !pl); hid(mtEl, !pl);
    }

    function watch(tg) {
      if (!tg || oRoot === tg) return;
      unbind(); oRoot = tg;
      const imm = () => {
        if (dead) return;
        sync(lPol, susp);
        if (typeof root.setTimeout === 'function') {
          if (!dfT) { dfT = root.setTimeout(() => { dfT = 0; if (!dead) sync(lPol, susp); }, 24); safe(() => dfT?.unref?.()); }
          if (!dfT2) { dfT2 = root.setTimeout(() => { dfT2 = 0; if (!dead) sync(lPol, susp); }, 140); safe(() => dfT2?.unref?.()); }
        }
      };
      if (typeof tg.addEventListener === 'function') {
        tg.addEventListener('click', imm, true); lsns.push([tg, 'click', imm, true]);
        tg.addEventListener('change', imm, false); lsns.push([tg, 'change', imm, false]);
      }
      if (typeof root.MutationObserver === 'function') {
        let busy = false;
        const isOwnN = (n) => Boolean(n && n.nodeType === 1 && (n.id === HERO_ID || n.className === 'ag-br-sp-av' || ga(n, OWNED) === '1'));
        const isExtM = (m) => {
          if (m.target?.closest?.(ID) || m.target?.closest?.('.ag-br-sp-av')) return false;
          if (m.type === 'childList') {
            const ns = [...Array.from(m.addedNodes || []), ...Array.from(m.removedNodes || [])];
            if (ns.length && ns.every(isOwnN)) return false;
          }
          return true;
        };
        const fl = () => { moT = 0; if (dead || busy) return; busy = true; try { sync(lPol, susp); } finally { busy = false; } };
        obs = new root.MutationObserver((ms) => {
          if (dead || busy || !ms.some(isExtM)) return;
          if (typeof root.setTimeout !== 'function') { fl(); return; }
          if (moT) safe(() => root.clearTimeout?.(moT));
          moT = root.setTimeout(fl, 40); safe(() => moT?.unref?.());
        });
        safe(() => { obs.observe(tg, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'data-state', 'data-checked', 'aria-current', 'aria-selected', 'data-active', 'class'] }); dbg.observerActive = true; });
      }
    }

    function setSuspended(nx) { susp = Boolean(nx); if (hEl) sa(hEl, 'data-suspended', paused() ? '1' : '0'); }

    function sync(pol, nxS) {
      if (dead || !doc?.body) return;
      ensGlobal();
      if (pol === 'light' || pol === 'dark') lPol = pol;
      else if (typeof opts.getPolarity === 'function') lPol = opts.getPolarity() === 'light' ? 'light' : 'dark';
      if (typeof nxS === 'boolean') susp = nxS;
      const { dl, sb, mn } = findHost(doc);
      if (!dl && !sb && !mn) {
        unbind(); clrSp(); syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); syncT(tPr, PR_A, []); syncT(tHd, HD_A, []); syncT(tHs, HS_A, []);
        dbg.signOutTagged = false; dbg.profileCardTagged = false; unmount();
        return;
      }
      ensStyle();
      watch(dl || mn);
      const pf = unify(mn, sb);
      syncSp(sb, pf, pf.priv);
      if (!mn || !isAccTab(sb, mn)) {
        syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); syncT(tHd, HD_A, []); syncT(tHs, HS_A, []); dbg.signOutTagged = false; unmount();
        return;
      }
      const h = ensHero(), bx = boxOf(mn);
      if (bx && h.parentNode !== bx) { if (bx.firstChild) bx.insertBefore(h, bx.firstChild); else bx.appendChild(h); }
      drawHero(pf); tagCtrl(mn, bx); alignHero(h, mn, bx); dbg.active = true; dbg.mounted = Boolean(h.parentNode);
    }

    function destroy() {
      if (dead) return;
      dead = true;
      clrGT();
      while (gLsns.length) { const [t, ev, fn, c] = gLsns.pop(); safe(() => t.removeEventListener(ev, fn, c)); }
      unbind(); clrSp(); syncT(tSo, SO_A, []); syncT(tCd, CD_A, []); syncT(tPr, PR_A, []); syncT(tHd, HD_A, []); syncT(tHs, HS_A, []);
      dbg.signOutTagged = false; dbg.profileCardTagged = false; unmount();
      if (stEl) { safe(() => stEl.remove()); stEl = null; }
      hEl = avBox = nmEl = emEl = mtEl = plEl = plTxt = null; lKey = '';
    }

    return { sync, setSuspended, destroy, getDebugState: () => ({ polarity: lPol, suspended: paused(), hiddenNativeHeaders: tHd.size, ...dbg }) };
  }

  mods.createAccountHeroController = createAccountHeroController;
})(typeof window !== 'undefined' ? window : globalThis);
