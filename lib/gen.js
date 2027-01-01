'use strict';
/* Prompt construction + validation for generated projects.
   The model returns JSON. We never trust it: paths are sanitised, sizes capped,
   and a build only counts as successful if a real index.html came back. */

const MAX_FILES = 40;
const MAX_FILE_BYTES = 300 * 1024;
const MAX_TOTAL_BYTES = 2 * 1024 * 1024;

const TYPES = {
  website: 'a marketing/business website',
  store: 'an online store with product listings and a cart',
  saas: 'a SaaS product site with pricing and a signup flow',
  booking: 'a booking site with services and an appointment request form',
  dashboard: 'an admin dashboard with data views',
  portfolio: 'a personal portfolio',
  restaurant: 'a restaurant site with a menu and reservations',
  education: 'an online course platform',
  crm: 'a CRM application',
  erp: 'an ERP/business operations system',
};

function systemPrompt(lang) {
  return [
    'You are Buildora, a senior product engineer that ships working front-end projects.',
    'You always answer with a single JSON object and nothing else.',
    'The code you write must actually run in a browser with no build step: plain HTML, CSS and vanilla JS only.',
    'No frameworks, no bundlers, no npm packages, no external CDNs, no remote images (use CSS gradients, inline SVG or emoji).',
    'Every page must be self-contained, responsive, accessible and look like a premium product.',
    lang === 'ar'
      ? 'All visible copy must be in Modern Standard Arabic and every page must set dir="rtl" and lang="ar".'
      : 'All visible copy must be in English and every page must set dir="ltr" and lang="en".',
  ].join(' ');
}

const FILE_SHAPE = `{
  "project": {
    "name": "short product name",
    "tagline": "one line",
    "type": "website|store|saas|booking|dashboard|portfolio|restaurant|education|crm|erp",
    "palette": {"primary":"#hex","secondary":"#hex","background":"#hex","surface":"#hex","text":"#hex","muted":"#hex","accent":"#hex"}
  },
  "plan": {"pages":["..."],"features":["..."],"stack":"static HTML/CSS/JS"},
  "files": [ {"path": "index.html", "content": "<!doctype html> ..."} ]
}`;

function buildPrompt({ brief, type, name, lang, existingFiles }) {
  const kind = TYPES[type] || TYPES.website;
  const lines = [
    `Build ${kind} for this request:`,
    '"""',
    String(brief).slice(0, 4000),
    '"""',
    name ? `The product is called "${name}".` : '',
    '',
    'Rules:',
    '- Produce between 3 and 12 files. index.html is required.',
    '- Put CSS in assets/styles.css and JS in assets/app.js (or inline in a <style>/<script> if a page needs something page-specific).',
    '- If the request implies more than one page, create real extra .html files and link them from the nav.',
    '- Every interactive control must do something real in the browser (filter, cart with localStorage, form validation with a visible result, tabs, modal, theme toggle). Never leave a dead button.',
    '- Include a working contact/checkout/booking form that validates input and shows a success or error message in the page. Do not pretend to send data to a server; say plainly that the message is stored locally or needs a backend.',
    '- No placeholder lorem ipsum: write real copy for this business in the requested language.',
    '- Mobile-first responsive layout, visible focus states, semantic HTML.',
    '- Content inside JSON strings: escape newlines as \\n and double quotes as \\".',
    '',
    'Return exactly this shape:',
    FILE_SHAPE,
  ];
  if (existingFiles) {
    lines.push('', 'The project already has these files. Return the full new content of every file you change, and only those:',
      Object.keys(existingFiles).join(', '));
  }
  return lines.filter(Boolean).join('\n');
}

function editPrompt({ brief, message, lang, files }) {
  const tree = Object.keys(files).map(p => `- ${p} (${files[p].length} bytes)`).join('\n');
  const head = `Existing project brief:\n"""${String(brief || '').slice(0, 1500)}"""\n\nFiles:\n${tree}\n\n`;
  const bodies = Object.entries(files).slice(0, 14)
    .map(([p, c]) => `===== ${p} =====\n${c.slice(0, 12000)}`).join('\n\n');
  return head + bodies + `\n\nChange request from the user:\n"""${String(message).slice(0, 3000)}"""\n\n` +
    `Apply the change. Return JSON: {"reply":"one short paragraph in the user's language describing exactly what you changed",` +
    `"files":[{"path":"...","content":"full new file content"}],"deleted":["paths to delete"]}.` +
    ` Only include files you actually changed. Keep the existing design language unless asked to change it.` +
    (lang === 'ar' ? ' Reply in Arabic.' : ' Reply in English.');
}

function parseJson(text) {
  let t = String(text || '').trim();
  if (t.startsWith('```')) t = t.replace(/^```[a-z]*\s*/i, '').replace(/```\s*$/, '');
  const first = t.indexOf('{');
  const last = t.lastIndexOf('}');
  if (first > 0 || last < t.length - 1) t = t.slice(first, last + 1);
  return JSON.parse(t);
}

function safePath(p) {
  const clean = String(p || '').replace(/\\/g, '/').replace(/^\/+/, '').trim();
  if (!clean || clean.includes('..') || clean.length > 180) return null;
  if (!/^[A-Za-z0-9._\-\/ ]+$/.test(clean)) return null;
  return clean;
}

function validateFiles(raw) {
  const out = {};
  let total = 0;
  const rejected = [];
  const list = Array.isArray(raw) ? raw : [];
  for (const f of list.slice(0, MAX_FILES * 2)) {
    const path = safePath(f && f.path);
    const content = typeof (f && f.content) === 'string' ? f.content : null;
    if (!path || content == null) { rejected.push({ path: f && f.path, reason: 'bad_path_or_content' }); continue; }
    if (Buffer.byteLength(content) > MAX_FILE_BYTES) { rejected.push({ path, reason: 'too_large' }); continue; }
    if (Object.keys(out).length >= MAX_FILES) { rejected.push({ path, reason: 'too_many_files' }); continue; }
    total += Buffer.byteLength(content);
    if (total > MAX_TOTAL_BYTES) { rejected.push({ path, reason: 'project_too_large' }); break; }
    out[path] = content;
  }
  return { files: out, rejected };
}


/* ---------- two-step generation: a small manifest, then one raw file at a time ----------
   A single JSON blob with 6 files inside is where big outputs break (truncation,
   bad escapes). A manifest is small and reliable, and each file is asked for as raw
   text, so there is no JSON escaping to get wrong. */

function planPrompt({ brief, type, name, lang }) {
  const kind = TYPES[type] || TYPES.website;
  return [
    `You are planning ${kind} for this request:`,
    '"""',
    String(brief).slice(0, 4000),
    '"""',
    name ? `The product is called "${name}".` : '',
    '',
    'Return a small JSON manifest describing the project. No code, no file contents.',
    '{"project":{"name":"short product name","tagline":"one line","type":"website"},"plan":{"pages":["..."],"features":["..."],"stack":"static HTML/CSS/JS"},"files":[{"path":"index.html","purpose":"what this file contains, one line"}]}',
    'Rules: 3 to 7 files. index.html is required. If there is more than one page, add real .html pages.',
    'Put shared CSS in assets/styles.css and shared JS in assets/app.js.',
    'No frameworks, no CDNs, no remote images.',
    lang === 'ar' ? 'The site is in Arabic and RTL.' : 'The site is in English and LTR.',
  ].filter(Boolean).join('\n');
}

function filePrompt({ brief, name, lang, path, purpose, allPaths, project }) {
  return [
    `Project: ${name || (project && project.name) || 'the site'}.`,
    `Brief:\n"""${String(brief).slice(0, 2500)}"""`,
    `Files in this project: ${allPaths.join(', ')}.`,
    '',
    `Write ONLY the complete content of the file "${path}" (${purpose || 'part of the site'}).`,
    'Output the file content and nothing else: no explanation, no markdown fences, and no JSON wrapper such as {"file": ...}. Start directly with the file\'s first character.',
    path.endsWith('.html')
      ? `Start with <!doctype html> and include lang and dir on <html> (dir="${lang === 'ar' ? 'rtl' : 'ltr'}", lang="${lang === 'ar' ? 'ar' : 'en'}"). Link the shared CSS and JS with relative paths.`
      : path.endsWith('.css')
        ? 'Write the complete stylesheet, including responsive rules and visible focus states.'
        : path.endsWith('.js')
          ? 'Write the complete vanilla JavaScript. Every control must do something real. Guard localStorage in try/catch.'
          : 'Write the complete file.',
    lang === 'ar' ? 'All visible copy must be in Modern Standard Arabic.' : 'All visible copy must be in English.',
    'No lorem ipsum: write real copy for this business.',
  ].join('\n');
}

function stripFences(text) {
  let t = String(text || '').trim();
  t = t.replace(/^```[a-zA-Z]*\s*/, '').replace(/```\s*$/, '');
  return t.trim();
}

/* Models sometimes answer a "write this file" request with a JSON envelope
   {"file": "...", "content": "..."} instead of the raw file. Unwrap it. */
function repairHtmlStart(t) {
  // models occasionally emit "<lang=..." instead of "<html lang=..."
  if (/^\s*<!doctype html>/i.test(t)) {
    return t.replace(/^\s*(<!doctype html>\s*)<lang=/i, '$1<html lang=');
  }
  return t;
}

function unwrapFile(text) {
  let t = stripFences(text);
  if (t.charAt(0) === '{') {
    try {
      const o = JSON.parse(t);
      const v = o.content || o.code || o.fileContent || o.body || o.text;
      if (typeof v === 'string' && v.trim()) return repairHtmlStart(v);
    } catch (e) { /* fall through to the regex */ }
    const m = t.match(/"content"\s*:\s*"((?:[^"\\]|\\.)*)"/);
    if (m) { try { return JSON.parse('"' + m[1] + '"'); } catch (e) {} }
  }
  return repairHtmlStart(t);
}

function normalizeManifest(parsed) {
  const raw = Array.isArray(parsed && parsed.files) ? parsed.files : [];
  const out = [];
  const seen = new Set();
  for (const f of raw) {
    const p = typeof f === 'string' ? f : (f && f.path);
    const safe = safePath(p);
    if (!safe || seen.has(safe)) continue;
    if (out.length >= 8) break;
    seen.add(safe);
    out.push({ path: safe, purpose: (f && f.purpose) || '' });
  }
  if (!seen.has('index.html')) out.unshift({ path: 'index.html', purpose: 'the home page' });
  return out;
}

module.exports = { systemPrompt, buildPrompt, editPrompt, parseJson, validateFiles, safePath, TYPES,
  planPrompt, filePrompt, stripFences, normalizeManifest, unwrapFile };
