(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const SVG_NS = 'http://www.w3.org/2000/svg', OWNED = 'data-ag-prism-theme-pack-owned';
  const STYLE_ID = 'ag-br-account-hero-css', HERO_ID = 'ag-br-account-hero';
  const SIGNOUT_ATTR = 'data-ag-br-signout', CARD_ATTR = 'data-ag-br-account-card', PROFILE_ATTR = 'data-ag-br-settings-profile';
  const EMAIL_RE = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
  const ACCOUNT_TAB_RE = /^\s*(account|账户|账号|帳號|帐户)\s*$/i;
  const SIGNOUT_RE = /^\s*(sign\s*out|log\s*out|退出登录|退出账号|登出|注销)\s*$/i;
  const PRIVACY_RE = /(hide\s+name|hide\s+email|name\s+and\s+email|隐藏姓名|隐藏名称|隐藏邮箱|隐私模式)/i;
  const PLAN_LABEL_RE = /(google\s+ai\s+(?:ultra|pro|standard|enterprise)|google\s+one\s+ai\s+premium|ai\s+ultra|ai\s+pro|team\s+(?:standard|premium)|enterprise|free\s+plan)/i;
  const PLAN_LINE_RE = /(?:your\s+plan|current\s+plan|当前方案|订阅方案|我的方案)\s*[:：]\s*([^\n\r]+)/i;
  const PLAN_ROW_RE = /(your\s+plan|current\s+plan|subscription|当前方案|订阅方案|我的方案|套餐|email|电子邮箱|邮箱)/i;
  const SAFE_IMG_RE = /^(?:https?:|data:image\/|blob:)/i;
  const AVATAR_TONES = Object.freeze(['#3b78f6', '#2b9a68', '#d97745', '#735ce6', '#c85a7c', '#2c8e99']);

  const HERO_CSS = [
    '@keyframes agBrAhFloatA{0%,100%{transform:translate3d(0,0,0) rotate(-14deg)}50%{transform:translate3d(0,-5px,0) rotate(-10deg)}}',
    '@keyframes agBrAhFloatB{0%,100%{transform:translate3d(0,0,0) scale(1)}50%{transform:translate3d(0,-4px,0) scale(1.06)}}',
    '@keyframes agBrAhFloatC{0%,100%{transform:translate3d(0,0,0) rotate(0deg)}50%{transform:translate3d(0,4px,0) rotate(12deg)}}',
    'html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_){',
    '& #ag-br-account-hero.ag-br-account-hero{--ah-c1:#253759;--ah-c2:#4a3726;--ah-c3:#224034;--ah-c4:#342c52;--ah-c5:#4a2930;--ah-c6:#273a5e;--ah-pb:rgba(91,155,255,0.16);--ah-pi:#9cc4ff;position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;margin:4px 0 18px;padding:32px 24px 26px;border:0!important;border-radius:24px!important;background:var(--ag-borealis-surface)!important;box-shadow:var(--ag-borealis-island-shadow)!important;color:var(--ag-borealis-ink-1)!important;overflow:hidden;box-sizing:border-box;font-family:var(--ag-borealis-sans)!important;',
    '& *{box-sizing:border-box}',
    '& .ag-br-ah-stage{position:relative;width:296px;max-width:100%;height:96px;display:flex;align-items:center;justify-content:center}',
    '& .ag-br-ah-ring{position:relative;z-index:2;width:88px;height:88px;padding:4px;border-radius:999px;background:var(--ag-borealis-canvas);box-shadow:var(--ag-borealis-shadow-e1);display:flex;align-items:center;justify-content:center}',
    '& .ag-br-ah-av{width:80px;height:80px;border-radius:999px;overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:600;letter-spacing:-0.02em;color:#fff;user-select:none}',
    '& .ag-br-ah-av[data-privacy="1"]{background:var(--ag-borealis-well)!important;color:var(--ag-borealis-ink-2)!important}',
    '& .ag-br-ah-img{width:100%;height:100%;object-fit:cover;display:block;border-radius:999px}',
    '& .ag-br-ah-mask-ic{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;display:block}',
    '& .ag-br-ah-geo{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1;overflow:visible}',
    '& :is(.ag-br-ah-s1,.ag-br-ah-s2,.ag-br-ah-s3,.ag-br-ah-s4,.ag-br-ah-s5,.ag-br-ah-s6){transform-box:fill-box;transform-origin:center}',
    '& .ag-br-ah-s1{fill:var(--ah-c1);animation:agBrAhFloatA 5.8s ease-in-out infinite}& .ag-br-ah-s2{fill:var(--ah-c2);animation:agBrAhFloatB 6.6s ease-in-out infinite 0.5s}& .ag-br-ah-s3{fill:var(--ah-c3);animation:agBrAhFloatC 7.2s ease-in-out infinite 0.9s}',
    '& .ag-br-ah-s4{fill:var(--ah-c4);animation:agBrAhFloatC 7.6s ease-in-out infinite 0.3s}& .ag-br-ah-s5{fill:var(--ah-c5);animation:agBrAhFloatA 6.2s ease-in-out infinite 0.8s}& .ag-br-ah-s6{fill:var(--ah-c6);animation:agBrAhFloatB 5.4s ease-in-out infinite 0.2s}',
    '& .ag-br-ah-name{margin-top:14px;font-size:21px;line-height:1.25;font-weight:600;letter-spacing:-0.02em;color:var(--ag-borealis-ink-1);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '& .ag-br-ah-email{margin-top:3px;font-size:13px;line-height:1.4;font-weight:450;color:var(--ag-borealis-ink-2);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '& .ag-br-ah-plan{margin-top:12px;display:inline-flex;align-items:center;gap:6px;padding:5px 13px;border-radius:999px;background:var(--ah-pb);color:var(--ah-pi);font-size:12px;line-height:1.2;font-weight:580;letter-spacing:0.005em}',
    '& .ag-br-ah-plan[hidden]{display:none!important}& .ag-br-ah-pstar{width:12px;height:12px;fill:currentColor;display:block;flex:none}',
    '&[data-suspended="1"] :is(.ag-br-ah-s1,.ag-br-ah-s2,.ag-br-ah-s3,.ag-br-ah-s4,.ag-br-ah-s5,.ag-br-ah-s6){animation:none!important}}',
    '&:is([data-ag-borealis-polarity="light"],[data-ag-cs-theme="light"],.theme-light) #ag-br-account-hero.ag-br-account-hero{--ah-c1:#d7e5ff;--ah-c2:#f5ddc3;--ah-c3:#cdecd9;--ah-c4:#e5ddfc;--ah-c5:#f8dce0;--ah-c6:#dce8ff;--ah-pb:#e6efff;--ah-pi:#1e50d6}',
    '&:is([data-ag-cs-win-blur="1"],[data-ag-borealis-motion="off"],[data-ag-cs-motion="off"],[data-ag-cs-perf-mode="performance"]) #ag-br-account-hero :is(.ag-br-ah-s1,.ag-br-ah-s2,.ag-br-ah-s3,.ag-br-ah-s4,.ag-br-ah-s5,.ag-br-ah-s6){animation:none!important;transition:none!important}',
    '& [data-ag-br-account-card="1"]{background:var(--ag-borealis-surface)!important;background-image:none!important;border:0!important;border-radius:16px!important;box-shadow:var(--ag-borealis-island-shadow)!important;padding:14px 16px!important;color:var(--ag-borealis-ink-1)!important}',
    '& button[data-ag-br-signout="1"]{background:var(--ag-borealis-coral-soft)!important;background-image:none!important;border:0!important;border-radius:999px!important;box-shadow:none!important;color:var(--ag-borealis-coral)!important;padding:7px 18px!important;font-weight:560!important;transition:background-color 150ms ease,color 150ms ease,transform 160ms var(--ag-borealis-spring-fast)!important;&:hover{background:var(--ag-borealis-coral)!important;color:var(--ag-borealis-surface)!important}&:active{transform:scale(0.97)!important}}',
    '& :is([data-testid="settings-sidebar"],div[role="dialog"][data-ag-cs-settings-dlg="1"] [data-ag-cs-settings-nav="1"]) [data-ag-br-settings-profile="1"]{background:var(--ag-borealis-surface)!important;border:0!important;border-radius:14px!important;box-shadow:var(--ag-borealis-island-shadow)!important;padding:8px 10px!important;margin:6px 8px 8px!important;transition:background-color 140ms ease,box-shadow 160ms ease!important;&:hover{background:var(--ag-borealis-hover)!important}}}',
    '@media (prefers-reduced-motion:reduce){html[data-ag-theme-id="borealis"] #ag-br-account-hero :is(.ag-br-ah-s1,.ag-br-ah-s2,.ag-br-ah-s3,.ag-br-ah-s4,.ag-br-ah-s5,.ag-br-ah-s6){animation:none!important;transition:none!important}}',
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
    for (const c of String(seed || 'A')) h = ((h * 31) + c.charCodeAt(0)) >>> 0;
    return AVATAR_TONES[h % AVATAR_TONES.length];
  };
  const initialOf = (name, email) => { const ch = Array.from(String(name || email || 'U').trim())[0] || 'U'; return /[a-z]/i.test(ch) ? ch.toUpperCase() : ch; };

  function findReduxStore(doc) {
    const anchors = qsa(doc, '[data-testid="settings-main-scroller"], [data-testid="settings-sidebar"], [role="dialog"], [data-testid="conversation-view"], [data-testid="agent-input-box"], [data-testid="new-conversation-button"], .agy-home');
    if (doc?.body?.firstElementChild) anchors.push(doc.body.firstElementChild);
    for (const el of anchors) {
      const k = (safe(() => Object.keys(el)) || []).find((s) => s.startsWith('__reactFiber$'));
      for (let f = k ? el[k] : null, d = 0; f && d < 80; f = f.return, d += 1) {
        const st = f.memoizedProps?.store || f.memoizedProps?.value?.store;
        if (typeof st?.getState === 'function') return st;
        for (let dep = f.dependencies?.firstContext; dep; dep = dep.next) {
          if (typeof dep.memoizedValue?.store?.getState === 'function') return dep.memoizedValue.store;
        }
      }
    }
    return null;
  }

  function readReduxUser(store) {
    const us = safe(() => store?.getState?.()?.userStatus);
    if (!us || typeof us !== 'object') return null;
    const rawAv = String(us.avatarUrl || us.photoUrl || us.picture || us.pictureUrl || us.profilePictureUrl || us.profileImageUrl || '').trim();
    const plans = [
      us.userTier?.name,
      us.userTier?.displayName,
      us.planStatus?.planInfo?.displayName,
      us.planInfo?.displayName,
      us.subscriptionDisplayName,
      us.planStatus?.planInfo?.planName,
      us.planInfo?.planName,
      us.planName,
      us.tierName,
      us.subscriptionTier,
    ].map((v) => String(v || '').trim()).filter(Boolean);
    return {
      name: String(us.name || us.displayName || us.fullName || '').trim(),
      email: String(us.email || us.userEmail || '').trim(),
      avatarUrl: SAFE_IMG_RE.test(rawAv) ? rawAv : '',
      plans,
    };
  }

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
    const raw = String(main.textContent || '');
    const pm = PLAN_LABEL_RE.exec(raw);
    return pm ? pm[0].replace(/\s+/g, ' ').trim() : '';
  }

  function readDomProfile(main, sidebar) {
    let email = '', name = '', avatarUrl = '', plan = extractDomPlan(main);
    for (const sc of [main, sidebar].filter(Boolean)) {
      if (!avatarUrl) {
        const img = qsa(sc, 'img').find((n) => !n.closest?.(`#${HERO_ID}`) && SAFE_IMG_RE.test(String(n.getAttribute?.('src') || n.src || '')));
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
    const svg = mkSvg(doc, 'svg', { class: 'ag-br-ah-geo', viewBox: '0 0 296 96', 'aria-hidden': 'true' });
    const shapes = [
      ['rect', { class: 'ag-br-ah-s1', x: 34, y: 24, width: 22, height: 10, rx: 5 }],
      ['path', { class: 'ag-br-ah-s2', d: 'M72 56 C73.2 60.4 75.6 62.8 80 64 C75.6 65.2 73.2 67.6 72 72 C70.8 67.6 68.4 65.2 64 64 C68.4 62.8 70.8 60.4 72 56 Z' }],
      ['circle', { class: 'ag-br-ah-s3', cx: 88, cy: 25, r: 4.5 }],
      ['path', { class: 'ag-br-ah-s4', d: 'M226 18 C229 18 230.5 21 233 22 C235.5 23 238.5 22.5 239.5 25.5 C240.5 28.5 238 30.5 238 33.5 C238 36.5 240.5 38.5 239.5 41.5 C238.5 44.5 235.5 44 233 45 C230.5 46 229 49 226 49 C223 49 221.5 46 219 45 C216.5 44 213.5 44.5 212.5 41.5 C211.5 38.5 214 36.5 214 33.5 C214 30.5 211.5 28.5 212.5 25.5 C213.5 22.5 216.5 23 219 22 C221.5 21 223 18 226 18 Z' }],
      ['rect', { class: 'ag-br-ah-s5', x: 244, y: 58, width: 18, height: 8, rx: 4 }],
      ['path', { class: 'ag-br-ah-s6', d: 'M210 66 C210.8 69 212.4 70.6 215.4 71.4 C212.4 72.2 210.8 73.8 210 76.8 C209.2 73.8 207.6 72.2 204.6 71.4 C207.6 70.6 209.2 69 210 66 Z' }],
    ];
    for (const [t, a] of shapes) svg.appendChild(mkSvg(doc, t, a));
    return svg;
  }

  function buildPrivacyIconSvg(doc) {
    const svg = mkSvg(doc, 'svg', { class: 'ag-br-ah-mask-ic', viewBox: '0 0 24 24', 'aria-hidden': 'true' });
    svg.appendChild(mkSvg(doc, 'path', { d: 'M12 3.5L5.5 6.2V11.4C5.5 15.6 8.3 19.2 12 20.5C15.7 19.2 18.5 15.6 18.5 11.4V6.2L12 3.5Z' }));
    svg.appendChild(mkSvg(doc, 'circle', { cx: 12, cy: 10.2, r: 2.1 }));
    svg.appendChild(mkSvg(doc, 'path', { d: 'M8.8 15.4C9.5 14 10.7 13.3 12 13.3C13.3 13.3 14.5 14 15.2 15.4' }));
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
    let destroyed = false, cachedStore = null, styleEl = null, heroEl = null, avatarBox = null, nameEl = null, emailEl = null, planEl = null, planTextEl = null;
    let failedAvatarUrl = '', lastKey = '', lastPol = 'dark', suspended = false, obs = null, obsRoot = null, deferTimer = 0;
    const tSignOut = new Set(), tCards = new Set(), tProfs = new Set(), listeners = [];
    const dbg = { active: false, mounted: false, hiddenPrivacy: false, hasAvatarImg: false, nameMasked: false, planLabel: '', signOutTagged: false, profileCardTagged: false };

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
      avatarBox = mk(doc, 'div', 'ag-br-ah-av');
      ring.appendChild(avatarBox); stage.appendChild(buildGeoDecorSvg(doc)); stage.appendChild(ring);
      nameEl = mk(doc, 'div', 'ag-br-ah-name'); emailEl = mk(doc, 'div', 'ag-br-ah-email');
      planEl = mk(doc, 'div', 'ag-br-ah-plan'); planTextEl = mk(doc, 'span', 'ag-br-ah-plan-txt');
      planEl.appendChild(buildPlanStarSvg(doc)); planEl.appendChild(planTextEl); setHid(planEl, true);
      heroEl.appendChild(stage); heroEl.appendChild(nameEl); heroEl.appendChild(emailEl); heroEl.appendChild(planEl);
      return heroEl;
    }

    function unmountHero() {
      if (heroEl?.parentNode) safe(() => heroEl.remove());
      dbg.active = false; dbg.mounted = false;
    }

    function tagProfile(sidebar) {
      const next = [];
      if (sidebar) {
        const kids = Array.from(sidebar.children || []).filter((n) => n.nodeType === 1);
        const bot = kids[kids.length - 1];
        if (bot && bot.tagName !== 'NAV' && (EMAIL_RE.test(String(bot.textContent || '')) || qs(bot, 'img, [class*="rounded-full"]'))) next.push(bot);
      }
      syncTags(tProfs, PROFILE_ATTR, next);
      dbg.profileCardTagged = next.length > 0;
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

    function renderHero(profile, hiddenPrivacy) {
      const zh = isZh(doc);
      const dName = hiddenPrivacy ? (zh ? '已隐藏姓名' : 'Name hidden') : (profile.name || (zh ? 'Google 账户' : 'Google Account'));
      const dEmail = hiddenPrivacy ? '••••••@••••' : (profile.email || '');
      const plan = profile.plan || '';
      const useImg = !hiddenPrivacy && Boolean(profile.avatarUrl) && profile.avatarUrl !== failedAvatarUrl;
      const key = `${hiddenPrivacy ? 1 : 0}|${dName}|${dEmail}|${plan}|${useImg ? profile.avatarUrl : ''}`;
      sa(heroEl, 'data-suspended', isPaused() ? '1' : '0');
      dbg.hiddenPrivacy = hiddenPrivacy; dbg.nameMasked = hiddenPrivacy; dbg.hasAvatarImg = useImg; dbg.planLabel = plan;
      if (key === lastKey) return;
      lastKey = key;

      while (avatarBox.firstChild) avatarBox.firstChild.remove();
      if (hiddenPrivacy) {
        sa(avatarBox, 'data-privacy', '1'); avatarBox.style.background = ''; avatarBox.appendChild(buildPrivacyIconSvg(doc));
      } else {
        ra(avatarBox, 'data-privacy');
        if (useImg) {
          avatarBox.style.background = 'var(--ag-borealis-well)';
          const img = mk(doc, 'img', 'ag-br-ah-img'); img.alt = dName; img.src = profile.avatarUrl;
          img.addEventListener?.('error', () => { failedAvatarUrl = profile.avatarUrl; lastKey = ''; if (!destroyed) sync(lastPol, suspended); });
          avatarBox.appendChild(img);
        } else {
          avatarBox.style.background = pickTone(profile.email || profile.name);
          avatarBox.textContent = initialOf(profile.name, profile.email);
        }
      }
      nameEl.textContent = dName; emailEl.textContent = dEmail; setHid(emailEl, !dEmail);
      planTextEl.textContent = plan; setHid(planEl, !plan);
    }

    function bindWatcher(target) {
      if (!target || obsRoot === target) return;
      if (obs) { safe(() => obs.disconnect()); obs = null; }
      while (listeners.length) { const [t, ev, fn, cap] = listeners.pop(); safe(() => t.removeEventListener(ev, fn, cap)); }
      obsRoot = target;
      const sched = () => {
        if (destroyed) return;
        sync(lastPol, suspended);
        if (!deferTimer && typeof root.setTimeout === 'function') {
          deferTimer = root.setTimeout(() => { deferTimer = 0; if (!destroyed) sync(lastPol, suspended); }, 0);
          safe(() => deferTimer?.unref?.());
        }
      };
      if (typeof target.addEventListener === 'function') {
        target.addEventListener('click', sched, false); target.addEventListener('change', sched, false);
        listeners.push([target, 'click', sched, false], [target, 'change', sched, false]);
      }
      if (typeof root.MutationObserver === 'function') {
        let busy = false;
        obs = new root.MutationObserver((muts) => {
          if (destroyed || busy || !muts.some((m) => !m.target?.closest?.(`#${HERO_ID}`))) return;
          busy = true; try { sync(lastPol, suspended); } finally { busy = false; }
        });
        safe(() => obs.observe(target, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-checked', 'data-state', 'data-checked', 'aria-current', 'aria-selected', 'data-active', 'class'] }));
      }
    }

    function setSuspended(next) {
      suspended = Boolean(next);
      if (heroEl) sa(heroEl, 'data-suspended', isPaused() ? '1' : '0');
    }

    function sync(polarity, nextSusp) {
      if (destroyed || !doc?.body) return;
      if (polarity === 'light' || polarity === 'dark') lastPol = polarity;
      else if (typeof opts.getPolarity === 'function') lastPol = opts.getPolarity() === 'light' ? 'light' : 'dark';
      if (typeof nextSusp === 'boolean') suspended = nextSusp;
      ensureStyle();
      const { dialog, sidebar, main } = findSettingsContainers(doc);
      tagProfile(sidebar);
      if (!main || !isAccountTabActive(sidebar, main)) {
        syncTags(tSignOut, SIGNOUT_ATTR, []); syncTags(tCards, CARD_ATTR, []); dbg.signOutTagged = false; unmountHero(); return;
      }
      bindWatcher(dialog || main);
      if (!cachedStore) cachedStore = findReduxStore(doc);
      const rx = readReduxUser(cachedStore), dm = readDomProfile(main, sidebar);
      const profile = {
        name: rx?.name || dm.name || '',
        email: rx?.email || dm.email || '',
        avatarUrl: rx?.avatarUrl || dm.avatarUrl || '',
        plan: pickBestPlan(dm.plan, rx?.plans),
      };
      const hero = ensureHero(), box = mountBoxOf(main);
      if (box && hero.parentNode !== box) { if (box.firstChild) box.insertBefore(hero, box.firstChild); else box.appendChild(hero); }
      renderHero(profile, detectPrivacyToggle(main).checked);
      tagAccountControls(main);
      dbg.active = true; dbg.mounted = Boolean(hero.parentNode);
    }

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (deferTimer) { safe(() => root.clearTimeout?.(deferTimer)); deferTimer = 0; }
      if (obs) { safe(() => obs.disconnect()); obs = null; }
      obsRoot = null;
      while (listeners.length) { const [t, ev, fn, cap] = listeners.pop(); safe(() => t.removeEventListener(ev, fn, cap)); }
      syncTags(tSignOut, SIGNOUT_ATTR, []); syncTags(tCards, CARD_ATTR, []); syncTags(tProfs, PROFILE_ATTR, []);
      dbg.signOutTagged = false; dbg.profileCardTagged = false;
      unmountHero();
      if (styleEl) { safe(() => styleEl.remove()); styleEl = null; }
      heroEl = avatarBox = nameEl = emailEl = planEl = planTextEl = cachedStore = null; lastKey = '';
    }

    return { sync, setSuspended, destroy, getDebugState: () => ({ polarity: lastPol, suspended: isPaused(), ...dbg }) };
  }

  mods.createAccountHeroController = createAccountHeroController;
})(typeof window !== 'undefined' ? window : globalThis);
