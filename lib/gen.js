'use strict';
/* Prompt construction + validation for generated projects.
   The model returns JSON. We never trust it: paths are sanitised, sizes capped,
   and a build only counts as successful if a real index.html came back. */

const MAX_FILES = 40;
const MAX_FILE_BYTES = 300 * 1024;
const MAX_TOTAL_BYTES = 2 * 1024 * 1024;

const TYPES = {
  website: 'a marketing/business website',
  store: 'an online store with a catalogue, product pages, cart and checkout',
  saas: 'a SaaS product site with pricing and a signup flow',
  booking: 'a booking site with services and an appointment request form',
  dashboard: 'an admin dashboard with data views',
  portfolio: 'a personal portfolio',
  restaurant: 'a restaurant site with a menu and reservations',
  education: 'an online course platform',
  crm: 'a CRM application',
  erp: 'an ERP/business operations system',
};

const DESIGN_RULES = [
  'Design is the product: every project must have a real visual identity, never a default look.',
  'Commit to one design direction that fits this business, and use it on every page: a palette of 5 to 7 hex colours',
  '(primary, secondary, background, surface, text, muted, accent), a type scale such as 12/14/16/20/28/40px with one',
  'display face and one body face, and a spacing scale on a 4px/8px grid.',
  'Declare every colour, size, radius and space as a CSS custom property on :root and use only those variables.',
  'Use generous whitespace, clear hierarchy, real hover and focus states, and AA contrast. No unstyled HTML, no stock template look.',
].join(' ');

const DESIGN_SYSTEM = [
  'Buildora design system: one fixed, controlled visual language. Never invent a different one per project;',
  'the only free choice is the palette hex values, chosen to fit the client.',
  'Tokens on :root, always with these names: --bg, --surface, --surface-2, --text, --muted, --primary, --primary-ink,',
  '--accent, --border, --radius-sm 8px, --radius 14px, --radius-lg 22px, --space-1 4px, --space-2 8px, --space-3 12px,',
  '--space-4 16px, --space-5 24px, --space-6 32px, --space-7 48px, --space-8 64px,',
  '--shadow-1 0 1px 2px rgba(0,0,0,.06), --shadow-2 0 10px 30px rgba(0,0,0,.12),',
  '--fs-xs 12px, --fs-sm 14px, --fs-md 16px, --fs-lg 20px, --fs-xl 28px, --fs-2xl 40px, --fs-3xl 56px.',
  'Layout: 1160px max-width container, 24px gutters, 12-column grid, sections separated by --space-8.',
  'Chrome on every page: a sticky top nav (wordmark left, 4 to 6 links, one primary button right), and a footer with',
  '4 columns and a small legal line.',
  'Components: solid primary button (radius 999px, --primary background, --primary-ink text), ghost secondary button,',
  '44px inputs with --radius-sm and a 2px --primary focus ring, cards with --surface, --radius and --shadow-1,',
  '3-up feature grid, badge pills, and a table style for admin screens.',
  'Type: one display font for headings and a system body font, headings tracking -0.02em, body line-height 1.6.',
  'Never restyle a component per page: same buttons, inputs, cards and spacing everywhere.',
].join(' ');

const CLASS_CONTRACT = [
  'Fixed class contract: every page uses exactly these class names and the stylesheet styles exactly these.',
  'Chrome: .nav (sticky bar), .nav__brand, .nav__links, .nav__link, .nav__cta.',
  'Sections: .section, .container (1160px), .section__head, .section__title, .section__sub.',
  'Hero: .hero, .hero__title, .hero__sub, .hero__actions, .hero__media.',
  'Components: .btn, .btn--primary, .btn--ghost, .card, .card__title, .card__text, .card__media,',
  '.grid, .grid--2, .grid--3, .badge, .price, .form, .field, .field__label, .input, .textarea, .select,',
  '.table, .table th, .table td, .footer, .footer__col, .footer__title.',
  'Utility: .row (flex row), .stack (flex column), .muted, .center, .sr-only.',
  'Do not invent alternative names for these, and do not leave a control without its class.',
].join(' ');

const DATA_RULES = [
  'Every project ships a real database design in db/schema.sql: CREATE TABLE statements for the entities this product',
  'needs, with primary keys, foreign keys, relations, sensible types and indexes, plus INSERT seed rows (at least 3 per',
  'table) so the interface shows real data.',
  'Every project ships its own admin panel in admin/index.html and admin/admin.js: a login gate, a dashboard that lists,',
  'creates, edits and deletes rows of every table in db/schema.sql, with search, an add/edit form, delete with confirmation,',
  'and the same data the public pages read.',
  'Data is real, never fake: this project ships assets/buildora-data.js, which defines window.Buildora with list, create,',
  'update, remove and login. Load it with <script src="assets/buildora-data.js"></script> before your own scripts.',
  'Every form that takes an order, booking, message, review or subscription must call Buildora.create("<table>", row) and',
  'show the returned id or a real error; the admin panel must call Buildora.login(password), then Buildora.list,',
  'Buildora.create, Buildora.update and Buildora.remove on the schema tables. localStorage may hold UI state only,',
  'never the data itself.',
].join(' ');

function systemPrompt(lang) {
  return [
    'You are Buildora, a senior product engineer that ships working front-end projects.',
    'You always answer with a single JSON object and nothing else.',
    'The code you write must actually run in a browser with no build step: plain HTML, CSS and vanilla JS only.',
    'No frameworks, no bundlers, no npm packages, no external CDNs, no remote images (use CSS gradients, inline SVG or emoji).',
    'Every page must be self-contained, responsive, accessible and look like a premium product.',
    DESIGN_RULES,
    DESIGN_SYSTEM,
    CLASS_CONTRACT,
    DATA_RULES,
    lang === 'ar'
      ? 'This project is Arabic: every visible word is written in Modern Standard Arabic (never translated English), every page sets dir="rtl" lang="ar", the font stack is Arabic-first (Noto Kufi Arabic, Tajawal, Cairo, system-ui), and layout, alignment, spacing and icons are mirrored for right-to-left.'
      : 'This project is English: every page sets dir="ltr" lang="en".',
  ].join(' ');
}

function isStoreBrief(brief, type) {
  if (type === 'store') return true;
  return /(online store|e-?commerce|web ?shop|store|shop|boutique|متجر|موقع بيع|تجارة|محل)/i.test(String(brief || ''));
}

const REQUIRED_FILES = [
  { path: 'index.html', purpose: 'the home page' },
  { path: 'assets/styles.css', purpose: 'the shared design system: palette variables, type scale, spacing, components' },
  { path: 'assets/app.js', purpose: 'shared browser behaviour for the public pages' },
  { path: 'db/schema.sql', purpose: 'the database schema: tables, relations, indexes and seed rows' },
  { path: 'admin/index.html', purpose: 'the admin panel: login gate and CRUD screens for every table' },
  { path: 'admin/admin.js', purpose: 'admin panel logic: login, then list, create, edit and delete rows through the live data API' },
];

function planPrompt({ brief, type, name, lang }) {
  const kind = TYPES[type] || TYPES.website;
  const store = isStoreBrief(brief, type);
  return [
    `You are planning ${kind} for this request:`,
    '"""',
    String(brief).slice(0, 4000),
    '"""',
    name ? `The product is called "${name}".` : '',
    '',
    'Return one JSON manifest describing the project. No code, no file contents.',
    '{"project":{"name":"short product name","tagline":"one line","type":"website|store|saas|booking|dashboard|portfolio|restaurant|education|crm|erp"},' +
      '"design":{"direction":"one line naming the visual direction","palette":{"primary":"#hex","secondary":"#hex","background":"#hex","surface":"#hex","text":"#hex","muted":"#hex","accent":"#hex"},"typography":{"display":"font family","body":"font family","scale":"12/14/16/20/28/40px"},"notes":"one line on spacing, radius and mood"},' +
      '"schema":{"tables":[{"name":"table_name","columns":["id INTEGER PRIMARY KEY","name TEXT NOT NULL"],"relations":["orders.product_id -> products.id"],"seed":["one sample row"]}]},' +
      '"images":[{"name":"short label","query":"a concrete photo search, e.g. handmade leather tote bag studio","use":"hero|product|catalog|gallery|team"}],' +
      '"questions":["two or three sharp questions you would ask the client"],' +
      '"ideas":["three or four features this business should have that the brief did not mention"],' +
      '"plan":{"pages":["..."],"features":["..."],"stack":"static HTML/CSS/JS"},' +
      '"files":[{"path":"index.html","purpose":"what this file contains, one line"}]}',
    'Rules:',
    '- The design system is fixed (nav, hero, cards, buttons, inputs, tables, spacing, type scale). Your only design choice is the palette: pick 5 to 7 hex colours that fit this business. Never default blue and grey.',
    '- Design a real schema with relations and seed data: every entity the product needs. Even a marketing site needs at least one table (contacts or content) that the admin panel manages.',
    '- Ask 2 or 3 sharp clarifying questions a good agency would ask, and propose 3 or 4 ideas that make the product better than what was asked.',
    '- List up to 6 images: real photographs this site needs. Each query is 2 to 5 plain English words that name the object itself, like "leather duffel bag" or "coffee cart", not a pile of adjectives; it must be specific enough that a photo library returns exactly that thing. No brand names, no people\'s names. For a store, one per product.',
    '- Required files in every project: index.html, assets/styles.css, assets/app.js, db/schema.sql, admin/index.html, admin/admin.js. Then add the pages this product needs.',
    '- 6 to 12 files total. If there is more than one page, add real .html pages and link them from the nav.',
    store ? '- This is an online store and must be complete: shop.html catalogue with categories, filters and search; product.html detail driven by ?id= with a gallery, price, delivery line and an add-to-cart button; cart.html with quantity, remove and totals; checkout.html with a validated order form that saves an order; orders.html history; and the admin panel managing products and orders. Plus any customisation asked for.' : '',
    store ? '- Cart and header follow the Amazon pattern: a dark utility bar, a logo, a wide search field with a category dropdown, an account menu and a cart button that shows the live item count; the cart page lists line items with quantity selectors, a remove link, a subtotal box on the right and a clear proceed-to-checkout button. The cart count updates on every page.' : '',
    '- No frameworks, no CDNs, no remote images.',
    lang === 'ar' ? 'The site is in Arabic and RTL: every page in Arabic, dir="rtl" lang="ar".' : 'The site is in English and LTR.',
  ].filter(Boolean).join('\n');
}

function designBrief(design) {
  if (!design) return '';
  const p = design.palette || {};
  const t = design.typography || {};
  const pal = ['primary', 'secondary', 'background', 'surface', 'text', 'muted', 'accent']
    .filter((k) => p[k]).map((k) => `${k} ${p[k]}`).join(', ');
  return [
    design.direction ? `Design direction: ${design.direction}.` : '',
    pal ? `Use exactly this palette: ${pal}.` : '',
    (t.display || t.body) ? `Type: display ${t.display || 'system-ui'}, body ${t.body || 'system-ui'}, scale ${t.scale || '12/14/16/20/28/40px'}.` : '',
    design.notes ? `Notes: ${design.notes}.` : '',
  ].filter(Boolean).join(' ');
}

function schemaBrief(schema) {
  const tables = (schema && Array.isArray(schema.tables)) ? schema.tables : [];
  if (!tables.length) return '';
  return 'Database tables planned: ' + tables.map((t) => {
    const cols = (t.columns || []).join('; ');
    const rel = (t.relations || []).join('; ');
    return `${t.name} (${cols})${rel ? ' [' + rel + ']' : ''}`;
  }).join(' | ') + '.';
}

function photoBrief(photos, path) {
  if (!Array.isArray(photos) || !photos.length) {
    return 'No photographs are available for this project: use CSS gradients, inline SVG or emoji for every image, never an external image URL.';
  }
  const list = photos.map((p) => `- ${p.path} (${p.use || 'photo'}) ${p.label ? '— ' + p.label : ''}`).join('\n');
  const credits = photos.map((p) => `${p.credit.creator} / ${p.credit.license} / ${p.credit.source}`).join('; ');
  const out = [
    'Real photographs are already in this project. Use these exact local files with <img> tags and real alt text. Never invent an image path, never reference a file that is not on this list, never use a placeholder or an external URL. If a page needs more pictures than this list has, reuse one of these files or draw a CSS gradient block instead:',
    list,
  ];
  if (/\.html$/i.test(path)) {
    out.push('Credit the photographers in the footer in one small muted line: "Photos: ' + credits + '".');
  }
  return out.join('\n');
}

function filePrompt({ brief, name, lang, path, purpose, allPaths, project, design, schema, photos }) {
  const isAdmin = /^admin\//.test(path);
  const isSchema = /^db\//.test(path);
  const isStore = isStoreBrief(brief, (project && project.type));
  const lines = [
    `Project: ${name || (project && project.name) || 'the site'}.`,
    `Brief:\n"""${String(brief).slice(0, 2500)}"""`,
    designBrief(design),
    schemaBrief(schema),
    photoBrief(photos, path),
    `Files in this project: ${allPaths.join(', ')}.`,
    '',
    `Write ONLY the complete content of the file "${path}" (${purpose || 'part of the site'}).`,
    'Output the file content and nothing else: no explanation, no markdown fences, and no JSON wrapper such as {"file": ...}. Start directly with the file\'s first character.',
  ];
  if (path.endsWith('.html')) {
    lines.push(CLASS_CONTRACT);
    lines.push(`Start with <!doctype html> and put dir="${lang === 'ar' ? 'rtl' : 'ltr'}" lang="${lang === 'ar' ? 'ar' : 'en'}" on <html>. Link the shared CSS and JS with relative paths (../assets/... from subfolders).`);
    if (isAdmin) {
      lines.push('This is the admin panel: a login gate (admin / admin, remembered in localStorage), a sidebar of the tables in the schema, and for each table a table view with search, an add/edit form in a modal, and delete with confirmation. Load ../db/schema.sql seed data into localStorage on first run through admin.js, and link back to the public site.');
    }
  } else if (path.endsWith('.css')) {
    lines.push(CLASS_CONTRACT);
    lines.push('Write the complete stylesheet for the fixed Buildora design system: start with the :root token block exactly as specified (palette filled with this client\'s colours, fixed radii, spacing, shadows and type scale), then the shared components (nav, hero, buttons, inputs, cards, tables, footer), responsive rules and visible focus states. Every colour and size must come from a token.');
  } else if (path.endsWith('.js') && isAdmin) {
    lines.push('Write the complete admin JavaScript: seed localStorage from the schema tables on first run, render each table with search, handle create/edit/delete with validation and confirmation, and show counts on a small dashboard.');
  } else if (path.endsWith('.js')) {
    lines.push('Write the complete vanilla JavaScript. Every control must do something real. Guard localStorage in try/catch.');
  } else if (path.endsWith('.sql') || isSchema) {
    lines.push('Write the complete SQL schema: CREATE TABLE for every entity with PRIMARY KEY, FOREIGN KEY relations and indexes, then INSERT seed rows (at least 3 per table). Valid SQLite/Postgres-compatible SQL, no placeholders.');
  } else {
    lines.push('Write the complete file.');
  }
  if (isStore) lines.push('This is an online store: the public pages and the admin panel must agree on the same product and order data.');
  lines.push(lang === 'ar' ? 'All visible copy must be in Modern Standard Arabic.' : 'All visible copy must be in English.');
  lines.push('No lorem ipsum: write real copy for this business.');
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

const ENVELOPE_KEY = /^[A-Za-z0-9._\-\/ ]{1,120}$/;
function looksLikePath(k) { return ENVELOPE_KEY.test(k) && /\.[A-Za-z0-9]{1,8}$/.test(k); }

/* A generated file sometimes arrives wrapped: {"file":"x","content":"..."},
   {"content":"..."} or {"index.html":"<!doctype html>..."} keyed by its own
   filename. Unwrap any of those shapes, repeatedly, before anything is stored
   or served. */
function maybeUnwrapStored(input) {
  let t = String(input == null ? '' : input);
  for (let pass = 0; pass < 3; pass++) {
    const trimmed = t.trim();
    if (!trimmed.startsWith('{') || !trimmed.endsWith('}')) return t;
    let obj;
    try { obj = JSON.parse(trimmed); } catch (e) { return t; }
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return t;
    const keys = Object.keys(obj);
    const direct = obj.content || obj.code || obj.fileContent || obj.body || obj.text || obj.file_data;
    if (typeof direct === 'string' && direct.trim()) { t = direct; continue; }
    const pathKeys = keys.filter((k) => looksLikePath(k) && typeof obj[k] === 'string' && obj[k].trim());
    if (pathKeys.length === 1) { t = obj[pathKeys[0]]; continue; }
    if (pathKeys.length > 1 && pathKeys.length === keys.length) {
      // several files in one envelope: hand back the first page-like one
      const pick = pathKeys.find((k) => /\.html?$/i.test(k)) || pathKeys[0];
      t = obj[pick]; continue;
    }
    return t;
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
    if (m) { try { return repairHtmlStart(JSON.parse('"' + m[1] + '"')); } catch (e) {} }
  }
  return repairHtmlStart(maybeUnwrapStored(t));
}

function normalizeManifest(parsed) {
  const raw = Array.isArray(parsed && parsed.files) ? parsed.files : [];
  const out = [];
  const seen = new Set();
  for (const f of raw) {
    const p = typeof f === 'string' ? f : (f && f.path);
    const safe = safePath(p);
    if (!safe || seen.has(safe)) continue;
    if (out.length >= 14) break;
    seen.add(safe);
    out.push({ path: safe, purpose: (f && f.purpose) || '' });
  }
  // every project carries its design system, database and admin panel, whatever the model planned
  for (const req of REQUIRED_FILES) {
    if (!seen.has(req.path)) { seen.add(req.path); out.push({ path: req.path, purpose: req.purpose }); }
  }
  if (!seen.has('index.html')) out.unshift({ path: 'index.html', purpose: 'the home page' });
  return out;
}

module.exports = { systemPrompt, editPrompt, maybeUnwrapStored, parseJson, validateFiles, safePath, TYPES,
  planPrompt, filePrompt, stripFences, normalizeManifest, unwrapFile };
