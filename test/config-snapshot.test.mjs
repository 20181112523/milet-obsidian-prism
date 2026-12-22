import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  SNAPSHOT_MAX_COUNT,
  createSnapshot,
  deleteSnapshot,
  listSnapshots,
} from '../src/daemon/config-snapshot-service.mjs';
import { handleSnapshotAndResetAction } from '../src/daemon/prism-dock-reset.mjs';
import { disableModule } from '../src/daemon/module-lifecycle-service.mjs';

function makeTmpDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'prism-snap-test-'));
}

test('config-snapshot: custom name, max 5 rolling cap, and deleteSnapshot', () => {
  const dir = makeTmpDir();
  try {
    for (let i = 1; i <= SNAPSHOT_MAX_COUNT + 2; i += 1) {
      createSnapshot(dir, `preset-${i}`, { palette: 'obsidian', step: i });
    }
    const list = listSnapshots(dir);
    assert.equal(list.length, SNAPSHOT_MAX_COUNT);
    assert.equal(list[0].reason, `preset-${SNAPSHOT_MAX_COUNT + 2}`);

    const targetId = list[1].id;
    const delRes = deleteSnapshot(dir, targetId);
    assert.equal(delRes.ok, true);
    assert.equal(delRes.id, targetId);

    const after = listSnapshots(dir);
    assert.equal(after.length, SNAPSHOT_MAX_COUNT - 1);
    assert.equal(after.some((s) => s.id === targetId), false);

    assert.throws(() => deleteSnapshot(dir, targetId), /Snapshot not found/);
    assert.throws(() => deleteSnapshot(dir, '../config'), /Invalid snapshot id/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('prism-dock-reset: snapshot-create with custom reason and snapshot-delete RPC', async () => {
  const dir = makeTmpDir();
  try {
    const env = { baseDir: dir, readConfig: () => ({ palette: 'obsidian' }) };
    const created = await handleSnapshotAndResetAction('snapshot-create', { reason: '日常深色档' }, env);
    assert.equal(created.ok, true);
    assert.equal(created.snapshot.reason, '日常深色档');

    const listed = await handleSnapshotAndResetAction('snapshot-list', {}, env);
    assert.equal(listed.ok, true);
    assert.equal(listed.snapshots.length, 1);
    assert.equal(listed.snapshots[0].reason, '日常深色档');

    const missingId = await handleSnapshotAndResetAction('snapshot-delete', {}, env);
    assert.equal(missingId.ok, false);
    assert.equal(missingId.code, 'snapshot_id_required');

    const deleted = await handleSnapshotAndResetAction('snapshot-delete', { id: created.id }, env);
    assert.equal(deleted.ok, true);
    assert.equal(deleted.id, created.id);

    const afterList = await handleSnapshotAndResetAction('snapshot-list', {}, env);
    assert.equal(afterList.snapshots.length, 0);

    const notFound = await handleSnapshotAndResetAction('snapshot-delete', { id: created.id }, env);
    assert.equal(notFound.ok, false);
    assert.equal(notFound.code, 'snapshot_not_found');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('disableModule and config-reset create 0 automatic snapshots while manual snapshot-create still works', async () => {
  const dir = makeTmpDir();
  try {
    let cfg = { palette: 'obsidian', hiddenDockTabs: '', features: { wallpaper: true, mascot: true, ai: true } };
    const env = { baseDir: dir, readConfig: () => cfg, refresh: async () => true };

    const disAi = disableModule(dir, 'ai', cfg);
    assert.equal(disAi.ok, true);
    assert.equal(disAi.snapshotId, null);
    cfg = disAi.config;

    const disWp = disableModule(dir, 'wallpaper', cfg);
    assert.equal(disWp.ok, true);
    assert.equal(disWp.snapshotId, null);
    cfg = disWp.config;

    const resetRes = await handleSnapshotAndResetAction('config-reset', {}, env);
    assert.equal(resetRes.ok, true);
    assert.equal(resetRes.snapshotId, null);
    assert.equal(listSnapshots(dir).length, 0, 'Automatic actions must create 0 snapshots');

    const manual = await handleSnapshotAndResetAction('snapshot-create', { reason: '手动备份' }, env);
    assert.equal(manual.ok, true);
    assert.equal(listSnapshots(dir).length, 1);
    assert.equal(listSnapshots(dir)[0].reason, '手动备份');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
