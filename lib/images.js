'use strict';
/* Real, reusable photography for generated sites.
   Sources: Openverse (aggregates CC-licensed and public-domain work) and
   Wikimedia Commons. Both answer without a key or a card. Every image carries
   its creator, licence and landing page, and the credit ships with the project.
   If a search returns nothing usable we return nothing: the page falls back to
   a designed graphic rather than a broken image. */

const UA = 'BuildoraBot/1.0 (site generator; contact: myp42399@gmail.com)';

async function getJson(url, ms) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms || 9000);
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: ctrl.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally { clearTimeout(timer); }
}

function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

async function openverse(query, limit) {
  const url = 'https://api.openverse.org/v1/images/?q=' + encodeURIComponent(query) +
    '&license_type=commercial,modification&page_size=' + Math.max(1, Math.min(10, limit)) +
    '&mature=false&aspect_ratio=wide,square,tall';
  const data = await getJson(url, 9000);
  return (data.results || []).map((r) => ({
    title: clean(r.title) || clean(query),
    description: clean(r.description),
    tags: (Array.isArray(r.tags) ? r.tags.map((t) => clean(t && t.name)).filter(Boolean) : []),
    category: clean(r.category),
    creator: clean(r.creator) || 'Unknown',
    license: (r.license || '').toUpperCase() + (r.license_version ? ' ' + r.license_version : ''),
    licenseUrl: r.license_url || ('https://creativecommons.org/licenses/' + (r.license || '')),
    landing: r.foreign_landing_url || '',
    source: 'Openverse' + (r.source ? ' / ' + clean(r.source) : ''),
    url: r.url || r.thumbnail,
    thumb: r.thumbnail || r.url,
    width: r.width || null, height: r.height || null,
  })).filter((x) => x.url);
}

async function wikimedia(query, limit) {
  const api = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&generator=search' +
    '&gsrnamespace=6&gsrlimit=' + Math.max(1, Math.min(10, limit)) +
    '&gsrsearch=' + encodeURIComponent(query + ' filetype:bitmap') +
    '&prop=imageinfo&iiprop=url|extmetadata|size&iiurlwidth=1200&origin=*';
  const data = await getJson(api, 9000);
  const pages = Object.values((data.query && data.query.pages) || {});
  return pages.map((p) => {
    const ii = (p.imageinfo || [])[0] || {};
    const meta = ii.extmetadata || {};
    const lic = clean(meta.LicenseShortName && meta.LicenseShortName.value) || 'See source';
    return {
      title: clean(p.title).replace(/^File:/, ''),
      description: clean(meta.ImageDescription && String(meta.ImageDescription.value).replace(/<[^>]+>/g, '')),
      tags: (clean(meta.Categories && meta.Categories.value) || '').split('|').filter(Boolean),
      category: '',
      creator: clean(meta.Artist && String(meta.Artist.value).replace(/<[^>]+>/g, '')) || 'Unknown',
      license: lic,
      licenseUrl: clean(meta.LicenseUrl && meta.LicenseUrl.value),
      landing: ii.descriptionurl || '',
      source: 'Wikimedia Commons',
      url: ii.thumburl || ii.url,
      thumb: ii.thumburl || ii.url,
      width: ii.width || null, height: ii.height || null,
    };
  }).filter((x) => x.url);
}

function shortenings(q) {
  const words = q.split(' ').filter(Boolean);
  const out = [q];
  if (words.length > 4) out.push(words.slice(0, 4).join(' '));
  if (words.length > 3) out.push(words.slice(0, 3).join(' '));
  if (words.length > 2) out.push(words.slice(-3).join(' '));
  if (words.length > 1) out.push(words.slice(-2).join(' '));
  return Array.from(new Set(out));
}

function words(s) {
  return String(s || '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2);
}

/* A photo library answers with anything vaguely related. Score each candidate
   against the words of the query and keep only the ones that actually match, so
   a leather bag page never gets a picture of a harbour. */
const STOP = new Set(['handmade', 'photo', 'photos', 'photograph', 'studio', 'product', 'professional',
  'white', 'background', 'the', 'and', 'with', 'for', 'from', 'that', 'this', 'high', 'quality', 'image',
  'shot', 'view', 'close', 'top', 'front', 'new', 'best', 'shop', 'store', 'website', 'banner', 'hero',
  'catalog', 'catalogue', 'gallery', 'team', 'our', 'your', 'their', 'made', 'custom', 'premium', 'modern']);

function contentWords(q) { return words(q).filter((w) => !STOP.has(w)); }

function candidateText(r) {
  return [r.title, r.description, (r.tags || []).join(' '), r.category || ''].join(' ').toLowerCase();
}

/* Keep only photos that plausibly show the thing that was asked for: the query's
   content words must appear in the title, tags, description or category, and a
   match on a single generic word is not enough. Fewer right photos beats a full
   set of wrong ones. */
function rankByQuery(query, results) {
  const qw = contentWords(query);
  if (!qw.length) return [];
  // every content word has to appear: "leather duffel bag" must not be satisfied by a canvas seabag
  const need = qw.length;
  const NOT_A_PHOTO = /\b(book|books|map|maps|page|pages|scan|scanned|engraving|print|poster|logo|diagram|drawing|painting|manuscript|cover|title page|handybook|encyclop)/i;
  const scored = [];
  for (const r of results) {
    if (NOT_A_PHOTO.test(r.title || '')) continue;
    const text = candidateText(r);
    let score = 0;
    for (const w of qw) if (text.indexOf(w) > -1) score += 1;
    if (text.indexOf(qw.join(' ')) > -1) score += 3; // the exact phrase is a strong signal
    if (score >= need) scored.push({ r, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.map((x) => x.r);
}

async function searchOnce(q, limit) {
  let firstErr = null;
  try {
    const out = await openverse(q, limit);
    if (out.length) return { results: out, error: null };
    firstErr = 'openverse: no results';
  } catch (e) { firstErr = 'openverse: ' + String(e.message || e).slice(0, 120); }
  try {
    const out = await wikimedia(q, limit);
    if (out.length) return { results: out, error: null };
    return { results: [], error: (firstErr ? firstErr + ' | ' : '') + 'commons: no results' };
  } catch (e) {
    return { results: [], error: (firstErr ? firstErr + ' | ' : '') + 'commons: ' + String(e.message || e).slice(0, 120) };
  }
}

/* A long, very specific query finds nothing; a photo library answers a plain
   one. Try the exact words, then progressively simpler versions. */
async function search(query, limit) {
  const q = clean(query);
  if (!q) return { results: [], error: 'empty query' };
  let lastErr = null;
  for (const variant of shortenings(q)) {
    const r = await searchOnce(variant, limit);
    if (r.results.length) {
      const matched = rankByQuery(variant, r.results);
      if (matched.length) return { results: matched, error: null, used: variant };
      lastErr = 'nothing matched the words of "' + variant + '"';
    } else {
      lastErr = r.error;
    }
  }
  return { results: [], error: lastErr };
}

async function download(url, maxBytes) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 12000);
  try {
    const res = await fetch(url, { headers: { 'user-agent': UA }, signal: ctrl.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const type = (res.headers.get('content-type') || '').split(';')[0].trim();
    if (!/^image\/(jpeg|png|webp|gif)$/.test(type)) throw new Error('not an image: ' + type);
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length > (maxBytes || 900 * 1024)) throw new Error('too large: ' + buf.length);
    const ext = type === 'image/png' ? 'png' : type === 'image/webp' ? 'webp' : type === 'image/gif' ? 'gif' : 'jpg';
    return { bytes: buf, mime: type, ext };
  } finally { clearTimeout(timer); }
}

module.exports = { search, download };
