/* Buildora AI — boot, chrome, global interactions. */
window.App = (function () {

  function applyPrefs() {
    var s = Store.state;
    I18N.setLang(s.lang);
    document.documentElement.setAttribute('data-theme', s.theme);
  }

  function updateChrome() {
    var s = Store.state;
    document.querySelectorAll('[data-credits]').forEach(function (n) { n.textContent = I18N.num(s.credits.balance); });
    document.querySelectorAll('[data-unread]').forEach(function (n) {
      var c = Store.unread();
      n.textContent = c > 9 ? '9+' : String(c);
      n.style.display = c ? '' : 'none';
    });
    document.querySelectorAll('[data-lang-label]').forEach(function (n) { n.textContent = s.lang === 'ar' ? 'EN' : 'ع'; });
    document.querySelectorAll('[data-theme-icon]').forEach(function (n) { n.innerHTML = UI.icon(s.theme === 'dark' ? 'sun' : 'moon'); });
    document.querySelectorAll('[data-session-name]').forEach(function (n) { n.textContent = s.session ? s.session.name : ''; });
    document.querySelectorAll('[data-session-plan]').forEach(function (n) { n.textContent = s.session ? s.session.plan : ''; });
    document.querySelectorAll('[data-plan-name]').forEach(function (n) { n.textContent = s.session ? s.session.plan : 'free'; });
  }

  function bindGlobal() {
    document.addEventListener('click', function (e) {
      var langBtn = e.target.closest('[data-lang-toggle]');
      if (langBtn) {
        e.preventDefault();
        Store.toggleLang();
        I18N.setLang(Store.state.lang);
        Router.render();
        return;
      }
      var themeBtn = e.target.closest('[data-theme-toggle]');
      if (themeBtn) {
        e.preventDefault();
        Store.toggleTheme();
        document.documentElement.setAttribute('data-theme', Store.state.theme);
        Router.render();
        return;
      }
      var go = e.target.closest('[data-go]');
      if (go) {
        e.preventDefault();
        Router.go(go.getAttribute('data-go'));
        return;
      }
      var drawer = e.target.closest('[data-mk-menu]');
      if (drawer) {
        var d = document.querySelector('.mk-drawer');
        if (d) d.classList.toggle('is-open');
        return;
      }
      var sb = e.target.closest('[data-sidebar-toggle]');
      if (sb) {
        var side = document.querySelector('.sidebar');
        var scrim = document.querySelector('.scrim');
        if (side) side.classList.toggle('is-open');
        if (scrim) scrim.classList.toggle('is-open');
        return;
      }
      var useTpl = e.target.closest('[data-use-tpl]');
      if (useTpl) {
        e.preventDefault();
        var tpl = DATA.TEMPLATES.filter(function (x) { return x.id === useTpl.getAttribute('data-use-tpl'); })[0];
        if (!tpl) return;
        if (!Store.state.session) { UI.toast(T('Sign in to clone a template', 'سجّل دخول عشان تنسخ قالب'), 'err'); Router.go('/login?next=' + encodeURIComponent('/templates')); return; }
        var map = { store: 'store', website: 'website', booking: 'booking', saas: 'saas', crm: 'crm', erp: 'erp', education: 'saas', portfolio: 'website', marketplace: 'store', mobile: 'mobile' };
        // Clone on the engine and start the real build, so the project never sits empty.
        window.Live.createProject({
          name: I18N.bi(tpl.name), type: map[tpl.cat] || 'website',
          lang: (Store.state.settings && Store.state.settings.lang) || 'en',
          brief: 'Build a ' + (map[tpl.cat] || 'website') + ' project in the style of the ' + tpl.name.en + ' template: ' + tpl.stack + '.'
        }).then(function (p2) {
          UI.toast(T('Template cloned into a new project', 'القالب اتنسخ لمشروع جديد'), 'ok');
          window.Live.build(p2.id).catch(function () {});
          Router.go('/app/projects/' + p2.id + '/build');
        }).catch(function (err) {
          UI.toast(T('The engine could not create the project: ', 'المحرك مش قادر ينشئ المشروع: ') + err.message, 'err');
        });
        return;
      }
      if (e.target.closest('.scrim')) {
        document.querySelector('.sidebar').classList.remove('is-open');
        document.querySelector('.scrim').classList.remove('is-open');
      }
    });

    window.addEventListener('hashchange', function () { Router.render(); });
    window.addEventListener('scroll', function () {
      var nav = document.querySelector('.mk-nav');
      if (nav) nav.classList.toggle('is-stuck', window.scrollY > 8);
    }, { passive: true });

    Store.sub(function () { updateChrome(); });
  }

  function boot() {
    applyPrefs();
    bindGlobal();
    if (!location.hash) location.hash = '#/';
    Router.render();
    updateChrome();
  }

  return { boot: boot, updateChrome: updateChrome, applyPrefs: applyPrefs };
})();

document.addEventListener('DOMContentLoaded', function () { App.boot(); });
