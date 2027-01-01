'use strict';
/* Provider adapters. Each one speaks the same tiny interface:
     available() -> bool            (key present)
     call({system, prompt, json, maxTokens, temperature}) -> {text, model, usage}
   Keys come from the environment only. Nothing here ever logs a key. */

const TIMEOUT_MS = Number(process.env.PROVIDER_TIMEOUT_MS || 240000);

function withTimeout(ms) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  return { signal: c.signal, done: () => clearTimeout(t) };
}

async function postJson(url, headers, body) {
  const t = withTimeout(TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: t.signal,
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch (_) { data = { raw: text }; }
    if (!res.ok) {
      const msg = (data && (data.error?.message || data.message || data.raw)) || res.statusText;
      const err = new Error(`${res.status} ${String(msg).slice(0, 300)}`);
      err.status = res.status;
      throw err;
    }
    return data;
  } finally { t.done(); }
}

/* ---------- Google Gemini (native REST) ---------- */
const gemini = {
  name: 'gemini',
  label: 'Google Gemini',
  envKey: 'GEMINI_API_KEY',
  models: () => (process.env.GEMINI_MODELS || 'gemini-2.5-pro,gemini-2.5-flash').split(',').map(s => s.trim()).filter(Boolean),
  available() { return !!process.env.GEMINI_API_KEY; },
  async call({ model, system, prompt, json, maxTokens = 8192, temperature = 0.6 }) {
    const m = model || this.models()[0];
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`;
    const supportsThinkingCtl = !/lite|tts|image/i.test(m);
    const mkBody = (withThinking) => ({
      systemInstruction: system ? { parts: [{ text: system }] } : undefined,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        maxOutputTokens: maxTokens,
        ...(json ? { responseMimeType: 'application/json' } : {}),
        ...(withThinking && supportsThinkingCtl
          ? { thinkingConfig: { thinkingBudget: Number(process.env.GEMINI_THINKING_BUDGET || 0) } } : {}),
      },
    });
    let data;
    try {
      data = await postJson(url, { 'x-goog-api-key': process.env.GEMINI_API_KEY }, mkBody(true));
    } catch (err) {
      // A 400 on the thinking config must not fail the whole build: retry bare.
      if (err.status === 400) data = await postJson(url, { 'x-goog-api-key': process.env.GEMINI_API_KEY }, mkBody(false));
      else throw err;
    }
    const cand = data?.candidates?.[0];
    const text = (cand?.content?.parts || []).map(p => p.text || '').join('');
    if (!text) {
      const reason = cand?.finishReason || data?.promptFeedback?.blockReason || 'empty_response';
      throw new Error(`gemini returned no text (${reason})`);
    }
    if (cand?.finishReason === 'MAX_TOKENS') {
      throw new Error('gemini output truncated at the token limit (MAX_TOKENS)');
    }
    return { text, model: m, usage: data?.usageMetadata || null };
  },
};

/* ---------- OpenAI-compatible providers ---------- */
function openAICompatible({ name, label, envKey, baseUrl, defaultModels, extraHeaders = {}, jsonMode = true }) {
  return {
    name, label, envKey,
    models: () => (process.env[`${envKey.replace(/_API_KEY$|_TOKEN$/, '')}_MODELS`] || defaultModels).split(',').map(s => s.trim()).filter(Boolean),
    available() { return !!process.env[envKey]; },
    async call({ model, system, prompt, json, maxTokens = 8192, temperature = 0.6 }) {
      const m = model || this.models()[0];
      const body = {
        model: m,
        messages: [...(system ? [{ role: 'system', content: system }] : []), { role: 'user', content: prompt }],
        temperature,
        max_tokens: maxTokens,
        ...(json && jsonMode ? { response_format: { type: 'json_object' } } : {}),
      };
      const data = await postJson(baseUrl, { authorization: `Bearer ${process.env[envKey]}`, ...extraHeaders }, body);
      const text = data?.choices?.[0]?.message?.content || '';
      if (!text) throw new Error(`${name} returned no text`);
      return { text, model: m, usage: data?.usage || null };
    },
  };
}

const groq = openAICompatible({
  name: 'groq', label: 'Groq', envKey: 'GROQ_API_KEY',
  baseUrl: 'https://api.groq.com/openai/v1/chat/completions',
  defaultModels: 'llama-3.3-70b-versatile,llama-3.1-8b-instant',
});

const openrouter = openAICompatible({
  name: 'openrouter', label: 'OpenRouter', envKey: 'OPENROUTER_API_KEY',
  baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
  defaultModels: 'deepseek/deepseek-chat-v3.1:free,meta-llama/llama-3.3-70b-instruct:free,qwen/qwen3-coder:free',
  extraHeaders: { 'HTTP-Referer': process.env.PUBLIC_BASE_URL || 'https://buildora-ai.surge.sh', 'X-Title': 'Buildora AI' },
});

const github = openAICompatible({
  name: 'github', label: 'GitHub Models', envKey: 'GITHUB_MODELS_TOKEN',
  baseUrl: 'https://models.github.ai/inference/chat/completions',
  defaultModels: 'openai/gpt-4.1,openai/gpt-4o-mini',
});

const cerebras = openAICompatible({
  name: 'cerebras', label: 'Cerebras', envKey: 'CEREBRAS_API_KEY',
  baseUrl: 'https://api.cerebras.ai/v1/chat/completions',
  defaultModels: 'llama-3.3-70b',
});

const mistral = openAICompatible({
  name: 'mistral', label: 'Mistral', envKey: 'MISTRAL_API_KEY',
  baseUrl: 'https://api.mistral.ai/v1/chat/completions',
  defaultModels: 'mistral-large-latest,mistral-small-latest',
});

const ALL = [gemini, groq, openrouter, github, cerebras, mistral];

module.exports = { ALL, gemini, groq, openrouter, github, cerebras, mistral };
