import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createLlmProfilesService } from '../src/daemon/llm-profiles-service.mjs';
import { MCP_SERVER_KEY, SKILL_FILE_REL, syncSubagentPluginFiles } from '../src/daemon/subagent-plugin-sync.mjs';
import { executeWorkspaceTool, getWorkspaceToolDefinitions, resolveEffectivePermission } from '../src/daemon/subagent-tools.mjs';
import { createSubagentRunner } from '../src/daemon/subagent-runner.mjs';
import { createSubagentMcpHandler, SUBAGENT_MCP_TOOLS } from '../src/daemon/subagent-mcp.mjs';

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function seedProfileAndConfig(dir, { enabled = true, permission = 'workspace-write', allowOverride = false, effort = '' } = {}) {
  const svc = createLlmProfilesService({ configDir: dir });
  const saved = svc.saveProfile({
    id: 'p1',
    name: 'Test OpenAI',
    protocol: 'openai-compat',
    baseUrl: 'https://api.example.com/v1',
    apiKey: 'sk-test-1234567890',
    defaultModel: 'gpt-test',
    models: ['gpt-test', 'gpt-alt'],
    enabled: true,
  });
  assert.equal(saved.ok, true);
  const bound = svc.saveBindings({
    subagent: { enabled: true, profileId: 'p1', modelOverride: '' },
  });
  assert.equal(bound.ok, true);
  fs.writeFileSync(
    path.join(dir, 'config.json'),
    JSON.stringify({
      externalSubagents: enabled ? 'on' : 'off',
      externalSubagentPermission: permission,
      externalSubagentAllowOverride: allowOverride ? 'on' : 'off',
      externalSubagentEffort: effort,
      features: { ai: true },
    }),
    'utf8'
  );
}

test('1. Dynamic MCP & Skill sync creates files when enabled and removes cleanly without touching unrelated MCP servers when disabled', () => {
  const pluginDir = makeTempDir('prism-sa-plugin-');
  const configDir = makeTempDir('prism-sa-cfg-');
  try {
    // Seed an unrelated MCP server to verify non-destructive merge/removal
    fs.writeFileSync(
      path.join(pluginDir, 'mcp_config.json'),
      JSON.stringify({ mcpServers: { other_tool: { command: 'node', args: ['other.js'] } } }, null, 2),
      'utf8'
    );

    const onRes = syncSubagentPluginFiles({ pluginDir, configDir, enabled: true });
    assert.equal(onRes.ok, true);
    assert.equal(onRes.enabled, true);
    const mcpOn = JSON.parse(fs.readFileSync(path.join(pluginDir, 'mcp_config.json'), 'utf8'));
    assert.ok(mcpOn.mcpServers.other_tool, 'unrelated MCP server preserved');
    assert.equal(mcpOn.mcpServers[MCP_SERVER_KEY].command, 'node');
    assert.deepEqual(mcpOn.mcpServers[MCP_SERVER_KEY].args, ['./src/daemon/subagent-mcp.mjs']);
    assert.equal(mcpOn.mcpServers[MCP_SERVER_KEY].env.PRISM_CONFIG_DIR, configDir);
    assert.equal(fs.existsSync(path.join(pluginDir, SKILL_FILE_REL)), true);

    // Disable: removes prism_subagent and SKILL.md while preserving other_tool
    const offRes = syncSubagentPluginFiles({ pluginDir, configDir, enabled: false });
    assert.equal(offRes.ok, true);
    assert.equal(offRes.enabled, false);
    const mcpOff = JSON.parse(fs.readFileSync(path.join(pluginDir, 'mcp_config.json'), 'utf8'));
    assert.ok(mcpOff.mcpServers.other_tool);
    assert.equal(mcpOff.mcpServers[MCP_SERVER_KEY], undefined);
    assert.equal(fs.existsSync(path.join(pluginDir, SKILL_FILE_REL)), false);
    assert.equal(fs.existsSync(path.join(pluginDir, 'skills')), false);

    // Fresh dir with no other MCP servers: disabling deletes mcp_config.json completely
    const cleanDir = makeTempDir('prism-sa-clean-');
    try {
      syncSubagentPluginFiles({ pluginDir: cleanDir, configDir, enabled: true });
      assert.equal(fs.existsSync(path.join(cleanDir, 'mcp_config.json')), true);
      syncSubagentPluginFiles({ pluginDir: cleanDir, configDir, enabled: false });
      assert.equal(fs.existsSync(path.join(cleanDir, 'mcp_config.json')), false);
    } finally {
      fs.rmSync(cleanDir, { recursive: true, force: true });
    }
  } finally {
    fs.rmSync(pluginDir, { recursive: true, force: true });
    fs.rmSync(configDir, { recursive: true, force: true });
  }
});

test('2. Disabled state immediately blocks all subagent calls with zero LLM invocations and supports dynamic hot toggle', async () => {
  const cfgDir = makeTempDir('prism-sa-hot-');
  let llmCalls = 0;
  try {
    seedProfileAndConfig(cfgDir, { enabled: false });
    const runner = createSubagentRunner({
      configDir: cfgDir,
      llmTurnFn: async () => {
        llmCalls += 1;
        return { text: 'ok', toolCalls: [], usage: { inputTokens: 10, outputTokens: 5 }, finishReason: 'stop' };
      },
    });

    const listedOff = runner.listWorkers();
    assert.equal(listedOff.ok, true);
    assert.equal(listedOff.enabled, false);
    const askOff = await runner.ask({ prompt: 'hi' });
    assert.equal(askOff.ok, false);
    assert.equal(askOff.code, 'disabled');
    const runOff = await runner.runWorker({ prompt: 'hi', cwd: cfgDir });
    assert.equal(runOff.ok, false);
    assert.equal(runOff.code, 'disabled');
    assert.equal(llmCalls, 0);

    // Hot-enable in config.json without recreating runner
    fs.writeFileSync(path.join(cfgDir, 'config.json'), JSON.stringify({ externalSubagents: 'on', features: { ai: true } }), 'utf8');
    const listedOn = runner.listWorkers();
    assert.equal(listedOn.enabled, true);
    const askOn = await runner.ask({ prompt: 'hello' });
    assert.equal(askOn.ok, true);
    assert.equal(askOn.text, 'ok');
    assert.equal(llmCalls, 1);
  } finally {
    fs.rmSync(cfgDir, { recursive: true, force: true });
  }
});

test('3. Permission ceiling, workspace path containment, and Direct-API autonomous tool loop with touchedFiles & override lock', async () => {
  const cfgDir = makeTempDir('prism-sa-loop-cfg-');
  const wsDir = makeTempDir('prism-sa-loop-ws-');
  try {
    fs.writeFileSync(path.join(wsDir, 'sample.txt'), 'hello world\n', 'utf8');
    seedProfileAndConfig(cfgDir, { enabled: true, permission: 'workspace-write', allowOverride: false, effort: 'low' });

    assert.equal(resolveEffectivePermission('workspace-exec', 'workspace-write'), 'workspace-write');
    assert.equal(getWorkspaceToolDefinitions('read-only').map((t) => t.name).includes('edit_file'), false);
    assert.equal(getWorkspaceToolDefinitions('workspace-write').map((t) => t.name).includes('run_command'), false);

    // Path traversal blocked
    const escRes = await executeWorkspaceTool({ name: 'read_file', args: { path: '../../etc/passwd' }, workspaceRoot: wsDir, permission: 'read-only' });
    assert.equal(escRes.ok, false);

    // Mock 2-step Direct-API loop: step 1 calls edit_file, step 2 returns final text
    let turnIdx = 0;
    const seenArgs = [];
    const runner = createSubagentRunner({
      configDir: cfgDir,
      llmTurnFn: async (req) => {
        seenArgs.push({ model: req.model, effort: req.reasoningEffort });
        turnIdx += 1;
        if (turnIdx === 1) {
          return {
            text: '',
            toolCalls: [{ id: 'tc1', name: 'edit_file', arguments: { path: 'sample.txt', target: 'world', replacement: 'prism' } }],
            usage: { inputTokens: 40, outputTokens: 20 },
            finishReason: 'tool_calls',
          };
        }
        return { text: 'Updated sample.txt', toolCalls: [], usage: { inputTokens: 60, outputTokens: 15 }, finishReason: 'stop' };
      },
    });

    const res = await runner.runWorker({
      prompt: 'Replace world with prism in sample.txt',
      cwd: wsDir,
      target: 'p1::gpt-alt',
      reasoningEffort: 'high',
      permission: 'workspace-exec',
    });
    assert.equal(res.ok, true);
    assert.equal(res.status, 'completed');
    assert.equal(res.targetLocked, true);
    assert.equal(res.effortLocked, true);
    assert.equal(res.permission, 'workspace-write');
    assert.equal(seenArgs[0].model, 'gpt-test');
    assert.equal(seenArgs[0].effort, 'low');
    assert.equal(fs.readFileSync(path.join(wsDir, 'sample.txt'), 'utf8'), 'hello prism\n');
    assert.equal(res.touchedFiles.length, 1);
    assert.equal(res.touchedFiles[0].path, 'sample.txt');

    // MCP JSON-RPC handler verification
    const handle = createSubagentMcpHandler(runner);
    const init = await handle({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });
    assert.equal(init.result.serverInfo.name, 'prism_subagent');
    const tools = await handle({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
    assert.equal(tools.result.tools.length, SUBAGENT_MCP_TOOLS.length);
    const callRes = await handle({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'subagent_list_workers', arguments: {} } });
    const parsed = JSON.parse(callRes.result.content[0].text);
    assert.equal(parsed.ok, true);
    assert.equal(parsed.enabled, true);
    assert.equal(parsed.recentWorkers.length, 1);
  } finally {
    fs.rmSync(cfgDir, { recursive: true, force: true });
    fs.rmSync(wsDir, { recursive: true, force: true });
  }
});
