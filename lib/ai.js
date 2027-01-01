'use strict';
/* One interface over several free-tier providers.
   - ranks models per task (strongest first)
   - skips a provider that is cooling down after a failure
   - fails over automatically, records health in provider_stats
   Nothing is ever reported as successful unless a provider actually returned text. */

const { ALL } = require('./providers');
const { q } = require('./db');

const COOLDOWN = {
  quota: 10 * 60 * 1000,     // 429 / quota exhausted
  auth: 60 * 60 * 1000,      // bad key
  server: 2 * 60 * 1000,     // 5xx / timeout / unparseable
  generic: 3 * 60 * 1000,
};

// Strength ranking per task. Higher = preferred. Only models that are actually
// reachable on a free tier are listed; anything else falls back to the tail.
const RANK = {
  codegen: {
    'gemini:gemini-3.5-flash': 100,
    'github:openai/gpt-4.1': 92,
    'groq:openai/gpt-oss-120b': 90,
    'groq:qwen/qwen3.8-27b': 82,
    'openrouter:deepseek/deepseek-chat-v3.1:free': 80,
    'cerebras:llama-3.3-70b': 78,
    'github:openai/gpt-4o-mini': 74,
    'openrouter:qwen/qwen3-coder:free': 72,
    'mistral:mistral-large-latest': 70,
  },
  chat: {
    'gemini:gemini-3.5-flash': 100,
    'github:openai/gpt-4.1': 90,
    'groq:openai/gpt-oss-120b': 86,
    'openrouter:deepseek/deepseek-chat-v3.1:free': 78,
    'cerebras:llama-3.3-70b': 76,
    'mistral:mistral-large-latest': 70,
  },
  fast: {
    'gemini:gemini-3.5-flash-lite': 100,
    'groq:openai/gpt-oss-20b': 90,
    'github:openai/gpt-4o-mini': 80,
    'gemini:gemini-3.5-flash': 70,
  },
};

const mem = new Map(); // "provider:model" -> cooldownUntil ms

function keyOf(p, m) { return `${p}:${m}`; }
function cooling(p, m) {
  const until = mem.get(keyOf(p, m));
  return until && until > Date.now() ? until : 0;
}
function setCooldown(p, m, ms) { mem.set(keyOf(p, m), Date.now() + ms); }

function classify(err) {
  const s = String(err && err.message || err);
  if (/\b429\b|quota|rate limit|exceeded/i.test(s)) return 'quota';
  if (/\b401\b|\b403\b|invalid api key|unauthor/i.test(s)) return 'auth';
  return 'server';
}

async function record(p, m, ok, err, ms) {
  try {
    await q(
      `INSERT INTO provider_stats (provider, model, ok_count, fail_count, last_error, last_latency_ms, cooldown_until, updated_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7, now())
       ON CONFLICT (provider, model) DO UPDATE SET
         ok_count = provider_stats.ok_count + EXCLUDED.ok_count,
         fail_count = provider_stats.fail_count + EXCLUDED.fail_count,
         last_error = COALESCE(EXCLUDED.last_error, provider_stats.last_error),
         last_latency_ms = EXCLUDED.last_latency_ms,
         cooldown_until = EXCLUDED.cooldown_until,
         updated_at = now()`,
      [p, m, ok ? 1 : 0, ok ? 0 : 1, err ? String(err).slice(0, 500) : null, ms || null,
       ok ? null : new Date(Date.now() + COOLDOWN[classify(err)])]
    );
  } catch (_) { /* stats must never break a build */ }
}

function candidates(task) {
  const ranks = RANK[task] || RANK.chat;
  const out = [];
  for (const prov of ALL) {
    if (!prov.available()) continue;
    for (const model of prov.models()) {
      out.push({
        prov, model,
        score: ranks[keyOf(prov.name, model)] != null ? ranks[keyOf(prov.name, model)] : 10,
      });
    }
  }
  out.sort((a, b) => b.score - a.score);
  return out;
}

/** Try providers in rank order until one returns text. */
async function generate({ task = 'chat', system, prompt, json = false, maxTokens = 8192, temperature = 0.6, skip = [] }) {
  const tried = [];
  const list = candidates(task);
  if (!list.length) {
    const e = new Error('no_model_provider_configured');
    e.code = 'NO_PROVIDER';
    throw e;
  }
  // One pass over healthy providers, then one relaxed pass that ignores cooldowns
  // (a short-lived quota error on one model should not block the whole build).
  for (const relaxed of [false, true]) {
    for (const c of list) {
      if (skip.includes(keyOf(c.prov.name, c.model))) continue;
      if (!relaxed && cooling(c.prov.name, c.model)) {
        tried.push({ provider: c.prov.name, model: c.model, error: 'cooling_down', skipped: true });
        continue;
      }
      const started = Date.now();
      try {
        let res;
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            res = await c.prov.call({ model: c.model, system, prompt, json, maxTokens, temperature });
            break;
          } catch (e) {
            const transient = /\b5\d\d\b|high demand|overload|timeout|abort/i.test(String(e.message || e));
            if (attempt === 0 && transient) { await new Promise(r => setTimeout(r, 2500)); continue; }
            throw e;
          }
        }
        const ms = Date.now() - started;
        record(c.prov.name, c.model, true, null, ms);
        mem.delete(keyOf(c.prov.name, c.model));
        return { text: res.text, provider: c.prov.name, model: res.model || c.model, usage: res.usage || null, latencyMs: ms, attempts: tried };
      } catch (err) {
        const ms = Date.now() - started;
        const kind = classify(err);
        setCooldown(c.prov.name, c.model, COOLDOWN[kind]);
        record(c.prov.name, c.model, false, err.message || String(err), ms);
        tried.push({ provider: c.prov.name, model: c.model, error: String(err.message || err).slice(0, 300), kind, ms });
      }
    }
  }
  // Say exactly who failed and why: a quota wall on one provider must be
  // readable in the build log, never a silent stall.
  const seen = new Set();
  const parts = [];
  for (const t of tried) {
    const key = `${t.provider}:${t.model}:${t.kind || ''}:${t.error}`;
    if (seen.has(key)) continue;
    seen.add(key);
    parts.push(t.skipped
      ? `${t.provider}:${t.model} (skipped, cooling down)`
      : `${t.provider}:${t.model} (${t.kind || 'error'}: ${String(t.error).slice(0, 110)})`);
  }
  const summary = parts.length ? parts.join(' | ') : 'no provider was configured';
  const e = new Error('all_providers_failed: ' + summary);
  e.code = 'ALL_FAILED';
  e.attempts = tried;
  throw e;
}

/** Make one real call to a single provider (trying its models in rank order),
    for the admin health panel and for verifying a key end to end. */
async function testProvider(name, task = 'chat') {
  const list = candidates(task).filter(c => c.prov.name === name);
  if (!list.length) {
    const e = new Error('provider_not_configured'); e.code = 'NOT_CONFIGURED'; throw e;
  }
  const attempts = [];
  for (const c of list) {
    const started = Date.now();
    try {
      // reasoning models spend budget before they answer, so give the probe room
      const res = await c.prov.call({ model: c.model, prompt: 'Reply with exactly: alive', maxTokens: 600, temperature: 0 });
      const ms = Date.now() - started;
      record(c.prov.name, c.model, true, null, ms);
      return { ok: true, provider: c.prov.name, model: res.model || c.model, text: String(res.text).trim().slice(0, 60), latencyMs: ms, attempts };
    } catch (err) {
      record(c.prov.name, c.model, false, err.message || String(err), Date.now() - started);
      attempts.push({ model: c.model, error: String(err.message || err).slice(0, 200) });
    }
  }
  const e = new Error(attempts.map(a => `${a.model}: ${a.error}`).join(' | ') || 'provider_failed');
  e.attempts = attempts;
  throw e;
}

async function health() {
  const { rows } = await q(`SELECT provider, model, ok_count, fail_count, last_error, last_latency_ms, cooldown_until, updated_at FROM provider_stats ORDER BY provider, model`);
  return {
    configured: ALL.map(p => ({ provider: p.name, label: p.label, keyPresent: p.available(), models: p.models() })),
    stats: rows,
    cooling: Array.from(mem.entries()).filter(([, until]) => until > Date.now()).map(([k, until]) => ({ key: k, until: new Date(until).toISOString() })),
  };
}

module.exports = { generate, health, candidates, RANK, testProvider };
