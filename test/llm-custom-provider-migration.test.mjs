import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { createSettingsMiniDom } from './helpers/mini-dom.mjs';
import { createLlmProfilesService, VALID_PROTOCOLS } from '../src/daemon/llm-profiles-service.mjs';
import {
  buildOpenAiResponsesBody,
  extractOpenAiResponsesResult,
  extractOpenAiResponsesSseEvent,
  extractOpenAiResponsesText,
  normalizeModelsList,
  resolveOpenAiResponsesUrl,
} from '../src/daemon/llm-provider-protocols.mjs';
import { adaptBody, buildChatReq, extractAssistantResult } from '../vendor/prompt-enhancer/enhancer-helpers.mjs';
import { buildStreamChatReq, extractSseDelta, streamEnhancementRequest } from '../vendor/prompt-enhancer/enhancer-stream.mjs';
import { normalizeAiProtocol, ThoughtTranslatorService, validateOpenAiBaseUrl } from '../vendor/thought-translator/translator-service.mjs';

function makeTmpDir(prefix = 'prism-llm-mig-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function makeFakeFetch(handler) {
  return async (url, init) => handler(String(url), init || {});
}

test('normalizeModelsList deduplicates, strips control/zero-width chars, and prepends defaultModel', () => {
  const list = normalizeModelsList('gpt-5-mini,\u200B gpt-4o-mini\ngpt-5-mini, bad\x01model', 'o3-mini');
  assert.deepEqual(list, ['o3-mini', 'gpt-5-mini', 'gpt-4o-mini']);
  assert.deepEqual(normalizeModelsList(['a', 'b', 'a'], ''), ['a', 'b']);
  assert.deepEqual(normalizeModelsList(undefined, 'legacy-model'), ['legacy-model']);
});

test('openai-responses protocol helpers build requests and parse JSON/SSE responses', () => {
  assert.equal(resolveOpenAiResponsesUrl('https://api.openai.com/v1'), 'https://api.openai.com/v1/responses');
  assert.equal(resolveOpenAiResponsesUrl('https://proxy.example/v1/responses/'), 'https://proxy.example/v1/responses');

  const bodySingle = buildOpenAiResponsesBody({
    model: 'gpt-5-mini',
    systemPrompt: 'Be concise.',
    messages: [{ role: 'user', content: 'Hi' }],
    temperature: 0.2,
    maxTokens: 256,
    stream: true,
    isReasoning: false,
  });
  assert.deepEqual(bodySingle, {
    model: 'gpt-5-mini',
    instructions: 'Be concise.',
    input: 'Hi',
    max_output_tokens: 256,
    temperature: 0.2,
    stream: true,
  });

  const bodyMulti = buildOpenAiResponsesBody({
    model: 'o3-mini',
    messages: [
      { role: 'user', content: 'Step 1' },
      { role: 'assistant', content: 'Done' },
      { role: 'user', content: 'Step 2' },
    ],
    temperature: 0.5,
    isReasoning: true,
  });
  assert.equal(Array.isArray(bodyMulti.input), true);
  assert.equal(bodyMulti.input.length, 3);
  assert.equal('temperature' in bodyMulti, false);

  assert.equal(extractOpenAiResponsesText({ output_text: 'hello' }), 'hello');
  assert.equal(extractOpenAiResponsesText({
    output: [{ type: 'message', content: [{ type: 'output_text', text: 'A' }, { type: 'text', text: 'B' }] }],
  }), 'AB');

  const resTrunc = extractOpenAiResponsesResult({
    status: 'incomplete',
    incomplete_details: { reason: 'max_output_tokens' },
    output_text: 'partial',
  });
  assert.equal(resTrunc.truncated, true);
  assert.equal(resTrunc.finishReason, 'max_output_tokens');

  const delta = extractOpenAiResponsesSseEvent('response.output_text.delta', { type: 'response.output_text.delta', delta: 'tok' });
  assert.deepEqual(delta, { text: 'tok', done: false });

  const done = extractOpenAiResponsesSseEvent('response.completed', {
    type: 'response.completed',
    response: { status: 'completed', output_text: 'full' },
  });
  assert.deepEqual(done, { text: '', done: true, fallbackText: 'full' });

  assert.throws(
    () => extractOpenAiResponsesSseEvent('response.failed', { type: 'response.failed', response: { error: { message: 'boom' } } }),
    /boom/,
  );
});

test('LlmProfilesService persists openai-responses and models[] with backward compat and /v1/models fallback', async () => {
  const dir = makeTmpDir();
  const seenUrls = [];
  const svc = createLlmProfilesService({
    configDir: dir,
    fetchImpl: makeFakeFetch(async (url) => {
      seenUrls.push(url);
      if (url === 'https://relay.example.com/models') {
        return { ok: false, status: 404, text: async () => 'Not found' };
      }
      if (url === 'https://relay.example.com/v1/models') {
        return { ok: true, status: 200, text: async () => JSON.stringify({ data: [{ id: 'gpt-5-mini' }, { id: 'o3-mini' }] }) };
      }
      return { ok: false, status: 500, text: async () => 'unexpected' };
    }),
  });

  try {
    assert.ok(VALID_PROTOCOLS.includes('openai-responses'));

    // Save legacy single-defaultModel profile directly to disk and verify backward-compat load
    const legacyPath = path.join(dir, 'llm-profiles.json');
    fs.writeFileSync(legacyPath, JSON.stringify({
      version: 1,
      profiles: [{
        id: 'legacy1',
        name: 'Legacy',
        protocol: 'openai-compat',
        baseUrl: 'https://relay.example.com',
        apiKey: 'sk-test-legacy-1234',
        defaultModel: 'gpt-4o-mini',
        enabled: true,
      }],
      bindings: {
        thought: { mode: 'off', profileId: '', modelOverride: '' },
        suggester: { enabled: false, profileId: '', modelOverride: '' },
        promptEnhancer: { enabled: false, profileId: '', modelOverride: '' },
      },
    }));
    const legacyState = svc.getSanitizedState();
    assert.deepEqual(legacyState.profiles[0].models, ['gpt-4o-mini']);

    // Save openai-responses profile with multiple models
    const saved = svc.saveProfile({
      name: 'Responses Relay',
      protocol: 'openai-responses',
      baseUrl: 'https://relay.example.com',
      apiKey: 'sk-test-resp-9999',
      models: ['gpt-5-mini', 'o3-mini', 'gpt-5-mini'],
    });
    assert.equal(saved.ok, true);
    assert.equal(saved.profile.protocol, 'openai-responses');
    assert.equal(saved.profile.defaultModel, 'gpt-5-mini');
    assert.deepEqual(saved.profile.models, ['gpt-5-mini', 'o3-mini']);

    // Verify bare-root /models -> /v1/models fallback works for openai-responses
    const tested = await svc.testProfile(saved.profile.id, { skipDnsLookup: true });
    assert.equal(tested.ok, true);
    assert.equal(tested.protocol, 'openai-responses');
    assert.equal(tested.endpoint, 'https://relay.example.com/v1/models');
    assert.deepEqual(seenUrls, ['https://relay.example.com/models', 'https://relay.example.com/v1/models']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('prompt-enhancer supports openai-responses request building, extraction, adaptBody, and SSE streaming', async () => {
  const req = buildChatReq({
    baseUrl: 'https://api.openai.com/v1',
    apiKey: 'sk-1234',
    protocol: 'openai-responses',
    model: 'gpt-5-mini',
    systemPrompt: 'Polish',
    messages: [{ role: 'user', content: 'fix bug' }],
    temperature: 0.3,
    maxTokens: 512,
  });
  assert.equal(req.protocol, 'openai-responses');
  assert.equal(req.url, 'https://api.openai.com/v1/responses');
  assert.equal(req.body.instructions, 'Polish');
  assert.equal(req.body.input, 'fix bug');
  assert.equal(req.body.max_output_tokens, 512);

  const sReq = buildStreamChatReq({
    baseUrl: 'https://api.openai.com/v1',
    apiKey: 'sk-1234',
    protocol: 'openai-responses',
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: 'hi' }],
  });
  assert.equal(sReq.body.stream, true);
  assert.equal(sReq.headers.Accept, 'text/event-stream');

  const adapted = adaptBody({ model: 'gpt-5', max_output_tokens: 100, temperature: 0.5 }, 'openai-responses', 'unsupported parameter: temperature');
  assert.ok(adapted);
  assert.equal('temperature' in adapted, false);

  const parsed = extractAssistantResult({
    status: 'completed',
    output: [{ content: [{ type: 'output_text', text: 'Refined prompt' }] }],
  });
  assert.equal(parsed.text, 'Refined prompt');

  assert.deepEqual(extractSseDelta('openai-responses', 'response.output_text.delta', { type: 'response.output_text.delta', delta: 'Hi' }), { text: 'Hi', done: false });

  const ssePayload = [
    'event: response.output_text.delta',
    'data: {"type":"response.output_text.delta","delta":"Hello "}',
    '',
    'event: response.output_text.delta',
    'data: {"type":"response.output_text.delta","delta":"world"}',
    '',
    'event: response.completed',
    'data: {"type":"response.completed","response":{"status":"completed","output_text":"Hello world"}}',
    '',
  ].join('\n');

  const streamRes = await streamEnhancementRequest({
    url: 'https://api.openai.com/v1/responses',
    protocol: 'openai-responses',
    init: { method: 'POST', headers: sReq.headers, body: JSON.stringify(sReq.body) },
    skipDnsLookup: true,
    fetchImpl: makeFakeFetch(async () => ({
      ok: true,
      status: 200,
      headers: { get: (k) => (k.toLowerCase() === 'content-type' ? 'text/event-stream' : null) },
      body: ssePayload,
    })),
  });
  assert.equal(streamRes.ok, true);
  assert.equal(streamRes.text, 'Hello world');
});

test('thought-translator supports openai-responses protocol normalization, URL cleanup, chat build, and SSE scanner', () => {
  assert.equal(normalizeAiProtocol('openai-responses', 'https://example.com/v1'), 'openai-responses');
  const validated = validateOpenAiBaseUrl('https://example.com/v1/responses', { protocol: 'openai-responses' });
  assert.equal(validated.ok, true);
  assert.equal(validated.url, 'https://example.com/v1');

  const svc = new ThoughtTranslatorService({ configDir: os.tmpdir() });
  const req = svc._buildChatRequest({
    baseUrl: 'https://example.com/v1',
    apiKey: 'sk-resp',
    protocol: 'openai-responses',
    model: 'gpt-5-mini',
    messages: [{ role: 'system', content: 'Translate' }, { role: 'user', content: 'Hello' }],
    maxTokens: 128,
    stream: true,
  });
  assert.equal(req.url, 'https://example.com/v1/responses');
  assert.equal(req.body.instructions, 'Translate');
  assert.equal(req.body.input, 'Hello');

  assert.equal(svc._extractProtoReplyText({ output_text: '你好' }, 'openai-responses'), '你好');

  const scanner = svc._createProtoSseScanner('openai-responses', 65536, 4096);
  const r1 = scanner.push('event: response.output_text.delta\ndata: {"type":"response.output_text.delta","delta":"你"}\n\n');
  assert.equal(r1.appended, true);
  assert.equal(r1.done, false);
  const r2 = scanner.push('event: response.completed\ndata: {"type":"response.completed","response":{"output_text":"你好"}}\n\n', true);
  assert.equal(r2.done, true);
  assert.equal(scanner.acc, '你');

  const fallbackScanner = svc._createProtoSseScanner('openai-responses', 65536, 4096);
  const r3 = fallbackScanner.push('event: response.completed\ndata: {"type":"response.completed","response":{"output_text":"兜底文本"}}\n\n', true);
  assert.equal(r3.done, true);
  assert.equal(fallbackScanner.acc, '兜底文本');
});

test('renderModules AI toggle updates immediately without stale-cache bounce under slow dlc-state and mid-flight refresh', async () => {
  const { doc } = createSettingsMiniDom();
  const dockDir = path.resolve(import.meta.dirname, '..', 'vendor', 'prism-dock');
  const sb = {
    document: doc,
    setTimeout,
    clearTimeout,
    Promise,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Object,
    Array,
    String,
    Number,
    Boolean,
    JSON,
    Math,
    RegExp,
    Error,
    navigator: { language: 'zh-CN' },
  };
  sb.window = sb;
  sb.globalThis = sb;
  const ctxVm = vm.createContext(sb);
  for (const f of ['dock-i18n-cjk.js', 'dock-i18n-latin.js', 'dock-i18n-v2-cjk.js', 'dock-i18n-v2-latin.js', 'dock-i18n-v3-cjk.js', 'dock-i18n-v3-latin.js', 'dock-bridges.js', 'dock-ui-kit.js', 'dock-tab-system-modules.js']) {
    vm.runInContext(fs.readFileSync(path.join(dockDir, f), 'utf8'), ctxVm, { filename: f });
  }
  const sysMod = sb.__agPrismDockSystemModules;
  const bridges = sb.__agPrismDockBridges;
  const st = {
    lang: 'zh-CN',
    activeSubtab: 'modules',
    config: { language: 'zh-CN', hiddenDockTabs: 'wallpaper,mascot,ai', features: { wallpaper: false, mascot: false, ai: false }, showDownloadableContent: true },
  };
  let enabled = false;
  let resolveDlc;
  const dlcPromise = new Promise((r) => { resolveDlc = r; });
  const toasts = [];
  const switched = [];
  const root = doc.createElement('div');
  doc.body.appendChild(root);
  let curHost = doc.createElement('div');
  root.appendChild(curHost);

  const makeCtx = () => ({
    doc,
    win: sb,
    lang: 'zh-CN',
    state: st,
    uiKit: sb.__agPrismDockUiKit,
    bridges,
    el: bridges.createEl(doc),
    t: bridges.createTranslator(st, { doc, win: sb }),
    toast: (msg, opts) => toasts.push({ msg, opts }),
    switchTab: (tab, sub, o) => switched.push({ tab, sub, o }),
    refresh: (o) => {
      if (o?.config) Object.assign(st.config, o.config);
      if (curHost.parentNode) curHost.parentNode.removeChild(curHost);
      curHost = doc.createElement('div');
      root.appendChild(curHost);
      sysMod.renderModules(curHost, makeCtx());
    },
    callDock: async (action, payload) => {
      if (action === 'modules-catalog') {
        return {
          ok: true,
          modules: [
            { id: 'wallpaper', group: 'standalone', enabled: false, impactLevel: 'high-gpu', attachedDlcs: [] },
            { id: 'mascot', group: 'standalone', enabled: false, impactLevel: 'medium', attachedDlcs: [] },
            { id: 'ai', group: 'standalone', enabled, impactLevel: 'light', attachedDlcs: [] },
          ],
        };
      }
      if (action === 'dlc-state') return dlcPromise;
      if (action === 'module-enable' && payload?.moduleId === 'ai') {
        enabled = true;
        const nextCfg = { hiddenDockTabs: 'wallpaper,mascot', features: { wallpaper: false, mascot: false, ai: true } };
        // Simulate daemon calling env.refresh() BEFORE returning the RPC response
        Object.assign(st.config, nextCfg);
        if (curHost.parentNode) curHost.parentNode.removeChild(curHost);
        curHost = doc.createElement('div');
        root.appendChild(curHost);
        sysMod.renderModules(curHost, makeCtx());
        return { ok: true, moduleId: 'ai', config: nextCfg };
      }
      return { ok: true };
    },
  });

  // 1) Even while dlc-state is still pending, modules-catalog renders immediately!
  sysMod.renderModules(curHost, makeCtx());
  await new Promise((r) => setTimeout(r, 10));
  const aiSw1 = curHost.querySelector('.dock-switch[data-module-id="ai"]');
  assert.ok(aiSw1, 'AI switch must render immediately without waiting for slow dlc-state');
  assert.equal(aiSw1.getAttribute('aria-checked'), 'false');

  // 2) Click AI switch -> mid-flight refresh renders new host with AI=ON (no stale bounce!)
  aiSw1.click();
  await new Promise((r) => setTimeout(r, 20));
  const aiSw2 = curHost.querySelector('.dock-switch[data-module-id="ai"]');
  assert.ok(aiSw2, 'Re-rendered AI switch must exist');
  assert.equal(aiSw2.getAttribute('aria-checked'), 'true', 'AI switch must stay ON with zero stale-cache bounce');

  // 3) Toast includes one-click jump action to AI tab
  const okToast = toasts.find((t) => Array.isArray(t.opts?.actions) && t.opts.actions.length > 0);
  assert.ok(okToast, 'Enabling AI module must surface a toast jump action');
  okToast.opts.actions[0].onClick();
  assert.equal(switched[0]?.tab, 'ai');

  resolveDlc({ ok: true, packs: [], installed: [] });
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(curHost.querySelector('.dock-switch[data-module-id="ai"]')?.getAttribute('aria-checked'), 'true');
});

test('beams tab is registered in Dock TABS, routes pt* keys, and renders 3 sections', () => {
  const { doc } = createSettingsMiniDom();
  const dockDir = path.resolve(import.meta.dirname, '..', 'vendor', 'prism-dock');
  const sb = {
    document: doc,
    location: { href: 'http://127.0.0.1:4458', protocol: 'http:' },
    navigator: { language: 'zh-CN', platform: 'Win32' },
    setTimeout, clearTimeout, URL, Map, Set, WeakMap, WeakSet, Uint8Array, TextDecoder, atob,
    requestAnimationFrame: (cb) => { if (typeof cb === 'function') cb(); return 1; },
  };
  sb.window = sb;
  sb.globalThis = sb;
  const ctxVm = vm.createContext(sb);
  for (const f of ['dock-i18n-cjk.js', 'dock-i18n-latin.js', 'dock-bridges.js', 'dock-store.js', 'dock-ui-kit.js', 'dock-tab-beams.js', 'dock-host-trigger.js', 'dock-shell.js']) {
    vm.runInContext(fs.readFileSync(path.join(dockDir, f), 'utf8'), ctxVm, { filename: f });
  }
  assert.equal(sb.__agPrismDockHostTrigger.keyToTab('ptComposerBeam'), 'beams');
  assert.equal(sb.__agPrismDockHostTrigger.keyToTab('ptProgressOrb'), 'beams');
  const dock = sb.__agPrismDock;
  dock.sync({ language: 'zh-CN' });
  dock.open({ tab: 'beams' });
  const host = doc.querySelector('[data-testid="ag-prism-dock-host"]');
  const sr = host.shadowRoot || host;
  assert.ok(sr.querySelector('.rail-btn[data-tab="beams"]'), 'Beams rail button must exist');
  assert.equal(sr.querySelector('.rail-btn[data-tab="beams"]').hidden, false);
  assert.equal(dock.getState().activeTab, 'beams');
  assert.ok(sr.querySelector('[data-dock-section="beams-composer"]') || sr.querySelector('#beams-composer') || sr.textContent.includes('流光'));
  assert.ok(sr.textContent.includes('侧栏运行中会话流光'));
  assert.ok(sr.textContent.includes('3D 任务进度粒子球'));
  dock.destroy();
});
