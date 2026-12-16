(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned';
  const STYLE_ID = 'ag-br-account-hero-css', HERO_ID = 'ag-br-account-hero';
  const SIGNOUT_ATTR = 'data-ag-br-signout', CARD_ATTR = 'data-ag-br-account-card', PROFILE_ATTR = 'data-ag-br-settings-profile', SP_ORIG_ATTR = 'data-ag-br-sp-orig';
  const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const ACCOUNT_TAB_RE = /^\s*(account|账户|账号|帳號|帐户)\s*$/i;
  const SIGNOUT_RE = /^\s*(sign\s*out|log\s*out|退出登录|退出账号|登出|注销)\s*$/i;
  const PRIVACY_RE = /(hide\s+name|hide\s+email|name\s+and\s+email|隐藏姓名|隐藏名称|隐藏邮箱|隐私模式)/i;
  const PLAN_LABEL_RE = /(google\s+ai\s+(?:ultra|pro|standard|enterprise)|google\s+one\s+ai\s+premium|ai\s+ultra|ai\s+pro|team\s+(?:standard|premium)|enterprise|free\s+plan)/i;
  const PLAN_LINE_RE = /(?:your\s+plan|current\s+plan|当前方案|订阅方案|我的方案)\s*[:：]\s*([^\n\r]+)/i;
  const PLAN_ROW_RE = /(your\s+plan|current\s+plan|subscription|当前方案|订阅方案|我的方案|套餐|email|电子邮箱|邮箱)/i;
  const SAFE_IMG_RE = /^(?:https?:|data:image\/|blob:)/i;
  const AVATAR_TONES = Object.freeze(['#1a73e8', '#0b8043', '#d93025', '#f29900', '#8e24aa', '#00897b']);

  const ANIM_SEL = ':is(.ag-br-ah-ring,.ag-br-ah-g,.ag-br-ah-s1,.ag-br-ah-s2,.ag-br-ah-s3,.ag-br-ah-s4,.ag-br-ah-s5,.ag-br-ah-s6,.ag-br-ah-name,.ag-br-ah-email,.ag-br-ah-meta)';
  const H = 'html[data-ag-theme-id="borealis"]', B = `${H} #ag-br-account-hero`, HA = `${H}:not(#_) #ag-br-account-hero`, HF = `${H}:not(#_):not(#_):not(#_)`, E = 'cubic-bezier(0.37,0,0.63,1)';
  const HERO_CSS = [
    '@keyframes agBrAhRingIn{0%{opacity:0;transform:scale(0.76)}100%{opacity:1;transform:scale(1)}}',
    '@keyframes agBrAhBloom{0%{opacity:0;transform:translate3d(var(--bx,0px),var(--by,0px),0) scale(0.32) rotate(var(--br,-18deg))}100%{opacity:1;transform:translate3d(0,0,0) scale(1) rotate(0deg)}}',
    '@keyframes agBrAhRise{0%{opacity:0;transform:translate3d(0,10px,0)}100%{opacity:1;transform:translate3d(0,0,0)}}',
    '@keyframes agBrAhFloatA{0%,100%{transform:translate3d(0,0,0) rotate(-15deg)}50%{transform:translate3d(-4px,-11px,0) rotate(-3deg)}}',
    '@keyframes agBrAhFloatB{0%,100%{transform:translate3d(0,0,0) scale(0.95) rotate(0deg)}50%{transform:translate3d(5px,-10px,0) scale(1.1) rotate(16deg)}}',
    '@keyframes agBrAhFloatC{0%,100%{transform:translate3d(0,0,0) rotate(0deg)}50%{transform:translate3d(-5px,9px,0) rotate(22deg)}}',
    '@keyframes agBrAhFloatD{0%,100%{transform:translate3d(0,0,0) rotate(10deg)}50%{transform:translate3d(6px,-12px,0) rotate(22deg)}}',
    `${HF} #ag-br-account-hero.ag-br-account-hero{--ah-c1:#2b4470;--ah-c2:#5c4329;--ah-c3:#254d3d;--ah-c4:#413569;--ah-c5:#5e303b;--ah-c6:#2d4775;--ah-pb:rgba(91,155,255,0.16);--ah-pi:#9cc4ff;position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;margin:4px 0 18px;padding:30px 24px 26px;border:0!important;border-radius:24px!important;background:var(--ag-borealis-surface)!important;box-shadow:var(--ag-borealis-island-shadow)!important;color:var(--ag-borealis-ink-1)!important;overflow:hidden;box-sizing:border-box;font-family:var(--ag-borealis-sans)!important}`,
    `${HF}:is([data-ag-borealis-polarity="light"],[data-ag-cs-theme="light"],.theme-light) #ag-br-account-hero.ag-br-account-hero{--ah-c1:#c7dcff;--ah-c2:#f7d3ae;--ah-c3:#bce8ce;--ah-c4:#ddd2fb;--ah-c5:#f9ccd4;--ah-c6:#cfe2ff;--ah-pb:#e6efff;--ah-pi:#1e50d6}`,
    `${B} *{box-sizing:border-box}${B} .ag-br-ah-stage{position:relative;width:320px;max-width:100%;height:112px;display:flex;align-items:center;justify-content:center}`,
    `${HA} .ag-br-ah-ring{position:relative;z-index:2;width:88px;height:88px;padding:4px;border-radius:999px;background:var(--ag-borealis-canvas);box-shadow:var(--ag-borealis-shadow-e1);display:flex;align-items:center;justify-content:center;animation:agBrAhRingIn 460ms cubic-bezier(0.22,1.18,0.36,1) both!important}`,
    `${B} .ag-br-ah-av-btn{position:relative;width:80px;height:80px;padding:0;margin:0;border:0!important;border-radius:999px;background:transparent!important;box-shadow:none!important;cursor:pointer;display:block;overflow:hidden;outline:0;transition:transform 220ms var(--ag-borealis-spring-fast)}`,
    `${B} .ag-br-ah-av-btn:hover:not(:disabled){transform:scale(1.03)}${B} .ag-br-ah-av-btn:active:not(:disabled){transform:scale(0.97)}${B} .ag-br-ah-av-btn:focus-visible{box-shadow:0 0 0 2.5px var(--ag-borealis-accent)!important}${B} .ag-br-ah-av-btn:disabled{cursor:default}`,
    `${B} .ag-br-ah-av{width:80px;height:80px;border-radius:999px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:600;letter-spacing:-0.02em;color:#fff;user-select:none}`,
    `${B} .ag-br-ah-av[data-privacy="1"]{background:var(--ag-borealis-well)!important;color:var(--ag-borealis-ink-2)!important}`,
    `${B} .ag-br-ah-cam{position:absolute;inset:0;border-radius:999px;background:rgba(16,18,24,0.48);color:#fff;display:flex;align-items:center;justify-content:center;opacity:0;pointer-events:none;transition:opacity 180ms ease}`,
    `${B} .ag-br-ah-av-btn:is(:hover,:focus-visible):not(:disabled) .ag-br-ah-cam{opacity:1}${B} .ag-br-ah-av-btn[data-privacy="1"] .ag-br-ah-cam{display:none!important}`,
    `${B} .ag-br-ah-cam-ic{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block}${B} .ag-br-ah-img{width:100%;height:100%;object-fit:cover;display:block;border-radius:999px}`,
    `${B} .ag-br-ah-mask-ic{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;display:block}${B} .ag-br-ah-geo{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;overflow:visible}`,
    `${HA} .ag-br-ah-g{transform-box:fill-box;transform-origin:center;animation:agBrAhBloom 540ms cubic-bezier(0.22,1.18,0.36,1) var(--bd,60ms) both!important;transition:translate 380ms cubic-bezier(0.22,1.2,0.36,1),scale 380ms cubic-bezier(0.22,1.2,0.36,1)}`,
    `${B} .ag-br-ah-g1{--bx:88px;--by:22px;--br:-24deg;--bd:60ms;--hx:-9px;--hy:-6px}${B} .ag-br-ah-g2{--bx:72px;--by:-16px;--br:22deg;--bd:110ms;--hx:-8px;--hy:5px}${B} .ag-br-ah-g3{--bx:56px;--by:24px;--br:-18deg;--bd:160ms;--hx:-6px;--hy:-8px}`,
    `${B} .ag-br-ah-g4{--bx:-76px;--by:18px;--br:26deg;--bd:85ms;--hx:9px;--hy:-6px}${B} .ag-br-ah-g5{--bx:-90px;--by:-18px;--br:-22deg;--bd:145ms;--hx:8px;--hy:6px}${B} .ag-br-ah-g6{--bx:-58px;--by:-22px;--br:18deg;--bd:205ms;--hx:7px;--hy:8px}`,
    `${B} .ag-br-ah-stage:hover .ag-br-ah-g{translate:var(--hx,0px) var(--hy,0px);scale:1.09}${HA} :is(.ag-br-ah-s1,.ag-br-ah-s2,.ag-br-ah-s3,.ag-br-ah-s4,.ag-br-ah-s5,.ag-br-ah-s6){transform-box:fill-box;transform-origin:center}`,
    `${HA} .ag-br-ah-s1{fill:var(--ah-c1);animation:agBrAhFloatA 3.4s ${E} 0s infinite both!important}${HA} .ag-br-ah-s2{fill:var(--ah-c2);animation:agBrAhFloatB 3.1s ${E} 0.14s infinite both!important}`,
    `${HA} .ag-br-ah-s3{fill:var(--ah-c3);animation:agBrAhFloatC 4.0s ${E} 0.24s infinite both!important}${HA} .ag-br-ah-s4{fill:var(--ah-c4);animation:agBrAhFloatD 3.8s ${E} 0.08s infinite both!important}`,
    `${HA} .ag-br-ah-s5{fill:var(--ah-c5);animation:agBrAhFloatA 3.5s ${E} 0.2s infinite both!important}${HA} .ag-br-ah-s6{fill:var(--ah-c6);animation:agBrAhFloatB 3.2s ${E} 0.28s infinite both!important}`,
    `${HA} .ag-br-ah-name{margin-top:12px;font-size:21px;line-height:1.25;font-weight:600;letter-spacing:-0.02em;color:var(--ag-borealis-ink-1);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;animation:agBrAhRise 420ms cubic-bezier(0.22,1,0.36,1) 110ms both!important}`,
    `${HA} .ag-br-ah-email{margin-top:3px;font-size:13px;line-height:1.4;font-weight:450;color:var(--ag-borealis-ink-2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;animation:agBrAhRise 420ms cubic-bezier(0.22,1,0.36,1) 165ms both!important}`,
    `${HA} .ag-br-ah-meta{margin-top:12px;display:inline-flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;animation:agBrAhRise 440ms cubic-bezier(0.22,1,0.36,1) 220ms both!important}`,
    `${B} .ag-br-ah-plan{display:inline-flex;align-items:center;gap:6px;padding:5px 13px;border-radius:999px;background:var(--ah-pb);color:var(--ah-pi);font-size:12px;line-height:1.2;font-weight:580;letter-spacing:0.005em}`,
    `${B} .ag-br-ah-reset{display:inline-flex;align-items:center;gap:4px;padding:5px 11px;border:0!important;border-radius:999px!important;background:var(--ag-borealis-well)!important;color:var(--ag-borealis-ink-2)!important;box-shadow:none!important;font-size:11.5px;line-height:1.2;font-weight:540;cursor:pointer;transition:background-color 140ms ease,color 140ms ease}`,
    `${B} .ag-br-ah-reset:hover{background:var(--ag-borealis-hover)!important;color:var(--ag-borealis-ink-1)!important}${B} :is(.ag-br-ah-plan,.ag-br-ah-reset,.ag-br-ah-meta)[hidden]{display:none!important}${B} .ag-br-ah-pstar{width:12px;height:12px;fill:currentColor;display:block;flex:none}`,
    `${HF} #ag-br-account-hero[data-suspended="1"] ${ANIM_SEL},${HF}:is([data-ag-cs-win-blur="1"],[data-ag-borealis-motion="off"],[data-ag-cs-motion="off"],[data-ag-cs-perf-mode="performance"]) #ag-br-account-hero ${ANIM_SEL}{animation:none!important;transition:none!important}`,
    `${HF} [data-ag-br-account-card="1"]{background:var(--ag-borealis-surface)!important;background-image:none!important;border:0!important;border-radius:16px!important;box-shadow:var(--ag-borealis-island-shadow)!important;padding:14px 16px!important;color:var(--ag-borealis-ink-1)!important}`,
    `${HF} button[data-ag-br-signout="1"]{background:var(--ag-borealis-coral-soft)!important;background-image:none!important;border:0!important;border-radius:999px!important;box-shadow:none!important;color:var(--ag-borealis-coral)!important;padding:7px 18px!important;font-weight:560!important;transition:background-color 150ms ease,color 150ms ease,transform 160ms var(--ag-borealis-spring-fast)!important}`,
    `${HF} button[data-ag-br-signout="1"]:hover{background:var(--ag-borealis-coral)!important;color:var(--ag-borealis-surface)!important}${HF} button[data-ag-br-signout="1"]:active{transform:scale(0.97)!important}`,
    `${HF} :is([data-testid="settings-sidebar"],div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"]) [data-ag-br-settings-profile="1"]{background:var(--ag-borealis-surface)!important;border:0!important;border-radius:14px!important;box-shadow:var(--ag-borealis-island-shadow)!important;padding:8px 10px!important;margin:6px 0 2px!important;height:auto!important;min-height:46px!important;transition:background-color 140ms ease,box-shadow 160ms ease!important}`,
    `${HF} :is([data-testid="settings-sidebar"],div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"]) [data-ag-br-settings-profile="1"]:hover{background:var(--ag-borealis-hover)!important}`,
    `${H} [data-ag-br-settings-profile="1"] .ag-br-kit-lead,${H} [data-ag-br-sp-orig="1"]{display:none!important}`,
    `${H} .ag-br-sp-av{width:30px;height:30px;min-width:30px;border-radius:999px;overflow:hidden;display:inline-flex;align-items:center;justify-content:center;flex:none;font-size:12.5px;font-weight:600;color:#fff;user-select:none}`,
    `${H} .ag-br-sp-av[data-privacy="1"]{background:var(--ag-borealis-well)!important;color:var(--ag-borealis-ink-2)!important}${H} .ag-br-sp-av img{width:100%;height:100%;object-fit:cover;display:block;border-radius:999px}${H} .ag-br-sp-av svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;display:block}`,
    `@media (prefers-reduced-motion:reduce){${HF}:not([data-ag-cs-ignore-rm="1"]):not([data-ag-borealis-motion="full"]):not([data-ag-cs-motion="standard"]):not([data-ag-cs-motion="ultra"]) #ag-br-account-hero ${ANIM_SEL}{animation:none!important;transition:none!important}}`,
  ].join('\n');

  const safe = (f) => { try { return f(); } catch {} };
  const ga = (n, k) => safe(() => n?.getAttribute?.(k)) ?? '';
  const sa = (n, k, v) => safe(() => n?.setAttribute?.(k, String(v)));
  const ra = (n, k) => safe(() => n?.removeAttribute?.(k));
  const qs = (n, s) => safe(() => n?.querySelector?.(s)) || null;
  const qsa = (n, s) => { const r = safe(() => n?.querySelectorAll?.(s)); return r ? Array.from(r) : []; };
  const mk = (doc, tag, cls, txt) => { const el = doc.createElement(tag); if (cls) el.className = cls; if (txt !== undefined) el.textContent = txt; return el; };
  const mkSvg = (doc, tag, attrs) => {
    const n = typeof doc.createElementNS === 'function' ? doc.createElementNS(SVG_NS, tag) : doc.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) sa(n, k, v);
    return n;
  };
  const isZh = (doc) => {
    const lang = String(ga(doc?.documentElement, 'data-ag-cs-lang') || doc?.documentElement?.lang || '').toLowerCase();
    return lang.startsWith('zh') || /[\u4e00-\u9fff]/.test(String(qs(doc, '[data-testid="settings-sidebar"], [data-ag-cs-settings-nav="1"]')?.textContent || ''));
  };
  const pickTone = (seed) => {
    let h = 0;
    const str = String(seed || 'U').toLowerCase();
    for (let i = 0; i < str.length; i += 1) h = ((h * 31) + str.charCodeAt(i)) >>> 0;
    return AVATAR_TONES[h % AVATAR_TONES.length];
  };
  const initialOf = (name, email) => { const ch = Array.from(String(name || email || 'U').trim())[0] || 'U'; return /[a-z]/i.test(ch) ? ch.toUpperCase() : ch; };

  function scorePlanName(p) {
    const s = String(p || '').trim();
    if (!s) return 0;
    if (/google\s+ai\s+ultra/i.test(s)) return 100;
    if (/google\s+(?:ai|one)\s+(?:pro|premium|standard|enterprise)/i.test(s)) return 90;
    if (/(?:ai\s+ultra|team\s+premium|enterprise)/i.test(s)) return 80;
    if (/(?:ai\s+pro|team\s+standard)/i.test(s)) return 70;
    if (/ultra/i.test(s)) return 65;
    if (/^(?:pro|standard|free|plus|basic)$/i.test(s)) return 25;
    return 45;
  }

  function pickBestPlan(domPlan, reduxPlans) {
    const cands = [];
    if (domPlan) cands.push({ text: domPlan, score: scorePlanName(domPlan) + 15 });
    for (const p of (reduxPlans || [])) cands.push({ text: p, score: scorePlanName(p) });
    cands.sort((a, b) => b.score - a.score);
    return cands[0]?.text || '';
  }

  const isSwOn = (el) => Boolean(el && (el.checked === true || ga(el, 'aria-checked') === 'true' || ga(el, 'data-state') === 'checked' || (typeof el.hasAttribute === 'function' && el.hasAttribute('data-checked') && ga(el, 'data-checked') !== 'false')));

  function detectPrivacyToggle(scope) {
    if (!scope) return { found: false, checked: false, el: null };
    for (const sw of qsa(scope, '[role="switch"], input[type="checkbox"]')) {
      const txt = [ga(sw, 'aria-label'), ga(sw, 'title'), sw.parentElement?.textContent, sw.parentElement?.parentElement?.textContent].filter(Boolean).join(' ');
      if (PRIVACY_RE.test(txt)) return { found: true, checked: isSwOn(sw), el: sw };
    }
    return { found: false, checked: false, el: null };
  }

  function findSettingsContainers(doc) {
    const scroller = qs(doc, '[data-testid="settings-main-scroller"]');
    const sidebar = qs(doc, '[data-testid="settings-sidebar"], div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"]');
    const dialog = scroller?.closest?.('div[role="dialog"]') || sidebar?.closest?.('div[role="dialog"]') || qs(doc, 'div[role="dialog"][data-ag-cs-settings-dlg="1"]');
    return { dialog, sidebar, main: scroller || (dialog ? (qs(dialog, '[data-testid="settings-main-scroller"]') || dialog) : null) };
  }

  function findSignOutButton(scope) {
    if (!scope) return null;
    return qsa(scope, 'button').find((b) => !b.closest?.(`#${HERO_ID}`) && SIGNOUT_RE.test(String(b.textContent || ga(b, 'aria-label') || '').trim())) || null;
  }

  function isAccountTabActive(sidebar, main) {
    if (!main) return false;
    if (sidebar) {
      const navItems = qsa(sidebar, '[data-testid^="settings-nav-item-"]');
      const items = navItems.length ? navItems : qsa(sidebar, 'nav button, nav a, [role="tab"]');
      let otherActive = false;
      for (const item of items) {
        const active = ['page', 'true'].includes(ga(item, 'aria-current')) || ga(item, 'aria-selected') === 'true'
          || ga(item, 'data-active') === 'true' || ga(item, 'data-selected') === 'true' || ga(item, 'data-state') === 'active'
          || ga(item, 'data-ag-cs-nav-active') === '1' || /\b(?:bg-sidebar-secondary|bg-secondary|bg-accent|is-active|active)\b/.test(String(item.className || ''));
        if (!active) continue;
        const tid = ga(item, 'data-testid'), txt = String(item.textContent || '').trim();
        if (/account/i.test(tid) || ACCOUNT_TAB_RE.test(txt)) return true;
        if (tid || txt) otherActive = true;
      }
      if (otherActive) return false;
    }
    if (qsa(main, 'h1, h2').some((h) => !h.closest?.(`#${HERO_ID}`) && ACCOUNT_TAB_RE.test(String(h.textContent || '').trim()))) return true;
    return Boolean(findSignOutButton(main) && (detectPrivacyToggle(main).found || PLAN_ROW_RE.test(String(main.textContent || ''))));
  }

  function extractDomPlan(main) {
    if (!main) return '';
    for (const el of qsa(main, 'div, span, p, h3, h4')) {
      if (el.closest?.(`#${HERO_ID}`) || el.children?.length > 2) continue;
      const t = String(el.textContent || '').trim();
      if (!t || t.length > 96) continue;
      const lm = PLAN_LINE_RE.exec(t);
      if (lm) {
        const cleaned = lm[1].replace(/\s*(?:manage|upgrade|管理|升级).*$/i, '').replace(/\s+/g, ' ').trim();
        if (cleaned) {
          const exact = PLAN_LABEL_RE.exec(cleaned);
          return exact ? exact[0].replace(/\s+/g, ' ').trim() : cleaned.slice(0, 40);
        }
      }
    }
    const pm = PLAN_LABEL_RE.exec(String(main.textContent || ''));
    return pm ? pm[0].replace(/\s+/g, ' ').trim() : '';
  }

  function readDomProfile(main, sidebar) {
    let email = '', name = '', avatarUrl = '', plan = extractDomPlan(main);
    for (const sc of [main, sidebar].filter(Boolean)) {
      if (!avatarUrl) {
        const img = qsa(sc, 'img').find((n) => !n.closest?.(`#${HERO_ID}`) && !n.closest?.('.ag-br-sp-av') && SAFE_IMG_RE.test(String(n.getAttribute?.('src') || n.src || '')));
        if (img) avatarUrl = String(img.getAttribute?.('src') || img.src || '').trim();
      }
      const raw = String(sc.textContent || '');
      if (!email) { const em = EMAIL_RE.exec(raw); if (em) email = em[0]; }
      if (!plan) { const pm = PLAN_LABEL_RE.exec(raw); if (pm) plan = pm[0].replace(/\s+/g, ' ').trim(); }
    }
    if (!name && email) {
      for (const el of (sidebar ? qsa(sidebar, 'span, div, p') : [])) {
        if (el.children?.length) continue;
        const t = String(el.textContent || '').trim();
        if (t && t !== email && !EMAIL_RE.test(t) && t.length <= 40 && el.parentElement?.textContent?.includes(email)) { name = t; break; }
      }
      if (!name) name = email.split('@')[0];
    }
    return { name, email, avatarUrl, plan };
  }

  function buildGeoDecorSvg(doc) {
    const svg = mkSvg(doc, 'svg', { class: 'ag-br-ah-geo', viewBox: '0 0 320 112', 'aria-hidden': 'true' });
    const shapes = [
      ['ag-br-ah-g1', 'rect', { class: 'ag-br-ah-s1', x: 32, y: 26, width: 26, height: 11, rx: 5.5 }],
      ['ag-br-ah-g2', 'path', { class: 'ag-br-ah-s2', d: 'M74 62 C75.5 67.2 78.3 70 83.5 71.5 C78.3 73 75.5 75.8 74 81 C72.5 75.8 69.7 73 64.5 71.5 C69.7 70 72.5 67.2 74 62 Z' }],
      ['ag-br-ah-g3', 'circle', { class: 'ag-br-ah-s3', cx: 92, cy: 25, r: 5.5 }],
      ['ag-br-ah-g4', 'path', { class: 'ag-br-ah-s4', d: 'M242 18 C245.5 18 247.2 21.4 250 22.6 C252.8 23.8 256.2 23.2 257.4 26.6 C258.6 30 255.8 32.2 255.8 35.6 C255.8 39 258.6 41.2 257.4 44.6 C256.2 48 252.8 47.4 250 48.6 C247.2 49.8 245.5 53.2 242 53.2 C238.5 53.2 236.8 49.8 234 48.6 C231.2 47.4 227.8 48 226.6 44.6 C225.4 41.2 228.2 39 228.2 35.6 C228.2 32.2 225.4 30 226.6 26.6 C227.8 23.2 231.2 23.8 234 22.6 C236.8 21.4 238.5 18 242 18 Z' }],
      ['ag-br-ah-g5', 'rect', { class: 'ag-br-ah-s5', x: 262, y: 66, width: 22, height: 9.5, rx: 4.75 }],
      ['ag-br-ah-g6', 'path', { class: 'ag-br-ah-s6', d: 'M224 72 C225 75.6 226.9 77.5 230.5 78.5 C226.9 79.5 225 81.4 224 85 C223 81.4 221.1 79.5 217.5 78.5 C221.1 77.5 223 75.6 224 72 Z' }],
    ];
    for (const [gc, t, a] of shapes) {
      const g = mkSvg(doc, 'g', { class: `ag-br-ah-g ${gc}` });
      g.appendChild(mkSvg(doc, t, a));
      svg.appendChild(g);
    }
    return svg;
  }

  function buildPrivacyIconSvg(doc, cls) {
    const svg = mkSvg(doc, 'svg', { class: cls || 'ag-br-ah-mask-ic', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    svg.appendChild(mkSvg(doc, 'path', { d: 'M12 3.5L5.5 6.2V11.4C5.5 15.6 8.3 19.2 12 20.5C15.7 19.2 18.5 15.6 18.5 11.4V6.2L12 3.5Z' }));
    svg.appendChild(mkSvg(doc, 'circle', { cx: 12, cy: 10.2, r: 2.1 }));
    svg.appendChild(mkSvg(doc, 'path', { d: 'M8.8 15.4C9.5 14 10.7 13.3 12 13.3C13.3 13.3 14.5 14 15.2 15.4' }));
    return svg;
  }

  function buildCameraIconSvg(doc) {
    const svg = mkSvg(doc, 'svg', { class: 'ag-br-ah-cam-ic', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    svg.appendChild(mkSvg(doc, 'path', { d: 'M4 8.5C4 7.4 4.9 6.5 6 6.5H8.1L9.4 4.8C9.8 4.3 10.4 4 11 4H13C13.6 4 14.2 4.3 14.6 4.8L15.9 6.5H18C19.1 6.5 20 7.4 20 8.5V17.5C20 18.6 19.1 19.5 18 19.5H6C4.9 19.5 4 18.6 4 17.5V8.5Z' }));
    svg.appendChild(mkSvg(doc, 'circle', { cx: 12, cy: 13, r: 3.3 }));
    return svg;
  }

  function buildPlanStarSvg(doc) {
    const svg = mkSvg(doc, 'svg', { class: 'ag-br-ah-pstar', viewBox: '0 0 16 16', 'aria-hidden': 'true' });
    svg.appendChild(mkSvg(doc, 'path', { d: 'M8 1.5C8.7 5.2 10.8 7.3 14.5 8C10.8 8.7 8.7 10.8 8 14.5C7.3 10.8 5.2 8.7 1.5 8C5.2 7.3 7.3 5.2 8 1.5Z' }));
    return svg;
  }

  const mountBoxOf = (main) => {
    const f = main?.firstElementChild;
    return f && f.id !== HERO_ID && f.tagName === 'DIV' && f.children?.length > 0 ? f : main;
  };

  function createAccountHeroController(doc, opts = {}) {
    let destroyed = false, styleEl = null, heroEl = null, avatarBtn = null, avatarBox = null, nameEl = null, emailEl = null, metaEl = null, planEl = null, planTextEl = null, resetBtn = null;
    let failedAvatarUrl = '', lastKey = '', lastSpKey = '', lastPol = 'dark', suspended = false, obs = null, obsRoot = null, moTimer = 0, deferTimer = 0;
    let spAvEl = null, spOrigEl = null, unsubAvatar = null, evAvatarHandler = null;
    const tSignOut = new Set(), tCards = new Set(), tProfs = new Set(), listeners = [];
    const dbg = { active: false, mounted: false, hiddenPrivacy: false, hasAvatarImg: false, hasCustomAvatar: false, nameMasked: false, planLabel: '', signOutTagged: false, profileCardTagged: false, observerActive: false };

    const syncTags = (set, attr, nodes) => {
      const next = new Set(nodes);
      for (const old of Array.from(set)) if (!next.has(old) || old.isConnected === false) { ra(old, attr); set.delete(old); }
      for (const n of next) { if (ga(n, attr) !== '1') sa(n, attr, '1'); set.add(n); }
    };
    const setHid = (el, hide) => { if (!el) return; el.hidden = Boolean(hide); if (hide) sa(el, 'hidden', ''); else ra(el, 'hidden'); };
    const isPaused = () => {
      if (suspended || doc?.hidden || opts.isSuspended?.() === true) return true;
      const h = doc?.documentElement;
      return ga(h, 'data-ag-cs-win-blur') === '1' || ga(h, 'data-ag-borealis-motion') === 'off' || ga(h, 'data-ag-cs-motion') === 'off' || ga(h, 'data-ag-cs-perf-mode') === 'performance';
    };

    const onAvatarUpdated = () => {
      if (destroyed) return;
      failedAvatarUrl = ''; lastKey = ''; lastSpKey = '';
      sync(lastPol, suspended);
    };
    function ensureAvatarSub() {
      if (!unsubAvatar && typeof mods.userProfile?.onAvatarChange === 'function') {
        unsubAvatar = mods.userProfile.onAvatarChange(onAvatarUpdated);
      }
    }
    ensureAvatarSub();
    const evName = mods.userProfile?.EVENT_NAME || 'ag-br-avatar-change';
    if (typeof root.addEventListener === 'function') {
      evAvatarHandler = onAvatarUpdated;
      safe(() => root.addEventListener(evName, evAvatarHandler, false));
    }

    function ensureStyle() {
      if (destroyed || !doc?.head) return;
      if (!styleEl || styleEl.isConnected === false) {
        styleEl = doc.getElementById?.(STYLE_ID) || mk(doc, 'style');
        if (!styleEl.id) { styleEl.id = STYLE_ID; sa(styleEl, OWNED, '1'); }
        if (styleEl.parentNode !== doc.head) doc.head.appendChild(styleEl);
      }
      if (styleEl.textContent !== HERO_CSS) styleEl.textContent = HERO_CSS;
    }

    function ensureHero() {
      if (heroEl) return heroEl;
      heroEl = mk(doc, 'section', 'ag-br-account-hero');
      heroEl.id = HERO_ID; sa(heroEl, OWNED, '1'); sa(heroEl, 'data-testid', 'borealis-account-hero');
      const stage = mk(doc, 'div', 'ag-br-ah-stage'), ring = mk(doc, 'div', 'ag-br-ah-ring');
      avatarBtn = mk(doc, 'button', 'ag-br-ah-av-btn');
      avatarBtn.type = 'button'; sa(avatarBtn, 'data-testid', 'borealis-avatar-upload-btn');
      avatarBox = mk(doc, 'div', 'ag-br-ah-av');
      const cam = mk(doc, 'span', 'ag-br-ah-cam');
      sa(cam, 'aria-hidden', 'true'); cam.appendChild(buildCameraIconSvg(doc));
      avatarBtn.appendChild(avatarBox); avatarBtn.appendChild(cam);
      avatarBtn.addEventListener?.('click', (e) => {
        safe(() => e?.stopPropagation?.());
        if (destroyed || avatarBtn.disabled || dbg.hiddenPrivacy) return;
        safe(() => mods.userProfile?.pickCustomAvatar?.(doc));
      });
      ring.appendChild(avatarBtn); stage.appendChild(buildGeoDecorSvg(doc)); stage.appendChild(ring);
      nameEl = mk(doc, 'div', 'ag-br-ah-name'); emailEl = mk(doc, 'div', 'ag-br-ah-email');
      metaEl = mk(doc, 'div', 'ag-br-ah-meta');
      planEl = mk(doc, 'div', 'ag-br-ah-plan'); planTextEl = mk(doc, 'span', 'ag-br-ah-plan-txt');
      planEl.appendChild(buildPlanStarSvg(doc)); planEl.appendChild(planTextEl); setHid(planEl, true);
      resetBtn = mk(doc, 'button', 'ag-br-ah-reset');
      resetBtn.type = 'button'; sa(resetBtn, 'data-testid', 'borealis-avatar-reset-btn'); setHid(resetBtn, true);
      resetBtn.addEventListener?.('click', (e) => {
        safe(() => e?.stopPropagation?.());
        if (destroyed) return;
        safe(() => mods.userProfile?.clearCustomAvatar?.(doc));
      });
      metaEl.appendChild(planEl); metaEl.appendChild(resetBtn); setHid(metaEl, true);
      heroEl.appendChild(stage); heroEl.appendChild(nameEl); heroEl.appendChild(emailEl); heroEl.appendChild(metaEl);
      return heroEl;
    }

    function unmountHero() {
      if (heroEl?.parentNode) safe(() => heroEl.remove());
      dbg.active = false; dbg.mounted = false;
    }

    function unbindWatcher() {
      if (moTimer) { safe(() => root.clearTimeout?.(moTimer)); moTimer = 0; }
      if (deferTimer) { safe(() => root.clearTimeout?.(deferTimer)); deferTimer = 0; }
      if (obs) { safe(() => obs.disconnect()); obs = null; }
      obsRoot = null;
      while (listeners.length) { const [t, ev, fn, cap] = listeners.pop(); safe(() => t.removeEventListener(ev, fn, cap)); }
      dbg.observerActive = false;
    }

    function clearSidebarAvatar() {
      if (spAvEl?.parentNode) safe(() => spAvEl.remove());
      if (spOrigEl) ra(spOrigEl, SP_ORIG_ATTR);
      spAvEl = null; spOrigEl = null; lastSpKey = '';
    }

    function renderAvatarContent(box, profile, hiddenPrivacy, imgCls, maskCls) {
      box.textContent = '';
      while (box.firstChild) safe(() => (box.firstChild.remove ? box.firstChild.remove() : box.removeChild(box.firstChild)));
      if (hiddenPrivacy) {
        sa(box, 'data-privacy', '1'); box.style.background = ''; box.appendChild(buildPrivacyIconSvg(doc, maskCls));
        return false;
      }
      ra(box, 'data-privacy');
      const url = profile.effectiveAvatarUrl;
      if (url && url !== failedAvatarUrl) {
        box.style.background = 'var(--ag-borealis-well)';
        const img = mk(doc, 'img', imgCls); img.alt = profile.name || 'Avatar'; img.src = url;
        img.addEventListener?.('error', () => { failedAvatarUrl = url; lastKey = ''; lastSpKey = ''; if (!destroyed) sync(lastPol, suspended); });
        box.appendChild(img);
        return true;
      }
      box.style.background = profile.tone;
      box.textContent = profile.initial1;
      return false;
    }

    function isSafeProfileLeaf(el, sidebar) {
      if (!el || el === sidebar || el.nodeType !== 1 || el.tagName === 'NAV') return false;
      if (qsa(el, 'nav, input, [role="searchbox"]').length > 0) return false;
      if (qsa(el, '[data-testid^="settings-nav-item-"]').length > 0) return false;
      if (qsa(el, 'button, a, [role="tab"]').length > 1) return false;
      if (typeof el.getBoundingClientRect === 'function') {
        const r = safe(() => el.getBoundingClientRect());
        if (r && Number.isFinite(r.height) && r.height > 76) return false;
      }
      return true;
    }

    function findSidebarProfileLeaf(sidebar) {
      if (!sidebar) return null;
      const direct = qs(sidebar, '[data-testid="settings-nav-item-Account"], [data-testid="settings-account-button"], [data-testid="settings-profile-card"]');
      if (direct && isSafeProfileLeaf(direct, sidebar)) return direct;
      const all = qsa(sidebar, 'button, a, div');
      for (let i = all.length - 1; i >= 0; i -= 1) {
        const el = all[i];
        if (isSafeProfileLeaf(el, sidebar) && EMAIL_RE.test(String(el.textContent || '')) && qs(el, 'img, [class*="rounded-full"]')) return el;
      }
      for (let i = all.length - 1; i >= 0; i -= 1) {
        const el = all[i];
        if (isSafeProfileLeaf(el, sidebar) && EMAIL_RE.test(String(el.textContent || ''))) return el;
      }
      for (let i = all.length - 1; i >= 0; i -= 1) {
        const el = all[i];
        if (isSafeProfileLeaf(el, sidebar) && String(el.textContent || '').trim() && qs(el, 'img, [class*="rounded-full"]')) return el;
      }
      return null;
    }

    function syncSidebarProfile(sidebar, profile, hiddenPrivacy) {
      const bot = findSidebarProfileLeaf(sidebar);
      if (sidebar) {
        if (ga(sidebar, PROFILE_ATTR)) ra(sidebar, PROFILE_ATTR);
        for (const stale of qsa(sidebar, `[${PROFILE_ATTR}]`)) if (stale !== bot) ra(stale, PROFILE_ATTR);
      }
      syncTags(tProfs, PROFILE_ATTR, bot ? [bot] : []);
      dbg.profileCardTagged = Boolean(bot);
      if (!bot) { clearSidebarAvatar(); return; }
      const orig = qsa(bot, 'img, [class*="rounded-full"]').find((n) => !n.closest?.('.ag-br-sp-av') && n !== bot) || null;
      if (spOrigEl && spOrigEl !== orig) { ra(spOrigEl, SP_ORIG_ATTR); spOrigEl = null; }
      if (!orig) { clearSidebarAvatar(); return; }
      spOrigEl = orig;
      if (ga(orig, SP_ORIG_ATTR) !== '1') sa(orig, SP_ORIG_ATTR, '1');
      if (!spAvEl) {
        spAvEl = mk(doc, 'span', 'ag-br-sp-av');
        sa(spAvEl, OWNED, '1'); sa(spAvEl, 'aria-hidden', 'true'); sa(spAvEl, 'data-testid', 'borealis-settings-profile-avatar');
      }
      const parent = orig.parentNode;
      if (parent && spAvEl.parentNode !== parent) safe(() => parent.insertBefore(spAvEl, orig));
      const useUrl = !hiddenPrivacy && profile.effectiveAvatarUrl && profile.effectiveAvatarUrl !== failedAvatarUrl ? profile.effectiveAvatarUrl : '';
      const key = `${hiddenPrivacy ? 1 : 0}|${profile.tone}|${profile.initial1}|${useUrl}`;
      if (key !== lastSpKey) {
        lastSpKey = key;
        renderAvatarContent(spAvEl, profile, hiddenPrivacy, '', '');
      }
    }

    function tagAccountControls(main) {
      const signOut = findSignOutButton(main);
      syncTags(tSignOut, SIGNOUT_ATTR, signOut ? [signOut] : []);
      dbg.signOutTagged = Boolean(signOut);
      const nextCards = [], box = mountBoxOf(main);
      if (box) {
        for (const ch of Array.from(box.children || [])) {
          if (!ch || ch.id === HERO_ID || ch.nodeType !== 1 || ['H1', 'H2', 'HEADER'].includes(ch.tagName)) continue;
          const cls = String(ch.className || '');
          if (!/\b(?:agy-card|bg-card|border)\b/.test(cls) && (PLAN_ROW_RE.test(String(ch.textContent || '')) || findSignOutButton(ch) || detectPrivacyToggle(ch).found)) nextCards.push(ch);
        }
      }
      syncTags(tCards, CARD_ATTR, nextCards);
    }

    function buildUnifiedProfile(main, sidebar) {
      const up = safe(() => mods.userProfile?.getProfile?.(doc)) || null;
      const dm = readDomProfile(main, sidebar);
      const domPriv = detectPrivacyToggle(main);
      const hiddenPrivacy = domPriv.found ? domPriv.checked : Boolean(up?.privacyHidden);
      const name = up?.name || dm.name || '';
      const email = up?.email || dm.email || '';
      const customAvatarUrl = up?.customAvatarUrl || '';
      const baseAvatarUrl = up?.avatarUrl || dm.avatarUrl || '';
      const effectiveAvatarUrl = hiddenPrivacy ? '' : (customAvatarUrl || baseAvatarUrl);
      const initial1 = (up && (up.name || up.email)) ? up.initial1 : initialOf(name, email);
      const tone = (up && (up.name || up.email)) ? up.tone : pickTone(email || name || initial1);
      const plan = pickBestPlan(dm.plan, up?.plans);
      return { name, email, initial1, tone, customAvatarUrl, effectiveAvatarUrl, plan, hiddenPrivacy };
    }

    function renderHero(profile) {
      const zh = isZh(doc), hiddenPrivacy = profile.hiddenPrivacy;
      const dName = hiddenPrivacy ? (zh ? '已隐藏姓名' : 'Name hidden') : (profile.name || (zh ? 'Google 账户' : 'Google Account'));
      const dEmail = hiddenPrivacy ? '••••••@••••' : (profile.email || '');
      const plan = profile.plan || '';
      const hasCustom = !hiddenPrivacy && Boolean(profile.customAvatarUrl);
      const useImg = !hiddenPrivacy && Boolean(profile.effectiveAvatarUrl) && profile.effectiveAvatarUrl !== failedAvatarUrl;
      const key = `${zh ? 1 : 0}|${hiddenPrivacy ? 1 : 0}|${dName}|${dEmail}|${plan}|${hasCustom ? 1 : 0}|${profile.tone}|${profile.initial1}|${useImg ? profile.effectiveAvatarUrl : ''}`;
      sa(heroEl, 'data-suspended', isPaused() ? '1' : '0');
      dbg.hiddenPrivacy = hiddenPrivacy; dbg.nameMasked = hiddenPrivacy; dbg.hasAvatarImg = useImg; dbg.hasCustomAvatar = hasCustom; dbg.planLabel = plan;
      if (key === lastKey) return;
      lastKey = key;

      avatarBtn.disabled = hiddenPrivacy;
      if (hiddenPrivacy) sa(avatarBtn, 'data-privacy', '1'); else ra(avatarBtn, 'data-privacy');
      sa(avatarBtn, 'aria-label', hiddenPrivacy ? (zh ? '隐私模式已隐藏头像' : 'Avatar hidden in privacy mode') : (zh ? '点击上传自定义头像' : 'Click to upload custom avatar'));
      sa(avatarBtn, 'title', hiddenPrivacy ? '' : (zh ? '点击更换自定义头像' : 'Click to change avatar'));
      renderAvatarContent(avatarBox, profile, hiddenPrivacy, 'ag-br-ah-img', 'ag-br-ah-mask-ic');

      nameEl.textContent = dName; emailEl.textContent = dEmail; setHid(emailEl, !dEmail);
      planTextEl.textContent = plan; setHid(planEl, !plan);
      resetBtn.textContent = zh ? '恢复默认' : 'Reset photo';
      setHid(resetBtn, !hasCustom);
      setHid(metaEl, !plan && !hasCustom);
    }

    function bindWatcher(target) {
      if (!target || obsRoot === target) return;
      unbindWatcher();
      obsRoot = target;
      const schedImmediate = () => {
        if (destroyed) return;
        sync(lastPol, suspended);
        if (!deferTimer && typeof root.setTimeout === 'function') {
          deferTimer = root.setTimeout(() => { deferTimer = 0; if (!destroyed) sync(lastPol, suspended); }, 16);
          safe(() => deferTimer?.unref?.());
        }
      };
      if (typeof target.addEventListener === 'function') {
        target.addEventListener('click', schedImmediate, false); target.addEventListener('change', schedImmediate, false);
        listeners.push([target, 'click', schedImmediate, false], [target, 'change', schedImmediate, false]);
      }
      if (typeof root.MutationObserver === 'function') {
        let busy = false;
        const flushMo = () => {
          moTimer = 0;
          if (destroyed || busy) return;
          busy = true; try { sync(lastPol, suspended); } finally { busy = false; }
        };
        obs = new root.MutationObserver((muts) => {
          if (destroyed || busy || !muts.some((m) => !m.target?.closest?.(`#${HERO_ID}`) && !m.target?.closest?.('.ag-br-sp-av'))) return;
          if (typeof root.setTimeout !== 'function') { flushMo(); return; }
          if (moTimer) safe(() => root.clearTimeout?.(moTimer));
          moTimer = root.setTimeout(flushMo, 80);
          safe(() => moTimer?.unref?.());
        });
        safe(() => {
          obs.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'data-state', 'data-checked', 'aria-current', 'aria-selected', 'data-active', 'class'] });
          dbg.observerActive = true;
        });
      }
    }

    function setSuspended(next) {
      suspended = Boolean(next);
      if (heroEl) sa(heroEl, 'data-suspended', isPaused() ? '1' : '0');
    }

    function sync(polarity, nextSusp) {
      if (destroyed || !doc?.body) return;
      ensureAvatarSub();
      if (polarity === 'light' || polarity === 'dark') lastPol = polarity;
      else if (typeof opts.getPolarity === 'function') lastPol = opts.getPolarity() === 'light' ? 'light' : 'dark';
      if (typeof nextSusp === 'boolean') suspended = nextSusp;
      const { dialog, sidebar, main } = findSettingsContainers(doc);
      if (!dialog && !sidebar && !main) {
        unbindWatcher(); clearSidebarAvatar();
        syncTags(tSignOut, SIGNOUT_ATTR, []); syncTags(tCards, CARD_ATTR, []); syncTags(tProfs, PROFILE_ATTR, []);
        dbg.signOutTagged = false; dbg.profileCardTagged = false; unmountHero();
        return;
      }
      ensureStyle();
      const profile = buildUnifiedProfile(main, sidebar);
      syncSidebarProfile(sidebar, profile, profile.hiddenPrivacy);
      if (!main || !isAccountTabActive(sidebar, main)) {
        unbindWatcher();
        syncTags(tSignOut, SIGNOUT_ATTR, []); syncTags(tCards, CARD_ATTR, []); dbg.signOutTagged = false; unmountHero();
        return;
      }
      bindWatcher(dialog || main);
      const hero = ensureHero(), box = mountBoxOf(main);
      if (box && hero.parentNode !== box) { if (box.firstChild) box.insertBefore(hero, box.firstChild); else box.appendChild(hero); }
      renderHero(profile);
      tagAccountControls(main);
      dbg.active = true; dbg.mounted = Boolean(hero.parentNode);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (typeof unsubAvatar === 'function') { safe(() => unsubAvatar()); unsubAvatar = null; }
      if (evAvatarHandler && typeof root.removeEventListener === 'function') { safe(() => root.removeEventListener(evName, evAvatarHandler, false)); evAvatarHandler = null; }
      unbindWatcher();
      clearSidebarAvatar();
      syncTags(tSignOut, SIGNOUT_ATTR, []); syncTags(tCards, CARD_ATTR, []); syncTags(tProfs, PROFILE_ATTR, []);
      dbg.signOutTagged = false; dbg.profileCardTagged = false;
      unmountHero();
      if (styleEl) { safe(() => styleEl.remove()); styleEl = null; }
      heroEl = avatarBtn = avatarBox = nameEl = emailEl = metaEl = planEl = planTextEl = resetBtn = null; lastKey = '';
    }

    return { sync, setSuspended, destroy, getDebugState: () => ({ polarity: lastPol, suspended: isPaused(), ...dbg }) };
  }

  mods.createAccountHeroController = createAccountHeroController;
})(typeof window !== 'undefined' ? window : globalThis);
