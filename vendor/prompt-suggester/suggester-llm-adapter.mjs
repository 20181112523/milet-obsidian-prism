// Obsidian Prism — Channel 11 Prompt Suggester LLM Adapter
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { createLlmProfilesService, validateOutboundProfileUrl } from '../../src/daemon/llm-profiles-service.mjs';
import { cleanProfileInput, maskApiKey, requestModelsViaProxy, resolveConfiguredProxy, resolveConfiguredProxyMode } from '../../src/daemon/llm-profiles-ops.mjs';
import { assertNoSymlink, isClashFakeIp, isExplicitLoopbackHost, isLanModelEndpoint, isPrivateOrReservedIp, isRemoteInsecureHttpWithCredentials, REMOTE_HTTP_CREDENTIALS_ERROR } from '../../src/security/net-guard.mjs';
import {
  adaptBody, buildChatReq, buildNoThinkingParams, clampMs, extractAssistantResult, fmtFail, inferProto, isMaskedKey,
  isReasoningModel, mkErr, normUrl, pinnedDirectReq, readBoundedText, recordRejectedParams, redactAll,
  sanitizeEnhancerTurns, stripRejectedParams,
} from '../prompt-enhancer/enhancer-helpers.mjs';
import { isKeylessAllowedEndpoint } from '../thought-translator/translator-service.mjs';

const MAX_BYTES = 256 * 1024;
const NON_CHAT_RE = /(?:^|[-_/:.])(?:embedding|embeddings|rerank|moderation|whisper|tts|transcribe|imagen|dall-e|veo|sora|lyria|aqa|native-audio|computer-use|deep-research|robotics|customtools|live-translate|nano-banana)(?:$|[-_/:.\d])|-image(?:-|$)|-live(?:-|$)|-realtime(?:-|$)|^antigravity-preview(?:-|$)|^gemini-decision(?:-|$)|^genie-(?:\d|$)|^(?:babbage|davinci)-002$/i;
const FAST_RE = /(?:^|[-_/:.])(?:flash|mini|nano|haiku|deepseek-chat|turbo|lite)(?:$|[-_/:.\d])/i;
const NET_RE = /fetch\s+failed|ECONNREFUSED|ENOTFOUND|ECONNRESET|EAI_AGAIN|EHOSTUNREACH|ENETUNREACH|EPIPE|ERR_NETWORK|proxy_error|network_unreachable|network|DNS|socket\s+hang\s+up|unreachable/i;
const hostOfUrl = (raw) => new URL(raw).hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.$/, '');
const uniqKeys = (...parts) => [...new Set(parts.flat().map((key) => String(key || '').trim()).filter(Boolean))];

export const redactWithKeys = (text, keys = []) => redactAll(text, keys);
export const sanitizeConversationTurns = (turns = [], keys = '') =>
  sanitizeEnhancerTurns(turns, { secretKeys: keys, maxTurns: 6, maxTurnChars: 2200, maxTotalChars: 7200 });

const FENCED_BLOCK_RE = /(^|\n)[ \t]*(`{3,}|~{3,})[^\n]*\n[\s\S]*?(?:\n[ \t]*\2[ \t]*(?=\n|$)|$)/g;
const TOOL_XML_BLOCK_RE = /<(?:tool_call|tool_use|tool_result|tool_output|function_call|function_response|antml:invoke|antml:function_calls)[^>]*>[\s\S]*?<\/(?:tool_call|tool_use|tool_result|tool_output|function_call|function_response|antml:invoke|antml:function_calls)>/gi;
const TOOL_LOG_LINE_RE = /^[ \t]*(?:\[(?:tool|stdout|stderr|command|exec|debug|trace)[^\]]*\]|Command exited with code \d+|Command output:|Exit code:\s*\d+|\$\s+\S+.*|at\s+\S+\s+\([^)]+:\d+:\d+\))[^\n]*$/gim;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function stripCodeAndToolNoise(raw, keys = '') {
  if (typeof raw !== 'string') return '';
  let text = redactWithKeys(raw, keys).replace(/\r\n/g, '\n');
  text = text.replace(FENCED_BLOCK_RE, '$1[code block]');
  text = text.replace(TOOL_XML_BLOCK_RE, ' ');
  text = text.replace(TOOL_LOG_LINE_RE, ' ');
  text = text.replace(/(?:\[code block\]\s*){2,}/g, '[code block]\n');
  text = text.replace(/[ \t]{2,}/g, ' ');
  text = text.replace(/\n{3,}/g, '\n\n');
  return text.trim();
}

function takeHead(text, limit) {
  if (limit <= 0 || !text) return '';
  if (text.length <= limit) return text;
  return limit <= 3 ? text.slice(0, limit) : `${text.slice(0, limit - 3).trimEnd()}...`;
}

function takeTail(text, limit) {
  if (limit <= 0 || !text) return '';
  if (text.length <= limit) return text;
  return limit <= 3 ? text.slice(-limit) : `...${text.slice(-(limit - 3)).trimStart()}`;
}

function takeHeadAndTail(text, limit) {
  if (limit <= 0 || !text) return '';
  if (text.length <= limit) return text;
  if (limit < 400) return takeTail(text, limit);
  const sep = '\n...\n', avail = limit - sep.length;
  const headBudget = Math.min(260, Math.floor(avail * 0.28));
  const tailBudget = Math.max(0, avail - headBudget);
  return `${text.slice(0, headBudget).trimEnd()}${sep}${text.slice(-tailBudget).trimStart()}`;
}

export function buildMinimalContextSummary(turns = [], { maxChars = 2400, secretKeys = '' } = {}) {
  const budget = Math.max(0, Math.floor(Number(maxChars) || 0));
  if (budget === 0 || !Array.isArray(turns) || !turns.length) return '';
  const pairs = [];
  let cur = null;
  for (const t of turns) {
    if (!t || typeof t !== 'object') continue;
    const role = String(t.role || '').trim().toLowerCase();
    if (role !== 'user' && role !== 'assistant') continue;
    const text = stripCodeAndToolNoise(t.text ?? t.content ?? '', secretKeys);
    if (!text) continue;
    if (role === 'user') {
      if (cur && (cur.user || cur.assistant)) pairs.push(cur);
      cur = { user: text, assistant: '' };
    } else {
      if (!cur) cur = { user: '', assistant: text };
      else cur.assistant = cur.assistant ? `${cur.assistant}\n${text}` : text;
    }
  }
  if (cur && (cur.user || cur.assistant)) pairs.push(cur);
  const recent = pairs.slice(-2);
  if (!recent.length) return '';
  const fmtPair = (pair, uB, aB) => {
    const lines = [];
    if (pair.user && uB > 0) lines.push(`User: ${takeHead(pair.user, uB)}`);
    if (pair.assistant && aB > 0) lines.push(`Assistant: ${takeHeadAndTail(pair.assistant, aB)}`);
    return lines.join('\n');
  };
  const full = recent.map((p) => [p.user ? `User: ${p.user}` : '', p.assistant ? `Assistant: ${p.assistant}` : ''].filter(Boolean).join('\n')).filter(Boolean).join('\n\n');
  if (full.length <= budget) return full;
  if (recent.length === 2 && budget >= 240) {
    const olderB = Math.floor(budget * 0.35), latestB = budget - olderB - 2;
    const older = fmtPair(recent[0], Math.max(0, Math.floor(olderB * 0.45) - 6), Math.max(0, Math.floor(olderB * 0.55) - 12));
    const latest = fmtPair(recent[1], Math.max(0, Math.floor(latestB * 0.38) - 6), Math.max(0, Math.floor(latestB * 0.62) - 12));
    const combined = [older, latest].filter(Boolean).join('\n\n');
    return combined.length <= budget ? combined : takeTail(combined, budget);
  }
  const last = recent[recent.length - 1];
  const overhead = (last.user ? 6 : 0) + (last.assistant ? 12 : 0) + (last.user && last.assistant ? 1 : 0);
  const contentB = Math.max(0, budget - overhead);
  if (contentB === 0) return takeTail(full, budget);
  const uB = last.user ? (last.assistant ? Math.min(last.user.length, Math.max(40, Math.floor(contentB * 0.38))) : contentB) : 0;
  const aB = last.assistant ? Math.max(0, contentB - uB) : 0;
  const formatted = fmtPair(last, uB, aB);
  return formatted.length <= budget ? formatted : formatted.slice(0, budget);
}

export function readTranscriptTailTurns(cascadeId) {
  const id = String(cascadeId || '').trim();
  if (!UUID_RE.test(id)) return [];
  const filePath = path.join(os.homedir(), '.gemini', 'antigravity', 'brain', id, '.system_generated', 'logs', 'transcript.jsonl');
  try {
    const stat = fs.lstatSync(assertNoSymlink(filePath));
    if (!stat.isFile() || stat.size <= 0) return [];
    const maxRead = 128 * 1024, start = Math.max(0, stat.size - maxRead), len = stat.size - start;
    const fd = fs.openSync(filePath, 'r');
    let chunk = '';
    try {
      const buf = Buffer.alloc(len);
      fs.readSync(fd, buf, 0, len, start);
      chunk = buf.toString('utf8');
    } finally { fs.closeSync(fd); }
    const lines = chunk.split(/\r?\n/);
    if (start > 0) lines.shift();
    const out = [];
    for (const line of lines) {
      if (!line.trim()) continue;
      let obj;
      try { obj = JSON.parse(line); } catch { continue; }
      const role = obj?.role === 'user' || obj?.type === 'user' ? 'user' : (obj?.role === 'assistant' || obj?.role === 'model' || obj?.type === 'assistant' ? 'assistant' : '');
      const text = typeof obj?.text === 'string' ? obj.text : (typeof obj?.content === 'string' ? obj.content : '');
      if (role && text.trim()) out.push({ role, text: text.trim() });
    }
    return out.slice(-4);
  } catch { return []; }
}

export function curateChatModelList(rawModels = []) {
  if (!Array.isArray(rawModels) || !rawModels.length) return [];
  const uniq = [...new Set(rawModels.map((item) => String(item || '').trim()).filter(Boolean))];
  const chat = uniq.filter((id) => !NON_CHAT_RE.test(id));
  return (chat.length ? chat : uniq).sort((left, right) => ((FAST_RE.test(left) ? 0 : 1) - (FAST_RE.test(right) ? 0 : 1)) || left.localeCompare(right));
}

export function resolveSuggesterModelForProfile(profile, cfg, binding = null) {
  if (!profile) return '';
  const own = cfg?.modelsByProfile?.[profile.id];
  if (typeof own === 'string' && own.trim()) return own.trim();
  if (binding?.profileId === profile.id && typeof binding.modelOverride === 'string' && binding.modelOverride.trim()) return binding.modelOverride.trim();
  return String(profile.defaultModel || profile.model || '').trim();
}

export function classifySuggesterError({ status = 0, error = null, aborted = false, timedOut = false, reason = '' } = {}) {
  const st = Number(status || 0), code = error?.code || error?.cause?.code || '', rsn = String(reason || '').trim();
  const msg = String((typeof error === 'string' ? error : error?.message) || error?.cause?.message || rsn || '');
  if (code === 'insecure_http_blocked' || rsn === 'insecure_http_blocked') return 'insecure_http_blocked';
  if (code === 'no_profile' || code === 'provider_profile_not_found' || rsn === 'no_profile' || rsn === 'provider_profile_not_found') return 'no_profile';
  if (timedOut || error?.name === 'TimeoutError' || code === 'ETIMEDOUT' || code === 'TimeoutError' || rsn === 'timeout' || /timed?\s*out/i.test(msg)) return 'timeout';
  if (aborted || error?.name === 'AbortError' || rsn === 'cancelled') return 'cancelled';
  if (st === 401 || st === 403) return 'auth_failed';
  if (st === 429) return 'rate_limited';
  return (rsn === 'network_error' || NET_RE.test(`${code} ${msg}`)) ? 'network_error' : 'provider_error';
}

function checkRemoteInsecureHttp(rawUrl, apiKey, headers, allowInsecureHttp = false) {
  if (!isRemoteInsecureHttpWithCredentials(normUrl(rawUrl), apiKey, headers, allowInsecureHttp === true)) return null;
  return { ok: false, blocked: true, errorCode: 'insecure_http_blocked', code: 'insecure_http_blocked', reason: 'insecure_http_blocked', error: REMOTE_HTTP_CREDENTIALS_ERROR, latencyMs: 0 };
}

function sanitizePublicProfile(profile, san, cfg, binding) {
  const src = san || profile || {}, baseUrl = String(src.baseUrl ?? ''), rawKey = typeof profile?.apiKey === 'string' ? profile.apiKey : '';
  return {
    id: String(profile?.id || ''), name: String(src.name ?? profile?.id ?? ''), baseUrl, protocol: inferProto(src.protocol, baseUrl),
    model: resolveSuggesterModelForProfile({ id: profile?.id, model: src.model, defaultModel: src.defaultModel }, cfg, binding),
    defaultModel: String(src.defaultModel ?? src.model ?? ''),
    models: Array.isArray(src.models) ? [...src.models] : (src.defaultModel || src.model ? [String(src.defaultModel ?? src.model)] : []),
    enabled: src.enabled !== false, useProxy: src.useProxy !== false,
    allowInsecureHttp: Boolean(src.allowInsecureHttp), timeoutMs: Number(src.timeoutMs) || 25000,
    hasApiKey: Boolean(san?.hasApiKey ?? rawKey), keylessAllowed: Boolean(san?.keylessAllowed ?? isKeylessAllowedEndpoint(baseUrl)),
    maskedKey: san?.maskedKey || (san?.apiKey && isMaskedKey(san.apiKey) ? san.apiKey : '') || maskApiKey(rawKey),
  };
}

async function resolveBackend(source, rawProfiles = [], allKeys = [], { cfg = {}, tr = null, llmSvc = null, binding = null, sanProfiles = null, preferredId = '', resolveCreds = null } = {}) {
  const probe = async (profile) => {
    const model = resolveSuggesterModelForProfile(profile, cfg, binding), creds = await resolveCreds(profile, model);
    return { ok: Boolean(!creds.baseUrlError && creds.baseUrl && model && (creds.apiKey || isKeylessAllowedEndpoint(creds.baseUrl))), creds, model, profile };
  };
  let target = rawProfiles.find((p) => p.id === cfg.activeProfileId) || rawProfiles.find((p) => p.id === preferredId) || null;
  let picked = target ? await probe(target) : null;
  if (!target && rawProfiles.length) {
    for (const p of rawProfiles) { const hit = await probe(p); if (hit.ok) { target = p; picked = hit; break; } }
    picked ||= await probe((target = rawProfiles[0]));
  }
  const creds = picked?.creds || {}, sanList = Array.isArray(sanProfiles) ? sanProfiles : [];
  return {
    source, ready: Boolean(picked?.ok), tr, llmSvc, selectedProfileId: rawProfiles.length ? String(target?.id || cfg.activeProfileId || preferredId || '').trim() : '',
    profileName: String(picked?.profile?.name || '').trim(), model: picked?.model || '',
    profiles: rawProfiles.map((p) => sanitizePublicProfile(p, sanList.find((s) => s?.id === p.id), cfg, binding)),
    baseUrl: String(creds.baseUrl || '').trim(), apiKey: String(creds.apiKey || '').trim(), protocol: String(creds.protocol || inferProto(picked?.profile?.protocol, creds.baseUrl)),
    useProxy: creds.useProxy !== false, allowInsecureHttp: Boolean(creds.allowInsecureHttp), allowPrivateIp: Boolean(creds.allowPrivateIp), timeoutMs: Number(picked?.profile?.timeoutMs) || 25000, allApiKeys: uniqKeys(allKeys, creds.apiKey),
  };
}

export async function inspectSuggesterBackend(svc, cfg, readDiskFn = null) {
  const hasDisk = ['_profilesConfigDir', '_legacyConfigDir'].some((d) => fs.existsSync(path.join(svc[d], 'llm-profiles.json')));
  const checkUrl = (p) => validateOutboundProfileUrl(normUrl(p.baseUrl), { skipDnsLookup: true, allowInsecureHttp: Boolean(p.allowInsecureHttp), allowPrivateIp: Boolean(p.allowPrivateIp) })
    .then(() => ({ ...p, baseUrlError: '' }), (e) => ({ ...p, baseUrlError: e.message }));
  if (svc._explicitLlmProfiles || (!svc._explicitTranslator && hasDisk)) {
    const llmSvc = svc._ensureLlmProfilesService(createLlmProfilesService), store = llmSvc.loadStore(), list = (store?.profiles || []).filter(Boolean);
    if (list.length || svc._explicitLlmProfiles) {
      const binding = store?.bindings?.suggester || {};
      return resolveBackend('llm-profiles', list.filter((p) => p.enabled !== false), list.map((p) => p.apiKey), {
        cfg, llmSvc, binding, sanProfiles: llmSvc.getSanitizedState?.()?.profiles, preferredId: binding.profileId || '', resolveCreds: checkUrl,
      });
    }
  }
  const tr = await svc._resolveTranslator();
  if (tr?._resolveEffectiveCredentials) {
    try {
      const san = tr.getSanitizedConfig?.(), store = tr.loadStore?.() || {}, raw = (store?.profiles || []).filter(Boolean);
      return resolveBackend('translator', raw, raw.map((p) => p.apiKey), {
        cfg, tr, sanProfiles: san?.profiles, preferredId: store?.activeProfileId || '', resolveCreds: (p, m) => tr._resolveEffectiveCredentials({ profileId: p.id, model: m }),
      });
    } catch {}
  }
  const disk = typeof readDiskFn === 'function' ? readDiskFn(svc.configFile) : null;
  if (disk && (disk.profiles?.length || disk.baseUrl)) {
    const list = disk.profiles?.length ? disk.profiles : [{ ...disk, id: disk.activeProfileId || 'default' }];
    return resolveBackend('legacy-file', list, list.map((p) => p?.apiKey), { cfg, resolveCreds: checkUrl });
  }
  return resolveBackend('none');
}

async function sendSuggesterOutbound(svc, targetUrl, init, profile, opts = {}) {
  const timeoutMs = clampMs(opts.timeoutMs ?? profile?.timeoutMs ?? 25000, 25000), secrets = opts.secrets || [profile?.apiKey].filter(Boolean);
  const allowHttp = Boolean(profile?.allowInsecureHttp), allowPrivateIp = Boolean(profile?.allowPrivateIp), ctl = new AbortController(), ext = opts.signal || init?.signal || null;
  const onExt = () => ctl.abort(ext?.reason || mkErr('Aborted', { name: 'AbortError' }));
  if (ext) ext.aborted ? onExt() : ext.addEventListener('abort', onExt, { once: true });
  const timer = setTimeout(() => ctl.abort(mkErr(`Timeout ${timeoutMs}ms`, { name: 'TimeoutError' })), timeoutMs);
  timer.unref?.();
  const t0 = performance.now(), { _profilesConfigDir: configDir, _legacyConfigDir: legacyConfigDir, _dnsLookup: dnsLookup, _fetchImpl } = svc || {};
  const fetchFn = typeof _fetchImpl === 'function' ? _fetchImpl : null, blockRes = (code, error, errorCode = 'provider_error', extra = {}) => ({ ok: false, blocked: true, code, errorCode, error, latencyMs: 0, ...extra });
  let proxy = null;
  try {
    const cleanUrl = normUrl(targetUrl), insecure = checkRemoteInsecureHttp(cleanUrl, profile?.apiKey, init?.headers, allowHttp);
    if (insecure) return insecure;
    const host = hostOfUrl(cleanUrl), useProxy = profile?.useProxy !== false && !allowPrivateIp && !isLanModelEndpoint(cleanUrl, allowHttp), proxOpts = { configDir, legacyConfigDir, dnsLookup, signal: ctl.signal, maxResponseBytes: MAX_BYTES };
    proxy = !fetchFn && useProxy ? await resolveConfiguredProxy(cleanUrl, proxOpts) : null;
    if (proxy && (isExplicitLoopbackHost(host) || (net.isIP(host) && isPrivateOrReservedIp(host)))) return blockRes('ssrf_blocked', 'Blocked proxy target (SSRF)');
    const skipDns = Boolean(fetchFn && !dnsLookup), proxyMode = !useProxy ? 'direct' : await resolveConfiguredProxyMode(proxOpts);
    const safety = await validateOutboundProfileUrl(cleanUrl, { dnsLookup, skipDnsLookup: skipDns, allowUnresolvedForProxy: Boolean(proxy), proxyMode, allowInsecureHttp: allowHttp, allowPrivateIp }).catch((e) => { throw Object.assign(e, { _pre: true }); });
    const addrs = safety?.resolvedAddresses || [], pinList = proxy ? addrs.filter((ip) => !isClashFakeIp(ip)) : addrs, pin = pinList[0]?.trim()?.replace(/^\[|\]$/g, '') || '', fam = net.isIP(pin);
    if (!fetchFn && !proxy && !fam && !skipDns) return blockRes('ssrf_blocked', 'No validated IP', 'network_error');
    const reqInit = { ...init, redirect: 'error', signal: ctl.signal };
    const res = fetchFn ? await fetchFn(cleanUrl, reqInit)
      : proxy ? await requestModelsViaProxy(cleanUrl, reqInit, pin, { ...proxOpts, proxy, allowInsecureHttp: allowHttp, allowPrivateIp: false, unresolvedForProxy: true })
      : await pinnedDirectReq(cleanUrl, reqInit, pin, fam, { timeoutMs, signal: ctl.signal, maxResponseBytes: MAX_BYTES, pinnedAddresses: pinList });
    const latencyMs = Math.max(0, Math.round(performance.now() - t0));
    if (res.status >= 300 && res.status < 400) { try { await res.body?.cancel?.(); } catch {} return blockRes('ssrf_blocked', `Blocked redirect (${res.status})`, 'provider_error', { status: res.status, latencyMs }); }
    const text = await readBoundedText(res, res.ok ? MAX_BYTES : 16384);
    if (!res.ok) { const snip = redactAll(text, secrets, proxy).slice(0, 512).trim(); return { ok: false, status: res.status, latencyMs, rawText: text, errorCode: classifySuggesterError({ status: res.status }), error: snip ? `HTTP ${res.status}: ${snip}` : `HTTP ${res.status}` }; }
    return { ok: true, status: res.status, latencyMs, text, endpoint: redactAll(cleanUrl, secrets, proxy) };
  } catch (err) {
    const latencyMs = Math.max(0, Math.round(performance.now() - t0)), sigReason = ctl.signal.reason || err;
    const safeErr = redactAll(err?.cause?.message ? `${err.message} (${err.cause.message})` : (err?.message || String(err || 'Request failed')), secrets, proxy);
    const isTout = err?.name === 'TimeoutError' || err?.code === 'ETIMEDOUT' || sigReason?.name === 'TimeoutError' || /timed?\s*out/i.test(safeErr);
    const cancelled = Boolean(ext?.aborted && !isTout), isRedir = /redirect/i.test(safeErr);
    const code = err?._pre ? (err?.reason === 'http_requires_opt_in' ? 'invalid_url' : /blocked|SSRF|private|reserved|port|protocol|credentials/i.test(safeErr) ? 'ssrf_blocked' : 'network_unreachable')
      : isTout ? 'timeout' : isRedir ? 'ssrf_blocked' : err?.code === 'proxy_error' ? 'proxy_error' : 'network_unreachable';
    return { ok: false, ...(Boolean(err?._pre || isRedir) && { blocked: true }), ...(cancelled && { cancelled: true, reason: 'cancelled' }), ...(isTout && { reason: 'timeout' }), code, errorCode: classifySuggesterError({ error: err, timedOut: isTout, aborted: cancelled }), latencyMs, error: cancelled ? 'cancelled' : safeErr };
  } finally { clearTimeout(timer); if (ext) try { ext.removeEventListener('abort', onExt); } catch {} }
}

async function sendSuggesterChat(svc, params, profile, opts = {}) {
  const baseUrl = params?.baseUrl || profile?.baseUrl || '';
  const noThink = buildNoThinkingParams(params?.model, baseUrl);
  const mergedExtra = noThink || (params?.extraBody && typeof params.extraBody === 'object' && !Array.isArray(params.extraBody))
    ? { ...(noThink || {}), ...(params?.extraBody && typeof params.extraBody === 'object' && !Array.isArray(params.extraBody) ? params.extraBody : {}) }
    : null;
  const req = buildChatReq({ ...params, extraBody: mergedExtra });
  const extraKeys = mergedExtra ? Object.keys(mergedExtra) : [];
  const post = (body) => sendSuggesterOutbound(svc, req.url, { method: 'POST', headers: req.headers, body: JSON.stringify(body) }, profile, opts);
  let res = await post(req.body);
  if (!res.ok && (res.status === 400 || res.status === 422)) {
    const errText = res.rawText || res.error || '';
    const adapted = adaptBody(req.body, req.protocol, errText, extraKeys);
    if (adapted) {
      res = await post(adapted);
      if (res.ok) recordRejectedParams(baseUrl, params?.model, req.body, adapted, errText);
    }
  }
  return { res, protocol: req.protocol };
}

async function prepareTarget(svc, payload = {}) {
  const ai = await svc._inspectAiBackend(), pid = cleanProfileInput(payload?.copyKeyFromId || payload?.activeProfileId || payload?.profileId || ai.selectedProfileId || '');
  const deps = { fetchImpl: svc._fetchImpl, dnsLookup: svc._dnsLookup }, trOpts = { profileId: pid, baseUrl: payload?.baseUrl, apiKey: payload?.apiKey, protocol: payload?.protocol, ...(typeof payload?.allowInsecureHttp === 'boolean' && { allowInsecureHttp: payload.allowInsecureHttp }), ...(typeof payload?.allowPrivateIp === 'boolean' && { allowPrivateIp: payload.allowPrivateIp }) };
  let ctx;
  if (ai.source === 'translator' && ai.tr) {
    const creds = ai.tr._resolveEffectiveCredentials?.(trOpts) || ai;
    const allowHttp = typeof payload?.allowInsecureHttp === 'boolean' ? payload.allowInsecureHttp : Boolean(creds.allowInsecureHttp);
    const allowPrivate = typeof payload?.allowPrivateIp === 'boolean' ? payload.allowPrivateIp : Boolean(creds.allowPrivateIp);
    ctx = { ai, pid, trOpts, target: { ...creds, baseUrl: payload?.baseUrl ?? creds.baseUrl, apiKey: payload?.apiKey ?? creds.apiKey, allowInsecureHttp: allowHttp, allowPrivateIp: allowPrivate }, deps };
  } else {
    const llmSvc = ai.llmSvc || svc._ensureLlmProfilesService(createLlmProfilesService);
    const draft = ai.source === 'legacy-file' ? { baseUrl: ai.baseUrl, apiKey: ai.apiKey, protocol: ai.protocol, allowInsecureHttp: ai.allowInsecureHttp, allowPrivateIp: ai.allowPrivateIp, useProxy: ai.useProxy, ...payload } : { ...(pid && { profileId: pid }), ...payload };
    const resolved = llmSvc._resolveTestTarget(draft, llmSvc.loadStore());
    if (resolved.error) return { fail: { ok: false, code: resolved.code, errorCode: resolved.code === 'profile_not_found' ? 'no_profile' : 'provider_error', error: resolved.error, latencyMs: 0 } };
    ctx = { ai, llmSvc, draft, pid, trOpts, target: resolved.target, deps };
  }
  const insecure = checkRemoteInsecureHttp(ctx.target.baseUrl, ctx.target.apiKey, null, Boolean(ctx.target.allowInsecureHttp));
  return insecure ? { fail: insecure } : ctx;
}

export async function fetchSuggesterModels(svc, payload = {}) {
  const ctx = await prepareTarget(svc, payload);
  if (ctx.fail) return ctx.fail;
  const res = ctx.ai.tr?.fetchModels ? await ctx.ai.tr.fetchModels(ctx.trOpts) : await ctx.llmSvc.fetchModels(ctx.draft, ctx.deps);
  if (!res?.ok || !Array.isArray(res.models)) return res?.ok === false && !res.errorCode ? { ...res, errorCode: classifySuggesterError(res) } : res;
  const curated = curateChatModelList(res.models);
  return { ...res, models: curated, count: curated.length, rawCount: res.models.length };
}

export async function testSuggesterConnection(svc, payload = {}) {
  if (Array.isArray(payload?.profiles)) { const saved = await svc.saveWorkbenchConfig(payload); if (saved?.ok === false) return saved; }
  const ctx = await prepareTarget(svc, payload);
  if (ctx.fail) return ctx.fail;
  const model = cleanProfileInput(payload?.model || ctx.ai.model || '');
  if (ctx.ai.tr?.testConnection) return ctx.ai.tr.testConnection({ ...ctx.trOpts, model });
  if (!model) return ctx.llmSvc.testProfile(ctx.draft, ctx.deps);
  const secrets = uniqKeys(ctx.ai.allApiKeys || [], ctx.target.apiKey), { baseUrl, apiKey, protocol: proto } = ctx.target;
  const { res, protocol } = await sendSuggesterChat(svc, { baseUrl, apiKey, protocol: proto, model, messages: [{ role: 'user', content: 'Reply with OK.' }], temperature: 0.2, maxTokens: isReasoningModel(model) ? 512 : 64 }, ctx.target, { secrets });
  if (!res.ok) return fmtFail(res, { model, errorCode: res.errorCode });
  const base = { errorCode: 'provider_error', status: res.status, latencyMs: res.latencyMs, model };
  try {
    const reply = redactAll(extractAssistantResult(JSON.parse(res.text), protocol).text, secrets).trim().slice(0, 80);
    return reply ? { ok: true, status: res.status, latencyMs: res.latencyMs, protocol, model, profileId: ctx.pid, reply } : { ok: false, code: 'empty_reply', ...base, error: 'Model returned empty reply' };
  } catch { return { ok: false, code: 'invalid_response', ...base, error: 'Invalid JSON response' }; }
}

export async function requestSuggesterCompletion(svc, ai, { systemPrompt = '', chatMessages, temp, lowEffort, signal, secretKeys }) {
  const { baseUrl, apiKey, protocol: proto, model, useProxy, timeoutMs, tr } = ai;
  const insecure = checkRemoteInsecureHttp(baseUrl, apiKey, null, Boolean(ai.allowInsecureHttp));
  if (insecure) return insecure;
  const noThink = buildNoThinkingParams(model, baseUrl);
  const rawExtra = noThink || (lowEffort && typeof lowEffort === 'object' && !Array.isArray(lowEffort))
    ? stripRejectedParams({ ...(noThink || {}), ...(lowEffort && typeof lowEffort === 'object' && !Array.isArray(lowEffort) ? lowEffort : {}) }, baseUrl, model)
    : null;
  const extraBody = rawExtra && Object.keys(rawExtra).length ? rawExtra : null;
  const reqArgs = { baseUrl, apiKey, protocol: proto, model, systemPrompt, messages: chatMessages, temperature: temp, maxTokens: 512, extraBody };
  const mapFail = (res, fb) => ({ ok: false, cancelled: res.cancelled, ...(res.blocked && { blocked: true, code: res.code }), errorCode: res.errorCode || classifySuggesterError(res), reason: res.reason, error: redactAll(res.error || fb, secretKeys) });
  if (tr?.requestChatCompletion) {
    const trMessages = systemPrompt ? [{ role: 'system', content: systemPrompt }, ...(Array.isArray(chatMessages) ? chatMessages : [])] : chatMessages;
    const comp = await tr.requestChatCompletion({ ...reqArgs, messages: trMessages, signal, timeoutMs: 0, maxResponseBytes: MAX_BYTES, proxyOverride: useProxy === false ? { proxyMode: 'direct' } : null, ...(ai.allowInsecureHttp === true && { allowInsecureHttp: true }), ...(ai.allowPrivateIp === true && { allowPrivateIp: true }) });
    return comp.ok ? { ok: true, text: comp.text || '' } : mapFail(comp, `HTTP ${comp.status || 0}`);
  }
  const hostSvc = tr?._request ? { ...svc, _fetchImpl: tr._request.bind(tr) } : svc;
  const { res, protocol } = await sendSuggesterChat(hostSvc, reqArgs, { ...ai, allowInsecureHttp: Boolean(ai.allowInsecureHttp), allowPrivateIp: Boolean(ai.allowPrivateIp) }, { secrets: secretKeys, signal, timeoutMs });
  if (!res.ok) return mapFail(res, 'Suggestion request failed');
  try { return { ok: true, text: extractAssistantResult(JSON.parse(res.text), protocol).text || '' }; } catch { return { ok: false, errorCode: 'provider_error', error: 'Invalid JSON response' }; }
}
