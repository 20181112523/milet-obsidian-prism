// Obsidian Prism -- Composer Long-Text Paste to .txt Attachment (src/runtime/composer-paste-collapse.js)
// Pure renderer runtime (Ch29 nativeSkin): 0 listeners when 'off', clean AbortController teardown.
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
  if (!G) return;

  const VALID_THRESHOLDS = new Set(['300', '500', '1000', '2000', '5000']);
  const MAX_BYTES = 1048576; // 1 MB safe inline File ceiling
  const MAX_ATTACHMENTS = 5;
  const MAX_FIBER_STEPS = 200;
  const COMPOSER_SEL = '[data-testid="agent-input-box"],[aria-label="Message input"],[data-agy-original-aria-label="Message input"]';

  const isFn = (v) => typeof v === 'function';
  const isObj = (v) => Boolean(v && typeof v === 'object');

  function normMode(raw) {
    if (raw === false || raw == null) return 'off';
    const s = String(raw).trim().toLowerCase();
    return VALID_THRESHOLDS.has(s) ? s : 'off';
  }

  function parseThreshold(mode) {
    const m = normMode(mode);
    return m === 'off' ? 0 : Number(m);
  }

  function allowsPlainText(map) {
    if (!map || typeof map !== 'object') return true;
    if (isFn(map.get)) return map.get('text/plain') !== false;
    if (Object.prototype.hasOwnProperty.call(map, 'text/plain')) return map['text/plain'] !== false;
    return true;
  }

  function findComposerPasteTarget(rawTarget) {
    if (!rawTarget) return null;
    const el = rawTarget.nodeType === 1 ? rawTarget : rawTarget.parentElement;
    if (!el || !isFn(el.closest)) return null;
    const inComposer = el.closest(COMPOSER_SEL);
    if (!inComposer) return null;
    const editable = el.closest('[contenteditable="true"],[contenteditable=""],[role="textbox"],[role="combobox"]');
    if (!editable) return null;
    const ce = editable.getAttribute?.('contenteditable');
    if (editable.isContentEditable === true || ce === 'true' || ce === '') return editable;
    return null;
  }

  function findFiberFromNode(node) {
    if (!node || typeof node !== 'object') return null;
    const keys = Object.keys(node);
    for (let i = 0; i < keys.length; i++) {
      if (keys[i].startsWith('__reactFiber$')) return node[keys[i]];
    }
    return null;
  }

  function findComposer(editable) {
    const fiberStart = findFiberFromNode(editable) || findFiberFromNode(editable?.closest?.(COMPOSER_SEL));
    if (!fiberStart) return null;
    let f = fiberStart;
    let steps = 0;
    let box = null;
    let editor = null;
    let plainTextAllowed = true;
    while (f && steps < MAX_FIBER_STEPS) {
      const v = f.memoizedProps?.value;
      if (isObj(v)) {
        if (!box && v.inputBoxRef?.current) box = v.inputBoxRef.current;
        if (!editor && isFn(v.getLexicalEditor)) {
          try { editor = v.getLexicalEditor(); } catch {}
        }
        const modelMimes = v.cascadeContext?.state?.selectedModel?.supportedMimeTypes;
        if (modelMimes && !allowsPlainText(modelMimes)) plainTextAllowed = false;
        if (v.supportedMimeTypes && !allowsPlainText(v.supportedMimeTypes)) plainTextAllowed = false;
      }
      f = f.return;
      steps++;
    }
    if (!editor && box?.lexicalRef?.current) editor = box.lexicalRef.current;
    if (!box) return null;
    if (!allowsPlainText(box.supportedMimeTypes)) plainTextAllowed = false;
    return { box, editor, plainTextAllowed };
  }

  function pickNextFilename(existingList) {
    const taken = new Set();
    if (Array.isArray(existingList)) {
      for (let i = 0; i < existingList.length; i++) {
        const m = existingList[i];
        const name = String(m?.description || m?.name || m?.fileName || '').trim().toLowerCase();
        if (name) taken.add(name);
      }
    }
    let seq = 1;
    while (taken.has(`pasted-${seq}.txt`)) seq++;
    return `pasted-${seq}.txt`;
  }

  function measureByteLength(text, win) {
    const BlobCtor = win?.Blob || G.Blob;
    if (isFn(BlobCtor)) {
      try { return new BlobCtor([text]).size; } catch {}
    }
    const Enc = win?.TextEncoder || G.TextEncoder;
    if (isFn(Enc)) {
      try { return new Enc().encode(text).length; } catch {}
    }
    return text.length;
  }

  function fallbackInsertPastedText(doc, win, editable, pasted, editor) {
    try { editor?.focus?.(); } catch {}
    try { editable?.focus?.(); } catch {}
    let inserted = false;
    if (isFn(doc?.execCommand)) {
      try { inserted = Boolean(doc.execCommand('insertText', false, pasted)); } catch { inserted = false; }
    }
    if (!inserted && isFn(editable?.dispatchEvent)) {
      const InputEvt = win?.InputEvent || G.InputEvent;
      let evt = null;
      if (isFn(InputEvt)) {
        try { evt = new InputEvt('beforeinput', { inputType: 'insertText', data: pasted, bubbles: true, cancelable: true }); } catch {}
      }
      if (!evt) evt = { type: 'beforeinput', inputType: 'insertText', data: pasted, bubbles: true, cancelable: true };
      try { editable.dispatchEvent(evt); } catch {}
    }
  }

  function createComposerPasteCollapseController(opts = {}) {
    const win = opts.win || opts.window || (typeof window !== 'undefined' ? window : G);
    const doc = opts.doc || opts.document || win?.document || (typeof document !== 'undefined' ? document : null);
    const resolveComposer = isFn(opts.findComposer) ? opts.findComposer : findComposer;
    let mode = normMode(opts.composerPasteCollapse);
    let dead = false;
    let ac = null;

    function handlePaste(event) {
      if (dead) return;
      const threshold = parseThreshold(mode);
      if (threshold <= 0 || !event || event.defaultPrevented) return;
      const editable = findComposerPasteTarget(event.target);
      if (!editable) return;
      const clip = event.clipboardData;
      if (!clip) return;
      if (clip.files && clip.files.length > 0) return;
      if (clip.items && Array.from(clip.items).some((item) => item?.kind === 'file')) return;
      const pasted = isFn(clip.getData) ? String(clip.getData('text/plain') || '') : '';
      if (!pasted || pasted.length < threshold) return;
      if (measureByteLength(pasted, win) > MAX_BYTES) return;

      const FileCtor = win?.File || G.File;
      if (!isFn(FileCtor)) return;
      const target = resolveComposer(editable);
      const box = target?.box || null;
      if (!box || !isFn(box.attachFiles) || target?.plainTextAllowed === false) return;

      let existing = [];
      if (isFn(box.getMediaAttachments)) {
        try {
          const raw = box.getMediaAttachments();
          if (Array.isArray(raw)) existing = raw;
        } catch {}
      }
      if (existing.length >= MAX_ATTACHMENTS) return;

      const filename = pickNextFilename(existing);
      const file = new FileCtor([pasted], filename, { type: 'text/plain' });
      event.preventDefault?.();
      event.stopImmediatePropagation?.();
      try {
        Promise.resolve(box.attachFiles([file])).catch(() => {
          fallbackInsertPastedText(doc, win, editable, pasted, target?.editor);
        });
      } catch {
        fallbackInsertPastedText(doc, win, editable, pasted, target?.editor);
      }
    }

    function detach() {
      if (ac) {
        try { ac.abort(); } catch {}
        ac = null;
      } else if (isFn(doc?.removeEventListener)) {
        try { doc.removeEventListener('paste', handlePaste, true); } catch {}
      }
    }

    function attach() {
      if (dead || !doc || !isFn(doc.addEventListener) || ac) return;
      const AC = win?.AbortController || G.AbortController;
      if (isFn(AC)) {
        ac = new AC();
        doc.addEventListener('paste', handlePaste, { capture: true, signal: ac.signal });
      } else {
        doc.addEventListener('paste', handlePaste, true);
      }
    }

    function apply() {
      if (dead) return;
      if (parseThreshold(mode) > 0) attach();
      else detach();
    }

    function sync(nextCfg) {
      if (dead) return;
      if (isObj(nextCfg) && 'composerPasteCollapse' in nextCfg) {
        mode = normMode(nextCfg.composerPasteCollapse);
      }
      apply();
    }

    function destroy() {
      if (dead) return;
      dead = true;
      mode = 'off';
      detach();
    }

    apply();

    return {
      sync,
      destroy,
      getMode: () => mode,
      getThreshold: () => parseThreshold(mode),
      isActive: () => !dead && parseThreshold(mode) > 0,
      getDebugState: () => ({ destroyed: dead, mode, threshold: parseThreshold(mode), attached: Boolean(ac) }),
    };
  }

  const api = {
    createComposerPasteCollapseController,
    normMode,
    parseThreshold,
    pickNextFilename,
    findComposerPasteTarget,
    allowsPlainText,
  };
  G.__agPrismComposerPasteCollapse = api;
  if (typeof window !== 'undefined' && window && window !== G) window.__agPrismComposerPasteCollapse = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : this);
