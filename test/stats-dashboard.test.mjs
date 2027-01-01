// Unit & Contract Tests for Stats Dashboard RPC, Pricing, Aggregation, and Bundle Build
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import {
  DEFAULT_MODEL_PRICING,
  normalizeStatsPrefs,
  loadStatsPrefs,
  saveStatsPrefs,
  buildEffectivePricingTable,
  resolveModelPricing,
  computeTokenCostUsd,
  aggregateStatsSnapshot,
  handleStatsDashboardAction,
} from '../src/daemon/stats-dashboard-rpc.mjs';

const require = createRequire(import.meta.url);
const { buildStatsDashboardBundleExpression } = require('../src/channels/builders-prism-dock.cjs');

describe('stats-dashboard-rpc', () => {
  it('computes token cost and resolves custom model pricing overrides', () => {
    const prefs = normalizeStatsPrefs({
      currency: 'CNY',
      cnyRate: 7.2,
      customPricing: {
        'gemini-neon': { input: 4.0, cacheRead: 0.4, cacheWrite: 5.0, output: 20.0 },
      },
    });
    assert.equal(prefs.currency, 'CNY');
    assert.equal(prefs.cnyRate, 7.2);

    const table = buildEffectivePricingTable(prefs);
    const neon = resolveModelPricing('Gemini Neon (Medium)', table);
    assert.equal(neon.input, 4.0);
    assert.equal(neon.isCustom, true);

    const cost = computeTokenCostUsd({ input: 1_000_000, cacheRead: 1_000_000, cacheWrite: 0, output: 500_000 }, neon);
    assert.equal(Number(cost.toFixed(4)), 14.4);
  });

  it('persists prefs atomically and supports reset', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-stats-test-'));
    try {
      const saved = saveStatsPrefs({
        defaultRange: '7d',
        currency: 'CNY',
        cnyRate: 7.3,
        includeSubagents: false,
        customPricing: { 'claude-sonnet': { input: 5, cacheRead: 0.5, cacheWrite: 6, output: 20 } },
      }, tmpDir);
      assert.equal(saved.defaultRange, '7d');
      assert.equal(saved.includeSubagents, false);

      const loaded = loadStatsPrefs(tmpDir);
      assert.equal(loaded.currency, 'CNY');
      assert.equal(loaded.customPricing['claude-sonnet'].input, 5);

      const reset = saveStatsPrefs({ customPricing: {}, replacePricing: true }, tmpDir);
      assert.deepEqual(reset.customPricing, {});
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('aggregates overview KPIs, heatmap, model health, projects, quota, and events', () => {
    const nowMs = Date.parse('2026-12-25T14:00:00Z');
    const records = [
      {
        id: '11111111-1111-1111-1111-111111111111',
        record: {
          cascadeId: '11111111-1111-1111-1111-111111111111',
          workspace: 'milet-obsidian-prism',
          lastModifiedSec: Math.floor(nowMs / 1000),
          days: {
            '2026-12-24': {
              calls: 10, input: 100_000, cacheRead: 900_000, cacheWrite: 0, output: 20_000, total: 1_020_000,
              hours: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 6, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
              models: {
                'Gemini Neon': { calls: 10, input: 100_000, cacheRead: 900_000, cacheWrite: 0, output: 20_000, total: 1_020_000 },
              },
            },
            '2026-12-25': {
              calls: 5, input: 50_000, cacheRead: 450_000, cacheWrite: 0, output: 10_000, total: 510_000,
              hours: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
              models: {
                'Claude Sonnet 4.6': { calls: 5, input: 50_000, cacheRead: 450_000, cacheWrite: 0, output: 10_000, total: 510_000 },
              },
            },
          },
        },
      },
    ];

    const quotaGroups = [
      {
        id: 'gemini-pro',
        name: 'Gemini',
        windows: {
          '5h': { available: true, remaining: 0.82, resetAt: new Date(nowMs + 3 * 3600_000).toISOString() },
          weekly: { available: true, remaining: 0.65, resetAt: new Date(nowMs + 2 * 86400_000).toISOString() },
        },
      },
    ];

    const snap = aggregateStatsSnapshot({ records, quotaGroups, range: 'cycle', nowMs });
    assert.equal(snap.kpis.calls, 15);
    assert.equal(snap.kpis.totalTokens, 1_530_000);
    assert.ok(snap.kpis.cacheHitRate > 0.85);
    assert.ok(snap.kpis.costUsd > 0);
    assert.equal(snap.models.length, 2);
    assert.equal(snap.projects.length, 1);
    assert.equal(snap.projects[0].project, 'milet-obsidian-prism');
    assert.ok(snap.heatmap.days.length >= 2);
    assert.equal(snap.modelHealth.length, 2);
    assert.equal(snap.requestEvents.length, 2);
    assert.equal(snap.quota.length, 1);
    assert.ok(snap.pricing.length >= DEFAULT_MODEL_PRICING.length);

    // Today range produces 1 day with 24 hourly buckets and live models drive pricing table
    const todaySnap = aggregateStatsSnapshot({
      records,
      quotaGroups,
      liveModels: ['Gemini Neon (High)', 'Gemini Neon (Medium)', 'Claude Sonnet 4.6 (Thinking)'],
      range: 'today',
      nowMs,
    });
    assert.equal(todaySnap.heatmap.days.length, 1);
    assert.equal(todaySnap.heatmap.cells[0].length, 24);
    assert.ok(todaySnap.pricing.some((p) => p.label === 'Gemini Neon' && p.isLive === true));
    assert.ok(todaySnap.pricing.some((p) => p.label === 'Claude Sonnet 4.6' && p.isLive === true));
  });

  it('handles stats RPC actions cleanly without telemetry', async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-stats-rpc-'));
    try {
      const ctx = { rpc: { telemetrySubsystem: { resolveDataDir: () => tmpDir, isDisabled: () => true } } };
      const p1 = await handleStatsDashboardAction('stats-prefs-get', {}, ctx);
      assert.equal(p1.ok, true);
      assert.equal(p1.prefs.currency, 'USD');

      const s1 = await handleStatsDashboardAction('stats-snapshot', { range: '7d' }, ctx);
      assert.equal(s1.ok, true);
      assert.equal(s1.snapshot.range, '7d');
      assert.equal(s1.snapshot.kpis.calls, 0);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('builds the on-demand stats dashboard bundle expression cleanly', () => {
    const expr = buildStatsDashboardBundleExpression({ noCache: true });
    assert.equal(typeof expr, 'string');
    assert.ok(expr.length > 4000, 'Expected non-empty stats dashboard bundle');
    assert.ok(expr.includes('__agPrismStatsDashboard'));
    assert.ok(expr.includes('__agPrismStatsArchivedTab'));
    assert.ok(!expr.includes('innerHTML'), 'Bundle must contain 0 innerHTML');
  });

  it('groups archived user conversations by project and runs bounded batch deletion', async () => {
    const archivedMod = require('../vendor/stats-dashboard/stats-tab-archived.js');
    const projects = archivedMod.extractProjectsFromCatalog([
      {
        project: {
          id: 'proj-alpha',
          name: 'Alpha Repo',
          projectResources: { resources: [{ type: { case: 'folderUri', value: 'file:///c%3A/Dev/Alpha' } }] },
        },
      },
    ]);
    assert.equal(projects.length, 1);

    const summaries = {
      'c-1': { archived: true, summary: 'Old Alpha Chat', projectId: 'proj-alpha', lastModifiedTime: 1700000010, stepCount: 6 },
      'c-2': { annotations: { archived: true, title: 'Alpha via URI' }, workspaces: [{ workspaceFolderAbsoluteUri: 'file:///c%3A/Dev/Alpha' }], lastModifiedTime: 1700000020 },
      'c-3': { archived: true, summary: 'Loose Repo Chat', workspaces: ['file:///c%3A/Dev/BetaRepo'], lastModifiedTime: 1700000015 },
      'c-4': { archived: true, summary: 'No Project Chat', lastModifiedTime: 1700000005 },
      'c-active': { archived: false, summary: 'Active Chat', projectId: 'proj-alpha' },
      'c-sub': { archived: true, summary: 'Subagent', trajectoryMetadata: { parentConversationId: 'c-1' } },
      'c-del': { archived: true, deleted: true, summary: 'Already Deleted' },
    };

    const { groups, allItems } = archivedMod.collectArchivedByProject({
      projects,
      summaries,
      untitledLabel: '未命名',
      unassignedLabel: '未归属项目',
    });
    assert.equal(allItems.length, 4);
    assert.equal(groups.length, 3);
    assert.equal(groups[0].id, 'proj-alpha');
    assert.equal(groups[0].items.length, 2);
    assert.equal(groups[0].items[0].cascadeId, 'c-2');
    assert.equal(groups[1].name, 'BetaRepo');
    assert.equal(groups[2].id, archivedMod.UNASSIGNED_ID);

    const progress = [];
    const batchRes = await archivedMod.runWithConcurrency(
      ['c-1', 'c-2', 'c-3'],
      2,
      async (id) => ({ ok: id !== 'c-2' }),
      (done, total) => progress.push([done, total])
    );
    assert.deepEqual(batchRes.succeeded.sort(), ['c-1', 'c-3']);
    assert.deepEqual(batchRes.failed, ['c-2']);
    assert.equal(progress.length, 3);
    assert.deepEqual(progress[progress.length - 1], [3, 3]);
  });
});
