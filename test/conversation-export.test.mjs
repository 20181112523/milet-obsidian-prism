import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { exportConversationMarkdown, buildExportFilename, isValidConversationId } from '../src/daemon/conversation-export.mjs';

const require = createRequire(import.meta.url);
const schema = require('../src/config/schema.cjs');
const uiMod = require('../src/runtime/conversation-export.js');

test('schema validates conversationExport and defaults to on', () => {
  assert.equal(schema.DEFAULT_CONFIG.conversationExport, 'on');
  assert.equal(schema.validateConfigEntry('conversationExport', 'on'), true);
  assert.equal(schema.validateConfigEntry('conversationExport', 'off'), true);
  assert.equal(schema.validateConfigEntry('conversationExport', 'bad'), false);
});

test('isValidConversationId blocks path traversal and accepts UUIDs', () => {
  assert.equal(isValidConversationId('71b5899b-c252-4e00-8c81-2c11f6c8e076'), true);
  assert.equal(isValidConversationId('../secret'), false);
  assert.equal(isValidConversationId('a/b/c'), false);
  assert.equal(isValidConversationId('short'), false);
});

test('exportConversationMarkdown parses transcript, hydrates truncated content, and respects options', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-exp-'));
  try {
    const cid = '11111111-2222-3333-4444-555555555555';
    const logsDir = path.join(tmpDir, 'brain', cid, '.system_generated', 'logs');
    fs.mkdirSync(logsDir, { recursive: true });

    const compactLines = [
      JSON.stringify({
        step_index: 0,
        type: 'USER_INPUT',
        content: '<USER_REQUEST>\nHello **world**\n</USER_REQUEST>\n<ADDITIONAL_METADATA>ignore</ADDITIONAL_METADATA>',
      }),
      JSON.stringify({
        step_index: 1,
        type: 'PLANNER_RESPONSE',
        model: 'gemini-4-neon',
        input_tokens: 100,
        cache_read_tokens: 50,
        output_tokens: 20,
        thinking: 'Checking details </details> carefully.',
        tool_calls: [{ name: 'read_file', args: { Path: 'a.js' } }],
        content: 'truncated...',
        truncated_fields: ['content'],
      }),
      JSON.stringify({
        step_index: 2,
        type: 'USER_INPUT',
        content: 'The following is a <SYSTEM_MESSAGE>\nBackground task done\n</SYSTEM_MESSAGE>',
      }),
    ];
    const fullLines = [
      compactLines[0],
      JSON.stringify({
        step_index: 1,
        type: 'PLANNER_RESPONSE',
        content: 'Here is code:\n```js\nconsole.log(1);',
      }),
    ];
    fs.writeFileSync(path.join(logsDir, 'transcript.jsonl'), compactLines.join('\n') + '\n', 'utf8');
    fs.writeFileSync(path.join(logsDir, 'transcript_full.jsonl'), fullLines.join('\n') + '\n', 'utf8');

    const now = new Date('2026-12-21T15:30:00');
    const basic = exportConversationMarkdown(cid, { appDataDir: tmpDir, title: 'My: Test / Chat', now });
    assert.equal(basic.ok, true);
    assert.equal(basic.turnCount, 1);
    assert.match(basic.filename, /^My-Test-Chat-20261221-1530\.md$/);
    assert.match(basic.markdown, /# My: Test \/ Chat/);
    assert.match(basic.markdown, /## User\n\nHello \*\*world\*\*/);
    assert.match(basic.markdown, /console\.log\(1\);\n```/);
    assert.doesNotMatch(basic.markdown, /<details><summary>Thinking<\/summary>/);
    assert.doesNotMatch(basic.markdown, /### Tools/);
    assert.doesNotMatch(basic.markdown, /Background task done/);

    const full = exportConversationMarkdown(cid, {
      appDataDir: tmpDir,
      includeTools: true,
      includeThinking: true,
      now,
    });
    assert.equal(full.ok, true);
    assert.match(full.markdown, /<details><summary>Thinking<\/summary>[\s\S]*&lt;\/details&gt;/);
    assert.match(full.markdown, /### Tools\n\n- `read_file`: `a\.js`/);
    assert.match(full.markdown, /> Turn 1 \| Tokens: 170 \(in: 100, cache: 50, out: 20\) \| Model: gemini-4-neon/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('exportConversationMarkdown handles invalid ID and missing transcript', () => {
  const bad = exportConversationMarkdown('../bad');
  assert.equal(bad.ok, false);
  assert.equal(bad.code, 'INVALID_CONVERSATION_ID');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'prism-exp-empty-'));
  try {
    const empty = exportConversationMarkdown('aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee', { appDataDir: tmpDir });
    assert.equal(empty.ok, false);
    assert.equal(empty.code, 'EMPTY_CONVERSATION');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('buildExportFilename sanitizes unsafe filename characters', () => {
  const name = buildExportFilename('A<b>C:D"E/F\\G|H?I*J', '12345678-aaaa', new Date('2026-01-02T03:04:00'));
  assert.equal(name, 'A-b-C-D-E-F-G-H-I-J-20260102-0304.md');
});

test('extractConvIdFromPath extracts conversation UUID from /c/<id>', () => {
  assert.equal(uiMod.extractConvIdFromPath('/c/71b5899b-c252-4e00-8c81-2c11f6c8e076'), '71b5899b-c252-4e00-8c81-2c11f6c8e076');
  assert.equal(uiMod.extractConvIdFromPath('/'), '');
  assert.equal(uiMod.extractConvIdFromPath('/settings'), '');
});
