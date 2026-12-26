import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  matchOfficialRate,
  OFFICIAL_PRICING_BASELINE,
  parseOfficialPricingMarkdown,
  parsePartnerPricingHtml,
  readTranscriptRequestEvents,
  refreshOfficialPricingAndFx,
} from '../src/daemon/stats-pricing-store.mjs';
import { aggregateStatsSnapshot, buildEffectivePricingTable } from '../src/daemon/stats-dashboard-rpc.mjs';

test('parseOfficialPricingMarkdown and parsePartnerPricingHtml parse standard USD/1M rates', () => {
  const md = `
## Gemini Neon {#gemini-neon}
Standard
<table>
<tr><th>Type</th><th>Price</th></tr>
<tr><td>Input price</td><td>$3.00</td></tr>
<tr><td>Output price</td><td>$15.00</td></tr>
<tr><td>Context caching price</td><td>$0.15</td></tr>
</table>
`;
  const rates = parseOfficialPricingMarkdown(md, '2026-12-26');
  assert.equal(rates.length, 1);
  assert.equal(rates[0].model, 'gemini-neon');
  assert.equal(rates[0].input, 3);
  assert.equal(rates[0].cacheRead, 0.15);
  assert.equal(rates[0].output, 15);

  const html = `<h3>Claude Sonnet 5.5</h3><p>Input $2.00 Output $10.00 Cache Read $0.10 5m Cache Write $2.50</p>`;
  const pRates = parsePartnerPricingHtml(html, '2026-12-26');
  assert.equal(pRates.length, 1);
  assert.equal(pRates[0].model, 'claude-sonnet-5-5');
  assert.equal(pRates[0].input, 2);
  assert.equal(pRates[0].cacheWrite, 2.5);
});

test('refreshOfficialPricingAndFx caches live pricing and FX rate via injected fetcher', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-stats-pricing-'));
  try {
    const fakeFetcher = async (url) => {
      if (url.includes('aistudio.google.com')) {
        return {
          ok: true,
          status: 200,
          text: async () => `## Gemini Helium {#gemini-helium}\nStandard\n<table><tr><td>Input price</td><td>$1.50</td></tr><tr><td>Output price</td><td>$7.50</td></tr><tr><td>Context caching price</td><td>$0.075</td></tr></table>`,
        };
      }
      if (url.includes('cloud.google.com')) {
        return { ok: true, status: 200, text: async () => `<h3>Claude Opus 5.5</h3><p>Input $4.00 Output $20.00 Cache Hit $0.20 5m Cache Write $5.00</p>` };
      }
      return { ok: true, status: 200, json: async () => ({ result: 'success', rates: { CNY: 7.18 } }) };
    };
    const res = await refreshOfficialPricingAndFx(tmp, { fetcher: fakeFetcher });
    assert.equal(res.ok, true);
    assert.equal(res.pricing.status, 'live');
    assert.equal(res.liveCount, 2);
    assert.equal(res.fx.cnyRate, 7.18);

    const hit = matchOfficialRate('Gemini Helium (Medium)', res.pricing.rates);
    assert.equal(hit.input, 1.5);
    assert.equal(hit.output, 7.5);

    const table = buildEffectivePricingTable({}, ['Gemini Helium (Medium)'], res.pricing.rates);
    assert.equal(table[0].priceSource, 'official');
    assert.equal(table[0].input, 1.5);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('readTranscriptRequestEvents extracts granular per-request timestamps without daily aggregation', async () => {
  const tmpHome = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-transcript-home-'));
  try {
    const convId = '11111111-2222-3333-4444-555555555555';
    const logsDir = path.join(tmpHome, '.gemini', 'antigravity', 'brain', convId, '.system_generated', 'logs');
    fs.mkdirSync(logsDir, { recursive: true });
    const lines = [
      JSON.stringify({ step_index: 1, created_at: '2026-12-26T07:10:05.000Z', model: 'Gemini Neon', input_tokens: 1000, cache_read_tokens: 500, output_tokens: 200 }),
      JSON.stringify({ step_index: 2, created_at: '2026-12-26T07:12:42.000Z', model: 'Gemini Neon', input_tokens: 1200, cache_read_tokens: 800, output_tokens: 300 }),
    ];
    fs.writeFileSync(path.join(logsDir, 'transcript.jsonl'), lines.join('\n') + '\n', 'utf8');

    const events = await readTranscriptRequestEvents({
      records: [{ cascadeId: convId, lastModifiedSec: Math.floor(Date.parse('2026-12-26T07:13:00Z') / 1000), workspace: 'milet-obsidian-prism' }],
      summaries: [{ id: convId, title: 'Test Conv', workspace: 'milet-obsidian-prism' }],
      homeDir: tmpHome,
    });
    assert.equal(events.length, 2);
    assert.equal(events[0].aggregated, false);
    assert.equal(events[0].calls, 1);
    assert.equal(events[0].at, Date.parse('2026-12-26T07:12:42.000Z'));
    assert.equal(events[1].at, Date.parse('2026-12-26T07:10:05.000Z'));

    const snap = aggregateStatsSnapshot({
      records: [],
      ledgerEvents: events,
      eventSourceHint: 'transcript',
      officialPricing: { rates: [...OFFICIAL_PRICING_BASELINE], status: 'live', checkedAt: '2026-12-26T07:00:00Z' },
      fxRate: { cnyRate: 7.15, source: 'test' },
    });
    assert.equal(snap.meta.eventSource, 'transcript');
    assert.equal(snap.meta.pricingStatus, 'live');
    assert.equal(snap.prefs.cnyRate, 7.15);
    assert.equal(snap.requestEvents.length, 2);
  } finally {
    fs.rmSync(tmpHome, { recursive: true, force: true });
  }
});
