// Ch31 (Gemini Pet) daemon-side CrossPet character.json RPC + loopback 127.0.0.1 HTTP animated-WebP server (Tier 2)
// Serves lightweight (~100 KB) native animated WebP files over local HTTP with zero Canvas decoding or CDP bloat.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { DEFAULT_ROOT_DIR, SPRITE_PET_MAX_PAYLOAD_BYTES } from './constants.mjs';
import { formatJsonArgForEval } from './fs-atomic.mjs';
import { createLlmProfilesService } from './llm-profiles-service.mjs';
import { callSubagentLlmTurn } from './subagent-llm-client.mjs';
import { getDlcRootDir } from '../dlc/dlc-manager.mjs';
import fsSafe from '../utils/fs-safe.cjs';

const DEFAULT_PET_SYSTEM_PROMPT = '你是桌面猫耳娘宠物 Gemini，性格俏皮可爱、回复简短自然（1-2句话，不超过60字），偶尔带“喵～”。';
const DEFAULT_HAKIMI_SYSTEM_PROMPT = '你是桌面猫猫宠物哈基米（Hakimi），性格灵动俏皮又有点傲娇，回复简短自然（1-2句话，不超过60字），偶尔带“喵呜～”。';

const HAKIMI_DEFAULT_LINES = Object.freeze({
  idle: Object.freeze(['喵呜～在看着你写代码哦', '（耳朵抖了抖）', '今天也要顺顺利利喵～']),
  click_happy: Object.freeze(['呼噜噜～好舒服喵！', '再摸一下也可以啦～', '心情值 +10 喵！']),
  click_shy: Object.freeze(['呜…别突然戳脸颊啦！', '才、才没有害羞呢喵…']),
  click_tickle: Object.freeze(['哈哈哈哈痒死了喵！', '别挠肚皮啦～']),
  click_tsundere: Object.freeze(['哼，别晃来晃去的喵！', '下次轻一点哦！']),
  click_wave: Object.freeze(['哈喽主人～喵呜！', '随时待命喵～']),
  drag: Object.freeze(['哇哇哇拎起后颈皮啦！', '带我去哪儿喵？']),
  eat_token: Object.freeze(['啊呜！Token 真好吃喵～', '能量补给完毕！']),
  move_step: Object.freeze(['巡逻一圈喵～', '溜达溜达～']),
  move_run: Object.freeze(['冲刺喵！', '哒哒哒～']),
  move_crab: Object.freeze(['螃蟹横走模式启动！']),
  work_think: Object.freeze(['让我想想喵…', '大脑高速运转中～']),
  work_tool: Object.freeze(['调用工具干活中喵！', '敲敲打打～']),
  work_wait: Object.freeze(['等待结果中…']),
  work_success: Object.freeze(['搞定啦！太棒了喵～', '任务达成 ✨']),
  work_result: Object.freeze(['结果出炉啦喵～']),
  work_error: Object.freeze(['呜哇好像报错了，快看看喵！']),
  sleep: Object.freeze(['呼…zzZ', '小憩一会儿喵…']),
  drowsy: Object.freeze(['有点犯困了喵…']),
});

const LOOPBACK_HOST = '127.0.0.1';
const LOOPBACK_HOST_HEADER_RE = /^(?:127\.0\.0\.1|localhost|\[::1\])(?::\d{1,5})?$/i;
const SAFE_WEBP_FILE_RE = /^[a-z0-9_-]{1,64}\.webp$/i;
const SAFE_HAKIMI_ASSET_RE = /^(?:sheets\/[a-z0-9_-]{1,64}\.(?:webp|png)|sounds\/[a-z0-9_-]{1,64}\.wav)$/i;
const MAX_MANIFEST_BYTES = 256 * 1024;
const MAX_ASSET_BYTES = 4 * 1024 * 1024;

let sharedServer = null;
let sharedServerPort = 0;
let sharedServerToken = '';
let sharedPetDir = '';
let sharedServerPromise = null;

function isWithin(root, target) {
  const rel = path.relative(root, target);
  return rel === '' || (rel !== '..' && !rel.startsWith(`..${path.sep}`) && !path.isAbsolute(rel));
}

function isCrossPetGeminiDir(dirPath) {
  if (!dirPath || typeof dirPath !== 'string') return false;
  try {
    const stat = fs.lstatSync(dirPath);
    if (!stat.isDirectory() || stat.isSymbolicLink()) return false;
    const cStat = fs.lstatSync(path.join(dirPath, 'character.json'));
    const iStat = fs.lstatSync(path.join(dirPath, 'idle.webp'));
    return cStat.isFile() && !cStat.isSymbolicLink() && iStat.isFile() && !iStat.isSymbolicLink();
  } catch {
    return false;
  }
}

export function resolveSpritePetDir({ rootDir = DEFAULT_ROOT_DIR, customDir = '' } = {}) {
  const candidates = [];
  const rawCustom = typeof customDir === 'string' ? customDir.trim() : '';
  if (rawCustom && rawCustom.length <= 260 && !/[\0\r\n]/.test(rawCustom)) {
    const resolved = path.resolve(rawCustom);
    candidates.push(
      { dir: resolved, sourceKind: 'custom' },
      { dir: path.join(resolved, 'gemini'), sourceKind: 'custom' },
      { dir: path.join(resolved, 'characters', 'gemini'), sourceKind: 'custom' },
    );
  }
  const base = path.resolve(rootDir || DEFAULT_ROOT_DIR);
  candidates.push({ dir: path.join(base, 'assets', 'pets', 'gemini'), sourceKind: 'bundled' });
  for (const cand of candidates) {
    if (isCrossPetGeminiDir(cand.dir)) return cand;
  }
  return null;
}

function isHakimiDlcDir(dirPath) {
  if (!dirPath || typeof dirPath !== 'string') return false;
  try {
    const stat = fs.lstatSync(dirPath);
    if (!stat.isDirectory() || stat.isSymbolicLink()) return false;
    const mStat = fs.lstatSync(path.join(dirPath, 'sheets', 'manifest.json'));
    const rStat = fs.lstatSync(path.join(dirPath, 'sheets', 'rest.png'));
    return mStat.isFile() && !mStat.isSymbolicLink() && rStat.isFile() && !rStat.isSymbolicLink();
  } catch {
    return false;
  }
}

export function resolveHakimiPetDir({ rootDir = DEFAULT_ROOT_DIR, dlcDir = '', customDir = '', packId = 'pet-hakimi' } = {}) {
  const safePackId = packId === 'pet-hakimi-hd' ? 'pet-hakimi-hd' : 'pet-hakimi';
  const candidates = [];
  if (typeof dlcDir === 'string' && dlcDir.trim()) {
    candidates.push({ dir: path.join(path.resolve(dlcDir.trim()), safePackId), sourceKind: 'dlc' });
  }
  const defaultDlcRoot = getDlcRootDir({ homeDir: os.homedir() });
  candidates.push({ dir: path.join(defaultDlcRoot, safePackId), sourceKind: 'dlc' });
  if (rootDir) {
    const baseDlcRoot = getDlcRootDir({ baseDir: rootDir });
    if (baseDlcRoot !== defaultDlcRoot) {
      candidates.push({ dir: path.join(baseDlcRoot, safePackId), sourceKind: 'dlc' });
    }
  }
  const rawCustom = typeof customDir === 'string' ? customDir.trim() : '';
  if (rawCustom && rawCustom.length <= 260 && !/[\0\r\n]/.test(rawCustom)) {
    const resolved = path.resolve(rawCustom);
    candidates.push({ dir: resolved, sourceKind: 'custom' });
  }
  for (const cand of candidates) {
    if (isHakimiDlcDir(cand.dir)) return cand;
  }
  return null;
}

export function normalizeSpritePetAssetPath(raw) {
  if (typeof raw !== 'string' || !raw || raw.length > 96) return '';
  if (SAFE_WEBP_FILE_RE.test(raw) || SAFE_HAKIMI_ASSET_RE.test(raw)) return raw;
  return '';
}

function assetContentType(fileName) {
  const low = String(fileName || '').toLowerCase();
  if (low.endsWith('.png')) return 'image/png';
  if (low.endsWith('.wav')) return 'audio/wav';
  return 'image/webp';
}

function resolveContainedRegularFile(rootDir, fileName, maxBytes) {
  const root = path.resolve(rootDir);
  const rootStat = fs.lstatSync(root);
  if (!rootStat.isDirectory() || rootStat.isSymbolicLink()) throw new Error('unsafe_root');
  const relParts = String(fileName).split('/');
  const full = path.join(root, ...relParts);
  const st = fs.lstatSync(full);
  if (st.isSymbolicLink()) throw new Error('asset_symlink');
  if (!st.isFile() || st.nlink > 1) throw new Error('asset_file_invalid');
  if (st.size > maxBytes) throw new Error('asset_too_large');
  const realRoot = fs.realpathSync(root);
  const realFile = fs.realpathSync(full);
  if (!isWithin(realRoot, realFile) || realRoot === realFile) throw new Error('asset_path_escape');
  return { realFile, size: st.size };
}

function timingSafeTokenEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
  } catch {
    return false;
  }
}

export async function ensureSpritePetAssetServer(petDir) {
  if (petDir) sharedPetDir = petDir;
  if (sharedServer && sharedServerPort > 0 && sharedServerToken) {
    return { assetBaseUrl: `http://${LOOPBACK_HOST}:${sharedServerPort}/sprite-pet/asset`, token: sharedServerToken };
  }
  if (sharedServerPromise) return sharedServerPromise;

  sharedServerPromise = new Promise((resolve, reject) => {
    const token = crypto.randomBytes(24).toString('hex');
    const server = http.createServer((req, res) => {
      const hostHeader = String(req.headers?.host || '');
      if (!LOOPBACK_HOST_HEADER_RE.test(hostHeader)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('forbidden_host');
        return;
      }
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('method_not_allowed');
        return;
      }
      let urlObj;
      try {
        urlObj = new URL(req.url || '/', `http://${LOOPBACK_HOST}`);
      } catch {
        res.writeHead(400);
        res.end('bad_request');
        return;
      }
      if (urlObj.pathname !== '/sprite-pet/asset') {
        res.writeHead(404);
        res.end('not_found');
        return;
      }
      const reqToken = urlObj.searchParams.get('token') || '';
      if (!timingSafeTokenEqual(reqToken, token)) {
        res.writeHead(403);
        res.end('invalid_token');
        return;
      }
      const fileName = normalizeSpritePetAssetPath(urlObj.searchParams.get('path') || '');
      if (!fileName || !sharedPetDir) {
        res.writeHead(400);
        res.end('invalid_asset_path');
        return;
      }
      let resolved;
      try {
        resolved = resolveContainedRegularFile(sharedPetDir, fileName, MAX_ASSET_BYTES);
      } catch {
        res.writeHead(404);
        res.end('asset_unavailable');
        return;
      }
      res.writeHead(200, {
        'Content-Type': assetContentType(fileName),
        'Content-Length': String(resolved.size),
        'Cache-Control': 'private, max-age=3600',
        'Access-Control-Allow-Origin': '*',
        'X-Content-Type-Options': 'nosniff',
      });
      if (req.method === 'HEAD') {
        res.end();
        return;
      }
      const stream = fs.createReadStream(resolved.realFile);
      stream.on('error', () => {
        if (!res.headersSent) res.writeHead(500);
        res.end();
      });
      stream.pipe(res);
    });

    server.on('error', (err) => {
      sharedServerPromise = null;
      reject(err);
    });
    server.listen(0, LOOPBACK_HOST, () => {
      const addr = server.address();
      sharedServer = server;
      sharedServerPort = typeof addr === 'object' && addr ? addr.port : 0;
      sharedServerToken = token;
      sharedServerPromise = null;
      try { server.unref(); } catch {}
      resolve({ assetBaseUrl: `http://${LOOPBACK_HOST}:${sharedServerPort}/sprite-pet/asset`, token });
    });
  });

  return sharedServerPromise;
}

export function stopSpritePetAssetServer() {
  const srv = sharedServer;
  sharedServer = null;
  sharedServerPort = 0;
  sharedServerToken = '';
  sharedServerPromise = null;
  if (srv) {
    try { srv.close(); } catch {}
  }
}

export function readSpritePetManifest({ rootDir = DEFAULT_ROOT_DIR, customDir = '', petId = 'gemini', dlcDir = '' } = {}) {
  const wantedPet = petId === 'hakimi-hd' ? 'hakimi-hd' : (petId === 'hakimi' ? 'hakimi' : 'gemini');
  if (wantedPet === 'hakimi' || wantedPet === 'hakimi-hd') {
    const packId = wantedPet === 'hakimi-hd' ? 'pet-hakimi-hd' : 'pet-hakimi';
    const found = resolveHakimiPetDir({ rootDir, dlcDir, customDir, packId });
    if (!found) return { ok: false, error: 'hakimi_dlc_not_installed' };
    try {
      const { realFile } = resolveContainedRegularFile(found.dir, 'sheets/manifest.json', MAX_MANIFEST_BYTES);
      const rawBuf = fsSafe.readBoundedRegularFileSync(realFile, MAX_MANIFEST_BYTES);
      const sheetManifest = JSON.parse(rawBuf.toString('utf8'));
      const clips = sheetManifest?.clips && typeof sheetManifest.clips === 'object' ? sheetManifest.clips : {};
      const states = Object.keys(clips);
      return {
        ok: true,
        petId: wantedPet,
        renderMode: 'sheet',
        petDir: found.dir,
        sourceKind: found.sourceKind,
        character: {
          name: typeof sheetManifest.name === 'string' ? sheetManifest.name : 'Hakimi',
          accent: typeof sheetManifest.accent === 'string' ? sheetManifest.accent : '#a6baff',
          greeting: '喵呜～哈基米上线！',
          lines: HAKIMI_DEFAULT_LINES,
        },
        sheetManifest: {
          cols: Number(sheetManifest.cols) || 8,
          rows: Number(sheetManifest.rows) || 6,
          framesPerSheet: Number(sheetManifest.framesPerSheet) || 48,
          frames: Number(sheetManifest.frames) || 96,
          frameW: Number(sheetManifest.frameW) || (wantedPet === 'hakimi-hd' ? 600 : 360),
          frameH: Number(sheetManifest.frameH) || (wantedPet === 'hakimi-hd' ? 400 : 240),
          aspect: Number(sheetManifest.aspect) || 1.5,
          restFile: typeof sheetManifest.restFile === 'string' ? sheetManifest.restFile : 'rest.png',
          drowsyFile: typeof sheetManifest.drowsyFile === 'string' ? sheetManifest.drowsyFile : 'drowsy.png',
          sleepFile: typeof sheetManifest.sleepFile === 'string' ? sheetManifest.sleepFile : 'sleep.png',
          sounds: Array.isArray(sheetManifest.sounds) ? sheetManifest.sounds : [],
          clips,
        },
        states,
      };
    } catch (err) {
      return { ok: false, error: err?.message === 'asset_too_large' ? 'manifest_too_large' : 'manifest_read_failed' };
    }
  }
  const found = resolveSpritePetDir({ rootDir, customDir });
  if (!found) return { ok: false, error: 'pet_assets_not_found' };
  try {
    const { realFile } = resolveContainedRegularFile(found.dir, 'character.json', MAX_MANIFEST_BYTES);
    const charBuf = fsSafe.readBoundedRegularFileSync(realFile, MAX_MANIFEST_BYTES);
    const character = JSON.parse(charBuf.toString('utf8'));
    const states = [];
    for (const ent of fs.readdirSync(found.dir, { withFileTypes: true })) {
      if (ent.isFile() && SAFE_WEBP_FILE_RE.test(ent.name)) {
        states.push(ent.name.slice(0, -5));
      }
    }
    return {
      ok: true,
      petId: 'gemini',
      renderMode: 'webp',
      petDir: found.dir,
      sourceKind: found.sourceKind,
      character: {
        name: typeof character.name === 'string' ? character.name : 'Gemini',
        accent: typeof character.accent === 'string' ? character.accent : '#7b5cd6',
        greeting: typeof character.greeting === 'string' ? character.greeting : '喵～Gemini 上线！',
        lines: character.lines && typeof character.lines === 'object' ? character.lines : {},
      },
      states,
    };
  } catch (err) {
    return { ok: false, error: err?.message === 'asset_too_large' ? 'manifest_too_large' : 'manifest_read_failed' };
  }
}

export async function handleSpritePetRpcBinding(rpc, entry, payload, executionContextId, helpers) {
  const { isTrustedHostContext, sendFireAndForgetEval } = helpers;
  if (!isTrustedHostContext(entry, executionContextId, null, { requireTrackedFrames: false })) return;
  if (typeof payload !== 'string' || payload.length > SPRITE_PET_MAX_PAYLOAD_BYTES) return;
  let parsed;
  try { parsed = JSON.parse(payload); } catch { return; }
  if (!parsed || typeof parsed !== 'object') return;
  const reqId = Number.isSafeInteger(parsed.reqId) ? parsed.reqId : null;
  if (reqId === null) return;
  const reply = async (res) => {
    if (!entry?.session?.closed) {
      await sendFireAndForgetEval(
        entry.session,
        `window.__agPrismSpritePetResolve?.(${reqId | 0},${formatJsonArgForEval(res)})`,
        executionContextId,
        4000,
      );
    }
    return res;
  };
  const cfg = rpc?.getCdp?.()?.readConfig?.() || {};
  const rootDir = rpc?.channelOrchestrator?.rootDir || DEFAULT_ROOT_DIR;
  const customDir = typeof cfg.spritePetDir === 'string' ? cfg.spritePetDir : '';
  const petId = (parsed.petId === 'hakimi' || parsed.petId === 'hakimi-hd' || parsed.petId === 'gemini')
    ? parsed.petId
    : (cfg.spritePet === 'hakimi-hd' ? 'hakimi-hd' : (cfg.spritePet === 'hakimi' ? 'hakimi' : 'gemini'));
  const action = typeof parsed.action === 'string' ? parsed.action : '';
  if (action === 'get-manifest') {
    const res = readSpritePetManifest({ rootDir, customDir, petId });
    if (!res.ok) return await reply(res);
    try {
      const srv = await ensureSpritePetAssetServer(res.petDir);
      const { petDir: _dropDir, ...safeRes } = res;
      return await reply({ ...safeRes, assetBaseUrl: srv.assetBaseUrl, token: srv.token });
    } catch {
      return await reply({ ok: false, error: 'asset_server_failed' });
    }
  }
  if (action === 'status') {
    const res = readSpritePetManifest({ rootDir, customDir, petId });
    return await reply(
      res.ok
        ? { ok: true, available: true, petId: res.petId, sourceKind: res.sourceKind, stateCount: Array.isArray(res.states) ? res.states.length : 0 }
        : { ok: true, available: false, petId, error: res.error },
    );
  }
  if (action === 'chat') {
    const hiddenTabs = String(cfg.hiddenDockTabs || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (cfg.features?.ai === false || hiddenTabs.includes('ai')) {
      return await reply({ ok: false, error: 'ai_module_disabled' });
    }
    if (!(cfg.spritePetAi === 'on' || cfg.spritePetAi === true)) {
      return await reply({ ok: false, error: 'pet_ai_disabled' });
    }
    const proactive = parsed.proactive === true;
    const localTime = typeof parsed.localTime === 'string' ? parsed.localTime.slice(0, 16) : '';
    const userMsg = proactive
      ? `现在是 ${localTime || '当前时间'}，请你主动跟主人打个招呼或关心一下（比如问写代码累不累、提醒喝水/伸懒腰、或者说句俏皮话），简短自然、不要重复之前说过的话。`
      : (typeof parsed.message === 'string' ? parsed.message.trim().slice(0, 600) : '');
    if (!userMsg) return await reply({ ok: false, error: 'empty_message' });
    const configDir = rpc?.channelOrchestrator?.rootDir || DEFAULT_ROOT_DIR;
    const svc = rpc?.channelOrchestrator?.services?.llmProfilesService || createLlmProfilesService({ configDir });
    const store = typeof svc.loadStore === 'function' ? svc.loadStore() : null;
    const profiles = Array.isArray(store?.profiles) ? store.profiles.filter((p) => p && p.enabled !== false && p.baseUrl) : [];
    if (profiles.length === 0) {
      return await reply({ ok: false, error: 'no_llm_profile' });
    }
    const wantId = typeof cfg.spritePetAiProfile === 'string' ? cfg.spritePetAiProfile.trim() : '';
    const profile = (wantId && profiles.find((p) => p.id === wantId)) || profiles[0];
    const model = (typeof cfg.spritePetAiModel === 'string' && cfg.spritePetAiModel.trim()) || profile.defaultModel || '';
    if (!model) return await reply({ ok: false, error: 'no_llm_model' });
    const history = [];
    if (Array.isArray(parsed.history)) {
      for (const item of parsed.history.slice(-6)) {
        if (!item || typeof item.content !== 'string') continue;
        const role = item.role === 'assistant' ? 'assistant' : 'user';
        const content = item.content.trim().slice(0, 500);
        if (content) history.push({ role, content });
      }
    }
    history.push({ role: 'user', content: userMsg });
    const defaultPrompt = (petId === 'hakimi' || petId === 'hakimi-hd') ? DEFAULT_HAKIMI_SYSTEM_PROMPT : DEFAULT_PET_SYSTEM_PROMPT;
    const systemPrompt = (typeof cfg.spritePetAiPrompt === 'string' && cfg.spritePetAiPrompt.trim()) || defaultPrompt;
    try {
      const turn = await callSubagentLlmTurn({
        profile,
        model,
        systemPrompt,
        messages: history,
        maxTokens: 256,
        timeoutMs: 30000,
        configDir,
      });
      const replyText = String(turn?.text || '').trim().slice(0, 400);
      if (!replyText) return await reply({ ok: false, error: 'empty_reply' });
      return await reply({ ok: true, reply: replyText, model });
    } catch (err) {
      return await reply({ ok: false, error: String(err?.message || 'llm_request_failed').slice(0, 160) });
    }
  }
  return await reply({ ok: false, error: 'unsupported_action' });
}
