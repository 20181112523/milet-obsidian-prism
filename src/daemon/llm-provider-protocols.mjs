// Obsidian Prism — 共享 LLM 协议与多模型目录辅助模块（0 外部依赖，L3 守护进程通用层）
// 统一收敛 openai-responses 协议请求构造、响应/SSE 解析与单供应商 models[] 规范化逻辑。

export const VALID_LLM_PROTOCOLS = Object.freeze(['openai-compat', 'openai-responses', 'gemini', 'anthropic']);
export const MAX_PROFILE_MODELS = 200;
const MAX_MODEL_ID_LEN = 140;
const MODEL_ZW_RE = /[\u200B-\u200D\uFEFF]/g;
const MODEL_CTRL_RE = /[\u0000-\u001f\u007f]/;

/**
 * 规范化供应商保存的模型列表：支持字符串数组或逗号/换行分隔字符串，去重、去零宽/控制字符并限长。
 * 若传入非空 defaultModel 且列表中尚未包含，则置顶补入以保持与旧版单模型字段兼容。
 */
export function normalizeModelsList(raw, defaultModel = '') {
  const seen = new Set();
  const models = [];
  const pushItem = (item) => {
    if (typeof item !== 'string') return;
    const clean = item.replace(MODEL_ZW_RE, '').trim();
    if (!clean || clean.length > MAX_MODEL_ID_LEN || MODEL_CTRL_RE.test(clean)) return;
    if (seen.has(clean) || models.length >= MAX_PROFILE_MODELS) return;
    seen.add(clean);
    models.push(clean);
  };

  const def = typeof defaultModel === 'string' ? defaultModel.replace(MODEL_ZW_RE, '').trim() : '';
  if (def && def.length <= MAX_MODEL_ID_LEN && !MODEL_CTRL_RE.test(def)) pushItem(def);

  if (Array.isArray(raw)) {
    for (const item of raw) pushItem(item);
  } else if (typeof raw === 'string') {
    for (const item of raw.split(/[\r\n,]+/)) pushItem(item);
  }
  return models;
}

/** 构造 OpenAI Responses API 端点 URL（已有 /responses 后缀时保持不变）。 */
export function resolveOpenAiResponsesUrl(baseUrl) {
  const b = String(baseUrl || '').trim().replace(/\/+$/, '');
  return /\/responses$/i.test(b) ? b : `${b}/responses`;
}

/**
 * 构造 OpenAI Responses API 请求体：
 * - 单条 user 消息时 input 为纯字符串；多条消息时转为 [{ role, content }] 数组。
 * - systemPrompt 映射到 instructions。
 */
export function buildOpenAiResponsesBody({
  model,
  systemPrompt = '',
  messages = [],
  temperature,
  maxTokens,
  stream = false,
  isReasoning = false,
} = {}) {
  const sysParts = [];
  const nonSys = [];
  if (typeof systemPrompt === 'string' && systemPrompt.trim()) sysParts.push(systemPrompt.trim());
  for (const m of Array.isArray(messages) ? messages : []) {
    if (!m || typeof m.content !== 'string') continue;
    if (m.role === 'system') {
      if (m.content.trim()) sysParts.push(m.content.trim());
    } else {
      nonSys.push({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content });
    }
  }
  const instructions = sysParts.join('\n\n');
  const input = nonSys.length === 1 && nonSys[0].role === 'user' ? nonSys[0].content : nonSys;
  const body = { model, input, stream: Boolean(stream) };
  if (instructions) body.instructions = instructions;
  if (maxTokens !== undefined && maxTokens !== null) body.max_output_tokens = maxTokens;
  if (!isReasoning && temperature !== undefined && temperature !== null) body.temperature = temperature;
  return body;
}

/** 从 OpenAI Responses API JSON 响应提取纯文本输出。 */
export function extractOpenAiResponsesText(data) {
  if (!data || typeof data !== 'object') return '';
  if (typeof data.output_text === 'string' && data.output_text) return data.output_text;
  const out = Array.isArray(data.output) ? data.output : [];
  const chunks = [];
  for (const item of out) {
    if (!item || typeof item !== 'object') continue;
    if (Array.isArray(item.content)) {
      for (const part of item.content) {
        if (!part || typeof part !== 'object') continue;
        if ((part.type === 'output_text' || part.type === 'text' || part.type === undefined) && typeof part.text === 'string') {
          chunks.push(part.text);
        }
      }
    } else if (typeof item.text === 'string') {
      chunks.push(item.text);
    }
  }
  return chunks.join('');
}

/** 从 OpenAI Responses API JSON 响应提取完整结构化结果（含截断与内容过滤状态）。 */
export function extractOpenAiResponsesResult(data) {
  const empty = { text: '', finishReason: '', truncated: false, blocked: false, blockReason: '' };
  if (!data || typeof data !== 'object') return empty;
  const text = extractOpenAiResponsesText(data);
  const status = String(data.status || '').trim().toLowerCase();
  const reason = String(data.incomplete_details?.reason || '').trim().toLowerCase();
  const truncated = status === 'incomplete' && (reason === 'max_output_tokens' || reason === 'length');
  const blocked = reason === 'content_filter' || status === 'failed' && String(data.error?.code || '').toLowerCase() === 'content_filter';
  const finishReason = reason || status;
  return { text, finishReason, truncated, blocked, blockReason: blocked ? (reason || 'content_filter') : '' };
}

/**
 * 解析单条 OpenAI Responses API SSE 事件：
 * - response.output_text.delta -> 追加文本片段
 * - response.completed -> 结束信号，并附带兜底完整文本（用于非增量收尾场景）
 * - response.failed / error -> 抛出带上游错误消息的异常
 */
export function extractOpenAiResponsesSseEvent(eventName, jsonObj) {
  const ev = String(eventName || '').trim().toLowerCase();
  const type = String(jsonObj?.type || '').trim().toLowerCase();
  const kind = type || ev;
  if (kind === 'error' || kind === 'response.failed' || jsonObj?.error) {
    const errMsg = jsonObj?.error?.message
      || jsonObj?.response?.error?.message
      || (typeof jsonObj?.error === 'string' ? jsonObj.error : '')
      || jsonObj?.message
      || 'Upstream stream error';
    const err = new Error(String(errMsg));
    err.code = 'provider_error';
    err.status = Number(jsonObj?.error?.code || jsonObj?.response?.error?.code) || 0;
    throw err;
  }
  if (kind === 'response.output_text.delta' && typeof jsonObj?.delta === 'string') {
    return { text: jsonObj.delta, done: false };
  }
  if (kind === 'response.completed') {
    const fallbackText = extractOpenAiResponsesText(jsonObj?.response || jsonObj);
    return { text: '', done: true, ...(fallbackText ? { fallbackText } : {}) };
  }
  return { text: '', done: false };
}
