/* Buildora AI — icons, toasts, modals, small formatting helpers. */
window.UI = (function () {

  var P = {
    logo: '<path d="M6 4h7a5 5 0 0 1 0 10H6z"/><path d="M6 14h8a5 5 0 0 1 0 10H6z" transform="translate(0,-4)"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowLeft: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    arrowUpRight: '<path d="M7 17L17 7M8 7h9v9"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    chevronDown: '<path d="M6 9l6 6 6-6"/>',
    chevronRight: '<path d="M9 6l6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    bell: '<path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7"/><path d="M10.5 20a2 2 0 0 0 3 0"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a6.5 6.5 0 0 0 9.8 9.8z"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18z"/>',
    sparkles: '<path d="M12 3l1.8 4.7L18.5 9.5 13.8 11.3 12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18 16l.9 2.1 2.1.9-2.1.9L18 22l-.9-2.1L15 19l2.1-.9z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',
    edit: '<path d="M4 20h4l10-10-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    code: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13 5l-2 14"/>',
    database: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6"/><path d="M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    rocket: '<path d="M5 15l-2 6 6-2M14 4c4 1 6 3 6 6 0 4-4 8-8 10-2-2-4-4-4-6 2-4 6-9 6-10z"/><circle cx="14.5" cy="9.5" r="1.5"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-5 6-5s6 1.7 6 5"/><path d="M16 5.5a3 3 0 0 1 0 5.8M18 20c0-2.3-.8-3.9-2-4.8"/>',
    box: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5l8 4.5 8-4.5M12 12v9"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    phone: '<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 19h2"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    whatsapp: '<path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 8.4c.3-.7.7-.7 1-.7h.6c.2 0 .4 0 .6.5l.7 1.6c.1.3 0 .5-.1.7l-.5.6c-.2.2-.2.4 0 .7.4.7 1.2 1.5 2.1 1.9.3.1.5.1.7-.1l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .8-.5 1.6-1 1.9-.5.3-1.2.4-2.4 0-2.6-1-4.6-3.2-5.3-5.3-.3-.8-.2-1.6.1-2.1z"/>',
    github: '<path d="M9 19c-4 1.2-4-2-6-2.5M15 21v-3.4c0-1 .1-1.4-.5-2 2.3-.3 4.5-1.2 4.5-5a4 4 0 0 0-1.1-2.8 3.7 3.7 0 0 0-.1-2.8s-1.2-.4-3.8 1.4a9.4 9.4 0 0 0-5 0C6.4 4.6 5.2 5 5.2 5a3.7 3.7 0 0 0-.1 2.8A4 4 0 0 0 4 10.6c0 3.8 2.2 4.7 4.5 5-.6.6-.6 1.2-.5 2V21"/>',
    play: '<path d="M8 5l11 7-11 7z"/>',
    pause: '<path d="M9 5v14M15 5v14"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    download: '<path d="M12 4v12M7 11l5 5 5-5M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
    logout: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 8l-4 4 4 4M6 12h10"/>',
    card: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alert: '<path d="M12 3l9.5 17H2.5z"/><path d="M12 9v5M12 17.5v.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8v.5"/>',
    lock: '<rect x="4.5" y="10" width="15" height="10.5" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
    external: '<path d="M14 4h6v6M20 4l-8 8M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2 6M20 5v6h-6"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>',
    undo: '<path d="M4 9h10a5 5 0 0 1 0 10H8M4 9l4-4M4 9l4 4"/>',
    redo: '<path d="M20 9H10a5 5 0 0 0 0 10h6M20 9l-4-4M20 9l-4 4"/>',
    drag: '<circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="M4 17l5-5 4 4 3-3 4 4"/>',
    type: '<path d="M5 6h14M12 6v13M9 19h6"/>',
    file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    terminal: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="M7 9l3 3-3 3M13 15h4"/>',
    server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    zap: '<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',
    star: '<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8L3.5 9.7l5.9-.9z"/>',
    quote: '<path d="M9 7c-2.5 0-4 1.8-4 4.2 0 2 1.3 3.3 3 3.3s2.7-1.1 2.7-2.6c0-1.4-1-2.4-2.3-2.4-.3 0-.6 0-.7.1.2-1 1-1.7 2-1.7zM19 7c-2.5 0-4 1.8-4 4.2 0 2 1.3 3.3 3 3.3s2.7-1.1 2.7-2.6c0-1.4-1-2.4-2.3-2.4-.3 0-.6 0-.7.1.2-1 1-1.7 2-1.7z"/>',
    send: '<path d="M21 3L3 10.5l7 2.5 2.5 7z"/><path d="M21 3l-9 9"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    more: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    home: '<path d="M4 11l8-7 8 7v8a2 2 0 0 1-2 2h-4v-6H10v6H6a2 2 0 0 1-2-2z"/>',
    layout: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M3.5 9.5h17M9 9.5v10"/>',
    wand: '<path d="M4 20l10-10M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 11l.7 1.4 1.4.6-1.4.6-.7 1.4-.7-1.4-1.4-.6 1.4-.6z"/>',
    twitter: '<path d="M21 5.5c-.7.3-1.5.6-2.3.7a4 4 0 0 0 1.7-2.2c-.8.5-1.6.8-2.5 1a3.9 3.9 0 0 0-6.7 3.5A11 11 0 0 1 3.5 4.6a3.9 3.9 0 0 0 1.2 5.2c-.6 0-1.2-.2-1.7-.5 0 2 1.4 3.6 3.2 4-.6.2-1.2.2-1.8.1a3.9 3.9 0 0 0 3.6 2.7A7.9 7.9 0 0 1 2 17.6a11 11 0 0 0 6 1.8c7.2 0 11.2-6 11.2-11.2v-.5c.8-.6 1.4-1.3 1.8-2.2z"/>',
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V17M8 7.5v.5M12 17v-3.6c0-1.4.8-2.4 2.2-2.4s2 1 2 2.4V17"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r="1"/>',
    gauge: '<path d="M12 21a9 9 0 1 1 9-9"/><path d="M12 12l5-3"/>',
    puzzle: '<path d="M10 4a2 2 0 1 1 4 0v1h3a1 1 0 0 1 1 1v3h1a2 2 0 1 1 0 4h-1v4a1 1 0 0 1-1 1h-4v-1a2 2 0 1 0-4 0v1H6a1 1 0 0 1-1-1v-4H4a2 2 0 1 1 0-4h1V6a1 1 0 0 1 1-1h4z"/>',
    key: '<circle cx="8" cy="12" r="4"/><path d="M12 12h9M17 12v3M20 12v2"/>',
    mobile: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h11L21 7H6"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h5v17H6a2 2 0 0 1-2-2z"/><path d="M20 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 0 2-2z"/>',
    tag: '<path d="M4 12.5V5a1 1 0 0 1 1-1h7.5L21 12.5 12.5 21z"/><circle cx="8.5" cy="8.5" r="1.2"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'
  };

  function icon(name, size, cls) {
    var p = P[name] || P.info;
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"' +
      (size ? ' width="' + size + '" height="' + size + '"' : '') + (cls ? ' class="' + cls + '"' : '') + ' aria-hidden="true">' + p + '</svg>';
  }

  function logoMark() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="#D4AF5F" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h5.5a4 4 0 0 1 0 8H7z"/><path d="M7 12h6.5a4 4 0 0 1 0 8H7z"/><path d="M7 4v16"/></svg>';
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function initials(name) {
    return String(name || '?').trim().split(/\s+/).slice(0, 2).map(function (w) { return w[0] || ''; }).join('').toUpperCase();
  }

  var toastTimers = [];
  function toast(msg, kind) {
    var root = document.getElementById('toast-root');
    if (!root) return;
    var el = document.createElement('div');
    el.className = 'toast' + (kind === 'err' ? ' toast--err' : kind === 'ok' ? ' toast--ok' : '');
    el.innerHTML = icon(kind === 'err' ? 'alert' : kind === 'ok' ? 'checkCircle' : 'info') + '<span></span>';
    el.querySelector('span').textContent = msg;
    root.appendChild(el);
    var t = setTimeout(function () {
      el.classList.add('is-out');
      setTimeout(function () { el.remove(); }, 220);
    }, kind === 'err' ? 4600 : 3200);
    toastTimers.push(t);
  }

  function closeModal() {
    var r = document.getElementById('modal-root');
    if (r) r.innerHTML = '';
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onEsc);
  }
  function onEsc(e) { if (e.key === 'Escape') closeModal(); }

  function modal(opts) {
    var root = document.getElementById('modal-root');
    root.innerHTML = '<div class="modal-backdrop" data-close="1"><div class="modal ' + (opts.wide ? 'modal--wide' : '') + '" role="dialog" aria-modal="true">' +
      '<div class="modal__head"><h3>' + esc(opts.title || '') + '</h3><button class="icon-btn" data-close="1" aria-label="Close">' + icon('x') + '</button></div>' +
      '<div class="modal__body">' + (opts.body || '') + '</div>' +
      (opts.footer === null ? '' : '<div class="modal__foot">' + (opts.footer || '') + '</div>') +
      '</div></div>';
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onEsc);
    root.querySelectorAll('[data-close]').forEach(function (n) {
      n.addEventListener('click', function (e) { if (e.target === n) closeModal(); });
    });
    if (opts.onMount) opts.onMount(root.firstElementChild);
    return closeModal;
  }

  function confirmModal(o) {
    return new Promise(function (resolve) {
      var close = modal({
        title: o.title,
        body: '<p class="muted" style="font-size:13.5px;line-height:1.65">' + esc(o.body) + '</p>',
        footer: '<button class="btn btn--ghost btn--sm" data-no>' + esc(o.cancel || T('Cancel', 'إلغاء')) + '</button>' +
          '<button class="btn ' + (o.danger ? 'btn--danger' : 'btn--gold') + ' btn--sm" data-yes>' + esc(o.confirm || T('Confirm', 'تأكيد')) + '</button>'
      });
      var panel = document.querySelector('#modal-root .modal');
      panel.querySelector('[data-no]').addEventListener('click', function () { close(); resolve(false); });
      panel.querySelector('[data-yes]').addEventListener('click', function () { close(); resolve(true); });
    });
  }

  function download(filename, text, mime) {
    var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 400);
  }

  function copy(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(T('Copied to clipboard', 'تم النسخ'), 'ok'); }, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); toast(T('Copied to clipboard', 'تم النسخ'), 'ok'); }
      catch (e) { toast(T('Copy failed — select the text manually', 'النسخ فشل — انسخ النص يدوياً'), 'err'); }
      ta.remove();
    }
  }

  function statusBadge(status) {
    var map = {
      ready: ['ok', T('Ready', 'جاهز')], live: ['ok', T('Live', 'شغال')], building: ['warn', T('Building', 'جاري البناء')],
      draft: ['', T('Draft', 'مسودة')], failed: ['danger', T('Failed', 'فشل')], queued: ['', T('Queued', 'في الانتظار')],
      paid: ['ok', T('Paid', 'مدفوع')], pending: ['warn', T('Pending', 'معلّق')], active: ['ok', T('Active', 'نشط')],
      suspended: ['danger', T('Suspended', 'موقوف')], past_due: ['warn', T('Past due', 'متأخر')],
      connected: ['ok', T('Connected', 'متصل')], available: ['', T('Not connected', 'غير متصل')]
    };
    var m = map[status] || ['', status];
    return '<span class="badge ' + (m[0] ? 'badge--' + m[0] : '') + '">' + esc(m[1]) + '</span>';
  }

  function typeMeta(id) {
    var t = DATA.PROJECT_TYPES.filter(function (x) { return x.id === id; })[0];
    return t || DATA.PROJECT_TYPES[0];
  }

  function priceFmt(plan, yearly) {
    if (plan.m == null) return T('Custom', 'مخصص');
    return I18N.money(yearly ? plan.y : plan.m);
  }

  return {
    icon: icon, logoMark: logoMark, esc: esc, initials: initials, toast: toast, modal: modal,
    closeModal: closeModal, confirm: confirmModal, download: download, copy: copy,
    statusBadge: statusBadge, typeMeta: typeMeta, priceFmt: priceFmt
  };
})();
