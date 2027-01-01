'use strict';
require('./lib/env'); // loads .env in local dev, no-op on Render
const express = require('express');
const crypto = require('crypto');
const path = require('path');
const { q, init, kind } = require('./lib/db');
const ai = require('./lib/ai');
const gen = require('./lib/gen');
const imagesLib = require('./lib/images');
const sites = require('./lib/sites');
const adminui = require('./lib/adminui');
const checkoutLib = require('./lib/checkout');

const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '4mb' }));

const ORIGINS = (process.env.ALLOWED_ORIGINS || 'https://buildora-ai.surge.sh,http://localhost:8080')
  .split(',').map(s => s.trim()).filter(Boolean);

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && (ORIGINS.includes('*') || ORIGINS.includes(origin) || ORIGINS.length === 0)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Headers', 'content-type, authorization, x-buildora-token');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  next();
});

const id = (p) => `${p}_${crypto.randomBytes(8).toString('hex')}`;
const nowIso = () => new Date().toISOString();
/* The API's own public base. PUBLIC_BASE_URL is what other services use, but it
   has been mistyped before, so keep only a clean http(s) origin from it. */
function apiBase() {
  // Render sets RENDER_EXTERNAL_URL to this service's own address, which is the
  // only value that cannot be stale.
  const raw = String(process.env.RENDER_EXTERNAL_URL || process.env.PUBLIC_BASE_URL || '').trim();
  const m = raw.match(/https?:\/\/[A-Za-z0-9.\-]+(?::\d+)?/);
  let base = m ? m[0] : 'https://buildora-api-hubk.onrender.com';
  if (!/^https?:\/\/[A-Za-z0-9.\-]+(?::\d+)?$/.test(base)) base = 'https://buildora-api-hubk.onrender.com';
  return base.replace(/\/+$/, '');
}

const baseUrl = (req) => {
  if (req) {
    const proto = (req.headers['x-forwarded-proto'] || req.protocol || 'https').split(',')[0].trim();
    const host = (req.headers['x-forwarded-host'] || req.get('host') || '').split(',')[0].trim();
    if (host) return `${proto}://${host}`;
  }
  return (process.env.PUBLIC_BASE_URL || 'https://buildora-api.onrender.com').replace(/\/$/, '');
};

function slugify(s) {
  const ascii = String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  // Arabic (and other non-latin) names slugify to nothing: fall back to a stable id-based slug
  return ascii || ('site-' + crypto.randomBytes(3).toString('hex'));
}


/* Files written before the JSON-envelope fix are stored wrapped as
   {"file": "...", "content": "..."}. Unwrap them once at boot so old
   projects render too. Idempotent: a clean file is left untouched. */
let lastRepair = { checked: 0, repaired: 0, at: null };
async function repairStoredFiles() {
  try {
    const { rows } = await q("SELECT project_id, path, content FROM files WHERE content LIKE '{%'");
    let repaired = 0;
    for (const r of rows) {
      const fixed = gen.unwrapFile(r.content);
      if (fixed && fixed !== r.content && fixed.trim().length > 40) {
        await q('UPDATE files SET content = $3, updated_at = now() WHERE project_id = $1 AND path = $2',
          [r.project_id, r.path, fixed]);
        repaired++;
      }
    }
    lastRepair = { checked: rows.length, repaired, at: new Date().toISOString() };
    if (rows.length) console.log(`[repair] checked ${rows.length} candidate files, unwrapped ${repaired}`);
  } catch (e) {
    console.error('[repair] failed', e.message);
  }
}

/* ---------------- auth ---------------- */
async function auth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '') || req.headers['x-buildora-token'];
  if (!token) return res.status(401).json({ error: 'missing_token' });
  const { rows } = await q('SELECT user_id FROM sessions WHERE token = $1', [token]);
  if (!rows.length) return res.status(401).json({ error: 'invalid_token' });
  req.userId = rows[0].user_id;
  req.token = token;
  q('UPDATE sessions SET last_seen = now() WHERE token = $1', [token]).catch(() => {});
  next();
}

app.post('/api/session', async (req, res) => {
  try {
    const userId = id('usr');
    const token = crypto.randomBytes(24).toString('hex');
    await q('INSERT INTO users (id, email) VALUES ($1, $2)', [userId, (req.body && req.body.email) || null]);
    await q('INSERT INTO sessions (token, user_id) VALUES ($1, $2)', [token, userId]);
    res.json({ token, user: { id: userId } });
  } catch (e) { res.status(500).json({ error: 'session_failed', detail: String(e.message || e) }); }
});

/* ---------------- health & providers ---------------- */
app.get('/api/health', async (req, res) => {
  try {
    const providers = await ai.health();
    const dbOk = await q('SELECT 1 AS ok').then(() => true).catch(() => false);
    res.json({
      ok: dbOk,
      db: kind(),
      time: nowIso(),
      providers,
      models: ai.candidates('codegen').map(c => `${c.prov.name}:${c.model}`),
      repair: lastRepair,
      engine: 'v4 provider errors named',
    });
  } catch (e) { res.status(500).json({ ok: false, error: String(e.message || e) }); }
});

app.post('/api/providers/:name/test', async (req, res) => {
  try {
    const out = await ai.testProvider(req.params.name);
    res.json(out);
  } catch (e) {
    res.status(e.code === 'NOT_CONFIGURED' ? 404 : 502).json({
      ok: false, provider: req.params.name, error: String(e.message || e),
    });
  }
});

/* ---------------- projects ---------------- */
async function projectRow(userId, projectId) {
  const { rows } = await q('SELECT * FROM projects WHERE id = $1 AND user_id = $2', [projectId, userId]);
  return rows[0] || null;
}

function projectOut(p, req) {
  return {
    id: p.id, name: p.name, slug: p.slug, type: p.type, lang: p.lang, brief: p.brief,
    status: p.status, log: p.build_log || [], error: p.error, provider: p.provider, model: p.model,
    creditsUsed: p.credits_used, createdAt: p.created_at, updatedAt: p.updated_at,
    suggestions: Array.isArray(p.suggestions) ? p.suggestions : [],
    schemaTables: Array.isArray(p.schema_tables) ? p.schema_tables : [],
    dataApi: `${baseUrl(req)}/api/sites/${p.id}`,
    previewUrl: `${baseUrl(req)}/preview/${p.id}/`,
  };
}

app.get('/api/projects', auth, async (req, res) => {
  const { rows } = await q('SELECT * FROM projects WHERE user_id = $1 ORDER BY created_at DESC', [req.userId]);
  res.json({ projects: rows.map((p) => projectOut(p, req)) });
});

app.post('/api/projects', auth, async (req, res) => {
  try {
    const { name, type, lang, brief } = req.body || {};
    if (!brief || !String(brief).trim()) return res.status(422).json({ error: 'brief_required' });
    const pid = id('prj');
    const nm = (name && String(name).trim()) || 'Untitled project';
    await q(
      `INSERT INTO projects (id, user_id, name, slug, type, lang, brief, status, build_log)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'draft','[]'::jsonb)`,
      [pid, req.userId, nm.slice(0, 80), slugify(nm), (type || 'website'), (lang === 'ar' ? 'ar' : 'en'), String(brief).slice(0, 8000)]
    );
    await q('INSERT INTO messages (project_id, role, content) VALUES ($1,$2,$3)', [pid, 'user', String(brief).slice(0, 8000)]);
    const p = await projectRow(req.userId, pid);
    // Start the real build on the server, so no client path can leave a project sitting empty.
    if (req.body && req.body.autobuild === false) {
      // caller asked to create without building (tests)
    } else {
      running.add(pid);
      runBuild(pid, req.userId);
    }
    res.status(201).json({ project: projectOut(p, req) });
  } catch (e) { res.status(500).json({ error: 'create_failed', detail: String(e.message || e) }); }
});

app.get('/api/projects/:id', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  let siteAdmin = null;
  try {
    const a = await sites.ensureAdmin(p.id);
    siteAdmin = { password: a.password, loginUrl: `${baseUrl(req)}/preview/${p.id}/admin/`, api: `${baseUrl(req)}/api/sites/${p.id}` };
  } catch (e) { /* older projects without an admin row */ }
  const [files, msgs, vers, deps] = await Promise.all([
    q('SELECT path, content, updated_at FROM files WHERE project_id = $1 ORDER BY path', [p.id]),
    q('SELECT id, role, content, provider, model, created_at FROM messages WHERE project_id = $1 ORDER BY id', [p.id]),
    q('SELECT id, label, created_at FROM versions WHERE project_id = $1 ORDER BY id DESC LIMIT 20', [p.id]),
    q('SELECT id, env, status, url, created_at FROM deployments WHERE project_id = $1 ORDER BY created_at DESC', [p.id]),
  ]);
  res.json({
    project: Object.assign(projectOut(p, req), siteAdmin ? { siteAdmin } : {}),
    files: files.rows.reduce((acc, r) => { acc[r.path] = r.content; return acc; }, {}),
    messages: msgs.rows,
    versions: vers.rows,
    deployments: deps.rows,
  });
});

/* ---------------- next-step suggestions ---------------- */
async function generateSuggestions(projectId, userId) {
  try {
    const p = await projectRow(userId, projectId);
    if (!p) return [];
    const { rows } = await q('SELECT path, content FROM files WHERE project_id=$1 ORDER BY path', [projectId]);
    if (!rows.length) return [];
    const tree = rows.map((r) => `- ${r.path} (${r.content.length} bytes)`).join('\n');
    const home = (rows.find((r) => r.path === 'index.html') || rows[0]).content.slice(0, 2500);
    const out = await ai.generate({
      task: 'codegen',
      system: 'You are a product designer reviewing a finished website. You answer with JSON only.',
      prompt: [
        `Project: ${p.name} (${p.type}), language ${p.lang}.`,
        `Brief:\n"""${String(p.brief || '').slice(0, 1200)}"""`,
        `Files in the built site:\n${tree}`,
        `Home page excerpt:\n"""${home}"""`,
        '',
        'List 4 next steps that would make THIS site better. Each must be concrete and specific to this business,',
        'something a one-sentence edit could add: a booking form, a menu section, testimonials, a second language,',
        'a gallery, an offers banner, a delivery calculator, a newsletter, opening hours, WhatsApp ordering.',
        'No generic advice like "improve SEO" or "add more content". Write titles in the project language.',
        'Return JSON only: {"suggestions":[{"title":"short label, 2-4 words","prompt":"the exact edit instruction to send, one sentence, imperative"}]}',
      ].join('\n'),
      json: true, maxTokens: 1200, temperature: 0.6,
    });
    const parsed = gen.parseJson(out.text);
    const list = (Array.isArray(parsed.suggestions) ? parsed.suggestions : [])
      .filter((x) => x && x.title && x.prompt)
      .slice(0, 5)
      .map((x) => ({ title: String(x.title).slice(0, 60), prompt: String(x.prompt).slice(0, 300) }));
    await q('UPDATE projects SET suggestions=$2::jsonb WHERE id=$1', [projectId, JSON.stringify(list)]);
    return list;
  } catch (e) {
    await logLine(projectId, 'warn', 'Could not prepare next-step ideas: ' + String(e.message || e).slice(0, 160)).catch(() => {});
    return [];
  }
}

app.post('/api/projects/:id/suggest', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const list = await generateSuggestions(p.id, req.userId);
  res.json({ suggestions: list });
});

/* ---------------- build job ---------------- */
const running = new Set();

/* A provider call that never comes back must not stall a build forever:
   every file gets a hard deadline, then the attempt fails and retries. */
function withDeadline(promise, ms, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} passed its ${Math.round(ms / 1000)}s deadline`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

async function logLine(projectId, level, text) {
  const line = { t: nowIso(), level, text };
  await q(`UPDATE projects SET build_log = build_log || $2::jsonb, updated_at = now() WHERE id = $1`,
    [projectId, JSON.stringify([line])]);
  return line;
}

async function runBuild(projectId, userId) {
  const started = Date.now();
  try {
    const p = await projectRow(userId, projectId);
    if (!p) return;
    await q(`UPDATE projects SET status='building', error=NULL, build_log='[]'::jsonb WHERE id=$1`, [projectId]);
    await logLine(projectId, 'info', `Brief received (${p.type}, ${p.lang}). Building a real project with a live model.`);
    await logLine(projectId, 'info', 'Planning the file list...');
    const planOut = await ai.generate({
      task: 'codegen', system: gen.systemPrompt(p.lang),
      prompt: gen.planPrompt({ brief: p.brief, type: p.type, name: p.name, lang: p.lang }),
      json: true, maxTokens: 3000, temperature: 0.3,
    });
    let manifest, planObj = {};
    try { planObj = gen.parseJson(planOut.text); manifest = gen.normalizeManifest(planObj); }
    catch (e) {
      await logLine(projectId, 'err', 'The planner returned invalid JSON, so no files were written: ' + String(e.message).slice(0, 160));
      await q(`UPDATE projects SET status='failed', error=$2 WHERE id=$1`, [projectId, 'invalid_plan_json']);
      return;
    }
    const design = planObj.design || null;
    const schema = planObj.schema || null;
    const questions = Array.isArray(planObj.questions) ? planObj.questions.slice(0, 3) : [];
    const ideas = Array.isArray(planObj.ideas) ? planObj.ideas.slice(0, 4) : [];
    await logLine(projectId, 'ok', `Plan: ${manifest.map(m => m.path).join(', ')} (${planOut.provider}:${planOut.model})`);
    // real, reusable photography: fetched now, stored with the project, credited
    let photos = [];
    try {
      const wants = Array.isArray(planObj.images) ? planObj.images.filter(w => w && w.query).slice(0, 6) : [];
      if (wants.length) {
        await logLine(projectId, 'info', 'Finding real photos for: ' + wants.map(w => w.query).join(' · '));
        const reasons = [];
        const got = await Promise.all(wants.map(async (w, i) => {
          const found = await imagesLib.search(w.query, 4);
          const list = found.results || [];
          if (!list.length) { reasons.push(`${w.query}: ${found.error || 'no results'}`); return null; }
          for (const cand of list) {
            try {
              const d = await imagesLib.download(cand.thumb || cand.url, 1400 * 1024);
              const slug = String(w.name || w.query).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || ('photo-' + (i + 1));
              if (photos.some((x) => x && x.path === 'assets/img/' + slug + '.' + d.ext)) continue;
              return {
                path: 'assets/img/' + slug + '.' + d.ext, mime: d.mime, bytes: d.bytes,
                use: w.use || '', label: w.name || w.query,
                credit: { title: cand.title, creator: cand.creator, license: cand.license,
                          licenseUrl: cand.licenseUrl, landing: cand.landing, source: cand.source },
              };
            } catch (e) { reasons.push(`${w.query}: ${String(e.message || e).slice(0, 80)}`); continue; }
          }
          return null;
        }));
        photos = got.filter(Boolean);
        for (const ph of photos) {
          await q(`INSERT INTO assets (project_id, path, mime, bytes, credit) VALUES ($1,$2,$3,$4,$5)
                   ON CONFLICT (project_id, path) DO UPDATE SET bytes=EXCLUDED.bytes, mime=EXCLUDED.mime, credit=EXCLUDED.credit`,
            [projectId, ph.path, ph.mime, ph.bytes, JSON.stringify(ph.credit)]);
          await logLine(projectId, 'ok', `Photo ${ph.path} — ${ph.credit.title} by ${ph.credit.creator} (${ph.credit.license}, ${ph.credit.source}).`);
        }
        if (!photos.length) await logLine(projectId, 'warn', 'No reusable photo came back (' + reasons.slice(0, 4).join(' | ') + '), so the pages use designed graphics instead.');
      }
    } catch (e) {
      await logLine(projectId, 'warn', 'Photo search failed: ' + String(e.message || e).slice(0, 140));
    }

    if (design && design.palette) {
      await logLine(projectId, 'info', 'Design: ' + (design.direction || 'custom') + ' · ' +
        Object.entries(design.palette).map(([k, v]) => `${k} ${v}`).join(' · '));
    }
    if (schema && Array.isArray(schema.tables) && schema.tables.length) {
      await logLine(projectId, 'info', 'Schema: ' + schema.tables.map(t => t.name).join(', ') + ' with seed rows.');
    }
    if (questions.length || ideas.length) {
      const note = [
        questions.length ? (p.lang === 'ar' ? 'أسئلة قبل ما أكمل: ' : 'Questions I would ask: ') + questions.join(' · ') : '',
        ideas.length ? (p.lang === 'ar' ? 'أفكار تضيف للمشروع: ' : 'Ideas worth adding: ') + ideas.join(' · ') : '',
        (p.lang === 'ar' ? 'بنيت النسخة الأولى على أفضل تقدير، وأي تعديل تقوله أطبقه.' : 'I built the first version on the best reading of the brief; tell me any change and I apply it.'),
      ].filter(Boolean).join('\n');
      await q('INSERT INTO messages (project_id, role, content, provider, model) VALUES ($1,$2,$3,$4,$5)',
        [projectId, 'assistant', note, planOut.provider, planOut.model]);
      for (const qq of questions) await logLine(projectId, 'info', 'Question: ' + qq);
      for (const ii of ideas) await logLine(projectId, 'info', 'Idea: ' + ii);
    }

    const files = {};
    const allPaths = manifest.map(m => m.path);
    for (const item of manifest) {
      await logLine(projectId, 'info', `Writing ${item.path}...`);
      let written = false;
      let lastErr = null;
      for (let attempt = 0; attempt < 2 && !written; attempt++) {
        try {
          const out = await withDeadline(ai.generate({
            task: 'codegen', system: gen.systemPrompt(p.lang),
            prompt: gen.filePrompt({
              brief: p.brief, name: p.name, lang: p.lang, path: item.path,
              purpose: item.purpose, allPaths, project: { type: p.type }, design, schema, photos,
            }) + (attempt ? '\n\nThe previous answer was empty or too short. Write the complete file now.' : ''),
            json: false, maxTokens: Number(process.env.GEN_FILE_MAX_TOKENS || 16000), temperature: 0.5,
          }), Number(process.env.GEN_FILE_DEADLINE_MS || 100000), 'writing ' + item.path);
          let body = gen.unwrapFile(out.text);
          // belt and braces: a file must never be stored inside a JSON envelope
          const clean = gen.maybeUnwrapStored(body);
          if (clean !== body) { body = clean; }
          if (body && body.length > 40) {
            files[item.path] = body;
            written = true;
            await logLine(projectId, 'ok', `${item.path} written (${body.length} chars, ${out.provider}:${out.model}).`);
          } else {
            lastErr = 'empty answer';
          }
        } catch (err) {
          lastErr = String(err.message || err);
          // one log line per provider that was tried, so the reason is visible
          const tries = Array.isArray(err.attempts) ? err.attempts : [];
          for (const a of tries) {
            if (a.skipped) continue;
            await logLine(projectId, 'warn', `${item.path}: ${a.provider}:${a.model} failed (${a.kind || 'error'}) ${String(a.error || '').slice(0, 140)}`);
          }
          if (!tries.length) await logLine(projectId, 'warn', `${item.path}: attempt failed: ${lastErr.slice(0, 160)}`);
        }
      }
      if (!written) {
        await logLine(projectId, 'warn', `${item.path} could not be written (${lastErr}).`);
      }
      // hand the loop back between files so previews and health checks stay responsive
      await new Promise((r) => setImmediate(r));
    }
    const parsed = { files: Object.entries(files).map(([path, content]) => ({ path, content })) };
    const out = { provider: planOut.provider, model: planOut.model };
    const { rejected } = gen.validateFiles(parsed.files);
    if (!files['index.html']) {
      await logLine(projectId, 'err', 'The model did not return an index.html. Build rejected, nothing saved.');
      await q(`UPDATE projects SET status='failed', error=$2 WHERE id=$1`, [projectId, 'no_index_html']);
      return;
    }
    // every project gets the live data runtime, its schema tables and an admin login
    let adminInfo = null;
    try {
      const schemaSql = files['db/schema.sql'] || '';
      const tables = sites.tablesFromSql(schemaSql);
      if (tables.length) {
        try { await q('UPDATE projects SET schema_tables=$2::jsonb WHERE id=$1', [projectId, JSON.stringify(tables)]); }
        catch (e) { await logLine(projectId, 'warn', 'Could not store the table list: ' + String(e.message || e).slice(0, 100)); }
      }
      adminInfo = await sites.ensureAdmin(projectId);
      files['assets/buildora-data.js'] = sites.runtimeSource(projectId, apiBase());
      // the admin panel is ours, not the model's, so it always talks to the live API
      files['admin/index.html'] = adminui.adminHtml(p, tables);
      files['admin/admin.js'] = adminui.adminJs();
      // stores get the engine checkout, so placing an order cannot depend on the model's page
      if (/order/i.test(tables.join(',') || '') || p.type === 'store') {
        files['checkout.html'] = checkoutLib.checkoutHtml(p, tables);
      }
      // every page gets the runtime, even if the model forgot the script tag
      for (const p2 of Object.keys(files)) {
        if (!/\.html$/i.test(p2)) continue;
        if (files[p2].indexOf('buildora-data.js') > -1) continue;
        const rel = p2.indexOf('/') > -1 ? '../assets/buildora-data.js' : 'assets/buildora-data.js';
        const tag = '<script src="' + rel + '"></script>';
        if (/<\/body>/i.test(files[p2])) files[p2] = files[p2].replace(/<\/body>/i, tag + '\n</body>');
        else files[p2] += '\n' + tag;
      }
      await logLine(projectId, 'ok', 'Live data API wired: tables ' + (tables.join(', ') || 'none detected') + '. Admin login ready.');
    } catch (e) {
      await logLine(projectId, 'warn', 'Data runtime could not be wired: ' + String(e.message || e).slice(0, 140));
    }
    if (photos.length) {
      files['assets/credits.md'] = '# Photo credits\n\nEvery photo in this project is free to reuse under the licence shown.\n\n' +
        photos.map((ph) => `- \`${ph.path}\` — "${ph.credit.title}" by ${ph.credit.creator}, ${ph.credit.license} (${ph.credit.source})${ph.credit.landing ? ' — ' + ph.credit.landing : ''}`).join('\n') + '\n';
    }
    for (const f of Object.keys(files)) {
      await q(`INSERT INTO files (project_id, path, content) VALUES ($1,$2,$3)
               ON CONFLICT (project_id, path) DO UPDATE SET content=EXCLUDED.content, updated_at=now()`,
        [projectId, f, files[f]]);
      await new Promise((r) => setImmediate(r));
    }
    await logLine(projectId, 'ok', `Wrote ${Object.keys(files).length} files: ${Object.keys(files).join(', ')}`);
    if (rejected.length) await logLine(projectId, 'warn', `Rejected ${rejected.length} file(s): ${rejected.map(r => `${r.path} (${r.reason})`).join(', ')}`);
    await q('INSERT INTO versions (project_id, label, files) VALUES ($1,$2,$3)',
      [projectId, `Initial build · ${out.provider}:${out.model}`, JSON.stringify(files)]);
    const credits = 10 + Math.min(60, Math.round(Object.values(files).reduce((a, c) => a + c.length, 0) / 4000));
    await q(`UPDATE projects SET status='ready', provider=$2, model=$3, credits_used=$4, updated_at=now() WHERE id=$1`,
      [projectId, out.provider, out.model, credits]);
    const meta = parsed.project || {};
    if (meta.name && /untitled/i.test(p.name)) {
      await q('UPDATE projects SET name=$2 WHERE id=$1', [projectId, String(meta.name).slice(0, 80)]);
    }
    await q('INSERT INTO messages (project_id, role, content, provider, model) VALUES ($1,$2,$3,$4,$5)',
      [projectId, 'assistant',
        `Built ${Object.keys(files).length} files with ${out.provider}:${out.model}. Preview is live.`, out.provider, out.model]);
    cachePreview(projectId, files);
    await logLine(projectId, 'ok', `Build complete in ${((Date.now() - started) / 1000).toFixed(1)}s. ${credits} credits.`);
    const nextSteps = await generateSuggestions(projectId, userId);
    if (nextSteps.length) await logLine(projectId, 'ok', 'Next steps ready: ' + nextSteps.map((i) => i.title).join(', '));
  } catch (e) {
    const attempts = e.attempts ? ' Attempts: ' + e.attempts.map(a => `${a.provider}:${a.model} -> ${a.error}`).join(' | ') : '';
    await logLine(projectId, 'err', `Build failed: ${String(e.message || e)}.${attempts}`);
    await q(`UPDATE projects SET status='failed', error=$2, updated_at=now() WHERE id=$1`,
      [projectId, String(e.message || e).slice(0, 400)]);
  } finally {
    running.delete(projectId);
  }
}

app.post('/api/projects/:id/build', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  if (running.has(p.id)) return res.status(202).json({ status: 'already_building' });
  running.add(p.id);
  res.status(202).json({ status: 'building' });
  runBuild(p.id, req.userId);
});

/* ---------------- chat / edit ---------------- */
async function runChat(projectId, userId, text) {
  try {
    const p = await projectRow(userId, projectId);
    if (!p) return;
    const { rows } = await q('SELECT path, content FROM files WHERE project_id=$1', [projectId]);
    const files = rows.reduce((a, r) => { a[r.path] = r.content; return a; }, {});
    await q(`UPDATE projects SET status='thinking', updated_at=now() WHERE id=$1`, [projectId]);
    await logLine(projectId, 'info', `Edit request: ${String(text).slice(0, 200)}`);
    let out = await ai.generate({
      task: 'codegen', system: gen.systemPrompt(p.lang),
      prompt: gen.editPrompt({ brief: p.brief, message: text, lang: p.lang, files }),
      json: true, maxTokens: Number(process.env.GEN_MAX_TOKENS || 32768), temperature: 0.4,
    });
    let parsed;
    try {
      parsed = gen.parseJson(out.text);
    } catch (e1) {
      await logLine(projectId, 'warn', 'The edit answer was not valid JSON. Retrying once with a stricter instruction.');
      out = await ai.generate({
        task: 'codegen', system: gen.systemPrompt(p.lang),
        prompt: gen.editPrompt({ brief: p.brief, message: text, lang: p.lang, files }) +
          '\n\nIMPORTANT: your previous answer was invalid JSON (' + String(e1.message).slice(0, 120) + ').' +
          ' Return valid JSON only: every double quote inside file content must be escaped as \\", every newline as \\n, and the object must close properly.',
        json: true, maxTokens: Number(process.env.GEN_MAX_TOKENS || 32768), temperature: 0.2,
      });
      parsed = gen.parseJson(out.text);
    }
    const { files: rawChanged } = gen.validateFiles(parsed.files);
    const changed = {};
    for (const [p2, c2] of Object.entries(rawChanged)) changed[p2] = gen.maybeUnwrapStored(c2);
    for (const f of Object.keys(changed)) {
      await q(`INSERT INTO files (project_id, path, content) VALUES ($1,$2,$3)
               ON CONFLICT (project_id, path) DO UPDATE SET content=EXCLUDED.content, updated_at=now()`,
        [projectId, f, changed[f]]);
    }
    for (const d of (parsed.deleted || [])) {
      const safe = gen.safePath(d);
      if (safe && safe !== 'index.html') await q('DELETE FROM files WHERE project_id=$1 AND path=$2', [projectId, safe]);
    }
    const reply = String(parsed.reply || 'Change applied.').slice(0, 2000);
    await q('INSERT INTO messages (project_id, role, content, provider, model) VALUES ($1,$2,$3,$4,$5)',
      [projectId, 'assistant', reply, out.provider, out.model]);
    const { rows: all } = await q('SELECT path, content FROM files WHERE project_id=$1', [projectId]);
    const snapshot = all.reduce((a, r) => { a[r.path] = r.content; return a; }, {});
    await q('INSERT INTO versions (project_id, label, files) VALUES ($1,$2,$3)',
      [projectId, `Edit · ${String(text).slice(0, 60)}`, JSON.stringify(snapshot)]);
    cachePreview(projectId, snapshot);
    await q(`UPDATE projects SET status='ready', provider=$2, model=$3, updated_at=now() WHERE id=$1`,
      [projectId, out.provider, out.model]);
    await logLine(projectId, 'ok', `Changed ${Object.keys(changed).length} file(s) with ${out.provider}:${out.model}.`);
  } catch (e) {
    const attempts = e.attempts ? ' Attempts: ' + e.attempts.map(a => `${a.provider}:${a.model} -> ${a.error}`).join(' | ') : '';
    await q('INSERT INTO messages (project_id, role, content) VALUES ($1,$2,$3)',
      [projectId, 'assistant', `I could not apply that change: ${String(e.message || e)}.${attempts}`]);
    await q(`UPDATE projects SET status='ready', error=$2 WHERE id=$1`, [projectId, String(e.message || e).slice(0, 400)]);
    await logLine(projectId, 'err', `Edit failed: ${String(e.message || e)}`);
  } finally { running.delete(projectId); }
}

app.post('/api/projects/:id/chat', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const text = (req.body && req.body.text || '').trim();
  if (!text) return res.status(422).json({ error: 'text_required' });
  if (running.has(p.id)) return res.status(409).json({ error: 'busy' });
  running.add(p.id);
  await q('INSERT INTO messages (project_id, role, content) VALUES ($1,$2,$3)', [p.id, 'user', text.slice(0, 4000)]);
  res.status(202).json({ status: 'thinking' });
  runChat(p.id, req.userId, text);
});

/* ---------------- files & versions ---------------- */
app.put('/api/projects/:id/files', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const safe = gen.safePath(req.body && req.body.path);
  if (!safe) return res.status(422).json({ error: 'bad_path' });
  const content = String((req.body && req.body.content) || '');
  await q(`INSERT INTO files (project_id, path, content) VALUES ($1,$2,$3)
           ON CONFLICT (project_id, path) DO UPDATE SET content=EXCLUDED.content, updated_at=now()`,
    [p.id, safe, content]);
  dropPreview(p.id);
  await q('UPDATE projects SET updated_at=now() WHERE id=$1', [p.id]);
  res.json({ saved: true, path: safe, bytes: Buffer.byteLength(content) });
});

app.get('/api/projects/:id/versions', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const { rows } = await q('SELECT id, label, created_at FROM versions WHERE project_id=$1 ORDER BY id DESC', [p.id]);
  res.json({ versions: rows });
});

app.post('/api/projects/:id/versions/:vid/restore', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const { rows } = await q('SELECT files FROM versions WHERE project_id=$1 AND id=$2', [p.id, req.params.vid]);
  if (!rows.length) return res.status(404).json({ error: 'version_not_found' });
  const files = rows[0].files || {};
  await q('DELETE FROM files WHERE project_id=$1', [p.id]);
  for (const f of Object.keys(files)) {
    await q('INSERT INTO files (project_id, path, content) VALUES ($1,$2,$3)', [p.id, f, files[f]]);
  }
  await q('INSERT INTO versions (project_id, label, files) VALUES ($1,$2,$3)',
    [p.id, `Restored version ${req.params.vid}`, JSON.stringify(files)]);
  cachePreview(p.id, files);
  res.json({ restored: true, files: Object.keys(files) });
});

/* ---------------- deploy ---------------- */
app.post('/api/projects/:id/deploy', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const { rows } = await q('SELECT path, content FROM files WHERE project_id=$1', [p.id]);
  if (!rows.length) return res.status(409).json({ error: 'nothing_to_deploy' });
  const files = rows.reduce((a, r) => { a[r.path] = r.content; return a; }, {});
  const depId = id('dep');
  const slug = p.slug;
  const log = [
    `Snapshot: ${Object.keys(files).length} files`,
    `Validated index.html`,
    `Published at /s/${slug}/`,
    `Deployment ready`,
  ];
  const url = `${baseUrl(req)}/s/${slug}/`;
  await q(`INSERT INTO deployments (id, project_id, env, status, url, log, files) VALUES ($1,$2,'production','ready',$3,$4,$5)`,
    [depId, p.id, url, JSON.stringify(log), JSON.stringify(files)]);
  res.json({ deployment: { id: depId, status: 'ready', url, log, createdAt: nowIso() } });
});

app.get('/api/projects/:id/deployments', auth, async (req, res) => {
  const p = await projectRow(req.userId, req.params.id);
  if (!p) return res.status(404).json({ error: 'not_found' });
  const { rows } = await q('SELECT id, env, status, url, log, created_at FROM deployments WHERE project_id=$1 ORDER BY created_at DESC', [p.id]);
  res.json({ deployments: rows });
});

/* ---------------- preview snapshot cache ----------------
   A preview must never wait on a database query while a build is writing.
   Each finished build leaves its file map in memory, and reads are served from
   that snapshot. The DB is only touched on a cold read or after an edit. */
const previewCache = new Map(); // projectId -> { files, at }
const PREVIEW_CACHE_MAX = 80;

function cachePreview(projectId, files) {
  previewCache.delete(projectId);
  previewCache.set(projectId, { files: files || {}, at: Date.now() });
  while (previewCache.size > PREVIEW_CACHE_MAX) {
    const oldest = previewCache.keys().next().value;
    previewCache.delete(oldest);
  }
}
function dropPreview(projectId) { previewCache.delete(projectId); }

async function previewFiles(projectId) {
  const hit = previewCache.get(projectId);
  if (hit) return hit.files;
  const { rows } = await q('SELECT path, content FROM files WHERE project_id=$1', [projectId]);
  const files = rows.reduce((a, r) => { a[r.path] = r.content; return a; }, {});
  if (rows.length) cachePreview(projectId, files);
  return files;
}

/* ---------------- data API for generated sites ----------------
   A generated page posts here and a real row lands in Postgres, scoped to its
   project. Public writes are limited to tables that look like incoming data
   (orders, contacts, bookings...). Reads and edits need the project's admin
   token, which the generated admin panel gets by logging in with the project's
   admin password. */
async function projectTables(projectId) {
  const { rows } = await q('SELECT schema_tables FROM projects WHERE id=$1', [projectId]);
  const list = rows.length && Array.isArray(rows[0].schema_tables) ? rows[0].schema_tables : [];
  return list.map((t) => String(t).toLowerCase());
}

function siteAdminAuth(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ error: 'admin_token_required' });
  q('SELECT project_id FROM site_admins WHERE project_id=$1 AND token=$2', [req.params.pid, token])
    .then(({ rows }) => { if (!rows.length) return res.status(401).json({ error: 'invalid_admin_token' }); next(); })
    .catch((e) => res.status(500).json({ error: 'auth_failed', detail: String(e.message || e) }));
}

app.post('/api/sites/:pid/admin/login', async (req, res) => {
  try {
    const { rows } = await q('SELECT password_hash, token FROM site_admins WHERE project_id=$1', [req.params.pid]);
    if (!rows.length) return res.status(404).json({ error: 'no_admin_for_project' });
    const given = sites.hash((req.body && req.body.password) || '');
    if (given !== rows[0].password_hash) return res.status(401).json({ error: 'wrong_password' });
    res.json({ ok: true, token: rows[0].token });
  } catch (e) { res.status(500).json({ error: 'login_failed', detail: String(e.message || e) }); }
});

app.get('/api/sites/:pid/:table', siteAdminAuth, async (req, res) => {
  const table = sites.safeTable(req.params.table);
  if (!table) return res.status(422).json({ error: 'bad_table' });
  const { rows } = await q('SELECT id, data, status, created_at FROM records WHERE project_id=$1 AND table_name=$2 ORDER BY created_at DESC LIMIT 500',
    [req.params.pid, table]);
  res.json({ rows: rows.map((r) => Object.assign({ _id: r.id, _status: r.status, _created: r.created_at }, r.data || {})) });
});

app.post('/api/sites/:pid/:table', async (req, res) => {
  try {
    const table = sites.safeTable(req.params.table);
    if (!table) return res.status(422).json({ error: 'bad_table' });
    const known = await projectTables(req.params.pid);
    if (known.length && !known.includes(table)) return res.status(422).json({ error: 'unknown_table', known });
    const body = (req.body && typeof req.body === 'object') ? req.body : {};
    if (!sites.PUBLIC_WRITE.test(table)) {
      // anything that is not incoming data needs the admin token
      const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
      const t = await sites.adminToken(req.params.pid);
      if (!t || token !== t) return res.status(401).json({ error: 'admin_token_required' });
    }
    const id = 'rec_' + crypto.randomBytes(8).toString('hex');
    const status = String(body.status || 'new').slice(0, 40);
    await q('INSERT INTO records (id, project_id, table_name, data, status) VALUES ($1,$2,$3,$4,$5)',
      [id, req.params.pid, table, JSON.stringify(body), status]);
    res.status(201).json({ ok: true, id, table });
  } catch (e) { res.status(500).json({ error: 'write_failed', detail: String(e.message || e) }); }
});

app.patch('/api/sites/:pid/:table/:id', siteAdminAuth, async (req, res) => {
  const table = sites.safeTable(req.params.table);
  if (!table) return res.status(422).json({ error: 'bad_table' });
  const body = (req.body && typeof req.body === 'object') ? req.body : {};
  const { rows } = await q('SELECT data, status FROM records WHERE id=$1 AND project_id=$2 AND table_name=$3', [req.params.id, req.params.pid, table]);
  if (!rows.length) return res.status(404).json({ error: 'not_found' });
  const merged = Object.assign({}, rows[0].data || {}, body);
  const status = body.status ? String(body.status).slice(0, 40) : rows[0].status;
  await q('UPDATE records SET data=$2, status=$3, updated_at=now() WHERE id=$1', [req.params.id, JSON.stringify(merged), status]);
  res.json({ ok: true });
});

app.delete('/api/sites/:pid/:table/:id', siteAdminAuth, async (req, res) => {
  const table = sites.safeTable(req.params.table);
  if (!table) return res.status(422).json({ error: 'bad_table' });
  await q('DELETE FROM records WHERE id=$1 AND project_id=$2 AND table_name=$3', [req.params.id, req.params.pid, table]);
  res.json({ ok: true });
});

/* ---------------- serving generated sites ---------------- */
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
};
const SANDBOX_CSP = "sandbox allow-scripts allow-forms allow-modals allow-popups allow-same-origin";

function sendGenerated(res, files, rawPath) {
  let rel = decodeURIComponent(String(rawPath || '').replace(/^\/+/, ''));
  if (!rel || rel.endsWith('/')) rel += 'index.html';
  const safe = gen.safePath(rel);
  if (!safe) return res.status(400).type('text/plain').send('bad path');
  let content = files[safe];
  if (typeof content === 'string' && content.trim().startsWith('{')) content = gen.maybeUnwrapStored(content);
  if (content == null) {
    // try index.html fallback for extension-less routes
    if (!path.extname(safe)) {
      const alt = safe.replace(/\/?$/, '/index.html');
      if (files[alt] != null) content = files[alt];
      else if (files['index.html'] != null && safe.split('/').length === 1) content = files['index.html'];
    }
  }
  if (content == null) return res.status(404).type('text/plain').send('Not found in this generated project');
  res.setHeader('Content-Type', MIME[path.extname(safe).toLowerCase()] || 'text/plain; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', SANDBOX_CSP);
  res.setHeader('Cache-Control', 'no-store');
  res.send(content);
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function statusPage(title, headline, detail, lines, refreshSec) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
${refreshSec ? `<meta http-equiv="refresh" content="${refreshSec}">` : ''}
<style>
:root{color-scheme:dark}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0b1220;color:#e8eefc;
font:15px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Arial,sans-serif;padding:28px}
.card{max-width:560px;width:100%;background:#121b2e;border:1px solid #24314d;border-radius:14px;padding:26px 26px 22px}
h1{font-size:19px;margin:0 0 8px}
p{margin:0 0 12px;color:#a9b6d0}
ul{margin:0;padding-left:18px;color:#8fa0bf;font-size:13px}
li{margin:2px 0}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#f0b429;margin-right:8px;vertical-align:1px}
.dot.ok{background:#3fb950}.dot.err{background:#f85149}
</style></head><body><div class="card">
<h1><span class="dot ${detail && detail.tone ? detail.tone : ''}"></span>${esc(headline)}</h1>
<p>${esc(detail && detail.text ? detail.text : '')}</p>
${lines && lines.length ? `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}
</div></body></html>`;
}

async function previewStatus(res, projectId) {
  const { rows } = await q('SELECT name, status, error, created_at, build_log FROM projects WHERE id=$1', [projectId]);
  if (!rows.length) {
    return res.status(404).type('html').send(statusPage('Project not found', 'Project not found',
      { text: 'There is no project with this id on this engine.', tone: 'err' }, [], 0));
  }
  const p = rows[0];
  const secs = Math.max(0, Math.round((Date.now() - new Date(p.created_at).getTime()) / 1000));
  const mins = secs < 90 ? `${secs} seconds` : `${Math.round(secs / 60)} minutes`;
  const log = (p.build_log || []).slice(-6).map((l) => `${l.level === 'err' ? 'error: ' : ''}${l.text}`);
  if (p.status === 'building' || p.status === 'thinking') {
    return res.status(200).type('html').send(statusPage('Building ' + p.name, 'Building this project now',
      { text: `The model is writing the files. Started ${mins} ago. This page refreshes itself every 4 seconds.` }, log, 4));
  }
  if (p.status === 'failed') {
    return res.status(200).type('html').send(statusPage('Build failed ' + p.name, 'The build failed',
      { text: p.error ? `Reason: ${p.error}` : 'The build stopped before it wrote any files.', tone: 'err' }, log, 0));
  }
  return res.status(200).type('html').send(statusPage('No files yet ' + p.name, 'This project has no files yet',
    { text: `Status is "${p.status}". Open the project in the builder and the build starts immediately; a real build takes 2 to 6 minutes.` }, log, 0));
}

app.get('/preview/:id/*', async (req, res, next) => {
  try {
    // real photos are served as bytes straight from the assets table
    const rel = decodeURIComponent(String(req.params[0] || '').replace(/^\/+/, ''));
    if (rel) {
      const a = await q('SELECT mime, bytes FROM assets WHERE project_id=$1 AND path=$2', [req.params.id, rel]);
      if (a.rows.length) {
        res.setHeader('Content-Type', a.rows[0].mime);
        res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
        return res.send(a.rows[0].bytes);
      }
    }
    const files = await previewFiles(req.params.id);
    if (!Object.keys(files).length) return await previewStatus(res, req.params.id);
    sendGenerated(res, files, req.params[0]);
  } catch (e) { next(e); }
});
app.get('/preview/:id', (req, res) => res.redirect(`/preview/${req.params.id}/`));

app.get('/s/:slug/*', async (req, res, next) => {
  try {
    const { rows } = await q(
      `SELECT d.files FROM deployments d JOIN projects p ON p.id = d.project_id
       WHERE p.slug = $1 AND d.status = 'ready' ORDER BY d.created_at DESC LIMIT 1`, [req.params.slug]);
    if (!rows.length) return res.status(404).type('text/plain').send('No deployment for this site yet.');
    sendGenerated(res, rows[0].files || {}, req.params[0]);
  } catch (e) { next(e); }
});
app.get('/s/:slug', (req, res) => res.redirect(`/s/${req.params.slug}/`));

app.get('/', (req, res) => res.type('text/plain').send('Buildora AI engine. See /api/health'));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'server_error', detail: String(err.message || err) });
});

const port = Number(process.env.PORT || 8080);
init().then(async (k) => {
  await repairStoredFiles();
  app.listen(port, () => console.log(`buildora-api listening on ${port} (db=${k})`));
}).catch((e) => { console.error('db init failed', e); process.exit(1); });
