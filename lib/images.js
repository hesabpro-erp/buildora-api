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
    if (r.results.length) return { results: r.results, error: null, used: variant };
    lastErr = r.error;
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
