(function (root) {
  'use strict';
  if (!root) return;
  const mods = (root.__agPrismBorealisModules = root.__agPrismBorealisModules || {});

  const STORAGE_KEY = 'ag_br_custom_avatar_v1';
  const EVENT_NAME = 'ag-br-avatar-change';
  const SAFE_IMG_RE = /^(?:https?:\/\/|data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);(?:base64|utf8),|blob:)/i;
  const SAFE_CUSTOM_RE = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]{16,140000}$/i;
  const PRIVACY_RE = /(?:hide\s+name\s+and\s+email|隐藏姓名和邮箱|隱藏姓名與電子郵件|名前とメールを非表示|이름\s*및\s*이메일\s*숨기기)/i;
  const AVATAR_TONES = Object.freeze(['#1a73e8', '#0b8043', '#d93025', '#f29900', '#8e24aa', '#00897b']);

  let cachedStore = null;
  const listeners = new Set();
  const safe = (fn) => { try { return fn(); } catch { return null; } };

  function pickTone(s) {
    let h = 0;
    const str = String(s || 'U').toLowerCase();
    for (let i = 0; i < str.length; i += 1) h = ((h * 31) + str.charCodeAt(i)) >>> 0;
    return AVATAR_TONES[h % AVATAR_TONES.length];
  }
  function computeInitials(n, e) {
    const c = String(n || '').trim(), p = c.split(/\s+/).filter(Boolean);
    const ch = Array.from(c || String(e || 'U').trim())[0] || 'U';
    const initial1 = /[a-z]/i.test(ch) ? ch.toUpperCase() : ch;
    let initials = initial1;
    if (p.length >= 2) { const a = Array.from(p[0])[0] || '', b = Array.from(p[p.length - 1])[0] || ''; if (a && b) initials = `${a}${b}`.toUpperCase(); }
    else if (c.length >= 2 && /^[a-z0-9]/i.test(c)) initials = c.slice(0, 2).toUpperCase();
    return { initials, initial1 };
  }

  function getCachedStore(doc) {
    if (cachedStore && typeof cachedStore.getState === 'function') return cachedStore;
    cachedStore = null;
    if (!doc) return null;
    const anchors = [];
    const sels = ['[data-testid="settings-main-scroller"]', '[data-testid="settings-sidebar"]', '[role="dialog"]', '[data-testid="conversation-view"]', '[data-testid="agent-input-box"]', '[data-testid="new-conversation-button"]', '.agy-home', '#root'];
    for (let i = 0; i < sels.length; i += 1) {
      const list = safe(() => doc.querySelectorAll?.(sels[i]));
      if (list) for (let j = 0; j < list.length && anchors.length < 16; j += 1) anchors.push(list[j]);
    }
    if (doc.body?.firstElementChild) anchors.push(doc.body.firstElementChild);

    for (let i = 0; i < anchors.length; i += 1) {
      const el = anchors[i];
      if (!el) continue;
      const fk = (safe(() => Object.keys(el)) || []).find((s) => s.startsWith('__reactFiber$') || s.startsWith('__reactContainer$'));
      let f = fk ? el[fk] : null;
      if (fk && fk.startsWith('__reactContainer$') && f?.stateNode?.current) f = f.stateNode.current;
      for (let d = 0; f && d < 80; f = f.return, d += 1) {
        const st = f.memoizedProps?.store || f.memoizedProps?.value?.store;
        if (typeof st?.getState === 'function') { cachedStore = st; return cachedStore; }
        for (let dep = f.dependencies?.firstContext; dep; dep = dep.next) {
          const dst = dep.memoizedValue?.store;
          if (typeof dst?.getState === 'function') { cachedStore = dst; return cachedStore; }
        }
      }
      if (el.id === 'root' && fk && el[fk]) {
        const q = [el[fk]];
        for (let v = 0; q.length && v < 120; v += 1) {
          const n = q.shift();
          if (!n) continue;
          const st = n.memoizedProps?.store || n.memoizedProps?.value?.store;
          if (typeof st?.getState === 'function') { cachedStore = st; return cachedStore; }
          if (n.child) q.push(n.child);
          if (n.sibling) q.push(n.sibling);
        }
      }
    }
    return null;
  }

  function detectDomPrivacy(doc) {
    const scope = doc?.querySelector?.('[data-testid="settings-main-scroller"], div[role="dialog"][data-ag-cs-settings-dlg="1"]');
    if (!scope) return null;
    const sws = scope.querySelectorAll('[role="switch"], input[type="checkbox"]');
    for (let i = 0; i < sws.length; i += 1) {
      const sw = sws[i], ga = (k) => sw.getAttribute?.(k);
      const txt = [ga('aria-label'), ga('title'), sw.parentElement?.textContent, sw.parentElement?.parentElement?.textContent].filter(Boolean).join(' ');
      if (!PRIVACY_RE.test(txt)) continue;
      return Boolean(sw.checked === true || ga('aria-checked') === 'true' || ga('data-state') === 'checked' || (sw.hasAttribute?.('data-checked') && ga('data-checked') !== 'false'));
    }
    return null;
  }

  function getCustomAvatar() {
    const raw = safe(() => root.localStorage?.getItem?.(STORAGE_KEY));
    if (typeof raw !== 'string' || !SAFE_CUSTOM_RE.test(raw)) return '';
    return raw;
  }

  function emitChange(doc) {
    const url = getCustomAvatar();
    for (const fn of Array.from(listeners)) safe(() => fn(url));
    const Ctor = root.CustomEvent;
    if (typeof Ctor === 'function') {
      safe(() => root.dispatchEvent?.(new Ctor(EVENT_NAME, { detail: { customAvatarUrl: url } })));
      if (doc && doc !== root) safe(() => doc.dispatchEvent?.(new Ctor(EVENT_NAME, { detail: { customAvatarUrl: url } })));
    }
  }

  function clearCustomAvatar(doc) {
    safe(() => root.localStorage?.removeItem?.(STORAGE_KEY));
    emitChange(doc || root.document);
    return true;
  }

  function compressImageToDataUrl(doc, file) {
    return new Promise((resolve) => {
      const Reader = root.FileReader, ImgCtor = root.Image;
      if (!file || !doc?.createElement || typeof Reader !== 'function' || typeof ImgCtor !== 'function') { resolve(''); return; }
      const reader = new Reader();
      reader.onerror = () => resolve('');
      reader.onload = () => {
        const src = typeof reader.result === 'string' ? reader.result : '';
        if (!src) { resolve(''); return; }
        const img = new ImgCtor();
        img.onerror = () => resolve('');
        img.onload = () => {
          const w = Number(img.naturalWidth || img.width) || 0, h = Number(img.naturalHeight || img.height) || 0;
          if (!w || !h) { resolve(''); return; }
          const cv = doc.createElement('canvas'); cv.width = 160; cv.height = 160;
          const ctx = safe(() => cv.getContext('2d'));
          if (!ctx) { resolve(''); return; }
          const side = Math.min(w, h), sx = Math.floor((w - side) / 2), sy = Math.floor((h - side) / 2);
          ctx.imageSmoothingEnabled = true;
          if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, sx, sy, side, side, 0, 0, 160, 160);
          let out = safe(() => cv.toDataURL('image/webp', 0.86)) || '';
          if (!SAFE_CUSTOM_RE.test(out)) out = safe(() => cv.toDataURL('image/jpeg', 0.84)) || '';
          if (!SAFE_CUSTOM_RE.test(out)) out = safe(() => cv.toDataURL('image/png')) || '';
          resolve(SAFE_CUSTOM_RE.test(out) ? out : '');
        };
        img.src = src;
      };
      safe(() => reader.readAsDataURL(file));
    });
  }

  function pickCustomAvatar(doc) {
    const d = doc || root.document;
    if (!d?.createElement) return Promise.resolve('');
    return new Promise((resolve) => {
      const inp = d.createElement('input');
      inp.type = 'file'; inp.accept = 'image/*';
      inp.setAttribute('data-ag-prism-theme-pack-owned', '1');
      inp.style.cssText = 'position:fixed;left:-9999px;top:-9999px;opacity:0;pointer-events:none';
      let settled = false;
      const done = (val) => { if (!settled) { settled = true; safe(() => inp.remove?.()); resolve(val || ''); } };
      inp.addEventListener('cancel', () => done(''), { once: true });
      inp.addEventListener('change', async () => {
        const file = inp.files?.[0];
        const dataUrl = file ? await compressImageToDataUrl(d, file) : '';
        if (!dataUrl) { done(''); return; }
        const ok = safe(() => { root.localStorage?.setItem?.(STORAGE_KEY, dataUrl); return true; });
        if (ok) emitChange(d);
        done(ok ? dataUrl : '');
      }, { once: true });
      (d.body || d.documentElement)?.appendChild?.(inp);
      try { inp.click(); } catch { done(''); }
    });
  }

  function getProfile(doc) {
    const d = doc || root.document;
    const store = getCachedStore(d);
    const st = safe(() => store?.getState?.());
    const us = (st && typeof st.userStatus === 'object' && st.userStatus) || {};
    const rawAv = String(us.avatarUrl || us.photoUrl || us.picture || us.pictureUrl || us.profilePictureUrl || us.profileImageUrl || '').trim();
    const avatarUrl = SAFE_IMG_RE.test(rawAv) ? rawAv : '';
    const customAvatarUrl = getCustomAvatar();
    const domPriv = detectDomPrivacy(d);
    const privacyHidden = domPriv !== null ? domPriv : Boolean(us.hideNameAndEmail || us.privacyMode);

    let name = String(us.name || us.displayName || us.fullName || '').trim();
    let email = String(us.email || us.userEmail || '').trim();
    if (!name && d?.querySelector) {
      const m = safe(() => String(d.querySelector('[data-testid="home-greeting"]:not(.ag-prism-hero-h1)')?.textContent || '').trim().match(/[，,]\s*([^\s？?!！。]{1,32})[？?!！。]?$/));
      if (m?.[1]) name = m[1];
    }

    const plans = [us.userTier?.name, us.userTier?.displayName, us.planStatus?.planInfo?.displayName, us.planInfo?.displayName, us.subscriptionDisplayName, us.planStatus?.planInfo?.planName, us.planInfo?.planName, us.planName, us.tierName, us.subscriptionTier].map((v) => String(v || '').trim()).filter(Boolean);
    const { initials, initial1 } = computeInitials(name, email);
    const tone = pickTone(email || name || initial1);
    const effectiveAvatarUrl = privacyHidden ? '' : (customAvatarUrl || avatarUrl);
    return { name, email, initials, initial1, tone, avatarUrl, customAvatarUrl, effectiveAvatarUrl, plans, privacyHidden };
  }

  function onAvatarChange(fn) {
    if (typeof fn !== 'function') return () => {};
    listeners.add(fn);
    return () => { listeners.delete(fn); };
  }

  mods.userProfile = { getProfile, pickCustomAvatar, clearCustomAvatar, getCustomAvatar, getCachedStore, onAvatarChange, EVENT_NAME, STORAGE_KEY };
})(typeof window !== 'undefined' ? window : globalThis);
