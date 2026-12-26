// Obsidian Prism Stats Dashboard RPC & Pricing/Prefs Store (L3 daemon)
// Aggregates telemetry usage cache, UsageLedger per-request rows, live quota groups,
// model pricing overrides, and dashboard settings. Zero host DB touching (Law 7b).
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { writeFileAtomicSync } from './fs-atomic.mjs';
import {
  isPricingCacheStale,
  loadCachedFxRate,
  loadCachedOfficialPricing,
  matchOfficialRate,
  readLedgerEvents,
  readTranscriptRequestEvents,
  refreshOfficialPricingAndFx,
} from './stats-pricing-store.mjs';
import { sanitizeSecretText } from '../../sidecars/daemon/redact.mjs';
import { platformPaths } from '../../vendor/pulse-dashboard/compat/platform.mjs';

const require = createRequire(import.meta.url);
const usageCore = require('../../usage-core.js');

const PREFS_FILENAME = 'stats-dashboard-prefs.json';
const MAX_REQUEST_EVENTS = 500;
const DAY_MS = 86_400_000;
const WEEK_MS = 7 * DAY_MS;

// Default USD per 1M tokens pricing table (editable by user in Pricing tab)
export const DEFAULT_MODEL_PRICING = Object.freeze([
  { id: 'gemini-neon', match: 'neon', label: 'Gemini Neon', input: 2.0, cacheRead: 0.2, cacheWrite: 2.5, output: 12.0 },
  { id: 'gemini-helium', match: 'helium', label: 'Gemini Helium', input: 1.25, cacheRead: 0.125, cacheWrite: 1.56, output: 10.0 },
  { id: 'gemini-hydrogen', match: 'hydrogen', label: 'Gemini Hydrogen', input: 0.3, cacheRead: 0.03, cacheWrite: 0.375, output: 2.5 },
  { id: 'gemini-carbon', match: 'carbon', label: 'Gemini Carbon', input: 1.25, cacheRead: 0.125, cacheWrite: 1.56, output: 10.0 },
  { id: 'gemini-argon', match: 'argon', label: 'Gemini Argon', input: 0.5, cacheRead: 0.05, cacheWrite: 0.625, output: 3.0 },
  { id: 'gemini-orchestrator', match: 'orchestrator', label: 'Orchestrator', input: 2.0, cacheRead: 0.2, cacheWrite: 2.5, output: 12.0 },
  { id: 'gemini-pro', match: 'gemini.*pro', label: 'Gemini Pro', input: 1.25, cacheRead: 0.125, cacheWrite: 1.56, output: 10.0 },
  { id: 'gemini-flash-lite', match: 'flash-lite|flash lite', label: 'Gemini Flash Lite', input: 0.1, cacheRead: 0.01, cacheWrite: 0.125, output: 0.4 },
  { id: 'gemini-flash', match: 'flash', label: 'Gemini Flash', input: 0.3, cacheRead: 0.03, cacheWrite: 0.375, output: 2.5 },
  { id: 'claude-opus', match: 'opus', label: 'Claude Opus', input: 15.0, cacheRead: 1.5, cacheWrite: 18.75, output: 75.0 },
  { id: 'claude-sonnet', match: 'sonnet', label: 'Claude Sonnet', input: 3.0, cacheRead: 0.3, cacheWrite: 3.75, output: 15.0 },
  { id: 'claude-haiku', match: 'haiku', label: 'Claude Haiku', input: 0.8, cacheRead: 0.08, cacheWrite: 1.0, output: 4.0 },
  { id: 'gpt-5', match: 'gpt-?5|codex', label: 'GPT-5 / Codex', input: 1.25, cacheRead: 0.125, cacheWrite: 1.56, output: 10.0 },
  { id: 'gpt-oss', match: 'gpt-?oss|o[134]', label: 'GPT-OSS / O-Series', input: 1.0, cacheRead: 0.1, cacheWrite: 1.25, output: 4.0 },
  { id: 'deepseek', match: 'deepseek', label: 'DeepSeek', input: 0.27, cacheRead: 0.07, cacheWrite: 0.27, output: 1.1 },
  { id: 'default', match: '*', label: 'Default Fallback', input: 1.25, cacheRead: 0.125, cacheWrite: 1.56, output: 10.0 },
]);

export const DEFAULT_STATS_PREFS = Object.freeze({
  defaultRange: 'cycle',
  currency: 'USD',
  cnyRate: 7.25,
  autoCloseOverlayDock: false,
  includeSubagents: true,
  includeArchived: true,
  customPricing: {},
});

const isObj = (v) => Boolean(v && typeof v === 'object' && !Array.isArray(v));
const num = (v, fb = 0) => {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : fb;
};

function normalizePricingEntry(raw, fallback = null) {
  const src = isObj(raw) ? raw : {};
  const fb = fallback || { input: 1.25, cacheRead: 0.125, cacheWrite: 1.56, output: 10.0 };
  return {
    input: num(src.input, fb.input),
    cacheRead: num(src.cacheRead, fb.cacheRead),
    cacheWrite: num(src.cacheWrite, fb.cacheWrite),
    output: num(src.output, fb.output),
  };
}

export function normalizeStatsPrefs(raw) {
  const src = isObj(raw) ? raw : {};
  const allowedRanges = new Set(['cycle', 'today', '7d', '30d', 'all']);
  const customPricing = {};
  if (isObj(src.customPricing)) {
    for (const [k, v] of Object.entries(src.customPricing)) {
      const key = String(k || '').trim().slice(0, 120);
      if (!key || !isObj(v)) continue;
      customPricing[key] = normalizePricingEntry(v);
    }
  }
  return {
    defaultRange: allowedRanges.has(src.defaultRange) ? src.defaultRange : DEFAULT_STATS_PREFS.defaultRange,
    currency: src.currency === 'CNY' ? 'CNY' : 'USD',
    cnyRate: Math.max(1, Math.min(30, num(src.cnyRate, DEFAULT_STATS_PREFS.cnyRate) || 7.25)),
    autoCloseOverlayDock: src.autoCloseOverlayDock === true,
    includeSubagents: src.includeSubagents !== false,
    includeArchived: src.includeArchived !== false,
    customPricing,
  };
}

function resolvePrefsPath(dataDir = '') {
  const base = (typeof dataDir === 'string' && dataDir.trim()) || platformPaths().data;
  return path.join(base, PREFS_FILENAME);
}

export function loadStatsPrefs(dataDir = '') {
  try {
    const file = resolvePrefsPath(dataDir);
    if (!fs.existsSync(file)) return normalizeStatsPrefs({});
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return normalizeStatsPrefs(parsed);
  } catch {
    return normalizeStatsPrefs({});
  }
}

export function saveStatsPrefs(patch, dataDir = '') {
  const current = loadStatsPrefs(dataDir);
  const next = normalizeStatsPrefs({
    ...current,
    ...(isObj(patch) ? patch : {}),
    customPricing: isObj(patch?.customPricing)
      ? (patch.replacePricing === true ? patch.customPricing : { ...current.customPricing, ...patch.customPricing })
      : current.customPricing,
  });
  const file = resolvePrefsPath(dataDir);
  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  writeFileAtomicSync(file, JSON.stringify(next, null, 2) + '\n', { mode: 0o600 });
  return next;
}

export function normalizeBaseModelName(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  return s
    .replace(/\s*\(\s*(?:xhigh|extra[\s-]*high|high|medium|low|minimal|thinking|default|max|fast|pro)\s*\)\s*$/i, '')
    .replace(/\s*\[\s*\d+(?:\.\d+)?\s*[km](?:-context)?\s*\]\s*$/i, '')
    .trim();
}

export function buildEffectivePricingTable(prefs, liveModels = [], officialRates = []) {
  const custom = isObj(prefs?.customPricing) ? prefs.customPricing : {};
  const liveNames = [];
  const seenLive = new Set();
  for (const m of Array.isArray(liveModels) ? liveModels : []) {
    const base = normalizeBaseModelName(m);
    if (!base || /^unknown$/i.test(base) || /^model\s*#/i.test(base)) continue;
    const key = base.toLowerCase();
    if (seenLive.has(key)) continue;
    seenLive.add(key);
    liveNames.push(base);
  }

  if (liveNames.length > 0) {
    const list = liveNames.map((label) => {
      const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || label;
      const officialHit = matchOfficialRate(label, officialRates);
      const baseMatch = officialHit || resolveModelPricing(label, DEFAULT_MODEL_PRICING);
      const ov = custom[id] || custom[label] || (baseMatch?.id && baseMatch.id !== 'default' ? custom[baseMatch.id] : null);
      return {
        id,
        match: label.toLowerCase(),
        label,
        ...(ov ? normalizePricingEntry(ov, baseMatch) : normalizePricingEntry(baseMatch)),
        isCustom: Boolean(ov),
        isLive: true,
        priceSource: ov ? 'custom' : (officialHit ? 'official' : 'fallback'),
        verifiedAt: officialHit?.verifiedAt || '',
      };
    });
    const fb = DEFAULT_MODEL_PRICING[DEFAULT_MODEL_PRICING.length - 1];
    const fbOv = custom.default;
    list.push({ ...fb, ...(fbOv ? normalizePricingEntry(fbOv, fb) : null), isCustom: Boolean(fbOv), priceSource: fbOv ? 'custom' : 'fallback' });
    return list;
  }

  const list = DEFAULT_MODEL_PRICING.map((row) => {
    const officialHit = row.id !== 'default' ? matchOfficialRate(row.label || row.id, officialRates) : null;
    const base = officialHit || row;
    const ov = custom[row.id] || custom[row.label];
    return {
      ...row,
      ...(ov ? normalizePricingEntry(ov, base) : normalizePricingEntry(base, row)),
      isCustom: Boolean(ov),
      priceSource: ov ? 'custom' : (officialHit ? 'official' : 'fallback'),
      verifiedAt: officialHit?.verifiedAt || '',
    };
  });
  const knownIds = new Set(list.map((r) => r.id));
  const knownLabels = new Set(list.map((r) => r.label));
  for (const [k, v] of Object.entries(custom)) {
    if (knownIds.has(k) || knownLabels.has(k)) continue;
    list.splice(list.length - 1, 0, {
      id: k,
      match: k.toLowerCase(),
      label: k,
      ...normalizePricingEntry(v),
      isCustom: true,
      isUserModel: true,
    });
  }
  return list;
}

export function resolveModelPricing(modelName, pricingTable) {
  const name = String(modelName || '').trim();
  const low = name.toLowerCase();
  const table = Array.isArray(pricingTable) && pricingTable.length ? pricingTable : DEFAULT_MODEL_PRICING;
  for (const row of table) {
    if (row.id === 'default') continue;
    if (low === String(row.id || '').toLowerCase() || low === String(row.label || '').toLowerCase()) return row;
  }
  for (const row of table) {
    if (row.id === 'default' || !row.match || row.match === '*') continue;
    try {
      if (new RegExp(row.match, 'i').test(low)) return row;
    } catch {
      if (low.includes(String(row.match).toLowerCase())) return row;
    }
  }
  return table[table.length - 1] || DEFAULT_MODEL_PRICING[DEFAULT_MODEL_PRICING.length - 1];
}

export function computeTokenCostUsd({ input = 0, cacheRead = 0, cacheWrite = 0, output = 0 }, price) {
  const p = price || DEFAULT_MODEL_PRICING[DEFAULT_MODEL_PRICING.length - 1];
  return (
    (num(input) * num(p.input) +
      num(cacheRead) * num(p.cacheRead) +
      num(cacheWrite) * num(p.cacheWrite) +
      num(output) * num(p.output)) /
    1_000_000
  );
}

function pad2(n) {
  return n < 10 ? '0' + n : String(n);
}

function dayKeyOfMs(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function parseResetMs(bucket) {
  const raw = bucket?.resetAt ?? bucket?.resetTime;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw > 1e11 ? raw : raw * 1000;
  if (typeof raw === 'string' && raw.trim()) {
    const p = Date.parse(raw);
    if (Number.isFinite(p)) return p;
  }
  return null;
}

export function computeCycleWindow(quotaGroups, nowMs = Date.now()) {
  const resets = [];
  let earliestStart = Infinity;
  for (const g of Array.isArray(quotaGroups) ? quotaGroups : []) {
    const wk = g?.windows?.weekly || g?.weekly;
    const rMs = parseResetMs(wk);
    if (rMs && rMs > nowMs - WEEK_MS) {
      const startMs = rMs - WEEK_MS;
      if (startMs < earliestStart) earliestStart = startMs;
      const kind = usageCore.quotaGroupKind ? usageCore.quotaGroupKind(g) : '';
      const label = kind === 'claude' ? 'Claude / GPT' : kind === 'gemini' ? 'Gemini' : String(g.name || g.id || 'Pool');
      if (!resets.some((x) => x.label === label)) {
        resets.push({ label, resetAtMs: rMs });
      }
    }
  }
  const startMs = Number.isFinite(earliestStart) ? earliestStart : nowMs - WEEK_MS;
  return { startMs, endMs: nowMs, resets };
}

function resolveRangeBounds(rangeId, cycleWindow, nowMs = Date.now()) {
  if (rangeId === 'all') return { startMs: 0, endMs: nowMs, startDay: '' };
  if (rangeId === 'today') {
    const d = new Date(nowMs);
    d.setHours(0, 0, 0, 0);
    return { startMs: d.getTime(), endMs: nowMs, startDay: dayKeyOfMs(d.getTime()) };
  }
  if (rangeId === '7d') {
    const s = nowMs - 7 * DAY_MS;
    return { startMs: s, endMs: nowMs, startDay: dayKeyOfMs(s) };
  }
  if (rangeId === '30d') {
    const s = nowMs - 30 * DAY_MS;
    return { startMs: s, endMs: nowMs, startDay: dayKeyOfMs(s) };
  }
  const s = cycleWindow?.startMs || nowMs - WEEK_MS;
  return { startMs: s, endMs: nowMs, startDay: dayKeyOfMs(s) };
}

// Synthesize recent request events from daily rollup records when granular ledger rows are absent
function synthesizeEventsFromRecords(records, startDay, pricingTable, limit = MAX_REQUEST_EVENTS) {
  const out = [];
  for (const item of records) {
    const rec = item?.record || item;
    if (!rec?.days || typeof rec.days !== 'object') continue;
    const project = String(rec.workspace || '').trim() || 'Unassigned';
    const title = String(item?.title || rec.title || '').trim();
    const convId = String(rec.cascadeId || item?.id || '');
    for (const [dk, day] of Object.entries(rec.days)) {
      if (startDay && dk < startDay) continue;
      if (!day || typeof day !== 'object') continue;
      const hours = Array.isArray(day.hours) ? day.hours : [];
      let peakHour = 12;
      let peakVal = -1;
      for (let h = 0; h < 24; h++) {
        if (num(hours[h]) > peakVal) { peakVal = num(hours[h]); peakHour = h; }
      }
      const baseMs = Date.parse(`${dk}T${pad2(peakHour)}:00:00`);
      const at = Number.isFinite(baseMs) ? baseMs : (num(rec.lastModifiedSec) * 1000 || Date.now());
      for (const [mName, mv] of Object.entries(day.models || {})) {
        if (!mv || typeof mv !== 'object') continue;
        const calls = Math.max(1, num(mv.calls, 1));
        const input = num(mv.input);
        const cacheRead = num(mv.cacheRead);
        const cacheWrite = num(mv.cacheWrite);
        const output = num(mv.output);
        const total = num(mv.total, input + cacheRead + cacheWrite + output);
        if (total <= 0) continue;
        const price = resolveModelPricing(mName, pricingTable);
        const costUsd = computeTokenCostUsd({ input, cacheRead, cacheWrite, output }, price);
        out.push({
          id: `${convId}:${dk}:${mName}`,
          at,
          dayKey: dk,
          model: mName,
          calls,
          input,
          cacheRead,
          cacheWrite,
          output,
          total,
          costUsd,
          status: 'ok',
          conversationId: convId,
          project,
          title,
          aggregated: calls > 1,
        });
      }
    }
  }
  out.sort((a, b) => b.at - a.at);
  return out.slice(0, limit);
}

export function aggregateStatsSnapshot({
  records = [],
  summaries = [],
  ledgerEvents = [],
  eventSourceHint = '',
  quotaGroups = [],
  liveModels = [],
  officialPricing = null,
  fxRate = null,
  prefs = DEFAULT_STATS_PREFS,
  range = '',
  nowMs = Date.now(),
} = {}) {
  const normPrefs = normalizeStatsPrefs(prefs);
  if (fxRate?.cnyRate && normPrefs.cnyRate === DEFAULT_STATS_PREFS.cnyRate) {
    normPrefs.cnyRate = Number(fxRate.cnyRate.toFixed(4));
  }
  const officialRates = Array.isArray(officialPricing?.rates) ? officialPricing.rates : [];
  const pricingTable = buildEffectivePricingTable(normPrefs, liveModels, officialRates);
  const cycleWindow = computeCycleWindow(quotaGroups, nowMs);
  const activeRange = range || normPrefs.defaultRange || 'cycle';
  const bounds = resolveRangeBounds(activeRange, cycleWindow, nowMs);

  const summaryById = new Map();
  for (const s of Array.isArray(summaries) ? summaries : []) {
    if (s?.id) summaryById.set(String(s.id).toLowerCase(), s);
  }

  // Filter records by prefs
  const filteredRecords = [];
  for (const item of Array.isArray(records) ? records : []) {
    const rec = item?.record || item;
    if (!rec?.days) continue;
    if (!normPrefs.includeSubagents && rec.subagent) continue;
    if (!normPrefs.includeArchived && (item?.archived || rec.archived)) continue;
    const sum = summaryById.get(String(rec.cascadeId || item?.id || '').toLowerCase());
    filteredRecords.push({
      id: String(rec.cascadeId || item?.id || ''),
      title: String(sum?.title || rec.title || ''),
      record: rec,
    });
  }

  let totalCalls = 0;
  let totalInput = 0;
  let totalCacheRead = 0;
  let totalCacheWrite = 0;
  let totalOutput = 0;
  let totalTokens = 0;
  let totalCostUsd = 0;

  const modelMap = new Map();
  const projectMap = new Map();
  const daySeriesMap = new Map();
  // Heatmap matrix: dayKey -> 24 hourly buckets { calls, tokens, costUsd }
  const heatmapDays = new Map();
  // Model health timeline: model -> dayKey -> { calls, okCalls }
  const modelTimelineMap = new Map();

  for (const item of filteredRecords) {
    const rec = item.record;
    const ws = String(rec.workspace || '').trim() || 'Unassigned';
    let proj = projectMap.get(ws);
    if (!proj) {
      proj = { project: ws, calls: 0, tokens: 0, input: 0, output: 0, cacheRead: 0, costUsd: 0, conversations: 0, dayTokens: new Map() };
      projectMap.set(ws, proj);
    }
    let projTouched = false;

    for (const [dk, day] of Object.entries(rec.days || {})) {
      if (bounds.startDay && dk < bounds.startDay) continue;
      if (!day || typeof day !== 'object') continue;
      const dCalls = num(day.calls);
      const dInput = num(day.input);
      const dCR = num(day.cacheRead);
      const dCW = num(day.cacheWrite);
      const dOutput = num(day.output);
      const dTokens = num(day.total, dInput + dCR + dCW + dOutput);
      if (dTokens <= 0 && dCalls <= 0) continue;

      projTouched = true;
      let dCostUsd = 0;

      for (const [mRaw, mv] of Object.entries(day.models || {})) {
        if (!mv || typeof mv !== 'object') continue;
        const mCalls = num(mv.calls);
        const mIn = num(mv.input);
        const mCR = num(mv.cacheRead);
        const mCW = num(mv.cacheWrite);
        const mOut = num(mv.output);
        const mTok = num(mv.total, mIn + mCR + mCW + mOut);
        if (mTok <= 0 && mCalls <= 0) continue;
        const price = resolveModelPricing(mRaw, pricingTable);
        const mCost = computeTokenCostUsd({ input: mIn, cacheRead: mCR, cacheWrite: mCW, output: mOut }, price);
        dCostUsd += mCost;

        let me = modelMap.get(mRaw);
        if (!me) {
          me = { model: mRaw, calls: 0, input: 0, cacheRead: 0, cacheWrite: 0, output: 0, tokens: 0, costUsd: 0 };
          modelMap.set(mRaw, me);
        }
        me.calls += mCalls;
        me.input += mIn;
        me.cacheRead += mCR;
        me.cacheWrite += mCW;
        me.output += mOut;
        me.tokens += mTok;
        me.costUsd += mCost;

        let tl = modelTimelineMap.get(mRaw);
        if (!tl) { tl = new Map(); modelTimelineMap.set(mRaw, tl); }
        const slot = tl.get(dk) || { calls: 0, okCalls: 0 };
        slot.calls += mCalls;
        slot.okCalls += mCalls;
        tl.set(dk, slot);
      }

      if (dCostUsd === 0 && dTokens > 0) {
        dCostUsd = computeTokenCostUsd({ input: dInput, cacheRead: dCR, cacheWrite: dCW, output: dOutput }, null);
      }

      totalCalls += dCalls;
      totalInput += dInput;
      totalCacheRead += dCR;
      totalCacheWrite += dCW;
      totalOutput += dOutput;
      totalTokens += dTokens;
      totalCostUsd += dCostUsd;

      proj.calls += dCalls;
      proj.tokens += dTokens;
      proj.input += dInput;
      proj.output += dOutput;
      proj.cacheRead += dCR;
      proj.costUsd += dCostUsd;
      proj.dayTokens.set(dk, (proj.dayTokens.get(dk) || 0) + dTokens);

      let ds = daySeriesMap.get(dk);
      if (!ds) { ds = { day: dk, calls: 0, tokens: 0, costUsd: 0 }; daySeriesMap.set(dk, ds); }
      ds.calls += dCalls;
      ds.tokens += dTokens;
      ds.costUsd += dCostUsd;

      // Distribute day tokens/cost across hours proportional to hourly calls
      let hm = heatmapDays.get(dk);
      if (!hm) {
        hm = Array.from({ length: 24 }, () => ({ calls: 0, tokens: 0, costUsd: 0 }));
        heatmapDays.set(dk, hm);
      }
      const hrs = Array.isArray(day.hours) ? day.hours : [];
      let hSum = 0;
      for (let h = 0; h < 24; h++) hSum += num(hrs[h]);
      if (hSum > 0) {
        for (let h = 0; h < 24; h++) {
          const hc = num(hrs[h]);
          if (hc <= 0) continue;
          const ratio = hc / hSum;
          hm[h].calls += hc;
          hm[h].tokens += Math.round(dTokens * ratio);
          hm[h].costUsd += dCostUsd * ratio;
        }
      } else if (dTokens > 0 || dCalls > 0) {
        hm[12].calls += dCalls;
        hm[12].tokens += dTokens;
        hm[12].costUsd += dCostUsd;
      }
    }
    if (projTouched) proj.conversations += 1;
  }

  // Sort daily series chronologically
  const dayKeys = [...daySeriesMap.keys()].sort();
  const sparkline = dayKeys.map((dk) => daySeriesMap.get(dk));

  // Build continuous heatmap calendar days for the selected range
  let hmDays = [];
  if (activeRange === 'today') {
    hmDays = [dayKeyOfMs(nowMs)];
  } else if (activeRange === '7d' || activeRange === 'cycle') {
    const startDate = new Date(bounds.startMs || nowMs - 6 * DAY_MS);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(nowMs);
    endDate.setHours(0, 0, 0, 0);
    for (let cur = new Date(startDate); cur <= endDate && hmDays.length < 14; cur.setDate(cur.getDate() + 1)) {
      hmDays.push(dayKeyOfMs(cur.getTime()));
    }
  } else {
    hmDays = dayKeys.slice(-14);
  }
  const heatmap = {
    days: hmDays,
    cells: hmDays.map((dk) => heatmapDays.get(dk) || Array.from({ length: 24 }, () => ({ calls: 0, tokens: 0, costUsd: 0 }))),
  };

  // Model breakdown sorted by tokens desc; also ensure pricing table includes any observed models when liveModels is active
  const models = [...modelMap.values()].sort((a, b) => b.tokens - a.tokens);
  const finalPricing = liveModels.length > 0
    ? buildEffectivePricingTable(normPrefs, [...liveModels, ...models.map((m) => m.model)], officialRates)
    : pricingTable;
  const modelHealth = models.slice(0, 8).map((m) => {
    const tl = modelTimelineMap.get(m.model) || new Map();
    const timelineDays = dayKeys.slice(-14);
    const slots = timelineDays.map((dk) => {
      const s = tl.get(dk);
      return { day: dk, calls: s?.calls || 0, okRate: s?.calls ? (s.okCalls / s.calls) : null };
    });
    return { model: m.model, calls: m.calls, okRate: 1, slots };
  });

  // Project breakdown sorted by tokens desc
  const projects = [...projectMap.values()]
    .filter((p) => p.tokens > 0 || p.calls > 0)
    .sort((a, b) => b.tokens - a.tokens)
    .map((p) => ({
      project: p.project,
      calls: p.calls,
      tokens: p.tokens,
      input: p.input,
      output: p.output,
      cacheRead: p.cacheRead,
      costUsd: p.costUsd,
      conversations: p.conversations,
      activity: dayKeys.slice(-14).map((dk) => p.dayTokens.get(dk) || 0),
    }));

  // Request events: prefer granular ledger events in range, enrich with cost/project, fallback to synthesized records
  const inRangeLedger = [];
  for (const ev of Array.isArray(ledgerEvents) ? ledgerEvents : []) {
    if (bounds.startMs > 0 && ev.at > 0 && ev.at < bounds.startMs) continue;
    const price = resolveModelPricing(ev.model, pricingTable);
    const costUsd = computeTokenCostUsd(ev, price);
    const sum = ev.conversationId ? summaryById.get(ev.conversationId.toLowerCase()) : null;
    inRangeLedger.push({
      ...ev,
      costUsd,
      project: ev.project || sum?.workspace || 'Unassigned',
      title: ev.title || sum?.title || '',
    });
  }
  const requestEvents = inRangeLedger.length > 0
    ? inRangeLedger.slice(0, MAX_REQUEST_EVENTS)
    : synthesizeEventsFromRecords(filteredRecords, bounds.startDay, pricingTable, MAX_REQUEST_EVENTS);

  // Quota groups with linear depletion forecast
  const quota = (Array.isArray(quotaGroups) ? quotaGroups : []).map((g) => {
    const w5 = g?.windows?.['5h'] || g?.fiveHour || null;
    const ww = g?.windows?.weekly || g?.weekly || null;
    return {
      id: String(g?.id || ''),
      name: String(g?.name || g?.id || 'Quota Pool'),
      kind: usageCore.quotaGroupKind ? usageCore.quotaGroupKind(g) : 'other',
      fiveHour: w5 ? { ...w5, forecast: usageCore.quotaForecast?.(w5, '5h', nowMs) || null } : null,
      weekly: ww ? { ...ww, forecast: usageCore.quotaForecast?.(ww, 'weekly', nowMs) || null } : null,
    };
  });

  const totalInputWithCache = totalInput + totalCacheRead + totalCacheWrite;
  const cacheHitRate = totalInputWithCache > 0 ? totalCacheRead / totalInputWithCache : 0;

  return {
    generatedAt: nowMs,
    range: activeRange,
    cycleWindow,
    kpis: {
      calls: totalCalls,
      successCalls: totalCalls,
      totalTokens,
      inputTokens: totalInput + totalCacheRead + totalCacheWrite,
      uncachedInputTokens: totalInput,
      cacheReadTokens: totalCacheRead,
      cacheWriteTokens: totalCacheWrite,
      outputTokens: totalOutput,
      cacheHitRate,
      costUsd: totalCostUsd,
      avgCostUsd: totalCalls > 0 ? totalCostUsd / totalCalls : 0,
    },
    sparkline,
    heatmap,
    modelHealth,
    models,
    projects,
    requestEvents,
    quota,
    pricing: finalPricing,
    prefs: normPrefs,
    meta: {
      recordCount: filteredRecords.length,
      eventSource: inRangeLedger.length > 0 ? (eventSourceHint || 'ledger') : 'rollup',
      liveModelCount: liveModels.length,
      pricingStatus: officialPricing?.status || 'snapshot',
      pricingCheckedAt: officialPricing?.checkedAt || '',
      pricingSource: officialPricing?.source || '',
      fxSource: fxRate?.source || 'default',
      fxRate: fxRate?.cnyRate || normPrefs.cnyRate,
    },
  };
}

export async function handleStatsDashboardAction(action, payload = {}, ctx = {}) {
  const tel = ctx.rpc?.telemetrySubsystem || null;
  const dataDir = typeof tel?.resolveDataDir === 'function' ? tel.resolveDataDir() : '';

  if (action === 'stats-prefs-get') {
    const prefs = loadStatsPrefs(dataDir);
    const officialPricing = loadCachedOfficialPricing(dataDir);
    return { ok: true, prefs, pricing: buildEffectivePricingTable(prefs, [], officialPricing.rates), pricingMeta: officialPricing };
  }
  if (action === 'stats-prefs-save') {
    const prefs = saveStatsPrefs(payload, dataDir);
    const officialPricing = loadCachedOfficialPricing(dataDir);
    return { ok: true, prefs, pricing: buildEffectivePricingTable(prefs, [], officialPricing.rates), pricingMeta: officialPricing };
  }
  if (action === 'stats-pricing-reset') {
    const prefs = saveStatsPrefs({ customPricing: {}, replacePricing: true }, dataDir);
    const officialPricing = loadCachedOfficialPricing(dataDir);
    return { ok: true, prefs, pricing: buildEffectivePricingTable(prefs, [], officialPricing.rates), pricingMeta: officialPricing };
  }
  if (action === 'stats-pricing-refresh') {
    const res = await refreshOfficialPricingAndFx(dataDir);
    const prefs = loadStatsPrefs(dataDir);
    if (res.fx?.cnyRate && prefs.cnyRate === DEFAULT_STATS_PREFS.cnyRate) {
      saveStatsPrefs({ cnyRate: Number(res.fx.cnyRate.toFixed(4)) }, dataDir);
    }
    return {
      ok: res.ok,
      error: res.error || '',
      liveCount: res.liveCount || 0,
      pricingMeta: res.pricing,
      fx: res.fx,
    };
  }

  if (action === 'stats-snapshot') {
    try {
      const prefs = loadStatsPrefs(dataDir);
      const range = typeof payload.range === 'string' && payload.range.trim() ? payload.range.trim() : prefs.defaultRange;
      let officialPricing = loadCachedOfficialPricing(dataDir);
      let fxRate = loadCachedFxRate(dataDir);
      if (payload.force === true) {
        try {
          const refRes = await Promise.race([
            refreshOfficialPricingAndFx(dataDir),
            new Promise((resolve) => setTimeout(() => resolve(null), 3500)),
          ]);
          if (refRes?.pricing) officialPricing = refRes.pricing;
          if (refRes?.fx) fxRate = refRes.fx;
        } catch {}
      } else if (isPricingCacheStale(officialPricing)) {
        void refreshOfficialPricingAndFx(dataDir).catch(() => {});
      }
      let records = [];
      let summaries = [];
      let quotaGroups = [];

      if (tel && !tel.isDisabled?.()) {
        tel.beginActivity();
        try {
          const [rollupRes, metricsRes] = await Promise.allSettled([
            tel.fetchUsageRollupBatch([], { action: 'list-summaries', includeSummaries: true, entry: ctx.entry }),
            (async () => {
              const collector = await tel.ensureMetricsCollector(ctx.entry);
              return typeof collector === 'function' ? collector({ force: payload.force === true }) : null;
            })(),
          ]);
          if (rollupRes.status === 'fulfilled' && rollupRes.value?.ok) {
            records = Array.isArray(rollupRes.value.records) ? rollupRes.value.records : [];
            summaries = Array.isArray(rollupRes.value.summaries) ? rollupRes.value.summaries : [];
          }
          if (metricsRes.status === 'fulfilled' && Array.isArray(metricsRes.value?.groups)) {
            quotaGroups = metricsRes.value.groups;
          }
        } finally {
          tel.endActivity();
        }
      }

      const liveModels = [];
      if (tel?._rendererModelLabels instanceof Map && tel._rendererModelLabels.size > 0) {
        for (const label of tel._rendererModelLabels.values()) {
          if (typeof label === 'string' && label.trim()) liveModels.push(label.trim());
        }
      }
      if (liveModels.length === 0 && tel && !tel.isDisabled?.()) {
        try {
          const client = await tel.ensureLsClient?.();
          const us = await client?.call?.('GetUserStatus', {});
          const cfgs = us?.userStatus?.cascadeModelConfigData?.clientModelConfigs;
          if (Array.isArray(cfgs)) {
            for (const c of cfgs) {
              const lbl = String(c?.label || c?.displayName || c?.modelId || '').trim();
              if (lbl) liveModels.push(lbl);
            }
          }
        } catch {}
      }
      let ledgerEvents = readLedgerEvents(dataDir, MAX_REQUEST_EVENTS);
      let eventSourceHint = 'ledger';
      if (ledgerEvents.length === 0 && records.length > 0) {
        const cycleWindow = computeCycleWindow(quotaGroups);
        const bounds = resolveRangeBounds(range, cycleWindow);
        ledgerEvents = await readTranscriptRequestEvents({
          records,
          summaries,
          startMs: bounds.startMs,
          limit: MAX_REQUEST_EVENTS,
          homeDir: tel?._localConversationHomeDir || undefined,
        });
        eventSourceHint = ledgerEvents.length > 0 ? 'transcript' : 'rollup';
      }
      const snapshot = aggregateStatsSnapshot({
        records,
        summaries,
        ledgerEvents,
        eventSourceHint,
        quotaGroups,
        liveModels,
        officialPricing,
        fxRate,
        prefs,
        range,
      });
      return { ok: true, snapshot };
    } catch (err) {
      return { ok: false, error: sanitizeSecretText(err?.message || 'stats_snapshot_failed') };
    }
  }

  return { ok: false, error: 'Unknown stats action' };
}
