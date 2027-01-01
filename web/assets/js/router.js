/* Buildora AI — hash router. Every screen is a function on window.Views. */
window.Views = window.Views || {};
window.Router = (function () {
  var routes = [];
  var current = { path: '/', params: {}, query: {} };
  var mountFn = null;

  function add(path, view, opts) { routes.push({ path: path, view: view, opts: opts || {} }); }

  function parse() {
    var raw = location.hash.replace(/^#/, '') || '/';
    var qi = raw.indexOf('?');
    var path = qi > -1 ? raw.slice(0, qi) : raw;
    var query = {};
    if (qi > -1) {
      raw.slice(qi + 1).split('&').forEach(function (kv) {
        if (!kv) return;
        var p = kv.split('=');
        query[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
      });
    }
    if (path.length > 1 && path.slice(-1) === '/') path = path.slice(0, -1);
    return { path: path || '/', query: query };
  }

  function match(path) {
    var segs = path.split('/').filter(Boolean);
    for (var i = 0; i < routes.length; i++) {
      var r = routes[i];
      var rs = r.path.split('/').filter(Boolean);
      if (rs.length !== segs.length) continue;
      var params = {}, ok = true;
      for (var j = 0; j < rs.length; j++) {
        if (rs[j][0] === ':') params[rs[j].slice(1)] = decodeURIComponent(segs[j]);
        else if (rs[j] !== segs[j]) { ok = false; break; }
      }
      if (ok) return { route: r, params: params };
    }
    return null;
  }

  function render() {
    var loc = parse();
    var found = match(loc.path);
    var root = document.getElementById('root');
    if (!root) return;

    if (!found) {
      current = { path: loc.path, params: {}, query: loc.query };
      var nf = Views.notFound();
      root.innerHTML = nf.html;
      if (nf.mount) nf.mount(root);
      document.title = 'Not found — Buildora AI';
      return;
    }

    var r = found.route;
    var session = Store.state.session;
    if (r.opts.auth && !session) {
      location.hash = '#/login?next=' + encodeURIComponent(loc.path);
      return;
    }
    if (r.opts.admin && (!session || !session.isAdmin)) {
      UI.toast(T('Super admin access is limited to platform staff', 'لوحة الإدارة العليا متاحة لفريق المنصة فقط'), 'err');
      location.hash = session ? '#/app/overview' : '#/login';
      return;
    }

    var samePath = current.path === loc.path;
    current = { path: loc.path, params: found.params, query: loc.query };
    var view = Views[r.view];
    if (!view) {
      root.innerHTML = '<div class="wrap sec"><h1 class="h2">View missing</h1><p class="muted">' + UI.esc(r.view) + '</p></div>';
      return;
    }
    var out = view({ params: found.params, query: loc.query, path: loc.path });
    root.innerHTML = out.html;
    document.title = out.title || 'Buildora AI';
    if (out.bodyClass) document.body.className = out.bodyClass; else document.body.className = '';
    if (!samePath) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
    if (out.mount) { try { out.mount(root); } catch (e) { console.error('mount failed', e); } }
    mountFn = out.mount;
    if (window.App) App.updateChrome();
  }

  function go(path) {
    if (('#' + path) === location.hash) render();
    else location.hash = '#' + path;
  }

  return {
    add: add, render: render, go: go, refresh: render,
    get current() { return current; }
  };
})();
