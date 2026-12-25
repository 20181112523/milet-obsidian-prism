// Obsidian Prism — Direct-API External Subagent Runner & Session Manager (L3 daemon)
// Reads live config.json + llm-profiles.json on every call so Dock ON/OFF toggles take instant effect.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createLlmProfilesService } from './llm-profiles-service.mjs';
import { callSubagentLlmTurn } from './subagent-llm-client.mjs';
import { readSubagentPrefs } from './subagent-plugin-sync.mjs';
import {
  executeWorkspaceTool,
  getWorkspaceToolDefinitions,
  normalizePermission,
  resolveEffectivePermission,
} from './subagent-tools.mjs';

const DEFAULT_MAX_STEPS = 24;
const MAX_STEPS_CAP = 60;
const DEFAULT_WAIT_MS = 120_000;
const MAX_WAIT_MS = 150_000;
const MAX_SESSIONS = 48;
const DISABLED_ERR = Object.freeze({
  ok: false,
  code: 'disabled',
  error: 'Obsidian Prism external subagents are disabled in Dock > AI Settings.',
});

function readConfigJson(configDir) {
  try {
    const file = path.join(configDir, 'config.json');
    if (!fs.existsSync(file)) return {};
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function parseTarget(rawTarget) {
  const s = String(rawTarget || '').trim();
  if (!s) return { profileId: '', model: '' };
  const idx = s.indexOf('::');
  if (idx === -1) return { profileId: s, model: '' };
  return { profileId: s.slice(0, idx).trim(), model: s.slice(idx + 2).trim() };
}

function defaultSystemPrompt(role, permission) {
  const roleLine = role ? `Role: ${role}. ` : '';
  return (
    `${roleLine}You are an autonomous Direct-API coding subagent running inside a local workspace. ` +
    `Your permission level is "${permission}". ` +
    'Use the provided workspace tools to inspect or edit files accurately, verify your work, and return a concise, factual summary.'
  );
}

export function createSubagentRunner({ configDir, llmTurnFn = callSubagentLlmTurn } = {}) {
  const resolvedConfigDir = path.resolve(String(configDir || process.cwd()));
  const llmService = createLlmProfilesService({ configDir: resolvedConfigDir });
  const sessions = new Map();

  function readLiveState() {
    const cfg = readConfigJson(resolvedConfigDir);
    const store = llmService.loadStore();
    const binding = store.bindings?.subagent || { enabled: false, profileId: '', modelOverride: '' };
    const cfgOn = cfg.externalSubagents === 'on' || cfg.externalSubagents === true;
    const aiOn = cfg.features?.ai !== false;
    const profiles = Array.isArray(store.profiles) ? store.profiles.filter((p) => p && p.enabled !== false) : [];
    const boundProfile = profiles.find((p) => p.id === binding.profileId) || null;
    const enabled = Boolean(cfgOn && aiOn && binding.enabled && boundProfile);
    const prefs = readSubagentPrefs(resolvedConfigDir);
    const permissionCeiling = normalizePermission(cfg.externalSubagentPermission || prefs.permission, 'workspace-write');
    const allowOverride = cfg.externalSubagentAllowOverride !== undefined
      ? (cfg.externalSubagentAllowOverride === 'on' || cfg.externalSubagentAllowOverride === true)
      : Boolean(prefs.allowOverride);
    const configuredEffort = typeof cfg.externalSubagentEffort === 'string' && cfg.externalSubagentEffort.trim()
      ? cfg.externalSubagentEffort.trim()
      : prefs.effort;
    const defaultModel = String(binding.modelOverride || boundProfile?.defaultModel || '').trim();
    return {
      cfg,
      profiles,
      binding,
      boundProfile,
      enabled,
      permissionCeiling,
      allowOverride,
      configuredEffort,
      defaultModel,
    };
  }

  function resolveExecutionTarget(live, requestedTarget = '', requestedEffort = '') {
    let profile = live.boundProfile;
    let model = live.defaultModel;
    let targetLocked = false;
    if (requestedTarget) {
      if (!live.allowOverride) {
        targetLocked = true;
      } else {
        const parsed = parseTarget(requestedTarget);
        const found = parsed.profileId ? live.profiles.find((p) => p.id === parsed.profileId) : profile;
        if (found) {
          profile = found;
          model = parsed.model || found.defaultModel || model;
        }
      }
    }
    let effort = live.configuredEffort;
    let effortLocked = false;
    if (requestedEffort) {
      if (!live.allowOverride) effortLocked = true;
      else effort = String(requestedEffort).trim();
    }
    return { profile, model, effort, targetLocked, effortLocked };
  }

  function trimOldSessions() {
    if (sessions.size <= MAX_SESSIONS) return;
    const sorted = [...sessions.values()]
      .filter((s) => s.status !== 'running')
      .sort((a, b) => a.updatedAt - b.updatedAt);
    while (sessions.size > MAX_SESSIONS && sorted.length > 0) {
      const oldest = sorted.shift();
      sessions.delete(oldest.sessionId);
    }
  }

  function formatSessionSummary(s, includeText = false) {
    const out = {
      sessionId: s.sessionId,
      status: s.status,
      stillRunning: s.status === 'running',
      role: s.role,
      cwd: s.cwd,
      permission: s.permission,
      target: s.target,
      steps: s.steps,
      touchedFiles: [...s.touchedFiles.values()],
      usage: s.usage,
      startedAt: s.startedAt,
      updatedAt: s.updatedAt,
    };
    if (includeText) out.text = s.finalText || '';
    if (s.error) out.error = s.error;
    return out;
  }

  function listWorkers() {
    const live = readLiveState();
    const activeWorkers = [];
    const recentWorkers = [];
    for (const s of sessions.values()) {
      const summary = formatSessionSummary(s, false);
      if (s.status === 'running') activeWorkers.push(summary);
      else recentWorkers.push(summary);
    }
    recentWorkers.sort((a, b) => b.updatedAt - a.updatedAt);
    return {
      ok: true,
      enabled: live.enabled,
      configured: {
        target: live.boundProfile ? `${live.boundProfile.id}::${live.defaultModel}` : '',
        permissionCeiling: live.permissionCeiling,
        allowModelOverride: live.allowOverride,
        effort: live.configuredEffort || 'default',
      },
      providers: live.profiles.map((p) => ({
        id: p.id,
        name: p.name,
        protocol: p.protocol,
        defaultModel: p.defaultModel,
        models: Array.isArray(p.models) ? p.models : [],
      })),
      activeWorkers,
      recentWorkers: recentWorkers.slice(0, 12),
    };
  }

  async function ask({ prompt, systemPrompt = '', target = '', reasoningEffort = '', timeoutMs = 90_000 } = {}) {
    const live = readLiveState();
    if (!live.enabled) return { ...DISABLED_ERR };
    const cleanPrompt = String(prompt || '').trim();
    if (!cleanPrompt) return { ok: false, code: 'invalid_prompt', error: 'prompt is required' };
    const exec = resolveExecutionTarget(live, target, reasoningEffort);
    if (!exec.profile || !exec.model) {
      return { ok: false, code: 'no_profile', error: 'No valid LLM profile/model bound for external subagent.' };
    }
    try {
      const res = await llmTurnFn({
        profile: exec.profile,
        model: exec.model,
        systemPrompt: String(systemPrompt || '').trim(),
        messages: [{ role: 'user', content: cleanPrompt }],
        tools: [],
        reasoningEffort: exec.effort,
        timeoutMs,
        configDir: resolvedConfigDir,
      });
      return {
        ok: true,
        target: `${exec.profile.id}::${exec.model}`,
        targetLocked: exec.targetLocked,
        effortLocked: exec.effortLocked,
        text: res.text || '',
        usage: res.usage || {},
        finishReason: res.finishReason || '',
      };
    } catch (err) {
      return { ok: false, code: 'llm_error', error: String(err?.message || err) };
    }
  }

  async function executeSessionLoop(session, exec, maxSteps) {
    const tools = getWorkspaceToolDefinitions(session.permission);
    const sysPrompt = defaultSystemPrompt(session.role, session.permission);
    try {
      for (let step = 0; step < maxSteps; step++) {
        // Dynamic mid-run disable check: abort immediately if user turned OFF in Dock
        if (!readLiveState().enabled) {
          session.status = 'cancelled';
          session.error = 'disabled_during_run';
          session.updatedAt = Date.now();
          return;
        }
        session.steps += 1;
        session.updatedAt = Date.now();
        const turn = await llmTurnFn({
          profile: exec.profile,
          model: exec.model,
          systemPrompt: sysPrompt,
          messages: session.messages,
          tools,
          reasoningEffort: exec.effort,
          timeoutMs: 90_000,
          configDir: resolvedConfigDir,
          signal: session.abortController.signal,
        });
        session.usage.inputTokens += Number(turn.usage?.inputTokens) || 0;
        session.usage.outputTokens += Number(turn.usage?.outputTokens) || 0;

        const toolCalls = Array.isArray(turn.toolCalls) ? turn.toolCalls : [];
        if (toolCalls.length === 0) {
          session.messages.push({ role: 'assistant', content: turn.text || '' });
          session.finalText = turn.text || '';
          session.status = 'completed';
          session.updatedAt = Date.now();
          return;
        }

        session.messages.push({ role: 'assistant', content: turn.text || '', toolCalls });
        for (const tc of toolCalls) {
          if (!readLiveState().enabled) {
            session.status = 'cancelled';
            session.error = 'disabled_during_run';
            session.updatedAt = Date.now();
            return;
          }
          const toolRes = await executeWorkspaceTool({
            name: tc.name,
            args: tc.arguments,
            workspaceRoot: session.cwd,
            permission: session.permission,
            touchedFiles: session.touchedFiles,
            signal: session.abortController.signal,
          });
          session.messages.push({
            role: 'tool',
            toolCallId: tc.id,
            toolName: tc.name,
            content: JSON.stringify(toolRes).slice(0, 24_000),
          });
        }
      }
      session.status = 'completed';
      session.finalText = session.finalText || 'Reached maxSteps limit.';
      session.updatedAt = Date.now();
    } catch (err) {
      session.status = 'failed';
      session.error = String(err?.message || err);
      session.updatedAt = Date.now();
    }
  }

  async function waitForSession(session, waitMs) {
    if (session.status !== 'running' || !session.promise || waitMs <= 0) return;
    let timer = null;
    try {
      await Promise.race([
        session.promise,
        new Promise((r) => { timer = setTimeout(r, waitMs); timer.unref?.(); }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function runWorker({
    prompt = '',
    cwd = '',
    sessionId = '',
    role = '',
    permission = '',
    target = '',
    reasoningEffort = '',
    maxSteps = DEFAULT_MAX_STEPS,
    waitMs,
    async: isAsync = false,
    waitOnly = false,
  } = {}) {
    const live = readLiveState();
    if (!live.enabled) return { ...DISABLED_ERR };

    const effWaitMs = isAsync
      ? (Number.isFinite(Number(waitMs)) && Number(waitMs) > 0 ? Math.min(MAX_WAIT_MS, Number(waitMs)) : 0)
      : (Number.isFinite(Number(waitMs)) ? Math.max(0, Math.min(MAX_WAIT_MS, Number(waitMs))) : DEFAULT_WAIT_MS);

    if (waitOnly) {
      const existing = sessions.get(String(sessionId || '').trim());
      if (!existing) return { ok: false, code: 'session_not_found', error: `Unknown sessionId: ${sessionId}` };
      await waitForSession(existing, effWaitMs);
      return { ok: true, ...formatSessionSummary(existing, existing.status !== 'running') };
    }

    const cleanPrompt = String(prompt || '').trim();
    const cleanCwd = String(cwd || '').trim();
    if (!cleanPrompt) return { ok: false, code: 'invalid_prompt', error: 'prompt is required' };
    if (!cleanCwd || !fs.existsSync(cleanCwd)) return { ok: false, code: 'invalid_cwd', error: 'Valid absolute workspace cwd is required' };

    const exec = resolveExecutionTarget(live, target, reasoningEffort);
    if (!exec.profile || !exec.model) {
      return { ok: false, code: 'no_profile', error: 'No valid LLM profile/model bound for external subagent.' };
    }
    const effPerm = resolveEffectivePermission(permission, live.permissionCeiling);
    const clampedSteps = Math.max(1, Math.min(MAX_STEPS_CAP, Number(maxSteps) || DEFAULT_MAX_STEPS));

    let session = sessionId ? sessions.get(String(sessionId).trim()) : null;
    if (session && session.status === 'running') {
      return { ok: false, code: 'session_busy', error: 'Session is already running; pass waitOnly: true to wait.' };
    }
    if (!session) {
      const newId = `sa_${crypto.randomBytes(6).toString('hex')}`;
      session = {
        sessionId: newId,
        status: 'running',
        role: String(role || '').trim().slice(0, 80),
        cwd: path.resolve(cleanCwd),
        permission: effPerm,
        target: `${exec.profile.id}::${exec.model}`,
        messages: [],
        touchedFiles: new Map(),
        usage: { inputTokens: 0, outputTokens: 0 },
        steps: 0,
        finalText: '',
        error: '',
        startedAt: Date.now(),
        updatedAt: Date.now(),
        abortController: new AbortController(),
        promise: null,
      };
      sessions.set(newId, session);
      trimOldSessions();
    } else {
      session.status = 'running';
      session.permission = effPerm;
      session.cwd = path.resolve(cleanCwd);
      session.target = `${exec.profile.id}::${exec.model}`;
      session.error = '';
      session.finalText = '';
      session.abortController = new AbortController();
      session.updatedAt = Date.now();
    }

    session.messages.push({ role: 'user', content: cleanPrompt });
    session.promise = executeSessionLoop(session, exec, clampedSteps);
    await waitForSession(session, effWaitMs);
    return {
      ok: true,
      targetLocked: exec.targetLocked,
      effortLocked: exec.effortLocked,
      ...formatSessionSummary(session, session.status !== 'running'),
    };
  }

  async function waitWorkers({ sessionIds = [], until = 'all', waitMs = 0 } = {}) {
    const live = readLiveState();
    if (!live.enabled) return { ...DISABLED_ERR };
    const ids = Array.isArray(sessionIds) ? sessionIds.map((s) => String(s || '').trim()).filter(Boolean) : [];
    const clampedWait = Math.max(0, Math.min(MAX_WAIT_MS, Number(waitMs) || 0));
    const mode = until === 'any' ? 'any' : 'all';

    if (clampedWait > 0) {
      const runningPromises = ids
        .map((id) => sessions.get(id))
        .filter((s) => s && s.status === 'running' && s.promise)
        .map((s) => s.promise);
      if (runningPromises.length > 0) {
        let timer = null;
        try {
          const waiter = mode === 'any' ? Promise.race(runningPromises) : Promise.allSettled(runningPromises);
          await Promise.race([waiter, new Promise((r) => { timer = setTimeout(r, clampedWait); timer.unref?.(); })]);
        } finally {
          if (timer) clearTimeout(timer);
        }
      }
    }

    const results = [];
    const pending = [];
    const missing = [];
    for (const id of ids) {
      const s = sessions.get(id);
      if (!s) missing.push(id);
      else if (s.status === 'running') pending.push(formatSessionSummary(s, false));
      else results.push(formatSessionSummary(s, true));
    }
    const ready = mode === 'any' ? (results.length > 0 || pending.length === 0) : pending.length === 0;
    return { ok: true, until: mode, ready, completedCount: results.length, pendingCount: pending.length, results, pending, missing };
  }

  return { listWorkers, ask, runWorker, waitWorkers, readLiveState };
}
