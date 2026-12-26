// Official Model Pricing & FX Auto-Fetcher + Per-Request Transcript Event Reader (L3 daemon)
// Inspired by agy-powertools/lib/pricing.mjs: zero npm dependencies, bounded reads, atomic JSON cache.
import fs from 'node:fs';
import { createReadStream } from 'node:fs';
import { StringDecoder } from 'node:string_decoder';
import path from 'node:path';
import { writeFileAtomicSync } from './fs-atomic.mjs';
import { resolveLocalTranscriptPath } from './telemetry-rollup-helpers.mjs';
import { createProxyFetch } from '../../sidecars/daemon/proxy-fetch.mjs';
import { platformPaths } from '../../vendor/pulse-dashboard/compat/platform.mjs';

export const OFFICIAL_PRICING_SOURCE = 'https://aistudio.google.com/docs/pricing';
export const PARTNER_PRICING_SOURCE = 'https://cloud.google.com/model-garden/partner-models/pricing';
const FX_SOURCES = Object.freeze([
  'https://open.er-api.com/v6/latest/USD',
  'https://api.frankfurter.app/latest?from=USD&to=CNY',
]);
const PRICING_CACHE_FILE = 'stats-pricing-cache.json';
const FX_CACHE_FILE = 'stats-fx-cache.json';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const BASELINE_VERIFIED_AT = '2026-12-19';
const MAX_TRANSCRIPT_BYTES = 24 * 1024 * 1024;
const MAX_TRANSCRIPT_LINE_BYTES = 2 * 1024 * 1024;

// Official Standard API prices (USD / 1M tokens) synced with Google AI Studio & Vertex Partner docs
export const OFFICIAL_PRICING_BASELINE = Object.freeze([
  { model: 'gemini-neon', input: 3.0, cacheRead: 0.15, cacheWrite: 0.375, output: 15.0, source: OFFICIAL_PRICING_SOURCE, verifiedAt: BASELINE_VERIFIED_AT },
  { model: 'gemini-carbon', input: 2.0, cacheRead: 0.1, cacheWrite: 0.25, output: 10.0, until: '2026-12-01', next: { input: 4.0, cacheRead: 0.2, cacheWrite: 0.5, output: 20.0 }, source: OFFICIAL_PRICING_SOURCE, verifiedAt: BASELINE_VERIFIED_AT },
  { model: 'gemini-argon', input: 2.0, cacheRead: 0.1, cacheWrite: 0.25, output: 10.0, until: '2026-12-01', next: { input: 4.0, cacheRead: 0.2, cacheWrite: 0.5, output: 20.0 }, source: OFFICIAL_PRICING_SOURCE, verifiedAt: BASELINE_VERIFIED_AT },
  { model: 'gemini-hydrogen', input: 1.5, cacheRead: 0.075, cacheWrite: 0.1875, output: 7.5, source: OFFICIAL_PRICING_SOURCE, verifiedAt: BASELINE_VERIFIED_AT },
  { model: 'gemini-helium', input: 1.5, cacheRead: 0.075, cacheWrite: 0.1875, output: 7.5, source: OFFICIAL_PRICING_SOURCE, verifiedAt: BASELINE_VERIFIED_AT },
  { model: 'claude-opus-5-5', input: 4.0, cacheRead: 0.2, cacheWrite: 5.0, output: 20.0, source: PARTNER_PRICING_SOURCE, verifiedAt: BASELINE_VERIFIED_AT },
  { model: 'claude-sonnet-5-5', input: 2.0, cacheRead: 0.1, cacheWrite: 2.5, output: 10.0, source: PARTNER_PRICING_SOURCE, verifiedAt: BASELINE_VERIFIED_AT },
]);

const num = (v, fb = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fb;
};

export function canonicalModelKey(label) {
  return String(label || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .replace(/\[[^\]]*\]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/(claude-(?:opus|sonnet|haiku)-\d+)\.(\d+)/, '$1-$2')
    .replace(/^gemini-4-(?=[a-z])/, 'gemini-');
}

function stripStoragePrices(text) {
  return String(text || '').replace(/\$[\d.]+\s*\/\s*[\d,]+\s*tokens\s+per\s+hour\s*\(storage price\)(?:\s+(?:through|starting)\s+[A-Z][a-z]+\s+\d{1,2},\s+\d{4}\.?)?/gi, ' ');
}

function cleanPricingCell(html) {
  return String(html || '')
    .replace(/<\/?[a-z][^>]*>/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseDollars(text) {
  return stripStoragePrices(text).match(/\$([\d.]+)/g)?.map((s) => Number(s.slice(1))) || [];
}

export function parseOfficialPricingMarkdown(markdown, date = new Date().toISOString().slice(0, 10)) {
  const rates = [];
  for (const section of String(markdown || '').split(/^## /m).slice(1)) {
    const idMatch = section.match(/id="(gemini-[^"]+)"/i) || section.match(/^[^\n]*\{#(gemini-[^}\s]+)\}/i);
    const id = idMatch?.[1];
    if (!id || /image|live|tts|embedding|robotics|transcribe|omni|nano-banana|decision/i.test(id)) continue;
    let inputChunk = '', outputChunk = '', cacheChunk = '', futureSource = '';
    const legacyStd = section.split(/tab title="Standard"/)[1]?.split(/\{% \/tab %\}/)[0];
    if (legacyStd) {
      const chunk = (label) => legacyStd.split(new RegExp(`\\* ${label}[^\\n]*\\n`, 'i'))[1]?.split(/\n\s*---/)[0] || '';
      inputChunk = chunk('Input price');
      outputChunk = chunk('Output price');
      cacheChunk = chunk('Context caching price');
      futureSource = inputChunk || legacyStd;
    } else {
      const stdStart = section.search(/^Standard\s*$/m);
      if (stdStart < 0) continue;
      const stdBlock = section.slice(stdStart).split(/^(?:Batch|Flex|Priority)\s*$/m)[0];
      const table = stdBlock.match(/<table[\s\S]*?<\/table>/i)?.[0];
      if (!table) continue;
      const rows = [...table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)].map((m) =>
        [...m[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/gi)].map((c) => cleanPricingCell(c[1]))
      );
      const pick = (re) => rows.find((row) => row.length >= 2 && re.test(row[0]))?.at(-1) || '';
      inputChunk = pick(/^Input price/i);
      outputChunk = pick(/^Output price/i);
      cacheChunk = pick(/^Context caching price/i);
      futureSource = stripStoragePrices(inputChunk);
    }
    const input = parseDollars(inputChunk);
    const output = parseDollars(outputChunk);
    const cache = parseDollars(cacheChunk);
    if (!input.length || !output.length || !cache.length) continue;
    const entry = {
      model: canonicalModelKey(id),
      input: input[0],
      cacheRead: cache[0],
      cacheWrite: Number((input[0] * 1.25).toFixed(4)),
      output: output[0],
      source: OFFICIAL_PRICING_SOURCE,
      verifiedAt: date,
    };
    const future = futureSource.match(/starting ([A-Z][a-z]+ \d{1,2}, \d{4})/i);
    if (future && input[1] != null && output[1] != null && cache[1] != null) {
      const parsedUntil = new Date(`${future[1]} 00:00:00 UTC`);
      if (Number.isFinite(parsedUntil.getTime())) {
        entry.until = parsedUntil.toISOString().slice(0, 10);
        entry.next = {
          input: input[1],
          cacheRead: cache[1],
          cacheWrite: Number((input[1] * 1.25).toFixed(4)),
          output: output[1],
        };
      }
    }
    if ([input, output, cache].some((vals) => vals.length > (entry.until ? 2 : 1))) continue;
    rates.push(entry);
  }
  return rates;
}

export function parsePartnerPricingHtml(html, date = new Date().toISOString().slice(0, 10)) {
  if (typeof html !== 'string' || !html) return [];
  const matches = [];
  const re = />\s*(?:Claude\s+)?(Opus|Sonnet|Haiku)\s+(\d+(?:\.\d+)?)\s*</gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    matches.push({ family: m[1].toLowerCase(), version: m[2].replace(/\./g, '-'), index: m.index });
  }
  const seen = new Set();
  const rates = [];
  for (let i = 0; i < matches.length; i += 1) {
    const cur = matches[i];
    const id = `claude-${cur.family}-${cur.version}`;
    if (seen.has(id)) continue;
    const end = Math.min(i + 1 < matches.length ? matches[i + 1].index : html.length, cur.index + 6500);
    const text = html.slice(cur.index, end).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const input = Number(text.match(/\bInput\s*\$([\d.]+)/i)?.[1]);
    const output = Number(text.match(/\bOutput\s*\$([\d.]+)/i)?.[1]);
    const cacheRead = Number(text.match(/\bCache\s+(?:Hit|Read)\s*\$([\d.]+)/i)?.[1]);
    const cacheWrite = Number(text.match(/\b5m\s+Cache\s+Write\s*\$([\d.]+)/i)?.[1]);
    if ([input, output, cacheRead].every(Number.isFinite)) {
      seen.add(id);
      rates.push({
        model: id,
        input,
        cacheRead,
        cacheWrite: Number.isFinite(cacheWrite) ? cacheWrite : Number((input * 1.25).toFixed(4)),
        output,
        source: PARTNER_PRICING_SOURCE,
        verifiedAt: date,
      });
    }
  }
  return rates;
}

export function resolveScheduledRate(rate, date = new Date().toISOString().slice(0, 10)) {
  if (!rate) return null;
  if (rate.until && rate.next && date >= rate.until) {
    return { ...rate, ...rate.next };
  }
  return rate;
}

export function matchOfficialRate(modelLabel, rates, date = new Date().toISOString().slice(0, 10)) {
  if (!modelLabel || !Array.isArray(rates) || !rates.length) return null;
  const raw = String(modelLabel).trim();
  let key = canonicalModelKey(raw);
  if (/orchestrator/i.test(raw)) {
    if (/helium/i.test(raw)) key = 'gemini-helium';
    else if (/hydrogen/i.test(raw)) key = 'gemini-hydrogen';
    else if (/neon/i.test(raw)) key = 'gemini-neon';
    else if (/argon/i.test(raw)) key = 'gemini-argon';
    else if (/carbon/i.test(raw)) key = 'gemini-carbon';
    else key = 'gemini-carbon';
  }
  let hit = rates.find((r) => canonicalModelKey(r.model) === key);
  if (!hit) {
    for (const r of rates) {
      const rk = canonicalModelKey(r.model);
      if (key.startsWith(`${rk}-`) && (!hit || rk.length > canonicalModelKey(hit.model).length)) {
        hit = r;
      }
    }
  }
  return hit ? resolveScheduledRate(hit, date) : null;
}

function resolveDir(dataDir = '') {
  return (typeof dataDir === 'string' && dataDir.trim()) || platformPaths().data;
}

function mergeWithBaseline(liveRates = []) {
  const seen = new Set(liveRates.map((r) => canonicalModelKey(r.model)));
  return [...liveRates, ...OFFICIAL_PRICING_BASELINE.filter((r) => !seen.has(canonicalModelKey(r.model)))];
}

export function loadCachedOfficialPricing(dataDir = '') {
  const file = path.join(resolveDir(dataDir), PRICING_CACHE_FILE);
  try {
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (Array.isArray(parsed?.rates) && parsed.rates.length > 0) {
        return {
          rates: mergeWithBaseline(parsed.rates),
          status: parsed.status === 'live' ? 'live' : 'snapshot',
          checkedAt: typeof parsed.checkedAt === 'string' ? parsed.checkedAt : BASELINE_VERIFIED_AT,
          source: typeof parsed.source === 'string' ? parsed.source : OFFICIAL_PRICING_SOURCE,
          fetchedAtMs: Number(parsed.fetchedAtMs) || 0,
        };
      }
    }
  } catch {}
  return {
    rates: [...OFFICIAL_PRICING_BASELINE],
    status: 'snapshot',
    checkedAt: BASELINE_VERIFIED_AT,
    source: OFFICIAL_PRICING_SOURCE,
    fetchedAtMs: 0,
  };
}

export function loadCachedFxRate(dataDir = '') {
  const file = path.join(resolveDir(dataDir), FX_CACHE_FILE);
  try {
    if (fs.existsSync(file)) {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      const rate = Number(parsed?.cnyRate);
      if (Number.isFinite(rate) && rate >= 3 && rate <= 15) {
        return {
          cnyRate: rate,
          source: typeof parsed.source === 'string' ? parsed.source : 'cache',
          updatedAt: Number(parsed.updatedAt) || 0,
        };
      }
    }
  } catch {}
  return { cnyRate: null, source: 'default', updatedAt: 0 };
}

export function isPricingCacheStale(cached, nowMs = Date.now()) {
  if (!cached || cached.status !== 'live') return true;
  return !cached.fetchedAtMs || (nowMs - cached.fetchedAtMs) > CACHE_TTL_MS;
}

let inflightRefresh = null;

export async function refreshOfficialPricingAndFx(dataDir = '', { fetcher = null } = {}) {
  if (inflightRefresh) return inflightRefresh;
  inflightRefresh = (async () => {
    const dir = resolveDir(dataDir);
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
    const doFetch = fetcher || createProxyFetch();
    const today = new Date().toISOString().slice(0, 10);
    const nowIso = new Date().toISOString();

    const [mainRes, partnerRes, fxRes] = await Promise.allSettled([
      doFetch(OFFICIAL_PRICING_SOURCE, { headers: { Accept: 'text/markdown' }, signal: AbortSignal.timeout(10000) }),
      doFetch(PARTNER_PRICING_SOURCE, { signal: AbortSignal.timeout(8000) }),
      (async () => {
        for (const u of FX_SOURCES) {
          try {
            const r = await doFetch(u, { signal: AbortSignal.timeout(5000) });
            if (!r?.ok) continue;
            const j = await r.json();
            const val = Number(j?.rates?.CNY);
            if (Number.isFinite(val) && val >= 3 && val <= 15) {
              return { cnyRate: val, source: u, updatedAt: Date.now() };
            }
          } catch {}
        }
        return null;
      })(),
    ]);

    let fx = loadCachedFxRate(dir);
    if (fxRes.status === 'fulfilled' && fxRes.value?.cnyRate) {
      fx = fxRes.value;
      try {
        writeFileAtomicSync(path.join(dir, FX_CACHE_FILE), JSON.stringify(fx, null, 2) + '\n', { mode: 0o600 });
      } catch {}
    }

    let officialRates = [];
    let fetchError = '';
    if (mainRes.status === 'fulfilled' && mainRes.value?.ok) {
      officialRates = parseOfficialPricingMarkdown(await mainRes.value.text(), today);
    } else {
      fetchError = mainRes.status === 'fulfilled' ? `http_${mainRes.value?.status || 0}` : 'network_error';
    }

    let partnerRates = [];
    if (partnerRes.status === 'fulfilled' && partnerRes.value?.ok) {
      try { partnerRates = parsePartnerPricingHtml(await partnerRes.value.text(), today); } catch {}
    }

    const prev = loadCachedOfficialPricing(dir);
    const liveMerged = [...officialRates, ...partnerRates];
    if (liveMerged.length > 0) {
      const payload = {
        rates: mergeWithBaseline(liveMerged),
        status: 'live',
        checkedAt: nowIso,
        fetchedAtMs: Date.now(),
        source: OFFICIAL_PRICING_SOURCE,
      };
      writeFileAtomicSync(path.join(dir, PRICING_CACHE_FILE), JSON.stringify(payload, null, 2) + '\n', { mode: 0o600 });
      return { ok: true, pricing: payload, fx, liveCount: liveMerged.length };
    }

    return { ok: false, error: fetchError || 'parse_empty', pricing: prev, fx, liveCount: 0 };
  })().finally(() => {
    inflightRefresh = null;
  });
  return inflightRefresh;
}

// Read per-request rows from Pulse Dashboard's local UsageLedger directory (read-only, bounded)
export function readLedgerEvents(dataDir = '', limit = 500) {
  const root = path.join(resolveDir(dataDir), 'usage-v1');
  const events = [];
  try {
    if (!fs.existsSync(root)) return events;
    const scopes = fs.readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory());
    const files = [];
    for (const sc of scopes) {
      const dir = path.join(root, sc.name);
      let entries = [];
      try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { continue; }
      for (const e of entries) {
        if (!e.isFile() || !/^[a-f0-9]{64}\.json$/i.test(e.name)) continue;
        const full = path.join(dir, e.name);
        try {
          const st = fs.statSync(full);
          if (st.size > 0 && st.size <= 2 * 1024 * 1024) files.push({ full, mtimeMs: st.mtimeMs });
        } catch {}
      }
    }
    files.sort((a, b) => b.mtimeMs - a.mtimeMs);
    for (const f of files.slice(0, 48)) {
      let parsed;
      try { parsed = JSON.parse(fs.readFileSync(f.full, 'utf8')); } catch { continue; }
      const rows = Array.isArray(parsed?.rows) ? parsed.rows : Array.isArray(parsed) ? parsed : [];
      const convId = String(parsed?.conversationId || parsed?.id || '');
      for (const r of rows) {
        if (!r || typeof r !== 'object') continue;
        const at = typeof r.at === 'number' && Number.isFinite(r.at) ? r.at : 0;
        const input = num(r.uncached ?? r.input);
        const cacheRead = num(r.cacheRead);
        const cacheWrite = num(r.cacheWrite);
        const output = num(r.output);
        const total = input + cacheRead + cacheWrite + output;
        if (total <= 0) continue;
        events.push({
          id: String(r.id || `${convId}:${at}:${events.length}`),
          at,
          model: String(r.model || 'Unknown'),
          input,
          cacheRead,
          cacheWrite,
          output,
          total,
          status: r.partial ? 'partial' : 'ok',
          conversationId: convId,
          project: '',
          title: '',
        });
      }
      if (events.length >= limit * 2) break;
    }
  } catch {}
  events.sort((a, b) => b.at - a.at);
  return events.slice(0, limit);
}

// Extract granular per-request events from local Antigravity transcript.jsonl files
export async function readTranscriptRequestEvents({
  records = [],
  summaries = [],
  startMs = 0,
  limit = 500,
  maxConversations = 24,
  homeDir = undefined,
} = {}) {
  const summaryById = new Map();
  for (const s of Array.isArray(summaries) ? summaries : []) {
    if (s?.id) summaryById.set(String(s.id).toLowerCase(), s);
  }
  const candidates = [];
  const seen = new Set();
  for (const item of Array.isArray(records) ? records : []) {
    const rec = item?.record || item;
    const id = String(rec?.cascadeId || item?.id || '').trim();
    if (!id || seen.has(id.toLowerCase())) continue;
    seen.add(id.toLowerCase());
    const lastSec = num(rec?.lastModifiedSec, 0);
    if (startMs > 0 && lastSec > 0 && (lastSec * 1000 + 86_400_000) < startMs) continue;
    const sum = summaryById.get(id.toLowerCase());
    candidates.push({
      id,
      lastSec,
      project: String(rec?.workspace || sum?.workspace || '').trim() || 'Unassigned',
      title: String(sum?.title || rec?.title || item?.title || '').trim(),
    });
  }
  candidates.sort((a, b) => b.lastSec - a.lastSec);

  const events = [];
  for (const cand of candidates.slice(0, maxConversations)) {
    const info = await resolveLocalTranscriptPath(cand.id, homeDir);
    if (!info?.path || info.size <= 0 || info.size > MAX_TRANSCRIPT_BYTES) continue;
    const convEvents = await parseTranscriptEventsFile(info.path, cand, startMs);
    for (const ev of convEvents) events.push(ev);
    if (events.length >= limit * 3) break;
  }
  events.sort((a, b) => b.at - a.at);
  return events.slice(0, limit);
}

async function parseTranscriptEventsFile(filePath, cand, startMs) {
  const out = [];
  const stream = createReadStream(filePath, { highWaterMark: 64 * 1024 });
  const decoder = new StringDecoder('utf8');
  let pendingParts = [];
  let pendingBytes = 0;
  let skipping = false;
  let idx = 0;

  const handleLine = (rawLine) => {
    const line = rawLine.endsWith('\r') ? rawLine.slice(0, -1) : rawLine;
    if (!line || line[0] !== '{') return;
    if (!line.includes('input_tokens') && !line.includes('output_tokens')) return;
    let o;
    try { o = JSON.parse(line); } catch { return; }
    if (!o || typeof o !== 'object') return;
    const input = num(o.input_tokens);
    const cacheRead = num(o.cache_read_tokens);
    const cacheWrite = num(o.cache_write_tokens);
    const output = num(o.output_tokens);
    const total = input + cacheRead + cacheWrite + output;
    if (total <= 0) return;
    const parsedTs = o.created_at ? Date.parse(o.created_at) : 0;
    const at = Number.isFinite(parsedTs) && parsedTs > 0 ? parsedTs : (cand.lastSec * 1000);
    if (!at || (startMs > 0 && at < startMs)) return;
    const model = o.model ? String(o.model).trim() || 'Unknown' : 'Unknown';
    idx += 1;
    out.push({
      id: `${cand.id}:t:${o.step_index ?? idx}:${at}`,
      at,
      model,
      calls: 1,
      input,
      cacheRead,
      cacheWrite,
      output,
      total,
      status: 'ok',
      conversationId: cand.id,
      project: cand.project,
      title: cand.title,
      aggregated: false,
    });
  };

  try {
    for await (const rawChunk of stream) {
      const chunk = Buffer.isBuffer(rawChunk) ? rawChunk : Buffer.from(rawChunk);
      let start = 0;
      while (start < chunk.length) {
        const nl = chunk.indexOf(0x0a, start);
        if (nl === -1) {
          if (!skipping) {
            const tail = chunk.subarray(start);
            if (pendingBytes + tail.length > MAX_TRANSCRIPT_LINE_BYTES) { pendingParts = []; pendingBytes = 0; skipping = true; }
            else { pendingParts.push(tail); pendingBytes += tail.length; }
          }
          break;
        }
        const seg = chunk.subarray(start, nl);
        start = nl + 1;
        if (skipping) { skipping = false; continue; }
        if (pendingBytes + seg.length > MAX_TRANSCRIPT_LINE_BYTES) { pendingParts = []; pendingBytes = 0; continue; }
        const fullBuf = pendingParts.length ? (pendingParts.push(seg), Buffer.concat(pendingParts, pendingBytes + seg.length)) : seg;
        pendingParts = [];
        pendingBytes = 0;
        handleLine(decoder.write(fullBuf) + decoder.end());
      }
    }
    if (!skipping && pendingBytes > 0 && pendingBytes <= MAX_TRANSCRIPT_LINE_BYTES) {
      const tailBuf = pendingParts.length > 1 ? Buffer.concat(pendingParts, pendingBytes) : pendingParts[0];
      handleLine(decoder.write(tailBuf) + decoder.end());
    }
  } finally {
    pendingParts = [];
    stream.destroy();
  }
  return out;
}
