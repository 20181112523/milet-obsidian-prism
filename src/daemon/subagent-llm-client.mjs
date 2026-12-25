// Obsidian Prism — Direct-API 4-Protocol Tool-Calling LLM Client for External Subagent (L3 daemon)
// Reuses Prism's net-guard SSRF/LAN allowPrivateIp checks, proxy-fetch, and llm-provider-protocols.
import {
  isLanModelEndpoint,
  isRemoteInsecureHttpWithCredentials,
  REMOTE_HTTP_CREDENTIALS_ERROR,
  verifyOutboundUrlSafety,
} from '../security/net-guard.mjs';
import { createProxyFetch } from '../../sidecars/daemon/proxy-fetch.mjs';
import { applyProviderCompatHeaders, redactProfileSecrets } from './llm-profiles-ops.mjs';
import { resolveOpenAiResponsesUrl } from './llm-provider-protocols.mjs';
import { readNetworkProxyForFetchAsync } from './network-proxy-store.mjs';

const VALID_EFFORTS = new Set(['none', 'low', 'medium', 'high', 'xhigh']);

function normalizeEffort(raw) {
  const s = String(raw || '').trim().toLowerCase();
  return VALID_EFFORTS.has(s) ? s : '';
}

function safeJsonParse(raw, fallback = {}) {
  if (raw && typeof raw === 'object') return raw;
  try { return JSON.parse(String(raw || '{}')); } catch { return fallback; }
}

function resolveEndpointUrl(profile, model) {
  const base = String(profile.baseUrl || '').trim().replace(/\/+$/, '');
  const proto = String(profile.protocol || 'openai-compat').trim().toLowerCase();
  if (proto === 'openai-responses') return resolveOpenAiResponsesUrl(base);
  if (proto === 'anthropic') return /\/messages$/i.test(base) ? base : `${base}/v1/messages`;
  if (proto === 'gemini') {
    const cleanModel = String(model || '').replace(/^models\//, '');
    if (/\/models\/[^/]+:generateContent$/i.test(base)) return base;
    const root = /\/v1(?:beta)?$/i.test(base) ? base : `${base}/v1beta`;
    return `${root}/models/${encodeURIComponent(cleanModel)}:generateContent`;
  }
  return /\/chat\/completions$/i.test(base) ? base : `${base}/chat/completions`;
}

function buildOpenAiCompatPayload({ model, systemPrompt, messages, tools, effort, maxTokens }) {
  const outMsgs = [];
  if (systemPrompt) outMsgs.push({ role: 'system', content: systemPrompt });
  for (const m of messages) {
    if (m.role === 'tool') {
      outMsgs.push({ role: 'tool', tool_call_id: m.toolCallId, content: String(m.content || '') });
    } else if (m.role === 'assistant' && Array.isArray(m.toolCalls) && m.toolCalls.length > 0) {
      outMsgs.push({
        role: 'assistant',
        content: m.content || null,
        tool_calls: m.toolCalls.map((tc) => ({
          id: tc.id,
          type: 'function',
          function: { name: tc.name, arguments: JSON.stringify(tc.arguments || {}) },
        })),
      });
    } else {
      outMsgs.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '') });
    }
  }
  const body = { model, messages: outMsgs, max_tokens: maxTokens || 4096 };
  if (tools.length > 0) {
    body.tools = tools.map((t) => ({ type: 'function', function: { name: t.name, description: t.description, parameters: t.parameters } }));
    body.tool_choice = 'auto';
  }
  if (effort && effort !== 'none') body.reasoning_effort = effort === 'xhigh' ? 'high' : effort;
  return body;
}

function buildResponsesPayload({ model, systemPrompt, messages, tools, effort, maxTokens }) {
  const input = [];
  for (const m of messages) {
    if (m.role === 'tool') {
      input.push({ type: 'function_call_output', call_id: m.toolCallId, output: String(m.content || '') });
    } else if (m.role === 'assistant' && Array.isArray(m.toolCalls) && m.toolCalls.length > 0) {
      if (m.content) input.push({ role: 'assistant', content: m.content });
      for (const tc of m.toolCalls) {
        input.push({ type: 'function_call', call_id: tc.id, name: tc.name, arguments: JSON.stringify(tc.arguments || {}) });
      }
    } else {
      input.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '') });
    }
  }
  const body = { model, input, max_output_tokens: maxTokens || 4096 };
  if (systemPrompt) body.instructions = systemPrompt;
  if (tools.length > 0) {
    body.tools = tools.map((t) => ({ type: 'function', name: t.name, description: t.description, parameters: t.parameters }));
  }
  if (effort && effort !== 'none') body.reasoning = { effort: effort === 'xhigh' ? 'high' : effort };
  return body;
}

function buildAnthropicPayload({ model, systemPrompt, messages, tools, effort, maxTokens }) {
  const outMsgs = [];
  for (const m of messages) {
    if (m.role === 'tool') {
      outMsgs.push({ role: 'user', content: [{ type: 'tool_result', tool_use_id: m.toolCallId, content: String(m.content || '') }] });
    } else if (m.role === 'assistant' && Array.isArray(m.toolCalls) && m.toolCalls.length > 0) {
      const blocks = [];
      if (m.content) blocks.push({ type: 'text', text: m.content });
      for (const tc of m.toolCalls) blocks.push({ type: 'tool_use', id: tc.id, name: tc.name, input: tc.arguments || {} });
      outMsgs.push({ role: 'assistant', content: blocks });
    } else {
      outMsgs.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content || '') });
    }
  }
  const body = { model, messages: outMsgs, max_tokens: maxTokens || 4096 };
  if (systemPrompt) body.system = systemPrompt;
  if (tools.length > 0) {
    body.tools = tools.map((t) => ({ name: t.name, description: t.description, input_schema: t.parameters }));
  }
  if (effort && effort !== 'none') {
    const budget = effort === 'low' ? 2048 : effort === 'medium' ? 4096 : 8192;
    body.thinking = { type: 'enabled', budget_tokens: budget };
    if (body.max_tokens <= budget) body.max_tokens = budget + 2048;
  }
  return body;
}

function buildGeminiPayload({ systemPrompt, messages, tools, effort, maxTokens }) {
  const contents = [];
  for (const m of messages) {
    if (m.role === 'tool') {
      contents.push({
        role: 'user',
        parts: [{ functionResponse: { name: m.toolName || 'tool', response: { result: String(m.content || '') } } }],
      });
    } else if (m.role === 'assistant' && Array.isArray(m.toolCalls) && m.toolCalls.length > 0) {
      const parts = [];
      if (m.content) parts.push({ text: m.content });
      for (const tc of m.toolCalls) parts.push({ functionCall: { name: tc.name, args: tc.arguments || {} } });
      contents.push({ role: 'model', parts });
    } else {
      contents.push({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(m.content || '') }] });
    }
  }
  const body = { contents, generationConfig: { maxOutputTokens: maxTokens || 4096 } };
  if (systemPrompt) body.systemInstruction = { parts: [{ text: systemPrompt }] };
  if (tools.length > 0) {
    body.tools = [{ functionDeclarations: tools.map((t) => ({ name: t.name, description: t.description, parameters: t.parameters })) }];
  }
  if (effort && effort !== 'none') {
    const budget = effort === 'low' ? 1024 : effort === 'medium' ? 4096 : 8192;
    body.generationConfig.thinkingConfig = { thinkingBudget: budget };
  }
  return body;
}

function parseResponse(proto, data) {
  if (!data || typeof data !== 'object') return { text: '', toolCalls: [], usage: {}, finishReason: '' };
  if (proto === 'openai-responses') {
    const out = Array.isArray(data.output) ? data.output : [];
    const texts = [];
    const toolCalls = [];
    for (const item of out) {
      if (item?.type === 'function_call') {
        toolCalls.push({ id: item.call_id || item.id || `tc_${toolCalls.length}`, name: item.name, arguments: safeJsonParse(item.arguments) });
      } else if (Array.isArray(item?.content)) {
        for (const p of item.content) if (typeof p?.text === 'string') texts.push(p.text);
      } else if (typeof item?.text === 'string') {
        texts.push(item.text);
      }
    }
    const text = typeof data.output_text === 'string' && data.output_text ? data.output_text : texts.join('');
    const u = data.usage || {};
    return { text, toolCalls, usage: { inputTokens: u.input_tokens || 0, outputTokens: u.output_tokens || 0 }, finishReason: data.status || '' };
  }
  if (proto === 'anthropic') {
    const blocks = Array.isArray(data.content) ? data.content : [];
    const texts = [];
    const toolCalls = [];
    for (const b of blocks) {
      if (b?.type === 'text' && typeof b.text === 'string') texts.push(b.text);
      else if (b?.type === 'tool_use') toolCalls.push({ id: b.id || `tc_${toolCalls.length}`, name: b.name, arguments: b.input || {} });
    }
    const u = data.usage || {};
    return { text: texts.join(''), toolCalls, usage: { inputTokens: u.input_tokens || 0, outputTokens: u.output_tokens || 0 }, finishReason: data.stop_reason || '' };
  }
  if (proto === 'gemini') {
    const cand = Array.isArray(data.candidates) ? data.candidates[0] : null;
    const parts = Array.isArray(cand?.content?.parts) ? cand.content.parts : [];
    const texts = [];
    const toolCalls = [];
    for (const p of parts) {
      if (typeof p?.text === 'string' && !p.thought) texts.push(p.text);
      else if (p?.functionCall) {
        toolCalls.push({ id: `gem_${Date.now()}_${toolCalls.length}`, name: p.functionCall.name, arguments: p.functionCall.args || {} });
      }
    }
    const u = data.usageMetadata || {};
    return { text: texts.join(''), toolCalls, usage: { inputTokens: u.promptTokenCount || 0, outputTokens: u.candidatesTokenCount || 0 }, finishReason: cand?.finishReason || '' };
  }
  // openai-compat
  const choice = Array.isArray(data.choices) ? data.choices[0] : null;
  const msg = choice?.message || {};
  const toolCalls = Array.isArray(msg.tool_calls)
    ? msg.tool_calls.map((tc, i) => ({ id: tc.id || `tc_${i}`, name: tc.function?.name || '', arguments: safeJsonParse(tc.function?.arguments) }))
    : [];
  const u = data.usage || {};
  return {
    text: typeof msg.content === 'string' ? msg.content : '',
    toolCalls,
    usage: { inputTokens: u.prompt_tokens || 0, outputTokens: u.completion_tokens || 0 },
    finishReason: choice?.finish_reason || '',
  };
}

export async function callSubagentLlmTurn({
  profile,
  model,
  systemPrompt = '',
  messages = [],
  tools = [],
  reasoningEffort = '',
  maxTokens = 4096,
  timeoutMs = 90_000,
  configDir = '',
  signal = null,
} = {}) {
  if (!profile || !profile.baseUrl) throw new Error('LLM profile baseUrl is missing');
  const proto = String(profile.protocol || 'openai-compat').trim().toLowerCase();
  const effModel = String(model || profile.defaultModel || '').trim();
  if (!effModel) throw new Error('No model configured for subagent profile');

  const urlStr = resolveEndpointUrl(profile, effModel);
  const parsedUrl = new URL(urlStr);
  const allowHttp = profile.allowInsecureHttp === true;
  const allowPrivateIp = profile.allowPrivateIp === true || isLanModelEndpoint(parsedUrl, allowHttp);
  if (isRemoteInsecureHttpWithCredentials(parsedUrl, profile.apiKey, { allowPrivateIp })) {
    throw new Error(REMOTE_HTTP_CREDENTIALS_ERROR);
  }
  await verifyOutboundUrlSafety(urlStr, { skipDnsLookup: false, allowPrivateIp, allowInsecureHttp: allowHttp });

  const effort = normalizeEffort(reasoningEffort);
  let body;
  if (proto === 'openai-responses') body = buildResponsesPayload({ model: effModel, systemPrompt, messages, tools, effort, maxTokens });
  else if (proto === 'anthropic') body = buildAnthropicPayload({ model: effModel, systemPrompt, messages, tools, effort, maxTokens });
  else if (proto === 'gemini') body = buildGeminiPayload({ systemPrompt, messages, tools, effort, maxTokens });
  else body = buildOpenAiCompatPayload({ model: effModel, systemPrompt, messages, tools, effort, maxTokens });

  const headers = { 'Content-Type': 'application/json' };
  if (profile.apiKey) {
    if (proto === 'anthropic') {
      headers['x-api-key'] = profile.apiKey;
      headers['anthropic-version'] = '2023-06-01';
    } else if (proto === 'gemini') {
      headers['x-goog-api-key'] = profile.apiKey;
    } else {
      headers.Authorization = `Bearer ${profile.apiKey}`;
    }
  }
  applyProviderCompatHeaders(headers, urlStr);

  const proxyInfo = configDir ? await readNetworkProxyForFetchAsync({ configDir }) : null;
  const fetchImpl = proxyInfo?.proxyUrl ? createProxyFetch(proxyInfo.proxyUrl) : globalThis.fetch;

  const ac = new AbortController();
  const onParentAbort = () => ac.abort();
  signal?.addEventListener?.('abort', onParentAbort, { once: true });
  const timer = setTimeout(() => ac.abort(), Math.max(5000, Math.min(180_000, Number(timeoutMs) || 90_000)));
  timer.unref?.();

  try {
    const resp = await fetchImpl(urlStr, {
      method: 'POST',
      headers,
      body: JSON.stringify(body),
      signal: ac.signal,
    });
    const textBody = await resp.text();
    if (!resp.ok) {
      const safeErr = redactProfileSecrets(textBody.slice(0, 400), [profile.apiKey]);
      throw new Error(`HTTP ${resp.status}: ${safeErr}`);
    }
    const json = safeJsonParse(textBody, null);
    if (!json) throw new Error('Invalid JSON response from LLM endpoint');
    return parseResponse(proto, json);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener?.('abort', onParentAbort);
  }
}
