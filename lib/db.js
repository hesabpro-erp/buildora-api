'use strict';
/* Postgres in production (Render), an embedded Postgres (PGlite) for local runs.
   Both expose query(text, params) -> {rows}. */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, email TEXT, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), last_seen TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL, slug TEXT NOT NULL, type TEXT NOT NULL DEFAULT 'website',
  lang TEXT NOT NULL DEFAULT 'en', brief TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft', build_log JSONB NOT NULL DEFAULT '[]'::jsonb,
  error TEXT, provider TEXT, model TEXT, credits_used INT NOT NULL DEFAULT 0,
  suggestions JSONB NOT NULL DEFAULT '[]'::jsonb,
  schema_tables JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS files (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  path TEXT NOT NULL, content TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (project_id, path)
);
CREATE TABLE IF NOT EXISTS messages (
  id BIGSERIAL PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  role TEXT NOT NULL, content TEXT NOT NULL, provider TEXT, model TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS versions (
  id BIGSERIAL PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  label TEXT NOT NULL, files JSONB NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS deployments (
  id TEXT PRIMARY KEY, project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  env TEXT NOT NULL DEFAULT 'production', status TEXT NOT NULL, url TEXT,
  log JSONB NOT NULL DEFAULT '[]'::jsonb, files JSONB, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS assets (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  path TEXT NOT NULL, mime TEXT NOT NULL, bytes BYTEA NOT NULL, credit JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(), PRIMARY KEY (project_id, path)
);
CREATE TABLE IF NOT EXISTS records (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  table_name TEXT NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS records_project_table ON records (project_id, table_name, created_at DESC);
CREATE TABLE IF NOT EXISTS site_admins (
  project_id TEXT PRIMARY KEY REFERENCES projects(id) ON DELETE CASCADE,
  password_hash TEXT NOT NULL,
  password_hint TEXT,
  token TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS provider_stats (
  provider TEXT NOT NULL, model TEXT NOT NULL, ok_count INT NOT NULL DEFAULT 0,
  fail_count INT NOT NULL DEFAULT 0, last_error TEXT, last_latency_ms INT,
  cooldown_until TIMESTAMPTZ, updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (provider, model)
);
`;

let impl = null;

async function init() {
  if (process.env.DATABASE_URL) {
    const { Pool } = require('pg');
    const pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: /render\.com|sslmode=require|neon\.tech|supabase/.test(process.env.DATABASE_URL)
        ? { rejectUnauthorized: false } : undefined,
      max: 5,
    });
    impl = { kind: 'postgres', query: (t, p) => pool.query(t, p) };
  } else {
    const { PGlite } = require('@electric-sql/pglite');
    const dir = process.env.PGLITE_DIR || '/tmp/buildora-pglite';
    const db = new PGlite(dir);
    await db.waitReady;
    impl = { kind: 'pglite', query: (t, p) => db.query(t, p), exec: (sql) => db.exec(sql) };
  }
  if (impl.exec) await impl.exec(SCHEMA); else await impl.query(SCHEMA);
  for (const sql of LATE_COLUMNS) {
    try { await impl.query(sql); } catch (e) { /* column already there */ }
  }
  return impl.kind;
}

async function q(text, params) {
  if (!impl) await init();
  return impl.query(text, params);
}


/* older installs: add the columns that came later */
const LATE_COLUMNS = [
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS suggestions JSONB NOT NULL DEFAULT '[]'::jsonb",
  "ALTER TABLE projects ADD COLUMN IF NOT EXISTS schema_tables JSONB NOT NULL DEFAULT '[]'::jsonb",
];
module.exports = { q, init, kind: () => (impl ? impl.kind : null) };
