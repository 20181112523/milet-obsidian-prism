// Obsidian Prism -- Conversation Markdown Exporter (src/daemon/conversation-export.mjs)
// Read-only transcript.jsonl / transcript_full.jsonl parser (zero SQLite / state.vscdb access).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

export const MAX_EXPORT_TRANSCRIPT_BYTES = 32 * 1024 * 1024;
const CONV_ID_RE = /^[0-9a-zA-Z_-]{8,64}$/;

export function getDefaultAppDataDir() {
  return path.join(os.homedir(), '.gemini', 'antigravity');
}

export function isValidConversationId(id) {
  return typeof id === 'string' && CONV_ID_RE.test(id) && !id.includes('..');
}

function readTranscriptFileSafe(filePath) {
  let st;
  try {
    st = fs.lstatSync(filePath);
  } catch {
    return '';
  }
  if (!st.isFile() || st.isSymbolicLink()) return '';
  if (st.size > MAX_EXPORT_TRANSCRIPT_BYTES) {
    throw Object.assign(new Error('Transcript exceeds 32 MiB export limit'), { code: 'TRANSCRIPT_TOO_LARGE' });
  }
  return fs.readFileSync(filePath, 'utf8');
}

function parseJsonlLines(text) {
  const steps = [];
  if (!text) return steps;
  const lines = text.split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    try {
      const obj = JSON.parse(line);
      if (obj && typeof obj === 'object') steps.push(obj);
    } catch {}
  }
  return steps;
}

function extractUserPrompt(rawContent) {
  if (typeof rawContent !== 'string') return '';
  const text = rawContent.trim();
  if (!text) return '';
  const reqMatch = text.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/i);
  if (reqMatch) return reqMatch[1].trim();
  // Skip pure system notifications without user request
  if (/^<SYSTEM_MESSAGE>[\s\S]*<\/SYSTEM_MESSAGE>$/i.test(text)) return '';
  if (/^The following is a <SYSTEM_MESSAGE>/i.test(text)) return '';
  // Strip trailing metadata / settings blocks if present
  return text
    .replace(/<CONTEXT_SUMMARY>[\s\S]*?<\/CONTEXT_SUMMARY>/gi, '')
    .replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/gi, '')
    .replace(/<USER_SETTINGS_CHANGE>[\s\S]*?<\/USER_SETTINGS_CHANGE>/gi, '')
    .trim();
}

function closeUnbalancedFences(text) {
  if (typeof text !== 'string' || !text.includes('```')) return text || '';
  const lines = text.split(/\r?\n/);
  let openFence = null;
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)(`{3,}|~{3,})/);
    if (!m) continue;
    const marker = m[2];
    if (!openFence) {
      openFence = marker[0].repeat(marker.length);
    } else if (marker[0] === openFence[0] && marker.length >= openFence.length && /^\s*$/.test(lines[i].slice(m[0].length))) {
      openFence = null;
    }
  }
  return openFence ? `${text}\n${openFence}` : text;
}

function formatInlineCode(str) {
  const s = String(str || '').replace(/[\r\n]+/g, ' ').trim();
  if (!s.includes('`')) return `\`${s}\``;
  return `\`\` ${s} \`\``;
}

function formatToolCall(call) {
  if (!call || typeof call !== 'object') return '';
  const name = String(call.name || call.tool_name || 'tool').trim();
  let summary = '';
  if (call.args && typeof call.args === 'object') {
    const pick = call.args.toolSummary || call.args.Path || call.args.path || call.args.CommandLine || call.args.query || '';
    if (pick) summary = String(pick).replace(/^"+|"+$/g, '').replace(/\s+/g, ' ').trim();
  }
  if (!summary) return `- ${formatInlineCode(name)}`;
  const clamped = summary.length > 140 ? `${summary.slice(0, 139)}…` : summary;
  return `- ${formatInlineCode(name)}: ${formatInlineCode(clamped)}`;
}

function formatTimestamp(now) {
  const d = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function buildExportFilename(title, conversationId, now = new Date()) {
  const d = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  const rawBase = String(title || '').trim() || `conversation-${String(conversationId || '').slice(0, 8)}`;
  const safeBase = rawBase
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, ' ')
    .replace(/\s+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || `conversation-${String(conversationId || '').slice(0, 8)}`;
  return `${safeBase}-${stamp}.md`;
}

function hydrateTruncatedSteps(steps, fullPath) {
  const needFull = steps.some(
    (s) => (s.type === 'USER_INPUT' || s.type === 'PLANNER_RESPONSE') &&
      Array.isArray(s.truncated_fields) &&
      (s.truncated_fields.includes('content') || s.truncated_fields.includes('thinking'))
  );
  if (!needFull) return steps;
  let fullText = '';
  try {
    fullText = readTranscriptFileSafe(fullPath);
  } catch {
    return steps;
  }
  if (!fullText) return steps;
  const fullByIndex = new Map();
  for (const fsStep of parseJsonlLines(fullText)) {
    if (Number.isInteger(fsStep.step_index)) fullByIndex.set(fsStep.step_index, fsStep);
  }
  return steps.map((s) => {
    if (!Array.isArray(s.truncated_fields) || !Number.isInteger(s.step_index)) return s;
    const full = fullByIndex.get(s.step_index);
    if (!full) return s;
    return { ...s, content: full.content ?? s.content, thinking: full.thinking ?? s.thinking };
  });
}

function buildTurnsFromSteps(steps) {
  const turns = [];
  let cur = null;
  let lastModel = '';

  for (let i = 0; i < steps.length; i++) {
    const s = steps[i];
    if (s.type === 'USER_INPUT') {
      const prompt = extractUserPrompt(s.content);
      if (!prompt) continue;
      cur = {
        turnNumber: turns.length + 1,
        prompt,
        assistantMessages: [],
        thinkingBlocks: [],
        toolCalls: [],
        inputTokens: 0,
        cacheReadTokens: 0,
        outputTokens: 0,
        model: '',
      };
      turns.push(cur);
      continue;
    }
    if (s.type === 'PLANNER_RESPONSE') {
      if (!cur) {
        cur = {
          turnNumber: turns.length + 1,
          prompt: '',
          assistantMessages: [],
          thinkingBlocks: [],
          toolCalls: [],
          inputTokens: 0,
          cacheReadTokens: 0,
          outputTokens: 0,
          model: '',
        };
        turns.push(cur);
      }
      if (typeof s.model === 'string' && s.model.trim()) {
        cur.model = s.model.trim();
        lastModel = cur.model;
      }
      if (Number.isFinite(s.input_tokens)) cur.inputTokens += s.input_tokens;
      if (Number.isFinite(s.cache_read_tokens)) cur.cacheReadTokens += s.cache_read_tokens;
      if (Number.isFinite(s.output_tokens)) cur.outputTokens += s.output_tokens;
      if (typeof s.thinking === 'string' && s.thinking.trim()) {
        cur.thinkingBlocks.push(s.thinking.trim());
      }
      if (Array.isArray(s.tool_calls) && s.tool_calls.length) {
        for (const tc of s.tool_calls) cur.toolCalls.push(tc);
      }
      if (typeof s.content === 'string' && s.content.trim()) {
        cur.assistantMessages.push(s.content.trim());
      }
    }
  }
  return { turns, modelName: lastModel };
}

export function formatConversationMarkdown(parsed, options = {}) {
  const includeTools = options?.includeTools === true;
  const includeThinking = options?.includeThinking === true;
  const turns = Array.isArray(parsed?.turns) ? parsed.turns : [];

  const firstPromptLine = typeof turns[0]?.prompt === 'string' ? turns[0].prompt.split(/\r?\n/)[0] : '';
  const rawTitle = [options?.title, parsed?.title, firstPromptLine].find((v) => typeof v === 'string' && v.trim()) || 'Conversation';
  const cleanTitle = rawTitle.replace(/[\x00-\x1f\x7f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140) || 'Conversation';

  const meta = [`Exported: ${formatTimestamp(options?.now)}`];
  if (parsed?.modelName) meta.push(`Model: ${parsed.modelName}`);
  meta.push(`Turns: ${turns.length}`);
  const totalTokens = turns.reduce((sum, t) => sum + (t.inputTokens || 0) + (t.cacheReadTokens || 0) + (t.outputTokens || 0), 0);
  if (totalTokens > 0) meta.push(`Tokens: ${totalTokens.toLocaleString('en-US')}`);

  const blocks = [`# ${cleanTitle}`, meta.join(' | ')];

  for (let i = 0; i < turns.length; i++) {
    const turn = turns[i];
    blocks.push('---');
    if (turn.prompt) {
      blocks.push('## User');
      blocks.push(closeUnbalancedFences(turn.prompt));
    }
    const parts = [];
    if (includeThinking && turn.thinkingBlocks.length) {
      const safeThinking = closeUnbalancedFences(
        turn.thinkingBlocks.join('\n\n').replace(/<\/details>/gi, '&lt;/details&gt;')
      );
      parts.push(`<details><summary>Thinking</summary>\n\n${safeThinking}\n\n</details>`);
    }
    if (includeTools && turn.toolCalls.length) {
      const lines = turn.toolCalls.map(formatToolCall).filter(Boolean);
      if (lines.length) parts.push(`### Tools\n\n${lines.join('\n')}`);
    }
    for (const msg of turn.assistantMessages) {
      parts.push(closeUnbalancedFences(msg));
    }
    if (includeTools) {
      const tTotal = (turn.inputTokens || 0) + (turn.cacheReadTokens || 0) + (turn.outputTokens || 0);
      const stats = [`Turn ${turn.turnNumber}`];
      if (tTotal > 0) {
        const bd = [`in: ${(turn.inputTokens || 0).toLocaleString('en-US')}`];
        if (turn.cacheReadTokens > 0) bd.push(`cache: ${turn.cacheReadTokens.toLocaleString('en-US')}`);
        bd.push(`out: ${(turn.outputTokens || 0).toLocaleString('en-US')}`);
        stats.push(`Tokens: ${tTotal.toLocaleString('en-US')} (${bd.join(', ')})`);
      }
      if (turn.model) stats.push(`Model: ${turn.model}`);
      if (stats.length > 1) parts.push(`> ${stats.join(' | ')}`);
    }
    if (parts.length) {
      blocks.push('## Assistant');
      blocks.push(...parts);
    }
  }
  return `${blocks.join('\n\n')}\n`;
}

export function exportConversationMarkdown(conversationId, { includeTools = false, includeThinking = false, title = '', now = new Date(), appDataDir } = {}) {
  if (!isValidConversationId(conversationId)) {
    return { ok: false, code: 'INVALID_CONVERSATION_ID', error: 'Invalid conversation ID' };
  }
  const baseDir = appDataDir || getDefaultAppDataDir();
  const logsDir = path.join(baseDir, 'brain', conversationId, '.system_generated', 'logs');
  const compactPath = path.join(logsDir, 'transcript.jsonl');
  const fullPath = path.join(logsDir, 'transcript_full.jsonl');

  let steps = [];
  try {
    const compactText = readTranscriptFileSafe(compactPath);
    if (compactText) {
      steps = hydrateTruncatedSteps(parseJsonlLines(compactText), fullPath);
    } else {
      const fullText = readTranscriptFileSafe(fullPath);
      if (fullText) steps = parseJsonlLines(fullText);
    }
  } catch (err) {
    return { ok: false, code: err?.code || 'READ_FAILED', error: String(err?.message || err) };
  }

  const parsed = buildTurnsFromSteps(steps);
  if (!parsed.turns.length) {
    return { ok: false, code: 'EMPTY_CONVERSATION', error: 'No exportable conversation content' };
  }
  const cleanTitle = typeof title === 'string' && title.trim() && title.trim() !== conversationId
    ? title.trim()
    : (parsed.turns[0].prompt.split(/\r?\n/)[0] || '').slice(0, 80);
  const markdown = formatConversationMarkdown(parsed, {
    includeTools: Boolean(includeTools),
    includeThinking: Boolean(includeThinking),
    title: cleanTitle,
    now,
  });
  const filename = buildExportFilename(cleanTitle, conversationId, now);
  return { ok: true, filename, markdown, turnCount: parsed.turns.length };
}
