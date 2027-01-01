/* Buildora AI — bilingual helpers. Every visible string goes through T(en, ar). */
window.Views = window.Views || {};

window.I18N = (function () {
  var lang = 'en';

  function setLang(l) {
    lang = l === 'ar' ? 'ar' : 'en';
    var html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    html.classList.toggle('is-ar', lang === 'ar');
  }

  function t(en, ar) { return lang === 'ar' && ar ? ar : en; }

  function bi(v) {
    if (v == null) return '';
    if (typeof v === 'string') return v;
    return lang === 'ar' ? (v.ar || v.en || '') : (v.en || v.ar || '');
  }

  var locale = function () { return lang === 'ar' ? 'ar-EG' : 'en-US'; };

  function num(n, digits) {
    try {
      return new Intl.NumberFormat(locale(), { numberingSystem: 'latn', maximumFractionDigits: digits == null ? 0 : digits, minimumFractionDigits: digits || 0 }).format(Number(n) || 0);
    } catch (e) { return String(n); }
  }

  function money(n, cur) {
    cur = cur || 'EGP';
    if (lang === 'ar') return num(n) + ' ج.م';
    return cur + ' ' + num(n);
  }

  function date(iso, withTime) {
    var d = iso instanceof Date ? iso : new Date(iso);
    if (isNaN(d)) return '—';
    var opts = { day: '2-digit', month: 'short', year: 'numeric', numberingSystem: 'latn' };
    if (withTime) { opts.hour = '2-digit'; opts.minute = '2-digit'; }
    try { return d.toLocaleDateString(locale(), opts); } catch (e) { return d.toISOString().slice(0, 10); }
  }

  function rel(iso) {
    var then = (iso instanceof Date ? iso : new Date(iso)).getTime();
    var s = Math.max(0, Math.round((Date.now() - then) / 1000));
    if (s < 45) return t('just now', 'الآن');
    if (s < 3600) { var m = Math.round(s / 60); return t(m + 'm ago', 'منذ ' + m + ' د'); }
    if (s < 86400) { var h = Math.round(s / 3600); return t(h + 'h ago', 'منذ ' + h + ' س'); }
    if (s < 604800) { var dd = Math.round(s / 86400); return t(dd + 'd ago', 'منذ ' + dd + ' ي'); }
    return date(iso);
  }

  function clock(iso) {
    var d = new Date(iso);
    try { return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' }); }
    catch (e) { return d.toISOString().slice(11, 19); }
  }

  function truncate(s, n) {
    s = String(s || '');
    return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s;
  }

  return {
    setLang: setLang, t: t, bi: bi, num: num, money: money, date: date, rel: rel,
    clock: clock, truncate: truncate, get lang() { return lang; }
  };
})();

window.T = function (en, ar) { return I18N.t(en, ar); };
window.BI = function (v) { return I18N.bi(v); };
