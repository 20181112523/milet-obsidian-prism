// Obsidian Prism — Zero-Dependency Stdio MCP Server for Direct-API External Subagent (L3 daemon)
// Supports both newline-delimited JSON-RPC 2.0 and Content-Length framed MCP stdio transport.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createSubagentRunner } from './subagent-runner.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = path.resolve(__dirname, '..', '..');
const PROTOCOL_VERSION = '2024-11-05';

function readVersion() {
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(PLUGIN_ROOT, 'package.json'), 'utf8'));
    if (typeof pkg?.version === 'string' && pkg.version.trim()) return pkg.version.trim();
  } catch {}
  return '1.1.1';
}

export const SERVER_INFO = Object.freeze({
  name: 'prism_subagent',
  version: readVersion(),
});

export const SUBAGENT_MCP_TOOLS = Object.freeze([
  {
    name: 'subagent_list_workers',
    description:
      'Inspect whether Obsidian Prism external subagents are enabled in Dock > AI Settings, view the configured Direct-API profile/model, permission ceiling, override lock, and active/recent sessions.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
  },
  {
    name: 'subagent_ask',
    description:
      'Send a fast single-turn question or second-opinion request to the user-configured Direct-API model in Obsidian Prism. Returns disabled notice when turned off in Dock > AI.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Question or prompt to send.' },
        systemPrompt: { type: 'string', description: 'Optional system instruction.' },
        target: { type: 'string', description: 'Optional <profileId>::<model> override (requires Allow Model Override enabled in Dock > AI).' },
        reasoningEffort: { type: 'string', description: 'Optional effort: none, low, medium, high, xhigh.' },
        timeoutMs: { type: 'integer', description: 'Optional timeout in milliseconds.' },
      },
      required: ['prompt'],
      additionalProperties: false,
    },
  },
  {
    name: 'subagent_run',
    description:
      'Run an autonomous Direct-API workspace subagent with local workspace tools gated by Dock permission ceiling. Supports background execution (async/waitMs), waitOnly polling, and sessionId follow-up.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Task prompt (omit when waitOnly: true).' },
        cwd: { type: 'string', description: 'Absolute workspace directory path (omit when waitOnly: true).' },
        sessionId: { type: 'string', description: 'Optional existing sessionId for follow-up or waitOnly.' },
        role: { type: 'string', description: 'Optional short role label (e.g. "Code Reviewer").' },
        permission: { type: 'string', enum: ['read-only', 'workspace-write', 'workspace-exec'] },
        target: { type: 'string', description: 'Optional <profileId>::<model> override.' },
        reasoningEffort: { type: 'string', description: 'Optional effort: none, low, medium, high, xhigh.' },
        maxSteps: { type: 'integer', description: 'Max autonomous tool-loop steps (default 24, max 60).' },
        waitMs: { type: 'integer', description: 'Max milliseconds to wait before returning stillRunning.' },
        async: { type: 'boolean', description: 'Return immediately with sessionId while running in background.' },
        waitOnly: { type: 'boolean', description: 'Continue waiting on an existing sessionId without restarting.' },
      },
      additionalProperties: false,
    },
  },
  {
    name: 'subagent_wait',
    description: 'Inspect or wait for one or more background subagent sessions.',
    inputSchema: {
      type: 'object',
      properties: {
        sessionIds: { type: 'array', items: { type: 'string' }, description: 'Session IDs to inspect or wait for.' },
        until: { type: 'string', enum: ['all', 'any'], description: 'Wait until all or any session completes.' },
        waitMs: { type: 'integer', description: 'Bounded wait duration in ms (0 to inspect immediately).' },
      },
      required: ['sessionIds'],
      additionalProperties: false,
    },
  },
]);

export function createSubagentMcpHandler(runner) {
  return async function handleJsonRpc(msg) {
    if (!msg || typeof msg !== 'object') return null;
    const { id, method, params } = msg;
    const isNotification = id === undefined || id === null;

    const reply = (result) => (isNotification ? null : { jsonrpc: '2.0', id, result });
    const fail = (code, message) => (isNotification ? null : { jsonrpc: '2.0', id, error: { code, message } });

    if (method === 'initialize') {
      return reply({
        protocolVersion: PROTOCOL_VERSION,
        capabilities: { tools: {} },
        serverInfo: SERVER_INFO,
      });
    }
    if (method === 'notifications/initialized') return null;
    if (method === 'ping') return reply({});
    if (method === 'tools/list') return reply({ tools: SUBAGENT_MCP_TOOLS });

    if (method === 'tools/call') {
      const name = String(params?.name || '').trim();
      const args = params?.arguments && typeof params.arguments === 'object' ? params.arguments : {};
      let payload;
      try {
        if (name === 'subagent_list_workers') payload = runner.listWorkers();
        else if (name === 'subagent_ask') payload = await runner.ask(args);
        else if (name === 'subagent_run') payload = await runner.runWorker(args);
        else if (name === 'subagent_wait') payload = await runner.waitWorkers(args);
        else return fail(-32601, `Unknown tool: ${name}`);
      } catch (err) {
        payload = { ok: false, code: 'internal_error', error: String(err?.message || err) };
      }
      return reply({
        content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
        isError: payload?.ok === false,
      });
    }

    return fail(-32601, `Method not found: ${String(method || '')}`);
  };
}

function startStdioServer() {
  const configDir = (process.env.PRISM_CONFIG_DIR || '').trim() || PLUGIN_ROOT;
  const runner = createSubagentRunner({ configDir });
  const handleJsonRpc = createSubagentMcpHandler(runner);

  let buf = Buffer.alloc(0);
  let useContentLength = false;

  const sendMessage = (obj) => {
    if (!obj) return;
    const raw = JSON.stringify(obj);
    if (useContentLength) {
      const bytes = Buffer.byteLength(raw, 'utf8');
      process.stdout.write(`Content-Length: ${bytes}\r\n\r\n${raw}`);
    } else {
      process.stdout.write(`${raw}\n`);
    }
  };

  const dispatchRaw = (jsonStr) => {
    let parsed;
    try { parsed = JSON.parse(jsonStr); } catch { return; }
    Promise.resolve(handleJsonRpc(parsed)).then(sendMessage, (err) => {
      if (parsed && parsed.id !== undefined && parsed.id !== null) {
        sendMessage({ jsonrpc: '2.0', id: parsed.id, error: { code: -32603, message: String(err?.message || err) } });
      }
    });
  };

  const pump = () => {
    while (buf.length > 0) {
      const head = buf.slice(0, 64).toString('ascii');
      if (/^Content-Length:/i.test(head)) {
        useContentLength = true;
        const sep = buf.indexOf('\r\n\r\n');
        if (sep === -1) return;
        const headerText = buf.slice(0, sep).toString('ascii');
        const m = headerText.match(/Content-Length:\s*(\d+)/i);
        if (!m) { buf = buf.slice(sep + 4); continue; }
        const len = Number(m[1]);
        const bodyStart = sep + 4;
        if (buf.length < bodyStart + len) return;
        const bodyStr = buf.slice(bodyStart, bodyStart + len).toString('utf8');
        buf = buf.slice(bodyStart + len);
        dispatchRaw(bodyStr);
        continue;
      }
      const nl = buf.indexOf('\n');
      if (nl === -1) return;
      const line = buf.slice(0, nl).toString('utf8').trim();
      buf = buf.slice(nl + 1);
      if (line) dispatchRaw(line);
    }
  };

  process.stdin.on('data', (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    pump();
  });
  process.stdin.on('end', () => process.exit(0));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  startStdioServer();
}
