/* Buildora AI — browser-side state. No server: every mutation is local and persisted in localStorage. */
window.Store = (function () {
  var KEY = 'buildora.state.v1';
  var state = null;
  var subs = [];

  function uid(p) { return (p || 'id') + '-' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-3); }
  function now() { return new Date().toISOString(); }
  function daysAgo(n, h) { var d = new Date(); d.setDate(d.getDate() - n); if (h != null) d.setHours(h, 0, 0, 0); return d.toISOString(); }

  function makeProject(o) {
    var pal = Gen.paletteFor(o.name + o.type);
    var p = {
      id: uid('proj'), name: o.name, slug: Gen.slug(o.name), type: o.type || 'website',
      framework: o.framework || 'Next.js', lang: o.lang || 'en',
      prompt: o.prompt || '', status: o.status || 'draft', demo: !!o.demo,
      createdAt: o.createdAt || now(), updatedAt: o.updatedAt || now(),
      creditsUsed: o.creditsUsed || 0, palette: o.palette || pal,
      blocks: o.blocks || Gen.blocks(o.type, o.name, pal),
      schema: o.schema || Gen.schema(o.type || 'website'),
      files: null, versions: o.versions || [], template: o.template || null,
      deployCount: o.deployCount || 0, notes: o.notes || ''
    };
    p.files = o.files || Gen.files(p);
    return p;
  }

  function seed() {
    var p1 = makeProject({ name: 'Atelier Nour', type: 'store', lang: 'en', prompt: 'متجر ملابس نسائية بسيط بالعربي مع دفع بايموب وتأكيد واتساب', status: 'ready', demo: true, createdAt: daysAgo(24), updatedAt: daysAgo(2), creditsUsed: 210, deployCount: 3 });
    var p2 = makeProject({ name: 'Cleo Clinics', type: 'booking', lang: 'en', prompt: 'Booking site for a dermatology clinic in Alexandria with WhatsApp reminders', status: 'ready', demo: true, createdAt: daysAgo(16), updatedAt: daysAgo(1), creditsUsed: 145, deployCount: 2 });
    var p3 = makeProject({ name: 'Haddad Ops', type: 'dashboard', lang: 'ar', prompt: 'لوحة تشغيل لشركة شحن: مخزون، فواتير، ومتابعة عملاء', status: 'draft', demo: true, createdAt: daysAgo(4), updatedAt: daysAgo(0), creditsUsed: 40, deployCount: 0 });

    var deps = [
      { id: uid('dep'), projectId: p1.id, env: 'production', status: 'ready', url: 'https://atelier-nour.buildora.app', createdAt: daysAgo(2, 11), duration: 74, commit: 'a91f3c2', log: ['Installed dependencies', 'Prisma client generated', 'Compiled 14 routes', 'Uploaded 38 assets', 'Deployment ready'] },
      { id: uid('dep'), projectId: p1.id, env: 'preview', status: 'ready', url: 'https://atelier-nour-preview.buildora.app', createdAt: daysAgo(5, 16), duration: 68, commit: '7bd02aa', log: ['Installed dependencies', 'Compiled 14 routes', 'Deployment ready'] },
      { id: uid('dep'), projectId: p2.id, env: 'production', status: 'ready', url: 'https://cleo-clinics.buildora.app', createdAt: daysAgo(1, 9), duration: 81, commit: 'e4c1180', log: ['Installed dependencies', 'Prisma client generated', 'Compiled 11 routes', 'Deployment ready'] }
    ];

    var credits = {
      balance: 1240,
      ledger: [
        { id: uid('cr'), ts: daysAgo(1, 10), delta: -45, reason: 'Build: Cleo Clinics' },
        { id: uid('cr'), ts: daysAgo(2, 11), delta: -60, reason: 'Build: Atelier Nour' },
        { id: uid('cr'), ts: daysAgo(6, 9), delta: 2000, reason: 'Monthly reset — Pro plan' },
        { id: uid('cr'), ts: daysAgo(9, 14), delta: -35, reason: 'Plan revision: Haddad Ops' }
      ]
    };

    var invoices = [
      { id: 'INV-2026-0127', ts: daysAgo(6, 8), amount: 899, plan: 'Pro', status: 'paid', method: 'Paymob · card •••• 4417' },
      { id: 'INV-2026-0104', ts: daysAgo(36, 8), amount: 899, plan: 'Pro', status: 'paid', method: 'Paymob · card •••• 4417' },
      { id: 'INV-2026-0081', ts: daysAgo(66, 8), amount: 349, plan: 'Starter', status: 'paid', method: 'Paymob · card •••• 4417' }
    ];

    var notifs = [
      { id: uid('nt'), ts: daysAgo(1, 9), title: 'Deployment ready', body: 'cleo-clinics.buildora.app finished building in 81s.', kind: 'deploy', read: false, projectId: p2.id },
      { id: uid('nt'), ts: daysAgo(1, 9), title: 'Credits used', body: '45 credits were used to build Cleo Clinics.', kind: 'credit', read: false, projectId: p2.id },
      { id: uid('nt'), ts: daysAgo(2, 11), title: 'WhatsApp delivery failed', body: '3 messages were not delivered. Check the WhatsApp Cloud API token.', kind: 'warn', read: true, projectId: p1.id },
      { id: uid('nt'), ts: daysAgo(6, 9), title: 'Plan renewed', body: 'Your Pro plan renewed. 2,000 credits were added.', kind: 'billing', read: true }
    ];

    var activity = [
      { id: uid('ac'), ts: daysAgo(1, 9), type: 'deploy', text: 'Deployed Cleo Clinics to production', projectId: p2.id },
      { id: uid('ac'), ts: daysAgo(1, 8), type: 'build', text: 'Built Cleo Clinics from a prompt', projectId: p2.id },
      { id: uid('ac'), ts: daysAgo(2, 11), type: 'deploy', text: 'Deployed Atelier Nour to production', projectId: p1.id },
      { id: uid('ac'), ts: daysAgo(2, 10), type: 'edit', text: 'Edited components/Hero.tsx in Atelier Nour', projectId: p1.id },
      { id: uid('ac'), ts: daysAgo(4, 15), type: 'create', text: 'Created project Haddad Ops', projectId: p3.id }
    ];

    var integ = {};
    DATA.INTEGRATIONS.forEach(function (i) {
      integ[i.id] = { status: i.status === 'connected' ? 'connected' : 'available', config: {}, testedAt: i.status === 'connected' ? daysAgo(3) : null, logs: i.status === 'connected' ? [{ ts: daysAgo(3), ok: true, msg: 'Connection test passed (200 OK)' }] : [] };
    });

    return {
      v: 1, lang: 'en', theme: 'light', session: null,
      projects: [p1, p2, p3], deployments: deps, notifications: notifs, activity: activity,
      credits: credits, invoices: invoices, integrations: integ,
      settings: { name: 'Mohamed Ragab', email: 'mohamed@buildora.demo', workspace: 'Ragab Studio', twofa: false, productEmails: true, weeklyDigest: true, apiKeys: [{ id: uid('key'), label: 'Default key', key: 'bk_live_' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10), created: daysAgo(12) }] },
      contact: [],
      admin: { users: JSON.parse(JSON.stringify(DATA.ADMIN_USERS)), flags: JSON.parse(JSON.stringify(DATA.FLAGS)) },
      ui: {}
    };
  }

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.v === 1) { state = parsed; return; }
      }
    } catch (e) { /* corrupted storage falls through to a fresh seed */ }
    state = seed();
    save();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage may be full or blocked; app keeps working in memory */ }
  }

  function emit() { save(); subs.forEach(function (f) { try { f(state); } catch (e) { console.error(e); } }); }

  function sub(fn) { subs.push(fn); return function () { subs = subs.filter(function (x) { return x !== fn; }); }; }

  function log(type, text, projectId) {
    state.activity.unshift({ id: uid('ac'), ts: now(), type: type, text: text, projectId: projectId || null });
    state.activity = state.activity.slice(0, 80);
  }
  function notify(title, body, kind, projectId) {
    state.notifications.unshift({ id: uid('nt'), ts: now(), title: title, body: body, kind: kind || 'info', read: false, projectId: projectId || null });
    state.notifications = state.notifications.slice(0, 60);
  }
  function spend(n, reason) {
    state.credits.balance = Math.max(0, state.credits.balance - n);
    state.credits.ledger.unshift({ id: uid('cr'), ts: now(), delta: -n, reason: reason });
  }

  var api = {
    get state() { return state; },
    sub: sub,
    uid: uid,
    now: now,
    save: save,
    emit: emit,

    setLang: function (l) { state.lang = l === 'ar' ? 'ar' : 'en'; emit(); },
    setTheme: function (t) { state.theme = t === 'dark' ? 'dark' : 'light'; emit(); },
    toggleTheme: function () { api.setTheme(state.theme === 'dark' ? 'light' : 'dark'); },
    toggleLang: function () { api.setLang(state.lang === 'ar' ? 'en' : 'ar'); },

    login: function (email, name, isAdmin) {
      state.session = { name: name || (email || 'demo@buildora.ai').split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, function (c) { return c.toUpperCase(); }), email: email || 'demo@buildora.ai', plan: 'pro', isAdmin: !!isAdmin, since: now() };
      log('auth', 'Signed in as ' + state.session.email);
      emit();
    },
    register: function (name, email) {
      state.session = { name: name, email: email, plan: 'free', isAdmin: false, since: now() };
      state.credits.balance = 50;
      state.credits.ledger.unshift({ id: uid('cr'), ts: now(), delta: 50, reason: 'Welcome credits — Free plan' });
      state.settings.name = name; state.settings.email = email;
      log('auth', 'Created account ' + email);
      notify('Welcome to Buildora', 'You have 50 credits to build your first project.', 'info');
      emit();
    },
    logout: function () { state.session = null; emit(); },
    updateSession: function (patch) { Object.assign(state.session || {}, patch); emit(); },

    projects: function () { return state.projects; },
    project: function (id) { return state.projects.filter(function (p) { return p.id === id; })[0] || null; },
    createProject: function (o) {
      var p = makeProject(o);
      state.projects.unshift(p);
      log('create', 'Created project ' + p.name, p.id);
      notify('Project created', p.name + ' is ready to build.', 'info', p.id);
      emit();
      return p;
    },
    updateProject: function (id, patch) {
      var p = api.project(id); if (!p) return null;
      Object.assign(p, patch); p.updatedAt = now();
      emit(); return p;
    },
    deleteProject: function (id) {
      var p = api.project(id); if (!p) return;
      state.projects = state.projects.filter(function (x) { return x.id !== id; });
      state.deployments = state.deployments.filter(function (d) { return d.projectId !== id; });
      log('delete', 'Deleted project ' + p.name);
      emit();
    },
    duplicateProject: function (id) {
      var p = api.project(id); if (!p) return null;
      var copy = JSON.parse(JSON.stringify(p));
      copy.id = uid('proj'); copy.name = p.name + ' copy'; copy.slug = Gen.slug(copy.name);
      copy.createdAt = now(); copy.updatedAt = now(); copy.status = 'draft'; copy.deployCount = 0; copy.demo = false;
      copy.versions = [];
      state.projects.unshift(copy);
      log('create', 'Duplicated ' + p.name, copy.id);
      emit();
      return copy;
    },
    saveFile: function (id, path, content) {
      var p = api.project(id); if (!p) return;
      p.files[path] = content;
      p.updatedAt = now();
      p.versions.unshift({ id: uid('ver'), ts: now(), path: path, label: 'Edit ' + path, content: content });
      p.versions = p.versions.slice(0, 40);
      log('edit', 'Edited ' + path + ' in ' + p.name, p.id);
      emit();
    },
    addFile: function (id, path, content) {
      var p = api.project(id); if (!p || !path) return false;
      if (p.files[path] != null) return false;
      p.files[path] = content || '';
      p.updatedAt = now();
      log('edit', 'Added ' + path + ' to ' + p.name, p.id);
      emit(); return true;
    },
    deleteFile: function (id, path) {
      var p = api.project(id); if (!p) return;
      delete p.files[path]; p.updatedAt = now();
      log('edit', 'Deleted ' + path + ' from ' + p.name, p.id);
      emit();
    },
    restoreVersion: function (id, verId) {
      var p = api.project(id); if (!p) return;
      var v = p.versions.filter(function (x) { return x.id === verId; })[0];
      if (!v) return;
      p.files[v.path] = v.content; p.updatedAt = now();
      log('edit', 'Restored ' + v.path + ' from a previous version', p.id);
      emit();
    },
    setBlocks: function (id, blocks) {
      var p = api.project(id); if (!p) return;
      p.blocks = blocks; p.updatedAt = now(); emit();
    },
    updateBlock: function (id, blockId, props) {
      var p = api.project(id); if (!p) return;
      p.blocks = p.blocks.map(function (b) { return b.id === blockId ? Object.assign({}, b, { props: Object.assign({}, b.props, props) }) : b; });
      p.updatedAt = now(); emit();
    },
    saveSchema: function (id, schema) {
      var p = api.project(id); if (!p) return;
      p.schema = schema; p.updatedAt = now(); emit();
    },

    deployments: function () { return state.deployments; },
    deploymentsFor: function (id) { return state.deployments.filter(function (d) { return d.projectId === id; }); },
    addDeployment: function (o) {
      var d = { id: uid('dep'), projectId: o.projectId, env: o.env || 'preview', status: o.status || 'building', url: o.url, createdAt: now(), duration: 0, commit: Math.random().toString(16).slice(2, 9), log: o.log || [] };
      state.deployments.unshift(d); emit(); return d;
    },
    updateDeployment: function (id, patch) {
      state.deployments = state.deployments.map(function (d) { return d.id === id ? Object.assign({}, d, patch) : d; });
      emit();
    },
    rollback: function (depId) {
      var d = state.deployments.filter(function (x) { return x.id === depId; })[0];
      if (!d) return;
      var p = api.project(d.projectId);
      var nd = { id: uid('dep'), projectId: d.projectId, env: d.env, status: 'ready', url: d.url, createdAt: now(), duration: 62, commit: Math.random().toString(16).slice(2, 9), log: ['Rolled back to ' + d.commit, 'Installed dependencies', 'Deployment ready'] };
      state.deployments.unshift(nd);
      log('deploy', 'Rolled back ' + (p ? p.name : 'project') + ' to ' + d.commit, d.projectId);
      notify('Rollback complete', (p ? p.name : 'Project') + ' is serving commit ' + d.commit + '.', 'deploy', d.projectId);
      emit();
    },

    credits: function () { return state.credits; },
    spend: spend,
    addCredits: function (n, reason) {
      state.credits.balance += n;
      state.credits.ledger.unshift({ id: uid('cr'), ts: now(), delta: n, reason: reason });
      log('credit', 'Purchased ' + n + ' credits'); emit();
    },
    setPlan: function (planId) {
      if (state.session) state.session.plan = planId;
      log('billing', 'Changed plan to ' + planId);
      notify('Plan updated', 'Your workspace is now on the ' + planId + ' plan.', 'billing');
      emit();
    },
    invoices: function () { return state.invoices; },
    addInvoice: function (plan, amount) {
      state.invoices.unshift({ id: 'INV-2027-' + String(state.invoices.length + 1).padStart(4, '0'), ts: now(), amount: amount, plan: plan, status: 'paid', method: 'Paymob · card •••• 4417' });
      emit();
    },

    integrations: function () { return state.integrations; },
    connectIntegration: function (id, config) {
      var i = state.integrations[id]; if (!i) return;
      i.status = 'connected'; i.config = config || {}; i.testedAt = now();
      i.logs.unshift({ ts: now(), ok: true, msg: 'Credentials saved, connection test passed' });
      log('integration', 'Connected ' + id);
      notify('Integration connected', id + ' is now available to your projects.', 'info');
      emit();
    },
    disconnectIntegration: function (id) {
      var i = state.integrations[id]; if (!i) return;
      i.status = 'available'; i.config = {}; i.testedAt = null;
      i.logs.unshift({ ts: now(), ok: false, msg: 'Disconnected by user' });
      log('integration', 'Disconnected ' + id); emit();
    },
    testIntegration: function (id) {
      var i = state.integrations[id]; if (!i) return null;
      var hasConfig = Object.keys(i.config || {}).length > 0;
      var ok = i.status === 'connected' && hasConfig;
      i.testedAt = now();
      i.logs.unshift({ ts: now(), ok: ok, msg: ok ? 'Connection test passed (200 OK, 214ms)' : 'No credentials saved — cannot test' });
      emit(); return ok;
    },

    notifications: function () { return state.notifications; },
    unread: function () { return state.notifications.filter(function (n) { return !n.read; }).length; },
    notify: notify,
    markRead: function (id) { state.notifications = state.notifications.map(function (n) { return n.id === id ? Object.assign({}, n, { read: true }) : n; }); emit(); },
    markAllRead: function () { state.notifications = state.notifications.map(function (n) { return Object.assign({}, n, { read: true }); }); emit(); },

    activity: function () { return state.activity; },
    log: log,

    settings: function () { return state.settings; },
    updateSettings: function (patch) { Object.assign(state.settings, patch); emit(); },
    addApiKey: function (label) {
      var k = { id: uid('key'), label: label || 'New key', key: 'bk_live_' + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10), created: now() };
      state.settings.apiKeys.unshift(k); emit(); return k;
    },
    revokeApiKey: function (id) { state.settings.apiKeys = state.settings.apiKeys.filter(function (k) { return k.id !== id; }); emit(); },

    contact: function (payload) { state.contact.unshift(Object.assign({ id: uid('msg'), ts: now() }, payload)); log('contact', 'Contact message from ' + payload.email); emit(); },

    admin: function () { return state.admin; },
    updateUser: function (id, patch) { state.admin.users = state.admin.users.map(function (u) { return u.id === id ? Object.assign({}, u, patch) : u; }); emit(); },
    toggleFlag: function (id) { state.admin.flags = state.admin.flags.map(function (f) { return f.id === id ? Object.assign({}, f, { on: !f.on }) : f; }); log('admin', 'Toggled feature flag ' + id); emit(); },

    reset: function () { state = seed(); emit(); }
  };

  load();
  return api;
})();
