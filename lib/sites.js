'use strict';
/* Real persistence for generated sites.
   Every project gets its own rows in Postgres, addressed by the project's own
   schema tables, so an order placed on a generated page is a real row and the
   generated admin panel reads the same rows back. Nothing here trusts the
   browser: writes are validated against the project's table list, admin reads
   need the project's admin token. */

const crypto = require('crypto');
const { q } = require('./db');

const SAFE_TABLE = /^[a-z][a-z0-9_]{0,40}$/i;
const PUBLIC_WRITE = /(order|contact|message|booking|appointment|reservation|subscribe|newsletter|review|inquir|lead|signup|ticket)/i;

function safeTable(name) { const t = String(name || '').trim(); return SAFE_TABLE.test(t) ? t : null; }

function makePassword() {
  const words = ['ember', 'cedar', 'harbor', 'copper', 'olive', 'saffron', 'indigo', 'willow', 'atlas', 'summit'];
  const w = words[crypto.randomInt(words.length)];
  return w + '-' + crypto.randomBytes(3).toString('hex');
}
function hash(pw) { return crypto.createHash('sha256').update('buildora:' + String(pw)).digest('hex'); }

async function ensureAdmin(projectId) {
  const { rows } = await q('SELECT project_id, password_hash, password_hint, token FROM site_admins WHERE project_id=$1', [projectId]);
  if (rows.length) return { password: rows[0].password_hint, token: rows[0].token };
  const password = makePassword();
  const token = crypto.randomBytes(24).toString('hex');
  await q('INSERT INTO site_admins (project_id, password_hash, password_hint, token) VALUES ($1,$2,$3,$4) ON CONFLICT (project_id) DO NOTHING',
    [projectId, hash(password), password, token]);
  const again = await q('SELECT password_hint, token FROM site_admins WHERE project_id=$1', [projectId]);
  return { password: again.rows[0].password_hint, token: again.rows[0].token };
}

async function adminToken(projectId) {
  const { rows } = await q('SELECT token FROM site_admins WHERE project_id=$1', [projectId]);
  return rows.length ? rows[0].token : null;
}

/* Extract the table names a project's own schema defines, so the data API is
   driven by db/schema.sql rather than by a hard-coded store model. */
function tablesFromSql(sql) {
  const out = [];
  const re = /create\s+table\s+(?:if\s+not\s+exists\s+)?["'`]?([a-zA-Z_][a-zA-Z0-9_]*)["'`]?/gi;
  let m;
  while ((m = re.exec(String(sql || '')))) out.push(m[1].toLowerCase());
  return Array.from(new Set(out));
}

function runtimeSource(projectId, apiBase) {
  return `/* Buildora data runtime: every read and write goes to the live API, not to the browser. */
(function () {
  var BASE = ${JSON.stringify(apiBase)};
  var PID = ${JSON.stringify(projectId)};
  var KEY = 'buildora.site.' + PID + '.token';
  function token() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function setToken(t) { try { localStorage.setItem(KEY, t); } catch (e) {} }
  function req(path, opts) {
    opts = opts || {};
    var headers = { 'content-type': 'application/json' };
    if (token()) headers.authorization = 'Bearer ' + token();
    return fetch(BASE + path, {
      method: opts.method || 'GET', headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) { var e = new Error((d && (d.error || d.detail)) || ('HTTP ' + r.status)); e.status = r.status; throw e; }
        return d;
      });
    });
  }
  window.Buildora = {
    projectId: PID, api: BASE,
    login: function (password) { return req('/api/sites/' + PID + '/admin/login', { method: 'POST', body: { password: password } }).then(function (d) { setToken(d.token); return d; }); },
    logout: function () { setToken(''); },
    isAdmin: function () { return !!token(); },
    list: function (table) { return req('/api/sites/' + PID + '/' + table).then(function (d) { return d.rows || []; }); },
    create: function (table, row) { return req('/api/sites/' + PID + '/' + table, { method: 'POST', body: row }); },
    update: function (table, id, row) { return req('/api/sites/' + PID + '/' + table + '/' + id, { method: 'PATCH', body: row }); },
    remove: function (table, id) { return req('/api/sites/' + PID + '/' + table + '/' + id, { method: 'DELETE' }); }
  };
})();
`;
}

module.exports = { ensureAdmin, adminToken, tablesFromSql, runtimeSource, safeTable, PUBLIC_WRITE, hash };
