import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mod = require('../src/runtime/composer-paste-collapse.js');
const schema = require('../src/config/schema.cjs');

function createMockDoc() {
  const listeners = new Map();
  const execCalls = [];
  return {
    listeners,
    execCalls,
    addEventListener(type, fn, opts) {
      if (!listeners.has(type)) listeners.set(type, new Set());
      listeners.get(type).add(fn);
      if (opts && typeof opts === 'object' && opts.signal) {
        opts.signal.addEventListener('abort', () => {
          listeners.get(type)?.delete(fn);
        }, { once: true });
      }
    },
    removeEventListener(type, fn) {
      listeners.get(type)?.delete(fn);
    },
    execCommand(cmd, ui, val) {
      execCalls.push({ cmd, ui, val });
      return true;
    },
    dispatchPaste(event) {
      for (const fn of [...(listeners.get('paste') || [])]) fn(event);
    },
  };
}

function createEditable({ inComposer = true } = {}) {
  const el = {
    nodeType: 1,
    isContentEditable: true,
    focused: false,
    focus() { this.focused = true; },
    getAttribute(k) { return k === 'contenteditable' ? 'true' : null; },
    closest(sel) {
      if (sel.includes('agent-input-box')) return inComposer ? { id: 'composer' } : null;
      if (sel.includes('contenteditable')) return el;
      return null;
    },
  };
  return el;
}

function makePasteEvent(target, text, { files = [], items = [] } = {}) {
  let prevented = false;
  let stopped = false;
  return {
    target,
    defaultPrevented: false,
    clipboardData: {
      files,
      items,
      getData(mime) { return mime === 'text/plain' ? text : ''; },
    },
    preventDefault() { prevented = true; this.defaultPrevented = true; },
    stopImmediatePropagation() { stopped = true; },
    get prevented() { return prevented; },
    get stopped() { return stopped; },
  };
}

test('schema validates composerPasteCollapse enum values', () => {
  assert.equal(schema.DEFAULT_CONFIG.composerPasteCollapse, 'off');
  for (const v of ['off', '300', '500', '1000', '2000', '5000']) {
    assert.equal(schema.validateConfigEntry('composerPasteCollapse', v), true);
  }
  assert.equal(schema.validateConfigEntry('composerPasteCollapse', '9999'), false);
  assert.equal(schema.validateConfigEntry('composerPasteCollapse', 'on'), false);
});

test('off mode registers zero paste listeners and toggles cleanly on sync', () => {
  const doc = createMockDoc();
  const ctl = mod.createComposerPasteCollapseController({ doc, composerPasteCollapse: 'off' });
  assert.equal(ctl.isActive(), false);
  assert.equal(doc.listeners.get('paste')?.size || 0, 0);

  ctl.sync({ composerPasteCollapse: '300' });
  assert.equal(ctl.isActive(), true);
  assert.equal(ctl.getThreshold(), 300);
  assert.equal(doc.listeners.get('paste')?.size, 1);

  ctl.sync({ composerPasteCollapse: 'off' });
  assert.equal(ctl.isActive(), false);
  assert.equal(doc.listeners.get('paste')?.size || 0, 0);
  ctl.destroy();
});

test('converts long text paste >= threshold into sequential pasted-N.txt attachment', async () => {
  const doc = createMockDoc();
  const attached = [];
  const existing = [{ name: 'pasted-1.txt' }];
  const box = {
    attachFiles: async (files) => { attached.push(...files); },
    getMediaAttachments: () => existing,
  };
  const ctl = mod.createComposerPasteCollapseController({
    doc,
    composerPasteCollapse: '300',
    findComposer: () => ({ box, editor: { focus() {} }, plainTextAllowed: true }),
  });

  const editable = createEditable({ inComposer: true });
  const shortEvt = makePasteEvent(editable, 'a'.repeat(299));
  doc.dispatchPaste(shortEvt);
  assert.equal(shortEvt.prevented, false);
  assert.equal(attached.length, 0);

  const longText = 'x'.repeat(300);
  const longEvt = makePasteEvent(editable, longText);
  doc.dispatchPaste(longEvt);
  assert.equal(longEvt.prevented, true);
  assert.equal(longEvt.stopped, true);
  assert.equal(attached.length, 1);
  assert.equal(attached[0].name, 'pasted-2.txt');
  assert.equal(attached[0].type, 'text/plain');
  assert.equal(await attached[0].text(), longText);
  ctl.destroy();
});

test('skips non-composer targets, file pastes, unsupported mime, and max attachments', () => {
  const doc = createMockDoc();
  let calls = 0;
  let plainTextAllowed = true;
  let mediaCount = 0;
  const ctl = mod.createComposerPasteCollapseController({
    doc,
    composerPasteCollapse: '300',
    findComposer: () => ({
      box: {
        attachFiles: () => { calls++; },
        getMediaAttachments: () => Array.from({ length: mediaCount }, (_, i) => ({ name: `f-${i}.txt` })),
      },
      editor: null,
      plainTextAllowed,
    }),
  });

  const outsideEvt = makePasteEvent(createEditable({ inComposer: false }), 'z'.repeat(400));
  doc.dispatchPaste(outsideEvt);
  assert.equal(outsideEvt.prevented, false);

  const fileEvt = makePasteEvent(createEditable(), 'z'.repeat(400), { files: [{ name: 'a.png' }] });
  doc.dispatchPaste(fileEvt);
  assert.equal(fileEvt.prevented, false);

  plainTextAllowed = false;
  const noMimeEvt = makePasteEvent(createEditable(), 'z'.repeat(400));
  doc.dispatchPaste(noMimeEvt);
  assert.equal(noMimeEvt.prevented, false);

  plainTextAllowed = true;
  mediaCount = 5;
  const fullEvt = makePasteEvent(createEditable(), 'z'.repeat(400));
  doc.dispatchPaste(fullEvt);
  assert.equal(fullEvt.prevented, false);
  assert.equal(calls, 0);
  ctl.destroy();
});

test('falls back to inserting text when attachFiles rejects', async () => {
  const doc = createMockDoc();
  const ctl = mod.createComposerPasteCollapseController({
    doc,
    composerPasteCollapse: '300',
    findComposer: () => ({
      box: {
        attachFiles: () => Promise.reject(new Error('upload failed')),
        getMediaAttachments: () => [],
      },
      editor: { focus() {} },
      plainTextAllowed: true,
    }),
  });

  const text = 'y'.repeat(350);
  const evt = makePasteEvent(createEditable(), text);
  doc.dispatchPaste(evt);
  assert.equal(evt.prevented, true);
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(doc.execCalls.length, 1);
  assert.equal(doc.execCalls[0].cmd, 'insertText');
  assert.equal(doc.execCalls[0].val, text);
  ctl.destroy();
});
